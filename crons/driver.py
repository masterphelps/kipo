"""KiPo's app cron: carries out the session calls KiPo's backend planned.

KiPo's backend (backend/kipo/driver.py) decides what each effort needs: open a
session (its conductor, a dispatched ticket's session), wake a stalled one, or
tell the conductor what changed. It writes those calls to
``data/driver/plan.json``. This script makes them with the cron's own session
calls, which only a cron has, and writes each outcome to
``data/driver/results.json`` for the backend's next tick.

Kiro Crew lets a cron message only sessions it opened (``not_creator``); that
outcome is reported back like any other, and the backend acts on it.
"""
import json
import os

from kiro_crew.cron_script import Skip

HOME = os.environ.get("KIROCREW_HOME") or os.path.expanduser("~/.kiro/crew")
DRIVER = os.path.join(HOME, "apps", "kipo", "data", "driver")
MAX_PER_RUN = 25


def _read(name, default):
    try:
        with open(os.path.join(DRIVER, name), encoding="utf-8") as fh:
            data = json.load(fh)
    except (OSError, ValueError):
        return default
    return data if isinstance(data, type(default)) else default


def _write(name, data):
    os.makedirs(DRIVER, exist_ok=True)
    p = os.path.join(DRIVER, name)
    tmp = p + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=1)
    os.replace(tmp, p)


def _folder(ctx, path, cache):
    """The sidebar folder KiPo / <repo>: found, else made. '' if neither works."""
    key = "/".join(path)
    if key in cache:
        return cache[key]
    try:
        folders = ctx.list_session_folders() or []
    except RuntimeError:
        cache[key] = ""
        return ""
    parent = ""
    for name in path:
        found = next((f for f in folders if f.get("name") == name and (f.get("parent_id") or "") == parent), None)
        if not found:
            try:
                found = ctx.create_session_folder(name, parent_id=parent) if parent else ctx.create_session_folder(name)
            except RuntimeError:
                break
        parent = (found or {}).get("id") or (found or {}).get("folder", {}).get("id") or parent
    cache[key] = parent
    return parent


def _agent(name):
    """The agent's DECLARED name (kipo-conductor). Kiro Crew resolves an app's
    agent by the name inside its spec, not by the <app>--<agent> file stem; the
    stem left v0.3.0's conductors unable to run a turn."""
    return (name or "").split("--", 1)[-1]


def _outcome(err):
    text = str(err)
    return "not_creator" if "not_creator" in text else f"error: {text[:300]}"


def run(ctx):
    plan = _read("plan.json", {}).get("actions") or []
    # Only this script writes results.json. An outcome whose action has left the
    # plan was applied by the backend (it drops an action only once applied).
    ids = {a.get("id") for a in plan}
    results = {k: v for k, v in _read("results.json", {}).items() if k in ids}
    folders = {}
    done = 0
    for a in plan:
        aid = a.get("id")
        if not aid or aid in results or done >= MAX_PER_RUN:
            continue
        done += 1
        out = {"action": a}
        try:
            if a.get("op") == "open":
                if a.get("existing"):
                    slot = a["name"]
                else:
                    slot = ctx.open_session(a["name"],
                                            folder_id=_folder(ctx, a.get("folder") or [], folders),
                                            agent=_agent(a.get("agent")))
                ctx.send_to_session(slot, a["message"])
                out.update(result="ok", slot=slot)
            elif a.get("op") == "send":
                ctx.send_to_session(a["slot"], a["message"])
                out.update(result="ok", slot=a["slot"])
            else:
                out.update(result="error: unknown op")
        except RuntimeError as e:
            out.update(result=_outcome(e))
        results[aid] = out
        # Written after each call: a run cut short never repeats one that went out.
        _write("results.json", results)
    raise Skip()
