from __future__ import annotations

import csv
import json
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import DataBarRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.table import Table, TableStyleInfo

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
RDS_PATH = DOCS / "EH3-rds-v0.5.json"
SCHEDULE_PATH = DOCS / "EH3-area-schedule-v0.5.csv"
OUT_PATH = DOCS / "EH3-Room-Data-Sheets-v0.5.xlsx"

NAVY = "0B1F35"
GOLD = "D9B45B"
PALE_GOLD = "FFF4D6"
PALE_BLUE = "EAF2F8"
PALE_RED = "FDECEC"
RED = "9C0006"
TEXT = "1F2937"
GRID = "CBD5E1"
WHITE = "FFFFFF"

with RDS_PATH.open(encoding="utf-8") as f:
    rds = json.load(f)
with SCHEDULE_PATH.open(encoding="utf-8", newline="") as f:
    schedule = list(csv.DictReader(f))

wb = Workbook()
ws = wb.active
ws.title = "Overview"
for sheet in wb.worksheets:
    sheet.sheet_view.showGridLines = False

thin = Side(style="thin", color=GRID)
medium_gold = Side(style="medium", color=GOLD)


def title(ws, text, subtitle, last_col):
    ws.merge_cells(start_row=2, start_column=2, end_row=2, end_column=last_col)
    c = ws.cell(2, 2, text)
    c.font = Font(name="Georgia", size=18, bold=True, color=WHITE)
    c.fill = PatternFill("solid", fgColor=NAVY)
    c.alignment = Alignment(vertical="center")
    ws.row_dimensions[2].height = 34
    ws.merge_cells(start_row=3, start_column=2, end_row=3, end_column=last_col)
    c = ws.cell(3, 2, subtitle)
    c.font = Font(name="Calibri", size=10, italic=True, color=WHITE)
    c.fill = PatternFill("solid", fgColor=NAVY)
    c.alignment = Alignment(vertical="center", wrap_text=True)
    ws.row_dimensions[3].height = 28


def header_row(ws, row, start_col, labels):
    for i, label in enumerate(labels, start=start_col):
        c = ws.cell(row, i, label)
        c.font = Font(name="Georgia", size=10, bold=True, color=WHITE)
        c.fill = PatternFill("solid", fgColor=NAVY)
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = Border(top=medium_gold, bottom=medium_gold)
    ws.row_dimensions[row].height = 30


def style_table(ws, min_row, max_row, min_col, max_col):
    for row in ws.iter_rows(min_row=min_row, max_row=max_row, min_col=min_col, max_col=max_col):
        for c in row:
            c.font = Font(name="Calibri", size=10, color=TEXT)
            c.alignment = Alignment(vertical="center", wrap_text=True)
            c.border = Border(bottom=thin)
    for r in range(min_row + 1, max_row + 1):
        if r % 2 == 0:
            for c in ws[r][min_col - 1 : max_col]:
                c.fill = PatternFill("solid", fgColor="F8FAFC")

# Overview
for col, width in {"A": 3, "B": 28, "C": 24, "D": 24, "E": 24, "F": 24, "G": 3}.items():
    ws.column_dimensions[col].width = width
title(ws, "EH3 — Room Data Sheets / Exhibition Register", "An Infrastructure Odyssey · v0.5 · concept/BIM coordination basis for review", 6)
ws["B5"] = "DOCUMENT CONTROL"
ws["B5"].font = Font(name="Georgia", size=13, bold=True, color=NAVY)
control = [
    ("Model ID", rds["model_id"]),
    ("Units", rds["units"]),
    ("Envelope", f"{rds['envelope_m']['width']} m × {rds['envelope_m']['depth']} m; {rds['envelope_m']['area_m2']:,.1f} m²"),
    ("Room records", len(rds["rooms"])),
    ("Programme basis", "50,000 sqft / approximately 4,645 m²"),
    ("Source register", "EH3-rds-v0.5.json"),
    ("Area schedule", "EH3-area-schedule-v0.5.csv"),
]
for i, (label, value) in enumerate(control, start=6):
    ws.cell(i, 2, label).font = Font(bold=True, color=NAVY)
    ws.cell(i, 3, value)
    ws.cell(i, 3).alignment = Alignment(wrap_text=True)

