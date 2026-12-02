"use client";
import { useEffect, useState } from "react";
import { api, auth } from "../lib/client";
import Chat from "./chat";
function Mark() {
  return (
    <span className="mark" aria-hidden="true">
      <i />
      <i />
    </span>
  );
}
const ideas = [
  [
    "↗",
    "Product guide",
    "Help visitors find the right product.",
    "Guide visitors through the products and help them compare relevant options.",
  ],
  [
    "✦",
    "Support assistant",
    "Answer common customer questions.",
    "Answer support questions from website facts and guide unresolved issues to contact.",
  ],
  [
    "✉",
    "Lead capture",
    "Turn conversations into enquiries.",
    "Encourage interested visitors to submit their email and request through Contact business.",
  ],
];
export default function Studio() {
  const [session, login] = useState(null),
    [view, go] = useState("Studio"),
    [bots, list] = useState([]),
    [bot, select] = useState(null),
    [url, site] = useState(""),
    [prompt, type] = useState(""),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [notice, note] = useState(""),
    [email, mail] = useState(""),
    [idea, pick] = useState(""),
    [requests, inbox] = useState([]),
    [snippet, embed] = useState("");
  const token = session?.access_token;
  useEffect(() => {
    if (!auth) return;
    const { data } = auth.auth.onAuthStateChange((_, s) => login(s));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    let active = true;
    list([]);
    select(null);
    if (token)
      api("list", {}, token)
        .then((x) => active && list(x))
        .catch((e) => active && fail(e.message));
    return () => {
      active = false;
    };
  }, [session?.user.id]);
  function nav(v) {
    go(v);
    fail("");
    note("");
    embed("");
  }
  async function run(fn) {
    wait(true);
    fail("");
    note("");
    try {
      await fn();
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  function save(b) {
    select(b);
    list((old) => [b, ...old.filter((x) => x.id !== b.id)]);
    nav("Editor");
  }
  async function generate(e) {
    e.preventDefault();
    if (!token) {
      nav("Sign in");
      return;
    }
    await run(async () => {
      let b = await api(
        "create",
        { url: /^https?:\/\//i.test(url) ? url : "https://" + url },
        token,
      );
      save(b);
      if (idea) {
        b = await api("edit", { id: b.id, prompt: idea }, token);
        save(b);
      }
    });
  }
  return (
    <div className="shell">
      <aside>
        <a className="brand" href="#" onClick={() => nav("Studio")}>
          <Mark />
          GetBot<span>studio</span>
        </a>
        <label>WORKSPACE</label>
        {[
          ["Studio", "✦"],
          ["My chatbots", "▤"],
        ].map(([v, icon]) => (
          <button
            key={v}
            className={(view === v ? "active " : "") + "nav"}
            onClick={() => nav(v)}
          >
            {icon}　{v}
          </button>
        ))}
        <button className="account" onClick={() => nav("Sign in")}>
          {session ? "Account" : "Sign in to workspace"}
        </button>
      </aside>
      <main className="workspace">
        <header className="top">
          <span>
            Workspace　/　<b>{view}</b>
          </span>
          <span className="provider">
            <i /> Gemini
          </span>
        </header>
        <article>
          {view === "Studio" && (
            <>
              <div className="hero">
                <div>
                  <div className="eyebrow">CHATBOT STUDIO</div>
                  <h1>
                    Your website,
                    <br />
                    in conversation<span>.</span>
                  </h1>
                  <p>Build a chatbot from your website, then make it yours.</p>
                </div>
                <div className="art" aria-hidden="true">
                  <div className="orbit" />
                  <div className="bubble">
                    <i />
                    <i />
                  </div>
                  <div className="mini">•••</div>
                  <em>✦</em>
                </div>
              </div>
              <form className="panel create" onSubmit={generate}>
                <h2>Create a chatbot</h2>
                <p>
                  Start with your business website. Gemini will read it and
                  build your first draft.
                </p>
                <label htmlFor="url">Website URL</label>
                <div className="url">
                  <input
                    id="url"
                    required
                    value={url}
                    onChange={(e) => site(e.target.value)}
                    placeholder="www.yourbusiness.com"
                  />
                  <button disabled={busy}>
                    {busy ? "Reading website…" : "Generate chatbot"}
                  </button>
                </div>
              </form>
              <h2 className="sectionTitle">
                Give your bot a focus <small>Optional</small>
              </h2>
              <div className="cards">
                {ideas.map(([icon, title, desc, p]) => (
                  <button
                    aria-pressed={idea === p}
                    className={"card " + (idea === p ? "chosen" : "")}
                    key={title}
                    onClick={() => pick(idea === p ? "" : p)}
                  >
                    <span>{icon}</span>
                    <strong>{title}</strong>
                    <p>{desc}</p>
                  </button>
                ))}
              </div>
            </>
          )}
          {view === "Sign in" && (
            <section className="panel">
              <h2>{session ? "Your account" : "Sign in to your workspace"}</h2>
              {session ? (
                <>
                  <p>{session.user.email}</p>
                  <button
                    onClick={() =>
                      run(async () => {
                        await auth.auth.signOut();
                        nav("Studio");
                      })
                    }
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    run(async () => {
                      if (!auth)
                        throw Error(
                          "Supabase is not configured yet. Add the project URL and publishable key to enable sign-in.",
                        );
                      const r = await auth.auth.signInWithOtp({
                        email,
                        options: { emailRedirectTo: location.origin },
                      });
                      if (r.error) throw r.error;
                      note("Check your email for your sign-in link.");
                    });
                  }}
                >
                  <p>
                    Receive a sign-in link to save and publish your chatbots.
                  </p>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => mail(e.target.value)}
                    placeholder="Email address"
                    aria-label="Email address"
                  />
                  <button disabled={busy}>Email sign-in link</button>
                </form>
              )}
            </section>
          )}
          {view === "My chatbots" && (
            <section className="panel">
              <h2>My chatbots</h2>
              {bots.map((b) => (
                <button key={b.id} className="row" onClick={() => save(b)}>
                  {b.draft.name}
                  <small>{b.published ? "Published" : "Draft"}</small>
                </button>
              ))}
              {!bots.length && (
                <p>
                  {token
                    ? "Your saved chatbots will appear here."
                    : "Sign in to open your saved chatbots."}
                </p>
              )}
              <button onClick={() => nav(token ? "Studio" : "Sign in")}>
                {token ? "Create chatbot" : "Sign in"}
              </button>
            </section>
          )}
          {view === "Editor" && bot && (
            <>
              <h1 className="title">{bot.draft.name}</h1>
              <p>{bot.url}</p>
              <div className="editor">
                <section className="panel">
                  <h2>Refine your bot</h2>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      run(async () => {
                        save(await api("edit", { id: bot.id, prompt }, token));
                        type("");
                        note("Draft updated.");
                      });
                    }}
                  >
                    <textarea
                      required
                      value={prompt}
                      onChange={(e) => type(e.target.value)}
                      placeholder="Make the greeting warmer…"
                      aria-label="Describe a change"
                    />
                    <button disabled={busy}>Apply change</button>
                  </form>
                  <hr />
                  <button
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        await api("publish", { id: bot.id }, token);
                        save({ ...bot, published: bot.draft });
                        embed(
                          '<script defer src="' +
                            location.origin +
                            '/embed.js" data-bot="' +
                            bot.id +
                            '"></script>',
                        );
                      })
                    }
                  >
                    Publish & get embed
                  </button>
                  {snippet && (
                    <>
                      <p>Paste this into your website.</p>
                      <textarea
                        readOnly
                        value={snippet}
                        aria-label="Embed code"
                      />
                    </>
                  )}
                  <button
                    className="link"
                    onClick={() =>
                      run(async () => {
                        inbox(await api("requests", { id: bot.id }, token));
                        nav("Visitor requests");
                      })
                    }
                  >
                    View visitor requests
                  </button>
                </section>
                <Chat
                  key={JSON.stringify(bot.draft)}
                  id={bot.id}
                  config={bot.draft}
                  token={token}
                />
              </div>
            </>
          )}
          {view === "Visitor requests" && (
            <section className="panel">
              <h2>Visitor requests</h2>
              {requests.length ? (
                requests.map((r, i) => (
                  <p key={i}>
                    <strong>{r.email}</strong>
                    <br />
                    {r.details}
                  </p>
                ))
              ) : (
                <p>No requests yet.</p>
              )}
              <button onClick={() => nav("Editor")}>Back to bot</button>
            </section>
          )}
          {error && (
            <p className="message" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="message" role="status">
              {notice}
            </p>
          )}
        </article>
      </main>
    </div>
  );
}
