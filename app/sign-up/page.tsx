"use client";

import { useState } from "react";
import { signUp, signIn } from "../lib/auth-client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignUpPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleEmailSignUp(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;

        const { data, error } = await signUp.email({
            email,
            password,
            name,
            callbackURL: "/onboarding"
        });

        if (error) {
            setError(error.message || "An error occurred");
            setLoading(false);
        } else {
            router.push("/onboarding");
        }
    }

    async function handleDiscordSignIn() {
        setLoading(true);
        // Using signIn for social provider as it typically handles both sign in and sign up (OAuth)
        await signIn.social({
            provider: "discord",
            callbackURL: "/onboarding" // Redirect to onboarding on first signup
        });
    }

    return (
        <main className="min-h-screen bg-[#0D0D0D] flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-white tracking-tight">Create Account</h1>
                    <p className="mt-2 text-[#9CA3AF]">Join Flip to start scouting like a pro</p>
                </div>

                <div className="bg-[#1A1A1A] p-8 rounded-2xl border border-[rgba(255,255,255,0.05)] shadow-xl">
                    <form onSubmit={handleEmailSignUp} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-[#CFD0D2] mb-1">Full Name</label>
                            <input
                                name="name"
                                type="text"
                                required
                                className="w-full bg-[#0D0D0D] border border-[rgba(255,255,255,0.1)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B35] transition-colors"
                                placeholder="John Doe"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[#CFD0D2] mb-1">Email</label>
                            <input
                                name="email"
                                type="email"
                                required
                                className="w-full bg-[#0D0D0D] border border-[rgba(255,255,255,0.1)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B35] transition-colors"
                                placeholder="coach@example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[#CFD0D2] mb-1">Password</label>
                            <input
                                name="password"
                                type="password"
                                required
                                minLength={8}
                                className="w-full bg-[#0D0D0D] border border-[rgba(255,255,255,0.1)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B35] transition-colors"
                                placeholder="••••••••"
                            />
                        </div>

                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#FF6B35] hover:bg-[#FF8555] text-white p-3 rounded-xl font-bold transition-all disabled:opacity-50"
                        >
                            {loading ? "Creating Account..." : "Sign Up"}
                        </button>
                    </form>

                    <div className="relative my-8">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-[rgba(255,255,255,0.1)]"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-[#1A1A1A] text-[#6B7280]">Or continue with</span>
                        </div>
                    </div>

                    <button
                        onClick={handleDiscordSignIn}
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-3 bg-[#5865F2] hover:bg-[#4752C4] text-white p-3 rounded-xl font-medium transition-all"
                    >
                        {/* Discord Icon SVG */}
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419z" />
                        </svg>
                        Sign Up with Discord
                    </button>
                </div>

                <p className="text-center text-[#6B7280]">
                    Already have an account?{" "}
                    <Link href="/sign-in" className="text-[#FF6B35] hover:underline">
                        Sign in
                    </Link>
                </p>
            </div>
        </main>
    );
}
