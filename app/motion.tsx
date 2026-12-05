"use client";
import type { CSSVars } from "../lib/types";
import { useEffect } from "react";

// Letter-by-letter heading entrance (80ms lead-in, 22ms per letter, .62s each).
export function TypeIn({
  text,
  delay = 80,
  step = 22,
}: {
  text: string;
  delay?: number;
  step?: number;
}) {
  let i = 0;
  return (
    <span
      className="typeIn"
      style={
        { "--type-delay": delay + "ms", "--type-step": step + "ms" } as CSSVars
      }
    >
      <span className="srOnly">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, w) => (
          <span key={w}>
            <span className="typeWord">
              {[...word].map((ch) => (
                <span key={i} style={{ "--i": i++ } as CSSVars}>
                  {ch}
                </span>
              ))}
            </span>
            {w < text.split(" ").length - 1 && " "}
          </span>
        ))}
      </span>
    </span>
  );
}

// Hand-drawn underline that draws itself in under a word.
export function Brush({ children }: { children: React.ReactNode }) {
  return (
    <span className="brushWord">
      {children}
      <svg viewBox="0 0 520 24" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" d="M6 15 C 90 6, 170 5, 260 10 S 430 17, 514 8" />
      </svg>
    </span>
  );
}

// Fade-and-rise sections into view once (10px, .7s, ease-out-quint).
export function useReveal() {
  useEffect(() => {
    document.documentElement.classList.add("js");
    const els = document.querySelectorAll("[data-reveal]:not([data-in])");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.setAttribute("data-in", ""));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
}
