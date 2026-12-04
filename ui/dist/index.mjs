import { jsxs as d, jsx as o, Fragment as we } from "react/jsx-runtime";
import { useAppApi as At, useAppInfo as Gn } from "@kirocrew/app-sdk";
import { useState as W, useCallback as Ne, useEffect as Y, useRef as ye, useLayoutEffect as Fn, useMemo as ft } from "react";
import { Btn as Ae, Badge as Yt, MarkdownRenderer as St } from "@kirocrew/app-sdk/ui";
import { X as Jn, FolderGit2 as mn, FolderOpen as Yn, MessageSquare as yn, ChevronRight as $t, Plus as Un, FolderPlus as Qn, MoreHorizontal as Ut, ExternalLink as Qt, EyeOff as Xn, Trash2 as Xt, Map as Vn, PanelRight as Zn } from "lucide-react";
import { createPortal as eo } from "react-dom";
const to = "/apps/kipo/api";
class It extends Error {
  constructor(t, i, r) {
    super(i), this.name = "BackendError", this.status = t, this.code = r;
  }
}
async function ae(e, t = "GET", i) {
  let r;
  try {
    r = await fetch(`${to}${e}`, {
      method: t,
      credentials: "include",
      headers: i === void 0 ? void 0 : { "Content-Type": "application/json" },
      body: i === void 0 ? void 0 : JSON.stringify(i)
    });
  } catch {
    throw new It(0, "Couldn't reach the KiPo backend. Is the app running?", null);
  }
  const s = await r.text();
  let f;
  if (s.trim())
    try {
      f = JSON.parse(s);
    } catch {
      f = void 0;
    }
  if (!r.ok) {
    const p = f ?? {}, g = typeof p.error == "string" && p.error ? p.error : `The KiPo backend answered ${r.status}.`;
    throw new It(r.status, g, typeof p.code == "string" ? p.code : null);
  }
  return f;
}
const Oe = (e, t) => {
  const [i, r] = e.split("/");
  return `/initiatives/${encodeURIComponent(i)}/${encodeURIComponent(r)}/${t}`;
}, ge = {
  getConfig: () => ae("/config"),
  putConfig: (e) => ae("/config", "PUT", e),
  discoverRepos: () => ae("/repos/discover"),
  addRepo: (e) => ae("/repos", "POST", { path: e }),
  removeRepo: (e) => ae("/repos/remove", "POST", { slug: e }),
  browse: (e) => ae(e ? `/browse?path=${encodeURIComponent(e)}` : "/browse"),
  listInitiatives: () => ae("/initiatives"),
  startInitiative: (e) => ae("/initiatives", "POST", e),
  getInitiative: (e, t) => ae(Oe(e, t)),
  // Next along the path, or `to` a later column.
  advance: (e, t, i, r = null) => ae(`${Oe(e, t)}/advance`, "POST", { force: i, to: r }),
  // A column's session; `skill` makes its seed end with that skill's Run line.
  // `replace`: the thread's session is dead (stuck, closed, never started): a fresh slot.
  startSession: (e, t, i) => ae(`${Oe(e, t)}/session`, "POST", { skill: null, ticket: null, mode: null, ...i }),
  // The session's seed (or hand-over message) went out: it has started. Until
  // then KiPo counts a recorded session as not started, and the page retries it.
  sessionStarted: (e, t, i) => ae(`${Oe(e, t)}/sessions/started`, "POST", { key: i }),
  // The page closed these sessions (the close rule's closable ones): KiPo records them.
  sessionsClosed: (e, t, i) => ae(`${Oe(e, t)}/sessions/closed`, "POST", { keys: i }),
  // What Kiro Crew says of each open session (last message's time and author,
  // mid-turn or not), for the stall rule (backend/kipo/stalls.py).
  sessionsActivity: (e, t, i) => ae(`${Oe(e, t)}/sessions/activity`, "POST", { activity: i }),
  // The page woke a stalled session: KiPo records it in .kipo/<n>/wakes.json, once per stall.
  sessionsWoken: (e, t, i, r, s) => ae(`${Oe(e, t)}/sessions/woken`, "POST", { key: i, stall: r, why: s }),
  // The "Run /<skill>: …" line, to send into a session that already exists.
  skillMessage: (e, t, i) => ae(`${Oe(e, t)}/skill`, "POST", { skill: i }),
  listSessions: () => ae("/sessions"),
  tree: (e = !1) => ae(e ? "/tree?completed=1" : "/tree"),
  // A background session's recent transcript, when the dashboard never opened
  // it as a page (so the embedded chat would be empty).
  sessionTail: (e, t = 60) => ae(
    `/sessions/tail?slot=${encodeURIComponent(e)}&limit=${t}`
  ),
  // The green dot: on the sidebar or off. Nothing changes on GitHub.
  setOnSidebar: (e, t, i, r) => ae("/sidebar", "POST", { repo: e, number: t, kind: i, on: r }),
  // Off the sidebar and back; nothing changes on GitHub.
  hide: (e, t) => ae(`${Oe(e, t)}/hide`, "POST", {}),
  unhide: (e, t) => ae(`${Oe(e, t)}/unhide`, "POST", {}),
  removeInitiative: (e, t) => ae(`${Oe(e, t)}/remove`, "POST", {}),
  ticket: (e, t, i) => ae(`${Oe(e, t)}/tickets/${i}`),
  frontier: (e, t) => ae(`${Oe(e, t)}/frontier`),
  doc: (e, t, i) => ae(`${Oe(e, t)}/doc?href=${encodeURIComponent(i)}`)
};
function Ie(e) {
  return e instanceof Error ? e.message : String(e);
}
const yt = {
  intake: "Intake",
  shape: "Shape",
  grill: "Grill",
  plan: "Plan",
  build: "Build",
  review: "Review",
  done: "Done"
}, no = {
  intake: "A raw issue, request or refactor candidate nobody has shaped yet.",
  shape: "Open questions: a wayfinder map, a prototype, research, a questionnaire waiting on someone.",
  grill: "An interview in progress. It updates GLOSSARY.md and adds ADRs.",
  plan: "A spec and the tickets that hang off it, with their blocking links.",
  build: "Tickets being built, or a branch with commits.",
  review: "A PR is open: the agent reviews it, fixes what it finds and merges it.",
  done: "Merged. /retro turns what went wrong into checks, standards and agent instructions."
}, Et = {
  "setup-matt-pocock-skills": "Set up this repo for the skills: tracker, triage labels, docs layout. Once per repo.",
  "ask-matt": "Ask which skill or flow fits this situation.",
  triage: "Move a raw issue through triage to an agent-ready brief.",
  "improve-codebase-architecture": "Survey the codebase for deepening opportunities; picking one becomes an idea for Grill.",
  wayfinder: "Chart a map of decision tickets for an effort too big to see through, then work them one at a time.",
  "to-questionnaire": "Write a questionnaire for someone else who holds the answers.",
  handoff: "Write a portable handoff file, for a new directory, harness or person.",
  teach: "Learn a concept over several sessions, using this folder as the workspace.",
  "grill-with-docs": "Interview you about the idea, keeping GLOSSARY.md and ADRs up to date.",
  "grill-me": "The same interview, without writing anything to the repo.",
  "wait-what": "Re-explain the last message in plain words.",
  "to-spec": "Turn the conversation into a spec.",
  "to-tickets": "Split the spec into tracer-bullet tickets with blocking links.",
  implement: "Build one ticket, test-first, then review it.",
  "implement-spec": "Build every unblocked ticket in parallel on one integration branch, then one review.",
  retro: "Look back and turn lessons into checks, coding standards and agent instructions.",
  "writing-for-agents": "Write or edit skills, AGENTS.md and CLAUDE.md.",
  research: "Investigate a question against primary sources and leave a cited note.",
  prototype: "Throwaway code to answer one design question.",
  grilling: "The interview itself.",
  "domain-modeling": "Sharpen the domain language: GLOSSARY.md and ADRs.",
  "codebase-design": "Design the module shape: depth, seams, interfaces.",
  tdd: "Red, green, refactor, one slice at a time.",
  "diagnosing-bugs": "A tight feedback loop on a hard bug, then a fix with a regression test.",
  wizard: "A guided script for steps only you can do.",
  "code-review": "Review the diff against the coding standards and the spec.",
  pr: "Write the PR body: the change, evidence it works, and how reversible it is."
}, oo = ["intake", "decide", "deliver", "done"], io = { intake: "Intake", decide: "Decide", deliver: "Deliver", done: "Done" }, ro = {
  intake: ["intake"],
  decide: ["shape", "grill", "plan"],
  deliver: ["build", "review"],
  done: ["done"]
}, so = (e) => oo.find((t) => ro[t].includes(e)) ?? "intake", Wt = (e) => !e.answer && typeof e.title == "string" && e.title.trim() !== "", b = {
  body: 13,
  small: 12,
  tiny: 11,
  title: 15
}, gt = {
  background: "var(--bg)",
  color: "var(--text)",
  border: "1px solid var(--border)",
  borderRadius: 6,
  padding: "5px 8px",
  fontSize: b.body,
  width: "100%",
  minWidth: 0
}, G = { color: "var(--muted)" }, Re = { color: "var(--text-strong, var(--text))", fontWeight: 600 };
function _e({ children: e }) {
  return e ? /* @__PURE__ */ o(
    "div",
    {
      role: "alert",
      style: {
        background: "var(--danger-subtle)",
        color: "var(--danger-text)",
        borderRadius: 6,
        padding: "6px 10px",
        fontSize: b.body
      },
      children: e
    }
  ) : null;
}
function bn({ path: e }) {
  return /* @__PURE__ */ o(
    "code",
    {
      title: e,
      style: {
        background: "var(--bg-elevated)",
        color: "var(--text)",
        fontSize: b.tiny,
        borderRadius: 4,
        padding: "1px 5px",
        wordBreak: "break-all",
        fontFamily: "var(--font-mono, ui-monospace, monospace)"
      },
      children: e
    }
  );
}
function Vt({ children: e, onClick: t, disabled: i, primary: r, danger: s, title: f }) {
  const p = r ? "var(--accent)" : s ? "var(--danger-subtle)" : "var(--bg-elevated)", g = r ? "var(--accent-fg, #fff)" : s ? "var(--danger-text)" : "var(--text)";
  return /* @__PURE__ */ o(
    "button",
    {
      type: "button",
      onClick: t,
      disabled: i,
      title: f,
      style: {
        height: 28,
        padding: "0 12px",
        flexShrink: 0,
        alignSelf: "center",
        whiteSpace: "nowrap",
        fontSize: b.body,
        fontWeight: r ? 600 : 500,
        lineHeight: "28px",
        borderRadius: 6,
        border: r ? "1px solid transparent" : "1px solid var(--border)",
        background: p,
        color: g,
        cursor: i ? "default" : "pointer",
        opacity: i ? 0.5 : 1
      },
      children: e
    }
  );
}
function vt({ title: e, aside: t, children: i, defaultOpen: r = !0 }) {
  const [s, f] = W(r);
  return /* @__PURE__ */ d("section", { style: { borderTop: "1px solid var(--border)" }, children: [
    /* @__PURE__ */ d(
      "button",
      {
        type: "button",
        onClick: () => f((p) => !p),
        "aria-expanded": s,
        style: {
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "8px 12px",
          background: "transparent",
          color: "var(--text)",
          cursor: "pointer",
          fontSize: b.small
        },
        children: [
          /* @__PURE__ */ o("span", { "aria-hidden": !0, style: { ...G, width: 10, fontSize: 9 }, children: s ? "▾" : "▸" }),
          /* @__PURE__ */ o("span", { style: Re, children: e }),
          /* @__PURE__ */ o("span", { style: { flex: 1 } }),
          t != null && /* @__PURE__ */ o("span", { style: { ...G, fontSize: b.tiny }, children: t })
        ]
      }
    ),
    s && /* @__PURE__ */ o("div", { style: { padding: "0 12px 10px 28px", fontSize: b.body }, children: i })
  ] });
}
function Zt(e) {
  const t = Date.parse(e);
  if (Number.isNaN(t)) return "";
  const i = Math.max(0, Math.round((Date.now() - t) / 1e3));
  if (i < 60) return "just now";
  const r = Math.round(i / 60);
  if (r < 60) return `${r} min ago`;
  const s = Math.round(r / 60);
  if (s < 24) return `${s} h ago`;
  const f = Math.round(s / 24);
  return f < 30 ? `${f} d ago` : new Date(t).toLocaleDateString();
}
function Rt({ kind: e, map: t }) {
  if (e !== "map" && !t) return null;
  const i = e === "map";
  return /* @__PURE__ */ d(
    "span",
    {
      title: i ? `Wayfinder map #${t ?? ""}, shown as it stands` : `Runs on wayfinder map #${t}`,
      style: {
        flexShrink: 0,
        fontSize: 10,
        lineHeight: "15px",
        padding: "0 5px",
        borderRadius: 4,
        whiteSpace: "nowrap",
        fontVariantNumeric: "tabular-nums",
        border: `1px solid ${i ? "var(--accent)" : "var(--border)"}`,
        color: i ? "var(--accent)" : "var(--muted)"
      },
      children: [
        i ? "Map" : "map",
        t ? ` #${t}` : ""
      ]
    }
  );
}
function vn({ busy: e, onAdd: t, actionLabel: i = "Add" }) {
  var h;
  const [r, s] = W(null), [f, p] = W(""), g = Ne(async (l) => {
    p("");
    try {
      s(await ge.browse(l));
    } catch (a) {
      p(Ie(a));
    }
  }, []);
  return Y(() => {
    g();
  }, [g]), /* @__PURE__ */ d(
    "div",
    {
      className: "rounded-md p-3 mb-3",
      style: { background: "var(--bg-elevated)", color: "var(--text)", border: "1px solid var(--border)" },
      children: [
        /* @__PURE__ */ o(_e, { children: f }),
        r ? /* @__PURE__ */ d(we, { children: [
          /* @__PURE__ */ d("div", { className: "flex items-center gap-2 mb-2", children: [
            /* @__PURE__ */ o(Ae, { disabled: !r.parent, onClick: () => r.parent && g(r.parent), children: "Up" }),
            /* @__PURE__ */ o(bn, { path: r.path }),
            ((h = r.here) == null ? void 0 : h.slug) && /* @__PURE__ */ d(Ae, { primary: !0, disabled: e === r.path, onClick: () => t(r.path), children: [
              i,
              " this folder"
            ] })
          ] }),
          /* @__PURE__ */ d("ul", { className: "flex flex-col max-h-72 overflow-y-auto", children: [
            r.folders.map((l) => /* @__PURE__ */ d("li", { className: "flex items-center gap-2 py-1", children: [
              /* @__PURE__ */ o(
                "button",
                {
                  type: "button",
                  className: "text-sm text-left flex-1 truncate hover:underline",
                  style: { background: "transparent", color: "var(--text)" },
                  onClick: () => g(l.path),
                  children: l.name
                }
              ),
              l.repo && (l.slug ? /* @__PURE__ */ d(we, { children: [
                /* @__PURE__ */ o(Yt, { variant: "aim", children: l.slug }),
                /* @__PURE__ */ o(Ae, { primary: !0, disabled: e === l.path, onClick: () => t(l.path), children: i })
              ] }) : /* @__PURE__ */ o(Yt, { variant: "muted", children: "no GitHub remote" }))
            ] }, l.path)),
            r.folders.length === 0 && /* @__PURE__ */ o("li", { className: "text-sm text-muted", children: "No folders here." })
          ] })
        ] }) : /* @__PURE__ */ o("p", { className: "text-sm text-muted", children: "Opening your home folder…" })
      ]
    }
  );
}
function lo({ onAdded: e, onClose: t }) {
  const [i, r] = W(null), [s, f] = W(""), [p, g] = W(!1), [h, l] = W(null);
  Y(() => {
    let n = !0;
    return ge.tree().then((c) => {
      n && r(c.available);
    }).catch((c) => {
      n && (r([]), f(Ie(c)));
    }), () => {
      n = !1;
    };
  }, []), Y(() => {
    const n = (c) => {
      c.key === "Escape" && t();
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, [t]);
  const a = async (n) => {
    l(n), f("");
    try {
      await ge.addRepo(n), e(), t();
    } catch (c) {
      f(Ie(c));
    } finally {
      l(null);
    }
  };
  return /* @__PURE__ */ o(
    "div",
    {
      role: "presentation",
      onClick: t,
      style: {
        position: "fixed",
        inset: 0,
        zIndex: 50,
        background: "rgba(0,0,0,.55)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: "12vh"
      },
      children: /* @__PURE__ */ d(
        "div",
        {
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a repo",
          onClick: (n) => n.stopPropagation(),
          style: {
            width: "min(560px, calc(100vw - 48px))",
            maxHeight: "72vh",
            display: "flex",
            flexDirection: "column",
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            boxShadow: "0 16px 48px rgba(0,0,0,.5)"
          },
          children: [
            /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderBottom: "1px solid var(--border)" }, children: [
              /* @__PURE__ */ d("div", { style: { flex: 1, minWidth: 0 }, children: [
                /* @__PURE__ */ o("div", { style: { ...Re, fontSize: b.body }, children: "Add a repo" }),
                /* @__PURE__ */ o("div", { style: { ...G, fontSize: b.tiny, marginTop: 1 }, children: "It joins the sidebar with all its wayfinder maps and efforts under it. GitHub isn't changed." })
              ] }),
              /* @__PURE__ */ o(
                "button",
                {
                  type: "button",
                  onClick: t,
                  "aria-label": "Close",
                  style: { background: "transparent", color: "var(--muted)", cursor: "pointer", padding: 4, borderRadius: 6, display: "inline-flex" },
                  children: /* @__PURE__ */ o(Jn, { size: 15 })
                }
              )
            ] }),
            /* @__PURE__ */ d("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", padding: "10px 12px 14px" }, children: [
              /* @__PURE__ */ o(_e, { children: s }),
              i === null && /* @__PURE__ */ o("div", { style: { ...G, fontSize: b.small, padding: "6px 6px" }, children: "Looking for checkouts on this Mac…" }),
              i !== null && i.length > 0 && !p && /* @__PURE__ */ o("div", { style: { display: "flex", flexDirection: "column" }, children: i.slice(0, 12).map((n) => /* @__PURE__ */ d(
                "button",
                {
                  type: "button",
                  disabled: !!h,
                  onClick: () => void a(n.path),
                  title: n.path,
                  onMouseEnter: (c) => {
                    c.currentTarget.style.background = "var(--bg-hover, rgba(255,255,255,0.06))";
                  },
                  onMouseLeave: (c) => {
                    c.currentTarget.style.background = "transparent";
                  },
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "7px 8px",
                    borderRadius: 6,
                    background: "transparent",
                    color: "var(--text)",
                    cursor: h ? "default" : "pointer",
                    textAlign: "left"
                  },
                  children: [
                    /* @__PURE__ */ o(mn, { size: 14, style: { color: "var(--muted)", flexShrink: 0 } }),
                    /* @__PURE__ */ o("span", { style: { flex: 1, minWidth: 0, fontSize: b.small, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: h === n.path ? "Adding…" : n.slug }),
                    n.maps > 0 && /* @__PURE__ */ d("span", { style: { ...G, fontSize: b.tiny, flexShrink: 0 }, children: [
                      n.maps,
                      " open map",
                      n.maps === 1 ? "" : "s"
                    ] })
                  ]
                },
                n.path
              )) }),
              i !== null && i.length === 0 && !p && /* @__PURE__ */ o("div", { style: { ...G, fontSize: b.small, padding: "6px 6px" }, children: "No un-added checkouts found under your home folder. Browse for one:" }),
              p ? /* @__PURE__ */ o("div", { style: { marginTop: 6 }, children: /* @__PURE__ */ o(vn, { busy: h, onAdd: (n) => void a(n) }) }) : /* @__PURE__ */ d(
                "button",
                {
                  type: "button",
                  onClick: () => g(!0),
                  onMouseEnter: (n) => {
                    n.currentTarget.style.background = "var(--bg-hover, rgba(255,255,255,0.06))";
                  },
                  onMouseLeave: (n) => {
                    n.currentTarget.style.background = "transparent";
                  },
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "7px 8px",
                    borderRadius: 6,
                    marginTop: 4,
                    background: "transparent",
                    color: "var(--text)",
                    cursor: "pointer",
                    width: "100%",
                    textAlign: "left",
                    fontSize: b.small
                  },
                  children: [
                    /* @__PURE__ */ o(Yn, { size: 14, style: { color: "var(--muted)", flexShrink: 0 } }),
                    "Browse for a folder…"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ o("div", { style: { display: "flex", justifyContent: "flex-end", padding: "10px 16px", borderTop: "1px solid var(--border)" }, children: /* @__PURE__ */ o(Ae, { onClick: t, children: "Cancel" }) })
          ]
        }
      )
    }
  );
}
const wn = "kipo.layout.v1";
function en() {
  try {
    return JSON.parse(localStorage.getItem(wn) || "{}");
  } catch {
    return {};
  }
}
function kn(e, t, i, r) {
  const s = Ne((h) => Math.round(Math.min(r, Math.max(i, h))), [i, r]), [f, p] = W(() => {
    const h = en()[e];
    return s(typeof h == "number" ? h : t);
  });
  Y(() => {
    const h = en();
    h[e] = f;
    try {
      localStorage.setItem(wn, JSON.stringify(h));
    } catch {
    }
  }, [e, f]);
  const g = Ne((h) => {
    p((l) => s(typeof h == "function" ? h(l) : h));
  }, [s]);
  return [f, g];
}
function xn({ direction: e, onDrag: t, onReset: i, label: r }) {
  const s = ye(null), [f, p] = W(!1), [g, h] = W(!1), l = e === "vertical", a = (A) => l ? A.clientX : A.clientY;
  Y(() => {
    if (!f) return;
    const A = (E) => {
      if (s.current == null) return;
      const N = a(E), H = N - s.current;
      H && (s.current = N, t(H));
    }, K = () => {
      s.current = null, p(!1);
    };
    return window.addEventListener("pointermove", A), window.addEventListener("pointerup", K), window.addEventListener("pointercancel", K), () => {
      window.removeEventListener("pointermove", A), window.removeEventListener("pointerup", K), window.removeEventListener("pointercancel", K);
    };
  }, [f, t]);
  const n = (A) => {
    A.preventDefault(), s.current = a(A), p(!0);
  }, c = (A) => {
    const K = A.shiftKey ? 40 : 10, E = l ? "ArrowLeft" : "ArrowUp", N = l ? "ArrowRight" : "ArrowDown";
    A.key === E && (A.preventDefault(), t(-K)), A.key === N && (A.preventDefault(), t(K));
  }, I = f || g, B = l ? { width: 9, margin: "0 -4px", cursor: "col-resize", alignSelf: "stretch" } : { height: 9, margin: "-4px 0", cursor: "row-resize", width: "100%" };
  return /* @__PURE__ */ d(
    "div",
    {
      role: "separator",
      "aria-orientation": l ? "vertical" : "horizontal",
      "aria-label": r,
      tabIndex: 0,
      title: `${r}. Drag to resize, double-click to reset.`,
      onPointerDown: n,
      onPointerEnter: () => h(!0),
      onPointerLeave: () => h(!1),
      onDoubleClick: i,
      onKeyDown: c,
      style: { ...B, flexShrink: 0, position: "relative", zIndex: 2, touchAction: "none", display: "flex", justifyContent: "center", alignItems: "center" },
      children: [
        /* @__PURE__ */ o(
          "span",
          {
            "aria-hidden": !0,
            style: l ? { width: I ? 3 : 1, height: "100%", borderRadius: 2, background: I ? "var(--accent)" : "var(--border)", transition: "width .1s" } : { height: I ? 3 : 1, width: "100%", borderRadius: 2, background: I ? "var(--accent)" : "var(--border)", transition: "height .1s" }
          }
        ),
        /* @__PURE__ */ o("span", { "aria-hidden": !0, style: {
          position: "absolute",
          borderRadius: 3,
          background: I ? "var(--accent)" : "var(--border)",
          ...l ? { width: 5, height: 28, top: "calc(50% - 14px)" } : { height: 5, width: 28, left: "calc(50% - 14px)" }
        } }),
        f && /* @__PURE__ */ o("div", { style: { position: "fixed", inset: 0, zIndex: 9999, cursor: l ? "col-resize" : "row-resize" } })
      ]
    }
  );
}
function ao(e, t, i = 0.75) {
  const [r, s] = kn(e, 0, 0, 4e3), f = ye(null), p = Ne((h) => {
    const l = Math.round(window.innerHeight * i);
    s((a) => {
      var c;
      const n = a || ((c = f.current) == null ? void 0 : c.offsetHeight) || t;
      return Math.max(t, Math.min(l, n + h));
    });
  }, [t, i, s]), g = r ? { flex: `0 0 ${r}px`, minHeight: 0, overflowY: "auto" } : { flex: "0 1 auto", minHeight: 0, maxHeight: `${Math.round(i * 100)}%`, overflowY: "auto" };
  return { ref: f, style: g, onDrag: p, reset: () => s(0) };
}
const Mt = "kipo.cache.v3:";
try {
  for (let e = localStorage.length - 1; e >= 0; e--) {
    const t = localStorage.key(e);
    t && t.startsWith("kipo.cache.") && !t.startsWith(Mt) && localStorage.removeItem(t);
  }
} catch {
}
const mt = /* @__PURE__ */ new Map();
function st(e) {
  if (mt.has(e)) return mt.get(e);
  try {
    const t = localStorage.getItem(Mt + e);
    if (t == null) return null;
    const i = JSON.parse(t);
    return mt.set(e, i), i;
  } catch {
    return null;
  }
}
function lt(e, t) {
  mt.set(e, t);
  try {
    localStorage.setItem(Mt + e, JSON.stringify(t));
  } catch {
  }
}
const co = (e) => e.toLowerCase().replace(/[^a-z0-9]/g, "-"), uo = (e, t) => {
  const [i, ...r] = e.split("/");
  return co(`kipo-${i}-${r.join("/")}-${t}-`);
}, ut = (e, t, i) => {
  const r = uo(e, t);
  return typeof i == "string" && i.length > r.length && i.startsWith(r);
};
class Sn extends Error {
  constructor(t) {
    super(`${String(t)} isn't a KiPo session for this effort: left alone`);
  }
}
const po = "KiPo", tn = "kipo.sessionsFiled.v2", ho = (e) => {
  var i;
  const t = (e == null ? void 0 : e.id) ?? ((i = e == null ? void 0 : e.folder) == null ? void 0 : i.id);
  if (!t) throw new Error("the sidebar didn't return the new folder");
  return t;
};
async function $n(e, t, i, r) {
  const s = await e.get("/api/chat/folders"), f = s == null ? void 0 : s.find((p) => p.name === t && (p.parent_id || null) === i);
  return f ? f.id : ho(await e.post("/api/chat/folders", {
    name: t,
    ...i ? { parent_id: i } : {},
    ...r ? { icon: r } : {}
  }));
}
const fo = (e) => $n(e, po, null, "⚗️"), go = (e) => e.split("/").pop() || e;
async function In(e, t) {
  const i = await fo(e);
  try {
    return await $n(e, go(t), i);
  } catch {
    return i;
  }
}
async function mo(e) {
  if (localStorage.getItem(tn)) return;
  const { byRepo: t } = await ge.listSessions(), i = (t ?? []).filter(({ slot: s, repo: f, number: p }) => ut(f, p, s)), r = /* @__PURE__ */ new Map();
  for (const { repo: s } of i)
    r.has(s) || r.set(s, await In(e, s));
  await Promise.all(i.map(
    ({ slot: s, repo: f }) => e.patch(`/api/chat/slots/${encodeURIComponent(s)}/folder`, { folder_id: r.get(f) }).catch(() => {
    })
    // a session that was closed or deleted is simply skipped
  )), localStorage.setItem(tn, (/* @__PURE__ */ new Date()).toISOString());
}
const Rn = {
  position: "fixed",
  zIndex: 99999,
  background: "var(--bg-elevated, #2a2a2a)",
  border: "1px solid var(--border, rgba(255,255,255,0.15))",
  borderRadius: 6,
  boxShadow: "0 4px 12px var(--shadow, rgba(0,0,0,0.5))"
};
function Cn(e, t, i) {
  const r = ye(null), [s, f] = W({ x: e, y: t });
  return Fn(() => {
    const p = r.current;
    if (!p) return;
    const g = p.getBoundingClientRect();
    f({
      x: e + g.width > window.innerWidth ? Math.max(0, e - g.width) : e,
      y: t + g.height > window.innerHeight ? Math.max(0, t - g.height) : t
    });
  }, [e, t]), Y(() => {
    const p = (l) => {
      r.current && !r.current.contains(l.target) && i();
    }, g = (l) => {
      l.key === "Escape" && i();
    }, h = setTimeout(() => {
      window.addEventListener("mousedown", p, !0), window.addEventListener("keydown", g, !0), window.addEventListener("blur", i);
    }, 50);
    return () => {
      clearTimeout(h), window.removeEventListener("mousedown", p, !0), window.removeEventListener("keydown", g, !0), window.removeEventListener("blur", i);
    };
  }, [i]), { ref: r, pos: s };
}
function nn({ x: e, y: t, items: i, onClose: r }) {
  const { ref: s, pos: f } = Cn(e, t, r);
  return Y(() => {
    var p, g;
    (g = (p = s.current) == null ? void 0 : p.querySelector("[role=menuitem]")) == null || g.focus();
  }, [s]), /* @__PURE__ */ o("div", { ref: s, role: "menu", style: { ...Rn, left: f.x, top: f.y, padding: "4px 0", minWidth: 160 }, children: i.map((p, g) => {
    if ("separator" in p)
      return /* @__PURE__ */ o("div", { role: "separator", style: { height: 1, background: "var(--border, rgba(255,255,255,0.15))", margin: "2px 0" } }, `sep-${g}`);
    const h = p.icon, l = () => {
      r(), p.onSelect();
    };
    return /* @__PURE__ */ o(
      "div",
      {
        role: "menuitem",
        tabIndex: 0,
        onClick: (a) => {
          a.stopPropagation(), l();
        },
        onKeyDown: (a) => {
          (a.key === "Enter" || a.key === " ") && (a.preventDefault(), l());
        },
        onMouseEnter: (a) => {
          a.currentTarget.style.background = "rgba(255,255,255,0.1)";
        },
        onMouseLeave: (a) => {
          a.currentTarget.style.background = "transparent";
        },
        style: {
          padding: "6px 16px",
          fontSize: 12,
          cursor: "pointer",
          outline: "none",
          color: p.danger ? "var(--danger, #f38ba8)" : "var(--text, #e0e0e0)"
        },
        children: /* @__PURE__ */ d("span", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
          /* @__PURE__ */ o("span", { style: { width: 14, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, opacity: 0.85 }, children: h ? /* @__PURE__ */ o(h, { size: 13 }) : null }),
          p.label
        ] })
      },
      p.label
    );
  }) });
}
function wt({ x: e, y: t, title: i, children: r, action: s, onConfirm: f, onClose: p }) {
  const { ref: g, pos: h } = Cn(e, t, p);
  return /* @__PURE__ */ d(
    "div",
    {
      ref: g,
      role: "alertdialog",
      "aria-label": i,
      style: { ...Rn, left: h.x, top: h.y, padding: "12px 14px", width: 280 },
      children: [
        /* @__PURE__ */ o("div", { style: { fontSize: 13, fontWeight: 600, color: "var(--text, #e0e0e0)", lineHeight: 1.35 }, children: i }),
        r && /* @__PURE__ */ o("div", { style: { fontSize: 12, color: "var(--text-muted, #888)", marginTop: 6, lineHeight: 1.45 }, children: r }),
        /* @__PURE__ */ d("div", { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }, children: [
          /* @__PURE__ */ o(Ae, { onClick: p, children: "Cancel" }),
          /* @__PURE__ */ o(Ae, { danger: !0, onClick: () => {
            p(), f();
          }, children: s })
        ] })
      ]
    }
  );
}
const yo = {
  Gr: "Gr = Grilling: a decision ticket, settled by an interview with you (HITL)",
  Pr: "Pr = Prototype: a decision ticket, settled by building something throwaway to react to",
  Rs: "Rs = Research: a decision ticket, settled by an agent reading primary sources",
  Tk: "Tk = Task: a decision-side ticket of plain work on the wayfinder map",
  Bd: "Bd = Build: a spec ticket that ships code (Deliver)",
  Is: "Is = Issue: the source issue, or a plain follow-up filed on the map"
}, Ue = {
  you: "HITL = human in the loop: open, unblocked, and it needs a person",
  afk: "Agent (AFK = away from keyboard): open, unblocked, and an agent can take it on its own",
  building: "In progress: an agent is building it",
  review: "In review: its pull request is open",
  blocked: "Blocked: waiting on a ticket that is still open",
  done: "Done: closed",
  fog: "Fog: in scope but not yet specified — listed in the map's Not yet specified section, not a ticket yet"
}, bt = {
  HITL: Ue.you,
  AFK: Ue.afk,
  Agent: Ue.afk,
  PR: "PR = pull request on GitHub",
  Fog: Ue.fog,
  Decide: "Decide: the wayfinder map — decision tickets that settle what to build",
  Deliver: "Deliver: the spec tickets — the work that ships it",
  Origin: "Origin: the issue the effort started from",
  "hand-over": "Hand-over: the spec tickets were cut from the decided wayfinder map",
  spec: "Spec tickets: the build tickets cut from the spec, labelled kipo:<effort number>",
  kipo: "kipo:<n>: the label that ties a ticket to effort #<n>",
  map: "Wayfinder map: the issue that lists the effort’s decision tickets and its fog"
}, bo = (e) => [yo[e.code], Ue[e.state]].filter(Boolean).join(`
`);
function vo({ term: e, title: t, children: i }) {
  return /* @__PURE__ */ o(
    "abbr",
    {
      title: t ?? (e ? bt[e] : void 0),
      style: { textDecoration: "underline dotted", textDecorationColor: "color-mix(in srgb, currentColor 45%, transparent)", textUnderlineOffset: 2, cursor: "help" },
      children: i
    }
  );
}
const z = {
  done: { label: "done", color: "#3fae6a", text: "#7fd39a" },
  review: { label: "in review", color: "#a78bfa", text: "#a78bfa" },
  building: { label: "building", color: "#60a5fa", text: "#60a5fa" },
  you: { label: "HITL", color: "#f5b14c", text: "#f5b14c" },
  afk: { label: "agent", color: "#2dd4bf", text: "#2dd4bf" },
  blocked: { label: "blocked", color: "#c2615b", text: "#e08a85" },
  fog: { label: "fog", color: "transparent", text: "var(--muted)" }
};
function on({ tile: e, onClick: t, size: i = 34, open: r, status: s, bare: f, numberOnly: p, width: g }) {
  const h = z[e.state], l = e.state !== "blocked", a = e.state === "done", n = e.state === "blocked" && e.blockedBy.length ? `#${e.number} ${e.title}: waiting on ${e.blockedBy.map((I) => `#${I}`).join(", ")}` : `#${e.number} ${e.title}: ${h.label}`;
  return /* @__PURE__ */ d(
    "button",
    {
      type: "button",
      onClick: t,
      title: `${n}${s === "running" ? " · agent working" : s === "attention" ? " · needs you: a trust prompt or question" : s === "waiting" ? " · awaiting input" : ""}

${bo(e)}`,
      "aria-current": r ? "true" : void 0,
      style: {
        position: "relative",
        width: g ?? i,
        height: p ? i : i + 6,
        flexShrink: 0,
        borderRadius: 6,
        padding: 0,
        outline: r ? "2px solid var(--text-strong, #fff)" : void 0,
        outlineOffset: 2,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: t ? "pointer" : "default",
        fontWeight: p ? 700 : 800,
        fontSize: p ? 11 : 13,
        fontVariantNumeric: "tabular-nums",
        background: a ? "rgba(63,174,106,.22)" : l ? h.color : "transparent",
        color: a ? "#7fd39a" : l ? "#14121c" : "var(--muted)",
        border: l ? "1px solid transparent" : `1.5px solid ${h.color}`
      },
      children: [
        p ? e.number : /* @__PURE__ */ d(we, { children: [
          !f && /* @__PURE__ */ o("span", { style: { position: "absolute", top: 2, left: 4, fontSize: 8.5, fontWeight: 600, opacity: 0.85 }, children: e.number }),
          e.code
        ] }),
        s && // Inside the tile's top-right corner, in the tile's own text color so it
        // reads on every tile color: pulsing while the agent works or needs
        // you (trust prompt, question), steady when merely waiting.
        /* @__PURE__ */ o(
          "span",
          {
            className: s === "running" || s === "attention" ? "kipo-pulse" : void 0,
            style: {
              position: "absolute",
              top: p ? 2 : 4,
              right: p ? 2 : 4,
              width: p ? 5 : 6,
              height: p ? 5 : 6,
              borderRadius: 999,
              background: "currentColor"
            }
          }
        )
      ]
    }
  );
}
async function Ye(e, t, i, r, s) {
  if (!ut(t, i, r)) throw new Sn(r);
  await e.post("/api/chat?ws=1", { slot: r, message: s });
}
async function wo(e, t, i, r, s, f, p) {
  if (!ut(t, i, r)) throw new Sn(r);
  let g;
  try {
    g = await In(e, t);
  } catch {
    g = void 0;
  }
  const h = await e.post("/api/chat/slots", {
    name: r,
    title: f,
    ...g ? { folder_id: g } : {},
    // The app's own agent for this session (the conductor); the default agent otherwise.
    ...p ? { agent: p } : {}
  }), l = (h == null ? void 0 : h.key) || r;
  return await Ye(e, t, i, l, s), l;
}
const Tn = "kipo.closedSessions.v1", De = (e) => !!e && Ht().has(e);
function Ht() {
  try {
    return new Set(JSON.parse(localStorage.getItem(Tn) || "[]"));
  } catch {
    return /* @__PURE__ */ new Set();
  }
}
function Ct(e) {
  const t = Ht();
  t.add(e);
  try {
    localStorage.setItem(Tn, JSON.stringify([...t].slice(-500)));
  } catch {
  }
}
async function rn(e, t, i, r) {
  if (!ut(t, i, r)) return !0;
  try {
    await e.del(`/api/chat/slots/${encodeURIComponent(r)}`);
  } catch (s) {
    if (!/404|not.?found/i.test(String((s == null ? void 0 : s.message) ?? s))) return !1;
  }
  return Ct(r), !0;
}
async function sn(e, t, i, r, s) {
  const f = Ht(), p = [];
  for (const g of r)
    if (!(!g || g === s || !ut(t, i, g))) {
      if (f.has(g)) {
        p.push(g);
        continue;
      }
      try {
        const h = await e.get(`/api/chat/slots/${encodeURIComponent(g)}?limit=1`);
        if (h != null && h.running) continue;
        await e.del(`/api/chat/slots/${encodeURIComponent(g)}`), Ct(g), p.push(g);
      } catch (h) {
        /404|not.?found/i.test(String((h == null ? void 0 : h.message) ?? h)) && (Ct(g), p.push(g));
      }
    }
  return p;
}
const ko = [
  { id: "intake", label: "Intake", skill: "kipo-intake", matt: ["setup-matt-pocock-skills", "ask-matt", "triage", "improve-codebase-architecture"], what: "Set the repo up, triage the issue, pick a start" },
  { id: "shape", label: "Shape", skill: "kipo-shape", matt: ["wayfinder", "research", "prototype", "to-questionnaire"], any: ["handoff", "teach"], what: "Huge, foggy: chart the map, work its decision tickets" },
  { id: "grill", label: "Grill", skill: "kipo-grill", matt: ["grill-with-docs", "grill-me", "grilling", "domain-modeling"], any: ["wait-what"], what: "An idea: interview until it's sharp" },
  { id: "plan", label: "Plan", skill: "kipo-plan", matt: ["to-spec", "to-tickets", "codebase-design"], what: "Hand-over: spec, then tickets" },
  { id: "build", label: "Build", skill: "kipo-build", matt: ["implement", "implement-spec", "tdd", "diagnosing-bugs", "wizard"], what: "One ticket per session, test-first, open a PR" },
  { id: "review", label: "Review", skill: "kipo-review", matt: ["code-review", "pr"], what: "Review, then merge by Merge Danger" },
  { id: "done", label: "Done", skill: "kipo-done", matt: ["retro", "writing-for-agents"], what: "Retro the run, tidy the docs" }
], xo = (e) => e.state === "done" ? "done" : e.source ? "intake" : e.state === "review" ? "review" : e.type === "build" ? "build" : e.type === "grilling" ? "grill" : "shape", zn = "kipo.sentAnswers.v1", Tt = 2 * 60 * 60 * 1e3, So = () => {
  try {
    const e = JSON.parse(localStorage.getItem(zn) || "{}"), t = Date.now();
    return new Map(Object.entries(e).filter((i) => typeof i[1] == "number" && t - i[1] < Tt));
  } catch {
    return /* @__PURE__ */ new Map();
  }
}, dt = So(), Nt = () => {
  try {
    localStorage.setItem(zn, JSON.stringify(Object.fromEntries(dt)));
  } catch {
  }
}, $o = (e, t) => {
  dt.set(`${e}:${t}`, Date.now()), Nt();
}, Io = (e, t) => {
  dt.delete(`${e}:${t}`) && Nt();
}, Dt = (e, t) => {
  const i = dt.get(`${e}:${t}`);
  return i && Date.now() - i >= Tt && (dt.delete(`${e}:${t}`), Nt()), !!i && Date.now() - i < Tt;
};
function Ro(e) {
  const t = (a, n = 0) => a.you ? { color: z.you.color, active: !0 } : a.blocked ? { color: z.blocked.color, active: !0 } : a.building ? { color: z.building.color, active: !0 } : a.afk ? { color: z.afk.color, active: !0 } : a.review ? { color: z.review.color, active: !0 } : n ? { color: "var(--muted)", active: !0 } : a.done ? { color: z.done.color, active: !1 } : { color: null, active: !1 }, i = [
    { id: "intake", ...t(e.intake) },
    { id: "shape", ...t(e.shape, e.fog) },
    { id: "grill", ...t(e.grill) },
    {
      id: "plan",
      ...e.specCut ? { color: z.done.color, active: !1 } : e.handover ? { color: z.you.color, active: !0 } : { color: null, active: !1 }
    },
    { id: "build", ...t(e.build) },
    {
      id: "review",
      ...e.prs.open ? { color: z.review.color, active: !0 } : e.prs.merged ? { color: z.done.color, active: !1 } : { color: null, active: !1 }
    },
    {
      id: "done",
      ...e.landed ? e.retro ? { color: z.done.color, active: !1 } : { color: z.you.color, active: !0 } : { color: null, active: !1 }
    }
  ], r = { intake: "Intake", shape: "Shape", grill: "Grill", plan: "Plan", build: "Build", review: "Review", done: "Done" }, s = [...i].reverse().find((a) => a.active), f = s ? r[s.id] : e.total || e.prs.merged ? "Done" : "—", p = e.intake.you + e.shape.you + e.grill.you + e.build.you + (e.handover ? 1 : 0) + (e.landed && !e.retro ? 1 : 0), g = e.shape.building + e.grill.building + e.build.building + e.intake.building, h = e.shape.afk + e.grill.afk + e.build.afk + e.intake.afk, l = [
    e.doneTiles ? `${e.doneTiles}/${e.total} done` : "",
    p ? `${p} HITL` : "",
    g ? `${g} in agents` : "",
    h ? `${h} ready` : "",
    e.prs.open ? `${e.prs.open} PR${e.prs.open === 1 ? "" : "s"}` : "",
    e.fog ? `${e.fog} fog` : ""
  ].filter(Boolean);
  return { segs: i, front: f, bits: l.slice(0, 4).join(" · ") };
}
function Co({ glance: e }) {
  return /* @__PURE__ */ o("span", { style: { display: "flex", gap: 2, height: 5 }, "aria-hidden": !0, children: e.segs.map((t) => /* @__PURE__ */ o("span", { title: t.id, style: {
    flex: 1,
    borderRadius: 3,
    background: t.color ?? "transparent",
    border: t.color ? "1px solid transparent" : "1px solid var(--border)",
    opacity: t.color && !t.active ? 0.75 : 1
  } }, t.id)) });
}
const it = ["intake", "shape", "grill", "plan", "build", "review", "done"], To = { idea: "grill", small: "grill", huge: "shape", issue: "intake", bug: "build" }, zo = { idea: "an idea", small: "small", huge: "huge", issue: "an issue", bug: "a bug" }, ln = {
  intake: "source issues",
  shape: "map tickets",
  grill: "questions",
  plan: "spec → tickets",
  build: "tickets",
  review: "PRs",
  done: "merged · retro"
}, at = {
  intake: "Intake",
  shape: "Shape",
  grill: "Grill",
  plan: "Plan",
  build: "Build",
  review: "Review",
  done: "Done"
}, Ze = (e, t) => ({ n: e, color: z[t].color });
function Oo(e, t) {
  const i = [];
  return t > 0 && i.push(t === 1 ? "1 needs you now" : `${t} need you now`), e > 0 && i.push(e === 1 ? "1 question" : `${e} questions`), i.join(" · ") + (t > 0 ? "" : " waiting on you");
}
function Ao({ detail: e, statuses: t, activity: i, busy: r, autopilot: s, selectedKey: f, embedded: p, compact: g, onAutopilot: h, onOpenTile: l, onOpenConversation: a, onSelectConductor: n, onJumpQuestions: c, onHandover: I, onReview: B, onRetro: A, onClose: K }) {
  var He, Le, et, xe;
  const [E, N] = W(!1), H = (m, Q) => ((m == null ? void 0 : m.decisions) ?? []).filter((X) => Wt(X) && !(Q && Dt(Q, X.id))).length, ee = (m) => {
    var Q;
    return m ? H((Q = e.sessionStates) == null ? void 0 : Q[m], e.sessions[m]) : 0;
  }, re = H(((He = e.sessionStates) == null ? void 0 : He.conductor) ?? e.state, e.sessions.conductor), M = (m) => ({ label: m === 1 ? "1 question" : `${m} questions`, color: z.you.color }), D = e.frontier, x = (D == null ? void 0 : D.tiles) ?? [], O = (Le = D == null ? void 0 : D.fogItems) != null && Le.length ? D.fogItems : (D == null ? void 0 : D.fogLeft) ?? [], se = !((et = D == null ? void 0 : D.fogItems) != null && et.length) && !!((xe = D == null ? void 0 : D.fogLeft) != null && xe.length), de = new Map(it.map((m) => [m, []]));
  for (const m of x) de.get(xo(m)).push(m);
  const fe = (m) => m.source ? "intake" : m.type === "build" ? "build" : m.type === "grilling" ? "grill" : "shape", _ = new Map(it.map((m) => [m, []]));
  for (const m of x) _.get(fe(m)).push(m);
  const oe = To[e.start] ?? "grill", ne = it.indexOf(oe), y = _.get("build"), j = e.artifacts.find((m) => m.label === "Spec" || m.label.startsWith("Spec")), P = e.prs.filter((m) => m.state === "OPEN"), L = e.prs.filter((m) => m.state === "MERGED"), ie = x.filter((m) => m.state === "done").length, J = !!e.sessions.done, ue = (m) => {
    var Fe;
    const Q = m.state !== "done" ? ee(m.sessionKey) : 0, X = t[m.number], V = X === "attention" ? ((Fe = i == null ? void 0 : i[m.number]) == null ? void 0 : Fe.needs) ?? null : null, Qe = X === "running" || X === "attention", ze = X === "attention" || Q > 0 || m.state === "you";
    return {
      key: `t${m.number}`,
      number: m.number,
      title: m.title,
      tile: m,
      // What needs the human outranks the state: a recorded question, then a
      // trust prompt or an unrecorded ask straight from the session.
      chip: Q ? M(Q) : V === "approval" ? { label: "trust prompt", color: z.you.color } : V === "input" ? { label: "asking", color: z.you.color } : { label: z[m.state].label, color: m.state === "done" ? z.done.text : z[m.state].color, solid: m.state === "you" || m.state === "afk" },
      // A pulsing dot shows for a busy session (blue) or a ticket that needs
      // you (amber), so an idle HITL ticket still draws the eye.
      pulse: Qe || ze,
      attention: ze,
      // Only a busy row carries its live line; idle ones stay one line tall.
      live: Qe ? i == null ? void 0 : i[m.number] : void 0,
      questions: Q,
      selKeys: [`build-t${m.number}`, `shape-t${m.number}`, `review-t${m.number}`]
    };
  }, U = (m) => {
    const Q = (X) => m.filter((V) => V.state === X).length;
    return { done: Q("done"), you: Q("you"), afk: Q("afk"), building: Q("building"), review: Q("review"), blocked: Q("blocked") };
  }, ke = (m) => {
    const Q = ["you", "building", "afk", "review", "blocked", "done"];
    return [...m].sort((X, V) => Q.indexOf(X.state) - Q.indexOf(V.state) || X.number - V.number);
  }, Ee = {
    intake: "The intake conversation",
    shape: "Charting the map",
    grill: "The grill interview",
    plan: "Writing the spec",
    "build-spec": "Building every ready ticket",
    review: "Reviewing the PRs",
    done: "The retro"
  }, Se = (m) => {
    const Q = e.sessions[m];
    if (!Q || De(Q)) return [];
    const X = ee(m);
    return [{
      key: `conv-${m}`,
      title: Ee[m] ?? "Its conversation",
      chip: X ? M(X) : { label: "conversation", color: "var(--accent)" },
      onOpen: () => a(m),
      questions: X,
      selKeys: [m]
    }];
  }, Ce = it.map((m) => {
    const Q = _.get(m), X = Se(m === "build" ? "build-spec" : m);
    if (m === "plan") {
      if (y.length || j)
        return { id: m, state: "full", count: /* @__PURE__ */ d(we, { children: [
          /* @__PURE__ */ o("b", { style: Re, children: "1 spec" }),
          " → ",
          y.length || "?",
          " tickets"
        ] }), segments: [{ n: 1, color: z.done.color }], rows: X };
      if (D != null && D.handover)
        return {
          id: m,
          state: "live",
          count: /* @__PURE__ */ o("b", { style: { color: z.you.color }, children: "at the handover" }),
          segments: [{ n: 1, color: z.you.color }],
          rows: X,
          // Once the conversation exists, its row above is the way back in.
          action: X.length ? void 0 : { label: "Write the spec", onClick: I }
        };
      const he = x.filter(($e) => $e.lane === "decide" && $e.state !== "done").length;
      return { id: m, state: "queued", count: "", ghost: `/to-spec then /to-tickets, in the grill's conversation · waits on ${he || "the"} decision${he === 1 ? "" : "s"}${O.length ? ` and ${O.length} fog` : ""}`, segments: [], rows: X };
    }
    if (m === "review")
      return !P.length && !L.length && !X.length ? { id: m, state: "queued", count: "", ghost: "each PR reviewed, clean ones merged by Merge Danger", segments: [], rows: [] } : {
        id: m,
        state: P.length ? "live" : "full",
        count: /* @__PURE__ */ d(we, { children: [
          /* @__PURE__ */ d("b", { style: Re, children: [
            L.length,
            " merged"
          ] }),
          P.length ? /* @__PURE__ */ d(we, { children: [
            " · ",
            P.length,
            " waiting"
          ] }) : null
        ] }),
        segments: [{ n: L.length, color: z.done.color }, { n: P.length, color: z.review.color }],
        // A PR's row opens its ticket's review conversation; the PR itself is
        // linked from the right panel's ticket tab. GitHub only when KiPo
        // can't tell which ticket the PR belongs to.
        rows: [...X, ...P.map((he) => {
          const $e = he.tickets[0];
          return {
            key: `pr${he.number}`,
            number: he.number,
            title: he.title,
            chip: { label: "open", color: z.review.color },
            ...$e != null ? { onOpen: () => a(`review-t${$e}`), selKeys: [`review-t${$e}`] } : { url: he.url }
          };
        })],
        action: P.length && !X.length ? { label: "Review the PRs", onClick: B } : void 0
      };
    if (m === "done") {
      const he = !!(D != null && D.landed), $e = he && J && e.kind !== "map";
      return {
        id: m,
        state: ie ? he ? "live" : "full" : "queued",
        count: ie ? /* @__PURE__ */ d(we, { children: [
          /* @__PURE__ */ d("b", { style: Re, children: [
            ie,
            " of ",
            x.length
          ] }),
          " · ",
          J ? "retro ran" : "retro not yet"
        ] }) : "",
        ghost: ie ? void 0 : "closes when the retro runs",
        segments: [{ n: ie, color: z.done.color }, { n: Math.max(0, x.length - ie), color: "transparent" }],
        // Every done ticket is listed here (its home station only counts it).
        rows: [...X, ...x.filter((Je) => Je.state === "done").sort((Je, tt) => Je.number - tt.number).map(ue)],
        action: he && !J ? { label: "Run /retro", onClick: A } : $e ? E ? { label: "Close the effort and its issue?", onClick: () => {
          N(!1), K();
        }, confirm: () => N(!1) } : { label: "Close effort", onClick: () => N(!0) } : void 0
      };
    }
    if (!Q.length && !(m === "shape" && O.length) && !X.length)
      return it.indexOf(m) < ne ? { id: m, state: "skipped", count: `entered at ${at[oe]}`, segments: [], rows: [] } : m === "build" ? { id: m, state: "queued", count: "", ghost: "cut from the spec · done, in agents, ready, blocked", segments: [], rows: [] } : { id: m, state: "skipped", count: "nothing here", segments: [], rows: [] };
    const V = U(Q), Qe = V.you + V.afk + V.building + V.review + V.blocked > 0 || !Q.length && X.length > 0, ze = [];
    m === "grill" ? (V.done && ze.push(`${V.done} answered`), V.you && ze.push(`${V.you} waiting`)) : (V.done && ze.push(`${V.done} done`), V.you && ze.push(`${V.you} HITL`)), V.building && ze.push(`${V.building} in agents`), V.afk && ze.push(`${V.afk} ready`), V.review && ze.push(`${V.review} in review`), V.blocked && ze.push(`${V.blocked} blocked`);
    const Fe = [Ze(V.done, "done"), Ze(V.building, "building"), Ze(V.review, "review"), Ze(V.you, "you"), Ze(V.afk, "afk"), Ze(V.blocked, "blocked")];
    m === "shape" && O.length && Fe.push({ n: O.length, color: "transparent", dashed: !0 });
    const Xe = [...X, ...ke(Q.filter((he) => he.state !== "done")).map(ue)];
    return m === "shape" && O.forEach((he, $e) => Xe.push({
      key: `fog${$e}`,
      title: Wo(he),
      chip: se ? { label: "left unspecified", color: z.you.color } : { label: "fog", color: "var(--muted)" }
    })), {
      id: m,
      state: Qe ? "live" : "full",
      count: /* @__PURE__ */ d(we, { children: [
        ze.map((he, $e) => $e === 0 ? /* @__PURE__ */ o("b", { style: Re, children: he }, he) : /* @__PURE__ */ d("span", { children: [
          " · ",
          he
        ] }, he)),
        m === "shape" && O.length ? /* @__PURE__ */ d("span", { children: [
          " · ",
          O.length,
          " fog"
        ] }) : null
      ] }),
      segments: Fe,
      rows: Xe
    };
  }), T = (m) => m.state === "live", F = Ce.reduce((m, Q, X) => T(Q) ? X : m, -1), pe = F >= 0 ? Ce[F] : null, ce = U(x), k = x.length, te = [
    { n: ce.building, label: "in agents", color: z.building.color },
    { n: ce.review, label: "in review", color: z.review.color },
    { n: ce.you, label: "HITL", color: z.you.color },
    { n: ce.afk, label: "ready", color: z.afk.color },
    { n: ce.blocked, label: "blocked", color: z.blocked.color },
    { n: O.length, label: "fog", color: "var(--muted)" }
  ].filter((m) => m.n > 0), [me, ve] = W(() => new Set(pe ? [pe.id] : [])), be = (m) => ve((Q) => {
    const X = new Set(Q);
    return X.has(m) ? X.delete(m) : X.add(m), X;
  }), We = re + Ce.reduce((m, Q) => m + Q.rows.reduce((X, V) => X + (V.questions ?? 0), 0), 0), je = Object.values(i ?? {}).filter((m) => m && (m.needs === "approval" || m.needs === "input")).length, Ge = x.filter((m) => m.state === "you" && t[m.number] !== "attention" && !ee(m.sessionKey)).length, Me = f === "conductor", Pe = !!e.sessions.conductor && !De(e.sessions.conductor), Te = g ? 10 : 16;
  return /* @__PURE__ */ d("div", { style: { display: "flex", flexDirection: "column", minHeight: 0, ...p ? {} : { height: "100%" } }, children: [
    /* @__PURE__ */ d("div", { style: { padding: `10px ${Te}px 9px`, borderBottom: "1px solid var(--border)" }, children: [
      /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "baseline", gap: 8 }, children: [
        /* @__PURE__ */ d("span", { style: { ...G, fontSize: b.tiny, flex: 1 }, children: [
          "entered at ",
          at[oe],
          " (",
          zo[e.start] ?? e.start,
          ")"
        ] }),
        !p && /* @__PURE__ */ o("a", { href: e.url, target: "_blank", rel: "noreferrer", style: { color: "var(--accent)", fontSize: b.tiny, whiteSpace: "nowrap" }, children: "Open on GitHub" })
      ] }),
      /* @__PURE__ */ o("div", { style: { fontSize: b.small, marginTop: 5, display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "2px 10px" }, children: k > 0 ? /* @__PURE__ */ d(we, { children: [
        /* @__PURE__ */ d("span", { style: { whiteSpace: "nowrap" }, children: [
          /* @__PURE__ */ d("b", { style: { color: z.done.text }, children: [
            ce.done,
            " of ",
            k
          ] }),
          " ",
          /* @__PURE__ */ o("span", { style: G, children: "done" })
        ] }),
        te.map((m) => /* @__PURE__ */ d("span", { style: { whiteSpace: "nowrap" }, children: [
          /* @__PURE__ */ o("b", { style: { color: m.color }, children: m.n }),
          " ",
          /* @__PURE__ */ o("span", { style: G, children: m.label })
        ] }, m.label))
      ] }) : /* @__PURE__ */ o("span", { style: G, children: O.length ? `${O.length} in the fog, nothing cut yet` : "nothing cut yet" }) }),
      (We > 0 || je > 0 || Ge > 0) && // The pill only shows when something is waiting on the human, so it
      // pulses the moment it appears — the same amber attention cue the
      // session cards use, for questions, trust prompts/asks, and HITL.
      /* @__PURE__ */ d(
        "button",
        {
          type: "button",
          onClick: c,
          className: "kipo-pulse",
          title: je > 0 ? "A session is stopped on a trust prompt or an ask: open it to allow or answer" : Ge > 0 ? "A ticket is in HITL, waiting on you: open it to act" : "Jump to the next conversation with open questions; answer them on the right",
          style: {
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            marginTop: 6,
            padding: "2px 9px",
            borderRadius: 99,
            background: z.you.color,
            color: "#14121c",
            fontSize: b.tiny,
            fontWeight: 700,
            cursor: "pointer",
            border: 0
          },
          children: [
            Oo(We, je + Ge),
            " →"
          ]
        }
      ),
      /* @__PURE__ */ d(
        "button",
        {
          type: "button",
          "aria-pressed": s,
          onClick: () => h(!s),
          title: "When a ticket closes and frees the next Deliver ticket an agent can take, KiPo starts it. Runs while this effort is open in KiPo.",
          style: {
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "transparent",
            padding: 0,
            marginTop: 5,
            cursor: "pointer",
            fontSize: b.tiny,
            color: s ? z.afk.text : "var(--muted)"
          },
          children: [
            /* @__PURE__ */ o(
              "span",
              {
                "aria-hidden": !0,
                className: s ? "kipo-pulse" : void 0,
                style: { width: 7, height: 7, borderRadius: 999, background: s ? z.afk.color : "var(--muted)" }
              }
            ),
            "Autopilot ",
            s ? "on" : "off",
            ": freed agent tickets ",
            s ? "start on their own" : "wait for you"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ d("div", { style: p ? void 0 : { flex: 1, minHeight: 0, overflowY: "auto" }, children: [
      /* @__PURE__ */ o("div", { style: { padding: `9px ${Te}px`, borderBottom: "1px solid var(--border)" }, children: /* @__PURE__ */ d(
        "button",
        {
          type: "button",
          onClick: n,
          title: "The conductor runs this effort: it watches the frontier, dispatches conversations and asks you in one batch. This is where you talk.",
          style: {
            display: "flex",
            alignItems: "center",
            gap: 8,
            width: "100%",
            textAlign: "left",
            padding: "8px 12px",
            borderRadius: 8,
            cursor: "pointer",
            fontSize: b.small,
            fontWeight: 700,
            border: "1px solid var(--accent)",
            background: Me ? "var(--accent)" : "color-mix(in srgb, var(--accent) 12%, transparent)",
            color: Me ? "var(--accent-fg, #fff)" : "var(--accent)"
          },
          children: [
            /* @__PURE__ */ o(yn, { size: 14, "aria-hidden": !0, style: { flexShrink: 0 } }),
            /* @__PURE__ */ o("span", { style: { flex: 1 }, children: "Conductor" }),
            re > 0 ? /* @__PURE__ */ o("span", { className: "kipo-pulse", style: {
              fontSize: 9.5,
              fontWeight: 700,
              letterSpacing: ".03em",
              textTransform: "uppercase",
              padding: "1px 6px",
              borderRadius: 99,
              whiteSpace: "nowrap",
              border: `1px solid ${Me ? "var(--accent-fg, #fff)" : z.you.color}`,
              color: Me ? "var(--accent-fg, #fff)" : z.you.color
            }, children: re === 1 ? "1 question" : `${re} questions` }) : /* @__PURE__ */ o("span", { style: { fontSize: b.tiny, fontWeight: 400, opacity: 0.75 }, children: Pe ? "conversation" : "not started" })
          ]
        }
      ) }),
      Ce.map((m) => /* @__PURE__ */ o(
        Eo,
        {
          s: m,
          busy: r,
          open: me.has(m.id),
          selectedKey: f,
          compact: g,
          onToggle: () => be(m.id),
          onOpenTile: l
        },
        m.id
      )),
      /* @__PURE__ */ d("div", { style: { display: "flex", gap: 12, alignItems: "center", padding: `9px ${Te}px`, fontSize: b.tiny, color: "var(--muted)", flexWrap: "wrap" }, children: [
        /* @__PURE__ */ o(rt, { color: z.done.color, label: "done" }),
        /* @__PURE__ */ o(rt, { color: z.building.color, label: "in agents" }),
        /* @__PURE__ */ o(rt, { color: z.you.color, label: "HITL" }),
        /* @__PURE__ */ o(rt, { color: z.afk.color, label: "ready" }),
        /* @__PURE__ */ o(rt, { color: z.blocked.color, label: "blocked" })
      ] })
    ] })
  ] });
}
function rt({ color: e, label: t }) {
  return /* @__PURE__ */ d("span", { children: [
    /* @__PURE__ */ o("span", { style: { display: "inline-block", width: 9, height: 9, borderRadius: 3, background: e, marginRight: 4, verticalAlign: -1 } }),
    t
  ] });
}
function Eo({ s: e, open: t, busy: i, selectedKey: r, compact: s, onToggle: f, onOpenTile: p }) {
  const g = e.state === "skipped" || e.state === "queued", h = e.rows.length > 0 || !!e.action, l = ko.find((c) => c.id === e.id), a = e.segments.reduce((c, I) => c + I.n, 0), n = e.rows.reduce((c, I) => c + (I.questions ?? 0), 0);
  return /* @__PURE__ */ d("div", { style: {
    borderBottom: "1px solid var(--border)",
    background: t ? "var(--bg-elevated)" : void 0,
    borderLeft: t ? `2px solid ${z.you.color}` : "2px solid transparent"
  }, children: [
    /* @__PURE__ */ d(
      "button",
      {
        type: "button",
        onClick: h ? f : void 0,
        "aria-expanded": h ? t : void 0,
        title: l ? `${at[e.id]} · ${l.skill}
${l.what}` : void 0,
        style: {
          display: "block",
          width: "100%",
          textAlign: "left",
          padding: s ? "8px 10px 9px 6px" : "8px 16px 9px 10px",
          background: "transparent",
          color: "var(--text)",
          cursor: h ? "pointer" : "default",
          opacity: g ? 0.55 : 1
        },
        children: [
          /* @__PURE__ */ d("span", { style: { display: "flex", alignItems: "baseline", gap: 8 }, children: [
            /* @__PURE__ */ o($t, { size: 12, "aria-hidden": !0, style: {
              flexShrink: 0,
              alignSelf: "center",
              color: "var(--muted)",
              transform: t ? "rotate(90deg)" : void 0,
              transition: "transform .12s",
              visibility: h ? "visible" : "hidden"
            } }),
            /* @__PURE__ */ o(
              "span",
              {
                style: { width: s ? 48 : 56, flexShrink: 0, fontSize: b.small, fontWeight: 700, color: g ? "var(--muted)" : "var(--text-strong, var(--text))" },
                title: s ? ln[e.id] : void 0,
                children: at[e.id]
              }
            ),
            !s && /* @__PURE__ */ o("span", { style: { width: 92, flexShrink: 0, fontSize: 10, color: "var(--muted)" }, children: ln[e.id] }),
            /* @__PURE__ */ d("span", { style: { flex: 1, textAlign: "right", fontSize: b.small, minWidth: 0 }, children: [
              !t && n > 0 && /* @__PURE__ */ o("span", { className: "kipo-pulse", style: {
                fontSize: 9.5,
                fontWeight: 700,
                letterSpacing: ".03em",
                textTransform: "uppercase",
                padding: "1px 6px",
                borderRadius: 99,
                border: `1px solid ${z.you.color}`,
                color: z.you.color,
                whiteSpace: "nowrap",
                marginRight: 6
              }, children: n === 1 ? "1 question" : `${n} questions` }),
              !t && !n && e.rows.some((c) => c.attention) && /* @__PURE__ */ o(
                "span",
                {
                  className: "kipo-pulse",
                  title: "A session in here needs you: a trust prompt, an ask, or HITL",
                  style: { display: "inline-block", width: 7, height: 7, borderRadius: 999, background: z.you.color, marginRight: 6 }
                }
              ),
              e.count
            ] })
          ] }),
          a > 0 && /* @__PURE__ */ o("span", { style: { display: "flex", gap: 1, height: 6, borderRadius: 4, overflow: "hidden", marginTop: 6, background: "var(--bg)" }, children: e.segments.filter((c) => c.n > 0).map((c, I) => /* @__PURE__ */ o("span", { style: { flex: c.n, background: c.color, ...c.dashed ? { border: "1px dashed var(--muted)", borderRadius: 3 } : {} } }, I)) }),
          e.ghost && /* @__PURE__ */ o("span", { style: { display: "block", fontSize: b.tiny, color: "var(--muted)", marginTop: 3, lineHeight: 1.4 }, children: e.ghost })
        ]
      }
    ),
    t && h && /* @__PURE__ */ d("div", { style: { margin: s ? "0 10px 10px 8px" : "0 16px 10px 14px", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden", background: "var(--bg)" }, children: [
      e.action && /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderBottom: e.rows.length ? "1px solid var(--border)" : void 0 }, children: [
        /* @__PURE__ */ o("span", { style: { ...G, fontSize: b.tiny, flex: 1 }, children: e.action.confirm ? "" : `${at[e.id]}'s next step` }),
        /* @__PURE__ */ o(Vt, { primary: !0, disabled: i, onClick: e.action.onClick, children: e.action.label }),
        e.action.confirm && /* @__PURE__ */ o(Vt, { disabled: i, onClick: e.action.confirm, children: "Cancel" })
      ] }),
      e.rows.map((c) => {
        var K;
        const I = () => {
          c.onOpen ? c.onOpen() : c.tile ? p(c.tile) : c.url && window.open(c.url, "_blank", "noreferrer");
        }, B = !!c.onOpen || !!c.tile || !!c.url, A = !!r && !!((K = c.selKeys) != null && K.includes(r));
        return /* @__PURE__ */ d(
          "button",
          {
            type: "button",
            onClick: B ? I : void 0,
            disabled: !B,
            title: c.tile ? `#${c.number} ${c.title}
${Ue[c.tile.state]}
Click to open its session` : c.onOpen ? `${c.title}
Click to open this conversation` : c.title,
            style: {
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "6px 10px",
              borderTop: "1px solid var(--border)",
              color: "var(--text)",
              fontSize: b.small,
              background: A ? "var(--bg-elevated)" : "transparent",
              boxShadow: A ? "inset 2px 0 0 var(--accent)" : void 0,
              cursor: B ? "pointer" : "default"
            },
            onMouseEnter: (E) => {
              B && !A && (E.currentTarget.style.background = "var(--bg-hover, var(--bg-elevated))");
            },
            onMouseLeave: (E) => {
              E.currentTarget.style.background = A ? "var(--bg-elevated)" : "transparent";
            },
            children: [
              /* @__PURE__ */ d("span", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
                /* @__PURE__ */ o("span", { style: { ...G, fontSize: b.tiny, width: 42, flexShrink: 0, fontVariantNumeric: "tabular-nums", display: "inline-flex", alignItems: "center" }, children: c.number != null ? `#${c.number}` : c.onOpen ? /* @__PURE__ */ o(yn, { size: 11, "aria-hidden": !0 }) : "☁" }),
                /* @__PURE__ */ o("span", { style: { flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: c.title }),
                c.pulse && /* @__PURE__ */ o("span", { className: "kipo-pulse", style: {
                  width: 6,
                  height: 6,
                  borderRadius: 9,
                  background: c.attention ? z.you.color : z.building.color,
                  flexShrink: 0
                } }),
                /* @__PURE__ */ o(
                  "span",
                  {
                    className: c.attention ? "kipo-pulse" : void 0,
                    style: {
                      fontSize: 9.5,
                      fontWeight: 700,
                      letterSpacing: ".03em",
                      textTransform: "uppercase",
                      padding: "1px 6px",
                      borderRadius: 99,
                      flexShrink: 0,
                      whiteSpace: "nowrap",
                      color: c.chip.solid ? "#14121c" : c.chip.color,
                      background: c.chip.solid ? c.chip.color : "transparent",
                      border: c.chip.solid ? "1px solid transparent" : `1px solid ${c.chip.color}`
                    },
                    children: c.chip.label
                  }
                )
              ] }),
              c.live && /* @__PURE__ */ d(
                "span",
                {
                  title: c.live.line ?? void 0,
                  style: {
                    display: "block",
                    marginTop: 3,
                    paddingLeft: 50,
                    fontSize: b.tiny,
                    color: "var(--muted)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis"
                  },
                  children: [
                    /* @__PURE__ */ o("span", { style: { color: z.building.color }, children: Mo(c.live.at) }),
                    c.live.line ? /* @__PURE__ */ d(we, { children: [
                      " · ",
                      c.live.line
                    ] }) : null
                  ]
                }
              )
            ]
          },
          c.key
        );
      })
    ] })
  ] });
}
const Wo = (e) => e.replace(/\*\*|__|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
function Mo(e) {
  const t = e ? Date.parse(e) : NaN;
  if (Number.isNaN(t)) return "running";
  const i = Math.round((Date.now() - t) / 6e4);
  return i < 1 ? "just now" : i < 60 ? `${i}m` : `${Math.round(i / 60)}h`;
}
const On = "kipo.rail.repoOpen", Ho = () => {
  try {
    return JSON.parse(localStorage.getItem(On) || "{}");
  } catch {
    return {};
  }
};
function an() {
  return /* @__PURE__ */ o(
    "span",
    {
      className: "kipo-pulse",
      title: `${bt.HITL}: a session in here is stopped on a trust prompt or question`,
      style: { width: 7, height: 7, borderRadius: 999, background: "#f5b14c", flexShrink: 0 }
    }
  );
}
function No({ stage: e }) {
  return /* @__PURE__ */ o("span", { style: {
    flexShrink: 0,
    fontSize: 10,
    lineHeight: "15px",
    padding: "0 6px",
    borderRadius: 999,
    border: "1px solid var(--accent)",
    color: "var(--accent)",
    whiteSpace: "nowrap"
  }, children: io[e] });
}
function Do({ width: e, items: t, repos: i, error: r, notice: s, selected: f, attention: p, spineSlot: g, onNew: h, onAddRepo: l, onRemoveRepo: a, onRestore: n, onSelect: c, onHide: I, onRemove: B, onCollapse: A }) {
  const [K, E] = W(""), [N, H] = W(null), [ee, re] = W(!0);
  Y(() => {
    re(!0);
  }, [f]);
  const [M, D] = W(null), x = Ne(() => D(null), []), [O, se] = W(null), [de, fe] = W(Ho);
  Y(() => {
    localStorage.setItem(On, JSON.stringify(de));
  }, [de]);
  const _ = (y) => de[y] !== !1, oe = K.trim().toLowerCase(), ne = ft(() => {
    const y = /* @__PURE__ */ new Map();
    for (const P of t ?? []) {
      const L = y.get(P.repo) ?? [];
      L.push(P), y.set(P.repo, L);
    }
    const j = (i ?? []).map((P) => P.slug);
    for (const P of y.keys()) j.includes(P) || j.push(P);
    return j.map((P) => {
      const L = (i ?? []).find((U) => U.slug === P) ?? { slug: P, path: "", hidden: [] }, ie = y.get(P) ?? [], J = !oe || P.toLowerCase().includes(oe), ue = J ? ie : ie.filter((U) => U.title.toLowerCase().includes(oe));
      return { meta: L, rows: ue, show: !oe || J || ue.length > 0 };
    }).filter((P) => P.show);
  }, [t, i, oe]);
  return /* @__PURE__ */ d(
    "nav",
    {
      "aria-label": "Efforts",
      style: {
        width: e,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        background: "var(--bg)",
        color: "var(--text)"
      },
      children: [
        /* @__PURE__ */ d("div", { style: { padding: "12px 12px 8px", display: "flex", flexDirection: "column", gap: 8 }, children: [
          /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }, children: [
            /* @__PURE__ */ o(Ae, { primary: !0, onClick: h, children: /* @__PURE__ */ d("span", { style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
              /* @__PURE__ */ o(Un, { size: 14 }),
              "New effort"
            ] }) }),
            /* @__PURE__ */ o("span", { title: "Add a repo: it joins this sidebar with all its maps and efforts under it", children: /* @__PURE__ */ o(Ae, { onClick: l, children: /* @__PURE__ */ d("span", { style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
              /* @__PURE__ */ o(Qn, { size: 14 }),
              "Add repo"
            ] }) }) })
          ] }),
          /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 4 }, children: [
            /* @__PURE__ */ o(
              "input",
              {
                value: K,
                onChange: (y) => E(y.target.value),
                placeholder: "Filter efforts",
                "aria-label": "Filter efforts",
                style: { ...gt, fontSize: b.small, padding: "4px 8px", flex: 1, minWidth: 0 }
              }
            ),
            /* @__PURE__ */ o(
              "button",
              {
                type: "button",
                onClick: A,
                title: "Fold the effort list away",
                "aria-label": "Fold the effort list away",
                style: { background: "transparent", color: "var(--muted)", cursor: "pointer", padding: "2px 6px", borderRadius: 4, fontSize: 14, flexShrink: 0 },
                children: "«"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ d("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", padding: "0 6px 8px" }, children: [
          r && /* @__PURE__ */ o("div", { style: { color: "var(--danger-text)", fontSize: b.small, padding: "4px 6px" }, children: r }),
          !r && s && /* @__PURE__ */ o("div", { style: { color: "#f5b14c", fontSize: b.tiny, padding: "4px 6px", lineHeight: 1.4 }, children: s }),
          t === null && !r && /* @__PURE__ */ o("div", { style: { ...G, fontSize: b.small, padding: "4px 6px" }, children: "Loading…" }),
          t !== null && !ne.length && /* @__PURE__ */ o("div", { style: { ...G, fontSize: b.small, padding: "4px 6px" }, children: oe ? "Nothing matches." : "No repos yet. Add one; its maps and efforts show up under it." }),
          ne.map((y) => {
            const j = _(y.meta.slug) || !!oe, P = y.meta.slug.split("/").pop() ?? y.meta.slug;
            return /* @__PURE__ */ d("div", { style: { marginTop: 4 }, children: [
              /* @__PURE__ */ d(
                "div",
                {
                  onContextMenu: (L) => {
                    L.preventDefault(), se({ slug: y.meta.slug, x: L.clientX, y: L.clientY, confirm: !1 });
                  },
                  onPointerEnter: () => H(`repo:${y.meta.slug}`),
                  onPointerLeave: () => H((L) => L === `repo:${y.meta.slug}` ? null : L),
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    borderRadius: 6,
                    padding: "3px 4px",
                    background: N === `repo:${y.meta.slug}` ? "var(--bg-hover, rgba(255,255,255,0.05))" : "transparent"
                  },
                  children: [
                    /* @__PURE__ */ d(
                      "button",
                      {
                        type: "button",
                        onClick: () => fe((L) => ({ ...L, [y.meta.slug]: !j })),
                        "aria-expanded": j,
                        title: y.meta.path || y.meta.slug,
                        style: {
                          display: "flex",
                          alignItems: "center",
                          gap: 5,
                          flex: 1,
                          minWidth: 0,
                          background: "transparent",
                          color: "var(--text)",
                          cursor: "pointer",
                          padding: 0,
                          textAlign: "left"
                        },
                        children: [
                          /* @__PURE__ */ o($t, { size: 11, "aria-hidden": !0, style: {
                            flexShrink: 0,
                            color: "var(--muted)",
                            transition: "transform .12s",
                            transform: j ? "rotate(90deg)" : void 0
                          } }),
                          /* @__PURE__ */ o(mn, { size: 13, "aria-hidden": !0, style: { flexShrink: 0, color: "var(--muted)" } }),
                          /* @__PURE__ */ o("span", { style: { fontSize: b.small, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }, children: P }),
                          !j && (p ?? 0) > 0 && (f == null ? void 0 : f.startsWith(`${y.meta.slug}#`)) && /* @__PURE__ */ o(an, {}),
                          /* @__PURE__ */ o("span", { style: { ...G, fontSize: b.tiny, flexShrink: 0 }, children: y.rows.length || (j ? "" : "0") })
                        ]
                      }
                    ),
                    (N === `repo:${y.meta.slug}` || (O == null ? void 0 : O.slug) === y.meta.slug) && /* @__PURE__ */ o(
                      "button",
                      {
                        type: "button",
                        "aria-label": `More for ${y.meta.slug}`,
                        "aria-haspopup": "menu",
                        title: "More",
                        onClick: (L) => {
                          L.stopPropagation();
                          const ie = L.currentTarget.getBoundingClientRect();
                          se({ slug: y.meta.slug, x: ie.left, y: ie.bottom + 2, confirm: !1 });
                        },
                        style: {
                          width: 22,
                          height: 18,
                          borderRadius: 4,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "transparent",
                          color: "var(--muted)",
                          cursor: "pointer",
                          padding: 0,
                          flexShrink: 0
                        },
                        children: /* @__PURE__ */ o(Ut, { size: 13 })
                      }
                    )
                  ]
                }
              ),
              j && !y.rows.length && /* @__PURE__ */ o("div", { style: { ...G, fontSize: b.tiny, padding: "2px 6px 4px 24px" }, children: "No maps or efforts yet." }),
              j && y.rows.length > 0 && /* @__PURE__ */ o("div", { style: { marginTop: 2, display: "flex", flexDirection: "column", gap: 6 }, children: y.rows.map((L) => {
                const ie = `${L.repo}#${L.number}`, J = ie === f, ue = J && !!g && ee;
                return /* @__PURE__ */ d(
                  "div",
                  {
                    style: {
                      position: "relative",
                      borderRadius: 8,
                      overflow: "hidden",
                      background: "var(--bg)",
                      // The open map glows; the rest sit as quiet cards.
                      border: `1px solid ${J ? "var(--accent)" : "var(--border)"}`,
                      boxShadow: J ? "0 0 12px color-mix(in srgb, var(--accent) 35%, transparent)" : void 0
                    },
                    onContextMenu: (U) => {
                      U.preventDefault(), D({ key: ie, item: L, x: U.clientX, y: U.clientY, confirm: !1 });
                    },
                    onPointerEnter: () => H(ie),
                    onPointerLeave: () => H((U) => U === ie ? null : U),
                    children: [
                      /* @__PURE__ */ d(
                        "button",
                        {
                          type: "button",
                          onClick: () => {
                            J ? re((U) => !U) : c(L);
                          },
                          "aria-current": J ? "page" : void 0,
                          "aria-expanded": J && g ? ee : void 0,
                          title: J ? ee ? "Fold this effort's stations away" : "Show this effort's stations" : void 0,
                          style: {
                            display: "block",
                            width: "100%",
                            textAlign: "left",
                            padding: "6px 8px",
                            cursor: "pointer",
                            background: J ? "var(--bg-elevated)" : "transparent",
                            color: "var(--text)"
                          },
                          children: [
                            /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 4 }, children: [
                              /* @__PURE__ */ o($t, { size: 11, "aria-hidden": !0, style: {
                                flexShrink: 0,
                                color: "var(--muted)",
                                transition: "transform .12s",
                                transform: ue ? "rotate(90deg)" : void 0
                              } }),
                              /* @__PURE__ */ d("span", { style: { ...J ? Re : {}, flex: 1, minWidth: 0, fontSize: b.body, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: [
                                /* @__PURE__ */ d("span", { style: { ...G, fontWeight: 600, fontVariantNumeric: "tabular-nums" }, children: [
                                  "#",
                                  L.number
                                ] }),
                                " ",
                                L.title
                              ] }),
                              J && !ue && (p ?? 0) > 0 && /* @__PURE__ */ o(an, {})
                            ] }),
                            (() => {
                              var ke;
                              if (ue)
                                return /* @__PURE__ */ d("div", { style: { ...G, fontSize: b.tiny, marginTop: 4, display: "flex", alignItems: "center", gap: 6 }, children: [
                                  /* @__PURE__ */ o(Rt, { kind: L.kind, map: L.mapIssue }),
                                  /* @__PURE__ */ o("span", { style: { flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: L.repo.split("/").pop() }),
                                  /* @__PURE__ */ o("span", { style: { flexShrink: 0 }, children: Zt(L.updatedAt) })
                                ] });
                              const U = (ke = L.frontier) != null && ke.stations ? Ro(L.frontier.stations) : null;
                              return /* @__PURE__ */ d(we, { children: [
                                U && /* @__PURE__ */ o("div", { style: { marginTop: 6 }, children: /* @__PURE__ */ o(Co, { glance: U }) }),
                                /* @__PURE__ */ d("div", { style: { ...G, fontSize: b.tiny, marginTop: 4, display: "flex", alignItems: "center", gap: 6 }, children: [
                                  /* @__PURE__ */ o(Rt, { kind: L.kind, map: L.mapIssue }),
                                  !U && /* @__PURE__ */ o(No, { stage: L.stage ?? so(L.column) }),
                                  /* @__PURE__ */ o(
                                    "span",
                                    {
                                      title: U ? `${U.bits || U.front}

${bt.HITL}
${bt.Agent}` : void 0,
                                      style: { flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
                                      children: U ? U.bits || U.front : L.repo.split("/").pop()
                                    }
                                  ),
                                  /* @__PURE__ */ o("span", { style: { flexShrink: 0 }, children: Zt(L.updatedAt) })
                                ] })
                              ] });
                            })()
                          ]
                        }
                      ),
                      (N === ie || J || (M == null ? void 0 : M.key) === ie) && /* @__PURE__ */ o(
                        "button",
                        {
                          type: "button",
                          "aria-label": `More for ${L.title}`,
                          "aria-haspopup": "menu",
                          title: "More",
                          onClick: (U) => {
                            U.stopPropagation();
                            const ke = U.currentTarget.getBoundingClientRect();
                            D({ key: ie, item: L, x: ke.left, y: ke.bottom + 2, confirm: !1 });
                          },
                          onMouseEnter: (U) => {
                            U.currentTarget.style.background = "rgba(255,255,255,0.1)";
                          },
                          onMouseLeave: (U) => {
                            U.currentTarget.style.background = "transparent";
                          },
                          style: {
                            position: "absolute",
                            top: 5,
                            right: 5,
                            width: 22,
                            height: 20,
                            borderRadius: 4,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background: "transparent",
                            color: "var(--text-muted, var(--muted))",
                            cursor: "pointer",
                            padding: 0
                          },
                          children: /* @__PURE__ */ o(Ut, { size: 14 })
                        }
                      ),
                      ue && /* @__PURE__ */ o("div", { ref: g, style: { borderTop: "1px solid var(--border)" } })
                    ]
                  },
                  ie
                );
              }) }),
              j && y.meta.hidden.length > 0 && /* @__PURE__ */ d(
                "button",
                {
                  type: "button",
                  onClick: () => n(y.meta.slug, y.meta.hidden),
                  title: `Removed from the sidebar: #${y.meta.hidden.join(", #")}. Click to restore them.`,
                  style: {
                    ...G,
                    fontSize: b.tiny,
                    background: "transparent",
                    cursor: "pointer",
                    padding: "3px 6px 2px 24px",
                    textAlign: "left"
                  },
                  children: [
                    y.meta.hidden.length,
                    " removed · restore"
                  ]
                }
              )
            ] }, y.meta.slug);
          })
        ] }),
        M && !M.confirm && /* @__PURE__ */ o(nn, { x: M.x, y: M.y, onClose: x, items: [
          { label: "Open on GitHub", icon: Qt, onSelect: () => window.open(M.item.url, "_blank", "noreferrer") },
          { separator: !0 },
          { label: "Remove from sidebar…", icon: Xn, danger: !0, onSelect: () => D({ ...M, confirm: "hide" }) },
          ...M.item.kind === "map" ? [] : [
            { label: "Close effort as not planned…", icon: Xt, danger: !0, onSelect: () => D({ ...M, confirm: "remove" }) }
          ]
        ] }),
        (M == null ? void 0 : M.confirm) === "hide" && /* @__PURE__ */ o(
          wt,
          {
            x: M.x,
            y: M.y,
            onClose: x,
            action: "Remove",
            title: `Remove "${M.item.title}" from the sidebar?`,
            onConfirm: () => I(M.item),
            children: M.item.kind === "map" ? `The map stays open on GitHub. Its repo's "removed · restore" line brings it back.` : `Its issue stays open on GitHub. Its repo's "removed · restore" line brings it back.`
          }
        ),
        (M == null ? void 0 : M.confirm) === "remove" && /* @__PURE__ */ o(
          wt,
          {
            x: M.x,
            y: M.y,
            onClose: x,
            action: "Close it",
            title: `Close "${M.item.title}" as not planned?`,
            onConfirm: () => B(M.item),
            children: "Its issue closes on GitHub as not planned and it leaves the sidebar."
          }
        ),
        O && !O.confirm && /* @__PURE__ */ o(nn, { x: O.x, y: O.y, onClose: () => se(null), items: [
          { label: "Open on GitHub", icon: Qt, onSelect: () => window.open(`https://github.com/${O.slug}`, "_blank", "noreferrer") },
          { separator: !0 },
          { label: "Remove repo…", icon: Xt, danger: !0, onSelect: () => se({ ...O, confirm: !0 }) }
        ] }),
        (O == null ? void 0 : O.confirm) && /* @__PURE__ */ o(
          wt,
          {
            x: O.x,
            y: O.y,
            onClose: () => se(null),
            action: "Remove",
            title: `Remove ${O.slug} from KiPo?`,
            onConfirm: () => a(O.slug),
            children: "Its efforts and maps leave the sidebar. Nothing on GitHub or on disk changes, and adding it again brings them back."
          }
        )
      ]
    }
  );
}
function Po({ items: e, selected: t, attention: i, onNew: r, onSelect: s, onExpand: f }) {
  const p = (h) => {
    var a;
    const l = (a = h.frontier) == null ? void 0 : a.counts;
    return l ? l.you ? "#f5b14c" : l.afk ? "#2dd4bf" : l.building || l.review ? "#60a5fa" : l.done ? "#3fae6a" : "var(--muted)" : "var(--muted)";
  }, g = { width: 28, height: 28, borderRadius: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" };
  return /* @__PURE__ */ d("nav", { "aria-label": "Efforts", style: { width: 44, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "12px 0", borderRight: "1px solid var(--border)", background: "var(--bg)", minHeight: 0 }, children: [
    /* @__PURE__ */ o(
      "button",
      {
        type: "button",
        onClick: f,
        title: "Show the effort list",
        "aria-label": "Show the effort list",
        style: { ...g, background: "transparent", color: "var(--muted)", fontSize: 14 },
        children: "»"
      }
    ),
    /* @__PURE__ */ o(
      "button",
      {
        type: "button",
        onClick: r,
        title: "New effort",
        "aria-label": "New effort",
        style: { ...g, background: "var(--accent)", color: "var(--accent-fg, #fff)", fontWeight: 700, fontSize: 16, borderRadius: 999 },
        children: "+"
      }
    ),
    /* @__PURE__ */ o("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, paddingTop: 6, scrollbarWidth: "none" }, children: (e ?? []).map((h) => {
      const l = `${h.repo}#${h.number}`, a = l === t;
      return /* @__PURE__ */ o(
        "button",
        {
          type: "button",
          onClick: () => s(h),
          title: `${h.title} (${h.repo.split("/").pop()})`,
          "aria-current": a ? "page" : void 0,
          style: { ...g, background: a ? "var(--bg-elevated)" : "transparent", border: a ? "1px solid var(--border)" : "1px solid transparent", flexShrink: 0 },
          children: /* @__PURE__ */ o(
            "span",
            {
              className: a && (i ?? 0) > 0 ? "kipo-pulse" : void 0,
              style: { width: 10, height: 10, borderRadius: 3, background: a && (i ?? 0) > 0 ? "#f5b14c" : p(h) }
            }
          )
        },
        l
      );
    }) })
  ] });
}
const cn = [
  { id: "idea", title: "An idea", hint: "Grill it, spec and ticket it, build it.", begins: "a grilling: an interview that sharpens the idea. Then the spec and tickets, then the build." },
  { id: "small", title: "A small change", hint: "Grill briefly, then build in the same session.", begins: "a short grilling, then the build in the same conversation. No spec or tickets." },
  { id: "huge", title: "A huge effort", hint: "Too many unknowns: map the decisions first.", begins: "a wayfinder map. Its decision tickets fill the Decide lane." },
  { id: "issue", title: "An incoming issue", hint: "Triage it until an agent can pick it up.", begins: "triaging the issue. Once an agent can take it, it moves to the Deliver lane." },
  { id: "bug", title: "A hard bug", hint: "Diagnose it with a tight loop, then fix it.", begins: "a diagnosis: a command that goes red on the bug, then the fix." }
], ht = (e) => /* @__PURE__ */ o("span", { style: { ...Re, fontSize: b.body, display: "block", marginBottom: 6 }, children: e }), Lo = (e) => {
  const t = e.trim().match(/(?:issues\/|#)?(\d+)\s*$/);
  return t ? Number(t[1]) : null;
};
function Bo({ onStarted: e, onCancel: t }) {
  const [i, r] = W(""), [s, f] = W(null), [p, g] = W(""), [h, l] = W(!1), [a, n] = W(!1), [c, I] = W("idea"), [B, A] = W(""), [K, E] = W(!1), [N, H] = W(""), ee = ye(null);
  Y(() => {
    var x;
    s !== null && ((x = ee.current) == null || x.focus());
  }, [s !== null]), Y(() => {
    ge.discoverRepos().then((x) => f(
      x.repos.filter((O) => O.slug && !O.worktree).sort((O, se) => Number(se.configured) - Number(O.configured) || O.name.localeCompare(se.name))
    )).catch((x) => {
      H(Ie(x)), f([]);
    });
  }, []);
  const re = (x) => {
    l(!1), g(x), s && !s.some((O) => O.path === x) && f([...s, { path: x, name: x.split("/").pop() || x, slug: null, remote: null, worktree: !1, configured: !1 }]);
  }, M = async () => {
    const x = c === "issue" && B.trim() ? Lo(B) : null;
    if (c === "issue" && B.trim() && x == null) {
      H("Give the issue as a number or its link.");
      return;
    }
    if (!i.trim() && !x) {
      H("Say what you want to do first.");
      return;
    }
    if (!p) {
      H("Choose which project this is for.");
      return;
    }
    E(!0), H("");
    try {
      e(await ge.startInitiative({
        path: p,
        description: i.trim() || `Issue #${x}`,
        start: c,
        worktree: a,
        sourceIssue: x
      }));
    } catch (O) {
      H(Ie(O)), E(!1);
    }
  }, D = cn.find((x) => x.id === c);
  return /* @__PURE__ */ d("div", { style: { maxWidth: 460, margin: "0 auto 24px", display: "flex", flexDirection: "column", gap: 18 }, children: [
    /* @__PURE__ */ d("div", { children: [
      /* @__PURE__ */ o("div", { style: { ...Re, fontSize: 18 }, children: "Start an effort" }),
      /* @__PURE__ */ o("div", { style: { ...G, fontSize: b.body, marginTop: 4 }, children: "Describe it, pick where it starts, and the agent takes it through Matt Pocock's flow with you, one layer at a time." })
    ] }),
    /* @__PURE__ */ o(_e, { children: N }),
    /* @__PURE__ */ d("div", { children: [
      ht("Which project is this for?"),
      /* @__PURE__ */ d(
        "select",
        {
          ref: ee,
          value: p,
          onChange: (x) => x.target.value === "__pick" ? l(!0) : g(x.target.value),
          style: gt,
          disabled: s === null,
          children: [
            /* @__PURE__ */ o("option", { value: "", children: s === null ? "Looking for your projects…" : "Choose a project…" }),
            s == null ? void 0 : s.map((x) => /* @__PURE__ */ o("option", { value: x.path, children: x.slug ?? x.name }, x.path)),
            /* @__PURE__ */ o("option", { value: "__pick", children: "Another folder…" })
          ]
        }
      ),
      p && /* @__PURE__ */ d("div", { style: { marginTop: 6, display: "flex", flexDirection: "column", gap: 6 }, children: [
        /* @__PURE__ */ o("div", { children: /* @__PURE__ */ o(bn, { path: p }) }),
        /* @__PURE__ */ d("label", { style: { display: "flex", gap: 8, alignItems: "flex-start", fontSize: b.body }, children: [
          /* @__PURE__ */ o("input", { type: "checkbox", checked: a, onChange: (x) => n(x.target.checked), style: { marginTop: 3 } }),
          /* @__PURE__ */ d("span", { children: [
            "Work in a fresh worktree",
            /* @__PURE__ */ o("span", { style: G, children: " so your main checkout stays untouched" })
          ] })
        ] })
      ] }),
      h && /* @__PURE__ */ o("div", { style: { marginTop: 8 }, children: /* @__PURE__ */ o(vn, { busy: null, onAdd: re, actionLabel: "Use" }) })
    ] }),
    /* @__PURE__ */ d("label", { children: [
      ht("What do you want to do?"),
      /* @__PURE__ */ o(
        "textarea",
        {
          value: i,
          onChange: (x) => r(x.target.value),
          rows: 3,
          placeholder: "e.g. Add login with Google, the export button crashes on large files, or a billing platform our products can share",
          style: { ...gt, resize: "vertical", lineHeight: 1.45 }
        }
      )
    ] }),
    /* @__PURE__ */ d("fieldset", { style: { border: 0, padding: 0, margin: 0 }, children: [
      /* @__PURE__ */ o("legend", { style: { padding: 0 }, children: ht("Where does this start?") }),
      /* @__PURE__ */ o("div", { style: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }, children: cn.map((x) => {
        const O = c === x.id;
        return /* @__PURE__ */ d(
          "label",
          {
            style: {
              display: "block",
              padding: "8px 10px 9px",
              cursor: "pointer",
              borderRadius: 8,
              border: `1px solid ${O ? "var(--accent)" : "var(--border)"}`,
              background: O ? "var(--accent-subtle, var(--bg-elevated))" : "var(--card, var(--bg))",
              color: "var(--text)"
            },
            children: [
              /* @__PURE__ */ o(
                "input",
                {
                  type: "radio",
                  name: "start",
                  checked: O,
                  onChange: () => I(x.id),
                  style: { position: "absolute", opacity: 0, pointerEvents: "none" }
                }
              ),
              /* @__PURE__ */ o("div", { style: { ...Re, fontSize: b.body }, children: x.title }),
              /* @__PURE__ */ o("div", { style: { ...G, fontSize: b.small, marginTop: 3, lineHeight: 1.4 }, children: x.hint })
            ]
          },
          x.id
        );
      }) }),
      /* @__PURE__ */ d("div", { style: { ...G, fontSize: b.small, marginTop: 8 }, children: [
        "Starts with ",
        D.begins
      ] })
    ] }),
    c === "issue" && /* @__PURE__ */ d("label", { children: [
      ht("Which issue? (optional)"),
      /* @__PURE__ */ o(
        "input",
        {
          value: B,
          onChange: (x) => A(x.target.value),
          placeholder: "#42 or its link, if it's already filed",
          style: gt
        }
      )
    ] }),
    /* @__PURE__ */ d("div", { style: { display: "flex", gap: 8, alignItems: "center" }, children: [
      /* @__PURE__ */ o(Ae, { primary: !0, disabled: K, onClick: M, children: K ? "Starting…" : "Start the conversation" }),
      t && /* @__PURE__ */ o(Ae, { onClick: t, children: "Never mind" })
    ] }),
    /* @__PURE__ */ o("div", { style: { ...G, fontSize: b.small, lineHeight: 1.5 }, children: "Each effort is a GitHub issue in the project. Its decisions, spec and tickets live there and in the repo, so they also work outside KiPo." })
  ] });
}
const dn = 6, qe = (e, t) => (e.blockers ?? e.blockedBy).filter((i) => t.has(i) && i !== e.number);
function jo(e, t) {
  const i = new Map(e.map((c) => [c.number, c])), r = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), f = (c) => {
    if (r.has(c.number)) return r.get(c.number);
    if (s.has(c.number)) return 0;
    s.add(c.number);
    const I = qe(c, i), B = I.length ? 1 + Math.max(...I.map((A) => f(i.get(A)))) : 0;
    return s.delete(c.number), r.set(c.number, B), B;
  };
  e.forEach(f);
  const p = e.length ? Math.max(...e.map((c) => r.get(c.number))) + 1 : 0, g = t ? [e.filter((c) => c.lane === "decide"), e.filter((c) => c.lane !== "decide")] : [e], h = /* @__PURE__ */ new Map(), l = [];
  let a = 0, n = null;
  return g.forEach((c, I) => {
    if (!c.length) return;
    t && I === 1 && a > 0 && (n = a, a += 0.6);
    let B = 0;
    const A = [];
    for (let K = 0; K < p; K++) {
      const E = c.filter((H) => r.get(H.number) === K), N = (H) => {
        const ee = qe(H, i).map((re) => h.get(re)).filter((re) => re !== void 0);
        return ee.length ? ee.reduce((re, M) => re + M, 0) / ee.length : H.number / 1e3;
      };
      E.sort((H, ee) => N(H) - N(ee) || H.number - ee.number), E.forEach((H, ee) => h.set(H.number, a + ee)), A.push(E), B = Math.max(B, E.length);
    }
    A.forEach((K, E) => {
      const N = (B - K.length) / 2;
      K.forEach((H, ee) => {
        const re = a + ee + N;
        h.set(H.number, re), l.push({ tile: H, col: E, row: re });
      });
    }), a += B;
  }), { placed: l, cols: p, rows: a, split: n };
}
function Ko({ tiles: e, focus: t, fog: i = 0, onOpen: r, statuses: s, labeled: f, bands: p, highlight: g, dimOthers: h = !0, down: l }) {
  const a = ye(null), [n, c] = W(0), [I, B] = W(null);
  if (Y(() => {
    const k = a.current;
    if (!k) return;
    const te = new ResizeObserver(() => c(k.clientWidth));
    return te.observe(k), c(k.clientWidth), () => te.disconnect();
  }, []), !e.length) return null;
  const A = new Map(e.map((k) => [k.number, k])), K = /* @__PURE__ */ new Set();
  for (const k of e) for (const te of qe(k, A))
    K.add(te), K.add(k.number);
  const E = e.length > 1 ? e.filter((k) => !K.has(k.number)) : [], N = E.length ? e.filter((k) => K.has(k.number)) : e, { placed: H, cols: ee, rows: re, split: M } = jo(N, !!p), D = 30, x = !!l && !p, O = p ? 52 : 0, se = x ? 12 : p ? 64 : f ? 40 : 48, de = i > 0 && !x ? Math.min(i, 4) : 0, fe = de ? se + D : 0, _ = x ? Math.max(1, re) : ee, oe = n && _ ? Math.floor((n - 2 - 2 * dn - O - fe - (_ - 1) * se) / _) : 168, ne = f ? Math.max(x ? 120 : 110, Math.min(p ? 240 : x ? 260 : 200, oe)) : D, y = D + 6, j = x ? 30 : f ? 10 : 8, P = N.length ? ee : 0, L = x ? (N.length ? _ * (ne + se) - se : 0) + 2 : O + (P ? P * (ne + se) - se : 0) + fe + 2, ie = M ?? re, J = x ? P : Math.max(re, de), ue = (k) => 1 + k * (y + j), U = N.length || de ? ue(J) - j + 1 : 0, ke = new Map(H.map((k) => [k.tile.number, x ? { x: 1 + k.row * (ne + se), y: ue(k.col) } : { x: O + 1 + k.col * (ne + se), y: ue(k.row) }])), Ee = /* @__PURE__ */ new Set();
  if (t != null) {
    Ee.add(t);
    const k = A.get(t);
    k && qe(k, A).forEach((te) => Ee.add(te)), e.forEach((te) => {
      qe(te, A).includes(t) && Ee.add(te.number);
    });
  }
  const Se = I != null && A.has(I) ? new Set(zt(e, I).map((k) => k.number)) : null, Ce = (k) => Se ? Se.has(k) : (g ? g.has(k) : !0) && (t == null || !h || Ee.has(k)), T = (k) => k.state === "you" || k.state === "afk", F = (k) => T(k) && k.number !== t ? `0 0 0 2px var(--bg), 0 0 0 3.5px ${z[k.state].color}` : void 0, pe = [];
  for (const k of N) for (const te of qe(k, A)) pe.push({ from: A.get(te), to: k });
  const ce = M != null ? ue(M) + 0.3 * (y + j) - j / 2 : null;
  return (
    // PAD keeps the frontier ring and the open outline (both drawn outside the
    // tile) inside the scroller, which would otherwise clip them.
    /* @__PURE__ */ d("div", { ref: a, style: { overflowX: "auto", padding: dn, scrollbarWidth: "thin", minWidth: 0 }, children: [
      /* @__PURE__ */ d("div", { style: { position: "relative", width: L, height: U, minWidth: L }, children: [
        /* @__PURE__ */ d("svg", { width: L, height: U, style: { position: "absolute", inset: 0, overflow: "visible" }, "aria-hidden": !0, children: [
          /* @__PURE__ */ o("defs", { children: /* @__PURE__ */ o("marker", { id: "kipo-arrow", viewBox: "0 0 8 8", refX: "7", refY: "4", markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse", children: /* @__PURE__ */ o("path", { d: "M0,0 L8,4 L0,8 z", fill: "var(--muted)" }) }) }),
          ce != null && /* @__PURE__ */ o("line", { x1: 0, x2: L, y1: ce, y2: ce, stroke: "var(--border)", strokeDasharray: "2 4" }),
          pe.map(({ from: k, to: te }) => {
            const me = ke.get(k.number), ve = ke.get(te.number);
            if (!me || !ve) return null;
            const be = k.state === "done", We = Se ? Se.has(k.number) && Se.has(te.number) : t != null && (k.number === t || te.number === t), je = Se ? !We : t != null && h && !We || !Ce(k.number) || !Ce(te.number), Ge = x ? (() => {
              const Me = me.x + D / 2, Pe = me.y + y + 2, Te = ve.x + D / 2, He = ve.y - 2, Le = (Pe + He) / 2;
              return `M${Me},${Pe} C${Me},${Le} ${Te},${Le} ${Te},${He}`;
            })() : (() => {
              const Me = me.x + ne + 2, Pe = me.y + y / 2, Te = ve.x - 2, He = ve.y + y / 2, Le = (Me + Te) / 2;
              return `M${Me},${Pe} C${Le},${Pe} ${Le},${He} ${Te},${He}`;
            })();
            return /* @__PURE__ */ o(
              "path",
              {
                d: Ge,
                fill: "none",
                stroke: We ? "var(--text)" : "var(--muted)",
                strokeWidth: We ? 1.6 : 1.2,
                strokeDasharray: be ? "3 3" : void 0,
                opacity: je ? 0.15 : be ? 0.45 : 0.8,
                markerEnd: "url(#kipo-arrow)"
              },
              `${k.number}-${te.number}`
            );
          })
        ] }),
        p && H.length > 0 && ["decide", "deliver"].map((k) => {
          const te = H.filter((ve) => k === "decide" ? ve.tile.lane === "decide" : ve.tile.lane !== "decide").map((ve) => ve.row);
          if (!te.length) return null;
          const me = (Math.min(...te) + Math.max(...te)) / 2;
          return /* @__PURE__ */ o("span", { style: { position: "absolute", left: 0, top: ue(me) + y / 2 - 8, fontSize: b.tiny, fontWeight: 600, color: "var(--muted)" }, children: k === "decide" ? "Decide" : "Deliver" }, k);
        }),
        H.map(({ tile: k }) => {
          const te = ke.get(k.number);
          return /* @__PURE__ */ d(
            "div",
            {
              onPointerEnter: () => B(k.number),
              onPointerLeave: () => B((me) => me === k.number ? null : me),
              style: {
                position: "absolute",
                left: te.x,
                top: te.y,
                width: ne,
                display: "flex",
                alignItems: "center",
                gap: 8,
                opacity: Ce(k.number) ? 1 : 0.28,
                transition: "opacity .15s"
              },
              children: [
                /* @__PURE__ */ o(
                  "span",
                  {
                    title: F(k) ? "On the frontier: open and unblocked" : void 0,
                    style: { borderRadius: 8, boxShadow: F(k), display: "inline-flex" },
                    children: /* @__PURE__ */ o(on, { tile: k, size: D, onClick: () => r(k), open: k.number === t, status: s == null ? void 0 : s[k.number] })
                  }
                ),
                f && /* @__PURE__ */ o(
                  "button",
                  {
                    type: "button",
                    onClick: () => r(k),
                    title: k.title,
                    style: {
                      flex: 1,
                      minWidth: 0,
                      background: "transparent",
                      padding: 0,
                      textAlign: "left",
                      cursor: "pointer",
                      color: "var(--text)",
                      fontSize: b.tiny,
                      lineHeight: 1.3,
                      fontWeight: k.number === t ? 600 : 400,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden"
                    },
                    children: k.title
                  }
                )
              ]
            },
            k.number
          );
        }),
        Array.from({ length: de }).map((k, te) => /* @__PURE__ */ o(
          "div",
          {
            title: `${i} question${i === 1 ? "" : "s"} not yet specified`,
            style: {
              position: "absolute",
              left: O + 1 + P * (ne + se),
              top: ue(Math.max(0, (ie - de) / 2) + te),
              width: D,
              height: y,
              borderRadius: 6,
              border: "1.5px dashed var(--border)",
              color: "var(--muted)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 600
            },
            children: "?"
          },
          `fog-${te}`
        ))
      ] }),
      E.length > 0 && /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 8, marginTop: 10, flexWrap: "wrap", paddingLeft: O }, children: [
        /* @__PURE__ */ o("span", { style: { fontSize: b.tiny, color: "var(--muted)", marginRight: 2 }, children: "Not linked to anything" }),
        E.map((k) => /* @__PURE__ */ o("span", { style: { opacity: Ce(k.number) ? 1 : 0.28, borderRadius: 8, display: "inline-flex", boxShadow: F(k) }, children: /* @__PURE__ */ o(on, { tile: k, size: D, onClick: () => r(k), open: k.number === t, status: s == null ? void 0 : s[k.number] }) }, k.number))
      ] }),
      /* @__PURE__ */ d("div", { style: { display: "flex", gap: 14, marginTop: 8, fontSize: b.tiny, color: "var(--muted)", flexWrap: "wrap", paddingLeft: O }, children: [
        /* @__PURE__ */ d("span", { children: [
          /* @__PURE__ */ o("svg", { width: "22", height: "6", "aria-hidden": !0, children: /* @__PURE__ */ o("line", { x1: "0", y1: "3", x2: "22", y2: "3", stroke: "var(--muted)", strokeWidth: "1.2" }) }),
          " still blocks"
        ] }),
        /* @__PURE__ */ d("span", { children: [
          /* @__PURE__ */ o("svg", { width: "22", height: "6", "aria-hidden": !0, children: /* @__PURE__ */ o("line", { x1: "0", y1: "3", x2: "22", y2: "3", stroke: "var(--muted)", strokeWidth: "1.2", strokeDasharray: "3 3", opacity: ".6" }) }),
          " blocker closed"
        ] }),
        /* @__PURE__ */ d("span", { children: [
          /* @__PURE__ */ o("span", { style: { display: "inline-block", width: 9, height: 9, borderRadius: 3, boxShadow: `0 0 0 1.5px ${z.you.color}`, marginRight: 5 } }),
          "frontier: open and unblocked"
        ] }),
        i > 0 && /* @__PURE__ */ o("span", { children: "? not yet specified" })
      ] })
    ] })
  );
}
function zt(e, t) {
  const i = new Map(e.map((g) => [g.number, g]));
  if (!i.has(t)) return [];
  const r = /* @__PURE__ */ new Set([t]), s = [t];
  for (; s.length; ) {
    const g = i.get(s.pop());
    for (const h of g ? qe(g, i) : []) r.has(h) || (r.add(h), s.push(h));
  }
  const f = /* @__PURE__ */ new Set([t]), p = [t];
  for (; p.length; ) {
    const g = p.pop();
    for (const h of e)
      !f.has(h.number) && qe(h, i).includes(g) && (f.add(h.number), r.add(h.number), p.push(h.number));
  }
  return e.filter((g) => r.has(g.number));
}
function qo(e) {
  if (!e) return "";
  const t = Math.max(0, (Date.now() - new Date(e).getTime()) / 1e3);
  return t < 60 ? "just now" : t < 3600 ? `${Math.floor(t / 60)}m ago` : t < 86400 ? `${Math.floor(t / 3600)}h ago` : `${Math.floor(t / 86400)}d ago`;
}
function _o({ slot: e, active: t, ended: i }) {
  const [r, s] = W(null), [f, p] = W(""), g = ye(null), h = ye(!0);
  return Y(() => {
    let l = !0;
    const a = () => ge.sessionTail(e, 60).then((c) => {
      l && (s(c.events), p(""));
    }).catch((c) => {
      l && p(Ie(c));
    });
    if (a(), !t || i) return () => {
      l = !1;
    };
    const n = setInterval(a, 4e3);
    return () => {
      l = !1, clearInterval(n);
    };
  }, [e, t, i]), Y(() => {
    var l;
    h.current && ((l = g.current) == null || l.scrollIntoView({ block: "end" }));
  }, [r]), /* @__PURE__ */ d("div", { style: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }, children: [
    /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "6px 16px", borderBottom: "1px solid var(--border)" }, children: [
      !i && /* @__PURE__ */ o("span", { className: "kipo-pulse", "aria-hidden": !0, style: { width: 7, height: 7, borderRadius: 99, background: z.building.color, flexShrink: 0 } }),
      /* @__PURE__ */ o("span", { style: { ...G, fontSize: b.tiny, lineHeight: 1.4 }, children: i ? /* @__PURE__ */ d(we, { children: [
        "This session has ended — a read-only record of what it did, from its transcript. Its slot ",
        /* @__PURE__ */ o("code", { style: { fontSize: b.tiny }, children: e }),
        " is closed in Kiro."
      ] }) : /* @__PURE__ */ d(we, { children: [
        "Running in the background — read-only progress from its transcript. To chat with it, open ",
        /* @__PURE__ */ o("code", { style: { fontSize: b.tiny }, children: e }),
        " in Kiro's session window."
      ] }) })
    ] }),
    /* @__PURE__ */ d(
      "div",
      {
        onScroll: (l) => {
          const a = l.currentTarget;
          h.current = a.scrollHeight - a.scrollTop - a.clientHeight < 40;
        },
        style: { flex: 1, minHeight: 0, overflowY: "auto", padding: "10px 16px", scrollbarWidth: "thin" },
        children: [
          /* @__PURE__ */ o(_e, { children: f }),
          r === null && !f && /* @__PURE__ */ o("div", { style: { ...G, fontSize: b.small }, children: "Reading its transcript…" }),
          r !== null && r.length === 0 && !f && /* @__PURE__ */ o("div", { style: { ...G, fontSize: b.small }, children: "No steps recorded yet." }),
          /* @__PURE__ */ o("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: (r ?? []).map((l, a) => /* @__PURE__ */ d("div", { style: { display: "flex", flexDirection: "column", gap: 1 }, children: [
            /* @__PURE__ */ d("span", { style: { ...G, fontSize: b.tiny, display: "flex", gap: 6 }, children: [
              /* @__PURE__ */ o("span", { style: { fontWeight: 700, color: l.role === "user" ? z.you.text : "var(--muted)" }, children: l.role === "user" ? "You" : "Agent" }),
              l.ts && /* @__PURE__ */ o("span", { children: qo(l.ts) })
            ] }),
            l.tool ? /* @__PURE__ */ o("span", { style: { fontSize: b.small, fontFamily: "var(--font-mono, monospace)", color: "var(--muted)", whiteSpace: "pre-wrap", wordBreak: "break-word" }, children: l.text }) : /* @__PURE__ */ o("div", { style: { fontSize: b.body, lineHeight: 1.5 }, children: /* @__PURE__ */ o(St, { content: l.text }) })
          ] }, a)) }),
          /* @__PURE__ */ o("div", { ref: g })
        ]
      }
    )
  ] });
}
function Go({ repo: e, number: t, items: i, prompts: r = [], onOpenPrompt: s, onError: f, onSize: p, bottomOffset: g = 122 }) {
  const h = At(), l = (T) => `${T.slot}:${T.d.id}`;
  for (const T of i) T.d.answer && Io(T.slot, T.d.id);
  const a = i.filter((T) => Wt(T.d) && !Dt(T.slot, T.d.id)), [n, c] = W({}), [I, B] = W({}), [A, K] = W(0), [E, N] = W(!1), [H, ee] = W(!1), re = ye(null), M = r, D = a.map(l).join(",") + "|" + M.map((T) => T.slot).join(","), x = ye(D);
  Y(() => {
    x.current !== D && (x.current = D, K(0), c({}), B({}), D !== "|" && ee(!1));
  }, [D]);
  const O = ye(null), se = Ne((T) => {
    var pe;
    if ((pe = O.current) == null || pe.disconnect(), O.current = null, !T) {
      p == null || p(0);
      return;
    }
    const F = () => p == null ? void 0 : p(T.offsetHeight);
    F(), O.current = new ResizeObserver(F), O.current.observe(T);
  }, [p]);
  if (!a.length && !M.length) return null;
  const de = a.length + M.length;
  if (H) return /* @__PURE__ */ d(
    "button",
    {
      type: "button",
      className: "kipo-pulse",
      onClick: () => ee(!1),
      title: "Open what's waiting on you",
      style: {
        position: "absolute",
        right: 16,
        bottom: g + 4,
        zIndex: 6,
        cursor: "pointer",
        borderRadius: 99,
        padding: "4px 12px",
        fontSize: b.small,
        fontWeight: 600,
        border: `1px solid ${z.you.color}`,
        color: z.you.text,
        background: "var(--bg-elevated)",
        boxShadow: "0 4px 14px rgba(0,0,0,.35)"
      },
      children: [
        de,
        " waiting on you →"
      ]
    }
  );
  const fe = Math.min(A, Math.max(0, a.length - 1)), _ = a.length ? a[fe] : null, oe = _ ? l(_) : "", ne = a.filter((T) => (n[l(T)] ?? "").trim()), y = fe === 0, j = fe === a.length - 1, L = !!_ && (n[oe] ?? "") !== "" && !(_.d.options ?? []).includes(n[oe] ?? "") || !!I[oe], ie = a.filter((T) => T.d.recommended), J = (T) => {
    oe && c((F) => ({ ...F, [oe]: T }));
  }, ue = () => {
    var T;
    E || !_ || (B((F) => ({ ...F, [oe]: !0 })), c((F) => (_.d.options ?? []).includes(F[oe] ?? "") ? { ...F, [oe]: "" } : F), (T = re.current) == null || T.focus());
  }, U = async (T = n) => {
    const F = a.filter((ce) => (T[l(ce)] ?? "").trim());
    if (!F.length) return;
    const pe = /* @__PURE__ */ new Map();
    for (const ce of F) {
      const k = pe.get(ce.slot) ?? [];
      k.push(ce), pe.set(ce.slot, k);
    }
    N(!0);
    try {
      for (const [ce, k] of pe) {
        const te = a.filter((be) => be.slot === ce && !(T[l(be)] ?? "").trim()), me = k.map((be, We) => `${We + 1}. ${be.d.title} (${be.d.id}): ${T[l(be)].trim()}`), ve = [
          `My answers to your ${k.length === 1 ? "question" : `${k.length} questions`}:`,
          "",
          ...me,
          "",
          te.length ? `Still open, I'll answer later: ${te.map((be) => be.d.title).join("; ")}.` : "That's all of them. Record each answer, then carry on."
        ].join(`
`);
        await Ye(h, e, t, ce, ve);
        for (const be of k) $o(be.slot, be.d.id);
      }
      c({}), K(0);
    } catch (ce) {
      f(`Couldn't send your answers: ${Ie(ce)}`);
    } finally {
      N(!1);
    }
  }, ke = () => {
    const T = { ...n };
    for (const F of ie) T[l(F)] = F.d.recommended;
    c(T), U(T);
  }, Ee = (T) => /* @__PURE__ */ o("span", { "aria-hidden": !0, style: {
    width: 13,
    height: 13,
    borderRadius: 99,
    flexShrink: 0,
    marginTop: 2,
    border: `1.5px solid ${T ? "var(--accent)" : "var(--muted)"}`,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center"
  }, children: T && /* @__PURE__ */ o("span", { style: { width: 7, height: 7, borderRadius: 99, background: "var(--accent)" } }) }), Se = (T) => {
    const F = n[oe] === T && !I[oe];
    return /* @__PURE__ */ d(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": F,
        disabled: E,
        onClick: () => {
          B((pe) => ({ ...pe, [oe]: !1 })), J(T);
        },
        onMouseEnter: (pe) => {
          F || (pe.currentTarget.style.background = "var(--bg-hover, rgba(255,255,255,0.05))");
        },
        onMouseLeave: (pe) => {
          F || (pe.currentTarget.style.background = "transparent");
        },
        style: {
          display: "flex",
          alignItems: "flex-start",
          gap: 9,
          width: "100%",
          textAlign: "left",
          padding: "7px 10px",
          borderRadius: 8,
          cursor: "pointer",
          fontSize: b.small,
          lineHeight: 1.4,
          border: `1px solid ${F ? "var(--accent)" : "var(--border)"}`,
          background: F ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "transparent",
          color: "var(--text)"
        },
        children: [
          Ee(F),
          /* @__PURE__ */ o("span", { style: { flex: 1, minWidth: 0 }, children: T }),
          !!_ && T === _.d.recommended && /* @__PURE__ */ o("span", { style: { ...G, fontSize: b.tiny, flexShrink: 0, marginTop: 1 }, children: "Recommended" })
        ]
      },
      T
    );
  }, Ce = (T, F, pe) => /* @__PURE__ */ o(
    "button",
    {
      type: "button",
      disabled: F,
      onClick: pe,
      style: {
        background: "transparent",
        border: "1px solid var(--border)",
        borderRadius: 6,
        padding: "3px 10px",
        color: F ? "var(--muted)" : "var(--text)",
        cursor: F ? "default" : "pointer",
        fontSize: b.small,
        opacity: F ? 0.5 : 1
      },
      children: T
    }
  );
  return /* @__PURE__ */ d(
    "div",
    {
      ref: se,
      role: "dialog",
      "aria-label": `${de} waiting on you`,
      style: {
        position: "absolute",
        left: "50%",
        transform: "translateX(-50%)",
        bottom: g,
        zIndex: 6,
        width: "min(680px, calc(100% - 24px))",
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        borderRadius: 12,
        boxShadow: "0 10px 30px rgba(0,0,0,.45)",
        padding: "10px 14px 11px"
      },
      children: [
        /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "baseline", gap: 8, marginBottom: 5 }, children: [
          /* @__PURE__ */ o("span", { style: { fontSize: b.tiny, fontWeight: 700, letterSpacing: ".05em", textTransform: "uppercase", color: z.you.text }, children: a.length === 0 ? M.length === 1 ? "Trust prompt" : "Trust prompts" : a.length === 1 ? "Question" : `Question ${fe + 1} of ${a.length}` }),
          a.length > 1 && // The dots show which of the batch are answered.
          /* @__PURE__ */ o("span", { style: { display: "flex", gap: 3 }, "aria-hidden": !0, children: a.map((T, F) => /* @__PURE__ */ o(
            "span",
            {
              title: `${T.from ? `${T.from} — ` : ""}${T.d.title ?? T.d.id}`,
              onClick: () => K(F),
              style: {
                width: 7,
                height: 7,
                borderRadius: 99,
                cursor: "pointer",
                background: (n[l(T)] ?? "").trim() ? z.you.color : F === fe ? "var(--text)" : "var(--border)"
              }
            },
            l(T)
          )) }),
          /* @__PURE__ */ o("span", { style: { flex: 1 } }),
          /* @__PURE__ */ o(
            "button",
            {
              type: "button",
              onClick: () => ee(!0),
              title: "Tuck the questions away and get the chat box back",
              style: {
                background: "transparent",
                border: "none",
                padding: "0 2px",
                cursor: "pointer",
                color: "var(--muted)",
                fontSize: b.tiny
              },
              children: "Hide"
            }
          )
        ] }),
        M.length > 0 && /* @__PURE__ */ o("div", { style: { display: "flex", flexDirection: "column", gap: 5, marginBottom: a.length ? 10 : 2 }, children: M.map((T) => /* @__PURE__ */ d(
          "button",
          {
            type: "button",
            onClick: s ? () => s(T.key) : void 0,
            title: `${[T.tool, T.input, T.purpose].filter(Boolean).join(`

`)}

Open this session; its Allow is on the trust line over the chat box.`,
            onMouseEnter: (F) => {
              F.currentTarget.style.background = "color-mix(in srgb, #f5b14c 16%, transparent)";
            },
            onMouseLeave: (F) => {
              F.currentTarget.style.background = "color-mix(in srgb, #f5b14c 8%, transparent)";
            },
            style: {
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 9px",
              borderRadius: 8,
              width: "100%",
              textAlign: "left",
              cursor: s ? "pointer" : "default",
              color: "var(--text)",
              border: `1px solid ${z.you.color}`,
              background: "color-mix(in srgb, #f5b14c 8%, transparent)"
            },
            children: [
              /* @__PURE__ */ o("span", { className: "kipo-pulse", "aria-hidden": !0, style: { width: 7, height: 7, borderRadius: 99, background: z.you.color, flexShrink: 0 } }),
              /* @__PURE__ */ d("span", { style: { flex: 1, minWidth: 0, fontSize: b.small }, children: [
                /* @__PURE__ */ o("b", { children: T.from }),
                " ",
                /* @__PURE__ */ o("span", { style: G, children: "wants to run:" }),
                /* @__PURE__ */ o("span", { style: {
                  display: "block",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  color: "var(--muted)",
                  fontSize: b.tiny,
                  fontFamily: "ui-monospace, monospace"
                }, children: T.tool })
              ] }),
              /* @__PURE__ */ o("span", { style: { flexShrink: 0, fontSize: b.small, fontWeight: 600, color: z.you.text, whiteSpace: "nowrap" }, children: "Open & allow →" })
            ]
          },
          T.slot
        )) }),
        _ && /* @__PURE__ */ d(we, { children: [
          _.from && /* @__PURE__ */ d("div", { style: { ...G, fontSize: b.tiny, marginBottom: 3 }, children: [
            "from ",
            _.from
          ] }),
          /* @__PURE__ */ o("div", { style: { ...Re, fontSize: b.body, marginBottom: 8, lineHeight: 1.4 }, children: _.d.title }),
          /* @__PURE__ */ d("div", { style: { display: "flex", flexDirection: "column", gap: 5, marginBottom: 9 }, children: [
            (_.d.options ?? []).map(Se),
            /* @__PURE__ */ d(
              "div",
              {
                role: "radio",
                "aria-checked": L,
                onClick: ue,
                style: { display: "flex", alignItems: "center", gap: 9, padding: "2px 10px", cursor: "text" },
                children: [
                  Ee(L),
                  /* @__PURE__ */ o(
                    "input",
                    {
                      ref: re,
                      value: L ? n[oe] ?? "" : "",
                      onChange: (T) => J(T.target.value),
                      onFocus: ue,
                      disabled: E,
                      placeholder: "Something else…",
                      "aria-label": `Another answer to: ${_.d.title}`,
                      style: {
                        flex: 1,
                        minWidth: 0,
                        background: "var(--bg)",
                        color: "var(--text)",
                        fontSize: b.small,
                        border: `1px solid ${L ? "var(--accent)" : "var(--border)"}`,
                        borderRadius: 8,
                        padding: "5px 10px",
                        outline: "none"
                      }
                    }
                  )
                ]
              }
            )
          ] }),
          /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
            a.length > 1 && Ce("‹ Back", y, () => K(fe - 1)),
            !j && Ce("Next ›", !1, () => K(fe + 1)),
            /* @__PURE__ */ o("span", { style: { flex: 1 } }),
            a.length > 1 && /* @__PURE__ */ d("span", { style: { ...G, fontSize: b.tiny }, children: [
              ne.length,
              " of ",
              a.length,
              " answered"
            ] }),
            ie.length > 0 && /* @__PURE__ */ o(
              "button",
              {
                type: "button",
                disabled: E,
                onClick: ke,
                title: a.length > 1 ? `Answer all ${ie.length} with their recommendation and send` : "Take the recommendation and send",
                style: {
                  background: "transparent",
                  border: `1px solid ${z.you.color}`,
                  borderRadius: 6,
                  padding: "3px 10px",
                  color: z.you.text,
                  cursor: E ? "default" : "pointer",
                  fontSize: b.small,
                  whiteSpace: "nowrap",
                  opacity: E ? 0.5 : 1
                },
                children: a.length > 1 ? "Accept all recommendations" : "Accept recommendation"
              }
            ),
            /* @__PURE__ */ o(Ae, { primary: !0, disabled: !ne.length || E, onClick: () => void U(), children: E ? "Sending…" : ne.length > 1 ? `Submit ${ne.length} answers` : "Submit" })
          ] })
        ] })
      ]
    }
  );
}
const Fo = {
  grilling: "Grill",
  prototype: "Prototype",
  research: "Research",
  task: "Task",
  build: "Build",
  issue: "Issue"
}, kt = {
  MERGED: { label: "merged", color: "var(--ok, #3fb950)" },
  OPEN: { label: "open", color: "var(--accent)" },
  CLOSED: { label: "closed", color: "var(--muted)" }
};
function un({ color: e, text: t, children: i }) {
  return /* @__PURE__ */ o("span", { style: { fontSize: b.tiny, padding: "1px 8px", borderRadius: 999, border: `1px solid ${e}`, color: t, whiteSpace: "nowrap" }, children: i });
}
function Jo({ detail: e, tile: t }) {
  const [i, r] = W(null), [s, f] = W("");
  Y(() => {
    let a = !0;
    return r(null), f(""), ge.ticket(e.repo, e.number, t.number).then((n) => {
      a && r(n);
    }).catch((n) => {
      a && f(Ie(n));
    }), () => {
      a = !1;
    };
  }, [e.repo, e.number, t.number, t.state]);
  const p = e.prs.filter((a) => t.prs.includes(a.number)), g = t.state === "done", h = z[t.state];
  let l;
  return g ? l = p.some((a) => a.state === "MERGED") ? "Closed: its PR merged." : "Closed." : t.state === "review" ? l = "Its PR is open. The effort's Review merges it once it's clean." : t.state === "blocked" ? l = `Waiting on ${t.blockedBy.map((a) => `#${a}`).join(", ")}. It can start once those close.` : t.state === "building" ? l = "An agent is working on it." : t.who === "you" ? l = /* @__PURE__ */ d(we, { children: [
    /* @__PURE__ */ o(vo, { term: "HITL", children: "HITL" }),
    ": it needs you. Start it to open its conversation."
  ] }) : l = "An agent can take it on its own.", /* @__PURE__ */ d("div", { children: [
    /* @__PURE__ */ d("div", { style: { padding: "14px 16px" }, children: [
      /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ d("span", { style: { ...G, fontSize: b.small }, children: [
          "#",
          t.number,
          " · ",
          Fo[t.type]
        ] }),
        /* @__PURE__ */ o("span", { title: Ue[t.state], style: { cursor: "help", display: "inline-flex" }, children: /* @__PURE__ */ o(un, { color: h.color === "transparent" ? "var(--border)" : h.color, text: h.text, children: h.label }) }),
        /* @__PURE__ */ o("span", { style: { flex: 1 } }),
        /* @__PURE__ */ o("a", { href: t.url, target: "_blank", rel: "noreferrer", style: { color: "var(--accent)", fontSize: b.small }, children: "Open on GitHub" })
      ] }),
      /* @__PURE__ */ o("div", { style: { ...Re, fontSize: b.title, marginTop: 4, lineHeight: 1.35 }, children: t.title }),
      /* @__PURE__ */ o("div", { style: { fontSize: b.small, marginTop: 5, lineHeight: 1.45 }, children: l })
    ] }),
    p.length > 0 && /* @__PURE__ */ o(vt, { title: p.length === 1 ? "Pull request" : "Pull requests", children: /* @__PURE__ */ o("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: p.map((a) => {
      var n, c, I;
      return /* @__PURE__ */ d(
        "a",
        {
          href: a.url,
          target: "_blank",
          rel: "noreferrer",
          style: { display: "flex", alignItems: "center", gap: 8, color: "var(--text)", fontSize: b.small, textDecoration: "none" },
          children: [
            /* @__PURE__ */ o(un, { color: ((n = kt[a.state]) == null ? void 0 : n.color) ?? "var(--border)", text: ((c = kt[a.state]) == null ? void 0 : c.color) ?? "var(--muted)", children: ((I = kt[a.state]) == null ? void 0 : I.label) ?? a.state }),
            /* @__PURE__ */ d("span", { style: { color: "var(--accent)" }, children: [
              "#",
              a.number
            ] }),
            /* @__PURE__ */ o("span", { style: { flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: a.title })
          ]
        },
        a.number
      );
    }) }) }),
    g && /* @__PURE__ */ o(vt, { title: "How it ended", aside: i != null && i.lastComment ? `latest of ${i.comments} comment${i.comments === 1 ? "" : "s"}` : void 0, children: s ? /* @__PURE__ */ o(_e, { children: s }) : i ? i.lastComment ? /* @__PURE__ */ o("div", { style: { fontSize: b.body, lineHeight: 1.55 }, children: /* @__PURE__ */ o(St, { content: i.lastComment.body }) }) : /* @__PURE__ */ o("span", { style: { ...G, fontSize: b.small }, children: "Closed with no comment." }) : /* @__PURE__ */ o("span", { style: { ...G, fontSize: b.small }, children: "Loading…" }) }),
    /* @__PURE__ */ o(vt, { title: g ? "What it asked" : "What it asks", defaultOpen: !g, children: s ? /* @__PURE__ */ o(_e, { children: s }) : i ? i.body.trim() ? /* @__PURE__ */ o("div", { style: { fontSize: b.body, lineHeight: 1.55 }, children: /* @__PURE__ */ o(St, { content: i.body }) }) : /* @__PURE__ */ o("span", { style: { ...G, fontSize: b.small }, children: "No description." }) : /* @__PURE__ */ o("span", { style: { ...G, fontSize: b.small }, children: "Loading…" }) })
  ] });
}
const Yo = (e) => `${e.ticket ?? e.stage}${e.skill ? `/${e.skill}` : ""}@${e.at}`;
function Uo(e, t, i, r, s = {}) {
  const f = [], p = [], g = new Set(s.unstarted ?? []), h = (n, c) => {
    const I = c ? r[c] : void 0;
    if (I)
      return n.replace === I || c && g.has(c) ? I : null;
  }, l = (n, c) => c ? { ...n, replace: c } : n, a = (n) => (s.prs ?? []).some((c) => c.state === "OPEN" && ((c.tickets ?? []).includes(n) || (c.refs ?? []).includes(n)));
  for (const n of e) {
    const c = Yo(n);
    if (!(t(c) || f.includes(c))) {
      if (f.push(c), n.ticket != null) {
        const I = i.find((A) => A.number === n.ticket);
        if (!I) continue;
        const B = n.skill === "kipo-review";
        if ((I.state === "done" || I.state === "blocked") && !(B && a(I.number))) continue;
        if (B) {
          const A = h(n, `review-t${I.number}`);
          A !== null && p.push(l({ id: c, kind: "review", t: I.number }, A));
        } else {
          const A = h(n, I.sessionKey);
          A !== null && p.push(l({ id: c, kind: "tile", tile: I, skill: n.skill && !n.skill.startsWith("kipo-") ? n.skill : null }, A));
        }
      } else if (n.stage) {
        const I = h(n, n.stage);
        I !== null && p.push(l({ id: c, kind: "stage", column: n.stage, skill: n.skill && n.skill !== `kipo-${n.stage}` ? n.skill : null }, I));
      }
    }
  }
  return { fresh: f, starts: p };
}
const Qo = (e) => `[KiPo] Carry on: ${e}. Re-read your ticket, its PR and comments, and your state file, then continue from where you stopped; report when you finish or block.`, Xo = (e, t) => `[KiPo] Woke ${e}: ${t}`;
function Vo(e) {
  var i;
  if (!e) return null;
  const t = (i = e.messages) == null ? void 0 : i[e.messages.length - 1];
  return {
    at: (t == null ? void 0 : t.ts) || null,
    running: typeof e.running == "boolean" ? e.running : null,
    agent: t != null && t.role ? t.role !== "user" && t.role !== "system" : null
  };
}
const Zo = (e) => e.filter((t) => t.status === "open" && t.key !== "conductor");
function ei(e, t, i) {
  return e.filter((r) => {
    var s;
    return ((s = r.stall) == null ? void 0 : s.state) === "stalled" && r.key !== "conductor" && r.slot !== t && !i(`${r.key}/${r.stall.id}`);
  });
}
const xt = (e) => e.kind === "ticket" ? `build-t${e.t}` : e.kind === "spec" ? "build-spec" : e.kind === "decision" ? `shape-t${e.t}` : e.kind === "review" ? `review-t${e.t}` : e.kind === "stage" ? e.column : "conductor";
function ti({ repo: e, number: t, active: i, autoStart: r, spineHost: s, spineCompact: f, onRemoved: p, onChanged: g, onNeeds: h }) {
  var _t, Gt;
  const l = At(), a = `effort:${e}#${t}`, [n, c] = W(() => st(a)), [I, B] = W(""), [A, K] = W(""), [E, N] = W(() => st(`${a}:focus`) ?? { kind: "column" });
  Y(() => {
    lt(`${a}:focus`, E);
  }, [a, E]);
  const [H, ee] = W(!1), [re, M] = W(!1), D = ao("chain", 100, 0.75), x = Ne(() => {
    ge.getInitiative(e, t).then((u) => {
      c(u), lt(a, u), B("");
    }).catch((u) => B(Ie(u)));
  }, [e, t, a]);
  Y(() => {
    if (x(), !i) return;
    const u = setInterval(x, 5e3);
    return () => clearInterval(u);
  }, [x, i]);
  const O = n == null ? void 0 : n.column;
  Y(() => {
    K("");
  }, [O, E]);
  const se = ye(O);
  Y(() => {
    if (O === void 0 || se.current === O) {
      se.current = O;
      return;
    }
    const u = se.current !== void 0;
    se.current = O, u && N({ kind: "column" });
  }, [O]);
  const de = n ? xt(E) : null, fe = n && de ? n.sessions[de] ?? null : null, _ = fe && !De(fe) ? fe : null, oe = n && E.kind === "ticket" ? n.tickets.find((u) => u.number === E.t) ?? null : null, ne = async (u = null, v, q = !0, $ = !1) => {
    if (!n) return;
    const w = v ?? E;
    ee(!0), K("");
    try {
      const S = w.kind === "ticket" ? { column: "build", ticket: w.t, skill: u ?? "implement" } : w.kind === "spec" ? { column: "build", mode: "implement-spec", skill: u ?? "implement-spec" } : w.kind === "decision" ? { column: "shape", ticket: w.t, skill: u } : w.kind === "review" ? { column: "review", ticket: w.t, skill: u } : w.kind === "stage" ? { column: w.column, skill: u } : { column: n.column, mode: "conductor" }, R = await ge.startSession(e, t, $ ? { ...S, replace: !0 } : S), C = w.kind === "ticket" ? `${n.title}: #${w.t}` : w.kind === "spec" ? `${n.title}: implement-spec` : w.kind === "decision" ? `${n.title}: decision #${w.t}` : w.kind === "review" ? `${n.title}: review #${w.t}` : w.kind === "stage" ? `${n.title}: ${yt[w.column]}` : `${n.title}: conductor`;
      R.existing ? await Ye(l, e, t, R.slotName, R.seed) : await wo(l, e, t, R.slotName, R.seed, C, R.agent), R.key && await ge.sessionStarted(e, t, R.key).catch(() => ge.sessionStarted(e, t, R.key)).catch(() => {
      }), v && q && N(v), q && (x(), g());
    } catch (S) {
      K(
        S instanceof It && S.code === "ticket_blocked" ? S.message : `Couldn't start the conversation: ${Ie(S)}`
      );
    } finally {
      ee(!1);
    }
  }, y = (u) => u.lane === "deliver" ? { kind: "ticket", t: u.number } : { kind: "decision", t: u.number }, j = (u) => u.lane === "deliver" ? "implement" : u.type === "research" ? "research" : u.type === "prototype" ? "prototype" : u.type === "issue" ? "triage" : null, [P, L] = W(null), ie = (u) => {
    N(y(u));
  }, J = n != null && n.frontier && (E.kind === "ticket" || E.kind === "decision") ? n.frontier.tiles.find((u) => u.number === E.t) ?? null : null, [ue, U] = W({}), [ke, Ee] = W({}), [Se, Ce] = W(null), [T, F] = W({});
  Y(() => {
    let u = !0;
    const v = () => (ct(), l.get("/api/chat/slots").then(($) => {
      !u || !Array.isArray($) || (Ce(new Set($.filter((w) => w.key).map((w) => w.key))), F(Object.fromEntries($.filter((w) => w.key).map((w) => [w.key, w]))));
    }).catch(() => {
    }));
    if (v(), !i) return () => {
      u = !1;
    };
    const q = setInterval(v, 5e3);
    return () => {
      u = !1, clearInterval(q);
    };
  }, [l, i]);
  const pe = _ && !(Se !== null && !Se.has(_)) ? _ : null;
  Y(() => {
    ri(pe);
  }, [pe]);
  const ce = ft(
    () => {
      var u;
      return (((u = n == null ? void 0 : n.frontier) == null ? void 0 : u.tiles) ?? []).filter((v) => v.sessionKey && (n == null ? void 0 : n.sessions[v.sessionKey]));
    },
    [n]
  );
  Y(() => {
    if (!ce.length) {
      U({}), Ee({});
      return;
    }
    let u = !0;
    const v = (w) => {
      const S = (w == null ? void 0 : w.content) ?? (w == null ? void 0 : w.text), R = typeof S == "string" ? S : Array.isArray(S) ? S.map((Z) => typeof Z == "string" ? Z : (Z == null ? void 0 : Z.text) ?? "").join(" ") : null, C = R == null ? void 0 : R.replace(/\s+/g, " ").trim();
      return C ? C.slice(0, 140) : null;
    }, q = async () => {
      let w = /* @__PURE__ */ new Map();
      try {
        const S = await l.get("/api/chat/slots");
        u && Array.isArray(S) && (w = new Map(S.filter((R) => R.key).map((R) => [R.key, R])));
      } catch {
      }
      Promise.all(ce.map((S) => {
        const R = n.sessions[S.sessionKey], C = w.get(R);
        return l.get(`/api/chat/slots/${encodeURIComponent(R)}?limit=1`).then((Z) => {
          var Jt;
          const Ke = (Jt = Z == null ? void 0 : Z.messages) == null ? void 0 : Jt[Z.messages.length - 1], le = (C == null ? void 0 : C.pending_approval) ?? (Z == null ? void 0 : Z.pending_approval), Be = (C == null ? void 0 : C.needs_input) ?? (Z == null ? void 0 : Z.needs_input), pt = (C == null ? void 0 : C.running) ?? (Z == null ? void 0 : Z.running), Ft = le ? "approval" : Be ? "input" : null, qn = { at: (Ke == null ? void 0 : Ke.ts) ?? null, line: Ke && Ke.role !== "user" ? v(Ke) : null, needs: Ft }, _n = Ft ? "attention" : pt ? "running" : S.state === "done" ? null : "waiting";
          return [S.number, _n, qn];
        }).catch(() => null);
      })).then((S) => {
        if (!u) return;
        const R = {}, C = {};
        for (const Z of S)
          Z && (Z[1] && (R[Z[0]] = Z[1]), C[Z[0]] = Z[2]);
        U(R), Ee(C);
      });
    };
    if (q(), !i) return () => {
      u = !1;
    };
    const $ = setInterval(q, 5e3);
    return () => {
      u = !1, clearInterval($);
    };
  }, [l, ce, i, n]);
  const [k, te] = ft(() => {
    const u = { ...ue }, v = { ...ke };
    for (const q of Object.keys((n == null ? void 0 : n.sessions) ?? {})) {
      const $ = q.match(/^(?:build|shape|review)-t(\d+)$/);
      if (!$) continue;
      const w = n.sessions[q];
      if (!w || De(w)) continue;
      const S = T[w], R = S != null && S.pending_approval ? "approval" : S != null && S.needs_input ? "input" : null;
      if (!R) continue;
      const C = Number($[1]);
      u[C] = "attention", v[C] = { ...v[C] ?? { at: null, line: null }, needs: R };
    }
    return [u, v];
  }, [ue, ke, T, n]), me = ft(() => {
    var S, R, C, Z, Ke;
    if (!n) return [];
    const u = (le, Be) => ((le == null ? void 0 : le.decisions) ?? []).filter((pt) => Wt(pt) && !(Be && Dt(Be, pt.id))).length, v = /* @__PURE__ */ new Set(), q = [], $ = (le) => {
      const Be = xt(le);
      v.has(Be) || (v.add(Be), q.push(le));
    }, w = (le) => {
      var Be;
      return (Be = le.sessionKey) != null && Be.startsWith("review-t") ? { kind: "review", t: le.number } : le.lane === "deliver" ? { kind: "ticket", t: le.number } : { kind: "decision", t: le.number };
    };
    u(((S = n.sessionStates) == null ? void 0 : S.conductor) ?? n.state, n.sessions.conductor) && $({ kind: "column" });
    for (const le of ((R = n.frontier) == null ? void 0 : R.tiles) ?? [])
      le.state === "done" || !le.sessionKey || (u((C = n.sessionStates) == null ? void 0 : C[le.sessionKey], n.sessions[le.sessionKey]) || k[le.number] === "attention" || le.state === "you") && $(w(le));
    for (const le of ["plan", "review", "done", "intake", "shape", "grill"])
      n.sessions[le] && u((Z = n.sessionStates) == null ? void 0 : Z[le], n.sessions[le]) && $({ kind: "stage", column: le });
    return n.sessions["build-spec"] && u((Ke = n.sessionStates) == null ? void 0 : Ke["build-spec"], n.sessions["build-spec"]) && $({ kind: "spec" }), q;
  }, [n, k]), ve = me.length;
  Y(() => {
    h == null || h(ve);
  }, [ve, h]), Y(() => () => {
    h == null || h(0);
  }, [h]);
  const be = async (u) => {
    for (let v = 0; v < u.length; v++)
      L(`Starting ${v + 1} of ${u.length}…`), await ne(j(u[v]), y(u[v]), !1);
    L(null), x(), g();
  }, We = `kipo.autopilot:${e}#${t}`, [je, Ge] = W(() => localStorage.getItem(We) === "1"), Me = (u) => {
    Ge(u), localStorage.setItem(We, u ? "1" : "0");
  }, Pe = ye(/* @__PURE__ */ new Set());
  Y(() => {
    if (!je || !i || P || !(n != null && n.frontier)) return;
    const u = n.frontier.tiles.filter((v) => v.lane === "deliver" && v.state === "afk" && !v.sessionKey && !Pe.current.has(v.number));
    u.length && (u.forEach((v) => Pe.current.add(v.number)), be(u));
  }, [je, i, P, n]);
  const Te = `kipo.dispatched:${e}#${t}`, He = ye(/* @__PURE__ */ new Set()), Le = (u) => {
    He.current.delete(u);
    try {
      const v = JSON.parse(localStorage.getItem(Te) || "[]");
      localStorage.setItem(Te, JSON.stringify(v.filter((q) => q !== u)));
    } catch {
    }
  };
  Y(() => {
    var w, S;
    if (!i || H || P || !(n != null && n.frontier)) return;
    const u = ((S = (w = n.sessionStates) == null ? void 0 : w.conductor) == null ? void 0 : S.dispatch) ?? [];
    let v = [];
    try {
      v = JSON.parse(localStorage.getItem(Te) || "[]");
    } catch {
      v = [];
    }
    const { fresh: q, starts: $ } = Uo(
      u,
      (R) => v.includes(R) || He.current.has(R),
      n.frontier.tiles,
      n.sessions,
      { prs: [...n.prs, ...n.refPrs ?? []], unstarted: ci(n) }
    );
    if (q.length) {
      for (const R of q)
        He.current.add(R), v.push(R);
      try {
        localStorage.setItem(Te, JSON.stringify(v.slice(-300)));
      } catch {
      }
      $.length && (async () => {
        for (const R of $) {
          if (R.replace && !gn(n, R.replace) && !await rn(l, e, t, R.replace)) {
            Le(R.id);
            continue;
          }
          const C = !!R.replace;
          R.kind === "tile" ? await ne(R.skill ?? j(R.tile), y(R.tile), !1, C) : R.kind === "review" ? await ne(null, { kind: "review", t: R.t }, !1, C) : await ne(R.skill, { kind: "stage", column: R.column }, !1, C);
        }
        x(), g();
      })();
    }
  }, [i, H, P, n]);
  const et = `kipo.restarted:${e}#${t}`;
  Y(() => {
    if (!i || H || P || !(n != null && n.closing)) return;
    let u = [];
    try {
      u = JSON.parse(localStorage.getItem(et) || "[]");
    } catch {
      u = [];
    }
    const q = n.closing.filter((S) => S.started === !1 && S.key !== "conductor" && !u.includes(S.slot)).map((S) => [S, fn(S.key)]).find(([, S]) => S);
    if (!q) return;
    const [$, w] = q;
    try {
      localStorage.setItem(et, JSON.stringify([...u, $.slot].slice(-200)));
    } catch {
    }
    (async () => {
      var R;
      if (!gn(n, $.slot) && !await rn(l, e, t, $.slot)) return;
      const S = (R = n.frontier) == null ? void 0 : R.tiles.find((C) => (w.kind === "ticket" || w.kind === "decision") && C.number === w.t);
      await ne(S ? j(S) : null, w, !1, !0), x(), g();
    })();
  }, [i, H, P, n]);
  const xe = n != null && n.sessions.conductor && !De(n.sessions.conductor) ? n.sessions.conductor : null, m = ((n == null ? void 0 : n.closing) ?? []).filter((u) => {
    var v;
    return ((v = u.stall) == null ? void 0 : v.state) === "stuck";
  }).map((u) => u.key), Q = n != null && n.frontier ? JSON.stringify({
    t: n.frontier.tiles.map((u) => [u.number, u.state]),
    p: n.prs.map((u) => [u.number, u.state]),
    ...m.length ? { s: m } : {}
  }) : "";
  Y(() => {
    if (!Q || !xe || !i) return;
    const u = `kipo.conductorSaw:${e}#${t}`, v = localStorage.getItem(u);
    if (v === Q) return;
    if (v === null) {
      localStorage.setItem(u, Q);
      return;
    }
    const q = [];
    try {
      const $ = JSON.parse(v), w = JSON.parse(Q), S = new Map($.t), R = new Map($.p);
      for (const [C, Z] of w.t) S.get(C) !== Z && q.push(`#${C} ${S.get(C) ?? "new"} → ${Z}`);
      for (const [C, Z] of w.p) R.get(C) !== Z && q.push(`PR #${C} ${(R.get(C) ?? "new").toLowerCase()} → ${Z.toLowerCase()}`);
      for (const C of w.s ?? []) ($.s ?? []).includes(C) || q.push(`${C} stuck (woken twice, no answer)`);
    } catch {
    }
    (async () => {
      try {
        const $ = await l.get(`/api/chat/slots/${encodeURIComponent(xe)}?limit=1`);
        if ($ != null && $.running) return;
        await Ye(
          l,
          e,
          t,
          xe,
          `[KiPo] Frontier changed${q.length ? `: ${q.slice(0, 12).join("; ")}` : ""}. Run the frontier and carry on.`
        ), localStorage.setItem(u, Q);
      } catch {
      }
    })();
  }, [Q, xe, i]), Y(() => {
    const u = n == null ? void 0 : n.reports;
    if (!u || !xe || !i) return;
    const v = `kipo.reportsSent:${e}#${t}`, q = Number(localStorage.getItem(v) || "0"), $ = u.reports.filter((w) => w.id > Math.max(q, u.read));
    $.length && (async () => {
      try {
        const w = await l.get(`/api/chat/slots/${encodeURIComponent(xe)}?limit=1`);
        if (w != null && w.running) return;
        const S = (C) => {
          var Z;
          return `${C.event}: ${C.text}${(Z = C.items) != null && Z.length ? ` (${C.items.join("; ")})` : ""}`;
        }, R = $.length === 1 ? `[KiPo] Report from ${$[0].from}: ${S($[0])}` : `[KiPo] Reports from the sessions:
${$.slice(-12).map((C) => `- ${C.from} ${S(C)}`).join(`
`)}`;
        await Ye(l, e, t, xe, `${R}
Run the frontier and carry on.`), localStorage.setItem(v, String($[$.length - 1].id));
      } catch {
      }
    })();
  }, [n, xe, i]);
  const X = (u, v) => {
    if (n) {
      if (n.sessions[u]) {
        N({ kind: "stage", column: u });
        return;
      }
      ne(v, { kind: "stage", column: u });
    }
  }, V = () => X("plan", "to-spec"), Qe = () => X("review", null), ze = () => X("done", "retro"), Fe = async () => {
    if (n) {
      M(!0), K("");
      try {
        n.column !== "done" && await ge.advance(e, t, !0, "done"), await ge.advance(e, t, !0, null), await sn(l, e, t, Object.values(n.sessions), null), p();
      } catch (u) {
        K(`Couldn't close it: ${Ie(u)}`), M(!1);
      }
    }
  }, Xe = ye(!1);
  Y(() => {
    if (!(n != null && n.closing) || !i || Xe.current) return;
    const u = n.closing.filter((v) => v.status === "closable");
    u.length && (Xe.current = !0, sn(l, e, t, u.map((v) => v.slot), _).then((v) => {
      const q = u.filter(($) => v.includes($.slot)).map(($) => $.key);
      return q.length ? ge.sessionsClosed(e, t, q).then(() => x()) : void 0;
    }).catch(() => {
    }).finally(() => {
      Xe.current = !1;
    }));
  }, [l, n, i, _]);
  const he = JSON.stringify(Zo((n == null ? void 0 : n.closing) ?? []).filter((u) => !De(u.slot)).map((u) => [u.key, u.slot]));
  Y(() => {
    const u = JSON.parse(he);
    if (!i || !u.length) return;
    let v = !0;
    const q = () => {
      Promise.all(u.map(
        ([w, S]) => l.get(`/api/chat/slots/${encodeURIComponent(S)}?limit=1`).then((R) => [w, Vo(R)]).catch(() => null)
      )).then((w) => {
        if (!v) return;
        const S = Object.fromEntries(w.filter((R) => R && R[1]).map((R) => [R[0], R[1]]));
        Object.keys(S).length && ge.sessionsActivity(e, t, S).catch(() => {
        });
      });
    };
    q();
    const $ = setInterval(q, 3e4);
    return () => {
      v = !1, clearInterval($);
    };
  }, [l, he, i, e, t]);
  const $e = `kipo.woke:${e}#${t}`, Je = `kipo.wokeNotes:${e}#${t}`, tt = ye(!1);
  Y(() => {
    if (!(n != null && n.closing) || !i || tt.current) return;
    let u = [];
    try {
      u = JSON.parse(localStorage.getItem($e) || "[]");
    } catch {
      u = [];
    }
    let v = [];
    try {
      v = JSON.parse(localStorage.getItem(Je) || "[]");
    } catch {
      v = [];
    }
    const q = ei(n.closing, _, ($) => u.includes($)).filter(($) => !De($.slot));
    !q.length && !(v.length && xe) || (tt.current = !0, (async () => {
      for (const $ of q) {
        const w = $.stall;
        try {
          const S = await l.get(`/api/chat/slots/${encodeURIComponent($.slot)}?limit=1`);
          if (S != null && S.running) continue;
          await Ye(l, e, t, $.slot, Qo(w.why)), u = [...u, `${$.key}/${w.id}`].slice(-300), localStorage.setItem($e, JSON.stringify(u)), v = [...v, Xo($.key, w.why)], localStorage.setItem(Je, JSON.stringify(v)), await ge.sessionsWoken(e, t, $.key, w.id ?? "", w.why);
        } catch {
        }
      }
      if (v.length && xe)
        try {
          const $ = await l.get(`/api/chat/slots/${encodeURIComponent(xe)}?limit=1`);
          $ != null && $.running || (await Ye(l, e, t, xe, `${v.slice(-12).join(`
`)}
Run the frontier and carry on.`), localStorage.setItem(Je, "[]"));
        } catch {
        }
      q.length && x();
    })().finally(() => {
      tt.current = !1;
    }));
  }, [l, n, i, _, xe]);
  const Pt = ye(!1);
  Y(() => {
    !r || Pt.current || !n || (Pt.current = !0, n.sessions[n.column] || ne());
  }, [r, n]);
  const Lt = ye(null), En = () => {
    var u, v;
    try {
      (v = (u = Lt.current) == null ? void 0 : u.contentWindow) == null || v.dispatchEvent(new Event("toggle-activity-panel"));
    } catch {
    }
  }, [nt, Wn] = W(!1), [Bt, Mn] = W(0), Hn = Ne((u) => Mn((v) => Math.abs(v - u) > 4 ? u : v), []), [jt, Nn] = W(128), Dn = Ne((u) => Nn((v) => Math.abs(v - u) > 4 ? u : v), []);
  if (!n)
    return /* @__PURE__ */ o("div", { style: { flex: 1, padding: 24 }, children: I ? /* @__PURE__ */ o(_e, { children: I }) : /* @__PURE__ */ o("span", { style: { ...G, fontSize: b.body }, children: "Loading…" }) });
  const ot = de ? ((_t = n.sessionStates) == null ? void 0 : _t[de]) ?? null : n.state, Kt = (ot == null ? void 0 : ot.skillsUsed) ?? [], Pn = () => {
    if (E.kind !== "column") {
      N({ kind: "column" });
      return;
    }
    if (!me.length) return;
    const u = me.findIndex((v) => xt(v) === de);
    N(me[(u + 1) % me.length]);
  }, Ln = J ? J.state === "done" : !!fe && De(fe), Ve = E.kind === "column" ? ot ?? n.state : ot, qt = (u) => {
    var q, $;
    const v = u.match(/^(build|shape|review)-t(\d+)$/);
    if (v) {
      const w = ($ = (q = n.frontier) == null ? void 0 : q.tiles) == null ? void 0 : $.find((R) => R.number === Number(v[2]));
      return `${v[1] === "review" ? "Review" : v[1] === "build" ? "Build" : "Shape"} #${v[2]}${w != null && w.title ? ` · ${w.title}` : ""}`;
    }
    return u === "build-spec" ? "Build: the spec" : u === "conductor" ? "Conductor" : yt[u] ?? u;
  }, Bn = new Set((((Gt = n.frontier) == null ? void 0 : Gt.tiles) ?? []).filter((u) => u.state === "done" && u.sessionKey).map((u) => u.sessionKey)), jn = (() => {
    var q, $;
    if (E.kind !== "column")
      return Ln || !_ ? [] : ((Ve == null ? void 0 : Ve.decisions) ?? []).map((w) => ({ slot: _, d: w }));
    const u = [], v = n.sessions.conductor;
    if (v && !De(v)) for (const w of (Ve == null ? void 0 : Ve.decisions) ?? []) u.push({ slot: v, d: w });
    for (const w of Object.keys(n.sessions)) {
      if (w === "conductor" || Bn.has(w)) continue;
      const S = n.sessions[w];
      if (!(!S || De(S)))
        for (const R of (($ = (q = n.sessionStates) == null ? void 0 : q[w]) == null ? void 0 : $.decisions) ?? []) u.push({ slot: S, from: qt(w), d: R });
    }
    return u;
  })(), Kn = (() => {
    if (E.kind !== "column") return [];
    const u = /* @__PURE__ */ new Set(), v = [];
    for (const q of Object.keys(n.sessions)) {
      const $ = n.sessions[q];
      if (!$ || $ === pe || De($) || u.has($)) continue;
      const w = T[$];
      if (!(w != null && w.pending_approval)) continue;
      u.add($);
      const S = w.pending_approval_info;
      v.push({
        key: q,
        slot: $,
        from: qt(q),
        tool: (S == null ? void 0 : S.tool) || "a tool call",
        input: S == null ? void 0 : S.tool_input,
        purpose: S == null ? void 0 : S.tool_purpose
      });
    }
    return v;
  })();
  return /* @__PURE__ */ d("div", { style: { flex: 1, minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column" }, children: [
    /* @__PURE__ */ o("style", { children: "@keyframes kipo-pulse{0%,100%{opacity:1}50%{opacity:.35}}.kipo-pulse{animation:kipo-pulse 1.2s ease-in-out infinite}" }),
    /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "6px 12px", borderBottom: "1px solid var(--border)", minWidth: 0 }, children: [
      /* @__PURE__ */ d("span", { style: { ...Re, fontSize: b.small, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }, title: n.title, children: [
        "#",
        n.number,
        " ",
        n.title
      ] }),
      (n.kind === "map" || n.mapIssue) && /* @__PURE__ */ o(
        "a",
        {
          href: `https://github.com/${n.repo}/issues/${n.kind === "map" ? n.number : n.mapIssue}`,
          target: "_blank",
          rel: "noreferrer",
          title: "Open the wayfinder map on GitHub",
          style: { textDecoration: "none", display: "inline-flex" },
          children: /* @__PURE__ */ o(Rt, { kind: n.kind, map: n.kind === "map" ? n.number : n.mapIssue })
        }
      ),
      /* @__PURE__ */ o("span", { style: { flex: 1 } }),
      /* @__PURE__ */ o("span", { style: { ...G, fontSize: b.tiny, whiteSpace: "nowrap" }, title: n.repoPath, children: n.repo })
    ] }),
    A && /* @__PURE__ */ o("div", { style: { padding: "6px 12px 0" }, children: /* @__PURE__ */ o(_e, { children: A }) }),
    (() => {
      var R;
      const u = /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "5px 16px", borderBottom: "1px solid var(--border)", minWidth: 0, minHeight: 30 }, children: [
        /* @__PURE__ */ o("span", { style: { ..._ ? G : Re, fontSize: _ ? b.small : b.body, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }, children: J ? `#${J.number}${_ ? "" : ` ${J.title}`}` : E.kind === "column" ? "Conductor" : n.title }),
        _ && Kt.length > 0 && /* @__PURE__ */ o(ai, { skills: Kt }),
        /* @__PURE__ */ o("span", { style: { flex: 1 } }),
        J && (n.frontier ? zt(n.frontier.tiles, J.number).length > 1 : !1) && /* @__PURE__ */ d(
          "button",
          {
            type: "button",
            onClick: () => Wn((C) => !C),
            "aria-pressed": nt,
            title: "Show or hide this ticket's map — what it waits on and what it unblocks",
            "aria-label": "Show or hide the map",
            style: {
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              height: 24,
              padding: "0 8px",
              borderRadius: 6,
              background: nt ? "var(--bg-elevated)" : "transparent",
              color: nt ? "var(--text)" : "var(--muted)",
              cursor: "pointer",
              flexShrink: 0,
              fontSize: b.small,
              border: `1px solid ${nt ? "var(--border)" : "transparent"}`
            },
            children: [
              /* @__PURE__ */ o(Vn, { size: 14 }),
              " Map"
            ]
          }
        ),
        _ && /* @__PURE__ */ o(
          "button",
          {
            type: "button",
            onClick: En,
            title: "Show or hide the side panel — browser, Changes, Terminal, Subagents",
            "aria-label": "Show or hide the side panel",
            style: {
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 24,
              height: 24,
              borderRadius: 6,
              background: "transparent",
              color: "var(--muted)",
              cursor: "pointer",
              flexShrink: 0
            },
            onMouseEnter: (C) => {
              C.currentTarget.style.background = "var(--bg-hover, var(--bg-elevated))", C.currentTarget.style.color = "var(--text)";
            },
            onMouseLeave: (C) => {
              C.currentTarget.style.background = "transparent", C.currentTarget.style.color = "var(--muted)";
            },
            children: /* @__PURE__ */ o(Zn, { size: 15 })
          }
        )
      ] }), v = J && (J.state === "you" || J.state === "afk"), q = !!_ && Se !== null && !Se.has(_), $ = _ && q ? /* @__PURE__ */ o(_o, { slot: _, active: i, ended: !0 }) : _ ? (
        // The card sits `composerH` up, so the transcript must clear the
        // composer, the card, and a gap above it.
        /* @__PURE__ */ o(
          si,
          {
            slotKey: _,
            frameRef: Lt,
            padBottom: Bt ? jt + Bt + 24 : 0,
            onComposerH: Dn
          },
          _
        )
      ) : J ? (
        // No live conversation: the ticket's own details fill the centre
        // (where the chat would be), since there's no chat and no panel.
        /* @__PURE__ */ d("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", scrollbarWidth: "thin" }, children: [
          v && /* @__PURE__ */ d("div", { style: { display: "flex", gap: 10, alignItems: "center", justifyContent: "center", padding: "16px", borderBottom: "1px solid var(--border)" }, children: [
            /* @__PURE__ */ o(Ae, { primary: !0, disabled: H, onClick: () => ne(j(J)), children: H ? "Starting…" : ((R = An[J.type]) == null ? void 0 : R.action) ?? "Start this ticket" }),
            hn(J, null).map((C) => /* @__PURE__ */ d(
              "button",
              {
                type: "button",
                disabled: H,
                onClick: () => ne(C.skill),
                title: Et[C.skill],
                style: { background: "transparent", padding: 0, color: "var(--accent)", cursor: H ? "default" : "pointer", fontSize: b.small },
                children: [
                  "/",
                  C.skill,
                  " ",
                  /* @__PURE__ */ o("span", { style: G, children: C.label })
                ]
              },
              C.skill
            ))
          ] }),
          /* @__PURE__ */ o(Jo, { detail: n, tile: J })
        ] })
      ) : /* @__PURE__ */ o(
        li,
        {
          detail: n,
          focus: E,
          ticket: oe,
          tile: null,
          starting: H,
          onStart: () => ne(null),
          alternatives: hn(null, E.kind === "column" ? n.column : null),
          onSkill: (C) => ne(C)
        }
      ), w = J && n.frontier ? zt(n.frontier.tiles, J.number) : [], S = s ? eo(
        /* @__PURE__ */ o(
          Ao,
          {
            detail: n,
            statuses: k,
            activity: te,
            busy: re || H || !!P,
            autopilot: je,
            selectedKey: de,
            embedded: !0,
            compact: f,
            onAutopilot: Me,
            onOpenTile: ie,
            onOpenConversation: (C) => N(C === "build-spec" ? { kind: "spec" } : /^review-t\d+$/.test(C) ? { kind: "review", t: Number(C.slice(8)) } : { kind: "stage", column: C }),
            onSelectConductor: () => N({ kind: "column" }),
            onJumpQuestions: Pn,
            onHandover: V,
            onReview: Qe,
            onRetro: ze,
            onClose: Fe
          }
        ),
        s
      ) : null;
      return /* @__PURE__ */ d("div", { style: { flex: 1, minHeight: 0, display: "flex" }, children: [
        S,
        /* @__PURE__ */ d("section", { style: { flex: "1 1 0", minWidth: 360, minHeight: 0, display: "flex", flexDirection: "column" }, children: [
          u,
          J && w.length > 1 && nt && /* @__PURE__ */ d(we, { children: [
            /* @__PURE__ */ d("div", { ref: D.ref, style: { ...D.style }, children: [
              /* @__PURE__ */ o("div", { style: { padding: "6px 16px 0", fontSize: b.tiny, fontWeight: 700, letterSpacing: ".05em", textTransform: "uppercase", color: "var(--muted)" }, children: "Where it sits" }),
              /* @__PURE__ */ o(Ko, { tiles: w, focus: J.number, onOpen: ie, labeled: !0, dimOthers: !1, statuses: ue, down: !0 })
            ] }),
            /* @__PURE__ */ o(
              xn,
              {
                direction: "horizontal",
                label: "Resize the ticket's map and its conversation",
                onDrag: D.onDrag,
                onReset: D.reset
              }
            )
          ] }),
          /* @__PURE__ */ d("div", { style: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column", position: "relative" }, children: [
            $,
            /* @__PURE__ */ o(
              Go,
              {
                repo: e,
                number: t,
                items: jn,
                prompts: Kn,
                onOpenPrompt: (C) => N(fn(C) ?? { kind: "column" }),
                onError: K,
                onSize: Hn,
                bottomOffset: jt + 10
              },
              de ?? "none"
            )
          ] })
        ] })
      ] });
    })()
  ] });
}
function pn(e) {
  const t = (f) => typeof f == "string" && /(^|_)kipo-/.test(f), i = (f) => f === e || f.endsWith(`_${e}`), r = (f) => t(f) ? f : f && typeof f == "object" && t(f.key) ? f.key : null, s = (f) => {
    let p = !1;
    if (Array.isArray(f))
      for (let g = f.length - 1; g >= 0; g--) {
        const h = r(f[g]);
        h !== null && !i(h) ? (f.splice(g, 1), p = !0) : s(f[g]) && (p = !0);
      }
    else if (f && typeof f == "object")
      for (const g of Object.values(f)) s(g) && (p = !0);
    return p;
  };
  for (const f of [window.localStorage, window.sessionStorage])
    try {
      for (const p of Object.keys(f)) {
        const g = f.getItem(p);
        if (!g || !g.includes("kipo-") || g[0] !== "[" && g[0] !== "{") continue;
        let h;
        try {
          h = JSON.parse(g);
        } catch {
          continue;
        }
        s(h) && f.setItem(p, JSON.stringify(h));
      }
    } catch {
    }
}
function ni(e) {
  const t = [...e.querySelectorAll("[data-session-window]")];
  if (t.length < 2) {
    for (const s of t) s.style.display === "none" && (s.style.display = "");
    return !1;
  }
  const i = t[t.length - 1];
  let r = !1;
  for (const s of t) {
    const f = s === i ? "" : "none";
    s.style.display !== f && (s.style.display = f, r = !0);
  }
  return r;
}
let oi = 0;
const ii = () => ++oi;
let Ot = null;
function ri(e) {
  Ot = e, ct();
}
function ct() {
  try {
    const e = [...document.querySelectorAll("iframe[data-kipo-frame]")];
    let t = null, i = -1;
    if (Ot !== null)
      for (const r of e) {
        if (r.getAttribute("data-kipo-frame") !== Ot) continue;
        const s = Number(r.getAttribute("data-kipo-gen") ?? "0");
        s >= i && (i = s, t = r);
      }
    for (const r of e) {
      const s = r === t ? "" : "none";
      r.style.display !== s && (r.style.display = s);
    }
  } catch {
  }
}
function si({ slotKey: e, frameRef: t, padBottom: i = 0, onComposerH: r }) {
  const s = `/popout/chat?sid=${encodeURIComponent(e)}`, f = ye(null), p = ye(i);
  p.current = i;
  const g = Ne(() => {
    var l;
    try {
      const a = (l = t.current) == null ? void 0 : l.contentDocument;
      if (!a) return;
      let n = a.getElementById("kipo-qcard-css");
      !n && a.head && (n = a.createElement("style"), n.id = "kipo-qcard-css", a.head.appendChild(n));
      const c = p.current ? ".followup-chip{display:none !important}" : "";
      if (n && n.textContent !== c && (n.textContent = c), r) {
        const A = a.querySelector('[data-testid="composer-dock-root"]') ?? a.querySelector('[data-testid="composer-dock"]'), K = A ? Math.round(A.getBoundingClientRect().height) : 0;
        K > 0 && r(K);
      }
      let I = f.current;
      if (!I || !I.isConnected || I.ownerDocument !== a) {
        const A = a.defaultView;
        I = [...a.querySelectorAll("div")].filter((E) => {
          if (E.clientHeight < 200) return !1;
          const N = A == null ? void 0 : A.getComputedStyle(E);
          return !!N && (N.overflowY === "auto" || N.overflowY === "scroll");
        }).sort((E, N) => N.clientHeight - E.clientHeight)[0] ?? null, f.current = I;
      }
      if (!I) return;
      const B = p.current ? `${p.current}px` : "";
      I.style.paddingBottom !== B && (I.style.paddingBottom = B);
    } catch {
    }
  }, [t]);
  Y(() => {
    g();
  }, [g, i]), Y(() => {
    pn(e);
  }, [e]), Y(() => {
    const l = t.current;
    return l && l.setAttribute("data-kipo-gen", String(ii())), ct(), () => {
      requestAnimationFrame(ct);
    };
  }, [e, t]);
  const h = () => {
    var a;
    const l = t.current;
    try {
      const n = (a = l == null ? void 0 : l.contentWindow) == null ? void 0 : a.location.pathname;
      if (l && n && !n.startsWith("/popout/chat")) {
        l.src = s;
        return;
      }
      const c = l == null ? void 0 : l.contentDocument;
      if (c && !c.getElementById("kipo-popout-css")) {
        const I = c.createElement("style");
        I.id = "kipo-popout-css", I.textContent = [
          '[title*="main window" i]',
          '[aria-label*="main window" i]',
          '[title*="split view" i]',
          '[aria-label*="split view" i]',
          '[aria-label="Close panel"]',
          '[title="Close panel"]'
        ].join(",") + "{display:none !important}", c.head.appendChild(I);
      }
    } catch {
    }
  };
  return Y(() => {
    const l = [];
    let a = Date.now(), n = 0, c = 0;
    const I = window.setInterval(() => {
      var A, K;
      const B = t.current;
      try {
        const E = (A = B == null ? void 0 : B.contentWindow) == null ? void 0 : A.location.pathname;
        if (B && E && !E.startsWith("/popout/chat")) {
          const H = Date.now();
          for (; l.length && H - l[0] > 6e5; ) l.shift();
          l.length < 5 && (l.push(H), pn(e), B.src = s);
          return;
        }
        ct();
        const N = B == null ? void 0 : B.contentDocument;
        if (N && ni(N), B && N && N.readyState === "complete" && Date.now() - a > 6e3) {
          const H = !!(N.querySelector('[data-testid="composer-dock-root"]') ?? N.querySelector('[data-testid="composer-dock"]')), ee = (((K = N.body) == null ? void 0 : K.innerText) ?? "").trim().length > 0;
          H || !ee ? n = 0 : n ? Date.now() - n > 4e3 && c < 2 && (c += 1, n = 0, a = Date.now(), B.src = s) : n = Date.now();
        }
      } catch {
      }
      p.current && g();
    }, 2e3);
    return () => window.clearInterval(I);
  }, [s, e, t, g]), /* @__PURE__ */ o(
    "iframe",
    {
      ref: t,
      src: s,
      title: "The session in Kiro's chat",
      onLoad: h,
      "data-kipo-frame": e,
      style: { flex: 1, minHeight: 0, width: "100%", border: 0, background: "var(--bg)" }
    }
  );
}
const An = {
  grilling: { what: "Grill", action: "Start the grill", body: "An interview with you to settle this decision. It updates GLOSSARY.md and the ADRs as answers land." },
  prototype: { what: "Prototype", action: "Start a prototype", body: "Throwaway code or an outline to react to, so the decision gets made against something concrete." },
  research: { what: "Research", action: "Run the research", body: "The agent reads primary sources and leaves a cited note on a research branch. No HITL (human-in-the-loop) step." },
  task: { what: "Task", action: "Start this task", body: "Work that has to happen before a decision can be made. The agent does what it can and hands you a checklist for the rest." },
  build: { what: "Build", action: "Implement this ticket", body: "/implement builds this ticket test-first in its own conversation, then reviews it." },
  issue: { what: "Issue", action: "Triage it", body: "A follow-up filed on the map. Triage moves it to an agent-ready brief, or asks you what it needs." }
};
function li({ detail: e, focus: t, ticket: i, tile: r, starting: s, onStart: f, alternatives: p, onSkill: g }) {
  let h, l, a;
  if (r) {
    const n = An[r.type];
    r.state === "done" ? (h = "Closed", l = r.sessionKey ? "Its conversation was closed when the ticket was. How it ended is on the right." : "How it ended is on the right.", a = null) : r.state === "blocked" ? (h = `Waiting on ${r.blockedBy.map((c) => `#${c}`).join(", ")}`, l = "It can start once those are closed.", a = null) : r.state === "review" ? (h = "In review", l = "Its PR is open. The effort's Review merges it once it's clean.", a = null) : (h = "No conversation yet", l = `${r.who === "you" ? "HITL (human in the loop): it needs you." : "Agent (AFK, away from keyboard): an agent can take it on its own."} ${n.body}`, a = n.action);
  } else if (t.kind === "ticket")
    i != null && i.blockedBy.length ? (h = `#${t.t} is waiting on ${i.blockedBy.map((n) => `#${n}`).join(", ")}`, l = "It can start once those are closed.", a = null) : (i == null ? void 0 : i.state) === "CLOSED" ? (h = `#${t.t} is closed`, l = "Nothing left to build on this ticket.", a = null) : (h = `Build #${t.t}`, l = "/implement builds this one ticket test-first in a fresh conversation, then reviews it.", a = "Implement this ticket");
  else if (t.kind === "spec")
    h = "Implement the whole spec", l = "/implement-spec builds every unblocked ticket in parallel on one integration branch, then one review.", a = "Run /implement-spec";
  else if (t.kind === "review")
    h = `Review #${t.t}`, l = "kipo-review reviews this ticket's PR, fixes what it finds, and merges it if it's a two-way door.", a = "Review this ticket";
  else if (t.kind === "decision")
    h = `Decision #${t.t}`, l = "Work through this decision ticket from the map in its own conversation.", a = "Start this decision";
  else if (t.kind === "column")
    h = "Start the conductor", l = "The conductor runs this effort: it reads the frontier from GitHub, starts one stage-skill conversation per open thread, asks you in one batched message, and closes the effort when the frontier is empty. It never does the work itself.", a = "Start the conductor";
  else {
    const n = t.column, c = n === "plan" && e.sessions.grill;
    h = `${yt[n]} hasn't started`, l = c ? "Plan continues the Grill conversation, so the spec and tickets are written with everything it learned." : `${no[n]}`, a = c ? "Continue in the Grill conversation" : `Start ${yt[n]}`;
  }
  return /* @__PURE__ */ o("div", { style: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }, children: /* @__PURE__ */ d("div", { style: { maxWidth: 400, textAlign: "center" }, children: [
    /* @__PURE__ */ o("div", { style: { ...Re, fontSize: b.title }, children: h }),
    /* @__PURE__ */ o("div", { style: { ...G, fontSize: b.body, margin: "6px 0 14px", lineHeight: 1.5 }, children: l }),
    /* @__PURE__ */ o("div", { style: { display: "flex", gap: 10, justifyContent: "center", alignItems: "center" }, children: a && /* @__PURE__ */ o(Ae, { primary: !0, disabled: s, onClick: f, children: s ? "Starting…" : a }) }),
    a && p.map((n) => /* @__PURE__ */ d("div", { style: { marginTop: 10, fontSize: b.small }, children: [
      /* @__PURE__ */ o("span", { style: G, children: "or " }),
      /* @__PURE__ */ d(
        "button",
        {
          type: "button",
          disabled: s,
          onClick: () => g(n.skill),
          title: Et[n.skill],
          style: { background: "transparent", padding: 0, color: "var(--accent)", cursor: s ? "default" : "pointer", fontSize: b.small },
          children: [
            "/",
            n.skill
          ]
        }
      ),
      /* @__PURE__ */ d("span", { style: G, children: [
        " ",
        n.label
      ] })
    ] }, n.skill))
  ] }) });
}
function hn(e, t) {
  return (e ? e.type === "grilling" : t === "grill") ? [{ skill: "grill-me", label: "without writing docs" }] : [];
}
function ai({ skills: e }) {
  return /* @__PURE__ */ d("span", { style: { ...G, fontSize: b.tiny, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }, children: [
    "Running",
    " ",
    e.map((t, i) => /* @__PURE__ */ d("span", { children: [
      i > 0 && " · ",
      /* @__PURE__ */ o("span", { title: Et[t] ?? t, style: { color: "var(--text)", cursor: "help" }, children: t })
    ] }, t))
  ] });
}
const ci = (e) => (e.closing ?? []).filter((t) => t.started === !1).map((t) => t.key);
function fn(e) {
  const t = /^(build|shape|review)-t(\d+)$/.exec(e);
  return t ? { kind: t[1] === "build" ? "ticket" : t[1] === "shape" ? "decision" : "review", t: Number(t[2]) } : e === "build-spec" ? { kind: "spec" } : ["intake", "shape", "grill", "plan", "review", "done"].includes(e) ? { kind: "stage", column: e } : null;
}
const gn = (e, t) => Object.values(e.sessions).filter((i) => i === t).length > 1;
function mi() {
  const e = Gn(), t = (e == null ? void 0 : e.active) !== !1, i = At(), [r, s] = W(() => st("initiatives")), [f, p] = W(() => st("repos")), [g, h] = W(!1), [l, a] = W(""), [n, c] = W(() => {
    const y = st("main");
    return !y || !["new", "initiative"].includes(y.kind) ? null : y.kind === "initiative" ? { ...y, autoStart: void 0 } : y;
  });
  Y(() => {
    n && lt("main", n);
  }, [n]);
  const [I, B] = kn("rail", 300, 168, 620), [A, K] = W(null), [E, N] = W(() => localStorage.getItem("kipo.railOpen") !== "0"), H = (y) => {
    N(y), localStorage.setItem("kipo.railOpen", y ? "1" : "0");
  };
  Y(() => {
    mo(i).catch(() => {
    });
  }, [i]);
  const [ee, re] = W(""), M = Ne(() => {
    ge.listInitiatives().then((y) => {
      var j;
      s(y.initiatives), lt("initiatives", y.initiatives), p(y.repos ?? []), lt("repos", y.repos ?? []), a(""), re((j = y.errors) != null && j.length ? `GitHub is refusing calls for ${y.errors.length === 1 ? y.errors[0].repo.split("/").pop() : `${y.errors.length} repos`} (rate limit?) — showing the last known maps.` : "");
    }).catch((y) => a(Ie(y)));
  }, []);
  Y(() => {
    if (M(), !t) return;
    const y = setInterval(M, 15e3);
    return () => clearInterval(y);
  }, [M, t]), Y(() => {
    if (r === null) return;
    const y = (n == null ? void 0 : n.kind) === "initiative" && !r.some((P) => P.repo === n.repo && P.number === n.number);
    if (n && !y) return;
    const j = r[0];
    c(j ? { kind: "initiative", repo: j.repo, number: j.number } : { kind: "new" });
  }, [r, n]);
  const D = (y, j) => c({ kind: "initiative", repo: y.repo, number: y.number, autoStart: j }), x = (y) => {
    s((j) => (j ?? []).filter((P) => !(P.repo === y.repo && P.number === y.number))), ge.hide(y.repo, y.number).then(M).catch((j) => {
      a(Ie(j)), M();
    });
  }, O = (y) => {
    s((j) => (j ?? []).filter((P) => !(P.repo === y.repo && P.number === y.number))), ge.removeInitiative(y.repo, y.number).then(M).catch((j) => {
      a(Ie(j)), M();
    });
  }, se = (y) => {
    p((j) => (j ?? []).filter((P) => P.slug !== y)), s((j) => (j ?? []).filter((P) => P.repo !== y)), ge.removeRepo(y).then(M).catch((j) => {
      a(Ie(j)), M();
    });
  }, de = (y, j) => {
    Promise.allSettled(j.map((P) => ge.unhide(y, P))).then(M);
  }, fe = (n == null ? void 0 : n.kind) === "initiative" ? `${n.repo}#${n.number}` : null, [_, oe] = W(0), ne = Ne((y) => oe(y), []);
  return /* @__PURE__ */ d("div", { style: { flex: 1, minHeight: 0, minWidth: 0, overflow: "hidden", display: "flex", background: "var(--bg)", color: "var(--text)" }, children: [
    E ? /* @__PURE__ */ d(we, { children: [
      /* @__PURE__ */ o(
        Do,
        {
          width: I,
          onCollapse: () => H(!1),
          items: r,
          repos: f,
          error: l,
          notice: ee,
          selected: fe,
          attention: _,
          spineSlot: K,
          onNew: () => c({ kind: "new" }),
          onAddRepo: () => h(!0),
          onRemoveRepo: se,
          onRestore: de,
          onSelect: (y) => D(y),
          onHide: x,
          onRemove: O
        }
      ),
      /* @__PURE__ */ o(xn, { direction: "vertical", label: "Resize the effort list", onDrag: (y) => B((j) => j + y), onReset: () => B(228) })
    ] }) : /* @__PURE__ */ o(
      Po,
      {
        items: r,
        selected: fe,
        attention: _,
        onNew: () => c({ kind: "new" }),
        onSelect: (y) => D(y),
        onExpand: () => H(!0)
      }
    ),
    /* @__PURE__ */ d("main", { style: { flex: 1, minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column", overflowX: "auto" }, children: [
      (n == null ? void 0 : n.kind) === "new" && /* @__PURE__ */ o("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", padding: "40px 24px" }, children: /* @__PURE__ */ o(
        Bo,
        {
          onStarted: (y) => {
            M(), D(y, !0);
          },
          onCancel: r && r.length ? () => c(r[0] ? { kind: "initiative", repo: r[0].repo, number: r[0].number } : { kind: "new" }) : void 0
        }
      ) }),
      (n == null ? void 0 : n.kind) === "initiative" && /* @__PURE__ */ o(
        ti,
        {
          repo: n.repo,
          number: n.number,
          autoStart: n.autoStart,
          active: t,
          spineHost: E ? A : null,
          spineCompact: I < 340,
          onChanged: M,
          onRemoved: () => {
            M(), c(null);
          },
          onNeeds: ne
        },
        `${n.repo}#${n.number}`
      )
    ] }),
    g && /* @__PURE__ */ o(lo, { onAdded: M, onClose: () => h(!1) })
  ] });
}
export {
  mi as default
};
