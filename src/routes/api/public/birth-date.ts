import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { StatusResult } from "@/lib/api-schemas/account";
import { ageFromBirthDate } from "@/lib/safety";

export const Route = createFileRoute("/api/public/birth-date")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "confirmBirthDate",
        input: z.object({ birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }),
        output: StatusResult,
        handler: async ({ input, supabase }) => {
          if (ageFromBirthDate(input.birthDate) === "unconfirmed") {
            throw apiError(400, "Enter a valid birth date that is not in the future.");
          }
          const { error } = await supabase.rpc("confirm_birth_date", { _birth_date: input.birthDate });
          if (error) throw apiError(400, "Couldn’t confirm that birth date. It can only be saved once.");
          const { readAccountStatus } = await import("@/lib/phone-account.server");
          return { status: await readAccountStatus(supabase) };
        },
      }),
    ),
  },
});
