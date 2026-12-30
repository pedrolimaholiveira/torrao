// Fazenda, comida, moradores, bichos soltos e projetos da estação.
import { ALT, BLOCOS, ESTACAO, OBRAS, PASSO, id, planetaDe } from './mundo.js';
import { COLHEITA, MATERIAIS, MONTARIAS, MORADORES, PROJETOS, RECEITAS, SEMENTES, nivelDe, vidaMax } from './visual.js';
import { blocoDoMundo as bloco, chao, ganha, gerador } from './aventura.js';
import { da, mostra, soma } from './oficina.js';

const CRESCE = 80000, sorte = (n) => Math.floor(Math.random() * n), obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
export function prepara(w, d) { d = obj(d); w.plantas = new Map(Object.entries(obj(d.plantas)).filter(([, t]) => Number.isFinite(t))); w.mor = obj(d.mor); w.obras = obj(d.obras); w.fauna = new Map(); w.proxF = 1; w.tique = 0; }
export const guarda = (w) => ({ plantas: Object.fromEntries(w.plantas), mor: w.mor, obras: w.obras });
export const temObra = (w, n) => { const p = PROJETOS.find((q) => q.nome === n), t = w.obras?.[n] || {}; return Object.entries(p.custo).every(([m, q]) => (t[m] || 0) >= q); };
export const vidaDe = (w, j) => vidaMax(nivelDe(j.xp).n) + (temObra(w, 'Enfermaria') ? 6 : 0);
export function chega(w, j) { j.ef ||= {}; w.av.manda(j.ws, obras(w)); }
const muda = (w, x, y, z, b) => { const k = (x >> 4) + ',' + (z >> 4), i = y * 256 + (z & 15) * 16 + (x & 15); let e = w.edicoes.get(k); if (!e) w.edicoes.set(k, e = new Map()); if (!e.has(i)) w.n++; e.set(i, b); w.sujo = true; w.av.todos(w, { t: 'bloco', x, y, z, b }); };

// ---------- plantar e colher ----------
export const planta = (w, x, y, z) => { w.plantas.set([x, y, z].join(), Date.now()); };
export const arranca = (w, x, y, z) => { w.plantas.delete([x, y, z].join()); };
export function semeia(w, j) { if (Math.random() > .34) return; const s = SEMENTES[sorte(4)]; soma(j.inv.obj, s, 1); mostra(w, j, { [s]: 1 }); }
export function cresce(w, agora) { // o tempo conta mesmo com o jogo fechado
  if (++w.tique % 10) return;
  for (const [k, t] of w.plantas) { const [x, y, z] = k.split(',').map(Number), b = bloco(w, x, y, z), c = BLOCOS[b].cultivo; if (!c) { w.plantas.delete(k); continue; } const e = Math.min(2, Math.floor((agora - t) / (planetaDe(x) === ESTACAO && temObra(w, 'Estufa') ? CRESCE / 2 : CRESCE))); if (e > c.e) muda(w, x, y, z, b - c.e + e); }
}
function comer(w, j, r) {
  const agora = Date.now(); j.ef ||= {}; if (r.cura) { j.vida = Math.min(vidaDe(w, j), j.vida + r.cura); w.av.manda(j.ws, { t: 'vida', v: j.vida }); }
  for (const [k, s] of Object.entries(r.efeito || {})) j.ef[k] = Math.max(j.ef[k] || 0, agora + s * 1000);
  w.av.manda(j.ws, { t: 'efeitos', ef: Object.fromEntries(Object.entries(j.ef).map(([k, t]) => [k, Math.max(0, t - agora)])) });
}
export const come = {
  usa(w, j, faz) {
    const r = RECEITAS.find((q) => q.faz === faz && q.grupo === 'Comidas'); if (!r || !j.p || j.vida <= 0 || !j.inv.obj[r.faz]) return; soma(j.inv.obj, r.faz, -1); w.sujo = true; mostra(w, j);
    for (const o of w.on.values()) if (o === j || r.turma && o.p && o.vida > 0 && Math.hypot(o.p[0] - j.p[0], o.p[2] - j.p[2]) < 15) { comer(w, o, r); if (o !== j) w.av.manda(o.ws, { t: 'chat', texto: `${j.nome} dividiu um banquete com você!` }); }
  },
  colhe(w, j, m, b, poe) { const c = BLOCOS[b].cultivo; if (c.e < 2) return; poe(m.x, m.y, m.z, b - 2); planta(w, m.x, m.y, m.z); da(w, j, COLHEITA[c.k], 2 + sorte(2)); if (Math.random() < .5) { soma(j.inv.obj, SEMENTES[c.k], 1); mostra(w, j, { [SEMENTES[c.k]]: 1 }); } ganha(w, j, 2); },
};

