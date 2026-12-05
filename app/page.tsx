"use client";
import { useEffect, useState } from "react";
import Shader, { palettes } from "./shader";
import type { CSSVars } from "../lib/types";
import { Brush, TypeIn, useReveal } from "./motion";
import "./landing.css";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  Globe,
  Logo,
  Mail,
} from "./icons";

const examples = [
  [
    "Shipping",
    "When will my order arrive?",
    "Prints ship in 2–3 business days. Once your order is on its way, we’ll email you a tracking link.",
  ],
  [
    "Sizing",
    "Which print size works above a desk?",
    "A3 works well above most desks. For a smaller space, try A4 in a frame with a wide mat.",
  ],
  [
    "Custom orders",
    "Can I request a custom print?",
    "Yes. Use the contact form to tell the studio about the size and design you have in mind.",
  ],
];

// Illustrative bots for the gallery strip (names are fictional).
const gallery: [string, string, keyof typeof palettes, string][] = [
  ["Bluebird Café", "Are you open on Sundays?", "ember", "#e2572b"],
  ["Northwind Dental", "Do you take new patients?", "sea", "#1f7a74"],
  ["Halcyon Yoga", "Is there a beginners class?", "smoke", "#7b3f93"],
  ["Forma Prints", "Can I order a custom size?", "coral", "#c2412a"],
  ["Ridge Bikes", "How long is a full service?", "bloom", "#2f5fe0"],
  ["Maison Rive", "Do you deliver flowers today?", "dusk", "#6f5aa8"],
  ["Petal House", "What’s in the spring box?", "coral", "#d9573a"],
  ["Stillwater Spa", "Can I move my booking?", "sea", "#227a6e"],
];

const faqs = [
  [
    "Do I need to write a prompt?",
    "No. A public website URL is enough to generate your first draft. You can add a focus at setup and refine it later.",
  ],
  [
    "Can I review my changes before they go live?",
    "Yes. Use the draft preview, then publish when you’re ready. Your website keeps serving the last published version until then.",
  ],
  [
    "Do my visitors need to sign in?",
    "No. Visitors can open the chat widget and submit a contact request directly on your site.",
  ],
  [
    "Where do visitor requests go?",
    "Every contact request submitted through your chatbot shows up under Visitor requests in your workspace.",
  ],
];

function Prompt({ id, tone = "ember" }: { id: string; tone?: string }) {
  return (
    <form className="prompt" action="/studio">
      <label className="srOnly" htmlFor={id}>
        Website URL
      </label>
      <div className="promptRow">
        <Globe size={18} />
        <input
          id={id}
          name="website"
          inputMode="url"
          autoComplete="url"
          required
          maxLength={2048}
          placeholder="yourbusiness.com"
        />
        <button className={"btn " + tone}>
          <span className="sweep" aria-hidden="true" />
          Build my bot <ArrowRight size={15} />
        </button>
      </div>
    </form>
  );
}

function CircleArrow({
  href = "/studio",
  label,
}: {
  href?: string;
  label: string;
}) {
  return (
    <a className="circleArrow" href={href} aria-label={label}>
      <ArrowRight size={16} />
    </a>
  );
}

function GalleryTile(
  [name, ask, palette, color]: (typeof gallery)[number],
  i: number,
) {
  return (
    <div className="gTile" key={name + i}>
      <div className={"gArt p-" + palette}>
        <div className="gChat">
          <div className="gHead">
            <span style={{ background: color }}>{name[0]}</span>
            {name}
          </div>
          <p className="gAsk">{ask}</p>
          <p className="gReply" style={{ "--c": color } as CSSVars} />
        </div>
      </div>
      <div className="gCap">
        <span>{name}</span>
        <ArrowRight size={12} />
      </div>
    </div>
  );
}

