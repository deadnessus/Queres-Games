// Modelos 3D low poly montados com formas simples (caixas, cones, cristais).
// Para mudar a cara de um personagem, mexa nas cores e tamanhos daqui.

import * as THREE from '../vendor/three.module.min.js';

const materiais = new Map();

// Material com cor chapada. "unico" cria um material só dele (para piscar ao levar dano).
export function mat(cor, o = {}) {
  const chave = [cor, o.emissivo, o.intensidade, o.rugosidade].join('|');
  if (!o.unico && materiais.has(chave)) return materiais.get(chave);
  const m = new THREE.MeshStandardMaterial({
    color: cor,
    flatShading: true,
    roughness: o.rugosidade ?? 0.85,
    metalness: 0,
  });
  if (o.emissivo) {
    m.emissive = new THREE.Color(o.emissivo);
    m.emissiveIntensity = o.intensidade ?? 1;
  }
  if (!o.unico) materiais.set(chave, m);
  return m;
}

const geoCaixa = new THREE.BoxGeometry(1, 1, 1);

export function caixa(w, h, d, m, x = 0, y = 0, z = 0) {
  const me = new THREE.Mesh(geoCaixa, m);
  me.scale.set(w, h, d);
  me.position.set(x, y, z);
  me.castShadow = true;
  me.receiveShadow = true;
  return me;
}

export function malha(geo, m, x = 0, y = 0, z = 0) {
  const me = new THREE.Mesh(geo, m);
  me.position.set(x, y, z);
  me.castShadow = true;
  me.receiveShadow = true;
  return me;
}

// ---------- Corpo humano base (herói, aliada, mestre) ----------
// Frente do modelo = +z. Peças com "pivô" giram no ombro e no quadril.
export function humanoide(c) {
  const grupo = new THREE.Group();
  const p = {};
  const corpo = new THREE.Group();
  corpo.position.y = 0.9;
  grupo.add(corpo);
  p.corpo = corpo;

  for (const lado of [-1, 1]) {
    const piv = new THREE.Group();
    piv.position.set(0.14 * lado, 0.9, 0);
    grupo.add(piv);
    piv.add(caixa(0.22, 0.62, 0.24, mat(c.calca), 0, -0.31, 0));
    piv.add(caixa(0.25, 0.3, 0.32, mat(c.bota), 0, -0.75, 0.03));
    p[lado < 0 ? 'pernaE' : 'pernaD'] = piv;
  }

  corpo.add(caixa(0.56, 0.6, 0.32, mat(c.roupa), 0, 0.3, 0));
  corpo.add(caixa(0.6, 0.1, 0.36, mat(c.cinto || '#4a3020'), 0, 0.04, 0));

  for (const lado of [-1, 1]) {
    const piv = new THREE.Group();
    piv.position.set(0.38 * lado, 0.55, 0);
    corpo.add(piv);
    piv.add(caixa(0.17, 0.42, 0.19, mat(c.roupa2 || c.roupa), 0, -0.19, 0));
    piv.add(caixa(0.15, 0.2, 0.17, mat(c.pele), 0, -0.5, 0));
    p[lado < 0 ? 'bracoE' : 'bracoD'] = piv;
  }

  const cab = new THREE.Group();
  cab.position.y = 0.62;
  corpo.add(cab);
  p.cabeca = cab;
  cab.add(caixa(0.4, 0.4, 0.38, mat(c.pele), 0, 0.2, 0));
  cab.add(caixa(0.44, 0.14, 0.42, mat(c.cabelo), 0, 0.43, -0.01));
  cab.add(caixa(0.44, 0.3, 0.12, mat(c.cabelo), 0, 0.3, -0.17));
  const matOlho = c.matOlho || mat('#1a1a1a');
  for (const lado of [-1, 1]) cab.add(caixa(0.07, 0.07, 0.02, matOlho, 0.09 * lado, 0.22, 0.195));

  return { grupo, p, matOlho };
}