// ---------- moradores ----------
const QUANTO = { cristal: 4, brasa: 3, caco: 6, milho: 5, morango: 5, abobora: 3, cenoura: 4 };
function ficha(w, i) { const f = w.mor[i] ||= { n: 0 }; if (!f.pede || !(f.pede.m in MATERIAIS)) { const l = MORADORES[i].pede.filter((m) => m !== f.pede?.m); const m = l[sorte(l.length)]; f.pede = { m, q: (QUANTO[m] || 10) + Math.min(12, Math.floor(f.n / 2) * (QUANTO[m] ? 1 : 2)) }; w.sujo = true; } return f; }
const perto = (w, j, i) => { const p = Number.isInteger(i) && MORADORES[i] && gerador(w).moradores()[i]; return p && j.p && Math.hypot(j.p[0] - p[0], j.p[2] - p[2]) < 7; };
export function fala(w, j, i, extra) { if (!perto(w, j, i)) return; const f = ficha(w, i), M = MORADORES[i]; w.av.manda(j.ws, { t: 'morador', i, fala: extra || M.falas[(j.papo = (j.papo ?? sorte(4)) + 1) % M.falas.length], pede: f.pede, n: f.n }); }
export function favor(w, j, i) {
  if (!perto(w, j, i)) return; const f = ficha(w, i), { m, q } = f.pede; if ((j.inv.mat[m] || 0) < q) return w.av.manda(j.ws, { t: 'erro', texto: `Falta ${MATERIAIS[m].toLowerCase()}: você tem ${j.inv.mat[m] || 0} de ${q}.` });
  soma(j.inv.mat, m, -q); f.n++; let novo; do { novo = MORADORES[i].pede[sorte(MORADORES[i].pede.length)]; } while (novo === m); f.pede = { m: novo, q: (QUANTO[novo] || 10) + Math.min(12, Math.floor(f.n / 2) * (QUANTO[novo] ? 1 : 2)) };
  const s = SEMENTES[sorte(4)], premio = f.n % 5 === 0 ? ['cristal', 6] : [['caco', 4], ['cristal', 2], ['brasa', 2]][sorte(3)]; soma(j.inv.obj, s, 2); soma(j.inv.mat, premio[0], premio[1]); w.sujo = true; mostra(w, j, { [s]: 2, [MATERIAIS[premio[0]]]: premio[1] }); const xp = 25 + f.n * 3; ganha(w, j, xp);
  w.av.todos(w, { t: 'chat', texto: `${j.nome} ajudou ${MORADORES[i].nome}.` }); fala(w, j, i, f.n % 5 === 0 ? 'Você já me ajudou tanto! Fique com este presente especial.' : `Muito obrigado, ${j.nome}! Tome, é de coração.`);
}
export function troca(w, j, i, n) {
  const t = perto(w, j, i) && Number.isInteger(n) && MORADORES[i].trocas[n]; if (!t) return; const [da_, recebe] = t; for (const [m, q] of Object.entries(da_)) if ((j.inv.mat[m] || 0) < q) return w.av.manda(j.ws, { t: 'erro', texto: 'Falta ' + MATERIAIS[m].toLowerCase() + ' para esta troca.' });
  for (const [m, q] of Object.entries(da_)) soma(j.inv.mat, m, -q); const g = {}; for (const [m, q] of Object.entries(recebe)) { soma(m in MATERIAIS ? j.inv.mat : j.inv.obj, m, q); g[MATERIAIS[m] || m] = q; } w.sujo = true; mostra(w, j, g);
}

