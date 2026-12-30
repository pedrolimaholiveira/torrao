import * as T from './three.js';
import { L, ALT, LIMITE, PASSO, PLANETAS, planetaDe, BLOCOS, id as ID, opaco, solido, podeColocar, indice, criaGerador } from './mundo.js';
import { camadas, prepara, malha, cubo } from './malha.js';
import { PECAS, PRONTOS, ANTIGOS, TRAJES, ARMAS, MONTARIAS, quantos, visualValido, nivelDe } from './visual.js';
import { boneco, anima, arma as modeloArma, montaria, monstro, animaMonstro, solta as descarta } from './bonecos.js';

const $ = (i) => document.getElementById(i);
const el = (tag, props = {}, ...f) => { const e = Object.assign(document.createElement(tag), props); e.append(...f.filter((x) => x != null)); return e; };
const guarda = {
  le(k, p) { try { const v = JSON.parse(localStorage.getItem('torrao-' + k)); return v ?? p; } catch { return p; } },
  poe(k, v) { try { localStorage.setItem('torrao-' + k, JSON.stringify(v)); } catch {} },
};
const prende = (v, a, b) => Math.min(b, Math.max(a, v));
const TOQUE = matchMedia('(pointer: coarse)').matches;
document.body.classList.toggle('toque', TOQUE);
const op = { dist: TOQUE ? 5 : 8, sens: 1, som: true, musica: true, mapa: true, botoes: 1, terceira: true, ...guarda.le('opcoes2', {}) };
let distEscolhida = op.dist; // o ajuste automático de aparelho lento não é salvo
const salvaOp = () => guarda.poe('opcoes2', { ...op, dist: distEscolhida });

// ---------------------------------------------------------------- texturas
const TX = 32, quadros = {};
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
  const mancha = (cor, cs, n = 12, t = 4) => (g) => { tinta(cor, .08, 4)(g); gotas(g, cs, n, t); };
  Object.assign(D, {
    louca: (g) => { tinta('#eef1f7', .05, 4)(g); g.strokeStyle = 'rgba(120,135,170,.35)'; g.strokeRect(.5, .5, 31, 31); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(4, 4, 9, 2); g.fillRect(4, 4, 2, 7); },
    loucaAzul: (g) => { D.louca(g); g.strokeStyle = '#2b52a8'; g.lineWidth = 2; g.strokeRect(4, 4, 24, 24); g.fillStyle = '#2b52a8'; for (let a = 0; a < 8; a++) { g.beginPath(); g.ellipse(16 + Math.cos(a * .785) * 6, 16 + Math.sin(a * .785) * 6, 3.4, 1.7, a * .785, 0, 7); g.fill(); } g.beginPath(); g.arc(16, 16, 2.4, 0, 7); g.fill(); g.lineWidth = 1; },
    loucaTrinca: (g) => { D.louca(g); g.strokeStyle = '#59627c'; g.lineWidth = 1.4; g.beginPath(); for (const p of [[0, 12, 9, 15, 14, 9, 23, 13, 32, 8], [9, 15, 12, 24, 7, 32], [14, 9, 17, 0], [23, 13, 22, 23, 32, 26], [22, 23, 17, 32]]) { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); } g.stroke(); g.lineWidth = 1; },
    esmalte: (g) => { tinta('#20263a', .1, 4)(g); g.fillStyle = 'rgba(140,165,230,.3)'; g.fillRect(4, 4, 12, 2); g.fillRect(4, 4, 2, 8); },
    brasa: (g) => { tinta('#ff8428', .1)(g); gotas(g, ['#ffc24a', '#ffe08a', '#f0561a'], 16, 3.6); gotas(g, ['#6b1f10'], 5, 2.6); },
    passagem: (g) => { tinta('#38d6ff', .1)(g); gotas(g, ['#b9f4ff', '#6a7bff', '#38b0ff'], 16, 4); },
    casco: (g) => { tinta('#e6e9ee', .05, 4)(g); g.strokeStyle = 'rgba(90,100,120,.5)'; g.strokeRect(.5, .5, 31, 31); g.fillStyle = 'rgba(90,100,120,.65)'; for (const [x, y] of [[3, 3], [27, 3], [3, 27], [27, 27]]) g.fillRect(x, y, 2, 2); g.fillStyle = 'rgba(90,100,120,.25)'; g.fillRect(0, 15, 32, 1); },
    cascoLaranja: (g) => { tinta('#ef7f2a', .07, 4)(g); g.strokeStyle = 'rgba(110,45,10,.5)'; g.strokeRect(.5, .5, 31, 31); g.fillStyle = 'rgba(255,225,180,.45)'; g.fillRect(3, 4, 26, 2); },
    painel: (g) => { D.casco(g); g.fillStyle = '#152238'; g.fillRect(4, 5, 24, 15); g.fillStyle = '#38d6ff'; for (const [x, h] of [[6, 5], [10, 9], [14, 6], [18, 11], [22, 7]]) g.fillRect(x, 18 - h, 3, h); g.fillStyle = '#ffc928'; g.fillRect(5, 23, 5, 4); g.fillStyle = '#d8403a'; g.fillRect(13, 23, 5, 4); g.fillStyle = '#2e8b6d'; g.fillRect(21, 23, 5, 4); },
    poeira: mancha('#b3a5cf', ['#a294c2', '#c4b8dc', '#ab9dc9'], 14, 3.4),
    cristal: (g) => { tinta('#7de0ee', .06, 4)(g); for (const [c, p] of [['#c9fbff', [0, 0, 14, 10, 0, 22]], ['#4fb8dc', [32, 0, 14, 10, 20, 24, 32, 18]], ['#a2f0f8', [14, 10, 20, 24, 8, 32, 0, 22]], ['#5fc9e6', [20, 24, 32, 18, 32, 32, 8, 32]]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.fill(); } },
    cogumelo: (g) => { tinta('#8d3fb0', .08)(g); gotas(g, ['#f3c9ff'], 7, 2.8); gotas(g, ['#a65bc8', '#7a3199'], 10, 3); },
    cogumeloBaixo: (g) => { tinta('#f0dcf5', .06)(g); g.fillStyle = 'rgba(141,63,176,.35)'; for (let x = 1; x < TX; x += 4) g.fillRect(x, 0, 1.5, TX); },
    vulcanica: mancha('#40353a', ['#352b30', '#50434a', '#2c2428'], 14, 4),
  });
  for (const n of camadas) { const f = D[n], c = el('canvas', { width: TX, height: TX }), g = c.getContext('2d', { willReadFrequently: true }); f(g); quadros[n] = c; }
}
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

const uni = { mapa: { value: mapa }, dia: { value: new T.Color(1, 1, 1) }, nevoa: { value: new T.Color() }, perto: { value: 50 }, longe: { value: 80 }, tempo: { value: 0 }, sol: { value: new T.Vector3(0, 1, 0) }, forca: { value: 1 } };
const VERT = `in vec4 dados; in vec4 luz; out vec3 vUv; out vec2 vLuz; out float vD; out float vT; out vec3 vP; uniform float tempo; uniform vec3 sol; uniform float forca;
const vec3 N[6] = vec3[6](vec3(0,1,0),vec3(0,-1,0),vec3(1,0,0),vec3(-1,0,0),vec3(0,0,1),vec3(0,0,-1));
void main(){ vec3 p = position; vec4 m = modelMatrix * vec4(p,1.); vT = dados.w; vP = m.xyz;
 if (dados.w > .5 && dados.w < 2.5) { float a = sin(tempo*1.6 + m.x*.9 + m.z*.7); if (dados.w > 1.5) p.x += a*.07*dados.y; else p.y += a*.04; }
 float s = 1.; if (dados.w < 1.5) { vec3 n = N[int(luz.z*255.+.5)]; s = .7 + .16*n.y + .04*n.x + forca*.32*max(dot(n,sol),0.); }
 vUv = vec3(dados.xy, dados.z); vLuz = vec2(luz.x*s, luz.y); vec4 v = modelViewMatrix * vec4(p,1.); vD = length(v.xyz); gl_Position = projectionMatrix * v; }`;
const FRAG = (alfa) => `precision highp sampler2DArray; in vec3 vUv; in vec2 vLuz; in float vD; in float vT; in vec3 vP; out vec4 cor; uniform sampler2DArray mapa; uniform vec3 dia; uniform vec3 nevoa; uniform float perto; uniform float longe; uniform float tempo;
void main(){ vec4 t = texture(mapa, vUv); ${alfa ? '' : 'if (t.a < .5) discard;'} vec3 l = min(vLuz.x * dia + vLuz.y * vec3(.82,.66,.46), vec3(1.04)); vec3 c = t.rgb * max(l, vec3(.06,.065,.09));
 if (vT > 2.5) c = mix(vec3(.12,.4,.95), vec3(.75,1.,1.), .5+.5*sin(vP.y*5. - tempo*4. + sin(vP.x*4.+tempo)));
 float n = smoothstep(perto, longe, vD); float a = 1.; ${alfa ? 'vec3 q = normalize(vP - cameraPosition); float f = pow(1. - abs(q.y), 3.); c = mix(c, nevoa, f*.55); c += dia*.35*smoothstep(.93,1.,sin(vP.x*2.1+tempo*1.3)*sin(vP.z*1.9-tempo)); a = mix(mix(.62,.9,f), 1., n);' : ''} cor = vec4(mix(c, nevoa, n), a); }`;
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

// planetas pintados no céu
const noCeu = [];
{
  const pinta = (base, faixas, anel) => { const c = el('canvas', { width: 256, height: 256 }), g = c.getContext('2d'), R = 74; const an = (a, b) => { if (!anel) return; g.save(); g.translate(128, 128); g.rotate(-.35); g.scale(1, .28); g.strokeStyle = anel; g.lineWidth = 17; g.beginPath(); g.arc(0, 0, 108, a, b); g.stroke(); g.restore(); };
    an(Math.PI, Math.PI * 2); g.save(); g.beginPath(); g.arc(128, 128, R, 0, 7); g.clip(); g.fillStyle = base; g.fillRect(0, 0, 256, 256); faixas.forEach(([cor, x, y, a, b]) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, a, b, -.35, 0, 7); g.fill(); }); const s = g.createRadialGradient(98, 96, 20, 128, 128, 84); s.addColorStop(0, 'rgba(255,255,255,.22)'); s.addColorStop(.5, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(6,4,24,.78)'); g.fillStyle = s; g.fillRect(0, 0, 256, 256); g.restore(); an(0, Math.PI); return new T.CanvasTexture(c); };
  const D = [[0, pinta('#3f9fd0', [['#6fae3a', 105, 105, 34, 20], ['#6fae3a', 150, 150, 40, 18], ['#ecd59c', 90, 160, 16, 8], ['rgba(255,255,255,.75)', 140, 88, 40, 6], ['rgba(255,255,255,.7)', 110, 135, 48, 5]]), [-.5, .5, -.7], 66], [1, pinta('#dfe5f2', [['#2b52a8', 110, 90, 60, 5], ['#2b52a8', 140, 160, 60, 5], ['#8a94b0', 128, 125, 70, 3], ['#ff8a2a', 150, 118, 7, 3]]), [.8, .42, -.42], 40], [2, pinta('#b79bea', [['#9a7ed2', 100, 100, 17, 14], ['#9a7ed2', 152, 118, 11, 9], ['#7de0ee', 120, 158, 13, 6], ['#9a7ed2', 140, 170, 15, 10]], 'rgba(215,200,255,.75)'), [.25, .62, .75], 58], [3, pinta('#5a3238', [['#ff8428', 100, 110, 46, 4], ['#ff8428', 150, 140, 40, 4], ['#ffc24a', 120, 165, 28, 3], ['#40353a', 140, 95, 34, 11]]), [-.82, .33, .45], 34]];
  for (const [p, map, d, t] of D) { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false })); s.renderOrder = -9; s.scale.setScalar(t * 1.7); s.userData = { p, d: new T.Vector3(...d).normalize().multiplyScalar(240) }; cena.add(s); noCeu.push(s); }
}
// nuvens
const nuvens = (() => {
  const p = [], ix = [], G = 13, N_ = 22; let s = 5; const r = () => ((s = Math.imul(s ^ (s >>> 13), 1274126177) + 0x6d2b79f5 | 0) >>> 0) / 4294967296;
  for (let i = -N_; i < N_; i++) for (let k = -N_; k < N_; k++) { if (Math.sin(i * .55 + 1) + Math.cos(k * .47) + r() * 1.5 < 1.35) continue; const n = p.length / 3, x = i * G, z = k * G; for (const y of [0, 3.5]) p.push(x, y, z, x + G, y, z, x + G, y, z + G, x, y, z + G); for (const [a, b, c, d] of [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]) ix.push(n + a, n + b, n + c, n + a, n + c, n + d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setIndex(new T.BufferAttribute(p.length / 3 > 65535 ? new Uint32Array(ix) : new Uint16Array(ix), 1));
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { dia: uni.dia, nevoa: uni.nevoa }, vertexShader: 'varying float d; varying float y; void main(){ y = position.y; vec4 v = modelViewMatrix*vec4(position,1.); d = length(v.xyz); gl_Position = projectionMatrix*v; }', fragmentShader: 'varying float d; varying float y; uniform vec3 dia; uniform vec3 nevoa; void main(){ gl_FragColor = vec4(mix(dia*(.86+y*.04), nevoa, smoothstep(60.,240.,d)*.6), .72*(1.-smoothstep(120.,260.,d))); }' }));
  m.frustumCulled = false; m.position.y = 74; cena.add(m); return m;
})();

