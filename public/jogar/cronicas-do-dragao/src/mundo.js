// O mundo do Templo 1: vila, estrada, floresta, Corações de Dragão, gaiola e o templo de madeira.
// Coordenadas: x = leste/oeste, z = norte (negativo) / sul (positivo). O chão é y = 0.

import * as THREE from '../vendor/three.module.min.js';
import {
  mat, caixa, malha, placaSprite, coracaoGrandeModelo, mestreModelo, feixeModelo,
} from './modelos.js';
import { semente, clamp, rnd } from './util.js';
import { cores } from './efeitos.js';

// Limites onde dá para andar.
export const LIM = { x0: -62, x1: 62, z0: -128, z1: 38 };

// Caixa do templo: paredes de fora, área de dentro e a largura da porta.
const T = { x0: -18.6, x1: 18.6, z0: -124.6, z1: -89.4, ix0: -16.4, ix1: 16.4, iz0: -122.4, iz1: -90.6, porta: 2.5 };

// Lugares importantes (os times podem mudar aqui).
export const PONTOS = {
  inicio: { x: 0, z: 19, ang: Math.PI },
  mestre: { x: 2.6, z: 11 },
  grupo1: { x: 1, z: -26 },
  grupo2: { x: -2, z: -51 },
  gaiola: { x: 17, z: -70 },
  frenteTemplo: { x: 0, z: -80, ang: Math.PI },
  porta: { x: 0, z: -88 },
  chefe: { x: 0, z: -112 },
  // Corações de Dragão do mundo (só 3): um escondido, um guardado por sombras e um no alto de uma rocha
  coracoes: [{ x: -24, z: -14 }, { x: 27, z: -37, guardado: true }, { x: -22, z: -62, alto: true }],
  // Árvores Monstro: parecem árvores comuns até o herói chegar perto
  arvores: [{ x: -17, z: -40 }, { x: 27, z: -56 }],
};

function altura(x, z) {
  const e = Math.max(Math.abs(x) - 64, z - 40, -132 - z);
  if (e <= 0) return 0;
  const k = Math.min(1, e / 26);
  return k * k * (9 + 4 * Math.sin(x * 0.11) * Math.cos(z * 0.13) + 3 * Math.sin((x + z) * 0.05));
}

