from math import cos, sin, radians
from pathlib import Path
import cairosvg

OUT=Path('/home/ubuntu/the-reality-engine/docs/EH3-buildable-horseshoe-plan-v0.9.svg')
PNG=Path('/home/ubuntu/the-reality-engine/docs/EH3-buildable-horseshoe-plan-v0.9.png')
W,H=1400,1900
cx,cy=700,850
ri,ro=300,610
labels=['FIRE','TREE','RIVER','HORSE','ROADS','SHIPS','LOOM','RAIL','ENGINE','AAA TRIAD','ORBIT','HUMAN NODES']
# Lower-left to lower-right over the crown: an unmistakable open-bottom horseshoe.
angles=[200-i*(220/12) for i in range(13)]

def pt(r,a): return (cx+r*cos(radians(a)), cy-r*sin(radians(a)))
def text(x,y,s,cls='small',anchor='middle'):
    s=s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')
    return f'<text x="{x:.1f}" y="{y:.1f}" class="{cls}" text-anchor="{anchor}">{s}</text>'
def wedge(a,b):
    p1=pt(ri,a); p2=pt(ro,a); p3=pt(ro,b); p4=pt(ri,b)
    return f'M {p1[0]:.1f},{p1[1]:.1f} L {p2[0]:.1f},{p2[1]:.1f} A {ro},{ro} 0 0 0 {p3[0]:.1f},{p3[1]:.1f} L {p4[0]:.1f},{p4[1]:.1f} A {ri},{ri} 0 0 1 {p1[0]:.1f},{p1[1]:.1f} Z'