const corNuvem = new T.Color(); let dia = 1200000, horaBase = 300000, horaEm = performance.now();
const C = (h) => new T.Color(h), ceuCores = { altoD: C('#3b8fd4'), baixoD: C('#cfe7f0'), altoN: C('#0b1233'), baixoN: C('#1c2850'), tarde: C('#f2a062'), luzD: C('#fffaf0'), luzN: C('#46558c'), luzT: C('#ffc99a'), agua: C('#1c6f8c') };
const degrau = (a, b, v) => { const t = prende((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const CEUS = { 1: ['#0b0a1a', '#2c3554', '#a9b8e2'], 2: ['#0a0622', '#43307a', '#dccfff'], 3: ['#230b10', '#93401f', '#ffc9a0'] }; for (const k in CEUS) CEUS[k] = CEUS[k].map(C);
let planeta = 0;
// ---------- clima: sorteado pelo relógio do mundo, então é o mesmo para todos ----------
const CLIMAS = [
  [['limpo', 5], ['nublado', 2], ['chuva', 2.2], ['tempestade', 1.1], ['neblina', 1.2]],
  [['limpo', 3], ['neblina', 2.5], ['cacos', 2.5]], [['limpo', 3], ['aurora', 3], ['estrelas', 3]], [['limpo', 3], ['cinzas', 3], ['brasas', 2.5]],
];
const FRASES = { nublado: 'O céu fechou', chuva: 'Começou a chover', tempestade: 'Tempestade chegando!', neblina: 'A neblina desceu', cacos: 'Chuva de cacos', aurora: 'Aurora no céu da Lumi', estrelas: 'Chuva de estrelas', cinzas: 'Está caindo cinza', brasas: 'Vento de brasa' };
//          névoa, luz, nuvem, gotas, cor, queda, vento
const JEITO = { limpo: [1, 1, 0, 0], nublado: [.92, .82, .6, 0], chuva: [.72, .68, .85, 260, '#b9d4ee', 24, 2], tempestade: [.58, .5, 1, 420, '#b9d4ee', 30, 8], neblina: [.38, .85, .3, 0], cacos: [.75, .9, 0, 150, '#eef3ff', 13, 2], aurora: [1, 1.12, 0, 0], estrelas: [1, 1.05, 0, 34, '#dffbff', 44, 26], cinzas: [.62, .82, 0, 200, '#b7aaa8', 2.6, 1.5], brasas: [.8, 1, 0, 200, '#ff9a4a', 1.5, 13] };
const DURA = 210000; let climaForcado = null, semente = 1, totalBase = 0, clima = 'limpo', climaVisto = '', raioEm = 0, clarao = 0; const ar = { nevoa: 1, luz: 1, nuvem: 0, gotas: 0, aurora: 0 };
function sorteiaClima() { if (climaForcado) return climaForcado; const v = Math.floor((totalBase + performance.now() - horaEm) / DURA); let h = Math.imul(v + 11, 374761393) ^ Math.imul(planeta + 3, 668265263) ^ semente; h = Math.imul(h ^ h >>> 13, 1274126177); h = ((h ^ h >>> 16) >>> 0) / 4294967296; const l = CLIMAS[planeta]; let t = h * l.reduce((a, q) => a + q[1], 0); for (const [n, k] of l) if ((t -= k) < 0) return n; return 'limpo'; }
const MAXG = 420, gota = { p: new Float32Array(MAXG * 6), v: Array.from({ length: MAXG }, () => [0, -99, 0]) }, riscos = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ transparent: true, opacity: .6 })); riscos.geometry.setAttribute('position', new T.BufferAttribute(gota.p, 3)); riscos.frustumCulled = false; cena.add(riscos);
const aurora = new T.Mesh(new T.CylinderGeometry(200, 200, 110, 48, 1, true), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { t: uni.tempo, f: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float t; uniform float f; void main(){ float x = u.x*6.2832; float w = sin(x*3.+t*.25)*.5+sin(x*7.-t*.18)*.3+sin(x*13.+t*.3)*.2; float b = smoothstep(.12+w*.12,.3+w*.12,u.y)*(1.-smoothstep(.35+w*.1,.98,u.y)); gl_FragColor = vec4(mix(vec3(.25,1.,.7),vec3(.75,.35,1.),u.y+w*.2)*b*(.55+.45*sin(x*29.+t*.7))*f*.6,1.); }' }));
aurora.renderOrder = -8; aurora.frustumCulled = false; aurora.visible = false; cena.add(aurora);
function moveClima(dt, agora) {
  clima = sorteiaClima(); const chave = planeta + clima; if (chave !== climaVisto) { if (climaVisto[0] === String(planeta) && FRASES[clima]) faixa(FRASES[clima]); climaVisto = chave; raioEm = agora + 5000; }
  const j = JEITO[clima], k = Math.min(1, dt * .45); ar.nevoa += (j[0] - ar.nevoa) * k; ar.luz += (j[1] - ar.luz) * k; ar.nuvem += (j[2] - ar.nuvem) * k; ar.gotas += ((j[3] || 0) - ar.gotas) * k; ar.aurora += ((clima === 'aurora') - ar.aurora) * k;
  aurora.visible = ar.aurora > .02; aurora.material.uniforms.f.value = ar.aurora; aurora.position.set(cam.position.x, cam.position.y + 62, cam.position.z); clarao = Math.max(0, clarao - dt * 1.8);
  if (clima === 'tempestade' && agora > raioEm && !esperando) { raioEm = agora + 7000 + Math.random() * 12000; clarao = .8; const d = .3 + Math.random() * 1.6; trovao(d); }
  const n = Math.min(MAXG, Math.floor(ar.gotas * (op.dist > 4 ? 1 : .6))); riscos.visible = n > 0 && !!j[3]; chuvaSom(clima === 'chuva' ? .05 : clima === 'tempestade' ? .1 : clima === 'brasas' ? .035 : 0); if (!riscos.visible) return;
  riscos.geometry.setDrawRange(0, n * 2); riscos.material.color.set(j[4]); const lento = j[5] < 5, vx = j[6], c = cam.position, alto = clima === 'estrelas';
  for (let i = 0; i < n; i++) {
    const g = gota.v[i]; g[1] -= j[5] * dt * (.8 + i % 5 * .1); g[0] += vx * dt; if (lento) g[2] += Math.sin(agora / 700 + i) * dt;
    if (g[1] < c.y - (alto ? -6 : 9) || Math.abs(g[0] - c.x) > (alto ? 90 : 15) || Math.abs(g[2] - c.z) > (alto ? 90 : 15) || g[3] && g[1] < g[3]) { const R = alto ? 80 : 14; g[0] = c.x + (Math.random() * 2 - 1) * R; g[2] = c.z + (Math.random() * 2 - 1) * R; g[1] = c.y + (alto ? 30 + Math.random() * 45 : Math.random() * 14 + (g[3] === undefined ? -7 : 2)); const q = pedacos.get(ch(Math.floor(g[0]) >> 4, Math.floor(g[2]) >> 4)); g[3] = q ? q.topo[(Math.floor(g[2]) & 15) * 16 + (Math.floor(g[0]) & 15)] + 1 : 0; if (g[1] < g[3]) g[1] = g[3] + 12 + Math.random() * 5; }
    const t = alto ? .12 : lento ? .05 : clima === 'cacos' ? .025 : .03, dx = lento ? .07 : vx * t, dy = lento ? .07 : j[5] * t; gota.p.set([g[0], g[1], g[2], g[0] - dx, g[1] + dy, g[2]], i * 6);
  }
  riscos.geometry.attributes.position.needsUpdate = true;
}
let chuvaNo = null; function chuvaSom(v) { try { if (!audio || audio.state !== 'running') return; if (!chuvaNo) { if (!v) return; const n = audio.sampleRate * 2, b = audio.createBuffer(1, n, n / 2), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 1900; g.gain.value = 0; s.connect(f).connect(g).connect(audio.destination); s.start(); chuvaNo = g; } chuvaNo.gain.setTargetAtTime(op.som && sala ? v : 0, audio.currentTime, .8); } catch {} }
function trovao(d) { nota(88, 34, 1.9, 'sawtooth', .13, d); nota(61, 28, 2.4, 'triangle', .2, d + .1); }
function pintaCeu(submerso) {
  const t = ((horaBase + performance.now() - horaEm) % dia) / dia, a = (t < .65 ? t / .65 * .5 : .5 + (t - .65) / .35 * .5) * Math.PI * 2, e = Math.sin(a), u = ceu.material.uniforms, s = u.sol.value; let d = degrau(-.14, .2, e);
  if (planeta) { const [al, ba, lu] = CEUS[planeta]; d = 0; s.set(.5, .62, .6).normalize(); u.alto.value.copy(al); uni.nevoa.value.copy(ba); uni.dia.value.copy(lu); u.noite.value = planeta === 3 ? .45 : 1; uni.forca.value = .75; uni.sol.value.copy(s); luzAmb.intensity = 1.55; luzSol.intensity = 1.5; }
  else {
    const tarde = Math.max(0, 1 - Math.abs(e - .04) / .26); s.set(Math.cos(a) * .92, e, .38).normalize(); u.noite.value = 1 - d; u.alto.value.copy(ceuCores.altoN).lerp(ceuCores.altoD, d);
    uni.nevoa.value.copy(ceuCores.baixoN).lerp(ceuCores.baixoD, d).lerp(ceuCores.tarde, tarde * .75); uni.dia.value.copy(ceuCores.luzN).lerp(ceuCores.luzD, d).lerp(ceuCores.luzT, tarde * .5); uni.forca.value = .25 + .75 * d; uni.sol.value.copy(s).multiplyScalar(s.y < 0 ? -1 : 1); luzAmb.intensity = .75 + 1.25 * d; luzSol.intensity = .4 + 1.7 * d;
  }
  if (ar.nuvem > .01 || ar.luz !== 1) { corNuvem.setRGB(.56, .62, .7).multiplyScalar(planeta ? .5 : .25 + .75 * d); u.alto.value.lerp(corNuvem, ar.nuvem * .85); uni.nevoa.value.lerp(corNuvem, ar.nuvem * .7); uni.dia.value.multiplyScalar(ar.luz); uni.forca.value *= 1 - ar.nuvem * .8; u.noite.value *= 1 - ar.nuvem; } if (clarao > 0) { corNuvem.setRGB(.8, .86, 1); uni.dia.value.lerp(corNuvem, clarao * .6); u.alto.value.lerp(corNuvem, clarao * .5); }
  const f = op.dist * L * ar.nevoa; uni.perto.value = f * (ar.nevoa < .5 ? .25 : .6); uni.longe.value = f * .98; if (submerso) { uni.nevoa.value.lerp(ceuCores.agua, .85); uni.perto.value = 1; uni.longe.value = 22; }
  luzAmb.color.copy(uni.dia.value); luzSol.color.copy(uni.dia.value); ceu.position.copy(cam.position);
  for (const n of noCeu) { n.visible = n.userData.p !== planeta && !submerso; n.position.copy(cam.position).add(n.userData.d); n.material.opacity = (planeta ? 1 : .32 + .68 * (1 - d)) * (1 - ar.nuvem * .92); }
  nuvens.visible = !planeta && op.dist > 3 && !submerso; const v = uni.tempo.value * .9 % 13; nuvens.position.x = Math.floor(cam.position.x / 13) * 13 + v; nuvens.position.z = Math.floor(cam.position.z / 13) * 13;
}

// ---------------------------------------------------------------- pedaços do mundo
let ger = null, feito = new Map(), pedacos = new Map();
const ch = (cx, cz) => cx + ',' + cz;
function bloco(x, y, z) { // -1 quando ainda não carregou
  if (y < 0) return ID['Rocha-mãe']; if (y >= ALT) return 0;
  const cx = x >> 4, cz = z >> 4, p = pedacos.get(ch(cx, cz)); return p ? p.d[indice(x & 15, y, z & 15)] : -1;
}
function resumo(p) { // topo de cada coluna e lampiões, usados na luz
  p.topo.fill(0); p.lamp.length = 0; p.miniOk = false;
  for (let y = ALT - 1; y > 0; y--) for (let i = 0; i < 256; i++) { const b = p.d[y * 256 + i]; if (b && !p.topo[i] && opaco[b]) p.topo[i] = y; if (BLOCOS[b].luz) p.lamp.push(i & 15, y, i >> 4); }
}
function gera(cx, cz) {
  const p = { cx, cz, d: ger.pedaco(cx, cz), topo: new Uint8Array(256), lamp: [], malha: null, agua: null, pronto: false, sujo: false, ver: 0, pede: false };
  const e = feito.get(ch(cx, cz)); if (e) for (const [i, b] of e) p.d[i] = b;
  resumo(p); pedacos.set(ch(cx, cz), p); return p;
}
function geometria(b) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(b.p, 3)); g.setAttribute('dados', new T.BufferAttribute(b.d, 4)); g.setAttribute('luz', new T.BufferAttribute(b.l, 4, true)); g.setIndex(new T.BufferAttribute(b.i, 1)); g.computeBoundingSphere(); return g;
}
const nove = (p) => { const v = []; for (let k = -1; k <= 1; k++) for (let i = -1; i <= 1; i++) v.push(pedacos.get(ch(p.cx + i, p.cz + k))); return v; };
function veste(p, r) {
  for (const [k, mat] of [['malha', matSolido], ['agua', matAgua]]) {
    if (p[k]) { cena.remove(p[k]); p[k].geometry.dispose(); p[k] = null; }
    if (r[k]) { const m = p[k] = new T.Mesh(geometria(r[k]), mat); m.position.set(p.cx * L, 0, p.cz * L); m.matrixAutoUpdate = false; m.updateMatrix(); if (k === 'agua') m.renderOrder = 1; cena.add(m); }
  }
  p.pronto = true;
}
function modela(p) { p.ver++; p.pede = false; p.sujo = false; veste(p, malha(prepara(nove(p)))); }
// As malhas novas são feitas em outra linha de execução, para o jogo não engasgar.
let ajudante = null, pedidos = 0;
try { ajudante = new Worker('/trabalho.js', { type: 'module' }); ajudante.onerror = () => { ajudante = null; pedidos = 0; for (const p of pedacos.values()) p.pede = false; completo = false; }; ajudante.onmessage = ({ data }) => { pedidos--; const p = pedacos.get(data.k); if (p && p.pede && p.ver === data.ver) { p.pede = false; veste(p, data.r); if (p.sujo) completo = false; } }; } catch {}
let versao = 0;
function encomenda(p) { p.sujo = false; if (!ajudante) return modela(p); p.ver = ++versao * 1000; p.pede = true; pedidos++; const d = prepara(nove(p)); ajudante.postMessage({ k: ch(p.cx, p.cz), ver: p.ver, ...d }, [d.pad.buffer, d.topos.buffer]); }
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
  let falta = false;
  for (const [i, j, r] of espiral) {
    if (r > op.dist + .5) break;
    const a = cx + i, b = cz + j, p = pedacos.get(ch(a, b)); if (p && p.pronto && !p.sujo) continue; falta = true; if (p && p.pede) continue;
    if (pedidos > 5) return;
    for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) if (!pedacos.has(ch(a + u, b + v))) { gera(a + u, b + v); if (performance.now() > fim) return; }
    encomenda(pedacos.get(ch(a, b))); if (performance.now() > fim) return;
  }
  completo = !falta;
}
function muda(x, y, z, b) {
  const cx = x >> 4, cz = z >> 4, p = pedacos.get(ch(cx, cz)); if (!p) return;
  const i = indice(x & 15, y, z & 15), antes = p.d[i]; if (antes === b) return;
  p.d[i] = b; resumo(p); urgentes.add(p);
  const lx = x & 15, lz = z & 15, luz = BLOCOS[antes].luz || BLOCOS[b].luz;
  for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) {
    if (!u && !v) continue; const q = pedacos.get(ch(cx + u, cz + v)); if (!q || !q.pronto && !q.pede) continue;
    const du = u < 0 ? lx : u > 0 ? 15 - lx : 0, dv = v < 0 ? lz : v > 0 ? 15 - lz : 0, d = Math.max(du, dv);
    if (d === 0) urgentes.add(q); else if (luz ? d < 9 : d < 5) { q.sujo = true; completo = false; }
  }
}
function limpaMundo() { for (const p of [...pedacos.values()]) joga(p); urgentes.clear(); ultimoPed = ''; completo = false; }

