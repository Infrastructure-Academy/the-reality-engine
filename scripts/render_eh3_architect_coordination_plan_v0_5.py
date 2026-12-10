from pathlib import Path
import math, html, json, csv
ROOT=Path('/home/ubuntu/the-reality-engine'); DOCS=ROOT/'docs'
OUT=DOCS/'EH3-HK-architect-coordination-plan-v0.5.svg'; W,H=2200,1350
p=[]
def e(s): return html.escape(str(s))
def rect(x,y,w,h,fill='none',stroke='#152c3b',sw=2,rx=0,dash=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>'
def line(x1,y1,x2,y2,stroke='#152c3b',sw=2,dash=''): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>'
def txt(x,y,s,size=13,fill='#152c3b',anchor='middle',weight='400'): return f'<text x="{x}" y="{y}" fill="{fill}" font-family="Arial,sans-serif" font-size="{size}px" text-anchor="{anchor}" font-weight="{weight}">{e(s)}</text>'
def dim(x1,y1,x2,y2,label,off=0,vertical=False):
    if vertical:
        p.extend([line(x1+off,y1,x2+off,y2,'#8d5b22',1),line(x1+off-7,y1,x1+off+7,y1,'#8d5b22',1),line(x2+off-7,y2,x2+off+7,y2,'#8d5b22',1),txt(x1+off-10,(y1+y2)/2,label,11,'#8d5b22','middle')])
    else:
        p.extend([line(x1,y1+off,x2,y2+off,'#8d5b22',1),line(x1,y1+off-7,x1,y1+off+7,'#8d5b22',1),line(x2,y2+off-7,x2,y2+off+7,'#8d5b22',1),txt((x1+x2)/2,(y1+y2)/2+off-8,label,11,'#8d5b22')])
p += [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',rect(0,0,W,H,'#f5f3ed','#f5f3ed',0),txt(1100,48,'EH3 — AN INFRASTRUCTURE ODYSSEY',30,'#102c3c','middle','700'),txt(1100,78,'ARCHITECT COORDINATION PLAN · HONG KONG CONCEPT BASIS v0.5 · SCALE DIAGRAM 1:100',15,'#45636d','middle','700'),txt(1100,104,'DIMENSIONED PROGRAMME / RADIAL GATES · CALLING CARDS → REALMS',13,'#8d5b22','middle','700')]
# drawing origin / scale: 10 px = 1m
ox,oy=150,170; S=10; ew,eh=86*S,54*S
p += [rect(ox,oy,ew,eh,'#fffdf8','#152c3b',3),txt(ox,oy-18,'GRID A',10,'#45636d'),txt(ox+ew,oy-18,'GRID I',10,'#45636d')]
# grid
for i in range(9):
 x=ox+i*ew/8; p += [line(x,oy,x,oy+eh,'#b6c1c3',1,'5 6'),txt(x,oy-5,chr(65+i),10,'#45636d')]
for i in range(7):
 y=oy+i*eh/6; p += [line(ox,y,ox+ew,y,'#b6c1c3',1,'5 6'),txt(ox-12,y+4,str(i+1),10,'#45636d')]
# dimensions
dim(ox,oy,ox+ew,oy+eh,'86.00 m',-32); dim(ox,oy,ox+ew,oy+eh,'54.00 m',-40,True)
# north
p += [line(ox+ew+42,oy+40,ox+ew+42,oy+5,'#152c3b',2),txt(ox+ew+42,oy-6,'N',14,'#152c3b','middle','700')]
# central court
cx,cy=ox+43*S,oy+27*S; court=9*S
p += [rect(cx-court,cy-court,2*court,2*court,'#e9f2f2','#0e6575',3,4),txt(cx,cy-40,'CIR-01',16,'#0e6575','middle','700'),txt(cx,cy-20,'PLANETARY ENGINE / ZERO',12,'#0e6575','middle','700'),txt(cx,cy+2,'SELECTION COURT',12,'#0e6575','middle','700'),txt(cx,cy+25,'22.00 m × 22.00 m concept court',10,'#45636d')]
# rooms around ring: 3 per side plus corners staggered, each 15x15.5m conceptual 232.5m2
labels=['FIRE','TREE','RIVER','HORSE','ROADS','SHIPS','LOOM','RAIL','ENGINE','AAA TRIAD','HUMAN NODES','ORBIT']
positions=[]
for x in [ox+2*S,ox+21*S,ox+40*S,ox+59*S]: positions.append((x,oy+1*S))
for x in [ox+2*S,ox+21*S,ox+40*S,ox+59*S]: positions.append((x,oy+38*S))
for y in [oy+20*S,oy+36*S]: positions.append((ox+1*S,y))
for y in [oy+20*S,oy+36*S]: positions.append((ox+70*S,y))
rooms=[]
for i,(label,(x,y)) in enumerate(zip(labels,positions),1):
 rw,rh=15*S,15*S
 p += [rect(x,y,rw,rh,'#fff7df','#a26d25',2),txt(x+rw/2,y+28,label,13,'#7b4e18','middle','700'),txt(x+rw/2,y+48,'REALM · RELAY HALL',10,'#7b4e18'),txt(x+rw/2,y+rh-30,'CALLING CARD ABOVE GATE',9,'#45636d'),txt(x+rw/2,y+rh-14,f'P{i:02d} · TH-P{i:02d}',9,'#45636d')]
 # branch bands
 for b in range(1,6): p.append(rect(x+8,y+60+(b-1)*19,rw-16,13,'#eef5f5','#9fbcc0',1))
 # door gap marker toward court direction
 dx=cx-(x+rw/2); dy=cy-(y+rh/2)
 if abs(dx)>abs(dy):
  gx=x+rw if dx>0 else x; gy=y+rh/2; p.append(line(gx-8 if dx>0 else gx+8,gy,gx+8 if dx>0 else gx-8,gy,'#d44b32',4))
 else:
  gx=x+rw/2; gy=y+rh if dy>0 else y; p.append(line(gx,gy-8 if dy>0 else gy+8,gx,gy+8 if dy>0 else gy-8,'#d44b32',4))
 rooms.append({'room_id':f'R{i:02d}-HALL','portal_id':f'P{i:02d}','threshold_id':f'TH-P{i:02d}','label':label,'area_sqft':2500,'area_m2':232.26,'width_m':15.0,'depth_m':15.5,'zone':'radial-relay-ring','web_branch_ids':['W1','W2','W3','W4','W5'],'integration_level_ids':['L1','L2','L3','L4','L5']})
# circulation ring and arrival
p += [rect(cx-14*S,cy-14*S,28*S,28*S,'none','#0e6575',2,4,'8 7'),txt(cx,cy+16*S,'3.00 m clear conceptual circulation ring',10,'#0e6575')]
# entrance / support zones bottom and right
p += [rect(ox+32*S,oy+57*S,22*S,5*S,'#ead5aa','#8d5b22',2),txt(ox+43*S,oy+59*S,'EXT-01 ENTRANCE PORTAL',11,'#7b4e18','middle','700'),txt(ox+43*S,oy+61*S,'20.00 m × 5.00 m shown; programme allowance 5,000 sqft',9,'#7b4e18'),line(ox+43*S,oy+57*S,cx,cy+9*S,'#d44b32',2,'8 5'),txt(ox+43*S,oy+55*S,'ARRIVAL ROUTE',10,'#d44b32','middle','700')]
# legend / notes
lx,ly=1230,860
p += [rect(lx,ly,820,275,'#edf1f0','#45636d',1),txt(lx+20,ly+28,'COORDINATION NOTES',14,'#152c3b','start','700')]
notes=['1. 12 relay halls are each 15.00 m × 15.50 m concept modules (≈232 m²).','2. Each Pxx is one semantic unit: the calling card above the gate and the gate threshold into its named realm.','3. Red marks indicate the gate threshold relationship from the selected realm to CIR-01.','4. Five internal bands are Web branches W1–W5; L1–L5 are learning levels, not separate rooms.','5. Primary route: EXT-01 → CIR-01 → Pxx / TH-Pxx → Rxx-HALL → W1–W5 → FIELD-01 / UPLOAD-01 → CAFE-01.','6. Gross programme allowance: 50,000 sqft / 4,645 m². Envelope diagram: 86.00 m × 54.00 m ≈ 4,644 m².','7. Concept coordination only. Verify site, lease, fire, escape, access, structure, MEP, acoustic, occupancy and cost before physical design.']
for j,n in enumerate(notes): p.append(txt(lx+20,ly+58+j*30,n,11,'#45636d','start'))
p += [txt(1100,1300,'EH3 v0.5 · card = calling card above gate · gate = threshold into realm · current concept issue · not statutory / construction / final cost / Arup approval',10,'#45636d')]
p.append('</svg>'); OUT.write_text(''.join(p),encoding='utf-8')
DOCS.joinpath('EH3-rds-v0.5.json').write_text(json.dumps({'model_id':'EH3-HK-ARCH-COORD-v0.5','units':'sqft / m2 / m','envelope_m':{'width':86.0,'depth':54.0,'area_m2':4644.0},'coordinate_status':'conceptual drawing coordinates; not survey or construction coordinates','rooms':rooms+[{'room_id':'EXT-01','label':'Entrance portal','area_sqft':5000,'area_m2':464.52,'zone':'support-programme'},{'room_id':'CIR-01','label':'Planetary Engine / Zero selection court','area_sqft':5000,'area_m2':464.52,'width_m':22.0,'depth_m':22.0,'zone':'central-host'},{'room_id':'FIELD-01','label':'Big Data Wall / shared matrix','area_sqft':3000,'area_m2':278.71,'zone':'support-programme'},{'room_id':'UPLOAD-01','label':'Upload room / convergence','area_sqft':2000,'area_m2':185.81,'zone':'support-programme'},{'room_id':'CAFE-01','label':'Gift shop and café / completion','area_sqft':5000,'area_m2':464.52,'zone':'support-programme'}]},indent=2)+'\n')
with DOCS.joinpath('EH3-area-schedule-v0.5.csv').open('w',newline='') as f:
 w=csv.DictWriter(f,fieldnames=['room_id','category','area_sqft','area_m2','count','basis']);w.writeheader();w.writerows([
 {'room_id':'EXT-01','category':'Entrance portal','area_sqft':5000,'area_m2':464.52,'count':1,'basis':'Maple Wood programme logic; HK concept allowance'},
 {'room_id':'Rxx-HALL','category':'Radial relay halls','area_sqft':30000,'area_m2':2787.10,'count':12,'basis':'12 × 2,500 sqft; 15.00 m × 15.50 m concept module'},
 {'room_id':'CIR-01','category':'Planetary Engine / Zero selection court','area_sqft':5000,'area_m2':464.52,'count':1,'basis':'central host / selection chamber'},
 {'room_id':'FIELD-01','category':'Big Data Wall / shared matrix','area_sqft':3000,'area_m2':278.71,'count':1,'basis':'12 × 5 Web interpretation'},
 {'room_id':'UPLOAD-01','category':'Upload room / convergence','area_sqft':2000,'area_m2':185.81,'count':1,'basis':'haptic / digital convergence'},
 {'room_id':'CAFE-01','category':'Gift shop and café / completion','area_sqft':5000,'area_m2':464.52,'count':1,'basis':'public completion / reflection'},
 {'room_id':'TOTAL','category':'Gross programme','area_sqft':50000,'area_m2':4645.15,'count':1,'basis':'concept programme basis for Hong Kong professional review'}])
print(OUT)
