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

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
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
        return withLovableAiGatewayRunIdHeader(result.toUIMessageStreamResponse(), runIdFetch);
      },
    },
  },
});