// ---------------------------------------------------------------- nomes, sombras e partículas
function placa(nome) {
  const c = el('canvas', { width: 256, height: 56 }), g = c.getContext('2d'); g.font = '700 32px Texto, sans-serif'; const w = Math.min(240, g.measureText(nome).width + 28);
  g.fillStyle = 'rgba(13,50,72,.82)'; g.beginPath(); g.roundRect(128 - w / 2, 4, w, 48, 14); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nome, 128, 29, 224);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false, transparent: true })); s.renderOrder = 5; return s;
}

const sombras = []; let nSombra = 0; const geoSombra = new T.CircleGeometry(1, 18); geoSombra.rotateX(-Math.PI / 2); const matSombra = new T.MeshBasicMaterial({ color: 0x05070f, transparent: true, opacity: .32, depthWrite: false });
function sombra(x, y, z, r) { const by = Math.floor(y + .2); for (let j = 0; j < 9; j++) { const b = bloco(Math.floor(x), by - j - 1, Math.floor(z)); if (b < 0) return; if (solido[b]) { const m = sombras[nSombra] || (sombras[nSombra] = cena.add(new T.Mesh(geoSombra, matSombra)) && cena.children[cena.children.length - 1]); nSombra++; m.visible = true; m.position.set(x, by - j + .02, z); m.scale.setScalar(r * Math.max(.4, 1 - (y - by + j) * .09)); return; } } }
const NP = 260, part = { p: new Float32Array(NP * 3).fill(-999), c: new Float32Array(NP * 3), v: Array.from({ length: NP }, () => [0, 0, 0, 0, 1]), i: 0 };
const pontos = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ size: .13, vertexColors: true })); pontos.geometry.setAttribute('position', new T.BufferAttribute(part.p, 3)); pontos.geometry.setAttribute('color', new T.BufferAttribute(part.c, 3)); pontos.frustumCulled = false; cena.add(pontos);
const corTmp = new T.Color(), mediaCor = BLOCOS.map((b) => { if (!b.faces) return '#fff'; const d = quadros[b.faces[0]].getContext('2d').getImageData(0, 0, 32, 32).data, m = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 99) { m[0] += d[i]; m[1] += d[i + 1]; m[2] += d[i + 2]; n++; } return `rgb(${m.map((v) => Math.round(v / n)).join()})`; });
function espalha(x, y, z, cor, n, f = 3, peso = 1, vida = .7) { for (let k = 0; k < n; k++) { const i = part.i = (part.i + 1) % NP, v = part.v[i]; part.p.set([x + (Math.random() - .5) * .7, y + (Math.random() - .5) * .7, z + (Math.random() - .5) * .7], i * 3); corTmp.set(cor).multiplyScalar(.75 + Math.random() * .4).toArray(part.c, i * 3); v[0] = (Math.random() - .5) * f; v[1] = Math.random() * f * .9; v[2] = (Math.random() - .5) * f; v[3] = vida * (.6 + Math.random() * .7); v[4] = peso; } }
function movePart(dt) { for (let i = 0; i < NP; i++) { const v = part.v[i]; if (v[3] <= 0) continue; v[3] -= dt; if (v[3] <= 0) { part.p[i * 3 + 1] = -999; continue; } v[1] -= 11 * dt * v[4]; for (let k = 0; k < 3; k++) part.p[i * 3 + k] += v[k] * dt; } pontos.geometry.attributes.position.needsUpdate = pontos.geometry.attributes.color.needsUpdate = true; }

