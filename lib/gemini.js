export async function generate(prompt, system, website) {
  if (!process.env.GEMINI_API_KEY)
    throw new Error("Configure the Gemini API key to enable generation.");
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(model) +
      ":generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      signal: AbortSignal.timeout(90000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        ...(website ? { tools: [{ url_context: {} }] } : {}),
      }),
    },
  );
  if (!res.ok)
    throw new Error(
      res.status === 429
        ? "Gemini is at its usage limit. Try again later."
        : "Gemini could not complete this request. Check the API key and model.",
    );
  const candidate = (await res.json()).candidates?.[0];
  if (
    website &&
    !candidate?.urlContextMetadata?.urlMetadata?.some(
      (m) => m.urlRetrievalStatus === "URL_RETRIEVAL_STATUS_SUCCESS",
    )
  )
    throw new Error(
      "Gemini could not read this page. Paste website content below or try another public page.",
    );
  const result = candidate?.content?.parts
    ?.filter((p) => !p.thought)
    .map((p) => p.text || "")
    .join("")
    .trim();
  if (!result)
    throw new Error("Gemini returned an empty response. Please retry.");
  return result;
}
