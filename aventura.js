// Monstros, vida, coleta e missões. Tudo é decidido aqui, no servidor, para todos verem a mesma coisa.
import { da } from './oficina.js';
import { cresce, faunaPasso, temObra, vidaDe } from './vila.js';
import { ARMAS, CHEFES, nivelDe } from './visual.js';
import { ALT, PASSO, PLANETAS, planetaDe, solido, indice, criaGerador } from './mundo.js';

const TIPOS = { caqueiro: { vida: 12, dano: 3, vel: 2.7 }, pires: { vida: 8, dano: 2, vel: 4.2 }, chefe: { vida: 280, dano: 5, vel: 2.1 } };
export const META = { cristais: 3, brasas: 3, cacos: 10 };
const LONGE = 46, dist = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const vazio = () => ({ viagem: 0, cristais: [], brasas: [], cacos: 0, chefe: 0, chefes: {}, exp: null });

export function prepara(w, salvo, todos, manda) {
  const m = salvo && typeof salvo === 'object' ? { ...vazio(), ...salvo } : vazio();
  if (m.chefe && !m.chefes[1]) m.chefes = { ...m.chefes, 1: m.chefe }; // mundos de antes dos novos chefes
  w.av = { m, bichos: new Map(), prox: 1, cache: new Map(), circulos: [], descanso: {}, ger: null, todos, manda };
}
const ger = (w) => (w.av.ger ||= criaGerador(w.semente));
function bloco(w, x, y, z) {
  if (y < 0) return 3; if (y >= ALT) return 0;
  const cx = x >> 4, cz = z >> 4, k = cx + ',' + cz, i = indice(x & 15, y, z & 15), e = w.edicoes.get(k); if (e?.has(i)) return e.get(i);
  const c = w.av.cache; let d = c.get(k); if (!d) { if (c.size > 90) c.delete(c.keys().next().value); c.set(k, d = ger(w).pedaco(cx, cz)); } return d[i];
}
export const blocoDoMundo = bloco, gerador = ger;
export function chao(w, x, z, y) { // altura livre mais próxima de y, ou null
  x = Math.floor(x); z = Math.floor(z);
  for (let j = Math.min(ALT - 3, Math.floor(y) + 2); j > Math.max(1, y - 7); j--) if (solido[bloco(w, x, j - 1, z)] && !solido[bloco(w, x, j, z)] && !solido[bloco(w, x, j + 1, z)]) return j;
  return null;
}
// 0 viagem, 1 cristais, 2 Rainha Prisma, 3 brasas, 4 Mestre Fornalho, 5 monstros do Caco, 6 Dona Louça, 7 expedições
function etapa(m) { return m.exp ? 7 : !m.viagem ? 0 : m.cristais.length < META.cristais ? 1 : !m.chefes[2] ? 2 : m.brasas.length < META.brasas ? 3 : !m.chefes[3] ? 4 : m.cacos < META.cacos ? 5 : !m.chefes[1] ? 6 : 7; }
const liberado = (m, p) => p === 2 ? m.cristais.length >= META.cristais : p === 3 ? m.brasas.length >= META.brasas : m.cacos >= META.cacos;
// ---------- expedições: depois da história, sempre há uma nova ----------
const sorteia = (n) => Math.floor(Math.random() * n);
function terreno(w, x, z) { for (let y = ALT - 4; y > 6; y--) if (solido[bloco(w, x, y - 1, z)] && !solido[bloco(w, x, y, z)]) return y; return null; }
function novaExpedicao(w) {
  const m = w.av.m, n = (m.exp?.n || 0) + 1, antes = m.exp; let tipo = n % 4 === 0 ? 'chefe' : n % 2 ? 'sinais' : 'caca', planeta = tipo === 'chefe' ? 1 + (n / 4) % 3 : tipo === 'caca' ? [1, 3][sorteia(2)] : 1 + sorteia(3); if (tipo === 'sinais' && antes?.planeta === planeta) planeta = planeta % 3 + 1;
  const e = { n, tipo, planeta, feito: 0, alvo: tipo === 'caca' ? Math.min(30, 6 + n) : tipo === 'chefe' ? 1 : Math.min(7, 3 + Math.floor(n / 4)), pontos: [] };
  if (tipo === 'sinais') { const g = Math.random() * 6.283; for (let i = 0, t = 0; i < e.alvo && t < 60; t++) { const a = g + i * 2.4 + Math.random() * .8, r = 45 + i * 16 + Math.random() * 30 + Math.min(120, n * 5), x = Math.floor(planeta * PASSO + Math.cos(a) * r), z = Math.floor(Math.sin(a) * r), y = terreno(w, x, z); if (y !== null && y > 12) { e.pontos.push([x + .5, y + .01, z + .5]); i++; } } e.alvo = e.pontos.length; }
  m.exp = e; w.av.descanso = {};
}
const NOMES = { sinais: 'Sinais perdidos', caca: 'Caçada', chefe: 'Revanche contra um chefe' };
function progride(w, q = 1) { const e = w.av.m.exp; e.feito = Math.min(e.alvo, e.feito + q); if (e.feito < e.alvo) return avanca(w, ''); const xp = Math.round((60 + e.n * 15) * (temObra(w, 'Radar') ? 1.5 : 1)); for (const j of w.on.values()) ganha(w, j, xp); const n = e.n; novaExpedicao(w); avanca(w, `Expedição ${n} concluída! +${xp} de experiência. Próxima: ${NOMES[w.av.m.exp.tipo]}`); }
export function ganha(w, j, xp) { const a = nivelDe(j.xp).n; j.xp += xp; const d = nivelDe(j.xp); w.sujo = true; w.av.manda(j.ws, { t: 'nivel', ...d, xp, subiu: d.n > a }); if (d.n > a) { j.vida = vidaDe(w, j); w.av.manda(j.ws, { t: 'vida', v: j.vida, max: j.vida }); w.av.todos(w, { t: 'chat', texto: `${j.nome} chegou ao nível ${d.n}!` }); } }
const forca = (w) => w.av.m.exp?.n || 0;
export const missao = (w) => ({ t: 'missao', ...w.av.m, etapa: etapa(w.av.m) });
function avanca(w, texto) { w.sujo = true; w.av.todos(w, missao(w)); if (texto) w.av.todos(w, { t: 'feito', texto }); }

