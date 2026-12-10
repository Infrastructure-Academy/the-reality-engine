from math import cos, sin, radians
from pathlib import Path
import cairosvg

OUT=Path('/home/ubuntu/the-reality-engine/docs')
W,H=2200,1400
cx,cy=820,720
names=['FIRE','TREE','RIVER','HORSE','ROADS','SHIPS','LOOM','RAIL','ENGINE','AAA TRIAD','ORBIT','HUMAN NODES']
# Twelve positions: 12 o'clock first, clockwise
angles=[-60+i*30 for i in range(12)]
svg=[]
def t(x,y,text,size=18,fill='#193844',weight='400',anchor='start',rotate=None):
    tr=f' transform="rotate({rotate} {x} {y})"' if rotate is not None else ''
    svg.append(f'<text x="{x}" y="{y}" font-family="Arial" font-size="{size}px" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}"{tr}>{text}</text>')
svg.append(f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<defs>
 <filter id="shadow"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-opacity=".22"/></filter>
 <radialGradient id="planet"><stop stop-color="#fff8c6"/><stop offset=".48" stop-color="#efbd50"/><stop offset="1" stop-color="#72400e"/></radialGradient>
 <linearGradient id="room" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffdf7"/><stop offset="1" stop-color="#e9f0ee"/></linearGradient>
 <marker id="arrow" markerWidth="12" markerHeight="12" refX="9" refY="4" orient="auto"><path d="M0,0 L0,8 L11,4 z" fill="#e15b42"/></marker>
</defs>
<rect width="100%" height="100%" fill="#f8f6ef"/>
<rect x="45" y="38" width="2110" height="1300" rx="18" fill="none" stroke="#c59639" stroke-width="3"/>
''')
t(85,92,'EH3 — AN INFRASTRUCTURE ODYSSEY',34,'#153542','700')
t(85,132,'iAAi UIX ARCHITECT LAYOUT · PLANETARY ENGINE / ZERO · CLOCK-FACE RELAY REALMS · CONCEPT ISSUE v0.1',19,'#94651f','700')
svg.append('<line x1="85" y1="155" x2="2115" y2="155" stroke="#c59639" stroke-width="3"/>')
# white concept envelope
svg.append(f'<path d="M {cx-650},{cy-560} Q {cx},{cy-690} {cx+690},{cy-500} Q {cx+760},{cy} {cx+620},{cy+560} Q {cx},{cy+680} {cx-690},{cy+500} Q {cx-770},{cy} {cx-650},{cy-560}Z" fill="#eef3f2" stroke="#83999b" stroke-width="3" stroke-dasharray="12 10"/>')
# curved visitor spine from entrance to core
svg.append(f'<path d="M {cx} 1290 C {cx-340} 1160 {cx-390} 1060 {cx-285} 920 C {cx-180} 780 {cx-140} 625 {cx} 535" fill="none" stroke="#e15b42" stroke-width="16" opacity=".9" marker-end="url(#arrow)"/>')
# outer rooms: irregular rounded polygons around clock
for i,(a,name) in enumerate(zip(angles,names)):
    ar=radians(a); rx=cx+560*cos(ar); ry=cy+560*sin(ar)
    # room local shape, varied by index
    w=230 if i%3 else 250; h=140 if i%2 else 155
    rot=a+90
    # rounded/organic polygon in local coords, slight varied silhouette
    pts=[(-w/2+18,-h/2), (w/2-25,-h/2), (w/2,-h/2+22), (w/2-10,h/2-18), (w/2-38,h/2), (-w/2+22,h/2), (-w/2,h/2-26), (-w/2+12,-h/2+20)]
    p=' '.join(f'{x},{y}' for x,y in pts)
    svg.append(f'<g transform="translate({rx},{ry}) rotate({rot})"><polygon points="{p}" fill="url(#room)" stroke="#b57e25" stroke-width="4" filter="url(#shadow)"/><path d="M {-w/2+30},0 L {w/2-30},0" stroke="#c59639" stroke-width="3" stroke-dasharray="8 6"/><text x="0" y="-12" text-anchor="middle" transform="rotate({-rot})" font-family="Arial" font-size="20px" font-weight="700" fill="#193844">{name}</text><text x="0" y="18" text-anchor="middle" transform="rotate({-rot})" font-family="Arial" font-size="14px" fill="#6b6048">R{i+1:02d}-HALL · realm zone</text></g>')
    # room connection path
    gx=cx+295*cos(ar); gy=cy+295*sin(ar)
    svg.append(f'<path d="M {gx} {gy} L {rx-105*cos(ar)} {ry-105*sin(ar)}" stroke="#c59639" stroke-width="3" stroke-dasharray="9 8"/>')
# circular core and ring
svg.append(f'<circle cx="{cx}" cy="{cy}" r="385" fill="#102d3b" stroke="#c59639" stroke-width="10" filter="url(#shadow)"/>')
svg.append(f'<circle cx="{cx}" cy="{cy}" r="315" fill="none" stroke="#e2ba61" stroke-width="3" stroke-dasharray="12 10"/>')
# gate pillars and card flags at positions
for i,a in enumerate(angles):
    ar=radians(a); gx=cx+300*cos(ar); gy=cy+300*sin(ar)
    # gate
    svg.append(f'<g transform="translate({gx},{gy}) rotate({a+90})"><rect x="-31" y="-50" width="62" height="100" rx="8" fill="#dcae47" stroke="#fff0ac" stroke-width="4" filter="url(#shadow)"/><rect x="-22" y="-33" width="44" height="38" rx="4" fill="#163b4b" stroke="#ffe7a1" stroke-width="2"/><text x="0" y="-8" text-anchor="middle" font-family="Arial" font-size="14px" font-weight="700" fill="#fff7c9" transform="rotate({-(a+90)})">P{i+1:02d}</text><text x="0" y="74" text-anchor="middle" font-family="Arial" font-size="12px" fill="#ffe9a2" transform="rotate({-(a+90)})">CARD / GATE</text></g>')
    # threshold and label
    tx=cx+205*cos(ar); ty=cy+205*sin(ar)
    svg.append(f'<circle cx="{tx}" cy="{ty}" r="12" fill="#e15b42" stroke="#fff" stroke-width="4"/>')
    t(tx+16*cos(ar),ty+16*sin(ar)+5,f'TH-P{i+1:02d}',12,'#f7e7bc','700','middle',None)
# planet host
svg.append(f'<circle cx="{cx}" cy="{cy}" r="150" fill="url(#planet)" stroke="#fff1a9" stroke-width="8" filter="url(#shadow)"/>')
svg.append(f'<ellipse cx="{cx}" cy="{cy}" rx="150" ry="48" fill="none" stroke="#fff8d4" stroke-width="4"/><ellipse cx="{cx}" cy="{cy}" rx="72" ry="150" fill="none" stroke="#fff8d4" stroke-width="3"/>')
t(cx,cy-14,'PLANET',28,'#1a3540','700','middle'); t(cx,cy+27,'ZERO / HOST',23,'#1a3540','700','middle'); t(cx,cy+58,'CIR-01',15,'#5d451b','700','middle')
# arrival portal
svg.append(f'<path d="M {cx-170} 1290 Q {cx} 1210 {cx+170} 1290 L {cx+150} 1330 L {cx-150} 1330 Z" fill="#dcae47" stroke="#8b5b1b" stroke-width="4" filter="url(#shadow)"/>')
t(cx,1320,'EXT-01 ARRIVAL PORTAL',20,'#183744','700','middle')
# central circulation note
t(cx,cy-425,'NON-LINEAR VISITOR LOOP / CHOICE RING',17,'#f6d98d','700','middle')
t(cx-500,cy+485,'ARRIVE',17,'#b84331','700','middle'); t(cx-365,cy+350,'ORIENT',17,'#b84331','700','middle'); t(cx-225,cy+245,'CHOOSE',17,'#b84331','700','middle')
# right panel
px,py,pw,ph=1510,250,560,890
svg.append(f'<rect x="{px}" y="{py}" width="{pw}" height="{ph}" rx="18" fill="#fffdf8" stroke="#829598" stroke-width="3"/>')
t(px+35,py+58,'WHY THIS IS THE iAAi PLAN',26,'#183744','700')
items=[('01','Planet at centre','The core is a spatial host, not a labelled square room.'),('02','Clock-face relays','Twelve pillars read from above as positions 1–12.'),('03','Calling card + gate','Each visible card belongs to its gate and realm.'),('04','Non-linear route','The ring supports choice, pause, return and discovery.'),('05','Varied realms','Rooms are destinations with distinct shapes and events.'),('06','Forward substrate','Every realm opens into five Web branches and levels.'),('07','Architect exchange','IDs remain stable for later BIM and 3D handoff.')]
for j,(n,h,b) in enumerate(items):
    yy=py+125+j*104
    svg.append(f'<circle cx="{px+50}" cy="{yy}" r="21" fill="#c59639"/><text x="{px+50}" y="{yy+7}" text-anchor="middle" font-family="Arial" font-size="15px" font-weight="700" fill="#fff">{n}</text>')
    t(px+90,yy-6,h,19,'#183744','700'); t(px+90,yy+22,b,15,'#52686d')
# dimension notes
svg.append(f'<path d="M {cx-680} {cy-650} L {cx+680} {cy-650}" stroke="#546d72" stroke-width="2"/><path d="M {cx-680} {cy-665} L {cx-680} {cy-635} M {cx+680} {cy-665} L {cx+680} {cy-635}" stroke="#546d72" stroke-width="2"/>')
t(cx,cy-665,'CONCEPT ENVELOPE ~ 68 m · CORE / REALM RELATIONSHIP DIAGRAM',15,'#53686d','700','middle')
t(85,1360,'Concept UIX / architect layout · not statutory, construction-ready or Arup-approved · dimensions and room geometry require professional review.',15,'#66797c')
svg.append('</svg>')
path=OUT/'EH3-iAAi-UIX-architect-layout-v0.1.svg'; s=''.join(svg); path.write_text(s)
cairosvg.svg2png(bytestring=s.encode(),write_to=str(OUT/'EH3-iAAi-UIX-architect-layout-v0.1.png'),output_width=W,output_height=H)
cairosvg.svg2pdf(bytestring=s.encode(),write_to=str(OUT/'EH3-iAAi-UIX-architect-layout-v0.1.pdf'))
print(path); print(OUT/'EH3-iAAi-UIX-architect-layout-v0.1.png'); print(OUT/'EH3-iAAi-UIX-architect-layout-v0.1.pdf')
