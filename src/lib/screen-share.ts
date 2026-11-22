export const SCREEN_INTERVAL_MS = 15_000;
export const SCREEN_FILE_NAME = "mera-screen.jpg";

export function canCommentOnScreen(active: boolean, busy: boolean, visible: boolean): boolean {
  return active && !busy && visible;
}

export function screenSize(width: number, height: number) {
  const scale = Math.min(1, 1280 / width, 720 / height);
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}