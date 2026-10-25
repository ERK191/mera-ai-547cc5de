import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/tts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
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
          return new Response(await res.text(), { status: res.status });
        }
        return new Response(res.body, {
          headers: { "Content-Type": res.headers.get("Content-Type") ?? "audio/wav" },
        });
      },
    },
  },
});
