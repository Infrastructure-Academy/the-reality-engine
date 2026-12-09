from pathlib import Path
import json, html

ROOT=Path(__file__).resolve().parents[1]
DOCS=ROOT/'docs'
rds=json.loads((DOCS/'eh2-complete-rds-register-v02.json').read_text())
s=json.loads((DOCS/'eh2-circulation-wayfinding-schedule-v01.json').read_text())
rooms=rds['rooms']
W,H=1800,1120
ox,oy=120,110
scale=22

def X(x): return ox+x*scale
def Y(y): return oy+(40-y)*scale

def rect(x,y,w,h,fill,stroke='#293241',sw=2,rx=0):
 return f'<rect x="{X(x):.1f}" y="{Y(y+h):.1f}" width="{w*scale:.1f}" height="{h*scale:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" rx="{rx}"/>'
def text(x,y,t,size=12,fill='#17202a',weight='400',anchor='start'):
 return f'<text x="{X(x):.1f}" y="{Y(y):.1f}" font-family="Arial, sans-serif" font-size="{size}" fill="{fill}" font-weight="{weight}" text-anchor="{anchor}">{html.escape(t)}</text>'
def line(points,color,width,dash=''):
 pts=' '.join(f'{X(x):.1f},{Y(y):.1f}' for x,y in points)
 return f'<polyline points="{pts}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>'

def centre(room): return (room['x']+room['length']/2, room['y']+room['width']/2)
room_by={r['id']:r for r in rooms}
wp={w['id']:(w['x_m'],w['y_m']) for w in s['waypoints']}

def marker(x,y,label,color='#c43d4b'):
 return f'<circle cx="{X(x):.1f}" cy="{Y(y):.1f}" r="13" fill="{color}" stroke="#fff" stroke-width="3"/><text x="{X(x):.1f}" y="{Y(y)+5:.1f}" font-family="Arial" font-size="11" fill="#fff" font-weight="700" text-anchor="middle">{html.escape(label)}</text>'

svg=[]
svg.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
svg.append('<rect width="100%" height="100%" fill="#f5f1e8"/>')
svg.append('<rect x="35" y="30" width="1730" height="1060" rx="16" fill="#fffdf8" stroke="#1d3557" stroke-width="3"/>')
svg.append('<text x="70" y="78" font-family="Arial" font-size="28" font-weight="700" fill="#102a43">EH2 — AN INFRASTRUCTURE ODYSSEY</text>')
svg.append('<text x="70" y="103" font-family="Arial" font-size="15" fill="#53657a">EARTHBOUND FOUNDATIONS · v0.8 BIM / WAYFINDING LOGIC PLAN · EH2-LG-01 · L00 · PROVISIONAL 20 m × 40 m / 800 m²</text>')
# venue boundary and grid
svg.append(rect(0,0,20,40,'#fcfbf7','#102a43',4))
for x in range(0,21,5): svg.append(line([(x,0),(x,40)],'#d8dee7',1,'2 5'))
for y in range(0,41,5): svg.append(line([(0,y),(20,y)],'#d8dee7',1,'2 5'))
# rooms
fills={'Arrival':'#dbeafe','Shared host':'#fde68a','Shared learning':'#e8def8','Circulation':'#e7f5e9','Support':'#f2e8d5','Relay':'#eef2f7'}
for r in rooms:
 fill=fills.get(r['group'],'#eef2f7')
 svg.append(rect(r['x'],r['y'],r['length'],r['width'],fill,'#394b59',2,4))
 cx,cy=centre(r)
 svg.append(text(cx,cy+0.35,r['id'],11,'#102a43','700','middle'))
 svg.append(text(cx,cy-0.45,r['name'].replace(' zone',''),9,'#324a5f','400','middle'))
# primary route through defined waypoint coordinates
primary_ids=['WP-00','WP-01','WP-02','WP-03']+[f'WP-R{i:02d}' for i in range(1,13)]+['WP-EXIT']
svg.append(line([wp[i] for i in primary_ids],'#c43d4b',6))
# directional arrow dots on main route
for i in range(len(primary_ids)-1):
 a,b=wp[primary_ids[i]],wp[primary_ids[i+1]]
 mx=(a[0]+b[0])/2; my=(a[1]+b[1])/2
 svg.append(f'<circle cx="{X(mx):.1f}" cy="{Y(my):.1f}" r="4" fill="#fff" stroke="#c43d4b" stroke-width="2"/>')
