// Os chefões em 3D (etapa C do plano 3D, issue #33): a Nave-mãe, a Rainha Aranha e o Olho Gigante; e, na etapa F
// (issue #36), o Colosso Lunar, o chefão da Lua partida na campanha. Só desenho: o
// motor (chefes.js) decide onde estão, quando atacam e onde cada tiro acerta; aqui cada parte fica em cima da área
// de acerto dela (os canhões e o núcleo da Nave-mãe, o corpo da Rainha, o olho). As linhas de aviso e os raios
// continuam no canvas 2D, por cima (desenho-chefes.js).
//
// Cada chefão é um objeto { id, raiz, materiais, animar(c, t, x), brilhar(c, t, B), reiniciar(), formaDosPedacos,
// extrasDosPedacos }, como os monstros: `c` é o chefão do motor e `x` = { jx, x, y, dt }.
// Todo ataque avisa com o corpo, além da linha no 2D: o canhão que vai atirar acende a boca de verde, o núcleo
// esquenta antes do raio e da rajada, as escotilhas brilham antes dos caças; a Rainha levanta as patas da frente
// antes das teias, abaixa antes de atravessar, ergue a cauda antes das ferroadas e o abdômen brilha antes dos
// ovos; o Olho fica vermelho antes da varredura, dilata a pupila antes dos guiados e treme antes das lágrimas.
// Na 2ª fase (furioso, `c.fase2`), cada um muda de cor (dados.js, cor2): a Nave-mãe racha e pega fogo, a Rainha
// fica vermelha com a marca dourada e o Olho fica com as veias acesas.
import * as THREE from '../../vendor/three-r170/three.module.min.js';
import * as L from '../logica.js?v=20';
import { CHEFES } from '../dados.js?v=20';
import { CANHOES, RUGIDO, AVISO_CHEFE, COLOSSO, SOCO_SEG, SOCO_DESCIDA, VOLTA_DO_PUNHO } from '../chefes.js?v=20';
import { INCLINACAO } from './espaco.js?v=20';
import { juntar, materialDoCorpo, mat, osso, bola, caixa, tubo, placa, ondaAoLongo, texturaDeCanvas, dividirTriangulos } from './modelos.js?v=20';
import { conePara, bolaEnrugada, materialDeChama, formaDasChamas, materialDeEscudo } from './monstros.js?v=20';
import { sorteio } from './fundo.js?v=20';

const PI = Math.PI;
const SEN = Math.sin(INCLINACAO);
const COS = Math.cos(INCLINACAO);
const cil = (r, comp, lados = 12, rFim = r) => new THREE.CylinderGeometry(rFim, r, comp, lados); // em pé (eixo Y)
const suave = (k) => k * k * (3 - 2 * k);
const aproxima = (atual, alvo, vel, dt) => atual + (alvo - atual) * Math.min(1, vel * dt);
// z de uma parte que fica `dh` acima do meio do chefão para ela aparecer `dy` px abaixo do meio, na tela
const Z = (dy, dh = 0) => (dy + dh * COS) / SEN;
const BRANCO = new THREE.Color('#ffffff');
const PRETO = new THREE.Color('#000000');
const COR = {
  furia: CHEFES.map((d) => new THREE.Color(d.cor2)),
  fogo: new THREE.Color('#ff7a2a'),
  motor: new THREE.Color('#ff9a4a'),
  ambar: new THREE.Color('#ffb02e'),
  verde: new THREE.Color('#9dff3c'),
  vermelho: new THREE.Color('#ff3b3b'),
  branco: new THREE.Color('#fff4e8'),
  rosa: new THREE.Color('#ff5fd2'),
  ouro: new THREE.Color('#ffd45e'),
  lima: new THREE.Color('#c8f03c'),
  laranja: new THREE.Color('#ff6a2a'),
  teia: new THREE.Color('#e8e4ff'),
};

// quanto do aviso do ataque `tipo` já passou (0 a 1), ou -1 se ele não está avisando esse ataque
function avisoDe(c, tipo) {
  const a = c.ataque;
  if (!a || a.fase !== 'aviso' || a.tipo !== tipo) return -1;
  return L.clamp(1 - a.t / (AVISO_CHEFE[tipo] || 1), 0, 1);
}
const pos = (k) => Math.max(0, k);

// O material pisca branco quando a parte leva tiro (como os monstros).
function piscarBranco(material, flash, base = PRETO, forca = 0) {
  if (flash > 0) {
    material.emissive.copy(BRANCO);
    material.emissiveIntensity = 1.6 * Math.min(1, flash / 0.08);
  } else {
    material.emissive.copy(base);
    material.emissiveIntensity = forca;
  }
}

/* ======================================================================================================== */
/* ---------- Nave-mãe ---------- */
// Porta-naves de metal escuro, largo como a tela: dois andares, a cúpula de comando atrás, quatro motores acesos, a
// faixa vermelha acesa em volta e as duas escotilhas dos caças na frente. Pendurados embaixo da frente ficam os 4
// canhões (cada um em cima da área de acerto dele) e o núcleo, dentro de um escudo de hexágonos enquanto houver
// canhão. Canhão derrubado vira um toco queimado soltando brasas.

const H_CASCO = 7; // metade da espessura do casco
const H_CANHAO = -11; // altura dos canhões e do núcleo, abaixo do meio do casco
const H_NUCLEO = -5;
const FRENTE = Z(2, H_CASCO); // a cara da frente do casco
const NUCLEO = [0, H_NUCLEO, Z(10, H_NUCLEO)];
const POS_CANHOES = CANHOES.map(([dx, dy]) => [dx, H_CANHAO, Z(dy, H_CANHAO)]);
const MOTORES = [[-30, 0, Z(-46) - 2], [30, 0, Z(-46) - 2], [-82, 0, Z(-34) - 2], [82, 0, Z(-34) - 2]];
const ESCOTILHAS = [-46, 46];
// ponta do cano do canhão (onde o brilho do aviso fica)
const PONTA_CANO = new THREE.Vector3(0, -1 - Math.sin(0.22) * 25, 1 + Math.cos(0.22) * 25);
const FOGOS = [[-104, H_CASCO + 1, Z(-16, H_CASCO), 0], [72, H_CASCO + 9, Z(-30, H_CASCO + 9), 2.1], [-56, H_CASCO + 9, Z(-40, H_CASCO + 9), 4.2], [110, H_CASCO + 1, Z(-8, H_CASCO), 5.3]];

// Escurece a cor de uma chama da base (z = 0) até a ponta (z = -comp): como ela soma luz, a ponta fica transparente.
function apagarNaPonta(geo, comp) {
  const p = geo.attributes.position;
  const c = geo.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const k = (1 - L.clamp(-p.getZ(i) / comp, 0, 1)) ** 1.6;
    c.setXYZ(i, k, k, k);
  }
  c.needsUpdate = true;
}

