import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { contentBlock, safetyInstructions } from "@/lib/safety";
import { generatedProjectSchema } from "@/lib/creation-schema";

const projectRequestSchema = z.object({
  prompt: z.string().trim().min(3).max(6000),
}).strict();

const projectJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    name: { type: "string" },
    summary: { type: "string" },
    platform: { type: "string" },
    files: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          path: { type: "string" },
          content: { type: "string" },
        },
        required: ["path", "content"],
      },
    },
    buildInstructions: { type: "array", items: { type: "string" } },
  },
  required: ["name", "summary", "platform", "files", "buildInstructions"],
} as const;

const INSTRUCTIONS = `You are Mera's app and game creation engine. Build a complete, small, functional project matching the user's request.
Rules:
- Always include index.html at the project root. It must be a self-contained, polished, immediately playable or usable browser version with inline CSS and JavaScript.
- The browser version must work without a server, build step, API key, account, paid service, CDN, external asset or external font. Use original CSS shapes, canvas, SVG, emoji-free icons or embedded data when visuals are needed.
- No placeholders, TODOs, fake buttons or claims that unfinished features work. Include only working features.
- For Android or iOS requests, also include the minimal Capacitor wrapper files and accurate free local build instructions. For Windows or macOS requests, include minimal Electron wrapper files and accurate free local build instructions. For other requests, include any genuinely useful project files.
- Include README.md with setup, browser preview and platform build steps. Never claim the ZIP contains a compiled or signed APK, IPA, EXE or app bundle.
- Mention platform signing honestly when relevant. Do not require paid services for browser use or local Android/Windows/macOS builds; note that Apple controls its own distribution/signing requirements.
- Keep the project focused: normally 2 to 12 files and under 250,000 total characters. Use safe relative file paths only.
- Return only data matching the supplied JSON schema. Summary must be one or two friendly sentences and must mention the instant preview.`;

export const Route = createFileRoute("/api/create/project")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const input = projectRequestSchema.safeParse(await request.json().catch(() => null));
        if (!input.success) {
          return Response.json({ error: "Describe the app or game in 3 to 6,000 characters." }, { status: 400 });
        }

        const { consumeCreationMessage, creationFailure, creationJson } = await import("@/lib/creation.server");
        const allowance = await consumeCreationMessage(request, input.data.prompt);
        if (!allowance.ok) return allowance.response;

        try {
          const { streamResponse } = await import("@lovable.dev/ai-gateway");
          const stream = await streamResponse({
            model: "openai/gpt-6.1-sol",
            instructions: INSTRUCTIONS + "\n" + safetyInstructions(allowance.adult),
            input: `Create this project. Return JSON matching the schema.\n\nUser request:\n${input.data.prompt}`,
            reasoning: { effort: "low" },
            max_output_tokens: 32000,
            text: {
              format: {
                type: "json_schema",
                name: "mera_project",
                schema: projectJsonSchema,
                strict: true,
              },
            },
          });

          let output = "";
          let refusal = "";
          for await (const event of stream) {
            if (event.type === "response.output_text.delta") output += event.delta;
            if (event.type === "response.refusal.delta") refusal += event.delta;
          }
          if (refusal) {
            return Response.json({ error: refusal }, { status: 400, headers: {
              "X-Mera-Remaining": String(allowance.remaining),
              "Cache-Control": "no-store",
            } });
          }

          const parsed = generatedProjectSchema.safeParse(JSON.parse(output));
          if (!parsed.success) throw new Error("The generated project did not include a valid instant preview.");
          const blocked = contentBlock(JSON.stringify(parsed.data), allowance.adult);
          if (blocked) return Response.json({ error: blocked }, { status: 403, headers: { "Cache-Control": "no-store", "X-Mera-Remaining": String(allowance.remaining) } });
          return creationJson(parsed.data, allowance.remaining);
        } catch (error) {
          const response = creationFailure(error, "project");
          response.headers.set("X-Mera-Remaining", String(allowance.remaining));
          return response;
        }
      },
    },
  },
});
