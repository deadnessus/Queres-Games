// Protocolo Ômega — inicialização, laço principal, estados, salvar/carregar e transições.
import { Navio } from './world/navio.js';
import { TERRA } from './world/terra.js';
import * as THREE from 'three';
import { initMem, freeTextures, leanTree, sendNew } from './gfx/mem.js';
import { CloseUp } from './game/closeup.js';
import { G, Bus, noise } from './game/ctx.js';
import { Input } from './core/input.js';
import { Audio } from './core/audio.js';
import { clamp, lerp } from './core/utils.js';
import { generateTextures, TEX } from './gfx/textures.js';
import { GPUParticles, SmokeVolumes, slopeMask } from './gfx/extras.js';
import { HitFeel } from './gfx/hitfeel.js';
import { Puzzles } from './game/puzzles.js';
import { updateWind } from './gfx/wind.js';
const windPush = [];
import { SkySystem } from './gfx/sky.js';
import { LOOK } from './gfx/look.js';
import { createPost } from './gfx/post.js';
import { Effects } from './gfx/effects.js';
import { generatePlan, POI, REFUGES } from './world/layout.js';
import { World } from './world/builder.js';
import { Playgrounds } from './game/playground.js';
import { Rain } from './gfx/rain.js';
import { Carpet } from './world/carpet.js';
import { Grass } from './world/grass.js';
import { CityInvasion } from './world/vines.js';
import { Overpasses } from './world/overpass.js';
import { Funfair } from './world/funfair.js';
import { WarSky } from './gfx/warsky.js';
import { Mothership, SHIP_Y } from './world/mothership.js';
import { Levels } from './world/levels.js';
import { Floors } from './world/floors.js';
import { Space } from './world/space.js';
import { Inventory } from './game/inventory.js';
import { Player, makeFlash } from './game/player.js';
import { loadSoldier } from './game/skin.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
let soldier = null, mateSrc = null;
import { Combat } from './game/combat.js';
import { Breach } from './game/breach.js';
import { SunShadow } from './gfx/sunshadow.js';
import { Aliens, prepGray } from './game/aliens.js';
import { Loot } from './game/loot.js';
import { NPCs } from './game/npcs.js';
import { Eggs } from './game/eggs.js';
import { PhysProps } from './game/physprops.js';
import { Animals } from './game/animals.js';
import { Vehicles } from './game/vehicles.js';
import { Missions } from './game/missions.js';
import { War } from './game/war.js';
import { Quests } from './game/quests.js';
import { HUD } from './game/hud.js';
import { UI } from './game/ui.js';
import { Coop } from './game/coop.js';
import { CoopUI } from './game/coopui.js';
import { PadMenu, padLabels, padNotices } from './game/padmenu.js';
import { padName } from './core/ps4.js';
import { Room } from './net/room.js';
let coop = null;

const $ = (id) => document.getElementById(id);
const SAVE_KEY = 'protocolo-omega-save-v1', SET_KEY = 'protocolo-omega-settings-v1', BOOT_KEY = 'protocolo-omega-boot', ALIVE_KEY = 'protocolo-omega-aberto';
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  sget(k) { try { const v = sessionStorage.getItem(k); sessionStorage.removeItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
  sset(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
};
window.__err = window.__err || [];
addEventListener('error', (e) => window.__err.push(String(e.message) + ' @ ' + String(e.error && e.error.stack || '').split('\n').slice(1, 4).join(' | ')));
addEventListener('unhandledrejection', (e) => window.__err.push(String(e.reason && e.reason.stack || e.reason)));

let renderer, scene, camera, sky, post, fx, plan, world, ship, levels;
let props, gpuP, smoke, feel, puzzles;
let war, inv, P, combat, aliens, loot, npcs, vehicles, missions, hud, ui, eggs, floors, space, animals, grass, invasion, overpasses;
let playg, rain, carpet, fair, warsky, bushes = [];
let sunShadow = null, started = false, last = performance.now(), deathShown = false, endT = 0, endKind = null;
let adaptK = 1;
let dynScale = 1, frameAvg = 16, hotData = null;
const _sunV = new THREE.Vector3(), _sunL = new THREE.Vector3(), _warL = new THREE.Color();
const ending = { boom: 0 }; let navio = null;

// ---------- configurações ----------
// botão no canto da tela para trocar a câmera (1ª / 3ª pessoa); não deixa o clique virar tiro
{ const bv = document.getElementById('btnView'); if (bv) { let last = 0;
  const go = (e) => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); const t = performance.now(); if (t - last < 350) return; last = t;
    if (G.state !== 'play' || P.dead || P.mode === 'drive' || P.talkTo) return; P.setFP(!P.fp); Bus.toast(P.fp ? 'Câmera em 1ª pessoa' : 'Câmera em 3ª pessoa'); };
  bv.addEventListener('pointerdown', go); bv.addEventListener('touchstart', go, { passive: false }); bv.addEventListener('mousedown', (e) => e.stopPropagation()); bv.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); }); } }

function loadSettings() {
  const s = store.get(SET_KEY); if (s) Object.assign(G.settings, s);
  // qualidade automática: computador → Alta; celular/tablet bom → Média; aparelho fraco → Baixa.
  // (qv 2: configurações antigas, que escolhiam Baixa/Média demais, são detectadas de novo uma vez)
  const pad = (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window) && Math.min(screen.width, screen.height) >= 700; // tablet: tela grande, aguenta a qualidade Média
  if (G.settings.quality < 0 || (G.settings.qv ?? 0) < 2 || (G.settings.qv < 3 && pad && G.settings.quality === 0)) {
    const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4; const small = Math.min(screen.width, screen.height) < 500;
    G.settings.quality = !touch ? (cores >= 4 ? 2 : 1) : (pad || (cores >= 6 && mem >= 4 && !small)) ? 1 : 0;
    G.settings.qv = 3; G.autoQuality = true; saveSettings();
  }
}
function saveSettings() { store.set(SET_KEY, G.settings); }
// No iPad e no celular o navegador fecha a página que usa memória demais. Se isso aconteceu da última vez
// (a marca "aberto" ficou acesa), o jogo abre mais leve em vez de fechar de novo.
let lowMem = false; // a placa de vídeo já avisou que faltou memória
function crashGuard() {
  const a = store.get(ALIVE_KEY), S = G.settings, touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (touch && (S.qv ?? 0) < 4) { if (S.quality > 1) S.quality = 1; S.qv = 4; saveSettings(); } // Alta e Ultra são para computador: no tablet, só se a pessoa escolher de novo
  if (a && a.on) { if (S.quality > 1) S.quality = 1; else if (S.quality > 0) S.quality = 0; else S.lite = Math.min(2, (S.lite || 0) + 1); G.recovered = true; saveSettings(); }
  const mark = (on) => store.set(ALIVE_KEY, { on: on || lowMem, t: Date.now() }); mark(!document.hidden);
  addEventListener('pagehide', () => mark(false)); addEventListener('pageshow', () => mark(!document.hidden)); document.addEventListener('visibilitychange', () => mark(!document.hidden));
}
// a placa de vídeo largou o jogo (pouca memória ou tablet parado muito tempo): salva e abre de novo no mesmo lugar
function onContextLost(e) {
  e.preventDefault(); const playing = started && P && !P.dead; if (playing) try { saveGame('silent'); } catch (err) { /* fica o último jogo salvo */ }
  $('loading').classList.remove('hidden'); $('loadBar').style.width = '0%'; $('loadText').textContent = 'O navegador precisou de memória. Abrindo o jogo de novo…';
  const go = () => { if (playing && store.get(SAVE_KEY)) store.sset(BOOT_KEY, { action: 'load' }); if ((G.settings.lite || 0) >= 2 && !document.hidden) { $('loadText').textContent = 'O navegador ficou sem memória. Feche outras abas e abra o jogo de novo.'; return; } location.reload(); };
  if (!document.hidden) { lowMem = true; setTimeout(go, 700); } // conta como falta de memória: volta mais leve
  else document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
}
function applySettings() {
  Audio.setVolumes?.(G.settings.vol, G.settings.music);
  if (camera) camera.fov = G.settings.fov;
  Input.padSens = G.settings.padSens ?? 1; Input.padVib = G.settings.padVib !== false;
  Input.setTouchMode(G.settings.touch === 'on' || (G.settings.touch === 'auto' && Input.touchMode), G.settings.touch === 'on');
}

