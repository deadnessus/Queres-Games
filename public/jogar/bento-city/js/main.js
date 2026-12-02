import * as THREE from 'three';
import { World, EDGE, WATER_Z, BEACH_Z, MX, MZ, isSpace, AX, zoneOf, CITIES, QX, UX, cityAt } from './world.js';
import { ITEMS, SLOT_NAMES, registerUniforms, uniformId, CATALOGO_SHOPPING, montarCatalogo } from './outfits.js';
import { LEVELS, STAT_JOB, PERKS, levelOf, progressInfo } from './levels.js';
import { ModeManager, MODES } from './modes.js';
import { Character, HATS, SKINS, makeHat } from './character.js';
import { Player } from './player.js';
import { Props, PTYPES, makePropMesh } from './props.js';
import { Vehicle, VTYPES, CAR_COLORS, collideVehicles, TrafficAI } from './vehicles.js';
import { Pedestrians, lookLunar } from './npc.js';
import { JobManager, JOBS } from './jobs.js';
import { Input } from './input.js';
import { Sfx } from './audio.js';
import { Net } from './net.js';
import { Lugares } from './lugares.js';
import { Policia } from './policia.js';
import { clamp, angLerp, mulberry32, dist2, wrapAngle, canvasTexture } from './util.js';

// Aviso anônimo para a medição do queres.games (nunca dá erro; sem o site, não faz nada). Ver CLAUDE.md.
const evento = (nome, dados) => { try { if (window.QG && window.QG.evento) window.QG.evento(nome, dados); } catch (e) { /* medição nunca atrapalha o jogo */ } };

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mobile = matchMedia('(pointer: coarse)').matches;
const FOTOS = new URLSearchParams(location.search).get('fotos');
registerUniforms(JOBS);
montarCatalogo(HATS); // as 180 peças dos 15 shoppings

// ---------------- Save data ----------------
const SAVE_KEY = 'bentocity_save_v1';
const defaultSave = () => ({
  name: '', money: 150, look: { shirt: 0x1e88e5, pants: 0x37474f, skin: 0xffdbac, hat: 'none', hatColor: 0xe53935 },
  hats: ['none'], vehicles: [], stats: {}, jobXP: null, gifts: [], items: [], stars: 0, fav: null, favSpace: null, spaceUnlocked: false,
  missions: [], underUnlocked: false, tickets: 0,
});
let save = defaultSave();
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) save = { ...save, ...s, look: { ...save.look, ...s.look } }; } catch (e) { /* no storage */ }
// Career XP: earlier work (from stats) counts the first time
if (save.created === undefined) save.created = !!save.name;
if (!save.jobXP) { save.jobXP = {}; for (const [k, j] of Object.entries(STAT_JOB)) if (save.stats[k]) save.jobXP[j] = save.stats[k]; }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } }

// ---------------- Three setup ----------------
const canvas = $('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 1400);
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

const world = new World(scene, 1337, renderer);
const input = new Input(canvas);
const sfx = new Sfx();
const net = new Net();
const props = new Props(scene, world);
const peds = new Pedestrians(scene, world, mobile ? 26 : 45);
peds.povoar(CITIES.queres, mobile ? 16 : 30);
peds.povoar(CITIES.under, mobile ? 14 : 26, lookLunar);
const vehicles = [];
const netVehicles = new Map();
const remotes = new Map();

const playerChar = new Character(save.look);
scene.add(playerChar.root);
const player = new Player(playerChar);
const home = world.locations.home.zone;
player.pos.set(home.x, 0.2, home.z + 3.5);
player.ry = 0;

const G = {
  scene, world, props, peds, player, vehicles, sfx, input, camPitch: 0.3,
  jobVehicle: null,
  toast, pay,
  stats: (k) => {
    save.stats[k] = (save.stats[k] || 0) + 1;
    const job = STAT_JOB[k];
    if (job) {
      const before = levelOf(save.jobXP[job] || 0);
      save.jobXP[job] = (save.jobXP[job] || 0) + 1;
      const after = levelOf(save.jobXP[job]);
      if (after > before) promote(job, after);
    }
    persist();
  },
  jobLevel: (k) => levelOf(save.jobXP[k] || 0),
  celebrate: () => { confetti(); sfx.fanfare(); },
  onJobEnd: () => refreshJobGear(),
  spawnJobVehicle,
  spawnVehicle: (...a) => spawnVehicle(...a), removeVehicle: (v) => removeVehicle(v),
  payStars: (n, reason) => { servicoConcluido(); save.stars += n; persist(); toast(`+${n} ⭐  ${reason || ''}`, 'money'); sfx.coin(); },
  onJobStart: () => { refreshJobGear(); setTimeout(() => callFavorite(true), 300); },
  labelSprite: (t, c) => labelSprite(t, c),
  // missão terminada: prêmio uma vez só
  finishMission: (key) => {
    const def = JOBS[key], primeira = !save.missions.includes(key);
    if (primeira) save.missions.push(key);
    jobs.quit(true);
    confetti(); sfx.fanfare();
    if (!primeira) { toast(`${def.icon} ${def.name}: você conseguiu de novo! (o prêmio é só da primeira vez)`); persist(); return; }
    if (key === 'corrida') { if (!save.vehicles.includes('sport')) save.vehicles.push('sport'); save.fav = 'sport'; save.money += 600; toast('🏁 Você venceu a corrida! Ganhou o Esportivo e $600!', 'money'); }
    if (key === 'gol') { if (!save.items.includes('medal')) save.items.push('medal'); save.money += 400; toast('⚽ Gol de placa! Ganhou $400 e a Medalha de Ouro!', 'money'); }
    if (key === 'tesouro') { save.money += 1000; save.stars += 20; toast('🗝️ Tesouro encontrado! +$1000 e +20 ⭐', 'money'); }
    if (key === 'secreta') { save.underUnlocked = true; save.stars += 50; mostrarElevadores(); toast('🕵️ Missão secreta concluída! +50 ⭐ Bem-vindo(a) a Lunópolis!', 'money'); setTimeout(() => startElevator('under'), 600); }
    persist();
    if (def) setTimeout(() => toast(`${def.icon} ${def.name}: missão cumprida!`), 1500);
  },
  finishSpaceMission: () => {
    save.spaceUnlocked = true; persist(); jobs.quit(true);
    toast('Foguete abastecido! 🚀 Vá até o ponto da Missão Espacial para decolar.'); sfx.success();
  },
};
const jobs = new JobManager(G);
G.jobs = jobs;

// ---------------- Vehicles ----------------
let netCounter = 0;
const newNetId = () => (net.connected ? net.id : 'L') + '-' + (++netCounter);

function spawnVehicle(type, x, z, ry, opts = {}) {
  const v = new Vehicle(type, scene, { x, z, ry, y: world.groundAt(x, z, 2), ...opts });
  v.onCrash = (p) => {
    if (dist2(v.pos.x, v.pos.z, player.pos.x, player.pos.z) < 40) sfx.crash(p);
    if (v.def.air && v.driver === 'local' && p >= 30) { shake = 1; const vx = v.vel.x, vz = v.vel.z; exitVehicle(); player.knock(vx * 0.3, 8, vz * 0.3, 12); toast('💥 Você caiu! Cuidado na pilotagem.'); }
  };
  v.onHorn = () => { if (dist2(v.pos.x, v.pos.z, player.pos.x, player.pos.z) < 50) sfx.horn(); };
  v.onLand = (p) => { if (v.driver === 'local') { sfx.crash(p * 0.5); shake = Math.min(1, p * 0.04); } };
  vehicles.push(v);
  if (v.netId) netVehicles.set(v.netId, v);
  return v;
}
function removeVehicle(v) {
  if (player.vehicle === v) exitVehicle();
  v.dispose();
  const i = vehicles.indexOf(v); if (i >= 0) vehicles.splice(i, 1);
  if (v.netId) { netVehicles.delete(v.netId); if (net.connected && v.owner === net.id) net.send({ t: 'vdel', n: v.netId }); }
}
function freeSpot(x, z, ry) {
  for (let k = 0; k < 8; k++) {
    const ox = x + Math.sin(ry) * k * 7, oz = z + Math.cos(ry) * k * 7;
    if (!vehicles.some((o) => dist2(o.pos.x, o.pos.z, ox, oz) < 5.5)) return { x: ox, z: oz };
  }
  return { x, z };
}
function spawnJobVehicle(type, spawn) {
  if (G.jobVehicle && vehicles.includes(G.jobVehicle)) removeVehicle(G.jobVehicle);
  const s = freeSpot(spawn.x, spawn.z, spawn.ry);
  const v = spawnVehicle(type, s.x, s.z, spawn.ry, { netId: newNetId(), owner: net.id || 'me', tag: 'job' });
  G.jobVehicle = v;
  return v;
}

// Parked cars (deterministic so every online player sees the same ones)
{
  const r = mulberry32(777), types = ['sedan', 'hatch', 'pickup', 'sedan', 'sport', 'hatch', 'police', 'scooter'], lunar = ['rover', 'rover', 'ufo'];
  world.parking.forEach((p, i) => {
    const lista = p.city === 'under' ? lunar : types;
    const t = lista[Math.floor(r() * lista.length)];
    spawnVehicle(t, p.x, p.z, p.ry, { netId: 'p' + i, color: CAR_COLORS[Math.floor(r() * CAR_COLORS.length)] });
  });
  const st = world.locations.stunt;
  spawnVehicle('monster', st.x - 18, st.z + 2, Math.PI / 2, { netId: 'pm1', color: 0x7cb342 });
  spawnVehicle('sport', st.x + 18, st.z + 2, -Math.PI / 2, { netId: 'pm2', color: 0xff1744 });
  spawnVehicle('jetski', 105, WATER_Z + 10, Math.PI, { netId: 'pj1' });
  spawnVehicle('jetski', 135, WATER_Z + 10, Math.PI, { netId: 'pj2', color: 0x00e5ff });
  const h = world.locations.home;
  spawnVehicle('hatch', h.x - 12, h.z + 18, Math.PI / 2, { netId: 'ph1', color: 0xff8a65 });
}
// Aircraft parked at the airport (free to fly, like parked cars)
{
  const kinds = ['cessna', 'biplane', 'jet', 'cessna', 'biplane'];
  world.planeSpots.forEach((sp, i) => spawnVehicle(kinds[i], sp.x, sp.z, sp.ry, { netId: 'pa' + i, color: [0xffffff, 0xe53935, 0x90a4ae, 0x43a047, 0x1e88e5][i] }));
  const hb = world.locations.heliBase;
  spawnVehicle('heli', hb.x - 18, hb.z + 12, -Math.PI / 2, { netId: 'pah' });
  spawnVehicle('seaplane', 140, WATER_Z + 25, Math.PI / 2, { netId: 'pas' });
  const hp = world.locations.helipad;
  const hv = spawnVehicle('heli', hp.x, hp.z, Math.PI, { netId: 'pah2', color: 0xffffff }); hv.y = hp.y;
}
// Ambient planes circling the sky
const skyPlanes = [['cessna', 260, 130, 0.09], ['jet', 520, 210, 0.07], ['biplane', 180, 95, -0.12], ['cargo', 420, 170, -0.05]].map(([t, r, h, w], i) => {
  const v = new Vehicle(t, scene, { color: [0xffffff, 0xb0bec5, 0xffb300, 0xeceff1][i] });
  return { v, r, h, w, a: i * 1.7 };
});
function updateSkyPlanes(dt) {
  for (const s of skyPlanes) {
    s.a += s.w * dt;
    const v = s.v;
    v.pos.set(Math.cos(s.a) * s.r, 0, Math.sin(s.a) * s.r); v.y = s.h + Math.sin(s.a * 3) * 6;
    v.ry = Math.atan2(-Math.sin(s.a) * Math.sign(s.w), Math.cos(s.a) * Math.sign(s.w));
    v.roll = 0.35 * Math.sign(s.w); v.pitch = 0; v.prop = (v.prop || 0) + dt * 50; v.throttle = 0.8;
    v.syncMesh();
  }
}
// Traffic
{
  const types = ['sedan', 'hatch', 'taxi', 'pickup', 'sedan', 'bus', 'hatch', 'van', 'police', 'sport'];
  const lunar = ['rover', 'ufo', 'rover', 'bus'];
  for (const [city, n, lista] of [[CITIES.bento, mobile ? 14 : 24, types], [CITIES.queres, mobile ? 10 : 18, types], [CITIES.under, mobile ? 8 : 14, lunar]]) {
    for (let i = 0; i < n; i++) {
      const v = spawnVehicle(lista[i % lista.length], 0, 0, 0);
      TrafficAI.spawn(v, Math.random, city);
    }
  }
}
// Owned vehicles get spawned on demand from the garage menu

// Fun physics props around the city
{
  const r = mulberry32(4242);
  const pl = world.locations.spawn;
  for (let i = 0; i < 6; i++) props.spawn('ball', pl.x - 15 + i * 6, 2, pl.z + 6);
  for (let i = 0; i < 60; i++) {
    const p = world.randomSidewalk(r);
    const t = ['box', 'cone', 'barrel', 'crate', 'melon', 'cone', 'box'][Math.floor(r() * 7)];
    props.spawn(t, p.x, 1.5, p.z);
  }
  for (let i = 0; i < 10; i++) props.spawn('ball', -200 + i * 40, 1, BEACH_Z + 30);
  for (let i = 0; i < 30; i++) {
    const p = world.randomSidewalk(r, CITIES.queres);
    props.spawn(['box', 'cone', 'melon', 'crate', 'ball'][Math.floor(r() * 5)], p.x, 1.5, p.z);
  }
  const st = world.locations.stunt;
  for (let k = 0; k < 10; k++) props.spawn('cone', st.x - 10 + k * 2.2, 1, st.z + 6);
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3 - a; b++) props.spawn('crate', st.x + 6 + b * 1.05 + a * 0.5, 0.7 + a * 1.02, st.z + 20);
}

// Moon residents
for (let i = 0; i < 8; i++) {
  const h = world.moonHouses[i];
  const n = peds.spawnStatic(h.x + 2, h.z + 1, { shirt: 0xf5f5f5, pants: 0xeeeeee, skin: [0xffdbac, 0x76ff03, 0xc68642][i % 3], hat: 'spacehelmet', suit: i % 3 === 1 ? 'alien' : 'astronaut' });
  n.wave = i % 2 === 0;
}

// ---------------- Gifts (collectibles) ----------------
const giftMeshes = [];
{
  const box = new THREE.BoxGeometry(0.8, 0.8, 0.8), rib = new THREE.BoxGeometry(0.84, 0.84, 0.18);
  const ribX = new THREE.BoxGeometry(0.18, 0.84, 0.84);
  world.gifts.forEach((p, i) => {
    if (save.gifts.includes(i)) return;
    const g = new THREE.Group();
    const col = new THREE.Color().setHSL(i * 0.137 % 1, 0.8, 0.55);
    g.add(new THREE.Mesh(box, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.3 })));
    const rm = new THREE.MeshStandardMaterial({ color: 0xfff176 });
    g.add(new THREE.Mesh(rib, rm), new THREE.Mesh(ribX, rm));
    g.position.set(p.x, world.groundAt(p.x, p.z, 50) + 1, p.z);
    g.userData.i = i;
    scene.add(g); giftMeshes.push(g);
  });
}

