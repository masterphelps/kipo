import { jsxs as d, jsx as o, Fragment as Se } from "react/jsx-runtime";
import { useAppApi as zt, useAppInfo as Dn } from "@kirocrew/app-sdk";
import { useState as W, useCallback as Ne, useEffect as Y, useRef as xe, useLayoutEffect as Ln, useMemo as ut } from "react";
import { Btn as Ee, Badge as qt, MarkdownRenderer as kt } from "@kirocrew/app-sdk/ui";
import { X as Pn, FolderGit2 as dn, FolderOpen as Bn, MessageSquare as un, ChevronRight as xt, Plus as jn, FolderPlus as Kn, MoreHorizontal as _t, ExternalLink as Gt, EyeOff as qn, Trash2 as Ft, Map as _n, PanelRight as Gn } from "lucide-react";
import { createPortal as Fn } from "react-dom";
const Jn = "/apps/kipo/api";
class St extends Error {
  constructor(t, i, r) {
    super(i), this.name = "BackendError", this.status = t, this.code = r;
  }
}
async function ae(e, t = "GET", i) {
  let r;
  try {
    r = await fetch(`${Jn}${e}`, {
      method: t,
      credentials: "include",
      headers: i === void 0 ? void 0 : { "Content-Type": "application/json" },
      body: i === void 0 ? void 0 : JSON.stringify(i)
    });
  } catch {
    throw new St(0, "Couldn't reach the KiPo backend. Is the app running?", null);
  }
  const l = await r.text();
  let f;
  if (l.trim())
    try {
      f = JSON.parse(l);
    } catch {
      f = void 0;
    }
  if (!r.ok) {
    const u = f ?? {}, g = typeof u.error == "string" && u.error ? u.error : `The KiPo backend answered ${r.status}.`;
    throw new St(r.status, g, typeof u.code == "string" ? u.code : null);
  }
  return f;
}
const Oe = (e, t) => {
  const [i, r] = e.split("/");
  return `/initiatives/${encodeURIComponent(i)}/${encodeURIComponent(r)}/${t}`;
}, fe = {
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
  sessionsWoken: (e, t, i, r, l) => ae(`${Oe(e, t)}/sessions/woken`, "POST", { key: i, stall: r, why: l }),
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
function Ce(e) {
  return e instanceof Error ? e.message : String(e);
}
const ft = {
  intake: "Intake",
  shape: "Shape",
  grill: "Grill",
  plan: "Plan",
  build: "Build",
  review: "Review",
  done: "Done"
}, Yn = {
  intake: "A raw issue, request or refactor candidate nobody has shaped yet.",
  shape: "Open questions: a wayfinder map, a prototype, research, a questionnaire waiting on someone.",
  grill: "An interview in progress. It updates GLOSSARY.md and adds ADRs.",
  plan: "A spec and the tickets that hang off it, with their blocking links.",
  build: "Tickets being built, or a branch with commits.",
  review: "A PR is open: the agent reviews it, fixes what it finds and merges it.",
  done: "Merged. /retro turns what went wrong into checks, standards and agent instructions."
}, Ot = {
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
}, Un = ["intake", "decide", "deliver", "done"], Qn = { intake: "Intake", decide: "Decide", deliver: "Deliver", done: "Done" }, Xn = {
  intake: ["intake"],
  decide: ["shape", "grill", "plan"],
  deliver: ["build", "review"],
  done: ["done"]
}, Vn = (e) => Un.find((t) => Xn[t].includes(e)) ?? "intake", At = (e) => !e.answer && typeof e.title == "string" && e.title.trim() !== "", b = {
  body: 13,
  small: 12,
  tiny: 11,
  title: 15
}, pt = {
  background: "var(--bg)",
  color: "var(--text)",
  border: "1px solid var(--border)",
  borderRadius: 6,
  padding: "5px 8px",
  fontSize: b.body,
  width: "100%",
  minWidth: 0
}, F = { color: "var(--muted)" }, Te = { color: "var(--text-strong, var(--text))", fontWeight: 600 };
function Ge({ children: e }) {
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
function pn({ path: e }) {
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
function Jt({ children: e, onClick: t, disabled: i, primary: r, danger: l, title: f }) {
  const u = r ? "var(--accent)" : l ? "var(--danger-subtle)" : "var(--bg-elevated)", g = r ? "var(--accent-fg, #fff)" : l ? "var(--danger-text)" : "var(--text)";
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
        background: u,
        color: g,
        cursor: i ? "default" : "pointer",
        opacity: i ? 0.5 : 1
      },
      children: e
    }
  );
}
function mt({ title: e, aside: t, children: i, defaultOpen: r = !0 }) {
  const [l, f] = W(r);
  return /* @__PURE__ */ d("section", { style: { borderTop: "1px solid var(--border)" }, children: [
    /* @__PURE__ */ d(
      "button",
      {
        type: "button",
        onClick: () => f((u) => !u),
        "aria-expanded": l,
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
          /* @__PURE__ */ o("span", { "aria-hidden": !0, style: { ...F, width: 10, fontSize: 9 }, children: l ? "▾" : "▸" }),
          /* @__PURE__ */ o("span", { style: Te, children: e }),
          /* @__PURE__ */ o("span", { style: { flex: 1 } }),
          t != null && /* @__PURE__ */ o("span", { style: { ...F, fontSize: b.tiny }, children: t })
        ]
      }
    ),
    l && /* @__PURE__ */ o("div", { style: { padding: "0 12px 10px 28px", fontSize: b.body }, children: i })
  ] });
}
function Yt(e) {
  const t = Date.parse(e);
  if (Number.isNaN(t)) return "";
  const i = Math.max(0, Math.round((Date.now() - t) / 1e3));
  if (i < 60) return "just now";
  const r = Math.round(i / 60);
  if (r < 60) return `${r} min ago`;
  const l = Math.round(r / 60);
  if (l < 24) return `${l} h ago`;
  const f = Math.round(l / 24);
  return f < 30 ? `${f} d ago` : new Date(t).toLocaleDateString();
}
function $t({ kind: e, map: t }) {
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
function hn({ busy: e, onAdd: t, actionLabel: i = "Add" }) {
  var p;
  const [r, l] = W(null), [f, u] = W(""), g = Ne(async (s) => {
    u("");
    try {
      l(await fe.browse(s));
    } catch (c) {
      u(Ce(c));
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
        /* @__PURE__ */ o(Ge, { children: f }),
        r ? /* @__PURE__ */ d(Se, { children: [
          /* @__PURE__ */ d("div", { className: "flex items-center gap-2 mb-2", children: [
            /* @__PURE__ */ o(Ee, { disabled: !r.parent, onClick: () => r.parent && g(r.parent), children: "Up" }),
            /* @__PURE__ */ o(pn, { path: r.path }),
            ((p = r.here) == null ? void 0 : p.slug) && /* @__PURE__ */ d(Ee, { primary: !0, disabled: e === r.path, onClick: () => t(r.path), children: [
              i,
              " this folder"
            ] })
          ] }),
          /* @__PURE__ */ d("ul", { className: "flex flex-col max-h-72 overflow-y-auto", children: [
            r.folders.map((s) => /* @__PURE__ */ d("li", { className: "flex items-center gap-2 py-1", children: [
              /* @__PURE__ */ o(
                "button",
                {
                  type: "button",
                  className: "text-sm text-left flex-1 truncate hover:underline",
                  style: { background: "transparent", color: "var(--text)" },
                  onClick: () => g(s.path),
                  children: s.name
                }
              ),
              s.repo && (s.slug ? /* @__PURE__ */ d(Se, { children: [
                /* @__PURE__ */ o(qt, { variant: "aim", children: s.slug }),
                /* @__PURE__ */ o(Ee, { primary: !0, disabled: e === s.path, onClick: () => t(s.path), children: i })
              ] }) : /* @__PURE__ */ o(qt, { variant: "muted", children: "no GitHub remote" }))
            ] }, s.path)),
            r.folders.length === 0 && /* @__PURE__ */ o("li", { className: "text-sm text-muted", children: "No folders here." })
          ] })
        ] }) : /* @__PURE__ */ o("p", { className: "text-sm text-muted", children: "Opening your home folder…" })
      ]
    }
  );
}
function Zn({ onAdded: e, onClose: t }) {
  const [i, r] = W(null), [l, f] = W(""), [u, g] = W(!1), [p, s] = W(null);
  Y(() => {
    let n = !0;
    return fe.tree().then((a) => {
      n && r(a.available);
    }).catch((a) => {
      n && (r([]), f(Ce(a)));
    }), () => {
      n = !1;
    };
  }, []), Y(() => {
    const n = (a) => {
      a.key === "Escape" && t();
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, [t]);
  const c = async (n) => {
    s(n), f("");
    try {
      await fe.addRepo(n), e(), t();
    } catch (a) {
      f(Ce(a));
    } finally {
      s(null);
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
                /* @__PURE__ */ o("div", { style: { ...Te, fontSize: b.body }, children: "Add a repo" }),
                /* @__PURE__ */ o("div", { style: { ...F, fontSize: b.tiny, marginTop: 1 }, children: "It joins the sidebar with all its wayfinder maps and efforts under it. GitHub isn't changed." })
              ] }),
              /* @__PURE__ */ o(
                "button",
                {
                  type: "button",
                  onClick: t,
                  "aria-label": "Close",
                  style: { background: "transparent", color: "var(--muted)", cursor: "pointer", padding: 4, borderRadius: 6, display: "inline-flex" },
                  children: /* @__PURE__ */ o(Pn, { size: 15 })
                }
              )
            ] }),
            /* @__PURE__ */ d("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", padding: "10px 12px 14px" }, children: [
              /* @__PURE__ */ o(Ge, { children: l }),
              i === null && /* @__PURE__ */ o("div", { style: { ...F, fontSize: b.small, padding: "6px 6px" }, children: "Looking for checkouts on this Mac…" }),
              i !== null && i.length > 0 && !u && /* @__PURE__ */ o("div", { style: { display: "flex", flexDirection: "column" }, children: i.slice(0, 12).map((n) => /* @__PURE__ */ d(
                "button",
                {
                  type: "button",
                  disabled: !!p,
                  onClick: () => void c(n.path),
                  title: n.path,
                  onMouseEnter: (a) => {
                    a.currentTarget.style.background = "var(--bg-hover, rgba(255,255,255,0.06))";
                  },
                  onMouseLeave: (a) => {
                    a.currentTarget.style.background = "transparent";
                  },
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "7px 8px",
                    borderRadius: 6,
                    background: "transparent",
                    color: "var(--text)",
                    cursor: p ? "default" : "pointer",
                    textAlign: "left"
                  },
                  children: [
                    /* @__PURE__ */ o(dn, { size: 14, style: { color: "var(--muted)", flexShrink: 0 } }),
                    /* @__PURE__ */ o("span", { style: { flex: 1, minWidth: 0, fontSize: b.small, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: p === n.path ? "Adding…" : n.slug }),
                    n.maps > 0 && /* @__PURE__ */ d("span", { style: { ...F, fontSize: b.tiny, flexShrink: 0 }, children: [
                      n.maps,
                      " open map",
                      n.maps === 1 ? "" : "s"
                    ] })
                  ]
                },
                n.path
              )) }),
              i !== null && i.length === 0 && !u && /* @__PURE__ */ o("div", { style: { ...F, fontSize: b.small, padding: "6px 6px" }, children: "No un-added checkouts found under your home folder. Browse for one:" }),
              u ? /* @__PURE__ */ o("div", { style: { marginTop: 6 }, children: /* @__PURE__ */ o(hn, { busy: p, onAdd: (n) => void c(n) }) }) : /* @__PURE__ */ d(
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
                    /* @__PURE__ */ o(Bn, { size: 14, style: { color: "var(--muted)", flexShrink: 0 } }),
                    "Browse for a folder…"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ o("div", { style: { display: "flex", justifyContent: "flex-end", padding: "10px 16px", borderTop: "1px solid var(--border)" }, children: /* @__PURE__ */ o(Ee, { onClick: t, children: "Cancel" }) })
          ]
        }
      )
    }
  );
}
const fn = "kipo.layout.v1";
function Ut() {
  try {
    return JSON.parse(localStorage.getItem(fn) || "{}");
  } catch {
    return {};
  }
}
function gn(e, t, i, r) {
  const l = Ne((p) => Math.round(Math.min(r, Math.max(i, p))), [i, r]), [f, u] = W(() => {
    const p = Ut()[e];
    return l(typeof p == "number" ? p : t);
  });
  Y(() => {
    const p = Ut();
    p[e] = f;
    try {
      localStorage.setItem(fn, JSON.stringify(p));
    } catch {
    }
  }, [e, f]);
  const g = Ne((p) => {
    u((s) => l(typeof p == "function" ? p(s) : p));
  }, [l]);
  return [f, g];
}
function mn({ direction: e, onDrag: t, onReset: i, label: r }) {
  const l = xe(null), [f, u] = W(!1), [g, p] = W(!1), s = e === "vertical", c = (E) => s ? E.clientX : E.clientY;
  Y(() => {
    if (!f) return;
    const E = (A) => {
      if (l.current == null) return;
      const L = c(A), H = L - l.current;
      H && (l.current = L, t(H));
    }, D = () => {
      l.current = null, u(!1);
    };
    return window.addEventListener("pointermove", E), window.addEventListener("pointerup", D), window.addEventListener("pointercancel", D), () => {
      window.removeEventListener("pointermove", E), window.removeEventListener("pointerup", D), window.removeEventListener("pointercancel", D);
    };
  }, [f, t]);
  const n = (E) => {
    E.preventDefault(), l.current = c(E), u(!0);
  }, a = (E) => {
    const D = E.shiftKey ? 40 : 10, A = s ? "ArrowLeft" : "ArrowUp", L = s ? "ArrowRight" : "ArrowDown";
    E.key === A && (E.preventDefault(), t(-D)), E.key === L && (E.preventDefault(), t(D));
  }, R = f || g, j = s ? { width: 9, margin: "0 -4px", cursor: "col-resize", alignSelf: "stretch" } : { height: 9, margin: "-4px 0", cursor: "row-resize", width: "100%" };
  return /* @__PURE__ */ d(
    "div",
    {
      role: "separator",
      "aria-orientation": s ? "vertical" : "horizontal",
      "aria-label": r,
      tabIndex: 0,
      title: `${r}. Drag to resize, double-click to reset.`,
      onPointerDown: n,
      onPointerEnter: () => p(!0),
      onPointerLeave: () => p(!1),
      onDoubleClick: i,
      onKeyDown: a,
      style: { ...j, flexShrink: 0, position: "relative", zIndex: 2, touchAction: "none", display: "flex", justifyContent: "center", alignItems: "center" },
      children: [
        /* @__PURE__ */ o(
          "span",
          {
            "aria-hidden": !0,
            style: s ? { width: R ? 3 : 1, height: "100%", borderRadius: 2, background: R ? "var(--accent)" : "var(--border)", transition: "width .1s" } : { height: R ? 3 : 1, width: "100%", borderRadius: 2, background: R ? "var(--accent)" : "var(--border)", transition: "height .1s" }
          }
        ),
        /* @__PURE__ */ o("span", { "aria-hidden": !0, style: {
          position: "absolute",
          borderRadius: 3,
          background: R ? "var(--accent)" : "var(--border)",
          ...s ? { width: 5, height: 28, top: "calc(50% - 14px)" } : { height: 5, width: 28, left: "calc(50% - 14px)" }
        } }),
        f && /* @__PURE__ */ o("div", { style: { position: "fixed", inset: 0, zIndex: 9999, cursor: s ? "col-resize" : "row-resize" } })
      ]
    }
  );
}
function eo(e, t, i = 0.75) {
  const [r, l] = gn(e, 0, 0, 4e3), f = xe(null), u = Ne((p) => {
    const s = Math.round(window.innerHeight * i);
    l((c) => {
      var a;
      const n = c || ((a = f.current) == null ? void 0 : a.offsetHeight) || t;
      return Math.max(t, Math.min(s, n + p));
    });
  }, [t, i, l]), g = r ? { flex: `0 0 ${r}px`, minHeight: 0, overflowY: "auto" } : { flex: "0 1 auto", minHeight: 0, maxHeight: `${Math.round(i * 100)}%`, overflowY: "auto" };
  return { ref: f, style: g, onDrag: u, reset: () => l(0) };
}
const Et = "kipo.cache.v3:";
try {
  for (let e = localStorage.length - 1; e >= 0; e--) {
    const t = localStorage.key(e);
    t && t.startsWith("kipo.cache.") && !t.startsWith(Et) && localStorage.removeItem(t);
  }
} catch {
}
const ht = /* @__PURE__ */ new Map();
function nt(e) {
  if (ht.has(e)) return ht.get(e);
  try {
    const t = localStorage.getItem(Et + e);
    if (t == null) return null;
    const i = JSON.parse(t);
    return ht.set(e, i), i;
  } catch {
    return null;
  }
}
function ot(e, t) {
  ht.set(e, t);
  try {
    localStorage.setItem(Et + e, JSON.stringify(t));
  } catch {
  }
}
const to = (e) => e.toLowerCase().replace(/[^a-z0-9]/g, "-"), no = (e, t) => {
  const [i, ...r] = e.split("/");
  return to(`kipo-${i}-${r.join("/")}-${t}-`);
}, lt = (e, t, i) => {
  const r = no(e, t);
  return typeof i == "string" && i.length > r.length && i.startsWith(r);
};
class yn extends Error {
  constructor(t) {
    super(`${String(t)} isn't a KiPo session for this effort: left alone`);
  }
}
const oo = "KiPo", Qt = "kipo.sessionsFiled.v2", io = (e) => {
  var i;
  const t = (e == null ? void 0 : e.id) ?? ((i = e == null ? void 0 : e.folder) == null ? void 0 : i.id);
  if (!t) throw new Error("the sidebar didn't return the new folder");
  return t;
};
async function bn(e, t, i, r) {
  const l = await e.get("/api/chat/folders"), f = l == null ? void 0 : l.find((u) => u.name === t && (u.parent_id || null) === i);
  return f ? f.id : io(await e.post("/api/chat/folders", {
    name: t,
    ...i ? { parent_id: i } : {},
    ...r ? { icon: r } : {}
  }));
}
const ro = (e) => bn(e, oo, null, "⚗️"), so = (e) => e.split("/").pop() || e;
async function vn(e, t) {
  const i = await ro(e);
  try {
    return await bn(e, so(t), i);
  } catch {
    return i;
  }
}
async function lo(e) {
  if (localStorage.getItem(Qt)) return;
  const { byRepo: t } = await fe.listSessions(), i = (t ?? []).filter(({ slot: l, repo: f, number: u }) => lt(f, u, l)), r = /* @__PURE__ */ new Map();
  for (const { repo: l } of i)
    r.has(l) || r.set(l, await vn(e, l));
  await Promise.all(i.map(
    ({ slot: l, repo: f }) => e.patch(`/api/chat/slots/${encodeURIComponent(l)}/folder`, { folder_id: r.get(f) }).catch(() => {
    })
    // a session that was closed or deleted is simply skipped
  )), localStorage.setItem(Qt, (/* @__PURE__ */ new Date()).toISOString());
}
const wn = {
  position: "fixed",
  zIndex: 99999,
  background: "var(--bg-elevated, #2a2a2a)",
  border: "1px solid var(--border, rgba(255,255,255,0.15))",
  borderRadius: 6,
  boxShadow: "0 4px 12px var(--shadow, rgba(0,0,0,0.5))"
};
function kn(e, t, i) {
  const r = xe(null), [l, f] = W({ x: e, y: t });
  return Ln(() => {
    const u = r.current;
    if (!u) return;
    const g = u.getBoundingClientRect();
    f({
      x: e + g.width > window.innerWidth ? Math.max(0, e - g.width) : e,
      y: t + g.height > window.innerHeight ? Math.max(0, t - g.height) : t
    });
  }, [e, t]), Y(() => {
    const u = (s) => {
      r.current && !r.current.contains(s.target) && i();
    }, g = (s) => {
      s.key === "Escape" && i();
    }, p = setTimeout(() => {
      window.addEventListener("mousedown", u, !0), window.addEventListener("keydown", g, !0), window.addEventListener("blur", i);
    }, 50);
    return () => {
      clearTimeout(p), window.removeEventListener("mousedown", u, !0), window.removeEventListener("keydown", g, !0), window.removeEventListener("blur", i);
    };
  }, [i]), { ref: r, pos: l };
}
function Xt({ x: e, y: t, items: i, onClose: r }) {
  const { ref: l, pos: f } = kn(e, t, r);
  return Y(() => {
    var u, g;
    (g = (u = l.current) == null ? void 0 : u.querySelector("[role=menuitem]")) == null || g.focus();
  }, [l]), /* @__PURE__ */ o("div", { ref: l, role: "menu", style: { ...wn, left: f.x, top: f.y, padding: "4px 0", minWidth: 160 }, children: i.map((u, g) => {
    if ("separator" in u)
      return /* @__PURE__ */ o("div", { role: "separator", style: { height: 1, background: "var(--border, rgba(255,255,255,0.15))", margin: "2px 0" } }, `sep-${g}`);
    const p = u.icon, s = () => {
      r(), u.onSelect();
    };
    return /* @__PURE__ */ o(
      "div",
      {
        role: "menuitem",
        tabIndex: 0,
        onClick: (c) => {
          c.stopPropagation(), s();
        },
        onKeyDown: (c) => {
          (c.key === "Enter" || c.key === " ") && (c.preventDefault(), s());
        },
        onMouseEnter: (c) => {
          c.currentTarget.style.background = "rgba(255,255,255,0.1)";
        },
        onMouseLeave: (c) => {
          c.currentTarget.style.background = "transparent";
        },
        style: {
          padding: "6px 16px",
          fontSize: 12,
          cursor: "pointer",
          outline: "none",
          color: u.danger ? "var(--danger, #f38ba8)" : "var(--text, #e0e0e0)"
        },
        children: /* @__PURE__ */ d("span", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
          /* @__PURE__ */ o("span", { style: { width: 14, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, opacity: 0.85 }, children: p ? /* @__PURE__ */ o(p, { size: 13 }) : null }),
          u.label
        ] })
      },
      u.label
    );
  }) });
}
function yt({ x: e, y: t, title: i, children: r, action: l, onConfirm: f, onClose: u }) {
  const { ref: g, pos: p } = kn(e, t, u);
  return /* @__PURE__ */ d(
    "div",
    {
      ref: g,
      role: "alertdialog",
      "aria-label": i,
      style: { ...wn, left: p.x, top: p.y, padding: "12px 14px", width: 280 },
      children: [
        /* @__PURE__ */ o("div", { style: { fontSize: 13, fontWeight: 600, color: "var(--text, #e0e0e0)", lineHeight: 1.35 }, children: i }),
        r && /* @__PURE__ */ o("div", { style: { fontSize: 12, color: "var(--text-muted, #888)", marginTop: 6, lineHeight: 1.45 }, children: r }),
        /* @__PURE__ */ d("div", { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }, children: [
          /* @__PURE__ */ o(Ee, { onClick: u, children: "Cancel" }),
          /* @__PURE__ */ o(Ee, { danger: !0, onClick: () => {
            u(), f();
          }, children: l })
        ] })
      ]
    }
  );
}
const ao = {
  Gr: "Gr = Grilling: a decision ticket, settled by an interview with you (HITL)",
  Pr: "Pr = Prototype: a decision ticket, settled by building something throwaway to react to",
  Rs: "Rs = Research: a decision ticket, settled by an agent reading primary sources",
  Tk: "Tk = Task: a decision-side ticket of plain work on the wayfinder map",
  Bd: "Bd = Build: a spec ticket that ships code (Deliver)",
  Is: "Is = Issue: the source issue, or a plain follow-up filed on the map"
}, Je = {
  you: "HITL = human in the loop: open, unblocked, and it needs a person",
  afk: "Agent (AFK = away from keyboard): open, unblocked, and an agent can take it on its own",
  building: "In progress: an agent is building it",
  review: "In review: its pull request is open",
  blocked: "Blocked: waiting on a ticket that is still open",
  done: "Done: closed",
  fog: "Fog: in scope but not yet specified — listed in the map's Not yet specified section, not a ticket yet"
}, gt = {
  HITL: Je.you,
  AFK: Je.afk,
  Agent: Je.afk,
  PR: "PR = pull request on GitHub",
  Fog: Je.fog,
  Decide: "Decide: the wayfinder map — decision tickets that settle what to build",
  Deliver: "Deliver: the spec tickets — the work that ships it",
  Origin: "Origin: the issue the effort started from",
  "hand-over": "Hand-over: the spec tickets were cut from the decided wayfinder map",
  spec: "Spec tickets: the build tickets cut from the spec, labelled kipo:<effort number>",
  kipo: "kipo:<n>: the label that ties a ticket to effort #<n>",
  map: "Wayfinder map: the issue that lists the effort’s decision tickets and its fog"
}, co = (e) => [ao[e.code], Je[e.state]].filter(Boolean).join(`
`);
function uo({ term: e, title: t, children: i }) {
  return /* @__PURE__ */ o(
    "abbr",
    {
      title: t ?? (e ? gt[e] : void 0),
      style: { textDecoration: "underline dotted", textDecorationColor: "color-mix(in srgb, currentColor 45%, transparent)", textUnderlineOffset: 2, cursor: "help" },
      children: i
    }
  );
}
const M = {
  done: { label: "done", color: "#3fae6a", text: "#7fd39a" },
  review: { label: "in review", color: "#a78bfa", text: "#a78bfa" },
  building: { label: "building", color: "#60a5fa", text: "#60a5fa" },
  you: { label: "HITL", color: "#f5b14c", text: "#f5b14c" },
  afk: { label: "agent", color: "#2dd4bf", text: "#2dd4bf" },
  blocked: { label: "blocked", color: "#c2615b", text: "#e08a85" },
  fog: { label: "fog", color: "transparent", text: "var(--muted)" }
};
function Vt({ tile: e, onClick: t, size: i = 34, open: r, status: l, bare: f, numberOnly: u, width: g }) {
  const p = M[e.state], s = e.state !== "blocked", c = e.state === "done", n = e.state === "blocked" && e.blockedBy.length ? `#${e.number} ${e.title}: waiting on ${e.blockedBy.map((R) => `#${R}`).join(", ")}` : `#${e.number} ${e.title}: ${p.label}`;
  return /* @__PURE__ */ d(
    "button",
    {
      type: "button",
      onClick: t,
      title: `${n}${l === "running" ? " · agent working" : l === "attention" ? " · needs you: a trust prompt or question" : l === "waiting" ? " · awaiting input" : ""}

${co(e)}`,
      "aria-current": r ? "true" : void 0,
      style: {
        position: "relative",
        width: g ?? i,
        height: u ? i : i + 6,
        flexShrink: 0,
        borderRadius: 6,
        padding: 0,
        outline: r ? "2px solid var(--text-strong, #fff)" : void 0,
        outlineOffset: 2,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: t ? "pointer" : "default",
        fontWeight: u ? 700 : 800,
        fontSize: u ? 11 : 13,
        fontVariantNumeric: "tabular-nums",
        background: c ? "rgba(63,174,106,.22)" : s ? p.color : "transparent",
        color: c ? "#7fd39a" : s ? "#14121c" : "var(--muted)",
        border: s ? "1px solid transparent" : `1.5px solid ${p.color}`
      },
      children: [
        u ? e.number : /* @__PURE__ */ d(Se, { children: [
          !f && /* @__PURE__ */ o("span", { style: { position: "absolute", top: 2, left: 4, fontSize: 8.5, fontWeight: 600, opacity: 0.85 }, children: e.number }),
          e.code
        ] }),
        l && // Inside the tile's top-right corner, in the tile's own text color so it
        // reads on every tile color: pulsing while the agent works or needs
        // you (trust prompt, question), steady when merely waiting.
        /* @__PURE__ */ o(
          "span",
          {
            className: l === "running" || l === "attention" ? "kipo-pulse" : void 0,
            style: {
              position: "absolute",
              top: u ? 2 : 4,
              right: u ? 2 : 4,
              width: u ? 5 : 6,
              height: u ? 5 : 6,
              borderRadius: 999,
              background: "currentColor"
            }
          }
        )
      ]
    }
  );
}
async function Fe(e, t, i, r, l) {
  if (!lt(t, i, r)) throw new yn(r);
  await e.post("/api/chat?ws=1", { slot: r, message: l });
}
async function po(e, t, i, r, l, f, u) {
  if (!lt(t, i, r)) throw new yn(r);
  let g;
  try {
    g = await vn(e, t);
  } catch {
    g = void 0;
  }
  const p = await e.post("/api/chat/slots", {
    name: r,
    title: f,
    ...g ? { folder_id: g } : {},
    // The app's own agent for this session (the conductor); the default agent otherwise.
    ...u ? { agent: u } : {}
  }), s = (p == null ? void 0 : p.key) || r;
  return await Fe(e, t, i, s, l), s;
}
const xn = "kipo.closedSessions.v1", He = (e) => !!e && Mt().has(e);
function Mt() {
  try {
    return new Set(JSON.parse(localStorage.getItem(xn) || "[]"));
  } catch {
    return /* @__PURE__ */ new Set();
  }
}
function It(e) {
  const t = Mt();
  t.add(e);
  try {
    localStorage.setItem(xn, JSON.stringify([...t].slice(-500)));
  } catch {
  }
}
async function Zt(e, t, i, r) {
  if (!lt(t, i, r)) return !0;
  try {
    await e.del(`/api/chat/slots/${encodeURIComponent(r)}`);
  } catch (l) {
    if (!/404|not.?found/i.test(String((l == null ? void 0 : l.message) ?? l))) return !1;
  }
  return It(r), !0;
}
async function en(e, t, i, r, l) {
  const f = Mt(), u = [];
  for (const g of r)
    if (!(!g || g === l || !lt(t, i, g))) {
      if (f.has(g)) {
        u.push(g);
        continue;
      }
      try {
        const p = await e.get(`/api/chat/slots/${encodeURIComponent(g)}?limit=1`);
        if (p != null && p.running) continue;
        await e.del(`/api/chat/slots/${encodeURIComponent(g)}`), It(g), u.push(g);
      } catch (p) {
        /404|not.?found/i.test(String((p == null ? void 0 : p.message) ?? p)) && (It(g), u.push(g));
      }
    }
  return u;
}
const ho = [
  { id: "intake", label: "Intake", skill: "kipo-intake", matt: ["setup-matt-pocock-skills", "ask-matt", "triage", "improve-codebase-architecture"], what: "Set the repo up, triage the issue, pick a start" },
  { id: "shape", label: "Shape", skill: "kipo-shape", matt: ["wayfinder", "research", "prototype", "to-questionnaire"], any: ["handoff", "teach"], what: "Huge, foggy: chart the map, work its decision tickets" },
  { id: "grill", label: "Grill", skill: "kipo-grill", matt: ["grill-with-docs", "grill-me", "grilling", "domain-modeling"], any: ["wait-what"], what: "An idea: interview until it's sharp" },
  { id: "plan", label: "Plan", skill: "kipo-plan", matt: ["to-spec", "to-tickets", "codebase-design"], what: "Hand-over: spec, then tickets" },
  { id: "build", label: "Build", skill: "kipo-build", matt: ["implement", "implement-spec", "tdd", "diagnosing-bugs", "wizard"], what: "One ticket per session, test-first, open a PR" },
  { id: "review", label: "Review", skill: "kipo-review", matt: ["code-review", "pr"], what: "Review, then merge by Merge Danger" },
  { id: "done", label: "Done", skill: "kipo-done", matt: ["retro", "writing-for-agents"], what: "Retro the run, tidy the docs" }
], fo = (e) => e.state === "done" ? "done" : e.source ? "intake" : e.state === "review" ? "review" : e.type === "build" ? "build" : e.type === "grilling" ? "grill" : "shape", Sn = "kipo.sentAnswers.v1", Rt = 2 * 60 * 60 * 1e3, go = () => {
  try {
    const e = JSON.parse(localStorage.getItem(Sn) || "{}"), t = Date.now();
    return new Map(Object.entries(e).filter((i) => typeof i[1] == "number" && t - i[1] < Rt));
  } catch {
    return /* @__PURE__ */ new Map();
  }
}, st = go(), Wt = () => {
  try {
    localStorage.setItem(Sn, JSON.stringify(Object.fromEntries(st)));
  } catch {
  }
}, mo = (e, t) => {
  st.set(`${e}:${t}`, Date.now()), Wt();
}, yo = (e, t) => {
  st.delete(`${e}:${t}`) && Wt();
}, Ht = (e, t) => {
  const i = st.get(`${e}:${t}`);
  return i && Date.now() - i >= Rt && (st.delete(`${e}:${t}`), Wt()), !!i && Date.now() - i < Rt;
};
function bo(e) {
  const t = (c, n = 0) => c.you ? { color: M.you.color, active: !0 } : c.blocked ? { color: M.blocked.color, active: !0 } : c.building ? { color: M.building.color, active: !0 } : c.afk ? { color: M.afk.color, active: !0 } : c.review ? { color: M.review.color, active: !0 } : n ? { color: "var(--muted)", active: !0 } : c.done ? { color: M.done.color, active: !1 } : { color: null, active: !1 }, i = [
    { id: "intake", ...t(e.intake) },
    { id: "shape", ...t(e.shape, e.fog) },
    { id: "grill", ...t(e.grill) },
    {
      id: "plan",
      ...e.specCut ? { color: M.done.color, active: !1 } : e.handover ? { color: M.you.color, active: !0 } : { color: null, active: !1 }
    },
    { id: "build", ...t(e.build) },
    {
      id: "review",
      ...e.prs.open ? { color: M.review.color, active: !0 } : e.prs.merged ? { color: M.done.color, active: !1 } : { color: null, active: !1 }
    },
    {
      id: "done",
      ...e.landed ? e.retro ? { color: M.done.color, active: !1 } : { color: M.you.color, active: !0 } : { color: null, active: !1 }
    }
  ], r = { intake: "Intake", shape: "Shape", grill: "Grill", plan: "Plan", build: "Build", review: "Review", done: "Done" }, l = [...i].reverse().find((c) => c.active), f = l ? r[l.id] : e.total || e.prs.merged ? "Done" : "—", u = e.intake.you + e.shape.you + e.grill.you + e.build.you + (e.handover ? 1 : 0) + (e.landed && !e.retro ? 1 : 0), g = e.shape.building + e.grill.building + e.build.building + e.intake.building, p = e.shape.afk + e.grill.afk + e.build.afk + e.intake.afk, s = [
    e.doneTiles ? `${e.doneTiles}/${e.total} done` : "",
    u ? `${u} HITL` : "",
    g ? `${g} in agents` : "",
    p ? `${p} ready` : "",
    e.prs.open ? `${e.prs.open} PR${e.prs.open === 1 ? "" : "s"}` : "",
    e.fog ? `${e.fog} fog` : ""
  ].filter(Boolean);
  return { segs: i, front: f, bits: s.slice(0, 4).join(" · ") };
}
function vo({ glance: e }) {
  return /* @__PURE__ */ o("span", { style: { display: "flex", gap: 2, height: 5 }, "aria-hidden": !0, children: e.segs.map((t) => /* @__PURE__ */ o("span", { title: t.id, style: {
    flex: 1,
    borderRadius: 3,
    background: t.color ?? "transparent",
    border: t.color ? "1px solid transparent" : "1px solid var(--border)",
    opacity: t.color && !t.active ? 0.75 : 1
  } }, t.id)) });
}
const et = ["intake", "shape", "grill", "plan", "build", "review", "done"], wo = { idea: "grill", small: "grill", huge: "shape", issue: "intake", bug: "build" }, ko = { idea: "an idea", small: "small", huge: "huge", issue: "an issue", bug: "a bug" }, tn = {
  intake: "source issues",
  shape: "map tickets",
  grill: "questions",
  plan: "spec → tickets",
  build: "tickets",
  review: "PRs",
  done: "merged · retro"
}, it = {
  intake: "Intake",
  shape: "Shape",
  grill: "Grill",
  plan: "Plan",
  build: "Build",
  review: "Review",
  done: "Done"
}, Qe = (e, t) => ({ n: e, color: M[t].color });
function xo(e, t) {
  const i = [];
  return t > 0 && i.push(t === 1 ? "1 needs you now" : `${t} need you now`), e > 0 && i.push(e === 1 ? "1 question" : `${e} questions`), i.join(" · ") + (t > 0 ? "" : " waiting on you");
}
function So({ detail: e, statuses: t, activity: i, busy: r, selectedKey: l, embedded: f, compact: u, onOpenTile: g, onOpenConversation: p, onSelectConductor: s, onJumpQuestions: c, onHandover: n, onReview: a, onRetro: R, onClose: j }) {
  var We, De, Le, Pe;
  const [E, D] = W(!1), A = (m, V) => ((m == null ? void 0 : m.decisions) ?? []).filter((Q) => At(Q) && !(V && Ht(V, Q.id))).length, L = (m) => {
    var V;
    return m ? A((V = e.sessionStates) == null ? void 0 : V[m], e.sessions[m]) : 0;
  }, H = A(((We = e.sessionStates) == null ? void 0 : We.conductor) ?? e.state, e.sessions.conductor), te = (m) => ({ label: m === 1 ? "1 question" : `${m} questions`, color: M.you.color }), G = e.frontier, T = (G == null ? void 0 : G.tiles) ?? [], J = (De = G == null ? void 0 : G.fogItems) != null && De.length ? G.fogItems : (G == null ? void 0 : G.fogLeft) ?? [], z = !((Le = G == null ? void 0 : G.fogItems) != null && Le.length) && !!((Pe = G == null ? void 0 : G.fogLeft) != null && Pe.length), P = new Map(et.map((m) => [m, []]));
  for (const m of T) P.get(fo(m)).push(m);
  const oe = (m) => m.source ? "intake" : m.type === "build" ? "build" : m.type === "grilling" ? "grill" : "shape", le = new Map(et.map((m) => [m, []]));
  for (const m of T) le.get(oe(m)).push(m);
  const ce = wo[e.start] ?? "grill", _ = et.indexOf(ce), ie = le.get("build"), ne = e.artifacts.find((m) => m.label === "Spec" || m.label.startsWith("Spec")), y = e.prs.filter((m) => m.state === "OPEN"), N = e.prs.filter((m) => m.state === "MERGED"), K = T.filter((m) => m.state === "done").length, C = !!e.sessions.done, re = (m) => {
    var qe;
    const V = m.state !== "done" ? L(m.sessionKey) : 0, Q = t[m.number], X = Q === "attention" ? ((qe = i == null ? void 0 : i[m.number]) == null ? void 0 : qe.needs) ?? null : null, Ke = Q === "running" || Q === "attention", Ie = Q === "attention" || V > 0 || m.state === "you";
    return {
      key: `t${m.number}`,
      number: m.number,
      title: m.title,
      tile: m,
      // What needs the human outranks the state: a recorded question, then a
      // trust prompt or an unrecorded ask straight from the session.
      chip: V ? te(V) : X === "approval" ? { label: "trust prompt", color: M.you.color } : X === "input" ? { label: "asking", color: M.you.color } : { label: M[m.state].label, color: m.state === "done" ? M.done.text : M[m.state].color, solid: m.state === "you" || m.state === "afk" },
      // A pulsing dot shows for a busy session (blue) or a ticket that needs
      // you (amber), so an idle HITL ticket still draws the eye.
      pulse: Ke || Ie,
      attention: Ie,
      // Only a busy row carries its live line; idle ones stay one line tall.
      live: Ke ? i == null ? void 0 : i[m.number] : void 0,
      questions: V,
      selKeys: [`build-t${m.number}`, `shape-t${m.number}`, `review-t${m.number}`]
    };
  }, de = (m) => {
    const V = (Q) => m.filter((X) => X.state === Q).length;
    return { done: V("done"), you: V("you"), afk: V("afk"), building: V("building"), review: V("review"), blocked: V("blocked") };
  }, he = (m) => {
    const V = ["you", "building", "afk", "review", "blocked", "done"];
    return [...m].sort((Q, X) => V.indexOf(Q.state) - V.indexOf(X.state) || Q.number - X.number);
  }, U = {
    intake: "The intake conversation",
    shape: "Charting the map",
    grill: "The grill interview",
    plan: "Writing the spec",
    "build-spec": "Building every ready ticket",
    review: "Reviewing the PRs",
    done: "The retro"
  }, ge = (m) => {
    const V = e.sessions[m];
    if (!V || He(V)) return [];
    const Q = L(m);
    return [{
      key: `conv-${m}`,
      title: U[m] ?? "Its conversation",
      chip: Q ? te(Q) : { label: "conversation", color: "var(--accent)" },
      onOpen: () => p(m),
      questions: Q,
      selKeys: [m]
    }];
  }, ze = et.map((m) => {
    const V = le.get(m), Q = ge(m === "build" ? "build-spec" : m);
    if (m === "plan") {
      if (ie.length || ne)
        return { id: m, state: "full", count: /* @__PURE__ */ d(Se, { children: [
          /* @__PURE__ */ o("b", { style: Te, children: "1 spec" }),
          " → ",
          ie.length || "?",
          " tickets"
        ] }), segments: [{ n: 1, color: M.done.color }], rows: Q };
      if (G != null && G.handover)
        return {
          id: m,
          state: "live",
          count: /* @__PURE__ */ o("b", { style: { color: M.you.color }, children: "at the handover" }),
          segments: [{ n: 1, color: M.you.color }],
          rows: Q,
          // Once the conversation exists, its row above is the way back in.
          action: Q.length ? void 0 : { label: "Write the spec", onClick: n }
        };
      const pe = T.filter((ke) => ke.lane === "decide" && ke.state !== "done").length;
      return { id: m, state: "queued", count: "", ghost: `/to-spec then /to-tickets, in the grill's conversation · waits on ${pe || "the"} decision${pe === 1 ? "" : "s"}${J.length ? ` and ${J.length} fog` : ""}`, segments: [], rows: Q };
    }
    if (m === "review")
      return !y.length && !N.length && !Q.length ? { id: m, state: "queued", count: "", ghost: "each PR reviewed, clean ones merged by Merge Danger", segments: [], rows: [] } : {
        id: m,
        state: y.length ? "live" : "full",
        count: /* @__PURE__ */ d(Se, { children: [
          /* @__PURE__ */ d("b", { style: Te, children: [
            N.length,
            " merged"
          ] }),
          y.length ? /* @__PURE__ */ d(Se, { children: [
            " · ",
            y.length,
            " waiting"
          ] }) : null
        ] }),
        segments: [{ n: N.length, color: M.done.color }, { n: y.length, color: M.review.color }],
        // A PR's row opens its ticket's review conversation; the PR itself is
        // linked from the right panel's ticket tab. GitHub only when KiPo
        // can't tell which ticket the PR belongs to.
        rows: [...Q, ...y.map((pe) => {
          const ke = pe.tickets[0];
          return {
            key: `pr${pe.number}`,
            number: pe.number,
            title: pe.title,
            chip: { label: "open", color: M.review.color },
            ...ke != null ? { onOpen: () => p(`review-t${ke}`), selKeys: [`review-t${ke}`] } : { url: pe.url }
          };
        })],
        action: y.length && !Q.length ? { label: "Review the PRs", onClick: a } : void 0
      };
    if (m === "done") {
      const pe = !!(G != null && G.landed), ke = pe && C && e.kind !== "map";
      return {
        id: m,
        state: K ? pe ? "live" : "full" : "queued",
        count: K ? /* @__PURE__ */ d(Se, { children: [
          /* @__PURE__ */ d("b", { style: Te, children: [
            K,
            " of ",
            T.length
          ] }),
          " · ",
          C ? "retro ran" : "retro not yet"
        ] }) : "",
        ghost: K ? void 0 : "closes when the retro runs",
        segments: [{ n: K, color: M.done.color }, { n: Math.max(0, T.length - K), color: "transparent" }],
        // Every done ticket is listed here (its home station only counts it).
        rows: [...Q, ...T.filter((Ve) => Ve.state === "done").sort((Ve, at) => Ve.number - at.number).map(re)],
        action: pe && !C ? { label: "Run /retro", onClick: R } : ke ? E ? { label: "Close the effort and its issue?", onClick: () => {
          D(!1), j();
        }, confirm: () => D(!1) } : { label: "Close effort", onClick: () => D(!0) } : void 0
      };
    }
    if (!V.length && !(m === "shape" && J.length) && !Q.length)
      return et.indexOf(m) < _ ? { id: m, state: "skipped", count: `entered at ${it[ce]}`, segments: [], rows: [] } : m === "build" ? { id: m, state: "queued", count: "", ghost: "cut from the spec · done, in agents, ready, blocked", segments: [], rows: [] } : { id: m, state: "skipped", count: "nothing here", segments: [], rows: [] };
    const X = de(V), Ke = X.you + X.afk + X.building + X.review + X.blocked > 0 || !V.length && Q.length > 0, Ie = [];
    m === "grill" ? (X.done && Ie.push(`${X.done} answered`), X.you && Ie.push(`${X.you} waiting`)) : (X.done && Ie.push(`${X.done} done`), X.you && Ie.push(`${X.you} HITL`)), X.building && Ie.push(`${X.building} in agents`), X.afk && Ie.push(`${X.afk} ready`), X.review && Ie.push(`${X.review} in review`), X.blocked && Ie.push(`${X.blocked} blocked`);
    const qe = [Qe(X.done, "done"), Qe(X.building, "building"), Qe(X.review, "review"), Qe(X.you, "you"), Qe(X.afk, "afk"), Qe(X.blocked, "blocked")];
    m === "shape" && J.length && qe.push({ n: J.length, color: "transparent", dashed: !0 });
    const Xe = [...Q, ...he(V.filter((pe) => pe.state !== "done")).map(re)];
    return m === "shape" && J.forEach((pe, ke) => Xe.push({
      key: `fog${ke}`,
      title: Io(pe),
      chip: z ? { label: "left unspecified", color: M.you.color } : { label: "fog", color: "var(--muted)" }
    })), {
      id: m,
      state: Ke ? "live" : "full",
      count: /* @__PURE__ */ d(Se, { children: [
        Ie.map((pe, ke) => ke === 0 ? /* @__PURE__ */ o("b", { style: Te, children: pe }, pe) : /* @__PURE__ */ d("span", { children: [
          " · ",
          pe
        ] }, pe)),
        m === "shape" && J.length ? /* @__PURE__ */ d("span", { children: [
          " · ",
          J.length,
          " fog"
        ] }) : null
      ] }),
      segments: qe,
      rows: Xe
    };
  }), Re = (m) => m.state === "live", Me = ze.reduce((m, V, Q) => Re(V) ? Q : m, -1), O = Me >= 0 ? ze[Me] : null, q = de(T), ue = T.length, we = [
    { n: q.building, label: "in agents", color: M.building.color },
    { n: q.review, label: "in review", color: M.review.color },
    { n: q.you, label: "HITL", color: M.you.color },
    { n: q.afk, label: "ready", color: M.afk.color },
    { n: q.blocked, label: "blocked", color: M.blocked.color },
    { n: J.length, label: "fog", color: "var(--muted)" }
  ].filter((m) => m.n > 0), [w, ee] = W(() => new Set(O ? [O.id] : [])), be = (m) => ee((V) => {
    const Q = new Set(V);
    return Q.has(m) ? Q.delete(m) : Q.add(m), Q;
  }), ve = H + ze.reduce((m, V) => m + V.rows.reduce((Q, X) => Q + (X.questions ?? 0), 0), 0), me = Object.values(i ?? {}).filter((m) => m && (m.needs === "approval" || m.needs === "input")).length, Ae = T.filter((m) => m.state === "you" && t[m.number] !== "attention" && !L(m.sessionKey)).length, ye = l === "conductor", Ye = !!e.sessions.conductor && !He(e.sessions.conductor), $e = u ? 10 : 16;
  return /* @__PURE__ */ d("div", { style: { display: "flex", flexDirection: "column", minHeight: 0, ...f ? {} : { height: "100%" } }, children: [
    /* @__PURE__ */ d("div", { style: { padding: `10px ${$e}px 9px`, borderBottom: "1px solid var(--border)" }, children: [
      /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "baseline", gap: 8 }, children: [
        /* @__PURE__ */ d("span", { style: { ...F, fontSize: b.tiny, flex: 1 }, children: [
          "entered at ",
          it[ce],
          " (",
          ko[e.start] ?? e.start,
          ")"
        ] }),
        !f && /* @__PURE__ */ o("a", { href: e.url, target: "_blank", rel: "noreferrer", style: { color: "var(--accent)", fontSize: b.tiny, whiteSpace: "nowrap" }, children: "Open on GitHub" })
      ] }),
      /* @__PURE__ */ o("div", { style: { fontSize: b.small, marginTop: 5, display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "2px 10px" }, children: ue > 0 ? /* @__PURE__ */ d(Se, { children: [
        /* @__PURE__ */ d("span", { style: { whiteSpace: "nowrap" }, children: [
          /* @__PURE__ */ d("b", { style: { color: M.done.text }, children: [
            q.done,
            " of ",
            ue
          ] }),
          " ",
          /* @__PURE__ */ o("span", { style: F, children: "done" })
        ] }),
        we.map((m) => /* @__PURE__ */ d("span", { style: { whiteSpace: "nowrap" }, children: [
          /* @__PURE__ */ o("b", { style: { color: m.color }, children: m.n }),
          " ",
          /* @__PURE__ */ o("span", { style: F, children: m.label })
        ] }, m.label))
      ] }) : /* @__PURE__ */ o("span", { style: F, children: J.length ? `${J.length} in the fog, nothing cut yet` : "nothing cut yet" }) }),
      (ve > 0 || me > 0 || Ae > 0) && // The pill only shows when something is waiting on the human, so it
      // pulses the moment it appears — the same amber attention cue the
      // session cards use, for questions, trust prompts/asks, and HITL.
      /* @__PURE__ */ d(
        "button",
        {
          type: "button",
          onClick: c,
          className: "kipo-pulse",
          title: me > 0 ? "A session is stopped on a trust prompt or an ask: open it to allow or answer" : Ae > 0 ? "A ticket is in HITL, waiting on you: open it to act" : "Jump to the next conversation with open questions; answer them on the right",
          style: {
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            marginTop: 6,
            padding: "2px 9px",
            borderRadius: 99,
            background: M.you.color,
            color: "#14121c",
            fontSize: b.tiny,
            fontWeight: 700,
            cursor: "pointer",
            border: 0
          },
          children: [
            xo(ve, me + Ae),
            " →"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ d("div", { style: f ? void 0 : { flex: 1, minHeight: 0, overflowY: "auto" }, children: [
      /* @__PURE__ */ o("div", { style: { padding: `9px ${$e}px`, borderBottom: "1px solid var(--border)" }, children: /* @__PURE__ */ d(
        "button",
        {
          type: "button",
          onClick: s,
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
            background: ye ? "var(--accent)" : "color-mix(in srgb, var(--accent) 12%, transparent)",
            color: ye ? "var(--accent-fg, #fff)" : "var(--accent)"
          },
          children: [
            /* @__PURE__ */ o(un, { size: 14, "aria-hidden": !0, style: { flexShrink: 0 } }),
            /* @__PURE__ */ o("span", { style: { flex: 1 }, children: "Conductor" }),
            H > 0 ? /* @__PURE__ */ o("span", { className: "kipo-pulse", style: {
              fontSize: 9.5,
              fontWeight: 700,
              letterSpacing: ".03em",
              textTransform: "uppercase",
              padding: "1px 6px",
              borderRadius: 99,
              whiteSpace: "nowrap",
              border: `1px solid ${ye ? "var(--accent-fg, #fff)" : M.you.color}`,
              color: ye ? "var(--accent-fg, #fff)" : M.you.color
            }, children: H === 1 ? "1 question" : `${H} questions` }) : /* @__PURE__ */ o("span", { style: { fontSize: b.tiny, fontWeight: 400, opacity: 0.75 }, children: Ye ? "conversation" : "not started" })
          ]
        }
      ) }),
      ze.map((m) => /* @__PURE__ */ o(
        $o,
        {
          s: m,
          busy: r,
          open: w.has(m.id),
          selectedKey: l,
          compact: u,
          onToggle: () => be(m.id),
          onOpenTile: g
        },
        m.id
      )),
      /* @__PURE__ */ d("div", { style: { display: "flex", gap: 12, alignItems: "center", padding: `9px ${$e}px`, fontSize: b.tiny, color: "var(--muted)", flexWrap: "wrap" }, children: [
        /* @__PURE__ */ o(tt, { color: M.done.color, label: "done" }),
        /* @__PURE__ */ o(tt, { color: M.building.color, label: "in agents" }),
        /* @__PURE__ */ o(tt, { color: M.you.color, label: "HITL" }),
        /* @__PURE__ */ o(tt, { color: M.afk.color, label: "ready" }),
        /* @__PURE__ */ o(tt, { color: M.blocked.color, label: "blocked" })
      ] })
    ] })
  ] });
}
function tt({ color: e, label: t }) {
  return /* @__PURE__ */ d("span", { children: [
    /* @__PURE__ */ o("span", { style: { display: "inline-block", width: 9, height: 9, borderRadius: 3, background: e, marginRight: 4, verticalAlign: -1 } }),
    t
  ] });
}
function $o({ s: e, open: t, busy: i, selectedKey: r, compact: l, onToggle: f, onOpenTile: u }) {
  const g = e.state === "skipped" || e.state === "queued", p = e.rows.length > 0 || !!e.action, s = ho.find((a) => a.id === e.id), c = e.segments.reduce((a, R) => a + R.n, 0), n = e.rows.reduce((a, R) => a + (R.questions ?? 0), 0);
  return /* @__PURE__ */ d("div", { style: {
    borderBottom: "1px solid var(--border)",
    background: t ? "var(--bg-elevated)" : void 0,
    borderLeft: t ? `2px solid ${M.you.color}` : "2px solid transparent"
  }, children: [
    /* @__PURE__ */ d(
      "button",
      {
        type: "button",
        onClick: p ? f : void 0,
        "aria-expanded": p ? t : void 0,
        title: s ? `${it[e.id]} · ${s.skill}
${s.what}` : void 0,
        style: {
          display: "block",
          width: "100%",
          textAlign: "left",
          padding: l ? "8px 10px 9px 6px" : "8px 16px 9px 10px",
          background: "transparent",
          color: "var(--text)",
          cursor: p ? "pointer" : "default",
          opacity: g ? 0.55 : 1
        },
        children: [
          /* @__PURE__ */ d("span", { style: { display: "flex", alignItems: "baseline", gap: 8 }, children: [
            /* @__PURE__ */ o(xt, { size: 12, "aria-hidden": !0, style: {
              flexShrink: 0,
              alignSelf: "center",
              color: "var(--muted)",
              transform: t ? "rotate(90deg)" : void 0,
              transition: "transform .12s",
              visibility: p ? "visible" : "hidden"
            } }),
            /* @__PURE__ */ o(
              "span",
              {
                style: { width: l ? 48 : 56, flexShrink: 0, fontSize: b.small, fontWeight: 700, color: g ? "var(--muted)" : "var(--text-strong, var(--text))" },
                title: l ? tn[e.id] : void 0,
                children: it[e.id]
              }
            ),
            !l && /* @__PURE__ */ o("span", { style: { width: 92, flexShrink: 0, fontSize: 10, color: "var(--muted)" }, children: tn[e.id] }),
            /* @__PURE__ */ d("span", { style: { flex: 1, textAlign: "right", fontSize: b.small, minWidth: 0 }, children: [
              !t && n > 0 && /* @__PURE__ */ o("span", { className: "kipo-pulse", style: {
                fontSize: 9.5,
                fontWeight: 700,
                letterSpacing: ".03em",
                textTransform: "uppercase",
                padding: "1px 6px",
                borderRadius: 99,
                border: `1px solid ${M.you.color}`,
                color: M.you.color,
                whiteSpace: "nowrap",
                marginRight: 6
              }, children: n === 1 ? "1 question" : `${n} questions` }),
              !t && !n && e.rows.some((a) => a.attention) && /* @__PURE__ */ o(
                "span",
                {
                  className: "kipo-pulse",
                  title: "A session in here needs you: a trust prompt, an ask, or HITL",
                  style: { display: "inline-block", width: 7, height: 7, borderRadius: 999, background: M.you.color, marginRight: 6 }
                }
              ),
              e.count
            ] })
          ] }),
          c > 0 && /* @__PURE__ */ o("span", { style: { display: "flex", gap: 1, height: 6, borderRadius: 4, overflow: "hidden", marginTop: 6, background: "var(--bg)" }, children: e.segments.filter((a) => a.n > 0).map((a, R) => /* @__PURE__ */ o("span", { style: { flex: a.n, background: a.color, ...a.dashed ? { border: "1px dashed var(--muted)", borderRadius: 3 } : {} } }, R)) }),
          e.ghost && /* @__PURE__ */ o("span", { style: { display: "block", fontSize: b.tiny, color: "var(--muted)", marginTop: 3, lineHeight: 1.4 }, children: e.ghost })
        ]
      }
    ),
    t && p && /* @__PURE__ */ d("div", { style: { margin: l ? "0 10px 10px 8px" : "0 16px 10px 14px", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden", background: "var(--bg)" }, children: [
      e.action && /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderBottom: e.rows.length ? "1px solid var(--border)" : void 0 }, children: [
        /* @__PURE__ */ o("span", { style: { ...F, fontSize: b.tiny, flex: 1 }, children: e.action.confirm ? "" : `${it[e.id]}'s next step` }),
        /* @__PURE__ */ o(Jt, { primary: !0, disabled: i, onClick: e.action.onClick, children: e.action.label }),
        e.action.confirm && /* @__PURE__ */ o(Jt, { disabled: i, onClick: e.action.confirm, children: "Cancel" })
      ] }),
      e.rows.map((a) => {
        var D;
        const R = () => {
          a.onOpen ? a.onOpen() : a.tile ? u(a.tile) : a.url && window.open(a.url, "_blank", "noreferrer");
        }, j = !!a.onOpen || !!a.tile || !!a.url, E = !!r && !!((D = a.selKeys) != null && D.includes(r));
        return /* @__PURE__ */ d(
          "button",
          {
            type: "button",
            onClick: j ? R : void 0,
            disabled: !j,
            title: a.tile ? `#${a.number} ${a.title}
${Je[a.tile.state]}
Click to open its session` : a.onOpen ? `${a.title}
Click to open this conversation` : a.title,
            style: {
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "6px 10px",
              borderTop: "1px solid var(--border)",
              color: "var(--text)",
              fontSize: b.small,
              background: E ? "var(--bg-elevated)" : "transparent",
              boxShadow: E ? "inset 2px 0 0 var(--accent)" : void 0,
              cursor: j ? "pointer" : "default"
            },
            onMouseEnter: (A) => {
              j && !E && (A.currentTarget.style.background = "var(--bg-hover, var(--bg-elevated))");
            },
            onMouseLeave: (A) => {
              A.currentTarget.style.background = E ? "var(--bg-elevated)" : "transparent";
            },
            children: [
              /* @__PURE__ */ d("span", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
                /* @__PURE__ */ o("span", { style: { ...F, fontSize: b.tiny, width: 42, flexShrink: 0, fontVariantNumeric: "tabular-nums", display: "inline-flex", alignItems: "center" }, children: a.number != null ? `#${a.number}` : a.onOpen ? /* @__PURE__ */ o(un, { size: 11, "aria-hidden": !0 }) : "☁" }),
                /* @__PURE__ */ o("span", { style: { flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: a.title }),
                a.pulse && /* @__PURE__ */ o("span", { className: "kipo-pulse", style: {
                  width: 6,
                  height: 6,
                  borderRadius: 9,
                  background: a.attention ? M.you.color : M.building.color,
                  flexShrink: 0
                } }),
                /* @__PURE__ */ o(
                  "span",
                  {
                    className: a.attention ? "kipo-pulse" : void 0,
                    style: {
                      fontSize: 9.5,
                      fontWeight: 700,
                      letterSpacing: ".03em",
                      textTransform: "uppercase",
                      padding: "1px 6px",
                      borderRadius: 99,
                      flexShrink: 0,
                      whiteSpace: "nowrap",
                      color: a.chip.solid ? "#14121c" : a.chip.color,
                      background: a.chip.solid ? a.chip.color : "transparent",
                      border: a.chip.solid ? "1px solid transparent" : `1px solid ${a.chip.color}`
                    },
                    children: a.chip.label
                  }
                )
              ] }),
              a.live && /* @__PURE__ */ d(
                "span",
                {
                  title: a.live.line ?? void 0,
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
                    /* @__PURE__ */ o("span", { style: { color: M.building.color }, children: Ro(a.live.at) }),
                    a.live.line ? /* @__PURE__ */ d(Se, { children: [
                      " · ",
                      a.live.line
                    ] }) : null
                  ]
                }
              )
            ]
          },
          a.key
        );
      })
    ] })
  ] });
}
const Io = (e) => e.replace(/\*\*|__|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
function Ro(e) {
  const t = e ? Date.parse(e) : NaN;
  if (Number.isNaN(t)) return "running";
  const i = Math.round((Date.now() - t) / 6e4);
  return i < 1 ? "just now" : i < 60 ? `${i}m` : `${Math.round(i / 60)}h`;
}
const $n = "kipo.rail.repoOpen", Co = () => {
  try {
    return JSON.parse(localStorage.getItem($n) || "{}");
  } catch {
    return {};
  }
};
function nn() {
  return /* @__PURE__ */ o(
    "span",
    {
      className: "kipo-pulse",
      title: `${gt.HITL}: a session in here is stopped on a trust prompt or question`,
      style: { width: 7, height: 7, borderRadius: 999, background: "#f5b14c", flexShrink: 0 }
    }
  );
}
function To({ stage: e }) {
  return /* @__PURE__ */ o("span", { style: {
    flexShrink: 0,
    fontSize: 10,
    lineHeight: "15px",
    padding: "0 6px",
    borderRadius: 999,
    border: "1px solid var(--accent)",
    color: "var(--accent)",
    whiteSpace: "nowrap"
  }, children: Qn[e] });
}
function zo({ width: e, items: t, repos: i, error: r, notice: l, selected: f, attention: u, spineSlot: g, onNew: p, onAddRepo: s, onRemoveRepo: c, onRestore: n, onSelect: a, onHide: R, onRemove: j, onCollapse: E }) {
  const [D, A] = W(""), [L, H] = W(null), [te, G] = W(!0);
  Y(() => {
    G(!0);
  }, [f]);
  const [T, J] = W(null), z = Ne(() => J(null), []), [P, oe] = W(null), [le, ce] = W(Co);
  Y(() => {
    localStorage.setItem($n, JSON.stringify(le));
  }, [le]);
  const _ = (y) => le[y] !== !1, ie = D.trim().toLowerCase(), ne = ut(() => {
    const y = /* @__PURE__ */ new Map();
    for (const K of t ?? []) {
      const C = y.get(K.repo) ?? [];
      C.push(K), y.set(K.repo, C);
    }
    const N = (i ?? []).map((K) => K.slug);
    for (const K of y.keys()) N.includes(K) || N.push(K);
    return N.map((K) => {
      const C = (i ?? []).find((U) => U.slug === K) ?? { slug: K, path: "", hidden: [] }, re = y.get(K) ?? [], de = !ie || K.toLowerCase().includes(ie), he = de ? re : re.filter((U) => U.title.toLowerCase().includes(ie));
      return { meta: C, rows: he, show: !ie || de || he.length > 0 };
    }).filter((K) => K.show);
  }, [t, i, ie]);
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
            /* @__PURE__ */ o(Ee, { primary: !0, onClick: p, children: /* @__PURE__ */ d("span", { style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
              /* @__PURE__ */ o(jn, { size: 14 }),
              "New effort"
            ] }) }),
            /* @__PURE__ */ o("span", { title: "Add a repo: it joins this sidebar with all its maps and efforts under it", children: /* @__PURE__ */ o(Ee, { onClick: s, children: /* @__PURE__ */ d("span", { style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
              /* @__PURE__ */ o(Kn, { size: 14 }),
              "Add repo"
            ] }) }) })
          ] }),
          /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 4 }, children: [
            /* @__PURE__ */ o(
              "input",
              {
                value: D,
                onChange: (y) => A(y.target.value),
                placeholder: "Filter efforts",
                "aria-label": "Filter efforts",
                style: { ...pt, fontSize: b.small, padding: "4px 8px", flex: 1, minWidth: 0 }
              }
            ),
            /* @__PURE__ */ o(
              "button",
              {
                type: "button",
                onClick: E,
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
          !r && l && /* @__PURE__ */ o("div", { style: { color: "#f5b14c", fontSize: b.tiny, padding: "4px 6px", lineHeight: 1.4 }, children: l }),
          t === null && !r && /* @__PURE__ */ o("div", { style: { ...F, fontSize: b.small, padding: "4px 6px" }, children: "Loading…" }),
          t !== null && !ne.length && /* @__PURE__ */ o("div", { style: { ...F, fontSize: b.small, padding: "4px 6px" }, children: ie ? "Nothing matches." : "No repos yet. Add one; its maps and efforts show up under it." }),
          ne.map((y) => {
            const N = _(y.meta.slug) || !!ie, K = y.meta.slug.split("/").pop() ?? y.meta.slug;
            return /* @__PURE__ */ d("div", { style: { marginTop: 4 }, children: [
              /* @__PURE__ */ d(
                "div",
                {
                  onContextMenu: (C) => {
                    C.preventDefault(), oe({ slug: y.meta.slug, x: C.clientX, y: C.clientY, confirm: !1 });
                  },
                  onPointerEnter: () => H(`repo:${y.meta.slug}`),
                  onPointerLeave: () => H((C) => C === `repo:${y.meta.slug}` ? null : C),
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    borderRadius: 6,
                    padding: "3px 4px",
                    background: L === `repo:${y.meta.slug}` ? "var(--bg-hover, rgba(255,255,255,0.05))" : "transparent"
                  },
                  children: [
                    /* @__PURE__ */ d(
                      "button",
                      {
                        type: "button",
                        onClick: () => ce((C) => ({ ...C, [y.meta.slug]: !N })),
                        "aria-expanded": N,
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
                          /* @__PURE__ */ o(xt, { size: 11, "aria-hidden": !0, style: {
                            flexShrink: 0,
                            color: "var(--muted)",
                            transition: "transform .12s",
                            transform: N ? "rotate(90deg)" : void 0
                          } }),
                          /* @__PURE__ */ o(dn, { size: 13, "aria-hidden": !0, style: { flexShrink: 0, color: "var(--muted)" } }),
                          /* @__PURE__ */ o("span", { style: { fontSize: b.small, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }, children: K }),
                          !N && (u ?? 0) > 0 && (f == null ? void 0 : f.startsWith(`${y.meta.slug}#`)) && /* @__PURE__ */ o(nn, {}),
                          /* @__PURE__ */ o("span", { style: { ...F, fontSize: b.tiny, flexShrink: 0 }, children: y.rows.length || (N ? "" : "0") })
                        ]
                      }
                    ),
                    (L === `repo:${y.meta.slug}` || (P == null ? void 0 : P.slug) === y.meta.slug) && /* @__PURE__ */ o(
                      "button",
                      {
                        type: "button",
                        "aria-label": `More for ${y.meta.slug}`,
                        "aria-haspopup": "menu",
                        title: "More",
                        onClick: (C) => {
                          C.stopPropagation();
                          const re = C.currentTarget.getBoundingClientRect();
                          oe({ slug: y.meta.slug, x: re.left, y: re.bottom + 2, confirm: !1 });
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
                        children: /* @__PURE__ */ o(_t, { size: 13 })
                      }
                    )
                  ]
                }
              ),
              N && !y.rows.length && /* @__PURE__ */ o("div", { style: { ...F, fontSize: b.tiny, padding: "2px 6px 4px 24px" }, children: "No maps or efforts yet." }),
              N && y.rows.length > 0 && /* @__PURE__ */ o("div", { style: { marginTop: 2, display: "flex", flexDirection: "column", gap: 6 }, children: y.rows.map((C) => {
                const re = `${C.repo}#${C.number}`, de = re === f, he = de && !!g && te;
                return /* @__PURE__ */ d(
                  "div",
                  {
                    style: {
                      position: "relative",
                      borderRadius: 8,
                      overflow: "hidden",
                      background: "var(--bg)",
                      // The open map glows; the rest sit as quiet cards.
                      border: `1px solid ${de ? "var(--accent)" : "var(--border)"}`,
                      boxShadow: de ? "0 0 12px color-mix(in srgb, var(--accent) 35%, transparent)" : void 0
                    },
                    onContextMenu: (U) => {
                      U.preventDefault(), J({ key: re, item: C, x: U.clientX, y: U.clientY, confirm: !1 });
                    },
                    onPointerEnter: () => H(re),
                    onPointerLeave: () => H((U) => U === re ? null : U),
                    children: [
                      /* @__PURE__ */ d(
                        "button",
                        {
                          type: "button",
                          onClick: () => {
                            de ? G((U) => !U) : a(C);
                          },
                          "aria-current": de ? "page" : void 0,
                          "aria-expanded": de && g ? te : void 0,
                          title: de ? te ? "Fold this effort's stations away" : "Show this effort's stations" : void 0,
                          style: {
                            display: "block",
                            width: "100%",
                            textAlign: "left",
                            padding: "6px 8px",
                            cursor: "pointer",
                            background: de ? "var(--bg-elevated)" : "transparent",
                            color: "var(--text)"
                          },
                          children: [
                            /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 4 }, children: [
                              /* @__PURE__ */ o(xt, { size: 11, "aria-hidden": !0, style: {
                                flexShrink: 0,
                                color: "var(--muted)",
                                transition: "transform .12s",
                                transform: he ? "rotate(90deg)" : void 0
                              } }),
                              /* @__PURE__ */ d("span", { style: { ...de ? Te : {}, flex: 1, minWidth: 0, fontSize: b.body, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: [
                                /* @__PURE__ */ d("span", { style: { ...F, fontWeight: 600, fontVariantNumeric: "tabular-nums" }, children: [
                                  "#",
                                  C.number
                                ] }),
                                " ",
                                C.title
                              ] }),
                              de && !he && (u ?? 0) > 0 && /* @__PURE__ */ o(nn, {})
                            ] }),
                            (() => {
                              var ge;
                              if (he)
                                return /* @__PURE__ */ d("div", { style: { ...F, fontSize: b.tiny, marginTop: 4, display: "flex", alignItems: "center", gap: 6 }, children: [
                                  /* @__PURE__ */ o($t, { kind: C.kind, map: C.mapIssue }),
                                  /* @__PURE__ */ o("span", { style: { flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: C.repo.split("/").pop() }),
                                  /* @__PURE__ */ o("span", { style: { flexShrink: 0 }, children: Yt(C.updatedAt) })
                                ] });
                              const U = (ge = C.frontier) != null && ge.stations ? bo(C.frontier.stations) : null;
                              return /* @__PURE__ */ d(Se, { children: [
                                U && /* @__PURE__ */ o("div", { style: { marginTop: 6 }, children: /* @__PURE__ */ o(vo, { glance: U }) }),
                                /* @__PURE__ */ d("div", { style: { ...F, fontSize: b.tiny, marginTop: 4, display: "flex", alignItems: "center", gap: 6 }, children: [
                                  /* @__PURE__ */ o($t, { kind: C.kind, map: C.mapIssue }),
                                  !U && /* @__PURE__ */ o(To, { stage: C.stage ?? Vn(C.column) }),
                                  /* @__PURE__ */ o(
                                    "span",
                                    {
                                      title: U ? `${U.bits || U.front}

${gt.HITL}
${gt.Agent}` : void 0,
                                      style: { flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
                                      children: U ? U.bits || U.front : C.repo.split("/").pop()
                                    }
                                  ),
                                  /* @__PURE__ */ o("span", { style: { flexShrink: 0 }, children: Yt(C.updatedAt) })
                                ] })
                              ] });
                            })()
                          ]
                        }
                      ),
                      (L === re || de || (T == null ? void 0 : T.key) === re) && /* @__PURE__ */ o(
                        "button",
                        {
                          type: "button",
                          "aria-label": `More for ${C.title}`,
                          "aria-haspopup": "menu",
                          title: "More",
                          onClick: (U) => {
                            U.stopPropagation();
                            const ge = U.currentTarget.getBoundingClientRect();
                            J({ key: re, item: C, x: ge.left, y: ge.bottom + 2, confirm: !1 });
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
                          children: /* @__PURE__ */ o(_t, { size: 14 })
                        }
                      ),
                      he && /* @__PURE__ */ o("div", { ref: g, style: { borderTop: "1px solid var(--border)" } })
                    ]
                  },
                  re
                );
              }) }),
              N && y.meta.hidden.length > 0 && /* @__PURE__ */ d(
                "button",
                {
                  type: "button",
                  onClick: () => n(y.meta.slug, y.meta.hidden),
                  title: `Removed from the sidebar: #${y.meta.hidden.join(", #")}. Click to restore them.`,
                  style: {
                    ...F,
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
        T && !T.confirm && /* @__PURE__ */ o(Xt, { x: T.x, y: T.y, onClose: z, items: [
          { label: "Open on GitHub", icon: Gt, onSelect: () => window.open(T.item.url, "_blank", "noreferrer") },
          { separator: !0 },
          { label: "Remove from sidebar…", icon: qn, danger: !0, onSelect: () => J({ ...T, confirm: "hide" }) },
          ...T.item.kind === "map" ? [] : [
            { label: "Close effort as not planned…", icon: Ft, danger: !0, onSelect: () => J({ ...T, confirm: "remove" }) }
          ]
        ] }),
        (T == null ? void 0 : T.confirm) === "hide" && /* @__PURE__ */ o(
          yt,
          {
            x: T.x,
            y: T.y,
            onClose: z,
            action: "Remove",
            title: `Remove "${T.item.title}" from the sidebar?`,
            onConfirm: () => R(T.item),
            children: T.item.kind === "map" ? `The map stays open on GitHub. Its repo's "removed · restore" line brings it back.` : `Its issue stays open on GitHub. Its repo's "removed · restore" line brings it back.`
          }
        ),
        (T == null ? void 0 : T.confirm) === "remove" && /* @__PURE__ */ o(
          yt,
          {
            x: T.x,
            y: T.y,
            onClose: z,
            action: "Close it",
            title: `Close "${T.item.title}" as not planned?`,
            onConfirm: () => j(T.item),
            children: "Its issue closes on GitHub as not planned and it leaves the sidebar."
          }
        ),
        P && !P.confirm && /* @__PURE__ */ o(Xt, { x: P.x, y: P.y, onClose: () => oe(null), items: [
          { label: "Open on GitHub", icon: Gt, onSelect: () => window.open(`https://github.com/${P.slug}`, "_blank", "noreferrer") },
          { separator: !0 },
          { label: "Remove repo…", icon: Ft, danger: !0, onSelect: () => oe({ ...P, confirm: !0 }) }
        ] }),
        (P == null ? void 0 : P.confirm) && /* @__PURE__ */ o(
          yt,
          {
            x: P.x,
            y: P.y,
            onClose: () => oe(null),
            action: "Remove",
            title: `Remove ${P.slug} from KiPo?`,
            onConfirm: () => c(P.slug),
            children: "Its efforts and maps leave the sidebar. Nothing on GitHub or on disk changes, and adding it again brings them back."
          }
        )
      ]
    }
  );
}
function Oo({ items: e, selected: t, attention: i, onNew: r, onSelect: l, onExpand: f }) {
  const u = (p) => {
    var c;
    const s = (c = p.frontier) == null ? void 0 : c.counts;
    return s ? s.you ? "#f5b14c" : s.afk ? "#2dd4bf" : s.building || s.review ? "#60a5fa" : s.done ? "#3fae6a" : "var(--muted)" : "var(--muted)";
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
    /* @__PURE__ */ o("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, paddingTop: 6, scrollbarWidth: "none" }, children: (e ?? []).map((p) => {
      const s = `${p.repo}#${p.number}`, c = s === t;
      return /* @__PURE__ */ o(
        "button",
        {
          type: "button",
          onClick: () => l(p),
          title: `${p.title} (${p.repo.split("/").pop()})`,
          "aria-current": c ? "page" : void 0,
          style: { ...g, background: c ? "var(--bg-elevated)" : "transparent", border: c ? "1px solid var(--border)" : "1px solid transparent", flexShrink: 0 },
          children: /* @__PURE__ */ o(
            "span",
            {
              className: c && (i ?? 0) > 0 ? "kipo-pulse" : void 0,
              style: { width: 10, height: 10, borderRadius: 3, background: c && (i ?? 0) > 0 ? "#f5b14c" : u(p) }
            }
          )
        },
        s
      );
    }) })
  ] });
}
const on = [
  { id: "idea", title: "An idea", hint: "Grill it, spec and ticket it, build it.", begins: "a grilling: an interview that sharpens the idea. Then the spec and tickets, then the build." },
  { id: "small", title: "A small change", hint: "Grill briefly, then build in the same session.", begins: "a short grilling, then the build in the same conversation. No spec or tickets." },
  { id: "huge", title: "A huge effort", hint: "Too many unknowns: map the decisions first.", begins: "a wayfinder map. Its decision tickets fill the Decide lane." },
  { id: "issue", title: "An incoming issue", hint: "Triage it until an agent can pick it up.", begins: "triaging the issue. Once an agent can take it, it moves to the Deliver lane." },
  { id: "bug", title: "A hard bug", hint: "Diagnose it with a tight loop, then fix it.", begins: "a diagnosis: a command that goes red on the bug, then the fix." }
], dt = (e) => /* @__PURE__ */ o("span", { style: { ...Te, fontSize: b.body, display: "block", marginBottom: 6 }, children: e }), Ao = (e) => {
  const t = e.trim().match(/(?:issues\/|#)?(\d+)\s*$/);
  return t ? Number(t[1]) : null;
};
function Eo({ onStarted: e, onCancel: t }) {
  const [i, r] = W(""), [l, f] = W(null), [u, g] = W(""), [p, s] = W(!1), [c, n] = W(!1), [a, R] = W("idea"), [j, E] = W(""), [D, A] = W(!1), [L, H] = W(""), te = xe(null);
  Y(() => {
    var z;
    l !== null && ((z = te.current) == null || z.focus());
  }, [l !== null]), Y(() => {
    fe.discoverRepos().then((z) => f(
      z.repos.filter((P) => P.slug && !P.worktree).sort((P, oe) => Number(oe.configured) - Number(P.configured) || P.name.localeCompare(oe.name))
    )).catch((z) => {
      H(Ce(z)), f([]);
    });
  }, []);
  const G = (z) => {
    s(!1), g(z), l && !l.some((P) => P.path === z) && f([...l, { path: z, name: z.split("/").pop() || z, slug: null, remote: null, worktree: !1, configured: !1 }]);
  }, T = async () => {
    const z = a === "issue" && j.trim() ? Ao(j) : null;
    if (a === "issue" && j.trim() && z == null) {
      H("Give the issue as a number or its link.");
      return;
    }
    if (!i.trim() && !z) {
      H("Say what you want to do first.");
      return;
    }
    if (!u) {
      H("Choose which project this is for.");
      return;
    }
    A(!0), H("");
    try {
      e(await fe.startInitiative({
        path: u,
        description: i.trim() || `Issue #${z}`,
        start: a,
        worktree: c,
        sourceIssue: z
      }));
    } catch (P) {
      H(Ce(P)), A(!1);
    }
  }, J = on.find((z) => z.id === a);
  return /* @__PURE__ */ d("div", { style: { maxWidth: 460, margin: "0 auto 24px", display: "flex", flexDirection: "column", gap: 18 }, children: [
    /* @__PURE__ */ d("div", { children: [
      /* @__PURE__ */ o("div", { style: { ...Te, fontSize: 18 }, children: "Start an effort" }),
      /* @__PURE__ */ o("div", { style: { ...F, fontSize: b.body, marginTop: 4 }, children: "Describe it, pick where it starts, and the agent takes it through Matt Pocock's flow with you, one layer at a time." })
    ] }),
    /* @__PURE__ */ o(Ge, { children: L }),
    /* @__PURE__ */ d("div", { children: [
      dt("Which project is this for?"),
      /* @__PURE__ */ d(
        "select",
        {
          ref: te,
          value: u,
          onChange: (z) => z.target.value === "__pick" ? s(!0) : g(z.target.value),
          style: pt,
          disabled: l === null,
          children: [
            /* @__PURE__ */ o("option", { value: "", children: l === null ? "Looking for your projects…" : "Choose a project…" }),
            l == null ? void 0 : l.map((z) => /* @__PURE__ */ o("option", { value: z.path, children: z.slug ?? z.name }, z.path)),
            /* @__PURE__ */ o("option", { value: "__pick", children: "Another folder…" })
          ]
        }
      ),
      u && /* @__PURE__ */ d("div", { style: { marginTop: 6, display: "flex", flexDirection: "column", gap: 6 }, children: [
        /* @__PURE__ */ o("div", { children: /* @__PURE__ */ o(pn, { path: u }) }),
        /* @__PURE__ */ d("label", { style: { display: "flex", gap: 8, alignItems: "flex-start", fontSize: b.body }, children: [
          /* @__PURE__ */ o("input", { type: "checkbox", checked: c, onChange: (z) => n(z.target.checked), style: { marginTop: 3 } }),
          /* @__PURE__ */ d("span", { children: [
            "Work in a fresh worktree",
            /* @__PURE__ */ o("span", { style: F, children: " so your main checkout stays untouched" })
          ] })
        ] })
      ] }),
      p && /* @__PURE__ */ o("div", { style: { marginTop: 8 }, children: /* @__PURE__ */ o(hn, { busy: null, onAdd: G, actionLabel: "Use" }) })
    ] }),
    /* @__PURE__ */ d("label", { children: [
      dt("What do you want to do?"),
      /* @__PURE__ */ o(
        "textarea",
        {
          value: i,
          onChange: (z) => r(z.target.value),
          rows: 3,
          placeholder: "e.g. Add login with Google, the export button crashes on large files, or a billing platform our products can share",
          style: { ...pt, resize: "vertical", lineHeight: 1.45 }
        }
      )
    ] }),
    /* @__PURE__ */ d("fieldset", { style: { border: 0, padding: 0, margin: 0 }, children: [
      /* @__PURE__ */ o("legend", { style: { padding: 0 }, children: dt("Where does this start?") }),
      /* @__PURE__ */ o("div", { style: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }, children: on.map((z) => {
        const P = a === z.id;
        return /* @__PURE__ */ d(
          "label",
          {
            style: {
              display: "block",
              padding: "8px 10px 9px",
              cursor: "pointer",
              borderRadius: 8,
              border: `1px solid ${P ? "var(--accent)" : "var(--border)"}`,
              background: P ? "var(--accent-subtle, var(--bg-elevated))" : "var(--card, var(--bg))",
              color: "var(--text)"
            },
            children: [
              /* @__PURE__ */ o(
                "input",
                {
                  type: "radio",
                  name: "start",
                  checked: P,
                  onChange: () => R(z.id),
                  style: { position: "absolute", opacity: 0, pointerEvents: "none" }
                }
              ),
              /* @__PURE__ */ o("div", { style: { ...Te, fontSize: b.body }, children: z.title }),
              /* @__PURE__ */ o("div", { style: { ...F, fontSize: b.small, marginTop: 3, lineHeight: 1.4 }, children: z.hint })
            ]
          },
          z.id
        );
      }) }),
      /* @__PURE__ */ d("div", { style: { ...F, fontSize: b.small, marginTop: 8 }, children: [
        "Starts with ",
        J.begins
      ] })
    ] }),
    a === "issue" && /* @__PURE__ */ d("label", { children: [
      dt("Which issue? (optional)"),
      /* @__PURE__ */ o(
        "input",
        {
          value: j,
          onChange: (z) => E(z.target.value),
          placeholder: "#42 or its link, if it's already filed",
          style: pt
        }
      )
    ] }),
    /* @__PURE__ */ d("div", { style: { display: "flex", gap: 8, alignItems: "center" }, children: [
      /* @__PURE__ */ o(Ee, { primary: !0, disabled: D, onClick: T, children: D ? "Starting…" : "Start the conversation" }),
      t && /* @__PURE__ */ o(Ee, { onClick: t, children: "Never mind" })
    ] }),
    /* @__PURE__ */ o("div", { style: { ...F, fontSize: b.small, lineHeight: 1.5 }, children: "Each effort is a GitHub issue in the project. Its decisions, spec and tickets live there and in the repo, so they also work outside KiPo." })
  ] });
}
const rn = 6, _e = (e, t) => (e.blockers ?? e.blockedBy).filter((i) => t.has(i) && i !== e.number);
function Mo(e, t) {
  const i = new Map(e.map((a) => [a.number, a])), r = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Set(), f = (a) => {
    if (r.has(a.number)) return r.get(a.number);
    if (l.has(a.number)) return 0;
    l.add(a.number);
    const R = _e(a, i), j = R.length ? 1 + Math.max(...R.map((E) => f(i.get(E)))) : 0;
    return l.delete(a.number), r.set(a.number, j), j;
  };
  e.forEach(f);
  const u = e.length ? Math.max(...e.map((a) => r.get(a.number))) + 1 : 0, g = t ? [e.filter((a) => a.lane === "decide"), e.filter((a) => a.lane !== "decide")] : [e], p = /* @__PURE__ */ new Map(), s = [];
  let c = 0, n = null;
  return g.forEach((a, R) => {
    if (!a.length) return;
    t && R === 1 && c > 0 && (n = c, c += 0.6);
    let j = 0;
    const E = [];
    for (let D = 0; D < u; D++) {
      const A = a.filter((H) => r.get(H.number) === D), L = (H) => {
        const te = _e(H, i).map((G) => p.get(G)).filter((G) => G !== void 0);
        return te.length ? te.reduce((G, T) => G + T, 0) / te.length : H.number / 1e3;
      };
      A.sort((H, te) => L(H) - L(te) || H.number - te.number), A.forEach((H, te) => p.set(H.number, c + te)), E.push(A), j = Math.max(j, A.length);
    }
    E.forEach((D, A) => {
      const L = (j - D.length) / 2;
      D.forEach((H, te) => {
        const G = c + te + L;
        p.set(H.number, G), s.push({ tile: H, col: A, row: G });
      });
    }), c += j;
  }), { placed: s, cols: u, rows: c, split: n };
}
function Wo({ tiles: e, focus: t, fog: i = 0, onOpen: r, statuses: l, labeled: f, bands: u, highlight: g, dimOthers: p = !0, down: s }) {
  const c = xe(null), [n, a] = W(0), [R, j] = W(null);
  if (Y(() => {
    const w = c.current;
    if (!w) return;
    const ee = new ResizeObserver(() => a(w.clientWidth));
    return ee.observe(w), a(w.clientWidth), () => ee.disconnect();
  }, []), !e.length) return null;
  const E = new Map(e.map((w) => [w.number, w])), D = /* @__PURE__ */ new Set();
  for (const w of e) for (const ee of _e(w, E))
    D.add(ee), D.add(w.number);
  const A = e.length > 1 ? e.filter((w) => !D.has(w.number)) : [], L = A.length ? e.filter((w) => D.has(w.number)) : e, { placed: H, cols: te, rows: G, split: T } = Mo(L, !!u), J = 30, z = !!s && !u, P = u ? 52 : 0, oe = z ? 12 : u ? 64 : f ? 40 : 48, le = i > 0 && !z ? Math.min(i, 4) : 0, ce = le ? oe + J : 0, _ = z ? Math.max(1, G) : te, ie = n && _ ? Math.floor((n - 2 - 2 * rn - P - ce - (_ - 1) * oe) / _) : 168, ne = f ? Math.max(z ? 120 : 110, Math.min(u ? 240 : z ? 260 : 200, ie)) : J, y = J + 6, N = z ? 30 : f ? 10 : 8, K = L.length ? te : 0, C = z ? (L.length ? _ * (ne + oe) - oe : 0) + 2 : P + (K ? K * (ne + oe) - oe : 0) + ce + 2, re = T ?? G, de = z ? K : Math.max(G, le), he = (w) => 1 + w * (y + N), U = L.length || le ? he(de) - N + 1 : 0, ge = new Map(H.map((w) => [w.tile.number, z ? { x: 1 + w.row * (ne + oe), y: he(w.col) } : { x: P + 1 + w.col * (ne + oe), y: he(w.row) }])), ze = /* @__PURE__ */ new Set();
  if (t != null) {
    ze.add(t);
    const w = E.get(t);
    w && _e(w, E).forEach((ee) => ze.add(ee)), e.forEach((ee) => {
      _e(ee, E).includes(t) && ze.add(ee.number);
    });
  }
  const Re = R != null && E.has(R) ? new Set(Ct(e, R).map((w) => w.number)) : null, Me = (w) => Re ? Re.has(w) : (g ? g.has(w) : !0) && (t == null || !p || ze.has(w)), O = (w) => w.state === "you" || w.state === "afk", q = (w) => O(w) && w.number !== t ? `0 0 0 2px var(--bg), 0 0 0 3.5px ${M[w.state].color}` : void 0, ue = [];
  for (const w of L) for (const ee of _e(w, E)) ue.push({ from: E.get(ee), to: w });
  const we = T != null ? he(T) + 0.3 * (y + N) - N / 2 : null;
  return (
    // PAD keeps the frontier ring and the open outline (both drawn outside the
    // tile) inside the scroller, which would otherwise clip them.
    /* @__PURE__ */ d("div", { ref: c, style: { overflowX: "auto", padding: rn, scrollbarWidth: "thin", minWidth: 0 }, children: [
      /* @__PURE__ */ d("div", { style: { position: "relative", width: C, height: U, minWidth: C }, children: [
        /* @__PURE__ */ d("svg", { width: C, height: U, style: { position: "absolute", inset: 0, overflow: "visible" }, "aria-hidden": !0, children: [
          /* @__PURE__ */ o("defs", { children: /* @__PURE__ */ o("marker", { id: "kipo-arrow", viewBox: "0 0 8 8", refX: "7", refY: "4", markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse", children: /* @__PURE__ */ o("path", { d: "M0,0 L8,4 L0,8 z", fill: "var(--muted)" }) }) }),
          we != null && /* @__PURE__ */ o("line", { x1: 0, x2: C, y1: we, y2: we, stroke: "var(--border)", strokeDasharray: "2 4" }),
          ue.map(({ from: w, to: ee }) => {
            const be = ge.get(w.number), ve = ge.get(ee.number);
            if (!be || !ve) return null;
            const me = w.state === "done", Ae = Re ? Re.has(w.number) && Re.has(ee.number) : t != null && (w.number === t || ee.number === t), ye = Re ? !Ae : t != null && p && !Ae || !Me(w.number) || !Me(ee.number), Ye = z ? (() => {
              const $e = be.x + J / 2, We = be.y + y + 2, De = ve.x + J / 2, Le = ve.y - 2, Pe = (We + Le) / 2;
              return `M${$e},${We} C${$e},${Pe} ${De},${Pe} ${De},${Le}`;
            })() : (() => {
              const $e = be.x + ne + 2, We = be.y + y / 2, De = ve.x - 2, Le = ve.y + y / 2, Pe = ($e + De) / 2;
              return `M${$e},${We} C${Pe},${We} ${Pe},${Le} ${De},${Le}`;
            })();
            return /* @__PURE__ */ o(
              "path",
              {
                d: Ye,
                fill: "none",
                stroke: Ae ? "var(--text)" : "var(--muted)",
                strokeWidth: Ae ? 1.6 : 1.2,
                strokeDasharray: me ? "3 3" : void 0,
                opacity: ye ? 0.15 : me ? 0.45 : 0.8,
                markerEnd: "url(#kipo-arrow)"
              },
              `${w.number}-${ee.number}`
            );
          })
        ] }),
        u && H.length > 0 && ["decide", "deliver"].map((w) => {
          const ee = H.filter((ve) => w === "decide" ? ve.tile.lane === "decide" : ve.tile.lane !== "decide").map((ve) => ve.row);
          if (!ee.length) return null;
          const be = (Math.min(...ee) + Math.max(...ee)) / 2;
          return /* @__PURE__ */ o("span", { style: { position: "absolute", left: 0, top: he(be) + y / 2 - 8, fontSize: b.tiny, fontWeight: 600, color: "var(--muted)" }, children: w === "decide" ? "Decide" : "Deliver" }, w);
        }),
        H.map(({ tile: w }) => {
          const ee = ge.get(w.number);
          return /* @__PURE__ */ d(
            "div",
            {
              onPointerEnter: () => j(w.number),
              onPointerLeave: () => j((be) => be === w.number ? null : be),
              style: {
                position: "absolute",
                left: ee.x,
                top: ee.y,
                width: ne,
                display: "flex",
                alignItems: "center",
                gap: 8,
                opacity: Me(w.number) ? 1 : 0.28,
                transition: "opacity .15s"
              },
              children: [
                /* @__PURE__ */ o(
                  "span",
                  {
                    title: q(w) ? "On the frontier: open and unblocked" : void 0,
                    style: { borderRadius: 8, boxShadow: q(w), display: "inline-flex" },
                    children: /* @__PURE__ */ o(Vt, { tile: w, size: J, onClick: () => r(w), open: w.number === t, status: l == null ? void 0 : l[w.number] })
                  }
                ),
                f && /* @__PURE__ */ o(
                  "button",
                  {
                    type: "button",
                    onClick: () => r(w),
                    title: w.title,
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
                      fontWeight: w.number === t ? 600 : 400,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden"
                    },
                    children: w.title
                  }
                )
              ]
            },
            w.number
          );
        }),
        Array.from({ length: le }).map((w, ee) => /* @__PURE__ */ o(
          "div",
          {
            title: `${i} question${i === 1 ? "" : "s"} not yet specified`,
            style: {
              position: "absolute",
              left: P + 1 + K * (ne + oe),
              top: he(Math.max(0, (re - le) / 2) + ee),
              width: J,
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
          `fog-${ee}`
        ))
      ] }),
      A.length > 0 && /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 8, marginTop: 10, flexWrap: "wrap", paddingLeft: P }, children: [
        /* @__PURE__ */ o("span", { style: { fontSize: b.tiny, color: "var(--muted)", marginRight: 2 }, children: "Not linked to anything" }),
        A.map((w) => /* @__PURE__ */ o("span", { style: { opacity: Me(w.number) ? 1 : 0.28, borderRadius: 8, display: "inline-flex", boxShadow: q(w) }, children: /* @__PURE__ */ o(Vt, { tile: w, size: J, onClick: () => r(w), open: w.number === t, status: l == null ? void 0 : l[w.number] }) }, w.number))
      ] }),
      /* @__PURE__ */ d("div", { style: { display: "flex", gap: 14, marginTop: 8, fontSize: b.tiny, color: "var(--muted)", flexWrap: "wrap", paddingLeft: P }, children: [
        /* @__PURE__ */ d("span", { children: [
          /* @__PURE__ */ o("svg", { width: "22", height: "6", "aria-hidden": !0, children: /* @__PURE__ */ o("line", { x1: "0", y1: "3", x2: "22", y2: "3", stroke: "var(--muted)", strokeWidth: "1.2" }) }),
          " still blocks"
        ] }),
        /* @__PURE__ */ d("span", { children: [
          /* @__PURE__ */ o("svg", { width: "22", height: "6", "aria-hidden": !0, children: /* @__PURE__ */ o("line", { x1: "0", y1: "3", x2: "22", y2: "3", stroke: "var(--muted)", strokeWidth: "1.2", strokeDasharray: "3 3", opacity: ".6" }) }),
          " blocker closed"
        ] }),
        /* @__PURE__ */ d("span", { children: [
          /* @__PURE__ */ o("span", { style: { display: "inline-block", width: 9, height: 9, borderRadius: 3, boxShadow: `0 0 0 1.5px ${M.you.color}`, marginRight: 5 } }),
          "frontier: open and unblocked"
        ] }),
        i > 0 && /* @__PURE__ */ o("span", { children: "? not yet specified" })
      ] })
    ] })
  );
}
function Ct(e, t) {
  const i = new Map(e.map((g) => [g.number, g]));
  if (!i.has(t)) return [];
  const r = /* @__PURE__ */ new Set([t]), l = [t];
  for (; l.length; ) {
    const g = i.get(l.pop());
    for (const p of g ? _e(g, i) : []) r.has(p) || (r.add(p), l.push(p));
  }
  const f = /* @__PURE__ */ new Set([t]), u = [t];
  for (; u.length; ) {
    const g = u.pop();
    for (const p of e)
      !f.has(p.number) && _e(p, i).includes(g) && (f.add(p.number), r.add(p.number), u.push(p.number));
  }
  return e.filter((g) => r.has(g.number));
}
function Ho(e) {
  if (!e) return "";
  const t = Math.max(0, (Date.now() - new Date(e).getTime()) / 1e3);
  return t < 60 ? "just now" : t < 3600 ? `${Math.floor(t / 60)}m ago` : t < 86400 ? `${Math.floor(t / 3600)}h ago` : `${Math.floor(t / 86400)}d ago`;
}
function No({ slot: e, active: t, ended: i }) {
  const [r, l] = W(null), [f, u] = W(""), g = xe(null), p = xe(!0);
  return Y(() => {
    let s = !0;
    const c = () => fe.sessionTail(e, 60).then((a) => {
      s && (l(a.events), u(""));
    }).catch((a) => {
      s && u(Ce(a));
    });
    if (c(), !t || i) return () => {
      s = !1;
    };
    const n = setInterval(c, 4e3);
    return () => {
      s = !1, clearInterval(n);
    };
  }, [e, t, i]), Y(() => {
    var s;
    p.current && ((s = g.current) == null || s.scrollIntoView({ block: "end" }));
  }, [r]), /* @__PURE__ */ d("div", { style: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }, children: [
    /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "6px 16px", borderBottom: "1px solid var(--border)" }, children: [
      !i && /* @__PURE__ */ o("span", { className: "kipo-pulse", "aria-hidden": !0, style: { width: 7, height: 7, borderRadius: 99, background: M.building.color, flexShrink: 0 } }),
      /* @__PURE__ */ o("span", { style: { ...F, fontSize: b.tiny, lineHeight: 1.4 }, children: i ? /* @__PURE__ */ d(Se, { children: [
        "This session has ended — a read-only record of what it did, from its transcript. Its slot ",
        /* @__PURE__ */ o("code", { style: { fontSize: b.tiny }, children: e }),
        " is closed in Kiro."
      ] }) : /* @__PURE__ */ d(Se, { children: [
        "Running in the background — read-only progress from its transcript. To chat with it, open ",
        /* @__PURE__ */ o("code", { style: { fontSize: b.tiny }, children: e }),
        " in Kiro's session window."
      ] }) })
    ] }),
    /* @__PURE__ */ d(
      "div",
      {
        onScroll: (s) => {
          const c = s.currentTarget;
          p.current = c.scrollHeight - c.scrollTop - c.clientHeight < 40;
        },
        style: { flex: 1, minHeight: 0, overflowY: "auto", padding: "10px 16px", scrollbarWidth: "thin" },
        children: [
          /* @__PURE__ */ o(Ge, { children: f }),
          r === null && !f && /* @__PURE__ */ o("div", { style: { ...F, fontSize: b.small }, children: "Reading its transcript…" }),
          r !== null && r.length === 0 && !f && /* @__PURE__ */ o("div", { style: { ...F, fontSize: b.small }, children: "No steps recorded yet." }),
          /* @__PURE__ */ o("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: (r ?? []).map((s, c) => /* @__PURE__ */ d("div", { style: { display: "flex", flexDirection: "column", gap: 1 }, children: [
            /* @__PURE__ */ d("span", { style: { ...F, fontSize: b.tiny, display: "flex", gap: 6 }, children: [
              /* @__PURE__ */ o("span", { style: { fontWeight: 700, color: s.role === "user" ? M.you.text : "var(--muted)" }, children: s.role === "user" ? "You" : "Agent" }),
              s.ts && /* @__PURE__ */ o("span", { children: Ho(s.ts) })
            ] }),
            s.tool ? /* @__PURE__ */ o("span", { style: { fontSize: b.small, fontFamily: "var(--font-mono, monospace)", color: "var(--muted)", whiteSpace: "pre-wrap", wordBreak: "break-word" }, children: s.text }) : /* @__PURE__ */ o("div", { style: { fontSize: b.body, lineHeight: 1.5 }, children: /* @__PURE__ */ o(kt, { content: s.text }) })
          ] }, c)) }),
          /* @__PURE__ */ o("div", { ref: g })
        ]
      }
    )
  ] });
}
function Do({ repo: e, number: t, items: i, prompts: r = [], onOpenPrompt: l, onError: f, onSize: u, bottomOffset: g = 122 }) {
  const p = zt(), s = (O) => `${O.slot}:${O.d.id}`;
  for (const O of i) O.d.answer && yo(O.slot, O.d.id);
  const c = i.filter((O) => At(O.d) && !Ht(O.slot, O.d.id)), [n, a] = W({}), [R, j] = W({}), [E, D] = W(0), [A, L] = W(!1), [H, te] = W(!1), G = xe(null), T = r, J = c.map(s).join(",") + "|" + T.map((O) => O.slot).join(","), z = xe(J);
  Y(() => {
    z.current !== J && (z.current = J, D(0), a({}), j({}), J !== "|" && te(!1));
  }, [J]);
  const P = xe(null), oe = Ne((O) => {
    var ue;
    if ((ue = P.current) == null || ue.disconnect(), P.current = null, !O) {
      u == null || u(0);
      return;
    }
    const q = () => u == null ? void 0 : u(O.offsetHeight);
    q(), P.current = new ResizeObserver(q), P.current.observe(O);
  }, [u]);
  if (!c.length && !T.length) return null;
  const le = c.length + T.length;
  if (H) return /* @__PURE__ */ d(
    "button",
    {
      type: "button",
      className: "kipo-pulse",
      onClick: () => te(!1),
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
        border: `1px solid ${M.you.color}`,
        color: M.you.text,
        background: "var(--bg-elevated)",
        boxShadow: "0 4px 14px rgba(0,0,0,.35)"
      },
      children: [
        le,
        " waiting on you →"
      ]
    }
  );
  const ce = Math.min(E, Math.max(0, c.length - 1)), _ = c.length ? c[ce] : null, ie = _ ? s(_) : "", ne = c.filter((O) => (n[s(O)] ?? "").trim()), y = ce === 0, N = ce === c.length - 1, C = !!_ && (n[ie] ?? "") !== "" && !(_.d.options ?? []).includes(n[ie] ?? "") || !!R[ie], re = c.filter((O) => O.d.recommended), de = (O) => {
    ie && a((q) => ({ ...q, [ie]: O }));
  }, he = () => {
    var O;
    A || !_ || (j((q) => ({ ...q, [ie]: !0 })), a((q) => (_.d.options ?? []).includes(q[ie] ?? "") ? { ...q, [ie]: "" } : q), (O = G.current) == null || O.focus());
  }, U = async (O = n) => {
    const q = c.filter((we) => (O[s(we)] ?? "").trim());
    if (!q.length) return;
    const ue = /* @__PURE__ */ new Map();
    for (const we of q) {
      const w = ue.get(we.slot) ?? [];
      w.push(we), ue.set(we.slot, w);
    }
    L(!0);
    try {
      for (const [we, w] of ue) {
        const ee = c.filter((me) => me.slot === we && !(O[s(me)] ?? "").trim()), be = w.map((me, Ae) => `${Ae + 1}. ${me.d.title} (${me.d.id}): ${O[s(me)].trim()}`), ve = [
          `My answers to your ${w.length === 1 ? "question" : `${w.length} questions`}:`,
          "",
          ...be,
          "",
          ee.length ? `Still open, I'll answer later: ${ee.map((me) => me.d.title).join("; ")}.` : "That's all of them. Record each answer, then carry on."
        ].join(`
`);
        await Fe(p, e, t, we, ve);
        for (const me of w) mo(me.slot, me.d.id);
      }
      a({}), D(0);
    } catch (we) {
      f(`Couldn't send your answers: ${Ce(we)}`);
    } finally {
      L(!1);
    }
  }, ge = () => {
    const O = { ...n };
    for (const q of re) O[s(q)] = q.d.recommended;
    a(O), U(O);
  }, ze = (O) => /* @__PURE__ */ o("span", { "aria-hidden": !0, style: {
    width: 13,
    height: 13,
    borderRadius: 99,
    flexShrink: 0,
    marginTop: 2,
    border: `1.5px solid ${O ? "var(--accent)" : "var(--muted)"}`,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center"
  }, children: O && /* @__PURE__ */ o("span", { style: { width: 7, height: 7, borderRadius: 99, background: "var(--accent)" } }) }), Re = (O) => {
    const q = n[ie] === O && !R[ie];
    return /* @__PURE__ */ d(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": q,
        disabled: A,
        onClick: () => {
          j((ue) => ({ ...ue, [ie]: !1 })), de(O);
        },
        onMouseEnter: (ue) => {
          q || (ue.currentTarget.style.background = "var(--bg-hover, rgba(255,255,255,0.05))");
        },
        onMouseLeave: (ue) => {
          q || (ue.currentTarget.style.background = "transparent");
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
          border: `1px solid ${q ? "var(--accent)" : "var(--border)"}`,
          background: q ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "transparent",
          color: "var(--text)"
        },
        children: [
          ze(q),
          /* @__PURE__ */ o("span", { style: { flex: 1, minWidth: 0 }, children: O }),
          !!_ && O === _.d.recommended && /* @__PURE__ */ o("span", { style: { ...F, fontSize: b.tiny, flexShrink: 0, marginTop: 1 }, children: "Recommended" })
        ]
      },
      O
    );
  }, Me = (O, q, ue) => /* @__PURE__ */ o(
    "button",
    {
      type: "button",
      disabled: q,
      onClick: ue,
      style: {
        background: "transparent",
        border: "1px solid var(--border)",
        borderRadius: 6,
        padding: "3px 10px",
        color: q ? "var(--muted)" : "var(--text)",
        cursor: q ? "default" : "pointer",
        fontSize: b.small,
        opacity: q ? 0.5 : 1
      },
      children: O
    }
  );
  return /* @__PURE__ */ d(
    "div",
    {
      ref: oe,
      role: "dialog",
      "aria-label": `${le} waiting on you`,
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
          /* @__PURE__ */ o("span", { style: { fontSize: b.tiny, fontWeight: 700, letterSpacing: ".05em", textTransform: "uppercase", color: M.you.text }, children: c.length === 0 ? T.length === 1 ? "Trust prompt" : "Trust prompts" : c.length === 1 ? "Question" : `Question ${ce + 1} of ${c.length}` }),
          c.length > 1 && // The dots show which of the batch are answered.
          /* @__PURE__ */ o("span", { style: { display: "flex", gap: 3 }, "aria-hidden": !0, children: c.map((O, q) => /* @__PURE__ */ o(
            "span",
            {
              title: `${O.from ? `${O.from} — ` : ""}${O.d.title ?? O.d.id}`,
              onClick: () => D(q),
              style: {
                width: 7,
                height: 7,
                borderRadius: 99,
                cursor: "pointer",
                background: (n[s(O)] ?? "").trim() ? M.you.color : q === ce ? "var(--text)" : "var(--border)"
              }
            },
            s(O)
          )) }),
          /* @__PURE__ */ o("span", { style: { flex: 1 } }),
          /* @__PURE__ */ o(
            "button",
            {
              type: "button",
              onClick: () => te(!0),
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
        T.length > 0 && /* @__PURE__ */ o("div", { style: { display: "flex", flexDirection: "column", gap: 5, marginBottom: c.length ? 10 : 2 }, children: T.map((O) => /* @__PURE__ */ d(
          "button",
          {
            type: "button",
            onClick: l ? () => l(O.key) : void 0,
            title: `${[O.tool, O.input, O.purpose].filter(Boolean).join(`

`)}

Open this session; its Allow is on the trust line over the chat box.`,
            onMouseEnter: (q) => {
              q.currentTarget.style.background = "color-mix(in srgb, #f5b14c 16%, transparent)";
            },
            onMouseLeave: (q) => {
              q.currentTarget.style.background = "color-mix(in srgb, #f5b14c 8%, transparent)";
            },
            style: {
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 9px",
              borderRadius: 8,
              width: "100%",
              textAlign: "left",
              cursor: l ? "pointer" : "default",
              color: "var(--text)",
              border: `1px solid ${M.you.color}`,
              background: "color-mix(in srgb, #f5b14c 8%, transparent)"
            },
            children: [
              /* @__PURE__ */ o("span", { className: "kipo-pulse", "aria-hidden": !0, style: { width: 7, height: 7, borderRadius: 99, background: M.you.color, flexShrink: 0 } }),
              /* @__PURE__ */ d("span", { style: { flex: 1, minWidth: 0, fontSize: b.small }, children: [
                /* @__PURE__ */ o("b", { children: O.from }),
                " ",
                /* @__PURE__ */ o("span", { style: F, children: "wants to run:" }),
                /* @__PURE__ */ o("span", { style: {
                  display: "block",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  color: "var(--muted)",
                  fontSize: b.tiny,
                  fontFamily: "ui-monospace, monospace"
                }, children: O.tool })
              ] }),
              /* @__PURE__ */ o("span", { style: { flexShrink: 0, fontSize: b.small, fontWeight: 600, color: M.you.text, whiteSpace: "nowrap" }, children: "Open & allow →" })
            ]
          },
          O.slot
        )) }),
        _ && /* @__PURE__ */ d(Se, { children: [
          _.from && /* @__PURE__ */ d("div", { style: { ...F, fontSize: b.tiny, marginBottom: 3 }, children: [
            "from ",
            _.from
          ] }),
          /* @__PURE__ */ o("div", { style: { ...Te, fontSize: b.body, marginBottom: 8, lineHeight: 1.4 }, children: _.d.title }),
          /* @__PURE__ */ d("div", { style: { display: "flex", flexDirection: "column", gap: 5, marginBottom: 9 }, children: [
            (_.d.options ?? []).map(Re),
            /* @__PURE__ */ d(
              "div",
              {
                role: "radio",
                "aria-checked": C,
                onClick: he,
                style: { display: "flex", alignItems: "center", gap: 9, padding: "2px 10px", cursor: "text" },
                children: [
                  ze(C),
                  /* @__PURE__ */ o(
                    "input",
                    {
                      ref: G,
                      value: C ? n[ie] ?? "" : "",
                      onChange: (O) => de(O.target.value),
                      onFocus: he,
                      disabled: A,
                      placeholder: "Something else…",
                      "aria-label": `Another answer to: ${_.d.title}`,
                      style: {
                        flex: 1,
                        minWidth: 0,
                        background: "var(--bg)",
                        color: "var(--text)",
                        fontSize: b.small,
                        border: `1px solid ${C ? "var(--accent)" : "var(--border)"}`,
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
            c.length > 1 && Me("‹ Back", y, () => D(ce - 1)),
            !N && Me("Next ›", !1, () => D(ce + 1)),
            /* @__PURE__ */ o("span", { style: { flex: 1 } }),
            c.length > 1 && /* @__PURE__ */ d("span", { style: { ...F, fontSize: b.tiny }, children: [
              ne.length,
              " of ",
              c.length,
              " answered"
            ] }),
            re.length > 0 && /* @__PURE__ */ o(
              "button",
              {
                type: "button",
                disabled: A,
                onClick: ge,
                title: c.length > 1 ? `Answer all ${re.length} with their recommendation and send` : "Take the recommendation and send",
                style: {
                  background: "transparent",
                  border: `1px solid ${M.you.color}`,
                  borderRadius: 6,
                  padding: "3px 10px",
                  color: M.you.text,
                  cursor: A ? "default" : "pointer",
                  fontSize: b.small,
                  whiteSpace: "nowrap",
                  opacity: A ? 0.5 : 1
                },
                children: c.length > 1 ? "Accept all recommendations" : "Accept recommendation"
              }
            ),
            /* @__PURE__ */ o(Ee, { primary: !0, disabled: !ne.length || A, onClick: () => void U(), children: A ? "Sending…" : ne.length > 1 ? `Submit ${ne.length} answers` : "Submit" })
          ] })
        ] })
      ]
    }
  );
}
const Lo = {
  grilling: "Grill",
  prototype: "Prototype",
  research: "Research",
  task: "Task",
  build: "Build",
  issue: "Issue"
}, bt = {
  MERGED: { label: "merged", color: "var(--ok, #3fb950)" },
  OPEN: { label: "open", color: "var(--accent)" },
  CLOSED: { label: "closed", color: "var(--muted)" }
};
function sn({ color: e, text: t, children: i }) {
  return /* @__PURE__ */ o("span", { style: { fontSize: b.tiny, padding: "1px 8px", borderRadius: 999, border: `1px solid ${e}`, color: t, whiteSpace: "nowrap" }, children: i });
}
function Po({ detail: e, tile: t }) {
  const [i, r] = W(null), [l, f] = W("");
  Y(() => {
    let c = !0;
    return r(null), f(""), fe.ticket(e.repo, e.number, t.number).then((n) => {
      c && r(n);
    }).catch((n) => {
      c && f(Ce(n));
    }), () => {
      c = !1;
    };
  }, [e.repo, e.number, t.number, t.state]);
  const u = e.prs.filter((c) => t.prs.includes(c.number)), g = t.state === "done", p = M[t.state];
  let s;
  return g ? s = u.some((c) => c.state === "MERGED") ? "Closed: its PR merged." : "Closed." : t.state === "review" ? s = "Its PR is open. The effort's Review merges it once it's clean." : t.state === "blocked" ? s = `Waiting on ${t.blockedBy.map((c) => `#${c}`).join(", ")}. It can start once those close.` : t.state === "building" ? s = "An agent is working on it." : t.who === "you" ? s = /* @__PURE__ */ d(Se, { children: [
    /* @__PURE__ */ o(uo, { term: "HITL", children: "HITL" }),
    ": it needs you. Start it to open its conversation."
  ] }) : s = "An agent can take it on its own.", /* @__PURE__ */ d("div", { children: [
    /* @__PURE__ */ d("div", { style: { padding: "14px 16px" }, children: [
      /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ d("span", { style: { ...F, fontSize: b.small }, children: [
          "#",
          t.number,
          " · ",
          Lo[t.type]
        ] }),
        /* @__PURE__ */ o("span", { title: Je[t.state], style: { cursor: "help", display: "inline-flex" }, children: /* @__PURE__ */ o(sn, { color: p.color === "transparent" ? "var(--border)" : p.color, text: p.text, children: p.label }) }),
        /* @__PURE__ */ o("span", { style: { flex: 1 } }),
        /* @__PURE__ */ o("a", { href: t.url, target: "_blank", rel: "noreferrer", style: { color: "var(--accent)", fontSize: b.small }, children: "Open on GitHub" })
      ] }),
      /* @__PURE__ */ o("div", { style: { ...Te, fontSize: b.title, marginTop: 4, lineHeight: 1.35 }, children: t.title }),
      /* @__PURE__ */ o("div", { style: { fontSize: b.small, marginTop: 5, lineHeight: 1.45 }, children: s })
    ] }),
    u.length > 0 && /* @__PURE__ */ o(mt, { title: u.length === 1 ? "Pull request" : "Pull requests", children: /* @__PURE__ */ o("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: u.map((c) => {
      var n, a, R;
      return /* @__PURE__ */ d(
        "a",
        {
          href: c.url,
          target: "_blank",
          rel: "noreferrer",
          style: { display: "flex", alignItems: "center", gap: 8, color: "var(--text)", fontSize: b.small, textDecoration: "none" },
          children: [
            /* @__PURE__ */ o(sn, { color: ((n = bt[c.state]) == null ? void 0 : n.color) ?? "var(--border)", text: ((a = bt[c.state]) == null ? void 0 : a.color) ?? "var(--muted)", children: ((R = bt[c.state]) == null ? void 0 : R.label) ?? c.state }),
            /* @__PURE__ */ d("span", { style: { color: "var(--accent)" }, children: [
              "#",
              c.number
            ] }),
            /* @__PURE__ */ o("span", { style: { flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: c.title })
          ]
        },
        c.number
      );
    }) }) }),
    g && /* @__PURE__ */ o(mt, { title: "How it ended", aside: i != null && i.lastComment ? `latest of ${i.comments} comment${i.comments === 1 ? "" : "s"}` : void 0, children: l ? /* @__PURE__ */ o(Ge, { children: l }) : i ? i.lastComment ? /* @__PURE__ */ o("div", { style: { fontSize: b.body, lineHeight: 1.55 }, children: /* @__PURE__ */ o(kt, { content: i.lastComment.body }) }) : /* @__PURE__ */ o("span", { style: { ...F, fontSize: b.small }, children: "Closed with no comment." }) : /* @__PURE__ */ o("span", { style: { ...F, fontSize: b.small }, children: "Loading…" }) }),
    /* @__PURE__ */ o(mt, { title: g ? "What it asked" : "What it asks", defaultOpen: !g, children: l ? /* @__PURE__ */ o(Ge, { children: l }) : i ? i.body.trim() ? /* @__PURE__ */ o("div", { style: { fontSize: b.body, lineHeight: 1.55 }, children: /* @__PURE__ */ o(kt, { content: i.body }) }) : /* @__PURE__ */ o("span", { style: { ...F, fontSize: b.small }, children: "No description." }) : /* @__PURE__ */ o("span", { style: { ...F, fontSize: b.small }, children: "Loading…" }) })
  ] });
}
const Bo = (e) => `${e.ticket ?? e.stage}${e.skill ? `/${e.skill}` : ""}@${e.at}`;
function jo(e, t, i, r, l = {}) {
  const f = [], u = [], g = new Set(l.unstarted ?? []), p = (n, a) => {
    const R = a ? r[a] : void 0;
    if (R)
      return n.replace === R || a && g.has(a) ? R : null;
  }, s = (n, a) => a ? { ...n, replace: a } : n, c = (n) => (l.prs ?? []).some((a) => a.state === "OPEN" && ((a.tickets ?? []).includes(n) || (a.refs ?? []).includes(n)));
  for (const n of e) {
    const a = Bo(n);
    if (!(t(a) || f.includes(a))) {
      if (f.push(a), n.ticket != null) {
        const R = i.find((E) => E.number === n.ticket);
        if (!R) continue;
        const j = n.skill === "kipo-review";
        if ((R.state === "done" || R.state === "blocked") && !(j && c(R.number))) continue;
        if (j) {
          const E = p(n, `review-t${R.number}`);
          E !== null && u.push(s({ id: a, kind: "review", t: R.number }, E));
        } else {
          const E = p(n, R.sessionKey);
          E !== null && u.push(s({ id: a, kind: "tile", tile: R, skill: n.skill && !n.skill.startsWith("kipo-") ? n.skill : null }, E));
        }
      } else if (n.stage) {
        const R = p(n, n.stage);
        R !== null && u.push(s({ id: a, kind: "stage", column: n.stage, skill: n.skill && n.skill !== `kipo-${n.stage}` ? n.skill : null }, R));
      }
    }
  }
  return { fresh: f, starts: u };
}
const Ko = (e) => `[KiPo] Carry on: ${e}. Re-read your ticket, its PR and comments, and your state file, then continue from where you stopped; report when you finish or block.`, qo = (e, t) => `[KiPo] Woke ${e}: ${t}`;
function _o(e) {
  var i;
  if (!e) return null;
  const t = (i = e.messages) == null ? void 0 : i[e.messages.length - 1];
  return {
    at: (t == null ? void 0 : t.ts) || null,
    running: typeof e.running == "boolean" ? e.running : null,
    agent: t != null && t.role ? t.role !== "user" && t.role !== "system" : null
  };
}
const Go = (e) => e.filter((t) => t.status === "open" && t.key !== "conductor");
function Fo(e, t, i) {
  return e.filter((r) => {
    var l;
    return ((l = r.stall) == null ? void 0 : l.state) === "stalled" && r.key !== "conductor" && r.slot !== t && !i(`${r.key}/${r.stall.id}`);
  });
}
const vt = (e) => e.kind === "ticket" ? `build-t${e.t}` : e.kind === "spec" ? "build-spec" : e.kind === "decision" ? `shape-t${e.t}` : e.kind === "review" ? `review-t${e.t}` : e.kind === "stage" ? e.column : "conductor";
function Jo({ repo: e, number: t, active: i, autoStart: r, spineHost: l, spineCompact: f, onRemoved: u, onChanged: g, onNeeds: p }) {
  var Pt, Bt;
  const s = zt(), c = `effort:${e}#${t}`, [n, a] = W(() => nt(c)), [R, j] = W(""), [E, D] = W(""), [A, L] = W(() => nt(`${c}:focus`) ?? { kind: "column" });
  Y(() => {
    ot(`${c}:focus`, A);
  }, [c, A]);
  const [H, te] = W(!1), [G, T] = W(!1), J = eo("chain", 100, 0.75), z = Ne(() => {
    fe.getInitiative(e, t).then((h) => {
      a(h), ot(c, h), j("");
    }).catch((h) => j(Ce(h)));
  }, [e, t, c]);
  Y(() => {
    if (z(), !i) return;
    const h = setInterval(z, 5e3);
    return () => clearInterval(h);
  }, [z, i]);
  const P = n == null ? void 0 : n.column;
  Y(() => {
    D("");
  }, [P, A]);
  const oe = xe(P);
  Y(() => {
    if (P === void 0 || oe.current === P) {
      oe.current = P;
      return;
    }
    const h = oe.current !== void 0;
    oe.current = P, h && L({ kind: "column" });
  }, [P]);
  const le = n ? vt(A) : null, ce = n && le ? n.sessions[le] ?? null : null, _ = ce && !He(ce) ? ce : null, ie = n && A.kind === "ticket" ? n.tickets.find((h) => h.number === A.t) ?? null : null, ne = async (h = null, k, B = !0, $ = !1) => {
    if (!n) return;
    const v = k ?? A;
    te(!0), D("");
    try {
      const x = v.kind === "ticket" ? { column: "build", ticket: v.t, skill: h ?? "implement" } : v.kind === "spec" ? { column: "build", mode: "implement-spec", skill: h ?? "implement-spec" } : v.kind === "decision" ? { column: "shape", ticket: v.t, skill: h } : v.kind === "review" ? { column: "review", ticket: v.t, skill: h } : v.kind === "stage" ? { column: v.column, skill: h } : { column: n.column, mode: "conductor" }, S = await fe.startSession(e, t, $ ? { ...x, replace: !0 } : x), I = v.kind === "ticket" ? `${n.title}: #${v.t}` : v.kind === "spec" ? `${n.title}: implement-spec` : v.kind === "decision" ? `${n.title}: decision #${v.t}` : v.kind === "review" ? `${n.title}: review #${v.t}` : v.kind === "stage" ? `${n.title}: ${ft[v.column]}` : `${n.title}: conductor`;
      S.existing ? await Fe(s, e, t, S.slotName, S.seed) : await po(s, e, t, S.slotName, S.seed, I, S.agent), S.key && await fe.sessionStarted(e, t, S.key).catch(() => fe.sessionStarted(e, t, S.key)).catch(() => {
      }), k && B && L(k), B && (z(), g());
    } catch (x) {
      D(
        x instanceof St && x.code === "ticket_blocked" ? x.message : `Couldn't start the conversation: ${Ce(x)}`
      );
    } finally {
      te(!1);
    }
  }, y = (h) => h.lane === "deliver" ? { kind: "ticket", t: h.number } : { kind: "decision", t: h.number }, N = (h) => h.lane === "deliver" ? "implement" : h.type === "research" ? "research" : h.type === "prototype" ? "prototype" : h.type === "issue" ? "triage" : null, K = (h) => {
    const k = [`review-t${h.number}`, `build-t${h.number}`, `shape-t${h.number}`], B = (x) => {
      const S = n == null ? void 0 : n.sessions[x];
      return S && !He(S) ? S : null;
    }, $ = (x) => {
      const S = B(x);
      return !!S && (ge === null || ge.has(S));
    }, v = k.find((x) => {
      var I;
      const S = B(x);
      return !!S && !!((I = Re[S]) != null && I.pending_approval);
    }) ?? (h.sessionKey && $(h.sessionKey) ? h.sessionKey : void 0) ?? k.find($);
    L(v && wt(v) || y(h));
  }, C = n != null && n.frontier && (A.kind === "ticket" || A.kind === "decision") ? n.frontier.tiles.find((h) => h.number === A.t) ?? null : null, [re, de] = W({}), [he, U] = W({}), [ge, ze] = W(null), [Re, Me] = W({});
  Y(() => {
    let h = !0;
    const k = () => (rt(), s.get("/api/chat/slots").then(($) => {
      !h || !Array.isArray($) || (ze(new Set($.filter((v) => v.key).map((v) => v.key))), Me(Object.fromEntries($.filter((v) => v.key).map((v) => [v.key, v]))));
    }).catch(() => {
    }));
    if (k(), !i) return () => {
      h = !1;
    };
    const B = setInterval(k, 5e3);
    return () => {
      h = !1, clearInterval(B);
    };
  }, [s, i]);
  const O = _ && !(ge !== null && !ge.has(_)) ? _ : null;
  Y(() => {
    Xo(O);
  }, [O]);
  const q = ut(
    () => {
      var h;
      return (((h = n == null ? void 0 : n.frontier) == null ? void 0 : h.tiles) ?? []).filter((k) => k.sessionKey && (n == null ? void 0 : n.sessions[k.sessionKey]));
    },
    [n]
  );
  Y(() => {
    if (!q.length) {
      de({}), U({});
      return;
    }
    let h = !0;
    const k = (v) => {
      const x = (v == null ? void 0 : v.content) ?? (v == null ? void 0 : v.text), S = typeof x == "string" ? x : Array.isArray(x) ? x.map((Z) => typeof Z == "string" ? Z : (Z == null ? void 0 : Z.text) ?? "").join(" ") : null, I = S == null ? void 0 : S.replace(/\s+/g, " ").trim();
      return I ? I.slice(0, 140) : null;
    }, B = async () => {
      let v = /* @__PURE__ */ new Map();
      try {
        const x = await s.get("/api/chat/slots");
        h && Array.isArray(x) && (v = new Map(x.filter((S) => S.key).map((S) => [S.key, S])));
      } catch {
      }
      Promise.all(q.map((x) => {
        const S = n.sessions[x.sessionKey], I = v.get(S);
        return s.get(`/api/chat/slots/${encodeURIComponent(S)}?limit=1`).then((Z) => {
          var Kt;
          const je = (Kt = Z == null ? void 0 : Z.messages) == null ? void 0 : Kt[Z.messages.length - 1], se = (I == null ? void 0 : I.pending_approval) ?? (Z == null ? void 0 : Z.pending_approval), Be = (I == null ? void 0 : I.needs_input) ?? (Z == null ? void 0 : Z.needs_input), ct = (I == null ? void 0 : I.running) ?? (Z == null ? void 0 : Z.running), jt = se ? "approval" : Be ? "input" : null, Hn = { at: (je == null ? void 0 : je.ts) ?? null, line: je && je.role !== "user" ? k(je) : null, needs: jt }, Nn = jt ? "attention" : ct ? "running" : x.state === "done" ? null : "waiting";
          return [x.number, Nn, Hn];
        }).catch(() => null);
      })).then((x) => {
        if (!h) return;
        const S = {}, I = {};
        for (const Z of x)
          Z && (Z[1] && (S[Z[0]] = Z[1]), I[Z[0]] = Z[2]);
        de(S), U(I);
      });
    };
    if (B(), !i) return () => {
      h = !1;
    };
    const $ = setInterval(B, 5e3);
    return () => {
      h = !1, clearInterval($);
    };
  }, [s, q, i, n]);
  const [ue, we] = ut(() => {
    const h = { ...re }, k = { ...he };
    for (const B of Object.keys((n == null ? void 0 : n.sessions) ?? {})) {
      const $ = B.match(/^(?:build|shape|review)-t(\d+)$/);
      if (!$) continue;
      const v = n.sessions[B];
      if (!v || He(v)) continue;
      const x = Re[v], S = x != null && x.pending_approval ? "approval" : x != null && x.needs_input ? "input" : null;
      if (!S) continue;
      const I = Number($[1]);
      h[I] = "attention", k[I] = { ...k[I] ?? { at: null, line: null }, needs: S };
    }
    return [h, k];
  }, [re, he, Re, n]), w = ut(() => {
    var x, S, I, Z, je;
    if (!n) return [];
    const h = (se, Be) => ((se == null ? void 0 : se.decisions) ?? []).filter((ct) => At(ct) && !(Be && Ht(Be, ct.id))).length, k = /* @__PURE__ */ new Set(), B = [], $ = (se) => {
      const Be = vt(se);
      k.has(Be) || (k.add(Be), B.push(se));
    }, v = (se) => {
      var Be;
      return (Be = se.sessionKey) != null && Be.startsWith("review-t") ? { kind: "review", t: se.number } : se.lane === "deliver" ? { kind: "ticket", t: se.number } : { kind: "decision", t: se.number };
    };
    h(((x = n.sessionStates) == null ? void 0 : x.conductor) ?? n.state, n.sessions.conductor) && $({ kind: "column" });
    for (const se of ((S = n.frontier) == null ? void 0 : S.tiles) ?? [])
      se.state === "done" || !se.sessionKey || (h((I = n.sessionStates) == null ? void 0 : I[se.sessionKey], n.sessions[se.sessionKey]) || ue[se.number] === "attention" || se.state === "you") && $(v(se));
    for (const se of ["plan", "review", "done", "intake", "shape", "grill"])
      n.sessions[se] && h((Z = n.sessionStates) == null ? void 0 : Z[se], n.sessions[se]) && $({ kind: "stage", column: se });
    return n.sessions["build-spec"] && h((je = n.sessionStates) == null ? void 0 : je["build-spec"], n.sessions["build-spec"]) && $({ kind: "spec" }), B;
  }, [n, ue]), ee = w.length;
  Y(() => {
    p == null || p(ee);
  }, [ee, p]), Y(() => () => {
    p == null || p(0);
  }, [p]);
  const be = `kipo.dispatched:${e}#${t}`, ve = xe(/* @__PURE__ */ new Set()), me = (h) => {
    ve.current.delete(h);
    try {
      const k = JSON.parse(localStorage.getItem(be) || "[]");
      localStorage.setItem(be, JSON.stringify(k.filter((B) => B !== h)));
    } catch {
    }
  };
  Y(() => {
    var v, x;
    if (!i || H || !(n != null && n.frontier)) return;
    const h = ((x = (v = n.sessionStates) == null ? void 0 : v.conductor) == null ? void 0 : x.dispatch) ?? [];
    let k = [];
    try {
      k = JSON.parse(localStorage.getItem(be) || "[]");
    } catch {
      k = [];
    }
    const { fresh: B, starts: $ } = jo(
      h,
      (S) => k.includes(S) || ve.current.has(S),
      n.frontier.tiles,
      n.sessions,
      { prs: [...n.prs, ...n.refPrs ?? []], unstarted: ti(n) }
    );
    if (B.length) {
      for (const S of B)
        ve.current.add(S), k.push(S);
      try {
        localStorage.setItem(be, JSON.stringify(k.slice(-300)));
      } catch {
      }
      $.length && (async () => {
        for (const S of $) {
          if (S.replace && !cn(n, S.replace) && !await Zt(s, e, t, S.replace)) {
            me(S.id);
            continue;
          }
          const I = !!S.replace;
          S.kind === "tile" ? await ne(S.skill ?? N(S.tile), y(S.tile), !1, I) : S.kind === "review" ? await ne(null, { kind: "review", t: S.t }, !1, I) : await ne(S.skill, { kind: "stage", column: S.column }, !1, I);
        }
        z(), g();
      })();
    }
  }, [i, H, n]);
  const Ae = `kipo.restarted:${e}#${t}`;
  Y(() => {
    if (!i || H || !(n != null && n.closing)) return;
    let h = [];
    try {
      h = JSON.parse(localStorage.getItem(Ae) || "[]");
    } catch {
      h = [];
    }
    const B = n.closing.filter((x) => x.started === !1 && x.key !== "conductor" && !h.includes(x.slot)).map((x) => [x, wt(x.key)]).find(([, x]) => x);
    if (!B) return;
    const [$, v] = B;
    try {
      localStorage.setItem(Ae, JSON.stringify([...h, $.slot].slice(-200)));
    } catch {
    }
    (async () => {
      var S;
      if (!cn(n, $.slot) && !await Zt(s, e, t, $.slot)) return;
      const x = (S = n.frontier) == null ? void 0 : S.tiles.find((I) => (v.kind === "ticket" || v.kind === "decision") && I.number === v.t);
      await ne(x ? N(x) : null, v, !1, !0), z(), g();
    })();
  }, [i, H, n]);
  const ye = n != null && n.sessions.conductor && !He(n.sessions.conductor) ? n.sessions.conductor : null, Ye = ((n == null ? void 0 : n.closing) ?? []).filter((h) => {
    var k;
    return ((k = h.stall) == null ? void 0 : k.state) === "stuck";
  }).map((h) => h.key), $e = n != null && n.frontier ? JSON.stringify({
    t: n.frontier.tiles.map((h) => [h.number, h.state]),
    p: n.prs.map((h) => [h.number, h.state]),
    ...Ye.length ? { s: Ye } : {}
  }) : "";
  Y(() => {
    if (!$e || !ye || !i) return;
    const h = `kipo.conductorSaw:${e}#${t}`, k = localStorage.getItem(h);
    if (k === $e) return;
    if (k === null) {
      localStorage.setItem(h, $e);
      return;
    }
    const B = [];
    try {
      const $ = JSON.parse(k), v = JSON.parse($e), x = new Map($.t), S = new Map($.p);
      for (const [I, Z] of v.t) x.get(I) !== Z && B.push(`#${I} ${x.get(I) ?? "new"} → ${Z}`);
      for (const [I, Z] of v.p) S.get(I) !== Z && B.push(`PR #${I} ${(S.get(I) ?? "new").toLowerCase()} → ${Z.toLowerCase()}`);
      for (const I of v.s ?? []) ($.s ?? []).includes(I) || B.push(`${I} stuck (woken twice, no answer)`);
    } catch {
    }
    (async () => {
      try {
        const $ = await s.get(`/api/chat/slots/${encodeURIComponent(ye)}?limit=1`);
        if ($ != null && $.running) return;
        await Fe(
          s,
          e,
          t,
          ye,
          `[KiPo] Frontier changed${B.length ? `: ${B.slice(0, 12).join("; ")}` : ""}. Run the frontier and carry on.`
        ), localStorage.setItem(h, $e);
      } catch {
      }
    })();
  }, [$e, ye, i]), Y(() => {
    const h = n == null ? void 0 : n.reports;
    if (!h || !ye || !i) return;
    const k = `kipo.reportsSent:${e}#${t}`, B = Number(localStorage.getItem(k) || "0"), $ = h.reports.filter((v) => v.id > Math.max(B, h.read));
    $.length && (async () => {
      try {
        const v = await s.get(`/api/chat/slots/${encodeURIComponent(ye)}?limit=1`);
        if (v != null && v.running) return;
        const x = (I) => {
          var Z;
          return `${I.event}: ${I.text}${(Z = I.items) != null && Z.length ? ` (${I.items.join("; ")})` : ""}`;
        }, S = $.length === 1 ? `[KiPo] Report from ${$[0].from}: ${x($[0])}` : `[KiPo] Reports from the sessions:
${$.slice(-12).map((I) => `- ${I.from} ${x(I)}`).join(`
`)}`;
        await Fe(s, e, t, ye, `${S}
Run the frontier and carry on.`), localStorage.setItem(k, String($[$.length - 1].id));
      } catch {
      }
    })();
  }, [n, ye, i]);
  const We = (h, k) => {
    if (n) {
      if (n.sessions[h]) {
        L({ kind: "stage", column: h });
        return;
      }
      ne(k, { kind: "stage", column: h });
    }
  }, De = () => We("plan", "to-spec"), Le = () => We("review", null), Pe = () => We("done", "retro"), m = async () => {
    if (n) {
      T(!0), D("");
      try {
        n.column !== "done" && await fe.advance(e, t, !0, "done"), await fe.advance(e, t, !0, null), await en(s, e, t, Object.values(n.sessions), null), u();
      } catch (h) {
        D(`Couldn't close it: ${Ce(h)}`), T(!1);
      }
    }
  }, V = xe(!1);
  Y(() => {
    if (!(n != null && n.closing) || !i || V.current) return;
    const h = n.closing.filter((k) => k.status === "closable");
    h.length && (V.current = !0, en(s, e, t, h.map((k) => k.slot), _).then((k) => {
      const B = h.filter(($) => k.includes($.slot)).map(($) => $.key);
      return B.length ? fe.sessionsClosed(e, t, B).then(() => z()) : void 0;
    }).catch(() => {
    }).finally(() => {
      V.current = !1;
    }));
  }, [s, n, i, _]);
  const Q = JSON.stringify(Go((n == null ? void 0 : n.closing) ?? []).filter((h) => !He(h.slot)).map((h) => [h.key, h.slot]));
  Y(() => {
    const h = JSON.parse(Q);
    if (!i || !h.length) return;
    let k = !0;
    const B = () => {
      Promise.all(h.map(
        ([v, x]) => s.get(`/api/chat/slots/${encodeURIComponent(x)}?limit=1`).then((S) => [v, _o(S)]).catch(() => null)
      )).then((v) => {
        if (!k) return;
        const x = Object.fromEntries(v.filter((S) => S && S[1]).map((S) => [S[0], S[1]]));
        Object.keys(x).length && fe.sessionsActivity(e, t, x).catch(() => {
        });
      });
    };
    B();
    const $ = setInterval(B, 3e4);
    return () => {
      k = !1, clearInterval($);
    };
  }, [s, Q, i, e, t]);
  const X = `kipo.woke:${e}#${t}`, Ke = `kipo.wokeNotes:${e}#${t}`, Ie = xe(!1);
  Y(() => {
    if (!(n != null && n.closing) || !i || Ie.current) return;
    let h = [];
    try {
      h = JSON.parse(localStorage.getItem(X) || "[]");
    } catch {
      h = [];
    }
    let k = [];
    try {
      k = JSON.parse(localStorage.getItem(Ke) || "[]");
    } catch {
      k = [];
    }
    const B = Fo(n.closing, _, ($) => h.includes($)).filter(($) => !He($.slot));
    !B.length && !(k.length && ye) || (Ie.current = !0, (async () => {
      for (const $ of B) {
        const v = $.stall;
        try {
          const x = await s.get(`/api/chat/slots/${encodeURIComponent($.slot)}?limit=1`);
          if (x != null && x.running) continue;
          await Fe(s, e, t, $.slot, Ko(v.why)), h = [...h, `${$.key}/${v.id}`].slice(-300), localStorage.setItem(X, JSON.stringify(h)), k = [...k, qo($.key, v.why)], localStorage.setItem(Ke, JSON.stringify(k)), await fe.sessionsWoken(e, t, $.key, v.id ?? "", v.why);
        } catch {
        }
      }
      if (k.length && ye)
        try {
          const $ = await s.get(`/api/chat/slots/${encodeURIComponent(ye)}?limit=1`);
          $ != null && $.running || (await Fe(s, e, t, ye, `${k.slice(-12).join(`
`)}
Run the frontier and carry on.`), localStorage.setItem(Ke, "[]"));
        } catch {
        }
      B.length && z();
    })().finally(() => {
      Ie.current = !1;
    }));
  }, [s, n, i, _, ye]);
  const qe = xe(!1);
  Y(() => {
    qe.current || !n || H || (n.kind ?? "effort") !== "effort" || n.sessions.conductor || (qe.current = !0, ne(null, { kind: "column" }));
  }, [r, n, H]);
  const Xe = xe(null), pe = () => {
    var h, k;
    try {
      (k = (h = Xe.current) == null ? void 0 : h.contentWindow) == null || k.dispatchEvent(new Event("toggle-activity-panel"));
    } catch {
    }
  }, [ke, Ve] = W(!1), [at, Rn] = W(0), Cn = Ne((h) => Rn((k) => Math.abs(k - h) > 4 ? h : k), []), [Nt, Tn] = W(128), zn = Ne((h) => Tn((k) => Math.abs(k - h) > 4 ? h : k), []);
  if (!n)
    return /* @__PURE__ */ o("div", { style: { flex: 1, padding: 24 }, children: R ? /* @__PURE__ */ o(Ge, { children: R }) : /* @__PURE__ */ o("span", { style: { ...F, fontSize: b.body }, children: "Loading…" }) });
  const Ze = le ? ((Pt = n.sessionStates) == null ? void 0 : Pt[le]) ?? null : n.state, Dt = (Ze == null ? void 0 : Ze.skillsUsed) ?? [], On = () => {
    if (A.kind !== "column") {
      L({ kind: "column" });
      return;
    }
    if (!w.length) return;
    const h = w.findIndex((k) => vt(k) === le);
    L(w[(h + 1) % w.length]);
  }, An = C ? C.state === "done" : !!ce && He(ce), Ue = A.kind === "column" ? Ze ?? n.state : Ze, Lt = (h) => {
    var B, $;
    const k = h.match(/^(build|shape|review)-t(\d+)$/);
    if (k) {
      const v = ($ = (B = n.frontier) == null ? void 0 : B.tiles) == null ? void 0 : $.find((S) => S.number === Number(k[2]));
      return `${k[1] === "review" ? "Review" : k[1] === "build" ? "Build" : "Shape"} #${k[2]}${v != null && v.title ? ` · ${v.title}` : ""}`;
    }
    return h === "build-spec" ? "Build: the spec" : h === "conductor" ? "Conductor" : ft[h] ?? h;
  }, En = new Set((((Bt = n.frontier) == null ? void 0 : Bt.tiles) ?? []).filter((h) => h.state === "done" && h.sessionKey).map((h) => h.sessionKey)), Mn = (() => {
    var B, $;
    if (A.kind !== "column")
      return An || !_ ? [] : ((Ue == null ? void 0 : Ue.decisions) ?? []).map((v) => ({ slot: _, d: v }));
    const h = [], k = n.sessions.conductor;
    if (k && !He(k)) for (const v of (Ue == null ? void 0 : Ue.decisions) ?? []) h.push({ slot: k, d: v });
    for (const v of Object.keys(n.sessions)) {
      if (v === "conductor" || En.has(v)) continue;
      const x = n.sessions[v];
      if (!(!x || He(x)))
        for (const S of (($ = (B = n.sessionStates) == null ? void 0 : B[v]) == null ? void 0 : $.decisions) ?? []) h.push({ slot: x, from: Lt(v), d: S });
    }
    return h;
  })(), Wn = (() => {
    if (A.kind !== "column") return [];
    const h = /* @__PURE__ */ new Set(), k = [];
    for (const B of Object.keys(n.sessions)) {
      const $ = n.sessions[B];
      if (!$ || $ === O || He($) || h.has($)) continue;
      const v = Re[$];
      if (!(v != null && v.pending_approval)) continue;
      h.add($);
      const x = v.pending_approval_info;
      k.push({
        key: B,
        slot: $,
        from: Lt(B),
        tool: (x == null ? void 0 : x.tool) || "a tool call",
        input: x == null ? void 0 : x.tool_input,
        purpose: x == null ? void 0 : x.tool_purpose
      });
    }
    return k;
  })();
  return /* @__PURE__ */ d("div", { style: { flex: 1, minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column" }, children: [
    /* @__PURE__ */ o("style", { children: "@keyframes kipo-pulse{0%,100%{opacity:1}50%{opacity:.35}}.kipo-pulse{animation:kipo-pulse 1.2s ease-in-out infinite}" }),
    /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "6px 12px", borderBottom: "1px solid var(--border)", minWidth: 0 }, children: [
      /* @__PURE__ */ d("span", { style: { ...Te, fontSize: b.small, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }, title: n.title, children: [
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
          children: /* @__PURE__ */ o($t, { kind: n.kind, map: n.kind === "map" ? n.number : n.mapIssue })
        }
      ),
      /* @__PURE__ */ o("span", { style: { flex: 1 } }),
      /* @__PURE__ */ o("span", { style: { ...F, fontSize: b.tiny, whiteSpace: "nowrap" }, title: n.repoPath, children: n.repo })
    ] }),
    E && /* @__PURE__ */ o("div", { style: { padding: "6px 12px 0" }, children: /* @__PURE__ */ o(Ge, { children: E }) }),
    (() => {
      var S;
      const h = /* @__PURE__ */ d("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "5px 16px", borderBottom: "1px solid var(--border)", minWidth: 0, minHeight: 30 }, children: [
        /* @__PURE__ */ o("span", { style: { ..._ ? F : Te, fontSize: _ ? b.small : b.body, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }, children: C ? `#${C.number}${_ ? "" : ` ${C.title}`}` : A.kind === "column" ? "Conductor" : n.title }),
        _ && Dt.length > 0 && /* @__PURE__ */ o(ei, { skills: Dt }),
        /* @__PURE__ */ o("span", { style: { flex: 1 } }),
        C && (n.frontier ? Ct(n.frontier.tiles, C.number).length > 1 : !1) && /* @__PURE__ */ d(
          "button",
          {
            type: "button",
            onClick: () => Ve((I) => !I),
            "aria-pressed": ke,
            title: "Show or hide this ticket's map — what it waits on and what it unblocks",
            "aria-label": "Show or hide the map",
            style: {
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              height: 24,
              padding: "0 8px",
              borderRadius: 6,
              background: ke ? "var(--bg-elevated)" : "transparent",
              color: ke ? "var(--text)" : "var(--muted)",
              cursor: "pointer",
              flexShrink: 0,
              fontSize: b.small,
              border: `1px solid ${ke ? "var(--border)" : "transparent"}`
            },
            children: [
              /* @__PURE__ */ o(_n, { size: 14 }),
              " Map"
            ]
          }
        ),
        _ && /* @__PURE__ */ o(
          "button",
          {
            type: "button",
            onClick: pe,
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
            onMouseEnter: (I) => {
              I.currentTarget.style.background = "var(--bg-hover, var(--bg-elevated))", I.currentTarget.style.color = "var(--text)";
            },
            onMouseLeave: (I) => {
              I.currentTarget.style.background = "transparent", I.currentTarget.style.color = "var(--muted)";
            },
            children: /* @__PURE__ */ o(Gn, { size: 15 })
          }
        )
      ] }), k = C && (C.state === "you" || C.state === "afk"), B = !!_ && ge !== null && !ge.has(_), $ = _ && B ? /* @__PURE__ */ o(No, { slot: _, active: i, ended: !0 }) : _ ? (
        // The card sits `composerH` up, so the transcript must clear the
        // composer, the card, and a gap above it.
        /* @__PURE__ */ o(
          Vo,
          {
            slotKey: _,
            frameRef: Xe,
            padBottom: at ? Nt + at + 24 : 0,
            onComposerH: zn
          },
          _
        )
      ) : C ? (
        // No live conversation: the ticket's own details fill the centre
        // (where the chat would be), since there's no chat and no panel.
        /* @__PURE__ */ d("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", scrollbarWidth: "thin" }, children: [
          k && /* @__PURE__ */ d("div", { style: { display: "flex", gap: 10, alignItems: "center", justifyContent: "center", padding: "16px", borderBottom: "1px solid var(--border)" }, children: [
            /* @__PURE__ */ o(Ee, { primary: !0, disabled: H, onClick: () => ne(N(C)), children: H ? "Starting…" : ((S = In[C.type]) == null ? void 0 : S.action) ?? "Start this ticket" }),
            an(C, null).map((I) => /* @__PURE__ */ d(
              "button",
              {
                type: "button",
                disabled: H,
                onClick: () => ne(I.skill),
                title: Ot[I.skill],
                style: { background: "transparent", padding: 0, color: "var(--accent)", cursor: H ? "default" : "pointer", fontSize: b.small },
                children: [
                  "/",
                  I.skill,
                  " ",
                  /* @__PURE__ */ o("span", { style: F, children: I.label })
                ]
              },
              I.skill
            ))
          ] }),
          /* @__PURE__ */ o(Po, { detail: n, tile: C })
        ] })
      ) : /* @__PURE__ */ o(
        Zo,
        {
          detail: n,
          focus: A,
          ticket: ie,
          tile: null,
          starting: H,
          onStart: () => ne(null),
          alternatives: an(null, A.kind === "column" ? n.column : null),
          onSkill: (I) => ne(I)
        }
      ), v = C && n.frontier ? Ct(n.frontier.tiles, C.number) : [], x = l ? Fn(
        /* @__PURE__ */ o(
          So,
          {
            detail: n,
            statuses: ue,
            activity: we,
            busy: G || H,
            selectedKey: le,
            embedded: !0,
            compact: f,
            onOpenTile: K,
            onOpenConversation: (I) => L(I === "build-spec" ? { kind: "spec" } : /^review-t\d+$/.test(I) ? { kind: "review", t: Number(I.slice(8)) } : { kind: "stage", column: I }),
            onSelectConductor: () => L({ kind: "column" }),
            onJumpQuestions: On,
            onHandover: De,
            onReview: Le,
            onRetro: Pe,
            onClose: m
          }
        ),
        l
      ) : null;
      return /* @__PURE__ */ d("div", { style: { flex: 1, minHeight: 0, display: "flex" }, children: [
        x,
        /* @__PURE__ */ d("section", { style: { flex: "1 1 0", minWidth: 360, minHeight: 0, display: "flex", flexDirection: "column" }, children: [
          h,
          C && v.length > 1 && ke && /* @__PURE__ */ d(Se, { children: [
            /* @__PURE__ */ d("div", { ref: J.ref, style: { ...J.style }, children: [
              /* @__PURE__ */ o("div", { style: { padding: "6px 16px 0", fontSize: b.tiny, fontWeight: 700, letterSpacing: ".05em", textTransform: "uppercase", color: "var(--muted)" }, children: "Where it sits" }),
              /* @__PURE__ */ o(Wo, { tiles: v, focus: C.number, onOpen: K, labeled: !0, dimOthers: !1, statuses: re, down: !0 })
            ] }),
            /* @__PURE__ */ o(
              mn,
              {
                direction: "horizontal",
                label: "Resize the ticket's map and its conversation",
                onDrag: J.onDrag,
                onReset: J.reset
              }
            )
          ] }),
          /* @__PURE__ */ d("div", { style: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column", position: "relative" }, children: [
            $,
            /* @__PURE__ */ o(
              Do,
              {
                repo: e,
                number: t,
                items: Mn,
                prompts: Wn,
                onOpenPrompt: (I) => L(wt(I) ?? { kind: "column" }),
                onError: D,
                onSize: Cn,
                bottomOffset: Nt + 10
              },
              le ?? "none"
            )
          ] })
        ] })
      ] });
    })()
  ] });
}
function ln(e) {
  const t = (f) => typeof f == "string" && /(^|_)kipo-/.test(f), i = (f) => f === e || f.endsWith(`_${e}`), r = (f) => t(f) ? f : f && typeof f == "object" && t(f.key) ? f.key : null, l = (f) => {
    let u = !1;
    if (Array.isArray(f))
      for (let g = f.length - 1; g >= 0; g--) {
        const p = r(f[g]);
        p !== null && !i(p) ? (f.splice(g, 1), u = !0) : l(f[g]) && (u = !0);
      }
    else if (f && typeof f == "object")
      for (const g of Object.values(f)) l(g) && (u = !0);
    return u;
  };
  for (const f of [window.localStorage, window.sessionStorage])
    try {
      for (const u of Object.keys(f)) {
        const g = f.getItem(u);
        if (!g || !g.includes("kipo-") || g[0] !== "[" && g[0] !== "{") continue;
        let p;
        try {
          p = JSON.parse(g);
        } catch {
          continue;
        }
        l(p) && f.setItem(u, JSON.stringify(p));
      }
    } catch {
    }
}
function Yo(e) {
  const t = [...e.querySelectorAll("[data-session-window]")];
  if (t.length < 2) {
    for (const l of t) l.style.display === "none" && (l.style.display = "");
    return !1;
  }
  const i = t[t.length - 1];
  let r = !1;
  for (const l of t) {
    const f = l === i ? "" : "none";
    l.style.display !== f && (l.style.display = f, r = !0);
  }
  return r;
}
let Uo = 0;
const Qo = () => ++Uo;
let Tt = null;
function Xo(e) {
  Tt = e, rt();
}
function rt() {
  try {
    const e = [...document.querySelectorAll("iframe[data-kipo-frame]")];
    let t = null, i = -1;
    if (Tt !== null)
      for (const r of e) {
        if (r.getAttribute("data-kipo-frame") !== Tt) continue;
        const l = Number(r.getAttribute("data-kipo-gen") ?? "0");
        l >= i && (i = l, t = r);
      }
    for (const r of e) {
      const l = r === t ? "" : "none";
      r.style.display !== l && (r.style.display = l);
    }
  } catch {
  }
}
function Vo({ slotKey: e, frameRef: t, padBottom: i = 0, onComposerH: r }) {
  const l = `/popout/chat?sid=${encodeURIComponent(e)}`, f = xe(null), u = xe(i);
  u.current = i;
  const g = Ne(() => {
    var s;
    try {
      const c = (s = t.current) == null ? void 0 : s.contentDocument;
      if (!c) return;
      let n = c.getElementById("kipo-qcard-css");
      !n && c.head && (n = c.createElement("style"), n.id = "kipo-qcard-css", c.head.appendChild(n));
      const a = u.current ? ".followup-chip{display:none !important}" : "";
      if (n && n.textContent !== a && (n.textContent = a), r) {
        const E = c.querySelector('[data-testid="composer-dock-root"]') ?? c.querySelector('[data-testid="composer-dock"]'), D = E ? Math.round(E.getBoundingClientRect().height) : 0;
        D > 0 && r(D);
      }
      let R = f.current;
      if (!R || !R.isConnected || R.ownerDocument !== c) {
        const E = c.defaultView;
        R = [...c.querySelectorAll("div")].filter((A) => {
          if (A.clientHeight < 200) return !1;
          const L = E == null ? void 0 : E.getComputedStyle(A);
          return !!L && (L.overflowY === "auto" || L.overflowY === "scroll");
        }).sort((A, L) => L.clientHeight - A.clientHeight)[0] ?? null, f.current = R;
      }
      if (!R) return;
      const j = u.current ? `${u.current}px` : "";
      R.style.paddingBottom !== j && (R.style.paddingBottom = j);
    } catch {
    }
  }, [t]);
  Y(() => {
    g();
  }, [g, i]), Y(() => {
    ln(e);
  }, [e]), Y(() => {
    const s = t.current;
    return s && s.setAttribute("data-kipo-gen", String(Qo())), rt(), () => {
      requestAnimationFrame(rt);
    };
  }, [e, t]);
  const p = () => {
    var c;
    const s = t.current;
    try {
      const n = (c = s == null ? void 0 : s.contentWindow) == null ? void 0 : c.location.pathname;
      if (s && n && !n.startsWith("/popout/chat")) {
        s.src = l;
        return;
      }
      const a = s == null ? void 0 : s.contentDocument;
      if (a && !a.getElementById("kipo-popout-css")) {
        const R = a.createElement("style");
        R.id = "kipo-popout-css", R.textContent = [
          '[title*="main window" i]',
          '[aria-label*="main window" i]',
          '[title*="split view" i]',
          '[aria-label*="split view" i]',
          '[aria-label="Close panel"]',
          '[title="Close panel"]'
        ].join(",") + "{display:none !important}", a.head.appendChild(R);
      }
    } catch {
    }
  };
  return Y(() => {
    const s = [];
    let c = Date.now(), n = 0, a = 0;
    const R = window.setInterval(() => {
      var E, D;
      const j = t.current;
      try {
        const A = (E = j == null ? void 0 : j.contentWindow) == null ? void 0 : E.location.pathname;
        if (j && A && !A.startsWith("/popout/chat")) {
          const H = Date.now();
          for (; s.length && H - s[0] > 6e5; ) s.shift();
          s.length < 5 && (s.push(H), ln(e), j.src = l);
          return;
        }
        rt();
        const L = j == null ? void 0 : j.contentDocument;
        if (L && Yo(L), j && L && L.readyState === "complete" && Date.now() - c > 6e3) {
          const H = !!(L.querySelector('[data-testid="composer-dock-root"]') ?? L.querySelector('[data-testid="composer-dock"]')), te = (((D = L.body) == null ? void 0 : D.innerText) ?? "").trim().length > 0;
          H || !te ? n = 0 : n ? Date.now() - n > 4e3 && a < 2 && (a += 1, n = 0, c = Date.now(), j.src = l) : n = Date.now();
        }
      } catch {
      }
      u.current && g();
    }, 2e3);
    return () => window.clearInterval(R);
  }, [l, e, t, g]), /* @__PURE__ */ o(
    "iframe",
    {
      ref: t,
      src: l,
      title: "The session in Kiro's chat",
      onLoad: p,
      "data-kipo-frame": e,
      style: { flex: 1, minHeight: 0, width: "100%", border: 0, background: "var(--bg)" }
    }
  );
}
const In = {
  grilling: { what: "Grill", action: "Start the grill", body: "An interview with you to settle this decision. It updates GLOSSARY.md and the ADRs as answers land." },
  prototype: { what: "Prototype", action: "Start a prototype", body: "Throwaway code or an outline to react to, so the decision gets made against something concrete." },
  research: { what: "Research", action: "Run the research", body: "The agent reads primary sources and leaves a cited note on a research branch. No HITL (human-in-the-loop) step." },
  task: { what: "Task", action: "Start this task", body: "Work that has to happen before a decision can be made. The agent does what it can and hands you a checklist for the rest." },
  build: { what: "Build", action: "Implement this ticket", body: "/implement builds this ticket test-first in its own conversation, then reviews it." },
  issue: { what: "Issue", action: "Triage it", body: "A follow-up filed on the map. Triage moves it to an agent-ready brief, or asks you what it needs." }
};
function Zo({ detail: e, focus: t, ticket: i, tile: r, starting: l, onStart: f, alternatives: u, onSkill: g }) {
  let p, s, c;
  if (r) {
    const n = In[r.type];
    r.state === "done" ? (p = "Closed", s = r.sessionKey ? "Its conversation was closed when the ticket was. How it ended is on the right." : "How it ended is on the right.", c = null) : r.state === "blocked" ? (p = `Waiting on ${r.blockedBy.map((a) => `#${a}`).join(", ")}`, s = "It can start once those are closed.", c = null) : r.state === "review" ? (p = "In review", s = "Its PR is open. The effort's Review merges it once it's clean.", c = null) : (p = "No conversation yet", s = `${r.who === "you" ? "HITL (human in the loop): it needs you." : "Agent (AFK, away from keyboard): an agent can take it on its own."} ${n.body}`, c = n.action);
  } else if (t.kind === "ticket")
    i != null && i.blockedBy.length ? (p = `#${t.t} is waiting on ${i.blockedBy.map((n) => `#${n}`).join(", ")}`, s = "It can start once those are closed.", c = null) : (i == null ? void 0 : i.state) === "CLOSED" ? (p = `#${t.t} is closed`, s = "Nothing left to build on this ticket.", c = null) : (p = `Build #${t.t}`, s = "/implement builds this one ticket test-first in a fresh conversation, then reviews it.", c = "Implement this ticket");
  else if (t.kind === "spec")
    p = "Implement the whole spec", s = "/implement-spec builds every unblocked ticket in parallel on one integration branch, then one review.", c = "Run /implement-spec";
  else if (t.kind === "review")
    p = `Review #${t.t}`, s = "kipo-review reviews this ticket's PR, fixes what it finds, and merges it if it's a two-way door.", c = "Review this ticket";
  else if (t.kind === "decision")
    p = `Decision #${t.t}`, s = "Work through this decision ticket from the map in its own conversation.", c = "Start this decision";
  else if (t.kind === "column")
    p = "Start the conductor", s = "The conductor runs this effort: it reads the frontier from GitHub, starts one stage-skill conversation per open thread, asks you in one batched message, and closes the effort when the frontier is empty. It never does the work itself.", c = "Start the conductor";
  else {
    const n = t.column, a = n === "plan" && e.sessions.grill;
    p = `${ft[n]} hasn't started`, s = a ? "Plan continues the Grill conversation, so the spec and tickets are written with everything it learned." : `${Yn[n]}`, c = a ? "Continue in the Grill conversation" : `Start ${ft[n]}`;
  }
  return /* @__PURE__ */ o("div", { style: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }, children: /* @__PURE__ */ d("div", { style: { maxWidth: 400, textAlign: "center" }, children: [
    /* @__PURE__ */ o("div", { style: { ...Te, fontSize: b.title }, children: p }),
    /* @__PURE__ */ o("div", { style: { ...F, fontSize: b.body, margin: "6px 0 14px", lineHeight: 1.5 }, children: s }),
    /* @__PURE__ */ o("div", { style: { display: "flex", gap: 10, justifyContent: "center", alignItems: "center" }, children: c && /* @__PURE__ */ o(Ee, { primary: !0, disabled: l, onClick: f, children: l ? "Starting…" : c }) }),
    c && u.map((n) => /* @__PURE__ */ d("div", { style: { marginTop: 10, fontSize: b.small }, children: [
      /* @__PURE__ */ o("span", { style: F, children: "or " }),
      /* @__PURE__ */ d(
        "button",
        {
          type: "button",
          disabled: l,
          onClick: () => g(n.skill),
          title: Ot[n.skill],
          style: { background: "transparent", padding: 0, color: "var(--accent)", cursor: l ? "default" : "pointer", fontSize: b.small },
          children: [
            "/",
            n.skill
          ]
        }
      ),
      /* @__PURE__ */ d("span", { style: F, children: [
        " ",
        n.label
      ] })
    ] }, n.skill))
  ] }) });
}
function an(e, t) {
  return (e ? e.type === "grilling" : t === "grill") ? [{ skill: "grill-me", label: "without writing docs" }] : [];
}
function ei({ skills: e }) {
  return /* @__PURE__ */ d("span", { style: { ...F, fontSize: b.tiny, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }, children: [
    "Running",
    " ",
    e.map((t, i) => /* @__PURE__ */ d("span", { children: [
      i > 0 && " · ",
      /* @__PURE__ */ o("span", { title: Ot[t] ?? t, style: { color: "var(--text)", cursor: "help" }, children: t })
    ] }, t))
  ] });
}
const ti = (e) => (e.closing ?? []).filter((t) => t.started === !1).map((t) => t.key);
function wt(e) {
  const t = /^(build|shape|review)-t(\d+)$/.exec(e);
  return t ? { kind: t[1] === "build" ? "ticket" : t[1] === "shape" ? "decision" : "review", t: Number(t[2]) } : e === "build-spec" ? { kind: "spec" } : ["intake", "shape", "grill", "plan", "review", "done"].includes(e) ? { kind: "stage", column: e } : null;
}
const cn = (e, t) => Object.values(e.sessions).filter((i) => i === t).length > 1;
function ai() {
  const e = Dn(), t = (e == null ? void 0 : e.active) !== !1, i = zt(), [r, l] = W(() => nt("initiatives")), [f, u] = W(() => nt("repos")), [g, p] = W(!1), [s, c] = W(""), [n, a] = W(() => {
    const y = nt("main");
    return !y || !["new", "initiative"].includes(y.kind) ? null : y.kind === "initiative" ? { ...y, autoStart: void 0 } : y;
  });
  Y(() => {
    n && ot("main", n);
  }, [n]);
  const [R, j] = gn("rail", 300, 168, 620), [E, D] = W(null), [A, L] = W(() => localStorage.getItem("kipo.railOpen") !== "0"), H = (y) => {
    L(y), localStorage.setItem("kipo.railOpen", y ? "1" : "0");
  };
  Y(() => {
    lo(i).catch(() => {
    });
  }, [i]);
  const [te, G] = W(""), T = Ne(() => {
    fe.listInitiatives().then((y) => {
      var N;
      l(y.initiatives), ot("initiatives", y.initiatives), u(y.repos ?? []), ot("repos", y.repos ?? []), c(""), G((N = y.errors) != null && N.length ? `GitHub is refusing calls for ${y.errors.length === 1 ? y.errors[0].repo.split("/").pop() : `${y.errors.length} repos`} (rate limit?) — showing the last known maps.` : "");
    }).catch((y) => c(Ce(y)));
  }, []);
  Y(() => {
    if (T(), !t) return;
    const y = setInterval(T, 15e3);
    return () => clearInterval(y);
  }, [T, t]), Y(() => {
    if (r === null) return;
    const y = (n == null ? void 0 : n.kind) === "initiative" && !r.some((K) => K.repo === n.repo && K.number === n.number);
    if (n && !y) return;
    const N = r[0];
    a(N ? { kind: "initiative", repo: N.repo, number: N.number } : { kind: "new" });
  }, [r, n]);
  const J = (y, N) => a({ kind: "initiative", repo: y.repo, number: y.number, autoStart: N }), z = (y) => {
    l((N) => (N ?? []).filter((K) => !(K.repo === y.repo && K.number === y.number))), fe.hide(y.repo, y.number).then(T).catch((N) => {
      c(Ce(N)), T();
    });
  }, P = (y) => {
    l((N) => (N ?? []).filter((K) => !(K.repo === y.repo && K.number === y.number))), fe.removeInitiative(y.repo, y.number).then(T).catch((N) => {
      c(Ce(N)), T();
    });
  }, oe = (y) => {
    u((N) => (N ?? []).filter((K) => K.slug !== y)), l((N) => (N ?? []).filter((K) => K.repo !== y)), fe.removeRepo(y).then(T).catch((N) => {
      c(Ce(N)), T();
    });
  }, le = (y, N) => {
    Promise.allSettled(N.map((K) => fe.unhide(y, K))).then(T);
  }, ce = (n == null ? void 0 : n.kind) === "initiative" ? `${n.repo}#${n.number}` : null, [_, ie] = W(0), ne = Ne((y) => ie(y), []);
  return /* @__PURE__ */ d("div", { style: { flex: 1, minHeight: 0, minWidth: 0, overflow: "hidden", display: "flex", background: "var(--bg)", color: "var(--text)" }, children: [
    A ? /* @__PURE__ */ d(Se, { children: [
      /* @__PURE__ */ o(
        zo,
        {
          width: R,
          onCollapse: () => H(!1),
          items: r,
          repos: f,
          error: s,
          notice: te,
          selected: ce,
          attention: _,
          spineSlot: D,
          onNew: () => a({ kind: "new" }),
          onAddRepo: () => p(!0),
          onRemoveRepo: oe,
          onRestore: le,
          onSelect: (y) => J(y),
          onHide: z,
          onRemove: P
        }
      ),
      /* @__PURE__ */ o(mn, { direction: "vertical", label: "Resize the effort list", onDrag: (y) => j((N) => N + y), onReset: () => j(228) })
    ] }) : /* @__PURE__ */ o(
      Oo,
      {
        items: r,
        selected: ce,
        attention: _,
        onNew: () => a({ kind: "new" }),
        onSelect: (y) => J(y),
        onExpand: () => H(!0)
      }
    ),
    /* @__PURE__ */ d("main", { style: { flex: 1, minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column", overflowX: "auto" }, children: [
      (n == null ? void 0 : n.kind) === "new" && /* @__PURE__ */ o("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", padding: "40px 24px" }, children: /* @__PURE__ */ o(
        Eo,
        {
          onStarted: (y) => {
            l((N) => [y, ...(N ?? []).filter((K) => !(K.repo === y.repo && K.number === y.number))]), J(y, !0), T();
          },
          onCancel: r && r.length ? () => a(r[0] ? { kind: "initiative", repo: r[0].repo, number: r[0].number } : { kind: "new" }) : void 0
        }
      ) }),
      (n == null ? void 0 : n.kind) === "initiative" && /* @__PURE__ */ o(
        Jo,
        {
          repo: n.repo,
          number: n.number,
          autoStart: n.autoStart,
          active: t,
          spineHost: A ? E : null,
          spineCompact: R < 340,
          onChanged: T,
          onRemoved: () => {
            T(), a(null);
          },
          onNeeds: ne
        },
        `${n.repo}#${n.number}`
      )
    ] }),
    g && /* @__PURE__ */ o(Zn, { onAdded: T, onClose: () => p(!1) })
  ] });
}
export {
  ai as default
};
