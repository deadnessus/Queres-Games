// JOGO: regras, adversários, câmera, som e controles.
{
const $ = (i) => document.getElementById(i);
const TOQUE = matchMedia('(pointer: coarse)').matches; if (TOQUE) document.body.classList.add('toque');
const guarda = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('turbogol-' + k)); localStorage.setItem('turbogol-' + k, JSON.stringify(v)); } catch (e) { return null; } };

// ---------- cena ----------
const R = new THREE.WebGLRenderer({ canvas: $('tela'), antialias: true, powerPreference: 'high-performance' });
let nitidez = Math.min(devicePixelRatio || 1, TOQUE ? 1.75 : 2);
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const cena = new THREE.Scene(); cena.fog = new THREE.Fog(0x5a7a7c, 110, 420);
const cam = new THREE.PerspectiveCamera(70, 1, 0.2, 900);
{ // reflexos na lataria: um estúdio simples com painéis de luz
  const s = new THREE.Scene(); s.background = new THREE.Color(0x24343c);
  const p = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  p(0xffffff, 7, 6, 2, 8, 9, 0); p(0xffffff, 7, 6, 2, -8, 9, 0); p(0xe0f4ff, 5, 8, 2, 0, 9, 9); p(0xe0f4ff, 5, 8, 2, 0, 9, -9); p(0x2f6a28, 0.7, 40, 40, 0, -6, 0.01); p(0x9fc4c4, 0.9, 30, 5, 0, 1, 15); p(0x9fc4c4, 0.9, 30, 5, 0, 1, -15);
  const pm = new THREE.PMREMGenerator(R); cena.environment = pm.fromScene(s, 0.02).texture; cena.environmentIntensity = 0.75;
}
cena.add(new THREE.HemisphereLight(0xd4ecf4, 0x2f5a2c, 1.1));
const sol = new THREE.DirectionalLight(0xfff2dc, 2.4); sol.castShadow = true; sol.shadow.mapSize.setScalar(TOQUE ? 1024 : 2048);
Object.assign(sol.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 140 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05;
cena.add(sol, sol.target);
criarArena(cena);
const part = new Particulas(2200); cena.add(part.obj);
const bola = new Bola(), bolaV = criarBola(); cena.add(bolaV);
const mira = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.2, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); mira.rotation.x = -Math.PI / 2; cena.add(mira);
const clarao = new THREE.PointLight(0xff7a20, 0, 12, 1.6); cena.add(clarao);

// cristais: 12 no chão e 4 nas paredes
const cristais = [];
for (const [x, z] of [[0, 27], [0, -27], [28, 0], [-28, 0], [26, 36], [-26, 36], [26, -36], [-26, -36], [15, 15], [-15, 15], [15, -15], [-15, -15]]) cristais.push({ p: new V3(x, 0, z), n: new V3(0, 1, 0) });
for (const x of [-1, 1]) for (const z of [-16, 16]) cristais.push({ p: new V3(x * CFG.W, 10.5, z), n: new V3(-x, 0, 0) });
for (const c of cristais) { c.v = criarCristal(); c.v.position.copy(c.p); c.v.quaternion.setFromUnitVectors(UP, c.n); c.centro = c.p.clone().addScaledVector(c.n, 1.2); c.volta = 0; cena.add(c.v); }

const modelos = [[criarCarro(0), criarCarro(0)], [criarCarro(1), criarCarro(1)]];
modelos.flat().forEach((m) => { m.visible = false; cena.add(m); });

