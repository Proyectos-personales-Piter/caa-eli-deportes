const KO = D.ko, SEED = Object.fromEntries(D.clasif);
const win = m => (m.ga == null || m.gb == null || m.ga === m.gb) ? null : (m.ga > m.gb ? 'a' : 'b');
function model() {
  const M = JSON.parse(JSON.stringify(KO));
  const w = k => { const m = M[k], r = win(m); return r ? m[r] : null; }, l = k => { const m = M[k], r = win(m); return r ? m[r === 'a' ? 'b' : 'a'] : null; };
  M.SF1.a = w('QF1'); M.SF1.b = w('QF4'); M.SF2.a = w('QF2'); M.SF2.b = w('QF3');
  M.SF1.la = 'Ganador cuartos 1'; M.SF1.lb = 'Ganador cuartos 4'; M.SF2.la = 'Ganador cuartos 2'; M.SF2.lb = 'Ganador cuartos 3';
  M.FIN.a = w('SF1'); M.FIN.b = w('SF2'); M.FIN.la = 'Ganador semifinal B'; M.FIN.lb = 'Ganador semifinal A';
  M.TER.a = l('SF1'); M.TER.b = l('SF2'); M.TER.la = 'Perdedor semifinal B'; M.TER.lb = 'Perdedor semifinal A';
  M.champ = w('FIN'); M.sub = l('FIN'); M.ter = w('TER'); M.cuarto = l('TER'); return M;
}
function when(m, k) {
  if (k === 'SF2') return 'Semana siguiente';
  if (!m.fecha) return 'Por confirmar';
  return fd(m.fecha) + (m.bloque ? ' · ' + m.bloque : (m.llave === 'A' ? ' · 11-12/13-14' : ''));
}
function mt(M, k, cls = '', title = '') {
  const m = M[k], r = win(m), tt = { QF1: 'Cuartos', QF2: 'Cuartos', QF3: 'Cuartos', QF4: 'Cuartos', SF1: 'Semifinal', SF2: 'Semifinal', FIN: 'Gran final', TER: 'Tercer lugar' }[k];
  const row = s => { const n = m[s], g = m['g' + s]; const st = r === s ? 'w' : (r ? 'l' : '');
    return `<div class="pr ${st} ${n ? '' : 'tbd'}">${n ? av(n, 'sm') : '<span class="av sm" style="--h:215;opacity:.35">?</span>'}<div class="n">${esc(n || m['l' + s] || 'Por definir')}${n && SEED[n] ? `<small>Clasificó ${SEED[n]}.º</small>` : ''}</div><span class="g">${g == null ? '–' : g}</span></div>`; };
  return `<div class="mt ${cls}"><div class="mh"><span>${title || tt}${m.llave ? ' · Llave ' + m.llave : ''}</span><b>${when(m, k)}</b></div>${row('a')}${row('b')}</div>`;
}
function bracket(M) {
  return `<div class="brk"><div class="rh">Cuartos de final</div><div class="rh">Semifinales</div><div class="rh">Final</div>
  <div class="cell qf" style="grid-row:2;grid-column:1"><div class="rdt">Cuartos de final</div>${mt(M, 'QF1')}</div><div class="cell qf" style="grid-row:3;grid-column:1">${mt(M, 'QF4')}</div>
  <div class="cell qf" style="grid-row:4;grid-column:1">${mt(M, 'QF2')}</div><div class="cell qf" style="grid-row:5;grid-column:1">${mt(M, 'QF3')}</div>
  <div class="cell sf" style="grid-row:2/4;grid-column:2"><div class="rdt">Semifinales</div>${mt(M, 'SF1')}</div><div class="cell sf" style="grid-row:4/6;grid-column:2">${mt(M, 'SF2')}</div>
  <div class="cell fn" style="grid-row:2/5;grid-column:3"><div class="rdt">Final</div>${M.champ ? `<div class="champ"><div><small>Campeón ${D.anio}</small><b>${esc(M.champ)}</b></div></div>` : ''}${mt(M, 'FIN', 'final')}</div>
  <div class="cell" style="grid-row:5;grid-column:3"><div class="rdt">Tercer lugar</div>${mt(M, 'TER', 'ter')}</div></div>
  <p class="mut sm">Cada cruce se juega al mejor de 3 partidas; el número es el de partidas ganadas.</p>`;
}
function played(m) { return m[5] != null; }
function standings() {
  const T = {}; D.clasif.forEach(([n]) => T[n] = { n, pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }); D.fuera.forEach(n => T[n] = { n, pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 });
  D.fase1.filter(played).forEach(([f, b, r, a, c, res]) => { const A = T[a], B = T[c]; A.pj++; B.pj++; if (res === 'e') { A.pe++; B.pe++; A.pts++; B.pts++; } else if (res === 'a') { A.pg++; B.pp++; A.pts += 3; } else { B.pg++; A.pp++; B.pts += 3; } }); return T;
}
const TABS = [['resumen', 'Resumen'], ['llaves', 'Llaves'], ['clasif', 'Clasificación'], ['partidos', 'Partidos'], ['bases', 'Bases']];
function vResumen(M) {
  const hasKo = ['QF1', 'QF2', 'QF3', 'QF4'].some(k => win(M[k])), hasF1 = D.fase1.some(played);
  const hero = `<section class="hero sm"><div><div class="kick">Torneo CAA ELI · Ajedrez</div><h2>Torneo de <em>Ajedrez</em></h2><p class="hsub">12 jugadores · 8 clasificados a llaves · ${esc(D.lugar)}</p></div>${mascot('AJ')}</section>`;
  const st = `<div class="stats"><div class="card stat"><b>12</b><span>Jugadores</span></div><div class="card stat"><b>18</b><span>Partidos de clasificación</span></div><div class="card stat"><b>8</b><span>Clasificados</span></div><div class="card stat"><b>Bo3</b><span>Mejor de 3 en llaves</span></div></div>`;
  const champ = M.champ ? `<div class="champ"><div><small>Campeón ${D.anio}</small><b>${esc(M.champ)}</b></div></div>` : '';
  const pod = M.champ ? `<h3>Podio</h3><div class="pod"><div class="st p2">${av(M.sub, 'lg')}<div class="pl">2</div><div class="nm">${esc(M.sub)}</div><small>Subcampeón</small></div><div class="st p1">${av(M.champ, 'lg')}<div class="pl">1</div><div class="nm">${esc(M.champ)}</div><small>Campeón</small></div><div class="st p3">${M.ter ? av(M.ter, 'lg') : ''}<div class="pl">3</div><div class="nm">${esc(M.ter || 'Por definir')}</div><small>Tercer lugar</small></div></div>` : '';
  const cl = `<h3>Los 8 clasificados</h3><div class="grid g4">${D.clasif.map(([n, p]) => `<div class="card" style="display:flex;gap:10px;align-items:center;padding:12px">${av(n)}<div><div style="font:700 26px/1 Oswald;color:var(--gold)">${p}.º</div><div style="font:600 15px/1.1 Oswald;text-transform:uppercase">${esc(n)}</div></div></div>`).join('')}</div>`;
  const note = hasKo ? '' : `<div class="note"><b>Resultados en carga.</b> La organización aún no entrega cómo terminó cada encuentro de las llaves (se juegan al mejor de 3). Esta página se completa sola apenas se registren los marcadores.</div>`;
  return hero + st + champ + pod + note + `<h3>Llaves</h3><div class="card">${bracket(M)}</div>` + cl;
}
function vLlaves(M) { return `<h2>Fase <em>eliminatoria</em></h2><div class="card">${bracket(M)}</div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><h3 style="margin-top:0">Llave B</h3><p class="txt">${fdl('2026-09-23')} · bloque 11-12. Los dos cuartos de final se juegan en paralelo y, de inmediato, los ganadores disputan la semifinal de la llave.</p></div>
  <div class="card"><h3 style="margin-top:0">Llave A</h3><p class="txt">${fdl('2026-09-24')} · bloques 11-12 y 13-14. Primero los dos cuartos de final; los ganadores se enfrentan en la semifinal de la llave la semana siguiente.</p></div></div>`; }
