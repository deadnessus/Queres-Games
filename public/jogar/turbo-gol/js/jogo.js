// JOGO: regras, adversários, loja, treino, câmera, som e controles.
{
const $ = (i) => document.getElementById(i);
const TOQUE = matchMedia('(pointer: coarse)').matches; if (TOQUE) document.body.classList.add('toque');
const guarda = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('turbogol-' + k)); localStorage.setItem('turbogol-' + k, JSON.stringify(v)); } catch (e) { return null; } };
const num = (v, d = 0) => (Number.isFinite(v) ? v : d);

// ---------- loja ----------
// notas: velocidade, curva, resistência, quebrar, pular
const CARROS = {
  faisca: ['Faísca', 'Bom em tudo', [3, 3, 3, 3, 3]],
  raio: ['Raio', 'Velocidade', [5, 3, 2, 3, 2]],
  gato: ['Gato', 'Curva', [3, 5, 2, 2, 3]],
  tanque: ['Tanque', 'Resistência', [2, 2, 5, 4, 2]],
  martelo: ['Martelo', 'Bom em quebrar', [3, 2, 3, 5, 2]],
  canguru: ['Canguru', 'Bom em pular', [3, 3, 2, 2, 5]],
  foguete: ['Foguete', 'Veloz e pula', [5, 2, 2, 2, 4]],
  besouro: ['Besouro', 'Curva e forte', [2, 5, 4, 2, 2]],
  caminhao: ['Caminhão', 'Muito forte', [2, 1, 5, 5, 1]],
};
const ITENS = {
  tipo: Object.fromEntries(Object.entries(CARROS).map(([k, v]) => [k, v[0]])),
  cor: { time: 'Do time', vermelho: 'Vermelho', rosa: 'Rosa', roxo: 'Roxo', verde: 'Verde', amarelo: 'Amarelo', turquesa: 'Turquesa', branco: 'Branco', preto: 'Preto', laranja: 'Laranja', azul: 'Azul', lima: 'Limão', dourado: 'Dourado', vinho: 'Vinho' },
  pintura: { lisa: 'Normal', listras: 'Listras', bolinhas: 'Bolinhas', xadrez: 'Xadrez', raios: 'Raios', estrelas: 'Estrelas' },
  roda: { classica: 'Clássica', ouro: 'De ouro', neon: 'Neon', disco: 'Disco', gigante: 'Gigante', gelo: 'De gelo', fogo: 'De fogo', arco: 'Colorida' },
  enfeite: { nada: 'Nenhum', bandeira: 'Bandeira', coroa: 'Coroa', chapeu: 'Chapéu de festa', pato: 'Patinho', cartola: 'Cartola', oculos: 'Óculos', unicornio: 'Unicórnio', asas: 'Asas', antena: 'Antena', sorvete: 'Sorvete' },
  rastro: { fogo: 'Fogo', arco: 'Arco-íris', gelo: 'Gelo', folhas: 'Folhas', chiclete: 'Chiclete', ouro: 'Ouro', galaxia: 'Galáxia', neve: 'Neve' },
  buzina: { bip: 'Bi-bi', pato: 'Pato', vaca: 'Vaca', trem: 'Trem', musica: 'Musiquinha', robo: 'Robô' },
  festa: { time: 'Do time', confete: 'Confete', fogos: 'Fogos', estrelas: 'Estrelas', bolhas: 'Bolhas' },
};
const limpa = (c) => { const o = {}; for (const k in ITENS) o[k] = c && Object.hasOwn(ITENS[k], c[k]) ? c[k] : Object.keys(ITENS[k])[0]; return o; };
let meu = limpa(guarda('carro'));

// ---------- moedas (de brincadeira, guardadas só neste aparelho) ----------
const PRECOS = {
  tipo: { foguete: 300, besouro: 300, caminhao: 500 },
  cor: { laranja: 60, azul: 60, lima: 60, vinho: 60, dourado: 200 },
  pintura: { listras: 100, bolinhas: 100, xadrez: 100, raios: 120, estrelas: 150 },
  roda: { gelo: 150, fogo: 150, arco: 250 },
  enfeite: { antena: 80, cartola: 100, oculos: 100, sorvete: 150, unicornio: 200, asas: 300 },
  rastro: { neve: 120, ouro: 200, galaxia: 200 },
  buzina: { pato: 50, vaca: 50, trem: 80, robo: 80, musica: 100 },
  festa: { confete: 150, bolhas: 150, estrelas: 200, fogos: 250 },
};
let moedas = Math.max(0, num(guarda('moedas'), 100)), ganhas = 0;
const guardadas = guarda('compras'), compras = new Set(Array.isArray(guardadas) ? guardadas : []);
const preco = (k, id) => (compras.has(k + ':' + id) ? 0 : PRECOS[k]?.[id] || 0);
function ganhar(n) { moedas += n; ganhas += n; guarda('moedas', moedas); }

// ---------- cena ----------
const R = new THREE.WebGLRenderer({ canvas: $('tela'), antialias: true, powerPreference: 'high-performance' });
let nitidez = Math.min(devicePixelRatio || 1, TOQUE ? 1.6 : 2);
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const cena = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(70, 1, 0.2, 1400);
{ // reflexos na lataria: um estúdio simples com painéis de luz
  const s = new THREE.Scene(); s.background = new THREE.Color(0x24343c);
  const p = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  p(0xffffff, 7, 6, 2, 8, 9, 0); p(0xffffff, 7, 6, 2, -8, 9, 0); p(0xe0f4ff, 5, 8, 2, 0, 9, 9); p(0xe0f4ff, 5, 8, 2, 0, 9, -9); p(0x2f6a28, 0.7, 40, 40, 0, -6, 0.01); p(0x9fc4c4, 0.9, 30, 5, 0, 1, 15); p(0x9fc4c4, 0.9, 30, 5, 0, 1, -15);
  const pm = new THREE.PMREMGenerator(R); cena.environment = pm.fromScene(s, 0.02).texture; cena.environmentIntensity = 0.75;
}
const hemi = new THREE.HemisphereLight(0xffffff, 0x333333, 1.1); cena.add(hemi);
const sol = new THREE.DirectionalLight(0xfff2dc, 2.4); sol.castShadow = true; sol.shadow.mapSize.setScalar(TOQUE ? 1024 : 2048);
Object.assign(sol.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 140 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05;
cena.add(sol, sol.target);
const part = new Particulas(2600); cena.add(part.obj);
const bola = new Bola();
const mira = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.75, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); mira.rotation.x = -Math.PI / 2; cena.add(mira);
const guia = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.7, 32), new THREE.MeshBasicMaterial({ color: 0xffe66a, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide })); guia.rotation.x = -Math.PI / 2; guia.visible = false; cena.add(guia);

// mapa: apaga o anterior e constrói o novo
let mapaAtual = '', arena = null, bolaV = null;
function apagar(o) { o.traverse((k) => { k.geometry?.dispose(); for (const m of [].concat(k.material || [])) { if (m.map && m.map !== brilhoTex) m.map.dispose(); m.dispose(); } }); cena.remove(o); }
function usarMapa(nome) {
  if (nome === mapaAtual) return; mapaAtual = nome; const M = MAPAS[nome];
  if (arena) { apagar(arena); apagar(bolaV); }
  arena = new THREE.Group(); criarArena(arena, nome); cena.add(arena);
  bolaV = criarBola(nome); cena.add(bolaV);
  cena.fog = M.nevoa ? new THREE.Fog(...M.nevoa) : null;
  hemi.color.set(M.luz[0]); hemi.groundColor.set(M.luz[1]); hemi.intensity = M.luz[2];
}

