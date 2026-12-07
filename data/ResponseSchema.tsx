import { Type, type Schema } from "@google/genai";

export const ToolConfigRespSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        status: {
            type: Type.STRING,
            enum: ["needs_clarification", "ready"],
        },
        clarificationQuestions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    question: { type: Type.STRING },
                    type: {
                        type: Type.STRING,
                        enum: [
                            "single_select",
                            "multi_select",
                            "text",
                            "number",
                            "date",
                            "time",
                        ],
                    },
                    options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                    },
                    allowCustom: { type: Type.BOOLEAN },
                    customPlaceholder: { type: Type.STRING },
                },
                required: ["id", "question", "type", "allowCustom"],
            },
        },
        config: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                instructions: { type: Type.STRING },
                objective: { type: Type.STRING },
                tools: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                },
                skills: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                },
                schedule: {
                    type: Type.OBJECT,
                    properties: {
                        type: { type: Type.STRING },
                        frequency: { type: Type.STRING },
                        time: { type: Type.STRING },
                    },
                    required: ["type", "frequency", "time"],
                },
                outputFormat: {
                    type: Type.STRING,
                    description:
                        'Detailed natural-language specification of the output structure, sections, key data points, and presentation style (e.g. "A structured daily plan featuring an overview of today\'s calendar schedule, high-priority tasks from Gmail, and recommended focus blocks"). Never output just "markdown" or "json".',
                },
            },
            required: [
                "name",
                "description",
                "instructions",
                "objective",
                "tools",
                "skills",
                "schedule",
                "outputFormat",
            ],
        },
    },
    required: ["status", "clarificationQuestions"],
};