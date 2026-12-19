/* ===== lógica pura (sin DOM): se usa en la página y en las pruebas ===== */
const SPORT = {
  BM: { id: 'BM', name: 'Balonmano', color: '#3b86e8', win: 2, draw: 1, unit: 'goles', rules: ['14 jugadores, 7 en cancha', 'Máximo 4 de un mismo sexo en cancha', '2 tiempos de 10 min · descanso 5 min', '1 tiempo muerto por tiempo', 'Empate: 3 lanzamientos de 7 metros por equipo'] },
  BB: { id: 'BB', name: 'Básquetbol', color: '#e5483f', win: 2, draw: 1, unit: 'puntos', rules: ['14 jugadores, 5 en cancha', 'Máximo 3 de un mismo sexo en cancha', '2 tiempos de 10 min · descanso 5 min', '1 tiempo muerto por tiempo', 'Empate: 1 tiempo extra de 5 min'] },
  FS: { id: 'FS', name: 'Futsal', color: '#f2b01e', win: 3, draw: 1, unit: 'goles', rules: ['14 jugadores, 5 en cancha', 'Máximo 3 de un mismo sexo en cancha', '2 tiempos de 15 min · descanso 5 min', '1 tiempo muerto por tiempo', 'Empate: tiempo extra de 5 min + 3 penales'] },
  VB: { id: 'VB', name: 'Vóleibol', color: '#2fb36a', win: 2, draw: 0, unit: 'sets', rules: ['14 jugadores, 6 en cancha', 'Máximo 4 de un mismo sexo en cancha', 'Al mejor de 3 sets (1° y 2° a 21 pts, 3° a 15)', '1 tiempo muerto por set', 'No hay entrada en calor en pista'] },
  AT: { id: 'AT', name: 'Atletismo', color: '#a878ff' },
  NA: { id: 'NA', name: 'Natación', color: '#22bcd8' }
};
const TEAM_SPORTS = ['BM', 'BB', 'FS', 'VB'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const DIAS_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const fmtD = s => { const d = pd(s); return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} ${MESES[d.getUTCMonth()]}`; };
const fmtDL = s => { const d = pd(s); return `${DIAS_L[d.getUTCDay()]} ${d.getUTCDate()} ${MESES[d.getUTCMonth()]}.`; };
const mondayOf = s => { const d = pd(s), k = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - k); return d.toISOString().slice(0, 10); };
const addDays = (s, n) => { const d = pd(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const weekLabel = mon => { const a = pd(mon), b = pd(addDays(mon, 6)); const A = `${a.getUTCDate()}${a.getUTCMonth() === b.getUTCMonth() ? '' : ' ' + MESES[a.getUTCMonth()] + '.'}`; return `${A} – ${b.getUTCDate()} ${MESES[b.getUTCMonth()]}. ${b.getUTCFullYear()}`; };
const isELI = n => /el[eé]ctrica/i.test(n || '');
/* quita el prefijo de cruce: "1A Ing. X", "1 GI ICCC", "Gan 8vos I Mecánica", "Ganador Semi II IQAB" */
function cleanTeam(n) {
  let s = String(n || '').replace(/\s+/g, ' ').trim();
  s = s.replace(/^Gan(?:ador)?\s+(?:8vos|4tos|Semi|Semis)\s+(?:IV|III|II|I)\s+/i, '');
  s = s.replace(/^[123]\s+G(?:I|II)\s+/, '');
  s = s.replace(/^[123][A-D]\s+/, '');
  return s.trim();
}
function seedOf(n) {
  const s = String(n || '').replace(/\s+/g, ' ').trim(); let m;
  if ((m = /^(Gan(?:ador)?\s+(?:8vos|4tos|Semi|Semis)\s+(?:IV|III|II|I))\s+/i.exec(s))) return m[1].replace(/^Gan(?!ador)/i, 'Gan.');
  if ((m = /^([123]\s+G(?:I|II))\s+/.exec(s))) return m[1].replace(/\s+/, '° ');
  if ((m = /^([123])([A-D])\s+/.exec(s))) return m[1] + '° Gr. ' + m[2];
  return '';
}
const parseS = v => { if (v === null || v === undefined || v === '') return null; if (typeof v === 'number') return { g: v, p: null }; const m = /^(\d+)\s*(?:\((\d+)\))?$/.exec(String(v).trim()); return m ? { g: +m[1], p: m[2] === undefined ? null : +m[2] } : null; };
function info(m) {
  const a = parseS(m.as), b = parseS(m.bs);
  const bye = !m.b || /^bye$/i.test(String(m.a).trim()) || /^bye$/i.test(String(m.b).trim()) || /bye/i.test(String(m.as)) || /bye/i.test(String(m.bs));
  if (bye) return { played: false, bye: true, win: null };
  if (!a || !b) return { played: false, win: null };
  let win = null;
  if (a.g !== b.g) win = a.g > b.g ? 'a' : 'b';
  else if (a.p !== null && b.p !== null && a.p !== b.p) win = a.p > b.p ? 'a' : 'b';
  return { played: true, a, b, win, pen: a.g === b.g && a.p !== null && b.p !== null };
}
const phaseKind = fa => { const s = String(fa || '').trim().toLowerCase(); if (s === 'grupos') return 'grupos'; if (/grupos oro/.test(s)) return 'oro'; if (/octavos/.test(s)) return 'octavos'; if (/cuartos/.test(s)) return 'cuartos'; if (/semi/.test(s)) return 'semi'; if (/final/.test(s)) return 'final'; return 'otro'; };
const PHASE_NAME = { grupos: 'Fase de grupos', oro: 'Grupos Oro', octavos: 'Octavos de final', cuartos: 'Cuartos de final', semi: 'Semifinal', final: 'Final', otro: '' };
const PHASE_ORDER = ['grupos', 'oro', 'octavos', 'cuartos', 'semi', 'final'];
const sportOf = (DB, id) => DB.sports.find(s => s.id === id);

/* ---- tablas de posiciones ---- */
function standings(sp, kind) {
  const def = SPORT[sp.id], groups = {};
  sp.matches.filter(m => phaseKind(m.fa) === kind).forEach(m => { (groups[m.g] = groups[m.g] || []).push(m); });
  const out = {};
  Object.keys(groups).forEach(g => {
    const ms = groups[g], T = {};
    const row = n => T[n] || (T[n] = { team: n, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 });
    ms.forEach(m => { row(cleanTeam(m.a)); row(cleanTeam(m.b)); });
    const played = ms.map(m => ({ m, i: info(m) })).filter(x => x.i.played);
    played.forEach(({ m, i }) => {
      const A = row(cleanTeam(m.a)), B = row(cleanTeam(m.b));
      A.pj++; B.pj++; A.gf += i.a.g; A.gc += i.b.g; B.gf += i.b.g; B.gc += i.a.g;
      if (i.a.g === i.b.g) { A.pe++; B.pe++; A.pts += def.draw; B.pts += def.draw; }
      else if (i.a.g > i.b.g) { A.pg++; B.pp++; A.pts += def.win; } else { B.pg++; A.pp++; B.pts += def.win; }
    });
    const rows = Object.values(T); rows.forEach(r => r.dg = r.gf - r.gc);
    /* sistema olímpico: puntos → mini-liga entre empatados → diferencia general */
    const mini = (names) => {
      const S = {}; names.forEach(n => S[n] = { pts: 0, dg: 0, gf: 0 });
      played.forEach(({ m, i }) => { const a = cleanTeam(m.a), b = cleanTeam(m.b); if (!S[a] || !S[b]) return; S[a].gf += i.a.g; S[b].gf += i.b.g; S[a].dg += i.a.g - i.b.g; S[b].dg += i.b.g - i.a.g; if (i.a.g === i.b.g) { S[a].pts += def.draw; S[b].pts += def.draw; } else if (i.a.g > i.b.g) S[a].pts += def.win; else S[b].pts += def.win; });
      return S;
    };
    rows.sort((x, y) => y.pts - x.pts);
    const sorted = []; let i0 = 0;
    while (i0 < rows.length) {
      let j = i0; while (j < rows.length && rows[j].pts === rows[i0].pts) j++;
      const tied = rows.slice(i0, j);
      if (tied.length > 1) { const S = mini(tied.map(r => r.team)); tied.sort((x, y) => (S[y.team].pts - S[x.team].pts) || (S[y.team].dg - S[x.team].dg) || (S[y.team].gf - S[x.team].gf) || (y.dg - x.dg) || (y.gf - x.gf)); }
      sorted.push(...tied); i0 = j;
    }
    sorted.forEach((r, k) => r.pos = k + 1);
    out[g] = sorted;
  });
  return out;
}

/* ---- partidos de ELI y estado en cada deporte ---- */
const cmpM = (x, y) => (x.f + (x.h || '99:99')) < (y.f + (y.h || '99:99')) ? -1 : 1;
const eliMatches = sp => sp.matches.filter(m => isELI(m.a) || isELI(m.b)).sort(cmpM);
function eliView(m) { /* resultado desde el punto de vista de ELI */
  const i = info(m), eliA = isELI(m.a), rival = cleanTeam(eliA ? m.b : m.a);
  if (!i.played) return { played: false, rival, bye: i.bye };
  const me = eliA ? i.a : i.b, ot = eliA ? i.b : i.a;
  const res = i.win === null ? 'E' : ((i.win === 'a') === eliA ? 'G' : 'P');
  return { played: true, rival, me: me.g, ot: ot.g, meP: me.p, otP: ot.p, pen: i.pen, res };
}
function eliStatus(sp) {
  const ms = eliMatches(sp); if (!ms.length) return { text: 'Sin participación', tone: 'off' };
  const next = ms.find(m => !info(m).played && !info(m).bye);
  if (next) return { text: 'Próximo: ' + (PHASE_NAME[phaseKind(next.fa)] || next.fa), tone: 'on', next };
  const last = ms.filter(m => info(m).played).pop(); if (!last) return { text: 'Sin partidos jugados', tone: 'off' };
  const v = eliView(last), k = phaseKind(last.fa), nm = PHASE_NAME[k] || last.fa;
  if (k === 'final') return v.res === 'G' ? { text: '¡Campeón!', tone: 'gold' } : { text: 'Subcampeón', tone: 'silver' };
  if (k === 'semi' && v.res === 'G') return { text: 'Finalista', tone: 'on' };
  if (k === 'grupos' || k === 'oro') return { text: 'Eliminado en ' + nm, tone: 'out' };
  return { text: v.res === 'G' ? 'Avanzó de ' + nm : 'Eliminado en ' + nm, tone: v.res === 'G' ? 'on' : 'out' };
}
function eliRecord(DB) {
  const r = { pj: 0, g: 0, e: 0, p: 0 };
  DB.sports.forEach(sp => eliMatches(sp).forEach(m => { const v = eliView(m); if (!v.played) return; r.pj++; if (v.res === 'G') r.g++; else if (v.res === 'E') r.e++; else r.p++; }));
  return r;
}
const finalOf = sp => sp.matches.find(m => phaseKind(m.fa) === 'final');
function weeksOf(DB, eliOnly) {
  const set = new Set();
  DB.sports.forEach(sp => sp.matches.forEach(m => { if (m.f && (!eliOnly || isELI(m.a) || isELI(m.b))) set.add(mondayOf(m.f)); }));
  if (!eliOnly) (DB.ind || []).forEach(s => s.events.forEach(e => set.add(mondayOf(e.f))));
  return [...set].sort();
}

/* ---- diferencias entre dos versiones del calendario ---- */
function diffDB(oldDB, newDB) {
  const ch = [], key = (s, m) => s + '#' + m.n;
  const label = (sid, m) => `${SPORT[sid].name} · ${cleanTeam(m.a)} vs ${cleanTeam(m.b) || '—'}`;
  const sc = m => (m.as === undefined && m.bs === undefined) ? '—' : `${m.as ?? ''}–${m.bs ?? ''}`;
  newDB.sports.forEach(ns => {
    const os = oldDB.sports.find(s => s.id === ns.id), O = {}; (os ? os.matches : []).forEach(m => O[key(ns.id, m)] = m);
    ns.matches.forEach(m => {
      const o = O[key(ns.id, m)]; delete O[key(ns.id, m)];
      if (!o) { ch.push({ t: 'nuevo', sport: ns.id, text: `Partido nuevo: ${label(ns.id, m)} (${fmtD(m.f)} ${m.h || ''})` }); return; }
      const d = [];
      if (o.f !== m.f || o.h !== m.h) d.push(`fecha/hora ${fmtD(o.f)} ${o.h || '—'} → ${fmtD(m.f)} ${m.h || '—'}`);
      if (o.r !== m.r) d.push(`recinto ${o.r} → ${m.r}`);
      if (o.a !== m.a || o.b !== m.b) d.push(`equipos ${cleanTeam(o.a)} vs ${cleanTeam(o.b)} → ${cleanTeam(m.a)} vs ${cleanTeam(m.b)}`);
      if (sc(o) !== sc(m)) d.push(`resultado ${sc(o)} → ${sc(m)}`);
      if (d.length) ch.push({ t: /fecha|recinto/.test(d.join()) && sc(o) === sc(m) ? 'repro' : 'cambio', sport: ns.id, text: `${label(ns.id, m)}: ${d.join('; ')}` });
    });
    Object.values(O).forEach(m => ch.push({ t: 'quitado', sport: ns.id, text: `Partido quitado: ${label(ns.id, m)}` }));
  });
  (newDB.ind || []).forEach(ni => {
    const oi = (oldDB.ind || []).find(s => s.id === ni.id);
    const a = JSON.stringify(oi ? oi.events : []), b = JSON.stringify(ni.events);
    if (a !== b) ch.push({ t: 'cambio', sport: ni.id, text: `${SPORT[ni.id].name}: programa actualizado` });
  });
  return ch;
}
if (typeof module !== 'undefined') module.exports = { SPORT, parseS, info, standings, cleanTeam, seedOf, eliMatches, eliView, eliStatus, eliRecord, phaseKind, diffDB, isELI, mondayOf, weeksOf, finalOf };
