let host;
function ensureHost() {
  if (!host) {
    host = document.createElement("div");
    host.className = "ui-toast-host";
    document.body.appendChild(host);
  }
  return host;
}
export function showToast(message, type = "success", timeout = 2500) {
  const h = ensureHost();
  const el = document.createElement("div");
  el.className = `ui-toast ${type}`;
  el.textContent = message;
  h.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(-6px)";
    setTimeout(() => el.remove(), 200);
  }, timeout);
}