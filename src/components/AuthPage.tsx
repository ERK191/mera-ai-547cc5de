import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export function AuthPage() {
  const navigate = useNavigate();
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/chat", replace: true });
    });
  }, [navigate]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      if (signup) {
        const { data, error: failure } = await supabase.auth.signUp({ email: email.trim(), password,
          options: { emailRedirectTo: window.location.origin, data: { display_name: name.trim() } } });
        if (failure) throw failure;
        if (data.session) await navigate({ to: "/chat", replace: true });
        else setNotice("Check your email to confirm your account, then sign in.");
      } else {
        const { error: failure } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (failure) throw failure;
        await navigate({ to: "/chat", replace: true });
      }
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Couldn't sign in. Please try again."); }
    finally { setBusy(false); }
  }

  async function social(provider: "google" | "lovable") {
    setBusy(true); setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
      if (result.error) throw result.error;
      if (!result.redirected) await navigate({ to: "/chat", replace: true });
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Couldn't sign in. Please try again."); }
    finally { setBusy(false); }
  }

  return <main className="flex min-h-dvh items-center justify-center bg-background bg-stage px-6 py-10 text-foreground">
    <div className="w-full max-w-sm">
      <h1 className="text-4xl font-semibold">Mera</h1>
      <p className="mt-2 text-muted-foreground">Your 3D AI companion</p>
      <div className="mt-8 grid grid-cols-2 gap-2 border-b border-border pb-3">
        <Button variant={signup ? "ghost" : "default"} onClick={() => { setSignup(false); setError(""); setNotice(""); }}>Sign in</Button>
        <Button variant={signup ? "default" : "ghost"} onClick={() => { setSignup(true); setError(""); setNotice(""); }}>Create account</Button>
      </div>
      <h2 className="mt-6 text-xl font-medium">{signup ? "Create your account" : "Welcome back"}</h2>
      <p className="mt-2 text-sm text-muted-foreground">300 messages per week · Resets Monday, 00:00 UTC</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        {signup && <div><label htmlFor="signup-name" className="text-sm">Display name</label><input id="signup-name" autoComplete="nickname" maxLength={80} required value={name} onChange={e => setName(e.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-muted px-3 outline-none focus:ring-2 focus:ring-ring" /></div>}
        <div><label htmlFor="email" className="text-sm">Email</label><input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-muted px-3 outline-none focus:ring-2 focus:ring-ring" /></div>
        <div><label htmlFor="password" className="text-sm">Password</label><input id="password" type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={6} required value={password} onChange={e => setPassword(e.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-muted px-3 outline-none focus:ring-2 focus:ring-ring" /></div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
        <Button type="submit" disabled={busy} className="h-11 w-full">{busy && <Loader2 className="animate-spin" />}{signup ? "Create account" : "Sign in"}</Button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
      <div className="space-y-3">
        <Button variant="outline" disabled={busy} onClick={() => void social("google")} className="google-signin h-11 w-full">
          <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="!size-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
          Continue with Google
        </Button>
        <Button variant="outline" disabled={busy} onClick={() => void social("lovable")} className="h-11 w-full">Continue with Lovable</Button>
      </div>
      <p className="mt-6 text-center text-xs leading-5 text-muted-foreground">
        By continuing, you agree to Mera's <Link to="/terms" className="text-primary underline underline-offset-4">Terms of Service</Link> and <Link to="/privacy" className="text-primary underline underline-offset-4">Privacy Policy</Link>.
      </p>
    </div>
  </main>;
}