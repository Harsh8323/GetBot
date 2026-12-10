"use client";
import { useEffect, useState } from "react";
import type { WidgetConfig } from "../../lib/types";
import Chat from "../chat";
import { api } from "../../lib/client";
export default function Widget() {
  const [bot, set] = useState<{ id: string; config: WidgetConfig } | null>(
      null,
    ),
    [error, fail] = useState("");
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("id");
    if (!id) {
      fail("This chat link is missing its bot ID.");
      return;
    }
    api("widget", { id })
      .then((config) => set({ id, config }))
      .catch((e) => fail(e.message));
  }, []);
  return (
    <main className="widget">
      {bot ? (
        <Chat {...bot} />
      ) : (
        <div className="widgetStatus" role={error ? "alert" : "status"}>
          {!error && <span className="spinner" aria-hidden="true" />}
          <p>{error || "Opening chat…"}</p>
        </div>
      )}
    </main>
  );
}
