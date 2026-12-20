// The one place screens get the signed-in account from. Sign-in is not connected on the phone yet:
// once the phone's account client exists, this file re-exports the helpers from ./supabase-auth instead.
export interface PhoneSession {
  user: { id: string; email?: string | undefined };
}

export const signInReady = false;

export function useSession(): { session: PhoneSession | null; loading: boolean } {
  return { session: null, loading: false };
}

export async function signIn(_email: string, _password: string): Promise<void> {
  throw new Error("Sign-in is not connected yet.");
}

export async function signUp(_email: string, _password: string): Promise<void> {
  throw new Error("Sign-in is not connected yet.");
}

export async function signOut(): Promise<void> {}
