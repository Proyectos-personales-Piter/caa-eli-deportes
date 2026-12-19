/* ===== interfaz ===== */
const API_URL = 'https://script.google.com/macros/s/AKfycby6YFwiKxKzKcZyJ6P9BTDMnb5SfT661IkRazd_t1EWTW96vAzBY1HI8iRi3r1X-09X9g/exec';
const ENV = /dioses-pruebas/.test(location.pathname) ? 'test' : 'prod';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } };
const api = async b => { try { const r = await fetch(API_URL, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ token: lsGet('tok'), env: ENV }, b)) }); return await r.json(); } catch (e) { return { ok: false, error: 'red' }; } };
const CK = 'inter_db_' + ENV;
let DB = DEFAULT, ME = { rol: null, email: null };
try { const c = JSON.parse(lsGet(CK) || 'null'); if (c && c.v > DB.v) DB = c; } catch (e) { }
const Q = new URLSearchParams(location.search);
const ALIAS_ = { resumen: 'inicio', tablas: 'inicio', cruces: 'inicio', individuales: 'calendario', flyers: 'difusion', actualizar: 'difusion' };
const S = { tab: ((location.hash || '#inicio').slice(1)), only: false, sport: 'ALL', week: null, tsport: 'BM', fl: { tipo: 'partidos', week: null, day: null, fase: 'grupos', aviso: '', cierre: '¡VAMOS ELI!' }, draft: null, msg: '' };
S.tab = ALIAS_[S.tab] || S.tab;
if (Q.get('wk')) { S.week = Q.get('wk'); S.fl.week = Q.get('wk'); } if (Q.get('tipo')) S.fl.tipo = Q.get('tipo'); if (Q.get('fase')) S.fl.fase = Q.get('fase'); if (Q.get('day')) S.fl.day = Q.get('day'); if (Q.get('sp')) S.tsport = Q.get('sp'); if (Q.get('aviso')) S.fl.aviso = Q.get('aviso'); if (Q.get('big')) document.documentElement.classList.add('big');
const LK = 'inter_ly_' + ENV;
let LY = { v: 0, tabs: {} }; try { const c = JSON.parse(lsGet(LK) || 'null'); if (c && c.tabs) LY = c; } catch (e) { }
S.edit = false; S.ly = null;
const isOwner = () => ME.rol === 'owner';
const canOrg = () => ME.rol === 'owner' || ME.rol === 'org';
const lyCfg = tab => ((S.edit && S.ly ? S.ly : LY).tabs || {})[tab] || {};
function compose(tab, blocks) { /* blocks: [id, html, anchoPorDefecto 1|2] */
  const cfg = lyCfg(tab), ids = blocks.map(b => b[0]), o0 = (cfg.order || []), ord = [...o0.filter(i => ids.includes(i)), ...ids.filter(i => !o0.includes(i))];
  const by = Object.fromEntries(blocks.map(b => [b[0], b])), hide = cfg.hide || [];
  return `<div class="blks ${S.edit ? 'editing' : ''}">${ord.map(id => { const b = by[id], w = (cfg.w && cfg.w[id]) || b[2] || 1, hid = hide.includes(id); if (hid && !S.edit) return '';
    return `<div class="blk w${w} ${hid ? 'hid' : ''}" data-b="${id}" ${S.edit ? 'draggable="true"' : ''}>${S.edit ? `<div class="btb"><span class="grab" title="Arrastra para mover">⠿ Mover</span><button data-mv="-1" title="Subir">▲</button><button data-mv="1" title="Bajar">▼</button><button data-wd>${w === 2 ? 'Ancho completo' : 'Media columna'}</button><button data-hd>${hid ? 'Mostrar' : 'Ocultar'}</button></div>` : ''}${b[1]}</div>`; }).join('')}</div>`;
}
const toast = t => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3800); };
const TABS = [['inicio', 'Inicio'], ['BM', 'Balonmano'], ['BB', 'Básquetbol'], ['FS', 'Futsal'], ['VB', 'Vóleibol'], ['AT', 'Atletismo'], ['NA', 'Natación'], ['AJ', 'Ajedrez'], ['calendario', 'Calendario'], ['difusion', 'Difusión']];
const ALIAS = { resumen: 'inicio', tablas: 'inicio', cruces: 'inicio', individuales: 'calendario', flyers: 'difusion', actualizar: 'difusion' };
const col = () => '#e5b94a';
const sp0 = id => sportOf(DB, id);
const hh = m => m.h || 'Por definir';
const TODAY = Q.get('hoy') || new Date().toISOString().slice(0, 10);
const BOLT = '<svg class="bolt" viewBox="0 0 24 32" aria-hidden="true"><path d="M14 0 2 18h8l-2 14L22 12h-8z" fill="currentColor"/></svg>';
const BOLTBIG = '<svg class="bigbolt" viewBox="0 0 24 32" aria-hidden="true"><path d="M14 0 2 18h8l-2 14L22 12h-8z" fill="none" stroke="currentColor" stroke-width=".5"/></svg>';
const pname = m => PHASE_NAME[phaseKind(m.fa)] || m.fa;
const grp = m => { const g = String(m.g || ''); if (phaseKind(m.fa) === 'final' || !g) return ''; if (/^G(I|II)$/.test(g)) return ' · Grupo ' + g.slice(1); if (/^G?[A-D]$/.test(g)) return ' · Grupo ' + g.replace(/^G/, ''); return ''; };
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
  const eliNext = [];
  DB.sports.forEach(sp => { if (TEAM_SPORTS.includes(sp.id)) eliMatches(sp).forEach(m => { if (!info(m).played && !info(m).bye) eliNext.push({ m, id: sp.id }); }); });
  eliNext.sort((a, b) => cmpM(a.m, b.m));
  let list = eliNext, ttl = 'Partidos de ELI', sub = 'Lo que viene según la programación';
  if (!eliNext.length) { list = []; DB.sports.forEach(sp => { if (TEAM_SPORTS.includes(sp.id)) pending(sp).forEach(m => list.push({ m, id: sp.id })); }); list.sort((a, b) => cmpM(a.m, b.m)); ttl = 'Próximos encuentros'; sub = ''; }
  const pm = x => { const m = x.m, d = pd(m.f), st = mStatus(m, sp0(x.id)); return `<div class="pm"><div class="pd"><b>${m.h || '—'}</b><span>${DIAS[d.getUTCDay()].toUpperCase()} ${d.getUTCDate()} ${MESES[d.getUTCMonth()].toUpperCase()}</span></div><div class="pi"><small>${SPORT[x.id].name} · ${esc(pname(m))}${esc(grp(m))}</small><div class="pv">${teamHtml(m.a)} <b>vs</b> ${teamHtml(m.b)}</div><div class="pw">${esc(m.r)}</div></div>${st.k === 'ok' || st.k === 'pend' || st.k === 'sin' ? `<span class="pill s-${st.k}">${st.t}</span>` : ''}</div>`; };
  const side = `<div class="hside"><div class="hs-h"><div><h3>${ttl}</h3>${sub ? `<div class="mut sm">${sub}</div>` : ''}</div><button class="lnk" data-t="calendario">Ver calendario</button></div><div class="hs-l">${list.length ? list.slice(0, 12).map(pm).join('') : '<div class="card mut">No quedan partidos pendientes.</div>'}</div></div>`;
  const cr = cronicas().slice(0, 6);
  window.CR = cr.map(c => { const t = cronText(c), d = pd(c.m.f); return { k: `${SPORT[c.sp.id].name} · ${pname(c.m)}${grp(c.m)}`, h: t.head, b: t.body.replace(/^[^.]*\.\s*/, ''), sc: `${c.v.me}–${c.v.ot}`, r: c.v.res, d: `${d.getUTCDate()} ${MESES[d.getUTCMonth()]}.` }; });
  const dots = cr.map((_, i) => `<button type="button" class="dot ${i ? '' : 'on'}" data-ci="${i}" aria-label="Crónica ${i + 1}"></button>`).join('');
  const c0 = window.CR[0];
  const big = `<div class="hcard"><div class="hc-t"><div class="kick">Crónicas de ELI</div>${c0 ? `<div class="kick2" id="hck">${esc(c0.k)} · ${c0.d}</div><h2 id="hch">${esc(c0.h)}</h2><div class="hcs ${c0.r}" id="hcs">${c0.sc}</div><p id="hcb">${esc(c0.b)}</p>
  <div class="hnav"><button type="button" class="arr" data-cn="-1">‹</button><div class="dots">${dots}</div><button type="button" class="arr" data-cn="1">›</button></div>` : '<h2>ELI en la <em>cancha</em></h2><p>Aquí aparecerán las crónicas a medida que ELI juegue.</p>'}
  <div class="hbtn"><button type="button" class="btn" data-t="calendario">Ver calendario</button>${canOrg() ? '<button type="button" class="btn sec" data-t="difusion">Difusión</button>' : ''}</div></div>
  <img class="fullemb hemb" src="../portada/intercarrera.png" alt="Escudo Intercarreras USM 2026" onload="trimImg(this)"></div>`;
  const top = `<section class="htop">${big}${side}</section>`;
  const all = cronicas();
  const gruposDe = id => { const sp = sp0(id); if (!sp) return ''; return `<div class="sph"><h3>${BOLT}Grupos de ${SPORT[id].name}</h3><button class="lnk" data-t="${id}">Ver detalle →</button></div>${groupsOro(sp)}`; };
  return compose('inicio', [['top', top, 1], ['cro', `<details class="card dt"><summary>Todas las crónicas de ELI (${all.length})</summary><div style="margin-top:10px">${all.map(cronCard).join('')}</div></details>`, 1],
    ...TEAM_SPORTS.map(id => ['g' + id, gruposDe(id), 1])]);
}
function groupsOro(sp) { return groupsOf(sp, mini).map(b => `<div class="phl">${b.k === 'oro' ? 'Segunda fase · Grupos Oro' : 'Fase de grupos'}</div><div class="grid g3 stk">${b.html}</div>`).join(''); }

