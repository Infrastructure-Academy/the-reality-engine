from math import cos, sin, radians
from pathlib import Path

out = Path('/home/ubuntu/the-reality-engine/docs/EH3-labelled-curved-horseshoe-plan-v0.7.svg')
W,H=1600,1900
cx,cy=800,900
r1,r2=400,620
labels=['FIRE','TREE','RIVER','HORSE','ROADS','SHIPS','LOOM','RAIL','ENGINE','AAA TRIAD','ORBIT','HUMAN NODES']
# clockwise from lower-left (200 degrees) over the top to lower-right (-20 degrees)
angles=[200-i*(220/12) for i in range(13)]

def pt(r,a): return cx+r*cos(radians(a)), cy-r*sin(radians(a))
def wedge(a,b):
    x1,y1=pt(r1,a); x2,y2=pt(r2,a); x3,y3=pt(r2,b); x4,y4=pt(r1,b)
    large=1 if abs(a-b)>180 else 0
    return f'M {x1:.1f},{y1:.1f} L {x2:.1f},{y2:.1f} A {r2},{r2} 0 {large} 0 {x3:.1f},{y3:.1f} L {x4:.1f},{y4:.1f} A {r1},{r1} 0 {large} 1 {x1:.1f},{y1:.1f} Z'

def txt(x,y,s,cls='small',anchor='middle'):
    return f'<text x="{x:.1f}" y="{y:.1f}" class="t {cls}" text-anchor="{anchor}">{s}</text>'

