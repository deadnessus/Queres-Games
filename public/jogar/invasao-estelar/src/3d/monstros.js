// Os 8 monstros que faltavam em 3D (etapa B do plano 3D, issue #32), além da Vespa e da Aranha (modelos.js).
// Cada um avisa o ataque com o corpo, como na tabela do plano:
//   Caça Garra: abre as asas em lâmina e as bocas dos canhões acendem;
//   Lâmina: o disco acelera; o escudo de hexágonos racha no 1º tiro;
//   Devorador: abre a bocarra; ferido, fica em brasa e maior;
//   Bombardeiro: a porta de carga abre e a bomba aparece antes de cair;
//   Sentinela: os anéis giram cada vez mais rápido até o raio;
//   Parasita: a bolha pulsa; derrubada, os 2 filhotes de dentro escapam (os filhotes do motor);
//   Crânio: a mandíbula abre e solta o leque;
//   Olho: a íris segue a nave; a pupila dilata e o tiro guiado sai dela.
// Parados, eles "respiram": asas, pernas e tentáculos mexem, os olhos piscam e procuram a nave.
// O motor não muda: tudo aqui é só desenho (o aviso de cada ataque dura o mesmo que no 2D).
import * as THREE from '../../vendor/three-r170/three.module.min.js';
import * as L from '../logica.js?v=18';
import {
  juntar, mat, osso, bola, cone, caixa, tubo, placa, ondaAoLongo, materialDoCorpo, texturaDeCanvas, criarVespa, criarAranha,
} from './modelos.js?v=18';

const PI = Math.PI;
const cil = (r, comp, lados = 12, rFim = r) => new THREE.CylinderGeometry(rFim, r, comp, lados); // em pé (eixo Y)
const suave = (k) => k * k * (3 - 2 * k);
const entre01 = (a, b, k) => L.clamp((k - a) / (b - a), 0, 1);

// Cone que sai de `base` e aponta para `ponta` (dentes, espinhos, garras).
export function conePara(base, ponta, raio, lados = 7) {
  const a = new THREE.Vector3(...base);
  const b = new THREE.Vector3(...ponta);
  const d = b.clone().sub(a);
  const g = new THREE.ConeGeometry(raio, d.length(), lados);
  g.applyMatrix4(new THREE.Matrix4().compose(
    a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()),
    new THREE.Vector3(1, 1, 1),
  ));
  return g;
}

// Pedaço de anel (lábios, gengivas) deitado no chão, com o meio do arco virado para a frente (+Z).
function arco(raio, grossura, angulo, lados = 7, partes = 18) {
  const g = new THREE.TorusGeometry(raio, grossura, lados, partes, angulo);
  g.rotateZ(PI / 2 - angulo / 2);
  g.rotateX(PI / 2);
  return g;
}

// Esfera enrugada (cérebro do parasita, pedras): cada ponto anda para fora ou para dentro conforme o lugar.
export function bolaEnrugada(raio, quanto, lados = 22, aneis = 16, f = (x, y, z) => Math.sin(x * 1.7) * Math.cos(y * 2.1) * Math.sin(z * 1.9)) {
  const g = new THREE.SphereGeometry(raio, lados, aneis);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + quanto * f(v.x, v.y, v.z);
    p.setXYZ(i, v.x * k, v.y * k, v.z * k);
  }
  g.computeVertexNormals();
  return g;
}

// Chamas (dos motores, dos olhos do crânio): somam luz, sem sombra, e tremem a cada quadro.
const materiaisDeChama = new Map();
export function materialDeChama(corHex) {
  if (!materiaisDeChama.has(corHex)) {
    materiaisDeChama.set(corHex, new THREE.MeshBasicMaterial({
      color: corHex, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false,
      toneMapped: false, side: THREE.DoubleSide,
    }));
  }
  return materiaisDeChama.get(corHex);
}

// Chamas de motor apontando para trás (-Z): `bocais` = [[x, y, z]...], com a base no bocal (para tremer no lugar).
export function formaDasChamas(bocais, raio, comp) {
  return juntar(bocais.map(([x, y, z]) => ({
    geo: new THREE.ConeGeometry(raio, comp, 10, 1, true), cor: '#ffffff', mat: mat(x, y, z - comp / 2, -PI / 2, 0, 0),
  })));
}

/* ---------- escudo de energia (hexágonos) e a borda das bolhas ---------- */

let hexagonos = null;
function texturaDeHexagonos() {
  if (hexagonos) return hexagonos;
  hexagonos = texturaDeCanvas(111, 96, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#fff';
    g.lineWidth = 2.2;
    const s = 16;
    const dx = Math.sqrt(3) * s;
    for (let lin = -1; lin <= 3; lin++) {
      for (let col = -1; col <= 5; col++) {
        const cx = col * dx + (lin % 2 ? dx / 2 : 0);
        const cy = lin * 1.5 * s;
        g.beginPath();
        for (let k = 0; k <= 6; k++) {
          const a = PI / 6 + (k / 6) * PI * 2;
          const x = cx + Math.cos(a) * s * 0.92;
          const y = cy + Math.sin(a) * s * 0.92;
          if (k) g.lineTo(x, y); else g.moveTo(x, y);
        }
        g.stroke();
      }
    }
  }, { srgb: false });
  hexagonos.wrapS = THREE.RepeatWrapping;
  hexagonos.wrapT = THREE.RepeatWrapping;
  return hexagonos;
}

