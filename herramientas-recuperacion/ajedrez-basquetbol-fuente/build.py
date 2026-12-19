import json,os,sys
css=open('base.css',encoding='utf8').read()+open('extra.css',encoding='utf8').read()
common=open('common.js',encoding='utf8').read(); trim=open('trim.js',encoding='utf8').read(); sel=open('selector.js',encoding='utf8').read()
ABS='https://caaeliusm-cc.github.io/dioses-del-olimpo/'
SOON='''.soon{text-align:center;padding:56px 24px;margin:18px 0}.soon h2{font:700 clamp(34px,6vw,60px)/1 Oswald;text-transform:uppercase;margin:8px 0 12px}.soon h2 em{font-style:normal;color:var(--gold)}.soon p{max-width:560px;margin:0 auto 22px;color:var(--mut);font-size:18px;line-height:1.4}'''
PAGES={'ajedrez':('Torneo de Ajedrez','ajedrez.json','ajedrez.js','Ajedrez','Torneo de ajedrez'),'basquetbol':('Corto Circuito 3x3','basq.json','basq.js','Básquetbol','torneo de básquetbol Corto Circuito 3x3')}
def head(title,rel,sub):
    P='../' if rel else ABS
    return f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} · Deportes CAA ELI</title>
<script>try{{document.documentElement.dataset.theme=localStorage.getItem("inter_theme")||"light"}}catch(e){{document.documentElement.dataset.theme="light"}}</script><link rel="icon" href="{P}favicon-48.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet"><style>{css}{SOON}</style></head><body>
<div class="wrap"><header class="top"><img src="{P}portada/logo-caa.png" alt="CAA ELI"><div><h1>{sub}</h1><small>Ingeniería Eléctrica · Centro de Alumnos</small></div><a class="back" href="{P}portada/">← Deportes CAA ELI</a><button class="back" id="theme" type="button" aria-label="Cambiar tema"></button></header>'''
def build(name,rel,outdir,anio=2026):
    ttl,dj,js,spo,_=PAGES[name]; D=open(dj,encoding='utf8').read(); page=open(js,encoding='utf8').read()
    h=head(f'{ttl} {anio}',rel,f'{ttl} <em>{anio}</em>')
    h+=f'''<nav class="tabs" id="tabs"></nav><main id="view"></main><div class="foot" id="foot"><b>{ttl} CAA ELI {anio}</b><br>Creado por <b>Pedro Valenzuela</b> · Parte de la propiedad intelectual del Centro de Alumnos de Ingeniería Eléctrica (CAA ELI), UTFSM · {anio}</div></div>
<script>const CFG={{rel:{str(rel).lower()},abs:"{ABS}"}};const D={D};
{common}
{trim}
{page}</script><script>window.ED_BASE='';window.ED_CUR={anio};
{sel}</script></body></html>'''
    os.makedirs(outdir,exist_ok=True); open(outdir+'/index.html','w',encoding='utf8').write(h); return len(h)
def soon(name,rel,outdir):
    ttl,dj,js,spo,desc=PAGES[name]; P='../../' if rel else ABS
    h=head(f'{ttl} 2027',False,f'{ttl} <em>2027</em>').replace(ABS,P if rel else ABS)
    h+=f'''<main id="view"><section class="card soon"><div class="kick" style="font:600 13px Oswald;letter-spacing:3px;text-transform:uppercase;color:var(--gold)">Edición 2027</div><h2>Próximamente <em>2027</em></h2><p>Estamos preparando la próxima edición del {desc}. Aquí se publicarán las bases, la programación y los resultados apenas estén listos.</p><a class="back" style="margin:0;display:inline-flex" href="../">Ver edición 2026</a></section></main><div class="foot"><b>{ttl} CAA ELI 2027</b><br>Creado por <b>Pedro Valenzuela</b> · Parte de la propiedad intelectual del Centro de Alumnos de Ingeniería Eléctrica (CAA ELI), UTFSM · 2027</div></div>
<script>(function(){{const b=document.getElementById('theme');const set=t=>{{document.documentElement.dataset.theme=t;try{{localStorage.setItem('inter_theme',t)}}catch(e){{}};b.textContent=t==='dark'?'☀ Tema claro':'☾ Tema oscuro'}};set(document.documentElement.dataset.theme||'light');b.onclick=()=>set(document.documentElement.dataset.theme==='dark'?'light':'dark')}})();window.ED_BASE='../';window.ED_CUR=2027;
{sel}</script></body></html>'''
    os.makedirs(outdir,exist_ok=True); open(outdir+'/index.html','w',encoding='utf8').write(h)
mode=sys.argv[1] if len(sys.argv)>1 else 'rel'
root='out_rel' if mode=='rel' else 'out_art'
for n in PAGES:
    print(n,build(n,mode=='rel',f'{root}/{n}'))
    if mode=='rel':
        soon(n,True,f'{root}/{n}/2027'); open(f'{root}/{n}/ediciones.json','w').write('[{"anio":2027,"ruta":"2027/","estado":"Próximamente"},{"anio":2026,"ruta":"","estado":"Finalizada"}]')
