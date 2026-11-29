import * as THREE from 'three';
import { canvasTexture, dist2, clamp } from './util.js';
import { TrafficAI } from './vehicles.js';
import { BEACH_Z, CITIES, zoneOf } from './world.js';
import { PERKS } from './levels.js';

// Aviso anônimo para a medição do queres.games (nunca dá erro; sem o site, não faz nada). Ver CLAUDE.md.
const evento = (nome, dados) => { try { if (window.QG && window.QG.evento) window.QG.evento(nome, dados); } catch (e) { /* medição nunca atrapalha o jogo */ } };

export const JOBS = {
  pizza: { name: 'Entregador de Pizza', place: 'pizzeria', icon: '🍕', desc: 'Pegue a pizza e entregue na casa marcada antes do tempo acabar. Use a motoca!' },
  taxi: { name: 'Taxista', place: 'taxi', icon: '🚕', desc: 'Busque passageiros com o táxi e leve-os até o destino.' },
  garbage: { name: 'Lixeiro', place: 'garbage', icon: '🗑️', desc: 'Recolha os sacos de lixo e jogue na traseira do caminhão.' },
  moving: { name: 'Mudanças', place: 'moving', icon: '📦', desc: 'Carregue as caixas no caminhão, leve até a nova casa e descarregue.' },
  fire: { name: 'Bombeiro', place: 'fire', icon: '🚒', desc: 'Apague os incêndios com a mangueira (segure o botão de ação perto do caminhão).' },
  pilot: { name: 'Piloto de Avião', place: 'airport', icon: '✈️', desc: 'Leve o avião de carga pelos anéis no céu e pouse na pista do aeroporto. W/S acelerador, A/D curva, Espaço sobe, Q desce.' },
  helirescue: { name: 'Resgate Aéreo', place: 'heliBase', icon: '🚁', desc: 'Voe de helicóptero, resgate pessoas presas em telhados e na praia e leve ao heliponto do hospital.' },
  paramedic: { name: 'Paramédico', place: 'hospital', icon: '🚑', desc: 'Encontre pessoas machucadas, carregue até a ambulância e leve ao hospital rápido.' },
  police: { name: 'Policial', place: 'police', icon: '🚓', desc: 'Persiga o carro fugitivo com a viatura e fique colado nele até encurralar.' },
  fisher: { name: 'Pescador', place: 'fishing', icon: '🎣', desc: 'Pesque na ponta do píer: quando o peixe morder aperte F (ou ✋) rápido! Venda na peixaria.' },
  mining: { name: 'Minerador Lunar', place: 'mining', icon: '💎', space: true, desc: 'Pegue cristais no campo de cristais e jogue na refinaria. Paga em ⭐ Estrelas.' },
  spacedelivery: { name: 'Correio Espacial', place: 'spacedelivery', icon: '🛰️', space: true, desc: 'Entregue caixas de suprimentos nos domos dos moradores da Lua. Paga em ⭐.' },
  repair: { name: 'Técnico de Antenas', place: 'repair', icon: '📡', space: true, desc: 'Visite as antenas com defeito e conserte (fique perto alguns segundos). Paga em ⭐.' },
  // Queres City e o campo (pagam em $)
  bus: { name: 'Motorista de Ônibus', place: 'bus', icon: '🚌', city: 'queres', desc: 'Dirija o ônibus de Queres City: pare em cada ponto marcado até os passageiros subirem e depois volte ao terminal.' },
  mail: { name: 'Carteiro', place: 'post', icon: '📬', city: 'queres', desc: 'Pegue as cartas nos Correios e entregue nas caixas de correio das casas de Queres City (chegue perto da caixinha).' },
  icecream: { name: 'Sorveteiro', place: 'icecream', icon: '🍦', city: 'queres', desc: 'Dirija o caminhão de sorvete até as crianças que acenam e pare pertinho delas.' },
  builder: { name: 'Construtor', place: 'construction', icon: '🏗️', city: 'queres', desc: 'Leve os tijolos do depósito até o prédio em obras. A cada 4 tijolos o prédio ganha um andar novo!' },
  gardener: { name: 'Jardineiro', place: 'flowers', icon: '🌻', city: 'queres', desc: 'Regue os canteiros murchos de Queres City com a mangueira (segure o botão de ação 💧) até as flores abrirem.' },
  farmer: { name: 'Fazendeiro', place: 'farm', icon: '🚜', city: 'campo', desc: 'Colha as abóboras da plantação, jogue na caçamba da picape e leve até o Mercado de Queres City.' },
  // Lunópolis, a cidade embaixo da Lua (pagam em ⭐)
  mushroom: { name: 'Fazendeiro de Cogumelos', place: 'mushfarm', icon: '🍄', space: true, under: true, desc: 'Colha os cogumelos que brilham, jogue na traseira do rover e leve até a Lanchonete Espacial. Paga em ⭐.' },
  electrician: { name: 'Eletricista', place: 'power', icon: '💡', space: true, under: true, desc: 'Postes queimaram em Lunópolis! Vá até cada um e fique perto até consertar. Paga em ⭐.' },
  robots: { name: 'Mecânico de Robôs', place: 'robotshop', icon: '🤖', space: true, under: true, desc: 'Pegue o robô quebrado (F), coloque na traseira do rover e leve até a Oficina de Robôs. Paga em ⭐.' },
  gems: { name: 'Caçador de Gemas', place: 'gemmine', icon: '💠', space: true, under: true, desc: 'Pegue as gemas da Mina e leve até o Laboratório (ou jogue na traseira do rover). Paga em ⭐.' },
  lunarbus: { name: 'Motorista do Ônibus Lunar', place: 'ubus', icon: '🚐', space: true, under: true, desc: 'Leve os moradores de Lunópolis: pare em cada ponto marcado e volte à estação. Paga em ⭐.' },
  lunch: { name: 'Entregador de Lanche Espacial', place: 'lunch', icon: '🍔', space: true, under: true, desc: 'Leve o lanche até a casa-cápsula marcada antes de esfriar. Paga em ⭐.' },
  spacemission: { name: 'Missão Espacial', place: 'rocket', icon: '🚀', hidden: true, desc: 'Abasteça o foguete com 3 barris de combustível para viajar até a Lua.' },
  // missões (uma vez só, com prêmio)
  corrida: { name: 'Corrida da Estrada', place: 'cityhall', icon: '🏁', hidden: true, mission: true, desc: 'Pegue o esportivo, passe por todos os anéis até Bento City e volte para a Prefeitura de Queres City antes do tempo acabar.', premio: 'Esportivo de presente + $600' },
  gol: { name: 'Gol de Placa', place: 'stadium', icon: '⚽', hidden: true, mission: true, desc: 'No Estádio Queres, faça 3 gols antes do tempo acabar: encoste correndo na bola ou pegue (F) e arremesse (G) no gol.', premio: '$400 + Medalha de Ouro' },
  tesouro: { name: 'Caça ao Tesouro', place: 'cityhall', icon: '🗝️', hidden: true, mission: true, desc: 'Ache as 5 chaves douradas escondidas em Queres City (siga as pistas) e abra o baú do tesouro no farol.', premio: '$1000 + 20 ⭐' },
  secreta: { name: 'Missão Secreta: o Sinal da Lua', place: 'secretSignal', icon: '🕵️', hidden: true, mission: true, space: true, desc: 'Um sinal estranho vem de baixo do chão da Lua. Ache os 3 cristais-chave no fundo das crateras e abra a porta da Cratera Gigante.', premio: 'Lunópolis + 50 ⭐' },
};

// ---------- Marker (beam + ring) ----------
export class Marker {
  constructor(scene, color = 0xffeb3b) {
    this.g = new THREE.Group();
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 60, 16, 1, true), m);
    beam.position.y = 30; this.g.add(beam);
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 3, 32), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.25; this.g.add(ring);
    this.ring = ring;
    this.g.visible = false; scene.add(this.g);
  }
  set(x, z, y = 0) { this.g.position.set(x, y, z); this.g.visible = true; }
  hide() { this.g.visible = false; }
  update(t) { this.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.08); }
}

// ---------- Fire effect ----------
let fireTex, smokeTex;
function fireTextures() {
  if (fireTex) return;
  fireTex = canvasTexture(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 40, 2, 32, 36, 30);
    gr.addColorStop(0, 'rgba(255,255,200,1)'); gr.addColorStop(0.3, 'rgba(255,180,40,0.9)'); gr.addColorStop(0.7, 'rgba(255,60,0,0.5)'); gr.addColorStop(1, 'rgba(255,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  }, THREE);
  smokeTex = canvasTexture(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(90,90,90,0.7)'); gr.addColorStop(1, 'rgba(90,90,90,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  }, THREE);
}
export class Fire {
  constructor(scene, x, y, z) {
    fireTextures();
    this.scene = scene; this.x = x; this.y = y; this.z = z; this.hp = 100;
    this.g = new THREE.Group(); this.g.position.set(x, y, z);
    this.flames = []; this.smoke = [];
    for (let i = 0; i < 7; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      s.userData = { ph: Math.random() * 10, ox: (Math.random() - 0.5) * 2, oz: (Math.random() - 0.5) * 2 };
      this.g.add(s); this.flames.push(s);
    }
    for (let i = 0; i < 5; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, depthWrite: false, transparent: true }));
      s.userData = { t: Math.random() * 3 }; this.g.add(s); this.smoke.push(s);
    }
    scene.add(this.g);
  }
  update(dt, t) {
    const k = this.hp / 100;
    for (const s of this.flames) {
      const u = s.userData, f = (t * 3 + u.ph) % 1;
      s.position.set(u.ox * k, f * 3 * k, u.oz * k);
      const sc = (2.6 - f * 1.8) * (0.4 + k * 0.8);
      s.scale.set(sc, sc * 1.3, 1); s.material.opacity = 1 - f;
    }
    for (const s of this.smoke) {
      const u = s.userData; u.t += dt; if (u.t > 3) u.t = 0;
      s.position.set(Math.sin(u.t * 2) * 0.5, 2 + u.t * 3, 0);
      const sc = 1.5 + u.t * 1.5; s.scale.set(sc, sc, 1); s.material.opacity = (1 - u.t / 3) * 0.6 * (0.3 + k);
    }
  }
  dispose() { this.scene.remove(this.g); }
}

