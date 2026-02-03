import { prisma } from "@/app/lib/prisma";
import JoinButton from "./components/JoinButton";
import { getSession } from "@/app/lib/auth";
import { redirect } from "next/navigation";

export default async function InvitePage({
    params
}: {
    params: Promise<{ code: string }>
}) {
    const session = await getSession();
    if (!session) {
        redirect("/sign-in");
    }

    const { code } = await params;

    const invite = await prisma.invite.findUnique({
        where: { token: code },
        include: { team: true }
    });

    if (!invite) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0D0D0D] text-white">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-2">Invite Not Found</h1>
                    <p className="text-[#9CA3AF]">This invite link is invalid or has expired.</p>
                </div>
            </div>
        );
    }

    const isExpired = new Date() > invite.expiresAt;

    if (isExpired) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0D0D0D] text-white">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-2 text-red-500">Invite Expired</h1>
                    <p className="text-[#9CA3AF]">This invite link has expired.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0D0D0D] text-white font-sans p-4 relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-[#FF6B35]/5 to-transparent blur-3xl pointer-events-none"></div>

            <div className="relative z-10 max-w-md w-full bg-[#1A1A1A] p-8 rounded-2xl border border-[rgba(255,255,255,0.08)] text-center shadow-2xl">
                <div className="w-20 h-20 bg-[#252525] rounded-full mx-auto mb-6 flex items-center justify-center text-3xl font-black text-[#FF6B35] border border-[rgba(255,255,255,0.05)]">
                    {invite.team.name.substring(0, 2).toUpperCase()}
                </div>

                <h1 className="text-3xl font-bold mb-2 tracking-tight">Join {invite.team.name}</h1>
                <p className="text-[#9CA3AF] mb-8">
                    You have been invited to join this team as a <span className="text-white font-semibold">{invite.role.toLowerCase()}</span>.
                </p>

                <JoinButton token={code} />
            </div>
        </div>
    );
}
