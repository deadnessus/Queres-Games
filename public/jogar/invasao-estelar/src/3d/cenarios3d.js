// Os quatro cenários 3D do fundo (etapas A e C do plano 3D, issues #31 e #33), um para cada par de ondas, como no
// 2D (cenario.js): Órbita em chamas, Batalha das frotas, Cemitério de naves e Lua partida. Cada um é um grupo com as
// próprias coisas; o espaço em volta (câmera, céu, estrelas, poeira, clarões, o salto) fica em orbita.js.
// Cada cenário: { grupo, ceu (as 4 cores do céu do 2D), luz, atualizar(t, dt, B, nivel), definirNivel(n), esconder() }
// (B: os brilhos do fundo, fundo.js). Só desenho: nada daqui muda a partida.
import * as THREE from '../../vendor/three-r170/three.module.min.js';
import { CENARIOS } from '../cenario.js?v=19';
import { materialDoCorpo } from './modelos.js?v=19';
import {
  sorteio, textura, brilho, nebulosa, pontoDaTela, CIMA, cruzador3d, formaDoDestroco, formaDaPedra, materialDosCruzadores,
  criarRaios,
} from './fundo.js?v=19';

const PI = Math.PI;
const EIXO_X = new THREE.Vector3(1, 0, 0);
const EIXO_Y = new THREE.Vector3(0, 1, 0);
const EIXO_Z = new THREE.Vector3(0, 0, 1);
const v = new THREE.Vector3();
const w = new THREE.Vector3();
// x dentro de [a, b), dando a volta
const volta = (x, a, b) => a + ((((x - a) % (b - a)) + (b - a)) % (b - a));
const suave = (a, b, x) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
// um ponto do modelo (local) no mundo
const noMundo = (obj, [x, y, z], saida = v) => saida.set(x, y, z).applyMatrix4(obj.matrixWorld);
const piscar = (t, fase) => 0.75 + 0.25 * Math.sin(t * 9 + fase) * Math.sin(t * 5.3 + fase * 2);

/* ======================= 0. Órbita em chamas ======================= */
// Um planeta de lava embaixo, à esquerda, nebulosas e destroços de naves grandes pegando fogo (etapa A).

// Rachaduras de lava (acesas) e a superfície escura do planeta.
function texturasDoPlaneta() {
  const r = sorteio(7);
  const lava = textura(1024, 512, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    g.lineCap = 'round';
    g.filter = 'blur(1.2px)';
    for (let i = 0; i < 260; i++) {
      let x = r() * w;
      let y = h * (0.08 + r() * 0.84);
      g.strokeStyle = r() < 0.25 ? '#ffd24a' : '#ff6a1a';
      g.lineWidth = 0.6 + r() * 2;
      g.globalAlpha = 0.3 + r() * 0.5;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 7; k++) {
        x += (r() - 0.5) * 60;
        y += (r() - 0.5) * 36;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    // lagos de lava
    g.filter = 'blur(6px)';
    for (let i = 0; i < 24; i++) {
      g.globalAlpha = 0.35 + r() * 0.4;
      g.fillStyle = '#ff5a10';
      g.beginPath();
      g.ellipse(r() * w, h * (0.15 + r() * 0.7), 6 + r() * 22, 4 + r() * 12, r() * 3, 0, PI * 2);
      g.fill();
    }
  });
  const chao = textura(512, 256, (g, w, h) => {
    g.fillStyle = '#6a4434';
    g.fillRect(0, 0, w, h);
    g.filter = 'blur(4px)';
    for (let i = 0; i < 120; i++) {
      g.globalAlpha = 0.25 + r() * 0.35;
      g.fillStyle = r() < 0.5 ? '#2a1a14' : '#8a5a40';
      g.beginPath();
      g.ellipse(r() * w, r() * h, 8 + r() * 40, 5 + r() * 18, r() * 3, 0, PI * 2);
      g.fill();
    }
  });
  return { lava, chao };
}

