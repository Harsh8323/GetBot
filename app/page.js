"use client";
import { useEffect, useState } from "react";

const examples = [
  [
    "Shipping",
    "When will my order arrive?",
    "Prints ship in 2–3 business days. Once your order is on its way, we’ll email you a tracking link.",
  ],
  [
    "Product help",
    "Which print size works above a desk?",
    "A3 works well above most desks. For a smaller space, try A4 in a frame with a wide mat.",
  ],
  [
    "Custom orders",
    "Can I request a custom print?",
    "Yes. Use the contact form to tell the studio about the size and design you have in mind.",
  ],
];

export default function Landing() {
  const [sample, setSample] = useState(0);
  useEffect(() => {
    const hash = new URLSearchParams(location.hash.slice(1));
    if (
      hash.has("access_token") ||
      hash.has("error") ||
      new URLSearchParams(location.search).has("code")
    ) {
      location.replace("/studio" + location.search + location.hash);
    }
  }, []);

  return (
    <main className="landing">
      <header className="siteHeader">
        <a className="brand" href="/">
          <span className="mark" aria-hidden="true" />
          GetBot
        </a>
        <nav aria-label="Main navigation">
          <a href="#example">Live example</a>
          <a href="#workflow">How it works</a>
        </nav>
        <a className="secondary control" href="/studio">
          Open studio
        </a>
      </header>

      <section className="intro">
        <h1>
          Turn your website into
          <br className="wideBreak" /> a helpful chatbot<span>.</span>
        </h1>
        <p>
          Start with a link. Test how your bot answers, tune its replies, and
          embed it on your site.
        </p>
        <form className="heroForm" action="/studio">
          <label className="srOnly" htmlFor="landingUrl">
            Website URL
          </label>
          <input
            id="landingUrl"
            name="website"
            inputMode="url"
            required
            maxLength={2048}
            placeholder="https://yourbusiness.com"
          />
          <button className="primary">Build a chatbot</button>
        </form>
      </section>

      <section
        className="demoScene"
        id="example"
        aria-label="Interactive chatbot example"
      >
        <div className="productWindow">
          <header className="productBar">
            <span className="mark" aria-hidden="true" />
            <strong>Forma Print Studio</strong>
            <span className="badge">Example bot</span>
          </header>
          <div className="productBody">
            <div className="exampleControls">
              <h2>Test this chatbot</h2>
              <p>Choose a question a customer might ask a print shop.</p>
              <div className="exampleOptions">
                {examples.map(([label], i) => (
                  <button
                    type="button"
                    key={label}
                    aria-pressed={i === sample}
                    onClick={() => setSample(i)}
                  >
                    {label}
                    <span aria-hidden="true">›</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="exampleChat" aria-live="polite">
              <header>
                <span className="exampleAvatar" aria-hidden="true">
                  F
                </span>
                <div>
                  <strong>Forma Print Studio</strong>
                  <small>Customer support</small>
                </div>
              </header>
              <div className="exampleMessages">
                <p className="ask">{examples[sample][1]}</p>
                <p className="answer">{examples[sample][2]}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="flow" id="workflow">
        <h2>From website to live chat</h2>
        <div className="steps">
          {[
            [
              "Add your website",
              "GetBot reads a public page and creates a draft with a greeting and business knowledge.",
            ],
            [
              "Make it yours",
              "Edit the details directly or describe changes in plain English. Try the result in the draft preview.",
            ],
            [
              "Publish and embed",
              "Copy the snippet into your website. Read visitor contact requests in your workspace.",
            ],
          ].map(([title, body]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="faq">
        <h2>Questions before you start</h2>
        <div>
          {[
            [
              "Do I need to write a prompt?",
              "A public website URL is enough to generate your first draft. You can add a focus at setup and refine it later.",
            ],
            [
              "Can I review my changes before they go live?",
              "Yes. Use the draft preview, then publish when you’re ready. Your website keeps serving the last published version until then.",
            ],
            [
              "Do my visitors need to sign in?",
              "Visitors can open the chat widget and submit a contact request directly on your site.",
            ],
          ].map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <footer className="siteHeader">
        <a className="brand" href="/">
          <span className="mark" aria-hidden="true" />
          GetBot
        </a>
        <a href="/studio">Open studio</a>
      </footer>
    </main>
  );
}
