import { useState } from "react";
import { Code2, Download, Gamepad2, Play } from "lucide-react";
import type { GeneratedProject } from "@/lib/creation-schema";
import { downloadProject } from "@/lib/project-download";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function ProjectCreationCard({ project }: { project: GeneratedProject }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const preview = project.files.find((file) => file.path === "index.html");

  return (
    <article className="my-3 max-w-xl overflow-hidden rounded-2xl border border-border bg-muted/50">
      <div className="flex items-start gap-3 p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Gamepad2 size={20} />
        </span>
        <div className="min-w-0">
          <h3 className="font-semibold text-foreground">{project.name}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{project.platform} · {project.files.length} files</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 px-4 pb-4">
        {preview && (
          <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
            <DialogTrigger asChild>
              <Button size="sm"><Play />Preview now</Button>
            </DialogTrigger>
            <DialogContent className="flex h-[85dvh] max-w-5xl flex-col p-3 sm:p-4">
              <DialogHeader className="pr-8">
                <DialogTitle>{project.name}</DialogTitle>
              </DialogHeader>
              <iframe
                title={`${project.name} preview`}
                srcDoc={preview.content}
                sandbox="allow-scripts"
                referrerPolicy="no-referrer"
                className="min-h-0 flex-1 rounded-lg border border-border bg-background"
              />
            </DialogContent>
          </Dialog>
        )}
        <Button size="sm" variant="outline" onClick={() => downloadProject(project)}>
          <Download />Download source ZIP
        </Button>
      </div>
      <details className="border-t border-border px-4 py-3 text-sm">
        <summary className="flex cursor-pointer items-center gap-2 font-medium"><Code2 size={15} />Build instructions</summary>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          This download contains source code and a browser preview, not a signed APK, IPA or EXE. Some platforms require their own signing before installation or distribution.
        </p>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted-foreground">
          {project.buildInstructions.map((instruction, index) => <li key={index}>{instruction}</li>)}
        </ol>
      </details>
    </article>
  );
}
