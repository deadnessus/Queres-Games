// Painéis da interface: mochila, saque, diálogo, troca, mapa, missões, pausa, configurações, morte e vitória.
import { HELPERS } from './story.js';
import { drawCity } from '../world/cidade.js';
import { G, Bus } from './ctx.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { esc, clamp } from '../core/utils.js';
import { MAP, POI } from '../world/layout.js';
import { ITEMS, WEAPONS, RARITY, itemDef, itemName, itemValue, armorMax, magSize, weaponDmg, UPGRADE_COST } from './items.js';
import { STASH_SLOTS } from './inventory.js';

const $ = (id) => document.getElementById(id);
const PANELS = ['inventory', 'stash', 'loot', 'dialogue', 'trade', 'mapScreen', 'journal', 'pause', 'settings', 'controls', 'closeup'];
const STOCK = [['calca_tatica', 1, 0], ['calca_branca', 1, 0], ['calca_vermelha', 1, 0], ['mochila_tatica', 1, 0], ['armadura_branca', 1, 0], ['capacete_branco', 1, 0], ['armadura_vermelha', 1, 0], ['armadura_noturna', 1, 0], ['leve', 30, 1], ['fuzil', 30, 1], ['cartucho', 12, 1], ['plasma', 20, 1], ['bandagem', 1, 0], ['kit', 1, 0], ['comida', 1, 0], ['agua', 1, 0], ['bolinha', 2, 0], ['granada', 1, 0], ['pem', 1, 0], ['reparo', 1, 0], ['colete_tatico', 1, 0], ['capacete_tatico', 1, 0], ['lanterna', 1, 0], ['escudo', 1, 0], ['espingarda', 1, 0], ['smg', 1, 0]];
const SLOT_NAME = { primary: 'Arma principal', secondary: 'Arma secundária', offhand: 'Segunda mão', head: 'Capacete', body: 'Peitoral', legs: 'Calça' };

function icon(e) { const d = itemDef(e.id); return `<span class="ic">${d?.icon || '?'}</span>`; }
function rcls(e) { return e.r !== undefined ? ' rar' + e.r : ''; }
function rstyle(e) { return e.r !== undefined ? ` style="--rc:${RARITY[e.r].color}"` : ''; }