# shortcuts/recovery drawn as actual logical branches
shortcut_lines=[([(15,28),(15,17),(10,17)],'#1f8a70','7','8 7'), ([(10,17),(10,38)],'#1f8a70','7','8 7'), ([(15,29),(5,29),(5,21)],'#1f8a70','7','8 7'), ([(15,28),(18,24),(18,18)],'#8b5cf6','6','3 7')]
for pts,c,w,d in shortcut_lines: svg.append(line(pts,c,w,d))
# decision markers
markers=[('D0',7.5,18),('D1',5,26),('D2',15,28)]+[(f'D{i}',*wp[f'WP-R{i:02d}']) for i in range(1,13)]+[('DX',10,38)]
for m,x,y in markers: svg.append(marker(x,y,m))
# central host circle + orientation cues
cx,cy=15,28
svg.append(f'<circle cx="{X(cx):.1f}" cy="{Y(cy):.1f}" r="34" fill="none" stroke="#b8860b" stroke-width="3" stroke-dasharray="5 5"/>')
svg.append(text(15,28.1,'PLANETARY ENGINE / ZERO',10,'#7a5200','700','middle'))
# outside arrow
svg.append('<path d="M 205 1040 L 205 1010" stroke="#1d3557" stroke-width="4" marker-end="url(#arrow)"/>')
svg.append(text(2,-1.2,'EXTERNAL ARRIVAL →',12,'#1d3557','700'))
# legend panel
lx,ly=650,945
svg.append('<rect x="650" y="910" width="1080" height="145" rx="10" fill="#f7fafc" stroke="#9aaaba"/>')
svg.append('<text x="675" y="940" font-family="Arial" font-size="15" font-weight="700" fill="#102a43">ROUTE / BIM LEGEND</text>')
def leg(x,y,c,d,label):
 svg.append(f'<line x1="{x}" y1="{y}" x2="{x+55}" y2="{y}" stroke="{c}" stroke-width="5"'+(f' stroke-dasharray="{d}"' if d else '')+'/>')
 svg.append(f'<text x="{x+68}" y="{y+5}" font-family="Arial" font-size="12" fill="#324a5f">{label}</text>')
leg(675,970,'#c43d4b','', 'PRIMARY SEQUENCE · visible forward route')
leg(950,970,'#1f8a70','8 7', 'SHORTCUT / RECOVERY · rejoin route')
leg(1250,970,'#8b5cf6','3 7', 'ACCESSIBLE / QUIET BYPASS · same L00 step-free logic')
svg.append('<text x="675" y="1005" font-family="Arial" font-size="12" fill="#324a5f">D0–D2 / D1–D12 / DX = decision points · WP / TH / SEG IDs are shared with IFC, JSON, CSV and Three.js.</text>')
svg.append('<text x="675" y="1028" font-family="Arial" font-size="12" fill="#324a5f">Each relay pillar-door is a threshold object: visible card above pillar → approach → pass through → five Web branches → return to relay threshold.</text>')
# authored operating-system layer: the plan explains how the visitor system operates,
# rather than treating the route as decoration.
def panel(x,y,w,h,title,fill='#f7fafc'):
 svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{fill}" stroke="#9aaaba" stroke-width="2"/>')
 svg.append(f'<text x="{x+18}" y="{y+25}" font-family="Arial" font-size="14" font-weight="700" fill="#102a43">{html.escape(title)}</text>')
def ptext(x,y,t,size=11,fill='#324a5f',weight='400',anchor='start'):
 svg.append(f'<text x="{x}" y="{y}" font-family="Arial" font-size="{size}" fill="{fill}" font-weight="{weight}" text-anchor="{anchor}">{html.escape(t)}</text>')
def pbox(x,y,w,h,label,sub,color):
 svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{color}" stroke="#53657a" stroke-width="1.5"/>')
 ptext(x+w/2,y+22,label,11,'#102a43','700','middle')
 ptext(x+w/2,y+39,sub,9,'#324a5f','400','middle')
def parrow(x1,y1,x2,y2,color='#c43d4b'):
 svg.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="3" marker-end="url(#arrow)"/>')