// ---------- carregamento ----------
const PR_MAX = [1.2, 1.5, 1.5, 1.75]; // nitidez máxima em cada qualidade
const prMax = () => (G.settings.lite ? [1, 1, 0.8][G.settings.lite] : PR_MAX[G.settings.quality]);
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
async function boot() {
  loadSettings(); crashGuard();
  const q = G.settings.quality, lite = G.settings.lite || 0;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: $('game'), antialias: q === 0, powerPreference: 'high-performance' });
  } catch (e) { $('loadText').textContent = 'Seu navegador não conseguiu iniciar o WebGL. Tente outro navegador ou ative a aceleração de hardware.'; return; }
  initMem(renderer); $('game').addEventListener('webglcontextlost', onContextLost);
  renderer.setPixelRatio(Math.min(devicePixelRatio, prMax()));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; // sombras de borda macia
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(G.settings.fov, innerWidth / innerHeight, 0.08, 1400);
  camera.rotation.order = 'YXZ'; scene.add(camera); makeFlash(camera);
  Input.init($('game'));
  applySettings();

  const bar = $('loadBar'), txt = $('loadText');
  const skinP = loadSoldier();
  const steps = [];
  const texSteps = generateTextures(renderer, null, q, lite);
  texSteps.forEach((s) => steps.push(['Gerando texturas…', s])); // (cada imagem pronta vai logo para a placa de vídeo e sai da página)
  steps.push(['Céu e iluminação…', () => { sky = new SkySystem(scene, renderer, q); sky.sun.shadow.camera.layers.enable(1); fx = new Effects(scene, q); post = createPost(renderer, scene, camera, q); }]);
  steps.push(['Planejando a cidade…', () => { plan = generatePlan(G.seed); if (lite) thin(plan, lite); world = new World(scene, q, fx, plan); world.fx = fx; world.onMaterials = () => freeTextures([scene], Object.values(world.M)); }]);
  steps.push(['__world', null]);
  steps.push(['Encostas…', () => { if (q >= 1) { slopeMask(world.M.grass, TEX.concrete); slopeMask(world.M.dirt, TEX.concrete); } }]);
  steps.push(['A nave-mãe…', () => { ship = new Mothership(scene, q, world, fx); }]);
  steps.push(['Porão e metrô…', () => { levels = new Levels(scene, world); linkLevels(); navio = new Navio(scene, world, levels); levels.extraNpcs = navio.people.map((n) => ({ ...n, level: 'navio' })).concat([{ id: 'falcao', x: TERRA.x + 47.6, y: TERRA.y + TERRA.top, z: TERRA.z, rot: Math.PI / 2, level: 'terra' }, ...[['nina', -21.4, 112.92, 0], ['otavio', 23.4, 171.85, 0], ['bia', -19.2, 202.1, Math.PI * 1.5], ['waldir', 15.4, 107.8, Math.PI / 2], ['vera', -26.4, 240.7, 0]].map(([id, x, z, rot]) => ({ id, x: TERRA.x + x, y: TERRA.y + 0.18, z: TERRA.z + z, rot, level: 'terra' }))]); floors = new Floors(scene, world, levels); }]);
  let i = 0; const T = window.__bootT = []; let t0 = performance.now(); const mark = (n) => { const t = performance.now(); T.push([n, Math.round(t - t0)]); t0 = t; };
  for (const [label, fn] of steps) {
    if (label === '__world') {
      const ws = world.steps();
      for (let k = 0; k < ws.length; k++) { ws[k](); mark('world' + k); if (k % 3 === 0) { bar.style.width = (40 + 50 * k / ws.length) + '%'; txt.textContent = 'Construindo a cidade destruída… ' + Math.round(100 * k / ws.length) + '%'; await nextFrame(); } }
      continue;
    }
    fn(); i++; if (label === 'Gerando texturas…') { prepGray(); sendNew(TEX); } mark(label + i);
    bar.style.width = (i / steps.length * 40) + '%'; txt.textContent = label;
    if (i % 2 === 0) await nextFrame(); else await new Promise((r) => setTimeout(r, 0));
  }
  txt.textContent = 'Carregando o personagem…';
  soldier = await Promise.race([skinP, new Promise((r) => setTimeout(() => r(null), 20000))]); mark('soldado');
  bar.style.width = '100%'; txt.textContent = 'Pronto.';
  // aquece shaders
  camera.position.set(-120, 30, 330); camera.lookAt(-120, 0, 280);
  sky.update(0.016, new THREE.Vector3(-120, 0, 280), camera.position, {});
  world.detail.update(camera.position, true);
  // tudo o que não muda mais fica só na placa de vídeo (metade da memória)
  for (const g of [world.group, ship.group, ...Object.values(levels.groups || {})]) if (g) leanTree(g);
  try { compileAll(); } catch (e) { /* ok */ } mark('shaders'); freeTextures([scene], Object.values(world.M)); mark('memória');
  addEventListener('resize', onResize);
  bindMenus();
  requestAnimationFrame(loop);
  window.__ready = true; window.__readyAt = Math.round(performance.now());
  const bootCmd = store.sget(BOOT_KEY);
  hotData = window.__hot || null;
  if (hotData && hotData.save) { startGame({ save: hotData.save }); return; }
  if (bootCmd?.action === 'new') { startGame({ diff: bootCmd.diff, intro: false }); return; }
  if (bootCmd?.action === 'load') { const s = store.get(SAVE_KEY); if (s) { startGame({ save: s }); return; } }
  showMenu();
}
function linkLevels() {
  // casa do jogador: casa que pode ser visitada mais perto da Base Delta
  const ref = { x: -200, z: 200 };
  const houses = world.buildings.filter((b) => b.enterable && !b.removed && b.kind === 'house' && b.damage <= 1 && b.doors && b.doors.length);
  houses.sort((a, b) => Math.hypot(a.x - ref.x, a.z - ref.z) - Math.hypot(b.x - ref.x, b.z - ref.z));
  const house = houses[0] || world.buildings.find((b) => b.enterable && b.doors?.length);
  levels.linkHouse(house); world.playerHouse = house;
  const st = plan.props.find((p) => p.type === 'station') || { x: POI.camp.x - 18, z: POI.camp.z - 20 };
  levels.linkStation({ x: st.x, z: st.z });
  if (world.caveMouth) levels.linkCave(world.caveMouth);
}
function onResize() {
  renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); post.setSize(innerWidth, innerHeight);
}

