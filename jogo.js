import * as T from './three.js';
import { L, ALT, MAR, LIMITE, BLOCOS, id as ID, opaco, solido, podeColocar, indice, criaGerador } from './mundo.js';

const $ = (i) => document.getElementById(i);
const el = (tag, props = {}, ...f) => { const e = Object.assign(document.createElement(tag), props); e.append(...f.filter((x) => x != null)); return e; };
const guarda = {
  le(k, p) { try { const v = JSON.parse(localStorage.getItem('torrao-' + k)); return v ?? p; } catch { return p; } },
  poe(k, v) { try { localStorage.setItem('torrao-' + k, JSON.stringify(v)); } catch {} },
};
const prende = (v, a, b) => Math.min(b, Math.max(a, v));
const TOQUE = matchMedia('(pointer: coarse)').matches;
document.body.classList.toggle('toque', TOQUE);
const op = { dist: TOQUE ? 5 : 7, sens: 1, som: true, terceira: false, ...guarda.le('opcoes', {}) };
let distEscolhida = op.dist; // o ajuste automático de aparelho lento não é salvo
const salvaOp = () => guarda.poe('opcoes', { ...op, dist: distEscolhida });

// ---------------------------------------------------------------- texturas
const TX = 32, camadas = [], quadros = {};
{
  let s = 7; const r = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
  const tinta = (cor, q = .1, grao = 2) => (g) => { // cor de base com manchas, como barro alisado à mão
    g.fillStyle = cor; g.fillRect(0, 0, TX, TX);
    for (let y = 0; y < TX; y += grao) for (let x = 0; x < TX; x += grao) { const v = r() - .5; g.fillStyle = v > 0 ? `rgba(255,255,255,${v * q})` : `rgba(0,0,0,${-v * q})`; g.fillRect(x, y, grao, grao); }
  };
  const gotas = (g, cores, n, t) => { for (let i = 0; i < n; i++) { g.fillStyle = cores[Math.floor(r() * cores.length)]; const x = r() * TX, y = r() * TX, a = t * (.6 + r() * .8); for (const dx of [-TX, 0, TX]) for (const dy of [-TX, 0, TX]) { g.beginPath(); g.ellipse(x + dx, y + dy, a, a * .7, r() * 3, 0, 7); g.fill(); } } };
  const D = {
    capim: (g) => { tinta('#6fae3a', .16)(g); gotas(g, ['#86c348', '#5d9a30', '#7bb840'], 34, 2.2); },
    terra: (g) => { tinta('#a4462b', .16)(g); gotas(g, ['#8e3922', '#b85a3a', '#96402a'], 14, 2.6); },
    capimLado: (g) => { D.terra(g); g.fillStyle = '#6fae3a'; for (let x = 0; x < TX; x += 4) { const h = 6 + r() * 6; g.fillRect(x, 0, 4, h); } g.fillStyle = '#86c348'; g.fillRect(0, 0, TX, 3); },
    pedra: (g) => { tinta('#8d8a86', .12)(g); gotas(g, ['#7d7a77', '#9c9994'], 9, 5); },
    areia: (g) => { tinta('#ecd59c', .1)(g); g.strokeStyle = 'rgba(190,150,90,.35)'; for (let i = 0; i < 4; i++) { g.beginPath(); for (let x = 0; x <= TX; x += 2) g.lineTo(x, 4 + i * 8 + Math.sin(x / TX * 6.283 + i) * 1.6); g.stroke(); } },
    agua: (g) => { tinta('#2f9fc0', .06)(g); g.strokeStyle = 'rgba(255,255,255,.28)'; for (let i = 0; i < 3; i++) { g.beginPath(); for (let x = 0; x <= TX; x += 2) g.lineTo(x, 6 + i * 10 + Math.sin(x / TX * 6.283 + i * 2) * 2); g.stroke(); } },
    casca: (g) => { tinta('#7a5138', .16)(g); g.fillStyle = 'rgba(50,28,16,.45)'; for (const x of [3, 10, 18, 26]) { const y = r() * 12; g.fillRect(x, y, 2, 12 + r() * 8); } },
    miolo: (g) => { tinta('#c79a68', .08)(g); g.strokeStyle = '#94683f'; g.lineWidth = 2; for (const a of [4, 8, 12]) { g.beginPath(); g.arc(16, 16, a, 0, 7); g.stroke(); } g.lineWidth = 1; },
    folha: (g) => { tinta('#2f7a3a', .1)(g); gotas(g, ['#3d9148', '#256630', '#4aa354'], 40, 2.6); },
    ipeAmarelo: (g) => { tinta('#f2b705', .08)(g); gotas(g, ['#ffd23c', '#e39d00', '#ffe07a'], 40, 2.6); },
    ipeRosa: (g) => { tinta('#d9649c', .08)(g); gotas(g, ['#ee8fbb', '#c04a84', '#f7b3d1'], 40, 2.6); },
    tabua: (g) => { tinta('#c08a50', .1)(g); g.fillStyle = 'rgba(80,45,15,.55)'; for (const y of [0, 11, 22]) g.fillRect(0, y, TX, 1); g.fillRect(8, 0, 1, 11); g.fillRect(22, 11, 1, 11); g.fillRect(13, 22, 1, 10); },
    tijolo: (g) => { tinta('#bf5b3b', .14)(g); g.fillStyle = '#dcc3ad'; for (const y of [0, 8, 16, 24]) { g.fillRect(0, y, TX, 1.5); const o = (y / 8) % 2 ? 0 : 8; g.fillRect(o, y, 1.5, 8); g.fillRect(o + 16, y, 1.5, 8); } },
    vidro: (g) => { g.clearRect(0, 0, TX, TX); g.strokeStyle = '#e6f6fa'; g.lineWidth = 4; g.strokeRect(0, 0, TX, TX); g.lineWidth = 2; g.beginPath(); g.moveTo(8, 15); g.lineTo(15, 8); g.moveTo(9, 21); g.lineTo(21, 9); g.stroke(); g.lineWidth = 1; },
    telha: (g) => { tinta('#c4552c', .1)(g); for (let y = 0; y < TX; y += 8) for (let x = 0; x < TX; x += 8) { g.fillStyle = 'rgba(90,25,8,.4)'; g.beginPath(); g.arc(x + 4 + ((y / 8) % 2) * 4, y, 4.4, 0, 3.15); g.fill(); g.fillStyle = 'rgba(255,190,150,.3)'; g.fillRect(x + 3, y + 5, 2, 2); } },
    mandacaru: (g) => { tinta('#3f8a55', .1)(g); g.fillStyle = '#2f6e43'; for (const x of [0, 8, 16, 24]) g.fillRect(x, 0, 3, TX); g.fillStyle = '#f3ecc4'; for (const x of [5, 13, 21, 29]) for (let y = 3; y < TX; y += 8) g.fillRect(x, y, 2, 2); },
    mandacaruTopo: (g) => { tinta('#4c9b63', .1)(g); g.strokeStyle = '#2f6e43'; g.lineWidth = 2; g.beginPath(); for (const a of [0, .785, 1.571, 2.356]) { g.moveTo(16 - Math.cos(a) * 14, 16 - Math.sin(a) * 14); g.lineTo(16 + Math.cos(a) * 14, 16 + Math.sin(a) * 14); } g.stroke(); g.lineWidth = 1; },
    lampiao: (g) => { tinta('#ffd877', .05)(g); g.fillStyle = '#fff3c4'; g.fillRect(8, 8, 16, 16); g.strokeStyle = '#6b3a1c'; g.lineWidth = 5; g.strokeRect(0, 0, TX, TX); g.lineWidth = 1; },
    cal: tinta('#f4f1ec', .06, 4), calAzul: tinta('#3f7fc4', .08, 4), calAmarela: tinta('#e9b44c', .08, 4), calRosa: tinta('#e0928d', .08, 4),
    calVerde: (g) => { tinta('#2e8b6d', .08)(g); g.fillStyle = 'rgba(0,40,30,.35)'; for (let y = 3; y < TX; y += 6) g.fillRect(3, y, 26, 2); },
    calcada: (g) => { tinta('#eceae4', .1, 4)(g); g.fillStyle = '#33363b'; for (let x = 0; x < TX; x += 2) { const y = 12 + Math.sin(x / TX * 6.283) * 7; g.fillRect(x, y, 2, 9); } g.fillStyle = 'rgba(120,120,115,.35)'; for (let i = 0; i < TX; i += 4) { g.fillRect(i, 0, 1, TX); g.fillRect(0, i, TX, 1); } },
    pedraClara: tinta('#d3d0c8', .12, 4),
    barro: (g) => { tinta('#c98d5e', .1)(g); g.strokeStyle = 'rgba(110,62,32,.75)'; g.lineWidth = 1.5; g.beginPath(); for (const p of [[0, 9, 10, 12, 14, 0], [10, 12, 13, 22, 0, 27], [13, 22, 23, 20, 32, 27], [23, 20, 25, 9, 32, 9], [25, 9, 14, 0], [13, 22, 14, 32]]) { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); } g.stroke(); g.lineWidth = 1; },
    palha: (g) => { tinta('#e0b75a', .1)(g); for (let i = 0; i < 44; i++) { g.fillStyle = r() < .5 ? '#c4963a' : '#f1d58a'; g.fillRect(r() * TX, Math.floor(r() * 16) * 2, 6 + r() * 8, 1.4); } },
    mato: (g) => { g.clearRect(0, 0, TX, TX); g.lineWidth = 2.6; for (const [x, t, h] of [[7, 2, 14], [12, 11, 22], [16, 18, 18], [20, 25, 23], [25, 30, 13]]) { g.strokeStyle = r() < .5 ? '#5d9a30' : '#7bb840'; g.beginPath(); g.moveTo(x, 32); g.quadraticCurveTo(x, 32 - h * .6, t, 32 - h); g.stroke(); } g.lineWidth = 1; },
    flor: (g) => { g.clearRect(0, 0, TX, TX); g.strokeStyle = '#4b8a2c'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(16, 32); g.lineTo(16, 14); g.moveTo(16, 26); g.lineTo(9, 20); g.stroke(); g.fillStyle = '#f0532d'; for (let a = 0; a < 5; a++) { g.beginPath(); g.arc(16 + Math.cos(a * 1.257) * 5, 11 + Math.sin(a * 1.257) * 5, 3.8, 0, 7); g.fill(); } g.fillStyle = '#ffd23c'; g.beginPath(); g.arc(16, 11, 3, 0, 7); g.fill(); g.lineWidth = 1; },
    rochaMae: (g) => { tinta('#3c3431', .2, 4)(g); gotas(g, ['#2a2422', '#4f4541'], 10, 4); },
    araucaria: (g) => { tinta('#1f5a45', .1)(g); g.strokeStyle = '#2f7d60'; for (let i = 0; i < 26; i++) { const x = r() * TX, y = r() * TX; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y - 4); g.moveTo(x, y); g.lineTo(x - 5, y - 4); g.stroke(); } },
    talhada: (g) => { tinta('#a39d92', .12)(g); g.strokeStyle = 'rgba(60,55,48,.6)'; g.strokeRect(.5, .5, 31, 31); g.strokeStyle = 'rgba(255,255,255,.3)'; g.strokeRect(2, 2, 28, 28); g.fillStyle = 'rgba(60,110,50,.35)'; g.fillRect(3, 24, 9, 5); g.fillRect(20, 4, 6, 4); },
  };
  for (const [n, f] of Object.entries(D)) { const c = el('canvas', { width: TX, height: TX }), g = c.getContext('2d', { willReadFrequently: true }); f(g); quadros[n] = c; camadas.push(n); }
}
const nCam = (n) => camadas.indexOf(n);
const faceTex = BLOCOS.map((b) => { if (!b.faces) return [0, 0, 0]; const [t, l = t, f = t] = b.faces; return [nCam(t), nCam(l), nCam(f)]; });
const dadosTex = new Uint8Array(TX * TX * 4 * camadas.length);
camadas.forEach((n, k) => { const d = quadros[n].getContext('2d').getImageData(0, 0, TX, TX).data; for (let y = 0; y < TX; y++) dadosTex.set(d.subarray((TX - 1 - y) * TX * 4, (TX - y) * TX * 4), (k * TX + y) * TX * 4); });
const mapa = new T.DataArrayTexture(dadosTex, TX, TX, camadas.length);
Object.assign(mapa, { format: T.RGBAFormat, magFilter: T.NearestFilter, minFilter: T.NearestMipmapLinearFilter, generateMipmaps: true, needsUpdate: true });

