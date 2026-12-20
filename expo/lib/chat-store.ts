import AsyncStorage from "@react-native-async-storage/async-storage";

export type ChatMode = "assistant" | "roleplay";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  /** A message of the person's that Mera could not answer; it stays so they can retry. */
  failed?: string;
}

const KEEP = 60;
// History is kept per account, so a shared phone never shows another person's conversation.
const historyKey = (userId: string) => `mera-chat-${userId}`;
const modeKey = (userId: string) => `mera-mode-${userId}`;

let counter = 0;
export function messageId(): string {
  counter += 1;
  return `${Date.now()}-${counter}`;
}

export async function loadHistory(userId: string): Promise<ChatMessage[]> {
  try {
    const raw = await AsyncStorage.getItem(historyKey(userId));
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

export async function saveHistory(userId: string, messages: ChatMessage[]): Promise<void> {
  await AsyncStorage.setItem(historyKey(userId), JSON.stringify(messages.slice(-KEEP))).catch(() => undefined);
}

export async function clearHistory(userId: string): Promise<void> {
  await AsyncStorage.removeItem(historyKey(userId)).catch(() => undefined);
}

export async function loadMode(userId: string): Promise<ChatMode> {
  const value = await AsyncStorage.getItem(modeKey(userId)).catch(() => null);
  return value === "roleplay" ? "roleplay" : "assistant";
}

export async function saveMode(userId: string, mode: ChatMode): Promise<void> {
  await AsyncStorage.setItem(modeKey(userId), mode).catch(() => undefined);
}

/** What Mera is sent: answered turns only, newest last, within the server's limits. */
export function turnsFor(messages: ChatMessage[]): { role: "user" | "assistant"; text: string }[] {
  return messages
    .filter((message) => !message.failed)
    .slice(-30)
    .map((message) => ({ role: message.role, text: message.text.slice(0, 8000) }));
}
