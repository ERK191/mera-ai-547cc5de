export const WEEKLY_MESSAGE_LIMIT = 300;
export const LIMIT_MESSAGE = "You've used your 300 messages this week. Your limit resets Monday at 00:00 UTC. Paid extra messages are not available yet.";

export function weekStart(date = new Date()): string {
  const monday = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  return monday.toISOString().slice(0, 10);
}

export function remainingMessages(count: number): number {
  return Math.max(0, WEEKLY_MESSAGE_LIMIT - count);
}