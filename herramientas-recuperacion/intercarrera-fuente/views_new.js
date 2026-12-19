const TABS = [['inicio', 'Inicio'], ['BM', 'Balonmano'], ['BB', 'Básquetbol'], ['FS', 'Futsal'], ['VB', 'Vóleibol'], ['calendario', 'Calendario'], ['difusion', 'Difusión']];
const ALIAS = { resumen: 'inicio', tablas: 'inicio', cruces: 'inicio', individuales: 'calendario', flyers: 'difusion', actualizar: 'difusion' };
const col = () => '#e5b94a';
const sp0 = id => sportOf(DB, id);
const hh = m => m.h || 'Por definir';
const TODAY = Q.get('hoy') || new Date().toISOString().slice(0, 10);
const BOLT = '<svg class="bolt" viewBox="0 0 24 32" aria-hidden="true"><path d="M14 0 2 18h8l-2 14L22 12h-8z" fill="currentColor"/></svg>';
const BOLTBIG = '<svg class="bigbolt" viewBox="0 0 24 32" aria-hidden="true"><path d="M14 0 2 18h8l-2 14L22 12h-8z" fill="none" stroke="currentColor" stroke-width=".5"/></svg>';
const pname = m => PHASE_NAME[phaseKind(m.fa)] || m.fa;
const grp = m => { const g = String(m.g || ''); if (phaseKind(m.fa) === 'final' || !g) return ''; if (/^G(I|II)$/.test(g)) return ' · Oro ' + g.slice(1); if (/^G?[A-D]$/.test(g)) return ' · Grupo ' + g.replace(/^G/, ''); return ''; };
const scoreOf = m => { const i = info(m); return i.played ? `${i.a.g}${i.pen ? ' (' + i.a.p + ')' : ''} – ${i.b.g}${i.pen ? ' (' + i.b.p + ')' : ''}` : ''; };
const pending = sp => sp.matches.filter(m => !info(m).played && !info(m).bye);
/* estado de cada partido según la programación */
function mStatus(m, sp) {
  const i = info(m); if (i.bye) return { k: 'bye', t: 'Pasa directo' };
  if (i.played) return { k: 'jug', t: 'Jugado' };
  if (!cleanTeam(m.a) || !cleanTeam(m.b)) return { k: 'pend', t: 'Por confirmar', why: 'rival por definir' };
  if (!m.h) return { k: 'pend', t: 'Por confirmar', why: 'hora por definir' };
  const ord = PHASE_ORDER.indexOf(phaseKind(m.fa));
  if (sp && sp.matches.some(x => PHASE_ORDER.indexOf(phaseKind(x.fa)) < ord && !info(x).played && !info(x).bye)) return { k: 'pend', t: 'Por confirmar', why: 'depende de resultados anteriores' };
  if (m.f < TODAY) return { k: 'sin', t: 'Sin resultado', why: 'la fecha ya pasó y falta cargar el marcador' };
  return { k: 'ok', t: 'Confirmado' };
}
const stPill = (m, sp) => { const s = mStatus(m, sp); return s.k === 'bye' || s.k === 'jug' ? '' : `<span class="pill s-${s.k}" ${s.why ? `title="${esc(s.why)}"` : ''}>${s.t}</span>${s.why ? `<div class="why">${esc(s.why)}</div>` : ''}`; };
function resBadge(m) { const i = info(m); if (!i.played || !(isELI(m.a) || isELI(m.b))) return ''; const v = eliView(m); return `<span class="pill r${v.res}">${{ G: 'Victoria', P: 'Derrota', E: 'Empate' }[v.res]}</span>`; }
function teamHtml(n, played) { const t = cleanTeam(n), s = seedOf(n); return `<span class="${isELI(n) ? 'eli' : ''}">${esc(t || '—')}</span>${s && !played ? ` <small class="mut">(${esc(s)})</small>` : ''}`; }

/* fila de partido (calendario y deportes) */
function matchRow(m, sid) {
  const sp = sp0(sid), i = info(m), eli = isELI(m.a) || isELI(m.b), d = pd(m.f);
  const rs = i.bye ? '<span class="pill">Pasa directo</span>' : i.played ? `<div class="sc2">${scoreOf(m)}</div>${resBadge(m)}` : stPill(m, sp);
  return `<div class="card m ${eli ? 'meli' : ''}"><div class="t">${m.h || '—'}<small>${DIAS[d.getUTCDay()].toUpperCase()} ${d.getUTCDate()} ${MESES[d.getUTCMonth()].toUpperCase()}</small></div>
  <div><div class="sp">${SPORT[sid].name} · ${esc(pname(m))}${esc(grp(m))}</div><div class="vs">${teamHtml(m.a, i.played)} <b>vs</b> ${teamHtml(m.b, i.played)}</div><div class="where">${esc(m.r)}</div></div><div class="rs">${rs}</div></div>`;
}

