// As 5 naves do hangar em 3D (etapa B do plano 3D, issue #32), com as cores escolhidas no hangar (CORES_NAVE):
// Falcão (a de sempre), Flecha (comprida, asas bem para trás), Guardiã (arredondada, com o anel de escudo), Rajada
// (asas para a frente e dois canhões grandes nas pontas) e Cometa (asa em delta com aletas).
// O bico fica para cima da tela (-Z) e os motores para baixo (+Z). Medidas em px do campo (como os monstros).
import * as THREE from '../../vendor/three-r170/three.module.min.js';
import { juntar, mat, bola, caixa, placa, materialDoCorpo } from './modelos.js?v=20';

const PI = Math.PI;
const cor = (hex) => new THREE.Color(hex);
const clarear = (hex, k) => cor(hex).lerp(new THREE.Color('#ffffff'), k);
const cil = (r, comp, lados = 12, rFim = r) => new THREE.CylinderGeometry(rFim, r, comp, lados);
const perfilDe = (pontos) => pontos.map(([r, z]) => new THREE.Vector2(r, z));
// casco de revolução ao longo de Z (bico em z negativo), um pouco achatado
const casco = (pontos, achatar = 0.72) => ({ geo: new THREE.LatheGeometry(perfilDe(pontos), 18), mat: mat(0, 0, 0, PI / 2, 0, 0, [1, 1, achatar]) });

let cabineMat = null;
function materialDaCabine() {
  if (!cabineMat) {
    cabineMat = new THREE.MeshStandardMaterial({ color: '#59d8ff', emissive: '#0a5a7a', emissiveIntensity: 1.1, metalness: 0.2, roughness: 0.06, envMapIntensity: 1.5 });
  }
  return cabineMat;
}

let chamaMat = null;
function materialDaChama() {
  if (!chamaMat) {
    chamaMat = new THREE.MeshBasicMaterial({
      color: '#ffb347', vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false,
      toneMapped: false, side: THREE.DoubleSide,
    });
  }
  return chamaMat;
}