// ---------------- Stations (job places, shop, dealer, home) ----------------
const stations = [];
function labelSprite(text, bg = '#ff7043') {
  // nomes compridos ganham uma imagem mais larga; se ainda não couber, a letra diminui (nada fica cortado)
  const medir = document.createElement('canvas').getContext('2d');
  medir.font = 'bold 54px Arial';
  const larga = medir.measureText(text).width + 60 > 512, cw = larga ? 1024 : 512;
  const tex = canvasTexture(cw, 128, (g) => {
    let size = 54; g.font = `bold ${size}px Arial`;
    while (g.measureText(text).width + 60 > cw - 12 && size > 22) { size -= 2; g.font = `bold ${size}px Arial`; }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = Math.min(cw - 12, g.measureText(text).width + 60);
    g.fillStyle = bg; g.beginPath(); g.roundRect(cw / 2 - w / 2, 14, w, 100, 40); g.fill();
    g.fillStyle = '#fff'; g.fillText(text, cw / 2, 66);
  }, THREE);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  s.scale.set(5.6 * cw / 512, 1.4, 1);
  return s;
}
for (const [key, j] of Object.entries(JOBS)) if (!j.hidden) stations.push({ kind: 'job', job: key, loc: world.locations[j.place], label: `${j.icon} ${j.name}`, color: j.space ? '#3949ab' : '#ff7043' });
stations.push({ kind: 'shop', loc: world.locations.shop, label: '👕 Loja de Roupas', color: '#8e24aa' });
if (world.locations.lojaroupas) stations.push({ kind: 'shop', loc: world.locations.lojaroupas, label: '👕 Loja de Roupas', color: '#8e24aa' });
stations.push({ kind: 'spaceshop', loc: world.locations.spaceshop, label: '🪐 Loja Espacial', color: '#6a1b9a' });
stations.push({ kind: 'rocket', loc: world.locations.rocket, label: '🚀 Missão Espacial', color: '#0d47a1' });
// Rocket next to the plaza: only in the modes, whose play area is the city centre
const modeRocket = { x: world.fountain.x + 16, z: world.fountain.z - 18 };
stations.push({ kind: 'rocket', modeOnly: true, loc: { zone: modeRocket }, label: '🚀 Ir para a Lua', color: '#0d47a1' });
stations.push({ kind: 'return', loc: world.locations.moonReturn, label: '🌍 Voltar para a Terra', color: '#0d47a1' });
stations.push({ kind: 'missions', loc: world.locations.cityhall, label: '🏛️ Missões de Queres City', color: '#e65100' });
stations.push({ kind: 'secret', loc: world.locations.secretSignal, label: '❓ Sinal Misterioso', color: '#7b1fa2' });
stations.push({ kind: 'elevator', to: 'under', elevator: true, loc: world.locations.elevatorMoon, label: '⬇️ Elevador para Lunópolis', color: '#00897b' });
stations.push({ kind: 'elevator', to: 'moon', loc: world.locations.elevatorUnder, label: '⬆️ Elevador para a Lua', color: '#00897b' });
stations.push({ kind: 'dealer', loc: world.locations.dealer, label: '🚗 Concessionária', color: '#263238' });
stations.push({ kind: 'hangar', loc: world.locations.hangar, label: '✈️ Hangar (comprar aviões)', color: '#00695c' });
stations.push({ kind: 'home', loc: world.locations.home, label: '🏠 Minha Casa', color: '#6d4c41' });
// Lugares para entrar e pagar (Fliperama, Shopping, Clube, Clube Aquático, Cinema): lógica em lugares.js
const lugares = new Lugares({
  scene, world, player, save, persist: () => persist(), toast: (...a) => toast(...a), sfx, input,
  openPanel: (...a) => openPanel(...a), closePanel: () => closePanel(),
  openLoja: (id, lugar) => openLojaShopping(id, lugar), openPremios: () => openPremios(), openArmario: () => openArmario(),
});
stations.push(...lugares.stations());
// Polícia: crimes deixam a pessoa procurada; as viaturas só param quando ela chega em casa (lógica em policia.js)
const policia = new Policia({
  player, world, vehicles, save, sfx, persist: () => persist(), toast: (...a) => toast(...a),
  spawnVehicle: (...a) => spawnVehicle(...a), removeVehicle: (v) => removeVehicle(v), exitVehicle: () => exitVehicle(),
  ativo: () => !modes.active && jobs.current?.key !== 'police', // nos modos de brincadeira e no emprego de policial, não tem
  marcarCasa: (on) => { const c = world.locations.home.zone; waypoint = on ? { x: c.x, z: c.z } : null; },
});
for (const s of stations) {
  const z = s.loc.zone, R = s.r || 2.4;
  const ring = new THREE.Mesh(new THREE.RingGeometry(R, R + 0.6, 40), new THREE.MeshBasicMaterial({ color: s.color, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(z.x, 0.2, z.z); scene.add(ring);
  const disk = new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({ color: s.color, transparent: true, opacity: 0.25 }));
  disk.rotation.x = -Math.PI / 2; disk.position.set(z.x, 0.19, z.z); scene.add(disk);
  const lab = labelSprite(s.label, s.color); lab.position.set(z.x, s.alto || (s.small ? 3.6 : 5), z.z); if (s.small) lab.scale.multiplyScalar(0.6); scene.add(lab);
  s.sprite = lab; s.meshes = [ring, disk, lab];
  if (s.modeOnly) { s.hidden = true; for (const m of s.meshes) m.visible = false; }
}
// o elevador da Cratera Gigante só aparece depois da missão secreta
function mostrarElevadores() {
  for (const s of stations) if (s.elevator) { s.hidden = !save.underUnlocked; for (const m of s.meshes) m.visible = !s.hidden; }
}
mostrarElevadores();

// ---------------- Water hose particles ----------------
const MAXP = 300;
const waterGeo = new THREE.BufferGeometry();
const wpos = new Float32Array(MAXP * 3);
waterGeo.setAttribute('position', new THREE.BufferAttribute(wpos, 3));
const water = new THREE.Points(waterGeo, new THREE.PointsMaterial({ color: 0x80d8ff, size: 0.35, transparent: true, opacity: 0.85 }));
water.frustumCulled = false; scene.add(water);
const wp = Array.from({ length: MAXP }, () => ({ x: 0, y: -100, z: 0, vx: 0, vy: 0, vz: 0, life: 0 }));
let wpi = 0;

// ---------------- Headlight for driven vehicle ----------------
const headlight = new THREE.SpotLight(0xfff2cc, 0, 60, 0.6, 0.5, 1.2);
scene.add(headlight, headlight.target);

// ---------------- Camera ----------------
let camYaw = 0, camPitch = 0.3, camDist = 7, shake = 0, lastMouse = 0;
const camTarget = new THREE.Vector3();
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3();

function updateCamera(dt) {
  const md = input.mouse;
  const sens = 0.0026;
  if (md.dx || md.dy) lastMouse = performance.now();
  camYaw -= md.dx * sens; camPitch = clamp(camPitch + md.dy * sens, -0.5, 1.25);
  camDist = clamp(camDist + md.wheel * 1.2, 3, 22);
  G.camPitch = camPitch;
  if (shopView && !player.vehicle) {
    const f = player.forward(), fx = f.x, fz = f.z;
    camera.position.lerp(_v1.set(player.pos.x + fx * 3.6, player.pos.y + 1.5, player.pos.z + fz * 3.6), Math.min(1, dt * 6));
    camera.lookAt(player.pos.x + fz * 1.1, player.pos.y + 1.0, player.pos.z - fx * 1.1);
    return;
  }
  const v = player.vehicle;
  let tx, ty, tz, dist = camDist;
  if (v) {
    tx = v.pos.x; ty = v.y + v.def.h * 0.8 + 1; tz = v.pos.z;
    dist = camDist + v.def.len * 0.6;
    if (performance.now() - lastMouse > 1200 && Math.abs(v.speed()) > 2) {
      const want = v.speed() < -1 ? v.ry + Math.PI : v.ry;
      camYaw = angLerp(camYaw, want, Math.min(1, dt * 2.2));
      camPitch += (0.22 - camPitch) * Math.min(1, dt * 1.5);
    }
  } else {
    tx = player.pos.x; ty = player.pos.y + 1.7; tz = player.pos.z;
    if (player.ragdoll) ty -= 0.6;
  }
  camTarget.x += (tx - camTarget.x) * Math.min(1, dt * 14);
  camTarget.y += (ty - camTarget.y) * Math.min(1, dt * 10);
  camTarget.z += (tz - camTarget.z) * Math.min(1, dt * 14);
  if (camTarget.distanceTo(_v1.set(tx, ty, tz)) > 30) camTarget.set(tx, ty, tz);
  const cp = Math.cos(camPitch), sp = Math.sin(camPitch);
  const dx = Math.sin(camYaw) * cp, dy = -sp, dz = Math.cos(camYaw) * cp;
  _v2.set(camTarget.x - dx * dist, camTarget.y - dy * dist, camTarget.z - dz * dist);
  const free = world.segmentFree(camTarget, _v2);
  camera.position.lerpVectors(camTarget, _v2, Math.max(free, 0.12));
  const minY = world.isWater(camera.position.x, camera.position.z) ? -0.1 : world.groundAt(camera.position.x, camera.position.z, camera.position.y) + 0.3;
  if (camera.position.y < minY) camera.position.y = minY;
  if (shake > 0) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake; shake = Math.max(0, shake - dt * 2); }
  camera.lookAt(camTarget);
  const spd = v ? Math.abs(v.speed()) : 0;
  const fov = 62 + Math.min(16, spd * 0.3);
  if (Math.abs(camera.fov - fov) > 0.1) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix(); }
}

// ---------------- Enter / exit vehicles ----------------
function nearestVehicle(maxExtra = 1.6) {
  let best = null, bd = 1e9;
  for (const v of vehicles) {
    const lp = v.toLocal(player.pos.x, player.pos.z);
    const ex = Math.max(0, Math.abs(lp.x) - v.def.wid / 2), ez = Math.max(0, Math.abs(lp.z) - v.def.len / 2);
    const d = Math.hypot(ex, ez);
    if (d < maxExtra && d < bd && Math.abs(player.pos.y - v.y) < 3) { bd = d; best = v; }
  }
  return best;
}
function enterVehicle(v) {
  if (v.remote) { toast('Esse veículo está ocupado!'); return; }
  if (v.ai) { // hijack: the driver hops out and falls over
    const p = v.toWorld(v.def.wid / 2 + 1, 0, 0);
    const n = peds.spawnStatic(p.x, p.z); n.static = false; n.wave = false;
    n.cx = Math.round(p.x / 74 + 4.5) * 74 - 333; n.cz = Math.round(p.z / 74 + 4.5) * 74 - 333; n.s = 0; n.dir = 1; n.walkSpeed = 1.5; n.idle = 0;
    n.actor.knock(Math.sin(v.ry + Math.PI / 2) * 4, 4, Math.cos(v.ry + Math.PI / 2) * 4);
    v.ai = null;
    if (policia.ativo()) policia.crime('roubar'); else toast('Você pegou o carro emprestado... 😅');
  }
  if (!v.netId) v.netId = newNetId(), v.owner = net.id || 'me', netVehicles.set(v.netId, v);
  player.vehicle = v; v.driver = 'local'; player.vel.set(0, 0, 0);
  sfx.door();
}
function exitVehicle() {
  const v = player.vehicle; if (!v) return;
  player.vehicle = null; v.driver = null;
  for (const side of [1, -1]) {
    const p = v.toWorld(side * (v.def.wid / 2 + 0.9), 0, 0);
    if (!world.pointBlocked(p.x, v.y + 1, p.z) || side === -1) { player.pos.set(p.x, v.y + 0.3, p.z); break; }
  }
  if (world.isWater(player.pos.x, player.pos.z)) player.pos.y = -0.9;
  player.ry = v.ry; player.vel.set(v.vel.x * 0.5, 2, v.vel.z * 0.5);
  player.char.spin.rotation.set(0, 0, 0);
  sfx.door(); sfx.setEngine(false, 0, 1);
  headlight.intensity = 0;
  if (Math.hypot(v.vel.x, v.vel.z) > 10) player.knock(v.vel.x * 0.6, 4, v.vel.z * 0.6);
}

// ---------------- Money / toasts ----------------
function toast(msg, cls = '') {
  const d = document.createElement('div'); d.className = 'toast ' + cls; d.textContent = msg;
  $('#toasts').appendChild(d);
  setTimeout(() => d.remove(), 3800);
  while ($('#toasts').children.length > (mobile ? 2 : 4)) $('#toasts').firstChild.remove();
}
// Serviço concluído = pagamento de um emprego em andamento (pay e payStars passam por aqui).
function servicoConcluido() {
  const emprego = jobs.current && jobs.current.key;
  if (emprego) evento('servico_concluido', { emprego });
}
// raw = dinheiro que não vem de um serviço (ex.: presentes): sem bônus de nível e sem evento
function pay(amount, reason, raw) {
  const job = jobs.current;
  if (!raw) {
    servicoConcluido();
    if (job && !job.def.hidden) {
      const lvl = levelOf(save.jobXP[job.key] || 0);
      if (lvl > 0) { amount = Math.round(amount * LEVELS[lvl].mult); reason = `${reason || ''} (bônus ${LEVELS[lvl].name})`; }
    }
  }
  save.money += amount; persist();
  toast(`+$${amount}  ${reason || ''}`, 'money');
  sfx.coin();
}

// ---------------- Panels / menus ----------------
let panelOpen = false;
function openPanel(html, onMount, side = false) {
  const keep = $('#panel').classList.contains('hidden') ? 0 : $('.panel-card').scrollTop;
  $('#panel-body').innerHTML = html; $('#panel').classList.remove('hidden');
  $('#panel').classList.toggle('side', side); shopView = side;
  $('.panel-card').scrollTop = keep;
  panelOpen = true; input.enabled = false; document.exitPointerLock?.();
  onMount?.($('#panel-body'));
}
function closePanel() { shopView = false; $('#panel').classList.add('hidden'); $('#bigmap').classList.add('hidden'); panelOpen = false; input.enabled = true; input.keys.clear(); }
$('#panel-close').onclick = closePanel;
$('#map-close').onclick = closePanel;
$('#panel').addEventListener('pointerdown', (e) => { if (e.target.id === 'panel') closePanel(); });

const hex = (c) => '#' + c.toString(16).padStart(6, '0');
function swatchRow(field, colors) {
  return `<div class="swatches">${colors.map((c) => `<div class="sw ${save.look[field] === c ? 'on' : ''}" data-f="${field}" data-c="${c}" style="background:${hex(c)}"></div>`).join('')}</div>`;
}
const CLOTH = [0xe53935, 0xd81b60, 0x8e24aa, 0x3949ab, 0x1e88e5, 0x00acc1, 0x43a047, 0x7cb342, 0xfdd835, 0xfb8c00, 0x6d4c41, 0x212121, 0x9e9e9e, 0xffffff];
let shopView = false;
function itemCard(id, def, slot) {
  const cur = def.cur || '$', owned = slot === 'hat' ? save.hats.includes(id) : (save.items.includes(id) || id === 'none');
  const on = (save.look[slot] || 'none') === id;
  const wallet = cur === '⭐' ? save.stars : cur === 'ticket' ? (save.tickets || 0) : save.money;
  const price = cur === '⭐' ? `${def.price} ⭐` : cur === 'ticket' ? `${def.price} 🎟️` : `$${def.price}`;
  const btn = on ? (id === 'none' ? 'Usando' : 'Tirar') : owned ? 'Usar' : 'Comprar';
  return `<div class="item ${on ? 'on' : ''}"><div class="t">${def.name}</div><div class="p">${owned ? 'Comprado' : price}</div>
    <button class="btn ${owned ? 'blue' : 'green'}" data-buy="${id}" data-slot="${slot}" ${!owned && wallet < def.price ? 'disabled' : ''}>${btn}</button></div>`;
}
function openShop(cur = '$', tab) {
  const space = cur === '⭐';
  tab = tab || (space ? 'suit' : 'colors');
  const tabs = space ? ['suit', 'hat', 'face', 'back', 'vehicles', 'uniforms'] : ['colors', 'uniforms', 'suit', 'hat', 'face', 'neck', 'back'];
  const tabName = (t) => t === 'colors' ? 'Cores' : t === 'vehicles' ? 'Veículos' : t === 'uniforms' ? '🏅 Uniformes' : SLOT_NAMES[t];
  let body = '';
  if (tab === 'colors') {
    body = `<b>Camisa</b>${swatchRow('shirt', CLOTH)}<b>Calça</b>${swatchRow('pants', CLOTH)}<b>Pele</b>${swatchRow('skin', SKINS)}<b>Cor dos acessórios</b>${swatchRow('hatColor', CLOTH)}
      <p class="small muted">Fantasias trocam as cores da camisa e da calça enquanto estiverem vestidas.</p>`;
  } else if (tab === 'uniforms') {
    const cards = Object.entries(ITEMS).filter(([, it]) => it.cur === 'job' && !!JOBS[it.job].space === space).map(([id, it]) => {
      const owned = save.items.includes(id), on = save.look.suit === id;
      return `<div class="item ${on ? 'on' : ''}"><div class="t">${it.name}</div>
        <div class="p">${owned ? 'Desbloqueado' : `🔒 vire ${LEVELS[it.lvl].name}`}</div>
        <button class="btn ${owned ? 'blue' : ''}" data-uni="${id}" ${owned ? '' : 'disabled'}>${on ? 'Tirar' : owned ? 'Vestir' : 'Bloqueado'}</button></div>`;
    }).join('');
    body = `<p class="small muted">Uniformes exclusivos: ganhe sendo promovido nos empregos (Profissional, Chefe e Lenda).</p><div class="grid">${cards}</div>`;
  } else if (tab === 'vehicles') {
    body = `<div class="grid">${Object.entries(VTYPES).filter(([, d]) => d.stars).map(([k, d]) => {
      const owned = save.vehicles.includes(k);
      return `<div class="item ${owned ? 'on' : ''}"><div class="t">${d.name}</div><div class="p">${owned ? 'Na garagem' : d.stars + ' ⭐'}</div>
        <button class="btn ${owned ? 'blue' : 'green'}" data-veh="${k}" ${!owned && save.stars < d.stars ? 'disabled' : ''}>${owned ? (save.favSpace === k ? 'Favorito ✓' : 'Tornar favorito') : 'Comprar'}</button></div>`;
    }).join('')}</div><p class="small muted">O veículo favorito aparece quando você começa um emprego na Lua ou aperta 🚗 (tecla V).</p>`;
  } else {
    const list = [];
    // roupas do Shopping e prêmios do Fliperama aparecem aqui depois de comprados, para vestir
    const deFora = (c, tem) => !space && (c === 'shopping' || c === 'ticket') && tem;
    if (tab === 'hat') { if (!space) list.push(['none', HATS.none]); for (const [k, h] of Object.entries(HATS)) if (k !== 'none' && ((h.cur || '$') === cur || deFora(h.cur, save.hats.includes(k)))) list.push([k, h]); }
    else for (const [k, it] of Object.entries(ITEMS)) if (it.slot === tab && (it.cur === cur || deFora(it.cur, save.items.includes(k)))) list.push([k, it]);
    body = `<div class="grid">${list.map(([k, d]) => itemCard(k, d, tab)).join('')}</div>`;
  }
  openPanel(`<h2>${space ? '🪐 Loja Espacial' : '👕 Loja de Roupas'}</h2>
    <p class="small muted">${space ? `Estrelas: <b>${save.stars} ⭐</b> · ganhe nos empregos da Lua` : `Dinheiro: <b>$${save.money}</b> · cores são grátis`}</p>
    <div class="tabs">${tabs.map((t) => `<button class="tab ${t === tab ? 'on' : ''}" data-tab="${t}">${tabName(t)}</button>`).join('')}</div>${body}`, (el) => {
    el.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => openShop(cur, b.dataset.tab));
    el.querySelectorAll('.sw').forEach((sw) => sw.onclick = () => { save.look[sw.dataset.f] = +sw.dataset.c; applyLook(); openShop(cur, tab); });
    el.querySelectorAll('[data-buy]').forEach((b) => b.onclick = () => { comprarOuVestir(b.dataset.buy, b.dataset.slot); openShop(cur, tab); });
    el.querySelectorAll('[data-uni]').forEach((b) => b.onclick = () => {
      const id = b.dataset.uni; if (!save.items.includes(id)) return;
      save.look.suit = save.look.suit === id ? null : id; applyLook(); openShop(cur, tab);
    });
    el.querySelectorAll('[data-veh]').forEach((b) => b.onclick = () => {
      const k = b.dataset.veh;
      if (!save.vehicles.includes(k)) { if (save.stars < VTYPES[k].stars) return; save.stars -= VTYPES[k].stars; save.vehicles.push(k); sfx.success(); toast(`Você comprou: ${VTYPES[k].name}! 🎉`); }
      save.favSpace = k; persist(); openShop(cur, tab);
    });
  }, true);
}
function applyLook() { refreshJobGear(); }
// Comprar (se ainda não tem) e vestir/tirar uma peça. Serve para todas as lojas.
function comprarOuVestir(id, slot) {
  const def = slot === 'hat' ? HATS[id] : ITEMS[id];
  const list = slot === 'hat' ? save.hats : save.items;
  if (id !== 'none' && !list.includes(id)) {
    const cur = def.cur || '$';
    if (cur === '⭐') { if (save.stars < def.price) return; save.stars -= def.price; }
    else if (cur === 'ticket') { if ((save.tickets || 0) < def.price) return; save.tickets -= def.price; }
    else { if (save.money < def.price) return; save.money -= def.price; }
    list.push(id); sfx.coin(); toast(`Você comprou: ${def.name}!`);
  } else if (save.look[slot] === id && id !== 'none') { save.look[slot] = slot === 'hat' ? 'none' : null; applyLook(); return; }
  save.look[slot] = id; applyLook();
}
// Lojas dos shoppings (moda, chapelaria, acessórios): cada shopping vende peças diferentes (CATALOGO_SHOPPING), pagas em $
const LOJAS_SHOP = { moda: '👗 Moda Radical', chapelaria: '🎩 Chapelaria', acessorios: '💍 Acessórios' };
function openLojaShopping(loja, lugar = 'shopping') {
  const lista = [];
  for (const k of (CATALOGO_SHOPPING[lugar] || CATALOGO_SHOPPING.shopping)[loja]) {
    if (HATS[k]) lista.push([k, HATS[k], 'hat']); else if (ITEMS[k]) lista.push([k, ITEMS[k], ITEMS[k].slot]);
  }
  openPanel(`<h2>${LOJAS_SHOP[loja]}</h2><p class="small muted">Dinheiro: <b>$${save.money}</b> · Roupas que só tem aqui no Shopping. Depois de comprar, também dá para vestir na Loja de Roupas.</p>
    <div class="grid">${lista.map(([k, d, slot]) => itemCard(k, d, slot)).join('')}</div>`, (el) => {
    el.querySelectorAll('[data-buy]').forEach((b) => b.onclick = () => { comprarOuVestir(b.dataset.buy, b.dataset.slot); openLojaShopping(loja, lugar); });
  }, true);
}
// Meu Armário (nos shoppings): tudo o que a pessoa já tem, para vestir ou tirar
function openArmario(aba = 'suit') {
  const abas = { suit: '👕 Roupas', hat: '🎩 Chapéus', face: '🕶️ Rosto', neck: '📿 Pescoço', back: '🎒 Costas' };
  const lista = [];
  if (aba === 'hat') { lista.push(['none', HATS.none, 'hat']); for (const k of save.hats) if (k !== 'none' && HATS[k]) lista.push([k, HATS[k], 'hat']); }
  else for (const k of save.items) if (ITEMS[k] && ITEMS[k].slot === aba) lista.push([k, ITEMS[k], aba]);
  const total = save.items.filter((k) => ITEMS[k]).length + save.hats.filter((k) => k !== 'none' && HATS[k]).length;
  openPanel(`<h2>🚪 Meu Armário</h2><p class="small muted">Tudo o que você já tem: <b>${total}</b> peças. Toque para vestir ou tirar.</p>
    <div class="tabs">${Object.entries(abas).map(([k, n]) => `<button class="tab ${k === aba ? 'on' : ''}" data-armario="${k}">${n}</button>`).join('')}</div>
    ${lista.length ? `<div class="grid">${lista.map(([k, d, slot]) => itemCard(k, d, slot)).join('')}</div>` : '<p class="small muted">Você ainda não tem nada aqui. Compre nas lojas!</p>'}`, (el) => {
    el.querySelectorAll('[data-armario]').forEach((b) => b.onclick = () => openArmario(b.dataset.armario));
    el.querySelectorAll('[data-buy]').forEach((b) => b.onclick = () => { comprarOuVestir(b.dataset.buy, b.dataset.slot); openArmario(aba); });
  }, true);
}
// Balcão de prêmios do Fliperama: troca fichas por roupas
function openPremios() {
  const lista = [];
  for (const [k, h] of Object.entries(HATS)) if (h.cur === 'ticket') lista.push([k, h, 'hat']);
  for (const [k, it] of Object.entries(ITEMS)) if (it.cur === 'ticket') lista.push([k, it, it.slot]);
  openPanel(`<h2>🎟️ Prêmios do Fliperama</h2><p class="small muted">Fichas: <b>${save.tickets || 0} 🎟️</b> · Ganhe fichas jogando os videogames.</p>
    <div class="grid">${lista.map(([k, d, slot]) => itemCard(k, d, slot)).join('')}</div>`, (el) => {
    el.querySelectorAll('[data-buy]').forEach((b) => b.onclick = () => { comprarOuVestir(b.dataset.buy, b.dataset.slot); openPremios(); });
  }, true);
}

