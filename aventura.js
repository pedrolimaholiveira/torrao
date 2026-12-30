// Monstros, vida, coleta e missões. Tudo é decidido aqui, no servidor, para todos verem a mesma coisa.
import { ARMAS, nivelDe, vidaMax } from './visual.js';
import { ALT, PASSO, PLANETAS, planetaDe, solido, indice, criaGerador } from './mundo.js';

const TIPOS = { caqueiro: { vida: 12, dano: 3, vel: 2.7 }, pires: { vida: 8, dano: 2, vel: 4.2 }, chefe: { vida: 280, dano: 5, vel: 2.1 } };
export const META = { cristais: 3, brasas: 3, cacos: 10 };
const LONGE = 46, dist = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const vazio = () => ({ viagem: 0, cristais: [], brasas: [], cacos: 0, chefe: 0, exp: null });

export function prepara(w, salvo, todos, manda) {
  const m = salvo && typeof salvo === 'object' ? { ...vazio(), ...salvo } : vazio();
  w.av = { m, bichos: new Map(), prox: 1, cache: new Map(), circulos: [], descanso: 0, ger: null, todos, manda };
}
const ger = (w) => (w.av.ger ||= criaGerador(w.semente));
function bloco(w, x, y, z) {
  if (y < 0) return 3; if (y >= ALT) return 0;
  const cx = x >> 4, cz = z >> 4, k = cx + ',' + cz, i = indice(x & 15, y, z & 15), e = w.edicoes.get(k); if (e?.has(i)) return e.get(i);
  const c = w.av.cache; let d = c.get(k); if (!d) { if (c.size > 90) c.delete(c.keys().next().value); c.set(k, d = ger(w).pedaco(cx, cz)); } return d[i];
}
export const blocoDoMundo = bloco;
function chao(w, x, z, y) { // altura livre mais próxima de y, ou null
  x = Math.floor(x); z = Math.floor(z);
  for (let j = Math.min(ALT - 3, Math.floor(y) + 2); j > Math.max(1, y - 7); j--) if (solido[bloco(w, x, j - 1, z)] && !solido[bloco(w, x, j, z)] && !solido[bloco(w, x, j + 1, z)]) return j;
  return null;
}
function etapa(m) { return !m.viagem ? 0 : m.cristais.length < META.cristais ? 1 : m.brasas.length < META.brasas ? 2 : m.cacos < META.cacos ? 3 : !m.chefe ? 4 : 5; }
// ---------- expedições: depois da história, sempre há uma nova ----------
const sorteia = (n) => Math.floor(Math.random() * n);
function terreno(w, x, z) { for (let y = ALT - 4; y > 6; y--) if (solido[bloco(w, x, y - 1, z)] && !solido[bloco(w, x, y, z)]) return y; return null; }
function novaExpedicao(w) {
  const m = w.av.m, n = (m.exp?.n || 0) + 1, antes = m.exp; let tipo = n % 4 === 0 ? 'chefe' : n % 2 ? 'sinais' : 'caca', planeta = tipo === 'chefe' ? 1 : tipo === 'caca' ? [1, 3][sorteia(2)] : 1 + sorteia(3); if (tipo === 'sinais' && antes?.planeta === planeta) planeta = planeta % 3 + 1;
  const e = { n, tipo, planeta, feito: 0, alvo: tipo === 'caca' ? Math.min(30, 6 + n) : tipo === 'chefe' ? 1 : Math.min(7, 3 + Math.floor(n / 4)), pontos: [] };
  if (tipo === 'sinais') { const g = Math.random() * 6.283; for (let i = 0, t = 0; i < e.alvo && t < 60; t++) { const a = g + i * 2.4 + Math.random() * .8, r = 45 + i * 16 + Math.random() * 30 + Math.min(120, n * 5), x = Math.floor(planeta * PASSO + Math.cos(a) * r), z = Math.floor(Math.sin(a) * r), y = terreno(w, x, z); if (y !== null && y > 12) { e.pontos.push([x + .5, y + .01, z + .5]); i++; } } e.alvo = e.pontos.length; }
  m.exp = e; w.av.descanso = 0;
}
const NOMES = { sinais: 'Sinais perdidos', caca: 'Caçada', chefe: 'A volta de Dona Louça' };
function progride(w, q = 1) { const e = w.av.m.exp; e.feito = Math.min(e.alvo, e.feito + q); if (e.feito < e.alvo) return avanca(w, ''); const xp = 60 + e.n * 15; for (const j of w.on.values()) ganha(w, j, xp); const n = e.n; novaExpedicao(w); avanca(w, `Expedição ${n} concluída! +${xp} de experiência. Próxima: ${NOMES[w.av.m.exp.tipo]}`); }
export function ganha(w, j, xp) { const a = nivelDe(j.xp).n; j.xp += xp; const d = nivelDe(j.xp); w.sujo = true; w.av.manda(j.ws, { t: 'nivel', ...d, xp, subiu: d.n > a }); if (d.n > a) { j.vida = vidaMax(d.n); w.av.manda(j.ws, { t: 'vida', v: j.vida, max: j.vida }); w.av.todos(w, { t: 'chat', texto: `${j.nome} chegou ao nível ${d.n}!` }); } }
const forca = (w) => w.av.m.exp?.n || 0;
export const missao = (w) => ({ t: 'missao', ...w.av.m, etapa: etapa(w.av.m) });
function avanca(w, texto) { w.sujo = true; w.av.todos(w, missao(w)); if (texto) w.av.todos(w, { t: 'feito', texto }); }

