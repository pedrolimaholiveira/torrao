// Inventário, criação e objetos que se usam. O servidor confere tudo, então ninguém cria do nada.
import { ALT, BLOCOS, id } from './mundo.js';
import { come, semeia, vidaDe } from './vila.js';
import { ARMAS, DA, MATERIAIS, MONTARIAS, RECEITAS, SEMENTES, invVazio } from './visual.js';
import { blocoDoMundo, ganha } from './aventura.js';

const num = (o, chaves) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => chaves(k) && Number.isInteger(v) && v > 0));
export function carrega(j, salvo) { const v = salvo || invVazio(); j.inv = { mat: num(v.mat, (k) => k in MATERIAIS), obj: num(v.obj, (k) => SEMENTES.includes(k) || RECEITAS.some((r) => r.faz === k)), animais: (Array.isArray(v.animais) ? v.animais : []).filter((n) => MONTARIAS[n]?.doma), armas: (Array.isArray(v.armas) ? v.armas : []).filter((n) => ARMAS[n]?.feita) }; j.casa = null; }
export const mostra = (w, j, ganho) => w.av.manda(j.ws, { t: 'inv', ...j.inv, casa: j.casa, ganho });
export const soma = (o, k, n) => { o[k] = Math.min(9999, (o[k] || 0) + n); if (o[k] <= 0) delete o[k]; };
export function da(w, j, mat, n) { soma(j.inv.mat, mat, n); w.sujo = true; mostra(w, j, { [MATERIAIS[mat]]: n }); }
export function colhe(w, j, b) { const m = DA[BLOCOS[b].nome]; if (m) da(w, j, m, j.inv.obj.Picareta ? 2 : 1); if (b === id.Mato || b === id.Flor) semeia(w, j); }
export const daAlgo = (b) => BLOCOS[b].nome in DA;
export function devolve(w, j, b) { const o = BLOCOS[b].objeto; soma(j.inv.obj, o, 1); mostra(w, j, { [o]: 1 }); }
export const temObjeto = (j, b) => (j.inv.obj[BLOCOS[b].objeto] || 0) > 0;
export function gasta(w, j, b) { soma(j.inv.obj, BLOCOS[b].objeto, -1); mostra(w, j); }

function pertoDe(w, j, qual) { const [x, y, z] = j.p.map(Math.floor); for (let a = -5; a <= 5; a++) for (let c = -5; c <= 5; c++) for (let k = -3; k <= 4; k++) if (y + k > 0 && y + k < ALT && blocoDoMundo(w, x + a, y + k, z + c) === qual) return true; return false; }
export function cria(w, j, n) {
  const r = Number.isInteger(n) && RECEITAS[n]; if (!r || !j.p) return; const diz = (texto) => w.av.manda(j.ws, { t: 'erro', texto });
  if (r.arma && j.inv.armas.includes(r.arma) || r.unico && j.inv.obj[r.faz]) return diz('Você já tem ' + r.faz + '.');
  for (const [m, q] of Object.entries(r.custo)) if ((j.inv.mat[m] || 0) < q) return diz('Falta ' + MATERIAIS[m].toLowerCase() + '.');
  if (r.grupo === 'Comidas' ? !pertoDe(w, j, id['Fogão a lenha']) : !r.solta && !pertoDe(w, j, id.Bancada)) return diz(r.grupo === 'Comidas' ? 'Chegue perto de um fogão a lenha para cozinhar.' : 'Chegue perto de uma bancada para criar isto.');
  for (const [m, q] of Object.entries(r.custo)) soma(j.inv.mat, m, -q);
  if (r.arma) j.inv.armas.push(r.arma); else soma(j.inv.obj, r.faz, 1);
  w.sujo = true; mostra(w, j, { [r.faz]: 1 }); w.av.manda(j.ws, { t: 'criou', n }); ganha(w, j, r.grupo === 'Armas' ? 20 : r.grupo === 'Comidas' ? 8 : 4);
}
export function curativo(w, j) { const mx = vidaDe(w, j); if (!j.inv.obj.Curativo || j.vida <= 0 || j.vida >= mx) return; soma(j.inv.obj, 'Curativo', -1); j.vida = Math.min(mx, j.vida + 10); w.sujo = true; w.av.manda(j.ws, { t: 'vida', v: j.vida }); mostra(w, j); }