function openDealer() {
  const list = Object.entries(VTYPES).filter(([, d]) => d.price && !d.air).map(([k, d]) => {
    const owned = save.vehicles.includes(k);
    return `<div class="item ${owned ? 'on' : ''}"><div class="t">${d.name}</div><div class="p">${owned ? 'Na garagem' : '$' + d.price}</div>
      <div class="small muted">Vel. máx ${Math.round(d.max * 3.6)} km/h</div><br>
      <button class="btn ${owned ? 'blue' : 'green'}" data-v="${k}" ${!owned && save.money < d.price ? 'disabled' : ''}>${owned ? 'Chamar' : 'Comprar'}</button>
      ${owned ? `<button class="btn" style="margin-top:6px" data-fav="${k}">${save.fav === k ? 'Favorito ✓' : '★ Favorito'}</button>` : ''}</div>`;
  }).join('');
  openPanel(`<h2>🚗 Concessionária</h2><p class="small muted">Dinheiro: <b>$${save.money}</b> · O veículo ★ favorito aparece sempre que você começa um emprego ou aperta 🚗 Chamar (tecla V).</p><div class="grid">${list}</div>`, (el) => {
    el.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => {
      const k = b.dataset.v;
      if (!save.vehicles.includes(k)) { if (save.money < VTYPES[k].price) return; save.money -= VTYPES[k].price; save.vehicles.push(k); save.fav = k; persist(); sfx.success(); toast(`Você comprou: ${VTYPES[k].name}! É seu favorito agora ★`); }
      callVehicle(k); closePanel();
    });
    el.querySelectorAll('[data-fav]').forEach((b) => b.onclick = () => { save.fav = b.dataset.fav; persist(); toast(`${VTYPES[save.fav].name} é seu veículo favorito ★`); openDealer(); });
  });
}
let ownedVehicle = null, ownedPlane = null;
function openHangar() {
  const list = Object.entries(VTYPES).filter(([, d]) => d.price && d.air).map(([k, d]) => {
    const owned = save.vehicles.includes(k);
    return `<div class="item ${owned ? 'on' : ''}"><div class="t">${d.name}</div><div class="p">${owned ? 'No hangar' : '$' + d.price}</div>
      <div class="small muted">${d.style === 'heli' ? 'Decola na vertical' : 'Vel. máx ' + Math.round(d.max * 3.6) + ' km/h'}${d.floats ? ' · pousa na água' : ''}</div><br>
      <button class="btn ${owned ? 'blue' : 'green'}" data-v="${k}" ${!owned && save.money < d.price ? 'disabled' : ''}>${owned ? 'Levar para a pista' : 'Comprar'}</button></div>`;
  }).join('');
  openPanel(`<h2>✈️ Hangar</h2><p class="small muted">Dinheiro: <b>$${save.money}</b> · Também há aviões estacionados no pátio que você pode pilotar de graça.<br>
    <b>Pilotar:</b> W/S acelerador · A/D curva · Espaço sobe · Q desce · E sair. O avião precisa de velocidade para decolar!</p><div class="grid">${list}</div>`, (el) => {
    el.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => {
      const k = b.dataset.v;
      if (!save.vehicles.includes(k)) { if (save.money < VTYPES[k].price) return; save.money -= VTYPES[k].price; save.vehicles.push(k); persist(); sfx.success(); toast(`Você comprou: ${VTYPES[k].name}! ✈️`); }
      callVehicle(k); closePanel();
    });
  });
}
function callVehicle(k) {
  if (VTYPES[k].air) {
    if (ownedPlane && vehicles.includes(ownedPlane)) removeVehicle(ownedPlane);
    let sp = VTYPES[k].style === 'heli' ? { x: world.locations.heliBase.x, z: world.locations.heliBase.z, ry: -Math.PI / 2 } : world.locations.airport.spawn;
    if (VTYPES[k].floats) sp = { x: 140, z: WATER_Z + 40, ry: Math.PI / 2 };
    const f = freeSpot(sp.x, sp.z, sp.ry);
    ownedPlane = spawnVehicle(k, f.x, f.z, sp.ry, { netId: newNetId(), owner: net.id || 'me', color: save.look.shirt });
    waypoint = { x: f.x, z: f.z };
    toast(`${VTYPES[k].name} está esperando ${VTYPES[k].floats ? 'na praia' : 'no aeroporto'}! Siga a seta ✈️`);
    return;
  }
  if (ownedVehicle && vehicles.includes(ownedVehicle)) removeVehicle(ownedVehicle);
  const f = player.forward();
  let x = player.pos.x + f.x * 5 - f.z * 3, z = player.pos.z + f.z * 5 + f.x * 3;
  if (!!VTYPES[k].space !== isSpace(player.pos.x)) { toast(VTYPES[k].space ? 'Esse veículo só funciona na Lua 🌙' : 'Esse veículo fica na Terra 🌍'); return; }
  if (k === 'jetski' && !world.isWater(x, z)) { x = 120 + (Math.random() - 0.5) * 20; z = WATER_Z + 12; toast('Seu Jet Ski está esperando na praia 🌊'); }
  for (let i = 0; i < 10 && world.pointBlocked(x, player.pos.y + 1, z); i++) { x += f.x * 3; z += f.z * 3; }
  ownedVehicle = spawnVehicle(k, x, z, player.ry, { netId: newNetId(), owner: net.id || 'me', color: save.look.shirt });
  toast(`${VTYPES[k].name} chegou!`);
}
function callFavorite(silent) {
  const space = isSpace(player.pos.x);
  let fav = space ? save.favSpace : save.fav;
  const ok = (k) => save.vehicles.includes(k) && !VTYPES[k].air && !!VTYPES[k].space === space;
  if (!fav || !ok(fav)) fav = save.vehicles.find(ok);
  if (!fav) { if (!silent) toast(space ? 'Compre um veículo na Loja Espacial 🪐' : 'Compre um veículo na Concessionária 🚗'); return; }
  if (space) save.favSpace = fav; else save.fav = fav;
  if (player.vehicle && player.vehicle === ownedVehicle) return;
  callVehicle(fav);
}
function openGarage() {
  if (!save.vehicles.length) { openPanel(`<h2>🚗 Garagem</h2><p>Você ainda não tem veículos. Trabalhe, junte dinheiro e compre na <b>Concessionária</b>!</p>`); return; }
  openPanel(`<h2>🚗 Garagem</h2><div class="grid">${save.vehicles.map((k) => `<div class="item"><div class="t">${VTYPES[k].name}</div><br><button class="btn blue" data-v="${k}">${(save.fav === k || save.favSpace === k) ? 'Chamar ★' : 'Chamar e favoritar'}</button></div>`).join('')}</div>`, (el) => {
    el.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => { const k = b.dataset.v; if (VTYPES[k].space) save.favSpace = k; else save.fav = k; persist(); callVehicle(k); closePanel(); });
  });
}
function openJob(key) {
  const j = JOBS[key], cur = jobs.current?.key === key;
  openPanel(`<h2>${j.icon} ${j.name}</h2><p>${j.desc}</p>${careerHtml(key)}${cur ? '<p><b>Você já está trabalhando aqui.</b></p>' : ''}
    <div class="row"><button class="btn ${cur ? '' : 'primary'}" id="jb">${cur ? 'Sair do emprego' : 'Começar a trabalhar'}</button></div>`, (el) => {
    el.querySelector('#jb').onclick = () => { if (cur) jobs.quit(); else jobs.start(key); closePanel(); };
  });
}
let waypoint = null;
const GRUPOS = [['bento', '🏙️ Bento City'], ['queres', '🌆 Queres City e o campo'], ['moon', '🌙 Lua'], ['under', '🕳️ Lunópolis (embaixo da Lua)']];
const grupoDe = (j) => (j.under ? 'under' : j.space ? 'moon' : j.city ? 'queres' : 'bento');
const zonaDe = (j) => (j.under ? 'under' : j.space ? 'moon' : 'earth');
function openJobsList() {
  const feitas = Object.values(save.jobXP || {}).reduce((a, b) => a + b, 0);
  const aqui = zoneOf(player.pos.x);
  const item = ([k, j]) => {
    const locked = (j.space && !save.spaceUnlocked) || (j.under && !save.underUnlocked), other = zonaDe(j) !== aqui;
    const onde = { earth: '🌍 Na Terra', moon: '🌙 Na Lua', under: '🕳️ Lunópolis' }[zonaDe(j)];
    const btn = locked ? `<button class="btn" disabled>${j.under ? '🔒 Segredo' : '🔒 Lua'}</button>` : `<button class="btn blue" data-go="${k}" ${other ? 'disabled' : ''}>${other ? onde : 'Marcar'}</button>`;
    return `<div class="item ${locked ? 'locked' : ''}" style="margin:8px 0"><div class="ico">${j.icon}</div><div style="flex:1;min-width:0"><div class="t">${j.name}</div>${careerHtml(k, true)}</div>${btn}</div>`;
  };
  const lista = GRUPOS.map(([g, titulo]) => {
    const js = Object.entries(JOBS).filter(([, j]) => !j.hidden && grupoDe(j) === g);
    const aviso = g === 'moon' && !save.spaceUnlocked ? '<p class="small muted">🚀 Complete a Missão Espacial no Centro Espacial para desbloquear.</p>'
      : g === 'under' && !save.underUnlocked ? '<p class="small muted">🕵️ Dizem que existe uma cidade escondida embaixo da Lua... siga o ❓ Sinal Misterioso perto da base lunar.</p>' : '';
    return `<h3 class="grupo">${titulo}</h3>${aviso}${js.map(item).join('')}`;
  }).join('');
  openPanel(`<h2>💼 Empregos</h2><p class="small muted">Vá até o local marcado para começar. Tarefas feitas: <b>${feitas}</b> · 🎁 ${save.gifts.length}/${world.gifts.length} presentes</p>
    <div class="joblist">${lista}</div>
    ${jobs.current ? '<button class="btn" id="quitjob">Sair do emprego atual</button>' : ''}`, (el) => {
    el.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => { const z = world.locations[JOBS[b.dataset.go].place].zone; waypoint = { x: z.x, z: z.z }; toast('Local marcado no mapa! Siga a seta.'); closePanel(); });
    el.querySelector('#quitjob')?.addEventListener('click', () => { jobs.quit(); closePanel(); });
  });
}
// Missões de Queres City (na Prefeitura): uma vez só, com prêmio
function openMissoes() {
  const lista = ['corrida', 'gol', 'tesouro'].map((k) => {
    const j = JOBS[k], feita = save.missions.includes(k), agora = jobs.current?.key === k;
    return `<div class="item ${feita ? 'on' : ''}" style="margin:8px 0;flex-wrap:wrap"><div class="ico">${j.icon}</div><div style="flex:1;min-width:0"><div class="t">${j.name} ${feita ? '✅' : ''}</div><div class="small">${j.desc}</div><div class="small"><b>Prêmio:</b> ${j.premio}${feita ? ' (já ganho)' : ''}</div></div>
      <button class="btn ${feita ? '' : 'primary'}" data-m="${k}" ${agora ? 'disabled' : ''}>${agora ? 'Em andamento' : feita ? 'Jogar de novo' : 'Começar'}</button></div>`;
  }).join('');
  openPanel(`<h2>🏛️ Missões de Queres City</h2><p class="small muted">Missões especiais da Prefeitura. Começar uma missão encerra o emprego atual.</p>${lista}`, (el) => {
    el.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => { jobs.start(b.dataset.m); closePanel(); });
  });
}
// Sinal Misterioso (Lua): começa a missão secreta
function openSecreta() {
  if (save.underUnlocked) {
    openPanel(`<h2>❓ Sinal Misterioso</h2><p>O sinal agora vem do <b>elevador da Cratera Gigante</b>. Lá embaixo fica <b>Lunópolis</b>!</p><div class="row"><button class="btn primary" id="marca">📍 Marcar a cratera</button></div>`, (el) => {
      el.querySelector('#marca').onclick = () => { const e = world.locations.elevatorMoon; waypoint = { x: e.x, z: e.z }; closePanel(); toast('Cratera Gigante marcada! Siga a seta 🕳️'); };
    });
    return;
  }
  const agora = jobs.current?.key === 'secreta';
  openPanel(`<h2>❓ Sinal Misterioso</h2><p>📡 <i>bip... bip... bip...</i></p><p>Esta rocha está recebendo um sinal estranho que vem <b>de baixo do chão da Lua</b>. Será que existe alguma coisa escondida lá embaixo?</p>
    <p class="small muted">Missão secreta: ache os 3 cristais-chave no fundo das crateras e descubra o que a Cratera Gigante esconde.</p>
    <div class="row"><button class="btn primary" id="go" ${agora ? 'disabled' : ''}>${agora ? 'Missão em andamento' : '🕵️ Investigar o sinal'}</button></div>`, (el) => {
    el.querySelector('#go').onclick = () => { jobs.start('secreta'); closePanel(); };
  });
}
function openHome() {
  openPanel(`<h2>🏠 Minha Casa</h2><p>Descanse, salve o jogo e veja seu progresso.</p>
    <p>💰 Dinheiro: <b>$${save.money}</b><br>🎁 Presentes encontrados: <b>${save.gifts.length}/${world.gifts.length}</b><br>🚗 Veículos: <b>${save.vehicles.length}</b> · 👕 Roupas: <b>${save.hats.length - 1 + save.items.length}</b> · ⭐ Estrelas: <b>${save.stars}</b></p>
    <div class="row"><button class="btn blue" id="garage">🚗 Garagem</button></div>
    ${mode === 'live' ? '<p class="small muted">🌐 No Live o dia e a noite são iguais para todo mundo.</p>' : ''}<div class="row">${mode === 'live' ? '' : '<button class="btn primary" id="sleep">😴 Dormir até de manhã</button>'}<button class="btn" id="savebtn">💾 Salvar</button></div>`, (el) => {
    if (el.querySelector('#sleep')) el.querySelector('#sleep').onclick = () => { world.time = 7; persist(); toast('Bom dia! ☀️ Jogo salvo.'); closePanel(); };
    el.querySelector('#savebtn').onclick = () => { persist(); toast('Jogo salvo! 💾'); closePanel(); };
    el.querySelector('#garage').onclick = () => openGarage();
  });
}
function openPause() {
  const others = [...remotes.values()].map((r) => esc(r.name) + (modes.active ? '' : ` (${ondeEsta(r.pos.x, r.pos.z).texto})`)).join(', ');
  openPanel(`<h2>⏸️ Pausa</h2>
    ${net.connected && mode === 'live' ? `<p>🌐 ${esc(net.room)} · Pessoas aqui: <b>${remotes.size + 1}</b>${onlineTotal != null ? ` · 🟢 Online agora: <b>${onlineTotal}</b>` : ''}${others ? '<br><span class="small">' + others + '</span>' : ''}</p><button class="btn blue" id="invite">📣 Chamar amigos</button>` : net.connected ? `<p>🌐 Online · código <b style="letter-spacing:3px">${esc(net.room)}</b> · Jogadores: <b>${remotes.size + 1}</b>${others ? '<br><span class="small">' + others + '</span>' : ''}</p><button class="btn blue" id="invite">🔑 Convidar amigos</button>` : '<p>🏠 Modo offline</p>'}
    <p class="small"><b>Controles:</b><br>WASD/setas: mover · Shift: correr · Espaço: pular / freio de mão<br>Mouse: câmera (clique para travar) · Roda: zoom<br>
    E: entrar/sair de veículos e interagir · F ou clique: pegar/soltar · G ou botão direito: arremessar<br>Q: cair (ragdoll) · H: buzina · R: voltar para casa<br>J: empregos · M: mapa · V: chamar veículo favorito · Espaço no ar: jetpack</p>
    <div class="row"><button class="btn primary" id="resume">Continuar</button><button class="btn" id="garage2">Garagem</button><button class="btn" id="tohome">Voltar p/ casa</button><button class="btn" id="tomenu">Menu principal</button></div>`, (el) => {
    el.querySelector('#resume').onclick = closePanel;
    el.querySelector('#invite')?.addEventListener('click', openInvite);
    el.querySelector('#tohome').onclick = () => { respawn(); closePanel(); };
    el.querySelector('#garage2').onclick = () => openGarage();
    el.querySelector('#tomenu').onclick = () => { persist(); location.reload(); };
  });
}
function respawn() {
  if (player.vehicle) exitVehicle();
  if (player.held) player.release(false, G);
  player.ragdoll = false; player.char.spin.rotation.set(0, 0, 0);
  const zona = zoneOf(player.pos.x);
  if (zona === 'under') { const c = world.locations.elevatorUnder.chegada; player.pos.set(c.x, 1, c.z); }
  else if (zona === 'moon') { const m = world.locations.moonPad; player.pos.set(m.x, 1, m.z); } else player.pos.set(home.x, 1, home.z + 3.5);
  player.vel.set(0, 0, 0);
}