// ---------- som ----------
let AC, saida, motor, motorG, turboG, ruidoB, comSom = guarda('som') !== false;
function ligarSom() {
  if (AC) { AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); saida = AC.createGain(); saida.gain.value = comSom ? 0.5 : 0; saida.connect(AC.destination);
    ruidoB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = ruidoB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    motor = AC.createOscillator(); motor.type = 'sawtooth'; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; motorG = AC.createGain(); motorG.gain.value = 0; motor.connect(f).connect(motorG).connect(saida); motor.start();
    const n = AC.createBufferSource(); n.buffer = ruidoB; n.loop = true; const f2 = AC.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 620; f2.Q.value = 0.6; turboG = AC.createGain(); turboG.gain.value = 0; n.connect(f2).connect(turboG).connect(saida); n.start();
  } catch (e) { AC = null; }
}
function tom(f0, f1, t, vol, tipo = 'sine', atraso = 0) {
  if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), a = AC.currentTime + atraso; o.type = tipo;
  o.frequency.setValueAtTime(f0, a); o.frequency.exponentialRampToValueAtTime(f1, a + t); g.gain.setValueAtTime(vol, a); g.gain.exponentialRampToValueAtTime(0.001, a + t); o.connect(g).connect(saida); o.start(a); o.stop(a + t);
}
function chiado(t, vol, freq) {
  if (!AC) return; const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); s.buffer = ruidoB; f.type = 'lowpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + t); s.connect(f).connect(g).connect(saida); s.start(); s.stop(AC.currentTime + t);
}
const batidaSom = (f) => { const v = clamp(f / 40, 0.12, 0.9); tom(170, 55, 0.22, v); chiado(0.12, v * 0.6, 1400); };

// ---------- estado ----------
let modo = 1, dif = 0, estado = 'menu', carros = [], eu = null, gols = [0, 0], tempo = 180, contagem = 0, espera = 0, extra = false, camBola = false, tremor = 0, relogio = 0;
const DIFS = [{ ac: 0.72, turbo: 0.12, erro: 7, prev: 0.35 }, { ac: 0.92, turbo: 0.5, erro: 3.2, prev: 0.75 }, { ac: 1, turbo: 1, erro: 1, prev: 1 }];
const aviso = (t, s = '') => { const a = $('aviso'); a.textContent = t; if (s) { const k = document.createElement('small'); k.textContent = s; a.append(k); } };

