"""config.json and sessions.json under $KIROCREW_HOME/apps/kipo/data.

sessions.json, the record of which chats KiPo opened, lives in data/trusted/,
which app.json declares in agentReadOnlyDirs: agents can read it but never write
it, and only this backend does. Every slot read from it must also carry the name
KiPo gives its chats for that effort (initiatives.session_name), so a slot that
names any other chat is dropped before the page can message, close or move it.
"""
import datetime
import json
import os
import re
import threading

from . import KipoError


def _utc_now():
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


SESSIONS_FILE = os.path.join("trusted", "sessions.json")
LEGACY_SESSIONS_FILE = "sessions.json"


def effort_slot_prefix(effort_key):
    """The prefix of every chat name KiPo gives an effort ("owner/repo#n")."""
    repo, _, number = str(effort_key).rpartition("#")
    owner, _, name = repo.partition("/")
    if not (owner and name and number):
        return None
    return re.sub(r"[^a-z0-9]", "-", f"kipo-{owner}-{name}-{number}-".lower())


def owned_slot(effort_key, slot):
    prefix = effort_slot_prefix(effort_key)
    return bool(prefix) and isinstance(slot, str) and len(slot) > len(prefix) and slot.startswith(prefix)


def default_data_dir():
    home = os.environ.get("KIROCREW_HOME") or os.path.expanduser("~/.kiro/crew")
    return os.path.join(home, "apps", "kipo", "data")


