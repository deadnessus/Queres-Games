// Os lugares do clube, desenhados em SVG a partir do que ele tem de pé: o estádio, o centro de treinamento e a camisa do ano.
// São desenhos genéricos, com as cores do clube: não copiam nenhum estádio, escudo nem uniforme de verdade.
import { luz } from './desenhos.js';

const PELE = ['#f3cf8e', '#c98d5a', '#8a5a3b'];
const faz = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
// Cor mais clara (q > 0) ou mais escura (q < 0), para as partes que ficam na sombra.
export function tom(cor, q) { const n = parseInt(cor.slice(1), 16), c = (x) => Math.round(q > 0 ? x + (255 - x) * q : x * (1 + q)); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((x) => c(x).toString(16).padStart(2, '0')).join(''); }

// ---------- estádio ----------
// O tamanho em cada nível da arquibancada (dados/estrutura.js). x: onde ela começa. filas: do anel de baixo. lados: atrás do gol, à esquerda e à direita. alto: filas do segundo anel.
const PORTE = [
  { x: 176, filas: 2, lados: [0, 0] },
  { x: 130, filas: 2, lados: [1, 0] },
  { x: 84, filas: 3, lados: [1, 0], teto: 'zinco' },
  { x: 84, filas: 3, lados: [1, 1], teto: 'zinco' },
  { x: 84, filas: 4, lados: [1, 1], teto: 'laje', camarote: true },
  { x: 84, filas: 3, lados: [1, 1], camarote: true, alto: 2 },
  { x: 84, filas: 3, lados: [1, 1], camarote: true, alto: 2, teto: 'coberto' },
  { x: 84, filas: 3, lados: [1, 1], camarote: true, alto: 3, teto: 'arena' },
];
const ORDEM = [0, 13, 6, 17, 3, 10, 15, 8, 1, 19, 5, 12, 9, 16, 2, 14, 7, 18, 4, 11]; // em que ordem as cadeiras enchem
function torcida(id, cores, cheio, y, extra = '') { // um pedaço que se repete: duas filas com dez lugares
  const roupa = [cores[0], '#ffffff', cores[1], cores[0], '#f3cf8e'], n = Math.max(2, Math.round(cheio * 20));
  return `<pattern id="${id}" width="170" height="30" x="6" y="${y}" patternUnits="userSpaceOnUse" ${extra}>${ORDEM.slice(0, n).map((k) => { const f = k % 10, l = k >= 10 ? 1 : 0; return `<circle cx="${5 + f * 17 + l * 7}" cy="${7 + l * 15}" r="4.6" fill="${roupa[(k * 7 + (k >> 2)) % 5]}"/>`; }).join('')}</pattern>`;
}
function refletor(x, topo, n) { // n: quantas lâmpadas por fila; duas filas a partir de seis
  const filas = n > 4 ? 2 : 1, q = n / filas, l = q * 11 + 5, a = filas * 11 + 7;
  return `<path d="M${x - 3} ${topo + 8}h6v${190 - topo}h-6z" fill="#56617a"/><rect x="${x - l / 2}" y="${topo}" width="${l}" height="${a}" rx="3" fill="#39435a"/>${faz(n, (i) => `<circle cx="${(x - l / 2 + 8 + (i % q) * 11).toFixed(1)}" cy="${topo + 9 + Math.floor(i / q) * 11}" r="4" fill="#fff3c4"/>`)}`;
}
const barraca = (x, w, cor, dentro) => `<path d="M${x} 168h${w}v20h-${w}z" fill="#f4ead6"/><path d="M${x + 3} 174h${w - 6}v7h-${w - 6}z" fill="#3b2b1a"/>${dentro}${faz(Math.round(w / 9), (i) => `<path d="M${x - 3 + i * ((w + 6) / Math.round(w / 9))} 161h${(w + 6) / Math.round(w / 9)}l0 8q-${(w + 6) / Math.round(w / 9) / 2} 5-${(w + 6) / Math.round(w / 9)} 0z" fill="${i % 2 ? '#fff' : cor}"/>`)}`;
const guindaste = '<g stroke="#e8a13a" stroke-width="3" fill="none"><path d="M452 164V22M462 164V22M452 150l10-14M462 150l-10-14M452 122l10-14M462 122l-10-14M452 94l10-14M462 94l-10-14M452 66l10-14M462 66l-10-14M452 38l10-14M462 38l-10-14"/><path d="M404 26h170M404 34h170M457 8 410 26M457 8l108 18M404 26l12 8 12-8 12 8 12-8M462 26l12 8 12-8 12 8 12-8 12 8 12-8 12 8 12-8 12 8"/></g><path d="M400 24h22v18h-22z" fill="#8a94aa"/><path d="M548 34v44" stroke="#c9d1e0" stroke-width="1.6"/><path d="M536 78h24v9h-24z" fill="#b5533c"/><path d="M449 34h16v14h-16z" fill="#c9862a"/>';
const cavalete = '<g><path d="M452 206l-6 20M520 206l6 20" stroke="#8a94aa" stroke-width="4"/><path d="M444 200h84v13h-84z" fill="#fff"/><path d="M444 200h12l-8 13h-4zM466 200h12l-8 13h-12zM488 200h12l-8 13h-12zM510 200h12l-8 13h-12z" fill="#e8742a"/><path d="M548 226l7-24 7 24z" fill="#e8742a"/><path d="M551 217h9l1.500 5h-12z" fill="#fff"/><path d="M543 226h24v4h-24z" fill="#c45a18"/></g>';

