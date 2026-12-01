from functools import lru_cache
from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak

NAVY = colors.HexColor("#10243D")
BLUE = colors.HexColor("#1F4265")
GOLD = colors.HexColor("#D5AE68")
MIST = colors.HexColor("#F3F6F9")
SLATE = colors.HexColor("#4A5D75")

FILENAME = "FersiLogic-ISO-27001-Readiness-Checklist.pdf"

SECTIONS = [
    ("1. Context and scope (Clause 4)", [
        "Internal and external issues affecting information security are identified and documented.",
        "Interested parties (customers, regulators, partners, staff) and their requirements are listed.",
        "Legal, regulatory and contractual security obligations are recorded in a register.",
        "The ISMS scope is documented, including locations, services, teams and technology in scope.",
        "Interfaces and dependencies with out-of-scope functions and suppliers are defined.",
    ]),
    ("2. Leadership and commitment (Clause 5)", [
        "Top management has approved an information security policy and communicated it to staff.",
        "Information security objectives are aligned with business strategy.",
        "ISMS roles, responsibilities and authorities are assigned and documented.",
        "A named person is accountable for the ISMS and reports on its performance to leadership.",
        "Budget, people and time have been committed to the implementation.",
    ]),
    ("3. Risk assessment and planning (Clause 6)", [
        "A risk assessment methodology is defined, with criteria for likelihood, impact and acceptance.",
        "An information asset inventory exists with owners assigned.",
        "A risk assessment has been completed and risk owners have been identified.",
        "A risk treatment plan is approved by risk owners, with actions, owners and dates.",
        "A Statement of Applicability covers all 93 Annex A controls with justification for each.",
        "Measurable security objectives are set, with plans to achieve them.",
        "Changes to the ISMS are planned and controlled.",
    ]),
    ("4. Support and documentation (Clause 7)", [
        "Competence requirements for security roles are defined and evidence of competence is kept.",
        "Security awareness training is delivered at onboarding and at least annually.",
        "Internal and external security communications are planned (what, when, who, how).",
        "Documented information is version-controlled, approved, and accessible to those who need it.",
        "Records needed as audit evidence are retained and protected.",
    ]),
    ("5. Operation (Clause 8)", [
        "Risk assessments are repeated at planned intervals and when significant changes occur.",
        "Risk treatment actions are being implemented and tracked to closure.",
        "Outsourced processes and suppliers relevant to the ISMS are identified and controlled.",
        "Operational procedures exist for the controls selected in the Statement of Applicability.",
    ]),
    ("6. Performance evaluation (Clause 9)", [
        "Metrics are defined to monitor ISMS and control effectiveness, and results are reviewed.",
        "An internal audit programme is defined, covering the full scope within the audit cycle.",
        "At least one internal audit has been completed by a competent, independent auditor.",
        "A management review has been held, with documented inputs, decisions and actions.",
    ]),
    ("7. Improvement (Clause 10)", [
        "Nonconformities are logged with root cause analysis and corrective actions.",
        "Corrective actions are verified for effectiveness before closure.",
        "Opportunities for continual improvement are captured and prioritised.",
    ]),
    ("8. Annex A: Organisational controls (A.5)", [
        "Topic-specific policies (access control, acceptable use, classification, etc.) are published.",
        "Information is classified and labelled, with handling rules for each level.",
        "Access rights are granted on least privilege, reviewed regularly and removed promptly.",
        "Supplier security requirements are in contracts and key suppliers are reviewed periodically.",
        "Cloud services are governed by defined acquisition, use and exit processes.",
        "An incident management process covers reporting, triage, response and lessons learned.",
        "Business continuity and ICT readiness plans are documented and tested.",
        "Threat intelligence is collected and used to inform risk decisions.",
        "Personal data is identified and protected in line with applicable privacy law.",
    ]),
    ("9. Annex A: People controls (A.6)", [
        "Background verification is performed before employment, proportionate to the role.",
        "Employment contracts and NDAs include information security responsibilities.",
        "A disciplinary process exists for security policy violations.",
        "Remote working is governed by defined security rules.",
        "Staff know how to report security events and weaknesses.",
    ]),
    ("10. Annex A: Physical controls (A.7)", [
        "Secure areas are defined with physical entry controls and visitor management.",
        "Premises are monitored for unauthorised physical access.",
        "Clear desk and clear screen rules are applied.",
        "Equipment and storage media are protected, maintained and securely disposed of.",
    ]),
    ("11. Annex A: Technological controls (A.8)", [
        "Endpoint devices are managed, encrypted and protected against malware.",
        "Privileged access is restricted, and strong authentication (MFA) is enforced.",
        "Technical vulnerabilities are identified, prioritised and patched within defined timelines.",
        "Secure configuration baselines are defined and applied to systems and cloud services.",
        "Backups are taken, protected and restoration is tested.",
        "Logging and monitoring detect anomalous activity, and logs are protected from tampering.",
        "Networks are segregated and network services are secured.",
        "Cryptography and key management follow a defined policy.",
        "Secure development practices cover design, coding, testing and change management.",
        "Data leakage prevention, data masking and secure deletion are applied where needed.",
    ]),
    ("12. Certification audit readiness", [
        "An accredited certification body has been selected and Stage 1 / Stage 2 dates agreed.",
        "Mandatory documents and records are complete, approved and easy to retrieve.",
        "At least two to three months of operating evidence exists for key controls.",
        "Internal audit findings and management review actions are closed or have agreed plans.",
        "Staff in scope can explain the security policy and their own responsibilities.",
    ]),
]


