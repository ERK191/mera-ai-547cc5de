import { describe, expect, it } from "vitest";
import { unzipSync, strFromU8 } from "fflate";
import { classifyCreationRequest } from "@/lib/creation-requests";
import { generatedProjectSchema, type GeneratedProject } from "@/lib/creation-schema";
import { createProjectArchive, projectArchiveName } from "@/lib/project-download";

const project: GeneratedProject = {
  name: "Star Hopper",
  summary: "A tiny game with an instant preview.",
  platform: "Android and browser",
  files: [
    { path: "index.html", content: "<!doctype html><title>Star Hopper</title><canvas></canvas>" },
    { path: "README.md", content: "Open index.html to play." },
  ],
  buildInstructions: ["Open index.html to play without installation."],
};

describe("Assistant creation requests", () => {
  it.each([
    "Generate an image of a mountain at sunrise",
    "Draw a picture of a friendly robot",
    "Create a logo for my bakery",
  ])("routes an explicit image request: %s", (prompt) => {
    expect(classifyCreationRequest(prompt)).toBe("image");
  });

  it.each([
    "Build a game for Android APK",
    "Create an iOS app and IPA",
    "Make a Windows exe game",
    "Develop a website for my club",
  ])("routes an explicit app or game request: %s", (prompt) => {
    expect(classifyCreationRequest(prompt)).toBe("project");
  });

  it.each([
    "How do I make a game?",
    "What is an APK?",
    "Explain how image generation works",
    "Tell me a story about a game",
  ])("keeps ordinary conversation in chat: %s", (prompt) => {
    expect(classifyCreationRequest(prompt)).toBeNull();
  });
});

describe("Generated project downloads", () => {
  it("requires an index.html so every project has an instant preview", () => {
    const withoutPreview = { ...project, files: [project.files[1]!] };
    expect(generatedProjectSchema.safeParse(withoutPreview).success).toBe(false);
    expect(generatedProjectSchema.safeParse(project).success).toBe(true);
  });

  it("rejects paths that could escape the project folder", () => {
    const unsafe = { ...project, files: [{ path: "../secret.txt", content: "no" }] };
    expect(generatedProjectSchema.safeParse(unsafe).success).toBe(false);
  });

  it("creates a real ZIP containing the generated files", () => {
    const archive = unzipSync(createProjectArchive(project));
    expect(strFromU8(archive["index.html"]!)).toContain("Star Hopper");
    expect(strFromU8(archive["README.md"]!)).toBe("Open index.html to play.");
    expect(projectArchiveName(project)).toBe("star-hopper.zip");
  });
});
