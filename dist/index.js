var h;
const p = (h = window.QwenPaw) == null ? void 0 : h.host;
if (!(p != null && p.React))
  throw console.error("[dot-navigator] QwenPaw host React not available"), new Error("React not available");
const o = p.React, x = "dot-navigator-plugin", m = 20, w = x + "-style";
if (!document.getElementById(w)) {
  const e = document.createElement("style");
  e.id = w, e.textContent = `
/* ── container ── */
.dot-nav-wrap {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 4px 16px;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(128,128,128,0.1);
}

/* ── row ── */
.dot-nav-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: nowrap;
}

/* ── dot ── */
.dot-nav-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #d0d0d0;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}
.dot-nav-dot:hover {
  background: #909090;
  transform: scale(1.3);
}
.dot-nav-dot.active {
  background: #1677ff;
  box-shadow: 0 0 0 2px rgba(22,119,255,0.25);
  transform: scale(1.15);
}
.dot-nav-dot.active:hover {
  background: #1677ff;
}

/* ── tooltip label (#N) ── */
.dot-nav-label {
  position: absolute;
  bottom: calc(100% + 4px);
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  font-size: 10px;
  background: rgba(0,0,0,0.75);
  color: #fff;
  padding: 1px 5px;
  border-radius: 3px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.15s;
  z-index: 999;
}
.dot-nav-dot:hover .dot-nav-label {
  opacity: 1;
}

/* ── empty state ── */
.dot-nav-empty {
  font-size: 11px;
  color: #bbb;
  user-select: none;
}

/* ── dark theme ── */
body.dark .dot-nav-wrap {
  border-bottom-color: rgba(255,255,255,0.08);
}
body.dark .dot-nav-dot {
  background: #555;
}
body.dark .dot-nav-dot:hover {
  background: #888;
}
body.dark .dot-nav-dot.active {
  background: #1677ff;
  box-shadow: 0 0 0 2px rgba(22,119,255,0.35);
}
body.dark .dot-nav-empty {
  color: #666;
}
`, document.head.appendChild(e);
}
function y(e) {
  let n = e.parentElement;
  for (; n; ) {
    const s = getComputedStyle(n);
    if ((s.overflow === "auto" || s.overflow === "scroll" || s.overflowY === "auto" || s.overflowY === "scroll") && n.scrollHeight > n.clientHeight)
      return n;
    n = n.parentElement;
  }
  return null;
}
function k() {
  return Array.from(
    document.querySelectorAll('[data-role="user"]')
  ).filter((e) => e.id !== "").reverse();
}
function E(e, n, s) {
  let l = !1;
  return () => {
    l || (l = !0, requestAnimationFrame(() => {
      l = !1;
      const { top: i } = n.getBoundingClientRect();
      let d = -1, u = 1 / 0;
      for (let t = 0; t < e.length; t++) {
        const a = e[t].getBoundingClientRect(), r = Math.abs(a.top - i);
        r < u && (u = r, d = t);
      }
      s(d);
    }));
  };
}
const R = () => {
  const [e, n] = o.useState([]), [s, l] = o.useState(-1), i = o.useRef(null);
  if (o.useEffect(() => {
    const t = () => {
      const c = k();
      if (n(c), c.length > 0 && !i.current) {
        const v = y(c[0]);
        i.current = v;
      }
    };
    t();
    const a = document.getElementById("root");
    if (!a) return;
    const r = new MutationObserver(() => {
      cancelAnimationFrame(r._raf), r._raf = requestAnimationFrame(t);
    });
    return r.observe(a, { childList: !0, subtree: !0, attributes: !1 }), () => {
      r.disconnect(), cancelAnimationFrame(r._raf);
    };
  }, []), o.useEffect(() => {
    const t = i.current;
    if (!t || e.length === 0) {
      l(-1);
      return;
    }
    const a = E(e, t, l);
    return t.addEventListener("scroll", a, { passive: !0 }), a(), () => {
      t.removeEventListener("scroll", a);
    };
  }, [e]), e.length === 0)
    return o.createElement(
      "div",
      { className: "dot-nav-wrap" },
      o.createElement("span", { className: "dot-nav-empty" }, "⋯")
    );
  const d = [];
  for (let t = 0; t < e.length; t += m)
    d.push(e.slice(t, t + m));
  const u = d.map((t, a) => {
    const r = t.map((c, v) => {
      var g;
      const f = a * m + v, b = ((g = c.textContent) == null ? void 0 : g.trim().slice(0, 40)) || "#" + (f + 1);
      return o.createElement(
        "span",
        {
          key: f,
          className: "dot-nav-dot" + (f === s ? " active" : ""),
          onClick: () => {
            c.scrollIntoView({ behavior: "smooth", block: "start" }), l(f);
          },
          title: b
        },
        o.createElement(
          "span",
          { className: "dot-nav-label" },
          b
        )
      );
    });
    return o.createElement("div", { className: "dot-nav-row", key: a }, ...r);
  });
  return o.createElement("div", { className: "dot-nav-wrap" }, ...u);
}, I = window.QwenPaw;
I.slot.fill(
  x,
  "content.statusBar",
  () => o.createElement(R)
);
