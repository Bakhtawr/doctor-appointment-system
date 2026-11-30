export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

/** The read-only login shown to portfolio visitors. It can look at everything but change nothing. */
export const DEMO_LOGIN = { email: "demo@example.com", password: "demo12345" };

/** Fired on window when the server refuses a change because the user is in demo mode. */
export const DEMO_BLOCKED_EVENT = "carepulse:demo-blocked";

export function getToken(): string | null {
  return typeof window !== "undefined" ? localStorage.getItem("token") : null;
}

/** Role inside the login token (ADMIN or DEMO). Only used to adjust the UI; the server enforces the rules. */
export function getRole(): string | null {
  const token = getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.role === "string" ? payload.role : null;
  } catch {
    return null;
  }
}

export const isDemo = () => getRole() === "DEMO";

/**
 * fetch() against the backend with the login token attached.
 * - 401 (missing or expired login): the token is cleared and the user is sent to the login page.
 * - 403 for a demo account: a DEMO_BLOCKED_EVENT is fired so the dashboard can show a friendly notice.
 */
export async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const url = path.startsWith("http") ? path : `${API_URL}${path}`;
  const response = await fetch(url, { ...init, headers });

  if (typeof window !== "undefined") {
    if (response.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/admin/login";
    } else if (response.status === 403 && isDemo()) {
      const data = await response.clone().json().catch(() => null);
      window.dispatchEvent(new CustomEvent(DEMO_BLOCKED_EVENT, { detail: data?.message }));
    }
  }
  return response;
}
