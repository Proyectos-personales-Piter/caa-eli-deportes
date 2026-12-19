const TEAMS = D.equipos, P = D.partidos, byN = Object.fromEntries(TEAMS.map(t => [t.n, t]));
const rr = P.filter(p => p.f === 'rr');
function table() {
  const T = Object.fromEntries(TEAMS.map(t => [t.n, { n: t.n, l: t.l, pj: 0, pg: 0, pp: 0, pf: 0, pc: 0, h: {} }]));
  rr.forEach(p => { const A = T[p.a], B = T[p.b]; A.pj++; B.pj++; A.pf += p.pa; A.pc += p.pb; B.pf += p.pb; B.pc += p.pa; if (p.pa > p.pb) { A.pg++; B.pp++; A.h[p.b] = 1; B.h[p.a] = 0; } else { B.pg++; A.pp++; B.h[p.a] = 1; A.h[p.b] = 0; } });
  const L = Object.values(T); L.forEach(t => { t.dif = t.pf - t.pc; t.prom = t.pj ? t.pf / t.pj : 0; });
  /* FIBA 3x3 art. 14: victorias; resultado entre empatados; promedio de puntos anotados */
  L.sort((x, y) => { if (y.pg !== x.pg) return y.pg - x.pg; const tied = L.filter(z => z.pg === x.pg); if (tied.length === 2) { const hx = x.h[y.n]; if (hx != null) return hx === 1 ? -1 : 1; } return y.prom - x.prom; });
  L.forEach((t, i) => t.pos = i + 1); return L;
}
const TB = table(), res = k => P.find(p => p.f === k), FIN = res('fin'), TER = res('ter');
const wn = p => p.pa > p.pb ? p.a : p.b, ls = p => p.pa > p.pb ? p.b : p.a;
const final = FIN ? { c: wn(FIN), s: ls(FIN), t: wn(TER), q: ls(TER) } : null;
const crest = (n, c = '') => `<span class="crest ${c}" style="--h:${hue(n) }">${esc(ini(n))}</span>`;
const place = n => !final ? '' : n === final.c ? 'Campeón' : n === final.s ? 'Subcampeón' : n === final.t ? '3.er lugar' : n === final.q ? '4.º lugar' : '5.º lugar';
const TABS = [['resumen', 'Resumen'], ['pos', 'Posiciones'], ['partidos', 'Partidos'], ['equipos', 'Equipos'], ['bases', 'Bases']];
const formOf = n => P.filter(p => (p.a === n || p.b === n)).map(p => (wn(p) === n) ? 'G' : 'P');
function vResumen() {
  const hero = `<section class="hero sm"><div><div class="kick">Deportes colectivos · Básquetbol</div><h2>Corto Circuito <em>3x3</em></h2><p class="hsub">5 equipos · 12 partidos · ${fdl(D.fecha)}</p></div>${mascot('BB')}</section>`;
  const tot = P.reduce((s, p) => s + p.pa + p.pb, 0), big = P.slice().sort((a, b) => Math.abs(b.pa - b.pb) - Math.abs(a.pa - a.pb))[0], most = P.slice().sort((a, b) => (b.pa + b.pb) - (a.pa + a.pb))[0];
  const st = `<div class="stats"><div class="card stat"><b>${P.length}</b><span>Partidos</span></div><div class="card stat"><b>${tot}</b><span>Puntos anotados</span></div><div class="card stat"><b>${Math.abs(big.pa - big.pb)}</b><span>Mayor diferencia</span></div><div class="card stat"><b>${most.pa + most.pb}</b><span>Partido con más puntos</span></div></div>`;
  const pd = (n, cls, ttl) => `<div class="st ${cls}">${crest(n)}<div class="pl">${ttl}</div><div class="nm">${esc(n)}</div><small>${place(n)}</small></div>`;
  const pod = final ? `<h3>Podio</h3><div class="pod">${pd(final.s, 'p2', 2)}${pd(final.c, 'p1', 1)}${pd(final.t, 'p3', 3)}</div><p class="mut sm" style="text-align:center">4.º lugar: ${esc(final.q)} · 5.º lugar: ${esc(TB[4].n)}</p>` : '';
  const fin = FIN ? `<h3>Final</h3>${mcard(FIN)}<h3>Tercer lugar</h3>${mcard(TER)}` : '';
  const top = `<h3>Mejor ataque y defensa</h3><div class="grid g2"><div class="card"><div class="mut sm">Más puntos anotados (todos contra todos)</div><div class="big">${esc(TB.slice().sort((a, b) => b.pf - a.pf)[0].n)} · ${TB.slice().sort((a, b) => b.pf - a.pf)[0].pf}</div></div><div class="card"><div class="mut sm">Menos puntos recibidos</div><div class="big">${esc(TB.slice().sort((a, b) => a.pc - b.pc)[0].n)} · ${TB.slice().sort((a, b) => a.pc - b.pc)[0].pc}</div></div></div>`;
  return hero + st + pod + fin + top;
}
function mcard(p) {
  const w = wn(p), cls = p.f === 'fin' ? 'fin' : p.f === 'ter' ? 'ter' : '', tag = p.f === 'fin' ? 'Gran final' : p.f === 'ter' ? 'Tercer lugar' : '';
  return `<div class="mc ${cls}">${tag ? `<div class="mtag">${tag}</div>` : ''}<div class="t">${p.h}<small>PARTIDO ${p.n}</small></div><div class="tm">${crest(p.a, 'sm')}<span>${esc(p.a)}</span></div><div class="xs"><b class="${w === p.a ? 'w' : ''}">${p.pa}</b><i>–</i><b class="${w === p.b ? 'w' : ''}">${p.pb}</b></div><div class="tm b"><span>${esc(p.b)}</span>${crest(p.b, 'sm')}</div></div>`;
}
function vPos() {
  const rows = TB.map(t => `<tr class="${t.pos <= 2 ? 'q' : ''}"><td>${t.pos}</td><td><div style="display:flex;gap:10px;align-items:center">${crest(t.n, 'sm')}${esc(t.n)}</div></td><td>${t.pj}</td><td>${t.pg}</td><td>${t.pp}</td><td>${t.pf}</td><td>${t.pc}</td><td>${t.dif > 0 ? '+' : ''}${t.dif}</td><td>${t.prom.toFixed(2).replace('.', ',')}</td><td style="text-align:left;font:600 14px Oswald;letter-spacing:.8px;color:var(--mut);text-transform:uppercase">${place(t.n) || (t.pos <= 2 ? 'A la final' : t.pos <= 4 ? 'Por el 3.er lugar' : '')}</td></tr>`).join('');
  return `<h2>Tabla de <em>posiciones</em></h2><div class="card" style="overflow-x:auto"><table class="tbl"><thead><tr><th>Lugar</th><th>Equipo</th><th>PJ</th><th>PG</th><th>PP</th><th>PF</th><th>PC</th><th>Dif.</th><th>Prom. PF</th><th>Resultado</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="mut sm" style="margin-top:8px">Todos contra todos: cada equipo jugó 4 partidos. Los puntos del partido por el 3.er lugar y de la final no suman en la tabla. Orden: 1) más victorias, 2) resultado entre empatados, 3) mayor promedio de puntos anotados, 4) sorteo.</p>`;
}
function vPartidos() {
  const g = (t, f) => `<h3>${t}</h3><div class="mlist">${P.filter(f).map(mcard).join('')}</div>`;
  return `<h2>Todos los <em>partidos</em></h2><p class="mut sm" style="margin-top:-6px">${fdl(D.fecha)} · desde las ${D.inicio} h · turnos de ${D.turno} minutos · 1 aro, 1 árbitro.</p>` + g('Todos contra todos', p => p.f === 'rr') + g('Fase final', p => p.f !== 'rr');
}
function vEquipos() {
  return `<h2>Los <em>equipos</em></h2><div class="grid g2">${TEAMS.map(t => { const r = TB.find(x => x.n === t.n); return `<div class="card tcard">${crest(t.n)}<div><h4>${esc(t.n)}</h4><div class="ch"><span class="pill">${r.pg}G · ${r.pp}P</span>${place(t.n) ? `<span class="pill ${place(t.n) === 'Campeón' ? 'gold' : place(t.n) === 'Subcampeón' ? 'silver' : place(t.n) === '3.er lugar' ? 'bz' : ''}">${place(t.n)}</span>` : ''}<span class="form">${formOf(t.n).map(x => `<i class="${x}">${x}</i>`).join('')}</span></div></div>
  <ul style="grid-column:1/-1">${t.tit.map(n => `<li>${av(n, 'sm')}${esc(n)}${n === t.cap ? '<em class="c">Capitán</em>' : ''}</li>`).join('')}${t.res.map(n => `<li>${av(n, 'sm')}${esc(n)}<em class="${n === t.cap ? 'c' : ''}">${n === t.cap ? 'Capitán · ' : ''}Reserva</em></li>`).join('')}</ul></div>`; }).join('')}</div>
  <p class="mut sm" style="margin-top:10px">${esc(D.retirado)} estaba inscrito, pero se retiró antes del torneo y no jugó. Los escudos son provisorios (iniciales del equipo) hasta recibir los logos.</p>`;
}
function vBases() {
  return `<h2>Bases e <em>instrucciones</em></h2>
  <h3>Formato del torneo</h3><div class="card txt"><ul class="rules"><li>Torneo <b>Corto Circuito 3x3</b> del CAA ELI: 5 equipos, 1 aro y 1 árbitro</li><li>Todos contra todos: cada equipo juega 4 partidos (10 en total), ordenados para que ningún equipo juegue dos seguidos</li><li>Después se juega el partido por el 3.er lugar (3.º vs 4.º de la tabla) y la final (1.º vs 2.º)</li><li>Los resultados del 3.er lugar y de la final no suman en la tabla</li><li>Se juega en un solo día, a modo de evento: ${fdl(D.fecha)}, desde las ${D.inicio} h, con turnos de ${D.turno} minutos</li></ul></div>
  <h3>Reloj de lanzamiento</h3><div class="card txt"><p>Cada equipo tiene <b>12 segundos</b> para lanzar el balón al aro, pero el balón <b>tiene que tocar el aro</b>, y cuando lo toca el reloj se reinicia.</p>
  <ul class="rules"><li>Si el lanzamiento no toca el aro, el tiempo sigue contando para el equipo que lanzó</li><li>Si el balón se recupera y a ese equipo ya no le queda tiempo, saca el otro equipo</li></ul></div>
  <h3>Desempate en la tabla</h3><div class="card txt"><p>Reglamento oficial FIBA 3x3 (art. 14), en este orden:</p><ol class="rules" style="margin-left:22px"><li>Mayor número de victorias</li><li>Resultado del partido entre los equipos empatados (solo victoria o derrota)</li><li>Mayor promedio de puntos anotados (sin contar partidos ganados por W.O.)</li><li>Sorteo</li></ol></div>
  <h3>W.O.</h3><div class="card txt"><p>Si un equipo no se presenta, se anota 1-0 a favor del equipo presente. Cuenta como victoria, pero esos puntos no se suman para el desempate.</p></div>
  <h3>Equipos y sorteo</h3><div class="card txt"><p>Cada equipo recibió una letra (A a E) por sorteo y con ella se armó el fixture: ${TEAMS.map(t => `<b>${t.l}</b> ${esc(t.n)}`).join(' · ')}.</p></div>`;
}
function render() {
  const t = (location.hash || '#resumen').slice(1), cur = TABS.some(x => x[0] === t) ? t : 'resumen'; setTabs(TABS, cur);
  $('#view').innerHTML = ({ resumen: vResumen, pos: vPos, partidos: vPartidos, equipos: vEquipos, bases: vBases })[cur](); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render); render(); theme();
