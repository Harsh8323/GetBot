"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "../lib/client";
export default function Chat({ config, id, token }) {
  const [messages, set] = useState([]),
    [value, type] = useState(""),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [contact, form] = useState(false),
    [receipt, confirm] = useState("");
  const transcript = useRef(null);
  useEffect(() => {
    if (transcript.current)
      transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [messages]);
  async function send(e) {
    e.preventDefault();
    if (!value.trim() || busy) return;
    const next = [...messages, { role: "user", text: value }];
    wait(true);
    fail("");
    try {
      const r = await api(
        token ? "preview" : "chat",
        { id, messages: next },
        token,
      );
      set([...next, { role: "assistant", text: r.text }]);
      type("");
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <section className="chat" style={{ "--bot": config.color }}>
      <header>
        <span className="mark" aria-hidden="true" />
        <strong>{config.name}</strong>
      </header>
      <div
        className="transcript"
        role="log"
        aria-label="Conversation"
        ref={transcript}
      >
        <p>{config.greeting}</p>
        {messages.map((m, i) => (
          <p className={m.role} key={i}>
            {m.text}
          </p>
        ))}
      </div>
      <button className="link" onClick={() => form(!contact)}>
        {contact ? "Back to chat" : "Contact business"}
      </button>
      {contact ? (
        <form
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
              fail(e.message);
            } finally {
              wait(false);
            }
          }}
        >
          <input
            required
            type="email"
            name="email"
            placeholder="Your email"
            aria-label="Your email"
          />
          <textarea
            required
            name="details"
            placeholder="How can we help?"
            aria-label="Request details"
          />
          <button disabled={busy}>Send request</button>
        </form>
      ) : (
        <form className="chatSend" onSubmit={send}>
          <input
            value={value}
            onChange={(e) => type(e.target.value)}
            placeholder="Write a message…"
            aria-label="Chat message"
          />
          <button disabled={busy}>{busy ? "Working…" : "Send"}</button>
        </form>
      )}
      {error && <small role="alert">{error}</small>}
      {receipt && <small>{receipt}</small>}
    </section>
  );
}