// gramado: o estado dele, de 0 a 100. cheio: quanto da arquibancada está ocupada, de 0 a 1. nivel, iluminacao, bar e loja: níveis das obras. obra: o que está sendo construído agora. letreiro: o nome do clube na placa.
export function estadio({ gramado = 70, noite = false, dono = null, nivel = 2, iluminacao = 0, bar = 0, loja = 0, cheio = 0.9, obra = null, letreiro = true } = {}) {
  const p = PORTE[nivel], cores = dono?.cores ?? ['#d9943a', '#d7263d'], placa = dono ? cores[0] : '#d9943a', letra = luz(placa) > 120 ? '#14264a' : '#fff', nome = letreiro ? dono?.nome.toUpperCase() ?? '' : '', k = noite ? 'n' : 'd';
  const g = gramado > 65 ? ['#4f9d4a', '#5bb055'] : gramado > 40 ? ['#7f9d45', '#8fae4f'] : ['#a8894a', '#b89a57'], ceu = noite ? ['#0f1d3d', '#2c4a86'] : ['#6fc3ea', '#cdeaf3'], [cadeira, sombra] = noite ? ['#182a50', '#0a1630'] : ['#1e3158', '#0c1a36'], cimento = nivel < 2 ? (noite ? '#6b7690' : '#aab2c2') : cadeira;
  const x0 = p.x, x1 = 600 - p.x, baixo = 160 - p.filas * 15 - 4, camarote = p.camarote ? 15 : 0, topo = baixo - 8 - camarote - (p.alto ? p.alto * 15 + 8 : 0), subida = 28 + (p.alto ? 14 : 0);
  const cobre = p.teto === 'coberto' || p.teto === 'arena', torres = cobre ? [] : iluminacao > 1 ? [40, 170, 430, 560] : [40, 560], lampadas = [3, 6, 8, 10][iluminacao], altura = Math.min(40, topo - 34);
  const lado = (dir) => { // atrás do gol, em perspectiva. O lado direito é o esquerdo no espelho
    const perto = topo - subida;
    return `<g ${dir ? 'transform="matrix(-1 0 0 1 600 0)"' : ''}><path d="M84 ${topo}L0 ${perto}V190L84 160z" fill="${cimento}"/><path d="M84 ${topo + 6}L0 ${perto + 10}V188L84 160z" fill="url(#gente-l${k})"/><path d="M84 ${topo}L0 ${perto}v9l84 ${topo - perto - 3}z" fill="${sombra}"/>
<path d="M84 160 0 188v36l84-38z" fill="${tom(placa, -0.22)}"/></g>`;
  };
  const gente = `${torcida('gente-' + k, cores, cheio, baixo + 3)}${torcida('gente-a' + k, cores, cheio * 0.92, topo + 9)}${torcida('gente-l' + k, cores, cheio * 0.95, 98, 'patternTransform="skewY(-17)"')}`;
  const tetoReto = (y, h, q) => `<path d="M${x0 - 4 + q} ${y - h}h${x1 - x0 + 8 - 2 * q}l${q} ${h}H${x0 - 4}z" fill="#c2c9d6"/><path d="M300 ${y - h}h${(x1 - x0) / 2 + 4 - q}l${q} ${h}H300z" fill="#a4adbd"/>${faz(17, (i) => `<path d="M${x0 + 6 + q / 2 + i * ((x1 - x0 - 12 - q) / 16)} ${y - h + 1}l${Math.round((i - 8) * 2)} ${h - 2}" stroke="#8b95a8" stroke-width="1.500"/>`)}`;
  const cobertura = p.teto === 'zinco' ? tetoReto(topo, 21, 18) : p.teto === 'laje' ? `<path d="M${x0 - 8} ${topo - 12}h${x1 - x0 + 16}v8l-10 5H${x0 + 2}l-10-5z" fill="#d7dce6"/><path d="M${x0 - 8} ${topo - 5}h${x1 - x0 + 16}l-10 6H${x0 + 2}z" fill="#8f99ad"/>${faz(6, (i) => `<path d="M${x0 + 40 + i * 70} ${topo + 1}v-20l34 8" fill="none" stroke="#8b95a8" stroke-width="2"/>`)}` : cobre ? `<path d="M-4 ${topo - subida - 26}Q300 ${topo - 34} 604 ${topo - subida - 26}V${topo - subida + 12}L516 ${topo + 3}H84L-4 ${topo - subida + 12}z" fill="${p.teto === 'arena' ? '#e9edf4' : '#c6cdd9'}"/><path d="M-4 ${topo - subida + 4}L84 ${topo - 4}h432l88-${subida - 8}v8L516 ${topo + 4}H84L-4 ${topo - subida + 13}z" fill="${p.teto === 'arena' ? cores[0] : '#8f99ad'}"/>${faz(13, (i) => `<path d="M${84 + i * 36} ${topo - 3}L${i * 50} ${topo - subida - 20 - Math.round(Math.sin((i / 12) * Math.PI) * 1)}" stroke="#9aa4b7" stroke-width="1.500"/>`)}${faz([5, 9, 17, 27][iluminacao], (i, n = [5, 9, 17, 27][iluminacao]) => `<circle cx="${(96 + (i * 408) / (n - 1)).toFixed(1)}" cy="${topo + 4}" r="${iluminacao > 2 ? 3.4 : 3}" fill="#fff3c4"/>`)}` : '';
  const telao = p.teto === 'arena' ? `<path d="M252 ${topo + 4}v7M348 ${topo + 4}v7" stroke="#39435a" stroke-width="3"/><rect x="236" y="${topo + 10}" width="128" height="30" rx="3" fill="#0b1428"/><rect x="240" y="${topo + 14}" width="120" height="22" fill="${tom(cores[0], -0.35)}"/><text x="300" y="${topo + 31}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="17" letter-spacing="2" fill="#fff">${dono?.sigla ?? 'GOL'}</text>` : '';
  const raios = noite ? torres.map((x) => `<path d="M${x} ${altura + 10}L${x < 300 ? x - 90 : x - 270} 260h360z" fill="#fff3c4" opacity="${0.05 + iluminacao * 0.012}"/>`).join('') : '';
  return `<svg class="estadio" viewBox="0 0 600 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="ceu-${k}" x2="0" y2="1"><stop stop-color="${ceu[0]}"/><stop offset="1" stop-color="${ceu[1]}"/></linearGradient>${gente}</defs>
<rect width="600" height="260" fill="url(#ceu-${k})"/>${noite ? '' : '<circle cx="520" cy="46" r="24" fill="#ffe08a"/><path d="M40 62c10-18 34-16 40-2 16-6 28 4 26 16H28c-4-8 4-14 12-14z" fill="#fff" opacity=".85"/>'}
<path d="M0 150c70-40 130-30 190-12s150-34 230-8 130 0 180-14v144H0z" fill="${noite ? '#1d3a4f' : '#7dbb86'}"/>${torres.map((x) => refletor(x, altura, lampadas)).join('')}
<path d="M0 186h600v74H0z" fill="${g[0]}"/>${[0, 2, 4, 6, 8].map((i) => `<path d="M${i * 66 + 10} 186h60l${(i - 4) * 9} 74h-78z" fill="${g[1]}"/>`).join('')}${gramado < 50 ? '<ellipse cx="180" cy="226" rx="30" ry="6" fill="#8a6a35"/><ellipse cx="420" cy="212" rx="22" ry="5" fill="#8a6a35"/>' : ''}
<path d="M0 206h600" stroke="#fff" stroke-width="2.500" opacity=".8"/><path d="M300 206v54" stroke="#fff" stroke-width="2.500" opacity=".8"/>
${p.alto ? `<path d="M${x0} ${topo}h${x1 - x0}v${p.alto * 15 + 8}H${x0}z" fill="${cadeira}"/><path d="M${x0} ${topo + 4}h${x1 - x0}v${p.alto * 15 + 2}H${x0}z" fill="url(#gente-a${k})"/>` : ''}
${p.camarote ? `<path d="M${x0} ${baixo - 8 - camarote}h${x1 - x0}v${camarote + 2}H${x0}z" fill="#d7dce6"/>${faz(18, (i) => `<rect x="${x0 + 6 + i * 23.5}" y="${baixo - 5 - camarote}" width="18" height="8" fill="${noite || i % 4 === 1 ? '#ffe5a0' : '#6d87b5'}"/>`)}` : ''}
<path d="M${x0} ${baixo - 6}h${x1 - x0}V162H${x0}z" fill="${cimento}"/><path d="M${x0} ${baixo - 6}h${x1 - x0}v7H${x0}z" fill="${nivel < 2 ? tom(cimento, -0.25) : sombra}"/><path d="M${x0 + 4} ${baixo + 1}h${x1 - x0 - 8}V160H${x0 + 4}z" fill="url(#gente-${k})"/>
${cobertura}${p.lados[0] ? lado(0) : ''}${p.lados[1] ? lado(1) : ''}${telao}
<path d="M${Math.min(x0, 130)} 160h${600 - 2 * Math.min(x0, 130)}v26H${Math.min(x0, 130)}z" fill="${placa}"/><path d="M${Math.min(x0, 130)} 160h${600 - 2 * Math.min(x0, 130)}v6H${Math.min(x0, 130)}z" fill="#fff" opacity=".28"/><text x="300" y="182" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="19" letter-spacing="3" fill="${letra}">${nome}</text>
${bar ? barraca(100 - bar * 2, 22 + bar * 9, '#d7263d', '') : ''}${loja ? barraca(478 - loja * 9, 24 + loja * 9, '#2f6fd0', '') : ''}${raios}${obra === 'arquibancada' ? guindaste : obra ? cavalete : ''}</svg>`;
}