export default function Landing() {
  const [sample, setSample] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  useReveal();

  useEffect(() => {
    const hash = new URLSearchParams(location.hash.slice(1));
    if (
      hash.has("access_token") ||
      hash.has("error") ||
      new URLSearchParams(location.search).has("code")
    ) {
      location.replace("/studio" + location.search + location.hash);
    }
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="landing dark">
      <header className={scrolled ? "topnav scrolled" : "topnav"}>
        <a className="brand" href="/">
          <Logo size={24} />
          GetBot
        </a>
        <nav aria-label="Main navigation">
          <a href="#example">Example</a>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="topnavActions">
          <a className="topnavLink" href="/studio">
            Log in
          </a>
          <a className="btn light sm" href="/studio">
            Get started <ArrowRight size={13} />
          </a>
        </div>
      </header>

      <main>
        {/* 1 · Hero: full viewport, centred */}
        <section className="hero">
          <Shader palette="ember" />
          <div className="heroShade" aria-hidden="true" />
          <div className="heroInner">
            <a className="glassPill" href="#how">
              <span className="seal">FREE</span>
              <span>
                No code. <strong>Preview before you publish.</strong>
              </span>
              <ArrowRight size={13} />
            </a>
            <h1>
              <span className="titleLine">
                Turn your{" "}
                <Brush>
                  <TypeIn text="website" />
                </Brush>
              </span>
              <span className="titleLine">
                <TypeIn text="into a chatbot." delay={260} />
              </span>
            </h1>
            <p className="heroSub">
              Paste a link. GetBot turns your site into an assistant that
              answers visitors, and you change it by describing what you want.
            </p>
            <Prompt id="heroUrl" />
            <a className="heroNote" href="#example">
              See a live example <ArrowDownRight size={13} />
            </a>
          </div>
          <span className="heroCorner">
            Works on any website · One script tag
          </span>
        </section>

        {/* 2 · Stats over smoke */}
        <section className="stats">
          <Shader palette="smoke" />
          <div className="statsFade" aria-hidden="true" />
          <div className="statsInner" data-reveal>
            <p className="eyebrowText">A little setup. A lot of answers.</p>
            <h2>All yours.</h2>
            <div className="statGrid">
              {[
                ["1", "link to start", "#example"],
                ["3", "steps to go live", "#how"],
                ["1", "line to install", "#how"],
              ].map(([n, label, href]) => (
                <div className="stat" key={label}>
                  <span className="statNum">{n}</span>
                  <a className="statPill" href={href}>
                    {label} <ArrowRight size={13} />
                  </a>
                </div>
              ))}
            </div>
            <div className="statsRule">
              <span />
              <a href="/studio">
                Built for small businesses <ArrowRight size={12} />
              </a>
            </div>
          </div>
        </section>

        {/* 3 · Two art cards with floating UI */}
        <section className="duo wrap" id="example" data-reveal>
          <div className="rowHead">
            <div>
              <p className="eyebrowText left">From your link to a live chat</p>
              <h2>A website. A working assistant.</h2>
            </div>
            <a className="textLink" href="#how">
              How it works <ArrowRight size={12} />
            </a>
          </div>
          <div className="duoGrid">
            <article>
              <div className="art">
                <Shader palette="coral" />
                <div className="floatCard draftCard">
                  <span className="fcIcon">
                    <Globe size={18} />
                  </span>
                  <div>
                    <strong>formaprints.studio</strong>
                    <small>Draft ready · greeting, tone &amp; knowledge</small>
                  </div>
                  <span className="fcAction">
                    <Check size={15} />
                  </span>
                </div>
              </div>
              <div className="artCap">
                <div>
                  <h3>Paste your website.</h3>
                  <p>GetBot reads the page and drafts the assistant for you.</p>
                </div>
                <CircleArrow label="Start with your website" />
              </div>
            </article>
            <article>
              <div className="art">
                <Shader palette="sea" />
                <div className="demoChat floating" aria-live="polite">
                  <div className="demoHead">
                    <span
                      className="chatAvatar"
                      style={{ "--bot": "#e2572b" } as CSSVars}
                    >
                      F
                    </span>
                    <div>
                      <strong>Forma Print Studio</strong>
                      <small>
                        <span className="liveDot" aria-hidden="true" /> Online
                      </small>
                    </div>
                  </div>
                  <div className="demoBody" key={sample}>
                    <p className="bubble user demoAsk">{examples[sample][1]}</p>
                    <p className="bubble assistant demoAnswer">
                      {examples[sample][2]}
                    </p>
                  </div>
                  <div
                    className="demoChips"
                    role="group"
                    aria-label="Try a sample question"
                  >
                    {examples.map(([label], i) => (
                      <button
                        type="button"
                        key={label}
                        aria-pressed={i === sample}
                        onClick={() => setSample(i)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="artCap">
                <div>
                  <h3>Watch it answer.</h3>
                  <p>
                    A real example built from a print shop’s site. Pick a
                    question.
                  </p>
                </div>
                <CircleArrow href="#how" label="See how it works" />
              </div>
            </article>
          </div>
        </section>

        {/* 4 · Drifting gallery */}
        <section className="marquee" aria-label="Example assistants">
          {[0, 1].map((row) => (
            <div className={"mRow r" + row} key={row} aria-hidden={row === 1}>
              <div className="mTrack">
                {[...gallery, ...gallery]
                  .slice(row * 3, row * 3 + 16)
                  .map((g, i) => GalleryTile(g, i))}
              </div>
            </div>
          ))}
        </section>

        {/* 5 · How it works: art cards with floating UI */}
        <section className="wrap how" id="how" data-reveal>
          <div className="rowHead">
            <div>
              <p className="eyebrowText left">How it works</p>
              <h2>Three steps. No code.</h2>
            </div>
            <a className="textLink" href="/studio">
              Open the studio <ArrowRight size={12} />
            </a>
          </div>
          <div className="trioGrid">
            <article>
              <div className="art tall">
                <Shader palette="ember" />
                <div className="floatCard urlCard">
                  <div className="ucRow">
                    <Globe size={16} />
                    <span className="ucUrl">yourbusiness.com</span>
                    <span className="fcAction">
                      <ArrowRight size={14} />
                    </span>
                  </div>
                  <div className="ucProgress">
                    <span />
                  </div>
                  <small>Reading your homepage, FAQ and contact page…</small>
                </div>
              </div>
              <div className="artCap">
                <div>
                  <span className="stepNo">01</span>
                  <h3>Paste your website.</h3>
                  <p>
                    GetBot reads the page and drafts a greeting, tone and
                    knowledge.
                  </p>
                </div>
                <CircleArrow label="Start with your website" />
              </div>
            </article>
            <article>
              <div className="art tall">
                <Shader palette="smoke" />
                <div className="floatCard askCard">
                  <p className="acText">
                    Keep answers short and warm
                    <span className="caret" />
                  </p>
                  <div className="acChips">
                    <span>Shorter answers</span>
                    <span className="on">Friendlier tone</span>
                    <span>Safer fallback</span>
                  </div>
                  <div className="acFoot">
                    <small>
                      <Check size={12} /> Draft updated
                    </small>
                    <span className="sendBtn sm">
                      <ArrowUp size={13} />
                    </span>
                  </div>
                </div>
              </div>
              <div className="artCap">
                <div>
                  <span className="stepNo">02</span>
                  <h3>Shape it in plain English.</h3>
                  <p>Describe a change, then test it in a live preview.</p>
                </div>
                <CircleArrow label="Try refining a bot" />
              </div>
            </article>
            <article>
              <div className="art tall">
                <Shader palette="bloom" />
                <div className="floatCard codeCard">
                  <div className="ccBar">
                    <span>HTML</span>
                    <span className="ccLive">
                      <i /> Live
                    </span>
                  </div>
                  <pre>
                    <span className="tk">&lt;script</span>{" "}
                    <span className="ta">defer</span>
                    {"\n  "}
                    <span className="ta">src</span>=
                    <span className="ts">"…/embed.js"</span>
                    {"\n  "}
                    <span className="ta">data-bot</span>=
                    <span className="ts">"your-bot"</span>
                    <span className="tk">&gt;</span>
                    {"\n"}
                    <span className="tk">&lt;/script&gt;</span>
                  </pre>
                </div>
              </div>
              <div className="artCap">
                <div>
                  <span className="stepNo">03</span>
                  <h3>Publish with one line.</h3>
                  <p>
                    Paste one script tag. Your draft stays private until you
                    publish.
                  </p>
                </div>
                <CircleArrow label="Publish your bot" />
              </div>
            </article>
          </div>
        </section>

        {/* 7 · FAQ, editorial */}
        <section className="wrap faq" id="faq" data-reveal>
          <p className="eyebrowText left caps ruleTop">Before you start</p>
          <div className="faqGrid">
            <h2 className="bigSerif">Questions.</h2>
            <div>
              <p className="lead">
                Everything you need to know to put an assistant on your site
                this afternoon.
              </p>
              <div className="faqList">
                {faqs.map(([q, a]) => (
                  <details key={q}>
                    <summary>
                      {q}
                      <ChevronDown size={18} />
                    </summary>
                    <p>{a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 8 · Blue bloom CTA */}
        <section className="bloom" data-reveal>
          <Shader palette="bloom" />
          <div className="bloomFade" aria-hidden="true" />
          <div className="bloomInner">
            <h2>
              Give your website <em>a voice.</em>
            </h2>
            <p>Start with a link. Preview everything before it goes live.</p>
            <Prompt id="ctaUrl" tone="blue" />
          </div>
        </section>
      </main>

      {/* 9 · Footer with wordmark */}
      <footer className="foot">
        <div className="footTop wrap">
          <div className="footBrand">
            <a className="brand" href="/">
              <Logo size={26} />
              GetBot
            </a>
            <p>Chatbots built from your website.</p>
            <a className="footMail" href="/studio">
              <Mail size={13} /> Start free in the studio
            </a>
          </div>
          <div className="footCols">
            <div>
              <h4>Product</h4>
              <a href="#example">Live example</a>
              <a href="#how">How it works</a>
              <a href="/studio">Studio</a>
            </div>
            <div>
              <h4>Get going</h4>
              <a href="/studio">Create a chatbot</a>
              <a href="/studio">Log in</a>
            </div>
            <div>
              <h4>Good to know</h4>
              <a href="#faq">FAQ</a>
              <a href="#faq">Draft &amp; publish</a>
            </div>
          </div>
        </div>
        <div className="wordmark wrap" aria-hidden="true">
          GetBot<span>.</span>
        </div>
        <div className="footBottom wrap">
          <span>Made for small businesses.</span>
          <a
            href="#top"
            onClick={(e) => (
              e.preventDefault(),
              scrollTo({ top: 0, behavior: "smooth" })
            )}
          >
            Back to top <ArrowUp size={12} />
          </a>
        </div>
      </footer>
    </div>
  );
}