// ---------- Herói com sangue de dragão ----------
export function heroiModelo() {
  const matOlho = mat('#ffd27a', { emissivo: '#ff9a1a', intensidade: 1.6, unico: true });
  const h = humanoide({
    pele: '#e3a979', roupa: '#b3262e', roupa2: '#951e27', calca: '#2e3348',
    bota: '#4b2e1d', cabelo: '#2a180e', cinto: '#5a3a1e', matOlho,
  });
  const { p } = h;
  const escama = mat('#2f8f83', { emissivo: '#1f6f66', intensidade: 0.5 });

  const geoChifre = new THREE.ConeGeometry(0.055, 0.24, 5);
  for (const lado of [-1, 1]) {
    const c = malha(geoChifre, mat('#efe3c6'), 0.14 * lado, 0.52, 0.02);
    c.rotation.z = -0.5 * lado;
    p.cabeca.add(c);
  }
  p.cabeca.add(caixa(0.05, 0.08, 0.02, escama, 0.15, 0.13, 0.195));
  p.bracoE.add(caixa(0.2, 0.16, 0.22, escama, 0, -0.3, 0));

  const capa = new THREE.Group();
  capa.position.set(0, 0.56, -0.17);
  p.corpo.add(capa);
  capa.add(caixa(0.54, 0.8, 0.05, mat('#7a1620'), 0, -0.4, 0));
  p.capa = capa;

  // Asas (de Dragão ou de Fogo): escondidas até o herói ganhar as primeiras.
  const asas = new THREE.Group();
  asas.position.set(0, 0.5, -0.2);
  asas.visible = false;
  p.corpo.add(asas);
  const geoAsa = new THREE.ConeGeometry(0.55, 1.6, 3);
  const matAsa = mat('#c43b2f', { emissivo: '#7a1a10', intensidade: 0.4, unico: true });
  p.asaE = new THREE.Group();
  p.asaD = new THREE.Group();
  for (const [piv, lado] of [[p.asaE, -1], [p.asaD, 1]]) {
    asas.add(piv);
    const a = malha(geoAsa, matAsa, 0.75 * lado, 0.15, 0);
    a.rotation.z = (Math.PI / 2) * -lado;
    a.scale.set(1, 1, 0.12);
    piv.add(a);
    piv.add(caixa(1.3, 0.07, 0.07, escama, 0.65 * lado, 0.45, 0));
  }
  p.asas = asas;
  p.matAsa = matAsa;

  // Espada (escondida até o Ferreiro forjar a primeira). As cores mudam com a espada equipada.
  const espada = new THREE.Group();
  espada.position.set(0, -0.52, 0.04);
  espada.rotation.x = -1.3;
  espada.visible = false;
  p.bracoD.add(espada);
  const matLamina = mat('#cfd6de', { emissivo: '#000000', intensidade: 0, rugosidade: 0.35, unico: true });
  const matGuarda = mat('#8a8f96', { unico: true });
  espada.add(caixa(0.07, 0.26, 0.07, mat('#4a3020'), 0, -0.06, 0));
  espada.add(caixa(0.34, 0.06, 0.1, matGuarda, 0, -0.21, 0));
  espada.add(caixa(0.11, 1.05, 0.04, matLamina, 0, -0.76, 0));
  const ponta = malha(new THREE.ConeGeometry(0.075, 0.22, 4), matLamina, 0, -1.38, 0);
  ponta.rotation.x = Math.PI;
  ponta.rotation.y = Math.PI / 4;
  ponta.scale.z = 0.4;
  espada.add(ponta);
  const pontaGuia = new THREE.Object3D();
  pontaGuia.position.set(0, -1.2, 0);
  espada.add(pontaGuia);
  p.espada = espada;
  p.matLamina = matLamina;
  p.matGuarda = matGuarda;
  p.pontaEspada = pontaGuia;
  return h;
}

// ---------- Kira, aliada da linhagem da fênix ----------
export function kiraModelo() {
  const matOlho = mat('#fff1b0', { emissivo: '#ffb21f', intensidade: 1.4 });
  const h = humanoide({
    pele: '#c98b5e', roupa: '#f08a24', roupa2: '#d9631a', calca: '#5a2a1a',
    bota: '#3a2216', cabelo: '#ff5a1f', cinto: '#ffd166', matOlho,
  });
  const { p } = h;
  const chama = mat('#ffb347', { emissivo: '#ff6a00', intensidade: 1.6 });
  const geoChama = new THREE.ConeGeometry(0.1, 0.42, 5);
  p.chamas = [];
  [[-0.12, -0.05], [0.0, -0.1], [0.12, -0.05], [0.06, -0.2], [-0.06, -0.2]].forEach(([x, z], i) => {
    const c = malha(geoChama, chama, x, 0.55, z);
    c.rotation.x = -0.5 - i * 0.05;
    p.cabeca.add(c);
    p.chamas.push(c);
  });
  // pequenas asas de fênix douradas
  const ouro = mat('#ffd166', { emissivo: '#ff9f1c', intensidade: 0.5 });
  for (const lado of [-1, 1]) {
    const a = caixa(0.5, 0.06, 0.28, ouro, 0.33 * lado, 0.42, -0.2);
    a.rotation.z = 0.6 * lado;
    p.corpo.add(a);
  }
  return h;
}