// Destroço de uma nave grande, pegando fogo (casco escuro com janelas e rachaduras acesas).
let texturaDoCasco = null;
function destrocoEmChamas(r) {
  if (!texturaDoCasco) {
    const q = sorteio(21);
    texturaDoCasco = textura(256, 64, (g, w, h) => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        g.fillStyle = q() < 0.7 ? '#ffd9a0' : '#9fd8ff';
        g.globalAlpha = 0.5 + q() * 0.5;
        g.fillRect(Math.floor(q() * 60) * 4, 8 + Math.floor(q() * 12) * 4, 2, 1.5);
      }
      g.globalAlpha = 1;
      g.strokeStyle = '#ff6a1a';
      g.lineWidth = 2;
      g.filter = 'blur(1px)';
      for (let i = 0; i < 6; i++) {
        let x = q() * w;
        let y = q() * h;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 4; k++) {
          x += (q() - 0.5) * 30;
          y += (q() - 0.5) * 20;
          g.lineTo(x, y);
        }
        g.stroke();
      }
    });
  }
  // um cruzador partido ao meio: a frente (com a ponte e o bico) e, separada, a parte dos motores
  const grupo = new THREE.Group();
  const metal = new THREE.MeshLambertMaterial({ color: '#4a5068', emissive: '#ffffff', emissiveMap: texturaDoCasco, emissiveIntensity: 1.1 });
  const escuro = new THREE.MeshLambertMaterial({ color: '#2a2e3e' });
  const frente = new THREE.Mesh(new THREE.CylinderGeometry(9, 15, 90, 6), metal);
  frente.rotation.z = -PI / 2;
  frente.position.x = 20;
  const bico = new THREE.Mesh(new THREE.ConeGeometry(9, 30, 6), metal);
  bico.rotation.z = -PI / 2;
  bico.position.x = 80;
  const ponte = new THREE.Mesh(new THREE.BoxGeometry(22, 14, 12), escuro);
  ponte.position.set(-8, 15, 0);
  const antena = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 22, 4), escuro);
  antena.position.set(-12, 30, 0);
  grupo.add(frente, bico, ponte, antena);
  const motores = new THREE.Group();
  motores.position.set(-72, -8, 10);
  motores.rotation.set(0.25, 0.4, -0.3);
  const resto = new THREE.Mesh(new THREE.CylinderGeometry(15, 14, 38, 6), metal);
  resto.rotation.z = -PI / 2;
  motores.add(resto);
  for (const z of [-7, 7]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(5, 6, 12, 8), escuro);
    m.rotation.z = -PI / 2;
    m.position.set(-24, 0, z);
    motores.add(m);
  }
  grupo.add(motores);
  // pedacinhos soltos no meio da quebra
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(4 + r() * 6, 2 + r() * 3, 3 + r() * 5), escuro);
    b.position.set(-30 - r() * 22, (r() - 0.5) * 18, (r() - 0.5) * 18);
    b.rotation.set(r() * 3, r() * 3, r() * 3);
    grupo.add(b);
  }
  // focos de fogo na quebra (piscam)
  const fogos = [[-28, 2, 0, 70, '#ff7a2a'], [-44, -4, 6, 50, '#ffd24a'], [-20, 8, -6, 40, '#ff5a1a'], [30, 10, 4, 26, '#ff7a2a']]
    .map(([x, y, z, tam, cor]) => ({ p: [x, y, z], tam: tam * 0.85, cor, fase: r() * 10 }));
  grupo.scale.setScalar(0.85);
  grupo.rotation.set(0.25 + r() * 0.3, r() * PI, -0.2 + r() * 0.4);
  return { grupo, fogos, giro: (r() - 0.5) * 0.06 };
}

export function criarOrbitaEmChamas(r) {
  const grupo = new THREE.Group();
  const { lava, chao } = texturasDoPlaneta();
  const planeta = new THREE.Mesh(
    new THREE.SphereGeometry(420, 48, 32),
    new THREE.MeshLambertMaterial({ map: chao, emissive: '#ff5a10', emissiveMap: lava, emissiveIntensity: 1.6 }),
  );
  planeta.position.set(-470, -560, 140);
  planeta.rotation.set(0.4, 0.6, 0.2);
  const atmosfera = brilho('#ff5a28', 1300, 0.32);
  atmosfera.position.set(-520, -600, 120);
  const nebulosas = [
    nebulosa(5, ['140,80,255', '90,60,220', '255,90,200'], [420, -900, -700], 1500, 0.4, 0.55),
    nebulosa(9, ['70,120,255', '60,200,255', '120,80,255'], [-160, -1000, -1700], 2000, 2.1, 0.45),
  ];
  const destrocos = [0, 1].map((i) => {
    const d = destrocoEmChamas(r);
    d.u = i * 0.5 + r() * 0.2; // 0 = entrando em cima da tela, 1 = saindo embaixo
    d.lado = i ? 1 : -1; // passam pelos lados, longe do meio da batalha
    d.x = d.lado * (260 + r() * 120);
    return d;
  });
  grupo.add(planeta, atmosfera, ...nebulosas, ...destrocos.map((d) => d.grupo));
  return {
    grupo,
    ceu: CENARIOS[0].ceu,
    luz: { ceu: '#7f94ff', chao: '#40121a', forca: 0.5, sol: '#ffe6c8', solForca: 2.2, solPos: [700, 500, -400] },
    definirNivel(n) {
      for (const d of destrocos) d.grupo.visible = n <= 1;
      for (const s of nebulosas) s.visible = n <= 2;
      atmosfera.visible = n <= 2;
    },
    atualizar(t, dt, B, nivel) {
      planeta.rotation.y = 0.6 + t * 0.012;
      planeta.material.emissiveIntensity = 1.45 + 0.25 * Math.sin(t * 1.3);
      atmosfera.material.opacity = 0.3 + 0.04 * Math.sin(t * 0.9);
      nebulosas[0].material.rotation = 0.4 + t * 0.004;
      if (nivel > 1) return;
      // destroços descem devagar pela tela e voltam lá em cima
      for (const d of destrocos) {
        // de longe, acima da borda de cima da tela, até passar embaixo da câmera (cresce enquanto chega perto)
        d.u += dt / 55;
        if (d.u > 1) {
          d.u = 0;
          d.x = d.lado * (260 + r() * 120);
        }
        d.grupo.position.set(d.x, -150 - 350 * d.u, -2400 + 2800 * d.u);
        d.grupo.rotation.y += d.giro * dt;
        d.grupo.updateMatrixWorld();
        for (const f of d.fogos) B.por(noMundo(d.grupo, f.p), f.tam * piscar(t, f.fase), f.cor, 0.9);
      }
    },
    esconder() {},
  };
}

