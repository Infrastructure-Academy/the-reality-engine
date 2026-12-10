from pathlib import Path
import csv, json

ROOT = Path('/home/ubuntu/the-reality-engine')
DOCS = ROOT / 'docs'
DOCS.mkdir(exist_ok=True)
OUT = DOCS / 'EH3-plan-v0.1.svg'
SCALE = 20
OX, OY = 70, 90
W, H = 32, 40

def px(x, y):
    return OX + x*SCALE, OY + (H-y)*SCALE

def rect(x, y, w, h, fill, stroke='#d7b76a', sw=1.5, dash=''):
    X,Y = px(x,y+h)
    return f'<rect x="{X}" y="{Y}" width="{w*SCALE}" height="{h*SCALE}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {f"stroke-dasharray=\"{dash}\"" if dash else ""}/>'

def text(x, y, value, size=10, fill='#efe3c1', anchor='middle', weight='400'):
    X,Y = px(x,y)
    return f'<text x="{X}" y="{Y}" fill="{fill}" font-family="Arial, sans-serif" font-size="{size}" text-anchor="{anchor}" font-weight="{weight}">{value}</text>'

def line(x1,y1,x2,y2,stroke='#d7b76a',sw=1,dash=''):
    X1,Y1=px(x1,y1); X2,Y2=px(x2,y2)
    return f'<line x1="{X1}" y1="{Y1}" x2="{X2}" y2="{Y2}" stroke="{stroke}" stroke-width="{sw}" {f"stroke-dasharray=\"{dash}\"" if dash else ""}/>'

def dim_h(x1,x2,y,label):
    s=[]; s.append(line(x1,y,x2,y,'#8aa7b8',1,'4 3')); s += [line(x1,y-0.35,x1,y+0.35,'#8aa7b8',1),line(x2,y-0.35,x2,y+0.35,'#8aa7b8',1)]
    s.append(text((x1+x2)/2,y+0.65,label,9,'#a9c5d3'))
    return ''.join(s)

def dim_v(x,y1,y2,label):
    s=[line(x,y1,x,y2,'#8aa7b8',1,'4 3'),line(x-0.35,y1,x+0.35,y1,'#8aa7b8',1),line(x-0.35,y2,x+0.35,y2,'#8aa7b8',1),text(x+0.75,(y1+y2)/2,label,9,'#a9c5d3','start')]
    return ''.join(s)

parts=[]
parts.append(f'''<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1100" viewBox="0 0 1000 1100">
<rect width="1000" height="1100" fill="#07121d"/>
<text x="70" y="36" fill="#f2d990" font-family="Arial" font-size="21" font-weight="700">EH3 — AN INFRASTRUCTURE ODYSSEY</text>
<text x="70" y="60" fill="#9fb7c2" font-family="Arial" font-size="12">COORDINATED CONCEPT PLAN v0.1 | IFC4-ALIGNED SPATIAL BASIS | NOT FOR CONSTRUCTION</text>
''')
# envelope and zones
parts.append(rect(0,0,W,H,'#0b1d2a','#f1d27f',3))
# rooms: north/south 4 x 8x6; east/west 2 x 6x8
rooms=[]
for i in range(4):
    rooms.append((f'R{i+1:02d}-HALL', f'P{i+1:02d}', i*8, 34, 8, 6, 'north'))
for i in range(4):
    n=5+i; rooms.append((f'R{n:02d}-HALL', f'P{n:02d}', i*8, 0, 8, 6, 'south'))
for i in range(2):
    n=9+i; rooms.append((f'R{n:02d}-HALL', f'P{n:02d}', 26, 12+i*8, 6, 8, 'east'))
for i in range(2):
    n=11+i; rooms.append((f'R{n:02d}-HALL', f'P{n:02d}', 0, 12+i*8, 6, 8, 'west'))
for rid,pid,x,y,w,h,side in rooms:
    parts.append(rect(x+0.35,y+0.35,w-0.7,h-0.7,'#102c3a','#b99546',1.2))
    parts.append(text(x+w/2,y+h/2+0.5,rid,9,'#f2d990','middle','700'))
    parts.append(text(x+w/2,y+h/2-0.8,f'{pid}  /  TH-{pid}',7,'#a7c4d0'))
    parts.append(text(x+w/2,y+h/2-1.8,'W1 · W2 · W3 · W4 · W5',6,'#78b9c8'))