// Bolha de energia: a borda acende (vista de lado) e os hexágonos pulsam. `racha` (0 a 1) apaga os hexágonos em
// pedaços (o escudo quebrando). Soma luz: aparece bem no espaço escuro.
export function materialDeEscudo(corHex, { hex = true, forca = 1, repeticao = [10, 5] } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uCor: { value: new THREE.Color(corHex) },
      uForca: { value: forca },
      uRacha: { value: 0 },
      uTempo: { value: 0 },
      uHex: { value: texturaDeHexagonos() },
      uComHex: { value: hex ? 1 : 0 },
      uRep: { value: new THREE.Vector2(...repeticao) },
    },
    vertexShader: `
      varying vec3 vN;
      varying vec2 vUv;
      void main() {
        vN = normalize(normalMatrix * normal);
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uCor;
      uniform float uForca;
      uniform float uRacha;
      uniform float uTempo;
      uniform sampler2D uHex;
      uniform float uComHex;
      uniform vec2 uRep;
      varying vec3 vN;
      varying vec2 vUv;
      void main() {
        float borda = pow(1.0 - abs(vN.z), 1.7);
        vec2 q = vUv * uRep;
        float hex = texture2D(uHex, q).r * uComHex;
        float pulso = 0.55 + 0.45 * sin(uTempo * 4.0 + vUv.y * 18.0 + vUv.x * 9.0);
        float a = 0.08 + borda * 0.85 + hex * (0.28 + 0.5 * borda) * pulso;
        float sorte = fract(sin(dot(floor(q * 2.0), vec2(12.9898, 78.233))) * 43758.5453);
        a *= 1.0 - smoothstep(sorte - 0.15, sorte, uRacha);
        a *= uForca;
        gl_FragColor = vec4(uCor * a, a);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/* ---------- Caça Garra (índice 0) ---------- */
// Caça de metal escuro com asas em lâmina (a ponta vira para a frente, como uma garra) e dois motores acesos atrás.
// O ataque é o tiro duplo: as asas abrem para a frente e as bocas dos dois canhões do bico acendem.

const COR_CACA = { motor: new THREE.Color('#ff6a3a'), canhao: new THREE.Color('#ff4d5e'), nucleo: new THREE.Color('#ff3b4d') };
let cacaPronto = null;
function formasDoCaca() {
  if (cacaPronto) return cacaPronto;
  const METAL = '#454c6e';
  const CLARO = '#8d95b8';
  const ESCURO = '#171b30';
  const VERMELHO = '#ff4d5e';
  const MOTOR = '#262b45';
  const perfil = [[0, -21], [3.6, -20], [6, -14], [7, -5], [6.4, 5], [4.6, 13], [2, 19.5], [0.2, 22.5]].map(([r, z]) => new THREE.Vector2(r, z));
  const partes = [
    { geo: new THREE.LatheGeometry(perfil, 16), cor: METAL, mat: mat(0, 0, 0, PI / 2, 0, 0, [1, 1, 0.6]) },
    { geo: caixa(1.8, 1.6, 24), cor: CLARO, mat: mat(0, 3.9, -3) }, // crista nas costas
    { geo: new THREE.OctahedronGeometry(3.3, 0), cor: VERMELHO, mat: mat(0, 4.2, 6, 0, 0, 0, [1, 0.55, 2.1]), luz: [1.3, 2.2] }, // núcleo
  ];
  for (const s of [-1, 1]) {
    partes.push({ geo: caixa(1.9, 0.9, 3.4), cor: VERMELHO, mat: mat(s * 2.4, 1.7, 15.6, 0, s * 0.4, 0), luz: [2.2, 1.5] }); // olhos
    partes.push({ geo: cil(3.2, 9, 12), cor: MOTOR, mat: mat(s * 4.7, -0.2, -17.5, PI / 2) }); // motores
    partes.push({ geo: cil(2.3, 0.8, 12), cor: '#ffb070', mat: mat(s * 4.7, -0.2, -22.2, PI / 2), luz: [1.4] }); // bocais acesos
    partes.push({ geo: caixa(3.2, 2.2, 7), cor: ESCURO, mat: mat(s * 6.2, -0.7, 6.5, 0, s * 0.12, 0) }); // suporte do canhão
    partes.push({ geo: cil(1.15, 11, 8), cor: CLARO, mat: mat(s * 7.4, -0.8, 12.5, PI / 2) }); // canhão
    partes.push({ geo: cil(1.55, 1.5, 10), cor: VERMELHO, mat: mat(s * 7.4, -0.8, 18.4, PI / 2), luz: [0.35, 4] }); // boca do canhão
  }
  // asa em lâmina (a da direita; a da esquerda é o espelho dela)
  const contorno = [[0, 5], [10, 4], [20, 0.5], [27, -1.5], [31.5, 6.5], [29.8, -3], [25, -7.5], [14, -10.5], [0, -8]];
  const borda = [[0, 1.05, 5], [10, 1.05, 4], [20, 1.05, 0.5], [27, 1.05, -1.5], [31.5, 1.05, 6.5]];
  const asa = juntar([
    { geo: placa(contorno, 1.8, 0.5), cor: METAL },
    { geo: placa(contorno.map(([x, z]) => [x * 0.66, z * 0.8 - 3]), 1.2, 0.4), cor: ESCURO, mat: mat(1, -1.8, 0, 0, 0, -0.16) },
    { geo: tubo(borda, 0.6, 0.35, 5, 14), cor: VERMELHO, luz: [1.1, 2.6] },
    { geo: caixa(5, 0.5, 1.2), cor: CLARO, mat: mat(8, 1.05, -4, 0, 0.2, 0) },
    { geo: caixa(4, 0.5, 1.1), cor: CLARO, mat: mat(15, 1.05, -6, 0, 0.3, 0) },
  ]);
  const chamas = formaDasChamas([[-4.7, -0.2, -22.4], [4.7, -0.2, -22.4]], 2.3, 12);
  chamas.translate(0, 0, 22.4); // a base das chamas fica no zero (para crescer no lugar)
  cacaPronto = { corpo: juntar(partes), asa, chamas };
  return cacaPronto;
}

export function criarCaca() {
  const f = formasDoCaca();
  const corpoMat = materialDoCorpo({ metalness: 0.72, roughness: 0.28, envMapIntensity: 1.25 });
  const u = corpoMat.userData.u;
  const raiz = new THREE.Group();
  raiz.add(new THREE.Mesh(f.corpo, corpoMat));
  const asas = [-1, 1].map((s) => {
    const eixo = new THREE.Group();
    eixo.position.set(s * 5.6, 0.6, -2.5);
    const a = new THREE.Mesh(f.asa, corpoMat);
    if (s < 0) a.scale.x = -1;
    eixo.add(a);
    raiz.add(eixo);
    return eixo;
  });
  const chamas = new THREE.Mesh(f.chamas, materialDeChama('#ff7a4a'));
  chamas.position.z = -22.4;
  raiz.add(chamas);
  const m = { raiz, materiais: { corpo: corpoMat }, u, formaDosPedacos: f.corpo };
  m.animar = (n, t, k) => {
    const fase = t + n.i * 1.13;
    const abre = k >= 0 ? suave(k) : 0;
    for (let i = 0; i < 2; i++) asas[i].rotation.y = (i ? 1 : -1) * (0.2 - abre * 0.62 + Math.sin(fase * 2.2) * 0.04);
    u.uAviso.value = abre * 3.2 * (0.8 + 0.2 * Math.sin(t * 38));
    u.uBrilho.value = 1 + Math.sin(fase * 5) * 0.15;
    chamas.scale.set(1, 1, 0.8 + 0.25 * Math.sin(t * 47 + n.i) + 0.15 * Math.sin(t * 71) + abre * 0.3);
  };
  m.brilhar = (n, t, k, B) => {
    const abre = k >= 0 ? k : 0;
    for (const s of [-1, 1]) {
      B.em(raiz, s * 4.7, -0.2, -25, 16, COR_CACA.motor, 0.75);
      if (abre > 0) B.em(raiz, s * 7.4, -0.8, 19.5, 8 + 22 * abre, COR_CACA.canhao, 0.4 + abre);
    }
    if (B.nivel <= 1) B.em(raiz, 0, 4.3, 6, 12, COR_CACA.nucleo, 0.3 + abre * 0.5);
  };
  return m;
}

/* ---------- Lâmina (índice 2) ---------- */
// Disco de lâminas que gira em volta de um miolo blindado, dentro de um escudo de energia em hexágonos.
// Antes do tiro, o disco acelera e as bordas acendem. O 1º tiro racha o escudo (ele some em pedaços).

const COR_LAMINA = { nucleo: new THREE.Color('#38e8ff'), olho: new THREE.Color('#ff3b4d'), borda: new THREE.Color('#9ff8ff') };
let laminaPronta = null;
function formasDaLamina() {
  if (laminaPronta) return laminaPronta;
  const METAL = '#2e3656';
  const CLARO = '#8a9cc4';
  const CIANO = '#38e8ff';
  const CIANO_CLARO = '#a8faff';
  const VERMELHO = '#ff3b4d';
  const ESC = '#161b30';
  const miolo = [
    { geo: bola(8.6, 20, 12), cor: METAL, mat: mat(0, 0.5, 0, 0, 0, 0, [1, 0.58, 1]) },
    { geo: cil(5.2, 2.2, 16), cor: CLARO, mat: mat(0, 5, 0) },
    { geo: new THREE.OctahedronGeometry(3.4, 0), cor: CIANO, mat: mat(0, 8.2, 0, 0, PI / 4, 0, [1, 1.35, 1]), luz: [2.2, 2, 1.5] },
    { geo: caixa(5, 1.1, 1.4), cor: VERMELHO, mat: mat(0, 2.2, 7.9), luz: [2.4, 2] },
    { geo: cone(6, 6, 10), cor: ESC, mat: mat(0, -4.5, 0, PI, 0, 0) },
  ];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2 + PI / 6;
    miolo.push({ geo: bola(1, 8, 6), cor: VERMELHO, mat: mat(7.2 * Math.cos(a), 3.1, 7.2 * Math.sin(a)), luz: [2.4, 1] });
  }
  for (const s of [-1, 1]) miolo.push({ geo: conePara([s * 4.5, 4, -3.5], [s * 7.5, 11, -7.5], 1.6), cor: METAL });
  // disco: prato, anel aceso e 5 lâminas curvas com o fio aceso (giram juntos)
  const disco = [
    { geo: cil(16.5, 1.8, 30), cor: METAL, mat: mat(0, -1.4, 0) },
    { geo: new THREE.TorusGeometry(12.5, 0.8, 6, 32), cor: CIANO, mat: mat(0, -0.4, 0, PI / 2, 0, 0), luz: [1.3, 1.8] },
  ];
  const polar = [[11, -0.42], [17, -0.26], [23, 0.06], [26.5, 0.46], [21.5, 0.4], [16, 0.34], [11, 0.36]];
  const contorno = polar.map(([r, a]) => [r * Math.cos(a), r * Math.sin(a)]);
  const fio = polar.slice(1, 4).map(([r, a]) => [r * Math.cos(a), -0.6, r * Math.sin(a)]);
  for (let i = 0; i < 5; i++) {
    const giro = (i / 5) * PI * 2;
    disco.push({ geo: placa(contorno, 1.4, 0.4), cor: CLARO, mat: mat(0, -1.4, 0, 0, giro, 0) });
    disco.push({ geo: tubo(fio, 0.55, 0.3, 5, 10), cor: CIANO_CLARO, mat: mat(0, 0, 0, 0, giro, 0), luz: [0.9, 2.6] });
  }
  const escudo = new THREE.SphereGeometry(27, 28, 14);
  escudo.scale(1, 0.6, 1);
  escudo.translate(0, 1, 0);
  laminaPronta = { corpo: juntar(miolo), disco: juntar(disco), escudo };
  return laminaPronta;
}

export function criarLamina() {
  const f = formasDaLamina();
  const corpoMat = materialDoCorpo({ metalness: 0.78, roughness: 0.24, envMapIntensity: 1.35 });
  const u = corpoMat.userData.u;
  const raiz = new THREE.Group();
  const disco = new THREE.Mesh(f.disco, corpoMat);
  raiz.add(new THREE.Mesh(f.corpo, corpoMat), disco);
  const escudoMat = materialDeEscudo('#5ae8ff', { forca: 0.9, repeticao: [12, 4] });
  const escudo = new THREE.Mesh(f.escudo, escudoMat);
  escudo.renderOrder = 3;
  raiz.add(escudo);
  const m = { raiz, materiais: { corpo: corpoMat }, u, formaDosPedacos: f.corpo, extrasDosPedacos: [f.disco] };
  let giro = 0;
  let quebra = 0; // segundos que faltam do escudo quebrando
  m.quebrarEscudo = () => { quebra = 0.45; };
  m.animar = (n, t, k, c) => {
    const acelera = k >= 0 ? k * k : 0;
    giro += (3.2 + 24 * acelera) * c.dt;
    disco.rotation.y = -giro;
    disco.position.y = Math.sin(t * 2 + n.i) * 0.6;
    u.uAviso.value = acelera * 3 + (k >= 0 ? 0.4 * Math.sin(t * 40) * k : 0);
    u.uDano.value = n.escudo ? 0 : 0.6 + 0.6 * Math.sin(t * 23 + n.i); // sem escudo, o miolo pisca
    quebra = Math.max(0, quebra - c.dt);
    escudo.visible = n.escudo || quebra > 0;
    escudoMat.uniforms.uTempo.value = t + n.i;
    escudoMat.uniforms.uRacha.value = n.escudo ? 0 : 1 - quebra / 0.45;
    escudoMat.uniforms.uForca.value = n.escudo ? 0.85 + 0.15 * Math.sin(t * 5 + n.i) : 1.6 * (quebra / 0.45);
  };
  m.reiniciar = () => { quebra = 0; };
  m.brilhar = (n, t, k, B) => {
    const acelera = k >= 0 ? k : 0;
    if (B.nivel <= 1) B.em(raiz, 0, 8.2, 0, 14 + 10 * acelera, COR_LAMINA.nucleo, 0.45 + 0.4 * acelera);
    B.em(raiz, 0, 2.2, 8, 10, COR_LAMINA.olho, 0.5 + acelera * 0.5);
    if (acelera > 0.2) B.em(raiz, 0, -1, 0, 50 * acelera, COR_LAMINA.borda, 0.25 * acelera);
  };
  return m;
}

/* ---------- Devorador (índice 3) ---------- */
// Bocarra cheia de dentes, quatro olhos vermelhos, chifres e braços com garras. Antes do tiro, abre a boca e a
// garganta acende. Furioso (levou o 1º tiro), fica em brasa (as rachaduras acendem) e maior.

const COR_DEVORADOR = { garganta: new THREE.Color('#ff5a20'), olho: new THREE.Color('#ffa020'), brasa: new THREE.Color('#ff7a2a') };
let devoradorPronto = null;
function formasDoDevorador() {
  if (devoradorPronto) return devoradorPronto;
  const ROXO = '#8236c0';
  const ROXO_ESC = '#3e1466';
  const ROXO_CLARO = '#c88af0';
  const MARFIM = '#fff4dc';
  const GENGIVA = '#9a1838';
  const GARGANTA = '#3a0610';
  const OLHO = '#ffb81c';
  const OLHO_PEQ = '#ff2a2a';
  const BRASA = '#5a2414';
  const partes = [
    { geo: bola(15, 26, 18), cor: ROXO, mat: mat(0, 2.5, -2.5, 0, 0, 0, [1.12, 0.84, 1]) },
    { geo: arco(10.8, 2.1, PI * 1.15), cor: GENGIVA, mat: mat(0, -1, 3.5) },
    { geo: bola(8.5, 16, 10), cor: GARGANTA, mat: mat(0, -2.6, 4, 0, 0, 0, [1, 0.7, 0.9]), luz: [0.15, 3.6, 1.4] }, // goela (acende no ataque)
  ];
  // dentes de cima, grandes (as presas maiores ficam mais para os lados)
  for (let j = 0; j < 9; j++) {
    const a = -0.95 + (j / 8) * 1.9;
    const x = 10.8 * Math.sin(a);
    const z = 3.5 + 10.8 * Math.cos(a);
    const presa = Math.abs(Math.abs(a) - 0.55) < 0.15;
    partes.push({ geo: conePara([x, -1.4, z], [x * 0.92, presa ? -11 : -7.4, z - 0.4], presa ? 2.1 : 1.6, 6), cor: MARFIM });
  }
  // verrugas escuras na cabeça
  for (const [x, y, z, r] of [[-6, 13, -4, 2.2], [5, 13.6, -1, 1.8], [9, 10.5, -8, 2], [-10, 9.5, -7, 1.7], [1, 12.8, -10, 2.3]]) {
    partes.push({ geo: bola(r, 8, 6), cor: ROXO_ESC, mat: mat(x, y, z, 0, 0, 0, [1, 0.55, 1]) });
  }
  for (const s of [-1, 1]) {
    // olhos puxados e acesos, com a pupila fina; a testa desce no meio (cara de bravo)
    partes.push({ geo: bola(3, 12, 8), cor: OLHO, mat: mat(s * 4.9, 9.4, 10.2, 0, 0, s * 0.42, [1.5, 0.62, 0.7]), luz: [2.6, 2.2, 1.6] });
    partes.push({ geo: caixa(0.6, 1.7, 0.5), cor: '#1a0204', mat: mat(s * 4.6, 9.4, 12.2, 0, 0, s * 0.3) });
    partes.push({ geo: bola(1.3, 8, 6), cor: OLHO_PEQ, mat: mat(s * 9.4, 8.6, 6.8), luz: [2.4, 2.2, 1.5] });
    partes.push({ geo: caixa(8, 2.4, 3.2), cor: ROXO_ESC, mat: mat(s * 4.8, 12, 9.4, 0.3, 0, s * 0.5) }); // testa brava
    partes.push({ geo: tubo([[s * 7.5, 10.5, 2], [s * 12.5, 15.5, -1.5], [s * 13.5, 20, -7], [s * 11, 22.5, -11]], 2.3, 0.35, 7, 14), cor: MARFIM });
    // braços dobrados, com três garras
    partes.push({ geo: osso([s * 14, -2, 0], [s * 20, -3.5, 7], 2.2, 1.7), cor: ROXO_ESC });
    partes.push({ geo: osso([s * 20, -3.5, 7], [s * 17, -4.5, 14], 1.7, 1.3), cor: ROXO_ESC });
    for (const d of [-1, 0, 1]) partes.push({ geo: conePara([s * 17, -4.5, 14], [s * (17 - 3 - d), -5.5 + d, 18.5], 0.75, 5), cor: MARFIM });
    // rachaduras (só acendem quando está furioso)
    partes.push({ geo: tubo([[s * 3, 14.2, -3], [s * 7, 13.5, -6], [s * 9, 12, -11], [s * 13, 8, -12]], 0.55, 0.3, 5, 10), cor: BRASA, luz: [0, 0, 6] });
    partes.push({ geo: tubo([[s * 9, 12.6, 3], [s * 13, 9, 0], [s * 15.5, 4, -2]], 0.5, 0.3, 5, 8), cor: BRASA, luz: [0, 0, 6] });
  }
  for (const [x, y, z, r] of [[0, 13.6, -6, 3.4], [-6, 12, -10, 2.8], [6, 12, -10, 2.8], [0, 10.5, -14, 2.6]]) {
    partes.push({ geo: conePara([x, y - 1, z], [x * 1.1, y + 5, z - 3], r * 0.55, 6), cor: ROXO_CLARO });
  }
  partes.push({ geo: tubo([[0, 14.8, 4], [0, 15.2, -2], [0, 13.5, -9]], 0.5, 0.3, 5, 8), cor: BRASA, luz: [0, 0, 6] });
  // mandíbula de baixo (gira para abrir), com os dentes de baixo e a língua
  const queixo = new THREE.SphereGeometry(11.5, 20, 10, 0, PI * 2, PI / 2, PI / 2);
  const mandibula = [
    { geo: queixo, cor: ROXO, mat: mat(0, 0.6, 7, 0, 0, 0, [1.05, 0.6, 1.05]) },
    { geo: arco(10.2, 1.8, PI * 1.1), cor: GENGIVA, mat: mat(0, 0.6, 7) },
    { geo: bola(5, 12, 8), cor: GENGIVA, mat: mat(0, 0.2, 7.5, 0, 0, 0, [1, 0.35, 1.3]) },
  ];
  for (let j = 0; j < 8; j++) {
    const a = -0.85 + (j / 7) * 1.7;
    const x = 10.2 * Math.sin(a);
    const z = 7 + 10.2 * Math.cos(a);
    const presa = j === 1 || j === 6;
    mandibula.push({ geo: conePara([x, 0.8, z], [x * 0.92, presa ? 8.5 : 6.2, z - 0.3], presa ? 1.9 : 1.5, 6), cor: MARFIM });
  }
  devoradorPronto = { corpo: juntar(partes), mandibula: juntar(mandibula) };
  return devoradorPronto;
}

export function criarDevorador() {
  const f = formasDoDevorador();
  const corpoMat = materialDoCorpo({ metalness: 0.25, roughness: 0.42, envMapIntensity: 0.9 });
  const u = corpoMat.userData.u;
  const raiz = new THREE.Group();
  const corpo = new THREE.Group(); // cresce quando fica furioso
  corpo.rotation.x = -0.42; // a cara virada para a câmera (vista de cima, como no jogo)
  raiz.add(corpo);
  corpo.add(new THREE.Mesh(f.corpo, corpoMat));
  const queixo = new THREE.Group();
  queixo.position.set(0, -3.2, -4);
  queixo.add(new THREE.Mesh(f.mandibula, corpoMat));
  corpo.add(queixo);
  const m = { raiz, materiais: { corpo: corpoMat }, u, formaDosPedacos: f.corpo, extrasDosPedacos: [f.mandibula] };
  let tamanho = 1;
  m.animar = (n, t, k, c) => {
    const fase = t + n.i * 0.9;
    const abre = k >= 0 ? suave(k) : 0;
    const mastiga = n.furia ? 0.3 + 0.12 * Math.sin(fase * 9) : 0.2 + 0.06 * Math.sin(fase * 3);
    queixo.rotation.x = mastiga + abre * 0.6;
    tamanho += ((n.furia ? 1.18 : 1) - tamanho) * Math.min(1, c.dt * 6);
    corpo.scale.setScalar(tamanho * (1 + Math.sin(fase * 2.4) * 0.02));
    u.uAviso.value = abre * 3.4;
    u.uDano.value = n.furia ? 1 + 0.35 * Math.sin(t * 11 + n.i) : 0;
    u.uBrilho.value = piscar(t, n.i) ? 0.15 : 1;
  };
  m.reiniciar = () => { tamanho = 1; };
  m.brilhar = (n, t, k, B) => {
    const abre = k >= 0 ? k : 0;
    if (abre > 0) B.em(corpo, 0, -2, 12, 14 + 30 * abre, COR_DEVORADOR.garganta, 0.3 + abre * 0.8);
    if (B.nivel <= 1 && u.uBrilho.value > 0.5) for (const s of [-1, 1]) B.em(corpo, s * 4.9, 9.4, 11, 13, COR_DEVORADOR.olho, 0.4 + abre * 0.3);
    if (n.furia) B.em(corpo, 0, 6, -2, 58, COR_DEVORADOR.brasa, 0.2 + 0.06 * Math.sin(t * 11 + n.i));
  };
  return m;
}

// Os olhos piscam de vez em quando (cada monstro no seu tempo).
function piscar(t, i) {
  return (t + i * 0.731) % (3.3 + (i % 4) * 0.6) < 0.11;
}

/* ---------- Bombardeiro (índice 4) ---------- */
// Nave pesada com dois motores laterais, janela âmbar e a porta de carga em cima, na frente. Antes do ataque, a porta
// abre, a bomba sobe e rola até o bico; aí ela cai (é o tiro do motor). Depois, outra bomba é carregada.

const COR_BOMBARDEIRO = { motor: new THREE.Color('#ffb24a'), luz: new THREE.Color('#ffb02e'), bomba: new THREE.Color('#ff3b3b') };
let bombardeiroPronto = null;
function formasDoBombardeiro() {
  if (bombardeiroPronto) return bombardeiroPronto;
  const CASCO = '#7a8292';
  const CASCO_ESC = '#3c4250';
  const PAINEL = '#5c6372';
  const AMBAR = '#ffb02e';
  const AMARELO = '#ffd04a';
  const PRETO = '#181a20';
  const partes = [
    { geo: placa([[-15, -16], [15, -16], [19, -7], [18.5, 9], [12.5, 17], [-12.5, 17], [-18.5, 9], [-19, -7]], 9, 1.8), cor: CASCO },
    { geo: placa([[-11, -15], [11, -15], [12.5, -4], [-12.5, -4]], 3.5, 0.8), cor: CASCO_ESC, mat: mat(0, 5.4, 0) },
    { geo: caixa(13, 2.2, 3.6), cor: AMBAR, mat: mat(0, 4.6, 13.4, -0.35, 0, 0), luz: [1.6, 1] }, // janela
    { geo: caixa(12, 0.5, 9.4), cor: PRETO, mat: mat(0, 4.55, 6.5) }, // buraco da porta de carga
    { geo: bola(3, 12, 8), cor: CASCO_ESC, mat: mat(0, 7.4, -10, 0, 0, 0, [1, 0.7, 1]) },
    { geo: caixa(1.2, 1.2, 7), cor: PAINEL, mat: mat(0, 8.2, -10) },
  ];
  // faixas de perigo em volta da porta
  for (let i = 0; i < 6; i++) {
    for (const z of [1.2, 11.8]) {
      partes.push({ geo: caixa(2, 0.5, 1.4), cor: i % 2 ? PRETO : AMARELO, mat: mat(-5 + i * 2, 4.62, z) });
    }
  }
  for (const s of [-1, 1]) {
    partes.push({ geo: cil(5.2, 27, 14), cor: CASCO_ESC, mat: mat(s * 21.5, -0.5, -1, PI / 2) }); // motores laterais
    partes.push({ geo: bola(5.2, 14, 10), cor: CASCO, mat: mat(s * 21.5, -0.5, 12.5) });
    partes.push({ geo: bola(1.4, 8, 6), cor: AMBAR, mat: mat(s * 21.5, 2.6, 15), luz: [2.4, 1] });
    partes.push({ geo: caixa(6, 2.2, 12), cor: CASCO, mat: mat(s * 17.5, 0, -2) });
    partes.push({ geo: caixa(0.6, 0.6, 22), cor: PAINEL, mat: mat(s * 8, 4.55, -5) });
    partes.push({ geo: placa([[0, 0], [3, -8], [3, -12], [0, -10]], 1, 0.3), cor: CASCO_ESC, mat: mat(s * 21.5, 4, -6, 0, 0, s * PI / 2) });
  }
  // canhões dos lados, faixas vermelhas e o visor vermelho na frente (nave de guerra, não de carga)
  for (const s of [-1, 1]) {
    partes.push({ geo: cil(2.6, 2.2, 12), cor: CASCO_ESC, mat: mat(s * 12.5, 5.6, 8) });
    partes.push({ geo: cil(0.8, 9, 8), cor: PAINEL, mat: mat(s * 12.5, 6.2, 12.5, PI / 2) });
    partes.push({ geo: cil(1.1, 1, 8), cor: '#ff3b3b', mat: mat(s * 12.5, 6.2, 17.2, PI / 2), luz: [1.6, 2] });
    partes.push({ geo: caixa(1.5, 0.4, 13), cor: '#d8303a', mat: mat(s * 11, 4.62, -6.5) });
  }
  partes.push({ geo: caixa(11, 1.3, 1), cor: '#ff2a2a', mat: mat(0, 1.2, 17.3), luz: [2, 1.6] });
  for (const x of [-8, 0, 8]) {
    partes.push({ geo: cil(3.3, 5, 12), cor: PRETO, mat: mat(x, 0.5, -17.5, PI / 2) });
    partes.push({ geo: cil(2.4, 0.6, 12), cor: '#ffc070', mat: mat(x, 0.5, -20.2, PI / 2), luz: [1.5] });
  }
  // portas: cada uma gira na beirada de fora (dobradiça)
  const porta = juntar([
    { geo: caixa(6.2, 0.9, 9.4), cor: CASCO_ESC, mat: mat(-3.1, 0, 0) },
    { geo: caixa(1.2, 0.95, 9.4), cor: AMARELO, mat: mat(-2, 0, 0) },
  ]);
  // a bomba (bico para a frente, aletas atrás e a luz vermelha em cima)
  const bomba = juntar([
    { geo: bola(3.6, 14, 10), cor: '#4b3a28', mat: mat(0, 0, 0, 0, 0, 0, [1, 1, 1.15]) },
    { geo: new THREE.TorusGeometry(3.7, 0.5, 6, 20), cor: AMBAR, mat: mat(0, 0, 0.8), luz: [0.6, 1.5] },
    { geo: caixa(0.4, 3.2, 2.8), cor: '#a87a3c', mat: mat(0, 0, -4) },
    { geo: caixa(3.2, 0.4, 2.8), cor: '#a87a3c', mat: mat(0, 0, -4) },
    { geo: bola(1.1, 8, 6), cor: '#ff3b3b', mat: mat(0, 3.4, 0.5), luz: [1, 3.5] },
  ]);
  const chamas = formaDasChamas([[-8, 0.5, -20.4], [0, 0.5, -20.4], [8, 0.5, -20.4]], 2.4, 10);
  chamas.translate(0, 0, 20.4);
  bombardeiroPronto = { corpo: juntar(partes), porta, bomba, chamas };
  return bombardeiroPronto;
}

export function criarBombardeiro() {
  const f = formasDoBombardeiro();
  const corpoMat = materialDoCorpo({ metalness: 0.7, roughness: 0.34, envMapIntensity: 1.15 });
  const u = corpoMat.userData.u;
  const raiz = new THREE.Group();
  raiz.add(new THREE.Mesh(f.corpo, corpoMat));
  const portas = [-1, 1].map((s) => {
    const eixo = new THREE.Group();
    eixo.position.set(s * 6.1, 4.95, 6.5);
    const p = new THREE.Mesh(f.porta, corpoMat);
    if (s < 0) p.scale.x = -1;
    eixo.add(p);
    raiz.add(eixo);
    return eixo;
  });
  const bomba = new THREE.Mesh(f.bomba, corpoMat);
  raiz.add(bomba);
  const chamas = new THREE.Mesh(f.chamas, materialDeChama('#ffa040'));
  chamas.position.z = -20.4;
  raiz.add(chamas);
  const m = { raiz, materiais: { corpo: corpoMat }, u, formaDosPedacos: f.corpo };
  let recarga = 0;
  let kAntes = -1;
  let porta = 0;
  m.animar = (n, t, k, c) => {
    if (kAntes > 0.5 && k < 0) recarga = 0.9; // a bomba saiu: a próxima vem daqui a pouco
    kAntes = k;
    recarga = Math.max(0, recarga - c.dt);
    const a = k >= 0 ? k : 0;
    porta += (suave(entre01(0, 0.4, a)) - porta) * Math.min(1, c.dt * (a > 0 ? 30 : 7));
    for (let i = 0; i < 2; i++) portas[i].rotation.z = (i ? 1 : -1) * -porta * 1.9;
    const sobe = suave(entre01(0.2, 0.7, a));
    const rola = suave(entre01(0.65, 1, a));
    bomba.visible = recarga <= 0 || a > 0;
    bomba.position.set(0, 0.8 + 8.2 * sobe - 2.5 * rola, 6.5 + 12 * rola);
    bomba.rotation.x = rola * 0.6;
    u.uAviso.value = a > 0 ? (Math.sin(t * (12 + 30 * a)) > 0 ? 3 : 0.3) : 0;
    u.uBrilho.value = 0.9 + 0.3 * Math.sin(t * 3 + n.i);
    raiz.rotation.x = Math.sin(t * 1.3 + n.i) * 0.03;
    chamas.scale.set(1, 1, 0.8 + 0.25 * Math.sin(t * 43 + n.i) + 0.12 * Math.sin(t * 67));
  };
  m.reiniciar = () => { recarga = 0; kAntes = -1; porta = 0; };
  m.brilhar = (n, t, k, B) => {
    for (const x of [-8, 0, 8]) B.em(raiz, x, 0.5, -22.5, 13, COR_BOMBARDEIRO.motor, 0.6);
    const pisca = Math.floor(t * 2 + n.i * 0.5) % 2 === 0;
    for (const s of [-1, 1]) B.em(raiz, s * 21.5, 2.6, 15, 12, COR_BOMBARDEIRO.luz, (s < 0) === pisca ? 0.9 : 0.25);
    if (k >= 0 && bomba.visible) B.em(bomba, 0, 3.4, 0.5, 10 + 14 * k, COR_BOMBARDEIRO.bomba, u.uAviso.value > 1 ? 1 : 0.3);
  };
  return m;
}

/* ---------- Sentinela (índice 6) ---------- */
// Torre num disco voador, com um olho mecânico vermelho que procura a nave e dois anéis girando em volta.
// Antes do raio, os anéis giram cada vez mais rápido e o olho acende; enquanto o raio passa, tudo fica no máximo.

const COR_SENTINELA = { olho: new THREE.Color('#ff3a1a'), luz: new THREE.Color('#ff7a3c'), anel: new THREE.Color('#ff5a3c') };
let sentinelaPronta = null;
function formasDaSentinela() {
  if (sentinelaPronta) return sentinelaPronta;
  const METAL = '#5a6284';
  const ESC = '#252a40';
  const CLARO = '#a8b0d0';
  const VERMELHO = '#ff5a3c';
  const LARANJA = '#ffa04c';
  const disco = [[0, -3], [10, -3.4], [16.5, -2.2], [19, -0.2], [17.5, 1.4], [11, 2.4], [0, 2.8]].map(([r, y]) => new THREE.Vector2(r, y));
  const partes = [
    { geo: new THREE.LatheGeometry(disco, 30), cor: METAL },
    { geo: new THREE.TorusGeometry(18.6, 0.9, 6, 36), cor: CLARO, mat: mat(0, 0, 0, PI / 2, 0, 0) },
    { geo: bola(8.8, 20, 14), cor: ESC, mat: mat(0, 5.5, -1.5, 0, 0, 0, [1, 0.85, 1]) },
    { geo: bola(5.5, 14, 8), cor: CLARO, mat: mat(0, 11, -3, 0, 0, 0, [1, 0.5, 1]) },
    { geo: osso([0, 12.5, -4], [0, 20.5, -6.5], 0.6, 0.35), cor: CLARO },
    { geo: bola(1.3, 8, 6), cor: VERMELHO, mat: mat(0, 21, -6.8), luz: [2.4, 2] },
  ];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2;
    partes.push({ geo: bola(1.05, 8, 6), cor: i % 2 ? LARANJA : VERMELHO, mat: mat(18.8 * Math.cos(a), 0.4, 18.8 * Math.sin(a)), luz: [1.6, 1.8] });
  }
  for (let i = 0; i < 4; i++) {
    const a = PI / 4 + (i * PI) / 2;
    partes.push({ geo: conePara([9 * Math.cos(a), -2.5, 9 * Math.sin(a)], [16 * Math.cos(a), -12, 16 * Math.sin(a)], 1.8, 6), cor: ESC });
  }
  for (const s of [-1, 1]) partes.push({ geo: conePara([s * 6.5, 9, -2], [s * 10.5, 15.5, -5], 1.7, 6), cor: METAL });
  // o olho (gira para olhar a nave)
  const olho = juntar([
    { geo: new THREE.TorusGeometry(5.6, 1.3, 8, 24), cor: CLARO, mat: mat(0, 0, 6.4) },
    { geo: bola(5.3, 16, 12), cor: ESC, mat: mat(0, 0, 4.6) },
    { geo: bola(3.9, 18, 10), cor: '#ff2a14', mat: mat(0, 0, 9.1, 0, 0, 0, [1, 1, 0.35]), luz: [1.8, 3.4] },
    { geo: bola(1.5, 10, 8), cor: '#200505', mat: mat(0, 0, 10.4, 0, 0, 0, [1, 1, 0.4]) },
  ]);
  // dois anéis com pedaços acesos (giram em volta da torre)
  const anel = (raio, grossura, pedacos, corPedaco) => {
    const p = [{ geo: new THREE.TorusGeometry(raio, grossura, 6, 48), cor: METAL }];
    for (let i = 0; i < pedacos; i++) {
      const a = (i / pedacos) * PI * 2;
      p.push({ geo: caixa(3.2, 1.9, 1.9), cor: corPedaco, mat: mat(raio * Math.cos(a), raio * Math.sin(a), 0, 0, 0, a), luz: [0.7, 3] });
    }
    return juntar(p);
  };
  sentinelaPronta = { corpo: juntar(partes), olho, anelA: anel(22.5, 0.85, 6, VERMELHO), anelB: anel(19, 0.75, 4, LARANJA) };
  return sentinelaPronta;
}

export function criarSentinela() {
  const f = formasDaSentinela();
  const corpoMat = materialDoCorpo({ metalness: 0.75, roughness: 0.26, envMapIntensity: 1.3 });
  const u = corpoMat.userData.u;
  const raiz = new THREE.Group();
  raiz.add(new THREE.Mesh(f.corpo, corpoMat));
  const olho = new THREE.Group();
  olho.rotation.order = 'YXZ'; // vira para o lado e depois inclina para cima
  olho.position.set(0, 6, 1);
  olho.add(new THREE.Mesh(f.olho, corpoMat));
  raiz.add(olho);
  const aneis = [[f.anelA, 1.25, 0, 0], [f.anelB, 0.35, 0, 0.9]].map(([geo, rx, ry, rz]) => {
    const g = new THREE.Group();
    g.position.set(0, 6, -1);
    g.rotation.set(rx, ry, rz);
    const malha = new THREE.Mesh(geo, corpoMat);
    g.add(malha);
    raiz.add(g);
    return malha;
  });
  const m = { raiz, materiais: { corpo: corpoMat }, u, formaDosPedacos: f.corpo, extrasDosPedacos: [f.anelA] };
  let giro = 0;
  let olhar = 0;
  m.animar = (n, t, k, c) => {
    const raio = n.ataque && n.ataque.fase === 'raio';
    const forca = raio ? 1 : k >= 0 ? k : 0;
    giro += (1.6 + 30 * forca * forca) * c.dt;
    aneis[0].rotation.z = giro;
    aneis[1].rotation.z = -giro * 1.35;
    const alvo = L.clamp(Math.atan2(c.jx - c.x, Math.max(40, L.Y_JOGADOR - c.y)) * 0.9, -0.75, 0.75);
    olhar += (alvo - olhar) * Math.min(1, c.dt * 5);
    olho.rotation.set(-0.45 + Math.sin(t * 1.7 + n.i) * 0.05, olhar, 0);
    u.uAviso.value = forca * 3.4 * (raio ? 1 + 0.3 * Math.sin(t * 50) : 1);
    u.uBrilho.value = 0.85 + 0.3 * Math.sin(t * 4 + n.i);
  };
  m.brilhar = (n, t, k, B) => {
    const raio = n.ataque && n.ataque.fase === 'raio';
    const forca = raio ? 1 : k >= 0 ? k : 0;
    B.em(olho, 0, 0, 10, 14 + 26 * forca, COR_SENTINELA.olho, 0.45 + 0.7 * forca);
    if (B.nivel <= 1) B.em(raiz, 0, 21, -6.8, 10, COR_SENTINELA.luz, 0.6);
    if (forca > 0.3) B.em(raiz, 0, 6, -1, 64 * forca, COR_SENTINELA.anel, 0.2 * forca);
  };
  return m;
}

/* ---------- Parasita (índice 7) e os filhotes ---------- */
// Bolha viva e transparente; dentro, o miolo enrugado com olhos amarelos e dois filhotes nadando. Cinco
// tentáculos com ganchos balançam embaixo. Antes do tiro, a bolha pulsa forte. Derrubada, a bolha estoura e os dois
// filhotes de dentro escapam (são os filhotes do motor, desenhados com o modelo de filhote).

const COR_PARASITA = { olho: new THREE.Color('#ffd21f'), bolha: new THREE.Color('#ff5a8a') };
let bordaRosa = null;
function materialDaBorda() {
  if (!bordaRosa) bordaRosa = materialDeEscudo('#ff6a9a', { hex: false, forca: 0.75 });
  return bordaRosa;
}

let parasitaPronto = null;
function formasDoParasita() {
  if (parasitaPronto) return parasitaPronto;
  const ROSA_ESC = '#a3345e';
  const ROSA_CLARO = '#ffc2d6';
  const AMARELO = '#ffd21f';
  const DENTE = '#fff4e8';
  const VINHO = '#5a1030';
  const partes = [
    { geo: bolaEnrugada(7.2, 0.13), cor: ROSA_ESC, mat: mat(0, 1.5, 0) },
  ];
  for (const s of [-1, 1]) {
    partes.push({ geo: bola(2.1, 10, 8), cor: AMARELO, mat: mat(s * 2.9, 4.2, 5.9, 0, 0, s * 0.42, [1.45, 0.7, 0.75]), luz: [2.8, 2.4] });
    partes.push({ geo: caixa(0.45, 1.5, 0.4), cor: '#200008', mat: mat(s * 2.7, 4.2, 7.4, 0, 0, s * 0.3) });
    partes.push({ geo: caixa(4, 1.1, 1.4), cor: VINHO, mat: mat(s * 3, 6.1, 6, 0.3, 0, s * 0.5) });
  }
  partes.push({ geo: caixa(6.4, 1.6, 1), cor: '#2a0412', mat: mat(0, 0.6, 6.9) }); // boca
  for (let j = 0; j < 6; j++) {
    const x = -2.75 + j * 1.1;
    const presa = j === 0 || j === 5;
    partes.push({ geo: conePara([x, 1.3, 7], [x, presa ? -1.6 : -0.6, 7.3], presa ? 0.55 : 0.42, 4), cor: DENTE });
  }
  // tentáculos com ganchos (balançam: o atributo aOnda)
  for (let j = 0; j < 5; j++) {
    const a = -1.1 + j * 0.55;
    const s = Math.sin(a);
    const raiz = [12.4 * s, -7.5, 1.5 + 9 * Math.cos(a)];
    const meio = [raiz[0] + s * 4, raiz[1] - 4.5, raiz[2] + 4];
    const meio2 = [raiz[0] + s * 8, raiz[1] - 7, raiz[2] + 9];
    const ponta = [raiz[0] + s * 10.5, raiz[1] - 7.5, raiz[2] + 14];
    const onda = ondaAoLongo(raiz, ponta, 3.4, j * 1.37);
    partes.push({ geo: tubo([raiz, meio, meio2, ponta], 1.5, 0.45, 6, 12), cor: ROSA_ESC, onda });
    partes.push({ geo: conePara(ponta, [ponta[0], ponta[1] + 1.8, ponta[2] + 2.2], 0.6, 4), cor: DENTE, onda: [3.4, j * 1.37] });
  }
  // veias na bolha
  const veias = [];
  for (let j = 0; j < 4; j++) {
    const a = j * 1.6;
    const pts = [];
    for (let i = 0; i <= 4; i++) {
      const th = 0.5 + i * 0.5;
      const ph = a + i * 0.35;
      pts.push([16.4 * Math.sin(th) * Math.cos(ph), 16.4 * Math.cos(th), 16.4 * Math.sin(th) * Math.sin(ph)]);
    }
    veias.push({ geo: tubo(pts, 0.4, 0.25, 4, 10), cor: '#c0406a', luz: [0.4, 1.2] });
  }
  const bebe = juntar([
    { geo: bola(3.3, 12, 9), cor: ROSA_CLARO },
    { geo: bola(0.9, 6, 5), cor: AMARELO, mat: mat(-1.2, 1, 2.8), luz: [2.6, 1] },
    { geo: bola(0.9, 6, 5), cor: AMARELO, mat: mat(1.2, 1, 2.8), luz: [2.6, 1] },
  ]);
  parasitaPronto = { corpo: juntar(partes), veias: juntar(veias), bebe, bolha: bola(16.5, 30, 22), borda: bola(16.9, 30, 22) };
  return parasitaPronto;
}

export function criarParasita() {
  const f = formasDoParasita();
  const corpoMat = materialDoCorpo({ metalness: 0.1, roughness: 0.4, envMapIntensity: 0.8 });
  const u = corpoMat.userData.u;
  const raiz = new THREE.Group();
  raiz.add(new THREE.Mesh(f.corpo, corpoMat));
  const bebes = [0, 1].map(() => {
    const b = new THREE.Mesh(f.bebe, corpoMat);
    raiz.add(b);
    return b;
  });
  const bolha = new THREE.Group();
  const membranaMat = new THREE.MeshStandardMaterial({
    color: '#ff7aa4', transparent: true, opacity: 0.2, emissive: '#ff3a7a', emissiveIntensity: 0.25, roughness: 0.12, metalness: 0,
    envMapIntensity: 1.5, depthWrite: false,
  });
  const membrana = new THREE.Mesh(f.bolha, membranaMat);
  membrana.renderOrder = 2;
  const borda = new THREE.Mesh(f.borda, materialDaBorda());
  borda.renderOrder = 3;
  bolha.add(new THREE.Mesh(f.veias, corpoMat), membrana, borda);
  raiz.add(bolha);
  const m = { raiz, materiais: { corpo: corpoMat, membrana: membranaMat }, u, formaDosPedacos: f.corpo };
  // a elite (etapa D): a pele que cobre o corpo também fica dourada
  m.partesDeOuro = [(elite) => {
    membranaMat.color.set(elite ? '#ffc94a' : '#ff7aa4');
    membranaMat.emissive.set(elite ? '#ff9a1a' : '#ff3a7a');
  }];
  m.animar = (n, t, k) => {
    const fase = t + n.i * 1.21;
    const a = k >= 0 ? k : 0;
    bolha.scale.setScalar(1 + 0.035 * Math.sin(fase * 4) + 0.13 * a * Math.abs(Math.sin(t * 22)));
    for (let j = 0; j < 2; j++) {
      const th = fase * 1.7 + j * PI;
      bebes[j].position.set(9.5 * Math.cos(th), 2.5 + 3 * Math.sin(th * 1.3), 9.5 * Math.sin(th));
      bebes[j].rotation.y = -th;
    }
    u.uTempo.value = fase;
    u.uOnda.value = 1 + a * 0.8;
    u.uAviso.value = a * 3;
    u.uBrilho.value = piscar(t, n.i) ? 0.2 : 1;
    membranaMat.emissiveIntensity = 0.25 + a * 1.2 * Math.abs(Math.sin(t * 22));
  };
  m.brilhar = (n, t, k, B) => {
    const a = k >= 0 ? k : 0;
    if (B.nivel <= 1) B.em(raiz, 0, 3.6, 6.5, 16, COR_PARASITA.olho, 0.4 * u.uBrilho.value + a * 0.4);
    if (a > 0) B.em(raiz, 0, 0, 0, 40 + 40 * a, COR_PARASITA.bolha, 0.2 + 0.4 * a);
  };
  return m;
}

let filhotePronto = null;
function formasDoFilhote() {
  if (filhotePronto) return filhotePronto;
  const ROSA_CLARO = '#ffb0c8';
  const ROSA_ESC = '#a3345e';
  const AMARELO = '#ffd21f';
  const partes = [
    { geo: bola(6.5, 18, 12), cor: ROSA_CLARO, mat: mat(0, 0, 0, 0, 0, 0, [1, 0.85, 1.1]) },
    { geo: bola(3, 10, 8), cor: ROSA_ESC, mat: mat(0, 3.6, -2.5) },
  ];
  for (const s of [-1, 1]) {
    partes.push({ geo: bola(1.8, 10, 8), cor: AMARELO, mat: mat(s * 2.4, 2.4, 5.5, 0, 0, s * 0.45, [1.4, 0.66, 0.7]), luz: [2.8, 2.4] });
    partes.push({ geo: caixa(0.4, 1.3, 0.4), cor: '#200008', mat: mat(s * 2.2, 2.4, 6.8, 0, 0, s * 0.3) });
    partes.push({ geo: caixa(3, 0.9, 1.1), cor: '#7a1a40', mat: mat(s * 2.5, 4.1, 5.5, 0.3, 0, s * 0.5) }); // testa brava
    partes.push({ geo: conePara([s * 1.4, -0.6, 6.4], [s * 1.3, -2.8, 6.8], 0.5, 4), cor: '#fff4e8' }); // dentinho
  }
  partes.push({ geo: caixa(4.4, 1, 0.8), cor: '#3a0418', mat: mat(0, -0.5, 6.4) }); // boca
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 3;
    const a = [x, -1.5, -5];
    const b = [x * 1.6, -2.5, -13];
    partes.push({ geo: tubo([a, [x * 1.3, -2.5, -9], b], 1.2, 0.35, 5, 8), cor: ROSA_ESC, onda: ondaAoLongo(a, b, 2.6, j * 2.1) });
  }
  filhotePronto = { corpo: juntar(partes), borda: bola(8.4, 20, 14) };
  return filhotePronto;
}

export function criarFilhote() {
  const f = formasDoFilhote();
  const corpoMat = materialDoCorpo({ metalness: 0.1, roughness: 0.45, envMapIntensity: 0.8 });
  const u = corpoMat.userData.u;
  const raiz = new THREE.Group();
  const corpo = new THREE.Group(); // nada de um lado para o outro
  corpo.rotation.order = 'YXZ';
  corpo.rotation.x = -0.35; // a cara virada para a câmera
  const borda = new THREE.Mesh(f.borda, materialDaBorda());
  borda.renderOrder = 3;
  corpo.add(new THREE.Mesh(f.corpo, corpoMat), borda);
  raiz.add(corpo);
  const m = { raiz, materiais: { corpo: corpoMat }, u, formaDosPedacos: f.corpo };
  m.animar = (n, t, k) => {
    const fase = t * 1.4 + n.i * 2.3;
    u.uTempo.value = fase * 1.6;
    u.uOnda.value = 1.4;
    u.uAviso.value = k >= 0 ? k * 3 : 0;
    corpo.rotation.y = Math.sin(fase * 3) * 0.25;
    corpo.rotation.x = -0.35;
    borda.scale.setScalar(1 + 0.05 * Math.sin(fase * 6));
  };
  m.brilhar = (n, t, k, B) => {
    if (B.nivel <= 1) B.em(raiz, 0, 2.4, 6, 12, COR_PARASITA.olho, 0.4 + (k >= 0 ? k * 0.5 : 0));
  };
  return m;
}

/* ---------- Crânio (índice 8) ---------- */
// Caveira de metal com chifres e chamas saindo dos olhos. A mandíbula bate de leve; antes do leque, ela abre e a boca
// acende por dentro.

const COR_CRANIO = { chama: new THREE.Color('#ff7a20'), boca: new THREE.Color('#ff4a1a') };
let cranioPronto = null;
function formasDoCranio() {
  if (cranioPronto) return cranioPronto;
  const OSSO = '#e6dac0';
  const OSSO_ESC = '#a39374';
  const CHIFRE = '#5e5038';
  const DENTE = '#fff6e0';
  const FUNDO = '#160e08';
  const METAL = '#c9ccd6';
  const partes = [
    { geo: bola(12.2, 26, 18), cor: OSSO, mat: mat(0, 4.5, -1.5, 0, 0, 0, [1, 0.9, 1.08]) },
    { geo: cone(1.9, 3.6, 3), cor: FUNDO, mat: mat(0, 0.6, 11.4, PI, 0, 0) }, // nariz
    { geo: bola(7.5, 16, 10), cor: OSSO, mat: mat(0, -1.5, 6.5, 0, 0, 0, [1, 0.55, 0.9]) },
    { geo: bola(5.5, 14, 8), cor: '#ff3a1a', mat: mat(0, -3.8, 5.5, 0, 0, 0, [1, 0.5, 0.8]), luz: [0.1, 3.4] }, // boca por dentro
  ];
  for (const s of [-1, 1]) {
    partes.push({ geo: caixa(8, 2.2, 3), cor: OSSO_ESC, mat: mat(s * 4.2, 8.4, 9.6, 0.2, 0, s * 0.32) }); // testa brava
    partes.push({ geo: bola(3.7, 14, 10), cor: FUNDO, mat: mat(s * 4.4, 4.6, 9.4, 0, 0, 0, [1, 0.95, 0.75]) }); // buraco do olho
    partes.push({ geo: bola(2.1, 10, 8), cor: '#ff7a20', mat: mat(s * 4.4, 4.6, 10.6), luz: [3, 2.5] }); // fogo no olho
    partes.push({ geo: bola(3.4, 10, 8), cor: OSSO_ESC, mat: mat(s * 7.6, 0.5, 6.5, 0, 0, 0, [1, 0.7, 1.1]) }); // maçã do rosto
    partes.push({ geo: tubo([[s * 8.5, 9, -1], [s * 14, 13.5, -4], [s * 16, 19.5, -9], [s * 13.5, 23, -14]], 2.5, 0.3, 7, 14), cor: CHIFRE });
  }
  for (let i = 0; i < 8; i++) {
    const x = -5.25 + i * 1.5;
    partes.push({ geo: caixa(1.35, 2.6, 1.3), cor: DENTE, mat: mat(x, -3.6, 11.6 - x * x * 0.045) });
  }
  for (let i = 0; i < 6; i++) partes.push({ geo: bola(0.8, 6, 5), cor: METAL, mat: mat(0, 15.4 - i * 0.1, 5 - i * 2.6) }); // rebites
  partes.push({ geo: tubo([[-3, 14.5, 4], [-5, 13, 0], [-4, 12, -5]], 0.4, 0.25, 4, 8), cor: OSSO_ESC }); // rachadura
  const contorno = [[-7.5, 0], [-7, 6], [-4.5, 11], [0, 12.5], [4.5, 11], [7, 6], [7.5, 0], [5, 0], [4.8, 5.5], [2.8, 9], [0, 10], [-2.8, 9], [-4.8, 5.5], [-5, 0]];
  const mandibula = [
    { geo: placa(contorno, 3.2, 0.8), cor: OSSO, mat: mat(0, -2, 1) },
    { geo: bola(3, 10, 8), cor: OSSO, mat: mat(0, -2.5, 12.5, 0, 0, 0, [1.2, 0.7, 0.8]) },
  ];
  for (let i = 0; i < 7; i++) {
    const x = -4.5 + i * 1.5;
    mandibula.push({ geo: caixa(1.3, 2.2, 1.2), cor: DENTE, mat: mat(x, -0.3, 1 + 10.8 - x * x * 0.05) });
  }
  const chamas = juntar([-1, 1].map((s) => ({ geo: new THREE.ConeGeometry(2.4, 10, 8, 1, true), cor: '#ffffff', mat: mat(s * 4.4, 9.2, 7.5, -0.55, 0, 0) })));
  chamas.translate(0, -4.9, -10.1); // a base das chamas no zero (para crescer saindo do olho)
  cranioPronto = { corpo: juntar(partes), mandibula: juntar(mandibula), chamas };
  return cranioPronto;
}

export function criarCranio() {
  const f = formasDoCranio();
  const corpoMat = materialDoCorpo({ metalness: 0.62, roughness: 0.32, envMapIntensity: 1.2 });
  const u = corpoMat.userData.u;
  const raiz = new THREE.Group();
  raiz.add(new THREE.Mesh(f.corpo, corpoMat));
  const queixo = new THREE.Group();
  queixo.position.set(0, -3.6, -1);
  queixo.add(new THREE.Mesh(f.mandibula, corpoMat));
  raiz.add(queixo);
  const chamas = new THREE.Mesh(f.chamas, materialDeChama('#ff7a24'));
  chamas.position.set(0, 4.9, 10.1);
  raiz.add(chamas);
  const m = { raiz, materiais: { corpo: corpoMat }, u, formaDosPedacos: f.corpo, extrasDosPedacos: [f.mandibula] };
  m.animar = (n, t, k) => {
    const fase = t + n.i * 0.83;
    const abre = k >= 0 ? suave(k) : 0;
    queixo.rotation.x = 0.05 + 0.05 * Math.abs(Math.sin(fase * 8)) + abre * 0.72;
    chamas.scale.set(1, 0.85 + 0.25 * Math.sin(t * 31 + n.i) + 0.15 * Math.sin(t * 53) + abre * 0.4, 1);
    u.uAviso.value = abre * 3.5;
    u.uBrilho.value = 1 + 0.25 * Math.sin(t * 17 + n.i);
    raiz.rotation.x = -0.22 + Math.sin(fase * 1.6) * 0.05 - abre * 0.1;
  };
  m.brilhar = (n, t, k, B) => {
    const abre = k >= 0 ? k : 0;
    for (const s of [-1, 1]) B.em(raiz, s * 4.4, 7, 9.5, 18 + 6 * abre, COR_CRANIO.chama, 0.6 + 0.15 * Math.sin(t * 23 + s));
    if (abre > 0) B.em(raiz, 0, -4.5, 11, 14 + 30 * abre, COR_CRANIO.boca, 0.3 + abre * 0.8);
  };
  return m;
}

/* ---------- Olho (índice 9) ---------- */
// Globo com veias, numa casca blindada com espinhos e pálpebras bravas; quatro tentáculos balançam atrás. A íris
// segue a nave do jogador. Antes do tiro guiado, a pupila (fina, como de gato) dilata e acende.

const COR_OLHO = { iris: new THREE.Color('#c8f03c') };
let escleraMat = null;
function materialDaEsclera() {
  if (escleraMat) return escleraMat;
  const r = (() => {
    let s = 9;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  })();
  const mapa = texturaDeCanvas(256, 128, (g, w, h) => {
    g.fillStyle = '#f2efe2';
    g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0.75, 'rgba(255,120,120,.35)');
    gr.addColorStop(0.25, 'rgba(255,255,255,0)');
    g.fillStyle = 'rgba(255,150,150,.18)';
    g.fillRect(w * 0.5, 0, w * 0.5, h);
    // veias: saem de trás (u = 0,75) e vão para a frente (u = 0,25), cada vez mais finas
    g.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      let x = w * 0.75 + (r() - 0.5) * 40;
      let y = h * (0.15 + r() * 0.7);
      const dir = r() < 0.5 ? -1 : 1;
      let larg = 2.2;
      g.strokeStyle = r() < 0.4 ? '#c01818' : '#d83030';
      for (let k = 0; k < 9; k++) {
        const nx = x + dir * (6 + r() * 8);
        const ny = y + (r() - 0.5) * 12;
        g.lineWidth = larg;
        g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
        x = nx; y = ny;
        larg *= 0.8;
      }
    }
  });
  escleraMat = new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.22, metalness: 0, envMapIntensity: 0.9, emissive: '#3a2a24', emissiveIntensity: 0.3 });
  return escleraMat;
}

let olhoPronto = null;
function formasDoOlho() {
  if (olhoPronto) return olhoPronto;
  const CASCA = '#3c4a24';
  const CASCA_ESC = '#1c2410';
  const ESPINHO = '#7a8a40';
  const TENTACULO = '#8a2a4a';
  const PALPEBRA = '#4a5a2c';
  const casca = new THREE.SphereGeometry(14.6, 22, 14, PI, PI, 0, PI); // a metade de trás (aberta para a frente)
  const partes = [
    { geo: casca, cor: CASCA, mat: mat(0, 0, -0.5, 0, 0, 0, [1.05, 1, 1]) },
    { geo: new THREE.TorusGeometry(14.4, 1.4, 8, 30), cor: CASCA_ESC, mat: mat(0, 0, -0.3) },
  ];
  for (const [x, y, z] of [[0, 1, -0.35], [-0.75, 0.65, -0.3], [0.75, 0.65, -0.3], [-1, 0.05, -0.45], [1, 0.05, -0.45]]) {
    const d = new THREE.Vector3(x, y, z).normalize();
    partes.push({ geo: conePara([d.x * 13, d.y * 13, d.z * 13 - 0.5], [d.x * 22, d.y * 22, d.z * 22 - 0.5], 2, 6), cor: ESPINHO });
  }
  for (const s of [-1, 1]) {
    // testa brava: desce no meio, por cima do olho
    partes.push({ geo: tubo([[s * 0.6, 8.6, 9.8], [s * 4.8, 10.8, 7.4], [s * 8.6, 10.2, 4.6], [s * 10.8, 9, 0.5]], 2.4, 1.3, 8, 14), cor: PALPEBRA });
  }
  for (const [x, z, fase] of [[-6, -4, 0], [6, -4, 1.7], [-11, -1, 3.1], [11, -1, 4.4]]) {
    const raiz = [x, -10, z];
    const ponta = [x * 1.7, -14, z - 15];
    partes.push({
      geo: tubo([raiz, [x * 1.25, -14, z - 4], [x * 1.5, -13, z - 10], ponta], 1.9, 0.4, 6, 14), cor: TENTACULO,
      onda: ondaAoLongo(raiz, ponta, 4, fase),
    });
  }
  const iris = new THREE.SphereGeometry(12.56, 28, 8, 0, PI * 2, 0, 0.6);
  iris.rotateX(PI / 2);
  const anelDaIris = new THREE.SphereGeometry(12.5, 28, 8, 0, PI * 2, 0, 0.68);
  anelDaIris.rotateX(PI / 2);
  const globo = juntar([
    { geo: anelDaIris, cor: '#2a4010' },
    { geo: iris, cor: '#a8e01a', luz: [1.4, 3] },
    { geo: bola(1, 8, 6), cor: '#ffffff', mat: mat(-2.6, 3, 12.1), luz: [1.5] },
  ]);
  olhoPronto = { corpo: juntar(partes), globo, esclera: bola(12.4, 32, 24), pupila: bola(3.7, 16, 10) };
  return olhoPronto;
}

export function criarOlho() {
  const f = formasDoOlho();
  const corpoMat = materialDoCorpo({ metalness: 0.45, roughness: 0.38, envMapIntensity: 1 });
  const u = corpoMat.userData.u;
  const raiz = new THREE.Group();
  raiz.add(new THREE.Mesh(f.corpo, corpoMat));
  const globo = new THREE.Group();
  globo.rotation.order = 'YXZ';
  const esclera = new THREE.Mesh(f.esclera, materialDaEsclera());
  esclera.rotation.y = 0; // a frente da textura (u = 0,25) fica em +Z
  const pupilaMat = new THREE.MeshStandardMaterial({ color: '#050804', roughness: 0.1, metalness: 0, emissive: '#c8f03c', emissiveIntensity: 0 });
  const pupila = new THREE.Mesh(f.pupila, pupilaMat);
  pupila.position.z = 12.65;
  globo.add(esclera, new THREE.Mesh(f.globo, corpoMat), pupila);
  raiz.add(globo);
  const m = { raiz, materiais: { corpo: corpoMat }, u, formaDosPedacos: f.corpo, extrasDosPedacos: [f.globo] };
  let olhar = 0;
  m.animar = (n, t, k, c) => {
    const fase = t + n.i * 1.05;
    const a = k >= 0 ? suave(k) : 0;
    const alvo = L.clamp(Math.atan2(c.jx - c.x, Math.max(40, L.Y_JOGADOR - c.y)) * 0.95, -0.85, 0.85);
    olhar += (alvo - olhar) * Math.min(1, c.dt * 6);
    globo.rotation.set(-0.42 + Math.sin(fase * 1.3) * 0.06, olhar, 0);
    const pisca = piscar(t, n.i) && a === 0;
    pupila.scale.set(0.3 + 0.85 * a, pisca ? 0.15 : 1.25 + 0.2 * a, 0.25);
    pupilaMat.emissiveIntensity = a * 2.5;
    u.uTempo.value = fase;
    u.uOnda.value = 1;
    u.uAviso.value = a * 3;
    u.uBrilho.value = pisca ? 0.3 : 1;
  };
  m.brilhar = (n, t, k, B) => {
    const a = k >= 0 ? k : 0;
    B.em(pupila, 0, 0, 0.5, 10 + 26 * a, COR_OLHO.iris, 0.25 + a * 0.9);
  };
  return m;
}

/* ---------- todos ---------- */

const FABRICAS = [criarCaca, criarVespa, criarLamina, criarDevorador, criarBombardeiro, criarAranha, criarSentinela, criarParasita, criarCranio, criarOlho];

// Modelo do monstro `tipo` (posição em INIMIGOS); `filhote`: o filhote do parasita. Os filhotes dos chefões (os
// caças da Nave-mãe e as aranhas da Rainha) usam o modelo do monstro deles, menor (tamanhoDoFilhote).
export function criarMonstro(tipo, filhote = false) {
  if (filhote && tipo === PARASITA) return criarFilhote();
  return (FABRICAS[tipo] || criarCaca)();
}
const PARASITA = 7;

// Tamanho de cada monstro na tela (os modelos são feitos em px do campo; o desenho 2D tinha uns 50 px de largura).
export const TAMANHO_MONSTRO = [0.86, 0.88, 0.8, 1.25, 1.08, 0.8, 0.86, 1.25, 1.42, 1.32];
export const TAMANHO_FILHOTE = 1.3;
// tamanho de um filhote na tela: o do parasita, ou o monstro do chefão (caça ou aranha) com 60% do tamanho
export const tamanhoDoFilhote = (tipo) => (tipo === PARASITA ? TAMANHO_FILHOTE : (TAMANHO_MONSTRO[tipo] || 1) * 0.6);
