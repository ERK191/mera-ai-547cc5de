import {
  AuthenticationError,
  ConfigurationError,
  GatewayError,
  PaymentRequiredError,
  PermissionDeniedError,
  RateLimitError,
  RequestRejectedError,
} from "@lovable.dev/ai-gateway";
import { authenticateRequest } from "@/lib/request-auth.server";
import { LIMIT_MESSAGE } from "@/lib/message-limit";

export type CreationAllowance =
  | { ok: true; remaining: number }
  | { ok: false; response: Response };

/** Every creation counts as one of the account's fixed weekly messages. */
export async function consumeCreationMessage(request: Request): Promise<CreationAllowance> {
  const client = await authenticateRequest(request);
  if (!client) {
    return { ok: false, response: Response.json({ error: "Please sign in to create with Mera." }, { status: 401 }) };
  }
  const { data: remaining, error } = await client.rpc("consume_message");
  if (error || remaining === null) {
    return { ok: false, response: Response.json({ error: "Couldn’t check your weekly messages. Please try again." }, { status: 503 }) };
  }
  if (remaining < 0) {
    return {
      ok: false,
      response: Response.json(
        { error: LIMIT_MESSAGE },
        { status: 429, headers: { "X-Mera-Remaining": "0", "Cache-Control": "no-store" } },
      ),
    };
  }
  return { ok: true, remaining };
}

export function creationFailure(error: unknown, creation: "image" | "project"): Response {
  let message = `Mera couldn’t create that ${creation === "image" ? "image" : "project"}. Please try a clearer description.`;
  let status = 500;

  if (error instanceof PaymentRequiredError) {
    message = "Mera is out of AI credits. Top up credits to keep creating.";
    status = 402;
  } else if (error instanceof RateLimitError) {
    message = "Mera is being rate limited — try again in a moment.";
    status = 429;
  } else if (error instanceof PermissionDeniedError) {
    message = "Mera’s AI access is blocked for this workspace.";
    status = 403;
  } else if (error instanceof AuthenticationError || error instanceof ConfigurationError) {
    message = "Mera’s AI is not configured correctly.";
    status = 500;
  } else if (error instanceof RequestRejectedError) {
    message = "Mera couldn’t use that description. Try changing or shortening it.";
    status = 400;
  } else if (error instanceof GatewayError) {
    message = `Mera’s ${creation === "image" ? "image" : "project"} service is having trouble — try again in a moment.`;
    status = 502;
  }

  return Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
}

export function creationJson(data: unknown, remaining: number) {
  return Response.json(data, {
    headers: { "X-Mera-Remaining": String(remaining), "Cache-Control": "no-store" },
  });
}