let naveMaePronta = null;
function formasDaNaveMae() {
  if (naveMaePronta) return naveMaePronta;
  const METAL = '#4b3d5c';
  const METAL2 = '#5e4e74';
  const CLARO = '#a292be';
  const ESCURO = '#150e1d';
  const FAIXA = '#ff6a4c';
  const VIDRO = '#ffb890';
  const h = H_CASCO;
  const borda = (pts, alto) => pts.map(([x, dy]) => [x, Z(dy, alto)]);
  const noTopo = (dx, dy, alto = h) => [dx, alto, Z(dy, alto)];
  // casco: o contorno do desenho 2D (com o recorte do núcleo na frente) e o 2º andar
  const contorno = [[-62, -46], [62, -46], [112, -30], [128, -10], [118, 2], [34, 2], [26, -8], [-26, -8], [-34, 2], [-118, 2], [-128, -10], [-112, -30]];
  const andar2 = [[-48, -45], [48, -45], [88, -31], [98, -17], [-98, -17], [-88, -31]];
  const h2 = h + 8;
  const partes = [
    { geo: placa(borda(contorno, h), h * 2, 2.4), cor: METAL },
    { geo: placa(borda(andar2, h2), 8, 1.6), cor: METAL2, mat: mat(0, h + 4, 0) },
    // cúpula de comando (atrás, em cima do 2º andar), com a faixa de janelas acesa
    { geo: new THREE.SphereGeometry(22, 28, 12, 0, PI * 2, 0, PI / 2), cor: METAL2, mat: mat(...noTopo(0, -37, h2), 0, 0, 0, [1.45, 0.62, 0.9]) },
    { geo: new THREE.TorusGeometry(22, 1.6, 6, 40), cor: FAIXA, mat: mat(...noTopo(0, -37, h2 + 1), PI / 2, 0, 0, [1.45, 0.9, 1]), luz: [1.3] },
    { geo: new THREE.SphereGeometry(6, 16, 8, 0, PI * 2, 0, PI / 2), cor: '#ff6a4c', mat: mat(...noTopo(0, -37, h2 + 12.5), 0, 0, 0, [1.3, 0.7, 1]), luz: [1.5] },
    { geo: new THREE.TorusGeometry(7.6, 1.2, 6, 24), cor: CLARO, mat: mat(...noTopo(0, -37, h2 + 12.6), PI / 2, 0, 0, [1.3, 1, 1]) },
  ];
  // janelas da ponte de comando (na frente da cúpula)
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.2;
    partes.push({ geo: caixa(3.2, 1.6, 1), cor: VIDRO, mat: mat(Math.sin(a) * 30, h2 + 5, Z(-37, h2 + 5) + Math.cos(a) * 18, -0.3, a, 0), luz: [1.6] });
  }
  // a faixa acesa em volta (no meio da altura) e as luzes da frente
  for (const s of [-1, 1]) {
    const lado = [[118, 2], [128.6, -10], [112.6, -30.4], [62, -46.6]].map(([x, dy]) => [s * x, 0, Z(dy, h) + (dy > 0 ? 0.6 : 0)]);
    partes.push({ geo: tubo(lado, 1.3, 1.3, 6, 24), cor: FAIXA, luz: [1.4] });
    partes.push({ geo: caixa(84, 1.6, 1), cor: FAIXA, mat: mat(s * 76, 0, FRENTE + 0.4), luz: [1.2] });
    for (const x of [64, 86, 104, 116]) partes.push({ geo: bola(1.5, 8, 6), cor: '#ffd0b0', mat: mat(s * x, 3.6, FRENTE + 0.8), luz: [2.2] });
  }
  partes.push({ geo: tubo([[-62, 0, Z(-46.6, h)], [62, 0, Z(-46.6, h)]], 1.3, 1.3, 6, 6), cor: FAIXA, luz: [1.4] });
  // costelas e torres pequenas no 1º andar, antenas no 2º, saídas de ar na frente
  for (const s of [-1, 1]) {
    partes.push({ geo: caixa(3, 2.6, 30), cor: CLARO, mat: mat(...noTopo(s * 112, -16, h + 1.2), 0, s * 0.18, 0) });
    partes.push({ geo: caixa(3, 2.6, 22), cor: CLARO, mat: mat(...noTopo(s * 76, -36, h2 + 1.2), 0, s * 0.35, 0) });
    partes.push({ geo: cil(5, 4, 12), cor: METAL2, mat: mat(...noTopo(s * 108, -22, h + 2)) });
    partes.push({ geo: bola(4.4, 12, 8), cor: CLARO, mat: mat(...noTopo(s * 108, -22, h + 4)) });
    partes.push({ geo: cil(1.2, 10, 6), cor: ESCURO, mat: mat(...noTopo(s * 108, -18, h + 5), PI / 2 - 0.3, 0, 0) });
    partes.push({ geo: osso(noTopo(s * 60, -42, h2), noTopo(s * 60, -42, h2 + 14), 1, 0.5, 5), cor: CLARO });
    partes.push({ geo: bola(1.6, 8, 6), cor: '#ff4040', mat: mat(...noTopo(s * 60, -42, h2 + 14.5)), luz: [2.4] });
    for (const dy of [-12, -6]) partes.push({ geo: caixa(14, 1, 3), cor: ESCURO, mat: mat(...noTopo(s * 64, dy, h + 0.4)) });
    partes.push({ geo: caixa(4, 3, 26), cor: CLARO, mat: mat(...noTopo(s * 22, -30, h2 + 1.5)) });
  }
  // motores atrás (os bocais acendem) e o suporte de cada canhão
  for (const [x, y, z] of MOTORES) {
    partes.push({ geo: cil(8.5, 14, 14, 7), cor: ESCURO, mat: mat(x, y, z, -PI / 2) });
    partes.push({ geo: cil(6.5, 1.2, 14), cor: '#ffb070', mat: mat(x, y, z - 7.4, PI / 2), luz: [1.5] });
  }
  for (const [x, y, z] of POS_CANHOES) {
    const ini = [x, -h + 1.5, Math.min(FRENTE - 3, z - 4)];
    partes.push({ geo: osso(ini, [x, y + 7, z - 1], 3.2, 2.6, 8), cor: METAL2 });
    partes.push({ geo: bola(4, 10, 8), cor: CLARO, mat: mat(...ini) });
  }
  // a gaiola do núcleo: garras que descem da frente do casco
  for (const a of [-1.1, -0.4, 0.4, 1.1]) {
    const bx = Math.sin(a) * 20;
    partes.push({ geo: tubo([[bx, -h + 2, NUCLEO[2] - 10], [bx * 1.1, H_NUCLEO - 6, NUCLEO[2] - 4], [bx * 0.7, H_NUCLEO - 15, NUCLEO[2] + 4]], 2.2, 1, 6, 10), cor: ESCURO });
  }
  partes.push({ geo: new THREE.TorusGeometry(15.5, 1.6, 8, 32), cor: FAIXA, mat: mat(NUCLEO[0], NUCLEO[1] + 6, NUCLEO[2] - 2, PI / 2 - 0.25, 0, 0), luz: [1.1] });
  // escotilhas dos caças: a moldura (a porta, que acende, é separada)
  for (const x of ESCOTILHAS) partes.push({ geo: caixa(16, 9, 1.2), cor: CLARO, mat: mat(x, 0.5, FRENTE + 0.5) });
  const portas = juntar(ESCOTILHAS.map((x) => ({ geo: caixa(12.5, 6.4, 0.8), cor: '#ffffff', mat: mat(x, 0.5, FRENTE + 1) })));
  // chama de um motor (para trás, para cima da tela), com a base no zero para crescer no lugar; ela some na ponta
  // (a cor escurece até o preto, e o preto não soma luz)
  const chama = formaDasChamas([[0, 0, 0]], 6, 15);
  apagarNaPonta(chama, 15);
  // canhão: torre redonda com a faixa acesa e o cano apontado para a nave (a boca acende verde no aviso)
  const dirCano = new THREE.Vector3(0, -Math.sin(0.22), Math.cos(0.22));
  const ponto = (k) => [dirCano.x * k, -1 + dirCano.y * k, 1 + dirCano.z * k];
  const canhao = juntar([
    { geo: bola(9, 18, 12), cor: METAL2 },
    { geo: new THREE.SphereGeometry(10, 18, 8, 0, PI * 2, 0, PI / 2), cor: METAL, mat: mat(0, 0.5, 0, 0, 0, 0, [1, 0.72, 1]) },
    { geo: new THREE.TorusGeometry(9.4, 1.1, 6, 24), cor: FAIXA, mat: mat(0, 0.4, 0, PI / 2), luz: [1.1] },
    { geo: osso(ponto(4), ponto(13), 4.2, 3.8, 10), cor: ESCURO },
    { geo: osso(ponto(10), ponto(23), 2.6, 2.2, 10), cor: CLARO },
    { geo: osso(ponto(22.4), ponto(25), 3.4, 3.4, 10), cor: '#9dff3c', luz: [0.15, 4.5] },
    { geo: caixa(2, 2, 7), cor: ESCURO, mat: mat(-6.2, 4, -1, 0, 0, 0.5) },
    { geo: caixa(2, 2, 7), cor: ESCURO, mat: mat(6.2, 4, -1, 0, 0, -0.5) },
  ]);
  // toco queimado (canhão derrubado), com a brasa acesa no meio
  const toco = juntar([
    { geo: bolaEnrugada(6.5, 0.32, 14, 10), cor: '#1c1218', mat: mat(0, 2, 0) },
    { geo: conePara([-3, 3, 0], [-6, 10, 2], 1.6, 5), cor: '#2a1c22' },
    { geo: conePara([3, 3, -1], [7, 8, -2], 1.4, 5), cor: '#2a1c22' },
    { geo: bola(2.6, 8, 6), cor: '#ff7a2a', mat: mat(0, 5, 1.5), luz: [1.6] },
  ]);
  // rachaduras da 2ª fase (só aparecem furiosa): linhas em zigue-zague nos dois andares
  const linhas = [
    [[-122, -18], [-108, -13], [-114, -6], [-100, 0]], [[-74, -44], [-62, -35], [-70, -26], [-56, -19]],
    [[80, -42], [70, -34], [78, -26], [66, -20]], [[104, -24], [114, -16], [106, -9], [118, -2]],
    [[-20, -14], [-10, -7], [-16, -1]], [[14, -42], [24, -34], [16, -26]],
  ];
  const rachas = juntar(linhas.map((l) => {
    const alto = l[0][1] < -17 && Math.abs(l[0][0]) < 90 ? h2 + 0.5 : h + 0.5;
    return { geo: tubo(l.map(([x, dy]) => [x, alto, Z(dy, alto)]), 0.9, 0.5, 5, 12), cor: '#ffffff' };
  }));
  const corpo = juntar(partes);
  naveMaePronta = {
    corpo, portas, chama, canhao, toco, rachas, pedacosDoCorpo: dividirTriangulos(corpo, 34),
    nucleo: bola(11.5, 28, 18), miolo: bola(5.4, 14, 10), escudo: new THREE.SphereGeometry(21, 36, 22),
    luzinha: bola(1.7, 8, 6),
    pedacos: [toco, portas],
  };
  return naveMaePronta;
}