// cristais: 20 no chão e 4 nas paredes
const cristais = [];
for (const [x, z] of [[0, 56], [0, -56], [58, 0], [-58, 0], [54, 76], [-54, 76], [54, -76], [-54, -76], [30, 32], [-30, 32], [30, -32], [-30, -32], [28, 0], [-28, 0], [0, 90], [0, -90], [58, 38], [-58, 38], [58, -38], [-58, -38]]) cristais.push({ p: new V3(x, 0, z), n: new V3(0, 1, 0) });
for (const x of [-1, 1]) for (const z of [-34, 34]) cristais.push({ p: new V3(x * CFG.W, 15, z), n: new V3(-x, 0, 0) });
for (const c of cristais) { c.v = criarCristal(); c.v.position.copy(c.p); c.v.quaternion.setFromUnitVectors(UP, c.n); c.centro = c.p.clone().addScaledVector(c.n, 1.2); c.volta = 0; cena.add(c.v); }

// ---------- som e música calma ----------
let AC, saida, musG, motor, motorG, turboG, ruidoB, comSom = guarda('som') !== false, comMusica = guarda('musica') !== false;
function ligarSom() {
  if (AC) { AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); saida = AC.createGain(); saida.gain.value = comSom ? 0.45 : 0; saida.connect(AC.destination);
    musG = AC.createGain(); musG.gain.value = comMusica ? 1 : 0; musG.connect(saida);
    ruidoB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = ruidoB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    motor = AC.createOscillator(); motor.type = 'triangle'; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380; motorG = AC.createGain(); motorG.gain.value = 0; motor.connect(f).connect(motorG).connect(saida); motor.start();
    const n = AC.createBufferSource(); n.buffer = ruidoB; n.loop = true; const f2 = AC.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 520; f2.Q.value = 0.6; turboG = AC.createGain(); turboG.gain.value = 0; n.connect(f2).connect(turboG).connect(saida); n.start();
    musica(); setInterval(musica, 4000);
  } catch (e) { AC = null; }
}
let acorde = 0;
function musica() {
  if (!AC || !comMusica || !comSom || document.hidden) return;
  const notas = [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 392]][acorde++ % 4], a = AC.currentTime;
  notas.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f / 2; g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(0.055, a + 1.6); g.gain.linearRampToValueAtTime(0.0001, a + 4.8); o.connect(g).connect(musG); o.start(a); o.stop(a + 5); });
  for (let k = 0; k < 3; k++) { const f = notas[Math.random() * 4 | 0] * 2; tom(f, f, 1.4, 0.05, 'sine', 0.4 + k * 1.2, musG); }
}
function tom(f0, f1, t, vol, tipo = 'sine', atraso = 0, destino = saida) {
  if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), a = AC.currentTime + atraso; o.type = tipo;
  o.frequency.setValueAtTime(f0, a); o.frequency.exponentialRampToValueAtTime(f1, a + t); g.gain.setValueAtTime(vol, a); g.gain.exponentialRampToValueAtTime(0.001, a + t); o.connect(g).connect(destino); o.start(a); o.stop(a + t);
}
function chiado(t, vol, freq) {
  if (!AC) return; const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); s.buffer = ruidoB; f.type = 'lowpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + t); s.connect(f).connect(g).connect(saida); s.start(); s.stop(AC.currentTime + t);
}
const batidaSom = (f) => { const v = clamp(f / 50, 0.1, 0.6); tom(150, 55, 0.22, v); chiado(0.1, v * 0.4, 1000); };

// ---------- estado ----------
let opc = { mapa: 'grama', tam: 2, dif: 0 }, tipoJogo = 'partida', estado = 'loja', carros = [], eu = null, gols = [0, 0], tempo = 240, contagem = 0, espera = 0, extra = false, camBola = false, olhaCeu = false, pausado = false, tremor = 0, relogio = 0, amassa = 0;
let convidado = null; // {peer} quando estou na partida de outra pessoa
const DIFS = [{ ac: 0.62, turbo: 0.06, erro: 8, prev: 0.3 }, { ac: 0.85, turbo: 0.35, erro: 3.5, prev: 0.7 }, { ac: 1, turbo: 0.85, erro: 1, prev: 1 }];
const aviso = (t, s = '') => { const a = $('aviso'); a.textContent = t; if (s) { const k = document.createElement('small'); k.textContent = s; a.append(k); } };
let recadoT; const recado = (t) => { $('recado').textContent = t; clearTimeout(recadoT); recadoT = setTimeout(() => { $('recado').textContent = ''; }, 3500); };

