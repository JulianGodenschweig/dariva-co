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

export async function invokeEdgeFunction<T>(name: string, session: DarivaSession, payload: unknown): Promise<T> {
  const response = await fetch(`${SUPABASE_URL}/functions/v1/${encodeURIComponent(name)}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload ?? {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || data.message || `The ${name} service returned an error.`);
  }
  return data as T;
}

export async function uploadStorageFile(
  bucket: string,
  path: string,
  file: File,
  session: DarivaSession,
): Promise<{ Key?: string }> {
  const safePath = path.split("/").map((part) => encodeURIComponent(part)).join("/");
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${encodeURIComponent(bucket)}/${safePath}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": file.type || "application/octet-stream",
      "x-upsert": "false",
    },
    body: file,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.error || "File upload failed.");
  return data as { Key?: string };
}

export async function requestPasswordReset(email: string) {
  const redirectTo = typeof window === "undefined" ? undefined : `${window.location.origin}/portal?reset=1`;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/recover`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, ...(redirectTo ? { redirect_to: redirectTo } : {}) }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.msg || data.message || "Password reset request failed.");
  return data;
}

export async function updatePassword(newPassword: string) {
  const session = await validSession();
  if (!session) throw new Error("Your password reset link has expired. Request a new one.");
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: "PUT",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ password: newPassword }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.msg || data.message || "Password could not be updated.");
  return data;
}

export async function downloadStorageFile(bucket: string, path: string, session: DarivaSession): Promise<Blob> {
  const safePath = path.split("/").map((part) => encodeURIComponent(part)).join("/");
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/authenticated/${encodeURIComponent(bucket)}/${safePath}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}` },
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "This private resource is not available to your account.");
  }
  return await response.blob();
}

export async function recoverSessionFromUrl(): Promise<DarivaSession | null> {
  if (typeof window === "undefined" || !window.location.hash) return null;
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (!accessToken || !refreshToken || params.get("type") !== "recovery") return null;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${accessToken}` },
  });
  const user = await response.json().catch(() => null);
  if (!response.ok || !user?.id) throw new Error("This password reset link is invalid or expired.");
  const session: DarivaSession = {
    access_token: accessToken,
    refresh_token: refreshToken,
    token_type: params.get("token_type") || "bearer",
    expires_at: Math.floor(Date.now() / 1000) + Number(params.get("expires_in") || 3600),
    user,
  };
  saveSession(session);
  window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
  return session;
}

export async function invokeEdgeFunction<T>(name: string, session: DarivaSession, body: unknown): Promise<T> {
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error("Invalid backend function name.");
  const response = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body ?? {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || data.message || "The platform action could not be completed.");
  return data as T;
}

export async function uploadStorageFile(bucket: string, path: string, file: File, session: DarivaSession): Promise<void> {
  if (!/^[a-z0-9-]+$/.test(bucket)) throw new Error("Invalid storage bucket.");
  const safePath = path.split("/").map((part) => encodeURIComponent(part)).join("/");
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${encodeURIComponent(bucket)}/${safePath}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": file.type || "application/octet-stream",
      "x-upsert": "false",
    },
    body: file,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.error || "The file could not be uploaded.");
}

export async function requestPasswordReset(email: string): Promise<void> {
  if (typeof window === "undefined") throw new Error("Password recovery is only available in a browser.");
  const redirect = encodeURIComponent(`${window.location.origin}/portal?reset=1`);
  const response = await fetch(`${SUPABASE_URL}/auth/v1/recover?redirect_to=${redirect}`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.msg || data.message || "Could not request a password reset.");
}

export async function updatePassword(password: string): Promise<void> {
  const session = await validSession();
  if (!session) throw new Error("Your recovery session has expired. Request a new password-reset email.");
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: "PUT",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ password }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.msg || data.message || "The new password could not be saved.");
  saveSession({ ...session, user: data });
}