// ---------------------------------------------------------------- jogador e física
let salvo = guarda.le('visual2', null); for (const n in ANTIGOS) if (Array.isArray(salvo) && salvo.join() === ANTIGOS[n].join()) guarda.poe('visual2', salvo = [...PRONTOS[n]]);
const eu = { p: [0, 0, 0], v: [0, 0, 0], yaw: 0, pitch: 0, chao: false, voando: false, agua: false, corpo: null, visual: visualValido(salvo) ? salvo : [...PRONTOS.Zoe], vis: 0, arma: 0, mont: 0, vida: 20, passos: 0 };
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
  const mt = eu.mont ? MONTARIAS[eu.mont] : null, grav = PLANETAS[planeta].grav, pulo = mt ? mt.salto : 8.3;
  const m = Math.min(1, Math.hypot(ent.x, ent.y)), vel = eu.voando ? (ent.corre ? 20 : 11) : eu.agua && !mt?.boia ? mt?.nada || 3.2 : mt ? mt.vel * (ent.corre ? 1.15 : 1) : ent.corre ? 6.8 : 4.6, s = Math.sin(eu.yaw), c = Math.cos(eu.yaw), n = m > .01 ? m / Math.hypot(ent.x, ent.y) : 0;
  const ax = (ent.x * c + ent.y * s) * n * vel, az = (-ent.x * s + ent.y * c) * n * vel, k = Math.min(1, dt * (mt ? 5 : eu.chao || eu.voando ? 14 : 6)); v[0] += (ax - v[0]) * k; v[2] += (az - v[2]) * k;
  if (eu.voando) v[1] += ((ent.pula ? 9 : ent.desce ? -9 : 0) - v[1]) * Math.min(1, dt * 12);
  else if (eu.agua && mt?.boia) v[1] = Math.max(v[1], 3.5);
  else if (eu.agua) { v[1] += -9 * dt; v[1] *= 1 - Math.min(1, dt * 2.4); if (ent.pula) v[1] = 3.6; }
  else { v[1] -= 25 * grav * dt; if (ent.pula && eu.chao) { v[1] = pulo; eu.chao = false; som2('pulo'); } }
  v[1] = Math.max(v[1], mt?.plana && ent.pula && !eu.chao ? -2.6 : -40);
  const n2 = Math.ceil(Math.max(Math.abs(v[0]), Math.abs(v[1]), Math.abs(v[2])) * dt / .4) || 1; let lado = false; const cai = v[1] <= 0;
  for (let i = 0; i < n2; i++) {
    if (anda(0, v[0] * dt / n2)) { lado = true; } if (anda(2, v[2] * dt / n2)) { lado = true; }
    if (anda(1, v[1] * dt / n2)) { eu.chao = cai; v[1] = 0; if (eu.voando && cai && ent.desce) voar(false); } else if (Math.abs(v[1]) > .8) eu.chao = false;
  }
  if (lado && m > .3 && !eu.voando) { // sobe degrau de um bloco sozinho; na água, ajuda a sair
    const dx = Math.sign(Math.abs(ax) > .8 ? ax : 0) * .35, dz = Math.sign(Math.abs(az) > .8 ? az : 0) * .35;
    if (eu.chao && !bate(p[0], p[1] + 1.05, p[2]) && (!bate(p[0] + dx, p[1] + 1.05, p[2] + dz) || (dx && !bate(p[0] + dx, p[1] + 1.05, p[2])) || (dz && !bate(p[0], p[1] + 1.05, p[2] + dz)))) { v[1] = 8.3 * Math.sqrt(grav); eu.chao = false; }
    else if (eu.agua) v[1] = Math.max(v[1], 5.5);
  }
  p[0] = prende(p[0], planeta * PASSO - LIMITE + 1, planeta * PASSO + LIMITE - 1); p[2] = prende(p[2], -LIMITE, LIMITE); if (p[1] < -10) vaiPara(planeta ? ger.chegada(planeta) : ger.nascer());
}
function desentala() {
  // a posição salva é arredondada; encostado na parede, basta um empurrãozinho
  for (const y of [0, .01, -.01]) for (const x of [0, .02, -.02]) for (const z of [0, .02, -.02]) if (!bate(eu.p[0] + x, eu.p[1] + y, eu.p[2] + z)) { eu.p[0] += x; eu.p[1] += y; eu.p[2] += z; return; }
  for (let i = 0; i < ALT && bate(...eu.p) && bloco(Math.floor(eu.p[0]), 1, Math.floor(eu.p[2])) >= 0; i++) eu.p[1] = Math.floor(eu.p[1]) + 1.01;
}
let esperando = false, minimo = 0;
function vaiPara(p, frase, ms = 0) { const pl = planetaDe(p[0]); eu.p = [...p]; eu.v = [0, 0, 0]; esperando = true; minimo = performance.now() + ms; if (pl !== planeta) { planeta = pl; limpaBichos(); solta(); if (PLANETAS[pl].perigo && !eu.arma) empunha(1); } $('carregando').classList.toggle('voo', ms > 0); $('cTexto').textContent = frase || 'Moldando o mundo…'; $('cDica').textContent = DICAS[Math.floor(Math.random() * DICAS.length)]; $('carregando').hidden = false; }
const DICAS = ['Pular duas vezes liga e desliga o voo.', 'Na Lumi a gravidade é fraca: experimente pular com a onça.', 'Os círculos no chão da arena avisam onde a louça vai cair.', 'A capivara nada mais rápido que qualquer um.', 'Segure Quebrar para abrir caminho sem parar.', 'No menu, "Ir até" leva você direto a um amigo.', 'A vida volta sozinha depois de alguns segundos sem apanhar.', 'Com a ema, segure Pular para planar.'];
function voar(v) { if (v && PLANETAS[planeta].perigo) { avisa('O ar pesado deste planeta não deixa voar.'); v = false; } if (v && eu.mont) monta(0); eu.voando = v; $('bDesce').hidden = !v; $('oVoar').ariaPressed = String(v); }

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
  const o = [eu.p[0], eu.p[1] + OLHO + eu.vis + (eu.mont ? MONTARIAS[eu.mont].sobe : 0), eu.p[2]], rec = eu.mont ? 6 : 4.5; cam.rotation.set(eu.pitch, eu.yaw, 0); cam.updateMatrixWorld(); dir.set(0, 0, -1).applyQuaternion(cam.quaternion); let de = 0;
  if (op.terceira) {
    const l = [Math.cos(eu.yaw) * .5, .02, -Math.sin(eu.yaw) * .5], v = [-dir.x * rec + l[0], -dir.y * rec + l[1], -dir.z * rec + l[2]], t = Math.hypot(...v), u = v.map((x) => x / t), h = raio(o, u, 0, t + .3, (b) => solido[b]), r = h ? Math.max(.25, h.d - .3) : t;
    cam.position.set(o[0] + u[0] * r, o[1] + u[1] * r, o[2] + u[2] * r); de = Math.max(0, (o[0] - cam.position.x) * dir.x + (o[1] - cam.position.y) * dir.y + (o[2] - cam.position.z) * dir.z);
    eu.corpo.visible = r > .9;
  } else { cam.position.set(...o); eu.corpo.visible = false; }
  mao.visible = !op.terceira; cam.updateMatrixWorld();
  alvo = raio(cam.position.toArray(), dir.toArray(), de, de + 6, (b) => BLOCOS[b].tipo !== 'agua'); mira.visible = !!alvo; if (alvo) mira.position.set(alvo.c[0] + .5, alvo.c[1] + .5, alvo.c[2] + .5);
}

// mão em primeira pessoa
const mao = new T.Group(); cam.add(mao); if (TOQUE) mao.scale.setScalar(.72); let maoBloco = null, maoGolpe = 0;
const cuboSolto = (b) => new T.Mesh(geometria(cubo(b)), matSolido);
function vesteMao() {
  while (mao.children.length) descarta(mao.children[0]);
  const b = new T.Mesh(new T.CapsuleGeometry(.075, .34, 4, 10), new T.MeshLambertMaterial({ color: PECAS[1].cores[eu.visual[1]] })), k = TOQUE ? .42 : .55; b.scale.setScalar(k); b.position.set(.02, -.045, .08); b.rotation.set(-1.1, 0, -.25); mao.add(b);
  if (eu.arma) { const a = modeloArma(eu.arma); a.scale.setScalar(k * .62); a.position.set(.01, -.01, -.02); a.rotation.set(eu.arma === 3 ? -1.4 : -.65, .1, .12); mao.add(a); }
  else { const c = cuboSolto(barra[sel]); c.scale.setScalar(TOQUE ? .075 : .105); c.rotation.set(.1, .7, 0); c.position.set(0, .03, 0); mao.add(c); }
}
const pode = (x) => nivel.n >= (x.nivel || 1); let nivel = nivelDe(0);
function proximaArma() { let n = eu.arma; do n = (n + 1) % ARMAS.length; while (!pode(ARMAS[n])); empunha(n); }
function empunha(n) { eu.arma = n; $('bArma').querySelector('span').textContent = n ? ARMAS[n].nome : 'Blocos'; $('bArma').classList.toggle('com', n > 0); if (sala) vesteMao(); }
function monta(n) { if (n === eu.mont) n = 0; if (n && eu.voando) voar(false); eu.mont = n; espalha(eu.p[0], eu.p[1] + .6, eu.p[2], '#ffffff', 16, 3); $('bMonta').classList.toggle('com', n > 0); som2('monta'); }

// ---------------------------------------------------------------- mexer nos blocos
let ultimaAcao = 0, ultimoGolpe = 0; const outros = new Map();
function age(agora) {
  const b0 = ent.quebra && inimigo(); $('bQuebra').lastChild.textContent = eu.arma || b0 ? 'Atacar' : 'Quebrar';
  if (ent.quebra && (b0 || eu.arma === 3) && eu.vida > 0) { if (agora - ultimoGolpe < ARMAS[eu.arma].espera) return; ultimoGolpe = ultimaAcao = agora; maoGolpe = 1; eu.corpo.userData.golpe = 1; eu.bateu = true; if (eu.arma === 3) faisca(eu.p, eu.yaw, b0 ? b0.p : [eu.p[0] + dir.x * 16, eu.p[1] + 1 + dir.y * 16, eu.p[2] + dir.z * 16]); else som2('corta'); if (b0) manda({ t: 'golpe', id: b0.id }); return; }
  if (!ent.quebra && !ent.poe || agora - ultimaAcao < 230 || !alvo) return;
  const q = ent.quebra;
  if (q) { if (BLOCOS[alvo.b].fixo) return; espalha(alvo.c[0] + .5, alvo.c[1] + .5, alvo.c[2] + .5, mediaCor[alvo.b], 12); troca(...alvo.c, 0); som(alvo.b, true); }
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

function nota(f0, f1, t, tipo = 'sine', v = .12, atraso = 0) { if (!op.som || !audio) return; try { const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime + atraso; o.type = tipo; o.frequency.setValueAtTime(f0, a); o.frequency.exponentialRampToValueAtTime(f1, a + t); g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.001, a + t); o.connect(g).connect(audio.destination); o.start(a); o.stop(a + t); } catch {} }
function som2(n) { if (n === 'pulo') nota(230, 340, .1, 'sine', .05); if (n === 'corta') nota(700, 190, .12, 'triangle', .1); if (n === 'faisca') nota(1300, 320, .16, 'square', .045); if (n === 'acerta') { nota(2100, 900, .1, 'triangle', .14); nota(2900, 1500, .07, 'sine', .08, .02); } if (n === 'dor') nota(210, 80, .22, 'sawtooth', .1); if (n === 'monta') nota(320, 620, .16, 'triangle', .1); if (n === 'feito') [523, 659, 784, 1047].forEach((f, i) => nota(f, f, .28, 'triangle', .11, i * .1)); if (n === 'voo') nota(60, 420, 2.2, 'sawtooth', .07); if (n === 'chefe') { nota(110, 70, 1.4, 'sawtooth', .12); nota(165, 98, 1.4, 'sawtooth', .08, .1); } }
// música: acordes lentos criados na hora, um clima para cada planeta
const ACORDES = [[[196, 247, 294], [220, 262, 330], [165, 247, 330], [147, 220, 294]], [[110, 131, 165], [104, 131, 156], [98, 117, 147]], [[262, 330, 494], [220, 330, 415], [294, 370, 554]], [[98, 147, 175], [87, 131, 165], [104, 156, 175]]]; let acorde = 0;
setInterval(() => { if (!sala || !op.musica || !audio || audio.state !== 'running' || document.hidden) return; const l = ACORDES[planeta], a = audio.currentTime; l[acorde++ % l.length].forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.022, a + 1.8); g.gain.linearRampToValueAtTime(0, a + 6); o.connect(g).connect(audio.destination); o.start(a); o.stop(a + 6.1); }); }, 4800);