// ---------- jogo ----------
// modo leve: tira parte do enfeite miúdo do chão (nada que dê para pegar, abrir ou que faça parte de missão)
const TINY = new Set(['debris', 'weeds', 'trashbags', 'litter', 'bush', 'newsbox', 'cones', 'hydrant']);
function thin(plan, lite) { let k = 0; plan.props = plan.props.filter((p) => !TINY.has(p.type) || (k++ % (lite + 1)) === 0); }
function createGame() {
  inv = new Inventory();
  P = new Player(scene, camera, world, inv); P.fx = fx;
  mateSrc = soldier ? { scene: cloneSkinned(soldier.scene), animations: soldier.animations } : null; // cópia limpa do soldado, para os amigos da sala online
  if (soldier) P.useSkin(soldier);
  combat = new Combat(scene, camera, P, inv, world, fx);
  combat.breach = new Breach(world, scene); combat.windows = world.windows; world.windows.finish(scene);
  world.windows.onBreak = (o) => { const at = new THREE.Vector3(o.x, o.cy, o.z); Audio.play('glass', { pos: at, vol: Math.min(1, 0.6 + o.w * 0.15) }); noise(o.x, o.cy, o.z, 24, 'vidro'); }; sunShadow = new SunShadow(scene, world);
  feel = new HitFeel(scene, fx); combat.feel = feel; P.feel = feel;
  aliens = new Aliens(scene, world, fx, plan); aliens.camera = camera;
  for (const s of levels.metroSpawns) aliens.addGroup({ id: 'metro_' + s.x + '_' + s.z, species: s.species, x: s.x, z: s.z, r: 5, level: 'metro', y: s.y, guard: true });
  for (const s of levels.abrigoSpawns || []) aliens.addGroup({ id: 'abr_' + Math.round(s.x) + '_' + Math.round(s.z), species: s.species, x: s.x, z: s.z, r: 4, level: 'abrigo', y: s.y, guard: true });
  for (const s of levels.caveSpawns || []) aliens.addGroup({ id: 'serra_' + Math.round(s.x) + '_' + Math.round(s.z), species: s.species, x: s.x, z: s.z, r: 4, level: 'caverna', y: s.y, guard: true });
  for (const s of navio.spawns) aliens.addGroup({ id: s.id, species: s.species, x: s.x, z: s.z, r: 4, level: 'navio', y: s.y, guard: true });
  loot = new Loot(scene, world, levels, inv, plan); floors.loot = loot; loot.windows = world.windows;
  npcs = new NPCs(scene, world, plan, levels); npcs.camera = camera;
  vehicles = new Vehicles(scene, world, plan, world.playerHouse && { x: world.playerHouse.x, z: world.playerHouse.z });
  aliens.player = P; aliens.combat = combat; aliens.companions = npcs; aliens.loot = loot;
  combat.aliens = aliens; combat.ship = ship; combat.companions = npcs; combat.vehicles = vehicles;
  npcs.aliens = aliens; npcs.combat = combat; npcs.player = P;
  vehicles.aliens = aliens; vehicles.combat = combat;
  eggs = new Eggs(scene, world, plan, fx); eggs.aliens = aliens; eggs.register(combat);
  props = new PhysProps(scene, world, plan, fx); props.inv = inv; props.player = P; props.aliens = aliens; props.register(combat); combat.props = props; aliens.feel = feel;
  { const q = G.settings.quality; gpuP = new GPUParticles(scene, q);
    const sp = (world.fires || []).filter((f) => f.smoke).sort((a, b) => (b.camp ? 1 : 0) - (a.camp ? 1 : 0)).slice(0, q >= 3 ? 60 : q === 2 ? 40 : 22).map((f) => ({ x: f.x, y: f.y, z: f.z, w: f.camp ? 3.4 : 4 + f.s * 3, h: f.camp ? 11 : 14 + f.s * 8 }));
    smoke = new SmokeVolumes(scene, q, sp); }
  animals = new Animals(scene, world, plan);
  bushes = plan.props.filter((p) => p.type === 'bush' || p.type === 'weeds');
  fair = new Funfair(scene, world, plan); warsky = new WarSky(scene, G.settings.quality); playg = new Playgrounds(scene, world, plan); P.play = playg; rain = new Rain(scene, G.settings.quality); carpet = new Carpet(scene, world, plan, G.settings.quality);
  grass = new Grass(scene, world, plan, G.settings.quality <= 0 ? 'low' : G.settings.quality === 1 ? 'medium' : 'high');
  overpasses = new Overpasses(scene, world);
  invasion = new CityInvasion(scene, world, plan, G.settings.quality <= 0 ? 'low' : G.settings.quality === 1 ? 'medium' : 'high');
  ui = new UI({ inv, player: P, combat, loot, world, npcs, plan, onClose: onPanelClose }); ui.closeup = new CloseUp(ui, P);
  missions = new Missions({ world, ship, levels, inv, npcs, aliens, combat, loot, player: P, fx, plan, ui, scene, fade, setLevel, victory, shipExplosion, navio, cinema, flyby, vehicles, showVictory, sky });
  space = new Space({ scene, world, ship, levels, aliens, missions, inv, player: P, camera, fx, setLevel, fade, loot, ui, sky }); missions.c.space = space; ui.c.missions = missions;
  ui.c.missions = missions; loot.missions = missions; missions.c.props = props; props.ui = ui;
  puzzles = new Puzzles({ world, levels, props, ui, player: P, inv, combat }); missions.c.puzzles = puzzles; missions.c.play = playg; missions.c.fair = fair; fair.M = missions; window.__g && (window.__g.puzzles = puzzles);
  loot.npcs = npcs; loot.vehicles = vehicles;
  loot.onPortal = (p) => usePortal(p);
  loot.onRest = () => rest();
  hud = new HUD({ camera, player: P, combat, inv, aliens, npcs, missions, loot, world, sky, levels });
  Bus.event = (type, d) => { missions.onEvent(type, d); };
  war = new War({ npcs, aliens, fx, world, combat, player: P, scene, missions, inv, loot, plan }); missions.c.war = war; hud.c.war = war; missions.quests = new Quests(missions);
  missions.buildCocoons();
  coop = new Coop({ scene, camera, player: P, aliens, combat, loot, hud, ui, npcs, ship, sky, fx, vehicles, plan, world, src: mateSrc, fade, respawn }, Room); missions.c.coop = coop; coop.war = war; if (space) space.c.coop = coop;
  G.save = (kind) => saveGame(kind);
  for (const o of [invasion, overpasses, playg, fair]) for (const k of ['group', 'g', 'root']) if (o && o[k] && o[k].isObject3D) leanTree(o[k]);
  freeTextures([scene]);
  warmShaders();
  window.__g = { war, fair, warsky, Bus, LOOK, navio, truthSky, coop, Room, CoopUI, playg, rain, carpet, puzzles, props, Input, G, P, inv, combat, aliens, loot, npcs, eggs, floors, space, animals, grass, invasion, overpasses, plan, vehicles, missions, ui, hud, world, levels, ship, sky, camera, usePortal, setLevel, saveGame, fx, scene, THREE, post, renderer };
}
function startGame(o) {
  if (started) { store.sset(BOOT_KEY, o.save ? { action: 'load' } : { action: 'new', diff: o.diff }); location.reload(); return; }
  started = true;
  for (const id of ['menu', 'newgame', 'intro', 'loading', 'death', 'victory']) $(id).classList.add('hidden');
  G.stats = { kills: 0, shots: 0, hits: 0, containers: 0, takedowns: 0, deaths: 0 }; G.time = 0; G.userMark = null; G.timerText = null;
  if (o.save) G.diff = o.save.diff ?? 1; else G.diff = o.diff ?? 1;
  const _t0 = performance.now(); createGame(); window.__createT = Math.round(performance.now() - _t0); window.__startAt = Math.round(_t0);
  if (o.save) applySave(o.save);
  else {
    // começo: porão da sua casa, vestindo a armadura de metal
    inv.equip.body = { id: 'armadura_metal', r: 0 }; inv.equip.body.dur = 55; inv.equip.legs = { id: 'calca_metal', r: 0 };
    const s = levels.basementSpawn; P.place(s.x, s.y, s.z, s.yaw, 'basement'); setLevel('basement');
    sky.time = 6.6; missions.start('m1', true);
  }
  P.refreshGear(combat.slot); P.setFP(false);
  hud.show(true);
  G.state = 'play';
  if (o.intro !== false && !o.save) playIntro(); else afterIntro(!!o.save);
}
const INTRO = [
  'Salvar a Terra. É a única coisa que você lembra.',
  'Você é da Unidade de Elite da Base Delta, treinado a vida inteira para este dia. Pelo menos, é o que está escrito no seu uniforme.',
  'Há doze dias, uma nave do tamanho de uma montanha apareceu sobre Porto Aurora. Em uma única noite, o Centro virou uma cratera.',
  'Você acorda no porão da sua casa, com a cabeça doendo e uma ordem que não para de repetir: <b>destrua a nave-mãe</b>.',
];
let introT = null;
// telas de texto da história (abertura, a verdade, a viagem e o final)
let cineEnd = null;
function playTexts(list, after) {
  G.state = 'intro'; if (P?.vehicle) P.vehicle.exit?.(P); $('intro').classList.remove('hidden'); $('fade').style.opacity = 0; hud.show(false); $('touch').classList.add('hidden'); Input.exitLock?.(); G.timerText = null;
  let k = 0; const end = () => { clearTimeout(introT); if (cineEnd !== end) return; cineEnd = null; $('intro').classList.add('hidden'); after(); };
  cineEnd = end; const show = () => { if (cineEnd !== end) return; if (k >= list.length) { end(); return; } $('introText').innerHTML = `<p${k === 0 ? ' class="big"' : ''}>${list[k]}</p>`; const el = $('introText').firstChild; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on'))); const n = list[k].length; k++; introT = setTimeout(show, clamp(2600 + n * 42, 4200, 8200)); };
  show();
}
// cena curta: a câmera passeia pelo mundo sozinha e depois volta para o soldado (qualquer botão ou toque pula)
let cut = null;
function flyby(dur, fn) {
  if (cut) return; const skip = () => { if (cut && cut.t > 0.7) cut.t = cut.dur; }; cut = { t: 0, dur, fn, off: () => { for (const e of ['keydown', 'pointerdown', 'touchstart']) removeEventListener(e, skip, true); } };
  for (const e of ['keydown', 'pointerdown', 'touchstart']) addEventListener(e, skip, true); document.body.classList.add('cut');
}
function cutFrame(dt) {
  cut.t += dt; if (cut.t > 0.7 && (Input.pressed('jump') || Input.pressed('interact'))) cut.t = cut.dur; P.invuln = Math.max(P.invuln, 0.3); cut.fn(camera, Math.min(1, cut.t / cut.dur)); P.vm.visible = false;
  if (cut.t >= cut.dur) { cut.off(); cut = null; document.body.classList.remove('cut'); }
}
function cinema(list, after) { playTexts(list, () => { G.state = 'play'; hud.show(true); $('touch').classList.toggle('hidden', !Input.touchMode); if (!Input.touchMode) Input.requestLock(); after && after(); }); }
function playIntro() { playTexts(INTRO, () => afterIntro(false)); }
function endIntro() { cineEnd ? cineEnd() : (clearTimeout(introT), $('intro').classList.add('hidden'), afterIntro(false)); }
function afterIntro(loaded) {
  G.state = 'play'; hud.show(true); $('touch').classList.toggle('hidden', !Input.touchMode);
  if (!Input.touchMode) Input.requestLock();
  if (!loaded) {
    setTimeout(() => Bus.banner('Sobrevivente', 'Porão da sua casa'), 600);
    setTimeout(() => Bus.hint(Input.touchUI ? 'Chegue perto do armário do porão e toque em Usar para pegar sua pistola. Sem arma, o botão Atirar dá socos.' : 'Abra o armário do porão [E] para pegar sua pistola. Você pode lutar com as mãos [botão esquerdo] e trocar a câmera com [V].', 9), 2600);
  } else Bus.notify('Jogo carregado', 'ok');
}
// o céu de verdade de Ômega-7, que aparece depois que a nave cai: um planeta com anéis e a segunda lua
let truth = null;
function truthSky(on) {
  if (!truth) {
    truth = new THREE.Group(); scene.add(truth); const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let y = 0; y < 256; y++) { const v = 0.5 + 0.5 * Math.sin(y * 0.11 + Math.sin(y * 0.037) * 3), w = 0.5 + 0.5 * Math.sin(y * 0.31); x.fillStyle = `rgb(${190 + v * 50 | 0},${140 + v * 55 + w * 12 | 0},${110 + v * 40 + w * 25 | 0})`; x.fillRect(0, y, 512, 1); } for (let k = 0; k < 90; k++) { x.fillStyle = `rgba(255,235,205,${r() * 0.14})`; x.beginPath(); x.ellipse(r() * 512, r() * 256, 20 + r() * 70, 1 + r() * 4, 0, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const ball = (R, tex, tint) => new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: { value: tex }, c: { value: new THREE.Color(...tint) }, l: sky.uniforms.uSunDir, k: { value: 0.6 }, h: sky.uniforms.uHorizon }, vertexShader: 'varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ vU = uv; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position,1.0); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform sampler2D t; uniform vec3 c; uniform vec3 l; uniform vec3 h; uniform float k; varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ vec3 n = normalize(vN); float d = smoothstep(-0.15, 0.7, dot(n, normalize(l + vec3(0.5, 0.35, 0.3)))); vec3 o = texture2D(t, vU).rgb * c * (0.05 + d * 1.1); float e = smoothstep(0.0, 0.12, dot(n, vV)); gl_FragColor = vec4(mix(h, o, 0.93), e * k * (0.35 + 0.65 * d)); }' }));
    const p = ball(170, t, [1, 1, 1]), m = ball(30, t, [0.72, 0.86, 1.05]); p.position.set(-400, 400, -620); p.rotation.set(0.5, 0.3, 0.35); m.position.set(360, 380, -560); truth.add(p, m);
    const rc = document.createElement('canvas'); rc.width = 512; rc.height = 4; const q = rc.getContext('2d'); for (let i = 0; i < 512; i++) { const u = i / 512, a = (0.35 + 0.5 * Math.abs(Math.sin(u * 23) * Math.sin(u * 7 + 1))) * Math.min(1, u * 9) * Math.min(1, (1 - u) * 7) * (Math.abs(u - 0.58) < 0.03 ? 0.08 : 1); q.fillStyle = `rgba(${235 - u * 40 | 0},${215 - u * 40 | 0},${185 - u * 30 | 0},${a})`; q.fillRect(i, 0, 1, 4); }
    const rt = new THREE.CanvasTexture(rc); rt.colorSpace = THREE.SRGBColorSpace; const g = new THREE.RingGeometry(212, 375, 128, 1); const P0 = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P0.count; i++) U.setXY(i, (Math.hypot(P0.getX(i), P0.getY(i)) - 212) / 163, 0.5);
    const ring = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: rt, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false, opacity: 0.7 })); ring.position.copy(p.position); ring.rotation.set(-1.22, 0.32, 0); truth.add(ring); truth.userData = { mats: [p.material, m.material], ring };
    for (const o of truth.children) { o.renderOrder = -9; o.frustumCulled = false; }
    p.renderOrder = -8;
  }
  truth.visible = on && !(sky.rain > 0.6); if (!on) return; truth.position.copy(camera.position); const k = 0.8 + 0.2 * sky.uniforms.uNight.value; for (const m of truth.userData.mats) m.uniforms.k.value = k; truth.userData.ring.material.opacity = k * 0.75;
}
const OPEN_AIR = new Set(['navio', 'terra']); // lugares fora da cidade que têm céu aberto
function setLevel(level) {
  levels.setLevel(level);
  world.group.visible = !level;
  ship.showInterior(level === 'ship');
  if (ship.group) ship.group.visible = level !== 'ship' && !OPEN_AIR.has(level);
  sky.inside = !!level && !OPEN_AIR.has(level); G.inShip = level === 'ship';
  const sp = level === 'espaco'; ship.hull.visible = sp; for (const k of ['dome', 'beam', 'beamCore']) if (ship[k] && sp) ship[k].visible = false;
  for (const g of ship.gens || []) if (g.mesh) g.mesh.visible = !sp;
  camera.far = sp ? 14000 : 1400; camera.updateProjectionMatrix();
  if (sky.mesh) sky.mesh.visible = !level || level === 'ship' || OPEN_AIR.has(level);
  // quantidade de luzes sempre igual: as do lugar entram e as de reserva (fogo, explosão) saem na mesma conta
  if (fx && fx.lights) { let n = -1; const pool = fx.lights.length - fx.shadowLights; scene.traverseVisible((o) => { if (o.isPointLight && !fx.lights.includes(o)) n++; }); for (let i = 0; i < pool; i++) fx.lights[i].visible = i < pool - Math.max(0, n); }
}
function fade(cb, white = false) {
  const f = $('fade'); f.classList.toggle('white', white); f.style.opacity = 1;
  setTimeout(() => { try { cb(); } catch (e) { window.__err.push(String(e.stack || e)); } setTimeout(() => { f.style.opacity = 0; }, 120); }, 520);
}
function usePortal(p) {
  // escadas dos prédios: troca de andar
  if (p.floorGo) { const { b, f } = p.floorGo; fade(() => { floors.go(b, f, P, setLevel); Bus.notify(f === 0 ? 'Térreo' : f < 0 ? 'Subsolo' : f + 'º andar', 'ok'); }); Audio.play('step', { vol: 0.6 }); return; }
  const t = p.to;
  fade(() => {
    P.place(t.x, t.level || t.keepY ? t.y : world.groundBase(t.x, t.z), t.z, t.yaw, t.level || null);
    setLevel(t.level || null); npcs.teleportParty(P);
    Bus.event('portal', { id: p.id });
    if (t.level === 'metro') Bus.notify('Metrô da Estação Aurora', 'ok');
    if (t.level === 'caverna') Bus.notify('Caverna da Serra do Vigia', 'ok');
    if (t.level === 'abrigo') Bus.notify('Abrigo Ω-0', 'ok');
    if (navio) sky.inside = !!P.level && !(OPEN_AIR.has(P.level) && !(P.level === 'navio' && P.p.y < navio.C.y - 3));
    // saiu do porão de casa: salva o jogo
    if (p.id === 'porao_sair') saveGame('porao');
  });
  Audio.play('open');
}
function rest() {
  const near = aliens.alertLevel() > 0; if (near) { Bus.toast('Não dá para descansar com aliens por perto!'); return; }
  fade(() => {
    const h = sky.time; sky.time = h >= 19 || h < 6 ? 7 : (h + 6) % 24; P.heal(100); P.stamina = 1;
    const b = inv.equip.body; if (b) b.dur = Math.max(b.dur ?? 0, Math.round((b.dur ?? 0) + 25));
    Bus.notify('Você descansou na fogueira. Vida recuperada.', 'ok');
    saveGame('rest');
  });
}
function victory(kind) {
  endKind = kind; G.state = 'cutscene';
  if (kind === 'sacrifice') { $('fade').classList.add('white'); $('fade').style.opacity = 1; Audio.play('explosion', { vol: 1.6 }); setTimeout(() => showVictory(kind), 2200); }
}
// voltar à luta sem carregar o save (só com amigos na sala)
function respawn(x, y, z, level, hp) {
  const was = P.dead; P.dead = false; P.deadT = 0; if (hp) P.hp = Math.min(P.maxHp, hp); P.stamina = 1; P.clearEffects(['poison', 'bleed', 'burn', 'frost', 'grab']); P.roll = null; P.slide = null; P.smash = null; P.invuln = 3;
  if (P.vehicle) P.vehicle.exit?.(P); if (level === null && floors?.cur) floors.leave(setLevel, true); P.place(x, y, z, P.yaw, level); setLevel(level); if (was) { deathShown = false; ui.hideDeath(); G.state = 'play'; hud.show(true); $('touch').classList.toggle('hidden', !Input.touchMode); if (!Input.touchMode) Input.requestLock(); }
}
function shipExplosion() {
  G.state = 'cutscene'; endKind = 'escape'; ending.boom = 0.001;
  Bus.radio('Rafa', 'Olha o céu! A nave-mãe explodiu lá no espaço! Você conseguiu!', 5);
  const c = new THREE.Vector3(0, SHIP_Y, 0);
  fx.explosion(c, 60, { scale: 8, shake: 1 }); Audio.play('explosion', { vol: 1.8 });
  post.grade.uniforms.uFlash.value = 1;
  ship.startFall();
  for (let k = 0; k < 8; k++) setTimeout(() => { const a = Math.random() * 6.28; fx.explosion(new THREE.Vector3(Math.cos(a) * 70, SHIP_Y - k * 8, Math.sin(a) * 70), 30, { scale: 4 }); Audio.play('explosion', { vol: 1.2 }); }, 600 + k * 700);
  setTimeout(() => { missions.ending = null; ending.boom = 0; G.fxShake = 0; missions.story.afterExplosion(); }, 7000);
}
function showVictory(kind) {
  G.state = 'victory'; hud.show(false); $('touch').classList.add('hidden');
  const done = Object.values(missions.st).filter((s) => s.status === 'done').length;
  ui.showVictory(kind, { ...G.stats, time: G.time, missions: done, party: npcs.party.length });
  store.set(SAVE_KEY, null); try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ok */ }
  $('fade').style.opacity = 0;
}

