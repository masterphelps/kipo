"""KiPo's background driver: keeps every effort moving with no page open.

The page used to do this while it was open on an effort: start the sessions the
conductor dispatched, restart one whose seed never went out, tell the conductor
what changed (frontier, reports, wakes) and wake stalled sessions. Now an app
cron does it, in two halves, because each half can do only one part:

* **This module, in KiPo's backend** (always running, the only process that may
  write ``data/trusted``) decides. Every ``TICK_S`` it reads each driven
  effort's detail, records any session it opens (``Initiatives.session``), and
  writes the session calls to make into ``data/driver/plan.json``.
* **``crons/driver.py``, KiPo's own app cron** (declared in app.json), carries
  them out: ``ctx.open_session`` and ``ctx.send_to_session``. It writes each
  call's outcome to ``data/driver/results.json``, which this module reads back
  on its next tick (the session started; the wake went out; the conductor has
  heard about these changes).

Kiro Crew lets a cron message only sessions it opened itself (``not_creator``),
so the driver opens every session it needs to wake: the conductor too. An
effort whose conductor the page opened gets a fresh one from the driver, once
(``Initiatives.session(mode="conductor", replace=True)``). A stage session the
page opened can't be woken; such a wake is recorded all the same, so after two
the session is stuck and the conductor replaces it with one the driver owns.

Per-effort state, in ``data/driver/state.json`` under ``"<repo>#<n>"``:
``owned`` (slots the driver opened), ``dispatched`` (queue entries handled),
``restarted`` (slots restarted), ``saw`` (the frontier signature the conductor
last heard), ``reportsSent`` (the last report id relayed), ``woke`` (stall ids
woken), ``notes`` (wake notes not yet relayed) and ``pending`` (action ids out
with the cron, and when).
"""
import datetime
import json
import os
import threading
import time

from . import closing

TICK_S = 30
PENDING_TTL_S = 600     # an action the cron hasn't answered in this long is planned again
KEEP = 400
WAKE_TEXT = ("[KiPo] Carry on: {why}. Re-read your ticket, its PR and comments, and your state file, "
             "then continue from where you stopped; report when you finish or block.")
FOLDER = "KiPo"
STAGE_COLUMNS = ("intake", "shape", "grill", "plan", "review", "done")


def _now():
    return datetime.datetime.now(datetime.timezone.utc)


def _iso(when):
    return when.strftime("%Y-%m-%dT%H:%M:%SZ")


def dispatch_id(e):
    """The page's dispatchId: ticket or stage, skill and time."""
    return f"{e.get('ticket') if e.get('ticket') is not None else e.get('stage')}" \
           f"{'/' + e['skill'] if e.get('skill') else ''}@{e.get('at')}"


def dispatch_starts(queue, seen, tiles, sessions, prs=(), unstarted=()):
    """The page's dispatchStarts (ui/src/dispatch.ts), in Python: what to start
    from the conductor's queue. ``(fresh ids, starts)``; each start is
    ``{id, kind: tile|review|stage, ticket?, lane?, column?, skill, replace?}``."""
    fresh, out = [], []
    unstarted = set(unstarted)

    def target(e, key):
        slot = sessions.get(key) if key else None
        if not slot:
            return ""            # start it as new
        if e.get("replace") == slot or key in unstarted:
            return slot          # replace that one
        return None              # it exists: skip

    def open_pr_names(t):
        return any(p.get("state") == "OPEN" and (t in (p.get("tickets") or []) or t in (p.get("refs") or []))
                   for p in prs)

    for e in queue or []:
        if not isinstance(e, dict):
            continue
        i = dispatch_id(e)
        if i in seen or i in fresh:
            continue
        fresh.append(i)
        if e.get("ticket") is not None:
            t = next((x for x in tiles if x.get("number") == e["ticket"]), None)
            if not t:
                continue
            review = e.get("skill") == "kipo-review"
            if t.get("state") in ("done", "blocked") and not (review and open_pr_names(t["number"])):
                continue
            if review:
                slot = target(e, f"review-t{t['number']}")
                if slot is not None:
                    out.append({"id": i, "kind": "review", "ticket": t["number"], "skill": None, "replace": slot})
            else:
                slot = target(e, t.get("sessionKey"))
                if slot is not None:
                    skill = e.get("skill") if e.get("skill") and not e["skill"].startswith("kipo-") else None
                    out.append({"id": i, "kind": "tile", "ticket": t["number"], "lane": t.get("lane"),
                                "type": t.get("type"), "skill": skill, "replace": slot})
        elif e.get("stage"):
            slot = target(e, e["stage"])
            if slot is not None:
                skill = e.get("skill") if e.get("skill") and e["skill"] != f"kipo-{e['stage']}" else None
                out.append({"id": i, "kind": "stage", "column": e["stage"], "skill": skill, "replace": slot})
    return fresh, out


