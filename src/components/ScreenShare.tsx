import { useEffect, useRef, useState } from "react";
import { MonitorUp, Square, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { canCommentOnScreen, screenSize, SCREEN_INTERVAL_MS } from "@/lib/screen-share";

type Props = {
  busy: boolean;
  failed: boolean;
  onFrame: (url: string) => Promise<void>;
  onStop: () => void;
};

export function ScreenShare(props: Props) {
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [active, setActive] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const live = useRef(props);
  live.current = props;
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const generation = useRef(0);
  const video = useRef<HTMLVideoElement | null>(null);

  function release() {
    generation.current += 1;
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    if (video.current) { video.current.pause(); video.current.srcObject = null; }
    video.current = null;
  }

  function stop() {
    release();
    setActive(false);
    setStarting(false);
    live.current.onStop();
  }

  useEffect(() => () => release(), []);
  useEffect(() => {
    if (props.failed && active) {
      stop();
      setError("Screen comments stopped because Mera couldn't reply. Start again after resolving the error.");
    }
  }, [props.failed, active]);

  async function start() {
    if (!consent || starting) return;
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setError("Screen sharing isn't available in this browser. Try desktop Chrome or Edge.");
      return;
    }
    setStarting(true);
    setError("");
    const id = ++generation.current;
    try {
      const capture = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      if (generation.current !== id) { capture.getTracks().forEach((t) => t.stop()); return; }
      stream.current = capture;
      const track = capture.getVideoTracks()[0];
      if (!track) throw new Error("No screen was selected.");
      track.addEventListener("ended", stop, { once: true });
      const player = document.createElement("video");
      player.muted = true;
      player.srcObject = capture;
      video.current = player;
      await player.play();
      if (generation.current !== id) return;
      setActive(true);
      setOpen(false);
      setConsent(false);
      let pending = false;
      let next = 0;
      const tick = async () => {
        if (generation.current !== id || pending || Date.now() < next ||
          !canCommentOnScreen(track.readyState === "live", live.current.busy, document.visibilityState === "visible") ||
          !player.videoWidth) return;
        pending = true;
        next = Date.now() + SCREEN_INTERVAL_MS;
        try {
          const canvas = document.createElement("canvas");
          const size = screenSize(player.videoWidth, player.videoHeight);
          canvas.width = size.width;
          canvas.height = size.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Couldn't read the shared screen.");
          ctx.drawImage(player, 0, 0, size.width, size.height);
          await live.current.onFrame(canvas.toDataURL("image/jpeg", 0.75));
        } catch (e) {
          if (generation.current === id) {
            stop();
            setError(e instanceof Error ? e.message : "Screen comments stopped. Try sharing again.");
          }
        } finally { pending = false; }
      };
      timer.current = setInterval(() => { void tick(); }, 1000);
      void tick();
    } catch (e) {
      if (generation.current === id) {
        release();
        setActive(false);
        if (!(e instanceof DOMException && e.name === "NotAllowedError")) {
          setError(e instanceof Error ? e.message : "Couldn't start screen sharing.");
        }
      }
    } finally { setStarting(false); }
  }

  return (
    <div className="border-b border-border px-4 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`text-xs ${active ? "text-primary" : "text-muted-foreground"}`} aria-live="polite">
          {active ? "Screen shared · Auto-comments on" : "Screen not shared"}
        </span>
        <Button variant={active ? "destructive" : "outline"} size="sm"
          onClick={() => { if (active || starting) stop(); else { setConsent(false); setOpen(true); } }}>
          {active ? <Square /> : starting ? <Loader2 className="animate-spin" /> : <MonitorUp />}
          {active || starting ? "Stop sharing" : "Share screen"}
        </Button>
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md">
          <DialogTitle>Share your screen with Mera</DialogTitle>
          <DialogDescription>
            Mera receives a screenshot about every 15 seconds and comments on what she sees.
            Choose a tab or window without passwords, private messages, or sensitive files.
            Screenshots are sent to Mera's AI service, not saved in your chat history.
            Comments and speech use AI credits. Sharing stops when you close this page or press Stop sharing.
          </DialogDescription>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1" />
            I agree to send screenshots and use AI credits for automatic comments.
          </label>
          <Button disabled={!consent || starting} onClick={() => void start()}>
            <MonitorUp /> {starting ? "Choosing screen…" : "Choose screen"}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}