// ---------- Job base ----------
class Job {
  constructor(g, key) { this.g = g; this.key = key; this.def = JOBS[key]; this.target = null; this.objective = ''; this.timer = null; this.marker = new Marker(g.scene, 0xffeb3b); this.extraMarkers = []; }
  loc() { return this.g.world.locations[this.def.place]; }
  level() { return this.g.jobLevel ? this.g.jobLevel(this.key) : 0; }
  perk() { const p = PERKS[this.key]; return !!p && this.level() >= p.lvl; }
  near(obj, p, r) { return dist2(obj.x, obj.z, p.x, p.z) < r; }
  setTarget(p) { this.target = p; if (p) this.marker.set(p.x, p.z, p.y || 0); else this.marker.hide(); }
  farHouse(from, min = 90, max = 320) {
    const H = this.g.world.houses;
    for (let i = 0; i < 200; i++) { const h = H[Math.floor(Math.random() * H.length)]; const d = dist2(h.x, h.z, from.x, from.z); if (d > min && d < max) return h; }
    return H[Math.floor(Math.random() * H.length)];
  }
  update(dt, t) { this.marker.update(t); }
  end() { this.marker.g.removeFromParent(); }
}

class PizzaJob extends Job {
  start() {
    this.vehicle = this.g.spawnJobVehicle('scooter', this.loc().spawn);
    this.state = 'pickup'; this.pizza = null;
    this.giveP();
  }
  giveP() {
    const z = this.loc().zone, p = this.g.player;
    this.pizza = this.g.props.spawn('pizza', z.x, 1.5, z.z, 'job');
    if (!p.held && !p.vehicle && !p.actor.ragdoll && this.near(p.pos, z, 6)) p.grab(this.pizza);
    this.house = this.farHouse(z);
    const d = dist2(z.x, z.z, this.house.x, this.house.z);
    this.timer = Math.round(clamp(d / 7 + 25, 40, 110));
    this.state = 'deliver';
    this.g.toast('Nova entrega! Leve a pizza até a casa marcada 🍕');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player;
    if (this.state === 'pickup') {
      const z = this.loc().zone; this.setTarget(z);
      this.objective = 'Volte à pizzaria para pegar a próxima pizza';
      this.timer = null;
      if (this.near(p.pos, z, 5)) this.giveP();
      return;
    }
    this.timer -= dt;
    this.setTarget(this.house);
    if (!this.pizza || !this.pizza.alive) { this.g.toast('A pizza sumiu! Volte à pizzaria.'); this.state = 'pickup'; return; }
    const holding = p.held === this.pizza;
    this.objective = holding ? 'Entregue a pizza na casa marcada (solte perto da porta)' : 'Pegue a pizza (F ou ✋) e leve até a casa';
    if (this.pizza.pos.y < -0.2 && this.g.world.isWater(this.pizza.pos.x, this.pizza.pos.z)) { this.g.toast('A pizza caiu no mar! 🌊'); this.g.props.remove(this.pizza); this.state = 'pickup'; return; }
    if (this.near(this.pizza.pos, this.house, 3.8)) {
      const pay = this.timer > 0 ? Math.round(40 + this.timer * 1.3) : 15;
      this.g.props.remove(this.pizza); this.pizza = null;
      this.g.pay(pay, this.timer > 0 ? 'Entrega no prazo! 🍕' : 'Entrega atrasada... pizza fria 🥶');
      this.g.stats('pizzas');
      this.state = 'pickup';
    }
  }
  end() { super.end(); if (this.pizza?.alive) this.g.props.remove(this.pizza); }
}

class TaxiJob extends Job {
  start() { this.vehicle = this.g.spawnJobVehicle('taxi', this.loc().spawn); if (this.perk()) this.vehicle.boost = 1.4; this.newPassenger(); }
  newPassenger() {
    const p = this.g.player;
    let pt;
    for (let i = 0; i < 100; i++) { pt = this.g.world.randomSidewalk(); const d = dist2(pt.x, pt.z, p.pos.x, p.pos.z); if (d > 50 && d < 220) break; }
    this.npc = this.g.peds.spawnStatic(pt.x, pt.z);
    this.state = 'find'; this.timer = null;
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, v = this.vehicle;
    if (this.state === 'find') {
      if (!this.npc || !this.g.peds.list.includes(this.npc)) { this.newPassenger(); return; }
      const a = this.npc.actor;
      this.setTarget({ x: a.pos.x, z: a.pos.z });
      this.objective = p.vehicle === v ? 'Busque o passageiro marcado e pare perto dele' : 'Entre no táxi (tecla E) e busque o passageiro';
      if (a.ragdoll || a.carriedBy) return;
      if (p.vehicle === v && dist2(v.pos.x, v.pos.z, a.pos.x, a.pos.z) < 9 && Math.abs(v.speed()) < 3) {
        this.g.peds.remove(this.npc); this.npc = null; this.g.sfx.door();
        let pt;
        for (let i = 0; i < 100; i++) { pt = this.g.world.randomSidewalk(); const d = dist2(pt.x, pt.z, v.pos.x, v.pos.z); if (d > 140 && d < 450) break; }
        this.dest = pt; this.startD = dist2(pt.x, pt.z, v.pos.x, v.pos.z);
        this.timer = Math.round(this.startD / 9 + 20);
        this.state = 'ride';
        this.g.toast('Passageiro: "Me leva até lá, por favor!" 🚕');
      }
    } else {
      this.timer -= dt;
      this.setTarget(this.dest);
      this.objective = p.vehicle === v ? 'Leve o passageiro até o destino' : 'Volte para o táxi! O passageiro está esperando';
      if (p.vehicle === v && dist2(v.pos.x, v.pos.z, this.dest.x, this.dest.z) < 10 && Math.abs(v.speed()) < 3) {
        const pay = Math.round(25 + this.startD * 0.18 + Math.max(0, this.timer) * 1.0);
        this.g.pay(pay, this.timer > 0 ? 'Corrida concluída! Gorjeta incluída 🚕' : 'Corrida concluída (atrasada)');
        this.g.sfx.door(); this.g.stats('corridas');
        const n = this.g.peds.spawnStatic(v.toWorld(v.def.wid / 2 + 1.2, 0, 0).x, v.toWorld(v.def.wid / 2 + 1.2, 0, 0).z);
        n.wave = false; setTimeout(() => this.g.peds.remove(n), 3000);
        this.newPassenger();
      }
    }
  }
  end() { super.end(); if (this.npc) this.g.peds.remove(this.npc); }
}

