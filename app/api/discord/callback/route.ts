import { NextResponse } from "next/server";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const guildId = searchParams.get("guild_id");
    const error = searchParams.get("error");

    if (error || !code) {
        return NextResponse.redirect(new URL("/console/settings?error=discord_auth_failed", request.url));
    }

    try {
        // In this specific flow, since we added the bot to a guild, the guild_id is returned in the query params
        // We redirect back to settings with the guild_id so the frontend can update its state
        return NextResponse.redirect(new URL("/console/settings?success=discord_connected&guild_id=" + guildId, request.url));
    } catch (err) {
        console.error("Discord Callback Error:", err);
        return NextResponse.redirect(new URL("/console/settings?error=discord_exchange_failed", request.url));
    }
}