# central court, arrival and thresholds
parts.append(rect(8,12,16,16,'#142d3c','#f2d990',2))
parts.append(rect(9,13,14,14,'#091923','#8db0be',1,'5 4'))
parts.append(text(16,21.2,'CIR-01 / SELECTION COURT',14,'#f2d990','middle','700'))
parts.append(text(16,19.9,'PLANETARY ENGINE / ZERO',11,'#f0e3bd','middle','700'))
parts.append(text(16,18.8,'Host · orientation · relay choice · return',8,'#9fc0cb'))
# host
parts.append(f'<circle cx="{px(16,16)[0]}" cy="{px(16,16)[1]}" r="42" fill="#263c48" stroke="#f2d990" stroke-width="2"/>')
parts.append(text(16,16.2,'ZERO',9,'#f2d990','middle','700'))
# arrival corridor
parts.append(rect(13,6,6,6,'#17394a','#d7b76a',1.5))
parts.append(text(16,9.4,'ARR-01',9,'#f2d990','middle','700'))
parts.append(text(16,8.3,'Arrival portal → threshold',7,'#a7c4d0'))
parts.append(rect(14,0,4,6,'#203c49','#d7b76a',1.5))
parts.append(text(16,3.4,'EXT-01',9,'#f2d990','middle','700'))
parts.append(text(16,2.3,'Public entry',7,'#a7c4d0'))
# relay doors on court perimeter, one per room
for rid,pid,x,y,w,h,side in rooms:
    if side=='north': dx=x+w/2; dy=28
    elif side=='south': dx=x+w/2; dy=12
    elif side=='east': dx=24; dy=y+h/2
    else: dx=6; dy=y+h/2
    if side in ('north','south'):
        parts.append(line(dx-0.8,dy,dx+0.8,dy,'#ffda77',3))
        parts.append(text(dx,dy+ (0.9 if side=='north' else -1.1),f'TH-{pid}',6,'#ffda77'))
    else:
        parts.append(line(dx,dy-0.8,dx,dy+0.8,'#ffda77',3))
        parts.append(text(dx+(1.5 if side=='east' else -1.5),dy,f'TH-{pid}',6,'#ffda77','start' if side=='east' else 'end'))
# circulation arrows/route
parts.append(line(16,6,16,12,'#79c5d2',2,'6 4'))
parts.append(line(16,12,16,28,'#79c5d2',2,'6 4'))
parts.append(text(17.1,10,'CIR-01',7,'#79c5d2','start'))
# web station notation in court-side rooms already; add legend and dimensions
parts.append(dim_h(0,32,40,'32.00 m overall'))
parts.append(dim_v(-1,0,40,'40.00 m overall'))
parts.append(dim_h(8,24,30,'16.00 m court'))
parts.append(dim_v(25,12,28,'16.00 m court'))
# notes panel
x0=735
parts.append(f'<rect x="{x0}" y="90" width="235" height="910" rx="8" fill="#0b1824" stroke="#406171"/>')
notes=[
('MODEL BASIS','EH3-SPATIAL-v0.1'),
('ENVELOPE','32 m × 40 m = 1,280 m²'),
('COURT','CIR-01 / 16 m × 16 m'),
('ROOMS','12 × Rxx-HALL; no overlap'),
('PORTALS','P01–P12 with TH-Pxx'),
('WEB BRANCHES','W1–W5 in every relay room'),
('LEARNING LEVELS','L1–L5: Notice / Explain / Compare / Integrate / Decide'),
('ENTRY','EXT-01 → ARR-01 → CIR-01'),
('RETURN','CIR-01 → CIR-01 / completion'),
('MODEL USE','App state ↔ plan ↔ future IFC exchange'),
('STATUS','Concept coordination only'),
('EXCLUSIONS','No statutory, cost or construction claim'),
]
y=115
for head,val in notes:
    parts.append(text(x0+14,y,head,8,'#74b8c7','start','700')); y+=15
    parts.append(text(x0+14,y,val,9,'#eee2c1','start')); y+=28