// ---------- salvar / carregar ----------
function snapshot() {
  return {
    v: 3, diff: G.diff, time: G.time, hour: sky.time, stats: G.stats, userMark: G.userMark,
    player: (() => { const sp = floors?.safeSpot(); return { x: sp ? sp.x : P.p.x, y: sp ? sp.y : P.p.y, z: sp ? sp.z : P.p.z, yaw: P.yaw, level: sp ? null : P.level, hp: P.hp, fp: P.fp }; })(),
    inv: inv.save(), missions: missions.save(), loot: loot.save(), aliens: aliens.save(), npcs: npcs.save(), vehicles: vehicles.save(), eggs: eggs.save(), props: props.save(), breach: combat.breach ? combat.breach.save() : null, windows: world.windows.save(), puzzles: puzzles ? puzzles.save() : null,
    ship: ship.getState(), bunkerOpen: !!world.doors.bunker?.open, slot: combat.slot,
  };
}
// aquece os gráficos (shaders) de tudo que já existe e de cada espécie de alien, para o jogo não travar
// na primeira vez que algo aparece na tela
// não desenha o que está longe demais para ser visto (na névoa): pedaços da cidade, tufos de grama e cipós
let cullList = null;
let occList = null, occI = 0; const OCC_KINDS = new Set(['building', 'wall', 'tower']);
function distCull() {
  if (!cullList) {
    cullList = []; const v = new THREE.Vector3();
    const addAll = (root, d) => root && root.traverse((o) => { if (!o.isMesh || !o.geometry || o.parent === world.detail.group) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingSphere || !isFinite(g.boundingSphere.radius)) return;
      o.updateWorldMatrix(true, false); if (o.isInstancedMesh) o.matrixAutoUpdate = false; const bs = o.isInstancedMesh && o.boundingSphere ? o.boundingSphere : g.boundingSphere; v.copy(bs.center).applyMatrix4(o.matrixWorld);
      const r = bs.radius * o.matrixWorld.getMaxScaleOnAxis(); if (r > 900) return; cullList.push({ o, x: v.x, y: v.y, z: v.z, r, d }); });
    const q = G.settings.quality; const far = q <= 0 ? 400 : q === 1 ? 460 : 620;
    // objetos pequenos (carros, entulho, folhas, móveis) somem antes: de longe eles nem aparecem na névoa
    const DET = new Set(['plain', 'metal', 'carpaint', 'carglass', 'fabric', 'wood', 'leaf', 'foliage', 'bark', 'alien', 'glow', 'flower', 'needle', 'paint', 'paint2', 'chrome', 'sand', 'trash', 'tin', 'bottle', 'bag', 'woodend', 'granule']);
    const detMats = new Set(Object.entries(world.M).filter(([k]) => DET.has(k)).map(([, m]) => m));
    addAll(world.group, far); for (const e of cullList) { if (detMats.has(e.o.material)) e.d = Math.round(far * 0.6); if (e.o.userData.serra) e.d = Math.min(far, e.o.userData.serra); } addAll(invasion && invasion.group, Math.min(far, 460));
    for (const o of scene.children) if (o.userData && o.userData.cullD === 'small') addAll(o, q <= 0 ? 110 : q === 1 ? 150 : 200);
    for (const m of (grass && grass.meshes) || []) { const k = cullList.length; addAll(m, q <= 0 ? 45 : q === 1 ? 62 : 95); for (let i = k; i < cullList.length; i++) cullList[i].s = 1; }
    occList = cullList.filter((e) => e.r < 24); G.occStats = { total: cullList.length, testable: occList.length };
  }
  const c = camera.position; const inside = !!P.level;
  // oclusão (como nos jogos de mundo aberto): objetos pequenos escondidos atrás de prédios não são desenhados.
  // A cada chamada testa um pedaço da lista com raios da câmera até o objeto (centro e topo).
  if (!inside && occList) {
    const col = world.col, dir = new THREE.Vector3(); const n = Math.min(occList.length, 260);
    for (let k = 0; k < n; k++) {
      const e = occList[occI = (occI + 1) % occList.length]; const dx = e.x - c.x, dz = e.z - c.z; const dh = Math.hypot(dx, dz);
      if (dh < 22 || dh - e.r > e.d) { e.occ = false; continue; }
      let blocked = 0;
      for (const yy of [e.y, e.y + e.r]) { dir.set(dx, yy - c.y, dz); const L = dir.length(); dir.divideScalar(L); const h = col.raycast(c, dir, L - e.r - 1); if (h && h.box && h.box !== 'ground' && OCC_KINDS.has(h.box.kind)) blocked++; else break; }
      e.occ = blocked === 2;
    }
  }
  for (const e of cullList) { const dx = e.x - c.x, dy = e.y - c.y, dz = e.z - c.z; const show = inside || (Math.sqrt(dx * dx + dy * dy + dz * dz) - e.r < e.d * (e.s ? lite.det : 1) && !e.occ); if (e.on === show) continue; e.on = show; if (show) e.o.layers.enable(0); else e.o.layers.disable(0); }
}
// prepara os materiais do mesmo jeito que o jogo desenha (na imagem HDR). Antes eram preparados para a tela e refeitos na hora: travava
function compileAll() { const t = renderer.getRenderTarget(); if (post.target) renderer.setRenderTarget(post.target); try { renderer.compile(scene, camera); } finally { renderer.setRenderTarget(t); } }
function warmShaders() {
  try {
    const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
    const at = camera.position.clone().addScaledVector(fwd, 6);
    const tmp = aliens.prewarm(at);
    compileAll();
    for (const r of tmp) { r.visible = false; r.position.set(0, -500, 0); }
    setTimeout(() => { for (const r of tmp) { scene.remove(r); r.traverse((o) => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); }); } tmp.length = 0; }, 4000);
  } catch (e) { /* ok */ }
}
function saveGame(kind) {
  if (!P || P.dead || P.level === 'ship' || P.level === 'espaco' || P.level === 'naveaberta' || G.state === 'victory' || missions.ending) return false;
  if (P.mode === 'drive' || P.mode === 'para') return false;
  const ok = store.set(SAVE_KEY, snapshot());
  if (kind === 'manual') $('saveMsg').textContent = ok ? 'Jogo salvo.' : 'Não foi possível salvar neste navegador.';
  else if (kind === 'settings') { $('setSaveMsg').textContent = ok ? 'Jogo salvo!' : 'Não foi possível salvar neste navegador.'; if (ok) Bus.notify('Jogo salvo', 'ok'); }
  else if (ok && kind !== 'silent') Bus.notify('Jogo salvo', 'ok');
  return ok;
}
// o mapa ficou menor (v 2): em jogos salvos no mapa antigo, os itens, a armadura, o baú, as missões e os amigos continuam;
// só o que dependia do lugar (caixas abertas, carros, ninhos, paredes quebradas) recomeça, e você acorda no acampamento
const OLD_REF = [[-280, 280], [-200, -440], [280, -440], [440, 280]]; // onde ficavam os refúgios
// v 3: o mapa ganhou um anel de mata e sítios. A cidade ficou igual; a Serra Azul e a Zona Leste andaram 80 m para fora
function migrate3(s) {
  if ((s.v || 1) >= 3) return s; const o = JSON.parse(JSON.stringify(s)); o.v = 3;
  const mv = (q) => { if (q && !q.level && typeof q.x === 'number' && Math.abs(q.x) > 402 && Math.abs(q.z) < 320) q.x += Math.sign(q.x) * 80; };
  mv(o.player); mv(o.userMark); for (const v of o.vehicles || []) mv(v); for (const d of (o.loot && o.loot.dropped) || []) mv(d); for (const b of (o.props && o.props.built) || []) mv(b);
  return o;
}
function migrateSave(s) { return migrate3(migrate2(s)); }
function migrate2(s) {
  if ((s.v || 1) >= 2) return s; const o = JSON.parse(JSON.stringify(s)); o.v = 2; o.userMark = null; o.vehicles = o.eggs = o.breach = null;
  const camp = plan.special.camp, moved = (id) => /^(c|les)\d+$/.test(id);
  if (o.loot) { const op = {}; for (const k in o.loot.opened || {}) if (!moved(k)) op[k] = o.loot.opened[k]; o.loot = { opened: op, dropped: (o.loot.dropped || []).slice(-24).map((d, i) => (d.level ? d : { ...d, x: camp.x + Math.cos(i * 2.4) * (3 + i * 0.22), z: camp.z + 5 + Math.sin(i * 2.4) * (3 + i * 0.22) })) }; }
  o.aliens = (o.aliens || []).filter((id) => !/^(s\d+|les_)/.test(id));
  if (o.props) o.props = { broken: [], built: (o.props.built || []).map((b) => { let k = 0, d = Infinity; OLD_REF.forEach(([x, z], i) => { const e = Math.hypot(b.x - x, b.z - z); if (e < d) { d = e; k = i; } }); return d < 60 ? { ...b, x: b.x - OLD_REF[k][0] + REFUGES[k].x, z: b.z - OLD_REF[k][1] + REFUGES[k].z } : null; }).filter(Boolean) };
  if (o.player && (!o.player.level || o.player.level === 'subsolo')) o.player = { ...o.player, x: camp.x + 2, y: 0.2, z: camp.z + 7, yaw: 0, level: null };
  return o;
}
function applySave(s) {
  s = migrateSave(s);
  G.time = s.time || 0; G.stats = { ...G.stats, ...(s.stats || {}) }; G.userMark = s.userMark || null; sky.time = s.hour ?? 8;
  inv.load(s.inv);
  loot.load(s.loot, plan); aliens.load(s.aliens); npcs.load(s.npcs); vehicles.load(s.vehicles); eggs.load(s.eggs); props.load(s.props); combat.breach && combat.breach.load(s.breach); world.windows.load(s.windows); puzzles && puzzles.load(s.puzzles);
  ship.setState(s.ship);
  if (s.bunkerOpen && world.doors.bunker) world.doors.bunker.unlock();
  missions.load(s.missions); war.sync();
  missions.story.prepare(s.player.level); floors.leave(setLevel, true); const p = s.player; if (p.level === 'subsolo') p.level = null; P.place(p.x, p.y, p.z, p.yaw, p.level || null); P.hp = p.hp || 100; setLevel(p.level || null);
  npcs.teleportParty(P);
  if (s.slot !== undefined) combat.selectSlot(s.slot);
}

