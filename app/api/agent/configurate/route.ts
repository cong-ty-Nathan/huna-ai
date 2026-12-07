import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { AgentConfigSystemPrompt } from "@/data/Prompt";
import { ToolConfigRespSchema } from "@/data/ResponseSchema";
import { AgentConfig, AgentRun, db } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { desc, eq } from "drizzle-orm";
import { calculateNextDailyRun } from "@/lib/schedule-agent";


const MODELS = ["gemini-3.5-flash-lite", "gemini-2.5-flash"];

function getErrorStatus(err: unknown): number | undefined {
    if (!err || typeof err !== "object") return undefined;
    const anyErr = err as { status?: number; code?: number; response?: { status?: number } };
    return anyErr.status ?? anyErr.code ?? anyErr.response?.status;
}

async function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithRetry(
    ai: GoogleGenAI,
    model: string,
    contents: string,
    maxRetries = 3,
    baseDelayMs = 1000
) {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await ai.models.generateContent({
                model,
                contents,
                config: {
                    thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
                    responseMimeType: "application/json",
                    responseSchema: ToolConfigRespSchema,
                },
            });
        } catch (err) {
            const status = getErrorStatus(err);
            const isRetryable = status === 503 || status === 429;

            if (!isRetryable || attempt === maxRetries) {
                throw err;
            }

            const expDelay = baseDelayMs * Math.pow(2, attempt);
            const jitter = Math.random() * 300;
            await sleep(expDelay + jitter);
        }
    }

    throw new Error("Unexpected retry loop exit");
}

async function generateWithFallback(ai: GoogleGenAI, contents: string) {
    let lastError: unknown;

    for (const model of MODELS) {
        try {
            return await generateWithRetry(ai, model, contents);
        } catch (err) {
            lastError = err;
            const status = getErrorStatus(err);
            // Chỉ chuyển model dự phòng nếu vẫn bị quá tải tạm thời
            if (status !== 503 && status !== 429) {
                throw err;
            }
            console.warn(`Model ${model} gặp lỗi ${status}, thử model tiếp theo...`);
        }
    }

    throw lastError;
}

export async function POST(req: NextRequest) {
    try {
        const user = await currentUser();
        const userEmail = user?.primaryEmailAddress?.emailAddress;
        if (!userEmail) {
            return NextResponse.json({ error: "Authentication required" }, { status: 401 });
        }
        const body = await req.json();
        const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
        const answers = typeof body?.answers === "string" ? body.answers.trim() : "";
        const timezone = typeof body?.timezone === "string" ? body.timezone.trim() : "";
        if (!prompt) {
            return NextResponse.json(
                { error: "Prompt is required" },
                { status: 400 }
            );
        }

        const apiKey = process.env.GOOGLE_CLOUD_GEIMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: "Missing Gemini API key" },
                { status: 500 }
            );
        }

        const ai = new GoogleGenAI({ apiKey });
        const completePrompt = answers
            ? `${prompt}\n\nAdditional answers:\n${answers}`
            : prompt;
        const contents = AgentConfigSystemPrompt.replace("{USER_PROMPT}", completePrompt);
        const response = await generateWithFallback(ai, contents);
        ///To Save Config Agent to Databse
        const aiOutput = JSON.parse(response.text ?? '{}');

        if (aiOutput.status == 'ready') {
            const agentId = crypto.randomUUID();

            const dbResult = await db.insert(AgentConfig).values({
                ...aiOutput.config,
                agentImage: 'https://api.dicebear.com/10.x/clay/svg?tags=animation&seed=' + agentId,
                agentId: agentId,
                userEmail,
                schedule: {
                    time: aiOutput.config.schedule.time,
                    type: aiOutput.config.schedule.type,
                    frequency: aiOutput.config.schedule.frequency,
                    timezone: timezone || 'UTC',
                },
            }).returning();

            //Generate Next Run and Add To Agent Run Table
            const schedule = aiOutput.config.schedule;
            if (schedule.type === 'recurring' && schedule.frequency === 'daily') {


                const firstRun = calculateNextDailyRun({
                    time: schedule.time,
                    timezone: schedule.timezone || 'UTC',
                });

                // Add first run to Agent Run Table
                if (firstRun) {
                    const runInsert = await db.insert(AgentRun).values({
                        agentId: agentId,
                        userEmail,
                        scheduledFor: firstRun,
                        timezone: schedule.timezone || 'UTC',
                        status: 'scheduled',
                    }).returning();
                    console.log(runInsert);
                }
            }

            // console.log(dbResult);

            return NextResponse.json({ ...dbResult[0], status_: 'ready' });
        }
        return NextResponse.json(JSON.parse(response.text ?? '{}'));
    } catch (e) {
        console.error("Error", e);
        const status = getErrorStatus(e);

        if (status === 503 || status === 429) {
            return NextResponse.json(
                {
                    error: "Model đang quá tải tạm thời, vui lòng thử lại sau ít giây.",
                    code: status,
                },
                { status }
            );
        }

        return NextResponse.json(
            { error: e instanceof Error ? e.message : "Internal Server Error" },
            { status: 500 }
        );
    }
}


export async function PUT(req: NextRequest) {
    const agentConfig = await req.json()

    try {

        const result = await db.update(AgentConfig).set(
            {
                ...agentConfig,
                createdAt: new Date()
            }
        ).where(eq(AgentConfig.agentId, agentConfig.agentId)).returning();
        // console.log(result[0]);
        return NextResponse.json(result[0]);
    } catch (err) {
        return NextResponse.json({ message: "Internal Server error" }, { status: 500 })
    }
}


export async function GET(req: NextRequest) {
    const user = await currentUser();
    const userEmail = user?.primaryEmailAddress?.emailAddress;
    if (!userEmail) {
        return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const result = await db.select().from(AgentConfig).where(eq(AgentConfig.userEmail, userEmail)).orderBy(desc(AgentConfig.createdAt));
    return NextResponse.json(result);
}