// ---------------------------------------------------------------- cena
T.ColorManagement.enabled = false;
const tela = $('tela');
let render;
try { render = new T.WebGLRenderer({ canvas: tela, antialias: !TOQUE, powerPreference: 'high-performance' }); }
catch { $('semGL').hidden = false; throw new Error('WebGL indisponível'); }
render.outputColorSpace = T.LinearSRGBColorSpace;
const cena = new T.Scene(), cam = new T.PerspectiveCamera(70, 1, .05, 400);
cam.rotation.order = 'YXZ'; cena.add(cam);
let razao = Math.min(devicePixelRatio || 1, TOQUE ? 1.75 : 2);
function ajusta() { const w = innerWidth, h = innerHeight; render.setPixelRatio(razao); render.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 82 : 68; cam.updateProjectionMatrix(); }
addEventListener('resize', ajusta); ajusta();

const uni = { mapa: { value: mapa }, dia: { value: new T.Color(1, 1, 1) }, nevoa: { value: new T.Color() }, perto: { value: 50 }, longe: { value: 80 }, tempo: { value: 0 } };
const VERT = `in vec4 dados; in vec4 luz; out vec3 vUv; out vec2 vLuz; out float vD; uniform float tempo;
void main(){ vec3 p = position; if (dados.w > .5) { vec4 m = modelMatrix * vec4(p,1.); float f = dados.w > 1.5 ? dados.y : 1.; float a = sin(tempo*1.6 + m.x*.9 + m.z*.7); if (dados.w > 1.5) p.x += a*.07*f; else p.y += a*.035; }
 vUv = vec3(dados.xy, dados.z); vLuz = luz.xy; vec4 v = modelViewMatrix * vec4(p,1.); vD = length(v.xyz); gl_Position = projectionMatrix * v; }`;
const FRAG = (alfa) => `precision highp sampler2DArray; in vec3 vUv; in vec2 vLuz; in float vD; out vec4 cor; uniform sampler2DArray mapa; uniform vec3 dia; uniform vec3 nevoa; uniform float perto; uniform float longe;
void main(){ vec4 t = texture(mapa, vUv); ${alfa ? '' : 'if (t.a < .5) discard;'} vec3 l = min(vLuz.x * dia + vLuz.y * vec3(1.05,.8,.5), vec3(1.15)); vec3 c = t.rgb * max(l, vec3(.05,.055,.08)); float n = smoothstep(perto, longe, vD); cor = vec4(mix(c, nevoa, n), ${alfa ? 'mix(.72,1.,n)' : '1.'}); }`;
const matSolido = new T.ShaderMaterial({ glslVersion: '300 es', uniforms: uni, vertexShader: VERT, fragmentShader: FRAG(false) });
const matAgua = new T.ShaderMaterial({ glslVersion: '300 es', uniforms: uni, vertexShader: VERT, fragmentShader: FRAG(true), transparent: true, side: T.DoubleSide, depthWrite: false });

