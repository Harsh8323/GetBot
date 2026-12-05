"use client";
import { createClient } from "@supabase/supabase-js";
import type { ActionResult, Message } from "./types";

declare global {
  var getbotConfig: { url?: string; key?: string } | undefined;
}
const url =
  process.env.NEXT_PUBLIC_SUPABASE_URL || globalThis.getbotConfig?.url;
const key =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || globalThis.getbotConfig?.key;
export const auth = url && key ? createClient(url, key) : null;

async function request(
  action: string,
  data: object,
  token?: string,
  signal?: AbortSignal,
) {
  const response = await fetch("/api/studio", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    signal,
    body: JSON.stringify({ action, ...data }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "The request could not be completed.");
  }
  return response;
}

export async function api<A extends keyof ActionResult>(
  action: A,
  data: object = {},
  token?: string,
): Promise<ActionResult[A]> {
  return (await request(action, data, token)).json();
}

export async function streamChat(
  action: "chat" | "preview",
  id: string,
  messages: Message[],
  token: string | undefined,
  signal: AbortSignal,
  onText: (text: string) => void,
) {
  const response = await request(
    action,
    { id, messages: messages.slice(-12), stream: true },
    token,
    signal,
  );
  // An older server may still respond with JSON.
  if (response.headers.get("content-type")?.includes("application/json")) {
    const { text } = (await response.json()) as { text: string };
    onText(text);
    return text;
  }
  if (!response.body) throw new Error("No chat response was received.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      text += decoder.decode(value, { stream: !done });
      if (text) onText(text);
      if (done) break;
    }
  } finally {
    reader.releaseLock();
  }
  if (!text.trim())
    throw new Error("The assistant returned an empty reply. Please retry.");
  return text;
}