export function criarMundo(cena, efeitos) {
  const rng = semente(20261220);
  const r = (a, b) => a + rng() * (b - a);
  const mundo = {
    circulos: [],
    portaAberta: false,
    gaiola: null,
    coracoes: [],
    tochas: [],
    pontos: PONTOS,
  };

  // ---------- Estrada (uma fita que serpenteia da vila até o templo) ----------
  const pontosEstrada = [[0, 34], [0, 18], [-2, 4], [-4, -8], [1, -20], [4, -32], [-1, -44], [-4, -56], [0, -68], [1, -78], [0, -89]]
    .map(([x, z]) => new THREE.Vector3(x, 0, z));
  const curva = new THREE.CatmullRomCurve3(pontosEstrada);
  const N = 160;
  const amostras = curva.getSpacedPoints(N);
  function distEstrada(x, z) {
    let m = Infinity;
    for (const p of amostras) {
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < m) m = d;
    }
    return Math.sqrt(m);
  }
  mundo.distEstrada = distEstrada;

  {
    const pos = [], cor = [], idx = [];
    const c1 = new THREE.Color('#c9a56b'), c2 = new THREE.Color('#b8935a'), c = new THREE.Color();
    for (let i = 0; i <= N; i++) {
      const p = amostras[i];
      const t = curva.getTangentAt(i / N);
      const nx = -t.z, nz = t.x;
      const w = 2.6 + Math.sin(i * 0.7) * 0.25;
      pos.push(p.x + nx * w, 0.03, p.z + nz * w, p.x - nx * w, 0.03, p.z - nz * w);
      for (let k = 0; k < 2; k++) {
        c.copy(c1).lerp(c2, rng());
        cor.push(c.r, c.g, c.b);
      }
      if (i < N) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 });
    const estrada = new THREE.Mesh(g, m);
    estrada.receiveShadow = true;
    cena.add(estrada);
  }

  // ---------- Chão com colinas nas bordas ----------
  {
    const g = new THREE.PlaneGeometry(340, 340, 85, 85).toNonIndexed();
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, -45);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, altura(pos.getX(i), pos.getZ(i)));
    const verdes = ['#86b55a', '#7aaa50', '#8fbd60', '#74a44b', '#80b257'].map((h) => new THREE.Color(h));
    const seco = new THREE.Color('#a9b56a');
    const morro = new THREE.Color('#6f9a49');
    const cor = [];
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i += 3) {
      const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
      const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
      const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
      c.copy(verdes[Math.floor(rng() * verdes.length)]);
      if (cy > 1) c.lerp(morro, 0.5);
      else if (Math.abs(cx) < 30 && cz > -100 && cz < 40 && distEstrada(cx, cz) < 5) c.lerp(seco, 0.6);
      for (let k = 0; k < 3; k++) cor.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    g.computeVertexNormals();
    const chao = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }));
    chao.receiveShadow = true;
    cena.add(chao);
  }

  // Praça de terra da vila
  {
    const praca = new THREE.Mesh(new THREE.CircleGeometry(7.5, 14), mat('#c4a06a'));
    praca.rotation.x = -Math.PI / 2;
    praca.position.set(0, 0.025, 17);
    praca.receiveShadow = true;
    cena.add(praca);
  }

  // ---------- Vila ----------
  function casa(x, z, rot, parede, telhado) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rot;
    g.add(caixa(5.3, 0.5, 4.9, mat('#8c8478'), 0, 0.25, 0));
    g.add(caixa(5, 3, 4.6, mat(parede), 0, 1.75, 0));
    const t = malha(new THREE.ConeGeometry(4.3, 2.6, 4), mat(telhado), 0, 4.55, 0);
    t.rotation.y = Math.PI / 4;
    g.add(t);
    g.add(caixa(1.1, 1.9, 0.12, mat('#5a3a22'), 0, 1.2, 2.33));
    const janela = mat('#ffd98a', { emissivo: '#ffb347', intensidade: 0.7 });
    g.add(caixa(0.8, 0.8, 0.1, janela, -1.55, 2.0, 2.33));
    g.add(caixa(0.8, 0.8, 0.1, janela, 1.55, 2.0, 2.33));
    g.add(caixa(0.6, 1.4, 0.6, mat('#8c8478'), 1.4, 4.9, -0.8));
    cena.add(g);
    mundo.circulos.push({ x, z, r: 3.4 });
  }
  casa(-11, 8, 0.35, '#e9dcbc', '#9c4a2e');
  casa(12, 9, -0.45, '#e3d3b0', '#7a3b2a');
  casa(-13, 25, 0.15, '#efe4c8', '#a65a35');
  casa(13, 26, -0.1, '#e6d8b8', '#8b4430');
  casa(-3, 32, Math.PI, '#ebdfc2', '#9c4a2e');

  // Poço
  {
    const g = new THREE.Group();
    g.position.set(6, 0, 20);
    g.add(malha(new THREE.CylinderGeometry(1.1, 1.2, 0.9, 10), mat('#8c8478'), 0, 0.45, 0));
    g.add(malha(new THREE.CylinderGeometry(0.85, 0.85, 0.1, 10), mat('#2b5a7a', { emissivo: '#173a55', intensidade: 0.3 }), 0, 0.85, 0));
    g.add(caixa(0.15, 2.2, 0.15, mat('#6b4a2f'), -0.95, 1.6, 0));
    g.add(caixa(0.15, 2.2, 0.15, mat('#6b4a2f'), 0.95, 1.6, 0));
    const tel = malha(new THREE.ConeGeometry(1.5, 0.9, 4), mat('#7a3b2a'), 0, 3.1, 0);
    tel.rotation.y = Math.PI / 4;
    g.add(tel);
    cena.add(g);
    mundo.circulos.push({ x: 6, z: 20, r: 1.4 });
  }

  // Barris, cercas e postes com lanternas
  for (const [x, z] of [[-7.5, 10.5], [-7.8, 11.8], [9, 12.5], [-9.5, 22], [9.5, 23]]) {
    cena.add(malha(new THREE.CylinderGeometry(0.42, 0.42, 0.95, 8), mat('#7a5232'), x, 0.48, z));
    mundo.circulos.push({ x, z, r: 0.5 });
  }
  for (const [x0, z0, x1, z1] of [[-19, 2, -19, 30], [19, 2, 19, 30], [-19, 2, -7, 2], [7, 2, 19, 2]]) {
    const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 2.2);
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n;
      cena.add(caixa(0.18, 1.0, 0.18, mat('#7a5a3a'), x, 0.5, z));
      if (i < n) {
        const tabua = caixa(Math.hypot(x1 - x0, z1 - z0) / n, 0.12, 0.08, mat('#8a6a44'), x + (x1 - x0) / n / 2, 0.75, z + (z1 - z0) / n / 2);
        tabua.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
        cena.add(tabua);
      }
    }
  }
  for (const [x, z] of [[-4.5, 4], [4.5, 0], [-6, -6], [3.5, 13]]) {
    cena.add(caixa(0.18, 2.4, 0.18, mat('#4a3a2a'), x, 1.2, z));
    cena.add(caixa(0.4, 0.45, 0.4, mat('#ffe0a0', { emissivo: '#ffb347', intensidade: 1.4 }), x, 2.5, z));
    mundo.circulos.push({ x, z, r: 0.3 });
  }
  // Bandeira vermelha da vila (o símbolo do dragão)
  {
    cena.add(caixa(0.16, 5, 0.16, mat('#4a3a2a'), -5, 2.5, 17));
    const b = caixa(1.6, 1.0, 0.06, mat('#b3262e', { emissivo: '#4a0a0e', intensidade: 0.3 }), -4.15, 4.3, 17);
    cena.add(b);
    mundo.bandeira = b;
    mundo.circulos.push({ x: -5, z: 17, r: 0.3 });
  }

  // Mestre
  {
    const m = mestreModelo();
    m.grupo.position.set(PONTOS.mestre.x, 0, PONTOS.mestre.z);
    m.grupo.rotation.y = Math.atan2(PONTOS.inicio.x - PONTOS.mestre.x, PONTOS.inicio.z - PONTOS.mestre.z);
    cena.add(m.grupo);
    const placa = placaSprite('!');
    placa.position.set(0, 2.55, 0);
    m.grupo.add(placa);
    mundo.mestre = { grupo: m.grupo, p: m.p, pos: m.grupo.position, placa };
    mundo.circulos.push({ x: PONTOS.mestre.x, z: PONTOS.mestre.z, r: 0.5 });
  }

  // ---------- Cristais corrompidos pelo Anti-Herói ----------
  const matCorrupto = mat('#7b2cbf', { emissivo: '#7b2cff', intensidade: 0.9, rugosidade: 0.4 });
  mundo.matCorrupto = matCorrupto;
  const COR_CORRUPTA = matCorrupto.color.clone();
  const COR_CORRUPTA_EM = matCorrupto.emissive.clone();
  const COR_PURA = new THREE.Color('#ffd166');
  const COR_PURA_EM = new THREE.Color('#ff9f1c');
  const geoCristal = new THREE.OctahedronGeometry(0.6, 0);
  function cristais(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    [[0, 0, 1.6], [0.6, 0.3, 1.0], [-0.5, -0.4, 1.2]].forEach(([dx, dz, a]) => {
      const c = malha(geoCristal, matCorrupto, dx, a * 0.55, dz);
      c.scale.set(0.7, a * 1.3, 0.7);
      c.rotation.z = dx * 0.4;
      g.add(c);
    });
    cena.add(g);
    mundo.circulos.push({ x, z, r: 1.0 });
  }
  for (const [x, z] of [[-6, -23], [7.5, -28], [5.5, -48], [-8, -54], [-5, -73], [6, -84]]) cristais(x, z);

  // ---------- Templo de madeira ----------
  // Muros de troncos em pé com ponta (paliçada), piso de tábuas e colunas de tronco.
  const pedraEsc = mat('#857f74');           // usada fora do templo (pedestais)
  const madeira = mat('#8a5a32');
  const madeiraEsc = mat('#5e3b22');
  const madeiraClara = mat('#b07a45');
  const folhaTemplo = mat('#5f8f3a');
  const templo = new THREE.Group();
  cena.add(templo);

  // Várias cópias da mesma peça num desenho só (fica leve no celular).
  // Cada item: [x, y, z, escalaX, escalaY, escalaZ, giroY, cor]
  function copias(geo, lista) {
    const m = new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 0.9 });
    const im = new THREE.InstancedMesh(geo, m, lista.length);
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    lista.forEach(([x, y, z, sx, sy, sz, ry, cor], i) => {
      o.position.set(x, y, z);
      o.scale.set(sx, sy, sz);
      o.rotation.set(0, ry, 0);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, c.set(cor));
    });
    im.castShadow = true;
    im.receiveShadow = true;
    templo.add(im);
    return im;
  }

  {
    // piso de tábuas, de norte a sul, com emendas desencontradas
    templo.add(caixa(36, 0.2, 34, mat('#a87a4a'), 0, -0.06, -107));
    const emendas = [];
    for (let i = 0; i < 18; i++) {
      const x = -17 + i * 2;
      if (i % 2) templo.add(caixa(1.94, 0.02, 34, mat('#9a6c3f'), x, 0.05, -107));
      for (let z = -121 + (i % 3) * 2.2; z < -91; z += 6.6) emendas.push([x, 0.07, z, 1.9, 0.02, 0.1, 0, '#6e4a2a']);
    }
    copias(new THREE.BoxGeometry(1, 1, 1), emendas);

    // paliçada: duas fileiras de troncos com ponta nos muros grossos, uma nos da frente
    const troncos = [], pontas = [];
    const tons = ['#8a5a32', '#7a4e2b', '#966339', '#6f4628'];
    let n = 0;
    // (os troncos da frente são mais baixos, para não taparem a câmera lá dentro)
    const fileira = (x0, z0, x1, z1, base = 2.9) => {
      const comp = Math.hypot(x1 - x0, z1 - z0);
      const qtd = Math.round(comp / 1.1);
      for (let i = 0; i <= qtd; i++) {
        const k = i / qtd;
        const x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k;
        const alt = base + Math.sin(n * 2.3) * 0.25;
        const cor = tons[(n * 7) % tons.length];
        troncos.push([x, alt / 2, z, 0.62, alt, 0.62, n, cor]);
        pontas.push([x, alt + 0.4, z, 0.62, 0.8, 0.62, n, cor]);
        n++;
      }
    };
    for (const d of [-0.55, 0.55]) {
      fileira(-18.2, -123.5 + d, 18.2, -123.5 + d);      // fundo
      fileira(-17.5 + d, -122.4, -17.5 + d, -90.8);      // esquerda
      fileira(17.5 + d, -122.4, 17.5 + d, -90.8);        // direita
    }
    fileira(-18.1, -90, -3.1, -90, 2.3);                     // frente, dos dois lados da porta
    fileira(3.1, -90, 18.1, -90, 2.3);
    copias(new THREE.CylinderGeometry(1, 1, 1, 7), troncos);
    copias(new THREE.ConeGeometry(1, 1, 7), pontas);
    // vigas que amarram os troncos por dentro
    templo.add(caixa(33, 0.35, 0.3, madeiraEsc, 0, 2.3, -122.2));
    templo.add(caixa(0.3, 0.35, 31.5, madeiraEsc, -16.2, 2.3, -106.6));
    templo.add(caixa(0.3, 0.35, 31.5, madeiraEsc, 16.2, 2.3, -106.6));
    // degraus de tábua na frente
    templo.add(caixa(11, 0.12, 1.2, madeiraEsc, 0, 0.06, -88.4));
    templo.add(caixa(9, 0.12, 1.0, madeira, 0, 0.12, -89.0));

    // colunas de tronco, com folhas em cima
    const geoColuna = new THREE.CylinderGeometry(0.75, 0.95, 5, 7);
    const geoRaiz = new THREE.CylinderGeometry(1.15, 1.25, 0.45, 7);
    const geoCopa = new THREE.DodecahedronGeometry(1, 0);
    for (const x of [-14.5, 14.5]) {
      for (const z of [-96, -104, -112, -119]) {
        templo.add(malha(geoColuna, madeira, x, 2.5, z));
        templo.add(malha(geoRaiz, madeiraEsc, x, 0.22, z));
        templo.add(caixa(2, 0.45, 2, madeiraEsc, x, 5.1, z));
        const copa = malha(geoCopa, folhaTemplo, x, 5.7, z);
        copa.scale.set(1.2, 0.6, 1.2);
        templo.add(copa);
        mundo.circulos.push({ x, z, r: 1.0 });
      }
    }
    // altar de madeira no fundo
    templo.add(caixa(9, 0.5, 4.5, madeiraEsc, 0, 0.25, -120));
    templo.add(caixa(3, 1.4, 1.4, madeiraClara, 0, 1.2, -120.8));
    templo.add(caixa(3.3, 0.2, 1.6, madeiraEsc, 0, 1.95, -120.8));
    // rachaduras roxas da corrupção no chão
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + rng() * 0.3;
      const comp = r(3, 9);
      const rach = caixa(comp, 0.04, 0.18, matCorrupto, PONTOS.chefe.x + Math.cos(a) * (comp / 2 + 1.5), 0.08, PONTOS.chefe.z + Math.sin(a) * (comp / 2 + 1.5));
      rach.rotation.y = -a;
      rach.castShadow = false;
      templo.add(rach);
    }
    // tochas nas paredes de dentro
    for (const x of [-16.1, 16.1]) {
      for (const z of [-100, -108, -116]) {
        templo.add(caixa(0.3, 0.6, 0.3, mat('#4a3a2a'), x, 2.3, z));
        templo.add(caixa(0.35, 0.3, 0.35, mat('#ffcf7a', { emissivo: '#ff7b1f', intensidade: 2 }), x, 2.7, z));
        mundo.tochas.push(new THREE.Vector3(x, 2.9, z));
      }
    }
    // braseiros na entrada: poste de madeira e bacia de ferro
    for (const x of [-6, 6]) {
      templo.add(caixa(0.45, 1.3, 0.45, madeiraEsc, x, 0.65, -87.4));
      templo.add(malha(new THREE.CylinderGeometry(0.75, 0.4, 0.55, 8), mat('#3b3a3f'), x, 1.5, -87.4));
      templo.add(malha(new THREE.CylinderGeometry(0.6, 0.6, 0.1, 8), mat('#ffb347', { emissivo: '#ff5a1f', intensidade: 2 }), x, 1.72, -87.4));
      mundo.tochas.push(new THREE.Vector3(x, 1.85, -87.4));
      mundo.circulos.push({ x, z: -87.4, r: 0.7 });
    }
  }

  // Fachada alta de madeira: fica transparente quando o herói entra, para a câmera ver lá dentro.
  const matFachada = mat('#8f5e34', { unico: true });
  const matFachada2 = mat('#5e3b22', { unico: true });
  matFachada.transparent = true;
  matFachada2.transparent = true;
  {
    const f = new THREE.Group();
    const geoPilar = new THREE.CylinderGeometry(0.85, 0.95, 8.4, 8);
    f.add(malha(geoPilar, matFachada, -3.6, 4.2, -89.6));
    f.add(malha(geoPilar, matFachada, 3.6, 4.2, -89.6));
    f.add(caixa(10, 1.3, 1.6, matFachada2, 0, 9.1, -89.6));
    // telhado de duas águas
    const frontao = malha(new THREE.ConeGeometry(5.6, 2.6, 4), matFachada2, 0, 11.1, -89.6);
    frontao.rotation.y = Math.PI / 4;
    frontao.scale.set(1, 1, 0.3);
    f.add(frontao);
    // vigas cruzadas no alto do telhado, como nos templos de madeira antigos
    for (const lado of [-1, 1]) {
      const viga = caixa(0.32, 2.4, 0.32, matFachada, 0.5 * lado, 12.6, -89.3);
      viga.rotation.z = -0.55 * lado;
      f.add(viga);
    }
    // painel de tábuas entre a porta e a viga
    f.add(caixa(5.6, 3.95, 1.2, matFachada, 0, 6.37, -89.6));
    for (const x of [-1.9, 0, 1.9]) f.add(caixa(0.18, 3.9, 0.1, matFachada2, x, 6.37, -88.98));
    // cabeça de dragão entalhada em cima da porta
    f.add(caixa(1.6, 1.1, 1.4, matFachada2, 0, 7.6, -88.7));
    for (const lado of [-1, 1]) {
      const chifre = malha(new THREE.ConeGeometry(0.22, 1.1, 5), matFachada, 0.55 * lado, 8.5, -88.9);
      chifre.rotation.z = -0.5 * lado;
      f.add(chifre);
    }
    f.add(caixa(0.3, 0.18, 0.08, mat('#ffcf7a', { emissivo: '#ff7b1f', intensidade: 2 }), -0.4, 7.8, -87.98));
    f.add(caixa(0.3, 0.18, 0.08, mat('#ffcf7a', { emissivo: '#ff7b1f', intensidade: 2 }), 0.4, 7.8, -87.98));
    templo.add(f);
    mundo.fachada = { grupo: f, mats: [matFachada, matFachada2], opac: 1 };
  }

  // Porta do templo (desce para dentro do chão quando abre)
  {
    const porta = new THREE.Group();
    porta.position.set(0, 0, -90);
    porta.add(caixa(5.0, 4.4, 0.5, mat('#5b3b22'), 0, 2.2, 0));
    for (const y of [1.0, 2.2, 3.4]) porta.add(caixa(5.1, 0.22, 0.6, mat('#3b3a3f'), 0, y, 0));
    const emblema = caixa(1.1, 1.1, 0.12, mat('#ffc94a', { emissivo: '#ff9f1c', intensidade: 0.6 }), 0, 2.6, 0.3);
    emblema.rotation.z = Math.PI / 4;
    porta.add(emblema);
    templo.add(porta);
    mundo.porta = { grupo: porta, y: 0 };
  }

  // ---------- Montanhas ao longe ----------
  {
    const geoM = new THREE.ConeGeometry(1, 1, 6);
    const mM = mat('#8d9cb0');
    const mNeve = mat('#f2efe9');
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + rng() * 0.2;
      const d = r(185, 225);
      const raio = r(28, 50), alt = r(40, 75);
      const x = Math.sin(a) * d, z = -45 + Math.cos(a) * d;
      const m = malha(geoM, mM, x, alt / 2 - 2, z);
      m.scale.set(raio, alt, raio);
      m.castShadow = false;
      cena.add(m);
      const n = malha(geoM, mNeve, x, alt - 2 - alt * 0.13, z);
      n.scale.set(raio * 0.27, alt * 0.27, raio * 0.27);
      n.castShadow = false;
      cena.add(n);
    }
  }

  // ---------- Clareiras que não podem ter árvores ----------
  const clareiras = [
    { ...PONTOS.grupo1, r: 9 }, { ...PONTOS.grupo2, r: 9 }, { ...PONTOS.gaiola, r: 7.5 },
    ...PONTOS.coracoes.map((e) => ({ x: e.x, z: e.z, r: e.guardado ? 8 : 5.5 })),
    ...PONTOS.arvores.map((e) => ({ x: e.x, z: e.z, r: 7 })),
  ];
  function livre(x, z) {
    if (distEstrada(x, z) < 5.5) return false;
    if (Math.hypot(x, z - 17) < 23) return false;
    if (x > -27 && x < 27 && z > -136 && z < -80) return false;
    for (const c of clareiras) if (Math.hypot(x - c.x, z - c.z) < c.r) return false;
    // trilha até a gaiola
    if (z > -73.5 && z < -66.5 && x > 0 && x < 17) return false;
    return true;
  }

  // ---------- Árvores (pinheiros e árvores redondas) ----------
  {
    const pinheiros = [], redondas = [];
    const grade = new Map();
    const chave = (x, z) => `${Math.floor(x / 4)},${Math.floor(z / 4)}`;
    const perto = (x, z, dmin) => {
      const gx = Math.floor(x / 4), gz = Math.floor(z / 4);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const lista = grade.get(`${gx + i},${gz + j}`);
        if (lista) for (const [a, b] of lista) if ((a - x) ** 2 + (b - z) ** 2 < dmin * dmin) return true;
      }
      return false;
    };
    for (let i = 0; i < 9000 && pinheiros.length + redondas.length < 720; i++) {
      const x = r(-108, 108), z = r(-178, 68);
      if (!livre(x, z)) continue;
      const dentroDoMapa = x > LIM.x0 && x < LIM.x1 && z > LIM.z0 && z < LIM.z1;
      const dmin = dentroDoMapa ? 3.4 : 2.6;
      if (perto(x, z, dmin)) continue;
      const k = chave(x, z);
      if (!grade.has(k)) grade.set(k, []);
      grade.get(k).push([x, z]);
      const s = r(0.8, 1.45);
      const item = { x, z, y: altura(x, z), s, rot: r(0, 6.28), outono: rng() < 0.16 };
      (rng() < 0.58 ? pinheiros : redondas).push(item);
      if (dentroDoMapa) mundo.circulos.push({ x, z, r: 0.5 * s + 0.1 });
    }

    const dummy = new THREE.Object3D();
    const corBase = new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 0.9 });
    const c = new THREE.Color();
    function instanciar(lista, geo, material, ajuste, cor) {
      const im = new THREE.InstancedMesh(geo, material, lista.length);
      lista.forEach((t, i) => {
        ajuste(dummy, t);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        if (cor) im.setColorAt(i, cor(t));
      });
      im.castShadow = true;
      im.receiveShadow = true;
      cena.add(im);
      return im;
    }
    const geoTronco = new THREE.CylinderGeometry(0.22, 0.32, 1.6, 6);
    const troncos = [...pinheiros, ...redondas];
    instanciar(troncos, geoTronco, mat('#6b4a2f'), (d, t) => {
      d.position.set(t.x, t.y + 0.8 * t.s, t.z); d.scale.setScalar(t.s); d.rotation.set(0, t.rot, 0);
    });
    const verdesPinho = ['#3f7a3a', '#467f3c', '#386d35', '#4c8840'].map((h) => new THREE.Color(h));
    instanciar(pinheiros, new THREE.ConeGeometry(1.6, 2.7, 7), corBase, (d, t) => {
      d.position.set(t.x, t.y + 2.4 * t.s, t.z); d.scale.setScalar(t.s); d.rotation.set(0, t.rot, 0);
    }, (t) => c.copy(verdesPinho[Math.floor((t.x * 7 + t.z * 3) & 3)]));
    instanciar(pinheiros, new THREE.ConeGeometry(1.15, 2.1, 7), corBase, (d, t) => {
      d.position.set(t.x, t.y + 3.75 * t.s, t.z); d.scale.setScalar(t.s); d.rotation.set(0, t.rot + 0.4, 0);
    }, (t) => c.copy(verdesPinho[Math.floor((t.x * 3 + t.z * 7) & 3)]).multiplyScalar(1.1));
    const verdesRedonda = ['#6aa84f', '#5e9a46', '#77b45a'].map((h) => new THREE.Color(h));
    const outono = ['#e08a2e', '#d9622b', '#e8b33a'].map((h) => new THREE.Color(h));
    instanciar(redondas, new THREE.IcosahedronGeometry(1.5, 0), corBase, (d, t) => {
      d.position.set(t.x, t.y + 2.7 * t.s, t.z); d.scale.set(t.s, t.s * 1.1, t.s); d.rotation.set(t.rot, t.rot, 0);
    }, (t) => {
      const lista = t.outono ? outono : verdesRedonda;
      return c.copy(lista[Math.floor(Math.abs(t.x * 5 + t.z) % lista.length)]);
    });
  }

  // ---------- Pedras, tufos de grama e flores ----------
  {
    const dummy = new THREE.Object3D();
    const pedras = [];
    for (let i = 0; i < 400 && pedras.length < 70; i++) {
      const x = r(-60, 60), z = r(-126, 36);
      if (distEstrada(x, z) < 3.5 || (x > -22 && x < 22 && z > -130 && z < -84) || Math.hypot(x, z - 17) < 9) continue;
      pedras.push({ x, z, sx: r(0.4, 1.6), sy: r(0.3, 1.0), sz: r(0.4, 1.6), rot: r(0, 6) });
    }
    const im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 0.95 }), pedras.length);
    const cp = ['#9a958c', '#8a857c', '#a8a297'].map((h) => new THREE.Color(h));
    pedras.forEach((p, i) => {
      dummy.position.set(p.x, p.sy * 0.4, p.z);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.rotation.set(0, p.rot, 0);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      im.setColorAt(i, cp[i % 3]);
      if (Math.max(p.sx, p.sz) > 1.05) mundo.circulos.push({ x: p.x, z: p.z, r: Math.max(p.sx, p.sz) * 0.85 });
    });
    im.castShadow = true;
    im.receiveShadow = true;
    cena.add(im);

    const tufos = new THREE.InstancedMesh(new THREE.ConeGeometry(0.1, 0.5, 3), new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true }), 1600);
    const flores = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.1, 0), new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, emissive: '#222222' }), 320);
    const cg = ['#5f9a3c', '#77b04a', '#9bbf55', '#4f8a36'].map((h) => new THREE.Color(h));
    const cf = ['#ffffff', '#ffd24a', '#ff8fb8', '#9fc4ff', '#ff6b5a'].map((h) => new THREE.Color(h));
    let nt = 0, nf = 0;
    for (let i = 0; i < 6000 && (nt < 1600 || nf < 320); i++) {
      const x = r(-64, 64), z = r(-130, 40);
      if (distEstrada(x, z) < 3.2 || (x > -19 && x < 19 && z > -125 && z < -89)) continue;
      if (nt < 1600) {
        dummy.position.set(x, 0.2, z);
        const s = r(0.7, 1.5);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(r(-0.2, 0.2), r(0, 6), r(-0.2, 0.2));
        dummy.updateMatrix();
        tufos.setMatrixAt(nt, dummy.matrix);
        tufos.setColorAt(nt, cg[nt % 4]);
        nt++;
      }
      if (nf < 320 && rng() < 0.2) {
        dummy.position.set(x + 0.3, 0.32, z);
        dummy.scale.setScalar(r(0.9, 1.4));
        dummy.updateMatrix();
        flores.setMatrixAt(nf, dummy.matrix);
        flores.setColorAt(nf, cf[nf % 5]);
        nf++;
      }
    }
    tufos.count = nt;
    flores.count = nf;
    cena.add(tufos, flores);
  }

  // ---------- Corações de Dragão (raros: só 3 no mundo) ----------
  const matRocha = mat('#8d867a');
  PONTOS.coracoes.forEach((e, i) => {
    const g = coracaoGrandeModelo();
    const base = e.alto ? 3.6 : 1.3;
    g.position.set(e.x, base, e.z);
    cena.add(g);
    // brilho baixo e fraco: dá para ver de perto, mas não do outro lado do mapa
    const feixe = feixeModelo('#ff4a6a', 0.3, 6, 0.14);
    feixe.position.set(e.x, e.alto ? 2.9 : 0, e.z);
    cena.add(feixe);
    if (e.alto) {
      // rocha alta: o coração fica lá em cima e só dá para pegar voando
      cena.add(malha(new THREE.CylinderGeometry(1.15, 1.7, 2.9, 7), matRocha, e.x, 1.45, e.z));
      cena.add(caixa(1.4, 0.5, 1.2, matRocha, e.x + 1.6, 0.25, e.z + 0.8));
      cena.add(caixa(1.0, 0.4, 1.0, matRocha, e.x - 1.5, 0.2, e.z - 1.0));
      mundo.circulos.push({ x: e.x, z: e.z, r: 1.6, alt: 2.7 });
    } else {
      cena.add(caixa(1.1, 0.35, 1.1, pedraEsc, e.x, 0.17, e.z));
    }
    mundo.coracoes.push({
      i, grupo: g, feixe, base, pos: new THREE.Vector3(e.x, 0, e.z),
      alto: !!e.alto, guardado: !!e.guardado, pega: false,
    });
  });

  // ---------- Gaiola das sombras com a Kira presa ----------
  {
    const g = new THREE.Group();
    g.position.set(PONTOS.gaiola.x, 0, PONTOS.gaiola.z);
    const matBarra = mat('#3a1650', { emissivo: '#6a1fb0', intensidade: 0.8, unico: true });
    const barras = [];
    const geoBarra = new THREE.CylinderGeometry(0.07, 0.07, 2.9, 5);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      const b = malha(geoBarra, matBarra, Math.cos(a) * 1.25, 1.45, Math.sin(a) * 1.25);
      g.add(b);
      barras.push(b);
    }
    const geoAro = new THREE.TorusGeometry(1.25, 0.1, 5, 14);
    for (const y of [0.1, 2.9]) {
      const a = malha(geoAro, matBarra, 0, y, 0);
      a.rotation.x = Math.PI / 2;
      g.add(a);
      barras.push(a);
    }
    const topo = malha(new THREE.ConeGeometry(1.45, 0.9, 11), matBarra, 0, 3.35, 0);
    g.add(topo);
    barras.push(topo);
    const placa = placaSprite('!', '#ff9a3c');
    placa.position.set(0, 4.4, 0);
    g.add(placa);
    cena.add(g);
    mundo.gaiola = { grupo: g, barras, matBarra, placa, pos: g.position, vida: 3, quebrada: false, piscar: 0 };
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

  // Empurra uma posição para fora de paredes, árvores e casas. "ant" = posição do quadro anterior.
  mundo.resolver = (p, raio, ant) => {
    p.x = clamp(p.x, LIM.x0, LIM.x1);
    p.z = clamp(p.z, LIM.z0, LIM.z1);
    for (const c of mundo.circulos) {
      if (c.alt !== undefined && p.y >= c.alt) continue; // voando por cima
      const dx = p.x - c.x, dz = p.z - c.z;
      const m = c.r + raio;
      const d2 = dx * dx + dz * dz;
      if (d2 < m * m) {
        const d = Math.sqrt(d2) || 0.001;
        p.x = c.x + (dx / d) * m;
        p.z = c.z + (dz / d) * m;
      }
    }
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
      // encostando no templo por fora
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
  mundo.atualizar = (dt, tempo, heroiPos) => {
    // porta
    const alvoY = mundo.portaAberta ? -5.7 : 0;
    const p = mundo.porta;
    if (Math.abs(p.y - alvoY) > 0.01) {
      p.y += clamp(alvoY - p.y, -3.2 * dt, 3.2 * dt);
      p.grupo.position.y = p.y;
      if (Math.random() < 0.5) efeitos.poeira({ x: rnd(-2.4, 2.4), z: -89.4 }, 1, 1);
    }
    // fachada some quando o herói está lá dentro
    const f = mundo.fachada;
    const alvoOp = heroiPos && mundo.dentro(heroiPos) ? 0.15 : 1;
    f.opac += (alvoOp - f.opac) * Math.min(1, dt * 4);
    for (const m of f.mats) {
      m.opacity = f.opac;
      m.depthWrite = f.opac > 0.95;
    }
    // Corações de Dragão girando
    for (const e of mundo.coracoes) {
      if (e.pega) continue;
      e.grupo.rotation.y += dt * 1.8;
      e.grupo.position.y = e.base + Math.sin(tempo * 2.5 + e.i) * 0.2;
      e.feixe.userData.material.opacity = 0.12 + Math.sin(tempo * 3 + e.i) * 0.05;
    }
    // placas "!"
    mundo.mestre.placa.position.y = 2.55 + Math.sin(tempo * 3) * 0.1;
    const g = mundo.gaiola;
    if (!g.quebrada) {
      g.placa.position.y = 4.4 + Math.sin(tempo * 3) * 0.12;
      g.piscar = Math.max(0, g.piscar - dt);
      g.matBarra.emissiveIntensity = 0.8 + Math.sin(tempo * 4) * 0.25 + g.piscar * 8;
    }
    // feixe do objetivo pulsando
    const fo = mundo.feixeObjetivo;
    if (fo.visible) {
      const perto = heroiPos ? clamp((Math.hypot(heroiPos.x - fo.position.x, heroiPos.z - fo.position.z) - 3) / 10, 0.1, 1) : 1;
      fo.userData.material.opacity = (0.16 + Math.sin(tempo * 3) * 0.06) * perto;
    }
    // bandeira balançando
    mundo.bandeira.rotation.y = Math.sin(tempo * 2) * 0.15;
    // cristais corrompidos pulsando (ficam dourados quando o chefão é vencido)
    matCorrupto.emissiveIntensity = 0.75 + Math.sin(tempo * 2) * 0.25;
    if (mundo.purificado) {
      const k = Math.min(1, dt * 1.2);
      matCorrupto.color.lerp(COR_PURA, k);
      matCorrupto.emissive.lerp(COR_PURA_EM, k);
    }
    // fogo das tochas e braseiros (só os que estão perto do herói)
    acTocha += dt * 14;
    while (acTocha >= 1) {
      acTocha -= 1;
      for (const t of mundo.tochas) {
        if (!heroiPos || Math.abs(t.z - heroiPos.z) < 45) efeitos.chama(t, t.y < 2 ? 1.3 : 0.8);
      }
    }
  };

  // Volta o mundo ao começo (para "jogar de novo").
  mundo.purificado = false;
  mundo.purificar = () => { mundo.purificado = true; };

  mundo.reiniciar = (prog) => {
    mundo.purificado = false;
    matCorrupto.color.copy(COR_CORRUPTA);
    matCorrupto.emissive.copy(COR_CORRUPTA_EM);
    const g = mundo.gaiola;
    g.quebrada = !!prog.kira;
    g.vida = 3;
    g.placa.visible = !g.quebrada;
    for (const b of g.barras) b.visible = !g.quebrada;
    for (const e of mundo.coracoes) {
      e.pega = !!prog.coracoes[e.i];
      e.grupo.visible = !e.pega;
      e.feixe.visible = !e.pega;
    }
    mundo.portaAberta = prog.etapa >= 2;
    mundo.porta.y = mundo.portaAberta ? -5.7 : 0;
    mundo.porta.grupo.position.y = mundo.porta.y;
    mundo.mestre.placa.visible = prog.etapa === 0;
  };

  mundo.pegarCoracao = (e) => {
    e.pega = true;
    e.grupo.visible = false;
    e.feixe.visible = false;
    efeitos.faiscas({ x: e.pos.x, y: e.base, z: e.pos.z }, 30, cores.branco, cores.rosa, 6, 0.3);
  };

  mundo.quebrarGaiola = () => {
    const g = mundo.gaiola;
    g.quebrada = true;
    g.placa.visible = false;
    for (const b of g.barras) {
      b.visible = false;
    }
    const centro = { x: g.pos.x, y: 1.5, z: g.pos.z };
    efeitos.brilho(centro, 40, cores.roxo, cores.roxoEsc, 6, 0.4);
    efeitos.fumaca(centro, 16);
  };

  return mundo;
}
