from pathlib import Path
import csv, json

ROOT = Path('/home/ubuntu/the-reality-engine')
DOCS = ROOT / 'docs'
SCALE = 16
OX, OY = 70, 90
W, H = 40, 50
OUT = DOCS / 'EH3-programme-plan-v0.2.svg'

def px(x, y):
    return OX + x*SCALE, OY + (H-y)*SCALE

def rect(x, y, w, h, fill, stroke='#d7b76a', sw=1.5, dash=''):
    X,Y = px(x,y+h)
    da = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<rect x="{X}" y="{Y}" width="{w*SCALE}" height="{h*SCALE}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{da}/>'

def text(x, y, value, size=9, fill='#efe3c1', anchor='middle', weight='400'):
    X,Y = px(x,y)
    return f'<text x="{X}" y="{Y}" fill="{fill}" font-family="Arial, sans-serif" font-size="{size}" text-anchor="{anchor}" font-weight="{weight}">{value}</text>'

def line(x1,y1,x2,y2,stroke='#d7b76a',sw=1,dash=''):
    X1,Y1=px(x1,y1); X2,Y2=px(x2,y2)
    da = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<line x1="{X1}" y1="{Y1}" x2="{X2}" y2="{Y2}" stroke="{stroke}" stroke-width="{sw}"{da}/>'

def dim_h(x1,x2,y,label):
    return line(x1,y,x2,y,'#8aa7b8',1,'4 3') + line(x1,y-.3,x1,y+.3,'#8aa7b8',1) + line(x2,y-.3,x2,y+.3,'#8aa7b8',1) + text((x1+x2)/2,y+.6,label,8,'#a9c5d3')

def dim_v(x,y1,y2,label):
    return line(x,y1,x,y2,'#8aa7b8',1,'4 3') + line(x-.3,y1,x+.3,y1,'#8aa7b8',1) + line(x-.3,y2,x+.3,y2,'#8aa7b8',1) + text(x+.55,(y1+y2)/2,label,8,'#a9c5d3','start')

def panel_text(x, y, value, size=9, fill='#efe3c1', weight='400'):
    return f'<text x="{x}" y="{y}" fill="{fill}" font-family="Arial, sans-serif" font-size="{size}" text-anchor="start" font-weight="{weight}">{value}</text>'

parts=[f'''<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="1050" viewBox="0 0 1100 1050">
<rect width="1100" height="1050" fill="#07121d"/>
<text x="70" y="34" fill="#f2d990" font-family="Arial" font-size="21" font-weight="700">EH3 — AN INFRASTRUCTURE ODYSSEY</text>
<text x="70" y="57" fill="#9fb7c2" font-family="Arial" font-size="12">WHOLE-EXHIBITION PROGRAMME FLOOR PLAN v0.2 | NEW EH3 SPATIAL BASIS | IFC4-ALIGNED CONCEPT COORDINATION</text>
''']
parts.append(rect(0,0,W,H,'#0b1d2a','#f1d27f',3))
parts.append(text(2,48.3,'NORTH ↑',8,'#9fb7c2','start','700'))
rooms=[]
# Six north relay rooms
relay_names=['FIRE','TREE','RIVER','HORSE','ROADS','SHIPS','LOOM','RAIL','ENGINE','AAA TRIAD','ORBIT','HUMAN NODES']
idx=0
for i in range(6):
    x=1+i*6; y=44; rid=f'R{idx+1:02d}-HALL'; pid=f'P{idx+1:02d}'; rooms.append((rid,pid,x,y,5,5,relay_names[idx])); idx+=1
# Three west and three east relay rooms
for i in range(3):
    x=1; y=15+i*7; rid=f'R{idx+1:02d}-HALL'; pid=f'P{idx+1:02d}'; rooms.append((rid,pid,x,y,5,6,relay_names[idx])); idx+=1
for i in range(3):
    x=34; y=15+i*7; rid=f'R{idx+1:02d}-HALL'; pid=f'P{idx+1:02d}'; rooms.append((rid,pid,x,y,5,6,relay_names[idx])); idx+=1
