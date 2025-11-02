let tip, current;
const hoverable = matchMedia?.("(hover: hover) and (pointer: fine)").matches;

function el() {
  if (tip) return tip;
  tip = document.createElement("div");
  tip.className = "ui-tooltip";
  tip.id = "ui-tooltip";
  tip.role = "tooltip";
  document.body.appendChild(tip);
  return tip;
}
function placementOf(target) {
  const p = target.getAttribute("data-tooltip-position");
  return ["top","bottom","left","right"].includes(p) ? p : "top";
}
function place(target, p) {
  const t = el();
  const r = target.getBoundingClientRect();
  const tr = t.getBoundingClientRect();
  const gap = 10;
  let top=0, left=0, place=p;

  const fitsTop = r.top >= tr.height + gap + 4;
  const fitsBottom = innerHeight - r.bottom >= tr.height + gap + 4;
  if (p === "top" && !fitsTop && fitsBottom) place = "bottom";
  if (p === "bottom" && !fitsBottom && fitsTop) place = "top";

  switch (place) {
    case "bottom": top = r.bottom + gap; left = r.left + r.width/2 - tr.width/2; break;
    case "left":   top = r.top + r.height/2 - tr.height/2; left = r.left - tr.width - gap; break;
    case "right":  top = r.top + r.height/2 - tr.height/2; left = r.right + gap; break;
    case "top":
    default:       top = r.top - tr.height - gap; left = r.left + r.width/2 - tr.width/2;
  }
  left = Math.max(8, Math.min(left, innerWidth - tr.width - 8));
  top = Math.max(8, Math.min(top, innerHeight - tr.height - 8));
  t.style.top = `${top}px`;
  t.style.left = `${left}px`;
  t.setAttribute("data-placement", place);
}
function show(target) {
  const label = target.getAttribute("data-tooltip");
  if (!label) return;
  const t = el();
  t.textContent = label;
  t.setAttribute("data-show", "true");
  t.style.top = "-9999px";
  t.style.left = "-9999px";
  requestAnimationFrame(() => place(target, placementOf(target)));
}
function hide(){ tip?.setAttribute("data-show","false"); }

function onEnter(e){ if(!hoverable) return; const t=e.target.closest("[data-tooltip]"); if(!t) return; current=t; show(t); }
function onLeave(e){ const t=e.target.closest("[data-tooltip]"); if(!t) return; if(current===t){ current=null; hide(); } }
function onFocusIn(e){ const t=e.target.closest("[data-tooltip]"); if(!t) return; current=t; show(t); }
function onFocusOut(e){ const t=e.target.closest("[data-tooltip]"); if(!t) return; if(current===t){ current=null; hide(); } }

export function initTooltips() {
    document.addEventListener("mouseover", onEnter, true);
    document.addEventListener("mouseout", onLeave, true);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", () => currentTarget && show(currentTarget));
  }