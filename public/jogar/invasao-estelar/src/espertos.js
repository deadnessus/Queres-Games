// Etapa D (issue #34): monstros mais espertos. Papéis no grupo (atirador, escudeiro, batedor), ataques em dupla,
// reações (desviar do laser, recuar ferido, raiva quando o vizinho cai), elites de armadura dourada e o mini-chefão.
// Sem tela nem canvas (testado com node --test). Os números ficam em dados.js (ESPERTOS, espertosDaFase).
// Só vale no modo normal com 1 piloto (espertosLigados): o Recruta, o esquadrão e o duelo ficam como estão, com o
// mesmo sorteio de antes. Todo ataque novo avisa antes, como os de sempre.
import * as L from './logica.js?v=20';
import { ESPERTOS, AMEACA, espertosDaFase } from './dados.js?v=20';
import { novoTiro } from './tiros.js?v=20';

const E = ESPERTOS;
export const RAIO_MINI = E.mini.raio;
const ATACA_ATE = 400; // a mesma altura de inimigos.js: abaixo disso ninguém começa um ataque

export const espertosLigados = (p) => p.modo === 'normal' && p.pilotos === 1;

const sortear = (p, [a, b]) => a + p.rand() * (b - a);
const suave = (k) => k * k * (3 - 2 * k);

// O que um ataque da etapa D reserva dos tiros na tela (o limite de tiros inimigos de cada onda).
export function custoEsperto(a) {
  if (a.esperto === 'leque') return E.mini.leque.tiros;
  if (a.esperto === 'raios') return 2;
  return 1; // mira do atirador, tiro do batedor e cada um da dupla
}

// Pontos de um monstro derrubado, em "naves" da onda (o servidor usa os mesmos números para o limite).
export const valorDaNave = (n) => (n.mini ? E.mini.pontos : n.elite ? E.elite.pontos : 1);

/* ---------- começo da onda ---------- */

// A onda que vai começar: o que a etapa D põe nela. A onda do mini-chefão vem com menos monstros comuns.
export function ajustarOnda(p, o) {
  o.espertos = espertosLigados(p) ? espertosDaFase(o.fase) : null;
  if (o.espertos && o.espertos.mini) o.naves = Math.min(o.naves, E.mini.escolta);
}

// Os monstros da onda já estão no lugar: escolhe os papéis, a elite e põe o mini-chefão. `novaNave` vem de
// inimigos.js (para este arquivo não depender dele).
export function prepararEspertos(p, novaNave) {
  const o = p.onda;
  const e = o.espertos;
  p.duplaT = 0;
  if (!e) return;
  p.duplaT = sortear(p, E.dupla.espera) * 0.6; // a primeira dupla vem um pouco antes
  const livres = p.naves.filter((n) => !n.filhote);
  const tirar = (preferidos) => {
    let lista = livres.filter(preferidos);
    if (!lista.length) lista = livres;
    if (!lista.length) return null;
    const n = lista[Math.floor(p.rand() * lista.length)];
    livres.splice(livres.indexOf(n), 1);
    return n;
  };
  const ultimaFila = Math.floor((o.naves - 1) / 4);
  // atirador: da fileira de trás (lá em cima); escudeiro: do meio, com vizinhos dos dois lados; batedor: da frente
  for (let k = 0; k < e.atiradores; k++) {
    const n = tirar((x) => x.i < 4);
    if (n) { n.papel = 'atirador'; n.papelT = sortear(p, [1.6, 3.2]) + k * 1.8; }
  }
  for (let k = 0; k < e.escudeiros; k++) {
    const n = tirar((x) => Math.floor(x.i / 4) === Math.min(1, ultimaFila) && (x.i % 4 === 1 || x.i % 4 === 2));
    if (n) { n.papel = 'escudeiro'; n.papelT = sortear(p, [0.8, 1.8]); }
  }
  for (let k = 0; k < e.batedores; k++) {
    const n = tirar((x) => Math.floor(x.i / 4) === ultimaFila);
    if (n) { n.papel = 'batedor'; n.papelT = sortear(p, [3, 5]) + k * 2.5; }
  }
  // a elite derrubada não volta se a onda recomeçar (o servidor conta 1 por onda); na caçada da campanha (`elites`,
  // campanha.js) vêm várias, e todas voltam se a onda recomeçar
  if (e.elite && (p.campanha || p.eliteVencida !== o.fase)) {
    for (let k = 0; k < (e.elites || 1); k++) {
      const n = tirar(() => true);
      if (!n) break;
      n.elite = true;
      n.vida += E.elite.vidaExtra;
    }
  }
  if (e.mini && p.miniVencido !== o.fase) {
    const m = novaNave(p.naves.length, p.naves.length + 1, L.LARGURA / 2, 150, o.tipo);
    m.mini = true;
    m.escudo = false;
    m.vida = Math.round((E.mini.vida + E.mini.vidaPorVolta * o.volta) * (1 + AMEACA.vidaDoChefePorNivel * p.ameaca));
    m.vidaMax = m.vida;
    m.miniT = sortear(p, [1.6, 2.4]);
    m.miniProximo = p.rand() < 0.5 ? 'leque' : 'raios';
    m.x = L.LARGURA / 2;
    m.y = -90;
    p.naves.push(m);
    p.eventos.push({ tipo: 'mini', x: m.x, y: 120, nave: m.tipo });
  }
}

