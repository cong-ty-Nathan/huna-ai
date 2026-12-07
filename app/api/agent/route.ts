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
        let updateStatusAgent = null;

        if (!id || typeof id !== "string") {
            return NextResponse.json(
                { message: "agentID is required" },
                { status: 400 }
            );
        }
        if (type == "active") {
            let findAgent = await db.select().from(AgentConfig).where(eq(AgentConfig.agentId, id));
            if (findAgent[0].status !== "active") {
                updateStatusAgent = await db
                    .update(AgentConfig).set({ status: "active" })
                    .where(eq(AgentConfig.agentId, id))
                    .returning();

            }
        } else {
            let findAgent = await db.select().from(AgentConfig).where(eq(AgentConfig.agentId, id));
            if (findAgent[0].status !== "deactive") {
                updateStatusAgent = await db
                    .update(AgentConfig).set({ status: "deactive" })
                    .where(eq(AgentConfig.agentId, id))
                    .returning();

            }
        }



        return NextResponse.json(
            { message: "Update Status Successfully" },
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