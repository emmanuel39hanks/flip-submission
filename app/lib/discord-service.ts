// Discord Integration Service
// Handles connection, channel management, and message posting via Backend API

export interface DiscordConfig {
    guildId: string;
    guildName: string;
    textChannelId: string;
    textChannelName: string;
    voiceChannelId?: string;
    voiceChannelName?: string;
    readAloudEnabled: boolean;
    minConfidence: "low" | "medium" | "high";
    connected: boolean;
}

export interface DiscordChannel {
    id: string;
    name: string;
    type: "text" | "voice";
}

export interface DiscordGuild {
    id: string;
    name: string;
    icon?: string;
}

// Message types for Discord
export interface DiscordMessage {
    type: "callout" | "insight" | "alert";
    priority: "high" | "medium" | "low";
    title: string;
    message: string;
    timestamp: string;
    confidence?: number;
}

// Simulated storage key
const DISCORD_CONFIG_KEY = "flip_discord_config";

export const DiscordService = {
    // Get current config from localStorage
    getConfig: (): DiscordConfig | null => {
        if (typeof window === "undefined") return null;
        const stored = localStorage.getItem(DISCORD_CONFIG_KEY);
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch {
                return null;
            }
        }
        return null;
    },

    // Save config to localStorage
    saveConfig: (config: DiscordConfig): void => {
        if (typeof window === "undefined") return;
        localStorage.setItem(DISCORD_CONFIG_KEY, JSON.stringify(config));
    },

    // Clear config (disconnect)
    disconnect: (): void => {
        if (typeof window === "undefined") return;
        localStorage.removeItem(DISCORD_CONFIG_KEY);
    },

    // Initiate OAuth (Redirects to real API route)
    initiateOAuth: (): string => {
        // Helper to get full URL, though window.location is fine
        return "/api/discord/auth";
    },

    // Get available guilds (Mock for now, but could be fetched if we stored user token)
    // Since we use the "Add Bot" flow, the callback gives us ONE guild. 
    // We'll simulate a list or just use the one we got back.
    getAvailableGuilds: async (connectedGuildId?: string): Promise<DiscordGuild[]> => {
        // In this flow, we usually just have the one we just connected.
        // We'll return a mock wrapper if we have an ID, or empty.
        if (connectedGuildId) {
            return [
                { id: connectedGuildId, name: "Connected Server", icon: "🎮" }
            ];
        }
        return [];
    },

    // Get channels for a guild (REAL API CALL)
    getGuildChannels: async (guildId: string): Promise<DiscordChannel[]> => {
        try {
            const res = await fetch("/api/discord/bot", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "LIST_CHANNELS", guildId })
            });
            const data = await res.json();
            if (data.channels) return data.channels;
            return [];
        } catch (e) {
            console.error("Failed to fetch channels", e);
            return [];
        }
    },

    // Send message to Discord (REAL API CALL)
    sendMessage: async (message: DiscordMessage): Promise<{ success: boolean; error?: string }> => {
        const config = DiscordService.getConfig();
        if (!config || !config.connected) {
            return { success: false, error: "Discord not connected" };
        }

        // Check confidence
        const confidenceLevels = { low: 1, medium: 2, high: 3 };
        const messageConfidence = confidenceLevels[message.priority] || 1;
        const minConfidence = confidenceLevels[config.minConfidence] || 1;

        if (messageConfidence < minConfidence) {
            return { success: false, error: "Below confidence threshold" };
        }

        try {
            // 1. Send Text
            const formattedMessage = DiscordService.formatMessage(message);
            await fetch("/api/discord/bot", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "SEND_TEXT",
                    channelId: config.textChannelId,
                    message: formattedMessage
                })
            });

            // 2. Send Voice (if enabled)
            if (config.readAloudEnabled && config.voiceChannelId) {
                const voiceText = DiscordService.getVoiceText(message);
                // Fire and forget voice for now to not block UI
                fetch("/api/discord/bot", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        action: "SPEAK",
                        guildId: config.guildId,
                        channelId: config.voiceChannelId,
                        text: voiceText
                    })
                });
            }

            // Store in recent
            const recentKey = "flip_discord_recent_messages";
            const recent = JSON.parse(localStorage.getItem(recentKey) || "[]");
            recent.unshift({
                ...message,
                sentAt: new Date().toISOString(),
                channel: config.textChannelName
            });
            localStorage.setItem(recentKey, JSON.stringify(recent.slice(0, 20)));

            return { success: true };

        } catch (e: any) {
            console.error("Send failed", e);
            return { success: false, error: e.message };
        }
    },

    // Format message for Discord embed style
    formatMessage: (message: DiscordMessage): string => {
        const priorityEmoji = {
            high: "🔴",
            medium: "🟡",
            low: "🟢"
        };
        const typeLabel = {
            callout: "TACTICAL",
            insight: "INSIGHT",
            alert: "ALERT"
        };
        return `**[${priorityEmoji[message.priority]} ${typeLabel[message.type]}]** ${message.title}\n${message.message}\n*${message.timestamp}*`;
    },

    // Get voice read-aloud text
    getVoiceText: (message: DiscordMessage): string => {
        return `${message.priority === "high" ? "Priority alert. " : ""}${message.title}. ${message.message}`;
    },

    // Get recent sent messages
    getRecentMessages: (): any[] => {
        if (typeof window === "undefined") return [];
        const recent = localStorage.getItem("flip_discord_recent_messages");
        return recent ? JSON.parse(recent) : [];
    }
};