/* ---------- movimento ---------- */

// O mini-chefão anda sozinho (não segue o padrão da onda): desce do alto e passeia devagar de um lado para o outro.
function posicaoDoMini(p) {
  const alvoX = L.LARGURA / 2 + Math.sin(p.tm * 0.42) * 92;
  const alvoY = 150 + p.descida * 0.45 + Math.sin(p.tm * 0.9) * 9;
  const a = L.clamp((p.tempoFase - 0.5) / 1.6, 0, 1);
  const e = 1 - (1 - a) ** 3;
  return { x: alvoX, y: -90 + (alvoY + 90) * e };
}

// Para onde o batedor vai: na frente da nave, para o lado em que ela anda (parada, para o lado com mais espaço).
function alvoDoBatedor(p, m) {
  const jx = L.alvoX(p);
  if (Math.abs(p.vx) > 30) m.dir = Math.sign(p.vx);
  return L.clamp(jx + m.dir * E.batedor.frente, 40, L.LARGURA - 40);
}

// Posição de quem não segue o padrão agora: o mini-chefão e o batedor descendo, esperando e voltando.
// `padrao` é onde o padrão da onda poria a nave. Devolve null para quem segue o padrão.
export function posicaoEsperta(p, n, padrao, de) {
  if (n.mini) return posicaoDoMini(p);
  const m = n.missao;
  if (!m) {
    if (n.papel === 'atirador') padrao.y -= E.atirador.recuo; // fica no fundo do grupo
    return null;
  }
  const B = E.batedor;
  const altura = B.altura;
  if (m.fase === 'aviso') return null;
  if (m.fase === 'desce') {
    const u = suave(L.clamp(1 - m.t / B.desce, 0, 1));
    m.ax = alvoDoBatedor(p, m);
    return { x: m.sx + (m.ax - m.sx) * u + Math.sin(u * Math.PI) * 30 * m.dir, y: m.sy + (altura - m.sy) * u };
  }
  if (m.fase === 'fica') {
    const alvo = alvoDoBatedor(p, m);
    const passo = 130 * de;
    m.ax += L.clamp(alvo - m.ax, -passo, passo);
    return { x: m.ax, y: altura + Math.sin(p.tempoFase * 5) * 5 };
  }
  // sobe: volta para o lugar dele no padrão
  const u = suave(L.clamp(1 - m.t / B.sobe, 0, 1));
  return { x: m.ax + (padrao.x - m.ax) * u, y: altura + (padrao.y - altura) * u };
}

// Desvios curtos por cima do padrão: o salto de lado para fugir do laser e o recuo de quem foi ferido.
export function ajustarDesvio(n, de) {
  if (n.esquiva) {
    n.ox += (n.esquiva.dx - n.ox) * Math.min(1, de * 22);
    n.esquiva.t -= de;
    if (n.esquiva.t <= 0) n.esquiva = null; // depois volta aos poucos para o padrão (inimigos.js, desviar)
  }
  if (n.recuo > 0) n.oy += (-E.recuo.altura - n.oy) * Math.min(1, de * 9);
}

/* ---------- reações ---------- */