/* ---------- detalle por deporte ---------- */
const MODAL = {
  BM: 'El torneo parte con una fase de grupos: son tres grupos (A, B y C) y dentro de cada uno todos los equipos se enfrentan entre sí. Pasan a la segunda fase el 1° y el 2° de cada grupo, que se reparten en dos Grupos Oro de tres equipos, otra vez todos contra todos. Los dos primeros de cada Grupo Oro avanzan a semifinales y los ganadores juegan la final.',
  VB: 'El torneo parte con una fase de grupos: son tres grupos (A, B y C) y dentro de cada uno todos los equipos se enfrentan entre sí. Pasan a la segunda fase el 1° y el 2° de cada grupo, que se reparten en dos Grupos Oro de tres equipos, otra vez todos contra todos. Los dos primeros de cada Grupo Oro avanzan a semifinales y los ganadores juegan la final.',
  BB: 'El torneo parte con una fase de grupos: son cuatro grupos de tres equipos (A a D) y dentro de cada uno todos se enfrentan entre sí. El 1° de cada grupo pasa directo a cuartos de final; los 2° y los mejores 3° juegan octavos de final. Desde ahí es eliminación directa: quien pierde queda fuera, hasta llegar a semifinales y a la final.',
  FS: 'El torneo parte con una fase de grupos: son cuatro grupos (A a D) y dentro de cada uno todos los equipos se enfrentan entre sí. El 1° de cada grupo pasa directo a cuartos de final; los 2° y los 3° juegan octavos de final. Desde ahí es eliminación directa: quien pierde queda fuera, hasta llegar a semifinales y a la final.'
};
function nextRound(sp) {
  const D = SPORT[sp.id], ph = PHASE_ORDER.filter(k => sp.matches.some(m => phaseKind(m.fa) === k)), pend = pending(sp).sort(cmpM);
  const cur = ph.find(k => pend.some(m => phaseKind(m.fa) === k)), fin = finalOf(sp), fi = fin && info(fin), eli = eliStatus(sp), P = [];
  P.push(esc(MODAL[sp.id] || 'Fase de grupos y luego fases de eliminación.'));
  if (fi && fi.played) P.push(`El torneo terminó: el campeón de ${D.name} es ${esc(cleanTeam(fi.win === 'a' ? fin.a : fin.b))}.`);
  else if (cur) { const l = pend.filter(m => phaseKind(m.fa) === cur); P.push(`Ahora falta: ${PHASE_NAME[cur]} (${l.length} partido${l.length > 1 ? 's' : ''}). ${l.slice(0, 4).map(m => `${esc(cleanTeam(m.a))} vs ${esc(cleanTeam(m.b))}, ${fmtD(m.f)}${m.h ? ' ' + m.h : ''}`).join(' · ')}.`); }
  return `<p>${P.join(' ')}</p>${pathOf(sp, ph, eli)}`;
}
/* recorrido de ELI sobre las fases: rojo si quedó eliminado, verde si ganó algo, dorado si sigue */
function pathOf(sp, ph, eli) {
  const ms = eliMatches(sp); if (!ms.length) return '';
  const reached = ph.map(k => ms.some(m => phaseKind(m.fa) === k)), last = reached.lastIndexOf(true);
  const win = eli.tone === 'gold' || eli.tone === 'silver', out = eli.tone === 'out';
  const nodes = ph.map((k, i) => {
    let c = 'todo', mark = '';
    if (i < last) c = 'done'; else if (i === last) { c = win ? 'win' : out ? 'out' : 'now'; mark = win ? '✓' : out ? '✕' : ''; }
    else if (reached[i]) c = 'done';
    if (k === 'final' && win && i === last) mark = eli.tone === 'gold' ? '★' : '✓';
    return `<div class="stp ${c}"><i>${mark}</i><span>${PHASE_NAME[k]}</span></div>`;
  }).join('<b class="ln"></b>');
  const lbl = win ? eli.text : out ? eli.text : eli.next ? 'Sigue en carrera · ' + eli.text : eli.text;
  return `<div class="path"><div class="pt">Recorrido de ELI</div><div class="stps">${nodes}</div><div class="plb ${win ? 'win' : out ? 'out' : 'now'}">${esc(lbl)}</div></div>`;
}
function bm(m) {
  const i = info(m), side = (n, s, w) => `<div class="tm ${w ? 'w' : ''} ${isELI(n) ? 'eli' : ''}"><span>${esc(cleanTeam(n) || '—')}${seedOf(n) ? `<small>${esc(seedOf(n))}</small>` : ''}</span><b>${s === null ? '' : s}</b></div>`;
  const sa = i.played ? i.a.g + (i.pen ? ` (${i.a.p})` : '') : null, sb = i.played ? i.b.g + (i.pen ? ` (${i.b.p})` : '') : null;
  return `<div class="card bm">${side(m.a, sa, i.win === 'a')}${i.bye ? '<div class="tm"><span class="mut">Pasa directo</span></div>' : side(m.b, sb, i.win === 'b')}<div class="mt">${fmtD(m.f)} · ${m.h || 'por definir'} · ${esc(m.r)}</div></div>`;
}
/* espacio para la mascota de cada deporte: si existe mascotas/<ID>.png se usa; si no, el escudo */
window.TC = window.TC || {};
window.trimData = img => { /* recorta el padding transparente y reduce a <=640px de alto; devuelve dataURL */
  const w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, 360 / h), sw = Math.max(1, Math.round(w * k)), sh = Math.max(1, Math.round(h * k)), c = document.createElement('canvas'); c.width = sw; c.height = sh;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, sw, sh); const d = x.getImageData(0, 0, sw, sh).data; let x0 = sw, y0 = sh, x1 = -1, y1 = -1;
  for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) if (d[(j * sw + i) * 4 + 3] > 10) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  if (x1 < 0) return null; const sx = x0 / k, sy = y0 / k, cw = (x1 - x0 + 1) / k, ch = (y1 - y0 + 1) / k, f = Math.min(1, 640 / ch), o = document.createElement('canvas'); o.width = Math.round(cw * f); o.height = Math.round(ch * f);
  o.getContext('2d').drawImage(img, sx, sy, Math.min(cw, w - sx), Math.min(ch, h - sy), 0, 0, o.width, o.height); return o.toDataURL('image/png'); };
