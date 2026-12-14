import { useEffect, useState } from "react";
import { Download, Gamepad2, Image, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CURRENT_RELEASE, releaseStorageKey, shouldShowRelease } from "@/lib/release-notes";

const icons = [Image, Gamepad2, Download];

export function WhatsChanged({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const storageKey = releaseStorageKey(userId);

  useEffect(() => {
    try {
      setOpen(shouldShowRelease(localStorage.getItem(storageKey)));
    } catch {
      setOpen(true);
    }
  }, [storageKey]);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      try {
        localStorage.setItem(storageKey, CURRENT_RELEASE.id);
      } catch {
        // The note can still be dismissed when browser storage is unavailable.
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" aria-label="What's changed">
          <Sparkles />
          <span className="hidden sm:inline">What’s changed</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <span className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Sparkles size={20} />
          </span>
          <p className="text-xs font-medium uppercase tracking-widest text-primary">What’s changed · {CURRENT_RELEASE.eyebrow}</p>
          <DialogTitle className="text-2xl">{CURRENT_RELEASE.title}</DialogTitle>
          <DialogDescription>A few new things you can do right here in chat.</DialogDescription>
        </DialogHeader>
        <ul className="space-y-4 py-2">
          {CURRENT_RELEASE.changes.map((change, index) => {
            const Icon = icons[index] ?? Sparkles;
            return (
              <li key={change} className="flex items-start gap-3 text-sm leading-relaxed">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                  <Icon size={16} />
                </span>
                <span>{change}</span>
              </li>
            );
          })}
        </ul>
        <Button className="w-full" onClick={() => onOpenChange(false)}>Let’s create</Button>
      </DialogContent>
    </Dialog>
  );
}