function limparCarros() { for (const c of carros) if (c.m) apagar(c.m); carros = []; }
function novoCarro(time, bot, cfg) {
  const c = new Carro(time, bot); c.cfg = limpa(cfg); c.atributos(CARROS[c.cfg.tipo][2]); c.m = criarCarro(time, c.cfg); cena.add(c.m);
  c.resto = 0; c.alvo = new V3(); c.pensa = 0; c.desvio = new V3(); c.peer = null; c.pulos_ = null; c.puloT = 0; carros.push(c); return c;
}
function trocarCarro(c, cfg) { c.cfg = limpa(cfg); c.atributos(CARROS[c.cfg.tipo][2]); apagar(c.m); c.m = criarCarro(c.time, c.cfg); cena.add(c.m); }
const cfgBot = () => { const s = (o) => { const k = Object.keys(o); return k[Math.random() * k.length | 0]; }; return { tipo: s(CARROS), cor: 'time', pintura: 'lisa', roda: 'classica', enfeite: 'nada', rastro: 'fogo' }; };
function montar() {
  limparCarros();
  eu = novoCarro(0, false, meu);
  if (tipoJogo !== 'partida') return;
  for (let i = 1; i < opc.tam; i++) novoCarro(0, true, cfgBot());
  for (let i = 0; i < opc.tam; i++) novoCarro(1, true, cfgBot());
}
const VAGAS = [[0, 40], [-20, 58], [20, 58], [0, 76]];
function nascer(c, i) { const s = c.time ? 1 : -1, [x, z] = VAGAS[i % 4]; c.zerar(x * -s, z * s, c.time ? Math.PI : 0); }
function posicionar() {
  bola.zerar(); bolaV.visible = true;
  const k = [0, 0]; for (const c of carros) { nascer(c, k[c.time]++); c.m.visible = true; }
  for (const c of cristais) c.volta = 0;
  camDir.set(0, 0, 1); camUp.copy(UP);
  if (tipoJogo === 'partida') { contagem = 3.2; estado = 'conta'; } else { estado = 'jogo'; aviso(''); }
}
function entrarNoCampo() {
  $('menu').hidden = true; $('hud').hidden = false; $('ajuda').hidden = tipoJogo !== 'ajuda'; guia.visible = false; pausado = false; olhaCeu = false; rotCeu(); cam.clearViewOffset(); document.activeElement?.blur();
  $('medidor').hidden = false;
}
function comecar(tipo) {
  tipoJogo = tipo; ganhas = 0; convidado = null; Online.manda({ j: null, i: null, h: null });
  usarMapa(opc.mapa); gols = [0, 0]; tempo = 240; extra = false; montar(); entrarNoCampo(); posicionar(); placar();
  if (tipo === 'ajuda') { licao = 0; licaoT = 0; novaLicao(); }
}
function placar() {
  $('golsL').textContent = gols[0]; $('golsA').textContent = gols[1];
  const s = Math.max(0, Math.ceil(tempo)); $('tempo').textContent = tipoJogo !== 'partida' ? 'Treino' : (extra ? '+' : '') + (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0');
}

// ---------- telas do menu ----------
function tela_(nome, titulo, sub) {
  for (const s of document.querySelectorAll('[data-tela]')) s.hidden = s.dataset.tela !== nome;
  $('titulo').textContent = titulo; $('sub').textContent = sub; $('menu').hidden = false; $('menu').dataset.atual = nome; $('menu').scrollTop = 0;
  enquadrar();
}
function vitrine() { // o meu carro parado, para ver no menu e na loja
  if (convidado || carros.length !== 1 || estado !== 'loja' && estado !== 'menu') {
    convidado = null; Online.manda({ h: null, j: null, i: null }); usarMapa(opc.mapa); limparCarros(); eu = novoCarro(0, false, meu);
  }
  eu.zerar(0, -20, 0.6); bola.zerar(); bola.pos.set(-7, CFG.BOLA_R, -12); bolaV.visible = true; mira.visible = guia.visible = false;
  aviso(''); $('hud').hidden = true; pausado = false; part.vida.fill(0);
}
function menu() { if (estado !== 'menu') { if (estado !== 'loja') { estado = 'x'; } vitrine(); estado = 'menu'; } tela_('inicio', 'Turbo Gol', 'Futebol de carros, com calma. Faça o gol no lado azul.'); }
function loja() { if (estado !== 'loja') { vitrine(); estado = 'loja'; } tela_('loja', 'Loja', ''); saldo(); desenharLoja(); }
let aba = 'tipo';
const NOMES = { tipo: 'Carros', cor: 'Cores', pintura: 'Pinturas', roda: 'Rodas', enfeite: 'Enfeites', rastro: 'Rastros', buzina: 'Buzinas', festa: 'Festa de gol' };
function desenharLoja() {
  const box = $('prateleiras'), abas = $('abas'), k = aba; box.textContent = ''; abas.textContent = '';
  for (const id in ITENS) {
    const b = document.createElement('button'); b.textContent = NOMES[id]; b.dataset.aba = id; b.className = id === k ? 'on' : ''; b.setAttribute('aria-pressed', id === k);
    b.onclick = () => { aba = id; desenharLoja(); box.scrollTop = 0; }; abas.append(b);
  }
  const l = document.createElement('div'); l.className = 'fila';
  for (const id in ITENS[k]) {
    const b = document.createElement('button'); b.className = 'item' + (meu[k] === id ? ' on' : ''); b.setAttribute('aria-pressed', meu[k] === id); b.dataset.item = k + ':' + id;
    const n = document.createElement('b'); n.textContent = ITENS[k][id]; b.append(n);
    if (k === 'tipo') {
      const [, bom, notas] = CARROS[id]; const e = document.createElement('em'); e.textContent = bom; b.append(e);
      ['Veloc.', 'Curva', 'Resist.', 'Quebrar', 'Pular'].forEach((t, i) => { const s = document.createElement('span'); s.textContent = t; const m = document.createElement('i'); m.style.setProperty('--n', notas[i]); s.append(m); b.append(s); });
    }
    const custa = preco(k, id);
    if (custa) { const p = document.createElement('small'); p.textContent = custa + ' moedas'; b.append(p); b.classList.add('pago'); }
    if (k === 'cor') { b.style.setProperty('--c', id === 'time' ? '#ff7a1a' : '#' + CORES[id].toString(16).padStart(6, '0')); b.classList.add('tinta'); }
    b.onclick = () => {
      const x = box.scrollTop, valor = preco(k, id);
      if (valor > moedas) { $('sub').textContent = `Faltam ${valor - moedas} moedas. Jogue para ganhar mais!`; return; }
      if (valor) { moedas -= valor; compras.add(k + ':' + id); guarda('moedas', moedas); guarda('compras', [...compras]); ligarSom(); tom(880, 1320, 0.2, 0.15, 'triangle'); }
      saldo(); meu[k] = id; guarda('carro', meu); trocarCarro(eu, meu); eu.zerar(0, -20, 0.6); if (k === 'buzina') { ligarSom(); buzinar(); } if (k === 'festa') { ligarSom(); festejar(va.set(eu.pos.x, 3, eu.pos.z), eu.time, 160); } desenharLoja(); box.scrollTop = x; };
    l.append(b);
  }
  box.append(l);
}
const saldo = () => { $('sub').textContent = `Você tem ${moedas} moedas.`; };

// ---------- buzina e festa de gol ----------
const BUZINAS = {
  bip: [[440, 440, 0.14, 'square', 0], [440, 440, 0.22, 'square', 0.2]],
  pato: [[620, 330, 0.18, 'sawtooth', 0], [620, 300, 0.24, 'sawtooth', 0.22]],
  vaca: [[180, 120, 0.8, 'sawtooth', 0]],
  trem: [[311, 311, 0.7, 'triangle', 0], [370, 370, 0.7, 'triangle', 0], [466, 466, 0.7, 'triangle', 0]],
  musica: [[523, 523, 0.14, 'square', 0], [659, 659, 0.14, 'square', 0.15], [784, 784, 0.14, 'square', 0.3], [1047, 1047, 0.3, 'square', 0.45]],
  robo: [[200, 900, 0.16, 'square', 0], [900, 200, 0.16, 'square', 0.18], [500, 1200, 0.12, 'square', 0.36]],
};
let buzinou = -1;
function buzinar() {
  if (relogio - buzinou < 0.7) return; buzinou = relogio;
  for (const [f0, f1, t, tipo, atraso] of BUZINAS[meu.buzina]) tom(f0, f1, t, tipo === 'triangle' ? 0.16 : 0.07, tipo, atraso);
}
function festejar(p, t, n = 700) {
  const estilo = meu.festa, meuGol = t === eu.time, e = meuGol ? estilo : 'time', base = t === 0 ? [1, 0.5, 0.12] : [0.2, 0.65, 1];
  const q = new THREE.Color(), centros = e === 'fogos' ? [0, 1, 2, 3, 4].map(() => [new V3(p.x + sorte(-18, 18), p.y + sorte(4, 18), p.z + sorte(-12, 12)), new THREE.Color().setHSL(Math.random(), 1, 0.6)]) : null;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, y = sorte(-0.3, 1), r = Math.sqrt(Math.max(0, 1 - y * y));
    let v = sorte(6, 46), dura = sorte(0.7, 2.2), tam = sorte(0.6, 2.2), tipo = 1, o = p, cor = Math.random() < 0.3 ? [1, 1, 1] : base;
    if (e === 'confete') { q.setHSL(Math.random(), 1, 0.55); cor = [q.r, q.g, q.b]; dura = sorte(1.2, 2.8); tam = sorte(0.8, 1.4); }
    if (e === 'fogos') { const c = centros[i % 5]; o = c[0]; cor = [c[1].r, c[1].g, c[1].b]; v = sorte(10, 22); tipo = 2; }
    if (e === 'estrelas') { cor = Math.random() < 0.4 ? [1, 1, 1] : [1, 0.82, 0.2]; tam = sorte(1.2, 3.6); v = sorte(4, 30); tipo = 2; }
    if (e === 'bolhas') { cor = [0.4, 0.8, 1]; tam = sorte(1.5, 3.8); v = sorte(2, 16); dura = sorte(1.4, 2.8); tipo = 2; }
    part.nova(o, Math.cos(a) * r * v, y * v, Math.sin(a) * r * v, dura, tam, tipo, ...cor);
  }
}

