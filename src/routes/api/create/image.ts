import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const imageRequestSchema = z.object({
  prompt: z.string().trim().min(3).max(2000),
}).strict();

export const Route = createFileRoute("/api/create/image")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const input = imageRequestSchema.safeParse(await request.json().catch(() => null));
        if (!input.success) {
          return Response.json({ error: "Describe the image in 3 to 2,000 characters." }, { status: 400 });
        }

        const { consumeCreationMessage, creationFailure, creationJson } = await import("@/lib/creation.server");
        const allowance = await consumeCreationMessage(request, input.data.prompt);
        if (!allowance.ok) return allowance.response;

        try {
          const { generateImage } = await import("@lovable.dev/ai-gateway");
          const result = await generateImage({
            model: "openai/gpt-image-2.5-sunburst",
            prompt: "Create a safe, non-explicit image. No nudity, sexual content, exploitation or graphic violence. " + input.data.prompt,
            size: "1024x1024",
            quality: "medium",
            output_format: "jpeg",
            output_compression: 85,
            n: 1,
          });
          const encoded = result.data?.[0]?.b64_json;
          if (!encoded) throw new Error("The image service returned no image.");

          return creationJson({
            url: `data:image/jpeg;base64,${encoded}`,
            mediaType: "image/jpeg",
            filename: "mera-creation.jpg",
          }, allowance.remaining);
        } catch (error) {
          const response = creationFailure(error, "image");
          response.headers.set("X-Mera-Remaining", String(allowance.remaining));
          return response;
        }
      },
    },
  },
});
