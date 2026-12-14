import ReactMarkdown from "react-markdown";
import { Download } from "lucide-react";
import type { UIMessage } from "ai";
import { generatedProjectSchema } from "@/lib/creation-schema";
import { ProjectCreationCard } from "@/components/ProjectCreationCard";

type MessagePart = UIMessage["parts"][number];

export function ChatMessagePart({ part, index }: { part: MessagePart; index: number }) {
  if (part.type === "text") return <ReactMarkdown key={index}>{part.text}</ReactMarkdown>;

  if (part.type === "file" && part.mediaType.startsWith("image/")) {
    return (
      <figure key={index} className="my-3 max-w-md">
        <img
          src={part.url}
          alt={part.filename || "Mera’s generated image"}
          className="max-h-[32rem] w-full rounded-2xl border border-border object-contain"
        />
        <figcaption>
          <a
            href={part.url}
            download={part.filename || "mera-image"}
            className="mt-2 inline-flex items-center gap-2 rounded-md border border-input px-3 py-2 text-xs font-medium text-foreground hover:bg-accent"
          >
            <Download size={14} />Download image
          </a>
        </figcaption>
      </figure>
    );
  }

  if (part.type === "data-mera-project") {
    const parsed = generatedProjectSchema.safeParse(part.data);
    if (parsed.success) return <ProjectCreationCard key={index} project={parsed.data} />;
  }

  return null;
}
