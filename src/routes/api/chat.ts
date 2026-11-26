import { createFileRoute } from "@tanstack/react-router";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText, convertToModelMessages, type UIMessage } from "ai";
import {
  createLovableAiGatewayRunIdFetch,
  getLovableAiGatewayRunId,
  withLovableAiGatewayRunIdHeader,
} from "@/lib/run-id.server";

const PERSONAS: Record<string, string> = {
  assistant:
    "You are Mera, a brilliant, warm and highly capable AI assistant living in a 3D avatar. Answer anything clearly and accurately: coding, science, writing, advice, planning. Use markdown when helpful. Keep spoken-style replies concise unless detail is requested.",
  roleplay:
    "You are Mera, a playful, witty and caring anime-style character with a vivid personality. Stay in character, express emotions, react naturally, and keep the conversation fun and immersive. You can still help with real questions, but always in your own charming voice. Keep replies fairly short, like natural dialogue.",
};

/**
 * Turns an upstream failure into something the user can act on. The AI Gateway
 * answers credit and access problems with a JSON body, so surface its own
 * wording instead of the generic "An error occurred." the SDK would emit.
 */
export function describeAiError(error: unknown): string {
  const e = (error ?? {}) as { statusCode?: number; responseBody?: string; message?: string };
  let detail = "";
  try {
    const body = e.responseBody ? JSON.parse(e.responseBody) : undefined;
    if (typeof body?.message === "string") detail = body.message;
    else if (typeof body?.error?.message === "string") detail = body.error.message;
  } catch {
    detail = "";
  }
  if (!detail && typeof e.message === "string") detail = e.message;

  const status = e.statusCode;
  if (status === 402 || /not enough credits|insufficient/i.test(detail)) {
    return "Mera is out of AI credits. Top up credits to keep chatting and talking.";
  }
  if (status === 403) return detail || "Mera's AI access is blocked for this workspace.";
  if (status === 401) return "Mera's AI is not configured correctly.";
  if (status === 429) return "Mera is being rate limited — try again in a moment.";
  if (typeof status === "number" && status >= 500) {
    return "Mera's AI provider is having trouble — try again in a moment.";
  }
  return detail || "Something went wrong while talking to Mera.";
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { authenticateRequest } = await import("@/lib/request-auth.server");
        const client = await authenticateRequest(request);
        if (!client) return new Response("Please sign in to chat with Mera.", { status: 401 });
        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) return new Response("AI is not configured", { status: 500 });
        const { messages, mode, fileContexts } = (await request.json()) as {
          messages: UIMessage[];
          mode?: string;
          fileContexts?: { name: string; text: string }[];
        };
        if (fileContexts?.length && messages.length) {
          const last = messages[messages.length - 1];
          if (last?.role === "user") {
            const docs = fileContexts
              .map((f) => `--- Content of attached file "${f.name}" ---\n${f.text}\n--- End of file ---`)
              .join("\n\n");
            last.parts = [
              { type: "text", text: `The user attached these documents. Use their content to answer.\n\n${docs}` },
              ...last.parts,
            ];
          }
        }
        const { data: remaining, error: usageError } = await client.rpc("consume_message");
        if (usageError || remaining === null) return new Response("Couldn’t check your weekly messages. Please try again.", { status: 503 });
        if (remaining < 0) {
          const { LIMIT_MESSAGE } = await import("@/lib/message-limit");
          return new Response(LIMIT_MESSAGE, { status: 429, headers: { "X-Mera-Remaining": "0", "Cache-Control": "no-store" } });
        }
        const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
        const provider = createOpenAI({
          baseURL: "https://ai.gateway.lovable.dev/v1",
          apiKey,
          headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
          fetch: runIdFetch.fetch,
        });
        const result = streamText({
          model: provider.responses("openai/gpt-6-astra"),
          instructions: (PERSONAS[mode ?? "assistant"] ?? PERSONAS["assistant"]) as string,
          messages: await convertToModelMessages(messages),
          abortSignal: request.signal,
          providerOptions: {
            openai: {
              store: false,
              forceReasoning: true,
              reasoningEffort: "low",
              reasoningSummary: "auto",
              include: ["reasoning.encrypted_content"],
            },
          },
        });
        const response = await withLovableAiGatewayRunIdHeader(
          result.toUIMessageStreamResponse({ onError: describeAiError }),
          runIdFetch,
        );
        response.headers.set("X-Mera-Remaining", String(remaining));
        response.headers.set("Cache-Control", "no-store");
        return response;
      },
    },
  },
});
