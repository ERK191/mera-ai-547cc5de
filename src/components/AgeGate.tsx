import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ageStatusSchema } from "@/lib/safety";
import { z } from "zod";
export const safetyAccountSchema = z.object({ status: ageStatusSchema, admin: z.boolean() });
export async function accountSafetyHeaders() {
  const { data } = await supabase.auth.getSession();
  return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
}
export function useAccountSafety(userId: string) {
  return useQuery({ queryKey: ["account-safety", userId], queryFn: async () => {
    const response = await fetch("/api/account/safety", { headers: await accountSafetyHeaders() });
    if (!response.ok) throw new Error("Couldn’t load your safety settings. Try again.");
    return safetyAccountSchema.parse(await response.json());
  }, staleTime: 0, retry: false });
}
export function AgeGate({ userId, children }: { userId: string; children: ReactNode }) {
  const state = useAccountSafety(userId);
  const navigate = useNavigate();
  const [birthDate, setBirthDate] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  if (state.data?.status === "safe" || state.data?.status === "adult") return children;
  return <main className="flex min-h-dvh items-center justify-center bg-background bg-stage px-6 text-foreground"><section className="w-full max-w-md rounded-3xl border border-border bg-card p-8">
    <p className="text-sm font-medium text-primary">Mera · Safety first</p>
    <h1 className="mt-3 text-3xl font-semibold">{state.data?.status === "blocked" ? "You’re not old enough yet" : "Let’s check your age"}</h1>
    {state.isPending ? <p role="status" className="mt-4">Checking your account…</p> : state.error ? <><p role="alert" className="mt-4">{state.error.message}</p><Button className="mt-4" onClick={() => void state.refetch()}>Try again</Button></> : state.data?.status === "blocked" ? <p className="mt-4 text-muted-foreground">Mera is for ages 13 and above. Your account cannot use chat yet.</p> : <form className="mt-6 space-y-5" onSubmit={async e => {
      e.preventDefault(); setSaving(true); setError("");
      try {
        const response = await fetch("/api/account/safety", { method: "POST", headers: { "Content-Type": "application/json", ...await accountSafetyHeaders() }, body: JSON.stringify({ birthDate }) });
        const result: unknown = await response.json();
        if (!response.ok) { const parsed = z.object({ error: z.string() }).safeParse(result); throw new Error(parsed.success ? parsed.data.error : "Couldn’t confirm your age."); }
        await state.refetch();
      } catch (failure) { setError(failure instanceof Error ? failure.message : "Couldn’t confirm your age."); }
      finally { setSaving(false); }
    }}>
      <p className="text-sm leading-6 text-muted-foreground">Ages 13–17 get safe chat. Mature, non-explicit topics are for adults only. Explicit sexual content is blocked for everyone, including admins.</p>
      <div><label htmlFor="birth-date" className="text-sm font-medium">Date of birth</label><input id="birth-date" type="date" required value={birthDate} onChange={e => setBirthDate(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-input bg-muted px-3" /></div>
      <p className="text-xs leading-5 text-muted-foreground">Enter your real birth date. It is saved privately to your account and cannot be changed here. This is a self-declaration, not verified proof of age.</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={saving} className="w-full">{saving ? "Confirming…" : "Confirm my age"}</Button>
    </form>}
    <Button variant="ghost" className="mt-4 w-full" onClick={async () => { await supabase.auth.signOut(); await navigate({ to: "/auth", replace: true }); }}>Sign out</Button>
  </section></main>;
}
