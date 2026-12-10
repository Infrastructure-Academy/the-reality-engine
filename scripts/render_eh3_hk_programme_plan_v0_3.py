from pathlib import Path
import csv, json, html

ROOT=Path('/home/ubuntu/the-reality-engine'); DOCS=ROOT/'docs'
OUT=DOCS/'EH3-HK-programme-plan-v0.3.svg'
W,H=1600,950
parts=[]
def esc(s): return html.escape(str(s))
def rect(x,y,w,h,fill='none',stroke='#dcb867',sw=2,rx=0,dash=''):
    da=f' stroke-dasharray="{dash}"' if dash else ''
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{da}/>'
def line(x1,y1,x2,y2,stroke='#dcb867',sw=2,dash=''):
    da=f' stroke-dasharray="{dash}"' if dash else ''
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}"{da}/>'
def path(d,fill='none',stroke='#dcb867',sw=2): return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
def txt(x,y,s,size=16,fill='#f4db93',anchor='middle',weight='400',family='Arial'):
    return f'<text x="{x}" y="{y}" fill="{fill}" font-family="{family},sans-serif" font-size="{size}px" text-anchor="{anchor}" font-weight="{weight}">{esc(s)}</text>'

def room(x,y,w,h,label,code):
    parts.append(rect(x,y,w,h,'#102b3a','#dcb867',2))
    parts.append(txt(x+w/2,y+29,label,15,'#f1d486','middle','700'))
    parts.append(txt(x+w/2,y+54,'RELAY HALL',12,'#e9e0c4','middle','400'))
    parts.append(txt(x+w/2,y+72,'2,500 sqft / 232 m²',11,'#9fb8c2'))
    parts.append(txt(x+w/2,y+h-13,f'{code} · TH-{code}',9,'#6db6c8'))

parts.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
parts.append('<defs><linearGradient id="gold" x1="0" x2="1"><stop stop-color="#bd8a39"/><stop offset=".5" stop-color="#f5dc94"/><stop offset="1" stop-color="#bd8a39"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>')
parts.append('<rect width="1600" height="950" fill="#061326"/>')
parts.append(rect(24,24,1552,902,'none','#f0d78f',3,8)); parts.append(rect(38,38,1524,874,'none','#73582d',1,4))
# art deco corner lines
for x,sgn in [(45,1),(1555,-1)]:
    parts += [line(x,70,x+sgn*70,70,'#dcb867',2),line(x,70,x,140,'#dcb867',2),line(x+sgn*22,55,x+sgn*90,55,'#806530',1),line(x+sgn*22,55,x+sgn*22,88,'#806530',1)]
parts.append(txt(800,82,'EH3 — AN INFRASTRUCTURE ODYSSEY',34,'#f1d486','middle','700','Georgia'))
parts.append(txt(800,116,'HONG KONG PROGRAMME FLOOR PLAN · BIM COORDINATION BASIS v0.3',16,'#b8cbd0','middle','400'))
parts.append(txt(800,144,'50,000 sqft / 4,645 m² CONCEPT PROGRAMME BASIS · MAPLE WOOD LOGIC ADAPTED FOR EH3',13,'#dcb867','middle','700'))
# entrance portal
parts.append(path('M 620 192 L 980 192 L 930 245 L 670 245 Z','#c99942','#f3d98d',3)); parts.append(path('M 674 245 L 926 245 L 882 292 L 718 292 Z','#102b3a','#dcb867',2))
parts.append(txt(800,184,'ENTRANCE PORTAL',16,'#f4db93','middle','700')); parts.append(txt(800,270,'5,000 sqft / 465 m²',12,'#e7dec1'))
# top and bottom relay banks
names_top=['FIRE','TREE','RIVER','HORSE','ROADS','SHIPS']; names_bottom=['LOOM','RAIL','ENGINE','AAA TRIAD','HUMAN NODES','ORBIT']
xs=[70,160,250,340,430,520]
for i,(x,n) in enumerate(zip(xs,names_top),1): room(x,310,82,125,n,f'P{i:02d}')
for i,(x,n) in enumerate(zip(xs,names_bottom),7): room(x,535,82,125,n,f'P{i:02d}')
# hall spine lines and portals
parts.append(line(78,475,730,475,'#67bdc9',5)); parts.append(line(78,500,730,500,'#67bdc9',2,'8 8'))
for x in xs:
    parts.append(line(x+41,421,x+41,475,'#dcb867',3)); parts.append(line(x+41,500,x+41,535,'#dcb867',3))