// Antes de os lasers andarem: quem vê um laser chegando pode saltar de lado (só nas voltas mais altas).
export function desviarDosLasers(p) {
  const e = p.onda.espertos;
  if (!e || !e.desvio || !p.tiros.length) return;
  const D = E.desvio;
  for (const t of p.tiros) {
    for (const n of p.naves) {
      if (!n.vivo || n.mini || n.filhote || n.missao || n.investida || n.recuo > 0 || n.esquivaEspera > 0) continue;
      if (n.ataque && n.ataque.fase === 'raio') continue;
      const dy = t.y - n.y;
      if (dy < D.perto[0] || dy > D.perto[1] || Math.abs(t.x - n.x) > L.RAIO_NAVE + 3) continue;
      if (p.rand() >= e.desvio) {
        n.esquivaEspera = 1; // não conseguiu: tenta de novo só daqui a um tempo
        continue;
      }
      let lado = n.x === t.x ? (p.rand() < 0.5 ? -1 : 1) : Math.sign(n.x - t.x);
      if (n.x + lado * D.distancia < 30 || n.x + lado * D.distancia > L.LARGURA - 30) lado = -lado;
      n.esquiva = { dx: lado * D.distancia, t: 0.5 };
      n.esquivaEspera = D.espera;
      p.eventos.push({ tipo: 'esquiva', x: n.x, y: n.y, dx: lado * D.distancia, nave: n.tipo });
    }
  }
}

// Um laser acertou um monstro. O escudo do escudeiro segura o tiro (devolve true: o monstro não perde vida).
export function protecaoSegurou(p, n) {
  if (n.protecao == null) return false;
  n.protecao = null;
  n.flash = 0.09;
  p.eventos.push({ tipo: 'protecao_quebrou', x: n.x, y: n.y, nave: n.tipo });
  return true;
}

// Ferido e ainda de pé: recua um pouco e desiste do ataque que estava avisando.
export function aoFerir(p, n) {
  const e = p.onda.espertos;
  if (!e || !e.recuo || n.mini) return;
  n.recuo = E.recuo.seg;
  if (n.ataque && n.ataque.fase !== 'raio') n.ataque = null;
}

// Um monstro saiu da onda (derrubado ou porque bateu na nave): os escudos do escudeiro somem, e a elite e o
// mini-chefão derrubados não voltam se a onda recomeçar. `peloLaser`: os vizinhos ficam com raiva.
export function aoMorrer(p, nave, peloLaser) {
  const e = p.onda.espertos;
  if (!e) return;
  if (nave.mini) p.miniVencido = p.fase;
  if (nave.elite) p.eliteVencida = p.fase;
  if (nave.papel === 'escudeiro') {
    for (const n of p.naves) {
      if (n.vivo && n.protecao === nave.i) {
        n.protecao = null;
        p.eventos.push({ tipo: 'protecao_some', x: n.x, y: n.y, nave: n.tipo });
      }
    }
  }
  if (!peloLaser || !e.raiva || nave.filhote) return;
  const R = E.raiva;
  let algum = false;
  for (const n of p.naves) {
    if (!n.vivo || n.mini || n.filhote || n === nave) continue;
    if (Math.hypot(n.x - nave.x, n.y - nave.y) > R.alcance) continue;
    n.raiva = R.seg;
    algum = true;
  }
  if (algum) p.eventos.push({ tipo: 'raiva', x: nave.x, y: nave.y, nave: nave.tipo });
}

// Quanto o monstro ataca, comparado com o normal (elite e raiva). Quem está recuando, com papel ou é o mini-chefão
// não entra no sorteio comum de ataques (eles têm os ataques próprios).
export function forcaDoAtaque(n) {
  return (n.elite ? E.elite.chance : 1) * (n.raiva > 0 ? E.raiva.chance : 1);
}
export const foraDoSorteio = (n) => Boolean(n.papel || n.mini || n.recuo > 0);

// O mini-chefão pronto para atacar tem a vez: os outros não começam ataques até o dele começar (assim o ataque dele
// não se soma a uma chuva de tiros dos outros).
export const vezDoMini = (p) => p.tempoFase >= 2.2
  && p.naves.some((n) => n.mini && n.vivo && !n.ataque && n.miniT <= 0 && podeAtacar(n));

/* ---------- papéis, dupla e mini-chefão ---------- */

function vizinhoSemEscudo(p, esc) {
  let melhor = null;
  let perto = E.escudeiro.alcance;
  for (const n of p.naves) {
    if (!n.vivo || n === esc || n.filhote || n.mini || n.protecao != null) continue; // o mini-chefão não ganha escudo
    const d = Math.hypot(n.x - esc.x, n.y - esc.y);
    if (d < perto) { perto = d; melhor = n; }
  }
  return melhor;
}

