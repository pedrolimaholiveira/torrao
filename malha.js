// Transforma um pedaço do mundo em triângulos. Roda em segundo plano (trabalho.js) e, para mudanças feitas agora, na hora.
import { L, ALT, BLOCOS, id as ID, opaco } from './mundo.js';
export const camadas = [...new Set(BLOCOS.flatMap((b) => b.faces || []))];
const faceTex = BLOCOS.map((b) => { if (!b.faces) return [0, 0, 0]; const [t, l = t, f = t] = b.faces; return [t, l, f].map((n) => camadas.indexOf(n)); });
const W = 18, SY = W * W, PT = 26;
const FACES = [
  { n: [0, 1, 0], u: [0, 0, 1], v: [1, 0, 0], t: 0 }, { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], t: 2 },
  { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0], t: 1 }, { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0], t: 1 },
  { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], t: 1 }, { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0], t: 1 },
];
const passoDe = (a) => a[0] + a[2] * W + a[1] * SY;
FACES.forEach((f, k) => {
  f.o = passoDe(f.n); f.k = k;
  f.c = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => {
    const p = [0, 1, 2].map((q) => .5 + f.n[q] * .5 + f.u[q] * (a - .5) + f.v[q] * (b - .5)), e1 = f.u.map((q) => q * (a * 2 - 1)), e2 = f.v.map((q) => q * (b * 2 - 1));
    return { p, a, b, s1: f.o + passoDe(e1), s2: f.o + passoDe(e2), s3: f.o + passoDe(e1) + passoDe(e2), d: [f.n, f.n.map((q, i) => q + e1[i]), f.n.map((q, i) => q + e2[i]), f.n.map((q, i) => q + e1[i] + e2[i])] };
  });
});
const AO = [.52, .7, .86, 1], OITO = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