const ceu = new T.Mesh(new T.SphereGeometry(300, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false,
  uniforms: { alto: { value: new T.Color() }, baixo: uni.nevoa, sol: { value: new T.Vector3() }, noite: { value: 0 } },
  vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform vec3 alto; uniform vec3 baixo; uniform vec3 sol; uniform float noite;
  float h(vec3 p){ return fract(sin(dot(p, vec3(12.9,78.2,37.7)))*43758.5); }
  void main(){ vec3 n = normalize(d); vec3 c = mix(baixo, alto, smoothstep(.02,.55,n.y)); float s = dot(n, sol);
  c = mix(c, vec3(1.,.93,.7), smoothstep(.9965,.9975,s)); c += vec3(1.,.7,.3)*pow(max(s,0.),24.)*.22*(1.-noite);
  c = mix(c, vec3(.93,.95,1.), smoothstep(.9978,.9985,-s)); vec3 q = floor(n*90.); c += noite*step(.9965,h(q))*smoothstep(.05,.3,n.y)*.7; gl_FragColor = vec4(c,1.); }` }));
ceu.renderOrder = -10; ceu.frustumCulled = false; cena.add(ceu);
const luzAmb = new T.AmbientLight(0xffffff, 2), luzSol = new T.DirectionalLight(0xffffff, 1.6); cena.add(luzAmb, luzSol, luzSol.target);

let dia = 1200000, horaBase = 300000, horaEm = performance.now();
const C = (h) => new T.Color(h), ceuCores = { altoD: C('#3b8fd4'), baixoD: C('#cfe7f0'), altoN: C('#0b1233'), baixoN: C('#1c2850'), tarde: C('#f2a062'), luzD: C('#fffaf0'), luzN: C('#46558c'), luzT: C('#ffc99a'), agua: C('#1c6f8c') };
const degrau = (a, b, v) => { const t = prende((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function pintaCeu(submerso) {
  const t = ((horaBase + performance.now() - horaEm) % dia) / dia, a = (t < .65 ? t / .65 * .5 : .5 + (t - .65) / .35 * .5) * Math.PI * 2, e = Math.sin(a);
  const d = degrau(-.14, .2, e), tarde = Math.max(0, 1 - Math.abs(e - .04) / .26);
  ceu.material.uniforms.sol.value.set(Math.cos(a) * .92, e, .38).normalize(); ceu.material.uniforms.noite.value = 1 - d;
  ceu.material.uniforms.alto.value.copy(ceuCores.altoN).lerp(ceuCores.altoD, d);
  uni.nevoa.value.copy(ceuCores.baixoN).lerp(ceuCores.baixoD, d).lerp(ceuCores.tarde, tarde * .75);
  uni.dia.value.copy(ceuCores.luzN).lerp(ceuCores.luzD, d).lerp(ceuCores.luzT, tarde * .5);
  const f = op.dist * L; uni.perto.value = f * .62; uni.longe.value = f * .98;
  if (submerso) { uni.nevoa.value.lerp(ceuCores.agua, .85); uni.perto.value = 1; uni.longe.value = 22; }
  luzAmb.intensity = .7 + 1.4 * d; luzAmb.color.copy(uni.dia.value); luzSol.intensity = .3 + 1.5 * d; luzSol.color.copy(uni.dia.value);
}

// ---------------------------------------------------------------- pedaços do mundo
let ger = null, feito = new Map(), pedacos = new Map();
const ch = (cx, cz) => cx + ',' + cz;
function bloco(x, y, z) { // -1 quando ainda não carregou
  if (y < 0) return ID['Rocha-mãe']; if (y >= ALT) return 0;
  const cx = x >> 4, cz = z >> 4, p = pedacos.get(ch(cx, cz)); return p ? p.d[indice(x & 15, y, z & 15)] : -1;
}
function resumo(p) { // topo de cada coluna e lampiões, usados na luz
  p.topo.fill(0); p.lamp.length = 0;
  for (let y = ALT - 1; y > 0; y--) for (let i = 0; i < 256; i++) { const b = p.d[y * 256 + i]; if (b && !p.topo[i] && opaco[b]) p.topo[i] = y; if (b === ID['Lampião']) p.lamp.push(i & 15, y, i >> 4); }
}
function gera(cx, cz) {
  const p = { cx, cz, d: ger.pedaco(cx, cz), topo: new Uint8Array(256), lamp: [], malha: null, agua: null, pronto: false, sujo: false };
  const e = feito.get(ch(cx, cz)); if (e) for (const [i, b] of e) p.d[i] = b;
  resumo(p); pedacos.set(ch(cx, cz), p); return p;
}
const W = 18, SY = W * W, FACES = [
  { n: [0, 1, 0], u: [0, 0, 1], v: [1, 0, 0], t: 0, s: 1 }, { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], t: 2, s: .58 },
  { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0], t: 1, s: .8 }, { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0], t: 1, s: .8 },
  { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], t: 1, s: .7 }, { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0], t: 1, s: .7 },
];
const passoDe = (a) => a[0] + a[2] * W + a[1] * SY;
for (const f of FACES) {
  f.o = passoDe(f.n);
  f.c = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => {
    const p = [0, 1, 2].map((k) => .5 + f.n[k] * .5 + f.u[k] * (a - .5) + f.v[k] * (b - .5));
    const s1 = passoDe(f.u) * (a * 2 - 1), s2 = passoDe(f.v) * (b * 2 - 1); return { p, a, b, s1: f.o + s1, s2: f.o + s2, s3: f.o + s1 + s2 };
  });
}
const pad = new Uint8Array(SY * (ALT + 2)), PT = 26, topos = new Uint8Array(PT * PT), AO = [.5, .68, .85, 1];
const OITO = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function luzCeu(x, y, z) { // x e z do pedaço; perto da borda da cobertura ainda entra claridade
  const i = (z + 5) * PT + x + 5; if (y > topos[i]) return 1;
  let m = .2; for (const [a, b] of OITO) for (let d = 1; d <= 4; d++) if (y > topos[i + (b * PT + a) * d]) { m = Math.max(m, 1 - .17 * d); break; }
  return m;
}
class Balde { constructor() { this.p = []; this.d = []; this.l = []; this.i = []; this.n = 0; } }
function geometria(b) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(b.p), 3)); g.setAttribute('dados', new T.BufferAttribute(new Uint8Array(b.d), 4)); g.setAttribute('luz', new T.BufferAttribute(new Uint8Array(b.l), 4, true));
  g.setIndex(new T.BufferAttribute(b.n > 65535 ? new Uint32Array(b.i) : new Uint16Array(b.i), 1)); g.computeBoundingSphere(); return g;
}
function modela(p) {
  const viz = []; for (let k = -1; k <= 1; k++) for (let i = -1; i <= 1; i++) viz.push(pedacos.get(ch(p.cx + i, p.cz + k)));
  pad.fill(ID['Rocha-mãe'], 0, SY); pad.fill(0, SY * (ALT + 1));
  for (let z = -1; z <= L; z++) for (let x = -1; x <= L; x++) {
    const q = viz[((z >> 4) + 1) * 3 + (x >> 4) + 1], o = (z & 15) * 16 + (x & 15), a = (z + 1) * W + x + 1;
    for (let y = 0; y < ALT; y++) pad[a + (y + 1) * SY] = q.d[y * 256 + o];
  }
  for (let z = -5; z < 21; z++) for (let x = -5; x < 21; x++) topos[(z + 5) * PT + x + 5] = viz[((z >> 4) + 1) * 3 + (x >> 4) + 1].topo[(z & 15) * 16 + (x & 15)];
  const lamp = []; viz.forEach((q, n) => { const ox = (n % 3 - 1) * 16, oz = (Math.floor(n / 3) - 1) * 16; for (let i = 0; i < q.lamp.length; i += 3) { const x = q.lamp[i] + ox + .5, z = q.lamp[i + 2] + oz + .5; if (x > -9 && x < 25 && z > -9 && z < 25) lamp.push(x, q.lamp[i + 1] + .5, z); } });
  const claro = (x, y, z) => { let m = 0; for (let i = 0; i < lamp.length; i += 3) { const dx = lamp[i] - x, dy = lamp[i + 1] - y, dz = lamp[i + 2] - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 < 81) m = Math.max(m, (1 - Math.sqrt(d2) / 9) ** 1.2); } return m; };
  const S = new Balde(), A = new Balde();
  for (let y = 0; y < ALT; y++) for (let z = 0; z < L; z++) for (let x = 0; x < L; x++) {
    const o = (y + 1) * SY + (z + 1) * W + x + 1, b = pad[o]; if (!b) continue;
    const tipo = BLOCOS[b].tipo, tex = faceTex[b];
    if (tipo === 'planta') {
      const s = luzCeu(x, y, z) * 245, l = claro(x + .5, y + .5, z + .5) * 255;
      for (const [x0, z0, x1, z1] of [[.12, .12, .88, .88], [.88, .88, .12, .12], [.12, .88, .88, .12], [.88, .12, .12, .88]]) {
        S.p.push(x + x0, y, z + z0, x + x1, y, z + z1, x + x1, y + 1, z + z1, x + x0, y + 1, z + z0);
        S.d.push(0, 0, tex[0], 2, 1, 0, tex[0], 2, 1, 1, tex[0], 2, 0, 1, tex[0], 2);
        for (let k = 0; k < 4; k++) S.l.push(s, l, 0, 0); S.i.push(S.n, S.n + 1, S.n + 2, S.n, S.n + 2, S.n + 3); S.n += 4;
      }
      continue;
    }
    const agua = tipo === 'agua', q = agua ? A : S, brilha = BLOCOS[b].luz;
    for (const f of FACES) {
      const v = pad[o + f.o]; if (opaco[v] || v === b || (agua && y === 0)) continue;
      const cx = x + f.n[0], cy = y + f.n[1], cz = z + f.n[2], s = luzCeu(cx, cy, cz) * f.s, ao = [];
      for (const c of f.c) {
        const raso = agua && c.p[1] === 1 && pad[o + SY] !== b ? .14 : 0, X = x + c.p[0], Y = y + c.p[1] - raso, Z = z + c.p[2];
        const a = opaco[pad[o + c.s1]], e = opaco[pad[o + c.s2]], k = agua ? 3 : a && e ? 0 : 3 - a - e - opaco[pad[o + c.s3]]; ao.push(k);
        q.p.push(X, Y, Z); q.d.push(c.a, c.b, tex[f.t], raso ? 1 : 0); q.l.push(s * AO[k] * 255, brilha ? 255 : lamp.length ? claro(X, Y, Z) * AO[k] * (.5 + f.s * .5) * 255 : 0, 0, 0);
      }
      const n = q.n; if (ao[0] + ao[2] >= ao[1] + ao[3]) q.i.push(n, n + 1, n + 2, n, n + 2, n + 3); else q.i.push(n + 1, n + 2, n + 3, n + 1, n + 3, n); q.n += 4;
    }
  }
  for (const [k, bal, mat] of [['malha', S, matSolido], ['agua', A, matAgua]]) {
    if (p[k]) { cena.remove(p[k]); p[k].geometry.dispose(); p[k] = null; }
    if (bal.n) { const m = p[k] = new T.Mesh(geometria(bal), mat); m.position.set(p.cx * L, 0, p.cz * L); m.matrixAutoUpdate = false; m.updateMatrix(); cena.add(m); }
  }
  p.pronto = true; p.sujo = false;
}
function joga(p) { for (const k of ['malha', 'agua']) if (p[k]) { cena.remove(p[k]); p[k].geometry.dispose(); } pedacos.delete(ch(p.cx, p.cz)); }
const espiral = []; for (let i = -12; i <= 12; i++) for (let k = -12; k <= 12; k++) espiral.push([i, k, Math.hypot(i, k)]); espiral.sort((a, b) => a[2] - b[2]);
const vizinhos = (cx, cz) => { for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) if (!pedacos.has(ch(cx + i, cz + k))) return false; return true; };
let ultimoPed = '', completo = false; const urgentes = new Set();
function carrega(x, z, ms) {
  for (const p of urgentes) if (pedacos.get(ch(p.cx, p.cz)) === p && vizinhos(p.cx, p.cz)) modela(p); urgentes.clear();
  const cx = Math.floor(x) >> 4, cz = Math.floor(z) >> 4, k = ch(cx, cz) + op.dist;
  if (k !== ultimoPed) { ultimoPed = k; completo = false; for (const p of [...pedacos.values()]) if (Math.hypot(p.cx - cx, p.cz - cz) > op.dist + 3) joga(p); }
  if (completo) return;
  const fim = performance.now() + ms;
  for (const [i, j, r] of espiral) {
    if (r > op.dist + .5) break;
    const a = cx + i, b = cz + j; let p = pedacos.get(ch(a, b)); if (p && p.pronto && !p.sujo) continue;
    for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) if (!pedacos.has(ch(a + u, b + v))) { gera(a + u, b + v); if (performance.now() > fim) return; }
    modela(pedacos.get(ch(a, b))); if (performance.now() > fim) return;
  }
  completo = true;
}
function muda(x, y, z, b) {
  const cx = x >> 4, cz = z >> 4, p = pedacos.get(ch(cx, cz)); if (!p) return;
  const i = indice(x & 15, y, z & 15), antes = p.d[i]; if (antes === b) return;
  p.d[i] = b; resumo(p); urgentes.add(p);
  const lx = x & 15, lz = z & 15, luz = antes === ID['Lampião'] || b === ID['Lampião'];
  for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) {
    if (!u && !v) continue; const q = pedacos.get(ch(cx + u, cz + v)); if (!q || !q.pronto) continue;
    const du = u < 0 ? lx : u > 0 ? 15 - lx : 0, dv = v < 0 ? lz : v > 0 ? 15 - lz : 0, d = Math.max(du, dv);
    if (d === 0) urgentes.add(q); else if (luz ? d < 9 : d < 5) { q.sujo = true; completo = false; }
  }
}
function limpaMundo() { for (const p of [...pedacos.values()]) joga(p); urgentes.clear(); ultimoPed = ''; completo = false; }

// ---------------------------------------------------------------- bonecos de barro
export const PELES = ['#8d5a3b', '#c98d62', '#f0c49b', '#5b3a28', '#b5532f', '#e8d6c2'];
export const ROUPAS = ['#ffc928', '#1f6fb2', '#d8403a', '#2e8b6d', '#d9649c', '#f4f1ec', '#6a4bb0', '#33363b'];
export const CHAPEUS = ['Cabelo', 'Palha', 'Boné', 'Flores', 'Cangaço'];
const geo = {
  corpo: new T.CylinderGeometry(.19, .3, .62, 14), cabeca: new T.SphereGeometry(.25, 18, 14), membro: new T.CapsuleGeometry(.075, .34, 4, 10), perna: new T.CapsuleGeometry(.095, .28, 4, 10), olho: new T.SphereGeometry(.035, 8, 6), nariz: new T.SphereGeometry(.045, 8, 6),
  meia: new T.SphereGeometry(.27, 18, 8, 0, 7, 0, 1.5), aba: new T.CylinderGeometry(.46, .48, .035, 20), copa: new T.CylinderGeometry(.17, .25, .2, 16), viseira: new T.CylinderGeometry(.2, .2, .03, 16), flor: new T.SphereGeometry(.07, 8, 6), lua: new T.CylinderGeometry(.36, .36, .05, 20, 1, false, 0, Math.PI), barra: new T.CylinderGeometry(.305, .315, .07, 14),
};
const mats = new Map(), lam = (c) => { if (!mats.has(c)) mats.set(c, new T.MeshLambertMaterial({ color: c })); return mats.get(c); };
function boneco(v) {
  const g = new T.Group(), pele = lam(PELES[v[0] % PELES.length]), cor = ROUPAS[v[1] % ROUPAS.length], roupa = lam(cor), poe = (pai, ge, m, x, y, z) => { const o = new T.Mesh(ge, m); o.position.set(x, y, z); pai.add(o); return o; };
  const corpo = new T.Group(); g.add(corpo);
  poe(corpo, geo.corpo, roupa, 0, .82, 0); poe(corpo, geo.barra, lam(cor === '#f4f1ec' ? '#d8403a' : '#f4f1ec'), 0, .55, 0);
  const cab = new T.Group(); cab.position.y = 1.34; corpo.add(cab); poe(cab, geo.cabeca, pele, 0, 0, 0);
  for (const x of [-.09, .09]) poe(cab, geo.olho, lam('#1b1410'), x, .03, -.23); poe(cab, geo.nariz, pele, 0, -.03, -.25);
  const membro = (ge, m, x, y, c) => { const p = new T.Group(); p.position.set(x, y, 0); g.add(p); poe(p, ge, m, 0, -c, 0); return p; };
  const bE = membro(geo.membro, pele, -.29, 1.06, .2), bD = membro(geo.membro, pele, .29, 1.06, .2), pE = membro(geo.perna, pele, -.12, .5, .25), pD = membro(geo.perna, pele, .12, .5, .25);
  const h = v[2] % CHAPEUS.length, palha = lam('#e5bd62');
  if (h !== 1 && h !== 4) { const c = poe(cab, geo.meia, lam(h === 2 ? '#1f6fb2' : '#2b1a12'), 0, .02, .02); c.rotation.x = .25; }
  if (h === 1) { poe(cab, geo.aba, palha, 0, .13, 0); poe(cab, geo.copa, palha, 0, .22, 0); }
  if (h === 2) poe(cab, geo.viseira, lam('#1f6fb2'), 0, .1, -.22);
  if (h === 3) for (let i = 0; i < 7; i++) poe(cab, geo.flor, lam(['#ffc928', '#d8403a', '#d9649c'][i % 3]), Math.cos(i * .9) * .24, .15, Math.sin(i * .9) * .24);
  if (h === 4) { const l = poe(cab, geo.lua, lam('#7a4a2a'), 0, .1, -.12); l.rotation.set(Math.PI / 2, Math.PI / 2, 0); poe(cab, geo.meia, lam('#7a4a2a'), 0, .02, 0); for (const [x, y] of [[0, .33], [-.16, .27], [.16, .27]]) { const f = poe(cab, geo.olho, lam('#ffc928'), x, y, -.16); f.scale.setScalar(1.2); } }
  g.userData = { cab, bE, bD, pE, pD, fase: 0, golpe: 0 }; return g;
}
function anima(g, vel, dt, incl, voando) {
  const u = g.userData, f = Math.min(1, vel / 4); u.fase += dt * (4 + vel * 1.7) * (vel > .3 ? 1 : 0); u.f = (u.f ?? 0) + (f - (u.f ?? 0)) * Math.min(1, dt * 10);
  const s = Math.sin(u.fase) * .85 * u.f; u.golpe = Math.max(0, u.golpe - dt * 4);
  u.pE.rotation.x = voando ? -.3 : s; u.pD.rotation.x = voando ? -.15 : -s; u.bE.rotation.x = -s * .8; u.bD.rotation.x = s * .8 + Math.sin(u.golpe * Math.PI) * 1.7; u.bE.rotation.z = voando ? -.7 : -.12; u.bD.rotation.z = voando ? .7 : .12; u.cab.rotation.x = incl * .7;
}
function placa(nome) {
  const c = el('canvas', { width: 256, height: 56 }), g = c.getContext('2d'); g.font = '700 32px Texto, sans-serif'; const w = Math.min(240, g.measureText(nome).width + 28);
  g.fillStyle = 'rgba(13,50,72,.82)'; g.beginPath(); g.roundRect(128 - w / 2, 4, w, 48, 14); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nome, 128, 29, 224);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false, transparent: true })); s.renderOrder = 5; return s;
}

// ---------------------------------------------------------------- jogador e física
const eu = { p: [0, 0, 0], v: [0, 0, 0], yaw: 0, pitch: 0, chao: false, voando: false, agua: false, corpo: null, visual: guarda.le('visual', [0, 0, 1]), vis: 0 };
const RAIO = .29, ALTURA = 1.68, OLHO = 1.5;
function bate(x, y, z) {
  for (let j = Math.floor(y); j <= Math.floor(y + ALTURA); j++) for (let i = Math.floor(x - RAIO); i <= Math.floor(x + RAIO); i++) for (let k = Math.floor(z - RAIO); k <= Math.floor(z + RAIO); k++) { const b = bloco(i, j, k); if (b < 0 || solido[b]) return true; }
  return false;
}
function anda(eixo, d) {
  const p = eu.p, t = [...p]; t[eixo] += d;
  if (!bate(...t)) { p[eixo] = t[eixo]; return false; }
  const m = eixo === 1 ? (d > 0 ? ALTURA : 0) : d > 0 ? RAIO : -RAIO, borda = d > 0 ? Math.floor(t[eixo] + m) - m - .001 : Math.floor(t[eixo] + m) + 1 - m + .001;
  const s = [...p]; s[eixo] = borda; if (Math.abs(borda - p[eixo]) <= Math.abs(d) + .002 && !bate(...s)) p[eixo] = borda;
  return true;
}
const ent = { x: 0, y: 0, corre: false, pula: false, desce: false, quebra: false, poe: false };
function fisica(dt) {
  const { p, v } = eu; if (bloco(Math.floor(p[0]), 1, Math.floor(p[2])) < 0) return;
  eu.agua = bloco(Math.floor(p[0]), Math.floor(p[1] + .7), Math.floor(p[2])) === ID['Água'];
  const m = Math.min(1, Math.hypot(ent.x, ent.y)), vel = eu.voando ? (ent.corre ? 18 : 10) : eu.agua ? 3.2 : ent.corre ? 6.8 : 4.4, s = Math.sin(eu.yaw), c = Math.cos(eu.yaw), n = m > .01 ? m / Math.hypot(ent.x, ent.y) : 0;
  const ax = (ent.x * c + ent.y * s) * n * vel, az = (-ent.x * s + ent.y * c) * n * vel, k = Math.min(1, dt * (eu.chao || eu.voando ? 14 : 6)); v[0] += (ax - v[0]) * k; v[2] += (az - v[2]) * k;
  if (eu.voando) v[1] += ((ent.pula ? 9 : ent.desce ? -9 : 0) - v[1]) * Math.min(1, dt * 12);
  else if (eu.agua) { v[1] += -9 * dt; v[1] *= 1 - Math.min(1, dt * 2.4); if (ent.pula) v[1] = 3.6; }
  else { v[1] -= 25 * dt; if (ent.pula && eu.chao) { v[1] = 8.3; eu.chao = false; } }
  v[1] = Math.max(v[1], -40);
  const n2 = Math.ceil(Math.max(Math.abs(v[0]), Math.abs(v[1]), Math.abs(v[2])) * dt / .4) || 1; let lado = false; const cai = v[1] <= 0;
  for (let i = 0; i < n2; i++) {
    if (anda(0, v[0] * dt / n2)) { lado = true; } if (anda(2, v[2] * dt / n2)) { lado = true; }
    if (anda(1, v[1] * dt / n2)) { eu.chao = cai; v[1] = 0; if (eu.voando && cai && ent.desce) voar(false); } else if (Math.abs(v[1]) > .8) eu.chao = false;
  }
  if (lado && m > .3 && !eu.voando) { // sobe degrau de um bloco sozinho; na água, ajuda a sair
    const dx = Math.sign(Math.abs(ax) > .8 ? ax : 0) * .35, dz = Math.sign(Math.abs(az) > .8 ? az : 0) * .35;
    if (eu.chao && !bate(p[0], p[1] + 1.05, p[2]) && (!bate(p[0] + dx, p[1] + 1.05, p[2] + dz) || (dx && !bate(p[0] + dx, p[1] + 1.05, p[2])) || (dz && !bate(p[0], p[1] + 1.05, p[2] + dz)))) { v[1] = 8.3; eu.chao = false; }
    else if (eu.agua) v[1] = Math.max(v[1], 5.5);
  }
  p[0] = prende(p[0], -LIMITE, LIMITE); p[2] = prende(p[2], -LIMITE, LIMITE); if (p[1] < -10) vaiPara(ger.nascer());
}
function desentala() {
  // a posição salva é arredondada; encostado na parede, basta um empurrãozinho
  for (const y of [0, .01, -.01]) for (const x of [0, .02, -.02]) for (const z of [0, .02, -.02]) if (!bate(eu.p[0] + x, eu.p[1] + y, eu.p[2] + z)) { eu.p[0] += x; eu.p[1] += y; eu.p[2] += z; return; }
  for (let i = 0; i < ALT && bate(...eu.p) && bloco(Math.floor(eu.p[0]), 1, Math.floor(eu.p[2])) >= 0; i++) eu.p[1] = Math.floor(eu.p[1]) + 1.01;
}
let esperando = false;
function vaiPara(p) { eu.p = [...p]; eu.v = [0, 0, 0]; esperando = true; $('carregando').hidden = false; }
function voar(v) { eu.voando = v; $('bDesce').hidden = !v; $('oVoar').ariaPressed = String(v); }

// Percorre a grade de blocos ao longo de um raio.
function raio(o, d, de, ate, pega) {
  const p = [o[0] + d[0] * de, o[1] + d[1] * de, o[2] + d[2] * de], c = p.map(Math.floor), s = d.map(Math.sign), dt = d.map((v) => Math.abs(1 / v)), t = [0, 1, 2].map((i) => (s[i] > 0 ? c[i] + 1 - p[i] : p[i] - c[i]) * dt[i] || (d[i] ? 0 : Infinity));
  let n = [0, 0, 0], dist = de;
  for (let i = 0; i < 80 && dist <= ate; i++) { const b = bloco(...c); if (b > 0 && pega(b)) return { c, n, b, d: dist }; const e = t[0] < t[1] ? (t[0] < t[2] ? 0 : 2) : t[1] < t[2] ? 1 : 2; dist = de + t[e]; t[e] += dt[e]; c[e] += s[e]; n = [0, 0, 0]; n[e] = -s[e]; }
  return null;
}
const mira = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.006, 1.006, 1.006)), new T.LineBasicMaterial({ color: 0x1b1410, transparent: true, opacity: .75 })); mira.visible = false; cena.add(mira);
let alvo = null; const dir = new T.Vector3();
function camera() {
  const o = [eu.p[0], eu.p[1] + OLHO + eu.vis, eu.p[2]]; cam.rotation.set(eu.pitch, eu.yaw, 0); cam.updateMatrixWorld(); dir.set(0, 0, -1).applyQuaternion(cam.quaternion); let de = 0;
  if (op.terceira) {
    const l = [Math.cos(eu.yaw) * .45, .35, -Math.sin(eu.yaw) * .45], v = [-dir.x * 4.2 + l[0], -dir.y * 4.2 + l[1], -dir.z * 4.2 + l[2]], t = Math.hypot(...v), u = v.map((x) => x / t), h = raio(o, u, 0, t + .3, (b) => solido[b]), r = h ? Math.max(.25, h.d - .3) : t;
    cam.position.set(o[0] + u[0] * r, o[1] + u[1] * r, o[2] + u[2] * r); de = Math.max(0, (o[0] - cam.position.x) * dir.x + (o[1] - cam.position.y) * dir.y + (o[2] - cam.position.z) * dir.z);
    eu.corpo.visible = r > .9;
  } else { cam.position.set(...o); eu.corpo.visible = false; }
  mao.visible = !op.terceira; cam.updateMatrixWorld();
  alvo = raio(cam.position.toArray(), dir.toArray(), de, de + 6, (b) => BLOCOS[b].tipo !== 'agua'); mira.visible = !!alvo; if (alvo) mira.position.set(alvo.c[0] + .5, alvo.c[1] + .5, alvo.c[2] + .5);
}

// mão em primeira pessoa
const mao = new T.Group(); cam.add(mao); if (TOQUE) mao.scale.setScalar(.72); let maoBloco = null, maoGolpe = 0;
function cuboSolto(b) {
  const q = new Balde(), tex = faceTex[b];
  if (BLOCOS[b].tipo === 'planta') { for (const s of [1, -1]) { for (const [a, e] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { q.p.push((a - .5) * s, e - .5, 0); q.d.push(a, e, tex[0], 0); q.l.push(240, 0, 0, 0); } q.i.push(q.n, q.n + 1, q.n + 2, q.n, q.n + 2, q.n + 3); q.n += 4; } }
  else for (const f of FACES) { for (const c of f.c) { q.p.push(c.p[0] - .5, c.p[1] - .5, c.p[2] - .5); q.d.push(c.a, c.b, tex[f.t], 0); q.l.push(f.s * 255, BLOCOS[b].luz ? 255 : 0, 0, 0); } q.i.push(q.n, q.n + 1, q.n + 2, q.n, q.n + 2, q.n + 3); q.n += 4; }
  return new T.Mesh(geometria(q), matSolido);
}
function vesteMao() {
  while (mao.children.length) mao.remove(mao.children[0]); if (maoBloco) maoBloco.geometry.dispose();
  const b = new T.Mesh(geo.membro, lam(PELES[eu.visual[0] % PELES.length])); b.scale.setScalar(TOQUE ? .42 : .55); b.position.set(.02, -.045, .08); b.rotation.set(-1.1, 0, -.25);
  maoBloco = cuboSolto(barra[sel]); maoBloco.scale.setScalar(TOQUE ? .075 : .105); maoBloco.rotation.set(.1, .7, 0); maoBloco.position.set(0, .03, 0); mao.add(b, maoBloco);
}

// ---------------------------------------------------------------- mexer nos blocos
let ultimaAcao = 0; const outros = new Map();
function age(agora) {
  if (!ent.quebra && !ent.poe || agora - ultimaAcao < 240 || !alvo) return;
  const q = ent.quebra;
  if (q) { if (BLOCOS[alvo.b].fixo) return; troca(...alvo.c, 0); som(alvo.b, true); }
  else {
    const c = BLOCOS[alvo.b].tipo === 'planta' ? alvo.c : alvo.c.map((v, i) => v + alvo.n[i]), b = barra[sel], ja = bloco(...c);
    if (c[1] < 1 || c[1] >= ALT || ja < 0 || solido[ja]) return;
    if (BLOCOS[b].tipo === 'planta' && !solido[Math.max(0, bloco(c[0], c[1] - 1, c[2]))]) return;
    if (solido[b]) for (const p of [eu.p, ...[...outros.values()].map((o) => o.p)]) if (p[0] + RAIO > c[0] && p[0] - RAIO < c[0] + 1 && p[2] + RAIO > c[2] && p[2] - RAIO < c[2] + 1 && p[1] + ALTURA > c[1] && p[1] < c[1] + 1) return;
    troca(...c, b); som(b, false);
  }
  ultimaAcao = agora; maoGolpe = 1; eu.corpo.userData.golpe = 1; eu.bateu = true;
}
function troca(x, y, z, b) {
  muda(x, y, z, b); manda({ t: 'bloco', x, y, z, b });
  if (!b && BLOCOS[Math.max(0, bloco(x, y + 1, z))].tipo === 'planta') troca(x, y + 1, z, 0); // a planta cai junto
}
let audio; function som(b, quebra) {
  if (!op.som) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume();
    const n = audio.sampleRate * .11 | 0, buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const f = audio.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2; f.frequency.value = ([ID.Pedra, ID.Vidro, ID.Tijolo, ID.Telha].includes(b) ? 1500 : [ID['Tronco'], ID['Tábua']].includes(b) ? 520 : 850) * (quebra ? .8 : 1.15) * (.9 + Math.random() * .2);
    const g = audio.createGain(); g.gain.value = .7; const s = audio.createBufferSource(); s.buffer = buf; s.connect(f).connect(g).connect(audio.destination); s.start();
  } catch {}
}

// ---------------------------------------------------------------- barra de blocos
const VAGAS = 6; let sel = 0, barra = guarda.le('barra', null);
if (!Array.isArray(barra) || barra.length !== VAGAS || !barra.every(podeColocar)) barra = ['Tijolo', 'Tábua', 'Cal branca', 'Telha', 'Vidro', 'Lampião'].map((n) => ID[n]);
function icone(b) {
  const c = el('canvas', { width: 64, height: 64 }), g = c.getContext('2d'), f = BLOCOS[b].faces, [t, l = t] = f; g.imageSmoothingEnabled = false;
  if (BLOCOS[b].tipo === 'planta') { g.drawImage(quadros[t], 6, 6, 52, 52); return c; }
  const face = (n, a, b_, c_, d, e, h, s) => { g.setTransform(a, b_, c_, d, e, h); g.drawImage(quadros[n], 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(0,0,0,${s})`; g.fillRect(0, 0, 32, 32); g.globalCompositeOperation = 'source-over'; };
  const k = 26 / 32, m = 13 / 32, v = 30 / 32; face(l, k, m, 0, v, 6, 19, .12); face(l, k, -m, 0, v, 32, 32, .3); face(t, k, m, -k, m, 32, 6, 0); return c;
}
function pintaBarra() {
  $('barra').replaceChildren(...barra.map((b, i) => el('button', { className: 'vaga', ariaLabel: BLOCOS[b].nome, ariaPressed: String(i === sel), onclick: () => escolhe(i) }, icone(b))), el('button', { className: 'vaga', id: 'bMais', ariaLabel: 'Todos os blocos', onclick: () => abre('paleta') }, svg('M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z')));
  vesteMao();
}
function escolhe(i) { sel = i; pintaBarra(); const n = $('nomeBloco'); n.textContent = BLOCOS[barra[i]].nome; n.classList.remove('some'); void n.offsetWidth; n.classList.add('some'); }
function svg(d) { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; }
for (const b of document.querySelectorAll('[data-i]')) b.prepend(svg(b.dataset.i));
$('listaBlocos').append(...BLOCOS.map((b, i) => (podeColocar(i) ? el('button', { className: 'bloco', onclick: () => { barra[sel] = i; guarda.poe('barra', barra); fecha(); escolhe(sel); } }, icone(i), b.nome) : null)).filter(Boolean));