const protegidosPor = (p, esc) => p.naves.reduce((s, n) => s + (n.vivo && n.protecao === esc.i ? 1 : 0), 0);
const podeAtacar = (n) => n.y >= 40 && n.y <= ATACA_ATE;

// Escudeiro: carrega e dá um escudo ao vizinho mais perto (até `protegidos` ao mesmo tempo).
function escudeiro(p, n, de) {
  const S = E.escudeiro;
  if (n.carga) {
    n.carga.t -= de;
    if (n.carga.t > 0) return;
    const alvo = p.naves.find((x) => x.i === n.carga.alvo);
    n.carga = null;
    n.papelT = sortear(p, S.espera);
    if (alvo && alvo.vivo && alvo.protecao == null) {
      alvo.protecao = n.i;
      p.eventos.push({ tipo: 'protecao', x: alvo.x, y: alvo.y, x2: n.x, y2: n.y, nave: alvo.tipo });
    }
    return;
  }
  n.papelT -= de;
  if (n.papelT > 0) return;
  const max = S.protegidos[Math.min(1, p.onda.volta)];
  const alvo = protegidosPor(p, n) < max ? vizinhoSemEscudo(p, n) : null;
  if (!alvo) {
    n.papelT = 0.8;
    return;
  }
  n.carga = { t: S.carga, alvo: alvo.i };
  p.eventos.push({ tipo: 'carga', x: n.x, y: n.y, x2: alvo.x, y2: alvo.y, nave: n.tipo });
}

// Batedor: avisa, desce na frente da nave, dá um tiro e volta para o grupo.
function batedor(p, n, de, ocupados) {
  const B = E.batedor;
  const m = n.missao;
  if (!m) {
    n.papelT -= de;
    if (n.papelT > 0 || n.ataque || n.recuo > 0 || !podeAtacar(n)) return ocupados;
    const jx = L.alvoX(p);
    n.missao = { fase: 'aviso', t: B.aviso, dir: Math.abs(p.vx) > 30 ? Math.sign(p.vx) : jx < L.LARGURA / 2 ? 1 : -1, atirou: false };
    p.eventos.push({ tipo: 'batedor', x: n.x, y: n.y, nave: n.tipo });
    return ocupados;
  }
  m.t -= de;
  if (m.fase === 'fica' && !m.atirou && m.t < B.fica - 0.25 && !n.ataque && !(n.recuo > 0) && ocupados + 1 <= p.onda.maxDisparos) {
    m.atirou = true;
    n.ataque = { fase: 'aviso', t: B.aviso, total: B.aviso, x: n.x, esperto: 'batedor' };
    p.eventos.push({ tipo: 'aviso', x: n.x, y: n.y, tiro: 'reto' });
    ocupados += 1;
  }
  if (m.t > 0) return ocupados;
  if (m.fase === 'aviso') {
    m.fase = 'desce';
    m.t = B.desce;
    m.sx = n.x;
    m.sy = n.y;
    m.ax = n.x;
  } else if (m.fase === 'desce') {
    m.fase = 'fica';
    m.t = B.fica;
  } else if (m.fase === 'fica') {
    if (n.ataque) m.t = 0.05; // espera o tiro sair antes de voltar
    else {
      m.fase = 'sobe';
      m.t = B.sobe;
    }
  } else {
    n.missao = null;
    n.ox = 0;
    n.oy = 0;
    n.papelT = sortear(p, B.espera);
  }
  return ocupados;
}

// Atirador: começa a mirar (a linha segue a nave e depois trava; inimigos.js, atualizarAtaques).
function atirador(p, n, de, ocupados) {
  n.papelT -= de;
  if (n.papelT > 0 || n.ataque || n.recuo > 0 || !podeAtacar(n) || ocupados + 1 > p.onda.maxDisparos) return ocupados;
  n.ataque = { fase: 'mira', t: E.atirador.mira, total: E.atirador.mira, x: L.alvoX(p), esperto: 'mira', travou: false };
  n.papelT = sortear(p, E.atirador.espera[Math.min(1, p.onda.volta)]);
  p.eventos.push({ tipo: 'mira', x: n.x, y: n.y, nave: n.tipo });
  return ocupados + 1;
}

