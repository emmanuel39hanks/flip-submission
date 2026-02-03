"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "@/app/lib/auth-client";
import { useState, useRef, useEffect } from "react";
import {
    HomeIcon,
    UserGroupIcon,
    BoltIcon,
    MagnifyingGlassIcon,
    CpuChipIcon,
    ArrowLeftOnRectangleIcon,
    CreditCardIcon,
    Cog6ToothIcon,
    ChevronUpIcon
} from "@heroicons/react/24/outline";

// Removed Settings from here
const navigation = [
    { name: "Reports", href: "/console", icon: HomeIcon },
    { name: "Scout", href: "/console/scout", icon: MagnifyingGlassIcon },
    { name: "Real-Time H2H", href: "/console/live", icon: BoltIcon },
    { name: "Team", href: "/console/team", icon: UserGroupIcon },
];

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session } = useSession();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const handleSignOut = async () => {
        await signOut({
            fetchOptions: {
                onSuccess: () => {
                    router.push("/sign-in");
                },
            },
        });
    };

    // Close menu when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <div className="fixed inset-y-0 left-0 z-50 w-64 flex flex-col bg-[#0D0D0D] border-r border-[rgba(255,255,255,0.08)]">
            {/* Logo Area */}
            <div className="flex shrink-0 items-center px-6 pt-8 pb-4">
                <span className="text-white font-black text-3xl tracking-tight">Flip</span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 flex flex-col gap-1 px-4 pt-2 overflow-y-auto">
                {navigation.map((item) => {
                    const isActive = pathname === item.href ||
                        (item.href !== "/console" && pathname?.startsWith(item.href));

                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${isActive
                                ? "bg-[#FF6B35]/10 text-[#FF6B35]"
                                : "text-[#9CA3AF] hover:bg-white/5 hover:text-white"
                                }`}
                        >
                            <item.icon
                                className={`h-5 w-5 ${isActive ? "text-[#FF6B35]" : "text-[#6B7280] group-hover:text-white"
                                    }`}
                                aria-hidden="true"
                            />
                            <span className="font-medium text-sm">{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* User Profile Dropup */}
            <div className="p-4 border-t border-[rgba(255,255,255,0.08)] bg-black/20" ref={menuRef}>
                <div className="relative">
                    {/* Trigger Button */}
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors text-left group"
                    >
                        <div className="h-9 w-9 rounded-full bg-[#1A1A1A] border border-[rgba(255,255,255,0.1)] flex items-center justify-center shrink-0 group-hover:border-[#FF6B35]/50 transition-colors">
                            {session?.user?.image ? (
                                <img src={session.user.image} alt={session.user.name || "User"} className="h-full w-full rounded-full object-cover" />
                            ) : (
                                <span className="text-sm font-semibold text-[#FF6B35]">
                                    {session?.user?.name?.charAt(0) || "U"}
                                </span>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate group-hover:text-[#FF6B35] transition-colors">
                                {session?.user?.name || "User"}
                            </p>
                            <p className="text-xs text-[#6B7280] truncate">
                                {session?.user?.email || ""}
                            </p>
                        </div>
                        <ChevronUpIcon className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${isMenuOpen ? "rotate-180" : ""}`} />
                    </button>

                    {/* Popover Menu */}
                    {isMenuOpen && (
                        <div className="absolute bottom-full left-0 w-full mb-3 bg-[#1A1A1A] border border-[rgba(255,255,255,0.08)] rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200">
                            <div className="p-1">
                                <Link
                                    href="/console/settings"
                                    className="flex items-center gap-2 px-3 py-2.5 text-sm text-[#9CA3AF] hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    <Cog6ToothIcon className="h-4 w-4" />
                                    Settings
                                </Link>
                                <Link
                                    href="/console/billing"
                                    className="flex items-center gap-2 px-3 py-2.5 text-sm text-[#9CA3AF] hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    <CreditCardIcon className="h-4 w-4" />
                                    Billing
                                </Link>
                                <div className="h-px bg-[rgba(255,255,255,0.08)] my-1" />
                                <button
                                    onClick={handleSignOut}
                                    className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-[#EF4444] hover:bg-[#EF4444]/10 rounded-lg transition-colors text-left"
                                >
                                    <ArrowLeftOnRectangleIcon className="h-4 w-4" />
                                    Sign Out
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