// ---------------------------------------------------------------- comandos
let aberto = null;
const jogando = () => sala && !aberto && !esperando;
function abre(id) { solta(); aberto = id; $(id).hidden = false; if (document.pointerLockElement) document.exitPointerLock(); if (id === 'menu') pintaPessoas(); }
function fecha() { if (aberto) $(aberto).hidden = true; aberto = null; }
for (const b of document.querySelectorAll('[data-fecha]')) b.onclick = fecha;
for (const f of document.querySelectorAll('.folha')) f.addEventListener('pointerdown', (e) => { if (e.target === f) fecha(); });
const teclas = new Set(), manche = { id: null, x: 0, y: 0 }, olhares = new Map();
function solta() { teclas.clear(); Object.assign(ent, { x: 0, y: 0, corre: false, pula: false, desce: false, quebra: false, poe: false }); manche.id = null; olhares.clear(); $('manche').hidden = true; for (const b of document.querySelectorAll('.acao')) b.classList.remove('ligado'); }
function gira(dx, dy, f) { const s = f * op.sens; eu.yaw = (eu.yaw - dx * s) % (Math.PI * 2); eu.pitch = prende(eu.pitch - dy * s, -1.54, 1.54); }
const arrasta = (e) => { const o = olhares.get(e.pointerId); if (!o) return false; gira(e.clientX - o.x, e.clientY - o.y, .0062); o.x = e.clientX; o.y = e.clientY; return true; };
tela.addEventListener('pointerdown', (e) => {
  if (!jogando()) return; e.preventDefault();
  if (e.pointerType === 'mouse') { if (document.pointerLockElement === tela) { if (e.button === 0) ent.quebra = true; if (e.button === 2) ent.poe = true; } else { try { const r = tela.requestPointerLock?.(); r?.catch?.(() => {}); } catch {} } return; }
  try { tela.setPointerCapture(e.pointerId); } catch {}
  if (e.clientX < innerWidth * .45 && e.clientY > innerHeight * .3 && manche.id === null) { manche.id = e.pointerId; manche.x = e.clientX; manche.y = e.clientY; if (!$('dica').hidden) { $('dica').hidden = true; guarda.poe('andou', true); } const m = $('manche'); m.hidden = false; m.style.left = e.clientX + 'px'; m.style.top = e.clientY + 'px'; m.firstElementChild.style.transform = ''; }
  else olhares.set(e.pointerId, { x: e.clientX, y: e.clientY });
});
tela.addEventListener('pointermove', (e) => {
  if (e.pointerId === manche.id) {
    let dx = (e.clientX - manche.x) / 52, dy = (e.clientY - manche.y) / 52; const r = Math.hypot(dx, dy); ent.corre = r > 1.35; if (r > 1) { dx /= r; dy /= r; }
    ent.x = r < .15 ? 0 : dx; ent.y = r < .15 ? 0 : dy; $('manche').firstElementChild.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; $('manche').classList.toggle('corre', ent.corre);
  } else arrasta(e);
});
const larga = (e) => { if (e.pointerId === manche.id) { manche.id = null; ent.x = ent.y = 0; ent.corre = false; $('manche').hidden = true; } olhares.delete(e.pointerId); };
for (const t of ['pointerup', 'pointercancel']) tela.addEventListener(t, larga);
document.addEventListener('mousemove', (e) => { if (document.pointerLockElement === tela) gira(e.movementX, e.movementY, .0024); });
document.addEventListener('mouseup', (e) => { if (e.button === 0) ent.quebra = false; if (e.button === 2) ent.poe = false; });
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) { ent.quebra = ent.poe = false; } });
document.addEventListener('contextmenu', (e) => { if (sala) e.preventDefault(); });
for (const [b, k] of [['bQuebra', 'quebra'], ['bPoe', 'poe'], ['bPula', 'pula'], ['bDesce', 'desce']]) {
  const e_ = $(b); let ultimo = 0;
  e_.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!jogando()) return; try { e_.setPointerCapture(e.pointerId); } catch {} ent[k] = true; ultimaAcao = 0; e_.classList.add('ligado'); olhares.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (k === 'pula') { if (e.timeStamp - ultimo < 280) voar(!eu.voando); ultimo = e.timeStamp; } });
  e_.addEventListener('pointermove', arrasta);
  for (const t of ['pointerup', 'pointercancel']) e_.addEventListener(t, (e) => { ent[k] = false; e_.classList.remove('ligado'); olhares.delete(e.pointerId); });
}
let ultimoEspaco = 0;
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && aberto) return fecha(); if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName) || !sala || e.ctrlKey || e.metaKey) return;
  if (aberto) { if (e.code === 'KeyE') fecha(); return; } if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; }
  teclas.add(e.code);
  if (e.code === 'Space') { e.preventDefault(); if (e.timeStamp - ultimoEspaco < 280) voar(!eu.voando); ultimoEspaco = e.timeStamp; }
  else if (e.code === 'KeyV') visao(); else if (e.code === 'KeyF') voar(!eu.voando); else if (e.code === 'KeyE') abre('paleta'); else if (e.code === 'KeyM') abre('menu'); else if (e.code === 'KeyT' || e.code === 'Enter') { e.preventDefault(); abreConversa(); } else if (/^Digit[1-6]$/.test(e.code)) escolhe(+e.code[5] - 1);
  mexe();
});
addEventListener('keyup', (e) => { if (teclas.delete(e.code)) mexe(); });
addEventListener('blur', () => solta());
addEventListener('wheel', (e) => { if (jogando()) escolhe((sel + (e.deltaY > 0 ? 1 : VAGAS - 1)) % VAGAS); }, { passive: true });
function mexe() { const k = (...l) => l.some((c) => teclas.has(c)); ent.x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'); ent.y = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp'); ent.pula = k('Space'); ent.corre = k('ShiftLeft') && !eu.voando || k('ControlLeft'); ent.desce = k('ShiftLeft'); }
function visao() { op.terceira = !op.terceira; salvaOp(); pintaVisao(); }
function pintaVisao() { $('bVisao').ariaLabel = $('bVisao').title = op.terceira ? 'Mudar para primeira pessoa' : 'Mudar para terceira pessoa'; $('bVisao').lastChild.textContent = op.terceira ? '3ª' : '1ª'; }
$('bVisao').onclick = visao; $('bMenu').onclick = () => abre('menu'); pintaVisao();

