---
name: publicar-no-queres-games
description: Publica um jogo novo ou a atualização de um jogo no site queres.games (repositório deadnessus/queres-games, Cloudflare Pages), com capa, card, manuais e post no blog. Use quando pedirem para "subir", "publicar", "colocar no queres.games", "atualizar o jogo no site" ou "atualizar o blog".
---

# Publicar no queres.games

Leia antes o `CLAUDE.md` da raiz do repositório `queres-games` (mapa do site, tabela de jogos e regras).

## 0. Preparar os repositórios

- A sessão precisa do repositório `deadnessus/queres-games` e do repositório do jogo. Se faltar algum, adicione com `add_repo` (precisa de `push` no `queres-games`).
- Clone raso (`--depth 1`) só busca uma branch. Para o Git (e o hook de "unpushed commits") enxergar branches remotas novas, rode no clone:
  `git config --unset-all remote.origin.fetch; git config --add remote.origin.fetch '+refs/heads/*:refs/remotes/origin/*'; git fetch origin`
- **Sempre** atualize a `main` antes de começar (`git checkout main && git pull origin main`): outras sessões também publicam aqui.
- No repositório do jogo, traga a branch certa (ver tabela no CLAUDE.md; a Ilha Misteriosa usa `master`) e leia o que mudou: `git log`, mensagens completas (`git log --format='%h %s%n%b'`), `git diff --stat <último publicado> HEAD` e o diff do README.

## 1. Copiar os arquivos do jogo

- Copie **só o que o jogo usa** para `public/jogar/<slug>/`: `index.html`, CSS, JS, assets, `manifest.json`, ícones. Para a Ilha Misteriosa: `index.html style.css manifest.json icon.svg src/`.
- **Não copie**: `README.md`, `tools/`, `__pycache__/`, `.git`, pastas de teste, arquivos soltos fora do lugar (ex.: houve um `undefined/disc.png` por engano), nem `manual/` (PDFs vão em `public/manuais/`, passo 3).
- Ao atualizar, apague a pasta de código antiga antes de copiar (ex.: `rm -rf public/jogar/<slug>/src`) para não sobrar arquivo removido no original.
- **Ilha Selvagem não é cópia simples**: use `node scripts/atualizar-ilha-selvagem.mjs <ilha/>` (ver CLAUDE.md). Jogos 3D que importam bibliotecas de CDN devem ter a biblioteca guardada no próprio site (`vendor/`), sem sites externos.
- Não é preciso acrescentar contador nem telemetria no jogo: o `npm run build` injeta sozinho (`scripts/pos-build.mjs`; ver a seção **Telemetria** do CLAUDE.md). **Não** crie analytics próprio nem coloque `/telemetria.js` à mão. Cada pasta em `public/jogar/<slug>/` precisa ter `index.html`.
- **Grave a versão do jogo em TODA publicação (jogo novo ou atualização)**, depois de copiar os arquivos e com o repositório do jogo no commit certo:
  `node scripts/gravar-versao.mjs <slug> <pasta-do-jogo-dentro-do-repo-de-origem> --origem dono/repositorio`
  (ex.: `node scripts/gravar-versao.mjs invasao-estelar ../megamania --origem deadnessus/Megamania`). Cria `public/jogar/<slug>/versao.json` com o commit, e é essa versão que marca os números da telemetria (comparar antes e depois). Se o repositório do jogo tiver `qg-eventos.json` na raiz, a lista de eventos vai junto. **Não apague** o `versao.json` ao recopiar: apagar a pasta do jogo e copiar de novo exige rodar o comando de novo. Ilha Selvagem e Ginga já chamam esse comando dentro dos scripts `atualizar-*`. Se der aviso de "mudanças não commitadas", commite/estacione no jogo antes.
- Se você mexer em `public/telemetria.js`, aumente `VERSAO_TEL` em `scripts/pos-build.mjs`.
- Confira caminhos: precisam ser **relativos** (`src/x.js`, `./assets/...`), porque o jogo roda em `/jogar/<slug>/`.
- Confira `<meta charset="utf-8">` no começo do `index.html`; sem ele os acentos quebram ("BrasileirÃ£o"). O Brasileirão FIFA precisa dessa linha acrescentada.
- Se o script novo do jogo (ex.: `src/sites.js`) não estiver referenciado no `index.html` copiado, algo está errado.

## 1b. Rodar o verificador (sempre)

```
node modelo-jogos/skills/preparar-jogo-para-queres-games/verificar-jogo.mjs public/jogar/<slug>
```

Corrija os **ERROS** e mostre ao dono os **AVISOS** (fontes/CDN de fora, sem `viewport`, `alert`/`confirm`, chat, dado pessoal). Não publique com ERRO.

## 2. Testar o jogo localmente

Chromium e Playwright já vêm instalados (`require('playwright')`). Sirva a pasta e abra o jogo:

```
cd public/jogar/<slug> && (nohup python3 -m http.server 8140 >/dev/null 2>&1 & echo $! > /tmp/srv.pid)
# script Playwright: abrir a página, ouvir 'pageerror' e console 'error', clicar no início do jogo, tirar screenshot
kill $(cat /tmp/srv.pid)
```

