// HUD: vida sempre visível, arma, mira por arma, números de dano, indicadores ?/!, bússola, minimapa, avisos.
import * as THREE from 'three';
import { G, Bus } from './ctx.js';
import { Input } from '../core/input.js';
import { clamp, angDiff, esc, TAU } from '../core/utils.js';
import { districtAt, DISTRICTS, MAP, SERRA } from '../world/layout.js';
import { ITEMS, RARITY, WEAPONS, magSize } from './items.js';
import { drawCity } from '../world/cidade.js';

const $ = (id) => document.getElementById(id);
const _v = new THREE.Vector3();
const CS_NAMES = ['pistol', 'circle', 'cross', 'shotgun', 'sniper', 'plasma', 'launcher', 'fist'];

export class HUD {
  constructor(ctx) {
    this.c = ctx; // { camera, player, combat, inv, aliens, npcs, missions, loot, world, sky, levels }
    this.el = {}; for (const id of ['hud', 'hpBar', 'hpGhost', 'hpNum', 'shBar', 'armNum', 'stBar', 'wName', 'wMag', 'wRes', 'wAlt', 'qBall', 'qGren', 'qMed', 'qBag', 'crosshair', 'hitmarker', 'scope', 'prompt', 'promptKey', 'promptText', 'promptRing', 'notifs', 'banner', 'bannerSub', 'bannerTitle', 'hint', 'timer', 'radio', 'radioWho', 'radioText', 'lowAmmo', 'indicators', 'dmgDir', 'vignette', 'minimap', 'clock', 'sunIcon', 'district', 'compassStrip', 'compassMark', 'stealth', 'stealthText', 'stealthIcon', 'tracker', 'trkTitle', 'trkObj', 'tInteract', 'mmPlayer']) this.el[id] = $(id);
    this.ring = this.el.promptRing.querySelector('circle');
    this.mm = this.el.minimap.getContext('2d');
    this.inds = new Map(); this.tags = new Map(); this.nums = []; this.dirs = [];
    { // efeitos de status: ícones sob a vida e tinta na tela
      const st = document.createElement('div'); st.id = 'statusFx'; st.style.cssText = 'display:flex;gap:6px;margin-top:4px;font:600 12px system-ui,sans-serif;flex-wrap:wrap'; (document.getElementById('vitals') || document.body).appendChild(st); this.stEl = st;
      const tn = document.createElement('div'); tn.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;transition:opacity .25s'; document.body.appendChild(tn); this.tintEl = tn; this.stKey = '';
    }
    this.ghost = 100; this.hpShown = -1; this.lastHp = 100; this.hm = 0; this.bannerT = 0; this.hintT = 0; this.radioQ = []; this.radioT = 0; this.mmT = 0;
    // mira: elementos extras para os estilos
    const ch = this.el.crosshair; for (const k of ['ring', 'arc', 'chev', 'pips']) { const i = document.createElement('i'); i.className = 'x ' + k; ch.appendChild(i); }
    this.csCur = '';
    // marcador de objetivo na tela
    this.mk = document.createElement('div'); this.mk.className = 'mk hidden'; this.mk.innerHTML = '<i></i><span></span>'; this.el.indicators.appendChild(this.mk);
    this.buildCompass();
    this.hook();
  }
  hook() {
    Bus.notify = (txt, cls, r) => this.notify(txt, cls, r);
    Bus.radio = (who, txt, dur) => { this.radioQ.push({ who, txt, dur: dur || 4 }); };
    Bus.banner = (title, sub) => { this.el.bannerTitle.textContent = title; this.el.bannerSub.textContent = sub || ''; this.el.banner.classList.remove('hidden'); this.el.banner.classList.remove('bin'); void this.el.banner.offsetWidth; this.el.banner.classList.add('bin'); this.bannerT = 4; };
    Bus.hint = (txt, dur) => { this.el.hint.innerHTML = esc(Input.text(txt)).replace(/\[([^\]]+)\]/g, '<i class="k">$1</i>'); this.el.hint.classList.remove('hidden'); this.hintT = dur || 4; };
    Bus.toast = (txt) => { const t = $('toast'); if (!t) return; t.textContent = Input.text(txt); t.classList.add('on'); clearTimeout(this.toastTO); this.toastTO = setTimeout(() => t.classList.remove('on'), 2600); };
    Bus.hitmarker = (kill) => { const h = this.el.hitmarker; h.classList.remove('on'); h.classList.toggle('kill', !!kill); void h.offsetWidth; h.classList.add('on'); };
    Bus.dmgNum = (pos, n, crit, kind) => this.dmgNum(pos, n, crit, kind);
    Bus.hurtFrom = (pos) => this.hurtFrom(pos);
  }
  // tela limpa: só aparece o que importa agora
  declutter(P, inv, def, w, ar, C) {
    const h = (id, off) => { const e = (this._dc ||= {})[id] ||= document.getElementById(id); if (e && e.classList.contains('off') !== off) e.classList.toggle('off', off); };
    h('shieldRow', !ar.max); const st = P.stamina > 0.985 && !P.tired; this.stShow = st ? (this.stShow || 0) - 1 / 60 : 1.2; if (!this._str) this._str = this.el.stBar.closest('.vrow'); this._str.classList.toggle('off', this.stShow <= 0);
    if (this.wKey !== C.slot + '|' + P.light + P.nv) { this.wKey = C.slot + '|' + P.light + P.nv; this.altT = G.time + 4; } h('wAlt', !(G.time < this.altT));
    const n = { qBall: inv.count('bolinha'), qGren: inv.count('granada') + inv.count('pem'), qMed: inv.medCount() }; for (const k in n) { const e = this.el[k].parentElement; if (e.classList.contains('off') !== !n[k]) e.classList.toggle('off', !n[k]); }
    h('wAmmo', !def); h('tReload', !def || (w.mag ?? 0) >= magSize(w) || C.reloading > 0); h('tAim', !def); h('tMelee', !def);
    const hurt = P.hp < P.maxHp * 0.6 && n.qMed > 0; const th = this._th ||= document.getElementById('tHeal'); if (th && th.classList.contains('need') !== hurt) th.classList.toggle('need', hurt);
  }
  show(on) { this.el.hud.classList.toggle('hidden', !on); }
  notify(txt, cls = '', r) {
    const d = document.createElement('div'); d.className = 'notif ' + (cls || ''); d.textContent = Input.text(txt);
    if (r !== undefined && RARITY[r]) d.style.borderLeftColor = RARITY[r].color;
    this.el.notifs.prepend(d);
    while (this.el.notifs.children.length > 5) this.el.notifs.lastChild.remove();
    setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 600); }, 3800);
  }
  // ---------- números de dano ----------
  dmgNum(pos, n, crit, kind) {
    let e = this.nums.find((x) => x.t <= 0);
    if (!e) { if (this.nums.length > 40) return; const d = document.createElement('div'); d.className = 'dn'; this.el.indicators.appendChild(d); e = { d, p: new THREE.Vector3(), t: 0 }; this.nums.push(e); }
    e.p.copy(pos); e.p.x += (Math.random() - 0.5) * 0.5; e.p.y += 0.3; e.t = 1.1; e.vy = 1.4 + Math.random() * 0.6; e.dx = (Math.random() - 0.5) * 30;
    e.d.textContent = Math.max(1, Math.round(n)); e.d.className = 'dn' + (crit ? ' crit' : '') + (kind ? ' ' + kind : '');
    if (kind === 'heavy') { e.t = 1.35; e.vy = 2.3; e.d.animate?.([{ scale: '2.1', opacity: 0.4 }, { scale: '0.88', opacity: 1, offset: 0.35 }, { scale: '1.12', offset: 0.6 }, { scale: '1' }], { duration: 260, easing: 'ease-out' }); }
    e.d.style.display = 'block';
  }
  hurtFrom(pos) {
    const P = this.c.player; if (!pos) return;
    const ang = Math.atan2(pos.x - P.p.x, -(pos.z - P.p.z));
    let e = this.dirs.find((x) => x.t <= 0);
    if (!e) { const d = document.createElement('div'); d.className = 'dd'; this.el.dmgDir.appendChild(d); e = { d, t: 0 }; this.dirs.push(e); }
    e.ang = ang; e.t = 1.4;
  }
  // ---------- bússola ----------
  buildCompass() {
    const s = this.el.compassStrip; let h = '';
    const L = { 0: 'N', 45: 'NE', 90: 'L', 135: 'SE', 180: 'S', 225: 'SO', 270: 'O', 315: 'NO' };
    for (let d = -360; d <= 720; d += 15) { const n = ((d % 360) + 360) % 360; h += `<span class="${L[n] ? '' : 'minor'}" style="left:${(d + 360) * 3}px">${L[n] || (n % 45 ? '·' : n)}</span>`; }
    s.innerHTML = h;
  }
  // ---------- atualização ----------
  update(dt) {
    const { player: P, combat: C, inv, camera } = this.c;
    const W = innerWidth, H = innerHeight;
    // vida (sempre visível no canto)
    const hp = Math.max(0, P.hp), hf = hp / P.maxHp;
    if (hp < this.lastHp - 0.5) { this.el.vignette.style.setProperty('--hit', 1); this.hitPulse = 0.6; }
    this.lastHp = hp;
    this.ghost = Math.max(hp, this.ghost - dt * 25);
    if (Math.round(hp) !== this.hpShown) { this.hpShown = Math.round(hp); this.el.hpNum.textContent = this.hpShown; }
    this.el.hpBar.style.width = (hf * 100) + '%'; this.el.hpGhost.style.width = (this.ghost / P.maxHp * 100) + '%';
    this.el.hpBar.parentElement.classList.toggle('low', hf < 0.3);
    if (P.fxs && this.stEl) {
      const F = P.fxs; const chips = [];
      if (F.poison > 0) chips.push(['☠ Envenenado', '#7dff4a']); if (F.bleed > 0) chips.push(['🩸 Sangrando x' + F.bleedN, '#ff5252']);
      if (F.burn > 0) chips.push(['🔥 Pegando fogo', '#ffa23a']); if (F.frozen > 0) chips.push(['❄ Congelado', '#9fe8ff']); else if (F.frost > 0.15) chips.push(['❄ Lento', '#9fe8ff']);
      if (F.grab) chips.push(['⚠ Agarrado! [ESPAÇO]', '#ff70ff']);
      const key = chips.map((c) => c[0]).join('|');
      if (key !== this.stKey) { this.stKey = key; this.stEl.innerHTML = chips.map(([t, c]) => `<span style="padding:2px 7px;border-radius:9px;background:rgba(0,0,0,.55);color:${c};border:1px solid ${c}">${t}</span>`).join(''); }
      const tint = F.frozen > 0 ? 'rgba(150,220,255,.38)' : F.burn > 0 ? 'rgba(255,120,20,.28)' : F.poison > 0 ? 'rgba(90,220,40,.22)' : F.bleed > 0 ? 'rgba(200,0,0,.2)' : F.frost > 0.2 ? 'rgba(150,220,255,.2)' : F.grab ? 'rgba(160,0,160,.2)' : '';
      if (tint) this.tintEl.style.background = `radial-gradient(ellipse at center, transparent 45%, ${tint} 100%)`;
      this.tintEl.style.opacity = tint ? 1 : 0;
    }
    const ar = inv.armor(); this.el.shBar.style.width = (ar.max ? Math.min(1, ar.cur / ar.max) * 100 : 0) + '%'; this.el.armNum.textContent = ar.max ? Math.min(ar.max, Math.round(ar.cur)) + '/' + ar.max : '–';
    this.el.stBar.style.width = (P.stamina * 100) + '%'; this.el.stBar.classList.toggle('tired', !!P.tired);
    { const br = document.getElementById('brRow'); const show = P.mode === 'swim' || (P.breath ?? 1) < 0.99; br.classList.toggle('hidden', !show); if (show) { const b = document.getElementById('brBar'); b.style.width = ((P.breath ?? 1) * 100) + '%'; b.classList.toggle('low', (P.breath ?? 1) < 0.25); } }
    this.hitPulse = Math.max(0, (this.hitPulse || 0) - dt);
    this.el.vignette.style.opacity = clamp((1 - hf) * 1.1 - 0.15 + this.hitPulse, 0, 1);
    // arma
    const w = C.weapon, def = w ? WEAPONS[w.id] : null;
    if (def) {
      this.el.wName.textContent = def.name + (w.r ? ' · ' + RARITY[w.r].name : ''); this.el.wName.style.color = RARITY[w.r || 0].color;
      this.el.wMag.textContent = C.reloading > 0 ? '···' : (w.mag ?? 0); this.el.wRes.textContent = '/ ' + inv.ammo[def.ammo]; this.wRange = def.range;
      const low = (w.mag ?? 0) <= Math.ceil(magSize(w) * 0.25) && C.reloading <= 0;
      this.el.lowAmmo.classList.toggle('hidden', !low || P.mode === 'drive' || P.mode === 'ride'); if (low) this.el.lowAmmo.textContent = inv.ammo[def.ammo] > 0 ? Input.text('Recarregue [R]') : 'Sem munição';
    } else {
      this.el.wName.textContent = P.toolId ? ITEMS[P.toolId].name : 'Mãos'; this.el.wName.style.color = '';
      this.el.wMag.textContent = '–'; this.el.wRes.textContent = ''; this.el.lowAmmo.classList.add('hidden');
    }
    const off = inv.equip.offhand; this.el.wAlt.textContent = (def ? 'Alcance ' + def.range + ' m' + (off ? ' · ' : '') : '') + (off ? 'Mão secundária: ' + ITEMS[off.id].name : '') + (P.light ? ' · Lanterna' : P.nv ? ' · Visão noturna' : '');
    this.declutter(P, inv, def, w, ar, C);
    if (this.el.qBag) this.el.qBag.textContent = inv.bag.length + '/' + inv.slots;
    this.el.qBall.textContent = inv.count('bolinha'); this.el.qGren.textContent = inv.count('granada') + (inv.count('pem') ? ' +' + inv.count('pem') + ' PEM' : ''); this.el.qMed.textContent = inv.medCount();
    // mira de cada arma
    const cs = P.mode === 'drive' || P.mode === 'ride' ? 'none' : C.crossStyle();
    if (cs !== this.csCur) { const ch = this.el.crosshair; for (const n of CS_NAMES) ch.classList.remove('cs-' + n); ch.classList.remove('cs-none'); ch.classList.add('cs-' + cs); this.csCur = cs; }
    const focal = H / (2 * Math.tan(camera.fov * Math.PI / 360));
    const gap = clamp(3 + Math.tan((C.spreadNow || 0) * Math.PI / 180) * focal, 3, 120);
    this.el.crosshair.style.setProperty('--g', gap.toFixed(1) + 'px');
    const scoped = def && def.scope && P.aim > 0.9 && P.fp !== undefined;
    this.el.scope.classList.toggle('hidden', !scoped);
    const dTxt = P.aimDist ? Math.round(P.aimDist) + ' m' : '--- m';
    if (scoped) { const zl = document.getElementById('scZoom'), dl = document.getElementById('scDist'); if (zl) zl.textContent = (P.scopeLvl ? '8x' : '4x'); if (dl) dl.textContent = dTxt; }
    // mira própria de cada arma ao mirar: pistola (alça e massa), fuzil (ponto vermelho), espingarda (anel), lança-granadas (escada)
    const wid = C.weapon && C.weapon.id; const SIGHT = { pistola: 'iron', silenciada: 'iron', smg: 'reddot', ar7: 'reddot', rifle_plasma: 'plasma', espingarda: 'shotgun', lancador: 'ladder' };
    const sk = !scoped && P.aim > 0.6 && P.mode === 'walk' && !P.dead ? SIGHT[wid] : null; const sg = document.getElementById('sight');
    if (sg) { if (sk !== this.sgCur) { sg.className = sk || 'hidden'; this.sgCur = sk; } if (sk) { sg.classList.toggle('enemy', !!P.aimEnemy); const sd = document.getElementById('sgDist'); if (sd) sd.textContent = sk === 'iron' || sk === 'shotgun' ? '' : dTxt; } }
    this.el.crosshair.classList.toggle('hidden', !!scoped || !!sk || P.dead || (P.aim < 0.1 && cs === 'sniper' && !P.fp));
    this.el.crosshair.classList.toggle('blocking', !!P.anim.block);
    // ação contextual
    const t = this.c.loot.target;
    if (t && !P.dead) {
      this.el.prompt.classList.remove('hidden'); this.el.promptText.textContent = t.label; this.el.prompt.classList.toggle('dis', !!t.disabled);
      { const k = Input.padOn ? Input.sym('□') : G.touch ? '👆' : 'E'; if (this.el.promptKey.textContent !== k) this.el.promptKey.textContent = k; }
      const f = t.hold > 0 ? this.c.loot.hold / t.hold : 0;
      this.el.promptRing.classList.toggle('on', t.hold > 0 && !t.disabled); this.ring.style.strokeDashoffset = 94.25 * (1 - f);
      this.el.tInteract?.classList.remove('hidden'); if (this.el.tInteract) this.el.tInteract.textContent = t.label.length > 16 ? 'Usar' : t.label;
    } else { this.el.prompt.classList.add('hidden'); this.el.tInteract?.classList.add('hidden'); }
    // banner/dica/rádio/cronômetro
    if (this.bannerT > 0 && (this.bannerT -= dt) <= 0) this.el.banner.classList.add('hidden');
    if (this.hintT > 0 && (this.hintT -= dt) <= 0) this.el.hint.classList.add('hidden');
    if (this.radioT > 0) { if ((this.radioT -= dt) <= 0) this.el.radio.classList.add('hidden'); }
    else if (this.radioQ.length) { const r = this.radioQ.shift(); this.el.radioWho.textContent = r.who; this.el.radioText.textContent = r.txt; this.el.radio.classList.remove('hidden'); this.radioT = r.dur; }
    this.el.timer.classList.toggle('hidden', !G.timerText); if (G.timerText && this._tt !== G.timerText) { this._tt = G.timerText; this.el.timer.textContent = G.timerText; this.el.timer.classList.toggle('long', G.timerText.length > 22); }
    // relógio e distrito
    const hr = G.hour ?? 12; this.el.clock.textContent = String(Math.floor(hr)).padStart(2, '0') + ':' + String(Math.floor((hr % 1) * 60)).padStart(2, '0');
    this.el.sunIcon.textContent = hr >= 6 && hr < 18.5 ? '☀' : '☾';
    this.el.district.textContent = P.level === 'basement' ? 'Porão de casa' : P.level === 'metro' ? 'Metrô e cavernas' : P.level === 'caverna' ? 'Caverna da Serra do Vigia' : P.level === 'abrigo' ? 'Abrigo Ω-0 (secreto)' : P.level === 'ship' ? 'Nave-mãe' : P.level === 'navio' ? (P.p.y > 3010 ? 'Ponte de comando' : P.p.y < 2996 ? 'Casa de máquinas' : 'Navio Esperança') : P.level === 'terra' ? (P.p.y > 3440 ? 'Sede da Vértice · andar 40' : 'Terra · Corporação Vértice') : (P.indoor ? 'Dentro de construção · ' : '') + (P.p.x < -MAP.EDGE ? (Math.hypot(P.p.x - SERRA.top.x, P.p.z) < 110 ? 'Vila do Alto' : 'Serra Azul') : P.p.x > MAP.EDGE ? (P.p.z < -12 ? 'Aeroporto de Porto Aurora' : P.p.z > 14 && P.p.x < 750 ? 'Shopping Horizonte' : 'Zona Leste') : DISTRICTS[districtAt(P.p.x, P.p.z)]?.name || 'Porto Aurora');
    // barulho que você faz (passos, tiros, motor, batidas...): mostra o nível e desenha ondas no minimapa
    { const pv = this.c.player; const vv = pv.vehicle && pv.vehicle.cur; const px = vv ? vv.p.x : pv.p.x, pz = vv ? vv.p.z : pv.p.z;
      this.noiseSeen = this.noiseSeen ?? 0; this.noiseLvl = Math.max(0, (this.noiseLvl || 0) - dt * 14); this.noiseRings = this.noiseRings || [];
      for (const n of G.noiseLog) { if (n.t <= this.noiseSeen) continue; if (Math.abs(n.x - px) + Math.abs(n.z - pz) < 5 && n.r > 0) { this.noiseLvl = Math.max(this.noiseLvl, n.r); this.noiseKind = n.kind; if (this.noiseRings.length < 12) this.noiseRings.push({ x: n.x, z: n.z, r: n.r, t: 0 }); } }
      if (G.noiseLog.length) this.noiseSeen = G.noiseLog[G.noiseLog.length - 1].t;
      for (const r of this.noiseRings) r.t += dt; this.noiseRings = this.noiseRings.filter((r) => r.t < 1.1);
      const L = this.noiseLvl, lv = L <= 0.5 ? 0 : L < 7 ? 1 : L < 13 ? 2 : L < 24 ? 3 : L < 60 ? 4 : 5;
      if (lv !== this.noiseShown) { this.noiseShown = lv; const el = this.el.noise || (this.el.noise = document.getElementById('noise'));
        if (el) { el.className = 'n' + lv + (lv ? ' on' : ''); const bars = el.querySelectorAll('.nBars i'); bars.forEach((b, i) => b.classList.toggle('f', i < lv)); const t = el.querySelector('#noiseText'); if (t) t.textContent = ['SILÊNCIO', 'BAIXO', 'MÉDIO', 'ALTO', 'MUITO ALTO', 'ENSURDECEDOR'][lv]; } } }
    // furtividade
    const al = this.c.aliens.alertLevel();
    if (al !== this.alShown) { this.alShown = al; this.el.stealth.className = 's' + al; this.el.stealthText.textContent = ['OCULTO', 'PROCURANDO', 'DETECTADO'][al]; this.el.stealthIcon.textContent = ['?', '?', '!'][al]; }
    // missão rastreada
    this.trT = (this.trT || 0) - dt;
    if (this.trT <= 0) {
      this.trT = 0.4; const tr = this.c.missions.tracked();
      this.el.tracker.classList.toggle('hidden', !tr);
      if (tr) { this.el.trkTitle.textContent = tr.title; const lastDone = tr.objs.map((o) => o.done).lastIndexOf(true); const h = (tr.objs.length > 4 ? tr.objs.filter((o, i) => !o.done || i === lastDone) : tr.objs).map((o) => `<div class="${o.done ? 'done' : ''}">${esc(o.text)}</div>`).join(''); if (h !== this.trH) { this.trH = h; this.el.trkObj.innerHTML = h; }
        if (!this.trB) { this.trB = document.createElement('div'); this.trB.id = 'trkBonus'; this.el.tracker.appendChild(this.trB); } const bt = tr.bonus ? '★ Bônus: ' + tr.bonus.text : ''; if (this.trB.textContent !== bt) this.trB.textContent = bt; this.trB.classList.toggle('ok', !!tr.bonus?.ok); }
      this.marker = this.c.missions.marker();
    }
    this.updateCompass();
    this.updateWorldMarks(dt, W, H);
    this.mmT -= dt; if (this.mmT <= 0) { this.mmT = 0.1; this.drawMinimap(); }
  }
  project(p, W, H) { _v.copy(p).project(this.c.camera); return { x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, behind: _v.z > 1 }; }
  updateCompass() {
    const P = this.c.player; const head = ((-P.yaw * 180 / Math.PI) % 360 + 360) % 360;
    const cw = this.el.compassStrip.parentElement.clientWidth;
    this.el.compassStrip.style.transform = `translateX(${cw / 2 - (head + 360) * 3}px)`;
    const m = this.marker; const cm = this.el.compassMark;
    if (m && (m.level ?? null) === (P.level ?? null)) {
      const b = Math.atan2(m.x - P.p.x, -(m.z - P.p.z)) * 180 / Math.PI; const d = angDiff(head * Math.PI / 180, b * Math.PI / 180) * 180 / Math.PI;
      const x = cw / 2 + clamp(d, -cw / 6, cw / 6) * 3; cm.classList.remove('hidden'); cm.style.left = x + 'px';
      cm.querySelector('span').textContent = Math.round(Math.hypot(m.x - P.p.x, m.z - P.p.z)) + ' m';
    } else cm.classList.add('hidden');
  }
  updateWorldMarks(dt, W, H) {
    const { player: P, aliens: A, npcs: N } = this.c;
    // indicadores sobre os aliens: ? cinza (não te viu), ? amarelo (procurando), ! vermelho (te achou)
    const seen = new Set();
    const foes = N.gente && P.level === 'terra' ? N.gente.foes() : [];
    for (const a of foes.length ? A.list.concat(foes) : A.list) {
      if (!a.alive || a.remove || (a.level || null) !== (P.level || null)) continue;
      const d = a.p.distanceTo(P.p); if (d > 60 && a.state !== 'alert') continue;
      if (a.cloak > 0.7 && !a.reveal && a.state !== 'alert') continue;
      _v.set(a.p.x, a.p.y + a.def.height + 0.6, a.p.z); const s = this.project(_v, W, H);
      let e = this.inds.get(a); if (!e) { const d0 = document.createElement('div'); d0.className = 'ind g'; d0.innerHTML = '<b>?</b>'; this.el.indicators.appendChild(d0); e = { d: d0, cls: 'g', edge: false }; this.inds.set(a, e); }
      seen.add(a);
      const cls = a.state === 'alert' ? 'r' : (a.state === 'suspicious' || a.state === 'search') ? 'y' : 'g';
      if (cls !== e.cls) { e.cls = cls; e.d.className = 'ind ' + cls + ' pop'; e.d.firstChild.textContent = cls === 'r' ? '!' : '?'; }
      const on = !s.behind && s.x > -20 && s.x < W + 20 && s.y > -20 && s.y < H + 20;
      if (on) {
        const sc = clamp(14 / Math.max(d, 4), 0.55, 1.4);
        e.d.style.display = ''; e.d.style.transform = `translate(${s.x}px,${s.y}px) translate(-50%,-100%) scale(${sc})`;
        if (cls === 'g') e.d.style.setProperty('--f', a.aw.toFixed(2));
        if (e.edge) { e.d.classList.remove('edgeOn'); e.edge = false; }
      } else if (cls !== 'g') {
        // seta na borda para inimigos fora da tela
        const ang = Math.atan2(a.p.x - P.p.x, -(a.p.z - P.p.z)) + P.yaw; const r = Math.min(W, H) * 0.42;
        const x = W / 2 + Math.sin(ang) * r, y = H / 2 - Math.cos(ang) * r;
        e.d.style.display = ''; e.d.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${ang}rad) scale(.8)`; e.edge = true;
      } else e.d.style.display = 'none';
    }
    for (const [a, e] of this.inds) if (!seen.has(a)) { e.d.remove(); this.inds.delete(a); }
    // pedidos de ajuda: refugiado caído, SOS na rua, ataque a um refúgio, caixa que caiu do céu
    this.helps = this.helps || new Map(); const hseen = new Set();
    if (this.c.war) for (const m of this.c.war.marks(P)) {
      hseen.add(m.k); let e = this.helps.get(m.k); if (!e) { const q = document.createElement('div'); q.innerHTML = '<b></b><i></i>'; this.el.indicators.appendChild(q); e = { d: q }; this.helps.set(m.k, e); }
      const key = m.c + m.i + (m.t || ''); if (e.key !== key) { e.key = key; e.d.className = 'hm ' + m.c; e.d.firstChild.textContent = m.i; e.d.lastChild.textContent = m.t || ''; }
      _v.set(m.x, m.y, m.z); const s = this.project(_v, W, H); let x = s.x, y = s.y; const pad = Math.min(W, H) * 0.09;
      if (s.behind || x < pad || x > W - pad || y < pad || y > H - pad) { const ang = Math.atan2(m.x - P.p.x, -(m.z - P.p.z)) + P.yaw, r = Math.min(W, H) * 0.39; x = W / 2 + Math.sin(ang) * r; y = H / 2 - Math.cos(ang) * r; }
      e.d.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    }
    for (const [k, e] of this.helps) if (!hseen.has(k)) { e.d.remove(); this.helps.delete(k); }
    // nomes de NPCs próximos
    const tseen = new Set();
    for (const n of N.list) {
      if (!n.h.root.visible || (n.level || null) !== (P.level || null) || (n.foe && (n.mode === 'ko' || n.state === 'alert'))) continue;
      const d = n.p.distanceTo(P.p); if (d > 18) continue;
      _v.set(n.p.x, n.p.y + (n.sitting ? 1.5 : 2.1), n.p.z); const s = this.project(_v, W, H); if (s.behind) continue;
      let e = this.tags.get(n); if (!e) { const d0 = document.createElement('div'); d0.className = 'nt'; this.el.indicators.appendChild(d0); e = { d: d0 }; this.tags.set(n, e); }
      tseen.add(n);
      const saying = n.sayT > 0; if (saying !== e.say) { e.say = saying; e.d.classList.toggle('say', saying); }
      const txt = saying ? '“' + n.say + '”' : n.name + (n.mode === 'hurt' ? ' (caído)' : n.loc === 'party' ? ' · aliado' : n.def.role ? ' · ' + n.def.role : '') + (n.mode === 'down' ? ' (caído)' : '');
      if (e.txt !== txt) { e.txt = txt; e.d.textContent = txt; e.d.classList.toggle('ally', n.loc === 'party'); }
      e.d.style.transform = `translate(${s.x}px,${s.y}px) translate(-50%,-100%)`; e.d.style.opacity = clamp((18 - d) / 6, 0, 1);
    }
    for (const [n, e] of this.tags) if (!tseen.has(n)) { e.d.remove(); this.tags.delete(n); }
    // marcador do objetivo
    const m = this.marker;
    if (m && (m.level ?? null) === (P.level ?? null)) {
      const y = m.y ?? (P.level ? P.p.y : this.c.world.groundBase(m.x, m.z));
      _v.set(m.x, y + 2.2, m.z); const s = this.project(_v, W, H); const d = Math.hypot(m.x - P.p.x, m.z - P.p.z);
      if (!s.behind && d > 4) { this.mk.classList.remove('hidden'); this.mk.style.left = clamp(s.x, 20, W - 20) + 'px'; this.mk.style.top = clamp(s.y, 60, H - 60) + 'px'; this.mk.lastChild.textContent = Math.round(d) + ' m'; }
      else this.mk.classList.add('hidden');
    } else this.mk.classList.add('hidden');
    // números de dano
    for (const e of this.nums) {
      if (e.t <= 0) continue; e.t -= dt; e.p.y += e.vy * dt; e.vy *= 0.96;
      const s = this.project(e.p, W, H);
      if (e.t <= 0 || s.behind) { e.d.style.display = 'none'; if (e.t <= 0) continue; continue; }
      e.d.style.display = 'block';
      const k = 1.1 - e.t; const sc = k < 0.12 ? 0.6 + k * 6 : 1.3 - Math.min(0.3, k * 0.4);
      e.d.style.transform = `translate(${s.x + e.dx * k}px,${s.y}px) translate(-50%,-50%) scale(${sc.toFixed(2)})`; e.d.style.opacity = Math.min(1, e.t * 2.5);
    }
    // direção do dano recebido
    for (const e of this.dirs) { if (e.t <= 0) continue; e.t -= dt; e.d.style.opacity = clamp(e.t, 0, 1); e.d.style.transform = `rotate(${e.ang + P.yaw}rad)`; }
  }
  drawMinimap() {
    const { player: P, world, aliens: A, npcs: N } = this.c; const x = this.mm, S = 180, R = S / 2;
    x.save(); x.clearRect(0, 0, S, S);
    x.beginPath(); x.arc(R, R, R - 1, 0, TAU); x.clip();
    x.fillStyle = '#111'; x.fillRect(0, 0, S, S);
    const sc = 1.3; // pixels por metro
    x.translate(R, R); x.rotate(P.yaw);
    if (!P.level) { const H = MAP.HALF; x.globalAlpha = 0.95; x.drawImage(world.mapCanvas, (-H - P.p.x) * sc, (-H - P.p.z) * sc, H * 2 * sc, H * 2 * sc); x.globalAlpha = 1; }
    else { x.fillStyle = '#222'; x.fillRect(-R * 2, -R * 2, S * 2, S * 2); const T = this.c.missions?.story.terra; if (P.level === 'terra' && T?.city && P.p.y < T.C.y + 40) { x.save(); x.scale(sc, sc); x.translate(T.C.x - P.p.x, T.C.z - P.p.z); drawCity(x, T); x.restore(); } }
    const dot = (wx, wz, col, r) => { const dx = (wx - P.p.x) * sc, dz = (wz - P.p.z) * sc; if (dx * dx + dz * dz > (R + 4) * (R + 4)) return; x.fillStyle = col; x.beginPath(); x.arc(dx, dz, r, 0, TAU); x.fill(); };
    for (const n of N.list) if (n.h.root.visible && (n.level || null) === (P.level || null)) dot(n.p.x, n.p.z, n.loc === 'party' ? '#6fd3ff' : n.mode === 'ko' ? '#777' : n.foe ? (n.state === 'alert' ? '#ff3b2f' : '#ff9a3d') : '#5fe07a', 3);
    if (this.c.coop) for (const m of this.c.coop.near) dot(m.p.x, m.p.z, m.color, 4);
    const detect = this.c.player.detector > 0;
    for (const a of A.list) if (a.alive && (a.level || null) === (P.level || null) && (a.state === 'alert' || a.reveal > 0 || detect || (a.state !== 'patrol' && a.p.distanceTo(P.p) < 40))) dot(a.p.x, a.p.z, a.state === 'alert' ? '#ff3b2f' : '#ffd23f', 3);
    const m = this.marker;
    if (m && (m.level ?? null) === (P.level ?? null)) {
      let dx = (m.x - P.p.x) * sc, dz = (m.z - P.p.z) * sc; const L = Math.hypot(dx, dz); if (L > R - 8) { dx *= (R - 8) / L; dz *= (R - 8) / L; }
      x.save(); x.translate(dx, dz); x.rotate(Math.PI / 4); x.fillStyle = '#ffd23f'; x.fillRect(-5, -5, 10, 10); x.restore();
    }
    if (G.userMark && !P.level) dot(G.userMark.x, G.userMark.z, '#6fd3ff', 4);
    for (const r of this.noiseRings || []) { const k = r.t / 1.1; x.strokeStyle = `rgba(255,${200 - Math.min(160, r.r * 3) | 0},90,${(1 - k) * 0.75})`; x.lineWidth = 2; x.beginPath(); x.arc((r.x - P.p.x) * sc, (r.z - P.p.z) * sc, Math.max(2, r.r * sc * k), 0, TAU); x.stroke(); } // ondas do seu barulho: até onde os aliens escutam
    x.restore();
  }
}
