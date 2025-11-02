export const qs = (s, r = document) => r.querySelector(s);
export const qsa = (s, r = document) => Array.from(r.querySelectorAll(s));

export const setTip = (el, label, pos) => {
  if (!el) return;
  el.setAttribute("data-tooltip", label);
  if (pos) el.setAttribute("data-tooltip-position", pos);
};