export function chega(w, j) { if (etapa(w.av.m) === 7 && !w.av.m.exp) novaExpedicao(w); const n = nivelDe(j.xp ||= 0); j.vida = vidaDe(w, j); j.dano = 0; j.espera = 0; w.av.manda(j.ws, { t: 'nivel', ...n }); w.av.manda(j.ws, missao(w)); w.av.manda(j.ws, { t: 'vida', v: j.vida, max: j.vida }); }
function fere(w, j, n, de) {
  const agora = Date.now(); if (j.vida <= 0 || agora < (j.protegido || 0)) return;
  if (j.ef?.protecao > agora) n = Math.ceil(n * .6);
  j.vida = Math.max(0, j.vida - n); j.dano = agora; j.protegido = agora + 450; w.av.manda(j.ws, { t: 'vida', v: j.vida, de });
  if (!j.vida) { w.av.todos(w, { t: 'chat', texto: `${j.nome} caiu em combate e voltou ao foguete.` }); j.protegido = agora + 5000; setTimeout(() => { j.vida = vidaDe(w, j); w.av.manda(j.ws, { t: 'vida', v: j.vida, max: j.vida, volta: true }); }, 1800); }
}
function cria(w, tipo, p, vida) { const a = w.av, k = Math.round((vida || TIPOS[tipo].vida) * (1 + forca(w) * .07)), b = { id: a.prox++, tipo, p, yaw: 0, vida: k, max: k, dano: TIPOS[tipo].dano + Math.min(6, Math.floor(forca(w) / 3)), ataque: 0, giro: 0, e: 0, planeta: planetaDe(p[0]) }; a.bichos.set(b.id, b); return b; }

