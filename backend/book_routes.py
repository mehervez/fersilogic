"""Admin-managed reader reviews and launch gallery for The AI Shield page."""
import asyncio
import logging
import uuid
from datetime import datetime, timedelta, timezone
from io import BytesIO
from typing import List, Optional

from bson import ObjectId
from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, Request, Response, UploadFile
from PIL import Image, ImageOps
from pydantic import BaseModel, Field

from storage import APP_NAME, get_object, put_object

logger = logging.getLogger(__name__)
MAX_UPLOAD = 8 * 1024 * 1024
MAX_SIDE = 1600


class ReviewIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    title: str = Field(default="", max_length=120)
    text: str = Field(min_length=10, max_length=600)
    rating: Optional[int] = Field(default=None, ge=1, le=5)
    published: bool = True


class Review(ReviewIn):
    id: str
    created_at: str
    source: str = "admin"


class ReviewSubmit(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    title: str = Field(default="", max_length=120)
    text: str = Field(min_length=20, max_length=600)
    rating: int = Field(ge=1, le=5)
    consent: bool


class Photo(BaseModel):
    id: str
    caption: str = ""
    created_at: str


class CaptionIn(BaseModel):
    caption: str = Field(default="", max_length=160)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def oid(value: str) -> ObjectId:
    if not ObjectId.is_valid(value):
        raise HTTPException(404, "Not found")
    return ObjectId(value)


def out(model, doc: dict):
    return model(**{**doc, "id": str(doc["_id"])})


def to_jpeg(data: bytes) -> bytes:
    try:
        img = Image.open(BytesIO(data))
        if img.format not in ("JPEG", "PNG", "WEBP", "MPO"):
            raise ValueError(img.format)
        img = ImageOps.exif_transpose(img).convert("RGB")
    except Exception:
        raise HTTPException(400, "Please upload a JPEG, PNG or WebP image.")
    img.thumbnail((MAX_SIDE, MAX_SIDE))
    buf = BytesIO()
    img.save(buf, "JPEG", quality=85, optimize=True)
    return buf.getvalue()


def build_router(db, get_admin, client_ip, notify_review) -> APIRouter:
    r = APIRouter(prefix="/api")
    live = {"deleted": {"$ne": True}}

    @r.get("/reviews", response_model=List[Review])
    async def reviews():
        docs = await db.reviews.find({**live, "published": True}).sort("created_at", -1).to_list(50)
        return [out(Review, d) for d in docs]

    @r.post("/reviews/submit")
    async def submit_review(body: ReviewSubmit, request: Request, tasks: BackgroundTasks):
        if not body.consent:
            raise HTTPException(400, "Please confirm that we may publish your review.")
        ip = client_ip(request)
        since = (datetime.now(timezone.utc) - timedelta(hours=24)).isoformat()
        if await db.reviews.count_documents({"ip": ip, "created_at": {"$gt": since}}) >= 3:
            raise HTTPException(429, "You have already sent several reviews today. Please try again tomorrow.")
        await db.reviews.insert_one({**body.model_dump(exclude={"consent"}), "published": False, "source": "reader",
                                     "ip": ip, "created_at": now_iso()})
        tasks.add_task(notify_review, body.name, body.text)
        return {"ok": True}

    @r.get("/admin/reviews", response_model=List[Review])
    async def admin_reviews(_=Depends(get_admin)):
        return [out(Review, d) for d in await db.reviews.find(live).sort("created_at", -1).to_list(500)]

    @r.post("/admin/reviews", response_model=Review)
    async def create_review(body: ReviewIn, _=Depends(get_admin)):
        doc = {**body.model_dump(), "created_at": now_iso()}
        res = await db.reviews.insert_one(doc)
        return out(Review, {**doc, "_id": res.inserted_id})

    @r.put("/admin/reviews/{review_id}", response_model=Review)
    async def update_review(review_id: str, body: ReviewIn, _=Depends(get_admin)):
        doc = await db.reviews.find_one_and_update({"_id": oid(review_id), **live}, {"$set": body.model_dump()}, return_document=True)
        if not doc:
            raise HTTPException(404, "Review not found")
        return out(Review, doc)

    @r.delete("/admin/reviews/{review_id}")
    async def delete_review(review_id: str, _=Depends(get_admin)):
        res = await db.reviews.update_one({"_id": oid(review_id), **live}, {"$set": {"deleted": True, "deleted_at": now_iso()}})
        if not res.matched_count:
            raise HTTPException(404, "Review not found")
        return {"ok": True}

    @r.get("/gallery", response_model=List[Photo])
    async def gallery():
        return [out(Photo, d) for d in await db.gallery.find(live).sort("created_at", 1).to_list(60)]

    @r.get("/gallery/{photo_id}/image")
    async def gallery_image(photo_id: str):
        doc = await db.gallery.find_one({"_id": oid(photo_id), **live})
        if not doc:
            raise HTTPException(404, "Photo not found")
        try:
            data = await asyncio.to_thread(get_object, doc["storage_path"])
        except Exception as exc:
            logger.error("Gallery image fetch failed: %s", exc)
            raise HTTPException(502, "Photo is temporarily unavailable")
        return Response(content=data, media_type="image/jpeg", headers={"Cache-Control": "public, max-age=604800, immutable"})

    @r.post("/admin/gallery", response_model=Photo)
    async def upload_photo(file: UploadFile = File(...), caption: str = Form(default="", max_length=160), _=Depends(get_admin)):
        if await db.gallery.count_documents(live) >= 60:
            raise HTTPException(400, "The gallery is full (60 photos). Remove a photo before adding another.")
        data = await file.read(MAX_UPLOAD + 1)
        if len(data) > MAX_UPLOAD:
            raise HTTPException(413, "Photo is too large. The limit is 8 MB.")
        jpeg = await asyncio.to_thread(to_jpeg, data)
        try:
            result = await asyncio.to_thread(put_object, f"{APP_NAME}/gallery/{uuid.uuid4()}.jpg", jpeg, "image/jpeg")
        except Exception as exc:
            logger.error("Gallery upload failed: %s", exc)
            raise HTTPException(502, "Photo storage is temporarily unavailable. Please try again.")
        doc = {"storage_path": result["path"], "caption": caption.strip(), "original_filename": (file.filename or "")[:200],
               "size": len(jpeg), "created_at": now_iso()}
        res = await db.gallery.insert_one(doc)
        return out(Photo, {**doc, "_id": res.inserted_id})

    @r.patch("/admin/gallery/{photo_id}", response_model=Photo)
    async def update_caption(photo_id: str, body: CaptionIn, _=Depends(get_admin)):
        doc = await db.gallery.find_one_and_update({"_id": oid(photo_id), **live}, {"$set": {"caption": body.caption.strip()}}, return_document=True)
        if not doc:
            raise HTTPException(404, "Photo not found")
        return out(Photo, doc)

    @r.delete("/admin/gallery/{photo_id}")
    async def delete_photo(photo_id: str, _=Depends(get_admin)):
        res = await db.gallery.update_one({"_id": oid(photo_id), **live}, {"$set": {"deleted": True, "deleted_at": now_iso()}})
        if not res.matched_count:
            raise HTTPException(404, "Photo not found")
        return {"ok": True}

    return r