export class UI {
  constructor(ctx) {
    this.c = ctx; // { inv, player, combat, loot, missions, npcs, world, hud, onClose, onResume, onSave, onLoad, onQuit, onSettings }
    this.open = null; this.sel = null; this.lootC = null; this.dlgNpc = null; this.jSel = null; this.prev = null;
    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => this.close()));
    $('lootAll').addEventListener('click', () => this.lootAll());
    $('invGrid').addEventListener('click', (e) => { const c = e.target.closest('.cell'); if (c && c.dataset.i !== undefined) { this.sel = { bag: +c.dataset.i }; this.renderInv(); } });
    document.querySelectorAll('.eslot').forEach((s) => s.addEventListener('click', () => { if (this.c.inv.equip[s.dataset.slot]) { this.sel = { slot: s.dataset.slot }; this.renderInv(); } }));
    $('invDetails').addEventListener('click', (e) => { const b = e.target.closest('button[data-a]'); if (b) this.invAction(b.dataset.a); });
    $('lootList').addEventListener('click', (e) => { const r = e.target.closest('.lrow'); if (!r) return; if (r.dataset.s) this.c.loot.takeSucata(this.lootC); else this.c.loot.take(this.lootC, +r.dataset.i); this.renderLoot(); });
    $('dlgOpts').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this.choose(+b.dataset.i); });
    $('buyList').addEventListener('click', (e) => { const b = e.target.closest('button[data-b]'); if (b) this.buy(+b.dataset.b); });
    $('sellList').addEventListener('click', (e) => { const b = e.target.closest('button[data-s]'); if (b) this.sell(+b.dataset.s); });
    $('jList').addEventListener('click', (e) => { const r = e.target.closest('.jm'); if (r) { this.jSel = r.dataset.id; this.renderJournal(); } });
    $('jDetails').addEventListener('click', (e) => { const b = e.target.closest('button[data-trk]'); if (b) { this.c.missions.track = b.dataset.trk; this.renderJournal(); Audio.play('ui'); } });
    $('bigmap').addEventListener('click', (e) => { if (this.c.player.level === 'terra') return; const r = e.target.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * MAP.HALF * 2 - MAP.HALF, z = (e.clientY - r.top) / r.height * MAP.HALF * 2 - MAP.HALF; G.userMark = G.userMark && Math.hypot(G.userMark.x - x, G.userMark.z - z) < 25 ? null : { x, z }; this.renderMap(); });
    this.c.inv.onChange = () => { if (this.open === 'inventory') this.renderInv(); if (this.open === 'trade') this.renderTrade(); if (this.open === 'stash') this.renderStash(); };
    $('stBag').addEventListener('click', (e) => { const c = e.target.closest('.cell[data-i]'); if (!c) return; if (!this.c.inv.store(+c.dataset.i)) Bus.toast('O baú está cheio!'); else Audio.play('pickup', { vol: 0.5 }); });
    $('stBox').addEventListener('click', (e) => { const c = e.target.closest('.cell[data-i]'); if (!c) return; if (!this.c.inv.retrieve(+c.dataset.i)) Bus.toast('Inventário cheio!'); else { Audio.play('pickup', { vol: 0.5 }); this.c.player.refreshGear?.(this.c.combat.slot); } });
    $('stash').querySelector('.stashBody').addEventListener('click', (e) => { const b = e.target.closest('button[data-st]'); if (!b) return; const inv = this.c.inv; const a = b.dataset.st;
      if (a === 'junk') inv.storeKind((x) => ['junk', 'part', 'valuable', 'craft'].includes(itemDef(x.id)?.type) || ['eletronicos', 'bateria', 'joia', 'cristal', 'reparo'].includes(x.id));
      else if (a === 'all') inv.storeKind(() => true);
      else if (a === 'sort') inv.sortStash();
      else if (a === 'takeAll') { for (let i = inv.stash.length - 1; i >= 0; i--) if (!inv.retrieve(i)) { Bus.toast('Inventário cheio!'); break; } }
      Audio.play('ui'); });
  }
  isOpen() { return !!this.open; }
  show(name) {
    if (this.open === 'closeup' && name !== 'closeup') this.closeup?.onClose(); for (const p of PANELS) $(p)?.classList.toggle('hidden', p !== name);
    this.prev = this.open; this.open = name; Input.exitLock(); Input.clearLook();
  }
  close() {
    const was = this.open; if (!was) return;
    $(was).classList.add('hidden'); this.open = null; if (was === 'closeup') this.closeup?.onClose();
    if (was === 'dialogue') {
      if (this.dlgNpc) { this.dlgNpc.talkT = 0; this.dlgNpc.listen = false; }
      clearTimeout(this.sayTimer); clearInterval(this.typeTimer); this.saying = null;
      const P = this.c.player; if (!this.subLeft) P.anim.talk = 0; P.endTalk?.(); this.dlgNpc = null;
      $('dialogue').querySelector('.dlgBox').style.visibility = '';
    }
    if (was === 'loot') { const P = this.c.player; P.anim.close = 1; P.anim.closeLow = !!P.anim.pickLow; Audio.play('open', { pos: P.p, vol: 0.6 }); }
    if (was === 'settings' || was === 'controls') { if (G.state === 'menu') { $('menu').classList.remove('hidden'); return; } if (G.state === 'play') { this.show('pause'); return; } }
    Audio.play('ui', { vol: 0.5 });
    this.c.onClose?.();
  }
  toggle(name) { if (this.open === name) this.close(); else { this[{ inventory: 'openInventory', mapScreen: 'openMap', journal: 'openJournal', pause: 'openPause' }[name]](); } }
  // ---------- teclado dentro dos painéis ----------
  keys() {
    if (!this.open) return;
    if (this.open === 'dialogue' && this.saying && (Input.pressed('confirm') || Input.pressed('interact') || Input.pressed('jump'))) { this.finishSay(); return; }
    if (this.open === 'dialogue') { for (let i = 1; i <= 5; i++) if (Input.pressed('n' + i)) { this.choose(i - 1); return; } if (Input.pressed('pause')) this.close(); return; }
    if (this.open === 'loot' && (Input.pressed('interact') || Input.pressed('confirm'))) { this.lootAll(); return; }
    if (Input.pressed('pause')) { if (this.open === 'pause') this.close(); else if (this.open === 'settings' || this.open === 'controls') this.close(); else this.close(); return; }
    if ((this.open === 'inventory' || this.open === 'closeup') && Input.pressed('inventory')) this.close();
    else if (this.open === 'mapScreen' && Input.pressed('map')) this.close();
    else if (this.open === 'journal' && Input.pressed('journal')) this.close();
  }
  // ---------- mochila ----------
  openInventory() { this.sel = null; this.show('inventory'); this.renderInv(); Audio.play('ui'); }
  renderInv() {
    const inv = this.c.inv;
    $('invSucata').textContent = inv.sucata + ' sucata';
    $('invCount').textContent = '(' + inv.bag.length + '/' + inv.slots + ')';
    document.querySelectorAll('.eslot').forEach((s) => {
      const e = inv.equip[s.dataset.slot]; const b = s.querySelector('.ebody');
      s.classList.toggle('sel', !!this.sel?.slot && this.sel.slot === s.dataset.slot);
      if (!e) { b.innerHTML = '<span class="muted">vazio</span>'; s.removeAttribute('style'); return; }
      const extra = WEAPONS[e.id] ? ` · ${e.mag ?? 0}/${magSize(e)}` : ITEMS[e.id]?.type === 'body' ? ` · ${Math.round(e.dur ?? armorMax(e))}/${armorMax(e)}${e.u ? ' · nível ' + e.u : ''}` : '';
      b.innerHTML = `${icon(e)}<span class="rname" style="color:${RARITY[e.r || 0].color}">${esc(itemName(e))}</span><small>${extra}</small>`;
    });
    $('ammoList').innerHTML = '<h3>Munição</h3>' + Object.entries(inv.ammo).map(([k, v]) => `<div class="am"><span>${esc(ITEMS[k].name)}</span><b>${v}</b></div>`).join('') + (Object.keys(inv.quest).length ? '<h3>Itens de missão</h3>' + Object.entries(inv.quest).map(([k, v]) => `<div class="am q"><span>${ITEMS[k].icon} ${esc(ITEMS[k].name)}</span><b>${v}</b></div>`).join('') : '');
    let h = ''; for (let i = 0; i < inv.slots; i++) { const e = inv.bag[i]; h += e ? `<div class="cell${rcls(e)}${this.sel?.bag === i ? ' sel' : ''}" data-i="${i}"${rstyle(e)} title="${esc(itemName(e))}">${icon(e)}${(e.n || 1) > 1 ? `<span class="qty">${e.n}</span>` : ''}</div>` : '<div class="cell empty"></div>'; }
    $('invGrid').innerHTML = h;
    this.renderDetails();
  }
  selItem() { const inv = this.c.inv; if (!this.sel) return null; return this.sel.slot ? inv.equip[this.sel.slot] : inv.bag[this.sel.bag]; }
  renderDetails() {
    const e = this.selItem(), D = $('invDetails'), inv = this.c.inv;
    if (!e) { D.innerHTML = '<p class="muted">Selecione um item para ver detalhes.</p>' + this.upgradeBox(); return; }
    const d = itemDef(e.id); let st = '';
    if (WEAPONS[e.id]) { const w = WEAPONS[e.id]; st = `<div class="stats"><div>Dano <b>${weaponDmg(e).toFixed(0)}${w.pellets ? ' ×' + w.pellets : ''}</b></div><div>Pente <b>${magSize(e)}</b></div><div>Alcance <b>${w.range} m</b></div><div>Tipo <b>${w.range >= 120 ? 'longa distância' : w.range >= 60 ? 'média distância' : 'curta distância'}</b></div><div>Munição <b>${esc(ITEMS[w.ammo].name)}</b></div>${w.silenced ? '<div>Silenciada</div>' : ''}</div>`; }
    else if (d.type === 'body') st = `<div class="stats"><div>Blindagem <b>${Math.round(e.dur ?? armorMax(e))}/${armorMax(e)}</b></div><div>Nível de melhoria <b>${e.u || 0}/3</b></div></div>`;
    else if (d.type === 'head' || d.type === 'legs') st = `<div class="stats"><div>Redução <b>${Math.round(d.red * 100)}%</b></div>${d.nv ? '<div>Visão noturna</div>' : ''}</div>`;
    else if (d.type === 'med') st = `<div class="stats"><div>Cura <b>${d.heal}</b></div></div>`;
    const btns = [];
    if (this.sel.slot) btns.push(['unequip', 'Desequipar']);
    else {
      if (WEAPONS[e.id]) btns.push(['equip', WEAPONS[e.id].slot === 'primary' ? 'Equipar como arma principal [1]' : 'Equipar como arma secundária [2]']);
      else if (['body', 'head', 'legs', 'offhand'].includes(d.type)) btns.push(['equip', 'Equipar']);
      if (d.type === 'med') btns.push(['use', 'Usar / comer']);
      if (d.type === 'repair') btns.push(['repair', 'Reparar armadura']);
      btns.push(['drop', 'Largar']);
    }
    D.innerHTML = `<h3 style="color:${RARITY[e.r || 0].color}">${esc(itemName(e))}</h3>${e.r !== undefined ? `<p class="rar" style="color:${RARITY[e.r].color}">${RARITY[e.r].name}</p>` : ''}<p>${esc(Input.text(d.desc || ''))}</p>${st}<p class="muted">Valor: ${itemValue(e)} sucata</p><div class="btns">${btns.map((b) => `<button data-a="${b[0]}">${Input.text(b[1])}</button>`).join('')}</div>` + this.upgradeBox();
  }
  upgradeBox() {
    const up = this.c.inv.canUpgrade(); if (!up) return '<div class="upg muted">Vista uma armadura para poder melhorá-la.</div>';
    if (up.max) return '<div class="upg">Armadura no nível máximo (3/3).</div>';
    const cost = Object.entries(up.cost).map(([k, v]) => (k === 'sucata' ? v + ' sucata' : v + '× ' + ITEMS[k].name)).join(', ');
    return `<div class="upg"><b>Melhorar armadura</b> (nível ${up.lv} → ${up.lv + 1}, +25% de blindagem)<br><small>Custo: ${esc(cost)}</small><br><button data-a="upgrade" ${up.ok ? '' : 'disabled'}>Melhorar</button></div>`;
  }
  invAction(a) {
    const inv = this.c.inv, e = this.selItem(); const P = this.c.player;
    if (a === 'upgrade') { if (inv.upgrade()) { Audio.play('reload'); Bus.notify('Armadura melhorada para o nível ' + inv.equip.body.u, 'ok'); P.refreshGear(this.c.combat.slot); } this.renderInv(); return; }
    if (!e) return;
    if (a === 'unequip') { if (!inv.unequip(this.sel.slot)) Bus.toast('Inventário cheio!'); else P.refreshGear(this.c.combat.slot); this.sel = null; }
    else if (a === 'equip') {
      const slot = inv.slotOf(e.id); inv.equipIndex(this.sel.bag); this.sel = { slot }; Audio.play('reload', { vol: 0.5 });
      if ((slot === 'primary' || slot === 'secondary') && !this.c.combat.weapon) this.c.combat.selectSlot(slot);
      P.refreshGear(this.c.combat.slot);
    } else if (a === 'use') { const d = ITEMS[e.id]; if (P.hp >= P.maxHp && !d.stamina) { Bus.toast('Sua vida já está cheia.'); return; } inv.remove(e.id, 1); P.heal(d.heal); if (d.stamina) P.stamina = 1; Audio.play('pickup'); Bus.notify('+' + d.heal + ' de vida (' + d.name + ')', 'ok'); this.sel = inv.bag[this.sel.bag] ? this.sel : null; }
    else if (a === 'repair') { const b = inv.equip.body; if (!b) { Bus.toast('Você não está usando armadura.'); return; } inv.remove(e.id, 1); b.dur = Math.min(armorMax(b), (b.dur ?? armorMax(b)) + ITEMS[e.id].armor); Audio.play('reload'); this.sel = null; }
    else if (a === 'drop') { this.c.loot.dropFromBag(this.sel.bag, P); this.sel = null; }
    this.renderInv();
  }
  // ---------- baú ----------
  openStash() { this.show('stash'); this.renderStash(); Audio.play('open', { pos: this.c.player.p, vol: 0.7 }); }
  renderStash() {
    const inv = this.c.inv; const cell = (e, i) => `<div class="cell${rcls(e)}" data-i="${i}"${rstyle(e)} title="${esc(itemName(e))}">${icon(e)}${(e.n || 1) > 1 ? `<span class="qty">${e.n}</span>` : ''}</div>`;
    let h = ''; for (let i = 0; i < inv.slots; i++) h += inv.bag[i] ? cell(inv.bag[i], i) : '<div class="cell empty"></div>'; $('stBag').innerHTML = h;
    h = ''; for (let i = 0; i < STASH_SLOTS; i++) h += inv.stash[i] ? cell(inv.stash[i], i) : '<div class="cell empty"></div>'; $('stBox').innerHTML = h;
    $('stBagCount').textContent = '(' + inv.bag.length + '/' + inv.slots + ')'; $('stCount').textContent = '(' + inv.stash.length + '/' + STASH_SLOTS + ')';
    $('stInfo').textContent = 'Itens equipados (armas, colete e capacete) ficam com você. Kits de organização aumentam os espaços do inventário.';
  }
  // ---------- saque ----------
  openLoot(c, o) {
    this.lootC = c; const inv = this.c.inv;
    // itens de missão vão direto para o inventário
    for (let i = o.items.length - 1; i >= 0; i--) if (ITEMS[o.items[i].id]?.type === 'quest') this.c.loot.take(c, i);
    if (!o.items.length && !o.sucata) { Bus.toast((c.name || 'Recipiente') + ': vazio'); return; }
    $('lootTitle').textContent = c.name || this.c.loot.name?.(c) || 'Recipiente';
    this.show('loot'); this.renderLoot(); void inv;
  }
  renderLoot() {
    const o = this.c.loot.contents(this.lootC);
    if (!o.items.length && !o.sucata) { this.close(); return; }
    let h = o.sucata ? `<div class="lrow" data-s="1"><span class="ic">⚙</span><span class="ln">Sucata<small>moeda de troca</small></span><span class="lq">${o.sucata}</span></div>` : '';
    o.items.forEach((e, i) => { const d = itemDef(e.id); h += `<div class="lrow${rcls(e)}" data-i="${i}"${rstyle(e)}>${icon(e)}<span class="ln" style="color:${RARITY[e.r || 0].color}">${esc(itemName(e))}<small>${esc(e.r !== undefined ? RARITY[e.r].name + ' · ' : '')}${esc(d.type === 'ammo' ? 'munição' : d.type === 'med' ? 'cura' : d.type === 'weapon' ? 'arma' : d.type === 'body' ? 'armadura' : d.type === 'head' ? 'capacete' : d.type === 'offhand' ? 'segunda mão' : d.type === 'throw' ? 'arremessável' : 'item')}</small></span><span class="lq">${(e.n || 1) > 1 ? '×' + e.n : ''}</span></div>`; });
    $('lootList').innerHTML = h;
  }
  lootAll() { this.c.loot.takeAll(this.lootC); const o = this.c.loot.contents(this.lootC); if (!o.items.length && !o.sucata) this.close(); else this.renderLoot(); }
  // ---------- diálogo ----------
  // menu em forma de conversa (bancada de trabalho): as escolhas valem na hora, sem o personagem falar
  openPanelDialogue(who, node) {
    this.quickDlg = true; this.dlgNpc = { talkT: 0, listen: false, ...who };
    this.show('dialogue'); this.renderDlg(node); Audio.play('ui');
  }
  openDialogue(n) {
    this.quickDlg = false; this.dlgNpc = n; n.listen = true;
    const P = this.c.player; P.beginTalk?.(n); P.anim.talk = 'listen';
    const node = this.c.missions.dialogue(n, P);
    this.show('dialogue'); this.renderDlg(node); Audio.play('ui');
  }
  // fala do personagem com quem conversamos: caixa com o texto aparecendo aos poucos, ele gesticula enquanto fala
  renderDlg(node) {
    if (!node) { this.close(); return; }
    this.node = node; const n = this.dlgNpc;
    $('dialogue').querySelector('.dlgBox').style.visibility = '';
    requestAnimationFrame(() => { const el = $('subtitle'); if (el && !el.classList.contains('hidden')) el.style.bottom = ($('dialogue').querySelector('.dlgBox').offsetHeight + 34) + 'px'; });
    $('dlgName').textContent = n.name + (n.def.role ? ' — ' + n.def.role : '');
    const text = node.text || ''; const dur = clamp(1 + text.length * 0.05, 2, 7);
    n.talkT = dur; n.listen = true; this.c.player.anim.talk = 'listen';
    this.typeText($('dlgText'), text, Math.min(dur * 0.7, 3.5));
    $('dlgOpts').innerHTML = node.opts.map((o, i) => `<button data-i="${i}"><i>${i + 1}.</i>${esc(o.t)}</button>`).join('');
  }
  typeText(el, text, secs) {
    clearInterval(this.typeTimer); let k = 0; const step = Math.max(1, Math.ceil(text.length / Math.max(1, secs * 30)));
    el.textContent = ''; this.typeTimer = setInterval(() => { k = Math.min(text.length, k + step); el.textContent = text.slice(0, k); if (k >= text.length) clearInterval(this.typeTimer); }, 33);
  }
  // legenda embaixo da tela com o que alguém está falando
  subtitle(who, text, secs, mine = false) {
    const el = $('subtitle'); if (!el) return;
    el.innerHTML = `<b class="${mine ? 'me' : ''}">${esc(who)}:</b> <span></span>`; el.classList.remove('hidden');
    const box = $('dialogue').querySelector('.dlgBox'); el.style.bottom = this.open === 'dialogue' && box.style.visibility !== 'hidden' ? (box.offsetHeight + 34) + 'px' : '';
    this.typeText(el.querySelector('span'), text, Math.min(secs * 0.6, 2.2));
    clearTimeout(this.subTimer); this.subLeft = true;
    this.subTimer = setTimeout(() => { el.classList.add('hidden'); this.subLeft = false; if (this.open !== 'dialogue') this.c.player.anim.talk = 0; }, secs * 1000 + 400);
  }
  // escolher uma opção: o seu personagem fala a frase (gestos + legenda) e só então a conversa continua
  choose(i) {
    if (this.saying) { this.finishSay(); return; }
    const o = this.node?.opts[i]; if (!o) return; Audio.play('ui', { vol: 0.5 });
    if (this.quickDlg) { this.saying = { o }; this.finishSay(); return; }
    const line = String(o.t).replace(/^\s*[\[(][^\])]*[\])]\s*/, '').trim() || o.t;
    const dur = clamp(0.9 + line.length * 0.045, 1.4, 3.4);
    const n = this.dlgNpc; if (n) { n.talkT = 0; n.listen = true; }
    this.c.player.anim.talk = 'speak';
    $('dialogue').querySelector('.dlgBox').style.visibility = 'hidden';
    this.subtitle('Você', line, dur, true);
    this.saying = { o }; clearTimeout(this.sayTimer); this.sayTimer = setTimeout(() => this.finishSay(), dur * 1000);
  }
  finishSay() {
    const sy = this.saying; if (!sy) return; this.saying = null; clearTimeout(this.sayTimer);
    if (this.open !== 'dialogue') return;
    const o = sy.o; this.c.player.anim.talk = 'listen';
    if (o.act) { const r = o.act(); if (this.open !== 'dialogue') return; if (r) this.renderDlg(r); else this.close(); return; }
    if (o.next) { this.renderDlg(o.next); return; }
    this.close();
  }
  // ---------- troca ----------
  price(id, n) { const v = itemValue({ id, n: 1 }) * n; return Math.ceil(v * (this.c.missions.flags.discount ? 1.05 : 1.4)); }
  openTrade() { this.show('trade'); this.renderTrade(); }
  renderTrade() {
    const inv = this.c.inv; $('tradeSucata').textContent = inv.sucata + ' sucata' + (this.c.missions.flags.discount ? ' · desconto de amigo' : '');
    $('buyList').innerHTML = STOCK.map(([id, n], i) => { const p = this.price(id, n); return `<div class="trow"><span class="ic">${itemDef(id).icon}</span><span class="ln">${esc(itemDef(id).name)}${n > 1 ? ' ×' + n : ''}</span><span class="price">${p}</span><button data-b="${i}" ${inv.sucata >= p ? '' : 'disabled'}>Comprar</button></div>`; }).join('');
    $('sellList').innerHTML = inv.bag.map((e, i) => `<div class="trow${rcls(e)}"${rstyle(e)}>${icon(e)}<span class="ln" style="color:${RARITY[e.r || 0].color}">${esc(itemName(e))}${(e.n || 1) > 1 ? ' ×' + e.n : ''}</span><span class="price">${Math.max(1, Math.floor(itemValue(e) * 0.6))}</span><button data-s="${i}">Vender</button></div>`).join('') || '<p class="muted">Nada para vender.</p>';
  }
  buy(i) {
    const [id, n] = STOCK[i]; const p = this.price(id, n), inv = this.c.inv; if (inv.sucata < p) return;
    const e = { id, n }; if (WEAPONS[id]) { e.r = 0; e.mag = magSize(e); } else if (['body', 'head', 'legs', 'offhand'].includes(ITEMS[id]?.type)) e.r = 0;
    const left = inv.add(e); if (left === n) { Bus.toast('Inventário cheio!'); return; }
    inv.sucata -= p; inv.changed(); Audio.play('pickup'); this.c.player.refreshGear(this.c.combat.slot);
  }
  sell(i) { const inv = this.c.inv, e = inv.bag[i]; if (!e) return; inv.sucata += Math.max(1, Math.floor(itemValue(e) * 0.6)); inv.bag.splice(i, 1); inv.changed(); Audio.play('pickup'); }
  // ---------- mapa ----------
  openMap() { this.show('mapScreen'); this.renderMap(); Audio.play('ui'); }
  // mapa da cidade da Terra
  renderCityMap(x, S, T) {
    const k = S / 320, X = (v) => (v + 160) * k, Z = (v) => (v + 34) * k; x.fillStyle = '#37502f'; x.fillRect(0, 0, S, S); x.save(); x.scale(k, k); x.translate(160, 34); drawCity(x, T); x.restore(); const fs = Math.round(S * 0.021); x.font = `600 ${fs}px Chakra Petch, sans-serif`; x.textAlign = 'center';
    const L = (a, b, t, c = '#f1ead8') => { const w = x.measureText(t).width + 10; x.fillStyle = 'rgba(0,0,0,.72)'; x.fillRect(X(a) - w / 2, Z(b) - fs * 0.7, w, fs * 1.35); x.fillStyle = c; x.fillText(t, X(a), Z(b) + fs * 0.32); }; L(0, -5, 'Sede da Vértice', '#ffb070'); L(-37, 252, 'Parque'); for (const b of T.city.vb) L(b.cx, b.cz, b.name + (b.state > 1 ? ' ✔' : ''), '#ffb070'); for (const [id, n] of [['cafe', 'Café Bom Dia'], ['mercado', 'Mercado'], ['jornal', 'Jornal'], ['posto', 'Guarda Municipal']]) { const s = T.city.shops[id]; L(s.x, s.z, n, '#bff0ff'); }
    const P = this.c.player, m = this.c.missions.marker(); if (m && m.level === 'terra') { x.save(); x.translate(X(m.x - T.C.x), Z(m.z - T.C.z)); x.rotate(Math.PI / 4); x.fillStyle = '#ffd23f'; x.shadowColor = '#ffd23f'; x.shadowBlur = 12; x.fillRect(-8, -8, 16, 16); x.restore(); }
    x.save(); x.translate(X(P.p.x - T.C.x), Z(P.p.z - T.C.z)); x.rotate(-P.yaw); x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -11); x.lineTo(8, 9); x.lineTo(0, 4); x.lineTo(-8, 9); x.closePath(); x.fill(); x.stroke(); x.restore();
  }
  renderMap() {
    const cv = $('bigmap'), x = cv.getContext('2d'), S = cv.width, k = S / (MAP.HALF * 2), X = (v) => (v + MAP.HALF) * k;
    const T = this.c.missions.story.terra, onT = this.c.player.level === 'terra' && !!T?.city, h2 = $('mapScreen').querySelector('h2'); if (h2) { h2.dataset.a ||= h2.textContent; h2.textContent = onT ? 'Mapa — Cidade da Terra' : h2.dataset.a; h2.nextElementSibling.style.visibility = onT ? 'hidden' : ''; } if (onT) { this.renderCityMap(x, S, T); return; }
    x.drawImage(this.c.world.mapCanvas, 0, 0, S, S);
    x.font = '600 13px Chakra Petch, sans-serif'; x.textAlign = 'center';
    const label = (p, t, col) => { x.fillStyle = 'rgba(0,0,0,.6)'; const w = x.measureText(t).width + 8; x.fillRect(X(p.x) - w / 2, X(p.z) - 22, w, 16); x.fillStyle = col; x.fillText(t, X(p.x), X(p.z) - 10); };
    for (const k2 of ['camp', 'radio', 'school', 'police', 'electronics', 'hospital', 'pharmacy', 'bunker', 'park', 'heli']) { const p = POI[k2]; x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(X(p.x), X(p.z), 4, 0, 7); x.fill(); label(p, p.name, '#f1ead8'); }
    for (const rf of (this.c.plan?.special?.refuges || []).slice(1)) { x.fillStyle = '#7dff9a'; x.beginPath(); x.arc(X(rf.x), X(rf.z), 5, 0, 7); x.fill(); label(rf, rf.name, '#c8ffd2'); }
    label({ x: 0, z: 0 }, 'Cratera · Nave-mãe', '#ff8a7a');
    const m = this.c.missions.marker();
    if (m && !m.level) { x.save(); x.translate(X(m.x), X(m.z)); x.rotate(Math.PI / 4); x.fillStyle = '#ffd23f'; x.shadowColor = '#ffd23f'; x.shadowBlur = 12; x.fillRect(-8, -8, 16, 16); x.restore(); }
    if (G.userMark) { x.fillStyle = '#6fd3ff'; x.beginPath(); x.arc(X(G.userMark.x), X(G.userMark.z), 7, 0, 7); x.fill(); }
    for (const n of this.c.npcs.list) if (n.loc === 'party' || (n.loc === 'camp')) continue; // aliados ficam com o jogador
    if (this.c.coop) for (const m of this.c.coop.mates.values()) if (m.s && !m.other && !m.asleep && m.level === null) { x.fillStyle = m.color; x.beginPath(); x.arc(X(m.p.x), X(m.p.z), 7, 0, 7); x.fill(); label(m.p, m.name, m.color); }
    const P = this.c.player; const pp = P.level ? (P.surface || POI.camp) : P.p;
    x.save(); x.translate(X(pp.x), X(pp.z)); x.rotate(-P.yaw); x.fillStyle = '#45f0c8'; x.beginPath(); x.moveTo(0, -11); x.lineTo(7, 8); x.lineTo(0, 4); x.lineTo(-7, 8); x.closePath(); x.fill(); x.restore();
  }
  // ---------- missões ----------
  openJournal() { this.jSel = this.jSel || this.c.missions.track; this.show('journal'); this.renderJournal(); Audio.play('ui'); }
  renderJournal() {
    const M = this.c.missions; const ids = Object.keys(M.st).filter((id) => M.st[id].status !== 'locked');
    ids.sort((a, b) => (M.st[a].status === 'done') - (M.st[b].status === 'done') || (M.def(b).main ? 1 : 0) - (M.def(a).main ? 1 : 0));
    $('jList').innerHTML = ids.map((id) => `<div class="jm${id === this.jSel ? ' sel' : ''}${id === M.track ? ' trk' : ''}${M.st[id].status === 'done' ? ' done' : ''}" data-id="${id}"><b>${esc(M.def(id).title)}</b><small>${M.def(id).main ? 'Principal' : 'Secundária'}${M.st[id].status === 'done' ? ' · concluída' : ''}${M.flags.estrelas?.[id] ? ' <span class="jst">' + '★'.repeat(M.flags.estrelas[id]) + '☆'.repeat(3 - M.flags.estrelas[id]) + '</span>' : ''}</small></div>`).join('') || '<p class="muted">Nenhuma missão.</p>';
    const id = this.jSel && M.st[this.jSel] && M.st[this.jSel].status !== 'locked' ? this.jSel : ids[0];
    if (!id) { $('jDetails').innerHTML = ''; return; }
    const d = M.def(id), s = M.st[id];
    const objs = d.objs.map((o) => ({ id: o[0], text: M.objText(id, o), done: !!s.done[o[0]] }));
    const vis = s.status === 'done' ? objs : M.visibleObjs(id, objs);
    const bn = s.status === 'active' && M.quests?.bonus(id), dy = s.status === 'done' && M.quests?.diary().find((q) => q.id === id);
    $('jDetails').innerHTML = `<h3>${esc(d.title)}</h3><p>${esc(d.desc)}</p>${dy ? `<div class="jDiary"><b>${esc(dy.t)}</b><p>${esc(dy.x)}</p></div>` : ''}${bn ? `<p class="jHelp">★ Objetivo bônus: <b>${esc(bn.text)}</b></p>` : ''}<ul class="objs">${vis.map((o) => `<li class="${o.done ? 'done' : ''}">${o.done ? '✔' : '◇'} ${esc(o.text)}</li>`).join('')}</ul>${s.status === 'active' && id !== M.track ? `<button data-trk="${id}">Rastrear esta missão</button>` : ''}${d.helps ? `<p class="jHelp">Ajuda na missão grande: <b>${esc(d.helps)}</b></p>` : ''}${id === 'mn' ? `<div class="jBox"><b>Missões que ajudam</b>${HELPERS.map((h) => `<div>${M.st[h].status === 'done' ? '✔' : M.st[h].status === 'active' ? '◇' : '·'} ${esc(M.def(h).title)}: ${esc(M.def(h).helps)}</div>`).join('')}</div>` : ''}${M.story.clueList().length ? `<div class="jBox"><b>🔎 Pistas do mistério (${M.story.clueList().length}/${M.story.clueTotal()})</b>${M.story.clueList().map((c) => `<div><i>${esc(c[0])}:</i> ${esc(c[1])}</div>`).join('')}</div>` : ''}`;
  }
  // ---------- pausa ----------
  openPause() { this.show('pause'); $('saveMsg').textContent = ''; }
  // ---------- morte e vitória ----------
  showDeath(killer) {
    const tips = ['Agache [C] e fique no escuro para não ser visto.', 'Jogue uma bolinha [G] para atrair os aliens para longe.', 'Role para o lado [Z] para desviar dos tiros.', 'Segure [B] para bloquear golpes com a sua arma.', 'Melhore sua armadura com o Seu Tonico ou no inventário.', 'Inventário cheio? Guarde itens no baú do porão ou do acampamento: os dois são o mesmo baú.', 'Atire nos pontos fracos: cabeça, costas do Colosso e a bolsa do Cuspidor.', 'O Ceifador salta de longe: role para o lado quando ele pular e atire no saco verde embaixo dele.', 'Coma e use bandagens [X] para recuperar vida.'];
    $('deathKiller').innerHTML = killer ? `Você foi morto por <b>${esc(killer)}</b>` : '';
    $('deathText').textContent = 'Dica: ' + Input.text(tips[Math.floor(Math.random() * tips.length)]);
    for (const p of PANELS) $(p).classList.add('hidden'); this.open = null;
    $('death').classList.remove('hidden'); Input.exitLock();
  }
  hideDeath() { $('death').classList.add('hidden'); }
  showVictory(kind, stats) {
    const T = {
      fim: ['NÃO FOI SÓ UM PLANETA', 'Você derrubou a Corporação Vértice e devolveu a verdade para a Terra. Mas o Protocolo Ômega não era um planeta. Eram doze. E em cada um deles alguém está acordando agora num porão, com uma missão na cabeça. FIM... por enquanto.'],
      escape: ['VITÓRIA', 'A Ogiva Ômega explodiu no reator e a nave-mãe virou uma bola de fogo lá no espaço, tão forte que deu para ver o clarão do chão. Você voltou na Fênix e pousou na Base Aérea a tempo de ver o céu clarear pela primeira vez em semanas. No acampamento, Marta acende a maior fogueira que a Estação Aurora já viu. A invasão acabou.'],
      sacrifice: ['FIM HEROICO', 'Você não voltou para a Fênix a tempo. A Ogiva Ômega detonou com você ainda a bordo, e a nave-mãe virou uma bola de fogo no espaço. Lá embaixo, os sobreviventes viram o clarão e entenderam: alguém tinha dado tudo por eles. Seu nome será lembrado em cada fogueira de Porto Aurora.'],
    }[kind];
    $('vicTitle').textContent = T[0]; $('vicText').textContent = T[1];
    const s = stats; const fmt = (t) => Math.floor(t / 3600) + 'h ' + String(Math.floor(t / 60) % 60).padStart(2, '0') + 'min';
    $('vicStats').innerHTML = `<div class="stats"><div>Tempo de jogo <b>${fmt(s.time)}</b></div><div>Aliens abatidos <b>${s.kills}</b></div><div>Abates silenciosos <b>${s.takedowns}</b></div><div>Recipientes abertos <b>${s.containers}</b></div><div>Missões concluídas <b>${s.missions}</b></div><div>Aliados no grupo <b>${s.party}</b></div></div>`;
    for (const p of PANELS) $(p).classList.add('hidden'); this.open = null;
    $('victory').classList.remove('hidden'); Input.exitLock();
  }
}
void clamp; void UPGRADE_COST;
