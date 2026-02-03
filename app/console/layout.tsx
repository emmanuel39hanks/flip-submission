import Sidebar from "./components/Sidebar";
import { getSession } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { redirect } from "next/navigation";

export default async function ConsoleLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getSession();

    if (!session) {
        redirect("/sign-in");
    }

    // Check if user has a team membership
    const membership = await prisma.member.findFirst({
        where: {
            userId: session.user.id
        }
    });

    if (!membership) {
        redirect("/onboarding");
    }

    return (
        <div className="min-h-screen bg-[#0F1115] text-white font-sans selection:bg-[#C2F84F] selection:text-black">
            <Sidebar />
            <main className="pl-64 min-h-screen">
                {children}
            </main>
        </div>
    );
}