// ---------- centro de treinamento ----------
// Um campo visto de lado: quatro cantos, a grama em faixas e as linhas.
function gramadoDoCT([ax, bx, y, cx, dx, z], cor, linha = '#fff') {
  const em = (q, k) => { const e = ax + (cx - ax) * k, d = bx + (dx - bx) * k; return [(e + (d - e) * q).toFixed(1), (y + (z - y) * k).toFixed(1)].join(' '); }; // q: da esquerda para a direita; k: do fundo para a frente
  return `<path d="M${em(0, 0)}L${em(1, 0)}L${em(1, 1)}L${em(0, 1)}z" fill="${cor[0]}"/>${[0, 2, 4, 6].map((i) => `<path d="M${em(i / 8, 0)}L${em((i + 1) / 8, 0)}L${em((i + 1) / 8, 1)}L${em(i / 8, 1)}z" fill="${cor[1]}"/>`).join('')}<path d="M${em(0.03, 0.06)}L${em(0.97, 0.06)}L${em(0.97, 0.94)}L${em(0.03, 0.94)}zM${em(0.5, 0.06)}L${em(0.5, 0.94)}M${em(0.03, 0.28)}L${em(0.15, 0.28)}L${em(0.15, 0.72)}L${em(0.03, 0.72)}M${em(0.97, 0.28)}L${em(0.85, 0.28)}L${em(0.85, 0.72)}L${em(0.97, 0.72)}" fill="none" stroke="${linha}" stroke-width="${z - y > 50 ? 2 : 1.2}" opacity=".85"/>`;
}
const CAMPOS = [[190, 500, 164, 128, 560, 244], [300, 402, 122, 282, 402, 150], [428, 530, 122, 436, 556, 150], [312, 390, 100, 304, 390, 115], [412, 492, 100, 414, 504, 115]], QUANTOS = [1, 1, 3, 4, 5];
const garoto = (x, y, cor, i) => `<g transform="translate(${x} ${y}) scale(${(y / 210).toFixed(2)})"><ellipse cx="0" cy="17" rx="7" ry="2" fill="#0003"/><path d="M-3 8v8M3 8v8" stroke="${PELE[i % 3]}" stroke-width="2.600"/><path d="M-5-3h10l2 5-3 1v6h-8V3l-3-1z" fill="${cor}"/><circle cx="0" cy="-7" r="4" fill="${PELE[i % 3]}"/><path d="M-4-8a4 4 0 0 1 8 0z" fill="#2a1c12"/></g>`;
const ONDE = [[250, 178], [330, 188], [410, 176], [470, 196], [220, 204], [300, 214], [390, 218], [500, 226], [190, 230], [345, 232]];
const PREDIO = [[56, 26, 1], [92, 40, 1], [120, 46, 1], [142, 70, 2], [164, 88, 2]]; // academia: largura, altura e andares de cada nível
function academiaDe(n, cor) {
  const [w, h, andares] = PREDIO[n], x = 18, y = 158 - h, janelas = Math.floor((w - 14) / 18);
  if (!n) return `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="#b89b77"/><path d="M${x - 5} ${y}l6-9h${w - 2}l6 9z" fill="#8b95a8"/><path d="M${x + 8} ${y + 8}h14v18h-14z" fill="#5a4630"/><path d="M${x + 34} 160h14M${x + 34} 156v8M${x + 48} 156v8M${x + 58} 164h10M${x + 58} 161v6M${x + 68} 161v6" stroke="#39435a" stroke-width="3" stroke-linecap="round"/>`;
  return `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="${n > 3 ? '#cfe0f2' : '#e9edf4'}"/><path d="M${x + w} ${y}l12 6v${h - 6}h-12z" fill="${n > 3 ? '#9fb9d6' : '#b9c1d3'}"/><path d="M${x - 3} ${y - 6}h${w + 6}v7h-${w + 6}z" fill="${cor}"/>${faz(andares, (a) => faz(janelas, (i) => `<rect x="${x + 9 + i * 18}" y="${y + 10 + a * 30}" width="${n > 3 ? 16 : 12}" height="${n > 3 ? 22 : 13}" fill="${(i + a) % 4 === 1 ? '#ffe5a0' : '#7fa3cc'}"/>`))}<path d="M${x + w - 24} 158v-19h15v19z" fill="#39435a"/>${n === 2 ? `<ellipse cx="${x + w + 26}" cy="156" rx="17" ry="5" fill="#7a8aa6"/><ellipse cx="${x + w + 26}" cy="155" rx="13" ry="3.400" fill="#8fd0ea"/>` : ''}${n > 3 ? `<path d="M${x + 24} ${y - 6}v-16" stroke="#56617a" stroke-width="3"/><path d="M${x + 12} ${y - 30}a14 14 0 0 0 22 10z" fill="#e9edf4" stroke="#8b95a8" stroke-width="1.500"/>` : ''}`;
}
// campos e academia: níveis das obras. garotos: quantos estão na base. obras: o que está em construção.
export function centro({ campos = 0, academia = 0, garotos = 0, dono = null, obras = [] } = {}) {
  const cor = dono?.cores[0] ?? '#d9943a', verde = ['#4f9d4a', '#5bb055'], terra = ['#b1874f', '#bd955d'];
  return `<svg class="estadio" viewBox="0 0 600 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="ceu-ct" x2="0" y2="1"><stop stop-color="#6fc3ea"/><stop offset="1" stop-color="#d8eef4"/></linearGradient></defs>
<rect width="600" height="260" fill="url(#ceu-ct)"/><circle cx="540" cy="44" r="22" fill="#ffe08a"/><path d="M250 50c10-18 34-16 40-2 16-6 28 4 26 16h-78c-4-8 4-14 12-14z" fill="#fff" opacity=".85"/><path d="M0 104c80-34 150-22 220-8s150-30 230-8 110 4 150-6v178H0z" fill="#7dbb86"/><path d="M0 122c90-14 200-10 300-12s220-8 300 2v148H0z" fill="#93c47d"/>
${campos > 2 ? `<path d="M556 116h34v40h-34z" fill="#e9edf4"/><path d="M553 110h40v7h-40z" fill="${cor}"/><rect x="562" y="122" width="9" height="9" fill="#7fa3cc"/><rect x="576" y="122" width="9" height="9" fill="#ffe5a0"/>` : ''}${CAMPOS.slice(0, QUANTOS[campos]).reverse().map((c) => gramadoDoCT(c, campos ? verde : terra, campos ? '#fff' : '#f3e4c8')).join('')}
${campos ? '' : '<ellipse cx="300" cy="222" rx="34" ry="6" fill="#8a6a35"/><ellipse cx="430" cy="190" rx="20" ry="4" fill="#8a6a35"/><path d="M196 172v-13h20v13" fill="none" stroke="#fff" stroke-width="2.500" transform="rotate(-5 206 166)"/>'}${academiaDe(academia, cor)}
${ONDE.slice(0, garotos).map(([x, y], i) => garoto(x, y, i % 2 && garotos > 3 ? dono?.cores[1] ?? '#fff' : cor, i)).join('')}${garotos ? '<circle cx="362" cy="206" r="3.600" fill="#fff" stroke="#10182c" stroke-width="1"/>' : ''}${obras.length ? `<g transform="translate(${obras.includes('academia') && !obras.includes('campos') ? -330 : 0} ${obras.includes('academia') && !obras.includes('campos') ? -34 : 6})">${cavalete}</g>` : ''}</svg>`;
}