export function criarNaveMae() {
  const f = formasDaNaveMae();
  const corpoMat = materialDoCorpo({ metalness: 0.72, roughness: 0.3, envMapIntensity: 1.25 });
  const u = corpoMat.userData.u;
  const raiz = new THREE.Group();
  raiz.add(new THREE.Mesh(f.corpo, corpoMat));
  const chamas = MOTORES.map(([x, y, z]) => {
    const ch = new THREE.Mesh(f.chama, materialDeChama('#ff8a4a'));
    ch.position.set(x, y, z - 7.4);
    raiz.add(ch);
    return ch;
  });
  const rachaMat = new THREE.MeshBasicMaterial({
    color: CHEFES[0].cor2, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const rachas = new THREE.Mesh(f.rachas, rachaMat);
  rachas.visible = false;
  raiz.add(rachas);
  const portaMat = new THREE.MeshStandardMaterial({ color: '#1a1016', emissive: '#ffb02e', emissiveIntensity: 0.1, roughness: 0.4, metalness: 0.5 });
  raiz.add(new THREE.Mesh(f.portas, portaMat));
  // núcleo, com o miolo branco e o escudo de hexágonos
  const nucleo = new THREE.Group();
  nucleo.position.set(...NUCLEO);
  const nucleoMat = new THREE.MeshStandardMaterial({ color: '#2a060c', emissive: '#ffb02e', emissiveIntensity: 2, roughness: 0.22, metalness: 0.1 });
  const miolo = new THREE.Mesh(f.miolo, new THREE.MeshBasicMaterial({ color: '#fff4dc', toneMapped: false }));
  const escudoMat = materialDeEscudo('#7fe9ff', { repeticao: [8, 4] });
  const escudo = new THREE.Mesh(f.escudo, escudoMat);
  nucleo.add(new THREE.Mesh(f.nucleo, nucleoMat), miolo, escudo);
  raiz.add(nucleo);
  // canhões (cada um com o seu material, para piscar branco sozinho)
  const tocoMat = materialDoCorpo({ metalness: 0.5, roughness: 0.6, envMapIntensity: 0.8 });
  const canhoes = POS_CANHOES.map((p) => {
    const g = new THREE.Group();
    g.position.set(...p);
    const mt = materialDoCorpo({ metalness: 0.72, roughness: 0.3, envMapIntensity: 1.25 });
    const torre = new THREE.Group();
    torre.add(new THREE.Mesh(f.canhao, mt));
    const luzMat = new THREE.MeshBasicMaterial({ color: '#7dff9a', toneMapped: false });
    const luzinha = new THREE.Mesh(f.luzinha, luzMat);
    luzinha.position.set(0, 7.6, -3);
    torre.add(luzinha);
    const toco = new THREE.Mesh(f.toco, tocoMat);
    toco.visible = false;
    g.add(torre, toco);
    raiz.add(g);
    return { torre, toco, mt, luzMat, mira: 0, aviso: 0 };
  });
  const m = {
    id: 'nave-mae', raiz, materiais: { corpo: corpoMat }, u, formaDosPedacos: f.pedacosDoCorpo, extrasDosPedacos: f.pedacos,
    // o canhão que caiu (para soltar os pedaços dele): o mais perto do ponto (x, y) da tela
    canhaoPerto(perto) {
      let melhor = null;
      let dist = Infinity;
      for (const cn of canhoes) {
        if (!cn.torre.visible) continue;
        const d = perto(cn.torre);
        if (d < dist) {
          dist = d;
          melhor = cn.torre;
        }
      }
      return melhor ? { raiz: melhor, formaDosPedacos: f.canhao } : null;
    },
  };
  let racha = 0; // o escudo do núcleo quebrando (0 inteiro, 1 sumiu)
  let calor = 0; // o núcleo esquentando antes do raio e da rajada
  let corNucleo = COR.ambar;
  m.reiniciar = () => {
    racha = 0;
    calor = 0;
    for (const cn of canhoes) cn.mira = 0;
  };
  m.animar = (c, t, x) => {
    const a = c.ataque;
    const protegido = c.partes.some((q) => q.tipo === 'canhao' && q.viva);
    const ruge = c.rugido > 0 ? c.rugido / RUGIDO : 0;
    c.partes.forEach((pt, i) => {
      if (pt.tipo !== 'canhao') return;
      const cn = canhoes[i];
      cn.torre.visible = pt.viva;
      cn.toco.visible = !pt.viva;
      if (!pt.viva) return;
      // o canhão vira devagar para a nave; o que vai atirar acende a boca de verde
      const alvo = L.clamp(Math.atan2(x.jx - (x.x + pt.dx), L.Y_JOGADOR - x.y) * 0.9, -0.6, 0.6);
      cn.mira = aproxima(cn.mira, alvo, 4, x.dt);
      cn.torre.rotation.y = cn.mira;
      cn.aviso = a && a.tipo === 'canhao' && a.parte === i && a.fase === 'aviso' ? 1 - a.t / AVISO_CHEFE.canhao : 0;
      cn.mt.userData.u.uAviso.value = cn.aviso * 3.5 * (0.75 + 0.25 * Math.sin(t * 40));
      piscarBranco(cn.mt, pt.flash);
      cn.luzMat.color.set(pt.vida > pt.max / 2 ? '#7dff9a' : '#ffd45e');
    });
    // núcleo: âmbar com escudo, vermelho sem; na 2ª fase, a cor da fúria. Esquenta antes do raio e da rajada.
    const nucleoParte = c.partes.find((q) => q.tipo === 'nucleo');
    calor = aproxima(calor, Math.max(pos(avisoDe(c, 'raio')), pos(avisoDe(c, 'rajada')), a && a.tipo === 'raio' ? 1 : 0), 12, x.dt);
    corNucleo = protegido ? COR.ambar : c.fase2 ? COR.furia[0] : COR.vermelho;
    const pulso = 0.5 * Math.sin(t * (protegido ? 4 : 10));
    piscarBranco(nucleoMat, nucleoParte.flash, corNucleo, 1.8 + pulso + calor * 3 + ruge * 4);
    miolo.scale.setScalar(1 + calor * 0.7 + ruge * 0.6 + 0.08 * Math.sin(t * 13));
    racha = protegido ? 0 : Math.min(1.2, racha + x.dt * 1.8);
    escudo.visible = racha < 1.1;
    escudoMat.uniforms.uRacha.value = racha;
    escudoMat.uniforms.uTempo.value = t;
    escudoMat.uniforms.uForca.value = 0.85 + 0.15 * Math.sin(t * 5) + (racha > 0 ? 0.6 : 0);
    // escotilhas acesas: vai soltar caças
    portaMat.emissiveIntensity = c.chocando ? 2.2 + 1.4 * Math.sin(t * 30) : 0.12;
    // 2ª fase: rachaduras acesas, a faixa pisca de alarme e os motores rugem
    rachas.visible = !!c.fase2;
    rachaMat.opacity = 0.55 + 0.45 * Math.sin(t * 7);
    u.uBrilho.value = c.fase2 ? (Math.sin(t * 9) > 0 ? 1.5 : 0.45) : 1;
    chamas.forEach((ch, i) => ch.scale.set(1, 1, 0.85 + 0.2 * Math.sin(t * 43 + i * 1.7) + 0.1 * Math.sin(t * 71 + i) + (c.fase2 ? 0.35 : 0) + ruge * 0.6));
  };
  m.brilhar = (c, t, B) => {
    for (const [x, y, z] of MOTORES) B.em(raiz, x, y, z - 10, 34 + (c.fase2 ? 8 : 0), COR.motor, 0.7 + 0.15 * Math.sin(t * 37 + x));
    B.em(nucleo, 0, 0, 0, 50 + calor * 60, corNucleo, 0.5 + calor * 0.9);
    canhoes.forEach((cn, i) => {
      const pt = c.partes[i];
      if (pt.viva && cn.aviso > 0) B.em(cn.torre, 0, PONTA_CANO.y, PONTA_CANO.z, 10 + 28 * cn.aviso, COR.verde, 0.5 + cn.aviso);
      if (!pt.viva) B.em(cn.toco, 0, 5, 1.5, 15 + 4 * Math.sin(t * 9 + i), COR.fogo, 0.55 + 0.2 * Math.sin(t * 13 + i));
    });
    if (c.chocando) for (const x of ESCOTILHAS) B.em(raiz, x, 0.5, FRENTE + 3, 32, COR.ambar, 0.6 + 0.4 * Math.sin(t * 30));
    if (c.fase2) for (const [x, y, z, f] of FOGOS) B.em(raiz, x, y, z, 24 + 8 * Math.sin(t * 11 + f), COR.fogo, 0.45 + 0.3 * Math.sin(t * 17 + f));
  };
  return m;
}

/* ======================================================================================================== */
/* ---------- Rainha Aranha ---------- */
// Aranha enorme de casca roxa com uma coroa dourada, oito olhos, presas brancas, a marca acesa nas costas do abdômen
// e uma cauda de escorpião com ferrão. Pernas de três juntas que andam de verdade quando ela atravessa a tela.

const CEFALO = [0, 2, 14]; // centro do cefalotórax
const ABDOMEN = [0, 16, -32];
const ANGULOS_RAINHA = [0.95, 0.4, -0.15, -0.72]; // da frente para trás
// cauda: 9 gomos de 14, saindo de dentro do abdômen. Ângulo do 1º gomo e dobra de cada junta, em graus (0 = para a
// frente, 90 = para cima): descansando, arqueada em cima das costas; no ataque, esticada com o ferrão na frente da
// cabeça (onde as ferroadas saem, 30 px abaixo do meio da Rainha na tela).
const CAUDA = { base: [0, 30, -44], gomos: 9, comp: 14, descanso: [95, -24], ataque: [64, -17] };

let rainhaPronta = null;
function formasDaRainha() {
  if (rainhaPronta) return rainhaPronta;
  const CASCO = '#3b1d62';
  const CASCO2 = '#231040';
  const ESPINHO = '#7a48c0';
  const OSSO = '#f2e8d4';
  const OURO = '#ffd45e';
  const partes = [
    { geo: bola(20, 28, 18), cor: CASCO, mat: mat(...CEFALO, 0, 0, 0, [1.3, 0.6, 1.15]) }, // cefalotórax
    { geo: bola(11, 22, 14), cor: CASCO2, mat: mat(0, 4, 33, -0.15, 0, 0, [1.15, 0.78, 0.95]) }, // cabeça
  ];
  // sulcos nas costas do cefalotórax (saem do meio, como numa aranha de verdade)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2 + 0.5;
    partes.push({ geo: tubo([[Math.cos(a) * 4, 13.5, 14 + Math.sin(a) * 3.5], [Math.cos(a) * 16, 10, 14 + Math.sin(a) * 13]], 1, 0.6, 5, 4), cor: CASCO2 });
  }
  // espinhos nas costas
  for (const [x, z, alto] of [[-12, 6, 7], [12, 6, 7], [0, 2, 9], [-8, 20, 5], [8, 20, 5]]) {
    partes.push({ geo: conePara([x, 10, z], [x * 1.2, 10 + alto, z - 3], 1.8, 6), cor: ESPINHO });
  }
  // coroa dourada em volta da cabeça (acesa)
  for (let i = 0; i < 7; i++) {
    const a = -1.35 + (i / 6) * 2.7;
    const bx = Math.sin(a) * 10;
    const bz = 32 - Math.cos(a) * 9;
    const alto = i === 3 ? 14 : i % 2 ? 8 : 10.5;
    partes.push({ geo: conePara([bx, 10, bz], [bx * 1.3, 10 + alto, bz - 3.5], 2.3, 6), cor: OURO, luz: [0.9] });
    if (i % 2 === 0) partes.push({ geo: bola(1.6, 8, 6), cor: '#ff2a4a', mat: mat(bx * 1.04, 12.4, bz + 0.6), luz: [2] });
  }
  const anel = [];
  for (let i = 0; i <= 8; i++) {
    const a = -1.4 + (i / 8) * 2.8;
    anel.push([Math.sin(a) * 10.4, 10, 32 - Math.cos(a) * 9.4]);
  }
  partes.push({ geo: tubo(anel, 1.5, 1.5, 6, 24), cor: OURO, luz: [0.8] });
  // quelíceras com as presas brancas, e os palpos
  for (const s of [-1, 1]) {
    partes.push({ geo: osso([s * 4.5, 0, 40], [s * 5.6, -5, 47.5], 3.1, 2.3, 8), cor: CASCO2 });
    partes.push({ geo: conePara([s * 5.6, -6, 48], [s * 4, -15, 52], 1.9, 7), cor: OSSO });
    partes.push({ geo: osso([s * 8, 2, 39], [s * 14, 5, 47], 1.9, 1.3, 6), cor: CASCO2 });
    partes.push({ geo: osso([s * 14, 5, 47], [s * 16, -1, 54], 1.3, 0.7, 6), cor: CASCO2 });
  }
  // fiandeiras atrás do abdômen
  for (const s of [-1, 0, 1]) partes.push({ geo: conePara([s * 5, 8, -62], [s * 7, 4, -70], 2.6, 6), cor: CASCO2 });
  // espinhos no abdômen (em cima, em duas fileiras)
  for (const [x, z] of [[-14, -18], [14, -18], [-18, -32], [18, -32], [-14, -46], [14, -46]]) {
    const k = (z - ABDOMEN[2]) / 33;
    const topo = ABDOMEN[1] + 24.6 * Math.sqrt(Math.max(0, 1 - k * k)) * Math.sqrt(Math.max(0, 1 - (x / 40) ** 2)) - 1;
    partes.push({ geo: conePara([x, topo, z], [x * 1.25, topo + 9, z - 3], 2, 6), cor: ESPINHO });
  }
  // oito olhos vermelhos na frente da cabeça
  const olhos = juntar([[-3.6, 7.5, 41.6, 2.7], [3.6, 7.5, 41.6, 2.7], [-1.6, 10.2, 39.8, 1.8], [1.6, 10.2, 39.8, 1.8],
    [-7.4, 8.2, 38.8, 1.7], [7.4, 8.2, 38.8, 1.7], [-9, 6, 35.6, 1.4], [9, 6, 35.6, 1.4]]
    .map(([x, y, z, r]) => ({ geo: bola(r, 12, 8), cor: '#ffffff', mat: mat(x, y, z) })));
  // abdômen: a marca (o meio da textura) fica em cima, comprida no sentido do corpo
  const abdomen = new THREE.SphereGeometry(30, 40, 26);
  abdomen.applyMatrix4(mat(...ABDOMEN, 0, PI / 2, PI / 2, [0.82, 1.1, 1.35]));
  // uma perna (a da direita, deitada ao longo de +X: quadril no zero, joelho para cima, ponta no chão)
  const perna = juntar([
    { geo: osso([0, 0, 0], [13, 9, 0], 4.2, 3.6, 8), cor: CASCO2 },
    { geo: bola(4.4, 10, 8), cor: ESPINHO, mat: mat(13, 9, 0) },
    { geo: osso([13, 9, 0], [40, 36, 0], 3.6, 3, 8), cor: CASCO2 },
    { geo: bola(3.7, 10, 8), cor: ESPINHO, mat: mat(40, 36, 0) },
    { geo: conePara([40, 38.5, 0], [43, 47, -1], 1.5, 5), cor: ESPINHO },
    { geo: conePara([26, 24, 1.5], [28, 30, 4], 1, 4), cor: ESPINHO },
    { geo: conePara([26, 24, -1.5], [28, 30, -4], 1, 4), cor: ESPINHO },
    { geo: osso([40, 36, 0], [66, 8, 0], 3, 2.3, 8), cor: CASCO2 },
    { geo: conePara([53, 23, 1.5], [57, 27, 4], 0.9, 4), cor: ESPINHO },
    { geo: conePara([53, 23, -1.5], [57, 27, -4], 0.9, 4), cor: ESPINHO },
    { geo: bola(2.6, 8, 6), cor: ESPINHO, mat: mat(66, 8, 0) },
    { geo: osso([66, 8, 0], [78, -12, 0], 2.3, 0.6, 7), cor: CASCO2 },
    { geo: bola(1.4, 6, 4), cor: '#ff2a4a', mat: mat(77.4, -11, 0), luz: [0.5, 3] },
  ]);
  // gomo da cauda (de 0 a 14 no eixo +Z) e o ferrão
  const gomos = [];
  for (let i = 0; i < CAUDA.gomos; i++) {
    const r = 4.6 - i * 0.3;
    const partesDoGomo = [
      { geo: osso([0, 0, 0], [0, 0, CAUDA.comp], r, r * 0.86, 9), cor: i % 2 ? CASCO : CASCO2 },
      { geo: bola(r * 1.08, 10, 8), cor: ESPINHO, mat: mat(0, 0, 0) },
      { geo: conePara([0, r * 0.8, 4], [0, r + 4, 1], 1, 4), cor: ESPINHO },
    ];
    if (i === CAUDA.gomos - 1) {
      partesDoGomo.push({ geo: bola(6.2, 16, 12), cor: '#6a2a9a', mat: mat(0, 0, CAUDA.comp + 3, 0, 0, 0, [1, 1, 1.35]), luz: [0.35, 2.5] });
      partesDoGomo.push({ geo: conePara([0, -1, CAUDA.comp + 9], [0, -5, CAUDA.comp + 21], 2.4, 8), cor: OSSO, luz: [0, 2] });
    }
    gomos.push(juntar(partesDoGomo));
  }
  rainhaPronta = {
    corpo: juntar(partes), olhos, abdomen, perna, gomos,
    pedacos: [perna, gomos[0], juntar([{ geo: abdomen, cor: CASCO }])],
  };
  return rainhaPronta;
}

let marcaDaRainha = null;
function texturaDaMarca() {
  if (marcaDaRainha) return marcaDaRainha;
  // a marca de ampulheta, com manchas e uma linha de pontos dos lados (acesa; o resto do abdômen fica escuro)
  marcaDaRainha = texturaDeCanvas(512, 256, (g) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(214, 50); g.lineTo(298, 50); g.lineTo(268, 128); g.lineTo(298, 206); g.lineTo(214, 206); g.lineTo(244, 128);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.6)';
    for (const [x, y, r] of [[150, 86, 11], [362, 86, 11], [160, 170, 9], [352, 170, 9], [110, 128, 7], [402, 128, 7]]) {
      g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(255,255,255,.35)';
    g.lineWidth = 4;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(256 + s * 70, 30); g.quadraticCurveTo(256 + s * 150, 128, 256 + s * 70, 226);
      g.stroke();
    }
  });
  return marcaDaRainha;
}