class CarryJob extends Job {
  // shared helpers for garbage & moving
  spawnAround(type, cx, cz, n, spread = 6) {
    const items = [];
    for (let i = 0; i < n; i++) {
      let x, z, tries = 0;
      do { x = cx + (Math.random() - 0.5) * spread * 2; z = cz + (Math.random() - 0.5) * spread * 2; tries++; }
      while (this.g.world.groundAt(x, z, 10) > 1 && tries < 30);
      items.push(this.g.props.spawn(type, x, 2 + i * 0.3, z, 'job'));
    }
    return items;
  }
  nearestItem(items, p) {
    let b = null, bd = 1e9;
    for (const it of items) { if (!it.alive) continue; const d = dist2(it.pos.x, it.pos.z, p.x, p.z); if (d < bd) { bd = d; b = it; } }
    return b;
  }
  intoTruck(items, v) {
    const r = v.rearPoint(); let n = 0;
    if (this.perk() && this.key !== 'spacemission') this.magnet(items, r, 14);
    for (const it of items) {
      if (!it.alive) continue;
      if (dist2(it.pos.x, it.pos.z, r.x, r.z) < 3.4 && it.pos.y < v.y + v.def.h + 2) {
        this.g.props.remove(it); n++; this.g.sfx.grab();
      }
    }
    return n;
  }
  magnet(items, to, radius) {
    for (const it of items) {
      if (!it.alive || it.held) continue;
      const dx = to.x - it.pos.x, dz = to.z - it.pos.z, d = Math.hypot(dx, dz);
      if (d > radius || d < 0.5) continue;
      it.vel.x = dx / d * 10; it.vel.z = dz / d * 10;
      if (it.grounded) it.vel.y = 3;
    }
  }
  end() { super.end(); for (const it of this.items || []) if (it.alive) this.g.props.remove(it); this.truckMarker?.removeFromParent(); }
  showRear(v) {
    if (!this.truckMarker) {
      this.truckMarker = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.2, 32), new THREE.MeshBasicMaterial({ color: 0x00e676, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
      this.truckMarker.rotation.x = -Math.PI / 2; this.g.scene.add(this.truckMarker);
    }
    const r = v.rearPoint(); this.truckMarker.position.set(r.x, v.y + 0.25, r.z); this.truckMarker.visible = true;
  }
}

class GarbageJob extends CarryJob {
  start() { this.vehicle = this.g.spawnJobVehicle('garbage', this.loc().spawn); this.round(); }
  round() {
    const W = this.g.world, z = this.loc().zone;
    let c;
    for (let i = 0; i < 100; i++) { c = W.randomSidewalk(); const d = dist2(c.x, c.z, z.x, z.z); if (d > 60 && d < 220) break; }
    this.items = [];
    for (let k = 0; k < 3; k++) {
      let p; for (let i = 0; i < 60; i++) { p = W.randomSidewalk(); if (dist2(p.x, p.z, c.x, c.z) < 90) break; }
      this.items.push(...this.spawnAround('bag', p.x, p.z, 2, 1.5));
    }
    this.total = this.items.length; this.done = 0; this.state = 'collect';
    this.g.toast('Sacos de lixo espalhados pela rua! Recolha todos 🗑️');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, v = this.vehicle;
    if (this.state === 'collect') {
      this.done += this.intoTruck(this.items, v);
      this.showRear(v);
      const holding = this.items.includes(p.held);
      const it = holding ? null : this.nearestItem(this.items, p.pos);
      this.setTarget(holding ? v.rearPoint() : it ? { x: it.pos.x, z: it.pos.z } : null);
      this.objective = `Jogue os sacos na traseira do caminhão (${this.done}/${this.total})`;
      if (this.done >= this.total) { this.state = 'return'; this.g.toast('Caminhão cheio! Volte para a central de lixo.'); }
    } else {
      if (this.truckMarker) this.truckMarker.visible = false;
      const z = this.loc().zone; this.setTarget(z);
      this.objective = 'Leve o caminhão de lixo de volta à central';
      if (dist2(v.pos.x, v.pos.z, z.x, z.z) < 16) { this.g.pay(170, 'Lixo recolhido! Cidade limpinha ✨'); this.g.stats('lixo'); this.round(); }
    }
  }
}

class MovingJob extends CarryJob {
  start() { this.vehicle = this.g.spawnJobVehicle('van', this.loc().spawn); this.round(); }
  round() {
    this.from = this.farHouse(this.loc().zone, 60, 250);
    this.to = this.farHouse(this.from, 120, 400);
    this.items = this.spawnAround(Math.random() < 0.5 ? 'box' : 'crate', this.from.x, this.from.z, 4, 2.5);
    this.items.push(...this.spawnAround('box', this.from.x, this.from.z, 1, 2));
    this.total = this.items.length; this.done = 0; this.state = 'load';
    this.g.toast('Uma família vai se mudar! Carregue as caixas 📦');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, v = this.vehicle;
    if (this.state === 'load') {
      this.done += this.intoTruck(this.items, v);
      this.showRear(v);
      const holding = this.items.includes(p.held);
      const it = holding ? null : this.nearestItem(this.items, p.pos);
      this.setTarget(holding ? v.rearPoint() : it ? { x: it.pos.x, z: it.pos.z } : null);
      this.objective = `Coloque as caixas na traseira do caminhão (${this.done}/${this.total})`;
      if (this.done >= this.total) { this.state = 'drive'; this.g.toast('Tudo carregado! Dirija até a casa nova.'); }
    } else if (this.state === 'drive') {
      if (this.truckMarker) this.truckMarker.visible = false;
      this.setTarget(this.to);
      this.objective = 'Leve o caminhão até a casa nova';
      if (dist2(v.pos.x, v.pos.z, this.to.x, this.to.z) < 16) {
        const r = v.rearPoint();
        this.items = this.spawnAround('box', r.x, r.z, this.total, 1.5);
        this.done = 0; this.state = 'unload';
        this.g.toast('Descarregue as caixas na porta da casa nova!');
      }
    } else {
      for (const it of this.items) if (it.alive && dist2(it.pos.x, it.pos.z, this.to.door.x, this.to.door.z) < 4) { this.g.props.remove(it); this.done++; this.g.sfx.grab(); }
      const holding = this.items.includes(p.held);
      const it = holding ? null : this.nearestItem(this.items, p.pos);
      this.setTarget(holding ? this.to : it ? { x: it.pos.x, z: it.pos.z } : this.to);
      this.objective = `Leve as caixas até a porta (${this.done}/${this.total})`;
      if (this.done >= this.total) { this.g.pay(220, 'Mudança concluída! 📦'); this.g.stats('mudancas'); this.round(); }
    }
  }
}

class FireJob extends Job {
  start() { this.vehicle = this.g.spawnJobVehicle('fire', this.loc().spawn); this.fires = []; this.wait = 0; this.call(); }
  call() {
    const W = this.g.world, z = this.loc().zone;
    let b;
    for (let i = 0; i < 300; i++) { b = W.buildings[Math.floor(Math.random() * W.buildings.length)]; const d = dist2((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, z.x, z.z); if (d > 80 && d < 320) break; }
    this.building = b;
    const n = 3 + Math.floor(Math.random() * 2);
    for (let k = 0; k < n; k++) {
      const side = Math.floor(Math.random() * 4), t = 0.15 + Math.random() * 0.7;
      let x, zz;
      if (side === 0) { x = b.x0 + (b.x1 - b.x0) * t; zz = b.z1 + 0.6; }
      else if (side === 1) { x = b.x0 + (b.x1 - b.x0) * t; zz = b.z0 - 0.6; }
      else if (side === 2) { x = b.x1 + 0.6; zz = b.z0 + (b.z1 - b.z0) * t; }
      else { x = b.x0 - 0.6; zz = b.z0 + (b.z1 - b.z0) * t; }
      const y = 0.3 + Math.random() * Math.min(6, Math.max(0, b.h - 2));
      this.fires.push(new Fire(this.g.scene, x, y, zz));
    }
    this.total = this.fires.length;
    this.g.toast('🚨 Incêndio na cidade! Vá até lá com o caminhão!');
    this.g.sfx.fail();
  }
  canSpray() {
    const p = this.g.player, v = this.vehicle;
    return p.vehicle === v || dist2(p.pos.x, p.pos.z, v.pos.x, v.pos.z) < 40;
  }
  waterHit(x, y, z) {
    for (const f of this.fires) {
      const big = this.perk(), r = big ? 3.6 : 2.3;
      if (Math.abs(f.x - x) < r && Math.abs(f.z - z) < r && y > f.y - 1.5 && y < f.y + 4.5) { f.hp -= big ? 3.3 : 1.1; return true; }
    }
    return false;
  }
  update(dt, t) {
    super.update(dt, t);
    for (const f of this.fires) f.update(dt, t);
    for (let i = this.fires.length - 1; i >= 0; i--) if (this.fires[i].hp <= 0) { this.fires[i].dispose(); this.fires.splice(i, 1); this.g.sfx.splash(); }
    if (this.fires.length === 0) {
      this.setTarget(null);
      this.objective = 'Aguardando o próximo chamado...';
      if (this.wait === 0) { this.g.pay(240, 'Incêndio apagado! Herói da cidade 🚒'); this.g.stats('incendios'); }
      this.wait += dt; if (this.wait > 6) { this.wait = 0; this.call(); }
      return;
    }
    let near = this.fires[0], bd = 1e9; const p = this.g.player;
    for (const f of this.fires) { const d = dist2(f.x, f.z, p.pos.x, p.pos.z); if (d < bd) { bd = d; near = f; } }
    this.setTarget({ x: near.x, z: near.z });
    this.objective = `Apague o fogo! Segure o clique (ou 💧) para usar a mangueira (${this.total - this.fires.length}/${this.total})`;
    if (!this.canSpray()) this.objective = 'Leve o caminhão de bombeiros até o incêndio (a mangueira fica nele)';
  }
  end() { super.end(); for (const f of this.fires) f.dispose(); this.fires = []; }
}

class MiningJob extends CarryJob {
  start() { this.vehicle = this.g.spawnJobVehicle('rover', this.loc().spawn); this.round(); }
  round() {
    const f = this.g.world.crystalField;
    this.items = this.spawnAround('crystal', f.x, f.z, 6, 25);
    this.total = this.items.length; this.done = 0;
    this.g.toast('Cristais detectados no campo! 💎');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, ref = this.g.world.locations.refinery;
    if (this.perk()) this.magnet(this.items, ref, 15);
    for (const it of this.items) if (it.alive && dist2(it.pos.x, it.pos.z, ref.x, ref.z) < 4.5) { this.g.props.remove(it); this.done++; this.g.sfx.coin(); }
    // crystals loaded into the rover also count, they get driven to the refinery
    this.done += this.intoTruck(this.items, this.vehicle);
    this.showRear(this.vehicle);
    const holding = this.items.includes(p.held);
    const it = holding ? null : this.nearestItem(this.items, p.pos);
    this.setTarget(holding || !it ? ref : { x: it.pos.x, z: it.pos.z });
    this.objective = `Leve os cristais até a refinaria ou jogue na traseira do rover (${this.done}/${this.total})`;
    if (this.done >= this.total) { this.g.payStars(12, 'Carga de cristais refinada! 💎'); this.g.stats('cristais'); this.round(); }
  }
}

class SpaceDeliveryJob extends Job {
  start() { this.vehicle = this.g.spawnJobVehicle('rover', this.loc().spawn); this.state = 'pickup'; this.box = null; }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, z = this.loc().zone;
    if (this.state === 'pickup') {
      this.setTarget(z); this.timer = null;
      this.objective = 'Pegue a caixa de suprimentos no Correio Espacial';
      if (this.near(p.pos, z, 5)) {
        this.box = this.g.props.spawn('supply', z.x, 1.5, z.z, 'job');
        if (!p.held && !p.vehicle) p.grab(this.box);
        const H = this.g.world.moonHouses; this.house = H[Math.floor(Math.random() * H.length)];
        this.timer = Math.round(dist2(z.x, z.z, this.house.x, this.house.z) / 6 + 25);
        this.state = 'deliver'; this.g.toast('Entrega para um domo da Lua! 🛰️');
      }
      return;
    }
    this.timer -= dt; this.setTarget(this.house);
    if (!this.box?.alive) { this.state = 'pickup'; return; }
    this.objective = p.held === this.box ? 'Leve a caixa até a porta do domo marcado' : 'Pegue a caixa (F ou ✋) e leve até o domo';
    if (this.near(this.box.pos, this.house, 4)) {
      this.g.props.remove(this.box); this.box = null;
      this.g.payStars(this.timer > 0 ? 6 : 3, this.timer > 0 ? 'Entrega espacial no prazo! 🛰️' : 'Entrega atrasada...');
      this.g.stats('entregasEspaciais'); this.state = 'pickup';
    }
  }
  end() { super.end(); if (this.box?.alive) this.g.props.remove(this.box); }
}

class RepairJob extends Job {
  start() { this.vehicle = this.g.spawnJobVehicle('rover', this.loc().spawn); this.round(); }
  round() {
    const A = [...this.g.world.antennas].sort(() => Math.random() - 0.5);
    this.list = A.slice(0, 3); this.i = 0; this.prog = 0;
    for (const a of this.list) a.lamp.material.color.set(0xff1744);
    this.g.toast('3 antenas com defeito! 📡');
  }
  update(dt, t) {
    super.update(dt, t);
    const a = this.list[this.i], p = this.g.player;
    this.setTarget(a);
    a.lamp.visible = Math.floor(t * 4) % 2 === 0;
    const close = !p.vehicle && dist2(p.pos.x, p.pos.z, a.x, a.z) < 4.5;
    if (close) this.prog += dt; else this.prog = Math.max(0, this.prog - dt);
    const need = this.perk() ? 1 : 3;
    this.objective = close ? `Consertando... ${Math.min(100, Math.round(this.prog / need * 100))}%` : `Vá até a antena e fique perto dela a pé (${this.i}/3)`;
    if (this.prog >= need) {
      a.lamp.visible = true; this.g.sfx.success(); this.i++; this.prog = 0;
      if (this.i >= 3) { this.g.payStars(10, 'Antenas consertadas! 📡'); this.g.stats('antenas'); this.round(); }
    }
  }
  end() { super.end(); for (const a of this.g.world.antennas) a.lamp.visible = true; }
}

class SpaceMissionJob extends CarryJob {
  start() {
    const f = this.g.world.locations.fuel, r = this.g.world.locations.rocket;
    this.items = [];
    [[-14, 16], [16, 18], [-4, 26]].forEach(([dx, dz]) => this.items.push(this.g.props.spawn('fuel', r.x + dx, 1.5, r.z + dz, 'job')));
    this.total = 3; this.done = 0; this.fuel = f;
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, f = this.fuel;
    for (const it of this.items) if (it.alive && dist2(it.pos.x, it.pos.z, f.x, f.z) < 3.5) { this.g.props.remove(it); this.done++; this.g.sfx.coin(); }
    const holding = this.items.includes(p.held);
    const it = holding ? null : this.nearestItem(this.items, p.pos);
    this.setTarget(holding || !it ? f : { x: it.pos.x, z: it.pos.z });
    this.objective = `Leve os barris de combustível até o tanque do foguete (${this.done}/3)`;
    if (this.done >= 3) this.g.finishSpaceMission();
  }
}

// ---------- New earth jobs ----------
const _rv = new THREE.Vector3();
class PilotJob extends Job {
  start() { this.vehicle = this.g.spawnJobVehicle('cargo', this.loc().spawn); if (this.perk()) this.vehicle.boost = 1.4; this.rings = []; this.round(); }
  round() {
    this.clearRings();
    const n = 4, start = Math.random() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const a = start + i * (Math.PI * 2 / n) * (0.8 + Math.random() * 0.3), r = 250 + Math.random() * 250;
      const x = Math.cos(a) * r, z = Math.sin(a) * r * 0.9, y = 60 + Math.random() * 90;
      const m = new THREE.Mesh(new THREE.TorusGeometry(14, 1.1, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffeb3b, transparent: true, opacity: 0.85 }));
      m.position.set(x, y, z); this.g.scene.add(m); this.rings.push(m);
    }
    for (let i = 0; i < n; i++) { const a = this.rings[i], b = this.rings[i + 1] || a; if (b !== a) a.lookAt(b.position); }
    this.i = 0; this.state = 'rings';
    this.g.toast('Plano de voo: passe pelos anéis amarelos ✈️');
  }
  clearRings() { for (const r of this.rings || []) r.removeFromParent(); this.rings = []; }
  update(dt, t) {
    super.update(dt, t);
    const v = this.vehicle, p = this.g.player, rw = this.g.world.runway;
    if (this.state === 'rings') {
      const r = this.rings[this.i];
      r.material.color.set(0x00e676);
      this.setTarget({ x: r.position.x, z: r.position.z });
      this.objective = p.vehicle === v ? `Passe pelo anel verde (${this.i}/${this.rings.length}) · altura ${Math.round(r.position.y)} m` : 'Entre no avião de carga (E) na pista do aeroporto';
      if (p.vehicle === v && v.pos.distanceTo(_rv.set(r.position.x, v.pos.y, r.position.z)) < 16 && Math.abs(v.y - r.position.y) < 15) {
        r.material.opacity = 0.2; r.material.color.set(0xffffff); this.i++; this.g.sfx.coin();
        if (this.i >= this.rings.length) { this.state = 'land'; this.g.toast('Agora pouse na pista do aeroporto! 🛬'); }
      }
    } else {
      this.setTarget({ x: (rw.x0 + rw.x1) / 2, z: 0 });
      this.objective = 'Pouse na pista do aeroporto e pare o avião';
      if (p.vehicle === v && v.grounded && v.spd < 4 && v.pos.x > rw.x0 && v.pos.x < rw.x1 && v.pos.z > rw.z0 && v.pos.z < rw.z1) {
        this.g.pay(380, 'Voo concluído! Pouso perfeito 🛬'); this.g.stats('voos'); this.round();
      }
    }
  }
  end() { super.end(); this.clearRings(); }
}

