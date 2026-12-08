"use client";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { CSSVars, Message, WidgetConfig } from "../lib/types";
import { api, streamChat } from "../lib/client";
import { ArrowLeft, ArrowUp, Check, Mail } from "./icons";

// Pick readable text for any accent the owner chooses.
function onColor(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
  if (!m) return "#fff";
  const n = parseInt(m[1], 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45 ? "#0c0c0e" : "#fff";
}

export default function Chat({
  config,
  id,
  token,
}: {
  config: WidgetConfig;
  id: string;
  token?: string;
}) {
  const [messages, set] = useState<Message[]>([]),
    [value, type] = useState(""),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [contact, form] = useState(false),
    [receipt, confirm] = useState("");
  const transcript = useRef<HTMLDivElement>(null);
  const active = useRef<AbortController | null>(null);
  const [partial, setPartial] = useState("");
  useEffect(() => () => active.current?.abort(), []);
  const initial = (config.name || "A").trim().charAt(0).toUpperCase();

  useEffect(() => {
    if (transcript.current)
      transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [messages, busy, partial]);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!value.trim() || busy) return;
    const next: Message[] = [...messages, { role: "user", text: value }];
    set(next);
    type("");
    wait(true);
    fail("");
    try {
      active.current = new AbortController();
      const answer = await streamChat(
        token ? "preview" : "chat",
        id,
        next,
        token,
        active.current.signal,
        setPartial,
      );
      set([...next, { role: "assistant", text: answer }]);
    } catch (e) {
      set(messages);
      type(next[next.length - 1].text);
      fail(
        e instanceof Error ? e.message : "Chat could not complete the request.",
      );
    } finally {
      setPartial("");
      active.current = null;
      wait(false);
    }
  }

  return (
    <section
      className="chat"
      style={
        {
          "--bot": config.color || "#0c0c0e",
          "--on-bot": onColor(config.color),
        } as CSSVars
      }
    >
      <header className="chatHead">
        <span className="chatAvatar" aria-hidden="true">
          {initial}
        </span>
        <div className="chatTitle">
          <strong>{config.name}</strong>
          <small>
            <span className="liveDot" aria-hidden="true" />
            Typically replies instantly
          </small>
        </div>
        <button
          type="button"
          className="chatHeadBtn"
          onClick={() => {
            form(!contact);
            confirm("");
            fail("");
          }}
        >
          {contact ? (
            <>
              <ArrowLeft size={14} /> Chat
            </>
          ) : (
            <>
              <Mail size={14} /> Contact
            </>
          )}
        </button>
      </header>

      {contact ? (
        <form
          className="chatContact"
          onSubmit={async (e) => {
            e.preventDefault();
            wait(true);
            fail("");
            const data = Object.fromEntries(new FormData(e.currentTarget));
            try {
              if (!token) await api("request", { id, ...data });
              confirm(
                token
                  ? "Preview request completed."
                  : "Request sent to the business.",
              );
              form(false);
            } catch (e) {
              fail(
                e instanceof Error
                  ? e.message
                  : "Chat could not complete the request.",
              );
            } finally {
              wait(false);
            }
          }}
        >
          <div>
            <h3>Leave a message</h3>
            <p>The team will get back to you by email.</p>
          </div>
          <label>
            <span>Email</span>
            <input
              required
              type="email"
              name="email"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>
          <label>
            <span>How can we help?</span>
            <textarea
              required
              name="details"
              maxLength={3000}
              rows={5}
              placeholder="A few details about your request…"
            />
          </label>
          <button className="chatPrimary" disabled={busy}>
            {busy ? "Sending…" : "Send request"}
          </button>
          {error && (
            <small className="chatError" role="alert">
              {error}
            </small>
          )}
        </form>
      ) : (
        <>
          <div
            className="transcript"
            role="log"
            aria-label="Conversation"
            ref={transcript}
          >
            <div className="bubbleRow">
              <span className="chatAvatar sm" aria-hidden="true">
                {initial}
              </span>
              <p className="bubble assistant">{config.greeting}</p>
            </div>
            {messages.map((m, i) =>
              m.role === "user" ? (
                <p className="bubble user" key={i}>
                  {m.text}
                </p>
              ) : (
                <div className="bubbleRow" key={i}>
                  <span className="chatAvatar sm" aria-hidden="true">
                    {initial}
                  </span>
                  <p className="bubble assistant">{m.text}</p>
                </div>
              ),
            )}
            {partial && (
              <div className="bubbleRow">
                <span className="chatAvatar sm" aria-hidden="true">
                  {initial}
                </span>
                <p className="bubble assistant">{partial}</p>
              </div>
            )}
            {busy && !partial && (
              <div className="bubbleRow" role="status" aria-label="Typing">
                <span className="chatAvatar sm" aria-hidden="true">
                  {initial}
                </span>
                <p className="bubble assistant typing">
                  <i />
                  <i />
                  <i />
                </p>
              </div>
            )}
            {receipt && (
              <p className="chatReceipt" role="status">
                <Check size={14} /> {receipt}
              </p>
            )}
          </div>
          {error && (
            <small className="chatError" role="alert">
              {error}
            </small>
          )}
          <form className="chatSend" onSubmit={send}>
            <input
              value={value}
              onChange={(e) => type(e.target.value)}
              placeholder="Ask a question…"
              aria-label="Chat message"
              maxLength={2000}
            />
            <button aria-label="Send message" disabled={busy || !value.trim()}>
              <ArrowUp size={16} />
            </button>
          </form>
        </>
      )}
      <footer className="chatFoot">
        Powered by{" "}
        <a
          href="https://getbot-studio.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
        >
          GetBot
        </a>
      </footer>
    </section>
  );
}