export function golpe(w, j, id) {
  const b = w.av.bichos.get(id), agora = Date.now(); if (!b || !j.p || j.vida <= 0 || agora - (j.bateu || 0) < j.espera) return;
  const nivel = nivelDe(j.xp).n; let arma = ARMAS[(j.p[5] >> 8) & 15] || ARMAS[0]; if (nivel < (arma.nivel || 1) || arma.feita && !j.inv.armas.includes(ARMAS.indexOf(arma))) arma = ARMAS[1];
  if (dist(j.p, b.p) > arma.alcance + (b.tipo === 'chefe' ? 2.5 : 1.5) || Math.abs(j.p[1] - b.p[1]) > Math.max(6, arma.alcance)) return;
  j.bateu = agora; j.espera = arma.espera * .85; const dano = Math.ceil((arma.dano + Math.floor((nivel - 1) / 2)) * (j.ef?.forca > agora ? 1.4 : 1) * (temObra(w, 'Reator') ? 1.2 : 1)), outros = [...w.av.bichos.values()].filter((o) => o !== b && o.planeta === b.planeta), d3 = (o) => Math.hypot(o.p[0] - b.p[0], o.p[1] - b.p[1], o.p[2] - b.p[2]);
  if (arma.area) for (const o of outros) if (d3(o) < arma.area) atinge(w, j, o, Math.ceil(dano * .6), agora);
  if (arma.corrente) for (const o of outros.filter((o) => d3(o) < 6).sort((x, y) => d3(x) - d3(y)).slice(0, arma.corrente)) { w.av.todos(w, { t: 'raio', a: b.p, b: o.p }); atinge(w, j, o, Math.ceil(dano * .6), agora); }
  atinge(w, j, b, dano, agora);
}
function atinge(w, j, b, dano, agora) {
  b.vida -= dano; (b.quem ||= new Set()).add(j.id); b.e = 2; b.dorme = false; w.av.todos(w, { t: 'acerto', id: b.id, p: b.p, v: Math.max(0, b.vida) });
  if (b.tipo !== 'chefe') { const d = Math.max(.3, dist(j.p, b.p)), x = b.p[0] + (b.p[0] - j.p[0]) / d * 1.2, z = b.p[2] + (b.p[2] - j.p[2]) / d * 1.2, y = chao(w, x, z, b.p[1]); if (b.tipo === 'pires') { b.p[0] = x; b.p[2] = z; } else if (y !== null && y <= b.p[1] + 1) { b.p = [x, y, z]; } }
  else if (b.fase < 2 && b.vida < b.max * [.66, .33][b.fase]) { b.fase++; for (const s of [-1, 1]) cria(w, b.fase === 1 ? 'caqueiro' : 'pires', [b.p[0] + s * 4, b.p[1], b.p[2] + 3]); w.av.todos(w, { t: 'chat', texto: CHEFES[b.planeta] + ' chamou reforços!' }); }
  if (b.vida > 0) return;
  w.av.bichos.delete(b.id); w.av.todos(w, { t: 'quebrou', id: b.id, tipo: b.tipo, p: b.p }); const m = w.av.m, et = etapa(m); for (const o of w.on.values()) if (b.quem.has(o.id)) { ganha(w, o, b.tipo === 'chefe' ? 120 : b.tipo === 'pires' ? 9 : 8); da(w, o, b.tipo === 'chefe' ? { 1: 'caco', 2: 'cristal', 3: 'brasa' }[b.planeta] : b.planeta === 2 ? 'cristal' : b.planeta === 3 && Math.random() < .4 ? 'brasa' : 'caco', b.tipo === 'chefe' ? 15 : 2); }
  if (b.tipo === 'chefe') {
    const p = b.planeta, primeira = !m.chefes[p]; m.chefes = { ...m.chefes, [p]: (m.chefes[p] || 0) + 1 }; if (p === 1) m.chefe++; w.av.descanso[p] = agora + 180000; for (const o of [...w.av.bichos.values()]) if (o.planeta === p) w.av.bichos.delete(o.id);
    if (et === 7 && m.exp?.tipo === 'chefe' && m.exp.planeta === p) progride(w);
    else { if (etapa(m) === 7 && !m.exp) novaExpedicao(w); avanca(w, primeira ? CHEFES[p] + (p === 1 ? ' virou caco! Vocês ganharam a Coroa de cacos.' : p === 2 ? ' se partiu em mil luzes! A Fornalha é o próximo destino.' : ' apagou! Agora só falta o planeta Caco.') : CHEFES[p] + ' caiu de novo!'); }
  }
  else if (et === 7) { if (m.exp?.tipo === 'caca' && m.exp.planeta === b.planeta) progride(w); }
  else if (et === 5 && b.planeta === 1) { m.cacos++; avanca(w, m.cacos === META.cacos ? 'Caminho livre! A arena de Dona Louça está aberta.' : ''); }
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
    if (j.vida > 0 && j.vida < vidaDe(w, j) && agora - j.dano > 5000 && agora - (j.cura || 0) > 1000) { j.vida++; j.cura = agora; a.manda(j.ws, { t: 'vida', v: j.vida }); }
    const p = planetaDe(j.p[0]), m = a.m; if (p && !m.viagem) { m.viagem = 1; avanca(w, `${j.nome} levou a turma ao espaço pela primeira vez!`); }
    for (const [pl, k, nome] of [[2, 'cristais', 'cristal de energia'], [3, 'brasas', 'brasa viva']]) if (p === pl && (k !== 'brasas' || m.cristais.length >= META.cristais)) ger(w).altares(p).forEach((q, i) => { if (!m[k].includes(i) && dist(j.p, q) < 1.9 && Math.abs(j.p[1] - q[1]) < 3) { m[k].push(i); for (const o of vivos) ganha(w, o, 15); avanca(w, `${j.nome} achou um ${nome.replace('um brasa', 'uma brasa')}! ${m[k].length} de ${META[k]}`.replace('um brasa', 'uma brasa')); } });
  }
  const e = a.m.exp; if (e?.tipo === 'sinais') for (const j of vivos) { const i = planetaDe(j.p[0]) === e.planeta ? e.pontos.findIndex((q) => dist(j.p, q) < 2 && Math.abs(j.p[1] - q[1]) < 3.5) : -1; if (i >= 0 && a.m.exp === e) { e.pontos.splice(i, 1); a.todos(w, { t: 'chat', texto: `${j.nome} achou um sinal.` }); ganha(w, j, 10); progride(w); } }
  faunaPasso(w, vivos, dt); cresce(w, agora);
  const g = ger(w), arisco = (j) => { const p = planetaDe(j.p[0]), A = g.arena(p); return PLANETAS[p].perigo || p === 2 && liberado(a.m, 2) && dist(j.p, A.p) < A.r + 16; }, emRisco = vivos.filter((j) => j.vida > 0 && arisco(j));
  if (!emRisco.length) { if (a.bichos.size) { a.bichos.clear(); for (const j of vivos) a.manda(j.ws, { t: 'bichos', l: [] }); } a.circulos.length = 0; return; }
  // surgem longe da vista, nunca perto do foguete nem durante a luta com a chefe
  for (const j of emRisco) {
    const pl = planetaDe(j.p[0]), ar = g.arena(pl), perto = [...a.bichos.values()].filter((b) => dist(b.p, j.p) < 34).length, f = g.foguetes()[pl], naArena = dist(j.p, ar.p) < ar.r + 8;
    if (pl !== 2 && perto < 4 && a.bichos.size < 30 && !naArena && dist(j.p, [f.x, 0, f.z]) > 13 && Math.random() < dt * .55) {
      const t = Math.random() * 6.283, r = 15 + Math.random() * 8, x = j.p[0] + Math.cos(t) * r, z = j.p[2] + Math.sin(t) * r, y = chao(w, x, z, j.p[1] + 4);
      if (y !== null && Math.hypot(x - f.x, z - f.z) > 11 && dist([x, 0, z], ar.p) > ar.r + 3) cria(w, Math.random() < (pl === 3 ? .5 : .65) ? 'caqueiro' : 'pires', [x, y, z]);
    }
    if (naArena && dist(j.p, ar.p) < ar.r - 2 && liberado(a.m, pl) && (agora > (a.descanso[pl] || 0) || a.m.exp?.tipo === 'chefe' && a.m.exp.planeta === pl) && ![...a.bichos.values()].some((b) => b.tipo === 'chefe' && b.planeta === pl)) {
      const n = emRisco.filter((o) => dist(o.p, ar.p) < ar.r + 10).length, b = cria(w, 'chefe', [...ar.p], [0, 280, 190, 240][pl] + 130 * (n - 1)); b.p[1] = Math.floor(b.p[1]); b.fase = 0; b.especial = agora + 3500; a.todos(w, { t: 'chat', texto: CHEFES[pl] + ' acordou!' }); a.todos(w, { t: 'chefe', p: pl });
    }
  }
  for (const b of a.bichos.values()) {
    const alvo = emRisco.filter((j) => planetaDe(j.p[0]) === b.planeta && j.vida > 0).sort((x, y) => dist(x.p, b.p) - dist(y.p, b.p))[0], d = alvo ? dist(alvo.p, b.p) : 999, T = TIPOS[b.tipo];
    if (d > LONGE) { a.bichos.delete(b.id); continue; } if (b.e) b.e--; const ar = g.arena(b.planeta);
    if (b.tipo === 'chefe') {
      if (dist(alvo.p, ar.p) > ar.r + 6) { b.fora = (b.fora || 0) + dt; if (b.fora > 15) { a.bichos.delete(b.id); continue; } } else b.fora = 0;
      const raiva = b.vida < b.max / 3, cai = (x, z, ms, r = 2.4) => { const c = { p: [x, ar.p[1], z], r, em: agora + ms, planeta: b.planeta }; a.circulos.push(c); a.todos(w, { t: 'circulo', p: c.p, r, ms, planeta: b.planeta }); };
      if (b.corre > agora && !(b.mira > agora)) { const v = 11 * dt, x = b.p[0] + b.dir[0] * v, z = b.p[2] + b.dir[1] * v; if (dist([x, 0, z], ar.p) < ar.r - 1) { b.p[0] = x; b.p[2] = z; } else b.corre = 0; if (d < 2.6) fere(w, alvo, b.dano + 2, b.p); }
      else if (b.mira > agora) b.yaw = Math.atan2(-(alvo.p[0] - b.p[0]), -(alvo.p[2] - b.p[2]));
      else if (b.planeta === 2 && d < 7) { b.yaw = Math.atan2(-(alvo.p[0] - b.p[0]), -(alvo.p[2] - b.p[2])); }
      else if (d > 2.6 && dist(b.p, ar.p) < ar.r - 1) anda(w, b, alvo.p, T.vel * (b.vida < b.max / 3 ? 1.5 : 1), dt); else if (dist(b.p, ar.p) >= ar.r - 1) anda(w, b, ar.p, T.vel, dt);
      if (d < 3 && Math.abs(alvo.p[1] - b.p[1]) < 3 && agora > b.ataque) { b.ataque = agora + 1500; b.e = 3; fere(w, alvo, b.dano, b.p); }
      if (agora > b.especial) {
        b.especial = agora + (raiva ? 3000 : 4500); b.vez = (b.vez || 0) + 1; const perto = emRisco.filter((j) => dist(j.p, ar.p) < ar.r + 4);
        if (b.planeta === 2 && b.vez % 2) { // Prisma some, reaparece e solta um anel de cristais
          const t = Math.random() * 6.283, r = 4 + Math.random() * 7; b.p = [ar.p[0] + Math.cos(t) * r, Math.floor(ar.p[1]), ar.p[2] + Math.sin(t) * r]; a.todos(w, { t: 'some', p: b.p }); for (let i = 0; i < 7; i++) cai(b.p[0] + Math.cos(i * .9) * 4.2, b.p[2] + Math.sin(i * .9) * 4.2, 1300, 1.8);
        } else if (b.planeta === 3 && b.vez % 2) { // Fornalho mira e sai em disparada
          const q = d || 1; b.dir = [(alvo.p[0] - b.p[0]) / q, (alvo.p[2] - b.p[2]) / q]; b.mira = agora + 900; b.corre = agora + 2100; b.e = 3; a.todos(w, { t: 'investida', p: b.p, dir: b.dir });
        } else for (const j of perto) { cai(j.p[0], j.p[2], 1200); if (raiva) cai(j.p[0] + Math.random() * 8 - 4, j.p[2] + Math.random() * 8 - 4, 1500); }
      }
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
  for (const j of vivos) { const p = planetaDe(j.p[0]); if (p === 1 || p === 2 || p === 3) a.manda(j.ws, { t: 'bichos', l: l.filter((b) => b.planeta === p).map((b) => [b.id, b.tipo, ...b.p.map(r2), r2(b.yaw), b.vida, b.max, b.e]) }); }
}