// ---------------------------------------------------------------- conexão
let ws, sala = null, meuId = null, pedido = null, tenta = 0, fechou = false, relRe, dono = null, livre = true, lista = [];
const manda = (m) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };
let relAviso; function avisa(t, fica) { $('aviso').textContent = t; $('aviso').hidden = false; clearTimeout(relAviso); if (!fica) relAviso = setTimeout(() => { $('aviso').hidden = true; }, 4000); }
function conecta() {
  clearTimeout(relRe); fechou = false; const w = ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
  w.onopen = () => { tenta = 0; manda(pedido); }; w.onmessage = (e) => { if (w === ws) recebe(JSON.parse(e.data)); };
  w.onclose = () => { if (w !== ws || fechou) return; avisa('Sem conexão. Tentando voltar…', true); relRe = setTimeout(conecta, Math.min(6000, 600 * 2 ** tenta++)); };
}
setInterval(() => manda({ t: 'oi' }), 25000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (pedido && !fechou && (!ws || ws.readyState > 1)) conecta(); acorda(); } else solta(); });
let trava; async function acorda() { try { if (sala && navigator.wakeLock && (!trava || trava.released)) trava = await navigator.wakeLock.request('screen'); } catch {} }
function entrar(codigo) {
  const nome = $('nome').value.trim(); if (!nome) { avisa('Escreva seu nome para entrar.'); $('nome').focus(); return; }
  guarda.poe('nome', nome); guarda.poe('visual', eu.visual);
  if (ws) { fechou = true; ws.close(); } const m = guarda.le('mundos', {})[codigo], v = eu.visual;
  pedido = { t: codigo ? 'entrar' : 'criar', codigo, nome, visual: { pele: v[0], roupa: v[1], chapeu: v[2] }, chave: m?.chave }; tenta = 0; avisa(codigo ? 'Abrindo o mundo…' : 'Criando o mundo…', true); conecta();
}
function volta(t) { fechou = true; ws?.close(); pedido = null; sala = null; fecha(); solta(); for (const o of [...outros.keys()]) tiraOutro(o); history.replaceState(null, '', '/'); entrada(); if (t) avisa(t); else $('aviso').hidden = true; }
function recebe(m) {
  switch (m.t) {
    case 'entrou': {
      const mesma = sala === m.codigo; sala = m.codigo; meuId = m.id; $('aviso').hidden = true; pedido = { ...pedido, t: 'entrar', codigo: sala, chave: m.chave };
      const g = guarda.le('mundos', {}); g[sala] = { chave: m.chave, em: Date.now() }; guarda.poe('mundos', Object.fromEntries(Object.entries(g).sort((a, b) => b[1].em - a[1].em).slice(0, 12)));
      history.replaceState(null, '', '/?mundo=' + sala); dia = m.dia; horaBase = m.hora; horaEm = performance.now();
      feito = new Map(Object.entries(m.edicoes).map(([k, l]) => { const e = new Map(); for (let i = 0; i < l.length; i += 2) e.set(l[i], l[i + 1]); return [k, e]; }));
      limpaMundo(); ger = criaGerador(m.semente); vesteCorpo();
      if (!mesma) { $('falas').replaceChildren(); for (const o of [...outros.keys()]) tiraOutro(o); voar(false); eu.pitch = -.08; eu.yaw = m.p ? m.p[3] : 0; vaiPara(m.p || ger.nascer()); } else vaiPara(eu.p);
      $('entrada').hidden = true; $('hud').hidden = false; pintaBarra(); acorda(); break;
    }
    case 'pessoas': dono = m.dono; livre = m.livre; lista = m.lista; for (const j of m.lista) if (j.id !== meuId) poeOutro(j); for (const i of [...outros.keys()]) if (!m.lista.some((j) => j.id === i)) tiraOutro(i); $('nPessoas').textContent = lista.length; if (aberto === 'menu') pintaPessoas(); break;
    case 'saiu': tiraOutro(m.id); break;
    case 'p': for (const [i, ...p] of m.l) { const o = outros.get(i); if (!o) continue; o.alvo = p; if (!o.g.visible) { o.p = p.slice(0, 3); o.yaw = p[3]; o.g.visible = true; } if (p[5] & 2) o.g.userData.golpe = 1; } break;
    case 'bloco': { const k = ch(m.x >> 4, m.z >> 4), i = indice(m.x & 15, m.y, m.z & 15); if (!feito.has(k)) feito.set(k, new Map()); feito.get(k).set(i, m.b); muda(m.x, m.y, m.z, m.b); if (m.de !== meuId && Math.hypot(m.x - eu.p[0], m.z - eu.p[2]) < 12) som(m.b || 1, !m.b); break; }
    case 'nega': { const e = feito.get(ch(m.x >> 4, m.z >> 4)), i = indice(m.x & 15, m.y, m.z & 15); muda(m.x, m.y, m.z, e?.has(i) ? e.get(i) : ger.pedaco(m.x >> 4, m.z >> 4)[i]); if (m.texto) avisa(m.texto); break; }
    case 'chat': fala(m); break;
    case 'erro': if (m.sair) volta(m.texto); else avisa(m.texto); break;
    case 'outraAba': volta('Este mundo foi aberto em outra aba com o seu nome.'); break;
  }
}
function poeOutro(j) {
  let o = outros.get(j.id); const v = j.visual.join();
  if (o && (o.v !== v || o.nome !== j.nome)) { tiraOutro(j.id); o = null; }
  if (o) return; const g = boneco(j.visual), pl = placa(j.nome); g.add(pl); cena.add(g); o = { g, pl, v, nome: j.nome, p: j.p ? j.p.slice(0, 3) : [0, -50, 0], yaw: j.p?.[3] || 0, alvo: j.p, vel: 0 }; g.visible = !!j.p; outros.set(j.id, o);
}
function tiraOutro(i) { const o = outros.get(i); if (!o) return; cena.remove(o.g); o.pl.material.map.dispose(); o.pl.material.dispose(); outros.delete(i); }
function fala(m) { const p = el('p', {}, m.nome ? el('b', { textContent: m.nome + ': ' }) : null, m.texto); if (!m.nome) p.className = 'sistema'; const f = $('falas'); f.append(p); while (f.childElementCount > 40) f.firstChild.remove(); f.scrollTop = 1e6; setTimeout(() => p.classList.add('velha'), 9000); }
function abreConversa() { solta(); aberto = 'conversa'; $('conversa').hidden = false; $('hud').classList.add('falando'); if (document.pointerLockElement) document.exitPointerLock(); $('texto').focus(); $('falas').scrollTop = 1e6; }
function fechaConversa() { $('hud').classList.remove('falando'); if (aberto === 'conversa') fecha(); $('texto').blur(); }
$('bConversa').onclick = () => (aberto === 'conversa' ? fechaConversa() : abreConversa());
$('conversa').onsubmit = (e) => { e.preventDefault(); const t = $('texto').value.trim(); $('texto').value = ''; if (t) manda({ t: 'chat', texto: t }); fechaConversa(); };
$('texto').onkeydown = (e) => { if (e.key === 'Escape') fechaConversa(); };