// ---------- Mestre da vila ----------
export function mestreModelo() {
  const h = humanoide({
    pele: '#d9a37c', roupa: '#3e4f7a', roupa2: '#34436a', calca: '#3e4f7a',
    bota: '#3b2a1d', cabelo: '#e8e3d8', cinto: '#c9a14a',
  });
  const { p, grupo } = h;
  grupo.add(malha(new THREE.ConeGeometry(0.5, 1.15, 8), mat('#3e4f7a'), 0, 0.55, 0));
  const barba = malha(new THREE.ConeGeometry(0.17, 0.42, 6), mat('#efeae0'), 0, 0.02, 0.17);
  barba.rotation.x = Math.PI;
  p.cabeca.add(barba);
  const cajado = new THREE.Group();
  cajado.add(malha(new THREE.CylinderGeometry(0.035, 0.035, 1.9, 6), mat('#6b4a2f'), 0, 0.1, 0));
  cajado.add(malha(new THREE.OctahedronGeometry(0.12, 0), mat('#9ff2ff', { emissivo: '#35c9ff', intensidade: 1.4 }), 0, 1.1, 0));
  cajado.position.set(0, -0.5, 0.12);
  p.bracoD.add(cajado);
  p.bracoD.rotation.x = -0.35;
  return h;
}

// ---------- Sombra do Anti-Herói (inimigo comum) ----------
const geoSombra = new THREE.IcosahedronGeometry(0.62, 0);
const geoEspinho = new THREE.ConeGeometry(0.12, 0.55, 4);
const geoGarra = new THREE.ConeGeometry(0.1, 0.5, 4);

export function sombraModelo() {
  const grupo = new THREE.Group();
  const corpo = new THREE.Group();
  corpo.position.y = 0.95;
  grupo.add(corpo);
  const matCorpo = new THREE.MeshStandardMaterial({
    color: '#2b1838', emissive: '#3d0f4f', emissiveIntensity: 0.45, flatShading: true, roughness: 0.6,
  });
  const matOlho = new THREE.MeshStandardMaterial({ color: '#ffd0fb', emissive: '#ff2bd6', emissiveIntensity: 2 });
  const bola = malha(geoSombra, matCorpo);
  bola.scale.set(1, 1.15, 1);
  corpo.add(bola);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const e = malha(geoEspinho, matCorpo, Math.sin(a) * 0.4, 0.45, Math.cos(a) * 0.4 - 0.08);
    e.rotation.set(Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7);
    corpo.add(e);
  }
  for (const lado of [-1, 1]) {
    corpo.add(caixa(0.16, 0.1, 0.05, matOlho, 0.2 * lado, 0.12, 0.6));
    const g = malha(geoGarra, matCorpo, 0.6 * lado, -0.25, 0.25);
    g.rotation.set(1.9, 0, 0.4 * lado);
    corpo.add(g);
  }
  return { grupo, corpo, matCorpo, matOlho };
}