// Cada nave: as partes do casco (com as cores da escolha), a cabine, os bocais dos motores (as chamas saem deles)
// e as luzes das pontas das asas.
const DESENHOS = {
  // Falcão: asas para trás, dois motores e canhões nas asas.
  padrao(c) {
    const partes = [
      { ...casco([[0, -30], [2.6, -27], [5.8, -16], [7.6, -2], [7.4, 10], [6, 19], [0.5, 22]]), cor: c.casco },
      { geo: caixa(2.6, 1, 28), cor: c.faixa, mat: mat(0, 5.1, 3) },
    ];
    for (const s of [-1, 1]) {
      partes.push({ geo: placa([[0, -6], [26, 12], [28.5, 20], [17, 20], [0, 14]], 3.4, 0.7), cor: c.asa, mat: mat(s * 5, 0.6, 0, 0, 0, 0, [s, 1, 1]) });
      partes.push({ geo: caixa(14, 0.6, 3), cor: c.asaEscura, mat: mat(s * 16, 2.7, 11, 0, s * -0.6, 0) });
      partes.push({ geo: caixa(2.4, 2.4, 11), cor: c.faixa, mat: mat(s * 31.5, 1.6, 15.5) });
      partes.push({ geo: cil(3, 10, 12, 3.6), cor: c.asaEscura, mat: mat(s * 6.5, 0, 21, PI / 2) });
      partes.push({ geo: cil(2.2, 1, 12), cor: '#ffcf8a', mat: mat(s * 6.5, 0, 26.2, PI / 2), luz: [1.2] });
      partes.push({ geo: cil(0.8, 9, 6), cor: '#d8deea', mat: mat(s * 12, 2.6, -4, PI / 2) });
    }
    return { partes, cabine: [0, 4.3, -10, 0.85, 0.68, 1.7, 5], motores: [[-6.5, 0, 26], [6.5, 0, 26]], chama: [2.8, 16], pontas: [[-31.5, 1.6, 15.5], [31.5, 1.6, 15.5]] };
  },
  // Flecha: comprida e fina, asas bem para trás e um motor só (mais rápida).
  flecha(c) {
    const partes = [
      { ...casco([[0, -36], [2.2, -32], [4.6, -20], [5.8, -6], [5.8, 12], [5, 22], [3.2, 26]]), cor: c.casco },
      { geo: caixa(2.4, 1, 30), cor: c.faixa, mat: mat(0, 4.3, 6) },
      { geo: cil(4.6, 9, 14, 4), cor: c.asaEscura, mat: mat(0, 0, 26, PI / 2) },
      { geo: cil(3.4, 1, 14), cor: '#ffcf8a', mat: mat(0, 0, 30.6, PI / 2), luz: [1.2] },
    ];
    for (const s of [-1, 1]) {
      partes.push({ geo: placa([[3, -4], [22, 20], [23, 28], [3, 21]], 1.8, 0.6), cor: c.asa, mat: mat(0, 0.6, 0, 0, 0, 0, [s, 1, 1]) });
      partes.push({ geo: caixa(12, 0.5, 2.2), cor: c.asaEscura, mat: mat(s * 12, 1.6, 11, 0, s * -0.85, 0) });
      partes.push({ geo: caixa(2, 2, 9), cor: c.faixa, mat: mat(s * 22.5, 0.8, 24) });
      partes.push({ geo: placa([[2, -22], [9, -16], [9, -13], [2, -15]], 1.2, 0.4), cor: c.asaClara, mat: mat(0, 0.8, 0, 0, 0, 0, [s, 1, 1]) });
    }
    return { partes, cabine: [0, 3.6, -14, 0.75, 0.6, 2.2, 4], motores: [[0, 0, 30.5]], chama: [3.6, 20], pontas: [[-22.5, 0.8, 28], [22.5, 0.8, 28]] };
  },
  // Guardiã: arredondada, com o anel de escudo em volta (começa com escudo).
  guardia(c) {
    const partes = [
      { geo: bola(1, 24, 16), cor: c.casco, mat: mat(0, 0, 0, 0, 0, 0, [12.5, 6.5, 25]) },
      { geo: cil(5.2, 1, 18), cor: c.faixa, mat: mat(0, 5.4, 12) },
      { geo: new THREE.TorusGeometry(27, 1.1, 6, 48), cor: '#7f9bff', mat: mat(0, 0.5, 2, PI / 2, 0, 0), luz: [1.3] },
    ];
    for (const s of [-1, 1]) {
      partes.push({ geo: placa([[10, 0], [24, 10], [23, 19], [10, 16]], 1.8, 0.6), cor: c.asa, mat: mat(0, 0.4, 0, 0, 0, 0, [s, 1, 1]) });
      partes.push({ geo: caixa(2, 0.5, 8), cor: c.asaEscura, mat: mat(s * 17, 1.4, 10, 0, s * -0.5, 0) });
      partes.push({ geo: cil(3.4, 8, 12, 3.8), cor: c.asaEscura, mat: mat(s * 5, -0.5, 22, PI / 2) });
      partes.push({ geo: cil(2.5, 1, 12), cor: '#ffcf8a', mat: mat(s * 5, -0.5, 26.3, PI / 2), luz: [1.2] });
      for (const z of [-14, 14]) partes.push({ geo: caixa(2, 1.2, 2), cor: '#7f9bff', mat: mat(s * 26.5, 0.5, z + 2), luz: [1.6] });
    }
    return { partes, cabine: [0, 4.4, -10, 1.05, 0.7, 1.5, 5], motores: [[-5, -0.5, 26.5], [5, -0.5, 26.5]], chama: [2.8, 14], pontas: [[-23.5, 0.6, 17], [23.5, 0.6, 17]] };
  },
  // Rajada: asas para a frente e dois canhões grandes nas pontas (atira mais rápido).
  rajada(c) {
    const partes = [
      { ...casco([[0, -30], [3, -26], [6, -14], [7, 0], [7, 14], [6.4, 22], [4, 24]]), cor: c.casco },
      { geo: placa([[-3, 6], [3, 6], [3.6, 18], [-3.6, 18]], 0.8, 0.2), cor: c.faixa, mat: mat(0, 4.6, 0) },
    ];
    for (const s of [-1, 1]) {
      partes.push({ geo: placa([[5, 10], [23, -10], [26, -4], [8, 20]], 1.8, 0.6), cor: c.asa, mat: mat(0, 0.6, 0, 0, 0, 0, [s, 1, 1]) });
      partes.push({ geo: caixa(14, 0.5, 2.4), cor: c.asaEscura, mat: mat(s * 15, 1.6, 4, 0, s * 0.75, 0) });
      partes.push({ geo: cil(2.3, 22, 12), cor: '#c9d4ff', mat: mat(s * 25.5, 0.8, -8, PI / 2) });
      partes.push({ geo: cil(3, 4, 12), cor: c.asaEscura, mat: mat(s * 25.5, 0.8, 1.5, PI / 2) });
      partes.push({ geo: cil(1.4, 1.2, 10), cor: c.faixa, mat: mat(s * 25.5, 0.8, -19.4, PI / 2), luz: [1.6] });
      partes.push({ geo: cil(3, 8, 12, 3.5), cor: c.asaEscura, mat: mat(s * 5, 0, 21, PI / 2) });
      partes.push({ geo: cil(2.2, 1, 12), cor: '#ffcf8a', mat: mat(s * 5, 0, 25.4, PI / 2), luz: [1.2] });
    }
    return { partes, cabine: [0, 4.2, -10, 0.92, 0.68, 1.7, 5], motores: [[-5, 0, 25.5], [5, 0, 25.5]], chama: [2.6, 14], pontas: [[-25.5, 3.2, 0], [25.5, 3.2, 0]] };
  },
  // Cometa: asa em delta, larga e com aletas (gasta menos energia).
  cometa(c) {
    const partes = [
      { ...casco([[0, -32], [2.6, -26], [4.4, -14], [4.6, 10], [4.2, 22], [3, 24]]), cor: c.casco },
      { geo: caixa(10, 4.6, 7), cor: c.asaEscura, mat: mat(0, 0, 22) },
      { geo: caixa(8, 3.2, 1), cor: '#ffcf8a', mat: mat(0, 0, 25.6), luz: [1.2] },
    ];
    for (const s of [-1, 1]) {
      partes.push({ geo: placa([[0, -26], [27, 22], [17, 26], [0, 18]], 1.8, 0.6), cor: c.asa, mat: mat(0, 0.4, 0, 0, 0, 0, [s, 1, 1]) });
      partes.push({ geo: caixa(16, 0.5, 2.4), cor: c.asaEscura, mat: mat(s * 10, 1.4, 4, 0, s * -1.05, 0) });
      partes.push({ geo: placa([[0, 0], [7, 9], [1.5, 12]], 1.2, 0.3), cor: c.faixa, mat: mat(s * 9, 1, 13, 0, 0, s * PI / 2) });
      partes.push({ geo: caixa(2.2, 2, 6), cor: c.faixa, mat: mat(s * 24, 0.8, 21) });
    }
    return { partes, cabine: [0, 3.8, -8, 0.8, 0.62, 1.8, 5], motores: [[-2.6, 0, 25.6], [2.6, 0, 25.6]], chama: [2.6, 17], pontas: [[-24.5, 0.8, 24], [24.5, 0.8, 24]] };
  },
};