/* ======================= 1. Batalha das frotas ======================= */
// Cruzadores aliados (à esquerda, de frente para a direita) e alienígenas (à direita, de frente para a esquerda)
// trocando raios, com incêndios nos cascos atingidos. Descem devagar pela tela, como no 2D.

const FROTA = [
  // alienígena?, sx, sy inicial (na tela, de -1 a 1), distância da câmera, tamanho, quanto desce por segundo
  [false, -0.5, 0.78, 1500, 1, 0.016],
  [true, 0.52, 0.2, 1700, 1.05, 0.014],
  [false, -0.42, -0.5, 2200, 0.95, 0.012],
  [true, 0.5, -1.1, 2450, 1, 0.011],
  [false, -0.58, -1.65, 2800, 1.05, 0.01],
];
const DUELOS = [[0, 1], [1, 0], [2, 3], [3, 2], [2, 1], [3, 4], [4, 3], [1, 2]];
const NAVES_NA_QUALIDADE_BAIXA = 3;
// de onde cada nave atira, onde ela pega fogo e onde ficam os motores (pontos do modelo, com o tamanho do brilho)
const CANOS = { aliado: [[129, 31, 14], [129, 31, -14], [74, 31, 14], [74, 31, -14]], alien: [[196, 0, 34], [196, 0, -34], [40, 22, 0]] };
const INCENDIOS = { aliado: [[-60, 22, 10, 46], [70, 20, -16, 34], [-118, 17, 20, 30]], alien: [[-60, 30, 8, 44], [20, 24, -26, 34]] };
const MOTORES = {
  aliado: [[-186, 0, 15, 64, '#6ac8ff', 0.8], [-186, 0, -15, 64, '#6ac8ff', 0.8], [-40, 86, 0, 18, '#ff5050', 0.9]],
  alien: [[40, 24, 0, 60, '#7dff9a', 0.55], [196, 0, 34, 26, '#ff6a4c', 0.8], [196, 0, -34, 26, '#ff6a4c', 0.8]],
};

export function criarFrotas(r) {
  const grupo = new THREE.Group();
  const naves = FROTA.map(([alien, sx, sy, dist, tam, vel]) => {
    const g = cruzador3d(alien);
    g.scale.setScalar(tam);
    // um pouco virada e inclinada (aparece o costado), cada uma de um jeito
    g.rotation.set((r() - 0.5) * 0.2, (alien ? PI : 0) + (r() - 0.5) * 0.5, (r() - 0.5) * 0.1);
    grupo.add(g);
    const tipo = alien ? 'alien' : 'aliado';
    return { g, alien, tipo, sx, sy, dist, tam, vel, fase: r() * 10 };
  });
  const raios = criarRaios(grupo, 6);
  const duelos = DUELOS.map(([de, para], i) => ({ de, para, prox: 0.3 + i * 0.37 }));
  const nebulosas = [
    nebulosa(17, ['40,110,255', '0,190,220', '70,90,255'], [-380, -950, -900], 1700, 1.2, 0.5),
    nebulosa(23, ['120,70,255', '40,110,255', '0,150,220'], [300, -1000, -1800], 2100, 2.6, 0.45),
  ];
  grupo.add(...nebulosas);
  let nivel = 0;
  return {
    grupo,
    ceu: CENARIOS[1].ceu,
    luz: { ceu: '#8fb0ff', chao: '#141c44', forca: 0.6, sol: '#e8f0ff', solForca: 2.1, solPos: [-600, 700, -200] },
    // nas qualidades mais baixas ficam só as 3 naves da frente, sem incêndios e sem raios (o cenário continua cheio)
    definirNivel(n) {
      nivel = n;
      naves.forEach((x, i) => { x.g.visible = n <= 1 || i < NAVES_NA_QUALIDADE_BAIXA; });
      for (const s of nebulosas) s.visible = n <= 2;
      if (n > 1) raios.esconder();
    },
    atualizar(t, dt, B) {
      nebulosas[0].material.rotation = 1.2 + t * 0.003;
      for (const n of naves) {
        if (!n.g.visible) continue;
        n.sy = volta(n.sy - n.vel * dt, -1.6, 1.6);
        pontoDaTela(n.sx, n.sy, n.dist, n.g.position);
        n.g.updateMatrixWorld();
        if (nivel > 2) continue;
        if (nivel === 2) {
          for (const [x, y, z, tam, cor, forca] of MOTORES[n.tipo]) B.por(noMundo(n.g, [x, y, z]), tam * n.tam, cor, forca);
          continue;
        }
        for (const [x, y, z, tam] of INCENDIOS[n.tipo]) {
          B.por(noMundo(n.g, [x, y, z]), tam * n.tam * piscar(t, n.fase + x), x < 0 ? '#ff7a2a' : '#ffb04a', 0.6 + 0.25 * Math.sin(t * 11 + x));
        }
        for (const [x, y, z, tam, cor, forca] of MOTORES[n.tipo]) B.por(noMundo(n.g, [x, y, z]), tam * n.tam, cor, forca);
      }
      if (nivel > 1) return;
      // troca de raios entre as duas frotas (só entre naves perto uma da outra na tela)
      for (const d of duelos) {
        d.prox -= dt;
        if (d.prox > 0) continue;
        d.prox = 0.9 + r() * 1.2;
        const a = naves[d.de];
        const b = naves[d.para];
        if (Math.abs(a.sy - b.sy) > 1.05) continue;
        const canos = CANOS[a.tipo];
        noMundo(a.g, canos[Math.floor(r() * canos.length)], v);
        noMundo(b.g, [-120 + r() * 240, 10 + r() * 10, (r() - 0.5) * 44], w);
        raios.disparar(v, w, a.alien ? '#7dff9a' : '#78cdff', 3.5 * a.tam, 80 * b.tam);
      }
      raios.atualizar(dt, B);
    },
    esconder() { raios.esconder(); },
  };
}

