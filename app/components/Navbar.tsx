"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { useSession, signOut } from "../lib/auth-client";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className={`fixed top-0 left-0 right-0 z-50 flex justify-center transition-all duration-300 ${scrolled ? "pt-4" : "pt-6"}`}>
      <nav className={`
            pl-8 pr-3 py-2 rounded-full border transition-all duration-300 w-full max-w-2xl mx-auto
            ${scrolled
          ? "bg-[#1A1A1A]/80 backdrop-blur-xl border-[rgba(255,255,255,0.1)] shadow-lg shadow-black/20"
          : "bg-transparent border-transparent"
        }
        `}>
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl font-bold text-white tracking-tight italic">
              Flip
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-2">
            <Link
              href="/#features"
              className="px-4 py-2 text-sm font-medium text-[#9CA3AF] hover:text-white rounded-full hover:bg-white/5 transition-all"
            >
              Features
            </Link>
            <Link
              href="/#games"
              className="px-4 py-2 text-sm font-medium text-[#9CA3AF] hover:text-white rounded-full hover:bg-white/5 transition-all"
            >
              Games
            </Link>
            <Link
              href="/#faq"
              className="px-4 py-2 text-sm font-medium text-[#9CA3AF] hover:text-white rounded-full hover:bg-white/5 transition-all"
            >
              FAQ
            </Link>
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-3">
            {session ? (
              <Link
                href="/console"
                className="px-4 py-2 text-sm font-semibold bg-[#1A1A1A] hover:bg-[#242424] text-white rounded-full border border-[rgba(255,255,255,0.1)] transition-all"
              >
                Console
              </Link>
            ) : (
              <Link
                href="/sign-in"
                className="px-5 py-2 text-sm font-semibold bg-[#FF6B35] hover:bg-[#FF8555] text-white rounded-full transition-all"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-white hover:bg-white/10 rounded-full transition-colors"
          >
            {isMobileMenuOpen ? (
              <XMarkIcon className="w-6 h-6" />
            ) : (
              <Bars3Icon className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu Card */}
        {isMobileMenuOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 p-4 mx-4 rounded-2xl bg-[#1A1A1A]/95 backdrop-blur-xl border border-[rgba(255,255,255,0.1)] shadow-2xl">
            <div className="flex flex-col gap-2">
              <Link
                href="/#features"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-4 py-3 text-[#9CA3AF] hover:text-white hover:bg-[#242424] rounded-xl transition-colors"
              >
                Features
              </Link>
              <Link
                href="/#games"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-4 py-3 text-[#9CA3AF] hover:text-white hover:bg-[#242424] rounded-xl transition-colors"
              >
                Games
              </Link>
              <Link
                href="/#faq"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-4 py-3 text-[#9CA3AF] hover:text-white hover:bg-[#242424] rounded-xl transition-colors"
              >
                FAQ
              </Link>
              <hr className="border-[rgba(255,255,255,0.08)] my-2" />
              {session ? (
                <Link
                  href="/console"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="mx-4 py-3 text-center font-semibold bg-[#1A1A1A] text-white rounded-xl border border-[rgba(255,255,255,0.1)] hover:bg-[#242424] transition-colors"
                >
                  Console
                </Link>
              ) : (
                <Link
                  href="/sign-in"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="mx-4 py-3 text-center font-semibold bg-[#FF6B35] text-white rounded-xl hover:bg-[#FF8555] transition-colors"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>
    </div>
  );
}