// ---------------- Careers: gear, promotions, confetti ----------------
function careerHtml(key, compact) {
  const xp = save.jobXP[key] || 0, pi = progressInfo(key, xp), perk = PERKS[key];
  const has = perk && pi.level >= perk.lvl;
  if (compact) return `<div class="career"><div class="small"><b>${pi.text}</b></div><div class="bar"><div style="width:${Math.round(pi.frac * 100)}%"></div></div>${perk ? `<div class="small">${has ? '✅' : '🔒'} ${perk.name}${has ? '' : ` (${LEVELS[perk.lvl].name})`}</div>` : ''}</div>`;
  return `<div class="career"><div><b>${pi.text}</b></div><div class="bar"><div style="width:${Math.round(pi.frac * 100)}%"></div></div>
    <div class="small">Ganho: <b>x${LEVELS[pi.level].mult}</b> · ${LEVELS.map((l, i) => `<span class="${i <= pi.level ? 'lv-on' : 'lv-off'}">${l.icon} ${l.name}</span>`).join(' → ')}</div>
    ${perk ? `<div class="small">${has ? '✅' : '🔒'} <b>${perk.name}</b> ${has ? '' : `(vira ${LEVELS[perk.lvl].name})`}: ${perk.desc}</div>` : ''}</div>`;
}
// Job tools that change the character (delivery jetpacks)
function refreshJobGear() {
  const job = jobs.current;
  const jet = job && (job.key === 'pizza' || job.key === 'spacedelivery' || job.key === 'lunch') && job.perk();
  player.char.setLook({ ...save.look, back: jet ? 'jetpack' : (save.look.back ?? null), suit: save.look.suit ?? null, face: save.look.face ?? null, neck: save.look.neck ?? null });
  player.hasJetpack = jet || save.look.back === 'jetpack';
  player.maxFuel = jet ? 5 : 2.5;
  persist();
  if (net.connected) net.send({ t: 'look', look: player.char.look });
}
let promoTimer = null;
function promote(job, lvl) {
  const id = uniformId(job, lvl);
  if (ITEMS[id] && !save.items.includes(id)) save.items.push(id);
  persist();
  const L = LEVELS[lvl], perk = PERKS[job];
  confetti(); sfx.fanfare();
  const el = $('#promo');
  el.innerHTML = `<div class="promo-t">🎉 PROMOÇÃO!</div><div class="promo-l">${JOBS[job].icon} ${esc(JOBS[job].name)} · ${L.icon} ${L.name}</div>
    <div class="small">Ganhos x${L.mult} · Novo uniforme exclusivo${perk && perk.lvl === lvl ? ` · Nova ferramenta: <b>${perk.name}</b>` : ''}</div>
    <div class="row"><button class="btn primary" id="wear">👕 Vestir uniforme</button><button class="btn" id="promo-close">Depois</button></div>`;
  el.classList.remove('hidden');
  el.querySelector('#wear').onclick = () => { save.look.suit = id; applyLook(); el.classList.add('hidden'); toast('Uniforme novo vestido! 😎'); };
  el.querySelector('#promo-close').onclick = () => el.classList.add('hidden');
  clearTimeout(promoTimer); promoTimer = setTimeout(() => el.classList.add('hidden'), 12000);
  if (jobs.current?.key === job) refreshJobGear();
}
function confetti() {
  let c = $('#confetti');
  if (!c) { c = document.createElement('canvas'); c.id = 'confetti'; document.body.appendChild(c); }
  c.width = innerWidth; c.height = innerHeight;
  const g = c.getContext('2d'), cols = ['#ff7043', '#ffd54f', '#66bb6a', '#42a5f5', '#ab47bc', '#ec407a', '#ffffff'];
  const parts = Array.from({ length: 220 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.6, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, col: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now();
  const step = (now) => {
    const t = (now - t0) / 1000;
    g.clearRect(0, 0, c.width, c.height);
    for (const p of parts) {
      p.x += p.vx + Math.sin(t * 3 + p.r) * 0.8; p.y += p.vy; p.r += p.vr;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = Math.max(0, 1 - Math.max(0, t - 3)); g.fillStyle = p.col; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
    }
    if (t < 4) requestAnimationFrame(step); else g.clearRect(0, 0, c.width, c.height);
  };
  requestAnimationFrame(step);
}

// ---------------- Rocket / space travel ----------------
function openRocket() {
  if (modes.active) {
    openPanel(`<h2>🚀 Foguete</h2><p>Neste modo não precisa fazer a missão: é só decolar!</p><div class="row"><button class="btn primary" id="go">🌙 Ir para a Lua</button></div>`, (el) => { el.querySelector('#go').onclick = () => startTravel('moon'); });
    return;
  }
  if (!save.spaceUnlocked) {
    const cur = jobs.current?.key === 'spacemission';
    openPanel(`<h2>🚀 Missão Espacial</h2><p>O foguete está sem combustível! Leve <b>3 barris de combustível</b> até o tanque branco ao lado da plataforma. Depois disso, você pode viajar para a <b>Lua</b> quando quiser.</p>
      <p class="small muted">Na Lua há novos empregos que pagam em ⭐ Estrelas, uma Loja Espacial com trajes, jetpack e veículos lunares, e gravidade baixa!</p>
      <div class="row"><button class="btn primary" id="go">${cur ? 'Missão em andamento' : 'Começar missão'}</button></div>`, (el) => {
      el.querySelector('#go').onclick = () => { if (!cur) jobs.start('spacemission'); closePanel(); };
    });
    return;
  }
  openPanel(`<h2>🚀 Centro Espacial</h2><p>Foguete abastecido e pronto. Viajar para a Lua?</p><div class="row"><button class="btn primary" id="go">🌙 Decolar para a Lua</button></div>`, (el) => {
    el.querySelector('#go').onclick = () => startTravel('moon');
  });
}
let travel = null;
function startTravel(to) {
  evento('viagem_espaco', { destino: to });
  closePanel();
  if (player.vehicle) exitVehicle();
  if (player.held) player.release(false, G);
  if (jobs.current) jobs.quit(true);
  if (ownedVehicle && vehicles.includes(ownedVehicle)) { removeVehicle(ownedVehicle); ownedVehicle = null; }
  const rocket = to === 'moon' ? world.earthRocket : world.moonRocket;
  travel = { to, t: 0, rocket, baseY: rocket.position.y, done: false };
  player.char.root.visible = false; player.ragdoll = false; player.char.spin.rotation.set(0, 0, 0);
  rocket.userData.flame.visible = true;
  sfx.noise(4, 0.5, 300);
}
function updateTravel(dt) {
  const T = travel; T.t += dt;
  const r = T.rocket;
  if (!T.done) {
    r.position.y = T.baseY + Math.max(0, T.t - 1) ** 2 * 7;
    r.userData.flame.scale.set(1, 0.8 + Math.random() * 0.4, 1);
    camera.position.set(r.position.x + 30, T.baseY + 8 + Math.max(0, r.position.y - T.baseY) * 0.6, r.position.z + 40);
    camera.lookAt(r.position.x, r.position.y + 10, r.position.z);
    shake = 0.25;
    $('#fade').style.opacity = clamp((T.t - 3.2) / 1, 0, 1);
    if (T.t > 4.3) {
      T.done = true; r.position.y = T.baseY; r.userData.flame.visible = false;
      const dest = T.to === 'moon' ? world.locations.moonPad : modes.active ? { x: modeRocket.x, z: modeRocket.z + 3 } : { x: world.locations.rocket.zone.x, z: world.locations.rocket.zone.z + 2 };
      player.pos.set(dest.x, 0.5, dest.z); player.vel.set(0, 0, 0); camTarget.copy(player.pos);
      camYaw = 0; player.ry = 0;
      if (T.to === 'moon' && !save.stats.moon) { save.stats.moon = 1; save.stars += 10; persist(); setTimeout(() => toast('🌙 Missão espacial concluída! Bem-vindo(a) à Lua! +10 ⭐', 'money'), 800); }
      else toast(T.to === 'moon' ? '🌙 Você chegou na Lua! Gravidade baixa, pule alto!' : '🌍 De volta à Bento City!');
    }
  } else {
    $('#fade').style.opacity = clamp(1 - (T.t - 4.6) / 1, 0, 1);
    updateCamera(dt);
    if (T.t > 5.6) { travel = null; player.char.root.visible = true; $('#fade').style.opacity = 0; }
  }
}

// Elevador entre a Cratera Gigante e Lunópolis (a tela escurece, desce e clareia)
let elevador = null;
function startElevator(to) {
  closePanel();
  if (player.vehicle) exitVehicle();
  if (player.held) player.release(false, G);
  if (jobs.current && !JOBS[jobs.current.key].mission) jobs.quit(true);
  if (ownedVehicle && vehicles.includes(ownedVehicle)) { removeVehicle(ownedVehicle); ownedVehicle = null; }
  elevador = { to, t: 0, feito: false };
  sfx.noise(2.2, 0.25, 180);
}
function updateElevator(dt) {
  const E = elevador; E.t += dt;
  if (!E.feito) {
    $('#fade').style.opacity = clamp(E.t / 0.8, 0, 1);
    if (E.t > 1.0) {
      E.feito = true;
      const d = E.to === 'under' ? world.locations.elevatorUnder.chegada : world.locations.elevatorMoon.zone;
      player.pos.set(d.x, world.groundAt(d.x, d.z, 200) + 0.3, d.z); player.vel.set(0, 0, 0); camTarget.copy(player.pos);
      camYaw = 0; player.ry = 0;
      if (E.to === 'under') {
        if (!save.stats.lunopolis) { save.stats.lunopolis = 1; persist(); setTimeout(() => toast('Aperte J: Lunópolis tem 6 empregos novos que pagam em ⭐'), 2500); }
        toast('🕳️ Bem-vindo(a) a Lunópolis, a cidade escondida embaixo da Lua!');
      } else toast('🌙 De volta à superfície da Lua!');
    }
  } else {
    $('#fade').style.opacity = clamp(1 - (E.t - 1.4) / 0.8, 0, 1);
    if (E.t > 2.3) { elevador = null; $('#fade').style.opacity = 0; }
  }
}

// Big map (cada mapa tem a sua escala: 1 pixel = 1/s metro)
const MAPS = world.makeMaps();
const MAP_TITLES = { earth: 'Mapa: Bento City, Queres City e o campo', moon: 'Mapa da Lua', under: 'Mapa de Lunópolis' };
const MAP_ICON_SETS = {
  earth: { airport: '✈️', heliBase: '🚁', hospital: '🏥', police: '🚓', fishing: '🎣', rocket: '🚀', pizzeria: '🍕', taxi: '🚕', garbage: '🗑️', moving: '📦', fire: '🚒', shop: '👕', dealer: '🚗', home: '🏠', stunt: '🛹', park: '🌳', plaza: '⛲',
    cityhall: '🏛️', bus: '🚌', post: '📬', icecream: '🍦', construction: '🏗️', flowers: '🌻', farm: '🚜', stadium: '⚽', market: '🛒', museum: '🏺', cinema: '🎬', farol: '🗼', qpark: '🎡' },
  moon: { spaceshop: '🪐', mining: '💎', spacedelivery: '🛰️', repair: '📡', moonReturn: '🚀', secretSignal: '❓', elevatorMoon: '🕳️' },
  under: { elevatorUnder: '🛗', mushfarm: '🍄', robotshop: '🤖', lab: '🧪', power: '⚡', ubus: '🚐', lunch: '🍔', gemmine: '💠', uplaza: '✨' },
};
// todos os lugares para entrar aparecem no mapa (são muitos: o ícone vem do tipo)
for (const l of Object.values(world.lugares)) MAP_ICON_SETS[zoneOf(world.locations[l.id].x)][l.id] = { arcade: '🕹️', shopping: '🛍️', clube: '💃', aquatico: '🏊', cinema: '🎬' }[l.type];
MAP_ICON_SETS.under.lojaroupas = '👕';
const curMap = () => MAPS[zoneOf(player.pos.x)];
const curIcons = () => MAP_ICON_SETS[zoneOf(player.pos.x)];
const bigCanvas = $('#bigmap-canvas'), bigCtx = bigCanvas.getContext('2d');
function drawBigMap() {
  const g = bigCtx, M = curMap(), W = M.c.width, H = M.c.height, P = (x, z) => [(x + M.ox) * M.s, (z + M.oz) * M.s];
  bigCanvas.width = W; bigCanvas.height = H;
  g.drawImage(M.c, 0, 0);
  const k = Math.max(1, W / 1000); // o mapa da Terra é grande: ícones e nomes maiores para ficarem legíveis
  g.font = `${Math.round(26 * k)}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [k, ic] of Object.entries(curIcons())) { const l = world.locations[k]; if (l && (k !== 'elevatorMoon' || save.underUnlocked)) g.fillText(ic, ...P(l.x, l.z)); }
  const tgt = jobs.current?.target;
  if (tgt) { g.fillStyle = '#ffeb3b'; g.beginPath(); g.arc(...P(tgt.x, tgt.z), 9 * k, 0, 7); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2 * k; g.stroke(); }
  if (waypoint) { const [wx, wz] = P(waypoint.x, waypoint.z); g.fillText('📍', wx, wz - 10 * k); }
  for (const r of remotes.values()) {
    if (zoneOf(r.pos.x) !== zoneOf(player.pos.x)) continue;
    const [rx, rz] = P(r.pos.x, r.pos.z);
    g.fillStyle = seguindo === r.id ? '#ffeb3b' : '#00e5ff'; g.beginPath(); g.arc(rx, rz, 8 * k, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2 * k; g.stroke();
    g.font = `bold ${Math.round(17 * k)}px Arial`; g.lineWidth = 4 * k; g.strokeStyle = 'rgba(0,0,0,0.7)'; g.strokeText(r.name, rx, rz - 20 * k); g.fillStyle = '#fff'; g.fillText(r.name, rx, rz - 20 * k);
    g.font = `${Math.round(26 * k)}px serif`;
  }
  drawArrow(g, ...P(player.pos.x, player.pos.z), Math.PI / 2 - player.ry, 14 * k, '#ff1744');
  $('#bigmap h2').textContent = MAP_TITLES[zoneOf(player.pos.x)];
  if (!modes.active) {
    const longe = [...remotes.values()].filter((r) => zoneOf(r.pos.x) !== zoneOf(player.pos.x));
    if (longe.length) {
      const linhas = longe.map((r) => `${NOME_ZONA[zoneOf(r.pos.x)].icone} ${r.name}: ${NOME_ZONA[zoneOf(r.pos.x)].onde}`);
      g.font = `bold ${Math.round(18 * k)}px Arial`; g.textAlign = 'left'; g.textBaseline = 'top';
      const w = Math.max(...linhas.map((l) => g.measureText(l).width)) + 20 * k, lh = 24 * k;
      g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(8 * k, 8 * k, w, linhas.length * lh + 12 * k);
      g.fillStyle = '#80deea'; linhas.forEach((l, i) => g.fillText(l, 18 * k, 14 * k + i * lh));
    }
  }
}
function drawArrow(g, x, y, ang, s, col) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(s, 0); g.lineTo(-s * 0.7, s * 0.65); g.lineTo(-s * 0.35, 0); g.lineTo(-s * 0.7, -s * 0.65); g.closePath(); g.fill(); g.stroke();
  g.restore();
}
function openMap() { drawBigMap(); $('#bigmap').classList.remove('hidden'); panelOpen = true; input.enabled = false; document.exitPointerLock?.(); }
bigCanvas.addEventListener('click', (e) => {
  const r = bigCanvas.getBoundingClientRect();
  const M = curMap(), W = M.c.width, H = M.c.height;
  const sc = Math.min(r.width / W, r.height / H), ox = (r.width - W * sc) / 2, oy = (r.height - H * sc) / 2;
  const x = (e.clientX - r.left - ox) / sc / M.s - M.ox, z = (e.clientY - r.top - oy) / sc / M.s - M.oz;
  waypoint = { x, z }; drawBigMap(); toast('Destino marcado! 📍');
});

// Minimap
const mini = $('#minimap'), miniCtx = mini.getContext('2d');
function drawMinimap() {
  const g = miniCtx, W = mini.width, M = curMap(), s = 0.7 / M.s, zona = zoneOf(player.pos.x);
  g.save();
  g.fillStyle = zona === 'moon' ? '#555' : zona === 'under' ? '#1a1226' : '#5aa83f'; g.fillRect(0, 0, W, W);
  g.translate(W / 2, W / 2); g.rotate(camYaw - Math.PI); g.scale(s, s);
  g.translate(-(player.pos.x + M.ox) * M.s, -(player.pos.z + M.oz) * M.s);
  g.drawImage(M.c, 0, 0);
  g.font = `${22 / s}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const P = (x, z) => [(x + M.ox) * M.s, (z + M.oz) * M.s];
  for (const [k, ic] of Object.entries(curIcons())) {
    const l = world.locations[k]; if (!l || (k === 'elevatorMoon' && !save.underUnlocked)) continue;
    g.save(); g.translate(...P(l.x, l.z)); g.rotate(-(camYaw - Math.PI)); g.fillText(ic, 0, 0); g.restore();
  }
  const tgt = jobs.current?.target || waypoint;
  if (tgt) { g.fillStyle = '#ffeb3b'; g.strokeStyle = '#000'; g.lineWidth = 3 / s; g.beginPath(); g.arc(...P(tgt.x, tgt.z), 9 / s, 0, 7); g.fill(); g.stroke(); }
  if (modes.active) for (const r of remotes.values()) { g.fillStyle = '#00e5ff'; g.beginPath(); g.arc(...P(r.pos.x, r.pos.z), 7 / s, 0, 7); g.fill(); }
  else {
    const raio = (W / 2 - 11) / (s * M.s);
    for (const r of remotes.values()) {
      if (zoneOf(r.pos.x) !== zona) continue;
      let dx = r.pos.x - player.pos.x, dz = r.pos.z - player.pos.z; const d = Math.hypot(dx, dz), fora = d > raio;
      if (fora) { dx *= raio / d; dz *= raio / d; }
      const [px, pz] = P(player.pos.x + dx, player.pos.z + dz);
      g.fillStyle = seguindo === r.id ? '#ffeb3b' : '#00e5ff'; g.strokeStyle = '#fff'; g.lineWidth = 2 / s;
      g.beginPath(); g.arc(px, pz, (fora ? 8 : 9) / s, 0, 7); g.fill(); g.stroke();
      g.save(); g.translate(px, pz); g.rotate(-(camYaw - Math.PI)); g.fillStyle = '#00303a'; g.font = `bold ${12 / s}px Arial`; g.fillText((r.name || '?').slice(0, 1).toUpperCase(), 0, 1 / s); g.restore();
    }
  }
  g.restore();
  drawArrow(g, W / 2, W / 2, camYaw - player.ry - Math.PI / 2, 10, '#ff1744');
}

// ---------------- Onde estão os amigos (online) ----------------
// Usa só a posição que o jogo já troca na partida (nada novo vai para o servidor).
const FEIXE_GEO = new THREE.CylinderGeometry(0.35, 0.35, 90, 8, 1, true).translate(0, 47.5, 0);
const FEIXE_MAT = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
const NOME_ZONA = {
  earth: { icone: '🌍', onde: 'na Terra', para: 'para a Terra' },
  moon: { icone: '🌙', onde: 'na Lua', para: 'para a Lua' },
  under: { icone: '🕳️', onde: 'em Lunópolis', para: 'para Lunópolis' },
};
const PERTO_DE = {
  pizzeria: 'da Pizzaria', taxi: 'da Central de Táxi', fire: 'dos Bombeiros', garbage: 'da Coleta de Lixo', moving: 'da Mudanças', shop: 'da Loja de Roupas', dealer: 'da Concessionária',
  home: 'da Minha Casa', stunt: 'da Pista de Manobras', rocket: 'do Centro Espacial', hospital: 'do Hospital', police: 'da Polícia', park: 'do Parque', plaza: 'da Praça', fishing: 'do Píer',
  airport: 'do Aeroporto', cityhall: 'da Prefeitura', qpark: 'da Roda-gigante', bus: 'do Terminal de Ônibus', post: 'dos Correios', icecream: 'da Sorveteria', construction: 'da Obra',
  flowers: 'da Floricultura', stadium: 'do Estádio', market: 'do Mercado', cinema: 'do Cinema', museum: 'do Museu', farol: 'do Farol', farm: 'da Fazenda',
  moonReturn: 'do Foguete', spaceshop: 'da Loja Espacial', mining: 'da Mineração Lunar', spacedelivery: 'do Correio Espacial', repair: 'do Controle de Antenas', secretSignal: 'do Sinal Misterioso',
  elevatorMoon: 'da Cratera Gigante', elevatorUnder: 'do Elevador', uplaza: 'da Praça Holográfica', mushfarm: 'da Fazenda de Cogumelos', robotshop: 'da Oficina de Robôs', lab: 'do Laboratório',
  power: 'da Central Elétrica', ubus: 'da Estação do Ônibus Lunar', lunch: 'da Lanchonete Espacial', gemmine: 'da Mina de Gemas',
};
// "em Queres City, perto do Estádio", "na Lua, perto da Loja Espacial", "na estrada"...
function ondeEsta(x, z) {
  const zona = zoneOf(x);
  let icone = NOME_ZONA[zona].icone, area = NOME_ZONA[zona].onde;
  if (zona === 'earth') {
    const c = cityAt(x, z);
    if (c) { icone = c.key === 'queres' ? '🌆' : '🏙️'; area = `em ${c.nome}`; }
    else if (world.isWater(x, z)) { icone = '🌊'; area = 'no mar'; }
    else if (z > BEACH_Z - 3) { icone = '🏖️'; area = 'na praia'; }
    else if (x > 370 && x < 888 && Math.abs(z) < 20) { icone = '🛣️'; area = 'na estrada'; }
    else if (x < -390 && x > -660 && Math.abs(z) < 260) { icone = '✈️'; area = 'no aeroporto'; }
    else if (world.alturaChao(x, z) > 25) { icone = '⛰️'; area = 'nas montanhas'; }
    else { icone = '🌳'; area = 'no campo'; }
  }
  let perto = '', bd = 90;
  for (const [k, nome] of Object.entries(PERTO_DE)) {
    const l = world.locations[k]; if (!l || zoneOf(l.x) !== zona) continue;
    const d = Math.hypot(l.x - x, l.z - z); if (d < bd) { bd = d; perto = nome; }
  }
  return { icone, texto: area + (perto ? `, perto ${perto}` : '') };
}
// como chegar até a zona do amigo (Terra, Lua, Lunópolis)
function caminhoAte(zonaAlvo) {
  const aqui = zoneOf(player.pos.x), L = world.locations;
  if (aqui === 'earth') {
    const z = modes.active ? { x: modeRocket.x, z: modeRocket.z } : L.rocket.zone;
    return { ...z, curto: 'pelo foguete', dica: save.spaceUnlocked ? 'Para chegar lá, pegue o foguete no Centro Espacial 🚀' : 'Para ir à Lua, faça a Missão Espacial no Centro Espacial 🚀' };
  }
  if (aqui === 'under') return { ...L.elevatorUnder.zone, curto: 'pelo elevador', dica: 'Para chegar lá, suba pelo elevador até a Lua ⬆️' };
  if (zonaAlvo === 'earth') return { ...L.moonReturn.zone, curto: 'pelo foguete', dica: 'Para chegar lá, volte para a Terra pelo foguete 🌍' };
  return save.underUnlocked ? { ...L.elevatorMoon.zone, curto: 'pelo elevador', dica: 'Para chegar lá, desça pelo elevador da Cratera Gigante 🕳️' }
    : { ...L.secretSignal.zone, curto: 'pelo segredo', dica: 'Lunópolis é secreta: siga o ❓ Sinal Misterioso perto da base 🕵️' };
}
let seguindo = null;
// alvo da seta enquanto você segue um amigo (o amigo, ou o caminho até a zona dele)
function alvoAmigo() {
  if (!seguindo) return null;
  const r = remotes.get(seguindo);
  if (!r || modes.active || !net.connected) { seguindo = null; return null; }
  const zr = zoneOf(r.pos.x);
  if (zr === zoneOf(player.pos.x)) {
    if (Math.hypot(r.pos.x - player.pos.x, r.pos.z - player.pos.z) < 7) { toast(`Você encontrou ${r.name}! 👋`); sfx.success(); seguindo = null; return null; }
    return { x: r.pos.x, z: r.pos.z, nome: r.name };
  }
  const c = caminhoAte(zr);
  return { x: c.x, z: c.z, nome: `${r.name} (${c.curto})` };
}
function openAmigos() {
  if (!net.connected) { openPanel('<h2>👥 Amigos online</h2><p>Você está jogando sozinho agora. Para jogar com outras pessoas, volte ao menu principal e toque em <b>🌐 Live</b> ou <b>🔑 Com amigos</b>.</p>'); return; }
  if (mode === 'live' && !remotes.size) { openPanel(`<h2>👥 Quem está no ${esc(net.room)}</h2><p>Por enquanto só você está aqui. Quem entrar no Live vai aparecer nesta lista.</p>`); return; }
  if (!remotes.size) { openPanel(`<h2>👥 Amigos online</h2><p>Ainda não entrou ninguém na sua partida.</p><p>Passe o código <b style="letter-spacing:3px">${esc(net.room)}</b> para seus amigos!</p><div class="row"><button class="btn blue" id="invite2">🔑 Convidar amigos</button></div>`, (el) => { el.querySelector('#invite2').onclick = openInvite; }); return; }
  if (modes.active) {
    openPanel(`<h2>👥 Amigos online</h2><p class="small muted">Durante ${MODES[modes.active].icon} ${MODES[modes.active].name}, o lugar dos amigos fica escondido (senão a brincadeira perde a graça!).</p>
      ${[...remotes.values()].map((r) => `<div class="item amigo"><div class="ico">🧑</div><div class="t">${esc(r.name)}</div></div>`).join('')}`);
    return;
  }
  const aqui = ondeEsta(player.pos.x, player.pos.z), za = zoneOf(player.pos.x);
  const lista = [...remotes.values()].map((r) => {
    const o = ondeEsta(r.pos.x, r.pos.z), mesma = zoneOf(r.pos.x) === za, d = Math.hypot(r.pos.x - player.pos.x, r.pos.z - player.pos.z);
    const dist = mesma ? ' · ' + (d > 1000 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(d) + ' m') : '';
    const seg = seguindo === r.id;
    return `<div class="item amigo" style="margin:8px 0"><div class="ico">${o.icone}</div><div style="flex:1;min-width:0"><div class="t">${esc(r.name)}${r.veh ? ' 🚗' : ''}</div><div class="small">${o.texto}${dist}</div></div>
      <button class="btn ${seg ? '' : 'blue'}" data-seg="${esc(r.id)}">${seg ? 'Parar de seguir' : mesma ? '📍 Seguir' : '🧭 Caminho'}</button></div>`;
  }).join('');
  openPanel(`<h2>👥 ${mode === 'live' ? 'Quem está no ' + esc(net.room) : 'Onde estão os amigos'}</h2><p class="small muted">Você está ${aqui.texto}. Toque em <b>Seguir</b> e a seta no alto da tela aponta para o amigo. No minimapa eles são as bolinhas azuis com a primeira letra do nome; de longe, procure o facho de luz azul em cima de cada um.</p><div class="joblist">${lista}</div>`, (el) => {
    el.querySelectorAll('[data-seg]').forEach((b) => b.onclick = () => {
      const r = remotes.get(b.dataset.seg); if (!r) return;
      if (seguindo === r.id) { seguindo = null; toast('Você parou de seguir.'); closePanel(); return; }
      seguindo = r.id; closePanel();
      if (zoneOf(r.pos.x) === zoneOf(player.pos.x)) toast(`Seguindo ${r.name}: siga a seta 👥`);
      else toast(`${r.name} está ${NOME_ZONA[zoneOf(r.pos.x)].onde}. ${caminhoAte(zoneOf(r.pos.x)).dica}`);
    });
  });
}

// ---------------- Sem chat online ----------------
// Os jogadores só se veem (posição, veículos, buzina, visual); não existe texto entre eles.
addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && (panelOpen)) { closePanel(); e.preventDefault(); }
});