// ---------- Cobra de Madeira (chefona do Templo 1) ----------
// A cabeça e cada gomo do corpo são peças separadas: o chefao.js coloca cada uma no lugar,
// seguindo o caminho por onde a cabeça passou. Para mudar o tamanho da cobra, mude GOMOS.
const GOMOS = 16;
export function cobraModelo() {
  const madeira = mat('#8f5f36', { unico: true });
  const madeira2 = mat('#5e3b22', { unico: true });
  const folha = mat('#5f8f3a');
  const folha2 = mat('#86b84c');
  const dente = mat('#efe3c4');
  const semente = mat('#4a2f1c');
  const matOlho = mat('#efc8ff', { emissivo: '#b02cff', intensidade: 0.4, unico: true });
  const matCristal = mat('#a855f7', { emissivo: '#8b2cff', intensidade: 0.5, unico: true, rugosidade: 0.35 });

  const grupo = new THREE.Group();
  const geoPresa = new THREE.ConeGeometry(0.11, 0.42, 4);

  // Cabeça (frente = +z). A mandíbula gira para abrir a boca.
  const cabeca = new THREE.Group();
  cabeca.rotation.order = 'YXZ';
  grupo.add(cabeca);
  cabeca.add(caixa(1.6, 0.7, 2.1, madeira, 0, 0.2, 0.3));
  cabeca.add(caixa(1.25, 0.3, 1.3, madeira2, 0, 0.65, 0.0));
  cabeca.add(caixa(1.1, 0.5, 0.6, madeira, 0, 0.12, 1.5));
  cabeca.add(caixa(0.7, 0.16, 0.6, folha, 0, 0.86, -0.3));
  for (const lado of [-1, 1]) {
    cabeca.add(caixa(0.32, 0.24, 0.5, matOlho, 0.66 * lado, 0.45, 0.85));
    const presa = malha(geoPresa, dente, 0.36 * lado, -0.3, 1.55);
    presa.rotation.x = Math.PI;
    cabeca.add(presa);
    // galhos na cabeça, como chifres, com folhinhas
    const galho = caixa(0.16, 0.16, 1.1, madeira2, 0.5 * lado, 0.85, -0.5);
    galho.rotation.set(0.6, 0.35 * lado, 0);
    cabeca.add(galho);
    cabeca.add(caixa(0.42, 0.12, 0.32, folha2, 0.66 * lado, 1.22, -0.88));
  }
  const mandibula = new THREE.Group();
  mandibula.position.set(0, -0.12, -0.5);
  cabeca.add(mandibula);
  mandibula.add(caixa(1.4, 0.32, 1.9, madeira2, 0, -0.14, 0.95));
  for (const lado of [-1, 1]) mandibula.add(malha(geoPresa, dente, 0.4 * lado, 0.12, 1.7));

  // Corpo: gomos de tronco, do mais grosso (pescoço) ao mais fino (rabo)
  const geoGomo = new THREE.CylinderGeometry(1, 1, 1, 8);
  geoGomo.rotateX(Math.PI / 2);
  const geoCristal = new THREE.OctahedronGeometry(0.4, 0);
  const gomos = [], raios = [];
  for (let i = 0; i < GOMOS; i++) {
    const k = i / (GOMOS - 1);
    const r = 0.88 - k * 0.5;
    const g = new THREE.Group();
    const tronco = malha(geoGomo, madeira);
    tronco.scale.set(r, r, 0.95);
    g.add(tronco);
    const anel = malha(geoGomo, madeira2, 0, 0, -0.4);
    anel.scale.set(r * 1.08, r * 1.08, 0.18);
    g.add(anel);
    if (i % 3 === 1) {
      const f = caixa(r * 0.9, 0.14, r * 0.7, i % 2 ? folha : folha2, 0, r * 0.98, 0.1);
      f.rotation.y = 0.5;
      g.add(f);
    }
    if (i % 4 === 2 && i < 13) {
      const c = malha(geoCristal, matCristal, 0, r + 0.22, -0.1);
      c.scale.set(0.7, 1.4, 0.7);
      g.add(c);
    }
    grupo.add(g);
    gomos.push(g);
    raios.push(r);
  }
  // ponta do rabo
  const geoRabo = new THREE.ConeGeometry(0.36, 1.4, 8);
  geoRabo.rotateX(-Math.PI / 2);
  gomos[GOMOS - 1].add(malha(geoRabo, madeira2, 0, 0, -1.05));

  return { grupo, cabeca, mandibula, gomos, raios, mats: { madeira, madeira2, semente, matOlho, matCristal } };
}

// ---------- Objetos coletáveis ----------
// Coração de Dragão: aumenta a vida máxima em 1. Só existem 3 no mundo e 1 por chefão.
export function coracaoGrandeModelo() {
  const g = new THREE.Group();
  const c = coracaoModelo();
  c.scale.setScalar(2.1);
  g.add(c);
  const anel = malha(new THREE.TorusGeometry(0.72, 0.06, 6, 24), mat('#ffd166', { emissivo: '#ff9f1c', intensidade: 1.2, rugosidade: 0.3 }));
  g.add(anel);
  for (const lado of [-1, 1]) {
    const asinha = malha(new THREE.ConeGeometry(0.16, 0.6, 3), mat('#ffd166', { emissivo: '#ff9f1c', intensidade: 0.9 }), 0.85 * lado, 0.2, 0);
    asinha.rotation.z = (Math.PI / 2) * -lado;
    asinha.scale.set(1, 1, 0.3);
    g.add(asinha);
  }
  return g;
}

export function coracaoModelo() {
  const g = new THREE.Group();
  const m = mat('#ff2d4a', { emissivo: '#c0102a', intensidade: 0.8 });
  const geo = new THREE.IcosahedronGeometry(0.2, 1);
  g.add(malha(geo, m, -0.14, 0.08, 0));
  g.add(malha(geo, m, 0.14, 0.08, 0));
  const c = malha(new THREE.ConeGeometry(0.31, 0.42, 6), m, 0, -0.16, 0);
  c.rotation.z = Math.PI;
  g.add(c);
  return g;
}