def _page(canvas, doc):
    w, h = A4
    canvas.saveState()
    canvas.setFillColor(NAVY)
    canvas.rect(0, h - 14 * mm, w, 14 * mm, stroke=0, fill=1)
    canvas.setFillColor(GOLD)
    canvas.rect(0, h - 15 * mm, w, 1 * mm, stroke=0, fill=1)
    canvas.setFillColor(colors.white)
    canvas.setFont("Helvetica-Bold", 9)
    canvas.drawString(18 * mm, h - 9 * mm, "FERSILOGIC  |  CYBERSECURITY ADVISORY")
    canvas.setFont("Helvetica", 8)
    canvas.drawRightString(w - 18 * mm, h - 9 * mm, "ISO/IEC 27001:2022 Readiness Checklist")
    canvas.setFillColor(SLATE)
    canvas.drawString(18 * mm, 10 * mm, "Guidance only. Not a substitute for a formal gap assessment or certification audit.")
    canvas.drawRightString(w - 18 * mm, 10 * mm, f"Page {doc.page}")
    canvas.restoreState()


@lru_cache(maxsize=1)
def build_checklist_pdf() -> bytes:
    buf = BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=26 * mm,
                            bottomMargin=20 * mm, title="ISO 27001 Readiness Checklist", author="FersiLogic")
    eyebrow = ParagraphStyle("eyebrow", fontName="Helvetica-Bold", fontSize=9, textColor=GOLD, leading=12)
    title = ParagraphStyle("title", fontName="Helvetica-Bold", fontSize=28, textColor=NAVY, leading=32)
    body = ParagraphStyle("body", fontName="Helvetica", fontSize=10.5, textColor=SLATE, leading=15)
    head = ParagraphStyle("head", fontName="Helvetica-Bold", fontSize=12, textColor=colors.white, leading=15)
    item = ParagraphStyle("item", fontName="Helvetica", fontSize=9.5, textColor=NAVY, leading=13)
    col = ParagraphStyle("col", fontName="Helvetica-Bold", fontSize=7.5, textColor=BLUE, alignment=1)

    total = sum(len(items) for _, items in SECTIONS)
    flow = [
        Paragraph("READINESS CHECKLIST", eyebrow), Spacer(1, 4 * mm),
        Paragraph("ISO/IEC 27001:2022<br/>Readiness Checklist", title), Spacer(1, 6 * mm),
        Paragraph(f"Use these {total} checkpoints to gauge how prepared your organisation is for ISO 27001 "
                  "certification. For each item, mark <b>Yes</b>, <b>Partial</b> or <b>No</b>. Items marked "
                  "Partial or No form your initial gap list.", body), Spacer(1, 3 * mm),
        Paragraph("<b>How to read your result:</b> mostly Yes - you are close to audit-ready; a mix of Yes and "
                  "Partial - plan a focused 3 to 6 month programme; mostly No - start with scope, risk "
                  "assessment and leadership commitment.", body), Spacer(1, 8 * mm),
    ]
    widths = [doc.width - 51 * mm, 15 * mm, 21 * mm, 15 * mm]
    for name, items in SECTIONS:
        rows = [[Paragraph(name, head), Paragraph('<font color="white">YES</font>', col),
                 Paragraph('<font color="white">PARTIAL</font>', col), Paragraph('<font color="white">NO</font>', col)]]
        rows += [[Paragraph(text, item), "", "", ""] for text in items]
        table = Table(rows, colWidths=widths, repeatRows=1)
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), NAVY),
            ("LINEBELOW", (0, 0), (-1, 0), 1.2, GOLD),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, MIST]),
            ("GRID", (1, 1), (-1, -1), 0.5, colors.HexColor("#C5D0DC")),
            ("LINEBELOW", (0, 1), (0, -1), 0.5, colors.HexColor("#E1E7EE")),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("LEFTPADDING", (0, 0), (0, -1), 8),
        ]))
        flow += [table, Spacer(1, 7 * mm)]
    flow += [
        PageBreak(), Paragraph("NEXT STEP", eyebrow), Spacer(1, 4 * mm),
        Paragraph("Turn your gaps into a plan.", title), Spacer(1, 6 * mm),
        Paragraph("FersiLogic helps growing organisations move from gap assessment to certification with an "
                  "integrated, audit-ready management system for ISO 27001, ISO 27701 and ISO 42001.", body),
        Spacer(1, 4 * mm),
        Paragraph("Book a confidential 30-minute conversation with Parvez Chhapgar to review your results:", body),
        Spacer(1, 3 * mm),
        Paragraph('<b>Calendar:</b> <a href="https://calendly.com/fersilogic/30min" color="#1F4265">'
                  "calendly.com/fersilogic/30min</a>", body),
        Paragraph("<b>Email:</b> FersiLogic@gmail.com", body),
    ]
    doc.build(flow, onFirstPage=_page, onLaterPages=_page)
    return buf.getvalue()