// ---------------------------------------------------------------- monstros, vida e missões
const bichos = new Map(), avisos = [], itens = new Map(); let mis = null, dorEm = 0; const META = { cristais: 3, brasas: 3, cacos: 10 };
function limpaBichos() { for (const b of bichos.values()) descarta(b.g); bichos.clear(); for (const a of avisos.splice(0)) descarta(a.m); for (const i of itens.values()) descarta(i); itens.clear(); $('chefe').hidden = true; }
function inimigo() { // melhor alvo na frente do jogador
  let m = null, nota_ = 0; const A = ARMAS[eu.arma], longe = eu.arma === 3, o = [eu.p[0], eu.p[1] + 1.2, eu.p[2]];
  for (const b of bichos.values()) { const c = b.tipo === 'chefe' ? 1.8 : .5, v = [b.p[0] - o[0], b.p[1] + c - o[1], b.p[2] - o[2]], d = Math.hypot(...v); if (d > A.alcance + (b.tipo === 'chefe' ? 1.8 : .5)) continue; const k = d < 1.2 ? 1 : longe ? (v[0] * dir.x + v[1] * dir.y + v[2] * dir.z) / d : (v[0] * dir.x + v[2] * dir.z) / Math.max(.01, Math.hypot(v[0], v[2]) * Math.hypot(dir.x, dir.z)); if (k < (longe ? .955 : .45)) continue; const n = k * 3 - d * .08; if (!m || n > nota_) { m = b; nota_ = n; } }
  return m;
}
function faisca(p, yaw, ate) { som2('faisca'); const o = [p[0] + Math.cos(yaw) * .3, p[1] + 1.05, p[2] - Math.sin(yaw) * .3], n = 18; for (let i = 1; i < n; i++) { const t = i / n; espalha(o[0] + (ate[0] - o[0]) * t, o[1] + (ate[1] + .4 - o[1]) * t, o[2] + (ate[2] - o[2]) * t, i & 1 ? '#7df0ff' : '#ffffff', 1, .5, 0, .22); } }
function pintaNivel() { $('nivel').firstElementChild.textContent = nivel.n; $('nivel').lastElementChild.firstElementChild.style.transform = `scaleX(${nivel.tem / nivel.falta})`; }
function pintaVida(de) { const mx = eu.max || 20; $('vida').firstElementChild.style.transform = `scaleX(${eu.vida / mx})`; $('vida').lastElementChild.textContent = eu.vida + ' de ' + mx; $('vida').classList.toggle('pouca', eu.vida <= mx * .3); if (de) { $('dor').classList.remove('ja'); void $('dor').offsetWidth; $('dor').classList.add('ja'); som2('dor'); navigator.vibrate?.(60); } }
const ETAPAS = [['Entre no foguete', 'Escolha um planeta no comando lá dentro'], ['Cristais de energia', 'Ache nos altares da Lumi'], ['Brasas vivas', 'Ache nos altares da Fornalha'], ['Limpe o caminho', 'Quebre monstros no planeta Caco'], ['Dona Louça', 'Enfrente a chefe na arena do planeta Caco'], ['', '']];
const EXP = { sinais: ['Sinais perdidos', 'Siga a seta e ache os sinais'], caca: ['Caçada', 'Quebre monstros'], chefe: ['Dona Louça voltou', 'Mais forte. Enfrente a chefe na arena'] };
function pintaMissao() { if (!mis) return; const e = mis.etapa, x = e === 5 && mis.exp, [t, s] = x ? [EXP[x.tipo][0], `Expedição ${x.n}, planeta ${PLANETAS[x.planeta].nome}. ${EXP[x.tipo][1]}`] : ETAPAS[e], n = x ? [x.feito, x.alvo] : e === 1 ? [mis.cristais.length, 3] : e === 2 ? [mis.brasas.length, 3] : e === 3 ? [mis.cacos, 10] : null; $('mTitulo').textContent = t + (n ? ` ${n[0]}/${n[1]}` : ''); $('mTexto').textContent = s; if (mis.chefe) guarda.poe('coroa', true); }
function destino() { // para onde a seta aponta
  const x = mis?.etapa === 5 && mis.exp; if (!mis || mis.etapa === 5 && !x) return null; const perto = (l) => l.sort((a, b) => Math.hypot(a[0] - eu.p[0], a[2] - eu.p[2]) - Math.hypot(b[0] - eu.p[0], b[2] - eu.p[2]))[0] || null, quer = x ? x.planeta : [null, 2, 3, 1, 1][mis.etapa], f = ger.foguetes()[planeta]; if (quer !== planeta) return [f.x + .5, 0, f.z + .5]; if (x?.tipo === 'sinais') return perto([...x.pontos]); if (x?.tipo === 'caca' || mis.etapa === 3) return null; if (x || mis.etapa === 4) return ger.arena.p;
  const ja = mis[quer === 2 ? 'cristais' : 'brasas']; return ger.altares(quer).filter((_, i) => !ja.includes(i)).sort((a, b) => Math.hypot(a[0] - eu.p[0], a[2] - eu.p[2]) - Math.hypot(b[0] - eu.p[0], b[2] - eu.p[2]))[0] || null;
}
function pintaItens() { for (const i of itens.values()) descarta(i); itens.clear(); const x = mis?.etapa === 5 && mis.exp; if (x && x.tipo === 'sinais' && x.planeta === planeta) x.pontos.forEach((p, i) => { const m = cuboSolto(ID.Painel); m.scale.setScalar(.6); m.userData.p = p; m.position.set(p[0], p[1] + .8, p[2]); cena.add(m); itens.set(i, m); }); if (!mis || mis.etapa === 5 || (planeta !== 2 && planeta !== 3) || planeta === 3 && mis.etapa < 2) return; ger.altares(planeta).forEach((p, i) => { if (mis[planeta === 2 ? 'cristais' : 'brasas'].includes(i)) return; const m = cuboSolto(ID[planeta === 2 ? 'Cristal' : 'Brasa']); m.scale.setScalar(.6); m.userData.p = p; m.position.set(p[0], p[1] + .8, p[2]); cena.add(m); itens.set(i, m); }); }
function moveBichos(dt, agora) {
  for (const b of bichos.values()) { const k = Math.min(1, dt * 10), a = [...b.p]; for (let i = 0; i < 3; i++) b.p[i] += (b.alvo[i] - b.p[i]) * k; b.yaw = giro(b.yaw, b.alvo[3], k); b.vel += (Math.hypot(b.p[0] - a[0], b.p[2] - a[2]) / Math.max(dt, .001) - b.vel) * k; b.g.position.set(...b.p); b.g.rotation.y = b.yaw; animaMonstro(b.g, b.vel, dt, b.e); sombra(b.p[0], b.p[1] + .3, b.p[2], b.tipo === 'chefe' ? 1.6 : .55); }
  for (let i = avisos.length - 1; i >= 0; i--) { const a = avisos[i], t = (agora - a.de) / a.ms; if (t >= 1) { espalha(a.p[0], a.p[1] + .4, a.p[2], '#e6ebf5', 26, 6); espalha(a.p[0], a.p[1] + .4, a.p[2], '#2b52a8', 12, 6); som(ID.Vidro, true); descarta(a.m); avisos.splice(i, 1); } else { a.m.children[1].scale.setScalar(Math.max(.01, t)); a.m.children[2].position.y = 11 * (1 - t); a.m.children[2].rotation.x += dt * 6; } }
  for (const m of itens.values()) { m.rotation.y += dt * 1.6; m.position.y = m.userData.p[1] + .8 + Math.sin(agora / 420) * .15; if (Math.random() < dt * 5) espalha(m.position.x, m.position.y, m.position.z, planeta === 2 ? '#b9fbff' : '#ffb45a', 1, .7, -.1, 1); }
}
function circulo(m) { const g = new T.Group(), mt = (o) => new T.MeshBasicMaterial({ color: 0xff5a2a, transparent: true, opacity: o, depthWrite: false }), an = new T.Mesh(new T.RingGeometry(m.r * .92, m.r, 32), mt(.95)), ch_ = new T.Mesh(new T.CircleGeometry(m.r, 32), mt(.4)); an.rotation.x = ch_.rotation.x = -Math.PI / 2; const x = cuboSolto(ID['Louça pintada']); x.scale.setScalar(1.3); g.add(an, ch_, x); g.position.set(m.p[0], m.p[1] + .06, m.p[2]); cena.add(g); avisos.push({ m: g, p: m.p, de: performance.now(), ms: m.ms }); }
let faixaRel; function faixa(t) { $('faixa').textContent = t; $('faixa').hidden = false; clearTimeout(faixaRel); faixaRel = setTimeout(() => { $('faixa').hidden = true; }, 4200); }

// ---------------------------------------------------------------- minimapa
const mm = $('mini'), mg = mm.getContext('2d'), coresMini = mediaCor.map((c) => (c.match(/\d+/g) || [255, 255, 255]).map(Number));
function ladrilho(p) { // vista de cima de um pedaço: cor do bloco mais alto, mais claro no alto e com sombra nos degraus
  if (p.miniOk) return p.mini; const c = p.mini ||= el('canvas', { width: L, height: L }), g = c.getContext('2d'), im = g.createImageData(L, L), hs = new Uint8Array(256), bs = new Uint8Array(256);
  for (let i = 0; i < 256; i++) for (let y = ALT - 1; y >= 0; y--) { const b = p.d[y * 256 + i]; if (b && BLOCOS[b].tipo !== 'planta') { hs[i] = y; bs[i] = b; break; } }
  for (let i = 0; i < 256; i++) { const k = .68 + hs[i] / 85 + prende((hs[i] - hs[i > 15 ? i - 16 : i]) * .09, -.2, .2), q = coresMini[bs[i]]; for (let n = 0; n < 3; n++) im.data[i * 4 + n] = Math.min(255, q[n] * k); im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); p.miniOk = true; return c;
}
function pintaMini(alvoM) {
  const R = mm.width / 2, raioM = 42, e = R / raioM, cs = Math.cos(eu.yaw), sn = Math.sin(eu.yaw), x0 = Math.floor(eu.p[0]) >> 4, z0 = Math.floor(eu.p[2]) >> 4;
  mg.setTransform(1, 0, 0, 1, 0, 0); mg.fillStyle = planeta ? '#141830' : '#35566a'; mg.fillRect(0, 0, R * 2, R * 2); mg.imageSmoothingEnabled = false;
  mg.translate(R, R); mg.rotate(eu.yaw); mg.scale(e, e); for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) { const p = pedacos.get(ch(x0 + i, z0 + k)); if (p) mg.drawImage(ladrilho(p), (x0 + i) * L - eu.p[0], (z0 + k) * L - eu.p[2], L + .15, L + .15); }
  mg.setTransform(1, 0, 0, 1, 0, 0);
  const marca = (x, z, cor, r, borda, prendeNaBorda) => { let dx = x - eu.p[0], dz = z - eu.p[2], a = (dx * cs - dz * sn) * e, b = (dx * sn + dz * cs) * e; const d = Math.hypot(a, b), lim = R - r - 5; if (d > lim) { if (!prendeNaBorda) return; a *= lim / d; b *= lim / d; } mg.beginPath(); mg.arc(R + a, R + b, r, 0, 7); mg.fillStyle = cor; mg.fill(); mg.lineWidth = 2.5; mg.strokeStyle = borda; mg.stroke(); };
  const f = ger.foguetes()[planeta]; marca(f.x + .5, f.z + .5, '#ef7f2a', 7, '#fff', true);
  for (const i of itens.values()) marca(i.position.x, i.position.z, '#7df0ff', 6, '#10242f');
  for (const b of bichos.values()) marca(b.p[0], b.p[2], '#e0262e', b.tipo === 'chefe' ? 10 : 5, '#3a0508');
  for (const [i, o] of outros) if (o.alvo && planetaDe(o.p[0]) === planeta) { const j = lista.find((q) => q.id === i); marca(o.p[0], o.p[2], j ? PECAS[6].cores[j.visual[6]] : '#fff', 7, '#fff', true); }
  if (alvoM) marca(alvoM[0], alvoM[2], '#ffc928', 8, '#10242f', true);
  mg.translate(R, R); mg.beginPath(); mg.moveTo(0, -13); mg.lineTo(9, 10); mg.lineTo(0, 5); mg.lineTo(-9, 10); mg.closePath(); mg.fillStyle = '#fff'; mg.fill(); mg.lineWidth = 3; mg.strokeStyle = '#0d4a6b'; mg.stroke();
  const n = R - 13; mg.font = '800 19px Texto, sans-serif'; mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.lineWidth = 4; mg.strokeStyle = '#0a2034'; mg.strokeText('N', sn * n, -cs * n); mg.fillText('N', sn * n, -cs * n);
}

// ---------------------------------------------------------------- mapa estelar
let naCabine = false;
function pintaMapa() { $('planetas').replaceChildren(...PLANETAS.map((p, i) => { const c = el('canvas', { width: 256, height: 256 }); c.getContext('2d').drawImage(noCeu[i].material.map.image, 0, 0); const b = el('button', { className: 'planeta', disabled: i === planeta }, c, el('b', { textContent: p.nome }), el('span', { textContent: p.frase }), el('i', { textContent: i === planeta ? 'Você está aqui' : p.perigo ? 'Viajar (perigoso)' : 'Viajar' })); b.onclick = () => { fecha(); som2('voo'); eu.yaw = Math.PI; vaiPara(ger.chegada(i), 'Decolando para ' + p.nome + '…', 2300); }; return b; })); }