/* ======================= 2. Cemitério de naves ======================= */
// Metades de cruzadores destruídos girando devagar, com brasas na parte arrancada e faíscas, um casco gigante bem ao
// fundo e estilhaços passando.

const DESTROCOS = [
  // alienígena?, lado (0: a frente; 1: a parte dos motores), sx, sy inicial, distância, tamanho, quanto desce por segundo
  [false, 1, 0.3, 0.2, 3400, 4.2, 0.003], // o casco gigante, bem longe
  [false, 0, -0.58, 0.85, 1900, 1, 0.011],
  [true, 1, 0.6, 0.3, 2000, 0.95, 0.011],
  [false, 1, 0.5, -0.5, 1800, 0.9, 0.011],
  [true, 0, -0.55, -1.0, 1950, 0.95, 0.011],
  [true, 0, 0.56, 1.35, 1250, 1, 0.02],
  [false, 1, -0.6, -0.15, 1200, 1.05, 0.02],
  [false, 0, 0.62, -1.4, 1300, 0.95, 0.02],
];
// as brasas na quebra (pontos do modelo, perto do corte)
// (em cima do convés, que fica virado para a câmera; dentro do casco elas ficariam escondidas)
const BRASAS = [[-8, 30, 12, 52, '#ff7a2a'], [-14, 22, -20, 40, '#ffb04a'], [-6, 16, 30, 30, '#ff5a1a']];
const DESTROCOS_NA_QUALIDADE_BAIXA = 3;

