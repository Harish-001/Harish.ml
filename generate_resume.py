from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    KeepTogether,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)


OUT = Path(__file__).parent / "assets" / "Harish-Katreddi-Resume.pdf"
OUT.parent.mkdir(parents=True, exist_ok=True)

BG = colors.HexColor("#09090B")
PANEL = colors.HexColor("#171619")
TEXT = colors.HexColor("#F1EDEB")
MUTED = colors.HexColor("#A9A1A5")
RED = colors.HexColor("#B85C73")
LINE = colors.HexColor("#3A3338")


styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="ResumeTitle", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=31, leading=31, textColor=TEXT, spaceAfter=5))
styles.add(ParagraphStyle(name="ResumeSubtitle", parent=styles["Normal"], fontName="Helvetica", fontSize=9.5, leading=13, textColor=RED, tracking=1.3, spaceAfter=14))
styles.add(ParagraphStyle(name="Kicker", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=7.5, leading=10, textColor=RED, tracking=1.5, spaceBefore=12, spaceAfter=7))
styles.add(ParagraphStyle(name="BodyResume", parent=styles["BodyText"], fontName="Helvetica", fontSize=9.2, leading=13, textColor=MUTED, spaceAfter=5))
styles.add(ParagraphStyle(name="BodyStrong", parent=styles["BodyText"], fontName="Helvetica-Bold", fontSize=10.5, leading=13, textColor=TEXT, spaceAfter=3))
styles.add(ParagraphStyle(name="Role", parent=styles["BodyText"], fontName="Helvetica-Bold", fontSize=11, leading=14, textColor=TEXT, spaceAfter=2))
styles.add(ParagraphStyle(name="Org", parent=styles["BodyText"], fontName="Helvetica", fontSize=9, leading=12, textColor=RED, spaceAfter=4))
styles.add(ParagraphStyle(name="Date", parent=styles["BodyText"], fontName="Helvetica-Bold", fontSize=7.5, leading=10, textColor=MUTED, alignment=TA_RIGHT))
styles.add(ParagraphStyle(name="Small", parent=styles["BodyText"], fontName="Helvetica", fontSize=7.5, leading=10.5, textColor=MUTED))
styles.add(ParagraphStyle(name="Footer", parent=styles["BodyText"], fontName="Helvetica", fontSize=7, leading=9, textColor=MUTED))


def p(text, style="BodyResume"):
    return Paragraph(text, styles[style])


def section(title):
    return p(title.upper(), "Kicker")


def role(title, org, date, description, note):
    left = [p(title, "Role"), p(org, "Org"), p(description, "BodyResume"), p(note.upper(), "Small")]
    right = p(date.upper(), "Date")
    table = Table([[left, right]], colWidths=[137 * mm, 37 * mm])
    table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ALIGN", (1, 0), (1, 0), "RIGHT"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("LINEBELOW", (0, 0), (-1, 0), 0.45, LINE),
    ]))
    return table


def compact_role(title, org, date, description):
    left = [p(title, "Role"), p(f"{org}  |  {description}", "Small")]
    right = p(date.upper(), "Date")
    table = Table([[left, right]], colWidths=[137 * mm, 37 * mm])
    table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ALIGN", (1, 0), (1, 0), "RIGHT"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("LINEBELOW", (0, 0), (-1, 0), 0.45, LINE),
    ]))
    return table


def tags(items):
    cells = [p(item, "Small") for item in items]
    table = Table([cells], colWidths=[174 * mm / max(1, len(cells))])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), PANEL),
        ("BOX", (0, 0), (-1, -1), 0.4, LINE),
        ("INNERGRID", (0, 0), (-1, -1), 0.4, LINE),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return table


def draw_page(canvas, doc):
    canvas.saveState()
    width, height = A4
    canvas.setFillColor(BG)
    canvas.rect(0, 0, width, height, fill=1, stroke=0)
    canvas.setStrokeColor(LINE)
    canvas.setLineWidth(0.5)
    canvas.line(18 * mm, 14 * mm, width - 18 * mm, 14 * mm)
    canvas.setFillColor(MUTED)
    canvas.setFont("Helvetica", 7)
    canvas.drawString(18 * mm, 9 * mm, "HAVREN / KATREDDI HARISH")
    canvas.drawRightString(width - 18 * mm, 9 * mm, f"{doc.page:02d}")
    canvas.restoreState()


