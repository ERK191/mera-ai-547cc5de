import { createFileRoute } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import ReactMarkdown from "react-markdown";
import { Send, Volume2, VolumeX, Trash2, Mic, Paperclip, X, FileText } from "lucide-react";

type Attachment = {
  id: string;
  name: string;
  type: string;
  dataUrl: string;
  extracted?: string;
  status: "parsing" | "ready" | "error";
};

const Avatar = lazy(() => import("@/components/Avatar"));
const STORE = "mera-chat-v1";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mera — Your 3D AI Companion" },
      { name: "description", content: "Chat and talk with Mera, a 3D AI assistant and roleplay character with voice and lip sync." },
      { property: "og:title", content: "Mera — Your 3D AI Companion" },
      { property: "og:description", content: "A 3D AI assistant and roleplay character that talks back." },
    ],
  }),
  component: Index,
});

function Index() {
  const [initial, setInitial] = useState<UIMessage[] | null>(null);
  useEffect(() => {
    try {
      setInitial(JSON.parse(localStorage.getItem(STORE) || "[]"));
    } catch {
      setInitial([]);
    }
  }, []);
  if (!initial) return <div className="min-h-screen bg-background" />;
  return <App initial={initial} />;
}

function App({ initial }: { initial: UIMessage[] }) {
  const [mode, setMode] = useState<"assistant" | "roleplay">(
    () => (localStorage.getItem(STORE + "-mode") as "roleplay") || "assistant",
  );
  const [voiceOn, setVoiceOn] = useState(true);
  const [input, setInput] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const mouthLevel = useRef(0);
  const audioCtx = useRef<AudioContext | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const voiceRef = useRef(voiceOn);
  voiceRef.current = voiceOn;
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, error, setMessages } = useChat({
    messages: initial,
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: () => ({ mode: modeRef.current }),
    }),
    onFinish: ({ message }) => {
      const text = message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
      if (voiceRef.current) speak(text);
    },
  });

  useEffect(() => {
    if (status === "ready") localStorage.setItem(STORE, JSON.stringify(messages));
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);
  useEffect(() => localStorage.setItem(STORE + "-mode", mode), [mode]);
  useEffect(() => inputRef.current?.focus(), [status]);

  async function speak(text: string) {
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error(await res.text());
      const ctx = (audioCtx.current ??= new AudioContext());
      await ctx.resume();
      const buf = await ctx.decodeAudioData(await res.arrayBuffer());
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      const data = new Uint8Array(analyser.fftSize);
      let on = true;
      const loop = () => {
        if (!on) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) sum += ((v - 128) / 128) ** 2;
        mouthLevel.current = Math.min(1, Math.sqrt(sum / data.length) * 6);
        requestAnimationFrame(loop);
      };
      setSpeaking(true);
      src.onended = () => {
        on = false;
        mouthLevel.current = 0;
        setSpeaking(false);
      };
      src.start();
      loop();
    } catch (e) {
      console.error("Voice failed", e);
      setSpeaking(false);
    }
  }

  function submit(text = input) {
    if (!text.trim() || status === "streaming" || status === "submitted") return;
    audioCtx.current ??= new AudioContext();
    audioCtx.current.resume();
    sendMessage({ text });
    setInput("");
  }

  function listen() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return alert("Voice input isn't supported in this browser.");
    const rec = new SR();
    rec.lang = navigator.language;
    rec.onresult = (e: any) => submit(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  }

  const busy = status === "streaming" || status === "submitted";

  return (
    <main className="grid h-screen grid-cols-1 bg-background bg-stage font-sans text-foreground lg:grid-cols-[1.1fr_1fr]">
      <section className="relative h-[42vh] lg:h-screen">
        <ClientOnly>
          <Suspense fallback={null}>
            <Avatar mouthLevel={mouthLevel} />
          </Suspense>
        </ClientOnly>
        <div className="absolute left-6 top-6">
          <h1 className="font-sans text-3xl font-semibold">Mera</h1>
          <p className="text-sm text-muted-foreground">
            {speaking ? "Speaking…" : busy ? "Thinking…" : "Online"}
          </p>
        </div>
      </section>

      <section className="flex min-h-0 flex-col border-l border-border bg-card backdrop-blur-xl">
        <header className="flex items-center gap-2 border-b border-border p-4">
          <div className="flex rounded-full bg-muted p-1">
            {(["assistant", "roleplay"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition ${
                  mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="ml-auto flex gap-1">
            <button
              aria-label="Toggle voice"
              onClick={() => setVoiceOn((v) => !v)}
              className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {voiceOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button
              aria-label="Clear chat"
              onClick={() => {
                setMessages([]);
                localStorage.removeItem(STORE);
              }}
              className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {messages.length === 0 && (
            <p className="mt-10 text-center text-muted-foreground">
              Say hi to Mera — ask anything, or switch to roleplay.
            </p>
          )}
          {messages.map((m) => (
            <div key={m.id} className={m.role === "user" ? "flex justify-end" : ""}>
              <div
                className={
                  m.role === "user"
                    ? "max-w-[80%] rounded-2xl rounded-br-sm bg-secondary px-4 py-2 text-secondary-foreground"
                    : "prose prose-invert max-w-none text-foreground"
                }
              >
                {m.parts.map((p, i) =>
                  p.type === "text" ? <ReactMarkdown key={i}>{p.text}</ReactMarkdown> : null,
                )}
              </div>
            </div>
          ))}
          {status === "submitted" && <p className="animate-pulse text-primary">Mera is thinking…</p>}
          {error && <p className="text-destructive">Something went wrong: {error.message}</p>}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="m-4 flex items-end gap-2 rounded-2xl border border-input bg-muted p-2"
        >
          <button
            type="button"
            aria-label="Speak"
            onClick={listen}
            className={`rounded-xl p-2.5 ${listening ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <Mic size={18} />
          </button>
          <textarea
            ref={inputRef}
            value={input}
            rows={1}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="Message Mera…"
            className="max-h-40 flex-1 resize-none bg-transparent px-2 py-2 outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            aria-label="Send"
            className="rounded-xl bg-primary p-2.5 text-primary-foreground disabled:opacity-40"
          >
            <Send size={18} />
          </button>
        </form>
      </section>
    </main>
  );
}
