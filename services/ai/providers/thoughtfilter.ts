
export type ThoughtFilterTone =
    | "Professional"
    | "Friendly"
    | "Corporate"
    | "Confident";

export interface ThoughtFilterRequest {
    message: string;
    tone: ThoughtFilterTone;
    context?: string;
}

export interface ThoughtFilterResponse {
    rewritten_message: string;
    tone: ThoughtFilterTone;
    model: string;
    generation_time_seconds: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export async function rewriteWithThoughtFilter(
    request: ThoughtFilterRequest
): Promise<ThoughtFilterResponse> {
    const baseUrl = process.env.THOUGHTFILTER_API_URL
        ?.trim()
        .replace(/\/+$/, "");

    const apiKey = process.env.THOUGHTFILTER_API_KEY;

    if (!baseUrl) {
        throw new Error("THOUGHTFILTER_API_URL is not configured.");
    }

    if (!apiKey) {
        throw new Error("THOUGHTFILTER_API_KEY is not configured.");
    }

    let response: Response;

    try {
        response = await fetch(`${baseUrl}/rewrite`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                message: request.message,
                tone: request.tone,
                context: request.context ?? "General communication",
            }),
            cache: "no-store",
            signal: AbortSignal.timeout(60_000),
        });
    } catch (error) {
        if (
            error instanceof Error &&
            (error.name === "TimeoutError" || error.name === "AbortError")
        ) {
            throw new Error("ThoughtFilter inference request timed out.");
        }

        throw new Error(
            "Unable to connect to the ThoughtFilter inference service."
        );
    }

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
        const detail =
            isRecord(data) && typeof data.detail === "string"
                ? data.detail
                : "Inference request failed.";

        throw new Error(
            `ThoughtFilter API error (${response.status}): ${detail}`
        );
    }

    if (
        !isRecord(data) ||
        typeof data.rewritten_message !== "string" ||
        !data.rewritten_message.trim() ||
        typeof data.tone !== "string" ||
        !["Professional", "Friendly", "Corporate", "Confident"].includes(
            data.tone
        ) ||
        typeof data.model !== "string" ||
        typeof data.generation_time_seconds !== "number"
    ) {
        throw new Error("ThoughtFilter returned an invalid response.");
    }

    return data as unknown as ThoughtFilterResponse;
}