export function orbeModelo() {
  const g = new THREE.Group();
  const m = mat('#ffd166', { emissivo: '#ff9f1c', intensidade: 2.2, rugosidade: 0.3 });
  g.add(malha(new THREE.IcosahedronGeometry(0.5, 1), m));
  const asa = mat('#ff7b39', { emissivo: '#ff4d00', intensidade: 1.2 });
  for (const lado of [-1, 1]) {
    const a = malha(new THREE.ConeGeometry(0.35, 1.3, 3), asa, 0.85 * lado, 0.15, 0);
    a.rotation.z = (Math.PI / 2) * -lado;
    a.scale.set(1, 1, 0.15);
    g.add(a);
  }
  return g;
}

// Plaquinha "!" que flutua sobre quem tem algo para dizer.
export function placaSprite(texto, cor = '#ffc94a') {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const c = cv.getContext('2d');
  c.fillStyle = '#1d1612';
  c.beginPath();
  c.arc(64, 64, 54, 0, Math.PI * 2);
  c.fill();
  c.lineWidth = 8;
  c.strokeStyle = cor;
  c.stroke();
  c.fillStyle = cor;
  c.font = 'bold 76px sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(texto, 64, 70);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
  s.scale.set(0.9, 0.9, 0.9);
  return s;
}

// Feixe de luz vertical para marcar lugares importantes.
export function feixeModelo(cor, raio = 0.5, altura = 30, opacidade = 0.22) {
  const m = new THREE.MeshBasicMaterial({
    color: cor, transparent: true, opacity: opacidade, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
  const f = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio * 1.4, altura, 10, 1, true), m);
  f.position.y = altura / 2;
  const g = new THREE.Group();
  g.add(f);
  g.userData.material = m;
  g.userData.opacidade = opacidade;
  return g;
}

// =====================================================================
// ---------- Mundo 2: Terras de Lava ----------
// =====================================================================

// Velho Ferreiro do acampamento (quem explica o Mundo 2).
export function ferreiroModelo() {
  const h = humanoide({
    pele: '#b9784f', roupa: '#5a4a3e', roupa2: '#4a3c32', calca: '#3a2e26',
    bota: '#2a1d14', cabelo: '#d8d0c4', cinto: '#8a5a2a',
  });
  const { p } = h;
  // avental de couro
  p.corpo.add(caixa(0.5, 0.75, 0.06, mat('#7a4a26'), 0, 0.12, 0.18));
  const barba = malha(new THREE.ConeGeometry(0.2, 0.36, 6), mat('#e3ddd2'), 0, 0.03, 0.17);
  barba.rotation.x = Math.PI;
  p.cabeca.add(barba);
  // martelo na mão direita
  const martelo = new THREE.Group();
  martelo.add(caixa(0.06, 0.7, 0.06, mat('#6b4a2f'), 0, -0.1, 0));
  martelo.add(caixa(0.3, 0.18, 0.18, mat('#3b3a3f'), 0, 0.25, 0));
  martelo.position.set(0, -0.55, 0.1);
  p.bracoD.add(martelo);
  p.bracoD.rotation.x = -0.3;
  return h;
}

