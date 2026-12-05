type Part = { text?: string; thought?: boolean };
type Candidate = {
  content?: { parts?: Part[] };
  urlContextMetadata?: { urlMetadata?: { urlRetrievalStatus: string }[] };
};

async function request(
  modelAction: string,
  payload: object,
  signal?: AbortSignal,
) {
  const key = process.env.GEMINI_API_KEY;
  if (!key)
    throw new Error("Configure the Gemini API key to enable generation.");
  const timeout = AbortSignal.timeout(90000);
  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" + modelAction,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      body: JSON.stringify(payload),
    },
  );
  if (!res.ok)
    throw new Error(
      res.status === 429
        ? "Gemini is at its usage limit. Try again later."
        : "Gemini could not complete this request. Check the API key and model.",
    );
  return res;
}

const model = () =>
  encodeURIComponent(process.env.GEMINI_MODEL || "gemini-3.5-flash-lite");
const payload = (prompt: string, system: string) => ({
  systemInstruction: { parts: [{ text: system }] },
  contents: [{ role: "user", parts: [{ text: prompt }] }],
});
const candidateText = (candidate?: Candidate) =>
  candidate?.content?.parts
    ?.filter((part) => !part.thought)
    .map((part) => part.text || "")
    .join("") || "";

export async function generate(
  prompt: string,
  system: string,
  website = false,
) {
  const res = await request(model() + ":generateContent", {
    ...payload(prompt, system),
    ...(website ? { tools: [{ url_context: {} }] } : {}),
  });
  const { candidates } = (await res.json()) as { candidates?: Candidate[] };
  const candidate = candidates?.[0];
  if (
    website &&
    !candidate?.urlContextMetadata?.urlMetadata?.some(
      (item) => item.urlRetrievalStatus === "URL_RETRIEVAL_STATUS_SUCCESS",
    )
  )
    throw new Error(
      "Gemini could not read this page. Paste website content below or try another public page.",
    );
  const result = candidateText(candidate).trim();
  if (!result)
    throw new Error("Gemini returned an empty response. Please retry.");
  return result;
}

export async function* streamAnswer(
  prompt: string,
  system: string,
  signal: AbortSignal,
) {
  const res = await request(
    model() + ":streamGenerateContent?alt=sse",
    payload(prompt, system),
    signal,
  );
  const reader = res.body?.getReader();
  if (!reader) throw new Error("Gemini did not return a response stream.");
  const decoder = new TextDecoder();
  let pending = "";
  function readEvent(event: string) {
    const data = event
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart())
      .join("\n");
    if (!data || data === "[DONE]") return "";
    const parsed = JSON.parse(data) as {
      candidates?: Candidate[];
      error?: object;
    };
    if (parsed.error) throw new Error("Gemini interrupted the response.");
    return candidateText(parsed.candidates?.[0]);
  }
  try {
    while (true) {
      const { done, value } = await reader.read();
      pending += decoder.decode(value, { stream: !done });
      const events = pending.split(/\r?\n\r?\n/);
      pending = events.pop() || "";
      for (const event of events) {
        const text = readEvent(event);
        if (text) yield text;
      }
      if (done) {
        const text = readEvent(pending);
        if (text) yield text;
        break;
      }
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

export async function embed(
  texts: string[],
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY",
) {
  const model = "gemini-embedding-001";
  const res = await request(model + ":batchEmbedContents", {
    requests: texts.map((text) => ({
      model: "models/" + model,
      content: { parts: [{ text }] },
      taskType,
      outputDimensionality: 256,
    })),
  });
  const { embeddings } = (await res.json()) as {
    embeddings?: { values: number[] }[];
  };
  if (
    !embeddings ||
    embeddings.length !== texts.length ||
    embeddings.some(
      (item) =>
        item.values?.length !== 256 || !item.values.every(Number.isFinite),
    )
  ) {
    throw new Error("Gemini returned invalid embeddings.");
  }
  return embeddings.map((item) => item.values);
}
