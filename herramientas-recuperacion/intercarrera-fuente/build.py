import json,re
data=open('data.json',encoding='utf8').read()
d=json.loads(data); d['v']=1; d['upd']='2026-12-17T21:00:00.000Z'; d['src']='Programación InterCarreras 2026'
data=json.dumps(d,ensure_ascii=False,separators=(',',':'))
css=open('page.css',encoding='utf8').read(); logic=open('logic.js',encoding='utf8').read().split('if (typeof module')[0]; ui=open('ui.js',encoding='utf8').read(); sel=open('selector.js',encoding='utf8').read()
html=f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Intercarreras USM 2026 · Deportes CAA ELI</title>
<script>try{{document.documentElement.dataset.theme=localStorage.getItem("inter_theme")||"light"}}catch(e){{document.documentElement.dataset.theme="light"}}</script><link rel="icon" href="../favicon-48.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet">
<style>{css}</style></head><body>
<div class="wrap"><header class="top"><img src="../portada/logo-caa.png" alt="CAA ELI"><div><h1>Intercarreras <em>USM 2026</em></h1><small>Ingeniería Eléctrica · Centro de Alumnos</small></div><a class="back" href="../portada/">← Deportes CAA ELI</a><button class="back" id="theme" type="button" aria-label="Cambiar tema"></button></header>
<nav class="tabs" id="tabs"></nav><main id="view"></main><div class="foot" id="foot"></div></div>
<script>
const DEFAULT = {data};
{logic}
{ui}
</script><script>window.ED_BASE='';window.ED_CUR=2026;
{sel}</script></body></html>'''
open('index.html','w',encoding='utf8').write(html); print(len(html))