export const IDS_DAS_NAVES = Object.keys(DESENHOS);

// O drone da oficina (etapa E, issue #35): um disco escuro com o anel verde aceso em volta, o canhão para a frente,
// as aletas dos lados e o olho verde em cima. `pontas`: onde ficam as luzinhas do anel (giram no desenho).
export function criarDrone3d() {
  const partes = [
    { geo: bola(7.6, 16, 10), cor: '#1d263c', mat: mat(0, 0, 0, 0, 0, 0, [1, 0.6, 1]) },
    { geo: new THREE.TorusGeometry(9.6, 1.4, 8, 30), cor: '#1fd25a', mat: mat(0, 0, 0, PI / 2), luz: [0.85] },
    { geo: cil(1.5, 10, 8), cor: '#33405c', mat: mat(0, 0.6, -9, PI / 2) },
    { geo: cil(2, 1.4, 8), cor: '#7dff9a', mat: mat(0, 0.6, -14, PI / 2), luz: [1] },
    { geo: bola(2, 10, 8), cor: '#3dff7a', mat: mat(0, 4, -2.2), luz: [1.1] },
    { geo: cil(3.4, 1.8, 10), cor: '#33405c', mat: mat(0, -4, 0) },
  ];
  for (const s of [-1, 1]) {
    partes.push({ geo: placa([[0, -3], [7, 3], [7, 7], [0, 5]], 1.3, 0.3), cor: '#2c7a4a', mat: mat(s * 10, 0, 1, 0, 0, 0, [s, 1, 1]) });
  }
  const raiz = new THREE.Group();
  const forma = juntar(partes);
  raiz.add(new THREE.Mesh(forma, materialDoCorpo({ metalness: 0.55, roughness: 0.3, envMapIntensity: 1.1 })));
  return { raiz, formaDosPedacos: forma, raioDoAnel: 9.6 };
}

// Nave `id` do hangar com as cores `cores` (uma linha de CORES_NAVE).
export function criarNave3d(id, cores) {
  const desenho = (DESENHOS[id] || DESENHOS.padrao)({
    casco: clarear(cores.casco, 0.35), asa: cor(cores.asa[1]), asaEscura: cor(cores.asa[2]), asaClara: cor(cores.asa[0]), faixa: cor(cores.faixa),
  });
  const raiz = new THREE.Group();
  const corpoMat = materialDoCorpo({ metalness: 0.5, roughness: 0.28, envMapIntensity: 1.1 });
  const forma = juntar(desenho.partes);
  raiz.add(new THREE.Mesh(forma, corpoMat));
  const [cx, cy, cz, sx, sy, sz, r] = desenho.cabine;
  const cabine = new THREE.Mesh(bola(r, 18, 12), materialDaCabine());
  cabine.scale.set(sx, sy, sz);
  cabine.position.set(cx, cy, cz);
  raiz.add(cabine);
  // chamas dos motores (a base no bocal, para crescer para trás)
  const [raio, comp] = desenho.chama;
  const chamaGeo = juntar(desenho.motores.map(([x, y]) => ({ geo: new THREE.ConeGeometry(raio, comp, 10, 1, true), cor: '#ffffff', mat: mat(x, y, comp / 2, PI / 2, 0, 0) })));
  const chamas = new THREE.Mesh(chamaGeo, materialDaChama());
  chamas.position.z = desenho.motores[0][2];
  raiz.add(chamas);
  return { raiz, chamas, materiais: { corpo: corpoMat }, luzes: cores.luzes, motores: desenho.motores, pontas: desenho.pontas, formaDosPedacos: forma };
}