// ---------- pausa e fim ----------
function pausar() {
  if (!$('menu').hidden && !pausado) return;
  pausado = !pausado;
  if (pausado) { soltarTudo(); $('aviso').hidden = true; tela_('pausa', 'Pausa', convidado || temGente() ? 'A partida continua, porque tem mais gente jogando.' : 'A partida está parada. Respire um pouco.'); }
  else { $('aviso').hidden = false; $('menu').hidden = true; cam.clearViewOffset(); document.activeElement?.blur(); }
}
function sair() { $('aviso').hidden = false; pausado = false; estado = 'x'; limparCarros(); eu = novoCarro(0, false, meu); estado = 'menu'; convidado = null; Online.manda({ h: null, j: null, i: null }); usarMapa(opc.mapa); vitrine(); menu(); }
function fim() {
  estado = 'fim'; aviso(''); soltarTudo(); pausado = false;
  const meuT = eu.time, ganhei = gols[meuT] > gols[1 - meuT];
  ganhar(ganhei ? 80 : 30);
  if (ganhei) [523, 659, 784, 1047].forEach((f, i) => tom(f, f, 0.45, 0.2, 'triangle', i * 0.16));
  tela_('fim', ganhei ? 'Você venceu' : 'Fim de jogo', `Laranja ${gols[0]} x ${gols[1]} Azul. ${ganhei ? 'Mandou bem!' : 'Foi por pouco. Quer tentar de novo?'} Você ganhou ${ganhas} moedas nesta partida e tem ${moedas}.`);
  $('denovo').hidden = !!convidado;
}

// ---------- gol ----------
function explosao(t, p) {
  tremor = 2.4; const tl = $('tela'); tl.classList.remove('treme'); void tl.offsetWidth; tl.classList.add('treme');
  festejar(p, t);
  if (tipoJogo === 'partida' && eu && t === eu.time) { ganhar(20); recado('+20 moedas pelo gol!'); }
  bolaV.visible = false; tom(90, 28, 1.3, 0.8); chiado(1.4, 0.6, 700); [392, 523, 659, 784].forEach((f, i) => tom(f, f, 0.8, 0.14, 'triangle', 0.15 + i * 0.14));
}
function gol(t) {
  gols[t]++; placar(); estado = 'gol'; espera = 3.2;
  aviso('GOOOL!', t === 0 ? 'Gol do laranja' : 'Gol do azul'); explosao(t, bola.pos);
  // os carros saem voando e rodopiando
  for (const k of carros) { const d = k.pos.distanceTo(bola.pos), f = 0.35 + 0.65 * Math.max(0, 1 - d / 70); k.vel.add(k.pos.clone().sub(bola.pos).setY(0).normalize().multiplyScalar(38 * f)); k.vel.y += 24 * f; k.soltou = 0.6; k.voando = 1.8; k.giroLouco.set(sorte(-1, 1), sorte(-0.3, 0.3), sorte(-1, 1)).normalize(); }
}

// ---------- quebrar carro ----------
function quebrou(c) {
  for (let i = 0; i < 160; i++) part.nova(c.pos, sorte(-16, 16), sorte(0, 22), sorte(-16, 16), sorte(0.5, 1.3), sorte(0.4, 1.4), 1, 1, sorte(0.4, 0.9), 0.15);
  batidaSom(45); if (c === eu) { tremor = 1; recado('Seu carro quebrou. Volta em 3 segundos.'); }
}
// segundos de turbo para quebrar: 2 no carro normal, 1 no carro bom em quebrar (e meio a mais contra os muito resistentes)
const tempoParaQuebrar = (atk, def) => (atk.que >= 4 ? 1 : 2) + (def && def.res >= 5 ? 0.5 : 0);
function batida(a, b, va_, vb_, f) {
  if (a.time === b.time || f < 8) return;
  const [atk, def] = va_ >= vb_ ? [a, b] : [b, a];
  if (atk.turboT < tempoParaQuebrar(atk, def)) return;
  if (atk === eu) { ganhar(10); recado('Quebrou! +10 moedas'); }
  def.morto = 3; def.m.visible = false; quebrou(def);
}

// ---------- adversários ----------
const va = new V3(), vb = new V3();
function pensar(c, dt) {
  const D = c.time === 0 ? DIFS[1] : DIFS[opc.dif], s = c.time === 0 ? 1 : -1, i = c.in; // ataca na direção z = s
  c.pensa -= dt;
  if (c.pensa <= 0) { c.pensa = sorte(0.5, 1.1); c.desvio.set(sorte(-1, 1), 0, sorte(-1, 1)).multiplyScalar(D.erro * 0.5); c.querTurbo = Math.random() < D.turbo; }
  const dist2 = c.pos.distanceTo(bola.pos), t = clamp(dist2 / 30, 0, 1.6) * D.prev;
  va.copy(bola.pos).addScaledVector(bola.vel, t); va.x = clamp(va.x, -CFG.W + 4, CFG.W - 4); va.z = clamp(va.z, -CFG.L + 1, CFG.L - 1);
  // quantos do meu time estão mais perto da bola do que eu (0 = eu ataco)
  let ordem = 0; for (const k of carros) if (k !== c && k.time === c.time && !k.morto && k.pos.distanceTo(bola.pos) + 3 < dist2) ordem++;
  const alvo = c.alvo;
  if (ordem === 1) alvo.set(va.x * 0.3 + (c.pos.x > va.x ? 24 : -24), 0, va.z - s * 28);
  else if (ordem > 1) alvo.set(va.x * 0.4 + (ordem === 3 ? (c.pos.x > 0 ? 12 : -12) : 0), 0, lerp(va.z, -s * CFG.L, 0.65));
  else {
    vb.set(-va.x * 0.75, 0, s * (CFG.L + 4) - va.z).normalize(); // da bola para o gol
    if ((c.pos.z - va.z) * s > 1) alvo.set(va.x + (c.pos.x > va.x ? 7 : -7), 0, va.z - s * 9); // dá a volta para não fazer gol contra
    else alvo.copy(va).addScaledVector(vb, -clamp(dist2 * 0.35, 1, 8)).add(c.desvio);
  }
  if (c.turbo < 30 && dist2 > 16) { let m = 34; for (const k of cristais) if (!k.volta && k.n.y > 0.5) { const d = k.p.distanceTo(c.pos); if (d < m) { m = d; alvo.copy(k.p); } } }
  alvo.x = clamp(alvo.x, -CFG.W + 3, CFG.W - 3); alvo.z = clamp(alvo.z, -CFG.L - 2, CFG.L + 2);
  if (Math.abs(c.pos.z) > CFG.L - 1 && Math.abs(alvo.z) < CFG.L - 2) alvo.set(clamp(alvo.x, -6, 6), 0, Math.sign(c.pos.z) * (CFG.L - 10)); // sai de dentro do gol
  va.copy(alvo).sub(c.pos); const ang = Math.atan2(va.dot(c.esq), va.dot(c.frente));
  i.dir = clamp(ang * 2.4, -1, 1); i.ac = Math.abs(ang) > 1.7 && va.length() < 14 ? 0.45 : D.ac; i.empinar = 0;
  i.turbo = c.querTurbo && Math.abs(ang) < 0.25 && va.length() > 9 && c.chao && c.n.y > 0.9;
  if (ordem > 0 && va.length() < 6) { i.ac = 0; i.turbo = false; }
  i.pulo = ordem === 0 && c.chao && dist2 < 8 && bola.pos.y > 4 && bola.pos.y < 8.5 && Math.abs(ang) < 0.5 && c.pos.y < 2;
  c.preso = c.vel.length() < 2 && i.ac ? c.preso + dt : 0;
  if (c.preso > 1) { c.re = 0.9; c.preso = 0; }
  if (c.re > 0) { c.re -= dt; i.ac = -1; i.dir = -i.dir; i.turbo = false; }
}