// ---------------- Online: remote players ----------------
function addRemote(p) {
  if (remotes.has(p.id) || p.id === net.id) return;
  const ch = new Character(p.look || {});
  ch.setName(p.name || '???', '#80deea');
  scene.add(ch.root);
  const feixe = new THREE.Mesh(FEIXE_GEO, FEIXE_MAT); feixe.visible = false; feixe.renderOrder = 5; ch.root.add(feixe);
  remotes.set(p.id, { id: p.id, name: p.name || '???', char: ch, pos: new THREE.Vector3(p.x || 0, p.y || 0, p.z || 0), tgt: new THREE.Vector3(p.x || 0, p.y || 0, p.z || 0), ry: 0, tRy: 0, mode: 'walk', sp: 0, veh: null, held: '', heldMesh: null, rr: [0, 0, 0], vel: new THREE.Vector3(), ragdoll: false, last: performance.now(), feixe, zona: null });
}
function removeRemote(id) {
  const r = remotes.get(id); if (!r) return;
  scene.remove(r.char.root); remotes.delete(id);
  if (seguindo === id) seguindo = null;
  for (const v of [...vehicles]) if (v.owner === id && v.tag !== 'parked') removeVehicle(v);
  for (const v of vehicles) if (v.remote && v.remote.by === id) { v.remote = null; v.driver = null; }
}
net.on('welcome', (m) => {
  for (const p of m.players) addRemote(p);
  if (typeof m.online === 'number') mostrarOnline(m.online);
  if (m.live) toast(m.players.length ? `Você entrou no ${m.room}! 🌐 Pessoas aqui: ${m.players.length + 1}` : `Você entrou no ${m.room}! 🌐 Quem chegar vai aparecer aqui.`);
  else toast(m.players.length ? `Você entrou na partida ${m.room}. Jogadores: ${m.players.length + 1}` : `Partida ${m.room} criada! Passe o código para seus amigos.`);
});
net.on('join', (m) => { addRemote(m); toast(`${m.name} entrou ${mode === 'live' ? 'no Live' : 'na cidade'} 👋`); if (mode !== 'live' || remotes.size < 6) sfx.chat(); });
net.on('on', (m) => mostrarOnline(m.n)); // quantas pessoas estão online agora (Live e salas com código)
net.on('fim', (m) => { mode = 'offline'; toast(m.msg); setTimeout(() => toast('Continuando Solo 🏠'), 1500); }); // o Live fechou por hoje
net.on('leave', (m) => { const r = remotes.get(m.id); if (r) toast(`${r.name} saiu.`); modes.onLeave(m.id); removeRemote(m.id); });
net.on('m', (m) => modes.onState(m));   // state of a mode, sent by whoever created the room
net.on('ma', (m) => modes.onAction(m)); // a friend's action in a mode (only the creator uses it)
net.on('look', (m) => { const r = remotes.get(m.id); if (r) r.char.setLook(m.look); });
net.on('s', (m) => {
  const r = remotes.get(m.id); if (!r) return;
  r.tgt.set(m.x, m.y, m.z); r.tRy = m.ry; r.mode = m.m; r.sp = m.sp; r.veh = m.v; r.rr = m.rr || [0, 0, 0]; r.last = performance.now();
  if (m.h !== r.held) {
    if (r.heldMesh) { r.char.root.remove(r.heldMesh); r.heldMesh = null; }
    r.held = m.h;
    if (m.h && PTYPES[m.h]) { r.heldMesh = makePropMesh(m.h); r.heldMesh.position.set(0, 1.25, 0.9); r.char.root.add(r.heldMesh); }
  }
  if (r.pos.distanceTo(r.tgt) > 40) r.pos.copy(r.tgt);
  if (m.vv) aplicarVeiculo({ n: m.vv[0], ty: m.vv[1], c: m.vv[2] ?? undefined, x: m.vv[3], y: m.vv[4], z: m.vv[5], ry: m.vv[6], p: m.vv[7], r: m.vv[8], s: m.vv[9], id: m.id });
});
function aplicarVeiculo(m) {
  let v = netVehicles.get(m.n);
  if (!v) {
    if (!VTYPES[m.ty]) return;
    v = spawnVehicle(m.ty, m.x, m.z, m.ry, { netId: m.n, color: m.c, owner: m.id });
  }
  if (v.driver === 'local') return; // conflict: we keep control
  if (v.ai) v.ai = null;
  v.remote = { x: m.x, y: m.y, z: m.z, ry: m.ry, pitch: m.p, roll: m.r, steer: m.s, by: m.id, t: performance.now() };
  v.driver = m.id;
}
net.on('v', aplicarVeiculo);
net.on('vdel', (m) => { const v = netVehicles.get(m.n); if (v && v.driver !== 'local') removeVehicle(v); });
net.on('honk', (m) => { const r = remotes.get(m.id); if (r && r.pos.distanceTo(player.pos) < 60) sfx.horn(); });
net.on('close', (ev) => {
  if (!started) return;
  for (const id of [...remotes.keys()]) removeRemote(id);
  for (const el of ['#online-pill', '#code-pill', '#online-total']) $(el).classList.add('hidden');
  if (mode === 'live') perdeuLive(ev.code);
  else if (mode === 'online') toast('Conexão perdida com o servidor. Continuando offline.');
});
// Live: se a conexão cair (internet, celular trocou de aplicativo), o jogo tenta voltar sozinho; senão, continua Solo.
let voltando = false;
function perdeuLive(code) {
  if (code === 4001) { mode = 'offline'; toast('Você abriu o Live em outra aba ou aparelho. Aqui o jogo continua Solo 🏠'); return; }
  toast('A conexão com o Live caiu. Tentando voltar... 🌐');
  voltarAoLive();
}
async function voltarAoLive() {
  if (voltando) return;
  voltando = true;
  const esperas = [1500, 3000, 6000, 12000, 20000, 30000];
  for (let n = 0; n < esperas.length && mode === 'live' && !net.connected; n++) {
    await new Promise((r) => setTimeout(r, esperas[n]));
    while (document.hidden && mode === 'live') await new Promise((r) => setTimeout(r, 1000)); // espera a aba voltar
    if (mode !== 'live' || net.connected) break;
    try {
      iniciarLive(await conectarLive(apelidoAtual));
    } catch (e) {
      if (e.fechado) { mode = 'offline'; toast(e.message); break; }
    }
  }
  voltando = false;
  if (mode === 'live' && !net.connected) { mode = 'offline'; toast('Sem conexão com o Live. Continuando Solo 🏠'); }
}