// ---------------------------------------------------------------- menu
function pintaPessoas() {
  $('codigoSala').textContent = sala; const manda_ = dono === meuId; $('oLivre').hidden = !manda_; $('oLivre').ariaPressed = String(livre);
  $('pessoas').replaceChildren(...lista.map((j) => el('li', {}, el('i', { style: `background:${ROUPAS[j.visual[1] % ROUPAS.length]}` }), el('span', { textContent: j.nome + (j.id === meuId ? ' (você)' : '') + (j.id === dono ? ', criou o mundo' : '') }),
    j.id !== meuId && outros.get(j.id)?.alvo ? el('button', { className: 'mini', textContent: 'Ir até', onclick: () => { const o = outros.get(j.id); if (o) { fecha(); voar(false); vaiPara(o.alvo.slice(0, 3)); } } }) : null,
    manda_ && j.id !== meuId ? el('button', { className: 'mini perigo', textContent: 'Tirar', onclick: () => { if (confirm(`Tirar ${j.nome} deste mundo?`)) manda({ t: 'tirar', id: j.id }); } }) : null)));
  for (const b of $('oDist').children) b.ariaPressed = String(+b.dataset.v === op.dist); $('oSom').ariaPressed = String(op.som);
}
for (const [v, n] of [[3, 'Perto'], [5, 'Média'], [7, 'Longe'], [10, 'Muito longe']]) { const b = el('button', { className: 'chip', textContent: n, onclick: () => { op.dist = distEscolhida = v; op.fixo = true; salvaOp(); pintaPessoas(); } }); b.dataset.v = v; $('oDist').append(b); }
$('oSens').value = op.sens; $('oSens').oninput = (e) => { op.sens = +e.target.value; salvaOp(); };
$('oSom').onclick = () => { op.som = !op.som; salvaOp(); pintaPessoas(); };
$('oVoar').onclick = () => voar(!eu.voando);
$('oLivre').onclick = () => manda({ t: 'livre', v: !livre });
$('oInicio').onclick = () => { fecha(); voar(false); vaiPara(ger.nascer()); };
$('oSair').onclick = () => volta();
if (document.documentElement.requestFullscreen && TOQUE) $('oCheia').onclick = () => { fecha(); (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); }; else $('oCheia').hidden = true;
$('convidar').onclick = async () => { const url = location.origin + '/?mundo=' + sala; if (navigator.share) { try { await navigator.share({ title: 'Torrão', text: 'Vem construir comigo no Torrão! Mundo ' + sala, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(url); avisa('Link copiado. Mande para a turma.'); } catch { prompt('Copie o link do mundo:', url); } };

// ---------------------------------------------------------------- entrada
let convite = (new URLSearchParams(location.search).get('mundo') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5), vitrine = null;
function vesteCorpo() { if (eu.corpo) cena.remove(eu.corpo); eu.corpo = boneco(eu.visual); cena.add(eu.corpo); }
function amostras(id, n, k, faz) { $(id).replaceChildren(...Array.from({ length: n }, (_, i) => { const b = faz(i); b.type = 'button'; b.ariaPressed = String(eu.visual[k] === i); b.onclick = () => { eu.visual[k] = i; guarda.poe('visual', eu.visual); vesteCorpo(); pintaVisual(); }; return b; })); }
function pintaVisual() {
  const cor = (l, nome) => (i) => el('button', { className: 'cor', ariaLabel: `${nome} ${i + 1}`, style: 'background:' + l[i] });
  amostras('roupas', ROUPAS.length, 1, cor(ROUPAS, 'Roupa')); amostras('peles', PELES.length, 0, cor(PELES, 'Barro')); amostras('chapeus', CHAPEUS.length, 2, (i) => el('button', { className: 'chip', textContent: CHAPEUS[i] }));
}
function entrada() {
  $('entrada').hidden = false; $('hud').hidden = true; esperando = false; $('carregando').hidden = true; mira.visible = false; mao.visible = false;
  $('vai').textContent = convite ? 'Entrar no mundo ' + convite : 'Criar mundo novo'; $('porCodigo').hidden = !!convite; $('outro').hidden = !convite;
  const g = Object.entries(guarda.le('mundos', {})).sort((a, b) => b[1].em - a[1].em).slice(0, 4); $('meus').hidden = !g.length || !!convite;
  $('listaMeus').replaceChildren(...g.map(([c, v]) => el('button', { className: 'chip', type: 'button', onclick: () => entrar(c) }, el('b', { textContent: c }), ' ' + new Date(v.em).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }))));
  limpaMundo(); feito = new Map(); ger = criaGerador(77); vitrine = ger.nascer(); eu.p = [...vitrine]; dia = 1200000; horaBase = 200000; horaEm = performance.now(); vesteCorpo(); pintaVisual();
}
$('nome').value = guarda.le('nome', '');
$('vai').onclick = () => entrar(convite || undefined); $('outro').onclick = () => { convite = ''; history.replaceState(null, '', '/'); entrada(); };
$('porCodigo').onsubmit = (e) => { e.preventDefault(); const c = $('codigo').value.trim().toUpperCase(); if (c.length !== 5) return avisa('O código do mundo tem 5 letras.'); entrar(c); };

// ---------------------------------------------------------------- laço
let antes = performance.now(), envio = 0, ultimoP = '', soma = 0, quadrosN = 0;
const giro = (a, b, t) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; };
function laco(agora) {
  requestAnimationFrame(laco); const real = agora - antes, dt = Math.min(.05, Math.max(0, real / 1000)); antes = agora; uni.tempo.value = agora / 1000;
  if (!ger) return;
  if (!sala) { // tela de entrada: o boneco no mundo de verdade
    carrega(vitrine[0], vitrine[2], 9); const a = agora / 9000, deitado = innerWidth > innerHeight, r = deitado ? 3.6 : 4.4, [x, y, z] = vitrine;
    eu.corpo.visible = true; eu.corpo.position.set(x, y, z); eu.corpo.rotation.y = -.35 + Math.sin(a) * .35; anima(eu.corpo, 0, dt, 0, false); eu.corpo.userData.bD.rotation.x = -2.5 + Math.sin(agora / 260) * .25; eu.corpo.userData.bD.rotation.z = .5;
    cam.position.set(x + Math.sin(.35) * r, y + 1.5, z - Math.cos(.35) * r); cam.lookAt(x, y + (deitado ? 1 : -.85), z); if (deitado) cam.rotateY(-.42);
    ceu.position.copy(cam.position); pintaCeu(false); luzSol.position.set(x - 3, y + 6, z - 6); luzSol.target.position.set(x, y, z); render.render(cena, cam); return;
  }
  carrega(eu.p[0], eu.p[2], esperando ? 24 : TOQUE ? 5 : 7);
  if (esperando) { const cx = Math.floor(eu.p[0]) >> 4, cz = Math.floor(eu.p[2]) >> 4; let ok = true; for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) if (!pedacos.get(ch(cx + i, cz + k))?.pronto) ok = false; if (ok) { esperando = false; desentala(); $('carregando').hidden = true; } }
  else {
    const y0 = eu.p[1]; for (let r = dt; r > 0; r -= .0167) fisica(Math.min(r, .0167)); const dy = eu.p[1] - y0; if (eu.chao && Math.abs(dy) > .3) eu.vis -= dy; eu.vis *= 1 - Math.min(1, dt * 14);
    camera(); if (!aberto) age(agora);
  }
  const vel = Math.hypot(eu.v[0], eu.v[2]);
  eu.corpo.position.set(...eu.p); eu.corpo.rotation.y = giro(eu.corpo.rotation.y, eu.yaw, Math.min(1, dt * 14)); anima(eu.corpo, vel, dt, eu.pitch, eu.voando);
  maoGolpe = Math.max(0, maoGolpe - dt * 5); { const s = Math.sin(maoGolpe * Math.PI), b = eu.chao ? Math.min(1, vel / 4) : 0, lado = TOQUE ? (cam.aspect < 1 ? .035 : .12) : .3; mao.position.set(lado + Math.sin(agora / 130) * .008 * b, -.2 + Math.abs(Math.cos(agora / 130)) * .01 * b - s * .04, -.42 - s * .1); mao.rotation.x = -s * .5; }
  for (const o of outros.values()) {
    if (!o.alvo) continue; const k = Math.min(1, dt * 11), a = [...o.p]; for (let i = 0; i < 3; i++) o.p[i] += (o.alvo[i] - o.p[i]) * k; if (Math.hypot(o.alvo[0] - o.p[0], o.alvo[2] - o.p[2]) > 25) o.p = o.alvo.slice(0, 3); o.yaw = giro(o.yaw, o.alvo[3], k);
    o.vel += (Math.hypot(o.p[0] - a[0], o.p[2] - a[2]) / Math.max(dt, .001) - o.vel) * Math.min(1, dt * 8); o.g.position.set(...o.p); o.g.rotation.y = o.yaw; anima(o.g, o.vel, dt, o.alvo[4], o.alvo[5] & 1);
    const d = cam.position.distanceTo(o.g.position), e = Math.max(1, d / 7); o.pl.scale.set(1.5 * e, .33 * e, 1); o.pl.position.y = 1.95 + .15 * e;
  }
  const olho = bloco(Math.floor(cam.position.x), Math.floor(cam.position.y + .1), Math.floor(cam.position.z)); ceu.position.copy(cam.position); pintaCeu(olho === ID['Água']);
  const s = ceu.material.uniforms.sol.value, f = s.y > 0 ? 1 : -1; luzSol.position.set(eu.p[0] + s.x * f * 20, eu.p[1] + Math.max(.3, s.y * f) * 20, eu.p[2] + s.z * f * 20); luzSol.target.position.set(...eu.p);
  render.render(cena, cam);
  if (agora - envio > 100 && !esperando) { envio = agora; const p = [...eu.p, eu.yaw, eu.pitch].map((v) => Math.round(v * 100) / 100); p.push((eu.voando ? 1 : 0) | (eu.bateu ? 2 : 0)); eu.bateu = false; const t = p.join(); if (t !== ultimoP) { ultimoP = t; manda({ t: 'p', p }); } $('lugar').textContent = `${Math.round(eu.p[0])}, ${Math.round(eu.p[2])}`; }
  // aparelho lento: primeiro baixa a nitidez, depois a distância
  if (!esperando && completo && real < 500) { soma += real; if (++quadrosN === 90) { const m = soma / 90; soma = quadrosN = 0; if (m > 34) { if (razao > .8) { razao = Math.max(.75, razao * .8); ajusta(); } else if (op.dist > 3 && !op.fixo) op.dist--; } } }
}
if (location.hash === '#teste') window.torrao = { eu, ent, op, bloco, troca, vaiPara, pedacos, camera, barra, outros, fisica, bate, desentala, voar, get alvo() { return alvo; }, get ger() { return ger; }, get esperando() { return esperando; }, get completo() { return completo; }, hora(h) { horaBase = h * dia; horaEm = performance.now(); }, info: render.info };
$('dica').hidden = guarda.le('andou', false);
document.fonts?.load('700 32px Texto').catch(() => {});
entrada(); requestAnimationFrame(laco);
