import { zipSync, strToU8 } from "fflate";
import type { GeneratedProject } from "@/lib/creation-schema";

export function createProjectArchive(project: GeneratedProject): Uint8Array {
  const entries: Record<string, Uint8Array> = {};
  for (const file of project.files) entries[file.path] = strToU8(file.content);
  return zipSync(entries, { level: 6 });
}

export function projectArchiveName(project: GeneratedProject): string {
  const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${slug || "mera-creation"}.zip`;
}

export function downloadProject(project: GeneratedProject) {
  const bytes = createProjectArchive(project);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: "application/zip" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = projectArchiveName(project);
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
