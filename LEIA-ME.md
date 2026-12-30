# Universo PAZJ

Aventura espacial em blocos, em 3D, para jogar com a turma pelo navegador do celular ou do computador. Até 20 pessoas por mundo.

## Atualizar uma versão anterior

1. Descompacte o novo `torrao.zip`.
2. No GitHub, abra o repositório `torrao`, clique em **Add file** e em **Upload files**.
3. Arraste **todos** os arquivos de dentro da pasta e clique em **Commit changes**.
4. O Render publica sozinho em alguns minutos. O link, o banco de dados e os mundos continuam os mesmos.

## Publicar na internet

Você precisa de uma conta no GitHub (guarda os arquivos), uma no Render (deixa o jogo no ar) e uma no Neon (guarda os mundos). Os três têm plano gratuito. Os nomes dos botões podem mudar um pouco.

1. Descompacte `torrao.zip`.
2. No GitHub, crie um repositório chamado `torrao`, escolha enviar arquivos, arraste tudo o que está dentro da pasta e confirme.
3. No Neon, crie um projeto e copie o endereço de conexão (**connection string**), que começa com `postgresql://`. Ele funciona como uma senha: não mostre a ninguém nem coloque no GitHub.
4. No Render, clique em **New**, depois em **Web Service**, e conecte o repositório `torrao`. Preencha:
   - Language: `Node`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance Type: `Free`
5. Ainda no Render, em **Environment Variables**, crie a variável `DATABASE_URL` e cole o endereço do Neon.
6. Crie o serviço. O link do jogo termina em `.onrender.com`.

**Não pule o banco de dados.** Sem ele, no plano gratuito do Render, os mundos são apagados sempre que o servidor dorme ou reinicia. Para conferir, veja se aparece "Mundos salvos no banco de dados" nos registros (**Logs**) do Render.

No plano gratuito, o jogo dorme depois de 15 minutos sem ninguém e leva cerca de um minuto para acordar.

## Trocar o nome do jogo

No Render, abra o serviço, vá em **Environment**, crie a variável `NOME_DO_JOGO` com o nome novo e salve. Muda na tela inicial, na aba e no app instalado. O planeta inicial continua se chamando Torrão.

## Se a voz não conectar

A voz vai direto de um aparelho ao outro, e algumas redes de celular bloqueiam isso. Um serviço de TURN resolve: crie no Render as variáveis `TURN_URL`, `TURN_USUARIO` e `TURN_SENHA` com os dados do serviço.

## Testar no seu Wi-Fi

1. Instale o Node.js 18 ou mais novo no computador.
2. No terminal, dentro da pasta, rode `npm install` e depois `npm start`.
3. No celular, no mesmo Wi-Fi, abra o endereço que aparecer no terminal. Os mundos ficam na pasta `mundos`.

Para testar com duas pessoas no mesmo computador, abra a segunda em uma janela anônima.

## Como jogar

| Ação | Celular | Computador |
| --- | --- | --- |
| Andar | Arrastar do lado esquerdo | W A S D |
| Correr | Arrastar mais longe | Ctrl |
| Olhar | Arrastar do lado direito | Mouse |
| Quebrar, colocar | Botões | Clique esquerdo, direito |
| Atacar | Mesmo botão de Quebrar | Clique esquerdo |
| Trocar arma | Botão da espada, depois a arma | Q |
| Usar porta, baú e outros | Botão amarelo que aparece perto | R |
| Criar | Botão Criar, no alto | C |
| Mochila-foguete (fora do Torrão) | Segurar Pular no ar | Segurar espaço no ar |
| Montar | Botão Montar | G |
| Voar | Dois toques em Pular | Espaço duas vezes ou F |
| Trocar 1ª e 3ª pessoa | Botão da câmera | V |
| Escolher blocos | Barra de baixo | 1 a 6, E |

- **Viajar:** entre no foguete e escolha o planeta. Torrão é seguro. Lumi tem gravidade fraca. Caco e Fornalha têm monstros.
- **História:** 3 cristais e a Rainha Prisma na Lumi, 3 brasas e o Mestre Fornalho na Fornalha, 10 monstros e a Dona Louça no Caco. A seta amarela mostra o caminho.
- **Depois da história:** expedições sorteadas, cada vez mais difíceis, sem fim.
- **Fazenda:** quebre mato para achar sementes, coloque no capim ou na terra e espere cerca de 3 minutos. Use "Colher" e a planta nasce de novo. Cresce até com o jogo fechado.
- **Cozinha:** crie um fogão a lenha na bancada. Pamonha dá força, suco dá velocidade, bolo dá proteção, sopa enche a vida e o banquete dá tudo para a turma.
- **Moradores:** Dona Cida, Seu Nilo e Tico vivem perto das casas do Torrão (pontos rosa no minimapa). A Doutora Íris fica na Estação. Eles pedem favores e fazem trocas.
- **Domar:** dê 3 vezes a comida certa a um bicho solto (pontos verdes): milho para a capivara, morango para a ema, abóbora para a onça.
- **Carona:** chegue perto de um amigo montado e toque em "Pegar carona".
- **Estação:** a base da turma. O computador mostra projetos que todos pagam juntos e que ajudam todo mundo.
- **Voz:** toque no microfone. No menu, escolha entre detectar a voz, segurar para falar ou sempre aberto, e silencie uma pessoa ou todas. Até 10 pessoas. Precisa do endereço https, então não funciona no teste por Wi-Fi.
- **Materiais:** quebre troncos, pedras, terra e folhas da natureza. Cristal vem da Lumi, brasa da Fornalha e caco do planeta Caco ou dos monstros. Blocos colocados por alguém não dão material.
- **Criar:** comece por uma bancada (6 de madeira e 2 de pedra), coloque no chão e fique perto. Ela libera porta, baú, luminária, esteira, trampolim, picareta e armas.
- **Armas de longe:** estilingue, arco, lança-faísca, cajado de cristal, canhão de brasa, pistola laser e rifle laser.
- **Traje espacial:** aparece sozinho fora do Torrão, com mochila-foguete e pistola laser.
- **Níveis:** dão mais vida e força e liberam o jipe (2), o martelo (3), o lança-faísca (5) e a moto (7).
- Quem cria o mundo pode recomeçar as missões pelo menu, sem apagar as construções.
- **Instalar como app:** no Android, use o botão Instalar na tela inicial, quando aparecer, ou o menu do Chrome. No iPhone, toque em Compartilhar e em Adicionar à Tela de Início.
- O código de 5 letras é a chave do mundo: quem tem o código entra.
- Quem cria o mundo pode tirar pessoas e decidir se os outros constroem.
- A identidade de cada um fica no navegador. Se limpar os dados, a pessoa entra como nova, e quem criou o mundo perde o comando dele.

## Arquivos

- `mundo.js`: blocos, planetas, relevo e construções
- `aventura.js`: monstros, vida, missões e expedições
- `vila.js`: fazenda, comida, moradores, bichos e projetos
- `voz.js`: conversa por voz
- `oficina.js`: materiais, criação, portas e baús
- `visual.js`: roupas, armas, receitas, montarias e níveis
- `bonecos.js`: modelos 3D
- `jogo.js`, `malha.js`, `trabalho.js`: gráficos, controles, clima e física
- `server.js`: multiplayer e salvamento
- `licencas.txt`: licenças da Three.js e das fontes
