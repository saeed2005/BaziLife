/* Small helpers: DOM shortcut, ids, number/text formatting, toast. */
const uid = () => Math.random().toString(36).slice(2, 10);
function fmt(n) {
  return Math.floor(n).toLocaleString("en-US");
}
function esc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
}
function toast(msg, title = "اعلان بازی", icon = "✦") {
  let t = document.getElementById("toast");
  t.innerHTML = `<span class="toast-icon">${icon}</span><div><div class="toast-title">${title}</div><div class="toast-msg">${msg}</div></div>`;
  t.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => t.classList.remove("show"), 1000);
}
const ratio = (v) => `<bdi dir="ltr">${fmt(v.cur)}/${fmt(v.need)}XP</bdi>`,
  xpt = (n, pre = "") => `<bdi dir="ltr">${pre}${fmt(n)} XP</bdi>`,
  mf = (n) => String(+n.toFixed(2));
const $ = (id) => document.getElementById(id);
