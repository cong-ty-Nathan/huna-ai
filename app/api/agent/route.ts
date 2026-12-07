import { AgentConfig, db } from "@/db";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(req: NextRequest) {
    try {
        const body = await req.json();
        const agentID = body?.agentId ?? body?.agentID;

        if (!agentID || typeof agentID !== "string") {
            return NextResponse.json(
                { message: "agentID is required" },
                { status: 400 }
            );
        }

        const deletedAgents = await db
            .delete(AgentConfig)
            .where(eq(AgentConfig.agentId, agentID))
            .returning();

        if (deletedAgents.length === 0) {
            return NextResponse.json(
                { message: "Agent ID Not Found!" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { message: "Deleted Successfully", deleted: deletedAgents[0] },
            { status: 200 }
        );
    } catch (error) {
        console.error("DELETE /api/... error:", error);
        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
        );
    }
}





export async function POST(req: NextRequest) {
    try {
        const data = await req.json();
        let id = data.agentID;
        let type = data.type;

        if (!id || typeof id !== "string") {
            return NextResponse.json(
                { message: "agentID is required" },
                { status: 400 }
            );
        }

        const updateStatusAgent = await db
            .update(AgentConfig).set({ status: type })
            .where(eq(AgentConfig.agentId, id))
            .returning();

        if (updateStatusAgent.length === 0) {
            return NextResponse.json(
                { message: type },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { message: type },
            { status: 200 }
        );
    } catch (error) {
        console.error("POST /api/... error:", error);
        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
        );
    }
}