ws["B15"] = "CONTENTS"
ws["B15"].font = Font(name="Georgia", size=13, bold=True, color=NAVY)
for i, (name, desc) in enumerate([
    ("Room Register", "17 source room records with stable IDs, dimensions and integration mappings"),
    ("Area Schedule", "Programme schedule with area totals and stated basis"),
    ("QA Flags", "Known coordination issues requiring review before controlled issue"),
    ("Definitions", "Identifiers, route contract and professional review boundary"),
], start=16):
    cell = ws.cell(i, 2, name)
    cell.hyperlink = f"#'{name}'!A1"
    cell.font = Font(color="0563C1", underline="single")
    ws.cell(i, 3, desc).alignment = Alignment(wrap_text=True)

ws["B22"] = "STATUS / LIMITATION"
ws["B22"].font = Font(name="Georgia", size=13, bold=True, color=NAVY)
ws.merge_cells("B23:F25")
ws["B23"] = (
    "This workbook is a transcription of the EH3 v0.5 JSON and CSV source records for review and sharing. "
    "It is a concept/BIM coordination basis, not a statutory plan, construction issue, final cost plan, "
    "fire strategy, accessibility approval or claim of professional approval."
)
ws["B23"].alignment = Alignment(wrap_text=True, vertical="top")
ws["B23"].fill = PatternFill("solid", fgColor=PALE_GOLD)

# Room Register
rr = wb.create_sheet("Room Register")
title(rr, "EH3 — Room Data Sheet Register", "Source: EH3-rds-v0.5.json · 17 records · stable IDs retained", 14)
headers = ["Room ID", "Portal ID", "Threshold ID", "Label", "Area (sqft)", "Area (m²)", "Width (m)", "Depth (m)", "Zone", "Web Branches", "Learning Levels", "Source", "Review Status"]
header_row(rr, 5, 2, headers)
for r, room in enumerate(rds["rooms"], start=6):
    values = [
        room.get("room_id"), room.get("portal_id"), room.get("threshold_id"), room.get("label"),
        room.get("area_sqft"), room.get("area_m2"), room.get("width_m"), room.get("depth_m"),
        room.get("zone"), ", ".join(room.get("web_branch_ids", [])), ", ".join(room.get("integration_level_ids", [])),
        "EH3-rds-v0.5.json", "Source register",
    ]
    for c, value in enumerate(values, start=2):
        rr.cell(r, c, value)
        rr.cell(r, c).alignment = Alignment(vertical="center", wrap_text=True)
    rr.row_dimensions[r].height = 28
style_table(rr, 6, 5 + len(rds["rooms"]), 2, 14)
rr.freeze_panes = "B6"
rr.auto_filter.ref = f"B5:N{5 + len(rds['rooms'])}"
widths = [16, 12, 16, 20, 14, 14, 12, 12, 22, 18, 18, 24, 18]
for idx, width in enumerate(widths, start=2): rr.column_dimensions[get_column_letter(idx)].width = width
for row in range(6, 6 + len(rds["rooms"])):
    for col in [6, 7, 8, 9]: rr.cell(row, col).number_format = '#,##0.00'
    rr.cell(row, 6).number_format = '#,##0'

# Area Schedule
asheet = wb.create_sheet("Area Schedule")
title(asheet, "EH3 — Area Schedule", "Source: EH3-area-schedule-v0.5.csv · concept programme basis", 8)
headers = ["Room ID", "Category", "Area (sqft)", "Area (m²)", "Count", "Basis"]
header_row(asheet, 5, 2, headers)
for r, item in enumerate(schedule, start=6):
    values = [item["room_id"], item["category"], int(item["area_sqft"]), float(item["area_m2"]), int(item["count"]), item["basis"]]
    for c, value in enumerate(values, start=2): asheet.cell(r, c, value)
style_table(asheet, 6, 5 + len(schedule), 2, 7)
asheet.freeze_panes = "B6"
asheet.auto_filter.ref = f"B5:G{5 + len(schedule)}"
for col, width in {"B": 18, "C": 34, "D": 16, "E": 16, "F": 10, "G": 58}.items(): asheet.column_dimensions[col].width = width
for row in range(6, 6 + len(schedule)):
    asheet.cell(row, 4).number_format = '#,##0'
    asheet.cell(row, 5).number_format = '#,##0.00'
