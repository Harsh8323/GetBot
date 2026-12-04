(() => {
  const script = document.currentScript;
  if (!script?.dataset.bot) return;
  const frame = document.createElement("iframe"),
    button = document.createElement("button");
  frame.title = "Business assistant";
  frame.id = "getbot-chat-" + script.dataset.bot;
  frame.src = new URL(
    "/widget?id=" + encodeURIComponent(script.dataset.bot),
    script.src,
  ).href;
  frame.style.cssText =
    "position:fixed;bottom:80px;right:16px;width:min(360px,92vw);height:min(490px,70vh);border:0;border-radius:16px;background:#fff;box-shadow:0 8px 36px #0005;z-index:2147483646";
  frame.hidden = true;
  button.textContent = "Chat";
  button.style.cssText =
    "position:fixed;bottom:18px;right:18px;border:0;border-radius:12px;padding:14px 22px;background:#2443d5;color:white;font:600 15px system-ui;cursor:pointer;z-index:2147483647";
  button.type = "button";
  button.setAttribute("aria-controls", frame.id);
  button.setAttribute("aria-expanded", "false");
  button.onclick = () => {
    frame.hidden = !frame.hidden;
    button.textContent = frame.hidden ? "Chat" : "Close";
    button.setAttribute("aria-expanded", String(!frame.hidden));
  };
  document.body.append(frame, button);
})();