// ---------- treino com ajuda ----------
let licao = 0, licaoT = 0, feito = 0;
const LICOES = [
  ['Dirija até a bola.', () => eu.pos.distanceTo(bola.pos) < 9],
  ['Encoste na bola. Ela é pesada!', () => eu.toque > 0],
  ['Aperte pular.', () => !eu.chao && eu.pulos > 0],
  ['Ligue o turbo um pouquinho.', () => eu.queimando],
  ['Fique no anel amarelo e empurre a bola para o gol azul.', () => bola.pos.z > CFG.L],
];
function novaLicao() { $('ajuda').textContent = LICOES[licao][0]; feito = 0; }
function treinar(dt) {
  if (feito > 0) { feito -= dt; if (feito <= 0) { licao = licao < LICOES.length - 1 ? licao + 1 : LICOES.length - 1; novaLicao(); } }
  else if (LICOES[licao][1]()) { feito = 1.8; $('ajuda').textContent = 'Muito bem!'; tom(660, 990, 0.3, 0.2, 'triangle'); }
  guia.visible = licao === LICOES.length - 1;
  if (guia.visible) { va.set(-bola.pos.x, 0, CFG.L + 4 - bola.pos.z).normalize(); guia.position.copy(bola.pos).addScaledVector(va, -6); guia.position.y = 0.15; }
}

// ---------- online ----------
let ultimoEnvio = 0, pulosMeus = 0, puloAntes = false;
const temGente = () => !convidado && carros.some((c) => c.peer);
function aparencias() { return carros.map((c) => { const k = c.cfg; return [c.time, c.peer, k.tipo, k.cor, k.roda, k.enfeite, k.rastro, k.pintura]; }); }
const r2 = (v) => Math.round(v * 100) / 100;
function hospedar() { // eu sou o dono: recebo quem entrou e mando o jogo
  if (!Online.sala || tipoJogo !== 'partida' || estado === 'menu' || estado === 'loja') return;
  const outros = Online.outros(), meuPeer = Online.sala.peers().find((p) => p.sameTab)?.peer;
  for (const c of carros) if (c.peer && !outros.some((p) => p.peer === c.peer && p.presence.j?.h === meuPeer)) { c.peer = null; c.bot = true; recado('Um jogador saiu. Um bot entrou no lugar.'); }
  for (const p of outros) {
    const j = p.presence.j; if (!j || j.h !== meuPeer) continue;
    let c = carros.find((k) => k.peer === p.peer);
    if (!c) {
      const time = j.l === 1 ? 1 - eu.time : eu.time;
      c = carros.find((k) => k.bot && k.time === time) || carros.find((k) => k.bot);
      if (!c) continue;
      c.peer = p.peer; c.bot = false; c.pulos_ = null; trocarCarro(c, j.k); recado(c.time === eu.time ? 'Alguém entrou no seu time!' : 'Alguém entrou no time adversário!');
    }
    const i = Array.isArray(p.presence.i) ? p.presence.i : [];
    c.in.ac = clamp(num(i[0]), -1, 1); c.in.dir = clamp(num(i[1]), -1, 1); c.in.turbo = i[2] === 1; c.in.empinar = clamp(num(i[4]), -1, 1);
    // o pulo chega como contador, para nenhum toque se perder
    const n = num(i[5]); if (c.pulos_ !== null && n > c.pulos_) c.puloT = 0.1; c.pulos_ = n; c.in.pulo = c.puloT > 0 || i[3] === 1;
  }
}
function enviar() {
  const agora = performance.now(); if (!Online.sala || agora - ultimoEnvio < 60) return; ultimoEnvio = agora;
  if (convidado) { const i = eu.in; Online.manda({ j: { h: convidado.peer, l: convidado.lado, k: meu }, i: [r2(i.ac), r2(i.dir), i.turbo ? 1 : 0, i.pulo ? 1 : 0, r2(i.empinar), pulosMeus] }); return; }
  if (tipoJogo !== 'partida' || estado === 'menu' || estado === 'loja' || estado === 'fim') { return; }
  Online.manda({ h: { m: opc.mapa, n: opc.tam, g: gols, t: r2(tempo), e: estado, x: extra ? 1 : 0, s: aparencias(),
    b: [r2(bola.pos.x), r2(bola.pos.y), r2(bola.pos.z), r2(bola.q.x), r2(bola.q.y), r2(bola.q.z), r2(bola.q.w)],
    c: carros.map((c) => [r2(c.pos.x), r2(c.pos.y), r2(c.pos.z), r2(c.q.x), r2(c.q.y), r2(c.q.z), r2(c.q.w), Math.round(c.turbo), (c.queimando ? 1 : 0) + (c.chao ? 2 : 0) + (c.morto ? 4 : 0), Math.round(c.vel.x), Math.round(c.vel.y), Math.round(c.vel.z)]) } });
}
const valido = (h) => h && Object.hasOwn(MAPAS, h.m) && [2, 3, 4].includes(h.n) && Array.isArray(h.s) && h.s.length === h.n * 2 && Array.isArray(h.c) && h.c.length === h.s.length && Array.isArray(h.b) && Array.isArray(h.g);
function entrar(peer, lado) {
  const p = Online.outros().find((k) => k.peer === peer), h = p?.presence.h;
  if (!valido(h)) { recado('Essa partida já acabou.'); return menu(); }
  ganhas = 0; convidado = { peer, lado, chegou: false, t: 0 }; tipoJogo = 'partida'; limparCarros(); usarMapa(h.m);
  for (const s of h.s) novoCarro(s[0] === 1 ? 1 : 0, false, { tipo: s[2], cor: s[3], roda: s[4], enfeite: s[5], rastro: s[6], pintura: s[7] });
  eu = carros[0]; gols = [num(h.g[0]), num(h.g[1])]; estado = 'jogo'; entrarNoCampo(); aviso('Entrando…'); placar(); Online.manda({ h: null });
}
const qa = new THREE.Quaternion();
function receber(dt) {
  const p = Online.outros().find((k) => k.peer === convidado.peer), h = p?.presence.h;
  convidado.t += dt;
  if (!valido(h) || h.c.length !== carros.length) { sair(); return recado('A partida do outro jogador acabou.'); }
  const meuPeer = Online.sala.peers().find((k) => k.sameTab)?.peer, k = 1 - Math.exp(-14 * dt);
  const meuI = h.s.findIndex((s) => s[1] === meuPeer);
  if (meuI < 0) { if (convidado.t > 8) { sair(); recado('Não sobrou vaga nessa partida.'); } }
  else if (!convidado.chegou) { convidado.chegou = true; aviso(''); eu = carros[meuI]; h.c.forEach((d, i) => { carros[i].pos.set(num(d[0]), num(d[1]), num(d[2])); }); }
  h.c.forEach((d, i) => {
    const c = carros[i], f = num(d[8]);
    va.set(num(d[0]), num(d[1]), num(d[2])); c.pos.lerp(va, c.pos.distanceTo(va) > 12 ? 1 : k);
    qa.set(num(d[3]), num(d[4]), num(d[5]), num(d[6], 1)).normalize(); c.q.slerp(qa, k); c.eixos();
    c.vel.set(num(d[9]), num(d[10]), num(d[11])); c.turbo = clamp(num(d[7]), 0, 100); c.queimando = !!(f & 1); c.chao = !!(f & 2); normal(c.pos, c.n);
    const morto = !!(f & 4); if (morto && !c.morto) quebrou(c); c.morto = morto ? 1 : 0; c.m.visible = !morto;
  });
  va.set(num(h.b[0]), num(h.b[1]), num(h.b[2])); bola.pos.lerp(va, bola.pos.distanceTo(va) > 12 ? 1 : k);
  qa.set(num(h.b[3]), num(h.b[4]), num(h.b[5]), num(h.b[6], 1)).normalize(); bola.q.slerp(qa, k);
  const g = [num(h.g[0]), num(h.g[1])], t = g[0] > gols[0] ? 0 : g[1] > gols[1] ? 1 : -1;
  gols = g; tempo = num(h.t); extra = h.x === 1; placar();
  if (t >= 0) { aviso('GOOOL!', t === 0 ? 'Gol do laranja' : 'Gol do azul'); explosao(t, bola.pos); }
  if (h.e !== 'gol' && !bolaV.visible) { bolaV.visible = true; aviso(''); }
  if (h.e === 'fim') { fim(); Online.manda({ j: null, i: null }); }
}
// aparece na tela inicial quando alguém já está jogando
function olharSala() {
  const d = Online.dono(), h = d?.presence.h, ok = valido(h) && h.e !== 'fim';
  $('convite').hidden = !ok; if (ok) { $('convite').dataset.peer = d.peer; $('conviteTxt').textContent = `Alguém está jogando ${h.n} contra ${h.n} no mapa ${MAPAS[h.m].nome}.`; }
}

