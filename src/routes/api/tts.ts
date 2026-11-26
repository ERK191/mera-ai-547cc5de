import { createFileRoute } from "@tanstack/react-router";

/**
 * Turns an upstream failure into a short, actionable sentence. Credit and
 * access problems come back as JSON from the gateway, so pass its own wording
 * through instead of dumping a raw body on the client.
 */
export function describeTtsError(status: number, body: string): string {
  let detail = "";
  try {
    const parsed = JSON.parse(body);
    detail = typeof parsed?.message === "string" ? parsed.message : "";
  } catch {
    detail = "";
  }
  if (status === 402 || /not enough credits|insufficient/i.test(detail)) {
    return "Mera is out of AI credits, so she can't speak. Top up credits to bring her voice back.";
  }
  if (status === 403) return detail || "Mera's AI access is blocked for this workspace.";
  if (status === 429) return "Mera's voice is rate limited — try again in a moment.";
  if (status >= 500) return "Mera's voice service is having trouble right now.";
  return detail || "Mera couldn't speak that.";
}

export const Route = createFileRoute("/api/tts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { authenticateRequest } = await import("@/lib/request-auth.server");
        if (!await authenticateRequest(request)) return Response.json({ error: "Please sign in to hear Mera." }, { status: 401 });
        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) return new Response("AI is not configured", { status: 500 });
        const { text } = (await request.json()) as { text: string };
        const clean = (text ?? "").replace(/[*_#`>\[\]()]/g, "").slice(0, 2000);
        if (!clean.trim()) return new Response("No text", { status: 400 });
        const res = await fetch("https://ai.gateway.lovable.dev/v1/audio/speech", {
          method: "POST",
          signal: request.signal,
          headers: {
            "Content-Type": "application/json",
            "Lovable-API-Key": apiKey,
            "X-Lovable-AIG-SDK": "fetch",
          },
          body: JSON.stringify({
            model: "google/gemini-3.1-flash-tts-preview",
            contents: [{ role: "user", parts: [{ text: `Read this as a professional adult British English female voiceover artist: clear Received Pronunciation accent, warm, friendly, polished and smooth, measured pace: ${clean}` }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Sulafat" } } },
            },
          }),
        });
        if (!res.ok) {
          const body = await res.text();
          return new Response(JSON.stringify({ error: describeTtsError(res.status, body) }), {
            status: res.status,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(res.body, {
          headers: { "Content-Type": res.headers.get("Content-Type") ?? "audio/wav" },
        });
      },
    },
  },
});
