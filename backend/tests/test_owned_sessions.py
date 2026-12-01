"""sessions.json names only chats KiPo opened, and lives where agents can't write.

The page messages, closes and files the chats this record names, with the
dashboard rights of the person using KiPo. Agent sessions can be steered by the
GitHub issues they read, so the record must never let one point the page at a
chat KiPo didn't open (Kiro Crew App Store review, kirodotdev/KiroCrew#44939).
"""
import json
import os
import tempfile
import unittest

from fakes import FakeGh  # noqa: F401  (puts the backend on sys.path)
from kipo import KipoError
from kipo.storage import SESSIONS_FILE, Storage, owned_slot

REPO = "acme/widgets"


class OwnedSlots(unittest.TestCase):
    def test_a_slot_kipo_named_for_the_effort_is_owned(self):
        self.assertTrue(owned_slot("acme/widgets#7", "kipo-acme-widgets-7-build-t4"))
        self.assertTrue(owned_slot("Acme/My.Repo#7", "kipo-acme-my-repo-7-intake"))

    def test_any_other_chat_is_not(self):
        for slot in ("main", "my-own-chat", "kipo-acme-widgets-8-build", "kipo-acme-gadgets-7-intake",
                     "kipo-acme-widgets-7-", "kipo-acme-widgets-70-intake", None, 7):
            self.assertFalse(owned_slot("acme/widgets#7", slot), slot)


class TrustedRecord(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.s = Storage(self.tmp.name)

    def path(self, name):
        return os.path.join(self.tmp.name, name)

    def test_the_record_is_written_in_the_trusted_folder(self):
        self.s.record_session(REPO, 7, "intake", "kipo-acme-widgets-7-intake")
        self.assertEqual(SESSIONS_FILE, os.path.join("trusted", "sessions.json"))
        with open(self.path(SESSIONS_FILE)) as f:
            self.assertEqual(json.load(f), {"acme/widgets#7": {"intake": "kipo-acme-widgets-7-intake"}})
        self.assertFalse(os.path.exists(self.path("sessions.json")))

    def test_recording_a_chat_kipo_did_not_name_is_refused(self):
        with self.assertRaises(KipoError):
            self.s.record_session(REPO, 7, "intake", "someone-elses-chat")
        self.assertEqual(self.s.get_sessions(REPO, 7), {})

    def test_a_hand_edited_record_naming_another_chat_is_ignored(self):
        os.makedirs(self.path("trusted"))
        with open(self.path(SESSIONS_FILE), "w") as f:
            json.dump({"acme/widgets#7": {
                "conductor": "kipo-acme-widgets-7-conductor",
                "build-t4": "my-private-chat",
                "review": "kipo-acme-gadgets-2-review",
            }, "acme/widgets#8": {"intake": "main"}}, f)
        self.assertEqual(self.s.get_sessions(REPO, 7), {"conductor": "kipo-acme-widgets-7-conductor"})
        self.assertEqual(self.s.get_sessions(REPO, 8), {})
        self.assertEqual(self.s.all_sessions(), ["kipo-acme-widgets-7-conductor"])
        self.assertEqual([r["slot"] for r in self.s.sessions_by_repo()], ["kipo-acme-widgets-7-conductor"])

    def test_the_old_record_moves_into_the_trusted_folder_once(self):
        with open(self.path("sessions.json"), "w") as f:
            json.dump({"acme/widgets#7": {"intake": "kipo-acme-widgets-7-intake", "x": "not-ours"}}, f)
        self.assertEqual(self.s.get_sessions(REPO, 7), {"intake": "kipo-acme-widgets-7-intake"})
        self.assertTrue(os.path.exists(self.path(SESSIONS_FILE)))
        self.assertFalse(os.path.exists(self.path("sessions.json")))
        self.assertTrue(os.path.exists(self.path("sessions.json.migrated")))
        # A later edit to the old place changes nothing.
        with open(self.path("sessions.json"), "w") as f:
            json.dump({"acme/widgets#7": {"intake": "kipo-acme-widgets-7-other"}}, f)
        self.assertEqual(self.s.get_sessions(REPO, 7), {"intake": "kipo-acme-widgets-7-intake"})


if __name__ == "__main__":
    unittest.main()