export function criarRainha() {
  const f = formasDaRainha();
  const corpoMat = materialDoCorpo({ metalness: 0.6, roughness: 0.26, envMapIntensity: 1.3 });
  const u = corpoMat.userData.u;
  const caudaMat = materialDoCorpo({ metalness: 0.6, roughness: 0.26, envMapIntensity: 1.3 });
  const olhosMat = new THREE.MeshStandardMaterial({ color: '#ff2a3a', emissive: '#ff1030', emissiveIntensity: 3, roughness: 0.15 });
  const abdomenMat = new THREE.MeshStandardMaterial({
    color: '#3e2266', metalness: 0.5, roughness: 0.24, emissive: '#ff2240', emissiveMap: texturaDaMarca(), emissiveIntensity: 2.2, envMapIntensity: 1.3,
  });
  const raiz = new THREE.Group();
  const corpo = new THREE.Group(); // tudo menos nada: o corpo inteiro abaixa e inclina
  raiz.add(corpo);
  corpo.add(new THREE.Mesh(f.corpo, corpoMat), new THREE.Mesh(f.olhos, olhosMat), new THREE.Mesh(f.abdomen, abdomenMat));
  // oito pernas, cada uma no seu quadril (gira para andar) e com a sua junta (levanta)
  const pernas = [];
  for (const s of [-1, 1]) {
    ANGULOS_RAINHA.forEach((a, i) => {
      const quadril = new THREE.Group();
      quadril.position.set(s * (Math.cos(a) * 20 + 4), CEFALO[1], CEFALO[2] + Math.sin(a) * 15);
      const giro = a * 1.1;
      quadril.rotation.y = s > 0 ? -giro : PI + giro;
      const junta = new THREE.Group();
      junta.add(new THREE.Mesh(f.perna, corpoMat));
      quadril.add(junta);
      corpo.add(quadril);
      pernas.push({ quadril, junta, giro: quadril.rotation.y, i, s, par: (i + (s > 0 ? 1 : 0)) % 2 });
    });
  }
  // cauda: cada gomo preso no anterior
  const gomos = [];
  let pai = corpo;
  f.gomos.forEach((geo, i) => {
    const g = new THREE.Group();
    if (i === 0) g.position.set(...CAUDA.base);
    else g.position.set(0, 0, CAUDA.comp);
    g.add(new THREE.Mesh(geo, caudaMat));
    pai.add(g);
    gomos.push(g);
    pai = g;
  });
  const m = { id: 'rainha', raiz, materiais: { corpo: corpoMat, outros: [caudaMat] }, u, formaDosPedacos: f.corpo, extrasDosPedacos: f.pedacos };
  let cauda = 0; // 0 descansando, 1 esticada para ferroar
  let agacha = 0;
  let frente = 0; // patas da frente levantadas
  let passo = 0;
  let andar = 0;
  let olhoBase = 3;
  const tingeFuria = new THREE.Color(2.4, 0.5, 0.28);
  m.reiniciar = () => {
    cauda = 0;
    agacha = 0;
    frente = 0;
    andar = 0;
  };
  m.animar = (c, t, x) => {
    const corpoParte = c.partes[0];
    const ruge = c.rugido > 0 ? c.rugido / RUGIDO : 0;
    const kt = avisoDe(c, 'teias');
    const kf = avisoDe(c, 'ferroadas');
    // agachada antes de atravessar; patas da frente para cima antes das teias e no rugido
    agacha = aproxima(agacha, c.estado === 'agachada' ? 1 : 0, 10, x.dt);
    frente = aproxima(frente, Math.max(pos(kt) * 1.05, ruge > 0 ? 1.2 : 0), 12, x.dt);
    cauda = aproxima(cauda, kf >= 0 ? 1 : 0, kf >= 0 ? 7 : 3, x.dt);
    andar = aproxima(andar, c.estado === 'atravessando' ? 1 : 0, 8, x.dt);
    passo += x.dt * (6 + andar * 12);
    corpo.position.y = -agacha * 5 + Math.sin(t * 2.2) * 0.8 + (andar > 0 ? Math.abs(Math.sin(passo)) * 1.6 * andar : 0);
    corpo.rotation.x = -agacha * 0.08 - ruge * 0.22 + frente * -0.05;
    corpo.rotation.z = andar * Math.sin(passo) * 0.04;
    for (const p of pernas) {
      const fase = passo + (p.par ? PI : 0) + p.i * 0.4;
      const sobe = andar * Math.max(0, Math.sin(fase)) * 0.42 + Math.sin(t * 2 + p.i + p.s) * 0.03;
      const abre = -agacha * 0.16;
      const pata = p.i === 0 ? frente : 0;
      p.junta.rotation.z = sobe + abre + pata * 0.95;
      p.quadril.rotation.y = p.giro + andar * Math.cos(fase) * 0.2;
    }
    // cauda: do arco das costas até o ferrão na frente da cabeça
    const k = suave(L.clamp(cauda, 0, 1));
    const ang0 = CAUDA.descanso[0] + (CAUDA.ataque[0] - CAUDA.descanso[0]) * k;
    const dobra = CAUDA.descanso[1] + (CAUDA.ataque[1] - CAUDA.descanso[1]) * k + Math.sin(t * 2.4) * 2 * (1 - k);
    const lado = 0.075 * (1 - k) + 0.012;
    gomos.forEach((g, i) => {
      g.rotation.x = -((i === 0 ? ang0 : dobra) * PI) / 180;
      g.rotation.y = i === 0 ? 0 : lado + Math.sin(t * 1.3 + i * 0.6) * 0.035 * (1 - k);
    });
    caudaMat.userData.u.uAviso.value = pos(kf) * 3 * (0.75 + 0.25 * Math.sin(t * 36));
    // pernas piscam vermelho agachada (vai atravessar); olhos e marca acendem no aviso
    u.uAviso.value = agacha * (Math.floor(t * 16) % 2 ? 2.5 : 0.4);
    const furia = !!c.fase2;
    corpoMat.color.copy(furia ? tingeFuria : BRANCO);
    caudaMat.color.copy(corpoMat.color);
    u.uBrilho.value = furia ? 1.6 : 1;
    olhoBase = furia ? 4.5 : 3;
    olhosMat.emissiveIntensity = olhoBase + pos(kt) * 4 + ruge * 4 + agacha * 2;
    piscarBranco(corpoMat, corpoParte.flash);
    caudaMat.emissive.copy(corpoMat.emissive);
    caudaMat.emissiveIntensity = corpoMat.emissiveIntensity;
    // abdômen: a marca vermelha (dourada na 2ª fase); rosa e mais forte quando vai botar ovos
    abdomenMat.color.set(furia ? '#5a1420' : '#3e2266');
    abdomenMat.emissive.set(c.chocando ? '#ff5fd2' : furia ? '#ffd45e' : '#ff2240');
    abdomenMat.emissiveIntensity = corpoParte.flash > 0 ? 4 : 2 + Math.sin(t * 3) * 0.3 + (c.chocando ? 1.5 + Math.sin(t * 24) : 0) + ruge * 2;
  };
  const v = new THREE.Vector3();
  m.brilhar = (c, t, B) => {
    const kt = pos(avisoDe(c, 'teias'));
    const kf = pos(avisoDe(c, 'ferroadas'));
    const g = gomos[gomos.length - 1];
    if (B.nivel <= 1) B.em(corpo, 0, 8, 41, 26, COR.vermelho, olhosMat.emissiveIntensity / 7);
    if (kt > 0) B.em(corpo, 0, -6, 49, 10 + 26 * kt, COR.teia, 0.4 + kt); // a boca brilha: vai soltar teias
    if (c.chocando) B.em(corpo, 0, 22, -32, 70, COR.rosa, 0.35 + 0.25 * Math.sin(t * 24));
    if (c.fase2 && B.nivel <= 1) B.em(corpo, 0, 22, -32, 86, COR.furia[1], 0.18 + 0.06 * Math.sin(t * 6));
    // a ponta do ferrão (acesa quando ela vai ferroar)
    v.set(0, -2, CAUDA.comp + 10);
    if (cauda > 0.05 || c.fase2) B.em(g, v.x, v.y, v.z, 12 + 26 * kf, kf > 0 ? COR.ouro : COR.rosa, 0.3 + kf * 1.1);
  };
  return m;
}

/* ======================================================================================================== */
/* ---------- Olho Gigante ---------- */
// Um olho enorme numa casca de carne blindada com espinhos de osso e sete tentáculos que balançam embaixo. As
// pálpebras blindadas fecham (os tiros batem e voltam) e a íris segue a nave do jogador.

const R_OLHO = 38;
const INCLINA_OLHO = -0.42; // o olho fica um pouco virado para cima (para a câmera ver a íris)
const ABRE = { cima: -1.05, baixo: 0.95 }; // giro das pálpebras abertas

