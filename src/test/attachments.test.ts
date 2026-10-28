import { describe, expect, it } from "vitest";

import { MAX_FILE_BYTES, isPdf, isTextLike, readAttachment } from "@/lib/attachments";

// Attachments are read in the browser, so the rules that decide what Mera can
// actually see must hold without a network or a model.
describe("Chat attachments", () => {
  const file = (name: string, type: string, body: BlobPart = "hello") => new File([body], name, { type });

  it("reads plain documents and code as text", () => {
    for (const name of ["notes.md", "data.csv", "config.json", "app.tsx", "plan.txt"]) {
      expect(isTextLike(file(name, "")), name).toBe(true);
    }
  });

  it("does not treat spreadsheets or archives as readable text", () => {
    for (const name of ["budget.xlsx", "slides.pptx", "bundle.zip"]) {
      expect(isTextLike(file(name, "")), name).toBe(false);
    }
  });

  it("recognises a PDF even when the browser reports no type", () => {
    expect(isPdf(file("report.pdf", ""))).toBe(true);
    expect(isPdf(file("report.txt", "text/plain"))).toBe(false);
  });

  it("rejects files over the 4 MB limit before reading them", async () => {
    const huge = new File([new Uint8Array(MAX_FILE_BYTES + 1)], "huge.bin", {
      type: "application/octet-stream",
    });
    const picked = await readAttachment(huge);
    expect(picked.error).toBe("File is larger than 4 MB");
    expect(picked.text).toBeUndefined();
  });

  it("reports an unsupported type instead of sending garbage", async () => {
    const picked = await readAttachment(file("archive.zip", "application/zip"));
    expect(picked.error).toBe("Unsupported file type");
    expect(picked.kind).toBe("other");
  });
});
