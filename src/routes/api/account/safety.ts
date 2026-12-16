import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ageStatusSchema, ageFromBirthDate } from "@/lib/safety";
const birthSchema = z.object({ birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).strict();
async function account(request: Request) {
  const { authenticateRequest } = await import("@/lib/request-auth.server");
  return authenticateRequest(request);
}
const headers = { "Cache-Control": "no-store" };
export const Route = createFileRoute("/api/account/safety")({ server: { handlers: {
  GET: async ({ request }) => {
    const client = await account(request);
    if (!client) return Response.json({ error: "Please sign in." }, { status: 401, headers });
    const { data, error } = await client.rpc("account_age_status");
    const status = ageStatusSchema.safeParse(data);
    const { data: user } = await client.auth.getUser();
    if (error || !status.success || !user.user) return Response.json({ error: "Couldn’t load safety settings." }, { status: 503, headers });
    const role = await client.rpc("has_role", { _user_id: user.user.id, _role: "admin" });
    if (role.error) return Response.json({ error: "Couldn’t load account role." }, { status: 503, headers });
    return Response.json({ status: status.data, admin: role.data === true }, { headers });
  },
  POST: async ({ request }) => {
    const client = await account(request);
    if (!client) return Response.json({ error: "Please sign in." }, { status: 401, headers });
    const input = birthSchema.safeParse(await request.json().catch(() => null));
    if (!input.success || ageFromBirthDate(input.data.birthDate) === "unconfirmed") return Response.json({ error: "Enter a valid birth date that is not in the future." }, { status: 400, headers });
    const { error } = await client.rpc("confirm_birth_date", { _birth_date: input.data.birthDate });
    if (error) return Response.json({ error: "Couldn’t confirm that birth date. It must be valid and can only be saved once." }, { status: 400, headers });
    return Response.json({ ok: true }, { headers });
  },
} } });