let olhoGrandePronto = null;
function formasDoOlhoGigante() {
  if (olhoGrandePronto) return olhoGrandePronto;
  const CARNE = '#5e1f36';
  const CARNE2 = '#3a0f22';
  const ARMADURA = '#33242f';
  const OSSO = '#e2d4ba';
  const TENTACULO = '#6c2040';
  const PALPEBRA = '#5a2236';
  // casca de trás (a metade de trás de uma esfera), a borda de carne e os espinhos (viram junto com a cavidade)
  const cavidade = [
    { geo: new THREE.SphereGeometry(46, 32, 20, PI, PI, 0, PI), cor: ARMADURA, mat: mat(0, 0, -1, 0, 0, 0, [1.05, 1.02, 1]) },
    { geo: new THREE.TorusGeometry(43, 6.5, 12, 48), cor: CARNE, mat: mat(0, 0, 1.5) },
    { geo: new THREE.TorusGeometry(48, 3, 8, 48), cor: CARNE2, mat: mat(0, 0, -5) },
  ];
  for (const [x, y, z, comp] of [[0, 1, -0.3, 22], [-0.72, 0.7, -0.25, 18], [0.72, 0.7, -0.25, 18], [-1, 0.12, -0.35, 15],
    [1, 0.12, -0.35, 15], [-0.45, 0.95, -0.65, 13], [0.45, 0.95, -0.65, 13], [-0.8, -0.45, -0.4, 12], [0.8, -0.45, -0.4, 12]]) {
    const d = new THREE.Vector3(x, y, z).normalize();
    cavidade.push({ geo: conePara([d.x * 42, d.y * 42, d.z * 42], [d.x * (46 + comp), d.y * (46 + comp), d.z * (46 + comp)], 3.6, 6), cor: OSSO });
  }
  // placas de armadura em volta (como escamas)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2;
    cavidade.push({ geo: caixa(12, 3, 7), cor: i % 2 ? ARMADURA : CARNE2, mat: mat(Math.cos(a) * 49, Math.sin(a) * 49, -3, 0, 0, a + PI / 2) });
  }
  // tentáculos: saem de baixo e balançam (vão para a frente, para perto da nave)
  const tentaculos = [];
  for (let i = 0; i < 7; i++) {
    const a = -0.95 + (i / 6) * 1.9;
    const x = Math.sin(a) * 30;
    const raiz = [x, -32 + Math.abs(a) * 6, 4];
    const ponta = [x * 1.7 + (i % 2 ? 6 : -6), -60, 50 + (3 - Math.abs(i - 3)) * 6];
    const s = i % 2 ? 1 : -1; // cada um faz um S para um lado
    tentaculos.push({
      geo: tubo([raiz, [x * 1.2 - s * 7, -46, 14], [x * 1.45 + s * 8, -55, 30], ponta], 4.6 - Math.abs(i - 3) * 0.35, 0.8, 7, 24), cor: TENTACULO,
      onda: ondaAoLongo(raiz, ponta, 7, i * 1.3),
    });
    // ventosas na parte de baixo
    for (const u of [0.35, 0.55, 0.75]) {
      tentaculos.push({ geo: bola(1.1, 6, 4), cor: '#d08aa0', mat: mat(x * (1.2 + u * 0.5), -50 - u * 9, 16 + u * 34), onda: ondaAoLongo(raiz, ponta, 7, i * 1.3) });
    }
  }
  // pálpebras blindadas: a de cima (a metade de cima de uma esfera) e a de baixo, cada uma com a borda grossa, uma
  // fileira de dentes de osso na beira (fechadas, os dentes se encaixam) e faixas de armadura do meio para trás
  const R_PALPEBRA = 40.8;
  const pontoDaPalpebra = (gira, sobe, r = R_PALPEBRA) => [r * Math.sin(gira) * Math.cos(sobe), r * Math.sin(sobe), r * Math.cos(gira) * Math.cos(sobe)];
  function palpebra(lado) {
    // lado 1: a de cima; -1: a de baixo
    const partes = [
      { geo: new THREE.SphereGeometry(R_PALPEBRA, 40, 14, 0, PI * 2, lado > 0 ? 0 : PI / 2, PI / 2), cor: PALPEBRA },
      { geo: new THREE.TorusGeometry(R_PALPEBRA, 2.6, 8, 40, PI), cor: CARNE2, mat: mat(0, 0, 0, PI / 2, 0, 0) },
    ];
    // dentes na beira da frente (os de baixo ficam no meio dos de cima)
    for (let i = 0; i < 11; i++) {
      const a = -1.25 + (i + (lado > 0 ? 0 : 0.5)) * 0.24;
      if (Math.abs(a) > 1.3) continue;
      const base = pontoDaPalpebra(a, 0, R_PALPEBRA + 0.6);
      const ponta = [base[0] * 1.03, -lado * (5.5 + (i % 2) * 1.5), base[2] * 1.03];
      partes.push({ geo: conePara(base, ponta, 1.9, 6), cor: OSSO });
    }
    // faixas de armadura (como as de um besouro)
    for (const a of [-0.62, 0, 0.62]) {
      const pts = [0.12, 0.45, 0.8, 1.15].map((e) => pontoDaPalpebra(a, lado * e, R_PALPEBRA + 1.2));
      partes.push({ geo: tubo(pts, 2.6, 1.4, 6, 12), cor: ARMADURA });
    }
    if (lado > 0) {
      // espinhos de osso em cima
      for (const [x, y, z] of [[-0.5, 0.75, 0.42], [0, 0.82, 0.55], [0.5, 0.75, 0.42], [-0.8, 0.5, 0.2], [0.8, 0.5, 0.2]]) {
        const d = new THREE.Vector3(x, y, z).normalize();
        partes.push({ geo: conePara([d.x * 40, d.y * 40, d.z * 40], [d.x * 50, d.y * 50, d.z * 50], 2.8, 6), cor: OSSO });
      }
    }
    return juntar(partes);
  }
  const palpebraDeCima = palpebra(1);
  const palpebraDeBaixo = palpebra(-1);
  const iris = new THREE.SphereGeometry(R_OLHO + 0.35, 44, 10, 0, PI * 2, 0, 0.52);
  iris.rotateX(PI / 2);
  olhoGrandePronto = {
    cavidade: juntar(cavidade), tentaculos: juntar(tentaculos), palpebraDeCima, palpebraDeBaixo, iris,
    esclera: new THREE.SphereGeometry(R_OLHO, 48, 32), pupila: bola(1, 18, 12), reflexo: bola(3.4, 10, 8),
    pedacos: [palpebraDeCima, palpebraDeBaixo, juntar([{ geo: bola(R_OLHO, 18, 12), cor: '#f2e6dc' }])],
  };
  return olhoGrandePronto;
}

// esclera com veias (mapa) e as veias sozinhas (acendem vermelhas na 2ª fase)
let veiasDoOlho = null;
function texturasDoOlho() {
  if (veiasDoOlho) return veiasDoOlho;
  const r = (() => {
    let s = 21;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  })();
  // a frente do olho (+Z) fica em u = 0,25 da textura; cada veia sai da beira da íris (32° da frente) e vai para trás
  const naTextura = (dist, dir) => {
    const px = Math.sin(dist) * Math.cos(dir);
    const py = Math.sin(dist) * Math.sin(dir);
    const pz = Math.cos(dist);
    const theta = Math.acos(L.clamp(py, -1, 1));
    let u = Math.atan2(pz, -px) / (PI * 2);
    if (u < 0) u += 1;
    return [u * 512, (theta / PI) * 256];
  };
  const veias = [];
  for (let i = 0; i < 40; i++) {
    let dir = r() * PI * 2;
    let dist = 0.56 + r() * 0.06;
    let larg = 3.6 + r() * 1.6;
    let [x, y] = naTextura(dist, dir);
    const linha = [];
    for (let k = 0; k < 9; k++) {
      dist += 0.1 + r() * 0.09;
      dir += (r() - 0.5) * 0.35;
      const [nx, ny] = naTextura(dist, dir);
      if (Math.abs(nx - x) < 200) linha.push([x, y, nx, ny, larg]);
      x = nx;
      y = ny;
      larg *= 0.8;
    }
    veias.push(linha);
  }
  const pintarVeias = (g, cor) => {
    g.lineCap = 'round';
    g.strokeStyle = cor;
    for (const linha of veias) {
      for (const [x, y, nx, ny, larg] of linha) {
        g.lineWidth = larg;
        g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
      }
    }
  };
  const mapa = texturaDeCanvas(512, 256, (g, w, h) => {
    g.fillStyle = '#f2d9c8';
    g.fillRect(0, 0, w, h);
    // mais clara perto da íris, mais vermelha para trás
    const gr = g.createRadialGradient(w * 0.25, h * 0.5, 0, w * 0.25, h * 0.5, w * 0.3);
    gr.addColorStop(0, '#fbf6ee');
    gr.addColorStop(0.55, '#f6e9de');
    gr.addColorStop(1, 'rgba(246,233,222,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    pintarVeias(g, '#c81c22');
  });
  const acesas = texturaDeCanvas(512, 256, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    pintarVeias(g, '#ffffff');
  });
  // íris: raios claros saindo do meio (pintada na cor de cada momento pelo material)
  const iris = texturaDeCanvas(256, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.7, '#9a9a9a');
    gr.addColorStop(1, '#3a3a3a');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,.35)';
    for (let i = 0; i < 90; i++) {
      const x = r() * w;
      g.lineWidth = 1 + r() * 2;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 6, h); g.stroke();
    }
  });
  veiasDoOlho = { mapa, acesas, iris };
  return veiasDoOlho;
}

