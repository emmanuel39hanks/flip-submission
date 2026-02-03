"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function Footer() {
    return (
        <footer className="bg-[#0D0D0D] border-t border-[rgba(255,255,255,0.08)]">
            {/* CTA Section */}
            <div className="py-20 px-6 lg:px-8">
                <div className="max-w-3xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                            Ready to <span className="text-[#FF6B35]">Flip the Script?</span>
                        </h2>
                        <p className="text-[#6B7280] mb-8">
                            Join the esports teams gaining the competitive edge with AI-powered scouting.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                href="/signup"
                                className="px-8 py-4 bg-[#FF6B35] hover:bg-[#FF8555] text-white font-bold rounded-xl transition-all"
                            >
                                Get Started Free
                            </Link>
                            <Link
                                href="/demo"
                                className="px-8 py-4 bg-[#1A1A1A] hover:bg-[#242424] text-white font-medium rounded-xl border border-[rgba(255,255,255,0.08)] transition-all"
                            >
                                Schedule Demo
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Big Logo */}
            <div className="py-16 text-center">
                <h2
                    className="text-[8rem] md:text-[12rem] font-black leading-none tracking-tighter select-none"
                    style={{
                        background: "linear-gradient(180deg, rgba(255,107,53,0.2) 0%, rgba(255,107,53,0.05) 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                    }}
                >
                    FLIP
                </h2>
            </div>

            {/* Links */}
            <div className="max-w-6xl mx-auto px-6 lg:px-8 py-8 border-t border-[rgba(255,255,255,0.08)]">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    {/* Logo & Tagline */}
                    <div className="flex items-center gap-4">
                        <span className="text-xl font-bold text-white italic">Flip</span>
                        <span className="text-sm text-[#6B7280]">AI-Powered Esports Scouting</span>
                    </div>

                

                    {/* Social Links */}
                    <div className="flex items-center gap-3">
                        <a
                            href="https://twitter.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-10 h-10 rounded-lg bg-[#1A1A1A] flex items-center justify-center text-[#6B7280] hover:text-white transition-colors"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                        </a>
                        <a
                            href="https://discord.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-10 h-10 rounded-lg bg-[#1A1A1A] flex items-center justify-center text-[#6B7280] hover:text-white transition-colors"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                            </svg>
                        </a>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="max-w-6xl mx-auto px-6 lg:px-8 py-6 border-t border-[rgba(255,255,255,0.08)]">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-[#6B7280]">
                        © {new Date().getFullYear()} Flip. All rights reserved.
                    </p>
                    <p className="text-xs text-[#6B7280]">
                        Designed by <span className="text-[#FF6B35]">Flip Team</span> ✦
                    </p>
                </div>
            </div>
        </footer>
    );
}