// Salamandra de Lava (o monstro novo do Mundo 2). Frente = +z.
// O corpo é de pedra escura com rachaduras de lava; os olhos e a boca brilham.
export function salamandraModelo() {
  const grupo = new THREE.Group();
  const corpo = new THREE.Group();
  corpo.position.y = 0.45;
  grupo.add(corpo);
  const matCorpo = new THREE.MeshStandardMaterial({
    color: '#3a1d16', emissive: '#ff3a00', emissiveIntensity: 0, flatShading: true, roughness: 0.7,
  });
  const matBrilho = new THREE.MeshStandardMaterial({ color: '#ffb347', emissive: '#ff5a00', emissiveIntensity: 1.6, flatShading: true });
  const matOlho = new THREE.MeshStandardMaterial({ color: '#fff1a0', emissive: '#ffd000', emissiveIntensity: 2.2 });
  const geoBola = new THREE.IcosahedronGeometry(0.5, 0);
  const tronco = malha(geoBola, matCorpo, 0, 0, 0);
  tronco.scale.set(0.95, 0.62, 1.5);
  corpo.add(tronco);
  // rachaduras de lava nas costas
  for (let i = 0; i < 4; i++) {
    const r = caixa(0.42 - i * 0.06, 0.05, 0.1, matBrilho, 0, 0.3, 0.45 - i * 0.32);
    r.rotation.y = i % 2 ? 0.4 : -0.4;
    corpo.add(r);
  }
  // cabeça com boca que abre
  const cabeca = new THREE.Group();
  cabeca.position.set(0, 0.08, 0.72);
  corpo.add(cabeca);
  const cab = malha(geoBola, matCorpo, 0, 0.05, 0.25);
  cab.scale.set(0.8, 0.5, 0.95);
  cabeca.add(cab);
  for (const lado of [-1, 1]) cabeca.add(caixa(0.12, 0.1, 0.06, matOlho, 0.2 * lado, 0.2, 0.5));
  const boca = new THREE.Group();
  boca.position.set(0, -0.06, 0.15);
  cabeca.add(boca);
  const mand = caixa(0.5, 0.1, 0.55, matCorpo, 0, -0.04, 0.22);
  boca.add(mand);
  cabeca.add(caixa(0.36, 0.05, 0.3, matBrilho, 0, -0.06, 0.4));   // brilho dentro da boca
  // patas
  const pernas = [];
  for (const [x, z] of [[-0.48, 0.42], [0.48, 0.42], [-0.48, -0.42], [0.48, -0.42]]) {
    const piv = new THREE.Group();
    piv.position.set(x, -0.05, z);
    corpo.add(piv);
    const pe = caixa(0.18, 0.42, 0.2, matCorpo, x > 0 ? 0.12 : -0.12, -0.2, 0);
    pe.rotation.z = x > 0 ? 0.5 : -0.5;
    piv.add(pe);
    pernas.push(piv);
  }
  // cauda em dois pedaços (para balançar)
  const cauda1 = new THREE.Group();
  cauda1.position.set(0, 0, -0.7);
  corpo.add(cauda1);
  const c1 = malha(new THREE.ConeGeometry(0.28, 0.9, 6), matCorpo, 0, 0, -0.42);
  c1.rotation.x = -Math.PI / 2;
  cauda1.add(c1);
  const cauda2 = new THREE.Group();
  cauda2.position.set(0, 0, -0.82);
  cauda1.add(cauda2);
  const c2 = malha(new THREE.ConeGeometry(0.16, 0.8, 6), matBrilho, 0, 0, -0.36);
  c2.rotation.x = -Math.PI / 2;
  cauda2.add(c2);
  return { grupo, corpo, cabeca, boca, pernas, cauda1, cauda2, matCorpo, matBrilho, matOlho };
}

