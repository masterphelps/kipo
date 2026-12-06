import { jsxs as a, jsx as n, Fragment as ve } from "react/jsx-runtime";
import { useAppApi as It, useAppInfo as $n } from "@kirocrew/app-sdk";
import { useState as T, useCallback as Me, useEffect as V, useRef as $e, useLayoutEffect as In, useMemo as lt } from "react";
import { Btn as Ae, Badge as Lt, MarkdownRenderer as yt } from "@kirocrew/app-sdk/ui";
import { X as Rn, FolderGit2 as nn, FolderOpen as Cn, MessageSquare as on, ChevronRight as vt, Plus as Tn, FolderPlus as zn, MoreHorizontal as Pt, ExternalLink as Nt, EyeOff as An, Trash2 as Bt, Map as On, PanelRight as En } from "lucide-react";
import { createPortal as Hn } from "react-dom";
const Mn = "/apps/kipo/api";
class wt extends Error {
  constructor(t, i, r) {
    super(i), this.name = "BackendError", this.status = t, this.code = r;
  }
}
async function le(e, t = "GET", i) {
  let r;
  try {
    r = await fetch(`${Mn}${e}`, {
      method: t,
      credentials: "include",
      headers: i === void 0 ? void 0 : { "Content-Type": "application/json" },
      body: i === void 0 ? void 0 : JSON.stringify(i)
    });
  } catch {
    throw new wt(0, "Couldn't reach the KiPo backend. Is the app running?", null);
  }
  const s = await r.text();
  let h;
  if (s.trim())
    try {
      h = JSON.parse(s);
    } catch {
      h = void 0;
    }
  if (!r.ok) {
    const u = h ?? {}, f = typeof u.error == "string" && u.error ? u.error : `The KiPo backend answered ${r.status}.`;
    throw new wt(r.status, f, typeof u.code == "string" ? u.code : null);
  }
  return h;
}
const ze = (e, t) => {
  const [i, r] = e.split("/");
  return `/initiatives/${encodeURIComponent(i)}/${encodeURIComponent(r)}/${t}`;
}, ge = {
  getConfig: () => le("/config"),
  putConfig: (e) => le("/config", "PUT", e),
  discoverRepos: () => le("/repos/discover"),
  addRepo: (e) => le("/repos", "POST", { path: e }),
  removeRepo: (e) => le("/repos/remove", "POST", { slug: e }),
  browse: (e) => le(e ? `/browse?path=${encodeURIComponent(e)}` : "/browse"),
  listInitiatives: () => le("/initiatives"),
  startInitiative: (e) => le("/initiatives", "POST", e),
  getInitiative: (e, t) => le(ze(e, t)),
  // Next along the path, or `to` a later column.
  advance: (e, t, i, r = null) => le(`${ze(e, t)}/advance`, "POST", { force: i, to: r }),
  // A column's session; `skill` makes its seed end with that skill's Run line.
  // `replace`: the thread's session is dead (stuck, closed, never started): a fresh slot.
  startSession: (e, t, i) => le(`${ze(e, t)}/session`, "POST", { skill: null, ticket: null, mode: null, ...i }),
  // The session's seed (or hand-over message) went out: it has started. Until
  // then KiPo counts a recorded session as not started, and the page retries it.
  sessionStarted: (e, t, i) => le(`${ze(e, t)}/sessions/started`, "POST", { key: i }),
  // The page closed these sessions (the close rule's closable ones): KiPo records them.
  sessionsClosed: (e, t, i) => le(`${ze(e, t)}/sessions/closed`, "POST", { keys: i }),
  // What Kiro Crew says of each open session (last message's time and author,
  // mid-turn or not), for the stall rule (backend/kipo/stalls.py).
  sessionsActivity: (e, t, i) => le(`${ze(e, t)}/sessions/activity`, "POST", { activity: i }),
  // The page woke a stalled session: KiPo records it in .kipo/<n>/wakes.json, once per stall.
  sessionsWoken: (e, t, i, r, s) => le(`${ze(e, t)}/sessions/woken`, "POST", { key: i, stall: r, why: s }),
  // The "Run /<skill>: …" line, to send into a session that already exists.
  skillMessage: (e, t, i) => le(`${ze(e, t)}/skill`, "POST", { skill: i }),
  listSessions: () => le("/sessions"),
  tree: (e = !1) => le(e ? "/tree?completed=1" : "/tree"),
  // A background session's recent transcript, when the dashboard never opened
  // it as a page (so the embedded chat would be empty).
  sessionTail: (e, t = 60) => le(
    `/sessions/tail?slot=${encodeURIComponent(e)}&limit=${t}`
  ),
  // The green dot: on the sidebar or off. Nothing changes on GitHub.
  setOnSidebar: (e, t, i, r) => le("/sidebar", "POST", { repo: e, number: t, kind: i, on: r }),
  // Off the sidebar and back; nothing changes on GitHub.
  hide: (e, t) => le(`${ze(e, t)}/hide`, "POST", {}),
  unhide: (e, t) => le(`${ze(e, t)}/unhide`, "POST", {}),
  removeInitiative: (e, t) => le(`${ze(e, t)}/remove`, "POST", {}),
  ticket: (e, t, i) => le(`${ze(e, t)}/tickets/${i}`),
  frontier: (e, t) => le(`${ze(e, t)}/frontier`),
  doc: (e, t, i) => le(`${ze(e, t)}/doc?href=${encodeURIComponent(i)}`)
};
function xe(e) {
  return e instanceof Error ? e.message : String(e);
}
const dt = {
  intake: "Intake",
  shape: "Shape",
  grill: "Grill",
  plan: "Plan",
  build: "Build",
  review: "Review",
  done: "Done"
}, Wn = {
  intake: "A raw issue, request or refactor candidate nobody has shaped yet.",
  shape: "Open questions: a wayfinder map, a prototype, research, a questionnaire waiting on someone.",
  grill: "An interview in progress. It updates GLOSSARY.md and adds ADRs.",
  plan: "A spec and the tickets that hang off it, with their blocking links.",
  build: "Tickets being built, or a branch with commits.",
  review: "A PR is open: the agent reviews it, fixes what it finds and merges it.",
  done: "Merged. /retro turns what went wrong into checks, standards and agent instructions."
}, Rt = {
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
}, Dn = ["intake", "decide", "deliver", "done"], Ln = { intake: "Intake", decide: "Decide", deliver: "Deliver", done: "Done" }, Pn = {
  intake: ["intake"],
  decide: ["shape", "grill", "plan"],
  deliver: ["build", "review"],
  done: ["done"]
}, Nn = (e) => Dn.find((t) => Pn[t].includes(e)) ?? "intake", Ct = (e) => !e.answer && typeof e.title == "string" && e.title.trim() !== "", y = {
  body: 13,
  small: 12,
  tiny: 11,
  title: 15
}, at = {
  background: "var(--bg)",
  color: "var(--text)",
  border: "1px solid var(--border)",
  borderRadius: 6,
  padding: "5px 8px",
  fontSize: y.body,
  width: "100%",
  minWidth: 0
}, G = { color: "var(--muted)" }, Se = { color: "var(--text-strong, var(--text))", fontWeight: 600 };
function Ke({ children: e }) {
  return e ? /* @__PURE__ */ n(
    "div",
    {
      role: "alert",
      style: {
        background: "var(--danger-subtle)",
        color: "var(--danger-text)",
        borderRadius: 6,
        padding: "6px 10px",
        fontSize: y.body
      },
      children: e
    }
  ) : null;
}
function rn({ path: e }) {
  return /* @__PURE__ */ n(
    "code",
    {
      title: e,
      style: {
        background: "var(--bg-elevated)",
        color: "var(--text)",
        fontSize: y.tiny,
        borderRadius: 4,
        padding: "1px 5px",
        wordBreak: "break-all",
        fontFamily: "var(--font-mono, ui-monospace, monospace)"
      },
      children: e
    }
  );
}
function jt({ children: e, onClick: t, disabled: i, primary: r, danger: s, title: h }) {
  const u = r ? "var(--accent)" : s ? "var(--danger-subtle)" : "var(--bg-elevated)", f = r ? "var(--accent-fg, #fff)" : s ? "var(--danger-text)" : "var(--text)";
  return /* @__PURE__ */ n(
    "button",
    {
      type: "button",
      onClick: t,
      disabled: i,
      title: h,
      style: {
        height: 28,
        padding: "0 12px",
        flexShrink: 0,
        alignSelf: "center",
        whiteSpace: "nowrap",
        fontSize: y.body,
        fontWeight: r ? 600 : 500,
        lineHeight: "28px",
        borderRadius: 6,
        border: r ? "1px solid transparent" : "1px solid var(--border)",
        background: u,
        color: f,
        cursor: i ? "default" : "pointer",
        opacity: i ? 0.5 : 1
      },
      children: e
    }
  );
}
function ht({ title: e, aside: t, children: i, defaultOpen: r = !0 }) {
  const [s, h] = T(r);
  return /* @__PURE__ */ a("section", { style: { borderTop: "1px solid var(--border)" }, children: [
    /* @__PURE__ */ a(
      "button",
      {
        type: "button",
        onClick: () => h((u) => !u),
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
          fontSize: y.small
        },
        children: [
          /* @__PURE__ */ n("span", { "aria-hidden": !0, style: { ...G, width: 10, fontSize: 9 }, children: s ? "▾" : "▸" }),
          /* @__PURE__ */ n("span", { style: Se, children: e }),
          /* @__PURE__ */ n("span", { style: { flex: 1 } }),
          t != null && /* @__PURE__ */ n("span", { style: { ...G, fontSize: y.tiny }, children: t })
        ]
      }
    ),
    s && /* @__PURE__ */ n("div", { style: { padding: "0 12px 10px 28px", fontSize: y.body }, children: i })
  ] });
}
function _t(e) {
  const t = Date.parse(e);
  if (Number.isNaN(t)) return "";
  const i = Math.max(0, Math.round((Date.now() - t) / 1e3));
  if (i < 60) return "just now";
  const r = Math.round(i / 60);
  if (r < 60) return `${r} min ago`;
  const s = Math.round(r / 60);
  if (s < 24) return `${s} h ago`;
  const h = Math.round(s / 24);
  return h < 30 ? `${h} d ago` : new Date(t).toLocaleDateString();
}
function kt({ kind: e, map: t }) {
  if (e !== "map" && !t) return null;
  const i = e === "map";
  return /* @__PURE__ */ a(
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
function sn({ busy: e, onAdd: t, actionLabel: i = "Add" }) {
  var c;
  const [r, s] = T(null), [h, u] = T(""), f = Me(async (l) => {
    u("");
    try {
      s(await ge.browse(l));
    } catch (o) {
      u(xe(o));
    }
  }, []);
  return V(() => {
    f();
  }, [f]), /* @__PURE__ */ a(
    "div",
    {
      className: "rounded-md p-3 mb-3",
      style: { background: "var(--bg-elevated)", color: "var(--text)", border: "1px solid var(--border)" },
      children: [
        /* @__PURE__ */ n(Ke, { children: h }),
        r ? /* @__PURE__ */ a(ve, { children: [
          /* @__PURE__ */ a("div", { className: "flex items-center gap-2 mb-2", children: [
            /* @__PURE__ */ n(Ae, { disabled: !r.parent, onClick: () => r.parent && f(r.parent), children: "Up" }),
            /* @__PURE__ */ n(rn, { path: r.path }),
            ((c = r.here) == null ? void 0 : c.slug) && /* @__PURE__ */ a(Ae, { primary: !0, disabled: e === r.path, onClick: () => t(r.path), children: [
              i,
              " this folder"
            ] })
          ] }),
          /* @__PURE__ */ a("ul", { className: "flex flex-col max-h-72 overflow-y-auto", children: [
            r.folders.map((l) => /* @__PURE__ */ a("li", { className: "flex items-center gap-2 py-1", children: [
              /* @__PURE__ */ n(
                "button",
                {
                  type: "button",
                  className: "text-sm text-left flex-1 truncate hover:underline",
                  style: { background: "transparent", color: "var(--text)" },
                  onClick: () => f(l.path),
                  children: l.name
                }
              ),
              l.repo && (l.slug ? /* @__PURE__ */ a(ve, { children: [
                /* @__PURE__ */ n(Lt, { variant: "aim", children: l.slug }),
                /* @__PURE__ */ n(Ae, { primary: !0, disabled: e === l.path, onClick: () => t(l.path), children: i })
              ] }) : /* @__PURE__ */ n(Lt, { variant: "muted", children: "no GitHub remote" }))
            ] }, l.path)),
            r.folders.length === 0 && /* @__PURE__ */ n("li", { className: "text-sm text-muted", children: "No folders here." })
          ] })
        ] }) : /* @__PURE__ */ n("p", { className: "text-sm text-muted", children: "Opening your home folder…" })
      ]
    }
  );
}
function Bn({ onAdded: e, onClose: t }) {
  const [i, r] = T(null), [s, h] = T(""), [u, f] = T(!1), [c, l] = T(null);
  V(() => {
    let p = !0;
    return ge.tree().then((d) => {
      p && r(d.available);
    }).catch((d) => {
      p && (r([]), h(xe(d)));
    }), () => {
      p = !1;
    };
  }, []), V(() => {
    const p = (d) => {
      d.key === "Escape" && t();
    };
    return window.addEventListener("keydown", p), () => window.removeEventListener("keydown", p);
  }, [t]);
  const o = async (p) => {
    l(p), h("");
    try {
      await ge.addRepo(p), e(), t();
    } catch (d) {
      h(xe(d));
    } finally {
      l(null);
    }
  };
  return /* @__PURE__ */ n(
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
      children: /* @__PURE__ */ a(
        "div",
        {
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a repo",
          onClick: (p) => p.stopPropagation(),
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
            /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderBottom: "1px solid var(--border)" }, children: [
              /* @__PURE__ */ a("div", { style: { flex: 1, minWidth: 0 }, children: [
                /* @__PURE__ */ n("div", { style: { ...Se, fontSize: y.body }, children: "Add a repo" }),
                /* @__PURE__ */ n("div", { style: { ...G, fontSize: y.tiny, marginTop: 1 }, children: "It joins the sidebar with all its wayfinder maps and efforts under it. GitHub isn't changed." })
              ] }),
              /* @__PURE__ */ n(
                "button",
                {
                  type: "button",
                  onClick: t,
                  "aria-label": "Close",
                  style: { background: "transparent", color: "var(--muted)", cursor: "pointer", padding: 4, borderRadius: 6, display: "inline-flex" },
                  children: /* @__PURE__ */ n(Rn, { size: 15 })
                }
              )
            ] }),
            /* @__PURE__ */ a("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", padding: "10px 12px 14px" }, children: [
              /* @__PURE__ */ n(Ke, { children: s }),
              i === null && /* @__PURE__ */ n("div", { style: { ...G, fontSize: y.small, padding: "6px 6px" }, children: "Looking for checkouts on this Mac…" }),
              i !== null && i.length > 0 && !u && /* @__PURE__ */ n("div", { style: { display: "flex", flexDirection: "column" }, children: i.slice(0, 12).map((p) => /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  disabled: !!c,
                  onClick: () => void o(p.path),
                  title: p.path,
                  onMouseEnter: (d) => {
                    d.currentTarget.style.background = "var(--bg-hover, rgba(255,255,255,0.06))";
                  },
                  onMouseLeave: (d) => {
                    d.currentTarget.style.background = "transparent";
                  },
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "7px 8px",
                    borderRadius: 6,
                    background: "transparent",
                    color: "var(--text)",
                    cursor: c ? "default" : "pointer",
                    textAlign: "left"
                  },
                  children: [
                    /* @__PURE__ */ n(nn, { size: 14, style: { color: "var(--muted)", flexShrink: 0 } }),
                    /* @__PURE__ */ n("span", { style: { flex: 1, minWidth: 0, fontSize: y.small, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: c === p.path ? "Adding…" : p.slug }),
                    p.maps > 0 && /* @__PURE__ */ a("span", { style: { ...G, fontSize: y.tiny, flexShrink: 0 }, children: [
                      p.maps,
                      " open map",
                      p.maps === 1 ? "" : "s"
                    ] })
                  ]
                },
                p.path
              )) }),
              i !== null && i.length === 0 && !u && /* @__PURE__ */ n("div", { style: { ...G, fontSize: y.small, padding: "6px 6px" }, children: "No un-added checkouts found under your home folder. Browse for one:" }),
              u ? /* @__PURE__ */ n("div", { style: { marginTop: 6 }, children: /* @__PURE__ */ n(sn, { busy: c, onAdd: (p) => void o(p) }) }) : /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  onClick: () => f(!0),
                  onMouseEnter: (p) => {
                    p.currentTarget.style.background = "var(--bg-hover, rgba(255,255,255,0.06))";
                  },
                  onMouseLeave: (p) => {
                    p.currentTarget.style.background = "transparent";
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
                    fontSize: y.small
                  },
                  children: [
                    /* @__PURE__ */ n(Cn, { size: 14, style: { color: "var(--muted)", flexShrink: 0 } }),
                    "Browse for a folder…"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ n("div", { style: { display: "flex", justifyContent: "flex-end", padding: "10px 16px", borderTop: "1px solid var(--border)" }, children: /* @__PURE__ */ n(Ae, { onClick: t, children: "Cancel" }) })
          ]
        }
      )
    }
  );
}
const ln = "kipo.layout.v1";
function qt() {
  try {
    return JSON.parse(localStorage.getItem(ln) || "{}");
  } catch {
    return {};
  }
}
function an(e, t, i, r) {
  const s = Me((c) => Math.round(Math.min(r, Math.max(i, c))), [i, r]), [h, u] = T(() => {
    const c = qt()[e];
    return s(typeof c == "number" ? c : t);
  });
  V(() => {
    const c = qt();
    c[e] = h;
    try {
      localStorage.setItem(ln, JSON.stringify(c));
    } catch {
    }
  }, [e, h]);
  const f = Me((c) => {
    u((l) => s(typeof c == "function" ? c(l) : c));
  }, [s]);
  return [h, f];
}
function cn({ direction: e, onDrag: t, onReset: i, label: r }) {
  const s = $e(null), [h, u] = T(!1), [f, c] = T(!1), l = e === "vertical", o = (z) => l ? z.clientX : z.clientY;
  V(() => {
    if (!h) return;
    const z = (E) => {
      if (s.current == null) return;
      const D = o(E), N = D - s.current;
      N && (s.current = D, t(N));
    }, I = () => {
      s.current = null, u(!1);
    };
    return window.addEventListener("pointermove", z), window.addEventListener("pointerup", I), window.addEventListener("pointercancel", I), () => {
      window.removeEventListener("pointermove", z), window.removeEventListener("pointerup", I), window.removeEventListener("pointercancel", I);
    };
  }, [h, t]);
  const p = (z) => {
    z.preventDefault(), s.current = o(z), u(!0);
  }, d = (z) => {
    const I = z.shiftKey ? 40 : 10, E = l ? "ArrowLeft" : "ArrowUp", D = l ? "ArrowRight" : "ArrowDown";
    z.key === E && (z.preventDefault(), t(-I)), z.key === D && (z.preventDefault(), t(I));
  }, O = h || f, P = l ? { width: 9, margin: "0 -4px", cursor: "col-resize", alignSelf: "stretch" } : { height: 9, margin: "-4px 0", cursor: "row-resize", width: "100%" };
  return /* @__PURE__ */ a(
    "div",
    {
      role: "separator",
      "aria-orientation": l ? "vertical" : "horizontal",
      "aria-label": r,
      tabIndex: 0,
      title: `${r}. Drag to resize, double-click to reset.`,
      onPointerDown: p,
      onPointerEnter: () => c(!0),
      onPointerLeave: () => c(!1),
      onDoubleClick: i,
      onKeyDown: d,
      style: { ...P, flexShrink: 0, position: "relative", zIndex: 2, touchAction: "none", display: "flex", justifyContent: "center", alignItems: "center" },
      children: [
        /* @__PURE__ */ n(
          "span",
          {
            "aria-hidden": !0,
            style: l ? { width: O ? 3 : 1, height: "100%", borderRadius: 2, background: O ? "var(--accent)" : "var(--border)", transition: "width .1s" } : { height: O ? 3 : 1, width: "100%", borderRadius: 2, background: O ? "var(--accent)" : "var(--border)", transition: "height .1s" }
          }
        ),
        /* @__PURE__ */ n("span", { "aria-hidden": !0, style: {
          position: "absolute",
          borderRadius: 3,
          background: O ? "var(--accent)" : "var(--border)",
          ...l ? { width: 5, height: 28, top: "calc(50% - 14px)" } : { height: 5, width: 28, left: "calc(50% - 14px)" }
        } }),
        h && /* @__PURE__ */ n("div", { style: { position: "fixed", inset: 0, zIndex: 9999, cursor: l ? "col-resize" : "row-resize" } })
      ]
    }
  );
}
function jn(e, t, i = 0.75) {
  const [r, s] = an(e, 0, 0, 4e3), h = $e(null), u = Me((c) => {
    const l = Math.round(window.innerHeight * i);
    s((o) => {
      var d;
      const p = o || ((d = h.current) == null ? void 0 : d.offsetHeight) || t;
      return Math.max(t, Math.min(l, p + c));
    });
  }, [t, i, s]), f = r ? { flex: `0 0 ${r}px`, minHeight: 0, overflowY: "auto" } : { flex: "0 1 auto", minHeight: 0, maxHeight: `${Math.round(i * 100)}%`, overflowY: "auto" };
  return { ref: h, style: f, onDrag: u, reset: () => s(0) };
}
const Tt = "kipo.cache.v3:";
try {
  for (let e = localStorage.length - 1; e >= 0; e--) {
    const t = localStorage.key(e);
    t && t.startsWith("kipo.cache.") && !t.startsWith(Tt) && localStorage.removeItem(t);
  }
} catch {
}
const ct = /* @__PURE__ */ new Map();
function Ze(e) {
  if (ct.has(e)) return ct.get(e);
  try {
    const t = localStorage.getItem(Tt + e);
    if (t == null) return null;
    const i = JSON.parse(t);
    return ct.set(e, i), i;
  } catch {
    return null;
  }
}
function et(e, t) {
  ct.set(e, t);
  try {
    localStorage.setItem(Tt + e, JSON.stringify(t));
  } catch {
  }
}
const _n = (e) => e.toLowerCase().replace(/[^a-z0-9]/g, "-"), qn = (e, t) => {
  const [i, ...r] = e.split("/");
  return _n(`kipo-${i}-${r.join("/")}-${t}-`);
}, pt = (e, t, i) => {
  const r = qn(e, t);
  return typeof i == "string" && i.length > r.length && i.startsWith(r);
};
class dn extends Error {
  constructor(t) {
    super(`${String(t)} isn't a KiPo session for this effort: left alone`);
  }
}
const Gn = "KiPo", Gt = "kipo.sessionsFiled.v2", Kn = (e) => {
  var i;
  const t = (e == null ? void 0 : e.id) ?? ((i = e == null ? void 0 : e.folder) == null ? void 0 : i.id);
  if (!t) throw new Error("the sidebar didn't return the new folder");
  return t;
};
async function un(e, t, i, r) {
  const s = await e.get("/api/chat/folders"), h = s == null ? void 0 : s.find((u) => u.name === t && (u.parent_id || null) === i);
  return h ? h.id : Kn(await e.post("/api/chat/folders", {
    name: t,
    ...i ? { parent_id: i } : {},
    ...r ? { icon: r } : {}
  }));
}
const Fn = (e) => un(e, Gn, null, "⚗️"), Yn = (e) => e.split("/").pop() || e;
async function pn(e, t) {
  const i = await Fn(e);
  try {
    return await un(e, Yn(t), i);
  } catch {
    return i;
  }
}
async function Un(e) {
  if (localStorage.getItem(Gt)) return;
  const { byRepo: t } = await ge.listSessions(), i = (t ?? []).filter(({ slot: s, repo: h, number: u }) => pt(h, u, s)), r = /* @__PURE__ */ new Map();
  for (const { repo: s } of i)
    r.has(s) || r.set(s, await pn(e, s));
  await Promise.all(i.map(
    ({ slot: s, repo: h }) => e.patch(`/api/chat/slots/${encodeURIComponent(s)}/folder`, { folder_id: r.get(h) }).catch(() => {
    })
    // a session that was closed or deleted is simply skipped
  )), localStorage.setItem(Gt, (/* @__PURE__ */ new Date()).toISOString());
}
const hn = {
  position: "fixed",
  zIndex: 99999,
  background: "var(--bg-elevated, #2a2a2a)",
  border: "1px solid var(--border, rgba(255,255,255,0.15))",
  borderRadius: 6,
  boxShadow: "0 4px 12px var(--shadow, rgba(0,0,0,0.5))"
};
function fn(e, t, i) {
  const r = $e(null), [s, h] = T({ x: e, y: t });
  return In(() => {
    const u = r.current;
    if (!u) return;
    const f = u.getBoundingClientRect();
    h({
      x: e + f.width > window.innerWidth ? Math.max(0, e - f.width) : e,
      y: t + f.height > window.innerHeight ? Math.max(0, t - f.height) : t
    });
  }, [e, t]), V(() => {
    const u = (l) => {
      r.current && !r.current.contains(l.target) && i();
    }, f = (l) => {
      l.key === "Escape" && i();
    }, c = setTimeout(() => {
      window.addEventListener("mousedown", u, !0), window.addEventListener("keydown", f, !0), window.addEventListener("blur", i);
    }, 50);
    return () => {
      clearTimeout(c), window.removeEventListener("mousedown", u, !0), window.removeEventListener("keydown", f, !0), window.removeEventListener("blur", i);
    };
  }, [i]), { ref: r, pos: s };
}
function Kt({ x: e, y: t, items: i, onClose: r }) {
  const { ref: s, pos: h } = fn(e, t, r);
  return V(() => {
    var u, f;
    (f = (u = s.current) == null ? void 0 : u.querySelector("[role=menuitem]")) == null || f.focus();
  }, [s]), /* @__PURE__ */ n("div", { ref: s, role: "menu", style: { ...hn, left: h.x, top: h.y, padding: "4px 0", minWidth: 160 }, children: i.map((u, f) => {
    if ("separator" in u)
      return /* @__PURE__ */ n("div", { role: "separator", style: { height: 1, background: "var(--border, rgba(255,255,255,0.15))", margin: "2px 0" } }, `sep-${f}`);
    const c = u.icon, l = () => {
      r(), u.onSelect();
    };
    return /* @__PURE__ */ n(
      "div",
      {
        role: "menuitem",
        tabIndex: 0,
        onClick: (o) => {
          o.stopPropagation(), l();
        },
        onKeyDown: (o) => {
          (o.key === "Enter" || o.key === " ") && (o.preventDefault(), l());
        },
        onMouseEnter: (o) => {
          o.currentTarget.style.background = "rgba(255,255,255,0.1)";
        },
        onMouseLeave: (o) => {
          o.currentTarget.style.background = "transparent";
        },
        style: {
          padding: "6px 16px",
          fontSize: 12,
          cursor: "pointer",
          outline: "none",
          color: u.danger ? "var(--danger, #f38ba8)" : "var(--text, #e0e0e0)"
        },
        children: /* @__PURE__ */ a("span", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
          /* @__PURE__ */ n("span", { style: { width: 14, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, opacity: 0.85 }, children: c ? /* @__PURE__ */ n(c, { size: 13 }) : null }),
          u.label
        ] })
      },
      u.label
    );
  }) });
}
function ft({ x: e, y: t, title: i, children: r, action: s, onConfirm: h, onClose: u }) {
  const { ref: f, pos: c } = fn(e, t, u);
  return /* @__PURE__ */ a(
    "div",
    {
      ref: f,
      role: "alertdialog",
      "aria-label": i,
      style: { ...hn, left: c.x, top: c.y, padding: "12px 14px", width: 280 },
      children: [
        /* @__PURE__ */ n("div", { style: { fontSize: 13, fontWeight: 600, color: "var(--text, #e0e0e0)", lineHeight: 1.35 }, children: i }),
        r && /* @__PURE__ */ n("div", { style: { fontSize: 12, color: "var(--text-muted, #888)", marginTop: 6, lineHeight: 1.45 }, children: r }),
        /* @__PURE__ */ a("div", { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }, children: [
          /* @__PURE__ */ n(Ae, { onClick: u, children: "Cancel" }),
          /* @__PURE__ */ n(Ae, { danger: !0, onClick: () => {
            u(), h();
          }, children: s })
        ] })
      ]
    }
  );
}
const Jn = {
  Gr: "Gr = Grilling: a decision ticket, settled by an interview with you (HITL)",
  Pr: "Pr = Prototype: a decision ticket, settled by building something throwaway to react to",
  Rs: "Rs = Research: a decision ticket, settled by an agent reading primary sources",
  Tk: "Tk = Task: a decision-side ticket of plain work on the wayfinder map",
  Bd: "Bd = Build: a spec ticket that ships code (Deliver)",
  Is: "Is = Issue: the source issue, or a plain follow-up filed on the map"
}, Fe = {
  you: "HITL = human in the loop: open, unblocked, and it needs a person",
  afk: "Agent (AFK = away from keyboard): open, unblocked, and an agent can take it on its own",
  building: "In progress: an agent is building it",
  review: "In review: its pull request is open",
  blocked: "Blocked: waiting on a ticket that is still open",
  done: "Done: closed",
  fog: "Fog: in scope but not yet specified — listed in the map's Not yet specified section, not a ticket yet"
}, ut = {
  HITL: Fe.you,
  AFK: Fe.afk,
  Agent: Fe.afk,
  PR: "PR = pull request on GitHub",
  Fog: Fe.fog,
  Decide: "Decide: the wayfinder map — decision tickets that settle what to build",
  Deliver: "Deliver: the spec tickets — the work that ships it",
  Origin: "Origin: the issue the effort started from",
  "hand-over": "Hand-over: the spec tickets were cut from the decided wayfinder map",
  spec: "Spec tickets: the build tickets cut from the spec, labelled kipo:<effort number>",
  kipo: "kipo:<n>: the label that ties a ticket to effort #<n>",
  map: "Wayfinder map: the issue that lists the effort’s decision tickets and its fog"
}, Qn = (e) => [Jn[e.code], Fe[e.state]].filter(Boolean).join(`
`);
function Xn({ term: e, title: t, children: i }) {
  return /* @__PURE__ */ n(
    "abbr",
    {
      title: t ?? (e ? ut[e] : void 0),
      style: { textDecoration: "underline dotted", textDecorationColor: "color-mix(in srgb, currentColor 45%, transparent)", textUnderlineOffset: 2, cursor: "help" },
      children: i
    }
  );
}
const R = {
  done: { label: "done", color: "#3fae6a", text: "#7fd39a" },
  review: { label: "in review", color: "#a78bfa", text: "#a78bfa" },
  building: { label: "building", color: "#60a5fa", text: "#60a5fa" },
  you: { label: "HITL", color: "#f5b14c", text: "#f5b14c" },
  afk: { label: "agent", color: "#2dd4bf", text: "#2dd4bf" },
  blocked: { label: "blocked", color: "#c2615b", text: "#e08a85" },
  fog: { label: "fog", color: "transparent", text: "var(--muted)" }
};
function Ft({ tile: e, onClick: t, size: i = 34, open: r, status: s, bare: h, numberOnly: u, width: f }) {
  const c = R[e.state], l = e.state !== "blocked", o = e.state === "done", p = e.state === "blocked" && e.blockedBy.length ? `#${e.number} ${e.title}: waiting on ${e.blockedBy.map((O) => `#${O}`).join(", ")}` : `#${e.number} ${e.title}: ${c.label}`;
  return /* @__PURE__ */ a(
    "button",
    {
      type: "button",
      onClick: t,
      title: `${p}${s === "running" ? " · agent working" : s === "attention" ? " · needs you: a trust prompt or question" : s === "waiting" ? " · awaiting input" : ""}

${Qn(e)}`,
      "aria-current": r ? "true" : void 0,
      style: {
        position: "relative",
        width: f ?? i,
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
        background: o ? "rgba(63,174,106,.22)" : l ? c.color : "transparent",
        color: o ? "#7fd39a" : l ? "#14121c" : "var(--muted)",
        border: l ? "1px solid transparent" : `1.5px solid ${c.color}`
      },
      children: [
        u ? e.number : /* @__PURE__ */ a(ve, { children: [
          !h && /* @__PURE__ */ n("span", { style: { position: "absolute", top: 2, left: 4, fontSize: 8.5, fontWeight: 600, opacity: 0.85 }, children: e.number }),
          e.code
        ] }),
        s && // Inside the tile's top-right corner, in the tile's own text color so it
        // reads on every tile color: pulsing while the agent works or needs
        // you (trust prompt, question), steady when merely waiting.
        /* @__PURE__ */ n(
          "span",
          {
            className: s === "running" || s === "attention" ? "kipo-pulse" : void 0,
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
async function zt(e, t, i, r, s) {
  if (!pt(t, i, r)) throw new dn(r);
  await e.post("/api/chat?ws=1", { slot: r, message: s });
}
async function Vn(e, t, i, r, s, h, u) {
  if (!pt(t, i, r)) throw new dn(r);
  let f;
  try {
    f = await pn(e, t);
  } catch {
    f = void 0;
  }
  const c = await e.post("/api/chat/slots", {
    name: r,
    title: h,
    ...f ? { folder_id: f } : {},
    // The app's own agent for this session (the conductor); the default agent otherwise.
    ...u ? { agent: u } : {}
  }), l = (c == null ? void 0 : c.key) || r;
  return await zt(e, t, i, l, s), l;
}
const gn = "kipo.closedSessions.v1", Le = (e) => !!e && At().has(e);
function At() {
  try {
    return new Set(JSON.parse(localStorage.getItem(gn) || "[]"));
  } catch {
    return /* @__PURE__ */ new Set();
  }
}
function Yt(e) {
  const t = At();
  t.add(e);
  try {
    localStorage.setItem(gn, JSON.stringify([...t].slice(-500)));
  } catch {
  }
}
async function gt(e, t, i, r, s) {
  const h = At(), u = [];
  for (const f of r)
    if (!(!f || f === s || !pt(t, i, f))) {
      if (h.has(f)) {
        u.push(f);
        continue;
      }
      try {
        const c = await e.get(`/api/chat/slots/${encodeURIComponent(f)}?limit=1`);
        if (c != null && c.running) continue;
        await e.del(`/api/chat/slots/${encodeURIComponent(f)}`), Yt(f), u.push(f);
      } catch (c) {
        /404|not.?found/i.test(String((c == null ? void 0 : c.message) ?? c)) && (Yt(f), u.push(f));
      }
    }
  return u;
}
const Zn = [
  { id: "intake", label: "Intake", skill: "kipo-intake", matt: ["setup-matt-pocock-skills", "ask-matt", "triage", "improve-codebase-architecture"], what: "Set the repo up, triage the issue, pick a start" },
  { id: "shape", label: "Shape", skill: "kipo-shape", matt: ["wayfinder", "research", "prototype", "to-questionnaire"], any: ["handoff", "teach"], what: "Huge, foggy: chart the map, work its decision tickets" },
  { id: "grill", label: "Grill", skill: "kipo-grill", matt: ["grill-with-docs", "grill-me", "grilling", "domain-modeling"], any: ["wait-what"], what: "An idea: interview until it's sharp" },
  { id: "plan", label: "Plan", skill: "kipo-plan", matt: ["to-spec", "to-tickets", "codebase-design"], what: "Hand-over: spec, then tickets" },
  { id: "build", label: "Build", skill: "kipo-build", matt: ["implement", "implement-spec", "tdd", "diagnosing-bugs", "wizard"], what: "One ticket per session, test-first, open a PR" },
  { id: "review", label: "Review", skill: "kipo-review", matt: ["code-review", "pr"], what: "Review, then merge by Merge Danger" },
  { id: "done", label: "Done", skill: "kipo-done", matt: ["retro", "writing-for-agents"], what: "Retro the run, tidy the docs" }
], eo = (e) => e.state === "done" ? "done" : e.source ? "intake" : e.state === "review" ? "review" : e.type === "build" ? "build" : e.type === "grilling" ? "grill" : "shape", mn = "kipo.sentAnswers.v1", xt = 2 * 60 * 60 * 1e3, to = () => {
  try {
    const e = JSON.parse(localStorage.getItem(mn) || "{}"), t = Date.now();
    return new Map(Object.entries(e).filter((i) => typeof i[1] == "number" && t - i[1] < xt));
  } catch {
    return /* @__PURE__ */ new Map();
  }
}, ot = to(), Ot = () => {
  try {
    localStorage.setItem(mn, JSON.stringify(Object.fromEntries(ot)));
  } catch {
  }
}, no = (e, t) => {
  ot.set(`${e}:${t}`, Date.now()), Ot();
}, oo = (e, t) => {
  ot.delete(`${e}:${t}`) && Ot();
}, Et = (e, t) => {
  const i = ot.get(`${e}:${t}`);
  return i && Date.now() - i >= xt && (ot.delete(`${e}:${t}`), Ot()), !!i && Date.now() - i < xt;
};
function io(e) {
  const t = (o, p = 0) => o.you ? { color: R.you.color, active: !0 } : o.blocked ? { color: R.blocked.color, active: !0 } : o.building ? { color: R.building.color, active: !0 } : o.afk ? { color: R.afk.color, active: !0 } : o.review ? { color: R.review.color, active: !0 } : p ? { color: "var(--muted)", active: !0 } : o.done ? { color: R.done.color, active: !1 } : { color: null, active: !1 }, i = [
    { id: "intake", ...t(e.intake) },
    { id: "shape", ...t(e.shape, e.fog) },
    { id: "grill", ...t(e.grill) },
    {
      id: "plan",
      ...e.specCut ? { color: R.done.color, active: !1 } : e.handover ? { color: R.you.color, active: !0 } : { color: null, active: !1 }
    },
    { id: "build", ...t(e.build) },
    {
      id: "review",
      ...e.prs.open ? { color: R.review.color, active: !0 } : e.prs.merged ? { color: R.done.color, active: !1 } : { color: null, active: !1 }
    },
    {
      id: "done",
      ...e.landed ? e.retro ? { color: R.done.color, active: !1 } : { color: R.you.color, active: !0 } : { color: null, active: !1 }
    }
  ], r = { intake: "Intake", shape: "Shape", grill: "Grill", plan: "Plan", build: "Build", review: "Review", done: "Done" }, s = [...i].reverse().find((o) => o.active), h = s ? r[s.id] : e.total || e.prs.merged ? "Done" : "—", u = e.intake.you + e.shape.you + e.grill.you + e.build.you + (e.handover ? 1 : 0) + (e.landed && !e.retro ? 1 : 0), f = e.shape.building + e.grill.building + e.build.building + e.intake.building, c = e.shape.afk + e.grill.afk + e.build.afk + e.intake.afk, l = [
    e.doneTiles ? `${e.doneTiles}/${e.total} done` : "",
    u ? `${u} HITL` : "",
    f ? `${f} in agents` : "",
    c ? `${c} ready` : "",
    e.prs.open ? `${e.prs.open} PR${e.prs.open === 1 ? "" : "s"}` : "",
    e.fog ? `${e.fog} fog` : ""
  ].filter(Boolean);
  return { segs: i, front: h, bits: l.slice(0, 4).join(" · ") };
}
function ro({ glance: e }) {
  return /* @__PURE__ */ n("span", { style: { display: "flex", gap: 2, height: 5 }, "aria-hidden": !0, children: e.segs.map((t) => /* @__PURE__ */ n("span", { title: t.id, style: {
    flex: 1,
    borderRadius: 3,
    background: t.color ?? "transparent",
    border: t.color ? "1px solid transparent" : "1px solid var(--border)",
    opacity: t.color && !t.active ? 0.75 : 1
  } }, t.id)) });
}
const Xe = ["intake", "shape", "grill", "plan", "build", "review", "done"], so = { idea: "grill", small: "grill", huge: "shape", issue: "intake", bug: "build" }, lo = { idea: "an idea", small: "small", huge: "huge", issue: "an issue", bug: "a bug" }, Ut = {
  intake: "source issues",
  shape: "map tickets",
  grill: "questions",
  plan: "spec → tickets",
  build: "tickets",
  review: "PRs",
  done: "merged · retro"
}, tt = {
  intake: "Intake",
  shape: "Shape",
  grill: "Grill",
  plan: "Plan",
  build: "Build",
  review: "Review",
  done: "Done"
}, Je = (e, t) => ({ n: e, color: R[t].color });
function ao(e, t) {
  const i = [];
  return t > 0 && i.push(t === 1 ? "1 needs you now" : `${t} need you now`), e > 0 && i.push(e === 1 ? "1 question" : `${e} questions`), i.join(" · ") + (t > 0 ? "" : " waiting on you");
}
function co({ detail: e, statuses: t, activity: i, busy: r, selectedKey: s, embedded: h, compact: u, onOpenTile: f, onOpenConversation: c, onSelectConductor: l, onJumpQuestions: o, onHandover: p, onReview: d, onRetro: O, onClose: P }) {
  var We, Ne, Re, Be;
  const [z, I] = T(!1), E = (g, X) => ((g == null ? void 0 : g.decisions) ?? []).filter((J) => Ct(J) && !(X && Et(X, J.id))).length, D = (g) => {
    var X;
    return g ? E((X = e.sessionStates) == null ? void 0 : X[g], e.sessions[g]) : 0;
  }, N = E(((We = e.sessionStates) == null ? void 0 : We.conductor) ?? e.state, e.sessions.conductor), ee = (g) => ({ label: g === 1 ? "1 question" : `${g} questions`, color: R.you.color }), _ = e.frontier, k = (_ == null ? void 0 : _.tiles) ?? [], K = (Ne = _ == null ? void 0 : _.fogItems) != null && Ne.length ? _.fogItems : (_ == null ? void 0 : _.fogLeft) ?? [], S = !((Re = _ == null ? void 0 : _.fogItems) != null && Re.length) && !!((Be = _ == null ? void 0 : _.fogLeft) != null && Be.length), L = new Map(Xe.map((g) => [g, []]));
  for (const g of k) L.get(eo(g)).push(g);
  const ne = (g) => g.source ? "intake" : g.type === "build" ? "build" : g.type === "grilling" ? "grill" : "shape", ce = new Map(Xe.map((g) => [g, []]));
  for (const g of k) ce.get(ne(g)).push(g);
  const F = so[e.start] ?? "grill", ie = Xe.indexOf(F), te = ce.get("build"), fe = e.artifacts.find((g) => g.label === "Spec" || g.label.startsWith("Spec")), m = e.prs.filter((g) => g.state === "OPEN"), H = e.prs.filter((g) => g.state === "MERGED"), $ = k.filter((g) => g.state === "done").length, M = !!e.sessions.done, se = (g) => {
    var De;
    const X = g.state !== "done" ? D(g.sessionKey) : 0, J = t[g.number], Y = J === "attention" ? ((De = i == null ? void 0 : i[g.number]) == null ? void 0 : De.needs) ?? null : null, Ue = J === "running" || J === "attention", Ce = J === "attention" || X > 0 || g.state === "you";
    return {
      key: `t${g.number}`,
      number: g.number,
      title: g.title,
      tile: g,
      // What needs the human outranks the state: a recorded question, then a
      // trust prompt or an unrecorded ask straight from the session.
      chip: X ? ee(X) : Y === "approval" ? { label: "trust prompt", color: R.you.color } : Y === "input" ? { label: "asking", color: R.you.color } : { label: R[g.state].label, color: g.state === "done" ? R.done.text : R[g.state].color, solid: g.state === "you" || g.state === "afk" },
      // A pulsing dot shows for a busy session (blue) or a ticket that needs
      // you (amber), so an idle HITL ticket still draws the eye.
      pulse: Ue || Ce,
      attention: Ce,
      // Only a busy row carries its live line; idle ones stay one line tall.
      live: Ue ? i == null ? void 0 : i[g.number] : void 0,
      questions: X,
      selKeys: [`build-t${g.number}`, `shape-t${g.number}`, `review-t${g.number}`]
    };
  }, ae = (g) => {
    const X = (J) => g.filter((Y) => Y.state === J).length;
    return { done: X("done"), you: X("you"), afk: X("afk"), building: X("building"), review: X("review"), blocked: X("blocked") };
  }, ue = (g) => {
    const X = ["you", "building", "afk", "review", "blocked", "done"];
    return [...g].sort((J, Y) => X.indexOf(J.state) - X.indexOf(Y.state) || J.number - Y.number);
  }, q = {
    intake: "The intake conversation",
    shape: "Charting the map",
    grill: "The grill interview",
    plan: "Writing the spec",
    "build-spec": "Building every ready ticket",
    review: "Reviewing the PRs",
    done: "The retro"
  }, ke = (g) => {
    const X = e.sessions[g];
    if (!X || Le(X)) return [];
    const J = D(g);
    return [{
      key: `conv-${g}`,
      title: q[g] ?? "Its conversation",
      chip: J ? ee(J) : { label: "conversation", color: "var(--accent)" },
      onOpen: () => c(g),
      questions: J,
      selKeys: [g]
    }];
  }, be = Xe.map((g) => {
    const X = ce.get(g), J = ke(g === "build" ? "build-spec" : g);
    if (g === "plan") {
      if (te.length || fe)
        return { id: g, state: "full", count: /* @__PURE__ */ a(ve, { children: [
          /* @__PURE__ */ n("b", { style: Se, children: "1 spec" }),
          " → ",
          te.length || "?",
          " tickets"
        ] }), segments: [{ n: 1, color: R.done.color }], rows: J };
      if (_ != null && _.handover)
        return {
          id: g,
          state: "live",
          count: /* @__PURE__ */ n("b", { style: { color: R.you.color }, children: "at the handover" }),
          segments: [{ n: 1, color: R.you.color }],
          rows: J,
          // Once the conversation exists, its row above is the way back in.
          action: J.length ? void 0 : { label: "Write the spec", onClick: p }
        };
      const de = k.filter((Te) => Te.lane === "decide" && Te.state !== "done").length;
      return { id: g, state: "queued", count: "", ghost: `/to-spec then /to-tickets, in the grill's conversation · waits on ${de || "the"} decision${de === 1 ? "" : "s"}${K.length ? ` and ${K.length} fog` : ""}`, segments: [], rows: J };
    }
    if (g === "review")
      return !m.length && !H.length && !J.length ? { id: g, state: "queued", count: "", ghost: "each PR reviewed, clean ones merged by Merge Danger", segments: [], rows: [] } : {
        id: g,
        state: m.length ? "live" : "full",
        count: /* @__PURE__ */ a(ve, { children: [
          /* @__PURE__ */ a("b", { style: Se, children: [
            H.length,
            " merged"
          ] }),
          m.length ? /* @__PURE__ */ a(ve, { children: [
            " · ",
            m.length,
            " waiting"
          ] }) : null
        ] }),
        segments: [{ n: H.length, color: R.done.color }, { n: m.length, color: R.review.color }],
        // A PR's row opens its ticket's review conversation; the PR itself is
        // linked from the right panel's ticket tab. GitHub only when KiPo
        // can't tell which ticket the PR belongs to.
        rows: [...J, ...m.map((de) => {
          const Te = de.tickets[0];
          return {
            key: `pr${de.number}`,
            number: de.number,
            title: de.title,
            chip: { label: "open", color: R.review.color },
            ...Te != null ? { onOpen: () => c(`review-t${Te}`), selKeys: [`review-t${Te}`] } : { url: de.url }
          };
        })],
        action: m.length && !J.length ? { label: "Review the PRs", onClick: d } : void 0
      };
    if (g === "done") {
      const de = !!(_ != null && _.landed), Te = de && M && e.kind !== "map";
      return {
        id: g,
        state: $ ? de ? "live" : "full" : "queued",
        count: $ ? /* @__PURE__ */ a(ve, { children: [
          /* @__PURE__ */ a("b", { style: Se, children: [
            $,
            " of ",
            k.length
          ] }),
          " · ",
          M ? "retro ran" : "retro not yet"
        ] }) : "",
        ghost: $ ? void 0 : "closes when the retro runs",
        segments: [{ n: $, color: R.done.color }, { n: Math.max(0, k.length - $), color: "transparent" }],
        // Every done ticket is listed here (its home station only counts it).
        rows: [...J, ...k.filter((je) => je.state === "done").sort((je, it) => je.number - it.number).map(se)],
        action: de && !M ? { label: "Run /retro", onClick: O } : Te ? z ? { label: "Close the effort and its issue?", onClick: () => {
          I(!1), P();
        }, confirm: () => I(!1) } : { label: "Close effort", onClick: () => I(!0) } : void 0
      };
    }
    if (!X.length && !(g === "shape" && K.length) && !J.length)
      return Xe.indexOf(g) < ie ? { id: g, state: "skipped", count: `entered at ${tt[F]}`, segments: [], rows: [] } : g === "build" ? { id: g, state: "queued", count: "", ghost: "cut from the spec · done, in agents, ready, blocked", segments: [], rows: [] } : { id: g, state: "skipped", count: "nothing here", segments: [], rows: [] };
    const Y = ae(X), Ue = Y.you + Y.afk + Y.building + Y.review + Y.blocked > 0 || !X.length && J.length > 0, Ce = [];
    g === "grill" ? (Y.done && Ce.push(`${Y.done} answered`), Y.you && Ce.push(`${Y.you} waiting`)) : (Y.done && Ce.push(`${Y.done} done`), Y.you && Ce.push(`${Y.you} HITL`)), Y.building && Ce.push(`${Y.building} in agents`), Y.afk && Ce.push(`${Y.afk} ready`), Y.review && Ce.push(`${Y.review} in review`), Y.blocked && Ce.push(`${Y.blocked} blocked`);
    const De = [Je(Y.done, "done"), Je(Y.building, "building"), Je(Y.review, "review"), Je(Y.you, "you"), Je(Y.afk, "afk"), Je(Y.blocked, "blocked")];
    g === "shape" && K.length && De.push({ n: K.length, color: "transparent", dashed: !0 });
    const Qe = [...J, ...ue(X.filter((de) => de.state !== "done")).map(se)];
    return g === "shape" && K.forEach((de, Te) => Qe.push({
      key: `fog${Te}`,
      title: po(de),
      chip: S ? { label: "left unspecified", color: R.you.color } : { label: "fog", color: "var(--muted)" }
    })), {
      id: g,
      state: Ue ? "live" : "full",
      count: /* @__PURE__ */ a(ve, { children: [
        Ce.map((de, Te) => Te === 0 ? /* @__PURE__ */ n("b", { style: Se, children: de }, de) : /* @__PURE__ */ a("span", { children: [
          " · ",
          de
        ] }, de)),
        g === "shape" && K.length ? /* @__PURE__ */ a("span", { children: [
          " · ",
          K.length,
          " fog"
        ] }) : null
      ] }),
      segments: De,
      rows: Qe
    };
  }), Oe = (g) => g.state === "live", Ie = be.reduce((g, X, J) => Oe(X) ? J : g, -1), x = Ie >= 0 ? be[Ie] : null, B = ae(k), pe = k.length, he = [
    { n: B.building, label: "in agents", color: R.building.color },
    { n: B.review, label: "in review", color: R.review.color },
    { n: B.you, label: "HITL", color: R.you.color },
    { n: B.afk, label: "ready", color: R.afk.color },
    { n: B.blocked, label: "blocked", color: R.blocked.color },
    { n: K.length, label: "fog", color: "var(--muted)" }
  ].filter((g) => g.n > 0), [v, Q] = T(() => new Set(x ? [x.id] : [])), we = (g) => Q((X) => {
    const J = new Set(X);
    return J.has(g) ? J.delete(g) : J.add(g), J;
  }), ye = N + be.reduce((g, X) => g + X.rows.reduce((J, Y) => J + (Y.questions ?? 0), 0), 0), me = Object.values(i ?? {}).filter((g) => g && (g.needs === "approval" || g.needs === "input")).length, Ee = k.filter((g) => g.state === "you" && t[g.number] !== "attention" && !D(g.sessionKey)).length, Pe = s === "conductor", Ye = !!e.sessions.conductor && !Le(e.sessions.conductor), He = u ? 10 : 16;
  return /* @__PURE__ */ a("div", { style: { display: "flex", flexDirection: "column", minHeight: 0, ...h ? {} : { height: "100%" } }, children: [
    /* @__PURE__ */ a("div", { style: { padding: `10px ${He}px 9px`, borderBottom: "1px solid var(--border)" }, children: [
      /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "baseline", gap: 8 }, children: [
        /* @__PURE__ */ a("span", { style: { ...G, fontSize: y.tiny, flex: 1 }, children: [
          "entered at ",
          tt[F],
          " (",
          lo[e.start] ?? e.start,
          ")"
        ] }),
        !h && /* @__PURE__ */ n("a", { href: e.url, target: "_blank", rel: "noreferrer", style: { color: "var(--accent)", fontSize: y.tiny, whiteSpace: "nowrap" }, children: "Open on GitHub" })
      ] }),
      /* @__PURE__ */ n("div", { style: { fontSize: y.small, marginTop: 5, display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "2px 10px" }, children: pe > 0 ? /* @__PURE__ */ a(ve, { children: [
        /* @__PURE__ */ a("span", { style: { whiteSpace: "nowrap" }, children: [
          /* @__PURE__ */ a("b", { style: { color: R.done.text }, children: [
            B.done,
            " of ",
            pe
          ] }),
          " ",
          /* @__PURE__ */ n("span", { style: G, children: "done" })
        ] }),
        he.map((g) => /* @__PURE__ */ a("span", { style: { whiteSpace: "nowrap" }, children: [
          /* @__PURE__ */ n("b", { style: { color: g.color }, children: g.n }),
          " ",
          /* @__PURE__ */ n("span", { style: G, children: g.label })
        ] }, g.label))
      ] }) : /* @__PURE__ */ n("span", { style: G, children: K.length ? `${K.length} in the fog, nothing cut yet` : "nothing cut yet" }) }),
      (ye > 0 || me > 0 || Ee > 0) && // The pill only shows when something is waiting on the human, so it
      // pulses the moment it appears — the same amber attention cue the
      // session cards use, for questions, trust prompts/asks, and HITL.
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          onClick: o,
          className: "kipo-pulse",
          title: me > 0 ? "A session is stopped on a trust prompt or an ask: open it to allow or answer" : Ee > 0 ? "A ticket is in HITL, waiting on you: open it to act" : "Jump to the next conversation with open questions; answer them on the right",
          style: {
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            marginTop: 6,
            padding: "2px 9px",
            borderRadius: 99,
            background: R.you.color,
            color: "#14121c",
            fontSize: y.tiny,
            fontWeight: 700,
            cursor: "pointer",
            border: 0
          },
          children: [
            ao(ye, me + Ee),
            " →"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ a("div", { style: h ? void 0 : { flex: 1, minHeight: 0, overflowY: "auto" }, children: [
      /* @__PURE__ */ n("div", { style: { padding: `9px ${He}px`, borderBottom: "1px solid var(--border)" }, children: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          onClick: l,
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
            fontSize: y.small,
            fontWeight: 700,
            border: "1px solid var(--accent)",
            background: Pe ? "var(--accent)" : "color-mix(in srgb, var(--accent) 12%, transparent)",
            color: Pe ? "var(--accent-fg, #fff)" : "var(--accent)"
          },
          children: [
            /* @__PURE__ */ n(on, { size: 14, "aria-hidden": !0, style: { flexShrink: 0 } }),
            /* @__PURE__ */ n("span", { style: { flex: 1 }, children: "Conductor" }),
            N > 0 ? /* @__PURE__ */ n("span", { className: "kipo-pulse", style: {
              fontSize: 9.5,
              fontWeight: 700,
              letterSpacing: ".03em",
              textTransform: "uppercase",
              padding: "1px 6px",
              borderRadius: 99,
              whiteSpace: "nowrap",
              border: `1px solid ${Pe ? "var(--accent-fg, #fff)" : R.you.color}`,
              color: Pe ? "var(--accent-fg, #fff)" : R.you.color
            }, children: N === 1 ? "1 question" : `${N} questions` }) : /* @__PURE__ */ n("span", { style: { fontSize: y.tiny, fontWeight: 400, opacity: 0.75 }, children: Ye ? "conversation" : "not started" })
          ]
        }
      ) }),
      be.map((g) => /* @__PURE__ */ n(
        uo,
        {
          s: g,
          busy: r,
          open: v.has(g.id),
          selectedKey: s,
          compact: u,
          onToggle: () => we(g.id),
          onOpenTile: f
        },
        g.id
      )),
      /* @__PURE__ */ a("div", { style: { display: "flex", gap: 12, alignItems: "center", padding: `9px ${He}px`, fontSize: y.tiny, color: "var(--muted)", flexWrap: "wrap" }, children: [
        /* @__PURE__ */ n(Ve, { color: R.done.color, label: "done" }),
        /* @__PURE__ */ n(Ve, { color: R.building.color, label: "in agents" }),
        /* @__PURE__ */ n(Ve, { color: R.you.color, label: "HITL" }),
        /* @__PURE__ */ n(Ve, { color: R.afk.color, label: "ready" }),
        /* @__PURE__ */ n(Ve, { color: R.blocked.color, label: "blocked" })
      ] })
    ] })
  ] });
}
function Ve({ color: e, label: t }) {
  return /* @__PURE__ */ a("span", { children: [
    /* @__PURE__ */ n("span", { style: { display: "inline-block", width: 9, height: 9, borderRadius: 3, background: e, marginRight: 4, verticalAlign: -1 } }),
    t
  ] });
}
function uo({ s: e, open: t, busy: i, selectedKey: r, compact: s, onToggle: h, onOpenTile: u }) {
  const f = e.state === "skipped" || e.state === "queued", c = e.rows.length > 0 || !!e.action, l = Zn.find((d) => d.id === e.id), o = e.segments.reduce((d, O) => d + O.n, 0), p = e.rows.reduce((d, O) => d + (O.questions ?? 0), 0);
  return /* @__PURE__ */ a("div", { style: {
    borderBottom: "1px solid var(--border)",
    background: t ? "var(--bg-elevated)" : void 0,
    borderLeft: t ? `2px solid ${R.you.color}` : "2px solid transparent"
  }, children: [
    /* @__PURE__ */ a(
      "button",
      {
        type: "button",
        onClick: c ? h : void 0,
        "aria-expanded": c ? t : void 0,
        title: l ? `${tt[e.id]} · ${l.skill}
${l.what}` : void 0,
        style: {
          display: "block",
          width: "100%",
          textAlign: "left",
          padding: s ? "8px 10px 9px 6px" : "8px 16px 9px 10px",
          background: "transparent",
          color: "var(--text)",
          cursor: c ? "pointer" : "default",
          opacity: f ? 0.55 : 1
        },
        children: [
          /* @__PURE__ */ a("span", { style: { display: "flex", alignItems: "baseline", gap: 8 }, children: [
            /* @__PURE__ */ n(vt, { size: 12, "aria-hidden": !0, style: {
              flexShrink: 0,
              alignSelf: "center",
              color: "var(--muted)",
              transform: t ? "rotate(90deg)" : void 0,
              transition: "transform .12s",
              visibility: c ? "visible" : "hidden"
            } }),
            /* @__PURE__ */ n(
              "span",
              {
                style: { width: s ? 48 : 56, flexShrink: 0, fontSize: y.small, fontWeight: 700, color: f ? "var(--muted)" : "var(--text-strong, var(--text))" },
                title: s ? Ut[e.id] : void 0,
                children: tt[e.id]
              }
            ),
            !s && /* @__PURE__ */ n("span", { style: { width: 92, flexShrink: 0, fontSize: 10, color: "var(--muted)" }, children: Ut[e.id] }),
            /* @__PURE__ */ a("span", { style: { flex: 1, textAlign: "right", fontSize: y.small, minWidth: 0 }, children: [
              !t && p > 0 && /* @__PURE__ */ n("span", { className: "kipo-pulse", style: {
                fontSize: 9.5,
                fontWeight: 700,
                letterSpacing: ".03em",
                textTransform: "uppercase",
                padding: "1px 6px",
                borderRadius: 99,
                border: `1px solid ${R.you.color}`,
                color: R.you.color,
                whiteSpace: "nowrap",
                marginRight: 6
              }, children: p === 1 ? "1 question" : `${p} questions` }),
              !t && !p && e.rows.some((d) => d.attention) && /* @__PURE__ */ n(
                "span",
                {
                  className: "kipo-pulse",
                  title: "A session in here needs you: a trust prompt, an ask, or HITL",
                  style: { display: "inline-block", width: 7, height: 7, borderRadius: 999, background: R.you.color, marginRight: 6 }
                }
              ),
              e.count
            ] })
          ] }),
          o > 0 && /* @__PURE__ */ n("span", { style: { display: "flex", gap: 1, height: 6, borderRadius: 4, overflow: "hidden", marginTop: 6, background: "var(--bg)" }, children: e.segments.filter((d) => d.n > 0).map((d, O) => /* @__PURE__ */ n("span", { style: { flex: d.n, background: d.color, ...d.dashed ? { border: "1px dashed var(--muted)", borderRadius: 3 } : {} } }, O)) }),
          e.ghost && /* @__PURE__ */ n("span", { style: { display: "block", fontSize: y.tiny, color: "var(--muted)", marginTop: 3, lineHeight: 1.4 }, children: e.ghost })
        ]
      }
    ),
    t && c && /* @__PURE__ */ a("div", { style: { margin: s ? "0 10px 10px 8px" : "0 16px 10px 14px", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden", background: "var(--bg)" }, children: [
      e.action && /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderBottom: e.rows.length ? "1px solid var(--border)" : void 0 }, children: [
        /* @__PURE__ */ n("span", { style: { ...G, fontSize: y.tiny, flex: 1 }, children: e.action.confirm ? "" : `${tt[e.id]}'s next step` }),
        /* @__PURE__ */ n(jt, { primary: !0, disabled: i, onClick: e.action.onClick, children: e.action.label }),
        e.action.confirm && /* @__PURE__ */ n(jt, { disabled: i, onClick: e.action.confirm, children: "Cancel" })
      ] }),
      e.rows.map((d) => {
        var I;
        const O = () => {
          d.onOpen ? d.onOpen() : d.tile ? u(d.tile) : d.url && window.open(d.url, "_blank", "noreferrer");
        }, P = !!d.onOpen || !!d.tile || !!d.url, z = !!r && !!((I = d.selKeys) != null && I.includes(r));
        return /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            onClick: P ? O : void 0,
            disabled: !P,
            title: d.tile ? `#${d.number} ${d.title}
${Fe[d.tile.state]}
Click to open its session` : d.onOpen ? `${d.title}
Click to open this conversation` : d.title,
            style: {
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "6px 10px",
              borderTop: "1px solid var(--border)",
              color: "var(--text)",
              fontSize: y.small,
              background: z ? "var(--bg-elevated)" : "transparent",
              boxShadow: z ? "inset 2px 0 0 var(--accent)" : void 0,
              cursor: P ? "pointer" : "default"
            },
            onMouseEnter: (E) => {
              P && !z && (E.currentTarget.style.background = "var(--bg-hover, var(--bg-elevated))");
            },
            onMouseLeave: (E) => {
              E.currentTarget.style.background = z ? "var(--bg-elevated)" : "transparent";
            },
            children: [
              /* @__PURE__ */ a("span", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
                /* @__PURE__ */ n("span", { style: { ...G, fontSize: y.tiny, width: 42, flexShrink: 0, fontVariantNumeric: "tabular-nums", display: "inline-flex", alignItems: "center" }, children: d.number != null ? `#${d.number}` : d.onOpen ? /* @__PURE__ */ n(on, { size: 11, "aria-hidden": !0 }) : "☁" }),
                /* @__PURE__ */ n("span", { style: { flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: d.title }),
                d.pulse && /* @__PURE__ */ n("span", { className: "kipo-pulse", style: {
                  width: 6,
                  height: 6,
                  borderRadius: 9,
                  background: d.attention ? R.you.color : R.building.color,
                  flexShrink: 0
                } }),
                /* @__PURE__ */ n(
                  "span",
                  {
                    className: d.attention ? "kipo-pulse" : void 0,
                    style: {
                      fontSize: 9.5,
                      fontWeight: 700,
                      letterSpacing: ".03em",
                      textTransform: "uppercase",
                      padding: "1px 6px",
                      borderRadius: 99,
                      flexShrink: 0,
                      whiteSpace: "nowrap",
                      color: d.chip.solid ? "#14121c" : d.chip.color,
                      background: d.chip.solid ? d.chip.color : "transparent",
                      border: d.chip.solid ? "1px solid transparent" : `1px solid ${d.chip.color}`
                    },
                    children: d.chip.label
                  }
                )
              ] }),
              d.live && /* @__PURE__ */ a(
                "span",
                {
                  title: d.live.line ?? void 0,
                  style: {
                    display: "block",
                    marginTop: 3,
                    paddingLeft: 50,
                    fontSize: y.tiny,
                    color: "var(--muted)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis"
                  },
                  children: [
                    /* @__PURE__ */ n("span", { style: { color: R.building.color }, children: ho(d.live.at) }),
                    d.live.line ? /* @__PURE__ */ a(ve, { children: [
                      " · ",
                      d.live.line
                    ] }) : null
                  ]
                }
              )
            ]
          },
          d.key
        );
      })
    ] })
  ] });
}
const po = (e) => e.replace(/\*\*|__|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
function ho(e) {
  const t = e ? Date.parse(e) : NaN;
  if (Number.isNaN(t)) return "running";
  const i = Math.round((Date.now() - t) / 6e4);
  return i < 1 ? "just now" : i < 60 ? `${i}m` : `${Math.round(i / 60)}h`;
}
const bn = "kipo.rail.repoOpen", fo = () => {
  try {
    return JSON.parse(localStorage.getItem(bn) || "{}");
  } catch {
    return {};
  }
};
function Jt() {
  return /* @__PURE__ */ n(
    "span",
    {
      className: "kipo-pulse",
      title: `${ut.HITL}: a session in here is stopped on a trust prompt or question`,
      style: { width: 7, height: 7, borderRadius: 999, background: "#f5b14c", flexShrink: 0 }
    }
  );
}
function go({ stage: e }) {
  return /* @__PURE__ */ n("span", { style: {
    flexShrink: 0,
    fontSize: 10,
    lineHeight: "15px",
    padding: "0 6px",
    borderRadius: 999,
    border: "1px solid var(--accent)",
    color: "var(--accent)",
    whiteSpace: "nowrap"
  }, children: Ln[e] });
}
function mo({ width: e, items: t, repos: i, error: r, notice: s, selected: h, attention: u, spineSlot: f, onNew: c, onAddRepo: l, onRemoveRepo: o, onRestore: p, onSelect: d, onHide: O, onRemove: P, onCollapse: z }) {
  const [I, E] = T(""), [D, N] = T(null), [ee, _] = T(!0);
  V(() => {
    _(!0);
  }, [h]);
  const [k, K] = T(null), S = Me(() => K(null), []), [L, ne] = T(null), [ce, F] = T(fo);
  V(() => {
    localStorage.setItem(bn, JSON.stringify(ce));
  }, [ce]);
  const ie = (m) => ce[m] !== !1, te = I.trim().toLowerCase(), fe = lt(() => {
    const m = /* @__PURE__ */ new Map();
    for (const $ of t ?? []) {
      const M = m.get($.repo) ?? [];
      M.push($), m.set($.repo, M);
    }
    const H = (i ?? []).map(($) => $.slug);
    for (const $ of m.keys()) H.includes($) || H.push($);
    return H.map(($) => {
      const M = (i ?? []).find((q) => q.slug === $) ?? { slug: $, path: "", hidden: [] }, se = m.get($) ?? [], ae = !te || $.toLowerCase().includes(te), ue = ae ? se : se.filter((q) => q.title.toLowerCase().includes(te));
      return { meta: M, rows: ue, show: !te || ae || ue.length > 0 };
    }).filter(($) => $.show);
  }, [t, i, te]);
  return /* @__PURE__ */ a(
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
        /* @__PURE__ */ a("div", { style: { padding: "12px 12px 8px", display: "flex", flexDirection: "column", gap: 8 }, children: [
          /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }, children: [
            /* @__PURE__ */ n(Ae, { primary: !0, onClick: c, children: /* @__PURE__ */ a("span", { style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
              /* @__PURE__ */ n(Tn, { size: 14 }),
              "New effort"
            ] }) }),
            /* @__PURE__ */ n("span", { title: "Add a repo: it joins this sidebar with all its maps and efforts under it", children: /* @__PURE__ */ n(Ae, { onClick: l, children: /* @__PURE__ */ a("span", { style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
              /* @__PURE__ */ n(zn, { size: 14 }),
              "Add repo"
            ] }) }) })
          ] }),
          /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "center", gap: 4 }, children: [
            /* @__PURE__ */ n(
              "input",
              {
                value: I,
                onChange: (m) => E(m.target.value),
                placeholder: "Filter efforts",
                "aria-label": "Filter efforts",
                style: { ...at, fontSize: y.small, padding: "4px 8px", flex: 1, minWidth: 0 }
              }
            ),
            /* @__PURE__ */ n(
              "button",
              {
                type: "button",
                onClick: z,
                title: "Fold the effort list away",
                "aria-label": "Fold the effort list away",
                style: { background: "transparent", color: "var(--muted)", cursor: "pointer", padding: "2px 6px", borderRadius: 4, fontSize: 14, flexShrink: 0 },
                children: "«"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ a("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", padding: "0 6px 8px" }, children: [
          r && /* @__PURE__ */ n("div", { style: { color: "var(--danger-text)", fontSize: y.small, padding: "4px 6px" }, children: r }),
          !r && s && /* @__PURE__ */ n("div", { style: { color: "#f5b14c", fontSize: y.tiny, padding: "4px 6px", lineHeight: 1.4 }, children: s }),
          t === null && !r && /* @__PURE__ */ n("div", { style: { ...G, fontSize: y.small, padding: "4px 6px" }, children: "Loading…" }),
          t !== null && !fe.length && /* @__PURE__ */ n("div", { style: { ...G, fontSize: y.small, padding: "4px 6px" }, children: te ? "Nothing matches." : "No repos yet. Add one; its maps and efforts show up under it." }),
          fe.map((m) => {
            const H = ie(m.meta.slug) || !!te, $ = m.meta.slug.split("/").pop() ?? m.meta.slug;
            return /* @__PURE__ */ a("div", { style: { marginTop: 4 }, children: [
              /* @__PURE__ */ a(
                "div",
                {
                  onContextMenu: (M) => {
                    M.preventDefault(), ne({ slug: m.meta.slug, x: M.clientX, y: M.clientY, confirm: !1 });
                  },
                  onPointerEnter: () => N(`repo:${m.meta.slug}`),
                  onPointerLeave: () => N((M) => M === `repo:${m.meta.slug}` ? null : M),
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    borderRadius: 6,
                    padding: "3px 4px",
                    background: D === `repo:${m.meta.slug}` ? "var(--bg-hover, rgba(255,255,255,0.05))" : "transparent"
                  },
                  children: [
                    /* @__PURE__ */ a(
                      "button",
                      {
                        type: "button",
                        onClick: () => F((M) => ({ ...M, [m.meta.slug]: !H })),
                        "aria-expanded": H,
                        title: m.meta.path || m.meta.slug,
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
                          /* @__PURE__ */ n(vt, { size: 11, "aria-hidden": !0, style: {
                            flexShrink: 0,
                            color: "var(--muted)",
                            transition: "transform .12s",
                            transform: H ? "rotate(90deg)" : void 0
                          } }),
                          /* @__PURE__ */ n(nn, { size: 13, "aria-hidden": !0, style: { flexShrink: 0, color: "var(--muted)" } }),
                          /* @__PURE__ */ n("span", { style: { fontSize: y.small, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }, children: $ }),
                          !H && (u ?? 0) > 0 && (h == null ? void 0 : h.startsWith(`${m.meta.slug}#`)) && /* @__PURE__ */ n(Jt, {}),
                          /* @__PURE__ */ n("span", { style: { ...G, fontSize: y.tiny, flexShrink: 0 }, children: m.rows.length || (H ? "" : "0") })
                        ]
                      }
                    ),
                    (D === `repo:${m.meta.slug}` || (L == null ? void 0 : L.slug) === m.meta.slug) && /* @__PURE__ */ n(
                      "button",
                      {
                        type: "button",
                        "aria-label": `More for ${m.meta.slug}`,
                        "aria-haspopup": "menu",
                        title: "More",
                        onClick: (M) => {
                          M.stopPropagation();
                          const se = M.currentTarget.getBoundingClientRect();
                          ne({ slug: m.meta.slug, x: se.left, y: se.bottom + 2, confirm: !1 });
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
                        children: /* @__PURE__ */ n(Pt, { size: 13 })
                      }
                    )
                  ]
                }
              ),
              H && !m.rows.length && /* @__PURE__ */ n("div", { style: { ...G, fontSize: y.tiny, padding: "2px 6px 4px 24px" }, children: "No maps or efforts yet." }),
              H && m.rows.length > 0 && /* @__PURE__ */ n("div", { style: { marginTop: 2, display: "flex", flexDirection: "column", gap: 6 }, children: m.rows.map((M) => {
                const se = `${M.repo}#${M.number}`, ae = se === h, ue = ae && !!f && ee;
                return /* @__PURE__ */ a(
                  "div",
                  {
                    style: {
                      position: "relative",
                      borderRadius: 8,
                      overflow: "hidden",
                      background: "var(--bg)",
                      // The open map glows; the rest sit as quiet cards.
                      border: `1px solid ${ae ? "var(--accent)" : "var(--border)"}`,
                      boxShadow: ae ? "0 0 12px color-mix(in srgb, var(--accent) 35%, transparent)" : void 0
                    },
                    onContextMenu: (q) => {
                      q.preventDefault(), K({ key: se, item: M, x: q.clientX, y: q.clientY, confirm: !1 });
                    },
                    onPointerEnter: () => N(se),
                    onPointerLeave: () => N((q) => q === se ? null : q),
                    children: [
                      /* @__PURE__ */ a(
                        "button",
                        {
                          type: "button",
                          onClick: () => {
                            ae ? _((q) => !q) : d(M);
                          },
                          "aria-current": ae ? "page" : void 0,
                          "aria-expanded": ae && f ? ee : void 0,
                          title: ae ? ee ? "Fold this effort's stations away" : "Show this effort's stations" : void 0,
                          style: {
                            display: "block",
                            width: "100%",
                            textAlign: "left",
                            padding: "6px 8px",
                            cursor: "pointer",
                            background: ae ? "var(--bg-elevated)" : "transparent",
                            color: "var(--text)"
                          },
                          children: [
                            /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "center", gap: 4 }, children: [
                              /* @__PURE__ */ n(vt, { size: 11, "aria-hidden": !0, style: {
                                flexShrink: 0,
                                color: "var(--muted)",
                                transition: "transform .12s",
                                transform: ue ? "rotate(90deg)" : void 0
                              } }),
                              /* @__PURE__ */ a("span", { style: { ...ae ? Se : {}, flex: 1, minWidth: 0, fontSize: y.body, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: [
                                /* @__PURE__ */ a("span", { style: { ...G, fontWeight: 600, fontVariantNumeric: "tabular-nums" }, children: [
                                  "#",
                                  M.number
                                ] }),
                                " ",
                                M.title
                              ] }),
                              ae && !ue && (u ?? 0) > 0 && /* @__PURE__ */ n(Jt, {})
                            ] }),
                            (() => {
                              var ke;
                              if (ue)
                                return /* @__PURE__ */ a("div", { style: { ...G, fontSize: y.tiny, marginTop: 4, display: "flex", alignItems: "center", gap: 6 }, children: [
                                  /* @__PURE__ */ n(kt, { kind: M.kind, map: M.mapIssue }),
                                  /* @__PURE__ */ n("span", { style: { flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: M.repo.split("/").pop() }),
                                  /* @__PURE__ */ n("span", { style: { flexShrink: 0 }, children: _t(M.updatedAt) })
                                ] });
                              const q = (ke = M.frontier) != null && ke.stations ? io(M.frontier.stations) : null;
                              return /* @__PURE__ */ a(ve, { children: [
                                q && /* @__PURE__ */ n("div", { style: { marginTop: 6 }, children: /* @__PURE__ */ n(ro, { glance: q }) }),
                                /* @__PURE__ */ a("div", { style: { ...G, fontSize: y.tiny, marginTop: 4, display: "flex", alignItems: "center", gap: 6 }, children: [
                                  /* @__PURE__ */ n(kt, { kind: M.kind, map: M.mapIssue }),
                                  !q && /* @__PURE__ */ n(go, { stage: M.stage ?? Nn(M.column) }),
                                  /* @__PURE__ */ n(
                                    "span",
                                    {
                                      title: q ? `${q.bits || q.front}

${ut.HITL}
${ut.Agent}` : void 0,
                                      style: { flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
                                      children: q ? q.bits || q.front : M.repo.split("/").pop()
                                    }
                                  ),
                                  /* @__PURE__ */ n("span", { style: { flexShrink: 0 }, children: _t(M.updatedAt) })
                                ] })
                              ] });
                            })()
                          ]
                        }
                      ),
                      (D === se || ae || (k == null ? void 0 : k.key) === se) && /* @__PURE__ */ n(
                        "button",
                        {
                          type: "button",
                          "aria-label": `More for ${M.title}`,
                          "aria-haspopup": "menu",
                          title: "More",
                          onClick: (q) => {
                            q.stopPropagation();
                            const ke = q.currentTarget.getBoundingClientRect();
                            K({ key: se, item: M, x: ke.left, y: ke.bottom + 2, confirm: !1 });
                          },
                          onMouseEnter: (q) => {
                            q.currentTarget.style.background = "rgba(255,255,255,0.1)";
                          },
                          onMouseLeave: (q) => {
                            q.currentTarget.style.background = "transparent";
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
                          children: /* @__PURE__ */ n(Pt, { size: 14 })
                        }
                      ),
                      ue && /* @__PURE__ */ n("div", { ref: f, style: { borderTop: "1px solid var(--border)" } })
                    ]
                  },
                  se
                );
              }) }),
              H && m.meta.hidden.length > 0 && /* @__PURE__ */ a(
                "button",
                {
                  type: "button",
                  onClick: () => p(m.meta.slug, m.meta.hidden),
                  title: `Removed from the sidebar: #${m.meta.hidden.join(", #")}. Click to restore them.`,
                  style: {
                    ...G,
                    fontSize: y.tiny,
                    background: "transparent",
                    cursor: "pointer",
                    padding: "3px 6px 2px 24px",
                    textAlign: "left"
                  },
                  children: [
                    m.meta.hidden.length,
                    " removed · restore"
                  ]
                }
              )
            ] }, m.meta.slug);
          })
        ] }),
        k && !k.confirm && /* @__PURE__ */ n(Kt, { x: k.x, y: k.y, onClose: S, items: [
          { label: "Open on GitHub", icon: Nt, onSelect: () => window.open(k.item.url, "_blank", "noreferrer") },
          { separator: !0 },
          { label: "Remove from sidebar…", icon: An, danger: !0, onSelect: () => K({ ...k, confirm: "hide" }) },
          ...k.item.kind === "map" ? [] : [
            { label: "Close effort as not planned…", icon: Bt, danger: !0, onSelect: () => K({ ...k, confirm: "remove" }) }
          ]
        ] }),
        (k == null ? void 0 : k.confirm) === "hide" && /* @__PURE__ */ n(
          ft,
          {
            x: k.x,
            y: k.y,
            onClose: S,
            action: "Remove",
            title: `Remove "${k.item.title}" from the sidebar?`,
            onConfirm: () => O(k.item),
            children: k.item.kind === "map" ? `The map stays open on GitHub. Its repo's "removed · restore" line brings it back.` : `Its issue stays open on GitHub. Its repo's "removed · restore" line brings it back.`
          }
        ),
        (k == null ? void 0 : k.confirm) === "remove" && /* @__PURE__ */ n(
          ft,
          {
            x: k.x,
            y: k.y,
            onClose: S,
            action: "Close it",
            title: `Close "${k.item.title}" as not planned?`,
            onConfirm: () => P(k.item),
            children: "Its issue closes on GitHub as not planned and it leaves the sidebar."
          }
        ),
        L && !L.confirm && /* @__PURE__ */ n(Kt, { x: L.x, y: L.y, onClose: () => ne(null), items: [
          { label: "Open on GitHub", icon: Nt, onSelect: () => window.open(`https://github.com/${L.slug}`, "_blank", "noreferrer") },
          { separator: !0 },
          { label: "Remove repo…", icon: Bt, danger: !0, onSelect: () => ne({ ...L, confirm: !0 }) }
        ] }),
        (L == null ? void 0 : L.confirm) && /* @__PURE__ */ n(
          ft,
          {
            x: L.x,
            y: L.y,
            onClose: () => ne(null),
            action: "Remove",
            title: `Remove ${L.slug} from KiPo?`,
            onConfirm: () => o(L.slug),
            children: "Its efforts and maps leave the sidebar. Nothing on GitHub or on disk changes, and adding it again brings them back."
          }
        )
      ]
    }
  );
}
function bo({ items: e, selected: t, attention: i, onNew: r, onSelect: s, onExpand: h }) {
  const u = (c) => {
    var o;
    const l = (o = c.frontier) == null ? void 0 : o.counts;
    return l ? l.you ? "#f5b14c" : l.afk ? "#2dd4bf" : l.building || l.review ? "#60a5fa" : l.done ? "#3fae6a" : "var(--muted)" : "var(--muted)";
  }, f = { width: 28, height: 28, borderRadius: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" };
  return /* @__PURE__ */ a("nav", { "aria-label": "Efforts", style: { width: 44, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "12px 0", borderRight: "1px solid var(--border)", background: "var(--bg)", minHeight: 0 }, children: [
    /* @__PURE__ */ n(
      "button",
      {
        type: "button",
        onClick: h,
        title: "Show the effort list",
        "aria-label": "Show the effort list",
        style: { ...f, background: "transparent", color: "var(--muted)", fontSize: 14 },
        children: "»"
      }
    ),
    /* @__PURE__ */ n(
      "button",
      {
        type: "button",
        onClick: r,
        title: "New effort",
        "aria-label": "New effort",
        style: { ...f, background: "var(--accent)", color: "var(--accent-fg, #fff)", fontWeight: 700, fontSize: 16, borderRadius: 999 },
        children: "+"
      }
    ),
    /* @__PURE__ */ n("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, paddingTop: 6, scrollbarWidth: "none" }, children: (e ?? []).map((c) => {
      const l = `${c.repo}#${c.number}`, o = l === t;
      return /* @__PURE__ */ n(
        "button",
        {
          type: "button",
          onClick: () => s(c),
          title: `${c.title} (${c.repo.split("/").pop()})`,
          "aria-current": o ? "page" : void 0,
          style: { ...f, background: o ? "var(--bg-elevated)" : "transparent", border: o ? "1px solid var(--border)" : "1px solid transparent", flexShrink: 0 },
          children: /* @__PURE__ */ n(
            "span",
            {
              className: o && (i ?? 0) > 0 ? "kipo-pulse" : void 0,
              style: { width: 10, height: 10, borderRadius: 3, background: o && (i ?? 0) > 0 ? "#f5b14c" : u(c) }
            }
          )
        },
        l
      );
    }) })
  ] });
}
const Qt = [
  { id: "idea", title: "An idea", hint: "Grill it, spec and ticket it, build it.", begins: "a grilling: an interview that sharpens the idea. Then the spec and tickets, then the build." },
  { id: "small", title: "A small change", hint: "Grill briefly, then build in the same session.", begins: "a short grilling, then the build in the same conversation. No spec or tickets." },
  { id: "huge", title: "A huge effort", hint: "Too many unknowns: map the decisions first.", begins: "a wayfinder map. Its decision tickets fill the Decide lane." },
  { id: "issue", title: "An incoming issue", hint: "Triage it until an agent can pick it up.", begins: "triaging the issue. Once an agent can take it, it moves to the Deliver lane." },
  { id: "bug", title: "A hard bug", hint: "Diagnose it with a tight loop, then fix it.", begins: "a diagnosis: a command that goes red on the bug, then the fix." }
], st = (e) => /* @__PURE__ */ n("span", { style: { ...Se, fontSize: y.body, display: "block", marginBottom: 6 }, children: e }), yo = (e) => {
  const t = e.trim().match(/(?:issues\/|#)?(\d+)\s*$/);
  return t ? Number(t[1]) : null;
};
function vo({ onStarted: e, onCancel: t }) {
  const [i, r] = T(""), [s, h] = T(null), [u, f] = T(""), [c, l] = T(!1), [o, p] = T(!1), [d, O] = T("idea"), [P, z] = T(""), [I, E] = T(!1), [D, N] = T(""), ee = $e(null);
  V(() => {
    var S;
    s !== null && ((S = ee.current) == null || S.focus());
  }, [s !== null]), V(() => {
    ge.discoverRepos().then((S) => h(
      S.repos.filter((L) => L.slug && !L.worktree).sort((L, ne) => Number(ne.configured) - Number(L.configured) || L.name.localeCompare(ne.name))
    )).catch((S) => {
      N(xe(S)), h([]);
    });
  }, []);
  const _ = (S) => {
    l(!1), f(S), s && !s.some((L) => L.path === S) && h([...s, { path: S, name: S.split("/").pop() || S, slug: null, remote: null, worktree: !1, configured: !1 }]);
  }, k = async () => {
    const S = d === "issue" && P.trim() ? yo(P) : null;
    if (d === "issue" && P.trim() && S == null) {
      N("Give the issue as a number or its link.");
      return;
    }
    if (!i.trim() && !S) {
      N("Say what you want to do first.");
      return;
    }
    if (!u) {
      N("Choose which project this is for.");
      return;
    }
    E(!0), N("");
    try {
      e(await ge.startInitiative({
        path: u,
        description: i.trim() || `Issue #${S}`,
        start: d,
        worktree: o,
        sourceIssue: S
      }));
    } catch (L) {
      N(xe(L)), E(!1);
    }
  }, K = Qt.find((S) => S.id === d);
  return /* @__PURE__ */ a("div", { style: { maxWidth: 460, margin: "0 auto 24px", display: "flex", flexDirection: "column", gap: 18 }, children: [
    /* @__PURE__ */ a("div", { children: [
      /* @__PURE__ */ n("div", { style: { ...Se, fontSize: 18 }, children: "Start an effort" }),
      /* @__PURE__ */ n("div", { style: { ...G, fontSize: y.body, marginTop: 4 }, children: "Describe it, pick where it starts, and the agent takes it through Matt Pocock's flow with you, one layer at a time." })
    ] }),
    /* @__PURE__ */ n(Ke, { children: D }),
    /* @__PURE__ */ a("div", { children: [
      st("Which project is this for?"),
      /* @__PURE__ */ a(
        "select",
        {
          ref: ee,
          value: u,
          onChange: (S) => S.target.value === "__pick" ? l(!0) : f(S.target.value),
          style: at,
          disabled: s === null,
          children: [
            /* @__PURE__ */ n("option", { value: "", children: s === null ? "Looking for your projects…" : "Choose a project…" }),
            s == null ? void 0 : s.map((S) => /* @__PURE__ */ n("option", { value: S.path, children: S.slug ?? S.name }, S.path)),
            /* @__PURE__ */ n("option", { value: "__pick", children: "Another folder…" })
          ]
        }
      ),
      u && /* @__PURE__ */ a("div", { style: { marginTop: 6, display: "flex", flexDirection: "column", gap: 6 }, children: [
        /* @__PURE__ */ n("div", { children: /* @__PURE__ */ n(rn, { path: u }) }),
        /* @__PURE__ */ a("label", { style: { display: "flex", gap: 8, alignItems: "flex-start", fontSize: y.body }, children: [
          /* @__PURE__ */ n("input", { type: "checkbox", checked: o, onChange: (S) => p(S.target.checked), style: { marginTop: 3 } }),
          /* @__PURE__ */ a("span", { children: [
            "Work in a fresh worktree",
            /* @__PURE__ */ n("span", { style: G, children: " so your main checkout stays untouched" })
          ] })
        ] })
      ] }),
      c && /* @__PURE__ */ n("div", { style: { marginTop: 8 }, children: /* @__PURE__ */ n(sn, { busy: null, onAdd: _, actionLabel: "Use" }) })
    ] }),
    /* @__PURE__ */ a("label", { children: [
      st("What do you want to do?"),
      /* @__PURE__ */ n(
        "textarea",
        {
          value: i,
          onChange: (S) => r(S.target.value),
          rows: 3,
          placeholder: "e.g. Add login with Google, the export button crashes on large files, or a billing platform our products can share",
          style: { ...at, resize: "vertical", lineHeight: 1.45 }
        }
      )
    ] }),
    /* @__PURE__ */ a("fieldset", { style: { border: 0, padding: 0, margin: 0 }, children: [
      /* @__PURE__ */ n("legend", { style: { padding: 0 }, children: st("Where does this start?") }),
      /* @__PURE__ */ n("div", { style: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }, children: Qt.map((S) => {
        const L = d === S.id;
        return /* @__PURE__ */ a(
          "label",
          {
            style: {
              display: "block",
              padding: "8px 10px 9px",
              cursor: "pointer",
              borderRadius: 8,
              border: `1px solid ${L ? "var(--accent)" : "var(--border)"}`,
              background: L ? "var(--accent-subtle, var(--bg-elevated))" : "var(--card, var(--bg))",
              color: "var(--text)"
            },
            children: [
              /* @__PURE__ */ n(
                "input",
                {
                  type: "radio",
                  name: "start",
                  checked: L,
                  onChange: () => O(S.id),
                  style: { position: "absolute", opacity: 0, pointerEvents: "none" }
                }
              ),
              /* @__PURE__ */ n("div", { style: { ...Se, fontSize: y.body }, children: S.title }),
              /* @__PURE__ */ n("div", { style: { ...G, fontSize: y.small, marginTop: 3, lineHeight: 1.4 }, children: S.hint })
            ]
          },
          S.id
        );
      }) }),
      /* @__PURE__ */ a("div", { style: { ...G, fontSize: y.small, marginTop: 8 }, children: [
        "Starts with ",
        K.begins
      ] })
    ] }),
    d === "issue" && /* @__PURE__ */ a("label", { children: [
      st("Which issue? (optional)"),
      /* @__PURE__ */ n(
        "input",
        {
          value: P,
          onChange: (S) => z(S.target.value),
          placeholder: "#42 or its link, if it's already filed",
          style: at
        }
      )
    ] }),
    /* @__PURE__ */ a("div", { style: { display: "flex", gap: 8, alignItems: "center" }, children: [
      /* @__PURE__ */ n(Ae, { primary: !0, disabled: I, onClick: k, children: I ? "Starting…" : "Start the conversation" }),
      t && /* @__PURE__ */ n(Ae, { onClick: t, children: "Never mind" })
    ] }),
    /* @__PURE__ */ n("div", { style: { ...G, fontSize: y.small, lineHeight: 1.5 }, children: "Each effort is a GitHub issue in the project. Its decisions, spec and tickets live there and in the repo, so they also work outside KiPo." })
  ] });
}
const Xt = 6, Ge = (e, t) => (e.blockers ?? e.blockedBy).filter((i) => t.has(i) && i !== e.number);
function wo(e, t) {
  const i = new Map(e.map((d) => [d.number, d])), r = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), h = (d) => {
    if (r.has(d.number)) return r.get(d.number);
    if (s.has(d.number)) return 0;
    s.add(d.number);
    const O = Ge(d, i), P = O.length ? 1 + Math.max(...O.map((z) => h(i.get(z)))) : 0;
    return s.delete(d.number), r.set(d.number, P), P;
  };
  e.forEach(h);
  const u = e.length ? Math.max(...e.map((d) => r.get(d.number))) + 1 : 0, f = t ? [e.filter((d) => d.lane === "decide"), e.filter((d) => d.lane !== "decide")] : [e], c = /* @__PURE__ */ new Map(), l = [];
  let o = 0, p = null;
  return f.forEach((d, O) => {
    if (!d.length) return;
    t && O === 1 && o > 0 && (p = o, o += 0.6);
    let P = 0;
    const z = [];
    for (let I = 0; I < u; I++) {
      const E = d.filter((N) => r.get(N.number) === I), D = (N) => {
        const ee = Ge(N, i).map((_) => c.get(_)).filter((_) => _ !== void 0);
        return ee.length ? ee.reduce((_, k) => _ + k, 0) / ee.length : N.number / 1e3;
      };
      E.sort((N, ee) => D(N) - D(ee) || N.number - ee.number), E.forEach((N, ee) => c.set(N.number, o + ee)), z.push(E), P = Math.max(P, E.length);
    }
    z.forEach((I, E) => {
      const D = (P - I.length) / 2;
      I.forEach((N, ee) => {
        const _ = o + ee + D;
        c.set(N.number, _), l.push({ tile: N, col: E, row: _ });
      });
    }), o += P;
  }), { placed: l, cols: u, rows: o, split: p };
}
function ko({ tiles: e, focus: t, fog: i = 0, onOpen: r, statuses: s, labeled: h, bands: u, highlight: f, dimOthers: c = !0, down: l }) {
  const o = $e(null), [p, d] = T(0), [O, P] = T(null);
  if (V(() => {
    const v = o.current;
    if (!v) return;
    const Q = new ResizeObserver(() => d(v.clientWidth));
    return Q.observe(v), d(v.clientWidth), () => Q.disconnect();
  }, []), !e.length) return null;
  const z = new Map(e.map((v) => [v.number, v])), I = /* @__PURE__ */ new Set();
  for (const v of e) for (const Q of Ge(v, z))
    I.add(Q), I.add(v.number);
  const E = e.length > 1 ? e.filter((v) => !I.has(v.number)) : [], D = E.length ? e.filter((v) => I.has(v.number)) : e, { placed: N, cols: ee, rows: _, split: k } = wo(D, !!u), K = 30, S = !!l && !u, L = u ? 52 : 0, ne = S ? 12 : u ? 64 : h ? 40 : 48, ce = i > 0 && !S ? Math.min(i, 4) : 0, F = ce ? ne + K : 0, ie = S ? Math.max(1, _) : ee, te = p && ie ? Math.floor((p - 2 - 2 * Xt - L - F - (ie - 1) * ne) / ie) : 168, fe = h ? Math.max(S ? 120 : 110, Math.min(u ? 240 : S ? 260 : 200, te)) : K, m = K + 6, H = S ? 30 : h ? 10 : 8, $ = D.length ? ee : 0, M = S ? (D.length ? ie * (fe + ne) - ne : 0) + 2 : L + ($ ? $ * (fe + ne) - ne : 0) + F + 2, se = k ?? _, ae = S ? $ : Math.max(_, ce), ue = (v) => 1 + v * (m + H), q = D.length || ce ? ue(ae) - H + 1 : 0, ke = new Map(N.map((v) => [v.tile.number, S ? { x: 1 + v.row * (fe + ne), y: ue(v.col) } : { x: L + 1 + v.col * (fe + ne), y: ue(v.row) }])), be = /* @__PURE__ */ new Set();
  if (t != null) {
    be.add(t);
    const v = z.get(t);
    v && Ge(v, z).forEach((Q) => be.add(Q)), e.forEach((Q) => {
      Ge(Q, z).includes(t) && be.add(Q.number);
    });
  }
  const Oe = O != null && z.has(O) ? new Set(St(e, O).map((v) => v.number)) : null, Ie = (v) => Oe ? Oe.has(v) : (f ? f.has(v) : !0) && (t == null || !c || be.has(v)), x = (v) => v.state === "you" || v.state === "afk", B = (v) => x(v) && v.number !== t ? `0 0 0 2px var(--bg), 0 0 0 3.5px ${R[v.state].color}` : void 0, pe = [];
  for (const v of D) for (const Q of Ge(v, z)) pe.push({ from: z.get(Q), to: v });
  const he = k != null ? ue(k) + 0.3 * (m + H) - H / 2 : null;
  return (
    // PAD keeps the frontier ring and the open outline (both drawn outside the
    // tile) inside the scroller, which would otherwise clip them.
    /* @__PURE__ */ a("div", { ref: o, style: { overflowX: "auto", padding: Xt, scrollbarWidth: "thin", minWidth: 0 }, children: [
      /* @__PURE__ */ a("div", { style: { position: "relative", width: M, height: q, minWidth: M }, children: [
        /* @__PURE__ */ a("svg", { width: M, height: q, style: { position: "absolute", inset: 0, overflow: "visible" }, "aria-hidden": !0, children: [
          /* @__PURE__ */ n("defs", { children: /* @__PURE__ */ n("marker", { id: "kipo-arrow", viewBox: "0 0 8 8", refX: "7", refY: "4", markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse", children: /* @__PURE__ */ n("path", { d: "M0,0 L8,4 L0,8 z", fill: "var(--muted)" }) }) }),
          he != null && /* @__PURE__ */ n("line", { x1: 0, x2: M, y1: he, y2: he, stroke: "var(--border)", strokeDasharray: "2 4" }),
          pe.map(({ from: v, to: Q }) => {
            const we = ke.get(v.number), ye = ke.get(Q.number);
            if (!we || !ye) return null;
            const me = v.state === "done", Ee = Oe ? Oe.has(v.number) && Oe.has(Q.number) : t != null && (v.number === t || Q.number === t), Pe = Oe ? !Ee : t != null && c && !Ee || !Ie(v.number) || !Ie(Q.number), Ye = S ? (() => {
              const He = we.x + K / 2, We = we.y + m + 2, Ne = ye.x + K / 2, Re = ye.y - 2, Be = (We + Re) / 2;
              return `M${He},${We} C${He},${Be} ${Ne},${Be} ${Ne},${Re}`;
            })() : (() => {
              const He = we.x + fe + 2, We = we.y + m / 2, Ne = ye.x - 2, Re = ye.y + m / 2, Be = (He + Ne) / 2;
              return `M${He},${We} C${Be},${We} ${Be},${Re} ${Ne},${Re}`;
            })();
            return /* @__PURE__ */ n(
              "path",
              {
                d: Ye,
                fill: "none",
                stroke: Ee ? "var(--text)" : "var(--muted)",
                strokeWidth: Ee ? 1.6 : 1.2,
                strokeDasharray: me ? "3 3" : void 0,
                opacity: Pe ? 0.15 : me ? 0.45 : 0.8,
                markerEnd: "url(#kipo-arrow)"
              },
              `${v.number}-${Q.number}`
            );
          })
        ] }),
        u && N.length > 0 && ["decide", "deliver"].map((v) => {
          const Q = N.filter((ye) => v === "decide" ? ye.tile.lane === "decide" : ye.tile.lane !== "decide").map((ye) => ye.row);
          if (!Q.length) return null;
          const we = (Math.min(...Q) + Math.max(...Q)) / 2;
          return /* @__PURE__ */ n("span", { style: { position: "absolute", left: 0, top: ue(we) + m / 2 - 8, fontSize: y.tiny, fontWeight: 600, color: "var(--muted)" }, children: v === "decide" ? "Decide" : "Deliver" }, v);
        }),
        N.map(({ tile: v }) => {
          const Q = ke.get(v.number);
          return /* @__PURE__ */ a(
            "div",
            {
              onPointerEnter: () => P(v.number),
              onPointerLeave: () => P((we) => we === v.number ? null : we),
              style: {
                position: "absolute",
                left: Q.x,
                top: Q.y,
                width: fe,
                display: "flex",
                alignItems: "center",
                gap: 8,
                opacity: Ie(v.number) ? 1 : 0.28,
                transition: "opacity .15s"
              },
              children: [
                /* @__PURE__ */ n(
                  "span",
                  {
                    title: B(v) ? "On the frontier: open and unblocked" : void 0,
                    style: { borderRadius: 8, boxShadow: B(v), display: "inline-flex" },
                    children: /* @__PURE__ */ n(Ft, { tile: v, size: K, onClick: () => r(v), open: v.number === t, status: s == null ? void 0 : s[v.number] })
                  }
                ),
                h && /* @__PURE__ */ n(
                  "button",
                  {
                    type: "button",
                    onClick: () => r(v),
                    title: v.title,
                    style: {
                      flex: 1,
                      minWidth: 0,
                      background: "transparent",
                      padding: 0,
                      textAlign: "left",
                      cursor: "pointer",
                      color: "var(--text)",
                      fontSize: y.tiny,
                      lineHeight: 1.3,
                      fontWeight: v.number === t ? 600 : 400,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden"
                    },
                    children: v.title
                  }
                )
              ]
            },
            v.number
          );
        }),
        Array.from({ length: ce }).map((v, Q) => /* @__PURE__ */ n(
          "div",
          {
            title: `${i} question${i === 1 ? "" : "s"} not yet specified`,
            style: {
              position: "absolute",
              left: L + 1 + $ * (fe + ne),
              top: ue(Math.max(0, (se - ce) / 2) + Q),
              width: K,
              height: m,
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
          `fog-${Q}`
        ))
      ] }),
      E.length > 0 && /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "center", gap: 8, marginTop: 10, flexWrap: "wrap", paddingLeft: L }, children: [
        /* @__PURE__ */ n("span", { style: { fontSize: y.tiny, color: "var(--muted)", marginRight: 2 }, children: "Not linked to anything" }),
        E.map((v) => /* @__PURE__ */ n("span", { style: { opacity: Ie(v.number) ? 1 : 0.28, borderRadius: 8, display: "inline-flex", boxShadow: B(v) }, children: /* @__PURE__ */ n(Ft, { tile: v, size: K, onClick: () => r(v), open: v.number === t, status: s == null ? void 0 : s[v.number] }) }, v.number))
      ] }),
      /* @__PURE__ */ a("div", { style: { display: "flex", gap: 14, marginTop: 8, fontSize: y.tiny, color: "var(--muted)", flexWrap: "wrap", paddingLeft: L }, children: [
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ n("svg", { width: "22", height: "6", "aria-hidden": !0, children: /* @__PURE__ */ n("line", { x1: "0", y1: "3", x2: "22", y2: "3", stroke: "var(--muted)", strokeWidth: "1.2" }) }),
          " still blocks"
        ] }),
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ n("svg", { width: "22", height: "6", "aria-hidden": !0, children: /* @__PURE__ */ n("line", { x1: "0", y1: "3", x2: "22", y2: "3", stroke: "var(--muted)", strokeWidth: "1.2", strokeDasharray: "3 3", opacity: ".6" }) }),
          " blocker closed"
        ] }),
        /* @__PURE__ */ a("span", { children: [
          /* @__PURE__ */ n("span", { style: { display: "inline-block", width: 9, height: 9, borderRadius: 3, boxShadow: `0 0 0 1.5px ${R.you.color}`, marginRight: 5 } }),
          "frontier: open and unblocked"
        ] }),
        i > 0 && /* @__PURE__ */ n("span", { children: "? not yet specified" })
      ] })
    ] })
  );
}
function St(e, t) {
  const i = new Map(e.map((f) => [f.number, f]));
  if (!i.has(t)) return [];
  const r = /* @__PURE__ */ new Set([t]), s = [t];
  for (; s.length; ) {
    const f = i.get(s.pop());
    for (const c of f ? Ge(f, i) : []) r.has(c) || (r.add(c), s.push(c));
  }
  const h = /* @__PURE__ */ new Set([t]), u = [t];
  for (; u.length; ) {
    const f = u.pop();
    for (const c of e)
      !h.has(c.number) && Ge(c, i).includes(f) && (h.add(c.number), r.add(c.number), u.push(c.number));
  }
  return e.filter((f) => r.has(f.number));
}
function xo(e) {
  if (!e) return "";
  const t = Math.max(0, (Date.now() - new Date(e).getTime()) / 1e3);
  return t < 60 ? "just now" : t < 3600 ? `${Math.floor(t / 60)}m ago` : t < 86400 ? `${Math.floor(t / 3600)}h ago` : `${Math.floor(t / 86400)}d ago`;
}
function So({ slot: e, active: t, ended: i }) {
  const [r, s] = T(null), [h, u] = T(""), f = $e(null), c = $e(!0);
  return V(() => {
    let l = !0;
    const o = () => ge.sessionTail(e, 60).then((d) => {
      l && (s(d.events), u(""));
    }).catch((d) => {
      l && u(xe(d));
    });
    if (o(), !t || i) return () => {
      l = !1;
    };
    const p = setInterval(o, 4e3);
    return () => {
      l = !1, clearInterval(p);
    };
  }, [e, t, i]), V(() => {
    var l;
    c.current && ((l = f.current) == null || l.scrollIntoView({ block: "end" }));
  }, [r]), /* @__PURE__ */ a("div", { style: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }, children: [
    /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "6px 16px", borderBottom: "1px solid var(--border)" }, children: [
      !i && /* @__PURE__ */ n("span", { className: "kipo-pulse", "aria-hidden": !0, style: { width: 7, height: 7, borderRadius: 99, background: R.building.color, flexShrink: 0 } }),
      /* @__PURE__ */ n("span", { style: { ...G, fontSize: y.tiny, lineHeight: 1.4 }, children: i ? /* @__PURE__ */ a(ve, { children: [
        "This session has ended — a read-only record of what it did, from its transcript. Its slot ",
        /* @__PURE__ */ n("code", { style: { fontSize: y.tiny }, children: e }),
        " is closed in Kiro."
      ] }) : /* @__PURE__ */ a(ve, { children: [
        "Running in the background — read-only progress from its transcript. To chat with it, open ",
        /* @__PURE__ */ n("code", { style: { fontSize: y.tiny }, children: e }),
        " in Kiro's session window."
      ] }) })
    ] }),
    /* @__PURE__ */ a(
      "div",
      {
        onScroll: (l) => {
          const o = l.currentTarget;
          c.current = o.scrollHeight - o.scrollTop - o.clientHeight < 40;
        },
        style: { flex: 1, minHeight: 0, overflowY: "auto", padding: "10px 16px", scrollbarWidth: "thin" },
        children: [
          /* @__PURE__ */ n(Ke, { children: h }),
          r === null && !h && /* @__PURE__ */ n("div", { style: { ...G, fontSize: y.small }, children: "Reading its transcript…" }),
          r !== null && r.length === 0 && !h && /* @__PURE__ */ n("div", { style: { ...G, fontSize: y.small }, children: "No steps recorded yet." }),
          /* @__PURE__ */ n("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: (r ?? []).map((l, o) => /* @__PURE__ */ a("div", { style: { display: "flex", flexDirection: "column", gap: 1 }, children: [
            /* @__PURE__ */ a("span", { style: { ...G, fontSize: y.tiny, display: "flex", gap: 6 }, children: [
              /* @__PURE__ */ n("span", { style: { fontWeight: 700, color: l.role === "user" ? R.you.text : "var(--muted)" }, children: l.role === "user" ? "You" : "Agent" }),
              l.ts && /* @__PURE__ */ n("span", { children: xo(l.ts) })
            ] }),
            l.tool ? /* @__PURE__ */ n("span", { style: { fontSize: y.small, fontFamily: "var(--font-mono, monospace)", color: "var(--muted)", whiteSpace: "pre-wrap", wordBreak: "break-word" }, children: l.text }) : /* @__PURE__ */ n("div", { style: { fontSize: y.body, lineHeight: 1.5 }, children: /* @__PURE__ */ n(yt, { content: l.text }) })
          ] }, o)) }),
          /* @__PURE__ */ n("div", { ref: f })
        ]
      }
    )
  ] });
}
function $o({ repo: e, number: t, items: i, prompts: r = [], onOpenPrompt: s, onError: h, onSize: u, bottomOffset: f = 122 }) {
  const c = It(), l = (x) => `${x.slot}:${x.d.id}`;
  for (const x of i) x.d.answer && oo(x.slot, x.d.id);
  const o = i.filter((x) => Ct(x.d) && !Et(x.slot, x.d.id)), [p, d] = T({}), [O, P] = T({}), [z, I] = T(0), [E, D] = T(!1), [N, ee] = T(!1), _ = $e(null), k = r, K = o.map(l).join(",") + "|" + k.map((x) => x.slot).join(","), S = $e(K);
  V(() => {
    S.current !== K && (S.current = K, I(0), d({}), P({}), K !== "|" && ee(!1));
  }, [K]);
  const L = $e(null), ne = Me((x) => {
    var pe;
    if ((pe = L.current) == null || pe.disconnect(), L.current = null, !x) {
      u == null || u(0);
      return;
    }
    const B = () => u == null ? void 0 : u(x.offsetHeight);
    B(), L.current = new ResizeObserver(B), L.current.observe(x);
  }, [u]);
  if (!o.length && !k.length) return null;
  const ce = o.length + k.length;
  if (N) return /* @__PURE__ */ a(
    "button",
    {
      type: "button",
      className: "kipo-pulse",
      onClick: () => ee(!1),
      title: "Open what's waiting on you",
      style: {
        position: "absolute",
        right: 16,
        bottom: f + 4,
        zIndex: 6,
        cursor: "pointer",
        borderRadius: 99,
        padding: "4px 12px",
        fontSize: y.small,
        fontWeight: 600,
        border: `1px solid ${R.you.color}`,
        color: R.you.text,
        background: "var(--bg-elevated)",
        boxShadow: "0 4px 14px rgba(0,0,0,.35)"
      },
      children: [
        ce,
        " waiting on you →"
      ]
    }
  );
  const F = Math.min(z, Math.max(0, o.length - 1)), ie = o.length ? o[F] : null, te = ie ? l(ie) : "", fe = o.filter((x) => (p[l(x)] ?? "").trim()), m = F === 0, H = F === o.length - 1, M = !!ie && (p[te] ?? "") !== "" && !(ie.d.options ?? []).includes(p[te] ?? "") || !!O[te], se = o.filter((x) => x.d.recommended), ae = (x) => {
    te && d((B) => ({ ...B, [te]: x }));
  }, ue = () => {
    var x;
    E || !ie || (P((B) => ({ ...B, [te]: !0 })), d((B) => (ie.d.options ?? []).includes(B[te] ?? "") ? { ...B, [te]: "" } : B), (x = _.current) == null || x.focus());
  }, q = async (x = p) => {
    const B = o.filter((he) => (x[l(he)] ?? "").trim());
    if (!B.length) return;
    const pe = /* @__PURE__ */ new Map();
    for (const he of B) {
      const v = pe.get(he.slot) ?? [];
      v.push(he), pe.set(he.slot, v);
    }
    D(!0);
    try {
      for (const [he, v] of pe) {
        const Q = o.filter((me) => me.slot === he && !(x[l(me)] ?? "").trim()), we = v.map((me, Ee) => `${Ee + 1}. ${me.d.title} (${me.d.id}): ${x[l(me)].trim()}`), ye = [
          `My answers to your ${v.length === 1 ? "question" : `${v.length} questions`}:`,
          "",
          ...we,
          "",
          Q.length ? `Still open, I'll answer later: ${Q.map((me) => me.d.title).join("; ")}.` : "That's all of them. Record each answer, then carry on."
        ].join(`
`);
        await zt(c, e, t, he, ye);
        for (const me of v) no(me.slot, me.d.id);
      }
      d({}), I(0);
    } catch (he) {
      h(`Couldn't send your answers: ${xe(he)}`);
    } finally {
      D(!1);
    }
  }, ke = () => {
    const x = { ...p };
    for (const B of se) x[l(B)] = B.d.recommended;
    d(x), q(x);
  }, be = (x) => /* @__PURE__ */ n("span", { "aria-hidden": !0, style: {
    width: 13,
    height: 13,
    borderRadius: 99,
    flexShrink: 0,
    marginTop: 2,
    border: `1.5px solid ${x ? "var(--accent)" : "var(--muted)"}`,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center"
  }, children: x && /* @__PURE__ */ n("span", { style: { width: 7, height: 7, borderRadius: 99, background: "var(--accent)" } }) }), Oe = (x) => {
    const B = p[te] === x && !O[te];
    return /* @__PURE__ */ a(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": B,
        disabled: E,
        onClick: () => {
          P((pe) => ({ ...pe, [te]: !1 })), ae(x);
        },
        onMouseEnter: (pe) => {
          B || (pe.currentTarget.style.background = "var(--bg-hover, rgba(255,255,255,0.05))");
        },
        onMouseLeave: (pe) => {
          B || (pe.currentTarget.style.background = "transparent");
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
          fontSize: y.small,
          lineHeight: 1.4,
          border: `1px solid ${B ? "var(--accent)" : "var(--border)"}`,
          background: B ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "transparent",
          color: "var(--text)"
        },
        children: [
          be(B),
          /* @__PURE__ */ n("span", { style: { flex: 1, minWidth: 0 }, children: x }),
          !!ie && x === ie.d.recommended && /* @__PURE__ */ n("span", { style: { ...G, fontSize: y.tiny, flexShrink: 0, marginTop: 1 }, children: "Recommended" })
        ]
      },
      x
    );
  }, Ie = (x, B, pe) => /* @__PURE__ */ n(
    "button",
    {
      type: "button",
      disabled: B,
      onClick: pe,
      style: {
        background: "transparent",
        border: "1px solid var(--border)",
        borderRadius: 6,
        padding: "3px 10px",
        color: B ? "var(--muted)" : "var(--text)",
        cursor: B ? "default" : "pointer",
        fontSize: y.small,
        opacity: B ? 0.5 : 1
      },
      children: x
    }
  );
  return /* @__PURE__ */ a(
    "div",
    {
      ref: ne,
      role: "dialog",
      "aria-label": `${ce} waiting on you`,
      style: {
        position: "absolute",
        left: "50%",
        transform: "translateX(-50%)",
        bottom: f,
        zIndex: 6,
        width: "min(680px, calc(100% - 24px))",
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        borderRadius: 12,
        boxShadow: "0 10px 30px rgba(0,0,0,.45)",
        padding: "10px 14px 11px"
      },
      children: [
        /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "baseline", gap: 8, marginBottom: 5 }, children: [
          /* @__PURE__ */ n("span", { style: { fontSize: y.tiny, fontWeight: 700, letterSpacing: ".05em", textTransform: "uppercase", color: R.you.text }, children: o.length === 0 ? k.length === 1 ? "Trust prompt" : "Trust prompts" : o.length === 1 ? "Question" : `Question ${F + 1} of ${o.length}` }),
          o.length > 1 && // The dots show which of the batch are answered.
          /* @__PURE__ */ n("span", { style: { display: "flex", gap: 3 }, "aria-hidden": !0, children: o.map((x, B) => /* @__PURE__ */ n(
            "span",
            {
              title: `${x.from ? `${x.from} — ` : ""}${x.d.title ?? x.d.id}`,
              onClick: () => I(B),
              style: {
                width: 7,
                height: 7,
                borderRadius: 99,
                cursor: "pointer",
                background: (p[l(x)] ?? "").trim() ? R.you.color : B === F ? "var(--text)" : "var(--border)"
              }
            },
            l(x)
          )) }),
          /* @__PURE__ */ n("span", { style: { flex: 1 } }),
          /* @__PURE__ */ n(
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
                fontSize: y.tiny
              },
              children: "Hide"
            }
          )
        ] }),
        k.length > 0 && /* @__PURE__ */ n("div", { style: { display: "flex", flexDirection: "column", gap: 5, marginBottom: o.length ? 10 : 2 }, children: k.map((x) => /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            onClick: s ? () => s(x.key) : void 0,
            title: `${[x.tool, x.input, x.purpose].filter(Boolean).join(`

`)}

Open this session; its Allow is on the trust line over the chat box.`,
            onMouseEnter: (B) => {
              B.currentTarget.style.background = "color-mix(in srgb, #f5b14c 16%, transparent)";
            },
            onMouseLeave: (B) => {
              B.currentTarget.style.background = "color-mix(in srgb, #f5b14c 8%, transparent)";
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
              border: `1px solid ${R.you.color}`,
              background: "color-mix(in srgb, #f5b14c 8%, transparent)"
            },
            children: [
              /* @__PURE__ */ n("span", { className: "kipo-pulse", "aria-hidden": !0, style: { width: 7, height: 7, borderRadius: 99, background: R.you.color, flexShrink: 0 } }),
              /* @__PURE__ */ a("span", { style: { flex: 1, minWidth: 0, fontSize: y.small }, children: [
                /* @__PURE__ */ n("b", { children: x.from }),
                " ",
                /* @__PURE__ */ n("span", { style: G, children: "wants to run:" }),
                /* @__PURE__ */ n("span", { style: {
                  display: "block",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  color: "var(--muted)",
                  fontSize: y.tiny,
                  fontFamily: "ui-monospace, monospace"
                }, children: x.tool })
              ] }),
              /* @__PURE__ */ n("span", { style: { flexShrink: 0, fontSize: y.small, fontWeight: 600, color: R.you.text, whiteSpace: "nowrap" }, children: "Open & allow →" })
            ]
          },
          x.slot
        )) }),
        ie && /* @__PURE__ */ a(ve, { children: [
          ie.from && /* @__PURE__ */ a("div", { style: { ...G, fontSize: y.tiny, marginBottom: 3 }, children: [
            "from ",
            ie.from
          ] }),
          /* @__PURE__ */ n("div", { style: { ...Se, fontSize: y.body, marginBottom: 8, lineHeight: 1.4 }, children: ie.d.title }),
          /* @__PURE__ */ a("div", { style: { display: "flex", flexDirection: "column", gap: 5, marginBottom: 9 }, children: [
            (ie.d.options ?? []).map(Oe),
            /* @__PURE__ */ a(
              "div",
              {
                role: "radio",
                "aria-checked": M,
                onClick: ue,
                style: { display: "flex", alignItems: "center", gap: 9, padding: "2px 10px", cursor: "text" },
                children: [
                  be(M),
                  /* @__PURE__ */ n(
                    "input",
                    {
                      ref: _,
                      value: M ? p[te] ?? "" : "",
                      onChange: (x) => ae(x.target.value),
                      onFocus: ue,
                      disabled: E,
                      placeholder: "Something else…",
                      "aria-label": `Another answer to: ${ie.d.title}`,
                      style: {
                        flex: 1,
                        minWidth: 0,
                        background: "var(--bg)",
                        color: "var(--text)",
                        fontSize: y.small,
                        border: `1px solid ${M ? "var(--accent)" : "var(--border)"}`,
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
          /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
            o.length > 1 && Ie("‹ Back", m, () => I(F - 1)),
            !H && Ie("Next ›", !1, () => I(F + 1)),
            /* @__PURE__ */ n("span", { style: { flex: 1 } }),
            o.length > 1 && /* @__PURE__ */ a("span", { style: { ...G, fontSize: y.tiny }, children: [
              fe.length,
              " of ",
              o.length,
              " answered"
            ] }),
            se.length > 0 && /* @__PURE__ */ n(
              "button",
              {
                type: "button",
                disabled: E,
                onClick: ke,
                title: o.length > 1 ? `Answer all ${se.length} with their recommendation and send` : "Take the recommendation and send",
                style: {
                  background: "transparent",
                  border: `1px solid ${R.you.color}`,
                  borderRadius: 6,
                  padding: "3px 10px",
                  color: R.you.text,
                  cursor: E ? "default" : "pointer",
                  fontSize: y.small,
                  whiteSpace: "nowrap",
                  opacity: E ? 0.5 : 1
                },
                children: o.length > 1 ? "Accept all recommendations" : "Accept recommendation"
              }
            ),
            /* @__PURE__ */ n(Ae, { primary: !0, disabled: !fe.length || E, onClick: () => void q(), children: E ? "Sending…" : fe.length > 1 ? `Submit ${fe.length} answers` : "Submit" })
          ] })
        ] })
      ]
    }
  );
}
const Io = {
  grilling: "Grill",
  prototype: "Prototype",
  research: "Research",
  task: "Task",
  build: "Build",
  issue: "Issue"
}, mt = {
  MERGED: { label: "merged", color: "var(--ok, #3fb950)" },
  OPEN: { label: "open", color: "var(--accent)" },
  CLOSED: { label: "closed", color: "var(--muted)" }
};
function Vt({ color: e, text: t, children: i }) {
  return /* @__PURE__ */ n("span", { style: { fontSize: y.tiny, padding: "1px 8px", borderRadius: 999, border: `1px solid ${e}`, color: t, whiteSpace: "nowrap" }, children: i });
}
function Ro({ detail: e, tile: t }) {
  const [i, r] = T(null), [s, h] = T("");
  V(() => {
    let o = !0;
    return r(null), h(""), ge.ticket(e.repo, e.number, t.number).then((p) => {
      o && r(p);
    }).catch((p) => {
      o && h(xe(p));
    }), () => {
      o = !1;
    };
  }, [e.repo, e.number, t.number, t.state]);
  const u = e.prs.filter((o) => t.prs.includes(o.number)), f = t.state === "done", c = R[t.state];
  let l;
  return f ? l = u.some((o) => o.state === "MERGED") ? "Closed: its PR merged." : "Closed." : t.state === "review" ? l = "Its PR is open. The effort's Review merges it once it's clean." : t.state === "blocked" ? l = `Waiting on ${t.blockedBy.map((o) => `#${o}`).join(", ")}. It can start once those close.` : t.state === "building" ? l = "An agent is working on it." : t.who === "you" ? l = /* @__PURE__ */ a(ve, { children: [
    /* @__PURE__ */ n(Xn, { term: "HITL", children: "HITL" }),
    ": it needs you. Start it to open its conversation."
  ] }) : l = "An agent can take it on its own.", /* @__PURE__ */ a("div", { children: [
    /* @__PURE__ */ a("div", { style: { padding: "14px 16px" }, children: [
      /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ a("span", { style: { ...G, fontSize: y.small }, children: [
          "#",
          t.number,
          " · ",
          Io[t.type]
        ] }),
        /* @__PURE__ */ n("span", { title: Fe[t.state], style: { cursor: "help", display: "inline-flex" }, children: /* @__PURE__ */ n(Vt, { color: c.color === "transparent" ? "var(--border)" : c.color, text: c.text, children: c.label }) }),
        /* @__PURE__ */ n("span", { style: { flex: 1 } }),
        /* @__PURE__ */ n("a", { href: t.url, target: "_blank", rel: "noreferrer", style: { color: "var(--accent)", fontSize: y.small }, children: "Open on GitHub" })
      ] }),
      /* @__PURE__ */ n("div", { style: { ...Se, fontSize: y.title, marginTop: 4, lineHeight: 1.35 }, children: t.title }),
      /* @__PURE__ */ n("div", { style: { fontSize: y.small, marginTop: 5, lineHeight: 1.45 }, children: l })
    ] }),
    u.length > 0 && /* @__PURE__ */ n(ht, { title: u.length === 1 ? "Pull request" : "Pull requests", children: /* @__PURE__ */ n("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: u.map((o) => {
      var p, d, O;
      return /* @__PURE__ */ a(
        "a",
        {
          href: o.url,
          target: "_blank",
          rel: "noreferrer",
          style: { display: "flex", alignItems: "center", gap: 8, color: "var(--text)", fontSize: y.small, textDecoration: "none" },
          children: [
            /* @__PURE__ */ n(Vt, { color: ((p = mt[o.state]) == null ? void 0 : p.color) ?? "var(--border)", text: ((d = mt[o.state]) == null ? void 0 : d.color) ?? "var(--muted)", children: ((O = mt[o.state]) == null ? void 0 : O.label) ?? o.state }),
            /* @__PURE__ */ a("span", { style: { color: "var(--accent)" }, children: [
              "#",
              o.number
            ] }),
            /* @__PURE__ */ n("span", { style: { flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: o.title })
          ]
        },
        o.number
      );
    }) }) }),
    f && /* @__PURE__ */ n(ht, { title: "How it ended", aside: i != null && i.lastComment ? `latest of ${i.comments} comment${i.comments === 1 ? "" : "s"}` : void 0, children: s ? /* @__PURE__ */ n(Ke, { children: s }) : i ? i.lastComment ? /* @__PURE__ */ n("div", { style: { fontSize: y.body, lineHeight: 1.55 }, children: /* @__PURE__ */ n(yt, { content: i.lastComment.body }) }) : /* @__PURE__ */ n("span", { style: { ...G, fontSize: y.small }, children: "Closed with no comment." }) : /* @__PURE__ */ n("span", { style: { ...G, fontSize: y.small }, children: "Loading…" }) }),
    /* @__PURE__ */ n(ht, { title: f ? "What it asked" : "What it asks", defaultOpen: !f, children: s ? /* @__PURE__ */ n(Ke, { children: s }) : i ? i.body.trim() ? /* @__PURE__ */ n("div", { style: { fontSize: y.body, lineHeight: 1.55 }, children: /* @__PURE__ */ n(yt, { content: i.body }) }) : /* @__PURE__ */ n("span", { style: { ...G, fontSize: y.small }, children: "No description." }) : /* @__PURE__ */ n("span", { style: { ...G, fontSize: y.small }, children: "Loading…" }) })
  ] });
}
function Co(e) {
  var i;
  if (!e) return null;
  const t = (i = e.messages) == null ? void 0 : i[e.messages.length - 1];
  return {
    at: (t == null ? void 0 : t.ts) || null,
    running: typeof e.running == "boolean" ? e.running : null,
    agent: t != null && t.role ? t.role !== "user" && t.role !== "system" : null
  };
}
const To = (e) => e.filter((t) => t.status === "open" && t.key !== "conductor"), bt = (e) => e.kind === "ticket" ? `build-t${e.t}` : e.kind === "spec" ? "build-spec" : e.kind === "decision" ? `shape-t${e.t}` : e.kind === "review" ? `review-t${e.t}` : e.kind === "stage" ? e.column : "conductor";
function zo({ repo: e, number: t, active: i, spineHost: r, spineCompact: s, onRemoved: h, onChanged: u, onNeeds: f }) {
  var Ht, Mt;
  const c = It(), l = `effort:${e}#${t}`, [o, p] = T(() => Ze(l)), [d, O] = T(""), [P, z] = T(""), [I, E] = T(() => Ze(`${l}:focus`) ?? { kind: "column" });
  V(() => {
    et(`${l}:focus`, I);
  }, [l, I]);
  const [D, N] = T(!1), [ee, _] = T(!1), k = jn("chain", 100, 0.75), K = Me(() => {
    ge.getInitiative(e, t).then((b) => {
      p(b), et(l, b), O("");
    }).catch((b) => O(xe(b)));
  }, [e, t, l]);
  V(() => {
    if (K(), !i) return;
    const b = setInterval(K, 5e3);
    return () => clearInterval(b);
  }, [K, i]);
  const S = o == null ? void 0 : o.column;
  V(() => {
    z("");
  }, [S, I]);
  const L = $e(S);
  V(() => {
    if (S === void 0 || L.current === S) {
      L.current = S;
      return;
    }
    const b = L.current !== void 0;
    L.current = S, b && E({ kind: "column" });
  }, [S]);
  const ne = o ? bt(I) : null, ce = o && ne ? o.sessions[ne] ?? null : null, F = ce && !Le(ce) ? ce : null, ie = o && I.kind === "ticket" ? o.tickets.find((b) => b.number === I.t) ?? null : null, te = async (b = null, C, Z = !0, U = !1) => {
    if (!o) return;
    const w = C ?? I;
    N(!0), z("");
    try {
      const A = w.kind === "ticket" ? { column: "build", ticket: w.t, skill: b ?? "implement" } : w.kind === "spec" ? { column: "build", mode: "implement-spec", skill: b ?? "implement-spec" } : w.kind === "decision" ? { column: "shape", ticket: w.t, skill: b } : w.kind === "review" ? { column: "review", ticket: w.t, skill: b } : w.kind === "stage" ? { column: w.column, skill: b } : { column: o.column, mode: "conductor" }, W = await ge.startSession(e, t, U ? { ...A, replace: !0 } : A), j = w.kind === "ticket" ? `${o.title}: #${w.t}` : w.kind === "spec" ? `${o.title}: implement-spec` : w.kind === "decision" ? `${o.title}: decision #${w.t}` : w.kind === "review" ? `${o.title}: review #${w.t}` : w.kind === "stage" ? `${o.title}: ${dt[w.column]}` : `${o.title}: conductor`;
      W.existing ? await zt(c, e, t, W.slotName, W.seed) : await Vn(c, e, t, W.slotName, W.seed, j, W.agent), W.key && await ge.sessionStarted(e, t, W.key).catch(() => ge.sessionStarted(e, t, W.key)).catch(() => {
      }), C && Z && E(C), Z && (K(), u());
    } catch (A) {
      z(
        A instanceof wt && A.code === "ticket_blocked" ? A.message : `Couldn't start the conversation: ${xe(A)}`
      );
    } finally {
      N(!1);
    }
  }, fe = (b) => b.lane === "deliver" ? { kind: "ticket", t: b.number } : { kind: "decision", t: b.number }, m = (b) => b.lane === "deliver" ? "implement" : b.type === "research" ? "research" : b.type === "prototype" ? "prototype" : b.type === "issue" ? "triage" : null, H = (b) => {
    const C = [`review-t${b.number}`, `build-t${b.number}`, `shape-t${b.number}`], Z = (A) => {
      const W = o == null ? void 0 : o.sessions[A];
      return W && !Le(W) ? W : null;
    }, U = (A) => {
      const W = Z(A);
      return !!W && (q === null || q.has(W));
    }, w = C.find((A) => {
      var j;
      const W = Z(A);
      return !!W && !!((j = be[W]) != null && j.pending_approval);
    }) ?? (b.sessionKey && U(b.sessionKey) ? b.sessionKey : void 0) ?? C.find(U);
    E(w && tn(w) || fe(b));
  }, $ = o != null && o.frontier && (I.kind === "ticket" || I.kind === "decision") ? o.frontier.tiles.find((b) => b.number === I.t) ?? null : null, [M, se] = T({}), [ae, ue] = T({}), [q, ke] = T(null), [be, Oe] = T({});
  V(() => {
    let b = !0;
    const C = () => (nt(), c.get("/api/chat/slots").then((U) => {
      !b || !Array.isArray(U) || (ke(new Set(U.filter((w) => w.key).map((w) => w.key))), Oe(Object.fromEntries(U.filter((w) => w.key).map((w) => [w.key, w]))));
    }).catch(() => {
    }));
    if (C(), !i) return () => {
      b = !1;
    };
    const Z = setInterval(C, 5e3);
    return () => {
      b = !1, clearInterval(Z);
    };
  }, [c, i]);
  const Ie = F && !(q !== null && !q.has(F)) ? F : null;
  V(() => {
    Ho(Ie);
  }, [Ie]);
  const x = lt(
    () => {
      var b;
      return (((b = o == null ? void 0 : o.frontier) == null ? void 0 : b.tiles) ?? []).filter((C) => C.sessionKey && (o == null ? void 0 : o.sessions[C.sessionKey]));
    },
    [o]
  );
  V(() => {
    if (!x.length) {
      se({}), ue({});
      return;
    }
    let b = !0;
    const C = (w) => {
      const A = (w == null ? void 0 : w.content) ?? (w == null ? void 0 : w.text), W = typeof A == "string" ? A : Array.isArray(A) ? A.map((oe) => typeof oe == "string" ? oe : (oe == null ? void 0 : oe.text) ?? "").join(" ") : null, j = W == null ? void 0 : W.replace(/\s+/g, " ").trim();
      return j ? j.slice(0, 140) : null;
    }, Z = async () => {
      let w = /* @__PURE__ */ new Map();
      try {
        const A = await c.get("/api/chat/slots");
        b && Array.isArray(A) && (w = new Map(A.filter((W) => W.key).map((W) => [W.key, W])));
      } catch {
      }
      Promise.all(x.map((A) => {
        const W = o.sessions[A.sessionKey], j = w.get(W);
        return c.get(`/api/chat/slots/${encodeURIComponent(W)}?limit=1`).then((oe) => {
          var Dt;
          const qe = (Dt = oe == null ? void 0 : oe.messages) == null ? void 0 : Dt[oe.messages.length - 1], re = (j == null ? void 0 : j.pending_approval) ?? (oe == null ? void 0 : oe.pending_approval), _e = (j == null ? void 0 : j.needs_input) ?? (oe == null ? void 0 : oe.needs_input), rt = (j == null ? void 0 : j.running) ?? (oe == null ? void 0 : oe.running), Wt = re ? "approval" : _e ? "input" : null, xn = { at: (qe == null ? void 0 : qe.ts) ?? null, line: qe && qe.role !== "user" ? C(qe) : null, needs: Wt }, Sn = Wt ? "attention" : rt ? "running" : A.state === "done" ? null : "waiting";
          return [A.number, Sn, xn];
        }).catch(() => null);
      })).then((A) => {
        if (!b) return;
        const W = {}, j = {};
        for (const oe of A)
          oe && (oe[1] && (W[oe[0]] = oe[1]), j[oe[0]] = oe[2]);
        se(W), ue(j);
      });
    };
    if (Z(), !i) return () => {
      b = !1;
    };
    const U = setInterval(Z, 5e3);
    return () => {
      b = !1, clearInterval(U);
    };
  }, [c, x, i, o]);
  const [B, pe] = lt(() => {
    const b = { ...M }, C = { ...ae };
    for (const Z of Object.keys((o == null ? void 0 : o.sessions) ?? {})) {
      const U = Z.match(/^(?:build|shape|review)-t(\d+)$/);
      if (!U) continue;
      const w = o.sessions[Z];
      if (!w || Le(w)) continue;
      const A = be[w], W = A != null && A.pending_approval ? "approval" : A != null && A.needs_input ? "input" : null;
      if (!W) continue;
      const j = Number(U[1]);
      b[j] = "attention", C[j] = { ...C[j] ?? { at: null, line: null }, needs: W };
    }
    return [b, C];
  }, [M, ae, be, o]), he = lt(() => {
    var A, W, j, oe, qe;
    if (!o) return [];
    const b = (re, _e) => ((re == null ? void 0 : re.decisions) ?? []).filter((rt) => Ct(rt) && !(_e && Et(_e, rt.id))).length, C = /* @__PURE__ */ new Set(), Z = [], U = (re) => {
      const _e = bt(re);
      C.has(_e) || (C.add(_e), Z.push(re));
    }, w = (re) => {
      var _e;
      return (_e = re.sessionKey) != null && _e.startsWith("review-t") ? { kind: "review", t: re.number } : re.lane === "deliver" ? { kind: "ticket", t: re.number } : { kind: "decision", t: re.number };
    };
    b(((A = o.sessionStates) == null ? void 0 : A.conductor) ?? o.state, o.sessions.conductor) && U({ kind: "column" });
    for (const re of ((W = o.frontier) == null ? void 0 : W.tiles) ?? [])
      re.state === "done" || !re.sessionKey || (b((j = o.sessionStates) == null ? void 0 : j[re.sessionKey], o.sessions[re.sessionKey]) || B[re.number] === "attention" || re.state === "you") && U(w(re));
    for (const re of ["plan", "review", "done", "intake", "shape", "grill"])
      o.sessions[re] && b((oe = o.sessionStates) == null ? void 0 : oe[re], o.sessions[re]) && U({ kind: "stage", column: re });
    return o.sessions["build-spec"] && b((qe = o.sessionStates) == null ? void 0 : qe["build-spec"], o.sessions["build-spec"]) && U({ kind: "spec" }), Z;
  }, [o, B]), v = he.length;
  V(() => {
    f == null || f(v);
  }, [v, f]), V(() => () => {
    f == null || f(0);
  }, [f]);
  const Q = (b, C) => {
    if (o) {
      if (o.sessions[b]) {
        E({ kind: "stage", column: b });
        return;
      }
      te(C, { kind: "stage", column: b });
    }
  }, we = () => Q("plan", "to-spec"), ye = () => Q("review", null), me = () => Q("done", "retro"), Ee = async () => {
    if (o) {
      _(!0), z("");
      try {
        o.column !== "done" && await ge.advance(e, t, !0, "done"), await ge.advance(e, t, !0, null), await gt(c, e, t, Object.values(o.sessions), null), h();
      } catch (b) {
        z(`Couldn't close it: ${xe(b)}`), _(!1);
      }
    }
  }, Pe = $e(!1);
  V(() => {
    if (!(o != null && o.closing) || !i || Pe.current) return;
    const b = o.closing.filter((C) => C.status === "closable");
    b.length && (Pe.current = !0, gt(c, e, t, b.map((C) => C.slot), F).then((C) => {
      const Z = b.filter((U) => C.includes(U.slot)).map((U) => U.key);
      return Z.length ? ge.sessionsClosed(e, t, Z).then(() => K()) : void 0;
    }).catch(() => {
    }).finally(() => {
      Pe.current = !1;
    }));
  }, [c, o, i, F]);
  const Ye = JSON.stringify(Object.values((o == null ? void 0 : o.replaced) ?? {}).flat());
  V(() => {
    const b = JSON.parse(Ye).filter((C) => !Le(C) && (q == null ? void 0 : q.has(C)));
    !i || !b.length || gt(c, e, t, b, F).catch(() => {
    });
  }, [c, Ye, q, i, e, t, F]);
  const He = JSON.stringify(To((o == null ? void 0 : o.closing) ?? []).filter((b) => !Le(b.slot)).map((b) => [b.key, b.slot]));
  V(() => {
    const b = JSON.parse(He);
    if (!i || !b.length) return;
    let C = !0;
    const Z = () => {
      Promise.all(b.map(
        ([w, A]) => c.get(`/api/chat/slots/${encodeURIComponent(A)}?limit=1`).then((W) => [w, Co(W)]).catch(() => null)
      )).then((w) => {
        if (!C) return;
        const A = Object.fromEntries(w.filter((W) => W && W[1]).map((W) => [W[0], W[1]]));
        Object.keys(A).length && ge.sessionsActivity(e, t, A).catch(() => {
        });
      });
    };
    Z();
    const U = setInterval(Z, 3e4);
    return () => {
      C = !1, clearInterval(U);
    };
  }, [c, He, i, e, t]);
  const We = $e(null), Ne = () => {
    var b, C;
    try {
      (C = (b = We.current) == null ? void 0 : b.contentWindow) == null || C.dispatchEvent(new Event("toggle-activity-panel"));
    } catch {
    }
  }, [Re, Be] = T(!1), [g, X] = T(0), J = Me((b) => X((C) => Math.abs(C - b) > 4 ? b : C), []), [Y, Ue] = T(128), Ce = Me((b) => Ue((C) => Math.abs(C - b) > 4 ? b : C), []);
  if (!o)
    return /* @__PURE__ */ n("div", { style: { flex: 1, padding: 24 }, children: d ? /* @__PURE__ */ n(Ke, { children: d }) : /* @__PURE__ */ n("span", { style: { ...G, fontSize: y.body }, children: "Loading…" }) });
  const De = ne ? ((Ht = o.sessionStates) == null ? void 0 : Ht[ne]) ?? null : o.state, Qe = (De == null ? void 0 : De.skillsUsed) ?? [], de = () => {
    if (I.kind !== "column") {
      E({ kind: "column" });
      return;
    }
    if (!he.length) return;
    const b = he.findIndex((C) => bt(C) === ne);
    E(he[(b + 1) % he.length]);
  }, Te = $ ? $.state === "done" : !!ce && Le(ce), je = I.kind === "column" ? De ?? o.state : De, it = (b) => {
    var Z, U;
    const C = b.match(/^(build|shape|review)-t(\d+)$/);
    if (C) {
      const w = (U = (Z = o.frontier) == null ? void 0 : Z.tiles) == null ? void 0 : U.find((W) => W.number === Number(C[2]));
      return `${C[1] === "review" ? "Review" : C[1] === "build" ? "Build" : "Shape"} #${C[2]}${w != null && w.title ? ` · ${w.title}` : ""}`;
    }
    return b === "build-spec" ? "Build: the spec" : b === "conductor" ? "Conductor" : dt[b] ?? b;
  }, vn = new Set((((Mt = o.frontier) == null ? void 0 : Mt.tiles) ?? []).filter((b) => b.state === "done" && b.sessionKey).map((b) => b.sessionKey)), wn = (() => {
    var Z, U;
    if (I.kind !== "column")
      return Te || !F ? [] : ((je == null ? void 0 : je.decisions) ?? []).map((w) => ({ slot: F, d: w }));
    const b = [], C = o.sessions.conductor;
    if (C && !Le(C)) for (const w of (je == null ? void 0 : je.decisions) ?? []) b.push({ slot: C, d: w });
    for (const w of Object.keys(o.sessions)) {
      if (w === "conductor" || vn.has(w)) continue;
      const A = o.sessions[w];
      if (!(!A || Le(A)))
        for (const W of ((U = (Z = o.sessionStates) == null ? void 0 : Z[w]) == null ? void 0 : U.decisions) ?? []) b.push({ slot: A, from: it(w), d: W });
    }
    return b;
  })(), kn = (() => {
    if (I.kind !== "column") return [];
    const b = /* @__PURE__ */ new Set(), C = [];
    for (const Z of Object.keys(o.sessions)) {
      const U = o.sessions[Z];
      if (!U || U === Ie || Le(U) || b.has(U)) continue;
      const w = be[U];
      if (!(w != null && w.pending_approval)) continue;
      b.add(U);
      const A = w.pending_approval_info;
      C.push({
        key: Z,
        slot: U,
        from: it(Z),
        tool: (A == null ? void 0 : A.tool) || "a tool call",
        input: A == null ? void 0 : A.tool_input,
        purpose: A == null ? void 0 : A.tool_purpose
      });
    }
    return C;
  })();
  return /* @__PURE__ */ a("div", { style: { flex: 1, minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column" }, children: [
    /* @__PURE__ */ n("style", { children: "@keyframes kipo-pulse{0%,100%{opacity:1}50%{opacity:.35}}.kipo-pulse{animation:kipo-pulse 1.2s ease-in-out infinite}" }),
    /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "6px 12px", borderBottom: "1px solid var(--border)", minWidth: 0 }, children: [
      /* @__PURE__ */ a("span", { style: { ...Se, fontSize: y.small, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }, title: o.title, children: [
        "#",
        o.number,
        " ",
        o.title
      ] }),
      (o.kind === "map" || o.mapIssue) && /* @__PURE__ */ n(
        "a",
        {
          href: `https://github.com/${o.repo}/issues/${o.kind === "map" ? o.number : o.mapIssue}`,
          target: "_blank",
          rel: "noreferrer",
          title: "Open the wayfinder map on GitHub",
          style: { textDecoration: "none", display: "inline-flex" },
          children: /* @__PURE__ */ n(kt, { kind: o.kind, map: o.kind === "map" ? o.number : o.mapIssue })
        }
      ),
      /* @__PURE__ */ n("span", { style: { flex: 1 } }),
      /* @__PURE__ */ n("span", { style: { ...G, fontSize: y.tiny, whiteSpace: "nowrap" }, title: o.repoPath, children: o.repo })
    ] }),
    P && /* @__PURE__ */ n("div", { style: { padding: "6px 12px 0" }, children: /* @__PURE__ */ n(Ke, { children: P }) }),
    (() => {
      var W;
      const b = /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "5px 16px", borderBottom: "1px solid var(--border)", minWidth: 0, minHeight: 30 }, children: [
        /* @__PURE__ */ n("span", { style: { ...F ? G : Se, fontSize: F ? y.small : y.body, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }, children: $ ? `#${$.number}${F ? "" : ` ${$.title}`}` : I.kind === "column" ? "Conductor" : o.title }),
        F && Qe.length > 0 && /* @__PURE__ */ n(Do, { skills: Qe }),
        /* @__PURE__ */ n("span", { style: { flex: 1 } }),
        $ && (o.frontier ? St(o.frontier.tiles, $.number).length > 1 : !1) && /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            onClick: () => Be((j) => !j),
            "aria-pressed": Re,
            title: "Show or hide this ticket's map — what it waits on and what it unblocks",
            "aria-label": "Show or hide the map",
            style: {
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              height: 24,
              padding: "0 8px",
              borderRadius: 6,
              background: Re ? "var(--bg-elevated)" : "transparent",
              color: Re ? "var(--text)" : "var(--muted)",
              cursor: "pointer",
              flexShrink: 0,
              fontSize: y.small,
              border: `1px solid ${Re ? "var(--border)" : "transparent"}`
            },
            children: [
              /* @__PURE__ */ n(On, { size: 14 }),
              " Map"
            ]
          }
        ),
        F && /* @__PURE__ */ n(
          "button",
          {
            type: "button",
            onClick: Ne,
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
            onMouseEnter: (j) => {
              j.currentTarget.style.background = "var(--bg-hover, var(--bg-elevated))", j.currentTarget.style.color = "var(--text)";
            },
            onMouseLeave: (j) => {
              j.currentTarget.style.background = "transparent", j.currentTarget.style.color = "var(--muted)";
            },
            children: /* @__PURE__ */ n(En, { size: 15 })
          }
        )
      ] }), C = $ && ($.state === "you" || $.state === "afk"), Z = !!F && q !== null && !q.has(F), U = F && Z ? /* @__PURE__ */ n(So, { slot: F, active: i, ended: !0 }) : F ? (
        // The card sits `composerH` up, so the transcript must clear the
        // composer, the card, and a gap above it.
        /* @__PURE__ */ n(
          Mo,
          {
            slotKey: F,
            frameRef: We,
            padBottom: g ? Y + g + 24 : 0,
            onComposerH: Ce
          },
          F
        )
      ) : $ ? (
        // No live conversation: the ticket's own details fill the centre
        // (where the chat would be), since there's no chat and no panel.
        /* @__PURE__ */ a("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", scrollbarWidth: "thin" }, children: [
          C && /* @__PURE__ */ a("div", { style: { display: "flex", gap: 10, alignItems: "center", justifyContent: "center", padding: "16px", borderBottom: "1px solid var(--border)" }, children: [
            /* @__PURE__ */ n(Ae, { primary: !0, disabled: D, onClick: () => te(m($)), children: D ? "Starting…" : ((W = yn[$.type]) == null ? void 0 : W.action) ?? "Start this ticket" }),
            en($, null).map((j) => /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                disabled: D,
                onClick: () => te(j.skill),
                title: Rt[j.skill],
                style: { background: "transparent", padding: 0, color: "var(--accent)", cursor: D ? "default" : "pointer", fontSize: y.small },
                children: [
                  "/",
                  j.skill,
                  " ",
                  /* @__PURE__ */ n("span", { style: G, children: j.label })
                ]
              },
              j.skill
            ))
          ] }),
          /* @__PURE__ */ n(Ro, { detail: o, tile: $ })
        ] })
      ) : /* @__PURE__ */ n(
        Wo,
        {
          detail: o,
          focus: I,
          ticket: ie,
          tile: null,
          starting: D,
          onStart: () => te(null),
          alternatives: en(null, I.kind === "column" ? o.column : null),
          onSkill: (j) => te(j)
        }
      ), w = $ && o.frontier ? St(o.frontier.tiles, $.number) : [], A = r ? Hn(
        /* @__PURE__ */ n(
          co,
          {
            detail: o,
            statuses: B,
            activity: pe,
            busy: ee || D,
            selectedKey: ne,
            embedded: !0,
            compact: s,
            onOpenTile: H,
            onOpenConversation: (j) => E(j === "build-spec" ? { kind: "spec" } : /^review-t\d+$/.test(j) ? { kind: "review", t: Number(j.slice(8)) } : { kind: "stage", column: j }),
            onSelectConductor: () => E({ kind: "column" }),
            onJumpQuestions: de,
            onHandover: we,
            onReview: ye,
            onRetro: me,
            onClose: Ee
          }
        ),
        r
      ) : null;
      return /* @__PURE__ */ a("div", { style: { flex: 1, minHeight: 0, display: "flex" }, children: [
        A,
        /* @__PURE__ */ a("section", { style: { flex: "1 1 0", minWidth: 360, minHeight: 0, display: "flex", flexDirection: "column" }, children: [
          b,
          $ && w.length > 1 && Re && /* @__PURE__ */ a(ve, { children: [
            /* @__PURE__ */ a("div", { ref: k.ref, style: { ...k.style }, children: [
              /* @__PURE__ */ n("div", { style: { padding: "6px 16px 0", fontSize: y.tiny, fontWeight: 700, letterSpacing: ".05em", textTransform: "uppercase", color: "var(--muted)" }, children: "Where it sits" }),
              /* @__PURE__ */ n(ko, { tiles: w, focus: $.number, onOpen: H, labeled: !0, dimOthers: !1, statuses: M, down: !0 })
            ] }),
            /* @__PURE__ */ n(
              cn,
              {
                direction: "horizontal",
                label: "Resize the ticket's map and its conversation",
                onDrag: k.onDrag,
                onReset: k.reset
              }
            )
          ] }),
          /* @__PURE__ */ a("div", { style: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column", position: "relative" }, children: [
            U,
            /* @__PURE__ */ n(
              $o,
              {
                repo: e,
                number: t,
                items: wn,
                prompts: kn,
                onOpenPrompt: (j) => E(tn(j) ?? { kind: "column" }),
                onError: z,
                onSize: J,
                bottomOffset: Y + 10
              },
              ne ?? "none"
            )
          ] })
        ] })
      ] });
    })()
  ] });
}
function Zt(e) {
  const t = (h) => typeof h == "string" && /(^|_)kipo-/.test(h), i = (h) => h === e || h.endsWith(`_${e}`), r = (h) => t(h) ? h : h && typeof h == "object" && t(h.key) ? h.key : null, s = (h) => {
    let u = !1;
    if (Array.isArray(h))
      for (let f = h.length - 1; f >= 0; f--) {
        const c = r(h[f]);
        c !== null && !i(c) ? (h.splice(f, 1), u = !0) : s(h[f]) && (u = !0);
      }
    else if (h && typeof h == "object")
      for (const f of Object.values(h)) s(f) && (u = !0);
    return u;
  };
  for (const h of [window.localStorage, window.sessionStorage])
    try {
      for (const u of Object.keys(h)) {
        const f = h.getItem(u);
        if (!f || !f.includes("kipo-") || f[0] !== "[" && f[0] !== "{") continue;
        let c;
        try {
          c = JSON.parse(f);
        } catch {
          continue;
        }
        s(c) && h.setItem(u, JSON.stringify(c));
      }
    } catch {
    }
}
function Ao(e) {
  const t = [...e.querySelectorAll("[data-session-window]")];
  if (t.length < 2) {
    for (const s of t) s.style.display === "none" && (s.style.display = "");
    return !1;
  }
  const i = t[t.length - 1];
  let r = !1;
  for (const s of t) {
    const h = s === i ? "" : "none";
    s.style.display !== h && (s.style.display = h, r = !0);
  }
  return r;
}
let Oo = 0;
const Eo = () => ++Oo;
let $t = null;
function Ho(e) {
  $t = e, nt();
}
function nt() {
  try {
    const e = [...document.querySelectorAll("iframe[data-kipo-frame]")];
    let t = null, i = -1;
    if ($t !== null)
      for (const r of e) {
        if (r.getAttribute("data-kipo-frame") !== $t) continue;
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
function Mo({ slotKey: e, frameRef: t, padBottom: i = 0, onComposerH: r }) {
  const s = `/popout/chat?sid=${encodeURIComponent(e)}`, h = $e(null), u = $e(i);
  u.current = i;
  const f = Me(() => {
    var l;
    try {
      const o = (l = t.current) == null ? void 0 : l.contentDocument;
      if (!o) return;
      let p = o.getElementById("kipo-qcard-css");
      !p && o.head && (p = o.createElement("style"), p.id = "kipo-qcard-css", o.head.appendChild(p));
      const d = u.current ? ".followup-chip{display:none !important}" : "";
      if (p && p.textContent !== d && (p.textContent = d), r) {
        const z = o.querySelector('[data-testid="composer-dock-root"]') ?? o.querySelector('[data-testid="composer-dock"]'), I = z ? Math.round(z.getBoundingClientRect().height) : 0;
        I > 0 && r(I);
      }
      let O = h.current;
      if (!O || !O.isConnected || O.ownerDocument !== o) {
        const z = o.defaultView;
        O = [...o.querySelectorAll("div")].filter((E) => {
          if (E.clientHeight < 200) return !1;
          const D = z == null ? void 0 : z.getComputedStyle(E);
          return !!D && (D.overflowY === "auto" || D.overflowY === "scroll");
        }).sort((E, D) => D.clientHeight - E.clientHeight)[0] ?? null, h.current = O;
      }
      if (!O) return;
      const P = u.current ? `${u.current}px` : "";
      O.style.paddingBottom !== P && (O.style.paddingBottom = P);
    } catch {
    }
  }, [t]);
  V(() => {
    f();
  }, [f, i]), V(() => {
    Zt(e);
  }, [e]), V(() => {
    const l = t.current;
    return l && l.setAttribute("data-kipo-gen", String(Eo())), nt(), () => {
      requestAnimationFrame(nt);
    };
  }, [e, t]);
  const c = () => {
    var o;
    const l = t.current;
    try {
      const p = (o = l == null ? void 0 : l.contentWindow) == null ? void 0 : o.location.pathname;
      if (l && p && !p.startsWith("/popout/chat")) {
        l.src = s;
        return;
      }
      const d = l == null ? void 0 : l.contentDocument;
      if (d && !d.getElementById("kipo-popout-css")) {
        const O = d.createElement("style");
        O.id = "kipo-popout-css", O.textContent = [
          '[title*="main window" i]',
          '[aria-label*="main window" i]',
          '[title*="split view" i]',
          '[aria-label*="split view" i]',
          '[aria-label="Close panel"]',
          '[title="Close panel"]'
        ].join(",") + "{display:none !important}", d.head.appendChild(O);
      }
    } catch {
    }
  };
  return V(() => {
    const l = [];
    let o = Date.now(), p = 0, d = 0;
    const O = window.setInterval(() => {
      var z, I;
      const P = t.current;
      try {
        const E = (z = P == null ? void 0 : P.contentWindow) == null ? void 0 : z.location.pathname;
        if (P && E && !E.startsWith("/popout/chat")) {
          const N = Date.now();
          for (; l.length && N - l[0] > 6e5; ) l.shift();
          l.length < 5 && (l.push(N), Zt(e), P.src = s);
          return;
        }
        nt();
        const D = P == null ? void 0 : P.contentDocument;
        if (D && Ao(D), P && D && D.readyState === "complete" && Date.now() - o > 6e3) {
          const N = !!(D.querySelector('[data-testid="composer-dock-root"]') ?? D.querySelector('[data-testid="composer-dock"]')), ee = (((I = D.body) == null ? void 0 : I.innerText) ?? "").trim().length > 0;
          N || !ee ? p = 0 : p ? Date.now() - p > 4e3 && d < 2 && (d += 1, p = 0, o = Date.now(), P.src = s) : p = Date.now();
        }
      } catch {
      }
      u.current && f();
    }, 2e3);
    return () => window.clearInterval(O);
  }, [s, e, t, f]), /* @__PURE__ */ n(
    "iframe",
    {
      ref: t,
      src: s,
      title: "The session in Kiro's chat",
      onLoad: c,
      "data-kipo-frame": e,
      style: { flex: 1, minHeight: 0, width: "100%", border: 0, background: "var(--bg)" }
    }
  );
}
const yn = {
  grilling: { what: "Grill", action: "Start the grill", body: "An interview with you to settle this decision. It updates GLOSSARY.md and the ADRs as answers land." },
  prototype: { what: "Prototype", action: "Start a prototype", body: "Throwaway code or an outline to react to, so the decision gets made against something concrete." },
  research: { what: "Research", action: "Run the research", body: "The agent reads primary sources and leaves a cited note on a research branch. No HITL (human-in-the-loop) step." },
  task: { what: "Task", action: "Start this task", body: "Work that has to happen before a decision can be made. The agent does what it can and hands you a checklist for the rest." },
  build: { what: "Build", action: "Implement this ticket", body: "/implement builds this ticket test-first in its own conversation, then reviews it." },
  issue: { what: "Issue", action: "Triage it", body: "A follow-up filed on the map. Triage moves it to an agent-ready brief, or asks you what it needs." }
};
function Wo({ detail: e, focus: t, ticket: i, tile: r, starting: s, onStart: h, alternatives: u, onSkill: f }) {
  let c, l, o;
  if (r) {
    const p = yn[r.type];
    r.state === "done" ? (c = "Closed", l = r.sessionKey ? "Its conversation was closed when the ticket was. How it ended is on the right." : "How it ended is on the right.", o = null) : r.state === "blocked" ? (c = `Waiting on ${r.blockedBy.map((d) => `#${d}`).join(", ")}`, l = "It can start once those are closed.", o = null) : r.state === "review" ? (c = "In review", l = "Its PR is open. The effort's Review merges it once it's clean.", o = null) : (c = "No conversation yet", l = `${r.who === "you" ? "HITL (human in the loop): it needs you." : "Agent (AFK, away from keyboard): an agent can take it on its own."} ${p.body}`, o = p.action);
  } else if (t.kind === "ticket")
    i != null && i.blockedBy.length ? (c = `#${t.t} is waiting on ${i.blockedBy.map((p) => `#${p}`).join(", ")}`, l = "It can start once those are closed.", o = null) : (i == null ? void 0 : i.state) === "CLOSED" ? (c = `#${t.t} is closed`, l = "Nothing left to build on this ticket.", o = null) : (c = `Build #${t.t}`, l = "/implement builds this one ticket test-first in a fresh conversation, then reviews it.", o = "Implement this ticket");
  else if (t.kind === "spec")
    c = "Implement the whole spec", l = "/implement-spec builds every unblocked ticket in parallel on one integration branch, then one review.", o = "Run /implement-spec";
  else if (t.kind === "review")
    c = `Review #${t.t}`, l = "kipo-review reviews this ticket's PR, fixes what it finds, and merges it if it's a two-way door.", o = "Review this ticket";
  else if (t.kind === "decision")
    c = `Decision #${t.t}`, l = "Work through this decision ticket from the map in its own conversation.", o = "Start this decision";
  else if (t.kind === "column")
    c = "The conductor is starting", l = "KiPo starts it in the background within a minute, and keeps it and its sessions moving whether or not this page is open. It reads the frontier from GitHub, starts one stage-skill conversation per open thread, and asks you in one batched message.", o = null;
  else {
    const p = t.column, d = p === "plan" && e.sessions.grill;
    c = `${dt[p]} hasn't started`, l = d ? "Plan continues the Grill conversation, so the spec and tickets are written with everything it learned." : `${Wn[p]}`, o = d ? "Continue in the Grill conversation" : `Start ${dt[p]}`;
  }
  return /* @__PURE__ */ n("div", { style: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }, children: /* @__PURE__ */ a("div", { style: { maxWidth: 400, textAlign: "center" }, children: [
    /* @__PURE__ */ n("div", { style: { ...Se, fontSize: y.title }, children: c }),
    /* @__PURE__ */ n("div", { style: { ...G, fontSize: y.body, margin: "6px 0 14px", lineHeight: 1.5 }, children: l }),
    /* @__PURE__ */ n("div", { style: { display: "flex", gap: 10, justifyContent: "center", alignItems: "center" }, children: o && /* @__PURE__ */ n(Ae, { primary: !0, disabled: s, onClick: h, children: s ? "Starting…" : o }) }),
    o && u.map((p) => /* @__PURE__ */ a("div", { style: { marginTop: 10, fontSize: y.small }, children: [
      /* @__PURE__ */ n("span", { style: G, children: "or " }),
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          disabled: s,
          onClick: () => f(p.skill),
          title: Rt[p.skill],
          style: { background: "transparent", padding: 0, color: "var(--accent)", cursor: s ? "default" : "pointer", fontSize: y.small },
          children: [
            "/",
            p.skill
          ]
        }
      ),
      /* @__PURE__ */ a("span", { style: G, children: [
        " ",
        p.label
      ] })
    ] }, p.skill))
  ] }) });
}
function en(e, t) {
  return (e ? e.type === "grilling" : t === "grill") ? [{ skill: "grill-me", label: "without writing docs" }] : [];
}
function Do({ skills: e }) {
  return /* @__PURE__ */ a("span", { style: { ...G, fontSize: y.tiny, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }, children: [
    "Running",
    " ",
    e.map((t, i) => /* @__PURE__ */ a("span", { children: [
      i > 0 && " · ",
      /* @__PURE__ */ n("span", { title: Rt[t] ?? t, style: { color: "var(--text)", cursor: "help" }, children: t })
    ] }, t))
  ] });
}
function tn(e) {
  const t = /^(build|shape|review)-t(\d+)$/.exec(e);
  return t ? { kind: t[1] === "build" ? "ticket" : t[1] === "shape" ? "decision" : "review", t: Number(t[2]) } : e === "build-spec" ? { kind: "spec" } : ["intake", "shape", "grill", "plan", "review", "done"].includes(e) ? { kind: "stage", column: e } : null;
}
function qo() {
  const e = $n(), t = (e == null ? void 0 : e.active) !== !1, i = It(), [r, s] = T(() => Ze("initiatives")), [h, u] = T(() => Ze("repos")), [f, c] = T(!1), [l, o] = T(""), [p, d] = T(() => {
    const m = Ze("main");
    return !m || !["new", "initiative"].includes(m.kind) ? null : m.kind === "initiative" ? { ...m, autoStart: void 0 } : m;
  });
  V(() => {
    p && et("main", p);
  }, [p]);
  const [O, P] = an("rail", 300, 168, 620), [z, I] = T(null), [E, D] = T(() => localStorage.getItem("kipo.railOpen") !== "0"), N = (m) => {
    D(m), localStorage.setItem("kipo.railOpen", m ? "1" : "0");
  };
  V(() => {
    Un(i).catch(() => {
    });
  }, [i]);
  const [ee, _] = T(""), k = Me(() => {
    ge.listInitiatives().then((m) => {
      var H;
      s(m.initiatives), et("initiatives", m.initiatives), u(m.repos ?? []), et("repos", m.repos ?? []), o(""), _((H = m.errors) != null && H.length ? `GitHub is refusing calls for ${m.errors.length === 1 ? m.errors[0].repo.split("/").pop() : `${m.errors.length} repos`} (rate limit?) — showing the last known maps.` : "");
    }).catch((m) => o(xe(m)));
  }, []);
  V(() => {
    if (k(), !t) return;
    const m = setInterval(k, 15e3);
    return () => clearInterval(m);
  }, [k, t]), V(() => {
    if (r === null) return;
    const m = (p == null ? void 0 : p.kind) === "initiative" && !r.some(($) => $.repo === p.repo && $.number === p.number);
    if (p && !m) return;
    const H = r[0];
    d(H ? { kind: "initiative", repo: H.repo, number: H.number } : { kind: "new" });
  }, [r, p]);
  const K = (m, H) => d({ kind: "initiative", repo: m.repo, number: m.number, autoStart: H }), S = (m) => {
    s((H) => (H ?? []).filter(($) => !($.repo === m.repo && $.number === m.number))), ge.hide(m.repo, m.number).then(k).catch((H) => {
      o(xe(H)), k();
    });
  }, L = (m) => {
    s((H) => (H ?? []).filter(($) => !($.repo === m.repo && $.number === m.number))), ge.removeInitiative(m.repo, m.number).then(k).catch((H) => {
      o(xe(H)), k();
    });
  }, ne = (m) => {
    u((H) => (H ?? []).filter(($) => $.slug !== m)), s((H) => (H ?? []).filter(($) => $.repo !== m)), ge.removeRepo(m).then(k).catch((H) => {
      o(xe(H)), k();
    });
  }, ce = (m, H) => {
    Promise.allSettled(H.map(($) => ge.unhide(m, $))).then(k);
  }, F = (p == null ? void 0 : p.kind) === "initiative" ? `${p.repo}#${p.number}` : null, [ie, te] = T(0), fe = Me((m) => te(m), []);
  return /* @__PURE__ */ a("div", { style: { flex: 1, minHeight: 0, minWidth: 0, overflow: "hidden", display: "flex", background: "var(--bg)", color: "var(--text)" }, children: [
    E ? /* @__PURE__ */ a(ve, { children: [
      /* @__PURE__ */ n(
        mo,
        {
          width: O,
          onCollapse: () => N(!1),
          items: r,
          repos: h,
          error: l,
          notice: ee,
          selected: F,
          attention: ie,
          spineSlot: I,
          onNew: () => d({ kind: "new" }),
          onAddRepo: () => c(!0),
          onRemoveRepo: ne,
          onRestore: ce,
          onSelect: (m) => K(m),
          onHide: S,
          onRemove: L
        }
      ),
      /* @__PURE__ */ n(cn, { direction: "vertical", label: "Resize the effort list", onDrag: (m) => P((H) => H + m), onReset: () => P(228) })
    ] }) : /* @__PURE__ */ n(
      bo,
      {
        items: r,
        selected: F,
        attention: ie,
        onNew: () => d({ kind: "new" }),
        onSelect: (m) => K(m),
        onExpand: () => N(!0)
      }
    ),
    /* @__PURE__ */ a("main", { style: { flex: 1, minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column", overflowX: "auto" }, children: [
      (p == null ? void 0 : p.kind) === "new" && /* @__PURE__ */ n("div", { style: { flex: 1, minHeight: 0, overflowY: "auto", padding: "40px 24px" }, children: /* @__PURE__ */ n(
        vo,
        {
          onStarted: (m) => {
            s((H) => [m, ...(H ?? []).filter(($) => !($.repo === m.repo && $.number === m.number))]), K(m, !0), k();
          },
          onCancel: r && r.length ? () => d(r[0] ? { kind: "initiative", repo: r[0].repo, number: r[0].number } : { kind: "new" }) : void 0
        }
      ) }),
      (p == null ? void 0 : p.kind) === "initiative" && /* @__PURE__ */ n(
        zo,
        {
          repo: p.repo,
          number: p.number,
          autoStart: p.autoStart,
          active: t,
          spineHost: E ? z : null,
          spineCompact: O < 340,
          onChanged: k,
          onRemoved: () => {
            k(), d(null);
          },
          onNeeds: fe
        },
        `${p.repo}#${p.number}`
      )
    ] }),
    f && /* @__PURE__ */ n(Bn, { onAdded: k, onClose: () => c(!1) })
  ] });
}
export {
  qo as default
};
