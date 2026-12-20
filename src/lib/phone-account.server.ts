import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { apiError } from "@/lib/api-route";
import type { AccountStatusValue } from "@/lib/api-schemas/account";
import { ageStatusSchema } from "@/lib/safety";

type Client = SupabaseClient<Database>;

export async function readAccountStatus(supabase: Client): Promise<AccountStatusValue> {
  const { data, error } = await supabase.rpc("account_age_status");
  const parsed = ageStatusSchema.safeParse(data);
  if (error || !parsed.success) throw apiError(503, "Couldn’t check your age settings. Try again.");
  return parsed.data === "blocked" ? "parent_required" : parsed.data;
}

/** Chat is open only to accounts with a confirmed age and, under 13, recorded parental setup. */
export async function requireChatAccess(supabase: Client): Promise<{ adult: boolean }> {
  const status = await readAccountStatus(supabase);
  if (status === "unconfirmed") throw apiError(403, "Confirm your birth date before using Mera.");
  if (status === "parent_required") {
    throw apiError(403, "A parent or guardian must set up parental controls before this account can use Mera.");
  }
  return { adult: status === "adult" };
}