parts=[f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<rect width="1600" height="1900" fill="#071326"/>
<style>
.t{{font-family:Arial,sans-serif;fill:#f6d98a}} .white{{fill:#fff}} .title{{font-size:43px;font-weight:700}} .sub{{font-size:24px;font-weight:700}} .med{{font-size:20px}} .small{{font-size:16px}} .tiny{{font-size:13px}} .bold{{font-weight:700}} .room{{fill:#102947;stroke:#e0bc61;stroke-width:3}} .support{{fill:#122f4d;stroke:#e0bc61;stroke-width:3}} .gold{{fill:#e0bc61}} .line{{stroke:#e0bc61;stroke-width:4;fill:none}} .thin{{stroke:#e0bc61;stroke-width:2;fill:none}} .route{{stroke:#fff0a8;stroke-width:5;fill:none;stroke-dasharray:15 10}} .dim{{stroke:#fff;stroke-width:2;fill:none;marker-start:url(#arr);marker-end:url(#arr)}}
</style><defs><marker id="arr" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#fff"/></marker></defs>
<rect x="35" y="35" width="1530" height="1830" rx="8" fill="none" stroke="#e0bc61" stroke-width="5"/>
{txt(800,105,'EXHIBITION GUIDE MAP','title')}{txt(800,145,'BLOCK A ARRIVAL + BLOCK B 12+1 RELAYS','sub')}{txt(800,178,'EH3 · An Infrastructure Odyssey · corrected labelled curved horseshoe plan · v0.7','small')}
{txt(800,235,'BLOCK B — CURVED HORSESHOE SEQUENTIAL LOOP','sub')}{txt(800,265,'Canonical relay order: 1 FIRE → 2 TREE → 3 RIVER → 4 HORSE → 5 ROADS → 6 SHIPS → 7 LOOM → 8 RAIL → 9 ENGINE → 10 AAA TRIAD → 11 ORBIT → 12 HUMAN NODES','tiny')}
''']
# relay wedges
for i,label in enumerate(labels):
    a,b=angles[i],angles[i+1]
    parts.append(f'<path d="{wedge(a,b)}" class="room"/>')
    m=(a+b)/2
    x,y=pt(585,m)
    parts.append(txt(x,y-4,str(i+1),'med bold'))
    parts.append(txt(x,y+24,label,'small bold'))
    # gate pillar at inner edge
    px,py=pt(r1-18,m)
    parts.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="10" class="gold" stroke="#fff" stroke-width="2"/>')
    parts.append(txt(px,py-18,f'P{i+1:02d}','tiny'))
# corridor arcs and arrows
parts += [f'<path d="M {pt(r1+35,200)[0]:.1f},{pt(r1+35,200)[1]:.1f} A {r1+35},{r1+35} 0 0 0 {pt(r1+35,-20)[0]:.1f},{pt(r1+35,-20)[1]:.1f}" class="route"/>',
          f'<path d="M {pt(r2+14,200)[0]:.1f},{pt(r2+14,200)[1]:.1f} A {r2+14},{r2+14} 0 0 0 {pt(r2+14,-20)[0]:.1f},{pt(r2+14,-20)[1]:.1f}" class="line"/>']
# central court
parts += ['<circle cx="800" cy="900" r="300" fill="#0b2038" stroke="#e0bc61" stroke-width="4"/>',
          '<circle cx="800" cy="900" r="92" class="gold" stroke="#fff" stroke-width="3"/>',
          txt(800,892,'PLANETARY','med bold white'),txt(800,920,'CORE','med bold white'),
          '<rect x="430" y="585" width="740" height="92" rx="12" fill="#071326" stroke="#e0bc61" stroke-width="2"/>',
          txt(800,622,'CR-01 · PLANETARY ENGINE / ZERO COURT','sub'),
          txt(800,654,'12 radial pillar doors · one selected threshold at a time','small')]
# 12 spokes
for i in range(12):
    m=(angles[i]+angles[i+1])/2
    x,y=pt(r1-35,m)
    parts.append(f'<path d="M 800,900 L {x:.1f},{y:.1f}" class="thin"/>')
# standing gap and presenter
parts += ['<circle cx="800" cy="1125" r="22" class="gold"/>',txt(800,1170,'6:00 PRESENTER / STANDING GAP','med bold'),txt(800,1198,'clear control position; no room label conflict','tiny')]
# block A
parts += ['<rect x="180" y="1260" width="1240" height="310" class="support"/>',txt(800,1610,'BLOCK A — ARRIVAL / CONCOURSE / STEP-FREE ACCESSIBLE RETURN LOOP','sub'),
'<rect x="220" y="1305" width="250" height="180" class="room"/>',txt(345,1360,'EXT-01','med bold'),txt(345,1393,'ARRIVAL / ENTRY','small'),txt(345,1428,'5,000 sqft allowance','tiny'),
'<rect x="510" y="1305" width="250" height="180" class="room"/>',txt(635,1360,'UPLOAD-01','med bold'),txt(635,1393,'ORIENTATION / CONVERGENCE','small'),txt(635,1428,'2,000 sqft allowance','tiny'),
'<rect x="840" y="1305" width="250" height="180" class="room"/>',txt(965,1360,'FIELD-01','med bold'),txt(965,1393,'SHARED MATRIX','small'),txt(965,1428,'3,000 sqft allowance','tiny'),
'<rect x="1130" y="1305" width="250" height="180" class="room"/>',txt(1255,1360,'CAFE-01','med bold'),txt(1255,1393,'COMPLETION','small'),txt(1255,1428,'5,000 sqft allowance','tiny'),
'<rect x="660" y="1488" width="280" height="50" fill="#071326" stroke="#e0bc61" stroke-width="3"/>',txt(800,1520,'DPM CONTROL GATE','small bold'),
'<path d="M 230,1535 L 1370,1535" class="route"/>',txt(800,1562,'1.50 m clear route · accessible return / wayfinding loop · verify turning circles and egress','tiny')]
# dimensions and notes
parts += ['<line x1="180" y1="1660" x2="1420" y2="1660" class="dim"/>',txt(800,1690,'FULL PLAN ENVELOPE DIMENSIONS TO BE INSERTED FROM SURVEY / LEASE BASIS — NOT INVENTED','tiny'),
'<rect x="180" y="1720" width="1240" height="95" fill="#0b2038" stroke="#e0bc61" stroke-width="3"/>',txt(800,1755,'12+1 RELAYS: 0 = CR-01 ZERO · 1–12 = relay halls · 13 = FRACTAL CONNECTOR / TORUS','small bold'),txt(800,1785,'Support spaces use stable IDs, not relay numbers; no unexplained 13–17 room-number collision.','tiny'),
'<text x="800" y="1840" class="white tiny" text-anchor="middle">Concept coordination drawing for pricing review · verify survey, fire, access, MEP, structure, occupancy, acoustics, lighting and cost before construction</text></svg>']
out.write_text(''.join(parts),encoding='utf-8')
print(out)