class HeliRescueJob extends Job {
  start() {
    this.vehicle = this.g.spawnJobVehicle('rescueheli', this.loc().spawn); this.next();
  }
  next() {
    const W = this.g.world;
    let x, z, y;
    if (Math.random() < 0.4) { x = -300 + Math.random() * 600; z = BEACH_Z + 20 + Math.random() * 30; y = 0; }
    else {
      const tall = W.buildings.filter((b) => b.zone === 'earth' && b.h > 12 && b.h < 70 && b.x1 - b.x0 > 12);
      const b = tall[Math.floor(Math.random() * tall.length)];
      x = (b.x0 + b.x1) / 2; z = (b.z0 + b.z1) / 2; y = b.h;
    }
    this.npc = this.g.peds.spawnStatic(x, z, null, y);
    this.spot = { x, z, y }; this.state = 'find'; this.timer = 120;
    this.g.toast(y > 1 ? '🚨 Pessoa presa num telhado!' : '🚨 Banhista precisa de resgate na praia!');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, v = this.vehicle, H = this.g.world.locations.helipad;
    if (p.vehicle === v) this.timer -= dt;
    if (this.state === 'find') {
      this.setTarget(this.spot);
      this.objective = p.vehicle === v ? `Pouse perto da pessoa (altura ${Math.round(this.spot.y)} m)` : 'Entre no helicóptero de resgate (E)';
      const winch = this.perk();
      if (winch && p.vehicle === v) this.objective = 'Paire perto da pessoa: o guincho puxa ela para dentro 🪝';
      if (p.vehicle === v && dist2(v.pos.x, v.pos.z, this.spot.x, this.spot.z) < (winch ? 22 : 12) && Math.abs(v.y - this.spot.y) < (winch ? 16 : 3.5) && Math.hypot(v.vel.x, v.vel.z) < (winch ? 9 : 5)) {
        this.g.peds.remove(this.npc); this.npc = null; this.state = 'deliver'; this.g.sfx.door();
        this.g.toast('Pessoa a bordo! Leve ao heliponto do hospital 🏥');
      }
    } else {
      this.setTarget(H);
      this.objective = 'Pouse no heliponto (H) do telhado do hospital';
      if (p.vehicle === v && dist2(v.pos.x, v.pos.z, H.x, H.z) < 9 && Math.abs(v.y - H.y) < 2.5 && v.grounded) {
        this.g.pay(Math.round(220 + Math.max(0, this.timer) * 1.5), 'Resgate concluído! 🚁'); this.g.stats('resgates'); this.next();
      }
    }
  }
  end() { super.end(); if (this.npc) this.g.peds.remove(this.npc); }
}

class ParamedicJob extends CarryJob {
  start() { this.vehicle = this.g.spawnJobVehicle('ambulance', this.loc().spawn); if (this.perk()) this.vehicle.boost = 1.4; this.next(); }
  next() {
    const p = this.g.player;
    let pt;
    for (let i = 0; i < 100; i++) { pt = this.g.world.randomSidewalk(); const d = dist2(pt.x, pt.z, p.pos.x, p.pos.z); if (d > 70 && d < 260) break; }
    this.npc = this.g.peds.spawnStatic(pt.x, pt.z); this.npc.wave = false;
    this.npc.actor.noGetUp = true; this.npc.actor.knock(0, 2, 0, 2);
    this.state = 'find'; this.timer = 90;
    this.g.toast('🚑 Emergência! Alguém se machucou.');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, v = this.vehicle, z = this.loc().zone;
    this.timer -= dt;
    if (this.state === 'find') {
      const a = this.npc.actor;
      this.showRear(v);
      const holding = p.held === a;
      this.setTarget(holding ? v.rearPoint() : { x: a.pos.x, z: a.pos.z });
      this.objective = holding ? 'Coloque o paciente na traseira da ambulância' : 'Vá até o paciente e pegue (F ou ✋)';
      const r = v.rearPoint();
      if (dist2(a.pos.x, a.pos.z, r.x, r.z) < 3.4) {
        if (p.held === a) p.held = null;
        this.g.peds.remove(this.npc); this.npc = null; this.state = 'drive'; this.g.sfx.door();
        if (this.truckMarker) this.truckMarker.visible = false;
        this.g.toast('Paciente na ambulância! Corra para o hospital 🏥');
      }
    } else {
      this.setTarget(z);
      this.objective = 'Leve a ambulância até o hospital';
      if (dist2(v.pos.x, v.pos.z, z.x, z.z) < 16) {
        this.g.pay(Math.round(150 + Math.max(0, this.timer) * 1.5), this.timer > 0 ? 'Paciente salvo a tempo! 🚑' : 'Paciente entregue.'); this.g.stats('pacientes'); this.next();
      }
    }
  }
  end() { super.end(); if (this.npc) this.g.peds.remove(this.npc); }
}