// ---------- menus ----------
function showMenu() {
  G.state = 'menu'; $('loading').classList.add('hidden'); $('menu').classList.remove('hidden');
  $('btnContinue').classList.toggle('hidden', !store.get(SAVE_KEY));
  camera.position.set(-130, 60, 300); camera.lookAt(0, 120, 0); sky.time = 17.6;
  if (G.recovered) { const f = document.querySelector('#menu .foot'); if (f) f.textContent = 'O jogo tinha fechado sozinho, então abriu mais leve. Para mudar: Configurações → Qualidade gráfica.'; }
}
const PS4_HELP = [['Analógico esq.', 'andar'], ['Analógico dir.', 'olhar e mirar'], ['L3', 'correr'], ['R3', 'agachar / deslizar correndo'], ['✕', 'pular, escalar, abrir paraquedas'], ['○', 'rolar / mergulhar / soltar da parede'], ['□', 'abrir, pegar, falar / recarregar'], ['△', 'trocar de arma / zoom da luneta'], ['R2', 'atirar / acelerar'], ['L2', 'mirar / frear e dar ré'], ['R1', 'bater (no ar: smash)'], ['L1', 'bloquear (com ✕: mortal para trás)'], ['←', 'bolinha (segure: sinais para amigos)'], ['→', 'granada (segure: trocar o tipo)'], ['↓', 'curar (segure: item da segunda mão)'], ['↑', 'lanterna (segure: 1ª / 3ª pessoa)'], ['Share', 'inventário (L1 / R1: mapa e missões)'], ['Touchpad', 'mapa'], ['Options', 'pausa']];
function bindMenus() {
  // botões e ajudas novas (feitos aqui para valer também na página do site)
  // celular: só os botões principais ficam na tela; o resto abre no ⋯ e o menu abre no ☰
  { const T = $('touch'), top = $('tTop'); for (const id of ['tBall', 'tGren', 'tHeal', 'tSwap', 'tLight', 'tGadget', 'tDodge', 'tBlock']) $(id)?.classList.add('x');
    const more = document.createElement('button'); more.id = 'tMore'; more.className = 'tb tMoreBtn'; more.textContent = '⋯'; more.setAttribute('aria-label', 'Mais ações'); T.appendChild(more);
    const menu = document.createElement('button'); menu.id = 'tMenu'; menu.className = 'tb xs tMoreBtn'; menu.textContent = '☰'; menu.setAttribute('aria-label', 'Abrir menu'); for (const b of top.children) b.classList.add('m'); top.prepend(menu);
    const tap = (b, fn) => { let last = 0; const go = (e) => { e.preventDefault(); e.stopPropagation(); if (performance.now() - last < 350) return; last = performance.now(); fn(); }; b.addEventListener('touchstart', go, { passive: false }); b.addEventListener('click', go); };
    tap(more, () => { const on = T.classList.toggle('more'); more.classList.toggle('on', on); document.body.classList.toggle('moreOpen', on); more.textContent = on ? '✕' : '⋯'; });
    tap(menu, () => { const on = top.classList.toggle('open'); menu.textContent = on ? '✕' : '☰'; }); }
  { const f = document.querySelector('#settings .form'), a = $('setTouchSens')?.closest('label'), v = $('setInvert')?.closest('label'); if (f && a && v) { // opções do controle
    const l = document.createElement('label'); l.innerHTML = 'Sensibilidade do controle <input id="setPadSens" type="range" min="0.3" max="2.5" step="0.1" value="1">'; a.after(l); const c = document.createElement('label'); c.className = 'chk'; c.innerHTML = '<input id="setPadVib" type="checkbox" checked> Controle treme'; v.after(c); }
    const g = document.querySelector('#controls .ctrlGrid'); if (g) { const h = document.createElement('h3'), k = document.createElement('h3'), n = document.createElement('div'); h.textContent = '🎮 Controle de PS4, PS5 e Xbox'; k.textContent = 'Teclado e mouse'; n.className = 'ctrlGrid ps4'; n.innerHTML = PS4_HELP.map(([b, t]) => `<div><b data-b="${b}">${b}</b> <span data-d="${t}">${t}</span></div>`).join(''); g.before(h, n, k); } }
  { const m = $('tMelee'); if (m) m.textContent = 'Bater';
    const grid = document.querySelector('#controls .ctrlGrid:not(.ps4)'); if (grid) { for (const d of grid.children) if (d.firstChild?.textContent === 'F') d.innerHTML = '<b>F</b> bater (mãos ou ferramenta) / eliminação silenciosa'; const n = document.createElement('div'); n.innerHTML = '<b>F no ar</b> smash: cai com tudo e acerta todos em volta'; grid.appendChild(n); }
    const vl = $('setMusic')?.closest('label'); if (vl) { const b = document.createElement('button'); b.type = 'button'; b.id = 'btnSoundTest'; b.textContent = '🔊 Testar som'; vl.after(b);
      b.addEventListener('click', () => { Audio.unlock(); applySettings(); Audio.play('punch'); setTimeout(() => Audio.play('clang'), 350); setTimeout(() => Audio.play('smash', { vol: 1 }), 800); setTimeout(() => { b.textContent = G.settings.vol < 0.05 ? '🔇 O volume geral está no zero' : Audio.state === 'running' ? '🔊 Som ligado! Se não ouviu, aumente o volume do aparelho' : '🔇 O navegador bloqueou o som. Toque de novo'; }, 900); }); } }
  // o som liga (ou volta) com qualquer toque, clique ou tecla
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, () => Audio.unlock(), { capture: true, passive: true });
  const click = (id, fn) => $(id).addEventListener('click', (e) => { Audio.init(); applySettings(); Audio.play('ui'); fn(e); });
  CoopUI.init({ sound: () => { Audio.init(); applySettings(); Audio.play('ui'); }, playing: () => started && G.state !== 'menu', panel: () => !!ui?.isOpen() || CoopUI.open || G.state !== 'play', hasSave: () => !!store.get(SAVE_KEY), coop: () => coop, cont: () => { const s = store.get(SAVE_KEY); if (s) startGame({ save: s }); }, novo: () => { $('menu').classList.add('hidden'); $('newgame').classList.remove('hidden'); }, resume: () => { if (ui?.isOpen()) ui.close(); } });
  click('btnContinue', () => { const s = store.get(SAVE_KEY); if (s) startGame({ save: s }); });
  click('btnNew', () => { $('menu').classList.add('hidden'); $('newgame').classList.remove('hidden'); });
  click('btnNewBack', () => { $('newgame').classList.add('hidden'); $('menu').classList.remove('hidden'); });
  document.querySelectorAll('.diff').forEach((b) => b.addEventListener('click', () => { document.querySelectorAll('.diff').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); }));
  click('btnStart', () => { const d = +(document.querySelector('.diff.sel')?.dataset.d ?? 1); startGame({ diff: d }); });
  click('btnSkip', () => endIntro());
  click('btnControls', () => { $('menu').classList.add('hidden'); openSub('controls'); });
  click('btnSettings', () => { $('menu').classList.add('hidden'); openSub('settings'); });
  click('btnCtrlBack', () => closeSub('controls'));
  click('btnSetBack', () => closeSub('settings'));
  click('btnSetSave', () => { $('setSaveMsg').textContent = ''; if (!saveGame('settings')) $('setSaveMsg').textContent = $('setSaveMsg').textContent || 'Não dá para salvar agora (dirigindo, de paraquedas, na nave-mãe ou no fim do jogo).'; });
  click('btnResume', () => { ui.close(); });
  click('btnPView', () => { if (P.mode === 'drive') { Bus.toast('Saia do veículo para trocar a câmera.'); return; } P.setFP(!P.fp); ui.close(); Bus.toast(P.fp ? 'Câmera em 1ª pessoa' : 'Câmera em 3ª pessoa'); });
  click('btnSave', () => saveGame('manual') || ($('saveMsg').textContent = $('saveMsg').textContent || 'Não é possível salvar agora.'));
  click('btnLoad', () => { const s = store.get(SAVE_KEY); if (s) startGame({ save: s }); else $('saveMsg').textContent = 'Nenhum jogo salvo.'; });
  click('btnPSettings', () => { ui.show('settings'); fillSettings(); });
  click('btnPControls', () => ui.show('controls'));
  click('btnFull', () => { try { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); else document.documentElement.requestFullscreen?.().catch(() => {}); } catch (e) { /* ok */ } });
  click('btnQuit', () => { saveGame('silent'); store.sset(BOOT_KEY, { action: 'menu' }); location.reload(); });
  click('btnRetry', () => { if (coop && Room.on && !coop.alone && P.dead) { coop.comeBack(); return; } const s = store.get(SAVE_KEY); startGame(s ? { save: s } : { diff: G.diff }); });
  click('btnDeathMenu', () => { location.reload(); });
  click('btnVicMenu', () => { location.reload(); });
  $('lockHint').addEventListener('click', () => { Input.requestLock(); });
  $('game').addEventListener('click', () => { if (G.state === 'play' && !ui?.isOpen() && !Input.locked && !Input.touchMode) Input.requestLock(); });
  // configurações
  const S = G.settings;
  const bindSet = (id, key, conv = Number) => $(id).addEventListener('input', (e) => { S[key] = e.target.type === 'checkbox' ? e.target.checked : conv(e.target.value); if (key === 'touch') S.touch = e.target.checked ? 'on' : 'auto'; applySettings(); saveSettings(); });
  bindSet('setSens', 'sens'); bindSet('setTouchSens', 'touchSens'); bindSet('setFov', 'fov'); bindSet('setVol', 'vol'); bindSet('setMusic', 'music'); bindSet('setInvert', 'invert'); bindSet('setDyn', 'dyn'); bindSet('setTouch', 'touch'); bindSet('setPadSens', 'padSens'); bindSet('setPadVib', 'padVib');
  if (!hud) { let to = 0; Bus.toast = (txt) => { const t = $('toast'); if (!t) return; t.textContent = Input.text(txt); t.classList.add('on'); clearTimeout(to); to = setTimeout(() => t.classList.remove('on'), 4200); }; } // avisos também no menu, antes de o jogo começar
  PadMenu.init(); padLabels(false); Input.onPad = (on) => { padLabels(on); PadMenu.clear(); if (on) { Audio.unlock(); $('lockHint').classList.add('hidden'); if (!PadMenu.told) { PadMenu.told = true; setTimeout(() => Bus.toast(Audio.state === 'running' ? `🎮 Controle de ${padName(Input.padModel)} ligado!` : `🎮 Controle de ${padName(Input.padModel)} ligado! Toque na tela ou aperte uma tecla uma vez para ligar o som.`), 400); } } };
  $('setQuality').addEventListener('change', (e) => { S.quality = +e.target.value; S.lite = 0; saveSettings(); $('saveMsg').textContent = ''; Bus.toast('A qualidade nova vale quando o jogo for recarregado.'); });
  Input.onLockChange = (locked) => {
    $('lockHint').classList.toggle('hidden', locked || G.state !== 'play' || ui?.isOpen() || Input.touchMode || Input.padOn);
    if (!locked && G.state === 'play' && ui && !ui.isOpen() && !Input.touchMode && !P.dead) ui.openPause();
  };
  // trocou de aba ou de app: pausa o jogo e o som
  document.addEventListener('visibilitychange', () => { Audio.setHidden(document.hidden); if (document.hidden && G.state === 'play' && ui && !ui.isOpen() && P && !P.dead) ui.openPause(); });
}
function fillSettings() {
  const S = G.settings;
  $('setSaveMsg').textContent = ''; $('btnSetSave').classList.toggle('hidden', !(started && G.state !== 'menu'));
  $('setQuality').value = S.quality; $('setSens').value = S.sens; $('setTouchSens').value = S.touchSens; $('setFov').value = S.fov; $('setVol').value = S.vol; $('setMusic').value = S.music;
  $('setPadSens').value = S.padSens ?? 1; $('setPadVib').checked = S.padVib !== false; $('setInvert').checked = S.invert; $('setDyn').checked = S.dyn; $('setTouch').checked = S.touch === 'on';
}
function openSub(id) { $(id).classList.remove('hidden'); if (id === 'settings') fillSettings(); }
function closeSub(id) { if (G.state === 'play' && ui?.open === id) { ui.close(); return; } $(id).classList.add('hidden'); if (G.state === 'menu') $('menu').classList.remove('hidden'); }
function onPanelClose() {
  if (G.state !== 'play') return;
  $('touch').classList.toggle('hidden', !Input.touchMode);
  if (!Input.touchMode && !Input.locked) Input.requestLock();
}

