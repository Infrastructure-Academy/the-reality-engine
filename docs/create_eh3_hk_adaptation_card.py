from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from pathlib import Path

out=Path('/home/ubuntu/the-reality-engine/docs/EH3-HK-adaptation-card-v0.3.docx')
doc=Document()
sec=doc.sections[0]; sec.top_margin=Inches(.55); sec.bottom_margin=Inches(.55); sec.left_margin=Inches(.65); sec.right_margin=Inches(.65)
styles=doc.styles
styles['Normal'].font.name='Aptos'; styles['Normal'].font.size=Pt(9); styles['Normal'].font.color.rgb=RGBColor(35,48,58)
for name,size,color in [('Title',22,RGBColor(18,42,58)),('Heading 1',14,RGBColor(167,119,43)),('Heading 2',10,RGBColor(18,91,104))]:
    styles[name].font.name='Aptos Display'; styles[name].font.size=Pt(size); styles[name].font.bold=True; styles[name].font.color.rgb=color
p=doc.add_paragraph(style='Title'); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.add_run('EH3 — Hong Kong adaptation card')
p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.add_run('An Infrastructure Odyssey · reality engine TRE Guided Learning Platform · v0.3').bold=True
p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.add_run('Prepared for architect and BIM coordination review').italic=True

def heading(t): doc.add_heading(t,level=1)
def para(t): doc.add_paragraph(t)
def bullets(items):
    for x in items: doc.add_paragraph(x,style='List Bullet')
heading('What is being adapted')
para("Ir. Nigel T. Dearden’s March 2026 Maple Wood Mall record is the authored programme and experience precedent. EH3 carries forward its programme relationships: arrival portal, central host, twelve relay halls, shared 12 × 5 matrix, upload/convergence and public completion. EH3 is a new Hong Kong-adapted arrangement. It does not copy the Maple Wood site geometry and it does not use EH2 as a source.")
heading('The spatial decision made for EH3')
para('The visitor arrives at an entrance portal and enters a central Planetary Engine / Zero selection court. Twelve labelled relay pillars are visible around the host. Each pillar carries its relay card and operates as the door/threshold choice into one relay room. The visitor selects a pillar, crosses its threshold, explores the room, and returns or continues through the shared interpretation sequence.')
heading('Programme allowance')
bullets(['50,000 sqft, approximately 4,645 m² concept programme basis.','Entrance portal: 5,000 sqft / 465 m².','Twelve relay halls: 2,500 sqft each, 30,000 sqft / 2,787 m² total.','Planetary Engine / Zero selection court: 5,000 sqft / 465 m².','Big Data Wall / FIELD-01: 3,000 sqft / 279 m².','Upload room: 2,000 sqft / 186 m².','Gift Shop & Café completion zone: 5,000 sqft / 465 m².'])
heading('Shared spatial and app IDs')
para('Pxx identifies the visible pillar/card/door. TH-Pxx identifies the threshold. Rxx-HALL identifies the relay room. W1–W5 identify the five Web branches. L1–L5 identify Notice, Explain, Compare, Integrate and Decide. CIR-01 identifies the central host. FIELD-01, UPLOAD-01, CAFE-01 and CONV-01 identify shared support and completion states.')
heading('Controlled route')
para('EXT-01 → CIR-01 → Pxx / TH-Pxx → Rxx-HALL → W1–W5 → FIELD-01 / UPLOAD-01 → CAFE-01 / CONV-01')
heading('Review status')
para('The current plan, RDS and area schedule are a concept/BIM coordination basis for professional review. The package is not a statutory plan, construction issue, final cost plan, fire strategy, accessibility approval or claim of Arup approval. Site, occupancy, escape, accessibility, structure, MEP, acoustics, digital infrastructure, cost and statutory matters remain to be reviewed by the appointed professional team.')
heading('Controlled records')
para('EH3-HK-programme-plan-v0.4.svg / .png / .pdf · EH3-rds-v0.4.json · EH3-area-schedule-v0.4.csv · EH3-PROFESSIONAL-COORDINATION-BASIS-v0.3.md · EH3-BIM-2D-HANDOFF-v0.3.md')
# footer
p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=p.add_run('Current issue: v0.4 radial pillar/card/door concept. v0.2 and v0.3 are superseded historical issues.'); r.italic=True; r.font.size=Pt(8); r.font.color.rgb=RGBColor(100,110,115)
doc.save(out)
print(out)
