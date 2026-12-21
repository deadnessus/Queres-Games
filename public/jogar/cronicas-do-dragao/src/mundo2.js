// Mundo 2: as Terras de Lava. É umas 3 vezes maior que o Mundo 1:
// rios e um lago de lava, pontes (uma quebrada: só dá para passar voando), gêiseres,
// os 3 Selos de Sombra, as 8 Pedras de Brasa, a gaiola do Coral, a fonte secreta (Espada de Água)
// e o Templo de Lava no norte, com o vulcão atrás.
// Coordenadas: x = leste/oeste, z = norte (negativo) / sul (positivo). O chão é y = 0.

import * as THREE from '../vendor/three.module.min.js';
import {
  mat, caixa, malha, placaSprite, feixeModelo, ferreiroModelo, seloModelo, portalModelo, pedraBrasaModelo,
} from './modelos.js';
import { semente, clamp, rnd } from './util.js';
import { cores } from './efeitos.js';

// Limites onde dá para andar.
export const LIM2 = { x0: -112, x1: 112, z0: -242, z1: 42 };

// Templo de Lava: paredes de fora (x0..z1), área onde dá para andar lá dentro (ix0..iz1) e a porta.
// Entre a área de dentro e as paredes dos lados correm canais de lava (só enfeite: tem uma mureta).
const T = { x0: -23, x1: 23, z0: -240, z1: -194, ix0: -16.6, ix1: 16.6, iz0: -237.6, iz1: -195.4, porta: 2.8 };

// Rios de lava: pontos por onde passam e a largura.
const RIOS = [
  { pts: [[-124, -22], [-84, -34], [-42, -25], [0, -32], [40, -24], [82, -36], [124, -27]], w: 9, y: 0.05 },
  { pts: [[-124, -158], [-74, -172], [-26, -165], [0, -170], [32, -163], [76, -176], [124, -165]], w: 12, y: 0.055 },
  { pts: [[33, -30], [37, -62], [29, -95], [38, -128], [33, -166]], w: 7, y: 0.06 },
];

// Lagos de lava. "ilha" = raio da ilha no meio (o Selo do oeste fica nela).
const LAGOS = [
  { x: -72, z: -100, r: 18, ilha: 7.5 },
  { x: 64, z: -44, r: 4.5 }, { x: 86, z: -80, r: 5.5 }, { x: 96, z: -50, r: 3.5 },
  { x: -38, z: 20, r: 4 }, { x: 50, z: 8, r: 5 },
  { x: -62, z: -214, r: 7 }, { x: 64, z: -206, r: 6 },
  { x: -22, z: -110, r: 4 }, { x: 14, z: -150, r: 3.5 }, { x: -94, z: -140, r: 6 }, { x: 98, z: -130, r: 5 },
];

// Lugares importantes (o time pode mudar aqui).
export const PONTOS2 = {
  portal: { x: 0, z: 35 },
  inicio: { x: 0, z: 28, ang: Math.PI },
  ferreiro: { x: 5, z: 17 },
  // Selos de Sombra: leste (campo dos gêiseres), oeste (na ilha do lago: só voando) e norte (floresta queimada)
  selos: [{ x: 74, z: -62 }, { x: -72, z: -100 }, { x: -28, z: -140 }],
  // Pedras de Brasa (8): uma delas fica no alto de uma coluna de pedra (só voando)
  pedras: [
    { x: 58, z: 24 }, { x: 102, z: -104 }, { x: -100, z: -50 }, { x: 18, z: -112, alto: true }, { x: -46, z: -196 },
    { x: -92, z: 12 }, { x: 62, z: -122 }, { x: 70, z: -226 },
  ],
  frenteTemplo: { x: 0, z: -185, ang: Math.PI },
  porta: { x: 0, z: -192 },
  chefe: { x: 0, z: -221 },
  // Coral, da linhagem do Kraken: preso numa gaiola de obsidiana a oeste, depois da primeira ponte
  gaiolaCoral: { x: -30, z: -56 },
  // fonte secreta do povo do Kraken (Espada de Água): no canto leste, perto do começo,
  // dentro de um anel de pedras com uma passagem escondida virada para a borda do mundo
  fonteSecreta: { x: 100, z: 30 },
  // colunas de dentro do templo (a bola do Golem quica nelas)
  colunas: [[-10.5, -203], [10.5, -203], [-10.5, -216], [10.5, -216], [-10.5, -229], [10.5, -229]].map(([x, z]) => ({ x, z, r: 1.25 })),
};

function altura(x, z) {
  const e = Math.max(Math.abs(x) - 114, z - 44, -246 - z);
  if (e <= 0) return 0;
  const k = Math.min(1, e / 30);
  return k * k * (12 + 5 * Math.sin(x * 0.09) * Math.cos(z * 0.11) + 4 * Math.sin((x + z) * 0.045));
}

