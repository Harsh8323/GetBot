(() => {
  const script = document.currentScript;
  if (!script?.dataset.bot) return;
  const frame = document.createElement("iframe"),
    button = document.createElement("button");
  frame.title = "Business assistant";
  frame.src = new URL(
    "/widget?id=" + encodeURIComponent(script.dataset.bot),
    script.src,
  ).href;
  frame.style.cssText =
    "position:fixed;bottom:80px;right:16px;width:min(360px,92vw);height:min(490px,70vh);border:0;border-radius:16px;background:white;box-shadow:0 8px 48px #0003;z-index:2147483646";
  frame.hidden = true;
  button.textContent = "Chat";
  button.style.cssText =
    "position:fixed;bottom:18px;right:18px;border:0;border-radius:30px;padding:14px 22px;background:#173d30;color:white;font:bold 16px system-ui;cursor:pointer;z-index:2147483647";
  button.onclick = () => {
    frame.hidden = !frame.hidden;
    button.textContent = frame.hidden ? "Chat" : "Close";
  };
  document.body.append(frame, button);
})();
