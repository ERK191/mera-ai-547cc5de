import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ageStatusSchema, ageFromBirthDate } from "@/lib/safety";

const safetyInputSchema = z.union([
  z.object({ birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).strict(),
  z.object({ parentEmail: z.string().trim().email().max(254), parentApproved: z.literal(true) }).strict(),
]);

async function account(request: Request) {
  const { authenticateRequest } = await import("@/lib/request-auth.server");
  return authenticateRequest(request);
}

const headers = { "Cache-Control": "no-store" };

async function saveParentalControls(request: Request, parentEmail: string) {
  const baseUrl = process.env["SUPABASE_URL"]?.replace(/\/+$/, "");
  const publishableKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const authorization = request.headers.get("Authorization");
  if (!baseUrl || !publishableKey || !authorization) return false;
  const response = await fetch(`${baseUrl}/rest/v1/rpc/set_parental_controls`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: publishableKey,
      Authorization: authorization,
    },
    body: JSON.stringify({ _parent_email: parentEmail }),
  }).catch(() => null);
  return response?.ok === true;
}

export const Route = createFileRoute("/api/account/safety")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const client = await account(request);
        if (!client) return Response.json({ error: "Please sign in." }, { status: 401, headers });
        const { data, error } = await client.rpc("account_age_status");
        const status = ageStatusSchema.safeParse(data);
        const { data: user } = await client.auth.getUser();
        if (error || !status.success || !user.user) {
          return Response.json({ error: "Couldn’t load safety settings." }, { status: 503, headers });
        }
        const role = await client.rpc("has_role", { _user_id: user.user.id, _role: "admin" });
        if (role.error) return Response.json({ error: "Couldn’t load account role." }, { status: 503, headers });
        return Response.json({ status: status.data, admin: role.data === true }, { headers });
      },
      POST: async ({ request }) => {
        const client = await account(request);
        if (!client) return Response.json({ error: "Please sign in." }, { status: 401, headers });
        const input = safetyInputSchema.safeParse(await request.json().catch(() => null));
        if (!input.success) {
          return Response.json({ error: "Enter valid age or parent/guardian details." }, { status: 400, headers });
        }

        if ("parentEmail" in input.data) {
          const { error } = await client.rpc("set_parental_controls", { _parent_email: input.data.parentEmail });
          if (error) {
            return Response.json(
              { error: "Couldn’t save parental controls. Check the email and confirm this account is under 13." },
              { status: 400, headers },
            );
          }
          return Response.json({ ok: true }, { headers });
        }

        if (ageFromBirthDate(input.data.birthDate) === "unconfirmed") {
          return Response.json({ error: "Enter a valid birth date that is not in the future." }, { status: 400, headers });
        }
        const { error } = await client.rpc("confirm_birth_date", { _birth_date: input.data.birthDate });
        if (error) {
          return Response.json(
            { error: "Couldn’t confirm that birth date. It must be valid and can only be saved once." },
            { status: 400, headers },
          );
        }
        return Response.json({ ok: true }, { headers });
      },
    },
  },
});
