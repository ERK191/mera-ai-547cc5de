import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/AuthPage";
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Mera — Your 3D AI Companion" },
    { name: "description", content: "Create your Mera account and chat with your 3D AI companion, with 300 messages every week." },
    { property: "og:title", content: "Mera — Your 3D AI Companion" },
    { property: "og:description", content: "Meet Mera: your 3D AI companion with 300 weekly messages per account." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }), component: AuthPage,
});
