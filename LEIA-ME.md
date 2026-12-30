# Torrão

Mundo de blocos em 3D para explorar e construir com a turma pelo navegador do celular ou do computador. Até 20 pessoas por mundo.

Esta é a etapa 1: exploração, construção e multiplayer. Os blocos são livres e sem limite de quantidade.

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
| Voar | Dois toques em Pular | Espaço duas vezes ou F |
| Trocar 1ª e 3ª pessoa | Botão da câmera | V |
| Escolher blocos | Barra de baixo | 1 a 6, E |

- O código de 5 letras é a chave do mundo: quem tem o código entra.
- Quem cria o mundo pode tirar pessoas e decidir se os outros constroem.
- A identidade de cada um fica no navegador. Se limpar os dados, a pessoa entra como nova, e quem criou o mundo perde o comando dele.

## Arquivos

- `mundo.js`: blocos, relevo, árvores e construções
- `jogo.js`: gráficos, controles e física
- `server.js`: multiplayer e salvamento
- `licencas.txt`: licenças da Three.js e das fontes
