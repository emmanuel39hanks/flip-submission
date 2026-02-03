import { getUserId } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const userId = await getUserId();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { token, title } = body; // Optional custom title

        if (!token) {
            return NextResponse.json({ error: "Invalid token" }, { status: 400 });
        }

        // 1. Find and validate invite
        const invite = await prisma.invite.findUnique({
            where: { token },
            include: { team: true }
        });

        if (!invite) {
            return NextResponse.json({ error: "Invite not found" }, { status: 404 });
        }

        if (new Date() > invite.expiresAt) {
            return NextResponse.json({ error: "Invite expired" }, { status: 400 });
        }

        // 2. Add user to team
        // Check if already member
        const existingMember = await prisma.member.findUnique({
            where: {
                teamId_userId: {
                    teamId: invite.teamId,
                    userId
                }
            }
        });

        if (existingMember) {
            return NextResponse.json({ error: "Already a member of this team" }, { status: 400 });
        }

        const member = await prisma.member.create({
            data: {
                userId,
                teamId: invite.teamId,
                role: invite.role,
                title: title || "Member"
            }
        });

        return NextResponse.json({ success: true, teamId: invite.teamId });
    } catch (error) {
        console.error("Join Team Error:", error);
        return NextResponse.json({ error: "Failed to join team" }, { status: 500 });
    }
}