export function criarCemiterio(r) {
  const grupo = new THREE.Group();
  // o casco gigante fica mais escuro (longe) e com as luzes mais fracas
  const materialDoGigante = materialDoCorpo({ metalness: 0.35, roughness: 0.6, envMapIntensity: 0, color: '#aab4d0' });
  materialDoGigante.userData.u.uBrilho.value = 0.7;
  const pedacos = DESTROCOS.map(([alien, lado, sx, sy, dist, tam, vel], i) => {
    const m = new THREE.Mesh(formaDoDestroco(alien, lado), i === 0 ? materialDoGigante : materialDosCruzadores());
    const g = new THREE.Group();
    g.add(m);
    g.scale.setScalar(tam);
    grupo.add(g);
    // gira como no 2D, no plano da tela (o convés, com a ponte e as luzes, fica virado para a câmera), balançando um
    // pouco para os lados (aparece o costado)
    const giro = i === 0 ? 0.01 : vel > 0.015 ? 0.07 : 0.045;
    return {
      g, sx, sy, dist, tam, vel, gigante: i === 0, fase: r() * 10,
      angulo: r() * PI * 2, giro: (r() < 0.5 ? -1 : 1) * giro * (0.6 + r() * 0.8),
      balanco: i === 0 ? 0.25 : 0.3 + r() * 0.35, vBalanco: 0.15 + r() * 0.25,
      faiscas: [0, 1].map(() => ({ idade: r() * 1.5, vida: 1.2 + r() * 0.8, dir: new THREE.Vector3() })),
    };
  });
  // estilhaços de metal (e alguns ainda em brasa) passando: uma chamada de desenho para cada tipo
  const metal = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.22, 0.6), new THREE.MeshStandardMaterial({ color: '#8a93b4', metalness: 0.5, roughness: 0.5 }), 36);
  const brasa = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.3, 0.6), new THREE.MeshBasicMaterial({ color: '#ff9a40', toneMapped: false }), 12);
  const estilhacos = [];
  for (const [malha, quantos] of [[metal, 36], [brasa, 12]]) {
    malha.frustumCulled = false;
    grupo.add(malha);
    for (let i = 0; i < quantos; i++) {
      estilhacos.push({
        malha, i, sx: (r() - 0.5) * 2.2, sy: (r() - 0.5) * 3.2, dist: 600 + r() * 900, tam: 5 + r() * 9, vel: 0.03 + r() * 0.05,
        q: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)),
        eixo: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), vgiro: 0.5 + r() * 1.5,
      });
    }
  }
  const nebulosas = [
    nebulosa(29, ['70,130,150', '40,110,120', '90,150,170'], [-300, -950, -1000], 1800, 0.7, 0.5),
    nebulosa(31, ['230,110,40', '200,80,40', '255,140,60'], [360, -1050, -1600], 1900, 2.3, 0.4),
  ];
  grupo.add(...nebulosas);
  const m4 = new THREE.Matrix4();
  const e = new THREE.Vector3();
  const qGiro = new THREE.Quaternion();
  const q = new THREE.Quaternion();
  // o +y do modelo (o convés) olhando para a câmera
  const paraCamera = new THREE.Quaternion().setFromUnitVectors(EIXO_Y, CIMA.clone().cross(EIXO_X).negate());
  let nivel = 0;
  return {
    grupo,
    ceu: CENARIOS[2].ceu,
    luz: { ceu: '#a0d0d8', chao: '#2a1408', forca: 0.65, sol: '#ffdcb8', solForca: 2, solPos: [500, 450, 250] },
    // nas qualidades mais baixas ficam o casco gigante e as 2 metades da frente, sem brasas, faíscas nem estilhaços
    definirNivel(n) {
      nivel = n;
      pedacos.forEach((p, i) => { p.g.visible = n <= 1 || i < DESTROCOS_NA_QUALIDADE_BAIXA; });
      metal.visible = n <= 1;
      brasa.visible = n <= 1;
      for (const s of nebulosas) s.visible = n <= 2;
    },
    atualizar(t, dt, B) {
      nebulosas[0].material.rotation = 0.7 + t * 0.003;
      for (const p of pedacos) {
        if (!p.g.visible) continue;
        p.sy = volta(p.sy - p.vel * dt, -1.7, 1.7);
        pontoDaTela(p.sx, p.sy, p.dist, p.g.position);
        p.angulo += p.giro * dt;
        q.copy(paraCamera).multiply(qGiro.setFromAxisAngle(EIXO_Y, p.angulo));
        q.multiply(qGiro.setFromAxisAngle(EIXO_X, p.balanco * Math.sin(t * p.vBalanco + p.fase)));
        p.g.quaternion.copy(q.multiply(qGiro.setFromAxisAngle(EIXO_Z, p.balanco * 0.6 * Math.cos(t * p.vBalanco * 0.8 + p.fase))));
        p.g.updateMatrixWorld();
        if (nivel > 1) continue;
        const forca = p.gigante ? 0.5 : 0.85;
        for (const [x, y, z, tam, cor] of BRASAS) B.por(noMundo(p.g, [x, y, z]), tam * p.tam * piscar(t, p.fase + y), cor, forca);
        if (p.gigante) continue;
        // faíscas soltando da quebra
        for (const f of p.faiscas) {
          f.idade += dt;
          if (f.idade > f.vida) {
            f.idade = 0;
            f.vida = 1.2 + r() * 0.8;
            f.dir.set(r() - 0.5, r() - 0.3, r() - 0.5).normalize();
          }
          noMundo(p.g, BRASAS[0], w).addScaledVector(f.dir, f.idade * 26 * p.tam);
          B.por(w, 15 * p.tam, '#ffc070', 0.9 * (1 - f.idade / f.vida));
        }
      }
      if (nivel > 1) return;
      for (const s of estilhacos) {
        s.sy = volta(s.sy - s.vel * dt, -1.6, 1.6);
        pontoDaTela(s.sx, s.sy, s.dist, v);
        s.q.multiply(qGiro.setFromAxisAngle(s.eixo, s.vgiro * dt));
        m4.compose(v, s.q, e.set(s.tam, s.tam, s.tam));
        s.malha.setMatrixAt(s.i, m4);
      }
      metal.instanceMatrix.needsUpdate = true;
      brasa.instanceMatrix.needsUpdate = true;
    },
    esconder() {},
  };
}

/* ======================= 3. Lua partida ======================= */
// Uma lua grande à direita com uma ferida aberta (um rasgo fundo em brasa, do meio até a borda), pedaços arrancados
// soltos perto da borda e asteroides passando.

