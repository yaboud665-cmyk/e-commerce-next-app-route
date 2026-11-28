import axios, { AxiosError, type AxiosInstance } from "axios";
import type { AuthSession } from "./types";

export const API_BASE_URL = "https://ecommerce.routemisr.com/api/v1";

export const TOKEN_KEY = "freshcart_token";
export const USER_KEY = "freshcart_user";

const isBrowser = () => typeof window !== "undefined";

/* ------------------------- token / session helpers ------------------------ */

export function getToken(): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthSession["user"] | null {
  if (!isBrowser()) return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthSession["user"];
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession) {
  if (!isBrowser()) return;
  window.localStorage.setItem(TOKEN_KEY, session.token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(session.user));
}

export function clearSession() {
  if (!isBrowser()) return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

/** Decode the JWT payload to recover the user id (the API needs it for orders). */
export function decodeToken(
  token: string,
): { id?: string; name?: string; role?: string; exp?: number; iat?: number } | null {
  try {
    const payload = token.split(".")[1];
    const json = JSON.parse(
      decodeURIComponent(
        atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join(""),
      ),
    );
    return json;
  } catch {
    return null;
  }
}

/* ------------------------------ axios instance ---------------------------- */

export const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.set("token", token);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    const status = error.response?.status;
    // A stale/invalid token should not trap the user on a protected page.
    if (status === 401 && isBrowser() && !window.location.pathname.startsWith("/auth")) {
      clearSession();
    }
    return Promise.reject(error);
  },
);

/** Extract a human readable message from an axios error. */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; errors?: unknown } | undefined;
    if (data?.message) return data.message;
    if (typeof data?.errors === "string") return data.errors;
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
