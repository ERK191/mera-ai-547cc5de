/**
 * Client-side reading of files the user attaches to a chat message.
 *
 * Everything here runs in the browser only when the user picks a file. PDF
 * support is loaded lazily so the heavy parser never reaches the server build
 * or the first paint.
 */

const MAX_CHARS_PER_FILE = 20000;
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export const MAX_FILES = 5;

const DOC_RE =
  /\.(txt|md|markdown|mdx|csv|tsv|json|jsonl|ndjson|xml|html|htm|yml|yaml|toml|ini|log|env|srt|vtt|conf|cfg|bat|ps1|sql|graphql|gql|prisma|lock)$/i;
const CODE_RE =
  /\.(js|jsx|mjs|cjs|ts|tsx|py|rb|go|rs|java|kt|kts|swift|c|h|cpp|hpp|cc|cs|php|pl|lua|r|dart|scala|clj|ex|exs|sh|bash|zsh|css|scss|sass|less|vue|svelte|astro|proto|tf|gitignore|editorconfig)$/i;

export type Picked = {
  name: string;
  type: string;
  size: number;
  kind: "text" | "pdf" | "image" | "other";
  text?: string;
  dataUrl?: string;
  error?: string;
};

export function isPdf(file: File) {
  return file.type === "application/pdf" || /\.pdf$/i.test(file.name);
}

export function isTextLike(file: File) {
  return file.type.startsWith("text/") || DOC_RE.test(file.name) || CODE_RE.test(file.name);
}

export function isImage(file: File) {
  return file.type.startsWith("image/");
}

function clip(text: string) {
  const trimmed = text.trim();
  return trimmed.length > MAX_CHARS_PER_FILE ? `${trimmed.slice(0, MAX_CHARS_PER_FILE)}\n…(truncated)` : trimmed;
}

async function readPdf(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
  const doc = await task.promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    pages.push(
      content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" "),
    );
  }
  await task.destroy();
  return clip(pages.join("\n\n"));
}

function toDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the file"));
    reader.readAsDataURL(file);
  });
}

/** Reads one file into text the assistant can use, or an inline image. */
export async function readAttachment(file: File): Promise<Picked> {
  const base = { name: file.name, type: file.type || "application/octet-stream", size: file.size };
  if (file.size > MAX_FILE_BYTES) {
    return { ...base, kind: "other", error: "File is larger than 4 MB" };
  }
  if (isPdf(file)) {
    return { ...base, kind: "pdf", text: await readPdf(file) };
  }
  if (isTextLike(file)) {
    return { ...base, kind: "text", text: clip(await file.text()) };
  }
  if (isImage(file)) {
    return { ...base, kind: "image", dataUrl: await toDataUrl(file) };
  }
  return { ...base, kind: "other", error: "Unsupported file type" };
}