const R_LUA = 300;
// o rasgo, no disco da lua visto de frente (x para a direita, y para cima, de -1 a 1): do meio para baixo, à esquerda
// (em zigue-zague e laranja: reto e branco, parecia um raio de ataque)
const RASGO = [[0.1, 0.14], [-0.06, 0.0], [-0.2, -0.05], [-0.3, -0.21], [-0.48, -0.26], [-0.62, -0.43], [-0.9, -0.56]];
const COMPRIMENTOS = RASGO.slice(1).map((p, i) => Math.hypot(p[0] - RASGO[i][0], p[1] - RASGO[i][1]));
const TOTAL_RASGO = COMPRIMENTOS.reduce((a, b) => a + b, 0);

// distância de (x, y) até a linha do rasgo e onde (0 a 1, do meio até a borda) fica o ponto mais perto
function pertoDoRasgo(x, y) {
  let melhor = 9;
  let s = 0;
  let andado = 0;
  for (let i = 0; i < COMPRIMENTOS.length; i++) {
    const [ax, ay] = RASGO[i];
    const [bx, by] = RASGO[i + 1];
    const l = COMPRIMENTOS[i];
    const k = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (l * l)));
    const d = Math.hypot(x - ax - k * (bx - ax), y - ay - k * (by - ay));
    if (d < melhor) {
      melhor = d;
      s = (andado + k * l) / TOTAL_RASGO;
    }
    andado += l;
  }
  return [melhor, s];
}

// quanto um ponto da superfície (direção a partir do meio da lua; +z olha para a câmera) está dentro do rasgo: 0 a 1
function dentroDoRasgo(x, y, z) {
  if (z < 0.05) return [0, 0];
  const [d, s] = pertoDoRasgo(x, y);
  const largura = (0.05 + 0.3 * s * s) * (1 + 0.3 * Math.sin(s * 37) * Math.sin(s * 13 + 1));
  return [1 - suave(largura * 0.45, largura, d), s];
}

// a direção da superfície em cada ponto da textura (a mesma conta da SphereGeometry)
function direcaoDaTextura(u, vv, saida) {
  const fi = u * PI * 2;
  const teta = vv * PI;
  return saida.set(-Math.cos(fi) * Math.sin(teta), Math.cos(teta), Math.sin(fi) * Math.sin(teta));
}
// e o contrário: ponto do disco visto de frente (x, y) → lugar na textura (0 a 1)
function naTextura(x, y) {
  const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
  const teta = Math.acos(Math.max(-1, Math.min(1, y)));
  const fi = Math.atan2(z, -x);
  return [fi / (PI * 2), teta / PI];
}