// Tartaruga Vulcão (chefona provisória do Templo 2). Frente = +z.
// "corpo" gira inteiro quando ela fica de barriga para cima. Para mudar o tamanho, mude ESC.
export function tartarugaModelo() {
  const ESC = 1;
  const grupo = new THREE.Group();
  const corpo = new THREE.Group();
  corpo.position.y = 1.7;
  grupo.add(corpo);
  const casco = mat('#3b2b26', { unico: true });
  const casco2 = mat('#57413a', { unico: true });
  const pele = mat('#5f4a34', { unico: true });
  const brilho = mat('#ffb347', { emissivo: '#ff5a00', intensidade: 1.4, unico: true });
  const cratera = mat('#ffd27a', { emissivo: '#ff4a00', intensidade: 1.2, unico: true });
  const olho = mat('#fff1a0', { emissivo: '#ff9a00', intensidade: 0.4, unico: true });
  const barriga = mat('#c9a66b', { unico: true });
  const off = -1.7; // as peças são montadas a partir do chão e descem pelo pivô do corpo

  // casco: cúpula + borda + placas
  const domo = malha(new THREE.SphereGeometry(3.1, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), casco, 0, 1.05 + off, 0);
  domo.scale.set(1, 0.72, 1.08);
  corpo.add(domo);
  const borda = malha(new THREE.CylinderGeometry(3.3, 3.15, 0.5, 9), casco2, 0, 1.05 + off, 0);
  borda.scale.z = 1.08;
  corpo.add(borda);
  const geoPlaca = new THREE.CylinderGeometry(0.75, 0.85, 0.22, 6);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const pl = malha(geoPlaca, casco2, Math.sin(a) * 1.9, 2.55 + off, Math.cos(a) * 2.05);
    pl.rotation.set(Math.cos(a) * 0.55, 0, -Math.sin(a) * 0.55);
    corpo.add(pl);
    // rachadura de lava entre as placas
    const r = caixa(0.12, 0.08, 1.3, brilho, Math.sin(a + 0.45) * 2.3, 2.25 + off, Math.cos(a + 0.45) * 2.45);
    r.rotation.set(Math.cos(a + 0.45) * 0.6, a + 0.45, -Math.sin(a + 0.45) * 0.6);
    r.castShadow = false;
    corpo.add(r);
  }
  // vulcão em cima do casco, com a cratera brilhando
  const vulcao = new THREE.Group();
  vulcao.position.set(0, 3.0 + off, -0.2);
  corpo.add(vulcao);
  vulcao.add(malha(new THREE.CylinderGeometry(0.55, 1.35, 1.5, 7), casco2, 0, 0.75, 0));
  const cr = malha(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 7), cratera, 0, 1.47, 0);
  cr.castShadow = false;
  vulcao.add(cr);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const esc = caixa(0.14, 1.2, 0.12, brilho, Math.sin(a) * 0.85, 0.65, Math.cos(a) * 0.85);
    esc.rotation.set(Math.cos(a) * 0.42, 0, -Math.sin(a) * 0.42);
    esc.castShadow = false;
    vulcao.add(esc);
  }
  // barriga (aparece quando ela vira)
  const bar = malha(new THREE.CylinderGeometry(2.85, 2.85, 0.25, 9), barriga, 0, 0.82 + off, 0);
  bar.scale.z = 1.08;
  corpo.add(bar);
  for (const [x, z, w, d] of [[0, 0, 0.14, 5.2], [0, 0, 4.6, 0.14], [0, 1.4, 3.6, 0.14], [0, -1.4, 3.6, 0.14]]) {
    corpo.add(caixa(w, 0.05, d, casco2, x, 0.68 + off, z));
  }
  // cabeça com bico e boca que abre
  const cabeca = new THREE.Group();
  cabeca.position.set(0, 1.25 + off, 3.1);
  corpo.add(cabeca);
  const pescoco = caixa(1.0, 0.85, 1.2, pele, 0, 0, 0.3);
  cabeca.add(pescoco);
  const cab = caixa(1.25, 0.95, 1.2, pele, 0, 0.25, 1.05);
  cabeca.add(cab);
  const bico = malha(new THREE.ConeGeometry(0.45, 0.7, 4), casco, 0, 0.15, 1.85);
  bico.rotation.x = Math.PI / 2;
  bico.rotation.y = Math.PI / 4;
  cabeca.add(bico);
  for (const lado of [-1, 1]) cabeca.add(caixa(0.2, 0.18, 0.1, olho, 0.42 * lado, 0.5, 1.62));
  const mandibula = new THREE.Group();
  mandibula.position.set(0, -0.12, 0.6);
  cabeca.add(mandibula);
  mandibula.add(caixa(1.05, 0.25, 1.15, pele, 0, -0.12, 0.55));
  mandibula.add(caixa(0.8, 0.06, 0.8, brilho, 0, 0.02, 0.55));
  // manchas de lava na pele
  cabeca.add(caixa(0.3, 0.06, 0.3, brilho, 0.3, 0.74, 0.9));
  cabeca.add(caixa(0.22, 0.06, 0.22, brilho, -0.32, 0.74, 1.2));
  // patas grossas (giram no "ombro")
  const pernas = [];
  const geoPerna = new THREE.CylinderGeometry(0.55, 0.65, 1.3, 7);
  for (const [x, z] of [[-2.2, 1.7], [2.2, 1.7], [-2.2, -1.7], [2.2, -1.7]]) {
    const piv = new THREE.Group();
    piv.position.set(x, 1.0 + off, z);
    corpo.add(piv);
    piv.add(malha(geoPerna, pele, 0, -0.55, 0));
    for (let i = -1; i <= 1; i++) {
      const u = malha(new THREE.ConeGeometry(0.12, 0.35, 4), casco, i * 0.28, -1.15, 0.55);
      u.rotation.x = Math.PI / 2;
      piv.add(u);
    }
    pernas.push(piv);
  }
  // rabo
  const rabo = malha(new THREE.ConeGeometry(0.4, 1.3, 6), pele, 0, 0.75 + off, -3.6);
  rabo.rotation.x = -Math.PI / 2 - 0.3;
  corpo.add(rabo);
  grupo.scale.setScalar(ESC);
  return { grupo, corpo, cabeca, mandibula, pernas, vulcao, mats: { casco, casco2, pele, brilho, cratera, olho, barriga } };
}