panel(1120,125,610,145,'CONTROLLED MODEL / HAND-FORWARD RECORD','#f7fafc')
ptext(1140,175,'SOURCE: EH2 RDS v02  ·  IFC: v01 / IFC4  ·  LEVEL: L00',11,'#324a5f','700')
ptext(1140,198,'20 rooms · 16 thresholds · 17 waypoints · 60 Web stations · 300 Field nodes',11,'#324a5f')
ptext(1140,221,'Provisional design basis; not statutory, construction, fire, MEP or cost documentation.',10,'#7a5200','700')
ptext(1140,244,'Every route state carries shared ROOM / WP / TH / SEG identifiers into Three.js.',10,'#324a5f')

panel(1120,290,610,125,'OPERATING SEQUENCE  ·  VISITOR ACTION IS THE WAYFINDING LOGIC','#eef6ff')
boxes=[(1140,'ALERT','arrival is visible','#dbeafe'),(1282,'ORIENT','host / zero','#fde68a'),(1424,'COUPLE','silent procession','#e8def8'),(1566,'ACT','enter + explore','#e7f5e9')]
for x,label,sub,color in boxes: pbox(x,322,122,57,label,sub,color)
for x in [1262,1404,1546]: parrow(x,350,x+18,350)
ptext(1140,400,'External arrival → La Menara threshold → Planetary Engine / Zero → labelled pillar-door → relay room → next substrate',10,'#102a43','700')

panel(1120,435,610,205,'ACCOUNTABILITY / COUPLING LOOP  ·  FAST LOOP + SLOW LOOP','#fffaf0')
# loop graphic: the visitor action is nested in a governed learning cycle.
svg.append('<circle cx="1265" cy="540" r="70" fill="none" stroke="#c43d4b" stroke-width="4" stroke-dasharray="10 6"/>')
svg.append('<circle cx="1265" cy="540" r="42" fill="none" stroke="#1f8a70" stroke-width="4"/>')
ptext(1265,535,'OODA',14,'#c43d4b','700','middle'); ptext(1265,553,'ACT',10,'#102a43','700','middle')
ptext(1265,461,'FAST LOOP',10,'#c43d4b','700','middle')
ptext(1265,600,'SLOW LOOP · IUMC',10,'#1f8a70','700','middle')
ptext(1360,493,'IDENTIFY',10,'#102a43','700'); ptext(1360,510,'context / threshold',9,'#324a5f')
ptext(1360,528,'UNDERSTAND',10,'#102a43','700'); ptext(1360,545,'five Webs × five levels',9,'#324a5f')
ptext(1360,563,'MANAGE → CONTROL',10,'#102a43','700'); ptext(1360,580,'record / transmit / continue',9,'#324a5f')
ptext(1140,618,'ICUT: IDENTIFY · CONTEXTUALISE · UNDERSTAND · TRANSMIT',9,'#7a5200','700')
ptext(1140,634,'DAVID guides; the visitor decides; the record carries forward to the next relay.',9,'#324a5f')

panel(1120,660,610,210,'CAPABILITY INHERITANCE  ·  EACH RELAY FEEDS THE NEXT','#f4f8f4')
pbox(1140,705,170,60,'TRUSTED CAPABILITY','notice / orient','#dbeafe')
pbox(1340,705,170,60,'GOVERNED CAPABILITY','compare / integrate','#e8def8')
pbox(1540,705,170,60,'ENDURING CAPABILITY','decide / transfer','#e7f5e9')
parrow(1315,735,1335,735,'#1d3557'); parrow(1515,735,1535,735,'#1d3557')
ptext(1140,795,'PILLAR-DOOR',10,'#102a43','700'); ptext(1140,812,'card above threshold',9,'#324a5f')
ptext(1340,795,'DEARDEN FIELD',10,'#102a43','700'); ptext(1340,812,'Physical · Biological · Digital · Social · Consciousness',9,'#324a5f')
ptext(1540,795,'FORWARD SUBSTRATE',10,'#102a43','700'); ptext(1540,812,'relay n → relay n+1 → Fractal Connector',9,'#324a5f')
ptext(1140,850,'ACCOUNTABILITY IS NON-DELEGABLE  ·  CAPABILITY MAY BE INHERITED, NOT RESPONSIBILITY.',10,'#c43d4b','700')
svg.append('<defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#1d3557"/></marker></defs>')
svg.append('</svg>')
(DOCS/'eh2-master-wayfinding-plan-v08.svg').write_text('\n'.join(svg))
print('wrote SVG')
