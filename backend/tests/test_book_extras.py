"""Backend tests: reader reviews + launch gallery for The AI Shield (book_routes)."""
import io
import os
import struct
import uuid
import zlib
from pathlib import Path

import pytest
import requests
from PIL import Image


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
def admin():
    s = requests.Session()
    r = s.post(f"{BASE_URL}/api/auth/login",
               json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    return s


@pytest.fixture(scope="module")
def anon():
    return requests.Session()


@pytest.fixture(scope="module")
def created_review_ids():
    return []


@pytest.fixture(scope="module")
def created_photo_ids():
    return []


@pytest.fixture(scope="module", autouse=True)
def cleanup(admin, created_review_ids, created_photo_ids):
    yield
    for rid in created_review_ids:
        admin.delete(f"{BASE_URL}/api/admin/reviews/{rid}")
    for pid in created_photo_ids:
        admin.delete(f"{BASE_URL}/api/admin/gallery/{pid}")


def _jpeg_bytes(size=(200, 200), color=(120, 40, 200)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", size, color).save(buf, "JPEG", quality=85)
    return buf.getvalue()


def _png_bytes(size=(150, 150)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", size, (10, 180, 90)).save(buf, "PNG")
    return buf.getvalue()


# ---------- Reviews ----------
class TestReviewsAuth:
    def test_admin_reviews_get_unauth(self, anon):
        assert anon.get(f"{BASE_URL}/api/admin/reviews").status_code == 401

    def test_admin_reviews_post_unauth(self, anon):
        r = anon.post(f"{BASE_URL}/api/admin/reviews",
                      json={"name": "TEST_U", "text": "nice book here", "published": True})
        assert r.status_code == 401

    def test_admin_reviews_put_unauth(self, anon):
        r = anon.put(f"{BASE_URL}/api/admin/reviews/000000000000000000000000",
                     json={"name": "TEST_U", "text": "nice book here", "published": True})
        assert r.status_code == 401

    def test_admin_reviews_delete_unauth(self, anon):
        r = anon.delete(f"{BASE_URL}/api/admin/reviews/000000000000000000000000")
        assert r.status_code == 401


class TestReviewsValidation:
    def test_name_too_short(self, admin):
        r = admin.post(f"{BASE_URL}/api/admin/reviews",
                       json={"name": "A", "text": "plenty of words here", "published": True})
        assert r.status_code == 422

    def test_text_too_short(self, admin):
        r = admin.post(f"{BASE_URL}/api/admin/reviews",
                       json={"name": "TEST_User", "text": "short", "published": True})
        assert r.status_code == 422

    def test_text_too_long(self, admin):
        r = admin.post(f"{BASE_URL}/api/admin/reviews",
                       json={"name": "TEST_User", "text": "x" * 601, "published": True})
        assert r.status_code == 422

    def test_rating_out_of_range_low(self, admin):
        r = admin.post(f"{BASE_URL}/api/admin/reviews",
                       json={"name": "TEST_User", "text": "a solid read for teams", "rating": 0, "published": True})
        assert r.status_code == 422

    def test_rating_out_of_range_high(self, admin):
        r = admin.post(f"{BASE_URL}/api/admin/reviews",
                       json={"name": "TEST_User", "text": "a solid read for teams", "rating": 6, "published": True})
        assert r.status_code == 422

    def test_rating_null_allowed(self, admin, created_review_ids):
        r = admin.post(f"{BASE_URL}/api/admin/reviews",
                       json={"name": "TEST_NullRating", "text": "a solid read for teams", "rating": None, "published": True})
        assert r.status_code == 200
        created_review_ids.append(r.json()["id"])


class TestReviewsCRUD:
    def test_create_and_appear_in_public(self, admin, anon, created_review_ids):
        payload = {"name": "TEST_Reviewer", "title": "CISO", "text": "A thoughtful book for TEST purposes.", "rating": 5, "published": True}
        r = admin.post(f"{BASE_URL}/api/admin/reviews", json=payload)
        assert r.status_code == 200
        data = r.json()
        rid = data["id"]
        created_review_ids.append(rid)
        for field in ("id", "name", "title", "text", "rating", "published", "created_at"):
            assert field in data
        # Public list contains it
        pub = anon.get(f"{BASE_URL}/api/reviews").json()
        assert any(x["id"] == rid for x in pub)

    def test_unpublished_hidden_from_public(self, admin, anon, created_review_ids):
        r = admin.post(f"{BASE_URL}/api/admin/reviews",
                       json={"name": "TEST_Hidden", "text": "This review is draft only TEST.", "published": False})
        assert r.status_code == 200
        rid = r.json()["id"]
        created_review_ids.append(rid)
        pub = anon.get(f"{BASE_URL}/api/reviews").json()
        assert not any(x["id"] == rid for x in pub)
        # admin sees it
        adm = admin.get(f"{BASE_URL}/api/admin/reviews").json()
        assert any(x["id"] == rid for x in adm)

    def test_update_review(self, admin, created_review_ids):
        r = admin.post(f"{BASE_URL}/api/admin/reviews",
                       json={"name": "TEST_Up", "text": "Original TEST review text.", "published": True})
        rid = r.json()["id"]
        created_review_ids.append(rid)
        r2 = admin.put(f"{BASE_URL}/api/admin/reviews/{rid}",
                       json={"name": "TEST_Up", "text": "Updated TEST review text here.", "rating": 4, "published": True})
        assert r2.status_code == 200
        assert r2.json()["text"] == "Updated TEST review text here."
        assert r2.json()["rating"] == 4

    def test_delete_review_disappears(self, admin, anon):
        r = admin.post(f"{BASE_URL}/api/admin/reviews",
                       json={"name": "TEST_Del", "text": "Review to be deleted TEST.", "published": True})
        rid = r.json()["id"]
        d = admin.delete(f"{BASE_URL}/api/admin/reviews/{rid}")
        assert d.status_code == 200
        # Not in public
        pub = anon.get(f"{BASE_URL}/api/reviews").json()
        assert not any(x["id"] == rid for x in pub)
        # Not in admin list
        adm = admin.get(f"{BASE_URL}/api/admin/reviews").json()
        assert not any(x["id"] == rid for x in adm)
        # Second delete => 404
        d2 = admin.delete(f"{BASE_URL}/api/admin/reviews/{rid}")
        assert d2.status_code == 404

    def test_invalid_id_404(self, admin):
        r = admin.put(f"{BASE_URL}/api/admin/reviews/not-an-oid",
                      json={"name": "TEST_X", "text": "whatever text here", "published": True})
        assert r.status_code == 404
        d = admin.delete(f"{BASE_URL}/api/admin/reviews/not-an-oid")
        assert d.status_code == 404


# ---------- Gallery ----------
class TestGalleryAuth:
    def test_upload_unauth(self, anon):
        files = {"file": ("x.jpg", _jpeg_bytes(), "image/jpeg")}
        r = anon.post(f"{BASE_URL}/api/admin/gallery", files=files)
        assert r.status_code == 401

    def test_patch_unauth(self, anon):
        r = anon.patch(f"{BASE_URL}/api/admin/gallery/000000000000000000000000",
                       json={"caption": "TEST"})
        assert r.status_code == 401

    def test_delete_unauth(self, anon):
        r = anon.delete(f"{BASE_URL}/api/admin/gallery/000000000000000000000000")
        assert r.status_code == 401


class TestGalleryValidation:
    def test_text_file_rejected(self, admin):
        files = {"file": ("note.txt", b"just a text file, not an image", "text/plain")}
        r = admin.post(f"{BASE_URL}/api/admin/gallery", files=files)
        assert r.status_code == 400

    def test_renamed_txt_as_jpg_rejected(self, admin):
        files = {"file": ("fake.jpg", b"not really a jpeg at all", "image/jpeg")}
        r = admin.post(f"{BASE_URL}/api/admin/gallery", files=files)
        assert r.status_code == 400

    def test_svg_rejected(self, admin):
        svg = b"<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>"
        files = {"file": ("evil.svg", svg, "image/svg+xml")}
        r = admin.post(f"{BASE_URL}/api/admin/gallery", files=files)
        assert r.status_code == 400

    def test_html_rejected(self, admin):
        files = {"file": ("x.jpg", b"<html><body>hi</body></html>", "image/jpeg")}
        r = admin.post(f"{BASE_URL}/api/admin/gallery", files=files)
        assert r.status_code == 400

    def test_oversize_rejected(self, admin):
        # 8MB + 1 byte, random bytes (shouldn't even get to decode)
        big = b"\xff" * (8 * 1024 * 1024 + 10)
        files = {"file": ("big.jpg", big, "image/jpeg")}
        r = admin.post(f"{BASE_URL}/api/admin/gallery", files=files)
        assert r.status_code in (413, 400)


class TestGalleryCRUD:
    def test_upload_jpeg_and_fetch(self, admin, anon, created_photo_ids):
        files = {"file": ("test.jpg", _jpeg_bytes(), "image/jpeg")}
        r = admin.post(f"{BASE_URL}/api/admin/gallery", files=files,
                       data={"caption": "TEST_cap1"})
        assert r.status_code == 200, r.text
        data = r.json()
        for field in ("id", "caption", "created_at"):
            assert field in data
        assert data["caption"] == "TEST_cap1"
        pid = data["id"]
        created_photo_ids.append(pid)
        # Public list
        lst = anon.get(f"{BASE_URL}/api/gallery").json()
        assert any(p["id"] == pid for p in lst)
        # Image
        img = anon.get(f"{BASE_URL}/api/gallery/{pid}/image")
        assert img.status_code == 200
        assert img.headers.get("content-type", "").startswith("image/jpeg")
        # Backend sets Cache-Control: public, max-age=..., immutable
        # Preview proxy may override to no-store; ensure header is present at least.
        assert img.headers.get("Cache-Control")
        # JPEG magic bytes
        assert img.content[:2] == b"\xff\xd8"

    def test_upload_png_reencoded_to_jpeg(self, admin, anon, created_photo_ids):
        files = {"file": ("x.png", _png_bytes(), "image/png")}
        r = admin.post(f"{BASE_URL}/api/admin/gallery", files=files, data={"caption": ""})
        assert r.status_code == 200
        pid = r.json()["id"]
        created_photo_ids.append(pid)
        img = anon.get(f"{BASE_URL}/api/gallery/{pid}/image")
        assert img.status_code == 200
        assert img.content[:2] == b"\xff\xd8"  # JPEG, not PNG

    def test_large_image_downsized(self, admin, anon, created_photo_ids):
        # 3000x2000 JPEG - must be downsized so max side <= 1600
        buf = io.BytesIO()
        Image.new("RGB", (3000, 2000), (20, 20, 20)).save(buf, "JPEG", quality=70)
        files = {"file": ("big.jpg", buf.getvalue(), "image/jpeg")}
        r = admin.post(f"{BASE_URL}/api/admin/gallery", files=files, data={"caption": "TEST_big"})
        assert r.status_code == 200
        pid = r.json()["id"]
        created_photo_ids.append(pid)
        img = anon.get(f"{BASE_URL}/api/gallery/{pid}/image")
        with Image.open(io.BytesIO(img.content)) as im:
            assert max(im.size) <= 1600

    def test_patch_caption(self, admin, created_photo_ids):
        files = {"file": ("x.jpg", _jpeg_bytes(), "image/jpeg")}
        pid = admin.post(f"{BASE_URL}/api/admin/gallery", files=files,
                         data={"caption": "TEST_before"}).json()["id"]
        created_photo_ids.append(pid)
        r = admin.patch(f"{BASE_URL}/api/admin/gallery/{pid}", json={"caption": "TEST_after"})
        assert r.status_code == 200
        assert r.json()["caption"] == "TEST_after"

    def test_delete_photo(self, admin, anon):
        files = {"file": ("x.jpg", _jpeg_bytes(), "image/jpeg")}
        pid = admin.post(f"{BASE_URL}/api/admin/gallery", files=files,
                         data={"caption": "TEST_del"}).json()["id"]
        d = admin.delete(f"{BASE_URL}/api/admin/gallery/{pid}")
        assert d.status_code == 200
        # Not in public
        lst = anon.get(f"{BASE_URL}/api/gallery").json()
        assert not any(p["id"] == pid for p in lst)
        img = anon.get(f"{BASE_URL}/api/gallery/{pid}/image")
        assert img.status_code == 404
        # Second delete
        d2 = admin.delete(f"{BASE_URL}/api/admin/gallery/{pid}")
        assert d2.status_code == 404

    def test_invalid_id_404(self, admin, anon):
        assert anon.get(f"{BASE_URL}/api/gallery/not-an-oid/image").status_code == 404
        assert admin.patch(f"{BASE_URL}/api/admin/gallery/not-an-oid",
                           json={"caption": "x"}).status_code == 404
        assert admin.delete(f"{BASE_URL}/api/admin/gallery/not-an-oid").status_code == 404
