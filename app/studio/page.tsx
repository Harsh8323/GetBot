"use client";
import type { FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import type {
  Bot as BotRecord,
  BotConfig,
  CSSVars,
  VisitorRequest,
} from "../../lib/types";
import { useEffect, useState } from "react";
import { api, auth } from "../../lib/client";
import Chat from "../chat";
import KnowledgePanel from "./knowledge";
import { GhostSite } from "../ghost";
import Shader from "../shader";
import { TypeIn } from "../motion";
import {
  Alert,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bot,
  Check,
  Code,
  Copy,
  External,
  Globe,
  Inbox,
  LogOut,
  Logo,
  Mail,
  Monitor,
  Phone,
  Plus,
  Refresh,
  Search,
  Sliders,
  Sparkle,
  User,
  Wand,
} from "../icons";

const focuses = [
  ["General assistant", "", "Answers anything about your business."],
  [
    "Customer support",
    "Answer support questions using facts from the website.",
    "Resolves common questions from your site.",
  ],
  [
    "Product guide",
    "Help visitors compare products and find a suitable option.",
    "Helps visitors pick the right option.",
  ],
  [
    "Lead capture",
    "Guide interested visitors to submit a contact request.",
    "Nudges interested visitors to get in touch.",
  ],
];
const fields = [
  ["name", "Assistant name", 100, "Shown in the chat header."],
  ["greeting", "Welcome message", 1000, "The first thing visitors see."],
  [
    "instructions",
    "Response instructions",
    4000,
    "Tone, length and behaviour rules.",
  ],
  [
    "knowledge",
    "Business knowledge",
    16000,
    "Facts the assistant can rely on.",
  ],
] as const;
const suggestions = [
  [
    "Shorter answers",
    "Keep answers concise, with a short paragraph or up to three bullets.",
  ],
  [
    "Friendlier tone",
    "Use a warm, conversational tone and a welcoming greeting.",
  ],
  [
    "Safer fallback",
    "Say when a detail is unavailable and offer the contact form for follow-up.",
  ],
];
const pendingKey = "getbot-website";
function stateOf(bot: BotRecord) {
  if (!bot.published) return "Draft";
  return JSON.stringify(bot.draft) !== JSON.stringify(bot.published)
    ? "Unpublished changes"
    : "Published";
}
function sourceLabel(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
function Status({ bot }: { bot: BotRecord }) {
  const state = stateOf(bot);
  return (
    <span className="status" data-state={state}>
      <i aria-hidden="true" />
      {state === "Unpublished changes" ? "Unpublished edits" : state}
    </span>
  );
}

export default function Studio() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!auth);
  const [view, setView] = useState("library");
  const [bots, setBots] = useState<BotRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [focus, setFocus] = useState("");
  const [content, setContent] = useState("");
  const [query, setQuery] = useState("");
  const [prompt, setPrompt] = useState("");
  const [settings, setSettings] = useState<BotConfig | null>(null);
  const [email, setEmail] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [tab, setTab] = useState("refine");
  const [mobile, setMobile] = useState(false);
  const [previewKey, resetPreview] = useState(0);
  const [requests, setRequests] = useState<VisitorRequest[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [origin, setOrigin] = useState("");
  const [log, setLog] = useState<
    { role: "user" | "bot"; text: string; error?: boolean }[]
  >([]);
  const [showPaste, setShowPaste] = useState(false);
  const token = session?.access_token;
  const owner = session?.user.id;
  const bot = bots.find((item) => item.id === selected);
  const matches = bots.filter((item) =>
    (item.draft.name + " " + item.url)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const snippet =
    bot?.published &&
    '<script defer src="' +
      origin +
      '/embed.js" data-bot="' +
      bot.id +
      '"></script>';

  useEffect(() => {
    if (!resendAt) return;
    function updateCountdown() {
      const seconds = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000));
      setResendSeconds(seconds);
      if (!seconds) setResendAt(0);
    }
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [resendAt]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const source = params.get("website") || sessionStorage.getItem(pendingKey);
    const authError = new URLSearchParams(location.hash.slice(1)).get(
      "error_description",
    );
    setOrigin(location.origin);
    if (source) {
      setUrl(source.slice(0, 2048));
      setView("new");
    }
    if (authError) {
      setView("account");
      setError(
        "This sign-in link is invalid or expired. Request a fresh email.",
      );
      history.replaceState(null, "", location.pathname + location.search);
    }
    if (!auth) return;
    const { data } = auth.auth.onAuthStateChange((_, next) => {
      setSession(next);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    setBots([]);
    setSelected(null);
    setLoading(Boolean(owner));
    if (owner) {
      api("list", {}, token)
        .then((items) => {
          if (active) setBots(items);
        })
        .catch((e) => {
          if (active)
            setError(e instanceof Error ? e.message : "Request failed.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }
    return () => {
      active = false;
    };
  }, [owner]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3800);
    return () => clearTimeout(t);
  }, [notice]);

  function navigate(next: string) {
    setError("");
    setNotice("");
    setView(next);
  }

  async function run(action: string, work: () => Promise<void>) {
    if (busy) return;
    setBusy(action);
    setNotice("");
    setError("");
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed.");
    } finally {
      setBusy("");
    }
  }

  function save(item: BotRecord) {
    setBots((old) =>
      old.some((b) => b.id === item.id)
        ? old.map((b) => (b.id === item.id ? item : b))
        : [item, ...old],
    );
    setSettings(item.draft);
  }

  function openBot(item: BotRecord) {
    setSelected(item.id);
    setSettings(item.draft);
    setPrompt("");
    setLog([]);
    setTab("refine");
    setMobile(false);
    navigate("editor");
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const source = url.trim();
    if (!source) return;
    if (!token) {
      sessionStorage.setItem(pendingKey, source);
      navigate("account");
      return;
    }
    run("create", async () => {
      const item = await api(
        "create",
        {
          url: /^https?:\/\//i.test(source) ? source : "https://" + source,
          focus,
          content,
        },
        token,
      );
      sessionStorage.removeItem(pendingKey);
      if (new URLSearchParams(location.search).has("website"))
        history.replaceState(null, "", location.pathname);
      setUrl("");
      setFocus("");
      setContent("");
      save(item);
      openBot(item);
    });
  }

  function showRequests() {
    if (!bot) return;
    run("requests", async () => {
      setRequests(await api("requests", { id: bot.id }, token));
      navigate("requests");
    });
  }

  const home = view === "library" || view === "new";
  const firstName = session?.user.email?.split("@")[0];

  const errorBanner = error && (
    <p className="banner error" role="alert">
      <Alert size={16} />
      <span>{error}</span>
      <button aria-label="Dismiss" onClick={() => setError("")}>
        ×
      </button>
    </p>
  );
  const toast = notice && (
    <p className="toast" role="status">
      <span className="toastIcon">
        <Check size={13} />
      </span>
      {notice}
    </p>
  );

  function applyRefine(e?: FormEvent<HTMLFormElement>) {
    e?.preventDefault();
    const text = prompt.trim();
    if (!text || !bot) return;
    run("refine", async () => {
      setLog((l) => [...l, { role: "user", text }]);
      setPrompt("");
      try {
        save(await api("edit", { id: bot.id, prompt: text }, token));
        setLog((l) => [
          ...l,
          {
            role: "bot",
            text: "Done — I updated the draft. Give it a try in the preview.",
          },
        ]);
      } catch (err) {
        setLog((l) => [
          ...l,
          {
            role: "bot",
            error: true,
            text:
              "I couldn’t apply that: " +
              (err instanceof Error ? err.message : "Request failed."),
          },
        ]);
        setPrompt(text);
      }
    });
  }

  /* ───────────── Builder (chat left, live preview right) ───────────── */
  if (view === "editor" && bot) {
    const state = stateOf(bot);
    return (
      <div className="builder">
        <header className="builderBar">
          <div className="builderLeft">
            <button
              className="iconBtn"
              aria-label="Back to chatbots"
              title="Back to chatbots"
              disabled={Boolean(busy)}
              onClick={() => navigate("library")}
            >
              <ArrowLeft size={16} />
            </button>
            <a className="builderLogo" href="/" aria-label="GetBot home">
              <Logo size={24} />
            </a>
            <span className="crumbSep">/</span>
            <div className="builderTitle">
              <span
                className="botAvatar xs"
                style={{ "--swatch": bot.draft.color } as CSSVars}
                aria-hidden="true"
              >
                {bot.draft.name?.charAt(0).toUpperCase()}
              </span>
              <strong>{bot.draft.name}</strong>
              <Status bot={bot} />
            </div>
          </div>
          <div className="builderRight">
            {busy && (
              <span className="topBusy" role="status">
                <span className="spinner" aria-hidden="true" />
                <span className="hideSm">Working…</span>
              </span>
            )}
            <button
              className="btn ghost sm"
              disabled={Boolean(busy)}
              onClick={showRequests}
            >
              <Inbox size={15} /> <span className="hideSm">Requests</span>
            </button>
            <button
              className="btn ember sm"
              disabled={Boolean(busy)}
              onClick={() => setTab("install")}
            >
              {state === "Published" ? "Live" : "Publish"}
            </button>
          </div>
        </header>

        <div className="builderBody">
          <section className="builderChat">
            <nav className="segmented" aria-label="Edit chatbot">
              {(
                [
                  ["refine", "Chat", Wand],
                  ["settings", "Settings", Sliders],
                  ["sources", "Sources", Globe],
                  ["evaluate", "Test", Check],
                  ["install", "Install", Code],
                ] as const
              ).map(([value, label, Icon]) => (
                <button
                  key={value}
                  disabled={Boolean(busy)}
                  aria-pressed={tab === value}
                  onClick={() => setTab(value)}
                >
                  <Icon size={14} /> {label}
                </button>
              ))}
            </nav>

            {tab === "refine" && (
              <>
                <div className="thread" role="log" aria-label="Edit history">
                  <div className="tMsg bot">
                    <span className="tAvatar">
                      <Logo size={24} />
                    </span>
                    <div className="tBody">
                      <p>
                        I built <b>{bot.draft.name}</b> from{" "}
                        <a href={bot.url} target="_blank" rel="noreferrer">
                          {sourceLabel(bot.url)}
                        </a>
                        . Chat with it in the preview, then tell me what to
                        change: tone, length, what it should say when it doesn’t
                        know something.
                      </p>
                      <div className="tCard">
                        <span className="tCardIcon">
                          <Check size={13} />
                        </span>
                        <div>
                          <strong>Draft ready</strong>
                          <small>
                            Greeting, instructions &amp; business knowledge
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                  {log.map((m, i) =>
                    m.role === "user" ? (
                      <div className="tMsg user" key={i}>
                        <p>{m.text}</p>
                      </div>
                    ) : (
                      <div className="tMsg bot" key={i}>
                        <span className="tAvatar">
                          <Logo size={24} />
                        </span>
                        <div className="tBody">
                          <p className={m.error ? "tError" : ""}>{m.text}</p>
                        </div>
                      </div>
                    ),
                  )}
                  {busy === "refine" && (
                    <div className="tMsg bot">
                      <span className="tAvatar">
                        <Logo size={24} />
                      </span>
                      <div className="tBody">
                        <p className="tThinking">
                          <span>Updating your draft</span>
                          <span className="typing inline">
                            <i />
                            <i />
                            <i />
                          </span>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="composerDock">
                  {!log.length && (
                    <div className="chips">
                      {suggestions.map(([label, text]) => (
                        <button
                          type="button"
                          className="chip"
                          key={label}
                          onClick={() => setPrompt(text)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                  <form className="askBox" onSubmit={applyRefine}>
                    <textarea
                      aria-label="Describe a change"
                      required
                      maxLength={3000}
                      rows={3}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          applyRefine();
                        }
                      }}
                      placeholder="Ask GetBot to change something…"
                    />
                    <div className="askFoot">
                      <span className="kbd">
                        Enter to send · Shift+Enter for new line
                      </span>
                      <button
                        className="sendBtn"
                        aria-label="Apply to draft"
                        disabled={Boolean(busy) || !prompt.trim()}
                      >
                        <ArrowUp size={17} />
                      </button>
                    </div>
                  </form>
                </div>
              </>
            )}

            {tab === "settings" && settings && (
              <form
                className="panelScroll stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  run("settings", async () => {
                    save(
                      await api("settings", { id: bot.id, settings }, token),
                    );
                    setNotice("Settings saved to the draft.");
                  });
                }}
              >
                {fields.map(([key, label, limit, hint]) => (
                  <div className="field" key={key}>
                    <div className="labelRow">
                      <label htmlFor={key}>{label}</label>
                      <small className="count">
                        {(settings[key] || "").length.toLocaleString()} /{" "}
                        {limit.toLocaleString()}
                      </small>
                    </div>
                    {key === "name" ? (
                      <input
                        id={key}
                        required
                        maxLength={limit}
                        value={settings[key] || ""}
                        onChange={(e) =>
                          setSettings({ ...settings, [key]: e.target.value })
                        }
                      />
                    ) : (
                      <textarea
                        id={key}
                        required
                        maxLength={limit}
                        value={settings[key] || ""}
                        onChange={(e) =>
                          setSettings({ ...settings, [key]: e.target.value })
                        }
                        rows={key === "knowledge" ? 8 : 3}
                      />
                    )}
                    <small className="hint">{hint}</small>
                    {key === "knowledge" && (
                      <button
                        type="button"
                        className="btn ghost"
                        disabled={
                          Boolean(busy) ||
                          fields.some(
                            ([field]) => settings[field] !== bot.draft[field],
                          ) ||
                          settings.color !== bot.draft.color
                        }
                        onClick={() =>
                          run("knowledge", async () => {
                            save(
                              await api(
                                "refreshKnowledge",
                                { id: bot.id },
                                token,
                              ),
                            );
                            setNotice(
                              "Website knowledge refreshed. Test the draft, then publish when ready.",
                            );
                          })
                        }
                      >
                        {busy === "knowledge"
                          ? "Reading website…"
                          : "Refresh from website"}
                      </button>
                    )}
                  </div>
                ))}
                <div className="field">
                  <label htmlFor="accent">Chat accent</label>
                  <div className="colorField">
                    <input
                      id="accent"
                      type="color"
                      value={settings.color || "#123ee0"}
                      onChange={(e) =>
                        setSettings({ ...settings, color: e.target.value })
                      }
                    />
                    <code>{(settings.color || "#123ee0").toUpperCase()}</code>
                  </div>
                </div>
                <div className="stickySave">
                  <button className="btn primary" disabled={Boolean(busy)}>
                    {busy === "settings" ? "Saving…" : "Save draft"}
                  </button>
                </div>
              </form>
            )}

            {(tab === "sources" || tab === "evaluate") && (
              <KnowledgePanel
                key={bot.id + tab}
                mode={tab}
                bot={bot}
                token={token}
                onSave={save}
              />
            )}

            {tab === "install" && (
              <div className="panelScroll stack">
                <div className="publishCard" data-state={state}>
                  <span className="publishIcon">
                    {state === "Published" ? (
                      <Check size={18} />
                    ) : (
                      <Globe size={18} />
                    )}
                  </span>
                  <div>
                    <h2>
                      {state === "Published"
                        ? "Your chatbot is live"
                        : bot.published
                          ? "You have unpublished edits"
                          : "Ready to go live?"}
                    </h2>
                    <p className="muted">
                      {bot.published
                        ? "The snippet always loads your latest published version."
                        : "Publish this draft to get an embed snippet."}
                    </p>
                  </div>
                  <button
                    className="btn primary block"
                    disabled={Boolean(busy) || state === "Published"}
                    onClick={() =>
                      run("publish", async () => {
                        const result = await api(
                          "publish",
                          { id: bot.id },
                          token,
                        );
                        save(result.bot);
                        setNotice("Your chatbot is live.");
                      })
                    }
                  >
                    {busy === "publish"
                      ? "Publishing…"
                      : state === "Published"
                        ? "Up to date"
                        : bot.published
                          ? "Publish changes"
                          : "Publish chatbot"}
                  </button>
                </div>
                {snippet && (
                  <>
                    <div>
                      <h2>Add it to your website</h2>
                      <p className="muted">
                        Paste this before your website’s closing{" "}
                        <code>&lt;/body&gt;</code> tag.
                      </p>
                    </div>
                    <div className="codeBlock">
                      <div className="codeBar">
                        <span>HTML</span>
                        <button
                          className="codeCopy"
                          onClick={() =>
                            run("copy", async () => {
                              await navigator.clipboard.writeText(snippet);
                              setNotice("Embed code copied.");
                            })
                          }
                        >
                          <Copy size={14} /> Copy
                        </button>
                      </div>
                      <label className="srOnly" htmlFor="embedCode">
                        Embed code
                      </label>
                      <textarea
                        id="embedCode"
                        value={snippet}
                        readOnly
                        rows={3}
                        onFocus={(e) => e.currentTarget.select()}
                      />
                    </div>
                    <a
                      className="btn ghost"
                      href={"/widget?id=" + bot.id}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <External size={15} /> Open live chat
                    </a>
                  </>
                )}
              </div>
            )}
            {error && <div className="builderError">{errorBanner}</div>}
          </section>

          <section className="builderPreview">
            <header className="previewBar">
              <div className="previewUrl">
                <span className="liveDot amber" aria-hidden="true" />
                <span>Draft preview</span>
              </div>
              <div className="previewTools">
                <div
                  className="iconToggle"
                  role="group"
                  aria-label="Preview width"
                >
                  <button
                    aria-pressed={!mobile}
                    aria-label="Desktop width"
                    title="Desktop width"
                    onClick={() => setMobile(false)}
                  >
                    <Monitor size={15} />
                  </button>
                  <button
                    aria-pressed={mobile}
                    aria-label="Mobile width"
                    title="Mobile width"
                    onClick={() => setMobile(true)}
                  >
                    <Phone size={15} />
                  </button>
                </div>
                <button
                  className="iconBtn"
                  aria-label="Reset chat"
                  title="Reset chat"
                  onClick={() => resetPreview((n) => n + 1)}
                >
                  <Refresh size={15} />
                </button>
              </div>
            </header>
            <div
              className={mobile ? "previewStage mobilePreview" : "previewStage"}
            >
              <div className="browser">
                <div className="browserBar">
                  <span className="dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="browserUrl">
                    <Globe size={11} /> {sourceLabel(bot.url)}
                  </span>
                </div>
                <div className="browserBody">
                  <GhostSite />
                  <div className="previewFrame">
                    {busy === "refine" && (
                      <div className="rebuildVeil" role="status">
                        <span className="spinner" aria-hidden="true" /> Updating
                        preview…
                      </div>
                    )}
                    <Chat
                      key={JSON.stringify(bot.draft) + previewKey}
                      id={bot.id}
                      config={bot.draft}
                      token={token}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
        {toast}
      </div>
    );
  }

  /* ───────────── Workspace shell ───────────── */
  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href="/">
          <Logo size={26} />
          GetBot
        </a>
        <nav aria-label="Workspace" className="sideNav">
          <button
            className={home ? "navItem active" : "navItem"}
            disabled={Boolean(busy)}
            onClick={() => navigate("library")}
          >
            <Bot size={17} /> Chatbots
            {bots.length > 0 && <span className="navCount">{bots.length}</span>}
          </button>
          {view === "requests" && bot && (
            <button
              className="navItem active sub"
              onClick={() => navigate("requests")}
            >
              <Inbox size={17} /> Requests
            </button>
          )}
        </nav>
        <button
          className={view === "account" ? "sideAccount active" : "sideAccount"}
          disabled={Boolean(busy)}
          onClick={() => navigate("account")}
        >
          <span className="avatar">
            {session ? (
              session.user.email?.charAt(0).toUpperCase()
            ) : (
              <User size={15} />
            )}
          </span>
          <span className="sideAccountText">
            <strong>{session ? "Account" : "Sign in"}</strong>
            <small>{session ? session.user.email : "Save your chatbots"}</small>
          </span>
        </button>
      </aside>

      <main className="workspace">
        <div className="page">
          {errorBanner}
          {toast}

          {home && (
            <>
              <section className="homeHero">
                <Shader palette="ember" className="homeShader" />
                <div className="heroShade soft" aria-hidden="true" />
                <h1>
                  <TypeIn
                    key={firstName || "anon"}
                    text={
                      session
                        ? `What are we building, ${firstName}?`
                        : "Turn any website into a chatbot."
                    }
                  />
                </h1>
                <p>
                  Paste a link. GetBot reads the page and drafts your assistant.
                </p>
                <form className="prompt big onDark" onSubmit={create}>
                  <label className="srOnly" htmlFor="website">
                    Website URL
                  </label>
                  <div className="promptTop">
                    <Globe size={20} />
                    <input
                      id="website"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="yourbusiness.com"
                      required
                      maxLength={2048}
                      inputMode="url"
                      autoFocus={view === "new"}
                    />
                  </div>
                  {showPaste && (
                    <div className="pasteArea">
                      <label htmlFor="sourceContent">
                        Business information to use in the draft
                      </label>
                      <textarea
                        id="sourceContent"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        maxLength={16000}
                        rows={4}
                        placeholder="Paste your About page, FAQs, or product details."
                      />
                    </div>
                  )}
                  <div className="promptBottom">
                    <div
                      className="focusPills"
                      role="radiogroup"
                      aria-label="What should it help with?"
                    >
                      {focuses.map(([label, value, hint]) => (
                        <button
                          type="button"
                          role="radio"
                          aria-checked={focus === value}
                          title={hint}
                          key={label}
                          className="pillBtn"
                          onClick={() => setFocus(value)}
                        >
                          {label}
                        </button>
                      ))}
                      <button
                        type="button"
                        className={
                          showPaste
                            ? "pillBtn ghostPill on"
                            : "pillBtn ghostPill"
                        }
                        aria-expanded={showPaste}
                        onClick={() => setShowPaste(!showPaste)}
                      >
                        <Plus size={13} /> Paste content
                      </button>
                    </div>
                    <button
                      className="btn ember"
                      disabled={!ready || Boolean(busy)}
                    >
                      {busy === "create" ? (
                        <>
                          <span className="spinner" aria-hidden="true" />{" "}
                          Reading site…
                        </>
                      ) : (
                        <>
                          Generate <ArrowRight size={15} />
                        </>
                      )}
                    </button>
                  </div>
                </form>
                {busy === "create" ? (
                  <p className="homeNote">
                    Reading{" "}
                    {sourceLabel(
                      /^https?:\/\//i.test(url) ? url : "https://" + url,
                    )}{" "}
                    and drafting your assistant…
                  </p>
                ) : (
                  !token &&
                  ready && (
                    <p className="homeNote">
                      You’ll be asked to sign in before the draft is created.
                    </p>
                  )
                )}
              </section>

              <section className="projects">
                <div className="projectsHead">
                  <h2>Your chatbots</h2>
                  {bots.length > 3 && (
                    <div className="searchField">
                      <Search size={15} />
                      <input
                        type="search"
                        placeholder="Search"
                        aria-label="Search chatbots"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                    </div>
                  )}
                </div>
                {!ready || loading ? (
                  <div className="botGrid" aria-busy="true" role="status">
                    <span className="srOnly">Loading your workspace…</span>
                    {[0, 1, 2].map((i) => (
                      <div className="botCard skeleton" key={i}>
                        <span className="skel thumb" />
                        <span className="skel line" />
                        <span className="skel line short" />
                      </div>
                    ))}
                  </div>
                ) : bots.length ? (
                  <>
                    <div className="botGrid">
                      {matches.map((item) => (
                        <button
                          className="botCard"
                          key={item.id}
                          onClick={() => openBot(item)}
                        >
                          <span
                            className="botThumb"
                            style={{ "--swatch": item.draft.color } as CSSVars}
                            aria-hidden="true"
                          >
                            <span className="thumbChat">
                              <span className="thumbHead">
                                <i />
                                {item.draft.name}
                              </span>
                              <span className="thumbBubble">
                                {item.draft.greeting}
                              </span>
                              <span className="thumbBubble me" />
                            </span>
                          </span>
                          <span className="botMeta">
                            <span className="botMetaText">
                              <strong className="botName">
                                {item.draft.name}
                              </strong>
                              <span className="botHost">
                                {sourceLabel(item.url)}
                              </span>
                            </span>
                            <Status bot={item} />
                          </span>
                        </button>
                      ))}
                    </div>
                    {!matches.length && (
                      <p className="emptySearch">
                        No chatbots match “{query}”.
                      </p>
                    )}
                  </>
                ) : (
                  <div className="emptyProjects">
                    <Bot size={20} />
                    <p>
                      {token
                        ? "Your chatbots will appear here. Paste a website above to create the first one."
                        : "Sign in to see your saved and published chatbots."}
                    </p>
                    {!token && (
                      <button
                        className="btn ghost sm"
                        onClick={() => navigate("account")}
                      >
                        <Mail size={14} /> Sign in with email
                      </button>
                    )}
                  </div>
                )}
              </section>
            </>
          )}

          {view === "account" && (
            <div className="centered">
              <header className="centerHead">
                <Logo size={44} />
                <h1>{session ? "Your account" : "Sign in to GetBot"}</h1>
                <p>
                  {session
                    ? "You’re signed in to your workspace."
                    : "We’ll email you a secure, password-free sign-in link."}
                </p>
              </header>
              {session ? (
                <section className="card formCard">
                  <div className="accountRow">
                    <span className="avatar lg">
                      {session.user.email?.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <strong>Signed in as</strong>
                      <small>{session.user.email}</small>
                    </div>
                  </div>
                  {url && (
                    <button
                      className="btn primary block"
                      onClick={() => navigate("new")}
                    >
                      Continue to chatbot setup <ArrowRight size={16} />
                    </button>
                  )}
                  <button
                    className="btn ghost block"
                    disabled={Boolean(busy)}
                    onClick={() =>
                      run("signout", async () => {
                        const { error } = await auth!.auth.signOut();
                        if (error) throw error;
                        navigate("library");
                      })
                    }
                  >
                    <LogOut size={16} /> Sign out
                  </button>
                </section>
              ) : (
                <form
                  className="card formCard"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (Date.now() < resendAt) return;
                    run("signin", async () => {
                      if (!auth)
                        throw new Error(
                          "Sign-in is unavailable. Check your workspace configuration.",
                        );
                      const { error } = await auth.auth.signInWithOtp({
                        email: email.trim(),
                        options: { emailRedirectTo: location.origin },
                      });
                      if (error && error.status !== 429) throw error;
                      setResendAt(Date.now() + 60_000);
                      if (error) {
                        throw new Error(
                          "Email requests are temporarily limited. If you already received a link, use the newest one. Otherwise, try again later.",
                        );
                      }
                      setNotice(
                        "Check your inbox for the newest sign-in link.",
                      );
                    });
                  }}
                >
                  <div className="field">
                    <label htmlFor="email">Email address</label>
                    <div className="inputIcon">
                      <Mail size={16} />
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@yourbusiness.com"
                      />
                    </div>
                  </div>
                  <button
                    className="btn primary lg block"
                    disabled={Boolean(busy || resendSeconds)}
                  >
                    {busy
                      ? "Sending…"
                      : resendSeconds
                        ? `Resend available in ${resendSeconds}s`
                        : "Email me a sign-in link"}
                  </button>
                  {url && (
                    <p className="formNote">
                      Your website <strong>{sourceLabel(url)}</strong> is saved.
                      We’ll pick up where you left off.
                    </p>
                  )}
                </form>
              )}
            </div>
          )}

          {view === "requests" && bot && (
            <>
              <header className="pageHead">
                <div>
                  <h1>Visitor requests</h1>
                  <p>Contact requests sent through {bot.draft.name}.</p>
                </div>
                <button
                  className="btn ghost"
                  onClick={() => navigate("editor")}
                >
                  <ArrowLeft size={16} /> Back to builder
                </button>
              </header>
              {requests.length ? (
                <section className="requestList">
                  {requests.map((request, i) => (
                    <article className="requestItem" key={i}>
                      <span className="avatar">
                        {request.email?.charAt(0).toUpperCase()}
                      </span>
                      <div className="requestBody">
                        <div className="requestMeta">
                          <a href={"mailto:" + request.email}>
                            <strong>{request.email}</strong>
                          </a>
                          <time dateTime={request.created_at}>
                            {new Date(request.created_at).toLocaleString(
                              undefined,
                              {
                                dateStyle: "medium",
                                timeStyle: "short",
                              },
                            )}
                          </time>
                        </div>
                        <p>{request.details}</p>
                      </div>
                    </article>
                  ))}
                </section>
              ) : (
                <div className="emptyProjects">
                  <Inbox size={20} />
                  <p>
                    No requests yet. Messages submitted through your chatbot’s
                    contact form will appear here.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
