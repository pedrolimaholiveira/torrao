// Peças do editor de personagem. A ordem define o número salvo: só acrescente no fim.
export const CORES = ['#f4f1ec', '#ffc928', '#f08a2c', '#d8403a', '#d9649c', '#8a4bb8', '#2b5fb8', '#38b0c9', '#2e8b6d', '#86b83e', '#8a5a34', '#2c3038'];
export const PECAS = [
  { id: 'corpo', nome: 'Corpo', aba: 'Corpo', ops: ['Feminino', 'Masculino'] },
  { id: 'pele', nome: 'Pele', aba: 'Corpo', cores: ['#5b3a28', '#8d5a3b', '#b87a50', '#d9a273', '#f0c49b', '#f7dcc4'] },
  { id: 'olhos', nome: 'Olhos', aba: 'Corpo', cores: ['#2a1a12', '#7a4a20', '#3f7d4a', '#2f76b8', '#6a4bb0'] },
  { id: 'cabelo', nome: 'Cabelo', aba: 'Cabelo', ops: ['Raspado', 'Curto', 'Topete', 'Cacheado', 'Chanel', 'Comprido', 'Rabo de cavalo', 'Maria-chiquinha', 'Tranças', 'Coque'] },
  { id: 'corCabelo', nome: 'Cor do cabelo', aba: 'Cabelo', cores: ['#1c1412', '#4a2c1a', '#8a5226', '#d9a441', '#c4502a', '#d9649c', '#38b0c9', '#8a4bb8', '#dcd8d2', '#a9743f'] },
  { id: 'blusa', nome: 'Parte de cima', aba: 'Roupa', ops: ['Camiseta', 'Regata', 'Listrada', 'Casaco de capitão', 'Colete', 'Jaqueta colegial', 'Moletom', 'Vestido', 'Traje espacial'] },
  { id: 'corBlusa', nome: 'Cor de cima', aba: 'Roupa', cores: CORES },
  { id: 'baixo', nome: 'Parte de baixo', aba: 'Roupa', ops: ['Calça', 'Short', 'Saia', 'Pantalona', 'Bermuda'] },
  { id: 'corBaixo', nome: 'Cor de baixo', aba: 'Roupa', cores: CORES },
  { id: 'sapato', nome: 'Sapatos', aba: 'Roupa', cores: CORES },
  { id: 'cabeca', nome: 'Na cabeça', aba: 'Itens', ops: ['Nada', 'Chapéu de palha', 'Boné', 'Flores', 'Tricórnio', 'Bandana', 'Fones', 'Gorro', 'Coroa de cacos', 'Capacete espacial'], preso: 8 },
  { id: 'corCabeca', nome: 'Cor da cabeça', aba: 'Itens', cores: CORES },
  { id: 'item', nome: 'Acessório', aba: 'Itens', ops: ['Nada', 'Óculos', 'Tapa-olho', 'Capa', 'Mochila', 'Cachecol', 'Luneta', 'Espada', 'Walkman', 'Jato'] },
  { id: 'corItem', nome: 'Cor do acessório', aba: 'Itens', cores: CORES },
];
export const quantos = (p) => (p.ops || p.cores).length;
// Primeira versão dos três: quem já usava um deles recebe o visual novo.
export const ANTIGOS = { Zoe: [0, 3, 2, 7, 2, 6, 1, 1, 6, 0, 3, 3, 4, 7], 'João': [1, 1, 0, 3, 0, 2, 6, 4, 10, 3, 2, 3, 6, 10], Pietra: [0, 4, 3, 8, 0, 3, 5, 0, 11, 10, 5, 3, 7, 1] };
export const PRONTOS = {
  Zoe: [0, 3, 2, 7, 1, 6, 1, 1, 6, 0, 3, 3, 4, 7],
  'João': [1, 5, 0, 3, 9, 2, 6, 4, 10, 3, 2, 3, 6, 10],
  Pietra: [0, 4, 3, 8, 0, 3, 5, 0, 11, 10, 5, 3, 1, 11],
};
// Trajes trocam só roupa e itens (posições 5 a 13); corpo, pele e cabelo ficam.
export const TRAJES = { Astronauta: [8, 0, 0, 0, 2, 9, 2, 9, 2], Pirata: [3, 3, 0, 11, 10, 4, 11, 2, 11], Marujo: [2, 6, 4, 0, 10, 5, 3, 6, 10], 'Anos 80': [5, 5, 0, 7, 0, 6, 1, 8, 3], Sertão: [4, 10, 3, 10, 10, 1, 10, 5, 3], Explorador: [0, 8, 4, 10, 10, 2, 8, 4, 2] };
export const visualValido = (v) => Array.isArray(v) && v.length === PECAS.length && v.every((n, i) => Number.isInteger(n) && n >= 0 && n < quantos(PECAS[i]));
export const ARMAS = [
  { nome: 'Mão', dano: 3, alcance: 3.4, espera: 300 },
  { nome: 'Espada', dano: 5, alcance: 3.9, espera: 360, frase: 'Rápida e equilibrada' },
  { nome: 'Martelo', dano: 10, alcance: 3.6, espera: 800, nivel: 3, frase: 'Lento, mas quebra tudo' },
  { nome: 'Lança-faísca', dano: 3, alcance: 24, espera: 480, nivel: 5, frase: 'Acerta de longe' },
];
// sobe: altura do assento. salto: força do pulo.
export const MONTARIAS = [
  { nome: 'A pé' },
  { nome: 'Jipe lunar', tipo: 'Veículo', nivel: 2, vel: 11, salto: 7.2, sobe: .55, frase: 'Firme em qualquer planeta' },
  { nome: 'Moto flutuante', tipo: 'Veículo', nivel: 7, vel: 15, salto: 9, sobe: .75, boia: true, frase: 'A mais rápida. Passa por cima da água' },
  { nome: 'Capivara', tipo: 'Animal', vel: 7.5, salto: 8.3, sobe: .5, nada: 8, frase: 'Tranquila e ótima nadadora' },
  { nome: 'Onça', tipo: 'Animal', nivel: 5, vel: 11.5, salto: 11, sobe: .6, frase: 'Veloz e salta alto' },
  { nome: 'Ema', tipo: 'Animal', nivel: 3, vel: 9.5, salto: 9.5, sobe: .85, plana: true, frase: 'Corre e plana na queda' },
];
// Experiência: cada nível pede um pouco mais que o anterior.
export function nivelDe(xp) { let n = 1, falta = 40; while (xp >= falta && n < 60) { xp -= falta; n++; falta = 40 + (n - 1) * 25; } return { n, tem: xp, falta }; }
export const vidaMax = (n) => Math.min(40, 20 + (n - 1) * 2);
