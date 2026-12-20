import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { StatusResult } from "@/lib/api-schemas/account";

export const Route = createFileRoute("/api/public/parental-controls")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "setParentalControls",
        input: z.object({ parentEmail: z.email().max(254), parentApproved: z.literal(true) }),
        output: StatusResult,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.rpc("set_parental_controls", { _parent_email: input.parentEmail.trim() });
          if (error) {
            throw apiError(400, "Couldn’t save parental controls. Check the email and confirm this account is under 13.");
          }
          const { readAccountStatus } = await import("@/lib/phone-account.server");
          return { status: await readAccountStatus(supabase) };
        },
      }),
    ),
  },
});
