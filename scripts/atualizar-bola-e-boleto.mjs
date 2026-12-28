// Copia o Bola & Boleto para public/jogar/bola-e-boleto/ e põe o servidor da liga online no Worker do Fúria.
//
// Uso:  node scripts/atualizar-bola-e-boleto.mjs <pasta-do-repositorio-football-simulator>
//   (repositório deadnessus/football-simulator, branch claude/determined-johnson-2gfohw ou a que o substituir)
//
// O que faz:
//  - copia index.html, style.css, icone.svg, fonts/ e src/ (nada de docs/, tests/, tools/, servidor/, .claude/ nem README);
//  - src/ vira src-<commit>/ e o style.css ganha ?v=<commit>: o Cloudflare manda o navegador guardar JS e CSS por 4 h,
//    e sem isso uma atualização misturaria arquivos novos com antigos;
//  - roda o servidor/instalar.mjs do jogo, que copia o servidor para worker-furia/src/bola-e-boleto.js (na primeira vez,
//    também põe a rota no index.js e a ligação, a migração e a rota no wrangler.jsonc). Jogo e servidor usam as mesmas
//    regras, então vão sempre juntos.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gravarVersao } from './gravar-versao.mjs';

const origem = resolve(process.argv[2] || '');
if (!process.argv[2] || !existsSync(join(origem, 'src/main.js')) || !existsSync(join(origem, 'servidor/instalar.mjs'))) {
  console.error('Uso: node scripts/atualizar-bola-e-boleto.mjs <pasta do repositório football-simulator>');
  process.exit(1);
}
const site = join(dirname(fileURLToPath(import.meta.url)), '..');
const destino = join(site, 'public/jogar/bola-e-boleto');
const commit = execFileSync('git', ['-C', origem, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim().slice(0, 7);

let html = readFileSync(join(origem, 'index.html'), 'utf8').replace(/<meta name="claude:search"[^>]*>\n?/, ''); // só serve na prévia do Claude
const trocar = (de, para) => { if (html.split(de).length !== 2) throw new Error(`não achei ${de} no index.html; o jogo mudou?`); html = html.replace(de, para); };
trocar('src="src/main.js"', `src="src-${commit}/main.js"`);
trocar('href="style.css"', `href="style.css?v=${commit}"`);
const externos = html.match(/https?:\/\/(?!www\.w3\.org)[^"'\s)]+/g);
if (externos) throw new Error('há endereços de outros sites no index.html: ' + externos.join(', '));

rmSync(destino, { recursive: true, force: true }); // tudo nesta pasta vem do jogo
mkdirSync(destino, { recursive: true });
for (const f of ['style.css', 'icone.svg', 'fonts']) cpSync(join(origem, f), join(destino, f), { recursive: true });
cpSync(join(origem, 'src'), join(destino, `src-${commit}`), { recursive: true });
writeFileSync(join(destino, 'index.html'), html);
console.log('[bola-e-boleto] jogo copiado para', destino);

console.log('[bola-e-boleto] servidor da liga (worker-furia):\n' + execFileSync(process.execPath, [join(origem, 'servidor/instalar.mjs'), site], { encoding: 'utf8' }).trim());

// Grava de qual commit veio esta cópia. Ver scripts/gravar-versao.mjs.
gravarVersao('bola-e-boleto', origem, { origem: 'deadnessus/football-simulator' });