QUIZ = [
    ("Governance and scope", [
        "We have a documented ISMS scope covering the locations, services, teams and technology involved.",
        "Top management has approved an information security policy and communicated it to staff.",
        "Security roles and responsibilities are assigned, with a named person accountable for the ISMS.",
        "Legal, regulatory and contractual security obligations are recorded and kept up to date.",
    ]),
    ("Risk management", [
        "We have a defined risk assessment methodology with criteria for likelihood, impact and acceptance.",
        "A risk assessment has been completed against an up-to-date information asset inventory.",
        "A risk treatment plan is approved by risk owners, with actions, owners and dates.",
        "A Statement of Applicability covers all 93 Annex A controls with a justification for each.",
    ]),
    ("People and documentation", [
        "Security awareness training is delivered at onboarding and at least annually.",
        "Policies and procedures are version-controlled, approved and accessible to those who need them.",
        "Background checks and confidentiality agreements are in place for staff in scope.",
        "Staff know how to report security events and weaknesses.",
    ]),
    ("Technical and operational controls", [
        "Access rights follow least privilege, are reviewed regularly, and MFA is enforced for privileged access.",
        "Vulnerabilities are identified and patched within defined timelines.",
        "Backups are taken, protected and restoration is tested.",
        "Logging, monitoring and an incident response process are in place and exercised.",
    ]),
    ("Assurance and audit readiness", [
        "Key suppliers have security requirements in contracts and are reviewed periodically.",
        "An internal audit covering the ISMS scope has been completed by an independent, competent auditor.",
        "A management review has been held with documented decisions and actions.",
        "Nonconformities are logged with root cause analysis and corrective actions tracked to closure.",
    ]),
]
QUIZ_LEN = sum(len(q) for _, q in QUIZ)


def score_quiz(answers: list[int]) -> dict:
    areas, i = [], 0
    for name, questions in QUIZ:
        part = answers[i:i + len(questions)]
        i += len(questions)
        areas.append({"name": name, "score": round(sum(part) * 100 / (2 * len(questions)))})
    score = round(sum(answers) * 100 / (2 * QUIZ_LEN))
    if score >= 80:
        band, advice = "Close to audit-ready", "Your foundations are strong. Focus on closing the remaining gaps and gathering operating evidence before booking your Stage 1 audit."
    elif score >= 50:
        band, advice = "Good progress, clear gaps", "The core is in place but there are gaps an auditor would raise. A focused three to six month programme should get you certification-ready."
    else:
        band, advice = "Early stage", "Start with scope, leadership commitment and a risk assessment. With a structured plan, most organisations reach certification within six to twelve months."
    return {"score": score, "band": band, "advice": advice, "areas": areas}