function texturasDaLua() {
  const r = sorteio(42);
  const crateras = [];
  for (let i = 0; i < 46; i++) {
    const a = r() * PI * 2;
    const d = Math.sqrt(r()) * 0.95;
    crateras.push([Math.cos(a) * d, Math.sin(a) * d, 0.02 + r() * r() * 0.12]);
  }
  // cor: rocha arroxeada com manchas; crateras com o fundo escuro
  const cor = textura(1024, 512, (g, W, H) => {
    g.fillStyle = '#5a5270';
    g.fillRect(0, 0, W, H);
    g.filter = 'blur(5px)';
    for (let i = 0; i < 90; i++) {
      g.globalAlpha = 0.18 + r() * 0.25;
      g.fillStyle = r() < 0.5 ? '#2c2640' : '#7a7090';
      g.beginPath();
      g.ellipse(r() * W, r() * H, 10 + r() * 60, 6 + r() * 30, r() * 3, 0, PI * 2);
      g.fill();
    }
    g.filter = 'none';
    for (const [x, y, raio] of crateras) {
      const [u, vv] = naTextura(x, y);
      const sen = Math.max(0.3, Math.sin(vv * PI));
      g.globalAlpha = 0.55;
      g.fillStyle = '#1c1828';
      g.beginPath();
      g.ellipse(u * W, vv * H, (raio * W) / (PI * 2 * sen), (raio * H) / PI, 0, 0, PI * 2);
      g.fill();
    }
  });
  // relevo das crateras: fundo baixo, borda alta
  const relevo = textura(1024, 512, (g, W, H) => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, W, H);
    for (const [x, y, raio] of crateras) {
      const [u, vv] = naTextura(x, y);
      const sen = Math.max(0.3, Math.sin(vv * PI));
      // um círculo de raio 1 esticado até o tamanho da cratera na textura (com a borda um pouco para fora)
      g.save();
      g.translate(u * W, vv * H);
      g.scale((1.15 * raio * W) / (PI * 2 * sen), (1.15 * raio * H) / PI);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      gr.addColorStop(0, '#303030');
      gr.addColorStop(0.7, '#5a5a5a');
      gr.addColorStop(0.85, '#d0d0d0');
      gr.addColorStop(1, 'rgba(128,128,128,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(0, 0, 1, 0, PI * 2);
      g.fill();
      g.restore();
    }
  }, false);
  // o que brilha: o fundo do rasgo em brasa e rachaduras finas em volta
  const brasa = textura(512, 256, (g, W, H) => {
    const img = g.createImageData(W, H);
    const d = new THREE.Vector3();
    const escuro = [58, 8, 4];
    const meio = [180, 46, 10];
    const claro = [255, 150, 60];
    for (let py = 0; py < H; py++) {
      for (let px = 0; px < W; px++) {
        direcaoDaTextura((px + 0.5) / W, (py + 0.5) / H, d);
        const [m] = dentroDoRasgo(d.x, d.y, d.z);
        if (m <= 0.01) continue;
        const [a, b, k] = m < 0.55 ? [escuro, meio, m / 0.55] : [meio, claro, (m - 0.55) / 0.45];
        const i = (py * W + px) * 4;
        img.data[i] = a[0] + (b[0] - a[0]) * k;
        img.data[i + 1] = a[1] + (b[1] - a[1]) * k;
        img.data[i + 2] = a[2] + (b[2] - a[2]) * k;
        img.data[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    // rachaduras finas saindo do rasgo
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = 'rgba(255,140,50,.75)';
    g.lineWidth = 1;
    for (let i = 0; i < 16; i++) {
      const k = r();
      const seg = Math.min(COMPRIMENTOS.length - 1, Math.floor(k * COMPRIMENTOS.length));
      const [ax, ay] = RASGO[seg];
      const [bx, by] = RASGO[seg + 1];
      let x = ax + (bx - ax) * r();
      let y = ay + (by - ay) * r();
      g.beginPath();
      let [u, vv] = naTextura(x, y);
      g.moveTo(u * W, vv * H);
      const ang = r() * PI * 2;
      for (let p = 0; p < 6; p++) {
        x += Math.cos(ang + (r() - 0.5) * 1.6) * 0.035;
        y += Math.sin(ang + (r() - 0.5) * 1.6) * 0.035;
        if (x * x + y * y > 0.97) break;
        [u, vv] = naTextura(x, y);
        g.lineTo(u * W, vv * H);
      }
      g.stroke();
    }
  });
  return { cor, relevo, brasa };
}

// A lua: uma esfera com o rasgo afundado (a borda fica com um entalhe).
function formaDaLua() {
  const geo = new THREE.SphereGeometry(R_LUA, 96, 64);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const [m, s] = dentroDoRasgo(v.x, v.y, v.z);
    if (m <= 0) continue;
    const fundo = R_LUA * (0.08 + 0.34 * s) * m;
    pos.setXYZ(i, v.x * (R_LUA - fundo), v.y * (R_LUA - fundo), v.z * (R_LUA - fundo));
  }
  geo.computeVertexNormals();
  return geo;
}

// Pedaço arrancado: pedra com a face da quebra (a que olha para a lua) em brasa.
function pedacoDaLua(semente, tam, paraLua) {
  const g = formaDaPedra(semente).clone();
  g.scale(tam, tam, tam);
  const n = g.attributes.normal;
  const cores = new Float32Array(n.count * 3);
  const luzes = new Float32Array(n.count * 3);
  const rocha = new THREE.Color('#4e4660');
  const lava = new THREE.Color('#ff7a2a');
  const c = new THREE.Color();
  for (let i = 0; i < n.count; i++) {
    const k = suave(0.25, 0.75, n.getX(i) * paraLua.x + n.getY(i) * paraLua.y + n.getZ(i) * paraLua.z);
    c.copy(rocha).lerp(lava, k);
    cores.set([c.r, c.g, c.b], i * 3);
    luzes.set([k * 1.5, 0, 0], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  g.setAttribute('aLuz', new THREE.BufferAttribute(luzes, 3));
  return g;
}

const PEDACOS_DA_LUA = [
  // onde (no disco da lua, de frente), quão longe da borda, tamanho, semente
  [-0.88, -0.62, 1.12, 26, 3], [-0.72, -0.86, 1.18, 18, 8], [-1.0, -0.42, 1.2, 20, 13],
  [-0.62, -0.98, 1.32, 13, 21], [-1.02, -0.72, 1.36, 15, 34], [-0.86, -1.0, 1.5, 10, 55],
];

export function criarLuaPartida(r) {
  const grupo = new THREE.Group();
  const { cor, relevo, brasa } = texturasDaLua();
  const lua = new THREE.Group();
  const superficie = new THREE.Mesh(formaDaLua(), new THREE.MeshStandardMaterial({
    map: cor, bumpMap: relevo, bumpScale: 4, emissive: '#ffffff', emissiveMap: brasa, emissiveIntensity: 1.6,
    roughness: 0.95, metalness: 0,
  }));
  lua.add(superficie);
  const CENTRO = pontoDaTela(0.6, -0.15, 2800, new THREE.Vector3());
  lua.position.copy(CENTRO);
  // o +z da lua olha para a câmera (o rasgo fica de frente)
  lua.lookAt(0, 560, 590);
  const giroBase = lua.quaternion.clone();
  // pedaços arrancados perto do fim do rasgo
  const materialDosPedacos = materialDoCorpo({ metalness: 0.05, roughness: 0.9, envMapIntensity: 0 });
  const pedacos = PEDACOS_DA_LUA.map(([x, y, longe, tam, semente]) => {
    const p = new THREE.Vector3(x, y, 0.25).normalize().multiplyScalar(R_LUA * longe);
    const paraLua = p.clone().negate().normalize();
    const m = new THREE.Mesh(pedacoDaLua(semente, tam, paraLua), materialDosPedacos);
    m.position.copy(p);
    lua.add(m);
    return { m, p, eixo: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), vgiro: 0.1 + r() * 0.2, fase: r() * 10 };
  });
  // asteroides passando: os de longe pequenos e devagar, os de perto maiores e mais depressa
  const asteroides = [];
  const malha = new THREE.InstancedMesh(formaDaPedra(11), new THREE.MeshStandardMaterial({ color: '#56506a', roughness: 0.95, metalness: 0 }), 15);
  malha.frustumCulled = false;
  for (let i = 0; i < 15; i++) {
    const perto = i >= 10;
    asteroides.push({
      i, sx: (r() - 0.5) * 2.1, sy: (r() - 0.5) * 3.2, dist: perto ? 900 + r() * 300 : 1500 + r() * 1100,
      tam: perto ? 16 + r() * 12 : 14 + r() * 22, vel: perto ? 0.075 : 0.034,
      q: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)),
      eixo: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), vgiro: 0.2 + r() * 0.5,
    });
  }
  const nebulosas = [
    nebulosa(41, ['255,80,60', '200,60,90', '255,120,80'], [380, -950, -1500], 1700, 0.9, 0.42),
    nebulosa(43, ['150,60,220', '90,50,170', '120,60,200'], [-360, -1000, -1100], 1900, 2.4, 0.5),
  ];
  grupo.add(lua, malha, ...nebulosas);
  const m4 = new THREE.Matrix4();
  const e = new THREE.Vector3();
  const qGiro = new THREE.Quaternion();
  const balanco = new THREE.Quaternion();
  const eixoBalanco = new THREE.Vector3(0.3, 1, 0.1).normalize();
  // brilhos: o halo atrás da lua (aparece só na borda) e a brasa do rasgo
  const atras = CENTRO.clone().addScaledVector(CENTRO.clone().sub(new THREE.Vector3(0, 560, 590)).normalize(), R_LUA * 0.6);
  const naFrente = new THREE.Vector3();
  let nivel = 0;
  return {
    grupo,
    ceu: CENARIOS[3].ceu,
    luz: { ceu: '#a898ff', chao: '#3a1030', forca: 0.75, sol: '#ffe8d8', solForca: 2.4, solPos: [-700, 650, 250] },
    definirNivel(n) {
      nivel = n;
      malha.visible = n <= 1;
      for (const p of pedacos) p.m.visible = n <= 1;
      for (const s of nebulosas) s.visible = n <= 2;
    },
    atualizar(t, dt, B) {
      // a lua balança devagar (o rasgo continua de frente)
      lua.quaternion.copy(giroBase).multiply(balanco.setFromAxisAngle(eixoBalanco, Math.sin(t * 0.21) * 0.06));
      superficie.material.emissiveIntensity = 1.5 + 0.3 * Math.sin(t * 1.7) * Math.sin(t * 0.6 + 1);
      nebulosas[1].material.rotation = 2.4 + t * 0.003;
      if (nivel <= 2) {
        B.por(atras, R_LUA * 2.9, '#ff5a28', 0.3);
        lua.updateMatrixWorld();
        noMundo(lua, [-0.3 * R_LUA, -0.18 * R_LUA, R_LUA * 1.02], naFrente);
        B.por(naFrente, R_LUA * (0.9 + 0.08 * Math.sin(t * 1.7)), '#ff6a2a', 0.15 + 0.06 * Math.sin(t * 2.3));
      }
      if (nivel > 1) return;
      for (const p of pedacos) {
        p.m.quaternion.multiply(qGiro.setFromAxisAngle(p.eixo, p.vgiro * dt));
        p.m.position.copy(p.p).multiplyScalar(1 + 0.012 * Math.sin(t * 0.4 + p.fase));
      }
      for (const a of asteroides) {
        a.sy = volta(a.sy - a.vel * dt, -1.6, 1.6);
        pontoDaTela(a.sx, a.sy, a.dist, v);
        a.q.multiply(qGiro.setFromAxisAngle(a.eixo, a.vgiro * dt));
        m4.compose(v, a.q, e.set(a.tam, a.tam, a.tam));
        malha.setMatrixAt(a.i, m4);
      }
      malha.instanceMatrix.needsUpdate = true;
    },
    esconder() {},
  };
}