export function criarOlhoGigante() {
  const f = formasDoOlhoGigante();
  const tx = texturasDoOlho();
  const corpoMat = materialDoCorpo({ metalness: 0.4, roughness: 0.4, envMapIntensity: 1 });
  const u = corpoMat.userData.u;
  const raiz = new THREE.Group();
  raiz.add(new THREE.Mesh(f.tentaculos, corpoMat));
  const cavidade = new THREE.Group();
  cavidade.rotation.x = INCLINA_OLHO;
  raiz.add(cavidade);
  cavidade.add(new THREE.Mesh(f.cavidade, corpoMat));
  const escleraMat = new THREE.MeshStandardMaterial({
    map: tx.mapa, roughness: 0.2, metalness: 0, envMapIntensity: 0.9, emissive: '#ff2020', emissiveMap: tx.acesas, emissiveIntensity: 0,
  });
  const irisMat = new THREE.MeshStandardMaterial({ map: tx.iris, color: '#c8f03c', emissive: '#c8f03c', emissiveMap: tx.iris, emissiveIntensity: 0.6, roughness: 0.25 });
  const pupilaMat = new THREE.MeshStandardMaterial({ color: '#050307', roughness: 0.1, emissive: '#ff5fd2', emissiveIntensity: 0 });
  const globo = new THREE.Group();
  globo.rotation.order = 'YXZ';
  const pupila = new THREE.Mesh(f.pupila, pupilaMat);
  pupila.position.z = R_OLHO + 0.2;
  globo.add(new THREE.Mesh(f.esclera, escleraMat), new THREE.Mesh(f.iris, irisMat), pupila);
  cavidade.add(globo);
  const reflexo = new THREE.Mesh(f.reflexo, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }));
  reflexo.position.set(-13, 15, 33);
  cavidade.add(reflexo);
  const cima = new THREE.Group();
  const baixo = new THREE.Group();
  cima.add(new THREE.Mesh(f.palpebraDeCima, corpoMat));
  baixo.add(new THREE.Mesh(f.palpebraDeBaixo, corpoMat));
  cavidade.add(cima, baixo);
  const m = { id: 'olho', raiz, materiais: { corpo: corpoMat, outros: [escleraMat] }, u, formaDosPedacos: f.cavidade, extrasDosPedacos: f.pedacos };
  let abertura = 1; // 1 aberto, 0 fechado
  let olharX = 0;
  let olharY = 0;
  let dilata = 0;
  let vermelho = 0;
  const tingeFuria = new THREE.Color(1.5, 0.62, 0.5);
  const corIris = new THREE.Color();
  m.reiniciar = () => {
    abertura = 1;
    olharX = 0;
    olharY = 0;
  };
  m.animar = (c, t, x) => {
    const a = c.ataque;
    const olho = c.partes[0];
    const ruge = c.rugido > 0 ? c.rugido / RUGIDO : 0;
    const kg = avisoDe(c, 'guiados');
    const kl = avisoDe(c, 'lagrimas');
    // pálpebras: fecham (blindado) e abrem bem no rugido
    abertura = aproxima(abertura, c.fechado ? 0 : 1 + ruge * 0.25, 14, x.dt);
    const ab = suave(L.clamp(abertura, 0, 1.25));
    cima.rotation.x = ABRE.cima * ab;
    baixo.rotation.x = ABRE.baixo * ab + (kl >= 0 ? Math.sin(t * 60) * 0.04 : 0);
    // a íris olha para a nave; na varredura, segue o raio
    let alvoX = L.clamp(Math.atan2(x.jx - x.x, Math.max(60, L.Y_JOGADOR - x.y)) * 0.9, -0.7, 0.7);
    if (a && a.tipo === 'varredura') {
      const ang = a.fase === 'ativo' ? a.ang : (a.de + a.ate) / 2;
      alvoX = L.clamp(Math.atan2(Math.cos(ang), Math.sin(ang)), -0.8, 0.8);
    }
    olharX = aproxima(olharX, alvoX, a && a.tipo === 'varredura' && a.fase === 'ativo' ? 30 : 6, x.dt);
    olharY = aproxima(olharY, 0.12, 4, x.dt);
    const treme = (kl >= 0 ? 0.035 : 0) + ruge * 0.05;
    globo.rotation.set(olharY + Math.sin(t * 70) * treme, olharX + Math.cos(t * 63) * treme, 0);
    // pupila: fina (de gato); dilata antes dos guiados; fininha no rugido
    dilata = aproxima(dilata, kg >= 0 ? 1 : 0, 10, x.dt);
    const raio = 6 + 6 * dilata - ruge * 3;
    pupila.scale.set(raio * (0.35 + 0.65 * dilata), raio * 2.1 * (1 - 0.35 * dilata), 1.2);
    pupilaMat.emissiveIntensity = dilata * 2.2;
    // cores: lima; vermelha antes e durante a varredura; laranja na 2ª fase
    vermelho = aproxima(vermelho, a && a.tipo === 'varredura' ? 1 : 0, 10, x.dt);
    corIris.copy(c.fase2 ? COR.furia[2] : COR.lima).lerp(COR.vermelho, vermelho);
    irisMat.color.copy(corIris);
    irisMat.emissive.copy(corIris);
    irisMat.emissiveIntensity = 0.55 + vermelho * 1.6 + pos(kl) * 1.2 + ruge * 2 + (c.fase2 ? 0.4 : 0);
    // 2ª fase: as veias acendem e a carne fica mais vermelha
    escleraMat.emissiveIntensity = c.fase2 ? 0.75 + 0.35 * Math.sin(t * 6) : 0;
    piscarBranco(escleraMat, olho.flash, COR.vermelho, escleraMat.emissiveIntensity);
    corpoMat.color.copy(c.fase2 ? tingeFuria : BRANCO);
    u.uTempo.value = t;
    u.uOnda.value = 1 + (c.fase2 ? 0.6 : 0) + ruge;
  };
  m.brilhar = (c, t, B) => {
    const kg = pos(avisoDe(c, 'guiados'));
    const kl = pos(avisoDe(c, 'lagrimas'));
    if (abertura > 0.3) {
      B.em(pupila, 0, 0, 0.5, 18 + 30 * kg + 30 * vermelho, kg > 0 ? COR.rosa : corIris, (0.25 + kg * 0.9 + vermelho * 0.6) * Math.min(1, abertura));
    }
    if (kl > 0) for (const dx of [-36, -12, 12, 36]) B.campo(dx, 40, 8 + 16 * kl, COR.ambar, 0.6 + 0.4 * Math.sin(t * 30 + dx));
    if (c.fase2 && B.nivel <= 1) B.campo(0, 0, 120, COR.furia[2], 0.12 + 0.05 * Math.sin(t * 6));
  };
  return m;
}

/* ======================================================================================================== */
/* ---------- Colosso Lunar (etapa F, o chefão da Lua partida, só na campanha) ---------- */
// Gigante feito de pedra da lua (cinza clara, para se destacar do céu roxo), de pé e de frente para a câmera: a
// cabeça grande entre os ombros, com olhos e coroa de cristal; ombros com espinhos de cristal; braços grossos; e o corpo de
// baixo em pedaços soltos que flutuam presos por energia. Os punhos também são soltos (é a energia que segura tudo):
// o soco é o punho que voa até a coluna marcada e volta. No peito, atrás de duas placas de pedra, fica o coração de
// cristal; as placas abrem depois de cada soco e o coração fica à mostra (fechadas, a luz dele escapa pelas frestas).
// Avisos com o corpo: o punho que vai socar sobe, treme e acende (e cresce quando desce, como se viesse para a tela);
// antes da chuva de pedras os dois punhos sobem dos lados da cabeça e acendem juntos; os olhos acendem mais. Na fúria, as rachaduras, os olhos e os cristais ficam da cor
// da lava (cor2), a pedra esquenta e ele pega fogo; no rugido, abre a boca.
// Tudo é montado de pé (x para a direita, y para cima na tela, z saindo do peito para a câmera) dentro do grupo `pe`,
// girado para ficar de frente para a câmera: um ponto (x, y) do grupo aparece na tela a (x, -y) px do meio do chefão.

const DEF_COLOSSO = CHEFES.find((d) => d.id === 'colosso');
const GIRO_PE = new THREE.Matrix4().makeRotationX(-INCLINACAO);
const ROCHA = { base: '#81848f', escura: '#5b5e69', clara: '#a6a9b3', funda: '#1c1d25' };
const CABECA = { pos: [0, 45, 9], escala: 1.25 }; // a cabeça (grupo próprio) e o tamanho dela
const Y_CORACAO = -COLOSSO.coracao[1]; // no grupo de pé (na tela, o coração fica abaixo do meio)
const Z_PLACAS = 28; // as placas do peito ficam na frente do coração
const PUNHOS_PARADOS = COLOSSO.punhos.map(([dx, dy]) => new THREE.Vector3(dx, -dy, 8));

// Pedra com facetas (icosaedro amassado, com crateras rasas): cada `semente` dá uma pedra diferente.
const pedrasDoColosso = new Map();
function pedraDoColosso(semente, detalhe = 2) {
  const chave = `${semente}:${detalhe}`;
  if (pedrasDoColosso.has(chave)) return pedrasDoColosso.get(chave);
  const g = new THREE.IcosahedronGeometry(1, detalhe);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  const r = sorteio(semente * 7 + 3);
  const amassados = [0, 1, 2].map(() => new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize());
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let k = 1 + 0.13 * Math.sin(v.x * 3.3 + semente) * Math.cos(v.y * 2.9 - semente * 0.7) * Math.sin(v.z * 3.1 + 1.7)
      + 0.05 * Math.sin(v.x * 9 + semente * 2) * Math.sin(v.y * 8 + 1) * Math.sin(v.z * 7);
    for (const c of amassados) k -= Math.max(0, v.dot(c) - 0.78) * 0.7;
    p.setXYZ(i, v.x * k, v.y * k, v.z * k);
  }
  g.computeVertexNormals();
  pedrasDoColosso.set(chave, g);
  return g;
}

// Cristal de 6 lados com a ponta, de `base` até `ponta` (espinhos dos ombros, coroa, nós dos dedos).
function cristal(base, ponta, raio) {
  const a = new THREE.Vector3(...base);
  const b = new THREE.Vector3(...ponta);
  const meio = a.clone().lerp(b, 0.72).toArray();
  return [osso(base, meio, raio, raio * 0.92, 6), conePara(meio, ponta, raio * 0.95, 6)];
}

// Placa do peito (a da direita; a da esquerda é espelhada): laje de pedra com facetas, da dobradiça (x = 0) até o meio
// do peito. A borda de dentro é em zigue-zague: fechadas, as duas placas se tocam nas pontas e deixam frestas por onde
// escapa a luz do coração.
function lajeDoPeito() {
  const pts = [[-1, 19], [-12, 21.5], [-22.5, 18.5], [-22, 11], [-24.6, 4], [-22, -4], [-24.6, -11], [-22.5, -18.5], [-12, -21.5], [-1, -19], [1, 0]];
  const forma = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(forma, { depth: 2.4, bevelEnabled: true, bevelThickness: 2, bevelSize: 2.2, bevelSegments: 1, curveSegments: 1 });
  g.translate(0, 0, -1.2);
  // a frente amassada (pedra, não chapa): o mesmo ponto anda igual em todos os triângulos, então não abre buraco
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    if (z > 0) p.setZ(i, z + 0.9 * Math.sin(x * 0.45 + 1.3) * Math.sin(y * 0.38 + 0.4) + 0.45 * Math.sin(x * 1.1 - y * 0.9));
  }
  g.computeVertexNormals();
  return g;
}

// Rachaduras acesas sobre a pedra: cada linha [x, y] (vista de frente) vai para a superfície (o primeiro ponto da
// pedra que a câmera vê), um pouco para fora, em zigue-zague.
function rachaduras(alvo, linhas, raio, r) {
  const ray = new THREE.Raycaster();
  const origem = new THREE.Vector3();
  const frente = new THREE.Vector3(0, 0, -1);
  const geos = [];
  for (const linha of linhas) {
    const pts = [];
    for (let i = 0; i < linha.length; i++) {
      pts.push(linha[i]);
      if (i < linha.length - 1) {
        const [ax, ay] = linha[i];
        const [bx, by] = linha[i + 1];
        const nx = -(by - ay);
        const ny = bx - ax;
        const n = Math.hypot(nx, ny) || 1;
        const desvio = (r() - 0.5) * 0.5 * Math.hypot(bx - ax, by - ay);
        pts.push([(ax + bx) / 2 + (nx / n) * desvio, (ay + by) / 2 + (ny / n) * desvio]);
      }
    }
    const sobre = [];
    for (const [x, y] of pts) {
      ray.set(origem.set(x, y, 400), frente);
      const hit = ray.intersectObject(alvo, false)[0];
      if (hit) sobre.push([x, y, hit.point.z + 0.6]);
    }
    for (let i = 0; i < sobre.length - 1; i++) geos.push({ geo: osso(sobre[i], sobre[i + 1], raio * (1 - (i / sobre.length) * 0.5), raio * (1 - ((i + 1) / sobre.length) * 0.5), 5), cor: '#ffffff' });
  }
  return geos.length ? juntar(geos) : new THREE.BufferGeometry();
}

