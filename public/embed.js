(() => {
  const script = document.currentScript;
  if (!script?.dataset.bot) return;
  const frame = document.createElement("iframe"),
    button = document.createElement("button");
  const chatIcon =
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/></svg>';
  const closeIcon =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  frame.title = "Business assistant";
  frame.id = "getbot-chat-" + script.dataset.bot;
  frame.src = new URL(
    "/widget?id=" + encodeURIComponent(script.dataset.bot),
    script.src,
  ).href;
  frame.style.cssText =
    "position:fixed;bottom:92px;right:20px;width:min(380px,calc(100vw - 32px));height:min(600px,calc(100vh - 120px));border:0;border-radius:20px;background:#fff;box-shadow:0 0 0 1px rgba(12,12,14,.06),0 24px 64px -12px rgba(12,12,14,.28);z-index:2147483646;transform-origin:bottom right;transition:opacity .2s ease,transform .25s cubic-bezier(.2,.8,.2,1)";
  frame.hidden = true;
  button.innerHTML = chatIcon;
  button.style.cssText =
    "position:fixed;bottom:20px;right:20px;width:58px;height:58px;display:grid;place-items:center;border:0;border-radius:999px;background:#0c0c0e;color:#fff;cursor:pointer;z-index:2147483647;box-shadow:0 10px 30px -6px rgba(12,12,14,.45);transition:transform .2s cubic-bezier(.2,.8,.2,1)";
  button.type = "button";
  button.setAttribute("aria-label", "Open chat");
  button.setAttribute("aria-controls", frame.id);
  button.setAttribute("aria-expanded", "false");
  button.onmouseenter = () => (button.style.transform = "scale(1.05)");
  button.onmouseleave = () => (button.style.transform = "");
  button.onclick = () => {
    const opening = frame.hidden;
    if (opening) {
      frame.style.opacity = "0";
      frame.style.transform = "translateY(8px) scale(.97)";
      frame.hidden = false;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          frame.style.opacity = "1";
          frame.style.transform = "none";
        }),
      );
    } else frame.hidden = true;
    button.innerHTML = opening ? closeIcon : chatIcon;
    button.setAttribute("aria-label", opening ? "Close chat" : "Open chat");
    button.setAttribute("aria-expanded", String(opening));
  };
  document.body.append(frame, button);
})();
