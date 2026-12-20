import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { LIMIT_MESSAGE } from "@/lib/message-limit";
import { PERSONAS } from "@/lib/personas";
import { contentBlock, safetyInstructions } from "@/lib/safety";

const ChatTurn = z.object({
  role: z.enum(["user", "assistant"]),
  text: z.string().trim().min(1).max(8000),
});

export const Route = createFileRoute("/api/public/messages")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "sendMessage",
        input: z.object({
          // The conversation so far, oldest first, ending with the message being sent.
          messages: z.array(ChatTurn).min(1).max(40),
          mode: z.enum(["assistant", "roleplay"]),
        }),
        output: z.object({ reply: z.string(), remaining: z.number().int().min(0) }),
        handler: async ({ input, supabase }) => {
          const last = input.messages[input.messages.length - 1];
          if (!last || last.role !== "user") throw apiError(400, "Write a message for Mera first.");

          const { requireChatAccess } = await import("@/lib/phone-account.server");
          const { adult } = await requireChatAccess(supabase);
          const blocked = contentBlock(last.text, adult);
          if (blocked) throw apiError(403, blocked);

          // Counted in the database, so the phone and the website share one weekly allowance.
          const { data: remaining, error } = await supabase.rpc("consume_message");
          if (error || remaining === null) throw apiError(503, "Couldn’t check your weekly messages. Please try again.");
          if (remaining < 0) throw apiError(429, LIMIT_MESSAGE);

          const { generatePhoneReply } = await import("@/lib/phone-chat.server");
          const reply = await generatePhoneReply({
            instructions: `${PERSONAS[input.mode]}\nYou are replying inside a phone app that shows plain text: write without markdown symbols.\n${safetyInstructions(adult)}`,
            messages: input.messages,
          });
          const unsafe = contentBlock(reply, adult);
          if (unsafe) throw apiError(403, unsafe);
          return { reply, remaining };
        },
      }),
    ),
  },
});