function montar() {
  modelos.flat().forEach((m) => { m.visible = false; });
  carros = [];
  const por = (t, i, bot) => { const c = new Carro(t, bot); c.m = modelos[t][i]; c.m.visible = true; c.resto = 0; c.alvo = new V3(); c.pensa = 0; c.desvio = new V3(); carros.push(c); return c; };
  eu = por(0, 0, false); if (modo === 2) por(0, 1, true);
  for (let i = 0; i < modo; i++) por(1, i, true);
}
function posicionar() {
  bola.zerar(); bolaV.visible = true; if (modo === 0) bola.pos.y = 7;
  const k = {};
  for (const c of carros) { const i = k[c.time] = (k[c.time] ?? -1) + 1, s = c.time ? 1 : -1; c.zerar(modo === 2 ? s * (i ? 14 : -7) : 0, s * (i ? 40 : 32), c.time ? Math.PI : 0); }
  for (const c of cristais) c.volta = 0;
  camDir.set(0, 0, 1); camUp.copy(UP); contagem = 3.2; estado = 'conta';
}
function comecar() {
  gols = [0, 0]; tempo = 180; extra = false; montar(); posicionar(); placar();
  $('menu').hidden = true; $('hud').hidden = false; document.activeElement?.blur();
}
function placar() {
  $('golsL').textContent = gols[0]; $('golsA').textContent = gols[1];
  const s = Math.max(0, Math.ceil(tempo)); $('tempo').textContent = modo === 0 ? 'Livre' : (extra ? '+' : '') + (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0');
}
function abrirMenu(titulo, sub, botao, sair) {
  $('titulo').textContent = titulo; $('sub').textContent = sub; $('jogar').textContent = botao; $('sair').hidden = !sair; $('opcoes').hidden = botao === 'Continuar'; $('menu').hidden = false;
}
function vitrine() { // cena do menu, com os dois carros e a bola
  estado = 'menu'; modo = +document.querySelector('[data-modo].on').dataset.modo; aviso(''); $('hud').hidden = true;
  modelos.flat().forEach((m) => { m.visible = false; });
  const a = new Carro(0), b = new Carro(1); a.m = modelos[0][0]; b.m = modelos[1][0]; carros = [a, b]; eu = a;
  for (const c of carros) { c.m.visible = true; c.resto = 0; }
  a.zerar(1.5, -20, 0.5); b.zerar(3.6, -26, 0); b.pos.set(4.6, 4.3, -25);
  b.q.setFromEuler(new THREE.Euler(0.12, -1.0, -0.3)); b.eixos(); b.queimando = true;
  bola.zerar(); bola.pos.set(-3.4, 5.4, -29); bolaV.visible = true; mira.visible = false;
  abrirMenu('Turbo Gol', 'Futebol de carros. Bata na bola, suba pelas paredes e faça o gol no lado azul.', 'Jogar', false);
}
let antesPausa = 'jogo';
function pausar() {
  if (estado === 'jogo' || estado === 'conta' || estado === 'gol') { antesPausa = estado; estado = 'pausa'; $('aviso').hidden = true; soltarTudo(); abrirMenu('Pausa', 'A partida está parada.', 'Continuar', true); }
  else if (estado === 'pausa') { estado = antesPausa; $('aviso').hidden = false; $('menu').hidden = true; document.activeElement?.blur(); }
}
function fim() {
  estado = 'fim'; const g = gols[0] > gols[1]; aviso(''); soltarTudo();
  if (g) [523, 659, 784, 1047].forEach((f, i) => tom(f, f, 0.35, 0.3, 'triangle', i * 0.14));
  abrirMenu(g ? 'Você venceu' : 'Fim de jogo', `Laranja ${gols[0]} x ${gols[1]} Azul. ${g ? 'Mandou bem!' : 'O azul levou essa. Tente de novo.'}`, 'Jogar de novo', true);
}
function gol(t) {
  gols[t]++; placar(); estado = 'gol'; espera = 2.8; tremor = 1.2;
  aviso('GOOOL!', t === 0 ? 'Gol do laranja' : 'Gol do azul');
  const c = t === 0 ? [1, 0.5, 0.12] : [0.2, 0.65, 1], p = bola.pos;
  for (let i = 0; i < 520; i++) { const a = Math.random() * 6.283, y = sorte(-0.3, 1), r = Math.sqrt(Math.max(0, 1 - y * y)), v = sorte(6, 40), w = Math.random() < 0.3; part.nova(p, Math.cos(a) * r * v, y * v, Math.sin(a) * r * v, sorte(0.6, 1.9), sorte(0.5, 1.9), 1, w ? 1 : c[0], w ? 1 : c[1], w ? 1 : c[2]); }
  for (const k of carros) { const d = k.pos.distanceTo(p); if (d < 30) { k.vel.add(k.pos.clone().sub(p).normalize().multiplyScalar(34 * (1 - d / 30))); k.vel.y += 12 * (1 - d / 30); k.soltou = 0.4; } }
  bolaV.visible = false; tom(90, 28, 1.1, 1); chiado(1.4, 0.9, 900); [392, 523, 659].forEach((f, i) => tom(f, f, 0.6, 0.2, 'sawtooth', 0.1 + i * 0.12));
}

// ---------- adversários ----------
const va = new V3(), vb = new V3();
function pensar(c, dt) {
  const D = c.time === 0 ? DIFS[1] : DIFS[dif], s = c.time === 0 ? 1 : -1, i = c.in; // ataca na direção z = s
  c.pensa -= dt;
  if (c.pensa <= 0) { c.pensa = sorte(0.5, 1.1); c.desvio.set(sorte(-1, 1), 0, sorte(-1, 1)).multiplyScalar(D.erro * 0.5); c.querTurbo = Math.random() < D.turbo; }
  const dist2 = c.pos.distanceTo(bola.pos), t = clamp(dist2 / 32, 0, 1.6) * D.prev;
  va.copy(bola.pos).addScaledVector(bola.vel, t); va.x = clamp(va.x, -CFG.W + 4, CFG.W - 4); va.z = clamp(va.z, -CFG.L + 1, CFG.L - 1);
  const colega = carros.find((k) => k !== c && k.time === c.time);
  const recua = colega && colega.pos.distanceTo(bola.pos) + 4 < dist2;
  let alvo = c.alvo;
  if (recua) alvo.set(va.x * 0.4, 0, lerp(va.z, -s * CFG.L, 0.5));
  else {
    vb.set(-va.x * 0.75, 0, s * (CFG.L + 4) - va.z).normalize(); // da bola para o gol
    const lado = (c.pos.z - va.z) * s;
    if (lado > 1) { // passou da bola: dá a volta para não fazer gol contra
      const e = c.pos.x > va.x ? 1 : -1; alvo.set(va.x + e * 7, 0, va.z - s * 9);
    } else alvo.copy(va).addScaledVector(vb, -clamp(dist2 * 0.35, 1, 8)).add(c.desvio);
  }
  if (c.turbo < 30 && dist2 > 16) { // busca um cristal perto
    let m = 18; for (const k of cristais) if (!k.volta && k.n.y > 0.5) { const d = k.p.distanceTo(c.pos); if (d < m) { m = d; alvo.copy(k.p); } }
  }
  alvo.x = clamp(alvo.x, -CFG.W + 3, CFG.W - 3);
  if (Math.abs(c.pos.z) > CFG.L - 1 && Math.abs(alvo.z) < CFG.L - 2) alvo.set(clamp(alvo.x, -6, 6), 0, Math.sign(c.pos.z) * (CFG.L - 10)); // sai de dentro do gol
  va.copy(alvo).sub(c.pos); const fz = va.dot(c.frente), fx = va.dot(c.esq), ang = Math.atan2(fx, fz);
  i.dir = clamp(ang * 2.4, -1, 1); i.ac = Math.abs(ang) > 1.7 && va.length() < 14 ? 0.45 : D.ac; i.empinar = 0;
  i.turbo = c.querTurbo && Math.abs(ang) < 0.25 && va.length() > 9 && c.chao && c.n.y > 0.9;
  if (recua && va.length() < 6) { i.ac = 0; i.turbo = false; }
  i.pulo = !recua && c.chao && dist2 < 8 && bola.pos.y > 3.4 && bola.pos.y < 7.5 && Math.abs(ang) < 0.5 && c.pos.y < 2;
  c.preso = c.vel.length() < 2 && i.ac ? c.preso + dt : 0;
  if (c.preso > 1) { c.re = 0.9; c.preso = 0; }
  if (c.re > 0) { c.re -= dt; i.ac = -1; i.dir = -i.dir; i.turbo = false; }
}

// ---------- controles ----------
const tecla = {}, dedo = { dir: 0, emp: 0 };
const MAPA = { KeyW: 'ac', ArrowUp: 'ac', KeyS: 're', ArrowDown: 're', KeyA: 'esq', ArrowLeft: 'esq', KeyD: 'dir', ArrowRight: 'dir', ShiftLeft: 'turbo', ShiftRight: 'turbo', Space: 'pulo' };
addEventListener('keydown', (e) => {
  if (e.code === 'KeyP' || e.code === 'Escape') { if (!e.repeat) pausar(); return; }
  if (e.code === 'KeyC' && !e.repeat && estado !== 'menu') trocaCam();
  const m = MAPA[e.code]; if (!m || !$('menu').hidden) return; e.preventDefault(); tecla[m] = true;
});
addEventListener('keyup', (e) => { const m = MAPA[e.code]; if (m) tecla[m] = false; });
function soltarTudo() { for (const k in tecla) tecla[k] = false; dedo.dir = dedo.emp = 0; $('alav').firstElementChild.style.transform = ''; document.querySelectorAll('#toque .on').forEach((b) => b.classList.remove('on')); }
addEventListener('blur', soltarTudo);
document.addEventListener('visibilitychange', () => { if (document.hidden && (estado === 'jogo' || estado === 'conta')) pausar(); });
addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (!e.target.closest('#menu')) e.preventDefault(); }, { passive: false });
$('tela').addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) tecla.turbo = true; });
addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') tecla.turbo = false; });
for (const b of document.querySelectorAll('[data-k]')) {
  const k = b.dataset.k, sol = () => { tecla[k] = false; b.classList.remove('on'); };
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (x) {} tecla[k] = true; b.classList.add('on'); });
  b.addEventListener('pointerup', sol); b.addEventListener('pointercancel', sol); b.addEventListener('lostpointercapture', sol);
}
{
  const a = $('alav'), bot = a.firstElementChild; let id = null;
  const mexe = (e) => { const r = a.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 52, y = (e.clientY - r.top - r.height / 2) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } dedo.dir = Math.abs(x) < 0.12 ? 0 : -x; dedo.emp = Math.abs(y) < 0.4 ? 0 : y; bot.style.transform = `translate(${x * 40}px,${y * 40}px)`; };
  const sol = (e) => { if (e.pointerId !== id) return; id = null; dedo.dir = dedo.emp = 0; bot.style.transform = ''; };
  a.addEventListener('pointerdown', (e) => { e.preventDefault(); id = e.pointerId; try { a.setPointerCapture(id); } catch (x) {} mexe(e); });
  a.addEventListener('pointermove', (e) => { if (e.pointerId === id) mexe(e); }); a.addEventListener('pointerup', sol); a.addEventListener('pointercancel', sol);
}
let padAntes = false;
function lerControles() {
  const i = eu.in; let p = null; try { p = [...(navigator.getGamepads?.() || [])].find(Boolean); } catch (e) {}
  const b = (n) => p?.buttons[n]?.value || 0, ex = p && Math.abs(p.axes[0]) > 0.15 ? p.axes[0] : 0, ey = p && Math.abs(p.axes[1]) > 0.3 ? p.axes[1] : 0;
  i.dir = clamp((tecla.esq ? 1 : 0) - (tecla.dir ? 1 : 0) + dedo.dir - ex, -1, 1);
  i.ac = clamp((tecla.ac ? 1 : 0) - (tecla.re ? 1 : 0) + b(7) - b(6), -1, 1);
  i.turbo = !!tecla.turbo || b(1) > 0.5; i.pulo = !!tecla.pulo || b(0) > 0.5;
  i.empinar = clamp((tecla.re && !TOQUE ? 1 : 0) + dedo.emp + ey, -1, 1);
  if (b(3) > 0.5 && !padAntes) trocaCam(); padAntes = b(3) > 0.5;
}
function trocaCam() { camBola = !camBola; $('bCam').textContent = 'Câmera: ' + (camBola ? 'bola' : 'carro'); }
$('bCam').onclick = () => { trocaCam(); $('bCam').blur(); }; $('bPausa').onclick = pausar;
$('jogar').onclick = () => { ligarSom(); if (estado === 'pausa') pausar(); else comecar(); };
$('sair').onclick = () => { $('aviso').hidden = false; vitrine(); };
const rotSom = () => { $('som').textContent = 'Som: ' + (comSom ? 'ligado' : 'desligado'); }; rotSom();
$('som').onclick = () => { comSom = !comSom; guarda('som', comSom); if (saida) saida.gain.value = comSom ? 0.5 : 0; rotSom(); };
for (const [k, f] of [['modo', (v) => { modo = v; }], ['dif', (v) => { dif = v; }]]) {
  const bs = document.querySelectorAll(`[data-${k}]`), marca = (v) => { bs.forEach((b) => { const o = +b.dataset[k] === v; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); }); f(v); };
  bs.forEach((b) => { b.onclick = () => { marca(+b.dataset[k]); guarda(k, +b.dataset[k]); }; });
  const g = guarda(k); marca([0, 1, 2].includes(g) ? g : k === 'modo' ? 1 : 0);
}