/* crónicas de ELI */
function cronicas() {
  const out = [];
  DB.sports.forEach(sp => { if (!TEAM_SPORTS.includes(sp.id)) return; const ms = eliMatches(sp); ms.forEach((m, ix) => { const v = eliView(m); if (!v.played) return; out.push({ m, sp, v, last: !ms.slice(ix + 1).some(x => !info(x).bye) }); }); });
  return out.sort((a, b) => cmpM(b.m, a.m));
}
function cronText(c) {
  const { m, sp, v } = c, k = phaseKind(m.fa), nm = SPORT[sp.id].name, pen = v.pen ? ` (${v.meP}–${v.otP} en penales)` : '';
  const head = v.res === 'G' ? (v.pen ? `ELI avanza en penales ante ${v.rival}` : `ELI le ganó a ${v.rival}`) : v.res === 'P' ? (v.pen ? `ELI cae en penales ante ${v.rival}` : `ELI cayó ante ${v.rival}`) : `ELI empató con ${v.rival}`;
  let body = `${nm} · ${pname(m)}${grp(m)}. Terminó ${v.me}–${v.ot}${pen}.`;
  if (k === 'grupos' || k === 'oro') {
    const st = standings(sp, k)[m.g], r = st && st.find(x => isELI(x.team)), done = sp.matches.filter(x => phaseKind(x.fa) === k && x.g === m.g).every(x => info(x).played);
    if (r) body += done ? ` Cerró el grupo en el ${r.pos}° lugar con ${r.pts} pts.` : ` Suma ${r.pts} pts en el grupo.`;
  } else if (v.res === 'G' && !c.last) body += ' Sigue en carrera.';
  if (c.last && k !== 'final' && (v.res !== 'G' || k === 'grupos' || k === 'oro')) body += ' Fue su último partido en el torneo.';
  return { head, body };
}
function cronCard(c) { const t = cronText(c), d = pd(c.m.f); return `<div class="card cro r${c.v.res}"><div class="cd"><b>${d.getUTCDate()}</b><span>${MESES[d.getUTCMonth()].toUpperCase()}</span></div><div><div class="ch">${esc(t.head)}</div><p>${esc(t.body)}</p></div><div class="cs">${c.v.me}–${c.v.ot}</div></div>`; }

/* tablas */
function mini(sp, kind, g, rows) {
  const U = sp.id === 'VB' ? 'DS' : sp.id === 'BB' ? 'DP' : 'DG', nm = kind === 'oro' ? 'Grupos Oro · ' + g.replace(/^G/, '') : 'Grupo ' + String(g).replace(/^G(?=[A-D]$)/, '');
  return `<div class="card mini"><h4>${esc(nm)}</h4><table class="tbl"><thead><tr><th>#</th><th>Equipo</th><th>PJ</th><th>${U}</th><th>PTS</th></tr></thead><tbody>${rows.map(r => `<tr class="${isELI(r.team) ? 'eli' : ''}"><td>${r.pos}</td><td>${esc(r.team)}</td><td>${r.pj}</td><td>${r.dg > 0 ? '+' : ''}${r.dg}</td><td>${r.pts}</td></tr>`).join('')}</tbody></table></div>`;
}
function groupTable(sp, kind, g, rows) {
  const U = sp.id === 'VB' ? ['SF', 'SC', 'DS'] : sp.id === 'BB' ? ['PF', 'PC', 'DP'] : ['GF', 'GC', 'DG'];
  const nxt = PHASE_ORDER.slice(PHASE_ORDER.indexOf(kind) + 1), adv = n => sp.matches.some(m => nxt.includes(phaseKind(m.fa)) && (cleanTeam(m.a) === n || cleanTeam(m.b) === n));
  const cols = sp.id === 'VB' || sp.id === 'BB' ? 'PJ PG PP' : 'PJ PG PE PP';
  return `<div class="card"><h4 class="gh">${kind === 'oro' ? 'Grupos Oro · ' + esc(g.replace(/^G/, '')) : 'Grupo ' + esc(String(g).replace(/^G(?=[A-D]$)/, ''))}</h4><div style="overflow-x:auto"><table class="tbl"><thead><tr><th>#</th><th>Equipo</th>${cols.split(' ').map(c => `<th>${c}</th>`).join('')}<th>${U[0]}</th><th>${U[1]}</th><th>${U[2]}</th><th>PTS</th></tr></thead><tbody>${rows.map(r => `<tr class="${isELI(r.team) ? 'eli' : ''} ${adv(r.team) ? 'q' : ''}"><td>${r.pos}</td><td>${esc(r.team)}</td><td>${r.pj}</td><td>${r.pg}</td>${cols.includes('PE') ? `<td>${r.pe}</td>` : ''}<td>${r.pp}</td><td>${r.gf}</td><td>${r.gc}</td><td>${r.dg > 0 ? '+' : ''}${r.dg}</td><td>${r.pts}</td></tr>`).join('')}</tbody></table></div></div>`;
}
const groupsOf = (sp, fn) => ['grupos', 'oro'].map(k => { const st = standings(sp, k), gs = Object.keys(st).sort(); return gs.length ? { k, html: gs.map(g => fn(sp, k, g, st[g])).join('') } : null; }).filter(Boolean);