parts=[f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<rect width="{W}" height="{H}" fill="#071326"/>
<style>
text{{font-family:Arial,sans-serif;fill:#f6d98a}} .title{{font-size:38px;font-weight:700}} .sub{{font-size:20px;font-weight:700}} .med{{font-size:17px;font-weight:700}} .small{{font-size:13px}} .tiny{{font-size:10px}} .white{{fill:#fff}} .room{{fill:#102947;stroke:#e0bc61;stroke-width:3}} .support{{fill:#122f4d;stroke:#e0bc61;stroke-width:3}} .core{{fill:#0c2740;stroke:#f6d98a;stroke-width:4}} .gold{{fill:#e0bc61}} .route{{stroke:#fff0a8;stroke-width:5;fill:none;stroke-dasharray:16 10}} .walk{{stroke:#f6d98a;stroke-width:4;fill:none}} .door{{stroke:#fff;stroke-width:3;fill:none}} .dim{{stroke:#fff;stroke-width:2;fill:none;marker-start:url(#arr);marker-end:url(#arr)}}
</style><defs><marker id="arr" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#fff"/></marker></defs>
<rect x="25" y="25" width="1350" height="1850" rx="10" fill="none" stroke="#e0bc61" stroke-width="5"/>
{ text(700,82,'EXHIBITION GUIDE MAP','title') }
{ text(700,118,'BLOCK A ARRIVAL + BLOCK B 12+1 RELAYS','sub') }
{ text(700,150,'EH3 · An Infrastructure Odyssey · clearly legible curved horseshoe concept plan · v0.9','small') }
<rect x="55" y="185" width="1290" height="1220" rx="8" fill="#091c31" stroke="#315b70" stroke-width="2"/>
{ text(700,220,'BLOCK B — 12 RELAY HALLS AROUND THE PLANETARY CORE','sub') }
{ text(700,246,'Open-bottom horseshoe: ARRIVAL enters at lower-left · sequence runs 1–12 over the crown · return exits through Block A','small') }
''']

# Outer horseshoe wall and inner circulation loop
parts.append(f'<path d="M {pt(ro,200)[0]:.1f},{pt(ro,200)[1]:.1f} A {ro},{ro} 0 0 0 {pt(ro,-20)[0]:.1f},{pt(ro,-20)[1]:.1f}" class="walk"/>')
parts.append(f'<path d="M {pt(ri+55,200)[0]:.1f},{pt(ri+55,200)[1]:.1f} A {ri+55},{ri+55} 0 0 0 {pt(ri+55,-20)[0]:.1f},{pt(ri+55,-20)[1]:.1f}" class="route"/>')
# Building-envelope returns: the curved Block B walls physically connect down to the Block A top wall.
parts += [f'<path d="M {pt(ro,200)[0]:.1f},{pt(ro,200)[1]:.1f} L 110,1435" class="walk"/>',
          f'<path d="M {pt(ro,-20)[0]:.1f},{pt(ro,-20)[1]:.1f} L 1290,1435" class="walk"/>',
          '<path d="M 110,1435 L 1290,1435" class="walk"/>',
          '<rect x="82" y="1370" width="150" height="36" fill="#071326" stroke="#e0bc61" stroke-width="2"/>',text(157,1393,'A/B CONNECTION','tiny'),
          '<rect x="1168" y="1370" width="150" height="36" fill="#071326" stroke="#e0bc61" stroke-width="2"/>',text(1243,1393,'A/B CONNECTION','tiny')]

# Rooms as a connected horseshoe band with doors into the central circulation.
for i,label in enumerate(labels):
    a,b=angles[i],angles[i+1]
    parts.append(f'<path d="{wedge(a,b)}" class="room"/>')
    m=(a+b)/2
    x,y=pt((ri+ro)/2,m)
    parts.append(text(x,y-8,f'{i+1}', 'med'))
    parts.append(text(x,y+18,label, 'med'))
    parts.append(text(x,y+40,f'R{i+1:02d}-HALL', 'tiny'))
    parts.append(text(x,y+57,f'P{i+1:02d} / TH-P{i+1:02d}', 'tiny'))
    # small gate opening/portal marker on inner edge
    gx,gy=pt(ri+4,m)
    parts.append(f'<circle cx="{gx:.1f}" cy="{gy:.1f}" r="9" class="gold" stroke="#fff" stroke-width="2"/>')

# Core and radial pillars/spokes
parts += ['<circle cx="700" cy="850" r="250" class="core"/>','<circle cx="700" cy="850" r="82" class="gold" stroke="#fff" stroke-width="3"/>',text(700,838,'PLANETARY','med white'),text(700,864,'CORE','med white'),text(700,1015,'CIR-01 / CR-01 · ZERO SELECTION COURT','small'),text(700,1038,'22.00 m × 22.00 m concept court','tiny')]
for i in range(12):
    m=(angles[i]+angles[i+1])/2
    x,y=pt(ri-10,m)
    parts.append(f'<path d="M 700,850 L {x:.1f},{y:.1f}" class="walk"/>')
    parts.append(text(x,y-18,f'PILLAR {i+1}', 'tiny'))
# standing gap at 6 o'clock
parts += ['<circle cx="700" cy="1110" r="20" class="gold"/>',text(700,1152,'6:00 STANDING / PRESENTER GAP','med'),text(700,1178,'clear control position; verify final clearances','tiny')]
# Block A support band
parts += ['<rect x="110" y="1435" width="1180" height="265" class="support"/>',text(700,1472,'BLOCK A — ARRIVAL / CONCOURSE / STEP-FREE RETURN','sub'),
'<rect x="140" y="1505" width="220" height="135" class="room"/>',text(250,1545,'EXT-01','med'),text(250,1570,'ARRIVAL / ENTRY','small'),text(250,1595,'5,000 sqft allowance','tiny'),
'<rect x="390" y="1505" width="220" height="135" class="room"/>',text(500,1545,'UPLOAD-01','med'),text(500,1570,'CONVERGENCE','small'),text(500,1595,'2,000 sqft allowance','tiny'),
'<rect x="640" y="1505" width="220" height="135" class="room"/>',text(750,1545,'FIELD-01','med'),text(750,1570,'SHARED MATRIX','small'),text(750,1595,'3,000 sqft allowance','tiny'),
'<rect x="890" y="1505" width="220" height="135" class="room"/>',text(1000,1545,'CAFE-01','med'),text(1000,1570,'COMPLETION','small'),text(1000,1595,'5,000 sqft allowance','tiny'),
'<rect x="1128" y="1505" width="125" height="135" class="room"/>',text(1190,1545,'DPM','med'),text(1190,1570,'CONTROL','small'),text(1190,1595,'GATE','small'),
'<path d="M 150,1662 L 1250,1662" class="route"/>',text(700,1688,'1.50 m clear accessible return / wayfinding loop · verify turning circles, escape and door clearances','tiny')]
# legend/footer
parts += ['<rect x="110" y="1730" width="1180" height="80" fill="#0b2038" stroke="#e0bc61" stroke-width="3"/>',text(700,1763,'0 = PLANETARY CORE · 1–12 = RELAY HALLS · 13 = FRACTAL CONNECTOR / TORUS','small'),text(700,1788,'Programme allowances shown; final survey, fire, access, MEP, occupancy, structure and cost remain to be coordinated.','tiny'),text(700,1840,'First buildability test remains the 108 m² one-relay pilot; this is the larger expansion concept, not a construction issue.','tiny')]

OUT.write_text(''.join(parts)+'</svg>',encoding='utf-8')
cairosvg.svg2png(url=str(OUT),write_to=str(PNG),output_width=1400)
print(OUT)
print(PNG)