// ---------- câmera ----------
const camDir = new V3(0, 0, 1), camUp = new V3(0, 1, 0), camAlvo = new V3(), nn = new V3(); let fov = 70;
function camera(dt) {
  if (estado === 'menu') {
    const a = Math.sin(relogio * 0.35) * 0.12, pe = innerWidth < innerHeight;
    cam.up.copy(UP); cam.position.set(4.2 + a * 6, 1.5, pe ? -8 : -12); cam.fov = pe ? 62 : 54;
    cam.lookAt(pe ? 1.7 : -0.6, pe ? -2.4 : 1.1, -22); cam.updateProjectionMatrix(); return;
  }
  const c = eu;
  camUp.lerp(c.chao ? c.up : UP, 1 - Math.exp(-(c.chao ? 7 : 3) * dt)).normalize();
  if (camBola && estado !== 'gol') { nn.copy(bola.pos).sub(c.pos); nn.addScaledVector(camUp, -nn.dot(camUp) * 0.65); }
  else { nn.copy(c.frente); if (!c.chao && c.vel.length() > 8) nn.lerp(vb.copy(c.vel).normalize(), 0.6); if (!c.chao) nn.y *= 0.4; }
  if (nn.lengthSq() > 0.01) { nn.normalize(); if (nn.dot(camDir) < -0.95) camDir.addScaledVector(c.esq, 0.1); camDir.lerp(nn, 1 - Math.exp(-7 * dt)).normalize(); }
  const pe = innerWidth < innerHeight;
  cam.position.copy(c.pos).addScaledVector(camDir, pe ? -10.5 : -9).addScaledVector(camUp, 3.7);
  for (let k = 0; k < 4; k++) { const d = dist(cam.position.x, cam.position.y, cam.position.z); if (d < 0.8) { normal(cam.position, nn); cam.position.addScaledVector(nn, 0.8 - d); } }
  if (tremor > 0) { tremor = Math.max(0, tremor - dt); cam.position.add(nn.set(sorte(-1, 1), sorte(-1, 1), sorte(-1, 1)).multiplyScalar(tremor * 0.25)); }
  camAlvo.copy(c.pos).addScaledVector(camDir, 7).addScaledVector(camUp, 1.6);
  cam.up.copy(camUp); cam.lookAt(camAlvo);
  fov += ((c.queimando ? 84 : 71) + (pe ? 8 : 0) - fov) * (1 - Math.exp(-5 * dt)); cam.fov = fov; cam.updateProjectionMatrix();
}

