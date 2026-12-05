import type { CSSProperties } from "react";

export type BotConfig = {
  name: string;
  greeting: string;
  instructions: string;
  knowledge: string;
  color: string;
  sources?: KnowledgeSource[];
  revision?: string;
};
export type KnowledgeSource = {
  id: string;
  url: string;
  text: string;
  updatedAt: string;
  kind: "website" | "text";
  passages: { text: string; vector?: number[] }[];
};
export type Bot = {
  id: string;
  url: string;
  draft: BotConfig;
  published: BotConfig | null;
};
export type VisitorRequest = {
  email: string;
  details: string;
  created_at: string;
};
export type Message = { role: "user" | "assistant"; text: string };
export type WidgetConfig = Pick<BotConfig, "name" | "greeting" | "color">;
export type CSSVars = CSSProperties & {
  [key: `--${string}`]: string | number | undefined;
};

export type ActionResult = {
  create: Bot;
  edit: Bot;
  settings: Bot;
  refreshKnowledge: Bot;
  addSource: Bot;
  refreshSource: Bot;
  removeSource: Bot;
  list: Bot[];
  preview: { text: string };
  chat: { text: string };
  publish: { ok: true; bot: Bot };
  widget: WidgetConfig;
  requests: VisitorRequest[];
  request: { ok: true };
};
