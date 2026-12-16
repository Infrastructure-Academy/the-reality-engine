from pathlib import Path
from math import cos, sin, radians
import cairosvg

OUT = Path('/home/ubuntu/the-reality-engine/docs/EH3-authored-relay-spine-plan-v0.8.svg')
PNG = Path('/home/ubuntu/the-reality-engine/docs/EH3-authored-relay-spine-plan-v0.8.png')
W, H = 1800, 1280
labels = ['FIRE','TREE','RIVER','HORSE','ROADS','SHIPS','LOOM','RAIL','ENGINE','AAA TRIAD','ORBIT','HUMAN NODES']
# Original authored relay-spine arrangement: twelve repeatable modules follow a horseshoe path
# from arrival at the lower-left, over the crown, to completion at the lower-right.
centres = [
    (190, 900), (180, 700), (230, 490), (380, 345), (600, 345), (820, 325),
    (1040, 325), (1260, 345), (1410, 490), (1460, 700), (1450, 900), (1250, 975)
]

def esc(s):
    return s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')

def text(x, y, s, cls='small', anchor='middle'):
    return f'<text x="{x}" y="{y}" class="{cls}" text-anchor="{anchor}">{esc(s)}</text>'

parts = [f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<rect width="{W}" height="{H}" fill="#071326"/>
<style>
text{{font-family:Arial,sans-serif;fill:#f6d98a}} .title{{font-size:37px;font-weight:700}} .sub{{font-size:20px;font-weight:700}} .med{{font-size:16px;font-weight:700}} .small{{font-size:13px}} .tiny{{font-size:10px}} .white{{fill:#fff}} .room{{fill:#102947;stroke:#e0bc61;stroke-width:2}} .court{{fill:#123550;stroke:#fff0a8;stroke-width:3}} .support{{fill:#122f4d;stroke:#e0bc61;stroke-width:2}} .gold{{fill:#e0bc61}} .route{{stroke:#fff0a8;stroke-width:4;fill:none;stroke-dasharray:12 8}} .spine{{stroke:#55c4c9;stroke-width:3;fill:none;stroke-dasharray:8 7}} .note{{fill:#0b2038;stroke:#5fa9b1;stroke-width:2}} .dim{{stroke:#fff;stroke-width:1.5;fill:none;marker-start:url(#arr);marker-end:url(#arr)}}
</style><defs><marker id="arr" markerWidth="9" markerHeight="9" refX="4.5" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9z" fill="#fff"/></marker></defs>
<rect x="28" y="28" width="1744" height="1224" rx="10" fill="none" stroke="#e0bc61" stroke-width="4"/>
{ text(900,78,'EH3 — AN INFRASTRUCTURE ODYSSEY','title') }
{ text(900,108,'AUTHORED RELAY-SPINE PLAN · v0.8 · DERIVED FROM EH3 CONTROLLED RECORDS','sub') }
{ text(900,138,'Not a copy of the Gemini proposal · not a survey, lease, statutory or construction drawing','small','middle') }
<rect x="55" y="175" width="1480" height="855" rx="8" fill="#091c31" stroke="#315b70" stroke-width="2"/>
{ text(795,207,'BLOCK B — TWELVE REPEATABLE RELAY MODULES AROUND CIR-01 / CR-01','sub') }
{ text(795,232,'One semantic unit: calling card → portal Pxx → threshold TH-Pxx → named realm Rxx-HALL → W1–W5 / L1–L5 → return','small') }
''']

# routed spine behind modules
route_points = centres + [(1450, 900), (1250, 975)]
path = 'M ' + ' L '.join(f'{x},{y}' for x,y in route_points)
parts.append(f'<path d="{path}" class="spine"/>')

# central court and route arrows
parts += [
    '<rect x="620" y="490" width="360" height="250" rx="18" class="court"/>',
    text(800,555,'CIR-01 / CR-01','med'), text(800,588,'PLANETARY ENGINE / ZERO','med'),
    text(800,620,'selection court · saved return','small'), text(800,652,'22.00 m × 22.00 m concept court','tiny'),
    '<circle cx="800" cy="700" r="16" class="gold"/>', text(800,735,'presenter / control standing gap','tiny'),
    '<path d="M 78,962 L 1400,962" class="route"/>', text(740,988,'1.50 m clear accessible return / wayfinding route — verify turning circles and egress','tiny'),
]

# halls, cards and thresholds
for i, (label, (cx, cy)) in enumerate(zip(labels, centres), start=1):
    x, y = cx - 92, cy - 52
    parts.append(f'<rect x="{x}" y="{y}" width="184" height="104" rx="8" class="room"/>')
    parts.append(text(cx, cy-27, f'{i:02d} · {label}', 'med'))
    parts.append(text(cx, cy-5, f'R{i:02d}-HALL · 15.00 × 15.00 m concept module', 'tiny'))
    parts.append(text(cx, cy+16, f'P{i:02d}  /  TH-P{i:02d}', 'tiny'))
    parts.append(text(cx, cy+38, 'W1–W5 · L1–L5', 'small'))
    # visible gate/card at the inward-facing lower edge of each module
    parts.append(f'<circle cx="{cx}" cy="{y+104}" r="7" class="gold" stroke="#fff" stroke-width="1"/>')

# arrival and completion conditions
parts += [
    '<rect x="72" y="1048" width="300" height="92" class="support"/>', text(222,1078,'EXT-01 · ARRIVAL / ENTRY','med'), text(222,1102,'arrival portal → CIR-01','small'), text(222,1125,'5,000 sqft programme allowance','tiny'),
    '<rect x="400" y="1048" width="300" height="92" class="support"/>', text(550,1078,'UPLOAD-01 · CONVERGENCE','med'), text(550,1102,'shared forward handoff','small'), text(550,1125,'2,000 sqft programme allowance','tiny'),
    '<rect x="728" y="1048" width="300" height="92" class="support"/>', text(878,1078,'FIELD-01 · SHARED MATRIX','med'), text(878,1102,'12 × 5 interpretation field','small'), text(878,1125,'3,000 sqft programme allowance','tiny'),
    '<rect x="1056" y="1048" width="420" height="92" class="support"/>', text(1266,1078,'CAFE-01 / CONV-01 · COMPLETION','med'), text(1266,1102,'reflection · return · completion','small'), text(1266,1125,'5,000 sqft programme allowance','tiny'),
]

# notes / control boundary
parts += [
    '<rect x="1560" y="175" width="195" height="855" class="note"/>',
    text(1657,215,'EH3 CONTRACT','med'),
    text(1578,255,'ROUTE','small','start'), text(1578,278,'EXT-01 → CIR-01','tiny','start'), text(1578,296,'→ Pxx / TH-Pxx','tiny','start'), text(1578,314,'→ Rxx-HALL','tiny','start'), text(1578,332,'→ W1–W5 / L1–L5','tiny','start'), text(1578,350,'→ FIELD / UPLOAD','tiny','start'), text(1578,368,'→ CAFE / CONV','tiny','start'),
    text(1578,410,'MODULE','small','start'), text(1578,432,'Each hall repeats the','tiny','start'), text(1578,448,'wireframe contract; the','tiny','start'), text(1578,464,'realm identity changes,','tiny','start'), text(1578,480,'the room contract does not.','tiny','start'),
    text(1578,522,'BASIS','small','start'), text(1578,544,'15.00 × 15.00 m is a','tiny','start'), text(1578,560,'concept module from','tiny','start'), text(1578,576,'EH3 coordination records,','tiny','start'), text(1578,592,'not measured geometry.','tiny','start'),
    text(1578,634,'SCALE GATE','small','start'), text(1578,656,'108 m² pilot first;','tiny','start'), text(1578,672,'multi-relay expansion','tiny','start'), text(1578,688,'only after test + price.','tiny','start'),
    text(1578,732,'OPEN REVIEW','small','start'), text(1578,754,'survey · fire · access','tiny','start'), text(1578,770,'occupancy · MEP','tiny','start'), text(1578,786,'structure · acoustics','tiny','start'), text(1578,802,'lighting · cost','tiny','start'),
    text(1578,850,'SOURCE IDS','small','start'), text(1578,872,'Pxx / TH-Pxx / Rxx','tiny','start'), text(1578,890,'W1–W5 / L1–L5','tiny','start'), text(1578,908,'CIR / FIELD / UPLOAD','tiny','start'), text(1578,926,'CAFE / CONV','tiny','start'),
    '<line x1="160" y1="1165" x2="1450" y2="1165" class="dim"/>', text(805,1191,'Concept coordination dimensions only · final envelope, doors, wall build-ups, occupancy and services require appointed-team review','tiny'),
    text(900,1222,'Design basis: EH3 controlled records · 108 m² variable pilot is the first priceable test · this full plan is an expansion concept','tiny')
]

OUT.write_text(''.join(parts) + '</svg>', encoding='utf-8')
cairosvg.svg2png(url=str(OUT), write_to=str(PNG), output_width=1600)
print(OUT)
print(PNG)
