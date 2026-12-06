"""KiPo's background driver (kipo/driver.py): plans the app cron's session calls."""
import datetime
import json
import os
import tempfile
import unittest

from kipo import driver as drv
from kipo.storage import Storage

REPO = "acme/widgets"
N = 7
NOW = datetime.datetime(2026, 12, 5, 22, 0, tzinfo=datetime.timezone.utc)


def slot(key):
    return f"kipo-acme-widgets-{N}-{key}"


class FakeIni:
    def __init__(self, storage, detail):
        self.storage = storage
        self._detail = detail
        self.calls = []
        self.wakes = []

    def detail(self, repo, n):
        d = dict(self._detail)
        d["sessions"] = self.storage.get_sessions(repo, n)
        return d

    def session(self, repo, n, column=None, skill=None, ticket=None, mode=None, replace=False):
        self.calls.append({"column": column, "ticket": ticket, "mode": mode, "replace": replace, "skill": skill})
        key = "conductor" if mode == "conductor" else f"{'build' if column == 'build' else column}-t{ticket}" if ticket else column
        name = slot(key) + ("-r2" if replace and self.storage.get_sessions(repo, n).get(key) else "")
        self.storage.record_session(repo, n, key, name)
        return {"slotName": name, "key": key, "seed": f"seed {key}", "existing": False,
                **({"agent": "kipo-conductor"} if mode == "conductor" else {})}

    def record_wake(self, repo, n, key, stall, why):
        self.wakes.append((key, stall, why))


def base_detail(**kw):
    d = {"repo": REPO, "number": N, "title": "Widgets", "kind": "effort", "issueState": "OPEN",
         "frontier": {"tiles": [{"number": 3, "state": "afk", "lane": "deliver", "type": "build", "sessionKey": "build-t3"}]},
         "prs": [], "refPrs": [], "closing": [], "reports": {"reports": [], "read": 0}, "sessionStates": {}}
    d.update(kw)
    return d


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.storage = Storage(self.tmp.name)
        self.ini = FakeIni(self.storage, base_detail())
        self.d = drv.Driver(self.ini, self.storage, now=lambda: NOW)
        self.d.drive(REPO, N)

    def tearDown(self):
        self.tmp.cleanup()

    def answer(self, actions, result="ok"):
        """The cron's outcomes for these actions, as crons/driver.py writes them."""
        p = os.path.join(self.tmp.name, "driver", "results.json")
        try:
            with open(p) as fh:
                res = json.load(fh)
        except OSError:
            res = {}
        for a in actions:
            res[a["id"]] = {"action": a, "result": result, "slot": a.get("slot") or a.get("name")}
        with open(p, "w") as fh:
            json.dump(res, fh)

    def own_conductor(self):
        acts = self.d.tick()
        self.answer(acts)
        return acts


class Conductor(Base):
    def test_a_new_effort_gets_its_conductor_from_the_driver(self):
        acts = self.d.tick()
        self.assertEqual([(a["op"], a["key"], a["agent"]) for a in acts], [("open", "conductor", "kipo-conductor")])
        self.assertEqual(acts[0]["folder"], ["KiPo", "widgets"])
        # Out with the cron: not planned again.
        self.assertEqual(self.d.tick(), [a for a in acts])
        self.answer(acts)
        self.assertEqual(self.d.tick(), [])
        self.assertTrue(self.storage.get_starts(REPO, N)["conductor"]["seeded"])

    def test_a_page_opened_conductor_is_replaced_once(self):
        self.storage.record_session(REPO, N, "conductor", slot("conductor"))
        acts = self.d.tick()
        self.assertEqual(acts[0]["name"], slot("conductor") + "-r2")
        self.assertTrue(self.ini.calls[-1]["replace"])
        self.answer(acts)
        self.assertEqual(self.d.tick(), [])
        self.assertEqual(len([c for c in self.ini.calls if c["mode"] == "conductor"]), 1)

    def test_a_failed_open_retries_the_same_slot(self):
        acts = self.d.tick()
        self.answer(acts, "error: gateway down")
        again = self.d.tick()
        self.assertEqual(again[0]["name"], acts[0]["name"])
        self.assertEqual(len(self.ini.calls), 1)


class Dispatch(Base):
    def test_a_queued_ticket_starts_once(self):
        self.own_conductor()
        self.ini._detail = base_detail(sessionStates={"conductor": {"dispatch": [{"ticket": 3, "at": "2026-12-05T21:00:00Z"}]}})
        acts = self.d.tick()
        self.assertEqual([(a["op"], a["key"]) for a in acts], [("open", "build-t3")])
        self.assertEqual(self.ini.calls[-1]["skill"], "implement")
        self.answer(acts)
        self.assertEqual(self.d.tick(), [])


class Wakes(Base):
    def test_a_stalled_session_is_woken_and_the_conductor_told(self):
        self.own_conductor()
        self.storage.record_session(REPO, N, "build-t3", slot("build-t3"))
        stall = {"state": "stalled", "id": "idle@x", "why": "idle 20 min"}
        self.ini._detail = base_detail(closing=[{"key": "build-t3", "slot": slot("build-t3"), "status": "open", "stall": stall}])
        acts = self.d.tick()
        self.assertEqual([(a["op"], a["slot"]) for a in acts], [("send", slot("build-t3"))])
        self.answer(acts)
        tell = self.d.tick()
        self.assertEqual(self.ini.wakes, [("build-t3", "idle@x", "idle 20 min")])
        self.assertEqual(len(tell), 1)
        self.assertIn("[KiPo] Woke build-t3: idle 20 min", tell[0]["message"])

    def test_a_page_opened_session_that_cant_be_woken_still_counts(self):
        self.own_conductor()
        stall = {"state": "stalled", "id": "idle@x", "why": "idle 20 min"}
        self.ini._detail = base_detail(closing=[{"key": "build-t3", "slot": slot("build-t3"), "status": "open", "stall": stall}])
        self.answer(self.d.tick(), "not_creator")
        self.d.tick()
        self.assertIn("can't wake it", self.ini.wakes[0][2])


class Tell(Base):
    def test_a_frontier_change_is_told_once(self):
        self.own_conductor()
        self.d.tick()
        self.ini._detail = base_detail(frontier={"tiles": [{"number": 3, "state": "review", "lane": "deliver", "sessionKey": "build-t3"}]})
        acts = self.d.tick()
        self.assertEqual(len(acts), 1)
        self.assertIn("#3 afk → review", acts[0]["message"])
        self.answer(acts)
        self.assertEqual(self.d.tick(), [])

    def test_new_reports_are_relayed(self):
        self.own_conductor()
        self.ini._detail = base_detail(reports={"reports": [{"id": 4, "from": "build-t3", "event": "pr-opened", "text": "PR #9"}], "read": 0})
        acts = self.d.tick()
        self.assertIn("[KiPo] Report from build-t3 pr-opened: PR #9", acts[0]["message"])


class Closed(Base):
    def test_a_closed_effort_stops_being_driven(self):
        self.ini._detail = base_detail(issueState="CLOSED")
        self.assertEqual(self.d.tick(), [])
        self.assertEqual(self.d.efforts(), [])


if __name__ == "__main__":
    unittest.main()
