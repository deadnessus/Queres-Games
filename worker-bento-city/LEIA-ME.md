# Servidor online do Bento City

Um Worker do Cloudflare com Durable Objects: uma "sala" por código de 4 letras (**Com amigos**) e o **Live**, mundos sempre abertos para quem tem conta. É um **deploy separado do site** (o site é o projeto Pages `queres-games`).

## O que ele faz

- Só entra quem está **logado** na conta do site (cookie `qg_sessao`). O servidor lê, no mesmo banco D1 do site, as tabelas `sessoes` e `contas` (só leitura) para saber o apelido.
- O nome do jogador na cidade é **sempre o apelido da conta**. O nome que o navegador mandar é ignorado.
- **Não existe chat.** Só são repassadas as mensagens fixas do jogo: posição (`s`), veículo (`v`), veículo removido (`vdel`), buzina (`honk`) e visual (`look`), e as dos modos nas salas por código (`m`, `ma`). Qualquer outro tipo é descartado. **Cada mensagem é refeita pelo servidor** só com números e nomes curtos da lista do jogo (tipo de veículo, roupa, objeto): qualquer campo a mais ou texto é jogado fora. Mensagens com mais de 4 KB são descartadas, e cada jogador tem limite de cerca de 60 mensagens por segundo.
- **Com amigos**: entra quem tem o código (4 letras, sem 0/O/1/I). Até 16 jogadores por sala. A sala some **10 minutos depois** que o último jogador sai.
- **Live** (decisão do dono, 30/11/2026): qualquer pessoa **com conta** entra, sem código, num mundo com até **24 pessoas**. O Live 1 enche antes de abrir o Live 2 (e assim por diante). É a cidade normal, com os mesmos carros e pessoas, e todos veem o mesmo horário (o relógio vem do servidor). Para o celular ficar leve, cada um recebe tudo de quem está a até 400 m e, de quem está longe, 2 atualizações por segundo. Os modos de brincadeira ficam só nas salas por código.
- A mesma conta em outra aba derruba a conexão antiga. O servidor não guarda IP, nome real nem histórico.
- **Contador de quem está online**: o Diretório (Durable Object `Diretorio`) soma quantas pessoas há em cada sala e em cada mundo Live (cada um avisa a cada 30 s e quando alguém entra ou sai). Guarda só esses números, nada sobre quem é quem.

## Rotas (todas sob `/online/bento-city`)

| Rota | O que faz |
|---|---|
| `GET /saude` | `{ "ok": true, "banco": true }`. Serve para conferir se o Worker está no ar e enxerga o banco |
| `GET /total` | `{ "online": 37, "live": 30 }`: quantas pessoas estão online agora (Live e salas por código) e quantas no Live. Só números, não precisa de login |
| `POST /nova` | devolve `{ "codigo": "ABCD" }` (precisa de login) |
| `GET /sala/<CODIGO>?modo=criar` ou `?modo=entrar` | abre o WebSocket da sala (precisa de login) |
| `GET /live` | abre o WebSocket do Live; o servidor escolhe o mundo com vaga (precisa de login) |

## Plano grátis do Cloudflare e o freio do Live

A conta do Cloudflare está no **plano grátis**. Nele, os Durable Objects de **todos** os jogos online do site (Bento City, Fúria, Turbo Jojo, Infiltrados, Origines, Invasão Estelar) dividem, por dia:

- **100 mil pedidos**. Cada **20 mensagens** que chegam por WebSocket contam como 1 pedido (as que saem do servidor não contam);
- **13 mil GB-s de tempo ligado**: cada sala ou mundo com alguém dentro gasta uns 450 GB-s por hora (dá umas 28 horas de salas ocupadas por dia, somando todos os jogos).

Passou de um limite, o Cloudflare recusa o que passar até a cota recomeçar, **à meia-noite UTC (21h em Brasília)**: o online de todos os jogos para.

No Live, cada criança manda umas 10 mensagens por segundo andando e 1 por segundo parada (uns 1.000 a 1.800 pedidos por hora). A cota inteira daria umas 50 a 90 horas de Live por dia, somando todo mundo. Para o Live não gastar sozinho a cota dos outros jogos, ele tem um **freio diário**:

- A variável `LIVE_LIMITE_MENSAGENS` (texto, não é segredo) diz quantas mensagens o Live pode receber por dia. Sem ela, vale **1.400.000** (uns 70 mil pedidos, 70% da cota).
- Ao chegar no limite, o Live **não aceita gente nova** ("O Live descansou por hoje 😴 Ele volta às 21h"). Quem já está continua.
- Com 15% a mais, o Live **fecha**: cada um recebe o aviso e continua jogando Solo.
- Para mudar o limite: no Worker `bento-city-online`, **Settings**, **Variables and Secrets**, **Add**, tipo **Text**, nome `LIVE_LIMITE_MENSAGENS`. O `wrangler.jsonc` tem `keep_vars: true`, então a variável continua depois de cada deploy.
- No **plano pago** (Workers Paid, a partir de uns 5 dólares por mês; confira o preço atual no painel) não há esse teto diário: aí dá para aumentar bastante o limite.

