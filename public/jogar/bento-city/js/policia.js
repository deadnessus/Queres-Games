// Polícia: quem comete crimes (roubar carro com motorista, atropelar alguém, bater num carro de propósito)
// fica PROCURADO. Viaturas com sirene vão atrás da pessoa. Só param quando ela chega em casa (Minha Casa).
// Encostar na viatura (em cima ou nos lados, menos na frente e na traseira) = pego: perde todo o dinheiro.
// Tudo acontece só neste aparelho (as viaturas não vão para o online).
import { roadLine, zoneOf } from './world.js';
import { clamp, wrapAngle } from './util.js';

const MSG = {
  roubar: '🚨 Você roubou um carro! A polícia está atrás de você. Fuja para casa 🏠',
  atropelar: '🚨 Você atropelou alguém! A polícia está atrás de você. Fuja para casa 🏠',
  bater: '🚨 Você bateu num carro! A polícia está atrás de você. Fuja para casa 🏠',
};

export class Policia {
  // ctx: { player, world, vehicles, spawnVehicle, removeVehicle, exitVehicle, toast, sfx, save, persist, ativo, marcarCasa }
  constructor(ctx) {
    Object.assign(this, ctx);
    this.nivel = 0; this.carros = []; this.pegoT = 0; this.cool = 0; this.sireneT = 0;
    this.el = document.getElementById('procurado');
  }

  crime(tipo) {
    if (!this.ativo() || zoneOf(this.player.pos.x) !== 'earth' || this.cool > 0) return;
    this.cool = 2;
    const novo = this.nivel === 0;
    this.nivel = Math.min(3, this.nivel + 1);
    this.toast(novo ? MSG[tipo] : `🚨 Mais um crime! Agora são ${this.nivel} viaturas atrás de você.`);
    this.sfx.tone(880, 0.3, 'square', 0.1); setTimeout(() => this.sfx.tone(660, 0.3, 'square', 0.1), 300);
    while (this.carros.filter((v) => v.policia && v.ai).length < this.nivel) this.novaViatura();
    if (novo) this.marcarCasa(true);
    this.hud();
  }

  // viatura numa rua perto da pessoa (mais ou menos 60 m, atrás dela)
  novaViatura() {
    const p = this.player.vehicle ? this.player.vehicle.pos : this.player.pos;
    let melhor = null;
    for (let k = 0; k < 8; k++) {
      const a = Math.random() * Math.PI * 2, d = 55 + Math.random() * 25;
      let x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d;
      // encosta na rua mais perto (as ruas são linhas da grade)
      const rx = this.ruaPerto(x), rz = this.ruaPerto(z);
      if (Math.abs(rx - x) < Math.abs(rz - z)) x = rx; else z = rz;
      if (this.world.isWater(x, z) || this.world.pointBlocked(x, 1, z)) continue;
      melhor = { x, z }; break;
    }
    if (!melhor) melhor = { x: p.x + 40, z: p.z + 40 };
    const v = this.spawnVehicle('police', melhor.x, melhor.z, Math.atan2(p.x - melhor.x, p.z - melhor.z));
    v.policia = true; v.sirenOn = true; v.driver = 'ai'; v.parado = 0;
    v.ai = { control: (dt) => this.dirigir(v, dt) };
    this.carros.push(v);
    return v;
  }
  ruaPerto(c) {
    let best = c, bd = 1e9;
    for (let k = -20; k < 40; k++) { const r = roadLine(k), d = Math.abs(r - c); if (d < bd) { bd = d; best = r; } }
    return best;
  }