export function chega(w, j) { if (etapa(w.av.m) === 5 && !w.av.m.exp) novaExpedicao(w); const n = nivelDe(j.xp ||= 0); j.vida = vidaMax(n.n); j.dano = 0; j.espera = 0; w.av.manda(j.ws, { t: 'nivel', ...n }); w.av.manda(j.ws, missao(w)); w.av.manda(j.ws, { t: 'vida', v: j.vida, max: j.vida }); }
function fere(w, j, n, de) {
  const agora = Date.now(); if (j.vida <= 0 || agora < (j.protegido || 0)) return;
  j.vida = Math.max(0, j.vida - n); j.dano = agora; j.protegido = agora + 450; w.av.manda(j.ws, { t: 'vida', v: j.vida, de });
  if (!j.vida) { w.av.todos(w, { t: 'chat', texto: `${j.nome} caiu em combate e voltou ao foguete.` }); j.protegido = agora + 5000; setTimeout(() => { j.vida = vidaMax(nivelDe(j.xp).n); w.av.manda(j.ws, { t: 'vida', v: j.vida, max: j.vida, volta: true }); }, 1800); }
}
function cria(w, tipo, p, vida) { const a = w.av, k = Math.round((vida || TIPOS[tipo].vida) * (1 + forca(w) * .07)), b = { id: a.prox++, tipo, p, yaw: 0, vida: k, max: k, dano: TIPOS[tipo].dano + Math.min(6, Math.floor(forca(w) / 3)), ataque: 0, giro: 0, e: 0, planeta: planetaDe(p[0]) }; a.bichos.set(b.id, b); return b; }

export function golpe(w, j, id) {
  const b = w.av.bichos.get(id), agora = Date.now(); if (!b || !j.p || j.vida <= 0 || agora - (j.bateu || 0) < j.espera) return;
  const nivel = nivelDe(j.xp).n; let arma = ARMAS[(j.p[5] >> 2) & 3]; if (nivel < (arma.nivel || 1)) arma = ARMAS[1];
  if (dist(j.p, b.p) > arma.alcance + (b.tipo === 'chefe' ? 2.5 : 1.5) || Math.abs(j.p[1] - b.p[1]) > Math.max(6, arma.alcance)) return;
  j.bateu = agora; j.espera = arma.espera * .85; b.vida -= arma.dano + Math.floor((nivel - 1) / 2); (b.quem ||= new Set()).add(j.id); b.e = 2; b.dorme = false; w.av.todos(w, { t: 'acerto', id: b.id, p: b.p, v: Math.max(0, b.vida) });
  if (b.tipo !== 'chefe') { const d = Math.max(.3, dist(j.p, b.p)), x = b.p[0] + (b.p[0] - j.p[0]) / d * 1.2, z = b.p[2] + (b.p[2] - j.p[2]) / d * 1.2, y = chao(w, x, z, b.p[1]); if (b.tipo === 'pires') { b.p[0] = x; b.p[2] = z; } else if (y !== null && y <= b.p[1] + 1) { b.p = [x, y, z]; } }
  else if (b.fase < 2 && b.vida < b.max * [.66, .33][b.fase]) { b.fase++; for (const s of [-1, 1]) cria(w, b.fase === 1 ? 'caqueiro' : 'pires', [b.p[0] + s * 4, b.p[1], b.p[2] + 3]); w.av.todos(w, { t: 'chat', texto: 'Dona Louça chamou reforços!' }); }
  if (b.vida > 0) return;
  w.av.bichos.delete(b.id); w.av.todos(w, { t: 'quebrou', id: b.id, tipo: b.tipo, p: b.p }); const m = w.av.m, et = etapa(m); for (const o of w.on.values()) if (b.quem.has(o.id)) ganha(w, o, b.tipo === 'chefe' ? 120 : b.tipo === 'pires' ? 9 : 8);
  if (b.tipo === 'chefe') { m.chefe++; w.av.descanso = agora + 180000; for (const o of [...w.av.bichos.values()]) if (o.planeta === 1) w.av.bichos.delete(o.id); if (et === 5) { if (m.exp?.tipo === 'chefe') progride(w); else avanca(w, 'Dona Louça virou caco de novo!'); } else { novaExpedicao(w); avanca(w, 'Dona Louça virou caco! Vocês ganharam a Coroa de cacos.'); } }
  else if (et === 5) { if (m.exp?.tipo === 'caca' && m.exp.planeta === b.planeta) progride(w); }
  else if (et === 3) { m.cacos++; avanca(w, m.cacos === META.cacos ? 'Caminho livre! A arena de Dona Louça está aberta.' : ''); }
}

