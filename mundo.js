// Regras do mundo: lista de blocos e geração do terreno a partir de uma semente.
// A mesma semente sempre gera o mesmo mundo, então só as mudanças dos jogadores são salvas.
export const L = 16;          // lado de cada pedaço
export const ALT = 64;        // altura do mundo
export const MAR = 20;        // nível do mar
export const LIMITE = 2000;   // o mundo vai de -2000 a 2000
// Os planetas dividem o mesmo mapa, separados por 10000 blocos no eixo x.
export const PASSO = 10000;
export const PLANETAS = [
  { nome: 'Torrão', frase: 'Sua casa. Verde, calmo e bom para construir.', grav: 1, cor: '#6fae3a' },
  { nome: 'Caco', frase: 'Um planeta de louça quebrada, sempre no escuro. Algo se mexe entre as xícaras.', grav: 1, cor: '#cfd8ee', perigo: true },
  { nome: 'Lumi', frase: 'Lua de cristais acesos. Aqui você pula muito mais alto.', grav: .38, cor: '#b79bea' },
  { nome: 'Fornalha', frase: 'Rocha preta, brasa e calor. Leve companhia.', grav: 1, cor: '#e0592b', perigo: true },
  { nome: 'Estação', frase: 'A base da turma no espaço. Plante, crie e invista em projetos.', grav: .7, cor: '#dfe6ee' },
];
export const ESTACAO = 4, OBRAS = [[19, 11], [19, -11], [-14, 17], [10, 20]];
export const planetaDe = (x) => Math.min(PLANETAS.length - 1, Math.max(0, Math.round(x / PASSO)));
export const dentro = (x, z) => Math.abs(z) <= LIMITE && Math.abs(x - planetaDe(x) * PASSO) <= LIMITE;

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
  { nome: 'Louça', tipo: 'cubo', faces: ['louca'] },
  { nome: 'Louça pintada', tipo: 'cubo', faces: ['loucaAzul'] },
  { nome: 'Louça trincada', tipo: 'cubo', faces: ['loucaTrinca'] },
  { nome: 'Esmalte negro', tipo: 'cubo', faces: ['esmalte'] },
  { nome: 'Brasa', tipo: 'cubo', faces: ['brasa'], luz: true },
  { nome: 'Comando do foguete', tipo: 'portal', faces: ['passagem'], luz: true, fixo: true },
  { nome: 'Casco', tipo: 'cubo', faces: ['casco'] },
  { nome: 'Casco laranja', tipo: 'cubo', faces: ['cascoLaranja'] },
  { nome: 'Painel', tipo: 'cubo', faces: ['casco', 'painel', 'casco'], luz: true },
  { nome: 'Poeira lunar', tipo: 'cubo', faces: ['poeira'] },
  { nome: 'Cristal', tipo: 'cubo', faces: ['cristal'], luz: true },
  { nome: 'Cogumelo', tipo: 'cubo', faces: ['cogumelo', 'cogumelo', 'cogumeloBaixo'] },
  { nome: 'Rocha vulcânica', tipo: 'cubo', faces: ['vulcanica'] },
  // Objetos: são criados na bancada. "usa" diz o que acontece ao tocar em Usar.
  { nome: 'Bancada', tipo: 'cubo', faces: ['bancadaTopo', 'bancadaLado', 'tabua'], objeto: 'Bancada', usa: 'Criar' },
  { nome: 'Baú', tipo: 'caixa', firme: true, faces: ['bauTopo', 'bauLado'], caixas: [[.06, 0, .06, .94, .58, .94, 1], [.03, .58, .03, .97, .86, .97, 0], [.42, .46, 0, .58, .68, .06, 0], [.42, .46, .94, .58, .68, 1, 0]], objeto: 'Baú', usa: 'Abrir baú' },
  { nome: 'Luminária', tipo: 'caixa', faces: ['abajurAceso', 'madeiraEscura'], caixas: [[.3, 0, .3, .7, .08, .7, 1], [.46, .08, .46, .54, .5, .54, 1], [.26, .45, .26, .74, .92, .74, 0]], luz: true, objeto: 'Luminária', usa: 'Apagar' },
  { nome: 'Luminária apagada', tipo: 'caixa', faces: ['abajur', 'madeiraEscura'], caixas: [[.3, 0, .3, .7, .08, .7, 1], [.46, .08, .46, .54, .5, .54, 1], [.26, .45, .26, .74, .92, .74, 0]], objeto: 'Luminária', usa: 'Acender', oculto: true },
  { nome: 'Esteira', tipo: 'caixa', faces: ['esteira', 'esteiraRolo'], caixas: [[.04, 0, .04, .96, .1, .96, 0], [.1, .1, .1, .9, .26, .32, 1]], objeto: 'Esteira', usa: 'Descansar' },
  { nome: 'Trampolim', tipo: 'cubo', faces: ['trampolim', 'madeiraEscura', 'madeiraEscura'], objeto: 'Trampolim' },
  { nome: 'Fogão a lenha', tipo: 'cubo', faces: ['fogaoTopo', 'fogaoLado', 'tijolo'], luz: true, objeto: 'Fogão a lenha', usa: 'Cozinhar' },
  { nome: 'Computador', tipo: 'cubo', faces: ['casco', 'painel', 'casco'], luz: true, fixo: true, usa: 'Projetos' },
  { nome: 'Canteiro', tipo: 'cubo', faces: ['canteiro', 'terra', 'terra'] },
  ...['Milho', 'Morango', 'Abóbora', 'Cenoura'].flatMap((n, k) => [0, 1, 2].map((e) => ({ nome: e ? `${n} ${e}` : `Semente de ${n.toLowerCase()}`, tipo: 'planta', faces: ['planta' + k + e], objeto: `Semente de ${n.toLowerCase()}`, oculto: e > 0, cultivo: { k, e }, ...(e === 2 && { usa: 'Colher' }) }))),
  // porta: eixo (0 ou 1), aberta (0 ou 1), parte (0 embaixo, 1 em cima)
  ...[0, 1].flatMap((eixo) => [0, 1].flatMap((aberta) => [0, 1].map((parte) => ({
    nome: 'Porta' + (eixo || aberta || parte ? ` ${eixo}${aberta}${parte}` : ''), tipo: 'caixa', firme: !aberta, faces: [parte ? 'portaCima' : 'portaBaixo', 'madeiraEscura'],
    caixas: [eixo ^ aberta ? [aberta ? .02 : .43, 0, 0, aberta ? .16 : .57, 1, 1, 0] : [0, 0, aberta ? .02 : .43, 1, 1, aberta ? .16 : .57, 0]],
    objeto: 'Porta', usa: aberta ? 'Fechar' : 'Abrir', oculto: !!(eixo || aberta || parte), porta: { eixo, aberta, parte },
  })))),
];
export const BLOCOS = B;
export const id = Object.fromEntries(B.map((b, i) => [b.nome, i]));
export const opaco = Uint8Array.from(B, (b) => (b.tipo === 'cubo' ? 1 : 0));
export const solido = Uint8Array.from(B, (b) => (b.tipo === 'cubo' || b.tipo === 'vidro' || b.firme ? 1 : 0));
export const podeColocar = (n) => Number.isInteger(n) && n > 0 && n < B.length && !B[n].fixo && !B[n].oculto;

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

  // ---------- foguete e outros planetas ----------
  const [LOUCA, PINTADA, TRINCA, ESMALTE, BRASA, COMANDO, CASCO, LARANJA, PAINEL, POEIRA, CRISTAL, COGU, VULC] = ['Louça', 'Louça pintada', 'Louça trincada', 'Esmalte negro', 'Brasa', 'Comando do foguete', 'Casco', 'Casco laranja', 'Painel', 'Poeira lunar', 'Cristal', 'Cogumelo', 'Rocha vulcânica'].map((n) => id[n]);
  const PISO = 26; let memoFog = null;
  function foguetes() { // onde o foguete pousa em cada planeta
    if (memoFog) return memoFog;
    const n = nascer(), x0 = Math.floor(n[0]), z0 = Math.floor(n[2]); let m = null;
    for (const r of [26, 34, 44]) for (let a = 0; a < 16; a++) {
      const x = x0 + Math.round(Math.cos(a / 8 * Math.PI) * r), z = z0 + Math.round(Math.sin(a / 8 * Math.PI) * r), hs = [[0, 0], [-3, -3], [3, -3], [-3, 3], [3, 3], [0, 6]].map(([i, k]) => coluna(x + i, z + k).h), dif = Math.max(...hs) - Math.min(...hs);
      if (Math.min(...hs) > MAR + 1 && (!m || dif < m.dif)) m = { x, y: hs[0], z, dif };
    }
    m ||= { x: x0 + 26, y: Math.max(MAR + 1, coluna(x0 + 26, z0).h), z: z0 };
    return (memoFog = PLANETAS.map((_, i) => (i === ESTACAO ? { x: i * PASSO, y: PISO, z: -17 } : i ? { x: i * PASSO, y: PISO, z: 0 } : m)));
  }
  function foguete({ x, y, z }, poe) {
    for (let i = -4; i <= 4; i++) for (let k = -4; k <= 5; k++) { if (Math.abs(i) + Math.abs(k) > 7) continue; for (let j = 0; j < 5; j++) poe(x + i, y - j, z + k, j ? TALHADA : (i + k) & 1 ? CASCO : TALHADA); for (let j = 1; j <= 14; j++) poe(x + i, y + j, z + k, 0); }
    for (let j = 1; j <= 9; j++) for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) {
      const q = Math.max(Math.abs(i), Math.abs(k)), canto = Math.abs(i) === 2 && Math.abs(k) === 2; if (canto || q < 2 && j !== 6) continue;
      if (k === 2 && Math.abs(i) < 2 && j <= 3) continue; // porta
      poe(x + i, y + j, z + k, q < 2 ? CASCO : j === 5 || j === 9 ? LARANJA : j === 7 && !(i && k) ? VIDRO : j === 4 && k === 2 ? PAINEL : CASCO);
    }
    for (const [i, k] of [[2, 2], [-2, 2], [2, -2], [-2, -2]]) { for (let j = 1; j <= 3; j++) poe(x + i, y + j, z + k, LARANJA); poe(x + i * 1.5, y + 1, z + k * 1.5, LARANJA); }
    for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { poe(x + i, y + 10, z + k, CASCO); poe(x + i, y + 11, z + k, i && k ? 0 : LARANJA); }
    poe(x, y + 12, z, LARANJA); poe(x, y + 13, z, LAMPIAO);
    for (const i of [-1, 1]) { poe(x + i, y + 1, z - 1, PAINEL); poe(x + i, y + 2, z - 1, CASCO); }
    poe(x, y + 1, z - 1, COMANDO); poe(x, y + 2, z - 1, COMANDO);
  }
  const ARENAS = { 1: { x: PASSO + 64, z: 0, r: 17 }, 2: { x: 2 * PASSO + 84, z: -22, r: 16 }, 3: { x: 3 * PASSO + 84, z: 22, r: 16 } }, ARENA = ARENAS[1];
  const altares = (p) => [[-40, 45], [12, -58], [54, 42]].map(([x, z]) => ({ x: p * PASSO + x, z: p === 3 ? -z : z }));
  const ALT_P = { 1: [], 2: altares(2), 3: altares(3) };
  function colunaP(p, X, z) {
    const x = X - p * PASSO; let h, plano = 0;
    const perto = (px, pz, r) => { plano = Math.max(plano, 1 - passo(r, r + 9, Math.hypot(X - px, z - pz))); };
    if (p === 1) h = 24 + Math.round(fbm(x / 55, z / 55, 2000, 3) * 6) * 2;
    else if (p === 2) { // crateras
      h = 25 + fbm(x / 60, z / 60, 3000, 3) * 9; const G = 38;
      for (let a = Math.floor(x / G) - 1; a <= Math.floor(x / G) + 1; a++) for (let b = Math.floor(z / G) - 1; b <= Math.floor(z / G) + 1; b++) { const r = 6 + sorte(a, b, 100) * 10, d = Math.hypot(x - (a + sorte(a, b, 101)) * G, z - (b + sorte(a, b, 102)) * G) / r; if (d < 1) h -= (1 - d * d) * r * .5; else if (d < 1.35) h += (1.35 - d) * 6; }
    } else { const m = fbm(x / 70, z / 70, 4000, 3); h = 22 + m * 6 + passo(.1, .22, m) * 9 + passo(.32, .42, m) * 8; }
    perto(p * PASSO, 0, 9); perto(ARENAS[p].x, ARENAS[p].z, ARENAS[p].r); for (const a of ALT_P[p]) perto(a.x, a.z, 4);
    h = Math.min(ALT - 20, Math.max(6, Math.round(mix(h, PISO, plano))));
    return { h, plano, fenda: !plano && (p === 1 || p === 3) && Math.abs(r2(x / 34, z / 34, 2100 + p)) < (p === 1 ? .04 : .055), bioma: PLANETAS[p].nome };
  }
  // Estação: um disco de casco com jardim, horta, mureta de vidro e quatro áreas de projeto
  const R_EST = 30;
  function pedacoE(cx, cz) {
    const d = new Uint8Array(L * L * ALT), x0 = cx * L, z0 = cz * L, C = ESTACAO * PASSO, poe = (X, y, Z, b) => { const x = X - x0, z = Z - z0; if (x >= 0 && z >= 0 && x < L && z < L && y > 0 && y < ALT) d[indice(x, y, z)] = b; };
    for (let z = 0; z < L; z++) for (let x = 0; x < L; x++) {
      const i = x0 + x - C, k = z0 + z, q = Math.hypot(i, k), a = Math.abs(i), b = Math.abs(k); if (q > R_EST + .4) continue;
      for (let j = 0; j < 5; j++) if (q < R_EST - j * j * 1.6) d[indice(x, PISO - j, z)] = j === 0 ? (q > R_EST - 1.4 ? LARANJA : a < 2 || b < 2 ? TALHADA : (i + k) & 1 ? CASCO : id['Calçada portuguesa']) : j === 4 ? PAINEL : CASCO;
      if (q > R_EST - 1) { const pilar = Math.round(Math.atan2(k, i) * 9.55) % 5 === 0; for (let j = 1; j <= 4; j++) d[indice(x, PISO + j, z)] = pilar ? (j === 4 ? LAMPIAO : LARANJA) : j < 4 ? VIDRO : CASCO; }
      if (q < 6.5) d[indice(x, PISO, z)] = CAPIM; if (i >= -25 && i <= -12 && b <= 4) d[indice(x, PISO, z)] = b === 0 ? TALHADA : CAPIM;
    }
    const ip = { x: C, z: 0, y: PISO, bioma: 'campo', v: .1, t: .2 }; planta(ip, (X, y, Z, b, mole) => { const x = X - x0, z = Z - z0; if (x < 0 || z < 0 || x >= L || z >= L) return; const n = indice(x, y, z); if (!mole || !d[n]) d[n] = b; });
    poe(C + 12, PISO + 1, 0, id.Computador); poe(C + 12, PISO + 2, 0, PAINEL); for (const k of [-1, 1]) { poe(C + 12, PISO + 1, k, PAINEL); poe(C + 12, PISO + 2, k, CASCO); }
    poe(C + 8, PISO + 1, -10, id.Bancada); poe(C + 10, PISO + 1, -10, id['Fogão a lenha']); poe(C - 8, PISO + 1, -10, id['Baú']);
    for (const [i, k] of OBRAS) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) poe(C + i + a, PISO, k + b, Math.max(Math.abs(a), Math.abs(b)) === 2 ? LARANJA : CASCO);
    foguete(foguetes()[ESTACAO], poe); return d;
  }
  function pedacoP(p, cx, cz) {
    if (p === ESTACAO) return pedacoE(cx, cz);
    const d = new Uint8Array(L * L * ALT), x0 = cx * L, z0 = cz * L;
    for (let z = 0; z < L; z++) for (let x = 0; x < L; x++) {
      const X = x0 + x, Z = z0 + z, c = colunaP(p, X, Z), mancha = fbm(X / 13, Z / 13, 2300, 2), fundo = p === 1 ? 8 : Math.max(5, c.h - 7), topo = c.fenda ? fundo : c.h;
      const pele = p === 1 ? (mancha > .22 ? PINTADA : mancha < -.3 ? TRINCA : LOUCA) : p === 2 ? POEIRA : mancha > .3 ? TERRA : VULC;
      const miolo = (y) => (p === 1 ? ((y >> 1) & 1 ? TRINCA : ESMALTE) : p === 2 ? (sorte(X + y * 31, Z, 71) < .02 ? CRISTAL : PEDRA) : (y >> 2) & 1 ? VULC : TERRA);
      for (let y = 0; y <= topo; y++) d[indice(x, y, z)] = y === 0 ? MAE : c.fenda && y === topo ? (p === 3 || sorte(X, Z, 70) < .12 ? BRASA : ESMALTE) : y > topo - 3 && !c.fenda ? pele : miolo(y);
      const da = Math.hypot(X - ARENA.x, Z - ARENA.z); if (p === 1 && da < ARENA.r) d[indice(x, c.h, z)] = Math.floor(da / 3) & 1 ? PINTADA : LOUCA;
    }
    const poe = (X, y, Z, b) => { const x = X - x0, z = Z - z0; if (x >= 0 && z >= 0 && x < L && z < L && y > 0 && y < ALT) d[indice(x, y, z)] = b; };
    const G = p === 2 ? 11 : 15;
    for (let a = Math.floor((x0 - 6) / G); a <= Math.floor((x0 + 22) / G); a++) for (let b = Math.floor((z0 - 6) / G); b <= Math.floor((z0 + 22) / G); b++) {
      if (sorte(a, b, 80 + p) > (p === 1 ? .42 : p === 2 ? .5 : .3)) continue;
      const x = a * G + 3 + Math.floor(sorte(a, b, 81) * (G - 6)), z = b * G + 3 + Math.floor(sorte(a, b, 82) * (G - 6)), c = colunaP(p, x, z), t = sorte(a, b, 83); if (c.plano || c.fenda) continue;
      if (p === 1) { // pilhas de xícaras gigantes
        let ox = 0; const n = 1 + Math.floor(t * 4);
        for (let k = 0; k < n; k++) { const y = c.h + 1 + k * 4, cor = (a + b + k) & 1 ? PINTADA : LOUCA; for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) for (let m = -2; m <= 2; m++) { const q = Math.hypot(i, m); if (q <= (j ? 2.6 : 1.8) && (j === 0 || j === 3 && k < n - 1 || q > 1.5)) poe(x + ox + i, y + j, z + m, sorte(x + i, z + m + y * 7, 84) < .12 ? TRINCA : cor); } poe(x + ox + 3, y + 1, z, cor); poe(x + ox + 3, y + 2, z, cor); ox += sorte(a, b, 90 + k) < .5 ? 1 : -1; }
        if (sorte(a, b, 85) < .35) poe(x, c.h + 2, z, BRASA);
      } else if (p === 2 && t < .55) { const h = 3 + Math.floor(t * 10); for (let j = -1; j < h; j++) { const q = Math.floor(j / 3); poe(x + (t < .25 ? q : 0), c.h + 1 + j, z + (t < .25 ? 0 : q), CRISTAL); if (j < h - 3) { poe(x + 1, c.h + 1 + j, z, CRISTAL); poe(x, c.h + 1 + j, z + 1, CRISTAL); } } }
      else if (p === 2) { const h = 4 + Math.floor(t * 6); for (let j = 1; j <= h; j++) poe(x, c.h + j, z, CAL); for (let j = 0; j < 3; j++) for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) { const q = Math.hypot(i, k), R = [3.2, 2.5, 1.3][j]; if (q <= R && (j || q > 1.6)) poe(x + i, c.h + h + j, z + k, COGU); } }
      else { const h = 3 + Math.floor(t * 9); for (let j = -2; j < h; j++) { const R = 2.4 * (1 - j / h); for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) if (Math.hypot(i, k) <= R) poe(x + i, c.h + 1 + j, z + k, VULC); } poe(x, c.h + h, z, BRASA); } // chaminés
    }
    for (const a of ALT_P[p]) { const luz = p === 2 ? CRISTAL : BRASA, col = p === 2 ? CASCO : LARANJA; for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) if (Math.hypot(i, k) < 3.5) poe(a.x + i, PISO, a.z + k, TALHADA); for (const [i, k] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { for (let j = 0; j < 5; j++) poe(a.x + i, PISO + j, a.z + k, col); poe(a.x + i, PISO + 5, a.z + k, luz); } }
    if (p > 1) { const A = ARENAS[p], a = p === 2 ? CASCO : VULC, b = p === 2 ? CRISTAL : BRASA; for (let i = -16; i <= 16; i++) for (let k = -16; k <= 16; k++) { const q = Math.hypot(i, k); if (q < 16) poe(A.x + i, PISO, A.z + k, Math.floor(q / 4) & 1 ? TALHADA : a); } for (let q = 0; q < 10; q++) { if (q === 5) continue; const x = Math.round(A.x + Math.cos(q * .628) * 17), z = Math.round(A.z + Math.sin(q * .628) * 17), h = 2 + q % 3 * 2; for (let j = 0; j <= h; j++) poe(x, PISO + j, z, a); poe(x, PISO + h + 1, z, b); } }
    if (p === 1) for (let q = 0; q < 12; q++) { if (q === 6) continue; const x = Math.round(ARENA.x + Math.cos(q / 6 * Math.PI) * 18), z = Math.round(ARENA.z + Math.sin(q / 6 * Math.PI) * 18), h = 3 + q % 3 * 2; for (let j = 1; j <= h; j++) poe(x, PISO + j, z, j & 1 ? LOUCA : PINTADA); poe(x, PISO + h + 1, z, BRASA); }
    foguete(foguetes()[p], poe);
    return d;
  }

  function pedaco(cx, cz, semPortal) {
    const p = planetaDe(cx * L); if (p) return pedacoP(p, cx, cz);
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
    if (!semPortal) { const f = foguetes()[0]; if (f.x > x0 - 6 && f.x < x0 + 22 && f.z > z0 - 7 && f.z < z0 + 22) foguete(f, poe); }
    return d;
  }

  // Um campo seco, plano e aberto perto do centro.
  function nascer() {
    for (let r = 0; r < 60; r++) for (let a = 0; a < 16; a++) {
      const x = Math.round(Math.cos(a / 8 * Math.PI) * r * 12), z = Math.round(Math.sin(a / 8 * Math.PI) * r * 12), c = coluna(x, z);
      if (c.bioma !== 'campo' || c.h > 34) continue;
      const d = pedaco(Math.floor(x / L), Math.floor(z / L), true), lx = ((x % L) + L) % L, lz = ((z % L) + L) % L;
      let livre = true; for (let y = c.h + 1; y < ALT; y++) if (solido[d[indice(lx, y, lz)]]) livre = false;
      if (livre && solido[d[indice(lx, c.h, lz)]]) return [x + .5, c.h + 1.01, z + .5];
    }
    const c = coluna(0, 0); return [.5, Math.max(c.h, MAR) + 12, .5];
  }
  let memoMor = null;
  function moradores() { // três ficam na frente das casas mais próximas do início; a doutora vive na estação
    if (memoMor) return memoMor; const n = nascer(), a0 = Math.floor(n[0] / CEL), b0 = Math.floor(n[2] / CEL), l = [];
    for (let r = 0; r < 9 && l.length < 6; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const c = construcaoEm(a0 + a, b0 + b); if (c && c.tipo === 'casa') l.push(c); }
    l.sort((p, q) => Math.hypot(p.x - n[0], p.z - n[2]) - Math.hypot(q.x - n[0], q.z - n[2])); while (l.length < 3) l.push({ x: Math.floor(n[0]) + 4 + l.length * 3, y: Math.floor(n[1]) - 1, z: Math.floor(n[2]) - 8 });
    return (memoMor = [...l.slice(0, 3).map((c) => [c.x + 2.5, c.y + 1.01, c.z + 4.5]), [ESTACAO * PASSO + 9.5, PISO + 1.01, 3.5]]);
  }
  const altar = (a) => [a.x + .5, PISO + 1.01, a.z + .5];
  const chegada = (p) => { const f = foguetes()[p]; return [f.x + .5, f.y + 1.01, f.z + 4.5]; };
  return { pedaco, coluna, nascer, construcaoEm, foguetes, chegada, altares: (p) => (ALT_P[p] || []).map(altar), arena: (p) => ARENAS[p] && { p: [ARENAS[p].x + .5, PISO + 1.01, ARENAS[p].z + .5], r: ARENAS[p].r }, moradores, CEL };
}
