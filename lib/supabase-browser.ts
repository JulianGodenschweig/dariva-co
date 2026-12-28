export type DarivaSession = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_at?: number;
  user: { id: string; email?: string; user_metadata?: Record<string, unknown> };
};

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://wahsvincorrcilbpngpn.supabase.co";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_mR0TD8jVKeDC1l8NxD_aPg_fo1z9ka7";
const SESSION_KEY = "dariva.auth.session";

function saveSession(session: DarivaSession | null) {
  if (typeof window === "undefined") return;
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}

export function readSession(): DarivaSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as DarivaSession) : null;
  } catch {
    return null;
  }
}

async function authRequest<T>(path: string, body?: unknown, token?: string): Promise<T> {
  const response = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      apikey: SUPABASE_KEY,
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.msg || data.message || data.error_description || "Authentication request failed.");
  return data as T;
}

export async function signUp(email: string, password: string, fullName: string) {
  const result = await authRequest<{ access_token?: string; refresh_token?: string; expires_in?: number; user: DarivaSession["user"] }>(
    "signup",
    { email, password, data: { full_name: fullName } },
  );
  if (result.access_token && result.refresh_token) {
    saveSession({ ...result, access_token: result.access_token, refresh_token: result.refresh_token, token_type: "bearer", expires_at: Math.floor(Date.now() / 1000) + (result.expires_in || 3600), user: result.user });
  }
  return result;
}

export async function signIn(email: string, password: string) {
  const result = await authRequest<DarivaSession & { expires_in?: number }>(
    "token?grant_type=password",
    { email, password },
  );
  saveSession({ ...result, expires_at: Math.floor(Date.now() / 1000) + (result.expires_in || 3600) });
  return result;
}

export async function signOut() {
  const session = readSession();
  if (session?.access_token) {
    await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}` },
    }).catch(() => undefined);
  }
  saveSession(null);
}

export async function validSession(): Promise<DarivaSession | null> {
  const session = readSession();
  if (!session) return null;
  if (!session.expires_at || session.expires_at > Math.floor(Date.now() / 1000) + 60) return session;
  try {
    const refreshed = await authRequest<Omit<DarivaSession, "user"> & { user: DarivaSession["user"]; expires_in?: number }>(
      "token?grant_type=refresh_token",
      { refresh_token: session.refresh_token },
    );
    const next = { ...refreshed, expires_at: Math.floor(Date.now() / 1000) + (refreshed.expires_in || 3600) };
    saveSession(next);
    return next;
  } catch {
    saveSession(null);
    return null;
  }
}

export async function dbRequest<T>(path: string, session: DarivaSession | null, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${session?.access_token || SUPABASE_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error((data && (data.message || data.details || data.hint)) || "Could not load Dariva data.");
  return data as T;
}