window.trimImg = el => { const done = () => el.classList.add('ok'); try { if (el.dataset.t || !el.naturalWidth) { done(); return; } el.dataset.t = '1'; const key = el.currentSrc || el.src; if (window.TC[key]) { el.src = window.TC[key]; done(); return; } const u = trimData(el); if (u) { window.TC[key] = u; el.src = u; } } catch (e) { } done(); };
window.preMascots = () => ['BM', 'BB', 'FS', 'VB', 'AT', 'NA', 'AJ'].forEach(id => { const i = new Image(); i.onload = () => { try { const key = i.src, u = trimData(i); if (u) window.TC[key] = u; } catch (e) { } }; i.src = `mascotas/${id}.png`; });
window.mfb = el => { const p = el.parentNode; p.innerHTML = '<img class="fullemb" src="../portada/intercarrera.png" alt="Escudo Intercarreras" onload="trimImg(this)">'; };
const mascotH = id => `<div class="mascot"><img src="mascotas/${id}.png" alt="" onload="trimImg(this)" onerror="mfb(this)"></div>`;
function vInd(id) {
  const s = (DB.ind || []).find(x => x.id === id), D = SPORT[id];
  if (!s || !s.events.length) return `<section class="hero sm"><div><div class="kick">Deportes individuales · ${D.name}</div><h2>${D.name}</h2></div>${mascotH(id)}</section><p class="mut">Sin datos de este deporte en la programación.</p>`;
  const ev = s.events, d = ev[0].f, pr = ev.filter(e => e.c && !/premia|calent/i.test(e.p)), done = d < TODAY, hs = ev.map(e => e.h).sort();
  const cats = [...new Set(pr.map(e => e.c))];
  const hero = `<section class="hero sm"><div><div class="kick">Deportes individuales · ${D.name}</div><h2>${D.name} <em>${done ? 'realizado' : 'próximamente'}</em></h2><p class="hsub">${pr.length} pruebas · ${fmtDL(d)} · ${esc(ev[0].r)}</p></div>${mascotH(id)}</section>`;
  const info = `<h3>${BOLT}Datos del evento</h3><div class="grid g3 stk"><div class="card"><div class="mut sm">Fecha</div><div class="big">${fmtDL(d)}</div></div><div class="card"><div class="mut sm">Lugar</div><div class="big">${esc(ev[0].r)}</div></div><div class="card"><div class="mut sm">Horario</div><div class="big">${hs[0]} a ${ev[ev.length - 1].h} hrs</div></div></div>
  <p class="txt" style="margin-top:12px">${pr.length} pruebas en total. Esta programación indica los horarios del evento; los resultados individuales no vienen en el Excel.</p>`;
  const prog = `<h3>${BOLT}Programa</h3><div class="card" style="overflow-x:auto"><table class="tbl prog"><thead><tr><th>Hora</th><th>Prueba</th><th>Categoría</th></tr></thead><tbody>${ev.map(e => { const soft = !e.c; return `<tr class="${soft ? 'soft' : ''}"><td>${e.h}</td><td>${esc(e.p)}</td><td>${esc(e.c)}</td></tr>`; }).join('')}</tbody></table></div>`;
  return compose(id, [['hero', hero, 1], ['info', info, 1], ['prog', prog, 1]]);
}
function vAjedrez() {
  const done = '2026-11-12' < TODAY;
  const hero = `<section class="hero sm"><div><div class="kick">Deportes individuales · Ajedrez</div><h2>Ajedrez <em>${done ? 'realizado' : 'próximamente'}</em></h2><p class="hsub">Sistema suizo · 6 rondas · 5 y 12 de noviembre</p></div>${mascotH('AJ')}</section>`;
  const info = `<h3>${BOLT}Datos del torneo</h3><div class="grid g3 stk"><div class="card"><div class="mut sm">Fechas</div><div class="big">Jue. 5 y jue. 12 nov.</div></div><div class="card"><div class="mut sm">Horario</div><div class="big">12:30 a 14:00 hrs</div></div><div class="card"><div class="mut sm">Lugar</div><div class="big">Sala de Estar o Sala B213</div></div></div>
  <p class="mut sm" style="margin-top:6px">El lugar se define según la coordinación previa. Aún no hay resultados globales publicados por la organización.</p>`;
  const mod = `<h3>${BOLT}Modalidad</h3><div class="card txt"><p>Se juega con sistema suizo a 6 rondas, y el fixture de cada ronda lo define un software. Cada carrera puede inscribir hasta 4 deportistas, pero solo cuentan los puntos de los tres mejores para armar el puntaje del equipo, y ese puntaje define la ubicación de las carreras. Si dos equipos empatan en puntaje, se desempata por Bucholz.</p>
  <div class="pts"><div><b>1</b><span>Partida ganada</span></div><div><b>0,5</b><span>Tablas</span></div><div><b>0</b><span>Partida perdida</span></div></div></div>`;
  const reg = `<details class="card dt"><summary>Reglamento</summary><ul class="rules"><li>Ritmo de juego: 7 minutos más 3 segundos de incremento por jugada, para cada jugador</li><li>El torneo se rige por las reglas de la FIDE</li><li>Se permite una sola jugada ilegal por partida; a la segunda se pierde la partida</li><li>No se puede consultar a compañeros ni a terceros sobre la partida; las dudas van al director del torneo, Raúl Molina Muñoz</li><li>Cuerpo técnico: un director del torneo y un árbitro</li></ul></details>`;
  const ins = `<details class="card dt"><summary>Inscripción</summary><ul class="rules"><li>Para estudiantes con matrícula vigente en la USM</li><li>Máximo 4 deportistas por carrera y 36 cupos en total</li><li>Se inscribía con formulario hasta el martes 3 de noviembre a las 21:00 hrs</li><li>Consultas: profesor Raúl Molina (raul.molinam@usm.cl) o coordinador general Pablo Núñez (pablo.nunez@usm.cl)</li></ul></details>`;
  return compose('AJ', [['hero', hero, 1], ['info', info, 1], ['mod', mod, 1], ['reg', reg, 1], ['ins', ins, 1]]);
}
function vSport(id) {
  const sp = sp0(id); if (!sp) return '<p class="mut">Sin datos de este deporte.</p>'; const D = SPORT[id], eli = eliStatus(sp), ms = eliMatches(sp);
  const played = ms.filter(m => info(m).played), up = pending(sp).sort(cmpM), upE = up.filter(m => isELI(m.a) || isELI(m.b)), upO = up.filter(m => !(isELI(m.a) || isELI(m.b)));
  const knock = ['octavos', 'cuartos', 'semi', 'final'].filter(k => sp.matches.some(m => phaseKind(m.fa) === k)), oro = sp.matches.some(m => phaseKind(m.fa) === 'oro');
  const cols = [...(oro ? ['oro'] : []), ...knock].map(k => { const l = sp.matches.filter(m => phaseKind(m.fa) === k).sort(cmpM); return `<div class="bcol"><h4>${PHASE_NAME[k]}</h4>${l.map(bm).join('')}</div>`; }).join('');
  const all = sp.matches.filter(m => info(m).played).sort((a, b) => cmpM(b, a));
  const hero = `<section class="hero sm"><div><div class="kick">Deportes colectivos · ${D.name}</div><h2>${D.name}</h2><p class="hsub">${new Set(sp.matches.filter(m => phaseKind(m.fa) === 'grupos').flatMap(m => [m.a, m.b])).size} equipos · ${sp.matches.filter(m => !info(m).bye).length} partidos · ${sp.matches.filter(m => info(m).played).length} jugados</p></div>${mascotH(id)}</section>`;
  const B = {};
  B.grupos = `<h3>${BOLT}Grupos</h3>${groupsOf(sp, groupTable).map(b => `<div class="phl">${b.k === 'oro' ? 'Segunda fase · Grupos Oro' : 'Fase de grupos'}</div><div class="grid g3 stk gfull">${b.html}</div>`).join('')}
  <p class="mut sm" style="margin-top:6px">La fila dorada es ELI. El borde marcado a la izquierda indica a quiénes avanzaron de fase.</p>`;
  B.sigue = `<h3>${BOLT}Modalidad</h3><div class="card txt">${nextRound(sp)}</div>`;
  const goto = [['sigue', 'Modalidad'], ['grupos', 'Grupos'], ['partidos', 'Partidos de ELI'], ...(cols ? [['llaves', 'Llaves']] : []), ['todos', 'Resultados'], ['reglas', 'Reglas']];
  B.nav = `<div class="goto"><span class="gl">Ir a</span>${goto.map(([k, t]) => `<button type="button" class="chip" data-go="${k}">${t}</button>`).join('')}</div>`;
  const mine = ms.filter(m => !info(m).bye).sort(cmpM);
  B.partidos = `<h3>${BOLT}Partidos de ELI</h3>${mine.length ? `<div class="grid g2 mcards">${mine.map(m => matchRow(m, id)).join('')}</div>` : '<div class="card mut">ELI no participa en este deporte.</div>'}
  <p class="mut sm" style="margin-top:6px">Confirmado: rivales, día y hora definidos en la programación. Por confirmar: depende de resultados anteriores o falta un dato. Sin resultado: la fecha ya pasó y falta cargar el marcador.</p>
`;
  B.llaves = `<details class="card dt"><summary>Llaves y eliminatorias</summary><div class="bracket">${cols}</div></details>`;
  B.todos = `<details class="card dt"><summary>Todos los resultados de ${D.name} (${all.length})</summary>${all.map(m => matchRow(m, id)).join('')}</details>`;
  B.reglas = `<details class="card dt"><summary>Reglas de ${D.name}</summary><ul class="rules">${D.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul><p class="mut sm" style="margin-top:8px">Puntos: victoria ${D.win}${D.draw ? ', empate ' + D.draw : ''}, derrota 0. Desempate (sistema olímpico): primero el resultado entre los empatados.</p></details>`;
  return compose(id, [['hero', hero, 1], ['nav', B.nav, 1], ['sigue', B.sigue, 1], ['grupos', B.grupos, 1], ['partidos', B.partidos, 1], ['llaves', B.llaves, 1], ['todos', B.todos, 1], ['reglas', B.reglas, 1]]);
}

