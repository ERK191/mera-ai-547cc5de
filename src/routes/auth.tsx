import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/AuthPage";
export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Sign in — Mera" },
    { name: "description", content: "Sign in or create your Mera account for 300 messages every week." },
    { property: "og:title", content: "Sign in — Mera" },
    { property: "og:description", content: "Your Mera account, with 300 weekly messages." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AuthPage,
});