def tile_skill(lane, kind):
    if lane == "deliver":
        return "implement"
    return {"research": "research", "prototype": "prototype", "issue": "triage"}.get(kind)


def frontier_sig(detail):
    tiles = [[t["number"], t["state"]] for t in (detail.get("frontier") or {}).get("tiles") or []]
    prs = [[p["number"], p["state"]] for p in detail.get("prs") or [] if "number" in p]
    stuck = [r["key"] for r in detail.get("closing") or [] if (r.get("stall") or {}).get("state") == "stuck"]
    return {"t": tiles, "p": prs, **({"s": stuck} if stuck else {})}


def sig_changes(was, now):
    out = []
    before = {n: s for n, s in was.get("t") or []}
    pr_before = {n: s for n, s in was.get("p") or []}
    for n, s in now.get("t") or []:
        if before.get(n) != s:
            out.append(f"#{n} {before.get(n, 'new')} → {s}")
    for n, s in now.get("p") or []:
        if pr_before.get(n) != s:
            out.append(f"PR #{n} {str(pr_before.get(n, 'new')).lower()} → {str(s).lower()}")
    for k in now.get("s") or []:
        if k not in (was.get("s") or []):
            out.append(f"{k} stuck (woken twice, no answer)")
    return out


def _report_line(r):
    items = f" ({'; '.join(r.get('items') or [])})" if r.get("items") else ""
    return f"{r.get('from') or r.get('session')} {r.get('event')}: {r.get('text')}{items}"


