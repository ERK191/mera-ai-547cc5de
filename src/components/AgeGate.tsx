import { useState, type FormEvent, type ReactNode } from "react";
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
  return useQuery({
    queryKey: ["account-safety", userId],
    queryFn: async () => {
      const response = await fetch("/api/account/safety", { headers: await accountSafetyHeaders() });
      if (!response.ok) throw new Error("Couldn’t load your safety settings. Try again.");
      return safetyAccountSchema.parse(await response.json());
    },
    staleTime: 0,
    retry: false,
  });
}

async function apiError(response: Response, fallback: string) {
  const result: unknown = await response.json().catch(() => null);
  const parsed = z.object({ error: z.string() }).safeParse(result);
  return new Error(parsed.success ? parsed.data.error : fallback);
}

export function AgeGate({ userId, children }: { userId: string; children: ReactNode }) {
  const state = useAccountSafety(userId);
  const navigate = useNavigate();
  const [birthDate, setBirthDate] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [parentApproved, setParentApproved] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (state.data?.status === "safe" || state.data?.status === "adult") return children;

  const parentalSetupRequired = state.data?.status === "parent_required" || state.data?.status === "blocked";

  async function submitBirthDate(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/account/safety", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...await accountSafetyHeaders() },
        body: JSON.stringify({ birthDate }),
      });
      if (!response.ok) throw await apiError(response, "Couldn’t confirm your age.");
      await state.refetch();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Couldn’t confirm your age.");
    } finally {
      setSaving(false);
    }
  }

  async function submitParentalControls(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/account/safety", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...await accountSafetyHeaders() },
        body: JSON.stringify({ parentEmail, parentApproved }),
      });
      if (!response.ok) throw await apiError(response, "Couldn’t save parental controls.");
      await state.refetch();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Couldn’t save parental controls.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background bg-stage px-6 py-10 text-foreground">
      <section className="w-full max-w-md rounded-3xl border border-border bg-card p-8">
        <p className="text-sm font-medium text-primary">Mera · Safety first</p>
        <h1 className="mt-3 text-3xl font-semibold">
          {parentalSetupRequired ? "A parent or guardian needs to help" : "Let’s check your age"}
        </h1>

        {state.isPending ? (
          <p role="status" className="mt-4">Checking your account…</p>
        ) : state.error ? (
          <>
            <p role="alert" className="mt-4">{state.error.message}</p>
            <Button className="mt-4" onClick={() => void state.refetch()}>Try again</Button>
          </>
        ) : parentalSetupRequired ? (
          <form className="mt-6 space-y-5" onSubmit={submitParentalControls}>
            <p className="text-sm leading-6 text-muted-foreground">
              This account is under 13. A parent or legal guardian must set up parental controls before it can use Mera. Chat remains in safe mode after setup.
            </p>
            <div>
              <label htmlFor="parent-email" className="text-sm font-medium">Parent or guardian email</label>
              <input
                id="parent-email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={parentEmail}
                onChange={(event) => setParentEmail(event.target.value)}
                className="mt-2 h-12 w-full rounded-xl border border-input bg-muted px-3"
              />
            </div>
            <label htmlFor="parent-approved" className="flex items-start gap-3 text-sm leading-6">
              <input
                id="parent-approved"
                type="checkbox"
                required
                checked={parentApproved}
                onChange={(event) => setParentApproved(event.target.checked)}
                className="mt-1.5 size-4 shrink-0 accent-primary"
              />
              <span>I confirm that a parent or legal guardian has given permission and will supervise this account.</span>
            </label>
            <p className="text-xs leading-5 text-muted-foreground">
              This records the parent or guardian setup. Mera does not independently verify their identity or permission.
            </p>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={saving || !parentApproved} className="w-full">
              {saving ? "Setting up…" : "Set up parental controls"}
            </Button>
          </form>
        ) : (
          <form className="mt-6 space-y-5" onSubmit={submitBirthDate}>
            <p className="text-sm leading-6 text-muted-foreground">
              Under-13 accounts need parental controls. Ages 13–17 get safe chat. Mature, non-explicit topics are for adults only. Explicit sexual content is blocked for everyone, including admins.
            </p>
            <div>
              <label htmlFor="birth-date" className="text-sm font-medium">Date of birth</label>
              <input
                id="birth-date"
                type="date"
                required
                value={birthDate}
                onChange={(event) => setBirthDate(event.target.value)}
                className="mt-2 h-12 w-full rounded-xl border border-input bg-muted px-3"
              />
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
              Enter your real birth date. It is saved privately to your account and cannot be changed here. This is a self-declaration, not verified proof of age.
            </p>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={saving} className="w-full">
              {saving ? "Confirming…" : "Confirm my age"}
            </Button>
          </form>
        )}

        <Button
          variant="ghost"
          className="mt-4 w-full"
          onClick={async () => {
            await supabase.auth.signOut();
            await navigate({ to: "/auth", replace: true });
          }}
        >
          Sign out
        </Button>
      </section>
    </main>
  );
}
