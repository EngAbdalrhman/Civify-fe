/**
 * Cookie utility functions for handling authentication tokens
 * This provides a centralized way to manage cookies across the application
 */

import { clearCachedPermissions } from "@/utils/permissionsCache";

const ACCESS_TOKEN_COOKIE_NAME = "accessToken";
const REFRESH_TOKEN_COOKIE_NAME = "refreshToken";
// Non-secret marker that this browser holds a signed-in session. The refresh
// cookie is httpOnly, so scripts cannot see it; the marker tells the app to try
// a silent refresh when the 15-minute access cookie is gone.
const SESSION_HINT_KEY = "civify.session";

export const hasSessionHint = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === "1";
  } catch {
    return false;
  }
};

const setSessionHint = (active: boolean): void => {
  if (typeof window === "undefined") return;
  try {
    if (active) window.localStorage.setItem(SESSION_HINT_KEY, "1");
    else window.localStorage.removeItem(SESSION_HINT_KEY);
  } catch {
    // Storage can be unavailable (private mode); the 401 refresh path still works.
  }
};

/**
 * Get a cookie value by name
 */
export const getCookie = (name: string): string | null => {
  if (typeof document === "undefined") return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(";").shift() || null;
  }
  return null;
};

/**
 * Set a cookie with the given options
 */
export const setCookie = (
  name: string,
  value: string,
  options: {
    path?: string;
    maxAge?: number;
    secure?: boolean;
    sameSite?: "Strict" | "Lax" | "None";
  } = {},
): void => {
  if (typeof document === "undefined") return;

  const { path = "/", maxAge, secure = true, sameSite = "Lax" } = options;

  let cookieString = `${name}=${value}; path=${path}; SameSite=${sameSite}`;

  if (maxAge !== undefined) {
    cookieString += `; max-age=${maxAge}`;
  }

  if (secure && window.location.protocol === "https:") {
    cookieString += "; Secure";
  }

  document.cookie = cookieString;
};

/**
 * Delete a cookie by name
 */
export const deleteCookie = (name: string): void => {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
};

// ============================================
// Access Token specific helpers
// ============================================

/**
 * Get the access token from cookies
 */
export const getAccessToken = (): string | null => {
  return getCookie(ACCESS_TOKEN_COOKIE_NAME);
};

/**
 * Detect if the API is on a different origin (cross-origin setup)
 * When cross-origin, cookies need SameSite=None + Secure to be sent
 */
const isCrossOrigin = (): boolean => {
  if (typeof window === "undefined") return false;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
  if (!apiUrl) return false;
  try {
    const apiOrigin = new URL(apiUrl).origin;
    return apiOrigin !== window.location.origin;
  } catch {
    return false;
  }
};

/**
 * Set the access token cookie
 * @param token - The access token value
 * @param maxAge - Token lifetime in seconds (default: 900 = 15 minutes)
 */
export const setAccessToken = (token: string, maxAge: number = 900): void => {
  // Match backend cookie settings: use SameSite=None for cross-origin, Lax for same-origin
  const crossOrigin = isCrossOrigin();
  setCookie(ACCESS_TOKEN_COOKIE_NAME, token, {
    path: "/",
    maxAge,
    secure: true,
    sameSite: crossOrigin ? "None" : "Lax",
  });
  setSessionHint(true);
};

/**
 * Delete the access token cookie
 */
export const deleteAccessToken = (): void => {
  deleteCookie(ACCESS_TOKEN_COOKIE_NAME);
};

// ============================================
// Refresh Token specific helpers
// ============================================

/**
 * Get the refresh token from cookies (if not httpOnly)
 */
export const getRefreshToken = (): string | null => {
  return getCookie(REFRESH_TOKEN_COOKIE_NAME);
};

/**
 * Delete the refresh token cookie
 */
export const deleteRefreshToken = (): void => {
  deleteCookie(REFRESH_TOKEN_COOKIE_NAME);
};

// ============================================
// Auth state helpers
// ============================================

/**
 * Check if user is authenticated (has access token)
 */
export const isAuthenticated = (): boolean => {
  return !!getAccessToken();
};

/**
 * Clear all auth tokens (access and refresh)
 */
export const clearAuthTokens = (): void => {
  deleteAccessToken();
  deleteRefreshToken();
  setSessionHint(false);
  clearCachedPermissions();
};

// Export cookie names for reference
export const COOKIE_NAMES = {
  ACCESS_TOKEN: ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN: REFRESH_TOKEN_COOKIE_NAME,
} as const;