/* ---------- calendario ---------- */
const nmT = n => cleanTeam(n) || seedOf(n) || '—';
const shT = n => isELI(n) ? 'ELI' : nmT(n).replace(/^Ing\.\s*/, '').replace('Industrial', 'Ind.').replace('Metalúrgica', 'Met.').replace('Ganador', 'Gan.').replace('Perdedor', 'Per.');
const prueb = ev => ev.filter(e => e.c && !/premia|calent/i.test(e.p));
function calMonths() { const set = new Set(); DB.sports.forEach(sp => sp.matches.forEach(m => { if (m.f) set.add(m.f.slice(0, 7)); })); (DB.ind || []).forEach(s => s.events.forEach(e => { if (e.f) set.add(e.f.slice(0, 7)); })); return [...set].sort(); }
function calEvents() {
  const out = [];
  DB.sports.forEach(sp => { if (S.sport !== 'ALL' && S.sport !== sp.id) return; sp.matches.forEach(m => { if (!m.f || info(m).bye) return; const eli = isELI(m.a) || isELI(m.b); if (S.only && !eli) return; out.push({ k: 'm', f: m.f, h: m.h || '', sid: sp.id, m, eli }); }); });
  if (!S.only) (DB.ind || []).forEach(s => { if (S.sport !== 'ALL' && S.sport !== s.id) return; const by = {}; s.events.forEach(e => { (by[e.f] = by[e.f] || []).push(e); }); Object.keys(by).forEach(f => out.push({ k: 'i', f, h: by[f][0].h || '', sid: s.id, ev: by[f], eli: false })); });
  return out.sort((a, b) => a.f.localeCompare(b.f) || (a.h || '99').localeCompare(b.h || '99'));
}
function calPill(e) { const c = SPORT[e.sid].color, t = e.k === 'm' ? `${shT(e.m.a)} v ${shT(e.m.b)}` : `${prueb(e.ev).length} pruebas`; return `<span class="cev ${e.eli ? 'eli' : ''}" style="--c:${c}"><b>${e.h}</b><u>${e.sid}</u><i>${esc(t)}</i></span>`; }
function calCard(e) {
  const c = SPORT[e.sid].color;
  if (e.k === 'i') { const pr = prueb(e.ev); return `<div class="dcard" style="--c:${c}"><div class="dh"><b>${e.h}</b><span>${SPORT[e.sid].name} · ${pr.length} pruebas</span></div><div class="dw">${esc(e.ev[0].r)} · ${e.ev[0].h} a ${e.ev[e.ev.length - 1].h} hrs</div><ul class="dpr">${pr.map(x => `<li><b>${x.h}</b> ${esc(x.p)}${x.c ? ` <small>${esc(x.c)}</small>` : ''}</li>`).join('')}</ul></div>`; }
  const m = e.m, i = info(m), res = i.played ? `<span class="dsc">${scoreOf(m)}</span>${resBadge(m)}` : stPill(m, sp0(e.sid));
  return `<div class="dcard ${e.eli ? 'eli' : ''}" style="--c:${c}"><div class="dt">${m.h || '—'}</div><div class="db"><div class="dv"><u class="stag">${e.sid}</u>${teamHtml(m.a, i.played)} <b>vs</b> ${teamHtml(m.b, i.played)}</div><div class="dm">${SPORT[e.sid].name} · ${esc(pname(m))}${esc(grp(m))} · ${esc(m.r)}</div></div><div class="dr">${res}</div></div>`;
}
function fitCells() { if (window.innerWidth <= 900) return; document.querySelectorAll('.cc.has').forEach(c => { const cl = c.querySelector('.cl'); if (!cl) return; const ps = [...cl.querySelectorAll('.cev')]; ps.forEach(p => p.style.display = ''); const o = c.querySelector('.more'); if (o) o.remove(); if (!ps.length) return; const ph = ps[0].offsetHeight || 18, gap = 2, avail = c.clientHeight - cl.offsetTop - 3, fit = Math.floor((avail + gap) / (ph + gap)); if (fit >= ps.length) return; const k = Math.max(1, fit); ps.slice(k).forEach(p => p.style.display = 'none'); const m = document.createElement('span'); m.className = 'more'; m.textContent = '+' + (ps.length - k) + ' más'; c.appendChild(m); }); }
function fitDetail() { const dl = document.querySelector('.cdl'); if (!dl) return; dl.classList.remove('dense', 'ultra'); if (window.innerWidth <= 900) return; for (const c of ['dense', 'ultra']) { if (dl.scrollHeight <= dl.clientHeight + 1) break; dl.classList.add(c); } }
window.addEventListener('resize', () => { clearTimeout(window._fd); window._fd = setTimeout(() => { fitCells(); fitDetail(); }, 120); });
function vCalendario() {
  const months = calMonths(); if (!months.length) return '<p class="mut">No hay partidos para mostrar.</p>';
  if (!S.cm || !months.includes(S.cm)) { const t = TODAY.slice(0, 7); S.cm = months.includes(t) ? t : (months.find(x => x > t) || months[months.length - 1]); }
  const all = calEvents(), [Y, M] = S.cm.split('-').map(Number), off = new Date(Date.UTC(Y, M - 1, 1)).getUTCDay(), dim = new Date(Date.UTC(Y, M, 0)).getUTCDate(), rows = Math.ceil((off + dim) / 7), dk = d => S.cm + '-' + String(d).padStart(2, '0');
  const by = {}; all.forEach(e => { if (e.f.slice(0, 7) === S.cm) (by[e.f] = by[e.f] || []).push(e); });
  const con = Object.keys(by).sort(); if (!S.cd || S.cd.slice(0, 7) !== S.cm) S.cd = con.find(f => f >= TODAY) || con[con.length - 1] || dk(1);
  let cells = '';
  for (let c = 0; c < rows * 7; c++) {
    const d = c - off + 1; if (d < 1 || d > dim) { cells += '<div class="cc out"></div>'; continue; }
    const f = dk(d), ev = by[f] || [];
    cells += `<div class="cc ${f === S.cd ? 'sel' : ''} ${f === TODAY ? 'hoy' : ''} ${ev.length ? 'has' : ''}" data-cd="${f}" tabindex="0" role="button" aria-label="${d} de ${MESES_L[M - 1]}${ev.length ? ', ' + ev.length + ' eventos' : ''}"><span class="dn">${d}</span><div class="cl">${ev.map(calPill).join('')}</div><div class="dots">${ev.slice(0, 8).map(e => `<i class="${e.eli ? 'eli' : ''}" style="background:${SPORT[e.sid].color}"></i>`).join('')}</div></div>`;
  }
  const sel = by[S.cd] || [], dd = pd(S.cd), k = months.indexOf(S.cm);
  return `<div class="cal2">
  <section class="cm"><div class="cmh"><div class="cmt"><button class="arrow" data-cm="-1" ${k <= 0 ? 'disabled' : ''} aria-label="Mes anterior">‹</button><h2>${MESES_L[M - 1]} ${Y}</h2><button class="arrow" data-cm="1" ${k >= months.length - 1 ? 'disabled' : ''} aria-label="Mes siguiente">›</button></div>
    <div class="cmf"><button class="chip ${!S.only ? 'on' : ''}" data-only="0">Todos</button><button class="chip ${S.only ? 'on' : ''}" data-only="1">Solo ELI</button><select id="csp" aria-label="Deporte"><option value="ALL">Todos los deportes</option>${Object.keys(SPORT).map(id => `<option value="${id}" ${S.sport === id ? 'selected' : ''}>${SPORT[id].name}</option>`).join('')}</select></div></div>
    <div class="cg" style="grid-template-rows:auto repeat(${rows},minmax(0,1fr))">${['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'].map(x => `<div class="cw">${x}</div>`).join('')}${cells}</div></section>
  <aside class="cd"><div class="cdh"><small>Detalle del día</small><h3>${DIAS_L[dd.getUTCDay()]} ${dd.getUTCDate()} ${MESES[dd.getUTCMonth()]}.</h3><span class="mut sm">${sel.length ? sel.length + (sel.length === 1 ? ' evento' : ' eventos') : 'Sin eventos'}</span></div>
    <div class="cdl">${sel.map(calCard).join('') || '<div class="mut sm" style="padding:6px 2px">No hay eventos este día con el filtro actual.</div>'}</div></aside></div>`;
}

