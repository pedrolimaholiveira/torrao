import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { ALT, BLOCOS, dentro, podeColocar } from './mundo.js';
import { PRONTOS, visualValido } from './visual.js';
import * as av from './aventura.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const MAX_JOGADORES = 20, MAX_EDICOES = 300000, DIA = 20 * 60000; // um dia dura 20 minutos

// ---------- onde os mundos ficam salvos ----------
async function abreArmazem() {
  if (process.env.DATABASE_URL) {
    const { default: pg } = await import('pg');
    const banco = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
    banco.on('error', (e) => console.error('Banco de dados:', e.message));
    await banco.query('CREATE TABLE IF NOT EXISTS mundos (codigo text PRIMARY KEY, dados jsonb NOT NULL, salvo timestamptz NOT NULL DEFAULT now())');
    console.log('Mundos salvos no banco de dados.');
    return {
      le: async (c) => (await banco.query('SELECT dados FROM mundos WHERE codigo = $1', [c])).rows[0]?.dados ?? null,
      grava: (c, d) => banco.query('INSERT INTO mundos (codigo, dados) VALUES ($1, $2) ON CONFLICT (codigo) DO UPDATE SET dados = $2, salvo = now()', [c, JSON.stringify(d)]),
    };
  }
  const pasta = process.env.PASTA_MUNDOS || path.join(AQUI, 'mundos');
  await fs.promises.mkdir(pasta, { recursive: true });
  console.log('Mundos salvos na pasta "mundos" deste computador.');
  return {
    le: async (c) => { try { return JSON.parse(await fs.promises.readFile(path.join(pasta, c + '.json'), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } },
    grava: async (c, d) => { const f = path.join(pasta, c + '.json'); await fs.promises.writeFile(f + '.tmp', JSON.stringify(d)); await fs.promises.rename(f + '.tmp', f); },
  };
}
const armazem = await abreArmazem();

// ---------- arquivos ----------
const TIPOS = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', woff2: 'font/woff2', png: 'image/png', webmanifest: 'application/manifest+json' };
const cache = new Map();
for (const nome of ['index.html', 'jogo.js', 'mundo.js', 'malha.js', 'trabalho.js', 'bonecos.js', 'visual.js', 'three.js', 'app.webmanifest', 'icone-192.png', 'icone-512.png', 'titulo.woff2', 'texto.woff2']) {
  const cru = fs.readFileSync(path.join(AQUI, nome)), ext = nome.split('.').pop();
  cache.set('/' + nome, { cru, gz: ['woff2', 'png'].includes(ext) ? null : zlib.gzipSync(cru), tipo: TIPOS[ext], tag: '"' + crypto.createHash('sha1').update(cru).digest('hex').slice(0, 16) + '"' });
}
cache.set('/', cache.get('/index.html'));
const servidor = http.createServer((req, res) => {
  const a = cache.get((req.url || '/').split('?')[0]);
  if (!a) { res.writeHead(404); return res.end('Página não encontrada'); }
  const cab = { 'Content-Type': a.tipo, 'Cache-Control': 'no-cache', ETag: a.tag, 'X-Content-Type-Options': 'nosniff' };
  if (req.headers['if-none-match'] === a.tag) { res.writeHead(304, cab); return res.end(); }
  if (a.gz && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) { res.writeHead(200, { ...cab, 'Content-Encoding': 'gzip' }); return res.end(a.gz); }
  res.writeHead(200, cab); res.end(a.cru);
});

// ---------- mundos ----------
const mundos = new Map();      // abertos agora
const abrindo = new Map();     // evita carregar o mesmo mundo duas vezes
const limpa = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const visual = (v) => (visualValido(v) ? v : PRONTOS.Zoe);
const manda = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
const todos = (w, m, menos) => { const t = JSON.stringify(m); for (const j of w.on.values()) if (j !== menos && j.ws.readyState === 1) j.ws.send(t); };

function monta(codigo, d) {
  const w = { codigo, semente: d.semente, dono: d.dono, livre: d.livre !== false, inicio: d.inicio ?? 0, edicoes: new Map(), n: 0, pessoas: d.pessoas || {}, fora: new Set(d.fora || []), on: new Map(), sujo: false, criado: d.criado };
  for (const [k, lista] of Object.entries(d.edicoes || {})) { const m = new Map(); for (let i = 0; i < lista.length; i += 2) m.set(lista[i], lista[i + 1]); w.edicoes.set(k, m); w.n += m.size; }
  av.prepara(w, d.aventura, todos, manda);
  return w;
}
const edicoesJSON = (w) => { const o = {}; for (const [k, m] of w.edicoes) { const l = []; for (const [i, b] of m) l.push(i, b); o[k] = l; } return o; };
function salva(w) {
  if (!w.sujo) return w.salvando || Promise.resolve();
  w.sujo = false;
  const dados = { semente: w.semente, dono: w.dono, livre: w.livre, inicio: w.inicio, criado: w.criado, pessoas: w.pessoas, fora: [...w.fora], aventura: w.av.m, edicoes: edicoesJSON(w) };
  w.salvando = (w.salvando || Promise.resolve()).then(() => armazem.grava(w.codigo, dados)).catch((e) => { console.error('Erro ao salvar o mundo', w.codigo, e.message); w.sujo = true; });
  return w.salvando;
}
function abre(codigo) {
  if (mundos.has(codigo)) return Promise.resolve(mundos.get(codigo));
  if (!abrindo.has(codigo)) abrindo.set(codigo, armazem.le(codigo).then((d) => { if (!d) return null; const w = monta(codigo, d); mundos.set(codigo, w); return w; }).finally(() => abrindo.delete(codigo)));
  return abrindo.get(codigo);
}
let criados = [];
async function cria() {
  criados = criados.filter((t) => Date.now() - t < 3600000);
  if (criados.length >= 60) return null;
  criados.push(Date.now());
  const letras = 'ABCDEFGHJKMNPQRSTUVWXYZ'; let codigo;
  do { codigo = Array.from({ length: 5 }, () => letras[crypto.randomInt(letras.length)]).join(''); } while (mundos.has(codigo) || await armazem.le(codigo));
  const w = monta(codigo, { semente: crypto.randomInt(2 ** 31), inicio: Date.now() - DIA * .2, criado: Date.now() });
  w.sujo = true; mundos.set(codigo, w); return w;
}
setInterval(async () => {
  for (const w of [...mundos.values()]) {
    try { await salva(w); } catch {}
    if (!w.on.size && !w.sujo) mundos.delete(w.codigo);
  }
}, 15000);
let saindo = false;
async function encerra() {
  if (saindo) return; saindo = true;
  for (const w of mundos.values()) for (const j of w.on.values()) lembra(w, j);
  await Promise.all([...mundos.values()].map(salva));
  process.exit(0);
}
process.on('SIGTERM', encerra); process.on('SIGINT', encerra);

// ---------- jogadores ----------
const publico = (j) => ({ id: j.id, nome: j.nome, visual: j.visual, p: j.p });
function lembra(w, j) { if (j.p) { w.pessoas[j.chave] = { id: j.id, p: j.p.map((v) => Math.round(v * 100) / 100), xp: j.xp }; w.sujo = true; } }
const pessoas = (w) => ({ t: 'pessoas', dono: w.on.size ? [...w.on.values()].find((j) => j.chave === w.dono)?.id ?? null : null, livre: w.livre, lista: [...w.on.values()].map(publico) });

function entra(ws, w, m) {
  const chave = typeof m.chave === 'string' && /^[0-9a-f]{32}$/.test(m.chave) ? m.chave : crypto.randomBytes(16).toString('hex');
  if (w.fora.has(chave)) return manda(ws, { t: 'erro', sair: true, texto: 'Quem criou este mundo tirou você daqui.' });
  const velho = [...w.on.values()].find((j) => j.chave === chave);
  if (velho) { velho.ws.jogador = null; manda(velho.ws, { t: 'outraAba' }); velho.ws.close(); w.on.delete(velho.id); lembra(w, velho); todos(w, { t: 'saiu', id: velho.id }); }
  if (w.on.size >= MAX_JOGADORES) return manda(ws, { t: 'erro', sair: true, texto: `Este mundo está cheio (${MAX_JOGADORES} pessoas).` });
  if (!w.dono) { w.dono = chave; w.sujo = true; }
  const antes = w.pessoas[chave];
  const j = { ws, chave, id: antes?.id || crypto.randomBytes(4).toString('hex'), nome: limpa(m.nome, 14) || 'Sem nome', visual: visual(m.visual), p: antes?.p || null, xp: antes?.xp || 0, novo: true };
  ws.jogador = j; ws.mundo = w;
  manda(ws, { t: 'entrou', id: j.id, chave, codigo: w.codigo, semente: w.semente, hora: (Date.now() - w.inicio) % DIA, total: Date.now() - w.inicio, dia: DIA, p: j.p, edicoes: edicoesJSON(w) });
  w.on.set(j.id, j); av.chega(w, j);
  todos(w, pessoas(w));
  if (!velho) todos(w, { t: 'chat', texto: `${j.nome} chegou.` }, j);
}
function sai(ws) {
  const j = ws.jogador, w = ws.mundo; if (!j) return;
  ws.jogador = null; w.on.delete(j.id); lembra(w, j);
  todos(w, { t: 'saiu', id: j.id }); todos(w, pessoas(w)); todos(w, { t: 'chat', texto: `${j.nome} saiu.` });
}
function bloco(w, j, m) {
  const { x, y, z, b } = m;
  if (![x, y, z].every(Number.isInteger) || !dentro(x, z) || y < 1 || y >= ALT) return;
  const cx = Math.floor(x / 16), cz = Math.floor(z / 16), k = cx + ',' + cz, i = y * 256 + (z - cz * 16) * 16 + (x - cx * 16);
  let mapa = w.edicoes.get(k);
  const nega = (texto) => manda(j.ws, { t: 'nega', x, y, z, b: mapa?.has(i) ? mapa.get(i) : null, texto });
  if (b !== 0 && !podeColocar(b)) return nega();
  if (!w.livre && j.chave !== w.dono) return nega('Só quem criou o mundo pode mexer nos blocos agora.');
  if (!j.p || Math.hypot(j.p[0] - x - .5, j.p[1] + 1 - y, j.p[2] - z - .5) > 12) return nega();
  if (!mapa?.has(i) && w.n >= MAX_EDICOES) return nega('Este mundo chegou ao limite de blocos mudados.');
  if (BLOCOS[av.blocoDoMundo(w, x, y, z)].fixo) return nega();
  if (!mapa) w.edicoes.set(k, mapa = new Map());
  if (!mapa.has(i)) w.n++;
  mapa.set(i, b); w.sujo = true;
  todos(w, { t: 'bloco', x, y, z, b, de: j.id });
}

async function trata(ws, m) {
  if (m.t === 'oi') return;
  if (!ws.jogador) {
    if (ws.ocupado || !['criar', 'entrar'].includes(m.t)) return;
    ws.ocupado = true;
    try {
      const w = m.t === 'criar' ? await cria() : await abre(limpa(m.codigo, 5).toUpperCase().replace(/[^A-Z]/g, '') || '-');
      if (ws.readyState !== 1) return;
      if (!w) return manda(ws, { t: 'erro', sair: true, texto: m.t === 'criar' ? 'Muitos mundos novos na última hora. Tente mais tarde.' : 'Não achei um mundo com este código. Confira as letras.' });
      mundos.set(w.codigo, w); // pode ter sido fechado enquanto carregava
      entra(ws, w, m);
    } catch (e) {
      console.error('Erro ao abrir o mundo:', e.message); manda(ws, { t: 'erro', sair: true, texto: 'O mundo não abriu. Tente de novo em um minuto.' });
    } finally { ws.ocupado = false; }
    return;
  }
  const w = ws.mundo, j = ws.jogador, dono = w.dono === j.chave;
  switch (m.t) {
    case 'p': { const p = m.p; if (Array.isArray(p) && p.length === 6 && p.every(Number.isFinite) && dentro(p[0], p[2]) && Math.abs(p[1]) < 200) { j.p = p; j.novo = true; } return; }
    case 'bloco': return bloco(w, j, m);
    case 'golpe': return av.golpe(w, j, m.id);
    case 'visual': if (visualValido(m.visual)) { j.visual = m.visual; todos(w, pessoas(w)); } return;
    case 'recomecar': if (dono) { av.prepara(w, null, todos, manda); w.sujo = true; todos(w, av.missao(w)); todos(w, { t: 'chat', texto: 'As missões recomeçaram.' }); } return;
    case 'chat': { const texto = limpa(m.texto, 120); if (texto) todos(w, { t: 'chat', nome: j.nome, id: j.id, texto }); return; }
    case 'livre': if (dono) { w.livre = !!m.v; w.sujo = true; todos(w, pessoas(w)); todos(w, { t: 'chat', texto: w.livre ? 'Todo mundo pode construir.' : 'Agora só quem criou o mundo constrói.' }); } return;
    case 'tirar': {
      const alvo = w.on.get(m.id); if (!dono || !alvo || alvo === j) return;
      w.fora.add(alvo.chave); w.sujo = true;
      manda(alvo.ws, { t: 'erro', sair: true, texto: 'Quem criou este mundo tirou você daqui.' });
      const s = alvo.ws; sai(s); return s.close();
    }
  }
}

setInterval(() => { // posições, 10 vezes por segundo
  for (const w of mundos.values()) {
    const l = []; for (const j of w.on.values()) if (j.novo && j.p) { l.push([j.id, ...j.p]); j.novo = false; }
    if (l.length) todos(w, { t: 'p', l });
    if (w.on.size) try { av.passo(w, .1); } catch (e) { console.error('Erro na aventura:', e); }
  }
}, 100);

const wss = new WebSocketServer({ server: servidor, maxPayload: 4096, perMessageDeflate: { threshold: 2048 } });
wss.on('connection', (ws) => {
  ws.vivo = true; ws.cota = 150; ws.ultima = Date.now();
  ws.on('pong', () => { ws.vivo = true; }); ws.on('error', () => {}); ws.on('close', () => sai(ws));
  ws.on('message', (dados) => {
    const agora = Date.now(); ws.cota = Math.min(150, ws.cota + (agora - ws.ultima) * .05); ws.ultima = agora;
    let m; try { m = JSON.parse(dados); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (ws.cota < 1) { // rápido demais: desfaz no aparelho em vez de sumir com o bloco
      if (m.t === 'bloco' && ws.jogador) manda(ws, { t: 'nega', x: m.x, y: m.y, z: m.z, b: null, recarrega: true });
      return;
    }
    ws.cota--;
    trata(ws, m).catch((e) => console.error('Erro ao tratar mensagem:', e));
  });
});
setInterval(() => { for (const ws of wss.clients) { if (!ws.vivo) { ws.terminate(); continue; } ws.vivo = false; ws.ping(); } }, 20000);

servidor.listen(PORT, '0.0.0.0', () => {
  console.log(`Torrão no ar com ${BLOCOS.length - 1} blocos: http://localhost:${PORT}`);
  for (const r of Object.values(os.networkInterfaces()).flat()) if (r && r.family === 'IPv4' && !r.internal) console.log(`No mesmo Wi-Fi, abra no celular: http://${r.address}:${PORT}`);
});