doc = BaseDocTemplate(
    str(OUT),
    pagesize=A4,
    leftMargin=18 * mm,
    rightMargin=18 * mm,
    topMargin=17 * mm,
    bottomMargin=21 * mm,
    title="Katreddi Harish - Resume",
    author="Katreddi Harish",
)
frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="resume")
doc.addPageTemplates([PageTemplate(id="dark", frames=frame, onPage=draw_page)])

story = [
    p("KATREDDI<br/>HARISH", "ResumeTitle"),
    p("AEROSPACE ENGINEER  +  CREATIVE DESIGNER", "ResumeSubtitle"),
    p("I design for the skies and create for the world. Aerospace engineering undergraduate working across rocket propulsion, CAD, engineering research, brand identity and visual communication.", "BodyResume"),
    Spacer(1, 3 * mm),
    tags(["INDIA", "B.TECH AEROSPACE ENGINEERING", "EXPECTED GRADUATION / 2028"]),
    section("Profile"),
    p("Katreddi Harish is a B.Tech Aerospace Engineering undergraduate at Hindustan Institute of Technology and Science. Interests include rocket propulsion, nozzle design, aerospace design, CAD modelling, CFD fundamentals, structural analysis and creative visual communication.", "BodyResume"),
    section("Education"),
    compact_role("B.Tech Aerospace Engineering", "Hindustan Institute of Technology and Science", "Expected 2028", "Undergraduate study with interests spanning propulsion, aerospace design, CAD, analysis and engineering research."),
    section("Experience"),
    compact_role("Research Intern", "R4 Aerospace & Defence Pvt. Ltd.", "Dec 2026 - Present", "Remote, project-based R&D internship; initial research project and technical responsibilities are being finalised."),
    compact_role("Rocket Design Intern", "MARS Exploration Pvt. Ltd.", "Jun 2026 - Aug 2026", "Completed a 12-week program covering rocket systems, propulsion fundamentals, nozzle design and engineering documentation."),
    compact_role("Web Designing Intern", "Gowan Biotech", "Jun 2025", "Designed front-end features for a mobile application and supported branding, logo design, visual assets and social-media content."),
    compact_role("Designing Team Head", "NSS Cell - HITS", "Leadership", "Supported visual communication for student initiatives and events through posters, banners, invitations and certificates."),
    PageBreak(),
    p("KATREDDI HARISH", "ResumeTitle"),
    p("SELECTED PROJECTS, SKILLS & ACTIVITIES", "ResumeSubtitle"),
    section("Selected projects"),
    p("<b>Variable Area Rocket Nozzle Actuation Mechanism</b><br/>Team project focused on the design, analysis and prototype development of a servo-actuated variable-area rocket-nozzle mechanism for reusable launch vehicles. Current work spans concept definition, CAD, engineering analysis and actuator/control-system prototyping.", "BodyResume"),
    p("<b>Liquid Rocket Engine Nozzle Performance Analysis</b><br/>Preliminary 50 kN sea-level LOX/RP-1 nozzle design and performance study completed during the MARS Exploration Rocket Design Internship. Expansion-ratio comparisons and a Rao-bell CAD representation are recorded in the portfolio.", "BodyResume"),
    section("Technical skills"),
    tags(["CATIA V5", "3DEXPERIENCE", "ANSYS MECHANICAL", "ANSYS FLUENT"]),
    Spacer(1, 2 * mm),
    tags(["MATLAB", "AUTOCAD", "FUSION 360", "CFD", "STRUCTURAL ANALYSIS"]),
    Spacer(1, 2 * mm),
    tags(["ROCKET PROPULSION", "ADOBE ILLUSTRATOR", "CORELDRAW", "CANVA"]),
    Spacer(1, 2 * mm),
    tags(["BRAND IDENTITY", "TYPOGRAPHY", "POSTER DESIGN", "DIGITAL ARTWORK"]),
    section("Activities and records"),
    role("Editorial Wing", "Nebula Astro Club", "Campus activity", "Editorial wing participation as listed in the portfolio record.", "Editorial / campus activities"),
    role("NASA Open Science 101", "Certificate of Achievement", "Completed Jul 2026", "Certificate record listed in the supplied portfolio.", "Certificate"),
    role("FEMMAS 2026", "National-level workshop", "2026", "Finite Element Methods for Mechanical & Aerospace Structures, with ANSYS and LS-DYNA hands-on training.", "Workshop / CAE"),
    section("Contact"),
    p("<b>Email:</b> katreddiharish@gmail.com<br/><b>LinkedIn:</b> linkedin.com/in/harish-katreddi-729901394<br/><b>Instagram:</b> instagram.com/Harishk_10<br/><b>GitHub:</b> github.com/Harish-001", "BodyResume"),
]

doc.build(story)
print(OUT)
