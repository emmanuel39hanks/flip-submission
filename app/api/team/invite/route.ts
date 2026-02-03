import { getSession, getUserId } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
    try {
        const userId = await getUserId();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Get user's team membership to verify permissions
        // Assuming single team for now or checking context
        const body = await req.json();
        const { teamId, role = "MEMBER" } = body;

        if (!teamId) {
            return NextResponse.json({ error: "Team ID required" }, { status: 400 });
        }

        // Verify requester is part of team (and maybe check for ADMIN/OWNER role)
        const membership = await prisma.member.findUnique({
            where: {
                teamId_userId: {
                    teamId,
                    userId
                }
            }
        });

        if (!membership || (membership.role !== "OWNER" && membership.role !== "ADMIN")) {
            return NextResponse.json({ error: "Insufficient permissions to invite" }, { status: 403 });
        }

        // Generate Token
        const token = crypto.randomBytes(16).toString("hex");
        const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 Days

        const invite = await prisma.invite.create({
            data: {
                teamId,
                token,
                role,
                expiresAt
            }
        });

        return NextResponse.json({ invite });
    } catch (error) {
        console.error("Invite Error:", error);
        return NextResponse.json({ error: "Failed to create invite" }, { status: 500 });
    }
}