## O que o dono do site precisa fazer no Cloudflare (uma vez)

Use o **navegador de um computador** (a tela do Cloudflare no celular esconde opções).

1. **Entre em** https://dash.cloudflare.com e escolha a conta.
2. **Abra Workers & Pages**: menu lateral, **Compute (Workers)**, **Workers & Pages**.
3. **Crie o Worker ligado ao GitHub**: botão **Create application** e escolha **Import a repository** (importar um repositório). Se o Cloudflare pedir, autorize o acesso ao GitHub; é o mesmo acesso que o site já usa.
4. **Escolha o repositório** `deadnessus/Queres-Games`.
5. **Preencha:**
   - **Project name** (nome do projeto): `bento-city-online`. O nome precisa ser **exatamente** o `name` do arquivo `worker-bento-city/wrangler.jsonc`.
   - **Production branch**: `main`.
   - Abra **Build configuration** (configuração de build) ou **Advanced** e preencha:
     - **Root directory** (diretório raiz): `worker-bento-city`
     - **Build command**: deixe vazio
     - **Deploy command**: `npx wrangler deploy`
6. Clique em **Save and Deploy**. O Cloudflare lê o `wrangler.jsonc` e configura sozinho: os Durable Objects `Sala` e `Diretorio` (este chegou com o Live, na migração `v2`), a ligação com o banco `queres-games` (nome `DB`) e a rota `queres.games/online/bento-city/*`.
7. **Confira o resultado do deploy.** Deve terminar em verde ("Success"). Se falhar, copie as últimas linhas do log e mande para quem está ajudando.
8. **Teste no navegador** abrindo `https://queres.games/online/bento-city/saude`. O esperado é: `{"ok":true,"banco":true}`.

### Se algo não bater

| O que aparece | O que significa | O que fazer |
|---|---|---|
| A página 404 do site (e não um JSON) | A rota não está ativa | No Worker `bento-city-online`: **Settings**, **Domains & Routes**, **Add**, **Route**, colocar `queres.games/online/bento-city/*` e a zona `queres.games` |
| `{"ok":true,"banco":false}` | O Worker não enxerga o banco | No Worker: **Settings**, **Bindings**, **Add**, **D1 database**, nome `DB`, banco `queres-games` |
| Erro no deploy falando de Durable Objects ou plano | O plano pode não incluir Durable Objects | Confira o plano da conta no Cloudflare (Durable Objects com SQLite têm uma parte grátis; confirme o limite atual) |
| Erro no deploy falando do nome | O nome do projeto é diferente do `name` do `wrangler.jsonc` | Renomeie o projeto para `bento-city-online` |

## Depois do deploy

Quando o `/saude` responder certo, avise quem está ajudando: aí o jogo com o online é publicado no site (a cópia em `public/jogar/bento-city/` e o `Bento-2`). Antes disso o site continua com o Bento City só offline.

## Testar localmente (sem Cloudflare)

```
cd worker-bento-city
npx wrangler@4 d1 execute queres-games --local --persist-to .wrangler/state --file <arquivo com as tabelas contas e sessoes e algumas contas de teste>
npx wrangler@4 dev --local --persist-to .wrangler/state --port 8787
```

O jogo aceita `?online=ws://localhost:8787/online/bento-city` na URL para falar com esse servidor local (só endereços `localhost`). Para testar o freio do Live, acrescente `--var LIVE_LIMITE_MENSAGENS:300` no `wrangler dev`.

## Limites conhecidos

- O servidor **confia nas mensagens de posição e veículos** que o jogo manda (o jogo é um sandbox, sem placar). Não há anti-trapaça.
- No Live entra qualquer pessoa com conta, inclusive quem a criança não conhece (decisão do dono). Continua sem chat e sem texto; carros de outros jogadores derrubam como nas salas por código.
- A conta de mensagens do freio fica na memória do mundo Live e vai ao Diretório a cada 30 s: se todos ficarem parados sem mandar nada, o mundo pode "dormir" e perder essa conta desde o último aviso (é pouco, porque o jogo manda ao menos 1 mensagem por segundo).
- O código de 4 letras tem cerca de 1 milhão de combinações. Quem sabe o código entra, e quem tenta códigos ao acaso só acha uma sala se acertar. Não há aprovação do dono da sala.
