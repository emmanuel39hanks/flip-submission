import { NextResponse } from "next/server";

export async function GET() {
    const clientId = process.env.DISCORD_CLIENT_ID;
    const redirectUri = encodeURIComponent(process.env.NEXT_PUBLIC_APP_URL + "/api/discord/callback");
    const scopes = encodeURIComponent("bot applications.commands identify guilds");
    // Permissions: Connect (1048576) + Speak (2097152) + Send Messages (2048) + View Channels (1024) = 3147776
    // Using Administrator (8) for easy dev:
    const permissions = "8";

    // Construct the OAuth URL
    // We use the 'bot' scope to add the bot to the server
    const url = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&permissions=${permissions}&scope=${scopes}&redirect_uri=${redirectUri}&response_type=code`;

    return NextResponse.redirect(url);
}