class PoliceJob extends Job {
  start() { this.vehicle = this.g.spawnJobVehicle('police', this.loc().spawn); if (this.perk()) this.vehicle.boost = 1.35; this.next(); }
  next() {
    const v = this.g.spawnVehicle('sport', 0, 0, 0, { color: 0x212121 });
    const p = this.g.player;
    for (let i = 0; i < 30; i++) { TrafficAI.spawn(v); const d = dist2(v.pos.x, v.pos.z, p.pos.x, p.pos.z); if (d > 90 && d < 250) break; }
    v.ai.cruise = 17; v.y = 0.05; v.suspect = true;
    this.suspect = v; this.prog = 0; this.timer = 150; this.state = 'chase';
    this.g.toast('🚨 Carro fugitivo avistado! Persiga!');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, v = this.vehicle, s = this.suspect;
    if (!s || !this.g.vehicles.includes(s)) { this.next(); return; }
    if (this.state === 'caught') { this.wait -= dt; this.setTarget(null); this.objective = 'Fugitivo preso! Aguarde o próximo chamado...'; if (this.wait <= 0) { this.g.removeVehicle(s); this.next(); } return; }
    this.timer -= dt;
    this.setTarget({ x: s.pos.x, z: s.pos.z });
    const close = p.vehicle === v && dist2(v.pos.x, v.pos.z, s.pos.x, s.pos.z) < 13;
    this.prog = close ? this.prog + dt : Math.max(0, this.prog - dt * 0.5);
    if (s.ai && close) s.ai.cruise = 21;
    const need = this.perk() ? 2 : 4;
    this.objective = p.vehicle === v ? `Fique colado no fugitivo! Cerco: ${Math.min(100, Math.round(this.prog / need * 100))}%` : 'Entre na viatura (E) e persiga o fugitivo';
    if (this.prog >= need) {
      s.ai = null; s.driver = null; s.vel.set(0, 0, 0); this.state = 'caught'; this.wait = 5;
      this.g.pay(Math.round(200 + Math.max(0, this.timer)), 'Fugitivo preso! 🚓'); this.g.stats('prisoes');
    } else if (this.timer <= 0) {
      this.g.toast('O fugitivo escapou... 😤'); this.g.removeVehicle(s); this.next();
    }
  }
  end() { super.end(); if (this.suspect && this.g.vehicles.includes(this.suspect)) this.g.removeVehicle(this.suspect); }
}

const FISH = [
  { name: 'Sardinha', color: 0x90a4ae, pay: 20, w: 50 }, { name: 'Tilápia', color: 0x8d6e63, pay: 30, w: 30 },
  { name: 'Peixe-Palhaço', color: 0xff7043, pay: 45, w: 12 }, { name: 'Atum', color: 0x1565c0, pay: 70, w: 6 }, { name: 'Peixe Dourado', color: 0xffd54f, pay: 150, w: 2 },
];
const SHARK = { name: 'Tubarão Lendário', color: 0x607d8b, pay: 600, w: 7 };
class FisherJob extends Job {
  start() {
    this.state = 'go'; this.fish = null;
    this.bob = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshStandardMaterial({ color: 0xff1744 }));
    this.bob.visible = false; this.g.scene.add(this.bob);
  }
  F() { return this.g.world.locations.fishing; }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, F = this.F(), inp = this.g.input;
    const atSpot = !p.vehicle && dist2(p.pos.x, p.pos.z, F.spot.x, F.spot.z) < 5;
    if (this.state === 'sell') {
      if (!this.fish?.alive) { this.state = 'go'; return; }
      this.setTarget(F.market);
      this.objective = `Leve o ${this.fishDef.name} até a peixaria`;
      if (dist2(this.fish.pos.x, this.fish.pos.z, F.market.x, F.market.z) < 4) {
        this.g.props.remove(this.fish); this.fish = null;
        this.g.pay(this.fishDef.pay, `${this.fishDef.name} vendido! 🐟`); this.g.stats('peixes'); this.state = 'go';
      }
      return;
    }
    this.setTarget(F.spot);
    if (!atSpot) { this.state = 'go'; this.bob.visible = false; this.objective = 'Vá até a ponta do píer para pescar'; return; }
    if (this.state === 'go') { this.state = 'wait'; this.wait = this.level() >= 2 ? 1 + Math.random() * 2 : 2 + Math.random() * 4; this.g.sfx.splash(); }
    this.bob.visible = true;
    const bx = F.spot.x, bz = F.spot.z + 6;
    p.ry = 0;
    if (this.state === 'wait') {
      this.wait -= dt; this.bob.position.set(bx, -0.25 + Math.sin(t * 3) * 0.05, bz);
      this.objective = 'Esperando o peixe morder... 🎣';
      if (this.wait <= 0) { this.state = 'bite'; this.window = this.level() >= 2 ? 2 : 1.3; this.g.toast('🐟 Mordeu! Aperte F (ou ✋) agora!'); this.g.sfx.tone(880, 0.15, 'square', 0.2); }
    } else if (this.state === 'bite') {
      this.window -= dt; this.bob.position.set(bx, -0.6 + Math.sin(t * 30) * 0.15, bz);
      this.objective = 'APERTE F AGORA!';
      if (inp.pressed('KeyF') || inp.pressed('Mouse0')) {
        const pool = this.perk() ? [...FISH, SHARK] : FISH;
        let roll = Math.random() * pool.reduce((a, f) => a + f.w, 0); this.fishDef = pool[0];
        for (const f of pool) { if (roll < f.w) { this.fishDef = f; break; } roll -= f.w; }
        this.fish = this.g.props.spawn('fish', p.pos.x, p.pos.y + 1.3, p.pos.z, 'job');
        this.fish.mesh.material.color.set(this.fishDef.color);
        if (this.fishDef.pay >= 150 && this.fishDef !== SHARK) this.fish.mesh.material.emissive = new THREE.Color(0x6d4c00);
        if (this.fishDef === SHARK) { this.fish.mesh.scale.multiplyScalar(3); this.fish.r = 0.9; this.g.celebrate?.(); }
        if (p.held) p.release(false, null);
        p.grab(this.fish); this.bob.visible = false; this.state = 'sell';
        this.g.toast(`Você pescou: ${this.fishDef.name}! 🎉`); this.g.sfx.success();
      } else if (this.window <= 0) { this.g.toast('O peixe escapou! 😅'); this.state = 'wait'; this.wait = 2 + Math.random() * 3; }
    }
  }
  end() { super.end(); this.bob.removeFromParent(); if (this.fish?.alive) this.g.props.remove(this.fish); }
}


// ================================================================ Queres City, campo e Lunópolis
// Pagamento: em $ na Terra, em ⭐ em Lunópolis
function recompensa(job, dinheiro, estrelas, motivo) { if (job.def.space) job.g.payStars(estrelas, motivo); else job.g.pay(dinheiro, motivo); }
const casasDa = (W, cidade) => W.cityHouses[cidade] || W.houses;

// Ônibus (Queres City e Lunópolis): passa por 4 pontos parando em cada um e volta ao terminal
class RouteJob extends Job {
  paradas() { return this.def.under ? this.g.world.paradasSub : this.g.world.paradasQueres; }
  start() { this.vehicle = this.g.spawnJobVehicle('bus', this.loc().spawn); if (this.perk()) this.vehicle.boost = 1.35; this.round(); }
  round() {
    const livres = [...this.paradas()]; let cur = this.loc().spawn; this.rota = [];
    for (let k = 0; k < 4 && livres.length; k++) {
      livres.sort((a, b) => dist2(a.x, a.z, cur.x, cur.z) - dist2(b.x, b.z, cur.x, cur.z));
      const nx = livres.splice(Math.floor(Math.random() * Math.min(2, livres.length)), 1)[0]; this.rota.push(nx); cur = nx;
    }
    this.i = 0; this.espera = 0; this.state = 'rota'; this.timer = 170;
    this.g.toast(`Nova linha: ${this.rota.length} pontos de ônibus 🚏`);
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, v = this.vehicle;
    if (this.state === 'rota') {
      this.timer -= dt;
      const s = this.rota[this.i]; this.setTarget(s);
      if (p.vehicle !== v) { this.objective = 'Entre no ônibus (E)'; return; }
      if (dist2(v.pos.x, v.pos.z, s.x, s.z) < 9 && Math.abs(v.speed()) < 2.5) {
        this.espera += dt; this.objective = `Passageiros subindo... ${Math.max(0, Math.ceil(2 - this.espera))}`;
        if (this.espera > 2) {
          this.i++; this.espera = 0; this.g.sfx.door();
          if (this.i >= this.rota.length) { this.state = 'volta'; this.g.toast('Linha completa! Volte ao terminal.'); }
        }
      } else { this.espera = 0; this.objective = `Pare no ponto de ônibus marcado (${this.i + 1}/${this.rota.length})`; }
    } else {
      const z = this.loc().spawn; this.setTarget(z);
      this.objective = this.def.under ? 'Volte com o ônibus para a estação' : 'Volte com o ônibus para o terminal';
      if (p.vehicle === v && dist2(v.pos.x, v.pos.z, z.x, z.z) < 22) {
        const bonus = Math.max(0, this.timer);
        recompensa(this, Math.round(220 + bonus * 1.2), this.timer > 0 ? 12 : 7, this.timer > 0 ? 'Viagem no horário! 🚌' : 'Viagem concluída (atrasada)');
        this.g.stats(this.def.under ? 'viagensLunares' : 'viagensOnibus'); this.round();
      }
    }
  }
}

// Carteiro: 3 cartas por rodada, entregues nas caixinhas de correio das casas de Queres City
class MailJob extends Job {
  start() { this.vehicle = this.g.spawnJobVehicle('scooter', this.loc().spawn); if (this.perk()) this.vehicle.boost = 1.4; this.state = 'pegar'; }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, z = this.loc().zone;
    if (this.state === 'pegar') {
      this.setTarget(z); this.timer = null;
      this.objective = 'Pegue as cartas nos Correios';
      if (this.near(p.pos, z, 6)) {
        const H = casasDa(this.g.world, 'queres').filter((h) => h.caixa);
        this.casas = []; for (let k = 0; k < 3; k++) { let h; for (let i = 0; i < 40; i++) { h = H[Math.floor(Math.random() * H.length)]; if (!this.casas.includes(h)) break; } this.casas.push(h); }
        this.i = 0; this.timer = 120; this.state = 'entregar';
        this.g.toast('3 cartas na bolsa! Entregue nas caixas de correio 📬'); this.g.sfx.grab();
      }
      return;
    }
    this.timer -= dt;
    const h = this.casas[this.i], c = h.caixa;
    this.setTarget(c);
    this.objective = `Leve a carta até a caixa de correio marcada (${this.i}/3)`;
    if (dist2(p.pos.x, p.pos.z, c.x, c.z) < 3.2) {
      this.i++; this.g.sfx.coin(); this.g.toast(`Carta entregue! (${this.i}/3) ✉️`);
      if (this.i >= 3) { this.g.pay(Math.round(150 + Math.max(0, this.timer) * 1.4), this.timer > 0 ? 'Cartas entregues no prazo! 📬' : 'Cartas entregues (atrasadas)'); this.g.stats('cartas'); this.state = 'pegar'; }
    }
  }
}

