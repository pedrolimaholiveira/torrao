// Regras do mundo: lista de blocos e geração do terreno a partir de uma semente.
// A mesma semente sempre gera o mesmo mundo, então só as mudanças dos jogadores são salvas.
export const L = 16;          // lado de cada pedaço
export const ALT = 64;        // altura do mundo
export const MAR = 20;        // nível do mar
export const LIMITE = 2000;   // o mundo vai de -2000 a 2000

// tipo: 'cubo' (opaco), 'vidro', 'agua', 'planta'. A ordem define o número salvo: só acrescente no fim.
const B = [
  { nome: 'Ar', tipo: 'ar' },
  { nome: 'Capim', tipo: 'cubo', faces: ['capim', 'capimLado', 'terra'] },
  { nome: 'Terra vermelha', tipo: 'cubo', faces: ['terra'] },
  { nome: 'Pedra', tipo: 'cubo', faces: ['pedra'] },
  { nome: 'Areia', tipo: 'cubo', faces: ['areia'] },
  { nome: 'Água', tipo: 'agua', faces: ['agua'] },
  { nome: 'Tronco', tipo: 'cubo', faces: ['miolo', 'casca', 'miolo'] },
  { nome: 'Folhas', tipo: 'cubo', faces: ['folha'] },
  { nome: 'Ipê-amarelo', tipo: 'cubo', faces: ['ipeAmarelo'] },
  { nome: 'Ipê-rosa', tipo: 'cubo', faces: ['ipeRosa'] },
  { nome: 'Tábua', tipo: 'cubo', faces: ['tabua'] },
  { nome: 'Tijolo', tipo: 'cubo', faces: ['tijolo'] },
  { nome: 'Vidro', tipo: 'vidro', faces: ['vidro'] },
  { nome: 'Telha', tipo: 'cubo', faces: ['telha'] },
  { nome: 'Mandacaru', tipo: 'cubo', faces: ['mandacaruTopo', 'mandacaru', 'mandacaruTopo'] },
  { nome: 'Lampião', tipo: 'cubo', faces: ['lampiao'], luz: true },
  { nome: 'Cal branca', tipo: 'cubo', faces: ['cal'] },
  { nome: 'Azul colonial', tipo: 'cubo', faces: ['calAzul'] },
  { nome: 'Amarelo ocre', tipo: 'cubo', faces: ['calAmarela'] },
  { nome: 'Rosa antigo', tipo: 'cubo', faces: ['calRosa'] },
  { nome: 'Verde janela', tipo: 'cubo', faces: ['calVerde'] },
  { nome: 'Calçada portuguesa', tipo: 'cubo', faces: ['calcada', 'pedraClara', 'pedraClara'] },
  { nome: 'Barro rachado', tipo: 'cubo', faces: ['barro', 'terra', 'terra'] },
  { nome: 'Palha', tipo: 'cubo', faces: ['palha'] },
  { nome: 'Mato', tipo: 'planta', faces: ['mato'] },
  { nome: 'Flor', tipo: 'planta', faces: ['flor'] },
  { nome: 'Rocha-mãe', tipo: 'cubo', faces: ['rochaMae'], fixo: true },
  { nome: 'Pinho', tipo: 'cubo', faces: ['araucaria'] },
  { nome: 'Pedra talhada', tipo: 'cubo', faces: ['talhada'] },
];
export const BLOCOS = B;
export const id = Object.fromEntries(B.map((b, i) => [b.nome, i]));
export const opaco = Uint8Array.from(B, (b) => (b.tipo === 'cubo' ? 1 : 0));
export const solido = Uint8Array.from(B, (b) => (b.tipo === 'cubo' || b.tipo === 'vidro' ? 1 : 0));
export const podeColocar = (n) => Number.isInteger(n) && n > 0 && n < B.length && !B[n].fixo;

const [CAPIM, TERRA, PEDRA, AREIA, AGUA, TRONCO, FOLHA, IPE_A, IPE_R, TABUA, TIJOLO, VIDRO, TELHA, CACTO, LAMPIAO, CAL, AZUL, OCRE, ROSA, VERDE] = Array.from({ length: 20 }, (_, i) => i + 1);
const BARRO = id['Barro rachado'], MATO = id.Mato, FLOR = id.Flor, MAE = id['Rocha-mãe'], PINHO = id.Pinho, TALHADA = id['Pedra talhada'];

export const indice = (x, y, z) => y * 256 + z * 16 + x;