/* ---------- inicio ---------- */
function vInicio() {
  const r = eliRecord(DB);
  const eliNext = [];
  DB.sports.forEach(sp => { if (TEAM_SPORTS.includes(sp.id)) eliMatches(sp).forEach(m => { if (!info(m).played && !info(m).bye) eliNext.push({ m, id: sp.id }); }); });
  eliNext.sort((a, b) => cmpM(a.m, b.m));
  let prox;
  if (eliNext.length) prox = eliNext.slice(0, 6).map(x => matchRow(x.m, x.id)).join('');
  else {
    const rest = []; DB.sports.forEach(sp => { if (TEAM_SPORTS.includes(sp.id)) pending(sp).forEach(m => rest.push({ m, id: sp.id })); }); rest.sort((a, b) => cmpM(a.m, b.m));
    prox = `<div class="note" style="margin-bottom:10px">ELI ya no tiene partidos por jugar en el Intercarreras. Esto es lo que queda del torneo:</div>${rest.length ? rest.slice(0, 6).map(x => matchRow(x.m, x.id)).join('') : '<div class="card mut">No quedan partidos pendientes.</div>'}`;
  }
  const cr = cronicas(), crH = cr.length ? cr.slice(0, 6).map(cronCard).join('') : '<div class="card mut">Aquí aparecerán las crónicas a medida que ELI juegue.</div>';
  const grupos = TEAM_SPORTS.map(id => { const sp = sp0(id); if (!sp) return ''; const gs = groupsOro(sp); return `<div class="sph"><h3>${BOLT}${SPORT[id].name}</h3><button class="lnk" data-t="${id}">Ver detalle →</button></div>${gs}`; }).join('');
  return `<section class="hero"><div><div class="kick">Intercarreras USM 2026</div><h2>ELI en la <em>cancha</em></h2><p>Próximos partidos, crónicas y tablas de todos los deportes colectivos.</p>
  <div class="rec"><div><b>${r.pj}</b><span>Jugados</span></div><div><b>${r.g}</b><span>Ganados</span></div><div><b>${r.e}</b><span>Empates</span></div><div><b>${r.p}</b><span>Perdidos</span></div></div></div>
  <img class="mascota" src="mascota.png" alt="" onerror="this.outerHTML=BOLTBIG"></section>
  <h3>${BOLT}Próximos partidos de ELI</h3>${prox}
  <h3>${BOLT}Crónicas de ELI</h3>${crH}
  <h3>${BOLT}Todos los grupos</h3>${grupos}
  <p class="mut sm" style="margin-top:14px">Los datos salen del Excel de programación; si cambian, el sitio se actualiza solo. Atletismo y natación están en la pestaña Calendario.</p>`;
}
function groupsOro(sp) { return groupsOf(sp, mini).map(b => `<div class="phl">${b.k === 'oro' ? 'Segunda fase · Grupos Oro' : 'Fase de grupos'}</div><div class="grid g3 stk">${b.html}</div>`).join(''); }