class Driver:
    def __init__(self, ini, storage, now=_now):
        self.ini = ini
        self.storage = storage
        self.now = now
        self._lock = threading.Lock()

    # -- files ---------------------------------------------------------------

    def _path(self, name):
        return os.path.join(self.storage.data_dir, "driver", name)

    def _read(self, name, default):
        try:
            with open(self._path(name), encoding="utf-8") as fh:
                data = json.load(fh)
        except (OSError, ValueError):
            return default
        return data if isinstance(data, type(default)) else default

    def _write(self, name, data):
        p = self._path(name)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        tmp = p + ".tmp"
        with open(tmp, "w", encoding="utf-8") as fh:
            json.dump(data, fh, indent=1)
        os.replace(tmp, p)

    # -- which efforts -------------------------------------------------------

    def efforts(self):
        """Every effort KiPo has a session for, plus those marked to drive
        (a new effort, before its conductor exists)."""
        keys = set(self.storage._sessions().keys()) | set(self._read("efforts.json", []))
        out = []
        for key in sorted(keys):
            repo, _, n = str(key).rpartition("#")
            if repo and n.isdigit() and int(n) not in (self.storage.hidden(repo) or []):
                out.append((repo, int(n)))  # a hidden effort is parked: never driven
        return out

    def drive(self, repo, number):
        """Mark a new effort to drive (its conductor starts on the next tick)."""
        with self._lock:
            keys = self._read("efforts.json", [])
            key = f"{repo}#{number}"
            if key not in keys:
                self._write("efforts.json", keys + [key])

    def _undrive(self, key, state):
        keys = self._read("efforts.json", [])
        if key in keys:
            self._write("efforts.json", [k for k in keys if k != key])
        state.setdefault("done", {})[key] = _iso(self.now())

    # -- one tick ------------------------------------------------------------

    def tick(self):
        with self._lock:
            state = self._read("state.json", {})
            self._apply_results(state)
            self._migrate(state)
            actions = []
            for repo, n in self.efforts():
                key = f"{repo}#{n}"
                if key in state.get("done", {}):
                    continue
                try:
                    detail = self.ini.detail(repo, n)
                except Exception:  # noqa: BLE001 - one effort's GitHub trouble never stops the rest
                    continue
                st = state.setdefault(key, {})
                # A wayfinder map opened in KiPo (it has sessions, or was marked
                # to drive) runs under its conductor like an effort does.
                if detail.get("issueState") == "CLOSED":
                    self._undrive(key, state)
                    continue
                try:
                    actions += self.plan_effort(repo, n, detail, st)
                except Exception:  # noqa: BLE001
                    continue
            # Keep the actions still out with the cron, plus the new ones.
            prev = self._read("plan.json", {}).get("actions") or []
            pending = {i for s in state.values() if isinstance(s, dict) for i in (s.get("pending") or {})}
            kept = [a for a in prev if a.get("id") in pending and all(a["id"] != b["id"] for b in actions)]
            self._write("plan.json", {"at": _iso(self.now()), "actions": kept + actions})
            self._write("state.json", state)
            return kept + actions

    STATE_VERSION = 2

    def _migrate(self, state):
        """v1 (0.3.0) opened conductors under the agent's file stem
        (kipo--kipo-conductor), which Kiro Crew can't resolve: they never ran a
        turn. Forget them as owned, so each effort gets one that can."""
        if state.get("_v") == self.STATE_VERSION:
            return
        for key, st in state.items():
            if isinstance(st, dict) and "#" in key:
                st["owned"] = [s for s in st.get("owned") or [] if "-conductor" not in s]
                st.pop("lastConductor", None)
        state["_v"] = self.STATE_VERSION

    # -- results from the cron -------------------------------------------------

    def _apply_results(self, state):
        results = self._read("results.json", {})
        applied = state.setdefault("_applied", [])
        for aid, res in results.items():
            if aid in applied or not isinstance(res, dict):
                continue
            applied.append(aid)
            plan = res.get("action") if isinstance(res.get("action"), dict) else None
            if not plan:
                continue
            key = f"{plan.get('repo')}#{plan.get('number')}"
            st = state.setdefault(key, {})
            (st.get("pending") or {}).pop(aid, None)
            ok = res.get("result") == "ok"
            foreign = res.get("result") == "not_creator"
            self._effect(plan, st, ok, foreign, res.get("slot"))
        # Only the cron writes results.json (it drops outcomes whose action has
        # left the plan), so two writers never race on it.
        state["_applied"] = applied[-KEEP:]

    def _effect(self, a, st, ok, foreign, slot):
        repo, n = a.get("repo"), a.get("number")
        after = a.get("after") or {}
        if a["op"] == "open":
            if ok:
                actual = slot or a.get("name")
                st["owned"] = (st.get("owned") or []) + [actual]
                if actual != a.get("name"):
                    try:
                        self.storage.record_session(repo, n, a["key"], actual)
                    except Exception:  # noqa: BLE001 - a name KiPo doesn't give: keep the planned one
                        pass
                try:
                    self.storage.mark_seeded(repo, n, a["key"])
                except Exception:  # noqa: BLE001
                    pass
            return
        # A send.
        if "saw" in after and ok:
            st["saw"] = after["saw"]
        if "reportsSent" in after and ok:
            st["reportsSent"] = max(int(st.get("reportsSent") or 0), int(after["reportsSent"]))
        if after.get("clearNotes") and ok:
            st["notes"] = (st.get("notes") or [])[int(after["clearNotes"]):]
        if foreign and a.get("key") == "conductor":
            # The page opened this conductor: the driver opens its own next tick.
            st["owned"] = [s for s in st.get("owned") or [] if s != a.get("slot")]
        wake = after.get("wake")
        if wake and (ok or foreign):
            why = wake.get("why") or ""
            if foreign:
                why += " (opened by the page; KiPo's background driver can't wake it)"
            st["woke"] = ((st.get("woke") or []) + [f"{wake['key']}/{wake['stall']}"])[-KEEP:]
            st["notes"] = (st.get("notes") or []) + [f"[KiPo] Woke {wake['key']}: {why}" if ok
                                                      else f"[KiPo] Couldn't wake {wake['key']}: {why}"]
            try:
                self.ini.record_wake(repo, n, wake["key"], wake["stall"], why)
            except Exception:  # noqa: BLE001
                pass

    # -- planning ---------------------------------------------------------------

    def _pending(self, st, aid):
        at = (st.get("pending") or {}).get(aid)
        if not at:
            return False
        try:
            when = datetime.datetime.fromisoformat(at.replace("Z", "+00:00"))
        except ValueError:
            return False
        return (self.now() - when).total_seconds() < PENDING_TTL_S

    def _out(self, st, action):
        st.setdefault("pending", {})[action["id"]] = _iso(self.now())
        return action

    def _open(self, repo, n, detail, st, aid, res, title):
        return self._out(st, {
            "id": aid, "op": "open", "repo": repo, "number": n, "key": res["key"],
            "name": res["slotName"], "title": title, "agent": res.get("agent") or "",
            "message": res["seed"], "folder": [FOLDER, repo.split("/")[-1] or repo],
            "existing": bool(res.get("existing")),
        })

    def plan_effort(self, repo, n, detail, st):
        out = []
        title = detail.get("title") or f"#{n}"
        sessions = detail.get("sessions") or {}
        owned = set(st.get("owned") or [])
        conductor = sessions.get("conductor")
        # Anything of this effort still out with the cron: wait for it.
        busy = any(self._pending(st, i) for i in (st.get("pending") or {}))

        # 1. The conductor: one the driver opened, so it can be woken.
        if not conductor or conductor not in owned:
            if any(i.startswith(f"{repo}#{n}/conductor@") and self._pending(st, i) for i in st.get("pending") or {}):
                return out
            last = st.get("lastConductor") or {}
            if conductor and last.get("slotName") == conductor:
                # The driver's own conductor whose open failed: try that slot
                # again rather than taking yet another fresh one.
                res = last
            else:
                res = self.ini.session(repo, n, mode="conductor", replace=bool(conductor))
                st["lastConductor"] = res
            aid = f"{repo}#{n}/conductor@{res['slotName']}@{_iso(self.now())}"
            st["saw"] = frontier_sig(detail)  # it reads the frontier when it starts
            st["reportsSent"] = max([r.get("id", 0) for r in (detail.get("reports") or {}).get("reports") or []] + [0])
            out.append(self._open(repo, n, detail, st, aid, res, f"{title}: conductor"))
            return out
        if busy:
            return out

        # 2. The conductor's dispatch queue.
        tiles = (detail.get("frontier") or {}).get("tiles") or []
        queue = ((detail.get("sessionStates") or {}).get("conductor") or {}).get("dispatch") or []
        unstarted = [r["key"] for r in detail.get("closing") or [] if r.get("started") is False]
        fresh, starts = dispatch_starts(queue, set(st.get("dispatched") or []), tiles, sessions,
                                        list(detail.get("prs") or []) + list(detail.get("refPrs") or []), unstarted)
        if fresh:
            st["dispatched"] = ((st.get("dispatched") or []) + fresh)[-KEEP:]
        for s in starts:
            replace = bool(s.get("replace"))
            if s["kind"] == "tile":
                column = "build" if s.get("lane") == "deliver" else "shape"
                res = self.ini.session(repo, n, column=column, ticket=s["ticket"],
                                       skill=s.get("skill") or tile_skill(s.get("lane"), s.get("type")), replace=replace)
                label = f"#{s['ticket']}" if column == "build" else f"decision #{s['ticket']}"
            elif s["kind"] == "review":
                res = self.ini.session(repo, n, column="review", ticket=s["ticket"], replace=replace)
                label = f"review #{s['ticket']}"
            else:
                res = self.ini.session(repo, n, column=s["column"], skill=s.get("skill"), replace=replace)
                label = s["column"].capitalize()
            out.append(self._open(repo, n, detail, st, f"{repo}#{n}/start/{s['id']}", res, f"{title}: {label}"))

        # 3. A recorded session whose seed never went out: start it again.
        for r in detail.get("closing") or []:
            if r.get("started") is not False or r["key"] in closing.NEVER or r["slot"] in (st.get("restarted") or []):
                continue
            if r["key"] in {s.get("key") for s in out}:
                continue
            st["restarted"] = ((st.get("restarted") or []) + [r["slot"]])[-KEEP:]
            res = self._restart(repo, n, r["key"], tiles)
            if res:
                out.append(self._open(repo, n, detail, st, f"{repo}#{n}/restart/{r['slot']}", res, f"{title}: {r['key']}"))

        # 4. Stalled sessions: wake each once per stall.
        woke = set(st.get("woke") or [])
        for r in detail.get("closing") or []:
            s = r.get("stall") or {}
            if s.get("state") != "stalled" or r["key"] in closing.NEVER:
                continue
            wid = f"{r['key']}/{s.get('id')}"
            if wid in woke:
                continue
            out.append(self._out(st, {
                "id": f"{repo}#{n}/wake/{wid}", "op": "send", "repo": repo, "number": n, "key": r["key"],
                "slot": r["slot"], "message": WAKE_TEXT.format(why=s.get("why") or "idle"),
                "after": {"wake": {"key": r["key"], "stall": s.get("id") or "", "why": s.get("why") or ""}},
            }))

        # 5. Tell the conductor what changed, what the sessions reported, and what was woken.
        lines, after = [], {}
        sig = frontier_sig(detail)
        if st.get("saw") is None:
            st["saw"] = sig
        elif sig != st["saw"]:
            changes = sig_changes(st["saw"], sig)
            lines.append(f"[KiPo] Frontier changed{': ' + '; '.join(changes[:12]) if changes else ''}.")
            after["saw"] = sig
        rep = detail.get("reports") or {}
        fresh_reports = [r for r in rep.get("reports") or []
                         if r.get("id", 0) > max(int(st.get("reportsSent") or 0), int(rep.get("read") or 0))]
        if fresh_reports:
            if len(fresh_reports) == 1:
                lines.append(f"[KiPo] Report from {_report_line(fresh_reports[0])}")
            else:
                lines.append("[KiPo] Reports from the sessions:\n" + "\n".join(f"- {_report_line(r)}" for r in fresh_reports[-12:]))
            after["reportsSent"] = fresh_reports[-1]["id"]
        notes = st.get("notes") or []
        if notes:
            lines += notes[-12:]
            after["clearNotes"] = len(notes)
        if lines:
            digest = json.dumps(after, sort_keys=True)
            out.append(self._out(st, {
                "id": f"{repo}#{n}/tell/{abs(hash(digest)) % 10**10}@{_iso(self.now())}", "op": "send",
                "repo": repo, "number": n, "key": "conductor", "slot": conductor,
                "message": "\n".join(lines) + "\nRun the frontier and carry on.", "after": after,
            }))
        return out

    def _restart(self, repo, n, key, tiles):
        import re
        m = re.match(r"^(build|shape|review)-t(\d+)$", key)
        if m:
            t = int(m.group(2))
            tile = next((x for x in tiles if x.get("number") == t), {})
            column = {"build": "build", "shape": "shape", "review": "review"}[m.group(1)]
            skill = tile_skill(tile.get("lane"), tile.get("type")) if column != "review" else None
            return self.ini.session(repo, n, column=column, ticket=t, skill=skill, replace=True)
        if key == "build-spec":
            return self.ini.session(repo, n, column="build", mode="implement-spec", replace=True)
        if key in STAGE_COLUMNS:
            return self.ini.session(repo, n, column=key, replace=True)
        return None


def run_forever(driver, interval=TICK_S, stop=None):
    """The backend's driver thread: one tick every ``interval`` seconds."""
    while not (stop and stop.is_set()):
        try:
            driver.tick()
        except Exception:  # noqa: BLE001 - the next tick tries again
            pass
        if stop:
            stop.wait(interval)
        else:
            time.sleep(interval)