export function criaGerador(semente) {
  const s0 = semente | 0;
  const h32 = (x, y, z) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 - 1274126177) ^ s0;
    h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 15), 2246822519);
    return (h ^ (h >>> 16)) >>> 0;
  };
  const sorte = (x, z, n) => h32(x, n + 7001, z) / 4294967296;
  const suave = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const mix = (a, b, t) => a + (b - a) * t;
  const passo = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  function r2(x, z, n) { // -1 a 1
    const xi = Math.floor(x), zi = Math.floor(z), u = suave(x - xi), v = suave(z - zi);
    return mix(mix(h32(xi, n, zi), h32(xi + 1, n, zi), u), mix(h32(xi, n, zi + 1), h32(xi + 1, n, zi + 1), u), v) / 2147483648 - 1;
  }
  function r3(x, y, z, n) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = suave(x - xi), v = suave(y - yi), w = suave(z - zi);
    const c = (a, b, d) => h32(xi + a, (yi + b) * 131 + n, zi + d);
    return mix(mix(mix(c(0, 0, 0), c(1, 0, 0), u), mix(c(0, 1, 0), c(1, 1, 0), u), v), mix(mix(c(0, 0, 1), c(1, 0, 1), u), mix(c(0, 1, 1), c(1, 1, 1), u), v), w) / 2147483648 - 1;
  }
  const fbm = (x, z, n, o) => { let a = 1, s = 0, t = 0; for (let i = 0; i < o; i++) { s += a * r2(x, z, n + i * 17); t += a; a *= .5; x = x * 2 + 31.7; z = z * 2 - 17.3; } return s / t; };

  function coluna(x, z) {
    const cont = fbm(x / 150, z / 150, 100, 4);
    const serra = passo(.05, .5, fbm(x / 190, z / 190, 300, 2));
    const crista = 1 - Math.abs(fbm(x / 70, z / 70, 500, 4)) * 1.8;
    const h = Math.round(Math.min(ALT - 14, Math.max(5, 25 + cont * 17 + serra * Math.max(0, crista) * 24)));
    const seco = fbm(x / 210, z / 210, 700, 2) > .16;
    let bioma = 'campo';
    if (h <= MAR + 1) bioma = 'praia'; else if (h > 40) bioma = 'serra'; else if (seco) bioma = 'sertao'; else if (fbm(x / 90, z / 90, 900, 2) > .12) bioma = 'mata';
    return { h, bioma };
  }

  // ---------- plantas grandes ----------
  function arvore(x, z, c) {
    const s = sorte(x, z, 1);
    const chance = { campo: .006, mata: .026, sertao: .008, serra: .012, praia: c.h === MAR + 1 ? .012 : 0 }[c.bioma];
    if (s > chance) return null;
    return { x, z, y: c.h, bioma: c.bioma, v: sorte(x, z, 2), t: sorte(x, z, 3) };
  }
  function planta(a, poe) {
    const { x, z, y, v, t } = a;
    const mole = (i, j, k, b) => poe(i, j, k, b, true); // não apaga o que já existe
    if (a.bioma === 'sertao') {
      const h = 3 + Math.floor(t * 3); for (let i = 1; i <= h; i++) poe(x, y + i, z, CACTO);
      const [dx, dz] = v < .5 ? [1, 0] : [0, 1];
      if (h > 3) { mole(x + dx, y + 2, z + dz, CACTO); mole(x + dx, y + 3, z + dz, CACTO); mole(x - dx, y + 3, z - dz, CACTO); mole(x - dx, y + 4, z - dz, CACTO); }
    } else if (a.bioma === 'serra') { // araucária: tronco alto e copa em prato
      const h = 8 + Math.floor(t * 3); for (let i = 1; i <= h; i++) poe(x, y + i, z, TRONCO);
      for (const [dy, r] of [[h - 2, 2], [h, 3], [h + 1, 1]]) for (let i = -r; i <= r; i++) for (let k = -r; k <= r; k++) if (i * i + k * k <= r * r + 1) mole(x + i, y + dy, z + k, PINHO);
    } else if (a.bioma === 'praia') { // coqueiro
      const h = 6 + Math.floor(t * 2); for (let i = 1; i <= h; i++) poe(x, y + i, z, TRONCO);
      mole(x, y + h + 1, z, FOLHA);
      for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { mole(x + i, y + h + 1, z + k, FOLHA); mole(x + 2 * i, y + h + 1, z + 2 * k, FOLHA); mole(x + 3 * i, y + h, z + 3 * k, FOLHA); }
    } else {
      const copa = v < (a.bioma === 'campo' ? .4 : .1) ? IPE_A : v < (a.bioma === 'campo' ? .65 : .18) ? IPE_R : FOLHA;
      const h = 4 + Math.floor(t * 3); for (let i = 1; i <= h; i++) poe(x, y + i, z, TRONCO);
      for (let j = -1; j <= 2; j++) { const r2_ = [5, 8.5, 6, 2][j + 1]; for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) if (i * i + k * k <= r2_) mole(x + i, y + h + j, z + k, copa); }
    }
  }

  // ---------- construções perdidas ----------
  const CEL = 72;
  function construcao(cx, cz) {
    if (sorte(cx, cz, 50) > .6) return null;
    const x = cx * CEL + 12 + Math.floor(sorte(cx, cz, 51) * (CEL - 24)), z = cz * CEL + 12 + Math.floor(sorte(cx, cz, 52) * (CEL - 24));
    const hs = [[0, 0], [-4, -4], [4, -4], [-4, 4], [4, 4]].map(([i, k]) => coluna(x + i, z + k).h), y = hs[0];
    if (Math.min(...hs) <= MAR + 1 || Math.max(...hs) - Math.min(...hs) > 5) return null;
    const t = sorte(cx, cz, 53);
    return { x, y, z, tipo: t < .45 ? 'casa' : t < .75 ? 'ruina' : 'farol', cor: [CAL, AZUL, OCRE, ROSA][Math.floor(sorte(cx, cz, 54) * 4)] };
  }
  function ergue(c, poe) {
    const { x, y, z } = c;
    const base = (r, b) => { for (let i = -r; i <= r; i++) for (let k = -r; k <= r; k++) { for (let j = 0; j < 6; j++) poe(x + i, y - j, z + k, j ? TERRA : b); for (let j = 1; j <= 7; j++) poe(x + i, y + j, z + k, 0); } };
    if (c.tipo === 'casa') {
      base(4, CAPIM);
      for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) {
        poe(x + i, y, z + k, TABUA);
        const borda = Math.abs(i) === 3 || Math.abs(k) === 3;
        if (borda) for (let j = 1; j <= 3; j++) poe(x + i, y + j, z + k, j === 1 && c.cor !== CAL ? CAL : c.cor);
      }
      for (let j = 1; j <= 2; j++) poe(x, y + j, z + 3, 0);
      for (const [i, k] of [[-3, 0], [3, 0], [0, -3]]) { poe(x + i, y + 2, z + k, VIDRO); const [a, b] = i ? [0, 1] : [1, 0]; poe(x + i + a, y + 2, z + k + b, VERDE); poe(x + i - a, y + 2, z + k - b, VERDE); }
      for (let j = 0; j <= 4; j++) for (let k = -4; k <= 4; k++) for (const i of [-(4 - j), 4 - j]) { poe(x + i, y + 4 + (j > 0 ? j - 1 : 0), z + k, TELHA); }
      for (let j = 0; j < 3; j++) for (let i = -(2 - j); i <= 2 - j; i++) for (const k of [-3, 3]) poe(x + i, y + 4 + j, z + k, c.cor);
      poe(x + 2, y + 1, z - 2, TABUA); poe(x + 2, y + 2, z - 2, LAMPIAO); poe(x - 2, y + 1, z - 2, id.Palha);
    } else if (c.tipo === 'ruina') {
      base(4, CAPIM);
      for (let i = -4; i <= 4; i++) for (let k = -4; k <= 4; k++) {
        if (sorte(x + i, z + k, 60) < .55) poe(x + i, y, z + k, TALHADA);
        if (Math.abs(i) === 4 || Math.abs(k) === 4) { const h = Math.floor(sorte(x + i, z + k, 61) * 5); for (let j = 1; j <= h; j++) poe(x + i, y + j, z + k, sorte(x + i, z + k + j * 9, 62) < .3 ? FOLHA : TALHADA); }
      }
      for (const [i, k] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) for (let j = 1; j <= 4; j++) poe(x + i, y + j, z + k, TALHADA);
      poe(x, y + 1, z, TALHADA); poe(x, y + 2, z, LAMPIAO);
    } else {
      base(3, CAPIM);
      for (let j = 1; j <= 11; j++) for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) poe(x + i, y + j, z + k, Math.floor((j - 1) / 2) % 2 ? TELHA : CAL);
      for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) poe(x + i, y + 12, z + k, TABUA);
      for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { poe(x + i, y + 13, z + k, LAMPIAO); poe(x + i, y + 14, z + k, TELHA); }
    }
  }
  const memoCel = new Map();
  function construcaoEm(cx, cz) { const k = cx + ',' + cz; if (!memoCel.has(k)) memoCel.set(k, construcao(cx, cz)); return memoCel.get(k); }

  function pedaco(cx, cz) {
    const d = new Uint8Array(L * L * ALT), x0 = cx * L, z0 = cz * L, M = 4, W = L + 2 * M, cols = new Array(W * W);
    for (let k = 0; k < W; k++) for (let i = 0; i < W; i++) cols[k * W + i] = coluna(x0 + i - M, z0 + k - M);
    // ruído das cavernas em grade 4x4x4, interpolado
    const gx = 5, gy = ALT / 4 + 1, g1 = new Float32Array(gx * gx * gy), g2 = new Float32Array(gx * gx * gy);
    for (let j = 0; j < gy; j++) for (let k = 0; k < gx; k++) for (let i = 0; i < gx; i++) {
      const X = x0 + i * 4, Y = j * 4, Z = z0 + k * 4, n = (j * gx + k) * gx + i;
      g1[n] = r3(X / 23, Y / 13, Z / 23, 1100); g2[n] = r3(X / 23, Y / 13, Z / 23, 1300);
    }
    const tri = (g, x, y, z) => {
      const i = x >> 2, j = y >> 2, k = z >> 2, u = (x & 3) / 4, v = (y & 3) / 4, w = (z & 3) / 4, n = (j * gx + k) * gx + i, a = gx * gx;
      return mix(mix(mix(g[n], g[n + 1], u), mix(g[n + gx], g[n + gx + 1], u), w), mix(mix(g[n + a], g[n + a + 1], u), mix(g[n + a + gx], g[n + a + gx + 1], u), w), v);
    };
    for (let z = 0; z < L; z++) for (let x = 0; x < L; x++) {
      const { h, bioma } = cols[(z + M) * W + x + M], X = x0 + x, Z = z0 + z;
      const topo = bioma === 'praia' ? AREIA : bioma === 'sertao' ? (sorte(X, Z, 4) < .7 ? BARRO : AREIA) : bioma === 'serra' ? (h > 47 ? PEDRA : CAPIM) : CAPIM;
      const meio = bioma === 'praia' ? AREIA : h > 47 ? PEDRA : TERRA;
      for (let y = 0; y <= h; y++) {
        let b = y === 0 ? MAE : y === h ? topo : y > h - 4 ? meio : PEDRA;
        if (y > 1 && h > MAR + 3 && Math.abs(tri(g1, x, y, z)) < .1 && Math.abs(tri(g2, x, y, z)) < .13) b = 0;
        d[indice(x, y, z)] = b;
      }
      for (let y = h + 1; y <= MAR; y++) d[indice(x, y, z)] = AGUA;
      if (h > MAR + 1 && topo === CAPIM && d[indice(x, h, z)]) { const s = sorte(X, Z, 5); if (s < .09) d[indice(x, h + 1, z)] = s < .018 ? FLOR : MATO; }
    }
    const poe = (X, y, Z, b, mole) => {
      const x = X - x0, z = Z - z0; if (x < 0 || z < 0 || x >= L || z >= L || y < 1 || y >= ALT) return;
      const i = indice(x, y, z); if (mole && d[i] && d[i] !== MATO && d[i] !== FLOR) return; d[i] = b;
    };
    for (let k = 0; k < W; k++) for (let i = 0; i < W; i++) { const a = arvore(x0 + i - M, z0 + k - M, cols[k * W + i]); if (a) planta(a, poe); }
    for (let a = Math.floor((x0 - 6) / CEL); a <= Math.floor((x0 + 22) / CEL); a++) for (let b = Math.floor((z0 - 6) / CEL); b <= Math.floor((z0 + 22) / CEL); b++) {
      const c = construcaoEm(a, b); if (c && c.x > x0 - 6 && c.x < x0 + 22 && c.z > z0 - 6 && c.z < z0 + 22) ergue(c, poe);
    }
    return d;
  }

  // Um campo seco, plano e aberto perto do centro.
  function nascer() {
    for (let r = 0; r < 60; r++) for (let a = 0; a < 16; a++) {
      const x = Math.round(Math.cos(a / 8 * Math.PI) * r * 12), z = Math.round(Math.sin(a / 8 * Math.PI) * r * 12), c = coluna(x, z);
      if (c.bioma !== 'campo' || c.h > 34) continue;
      const d = pedaco(Math.floor(x / L), Math.floor(z / L)), lx = ((x % L) + L) % L, lz = ((z % L) + L) % L;
      let livre = true; for (let y = c.h + 1; y < ALT; y++) if (solido[d[indice(lx, y, lz)]]) livre = false;
      if (livre && solido[d[indice(lx, c.h, lz)]]) return [x + .5, c.h + 1.01, z + .5];
    }
    const c = coluna(0, 0); return [.5, Math.max(c.h, MAR) + 12, .5];
  }
  return { pedaco, coluna, nascer, construcaoEm, CEL };
}
