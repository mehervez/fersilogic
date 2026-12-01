"""Backend tests: data-retention cron + reader review submit (iteration 5)."""
import os
import uuid
import yaml
import asyncio
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
import requests
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from dotenv import load_dotenv

# Load backend .env to pick up WEBHOOK_CRON_SECRET, MONGO_URL, DB_NAME
load_dotenv(Path("/app/backend/.env"))


def _frontend_url() -> str:
    env_val = os.environ.get("REACT_APP_BACKEND_URL")
    if env_val:
        return env_val.rstrip("/")
    for line in Path("/app/frontend/.env").read_text().splitlines():
        if line.startswith("REACT_APP_BACKEND_URL="):
            return line.split("=", 1)[1].strip().rstrip("/")
    raise RuntimeError("REACT_APP_BACKEND_URL not configured")


BASE_URL = _frontend_url()
ADMIN_EMAIL = "admin@fersilogic.com"
ADMIN_PASSWORD = "FersiAdmin#2026"
CRON_SECRET = os.environ["WEBHOOK_CRON_SECRET"]
MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]


@pytest.fixture
def mongo():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    yield db
    client.close()


@pytest.fixture(scope="module")
def admin():
    s = requests.Session()
    r = s.post(f"{BASE_URL}/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    return s


def iso_days_ago(days: int) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()


# ----- crons.yml structure -----
def test_crons_yaml_valid():
    data = yaml.safe_load(Path("/app/.emergent/crons.yml").read_text())
    assert "crons" in data and len(data["crons"]) == 1
    c = data["crons"][0]
    allowed = {"name", "description", "cron", "timezone", "endpoint", "method", "enabled"}
    assert set(c.keys()) <= allowed
    assert c["name"] == c["name"].lower() and len(c["name"]) <= 21
    assert len(c["cron"].split()) == 5
    assert c["endpoint"].startswith("{{BASE_URL}}")
    assert c["method"] == "POST"
    assert c["enabled"] is True


# ----- Cron endpoint security -----
class TestCronSecurity:
    URL = f"{BASE_URL}/api/cron/retention-cleanup"

    def test_no_auth_header(self):
        r = requests.post(self.URL, json={"run_id": "x"})
        assert r.status_code == 401

    def test_wrong_token(self):
        r = requests.post(self.URL, headers={"Authorization": "Bearer wrong"}, json={"run_id": "x"})
        assert r.status_code == 401

    def test_bearer_empty(self):
        r = requests.post(self.URL, headers={"Authorization": "Bearer "}, json={"run_id": "x"})
        assert r.status_code == 401

    def test_admin_cookie_not_allowed(self, admin):
        r = admin.post(self.URL, json={"run_id": "x"})
        assert r.status_code == 401

    def test_valid_token_non_json(self):
        r = requests.post(self.URL, headers={"Authorization": f"Bearer {CRON_SECRET}", "Content-Type": "text/plain"}, data="hello")
        assert r.status_code == 400

    def test_valid_token_json_array(self):
        r = requests.post(self.URL, headers={"Authorization": f"Bearer {CRON_SECRET}"}, json=[1, 2])
        assert r.status_code == 400

    def test_missing_run_id(self):
        r = requests.post(self.URL, headers={"Authorization": f"Bearer {CRON_SECRET}"}, json={})
        assert r.status_code == 400


# ----- Cron correctness -----
@pytest.mark.asyncio
async def test_cron_correctness_and_idempotency(mongo, admin):
    db = mongo
    tag = f"TEST_RET_{uuid.uuid4().hex[:8]}"

    # Insert docs directly
    old_enquiry = {"name": f"{tag}_old_enq", "email": "old@example.com", "ip": "1.1.1.1",
                   "created_at": iso_days_ago(731), "status": "new"}
    new_enquiry = {"name": f"{tag}_new_enq", "email": "new@example.com", "ip": "1.1.1.1",
                   "created_at": iso_days_ago(729), "status": "new"}
    old_lead = {"name": f"{tag}_old_lead", "email": f"{tag}_old@c.com", "updated_at": iso_days_ago(731),
                "created_at": iso_days_ago(731), "ip": "1.1.1.1"}
    recent_updated_lead = {"name": f"{tag}_rec_lead", "email": f"{tag}_rec@c.com",
                           "updated_at": iso_days_ago(100), "created_at": iso_days_ago(731), "ip": "1.1.1.1"}

    oe = await db.enquiries.insert_one(old_enquiry)
    ne = await db.enquiries.insert_one(new_enquiry)
    ol = await db.leads.insert_one(old_lead)
    rl = await db.leads.insert_one(recent_updated_lead)

    # Snapshot counts of untouched collections
    pre_articles = await db.articles.count_documents({})
    pre_reviews = await db.reviews.count_documents({})
    pre_gallery = await db.gallery.count_documents({})
    pre_users = await db.users.count_documents({})

    run_id = f"test-run-{uuid.uuid4().hex}"
    headers = {"Authorization": f"Bearer {CRON_SECRET}", "X-Webhook-Id": run_id}

    r = requests.post(f"{BASE_URL}/api/cron/retention-cleanup", headers=headers, json={})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["ok"] is True and body["duplicate"] is False

    # Duplicate call
    r2 = requests.post(f"{BASE_URL}/api/cron/retention-cleanup", headers=headers, json={})
    assert r2.status_code == 200
    assert r2.json()["duplicate"] is True

    # Wait for background task
    for _ in range(30):
        await asyncio.sleep(0.5)
        doc = await db.cron_runs.find_one({"run_id": run_id})
        if doc and doc.get("status") == "done":
            break
    assert doc and doc["status"] == "done"
    assert "enquiries_deleted" in doc and "leads_deleted" in doc
    assert doc["enquiries_deleted"] >= 1
    assert doc["leads_deleted"] >= 1

    # Verify old ones deleted, new ones kept
    assert await db.enquiries.find_one({"_id": oe.inserted_id}) is None
    assert await db.enquiries.find_one({"_id": ne.inserted_id}) is not None
    assert await db.leads.find_one({"_id": ol.inserted_id}) is None
    assert await db.leads.find_one({"_id": rl.inserted_id}) is not None

    # Other collections unaffected
    assert await db.articles.count_documents({}) == pre_articles
    assert await db.reviews.count_documents({}) == pre_reviews
    assert await db.gallery.count_documents({}) == pre_gallery
    assert await db.users.count_documents({}) == pre_users

    # Cleanup our TEST_RET_ docs
    await db.enquiries.delete_one({"_id": ne.inserted_id})
    await db.leads.delete_one({"_id": rl.inserted_id})
    await db.cron_runs.delete_one({"run_id": run_id})


# ----- /api/admin/retention -----
def test_admin_retention_requires_auth():
    r = requests.get(f"{BASE_URL}/api/admin/retention")
    assert r.status_code == 401


def test_admin_retention_response_shape(admin):
    r = admin.get(f"{BASE_URL}/api/admin/retention")
    assert r.status_code == 200
    data = r.json()
    assert data["retention_months"] == 24
    assert "last_run" in data
    if data["last_run"]:
        assert "run_id" not in data["last_run"]


# ----- Review submit validation -----
class TestReviewSubmit:
    URL = f"{BASE_URL}/api/reviews/submit"

    def _payload(self, **over):
        p = {"name": "TEST_Reader", "title": "Pune", "text": "A" * 50,
             "rating": 5, "consent": True}
        p.update(over)
        return p

    def test_text_too_short(self):
        r = requests.post(self.URL, json=self._payload(text="short"))
        assert r.status_code == 422

    def test_text_too_long(self):
        r = requests.post(self.URL, json=self._payload(text="A" * 601))
        assert r.status_code == 422

    def test_missing_rating(self):
        p = self._payload()
        p.pop("rating")
        r = requests.post(self.URL, json=p)
        assert r.status_code == 422

    def test_rating_zero(self):
        r = requests.post(self.URL, json=self._payload(rating=0))
        assert r.status_code == 422

    def test_rating_six(self):
        r = requests.post(self.URL, json=self._payload(rating=6))
        assert r.status_code == 422

    def test_name_too_short(self):
        r = requests.post(self.URL, json=self._payload(name="A"))
        assert r.status_code == 422

    def test_consent_false(self):
        r = requests.post(self.URL, json=self._payload(consent=False))
        assert r.status_code == 400


@pytest.mark.asyncio
async def test_review_submit_full_flow(mongo, admin):
    db = mongo
    tag = f"TEST_REV_{uuid.uuid4().hex[:6]}"
    url = f"{BASE_URL}/api/reviews/submit"

    # Submit one
    r = requests.post(url, json={"name": tag, "title": "Pune",
                                 "text": "<script>alert(1)</script> Excellent and clear read, really well written.",
                                 "rating": 5, "consent": True})
    assert r.status_code == 200
    assert r.json() == {"ok": True}

    # Verify saved unpublished, source reader
    doc = await db.reviews.find_one({"name": tag})
    assert doc is not None
    review_id = str(doc["_id"])
    assert doc["published"] is False
    assert doc["source"] == "reader"
    assert "ip" in doc  # stored but not exposed

    # Not in public GET /api/reviews
    r_pub = requests.get(f"{BASE_URL}/api/reviews")
    assert all(x.get("name") != tag for x in r_pub.json())

    # Appears in admin GET /api/admin/reviews with no 'ip' field
    r_adm = admin.get(f"{BASE_URL}/api/admin/reviews")
    assert r_adm.status_code == 200
    matches = [x for x in r_adm.json() if x.get("name") == tag]
    assert len(matches) == 1
    adm = matches[0]
    assert adm["published"] is False
    assert adm["source"] == "reader"
    assert "ip" not in adm

    # Approve via admin PUT
    put = admin.put(f"{BASE_URL}/api/admin/reviews/{review_id}", json={
        "name": adm["name"], "title": adm.get("title", ""), "text": adm["text"],
        "rating": adm["rating"], "published": True})
    assert put.status_code == 200
    assert put.json()["published"] is True

    # Now appears in public list and script tag is text, not HTML
    r_pub2 = requests.get(f"{BASE_URL}/api/reviews")
    pub_matches = [x for x in r_pub2.json() if x.get("name") == tag]
    assert len(pub_matches) == 1
    assert "<script>" in pub_matches[0]["text"]  # stored raw; frontend must escape

    # Cleanup: hard delete this test review
    await db.reviews.delete_one({"_id": doc["_id"]})


@pytest.mark.asyncio
async def test_review_rate_limit(mongo):
    db = mongo
    tag_prefix = f"TEST_RL_{uuid.uuid4().hex[:6]}"
    url = f"{BASE_URL}/api/reviews/submit"

    # Clean any leftover reader reviews from prior tests so IP rate limit is reset
    await db.reviews.delete_many({"source": "reader"})

    for i in range(3):
        r = requests.post(url, json={"name": f"{tag_prefix}_{i}", "text": "A valid review text here, long enough.",
                                     "rating": 4, "consent": True})
        assert r.status_code == 200, f"submission {i}: {r.status_code} {r.text}"

    r4 = requests.post(url, json={"name": f"{tag_prefix}_4", "text": "A valid review text here, long enough.",
                                  "rating": 4, "consent": True})
    assert r4.status_code == 429

    # Cleanup all reader reviews created in this test
    await db.reviews.delete_many({"source": "reader"})