/* ---------- detalle por deporte ---------- */
function nextRound(sp) {
  const D = SPORT[sp.id], ph = PHASE_ORDER.filter(k => sp.matches.some(m => phaseKind(m.fa) === k)), pend = pending(sp).sort(cmpM);
  const cur = ph.find(k => pend.some(m => phaseKind(m.fa) === k)), fin = finalOf(sp), fi = fin && info(fin), eli = eliStatus(sp), P = [];
  P.push(`<b>Formato:</b> ${ph.map(k => PHASE_NAME[k]).join(' → ')}.`);
  if (fi && fi.played) P.push(`<b>El torneo terminó.</b> Campeón de ${D.name}: ${esc(cleanTeam(fi.win === 'a' ? fin.a : fin.b))}.`);
  else if (cur) { const l = pend.filter(m => phaseKind(m.fa) === cur), nx = ph[ph.indexOf(cur) + 1];
    P.push(`<b>Lo que falta:</b> ${PHASE_NAME[cur]} (${l.length} partido${l.length > 1 ? 's' : ''})${nx ? `, y después ${PHASE_NAME[nx]}` : ''}. ${l.slice(0, 4).map(m => `${esc(cleanTeam(m.a))} vs ${esc(cleanTeam(m.b))} (${fmtD(m.f)}${m.h ? ' ' + m.h : ''})`).join(' · ')}`); }
  P.push(eli.tone === 'out' ? `<b>ELI:</b> ya no sigue en competencia (${esc(eli.text.toLowerCase())}).` : eli.next ? `<b>ELI:</b> sigue en carrera. Próximo partido: ${esc(pname(eli.next))} vs ${esc(cleanTeam(isELI(eli.next.a) ? eli.next.b : eli.next.a))}, ${fmtD(eli.next.f)}${eli.next.h ? ' ' + eli.next.h : ''}.` : `<b>ELI:</b> ${esc(eli.text)}.`);
  return P.map(p => `<p>${p}</p>`).join('');
}
function bm(m) {
  const i = info(m), side = (n, s, w) => `<div class="tm ${w ? 'w' : ''} ${isELI(n) ? 'eli' : ''}"><span>${esc(cleanTeam(n) || '—')}${seedOf(n) ? `<small>${esc(seedOf(n))}</small>` : ''}</span><b>${s === null ? '' : s}</b></div>`;
  const sa = i.played ? i.a.g + (i.pen ? ` (${i.a.p})` : '') : null, sb = i.played ? i.b.g + (i.pen ? ` (${i.b.p})` : '') : null;
  return `<div class="card bm">${side(m.a, sa, i.win === 'a')}${i.bye ? '<div class="tm"><span class="mut">Pasa directo</span></div>' : side(m.b, sb, i.win === 'b')}<div class="mt">${fmtD(m.f)} · ${m.h || 'por definir'} · ${esc(m.r)}</div></div>`;
}
function vSport(id) {
  const sp = sp0(id); if (!sp) return '<p class="mut">Sin datos de este deporte.</p>'; const D = SPORT[id], eli = eliStatus(sp), ms = eliMatches(sp);
  const played = ms.filter(m => info(m).played), up = pending(sp).sort(cmpM), upE = up.filter(m => isELI(m.a) || isELI(m.b)), upO = up.filter(m => !(isELI(m.a) || isELI(m.b)));
  const knock = ['octavos', 'cuartos', 'semi', 'final'].filter(k => sp.matches.some(m => phaseKind(m.fa) === k)), oro = sp.matches.some(m => phaseKind(m.fa) === 'oro');
  const cols = [...(oro ? ['oro'] : []), ...knock].map(k => { const l = sp.matches.filter(m => phaseKind(m.fa) === k).sort(cmpM); return `<div class="bcol"><h4>${PHASE_NAME[k]}</h4>${l.map(bm).join('')}</div>`; }).join('');
  const all = sp.matches.filter(m => info(m).played).sort((a, b) => cmpM(b, a));
  return `<section class="hero sm"><div><div class="kick">Deportes colectivos · ${D.name}</div><h2>${D.name} <em>${esc(eli.text)}</em></h2></div></section>
  <h3>${BOLT}Grupos</h3>${groupsOf(sp, groupTable).map(b => `<div class="phl">${b.k === 'oro' ? 'Segunda fase · Grupos Oro' : 'Fase de grupos'}</div><div class="grid g2 stk">${b.html}</div>`).join('')}
  <p class="mut sm" style="margin-top:6px">La fila dorada es ELI. El borde marcado a la izquierda indica a quiénes avanzaron de fase.</p>
  <h3>${BOLT}¿Cómo sigue?</h3><div class="card txt">${nextRound(sp)}</div>
  <h3>${BOLT}Partidos de ELI jugados</h3>${played.length ? played.slice().reverse().map(m => matchRow(m, id)).join('') : '<div class="card mut">ELI aún no juega en este deporte.</div>'}
  <h3>${BOLT}Lo que viene</h3>${upE.length ? '<div class="phl">ELI</div>' + upE.map(m => matchRow(m, id)).join('') : ''}${upO.length ? '<div class="phl">Resto del torneo</div>' + upO.map(m => matchRow(m, id)).join('') : ''}${up.length ? '' : '<div class="card mut">No quedan partidos por jugar en este deporte.</div>'}
  <p class="mut sm">Confirmado: rivales, día y hora definidos en la programación. Por confirmar: depende de resultados anteriores o falta un dato. Sin resultado: la fecha ya pasó y falta cargar el marcador.</p>
  <details class="card dt"><summary>Llaves y eliminatorias</summary><div class="bracket">${cols}</div></details>
  <details class="card dt"><summary>Todos los resultados de ${D.name} (${all.length})</summary>${all.map(m => matchRow(m, id)).join('')}</details>
  <details class="card dt"><summary>Reglas de ${D.name}</summary><ul class="rules">${D.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul><p class="mut sm" style="margin-top:8px">Puntos: victoria ${D.win}${D.draw ? ', empate ' + D.draw : ''}, derrota 0. Desempate (sistema olímpico): primero el resultado entre los empatados.</p></details>`;
}

