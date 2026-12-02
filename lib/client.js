"use client";
import { createClient } from "@supabase/supabase-js";
const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || globalThis.getbotConfig?.url,
  key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || globalThis.getbotConfig?.key;
export const auth = url && key ? createClient(url, key) : null;
export async function api(action, data = {}, token) {
  const r = await fetch("/api/studio", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify({ action, ...data }),
  });
  const value = await r.json();
  if (!r.ok) throw new Error(value.error);
  return value;
}