// ---------- laço principal ----------
function fisica(dt) {
  const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
  for (let s = 0; s < n; s++) {
    for (const c of carros) c.passo(h);
    if (estado !== 'gol') bola.passo(h);
    for (let a = 0; a < carros.length; a++) {
      const c = carros[a];
      if (estado !== 'gol') { const f = carroBola(c, bola); if (f > 3) { batidaSom(f); if (c === eu) tremor = Math.min(0.5, f / 90); const m = Math.min(40, f); vb.copy(bola.pos).add(c.pos).multiplyScalar(0.5); for (let k = 0; k < m; k++) part.nova(vb, sorte(-9, 9), sorte(0, 11), sorte(-9, 9), sorte(0.2, 0.5), 0.35, 1, 1, 0.9, 0.6); } }
      for (let b = a + 1; b < carros.length; b++) { const f = carroCarro(c, carros[b]); if (f > 6) batidaSom(f * 0.7); }
      if (c.pulou) { c.pulou = false; if (c === eu) tom(180, 420, 0.14, 0.18, 'triangle'); }
      if (c.turbo < 100) for (const k of cristais) if (!k.volta && k.centro.distanceToSquared(c.pos) < 8.5) {
        k.volta = CFG.CRISTAL_VOLTA; c.turbo = Math.min(100, c.turbo + CFG.CRISTAL);
        for (let q = 0; q < 22; q++) part.nova(k.centro, sorte(-7, 7), sorte(-2, 9), sorte(-7, 7), sorte(0.3, 0.7), 0.5, 1, 0.3, 0.95, 1);
        if (c === eu) { tom(660, 1320, 0.18, 0.25, 'triangle'); $('medidor').classList.add('pegou'); setTimeout(() => $('medidor').classList.remove('pegou'), 350); }
      }
    }
    if (bola.batida) { if (bola.batida > 9) batidaSom(bola.batida * 0.5); bola.batida = 0; }
    if (estado === 'jogo' && Math.abs(bola.pos.z) > CFG.L + CFG.BOLA_R * 0.8) { gol(bola.pos.z > 0 ? 0 : 1); return; }
  }
}
const pe = new V3();
function desenhar(dt) {
  for (const c of carros) {
    const m = c.m; m.position.copy(c.pos); m.quaternion.copy(c.q);
    const f = c.vel.dot(c.frente);
    for (const r of m.rodas) { r.w.rotation.x += (estado === 'menu' ? 6 : f) / r.r * dt; if (r.frente) r.eixo.rotation.y = estado === 'menu' ? (c.time ? 0 : 0.35) : c.dirSuave * 0.45; }
    m.fogo.visible = c.queimando;
    if (c.queimando) {
      m.fogo.children.forEach((k) => { if (k.isGroup) k.scale.set(sorte(0.85, 1.1), sorte(0.85, 1.1), sorte(0.75, 1.2)); });
      c.resto += dt * 95; // chamas curtas saindo dos dois escapamentos
      while (c.resto > 1) { c.resto--; for (const e of m.escapes) {
        pe.copy(e).applyQuaternion(c.q).add(c.pos).addScaledVector(c.vel, -Math.random() * dt); const v = sorte(5, 10), k = 0.7;
        part.nova(pe, c.vel.x * k - c.frente.x * v + sorte(-0.8, 0.8), c.vel.y * k - c.frente.y * v + sorte(-0.4, 1.1), c.vel.z * k - c.frente.z * v + sorte(-0.8, 0.8), sorte(0.08, 0.2), sorte(0.32, 0.6), 0);
        if (Math.random() < 0.06) part.nova(pe, c.vel.x * 0.4 + sorte(-2, 2), c.vel.y * 0.4 + sorte(0, 3), c.vel.z * 0.4 + sorte(-2, 2), sorte(0.3, 0.6), 0.14, 1, 1, 0.6, 0.15);
      } }
    }
  }
  const q = estado === 'menu' ? carros[1] : eu; clarao.intensity = q.queimando ? sorte(26, 40) : 0; clarao.position.copy(q.pos).addScaledVector(q.frente, -3.2);
  bolaV.position.copy(bola.pos); bolaV.quaternion.copy(bola.q);
  if (estado !== 'menu') { mira.visible = bolaV.visible && bola.pos.y > 3; const k = 1 + bola.pos.y / 22; mira.scale.set(k, k, 1); mira.position.set(bola.pos.x, 0.08, bola.pos.z); }
  for (const c of cristais) { c.v.gema.visible = !c.volta; c.v.gema.rotation.y = relogio * 1.8; c.v.gema.position.y = 1.5 + Math.sin(relogio * 2.4 + c.p.x) * 0.15; }
  part.passo(dt);
  va.copy(eu.pos); va.y = 0; sol.target.position.copy(va); sol.position.copy(va).add(estado === 'menu' ? vb.set(26, 40, 44) : vb.set(24, 62, -22));
}
function hud() {
  const t = Math.round(eu.turbo); $('turboN').textContent = t; $('arcoT').style.strokeDasharray = `${eu.turbo * 0.75} 100`; $('medidor').classList.toggle('vazio', t === 0);
  const par = eu.chao && eu.n.y < 0.45; $('ader').classList.toggle('on', par);
  if (par) { $('aderTxt').textContent = eu.n.y < -0.5 ? 'No teto' : 'Na parede'; $('aderBarra').style.width = eu.aderencia * 100 + '%'; }
  // seta que aponta para a bola quando ela sai da tela
  va.copy(bola.pos).applyMatrix4(cam.matrixWorldInverse); const tras = va.z > 0; va.copy(bola.pos).project(cam);
  const s = $('seta'), fora = tras || Math.abs(va.x) > 1 || Math.abs(va.y) > 1; s.style.display = fora && bolaV.visible ? 'block' : 'none';
  if (fora) { let x = tras ? -va.x : va.x, y = tras ? -va.y : va.y; const k = 0.74 / Math.max(Math.abs(x), Math.abs(y), 0.01); x *= k; y *= k; s.style.transform = `translate(${(x + 1) / 2 * innerWidth}px,${(1 - y) / 2 * innerHeight}px)`; s.firstElementChild.style.transform = `rotate(${Math.atan2(x * innerWidth, y * innerHeight)}rad)`; }
  if (AC) { const ta = AC.currentTime, on = estado === 'jogo' || estado === 'conta'; motor.frequency.setTargetAtTime(48 + eu.vel.length() * 3.4, ta, 0.06); motorG.gain.setTargetAtTime(on ? 0.1 : 0, ta, 0.1); turboG.gain.setTargetAtTime(on && eu.queimando ? 0.5 : 0, ta, 0.05); }
}
function tamanho() { R.setPixelRatio(nitidez); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); part.mat.uniforms.esc.value = innerHeight * nitidez * 0.75; }
addEventListener('resize', tamanho); tamanho();