/* ---------- flyers ---------- */
let IMGC = {};
const loadImg = src => new Promise(r => { if (IMGC[src]) return r(IMGC[src]); const i = new Image(); i.onload = () => { IMGC[src] = i; r(i); }; i.onerror = () => r(null); i.src = src; });
function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); } }
const GOLD = '#e5b94a';
function flyerData() {
  const f = S.fl, all = []; DB.sports.forEach(sp => eliMatches(sp).forEach(m => all.push({ m, id: sp.id })));
  all.sort((a, b) => cmpM(a.m, b.m));
  if (f.tipo === 'partidos') return all.filter(x => x.m.f >= f.week && x.m.f <= addDays(f.week, 6) && !info(x.m).bye);
  if (f.tipo === 'resultados') return all.filter(x => x.m.f >= f.week && x.m.f <= addDays(f.week, 6) && info(x.m).played);
  if (f.tipo === 'matchday') return all.filter(x => x.m.f === f.day && !info(x.m).bye);
  if (f.tipo === 'cruces') return all.filter(x => phaseKind(x.m.fa) === f.fase && !info(x.m).bye);
  return all;
}
async function drawFlyer(cv) {
  const f = S.fl, c = cv.getContext('2d'), W = 1080, H = 1920;
  await Promise.all([loadImg('../portada/fondo.jpg'), loadImg('../portada/logo-caa.png')]);
  try { await Promise.all([document.fonts.load('700 80px Oswald'), document.fonts.load('600 40px Oswald'), document.fonts.load('600 40px "Source Sans 3"'), document.fonts.load('700 40px "Source Sans 3"')]); } catch (e) { }
  const F = 'Oswald, "Arial Narrow", sans-serif', B = '"Source Sans 3", Arial, sans-serif';
  const sp = v => { if ('letterSpacing' in c) c.letterSpacing = v + 'px'; };
  const txt = (t, x, y, font, color, al, ls) => { c.font = font; c.fillStyle = color; c.textAlign = al || 'left'; c.textBaseline = 'alphabetic'; sp(ls || 0); c.fillText(t, x, y); sp(0); };
  const fit = (t, max, font) => { let k = 1; c.font = font; sp(0); const n0 = +font.match(/(\d+)px/)[1]; while (c.measureText(t).width > max && k > .35) { k -= .04; c.font = font.replace(/\d+px/, Math.round(n0 * k) + 'px'); } return c.font; };
  c.fillStyle = '#04101b'; c.fillRect(0, 0, W, H);
  const st = IMGC['../portada/fondo.jpg']; if (st) { const k = Math.max(W / st.width, H / st.height), w = st.width * k, h = st.height * k; c.globalAlpha = .9; c.drawImage(st, (W - w) / 2, (H - h) / 2, w, h); c.globalAlpha = 1; }
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(4,14,26,.80)'); g.addColorStop(.4, 'rgba(5,18,32,.68)'); g.addColorStop(1, 'rgba(2,8,14,.93)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  g = c.createRadialGradient(W / 2, 480, 40, W / 2, 480, 760); g.addColorStop(0, 'rgba(46,120,210,.30)'); g.addColorStop(1, 'rgba(46,120,210,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,.03)'; for (let i = -2; i < 9; i++) { c.beginPath(); c.moveTo(i * 180, 0); c.lineTo(i * 180 + 90, 0); c.lineTo(i * 180 + 90 - 520, H); c.lineTo(i * 180 - 520, H); c.fill(); }
  /* pestaña con escudo */
  const HY = 150;
  rr(c, W / 2 - 340, HY, 680, 212, 44); c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
  const caa = IMGC['../portada/logo-caa.png']; if (caa) c.drawImage(caa, W / 2 - 310, HY + 36, 130, 130);
  txt('CENTRO DE ALUMNOS', W / 2 - 150, HY + 86, `600 34px ${F}`, '#0b2a47'); txt('DEPARTAMENTO DE', W / 2 - 150, HY + 126, `600 34px ${F}`, '#0b2a47'); txt('ELECTRICIDAD', W / 2 - 150, HY + 166, `600 34px ${F}`, '#0b2a47');
  txt('@CAA.ELI', W / 2 - 150, HY + 194, `600 24px ${B}`, '#5b6b7d');
  /* título */
  const items = flyerData(), phaseName = PHASE_NAME[f.fase] || '';
  let t1 = 'PARTIDOS', t2 = 'DE LA SEMANA · ' + (f.week ? weekLabel(f.week).toUpperCase() : ''), t3 = '';
  if (f.tipo === 'resultados') { t1 = 'RESULTADOS'; t2 = (f.week ? weekLabel(f.week).toUpperCase() : ''); }
  if (f.tipo === 'matchday') { t1 = 'MATCH DAY'; t2 = f.day ? 'HOY · ' + fmtDL(f.day).toUpperCase() : ''; }
  if (f.tipo === 'tablas') { t1 = 'TABLAS'; t2 = (f.fase === 'oro' ? 'GRUPOS ORO' : 'FASE DE GRUPOS'); }
  if (f.tipo === 'cruces') { t1 = 'CRUCES'; t2 = phaseName.toUpperCase(); }
  txt('INTERCARRERAS USM 2026 · INGENIERÍA ELÉCTRICA', W / 2, 470, fit('INTERCARRERAS USM 2026 · INGENIERÍA ELÉCTRICA', 960, `600 28px ${B}`), GOLD, 'center', 5);
  txt(t1, W / 2, 570, fit(t1, 900, `700 112px ${F}`), '#fff', 'center', 3);
  txt(t2, W / 2, 628, fit(t2, 900, `500 36px ${F}`), '#c9d6e4', 'center', 4);
  c.fillStyle = GOLD; c.fillRect(W / 2 - 150, 658, 300, 4); c.save(); c.translate(W / 2, 660); c.rotate(Math.PI / 4); c.fillRect(-9, -9, 18, 18); c.restore();
  let y = 712; const bottom = 1730;
  if (f.aviso && f.aviso.trim()) { /* aviso */
    c.font = `600 36px ${B}`; const words = f.aviso.trim().split(/\s+/), lines = []; let cur = '';
    words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > 820) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur);
    const L = lines.slice(0, 4), h = 40 + L.length * 48; rr(c, 60, y, 960, h, 24); c.fillStyle = 'rgba(229,185,74,.16)'; c.fill(); c.lineWidth = 3; c.strokeStyle = GOLD; c.stroke();
    L.forEach((l, i) => txt(l, W / 2, y + 62 + i * 48, `600 36px ${B}`, '#fff', 'center')); y += h + 26;
  }
  const area = bottom - y;
  const spill = (x0, yy, id, w) => { c.font = `600 26px ${F}`; sp(3); const tw = c.measureText(SPORT[id].name.toUpperCase()).width + 36; sp(0); rr(c, x0, yy, Math.max(tw, w || 0), 40, 20); c.fillStyle = col(id); c.fill(); txt(SPORT[id].name.toUpperCase(), x0 + 18, yy + 29, `600 26px ${F}`, '#0b1626', 'left', 3); };
  const card = (yy, h, id) => { rr(c, 60, yy, 960, h, 22); c.fillStyle = 'rgba(7,22,40,.84)'; c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; c.lineWidth = 2; c.strokeStyle = 'rgba(229,185,74,.38)'; c.stroke(); c.save(); rr(c, 60, yy, 960, h, 22); c.clip(); c.fillStyle = col(id); c.fillRect(60, yy, 18, h); c.restore(); };
  if (f.tipo === 'tablas') {
    const blocks = []; TEAM_SPORTS.forEach(id => { const s = sp0(id); if (!s) return; const stt = standings(s, f.fase); Object.keys(stt).forEach(gname => { const rows = stt[gname]; if (rows.some(r => isELI(r.team))) blocks.push({ id, gname, rows, s }); }); });
    if (!blocks.length) { txt('Aún no hay tablas para esta fase', W / 2, y + 120, `600 40px ${B}`, '#c9d6e4', 'center'); }
    else { const tot = blocks.reduce((a, b) => a + 58 + 34 + b.rows.length * 46 + 32, 0), k = Math.min(1, area / tot), rh = 46 * k;
      blocks.forEach(b => { const hd = 58 * k; rr(c, 60, y, 960, hd, 14); c.fillStyle = col(b.id); c.fill(); txt(SPORT[b.id].name.toUpperCase(), 84, y + hd / 2 + 12, `700 ${Math.round(34 * k)}px ${F}`, '#0b1626', 'left', 3);
        const nxt = PHASE_ORDER.slice(PHASE_ORDER.indexOf(f.fase) + 1), el = b.rows.find(r => isELI(r.team)), adv = el && b.s.matches.some(m => nxt.includes(phaseKind(m.fa)) && (cleanTeam(m.a) === el.team || cleanTeam(m.b) === el.team));
        txt(('GRUPO ' + String(b.gname).replace(/^G(?=[A-D]$)/, '')) + (adv ? '  ·  CLASIFICAMOS' : ''), 996, y + hd / 2 + 11, `600 ${Math.round(28 * k)}px ${F}`, '#0b1626', 'right', 2);
        y += hd; const U = b.id === 'VB' ? 'DS' : b.id === 'BB' ? 'DP' : 'DG', lh = 34 * k;
        rr(c, 60, y, 960, rh * b.rows.length + 10 + lh, 12); c.fillStyle = 'rgba(7,22,40,.86)'; c.fill();
        txt('#', 100, y + lh * .78, `600 ${Math.round(20 * k)}px ${F}`, GOLD, 'center', 1); txt('EQUIPO', 140, y + lh * .78, `600 ${Math.round(20 * k)}px ${F}`, GOLD, 'left', 2); txt('PJ', 700, y + lh * .78, `600 ${Math.round(20 * k)}px ${F}`, GOLD, 'center', 2); txt(U, 810, y + lh * .78, `600 ${Math.round(20 * k)}px ${F}`, GOLD, 'center', 2); txt('PTS', 940, y + lh * .78, `600 ${Math.round(20 * k)}px ${F}`, GOLD, 'center', 2); y += lh;
        b.rows.forEach((r, i) => { const yy = y + 6 + i * rh, eli = isELI(r.team); if (eli) { c.fillStyle = 'rgba(229,185,74,.28)'; c.fillRect(66, yy, 948, rh); }
          const by = yy + rh / 2 + 11 * k; txt(String(r.pos), 100, by, `700 ${Math.round(34 * k)}px ${F}`, GOLD, 'center'); txt(r.team, 140, by, fit(r.team, 470, `${eli ? 700 : 600} ${Math.round(34 * k)}px ${B}`), '#fff', 'left');
          txt(String(r.pj), 700, by, `600 ${Math.round(32 * k)}px ${F}`, '#c9d6e4', 'center'); txt((r.dg > 0 ? '+' : '') + r.dg, 810, by, `600 ${Math.round(32 * k)}px ${F}`, '#c9d6e4', 'center'); txt(String(r.pts), 940, by, `700 ${Math.round(40 * k)}px ${F}`, GOLD, 'center'); });
        y += rh * b.rows.length + 10 + 22 * k; });
    }
  } else if (!items.length) {
    const msg = f.tipo === 'resultados' ? 'Aún no hay resultados de ELI en esta semana' : f.tipo === 'matchday' ? 'Hoy no juega ELI' : 'Esta semana ELI no tiene partidos';
    rr(c, 60, y, 960, 220, 22); c.fillStyle = 'rgba(7,22,40,.84)'; c.fill(); txt(msg, W / 2, y + 128, fit(msg, 880, `700 56px ${F}`), '#fff', 'center');
  } else if (f.tipo === 'resultados') {
    const n = items.length, gap = 24, h = Math.min(250, (area - gap * (n - 1)) / n), k = h / 250;
    items.forEach((x, i) => { const yy = y + i * (h + gap), v = eliView(x.m), inf = info(x.m); card(yy, h, x.id);
      spill(104, yy + 18 * k, x.id); txt(fmtD(x.m.f).toUpperCase() + ' · ' + (PHASE_NAME[phaseKind(x.m.fa)] || x.m.fa).toUpperCase(), 996, yy + 46 * k, `600 ${Math.round(24 * k)}px ${B}`, '#9fb3c8', 'right', 1);
      const my = yy + h * .58; txt('ELI', 215, my, `700 ${Math.round(78 * k)}px ${F}`, '#fff', 'center', 2); txt(v.rival, 860, my, fit(v.rival, 250, `700 ${Math.round(54 * k)}px ${F}`), '#fff', 'center');
      const sct = `${v.me} – ${v.ot}`; txt(sct, 540, my + 4 * k, fit(sct, 340, `700 ${Math.round(110 * k)}px ${F}`), GOLD, 'center', 2);
      const lab = v.res === 'G' ? 'VICTORIA' : v.res === 'P' ? 'DERROTA' : 'EMPATE', colr = v.res === 'G' ? GOLD : v.res === 'P' ? '#3d516b' : '#8a6f1f', pt = v.pen ? ` · PENALES ${v.meP}-${v.otP}` : '';
      c.font = `700 ${Math.round(26 * k)}px ${F}`; sp(3); const bw = c.measureText(lab + pt).width + 44; sp(0); rr(c, 540 - bw / 2, yy + h - 56 * k, bw, 40 * k, 20 * k); c.fillStyle = colr; c.fill(); txt(lab + pt, 540, yy + h - 56 * k + 29 * k, `700 ${Math.round(26 * k)}px ${F}`, v.res === 'G' ? '#0b1626' : '#fff', 'center', 3); });
  } else {
    const n = items.length, gap = 22, h = Math.min(230, (area - gap * (n - 1)) / n), k = h / 230;
    items.forEach((x, i) => { const yy = y + i * (h + gap), v = eliView(x.m); card(yy, h, x.id);
      txt(SPORT[x.id].name.toUpperCase(), 108, yy + 52 * k, `600 ${Math.round(28 * k)}px ${F}`, col(x.id), 'left', 4);
      txt(fmtD(x.m.f).toUpperCase().replace(' ', '. '), 108, yy + 92 * k, `700 ${Math.round(32 * k)}px ${B}`, '#c9d6e4', 'left');
      const tf = fit(x.m.h || 'POR DEFINIR', 230, `700 ${Math.round((x.m.h ? 92 : 40) * k)}px ${F}`); txt(x.m.h || 'POR DEFINIR', 108, yy + 175 * k, tf, GOLD, 'left'); if (x.m.h) { c.font = tf; sp(0); const tw = c.measureText(x.m.h).width; txt('HRS', 108 + tw + 10, yy + 175 * k, `600 ${Math.round(26 * k)}px ${F}`, '#9fb3c8', 'left', 2); }
      c.fillStyle = 'rgba(229,185,74,.45)'; c.fillRect(410, yy + 28 * k, 2, h - 56 * k);
      txt('ELI  vs', 450, yy + 84 * k, `600 ${Math.round(32 * k)}px ${F}`, '#9fb3c8', 'left', 2);
      txt(v.rival, 450, yy + 152 * k, fit(v.rival, 540, `700 ${Math.round(68 * k)}px ${F}`), '#fff', 'left');
      txt(`${x.m.r} · ${PHASE_NAME[phaseKind(x.m.fa)] || x.m.fa}${x.m.g && /^[A-D]$|^G[A-D]$/.test(x.m.g) ? ' · Grupo ' + x.m.g.replace(/^G/, '') : ''}`, 450, yy + 200 * k, fit(`${x.m.r} · ${PHASE_NAME[phaseKind(x.m.fa)] || x.m.fa}${x.m.g && /^[A-D]$|^G[A-D]$/.test(x.m.g) ? ' · Grupo ' + x.m.g.replace(/^G/, '') : ''}`, 540, `600 ${Math.round(28 * k)}px ${B}`), '#9fb3c8', 'left'); });
  }
  /* pie */
  c.fillStyle = GOLD; c.fillRect(W / 2 - 60, 1768, 120, 4);
  txt(f.cierre || '¡VAMOS ELI!', W / 2, 1850, fit(f.cierre || '¡VAMOS ELI!', 900, `700 84px ${F}`), GOLD, 'center', 4);
  txt('@CAA.ELI · INTERCARRERAS USM 2026', W / 2, 1896, `600 24px ${B}`, '#9fb3c8', 'center', 4);
}
function vFlyers() {
  const f = S.fl, ws = weeksOf(DB, true), eliDays = [...new Set(DB.sports.flatMap(sp => eliMatches(sp).map(m => m.f)))].sort();
  if (!f.week || !ws.includes(f.week)) { const t = new Date().toISOString().slice(0, 10); f.week = ws.find(w => addDays(w, 6) >= t) || ws[ws.length - 1]; }
  if (!f.day || !eliDays.includes(f.day)) { const t = new Date().toISOString().slice(0, 10); f.day = eliDays.find(d => d >= t) || eliDays[eliDays.length - 1]; }
  const phases = PHASE_ORDER.filter(k => k !== 'grupos' && DB.sports.some(sp => eliMatches(sp).some(m => phaseKind(m.fa) === k)));
  if (f.tipo === 'cruces' && !phases.includes(f.fase)) f.fase = phases[0] || 'oro';
  if (f.tipo === 'tablas' && !['grupos', 'oro'].includes(f.fase)) f.fase = 'grupos';
  const tipos = [['partidos', 'Partidos de la semana'], ['matchday', 'Match Day (hoy)'], ['resultados', 'Resultados'], ['tablas', 'Tablas de grupos'], ['cruces', 'Cruces (siguiente fase)']];
  return `<h2>Difusión · <em>flyers</em></h2><p class="mut sm" style="margin-bottom:10px">Se arman solos con el calendario y los resultados de ELI. Si cambian los partidos, carga el Excel nuevo y el flyer se actualiza.</p>
  <div class="fl"><div class="card"><label style="margin-top:0">Tipo de flyer</label><select id="ftipo">${tipos.map(([v, n]) => `<option value="${v}" ${f.tipo === v ? 'selected' : ''}>${n}</option>`).join('')}</select>
  ${f.tipo === 'partidos' || f.tipo === 'resultados' ? `<label>Semana</label><select id="fweek">${ws.map(w => `<option value="${w}" ${f.week === w ? 'selected' : ''}>${weekLabel(w)}</option>`).join('')}</select>` : ''}
  ${f.tipo === 'matchday' ? `<label>Día</label><select id="fday">${eliDays.map(d => `<option value="${d}" ${f.day === d ? 'selected' : ''}>${fmtDL(d)}</option>`).join('')}</select>` : ''}
  ${f.tipo === 'tablas' ? `<label>Fase</label><select id="ffase"><option value="grupos" ${f.fase === 'grupos' ? 'selected' : ''}>Fase de grupos</option><option value="oro" ${f.fase === 'oro' ? 'selected' : ''}>Grupos Oro</option></select>` : ''}
  ${f.tipo === 'cruces' ? `<label>Fase</label><select id="ffase">${phases.map(k => `<option value="${k}" ${f.fase === k ? 'selected' : ''}>${PHASE_NAME[k]}</option>`).join('')}</select>` : ''}
  <label>Aviso opcional (ej.: suspensión por clima)</label><textarea id="faviso" rows="3" placeholder="Por condiciones climáticas se suspenden los partidos esta semana. La reprogramación se irá informando.">${esc(f.aviso)}</textarea>
  <label>Frase final</label><input type="text" id="fcierre" value="${esc(f.cierre)}" maxlength="30">
  <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap"><button class="btn" id="fdl">Descargar PNG</button><button class="btn sec" id="fsh">Compartir</button></div>
  <p class="mut sm" style="margin-top:10px">Formato 1080×1920, listo para historias de Instagram.</p></div>
  <div><canvas id="fly" class="fly" width="1080" height="1920"></canvas></div></div>`;
}