// ---------- bichos soltos ----------
const BICHOS = MONTARIAS.map((m, i) => (m.doma ? i : 0)).filter(Boolean);
export function faunaPasso(w, vivos, dt) {
  const F = w.fauna, casa = vivos.filter((j) => planetaDe(j.p[0]) === 0), agora = Date.now(), d = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]); if (!casa.length) { F.clear(); return; }
  for (const j of casa) if (F.size < 14 && Math.random() < dt * .3 && [...F.values()].filter((b) => d(b.p, j.p) < 45).length < 3) { const a = Math.random() * 6.283, r = 16 + Math.random() * 12, x = j.p[0] + Math.cos(a) * r, z = j.p[2] + Math.sin(a) * r, y = chao(w, x, z, j.p[1] + 4); if (y !== null && ['Capim', 'Areia', 'Barro rachado'].includes(BLOCOS[bloco(w, Math.floor(x), y - 1, Math.floor(z))].nome)) F.set(w.proxF, { id: w.proxF++, n: BICHOS[sorte(3)], p: [x, y, z], yaw: a, ate: 0, anda: false, come: {} }); }
  for (const b of F.values()) {
    if (!casa.some((j) => d(j.p, b.p) < 60)) { F.delete(b.id); continue; }
    if (agora > b.ate) { b.anda = Math.random() < .6; b.yaw += (Math.random() - .5) * 2.4; b.ate = agora + 1500 + Math.random() * 3500; }
    if (!b.anda) continue; const v = 1.5 * dt, x = b.p[0] - Math.sin(b.yaw) * v, z = b.p[2] - Math.cos(b.yaw) * v, y = chao(w, x, z, b.p[1]); if (y === null || Math.abs(y - b.p[1]) > 1.1 || bloco(w, Math.floor(x), y, Math.floor(z)) === id['Água']) { b.yaw += 1.7; continue; } b.p = [x, y, z];
  }
  if (w.tique % 2) return; const q = (v) => Math.round(v * 100) / 100, l = [...F.values()].map((b) => [b.id, b.n, ...b.p.map(q), q(b.yaw)]); for (const j of casa) w.av.manda(j.ws, { t: 'fauna', l });
}
export function alimenta(w, j, i) {
  const b = w.fauna.get(i); if (!b || !j.p || Math.hypot(j.p[0] - b.p[0], j.p[2] - b.p[2]) > 5) return; const M = MONTARIAS[b.n]; if (j.inv.animais.includes(b.n)) return w.av.manda(j.ws, { t: 'erro', texto: `Você já tem uma ${M.nome.toLowerCase()} amiga. Ela está em Montar.` });
  if (!(j.inv.mat[M.doma] > 0)) return w.av.manda(j.ws, { t: 'erro', texto: `${M.nome} gosta de ${MATERIAIS[M.doma].toLowerCase()}. Plante um pouco!` });
  soma(j.inv.mat, M.doma, -1); b.anda = false; b.ate = Date.now() + 9000; const n = b.come[j.id] = (b.come[j.id] || 0) + 1; w.sujo = true; if (n >= 3) { j.inv.animais.push(b.n); w.fauna.delete(i); ganha(w, j, 30); w.av.todos(w, { t: 'chat', texto: `${j.nome} fez amizade com uma ${M.nome.toLowerCase()}!` }); }
  mostra(w, j); w.av.manda(j.ws, { t: 'comeu', id: i, n, p: b.p, bicho: b.n });
}

// ---------- projetos da estação ----------
const obras = (w) => ({ t: 'obras', tem: w.obras });
export function doa(w, j, n, mat) {
  const P = Number.isInteger(n) && PROJETOS[n]; if (!P || !j.p || planetaDe(j.p[0]) !== ESTACAO || !Object.hasOwn(P.custo, mat)) return; const t = w.obras[P.nome] ||= {}, q = Math.min(P.custo[mat] - (t[mat] || 0), j.inv.mat[mat] || 0); if (q <= 0) return;
  const antes = temObra(w, P.nome); t[mat] = (t[mat] || 0) + q; soma(j.inv.mat, mat, -q); w.sujo = true; mostra(w, j); ganha(w, j, Math.ceil(q / 2)); w.av.todos(w, obras(w));
  if (!antes && temObra(w, P.nome)) { const [i, k] = OBRAS[n], x = ESTACAO * PASSO + i, y = 27, B = [['Vidro', 'Folhas'], ['Cal branca', 'Rosa antigo'], ['Casco', 'Painel'], ['Casco laranja', 'Brasa']][n].map((q) => id[q]); for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (let h = 0; h < 4; h++) if (h < 3 || !(a && c)) muda(w, x + a, y + h, k + c, a || c ? (h === 1 && !(a && c) ? B[1] : B[0]) : B[1]); w.av.todos(w, { t: 'feito', texto: `Projeto pronto: ${P.nome}! ${P.frase}.` }); for (const o of w.on.values()) ganha(w, o, 80); }
}