function updateRemotes(dt) {
  const now = performance.now();
  for (const r of remotes.values()) {
    const k = Math.min(1, dt * 10);
    const ox = r.pos.x, oz = r.pos.z;
    r.pos.lerp(r.tgt, k);
    r.vel.set((r.pos.x - ox) / Math.max(dt, 1e-3), 0, (r.pos.z - oz) / Math.max(dt, 1e-3));
    r.ry = angLerp(r.ry, r.tRy, k);
    const veh = r.veh ? netVehicles.get(r.veh) : null;
    const root = r.char.root;
    if (veh && (r.mode === 'drive' || r.mode === 'ride')) {
      veh.seatWorld(root.position); root.rotation.set(veh.pitch, veh.ry, veh.roll);
      r.char.spin.rotation.set(0, 0, 0);
      r.char.animate(dt, { mode: r.mode, steer: veh.steer });
    } else {
      root.position.copy(r.pos); root.rotation.set(0, r.ry, 0);
      if (r.mode === 'ragdoll') { r.char.spin.rotation.set(r.rr[0], r.rr[1], r.rr[2]); root.position.y -= 0.4; }
      else r.char.spin.rotation.set(0, 0, 0);
      r.char.animate(dt, { mode: r.mode, speed: r.sp, grounded: r.mode !== 'air', accel: 0 });
    }
    // farol e nome grande para achar o amigo de longe (desligados nos modos de brincadeira)
    const longe = root.position.distanceTo(player.pos), zr = zoneOf(r.pos.x), mesma = zr === zoneOf(player.pos.x);
    r.feixe.visible = !modes.active && mesma && longe > 35;
    if (r.char.nameSprite) { const k = modes.active ? 1 : clamp(longe / 30, 1, 5); r.char.nameSprite.scale.set(2.4 * k, 0.6 * k, 1); r.char.nameSprite.position.y = 2.55 + (k - 1) * 0.35; }
    if (r.zona && zr !== r.zona && !modes.active && (mode !== 'live' || seguindo === r.id)) toast(`${r.name} foi ${NOME_ZONA[zr].para} ${NOME_ZONA[zr].icone}`);
    r.zona = zr;
    if (now - r.last > 15000) removeRemote(r.id);
  }
  for (const v of vehicles) if (v.remote && now - v.remote.t > 1500) { v.remote = null; v.driver = null; v.vel.set(0, 0, 0); }
}

let sendT = 0, ultimoS = null, ultimoEnvio = 0;
function netSend(dt) {
  if (!net.connected) return;
  sendT += dt; if (sendT < (mode === 'live' ? 1 / 10 : 1 / 12)) return; sendT = 0;
  const v = player.vehicle;
  const m = player.ragdoll ? 'ragdoll' : v ? (v.def.style === 'bike' || v.def.style === 'boat' ? 'ride' : 'drive') : player.swimming ? 'swim' : !player.grounded ? 'air' : player.held ? 'hold' : player.spraying ? 'spray' : 'walk';
  const r = player.char.spin.rotation;
  const f2 = (n) => Math.round(n * 100) / 100;
  const st = { t: 's', x: f2(player.pos.x), y: f2(player.pos.y), z: f2(player.pos.z), ry: f2(player.ry), m, sp: f2(Math.hypot(player.vel.x, player.vel.z)), v: v ? v.netId : null, h: player.held && player.held.type ? player.held.type : '', rr: player.ragdoll ? [f2(r.x), f2(r.y), f2(r.z)] : undefined };
  if (mode === 'live') {
    // Live: o veículo vai junto da posição (uma mensagem só) e, parado, manda bem menos (gasta menos da cota do servidor)
    if (v) st.vv = [v.netId, v.type, v.color, f2(v.pos.x), f2(v.y), f2(v.pos.z), f2(v.ry), f2(v.pitch), f2(v.roll), f2(v.steer)];
    const agora = performance.now(), u = ultimoS;
    const parado = u && Math.abs(st.x - u.x) < 0.03 && Math.abs(st.z - u.z) < 0.03 && Math.abs(st.y - u.y) < 0.05 && Math.abs(st.ry - u.ry) < 0.02 && st.m === u.m && st.v === u.v && st.h === u.h;
    if (parado && agora - ultimoEnvio < (v ? 500 : 1000)) return;
    ultimoS = st; ultimoEnvio = agora;
    net.send(st);
    return;
  }
  net.send(st);
  if (v) net.send({ t: 'v', n: v.netId, ty: v.type, c: v.color, x: f2(v.pos.x), y: f2(v.y), z: f2(v.pos.z), ry: f2(v.ry), p: f2(v.pitch), r: f2(v.roll), s: f2(v.steer) });
}

// ---------------- Player <-> world interactions ----------------
player.onKnock = () => { if (player.held) player.release(false, G); sfx.bonk(); };

function nearestGrabbableNpc() {
  if (peds.disabled) return null;
  const f = player.forward();
  let best = null, bd = 2.2;
  for (const n of peds.list) {
    const a = n.actor; if (a.carriedBy) continue;
    const dx = a.pos.x - player.pos.x, dz = a.pos.z - player.pos.z, d = Math.hypot(dx, dz);
    if (d < bd && (d < 0.8 || (dx * f.x + dz * f.z) / d > 0.2) && Math.abs(a.pos.y - player.pos.y) < 1.5) { bd = d; best = n; }
  }
  return best;
}
// Tocar (ou clicar) em cima de uma porta: entra no prédio. Nos lugares pagos com a catraca fechada, abre a entrada.
let toqueIni = null;
canvas.addEventListener('pointerdown', (e) => { toqueIni = { x: e.clientX, y: e.clientY, t: performance.now() }; });
canvas.addEventListener('pointerup', (e) => {
  const a = toqueIni; toqueIni = null;
  if (!a || !started || panelOpen || player.vehicle || travel || lugares.sentado) return;
  if (Math.hypot(e.clientX - a.x, e.clientY - a.y) > 14 || performance.now() - a.t > 500) return; // foi arrastar a câmera
  const tx = input.locked ? innerWidth / 2 : e.clientX, ty = input.locked ? innerHeight / 2 : e.clientY;
  let melhor = null, md = Math.max(60, innerWidth * 0.07);
  for (const p of world.portas) {
    if (Math.abs(p.x - player.pos.x) > 40 || Math.abs(p.z - player.pos.z) > 40) continue;
    _v1.set(p.x, 1.6, p.z).project(camera);
    if (_v1.z > 1) continue; // atrás da câmera
    const d = Math.hypot((_v1.x + 1) / 2 * innerWidth - tx, (1 - _v1.y) / 2 * innerHeight - ty);
    if (d < md) { md = d; melhor = p; }
  }
  if (melhor) entrarPelaPorta(melhor);
});
function entrarPelaPorta(p) {
  const dentro = player.pos.z < p.z && player.pos.z > p.fundo && Math.abs(player.pos.x - p.x) < 30;
  if (dentro) { player.pos.set(p.x, 0.3, p.z + 2.5); player.vel.set(0, 0, 0); player.ry = 0; toast('🚪 Você saiu.'); sfx.door(); return; }
  const l = p.lugar && world.lugares[p.lugar];
  if (l && l.catraca && !l.catraca.aberta) {
    const st = stations.find((s) => s.kind === 'lugar' && s.acao === 'entrar' && s.lugar === p.lugar);
    if (st) { player.pos.set(st.loc.zone.x, 0.3, st.loc.zone.z); player.vel.set(0, 0, 0); useStation(st); }
    return;
  }
  player.pos.set(p.x, 0.3, p.z - 2.5); player.vel.set(0, 0, 0); player.ry = Math.PI;
  sfx.door(); toast('🚪 Você entrou!');
}
function stationHere() {
  for (const s of stations) if (!s.hidden && dist2(s.loc.zone.x, s.loc.zone.z, player.pos.x, player.pos.z) < (s.r ? s.r + 0.6 : 3.2)) return s;
  return null;
}
function useStation(s) {
  if (s.kind === 'job') openJob(s.job);
  else if (s.kind === 'shop') openShop('$');
  else if (s.kind === 'spaceshop') openShop('⭐');
  else if (s.kind === 'rocket') openRocket();
  else if (s.kind === 'missions') openMissoes();
  else if (s.kind === 'secret') openSecreta();
  else if (s.kind === 'elevator') openPanel(`<h2>${s.to === 'under' ? '⬇️ Elevador para Lunópolis' : '⬆️ Elevador para a Lua'}</h2><p>${s.to === 'under' ? 'Descer até Lunópolis, a cidade escondida embaixo do chão da Lua.' : 'Subir até a Cratera Gigante, na superfície da Lua.'}</p><div class="row"><button class="btn primary" id="go">${s.to === 'under' ? '⬇️ Descer' : '⬆️ Subir'}</button></div>`, (el) => { el.querySelector('#go').onclick = () => startElevator(s.to); });
  else if (s.kind === 'return') openPanel(`<h2>🌍 Voltar para a Terra</h2><p>O foguete está pronto para levar você de volta à Bento City.</p><div class="row"><button class="btn primary" id="go">🚀 Decolar</button></div>`, (el) => { el.querySelector('#go').onclick = () => startTravel('earth'); });
  else if (s.kind === 'dealer') openDealer();
  else if (s.kind === 'hangar') openHangar();
  else if (s.kind === 'home') openHome();
  else if (s.kind === 'lugar') lugares.use(s);
}

function handlePlayer(dt) {
  let prompt = '';
  const v = player.vehicle;
  const job = jobs.current;
  const sprayJob = job && job.canSpray && job.canSpray();
  player.spraying = false;
  if (input.pressed('KeyJ')) { if (modes.active) toast('Neste modo não tem empregos.'); else openJobsList(); }
  if (input.pressed('KeyM')) openMap();
  if (input.pressed('KeyO')) openAmigos();
  if (input.pressed('KeyV')) { if (modes.active && !MODES[modes.active].cars) toast('Neste modo não tem carros.'); else if (!modes.active) callFavorite(false); }
  if (input.pressed('Escape') && !panelOpen) openPause();
  if (panelOpen) return;
  if (modes.frozen) { $('#prompt').textContent = ''; return; }
  if (v) {
    const ax = input.axis();
    const ctl = { throttle: ax.y, steer: ax.x, handbrake: input.down('Space'), up: input.down('Space'), down: input.down('KeyQ') || input.down('ControlLeft') || input.down('KeyC') };
    v.ctl = ctl;
    v.seatWorld(player.pos);
    player.ry = v.ry;
    if (input.pressed('KeyE')) { exitVehicle(); }
    if (input.pressed('KeyH')) { sfx.horn(); net.send({ t: 'honk' }); for (const n of peds.list) if (n.actor.pos.distanceTo(player.pos) < 14 && n.actor.grounded) n.actor.vel.y = 6; }
    if (sprayJob && v === job.vehicle && (input.mouse.left || input.down('Mouse0'))) { player.spraying = true; emitWater(dt, true); }
    prompt = 'E: sair' + (sprayJob && v === job.vehicle ? ' · Clique: canhão de água' : '');
    if (v.def.air) prompt = v.def.style === 'heli' ? 'W/S frente/trás · A/D girar · Espaço subir · Q descer · E sair' : (v.grounded && (v.spd || 0) < v.def.stall ? 'W acelerar · com velocidade, Espaço decola · E sair' : 'W/S acelerador · A/D curva · Espaço subir · Q descer');
    sfx.setEngine(true, v.speed(), v.def.max);
  } else if (player.ragdoll) {
    player.updateRagdoll(dt, world);
    prompt = '';
  } else if (lugares.sentado) {
    prompt = lugares.aviso();
    if (input.pressed('KeyE') || input.pressed('KeyF')) lugares.levantar();
  } else {
    player.walk(dt, input, camYaw, world, sfx);
    // collide with vehicles (push out)
    for (const o of vehicles) {
      const lp = o.toLocal(player.pos.x, player.pos.z);
      const hw = o.def.wid / 2 + 0.4, hl = o.def.len / 2 + 0.4;
      if (Math.abs(lp.x) < hw && Math.abs(lp.z) < hl && player.pos.y < o.y + o.def.h && player.pos.y > o.y - 1) {
        // allow standing on top of big vehicles
        if (player.pos.y > o.y + o.def.h - 0.6) continue;
        const px = hw - Math.abs(lp.x), pz = hl - Math.abs(lp.z);
        const f = o.forwardVec(), lx = f.z, lz = -f.x;
        if (px < pz) { const s = Math.sign(lp.x) * px; player.pos.x += lx * s; player.pos.z += lz * s; }
        else { const s = Math.sign(lp.z) * pz; player.pos.x += f.x * s; player.pos.z += f.z * s; }
      }
    }
    const mp = modes.active ? modes.interact() : null;
    if (mp) prompt = mp;
    const st = mp ? null : stationHere();
    const nv = mp ? null : nearestVehicle();
    if (st) {
      prompt = `E ou ✋: ${st.label}`;
      if (input.pressed('KeyE') || input.pressed('KeyF')) useStation(st); // no celular, a mãozinha também entra nos lugares
    } else if (nv) {
      prompt = `E: entrar (${nv.def.name})`;
      if (input.pressed('KeyE')) enterVehicle(nv);
    }
    if (input.pressed('KeyQ')) { const f = player.forward(); player.knock(f.x * 3, 4, f.z * 3); }
    if (input.pressed('KeyR')) respawn();
    const grabKey = input.pressed('KeyF') || (!sprayJob && input.pressed('Mouse0'));
    if (mp || st) { /* the mode (or the place) is using E/F */ } else if (player.held) {
      prompt += (prompt ? ' · ' : '') + 'F: soltar · G: arremessar';
      if (grabKey) { player.release(false, G); sfx.grab(); }
      else if (input.pressed('KeyG') || input.pressed('Mouse2')) { player.release(true, G); sfx.throw(); }
    } else {
      const p = props.nearest(player.pos.x, player.pos.y, player.pos.z, Math.sin(player.ry), Math.cos(player.ry));
      const n = p ? null : nearestGrabbableNpc();
      if (p || n) {
        prompt += (prompt ? ' · ' : '') + `F: pegar ${p ? PTYPES[p.type].name.toLowerCase() : 'pessoa'}`;
        if (grabKey) { player.grab(p || n); sfx.grab(); }
      }
      if (sprayJob && (input.mouse.left || input.down('Mouse0'))) { player.spraying = true; emitWater(dt, false); }
    }
  }
  if (input.pressed('KeyH') && !v) sfx.horn();
  $('#prompt').textContent = prompt;
}

function emitWater(dt, fromTruck) {
  const cp = Math.cos(camPitch - 0.25), sp = Math.sin(camPitch - 0.25);
  const dx = Math.sin(camYaw) * cp, dy = -sp, dz = Math.cos(camYaw) * cp;
  let o;
  if (fromTruck) o = player.vehicle.toWorld(0, player.vehicle.def.h + 0.8, player.vehicle.def.len * 0.3, _v1);
  else { player.ry = angLerp(player.ry, camYaw, Math.min(1, dt * 15)); o = player.holdPoint(_v1); }
  const big = (jobs.current?.key === 'fire' || jobs.current?.key === 'gardener') && jobs.current.perk();
  water.material.size = big ? 0.8 : 0.35;
  for (let k = 0; k < (big ? 12 : 6); k++) {
    const p = wp[wpi]; wpi = (wpi + 1) % MAXP;
    const s = (big ? 34 : 24) + Math.random() * 4;
    p.x = o.x; p.y = o.y; p.z = o.z;
    p.vx = dx * s + (Math.random() - 0.5) * 1.5; p.vy = dy * s + 2 + (Math.random() - 0.5) * 1.5; p.vz = dz * s + (Math.random() - 0.5) * 1.5;
    p.life = 1.6;
  }
}
function updateWater(dt) {
  const job = jobs.current;
  for (let i = 0; i < MAXP; i++) {
    const p = wp[i];
    if (p.life > 0) {
      p.life -= dt; p.vy -= 14 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (job && job.waterHit && job.waterHit(p.x, p.y, p.z)) p.life = 0;
      if (p.y < 0 || world.pointBlocked(p.x, p.y, p.z)) p.life = 0;
      if (i % 4 === 0) for (const n of peds.list) { const a = n.actor; if (Math.abs(a.pos.x - p.x) < 0.6 && Math.abs(a.pos.z - p.z) < 0.6 && p.y - a.pos.y < 1.8 && p.y > a.pos.y) { a.vel.x += p.vx * 0.05; a.vel.z += p.vz * 0.05; if (Math.random() < 0.02) a.knock(p.vx * 0.2, 2, p.vz * 0.2); } }
      if (p.life <= 0) p.y = -100;
    }
    wpos[i * 3] = p.x; wpos[i * 3 + 1] = p.y; wpos[i * 3 + 2] = p.z;
  }
  waterGeo.attributes.position.needsUpdate = true;
}

function vehicleHits() {
  const actors = [];
  if (!player.vehicle) actors.push(player);
  for (const n of peds.list) if (!n.actor.carriedBy && n.char.root.visible) actors.push(n.actor);
  for (const a of modes.actors()) actors.push(a);
  for (const v of vehicles) {
    const sp = Math.hypot(v.vel.x, v.vel.z);
    if (sp < 3) continue;
    for (const a of actors) {
      if (Math.abs(a.pos.x - v.pos.x) > 8 || Math.abs(a.pos.z - v.pos.z) > 8) continue;
      const lp = v.toLocal(a.pos.x, a.pos.z);
      if (Math.abs(lp.x) < v.def.wid / 2 + 0.45 && Math.abs(lp.z) < v.def.len / 2 + 0.45 && a.pos.y < v.y + v.def.h && a.pos.y > v.y - 1) {
        if (a.ragdoll && a.ragT < 0.4) continue;
        a.knock(v.vel.x * 1.1, 5 + sp * 0.3, v.vel.z * 1.1, 10);
        if (v.driver === 'local' && a !== player && !a.remote) policia.crime('atropelar');
        if (a === player || v.driver === 'local') { sfx.bonk(); shake = 0.4; }
        v.vel.multiplyScalar(0.92);
      }
    }
  }
}

