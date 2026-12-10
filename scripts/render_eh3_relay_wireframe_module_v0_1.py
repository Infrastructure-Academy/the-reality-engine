from pathlib import Path
import html, json, csv
ROOT=Path('/home/ubuntu/the-reality-engine'); DOCS=ROOT/'docs'
OUT=DOCS/'EH3-relay-wireframe-module-v0.1.svg'; W,H=1800,1050
p=[]
def e(s): return html.escape(str(s))
def rect(x,y,w,h,fill='none',stroke='#163449',sw=2,rx=0,dash=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>'
def line(x1,y1,x2,y2,stroke='#163449',sw=2,dash=''): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>'
def txt(x,y,s,size=14,fill='#163449',anchor='middle',weight='400'): return f'<text x="{x}" y="{y}" fill="{fill}" font-family="Arial,sans-serif" font-size="{size}px" text-anchor="{anchor}" font-weight="{weight}">{e(s)}</text>'
p += [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',rect(0,0,W,H,'#f5f3ed','#f5f3ed',0),txt(900,50,'EH3 RELAY REALM WIREFRAME MODULE',30,'#102c3c','middle','700'),txt(900,80,'EXCHANGEABLE 2D ROOM BASIS · 15.00 m × 15.00 m CONCEPT MODULE · TEMPLATE Rxx-HALL',15,'#45636d','middle','700')]
# room plan at 160,155 scale 38px/m
ox,oy,S=160,155,38; rw,rh=15*S,15*S
p += [rect(ox,oy,rw,rh,'#fffdf8','#152c3b',3),txt(ox,oy-12,'GRID A',10,'#45636d','start'),txt(ox+rw,oy-12,'GRID P',10,'#45636d','end')]
# 1m grid
for i in range(16): p.append(line(ox+i*S,oy,ox+i*S,oy+rh,'#d1dadb',1,'3 5')); p.append(line(ox,oy+i*S,ox+rw,oy+i*S,'#d1dadb',1,'3 5'))
# gate and card, south
p += [rect(ox+6*S,oy+rh-0.3*S,3*S,0.6*S,'#e7c46b','#8d5b22',2),txt(ox+7.5*S,oy+rh+28,'GATE / TH-Pxx',12,'#8d5b22','middle','700'),rect(ox+5.2*S,oy+rh-1.7*S,4.6*S,0.9*S,'#f5e0a7','#8d5b22',2),txt(ox+7.5*S,oy+rh-1.1*S,'CALLING CARD · Pxx',11,'#7b4e18','middle','700'),txt(ox+7.5*S,oy+rh-2.2*S,'above gate / realm identity',9,'#7b4e18')]
# visitor path
p += [line(ox+7.5*S,oy+rh-0.3*S,ox+7.5*S,oy+10*S,'#d44b32',3,'9 6'),txt(ox+8.2*S,oy+rh-5*S,'ARRIVAL / LOOK / CROSS',10,'#d44b32','start','700')]
# five branches around perimeter, stations 1-5 each
branches=[('W1','PHYSICAL',ox+1*S,oy+1*S,13*S,1.1*S),('W2','BIOLOGICAL',ox+1*S,oy+2.7*S,1.1*S,10*S),('W3','DIGITAL',ox+12.9*S,oy+2.7*S,1.1*S,10*S),('W4','SOCIAL',ox+1*S,oy+13*S,5*S,1.1*S),('W5','CONSCIOUSNESS',ox+9*S,oy+13*S,5*S,1.1*S)]
for bid,label,x,y,w,h in branches:
 p += [rect(x,y,w,h,'#e8f2f2','#0e6575',2,3),txt(x+w/2,y+h/2,label,10,'#0e6575','middle','700'),txt(x+w/2,y+h/2+14,bid,9,'#45636d')]
# station nodes around centre, five per branch
for b,(bid,label,x,y,w,h) in enumerate(branches,1):
 for j in range(1,6):
  if w>h: sx=x+(j-0.5)*w/5; sy=y+h/2
  else: sx=x+w/2; sy=y+(j-0.5)*h/5
  p.append(f'<circle cx="{sx}" cy="{sy}" r="7" fill="#f0bd52" stroke="#7b4e18" stroke-width="1"/>')
  p.append(txt(sx,sy+3,str(j),8,'#7b4e18','middle','700'))
# central host
p += [rect(ox+4*S,oy+5*S,7*S,5*S,'#eaf0f4','#4c6d7e',2,4),txt(ox+7.5*S,oy+7*S,'REALM INTERPRETATION',13,'#244457','middle','700'),txt(ox+7.5*S,oy+7.8*S,'Rxx-HALL',12,'#0e6575','middle','700'),txt(ox+7.5*S,oy+8.7*S,'5 Webs × 5 levels',10,'#45636d')]
p += [txt(ox+7.5*S,oy+12*S,'VISITOR / CAMERA RECOVERY ZONE',10,'#d44b32','middle','700'),line(ox+7.5*S,oy+10*S,ox+7.5*S,oy+11.5*S,'#d44b32',2,'6 4')]
# right data/spec panel
px=900; p += [rect(px,155,780,700,'#edf1f0','#45636d',1),txt(px+25,185,'WIRE FRAME CONTRACT',16,'#152c3b','start','700')]
rows=[('Room','Rxx-HALL · repeatable 15.00 m × 15.00 m concept module'),('Gate','Pxx · calling card above gate · TH-Pxx threshold'),('Realm','Named relay content and ambience instantiated from the relay register'),('Web branches','W1 Physical · W2 Biological · W3 Digital · W4 Social · W5 Consciousness'),('Station levels','Each Web branch contains L1 Notice, L2 Explain, L3 Compare, L4 Integrate, L5 Decide'),('Route','Arrival → look at card → cross gate → explore branches → return / forward'),('Render handoff','Room shell, gate/card assembly, branch bands, station nodes, host zone and visitor camera zone'),('Exchange','SVG source + JSON register + future IFC/GLB mapping retain IDs and coordinates')]
for i,(a,b) in enumerate(rows):
 y=225+i*65; p += [txt(px+25,y,a,12,'#8d5b22','start','700'),txt(px+190,y,b,11,'#45636d','start')]
p += [txt(900,905,'One module can be instantiated for FIRE, TREE, RIVER, HORSE, ROADS, SHIPS, LOOM, RAIL, ENGINE, AAA TRIAD, HUMAN NODES and ORBIT.',11,'#45636d'),txt(900,935,'The realm identity changes; the exchangeable wireframe contract does not.',11,'#0e6575','middle','700'),txt(900,1005,'Concept coordination basis · not final construction geometry or statutory approval',10,'#71868d')]
p.append('</svg>'); OUT.write_text(''.join(p),encoding='utf-8')
# JSON contract and instantiation register
branches_json=[{'id':f'W{i}','label':label,'levels':[f'L{j}' for j in range(1,6)]} for i,label in enumerate(['Physical','Biological','Digital','Social','Consciousness'],1)]
labels=['FIRE','TREE','RIVER','HORSE','ROADS','SHIPS','LOOM','RAIL','ENGINE','AAA TRIAD','HUMAN NODES','ORBIT']
contract={'module_id':'EH3-RELAY-REALM-WIREFRAME-v0.1','room_dimensions_m':{'width':15.0,'depth':15.0},'gate':{'portal_id':'Pxx','threshold_id':'TH-Pxx','card_relation':'calling card mounted above gate'},'room_id':'Rxx-HALL','branches':branches_json,'route':['arrival','calling-card-look','cross-threshold','explore-W1-W5','return-or-forward'],'render_components':['room-shell','gate-card-assembly','branch-bands','station-nodes','interpretation-host','visitor-camera-zone'],'coordinate_status':'conceptual module coordinates; convert to project coordinates after plan acceptance'}
DOCS.joinpath('EH3-relay-wireframe-contract-v0.1.json').write_text(json.dumps(contract,indent=2)+'\n')
inst=[]
for i,label in enumerate(labels,1): inst.append({'portal_id':f'P{i:02d}','threshold_id':f'TH-P{i:02d}','room_id':f'R{i:02d}-HALL','realm':label,'module_id':'EH3-RELAY-REALM-WIREFRAME-v0.1','card_above_gate':True,'web_branches':'W1-W5','levels':'L1-L5'})
DOCS.joinpath('EH3-relay-wireframe-instantiation-register-v0.1.json').write_text(json.dumps({'register_id':'EH3-REALM-INSTANTIATIONS-v0.1','instances':inst},indent=2)+'\n')
print(OUT)
