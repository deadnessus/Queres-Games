// Quebra-cabeças da Zona Leste e do Abrigo Ω-0:
//  1) Código do abrigo: o bilhete do controlador, lá em cima da torre do aeroporto, tem o código da porta blindada.
//  2) Luzes do hangar: o painel pisca uma sequência de cores; aperte os botões na mesma ordem para abrir o portão.
//  3) Placas do shopping: as 3 placas na frente do Arsenal Esportivo precisam de peso ao mesmo tempo
//     (empurre ou carregue as caixas e fique em cima da última).
//  4) Fusíveis do abrigo: ache os 3 fusíveis espalhados nas salas e coloque na caixa de força para abrir o cofre.
import * as THREE from 'three';
import { Audio } from '../core/audio.js';
import { RNG } from '../core/utils.js';
import { G, Bus } from './ctx.js';

const COLORS = ['verde', 'vermelho', 'azul', 'amarelo'];

export class Puzzles {
  constructor(c) {
    this.c = c; // { world, levels, props, ui, player, inv, fade }
    const L = c.world.leste, A = c.levels.abrigo;
    this.L = L; this.A = A;
    const r = new RNG(90210);
    this.code = [r.int(1, 9), r.int(0, 9), r.int(0, 9), r.int(0, 9)].join('');
    this.seq = [0, 1, 2, 3, r.int(0, 3)].sort(() => r.next() - 0.5).slice(0, 5); // 5 cores
    this.st = { note: false, door: false, hangar: false, mall: false, fuses: [false, false, false], placed: 0, vault: false, diary: false };
    this.input = ''; this.pressed = []; this.showT = 0; this.doorAnim = { hangar: 0, mall: 0, bunker: 0, vault: 0 };
    this.crates = [];
    if (L) {
      // caixas do quebra-cabeça do shopping (se quebrarem, aparecem de novo no lugar)
      for (const s of L.crateSpots) { const o = c.props.spawn('caixa', s.x, 0.04, s.z, 0.3); this.crates.push({ s, o }); c.combat && c.combat.targets.push(o); }
      // a porta do abrigo usa este estado para liberar a descida
      this.bunkerRef = { x: L.bunker.x, z: L.bunker.z, open: () => this.st.door };
      c.levels.linkAbrigo(this.bunkerRef);
      // a torre do aeroporto: escada interna (sobe e desce)
      const T = L.tower;
      c.levels.portals.push({ id: 'torre_subir', level: null, x: T.x, y: 0.1, z: T.z + 0.6, r: 1.8, label: 'Subir a escada da torre de controle', to: { level: null, x: T.x - 1, y: T.cab + 0.05, z: T.z - 2.4, yaw: 0, keepY: true } });
      c.levels.portals.push({ id: 'torre_descer', level: null, x: T.x - 1, y: T.cab, z: T.z - 1.4, r: 1.1, label: 'Descer a escada da torre', to: { level: null, x: T.x, y: 0.1, z: T.z + 2.2, yaw: 0, keepY: true } });
    }
  }
  // ---------- interações (aparecem como "E" na tela) ----------
  interactables(P) {
    const out = []; const L = this.L, A = this.A, S = this.st;
    if (!P.level && L) {
      out.push({ id: 'bilhete', x: L.note.x, y: L.note.y - 1, z: L.note.z, r: 1.6, label: S.note ? 'Ler o bilhete de novo' : 'Ler o bilhete em cima do console', action: () => this.readNote() });
      if (!S.door) out.push({ id: 'teclado', x: L.keypad.x, y: 0.1, z: L.keypad.z, r: 1.7, label: 'Digitar o código no teclado da porta', action: () => this.openKeypad() });
      if (!S.hangar) for (const b of L.panel.buttons) out.push({ id: 'botao' + b.k, x: b.x, y: 0.1, z: b.z, r: 0.75, label: 'Apertar o botão ' + COLORS[b.k], action: () => this.press(b.k) });
      if (!S.hangar) out.push({ id: 'painel', x: L.panel.x - 1.2, y: 0.1, z: L.panel.z - 1.6, r: 1.3, label: 'Ver a sequência das luzes de novo', action: () => { this.showT = 0.01; this.pressed = []; } });
    }
    if (P.level === 'abrigo' && A) {
      A.fuses.forEach((f, i) => { if (!S.fuses[i]) out.push({ id: 'fusivel' + i, x: f.x, y: A.Y, z: f.z, r: 1.6, label: 'Pegar o fusível', action: () => this.takeFuse(i) }); });
      const have = S.fuses.filter(Boolean).length - S.placed;
      if (!S.vault) out.push({ id: 'caixaforca', x: A.fuseBox.x, y: A.Y, z: A.fuseBox.z + 0.8, r: 1.7, label: have > 0 ? 'Colocar ' + (have > 1 ? have + ' fusíveis' : 'o fusível') + ' na caixa de força (' + S.placed + '/3)' : 'Caixa de força sem energia (' + S.placed + '/3 fusíveis)', disabled: have <= 0, action: () => this.placeFuses() });
      out.push({ id: 'diario', x: A.note.x, y: A.Y, z: A.note.z, r: 1.6, label: 'Ler o diário do comandante', action: () => this.readDiary() });
    }
    return out;
  }
  say(name, role, text) { const ui = this.c.ui; if (!ui) { Bus.hint(text, 6); return; } ui.openPanelDialogue({ name, def: { role } }, { text, opts: [{ t: 'Fechar.' }] }); }
  readNote() {
    this.st.note = true; Audio.play('pickup', { vol: 0.5 });
    this.say('Bilhete do controlador', 'torre do aeroporto', `"Se alguém achar isto: o pessoal do exército guardou equipamento no Abrigo Ω-0, embaixo do morro no fim da avenida leste. A porta abre com o código ${this.code.split('').join(' - ')}. Lá dentro a energia cai toda hora: os fusíveis da caixa de força vivem sumindo. Boa sorte. — Sgt. Moreira"`);
    Bus.notify('Código do abrigo anotado: ' + this.code, 'ok');
  }
  readDiary() {
    this.st.diary = true;
    this.say('Diário do comandante', 'Abrigo Ω-0', 'Dia 9: os aliens chegaram ao morro. Tirei os 3 fusíveis da caixa de força e escondi nas salas (dormitório, enfermaria e rádio) para ninguém abrir o cofre sem a gente. Se você está lendo isto, o cofre é seu. Use bem o que tem lá dentro.');
  }
  // ---------- teclado da porta do abrigo ----------
  openKeypad() {
    const ui = this.c.ui; const self = this;
    const show = () => ({ text: 'Teclado da porta blindada. Código: ' + (self.input.padEnd(4, '_').split('').join(' ')) + (self.st.note ? '' : '   (o código deve estar anotado em algum lugar...)'),
      opts: [...'1234567890'.split('').map((d) => ({ t: d, act: () => self.key(d, show) })), { t: 'Apagar', act: () => { self.input = self.input.slice(0, -1); Audio.play('click'); return show(); } }, { t: 'Sair.' }] });
    if (!ui) return; ui.openPanelDialogue({ name: 'Porta do Abrigo Ω-0', def: { role: 'teclado numérico' } }, show());
  }
  key(d, show) {
    this.input += d; Audio.play('beep', { vol: 0.4 });
    if (this.input.length < 4) return show();
    if (this.input === this.code) { this.input = ''; this.openBunker(); return { text: 'Código certo! A porta blindada está abrindo...', opts: [{ t: 'Fechar.' }] }; }
    this.input = ''; Audio.play('suspicious'); Bus.toast('Código errado.');
    return { text: 'Código errado. A luz do teclado pisca vermelho.', opts: [{ t: 'Tentar de novo', act: () => show() }, { t: 'Sair.' }] };
  }
  openBunker(silent) {
    this.st.door = true; const d = this.L.bunkerDoor; d.led.material.color.set(0x30ff60); this.c.world.col.remove(d.box);
    if (!silent) { Audio.play('open'); Audio.play('slam', { vol: 0.5 }); Bus.notify('A porta do Abrigo Ω-0 abriu!', 'ok'); G.stats.puzzles = (G.stats.puzzles || 0) + 1; }
  }
  // ---------- painel de luzes do hangar ----------
  press(k) {
    if (this.st.hangar) return; const b = this.L.panel.buttons[k]; b.t = 0.25; Audio.play('click');
    this.pressed.push(k); this.flash(k, 0.35);
    const i = this.pressed.length - 1;
    if (this.seq[i] !== k) { this.pressed = []; Audio.play('suspicious'); Bus.toast('Sequência errada! Olhe as luzes de novo.'); this.showT = 1.2; return; }
    if (this.pressed.length === this.seq.length) this.openHangar();
  }
  flash(k, t) { this.lampT = this.lampT || [0, 0, 0, 0]; this.lampT[k] = t; }
  openHangar(silent) { this.st.hangar = true; this.c.world.col.remove(this.L.door.box); if (!silent) { Audio.play('objective'); Bus.notify('O portão do hangar está subindo!', 'ok'); G.stats.puzzles = (G.stats.puzzles || 0) + 1; } }
  // ---------- placas do shopping ----------
  openMall(silent) { this.st.mall = true; this.c.world.col.remove(this.L.shutter.box); if (!silent) { Audio.play('objective'); Bus.notify('O portão do Arsenal Esportivo abriu!', 'ok'); G.stats.puzzles = (G.stats.puzzles || 0) + 1; } }
  // ---------- fusíveis do abrigo ----------
  takeFuse(i) { this.st.fuses[i] = true; this.A.fuses[i].mesh.visible = false; Audio.play('pickup'); const n = this.st.fuses.filter(Boolean).length; Bus.toast('Fusível ' + n + '/3'); if (n === 1) Bus.hint('Leve os fusíveis até a caixa de força perto da porta redonda do cofre.', 4); }
  placeFuses() {
    const have = this.st.fuses.filter(Boolean).length; if (have <= this.st.placed) return;
    this.st.placed = have; Audio.play('click'); this.updateLeds();
    if (this.st.placed >= 3) this.openVault(); else Bus.toast('Faltam ' + (3 - this.st.placed) + ' fusíveis');
  }
  updateLeds() { this.A.fuseBox.leds.forEach((l, k) => l.material.color.set(k < this.st.placed ? 0x30ff60 : 0x441010)); }
  openVault(silent) {
    this.st.vault = true; this.c.world.col.remove(this.A.vault.box);
    for (const m of this.A.lamps) m.material.color.set(0xfff2d8); for (const l of this.A.lights) { l.color.set(0xfff0dc); l.intensity = 9; l.distance = 18; }
    if (!silent) { Audio.play('objective'); Bus.banner('Energia religada', 'A porta do cofre está abrindo'); G.stats.puzzles = (G.stats.puzzles || 0) + 1; }
  }
  // ---------- por quadro ----------
  update(dt, P) {
    const L = this.L, A = this.A, S = this.st; if (!L) return;
    const near = (x, z, R) => Math.abs(P.p.x - x) < R && Math.abs(P.p.z - z) < R;
    // portas animadas
    const anim = (k, open, speed) => { this.doorAnim[k] = Math.min(1, this.doorAnim[k] + (open ? dt * speed : 0)); return this.doorAnim[k]; };
    { const t = anim('hangar', S.hangar, 0.12); L.door.mesh.position.y = t * 9.6; if (S.hangar && t < 1 && Math.random() < dt * 8) Audio.play('step', { pos: { x: L.panel.x, y: 3, z: L.panel.z }, vol: 0.3 }); }
    { const t = anim('mall', S.mall, 0.35); L.shutter.mesh.position.y = t * 4.4; L.shutter.mesh.scale.y = 1 - t * 0.85; }
    { const t = anim('bunker', S.door, 0.45); L.bunkerDoor.mesh.position.z = 40 + t * 3.6; }
    if (A) { const t = anim('vault', S.vault, 0.3); A.vault.mesh.position.z = A.fuseBox.z + 5.75 + t * 3.9; A.vault.mesh.rotation.x = -t * 2.4; }
    // painel do hangar: mostra a sequência quando você chega perto (ou pede de novo)
    if (!S.hangar && !P.level && near(L.panel.x - 2, L.panel.z, 9)) { if (this.showT <= 0 && !this.shownOnce) { this.showT = 0.01; this.shownOnce = true; } }
    else if (!near(L.panel.x - 2, L.panel.z, 16)) this.shownOnce = false;
    this.lampT = this.lampT || [0, 0, 0, 0];
    if (this.showT > 0) { // cada cor acende 0,6 s com 0,25 s de intervalo
      this.showT += dt; const step = 0.85, i = Math.floor((this.showT - 0.4) / step), f = (this.showT - 0.4) - i * step;
      if (i >= 0 && i < this.seq.length && f < 0.6) { if (this.lastShow !== i) { this.lastShow = i; Audio.play('beep', { pos: { x: L.panel.x, y: 2.6, z: L.panel.z }, vol: 0.5 }); } this.lampT[this.seq[i]] = 0.1; }
      if (i >= this.seq.length) { this.showT = 0; this.lastShow = -1; }
    }
    L.panel.lamps.forEach((m, k) => { this.lampT[k] = Math.max(0, this.lampT[k] - dt); m.material.emissiveIntensity = S.hangar ? 1.2 : this.lampT[k] > 0 ? 3.2 : 0.05; });
    for (const b of L.panel.buttons) { b.t = Math.max(0, (b.t || 0) - dt); b.mesh.position.x = L.panel.lx - 0.04 + (b.t > 0 ? 0.03 : 0); }
    // placas de pressão do shopping: peso = você ou uma caixa em cima
    if (!S.mall) {
      let all = true;
      for (const pl of L.plates) {
        const onP = !P.level && Math.abs(P.p.x - pl.x) < 0.85 && Math.abs(P.p.z - pl.z) < 0.85 && P.p.y < 0.6;
        const onC = this.c.props.list.some((o) => o.alive && Math.abs(o.p.x - pl.x) < 0.8 && Math.abs(o.p.z - pl.z) < 0.8 && o.p.y < 0.8 && o !== this.c.props.carry);
        const on = onP || onC; if (on !== pl.on) { pl.on = on; Audio.play('click', { pos: { x: pl.x, y: 0.2, z: pl.z }, vol: 0.6 }); pl.mesh.position.y = on ? -0.05 : 0; pl.mesh.material.emissive.set(on ? 0x22aa22 : 0x332200); pl.mesh.material.emissiveIntensity = on ? 1.2 : 0.2; }
        if (!on) all = false;
      }
      if (all) this.openMall();
      // caixas quebradas aparecem de novo no depósito, depois de um tempo
      for (const cr of this.crates) { if (cr.o.alive) { cr.t = 0; continue; } cr.t = (cr.t || 0) + dt; if (cr.t > 6 && !near(cr.s.x, cr.s.z, 3)) { cr.o = this.c.props.spawn('caixa', cr.s.x, 0.04, cr.s.z, 0.3); this.c.combat && this.c.combat.targets.push(cr.o); } }
    }
  }
  save() { return { ...this.st }; }
  load(s) {
    if (!s) return; Object.assign(this.st, s); this.st.fuses = (s.fuses || [false, false, false]).slice();
    if (this.st.door) { this.openBunker(true); this.doorAnim.bunker = 1; }
    if (this.st.hangar) { this.openHangar(true); this.doorAnim.hangar = 1; }
    if (this.st.mall) { this.openMall(true); this.doorAnim.mall = 1; }
    if (this.A) { this.st.fuses.forEach((f, i) => { if (f) this.A.fuses[i].mesh.visible = false; }); this.updateLeds(); if (this.st.vault) { this.openVault(true); this.doorAnim.vault = 1; } }
  }
}