// Peças menores que um bloco (porta, baú, luminária). "poe" recebe cada canto pronto.
function caixas(b, poe, fim) {
  for (const [x0, y0, z0, x1, y1, z1, t] of BLOCOS[b].caixas) { const o = [x0, y0, z0], m = [x1 - x0, y1 - y0, z1 - z0], tam = (e) => Math.abs(e[0]) * m[0] + Math.abs(e[1]) * m[1] + Math.abs(e[2]) * m[2]; for (const f of FACES) { const w = Math.min(1, tam(f.u)), h = Math.min(1, tam(f.v)); for (const c of f.c) poe(o[0] + c.p[0] * m[0], o[1] + c.p[1] * m[1], o[2] + c.p[2] * m[2], c.a * w, c.b * h, faceTex[b][t], f.k); fim(); } }
}
export function prepara(viz) { // viz: os 9 pedaços em volta, por linhas
  const pad = new Uint8Array(SY * (ALT + 2)), topos = new Uint8Array(PT * PT), lamp = [];
  pad.fill(ID['Rocha-mãe'], 0, SY);
  for (let z = -1; z <= L; z++) for (let x = -1; x <= L; x++) { const q = viz[((z >> 4) + 1) * 3 + (x >> 4) + 1].d, o = (z & 15) * 16 + (x & 15), a = (z + 1) * W + x + 1; for (let y = 0; y < ALT; y++) pad[a + (y + 1) * SY] = q[y * 256 + o]; }
  for (let z = -5; z < 21; z++) for (let x = -5; x < 21; x++) topos[(z + 5) * PT + x + 5] = viz[((z >> 4) + 1) * 3 + (x >> 4) + 1].topo[(z & 15) * 16 + (x & 15)];
  viz.forEach((q, n) => { const ox = (n % 3 - 1) * 16, oz = (Math.floor(n / 3) - 1) * 16; for (let i = 0; i < q.lamp.length; i += 3) { const x = q.lamp[i] + ox + .5, z = q.lamp[i + 2] + oz + .5; if (x > -9 && x < 25 && z > -9 && z < 25) lamp.push(x, q.lamp[i + 1] + .5, z); } });
  return { pad, topos, lamp };
}
class Balde {
  constructor(n = 2048) { this.n = 0; this.m = 0; this.cap = n; this.p = new Float32Array(n * 3); this.d = new Uint8Array(n * 4); this.l = new Uint8Array(n * 4); this.i = new Uint32Array(n * 1.5); }
  cabe() { if (this.n + 4 <= this.cap) return; this.cap *= 2; for (const [k, t] of [['p', 3], ['d', 4], ['l', 4], ['i', 1.5]]) { const a = new this[k].constructor(this.cap * t); a.set(this[k]); this[k] = a; } }
  v(x, y, z, a, b, t, w, s, l, f) { const n = this.n++; this.p.set([x, y, z], n * 3); const q = n * 4; this.d[q] = a * 32; this.d[q + 1] = b * 32; this.d[q + 2] = t; this.d[q + 3] = w; this.l[q] = s; this.l[q + 1] = l; this.l[q + 2] = f; }
  quad(vira) { const n = this.n - 4; this.i.set(vira ? [n + 1, n + 2, n + 3, n + 1, n + 3, n] : [n, n + 1, n + 2, n, n + 2, n + 3], this.m); this.m += 6; }
  fim() { return this.n ? { p: this.p.slice(0, this.n * 3), d: this.d.slice(0, this.n * 4), l: this.l.slice(0, this.n * 4), i: this.n > 65535 ? this.i.slice(0, this.m) : Uint16Array.from(this.i.subarray(0, this.m)) } : null; }
}
export function malha({ pad, topos, lamp }) {
  const luzCeu = (x, y, z) => { const i = (z + 5) * PT + x + 5; if (y > topos[i]) return 1; let m = .2; for (const [a, b] of OITO) for (let d = 1; d <= 3; d++) if (y > topos[i + (b * PT + a) * d]) { m = Math.max(m, 1 - .2 * d); break; } return m; };
  const claro = (x, y, z) => { let m = 0; for (let i = 0; i < lamp.length; i += 3) { const dx = lamp[i] - x, dy = lamp[i + 1] - y, dz = lamp[i + 2] - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 < 81) m = Math.max(m, (1 - Math.sqrt(d2) / 9) ** 1.2); } return m; };
  const S = new Balde(4096), A = new Balde(256), ao = [0, 0, 0, 0];
  for (let y = 0; y < ALT; y++) for (let z = 0; z < L; z++) for (let x = 0; x < L; x++) {
    const o = (y + 1) * SY + (z + 1) * W + x + 1, b = pad[o]; if (!b) continue;
    const tipo = BLOCOS[b].tipo, tex = faceTex[b];
    if (tipo === 'planta') {
      const s = luzCeu(x, y, z) * 245, l = claro(x + .5, y + .5, z + .5) * 255, h = .72 + ((x * 7 + z * 13 + y) % 5) * .05;
      for (const [x0, z0, x1, z1] of [[.12, .12, .88, .88], [.88, .88, .12, .12], [.12, .88, .88, .12], [.88, .12, .12, .88]]) { S.cabe(); S.v(x + x0, y, z + z0, 0, 0, tex[0], 2, s, l, 0); S.v(x + x1, y, z + z1, 1, 0, tex[0], 2, s, l, 0); S.v(x + x1, y + h, z + z1, 1, 1, tex[0], 2, s, l, 0); S.v(x + x0, y + h, z + z0, 0, 1, tex[0], 2, s, l, 0); S.quad(); }
      continue;
    }
    if (tipo === 'caixa') { const s = luzCeu(x, y, z) * 250, l = BLOCOS[b].luz ? 255 : claro(x + .5, y + .5, z + .5) * 255; S.cabe(); caixas(b, (X, Y, Z, u, v, t, k) => S.v(x + X, y + Y, z + Z, u, v, t, 0, s, l, k), () => { S.quad(); S.cabe(); }); continue; }
    const agua = tipo === 'agua', q = agua ? A : S, brilha = BLOCOS[b].luz;
    for (const f of FACES) {
      const v = pad[o + f.o]; if (opaco[v] || v === b || (agua && y === 0)) continue;
      q.cabe(); const base = luzCeu(x + f.n[0], y + f.n[1], z + f.n[2]);
      for (let c4 = 0; c4 < 4; c4++) {
        const c = f.c[c4], a = opaco[pad[o + c.s1]], e = opaco[pad[o + c.s2]], g = opaco[pad[o + c.s3]], k = agua ? 3 : a && e ? 0 : 3 - a - e - g; ao[c4] = k;
        const raso = agua && c.p[1] === 1 && pad[o + SY] !== b ? .14 : 0, X = x + c.p[0], Y = y + c.p[1] - raso, Z = z + c.p[2];
        let s = base, n = 1; if (!a) { s += luzCeu(x + c.d[1][0], y + c.d[1][1], z + c.d[1][2]); n++; } if (!e) { s += luzCeu(x + c.d[2][0], y + c.d[2][1], z + c.d[2][2]); n++; } if (!g && !(a && e)) { s += luzCeu(x + c.d[3][0], y + c.d[3][1], z + c.d[3][2]); n++; }
        q.v(X, Y, Z, c.a, c.b, tex[f.t], raso ? 1 : tipo === 'portal' ? 3 : 0, s / n * AO[k] * 255, brilha ? 255 : lamp.length ? claro(X, Y, Z) * AO[k] * 255 : 0, f.k);
      }
      q.quad(ao[0] + ao[2] < ao[1] + ao[3]);
    }
  }
  return { malha: S.fim(), agua: A.fim() };
}
export function cubo(b) { // bloco solto, para a mão e os ícones
  const q = new Balde(64), t = faceTex[b];
  if (BLOCOS[b].tipo === 'planta') for (const s of [1, -1]) { for (const [a, e] of [[0, 0], [1, 0], [1, 1], [0, 1]]) q.v((a - .5) * s, e - .5, 0, a, e, t[0], 0, 240, 0, 0); q.quad(); }
  else if (BLOCOS[b].caixas) for (const p of BLOCOS[b].porta ? [0, 1] : [0]) caixas(b + p, (X, Y, Z, u, v, t, k) => q.v(BLOCOS[b].porta ? (X - .5) * .55 : X - .5, BLOCOS[b].porta ? (Y + p - 1) * .55 : Y - .5, BLOCOS[b].porta ? (Z - .5) * .55 : Z - .5, u, v, t, 0, 255, BLOCOS[b].luz ? 255 : 0, k), () => { q.quad(); q.cabe(); });
  else for (const f of FACES) { for (const c of f.c) q.v(c.p[0] - .5, c.p[1] - .5, c.p[2] - .5, c.a, c.b, t[f.t], 0, 255, BLOCOS[b].luz ? 255 : 0, f.k); q.quad(); }
  return q.fim();
}
