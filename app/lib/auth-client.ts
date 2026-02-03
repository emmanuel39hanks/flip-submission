"use client";

import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
    // baseURL is inferred from the current window location, preventing CORS headaches
});

// Export convenient hooks and methods
export const {
    signIn,
    signUp,
    signOut,
    useSession
} = authClient;
