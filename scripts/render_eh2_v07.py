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
svg.append('<text x="70" y="103" font-family="Arial" font-size="15" fill="#53657a">EARTHBOUND FOUNDATIONS · v0.7 BIM / WAYFINDING LOGIC PLAN · EH2-LG-01 · L00 · PROVISIONAL 20 m × 40 m / 800 m²</text>')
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
# title block on right
svg.append('<text x="1470" y="150" font-family="Arial" font-size="13" font-weight="700" fill="#102a43">CONTROLLED MODEL</text>')
svg.append('<text x="1470" y="175" font-family="Arial" font-size="12" fill="#324a5f">SOURCE: EH2 RDS v02</text>')
svg.append('<text x="1470" y="195" font-family="Arial" font-size="12" fill="#324a5f">IFC: v01 / IFC4</text>')
svg.append('<text x="1470" y="215" font-family="Arial" font-size="12" fill="#324a5f">LEVEL: L00</text>')
svg.append('<text x="1470" y="235" font-family="Arial" font-size="12" fill="#324a5f">AREA: provisional 800 m²</text>')
svg.append('<text x="1470" y="255" font-family="Arial" font-size="12" fill="#324a5f">STATUS: design-basis / not statutory</text>')
svg.append('<defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#1d3557"/></marker></defs>')
svg.append('</svg>')
(DOCS/'eh2-master-wayfinding-plan-v07.svg').write_text('\n'.join(svg))
print('wrote SVG')