// Sorveteiro: crianças acenando pela cidade; pare o caminhão perto de cada uma
class IceCreamJob extends Job {
  start() { this.vehicle = this.g.spawnJobVehicle('icecream', this.loc().spawn); if (this.perk()) this.vehicle.boost = 1.4; this.kids = []; this.round(); }
  round() {
    this.limpar();
    const p = this.g.player, W = this.g.world;
    for (let k = 0; k < 4; k++) {
      let pt; for (let i = 0; i < 80; i++) { pt = W.randomSidewalk(Math.random, CITIES.queres); const d = dist2(pt.x, pt.z, p.pos.x, p.pos.z); if (d > 40 && d < 260) break; }
      const npc = this.g.peds.spawnStatic(pt.x, pt.z);
      const placa = this.g.labelSprite ? this.g.labelSprite('🍦 Quero!', '#ec407a') : null;
      if (placa) { placa.scale.set(3.2, 0.8, 1); this.g.scene.add(placa); }
      this.kids.push({ npc, placa, feito: false });
    }
    this.timer = 150;
    this.g.toast('Crianças querendo sorvete! 🍦');
  }
  limpar() { for (const k of this.kids || []) { if (k.npc) this.g.peds.remove(k.npc); k.placa?.removeFromParent(); } this.kids = []; }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, v = this.vehicle;
    this.timer -= dt;
    const falta = this.kids.filter((k) => !k.feito);
    for (const k of falta) { const a = k.npc.actor; if (k.placa) k.placa.position.set(a.pos.x, a.pos.y + 3, a.pos.z); }
    if (!falta.length) { this.round(); return; }
    let alvo = falta[0], bd = 1e9; for (const k of falta) { const d = dist2(k.npc.actor.pos.x, k.npc.actor.pos.z, v.pos.x, v.pos.z); if (d < bd) { bd = d; alvo = k; } }
    const a = alvo.npc.actor; this.setTarget({ x: a.pos.x, z: a.pos.z });
    this.objective = p.vehicle === v ? `Pare o caminhão perto da criança (${4 - falta.length}/4)` : 'Entre no caminhão de sorvete (E)';
    if (p.vehicle === v && bd < 8 && Math.abs(v.speed()) < 3) {
      alvo.feito = true; alvo.placa?.removeFromParent(); alvo.placa = null; this.g.sfx.coin();
      const n = alvo.npc; n.wave = false; setTimeout(() => this.g.peds.remove(n), 2500); alvo.npc = null;
      this.g.pay(this.timer > 0 ? 45 : 25, 'Sorvete entregue! 🍦'); this.g.stats('sorvetes');
    }
  }
  end() { super.end(); this.limpar(); }
}

// Construtor: tijolos do depósito até a obra; 4 tijolos = 1 andar novo no prédio
class BuildJob extends CarryJob {
  start() { this.round(); }
  round() {
    const d = this.g.world.locations.deposito;
    this.items = this.spawnAround('brick', d.x, d.z, 4, 2.5);
    this.total = 4; this.done = 0;
    this.g.toast('Tijolos chegaram no depósito! Leve até a obra 🧱');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, alvo = this.g.world.locations.obraEntrega, obra = this.g.world.obra;
    if (this.perk()) this.magnet(this.items, alvo, 12);
    for (const it of this.items) if (it.alive && dist2(it.pos.x, it.pos.z, alvo.x, alvo.z) < 4.5) { this.g.props.remove(it); this.done++; this.g.sfx.grab(); }
    const holding = this.items.includes(p.held);
    const it = holding ? null : this.nearestItem(this.items, p.pos);
    this.setTarget(holding || !it ? alvo : { x: it.pos.x, z: it.pos.z });
    this.objective = holding ? `Leve os tijolos até a obra (${this.done}/4)` : `Pegue os tijolos (F) no depósito (${this.done}/4)`;
    if (this.done >= this.total) {
      if (obra.prontos < obra.andares.length) { obra.andares[obra.prontos].visible = true; obra.prontos++; }
      this.g.celebrate?.();
      if (obra.prontos >= obra.andares.length) {
        this.g.pay(420, 'Prédio pronto! A cidade cresceu 🏢'); this.g.stats('andares');
        for (let k = 2; k < obra.andares.length; k++) obra.andares[k].visible = false; obra.prontos = 2;
        this.g.toast('Começou uma obra nova!');
      } else { this.g.pay(140, `Andar ${obra.prontos} pronto! 🏗️`); this.g.stats('andares'); }
      this.round();
    }
  }
}

// Jardineiro: 3 canteiros murchos por vez; a água da mangueira faz as flores abrirem
class GardenJob extends Job {
  start() { this.round(); }
  round() {
    const C = [...this.g.world.canteiros].sort(() => Math.random() - 0.5);
    this.alvos = C.slice(0, 3);
    for (const c of this.alvos) { c.agua = 0; this.pintar(c); }
    this.g.toast('3 canteiros estão murchos! Pegue a mangueira 🌻');
  }
  pintar(c) {
    const k = Math.min(1, c.agua / 100);
    for (const f of c.flores) { f.scale.setScalar(0.45 + k * 0.75); f.children[1].material.color.copy(murcha).lerp(f.userData.cor, k); }
  }
  canSpray() { return true; }
  waterHit(x, y, z) {
    for (const c of this.alvos) {
      if (c.agua >= 100) continue;
      if (Math.abs(c.x - x) < 2.4 && Math.abs(c.z - z) < 2.4 && y < 2.2) { c.agua += this.perk() ? 2.4 : 0.8; this.pintar(c); return true; }
    }
    return false;
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player;
    for (const c of this.alvos) if (c.agua >= 100 && !c.pago) { c.pago = true; this.g.sfx.success(); this.g.pay(75, 'As flores abriram! 🌸'); this.g.stats('jardins'); }
    const falta = this.alvos.filter((c) => c.agua < 100);
    if (!falta.length) { for (const c of this.alvos) c.pago = false; this.round(); return; }
    let alvo = falta[0], bd = 1e9; for (const c of falta) { const d = dist2(c.x, c.z, p.pos.x, p.pos.z); if (d < bd) { bd = d; alvo = c; } }
    this.setTarget(alvo);
    this.objective = bd < 9 ? `Segure o clique (ou 💧) apontando para o canteiro: ${Math.round(alvo.agua)}%` : `Vá até o canteiro murcho (${3 - falta.length}/3)`;
  }
  end() { super.end(); for (const c of this.g.world.canteiros) { c.agua = 100; c.pago = false; this.pintar(c); } }
}
const murcha = new THREE.Color(0x8d6e63);

// Fazendeiro: abóboras da plantação na caçamba da picape, depois para o Mercado de Queres City
class FarmJob extends CarryJob {
  start() { this.vehicle = this.g.spawnJobVehicle('pickup', this.loc().spawn); this.round(); }
  round() {
    const f = this.g.world.locations.farmField;
    this.items = this.spawnAround('pumpkin', f.x, f.z, 6, 30);
    this.total = this.items.length; this.done = 0; this.state = 'colher';
    this.g.toast('As abóboras estão no ponto! Colha todas 🎃');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, v = this.vehicle;
    if (this.state === 'colher') {
      this.done += this.intoTruck(this.items, v);
      this.showRear(v);
      const holding = this.items.includes(p.held);
      const it = holding ? null : this.nearestItem(this.items, p.pos);
      this.setTarget(holding ? v.rearPoint() : it ? { x: it.pos.x, z: it.pos.z } : null);
      this.objective = `Jogue as abóboras na caçamba da picape (${this.done}/${this.total})`;
      if (this.done >= this.total) { this.state = 'vender'; this.g.toast('Caçamba cheia! Leve ao Mercado de Queres City 🛒'); }
    } else {
      if (this.truckMarker) this.truckMarker.visible = false;
      const m = this.g.world.locations.market.drop; this.setTarget(m);
      this.objective = 'Leve a picape até o Mercado de Queres City';
      if (dist2(v.pos.x, v.pos.z, m.x, m.z) < 16) { this.g.pay(300, 'Colheita vendida no mercado! 🎃'); this.g.stats('colheitas'); this.round(); }
    }
  }
}

// Cogumelos de Lunópolis: colher, jogar no rover e levar à Lanchonete Espacial
class MushroomJob extends CarryJob {
  start() { this.vehicle = this.g.spawnJobVehicle('rover', this.loc().spawn); this.round(); }
  round() {
    const f = this.g.world.locations.mushfarm.campo;
    this.items = this.spawnAround('mushroom', f.x, f.z, 6, 18);
    this.total = this.items.length; this.done = 0; this.state = 'colher';
    this.g.toast('Cogumelos maduros! 🍄');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, v = this.vehicle;
    if (this.state === 'colher') {
      this.done += this.intoTruck(this.items, v);
      this.showRear(v);
      const holding = this.items.includes(p.held);
      const it = holding ? null : this.nearestItem(this.items, p.pos);
      this.setTarget(holding ? v.rearPoint() : it ? { x: it.pos.x, z: it.pos.z } : null);
      this.objective = `Jogue os cogumelos na traseira do rover (${this.done}/${this.total})`;
      if (this.done >= this.total) { this.state = 'levar'; this.g.toast('Leve os cogumelos para a Lanchonete Espacial 🍔'); }
    } else {
      if (this.truckMarker) this.truckMarker.visible = false;
      const z = this.g.world.locations.lunch.spawn; this.setTarget(z);
      this.objective = 'Leve o rover até a Lanchonete Espacial';
      if (dist2(v.pos.x, v.pos.z, z.x, z.z) < 18) { this.g.payStars(10, 'Cogumelos entregues! 🍄'); this.g.stats('cogumelos'); this.round(); }
    }
  }
}