// Dupla: dois monstros, um de cada lado da nave, avisam juntos.
function tentarDupla(p, ocupados) {
  const D = E.dupla;
  if (ocupados + 2 > p.onda.maxDisparos) return false;
  const jx = L.alvoX(p);
  const livre = (n) => n.vivo && !n.papel && !n.mini && !n.filhote && !n.ataque && !n.investida && !(n.recuo > 0)
    && n.y >= 60 && n.y <= 360;
  const esq = p.naves.filter((n) => livre(n) && n.x < jx - 40);
  const dir = p.naves.filter((n) => livre(n) && n.x > jx + 40);
  if (!esq.length || !dir.length) return false;
  const a = esq[Math.floor(p.rand() * esq.length)];
  const b = dir[Math.floor(p.rand() * dir.length)];
  if (b.x - a.x < D.separacao) return false;
  a.ataque = { fase: 'aviso', t: D.aviso, total: D.aviso, x: a.x, esperto: 'dupla', par: b.i };
  b.ataque = { fase: 'aviso', t: D.aviso, total: D.aviso, x: b.x, esperto: 'dupla', par: a.i };
  p.eventos.push({ tipo: 'dupla', x: a.x, y: a.y, x2: b.x, y2: b.y });
  return true;
}

// Mini-chefão: os 2 ataques próprios, um de cada vez, revezando.
function mini(p, n, de, ocupados) {
  if (n.ataque || p.tempoFase < 2.2) return ocupados;
  n.miniT -= de;
  if (n.miniT > 0 || !podeAtacar(n)) return ocupados;
  const qual = n.miniProximo;
  const custo = qual === 'leque' ? E.mini.leque.tiros : 2;
  if (ocupados + custo > p.onda.maxDisparos + E.mini.folga) return ocupados;
  n.miniProximo = qual === 'leque' ? 'raios' : 'leque';
  n.miniT = sortear(p, E.mini.espera) / Math.max(1, p.onda.acel);
  if (qual === 'leque') {
    n.ataque = { fase: 'aviso', t: E.mini.leque.aviso, total: E.mini.leque.aviso, x: n.x, esperto: 'leque' };
  } else {
    // dois raios: um onde a nave está e outro para onde ela vai (parada, para o lado com mais espaço)
    const jx = L.alvoX(p);
    const R = E.mini.raios;
    let lado = Math.abs(p.vx) > 30 ? Math.sign(p.vx) : jx < L.LARGURA / 2 ? 1 : -1;
    if (jx + lado * R.distancia < 24 || jx + lado * R.distancia > L.LARGURA - 24) lado = -lado;
    n.ataque = { fase: 'aviso', t: R.aviso, total: R.aviso, x: L.clamp(jx, 24, L.LARGURA - 24), x2: jx + lado * R.distancia, esperto: 'raios' };
  }
  p.eventos.push({ tipo: 'mini_aviso', x: n.x, y: n.y, ataque: qual, nave: n.tipo });
  return ocupados + custo;
}

// A cada passo (depois da entrada da onda, nas ondas em que os inimigos atiram): relógios, papéis, dupla e o
// mini-chefão. `ocupados`: tiros na tela mais os reservados. Devolve os ocupados depois das reservas novas.
export function pensarEspertos(p, de, ocupados) {
  const e = p.onda.espertos;
  if (!e) return ocupados;
  for (const n of p.naves) {
    if (!n.vivo) continue;
    if (n.raiva > 0) n.raiva = Math.max(0, n.raiva - de);
    if (n.recuo > 0) n.recuo = Math.max(0, n.recuo - de);
    if (n.esquivaEspera > 0) n.esquivaEspera = Math.max(0, n.esquivaEspera - de);
    if (n.mini) ocupados = mini(p, n, de, ocupados);
    else if (n.papel === 'atirador') ocupados = atirador(p, n, de, ocupados);
    else if (n.papel === 'escudeiro') escudeiro(p, n, de);
    else if (n.papel === 'batedor') ocupados = batedor(p, n, de, ocupados);
  }
  if (e.duplas) {
    p.duplaT -= de;
    if (p.duplaT <= 0) {
      if (tentarDupla(p, ocupados)) {
        ocupados += 2;
        p.duplaT = sortear(p, E.dupla.espera);
      } else p.duplaT = 0.7;
    }
  }
  return ocupados;
}

