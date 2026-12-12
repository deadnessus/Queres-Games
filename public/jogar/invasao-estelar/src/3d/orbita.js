// Cenário 3D "Órbita em chamas" (etapa A do plano 3D, issue #31): um planeta de lava embaixo, à esquerda, nebulosas,
// estrelas, poeira passando rápido (dá a sensação de voar para a frente), destroços de naves grandes pegando fogo e
// clarões de batalhas ao longe. Tem a própria câmera, com perspectiva (para ter profundidade); a batalha é desenhada
// por cima, com a câmera sem perspectiva (tres.js).
import * as THREE from '../../vendor/three-r170/three.module.min.js';
import { texturaDeBrilho } from './modelos.js?v=14';

// Sorteio só do cenário (não é o da partida: o cenário não muda nada no jogo).
function sorteio(semente) {
  let s = semente;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function textura(larg, alt, pintar) {
  const c = document.createElement('canvas');
  c.width = larg;
  c.height = alt;
  pintar(c.getContext('2d'), larg, alt);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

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
      g.ellipse(r() * w, h * (0.15 + r() * 0.7), 6 + r() * 22, 4 + r() * 12, r() * 3, 0, Math.PI * 2);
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
      g.ellipse(r() * w, r() * h, 8 + r() * 40, 5 + r() * 18, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
  });
  return { lava, chao };
}

// Nebulosa: várias nuvens macias sobrepostas, numa textura só.
function texturaDeNebulosa(semente, cores) {
  const r = sorteio(semente);
  return textura(256, 256, (g, w, h) => {
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 34; i++) {
      const x = w * (0.2 + r() * 0.6);
      const y = h * (0.2 + r() * 0.6);
      const raio = 20 + r() * 70;
      const c = cores[Math.floor(r() * cores.length)];
      const gr = g.createRadialGradient(x, y, 0, x, y, raio);
      gr.addColorStop(0, `rgba(${c},${0.05 + r() * 0.08})`);
      gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
  });
}

function brilho(cor, tam, forca = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texturaDeBrilho(), color: cor, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: forca, toneMapped: false,
  }));
  s.scale.set(tam, tam, 1);
  return s;
}

// Destroço de uma nave grande, pegando fogo (casco escuro com janelas e rachaduras acesas).
let texturaDoCasco = null;
function destroco(r) {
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
  frente.rotation.z = -Math.PI / 2;
  frente.position.x = 20;
  const bico = new THREE.Mesh(new THREE.ConeGeometry(9, 30, 6), metal);
  bico.rotation.z = -Math.PI / 2;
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
  resto.rotation.z = -Math.PI / 2;
  motores.add(resto);
  for (const z of [-7, 7]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(5, 6, 12, 8), escuro);
    m.rotation.z = -Math.PI / 2;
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
  const fogos = [];
  for (const [x, y, z, tam, c] of [[-28, 2, 0, 70, '#ff7a2a'], [-44, -4, 6, 50, '#ffd24a'], [-20, 8, -6, 40, '#ff5a1a'], [30, 10, 4, 26, '#ff7a2a']]) {
    const f = brilho(c, tam, 0.9);
    f.position.set(x, y, z);
    grupo.add(f);
    fogos.push({ s: f, fase: r() * 10, tam });
  }
  grupo.scale.setScalar(0.85);
  grupo.rotation.set(0.25 + r() * 0.3, r() * Math.PI, -0.2 + r() * 0.4);
  return { grupo, fogos, giro: (r() - 0.5) * 0.06 };
}

