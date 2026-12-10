from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

out='/home/ubuntu/the-reality-engine/docs/EH3-HK-adaptation-card-v0.2.docx'
doc=Document()
sec=doc.sections[0]
sec.top_margin=Inches(.55); sec.bottom_margin=Inches(.55); sec.left_margin=Inches(.65); sec.right_margin=Inches(.65)
styles=doc.styles
styles['Normal'].font.name='Aptos'; styles['Normal'].font.size=Pt(9)
for s in ['Title','Heading 1','Heading 2']:
    styles[s].font.name='Aptos Display'

t=doc.add_paragraph(); t.alignment=WD_ALIGN_PARAGRAPH.CENTER
r=t.add_run('EH3 — An Infrastructure Odyssey'); r.bold=True; r.font.size=Pt(20); r.font.color.rgb=__import__('docx').shared.RGBColor(15,45,65)
t=doc.add_paragraph(); t.alignment=WD_ALIGN_PARAGRAPH.CENTER
r=t.add_run('Hong Kong adaptation and audit card v0.2'); r.bold=True; r.font.size=Pt(12)

doc.add_heading('Controlling baseline', level=1)
doc.add_paragraph("Nigel T. Dearden’s March 2026 Maple Wood Mall deck is the programme and experience baseline. EH3 must preserve its operating logic: entrance portal, central Holodeck/selection chamber, twelve dedicated relay halls, five Web layers, shared matrix/data interpretation, upload/convergence and public completion. EH3 must author new geometry for Hong Kong and must not silently copy the Maple Wood site plan or EH2 geometry.")

doc.add_heading('EH3 coordinated adaptation', level=1)
table=doc.add_table(rows=1, cols=3); table.alignment=WD_TABLE_ALIGNMENT.CENTER; table.style='Table Grid'
h=table.rows[0].cells
for c,v in zip(h,['Programme function','EH3 v0.2 record','Review status']): c.text=v
rows=[
('Arrival / threshold','EXT-01 → ARR-01 → CIR-01; La Menara arrival cue','Concept coordination'),
('Host / selection','CIR-01, 18 m × 18 m, Planetary Engine / Zero','Concept coordination'),
('Relay halls','R01–R12, each with Pxx, TH-Pxx and W1–W5','Concept coordination'),
('Shared interpretation','FIELD-01, 12 × 5 matrix / 60-node interpretation','Concept coordination'),
('Return / completion','CONV-01, reflection, integration, decision and saved progress','Concept coordination'),
('Envelope','40 m × 50 m = 2,000 m² gross planning basis','PoC assumption; review required')]
for row in rows:
    cells=table.add_row().cells
    for c,v in zip(cells,row): c.text=v

doc.add_heading('Hong Kong allowances to review', level=1)
doc.add_paragraph('The v0.2 plan is a planning basis, not a statutory layout. Arup review is requested for Hong Kong site and code context, accessibility, fire and escape, occupancy, structural and MEP allowances, acoustic separation, climate and environmental conditions, digital-twin data requirements, technology procurement and cost planning. The area is a PoC assumption and must not be presented as a final Hong Kong tenancy or construction answer.')

doc.add_heading('Audit files', level=1)
doc.add_paragraph('The project folder contains the source Maple Wood deck/PDF record, EH3 v0.2 plan in PDF/PNG/SVG, v0.2 RDS, v0.2 area schedule, design basis, provenance record, T·PARK notes, comparison record, handoff README and Arup review pack. The same stable identifiers are used across the plan, RDS, area schedule and app contract.')

doc.add_heading('Decision requested', level=1)
doc.add_paragraph('Confirm whether EH3 v0.2 is an acceptable concept-coordination basis for the route, twelve-relay programme, five-Web mapping, shared matrix field, return/completion zone and Hong Kong adaptation review. This card does not claim Arup approval or construction readiness.')

doc.save(out)
print(out)
