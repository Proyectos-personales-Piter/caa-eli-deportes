css=open('page.css',encoding='utf8').read(); sel=open('selector.js',encoding='utf8').read()
extra='''.soon{text-align:center;padding:56px 24px;margin:18px 0}.soon h2{font:700 clamp(34px,6vw,60px)/1 Oswald;text-transform:uppercase;color:#0f2748;margin:8px 0 12px}.soon h2 em{font-style:normal;color:#a8780a}.soon p{max-width:560px;margin:0 auto 22px;color:#3c4d63;font-size:18px;line-height:1.5}.soon .kick{font:600 13px Oswald;letter-spacing:3px;text-transform:uppercase;color:#8a6409}html[data-theme=dark] .soon h2{color:#fff}html[data-theme=dark] .soon p{color:#c9d6e4}'''
html=f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Intercarreras USM 2027 · Deportes CAA ELI</title>
<script>try{{document.documentElement.dataset.theme=localStorage.getItem("inter_theme")||"light"}}catch(e){{document.documentElement.dataset.theme="light"}}</script><link rel="icon" href="../../favicon-48.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet">
<style>{css}{extra}</style></head><body>
<div class="wrap"><header class="top"><img src="../../portada/logo-caa.png" alt="CAA ELI"><div><h1>Intercarreras <em>USM 2027</em></h1><small>Ingeniería Eléctrica · Centro de Alumnos</small></div><a class="back" href="../../portada/">← Deportes CAA ELI</a><button class="back" id="theme" type="button" aria-label="Cambiar tema"></button></header>
<main id="view"><section class="hcard soon" style="display:block"><div class="kick">Edición 2027</div><h2>Próximamente <em>2027</em></h2><p>Estamos preparando la próxima edición de las Intercarreras. Aquí se publicarán las bases, la programación y los resultados apenas estén listos.</p><div class="hbtn" style="justify-content:center"><a class="btn sec" href="../">Ver la edición 2026</a></div></section></main>
<div class="foot" id="foot"><b>Intercarreras ELI 2027</b><br>Creado por <b>Pedro Valenzuela</b> · Parte de la propiedad intelectual del Centro de Alumnos de Ingeniería Eléctrica (CAA ELI), UTFSM · 2026</div></div>
<script>
(function(){{const b=document.getElementById('theme');const set=t=>{{document.documentElement.dataset.theme=t;try{{localStorage.setItem('inter_theme',t)}}catch(e){{}};b.textContent=t==='dark'?'☀ Tema claro':'☾ Tema oscuro'}};set(document.documentElement.dataset.theme||'light');b.onclick=()=>set(document.documentElement.dataset.theme==='dark'?'light':'dark')}})();
window.ED_BASE='../';window.ED_CUR=2027;
{sel}</script></body></html>'''
import os
os.makedirs('../up/intercarrera/2027',exist_ok=True)
open('../up/intercarrera/2027/index.html','w',encoding='utf8').write(html); print(len(html))