// ---------------------------------------------------------------- barra de blocos
const VAGAS = 6; let sel = 0, barra = guarda.le('barra', null);
if (!Array.isArray(barra) || barra.length !== VAGAS || !barra.every(podeColocar)) barra = ['Tijolo', 'Tábua', 'Casco', 'Telha', 'Vidro', 'Lampião'].map((n) => ID[n]);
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
function escolhe(i) { sel = i; if (eu.arma) empunha(0); pintaBarra(); const n = $('nomeBloco'); n.textContent = BLOCOS[barra[i]].nome; n.classList.remove('some'); void n.offsetWidth; n.classList.add('some'); }
function svg(d) { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; }
for (const b of document.querySelectorAll('[data-i]')) b.prepend(svg(b.dataset.i));
$('listaBlocos').append(...BLOCOS.map((b, i) => (podeColocar(i) ? el('button', { className: 'bloco', onclick: () => { barra[sel] = i; guarda.poe('barra', barra); fecha(); escolhe(sel); } }, icone(i), b.nome) : null)).filter(Boolean));

// ---------------------------------------------------------------- comandos
let aberto = null;
const jogando = () => sala && !aberto && !esperando;
function abre(id) { solta(); if (id === 'mapa') pintaMapa(); if (id === 'garagem') pintaGaragem(); aberto = id; $(id).hidden = false; if (document.pointerLockElement) document.exitPointerLock(); if (id === 'menu') pintaPessoas(); }
function fecha() { if (aberto) $(aberto).hidden = true; aberto = null; }
for (const b of document.querySelectorAll('[data-fecha]')) b.onclick = fecha;
for (const f of document.querySelectorAll('.folha')) f.addEventListener('pointerdown', (e) => { if (e.target === f) fecha(); });
const teclas = new Set(), manche = { id: null, x: 0, y: 0 }, olhares = new Map();
function solta() { teclas.clear(); Object.assign(ent, { x: 0, y: 0, corre: false, pula: false, desce: false, quebra: false, poe: false }); manche.id = null; olhares.clear(); $('manche').hidden = true; for (const b of document.querySelectorAll('.acao')) b.classList.remove('ligado'); }
function gira(dx, dy, f) { const s = f * op.sens; eu.yaw = (eu.yaw - dx * s) % (Math.PI * 2); eu.pitch = prende(eu.pitch - dy * s, -1.54, 1.54); }
const arrasta = (e) => { const o = olhares.get(e.pointerId); if (!o) return false; const dx = e.clientX - o.x, dy = e.clientY - o.y, f = .0046 * (1 + Math.min(1.1, Math.hypot(dx, dy) / 26)); gira(dx, dy * .85, f); o.x = e.clientX; o.y = e.clientY; return true; };
tela.addEventListener('pointerdown', (e) => {
  if (!jogando()) return; e.preventDefault();
  if (e.pointerType === 'mouse') { if (document.pointerLockElement === tela) { if (e.button === 0) ent.quebra = true; if (e.button === 2) ent.poe = true; } else { try { const r = tela.requestPointerLock?.(); r?.catch?.(() => {}); } catch {} } return; }
  try { tela.setPointerCapture(e.pointerId); } catch {}
  if (e.clientX < innerWidth * .45 && e.clientY > innerHeight * .22 && manche.id === null) { manche.id = e.pointerId; manche.x = e.clientX; manche.y = e.clientY; if (!$('dica').hidden) { $('dica').hidden = true; guarda.poe('andou', true); } const m = $('manche'); m.hidden = false; m.style.left = e.clientX + 'px'; m.style.top = e.clientY + 'px'; m.firstElementChild.style.transform = ''; }
  else olhares.set(e.pointerId, { x: e.clientX, y: e.clientY });
});
tela.addEventListener('pointermove', (e) => {
  if (e.pointerId === manche.id) {
    let dx = (e.clientX - manche.x) / 52, dy = (e.clientY - manche.y) / 52; const r = Math.hypot(dx, dy); ent.corre = r > 1.25; if (r > 1) { dx /= r; dy /= r; }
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
  else if (e.code === 'KeyV') visao(); else if (e.code === 'KeyF') voar(!eu.voando); else if (e.code === 'KeyQ') proximaArma(); else if (e.code === 'KeyG') abre('garagem'); else if (e.code === 'KeyE') abre('paleta'); else if (e.code === 'KeyM') abre('menu'); else if (e.code === 'KeyT' || e.code === 'Enter') { e.preventDefault(); abreConversa(); } else if (/^Digit[1-6]$/.test(e.code)) escolhe(+e.code[5] - 1);
  mexe();
});
addEventListener('keyup', (e) => { if (teclas.delete(e.code)) mexe(); });
addEventListener('blur', () => solta());
addEventListener('wheel', (e) => { if (jogando()) escolhe((sel + (e.deltaY > 0 ? 1 : VAGAS - 1)) % VAGAS); }, { passive: true });
function mexe() { const k = (...l) => l.some((c) => teclas.has(c)); ent.x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'); ent.y = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp'); ent.pula = k('Space'); ent.corre = k('ShiftLeft') && !eu.voando || k('ControlLeft'); ent.desce = k('ShiftLeft'); }
function visao() { op.terceira = !op.terceira; salvaOp(); pintaVisao(); }
function pintaVisao() { $('bVisao').ariaLabel = $('bVisao').title = op.terceira ? 'Mudar para primeira pessoa' : 'Mudar para terceira pessoa'; $('bVisao').lastChild.textContent = op.terceira ? '3ª' : '1ª'; }
$('bVisao').onclick = visao; $('bMenu').onclick = () => abre('menu'); pintaVisao();
$('bArma').onclick = proximaArma; $('bMonta').onclick = () => (eu.mont ? monta(0) : abre('garagem'));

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
  guarda.poe('nome', nome); guarda.poe('visual2', eu.visual); deita();
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
  if (ws) { fechou = true; ws.close(); } const m = guarda.le('mundos', {})[codigo], v = eu.visual;
  pedido = { t: codigo ? 'entrar' : 'criar', codigo, nome, visual: v, chave: m?.chave }; tenta = 0; avisa(codigo ? 'Abrindo o mundo…' : 'Criando o mundo…', true); conecta();
}
function volta(t) { limpaBichos(); monta(0); mis = null; fechou = true; ws?.close(); pedido = null; sala = null; fecha(); solta(); for (const o of [...outros.keys()]) tiraOutro(o); history.replaceState(null, '', '/'); entrada(); if (t) avisa(t); else $('aviso').hidden = true; }
function recebe(m) {
  switch (m.t) {
    case 'entrou': {
      const mesma = sala === m.codigo; sala = m.codigo; meuId = m.id; $('aviso').hidden = true; pedido = { ...pedido, t: 'entrar', codigo: sala, chave: m.chave };
      const g = guarda.le('mundos', {}); g[sala] = { chave: m.chave, em: Date.now() }; guarda.poe('mundos', Object.fromEntries(Object.entries(g).sort((a, b) => b[1].em - a[1].em).slice(0, 12)));
      history.replaceState(null, '', '/?mundo=' + sala); dia = m.dia; horaBase = m.hora; horaEm = performance.now(); totalBase = m.total; semente = m.semente | 0;
      feito = new Map(Object.entries(m.edicoes).map(([k, l]) => { const e = new Map(); for (let i = 0; i < l.length; i += 2) e.set(l[i], l[i + 1]); return [k, e]; }));
      limpaMundo(); limpaBichos(); ger = criaGerador(m.semente); vesteCorpo();
      if (!mesma) { $('falas').replaceChildren(); for (const o of [...outros.keys()]) tiraOutro(o); voar(false); empunha(0); eu.pitch = -.12; eu.yaw = m.p ? m.p[3] : 0; vaiPara(m.p || ger.nascer()); } else vaiPara(eu.p);
      $('entrada').hidden = true; $('editor').hidden = true; editando = false; $('hud').hidden = false; pintaVida(); pintaMissao(); pintaBarra(); acorda(); break;
    }
    case 'pessoas': dono = m.dono; livre = m.livre; lista = m.lista; for (const j of m.lista) if (j.id !== meuId) poeOutro(j); for (const i of [...outros.keys()]) if (!m.lista.some((j) => j.id === i)) tiraOutro(i); $('nPessoas').textContent = lista.length; if (aberto === 'menu') pintaPessoas(); break;
    case 'saiu': tiraOutro(m.id); break;
    case 'p': for (const [i, ...p] of m.l) { const o = outros.get(i); if (!o) continue; o.alvo = p; if (!o.g.visible) { o.p = p.slice(0, 3); o.yaw = p[3]; o.g.visible = true; } if (p[5] & 2) { o.g.userData.golpe = 1; if ((p[5] >> 2 & 3) === 3 && Math.hypot(p[0] - eu.p[0], p[2] - eu.p[2]) < 40) faisca(p, p[3], [p[0] - Math.sin(p[3]) * 12, p[1] + 1 + p[4] * 8, p[2] - Math.cos(p[3]) * 12]); } } break;
    case 'bloco': { const k = ch(m.x >> 4, m.z >> 4), i = indice(m.x & 15, m.y, m.z & 15); if (!feito.has(k)) feito.set(k, new Map()); feito.get(k).set(i, m.b); muda(m.x, m.y, m.z, m.b); if (m.de !== meuId && Math.hypot(m.x - eu.p[0], m.z - eu.p[2]) < 12) som(m.b || 1, !m.b); break; }
    case 'nega': { const e = feito.get(ch(m.x >> 4, m.z >> 4)), i = indice(m.x & 15, m.y, m.z & 15); muda(m.x, m.y, m.z, e?.has(i) ? e.get(i) : ger.pedaco(m.x >> 4, m.z >> 4)[i]); if (m.texto) avisa(m.texto); break; }
    case 'chat': fala(m); break;
    case 'missao': mis = m; pintaMissao(); if (sala) pintaItens(); break;
    case 'feito': faixa(m.texto); som2('feito'); break;
    case 'nivel': nivel = m; pintaNivel(); if (m.subiu) { const novos = [...ARMAS, ...MONTARIAS].filter((q) => q.nivel === m.n).map((q) => q.nome); setTimeout(() => { faixa(`Nível ${m.n}!` + (novos.length ? ' Liberou: ' + novos.join(', ') : ' Mais vida e mais força')); som2('feito'); }, 900); espalha(eu.p[0], eu.p[1] + 1, eu.p[2], '#ffc928', 40, 5, .5, 1); } break;
    case 'vida': eu.vida = m.v; if (m.max) eu.max = m.max; pintaVida(m.de); if (!m.v) { solta(); $('caiu').hidden = false; } else if (m.volta) { $('caiu').hidden = true; if (eu.mont) monta(0); vaiPara(ger.chegada(planeta)); } break;
    case 'bichos': { const vi = new Set(); for (const [i, tipo, x, y, z, yaw, v, max, e] of m.l) { if (planetaDe(x) !== planeta) continue; vi.add(i); let b = bichos.get(i); if (!b) { b = { id: i, tipo, g: monstro(tipo), p: [x, y, z], yaw, vel: 0 }; cena.add(b.g); bichos.set(i, b); if (tipo !== 'chefe') espalha(x, y + .5, z, '#e6ebf5', 10); } b.alvo = [x, y, z, yaw]; b.e = e; if (tipo === 'chefe') { $('chefe').hidden = false; $('chefe').lastElementChild.firstElementChild.style.transform = `scaleX(${prende(v / max, 0, 1)})`; } } for (const [i, b] of bichos) if (!vi.has(i)) { if (b.tipo === 'chefe') $('chefe').hidden = true; descarta(b.g); bichos.delete(i); } break; }
    case 'acerto': espalha(m.p[0], m.p[1] + (bichos.get(m.id)?.tipo === 'chefe' ? 2 : .5), m.p[2], '#ffffff', 7); if (Math.hypot(m.p[0] - eu.p[0], m.p[2] - eu.p[2]) < 25) som2('acerta'); break;
    case 'quebrou': espalha(m.p[0], m.p[1] + .5, m.p[2], '#e6ebf5', m.tipo === 'chefe' ? 90 : 18, m.tipo === 'chefe' ? 9 : 4); espalha(m.p[0], m.p[1] + .5, m.p[2], '#2b52a8', 10, 5); if (Math.hypot(m.p[0] - eu.p[0], m.p[2] - eu.p[2]) < 25) som(ID.Vidro, true); break;
    case 'chefe': if (planeta === 1) { faixa('Dona Louça acordou!'); som2('chefe'); } break;
    case 'circulo': if (planeta === 1) circulo(m); break;
    case 'erro': if (m.sair) volta(m.texto); else avisa(m.texto); break;
    case 'outraAba': volta('Este mundo foi aberto em outra aba com o seu nome.'); break;
  }
}
function poeOutro(j) {
  let o = outros.get(j.id); const v = j.visual.join();
  if (o && (o.v !== v || o.nome !== j.nome)) { tiraOutro(j.id); o = null; }
  if (o) return; const g = boneco(j.visual), pl = placa(j.nome); g.add(pl); cena.add(g); o = { g, pl, v, nome: j.nome, p: j.p ? j.p.slice(0, 3) : [0, -50, 0], yaw: j.p?.[3] || 0, alvo: j.p, vel: 0 }; g.visible = !!j.p; outros.set(j.id, o);
}
function tiraOutro(i) { const o = outros.get(i); if (!o) return; descarta(o.g); outros.delete(i); }
function fala(m) { const p = el('p', {}, m.nome ? el('b', { textContent: m.nome + ': ' }) : null, m.texto); if (!m.nome) p.className = 'sistema'; const f = $('falas'); f.append(p); while (f.childElementCount > 40) f.firstChild.remove(); f.scrollTop = 1e6; setTimeout(() => p.classList.add('velha'), 9000); }
function abreConversa() { solta(); aberto = 'conversa'; $('conversa').hidden = false; $('hud').classList.add('falando'); if (document.pointerLockElement) document.exitPointerLock(); $('texto').focus(); $('falas').scrollTop = 1e6; }
function fechaConversa() { $('hud').classList.remove('falando'); if (aberto === 'conversa') fecha(); $('texto').blur(); }
$('bConversa').onclick = () => (aberto === 'conversa' ? fechaConversa() : abreConversa());
$('conversa').onsubmit = (e) => { e.preventDefault(); const t = $('texto').value.trim(); $('texto').value = ''; if (t) manda({ t: 'chat', texto: t }); fechaConversa(); };
$('texto').onkeydown = (e) => { if (e.key === 'Escape') fechaConversa(); };

