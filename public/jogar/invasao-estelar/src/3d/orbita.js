// O espaço do fundo em 3D (etapas A e C do plano 3D, issues #31 e #33): a câmera com perspectiva (para ter
// profundidade), o céu de cada cenário, as estrelas, a poeira passando rápido (a sensação de voar para a frente), os
// clarões de batalhas ao longe, o cruzador que explode ao fundo quando a onda acaba e o salto no hiperespaço.
// Os quatro cenários (um a cada duas ondas, como no 2D) estão em cenarios3d.js: na troca, o fundo escurece e volta
// com o cenário novo; no salto (depois do chefão), a troca acontece no meio do clarão. A batalha é desenhada por
// cima, com a câmera sem perspectiva (tres.js). Só desenho: nada daqui muda a partida.
import * as THREE from '../../vendor/three-r170/three.module.min.js';
import { texturaDeBrilho, materialDoCorpo } from './modelos.js?v=19';
import { sorteio, CAMERA, ALVO, FOV, pontoDaTela, criarBrilhosDoFundo, cruzador3d, formaDoDestroco } from './fundo.js?v=19';
import { criarOrbitaEmChamas, criarFrotas, criarCemiterio, criarLuaPartida } from './cenarios3d.js?v=19';

const PI = Math.PI;
export const DURACAO_TROCA = 1.4; // como no 2D (desenho.js)
export const DURACAO_SALTO = 1.8;
const DURACAO_EXPLOSAO = 3.2;

// cor do 2D ('#rrggbb') com os números do jeito que estão (o céu e o véu não passam pela conversão de cores)
const corCrua = (hex) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);

// Retângulo do tamanho da tela inteira, fora da câmera (o céu, atrás de tudo, e o véu, na frente do cenário).
function telaInteira(fragmento, uniforms, ordem, transparente) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: fragmento,
    depthTest: false, depthWrite: false, transparent: transparente,
  }));
  m.frustumCulled = false;
  m.renderOrder = ordem;
  return m;
}

// o degradê do 2D vai de 160 px acima da tela até 160 px abaixo: a tela mostra a parte do meio
const CEU = `uniform vec3 uCor[4];
varying vec2 vUv;
void main() {
  float t = clamp(0.1667 + (1.0 - vUv.y) * 0.6667, 0.0, 1.0) * 3.0;
  vec3 c = t < 1.0 ? mix(uCor[0], uCor[1], t) : (t < 2.0 ? mix(uCor[1], uCor[2], t - 1.0) : mix(uCor[2], uCor[3], t - 2.0));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`;
const VEU = `uniform vec3 uCor;
uniform float uForca;
void main() { gl_FragColor = vec4(uCor, uForca); }`;

