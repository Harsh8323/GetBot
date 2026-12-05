"use client";

import { useState } from "react";
import { api } from "../../lib/client";
import type { Bot } from "../../lib/types";

export default function KnowledgePanel({
  mode,
  bot,
  token,
  onSave,
}: {
  mode: "sources" | "evaluate";
  bot: Bot;
  token?: string;
  onSave: (bot: Bot) => void;
}) {
  const [url, setUrl] = useState("");
  const [content, setContent] = useState("");
  const [question, setQuestion] = useState("");
  const [expected, setExpected] = useState("");
  const [result, setResult] = useState<{
    answer: string;
    checks: { text: string; found: boolean }[];
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(work: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Request failed.");
    } finally {
      setBusy(false);
    }
  }
  const sources = bot.draft.sources || [];
  return (
    <section className="panelScroll stack">
      {error && (
        <p className="banner error" role="alert">
          {error}
        </p>
      )}
      {mode === "sources" ? (
        <>
          <h2>Knowledge sources</h2>
          <p>
            These sources feed the draft preview. Publish the draft to update
            the live bot.
          </p>
          <div className="field">
            <strong>Business knowledge</strong>
            <p className="hint">Edit the primary reference in Settings.</p>
          </div>
          {sources
            .filter((source) => source.id !== "primary")
            .map((source) => (
              <div className="field" key={source.id}>
                <strong style={{ overflowWrap: "anywhere" }}>
                  {source.url}
                </strong>
                <small className="hint">
                  {source.kind === "text" ? "Pasted text" : "Website"} ·{" "}
                  {source.passages.length} passages ·{" "}
                  {new Date(source.updatedAt).toLocaleDateString()}
                </small>
                <div>
                  <button
                    className="btn ghost sm"
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        onSave(
                          await api(
                            "refreshSource",
                            { id: bot.id, sourceId: source.id },
                            token,
                          ),
                        );
                      })
                    }
                  >
                    {source.kind === "text" ? "Re-index" : "Refresh page"}
                  </button>
                  <button
                    className="btn ghost sm"
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        onSave(
                          await api(
                            "removeSource",
                            { id: bot.id, sourceId: source.id },
                            token,
                          ),
                        );
                      })
                    }
                  >
                    Remove from draft
                  </button>
                </div>
              </div>
            ))}
          <form
            className="stack"
            onSubmit={(event) => {
              event.preventDefault();
              run(async () => {
                const source = url.trim();
                onSave(
                  await api(
                    "addSource",
                    {
                      id: bot.id,
                      url: /^https?:\/\//i.test(source)
                        ? source
                        : "https://" + source,
                      content,
                    },
                    token,
                  ),
                );
                setUrl("");
                setContent("");
              });
            }}
          >
            <div className="field">
              <label htmlFor="sourceUrl">Additional page URL</label>
              <input
                id="sourceUrl"
                required
                maxLength={2048}
                inputMode="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/pricing"
              />
            </div>
            <div className="field">
              <label htmlFor="sourceText">Page text (optional)</label>
              <textarea
                id="sourceText"
                maxLength={16000}
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste the content if Gemini can’t read the page."
              />
            </div>
            <button
              className="btn primary"
              disabled={
                busy || sources.filter((s) => s.id !== "primary").length >= 6
              }
            >
              {busy ? "Working…" : "Add knowledge source"}
            </button>
          </form>
        </>
      ) : (
        <>
          <h2>Check a draft answer</h2>
          <p>
            Run a question against the draft and check for specific phrases,
            numbers, or units.
          </p>
          <form
            className="stack"
            onSubmit={(event) => {
              event.preventDefault();
              run(async () => {
                setResult(null);
                const { text: answer } = await api(
                  "preview",
                  { id: bot.id, messages: [{ role: "user", text: question }] },
                  token,
                );
                setResult({
                  answer,
                  checks: expected
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((text) => ({
                      text,
                      found: includesExpected(answer, text),
                    })),
                });
              });
            }}
          >
            <div className="field">
              <label htmlFor="testQuestion">Question</label>
              <input
                id="testQuestion"
                required
                maxLength={2000}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="testExpected">
                Expected text (one check per line)
              </label>
              <textarea
                id="testExpected"
                required
                rows={3}
                maxLength={600}
                value={expected}
                onChange={(e) => setExpected(e.target.value)}
              />
            </div>
            <button className="btn primary" disabled={busy}>
              {busy ? "Testing…" : "Run check"}
            </button>
          </form>
          {result && (
            <div className="field" role="status">
              <ul>
                {result.checks.map(({ text, found }, i) => (
                  <li key={i}>
                    {found ? "Found" : "Missing"} — {text}
                  </li>
                ))}
              </ul>
              <p style={{ whiteSpace: "pre-wrap" }}>{result.answer}</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function includesExpected(answer: string, expected: string) {
  const escape = expected.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(
    "(?<![\\p{L}\\p{N}])" + escape + "(?![\\p{L}\\p{N}])",
    "iu",
  ).test(answer);
}
