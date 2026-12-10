from pathlib import Path
import math, html, json, csv
ROOT=Path('/home/ubuntu/the-reality-engine'); DOCS=ROOT/'docs'
OUT=DOCS/'EH3-HK-programme-plan-v0.4.svg'; W,H=1800,1100
p=[]
def e(s): return html.escape(str(s))
def rect(x,y,w,h,fill='none',stroke='#dcb867',sw=2,rx=0): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
def line(x1,y1,x2,y2,stroke='#dcb867',sw=2,dash=''): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>'
def txt(x,y,s,size=15,fill='#f4db93',anchor='middle',weight='400',family='Arial'): return f'<text x="{x}" y="{y}" fill="{fill}" font-family="{family},sans-serif" font-size="{size}px" text-anchor="{anchor}" font-weight="{weight}">{e(s)}</text>'
def path(d,fill='none',stroke='#dcb867',sw=2): return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
labels=['FIRE','TREE','RIVER','HORSE','ROADS','SHIPS','LOOM','RAIL','ENGINE','AAA TRIAD','HUMAN NODES','ORBIT']
p += [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">','<rect width="1800" height="1100" fill="#061326"/>',rect(24,24,1752,1052,'none','#f0d78f',3,8),rect(38,38,1724,1024,'none','#73582d',1,4)]
p += [txt(900,78,'EH3 — AN INFRASTRUCTURE ODYSSEY',38,'#f1d486','middle','700','Georgia'),txt(900,112,'HONG KONG PROGRAMME FLOOR PLAN · RADIAL PILLAR / DOOR CONCEPT · BIM COORDINATION BASIS v0.4',17,'#b8cbd0'),txt(900,142,'50,000 sqft / 4,645 m² CONCEPT PROGRAMME BASIS · MAPLE WOOD LOGIC ADAPTED FOR EH3',14,'#dcb867','middle','700')]
# plan field and support field
p += [rect(60,180,1050,760,'#081c2c','#6f9ba5',2,6),txt(585,210,'ARRIVAL → PLANETARY ENGINE / ZERO → TWELVE PILLAR DOORS → RELAY ROOMS',13,'#9fc3ca','middle','700')]
cx,cy=585,560
# arrival portal at lower-left with a clear approach line to the host
p += [path('M 100 850 L 300 850 L 265 905 L 135 905 Z','#c99942','#f3d98d',3),txt(200,840,'ENTRANCE PORTAL · EXT-01',14,'#f4db93','middle','700'),txt(200,887,'5,000 sqft / 465 m²',11,'#e7dec1'),line(300,875,430,735,'#efcf72',3,'10 8'),txt(350,810,'ARRIVAL ROUTE',10,'#efcf72','middle','700')]
# central rings, planet and host
p += [f'<circle cx="{cx}" cy="{cy}" r="170" fill="#0e293a" stroke="#dcb867" stroke-width="3"/>',f'<circle cx="{cx}" cy="{cy}" r="112" fill="#142f42" stroke="#f1d486" stroke-width="4"/>',f'<circle cx="{cx}" cy="{cy}" r="78" fill="#081928" stroke="#4b9aaa" stroke-width="2" stroke-dasharray="5 6"/>',txt(cx,535,'CIR-01',19,'#f4db93','middle','700'),txt(cx,560,'PLANETARY ENGINE / ZERO',14,'#f0e2bd','middle','700'),txt(cx,586,'SELECTION COURT',15,'#f4db93','middle','700'),txt(cx,612,'central host · saved return',11,'#9fc3ca')]
# 12 pillars/doors around ring
rooms=[]
for i,label in enumerate(labels,1):
    a=math.radians(-90+(i-1)*30); px=cx+285*math.cos(a); py=cy+285*math.sin(a)
    # radial spoke = approach / threshold
    ix=cx+175*math.cos(a); iy=cy+175*math.sin(a)
    p.append(line(ix,iy,px,py,'#67bdc9',3,'10 8'))
    rw,rh=118,58; x=px-rw/2; y=py-rh/2
    p.append(rect(x,y,rw,rh,'#102b3a','#dcb867',2,4))
    p += [txt(px,py-12,label,12,'#f1d486','middle','700'),txt(px,py+5,'PILLAR / DOOR · CARD',9,'#e9e0c4'),txt(px,py+20,f'P{i:02d} · TH-P{i:02d}',8,'#6db6c8')]
    # room record with conceptual radial adjacency
    rooms.append({'room_id':f'R{i:02d}-HALL','portal_id':f'P{i:02d}','threshold_id':f'TH-P{i:02d}','label':label,'area_sqft':2500,'area_m2':232.26,'zone':'radial-relay-ring','plan_anchor_x_m':round(px/20,2),'plan_anchor_y_m':round(py/20,2),'web_branch_ids':['W1','W2','W3','W4','W5'],'integration_level_ids':['L1','L2','L3','L4','L5']})
p += [txt(585,900,'Each selected pillar/door enters one Rxx-HALL; every hall continues through W1–W5 and L1–L5.',11,'#9fc3ca')]
# right programme/support field
p += [rect(1160,180,575,760,'#0b1d2c','#6f9ba5',2,6),txt(1447,215,'PROGRAMME / BIM SUPPORT ZONES',15,'#dcb867','middle','700')]
def box(y,title,code,area,detail,h=92):
    p.extend([rect(1195,y,505,h,'#102b3a','#dcb867',2,4),txt(1220,y+27,title,15,'#f4db93','start','700'),txt(1680,y+27,code,11,'#78c5ce','end','700'),txt(1220,y+51,area,12,'#e8dfc2','start'),txt(1220,y+73,detail,10,'#9fbec5','start')])
box(250,'BIG DATA WALL / SHARED MATRIX','FIELD-01','3,000 sqft / 279 m²','12 × 5 matrix: Physical · Biological · Digital · Social · Consciousness')
box(365,'UPLOAD ROOM / CONVERGENCE','UPLOAD-01','2,000 sqft / 186 m²','haptic · digital · convergence · forward handoff')
box(480,'GIFT SHOP & CAFÉ / COMPLETION','CAFE-01','5,000 sqft / 465 m²','public completion · reflection · exit / return')
box(610,'RELAY ROOM MODULE','Rxx-HALL × 12','30,000 sqft / 2,787 m²','12 × 2,500 sqft; each room has W1–W5 and L1–L5')
p += [txt(1220,755,'PRIMARY ROUTE',13,'#efcf72','start','700'),txt(1220,780,'EXT-01 → CIR-01 → Pxx / TH-Pxx → Rxx-HALL',11,'#e8dfc2','start'),txt(1220,803,'→ W1–W5 → FIELD-01 / UPLOAD-01 → CAFE-01 / CONV-01',11,'#e8dfc2','start'),txt(1220,847,'Issue status',11,'#efcf72','start','700'),txt(1220,870,'Concept coordination basis; professional review required',11,'#e8dfc2','start'),txt(1220,893,'No statutory, construction, final-cost or Arup-approval claim',10,'#9fbec5','start')]
p += [txt(900,1008,'Stable IDs: Pxx · TH-Pxx · Rxx-HALL · W1–W5 · L1–L5 · CIR-01 · FIELD-01 · UPLOAD-01 · CAFE-01 · CONV-01',11,'#9ebbc2'),txt(900,1030,'v0.4 supersedes the linear v0.3 presentation because the authored experience brief requires a central planetary host with twelve visible radial pillar/door choices.',10,'#718f99')]
p.append('</svg>'); OUT.write_text(''.join(p),encoding='utf-8')
# controlled spatial register with conceptual anchors, not construction coordinates
extras=[('EXT-01','Entrance portal',5000,464.52),('CIR-01','Planetary Engine / Zero selection court',5000,464.52),('FIELD-01','Big Data Wall / shared matrix',3000,278.71),('UPLOAD-01','Upload room / convergence',2000,185.81),('CAFE-01','Gift shop and café / completion',5000,464.52)]
DOCS.joinpath('EH3-rds-v0.4.json').write_text(json.dumps({'model_id':'EH3-HK-PROGRAMME-v0.4','units':'sqft / m2','gross_programme_sqft':50000,'gross_programme_m2':4645.15,'coordinate_status':'conceptual diagram anchors; not survey or construction coordinates','rooms':rooms+[{'room_id':rid,'label':label,'area_sqft':sq,'area_m2':m2,'zone':'support-programme','web_branch_ids':[]} for rid,label,sq,m2 in extras]},indent=2)+'\n')
with DOCS.joinpath('EH3-area-schedule-v0.4.csv').open('w',newline='') as f:
 w=csv.DictWriter(f,fieldnames=['room_id','category','area_sqft','area_m2','count','basis']);w.writeheader();w.writerows([
 {'room_id':'EXT-01','category':'Entrance portal','area_sqft':5000,'area_m2':464.52,'count':1,'basis':'Maple Wood programme baseline; HK concept allowance'},
 {'room_id':'Rxx-HALL','category':'Radial relay halls','area_sqft':30000,'area_m2':2787.10,'count':12,'basis':'12 × 2,500 sqft; twelve visible pillar/door thresholds'},
 {'room_id':'CIR-01','category':'Planetary Engine / Zero selection court','area_sqft':5000,'area_m2':464.52,'count':1,'basis':'central host / selection chamber'},
 {'room_id':'FIELD-01','category':'Big Data Wall / shared matrix','area_sqft':3000,'area_m2':278.71,'count':1,'basis':'12 × 5 Web interpretation'},
 {'room_id':'UPLOAD-01','category':'Upload room / convergence','area_sqft':2000,'area_m2':185.81,'count':1,'basis':'haptic / digital convergence'},
 {'room_id':'CAFE-01','category':'Gift shop and café / completion','area_sqft':5000,'area_m2':464.52,'count':1,'basis':'public completion / reflection'},
 {'room_id':'TOTAL','category':'Gross programme','area_sqft':50000,'area_m2':4645.15,'count':1,'basis':'programme basis for Hong Kong professional review'}])
print(OUT)