  // a viatura vai direto atrás da pessoa
  dirigir(v, dt) {
    const p = this.player.vehicle ? this.player.vehicle.pos : this.player.pos;
    const dx = p.x - v.pos.x, dz = p.z - v.pos.z, dist = Math.hypot(dx, dz);
    const diff = wrapAngle(Math.atan2(dx, dz) - v.ry);
    let thr = dist > 7 ? 1 : 0.25;
    if (Math.abs(diff) > 2.3 && dist < 20) thr = -0.7; // está de costas e perto: dá ré
    // presa numa parede ou muito longe: aparece de novo perto da pessoa
    const sp = Math.hypot(v.vel.x, v.vel.z);
    v.parado = sp < 1.5 && dist > 10 ? v.parado + dt : 0;
    if (v.parado > 3 || dist > 160) { v.parado = 0; this.reposicionar(v); }
    return { throttle: thr, steer: clamp(-diff * 2.2, -1, 1), handbrake: dist < 4 };
  }
  reposicionar(v) {
    this.removeVehicle(v);
    const i = this.carros.indexOf(v); if (i >= 0) this.carros.splice(i, 1);
    if (this.nivel > 0) this.novaViatura();
  }

  update(dt) {
    if (this.cool > 0) this.cool -= dt;
    if (!this.nivel) return;
    const pl = this.player;
    if (!this.ativo() || zoneOf(pl.pos.x) !== 'earth') { this.limpar(); return; }
    // chegou em casa: a polícia desiste
    const casa = this.world.locations.home.zone;
    if (Math.hypot(pl.pos.x - casa.x, pl.pos.z - (casa.z - 10)) < 26 && Math.abs(pl.pos.x - casa.x) < 22) {
      this.limpar(); this.toast('🏠 Você chegou em casa! A polícia desistiu.', 'money'); this.sfx.success(); return;
    }
    // pego: encostou na viatura (em cima ou nos lados; a frente com as luzes e a placa e a traseira não contam)
    let perto = 1e9, encostou = false;
    for (const v of this.carros) {
      if (!v.ai) continue;
      perto = Math.min(perto, Math.hypot(v.pos.x - pl.pos.x, v.pos.z - pl.pos.z));
      if (this.encostou(v)) encostou = true;
    }
    this.pegoT = encostou ? this.pegoT + dt : 0;
    if (this.pegoT > 0.1) { this.pego(); return; }
    // sirene
    this.sireneT += dt;
    if (perto < 100 && this.sireneT > 0.45) { this.sireneT = 0; this.alt = !this.alt; this.sfx.tone(this.alt ? 950 : 700, 0.4, 'sine', 0.05 * (1 - perto / 110)); }
  }

  // a pessoa (ou o carro dela) está encostando nesta viatura?
  encostou(v) {
    const pl = this.player, d = v.def, meioL = d.len / 2, meioW = d.wid / 2, topo = v.y + d.h;
    if (pl.vehicle) {
      // carro com carro: o centro do carro da pessoa ao lado da viatura (não na frente nem atrás dela)
      const o = pl.vehicle, lp = v.toLocal(o.pos.x, o.pos.z);
      return Math.abs(lp.x) < meioW + o.def.wid / 2 + 0.25 && Math.abs(lp.z) < meioL - 0.3 && Math.abs(o.y - v.y) < 2.5;
    }
    const lp = v.toLocal(pl.pos.x, pl.pos.z);
    if (Math.abs(lp.x) > meioW + 0.6 || Math.abs(lp.z) > meioL + 0.6) return false; // longe
    if (pl.pos.y > topo + 1 || pl.pos.y < v.y - 1) return false;
    if (pl.pos.y > topo - 0.5) return true; // em cima do carro
    return Math.abs(lp.z) < meioL - 0.7; // nos lados; na frente (luzes e placa) e na traseira, não
  }

  pego() {
    const perdeu = this.save.money;
    this.save.money = 0; this.persist();
    if (this.player.vehicle) this.exitVehicle();
    this.limpar();
    this.toast(`🚓 A polícia te pegou! Você perdeu todo o seu dinheiro ($${perdeu}).`);
    this.sfx.fail();
  }

  limpar() {
    this.nivel = 0; this.pegoT = 0;
    for (const v of this.carros) if (v.driver !== 'local') this.removeVehicle(v);
    this.carros = [];
    this.marcarCasa(false);
    this.hud();
  }

  hud() {
    if (!this.el) return;
    this.el.classList.toggle('hidden', !this.nivel);
    this.el.textContent = `${'🚨'.repeat(this.nivel)} Procurado! Fuja para casa 🏠`;
  }
}
