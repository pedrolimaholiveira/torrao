// Personagens, monstros, armas e montarias, montados com formas simples e juntados em poucas malhas.
import * as T from './three.js';
import { PECAS, CORES, MONTARIAS } from './visual.js';

const mat = new T.MeshLambertMaterial({ vertexColors: true }), matAceso = new T.MeshBasicMaterial({ vertexColors: true });
const esf = new T.SphereGeometry(1, 14, 10), esfP = new T.SphereGeometry(1, 8, 6), cil = new T.CylinderGeometry(1, 1, 1, 14), cone = new T.ConeGeometry(1, 1, 12), cubo = new T.BoxGeometry(1, 1, 1), meia = new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), anel = new T.TorusGeometry(1, .22, 7, 18);
const cap = (r, h) => new T.CapsuleGeometry(r, h, 3, 10), tronco = (a, b, h) => new T.CylinderGeometry(a, b, h, 14), torno = (pts, n = 18) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), n);
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3();
class Junta { // acumula peças pintadas e devolve uma malha só
  constructor(aceso) { this.g = []; this.aceso = aceso; }
  p(geo, cor, x = 0, y = 0, z = 0, s = 1, rx = 0, ry = 0, rz = 0) { const e = Array.isArray(s) ? s : [s, s, s]; this.g.push([geo, cor, new T.Matrix4().compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(...e))]); return this; }
  fim() {
    let n = 0, m = 0; for (const [g] of this.g) { n += g.attributes.position.count; m += g.index.count; }
    const p = new Float32Array(n * 3), nn = new Float32Array(n * 3), c = new Float32Array(n * 3), ix = new Uint16Array(m); let a = 0, b = 0; const v = new T.Vector3(), cor = new T.Color();
    for (const [g, k, mt] of this.g) { const o = g.attributes.position, q = g.attributes.normal; cor.set(k); M.copy(mt).invert().transpose(); for (let i = 0; i < o.count; i++) { v.fromBufferAttribute(o, i).applyMatrix4(mt).toArray(p, (a + i) * 3); v.fromBufferAttribute(q, i).transformDirection(M).toArray(nn, (a + i) * 3); cor.toArray(c, (a + i) * 3); } for (let i = 0; i < g.index.count; i++) ix[b++] = g.index.array[i] + a; a += o.count; }
    const r = new T.BufferGeometry(); r.setAttribute('position', new T.BufferAttribute(p, 3)); r.setAttribute('normal', new T.BufferAttribute(nn, 3)); r.setAttribute('color', new T.BufferAttribute(c, 3)); r.setIndex(new T.BufferAttribute(ix, 1)); return new T.Mesh(r, this.aceso ? matAceso : mat);
  }
}
const escurece = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString();
export function solta(g) { g.traverse((o) => { if (o.isMesh) o.geometry.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); g.removeFromParent(); }

export function boneco(v) {
  const [corpo, pele_, olhos, cab, corCab, blusa, corB, baixo, corX, sap, chap, corH, item, corI] = v, cor = (i, n) => PECAS[i].cores[n];
  const pele = cor(1, pele_), olho = cor(2, olhos), cabelo = cor(4, corCab), cb = CORES[corB], cx = CORES[corX], cs = CORES[sap], ch = CORES[corH], ci = CORES[corI], fem = corpo === 0, claro = '#f4f1ec', esc = '#2c3038', ouro = '#e8b23a';
  const g = new T.Group(), t = new Junta(), c = new Junta(), espacial = blusa === 8;
  // tronco
  const om = fem ? .175 : .225, ci_ = fem ? .15 : .19, qu = fem ? .205 : .19, veste = blusa === 7;
  t.p(torno([[0, 0], [qu, .01], [qu * 1.02, .08], [ci_, .24], [om, .42], [om * .82, .5], [.07, .54], [0, .54]]), cb, 0, .56, 0, [1, 1, .78]).p(tronco(.062, .075, .1), pele, 0, 1.12, 0);
  if (!veste) t.p(torno([[0, 0], [qu * .95, 0], [qu * 1.03, .05], [qu * 1.03, .13], [0, .13]]), espacial ? cb : cx, 0, .52, 0, [1, 1, .8]).p(cil, blusa === 3 ? ouro : escurece(cx, .6), 0, .655, 0, [qu * .98, .035, qu * .79]);
  if (blusa === 2) for (const [y, r] of [[.72, .178], [.82, .172], [.92, .2], [1.0, .222]]) t.p(cil, claro === cb ? '#2b5fb8' : claro, 0, y, 0, [r * (fem ? .93 : 1.1), .035, r * (fem ? .75 : .88)]);
  if (blusa === 3) { t.p(torno([[.17, .4], [qu * 1.18, .28], [qu * 1.5, 0], [qu * 1.44, 0], [.15, .38]]), cb, 0, .36, .02, [1, 1, .85]); for (const y of [.74, .84, .94]) for (const x of [-.06, .06]) t.p(esfP, ouro, x, y, -.155 - (y - .74) * .1, .018); t.p(cubo, claro, 0, 1.03, -.135, [.1, .12, .05], .2); for (const x of [-1, 1]) t.p(esfP, ouro, x * om * 1.02, 1.03, 0, [.075, .035, .08]); }
  if (blusa === 4) { t.p(cubo, claro, 0, .86, -.15, [.1, .4, .04]); for (const x of [-.062, .062]) t.p(cubo, escurece(cb, .7), x, .86, -.158, [.018, .38, .04]); }
  if (blusa === 5) { t.p(cil, claro, 0, .665, 0, [qu * 1.05, .05, qu * .84]).p(cubo, claro, 0, .87, -.155, [.014, .36, .03]); t.p(cubo, claro, -.085, .94, -.15, [.055, .06, .03]); }
  if (blusa === 6) { t.p(anel, escurece(cb, .85), 0, 1.07, .02, [.105, .1, .16], 1.4); for (const x of [-.03, .03]) t.p(cil, claro, x, .97, -.165, [.008, .12, .008]); t.p(cubo, escurece(cb, .85), 0, .74, -.15, [.17, .1, .05]); }
  if (veste) t.p(torno([[.14, .36], [qu * 1.1, .24], [.33, 0], [.31, 0], [.13, .34]]), cb, 0, .32, 0, [1, 1, .9]).p(cil, claro, 0, .8, 0, [ci_ * 1.06, .04, ci_ * .86]);
  if (espacial) { t.p(cubo, esc, 0, .9, -.15, [.17, .13, .05]).p(cubo, '#38b0c9', -.035, .92, -.18, [.06, .04, .01]).p(cubo, '#d8403a', .045, .92, -.18, [.03, .03, .01]).p(cubo, claro, 0, .88, .19, [.27, .36, .14]).p(anel, '#c9ced6', 0, 1.1, 0, [.12, .11, .2], 1.571).p(cil, '#f08a2c', 0, .665, 0, [qu * 1.06, .03, qu * .85]); }
  if (!veste && baixo === 2) t.p(torno([[qu * 1.02, .2], [.31, 0], [.29, 0], [qu * .9, .19]]), cx, 0, .44, 0, [1, 1, .88]);
  // acessórios do corpo
  if (item === 3) t.p(torno([[.13, .72], [.24, .55], [.36, 0], [.34, 0], [.2, .55]], 14), ci, 0, .36, .1, [1, 1, .55]);
  if (item === 4) { t.p(cubo, ci, 0, .87, .2, [.3, .36, .16]).p(cubo, escurece(ci, .75), 0, .8, .3, [.2, .15, .05]).p(cil, '#d8c7a0', 0, 1.09, .2, [.06, .32, .06], 0, 0, 1.571); for (const x of [-.11, .11]) t.p(cubo, escurece(ci, .75), x, .9, -.15, [.035, .3, .03]); }
  if (item === 5) t.p(anel, ci, 0, 1.12, 0, [.115, .11, .24], 1.571).p(cubo, ci, .08, .98, -.16, [.075, .24, .035], .1, 0, .12);
  if (item === 6) t.p(cil, '#8a5a34', .2, .64, -.02, [.035, .2, .035], 1.2).p(cil, ouro, .2, .67, -.11, [.043, .06, .043], 1.2);
  if (item === 7) t.p(cubo, '#dfe6ee', .02, .86, .2, [.05, .74, .02], 0, 0, .7).p(cubo, ouro, .25, 1.08, .2, [.2, .035, .05], 0, 0, .7).p(cil, '#8a5a34', .31, 1.14, .2, [.02, .14, .02], 0, 0, -.87);
  if (item === 8) t.p(cubo, ci, qu * .95, .66, -.05, [.06, .13, .1]).p(cil, claro, qu * .95 + .035, .67, -.05, [.03, .01, .03], 0, 0, 1.571);
  if (item === 9) { for (const x of [-.1, .1]) t.p(cap(.075, .24), ci, x, .9, .21).p(cone, '#5a6068', x, .68, .21, [.07, .1, .07]).p(cone, '#ff9a3c', x, .6, .21, [.045, .12, .045], Math.PI); t.p(cubo, esc, 0, .92, .16, [.2, .06, .08]); }
  const tr = new T.Group(); tr.add(t.fim()); g.add(tr);
  // cabeça
  c.p(esf, pele, 0, .2, 0, [.215, .225, .205]); for (const x of [-1, 1]) c.p(esfP, pele, x * .212, .18, .01, [.035, .05, .03]).p(esfP, '#ffffff', x * .082, .215, -.182, [.042, .05, .022]).p(esfP, olho, x * .08, .213, -.197, [.028, .036, .014]).p(esfP, '#120d0a', x * .08, .213, -.206, [.015, .021, .009]).p(esfP, '#ffffff', x * .08 + .011, .228, -.212, .007).p(cubo, cab ? escurece(cabelo, .8) : '#3a2418', x * .083, .288, -.184, [.066, .014, .016], .2, 0, x * -.1);
  c.p(esfP, escurece(pele, .93), 0, .165, -.208, [.024, .022, .024]).p(cap(.008, .055), escurece(pele, .5), 0, .102, -.187, 1, 0, 0, 1.571); if (fem) for (const x of [-1, 1]) c.p(cubo, '#120d0a', x * .122, .243, -.172, [.026, .009, .012], 0, x * -.6, x * .5);
  const cobre = chap === 9, topo = chap === 1 || chap === 2 || chap === 4 || chap === 5 || chap === 7;
  if (cab && !cobre) {
    const h = cabelo, r = topo ? .222 : .236;
    if (cab !== 3 || topo) c.p(meia, h, 0, .215, .012, [r, r * 1.02, r * .97], .3);
    if (cab !== 1 && cab !== 2) c.p(esf, h, 0, .17, .075, [.215, .19, .165]);
    if (cab === 1) c.p(esf, h, 0, .2, .06, [.215, .18, .17]);
    if (cab === 2) { c.p(esf, h, 0, .2, .06, [.212, .18, .165]); if (!topo) c.p(esfP, h, 0, .42, -.09, [.13, .085, .12], -.3).p(esfP, h, .05, .46, -.05, [.08, .07, .09]); }
    if (cab === 3) for (let i = 0; i < 22; i++) { const a = i * 2.4, y = 1 - i / 13, q = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.cos(a) * q, z = Math.sin(a) * q; if (z < -.3 && y < .5 || y < -.75 || topo && y > .45) continue; c.p(esfP, h, x * .2, .22 + y * .19, z * .19 + .02, .088); }
    if (cab === 4 || cab === 5 || cab === 8) { for (const x of [-1, 1]) c.p(cap(.05, cab === 4 ? .15 : .24), h, x * .195, cab === 4 ? .13 : .07, .02, 1, 0, 0, x * .06); if (!topo) c.p(esfP, h, .05, .37, -.15, [.15, .055, .07], .5, 0, -.25); }
    if (cab === 4) c.p(cap(.1, .12), h, 0, .06, .13, [1.75, 1, .8]);
    if (cab === 5) c.p(cap(.115, .34), h, 0, -.05, .14, [1.5, 1, .62]);
    if (cab === 6) c.p(esfP, cb, 0, .3, .22, .045).p(cap(.065, .26), h, 0, .12, .28, 1, -.35).p(esfP, h, .06, .37, -.14, [.14, .055, .07], .5, 0, -.3);
    if (cab === 7) for (const x of [-1, 1]) c.p(esfP, cb, x * .2, .3, .06, .04).p(esf, h, x * .275, .28, .07, [.085, .105, .085]).p(cone, h, x * .3, .15, .08, [.062, .18, .062], 0, 0, Math.PI + x * .12);
    if (cab === 8) for (const x of [-1, 1]) { for (let k = 0; k < 5; k++) c.p(esfP, h, x * (.205 + (k & 1) * .01), .08 - k * .068, .02, [.05, .046, .05]); c.p(esfP, cb, x * .205, -.24, .02, .034); }
    if (cab === 9) c.p(esf, h, 0, .47, .09, [.1, .095, .1]).p(anel, cb, 0, .405, .075, [.07, .065, .12], 1.3);
  }
  if (chap === 1) c.p(cil, '#e5bd62', 0, .32, 0, [.38, .025, .36], .06).p(torno([[.22, 0], [.2, .1], [.15, .16], [0, .175]]), '#ecc974', 0, .33, .01).p(cil, ch, 0, .355, .01, [.224, .045, .222]);
  if (chap === 2) c.p(meia, ch, 0, .25, 0, [.24, .22, .235]).p(cil, ch, 0, .27, -.24, [.15, .022, .14], .12).p(cubo, claro, 0, .36, -.196, [.12, .07, .03], -.5).p(esfP, claro, 0, .47, 0, .022);
  if (chap === 3) for (let i = 0; i < 9; i++) { const a = i * .698; c.p(esfP, ['#ffc928', ch, '#f4f1ec'][i % 3], Math.cos(a) * .2, .345, Math.sin(a) * .19, [.056, .045, .056]).p(esfP, '#2e8b6d', Math.cos(a + .35) * .205, .33, Math.sin(a + .35) * .195, .03); }
  if (chap === 4) { c.p(meia, ch, 0, .29, 0, [.225, .19, .22]); for (const a of [0, 2.094, 4.189]) c.p(cubo, ch, Math.sin(a) * .2, .37, Math.cos(a) * .2 + .03, [.44, .15, .035], .25 * (a ? 0 : -1), a, 0).p(cubo, ouro, Math.sin(a) * .212, .445, Math.cos(a) * .212 + .03, [.42, .02, .042], 0, a, 0); c.p(esfP, claro, .17, .45, -.05, [.03, .13, .06], 0, 0, -.5); }
  if (chap === 5) { c.p(meia, ch, 0, .24, .005, [.236, .215, .232], .14).p(esfP, ch, .2, .25, .13, .05).p(cone, ch, .25, .15, .17, [.045, .2, .03], .3, 0, 2.7).p(cone, ch, .2, .12, .2, [.045, .2, .03], .4, 0, 3.3); for (const [x, y] of [[-.1, .35], [0, .39], [.1, .35]]) c.p(esfP, claro, x, y, -.18, [.018, .018, .012]); }
  if (chap === 6) { c.p(anel, ch, 0, .24, 0, [.235, .235, .1]); for (const x of [-1, 1]) c.p(cil, esc, x * .235, .19, 0, [.075, .05, .075], 0, 0, 1.571).p(cil, ch, x * .265, .19, 0, [.05, .02, .05], 0, 0, 1.571); }
  if (chap === 7) c.p(meia, ch, 0, .24, 0, [.24, .25, .235]).p(cil, escurece(ch, .8), 0, .265, 0, [.246, .06, .24]).p(esfP, claro, 0, .5, 0, .055);
  if (chap === 8) { c.p(cil, '#f4f1ec', 0, .39, 0, [.19, .06, .185]); for (let i = 0; i < 8; i++) { const a = i * .785; c.p(cone, i & 1 ? '#2b5fb8' : '#f4f1ec', Math.cos(a) * .175, .48 + (i & 1) * .02, Math.sin(a) * .17, [.045, .17, .03], 0, -a, 0).p(esfP, '#ff9a3c', Math.cos(a) * .192, .395, Math.sin(a) * .188, .02); } }
  if (cobre) { c.p(torno([[.2, -.02], [.29, .1], [.3, .24], [.24, .4], [.12, .48], [0, .5]]), ch, 0, 0, .035).p(cil, '#c9ced6', 0, -.01, .01, [.23, .05, .23]).p(esfP, '#c9ced6', .27, .3, .05, .035).p(cil, '#c9ced6', .27, .4, .05, [.008, .18, .008]).p(esfP, '#d8403a', .27, .5, .05, .02); c.g.splice(-5, 1); c.p(torno([[.2, -.02], [.28, .1], [.29, .24], [.23, .38], [0, .47]]), ch, 0, .01, .085, [1.02, 1, .78]); c.p(anel, ch, 0, .2, -.13, [.225, .235, .16]); }
  if (item === 1) for (const x of [-1, 1]) c.p(anel, ci, x * .085, .215, -.212, [.058, .055, .04]).p(cubo, ci, x * .175, .225, -.11, [.014, .014, .2], 0, x * -.35);
  if (item === 1) c.p(cubo, ci, 0, .22, -.222, [.05, .014, .012]);
  if (item === 2) c.p(esfP, esc, .083, .215, -.196, [.062, .06, .03]).p(anel, esc, 0, .235, 0, [.212, .218, .03], 1.571, .22);
  const cb_ = new T.Group(); cb_.position.y = 1.13; cb_.add(c.fim()); g.add(cb_);
  // braços e pernas
  const membro = (x, y, faz) => { const q = new T.Group(), j = new Junta(); faz(j); q.position.set(x, y, 0); q.add(j.fim()); g.add(q); return q; };
  const longa = blusa === 3 || blusa === 6 || blusa === 5 || espacial || blusa === 2, manga = blusa === 5 ? claro : cb, ox = om + .045;
  const braco = (s) => membro(s * ox, 1.0, (j) => { const e = fem ? .92 : 1.06; j.p(cap(.05 * e, .32), pele, 0, -.18, 0).p(esfP, espacial ? '#f08a2c' : pele, 0, -.42, 0, [.058, .066, .058]); if (longa) j.p(cap(.064 * e, .27), manga, 0, -.155, 0).p(cil, blusa === 3 ? ouro : escurece(manga, .82), 0, -.335, 0, [.067, .04, .067]); else if (blusa !== 1) j.p(cap(.066 * e, .08), blusa === 4 ? claro : cb, 0, -.05, 0); if (blusa === 2) j.p(cil, claro === cb ? '#2b5fb8' : claro, 0, -.14, 0, [.069, .035, .069]).p(cil, claro === cb ? '#2b5fb8' : claro, 0, -.24, 0, [.067, .035, .067]); if (blusa === 5) j.p(cil, cb, 0, -.3, 0, [.068, .02, .068]); });
  const perna = (s) => membro(s * .092, .56, (j) => { const k = espacial ? 0 : veste ? 1 : baixo; j.p(cap(.06, .34), k === 0 || k === 3 ? (espacial ? cb : cx) : pele, 0, -.24, 0); if (k === 0) j.p(tronco(.09, .076, .42), espacial ? cb : cx, 0, -.22, 0); if (k === 3) j.p(tronco(.085, .125, .44), cx, 0, -.23, 0); if (k === 1) j.p(tronco(.09, .1, .16), veste ? cb : cx, 0, -.07, 0); if (k === 4) j.p(tronco(.092, .1, .27), cx, 0, -.13, 0); if (blusa === 3 || espacial) j.p(tronco(.092, .08, .2), espacial ? '#f08a2c' : cs, 0, -.4, 0); else if (k === 1 || k === 2 || k === 4) j.p(cil, claro, 0, -.42, 0, [.064, .07, .064]); j.p(esf, cs, 0, -.505, -.035, [.075, .058, .125]).p(cubo, blusa === 3 ? esc : claro, 0, -.547, -.035, [.13, .026, .22]); });
  const u = g.userData = { cab: cb_, tr, bE: braco(-1), bD: braco(1), pE: perna(-1), pD: perna(1), fase: 0, golpe: 0, arma: 0, mont: 0 };
  return g;
}

export function arma(n) {
  const j = new Junta(), g = new T.Group();
  if (n === 1) j.p(cubo, '#eef4fb', 0, .42, 0, [.075, .62, .022]).p(cone, '#eef4fb', 0, .77, 0, [.053, .1, .016]).p(cubo, '#2b5fb8', 0, .42, 0, [.02, .56, .026]).p(cubo, '#e8b23a', 0, .1, 0, [.23, .04, .06]).p(cil, '#8a5a34', 0, 0, 0, [.024, .18, .024]).p(esfP, '#e8b23a', 0, -.1, 0, .035);
  if (n === 2) j.p(cil, '#8a5a34', 0, .25, 0, [.028, .78, .028]).p(cil, '#8d8a86', 0, .62, 0, [.12, .34, .12], 1.571).p(cil, '#ffc928', 0, .62, -.13, [.128, .035, .128], 1.571).p(cil, '#ffc928', 0, .62, .13, [.128, .035, .128], 1.571);
  if (n === 3) j.p(cil, '#f4f1ec', 0, .24, 0, [.055, .36, .055]).p(cone, '#f08a2c', 0, .45, 0, [.085, .12, .085], Math.PI).p(esfP, '#38b0c9', 0, .52, 0, .045).p(cubo, '#2c3038', 0, .05, .07, [.05, .1, .16]).p(anel, '#f08a2c', 0, .18, 0, [.06, .06, .08], 1.571);
  if (n === 4) j.p(cil, '#8a5a34', 0, .05, 0, [.026, .24, .026]).p(cil, '#8a5a34', -.055, .24, 0, [.021, .2, .021], 0, 0, .55).p(cil, '#8a5a34', .055, .24, 0, [.021, .2, .021], 0, 0, -.55).p(cil, '#d8403a', 0, .32, .03, [.01, .22, .01], 0, 0, 1.571).p(esfP, '#8d8a86', 0, .32, .05, .035);
  if (n === 5) { for (let i = -5; i <= 5; i++) { const a = i * .2; j.p(cil, '#8a5a34', 0, Math.sin(a) * .42 + .1, Math.cos(a) * .3 - .32, [.022, .1, .022], -a); } j.p(cil, '#f4f1ec', 0, .1, -.16, [.006, .7, .006]).p(cil, '#ecc974', 0, .1, -.08, [.01, .5, .01], 1.571).p(cone, '#8d8a86', 0, .1, .19, [.025, .07, .025], 1.571).p(cubo, '#d8403a', 0, .1, -.31, [.05, .012, .08]); }
  if (n === 6) j.p(cubo, '#7de0ee', 0, .46, 0, [.085, .68, .03], 0, .5).p(cone, '#c9fbff', 0, .86, 0, [.055, .14, .03], 0, .5).p(cubo, '#ffffff', 0, .46, 0, [.02, .6, .045]).p(cubo, '#6a4bb0', 0, .1, 0, [.25, .05, .07]).p(cil, '#2c3038', 0, 0, 0, [.026, .18, .026]).p(esfP, '#7de0ee', 0, -.11, 0, .04);
  if (n === 7) { j.p(cil, '#6b5140', 0, .25, 0, [.026, .95, .026]).p(cone, '#7de0ee', 0, .86, 0, [.075, .24, .075]).p(cone, '#c9fbff', 0, .7, 0, [.075, .1, .075], Math.PI); for (const a of [0, 2.09, 4.19]) j.p(cone, '#b79bea', Math.cos(a) * .08, .7, Math.sin(a) * .08, [.025, .16, .025], 0, 0, -Math.cos(a) * .4); }
  if (n === 8) j.p(cil, '#40353a', 0, .3, 0, [.11, .58, .11]).p(cil, '#ef7f2a', 0, .57, 0, [.125, .06, .125]).p(cil, '#ffc24a', 0, .605, 0, [.08, .02, .08]).p(cil, '#ef7f2a', 0, .12, 0, [.125, .06, .125]).p(cubo, '#2c3038', 0, .06, .13, [.05, .1, .16]).p(esfP, '#ff8428', 0, .32, -.11, .05);
  if (n === 9) j.p(cubo, '#f4f1ec', 0, .16, 0, [.075, .3, .1]).p(cil, '#38d6ff', 0, .34, .02, [.028, .1, .028]).p(cubo, '#2b5fb8', 0, .16, -.052, [.05, .2, .012]).p(cubo, '#2c3038', 0, .03, .08, [.055, .09, .14]);
  if (n === 10) j.p(cubo, '#e6e9ee', 0, .28, 0, [.08, .62, .1]).p(cil, '#8a4bb8', 0, .68, .02, [.03, .24, .03]).p(cil, '#ff5ad0', 0, .81, .02, [.022, .04, .022]).p(cubo, '#2c3038', 0, .3, -.09, [.035, .2, .05]).p(cil, '#38d6ff', 0, .3, -.13, [.024, .16, .024]).p(cubo, '#2c3038', 0, .05, .1, [.055, .1, .16]).p(cubo, '#8a4bb8', 0, -.12, .03, [.07, .2, .13]);
  if (n) g.add(j.fim()); return g;
}
// Animação comum a todos: andar, golpear, voar, montar.
export function anima(g, vel, dt, incl, voa, armaN = 0, mont = 0, carona = false) {
  const u = g.userData, anda = mont ? 0 : Math.min(1, vel / 4); u.fase += dt * (3.6 + vel * 1.5) * (vel > .3 ? 1 : 0); u.f = (u.f ?? 0) + (anda - (u.f ?? 0)) * Math.min(1, dt * 10); u.t = (u.t || 0) + dt;
  if (u.arma !== armaN) { if (u.mArma) solta(u.mArma); u.mArma = null; if (armaN) { u.mArma = arma(armaN); u.mArma.position.set(0, -.42, -.02); u.mArma.rotation.x = -1.571; u.bD.add(u.mArma); } u.arma = armaN; }
  const mod = carona ? 0 : mont; if (u.mont !== mod) { if (u.mMont) solta(u.mMont); u.mMont = null; if (mod) g.add(u.mMont = montaria(mod)); u.mont = mod; }
  const s = Math.sin(u.fase) * .8 * u.f, resp = Math.sin(u.t * 2.2) * .008; u.golpe = Math.max(0, u.golpe - dt * 4); const gol = Math.sin(u.golpe * Math.PI), sobe = mont ? MONTARIAS[mont].sobe : 0, bob = Math.abs(Math.cos(u.fase)) * .035 * u.f;
  u.tr.position.y = sobe + bob; u.tr.scale.y = 1 + resp; u.tr.rotation.x = .1 * u.f; u.cab.position.y = 1.13 + sobe + bob + resp; u.cab.rotation.x = incl * .7; u.tr.rotation.y = s * .12 + gol * .25;
  for (const [p, y] of [[u.bE, 1], [u.bD, 1], [u.pE, .56], [u.pD, .56]]) p.position.y = y + sobe + bob * (y === 1);
  if (mont) { u.pE.rotation.set(1.15, 0, mont > 1 ? -.45 : 0); u.pD.rotation.set(1.15, 0, mont > 1 ? .45 : 0); u.bE.rotation.set(.95, 0, .1); u.bD.rotation.set((armaN ? .6 : .95) + gol * 1.2, 0, -.1); }
  else { u.pE.rotation.set(voa ? -.35 : s, 0, 0); u.pD.rotation.set(voa ? -.15 : -s, 0, 0); u.bE.rotation.set(-s * .8, 0, voa ? -.75 : -.1); u.bD.rotation.set((armaN ? .55 : 0) + s * (armaN ? .25 : .8) + gol * 1.7, 0, voa ? .75 : .1); }
  if (u.mMont) animaMont(u.mMont, vel, dt);
}

export function montaria(n) {
  const g = new T.Group(), b = new Junta(), pernas = []; const corpo = new T.Group(); g.add(corpo);
  const perna = (x, y, z, faz) => { const p = new T.Group(), j = new Junta(); faz(j); p.position.set(x, y, z); p.add(j.fim()); corpo.add(p); pernas.push(p); };
  if (n === 1) {
    b.p(cubo, '#f4f1ec', 0, .5, 0, [1.0, .2, 1.8]).p(cubo, '#f08a2c', 0, .63, -.68, [.92, .16, .42], .18).p(cubo, '#2c3038', 0, .68, .2, [.5, .12, .46]).p(cubo, '#2c3038', 0, .95, .44, [.5, .5, .1], .15).p(cubo, '#c9ced6', 0, .78, .74, [.86, .1, .34]).p(cil, '#2c3038', 0, .9, -.32, [.025, .4, .025], -.6).p(anel, '#2c3038', 0, 1.02, -.24, [.15, .15, .1], .95);
    for (const x of [-.44, .44]) b.p(cil, '#c9ced6', x, 1.05, .46, [.025, .85, .025]).p(esfP, '#fff3c4', x * .75, .62, -.92, [.08, .08, .04]); b.p(cil, '#c9ced6', 0, 1.47, .46, [.025, .9, .025], 0, 0, 1.571).p(cil, '#c9ced6', .36, 1.1, .8, [.01, .8, .01]).p(esfP, '#d8403a', .36, 1.52, .8, .04);
    for (const x of [-.56, .56]) for (const z of [-.6, .6]) perna(x, .32, z, (j) => { j.p(cil, '#3a3f47', 0, 0, 0, [.32, .24, .32], 0, 0, 1.571).p(cil, '#f08a2c', 0, 0, 0, [.15, .26, .15], 0, 0, 1.571); for (let i = 0; i < 8; i++) j.p(cubo, '#23272d', 0, Math.sin(i * .785) * .31, Math.cos(i * .785) * .31, [.25, .06, .1], -i * .785); });
  } else if (n === 2) {
    b.p(cap(.2, 1.1), '#d8403a', 0, .55, 0, [1, 1, .85], 1.571).p(cone, '#d8403a', 0, .56, -.95, [.17, .5, .15], -1.571).p(cubo, '#2c3038', 0, .76, .18, [.26, .09, .62]).p(cil, '#c9ced6', 0, .92, -.42, [.02, .56, .02], 0, 0, 1.571).p(cubo, '#38b0c9', 0, .92, -.52, [.3, .22, .02], .7).p(cubo, '#f4f1ec', 0, .55, 0, [.42, .05, .9]);
    for (const z of [-.62, .72]) b.p(anel, '#c9ced6', 0, .28, z, [.24, .24, .32], 1.571).p(cil, '#38d6ff', 0, .26, z, [.18, .04, .18]); for (const x of [-.17, .17]) b.p(cil, '#5a6068', x, .56, .86, [.07, .3, .07], 1.571).p(cil, '#ff9a3c', x, .56, 1.02, [.05, .02, .05], 1.571);
  } else if (n === 3) {
    const c = '#9a6a3f'; b.p(esf, c, 0, .52, .1, [.34, .32, .62]).p(esf, c, 0, .72, -.6, [.2, .21, .28]).p(cubo, '#7d5230', 0, .67, -.84, [.26, .24, .14]).p(esfP, '#3a2418', 0, .73, -.92, [.09, .05, .03]); for (const x of [-1, 1]) b.p(esfP, '#7d5230', x * .15, .92, -.5, [.05, .06, .04]).p(esfP, '#1b1410', x * .185, .78, -.72, [.02, .035, .035]); b.p(cubo, '#d8403a', 0, .82, .12, [.44, .06, .5]).p(esf, '#ff9d2e', 0, .99, -.56, .085).p(cubo, '#2e8b6d', .02, 1.08, -.56, [.05, .015, .03]);
    for (const x of [-.2, .2]) for (const z of [-.3, .46]) perna(x, .3, z, (j) => j.p(cap(.08, .16), '#7d5230', 0, -.13, 0));
  } else if (n === 4) {
    const c = '#e2a33c', e = '#3a2413'; b.p(esf, c, 0, .62, .08, [.25, .25, .66]).p(esf, '#f3dcae', 0, .53, .05, [.2, .19, .55]).p(esf, c, 0, .86, -.68, [.19, .18, .2]).p(esf, '#f3dcae', 0, .8, -.83, [.11, .09, .1]).p(esfP, e, 0, .85, -.93, [.04, .028, .02]).p(cubo, '#2e8b6d', 0, .86, .08, [.36, .05, .44]); for (const x of [-1, 1]) b.p(esfP, c, x * .13, 1.02, -.62, [.055, .06, .035]).p(esfP, '#f2e24a', x * .085, .91, -.85, [.035, .035, .02]).p(esfP, '#120d0a', x * .085, .91, -.87, [.012, .03, .01]);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, z = -.42 + i * .038, q = Math.sqrt(Math.max(.05, 1 - (z / .68) ** 2)), s = Math.sin(a) * .5 + .35; b.p(esfP, e, Math.cos(a) * .25 * q * Math.sqrt(1 - Math.min(.9, s * s)), .62 + s * .25 * q, .08 + z, [.035, .035, .045]); }
    for (const x of [-.15, .15]) for (const z of [-.38, .5]) perna(x, .5, z, (j) => j.p(cap(.07, .34), c, 0, -.2, 0).p(esfP, c, 0, -.44, -.04, [.08, .055, .11]).p(esfP, e, .05, -.15, -.03, .03)); perna(0, .72, .7, (j) => { for (let i = 0; i < 7; i++) j.p(esfP, i > 4 || i & 1 ? e : c, 0, i * .035, i * .1, .048); }); g.userData.rabo = pernas.pop();
  } else {
    const c = '#8c7f72'; b.p(esf, c, 0, .98, .12, [.3, .3, .48]).p(esf, '#a89b8c', 0, 1.02, .4, [.27, .26, .34], -.3).p(cap(.055, .62), '#b9ad9f', 0, 1.42, -.42, 1, -.25).p(esf, '#b9ad9f', 0, 1.84, -.54, [.09, .1, .12]).p(cone, '#6b5c45', 0, 1.82, -.7, [.045, .18, .03], -1.571).p(cubo, '#6a4bb0', 0, 1.25, .08, [.36, .05, .4]); for (const x of [-1, 1]) { b.p(esfP, '#f08a2c', x * .075, 1.87, -.58, .03).p(esfP, '#120d0a', x * .09, 1.87, -.59, .018).p(esf, '#75695d', x * .27, 1.0, .2, [.08, .2, .36], .2); perna(x * .13, .85, .1, (j) => j.p(cap(.05, .28), c, 0, -.15, .03).p(cil, '#6b5c45', 0, -.55, 0, [.028, .5, .028]).p(cubo, '#6b5c45', 0, -.82, -.07, [.12, .05, .24])); }
  }
  corpo.add(b.fim()); Object.assign(g.userData, { n, corpo, pernas, f: 0, t: 0 }); return g;
}
export function animaMont(g, vel, dt) {
  const u = g.userData; u.f += dt * vel * (u.n === 1 ? 3 : u.n === 5 ? 1.5 : 1.9); u.t += dt; const a = Math.min(1, vel / 4);
  if (u.n === 1) { for (const p of u.pernas) p.rotation.x = -u.f; u.corpo.position.y = Math.sin(u.t * 22) * .006 * a; }
  else if (u.n === 2) { u.corpo.position.y = Math.sin(u.t * 3) * .05; u.corpo.rotation.x = .08 * a; }
  else { u.pernas.forEach((p, i) => { p.rotation.x = Math.sin(u.f + [0, Math.PI, Math.PI, 0][i]) * .75 * a; }); u.corpo.position.y = Math.abs(Math.sin(u.f)) * .05 * a; if (u.rabo) u.rabo.rotation.y = Math.sin(u.t * 2.4) * .35; }
}

