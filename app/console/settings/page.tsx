"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    UserCircleIcon,
    BuildingOfficeIcon,
    CreditCardIcon,
    LinkIcon,
    ChatBubbleLeftRightIcon,
    CheckCircleIcon,
    XCircleIcon,
    SpeakerWaveIcon
} from "@heroicons/react/24/outline";
import { DiscordService, DiscordConfig, DiscordGuild, DiscordChannel } from "../../lib/discord-service";

// Discord Logo SVG
const DiscordIcon = () => (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
        <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z" />
    </svg>
);

import { useSearchParams, useRouter } from "next/navigation";

export default function SettingsPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("profile");
    const [discordConfig, setDiscordConfig] = useState<DiscordConfig | null>(null);
    const [availableGuilds, setAvailableGuilds] = useState<DiscordGuild[]>([]);
    const [guildChannels, setGuildChannels] = useState<DiscordChannel[]>([]);
    const [selectedGuild, setSelectedGuild] = useState<string>("");
    const [selectedTextChannel, setSelectedTextChannel] = useState<string>("");
    const [selectedVoiceChannel, setSelectedVoiceChannel] = useState<string>("");
    const [readAloudEnabled, setReadAloudEnabled] = useState(false);
    const [minConfidence, setMinConfidence] = useState<"low" | "medium" | "high">("medium");
    const [saving, setSaving] = useState(false);
    const [connecting, setConnecting] = useState(false);

    const tabs = [
        { id: "profile", name: "Profile", icon: UserCircleIcon },
        { id: "workspace", name: "Workspace", icon: BuildingOfficeIcon },
        { id: "integrations", name: "Integrations", icon: LinkIcon },
        { id: "billing", name: "Billing", icon: CreditCardIcon },
    ];

    // Handle OAuth Callback & Load Config
    useEffect(() => {
        // Check for success param from Discord Callback
        const success = searchParams.get("success");
        const guildId = searchParams.get("guild_id");

        if (success === "discord_connected" && guildId) {
            setActiveTab("integrations");
            // Fetch guilds (which will just be the one we connected usually)
            DiscordService.getAvailableGuilds(guildId).then(guilds => {
                setAvailableGuilds(guilds);
                if (guilds.length > 0) {
                    setSelectedGuild(guilds[0].id);
                }
            });
            // Clean URL
            router.replace("/console/settings");
        }

        // Load existing config
        const config = DiscordService.getConfig();
        if (config) {
            setDiscordConfig(config);
            setSelectedGuild(config.guildId);
            setSelectedTextChannel(config.textChannelId);
            setSelectedVoiceChannel(config.voiceChannelId || "");
            setReadAloudEnabled(config.readAloudEnabled);
            setMinConfidence(config.minConfidence);

            // If we have a saved guild, we should try to fetch updated channels 
            // incase they changed, though typically we might want to just show what we have.
            // For now, let's re-fetch channels for the saved guild to ensure validity
            DiscordService.getGuildChannels(config.guildId).then(channels => {
                setGuildChannels(channels);
            });
        }
    }, [searchParams, router]);

    // Redirect to Discord OAuth
    const handleConnectDiscord = () => {
        setConnecting(true);
        const url = DiscordService.initiateOAuth();
        window.location.href = url;
    };

    // Load channels when guild selected
    useEffect(() => {
        if (selectedGuild) {
            setGuildChannels([]); // Clear while loading
            DiscordService.getGuildChannels(selectedGuild).then(channels => {
                setGuildChannels(channels);
            });
        }
    }, [selectedGuild]);

    // Save Discord configuration
    const handleSaveDiscord = async () => {
        if (!selectedGuild || !selectedTextChannel) return;

        setSaving(true);
        // Find guild name from available guilds OR discordConfig if it was already saved
        const guild = availableGuilds.find(g => g.id === selectedGuild) ||
            (discordConfig?.guildId === selectedGuild ? { name: discordConfig.guildName } : null);

        const textChannel = guildChannels.find(c => c.id === selectedTextChannel);
        const voiceChannel = guildChannels.find(c => c.id === selectedVoiceChannel);

        const config: DiscordConfig = {
            guildId: selectedGuild,
            guildName: guild?.name || "Connected Server",
            textChannelId: selectedTextChannel,
            textChannelName: textChannel?.name || "Unknown Channel",
            voiceChannelId: selectedVoiceChannel || undefined,
            voiceChannelName: voiceChannel?.name || undefined,
            readAloudEnabled,
            minConfidence,
            connected: true
        };

        DiscordService.saveConfig(config);
        setDiscordConfig(config);

        await new Promise(resolve => setTimeout(resolve, 500));
        setSaving(false);
    };

    // Disconnect Discord
    const handleDisconnect = () => {
        DiscordService.disconnect();
        setDiscordConfig(null);
        setAvailableGuilds([]);
        setGuildChannels([]);
        setSelectedGuild("");
        setSelectedTextChannel("");
        setSelectedVoiceChannel("");
    };

    return (
        <div className="min-h-screen relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-b from-[#0D0D0D] via-[#0D0D0D] to-[#1A1A1A]" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#FF6B35]/8 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 max-w-[1200px] mx-auto pb-20 px-6 sm:px-8 pt-10">
                <div className="mb-10">
                    <h1 className="text-3xl font-black text-white tracking-tight mb-2">Settings</h1>
                    <p className="text-gray-400">Manage your account, workspace, and integrations.</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Sidebar Navigation */}
                    <div className="w-full lg:w-64 shrink-0">
                        <nav className="space-y-1">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all border ${activeTab === tab.id
                                        ? "bg-[#FF6B35] text-white border-[#FF6B35] shadow-[0_0_15px_rgba(255,107,53,0.3)]"
                                        : "text-gray-400 hover:text-white hover:bg-white/5 border-transparent"
                                        }`}
                                >
                                    <tab.icon className="w-5 h-5" />
                                    {tab.name}
                                    {tab.id === "integrations" && discordConfig?.connected && (
                                        <span className="ml-auto w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                    )}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* Main Content Area */}
                    <div className="flex-1 bg-[#1A1A1A] border border-white/5 rounded-2xl p-8 min-h-[500px] shadow-2xl relative overflow-hidden">
                        {/* Background Noise/Texture optional */}
                        <div className="absolute inset-0 bg-[url('/grid-pattern.png')] opacity-5 pointer-events-none" />

                        {/* Profile Settings */}
                        {activeTab === "profile" && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-8 relative z-10"
                            >
                                <div>
                                    <h2 className="text-xl font-bold text-white mb-6 uppercase tracking-wide">Profile Settings</h2>
                                    <div className="flex items-center gap-6 mb-8">
                                        <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-[#FF6B35] to-[#B24520] flex items-center justify-center text-3xl font-bold text-white shadow-xl ring-4 ring-white/5">
                                            JD
                                        </div>
                                        <button className="px-5 py-2.5 rounded-xl border border-white/10 text-white text-sm font-bold hover:bg-white/5 transition-all hover:border-[#FF6B35]/50">
                                            Change Avatar
                                        </button>
                                    </div>
                                    <div className="grid gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Display Name</label>
                                            <input type="text" defaultValue="John Doe" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FF6B35] focus:ring-1 focus:ring-[#FF6B35] focus:outline-none transition-all placeholder:text-gray-600" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
                                            <input type="email" defaultValue="john@teamspirit.gg" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FF6B35] focus:ring-1 focus:ring-[#FF6B35] focus:outline-none transition-all placeholder:text-gray-600" />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* Workspace Settings */}
                        {activeTab === "workspace" && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-8 relative z-10"
                            >
                                <div>
                                    <h2 className="text-xl font-bold text-white mb-6 uppercase tracking-wide">Workspace Settings</h2>
                                    <div className="grid gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Workspace Name</label>
                                            <input type="text" defaultValue="Team Spirit" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FF6B35] focus:ring-1 focus:ring-[#FF6B35] focus:outline-none transition-all placeholder:text-gray-600" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Game Focus</label>
                                            <select className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FF6B35] focus:ring-1 focus:ring-[#FF6B35] focus:outline-none transition-all appearance-none cursor-pointer">
                                                <option>VALORANT</option>
                                                <option>CS2</option>
                                                <option>League of Legends</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* Integrations Settings (NEW) */}
                        {activeTab === "integrations" && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-8"
                            >
                                <div>
                                    <h2 className="text-xl font-bold text-white mb-2">Discord Integration</h2>
                                    <p className="text-gray-400 text-sm mb-6">Connect Flip to your Discord server to send live coaching callouts directly to your team.</p>

                                    {/* Connected State */}
                                    {discordConfig?.connected ? (
                                        <div className="space-y-6">
                                            {/* Connection Status Card */}
                                            <div className="bg-[#5865F2]/10 border border-[#5865F2]/30 rounded-xl p-6">
                                                <div className="flex items-center justify-between mb-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 bg-[#5865F2] rounded-xl flex items-center justify-center">
                                                            <DiscordIcon />
                                                        </div>
                                                        <div>
                                                            <h3 className="font-bold text-white">{discordConfig.guildName}</h3>
                                                            <p className="text-sm text-gray-400">Connected</p>
                                                        </div>
                                                    </div>
                                                    <CheckCircleIcon className="w-6 h-6 text-green-500" />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4 text-sm">
                                                    <div>
                                                        <span className="text-gray-400">Text Channel:</span>
                                                        <span className="ml-2 text-white font-mono">#{discordConfig.textChannelName}</span>
                                                    </div>
                                                    {discordConfig.voiceChannelName && (
                                                        <div>
                                                            <span className="text-gray-400">Voice Channel:</span>
                                                            <span className="ml-2 text-white font-mono">🔊 {discordConfig.voiceChannelName}</span>
                                                        </div>
                                                    )}
                                                    <div>
                                                        <span className="text-gray-400">Read Aloud:</span>
                                                        <span className={`ml-2 ${discordConfig.readAloudEnabled ? 'text-green-400' : 'text-gray-500'}`}>
                                                            {discordConfig.readAloudEnabled ? 'Enabled' : 'Disabled'}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-400">Min Confidence:</span>
                                                        <span className="ml-2 text-white capitalize">{discordConfig.minConfidence}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <button
                                                onClick={handleDisconnect}
                                                className="w-full py-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg font-bold hover:bg-red-500/20 transition-all"
                                            >
                                                Disconnect Discord
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="space-y-6">
                                            {/* Connect Button */}
                                            {availableGuilds.length === 0 ? (
                                                <button
                                                    onClick={handleConnectDiscord}
                                                    disabled={connecting}
                                                    className="w-full py-4 bg-[#5865F2] hover:bg-[#4752C4] text-white rounded-xl font-bold transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                                                >
                                                    {connecting ? (
                                                        <>
                                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                            Connecting...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <DiscordIcon />
                                                            Connect Discord
                                                        </>
                                                    )}
                                                </button>
                                            ) : (
                                                <div className="space-y-4">
                                                    {/* Server Selection */}
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-300 mb-2">Select Server</label>
                                                        <select
                                                            value={selectedGuild}
                                                            onChange={(e) => setSelectedGuild(e.target.value)}
                                                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#5865F2] focus:outline-none"
                                                        >
                                                            <option value="">Choose a server...</option>
                                                            {availableGuilds.map(guild => (
                                                                <option key={guild.id} value={guild.id}>
                                                                    {guild.icon} {guild.name}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>

                                                    {/* Channel Selection */}
                                                    {selectedGuild && (
                                                        <>
                                                            <div className="grid md:grid-cols-2 gap-4">
                                                                <div>
                                                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                                                                        Text Channel
                                                                    </label>
                                                                    <div className="relative">
                                                                        <select
                                                                            value={selectedTextChannel}
                                                                            onChange={(e) => setSelectedTextChannel(e.target.value)}
                                                                            className="w-full appearance-none bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#5865F2] focus:ring-1 focus:ring-[#5865F2] focus:outline-none transition-all cursor-pointer hover:bg-black/60"
                                                                        >
                                                                            <option value="">Choose a text channel...</option>
                                                                            {guildChannels.length === 0 && <option disabled>Loading channels...</option>}
                                                                            {guildChannels.filter(c => c.type === "text").map(channel => (
                                                                                <option key={channel.id} value={channel.id}>
                                                                                    #{channel.name}
                                                                                </option>
                                                                            ))}
                                                                        </select>
                                                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div>
                                                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                                                                        Voice Channel
                                                                    </label>
                                                                    <div className="relative">
                                                                        <select
                                                                            value={selectedVoiceChannel}
                                                                            onChange={(e) => setSelectedVoiceChannel(e.target.value)}
                                                                            className="w-full appearance-none bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#5865F2] focus:ring-1 focus:ring-[#5865F2] focus:outline-none transition-all cursor-pointer hover:bg-black/60"
                                                                        >
                                                                            <option value="">None (Text only)</option>
                                                                            {guildChannels.filter(c => c.type === "voice").map(channel => (
                                                                                <option key={channel.id} value={channel.id}>
                                                                                    {channel.name}
                                                                                </option>
                                                                            ))}
                                                                        </select>
                                                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Read Aloud Toggle */}
                                                            <div className="flex items-center justify-between p-4 bg-black/20 rounded-lg border border-white/10">
                                                                <div>
                                                                    <h4 className="font-medium text-white">Read Aloud</h4>
                                                                    <p className="text-xs text-gray-400">Bot speaks callouts in voice channel</p>
                                                                </div>
                                                                <button
                                                                    onClick={() => setReadAloudEnabled(!readAloudEnabled)}
                                                                    className={`w-12 h-6 rounded-full transition-all ${readAloudEnabled ? 'bg-[#5865F2]' : 'bg-gray-600'}`}
                                                                >
                                                                    <div className={`w-5 h-5 bg-white rounded-full transition-transform ${readAloudEnabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
                                                                </button>
                                                            </div>

                                                            {/* Min Confidence */}
                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-300 mb-2">Minimum Confidence to Speak</label>
                                                                <div className="flex gap-2">
                                                                    {(["low", "medium", "high"] as const).map(level => (
                                                                        <button
                                                                            key={level}
                                                                            onClick={() => setMinConfidence(level)}
                                                                            className={`flex-1 py-2 rounded-lg font-medium text-sm transition-all ${minConfidence === level
                                                                                ? 'bg-[#5865F2] text-white'
                                                                                : 'bg-black/20 text-gray-400 hover:text-white border border-white/10'
                                                                                }`}
                                                                        >
                                                                            {level.charAt(0).toUpperCase() + level.slice(1)}
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                            </div>

                                                            {/* Save Button */}
                                                            <button
                                                                onClick={handleSaveDiscord}
                                                                disabled={!selectedTextChannel || saving}
                                                                className="w-full py-3 bg-[#5865F2] hover:bg-[#4752C4] text-white rounded-lg font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                                            >
                                                                {saving ? (
                                                                    <>
                                                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                                        Saving...
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <CheckCircleIcon className="w-5 h-5" />
                                                                        Save Configuration
                                                                    </>
                                                                )}
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            )}

                                            {/* Feature List */}
                                            <div className="bg-black/20 rounded-xl p-6 border border-white/10">
                                                <h4 className="font-bold text-white mb-4">What you can do with Discord:</h4>
                                                <ul className="space-y-3 text-sm text-gray-300">
                                                    <li className="flex items-start gap-2">
                                                        <CheckCircleIcon className="w-5 h-5 text-green-500 shrink-0" />
                                                        Send tactical callouts directly to your team channel
                                                    </li>
                                                    <li className="flex items-start gap-2">
                                                        <CheckCircleIcon className="w-5 h-5 text-green-500 shrink-0" />
                                                        AI-powered read-aloud in voice channels
                                                    </li>
                                                    <li className="flex items-start gap-2">
                                                        <CheckCircleIcon className="w-5 h-5 text-green-500 shrink-0" />
                                                        Filter by confidence level to avoid spam
                                                    </li>
                                                    <li className="flex items-start gap-2">
                                                        <CheckCircleIcon className="w-5 h-5 text-green-500 shrink-0" />
                                                        Full message history in text channel
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}

                        {/* Billing */}
                        {activeTab === "billing" && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-8"
                            >
                                <div>
                                    <h2 className="text-xl font-bold text-white mb-6">Subscription</h2>
                                    <div className="bg-gradient-to-r from-orange-500/10 to-purple-500/10 border border-orange-500/20 rounded-xl p-6 mb-6">
                                        <div className="flex justify-between items-center mb-4">
                                            <div>
                                                <h3 className="text-lg font-bold text-white">Pro Plan</h3>
                                                <p className="text-sm text-gray-400">Billed monthly</p>
                                            </div>
                                            <span className="px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold uppercase border border-orange-500/20">Active</span>
                                        </div>
                                        <div className="flex justify-between items-center pt-4 border-t border-white/10">
                                            <span className="text-2xl font-bold text-white">$29<span className="text-sm font-normal text-gray-400">/mo</span></span>
                                            <button className="text-sm font-bold text-white hover:text-orange-400 transition-colors">Manage Subscription</button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
}