Não use `pkill -f "http.server ..."` / `pgrep -f`: o padrão casa com o próprio comando e mata o shell. Guarde o PID e use `kill`.

Relate com honestidade o que foi testado (abriu sem erros) e o que não foi (mecânicas específicas, celular).

## 3. Card, capa e manuais

- **Card** em `src/content/jogos/<slug>.md` (a ordem e o destaque na página são automáticos pelos mais jogados; `ordem` e `destaque` só valem quando não há dados. A etiqueta **Novo!** aparece por 7 dias a partir do 1º post do jogo no blog, ou do campo opcional `lancamento: 2026-11-20`):

```
---
titulo: Nome do Jogo
descricao: "Texto curto. Use aspas se tiver dois-pontos: assim."
genero: "corrida em 3D"    # o que o jogo é, em poucas palavras, tirado da descrição (vai no título da página do jogo no Google)
status: jogavel            # ou em-desenvolvimento
autores: [jojo, bento]     # pergunte se não souber
ordem: 6
capa: /capas/<slug>.webp
cores: ['#3b2f8f', '#3ee6d0']   # degradê usado se não houver capa
url: /jogar/<slug>/
links:                     # opcional, aparece ao lado do botão Jogar
  - rotulo: Manual (PDF)
    url: /manuais/<slug>/Manual.pdf
---
```

- **Capa**: screenshot do jogo rodando (Playwright, de preferência `deviceScaleFactor: 2`), recortada e salva em 800×450 webp: `convert shot.png -crop LxA+X+Y +repage -resize 800x450! -quality 85 public/capas/<slug>.webp`. Olhe a imagem antes de usar. Jogo de celular em retrato: centralize o print sobre um degradê 800×450.
- **Capa também em .jpg** (é a imagem da prévia do link no WhatsApp e nas redes; sem ela, vai a .webp): `convert public/capas/<slug>.webp -quality 84 public/capas/<slug>.jpg` (ou Python/PIL). O título, a descrição e os dados para o Google da página do jogo entram sozinhos no build (ver **SEO** no CLAUDE.md); não edite os arquivos do jogo para isso.
- **Manuais**: PDFs em `public/manuais/<slug>/` e link no campo `links`. Se o jogo atualizou o manual, substitua os PDFs.

## 4. Post no blog (diário)

Toda publicação visível ganha um post em `src/content/blog/<slug-do-post>.md`:

```
---
titulo: "Nome do Jogo: o que mudou"
resumo: "Uma frase. Sempre entre aspas."
data: 2026-11-04T09:09:00-03:00
jogo: <slug-do-jogo>
---
```

- **Sempre entre aspas** `titulo` e `resumo`: dois-pontos sem aspas quebram o YAML e o build.
- `data` em horário de Brasília com `-03:00` (o site mostra as datas nesse fuso). Use o horário do commit do jogo convertido para Brasília; commits do Claude costumam estar em UTC.
- Voz: primeira pessoa do plural ("nós"/"a gente"), simples, para crianças e famílias.
- Seções: `## O que mudou`, `## Bug` (se houver), `## Dá para fazer agora?` (o que o jogador pode testar já; lembrar de recarregar sem cache se for atualização), `## O que vem a seguir` (só planos reais: README/roadmap; não prometa nada).
- Use só fatos de commits, README e telas do jogo. Se um post antigo ficou desatualizado, não reescreva: acrescente `## Atualização de <data>` com link para o post novo.
- Não conte bastidores (build que falhou, configuração do Cloudflare).
- Mudou o que se mede ou guarda sobre quem joga? Isso exige post claro, e confirmação do dono **antes do merge** (regra do público infantil).

## 5. Build, commit, PR e merge

```
npm install        # se node_modules não existir
npm run build      # tem que terminar com "Complete!"; erro de YAML aponta o arquivo e a linha
git checkout -b claude/<assunto>
git add -A && git commit   # mensagem em português, dizendo o commit de origem do jogo
git push -u origin claude/<assunto>
```

Depois, com as ferramentas do GitHub MCP: `create_pull_request` (base `main`) e `merge_pull_request` (método `merge`). Se o usuário pediu para "subir"/"publicar", o merge está autorizado; em mudanças de layout ou estrutura do site, mostre antes e pergunte.

Para mudanças de layout, rode `dist/` num servidor local e tire screenshots em 1280px e 390px; confira que não há rolagem lateral (`document.documentElement.scrollWidth > innerWidth`).

## 6. Depois de publicar

- Diga ao usuário: PR e merge feitos, o que entrou, o que foi testado e o que não foi, e que o Cloudflare publica em alguns minutos (se aparecer a versão antiga, recarregar sem cache ou aba anônima).
- Se publicou um jogo novo ou mudou a origem de um jogo, atualize a tabela de jogos no `CLAUDE.md`.
- Confira que `dist/telemetria-jogos.json` (gerado no build) mostra a versão nova do jogo (o log do build imprime `[pos-build] versões: ...`). Se aparecer `sem-versao` num jogo que você acabou de publicar, faltou gravar o `versao.json`.
