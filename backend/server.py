from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import asyncio
import hmac
import os
import re
import logging
from html import escape
from contextlib import suppress
from datetime import datetime, timezone, timedelta
from typing import Annotated, Optional, List

import bcrypt
import jwt
from bson import ObjectId
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, BackgroundTasks
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, BeforeValidator, ConfigDict
from pymongo import ASCENDING, DESCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware

from email_service import send_email
from seed_data import SAMPLE_ARTICLES
from book_routes import build_router as build_book_router
from checklist_pdf import build_checklist_pdf, score_quiz, QUIZ, QUIZ_LEN, FILENAME as CHECKLIST_FILENAME

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]
JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALG = "HS256"
OWNER_EMAIL = os.environ["OWNER_EMAIL"]
CUSTOM_HOST = os.environ.get("PUBLIC_HOST", "").lower()

INDEXES: dict[str, list[IndexModel]] = {
    "users": [IndexModel([("email", ASCENDING)], name="email", unique=True)],
    "login_attempts": [IndexModel([("identifier", ASCENDING)], name="identifier")],
    "articles": [
        IndexModel([("slug", ASCENDING)], name="slug", unique=True),
        IndexModel([("published", ASCENDING), ("created_at", DESCENDING)], name="pub_created"),
    ],
    "leads": [
        IndexModel([("email", ASCENDING)], name="email", unique=True),
        IndexModel([("ip", ASCENDING), ("updated_at", DESCENDING)], name="ip_updated"),
    ],
    "cron_runs": [IndexModel([("run_id", ASCENDING)], name="run_id", unique=True)],
    "enquiries": [
        IndexModel([("created_at", DESCENDING)], name="created_desc"),
        IndexModel([("ip", ASCENDING), ("created_at", DESCENDING)], name="ip_created"),
    ],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


# ---------- Mongo base models ----------
PyObjectId = Annotated[str, BeforeValidator(lambda v: str(v) if isinstance(v, ObjectId) else v)]


class BaseDocument(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    id: Optional[PyObjectId] = Field(default=None, alias="_id")

    @classmethod
    def from_mongo(cls, doc: dict):
        return cls.model_validate(doc)

    def to_mongo(self) -> dict:
        data = self.model_dump(by_alias=True, exclude={"id"})
        if self.id:
            data["_id"] = ObjectId(self.id)
        return data


def oid(value: str) -> ObjectId:
    if not ObjectId.is_valid(value):
        raise HTTPException(404, "Not found")
    return ObjectId(value)


def client_ip(request: Request) -> str:
    cf = request.headers.get("cf-connecting-ip")
    if cf:
        return cf.strip()
    hops = [h.strip() for h in request.headers.get("x-forwarded-for", "").split(",") if h.strip()]
    if hops:
        # ingress appends: <client>, <cdn edge>, <load balancer>; anything earlier is client-supplied
        return hops[-3] if len(hops) >= 3 else hops[0]
    return request.client.host if request.client else "unknown"


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class Article(BaseDocument):
    slug: str
    title: str
    category: str = "Insights"
    excerpt: str = ""
    content: str = ""
    read_minutes: int = 5
    published: bool = True
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)


class ArticleIn(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    slug: Optional[str] = None
    category: str = Field(default="Insights", max_length=60)
    excerpt: str = Field(default="", max_length=400)
    content: str = Field(default="", max_length=50000)
    read_minutes: int = Field(default=5, ge=1, le=60)
    published: bool = True


class Enquiry(BaseDocument):
    name: str
    email: EmailStr
    company: str = ""
    role: str = ""
    service: str = ""
    package: str = ""
    preferred_date: str = ""
    preferred_time: str = ""
    message: str = ""
    status: str = "new"
    email_status: str = "pending"
    created_at: str = Field(default_factory=now_iso)


class EnquiryIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    company: str = Field(default="", max_length=160)
    role: str = Field(default="", max_length=120)
    service: str = Field(default="", max_length=120)
    package: str = Field(default="", max_length=120)
    preferred_date: str = Field(default="", max_length=20)
    preferred_time: str = Field(default="", max_length=40)
    message: str = Field(default="", max_length=4000)
    consent: bool


FREE_EMAIL_DOMAINS = {
    "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.in", "yahoo.co.uk", "yahoo.in", "ymail.com", "rocketmail.com",
    "outlook.com", "outlook.in", "hotmail.com", "hotmail.co.uk", "live.com", "live.in", "msn.com", "icloud.com", "me.com",
    "mac.com", "aol.com", "proton.me", "protonmail.com", "pm.me", "gmx.com", "gmx.net", "zoho.com", "zohomail.in",
    "yandex.com", "yandex.ru", "mail.com", "mail.ru", "rediffmail.com", "tutanota.com", "tuta.io", "fastmail.com",
    "hey.com", "qq.com", "163.com", "mailinator.com", "guerrillamail.com", "10minutemail.com", "tempmail.com",
    "yopmail.com", "trashmail.com",
}


class Lead(BaseDocument):
    name: str
    email: EmailStr
    company: str = ""
    resource: str = "ISO 27001 Readiness Checklist"
    downloads: int = 1
    quiz_score: Optional[int] = None
    quiz_band: str = ""
    email_status: str = "pending"
    owner_alert: str = "pending"
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)


class ChecklistIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    company: str = Field(default="", max_length=160)
    consent: bool


class QuizIn(ChecklistIn):
    answers: List[Annotated[int, Field(ge=0, le=2)]] = Field(min_length=QUIZ_LEN, max_length=QUIZ_LEN)


class StatusIn(BaseModel):
    status: str = Field(pattern="^(new|contacted|closed)$")


class LoginIn(BaseModel):
    email: EmailStr
    password: str


# ---------- Auth ----------
def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()


def verify_password(p: str, h: str) -> bool:
    return bcrypt.checkpw(p.encode(), h.encode())


def make_token(user_id: str, kind: str, delta: timedelta, email: str = "") -> str:
    payload = {"sub": user_id, "type": kind, "exp": datetime.now(timezone.utc) + delta}
    if email:
        payload["email"] = email
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


def set_cookie(resp: Response, key: str, value: str, max_age: int):
    resp.set_cookie(key=key, value=value, httponly=True, secure=True, samesite="lax", max_age=max_age, path="/")


def public_user(u: dict) -> dict:
    return {"id": str(u["_id"]), "email": u["email"], "name": u.get("name", "Admin"), "role": u.get("role", "admin")}


async def get_admin(request: Request) -> dict:
    token = request.cookies.get("access_token")
    auth = request.headers.get("Authorization", "")
    if not token and auth.startswith("Bearer "):
        token = auth[7:]
    if not token:
        raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid token")
    if payload.get("type") != "access":
        raise HTTPException(401, "Invalid token type")
    user = await db.users.find_one({"_id": oid(payload.get("sub", ""))})
    if not user or user.get("role") != "admin":
        raise HTTPException(403, "Forbidden")
    return public_user(user)


app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
api = APIRouter(prefix="/api")


@app.middleware("http")
async def security_headers(request: Request, call_next):
    resp = await call_next(request)
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["X-Frame-Options"] = "DENY"
    resp.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    resp.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    if request.url.path.startswith(("/api/admin", "/api/auth")):
        resp.headers["Cache-Control"] = "no-store"
    return resp


@api.get("/")
async def root():
    return {"message": "FersiLogic API"}


@api.post("/auth/login")
async def login(body: LoginIn, request: Request, response: Response):
    email = body.email.lower()
    ident = f"{client_ip(request)}:{email}"
    att = await db.login_attempts.find_one({"identifier": ident})
    if att and att.get("count", 0) >= 5 and att.get("locked_until", "") > now_iso():
        raise HTTPException(429, "Too many attempts. Try again in 15 minutes.")
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        count = (att or {}).get("count", 0) + 1
        locked = (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat() if count >= 5 else ""
        await db.login_attempts.update_one({"identifier": ident}, {"$set": {"count": count, "locked_until": locked}}, upsert=True)
        raise HTTPException(401, "Invalid email or password")
    await db.login_attempts.delete_many({"identifier": ident})
    uid = str(user["_id"])
    set_cookie(response, "access_token", make_token(uid, "access", timedelta(minutes=15), email), 900)
    set_cookie(response, "refresh_token", make_token(uid, "refresh", timedelta(days=7)), 604800)
    return public_user(user)


@api.post("/auth/refresh")
async def refresh(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(401, "No refresh token")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid refresh token")
    if payload.get("type") != "refresh":
        raise HTTPException(401, "Invalid token type")
    user = await db.users.find_one({"_id": oid(payload.get("sub", ""))})
    if not user:
        raise HTTPException(401, "User not found")
    set_cookie(response, "access_token", make_token(str(user["_id"]), "access", timedelta(minutes=15), user["email"]), 900)
    return public_user(user)


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/", secure=True, samesite="lax", httponly=True)
    response.delete_cookie("refresh_token", path="/", secure=True, samesite="lax", httponly=True)
    return {"ok": True}


@api.get("/auth/me")
async def me(user=Depends(get_admin)):
    return user


# ---------- Articles ----------
def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:80]


@api.get("/articles", response_model=List[Article])
async def list_articles(limit: int = 50):
    docs = await db.articles.find({"published": True}).sort("created_at", -1).limit(min(limit, 100)).to_list(100)
    return [Article.from_mongo(d) for d in docs]


@api.get("/articles/{slug}", response_model=Article)
async def get_article(slug: str):
    doc = await db.articles.find_one({"slug": slug, "published": True})
    if not doc:
        raise HTTPException(404, "Article not found")
    return Article.from_mongo(doc)


@api.get("/admin/articles", response_model=List[Article])
async def admin_articles(_=Depends(get_admin)):
    docs = await db.articles.find({}).sort("created_at", -1).to_list(500)
    return [Article.from_mongo(d) for d in docs]


@api.post("/admin/articles", response_model=Article)
async def create_article(body: ArticleIn, _=Depends(get_admin)):
    slug = slugify(body.slug or body.title)
    if await db.articles.find_one({"slug": slug}):
        raise HTTPException(409, "An article with this slug already exists")
    art = Article(**body.model_dump(exclude={"slug"}), slug=slug)
    res = await db.articles.insert_one(art.to_mongo())
    art.id = str(res.inserted_id)
    return art


@api.put("/admin/articles/{article_id}", response_model=Article)
async def update_article(article_id: str, body: ArticleIn, _=Depends(get_admin)):
    slug = slugify(body.slug or body.title)
    clash = await db.articles.find_one({"slug": slug, "_id": {"$ne": oid(article_id)}})
    if clash:
        raise HTTPException(409, "An article with this slug already exists")
    data = {**body.model_dump(exclude={"slug"}), "slug": slug, "updated_at": now_iso()}
    doc = await db.articles.find_one_and_update({"_id": oid(article_id)}, {"$set": data}, return_document=True)
    if not doc:
        raise HTTPException(404, "Article not found")
    return Article.from_mongo(doc)


@api.delete("/admin/articles/{article_id}")
async def delete_article(article_id: str, _=Depends(get_admin)):
    res = await db.articles.delete_one({"_id": oid(article_id)})
    if not res.deleted_count:
        raise HTTPException(404, "Article not found")
    return {"ok": True}


# ---------- Enquiries ----------
def enquiry_email_html(e: Enquiry) -> str:
    rows = [("Name", e.name), ("Email", e.email), ("Company", e.company), ("Role", e.role),
            ("Service", e.service), ("Package", e.package), ("Preferred date", e.preferred_date),
            ("Preferred time", e.preferred_time)]
    cells = "".join(
        f'<tr><td style="padding:6px 12px 6px 0;color:#5A6E85;font-size:13px">{k}</td>'
        f'<td style="padding:6px 0;color:#10243D;font-size:14px">{escape(v or "-")}</td></tr>' for k, v in rows)
    msg = escape(e.message or "-").replace("\n", "<br>")
    return (f'<table role="presentation" width="100%"><tr><td style="padding:24px;font-family:Arial,sans-serif;background:#F3F6F9">'
            f'<table role="presentation" width="100%" style="background:#ffffff;border-top:4px solid #D5AE68"><tr><td style="padding:24px">'
            f'<p style="margin:0 0 16px;font-size:18px;color:#10243D"><strong>New consultation enquiry</strong></p>'
            f'<table role="presentation">{cells}</table>'
            f'<p style="margin:16px 0 4px;color:#5A6E85;font-size:13px">Message</p>'
            f'<p style="margin:0;color:#10243D;font-size:14px">{msg}</p>'
            f'<p style="margin:24px 0 0;font-size:12px;color:#5A6E85">Sent by {escape(os.environ["EMAIL_FROM_NAME"])} website. '
            f'Reply directly to <a href="mailto:{escape(e.email)}">{escape(e.email)}</a>.</p>'
            f'</td></tr></table></td></tr></table>')


async def notify_owner(enquiry_id: str, e: Enquiry):
    try:
        await send_email(to=OWNER_EMAIL, subject=f"New FersiLogic enquiry from {e.name[:60]}", html=enquiry_email_html(e))
        status = "sent"
    except Exception as exc:
        logger.error("Enquiry email failed: %s", exc)
        status = "failed"
    await db.enquiries.update_one({"_id": ObjectId(enquiry_id)}, {"$set": {"email_status": status}})


@api.post("/enquiries")
async def create_enquiry(body: EnquiryIn, request: Request, tasks: BackgroundTasks):
    if not body.consent:
        raise HTTPException(400, "Consent is required")
    ip = client_ip(request)
    since = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()
    if await db.enquiries.count_documents({"ip": ip, "created_at": {"$gt": since}}) >= 5:
        raise HTTPException(429, "Too many enquiries. Please try again later or email us directly.")
    e = Enquiry(**body.model_dump(exclude={"consent"}))
    doc = e.to_mongo()
    doc["ip"] = ip
    res = await db.enquiries.insert_one(doc)
    tasks.add_task(notify_owner, str(res.inserted_id), e)
    return {"ok": True, "id": str(res.inserted_id)}


@api.get("/admin/enquiries", response_model=List[Enquiry])
async def admin_enquiries(_=Depends(get_admin)):
    docs = await db.enquiries.find({}, {"ip": 0}).sort("created_at", -1).to_list(1000)
    return [Enquiry.from_mongo(d) for d in docs]


@api.patch("/admin/enquiries/{enquiry_id}", response_model=Enquiry)
async def update_enquiry(enquiry_id: str, body: StatusIn, _=Depends(get_admin)):
    doc = await db.enquiries.find_one_and_update({"_id": oid(enquiry_id)}, {"$set": {"status": body.status}},
                                                 projection={"ip": 0}, return_document=True)
    if not doc:
        raise HTTPException(404, "Enquiry not found")
    return Enquiry.from_mongo(doc)


@api.delete("/admin/enquiries/{enquiry_id}")
async def delete_enquiry(enquiry_id: str, _=Depends(get_admin)):
    res = await db.enquiries.delete_one({"_id": oid(enquiry_id)})
    if not res.deleted_count:
        raise HTTPException(404, "Enquiry not found")
    return {"ok": True}


# ---------- ISO 27001 checklist lead magnet + readiness quiz ----------
def email_shell(title: str, inner: str) -> str:
    return (f'<table role="presentation" width="100%"><tr><td style="padding:24px;font-family:Arial,sans-serif;background:#F3F6F9">'
            f'<table role="presentation" width="100%" style="background:#ffffff;border-top:4px solid #D5AE68"><tr><td style="padding:24px">'
            f'<p style="margin:0 0 16px;font-size:18px;color:#10243D"><strong>{escape(title)}</strong></p>{inner}'
            f'<p style="margin:24px 0 0;font-size:12px;color:#5A6E85">Sent by {escape(os.environ["EMAIL_FROM_NAME"])} - Cybersecurity Advisory. '
            f'We never ask for passwords or payment details by email.</p></td></tr></table></td></tr></table>')


def para(text: str) -> str:
    return f'<p style="margin:0 0 12px;color:#10243D;font-size:14px;line-height:1.5">{text}</p>'


def button(href: str, label: str) -> str:
    return (f'<p style="margin:18px 0"><a href="{escape(href)}" style="background:#10243D;color:#ffffff;text-decoration:none;'
            f'padding:12px 22px;border-radius:24px;font-size:14px;display:inline-block">{escape(label)}</a></p>')


def result_rows(result: dict) -> str:
    rows = "".join(f'<tr><td style="padding:4px 16px 4px 0;color:#5A6E85;font-size:13px">{escape(a["name"])}</td>'
                   f'<td style="padding:4px 0;color:#10243D;font-size:13px"><strong>{a["score"]}%</strong></td></tr>' for a in result["areas"])
    return (para(f'Readiness score: <strong>{result["score"]}%</strong> ({escape(result["band"])})')
            + f'<table role="presentation" style="margin:0 0 12px">{rows}</table>')


def visitor_email(lead: dict, site: str, link: str, result: Optional[dict]) -> tuple[str, str]:
    hello = para(f'Hello {escape(lead["name"].split(" ")[0])},')
    footer = para(f'If you would like to talk through your results, you can <a href="{escape(site)}/contact" style="color:#1F4265">book a confidential consultation</a>.')
    if result:
        inner = (hello + para("Thank you for completing the ISO 27001 readiness assessment. Here is your result.") + result_rows(result)
                 + para(escape(result["advice"])) + para("The full 66-point readiness checklist is included below (link valid for 7 days).")
                 + button(link, "Download the checklist (PDF)") + footer)
        return "Your ISO 27001 readiness score", email_shell("Your ISO 27001 readiness score", inner)
    inner = (hello + para("Thank you for requesting the ISO/IEC 27001:2022 Readiness Checklist. Your download link is below (valid for 7 days).")
             + button(link, "Download the checklist (PDF)") + footer)
    return "Your ISO 27001 Readiness Checklist", email_shell("Your ISO 27001 Readiness Checklist", inner)


def owner_lead_email(lead: dict, result: Optional[dict]) -> tuple[str, str]:
    what = "completed the readiness quiz" if result else "downloaded the ISO 27001 checklist"
    inner = (para(f'<strong>{escape(lead["name"])}</strong> ({escape(lead.get("company") or "no company given")}) {what}.')
             + para(f'Email: <a href="mailto:{escape(lead["email"])}" style="color:#1F4265">{escape(lead["email"])}</a>')
             + (result_rows(result) if result else ""))
    return f'New lead: {lead["name"][:60]} {what}', email_shell("New website lead", inner)


async def try_send(to: str, subject: str, html: str) -> str:
    for attempt in (1, 2):
        try:
            await send_email(to=to, subject=subject, html=html)
            return "sent"
        except Exception as exc:
            logger.error("Lead email to %s failed (attempt %s): %s", "owner" if to == OWNER_EMAIL else "visitor", attempt, exc)
            if str(exc) != "failed:429" or attempt == 2:
                return "failed"
            await asyncio.sleep(2)
    return "failed"


async def notify_lead(lead: dict, site: str, send_visitor: bool, send_owner: bool, result: Optional[dict]):
    link = f'{site}/api/checklist/download?token={make_token(lead["email"], "checklist", timedelta(days=7))}'
    status = {}
    if send_visitor:
        status["email_status"] = await try_send(lead["email"], *visitor_email(lead, site, link, result))
        await asyncio.sleep(1.2)
    if send_owner:
        status["owner_alert"] = await try_send(OWNER_EMAIL, *owner_lead_email(lead, result))
    if status:
        await db.leads.update_one({"email": lead["email"]}, {"$set": status})


def site_origin(request: Request) -> str:
    host = (request.headers.get("x-forwarded-host") or request.headers.get("host") or "").split(",")[0].strip().lower()
    if not re.fullmatch(r"[a-z0-9.-]+\.(emergentagent\.com|emergent\.host)", host) and host != CUSTOM_HOST:
        return os.environ["FRONTEND_URL"].rstrip("/")
    return f"https://{host}"


async def capture_lead(body: "ChecklistIn", request: Request, tasks: BackgroundTasks, result: Optional[dict] = None) -> str:
    if not body.consent:
        raise HTTPException(400, "Consent is required")
    email = body.email.lower()
    if email.rsplit("@", 1)[1] in FREE_EMAIL_DOMAINS:
        raise HTTPException(400, "Please use your company email address (personal addresses such as Gmail are not accepted).")
    ip = client_ip(request)
    now = datetime.now(timezone.utc)
    if await db.leads.count_documents({"ip": ip, "updated_at": {"$gt": (now - timedelta(hours=1)).isoformat()}}) >= 10:
        raise HTTPException(429, "Too many requests. Please try again later.")
    kind = "quiz" if result else "checklist"
    existing = await db.leads.find_one({"email": email})
    changes = {"name": body.name, "company": body.company, "updated_at": now.isoformat(), "ip": ip, f"emailed.{kind}": now.isoformat()}
    if result:
        changes.update(quiz_score=result["score"], quiz_band=result["band"], quiz_areas=result["areas"])
    if existing:
        await db.leads.update_one({"_id": existing["_id"]}, {"$set": changes, "$inc": {"downloads": 1}})
    else:
        doc = Lead(name=body.name, email=email, company=body.company).to_mongo()
        doc.update({k: v for k, v in changes.items() if not k.startswith("emailed.")}, emailed={kind: now.isoformat()})
        await db.leads.insert_one(doc)
    last = (existing or {}).get("emailed", {}).get(kind, "")
    send_visitor = last < (now - timedelta(hours=24)).isoformat()
    lead = {"name": body.name, "email": email, "company": body.company}
    tasks.add_task(notify_lead, lead, site_origin(request), send_visitor, send_visitor, result)
    return f'/api/checklist/download?token={make_token(email, "checklist", timedelta(hours=1))}'


@api.post("/checklist/request")
async def request_checklist(body: ChecklistIn, request: Request, tasks: BackgroundTasks):
    return {"ok": True, "download_url": await capture_lead(body, request, tasks)}


@api.get("/quiz")
async def get_quiz():
    return {"areas": [{"name": name, "questions": questions} for name, questions in QUIZ]}


@api.post("/quiz/submit")
async def submit_quiz(body: QuizIn, request: Request, tasks: BackgroundTasks):
    result = score_quiz(body.answers)
    return {"ok": True, **result, "download_url": await capture_lead(body, request, tasks, result)}


@api.get("/checklist/download")
async def download_checklist(token: str):
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
    except jwt.InvalidTokenError:
        raise HTTPException(401, "This download link is invalid or has expired. Please request the checklist again.")
    if payload.get("type") != "checklist":
        raise HTTPException(401, "Invalid download link")
    return Response(content=build_checklist_pdf(), media_type="application/pdf",
                    headers={"Content-Disposition": f'attachment; filename="{CHECKLIST_FILENAME}"'})


@api.get("/admin/leads", response_model=List[Lead])
async def admin_leads(_=Depends(get_admin)):
    docs = await db.leads.find({}, {"ip": 0}).sort("updated_at", -1).to_list(1000)
    return [Lead.from_mongo(d) for d in docs]


@api.delete("/admin/leads/{lead_id}")
async def delete_lead(lead_id: str, _=Depends(get_admin)):
    res = await db.leads.delete_one({"_id": oid(lead_id)})
    if not res.deleted_count:
        raise HTTPException(404, "Lead not found")
    return {"ok": True}


# ---------- Data retention (Privacy Notice: 24 months) ----------
RETENTION_DAYS = 730


async def run_retention_cleanup(run_id: str):
    cutoff = (datetime.now(timezone.utc) - timedelta(days=RETENTION_DAYS)).isoformat()
    try:
        enquiries = await db.enquiries.delete_many({"created_at": {"$lt": cutoff}})
        leads = await db.leads.delete_many({"updated_at": {"$lt": cutoff}})
        result = {"status": "done", "enquiries_deleted": enquiries.deleted_count, "leads_deleted": leads.deleted_count}
    except Exception as exc:
        logger.error("Retention cleanup failed: %s", exc)
        result = {"status": "failed"}
    await db.cron_runs.update_one({"run_id": run_id}, {"$set": {**result, "cutoff": cutoff, "finished_at": now_iso()}})
    logger.info("Retention cleanup %s: %s", run_id, result)


@api.post("/cron/retention-cleanup")
async def cron_retention_cleanup(request: Request, tasks: BackgroundTasks):
    # Cron endpoints must ack 2xx immediately; enqueue/background the actual work.
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer ") or not hmac.compare_digest(auth[7:].encode(), os.environ["WEBHOOK_CRON_SECRET"].encode()):
        raise HTTPException(401, "Unauthorized")
    try:
        envelope = await request.json()
    except ValueError:
        envelope = None
    if not isinstance(envelope, dict):
        raise HTTPException(400, "Invalid request body")
    run_id = str(request.headers.get("X-Webhook-Id") or envelope.get("run_id") or "")[:120]
    if not run_id:
        raise HTTPException(400, "Missing run id")
    seen = await db.cron_runs.find_one_and_update(
        {"run_id": run_id}, {"$setOnInsert": {"job": "retention-cleanup", "status": "running", "started_at": now_iso()}}, upsert=True)
    if seen is None:
        tasks.add_task(run_retention_cleanup, run_id)
    return {"ok": True, "duplicate": seen is not None}


@api.get("/admin/retention")
async def admin_retention(_=Depends(get_admin)):
    last = await db.cron_runs.find_one({"job": "retention-cleanup", "status": "done"}, {"_id": 0, "run_id": 0}, sort=[("finished_at", -1)])
    return {"retention_months": 24, "last_run": last}


CORS_LIST = [o.strip() for o in os.environ["CORS_ORIGINS"].split(",") if o.strip()]
app.include_router(api)


async def notify_review(name: str, text: str):
    inner = (para(f'<strong>{escape(name)}</strong> submitted a reader review of The AI Shield. It is hidden until you approve it in the admin area under Book reviews.')
             + para(escape(text)))
    await try_send(OWNER_EMAIL, "New reader review awaiting approval", email_shell("New reader review", inner))


app.include_router(build_book_router(db, get_admin, client_ip, notify_review))
app.add_middleware(
    CORSMiddleware,
    allow_credentials="*" not in CORS_LIST,
    allow_origins=CORS_LIST,
    allow_methods=["*"],
    allow_headers=["*"],
)


async def seed():
    email = os.environ["ADMIN_EMAIL"].lower()
    if not await db.users.find_one({"email": email}):
        await db.users.insert_one({"email": email, "password_hash": hash_password(os.environ["ADMIN_PASSWORD"]),
                                   "name": "Admin", "role": "admin", "created_at": now_iso()})
    if await db.articles.count_documents({}) == 0:
        base = datetime.now(timezone.utc)
        for i, a in enumerate(SAMPLE_ARTICLES):
            ts = (base - timedelta(days=7 * i)).isoformat()
            await db.articles.insert_one(Article(**a, created_at=ts, updated_at=ts).to_mongo())


@app.on_event("startup")
async def startup():
    await ensure_indexes()
    await seed()


@app.on_event("shutdown")
async def shutdown():
    client.close()
