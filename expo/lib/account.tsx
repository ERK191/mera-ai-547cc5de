import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { ApiError, getAccount, type GetAccountOutput } from "@/lib/api.gen";
import { loadMode, saveMode, type ChatMode } from "@/lib/chat-store";
import { BackendUnavailableError } from "@/lib/lovable-api";
import { useSession, type PhoneSession } from "@/lib/session";

type Account = GetAccountOutput;

interface AccountState {
  session: PhoneSession | null;
  sessionLoading: boolean;
  account: Account | null;
  /** A sentence to show with a Retry button when the account could not be loaded. */
  problem: string | null;
  mode: ChatMode;
  setMode: (mode: ChatMode) => void;
  setStatus: (status: Account["status"]) => void;
  setRemaining: (remaining: number) => void;
  reload: () => void;
}

const AccountContext = createContext<AccountState | null>(null);

export function describeProblem(error: unknown, fallback: string): string {
  if (error instanceof BackendUnavailableError) return "Mera can’t be reached from here right now.";
  if (error instanceof ApiError && error.status < 500 && error.message) return error.message;
  if (error instanceof ApiError && (error.status === 502 || error.status === 503) && error.message) return error.message;
  return fallback;
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id ?? null;
  const [account, setAccount] = useState<Account | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [mode, setModeState] = useState<ChatMode>("assistant");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setAccount(null);
    setProblem(null);
    if (!userId) return;
    let current = true;
    void loadMode(userId).then((saved) => current && setModeState(saved));
    getAccount()
      .then((loaded) => current && setAccount(loaded))
      .catch((error: unknown) => current && setProblem(describeProblem(error, "Couldn’t load your account.")));
    return () => {
      current = false;
    };
  }, [userId, attempt]);

  const setMode = useCallback(
    (next: ChatMode) => {
      setModeState(next);
      if (userId) void saveMode(userId, next);
    },
    [userId],
  );
  const setStatus = useCallback(
    (status: Account["status"]) => setAccount((value) => (value ? { ...value, status } : value)),
    [],
  );
  const setRemaining = useCallback(
    (remaining: number) => setAccount((value) => (value ? { ...value, remaining } : value)),
    [],
  );
  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  const state = useMemo<AccountState>(
    () => ({ session, sessionLoading, account, problem, mode, setMode, setStatus, setRemaining, reload }),
    [session, sessionLoading, account, problem, mode, setMode, setStatus, setRemaining, reload],
  );
  return <AccountContext.Provider value={state}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountState {
  const state = useContext(AccountContext);
  if (!state) throw new Error("useAccount needs AccountProvider above it.");
  return state;
}
