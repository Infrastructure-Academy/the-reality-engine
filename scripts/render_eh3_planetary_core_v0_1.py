from math import cos, sin, radians
from pathlib import Path
import cairosvg

OUT = Path('/home/ubuntu/the-reality-engine/docs')
W, H = 1800, 1200
cx, cy = 600, 610
outer_r = 355
room_w, room_h = 150, 82
realms = ['FIRE','TREE','RIVER','HORSE','ROADS','SHIPS','LOOM','RAIL','ENGINE','AAA TRIAD','ORBIT','HUMAN NODES']
svg=[]
svg.append(f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<defs>
 <filter id="shadow"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-opacity=".25"/></filter>
 <radialGradient id="planet"><stop offset="0" stop-color="#fff6bd"/><stop offset=".5" stop-color="#e4ab3f"/><stop offset="1" stop-color="#7e4b17"/></radialGradient>
 <linearGradient id="gold" x1="0" x2="1"><stop stop-color="#c68c26"/><stop offset=".5" stop-color="#ffe09a"/><stop offset="1" stop-color="#9b671c"/></linearGradient>
</defs>
<rect width="100%" height="100%" fill="#f7f5ee"/>
<text x="80" y="70" font-family="Arial" font-size="28" font-weight="700" fill="#162d3a">EH3 — AN INFRASTRUCTURE ODYSSEY</text>
<text x="80" y="108" font-family="Arial" font-size="18" fill="#8a5b1b">PLANETARY ENGINE / ZERO · CENTRAL CORE PLAN · VISUAL COORDINATION SHEET v0.1</text>
<line x1="80" y1="132" x2="1720" y2="132" stroke="#c89432" stroke-width="3"/>
<!-- envelope -->
<circle cx="{cx}" cy="{cy}" r="{outer_r+125}" fill="#eef3f3" stroke="#748a8c" stroke-width="3" stroke-dasharray="10 8"/>
<circle cx="{cx}" cy="{cy}" r="{outer_r}" fill="#102b38" stroke="#c89432" stroke-width="7" filter="url(#shadow)"/>
<circle cx="{cx}" cy="{cy}" r="310" fill="none" stroke="#c89432" stroke-width="2" stroke-dasharray="8 10"/>
<text x="1180" y="155" text-anchor="start" font-family="Arial" font-size="16" fill="#53686c">CORE ORIENTATION / VISITOR CIRCULATION ENVELOPE</text>
''')
# radial gates and rooms
for i, name in enumerate(realms):
    a = -90 + i*30
    ar = radians(a)
    gx, gy = cx + 300*cos(ar), cy + 300*sin(ar)
    px, py = cx + 190*cos(ar), cy + 190*sin(ar)
    rx, ry = cx + (outer_r+70)*cos(ar), cy + (outer_r+70)*sin(ar)
    # route ray
    svg.append(f'<line x1="{cx}" y1="{cy}" x2="{rx}" y2="{ry}" stroke="#d8b260" stroke-width="3" stroke-dasharray="9 8" opacity=".8"/>')
    # room rectangle centered on radial point
    svg.append(f'<g transform="translate({rx},{ry}) rotate({a+90})"><rect x="{-room_w/2}" y="{-room_h/2}" width="{room_w}" height="{room_h}" rx="7" fill="#fffdf6" stroke="#b17b24" stroke-width="3" filter="url(#shadow)"/><text x="0" y="-8" text-anchor="middle" font-family="Arial" font-size="16" font-weight="700" fill="#163746">{name}</text><text x="0" y="16" text-anchor="middle" font-family="Arial" font-size="12" fill="#7c5a25">R{i+1:02d}-HALL</text></g>')
    # gate/pillar
    svg.append(f'<g transform="translate({gx},{gy}) rotate({a+90})"><rect x="-25" y="-38" width="50" height="76" rx="5" fill="url(#gold)" stroke="#fff1bd" stroke-width="3" filter="url(#shadow)"/><rect x="-17" y="-25" width="34" height="30" fill="#153645" stroke="#f5d77e" stroke-width="2"/><text x="0" y="-6" text-anchor="middle" font-family="Arial" font-size="10" font-weight="700" fill="#fff6cf">P{i+1:02d}</text><text x="0" y="58" text-anchor="middle" font-family="Arial" font-size="11" fill="#f9e6a6">CARD / GATE</text></g>')
    # threshold marker
    svg.append(f'<circle cx="{px}" cy="{py}" r="10" fill="#d94c3d" stroke="#fff" stroke-width="3"/><text x="{px+14}" y="{py+5}" font-family="Arial" font-size="10" fill="#fff">TH-P{i+1:02d}</text>')
# planet
svg.append(f'<circle cx="{cx}" cy="{cy}" r="112" fill="url(#planet)" stroke="#fff0a9" stroke-width="6" filter="url(#shadow)"/>')
svg.append(f'<ellipse cx="{cx}" cy="{cy}" rx="112" ry="35" fill="none" stroke="#fff5c7" stroke-width="3" opacity=".8"/>')
svg.append(f'<ellipse cx="{cx}" cy="{cy}" rx="55" ry="112" fill="none" stroke="#fff5c7" stroke-width="2" opacity=".65"/>')
svg.append(f'<text x="{cx}" y="{cy-8}" text-anchor="middle" font-family="Arial" font-size="24" font-weight="700" fill="#172f3b">PLANET</text><text x="{cx}" y="{cy+24}" text-anchor="middle" font-family="Arial" font-size="20" fill="#172f3b">ZERO / HOST</text>')
# arrival route
svg.append(f'<path d="M {cx} {cy+555} L {cx} {cy+410} L {cx} {cy+220}" fill="none" stroke="#e35d3f" stroke-width="8" marker-end="url(#arrow)"/>')
svg.append(f'<text x="{cx+18}" y="{cy+520}" font-family="Arial" font-size="18" font-weight="700" fill="#b13d2a">ARRIVAL / CIR-01 ENTRY</text>')
# side contract panel
x=1190; y=235; pw=500; ph=690
svg.append(f'<rect x="{x}" y="{y}" width="{pw}" height="{ph}" rx="16" fill="#fffdf8" stroke="#8a9b9c" stroke-width="2"/>')
svg.append(f'<text x="{x+35}" y="{y+50}" font-family="Arial" font-size="25" font-weight="700" fill="#183744">WHAT THIS CORE SHOWS</text>')
items=[('1','Planetary host','The planet is the central zero / orientation point.'),('2','Twelve pillars','Each pillar is one visible relay choice.'),('3','Calling card + gate','The card sits above the gate to its named realm.'),('4','Thresholds','Red markers are TH-P01 to TH-P12.'),('5','Rooms beyond','Each aligned room is R01-HALL to R12-HALL.'),('6','Visitor route','Arrival enters the core; return follows the same legible loop.'),('7','Room detail','Inside each room: W1–W5 branches and L1–L5 levels.')]
for j,(n,h,t) in enumerate(items):
 yy=y+105+j*78
 svg.append(f'<circle cx="{x+55}" cy="{yy}" r="18" fill="#c89432"/><text x="{x+55}" y="{yy+7}" text-anchor="middle" font-family="Arial" font-size="17" font-weight="700" fill="#fff">{n}</text><text x="{x+90}" y="{yy-4}" font-family="Arial" font-size="18" font-weight="700" fill="#193b49">{h}</text><text x="{x+90}" y="{yy+21}" font-family="Arial" font-size="14" fill="#425b61">{t}</text>')
svg.append(f'<text x="80" y="1140" font-family="Arial" font-size="15" fill="#687b7e">Concept coordination diagram · not statutory, construction-ready or Arup-approved · room geometry remains subject to professional review.</text>')
svg.append('</svg>')
svg_text=''.join(svg).replace('marker-end="url(#arrow)"','')
svg_text=svg_text.replace('</defs>','<marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#e35d3f"/></marker></defs>')
svg_path=OUT/'EH3-planetary-core-plan-v0.1.svg'; png_path=OUT/'EH3-planetary-core-plan-v0.1.png'; pdf_path=OUT/'EH3-planetary-core-plan-v0.1.pdf'
svg_path.write_text(svg_text)
cairosvg.svg2png(bytestring=svg_text.encode(),write_to=str(png_path),output_width=W,output_height=H)
cairosvg.svg2pdf(bytestring=svg_text.encode(),write_to=str(pdf_path))
print(svg_path); print(png_path); print(pdf_path)