class Storage:
    def __init__(self, data_dir=None):
        self.data_dir = data_dir or default_data_dir()
        self._lock = threading.Lock()

    def _path(self, name):
        return os.path.join(self.data_dir, name)

    def _read(self, name, default):
        try:
            with open(self._path(name), encoding="utf-8") as f:
                return json.load(f)
        except FileNotFoundError:
            return default
        except (OSError, json.JSONDecodeError):
            raise KipoError(f"{name} in the KiPo data folder is unreadable", "storage_unreadable", 500)

    def _write(self, name, data):
        path = self._path(name)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        tmp = f"{path}.tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)
            f.write("\n")
        os.replace(tmp, path)

    # -- config ---------------------------------------------------------

    def get_config(self):
        data = self._read("config.json", {"repos": []})
        repos = data.get("repos") if isinstance(data, dict) else None
        return {"repos": repos if isinstance(repos, list) else []}

    def save_config(self, config):
        with self._lock:
            self._write("config.json", config)
        return config

    def repo_path(self, slug):
        for repo in self.get_config()["repos"]:
            if repo.get("slug", "").lower() == slug.lower():
                return repo.get("path")
        return None

    # -- sessions -------------------------------------------------------

    @staticmethod
    def session_key(repo, number):
        return f"{repo}#{number}"

    def _sessions(self):
        """sessions.json from the trusted folder, keeping only slots KiPo named.

        A first read moves a pre-0.2.15 data/sessions.json across once."""
        data = self._read(SESSIONS_FILE, None)
        if data is None:
            data = self._read_legacy_sessions()
        if not isinstance(data, dict):
            return {}
        out = {}
        for key, entry in data.items():
            if not isinstance(entry, dict):
                continue
            kept = {k: v for k, v in entry.items() if owned_slot(key, v)}
            if kept:
                out[key] = kept
        return out

    def _read_legacy_sessions(self):
        try:
            data = self._read(LEGACY_SESSIONS_FILE, None)
        except KipoError:
            return {}
        if data is None:
            return {}
        # Only the backend can write the trusted folder; kipo_cli in an agent's
        # shell is refused there and just reads the old file this once.
        try:
            if not os.path.exists(self._path(SESSIONS_FILE)):
                self._write(SESSIONS_FILE, data)
            os.replace(self._path(LEGACY_SESSIONS_FILE), self._path(LEGACY_SESSIONS_FILE + ".migrated"))
        except OSError:
            pass
        return data

    def get_sessions(self, repo, number):
        return dict(self._sessions().get(self.session_key(repo, number)) or {})

    def all_sessions(self):
        """Every session name KiPo has started, across all initiatives."""
        data = self._sessions()
        names = []
        for entry in data.values():
            if isinstance(entry, dict):
                names += [v for v in entry.values() if isinstance(v, str) and v not in names]
        return names

    def sessions_by_repo(self):
        """Every session KiPo has started, each with its effort's repo and number."""
        data = self._sessions()
        out, seen = [], set()
        for key, entry in data.items():
            repo, _, number = str(key).rpartition("#")
            if not isinstance(entry, dict):
                continue
            for slot in entry.values():
                if isinstance(slot, str) and slot not in seen:
                    seen.add(slot)
                    out.append({"slot": slot, "repo": repo, "number": int(number) if number.isdigit() else number})
        return out

    # -- frontier ----------------------------------------------------------
    # The last frontier counts seen in an effort's detail, so the list can draw
    # each effort's bar without another round of GitHub queries per effort.

    def save_frontier(self, repo, number, value):
        with self._lock:
            data = self._read("frontier.json", {})
            if not isinstance(data, dict):
                data = {}
            if data.get(self.session_key(repo, number)) == value:
                return
            data[self.session_key(repo, number)] = value
            self._write("frontier.json", data)

    def get_frontier(self, repo, number):
        data = self._read("frontier.json", {})
        value = data.get(self.session_key(repo, number)) if isinstance(data, dict) else None
        return value if isinstance(value, dict) else None

    # -- the sidebar -------------------------------------------------------
    # Which wayfinder maps you opened as efforts, and which efforts you took off
    # the sidebar. Both are local to KiPo: nothing on GitHub changes.

    def _numbers(self, name, repo):
        data = self._read(name, {})
        value = data.get(repo.lower()) if isinstance(data, dict) else None
        return {int(n) for n in value} if isinstance(value, list) else set()

    def _change(self, name, repo, number, add):
        with self._lock:
            data = self._read(name, {})
            if not isinstance(data, dict):
                data = {}
            numbers = set(data.get(repo.lower()) or [])
            numbers = numbers | {int(number)} if add else numbers - {int(number)}
            data[repo.lower()] = sorted(numbers)
            self._write(name, data)

    def opened_maps(self, repo):
        return self._numbers("maps.json", repo)

    def open_map(self, repo, number):
        self._change("maps.json", repo, number, True)

    def close_map(self, repo, number):
        self._change("maps.json", repo, number, False)

    def hidden(self, repo):
        return self._numbers("hidden.json", repo)

    def hide(self, repo, number):
        self._change("hidden.json", repo, number, True)

    def unhide(self, repo, number):
        self._change("hidden.json", repo, number, False)

    def record_session(self, repo, number, key, slot_name, when=None):
        effort = self.session_key(repo, number)
        if not owned_slot(effort, slot_name):
            raise KipoError(f"{slot_name} isn't a name KiPo gives {effort}'s chats", "not_kipo_session", 400)
        with self._lock:
            data = self._sessions()
            entry = data.setdefault(effort, {})
            before = entry.get(key)
            entry[key] = slot_name
            self._write(SESSIONS_FILE, data)
            # A new key, or a new slot on it (a re-dispatch): KiPo opened it now,
            # and it's seeded to report. Its seed hasn't gone out yet: the page
            # says when it has (mark_seeded). The same slot again keeps its start.
            if before != slot_name:
                starts = self._read("starts.json", {})
                if not isinstance(starts, dict):
                    starts = {}
                mine = starts.setdefault(self.session_key(repo, number), {})
                prev = mine.get(key) if isinstance(mine.get(key), dict) else {}
                replaced = list(prev.get("replaced") or []) + ([before] if before else [])
                mine[key] = {"at": when or _utc_now(), "slot": slot_name, "seeded": False,
                             **({"replaced": replaced} if replaced else {})}
                self._write("starts.json", starts)
            # Started again: it's open, whatever KiPo closed before.
            closed = self._read("closed.json", {})
            if isinstance(closed, dict) and key in (closed.get(self.session_key(repo, number)) or {}):
                del closed[self.session_key(repo, number)][key]
                self._write("closed.json", closed)

    # -- session starts ----------------------------------------------------
    # When KiPo opened each session (since it recorded starts), on which slot,
    # the slots it replaced, and whether the page got its seed out:
    # {key: {at, slot, seeded, replaced?}}. A session with a start is seeded to
    # report (kipo/closing.py, kipo/stalls.py).

    def get_starts(self, repo, number):
        data = self._read("starts.json", {})
        value = data.get(self.session_key(repo, number)) if isinstance(data, dict) else None
        return value if isinstance(value, dict) else {}

    def mark_seeded(self, repo, number, key, when=None):
        """The page sent this session's seed: it has started. A session KiPo
        recorded before it kept starts gets one now, seeded."""
        with self._lock:
            starts = self._read("starts.json", {})
            if not isinstance(starts, dict):
                starts = {}
            mine = starts.setdefault(self.session_key(repo, number), {})
            slot = self.get_sessions(repo, number).get(key)
            start = mine.get(key) if isinstance(mine.get(key), dict) else {"at": when or _utc_now(), "slot": slot}
            mine[key] = {**start, "seeded": True, "seededAt": when or _utc_now()}
            self._write("starts.json", starts)
            return mine[key]

    # -- closed sessions ---------------------------------------------------
    # The stage sessions KiPo's page closed (kipo/closing.py's rule), so the
    # conductor's `kipo_cli.py sessions` can say what closed.

    def get_closed(self, repo, number):
        data = self._read("closed.json", {})
        value = data.get(self.session_key(repo, number)) if isinstance(data, dict) else None
        return value if isinstance(value, dict) else {}

    def record_closed(self, repo, number, keys, when):
        with self._lock:
            data = self._read("closed.json", {})
            if not isinstance(data, dict):
                data = {}
            entry = data.setdefault(self.session_key(repo, number), {})
            for key in keys:
                entry.setdefault(key, when)
            self._write("closed.json", data)
        return entry

    # -- session activity -------------------------------------------------
    # What the page last read from Kiro Crew for each open session
    # (kipo/activity.py): {key: {at, running, agent, seen}}.

    def get_activity(self, repo, number):
        data = self._read("activity.json", {})
        value = data.get(self.session_key(repo, number)) if isinstance(data, dict) else None
        return value if isinstance(value, dict) else {}

    def record_activity(self, repo, number, observations, seen):
        with self._lock:
            data = self._read("activity.json", {})
            if not isinstance(data, dict):
                data = {}
            entry = data.setdefault(self.session_key(repo, number), {})
            for key, obs in observations.items():
                entry[key] = {**obs, "seen": seen}
            self._write("activity.json", data)
        return entry