asheet.conditional_formatting.add(f"D6:D{5 + len(schedule)}", DataBarRule(start_type="min", end_type="max", color=GOLD))

# QA Flags
qa = wb.create_sheet("QA Flags")
title(qa, "EH3 — QA Flags", "Issues recorded for review; source data has not been silently altered", 8)
header_row(qa, 5, 2, ["Priority", "Issue", "Evidence", "Required action", "Status"])
flags = [
    ("HIGH", "Hall 11 / Hall 12 label order differs between plan imagery and RDS JSON.", "Plans show Hall 11 = ORBIT and Hall 12 = HUMAN NODES; EH3-rds-v0.5.json records R11 = HUMAN NODES and R12 = ORBIT.", "Confirm canonical numbering before the next controlled issue and update plan/RDS/app consistently.", "OPEN"),
    ("MEDIUM", "Conceptual coordinates are not survey or construction coordinates.", "RDS v0.5 coordinate_status field.", "Retain professional coordination boundary; do not use as construction issue.", "RECORDED"),
    ("MEDIUM", "Programme allowance and geometric module area use different bases.", "RDS v0.5: 15.00 m × 15.50 m module; programme allowance 2,500 sqft / approximately 232 m².", "Confirm final wall build-ups, service zones, occupancy and clearances during professional coordination.", "OPEN"),
]
for r, row in enumerate(flags, start=6):
    for c, value in enumerate(row, start=2):
        qa.cell(r, c, value)
        qa.cell(r, c).alignment = Alignment(wrap_text=True, vertical="top")
    qa.row_dimensions[r].height = 62
style_table(qa, 6, 5 + len(flags), 2, 6)
for col, width in {"B": 14, "C": 40, "D": 62, "E": 62, "F": 18}.items(): qa.column_dimensions[col].width = width
for r in range(6, 9):
    qa.cell(r, 2).fill = PatternFill("solid", fgColor=PALE_RED if qa.cell(r, 2).value == "HIGH" else PALE_GOLD)
    qa.cell(r, 6).font = Font(bold=True, color=RED if qa.cell(r, 6).value == "OPEN" else "2E7D32")

# Definitions
_defs = wb.create_sheet("Definitions")
title(_defs, "EH3 — Definitions and Review Boundary", "Stable identifiers and route contract carried from EH3-HANDOFF-README.md", 8)
header_row(_defs, 5, 2, ["Term", "Definition", "Source / note"])
defs = [
    ("EXT-01", "Entrance condition / arrival portal", "EH3 handoff README"),
    ("CIR-01", "Planetary Engine / Zero selection court", "EH3 handoff README"),
    ("Pxx / TH-Pxx", "Visible calling card / gate and threshold", "EH3 handoff README"),
    ("Rxx-HALL", "Named relay realm", "EH3 handoff README"),
    ("W1–W5", "Web branches", "EH3 handoff README"),
    ("L1–L5", "Notice, Explain, Compare, Integrate and Decide", "EH3 handoff README"),
    ("Route", "EXT-01 → CIR-01 → Pxx / TH-Pxx → Rxx-HALL → W1–W5 → FIELD-01 / UPLOAD-01 → CAFE-01 / CONV-01", "EH3 handoff README"),
    ("Professional boundary", "Concept/BIM coordination basis only; not statutory, construction, fire, accessibility, cost or professional approval issue.", "EH3 handoff README"),
]
for r, row in enumerate(defs, start=6):
    for c, value in enumerate(row, start=2):
        _defs.cell(r, c, value)
        _defs.cell(r, c).alignment = Alignment(wrap_text=True, vertical="top")
    _defs.row_dimensions[r].height = 38
style_table(_defs, 6, 5 + len(defs), 2, 4)
for col, width in {"B": 24, "C": 92, "D": 34}.items(): _defs.column_dimensions[col].width = width

for sheet in wb.worksheets:
    sheet.sheet_properties.pageSetUpPr.fitToPage = True
    sheet.page_setup.fitToWidth = 1
    sheet.page_setup.fitToHeight = 0
    sheet.page_margins.left = 0.3
    sheet.page_margins.right = 0.3
    sheet.page_margins.top = 0.5
    sheet.page_margins.bottom = 0.5

wb.save(OUT_PATH)
print(OUT_PATH)