function vClasif() {
  const T = standings(), any = D.fase1.some(played);
  const rows = D.clasif.map(([n, p]) => { const t = T[n], o = D.ko, q = Object.values(o).find(m => m.a === n || m.b === n), opp = q ? (q.a === n ? q.b : q.a) : ''; return `<tr class="q"><td>${p}</td><td><div style="display:flex;gap:10px;align-items:center">${av(n, 'sm')}${esc(n)}</div></td>${any ? `<td>${t.pj}</td><td>${t.pg}</td><td>${t.pe}</td><td>${t.pp}</td><td>${t.pts}</td>` : ''}<td style="text-align:left;font:600 14px Oswald;color:var(--mut);text-transform:uppercase">vs ${esc(opp)}</td></tr>`; }).join('');
  const out = D.fuera.map(n => `<tr><td>–</td><td><div style="display:flex;gap:10px;align-items:center">${av(n, 'sm')}${esc(n)}</div></td>${any ? `<td>${T[n].pj}</td><td>${T[n].pg}</td><td>${T[n].pe}</td><td>${T[n].pp}</td><td>${T[n].pts}</td>` : ''}<td style="text-align:left;font:600 14px Oswald;color:var(--mut)">No clasificó</td></tr>`).join('');
  return `<h2>Clasificación <em>fase 1</em></h2><div class="card" style="overflow-x:auto"><table class="tbl"><thead><tr><th>Lugar</th><th>Jugador</th>${any ? '<th>PJ</th><th>PG</th><th>PE</th><th>PP</th><th>Pts</th>' : ''}<th>Cuartos de final</th></tr></thead><tbody>${rows}${out}</tbody></table></div>
  <p class="mut sm" style="margin-top:8px">Victoria 3 puntos · empate 1 · derrota 0. Pasaron a llaves los 8 mejores; el lugar define el cruce (1.º vs 8.º, 2.º vs 7.º, 3.º vs 6.º, 4.º vs 5.º).${any ? '' : ' El detalle de puntos de cada jugador se publicará cuando la organización entregue los resultados.'}</p>`;
}
function vPartidos(M) {
  const days = {}; D.fase1.forEach(m => (days[m[0]] = days[m[0]] || []).push(m));
  const f1 = Object.keys(days).map(d => `<div class="day">${fdl(d)}</div>` + ['11-12', '13-14'].map(b => { const ms = days[d].filter(m => m[1] === b); return ms.length ? `<div class="mut sm" style="margin:6px 0 4px">Bloque ${b}</div><div class="blk2">${ms.map(m => { const r = m[5]; return `<div class="row"><span class="h">R${m[2]}</span><span class="r">${b}</span><span class="${r === 'a' ? 'w' : ''}">${esc(m[3])}</span><span class="vs">${r ? (r === 'e' ? 'empate' : 'vs') : 'vs'}</span><span class="b ${r === 'b' ? 'w' : ''}">${esc(m[4])}</span></div>`; }).join('')}</div>` : ''; }).join('')).join('');
  const ko = ['QF1', 'QF4', 'QF2', 'QF3', 'SF1', 'SF2', 'FIN', 'TER'].map(k => mt(M, k, k === 'FIN' ? 'final' : k === 'TER' ? 'ter' : '')).map(h => `<div style="margin-bottom:10px">${h}</div>`).join('');
  return `<h2>Fase de <em>clasificación</em></h2><div class="note"><b>Cada jugador disputó 3 partidos.</b> Los rondas de un bloque se juegan una tras otra, con 5 minutos de descanso; en la misma ronda puede haber partidos simultáneos.</div><div class="sched">${f1}</div><h2 style="margin-top:26px">Fase <em>eliminatoria</em></h2><div class="grid g2">${ko}</div><p class="mut sm">El bloque de cada cruce de la Llave A se confirmará; ambos cuartos se juegan el jueves 24 de septiembre entre los bloques 11-12 y 13-14.</p>`;
}
function vBases() {
  return `<h2>Bases e <em>instrucciones</em></h2>
  <h3>Formato y clasificación</h3><div class="card txt"><p><b>Fase de clasificación (semana 1):</b> cada participante juega 3 partidos según el cronograma. Al terminar, se ordenan los jugadores por puntos y los 8 mejores avanzan a las fases finales.</p>
  <div class="pts"><div><b>3</b><span>Victoria</span></div><div><b>1</b><span>Empate</span></div><div><b>0</b><span>Derrota</span></div></div></div>
  <h3>Fases finales</h3><div class="card txt"><p>Llaves eliminatorias tradicionales: cuartos de final, semifinales y final. El ganador de cada llave avanza a la siguiente ronda y se juega un partido adicional por el 3.er y 4.º lugar. En las fases finales cada cruce se juega <b>al mejor de 3</b> partidas.</p>
  <ul class="rules"><li>Llave B: ${fdl('2026-09-23')}, bloque 11-12 (cuartos en paralelo y semifinal a continuación)</li><li>Llave A: ${fdl('2026-09-24')}, bloques 11-12 y 13-14 (cuartos); la semifinal se juega la semana siguiente</li></ul></div>
  <h3>Reglamento y tiempo</h3><div class="card txt"><ul class="rules"><li>Se aplica el reglamento oficial de torneo de ajedrez vigente</li><li>Cada jugador cuenta con 10 minutos por partida: máximo 20 minutos por partido</li><li>Los partidos de un bloque se organizan por rondas secuenciales: no se juegan rondas distintas al mismo tiempo, pero sí varios partidos de la misma ronda</li><li>Hay 5 minutos de descanso entre ronda y ronda</li></ul></div>
  <h3>Lugar y premios</h3><div class="grid g2"><div class="card txt"><b>Lugar</b><p>${esc(D.lugar)}. Si cambia por algún inconveniente, se avisa oportunamente.</p></div><div class="card txt"><b>Premios</b><p>Reconocimiento y premios para los 3 primeros lugares del torneo (detalles por definirse).</p></div></div>
  <p class="mut sm" style="margin-top:10px">Organizado por el Centro de Alumnos de Electricidad · Bases del 7 de septiembre de 2026.</p>`;
}
function render() {
  const t = (location.hash || '#resumen').slice(1), cur = TABS.some(x => x[0] === t) ? t : 'resumen', M = model(); setTabs(TABS, cur);
  $('#view').innerHTML = ({ resumen: () => vResumen(M), llaves: () => vLlaves(M), clasif: vClasif, partidos: () => vPartidos(M), bases: vBases })[cur](); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render); render(); theme();
