import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { Account } from "@/lib/api-schemas/account";
import { WEEKLY_MESSAGE_LIMIT, remainingMessages, weekStart } from "@/lib/message-limit";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAccount",
        output: Account,
        handler: async ({ supabase, userId }) => {
          const { readAccountStatus } = await import("@/lib/phone-account.server");
          const status = await readAccountStatus(supabase);
          const [role, usage, profile] = await Promise.all([
            supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
            supabase.from("weekly_usage").select("count").eq("user_id", userId).eq("week_start", weekStart()).maybeSingle(),
            supabase.from("profiles").select("display_name").eq("id", userId).maybeSingle(),
          ]);
          if (role.error || usage.error || profile.error) throw apiError(503, "Couldn’t load your account. Try again.");
          return {
            status,
            admin: role.data === true,
            remaining: remainingMessages(usage.data?.count ?? 0),
            weeklyLimit: WEEKLY_MESSAGE_LIMIT,
            displayName: profile.data?.display_name ?? null,
          };
        },
      }),
      apiDelete({
        name: "deleteAccount",
        output: z.object({ deleted: z.literal(true) }),
        handler: async ({ userId }) => {
          // Removing a sign-in needs the privileged client; it is scoped to the verified caller only.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const cleared = await Promise.all([
            supabaseAdmin.from("weekly_usage").delete().eq("user_id", userId),
            supabaseAdmin.from("parental_controls").delete().eq("user_id", userId),
            supabaseAdmin.from("user_roles").delete().eq("user_id", userId),
          ]);
          if (cleared.some((result) => result.error)) throw apiError(503, "Couldn’t delete your account. Try again.");
          const profile = await supabaseAdmin.from("profiles").delete().eq("id", userId);
          if (profile.error) throw apiError(503, "Couldn’t delete your account. Try again.");
          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw apiError(503, "Couldn’t delete your account. Try again.");
          return { deleted: true as const };
        },
      }),
    ),
  },
});