// Eletricista de Lunópolis: 3 postes queimados (soltando faíscas), fique perto para consertar
class ElectricianJob extends Job {
  start() { this.faiscas = []; this.round(); }
  round() {
    const P = this.g.world.postes.under, p = this.g.player;
    const perto = P.filter((q) => { const d = dist2(q[0], q[1], p.pos.x, p.pos.z); return d > 30 && d < 300; });
    const lista = (perto.length >= 3 ? perto : P).slice().sort(() => Math.random() - 0.5).slice(0, 3);
    this.list = lista.map(([x, z]) => ({ x, z })); this.i = 0; this.prog = 0;
    this.g.toast('3 postes queimaram em Lunópolis! 💡');
  }
  update(dt, t) {
    super.update(dt, t);
    const a = this.list[this.i], p = this.g.player;
    this.setTarget(a);
    if (!this.faisca) {
      fireTextures();
      this.faisca = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, color: 0x80d8ff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      this.g.scene.add(this.faisca);
    }
    this.faisca.position.set(a.x, 6.2, a.z); const sc = Math.floor(t * 10) % 3 === 0 ? 1.6 : 0.6; this.faisca.scale.set(sc, sc, 1);
    const close = !p.vehicle && dist2(p.pos.x, p.pos.z, a.x, a.z) < 4.5;
    if (close) this.prog += dt; else this.prog = Math.max(0, this.prog - dt);
    const need = this.perk() ? 1 : 3;
    this.objective = close ? `Consertando o poste... ${Math.min(100, Math.round(this.prog / need * 100))}%` : `Vá até o poste que solta faíscas, a pé (${this.i}/3)`;
    if (this.prog >= need) {
      this.g.sfx.success(); this.i++; this.prog = 0;
      if (this.i >= 3) { this.g.payStars(9, 'Lunópolis iluminada de novo! 💡'); this.g.stats('lampadas'); this.round(); }
    }
  }
  end() { super.end(); this.faisca?.removeFromParent(); }
}

// Mecânico de Robôs: robô quebrado na rua → traseira do rover → Oficina de Robôs
class RobotJob extends ParamedicJob {
  start() { this.vehicle = this.g.spawnJobVehicle('rover', this.loc().spawn); if (this.perk()) this.vehicle.boost = 1.4; this.next(); }
  next() {
    const p = this.g.player;
    let pt; for (let i = 0; i < 100; i++) { pt = this.g.world.randomSidewalk(Math.random, CITIES.under); const d = dist2(pt.x, pt.z, p.pos.x, p.pos.z); if (d > 60 && d < 260) break; }
    this.npc = this.g.peds.spawnStatic(pt.x, pt.z, { shirt: 0x90a4ae, pants: 0x607d8b, skin: 0xb0bec5, hat: 'none', suit: 'robot' }); this.npc.wave = false;
    this.npc.actor.noGetUp = true; this.npc.actor.knock(0, 2, 0, 2);
    this.state = 'find'; this.timer = 100;
    this.g.toast('🤖 Um robô quebrou na rua!');
  }
  update(dt, t) {
    Job.prototype.update.call(this, dt, t);
    const p = this.g.player, v = this.vehicle, z = this.loc().spawn;
    this.timer -= dt;
    if (this.state === 'find') {
      const a = this.npc.actor;
      this.showRear(v);
      const holding = p.held === a;
      this.setTarget(holding ? v.rearPoint() : { x: a.pos.x, z: a.pos.z });
      this.objective = holding ? 'Coloque o robô na traseira do rover' : 'Vá até o robô quebrado e pegue (F)';
      const r = v.rearPoint();
      if (dist2(a.pos.x, a.pos.z, r.x, r.z) < 3.4) {
        if (p.held === a) p.held = null;
        this.g.peds.remove(this.npc); this.npc = null; this.state = 'drive'; this.g.sfx.door();
        if (this.truckMarker) this.truckMarker.visible = false;
        this.g.toast('Robô no rover! Leve à Oficina 🔧');
      }
    } else {
      this.setTarget(z);
      this.objective = 'Leve o rover até a Oficina de Robôs';
      if (dist2(v.pos.x, v.pos.z, z.x, z.z) < 18) { this.g.payStars(this.timer > 0 ? 10 : 6, this.timer > 0 ? 'Robô consertado! 🤖' : 'Robô consertado (demorou...)'); this.g.stats('robos'); this.next(); }
    }
  }
}

// Caçador de Gemas: da Mina até o Laboratório (ou jogue no rover)
class GemJob extends CarryJob {
  start() { this.vehicle = this.g.spawnJobVehicle('rover', this.loc().spawn); this.round(); }
  round() {
    const f = this.g.world.locations.gemmine.campo;
    this.items = this.spawnAround('gem', f.x, f.z, 6, 18);
    this.total = this.items.length; this.done = 0;
    this.g.toast('Gemas novas na mina! 💠');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, lab = this.g.world.locations.lab.zone;
    if (this.perk()) this.magnet(this.items, lab, 15);
    for (const it of this.items) if (it.alive && dist2(it.pos.x, it.pos.z, lab.x, lab.z) < 4.5) { this.g.props.remove(it); this.done++; this.g.sfx.coin(); }
    this.done += this.intoTruck(this.items, this.vehicle);
    this.showRear(this.vehicle);
    const holding = this.items.includes(p.held);
    const it = holding ? null : this.nearestItem(this.items, p.pos);
    this.setTarget(holding || !it ? lab : { x: it.pos.x, z: it.pos.z });
    this.objective = `Leve as gemas ao Laboratório ou jogue na traseira do rover (${this.done}/${this.total})`;
    if (this.done >= this.total) { this.g.payStars(12, 'Gemas no laboratório! 💠'); this.g.stats('gemas'); this.round(); }
  }
}

// Lanche espacial: igual à pizza, para as casas-cápsula de Lunópolis
class LunchJob extends Job {
  start() { this.vehicle = this.g.spawnJobVehicle('rover', this.loc().spawn); this.state = 'pegar'; this.lanche = null; }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, z = this.loc().zone;
    if (this.state === 'pegar') {
      this.setTarget(z); this.timer = null;
      this.objective = 'Pegue o lanche na Lanchonete Espacial';
      if (this.near(p.pos, z, 5)) {
        this.lanche = this.g.props.spawn('lunch', z.x, 1.5, z.z, 'job');
        if (!p.held && !p.vehicle) p.grab(this.lanche);
        const H = casasDa(this.g.world, 'under'); this.casa = H[Math.floor(Math.random() * H.length)];
        this.timer = Math.round(clamp(dist2(z.x, z.z, this.casa.x, this.casa.z) / 6 + 25, 40, 110));
        this.state = 'entregar'; this.g.toast('Lanche quentinho! Entregue na casa marcada 🍔');
      }
      return;
    }
    this.timer -= dt; this.setTarget(this.casa);
    if (!this.lanche?.alive) { this.state = 'pegar'; return; }
    this.objective = p.held === this.lanche ? 'Leve o lanche até a porta da casa marcada' : 'Pegue o lanche (F) e leve até a casa';
    if (this.near(this.lanche.pos, this.casa, 3.8)) {
      this.g.props.remove(this.lanche); this.lanche = null;
      this.g.payStars(this.timer > 0 ? 6 : 3, this.timer > 0 ? 'Lanche entregue quentinho! 🍔' : 'Lanche entregue frio...');
      this.g.stats('lanches'); this.state = 'pegar';
    }
  }
  end() { super.end(); if (this.lanche?.alive) this.g.props.remove(this.lanche); }
}

// ================================================================ missões (uma vez só, com prêmio)
const anelMat = () => new THREE.MeshBasicMaterial({ color: 0xffeb3b, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
// Corrida da Estrada: de Queres City até Bento City e de volta, passando pelos anéis
class RaceMission extends Job {
  start() {
    const W = this.g.world, ch = W.locations.cityhall;
    // o esportivo espera na rua ao norte da Prefeitura, virado para Bento City (oeste)
    this.vehicle = this.g.spawnJobVehicle('sport', { x: ch.x, z: -3.5, ry: -Math.PI / 2 });
    const pts = [[888, 0], [630, 0], [372, 0], [0, 0], [-222, 0], [0, 0], [372, 0], [630, 0], [888, 0], [ch.x, 0]];
    this.aneis = pts.map(([x, z]) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(6, 0.5, 8, 32), anelMat());
      m.position.set(x, 4, z); m.rotation.y = Math.PI / 2; this.g.scene.add(m); return m;
    });
    this.i = 0; this.timer = 190;
    this.g.toast('Corrida! Passe pelos anéis até Bento City e volte 🏁');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, v = this.vehicle, a = this.aneis[this.i];
    this.timer -= dt;
    a.material.color.set(0x00e676);
    this.setTarget({ x: a.position.x, z: a.position.z });
    this.objective = p.vehicle === v ? `Passe pelo anel verde (${this.i}/${this.aneis.length})` : 'Entre no esportivo (E) e corra!';
    if (p.vehicle === v && dist2(v.pos.x, v.pos.z, a.position.x, a.position.z) < 9) {
      a.material.opacity = 0.15; a.material.color.set(0xffffff); this.i++; this.g.sfx.coin();
      if (this.i >= this.aneis.length) { this.g.finishMission('corrida'); return; }
    }
    if (this.timer <= 0) { this.g.toast('O tempo acabou! Tente de novo na Prefeitura ⏱️'); this.g.sfx.fail(); this.g.jobs.quit(true); }
  }
  end() { super.end(); for (const a of this.aneis || []) a.removeFromParent(); if (this.vehicle && this.g.vehicles.includes(this.vehicle) && this.g.player.vehicle !== this.vehicle) this.g.removeVehicle(this.vehicle); }
}

