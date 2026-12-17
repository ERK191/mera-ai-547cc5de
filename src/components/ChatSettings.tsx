import { Settings2, ShieldCheck, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useAccountSafety } from "@/components/AgeGate";

type ChatMode = "assistant" | "roleplay";

type ChatSettingsProps = {
  userId: string;
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  voiceOn: boolean;
  onVoiceChange: (enabled: boolean) => void;
};

const safetyLabels = {
  safe: "Safe chat · ages 13–17",
  adult: "Adult account · 18+",
  blocked: "Parent/guardian setup required",
  parent_required: "Parent/guardian setup required",
  unconfirmed: "Age not confirmed",
} as const;

export function ChatSettings({
  userId,
  mode,
  onModeChange,
  voiceOn,
  onVoiceChange,
}: ChatSettingsProps) {
  const safety = useAccountSafety(userId);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label="Settings"
          title="Settings"
          className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Settings2 size={18} />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Choose how Mera chats with you.</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-2">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <Volume2 className="mt-0.5 shrink-0 text-muted-foreground" size={18} />
              <div>
                <label htmlFor="voice-replies" className="text-sm font-medium">
                  Voice replies
                </label>
                <p className="mt-1 text-sm text-muted-foreground">Mera reads her replies aloud.</p>
              </div>
            </div>
            <Switch
              id="voice-replies"
              checked={voiceOn}
              onCheckedChange={onVoiceChange}
              aria-label="Voice replies"
            />
          </div>

          <div>
            <p className="text-sm font-medium">Chat mode</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Assistant helps with tasks and creations. Roleplay is for conversation and stories.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2" aria-label="Chat mode">
              {(["assistant", "roleplay"] as const).map((option) => (
                <Button
                  key={option}
                  type="button"
                  variant={mode === option ? "default" : "outline"}
                  aria-pressed={mode === option}
                  onClick={() => onModeChange(option)}
                  className="capitalize"
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-muted/50 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="shrink-0 text-primary" />
              <p className="text-sm font-medium">Account safety</p>
            </div>
            <p className="mt-2 text-sm text-muted-foreground" role="status">
              {safety.isPending
                ? "Checking safety settings…"
                : safety.error
                  ? "Safety status is unavailable right now."
                  : safety.data
                    ? safetyLabels[safety.data.status]
                    : "Safety status is unavailable right now."}
            </p>
            {safety.data?.admin && <p className="mt-1 text-sm text-muted-foreground">Administrator account</p>}
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Explicit sexual content and harmful instructions stay blocked for every account.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
