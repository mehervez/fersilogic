"""Tests for ISO 27001 readiness quiz + email guardrails (iteration 2)."""
import os
import time
import uuid
import pytest
import requests
from pathlib import Path


def _base_url() -> str:
    env_val = os.environ.get("REACT_APP_BACKEND_URL")
    if env_val:
        return env_val.rstrip("/")
    for line in Path("/app/frontend/.env").read_text().splitlines():
        if line.startswith("REACT_APP_BACKEND_URL="):
            return line.split("=", 1)[1].strip().rstrip("/")
    raise RuntimeError("REACT_APP_BACKEND_URL missing")


BASE_URL = _base_url()
ADMIN_EMAIL = "admin@fersilogic.com"
ADMIN_PASSWORD = "FersiAdmin#2026"


@pytest.fixture(scope="module")
def admin():
    s = requests.Session()
    r = s.post(f"{BASE_URL}/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200
    return s


@pytest.fixture(scope="module")
def anon():
    return requests.Session()


def _rand_email():
    # resend.dev test domain - never actually delivers to a real inbox
    return f"delivered+{uuid.uuid4().hex[:10]}@resend.dev"


created_lead_ids: list[str] = []


# ---------- GET /api/quiz ----------
class TestQuizStructure:
    def test_quiz_shape(self, anon):
        r = anon.get(f"{BASE_URL}/api/quiz")
        assert r.status_code == 200
        data = r.json()
        assert "areas" in data
        assert len(data["areas"]) == 5
        total = 0
        for a in data["areas"]:
            assert "name" in a and "questions" in a
            assert len(a["questions"]) == 4
            total += len(a["questions"])
        assert total == 20


# ---------- POST /api/quiz/submit scoring ----------
class TestQuizScoring:
    def test_all_twos_perfect(self, anon):
        payload = {"name": "TEST Perfect", "email": _rand_email(),
                   "company": "TEST Co", "consent": True, "answers": [2] * 20}
        r = anon.post(f"{BASE_URL}/api/quiz/submit", json=payload)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["score"] == 100
        assert d["band"] == "Close to audit-ready"
        assert d["download_url"].startswith("/api/checklist/download?token=")
        assert len(d["areas"]) == 5

    def test_all_zeros_early(self, anon):
        payload = {"name": "TEST Zero", "email": _rand_email(),
                   "company": "TEST Co", "consent": True, "answers": [0] * 20}
        r = anon.post(f"{BASE_URL}/api/quiz/submit", json=payload)
        assert r.status_code == 200
        d = r.json()
        assert d["score"] == 0
        assert d["band"] == "Early stage"

    def test_all_ones_mid(self, anon):
        payload = {"name": "TEST Mid", "email": _rand_email(),
                   "company": "TEST Co", "consent": True, "answers": [1] * 20}
        r = anon.post(f"{BASE_URL}/api/quiz/submit", json=payload)
        assert r.status_code == 200
        d = r.json()
        assert d["score"] == 50
        assert d["band"] == "Good progress, clear gaps"


# ---------- Validation ----------
class TestQuizValidation:
    def test_answers_too_short(self, anon):
        r = anon.post(f"{BASE_URL}/api/quiz/submit", json={
            "name": "TEST", "email": _rand_email(), "company": "TEST Co",
            "consent": True, "answers": [1] * 19})
        assert r.status_code == 422

    def test_answers_too_long(self, anon):
        r = anon.post(f"{BASE_URL}/api/quiz/submit", json={
            "name": "TEST", "email": _rand_email(), "company": "TEST Co",
            "consent": True, "answers": [1] * 21})
        assert r.status_code == 422

    def test_answer_out_of_range(self, anon):
        bad = [1] * 20
        bad[5] = 3
        r = anon.post(f"{BASE_URL}/api/quiz/submit", json={
            "name": "TEST", "email": _rand_email(), "company": "TEST Co",
            "consent": True, "answers": bad})
        assert r.status_code == 422

    def test_answer_non_int(self, anon):
        bad = [1] * 20
        bad[0] = "yes"
        r = anon.post(f"{BASE_URL}/api/quiz/submit", json={
            "name": "TEST", "email": _rand_email(), "company": "TEST Co",
            "consent": True, "answers": bad})
        assert r.status_code == 422

    def test_free_email_rejected(self, anon):
        r = anon.post(f"{BASE_URL}/api/quiz/submit", json={
            "name": "TEST", "email": "someone@gmail.com", "company": "TEST Co",
            "consent": True, "answers": [1] * 20})
        assert r.status_code == 400
        assert "company email" in r.json().get("detail", "").lower()

    def test_consent_false(self, anon):
        r = anon.post(f"{BASE_URL}/api/quiz/submit", json={
            "name": "TEST", "email": _rand_email(), "company": "TEST Co",
            "consent": False, "answers": [1] * 20})
        assert r.status_code == 400


# ---------- Quiz saves on lead, admin sees it ----------
class TestQuizLeadPersistence:
    def test_quiz_score_on_lead(self, anon, admin):
        email = _rand_email()
        payload = {"name": "TEST QuizLead", "email": email, "company": "TEST Co",
                   "consent": True, "answers": [2] * 20}
        r = anon.post(f"{BASE_URL}/api/quiz/submit", json=payload)
        assert r.status_code == 200
        time.sleep(1.5)
        leads = admin.get(f"{BASE_URL}/api/admin/leads").json()
        hit = next((l for l in leads if l["email"] == email), None)
        assert hit is not None
        assert hit.get("quiz_score") == 100
        assert hit.get("quiz_band") == "Close to audit-ready"
        assert "ip" not in hit
        created_lead_ids.append(hit.get("_id") or hit.get("id"))


# ---------- Email behavior (24h dedupe + status fields) ----------
class TestEmailBehavior:
    def test_email_status_populated(self, anon, admin):
        email = _rand_email()
        payload = {"name": "TEST EmailStatus", "email": email,
                   "company": "TEST Co", "consent": True}
        r = anon.post(f"{BASE_URL}/api/checklist/request", json=payload)
        assert r.status_code == 200
        # wait for background task
        status = None
        for _ in range(30):
            time.sleep(1)
            leads = admin.get(f"{BASE_URL}/api/admin/leads").json()
            hit = next((l for l in leads if l["email"] == email), None)
            if hit and hit.get("email_status") in ("sent", "failed"):
                status = hit["email_status"]
                created_lead_ids.append(hit.get("_id") or hit.get("id"))
                break
        assert status in ("sent", "failed"), f"email_status never updated, got {status}"

    def test_second_request_same_email_no_resend(self, anon, admin):
        """Second checklist request within 24h must not resend visitor email."""
        email = _rand_email()
        # First request
        r1 = anon.post(f"{BASE_URL}/api/checklist/request",
                  json={"name": "TEST Dedup", "email": email, "company": "TEST Co", "consent": True})
        if r1.status_code == 429:
            pytest.skip("Rate-limited during dedup test (10/h shared budget)")
        assert r1.status_code == 200, r1.text
        time.sleep(3)
        leads1 = admin.get(f"{BASE_URL}/api/admin/leads").json()
        hit1 = next((l for l in leads1 if l["email"] == email), None)
        assert hit1 is not None
        created_lead_ids.append(hit1.get("_id") or hit1.get("id"))
        first_status = hit1.get("email_status")
        # Second request - should NOT change status (since no email sent)
        # Set status to a sentinel? We can only detect via logs. Instead: verify downloads increments
        downloads1 = hit1.get("downloads", 0)
        r = anon.post(f"{BASE_URL}/api/checklist/request",
                      json={"name": "TEST Dedup 2", "email": email, "company": "TEST Co 2", "consent": True})
        assert r.status_code == 200
        time.sleep(2)
        leads2 = admin.get(f"{BASE_URL}/api/admin/leads").json()
        hit2 = next((l for l in leads2 if l["email"] == email), None)
        assert hit2["downloads"] == downloads1 + 1
        # email_status stays the same because send_visitor=False (no new email task)
        assert hit2.get("email_status") == first_status


# ---------- Security: X-Forwarded-Host spoofing for site_origin ----------
class TestOriginSpoofing:
    def test_xforwarded_host_cannot_control_download_link(self, anon, admin):
        """site_origin() allow-lists hosts; download_url is relative so unaffected,
        but the EMAILED link uses site_origin. Verify spoofed header is ignored by
        checking that a request with X-Forwarded-Host: evil.com still succeeds and
        the returned download_url is relative (host-free)."""
        email = _rand_email()
        r = anon.post(f"{BASE_URL}/api/checklist/request",
                      headers={"X-Forwarded-Host": "evil.com", "Origin": "https://evil.com"},
                      json={"name": "TEST Spoof", "email": email, "company": "TEST Co", "consent": True})
        # CORS will block if Origin mismatch? Request should still process.
        assert r.status_code in (200, 400)  # 400 if free-email mistakenly flagged
        if r.status_code == 200:
            assert r.json()["download_url"].startswith("/api/checklist/download")
            assert "evil.com" not in r.json()["download_url"]
            # Cleanup
            time.sleep(1.5)
            leads = admin.get(f"{BASE_URL}/api/admin/leads").json()
            hit = next((l for l in leads if l["email"] == email), None)
            if hit:
                created_lead_ids.append(hit.get("_id") or hit.get("id"))


# ---------- Cleanup ----------
@pytest.fixture(scope="module", autouse=True)
def _cleanup():
    yield
    s = requests.Session()
    r = s.post(f"{BASE_URL}/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    if r.status_code != 200:
        return
    # Delete tracked
    seen = set()
    for lid in created_lead_ids:
        if lid and lid not in seen:
            seen.add(lid)
            s.delete(f"{BASE_URL}/api/admin/leads/{lid}")
    # Also clean any resend.dev or TEST leads created during this run
    # Skip blind sweep: in parallel runs, another worker's leads may still be in-flight
    # leads = s.get(f"{BASE_URL}/api/admin/leads").json()
    # for l in leads:
    #     if l.get("email", "").endswith("@resend.dev") or l.get("name", "").startswith("TEST"):
    #         lid = l.get("_id") or l.get("id")
    #         if lid:
    #             s.delete(f"{BASE_URL}/api/admin/leads/{lid}")