// ---------- controles ----------
const tecla = {}, dedo = { dir: 0, emp: 0 };
const MAPA = { KeyW: 'ac', ArrowUp: 'ac', KeyS: 're', ArrowDown: 're', KeyA: 'esq', ArrowLeft: 'esq', KeyD: 'dir', ArrowRight: 'dir', ShiftLeft: 'turbo', ShiftRight: 'turbo', Space: 'pulo' };
addEventListener('keydown', (e) => {
  if (e.code === 'KeyP' || e.code === 'Escape') { if (!e.repeat && estado !== 'menu' && estado !== 'loja' && estado !== 'fim') pausar(); return; }
  if (!$('menu').hidden) return;
  if (e.code === 'KeyC' && !e.repeat) trocaCam();
  if (e.code === 'KeyV' && !e.repeat) trocaCeu();
  if (e.code === 'KeyB' && !e.repeat) buzinar();
  const m = MAPA[e.code]; if (!m) return; e.preventDefault(); tecla[m] = true;
});
addEventListener('keyup', (e) => { const m = MAPA[e.code]; if (m) tecla[m] = false; });
function soltarTudo() { for (const k in tecla) tecla[k] = false; dedo.dir = dedo.emp = 0; $('alav').firstElementChild.style.transform = ''; document.querySelectorAll('#toque .on').forEach((b) => b.classList.remove('on')); }
addEventListener('blur', soltarTudo);
document.addEventListener('visibilitychange', () => { if (document.hidden && !pausado && !convidado && !temGente() && (estado === 'jogo' || estado === 'conta')) pausar(); });
addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (!e.target.closest('#menu')) e.preventDefault(); }, { passive: false });
$('tela').addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) tecla.turbo = true; });
addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') tecla.turbo = false; });
for (const b of document.querySelectorAll('[data-k]')) {
  const k = b.dataset.k, solta = () => { tecla[k] = false; b.classList.remove('on'); };
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (x) {} tecla[k] = true; b.classList.add('on'); });
  b.addEventListener('pointerup', solta); b.addEventListener('pointercancel', solta); b.addEventListener('lostpointercapture', solta);
}
{
  const a = $('alav'), bot = a.firstElementChild; let id = null;
  const mexe = (e) => { const r = a.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 52, y = (e.clientY - r.top - r.height / 2) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } dedo.dir = Math.abs(x) < 0.12 ? 0 : -x; dedo.emp = Math.abs(y) < 0.4 ? 0 : y; bot.style.transform = `translate(${x * 40}px,${y * 40}px)`; };
  const solta = (e) => { if (e.pointerId !== id) return; id = null; dedo.dir = dedo.emp = 0; bot.style.transform = ''; };
  a.addEventListener('pointerdown', (e) => { e.preventDefault(); id = e.pointerId; try { a.setPointerCapture(id); } catch (x) {} mexe(e); });
  a.addEventListener('pointermove', (e) => { if (e.pointerId === id) mexe(e); }); a.addEventListener('pointerup', solta); a.addEventListener('pointercancel', solta);
}
let padAntes = false;
function lerControles() {
  const i = eu.in; let p = null; try { p = [...(navigator.getGamepads?.() || [])].find(Boolean); } catch (e) {}
  const b = (n) => p?.buttons[n]?.value || 0, ex = p && Math.abs(p.axes[0]) > 0.15 ? p.axes[0] : 0, ey = p && Math.abs(p.axes[1]) > 0.3 ? p.axes[1] : 0;
  const livre = $('menu').hidden ? 1 : 0;
  i.dir = livre * clamp((tecla.esq ? 1 : 0) - (tecla.dir ? 1 : 0) + dedo.dir - ex, -1, 1);
  i.ac = livre * clamp((tecla.ac ? 1 : 0) - (tecla.re ? 1 : 0) + b(7) - b(6), -1, 1);
  i.turbo = !!livre && (!!tecla.turbo || b(1) > 0.5); i.pulo = !!livre && (!!tecla.pulo || b(0) > 0.5);
  i.empinar = livre * clamp((tecla.re && !TOQUE ? 1 : 0) + dedo.emp + ey, -1, 1);
  if (i.pulo && !puloAntes) pulosMeus++; puloAntes = i.pulo;
  if (b(2) > 0.5) buzinar();
  if (b(3) > 0.5 && !padAntes) trocaCam(); padAntes = b(3) > 0.5;
}
function trocaCam() { camBola = !camBola; $('bCam').textContent = 'Câmera: ' + (camBola ? 'bola' : 'carro'); }
const rotCeu = () => { $('bCeu').textContent = olhaCeu ? 'Voltar' : 'Ver o céu'; };
function trocaCeu() { olhaCeu = !olhaCeu; rotCeu(); }
$('bCam').onclick = () => { trocaCam(); $('bCam').blur(); }; $('bCeu').onclick = () => { trocaCeu(); $('bCeu').blur(); }; $('bPausa').onclick = pausar; $('bBuz').onclick = () => { ligarSom(); buzinar(); $('bBuz').blur(); };

// botões dos menus
const clique = (id, f) => { $(id).onclick = () => { ligarSom(); f(); }; };
clique('jogar', () => {
  // se alguém já está jogando, pergunta antes de abrir outra partida
  olharSala(); if (!$('convite').hidden && !$('convite').dataset.ok) { $('convite').dataset.ok = '1'; $('convite').scrollIntoView(); return recado('Tem gente jogando! Entre ou aperte Jogar de novo.'); }
  comecar('partida');
});
clique('junto', () => entrar($('convite').dataset.peer, 0)); clique('contra', () => entrar($('convite').dataset.peer, 1));
clique('treinar', () => tela_('treino', 'Treinar', 'Sem relógio e sem pressa.'));
clique('sozinho', () => comecar('livre')); clique('comajuda', () => comecar('ajuda'));
clique('abrirLoja', loja); clique('pronto', menu); clique('voltar', menu);
clique('continuar', pausar); clique('sair', sair); clique('menuFim', sair); clique('denovo', () => comecar('partida'));
const rot = () => { $('som').textContent = 'Som: ' + (comSom ? 'ligado' : 'desligado'); $('musica').textContent = 'Música: ' + (comMusica ? 'ligada' : 'desligada'); }; rot();
clique('som', () => { comSom = !comSom; guarda('som', comSom); if (saida) saida.gain.value = comSom ? 0.45 : 0; rot(); });
clique('musica', () => { comMusica = !comMusica; guarda('musica', comMusica); if (musG) musG.gain.value = comMusica ? 1 : 0; rot(); });
for (const k of ['mapa', 'tam', 'dif']) {
  const bs = [...document.querySelectorAll(`[data-${k}]`)], val = (b) => (k === 'mapa' ? b.dataset[k] : +b.dataset[k]);
  const marca = (v) => { opc[k] = v; bs.forEach((b) => { const o = val(b) === v; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); }); };
  bs.forEach((b) => { b.onclick = () => { marca(val(b)); guarda(k, val(b)); if (k === 'mapa') { usarMapa(val(b)); eu.zerar(0, -20, 0.6); } }; });
  const g = guarda(k); marca(bs.some((b) => val(b) === g) ? g : opc[k]);
}