// Selo de Sombra: uma pedra alta com um cristal roxo. Fica protegida por um escudo
// enquanto os guardas estão vivos.
export function seloModelo() {
  const grupo = new THREE.Group();
  const pedra = mat('#2e2630');
  const matCristal = mat('#7b2cbf', { emissivo: '#7b2cff', intensidade: 1.1, rugosidade: 0.4, unico: true });
  grupo.add(caixa(2.8, 0.6, 2.8, mat('#3a302c'), 0, 0.3, 0));
  const obelisco = malha(new THREE.CylinderGeometry(0.45, 0.85, 3.6, 4), pedra, 0, 2.4, 0);
  obelisco.rotation.y = Math.PI / 4;
  grupo.add(obelisco);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const runa = caixa(0.18, 0.5, 0.06, matCristal, Math.sin(a) * 0.62, 2.0, Math.cos(a) * 0.62);
    runa.rotation.y = a;
    runa.castShadow = false;
    grupo.add(runa);
  }
  const cristal = malha(new THREE.OctahedronGeometry(0.85, 0), matCristal, 0, 5.0, 0);
  cristal.scale.set(0.8, 1.4, 0.8);
  grupo.add(cristal);
  const matEscudo = new THREE.MeshBasicMaterial({
    color: '#b06bff', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.DoubleSide,
  });
  const escudo = new THREE.Mesh(new THREE.IcosahedronGeometry(2.9, 1), matEscudo);
  escudo.position.y = 2.6;
  escudo.scale.set(1, 1.25, 1);
  grupo.add(escudo);
  return { grupo, cristal, escudo, matCristal, matEscudo, obelisco };
}

// Portal entre os mundos: um anel de pedra com um redemoinho de luz.
export function portalModelo(cor = '#ff9a3c') {
  const grupo = new THREE.Group();
  const pedra = mat('#4a4048');
  const anel = malha(new THREE.TorusGeometry(2.3, 0.38, 6, 16), pedra, 0, 2.7, 0);
  grupo.add(anel);
  grupo.add(caixa(1.2, 0.8, 1.2, pedra, -2.2, 0.4, 0));
  grupo.add(caixa(1.2, 0.8, 1.2, pedra, 2.2, 0.4, 0));
  grupo.add(caixa(5.6, 0.3, 2.2, mat('#3a3238'), 0, 0.15, 0));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = caixa(0.2, 0.2, 0.5, mat('#ffd27a', { emissivo: cor, intensidade: 1.6 }), Math.cos(a) * 2.3, 2.7 + Math.sin(a) * 2.3, 0);
    r.castShadow = false;
    grupo.add(r);
  }
  const matDisco = new THREE.MeshBasicMaterial({
    color: cor, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.DoubleSide,
  });
  const disco = new THREE.Mesh(new THREE.CircleGeometry(2.05, 7), matDisco);
  disco.position.y = 2.7;
  grupo.add(disco);
  const disco2 = new THREE.Mesh(new THREE.CircleGeometry(1.3, 5), matDisco);
  disco2.position.set(0, 2.7, 0.02);
  grupo.add(disco2);
  return { grupo, disco, disco2, matDisco };
}

// Pedra de Brasa (missão secundária do Mundo 2): cristais laranja que brilham.
export function pedraBrasaModelo() {
  const g = new THREE.Group();
  const m = mat('#ffb347', { emissivo: '#ff5a00', intensidade: 1.5, rugosidade: 0.4 });
  const geo = new THREE.OctahedronGeometry(0.32, 0);
  for (const [x, y, z, s] of [[0, 0.1, 0, 1.3], [0.3, -0.1, 0.1, 0.8], [-0.25, -0.12, -0.12, 0.9]]) {
    const c = malha(geo, m, x, y, z);
    c.scale.set(s * 0.75, s * 1.4, s * 0.75);
    g.add(c);
  }
  return g;
}

// Prêmio do Templo 2: a Couraça de Lava (escamas de pedra quente em volta de uma esfera).
export function couracaModelo() {
  const g = new THREE.Group();
  g.add(malha(new THREE.IcosahedronGeometry(0.45, 1), mat('#ffd27a', { emissivo: '#ff5a00', intensidade: 2.2, rugosidade: 0.3 })));
  const placa = mat('#5a3a2e', { emissivo: '#ff3a00', intensidade: 0.35 });
  const geo = new THREE.CylinderGeometry(0.32, 0.32, 0.1, 6);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const p = malha(geo, placa, Math.cos(a) * 0.75, Math.sin(i * 1.7) * 0.2, Math.sin(a) * 0.75);
    p.rotation.set(Math.PI / 2, 0, -a + Math.PI / 2);
    p.rotation.order = 'YXZ';
    p.lookAt(0, p.position.y, 0);
    p.rotateX(Math.PI / 2);
    g.add(p);
  }
  return g;
}