for rid,pid,x,y,w,h,name in rooms:
    parts.append(rect(x,y,w,h,'#102c3a','#b99546',1.2))
    parts.append(text(x+w/2,y+h/2+1,name,7,'#f2d990','middle','700'))
    parts.append(text(x+w/2,y+h/2-.2,f'{rid} · {pid}',6,'#a7c4d0'))
    parts.append(text(x+w/2,y+h/2-1.25,'W1 W2 W3 W4 W5',5.5,'#78b9c8'))
# Shared matrix / convergence / selection / arrival
parts.append(rect(11,34,18,6,'#213a45','#d7b76a',1.8)); parts.append(text(20,37.2,'FIELD-01 / SHARED MATRIX',10,'#f2d990','middle','700')); parts.append(text(20,35.6,'12 relays × 5 Webs = 60 nodes · comparison · orientation',6.5,'#a7c4d0'))
parts.append(rect(11,5,18,6,'#17394a','#d7b76a',1.8)); parts.append(text(20,8.4,'CONV-01 / RETURN &amp; COMPLETION',9,'#f2d990','middle','700')); parts.append(text(20,6.8,'reflect · integrate · decide · saved progress',6.5,'#a7c4d0'))
parts.append(rect(11,16,18,18,'#142d3c','#f2d990',2)); parts.append(rect(12,17,16,16,'#091923','#8db0be',1,'5 4'))
parts.append(text(20,26.4,'CIR-01 / SELECTION COURT',13,'#f2d990','middle','700')); parts.append(text(20,24.7,'PLANETARY ENGINE / ZERO',10,'#f0e3bd','middle','700')); parts.append(text(20,23.4,'arrive · choose Pxx · cross TH-Pxx',7.5,'#9fc0cb'))
parts.append(f'<circle cx="{px(20,21)[0]}" cy="{px(20,21)[1]}" r="34" fill="#263c48" stroke="#f2d990" stroke-width="2"/>')
parts.append(text(20,21.2,'ZERO',9,'#f2d990','middle','700'))
parts.append(rect(16,0,8,5,'#203c49','#d7b76a',1.5)); parts.append(text(20,3.1,'EXT-01 / ARR-01',8.5,'#f2d990','middle','700')); parts.append(text(20,1.7,'La Menara arrival portal → threshold',6.5,'#a7c4d0'))
# thresholds and route
parts.append(line(20,5,20,11,'#79c5d2',2,'6 4')); parts.append(line(20,11,20,16,'#79c5d2',2,'6 4')); parts.append(line(20,34,20,40,'#79c5d2',2,'6 4'))
parts.append(text(21,13.4,'ENTRY / RETURN SPINE',6.5,'#79c5d2','start'))
for rid,pid,x,y,w,h,name in rooms:
    if y==44: dx=x+w/2; dy=40; parts.append(line(dx-.6,dy,dx+.6,dy,'#ffda77',2.5)); parts.append(text(dx,dy+.65,f'TH-{pid}',5.5,'#ffda77'))
    else:
        dx=6 if x==1 else 34; dy=y+h/2; parts.append(line(dx,dy-.6,dx,dy+.6,'#ffda77',2.5)); parts.append(text(dx+(1.2 if x==1 else -1.2),dy,f'TH-{pid}',5.5,'#ffda77','start' if x==1 else 'end'))
parts.append(dim_h(0,40,50,'40.00 m overall')); parts.append(dim_v(-1,0,50,'50.00 m overall')); parts.append(dim_h(11,29,35,'18.00 m court / field width')); parts.append(dim_v(30,16,34,'18.00 m court'))
# side notes
x0=760; parts.append(f'<rect x="{x0}" y="90" width="300" height="850" rx="8" fill="#0b1824" stroke="#406171"/>')
notes=[('MODEL','EH3-SPATIAL-v0.2 programme basis'),('ENVELOPE','40 m × 50 m = 2,000 m² gross'),('ARRIVAL','EXT-01 → ARR-01 → CIR-01'),('HOST','CIR-01 / Planetary Engine Zero'),('RELAY BANK','12 × Rxx-HALL with Pxx portals'),('WEB LOGIC','W1–W5 in every relay room'),('SHARED FIELD','FIELD-01: 12 × 5 matrix interpretation'),('CONVERGENCE','CONV-01: return / completion / saved state'),('PRIMARY ROUTE','arrival → host → relay → Webs → Field → return'),('SPATIAL RULE','rooms non-overlapping; dimensions shown in metres'),('STATUS','concept coordination for design review'),('LIMIT','not statutory, costed or construction-ready')]
y=120
for head,val in notes:
    parts.append(panel_text(x0+15,y,head,8,'#74b8c7','700')); y+=15; parts.append(panel_text(x0+15,y,val,8.5,'#eee2c1')); y+=28
