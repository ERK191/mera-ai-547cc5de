import { authenticateRequest } from "@/lib/request-auth.server";
import { ageStatusSchema, contentBlock } from "@/lib/safety";

export async function safetyAccess(request: Request, text = "") {
  const client = await authenticateRequest(request);
  const deny = (error: string, status: number) => ({ ok: false as const, response: Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } }) });
  if (!client) return deny("Please sign in to use Mera.", 401);
  const { data, error } = await client.rpc("account_age_status");
  const parsed = ageStatusSchema.safeParse(data);
  if (error || !parsed.success) return deny("Couldn’t check your age settings. Try again.", 503);
  if (parsed.data === "unconfirmed") return deny("Confirm your birth date before using Mera.", 403);
  if (parsed.data === "blocked" || parsed.data === "parent_required") {
    return deny("A parent or guardian must set up parental controls before this account can use Mera.", 403);
  }
  const adult = parsed.data === "adult";
  const blocked = contentBlock(text, adult);
  if (blocked) return deny(blocked, 403);
  return { ok: true as const, client, adult };
}