let colossoPronto = null;
function formasDoColosso() {
  if (colossoPronto) return colossoPronto;
  const r = sorteio(91);
  const corpo = [];
  const pedra = (lista, semente, detalhe, x, y, z, sx, sy, sz, cor, rz = 0, rx = 0) =>
    lista.push({ geo: pedraDoColosso(semente, detalhe), cor, mat: mat(x, y, z, rx, 0, rz, [sx, sy, sz]) });
  // tronco: o peito largo, a barriga (com o buraco do coração na frente) e o quadril
  pedra(corpo, 3, 3, 0, 24, -4, 44, 21, 22, ROCHA.base);
  pedra(corpo, 5, 2, 0, -5, -10, 33, 25, 18, ROCHA.escura);
  pedra(corpo, 8, 2, 0, -35, -6, 26, 10, 15, ROCHA.base, 0.05);
  // pedras presas nos lados do peito e na barriga (dão volume e quebram o contorno)
  pedra(corpo, 11, 2, -31, 8, 4, 14, 13, 11, ROCHA.clara, 0.4);
  pedra(corpo, 13, 2, 31, 8, 4, 14, 13, 11, ROCHA.clara, -0.4);
  pedra(corpo, 15, 1, -20, -24, 6, 10, 8, 9, ROCHA.base, 0.3);
  pedra(corpo, 16, 1, 20, -24, 6, 10, 8, 9, ROCHA.base, -0.3);
  // a borda do buraco do coração: um anel de pedra em volta e o fundo escuro
  corpo.push({ geo: new THREE.TorusGeometry(25, 4.2, 6, 14), cor: ROCHA.clara, mat: mat(0, Y_CORACAO, 13) });
  corpo.push({ geo: new THREE.CircleGeometry(25, 16), cor: ROCHA.funda, mat: mat(0, Y_CORACAO, 11.5) });
  for (const s of [-1, 1]) {
    // ombros: pedras grandes; braço de cima, cotovelo e antebraço (o punho fica solto, preso por energia)
    pedra(corpo, 17 + s, 2, s * 50, 31, -1, 19, 17, 17, ROCHA.clara, s * 0.3);
    pedra(corpo, 20 + s, 1, s * 56, 14, 2, 10, 13, 10, ROCHA.escura, s * 0.35);
    pedra(corpo, 23 + s, 1, s * 62, 0, 4, 10, 9, 10, ROCHA.base);
    pedra(corpo, 26 + s, 1, s * 64, -10, 6, 8.5, 9, 8.5, ROCHA.escura, -s * 0.1);
  }
  // cabeça (grupo próprio, vira para a nave): o crânio, a testa grossa e o queixo (outro grupo, abre no rugido)
  const cabeca = [];
  pedra(cabeca, 31, 2, 0, 0, 0, 15, 12, 12.5, ROCHA.clara);
  pedra(cabeca, 33, 1, 0, 4.6, 8, 15.5, 4, 6, ROCHA.escura);
  pedra(cabeca, 35, 1, -11, -3, 5, 5, 6, 6, ROCHA.base, 0.3);
  pedra(cabeca, 36, 1, 11, -3, 5, 5, 6, 6, ROCHA.base, -0.3);
  const queixo = [];
  pedra(queixo, 38, 1, 0, -4, 5, 11, 5, 8, ROCHA.base);
  // pedaços soltos embaixo do quadril (flutuam), cada um com a própria forma
  const soltos = [[-22, -52, -4, 10, 41], [18, -56, 0, 9, 43], [-2, -66, 2, 7.5, 45], [33, -45, -2, 7, 47], [-36, -41, -3, 6, 49]]
    .map(([x, y, z, tam, semente]) => ({ x, y, z, geo: juntar([{ geo: pedraDoColosso(semente, 1), cor: ROCHA.escura, mat: mat(0, 0, 0, r(), r(), r(), [tam, tam * 0.8, tam]) }]) }));
  // punho (os dois iguais, um espelhado): a pedra do punho, os nós dos dedos embaixo
  const punho = [];
  pedra(punho, 51, 2, 0, 0, 0, 16, 15, 15, ROCHA.clara);
  for (let k = 0; k < 4; k++) pedra(punho, 53 + k, 1, -9 + k * 6, -11, 9, 4.6, 4.2, 4.6, ROCHA.base);
  // placa do peito (a da direita; a da esquerda é espelhada): sai da dobradiça (x = 0 do grupo) até o meio do peito
  const placa = juntar([{ geo: lajeDoPeito(), cor: ROCHA.clara }]);
  // cristais (um material só, que muda de cor na fúria): espinhos dos ombros, coroa, nós dos dedos e a borda do coração
  const cristaisDoCorpo = [];
  for (const s of [-1, 1]) {
    for (const [bx, by, px, py, raio] of [[50, 42, 58, 62, 3.6], [60, 36, 74, 50, 3], [41, 40, 42, 55, 2.6]]) {
      for (const g of cristal([s * bx, by, -2], [s * px, py, -6], raio)) cristaisDoCorpo.push({ geo: g, cor: '#ffffff' });
    }
  }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * PI * 2 + 0.3;
    const x = Math.cos(a) * 27;
    const y = Y_CORACAO + Math.sin(a) * 27;
    for (const g of cristal([x, y, 13], [Math.cos(a) * 33, Y_CORACAO + Math.sin(a) * 33, 18], 1.7)) cristaisDoCorpo.push({ geo: g, cor: '#ffffff' });
  }
  const cristaisDaCabeca = [];
  for (const [bx, px, raio] of [[-8, -12, 2.2], [0, 0, 2.6], [8, 12, 2.2]]) {
    for (const g of cristal([bx, 8, -3], [px, bx ? 14 : 16.5, -6], raio)) cristaisDaCabeca.push({ geo: g, cor: '#ffffff' });
  }
  const cristaisDoPunho = [];
  for (const [x, z] of [[-6, 7], [0, 9], [6, 7]]) for (const g of cristal([x, -12, z], [x * 1.2, -19, z + 4], 1.7)) cristaisDoPunho.push({ geo: g, cor: '#ffffff' });
  // olhos: duas fendas de cristal, puxadas para baixo no meio (cara brava)
  const olhos = juntar([-1, 1].map((s) => ({ geo: new THREE.OctahedronGeometry(1, 0), cor: '#ffffff', mat: mat(s * 6.4, 0.8, 11.6, 0, 0, s * 0.35, [4.4, 1.9, 1.6]) })));
  // o coração: cristal grande (que pulsa) e quatro pequenos em volta
  const coracao = juntar([
    { geo: new THREE.OctahedronGeometry(1, 0), cor: '#ffffff', mat: mat(0, 0, 0, 0, 0, 0, [11, 16, 7]) },
    ...[[-12, 7, 0.5], [12, 7, -0.5], [-11, -9, -0.6], [11, -9, 0.6]].map(([x, y, rz]) => ({ geo: new THREE.OctahedronGeometry(1, 0), cor: '#ffffff', mat: mat(x, y, -2, 0, 0, rz, [3, 5.5, 3]) })),
  ]);
  // as rachaduras acesas, em cima das pedras de cada parte
  const geoCorpo = juntar(corpo);
  const alvoCorpo = new THREE.Mesh(geoCorpo);
  alvoCorpo.updateMatrixWorld(true);
  const veiasDoCorpo = rachaduras(alvoCorpo, [
    [[-16, 18], [-22, 26], [-18, 34], [-28, 41]], [[16, 18], [23, 25], [19, 34], [29, 40]], [[-3, 21], [2, 30], [-2, 40]],
    [[-26, -14], [-31, -22], [-27, -30]], [[26, -16], [31, -24]], [[-40, 25], [-50, 33], [-60, 27]], [[40, 26], [51, 35], [61, 29]],
    [[-58, 16], [-56, 8]], [[58, 15], [55, 7]], [[-10, -36], [-4, -40], [6, -37]],
  ], 1.05, r);
  const alvoCabeca = new THREE.Mesh(juntar(cabeca));
  alvoCabeca.updateMatrixWorld(true);
  const veiasDaCabeca = rachaduras(alvoCabeca, [[[-12, 2], [-9, -4], [-11, -8]], [[12, 2], [9, -4], [11, -8]], [[-2, 9], [2, 12]]], 0.7, r);
  const alvoPunho = new THREE.Mesh(juntar(punho));
  alvoPunho.updateMatrixWorld(true);
  const veiasDoPunho = rachaduras(alvoPunho, [[[-10, 6], [-3, 2], [4, 7], [11, 3]], [[-4, -4], [2, -7], [9, -4]]], 0.85, r);
  const alvoPlaca = new THREE.Mesh(placa);
  alvoPlaca.updateMatrixWorld(true);
  const veiasDaPlaca = rachaduras(alvoPlaca, [[[-3, 15], [-9, 9], [-7, 2]], [[-5, -7], [-12, -12], [-10, -18]], [[-15, 17], [-18, 10]]], 0.8, r);
  // para a explosão: o corpo e a cabeça já de pé, no lugar do chefão
  const pedacos = geoCorpo.clone().applyMatrix4(GIRO_PE);
  const cabecaPedacos = alvoCabeca.geometry.clone().applyMatrix4(new THREE.Matrix4().makeScale(CABECA.escala, CABECA.escala, CABECA.escala))
    .applyMatrix4(new THREE.Matrix4().makeTranslation(...CABECA.pos)).applyMatrix4(GIRO_PE);
  colossoPronto = {
    corpo: geoCorpo, cabeca: alvoCabeca.geometry, queixo: juntar(queixo), punho: alvoPunho.geometry, placa, veiasDaPlaca, soltos, olhos, coracao,
    cristaisDoCorpo: juntar(cristaisDoCorpo), cristaisDaCabeca: juntar(cristaisDaCabeca), cristaisDoPunho: juntar(cristaisDoPunho),
    veiasDoCorpo, veiasDaCabeca, veiasDoPunho, pedacos, cabecaPedacos,
  };
  return colossoPronto;
}