// `nivel`: o da qualidade (qualidade.js). 0 e 1: completo; 2: sem destroços; 3: só o planeta e as estrelas.
export function criarOrbita(nivelInicial = 0) {
  const r = sorteio(3);
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 360 / 640, 10, 9000);
  camera.position.set(0, 560, 590);
  camera.lookAt(0, 0, -60);

  cena.add(new THREE.HemisphereLight('#7f94ff', '#40121a', 0.5));
  const sol = new THREE.DirectionalLight('#ffe6c8', 2.2);
  sol.position.set(700, 500, -400);
  cena.add(sol);

  // o planeta de lava
  const { lava, chao } = texturasDoPlaneta();
  const planeta = new THREE.Mesh(
    new THREE.SphereGeometry(420, 48, 32),
    new THREE.MeshLambertMaterial({ map: chao, emissive: '#ff5a10', emissiveMap: lava, emissiveIntensity: 1.6 }),
  );
  planeta.position.set(-470, -560, 140);
  planeta.rotation.set(0.4, 0.6, 0.2);
  cena.add(planeta);
  const atmosfera = brilho('#ff5a28', 1300, 0.32);
  atmosfera.position.set(-520, -600, 120);
  cena.add(atmosfera);

  // nebulosas
  const nebulosas = [
    { tex: texturaDeNebulosa(5, ['140,80,255', '90,60,220', '255,90,200']), pos: [420, -900, -700], tam: 1500, giro: 0.4, forca: 0.55 },
    { tex: texturaDeNebulosa(9, ['70,120,255', '60,200,255', '120,80,255']), pos: [-160, -1000, -1700], tam: 2000, giro: 2.1, forca: 0.45 },
  ].map((n) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: n.tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: n.forca, toneMapped: false }));
    s.material.rotation = n.giro;
    s.scale.set(n.tam, n.tam, 1);
    s.position.set(...n.pos);
    cena.add(s);
    return s;
  });

  // estrelas: três camadas (as fortes piscam devagar)
  const camadas = [[1300, 1.4, 0.7], [380, 2.2, 0.9], [70, 3.4, 1]].map(([quantas, tam, forca], k) => {
    const pos = [];
    for (let i = 0; i < quantas; i++) pos.push((r() - 0.5) * 3400, -700 - r() * 1000, (r() - 0.5) * 3800 - 300);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({
      color: k === 2 ? '#dfe8ff' : '#ffffff', size: tam, sizeAttenuation: false, transparent: true, opacity: forca, depthWrite: false,
      map: k === 2 ? texturaDeBrilho() : null, toneMapped: false,
    }));
    cena.add(p);
    return p;
  });

  // poeira e riscos passando (presos na câmera: andam para baixo da tela, os de perto mais depressa)
  const viagem = new THREE.Group();
  camera.add(viagem);
  cena.add(camera);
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

  // destroços e clarões ao longe
  const destrocos = [0, 1].map((i) => {
    const d = destroco(r);
    d.u = i * 0.5 + r() * 0.2; // 0 = entrando em cima da tela, 1 = saindo embaixo
    d.lado = i ? 1 : -1; // passam pelos lados, longe do meio da batalha
    d.x = d.lado * (260 + r() * 120);
    cena.add(d.grupo);
    return d;
  });
  const claroes = [0, 1, 2].map(() => {
    const s = brilho('#ffb070', 400, 0);
    cena.add(s);
    return { s, t: 9, dur: 0.6, tam: 400 };
  });
  let proximoClarao = 1.5;

  let nivel = -1;
  function definirNivel(n) {
    if (n === nivel) return;
    nivel = n;
    for (const d of destrocos) d.grupo.visible = n <= 1;
    for (const c of claroes) c.s.visible = n <= 2;
    for (const s of nebulosas) s.visible = n <= 2;
    linhas.visible = n <= 2;
    atmosfera.visible = n <= 2;
    camadas[0].visible = n <= 1;
  }
  definirNivel(nivelInicial);

  // a tela comprida mostra mais em cima e embaixo; a larga (computador), mais dos lados
  const LARGURA_VISTA = 2 * Math.atan(Math.tan((44 * Math.PI) / 360) * (360 / 640));
  function ajustar(aspecto) {
    camera.aspect = aspecto;
    const vertical = 2 * Math.atan(Math.tan(LARGURA_VISTA / 2) / aspecto);
    camera.fov = Math.max(44, (vertical * 180) / Math.PI);
    camera.updateProjectionMatrix();
  }

  let salto = 0; // segundos que faltam do salto entre cenários (a poeira vira riscos compridos)
  function clarao(forte = false) {
    const c = claroes.reduce((a, b) => (a.t / a.dur > b.t / b.dur ? a : b));
    const ang = r() * Math.PI * 2;
    c.s.position.set(Math.cos(ang) * 450 + 100, -900 - r() * 500, -900 - r() * 900);
    c.tam = forte ? 1400 : 280 + r() * 380;
    c.dur = forte ? 1.1 : 0.45 + r() * 0.35;
    c.t = 0;
    c.s.material.color.set(r() < 0.3 ? '#ffffff' : '#ffb070');
  }

  function atualizar(t, dt, tremor) {
    planeta.rotation.y = 0.6 + t * 0.012;
    planeta.material.emissiveIntensity = 1.45 + 0.25 * Math.sin(t * 1.3);
    atmosfera.material.opacity = 0.3 + 0.04 * Math.sin(t * 0.9);
    camadas[2].material.opacity = 0.75 + 0.25 * Math.sin(t * 2.3);
    nebulosas[0].material.rotation = 0.4 + t * 0.004;
    // o tremor da batalha mexe só um pouco o fundo (fica longe)
    if (tremor) camera.position.set(-tremor.x * 0.3, 560 + tremor.y * 0.3, 590);
    // riscos: andam para baixo; no salto, muito mais depressa e compridos
    salto = Math.max(0, salto - dt);
    const vel = salto > 0 ? 9 : 1;
    const tanY = Math.tan((camera.fov * Math.PI) / 360);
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
      for (const f of d.fogos) {
        const k = 0.75 + 0.25 * Math.sin(t * 9 + f.fase) * Math.sin(t * 5.3 + f.fase * 2);
        f.s.scale.set(f.tam * k, f.tam * k, 1);
      }
    }
    // clarões de batalhas ao longe
    proximoClarao -= dt;
    if (proximoClarao <= 0 && nivel <= 2) {
      clarao();
      proximoClarao = 1.6 + r() * 3;
    }
    for (const c of claroes) {
      c.t += dt;
      const k = Math.min(1, c.t / c.dur);
      const tam = c.tam * (0.4 + 0.6 * Math.sqrt(k));
      c.s.scale.set(tam, tam, 1);
      c.s.material.opacity = k >= 1 ? 0 : (1 - k) * (1 - k) * 0.9;
    }
  }

  return {
    cena, camera, ajustar, atualizar, definirNivel,
    clarao, // uma nave grande explode ao fundo (quando a onda acaba)
    saltar(seg = 1.8) { salto = seg; }, // salto entre cenários: a poeira vira riscos compridos
  };
}