/* ---------- actualizar ---------- */
function vAct() {
  const canEdit = ME.rol === 'owner' || ME.rol === 'org', up = DB.upd ? new Date(DB.upd).toLocaleString('es-CL', { dateStyle: 'long', timeStyle: 'short' }) : '—';
  const who = !lsGet('tok') ? `<div class="note">Para cargar el Excel necesitas ingresar con tu correo USM (rol Organización o Dueño). <a href="../#acceso" style="color:var(--gold);font-weight:700">Ingresar aquí</a> y vuelve a esta pestaña.</div>` : (!canEdit ? `<div class="note">Tu sesión${ME.email ? ' (' + esc(ME.email) + ')' : ''} no tiene permiso para actualizar el calendario. Pídele al dueño el rol de Organización.</div>` : '');
  let prev = '';
  if (S.draft) { const ch = S.draft.changes; prev = `<div class="card" style="margin-top:14px"><h3 style="margin-top:0">Cambios detectados (${ch.length})</h3>${S.draft.warn.length ? `<div class="note" style="margin-bottom:10px">Ajusté automáticamente: ${S.draft.warn.map(esc).join(' · ')}</div>` : ''}${ch.length ? `<ul class="chg">${ch.map(x => `<li><b class="${x.t}">${{ repro: 'Reprog.', nuevo: 'Nuevo', quitado: 'Quitado', cambio: 'Cambio' }[x.t]}</b><span>${esc(x.text)}</span></li>`).join('')}</ul>` : '<p class="mut">El Excel no trae diferencias respecto a lo publicado.</p>'}<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn" id="pub" ${canEdit && ch.length ? '' : 'disabled'}>Publicar cambios</button><button class="btn sec" id="disc">Descartar</button></div></div>`; }
  return `<h2>Actualizar calendario</h2><p class="mut" style="margin-bottom:12px">Cada fin de semana sube el Excel con los partidos de la semana que viene (reprogramaciones, resultados nuevos). El calendario, las tablas cruces y los flyers se actualizan para todos.</p>${who}
  <div class="drop" id="drop" style="margin-top:12px"><b style="font:700 20px Oswald;letter-spacing:1px">ELEGIR EXCEL DE PROGRAMACIÓN</b><div class="mut sm" style="margin-top:4px">.xlsx con una hoja por deporte (igual que "Programación InterCarreras 2026")</div><input type="file" id="xl" accept=".xlsx,.xlsm" hidden></div>
  <div class="mut sm" id="amsg" style="margin-top:8px">${esc(S.msg)}</div>${prev}
  <p class="mut sm" style="margin-top:14px">Versión publicada: ${esc(DB.src || 'Excel original')} · actualizada ${up}${DB.by ? ' por ' + esc(DB.by) : ''}.</p>`;
}

