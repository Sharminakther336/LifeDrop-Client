"use client";
import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [jwtClient()],
});

export const { useSession, signIn, signUp, signOut } = authClient;

export async function getToken() {
  try {
    if (typeof authClient.token === "function") {
      const res = await authClient.token();
      const t = res?.data?.token || res?.token;
      if (t) return t;
    }
    const res = await fetch(`/api/auth/token`, { credentials: "include" });
    if (!res.ok) return null;
    const data = await res.json().catch(() => ({}));
    return data?.token || null;
  } catch { return null; }
}