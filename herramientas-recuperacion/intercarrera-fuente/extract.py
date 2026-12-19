import openpyxl, json, re, datetime, sys
src=sys.argv[1]
wb=openpyxl.load_workbook(src,data_only=True)
def norm(s): return re.sub(r'\s+',' ',str(s or '').replace('\xa0',' ')).strip()
def low(s): return norm(s).lower()
warn=[]
def fdate(v):
    if isinstance(v,datetime.datetime):
        y=v.year
        if y!=2026: warn.append(f'Año {y}→2026 en {v.date()}'); v=v.replace(year=2026)
        return v.strftime('%Y-%m-%d')
    return ''
def ftime(v):
    if isinstance(v,datetime.time): return v.strftime('%H:%M')
    if isinstance(v,datetime.datetime): return v.strftime('%H:%M')
    return ''
def sc(v):
    if v is None or v=='': return None
    if isinstance(v,(int,float)): return int(v) if float(v).is_integer() else v
    return norm(v)
SPORTS={'BM':'bm|balonmano','BB':'bb|b[aá]squet','FS':'fs|futsal','VB':'vb|v[oó]lei'}
out={'sports':[], 'ind':[]}
for ws in wb:
    t=ws.title.lower()
    sid=next((k for k,p in SPORTS.items() if re.search(p,t)),None)
    if sid:
        # header row
        hr=None
        for r in range(1,ws.max_row+1):
            vals=[low(ws.cell(r,c).value) for c in range(1,14)]
            if 'fecha' in vals and 'hora' in vals and any(v.startswith('equipo 1') for v in vals): hr=r; break
        cols={}
        for c in range(1,14):
            v=low(ws.cell(hr,c).value)
            if v=='fecha': cols['f']=c
            elif v=='hora': cols['h']=c
            elif v=='recinto': cols['r']=c
            elif v=='fase': cols['fa']=c
            elif v.startswith('equipo 1'): cols['a']=c
            elif v.startswith('resu'): cols['s']=c
            elif v.startswith('equipo 2'): cols['b']=c
            elif v=='grupo': cols['g']=c
        ms=[]; blank=0
        for r in range(hr+1,ws.max_row+1):
            g=lambda k:ws.cell(r,cols[k]).value
            fase=norm(g('fa')); a=norm(g('a'))
            if not fase and not a:
                blank+=1
                if blank>=2: break
                continue
            blank=0
            if not fase: continue
            n=ws.cell(r,1).value
            s1=sc(ws.cell(r,cols['s']).value); s2=sc(ws.cell(r,cols['s']+1).value)
            b=norm(g('b'))
            m={'n':n,'f':fdate(g('f')),'h':ftime(g('h')),'r':norm(g('r')),'fa':fase,'a':a,'b':b,'g':norm(g('g'))}
            if s1 is not None: m['as']=s1
            if s2 is not None: m['bs']=s2
            if isinstance(g('h'),str) and low(g('h'))=='x': m['h']=''
            ms.append(m)
        out['sports'].append({'id':sid,'matches':ms})
    elif 'atletismo' in t or 'nataci' in t:
        sid='AT' if 'atletismo' in t else 'NA'
        hr=None
        for r in range(1,60):
            vals=[low(ws.cell(r,c).value) for c in range(1,10)]
            if 'fecha' in vals and 'prueba' in vals: hr=r; break
        ev=[]
        for r in range(hr+1,hr+30):
            f=fdate(ws.cell(r,2).value); p=norm(ws.cell(r,5).value)
            if not f or not p: continue
            ev.append({'f':f,'h':ftime(ws.cell(r,3).value),'r':norm(ws.cell(r,4).value),'p':p,'c':norm(ws.cell(r,6).value)})
        out['ind'].append({'id':sid,'events':ev})
out['warn']=warn
json.dump(out,open('data.json','w'),ensure_ascii=False,separators=(',',':'))
for s in out['sports']: print(s['id'],len(s['matches']))
for s in out['ind']: print(s['id'],len(s['events']))
print(warn)