// Textura de lava (manchas claras e escuras). Ela anda devagar, para a lava parecer correr.
function texturaLava() {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const c = cv.getContext('2d');
  c.fillStyle = '#ff5a0a';
  c.fillRect(0, 0, 128, 128);
  const r2 = semente(77);
  for (let i = 0; i < 70; i++) {
    const x = r2() * 128, y = r2() * 128, r = 5 + r2() * 16;
    const claro = r2() < 0.55;
    for (const dx of [-128, 0, 128]) {
      for (const dy of [-128, 0, 128]) {
        const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        g.addColorStop(0, claro ? '#ffe27a' : '#a3230a');
        g.addColorStop(1, claro ? 'rgba(255,138,31,0)' : 'rgba(163,35,10,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x + dx, y + dy, r, 0, Math.PI * 2);
        c.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Faixa ao longo de uma linha de pontos (rios e estradas). "uvEsc" = de quantos em quantos metros a textura repete.
function fita(amostras, largura, y, material, uvEsc = 8, cores) {
  const pos = [], uv = [], cor = [], idx = [];
  let dist = 0;
  for (let i = 0; i < amostras.length; i++) {
    const a = amostras[Math.max(0, i - 1)], b = amostras[Math.min(amostras.length - 1, i + 1)];
    let tx = b.x - a.x, tz = b.z - a.z;
    const tl = Math.hypot(tx, tz) || 1;
    tx /= tl; tz /= tl;
    const nx = -tz, nz = tx;
    const p = amostras[i];
    if (i > 0) dist += Math.hypot(p.x - amostras[i - 1].x, p.z - amostras[i - 1].z);
    const w = largura / 2;
    pos.push(p.x + nx * w, y, p.z + nz * w, p.x - nx * w, y, p.z - nz * w);
    uv.push(0, dist / uvEsc, largura / uvEsc, dist / uvEsc);
    if (cores) { const c = cores(i); cor.push(c.r, c.g, c.b, c.r, c.g, c.b); }
    if (i < amostras.length - 1) {
      const k = i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); // virado para cima
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (cores) g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, material);
  m.receiveShadow = true;
  return m;
}

function amostrar(pts, passo = 1.2) {
  const curva = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const n = Math.max(8, Math.round(curva.getLength() / passo));
  return curva.getSpacedPoints(n).map((v) => ({ x: v.x, z: v.z }));
}

// Distância de (x, z) até uma linha de pontos. Guarda o ponto mais perto em "perto".
const perto = { x: 0, z: 0 };
function distLinha(am, x, z) {
  let md = Infinity;
  for (let i = 0; i < am.length - 1; i++) {
    const a = am[i], b = am[i + 1];
    const abx = b.x - a.x, abz = b.z - a.z;
    const l2 = abx * abx + abz * abz || 1e-6;
    const t = clamp(((x - a.x) * abx + (z - a.z) * abz) / l2, 0, 1);
    const qx = a.x + abx * t, qz = a.z + abz * t;
    const d = (x - qx) ** 2 + (z - qz) ** 2;
    if (d < md) { md = d; perto.x = qx; perto.z = qz; }
  }
  return Math.sqrt(md);
}

export function criarMundoLava(cena, efeitos) {
  const rng = semente(20261221);
  const r = (a, b) => a + rng() * (b - a);
  const mundo = {
    circulos: [],
    portaAberta: false,
    selos: [],
    pedras: [],
    geiseres: [],
    tochas: [],
    pontos: PONTOS2,
    colunas: PONTOS2.colunas,
    lim: LIM2,
  };

  // ---------- Rios, lagos e pontes (a "lava" do jogo) ----------
  const rios = RIOS.map((rio) => {
    const am = amostrar(rio.pts);
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const p of am) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
    return { ...rio, am, x0, x1, z0, z1 };
  });
  // Ponte sobre um rio: retângulo onde a lava não queima.
  // NS = atravessa de norte a sul; LO = de leste a oeste. "quebrada" deixa um buraco de 6 m no meio.
  const pontes = [];
  function ponte(iRio, tipo, onde, quebrada = false) {
    const rio = rios[iRio];
    let melhor = null, md = Infinity;
    for (const p of rio.am) {
      const d = tipo === 'NS' ? Math.abs(p.x - onde) : Math.abs(p.z - onde);
      if (d < md) { md = d; melhor = p; }
    }
    const meia = rio.w / 2 + 1.8;
    const pt = { tipo, quebrada, cx: tipo === 'NS' ? onde : melhor.x, cz: tipo === 'NS' ? melhor.z : onde, meia, partes: [] };
    if (tipo === 'NS') {
      if (quebrada) {
        pt.partes.push({ x0: onde - 3.2, x1: onde + 3.2, z0: pt.cz + 3, z1: pt.cz + meia });
        pt.partes.push({ x0: onde - 3.2, x1: onde + 3.2, z0: pt.cz - meia, z1: pt.cz - 3 });
      } else pt.partes.push({ x0: onde - 3.2, x1: onde + 3.2, z0: pt.cz - meia, z1: pt.cz + meia });
    } else {
      pt.partes.push({ x0: pt.cx - meia, x1: pt.cx + meia, z0: onde - 3.2, z1: onde + 3.2 });
    }
    pontes.push(pt);
    return pt;
  }
  ponte(0, 'NS', 0);
  ponte(0, 'NS', -70);
  ponte(2, 'LO', -80);
  const ponteQuebrada = ponte(1, 'NS', 0, true);
  mundo.ponteQuebrada = { x: ponteQuebrada.cx, z: ponteQuebrada.cz };

  // Canais de lava dentro do templo (atrás da mureta: só enfeite)
  const CANAIS = [
    { x0: -20.6, x1: -17.2, z0: -237.6, z1: -198 },
    { x0: 17.2, x1: 20.6, z0: -237.6, z1: -198 },
  ];

  const naPonte = (x, z) => {
    for (const pt of pontes) for (const q of pt.partes) if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) return true;
    return false;
  };

  // Está na lava? "folga" > 0 pergunta "está perto da lava?" (aí as pontes não contam).
  function naLava(x, z, folga = 0) {
    if (folga <= 0 && naPonte(x, z)) return false;
    for (const l of LAGOS) {
      const d = Math.hypot(x - l.x, z - l.z);
      if (d < l.r + folga && !(l.ilha && d < l.ilha - folga)) return true;
    }
    for (const c of CANAIS) if (x > c.x0 - folga && x < c.x1 + folga && z > c.z0 - folga && z < c.z1 + folga) return true;
    for (const rio of rios) {
      const m = rio.w / 2 + folga;
      if (x < rio.x0 - m || x > rio.x1 + m || z < rio.z0 - m || z > rio.z1 + m) continue;
      if (distLinha(rio.am, x, z) < m) return true;
    }
    return false;
  }
  mundo.naLava = naLava;

  // Quem não é o herói (sombras, salamandras, Kira, a chefona) não entra na lava: é empurrado para a beira.
  function afastarDaLava(p, raio) {
    if (naPonte(p.x, p.z)) return;
    for (const l of LAGOS) {
      const dx = p.x - l.x, dz = p.z - l.z;
      const d = Math.hypot(dx, dz) || 0.001;
      if (l.ilha && d < l.ilha) {
        if (d > l.ilha - raio) { p.x = l.x + (dx / d) * (l.ilha - raio); p.z = l.z + (dz / d) * (l.ilha - raio); }
        continue;
      }
      const m = l.r + raio;
      if (d < m) {
        const alvo = l.ilha && d - l.ilha < m - d ? l.ilha - raio : m;
        p.x = l.x + (dx / d) * alvo;
        p.z = l.z + (dz / d) * alvo;
      }
    }
    for (const rio of rios) {
      const m = rio.w / 2 + raio;
      if (p.x < rio.x0 - m || p.x > rio.x1 + m || p.z < rio.z0 - m || p.z > rio.z1 + m) continue;
      const d = distLinha(rio.am, p.x, p.z);
      if (d < m) {
        let dx = p.x - perto.x, dz = p.z - perto.z;
        const dd = Math.hypot(dx, dz);
        if (dd < 0.001) { dx = 0; dz = 1; } else { dx /= dd; dz /= dd; }
        p.x = perto.x + dx * m;
        p.z = perto.z + dz * m;
      }
    }
  }

  // ---------- Estradas de cascalho escuro ----------
  const ESTRADAS = [
    [[0, 42], [0, 26], [-3, 12], [2, -4], [0, -18], [0, -32], [1, -46], [-2, -62], [3, -80], [0, -98], [-3, -118], [1, -138], [0, -152], [0, -158]],
    [[-2, -62], [-20, -70], [-38, -82], [-52, -92]],
    [[3, -80], [17, -80], [33, -80], [46, -77], [58, -70], [69, -64]],
    [[-3, -118], [-14, -126], [-24, -134]],
    [[0, -182], [0, -188], [0, -194]],
    [[-3, 12], [-28, 6], [-52, -6], [-70, -18], [-70, -40], [-66, -58]],
  ];
  const amEstradas = ESTRADAS.map((e) => amostrar(e, 1.5));
  const distEstrada = (x, z) => {
    let m = Infinity;
    for (const am of amEstradas) for (const p of am) {
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < m) m = d;
    }
    return Math.sqrt(m);
  };
  {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 });
    const c1 = new THREE.Color('#6e5a4c'), c2 = new THREE.Color('#5d4b3f'), c = new THREE.Color();
    amEstradas.forEach((am, i) => {
      cena.add(fita(am, 5 + (i === 0 ? 0.4 : 0), 0.03 + i * 0.002, m, 8, () => c.copy(c1).lerp(c2, rng())));
    });
  }

  // ---------- Chão de cinza e pedra escura, com morros nas bordas ----------
  {
    const g = new THREE.PlaneGeometry(440, 520, 110, 130).toNonIndexed();
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, -100);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, altura(pos.getX(i), pos.getZ(i)));
    const tons = ['#4a3a36', '#42332f', '#523f38', '#4d3a32', '#5a463c'].map((h) => new THREE.Color(h));
    const quente = new THREE.Color('#7a341c');
    const morro = new THREE.Color('#3a2a26');
    const cor = [];
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i += 3) {
      const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
      const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
      const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
      c.copy(tons[Math.floor(rng() * tons.length)]);
      if (cy > 1) c.lerp(morro, 0.6);
      else if (naLava(cx, cz, 4)) c.lerp(quente, 0.55);
      for (let k = 0; k < 3; k++) cor.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    g.computeVertexNormals();
    const chao = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }));
    chao.receiveShadow = true;
    cena.add(chao);
  }

  // ---------- Lava de verdade (rios, lagos e canais) ----------
  const tex = texturaLava();
  const matLava = new THREE.MeshBasicMaterial({ map: tex, color: '#ffffff' });
  const matBrilhoLava = new THREE.MeshBasicMaterial({ color: '#c8340c' });
  const matCrosta = mat('#2b1712');
  mundo.matLava = matLava;
  for (const rio of rios) {
    cena.add(fita(rio.am, rio.w + 2.8, rio.y - 0.02, matCrosta));
    cena.add(fita(rio.am, rio.w + 0.8, rio.y - 0.01, matBrilhoLava));
    cena.add(fita(rio.am, rio.w, rio.y, matLava, 7));
  }
  function disco(raio, y, material, x, z, uvEsc) {
    const g = new THREE.CircleGeometry(raio, Math.max(14, Math.round(raio * 4)));
    g.rotateX(-Math.PI / 2);
    if (uvEsc) {
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * raio * 2) / uvEsc, (uv.getY(i) * raio * 2) / uvEsc);
    }
    const m = new THREE.Mesh(g, material);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    return m;
  }
  for (const l of LAGOS) {
    cena.add(disco(l.r + 1.4, 0.03, matCrosta, l.x, l.z));
    cena.add(disco(l.r + 0.4, 0.04, matBrilhoLava, l.x, l.z));
    cena.add(disco(l.r, 0.05, matLava, l.x, l.z, 7));
    if (l.ilha) {
      cena.add(disco(l.ilha + 0.5, 0.06, matCrosta, l.x, l.z));
      cena.add(disco(l.ilha, 0.07, mat('#4d3b33'), l.x, l.z));
    }
  }

  // ---------- Pontes de pedra (com mureta: dá para cair só pulando por cima) ----------
  {
    const matPonte = mat('#6a5a52');
    const matMureta = mat('#4f433d');
    for (const pt of pontes) {
      for (const q of pt.partes) {
        const w = q.x1 - q.x0, d = q.z1 - q.z0;
        cena.add(caixa(w, 0.26, d, matPonte, (q.x0 + q.x1) / 2, 0.02, (q.z0 + q.z1) / 2));
        // muretas dos lados (colisão em bolinhas; quem voa ou pula passa por cima)
        const lados = pt.tipo === 'NS'
          ? [[q.x0 + 0.2, q.z0, q.x0 + 0.2, q.z1], [q.x1 - 0.2, q.z0, q.x1 - 0.2, q.z1]]
          : [[q.x0, q.z0 + 0.2, q.x1, q.z0 + 0.2], [q.x0, q.z1 - 0.2, q.x1, q.z1 - 0.2]];
        for (const [ax, az, bx, bz] of lados) {
          const comp = Math.hypot(bx - ax, bz - az);
          cena.add(caixa(pt.tipo === 'NS' ? 0.45 : comp, 0.6, pt.tipo === 'NS' ? comp : 0.45, matMureta, (ax + bx) / 2, 0.4, (az + bz) / 2));
          const n = Math.ceil(comp / 0.9);
          for (let i = 0; i <= n; i++) {
            mundo.circulos.push({ x: ax + ((bx - ax) * i) / n, z: az + ((bz - az) * i) / n, r: 0.38, alt: 0.9 });
          }
        }
      }
      if (pt.quebrada) {
        // pedaços quebrados na ponta de cada metade
        for (const s of [-1, 1]) {
          for (let i = 0; i < 4; i++) {
            const b = caixa(r(0.8, 1.6), 0.3, r(0.5, 1.0), matPonte, pt.cx + r(-2.5, 2.5), 0.05, pt.cz + s * (3 + r(-0.2, 0.3)));
            b.rotation.set(r(-0.3, 0.3), r(0, 3), r(-0.3, 0.3));
            cena.add(b);
          }
        }
      }
    }
  }

  // ---------- Vulcão gigante atrás do templo e montanhas escuras ----------
  {
    const v = new THREE.Group();
    v.position.set(0, 0, -400);
    v.add(malha(new THREE.CylinderGeometry(24, 125, 118, 9), mat('#2b1d1a'), 0, 58, 0));
    v.add(malha(new THREE.CylinderGeometry(20, 22, 2, 9), new THREE.MeshBasicMaterial({ color: '#ff6a1a' }), 0, 117.5, 0));
    const matRio = new THREE.MeshBasicMaterial({ color: '#ff5a0a' });
    for (const a of [-0.5, -0.15, 0.22, 0.6]) {
      const top = new THREE.Vector3(Math.sin(a) * 21, 116, Math.cos(a) * 21);
      const base = new THREE.Vector3(Math.sin(a) * 118, 3, Math.cos(a) * 118);
      const len = top.distanceTo(base);
      const faixa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, len), matRio);
      faixa.position.copy(top).add(base).multiplyScalar(0.5);
      faixa.position.add(new THREE.Vector3(Math.sin(a), 0, Math.cos(a)).multiplyScalar(1.5));
      faixa.lookAt(top.clone().add(new THREE.Vector3(Math.sin(a), 0, Math.cos(a)).multiplyScalar(1.5)));
      v.add(faixa);
    }
    const fumaca = mat('#3a2c2c');
    for (let i = 0; i < 7; i++) {
      const n = malha(new THREE.DodecahedronGeometry(1, 0), fumaca, r(-26, 26), 128 + r(0, 22), r(-20, 20));
      n.scale.setScalar(r(12, 22));
      n.castShadow = false;
      v.add(n);
    }
    v.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
    cena.add(v);
    mundo.vulcao = v;

    const geoM = new THREE.ConeGeometry(1, 1, 6);
    const mM = mat('#35231f');
    const mPonta = mat('#7a2a14', { emissivo: '#ff3a00', intensidade: 0.5 });
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + rng() * 0.2;
      if (Math.abs(a - Math.PI) < 0.35) continue; // deixa o vulcão aparecer
      const d = r(230, 270);
      const raio = r(30, 55), alt = r(45, 80);
      const x = Math.sin(a) * d, z = -100 + Math.cos(a) * d;
      const m = malha(geoM, mM, x, alt / 2 - 2, z);
      m.scale.set(raio, alt, raio);
      m.castShadow = false;
      cena.add(m);
      if (rng() < 0.4) {
        const p = malha(geoM, mPonta, x, alt - 2 - alt * 0.1, z);
        p.scale.set(raio * 0.2, alt * 0.2, raio * 0.2);
        p.castShadow = false;
        cena.add(p);
      }
    }
  }

  // ---------- Acampamento dos ferreiros (onde o portal deixa o herói) ----------
  function cabana(x, z, rot) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rot;
    g.add(caixa(5.4, 0.5, 5.0, mat('#3e3530'), 0, 0.25, 0));
    g.add(caixa(5, 2.8, 4.6, mat('#5f544d'), 0, 1.65, 0));
    const t = malha(new THREE.ConeGeometry(4.2, 2.3, 4), mat('#7a2a1e'), 0, 4.2, 0);
    t.rotation.y = Math.PI / 4;
    g.add(t);
    g.add(caixa(1.1, 1.9, 0.12, mat('#3a2616'), 0, 1.2, 2.33));
    const janela = mat('#ffd98a', { emissivo: '#ff8a1f', intensidade: 0.9 });
    g.add(caixa(0.8, 0.7, 0.1, janela, -1.55, 1.9, 2.33));
    g.add(caixa(0.8, 0.7, 0.1, janela, 1.55, 1.9, 2.33));
    cena.add(g);
    mundo.circulos.push({ x, z, r: 3.4 });
  }
  cabana(-13, 0, 0.3);
  cabana(14, 4, -0.5);
  cabana(-14, 27, 0.1);
  cabana(15, 26, -0.15);
  {
    // forja com fogo, bigorna e barris
    const f = new THREE.Group();
    f.position.set(9, 0, 15);
    f.add(caixa(2.6, 1.4, 2.0, mat('#4a403a'), 0, 0.7, 0));
    f.add(caixa(1.6, 0.25, 1.2, mat('#ffcf7a', { emissivo: '#ff5a1f', intensidade: 2 }), 0, 1.45, 0));
    f.add(caixa(0.8, 2.4, 0.8, mat('#3e3530'), 0.7, 2.6, -0.5));
    cena.add(f);
    mundo.tochas.push(new THREE.Vector3(9, 1.6, 15));
    mundo.circulos.push({ x: 9, z: 15, r: 1.6 });
    cena.add(caixa(0.7, 0.6, 0.5, mat('#3b3a3f'), 3.2, 0.7, 14.2));
    cena.add(caixa(0.4, 0.4, 0.4, mat('#4a403a'), 3.2, 0.2, 14.2));
    mundo.circulos.push({ x: 3.2, z: 14.2, r: 0.5 });
    for (const [x, z] of [[-6, 19], [-6.8, 20.2], [12.5, 20]]) {
      cena.add(malha(new THREE.CylinderGeometry(0.42, 0.42, 0.95, 8), mat('#5a3a24'), x, 0.48, z));
      mundo.circulos.push({ x, z, r: 0.5 });
    }
    for (const [x, z] of [[-4.5, 4], [4.5, 0], [-5, 24], [5, 30]]) {
      cena.add(caixa(0.18, 2.4, 0.18, mat('#2e2622'), x, 1.2, z));
      cena.add(caixa(0.4, 0.45, 0.4, mat('#ffe0a0', { emissivo: '#ff7b1f', intensidade: 1.6 }), x, 2.5, z));
      mundo.tochas.push(new THREE.Vector3(x, 2.8, z));
      mundo.circulos.push({ x, z, r: 0.3 });
    }
  }
  // Velho Ferreiro
  {
    const m = ferreiroModelo();
    m.grupo.position.set(PONTOS2.ferreiro.x, 0, PONTOS2.ferreiro.z);
    m.grupo.rotation.y = Math.atan2(PONTOS2.inicio.x - PONTOS2.ferreiro.x, PONTOS2.inicio.z - PONTOS2.ferreiro.z);
    cena.add(m.grupo);
    const placa = placaSprite('!');
    placa.position.set(0, 2.55, 0);
    m.grupo.add(placa);
    mundo.ferreiro = { grupo: m.grupo, p: m.p, pos: m.grupo.position, placa };
    mundo.circulos.push({ x: PONTOS2.ferreiro.x, z: PONTOS2.ferreiro.z, r: 0.5 });
  }
  // Portal de volta para o Mundo 1
  {
    const p = portalModelo('#ffb347');
    p.grupo.position.set(PONTOS2.portal.x, 0, PONTOS2.portal.z);
    cena.add(p.grupo);
    mundo.portal = { ...p, pos: p.grupo.position };
    mundo.circulos.push({ x: PONTOS2.portal.x - 2.25, z: PONTOS2.portal.z, r: 0.75 });
    mundo.circulos.push({ x: PONTOS2.portal.x + 2.25, z: PONTOS2.portal.z, r: 0.75 });
  }

  // ---------- Templo de Lava ----------
  const basalto = mat('#3a302c');
  const basalto2 = mat('#4a3e38');
  const matCorrupto = mat('#7b2cbf', { emissivo: '#7b2cff', intensidade: 0.9, rugosidade: 0.4, unico: true });
  mundo.matCorrupto = matCorrupto;
  const COR_CORRUPTA = matCorrupto.color.clone();
  const COR_CORRUPTA_EM = matCorrupto.emissive.clone();
  const COR_PURA = new THREE.Color('#ffd166');
  const COR_PURA_EM = new THREE.Color('#ff9f1c');
  const templo = new THREE.Group();
  cena.add(templo);
  {
    const cz = (T.z0 + T.z1) / 2;
    // piso de lajes
    templo.add(caixa(46, 0.2, 46, mat('#2e2624'), 0, -0.06, cz));
    const lajes = [];
    const o = new THREE.Object3D();
    for (let x = -15.5; x <= 15.5; x += 3.1) {
      for (let z = T.iz0 + 1.5; z < T.iz1; z += 3.1) lajes.push([x, z]);
    }
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(2.9, 0.06, 2.9), new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 0.9 }), lajes.length);
    const cl = new THREE.Color();
    const tonsLaje = ['#4a3e38', '#433833', '#51443d'];
    lajes.forEach(([x, z], i) => {
      o.position.set(x, 0.07, z);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, cl.set(tonsLaje[(i * 7) % 3]));
    });
    im.receiveShadow = true;
    templo.add(im);
    // paredes grossas de blocos (a da frente é baixa, para não tampar a câmera)
    const W = (w, h, d, x, z, m = basalto) => templo.add(caixa(w, h, d, m, x, h / 2, z));
    W(46, 5.5, 2.4, 0, T.z0 + 1.2);
    W(2.4, 5.5, 46, T.x0 + 1.2, cz);
    W(2.4, 5.5, 46, T.x1 - 1.2, cz);
    W(T.x1 - 1.2 - T.porta - 0.2, 2.2, 1.4, -(T.porta + 0.2 + (T.x1 - 1.2 - T.porta - 0.2) / 2), T.z1 - 0.7);
    W(T.x1 - 1.2 - T.porta - 0.2, 2.2, 1.4, T.porta + 0.2 + (T.x1 - 1.2 - T.porta - 0.2) / 2, T.z1 - 0.7);
    // ameias com brilho de lava no alto das paredes
    const brasa = mat('#ffb347', { emissivo: '#ff4a00', intensidade: 1.3 });
    for (let x = -21; x <= 21; x += 3.5) templo.add(caixa(1.6, 0.8, 2.6, basalto2, x, 5.9, T.z0 + 1.2));
    for (let z = T.z0 + 3; z < T.z1 - 2; z += 3.5) {
      templo.add(caixa(2.6, 0.8, 1.6, basalto2, T.x0 + 1.2, 5.9, z));
      templo.add(caixa(2.6, 0.8, 1.6, basalto2, T.x1 - 1.2, 5.9, z));
    }
    templo.add(caixa(44, 0.12, 0.3, brasa, 0, 5.52, T.z0 + 2.45));
    // canais de lava dos lados, atrás de uma mureta
    for (const c of CANAIS) {
      const w = c.x1 - c.x0, d = c.z1 - c.z0;
      const g = new THREE.PlaneGeometry(w, d);
      g.rotateX(-Math.PI / 2);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / 7, (uv.getY(i) * d) / 7);
      const lava = new THREE.Mesh(g, matLava);
      lava.position.set((c.x0 + c.x1) / 2, 0.1, (c.z0 + c.z1) / 2);
      templo.add(lava);
      const xm = c.x0 < 0 ? c.x1 + 0.25 : c.x0 - 0.25;
      templo.add(caixa(0.5, 0.55, d, basalto2, xm, 0.27, (c.z0 + c.z1) / 2));
    }
    // colunas de basalto com rachaduras de lava
    const geoCol = new THREE.CylinderGeometry(1.05, 1.2, 5.4, 6);
    for (const c of PONTOS2.colunas) {
      templo.add(malha(geoCol, basalto2, c.x, 2.7, c.z));
      templo.add(caixa(2.6, 0.5, 2.6, basalto, c.x, 0.25, c.z));
      templo.add(caixa(2.4, 0.4, 2.4, basalto, c.x, 5.5, c.z));
      const rach = caixa(0.14, 3.4, 0.1, brasa, c.x + 0.6, 2.6, c.z + 0.95);
      rach.rotation.z = 0.15;
      rach.castShadow = false;
      templo.add(rach);
      mundo.circulos.push({ x: c.x, z: c.z, r: c.r });
    }
    // altar com uma bacia de lava no fundo
    templo.add(caixa(10, 0.6, 4.6, basalto, 0, 0.3, -235));
    templo.add(caixa(3.4, 1.2, 1.6, basalto2, 0, 1.2, -235.6));
    templo.add(malha(new THREE.CylinderGeometry(1.2, 0.9, 0.3, 8), new THREE.MeshBasicMaterial({ color: '#ff7a1a' }), 0, 1.92, -235.6));
    mundo.tochas.push(new THREE.Vector3(0, 2.1, -235.6));
    // rachaduras roxas da corrupção em volta do Golem
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + rng() * 0.3;
      const comp = r(3, 9);
      const rach = caixa(comp, 0.04, 0.18, matCorrupto, PONTOS2.chefe.x + Math.cos(a) * (comp / 2 + 3), 0.11, PONTOS2.chefe.z + Math.sin(a) * (comp / 2 + 3));
      rach.rotation.y = -a;
      rach.castShadow = false;
      templo.add(rach);
    }
    // braseiros nas paredes de dentro e na entrada
    for (const x of [-15.9, 15.9]) {
      for (const z of [-209.5, -222.5]) {
        templo.add(caixa(0.6, 1.2, 0.6, basalto, x, 0.6, z));
        templo.add(caixa(0.7, 0.2, 0.7, mat('#ffcf7a', { emissivo: '#ff5a1f', intensidade: 2 }), x, 1.28, z));
        mundo.tochas.push(new THREE.Vector3(x, 1.45, z));
        mundo.circulos.push({ x, z, r: 0.5 });
      }
    }
    for (const x of [-6.5, 6.5]) {
      templo.add(caixa(0.7, 1.3, 0.7, basalto, x, 0.65, -191.5));
      templo.add(malha(new THREE.CylinderGeometry(0.8, 0.45, 0.55, 8), mat('#2c2a2e'), x, 1.5, -191.5));
      templo.add(malha(new THREE.CylinderGeometry(0.65, 0.65, 0.1, 8), mat('#ffb347', { emissivo: '#ff5a1f', intensidade: 2 }), x, 1.72, -191.5));
      mundo.tochas.push(new THREE.Vector3(x, 1.85, -191.5));
      mundo.circulos.push({ x, z: -191.5, r: 0.75 });
    }
    // degraus de pedra na frente
    templo.add(caixa(12, 0.14, 1.4, basalto2, 0, 0.07, -192.8));
  }

  // Fachada alta de pedra: fica transparente quando o herói entra, para a câmera ver lá dentro.
  const matF = mat('#433732', { unico: true });
  const matF2 = mat('#2e2624', { unico: true });
  const matOlhoF = mat('#ffcf7a', { emissivo: '#ff4a00', intensidade: 2.2, unico: true });
  for (const m of [matF, matF2, matOlhoF]) m.transparent = true;
  {
    const f = new THREE.Group();
    const zf = T.z1 - 0.7;
    const geoPilar = new THREE.CylinderGeometry(1.0, 1.15, 9, 6);
    f.add(malha(geoPilar, matF, -4.1, 4.5, zf));
    f.add(malha(geoPilar, matF, 4.1, 4.5, zf));
    f.add(caixa(11.5, 1.6, 1.8, matF2, 0, 9.8, zf));
    // telhado em ponta, como um vulcão pequeno
    const topo = malha(new THREE.CylinderGeometry(1.2, 5.8, 3.4, 6), matF2, 0, 12.3, zf);
    topo.scale.z = 0.35;
    f.add(topo);
    f.add(caixa(1.6, 0.2, 0.5, matOlhoF, 0, 14.05, zf));
    // painel em cima da porta com a cabeça de dragão de pedra
    f.add(caixa(6.4, 4.6, 1.3, matF, 0, 6.6, zf));
    f.add(caixa(2.0, 1.4, 1.6, matF2, 0, 7.4, zf + 0.6));
    for (const lado of [-1, 1]) {
      const chifre = malha(new THREE.ConeGeometry(0.28, 1.4, 5), matF, 0.75 * lado, 8.6, zf + 0.5);
      chifre.rotation.z = -0.55 * lado;
      f.add(chifre);
      f.add(caixa(0.38, 0.22, 0.08, matOlhoF, 0.5 * lado, 7.65, zf + 1.42));
    }
    templo.add(f);
    mundo.fachada = { grupo: f, mats: [matF, matF2, matOlhoF], opac: 1 };
  }
  // Porta do templo (desce para dentro do chão quando abre)
  {
    const porta = new THREE.Group();
    porta.position.set(0, 0, T.z1 - 0.7);
    // a porta também fica transparente com a fachada (senão tampa o herói lá dentro, perto dela)
    const matP = mat('#2a2220', { unico: true });
    const matB = mat('#4a2a1a', { emissivo: '#ff3a00', intensidade: 0.5, unico: true });
    const matE = mat('#ffc94a', { emissivo: '#ff9f1c', intensidade: 0.6, unico: true });
    for (const m of [matP, matB, matE]) m.transparent = true;
    mundo.fachada.mats.push(matP, matB, matE);
    porta.add(caixa(5.6, 4.4, 0.6, matP, 0, 2.2, 0));
    for (const y of [1.0, 2.2, 3.4]) porta.add(caixa(5.7, 0.2, 0.7, matB, 0, y, 0));
    const emblema = caixa(1.1, 1.1, 0.12, matE, 0, 2.6, 0.35);
    emblema.rotation.z = Math.PI / 4;
    porta.add(emblema);
    templo.add(porta);
    mundo.porta = { grupo: porta, y: 0 };
  }

  // ---------- Selos de Sombra ----------
  PONTOS2.selos.forEach((s, i) => {
    const m = seloModelo();
    m.grupo.position.set(s.x, 0, s.z);
    cena.add(m.grupo);
    mundo.circulos.push({ x: s.x, z: s.z, r: 1.5 });
    const feixe = feixeModelo('#b06bff', 0.5, 34, 0.16);
    feixe.position.set(s.x, 0, s.z);
    cena.add(feixe);
    mundo.selos.push({
      i, ...m, feixe, pos: m.grupo.position, vida: 5, quebrado: false, escudoAtivo: true, piscar: 0, sumirEscudo: 0,
    });
  });

  // ---------- Pedras de Brasa (8 escondidas) ----------
  PONTOS2.pedras.forEach((e, i) => {
    const g = pedraBrasaModelo();
    const base = e.alto ? 4.0 : 1.0;
    g.position.set(e.x, base, e.z);
    cena.add(g);
    const feixe = feixeModelo('#ff9a3c', 0.3, 6, 0.14);
    feixe.position.set(e.x, e.alto ? 3.4 : 0, e.z);
    cena.add(feixe);
    if (e.alto) {
      // coluna de basalto alta: só voando
      cena.add(malha(new THREE.CylinderGeometry(1.2, 1.6, 3.4, 6), basalto2, e.x, 1.7, e.z));
      cena.add(caixa(1.3, 0.6, 1.2, basalto, e.x + 1.6, 0.3, e.z + 0.6));
      mundo.circulos.push({ x: e.x, z: e.z, r: 1.6, alt: 3.2 });
    } else {
      cena.add(caixa(1.0, 0.35, 1.0, basalto, e.x, 0.17, e.z));
    }
    mundo.pedras.push({ i, grupo: g, feixe, base, pos: new THREE.Vector3(e.x, 0, e.z), alto: !!e.alto, pega: false });
  });

  // ---------- Gêiseres de lava (avisam com um círculo vermelho antes de jorrar) ----------
  {
    const matBoca = mat('#2b1712');
    const matFundo = new THREE.MeshBasicMaterial({ color: '#ff7a1a' });
    const geoAviso = new THREE.RingGeometry(1.5, 2.0, 28);
    geoAviso.rotateX(-Math.PI / 2);
    const matAviso = new THREE.MeshBasicMaterial({
      color: '#ff2a1a', transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    [[64, -54], [82, -66], [90, -40], [54, -60], [-14, -152], [12, -128], [-40, -126]].forEach(([x, z], i) => {
      const boca = malha(new THREE.CylinderGeometry(1.1, 1.5, 0.5, 8), matBoca, x, 0.2, z);
      cena.add(boca);
      cena.add(malha(new THREE.CylinderGeometry(0.75, 0.75, 0.1, 8), matFundo, x, 0.46, z));
      const aviso = new THREE.Mesh(geoAviso, matAviso);
      aviso.position.set(x, 0.1, z);
      aviso.visible = false;
      cena.add(aviso);
      mundo.circulos.push({ x, z, r: 1.0, alt: 0.6 });
      mundo.geiseres.push({ x, z, pos: new THREE.Vector3(x, 0, z), estado: 'calmo', t: -i * 0.9 - rnd(0, 2), aviso });
    });
  }

  // ---------- Gaiola de obsidiana com o Coral preso ----------
  {
    const gc = PONTOS2.gaiolaCoral;
    const g = new THREE.Group();
    g.position.set(gc.x, 0, gc.z);
    const matBarra = mat('#241a2c', { emissivo: '#7b2cff', intensidade: 0.7, unico: true });
    const barras = [];
    const geoBarra = new THREE.CylinderGeometry(0.08, 0.08, 2.9, 5);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      const b = malha(geoBarra, matBarra, Math.cos(a) * 1.25, 1.45, Math.sin(a) * 1.25);
      g.add(b);
      barras.push(b);
    }
    const geoAro = new THREE.TorusGeometry(1.25, 0.11, 5, 14);
    for (const y of [0.1, 2.9]) {
      const a = malha(geoAro, matBarra, 0, y, 0);
      a.rotation.x = Math.PI / 2;
      g.add(a);
      barras.push(a);
    }
    const topo = malha(new THREE.ConeGeometry(1.45, 1.0, 11), matBarra, 0, 3.4, 0);
    g.add(topo);
    barras.push(topo);
    // poça seca embaixo (vira água quando ele é solto)
    const matPoca = mat('#4a3a30', { unico: true });
    const poca = malha(new THREE.CylinderGeometry(2.4, 2.4, 0.06, 16), matPoca, 0, 0.04, 0);
    poca.castShadow = false;
    g.add(poca);
    const placa = placaSprite('!', '#5fe6ff');
    placa.position.set(0, 4.5, 0);
    g.add(placa);
    cena.add(g);
    mundo.gaiolaCoral = { grupo: g, barras, matBarra, matPoca, placa, pos: g.position, vida: 3, quebrada: false, piscar: 0 };
  }

  // ---------- Fonte secreta do povo do Kraken (Espada de Água) ----------
  // Fica seca até o Coral ser solto; aí enche de água e a espada aparece. Sem feixe de luz: é segredo.
  {
    const fs = PONTOS2.fonteSecreta;
    const g = new THREE.Group();
    g.position.set(fs.x, 0, fs.z);
    cena.add(g);
    // anel de pedras altas, com a passagem virada para o leste (para a borda do mundo)
    const pedraM = mat('#3d3540');
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.3) continue; // a passagem (lado +x)
      const x = Math.cos(a) * 6.2, z = Math.sin(a) * 6.2;
      const h = 2.6 + (i % 3) * 0.5;
      const pd = malha(new THREE.DodecahedronGeometry(1.25, 0), pedraM, x, h / 2 - 0.2, z);
      pd.scale.set(1, h / 2.2, 1);
      pd.rotation.y = i * 1.7;
      g.add(pd);
      mundo.circulos.push({ x: fs.x + x, z: fs.z + z, r: 1.1, alt: h + 0.3 });
    }
    // bacia de pedra
    const matBorda = mat('#6a6f7a');
    const borda = malha(new THREE.CylinderGeometry(2.6, 2.8, 0.5, 14, 1, true), matBorda, 0, 0.25, 0);
    g.add(borda);
    g.add(malha(new THREE.CylinderGeometry(2.9, 2.9, 0.08, 14), matBorda, 0, 0.04, 0));
    const matFundo = mat('#4a3f38', { unico: true });
    const fundo = malha(new THREE.CylinderGeometry(2.6, 2.6, 0.06, 14), matFundo, 0, 0.12, 0);
    fundo.castShadow = false;
    g.add(fundo);
    const matAgua = new THREE.MeshBasicMaterial({ color: '#3fc6ff', transparent: true, opacity: 0.85 });
    const agua = malha(new THREE.CylinderGeometry(2.55, 2.55, 0.05, 14), matAgua, 0, 0.42, 0);
    agua.castShadow = false;
    agua.visible = false;
    g.add(agua);
    // pedra do meio, com a espada enfiada
    g.add(malha(new THREE.DodecahedronGeometry(0.6, 0), pedraM, 0, 0.45, 0));
    const espada = new THREE.Group();
    espada.position.set(0, 0.7, 0);
    const lamina = mat('#6fdcff', { emissivo: '#1a8cff', intensidade: 1.2, unico: true });
    espada.add(caixa(0.12, 1.3, 0.05, lamina, 0, 0.65, 0));
    espada.add(caixa(0.5, 0.08, 0.12, mat('#1f4f7a'), 0, 1.32, 0));
    espada.add(caixa(0.08, 0.36, 0.08, mat('#2b2b3a'), 0, 1.54, 0));
    espada.add(malha(new THREE.IcosahedronGeometry(0.08, 0), lamina, 0, 1.76, 0));
    espada.rotation.z = 0.12;
    espada.visible = false;
    g.add(espada);
    mundo.fonte = { grupo: g, agua, matFundo, espada, lamina, pos: new THREE.Vector3(fs.x, 0, fs.z), cheia: false, pega: false };
  }

  // ---------- Clareiras: lugares que não podem ter árvores nem pedras ----------
  const clareiras = [
    { x: 0, z: 18, r: 24 },
    { x: 0, z: -216, r: 34 },
    ...PONTOS2.selos.map((s, i) => ({ ...s, r: i === 1 ? 0 : 11 })),
    ...PONTOS2.pedras.map((e) => ({ ...e, r: 4 })),
    ...mundo.geiseres.map((g) => ({ x: g.x, z: g.z, r: 4 })),
    { x: 0, z: -95, r: 9 }, { x: 0, z: -45, r: 8 },
    { ...PONTOS2.gaiolaCoral, r: 7 }, { ...PONTOS2.fonteSecreta, r: 9 },
  ];
  function livre(x, z, margemLava = 2.2, margemEstrada = 4.5) {
    if (distEstrada(x, z) < margemEstrada) return false;
    if (naLava(x, z, margemLava)) return false;
    for (const c of clareiras) if (Math.hypot(x - c.x, z - c.z) < c.r) return false;
    if (x > T.x0 - 6 && x < T.x1 + 6 && z > T.z0 - 4 && z < T.z1 + 14) return false;
    for (const pt of pontes) if (Math.abs(x - pt.cx) < pt.meia + 4 && Math.abs(z - pt.cz) < pt.meia + 4) return false;
    return true;
  }

  // ---------- Árvores queimadas, pedras de basalto, espinhos de obsidiana e rachaduras ----------
  {
    const dummy = new THREE.Object3D();
    const base = () => new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 0.9 });
    const c = new THREE.Color();
    function instanciar(lista, geo, material, ajuste, cor, sombra = true) {
      const im = new THREE.InstancedMesh(geo, material, lista.length);
      lista.forEach((t, i) => {
        ajuste(dummy, t);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        if (cor) im.setColorAt(i, cor(t, i));
      });
      im.castShadow = sombra;
      im.receiveShadow = true;
      cena.add(im);
      return im;
    }
    const dentroDoMapa = (x, z) => x > LIM2.x0 && x < LIM2.x1 && z > LIM2.z0 && z < LIM2.z1;

    // árvores queimadas: mais juntas na "floresta queimada" do norte
    const arvores = [];
    for (let i = 0; i < 9000 && arvores.length < 300; i++) {
      const naFloresta = rng() < 0.45;
      const x = naFloresta ? r(-70, 0) : r(-150, 150);
      const z = naFloresta ? r(-160, -110) : r(-290, 80);
      if (!livre(x, z)) continue;
      const dmin = dentroDoMapa(x, z) ? 3.6 : 3;
      if (arvores.some((t) => (t.x - x) ** 2 + (t.z - z) ** 2 < dmin * dmin)) continue;
      const s = r(0.8, 1.4);
      arvores.push({ x, z, y: altura(x, z), s, rot: r(0, 6.28), inc: r(-0.12, 0.12) });
      if (dentroDoMapa(x, z)) mundo.circulos.push({ x, z, r: 0.45 * s + 0.1 });
    }
    const tonsTronco = ['#2a201c', '#33261f', '#241a17'].map((h) => new THREE.Color(h));
    instanciar(arvores, new THREE.CylinderGeometry(0.18, 0.38, 4.2, 5), base(), (d, t) => {
      d.position.set(t.x, t.y + 2.1 * t.s, t.z); d.scale.setScalar(t.s); d.rotation.set(t.inc, t.rot, t.inc * 0.5);
    }, (t, i) => c.copy(tonsTronco[i % 3]));
    const geoGalho = new THREE.CylinderGeometry(0.07, 0.14, 1.8, 4);
    geoGalho.translate(0, 0.9, 0);
    for (const [h, rz, ry] of [[2.6, 0.9, 0], [3.3, -0.8, 2.1], [2.0, 0.7, 4.2]]) {
      instanciar(arvores, geoGalho, base(), (d, t) => {
        d.position.set(t.x, t.y + h * t.s, t.z); d.scale.setScalar(t.s); d.rotation.set(0, t.rot + ry, rz);
      }, (t, i) => c.copy(tonsTronco[(i + 1) % 3]));
    }
    // brasas no pé de algumas árvores
    const brasas = arvores.filter((_, i) => i % 4 === 0);
    instanciar(brasas, new THREE.IcosahedronGeometry(0.22, 0), mat('#ffb347', { emissivo: '#ff4a00', intensidade: 1.8 }), (d, t) => {
      d.position.set(t.x + 0.35, t.y + 0.15, t.z + 0.2); d.scale.setScalar(t.s); d.rotation.set(0, t.rot, 0);
    }, null, false);

    // pedras de basalto
    const pedras = [];
    for (let i = 0; i < 2000 && pedras.length < 160; i++) {
      const x = r(-110, 110), z = r(-240, 40);
      if (!livre(x, z, 1.5, 3.5)) continue;
      pedras.push({ x, z, sx: r(0.5, 2.0), sy: r(0.4, 1.3), sz: r(0.5, 2.0), rot: r(0, 6) });
    }
    const tonsPedra = ['#3a302c', '#2f2724', '#45392f'].map((h) => new THREE.Color(h));
    instanciar(pedras, new THREE.DodecahedronGeometry(1, 0), base(), (d, p) => {
      d.position.set(p.x, p.sy * 0.4, p.z); d.scale.set(p.sx, p.sy, p.sz); d.rotation.set(0, p.rot, 0);
    }, (p, i) => c.copy(tonsPedra[i % 3]));
    for (const p of pedras) if (Math.max(p.sx, p.sz) > 1.1) mundo.circulos.push({ x: p.x, z: p.z, r: Math.max(p.sx, p.sz) * 0.85 });

    // espinhos de obsidiana (roxo-escuro brilhante)
    const espinhos = [];
    for (let i = 0; i < 1500 && espinhos.length < 90; i++) {
      const x = r(-110, 110), z = r(-240, 40);
      if (!livre(x, z, 1.5, 3.5)) continue;
      espinhos.push({ x, z, s: r(0.6, 1.6), rx: r(-0.3, 0.3), rz: r(-0.3, 0.3) });
    }
    instanciar(espinhos, new THREE.ConeGeometry(0.45, 2.4, 5), new THREE.MeshStandardMaterial({ color: '#2a1d33', roughness: 0.25, flatShading: true, emissive: '#1a0826' }), (d, e) => {
      d.position.set(e.x, 1.0 * e.s, e.z); d.scale.setScalar(e.s); d.rotation.set(e.rx, 0, e.rz);
    });

    // rachaduras de lava no chão
    const rach = [];
    for (let i = 0; i < 3000 && rach.length < 220; i++) {
      const x = r(-110, 110), z = r(-240, 40);
      if (!livre(x, z, 0.8, 3)) continue;
      rach.push({ x, z, l: r(1.5, 4.5), rot: r(0, 6.28) });
    }
    instanciar(rach, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ff6a1a' }), (d, k) => {
      d.position.set(k.x, 0.03, k.z); d.scale.set(k.l, 0.04, 0.16); d.rotation.set(0, k.rot, 0);
    }, null, false);
  }

  // ---------- Feixe que marca o objetivo atual ----------
  {
    const f = feixeModelo('#ffd166', 0.7, 40, 0.2);
    f.visible = false;
    cena.add(f);
    mundo.feixeObjetivo = f;
  }

  // ---------- Funções do mundo ----------
  mundo.objetivo = (pos) => {
    const f = mundo.feixeObjetivo;
    if (!pos) { f.visible = false; return; }
    f.visible = true;
    f.position.set(pos.x, 0, pos.z);
  };

  mundo.dentro = (p) => p.z < T.iz1 && p.z > T.z0 && p.x > T.x0 && p.x < T.x1;
  mundo.longeDaLava = (x, z) => !naLava(x, z, 1.3);

  // Empurra uma posição para fora de paredes, árvores e casas.
  // "ant" = posição do quadro anterior. O herói pode pisar na lava (e se queima); os outros não.
  mundo.resolver = (p, raio, ant, ehHeroi = false) => {
    p.x = clamp(p.x, LIM2.x0, LIM2.x1);
    p.z = clamp(p.z, LIM2.z0, LIM2.z1);
    for (const c of mundo.circulos) {
      if (c.alt !== undefined && p.y >= c.alt) continue; // voando por cima
      const dx = p.x - c.x, dz = p.z - c.z;
      if (Math.abs(dx) > c.r + raio || Math.abs(dz) > c.r + raio) continue;
      const m = c.r + raio;
      const d2 = dx * dx + dz * dz;
      if (d2 < m * m) {
        const d = Math.sqrt(d2) || 0.001;
        p.x = c.x + (dx / d) * m;
        p.z = c.z + (dz / d) * m;
      }
    }
    if (!ehHeroi) afastarDaLava(p, raio);
    const porta = mundo.portaAberta ? T.porta - raio : -1;
    const estavaDentro = ant ? ant.z < T.iz1 + 0.05 && ant.x > T.x0 && ant.x < T.x1 && ant.z > T.z0 : false;
    if (estavaDentro) {
      p.x = clamp(p.x, T.ix0 + raio, T.ix1 - raio);
      if (p.z < T.iz0 + raio) p.z = T.iz0 + raio;
      if (p.z > T.iz1 - raio) {
        if (Math.abs(p.x) < porta) { /* passando pela porta */ } else p.z = T.iz1 - raio;
      }
      if (p.z > T.iz1 - raio && Math.abs(p.x) > porta) p.x = clamp(p.x, -porta, porta);
    } else if (p.x > T.x0 - raio && p.x < T.x1 + raio && p.z > T.z0 - raio && p.z < T.z1 + raio) {
      if (Math.abs(p.x) < porta && p.z > T.iz1 - 2.5) {
        p.x = clamp(p.x, -porta, porta);
      } else {
        const opcoes = [
          [T.z1 + raio - p.z, 0, 1],
          [p.x - (T.x0 - raio), -1, 0],
          [T.x1 + raio - p.x, 1, 0],
          [p.z - (T.z0 - raio), 0, -1],
        ];
        opcoes.sort((a, b) => a[0] - b[0]);
        const [d, sx, sz] = opcoes[0];
        p.x += sx * d;
        p.z += sz * d;
      }
    }
    return p;
  };

  mundo.abrirPorta = () => { mundo.portaAberta = true; };
  mundo.fecharPorta = () => { mundo.portaAberta = false; };

  let acTocha = 0;
  let acBrasa = 0;
  mundo.atualizar = (dt, tempo, heroiPos) => {
    tex.offset.y -= dt * 0.05;
    tex.offset.x = Math.sin(tempo * 0.2) * 0.05;
    // porta
    const alvoY = mundo.portaAberta ? -5.7 : 0;
    const p = mundo.porta;
    if (Math.abs(p.y - alvoY) > 0.01) {
      p.y += clamp(alvoY - p.y, -3.2 * dt, 3.2 * dt);
      p.grupo.position.y = p.y;
      if (Math.random() < 0.5) efeitos.poeira({ x: rnd(-2.6, 2.6), z: T.z1 }, 1, 1);
    }
    // fachada some quando o herói está lá dentro
    const f = mundo.fachada;
    const alvoOp = heroiPos && mundo.dentro(heroiPos) ? 0.15 : 1;
    f.opac += (alvoOp - f.opac) * Math.min(1, dt * 4);
    for (const m of f.mats) {
      m.opacity = f.opac;
      m.depthWrite = f.opac > 0.95;
    }
    // portal girando
    const po = mundo.portal;
    po.disco.rotation.z += dt * 1.2;
    po.disco2.rotation.z -= dt * 2;
    po.matDisco.opacity = 0.5 + Math.sin(tempo * 3) * 0.15;
    // gaiola do Coral piscando
    const gc = mundo.gaiolaCoral;
    if (!gc.quebrada) {
      gc.placa.position.y = 4.5 + Math.sin(tempo * 3) * 0.12;
      gc.piscar = Math.max(0, gc.piscar - dt);
      gc.matBarra.emissiveIntensity = 0.7 + Math.sin(tempo * 4) * 0.25 + gc.piscar * 8;
    }
    // fonte secreta: a água ondula e a espada brilha
    const fo2 = mundo.fonte;
    if (fo2.cheia) {
      fo2.agua.position.y = 0.42 + Math.sin(tempo * 2) * 0.02;
      if (!fo2.pega) {
        fo2.lamina.emissiveIntensity = 1.0 + Math.sin(tempo * 3) * 0.4;
        if (Math.random() < dt * 6) efeitos.part(efeitos.luz, fo2.pos.x + rnd(-0.3, 0.3), rnd(1, 2.4), fo2.pos.z + rnd(-0.3, 0.3), 0, 0.5, 0, 0.8, 0.25, 0.05, cores.branco, cores.azul);
      }
    }
    // Pedras de Brasa
    for (const e of mundo.pedras) {
      if (e.pega) continue;
      e.grupo.rotation.y += dt * 1.6;
      e.grupo.position.y = e.base + Math.sin(tempo * 2.5 + e.i) * 0.18;
      e.feixe.userData.material.opacity = 0.12 + Math.sin(tempo * 3 + e.i) * 0.05;
    }
    // Selos: cristal girando, escudo pulsando
    for (const s of mundo.selos) {
      if (s.quebrado) continue;
      s.cristal.rotation.y += dt * 1.2;
      s.cristal.position.y = 5.0 + Math.sin(tempo * 2 + s.i) * 0.2;
      s.piscar = Math.max(0, s.piscar - dt);
      s.matCristal.emissiveIntensity = 1.0 + Math.sin(tempo * 4 + s.i) * 0.3 + s.piscar * 8;
      if (s.escudo.visible) {
        if (s.escudoAtivo) {
          s.escudo.rotation.y += dt * 0.4;
          s.matEscudo.opacity = 0.18 + Math.sin(tempo * 3 + s.i) * 0.06;
        } else {
          s.sumirEscudo += dt;
          const k = Math.min(1, s.sumirEscudo / 0.6);
          s.escudo.scale.set(1 + k * 0.5, 1.25 + k * 0.6, 1 + k * 0.5);
          s.matEscudo.opacity = 0.35 * (1 - k);
          if (k >= 1) s.escudo.visible = false;
        }
      }
      if (heroiPos && Math.random() < 0.15 && Math.abs(s.pos.z - heroiPos.z) < 50) {
        efeitos.brilho({ x: s.pos.x, y: 5, z: s.pos.z }, 1, cores.roxo, cores.roxoEsc, 2);
      }
    }
    // placa "!" do ferreiro
    mundo.ferreiro.placa.position.y = 2.55 + Math.sin(tempo * 3) * 0.1;
    // feixe do objetivo pulsando
    const fo = mundo.feixeObjetivo;
    if (fo.visible) {
      const pert = heroiPos ? clamp((Math.hypot(heroiPos.x - fo.position.x, heroiPos.z - fo.position.z) - 3) / 10, 0.1, 1) : 1;
      fo.userData.material.opacity = (0.16 + Math.sin(tempo * 3) * 0.06) * pert;
    }
    // cristais da corrupção (ficam dourados quando a chefona é vencida)
    matCorrupto.emissiveIntensity = 0.75 + Math.sin(tempo * 2) * 0.25;
    if (mundo.purificado) {
      const k = Math.min(1, dt * 1.2);
      matCorrupto.color.lerp(COR_PURA, k);
      matCorrupto.emissive.lerp(COR_PURA_EM, k);
    }
    // gêiseres: calmo -> aviso (círculo vermelho) -> jorro de lava
    for (const g of mundo.geiseres) {
      g.t += dt;
      const pertoDoHeroi = heroiPos && Math.abs(g.x - heroiPos.x) < 60 && Math.abs(g.z - heroiPos.z) < 60;
      if (g.estado === 'calmo' && g.t > 3.2) { g.estado = 'aviso'; g.t = 0; g.aviso.visible = true; }
      else if (g.estado === 'aviso') {
        g.aviso.scale.setScalar(0.7 + Math.min(1, g.t / 1.3) * 0.3);
        if (pertoDoHeroi && Math.random() < 0.5) efeitos.part(efeitos.luz, g.x + rnd(-0.6, 0.6), 0.5, g.z + rnd(-0.6, 0.6), 0, rnd(1, 3), 0, 0.4, 0.3, 0.05, cores.fogoA, cores.fogoB, 4);
        if (g.t > 1.3) { g.estado = 'jorro'; g.t = 0; g.aviso.visible = false; }
      } else if (g.estado === 'jorro') {
        if (pertoDoHeroi) {
          for (let k = 0; k < 4; k++) {
            efeitos.part(efeitos.luz, g.x + rnd(-0.5, 0.5), 0.5, g.z + rnd(-0.5, 0.5), rnd(-1, 1), rnd(9, 14), rnd(-1, 1), rnd(0.5, 0.8), rnd(0.5, 0.8), 0.1, cores.fogoA, cores.fogoB, 6);
          }
        }
        if (g.t > 1.3) { g.estado = 'calmo'; g.t = rnd(-1.5, 0); }
      }
    }
    // fogo das tochas e braseiros (só os que estão perto do herói)
    acTocha += dt * 14;
    while (acTocha >= 1) {
      acTocha -= 1;
      for (const t of mundo.tochas) {
        if (!heroiPos || (Math.abs(t.z - heroiPos.z) < 45 && Math.abs(t.x - heroiPos.x) < 50)) efeitos.chama(t, t.y < 2 ? 1.3 : 0.8);
      }
    }
    // brasas subindo no ar e bolhas na lava perto do herói
    if (heroiPos) {
      acBrasa += dt * 10;
      while (acBrasa >= 1) {
        acBrasa -= 1;
        const x = heroiPos.x + rnd(-16, 16), z = heroiPos.z + rnd(-14, 8);
        if (naLava(x, z)) {
          efeitos.part(efeitos.luz, x, 0.2, z, rnd(-0.5, 0.5), rnd(2, 4), rnd(-0.5, 0.5), 0.5, 0.35, 0.05, cores.fogoA, cores.fogoB, 6);
        } else {
          efeitos.part(efeitos.luz, x, 0.3, z, rnd(-0.3, 0.3), rnd(0.6, 1.4), rnd(-0.3, 0.3), rnd(1.5, 2.5), 0.12, 0.02, cores.fogoA, cores.fogoB, -0.2);
        }
      }
    }
  };

  // Volta o mundo ao começo, conforme o progresso (prog.m2).
  mundo.purificado = false;
  mundo.purificar = () => { mundo.purificado = true; };

  mundo.reiniciar = (prog) => {
    const m2 = prog.m2;
    mundo.purificado = m2.etapa >= 5;
    matCorrupto.color.copy(mundo.purificado ? COR_PURA : COR_CORRUPTA);
    matCorrupto.emissive.copy(mundo.purificado ? COR_PURA_EM : COR_CORRUPTA_EM);
    for (const s of mundo.selos) {
      s.quebrado = !!m2.selos[s.i];
      s.vida = 5;
      s.escudoAtivo = !s.quebrado;
      s.sumirEscudo = 0;
      s.escudo.visible = !s.quebrado;
      s.escudo.scale.set(1, 1.25, 1);
      s.cristal.visible = !s.quebrado;
      s.feixe.visible = !s.quebrado;
      s.obelisco.material = s.quebrado ? mat('#55504e') : mat('#2e2630');
    }
    for (const e of mundo.pedras) {
      e.pega = !!m2.brasas[e.i];
      e.grupo.visible = !e.pega;
      e.feixe.visible = !e.pega;
    }
    for (const g of mundo.geiseres) { g.estado = 'calmo'; g.t = rnd(-2, 0); g.aviso.visible = false; }
    mundo.portaAberta = m2.etapa >= 2;
    mundo.porta.y = mundo.portaAberta ? -5.7 : 0;
    mundo.porta.grupo.position.y = mundo.porta.y;
    mundo.ferreiro.placa.visible = m2.etapa === 0;
    const gc = mundo.gaiolaCoral;
    gc.quebrada = !!m2.coral;
    gc.vida = 3;
    gc.placa.visible = !gc.quebrada;
    for (const b of gc.barras) b.visible = !gc.quebrada;
    gc.matPoca.color.set(gc.quebrada ? '#2f9ccf' : '#4a3a30');
    const fo = mundo.fonte;
    fo.cheia = !!m2.coral;
    fo.pega = prog.espadas.includes('agua');
    fo.agua.visible = fo.cheia;
    fo.espada.visible = fo.cheia && !fo.pega;
  };

  mundo.quebrarGaiolaCoral = () => {
    const gc = mundo.gaiolaCoral;
    gc.quebrada = true;
    gc.placa.visible = false;
    for (const b of gc.barras) b.visible = false;
    gc.matPoca.color.set('#2f9ccf');
    const centro = { x: gc.pos.x, y: 1.5, z: gc.pos.z };
    efeitos.brilho(centro, 40, cores.roxo, cores.roxoEsc, 6, 0.4);
    efeitos.faiscas(centro, 30, cores.branco, cores.azul, 6, 0.4);
  };

  // Quando o Coral é solto, a fonte secreta enche de água e a Espada de Água aparece.
  mundo.encherFonte = () => {
    const fo = mundo.fonte;
    fo.cheia = true;
    fo.agua.visible = true;
    fo.espada.visible = !fo.pega;
  };

  mundo.pegarEspadaAgua = () => {
    const fo = mundo.fonte;
    fo.pega = true;
    fo.espada.visible = false;
    efeitos.faiscas({ x: fo.pos.x, y: 1.5, z: fo.pos.z }, 40, cores.branco, cores.azul, 7, 0.4);
  };

  mundo.pegarPedra = (e) => {
    e.pega = true;
    e.grupo.visible = false;
    e.feixe.visible = false;
    efeitos.faiscas({ x: e.pos.x, y: e.base, z: e.pos.z }, 30, cores.fogoA, cores.laranja, 6, 0.3);
  };

  mundo.baixarEscudo = (s) => {
    if (!s.escudoAtivo) return;
    s.escudoAtivo = false;
    s.sumirEscudo = 0;
    efeitos.brilho({ x: s.pos.x, y: 2.6, z: s.pos.z }, 40, cores.roxo, cores.roxoEsc, 6, 0.4);
  };

  mundo.quebrarSelo = (s) => {
    s.quebrado = true;
    s.cristal.visible = false;
    s.escudo.visible = false;
    s.feixe.visible = false;
    s.obelisco.material = mat('#55504e');
    const c = { x: s.pos.x, y: 4.5, z: s.pos.z };
    efeitos.brilho(c, 70, cores.roxo, cores.roxoEsc, 8, 0.45);
    efeitos.faiscas(c, 30, cores.branco, cores.roxo, 7, 0.3);
    efeitos.fumaca({ x: s.pos.x, y: 1, z: s.pos.z }, 20);
  };

  return mundo;
}
