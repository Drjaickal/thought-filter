
import { RewriteTone } from "@prisma/client";
import { RewriteRequest, RewriteResult } from "./types/ai.types";
import {
    rewriteWithThoughtFilter,
    ThoughtFilterTone,
} from "./providers/thoughtfilter";

const PROMPT_VERSION = "thoughtfilter-exp02-v1";

const TONE_MAP: Record<RewriteTone, ThoughtFilterTone> = {
    [RewriteTone.PROFESSIONAL]: "Professional",
    [RewriteTone.CORPORATE]: "Corporate",
    [RewriteTone.FRIENDLY]: "Friendly",
    [RewriteTone.EXECUTIVE]: "Confident",
};

export async function rewriteText(
    request: RewriteRequest
): Promise<RewriteResult> {
    try {
        const response = await rewriteWithThoughtFilter({
            message: request.text.trim(),
            tone: TONE_MAP[request.tone],
            context: "General communication",
        });

        return {
            rewrittenText: response.rewritten_message,
            intent: null,
            emotion: null,
            audience: null,
            toxicity: null,
            model: response.model,
            promptVersion: PROMPT_VERSION,
        };
    } catch (error) {
        console.error("ThoughtFilter rewrite failed:", error);

        throw new Error(
            "Unable to rewrite your thought at the moment. Please try again."
        );
    }
}