// ---------- laço principal ----------
const FREEZE = new Set(['pause', 'settings', 'controls', 'mapScreen', 'journal']);
function loop(now) {
  requestAnimationFrame(loop);
  const raw = (now - last) / 1000; last = now;
  const dt = Math.min(0.05, Math.max(0.0005, raw));
  try { const pm = PadMenu.root(ui); Input.poll(!!pm); PadMenu.update(raw > 0.2 ? 0.05 : Math.max(0.001, raw), pm); padNotices(ui); } catch (e) { window.__err.push(String(e && e.stack || e)); console.error(e); }
  try {
    if (G.state === 'play' || G.state === 'cutscene' || G.state === 'dead') playFrame(dt);
    else if (G.state === 'menu' || G.state === 'intro') menuFrame(dt);
    else if (G.state === 'victory') menuFrame(dt);
  } catch (e) { window.__err.push(String(e && e.stack || e)); console.error(e); }
  Input.endFrame();
  dynRes(raw);
}
function menuFrame(dt) {
  renderer.shadowMap.autoUpdate = true;
  const t = performance.now() / 1000;
  const a = t * 0.03; camera.position.set(Math.sin(a) * 330, 70 + Math.sin(t * 0.1) * 8, Math.cos(a) * 330 + 60); camera.lookAt(0, 150, 0);
  const st = sky.update(dt, camera.position, camera.position, {}); G.night = st.night;
  world.update(dt, { night: st.night, px: camera.position.x, pz: camera.position.z }); if (world.group.visible) world.detail.update(camera.position);
  ship.update(dt, { camPos: camera.position, night: st.night });
  fx.update(dt, camera, scene.fog, st.night);
  Audio.update(dt, { music: 0, menu: true, indoor: false, night: st.night > 0.5, shipDist: 400, inside: false });
  post.render(dt);
}
// chão molhado na chuva: [material, brilho, cor mais escura]
const WETM = [['road', 0.22, 0.62], ['asphalt', 0.25, 0.62], ['sidewalk', 0.34, 0.74], ['plaza', 0.34, 0.76], ['concrete', 0.6, 0.86], ['granule', 0.5, 0.86]];
const windTrail = { x: 0, z: 0 };
let rustT = 0;
// passar por arbustos faz barulho de folha e solta umas folhinhas
function rustle(dt) { rustT -= dt; if (rustT > 0 || P.level || P.mode !== 'walk' || (P.speedNow || 0) < 0.8) return; let hit = null; for (const p of bushes) if (Math.abs(p.x - P.p.x) < 1.3 && Math.abs(p.z - P.p.z) < 1.3 && Math.abs((p.y || 0) - P.p.y) < 1.5) { hit = p; break; } if (!hit) return; rustT = 0.38; Audio.play('rustle', { pos: P.p, vol: 0.5 }); fx.leafPuff && fx.leafPuff(P.p); }
// o controle treme quando você atira, bate forte ou leva dano
const feelP = { hp: 0, stop: 0, t: 0 };
function padFeel() {
  const now = performance.now(), lost = feelP.hp - P.hp, hit = G.hitStop > 0 && !feelP.stop; feelP.hp = P.hp; feelP.stop = G.hitStop > 0;
  if (P.dead) return; if (lost > 0.8) { Input.rumble(Math.min(1, 0.35 + lost / 40), 0.4, 220); feelP.t = now + 200; } else if (hit) { Input.rumble(0.8, 0.5, 140); feelP.t = now + 120; } else if (combat.firing && now > feelP.t) { Input.rumble(0.25, 0.55, 70); feelP.t = now + 60; }
}
let frameNo = 0;
function playFrame(dt) {
  // sombras: redesenhadas a cada 2 quadros (metade do trabalho, quase não se nota)
  frameNo++; if (frameNo % 8 === 1) distCull(); if (!P.level) { const c = camera.position, far = Math.hypot(c.x - detP.x, c.z - detP.z) > 40; detP.copy(c); world.detail.zoom = clamp(60 / camera.fov, 1, 2.2); world.detail.update(c, far); }
  if (renderer.shadowMap.enabled) { renderer.shadowMap.autoUpdate = false; if (frameNo % lite.sh === 0 || (P.mode === 'drive' && lite.sh < 3)) renderer.shadowMap.needsUpdate = true; }
  { const bv = document.getElementById('btnView'), bp = document.getElementById('btnPView'); if (bv) {
    // no celular o botão vai para a coluna dos outros botões (Inventário, Mapa...), assim nunca fica embaixo de nenhum
    const touch = document.body.classList.contains('touch'), home = touch ? document.getElementById('tTop') : document.getElementById('topLeft');
    if (home && bv.parentNode !== home) { if (touch) home.prepend(bv); else home.append(bv); } const t = P.fp ? '👁 3ª pessoa' : '👁 1ª pessoa'; if (bv.textContent !== t) bv.textContent = t; } if (bp) { const t = P.fp ? '👁 Câmera: 1ª pessoa (trocar)' : '👁 Câmera: 3ª pessoa (trocar)'; if (bp.textContent !== t) bp.textContent = t; } }
  const panel = ui.isOpen() ? ui.open : null;
  const online = coop && Room.on && !coop.alone, paused = !!(panel && FREEZE.has(panel)) || CoopUI.open; if (P) P.away = online && paused; // com amigos na sala o mundo não para: em pausa os aliens não te atacam
  const freeze = !online && paused;
  const control = G.state === 'play' && !panel && !P.dead && !CoopUI.open && !cut;
  const inp = control && (Input.locked || Input.touchMode || Input.lockFailed || Input.padOn);
  { // controle: o que cada botão faz agora depende do que o soldado está fazendo
    const m = P.mode; Input.ctx = m === 'drive' || m === 'fly' ? 'drive' : m === 'swim' ? 'swim' : m === 'hang' || m === 'climb' ? 'hang' : 'walk'; const t = loot && loot.target; Input.hasTarget = !!(t && (!t.disabled || t.kind === 'vehicle')) || !!P.carry || m !== 'walk';
    Input.padSlow = P.aim > 0.5 && P.aimEnemy ? 0.55 : 1; if (Input.padOn) padFeel(); }
  // atalhos
  if (G.state === 'play' && !P.dead) {
    if (panel) ui.keys();
    else if (control) {
      if (Input.pressed('pause')) ui.openPause();
      else if (Input.pressed('signals')) { if (CoopUI.sigOn) CoopUI.sigM.classList.remove('hidden'); else Bus.toast('Os sinais aparecem quando um amigo está na sala.'); }
      else if (Input.pressed('inventory')) ui.openInventory();
      else if (Input.pressed('map')) ui.openMap();
      else if (Input.pressed('journal')) ui.openJournal();
      else if (Input.pressed('camera') && P.mode !== 'drive') { P.setFP(!P.fp); Bus.toast(P.fp ? 'Câmera em 1ª pessoa' : 'Câmera em 3ª pessoa'); }
    }
  }
  $('lockHint').classList.toggle('hidden', !(G.state === 'play' && !panel && !Input.locked && !Input.touchMode && !Input.lockFailed && !Input.padOn && !P.dead));
  // hit stop: no impacto de um golpe forte o jogo quase para por alguns centésimos de segundo
  let stopK = G.hitStop > 0 ? 0.05 : 1; if (G.hitStop > 0) G.hitStop = Math.max(0, G.hitStop - dt);
  if (G.slowT > 0) { G.slowT = Math.max(0, G.slowT - dt); stopK *= 0.32 + 0.68 * (1 - Math.min(1, G.slowT / 0.12)); } // câmera lenta ao atravessar o vidro
  const sdt = freeze ? 0 : dt * stopK;
  feel && feel.update(dt);
  if (!freeze) G.time += dt;
  G.hour = sky.time;
  const st = sky.update(sdt, P.p, camera.position, { fogMul: P.level === 'ship' ? 0.4 : P.level === 'espaco' ? 0.0001 : P.level === 'naveaberta' ? 0.3 : 1 });
  fx.rain = sky.rain || 0;
  { const wet = P.level ? 0 : sky.wet || 0; for (const [k, r0, c0] of WETM) { const m = world.M[k]; if (!m) continue; if (m.userData.r0 === undefined) { m.userData.r0 = m.roughness; m.userData.e0 = m.envMapIntensity ?? 1; } m.roughness = lerp(m.userData.r0, r0, wet); m.envMapIntensity = lerp(m.userData.e0, 1.5, wet); m.color.setScalar(lerp(1, c0, wet)); }
    const hideR = !!P.level || P.indoor || camera.position.y < -1.5; rain.update(sdt, camera, P.level ? 0 : sky.rain || 0, st.night, P.baseGround() > 0.5 ? P.baseGround() : 0.17, hideR); carpet.update(camera, !!P.level || P.p.y > 60); }
  warsky.update(sdt, camera, st.night, !P.level, _warL.copy(scene.fog.color).multiplyScalar(0.55).addScalar(0.02), missions.story && missions.flags.verdade ? 1 : 0);
  if (sunShadow) sunShadow.update(sdt || 0.001, P, _sunL.copy(sky.sun.position).sub(sky.sun.target.position).normalize(), st.night);
  G.night = P.level && !OPEN_AIR.has(P.level) ? 0.6 : st.night; if (missions.story && missions.flags.verdade) truthSky(!P.level);
  { // embaixo d'água: tudo fica azul-esverdeado e a névoa fecha
    const camUnder = !P.level && P.mode === 'swim' && camera.position.y < (P.swimY ?? -1.2) - 0.05;
    if (camUnder) { scene.fog.color.setRGB(0.02, 0.13, 0.16).multiplyScalar(1 - G.night * 0.75); scene.fog.density = 0.07; }
    sky.mesh.visible = !camUnder && (!P.level || P.level === 'ship' || OPEN_AIR.has(P.level)); scene.background = camUnder ? scene.fog.color : null; // embaixo d'água não aparece o céu no horizonte
    const uw = document.getElementById('underwater'); if (uw && uw.classList.contains('on') !== camUnder) uw.classList.toggle('on', camUnder);
  }
  { const under = !P.level && P.mode === 'swim' && camera.position.y < (P.swimY ?? -1.2) - 0.05;
    gpuP && gpuP.update(sdt, camera, G.night, !!P.level || under || P.indoor || (sky.rain || 0) > 0.35, renderer.getPixelRatio());
    smoke && smoke.update(sdt, camera, G.night, sky.sun ? sky.sun.position : null, !!P.level || under); }
  sky.shade = P.indoor ? 1 : 0; sky.indoor = P.indoor ? 1 : 0;
  if (sdt > 0) {
    if (space.flying) space.update(sdt, inp && !panel);
    else {
      P.update(sdt, { inputEnabled: inp, weaponId: combat.weapon?.id, firing: combat.firing });
      combat.update(sdt, inp);
      vehicles.update(sdt, P, inp);
    }
    coop && coop.update(sdt); aliens.update(sdt, P);
    npcs.update(sdt, P); war.update(sdt); floors.update(P, setLevel);
    eggs.update(sdt, P); props.update(sdt, P); combat.breach && combat.breach.update(sdt); world.windows.group.visible = !P.level; world.windows.update(sdt); world.windows.show(camera.position); puzzles && puzzles.update(sdt, P);
    animals.update(sdt, P); grass.update(sdt); playg.update(sdt, P); fair.update(sdt, P, G.night); rustle(sdt);
    { // vento: quem passa pelas plantas empurra elas (você, o carro e os aliens mais perto)
      const pu = windPush; pu.length = 0;
      const v = vehicles.driven(); if (v) pu.push({ x: v.p.x, y: v.p.y, z: v.p.z, r: v.type === 'moto' ? 1.3 : 2.6 }); else pu.push({ x: P.p.x, y: P.p.y, z: P.p.z, r: P.mode === 'swim' ? 0 : 0.95 });
      const near = []; for (const a of aliens.list) { if (!a.alive || a.level) continue; const d = Math.abs(a.p.x - P.p.x) + Math.abs(a.p.z - P.p.z); if (d < 50) near.push([d, a]); }
      const me = pu[0]; if (me && !v) { me.r = P.mode === 'walk' ? 1.15 : me.r; const t = windTrail; t.x = lerp(t.x, me.x, Math.min(1, sdt * 1.6)); t.z = lerp(t.z, me.z, Math.min(1, sdt * 1.6)); if (Math.hypot(t.x - me.x, t.z - me.z) > 6) { t.x = me.x; t.z = me.z; } pu.push({ x: t.x, y: me.y, z: t.z, r: P.mode === 'walk' ? 0.85 : 0 }); } // as plantas demoram um pouco para voltar depois que você passa
      near.sort((x, y) => x[0] - y[0]); for (let i = 0; i < near.length && pu.length < 8; i++) { const a = near[i][1]; pu.push({ x: a.p.x, y: a.p.y, z: a.p.z, r: (a.def.radius || 0.6) + 0.6 }); }
      updateWind(sdt, pu);
    }
    loot.update(sdt, P, inp, ui);
    missions.update(sdt);
    G.noises.length = 0;
  } else { P.updateCamera?.(0); coop && coop.update(0.001); }
  CoopUI.tick();
  world.update(sdt, { night: st.night, px: P.p.x, pz: P.p.z });
  ship.update(sdt, { camPos: camera.position, night: st.night, inside: P.level === 'ship' });
  fx.update(sdt, camera, scene.fog, G.night);
  hud.update(dt);
  // áudio
  Audio.setListener(camera.position, P.yaw);
  Audio.update(dt, { music: aliens.alertLevel(), menu: false, indoor: P.indoor || !!P.level, night: st.night > 0.5, shipDist: P.level === 'ship' ? 0 : Math.hypot(P.p.x, P.p.z, (P.p.y - SHIP_Y) * 0.5), inside: !!P.level, rain: P.level ? 0 : sky.rain || 0 });
  // pós-processamento: dano, visão noturna, clarão do final
  const U = post.grade.uniforms;
  U.uDamage.value = lerp(U.uDamage.value, clamp(1 - P.hp / P.maxHp, 0, 1) * (P.dead ? 1.5 : 1) + (P.lastHurt < 0.25 ? 0.4 : 0), Math.min(1, dt * 6));
  if (P.nv) { U.uSat.value = 0.05; U.uFlashCol.value.setRGB(0.15, 1, 0.3); U.uFlash.value = Math.max(U.uFlash.value * 0.9, 0.18); renderer.toneMappingExposure = 2.6; }
  else { U.uSat.value = lerp(U.uSat.value, P.dead ? 0.2 : 1, Math.min(1, dt * 3)); if (U.uFlash.value > 0) U.uFlash.value = Math.max(0, U.uFlash.value - dt * 0.6); U.uFlashCol.value.setRGB(1, 0.95, 0.85); }
  if (feel && U.uHitB) { U.uHitB.value = feel.cam.blur; if (feel.hitPt) { _sunV.copy(feel.hitPt).project(camera); if (_sunV.z < 1) U.uHitC.value.set(clamp(_sunV.x * 0.5 + 0.5, 0, 1), clamp(_sunV.y * 0.5 + 0.5, 0, 1)); } else U.uHitC.value.set(0.5, 0.5); }
  LOOK.uWet.value = P.level ? 0 : sky.wet || 0; LOOK.uPud.value = P.level ? 0 : 1; LOOK.uLT.value += sdt;
  if (post.adapt) { post.adapt.uHi.value = lerp(P.level === 'ship' ? 1.1 : 2.2, 0.74, P.level ? 0 : G.night); post.adapt.uLo.value = lerp(0.72, 0.6, G.night); post.night.value = P.level ? 0 : G.night; }
  else { adaptK = lerp(adaptK, P.indoor && st.night < 0.5 ? 1.55 : 1, Math.min(1, dt * 2)); renderer.toneMappingExposure *= adaptK; } // olho se acostumando com o escuro
  if (U.uDof) { const n = P.talkTo && !P.dead; U.uDof.value = lerp(U.uDof.value, n ? 1 : 0, Math.min(1, dt * 4)); if (n) U.uFocus.value = Math.max(1.2, camera.position.distanceTo(P.talkTo.p || P.p)); }
  // raios de sol entre os prédios e na poeira
  if (post.rays) {
    const sd = sky.uniforms.uSunDir.value; const R = post.rays.uniforms;
    const sp = _sunV.copy(camera.position).addScaledVector(sd, 1000).project(camera);
    const front = sp.z < 1 && sd.y > 0.02 && !P.level && !P.nv;
    const edge = Math.max(Math.abs(sp.x), Math.abs(sp.y));
    const want = front ? clamp(1.6 - edge, 0, 1) * clamp(sd.y * 6, 0, 1) * (1 - st.night) * (1 - (sky.rain || 0)) : 0;
    if (sp.z > 1) R.uOn.value = 0; // sol atrás da câmera: sem clarão
    R.uOn.value = lerp(R.uOn.value, want, Math.min(1, dt * 4)); R.uSun.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5);
    R.uCol.value.setRGB(1, 0.78 + sd.y * 0.3, 0.55 + sd.y * 0.45);
  }
  // final: nave caindo
  if (ending.boom > 0) { ending.boom += dt; G.fxShake = 0.3; }
  // morte
  if (cut) cutFrame(dt); if (window.__camOverride) window.__camOverride(camera, P);
  if (P.dead && !deathShown && P.deadT > 1.6) { deathShown = true; G.state = 'dead'; hud.show(false); $('touch').classList.add('hidden'); ui.showDeath(P.killer); const near = online && [...coop.mates.values()].some((m) => m.s && !m.dead && m.level === null); $('btnRetry').textContent = online ? (near ? 'Voltar perto do amigo' : 'Voltar no acampamento') : 'Voltar ao último save'; if (online) $('deathText').textContent = 'Espere: um amigo pode chegar perto de você e te levantar. Ou volte agora.'; }
  post.render(dt);
}
// níveis de leveza: res = resolução, ao = sombra de contato, det = distância dos detalhes, sh = sombras a cada N quadros, gr = grama
const LITE = [{ res: 1, ao: true, det: 1, sh: 2, gr: 1 }, { res: 0.9, ao: true, det: 0.9, sh: 2, gr: 0.85 }, { res: 0.8, ao: true, det: 0.75, sh: 3, gr: 0.65 }, { res: 0.72, ao: false, det: 0.65, sh: 3, gr: 0.5 }, { res: 0.62, ao: false, det: 0.55, sh: 4, gr: 0.35 }, { res: 0.54, ao: false, det: 0.5, sh: 5, gr: 0.25 }];
let lite = LITE[0], liteLv = 0, liteT = 0, liteUp = 0; const detP = new THREE.Vector3(1e6, 0, 1e6);
function setLite(lv) { lite = LITE[lv]; if (post.gtao) post.gtao.enabled = lite.ao; world.detail.kNear = lite.det; carpet && carpet.setDensity(lite.gr); aliens && (aliens.lodK = lite.det); }
function dynRes(raw) {
  if (!renderer || !G.settings.dyn || G.state !== 'play') return;
  frameAvg = lerp(frameAvg, raw * 1000, 0.05);
  const base = Math.min(devicePixelRatio, prMax());
  let ns = dynScale;
  liteT -= raw; if (liteT > 0) return; // espera um pouco depois de cada mudança para medir de novo
  // aparelho apertado: deixa mais leve aos poucos (cada nível tira um pouco). Sobrando força: volta devagar
  let lv = liteLv; if (frameAvg > 25) lv = Math.min(LITE.length - 1, liteLv + (frameAvg > 42 ? 2 : 1)); else if (frameAvg < (liteUp > 2 ? 12 : 15)) lv = Math.max(0, liteLv - 1);
  if (lv === liteLv) { liteT = 0.5; return; }
  if (lv < liteLv) liteUp++; else if (lv > liteLv && liteUp) liteT = 6; // voltou e pesou de novo: demora mais para tentar outra vez
  liteT = Math.max(liteT, lv > liteLv ? 1.4 : 8); liteLv = lv; setLite(lv); ns = lite.res;
  if (Math.abs(ns - dynScale) > 0.001) { dynScale = ns; renderer.setPixelRatio(base * dynScale); onResize(); } frameAvg = 19;
}

// ---------- recarga a quente ----------
function state() { try { return started && P && !P.dead && G.state === 'play' && P.level !== 'ship' ? { save: snapshot() } : {}; } catch (e) { return {}; } }
window.claude?.hot?.snapshot?.(state);
function start(data) { window.__hot = data && data.save ? data : null; boot().catch((e) => { window.__err.push(String(e && e.stack || e)); $('loadText').textContent = 'Erro ao carregar: ' + (e && e.message); }); }
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
