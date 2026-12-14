export type CreationKind = "image" | "project";

const IMAGE_ACTION = /\b(?:generate|create|make|draw|paint|design|produce|render)\b/i;
const IMAGE_SUBJECT = /\b(?:image|picture|photo|illustration|artwork|drawing|logo|icon|poster|wallpaper)\b/i;
const PROJECT_ACTION = /\b(?:generate|create|make|build|develop|code)\b/i;
const PROJECT_SUBJECT = /\b(?:app|application|game|program|software|website|web\s*app|apk|ipa|exe)\b/i;
const INFORMATIONAL_QUESTION = /^(?:how\s+(?:do|can|would|should)|what\s+(?:is|are)|why\s|when\s|where\s)/i;

/**
 * Routes explicit creation requests in Assistant mode. Ordinary questions stay
 * in chat so asking "how do I make a game?" does not unexpectedly build one.
 */
export function classifyCreationRequest(input: string): CreationKind | null {
  const text = input.trim();
  if (!text || INFORMATIONAL_QUESTION.test(text)) return null;
  if (IMAGE_ACTION.test(text) && IMAGE_SUBJECT.test(text)) return "image";
  if (PROJECT_ACTION.test(text) && PROJECT_SUBJECT.test(text)) return "project";
  return null;
}