/* ---------- lector de Excel (sin librerías) ---------- */
async function inflateRaw(d) { const s = new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return new Uint8Array(await new Response(s).arrayBuffer()); }
async function unzip(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf), td = new TextDecoder(), files = {};
  let e = u8.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('El archivo no es un Excel válido.');
  let p = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true);
  for (let i = 0; i < n; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lho = dv.getUint32(p + 42, true), name = td.decode(u8.subarray(p + 46, p + 46 + nl));
    const start = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true);
    files[name] = { method, data: u8.subarray(start, start + cs) }; p += 46 + nl + xl + cl;
  }
  const get = async nm => { const f = files[nm]; if (!f) return null; return f.method === 0 ? f.data : await inflateRaw(f.data); };
  return { text: async nm => { const b = await get(nm); return b ? td.decode(b) : null; } };
}
const xml = s => new DOMParser().parseFromString(s, 'application/xml');
const colN = ref => { const m = /^([A-Z]+)/.exec(ref)[1]; let n = 0; for (const ch of m) n = n * 26 + ch.charCodeAt(0) - 64; return n; };
const normS = s => String(s == null ? '' : s).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
const lowS = s => normS(s).toLowerCase();
async function readWorkbook(file) {
  const z = await unzip(await file.arrayBuffer());
  const wb = xml(await z.text('xl/workbook.xml') || ''), rels = xml(await z.text('xl/_rels/workbook.xml.rels') || '');
  const relT = {}; [...rels.getElementsByTagName('Relationship')].forEach(r => relT[r.getAttribute('Id')] = r.getAttribute('Target'));
  const ss = []; const sst = await z.text('xl/sharedStrings.xml');
  if (sst) [...xml(sst).getElementsByTagName('si')].forEach(si => { const direct = [...si.children].filter(ch => ch.tagName === 't' || ch.tagName === 'r'); ss.push(direct.map(ch => ch.tagName === 't' ? ch.textContent : [...ch.children].filter(q => q.tagName === 't').map(q => q.textContent).join('')).join('')); });
  const sheets = [];
  for (const sh of [...wb.getElementsByTagName('sheet')]) {
    const rid = sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || sh.getAttribute('r:id'), t = relT[rid]; if (!t) continue;
    const path = t.startsWith('/') ? t.slice(1) : 'xl/' + t, sd = xml(await z.text(path) || ''), cells = {}, maxRow = { v: 0 };
    [...sd.getElementsByTagName('c')].forEach(c => {
      const r = c.getAttribute('r'), ty = c.getAttribute('t'), v = c.getElementsByTagName('v')[0]; let val = null;
      if (ty === 's' && v) val = ss[+v.textContent] ?? ''; else if (ty === 'inlineStr') val = [...c.getElementsByTagName('t')].map(x => x.textContent).join(''); else if (ty === 'str' && v) val = v.textContent; else if (ty === 'b' && v) val = v.textContent; else if (ty === 'e') val = null; else if (v && v.textContent !== '') val = Number(v.textContent);
      if (val === null || val === '') return; const row = +/(\d+)$/.exec(r)[1]; cells[row + ',' + colN(r)] = val; if (row > maxRow.v) maxRow.v = row;
    });
    sheets.push({ name: sh.getAttribute('name'), cells, maxRow: maxRow.v });
  }
  return sheets;
}
function parseWorkbook(sheets) {
  const warnYears = [], out = { sports: [], ind: [] };
  const at = (sh, r, c) => { const v = sh.cells[r + ',' + c]; return v === undefined ? null : v; };
  const serial = n => new Date(Date.UTC(1899, 11, 30) + Math.round(n * 86400000));
  const dateOf = v => typeof v === 'number' ? serial(v).toISOString().slice(0, 10) : '';
  const timeOf = v => { if (typeof v !== 'number') return ''; const mins = Math.round((v % 1) * 1440); return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'); };
  const SP = [['BM', /\bbm\b|balonmano/i], ['BB', /\bbb\b|b[aá]squet/i], ['FS', /\bfs\b|futsal/i], ['VB', /\bvb\b|v[oó]lei/i]];
  const sc = v => v === null ? null : (typeof v === 'number' ? v : normS(v));
  sheets.forEach(sh => {
    const sid = (SP.find(([k, re]) => re.test(sh.name)) || [])[0], isAt = /atletismo/i.test(sh.name), isNa = /nataci/i.test(sh.name);
    if (!sid && !isAt && !isNa) return;
    let hr = 0; const lim = Math.min(sh.maxRow, 80);
    for (let r = 1; r <= lim && !hr; r++) { const vals = []; for (let c = 1; c <= 14; c++) vals.push(lowS(at(sh, r, c))); if (vals.includes('fecha') && (sid ? vals.includes('hora') && vals.some(v => v.startsWith('equipo 1')) : vals.includes('prueba'))) hr = r; }
    if (!hr) return;
    const cols = {}; for (let c = 1; c <= 14; c++) { const v = lowS(at(sh, hr, c)); if (v === 'fecha') cols.f = c; else if (v === 'hora') cols.h = c; else if (v === 'recinto') cols.r = c; else if (v === 'fase') cols.fa = c; else if (v.startsWith('equipo 1')) cols.a = c; else if (v.startsWith('resu')) cols.s = c; else if (v.startsWith('equipo 2')) cols.b = c; else if (v === 'grupo') cols.g = c; else if (v === 'prueba') cols.p = c; else if (v.startsWith('categor')) cols.c = c; }
    const dt = v => { const d = dateOf(v); if (d) warnYears.push(+d.slice(0, 4)); return d; };
    if (sid) {
      const ms = []; let blank = 0;
      for (let r = hr + 1; r <= sh.maxRow; r++) {
        const fase = normS(at(sh, r, cols.fa)), a = normS(at(sh, r, cols.a));
        if (!fase && !a) { if (++blank >= 2) break; continue; } blank = 0; if (!fase) continue;
        const hv = at(sh, r, cols.h), m = { n: at(sh, r, 1), f: dt(at(sh, r, cols.f)), h: timeOf(hv), r: normS(at(sh, r, cols.r)), fa: fase, a, b: normS(at(sh, r, cols.b)), g: normS(at(sh, r, cols.g)) };
        const s1 = sc(at(sh, r, cols.s)), s2 = sc(at(sh, r, cols.s + 1)); if (s1 !== null) m.as = s1; if (s2 !== null) m.bs = s2; ms.push(m);
      }
      out.sports.push({ id: sid, matches: ms });
    } else {
      const ev = []; for (let r = hr + 1; r <= hr + 30; r++) { const f = dt(at(sh, r, cols.f)), p = normS(at(sh, r, cols.p)); if (!f || !p) continue; ev.push({ f, h: timeOf(at(sh, r, cols.h)), r: normS(at(sh, r, cols.r)), p, c: normS(at(sh, r, cols.c)) }); }
      out.ind.push({ id: isAt ? 'AT' : 'NA', events: ev });
    }
  });
  /* año del torneo = el más frecuente; corrige fechas con año equivocado */
  const cnt = {}; warnYears.forEach(y => cnt[y] = (cnt[y] || 0) + 1); const Y = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || 2026, warn = [];
  const fix = o => { if (o.f && +o.f.slice(0, 4) !== Y) { warn.push(`fecha ${o.f.slice(8)}/${o.f.slice(5, 7)} del ${o.f.slice(0, 4)} → ${Y}`); o.f = Y + o.f.slice(4); } };
  out.sports.forEach(s => s.matches.forEach(fix)); out.ind.forEach(s => s.events.forEach(fix));
  out.warn = warn; return out;
}

/* ---------- vista y eventos ---------- */
function edBar() {
  if (!isOwner() || S.tab === 'calendario') return '';
  return S.edit ? `<div class="edtop on"><b>Modo edición</b><span>Arrastra los bloques (o usa ▲ ▼), cambia su ancho u ocúltalos. Al guardar, todos verán este orden.</span><div><button class="btn" id="edsave">Guardar diseño</button><button class="btn sec" id="edreset">Restaurar esta pestaña</button><button class="btn sec" id="edcancel">Cancelar</button></div></div>`
    : `<div class="edtop"><button class="btn sec" id="edon">✎ Editar diseño</button></div>`;
}
function render() {
  if (!window._pm) { window._pm = 1; setTimeout(preMascots, 600); }
  const v = $('#view'); if (!v) return;
  if (S.tab === 'difusion' && !canOrg() && (window._roleReady || !lsGet('tok'))) { S.tab = 'inicio'; try { history.replaceState(null, '', '#inicio'); } catch (e) { } }
  const f = TEAM_SPORTS.includes(S.tab) ? () => vSport(S.tab) : (S.tab === 'AT' || S.tab === 'NA') ? () => vInd(S.tab) : S.tab === 'AJ' ? vAjedrez : ({ inicio: vInicio, calendario: vCalendario, difusion: () => compose('difusion', [['flyers', vFlyers(), 1], ['actualizar', vAct(), 1]]) }[S.tab] || vInicio);
  v.innerHTML = edBar() + f(); $('#tabs').innerHTML = TABS.filter(([k]) => k !== 'difusion' || canOrg()).map(([k, n]) => `<button class="tab ${S.tab === k ? 'on' : ''}" data-t="${k}">${n}</button>`).join('');
  $('#foot').innerHTML = '<b>Intercarreras ELI 2026</b><br>Creado por <b>Pedro Valenzuela</b> · Parte de la propiedad intelectual del Centro de Alumnos de Ingeniería Eléctrica (CAA ELI), UTFSM · 2026';
  bind();
}
function bindEdit() {
  const on = $('#edon'); if (on) on.onclick = () => { S.edit = true; S.ly = JSON.parse(JSON.stringify(LY)); render(); };
  const cn = $('#edcancel'); if (cn) cn.onclick = () => { S.edit = false; S.ly = null; render(); };
  const rs = $('#edreset'); if (rs) rs.onclick = () => { delete S.ly.tabs[S.tab]; render(); };
  const sv = $('#edsave'); if (sv) sv.onclick = async () => { sv.disabled = true; sv.textContent = 'Guardando…'; const nl = Object.assign({}, S.ly, { v: Date.now() });
    const r = await api({ action: 'guardar', clave: 'inter_layout', valor: JSON.stringify(nl) });
    if (!r.ok) { sv.disabled = false; sv.textContent = 'Guardar diseño'; toast(r.error === 'sin_sesion' ? 'Tu sesión venció. Ingresa de nuevo.' : r.error === 'sin_permiso' ? 'Solo el dueño puede guardar el diseño.' : 'No se pudo guardar. Revisa tu conexión.'); return; }
    LY = nl; lsSet(LK, JSON.stringify(LY)); S.edit = false; S.ly = null; toast('Diseño guardado para todos.'); render(); };
  if (!S.edit) return;
  const cfg = () => { const c = S.ly.tabs[S.tab] = S.ly.tabs[S.tab] || {}; c.order = [...document.querySelectorAll('.blk')].map(e => e.dataset.b); return c; };
  const idOf = el => el.closest('.blk').dataset.b;
  document.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { const id = idOf(b), c = cfg(), i = c.order.indexOf(id), j = i + (+b.dataset.mv); if (c.order[j]) { [c.order[i], c.order[j]] = [c.order[j], c.order[i]]; render(); } });
  document.querySelectorAll('[data-wd]').forEach(b => b.onclick = () => { const id = idOf(b), c = cfg(); c.w = c.w || {}; c.w[id] = b.closest('.blk').classList.contains('w2') ? 1 : 2; render(); });
  document.querySelectorAll('[data-hd]').forEach(b => b.onclick = () => { const id = idOf(b), c = cfg(); c.hide = c.hide || []; const k = c.hide.indexOf(id); k >= 0 ? c.hide.splice(k, 1) : c.hide.push(id); render(); });
  let drag = null;
  document.querySelectorAll('.blk').forEach(el => {
    el.ondragstart = e => { drag = el.dataset.b; el.classList.add('drg'); try { e.dataTransfer.setData('text/plain', drag); e.dataTransfer.effectAllowed = 'move'; } catch (x) { } };
    el.ondragend = () => { el.classList.remove('drg'); document.querySelectorAll('.blk.ovr').forEach(x => x.classList.remove('ovr')); };
    el.ondragover = e => { if (drag) { e.preventDefault(); el.classList.add('ovr'); } };
    el.ondragleave = () => el.classList.remove('ovr');
    el.ondrop = e => { e.preventDefault(); if (!drag || drag === el.dataset.b) return; const c = cfg(), a = c.order.indexOf(drag); c.order.splice(a, 1); const t = c.order.indexOf(el.dataset.b); c.order.splice(a <= t ? t + 1 : t, 0, drag); drag = null; render(); };
  });
}
function bind() {
  bindEdit();
  document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S.tab = b.dataset.t; history.replaceState(null, '', '#' + S.tab); render(); window.scrollTo(0, 0); });
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { const t = document.querySelector('.blk[data-b="' + b.dataset.go + '"]'); if (!t) return; const d = t.querySelector('details'); if (d) d.open = true; const y = t.getBoundingClientRect().top + window.scrollY - 14; window.scrollTo({ top: y, behavior: 'smooth' }); });
  if ($('#hch') && window.CR && window.CR.length) { let ci = 0; const go = i => { const n = window.CR.length; ci = (i + n) % n; const c = window.CR[ci]; $('#hck').textContent = c.k + ' · ' + c.d; $('#hch').textContent = c.h; $('#hcb').textContent = c.b; const sc = $('#hcs'); sc.textContent = c.sc; sc.className = 'hcs ' + c.r; document.querySelectorAll('.dot').forEach((d, k) => d.classList.toggle('on', k === ci)); };
    document.querySelectorAll('[data-cn]').forEach(b => b.onclick = () => go(ci + (+b.dataset.cn))); document.querySelectorAll('[data-ci]').forEach(b => b.onclick = () => go(+b.dataset.ci)); }
  document.querySelectorAll('[data-only]').forEach(b => b.onclick = () => { S.only = b.dataset.only === '1'; S.week = null; render(); });
  document.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { S.sport = b.dataset.sp; render(); });
  document.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { const ms = calMonths(), k = ms.indexOf(S.cm) + (+b.dataset.cm); if (ms[k]) { S.cm = ms[k]; S.cd = null; render(); } });
  document.querySelectorAll('.cc[data-cd]').forEach(c => { c.onclick = () => { S.cd = c.dataset.cd; render(); }; c.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); S.cd = c.dataset.cd; render(); } }; });
  fitCells(); fitDetail();
  const csp = $('#csp'); if (csp) csp.onchange = () => { S.sport = csp.value; render(); };
    document.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const ws = weeksOf(DB, S.only), k = ws.indexOf(S.week) + (+b.dataset.w); if (ws[k]) { S.week = ws[k]; render(); } });
  if (S.tab === 'difusion' && $('#fly')) {
    const f = S.fl, redraw = () => drawFlyer($('#fly')), chg = (id, key, rer) => { const e = $('#' + id); if (e) e.onchange = e.oninput = () => { f[key] = e.value; if (rer) render(); redraw(); }; };
    chg('ftipo', 'tipo', true); chg('fweek', 'week'); chg('fday', 'day'); chg('ffase', 'fase'); chg('faviso', 'aviso'); chg('fcierre', 'cierre');
    redraw();
    const name = () => `flyer-${f.tipo}-${f.week || f.day || f.fase}.png`;
    $('#fdl').onclick = () => $('#fly').toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
    $('#fsh').onclick = () => $('#fly').toBlob(async b => { const file = new File([b], name(), { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Intercarreras ELI' }); } catch (e) { } } else toast('Tu navegador no permite compartir directo: usa Descargar PNG.'); });
  }
  if (S.tab === 'difusion' && $('#drop')) {
    const d = $('#drop'), x = $('#xl'); d.onclick = () => x.click();
    x.onchange = async () => { const file = x.files[0]; if (!file) return; $('#amsg').textContent = 'Leyendo ' + file.name + '…';
      try { const nd = parseWorkbook(await readWorkbook(file)); if (!nd.sports.length) throw new Error('No encontré hojas de deportes (BM, BB, FS, VB) en ese Excel.'); const merged = { sports: nd.sports, ind: nd.ind.length ? nd.ind : DB.ind };
        S.draft = { db: merged, warn: nd.warn, changes: diffDB(DB, merged), name: file.name }; S.msg = 'Listo: revisa los cambios y publícalos.'; } catch (e) { S.draft = null; S.msg = 'No pude leer el archivo: ' + (e.message || e); }
      render(); };
    const dc = $('#disc'); if (dc) dc.onclick = () => { S.draft = null; S.msg = ''; render(); };
    const pb = $('#pub'); if (pb) pb.onclick = async () => { pb.disabled = true; pb.textContent = 'Publicando…';
      const nd = Object.assign({}, S.draft.db, { v: Date.now(), upd: new Date().toISOString(), src: S.draft.name, by: ME.email || '' });
      const r = await api({ action: 'guardar', clave: 'inter', valor: JSON.stringify(nd) });
      if (!r.ok) { pb.disabled = false; pb.textContent = 'Publicar cambios'; toast(r.error === 'sin_sesion' ? 'Tu sesión venció. Ingresa de nuevo.' : r.error === 'sin_permiso' ? 'Tu rol no puede publicar.' : 'No se pudo publicar. Revisa tu conexión.'); return; }
      DB = nd; lsSet(CK, JSON.stringify(DB)); S.draft = null; S.msg = 'Publicado. Todos verán el calendario actualizado.'; toast('Calendario actualizado.'); render(); };
  }
}
(function theme() {
  const b = $('#theme'); if (!b) return; const set = t => { document.documentElement.dataset.theme = t; lsSet('inter_theme', t); b.textContent = t === 'dark' ? '☀ Tema claro' : '☾ Tema oscuro'; };
  set(document.documentElement.dataset.theme || 'light'); b.onclick = () => set(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
})();
if (Q.get('_o')) ME.rol = 'owner';
(async function init() {
  render();
  const r = await api({ action: 'leer' }); window._roleReady = true;
  if (r && r.ok) { ME = { rol: r.rol, email: r.email }; try { const ls = r.datos && r.datos.inter_layout; if (ls) { const o = JSON.parse(ls); if (o.v > LY.v) { LY = o; lsSet(LK, ls); } } } catch (e) { } try { const s = r.datos && r.datos.inter; if (s) { const o = JSON.parse(s); if (o.v > DB.v) { DB = o; lsSet(CK, s); } } } catch (e) { } render(); } else if (S.tab === 'difusion') render();
})();