function anda(w, b, alvo, vel, dt) {
  const dx = alvo[0] - b.p[0], dz = alvo[2] - b.p[2], a = Math.atan2(dx, dz) + b.giro, p = vel * dt, x = b.p[0] + Math.sin(a) * p, z = b.p[2] + Math.cos(a) * p, y = chao(w, x, z, b.p[1]);
  b.yaw = Math.atan2(-Math.sin(a), -Math.cos(a));
  const f = ger(w).foguetes()[b.planeta]; if (y === null || y > b.p[1] + 1.1 || y < b.p[1] - 4 || Math.hypot(x - f.x, z - f.z) < 8) { b.giro = b.giro ? -b.giro * 1.25 : (Math.random() < .5 ? 1 : -1) * 1.1; if (Math.abs(b.giro) > 3) b.giro = 0; return; }
  b.giro *= .96; b.p = [x, y, z];
}
export function passo(w, dt) {
  const a = w.av, agora = Date.now(), vivos = [...w.on.values()].filter((j) => j.p);
  for (const j of vivos) {
    if (j.vida > 0 && j.vida < vidaMax(nivelDe(j.xp).n) && agora - j.dano > 5000 && agora - (j.cura || 0) > 1000) { j.vida++; j.cura = agora; a.manda(j.ws, { t: 'vida', v: j.vida }); }
    const p = planetaDe(j.p[0]), m = a.m; if (p && !m.viagem) { m.viagem = 1; avanca(w, `${j.nome} levou a turma ao espaço pela primeira vez!`); }
    for (const [pl, k, nome] of [[2, 'cristais', 'cristal de energia'], [3, 'brasas', 'brasa viva']]) if (p === pl && (k !== 'brasas' || m.cristais.length >= META.cristais)) ger(w).altares(p).forEach((q, i) => { if (!m[k].includes(i) && dist(j.p, q) < 1.9 && Math.abs(j.p[1] - q[1]) < 3) { m[k].push(i); for (const o of vivos) ganha(w, o, 15); avanca(w, `${j.nome} achou um ${nome.replace('um brasa', 'uma brasa')}! ${m[k].length} de ${META[k]}`.replace('um brasa', 'uma brasa')); } });
  }
  const e = a.m.exp; if (e?.tipo === 'sinais') for (const j of vivos) { const i = planetaDe(j.p[0]) === e.planeta ? e.pontos.findIndex((q) => dist(j.p, q) < 2 && Math.abs(j.p[1] - q[1]) < 3.5) : -1; if (i >= 0 && a.m.exp === e) { e.pontos.splice(i, 1); a.todos(w, { t: 'chat', texto: `${j.nome} achou um sinal.` }); ganha(w, j, 10); progride(w); } }
  const emRisco = vivos.filter((j) => PLANETAS[planetaDe(j.p[0])].perigo && j.vida > 0);
  if (!emRisco.length) { a.bichos.clear(); a.circulos.length = 0; return; }
  // surgem longe da vista, nunca perto do foguete nem durante a luta com a chefe
  const g = ger(w), ar = g.arena, chefe = [...a.bichos.values()].find((b) => b.tipo === 'chefe');
  for (const j of emRisco) {
    const pl = planetaDe(j.p[0]), perto = [...a.bichos.values()].filter((b) => dist(b.p, j.p) < 34).length, f = g.foguetes()[pl], naArena = pl === 1 && dist(j.p, ar.p) < ar.r + 8;
    if (perto < 4 && a.bichos.size < 30 && !naArena && dist(j.p, [f.x, 0, f.z]) > 13 && Math.random() < dt * .55) {
      const t = Math.random() * 6.283, r = 15 + Math.random() * 8, x = j.p[0] + Math.cos(t) * r, z = j.p[2] + Math.sin(t) * r, y = chao(w, x, z, j.p[1] + 4);
      if (y !== null && Math.hypot(x - f.x, z - f.z) > 11 && dist([x, 0, z], ar.p) > ar.r + 3) cria(w, Math.random() < (pl === 3 ? .5 : .65) ? 'caqueiro' : 'pires', [x, y, z]);
    }
    if (naArena && dist(j.p, ar.p) < ar.r - 2 && !chefe && a.m.cacos >= META.cacos && (agora > a.descanso || a.m.exp?.tipo === 'chefe') && ![...a.bichos.values()].some((b) => b.tipo === 'chefe')) {
      const n = emRisco.filter((o) => dist(o.p, ar.p) < ar.r + 10).length, b = cria(w, 'chefe', [...ar.p], TIPOS.chefe.vida + 130 * (n - 1)); b.p[1] = Math.floor(b.p[1]); b.fase = 0; b.especial = agora + 3500; a.todos(w, { t: 'chat', texto: 'Dona Louça acordou!' }); a.todos(w, { t: 'chefe' });
    }
  }
  for (const b of a.bichos.values()) {
    const alvo = emRisco.filter((j) => planetaDe(j.p[0]) === b.planeta && j.vida > 0).sort((x, y) => dist(x.p, b.p) - dist(y.p, b.p))[0], d = alvo ? dist(alvo.p, b.p) : 999, T = TIPOS[b.tipo];
    if (d > LONGE) { a.bichos.delete(b.id); continue; } if (b.e) b.e--;
    if (b.tipo === 'chefe') {
      if (dist(alvo.p, ar.p) > ar.r + 6) { b.fora = (b.fora || 0) + dt; if (b.fora > 15) { a.bichos.delete(b.id); continue; } } else b.fora = 0;
      if (d > 2.6 && dist(b.p, ar.p) < ar.r - 1) anda(w, b, alvo.p, T.vel * (b.vida < b.max / 3 ? 1.5 : 1), dt); else if (dist(b.p, ar.p) >= ar.r - 1) anda(w, b, ar.p, T.vel, dt);
      if (d < 3 && Math.abs(alvo.p[1] - b.p[1]) < 3 && agora > b.ataque) { b.ataque = agora + 1500; b.e = 3; fere(w, alvo, b.dano, b.p); }
      if (agora > b.especial) { b.especial = agora + (b.vida < b.max / 3 ? 3000 : 4500); for (const j of emRisco) if (dist(j.p, ar.p) < ar.r + 4) { const c = { p: [j.p[0], ar.p[1], j.p[2]], r: 2.4, em: agora + 1200 }; a.circulos.push(c); a.todos(w, { t: 'circulo', p: c.p, r: c.r, ms: 1200 }); } }
    } else if (b.tipo === 'pires') {
      b.tempo = (b.tempo || Math.random() * 3) + dt; const mergulha = b.tempo % 3.4 > 2.5, h = alvo.p[1] + (mergulha ? 1 : 3.6), q = d || 1, vel = mergulha ? T.vel * 1.7 : d > 6 ? T.vel : 1.4, lado = mergulha || d > 6 ? 0 : 1;
      b.p[0] += ((alvo.p[0] - b.p[0]) / q * (lado ? .1 : 1) + (alvo.p[2] - b.p[2]) / q * lado) * vel * dt; b.p[2] += ((alvo.p[2] - b.p[2]) / q * (lado ? .1 : 1) - (alvo.p[0] - b.p[0]) / q * lado) * vel * dt; b.p[1] += Math.max(-7 * dt, Math.min(5 * dt, h - b.p[1])); b.yaw += dt * 5;
      for (let i = 0; i < 4 && solido[bloco(w, Math.floor(b.p[0]), Math.floor(b.p[1]), Math.floor(b.p[2]))]; i++) b.p[1]++;
      if (d < 1.3 && Math.abs(alvo.p[1] + 1 - b.p[1]) < 1.6 && agora > b.ataque) { b.ataque = agora + 1600; b.tempo = 0; fere(w, alvo, b.dano, b.p); }
    } else { if (d > 1.25 && d < 26) anda(w, b, alvo.p, T.vel, dt); if (d < 1.7 && Math.abs(alvo.p[1] - b.p[1]) < 1.8) { if (!b.mira) b.mira = agora + 350; else if (agora > b.mira && agora > b.ataque) { b.ataque = agora + 1300; b.mira = 0; b.e = 3; fere(w, alvo, b.dano, b.p); } } else b.mira = 0; }
  }
  for (const c of a.circulos) if (agora >= c.em) for (const j of emRisco) if (Math.hypot(j.p[0] - c.p[0], j.p[2] - c.p[2]) < c.r && j.p[1] < c.p[1] + 2.2) fere(w, j, 6, c.p);
  a.circulos = a.circulos.filter((c) => agora < c.em);
  const r2 = (v) => Math.round(v * 100) / 100, l = [...a.bichos.values()];
  for (const j of vivos) { const p = planetaDe(j.p[0]); if (PLANETAS[p].perigo) a.manda(j.ws, { t: 'bichos', l: l.filter((b) => b.planeta === p).map((b) => [b.id, b.tipo, ...b.p.map(r2), r2(b.yaw), b.vida, b.max, b.e]) }); }
}
