/**
 * Dot Navigator Plugin — Frontend Entry (v2)
 *
 * Injects a row of dots at the top of the chat area. Each dot represents a
 * user message; clicking a dot scrolls the chat to that message.
 *
 * v2 changes:
 * - Dedup via `el.id` filter: only count [data-role="user"] elements that
 *   have a non-empty `id` (the outer bubble wrapper), to avoid double-count
 *   from any nested elements that also carry the attribute.
 * - Multi-row layout: max 20 dots per row; new rows created as needed.
 * - Each dot shows its message index on hover (e.g. "#3").
 */

// ── 1. Guard — must have host React ──────────────────────────────────
const host = (window as any).QwenPaw?.host;
if (!host?.React) {
  console.error("[dot-navigator] QwenPaw host React not available");
  throw new Error("React not available");
}
const React = host.React;

const pluginId = "dot-navigator-plugin";

// ── 2. Constants ─────────────────────────────────────────────────────
/** Maximum dots per row before wrapping to a new line. */
const DOTS_PER_ROW = 20;

// ── 3. Styles (injected once) ────────────────────────────────────────
const styleId = pluginId + "-style";
if (!document.getElementById(styleId)) {
  const el = document.createElement("style");
  el.id = styleId;
  el.textContent = `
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
`;
  document.head.appendChild(el);
}

// ── 4. Helpers ───────────────────────────────────────────────────────

/** Walk up from any element to find the scrollable ancestor (chat list). */
function findScrollContainer(from: Element): Element | null {
  let el: Element | null = from.parentElement;
  while (el) {
    const style = getComputedStyle(el);
    if (
      style.overflow === "auto" ||
      style.overflow === "scroll" ||
      style.overflowY === "auto" ||
      style.overflowY === "scroll"
    ) {
      if (el.scrollHeight > el.clientHeight) return el;
    }
    el = el.parentElement;
  }
  return null;
}

/**
 * Scan the DOM for user-message wrappers.
 *
 * The outer bubble component renders:
 *   <div data-role="user" id="{messageId}" ...>
 *
 * Some inner elements may ALSO carry `data-role="user"`, so we filter
 * for elements that have a non-empty `id` to count only the outer
 * wrapper once per message.
 */
function scanUserMessages(): Element[] {
  return Array.from(
    document.querySelectorAll('[data-role="user"]'),
  )
    .filter((el) => el.id !== "")
    .reverse(); // DOM 顺序是"新→旧"，翻转成"旧→新"以便圆点从左到右对应最早→最新
}

/** Throttled scroll-handler: find the user-message closest to viewport top. */
function createScrollHandler(
  elements: Element[],
  container: Element,
  setIdx: (i: number) => void,
): () => void {
  let ticking = false;
  return () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const { top: ct } = container.getBoundingClientRect();
      let best = -1;
      let bestDist = Infinity;
      for (let i = 0; i < elements.length; i++) {
        const rect = elements[i].getBoundingClientRect();
        const dist = Math.abs(rect.top - ct);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }
      setIdx(best);
    });
  };
}

// ── 5. React component ──────────────────────────────────────────────

const DotNavigator: React.FC = () => {
  const [elements, setElements] = React.useState<Element[]>([]);
  const [activeIdx, setActiveIdx] = React.useState<number>(-1);
  const containerRef = React.useRef<Element | null>(null);

  // ── scan & observe ──
  React.useEffect(() => {
    const doScan = () => {
      const all = scanUserMessages();
      setElements(all);

      // Cache scroll-container once found (will survive re-scans)
      if (all.length > 0 && !containerRef.current) {
        const sc = findScrollContainer(all[0]);
        containerRef.current = sc;
      }
    };

    doScan();

    const root = document.getElementById("root");
    if (!root) return;

    const obs = new MutationObserver(() => {
      cancelAnimationFrame((obs as any)._raf);
      (obs as any)._raf = requestAnimationFrame(doScan);
    });

    obs.observe(root, { childList: true, subtree: true, attributes: false });

    return () => {
      obs.disconnect();
      cancelAnimationFrame((obs as any)._raf);
    };
  }, []);

  // ── scroll listener ──
  React.useEffect(() => {
    const container = containerRef.current;
    if (!container || elements.length === 0) {
      setActiveIdx(-1);
      return;
    }

    const handler = createScrollHandler(elements, container, setActiveIdx);
    container.addEventListener("scroll", handler, { passive: true });
    handler(); // initial highlight

    return () => {
      container.removeEventListener("scroll", handler);
    };
  }, [elements]);

  // ── render (multi-row) ──
  if (elements.length === 0) {
    return React.createElement(
      "div",
      { className: "dot-nav-wrap" },
      React.createElement("span", { className: "dot-nav-empty" }, "\u22EF"),
    );
  }

  // Split into rows of DOTS_PER_ROW
  const rows: Element[][] = [];
  for (let i = 0; i < elements.length; i += DOTS_PER_ROW) {
    rows.push(elements.slice(i, i + DOTS_PER_ROW));
  }

  const rowsVNodes = rows.map((row, ri) => {
    const dots = row.map((el, di) => {
      const globalIdx = ri * DOTS_PER_ROW + di;
      const preview =
        el.textContent?.trim().slice(0, 40) || "#" + (globalIdx + 1);
      return React.createElement(
        "span",
        {
          key: globalIdx,
          className:
            "dot-nav-dot" + (globalIdx === activeIdx ? " active" : ""),
          onClick: () => {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
            setActiveIdx(globalIdx);
          },
          title: preview,
        },
        React.createElement(
          "span",
          { className: "dot-nav-label" },
          preview,
        ),
      );
    });

    return React.createElement("div", { className: "dot-nav-row", key: ri }, ...dots);
  });

  return React.createElement("div", { className: "dot-nav-wrap" }, ...rowsVNodes);
};

// ── 6. Register ─────────────────────────────────────────────────────

const QP = (window as any).QwenPaw;

QP.slot.fill(pluginId, "content.statusBar", () =>
  React.createElement(DotNavigator),
);