function updateGifts(dt, t) {
  if (modes.active) return;
  for (let i = giftMeshes.length - 1; i >= 0; i--) {
    const g = giftMeshes[i];
    g.rotation.y += dt * 1.5; g.position.y += Math.sin(t * 2 + i) * 0.004;
    if (Math.abs(g.position.x - player.pos.x) < 1.8 && Math.abs(g.position.z - player.pos.z) < 1.8 && Math.abs(g.position.y - 1 - player.pos.y) < 2.5) {
      scene.remove(g); giftMeshes.splice(i, 1); save.gifts.push(g.userData.i);
      pay(25, `Presente encontrado! 🎁 (${save.gifts.length}/${world.gifts.length})`, true);
    }
  }
}

// ---------------- HUD ----------------
let shownMoney = save.money;
function updateHud(dt) {
  shownMoney += (save.money - shownMoney) * Math.min(1, dt * 6);
  if (Math.abs(save.money - shownMoney) < 1) shownMoney = save.money;
  $('#money').textContent = '$ ' + Math.round(shownMoney);
  $('#stars').textContent = '⭐ ' + save.stars;
  const h = Math.floor(world.time), m = Math.floor((world.time % 1) * 60);
  $('#clock').textContent = `${world.isNight() ? '🌙' : '☀️'} ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  const job = jobs.current;
  if (job) {
    $('#jobpanel').classList.remove('hidden');
    $('#job-title').textContent = `${job.def.icon} ${job.def.name}`;
    $('#job-obj').textContent = job.objective;
    if (!job.def.hidden) {
      const pi = progressInfo(job.key, save.jobXP[job.key] || 0);
      $('#job-level').textContent = pi.text; $('#job-bar').style.width = Math.round(pi.frac * 100) + '%';
      $('#job-career').classList.remove('hidden');
    } else $('#job-career').classList.add('hidden');
    const tm = $('#job-timer');
    if (job.timer != null) { const s = Math.max(0, Math.ceil(job.timer)); tm.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; tm.classList.toggle('late', s <= 10); }
    else tm.textContent = '';
  } else if (!modes.active) $('#jobpanel').classList.add('hidden');
  const amigo = alvoAmigo();
  $('#online-pill').classList.toggle('seguindo', !!amigo);
  const tgt = amigo || job?.target || modes.target || waypoint;
  if (tgt) {
    const dx = tgt.x - player.pos.x, dz = tgt.z - player.pos.z, d = Math.hypot(dx, dz);
    if (!amigo && !job?.target && waypoint && d < 8) { waypoint = null; toast('Você chegou! 📍'); }
    $('#compass').classList.remove('hidden');
    const rel = wrapAngle(Math.atan2(dx, dz) - camYaw);
    $('#arrow').style.transform = `rotate(${-rel}rad)`;
    $('#compass-dist').textContent = (amigo ? `👥 ${amigo.nome} · ` : '') + (d > 1000 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(d) + ' m');
  } else $('#compass').classList.add('hidden');
  const v = player.vehicle;
  $('#speedo').classList.toggle('hidden', !v);
  if (v) {
    $('#speed').textContent = Math.round((v.def.air && v.def.style !== 'heli' ? v.spd || 0 : Math.abs(v.speed())) * 3.6);
    const alt = $('#alt');
    alt.classList.toggle('hidden', !v.def.air);
    if (v.def.air) alt.textContent = `⬆ ${Math.max(0, Math.round(v.y))} m` + (v.def.style !== 'heli' ? ` · motor ${Math.round((v.throttle || 0) * 100)}%` + ((v.spd || 0) < v.def.stall && !v.grounded ? ' · ⚠ ESTOL' : '') : '');
  }
  $('#online-count').textContent = remotes.size + 1;
}

// ---------------- Main loop ----------------
let started = false, mode = 'offline', last = performance.now(), elapsed = 0, hudT = 0;
let cullT = 0;
const _seat = new THREE.Vector3();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; elapsed += dt;
  if (started && travel) {
    updateTravel(dt);
    for (const v of vehicles) if (v.ai) v.update(dt, v.ai.control(dt, vehicles), world);
    peds.update(dt, camera.position, null);
    updateRemotes(dt);
  } else if (started) {
    if (elevador) updateElevator(dt);
    handlePlayer(dt);
    // vehicles
    const obstacles = [...vehicles];
    if (!player.vehicle) obstacles.push(player);
    for (const r of remotes.values()) if (!r.veh) obstacles.push(r);
    for (const v of vehicles) {
      let ctl = null;
      // carros longe (outra cidade, Lua, Lunópolis) ficam parados até a pessoa chegar perto: o jogo fica mais leve
      const longe = v.driver !== 'local' && !v.remote && (Math.abs(v.pos.x - player.pos.x) > 650 || Math.abs(v.pos.z - player.pos.z) > 650);
      if (longe) { v.mesh.visible = false; continue; }
      if (v.driver === 'local') ctl = panelOpen ? { throttle: 0, steer: 0, handbrake: true } : v.ctl;
      else if (v.ai) ctl = v.ai.control(dt, obstacles);
      v.update(dt, ctl, world);
      v.mesh.visible = v.driver === 'local' || Math.abs(v.pos.x - camera.position.x) + Math.abs(v.pos.z - camera.position.z) < 380;
    }
    collideVehicles(vehicles);
    vehicleHits();
    // bater de propósito num carro com motorista (ou numa viatura) também é crime
    if (player.vehicle && !player.vehicle.def.air && Math.abs(player.vehicle.speed()) > 9) {
      const pv = player.vehicle;
      for (const o of vehicles) if (o !== pv && o.ai && Math.hypot(o.pos.x - pv.pos.x, o.pos.z - pv.pos.z) < (o.def.len + pv.def.len) * 0.45) { policia.crime('bater'); break; }
    }
    if (player.vehicle) {
      const v = player.vehicle;
      v.seatWorld(_seat); player.pos.copy(_seat);
      player.char.root.position.copy(_seat);
      player.char.root.rotation.set(v.pitch, v.ry, v.roll);
      player.char.spin.rotation.set(0, 0, 0);
      player.char.animate(dt, { mode: v.def.style === 'bike' || v.def.style === 'boat' ? 'ride' : 'drive', steer: v.steer });
      const night = world.daylight() < 0.5;
      headlight.intensity = night ? 60 : 0;
      if (night) { v.toWorld(0, 1, v.def.len / 2, headlight.position); v.toWorld(0, -1, v.def.len / 2 + 15, headlight.target.position); }
    } else {
      player.syncMesh();
      player.char.root.rotation.x = 0; player.char.root.rotation.z = 0;
      const sp = Math.hypot(player.vel.x, player.vel.z);
      const mode2 = player.ragdoll ? 'ragdoll' : lugares.sentado ? 'drive' : player.swimming ? 'swim' : player.held ? 'hold' : player.spraying ? 'spray' : lugares.dancando ? 'dance' : 'walk';
      player.char.animate(dt, { speed: sp, grounded: player.grounded || player.swimming, accel: player.lastAccel * 0.05, turn: player.turn, mode: mode2, aimPitch: -camPitch * 0.6, jet: player.jetting });
    }
    player.updateHeld();
    const actorsForProps = [player.vehicle ? null : player, ...peds.list.slice(0, 60).map((n) => n.actor)];
    props.update(dt, actorsForProps, vehicles);
    if (!peds.disabled) peds.update(dt, camera.position, player);
    jobs.update(dt, elapsed);
    modes.update(dt);
    lugares.update(dt);
    policia.update(dt);
    // anéis e etiquetas dos lugares só aparecem de perto (são mais de 150: de longe ficariam pesados)
    if (performance.now() - cullT > 400) {
      cullT = performance.now();
      for (const s of stations) if (s.kind === 'lugar') { const ver = !s.hidden && Math.abs(s.loc.zone.x - player.pos.x) < 110 && Math.abs(s.loc.zone.z - player.pos.z) < 110; if (s.meshes[0].visible !== ver) for (const m of s.meshes) m.visible = ver; }
    }
    updateWater(dt);
    updateSkyPlanes(dt);
    updateGifts(dt, elapsed);
    updateRemotes(dt);
    netSend(dt);
    hudT += dt;
    if (hudT > 0.05) { updateHud(hudT); drawMinimap(); hudT = 0; }
    if (!lugares.camera(camera)) updateCamera(dt);
    if (fotoCam) { camera.position.set(...fotoCam.pos); camera.lookAt(...fotoCam.olha); if (camera.fov !== 62) { camera.fov = 62; camera.updateProjectionMatrix(); } }
  } else {
    if (menuChar) {
      // menu: the saved character, shown beside the menu card
      const f = player.forward(), a = Math.sin(elapsed * 0.4) * 0.25;
      const cx = Math.sin(player.ry + a), cz = Math.cos(player.ry + a);
      camera.position.set(player.pos.x + cx * 4.4, player.pos.y + 1.6, player.pos.z + cz * 4.4);
      const portrait = innerWidth < innerHeight;
      const side = portrait ? 0 : innerWidth / innerHeight > 1.7 ? 1.7 : 1.3;
      camera.lookAt(player.pos.x + f.z * side, player.pos.y + (portrait ? 0.1 : 1.0), player.pos.z - f.x * side);
      player.syncMesh();
      player.char.animate(dt, { speed: 0, grounded: true, mode: 'walk' });
    } else {
      // menu: slow orbit around the plaza
      const s = world.locations.spawn;
      camera.position.set(s.x + Math.sin(elapsed * 0.1) * 120, 70, s.z + Math.cos(elapsed * 0.1) * 120);
      camera.lookAt(s.x, 10, s.z);
    }
    for (const v of vehicles) if (v.ai) v.update(dt, v.ai.control(dt, vehicles), world);
    collideVehicles(vehicles);
    updateSkyPlanes(dt);
    peds.update(dt, camera.position, null);
  }
  if (mode === 'live') world.time = horaLive(); // no Live o dia e a noite são iguais para todo mundo
  world.update(dt, started ? (travel && !travel.done ? travel.rocket.position : player.pos) : world.locations.spawn);
  input.endFrame();
  renderer.render(scene, camera);
}

// ---------------- Modes (Infiltrados, Esconde-esconde, Pega-pega) ----------------
const modes = new ModeManager({
  scene, world, player, input, sfx, save, esc, toast,
  openPanel: (...a) => openPanel(...a), closePanel: () => closePanel(), panelOpen: () => panelOpen,
  exitVehicle: () => exitVehicle(), returnPoint: modeRocket,
  darken: (o) => { $('#fade').style.opacity = o; },
  net, isHost: () => criouSala,
  myName: () => ((mode === 'online' || mode === 'live') && apelidoAtual) || save.name || 'Você',
  remotes: () => [...remotes.values()],
  remoteChar: (id) => remotes.get(id)?.char || null,
  remoteName: (id) => remotes.get(id)?.name || null,
  prepareWorld: (key) => prepareModeWorld(key),
});
let gameMode = MODES[save.lastMode] ? save.lastMode : 'cidade';
let criouSala = false;
// A mode happens in the city centre with no jobs, people, missions or gifts (and no cars in hide-and-seek / tag)
function prepareModeWorld(key) {
  if (jobs.current) jobs.quit(true);
  peds.disabled = true;
  for (const n of peds.list) n.char.root.visible = false;
  for (const v of [...vehicles]) if (v.ai || !MODES[key].cars) removeVehicle(v);
  for (const g of giftMeshes) g.visible = false;
  for (const s of stations) {
    const show = s.modeOnly || s.kind === 'return';
    s.hidden = !show; for (const m of s.meshes) m.visible = show;
  }
  if (!MODES[key].cars) $('#callcar').classList.add('hidden');
  waypoint = null;
}
function updateModeButton() {
  const m = MODES[gameMode];
  $('#btn-mode').textContent = `🎮 Modo: ${m.icon} ${m.name}`;
  const special = gameMode !== 'cidade';
  $('#mode-note').classList.toggle('hidden', !special);
}
function showModes() {
  const el = $('#mode-list');
  el.innerHTML = Object.entries(MODES).map(([k, m]) => `<button class="mode-opt ${k === gameMode ? 'on' : ''}" data-mode="${k}"><span class="mi">${m.icon}</span><span><b>${m.name}</b><br><span class="small">${m.desc}</span></span></button>`).join('');
  el.classList.toggle('hidden');
  el.querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => { gameMode = b.dataset.mode; save.lastMode = gameMode; persist(); updateModeButton(); el.classList.add('hidden'); });
}

// ---------------- Main menu: create / keep / reset the character ----------------
let menuChar = true;
let lookBeforeEdit = null;
$('#name-input').value = save.name || '';
$('#loading').textContent = 'Cidade pronta! 🏙️';
function creatorSwatches() {
  for (const [f, colors] of [['shirt', CLOTH], ['pants', CLOTH], ['skin', SKINS]]) {
    const el = $('#sw-' + f);
    el.innerHTML = colors.map((c) => `<div class="sw ${save.look[f] === c ? 'on' : ''}" data-f="${f}" data-c="${c}" style="background:${hex(c)}"></div>`).join('');
    el.querySelectorAll('.sw').forEach((sw) => sw.onclick = () => { save.look[f] = +sw.dataset.c; player.char.setLook(save.look); creatorSwatches(); });
  }
}
function showCreator(editing) {
  lookBeforeEdit = editing ? { ...save.look } : null;
  $('#profile').classList.add('hidden'); $('#creator').classList.remove('hidden');
  $('#creator-title').textContent = editing ? 'Mudar visual' : 'Crie seu personagem';
  $('#btn-char-ok').textContent = editing ? '💾 Salvar' : '✅ Criar personagem';
  $('#btn-char-back').classList.toggle('hidden', !editing);
  $('#name-input').value = save.name || '';
  creatorSwatches();
}
function showProfile() {
  $('#creator').classList.add('hidden'); $('#profile').classList.remove('hidden'); $('#reset-confirm').classList.add('hidden');
  $('#profile-name').textContent = save.name || 'Jogador';
  const lv = Object.values(save.jobXP || {}).reduce((m, x) => Math.max(m, levelOf(x)), 0);
  $('#profile-stats').textContent = `💰 $${save.money} · ⭐ ${save.stars} · ${LEVELS[lv].icon} melhor cargo: ${LEVELS[lv].name} · 🎁 ${save.gifts.length}/${world.gifts.length}`;
}
$('#menu').classList.add('side');
if (save.created) showProfile(); else showCreator(false);
$('#btn-mode').onclick = showModes;
updateModeButton();
$('#btn-char-ok').onclick = () => {
  save.name = ($('#name-input').value || '').trim().slice(0, 16) || 'Jogador' + Math.floor(Math.random() * 900 + 100);
  save.created = true; persist();
  if (!lookBeforeEdit) toast(`Personagem criado: ${save.name}! 🎉`);
  showProfile();
};
$('#btn-char-back').onclick = () => { if (lookBeforeEdit) { save.look = lookBeforeEdit; player.char.setLook(save.look); } showProfile(); };
$('#btn-edit-char').onclick = () => showCreator(true);
$('#btn-reset-char').onclick = () => $('#reset-confirm').classList.toggle('hidden');
$('#btn-reset-no').onclick = () => $('#reset-confirm').classList.add('hidden');
$('#btn-reset-yes').onclick = () => {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* sem armazenamento */ }
  location.reload();
};

function startGame(m, nomeOnline) {
  // Online: o nome é o apelido da conta e não substitui o nome salvo do jogo offline.
  const nome = nomeOnline || ($('#name-input').value || '').trim().slice(0, 16) || 'Jogador' + Math.floor(Math.random() * 900 + 100);
  if (!nomeOnline) { save.name = nome; persist(); }
  mode = m; started = true; menuChar = false; $('#menu').classList.remove('side');
  evento('jogo_iniciado', { modo: m });
  sfx.init();
  $('#menu').classList.add('hidden'); $('#hud').classList.remove('hidden');
  if (input.isTouch) $('#touch').style.display = 'block';
  camTarget.copy(player.pos);
  player.hasJetpack = save.look.back === 'jetpack';
  // Online: whoever created the room chooses the mode; the others follow it when its state arrives
  if (gameMode !== 'cidade' && (m === 'offline' || criouSala)) { prepareModeWorld(gameMode); modes.start(gameMode); return; }
  if (m === 'live' && gameMode !== 'cidade') setTimeout(() => toast('No Live é sempre cidade livre. As brincadeiras ficam no Solo e no Com amigos.'), 6000);
  toast(`Bem-vindo(a) a Bento City, ${nome}! 🏙️ A estrada a leste leva até Queres City.`);
  setTimeout(() => toast('Aperte J para ver os empregos · M para o mapa'), 1500);
  if (!save.stats.tutorial) { setTimeout(() => toast('Dica: há 40 presentes 🎁 escondidos pela cidade!'), 4500); save.stats.tutorial = 1; }
}

// ---------------- Online (queres.games) ----------------
// Usa a conta do site (o nome na cidade é o apelido) e as salas do Cloudflare. Quem tem o código entra na mesma cidade.
// Em testes locais dá para apontar para outro servidor: ?online=ws://localhost:8787/online/bento-city
function onlineBase() {
  const q = new URLSearchParams(location.search).get('online');
  if (q && /^wss?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(q)) return q.replace(/\/$/, '');
  return `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/online/bento-city`;
}
const httpDe = (u) => u.replace(/^ws/, 'http');
// Conta do site dentro do painel online: quem não entrou vê ali mesmo as telas de criar conta / entrar
// (o fluxo oficial do queres.games, QGConta.montar). Quem já entrou vê "Você está como ___".
let apelidoAtual = null;
async function atualizarConta() {
  const area = $('#conta-area'), acoes = $('#online-acoes');
  acoes.classList.add('hidden');
  if (!window.QGConta) { area.innerHTML = '<p class="small muted">O modo online só funciona no site queres.games.</p>'; return null; }
  area.innerHTML = '<p class="small muted">Verificando sua conta...</p>';
  let eu = null;
  try { eu = await window.QGConta.me(); } catch (e) { eu = null; }
  if (!eu) { area.innerHTML = '<p class="small muted">Não consegui falar com o servidor de contas. Confira a internet e tente de novo.</p>'; return null; }
  if (eu.logado) {
    apelidoAtual = eu.apelido;
    area.innerHTML = `<div class="conta-logada"><span>Você está como <b>${esc(eu.apelido)}</b></span><button type="button" id="btn-conta">minha conta</button></div>`;
    $('#btn-conta').onclick = async () => { await window.QGConta.perfil(); atualizarConta(); };
    if (painelPara === 'live') { if (querLive) { querLive = false; $('#online-panel').classList.add('hidden'); setTimeout(entrarLive, 0); } }
    else acoes.classList.remove('hidden');
    return eu.apelido;
  }
  apelidoAtual = null;
  area.innerHTML = '<p class="small"><b>Para jogar ' + (painelPara === 'live' ? 'no Live' : 'online') + ', entre na sua conta do queres.games.</b><br><span class="muted">Seu nome na cidade vai ser o apelido da conta.</span></p><div class="conta-box"></div>';
  window.QGConta.montar(area.querySelector('.conta-box'), {
    aba: 'criar',
    rotuloFechar: 'Voltar',
    aoConcluir: () => atualizarConta(),
    aoFechar: () => { $('#online-panel').classList.add('hidden'); },
  });
  return null;
}
if (window.QGConta && window.QGConta.aoMudar) {
  // Enquanto as telas de conta estão no painel, quem avisa é o aoConcluir (senão a tela "Conta criada!" com o código sumiria).
  window.QGConta.aoMudar(() => {
    if ($('#online-panel').classList.contains('hidden') || $('#conta-area .conta-box')) return;
    atualizarConta();
  });
}
async function connectOnline(opts) {
  const status = (t) => { $('#net-status').textContent = t; };
  if (!window.QGConta) { status('O modo online só funciona no site queres.games.'); return; }
  const apelido = apelidoAtual || (await atualizarConta());
  if (!apelido) { status('Entre na sua conta (acima) para jogar online.'); return; }
  const base = onlineBase();
  try {
    let codigo = opts.room;
    if (opts.mode === 'create') {
      status('Criando partida...');
      const r = await fetch(httpDe(base) + '/nova', { method: 'POST', credentials: 'include' });
      if (r.status === 401) throw new Error('Sua conta saiu. Entre de novo para jogar online.');
      if (!r.ok) throw new Error('Não consegui criar a partida agora. Tente de novo.');
      codigo = (await r.json()).codigo;
    } else status(`Entrando na partida ${codigo}...`);
    criouSala = opts.mode === 'create';
    await net.connect(`${base}/sala/${codigo}?modo=${opts.mode === 'create' ? 'criar' : 'entrar'}`, { mode: opts.mode, room: codigo }, apelido, save.look);
    $('#online-pill').classList.remove('hidden');
    $('#code-pill').classList.remove('hidden'); $('#code-text').textContent = net.room;
    startGame('online', apelido);
    if (opts.mode === 'create') setTimeout(openInvite, 600);
  } catch (e) {
    status('❌ ' + e.message);
  }
}

// ---------------- Live: mundo sempre aberto (queres.games) ----------------
// Qualquer pessoa com conta entra, sem código, num mundo com até 24 pessoas (o servidor enche o Live 1 antes de abrir o 2).
// É a cidade normal, com os mesmos carros e pessoas. O dia é o mesmo para todos (relógio do servidor).
let painelPara = 'amigos'; // o painel da conta foi aberto para o Live ou para o Com amigos
let querLive = false; // tocou em Live e foi entrar na conta: depois do login, entra sozinho
let liveOffset = 0; // relógio do servidor - relógio do aparelho
let onlineTotal = null;
const DIA_LIVE_S = 14 * 60; // um dia do jogo dura 14 minutos
function horaLive() { const t = (Date.now() + liveOffset) / 1000; return ((t % DIA_LIVE_S) / DIA_LIVE_S) * 24; }
function mostrarOnline(n) {
  onlineTotal = n;
  const el = $('#online-total');
  el.querySelector('b').textContent = n;
  el.title = `${n} ${n === 1 ? 'pessoa jogando' : 'pessoas jogando'} online agora`;
  el.classList.toggle('hidden', !net.connected);
}
async function conectarLive(apelido) {
  for (let k = 0; ; k++) {
    try { return await net.connect(`${onlineBase()}/live`, { mode: 'live' }, apelido, save.look); }
    catch (e) { if (!e.cheio || k >= 3) throw e; await new Promise((r) => setTimeout(r, 400)); } // mundo cheio: o servidor escolhe outro
  }
}
function iniciarLive(m) {
  liveOffset = (m.agora || Date.now()) - Date.now();
  $('#online-pill').classList.remove('hidden');
  $('#code-pill').classList.add('hidden');
  if (onlineTotal != null) $('#online-total').classList.remove('hidden');
}
async function entrarLive() {
  const status = (t) => { $('#live-status').textContent = t; };
  if (!window.QGConta) { status('O Live só funciona no site queres.games. Por aqui, jogue Solo 🏠'); return; }
  painelPara = 'live';
  if (!apelidoAtual) {
    $('#online-panel').classList.remove('hidden');
    const ap = await atualizarConta();
    if (!ap) { querLive = true; status('Entre na sua conta para jogar no Live 👇'); return; }
    $('#online-panel').classList.add('hidden');
  }
  querLive = false;
  status('Entrando no Live... 🌐');
  try {
    const m = await conectarLive(apelidoAtual);
    criouSala = false;
    iniciarLive(m);
    status('');
    startGame('live', apelidoAtual);
  } catch (e) {
    status('❌ ' + e.message);
  }
}
// Na tela inicial: quantas pessoas estão online agora
async function totalNoMenu() {
  const el = $('#live-total');
  if (started || !(window.QGConta || /[?&]online=/.test(location.search))) return;
  let j = null;
  try { const r = await fetch(httpDe(onlineBase()) + '/total', { cache: 'no-store' }); if (r.ok) j = await r.json(); } catch (e) { j = null; }
  if (!j || typeof j.online !== 'number') { el.classList.add('hidden'); return; } // servidor fora do ar: some
  el.textContent = j.online === 0 ? 'Ninguém online agora. Entre e seja o primeiro! 🌐' : `🟢 ${j.online} ${j.online === 1 ? 'pessoa' : 'pessoas'} online agora`;
  el.classList.remove('hidden');
}
totalNoMenu();
setInterval(() => { if (!started && !document.hidden) totalNoMenu(); }, 60000);
function openInvite() {
  const link = location.origin + location.pathname;
  if (mode === 'live') {
    openPanel(`<h2>📣 Chame seus amigos para o Live</h2>
      <ol class="small"><li>Eles abrem <span class="addr">${esc(link)}</span> no navegador.</li><li>Entram na conta deles do queres.games.</li><li>Tocam em <b>🌐 Live</b>.</li></ol>
      <p class="small muted">Cada mundo do Live tem até 24 pessoas. Se o seu encher, seu amigo pode cair em outro. Para jogarem juntos com certeza, usem <b>🔑 Com amigos</b> (com código).</p>
      <div class="row"><button class="btn" id="closeinv">Jogar</button></div>`, (el) => { el.querySelector('#closeinv').onclick = closePanel; });
    return;
  }
  openPanel(`<h2>🔑 Convide seus amigos</h2>
    <p>Código da partida:</p><div class="bigcode">${esc(net.room)}</div>
    <p><b>Como seu amigo entra:</b></p>
    <ol class="small">
      <li>Abre <span class="addr">${esc(link)}</span> no navegador.</li>
      <li>Entra na conta dele do queres.games.</li>
      <li>Clica em <b>🔑 Com amigos</b>, digita o código <b>${esc(net.room)}</b> e toca em <b>Entrar</b>.</li>
    </ol>
    <p class="small muted">Não existe chat: vocês se veem na cidade, com os apelidos das contas.</p>
    <div class="row"><button class="btn primary" id="copycode">📋 Copiar convite</button><button class="btn" id="closeinv">Jogar</button></div>`, (el) => {
    el.querySelector('#closeinv').onclick = closePanel;
    el.querySelector('#copycode').onclick = async () => {
      const txt = `Vem jogar Bento City comigo! Abra ${link}, entre na sua conta, toque em Com amigos e use o código ${net.room}`;
      try { await navigator.clipboard.writeText(txt); toast('Convite copiado! 📋'); } catch (e) { toast('Código: ' + net.room); }
    };
  });
}
$('#code-pill').onclick = (e) => { e.stopPropagation(); openInvite(); };
$('#online-pill').onclick = (e) => { e.stopPropagation(); openAmigos(); };

$('#btn-offline').onclick = () => startGame('offline');
$('#btn-live').onclick = () => entrarLive();
$('#btn-online').onclick = () => {
  painelPara = 'amigos'; querLive = false; $('#live-status').textContent = '';
  const painel = $('#online-panel');
  if (!painel.classList.contains('hidden') && $('#online-acoes').classList.contains('hidden') && apelidoAtual) { atualizarConta(); return; }
  painel.classList.toggle('hidden');
  $('#net-status').textContent = '';
  if (!painel.classList.contains('hidden')) atualizarConta();
};
$('#btn-create').onclick = () => connectOnline({ mode: 'create' });
$('#btn-join').onclick = () => {
  const code = $('#code-input').value.trim().toUpperCase();
  if (code.length !== 4) { $('#net-status').textContent = 'Digite o código de 4 letras que seu amigo recebeu.'; $('#code-input').focus(); return; }
  connectOnline({ mode: 'join', room: code });
};
$('#code-input').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
$('#code-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#btn-join').click(); });
// Block keyboard shortcuts from reaching the game while typing in the menu
for (const el of document.querySelectorAll('#menu input')) el.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') $('#btn-live').focus(); });

// ---------------- Modo de fotos (?fotos=<cena>) ----------------
// Usado pelo aprovador de texturas (.claude/agents/aprovador-texturas.md): começa o jogo sozinho, sem HUD,
// com a câmera parada num lugar e numa hora sempre iguais.
let fotoCam = null;
const G2 = { MX, MZ, UX, QX };
const CENAS_FOTOS = {
  'bento-rua': { pos: [6, 2.2, 62], olha: [-2, 9, -70], hora: 12, d: 'Rua do centro de Bento City: prédios de vidro, concreto e tijolo, vitrines no térreo, calçada de placas, faixa de pedestre e asfalto.' },
  'bento-alto': { pos: [230, 150, 270], olha: [0, 0, 0], hora: 11, d: 'Bento City do alto: telhados com caixas d’água, praça, parque, ruas e o campo em volta.' },
  'bento-casas': { pos: [-296, 2.4, 92], olha: [-336, 3, 38], hora: 10, d: 'Bairro de casas: paredes com janelas e venezianas, telhados de telha, portas, cerca viva e grama.' },
  'praca': { pos: [37, 7, 80], olha: [37, 1, 37], hora: 12, d: 'Praça de Bento City: piso de pedra portuguesa com ondas, chafariz, árvores.' },
  'queres-rua': { pos: [G2.QX + 6, 2.2, 62], olha: [G2.QX - 2, 9, -70], hora: 15, d: 'Centro de Queres City: prédios novos, calçada de pedra portuguesa e ruas.' },
  'queres-alto': { pos: [G2.QX + 230, 150, 270], olha: [G2.QX, 0, 0], hora: 15, d: 'Queres City do alto: estádio, roda-gigante, obra com guindaste, mercado e casas coloniais.' },
  'prefeitura': { pos: [G2.QX + 37, 4, 66], olha: [G2.QX + 37, 13, 8], hora: 16, d: 'Prefeitura com torre do relógio (mostra a hora do jogo), chafariz de dois andares e pedra portuguesa.' },
  'estadio': { pos: [G2.QX + 259, 22, 14], olha: [G2.QX + 259, 0, -37], hora: 14, d: 'Estádio Queres: gramado listrado com as linhas, gols, arquibancadas coloridas e torres de luz.' },
  'estrada': { pos: [520, 3.2, 12], olha: [800, 2, -6], hora: 9, d: 'Estrada entre as cidades: asfalto com faixa amarela dupla, guard-rail, acostamento, postes, placas verdes, o Pão de Açúcar e florestas.' },
  'fazenda': { pos: [600, 14, -34], olha: [645, 2, -130], hora: 9, d: 'Fazenda: terra arada, abóboras, celeiro vermelho, silo, fardos de feno e cerca de madeira.' },
  'praia': { pos: [G2.QX + 150, 4, 404], olha: [G2.QX + 240, 9, 418], hora: 17, d: 'Praia de Queres City: areia com marolas, coqueiros, mar com ondas e o farol listrado.' },
  'montanhas': { pos: [150, 60, -690], olha: [120, 120, -1080], hora: 10, d: 'Montanhas ao norte: grama embaixo, rocha nos barrancos, neve no alto, pinheiros nas encostas.' },
  'noite': { pos: [6, 2.2, 62], olha: [-2, 9, -70], hora: 21, d: 'Centro de Bento City à noite: janelas e vitrines acesas, postes acesos.' },
  'lua': { pos: [G2.MX + 34, 9, G2.MZ + 62], olha: [G2.MX, 2, G2.MZ], hora: 12, d: 'Base da Lua: chão de regolito com crateras pequenas, domos de painéis, pedras e montanhas ao fundo, a Terra no céu.' },
  'cratera': { pos: [G2.MX - 300, 18, G2.MZ + 82], olha: [G2.MX - 300, -18, G2.MZ + 10], hora: 12, d: 'Cratera Gigante da Lua com a porta secreta no fundo (anel de luz azul).' },
  'lunopolis': { pos: [G2.UX + 6, 2.2, 62], olha: [G2.UX - 2, 9, -70], hora: 12, d: 'Rua de Lunópolis: fachadas futuristas com janelas redondas e neon, piso de metal, faixas azuis que brilham.' },
  'lunopolis-alto': { pos: [G2.UX + 210, 105, 250], olha: [G2.UX, 0, 0], hora: 12, d: 'Lunópolis do alto: a caverna com o sol artificial, cristais na parede, cogumelos gigantes e a cidade.' },
  'obra': { pos: [G2.QX - 84, 11, 228], olha: [G2.QX - 114, 9, 176], hora: 10, d: 'Canteiro de obras de Queres City de perto: tapume com placas e faixa de aviso, guindaste amarelo de treliça, andares do prédio em obra, paletes de tijolos e terra batida.' },
  'portal': { pos: [846, 4.5, 15], olha: [871, 7, 0], hora: 9, d: 'Portal de boas-vindas de Queres City de perto: colunas e viga de tijolo aparente, placa "BEM-VINDO A QUERES CITY", estrada e acostamento de terra.' },
  'pier': { pos: [124.5, 2.6, 436], olha: [120, 0.2, 500], hora: 11, d: 'Píer de madeira (tábuas do deck) entrando no mar, com a areia e as ondas.' },
  'caverna': { pos: [G2.UX + 455, 22, 60], olha: [G2.UX + 560, 34, -10], hora: 12, d: 'Parede da caverna de Lunópolis de perto: rocha com veios de cristal que brilham, pedras grandes no chão de rocha e cristais coloridos.' },
  'aeroporto': { pos: [-468, 7, -92], olha: [-500, 6, -125], hora: 10, d: 'Hangar do aeroporto de perto: chapa ondulada de metal, pátio de concreto e a pista.' },
};
// Lugares para entrar (Queres City): as posições vêm do mapa
{
  const lo = (k) => world.locations[k] || { x: 0, z: 0 };
  const A = lo('arcade'), S = lo('shopping'), C = lo('clube'), Q = lo('aquatico'), K = lo('cinema');
  Object.assign(CENAS_FOTOS, {
    'fliperama-fora': { pos: [A.x + 8, 2.4, A.z + 32], olha: [A.x, 5, A.z + 8], hora: 15, d: 'Fachada do Fliperama: placa "FLIPERAMA", porta com catraca vermelha.' },
    'fliperama': { pos: [A.x + 6, 3.2, A.z + 7], olha: [A.x - 12, 1.6, A.z - 18], hora: 15, d: 'Dentro do Fliperama: as 5 máquinas com as telas dos videogames (desenhadas pelo código), escorregador, cama elástica e piscina de bolinhas.' },
    'shopping': { pos: [S.x, 2.6, S.z + 9], olha: [S.x, 2.8, S.z - 22], hora: 15, d: 'Dentro do Shopping Queres: as 3 lojas com placas, balcões e manequins vestindo as roupas novas.' },
    'clube': { pos: [C.x + 12, 4, C.z + 6], olha: [C.x, 1, C.z - 12], hora: 15, d: 'Clube da Dança: pista colorida, globo espelhado, feixes de luz e cabine do DJ.' },
    'aquatico': { pos: [Q.x + 20, 7, Q.z + 22], olha: [Q.x, 1, Q.z - 8], hora: 13, d: 'Clube Aquático: piscina elevada com água, trampolim, escadinhas, espreguiçadeiras e guarda-sóis, placa na entrada.' },
    'porta': { pos: [lo('pizzeria').x + 6, 3, lo('pizzeria').z + 16], olha: [lo('pizzeria').x, 3, lo('pizzeria').z], hora: 11, d: 'Pizzaria de Bento City com a porta aberta (todo prédio com placa tem térreo para entrar).' },
    'porta-dentro': { pos: [lo('pizzeria').x + 8, 2.6, lo('pizzeria').z - 0.5], olha: [lo('pizzeria').x - 6, 1.5, lo('pizzeria').z - 18], hora: 11, d: 'Térreo da Pizzaria por dentro: chão, balcão, prateleiras e vasos de cor lisa; paredes de dentro pintadas.' },
    'cinema': { pos: [K.x, 3.6, K.z + 1], olha: [K.x, 6, K.z - 22.4], hora: 15, d: 'Dentro do Cinema: telão com o filminho desenhado pelo código (abertura "Robozinho e a Flor da Lua") e as poltronas.' },
  });
}
function iniciarFotos(nome) {
  const c = CENAS_FOTOS[nome] || CENAS_FOTOS['bento-rua'];
  startGame('offline');
  for (const id of ['#hud', '#touch', '#toasts', '#menu']) { const el = $(id); if (el) el.style.display = 'none'; }
  world.daySpeed = 0; world.time = c.hora;
  const [x, , z] = c.olha;
  player.pos.set(x, world.groundAt(x, z, 400), z); player.char.root.visible = false;
  fotoCam = c;
  let quadros = 0;
  const conta = () => { if (++quadros > 4) window.__fotos.pronto = true; else requestAnimationFrame(conta); };
  requestAnimationFrame(conta);
}
window.__fotos = { cenas: Object.keys(CENAS_FOTOS), descricoes: Object.fromEntries(Object.entries(CENAS_FOTOS).map(([k, c]) => [k, c.d])), pronto: false };
if (FOTOS) iniciarFotos(FOTOS);

requestAnimationFrame(frame);
window.__game = { G, world, player, vehicles, props, peds, jobs, startGame, net, renderer, scene, camera, modes, lugares, policia, save, girarCamera: (y, p = 0.25) => { camYaw = y; camPitch = p; } };
$('#callcar').addEventListener('click', (e) => { e.stopPropagation(); callFavorite(false); });
