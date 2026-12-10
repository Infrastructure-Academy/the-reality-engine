from math import cos,sin,radians
from pathlib import Path
import cairosvg
OUT=Path('/home/ubuntu/the-reality-engine/docs')
W,H=2400,1450
x0,y0=90,170; ew,eh=1510,940; cx,cy=690,655
svg=[f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<defs><filter id="s"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-opacity=".22"/></filter><radialGradient id="g"><stop stop-color="#fff6bd"/><stop offset=".5" stop-color="#e6b649"/><stop offset="1" stop-color="#6b3d0d"/></radialGradient><marker id="a" markerWidth="12" markerHeight="12" refX="9" refY="4" orient="auto"><path d="M0 0 L0 8 L11 4z" fill="#e05942"/></marker></defs><rect width="100%" height="100%" fill="#f8f6ef"/><rect x="35" y="30" width="2330" height="1390" rx="16" fill="none" stroke="#c59639" stroke-width="3"/>
<text x="80" y="85" font-family="Arial" font-size="34" font-weight="700" fill="#173542">EH3 — AN INFRASTRUCTURE ODYSSEY</text><text x="80" y="125" font-family="Arial" font-size="20" font-weight="700" fill="#94651f">FULL ENVELOPE UIX / RENDER EXTENT PLAN · MAPLE WOOD LOGIC ADAPTED FOR HONG KONG · ISSUE v0.1</text><line x1="80" y1="150" x2="2320" y2="150" stroke="#c59639" stroke-width="3"/>
<rect x="{x0}" y="{y0}" width="{ew}" height="{eh}" rx="70" fill="#eef3f2" stroke="#233f4a" stroke-width="5"/><text x="{x0+35}" y="{y0+42}" font-family="Arial" font-size="20" font-weight="700" fill="#314e56">CONCEPT MODEL EXTENT · 86 m × 54 m · APPROX. 4,644 m² ENVELOPE</text>
''']
# support areas right
support=[('FIELD-01','BIG DATA WALL / 12 × 5 MATRIX',1110,290,395,135,'#dbe9e4'),('UPLOAD-01','UPLOAD / CONVERGENCE ROOM',1110,455,395,125,'#e6ddd0'),('CAFE-01','GIFT SHOP + CAFÉ / COMPLETION',1110,610,395,155,'#e8d6b7')]
for id,name,x,y,w,h,c in support:
 svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="28" fill="{c}" stroke="#a06d20" stroke-width="4" filter="url(#s)"/><text x="{x+25}" y="{y+45}" font-family="Arial" font-size="20" font-weight="700" fill="#193844">{id}</text><text x="{x+25}" y="{y+82}" font-family="Arial" font-size="17" fill="#4c5e60">{name}</text>')
# core
svg.append(f'<circle cx="{cx}" cy="{cy}" r="235" fill="#102d3b" stroke="#c59639" stroke-width="10" filter="url(#s)"/><circle cx="{cx}" cy="{cy}" r="165" fill="none" stroke="#e0b85e" stroke-width="3" stroke-dasharray="12 10"/><circle cx="{cx}" cy="{cy}" r="94" fill="url(#g)" stroke="#fff1a9" stroke-width="6"/><ellipse cx="{cx}" cy="{cy}" rx="94" ry="29" fill="none" stroke="#fff8d4" stroke-width="3"/><text x="{cx}" y="{cy-8}" text-anchor="middle" font-family="Arial" font-size="22" font-weight="700" fill="#193844">PLANET</text><text x="{cx}" y="{cy+20}" text-anchor="middle" font-family="Arial" font-size="18" font-weight="700" fill="#193844">ZERO / HOST</text><text x="{cx}" y="{cy+47}" text-anchor="middle" font-family="Arial" font-size="13" fill="#6b4a17">CIR-01</text>')
# rooms 12 around core, abbreviated, inside envelope left/middle
names=['FIRE','TREE','RIVER','HORSE','ROADS','SHIPS','LOOM','RAIL','ENGINE','AAA TRIAD','ORBIT','HUMAN NODES']
angles=[-60+i*30 for i in range(12)]
for i,(a,n) in enumerate(zip(angles,names)):
 ar=radians(a); rx=cx+390*cos(ar); ry=cy+390*sin(ar); w,h=168,76
 pts=[(-w/2+12,-h/2),(w/2-15,-h/2),(w/2,h/2-15),(w/2-20,h/2),(-w/2+14,h/2),(-w/2,h/2-18),(-w/2+8,-h/2+15)]
 p=' '.join(f'{x},{y}' for x,y in pts)
 gx=cx+210*cos(ar); gy=cy+210*sin(ar)
 svg.append(f'<line x1="{gx}" y1="{gy}" x2="{rx}" y2="{ry}" stroke="#c59639" stroke-width="3" stroke-dasharray="8 7"/><g transform="translate({rx},{ry}) rotate({a+90})"><polygon points="{p}" fill="#fffdf7" stroke="#b27d27" stroke-width="3" filter="url(#s)"/><text x="0" y="-4" text-anchor="middle" font-family="Arial" font-size="15" font-weight="700" fill="#193844" transform="rotate({-(a+90)})">{n}</text><text x="0" y="18" text-anchor="middle" font-family="Arial" font-size="11" fill="#6b6048" transform="rotate({-(a+90)})">R{i+1:02d}-HALL · 2,500 sqft</text></g>')
 # gate marker
 svg.append(f'<rect x="{gx-13}" y="{gy-13}" width="26" height="26" rx="4" fill="#dcae47" stroke="#fff0aa" stroke-width="3" transform="rotate({a+90} {gx} {gy})"/><text x="{gx}" y="{gy+5}" text-anchor="middle" font-family="Arial" font-size="9" font-weight="700" fill="#193844">P{i+1:02d}</text>')
# approach and entrance south
svg.append(f'<path d="M {cx} {y0+eh+5} C {cx-320} {y0+eh-20} {cx-430} {cy+380} {cx-240} {cy+245} C {cx-160} {cy+185} {cx-110} {cy+150} {cx} {cy+95}" fill="none" stroke="#e05942" stroke-width="9" marker-end="url(#a)"/>')
svg.append(f'<path d="M {cx-150} {y0+eh-5} Q {cx} {y0+eh-100} {cx+150} {y0+eh-5} L {cx+125} {y0+eh+35} L {cx-125} {y0+eh+35}Z" fill="#dcae47" stroke="#8c5b18" stroke-width="4" filter="url(#s)"/><text x="{cx}" y="{y0+eh+22}" text-anchor="middle" font-family="Arial" font-size="18" font-weight="700" fill="#193844">EXT-01 · ENTRANCE PORTAL · 5,000 sqft ALLOWANCE</text>')
# arrows between support zones and core
svg.append(f'<path d="M {cx+240} {cy+10} C {cx+420} {cy-20} 1000 355 1110 355" fill="none" stroke="#7b9695" stroke-width="4" stroke-dasharray="10 8" marker-end="url(#a)"/>')
svg.append(f'<path d="M 1110 520 C 1000 540 950 575 {cx+235} {cy+70}" fill="none" stroke="#7b9695" stroke-width="4" stroke-dasharray="10 8"/>')
# legend panel
px,py,pw,ph=1710,220,570,1030
svg.append(f'<rect x="{px}" y="{py}" width="{pw}" height="{ph}" rx="18" fill="#fffdf8" stroke="#829598" stroke-width="3"/>')
items=[('ARRIVAL','The portal from the authored reference is EXT-01 at the south edge.'),('ORIENTATION','The curved red route leads into the circular Planetary Engine / Zero host.'),('SELECTION','Twelve Pxx pillar-card-gates sit around the host at clock positions.'),('REALMS','Each realm is a distinct spatial zone, not a text box or branch list.'),('SHARED ZONES','FIELD-01, UPLOAD-01 and CAFE-01 complete the exhibition journey.'),('RENDER EXTENT','The outer boundary is the model envelope for later 3D generation.')]
svg.append(f'<text x="{px+35}" y="{py+55}" font-family="Arial" font-size="27" font-weight="700" fill="#183744">WHERE THE ARRIVAL SITS</text>')
for j,(h,b) in enumerate(items):
 yy=py+115+j*135
 svg.append(f'<circle cx="{px+50}" cy="{yy}" r="20" fill="#c59639"/><text x="{px+50}" y="{yy+6}" text-anchor="middle" font-family="Arial" font-size="12" font-weight="700" fill="#fff">{j+1}</text><text x="{px+90}" y="{yy-8}" font-family="Arial" font-size="19" font-weight="700" fill="#183744">{h}</text><text x="{px+90}" y="{yy+22}" font-family="Arial" font-size="15" fill="#52686d">{b}</text>')
svg.append(f'<text x="80" y="1380" font-family="Arial" font-size="15" fill="#677b7d">Concept UIX / render coordination plan · not statutory, construction-ready or Arup-approved · final dimensions and code checks require professional review.</text></svg>')
s=''.join(svg)
for ext in ['svg','png','pdf']:
 p=OUT/f'EH3-iAAi-full-envelope-uix-plan-v0.1.{ext}'
 if ext=='svg': p.write_text(s)
 elif ext=='png': cairosvg.svg2png(bytestring=s.encode(),write_to=str(p),output_width=W,output_height=H)
 else: cairosvg.svg2pdf(bytestring=s.encode(),write_to=str(p))
 print(p)