// ---------- a camisa do ano ----------
const CORPO = 'M33 9 14 19 3 43l16 8 5-9v51h52V42l5 9 16-8L86 19 67 9C63 19 37 19 33 9z';
export function camisa(modelo, cores, sigla = '', px = 96, vez = '') { // vez: distingue duas camisas iguais na mesma tela
  const [a, b] = cores, id = 'camisa-' + (modelo ?? 'nada') + '-' + px + vez, gola = luz(a) > 150 && luz(b) > 150 ? '#39435a' : b;
  const pano = { listras: faz(5, (i) => `<path d="M${22 + i * 13} 5h6.500v92h-6.500z" fill="${b}"/>`), faixa: `<path d="M22 14 40 6l40 74v18H72z" fill="${b}"/>`, retro: `<path d="M0 50h100v5H0zM0 59h100v5H0z" fill="${b}"/><path d="M0 34l24 11-3 7L-2 41zM100 34 76 45l3 7 23-11z" fill="${b}"/>`,
    ousada: `<path d="M20 97 48 40 64 97zM60 97 84 52v45zM14 60 30 24l12 34zM50 34 70 6l14 40z" fill="${b}"/><path d="M36 97l14-30 12 30zM0 40 20 14l8 24zM72 40l10-24 20 30z" fill="${tom(luz(a) > 128 ? a : b, luz(a) > 128 ? -0.28 : 0.3)}"/><path d="M24 78l12-16 10 18z" fill="${tom(a, luz(a) > 128 ? -0.5 : 0.45)}"/>` }[modelo] ?? '';
  const corpo = modelo ? a : '#c3cadb';
  return `<svg class="camisa" width="${px}" height="${px}" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><path d="${CORPO}"/></clipPath></defs><path d="${CORPO}" fill="${corpo}"/><g clip-path="url(#${id})">${pano}<path d="M24 42v55M76 42v55" stroke="#0002" stroke-width="3"/><path d="M50 60c-8 14-6 26-2 40h54V40z" fill="#000" opacity=".07"/>${modelo ? `<path d="M0 36l25 13-5 8L-4 44zM100 36 75 49l5 8 24-13z" fill="${gola}"/>` : ''}</g>
${modelo ? `<path d="M33 9C37 19 63 19 67 9l${modelo === 'retro' ? '-5-3-12 14L38 6' : '-4-2c-4 8-22 8-26 0'}z" fill="${gola}"/><path d="M58 28h13v9c0 5-4 8-6.500 9.500C62 45 58 42 58 37z" fill="#fff" stroke="#8e98ad" stroke-width="1"/><text x="64.500" y="38" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="7.500" fill="#14264a">${px > 120 ? sigla : ''}</text>` : '<text x="50" y="68" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="40" fill="#56607a">?</text>'}<path d="${CORPO}" fill="none" stroke="#8e98ad" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
// A loja: a camisa no manequim e, conforme a loja cresce, mais prateleiras.
export function vitrine({ modelo = null, dono, loja = 0 }) {
  const uma = (x, y, px) => camisa(modelo, dono.cores, dono.sigla, px, '-' + x).replace('<svg ', `<svg x="${x}" y="${y}" `), pilha = (x, y) => faz(4, (i) => `<path d="M${x} ${y - i * 9}h48q4 0 4-4t-4-4h-48q-4 0-4 4t4 4z" fill="${modelo ? dono.cores[i % 2] : '#8b95a8'}" stroke="#0003"/>`);
  const estante = (x) => `<path d="M${x} 118h112v6h-112zM${x} 196h112v6h-112z" fill="#56617a"/>${pilha(x + 6, 116)}${pilha(x + 58, 116)}${uma(x + 28, 134, 58)}`;
  return `<svg class="estadio" viewBox="0 0 600 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><radialGradient id="foco" cx=".5" cy=".42" r=".62"><stop stop-color="#54699c"/><stop offset="1" stop-color="#16233f"/></radialGradient></defs><rect width="600" height="260" fill="url(#foco)"/><path d="M0 214h600v46H0z" fill="#0f1a31"/><path d="M0 214h600v3H0z" fill="#33415f"/>
${[210, 300, 390].map((x) => `<path d="M${x - 7} 0h14l4 14h-22z" fill="#0b1428"/><path d="M${x - 10} 14h20l${(300 - x) / 3 + 46} 200h-112z" fill="#fff3c4" opacity=".06"/>`).join('')}<ellipse cx="300" cy="224" rx="78" ry="11" fill="#22304f"/><path d="M297 196h6v26h-6z" fill="#8b95a8"/>
${loja ? estante(44) + estante(444) : ''}${uma(211, 24, 178)}</svg>`;
}
