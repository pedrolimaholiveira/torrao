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
// Fora do Torrão todos usam traje espacial. A cor da roupa vira a cor da mochila e das botas, para reconhecer cada um.
export const noEspaco = (v, planeta) => (planeta ? [...v.slice(0, 5), 8, 0, 0, 0, v[6], 9, 0, 9, v[6] || 2] : v);
export const visualValido = (v) => Array.isArray(v) && v.length === PECAS.length && v.every((n, i) => Number.isInteger(n) && n >= 0 && n < quantos(PECAS[i]));
export const ARMAS = [
  { nome: 'Mão', dano: 3, alcance: 3.4, espera: 300 },
  { nome: 'Espada', dano: 5, alcance: 3.9, espera: 360, frase: 'Rápida e equilibrada' },
  { nome: 'Martelo', dano: 10, alcance: 3.6, espera: 800, nivel: 3, frase: 'Lento, mas quebra tudo' },
  { nome: 'Lança-faísca', dano: 5, alcance: 24, espera: 440, nivel: 5, longe: true, frase: 'Tiros rápidos de energia' },
  { nome: 'Estilingue', dano: 4, alcance: 17, espera: 520, feita: true, longe: true, frase: 'Barato e leve' },
  { nome: 'Arco', dano: 8, alcance: 30, espera: 850, feita: true, longe: true, frase: 'Flechas fortes, de muito longe' },
  { nome: 'Sabre de cristal', dano: 9, alcance: 4.2, espera: 380, feita: true, frase: 'A melhor lâmina' },
  { nome: 'Cajado de cristal', dano: 6, alcance: 22, espera: 650, feita: true, longe: true, corrente: 2, frase: 'O raio pula para mais dois inimigos' },
  { nome: 'Canhão de brasa', dano: 13, alcance: 26, espera: 1500, feita: true, longe: true, area: 3.4, frase: 'Explode e acerta todos em volta' },
  { nome: 'Pistola laser', dano: 3, alcance: 24, espera: 420, longe: true, frase: 'Vem com o traje espacial' },
  { nome: 'Rifle laser', dano: 12, alcance: 44, espera: 800, feita: true, longe: true, frase: 'O maior alcance de todos' },
];
// sobe: altura do assento. salto: força do pulo.
export const MONTARIAS = [
  { nome: 'A pé' },
  { nome: 'Jipe lunar', tipo: 'Veículo', nivel: 2, vel: 11, salto: 7.2, sobe: .55, frase: 'Firme em qualquer planeta' },
  { nome: 'Moto flutuante', tipo: 'Veículo', nivel: 7, vel: 15, salto: 9, sobe: .75, boia: true, frase: 'A mais rápida. Passa por cima da água' },
  { nome: 'Capivara', tipo: 'Animal', doma: 'milho', vel: 7.5, salto: 8.3, sobe: .5, nada: 8, frase: 'Tranquila e ótima nadadora' },
  { nome: 'Onça', tipo: 'Animal', doma: 'abobora', vel: 11.5, salto: 11, sobe: .6, frase: 'Veloz e salta alto' },
  { nome: 'Ema', tipo: 'Animal', doma: 'morango', vel: 9.5, salto: 9.5, sobe: .85, plana: true, frase: 'Corre e plana na queda' },
];
// Experiência: cada nível pede um pouco mais que o anterior.
export function nivelDe(xp) { let n = 1, falta = 40; while (xp >= falta && n < 60) { xp -= falta; n++; falta = 40 + (n - 1) * 25; } return { n, tem: xp, falta }; }
export const vidaMax = (n) => Math.min(40, 20 + (n - 1) * 2);