parts.append(txt(405,493,'RELAY SPINE · 12 HALLS · 5 WEB BRANCHES IN EACH HALL',11,'#78c5ce','middle','700'))
# central circular host / selection
parts.append(path('M 805 300 C 925 300 990 380 990 475 C 990 570 925 650 805 650 C 685 650 620 570 620 475 C 620 380 685 300 805 300 Z','#0e293a','#dcb867',3))
parts.append('<circle cx="805" cy="475" r="108" fill="#142f42" stroke="#f1d486" stroke-width="4"/>')
parts.append('<circle cx="805" cy="475" r="78" fill="#081928" stroke="#4b9aaa" stroke-width="2" stroke-dasharray="5 6"/>')
parts.append(txt(805,445,'CIR-01',18,'#f4db93','middle','700')); parts.append(txt(805,472,'PLANETARY ENGINE / ZERO',13,'#f0e2bd','middle','700')); parts.append(txt(805,498,'SELECTION COURT',15,'#f4db93','middle','700')); parts.append(txt(805,526,'5 Webs · 12 relays · saved return',11,'#9fc3ca'))
parts.append(txt(805,680,'12 RELAY HALLS · 30,000 sqft / 2,787 m²',13,'#dcb867','middle','700'))
# right big data wall / curved matrix
parts.append(path('M 1010 220 C 1190 175 1330 220 1375 320 C 1415 410 1375 505 1265 560 C 1180 602 1100 565 1040 520 C 1105 485 1150 445 1150 390 C 1150 330 1090 285 1010 280 Z','#112e40','#dcb867',3))
# flowing data lines
for off in range(0,5):
    y=286+off*45
    parts.append(path(f'M 1040 {y} C 1150 {y-30} 1240 {y-20} 1355 {y+25}','none','#74bfca',1.5))