/* ---------- calendario ---------- */
function vCalendario() {
  const ws = weeksOf(DB, S.only); if (!ws.length) return '<p class="mut">No hay partidos para mostrar.</p>';
  if (!S.week || !ws.includes(S.week)) { const nx = ws.find(w => addDays(w, 6) >= TODAY); S.week = nx || ws[ws.length - 1]; }
  const k = ws.indexOf(S.week), wk = S.week, end = addDays(wk, 6), items = [];
  DB.sports.forEach(sp => { if (S.sport !== 'ALL' && S.sport !== sp.id) return; sp.matches.forEach(m => { if (m.f >= wk && m.f <= end && (!S.only || isELI(m.a) || isELI(m.b))) items.push({ m, id: sp.id }); }); });
  items.sort((x, y) => cmpM(x.m, y.m));
  const ind = []; if (!S.only) (DB.ind || []).forEach(s => { if (S.sport !== 'ALL' && S.sport !== s.id) return; const ev = s.events.filter(e => e.f >= wk && e.f <= end); if (ev.length) ind.push({ s, ev }); });
  const days = {}; items.forEach(x => (days[x.m.f] = days[x.m.f] || []).push(x));
  const body = Object.keys(days).sort().map(d => `<div class="day">${fmtDL(d)}</div>${days[d].map(x => matchRow(x.m, x.id)).join('')}`).join('') || '<div class="card mut">Sin partidos esta semana con este filtro.</div>';
  const indH = ind.map(({ s, ev }) => { const pr = ev.filter(e => e.c && !/premia|calent/i.test(e.p)); return `<div class="day">${SPORT[s.id].name} · ${fmtDL(ev[0].f)}</div><div class="card"><div class="sm mut">${esc(ev[0].r)} · ${ev[0].h} a ${ev[ev.length - 1].h} hrs</div><details class="dt2"><summary>${pr.length} pruebas</summary><div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Hora</th><th>Prueba</th><th>Categoría</th></tr></thead><tbody>${ev.map(e => `<tr><td>${e.h}</td><td>${esc(e.p)}</td><td>${esc(e.c)}</td></tr>`).join('')}</tbody></table></div></details></div>`; }).join('');
  return `<h2>Calendario</h2>
  <div class="bar"><button class="chip ${!S.only ? 'on' : ''}" data-only="0">Todos los partidos</button><button class="chip ${S.only ? 'on' : ''}" data-only="1">Solo ELI</button></div>
  <div class="bar"><button class="chip ${S.sport === 'ALL' ? 'on' : ''}" data-sp="ALL">Todos</button>${Object.keys(SPORT).map(id => `<button class="chip ${S.sport === id ? 'on' : ''}" data-sp="${id}">${SPORT[id].name}</button>`).join('')}</div>
  <div class="card wk" style="margin-bottom:6px"><button class="arrow" data-w="-1" ${k <= 0 ? 'disabled' : ''}>‹</button><b>${weekLabel(wk)}</b><button class="arrow" data-w="1" ${k >= ws.length - 1 ? 'disabled' : ''}>›</button></div>
  ${body}${indH}`;
}

