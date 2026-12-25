"use client";
// Browser-side BetterAuth client.
import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  plugins: [jwtClient()],
});

export const { useSession, signIn, signUp, signOut } = authClient;

// Get a short-lived JWT to send to our Express API as a Bearer token.
// (Newer better-auth jwtClient only exposes jwks(), so fall back to GET /api/auth/token.)
export async function getToken() {
  try {
    if (typeof authClient.token === "function") {
      const res = await authClient.token();
      const t = res?.data?.token || res?.token;
      if (t) return t;
    }
    const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const res = await fetch(`${base}/api/auth/token`, { credentials: "include" });
    if (!res.ok) return null;
    const data = await res.json().catch(() => ({}));
    return data?.token || null;
  } catch { return null; }
}