export function criarColosso() {
  const f = formasDoColosso();
  const corCristal = new THREE.Color(DEF_COLOSSO.cor);
  const corFuria = new THREE.Color(DEF_COLOSSO.cor2);
  const corpoMat = materialDoCorpo({ metalness: 0.05, roughness: 0.88, envMapIntensity: 0.45, flatShading: true });
  const u = corpoMat.userData.u;
  // rachaduras e olhos: só luz (a cor muda na fúria); cristais: pedra brilhante que também acende
  const veiaMat = new THREE.MeshBasicMaterial({ color: corCristal.clone(), toneMapped: false });
  const olhoMat = new THREE.MeshBasicMaterial({ color: corCristal.clone(), toneMapped: false });
  const cristalMat = new THREE.MeshStandardMaterial({ color: '#b8f4ff', emissive: corCristal.clone(), emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.1, flatShading: true });
  const coracaoMat = new THREE.MeshStandardMaterial({ color: '#d8fbff', emissive: corCristal.clone(), emissiveIntensity: 0.9, roughness: 0.08, metalness: 0.1, flatShading: true });
  const raiz = new THREE.Group();
  const pe = new THREE.Group();
  pe.rotation.x = -INCLINACAO;
  raiz.add(pe);
  pe.add(new THREE.Mesh(f.corpo, corpoMat), new THREE.Mesh(f.veiasDoCorpo, veiaMat), new THREE.Mesh(f.cristaisDoCorpo, cristalMat));
  const cabeca = new THREE.Group();
  cabeca.position.set(...CABECA.pos);
  cabeca.scale.setScalar(CABECA.escala);
  const queixo = new THREE.Group();
  queixo.position.set(0, -6, 2);
  queixo.add(new THREE.Mesh(f.queixo, corpoMat));
  cabeca.add(new THREE.Mesh(f.cabeca, corpoMat), new THREE.Mesh(f.veiasDaCabeca, veiaMat), new THREE.Mesh(f.cristaisDaCabeca, cristalMat), new THREE.Mesh(f.olhos, olhoMat), queixo);
  pe.add(cabeca);
  // o coração e as duas placas na frente (cada placa gira na dobradiça do lado de fora)
  const coracao = new THREE.Mesh(f.coracao, coracaoMat);
  coracao.position.set(0, Y_CORACAO, 19);
  pe.add(coracao);
  const placas = [-1, 1].map((s) => {
    const dobradica = new THREE.Group();
    dobradica.position.set(s * 27, Y_CORACAO, Z_PLACAS + (s < 0 ? 0.5 : 0)); // a da esquerda um pouco na frente
    const m = new THREE.Group();
    m.add(new THREE.Mesh(f.placa, corpoMat), new THREE.Mesh(f.veiasDaPlaca, veiaMat));
    if (s < 0) m.scale.x = -1;
    dobradica.add(m);
    pe.add(dobradica);
    return { s, dobradica };
  });
  const soltos = f.soltos.map((o, i) => {
    const m = new THREE.Mesh(o.geo, corpoMat);
    m.position.set(o.x, o.y, o.z);
    pe.add(m);
    return { m, o, fase: i * 1.7 };
  });
  // os punhos ficam soltos na raiz (voam até a coluna do soco); cada um gira como o grupo de pé
  const punhos = [-1, 1].map((s, i) => {
    const g = new THREE.Group();
    const dentro = new THREE.Group();
    dentro.scale.x = s < 0 ? -1 : 1; // o da esquerda é o mesmo punho espelhado
    dentro.add(new THREE.Mesh(f.punho, corpoMat), new THREE.Mesh(f.veiasDoPunho, veiaMat), new THREE.Mesh(f.cristaisDoPunho, cristalMat));
    g.add(dentro);
    g.rotation.order = 'XYZ';
    raiz.add(g);
    return { s, i, g, pos: new THREE.Vector3(), carga: 0 };
  });
  const m = {
    id: 'colosso', raiz, materiais: { corpo: corpoMat, outros: [cristalMat, coracaoMat] }, u,
    formaDosPedacos: f.pedacos, extrasDosPedacos: [f.cabecaPedacos],
  };
  let abertura = 0; // placas do peito: 0 fechadas, 1 abertas
  let ergue = 0; // os dois punhos por cima da cabeça (chuva de pedras)
  let olhar = 0;
  const tingeFuria = new THREE.Color(1.35, 0.78, 0.7);
  const corAgora = new THREE.Color();
  const v = new THREE.Vector3();
  const alvo = new THREE.Vector3();
  const parado = new THREE.Vector3();
  const emCima = new THREE.Vector3();
  // ponto do grupo de pé → raiz (os punhos andam na raiz)
  const deP = (x, y, z, saida) => saida.set(x, y, z).applyMatrix4(GIRO_PE);
  // a coluna `cx` da tela, na altura da nave, no espaço da raiz do chefão que está em (x, y)
  const noChao = (cx, x, y, saida) => saida.set(cx - x, 0, Z(L.Y_JOGADOR + 8 - y));
  m.reiniciar = () => {
    abertura = 0;
    ergue = 0;
    olhar = 0;
    for (const p of punhos) p.carga = 0;
  };
  m.animar = (c, t, x) => {
    const a = c.ataque;
    const ruge = c.rugido > 0 ? c.rugido / RUGIDO : 0;
    const kp = avisoDe(c, 'pedras');
    const socando = a && (a.tipo === 'soco' || a.tipo === 'punhos');
    // respira devagar; a cabeça olha para a nave; no rugido abre a boca
    pe.position.copy(deP(0, Math.sin(t * 1.7) * 1.2, 0, v));
    olhar = aproxima(olhar, L.clamp((x.jx - x.x) / 260, -0.4, 0.4), 4, x.dt);
    cabeca.rotation.set(-0.08 + ruge * 0.2, olhar, Math.sin(t * 0.9) * 0.04);
    queixo.rotation.x = ruge * 0.7 + pos(kp) * 0.25;
    // placas do peito: abrem depois do soco
    abertura = aproxima(abertura, c.fechado ? 0 : 1, c.fechado ? 12 : 8, x.dt);
    const ab = suave(L.clamp(abertura, 0, 1));
    for (const pl of placas) {
      pl.dobradica.rotation.y = pl.s * 1.3 * ab;
      pl.dobradica.position.x = pl.s * (27 + 5 * ab);
    }
    // coração: gira e pulsa (mais forte aberto)
    coracao.rotation.y = t * 0.9;
    const bate = 1 + (0.04 + 0.06 * ab) * Math.max(0, Math.sin(t * 6));
    coracao.scale.setScalar(bate);
    // pedaços de baixo: flutuam
    for (const s of soltos) s.m.position.set(s.o.x + Math.sin(t * 1.3 + s.fase) * 1.6, s.o.y + Math.sin(t * 1.9 + s.fase) * 2.4, s.o.z);
    // punhos: parados ao lado do corpo; sobem e acendem antes do soco; voam até a coluna; voltam
    ergue = aproxima(ergue, kp >= 0 ? 1 : 0, kp >= 0 ? 7 : 4, x.dt);
    for (const pn of punhos) {
      const base = PUNHOS_PARADOS[pn.i];
      deP(base.x, base.y + Math.sin(t * 2.1 + pn.i * 2) * 1.6, base.z, parado);
      deP(pn.s * 31, 50, 16, emCima);
      v.copy(parado).lerp(emCima, suave(ergue));
      let carga = 0.6 * pos(kp); // antes da chuva de pedras os dois acendem (sem ficar brancos)
      let inclina = -0.5 * suave(ergue);
      let escala = 1;
      const j = socando ? a.punhos.indexOf(pn.i) : -1;
      const avisando = c.ataque && c.ataque.fase === 'aviso' && (c.ataque.tipo === 'soco' || c.ataque.tipo === 'punhos') && c.ataque.punhos.includes(pn.i);
      if (avisando) {
        // sobe para trás e treme (o aviso), cada vez mais aceso
        const k = avisoDe(c, c.ataque.tipo);
        deP(base.x + pn.s * 6 * k, base.y + 22 * suave(k), base.z - 6 * k, v);
        v.x += Math.sin(t * 60 + pn.i) * 1.4 * k;
        carga = k;
        inclina = -0.35 * k;
      } else if (j >= 0) {
        // o soco: desce como um foguete até o chão da coluna e fica lá até o fim
        const k = L.clamp((SOCO_SEG - a.t) / SOCO_DESCIDA, 0, 1);
        deP(base.x + pn.s * 6, base.y + 22, base.z - 6, alvo);
        noChao(a.xs[j], x.x, x.y, emCima);
        v.copy(alvo).lerp(emCima, k * k);
        if (k >= 1) v.x += Math.sin(t * 70) * 1.2;
        carga = k >= 1 ? 0.4 : 1; // no chão, a luz baixa e aparece a pedra
        inclina = 0.5 * k;
        escala = 1 + 0.45 * k * k; // cresce ao descer, como se viesse para a tela
      } else if (c.retorno && !c.retorno.deCima && c.retorno.punhos.includes(pn.i)) {
        const k = 1 - Math.max(0, c.retorno.t) / VOLTA_DO_PUNHO;
        noChao(c.retorno.xs[c.retorno.punhos.indexOf(pn.i)], x.x, x.y, alvo);
        v.copy(alvo).lerp(parado, suave(k));
        carga = 0.4 * (1 - k);
        inclina = 0.5 * (1 - k);
        escala = 1 + 0.45 * (1 - suave(k));
      }
      pn.g.position.copy(v);
      pn.g.scale.setScalar(escala);
      pn.g.rotation.set(-INCLINACAO + inclina, 0, pn.s * 0.1 * Math.sin(t * 1.3));
      pn.carga = carga;
    }
    // cores: rachaduras e cristais azuis; na fúria, da cor da lava
    corAgora.copy(c.fase2 ? corFuria : corCristal);
    const pulsa = 0.85 + 0.2 * Math.sin(t * 3.2) + (c.fase2 ? 0.25 * Math.sin(t * 9) : 0);
    veiaMat.color.copy(corAgora).multiplyScalar(pulsa * (1 + 0.6 * ruge));
    olhoMat.color.copy(corAgora).multiplyScalar(1.3 + 0.8 * pos(kp) + ruge + Math.max(...punhos.map((pn) => pn.carga)) * 0.6);
    cristalMat.emissive.copy(corAgora);
    cristalMat.emissiveIntensity = 0.45 + 0.25 * pulsa + ruge * 0.8;
    coracaoMat.emissive.copy(corAgora);
    piscarBranco(coracaoMat, c.partes[0].flash, corAgora, 0.7 + 0.9 * ab + 0.3 * Math.sin(t * 6));
    corpoMat.color.copy(c.fase2 ? tingeFuria : BRANCO);
    u.uTempo.value = t;
  };
  m.brilhar = (c, t, B) => {
    const cor = c.fase2 ? COR.furia[c.indice] : COR_CRISTAL;
    const ab = suave(L.clamp(abertura, 0, 1));
    const kp = pos(avisoDe(c, 'pedras'));
    for (const s of [-1, 1]) B.em(cabeca, s * 6.4, 0.8, 13, 11 + 7 * kp, cor, 0.6 + 0.4 * kp);
    if (ab > 0.15) B.em(coracao, 0, 0, 8, 26 + 22 * ab + 6 * Math.sin(t * 6), cor, 0.3 + 0.55 * ab);
    else B.em(pe, 0, Y_CORACAO, Z_PLACAS + 4, 16 + 3 * Math.sin(t * 6), cor, 0.22); // fechado: a luz que escapa pelas frestas
    for (const pn of punhos) {
      if (pn.carga > 0.02) B.em(pn.g, 0, -4, 12, 14 + 34 * pn.carga, pn.carga > 0.8 ? COR.branco : cor, 0.3 + 0.8 * pn.carga);
      else if (B.nivel <= 1) B.em(pn.g, 0, 10, 4, 10, cor, 0.3); // a energia que segura o punho no braço
    }
    if (kp > 0) B.em(pe, 0, 62, 12, 12 + 30 * kp, cor, 0.35 + 0.6 * kp); // a energia entre as mãos, antes das pedras
    if (B.nivel <= 1) for (const s of soltos) B.em(s.m, 0, 0, 0, 12, cor, 0.18); // os pedaços de baixo, presos por energia
    if (c.fase2 && B.nivel <= 1) {
      B.campo(0, 0, 130, COR.furia[c.indice], 0.12 + 0.05 * Math.sin(t * 6));
      for (const s of [-1, 1]) B.em(pe, s * 50, 44, 0, 22 + 6 * Math.sin(t * 11 + s), COR.fogo, 0.45); // os ombros pegando fogo
    }
  };
  return m;
}
const COR_CRISTAL = new THREE.Color(DEF_COLOSSO.cor);

/* ---------- todos ---------- */

const FABRICAS = { 'nave-mae': criarNaveMae, rainha: criarRainha, olho: criarOlhoGigante, colosso: criarColosso };

// O modelo 3D do chefão `id` (o id de CHEFES em dados.js).
export function criarChefe3d(id) {
  return (FABRICAS[id] || criarNaveMae)();
}