const chaveBau = (m) => [m.x, m.y, m.z].join();
const longe = (j, m) => !j.p || ![m.x, m.y, m.z].every(Number.isInteger) || m.y < 1 || m.y >= ALT || Math.hypot(j.p[0] - m.x - .5, j.p[1] + 1 - m.y, j.p[2] - m.z - .5) > 8;
export const bauCheio = (w, x, y, z) => Object.keys(w.baus[[x, y, z].join()] || {}).length > 0;
export function apagaBau(w, x, y, z) { delete w.baus[[x, y, z].join()]; }
function mostraBau(w, m, alvo) { const k = chaveBau(m), msg = { t: 'bau', x: m.x, y: m.y, z: m.z, itens: w.baus[k] || {} }; if (alvo) w.av.manda(alvo.ws, msg); else for (const o of w.on.values()) if (o.bau === k) w.av.manda(o.ws, msg); }
export function usa(w, j, m, poe, dia) {
  if (longe(j, m)) return; const { x, y, z } = m, b = blocoDoMundo(w, x, y, z), B = BLOCOS[b]; if (!B?.usa) return;
  if (B.cultivo) return come.colhe(w, j, m, b, poe);
  if (B.porta) {
    const base = b - B.porta.parte, y0 = y - B.porta.parte, novo = base + (B.porta.aberta ? -2 : 2);
    if (B.porta.aberta) for (const o of w.on.values()) if (o.p && o.p[0] > x - .28 && o.p[0] < x + 1.28 && o.p[2] > z - .28 && o.p[2] < z + 1.28 && o.p[1] > y0 - 1.6 && o.p[1] < y0 + 1.9) return w.av.manda(j.ws, { t: 'erro', texto: 'Tem alguém no meio da porta.' });
    poe(x, y0, z, novo); poe(x, y0 + 1, z, novo + 1);
  } else if (B.objeto === 'Luminária') poe(x, y, z, b === id['Luminária'] ? id['Luminária apagada'] : id['Luminária']);
  else if (B.objeto === 'Baú') { j.bau = chaveBau(m); mostraBau(w, m, j); }
  else if (B.objeto === 'Esteira') {
    j.casa = [x + .5, y + .12, z + .5]; w.sujo = true; mostra(w, j); const t = (Date.now() - w.inicio) % dia / dia;
    if (t > .63) { w.inicio -= Math.round((1.02 - t) * dia); const agora = Date.now() - w.inicio; w.av.todos(w, { t: 'hora', hora: agora % dia, total: agora }); w.av.todos(w, { t: 'chat', texto: `${j.nome} descansou e o dia nasceu.` }); }
    else w.av.manda(j.ws, { t: 'chat', texto: 'Esta é a sua casa agora. De noite, descansar faz amanhecer.' });
  }
}
export function mexeBau(w, j, m) {
  if (longe(j, m) || blocoDoMundo(w, m.x, m.y, m.z) !== id['Baú'] || !(m.mat in MATERIAIS) || !Number.isInteger(m.q) || !m.q) return;
  const b = w.baus[chaveBau(m)] ||= {}, q = m.q > 0 ? Math.min(m.q, j.inv.mat[m.mat] || 0) : -Math.min(-m.q, b[m.mat] || 0); if (!q) return;
  soma(b, m.mat, q); soma(j.inv.mat, m.mat, -q); if (!Object.keys(b).length) delete w.baus[chaveBau(m)]; w.sujo = true; mostra(w, j); mostraBau(w, m);
}
