import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";
import { headers } from "next/headers";

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    secret: process.env.BETTER_AUTH_SECRET,

    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),

    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
    },

    socialProviders: {
        discord: {
            clientId: process.env.DISCORD_CLIENT_ID as string,
            clientSecret: process.env.DISCORD_CLIENT_SECRET as string,
        },
    },

    trustedOrigins: [
        "http://localhost:3000",
        "https://flip.vercel.app", // Conceptual production URL
    ],
});

// Export auth types for use in API routes
export type Session = typeof auth.$Infer.Session;

/**
 * Get the current session from request headers.
 * Use this in API routes to check authentication.
 */
export async function getSession() {
    return await auth.api.getSession({
        headers: await headers(),
    });
}

/**
 * Get the current user ID from the session.
 * Returns null if not authenticated.
 */
export async function getUserId(): Promise<string | null> {
    const session = await getSession();
    return session?.user?.id ?? null;
}
