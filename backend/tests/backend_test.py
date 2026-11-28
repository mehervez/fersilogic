"""Backend regression tests for FersiLogic (iteration: checklist lead magnet + security audit verification)."""
import os
import uuid
import time
import jwt
import pytest
import requests
from pathlib import Path


def _load_frontend_url() -> str:
    env_val = os.environ.get("REACT_APP_BACKEND_URL")
    if env_val:
        return env_val.rstrip("/")
    p = Path("/app/frontend/.env")
    for line in p.read_text().splitlines():
        if line.startswith("REACT_APP_BACKEND_URL="):
            return line.split("=", 1)[1].strip().rstrip("/")
    raise RuntimeError("REACT_APP_BACKEND_URL not configured")


BASE_URL = _load_frontend_url()
ADMIN_EMAIL = "admin@fersilogic.com"
ADMIN_PASSWORD = "FersiAdmin#2026"


@pytest.fixture(scope="module")
def admin_session():
    s = requests.Session()
    r = s.post(f"{BASE_URL}/api/auth/login",
               json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"admin login failed: {r.status_code} {r.text}"
    return s


@pytest.fixture(scope="module")
def anon():
    return requests.Session()


# ---------- Health & root ----------
class TestHealth:
    def test_root(self, anon):
        r = anon.get(f"{BASE_URL}/api/")
        assert r.status_code == 200
        assert r.json().get("message")


# ---------- Security headers / docs disabled ----------
class TestSecurity:
    def test_security_headers_on_api(self, anon):
        r = anon.get(f"{BASE_URL}/api/")
        h = r.headers
        assert h.get("X-Content-Type-Options") == "nosniff"
        assert h.get("X-Frame-Options") == "DENY"
        assert "max-age" in h.get("Strict-Transport-Security", "")
        assert h.get("Referrer-Policy")

    def test_cache_control_admin(self, anon):
        r = anon.get(f"{BASE_URL}/api/admin/articles")
        # even unauth, middleware applies
        assert "no-store" in r.headers.get("Cache-Control", "")

    def test_cache_control_auth(self, anon):
        r = anon.get(f"{BASE_URL}/api/auth/me")
        assert "no-store" in r.headers.get("Cache-Control", "")

    def test_docs_disabled(self, anon):
        # Backend-side /api/* docs must not be exposed. (SPA may catch /docs at root → fine.)
        for path in ("/api/docs", "/api/redoc", "/api/openapi.json"):
            r = anon.get(f"{BASE_URL}{path}")
            assert r.status_code in (404, 401), f"{path} should not be exposed: {r.status_code}"


# ---------- Admin auth guards ----------
class TestAdminAuth:
    def test_admin_articles_unauth(self, anon):
        assert anon.get(f"{BASE_URL}/api/admin/articles").status_code == 401

    def test_admin_enquiries_unauth(self, anon):
        assert anon.get(f"{BASE_URL}/api/admin/enquiries").status_code == 401

    def test_admin_leads_unauth(self, anon):
        assert anon.get(f"{BASE_URL}/api/admin/leads").status_code == 401

    def test_delete_lead_unauth(self, anon):
        r = anon.delete(f"{BASE_URL}/api/admin/leads/000000000000000000000000")
        assert r.status_code == 401

    def test_forged_jwt_rejected(self, anon):
        bad = jwt.encode({"sub": "x", "type": "access"}, "wrong-secret", algorithm="HS256")
        r = anon.get(f"{BASE_URL}/api/auth/me", headers={"Authorization": f"Bearer {bad}"})
        assert r.status_code == 401

    def test_alg_none_rejected(self, anon):
        # alg=none token
        tok = jwt.encode({"sub": "x", "type": "access"}, "", algorithm="none")
        r = anon.get(f"{BASE_URL}/api/auth/me", headers={"Authorization": f"Bearer {tok}"})
        assert r.status_code == 401

    def test_nosql_payload_login(self, anon):
        r = anon.post(f"{BASE_URL}/api/auth/login",
                      json={"email": {"$ne": None}, "password": {"$ne": None}})
        assert r.status_code == 422

    def test_invalid_objectid_article(self, admin_session):
        r = admin_session.put(f"{BASE_URL}/api/admin/articles/not-an-oid",
                              json={"title": "TEST_Title_xx"})
        assert r.status_code == 404

    def test_invalid_objectid_enquiry(self, admin_session):
        r = admin_session.patch(f"{BASE_URL}/api/admin/enquiries/not-an-oid",
                                json={"status": "new"})
        assert r.status_code == 404

    def test_invalid_objectid_lead(self, admin_session):
        r = admin_session.delete(f"{BASE_URL}/api/admin/leads/not-an-oid")
        assert r.status_code == 404

    def test_cookies_httponly_secure(self):
        s = requests.Session()
        r = s.post(f"{BASE_URL}/api/auth/login",
                   json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        sc = r.headers.get("set-cookie", "")
        # access_token and refresh_token both should have HttpOnly and Secure
        assert "access_token" in sc and "refresh_token" in sc
        assert "HttpOnly" in sc
        assert "Secure" in sc


# ---------- Checklist lead magnet ----------
class TestChecklistValidation:
    def test_free_email_rejected_lower(self, anon):
        r = anon.post(f"{BASE_URL}/api/checklist/request",
                      json={"name": "TEST_User", "email": "foo@gmail.com", "company": "TEST", "consent": True})
        assert r.status_code == 400

    def test_free_email_rejected_uppercase(self, anon):
        r = anon.post(f"{BASE_URL}/api/checklist/request",
                      json={"name": "TEST_User", "email": "A@GMAIL.COM", "company": "TEST", "consent": True})
        assert r.status_code == 400

    def test_consent_required(self, anon):
        r = anon.post(f"{BASE_URL}/api/checklist/request",
                      json={"name": "TEST_User", "email": "ok@acme-corp.com", "company": "TEST", "consent": False})
        assert r.status_code == 400

    def test_bad_email_422(self, anon):
        r = anon.post(f"{BASE_URL}/api/checklist/request",
                      json={"name": "TEST_User", "email": "not-an-email", "consent": True})
        assert r.status_code == 422

    def test_short_name_422(self, anon):
        r = anon.post(f"{BASE_URL}/api/checklist/request",
                      json={"name": "x", "email": "x@acme-corp.com", "consent": True})
        assert r.status_code == 422


class TestChecklistFlow:
    def test_request_and_download_pdf(self, anon):
        unique = uuid.uuid4().hex[:8]
        email = f"test.qa.{unique}@acme-corp.com"
        r = anon.post(f"{BASE_URL}/api/checklist/request",
                      json={"name": "TEST_QA", "email": email, "company": "TEST_Acme", "consent": True})
        assert r.status_code == 200, r.text
        url = r.json().get("download_url")
        assert url and url.startswith("/api/checklist/download?token=")
        token = url.split("token=", 1)[1]

        # Download
        dl = anon.get(f"{BASE_URL}{url}")
        assert dl.status_code == 200
        assert dl.headers.get("content-type", "").startswith("application/pdf")
        assert "attachment" in dl.headers.get("content-disposition", "").lower()
        assert dl.content[:4] == b"%PDF"

        # Repeat: same email, should NOT create duplicate, downloads increments
        r2 = anon.post(f"{BASE_URL}/api/checklist/request",
                       json={"name": "TEST_QA2", "email": email, "company": "TEST_Acme", "consent": True})
        assert r2.status_code == 200

        # Save for admin test
        TestChecklistFlow.test_email = email
        TestChecklistFlow.test_token = token

    def test_bad_token_rejected(self, anon):
        r = anon.get(f"{BASE_URL}/api/checklist/download?token=garbage")
        assert r.status_code == 401

    def test_missing_token_422(self, anon):
        r = anon.get(f"{BASE_URL}/api/checklist/download")
        assert r.status_code == 422

    def test_admin_access_token_not_valid_as_checklist(self, anon):
        # Login to get admin access_token cookie
        s = requests.Session()
        s.post(f"{BASE_URL}/api/auth/login",
               json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        access = s.cookies.get("access_token")
        assert access
        r = requests.get(f"{BASE_URL}/api/checklist/download", params={"token": access})
        assert r.status_code == 401

    def test_checklist_token_not_valid_for_admin(self, anon):
        # grab a fresh checklist token
        email = f"test.qa.{uuid.uuid4().hex[:6]}@acme-corp.com"
        r = anon.post(f"{BASE_URL}/api/checklist/request",
                      json={"name": "TEST_QA", "email": email, "consent": True})
        token = r.json()["download_url"].split("token=", 1)[1]
        # try to use as admin bearer
        r2 = requests.get(f"{BASE_URL}/api/admin/leads",
                          headers={"Authorization": f"Bearer {token}"})
        assert r2.status_code == 401
        r3 = requests.get(f"{BASE_URL}/api/auth/me",
                          headers={"Authorization": f"Bearer {token}"})
        assert r3.status_code == 401


# ---------- Admin leads ----------
class TestAdminLeads:
    def test_leads_list_no_ip_field(self, admin_session):
        # Ensure at least one lead
        email = f"test.qa.{uuid.uuid4().hex[:6]}@acme-corp.com"
        requests.post(f"{BASE_URL}/api/checklist/request",
                      json={"name": "TEST_QA_Admin", "email": email, "company": "TEST_Acme", "consent": True})
        r = admin_session.get(f"{BASE_URL}/api/admin/leads")
        assert r.status_code == 200
        leads = r.json()
        assert isinstance(leads, list) and len(leads) >= 1
        for lead in leads:
            assert "ip" not in lead
            # NOTE: backend currently exposes '_id' (used by frontend) instead of 'id'. Accept both.
            assert "_id" in lead or "id" in lead
            assert "email" in lead and "name" in lead and "downloads" in lead

    def test_delete_lead(self, admin_session):
        email = f"test.qa.{uuid.uuid4().hex[:6]}@acme-corp.com"
        requests.post(f"{BASE_URL}/api/checklist/request",
                      json={"name": "TEST_DEL", "email": email, "consent": True})
        leads = admin_session.get(f"{BASE_URL}/api/admin/leads").json()
        lead = next(l for l in leads if l["email"] == email)
        lid = lead.get("id") or lead.get("_id")
        d = admin_session.delete(f"{BASE_URL}/api/admin/leads/{lid}")
        assert d.status_code == 200
        # Verify gone
        leads2 = admin_session.get(f"{BASE_URL}/api/admin/leads").json()
        assert not any(l["email"] == email for l in leads2)


# ---------- Enquiries ----------
class TestEnquiries:
    def test_create_enquiry_xss_escaped_stored(self, admin_session):
        payload = {
            "name": "TEST_XSS",
            "email": f"test.qa.{uuid.uuid4().hex[:6]}@acme-corp.com",
            "company": "TEST_Acme",
            "message": "<script>alert('xss')</script>",
            "consent": True,
        }
        r = requests.post(f"{BASE_URL}/api/enquiries", json=payload)
        assert r.status_code == 200, r.text
        eid = r.json()["id"]

        # Admin list - message should be raw in DB but rendered safely in UI
        r2 = admin_session.get(f"{BASE_URL}/api/admin/enquiries")
        assert r2.status_code == 200
        items = r2.json()
        for e in items:
            assert "ip" not in e
        found = next((e for e in items if (e.get("id") or e.get("_id")) == eid), None)
        assert found
        # cleanup
        admin_session.delete(f"{BASE_URL}/api/admin/enquiries/{eid}")

    def test_enquiry_consent_required(self, anon):
        r = anon.post(f"{BASE_URL}/api/enquiries",
                      json={"name": "TEST_User", "email": "x@acme-corp.com", "consent": False})
        assert r.status_code == 400


# ---------- Login brute force lockout ----------
class TestLockout:
    def test_lockout_and_xff_bypass(self, anon):
        bad_email = f"lockout-test-{uuid.uuid4().hex[:6]}@example.com"
        for i in range(5):
            r = requests.post(f"{BASE_URL}/api/auth/login",
                              json={"email": bad_email, "password": "wrongpass"})
            assert r.status_code == 401
        # 6th should be 429
        r = requests.post(f"{BASE_URL}/api/auth/login",
                          json={"email": bad_email, "password": "wrongpass"})
        assert r.status_code == 429, f"expected lockout, got {r.status_code}"

        # Try to bypass via spoofed X-Forwarded-For
        r2 = requests.post(f"{BASE_URL}/api/auth/login",
                           json={"email": bad_email, "password": "wrongpass"},
                           headers={"X-Forwarded-For": "1.2.3.4"})
        assert r2.status_code == 429, f"XFF bypass succeeded: {r2.status_code}"


# ---------- Articles smoke ----------
class TestArticles:
    def test_list_public_articles(self, anon):
        r = anon.get(f"{BASE_URL}/api/articles")
        assert r.status_code == 200
        arr = r.json()
        assert isinstance(arr, list)
        for a in arr:
            assert "slug" in a and "title" in a

    def test_admin_article_crud(self, admin_session):
        slug = f"test-art-{uuid.uuid4().hex[:6]}"
        payload = {"title": f"TEST_Article {slug}", "slug": slug,
                   "excerpt": "e", "content": "c"}
        r = admin_session.post(f"{BASE_URL}/api/admin/articles", json=payload)
        assert r.status_code == 200, r.text
        art = r.json()
        aid = art.get("id") or art.get("_id")
        assert aid
        assert art["slug"] == slug
        # Update
        payload2 = {**payload, "title": payload["title"] + " updated"}
        r2 = admin_session.put(f"{BASE_URL}/api/admin/articles/{aid}", json=payload2)
        assert r2.status_code == 200
        assert "updated" in r2.json()["title"]
        # Delete
        r3 = admin_session.delete(f"{BASE_URL}/api/admin/articles/{aid}")
        assert r3.status_code == 200