// ---------------------------------------------------------------- menu
function pintaPessoas() {
  $('codigoSala').textContent = sala; const manda_ = dono === meuId; $('oLivre').hidden = !manda_; $('oLivre').ariaPressed = String(livre);
  $('pessoas').replaceChildren(...lista.map((j) => el('li', {}, el('i', { style: `background:${PECAS[6].cores[j.visual[6]]}` }), el('span', { textContent: j.nome + (j.id === meuId ? ' (você)' : '') + (j.id === dono ? ', criou o mundo' : '') }),
    j.id !== meuId && outros.get(j.id)?.alvo ? el('button', { className: 'mini', textContent: 'Ir até', onclick: () => { const o = outros.get(j.id); if (o) { fecha(); voar(false); vaiPara(o.alvo.slice(0, 3)); } } }) : null,
    manda_ && j.id !== meuId ? el('button', { className: 'mini perigo', textContent: 'Tirar', onclick: () => { if (confirm(`Tirar ${j.nome} deste mundo?`)) manda({ t: 'tirar', id: j.id }); } }) : null)));
  for (const b of $('oDist').children) b.ariaPressed = String(+b.dataset.v === op.dist); $('oSom').ariaPressed = String(op.som); $('oMusica').ariaPressed = String(op.musica); $('oMapa').ariaPressed = String(op.mapa); $('oDeNovo').hidden = !manda_;
}
for (const [v, n] of [[3, 'Perto'], [5, 'Média'], [7, 'Longe'], [10, 'Muito longe']]) { const b = el('button', { className: 'chip', textContent: n, onclick: () => { op.dist = distEscolhida = v; op.fixo = true; salvaOp(); pintaPessoas(); } }); b.dataset.v = v; $('oDist').append(b); }
$('oSens').value = op.sens; $('oSens').oninput = (e) => { op.sens = +e.target.value; salvaOp(); };
$('oSom').onclick = () => { op.som = !op.som; salvaOp(); pintaPessoas(); };
$('oMusica').onclick = () => { op.musica = !op.musica; salvaOp(); pintaPessoas(); };
const verMapa = () => { mm.hidden = !op.mapa; $('hud').classList.toggle('semMapa', !op.mapa); }; verMapa(); $('oMapa').onclick = () => { op.mapa = !op.mapa; verMapa(); salvaOp(); pintaPessoas(); };
const tamBotoes = () => document.documentElement.style.setProperty('--b', op.botoes); $('oBotoes').value = op.botoes; $('oBotoes').oninput = (e) => { op.botoes = +e.target.value; tamBotoes(); salvaOp(); }; tamBotoes();
$('oEditar').onclick = () => { fecha(); abreEditor(); };
$('oDeNovo').onclick = () => { if (confirm('Recomeçar as missões deste mundo? As construções continuam.')) { manda({ t: 'recomecar' }); fecha(); } };
$('oVoar').onclick = () => voar(!eu.voando);
$('oLivre').onclick = () => manda({ t: 'livre', v: !livre });
$('oInicio').onclick = () => { fecha(); voar(false); vaiPara(planeta ? ger.chegada(planeta) : ger.nascer()); };
$('oSair').onclick = () => volta();
// Celular deitado: no Android trava em paisagem; no iPhone o jogo pede para virar.
function deita() { if (!TOQUE) return; const d = document.documentElement, t = () => { try { screen.orientation?.lock?.('landscape')?.catch?.(() => {}); } catch {} }; if (d.requestFullscreen && !document.fullscreenElement && !matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) d.requestFullscreen({ navigationUI: 'hide' }).then(t).catch(() => {}); else t(); }
const podeDeitar = !!(document.documentElement.requestFullscreen && window.screen?.orientation?.lock);
if (document.documentElement.requestFullscreen && TOQUE) $('oCheia').onclick = () => { fecha(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else deita(); }; else $('oCheia').hidden = true;
// Só paisagem: onde o aparelho deixa, o primeiro toque já deita a tela. No resto, o aviso fica até a pessoa virar o celular.
$('deitar').hidden = !podeDeitar; $('girar').hidden = podeDeitar; $('deitar').onclick = () => { deita(); setTimeout(() => { $('girar').hidden = false; }, 1500); };
if (TOQUE) addEventListener('click', (e) => { if (!/INPUT/.test(e.target.tagName)) deita(); }, { once: true, capture: true });
let instala = null; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); instala = e; $('instalar').hidden = false; }); $('instalar').onclick = async () => { if (!instala) return; instala.prompt(); await instala.userChoice; instala = null; $('instalar').hidden = true; };
if (/iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone) $('dicaIOS').hidden = false;
function pintaGaragem() { $('listaMont').replaceChildren(...MONTARIAS.slice(1).map((m, i) => el('button', { className: 'mont', disabled: !pode(m), onclick: () => { fecha(); monta(i + 1); } }, retrato('m' + (i + 1), () => montaria(i + 1), [2.1, 1.5, -2.3], .72), el('b', { textContent: m.nome }), el('span', { textContent: pode(m) ? m.frase : 'Libera no nível ' + m.nivel })))); }
$('convidar').onclick = async () => { const url = location.origin + '/?mundo=' + sala; if (navigator.share) { try { await navigator.share({ title: 'Torrão', text: 'Vem construir comigo no Torrão! Mundo ' + sala, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(url); avisa('Link copiado. Mande para a turma.'); } catch { prompt('Copie o link do mundo:', url); } };

// ---------------------------------------------------------------- entrada
let convite = (new URLSearchParams(location.search).get('mundo') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5), vitrine = null;
function vesteCorpo() { const u = eu.corpo?.userData; if (eu.corpo) descarta(eu.corpo); eu.corpo = boneco(eu.visual); if (u) eu.corpo.rotation.y = u.rot || 0; cena.add(eu.corpo); }
// pequenas fotos 3D para os cartões
const fotos = new Map(), estudio = new T.Scene(); estudio.add(new T.AmbientLight(0xffffff, 2.1)); { const l = new T.DirectionalLight(0xffffff, 2); l.position.set(-2, 4, -4); estudio.add(l); }
function retrato(k, faz, de, alto) {
  if (!fotos.has(k)) { const g = faz(), c = new T.PerspectiveCamera(34, 1, .1, 20), q = el('canvas', { width: 220, height: 220 }), f = render.getClearAlpha(); estudio.add(g); c.position.set(...de); c.lookAt(0, alto, 0); render.setPixelRatio(1); render.setSize(220, 220, false); render.setClearColor(0xdfeaf0, 1); render.render(estudio, c); q.getContext('2d').drawImage(tela, 0, 0); descarta(g); render.setClearColor(0, f); ajusta(); fotos.set(k, q); }
  const c = el('canvas', { width: 220, height: 220 }); c.getContext('2d').drawImage(fotos.get(k), 0, 0); return c;
}
let editando = false, aba = 'Personagens';
function mudou() { guarda.poe('visual2', eu.visual); vesteCorpo(); if (sala) { vesteMao(); manda({ t: 'visual', visual: eu.visual }); } pintaEditor(); pintaCartoes(); }
const igual = (a, b) => a.every((v, i) => v === b[i]);
const cartao = (nome) => { const b = el('button', { type: 'button', className: 'pessoa', ariaPressed: String(igual(eu.visual, PRONTOS[nome])), onclick: () => { eu.visual = [...PRONTOS[nome]]; if (!sala && !$('nome').value.trim()) $('nome').value = nome; mudou(); } }, retrato('p' + nome, () => boneco(PRONTOS[nome]), [.75, 1.45, -2.1], 1.12), el('b', { textContent: nome })); return b; };
function pintaCartoes() { $('elenco').replaceChildren(...Object.keys(PRONTOS).map(cartao)); }
function pintaEditor() {
  if ($('editor').hidden) return; const abas = ['Personagens', ...new Set(PECAS.map((p) => p.aba))];
  $('abas').replaceChildren(...abas.map((a) => el('button', { className: 'aba', type: 'button', ariaPressed: String(a === aba), textContent: a, onclick: () => { aba = a; pintaEditor(); $('opcoes').scrollTop = 0; } })));
  const f = [];
  if (aba === 'Personagens') { f.push(el('div', { className: 'elenco' }, ...Object.keys(PRONTOS).map(cartao)), el('button', { className: 'chip', type: 'button', textContent: 'Sortear um personagem', onclick: () => { eu.visual = PECAS.map((p) => { let n; do { n = Math.floor(Math.random() * quantos(p)); } while (n === p.preso); return n; }); mudou(); } })); }
  if (aba === 'Roupa' || aba === 'Personagens') f.push(el('div', {}, el('h2', { textContent: 'Trajes prontos' }), el('div', { className: 'fila' }, ...Object.entries(TRAJES).map(([n, t]) => el('button', { className: 'chip', type: 'button', textContent: n, ariaPressed: String(igual(eu.visual.slice(5), t)), onclick: () => { eu.visual = [...eu.visual.slice(0, 5), ...t]; mudou(); } })))));
  PECAS.forEach((p, i) => { if (p.aba !== aba) return; const l = (p.ops || p.cores).map((o, n) => { const preso = n === p.preso && !guarda.le('coroa', false), b = p.ops ? el('button', { className: 'chip', textContent: preso ? o + ' (vença a chefe)' : o, disabled: preso }) : el('button', { className: 'cor', ariaLabel: `${p.nome} ${n + 1}`, style: 'background:' + o }); b.type = 'button'; b.ariaPressed = String(eu.visual[i] === n); b.onclick = () => { eu.visual[i] = n; mudou(); }; return b; }); f.push(el('div', {}, el('h2', { textContent: p.nome }), el('div', { className: p.ops ? 'fila' : 'cores' }, ...l))); });
  $('opcoes').replaceChildren(...f);
}
let giraEd = 0; function abreEditor() { solta(); editando = true; aberto = 'editor'; $('editor').hidden = false; $('entrada').hidden = true; $('hud').hidden = true; giraEd = 0; pintaEditor(); }
$('pronto').onclick = () => { $('editor').hidden = true; editando = false; aberto = null; if (sala) $('hud').hidden = false; else $('entrada').hidden = false; };
$('editar').onclick = abreEditor;
tela.addEventListener('pointermove', (e) => { if ((editando || !sala) && e.buttons) giraEd += e.movementX * .011; });
function entrada() {
  $('entrada').hidden = false; $('hud').hidden = true; esperando = false; $('carregando').hidden = true; mira.visible = false; mao.visible = false;
  $('vai').textContent = convite ? 'Entrar no mundo ' + convite : 'Criar mundo novo'; $('porCodigo').hidden = !!convite; $('outro').hidden = !convite;
  const g = Object.entries(guarda.le('mundos', {})).sort((a, b) => b[1].em - a[1].em).slice(0, 4); $('meus').hidden = !g.length || !!convite;
  $('listaMeus').replaceChildren(...g.map(([c, v]) => el('button', { className: 'chip', type: 'button', onclick: () => entrar(c) }, el('b', { textContent: c }), ' ' + new Date(v.em).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }))));
  planeta = 0; limpaMundo(); feito = new Map(); ger = criaGerador(77); vitrine = ger.chegada(0); vitrine[0] += 3.2; vitrine[2] += 1.6; vitrine[1] = ger.coluna(Math.floor(vitrine[0]), Math.floor(vitrine[2])).h + 1; eu.p = [...vitrine]; dia = 1200000; horaBase = 200000; horaEm = performance.now(); vesteCorpo(); pintaCartoes();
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
    carrega(vitrine[0], vitrine[2], 9); const deitado = innerWidth > innerHeight, r = editando ? (deitado ? 2.9 : 3.9) : deitado ? 4 : 4.6, [x, y, z] = vitrine;
    eu.corpo.visible = true; eu.corpo.position.set(x, y, z); eu.corpo.rotation.y = Math.PI + .3 + giraEd + Math.sin(agora / 2600) * .12; eu.corpo.userData.rot = eu.corpo.rotation.y; anima(eu.corpo, 0, dt, 0, false); if (!editando) { eu.corpo.userData.bD.rotation.set(2.6 + Math.sin(agora / 260) * .22, 0, .35); }
    cam.position.set(x + .9 * r / 4, y + 1.35, z + r); cam.lookAt(x, y + (deitado ? .95 : editando ? .1 : -.75), z); if (deitado) cam.rotateY(-.36 * Math.min(1.2, cam.aspect / 1.9));
    pintaCeu(false); nSombra = 0; sombra(x, y, z, .42); for (let i = nSombra; i < sombras.length; i++) sombras[i].visible = false; luzSol.position.set(x - 3, y + 5, z + 5); luzSol.target.position.set(x, y, z); render.render(cena, cam); return;
  }
  carrega(eu.p[0], eu.p[2], esperando ? 20 : TOQUE ? 3.5 : 5); nSombra = 0;
  if (esperando) { const cx = Math.floor(eu.p[0]) >> 4, cz = Math.floor(eu.p[2]) >> 4; let ok = true; for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) if (!pedacos.get(ch(cx + i, cz + k))?.pronto) ok = false; if (ok && agora > minimo) { esperando = false; pintaItens(); pintaVida(); $('lNome').textContent = PLANETAS[planeta].nome; desentala(); $('carregando').hidden = true; } }
  else {
    const y0 = eu.p[1]; for (let r = dt; r > 0; r -= .0167) fisica(Math.min(r, .0167)); const dy = eu.p[1] - y0; if (eu.chao && Math.abs(dy) > .3) eu.vis -= dy; eu.vis *= 1 - Math.min(1, dt * 14);
    camera(); if (!aberto) age(agora);
    const cab = BLOCOS[Math.max(0, bloco(Math.floor(eu.p[0]), Math.floor(eu.p[1] + .5), Math.floor(eu.p[2] - .35)))].tipo === 'portal'; if (cab && !naCabine && !aberto) { if (eu.mont) monta(0); abre('mapa'); } naCabine = cab;
    if (editando) { const a = eu.yaw + giraEd, o = [eu.p[0], eu.p[1] + 1.05, eu.p[2]], d = innerWidth > innerHeight; eu.corpo.visible = true; mao.visible = mira.visible = false; const v = [-Math.sin(eu.yaw), .1, -Math.cos(eu.yaw)], n = Math.hypot(...v), h = raio(o, v.map((q) => q / n), 0, 3.2, (b) => solido[b]), r = h ? Math.max(1.2, h.d - .2) : 3; cam.position.set(o[0] + v[0] * r, o[1] + .3, o[2] + v[2] * r); cam.lookAt(o[0], o[1] - (d ? 0 : .75), o[2]); if (d) cam.rotateY(-.34); cam.updateMatrixWorld(); eu.corpo.rotation.y = a; }
  }
  const vel = Math.hypot(eu.v[0], eu.v[2]);
  eu.corpo.position.set(...eu.p); if (!editando) eu.corpo.rotation.y = giro(eu.corpo.rotation.y, eu.mont && vel > 1 ? Math.atan2(-eu.v[0], -eu.v[2]) : eu.yaw, Math.min(1, dt * (eu.mont ? 7 : 14))); eu.corpo.userData.rot = eu.corpo.rotation.y; anima(eu.corpo, vel, dt, eu.pitch, eu.voando, eu.arma, editando ? 0 : eu.mont); if (eu.corpo.visible) sombra(...eu.p, eu.mont ? .8 : .4);
  if (eu.chao && vel > 1 && !eu.mont) { eu.passos += vel * dt; if (eu.passos > 2.1) { eu.passos = 0; nota(95 + Math.random() * 30, 55, .06, 'triangle', .05); } }
  if (eu.mont && eu.mont < 3 && vel > 4 && Math.random() < dt * 14) espalha(eu.p[0] + eu.v[0] * -.1, eu.p[1] + .25, eu.p[2] + eu.v[2] * -.1, eu.mont === 2 ? '#7df0ff' : '#cfc4b4', 1, 1, .1);
  if (planeta && Math.random() < dt * 7) espalha(eu.p[0] + (Math.random() - .5) * 18, eu.p[1] + Math.random() * 6, eu.p[2] + (Math.random() - .5) * 18, planeta === 3 ? '#ff9a4a' : planeta === 2 ? '#c9f6ff' : '#dfe6f5', 1, .5, planeta === 3 ? -.06 : .01, 3);
  moveBichos(dt, agora); movePart(dt); moveClima(dt, agora);
  maoGolpe = Math.max(0, maoGolpe - dt * 5); { const s = Math.sin(maoGolpe * Math.PI), b = eu.chao ? Math.min(1, vel / 4) : 0, lado = TOQUE ? (cam.aspect < 1 ? .035 : .12) : .3; if (eu.mont) mao.visible = false; mao.position.set(lado + Math.sin(agora / 130) * .008 * b, -.2 + Math.abs(Math.cos(agora / 130)) * .01 * b - s * .04, -.42 - s * .1); mao.rotation.x = -s * .5; }
  for (const o of outros.values()) {
    if (!o.alvo) continue; const k = Math.min(1, dt * 11), a = [...o.p]; for (let i = 0; i < 3; i++) o.p[i] += (o.alvo[i] - o.p[i]) * k; if (Math.hypot(o.alvo[0] - o.p[0], o.alvo[2] - o.p[2]) > 25) o.p = o.alvo.slice(0, 3); o.yaw = giro(o.yaw, o.alvo[3], k);
    o.vel += (Math.hypot(o.p[0] - a[0], o.p[2] - a[2]) / Math.max(dt, .001) - o.vel) * Math.min(1, dt * 8); o.g.position.set(...o.p); o.g.rotation.y = o.yaw; { const f = o.alvo[5]; anima(o.g, o.vel, dt, o.alvo[4], f & 1, f >> 2 & 3, Math.min(MONTARIAS.length - 1, f >> 4 & 7)); o.sobe = MONTARIAS[Math.min(MONTARIAS.length - 1, f >> 4 & 7)].sobe || 0; if (o.g.position.distanceTo(cam.position) < 40) sombra(...o.p, o.sobe ? .8 : .4); }
    const d = cam.position.distanceTo(o.g.position), e = Math.max(1, d / 7); o.pl.scale.set(1.5 * e, .33 * e, 1); o.pl.position.y = 1.85 + o.sobe + .15 * e;
  }
  const olho = bloco(Math.floor(cam.position.x), Math.floor(cam.position.y + .1), Math.floor(cam.position.z)); pintaCeu(olho === ID['Água']); for (let i = nSombra; i < sombras.length; i++) sombras[i].visible = false;
  const s = ceu.material.uniforms.sol.value, f = s.y > 0 ? 1 : -1; luzSol.position.set(eu.p[0] + s.x * f * 20, eu.p[1] + Math.max(.3, s.y * f) * 20, eu.p[2] + s.z * f * 20); luzSol.target.position.set(...eu.p);
  render.render(cena, cam);
  if (agora - envio > 100 && !esperando) { envio = agora; const p = [...eu.p, eu.yaw, eu.pitch].map((v) => Math.round(v * 100) / 100); p.push((eu.voando ? 1 : 0) | (eu.bateu ? 2 : 0) | eu.arma << 2 | eu.mont << 4); eu.bateu = false; const t = p.join(); if (t !== ultimoP) { ultimoP = t; manda({ t: 'p', p }); } const d = destino(); if (op.mapa) pintaMini(d); $('seta').hidden = !d; if (d) { const x = d[0] - eu.p[0], z = d[2] - eu.p[2]; $('seta').firstElementChild.style.transform = `rotate(${eu.yaw - Math.atan2(-x, -z)}rad)`; $('seta').lastElementChild.textContent = Math.round(Math.hypot(x, z)) + ' m'; } }
  // aparelho lento: primeiro baixa a nitidez, depois a distância
  if (!esperando && completo && real < 500) { soma += real; if (++quadrosN === 90) { const m = soma / 90; soma = quadrosN = 0; if (m > 34) { if (razao > .9) { razao = Math.max(.75, razao * .8); ajusta(); } else if (op.dist > 3 && !op.fixo) op.dist--; } } }
}
if (location.hash === '#teste') window.torrao = { eu, ent, op, bloco, troca, vaiPara, pedacos, camera, barra, outros, fisica, bate, desentala, bichos, monta, empunha, abre, abreEditor, get mis() { return mis; }, get planeta() { return planeta; }, get nivel() { return nivel; }, monstro, montaria, boneco, cena, cam, T, render, uni, clima(c) { climaForcado = c; Object.assign(ar, { nevoa: JEITO[c][0], luz: JEITO[c][1], nuvem: JEITO[c][2], gotas: JEITO[c][3], aurora: +(c === 'aurora') }); }, raio() { clarao = .8; }, manda, olha(y, p) { eu.yaw = y; eu.pitch = p; }, voar, get alvo() { return alvo; }, get ger() { return ger; }, get esperando() { return esperando; }, get completo() { return completo; }, hora(h) { horaBase = h * dia; horaEm = performance.now(); }, info: render.info };
$('dica').hidden = guarda.le('andou', false);
document.fonts?.load('700 32px Texto').catch(() => {});
entrada(); requestAnimationFrame(laco);
