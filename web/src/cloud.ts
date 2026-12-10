import { createClient } from '@aws-amplifygen3/backend-client-js';
import { cleanSaved } from './store.ts';
import type { Saved } from './store.ts';

// Signing in and keeping the family in the cloud (Amplify backend: sign-in and
// Postgres with row level security). A family is one row that only its owner can
// read and write; whoever has its share link reads it through shared_family().

type Client = ReturnType<typeof createClient<any>>;
let client: Client | undefined;

/** False when the site was built without a backend: it then works from this browser alone. */
export const hasBackend = !!import.meta.env.AMPLIFY_BACKEND_URL;

function backend(): Client {
  if (!client) client = createClient(import.meta.env.AMPLIFY_BACKEND_URL, import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY);
  return client;
}

export interface User {
  id: string;
  email: string;
}

/** What went wrong, as a key into the page's own words. */
export type Problem = 'wrongCode' | 'tooMany' | 'wrongPassword' | 'exists' | 'shortPassword' | 'badEmail' | 'offline' | 'other';

function problemOf(error: { code?: string; status?: number } | null | undefined): Problem | undefined {
  if (!error) return undefined;
  if (error.status === 0) return 'offline';
  if (error.status === 429) return 'tooMany';
  switch (error.code) {
    case 'INVALID_EMAIL_OR_PASSWORD':
      return 'wrongPassword';
    case 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL':
      return 'exists';
    case 'PASSWORD_TOO_SHORT':
      return 'shortPassword';
    case 'INVALID_EMAIL':
      return 'badEmail';
    default:
      return 'other';
  }
}

const userOf = (u: { id: string; email?: string | null } | null | undefined): User | null => (u ? { id: u.id, email: u.email ?? '' } : null);

export async function currentUser(): Promise<User | null> {
  if (!hasBackend) return null;
  const { data } = await backend().auth.getSession();
  return userOf(data?.session?.user);
}

export async function signIn(email: string, password: string, create: boolean): Promise<{ user: User | null; problem?: Problem }> {
  const auth = backend().auth;
  // The account's display name is not used anywhere; the part before the @ fills the required field.
  const first = create ? await auth.signUp.email({ email, password, name: email.split('@')[0] || 'me' }) : await auth.signIn.email({ email, password });
  if (first.error) return { user: null, problem: problemOf(first.error) };
  const user = await currentUser();
  return user ? { user } : { user: null, problem: 'other' };
}

/** Sends a sign-in code to the address. Someone new gets an account when they enter it. */
export async function sendCode(email: string): Promise<Problem | undefined> {
  const { error } = await backend().auth.emailOtp.sendVerificationOtp({ email });
  return problemOf(error);
}

export async function signInWithCode(email: string, code: string): Promise<{ user: User | null; problem?: Problem }> {
  const { error } = await backend().auth.signIn.emailOtp({ email, otp: code });
  if (error) {
    const known = problemOf(error);
    return { user: null, problem: known === 'other' ? 'wrongCode' : known };
  }
  const user = await currentUser();
  return user ? { user } : { user: null, problem: 'other' };
}

export async function signOut() {
  await backend().auth.signOut();
}

export interface CloudFamily {
  id: string;
  shareId: string | null;
  saved: Saved;
  /** True when the row holds nothing yet. */
  empty: boolean;
}

const rowOf = (row: { id: string; share_id: string | null; data: unknown }): CloudFamily => ({
  id: row.id,
  shareId: row.share_id,
  saved: cleanSaved(row.data),
  empty: !row.data || Object.keys(row.data as object).length === 0,
});

/** The signed-in user's family, or null when they have none yet. */
export async function loadFamily(): Promise<{ family: CloudFamily | null; problem?: Problem }> {
  const { data, error } = await backend().from('families').select('id, share_id, data').order('created_at').limit(1);
  if (error) return { family: null, problem: 'other' };
  return { family: data?.[0] ? rowOf(data[0]) : null };
}

export async function createFamily(saved: Saved): Promise<CloudFamily | null> {
  const { data, error } = await backend().from('families').insert({ data: saved }).select('id, share_id, data');
  return error || !data?.[0] ? null : rowOf(data[0]);
}

export async function saveFamily(id: string, saved: Saved): Promise<boolean> {
  const { data, error } = await backend().from('families').update({ data: saved }).eq('id', id).select('id');
  return !error && !!data?.length;
}

/** A family opened from a share link. Needs no sign-in; null when the link is wrong or no longer shared. */
export async function loadShared(shareId: string): Promise<Saved | null> {
  if (!hasBackend || !/^[0-9a-f-]{36}$/i.test(shareId)) return null;
  const { data, error } = await backend().rpc('shared_family', { share: shareId });
  const row = Array.isArray(data) ? data[0] : data;
  return error || !row ? null : cleanSaved(row.data);
}