// ---------- câmera ----------
const camDir = new V3(0, 0, 1), camUp = new V3(0, 1, 0), camAlvo = new V3(), nn = new V3(); let fov = 70;
// no menu, o carro aparece na parte da tela que não está coberta
function enquadrar() { cam.userData.quadro = true; }
function camera(dt) {
  const pe = innerWidth < innerHeight;
  if (estado === 'menu' || estado === 'loja') {
    const a = 0.9 + Math.sin(relogio * 0.2) * 0.35, d = 9.5;
    cam.up.copy(UP); cam.position.set(eu.pos.x + Math.sin(a) * d, 3.6, eu.pos.z + Math.cos(a) * d); cam.fov = 58;
    cam.lookAt(eu.pos.x, 1, eu.pos.z);
    if (pe) cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.3, innerWidth, innerHeight);
    else cam.setViewOffset(innerWidth, innerHeight, -Math.min(innerWidth * 0.27, 380), 0, innerWidth, innerHeight);
    cam.updateProjectionMatrix(); return;
  }
  const c = eu;
  if (olhaCeu) { // de baixo para cima: o campo embaixo e o céu em cima
    va.copy(c.frente).setY(0).normalize(); camDir.lerp(va, 1 - Math.exp(-4 * dt)).normalize();
    cam.up.copy(UP); cam.position.copy(c.pos).addScaledVector(camDir, -13); cam.position.y = c.pos.y + 4;
    camAlvo.copy(c.pos).addScaledVector(camDir, 20); camAlvo.y = c.pos.y + 17; cam.lookAt(camAlvo); cam.fov = pe ? 95 : 82; cam.updateProjectionMatrix(); return;
  }
  camUp.lerp(c.chao ? c.up : UP, 1 - Math.exp(-(c.chao ? 6 : 3) * dt)).normalize();
  if (estado === 'gol') nn.copy(camDir);
  else if (camBola) { nn.copy(bola.pos).sub(c.pos); nn.addScaledVector(camUp, -nn.dot(camUp) * 0.65); }
  else { nn.copy(c.frente); if (!c.chao && c.vel.length() > 8) nn.lerp(vb.copy(c.vel).normalize(), 0.6); if (!c.chao) nn.y *= 0.4; }
  if (nn.lengthSq() > 0.01) { nn.normalize(); if (nn.dot(camDir) < -0.95) camDir.addScaledVector(c.esq, 0.1); camDir.lerp(nn, 1 - Math.exp(-6 * dt)).normalize(); }
  cam.position.copy(c.pos).addScaledVector(camDir, pe ? -12 : -10.5).addScaledVector(camUp, 4.4);
  for (let k = 0; k < 4; k++) { const d = dist(cam.position.x, cam.position.y, cam.position.z); if (d < 0.8) { normal(cam.position, nn); cam.position.addScaledVector(nn, 0.8 - d); } }
  if (tremor > 0) { tremor = Math.max(0, tremor - dt); cam.position.add(nn.set(sorte(-1, 1), sorte(-1, 1), sorte(-1, 1)).multiplyScalar(tremor * 0.55)); }
  camAlvo.copy(c.pos).addScaledVector(camDir, 8).addScaledVector(camUp, 1.8);
  cam.up.copy(camUp); cam.lookAt(camAlvo);
  fov += ((c.queimando ? 78 : 71) + (pe ? 8 : 0) - fov) * (1 - Math.exp(-4 * dt)); cam.fov = fov; cam.updateProjectionMatrix();
}