parts.append(text(70,1015,'Stable IDs: Pxx · TH-Pxx · Rxx-HALL · W1–W5 · L1–L5 · CIR-01 · FIELD-01 · CONV-01 | North ↑',8,'#9fb7c2','start'))
parts.append('</svg>')
OUT.write_text(''.join(parts),encoding='utf-8')
# register
rds=[]
for rid,pid,x,y,w,h,name in rooms:
    rds.append({'room_id':rid,'portal_id':pid,'threshold_id':f'TH-{pid}','label':name,'x_m':x,'y_m':y,'width_m':w,'depth_m':h,'area_m2':w*h,'web_branch_ids':['W1','W2','W3','W4','W5'],'learning_level_ids':['L1','L2','L3','L4','L5'],'status':'concept-coordinated'})
rds += [
 {'room_id':'EXT-01','threshold_id':'TH-EXT-01','label':'External arrival','x_m':16,'y_m':0,'width_m':8,'depth_m':5,'area_m2':40,'status':'concept-coordinated'},
 {'room_id':'ARR-01','threshold_id':'TH-ARR-01','label':'Arrival threshold','x_m':16,'y_m':5,'width_m':8,'depth_m':5,'area_m2':40,'status':'concept-coordinated'},
 {'room_id':'CIR-01','portal_id':'ZERO','threshold_id':'TH-CIR-01','label':'Selection court / Planetary Engine Zero','x_m':11,'y_m':16,'width_m':18,'depth_m':18,'area_m2':324,'status':'concept-coordinated'},
 {'room_id':'FIELD-01','threshold_id':'TH-FIELD-01','label':'Shared 12×5 matrix field','x_m':11,'y_m':34,'width_m':18,'depth_m':6,'area_m2':108,'status':'concept-coordinated'},
 {'room_id':'CONV-01','threshold_id':'TH-CONV-01','label':'Return and completion','x_m':11,'y_m':5,'width_m':18,'depth_m':6,'area_m2':108,'status':'concept-coordinated'}]
(DOCS/'EH3-rds-v0.2.json').write_text(json.dumps({'model_id':'EH3-SPATIAL-v0.2','units':'m / m2','envelope_m':{'width':40,'depth':50,'area':2000},'rooms':rds},indent=2)+'\n')
with (DOCS/'EH3-area-schedule-v0.2.csv').open('w',newline='') as f:
    wri=csv.DictWriter(f,fieldnames=['room_id','category','area_m2','count','basis']); wri.writeheader(); wri.writerows([
      {'room_id':'Rxx-HALL','category':'Relay halls','area_m2':360,'count':12,'basis':'6 north × 30 m² + 6 side × 30 m²'},
      {'room_id':'CIR-01','category':'Selection court','area_m2':324,'count':1,'basis':'18 m × 18 m'},
      {'room_id':'FIELD-01','category':'Shared matrix field','area_m2':108,'count':1,'basis':'18 m × 6 m'},
      {'room_id':'CONV-01','category':'Return / completion','area_m2':108,'count':1,'basis':'18 m × 6 m'},
      {'room_id':'ARR-01','category':'Arrival threshold','area_m2':40,'count':1,'basis':'8 m × 5 m'},
      {'room_id':'EXT-01','category':'External arrival','area_m2':40,'count':1,'basis':'8 m × 5 m'},
      {'room_id':'RES-01','category':'Residual circulation / service allowance','area_m2':1020,'count':1,'basis':'2,000 m² gross less programmed rooms and zones'},
      {'room_id':'TOTAL','category':'Gross envelope','area_m2':2000,'count':1,'basis':'40 m × 50 m'}])
print(OUT)
