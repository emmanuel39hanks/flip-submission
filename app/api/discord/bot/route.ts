import { NextResponse } from "next/server";
import { Client, GatewayIntentBits, TextChannel } from "discord.js";
import { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus, StreamType } from "@discordjs/voice";
import { Readable } from "stream";
// DAVE protocol support is loaded via next.config.ts serverComponentsExternalPackages

// Singleton Bot Client (Global for Dev/Serverless workaround)
// In a real production serverless env, this connection might be flaky.
// Ideally, this runs in a separate worker process.
let botClient: Client | null = null;

async function getBotClient() {
    if (botClient?.isReady()) return botClient;

    if (!process.env.DISCORD_BOT_TOKEN) {
        throw new Error("DISCORD_BOT_TOKEN is not defined");
    }

    botClient = new Client({
        intents: [
            GatewayIntentBits.Guilds,
            GatewayIntentBits.GuildVoiceStates,
            GatewayIntentBits.GuildMessages
        ]
    });

    await botClient.login(process.env.DISCORD_BOT_TOKEN);
    return botClient;
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { action, guildId, channelId, message, text } = body;
        const client = await getBotClient();

        switch (action) {
            case "LIST_CHANNELS": {
                if (!guildId) return NextResponse.json({ error: "Guild ID required" }, { status: 400 });
                const guild = await client.guilds.fetch(guildId);
                if (!guild) return NextResponse.json({ error: "Guild not found" }, { status: 404 });

                const channels = await guild.channels.fetch();
                const validChannels = channels.map(c => ({
                    id: c?.id,
                    name: c?.name,
                    type: c?.type === 0 ? "text" : c?.type === 2 ? "voice" : "other"
                })).filter(c => c.type === "text" || c.type === "voice");

                return NextResponse.json({ channels: validChannels });
            }

            case "SEND_TEXT": {
                if (!channelId) return NextResponse.json({ error: "Channel ID required" }, { status: 400 });
                const channel = await client.channels.fetch(channelId);
                if (!channel?.isTextBased()) return NextResponse.json({ error: "Invalid text channel" }, { status: 400 });

                await (channel as TextChannel).send(message); // message can be string or embed
                return NextResponse.json({ success: true });
            }

            case "SPEAK": {
                if (!channelId) return NextResponse.json({ error: "Voice channel required" }, { status: 400 });
                if (!guildId) return NextResponse.json({ error: "Guild ID required" }, { status: 400 });
                const guild = await client.guilds.fetch(guildId);
                if (!guild) return NextResponse.json({ error: "Guild not found" }, { status: 404 });

                // Join Voice
                const { getVoiceConnection, VoiceConnectionStatus, entersState } = require('@discordjs/voice');
                let connection = getVoiceConnection(guildId);

                // If connection exists but is in a bad state, destroy it
                if (connection && connection.state.status === VoiceConnectionStatus.Disconnected) {
                    console.log("[Discord Voice] Cleaning up disconnected connection...");
                    connection.destroy();
                    connection = null;
                }

                if (!connection) {
                    console.log("[Discord Voice] Creating new connection...");
                    connection = joinVoiceChannel({
                        channelId: channelId,
                        guildId: guildId,
                        adapterCreator: guild.voiceAdapterCreator,
                        selfDeaf: false,
                        selfMute: false,
                    });
                } else {
                    console.log(`[Discord Voice] Reusing existing connection (State: ${connection.state.status})`);
                    // Create listener for random disconnects to auto-reconnect
                    if (connection.joinConfig.channelId !== channelId) {
                        connection.rejoin({
                            channelId: channelId,
                            selfDeaf: false,
                            selfMute: false
                        });
                    }
                }

                // Wait for the connection to be ready before proceeding
                try {
                    await entersState(connection, VoiceConnectionStatus.Ready, 5000);
                    console.log("[Discord Voice] Connection Ready!");
                } catch (error) {
                    console.error("[Discord Voice] Failed to connect within 5 seconds:", error);
                    // Try to force destroy and let the next request retry
                    connection.destroy();
                    return NextResponse.json({ error: "Voice Connection Timeout - Please Try Again" }, { status: 504 });
                }

                connection.on('stateChange', (oldState: any, newState: any) => {
                    console.log(`[Discord Voice] Connection State: ${oldState.status} -> ${newState.status}`);

                    // Auto-recover from close
                    if (newState.status === 'disconnected') {
                        try {
                            connection.rejoin();
                        } catch (e) {
                            connection.destroy();
                        }
                    }
                });

                connection.on('error', (error: any) => {
                    console.error('[Discord Voice] Connection Error:', error);
                    // Don't destroy immediately, let it try to recover
                });

                // Generate Audio via OpenAI (gpt-4o-mini-tts)
                try {
                    console.log(`[Discord Bot] Generating OpenAI Audio for: "${text}"`);

                    const response = await fetch("https://api.openai.com/v1/audio/speech", {
                        method: "POST",
                        headers: {
                            "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            model: "gpt-4o-mini-tts", // Latest low-latency model
                            input: text,
                            voice: "nova", // Energetic female voice
                            response_format: "mp3"
                        }),
                    });

                    if (!response.ok) {
                        const errorText = await response.text();
                        console.error("OpenAI TTS Error:", errorText);
                        return NextResponse.json({ error: "TTS Generation Failed: " + errorText }, { status: 500 });
                    }

                    // Create Audio Stream Resource
                    const arrayBuffer = await response.arrayBuffer();
                    const buffer = Buffer.from(arrayBuffer);

                    // Explicitly use ffmpeg-static to convert MP3 to Opus/PCM
                    // We spawn a process and pipe data to bypass Webpack dynamic require issues with prism-media
                    // This is the "hard way" but it is robust for Next.js API Routes
                    const ffmpegPath = require('ffmpeg-static');
                    const { spawn } = require('child_process');

                    console.log(`[Discord Bot] Spawning FFmpeg from: ${ffmpegPath}`);

                    const ffmpeg = spawn(ffmpegPath, [
                        '-i', 'pipe:0',      // Input from stdin
                        '-f', 's16le',       // Output format: signed 16-bit little-endian (PCM)
                        '-ar', '48000',      // Sample rate: 48kHz (Discord standard)
                        '-ac', '2',          // Channels: Stereo
                        'pipe:1'             // Output to stdout
                    ]);

                    // Write buffer to ffmpeg stdin
                    ffmpeg.stdin.write(buffer);
                    ffmpeg.stdin.end();

                    // Log FFmpeg errors for debugging
                    ffmpeg.stderr.on('data', (data: any) => {
                        // console.log(`[FFmpeg Log]: ${data.toString()}`); 
                    });

                    ffmpeg.on('close', (code: number) => {
                        console.log(`[Discord Bot] FFmpeg process exited with code ${code}`);
                    });

                    // Create resource from ffmpeg stdout (PCM)
                    const resource = createAudioResource(ffmpeg.stdout, {
                        inputType: StreamType.Raw,
                        inlineVolume: true
                    });

                    const player = createAudioPlayer();

                    player.on(AudioPlayerStatus.Playing, () => {
                        console.log('[Discord Audio] Player is playing!');
                    });

                    player.on(AudioPlayerStatus.Idle, () => {
                        console.log('[Discord Audio] Player is idle.');
                        // connection.destroy(); // Optional: cleanup?
                    });

                    player.on('error', error => {
                        console.error('[Discord Audio] Player Error:', error.message);
                    });

                    connection.subscribe(player);
                    player.play(resource);

                    return NextResponse.json({ success: true, status: "Speaking" });

                } catch (err: any) {
                    console.error("TTS Stream Error:", err);
                    return NextResponse.json({ error: err.message }, { status: 500 });
                }
            }

            default:
                return NextResponse.json({ error: "Invalid action" }, { status: 400 });
        }
    } catch (error: any) {
        console.error("Discord API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