// `nivel`: o da qualidade (qualidade.js). 0 e 1: completo; 2: sem naves, destroços e pedras; 3: só o céu, as
// estrelas e o planeta (ou a lua).
export function criarOrbita(nivelInicial = 0) {
  const r = sorteio(3);
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 360 / 640, 10, 9000);
  camera.position.copy(CAMERA);
  camera.lookAt(ALVO);
  cena.add(camera);

  const hemi = new THREE.HemisphereLight('#7f94ff', '#40121a', 0.5);
  const sol = new THREE.DirectionalLight('#ffe6c8', 2.2);
  sol.position.set(700, 500, -400);
  cena.add(hemi, sol);

  const ceu = telaInteira(CEU, { uCor: { value: [0, 1, 2, 3].map(() => new THREE.Color()) } }, -100, false);
  const veu = telaInteira(VEU, { uCor: { value: new THREE.Color() }, uForca: { value: 0 } }, 1000, true);
  veu.visible = false;
  cena.add(ceu, veu);

  // brilhos do fundo: todos numa chamada de desenho só
  const B = criarBrilhosDoFundo(cena, camera, 128);

  const cenarios = [criarOrbitaEmChamas(r), criarFrotas(r), criarCemiterio(r), criarLuaPartida(r)];
  for (const c of cenarios) {
    c.grupo.visible = false;
    cena.add(c.grupo);
  }

  // estrelas: três camadas (as fortes piscam devagar)
  const camadas = [[1300, 1.4, 0.7], [380, 2.2, 0.9], [70, 3.4, 1]].map(([quantas, tam, forca], k) => {
    const pos = [];
    for (let i = 0; i < quantas; i++) pos.push((r() - 0.5) * 3400, -700 - r() * 1000, (r() - 0.5) * 3800 - 300);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    // como as nebulosas: sempre atrás de tudo (desenhadas logo depois do céu; o planeta e a lua cobrem)
    const p = new THREE.Points(geo, new THREE.PointsMaterial({
      color: k === 2 ? '#dfe8ff' : '#ffffff', size: tam, sizeAttenuation: false, transparent: false, opacity: forca, depthWrite: false,
      depthTest: false, blending: THREE.AdditiveBlending, map: k === 2 ? texturaDeBrilho() : null, toneMapped: false,
    }));
    p.renderOrder = -80;
    cena.add(p);
    return p;
  });

  // poeira e riscos passando (presos na câmera: andam para baixo da tela, os de perto mais depressa)
  const viagem = new THREE.Group();
  camera.add(viagem);
  const RISCOS = 70;
  const riscos = [];
  const posRiscos = new Float32Array(RISCOS * 6);
  for (let i = 0; i < RISCOS; i++) riscos.push({ x: (r() - 0.5) * 2, y: (r() - 0.5) * 2, z: 160 + r() * 900, v: 0.6 + r() * 0.6 });
  const geoRiscos = new THREE.BufferGeometry();
  geoRiscos.setAttribute('position', new THREE.BufferAttribute(posRiscos, 3));
  const matRiscos = new THREE.LineBasicMaterial({ color: '#9fc8ff', transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const linhas = new THREE.LineSegments(geoRiscos, matRiscos);
  linhas.frustumCulled = false;
  viagem.add(linhas);

  // o túnel do hiperespaço: riscos de luz saindo do meio da tela (escuros perto do meio, claros na ponta)
  const TUNEL = 110;
  const posTunel = new Float32Array(TUNEL * 4 * 3);
  const corTunel = new Float32Array(TUNEL * 4 * 3);
  const indices = [];
  for (let i = 0; i < TUNEL; i++) indices.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
  const geoTunel = new THREE.BufferGeometry();
  geoTunel.setAttribute('position', new THREE.BufferAttribute(posTunel, 3));
  geoTunel.setAttribute('color', new THREE.BufferAttribute(corTunel, 3));
  geoTunel.setIndex(indices);
  const tunel = new THREE.Mesh(geoTunel, new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
  }));
  tunel.frustumCulled = false;
  tunel.renderOrder = 900;
  tunel.visible = false;
  viagem.add(tunel);

  // clarões de batalhas ao longe
  const claroes = [0, 1, 2].map(() => ({ p: new THREE.Vector3(), t: 9, dur: 0.6, tam: 400, cor: '#ffb070' }));
  let proximoClarao = 1.5;

  // o cruzador que explode ao fundo quando a onda acaba: pega fogo, parte ao meio e os pedaços se afastam girando
  const materialDaExplosao = materialDoCorpo({ metalness: 0.35, roughness: 0.55, envMapIntensity: 0, transparent: true });
  const explosao = { t: 99, alien: false, pos: new THREE.Vector3(), giro: 0, lado: 1 };
  const modelos = [false, true].map((alien) => {
    const inteiro = cruzador3d(alien, materialDaExplosao);
    const metades = [0, 1].map((lado) => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(formaDoDestroco(alien, lado), materialDaExplosao));
      return g;
    });
    for (const g of [inteiro, ...metades]) {
      g.visible = false;
      cena.add(g);
    }
    return { inteiro, metades };
  });
  const FOGOS_DA_EXPLOSAO = [[-60, 22, 10], [60, 20, -14], [-10, 30, 0], [120, 12, 12]];
  // direções das faíscas (sorteadas uma vez; espalhadas em volta, mais para os lados da tela)
  const faiscas = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2 + r() * 0.4;
    faiscas.push(new THREE.Vector3(Math.cos(a), Math.sin(a) * 0.5 + (r() - 0.5) * 0.4, Math.sin(a) * 0.6).multiplyScalar(0.6 + r() * 0.6));
  }
  const w = new THREE.Vector3();

  let nivel = -1;
  function definirNivel(n) {
    if (n === nivel) return;
    nivel = n;
    for (const c of cenarios) c.definirNivel(n);
    linhas.visible = n <= 2;
    camadas[0].visible = n <= 1;
  }
  definirNivel(nivelInicial);

  // a tela comprida mostra mais em cima e embaixo; a larga (computador), mais dos lados
  const LARGURA_VISTA = 2 * Math.atan(Math.tan((FOV * PI) / 360) * (360 / 640));
  let fovBase = FOV;
  function ajustar(aspecto) {
    camera.aspect = aspecto;
    const vertical = 2 * Math.atan(Math.tan(LARGURA_VISTA / 2) / aspecto);
    fovBase = Math.max(FOV, (vertical * 180) / PI);
    camera.fov = fovBase;
    camera.updateProjectionMatrix();
  }

  /* ---------- troca de cenário e salto ---------- */
  let atual = -1; // o cenário na tela
  let pedido = -1; // o da onda
  let tempoDaTroca = 9;
  let trocaNoSalto = false;
  let salto = 0; // segundos que faltam do salto
  let menosClarao = false;

  function mostrar(i) {
    atual = i;
    cenarios.forEach((c, k) => {
      c.grupo.visible = k === i;
      if (k !== i) c.esconder();
    });
    const c = cenarios[i];
    c.ceu.forEach((cor, k) => ceu.material.uniforms.uCor.value[k].copy(corCrua(cor)));
    hemi.color.set(c.luz.ceu);
    hemi.groundColor.set(c.luz.chao);
    hemi.intensity = c.luz.forca;
    sol.color.set(c.luz.sol);
    sol.intensity = c.luz.solForca;
    sol.position.set(...c.luz.solPos);
  }

  function reiniciar() {
    atual = -1;
    pedido = -1;
    tempoDaTroca = 9;
    salto = 0;
    explosao.t = 99;
    for (const m of modelos) for (const g of [m.inteiro, ...m.metades]) g.visible = false;
    for (const c of claroes) c.t = 9;
    for (const c of cenarios) c.esconder();
  }

  function clarao(forte = false) {
    const c = claroes.reduce((a, b) => (a.t / a.dur > b.t / b.dur ? a : b));
    const ang = r() * PI * 2;
    c.p.set(Math.cos(ang) * 450 + 100, -900 - r() * 500, -900 - r() * 900);
    c.tam = forte ? 1400 : 280 + r() * 380;
    c.dur = forte ? 1.1 : 0.45 + r() * 0.35;
    c.t = 0;
    c.cor = r() < 0.3 ? '#ffffff' : '#ffb070';
  }

  // a onda acabou: um cruzador explode ao fundo
  function explodir() {
    if (nivel > 2) {
      clarao(true);
      return;
    }
    explosao.t = 0;
    explosao.alien = r() < 0.6;
    pontoDaTela((r() - 0.5) * 0.9, 0.25 + r() * 0.45, 2100 + r() * 400, explosao.pos);
    explosao.giro = (explosao.alien ? PI : 0) + (r() - 0.5) * 0.8;
    explosao.lado = r() < 0.5 ? 1 : -1;
  }

  function desenharExplosao(dt) {
    const m = modelos[explosao.alien ? 1 : 0];
    if (explosao.t >= DURACAO_EXPLOSAO) {
      if (m.inteiro.visible || m.metades[0].visible) for (const g of [m.inteiro, ...m.metades]) g.visible = false;
      return;
    }
    explosao.t += dt;
    const k = explosao.t;
    materialDaExplosao.opacity = Math.min(1, k / 0.3) * Math.max(0, 1 - Math.max(0, k - 1.6) / (DURACAO_EXPLOSAO - 1.6));
    const inteiro = k < 0.7;
    m.inteiro.visible = inteiro;
    for (const g of m.metades) g.visible = !inteiro && k < DURACAO_EXPLOSAO;
    if (inteiro) {
      // inteiro, pegando fogo
      m.inteiro.position.copy(explosao.pos);
      m.inteiro.rotation.set(0.1, explosao.giro, 0.04);
      m.inteiro.updateMatrixWorld();
      FOGOS_DA_EXPLOSAO.forEach(([x, y, z], i) => {
        B.por(w.set(x, y, z).applyMatrix4(m.inteiro.matrixWorld), (18 + 80 * (k / 0.7)) * (0.6 + 0.2 * i), '#ff8c3c', 0.9);
      });
    } else {
      // partiu ao meio: as duas metades se afastam girando devagar, com brasas na quebra
      const d = (k - 0.7) * 90;
      m.metades.forEach((g, lado) => {
        const s = lado ? -1 : 1; // a frente vai para a frente; a parte dos motores, para trás
        g.position.copy(explosao.pos);
        g.rotation.set(0.1 + s * 0.2 * (k - 0.7), explosao.giro + s * explosao.lado * 0.3 * (k - 0.7), 0.04 - s * 0.16 * (k - 0.7));
        g.updateMatrixWorld();
        w.set(s * d, -d * 0.25, 0).applyMatrix4(g.matrixWorld).sub(g.position);
        g.position.add(w);
        g.updateMatrixWorld();
        B.por(w.set(-10, 6, 0).applyMatrix4(g.matrixWorld), 70, '#ff7a2a', 0.85 * materialDaExplosao.opacity);
      });
    }
    // o grande clarão da explosão: o miolo branco, a bola de fogo e as faíscas voando para os lados
    if (k > 0.55 && k < 1.6) {
      const f = (k - 0.55) / 1.05;
      const forte = menosClarao ? 0.5 : 1;
      B.por(explosao.pos, 160 + 500 * f, '#fff4dc', forte * (1 - f) * (1 - f));
      B.por(explosao.pos, (400 + 1400 * f) * (menosClarao ? 0.7 : 1), '#ff9a50', forte * 0.8 * (1 - f));
    }
    if (k > 0.6 && k < 2.4) {
      const f = (k - 0.6) / 1.8;
      for (const fa of faiscas) {
        w.copy(explosao.pos).addScaledVector(fa, (k - 0.6) * 260);
        B.por(w, 26 * (1 - f) + 10, '#ffc070', 0.95 * (1 - f));
      }
    }
  }

  // riscos de luz do túnel do hiperespaço: k vai de 0 a 1 durante o salto
  function desenharTunel(k) {
    const forca = Math.sin(PI * k);
    const tanY = Math.tan((camera.fov * PI) / 360);
    const z = 60;
    const cy = 0.125 * tanY * z; // o meio do túnel fica um pouco acima do meio da tela, como no 2D
    const umPx = (2 * tanY * z) / 640;
    for (let i = 0; i < TUNEL; i++) {
      const ang = (i * 2.39996) % (PI * 2);
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      const d0 = (0.06 + (((i * 53) % 260) / 260) * 0.8) * (0.4 + k) * tanY * z;
      const comp = (0.1 + 1.35 * k * k) * tanY * z;
      const larg = (i % 3 ? 1.4 : 2.4) * umPx;
      const x0 = c * d0;
      const y0 = cy + s * d0;
      const x1 = c * (d0 + comp);
      const y1 = cy + s * (d0 + comp);
      const px = -s * larg;
      const py = c * larg;
      posTunel.set([x0 - px, y0 - py, -z, x0 + px, y0 + py, -z, x1 - px, y1 - py, -z, x1 + px, y1 + py, -z], i * 12);
      const [cr, cg, cb] = i % 3 ? [0.6, 0.85, 1] : [1, 1, 1];
      corTunel.set([0, 0, 0, 0, 0, 0, cr * forca, cg * forca, cb * forca, cr * forca, cg * forca, cb * forca], i * 12);
    }
    geoTunel.attributes.position.needsUpdate = true;
    geoTunel.attributes.color.needsUpdate = true;
  }

  // `cenario`: qual dos quatro (L.cenarioDaFase); `tremor`: o deslocamento da batalha (o fundo mexe só um pouco)
  function atualizar(t, dt, tremor, cenario = 0) {
    // troca de cenário: na primeira vez, na hora; depois, escurecendo (ou no clarão do salto)
    if (atual < 0) {
      mostrar(cenario);
      pedido = cenario;
    } else if (cenario !== pedido) {
      pedido = cenario;
      tempoDaTroca = 0;
      trocaNoSalto = salto > 0;
    }
    tempoDaTroca += dt;
    salto = Math.max(0, salto - dt);
    const ks = salto > 0 ? 1 - salto / DURACAO_SALTO : 1;
    if (pedido !== atual && (trocaNoSalto ? ks >= 0.5 || salto <= 0 : tempoDaTroca >= DURACAO_TROCA / 2)) mostrar(pedido);

    const c = cenarios[atual];
    B.comecar();
    c.atualizar(t, dt, B, nivel);
    camadas[2].material.opacity = 0.75 + 0.25 * Math.sin(t * 2.3);
    // o tremor da batalha mexe só um pouco o fundo (fica longe)
    camera.position.set(CAMERA.x - (tremor ? tremor.x : 0) * 0.3, CAMERA.y + (tremor ? tremor.y : 0) * 0.3, CAMERA.z);
    // no salto, a vista abre (parece que a nave dispara para a frente)
    const fov = fovBase * (1 + (salto > 0 ? 0.2 * Math.sin(PI * ks) : 0));
    if (Math.abs(fov - camera.fov) > 1e-4) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    // riscos: andam para baixo; no salto, muito mais depressa e compridos
    const vel = salto > 0 ? 9 : 1;
    const tanY = Math.tan((camera.fov * PI) / 360);
    const tanX = tanY * camera.aspect;
    for (let i = 0; i < RISCOS; i++) {
      const q = riscos[i];
      q.y -= (q.v * vel * dt * 260) / q.z;
      if (q.y < -1.1) {
        q.y = 1.1;
        q.x = (r() - 0.5) * 2;
      }
      const comp = ((salto > 0 ? 0.5 : 0.05) * q.v * 260) / q.z;
      const x = q.x * tanX * q.z;
      const y = q.y * tanY * q.z;
      posRiscos.set([x, y, -q.z, x, y + comp * tanY * q.z, -q.z], i * 6);
    }
    geoRiscos.attributes.position.needsUpdate = true;
    matRiscos.opacity = salto > 0 ? 0.8 : 0.28;
    tunel.visible = salto > 0;
    if (salto > 0) desenharTunel(ks);

    // clarões de batalhas ao longe
    proximoClarao -= dt;
    if (proximoClarao <= 0 && nivel <= 2) {
      clarao();
      proximoClarao = 1.6 + r() * 3;
    }
    for (const q of claroes) {
      q.t += dt;
      const k = q.t / q.dur;
      if (k < 1) B.por(q.p, q.tam * (0.4 + 0.6 * Math.sqrt(k)), q.cor, (1 - k) * (1 - k) * 0.9);
    }
    desenharExplosao(dt);
    B.terminar();

    // o véu: escuro na troca de cenário; claro no meio do salto
    let forca = 0;
    if (salto > 0) {
      forca = Math.max(0, 1 - Math.abs(2 * ks - 1) * 1.6) * (menosClarao ? 0.25 : 0.75);
      veu.material.uniforms.uCor.value.setRGB(225 / 255, 240 / 255, 1);
    } else if (!trocaNoSalto && tempoDaTroca < DURACAO_TROCA) {
      forca = 1 - Math.abs((2 * tempoDaTroca) / DURACAO_TROCA - 1);
      veu.material.uniforms.uCor.value.setRGB(2 / 255, 3 / 255, 12 / 255);
    }
    veu.material.uniforms.uForca.value = forca;
    veu.visible = forca > 0.003;
  }

  // Para preparar os programas da placa de vídeo antes da partida: tudo à mostra (e depois, de volta).
  function mostrarTudo(sim) {
    for (const c of cenarios) c.grupo.visible = sim;
    for (const m of modelos) for (const g of [m.inteiro, ...m.metades]) g.visible = sim;
    tunel.visible = sim;
    veu.visible = sim;
    if (!sim && atual >= 0) mostrar(atual);
  }

  return {
    cena, camera, ajustar, atualizar, definirNivel, reiniciar, mostrarTudo,
    clarao, // um clarão de batalha ao longe
    explodir, // a onda acabou: um cruzador explode ao fundo
    saltar(seg = DURACAO_SALTO) { salto = seg; }, // salto entre voltas: túnel de luz e clarão
    definirMenosTremor(sim) { menosClarao = sim; },
    cenarioAtual: () => atual,
  };
}