// ---------- laço principal ----------
function fisica(dt) {
  const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
  for (let s = 0; s < n; s++) {
    for (const c of carros) if (!c.morto) c.passo(h);
    if (estado !== 'gol') bola.passo(h);
    for (let a = 0; a < carros.length; a++) {
      const c = carros[a]; if (c.morto) continue;
      if (estado !== 'gol') { const f = carroBola(c, bola); if (f > 3) { batidaSom(f); amassa = Math.min(1, f / 30); if (c === eu) tremor = Math.max(tremor, Math.min(0.3, f / 120)); for (let k = 0; k < Math.min(30, f); k++) { vb.copy(bola.pos).add(c.pos).multiplyScalar(0.5); part.nova(vb, sorte(-7, 7), sorte(0, 9), sorte(-7, 7), sorte(0.2, 0.5), 0.35, 1, 1, 0.9, 0.6); } } }
      for (let b = a + 1; b < carros.length; b++) { const o = carros[b]; if (o.morto || c.morto) continue; const v1 = c.vel.length(), v2 = o.vel.length(), f = carroCarro(c, o); if (f > 6) batidaSom(f * 0.6); if (f && estado === 'jogo') batida(c, o, v1, v2, f); }
      if (c.pulou) { c.pulou = false; if (c === eu) tom(180, 420, 0.14, 0.14, 'triangle'); }
      if (c.turbo < 100) for (const k of cristais) if (!k.volta && k.v.visible && k.centro.distanceToSquared(c.pos) < 8.5) {
        k.volta = CFG.CRISTAL_VOLTA; c.turbo = Math.min(100, c.turbo + CFG.CRISTAL);
        for (let q = 0; q < 22; q++) part.nova(k.centro, sorte(-7, 7), sorte(-2, 9), sorte(-7, 7), sorte(0.3, 0.7), 0.5, 1, 0.3, 0.95, 1);
        if (c === eu) { tom(660, 1320, 0.18, 0.2, 'triangle'); $('medidor').classList.add('pegou'); setTimeout(() => $('medidor').classList.remove('pegou'), 350); }
      }
    }
    if (bola.batida) { if (bola.batida > 7) { batidaSom(bola.batida * 0.6); amassa = Math.min(1, bola.batida / 22); } bola.batida = 0; }
    if (estado === 'jogo' && Math.abs(bola.pos.z) > CFG.L + CFG.BOLA_R * 0.8) { gol(bola.pos.z > 0 ? 0 : 1); return; }
  }
}
const pe_ = new V3(), RASTROS = { arco: null, gelo: [0.5, 0.85, 1], folhas: [0.3, 1, 0.35], chiclete: [1, 0.35, 0.75], ouro: [1, 0.8, 0.2], galaxia: [0.6, 0.3, 1], neve: [0.9, 0.95, 1] };
function desenhar(dt) {
  const parado = estado === 'menu' || estado === 'loja';
  for (const c of carros) {
    const m = c.m; m.position.copy(c.pos); m.quaternion.copy(c.q);
    const f = c.vel.dot(c.frente);
    for (const r of m.rodas) { r.w.rotation.x += (parado ? 1.5 : f) / r.r * dt; if (r.frente) r.eixo.rotation.y = parado ? 0.3 : c.dirSuave * 0.45; }
    const q = c.queimando && !c.morto, tr = c.cfg.rastro;
    m.fogo.visible = q && tr === 'fogo';
    if (!q) continue;
    if (tr === 'fogo') m.fogo.children.forEach((k) => { if (k.isGroup) k.scale.set(sorte(0.85, 1.1), sorte(0.85, 1.1), sorte(0.75, 1.2)); });
    c.resto += dt * 80;
    while (c.resto > 1) { c.resto--; for (const e of m.escapes) {
      pe_.copy(e).applyQuaternion(c.q).add(c.pos).addScaledVector(c.vel, -Math.random() * dt); const v = sorte(5, 10), k = 0.7;
      let cor = RASTROS[tr]; if (tr === 'arco') { const h = new THREE.Color().setHSL((relogio * 1.5 + Math.random() * 0.15) % 1, 1, 0.55); cor = [h.r, h.g, h.b]; }
      part.nova(pe_, c.vel.x * k - c.frente.x * v + sorte(-0.8, 0.8), c.vel.y * k - c.frente.y * v + sorte(-0.4, 1.1), c.vel.z * k - c.frente.z * v + sorte(-0.8, 0.8), sorte(0.15, 0.35), sorte(0.35, 0.65), cor ? 2 : 0, ...(cor || []));
    } }
  }
  bolaV.position.copy(bola.pos); bolaV.quaternion.copy(bola.q); bolaV.userData.girar(relogio);
  amassa = Math.max(0, amassa - dt * 2.5); const am = Math.sin(amassa * 14) * amassa * 0.16; bolaV.scale.set(1 + am, 1 - am, 1 + am);
  if (mapaAtual !== 'grama' && !parado && bolaV.visible && bola.vel.length() > 6) part.nova(bola.pos, sorte(-1, 1), sorte(-1, 1), sorte(-1, 1), 0.7, 1.6, 2, ...(mapaAtual === 'marte' ? [1, 0.4, 0.1] : [0.55, 0.45, 1]));
  if (!parado) { mira.visible = bolaV.visible && bola.pos.y > 3.5; const k = 1 + bola.pos.y / 22; mira.scale.set(k, k, 1); mira.position.set(bola.pos.x, 0.08, bola.pos.z); }
  for (const c of cristais) { c.v.visible = tipoJogo !== 'livre' && !parado; c.v.gema.visible = !c.volta; c.v.gema.rotation.y = relogio * 1.2; c.v.gema.position.y = 1.5 + Math.sin(relogio * 2 + c.p.x) * 0.15; }
  arena.userData.anim?.(relogio, estado === 'gol');
  part.passo(dt);
  va.copy(eu.pos); va.y = 0; sol.target.position.copy(va); sol.position.copy(va).add(parado ? vb.set(26, 40, 44) : vb.set(24, 62, -22));
}
function hud() {
  const t = Math.round(eu.turbo); $('turboN').textContent = t; $('medidor').classList.toggle('forte', eu.turboT >= tempoParaQuebrar(eu)); $('arcoT').style.strokeDasharray = `${eu.turbo * 0.75} 100`; $('medidor').classList.toggle('vazio', t === 0);
  const par = eu.chao && eu.n.y < 0.45; $('ader').classList.toggle('on', par);
  if (par) { $('aderTxt').textContent = eu.n.y < -0.5 ? 'No teto' : 'Na parede'; $('aderBarra').style.width = eu.aderencia * 100 + '%'; }
  va.copy(bola.pos).applyMatrix4(cam.matrixWorldInverse); const tras = va.z > 0; va.copy(bola.pos).project(cam);
  const s = $('seta'), fora = tras || Math.abs(va.x) > 1 || Math.abs(va.y) > 1; s.style.display = fora && bolaV.visible ? 'block' : 'none';
  if (fora) { let x = tras ? -va.x : va.x, y = tras ? -va.y : va.y; const k = 0.74 / Math.max(Math.abs(x), Math.abs(y), 0.01); x *= k; y *= k; s.style.transform = `translate(${(x + 1) / 2 * innerWidth}px,${(1 - y) / 2 * innerHeight}px)`; s.firstElementChild.style.transform = `rotate(${Math.atan2(x * innerWidth, y * innerHeight)}rad)`; }
}
function sons() {
  if (!AC) return; const ta = AC.currentTime, on = (estado === 'jogo' || estado === 'conta') && !(pausado && !temGente() && !convidado);
  motor.frequency.setTargetAtTime(44 + eu.vel.length() * 2.6, ta, 0.08); motorG.gain.setTargetAtTime(on ? 0.07 : 0, ta, 0.1); turboG.gain.setTargetAtTime(on && eu.queimando ? 0.25 : 0, ta, 0.08);
}
function tamanho() { R.setPixelRatio(nitidez); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); part.mat.uniforms.esc.value = innerHeight * nitidez * 0.75; }
addEventListener('resize', tamanho); tamanho();

let olhou = 0;
function avancar(dt) {
  const congelado = pausado && !convidado && !temGente();
  if (!congelado) relogio += dt;
  if (convidado) { lerControles(); receber(dt); enviar(); }
  else if (!congelado) {
    hospedar();
    if (estado === 'conta') {
      const a = Math.ceil(contagem); contagem -= dt; const b = Math.ceil(contagem);
      if (a !== b || !$('aviso').textContent) { if (b > 0 && b < 4) { aviso(b); tom(440, 440, 0.15, 0.18, 'sine'); } }
      if (contagem <= 0) { estado = 'jogo'; aviso('Vai!'); tom(880, 880, 0.35, 0.18, 'sine'); setTimeout(() => { if ($('aviso').textContent === 'Vai!') aviso(''); }, 700); }
    }
    if (estado === 'jogo' || estado === 'gol') {
      lerControles();
      for (const c of carros) {
        if (c.bot && !c.morto) pensar(c, dt);
        if (c.puloT > 0) c.puloT -= dt;
        if (c.morto) { c.morto = Math.max(0, c.morto - dt); if (!c.morto) { const t = c.turbo; nascer(c, 1 + (Math.random() * 3 | 0)); c.turbo = t; c.m.visible = true; } }
      }
      if (tipoJogo !== 'partida') eu.turbo = 100;
      fisica(dt);
      for (const c of cristais) c.volta = Math.max(0, c.volta - dt);
    }
    if (estado === 'jogo') {
      if (tipoJogo === 'ajuda') treinar(dt);
      if (tipoJogo === 'partida') { if (extra) tempo += dt; else { tempo -= dt; if (tempo <= 0) { tempo = 0; if (gols[0] !== gols[1]) fim(); else { extra = true; aviso('Empate', 'Quem fizer o gol ganha'); setTimeout(() => { if (estado === 'jogo') aviso(''); }, 1800); } } } }
      placar();
    } else if (estado === 'gol') { espera -= dt; if (espera <= 0) { bolaV.visible = true; aviso(''); if (extra) fim(); else posicionar(); } }
    if (estado === 'fim') for (const c of carros) c.queimando = false;
    enviar();
    if (estado === 'fim') Online.manda({ h: null });
  }
  olhou -= dt; if (olhou <= 0) { olhou = 0.5; if (estado === 'menu') olharSala(); }
  if (!congelado) desenhar(dt);
  camera(dt); if (estado !== 'menu' && estado !== 'loja') hud(); sons();
}
let ult = performance.now(), media = 16, quadros = 0;
function quadro(agora) {
  requestAnimationFrame(quadro);
  const ms = agora - ult; ult = agora; if (!window.TG.manual) avancar(clamp(ms / 1000, 0.001, 0.05));
  R.render(cena, cam);
  // aparelho lento: diminui um pouco a nitidez para o jogo não travar
  media = lerp(media, ms, 0.04); if (++quadros > 90 && media > 24 && nitidez > 0.8) { nitidez = Math.max(0.8, nitidez * 0.8); tamanho(); quadros = 0; media = 16; }
}
window.TG = { avancar, tecla, bola, gol, get eu() { return eu; }, get carros() { return carros; }, get gols() { return gols; }, get estado() { return estado; }, get tempo() { return tempo; } };
usarMapa(opc.mapa); eu = novoCarro(0, false, meu); vitrine(); loja(); Online.ligar(); requestAnimationFrame(quadro);
}