/* ---------- os tiros dos ataques novos ---------- */

// Velocidade de lado para um tiro sair de (x, y) e chegar na altura da nave em `alvo` (com um limite).
const mirarEm = (x, y, alvo, vy, max) => L.clamp(((alvo - x) * vy) / Math.max(60, L.Y_JOGADOR - y), -max, max);

// Dupla: um mira onde a nave está e o outro, para onde ela vai; quem está à esquerda mira o ponto mais à direita
// (os tiros se cruzam na frente da nave). `a` é o ataque da nave `n`. O desenho do aviso usa a mesma conta.
export function alvoDaDupla(p, n, a) {
  const y = n.y + 16;
  const vy = p.onda.velDisparo;
  const jx = L.alvoX(p);
  const voo = Math.max(0.3, (L.Y_JOGADOR - y) / vy);
  let adiante = jx + p.vx * voo * E.dupla.adiante;
  if (Math.abs(p.vx) < 30) adiante = jx + (jx < L.LARGURA / 2 ? 1 : -1) * E.dupla.parada;
  adiante = L.clamp(adiante, L.MARGEM_JOGADOR, L.LARGURA - L.MARGEM_JOGADOR);
  const par = p.naves.find((m) => m.i === a.par);
  const aEsquerda = par ? n.x < par.x : n.x < jx;
  return aEsquerda ? Math.max(jx, adiante) : Math.min(jx, adiante);
}

// Leque do mini-chefão: 5 tiros abertos, o do meio mirando a nave. O desenho do aviso usa a mesma conta.
export function tirosDoLeque(p, n) {
  const L5 = E.mini.leque;
  const x = n.x;
  const y = n.y + 30;
  const vy = p.onda.velDisparo * 0.95;
  const c = mirarEm(x, y, L.alvoX(p), vy, 120);
  const vxs = [];
  for (let k = 0; k < L5.tiros; k++) vxs.push(c + (k - (L5.tiros - 1) / 2) * L5.abertura);
  return { x, y, vy, vxs };
}

// A mira do atirador: segue a nave e trava um pouco antes do tiro. Devolve true quando é hora de atirar.
export function seguirMira(p, n, de) {
  const a = n.ataque;
  a.t -= de;
  if (a.t > E.atirador.trava) a.x = L.clamp(L.alvoX(p), 20, L.LARGURA - 20);
  else if (!a.travou) {
    a.travou = true;
    p.eventos.push({ tipo: 'travou', x: n.x, y: n.y, alvo: a.x });
  }
  return a.t <= 0;
}

// O aviso acabou: sai o ataque da etapa D (inimigos.js, executar).
export function executarEsperto(p, n) {
  const o = p.onda;
  const a = n.ataque;
  const x = n.x;
  const y = n.y + (n.mini ? 30 : 16);
  n.ataque = null;
  const vyComum = o.velDisparo;
  switch (a.esperto) {
    case 'mira': {
      const vy = vyComum * E.atirador.vel[Math.min(1, o.volta)];
      p.disparos.push(novoTiro('agulha', x, y, mirarEm(x, y, a.x, vy, 240), vy));
      p.eventos.push({ tipo: 'disparo', x, y, tiro: 'agulha' });
      return;
    }
    case 'batedor': {
      const vy = vyComum;
      p.disparos.push(novoTiro('reto', x, y, mirarEm(x, y, L.alvoX(p), vy, 150) * 0.7, vy));
      break;
    }
    case 'dupla': {
      const vy = vyComum;
      p.disparos.push(novoTiro('reto', x, y, mirarEm(x, y, alvoDaDupla(p, n, a), vy, 200), vy));
      break;
    }
    case 'leque': {
      const { vy, vxs } = tirosDoLeque(p, n);
      for (const vx of vxs) p.disparos.push(novoTiro('reto', x, y, vx, vy));
      break;
    }
    case 'raios':
      n.ataque = { fase: 'raio', t: E.mini.raios.dur, x: a.x, x2: a.x2, esperto: 'raios' };
      p.eventos.push({ tipo: 'raio', x: a.x, y }, { tipo: 'raio', x: a.x2, y });
      return;
    default:
      return;
  }
  p.eventos.push({ tipo: 'disparo', x, y, tiro: a.esperto === 'leque' ? 'leque' : 'reto' });
}
