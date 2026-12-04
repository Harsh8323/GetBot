"use client";
import { useEffect, useState } from "react";
import { api, auth } from "../../lib/client";
import Chat from "../chat";

const focuses = [
  ["General assistant", ""],
  [
    "Customer support",
    "Answer support questions using facts from the website.",
  ],
  [
    "Product guide",
    "Help visitors compare products and find a suitable option.",
  ],
  ["Lead capture", "Guide interested visitors to submit a contact request."],
];
const fields = [
  ["name", "Assistant name", 100],
  ["greeting", "Welcome message", 1000],
  ["instructions", "Response instructions", 4000],
  ["knowledge", "Business knowledge", 16000],
];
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
function stateOf(bot) {
  if (!bot.published) return "Draft";
  return Object.keys({ ...bot.draft, ...bot.published }).some(
    (key) => bot.draft[key] !== bot.published[key],
  )
    ? "Unpublished changes"
    : "Published";
}
function sourceLabel(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export default function Studio() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(!auth);
  const [view, setView] = useState("library");
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [url, setUrl] = useState("");
  const [focus, setFocus] = useState("");
  const [content, setContent] = useState("");
  const [query, setQuery] = useState("");
  const [prompt, setPrompt] = useState("");
  const [settings, setSettings] = useState(null);
  const [email, setEmail] = useState("");
  const [tab, setTab] = useState("refine");
  const [mobile, setMobile] = useState(false);
  const [previewKey, resetPreview] = useState(0);
  const [requests, setRequests] = useState([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [origin, setOrigin] = useState("");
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
          if (active) setError(e.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }
    return () => {
      active = false;
    };
  }, [owner]);

  function navigate(next) {
    setError("");
    setNotice("");
    setView(next);
  }

  async function run(action, work) {
    if (busy) return;
    setBusy(action);
    setNotice("");
    setError("");
    try {
      await work();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }

  function save(item) {
    setBots((old) =>
      old.some((b) => b.id === item.id)
        ? old.map((b) => (b.id === item.id ? item : b))
        : [item, ...old],
    );
    setSettings(item.draft);
  }

  function openBot(item) {
    setSelected(item.id);
    setSettings(item.draft);
    setPrompt("");
    setTab("refine");
    setMobile(false);
    navigate("editor");
  }

  function create(event) {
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
    run("requests", async () => {
      setRequests(await api("requests", { id: bot.id }, token));
      navigate("requests");
    });
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href="/">
          <span className="mark" aria-hidden="true" />
          GetBot
        </a>
        <nav aria-label="Workspace">
          <button
            className={
              ["library", "editor", "requests"].includes(view)
                ? "nav active"
                : "nav"
            }
            disabled={Boolean(busy)}
            onClick={() => navigate("library")}
          >
            My chatbots
          </button>
          <button
            className={view === "new" ? "nav active" : "nav"}
            disabled={Boolean(busy)}
            onClick={() => navigate("new")}
          >
            <span aria-hidden="true">+</span> New chatbot
          </button>
        </nav>
        <button
          className="nav account"
          disabled={Boolean(busy)}
          onClick={() => navigate("account")}
        >
          {session ? "Account" : "Sign in"}
        </button>
      </aside>
      <main className="workspace">
        <div className="top">
          <span>Workspace</span>
          <span className="breadcrumbDivider">/</span>
          <strong>
            {view === "editor" && bot
              ? bot.draft.name
              : {
                  library: "My chatbots",
                  new: "New chatbot",
                  account: "Account",
                  requests: "Visitor requests",
                }[view]}
          </strong>
        </div>
        <article
          className={
            view === "editor"
              ? "workspaceBody workspaceEditor"
              : "workspaceBody"
          }
        >
          {error && (
            <p className="message error" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="message" role="status">
              {notice}
            </p>
          )}
          {view === "library" && (
            <>
              <header className="pageHeading">
                <div>
                  <h1>My chatbots</h1>
                  <p>Manage drafts and published assistants.</p>
                </div>
                <button className="primary" onClick={() => navigate("new")}>
                  New chatbot
                </button>
              </header>
              {!ready || loading ? (
                <p className="panel" role="status">
                  Loading your workspace…
                </p>
              ) : bots.length ? (
                <section className="panel library">
                  <input
                    type="search"
                    placeholder="Search by name or website"
                    aria-label="Search chatbots"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <div className="botList">
                    {matches.map((item) => (
                      <button
                        className="botRow"
                        key={item.id}
                        onClick={() => openBot(item)}
                      >
                        <span
                          className="botSwatch"
                          style={{ "--swatch": item.draft.color }}
                          aria-hidden="true"
                        >
                          <span className="mark" />
                        </span>
                        <span className="rowTitle">
                          <strong>{item.draft.name}</strong>
                          <small>{sourceLabel(item.url)}</small>
                        </span>
                        <span className="badge" data-state={stateOf(item)}>
                          {stateOf(item)}
                        </span>
                      </button>
                    ))}
                    {!matches.length && (
                      <p className="emptySearch">
                        No chatbots match that search.
                      </p>
                    )}
                  </div>
                </section>
              ) : (
                <section className="panel empty">
                  <span className="mark" aria-hidden="true" />
                  <h2>
                    {token
                      ? "Create your first chatbot"
                      : "Open your workspace"}
                  </h2>
                  <p>
                    {token
                      ? "Paste a public website URL to generate your first draft."
                      : "Sign in to see saved and published chatbots."}
                  </p>
                  <button
                    className="secondary"
                    onClick={() => navigate(token ? "new" : "account")}
                  >
                    {token ? "New chatbot" : "Sign in with email"}
                  </button>
                </section>
              )}
            </>
          )}

          {view === "new" && (
            <>
              <header className="pageHeading">
                <div>
                  <h1>New chatbot</h1>
                  <p>
                    Start with a public website. GetBot reads the page and
                    creates a draft.
                  </p>
                </div>
              </header>
              <form className="panel formPanel" onSubmit={create}>
                <label htmlFor="website">Website URL</label>
                <input
                  id="website"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://yourbusiness.com"
                  required
                  maxLength={2048}
                  inputMode="url"
                />
                <label htmlFor="focus">What should it help with?</label>
                <select
                  id="focus"
                  value={focus}
                  onChange={(e) => setFocus(e.target.value)}
                >
                  {focuses.map(([label, value]) => (
                    <option key={label} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <details className="sourceFallback">
                  <summary>Paste website content</summary>
                  <label htmlFor="sourceContent">
                    Business information to use in the draft
                  </label>
                  <textarea
                    id="sourceContent"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    maxLength={16000}
                    placeholder="Paste your About page, FAQs, or product details."
                  />
                </details>
                <button className="primary" disabled={!ready || Boolean(busy)}>
                  {busy === "create"
                    ? "Creating your draft…"
                    : "Generate chatbot"}
                </button>
              </form>
            </>
          )}

          {view === "account" && (
            <>
              <header className="pageHeading">
                <div>
                  <h1>{session ? "Your account" : "Sign in to GetBot"}</h1>
                  <p>
                    {session
                      ? session.user.email
                      : "We’ll email you a secure sign-in link."}
                  </p>
                </div>
              </header>
              {session ? (
                <section className="panel formPanel">
                  {url && (
                    <button className="primary" onClick={() => navigate("new")}>
                      Continue to chatbot setup
                    </button>
                  )}
                  <button
                    className="secondary"
                    disabled={Boolean(busy)}
                    onClick={() =>
                      run("signout", async () => {
                        const { error } = await auth.auth.signOut();
                        if (error) throw error;
                        navigate("library");
                      })
                    }
                  >
                    Sign out
                  </button>
                </section>
              ) : (
                <form
                  className="panel formPanel"
                  onSubmit={(e) => {
                    e.preventDefault();
                    run("signin", async () => {
                      if (!auth)
                        throw new Error(
                          "Sign-in is unavailable. Check your workspace configuration.",
                        );
                      const { error } = await auth.auth.signInWithOtp({
                        email: email.trim(),
                        options: { emailRedirectTo: location.origin },
                      });
                      if (error) throw error;
                      setNotice("Check your inbox for the sign-in link.");
                    });
                  }}
                >
                  <label htmlFor="email">Email address</label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@yourbusiness.com"
                  />
                  <button className="primary" disabled={Boolean(busy)}>
                    {busy ? "Sending…" : "Email sign-in link"}
                  </button>
                </form>
              )}
            </>
          )}

          {view === "editor" && bot && (
            <>
              <header className="pageHeading editorHeading">
                <div>
                  <h1>{bot.draft.name}</h1>
                  <p>
                    <a href={bot.url} target="_blank" rel="noreferrer">
                      {sourceLabel(bot.url)}
                    </a>{" "}
                    <span className="badge" data-state={stateOf(bot)}>
                      {stateOf(bot)}
                    </span>
                  </p>
                </div>
                <div className="actions">
                  <button
                    className="secondary"
                    disabled={Boolean(busy)}
                    onClick={showRequests}
                  >
                    Visitor requests
                  </button>
                  <button
                    className="primary"
                    disabled={Boolean(busy)}
                    onClick={() => setTab("install")}
                  >
                    {bot.published ? "Install & publish" : "Publish chatbot"}
                  </button>
                </div>
              </header>
              <div className="editor">
                <section className="panel editorControls">
                  <nav className="tabs" aria-label="Edit chatbot">
                    {[
                      ["refine", "Refine"],
                      ["settings", "Settings"],
                      ["install", "Install"],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        disabled={Boolean(busy)}
                        aria-pressed={tab === value}
                        onClick={() => setTab(value)}
                      >
                        {label}
                      </button>
                    ))}
                  </nav>
                  {tab === "refine" && (
                    <form
                      className="formPanel editorForm"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!prompt.trim()) return;
                        run("refine", async () => {
                          save(
                            await api("edit", { id: bot.id, prompt }, token),
                          );
                          setPrompt("");
                          setNotice(
                            "Draft updated. Try your changes in the preview.",
                          );
                        });
                      }}
                    >
                      <h2>Describe a change</h2>
                      <textarea
                        aria-label="Describe a change"
                        required
                        maxLength={3000}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Make the greeting warmer and keep answers brief…"
                      />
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
                      <button className="primary" disabled={Boolean(busy)}>
                        {busy === "refine"
                          ? "Updating draft…"
                          : "Apply to draft"}
                      </button>
                    </form>
                  )}
                  {tab === "settings" && settings && (
                    <form
                      className="formPanel editorForm"
                      onSubmit={(e) => {
                        e.preventDefault();
                        run("settings", async () => {
                          save(
                            await api(
                              "settings",
                              { id: bot.id, settings },
                              token,
                            ),
                          );
                          setNotice("Settings saved to the draft.");
                        });
                      }}
                    >
                      {fields.map(([key, label, limit]) => (
                        <div key={key}>
                          <label htmlFor={key}>{label}</label>
                          {key === "name" ? (
                            <input
                              id={key}
                              required
                              maxLength={limit}
                              value={settings[key] || ""}
                              onChange={(e) =>
                                setSettings({
                                  ...settings,
                                  [key]: e.target.value,
                                })
                              }
                            />
                          ) : (
                            <textarea
                              id={key}
                              required
                              maxLength={limit}
                              value={settings[key] || ""}
                              onChange={(e) =>
                                setSettings({
                                  ...settings,
                                  [key]: e.target.value,
                                })
                              }
                              rows={key === "knowledge" ? 5 : 2}
                            />
                          )}
                        </div>
                      ))}
                      <div>
                        <label htmlFor="accent">Chat accent</label>
                        <input
                          id="accent"
                          type="color"
                          value={settings.color || "#123ee0"}
                          onChange={(e) =>
                            setSettings({ ...settings, color: e.target.value })
                          }
                        />
                      </div>
                      <button className="primary" disabled={Boolean(busy)}>
                        {busy === "settings"
                          ? "Saving…"
                          : "Save draft settings"}
                      </button>
                    </form>
                  )}
                  {tab === "install" && (
                    <div className="formPanel editorForm">
                      <h2>Install on your website</h2>
                      <p>
                        {bot.published
                          ? "The snippet always loads your latest published version."
                          : "Publish this draft to get an embed snippet."}
                      </p>
                      <button
                        className="primary"
                        disabled={Boolean(busy) || stateOf(bot) === "Published"}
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
                          : bot.published
                            ? "Publish draft changes"
                            : "Publish chatbot"}
                      </button>
                      {snippet && (
                        <>
                          <label htmlFor="embedCode">
                            Paste this before your website’s closing body tag
                          </label>
                          <textarea
                            id="embedCode"
                            value={snippet}
                            readOnly
                            onFocus={(e) => e.currentTarget.select()}
                          />
                          <div className="actions">
                            <button
                              className="secondary"
                              onClick={() =>
                                run("copy", async () => {
                                  await navigator.clipboard.writeText(snippet);
                                  setNotice("Embed code copied.");
                                })
                              }
                            >
                              Copy embed code
                            </button>
                            <a
                              className="secondary control"
                              href={"/widget?id=" + bot.id}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Open live chat
                            </a>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </section>
                <section className="previewPanel">
                  <header className="previewBar">
                    <h2>Draft preview</h2>
                    <div className="actions">
                      <button
                        className="bare"
                        aria-pressed={mobile}
                        onClick={() => setMobile(!mobile)}
                      >
                        {mobile ? "Desktop width" : "Mobile width"}
                      </button>
                      <button
                        className="bare"
                        onClick={() => resetPreview((n) => n + 1)}
                      >
                        Reset chat
                      </button>
                    </div>
                  </header>
                  <div
                    className={
                      mobile ? "previewStage mobilePreview" : "previewStage"
                    }
                  >
                    <Chat
                      key={JSON.stringify(bot.draft) + previewKey}
                      id={bot.id}
                      config={bot.draft}
                      token={token}
                    />
                  </div>
                </section>
              </div>
            </>
          )}

          {view === "requests" && bot && (
            <>
              <header className="pageHeading">
                <div>
                  <h1>Visitor requests</h1>
                  <p>{bot.draft.name}</p>
                </div>
                <button
                  className="secondary"
                  onClick={() => navigate("editor")}
                >
                  Back to editor
                </button>
              </header>
              <section className="panel requestList">
                {requests.length ? (
                  requests.map((request, i) => (
                    <div className="requestItem" key={i}>
                      <div>
                        <strong>{request.email}</strong>
                        <time dateTime={request.created_at}>
                          {new Date(request.created_at).toLocaleString()}
                        </time>
                      </div>
                      <p>{request.details}</p>
                    </div>
                  ))
                ) : (
                  <p>
                    No requests yet. Messages submitted through your contact
                    form will appear here.
                  </p>
                )}
              </section>
            </>
          )}
        </article>
      </main>
    </div>
  );
}
