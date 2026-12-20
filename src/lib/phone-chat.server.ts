import {
  AuthenticationError,
  ConfigurationError,
  GatewayError,
  PaymentRequiredError,
  PermissionDeniedError,
  RateLimitError,
  RequestRejectedError,
  streamResponse,
} from "@lovable.dev/ai-gateway";
import { apiError } from "@/lib/api-route";

type Turn = { role: "user" | "assistant"; text: string };

/** Every AI failure becomes a sentence the person can act on, as on the website. */
function describeFailure(error: unknown) {
  if (error instanceof PaymentRequiredError) return apiError(402, "Mera is out of AI credits. Top up credits to keep chatting.");
  if (error instanceof RateLimitError) return apiError(429, "Mera is being rate limited. Try again in a moment.");
  if (error instanceof PermissionDeniedError) return apiError(403, "Mera’s AI access is blocked for this workspace.");
  if (error instanceof AuthenticationError || error instanceof ConfigurationError) {
    return apiError(500, "Mera’s AI is not configured correctly.");
  }
  if (error instanceof RequestRejectedError) return apiError(400, "Mera couldn’t use that message. Try changing or shortening it.");
  if (error instanceof GatewayError) return apiError(502, "Mera’s AI is having trouble. Try again in a moment.");
  return apiError(500, "Something went wrong while talking to Mera.");
}

export async function generatePhoneReply({ instructions, messages }: { instructions: string; messages: Turn[] }) {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6.1-sol",
      instructions,
      input: messages.map((message) => ({ role: message.role, content: message.text })),
      reasoning: { effort: "low" },
    });
    let reply = "";
    let refusal = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") reply += event.delta;
      if (event.type === "response.refusal.delta") refusal += event.delta;
    }
    const text = (reply || refusal).trim();
    if (!text) throw apiError(502, "Mera didn’t answer. Try again in a moment.");
    return text;
  } catch (error) {
    if (error instanceof Error && error.name === "ApiRouteError") throw error;
    throw describeFailure(error);
  }
}