parts.append(txt(1200,255,'BIG DATA WALL / FIELD-01',17,'#f4db93','middle','700')); parts.append(txt(1200,278,'3,000 sqft / 279 m²',12,'#e8dfc2')); parts.append(txt(1210,355,'12 × 5 MATRIX',17,'#f4db93','middle','700')); parts.append(txt(1210,380,'Physical · Biological · Digital',11,'#a8c5cb')); parts.append(txt(1210,400,'Social · Consciousness',11,'#a8c5cb'))
# upload room
parts.append(rect(1000,600,210,105,'#102b3a','#dcb867',2)); parts.append(txt(1105,635,'UPLOAD ROOM',16,'#f4db93','middle','700')); parts.append(txt(1105,662,'2,000 sqft / 186 m²',12,'#e8dfc2')); parts.append(txt(1105,684,'haptic · digital · convergence',10,'#9fbec5'))
# cafe
parts.append(rect(1235,600,245,105,'#102b3a','#dcb867',2)); parts.append(txt(1357,635,'GIFT SHOP & CAFÉ',16,'#f4db93','middle','700')); parts.append(txt(1357,662,'5,000 sqft / 465 m²',12,'#e8dfc2')); parts.append(txt(1357,684,'public completion · reflection',10,'#9fbec5'))
# route arrows/labels
parts.append(path('M 800 292 L 800 300 M 900 245 C 980 250 1010 280 1040 305','none','#efcf72',3)); parts.append(path('M 950 520 C 980 560 1000 600 1040 620','none','#efcf72',3)); parts.append(txt(1030,595,'FORWARD ROUTE',10,'#efcf72','start','700'))
# zone breakdown panel
parts.append(rect(1000,735,480,132,'#0b1d2c','#6f9ba5',2,4)); parts.append(txt(1022,762,'ZONE BREAKDOWN · EH3 HK CONCEPT BASIS',13,'#dcb867','start','700'))
left=[('Entrance portal','5,000 sqft / 465 m²'),('12 relay halls','30,000 sqft / 2,787 m²'),('Planetary court','5,000 sqft / 465 m²')]
right=[('Big Data Wall','3,000 sqft / 279 m²'),('Upload room','2,000 sqft / 186 m²'),('Gift shop & café','5,000 sqft / 465 m²')]
for j,(a,b) in enumerate(left): parts.append(txt(1022,790+j*19,f'• {a}: {b}',11,'#e8dfc2','start'))
for j,(a,b) in enumerate(right): parts.append(txt(1250,790+j*19,f'• {a}: {b}',11,'#e8dfc2','start'))
parts.append(txt(800,895,'Stable IDs: Pxx · TH-Pxx · Rxx-HALL · W1–W5 · L1–L5 · CIR-01 · FIELD-01 · CONV-01',11,'#9ebbc2'))
parts.append(txt(800,914,'BIM concept coordination only · final Hong Kong code, fire, access, structure, MEP, acoustic and cost review required',10,'#718f99'))
parts.append('</svg>')
OUT.write_text(''.join(parts),encoding='utf-8')
# RDS and area schedule
rooms=[]
for i,(x,n) in enumerate(zip(xs,names_top),1): rooms.append({'room_id':f'R{i:02d}-HALL','portal_id':f'P{i:02d}','threshold_id':f'TH-P{i:02d}','label':n,'area_sqft':2500,'area_m2':232.26,'zone':'relay-bank-upper','web_branch_ids':['W1','W2','W3','W4','W5']})
for i,(x,n) in enumerate(zip(xs,names_bottom),7): rooms.append({'room_id':f'R{i:02d}-HALL','portal_id':f'P{i:02d}','threshold_id':f'TH-P{i:02d}','label':n,'area_sqft':2500,'area_m2':232.26,'zone':'relay-bank-lower','web_branch_ids':['W1','W2','W3','W4','W5']})
extras=[('EXT-01','Entrance portal',5000,464.52),('CIR-01','Planetary Engine / Zero selection court',5000,464.52),('FIELD-01','Big Data Wall / shared matrix',3000,278.71),('UPLOAD-01','Upload room / convergence',2000,185.81),('CAFE-01','Gift shop and café / completion',5000,464.52)]
for rid,label,sq,m2 in extras: rooms.append({'room_id':rid,'label':label,'area_sqft':sq,'area_m2':m2,'zone':'support-programme','web_branch_ids':[]})
(DOCS/'EH3-rds-v0.3.json').write_text(json.dumps({'model_id':'EH3-HK-PROGRAMME-v0.3','units':'sqft / m2','gross_programme_sqft':50000,'gross_programme_m2':4645.15,'rooms':rooms},indent=2)+'\n')
with (DOCS/'EH3-area-schedule-v0.3.csv').open('w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=['room_id','category','area_sqft','area_m2','count','basis']); w.writeheader(); w.writerows([
      {'room_id':'EXT-01','category':'Entrance portal','area_sqft':5000,'area_m2':464.52,'count':1,'basis':'Maple Wood programme baseline, HK concept allowance'},
      {'room_id':'Rxx-HALL','category':'Relay halls','area_sqft':30000,'area_m2':2787.10,'count':12,'basis':'12 × 2,500 sqft'},
      {'room_id':'CIR-01','category':'Planetary Engine / Zero selection court','area_sqft':5000,'area_m2':464.52,'count':1,'basis':'central host / selection chamber'},
      {'room_id':'FIELD-01','category':'Big Data Wall / shared matrix','area_sqft':3000,'area_m2':278.71,'count':1,'basis':'12 × 5 Web interpretation'},
      {'room_id':'UPLOAD-01','category':'Upload room / convergence','area_sqft':2000,'area_m2':185.81,'count':1,'basis':'haptic / digital convergence'},
      {'room_id':'CAFE-01','category':'Gift shop and café / completion','area_sqft':5000,'area_m2':464.52,'count':1,'basis':'public completion / reflection'},
      {'room_id':'TOTAL','category':'Gross programme','area_sqft':50000,'area_m2':4645.15,'count':1,'basis':'programme baseline adapted for EH3 HK review'}])
print(OUT)