export function monstro(tipo) {
  const g = new T.Group(), b = new Junta(), luz = new Junta(true), corpo = new T.Group(), pernas = []; g.add(corpo); const L_ = '#e6ebf5', A = '#2b52a8', E_ = '#1c2130', F = '#ff8a2a';
  if (tipo === 'caqueiro') { // tigela virada que anda sobre cacos
    b.p(torno([[0, .42], [.2, .4], [.4, .26], [.5, .02], [.45, .03], [.34, .22], [0, .32]], 12), L_, 0, .5, 0).p(cil, A, 0, .92, 0, [.2, .07, .2]).p(anel, A, 0, .62, 0, [.47, .47, .16], 1.571).p(esf, E_, 0, .55, 0, [.36, .22, .36]); for (let i = 0; i < 7; i++) { const a = i * .9; b.p(cone, i & 1 ? A : L_, Math.cos(a) * .47, .5, Math.sin(a) * .47, [.09, .24, .03], Math.PI, -a, 0); } for (const x of [-.13, .13]) luz.p(esfP, F, x, .53, -.34, [.075, .055, .05]);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = new T.Group(), j = new Junta(); j.p(cone, L_, x * .16, -.02, z * .16, [.08, .42, .04], 0, 0, -x * 1.0).p(cone, A, x * .3, -.26, z * .24, [.075, .5, .045], Math.PI, 0, 0); p.position.set(x * .24, .5, z * .24); p.add(j.fim()); corpo.add(p); pernas.push(p); }
  } else if (tipo === 'pires') { b.p(torno([[0, 0], [.2, 0], [.55, .1], [.57, .13], [.2, .05], [0, .05]], 20), L_).p(anel, A, 0, .1, 0, [.5, .5, .1], 1.571).p(torno([[.12, .05], [.24, .2], [.27, .4], [.23, .4], [.1, .1]], 16), L_).p(anel, L_, .32, .24, 0, [.1, .1, .16]).p(cil, A, 0, .32, 0, [.268, .05, .268]); for (let i = 0; i < 6; i++) b.p(cone, L_, Math.cos(i * 1.05) * .6, .12, Math.sin(i * 1.05) * .6, [.05, .22, .025], 0, 0, 0); luz.p(esf, F, 0, .36, 0, [.2, .09, .2]).p(cone, F, 0, -.1, 0, [.12, .22, .12], Math.PI); }
  else if (tipo === 'chefe2') { // Rainha Prisma: cristal vivo que flutua
    const c = '#7de0ee', k = '#c9fbff', r = '#b79bea'; b.p(cone, c, 0, 1.0, 0, [.62, 1.7, .62], Math.PI).p(cone, k, 0, 2.35, 0, [.62, 1.0, .62]).p(cone, r, 0, 2.0, 0, [.72, .5, .72]).p(cil, r, 0, 1.82, 0, [.72, .14, .72]); b.p(cone, k, 0, 3.0, 0, [.34, .5, .34], Math.PI).p(cone, c, 0, 3.5, 0, [.34, .5, .34]); for (let i = 0; i < 7; i++) { const a = i * .898; b.p(cone, i & 1 ? r : k, Math.cos(a) * .42, 3.75, Math.sin(a) * .42, [.09, .7 + (i % 3) * .2, .09], Math.sin(a) * .45, 0, -Math.cos(a) * .45); } for (let i = 0; i < 9; i++) { const a = i * .698; b.p(cone, i & 1 ? c : r, Math.cos(a) * 1.05, .5 + (i % 3) * .3, Math.sin(a) * 1.05, [.12, .5, .12], Math.PI); }
    for (const x of [-.13, .13]) luz.p(esfP, '#ff5ad0', x, 3.28, -.24, [.07, .045, .05], 0, 0, x * -1.6); luz.p(esf, '#ffffff', 0, 2.0, -.42, .16);
    for (const s of [-1, 1]) { const p = new T.Group(), j = new Junta(); j.p(cone, c, s * .25, -.3, 0, [.15, .9, .15], Math.PI, 0, s * .3).p(cone, k, s * .42, -1.0, -.1, [.11, .8, .11], Math.PI); p.position.set(s * .75, 2.4, 0); p.add(j.fim()); corpo.add(p); pernas.push(p); }
  } else if (tipo === 'chefe3') { // Mestre Fornalho: uma forja que anda
    const f = '#40353a', c = '#5a4a50', l = '#ef7f2a'; b.p(torno([[.75, 0], [1.05, .3], [1.15, 1.2], [.95, 2.1], [.6, 2.5], [0, 2.55]], 16), f, 0, .55, 0).p(anel, c, 0, 1.2, 0, [1.12, 1.12, .5], 1.571).p(anel, c, 0, 2.4, 0, [1.02, 1.02, .5], 1.571).p(cil, c, .42, 3.4, .2, [.2, .9, .2]).p(cil, l, .42, 3.88, .2, [.25, .12, .25]).p(cil, c, -.4, 3.2, .25, [.15, .6, .15]).p(cil, l, -.4, 3.52, .25, [.19, .1, .19]); for (const x of [-.55, .55]) b.p(cil, c, x, .3, 0, [.3, .62, .3]).p(cubo, f, x, .08, -.12, [.62, .18, .85]); for (let i = 0; i < 8; i++) b.p(esfP, l, Math.cos(i * .785) * 1.14, 1.75, Math.sin(i * .785) * 1.14, .08);
    luz.p(cubo, '#ff8428', 0, 1.35, -1.08, [.95, .5, .12]).p(cubo, '#ffe08a', 0, 1.27, -1.12, [.7, .25, .1]); for (const x of [-.3, .3]) luz.p(esfP, '#ffc24a', x, 2.25, -.9, [.16, .1, .1], 0, 0, x * 1.2); for (let i = -2; i <= 2; i++) b.p(cubo, f, i * .19, 1.35, -1.17, [.06, .52, .05]);
    for (const s of [-1, 1]) { const p = new T.Group(), j = new Junta(); j.p(cap(.17, .8), c, s * .25, -.45, -.1, 1, .2, 0, s * .3); if (s > 0) j.p(cil, '#8a5a34', s * .42, -1.0, -.6, [.07, 1.5, .07], 1.571).p(cil, '#8d8a86', s * .42, -1.0, -1.35, [.34, .8, .34], 0, 0, 1.571); else j.p(esf, f, s * .42, -1.1, -.15, .28); p.position.set(s * 1.1, 2.3, 0); p.add(j.fim()); corpo.add(p); pernas.push(p); }
  } else { // Dona Louça: um bule gigante de saia rodada
    b.p(torno([[1.35, 0], [1.3, .12], [1.0, .9], [.55, 1.7], [.5, 1.9]], 22), L_).p(torno([[.5, 1.85], [.95, 2.2], [1.05, 2.7], [.8, 3.2], [.4, 3.4], [0, 3.42]], 22), L_).p(cil, A, 0, 3.42, 0, [.42, .1, .42]).p(esf, A, 0, 3.72, 0, [.24, .26, .24]).p(anel, L_, 0, 2.6, 1.05, [.5, .55, .55], 0, 1.571); for (const [y, r] of [[.2, 1.28], [.95, .98], [1.78, .54], [2.95, .98]]) b.p(anel, A, 0, y, 0, [r, r, .3], 1.571); for (let i = 0; i < 14; i++) b.p(cone, i & 1 ? A : L_, Math.cos(i * .449) * 1.32, .12, Math.sin(i * .449) * 1.32, [.2, .5, .06], Math.PI, -i * .449, 0); for (let i = 0; i < 6; i++) b.p(esfP, A, Math.cos(i * 1.047 + .5) * .8, 1.35, Math.sin(i * 1.047 + .5) * .8, [.13, .13, .13]); b.p(cubo, E_, .3, 2.75, -.9, [.05, .7, .1], .2, .3, .5).p(cubo, E_, .42, 2.5, -.88, [.04, .4, .1], 0, .3, -.6);
    for (const x of [-.36, .36]) luz.p(esf, F, x, 2.72, -.92, [.19, .1, .1], 0, 0, x * -.9); luz.p(cubo, F, 0, 2.36, -.93, [.5, .05, .08]);
    for (const s of [-1, 1]) { const p = new T.Group(), j = new Junta(); j.p(cap(.13, .8), L_, s * .32, -.35, -.1, 1, .3, 0, s * .5).p(cone, A, s * .6, -.95, -.3, [.22, .7, .1], Math.PI + .3, 0, 0).p(cone, L_, s * .42, -.9, -.36, [.13, .5, .07], Math.PI + .3, 0, 0); p.position.set(s * .95, 2.5, 0); p.add(j.fim()); corpo.add(p); pernas.push(p); } }
  corpo.add(b.fim(), luz.fim()); Object.assign(g.userData, { tipo, corpo, pernas, t: Math.random() * 9 }); return g;
}
export function animaMonstro(g, vel, dt, e) {
  const u = g.userData; u.t += dt * (1 + vel); u.bate = e === 3 ? 1 : Math.max(0, (u.bate || 0) - dt * 3); u.dor = e === 2 ? 1 : Math.max(0, (u.dor || 0) - dt * 5); const k = 1 + u.dor * .12; g.scale.set(k, 1 / k, k);
  if (u.tipo === 'caqueiro') { u.pernas.forEach((p, i) => { p.rotation.x = Math.sin(u.t * 4 + [0, 3.14, 3.14, 0][i]) * .5 * Math.min(1, vel); }); u.corpo.position.y = Math.abs(Math.sin(u.t * 4)) * .06; u.corpo.rotation.x = -u.bate * .5; }
  else if (u.tipo === 'pires') u.corpo.rotation.z = Math.sin(u.t * 2) * .15;
  else { u.corpo.position.y = (u.tipo === 'chefe3' ? 0 : u.tipo === 'chefe2' ? .45 : .15) + Math.sin(u.t * 1.6) * (u.tipo === 'chefe3' ? .03 : .1); if (u.tipo === 'chefe2') u.corpo.rotation.y = Math.sin(u.t * .7) * .25; u.corpo.rotation.z = Math.sin(u.t * 1.1) * .04; u.pernas.forEach((p, i) => { p.rotation.x = Math.sin(u.t * 1.5 + i * 3) * .2 + u.bate * 1.6; }); }
}