function avancar(dt) {
  if (estado !== 'pausa') relogio += dt;
  if (estado === 'conta') {
    const a = Math.ceil(contagem); contagem -= dt; const b = Math.ceil(contagem);
    if (a !== b || !$('aviso').textContent) { if (b > 0 && b < 4) { aviso(b); tom(440, 440, 0.15, 0.25, 'square'); } }
    if (contagem <= 0) { estado = 'jogo'; aviso('Vai!'); tom(880, 880, 0.35, 0.25, 'square'); setTimeout(() => { if ($('aviso').textContent === 'Vai!') aviso(''); }, 700); }
  }
  if (estado === 'jogo' || estado === 'gol') {
    lerControles(); for (const c of carros) if (c.bot) pensar(c, dt);
    fisica(dt);
    for (const c of cristais) c.volta = Math.max(0, c.volta - dt);
  }
  if (estado === 'jogo') {
    if (modo === 0) ; // treino não tem relógio
    else if (extra) tempo += dt; else { tempo -= dt; if (tempo <= 0) { tempo = 0; if (gols[0] !== gols[1]) fim(); else { extra = true; aviso('Empate', 'Quem fizer o gol ganha'); setTimeout(() => { if (estado === 'jogo') aviso(''); }, 1800); } } }
    placar();
  } else if (estado === 'gol') { espera -= dt; if (espera <= 0) { bolaV.visible = true; aviso(''); if (extra) fim(); else posicionar(); } }
  if (estado === 'fim') for (const c of carros) c.queimando = false;
  if (estado !== 'pausa') { desenhar(dt); camera(dt); if (estado !== 'menu') hud(); }
  else if (AC) { motorG.gain.value = 0; turboG.gain.value = 0; }
}
let ult = performance.now(), media = 16, quadros = 0;
function quadro(agora) {
  requestAnimationFrame(quadro);
  const ms = agora - ult; ult = agora; if (!window.TG.manual) avancar(clamp(ms / 1000, 0.001, 0.05));
  R.render(cena, cam);
  // aparelho lento: diminui um pouco a nitidez para o jogo não travar
  media = lerp(media, ms, 0.04); if (++quadros > 90 && media > 24 && nitidez > 0.8) { nitidez = Math.max(0.8, nitidez * 0.8); tamanho(); quadros = 0; media = 16; }
}
window.TG = { avancar, tecla, bola, get eu() { return eu; }, get carros() { return carros; }, get gols() { return gols; }, get estado() { return estado; }, get tempo() { return tempo; } };
vitrine(); requestAnimationFrame(quadro);
}
