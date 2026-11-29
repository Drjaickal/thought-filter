
import { RewriteTone } from "@prisma/client";

export interface RewriteRequest {
    text: string;
    tone: RewriteTone;
}

export interface RewriteResult {
    rewrittenText: string;

    // Optional analysis fields
    intent: string | null;
    emotion: string | null;
    audience: string | null;
    toxicity: number | null;

    model: string;
    promptVersion: string;
}