// ---------- materiais e receitas ----------
export const MATERIAIS = { madeira: 'Madeira', pedra: 'Pedra', barro: 'Barro', fibra: 'Fibra', caco: 'Caco', cristal: 'Cristal', brasa: 'Brasa', milho: 'Milho', morango: 'Morango', abobora: 'Abóbora', cenoura: 'Cenoura' };
export const COLHEITA = ['milho', 'morango', 'abobora', 'cenoura'], SEMENTES = ['milho', 'morango', 'abóbora', 'cenoura'].map((n) => 'Semente de ' + n);
// Que material cada bloco natural dá ao ser quebrado.
export const DA = { Tronco: 'madeira', Pedra: 'pedra', 'Rocha vulcânica': 'pedra', 'Pedra talhada': 'pedra', 'Terra vermelha': 'barro', 'Barro rachado': 'barro', Capim: 'barro', Folhas: 'fibra', 'Ipê-amarelo': 'fibra', 'Ipê-rosa': 'fibra', Pinho: 'fibra', Mato: 'fibra', Flor: 'fibra', Cogumelo: 'fibra', Palha: 'fibra', Mandacaru: 'fibra', 'Louça': 'caco', 'Louça pintada': 'caco', 'Louça trincada': 'caco', Cristal: 'cristal', Brasa: 'brasa', 'Poeira lunar': 'pedra', Areia: 'barro', 'Esmalte negro': 'caco' };
export const RECEITAS = [
  { faz: 'Bancada', grupo: 'Objetos', custo: { madeira: 6, pedra: 2 }, solta: true, frase: 'Estação de criação. Libera todas as receitas' },
  { faz: 'Porta', grupo: 'Objetos', custo: { madeira: 5 }, frase: 'Abre e fecha. Segura monstros do lado de fora' },
  { faz: 'Baú', grupo: 'Objetos', custo: { madeira: 8, barro: 3 }, frase: 'Guarda materiais para a turma toda' },
  { faz: 'Luminária', grupo: 'Objetos', custo: { madeira: 2, fibra: 3, barro: 1 }, frase: 'Acende e apaga' },
  { faz: 'Esteira', grupo: 'Objetos', custo: { fibra: 10 }, frase: 'Marca sua casa e faz a noite passar' },
  { faz: 'Trampolim', grupo: 'Objetos', custo: { madeira: 4, fibra: 8 }, frase: 'Joga você bem alto' },
  { faz: 'Fogão a lenha', grupo: 'Objetos', custo: { barro: 8, pedra: 6, madeira: 3 }, frase: 'Cozinhe pratos que dão poderes' },
  { faz: 'Estilingue', grupo: 'Armas', arma: 4, custo: { madeira: 3, fibra: 3 }, solta: true },
  { faz: 'Arco', grupo: 'Armas', arma: 5, custo: { madeira: 8, fibra: 10 } },
  { faz: 'Sabre de cristal', grupo: 'Armas', arma: 6, custo: { cristal: 8, madeira: 3, caco: 6 } },
  { faz: 'Cajado de cristal', grupo: 'Armas', arma: 7, custo: { cristal: 12, madeira: 6 } },
  { faz: 'Canhão de brasa', grupo: 'Armas', arma: 8, custo: { brasa: 10, pedra: 20, caco: 12 } },
  { faz: 'Rifle laser', grupo: 'Armas', arma: 10, custo: { cristal: 10, brasa: 5, pedra: 15 } },
  { faz: 'Picareta', grupo: 'Úteis', unico: true, custo: { madeira: 4, pedra: 8 }, frase: 'Dobra os materiais que você coleta' },
  { faz: 'Curativo', grupo: 'Úteis', uso: true, custo: { fibra: 5 }, solta: true, frase: 'Recupera 10 de vida' },
  { faz: 'Pamonha', grupo: 'Comidas', uso: true, custo: { milho: 4 }, efeito: { forca: 180 }, frase: 'Força: mais 40% de dano por 3 minutos' },
  { faz: 'Suco de morango', grupo: 'Comidas', uso: true, custo: { morango: 4 }, efeito: { velocidade: 180 }, frase: 'Velocidade: você corre mais por 3 minutos' },
  { faz: 'Bolo de cenoura', grupo: 'Comidas', uso: true, custo: { cenoura: 3, milho: 1 }, efeito: { protecao: 180 }, frase: 'Proteção: menos 40% de dano por 3 minutos' },
  { faz: 'Sopa de abóbora', grupo: 'Comidas', uso: true, custo: { abobora: 2, cenoura: 1 }, cura: 99, frase: 'Enche a vida toda' },
  { faz: 'Banquete da turma', grupo: 'Comidas', uso: true, custo: { milho: 3, morango: 3, abobora: 2, cenoura: 3 }, cura: 99, efeito: { forca: 300, velocidade: 300, protecao: 300 }, turma: true, frase: 'Vida cheia e os três poderes por 5 minutos, para todos por perto' },
];
export const EFEITOS = { forca: 'Força', velocidade: 'Velocidade', protecao: 'Proteção' };
export const CHEFES = { 1: 'Dona Louça', 2: 'Rainha Prisma', 3: 'Mestre Fornalho' };
// ---------- moradores ----------
export const MORADORES = [
  { nome: 'Dona Cida', faz: 'agricultora', visual: [0, 2, 0, 9, 8, 4, 8, 2, 2, 10, 1, 3, 0, 0], cor: '#2e8b6d', falas: ['Terra boa é terra cuidada. Plante no capim e volte daqui a pouco.', 'Mato às vezes esconde semente. Eu sempre dou uma olhada.', 'Capivara adora milho. Três espigas e ela vira sua amiga.', 'Um banquete na hora certa vale mais que uma espada.'], pede: ['milho', 'morango', 'abobora', 'cenoura', 'fibra'], trocas: [[{ fibra: 6 }, { 'Semente de milho': 2 }], [{ fibra: 6 }, { 'Semente de morango': 2 }], [{ barro: 6 }, { 'Semente de abóbora': 2 }], [{ barro: 6 }, { 'Semente de cenoura': 2 }]] },
  { nome: 'Seu Nilo', faz: 'ferreiro', visual: [1, 1, 0, 1, 8, 1, 2, 0, 10, 11, 5, 3, 0, 0], cor: '#ef7f2a', falas: ['Bancada firme, martelo leve. O resto é paciência.', 'O Mestre Fornalho já foi aprendiz. Só que nunca soube a hora de parar o fogo.', 'Porta fechada segura monstro. Porta aberta segura visita.', 'Traga brasa da Fornalha que eu mostro o que é uma arma de verdade.'], pede: ['madeira', 'pedra', 'barro', 'brasa'], trocas: [[{ pedra: 12 }, { caco: 3 }], [{ madeira: 10 }, { pedra: 10 }], [{ caco: 8 }, { brasa: 2 }]] },
  { nome: 'Tico', faz: 'explorador', visual: [1, 4, 2, 2, 4, 0, 8, 4, 10, 10, 1, 2, 4, 2], cor: '#2b5fb8', falas: ['Na Lumi, segure o pulo e ligue a mochila. Dá para ver tudo lá de cima!', 'A Rainha Prisma some e aparece. Olhe para o chão, não para ela.', 'A seta amarela nunca me deixou na mão.', 'Dizem que na estação dá para construir projetos com a turma inteira.'], pede: ['caco', 'cristal', 'fibra', 'madeira'], trocas: [[{ caco: 6 }, { cristal: 2 }], [{ cristal: 5 }, { brasa: 3 }], [{ morango: 5 }, { cristal: 2 }]] },
  { nome: 'Doutora Íris', faz: 'cientista da estação', visual: [0, 5, 4, 4, 0, 8, 0, 0, 0, 7, 0, 0, 1, 6], cor: '#8a4bb8', falas: ['Bem-vindos à estação! Cada projeto pronto ajuda a turma inteira.', 'Com a estufa pronta, a horta daqui cresce duas vezes mais rápido.', 'Cuidado perto da borda. O espaço não devolve ninguém... mas o foguete devolve.', 'Estou estudando por que a louça do planeta Caco anda sozinha.'], pede: ['cristal', 'brasa', 'caco', 'cenoura'], trocas: [[{ brasa: 4 }, { cristal: 4 }], [{ cristal: 4 }, { brasa: 3 }], [{ abobora: 3 }, { caco: 10 }]] },
];
// ---------- projetos da estação ----------
export const PROJETOS = [
  { nome: 'Estufa', custo: { madeira: 40, fibra: 50, barro: 30 }, frase: 'A horta da estação cresce duas vezes mais rápido' },
  { nome: 'Enfermaria', custo: { fibra: 60, abobora: 8, caco: 30 }, frase: 'Mais 6 de vida para todos' },
  { nome: 'Radar', custo: { pedra: 60, cristal: 25 }, frase: 'Expedições dão 50% mais experiência' },
  { nome: 'Reator', custo: { pedra: 80, brasa: 30, cristal: 20 }, frase: 'Mais 20% de dano para todos' },
];
export const invVazio = () => ({ mat: {}, obj: {}, armas: [] });