parts.append(text(70,1040,'North ↑   |   Dimensions are internal planning dimensions in metres. Final fire, access, structure, MEP and code review remain open issues.',9,'#9fb7c2','start'))
parts.append('</svg>')
OUT.write_text(''.join(parts), encoding='utf-8')

rds=[]
for rid,pid,x,y,w,h,side in rooms:
    rds.append({'room_id':rid,'portal_id':pid,'threshold_id':f'TH-{pid}','x_m':x,'y_m':y,'width_m':w,'depth_m':h,'area_m2':w*h,'side':side,'web_branch_ids':['W1','W2','W3','W4','W5'],'learning_level_ids':['L1','L2','L3','L4','L5'],'status':'concept-coordinated'})
rds += [
 {'room_id':'EXT-01','portal_id':None,'threshold_id':'TH-EXT-01','x_m':14,'y_m':0,'width_m':4,'depth_m':6,'area_m2':24,'side':'south','web_branch_ids':[],'learning_level_ids':[],'status':'concept-coordinated'},
 {'room_id':'ARR-01','portal_id':None,'threshold_id':'TH-ARR-01','x_m':13,'y_m':6,'width_m':6,'depth_m':6,'area_m2':36,'side':'south','web_branch_ids':[],'learning_level_ids':[],'status':'concept-coordinated'},
 {'room_id':'CIR-01','portal_id':'ZERO','threshold_id':'TH-CIR-01','x_m':8,'y_m':12,'width_m':16,'depth_m':16,'area_m2':256,'side':'central','web_branch_ids':[],'learning_level_ids':[],'status':'concept-coordinated'},
]
(DOCS/'EH3-rds-v0.1.json').write_text(json.dumps({'model_id':'EH3-SPATIAL-v0.1','units':'m / m2','envelope_m':{'width':32,'depth':40,'area':1280},'rooms':rds},indent=2)+'\n')
with (DOCS/'EH3-area-schedule-v0.1.csv').open('w',newline='') as f:
    wri=csv.DictWriter(f,fieldnames=['room_id','category','area_m2','count','basis'])
    wri.writeheader(); wri.writerows([
      {'room_id':'Rxx-HALL','category':'Relay rooms','area_m2':576,'count':12,'basis':'12 rooms × 48 m²'},
      {'room_id':'CIR-01','category':'Selection court','area_m2':256,'count':1,'basis':'16 m × 16 m'},
      {'room_id':'ARR-01','category':'Arrival threshold','area_m2':36,'count':1,'basis':'6 m × 6 m'},
      {'room_id':'EXT-01','category':'External entry vestibule','area_m2':24,'count':1,'basis':'4 m × 6 m'},
      {'room_id':'RES-01','category':'Residual envelope / wall / service allowance','area_m2':388,'count':1,'basis':'1,280 m² gross less programmed rooms and court'},
      {'room_id':'TOTAL','category':'Gross envelope','area_m2':1280,'count':1,'basis':'32 m × 40 m'},
    ])
(DOCS/'EH3-design-basis-v0.1.md').write_text('''# EH3 design basis v0.1\n\n## Spatial model\nEH3 uses `EH3-SPATIAL-v0.1`: an object-based, IFC4-aligned concept model authored from scratch for the Guided Learning Platform. The model is the single coordination contract for the app state, dimensioned plan, RDS, area schedule and future IFC exchange. It is not copied from EH2.\n\n## Envelope\nThe planning envelope is 32 m × 40 m (1,280 m² gross). The central selection court is 16 m × 16 m. Twelve non-overlapping relay rooms are arranged around the court: four north, four south, two east and two west. Each relay room is 48 m² and contains five Web branches W1–W5.\n\n## Route\n`EXT-01 → TH-EXT-01 → ARR-01 → TH-ARR-01 → CIR-01 / ZERO → TH-Pxx → Rxx-HALL → W1–W5 → CIR-01 → CIR-01 completion / Fractal Connector`.\n\n## Professional limits\nThis is a coordinated concept basis for design review. It is not a statutory plan, construction issue, fire strategy, accessibility approval, structural design, MEP design, final cost plan or claim of Arup approval. Those require professional review, site information and discipline coordination.\n''')
print(OUT)