// Gol de Placa: 3 gols no Estádio Queres
class GoalMission extends Job {
  start() {
    const S = this.g.world.locations.stadium;
    this.bolas = [-3, 0, 3].map((dz) => this.g.props.spawn('ball', S.x, 1.2, S.z + dz, 'job'));
    this.gols = 0; this.timer = 120; this.S = S;
    this.g.toast('Faça 3 gols! ⚽');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, S = this.S;
    this.timer -= dt;
    for (const b of this.bolas) {
      if (!b.alive) continue;
      const dentro = S.goals.some((g) => (b.pos.x - g.x) * g.dir > 0 && (b.pos.x - g.x) * g.dir < 1.7 && Math.abs(b.pos.z - g.z) < 3.4 && b.pos.y < 2.6);
      if (dentro) { this.gols++; this.g.props.remove(b); this.g.celebrate?.(); this.g.toast(`GOOOL! ⚽ (${this.gols}/3)`); }
    }
    const vivas = this.bolas.filter((b) => b.alive);
    if (this.gols >= 3) { this.g.finishMission('gol'); return; }
    if (!vivas.length) this.bolas.push(this.g.props.spawn('ball', S.x, 1.2, S.z, 'job'));
    let alvo = vivas[0], bd = 1e9; for (const b of vivas) { const d = dist2(b.pos.x, b.pos.z, p.pos.x, p.pos.z); if (d < bd) { bd = d; alvo = b; } }
    const segurando = vivas.includes(p.held);
    this.setTarget(segurando || !alvo ? S.goals[p.pos.x > S.x ? 1 : 0] : { x: alvo.pos.x, z: alvo.pos.z });
    this.objective = segurando ? `Arremesse (G) a bola no gol! (${this.gols}/3)` : `Corra até a bola e chute no gol (ou pegue com F) (${this.gols}/3)`;
    if (this.timer <= 0) { this.g.toast('Fim de jogo! Tente de novo ⏱️'); this.g.sfx.fail(); this.g.jobs.quit(true); }
  }
  end() { super.end(); for (const b of this.bolas || []) if (b.alive) this.g.props.remove(b); }
}

// Caça ao Tesouro: 5 chaves douradas com pistas, e o baú no farol
const PISTAS = [
  ['museum', 0, 8, 'A 1ª chave está onde guardam coisas antigas: o Museu! 🏺'],
  ['qpark', 10, 2, 'A 2ª chave está onde a roda gira lá no alto: a roda-gigante! 🎡'],
  ['stadium', 8, 0, 'A 3ª chave está onde a torcida grita gol: o estádio! ⚽'],
  ['market', 8, 20, 'A 4ª chave está onde vendem frutas e abóboras: o Mercado! 🛒'],
  ['construction', -8, 18, 'A 5ª chave está onde o prédio cresce: a obra! 🏗️'],
];
class TreasureMission extends Job {
  start() {
    const L = this.g.world.locations;
    this.chaves = PISTAS.map(([k, dx, dz, txt]) => {
      const l = L[k]; const pos = { x: l.x + dx, z: l.z + dz };
      const g = chaveDourada(); g.position.set(pos.x, 1.4, pos.z); g.visible = false; this.g.scene.add(g);
      return { pos, txt, g };
    });
    this.i = 0; this.mostrar();
  }
  mostrar() {
    if (this.i < this.chaves.length) { const c = this.chaves[this.i]; c.g.visible = true; this.g.toast(c.txt); }
    else {
      const f = this.g.world.locations.farol;
      this.bau = bau(); this.bau.position.set(f.zone.x, 0.1, f.zone.z); this.g.scene.add(this.bau);
      this.g.toast('Você tem as 5 chaves! O baú está no farol da praia 🗼');
    }
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player;
    if (this.i < this.chaves.length) {
      const c = this.chaves[this.i]; c.g.rotation.y = t * 2; c.g.position.y = 1.4 + Math.sin(t * 3) * 0.2;
      this.setTarget(c.pos); this.objective = `Ache a chave dourada (${this.i}/5)`;
      if (dist2(p.pos.x, p.pos.z, c.pos.x, c.pos.z) < 2.6 && Math.abs(p.pos.y - 1) < 3) { c.g.removeFromParent(); this.i++; this.g.sfx.success(); this.mostrar(); }
      return;
    }
    const f = this.g.world.locations.farol.zone; this.setTarget(f);
    this.objective = 'Leve as 5 chaves até o baú no farol da praia';
    if (dist2(p.pos.x, p.pos.z, f.x, f.z) < 3) { this.bau.userData.tampa.rotation.x = -1.2; this.g.finishMission('tesouro'); }
  }
  end() { super.end(); for (const c of this.chaves || []) c.g.removeFromParent(); const b = this.bau; if (b) setTimeout(() => b.removeFromParent(), 4000); }
}
function chaveDourada() {
  const ouro = new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.9, roughness: 0.25, emissive: 0x8d6e00, emissiveIntensity: 0.5 });
  const g = new THREE.Group();
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.08, 8, 20), ouro); aro.position.y = 0.45; g.add(aro);
  const haste = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.8, 0.1), ouro); haste.position.y = -0.1; g.add(haste);
  const dente = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.1, 0.1), ouro); dente.position.set(0.12, -0.4, 0); g.add(dente);
  return g;
}
function bau() {
  const madeira = new THREE.MeshStandardMaterial({ color: 0x8d5a2b, roughness: 0.7 }), ouro = new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.9, roughness: 0.3 });
  const g = new THREE.Group();
  const caixa = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 0.9), madeira); caixa.position.y = 0.4; caixa.castShadow = true; g.add(caixa);
  const piv = new THREE.Group(); piv.position.set(0, 0.8, -0.45); g.add(piv);
  const tampa = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.3, 0.95), madeira); tampa.position.set(0, 0.15, 0.45); piv.add(tampa);
  for (const x of [-0.5, 0.5]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.95), ouro); f.position.set(x, 0.42, 0); g.add(f); }
  const moedas = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.12, 16), ouro); moedas.position.y = 0.78; g.add(moedas);
  g.userData.tampa = piv;
  return g;
}

// Missão Secreta da Lua: 3 cristais-chave nas crateras e a porta da Cratera Gigante
class SecretMission extends Job {
  start() {
    const W = this.g.world;
    this.chaves = W.chavesLua.map((c) => {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.7), new THREE.MeshStandardMaterial({ color: 0x80ffff, emissive: 0x00e5ff, emissiveIntensity: 1.6, flatShading: true }));
      m.scale.y = 1.7; m.position.set(c.x, c.y + 1.4, c.z); this.g.scene.add(m);
      return { ...c, m, pega: false };
    });
    this.state = 'chaves';
    this.g.toast('📡 O sinal mostra 3 cristais-chave no fundo das crateras!');
  }
  update(dt, t) {
    super.update(dt, t);
    const p = this.g.player, W = this.g.world;
    if (this.state === 'chaves') {
      const falta = this.chaves.filter((c) => !c.pega);
      for (const c of falta) { c.m.rotation.y = t * 2; c.m.position.y = c.y + 1.4 + Math.sin(t * 3) * 0.25; }
      let alvo = falta[0], bd = 1e9; for (const c of falta) { const d = dist2(c.x, c.z, p.pos.x, p.pos.z); if (d < bd) { bd = d; alvo = c; } }
      this.setTarget({ x: alvo.x, z: alvo.z, y: alvo.y });
      this.objective = `Desça nas crateras e pegue os cristais-chave (${3 - falta.length}/3)`;
      if (bd < 2.8 && Math.abs(p.pos.y - alvo.y) < 3) {
        alvo.pega = true; alvo.m.removeFromParent(); this.g.sfx.success();
        if (falta.length === 1) { this.state = 'porta'; this.g.toast('Os 3 cristais brilham juntos! Vá até o fundo da Cratera Gigante 🕳️'); }
        else this.g.toast(`Cristal-chave encontrado! (${4 - falta.length}/3) 💎`);
      }
      return;
    }
    const d = W.locations.elevatorMoon; this.setTarget(d);
    const perto = dist2(p.pos.x, p.pos.z, d.x, d.z) < 9;
    this.objective = perto ? 'Aperte E para encaixar os cristais na porta secreta' : 'Desça até o fundo da Cratera Gigante';
    if (this.state === 'porta' && perto && !p.vehicle && this.g.input.pressed('KeyE')) {
      this.state = 'abrindo'; W.portaSecreta.alvo = 1; this.g.sfx.fanfare?.();
      this.g.toast('A porta secreta está abrindo... 😮');
      setTimeout(() => this.g.finishMission('secreta'), 2500);
    }
  }
  end() { super.end(); for (const c of this.chaves || []) c.m.removeFromParent(); }
}

const CLASSES = {
  bus: RouteJob, lunarbus: RouteJob, mail: MailJob, icecream: IceCreamJob, builder: BuildJob, gardener: GardenJob, farmer: FarmJob,
  mushroom: MushroomJob, electrician: ElectricianJob, robots: RobotJob, gems: GemJob, lunch: LunchJob,
  corrida: RaceMission, gol: GoalMission, tesouro: TreasureMission, secreta: SecretMission,
  pilot: PilotJob, helirescue: HeliRescueJob, paramedic: ParamedicJob, police: PoliceJob, fisher: FisherJob, pizza: PizzaJob, taxi: TaxiJob, garbage: GarbageJob, moving: MovingJob, fire: FireJob, mining: MiningJob, spacedelivery: SpaceDeliveryJob, repair: RepairJob, spacemission: SpaceMissionJob };

export class JobManager {
  constructor(g) { this.g = g; this.current = null; }
  start(key) {
    this.quit(true);
    this.current = new CLASSES[key](this.g, key);
    this.current.start();
    evento('emprego_iniciado', { emprego: key });
    this.g.toast(JOBS[key].hidden ? `${JOBS[key].icon} ${JOBS[key].name} começou!` : `Você começou a trabalhar como ${JOBS[key].name}! ${JOBS[key].icon}`);
    this.g.sfx.success();
    if (!JOBS[key].hidden) this.g.onJobStart?.(key);
  }
  quit(silent) {
    if (!this.current) return;
    const key = this.current.key;
    this.current.end();
    this.current = null;
    this.g.onJobEnd?.();
    if (!silent) { evento('emprego_abandonado', { emprego: key }); this.g.toast('Você saiu do emprego.'); }
  }
  update(dt, t) { this.current?.update(dt, t); }
}
