import { getSession, getUserId } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const userId = await getUserId();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { name } = body;

        if (!name || typeof name !== "string") {
            return NextResponse.json({ error: "Team name is required" }, { status: 400 });
        }

        // Create Team and Join as Owner
        // Use a transaction to ensure both or nothing
        const team = await prisma.team.create({
            data: {
                name,
                members: {
                    create: {
                        userId,
                        role: "OWNER",
                        title: "Founder" // Default title
                    }
                }
            }
        });

        return NextResponse.json({ team });
    } catch (error) {
        console.error("Create Team Error:", error);
        return NextResponse.json({ error: "Failed to create team" }, { status: 500 });
    }
}
