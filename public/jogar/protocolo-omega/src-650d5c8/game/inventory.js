// Inventário: 24 espaços, equipamentos, munição separada, sucata e itens de missão.
import { itemDef, stackMax, WEAPONS, ITEMS, magSize, armorMax, UPGRADE_COST } from './items.js';

export const AMMO_MAX = { leve: 300, fuzil: 270, cartucho: 72, plasma: 240, granada40: 20 };
export const SLOTS = 24; // mochila inicial
export const STASH_SLOTS = 60; // baú de guardar itens (porão e acampamento)

export class Inventory {
  constructor() { this.reset(); }
  reset() {
    this.bag = []; // {id, n, r, mag, u, dur}
    this.equip = { primary: null, secondary: null, offhand: null, head: null, body: null, legs: null };
    this.ammo = { leve: 0, fuzil: 0, cartucho: 0, plasma: 0, granada40: 0 };
    this.quest = {}; // id -> quantidade
    this.sucata = 0;
    this.slots = SLOTS;
    this.stash = [];
    this.onChange = null;
  }
  changed() { if (this.onChange) this.onChange(); }
  count(id) {
    if (AMMO_MAX[id] !== undefined && ITEMS[id]?.type === 'ammo') return this.ammo[id];
    if (ITEMS[id]?.type === 'quest') return this.quest[id] || 0;
    let n = 0; for (const e of this.bag) if (e.id === id) n += e.n; return n;
  }
  free() { return this.slots - this.bag.length; }
  // Adiciona; retorna quanto sobrou (0 = tudo coube)
  add(e) {
    const d = itemDef(e.id); if (!d) return 0;
    let n = e.n || 1;
    if (d.type === 'ammo') { const room = AMMO_MAX[e.id] - this.ammo[e.id]; const k = Math.min(room, n); this.ammo[e.id] += k; this.changed(); return n - k; }
    if (d.type === 'quest') { this.quest[e.id] = (this.quest[e.id] || 0) + n; this.changed(); return 0; }
    if (d.type === 'pack') { if (d.slots > this.slots) this.slots = d.slots; else this.sucata += d.value || 0; this.changed(); return 0; }
    const max = stackMax(e.id);
    if (max > 1) for (const s of this.bag) { if (s.id === e.id && s.n < max) { const k = Math.min(max - s.n, n); s.n += k; n -= k; if (!n) break; } }
    while (n > 0 && this.bag.length < this.slots) { const k = Math.min(max, n); const ne = { id: e.id, n: k }; if (e.r !== undefined) ne.r = e.r; if (e.mag !== undefined) ne.mag = e.mag; if (e.u) ne.u = e.u; if (e.dur !== undefined) ne.dur = e.dur; this.bag.push(ne); n -= k; }
    // equipa automaticamente se o espaço estiver vazio
    if (n === 0 && (d.type === 'weapon' || d.type === 'body' || d.type === 'head' || d.type === 'legs' || d.type === 'offhand')) {
      const slot = d.type === 'weapon' ? d.slot : d.type;
      if (!this.equip[slot]) { const idx = this.bag.length - 1; if (this.bag[idx] && this.bag[idx].id === e.id) this.equipIndex(idx, true); }
    }
    this.changed();
    return n;
  }
  remove(id, n = 1) {
    const d = itemDef(id);
    if (d?.type === 'ammo') { const k = Math.min(n, this.ammo[id]); this.ammo[id] -= k; this.changed(); return k; }
    if (d?.type === 'quest') { const k = Math.min(n, this.quest[id] || 0); this.quest[id] -= k; if (!this.quest[id]) delete this.quest[id]; this.changed(); return k; }
    let left = n;
    for (let i = this.bag.length - 1; i >= 0 && left > 0; i--) { const e = this.bag[i]; if (e.id !== id) continue; const k = Math.min(e.n, left); e.n -= k; left -= k; if (e.n <= 0) this.bag.splice(i, 1); }
    this.changed();
    return n - left;
  }
  slotOf(id) { const d = itemDef(id); if (!d) return null; return d.type === 'weapon' ? d.slot : ['body', 'head', 'legs', 'offhand'].includes(d.type) ? d.type : null; }
  equipIndex(i, silent = false) {
    const e = this.bag[i]; if (!e) return false; const slot = this.slotOf(e.id); if (!slot) return false;
    this.bag.splice(i, 1);
    const old = this.equip[slot];
    if (slot === 'body' && e.dur === undefined) e.dur = armorMax(e);
    this.equip[slot] = e;
    if (old) this.bag.splice(i, 0, old);
    if (!silent) this.changed();
    return true;
  }
  unequip(slot) {
    const e = this.equip[slot]; if (!e || this.bag.length >= this.slots) return false;
    this.equip[slot] = null; this.bag.push(e); this.changed(); return true;
  }
  armor() { const b = this.equip.body; return b ? { cur: b.dur ?? armorMax(b), max: armorMax(b) } : { cur: 0, max: 0 }; }
  canUpgrade() {
    const b = this.equip.body; if (!b || ITEMS[b.id].type !== 'body') return null;
    const lv = b.u || 0; if (lv >= UPGRADE_COST.length) return { max: true };
    const c = UPGRADE_COST[lv]; const ok = this.sucata >= c.sucata && Object.entries(c).every(([k, v]) => k === 'sucata' || this.count(k) >= v);
    return { lv, cost: c, ok };
  }
  upgrade() {
    const st = this.canUpgrade(); if (!st || st.max || !st.ok) return false;
    const b = this.equip.body; for (const [k, v] of Object.entries(st.cost)) { if (k === 'sucata') this.sucata -= v; else this.remove(k, v); }
    const before = armorMax(b); b.u = (b.u || 0) + 1; b.dur = Math.min(armorMax(b), (b.dur ?? before) + (armorMax(b) - before) + 20);
    this.changed(); return true;
  }
  weapon(slot) { return this.equip[slot]; }
  reloadInfo(slot) { const w = this.equip[slot]; if (!w) return null; const def = WEAPONS[w.id]; return { def, mag: w.mag ?? 0, max: magSize(w), res: this.ammo[def.ammo] }; }
  bestMed(hp) {
    const order = hp < 45 ? ['kit', 'peixe_grande', 'bandagem', 'peixe', 'comida', 'agua'] : ['bandagem', 'peixe', 'comida', 'peixe_grande', 'kit', 'agua'];
    for (const id of order) if (this.count(id) > 0) return id;
    return null;
  }
  medCount() { return this.count('kit') + this.count('bandagem') + this.count('comida') + this.count('agua') + this.count('peixe') + this.count('peixe_grande'); }
  // ---------- baú ----------
  store(i) { // mochila -> baú
    const e = this.bag[i]; if (!e) return false; const max = stackMax(e.id); let n = e.n || 1;
    if (max > 1) for (const s of this.stash) if (s.id === e.id && s.n < max) { const k = Math.min(max - s.n, n); s.n += k; n -= k; if (!n) break; }
    if (n > 0 && this.stash.length >= STASH_SLOTS) { e.n = n; this.changed(); return false; }
    if (n > 0) this.stash.push({ ...e, n });
    this.bag.splice(i, 1); this.changed(); return true;
  }
  retrieve(i) { // baú -> mochila
    const e = this.stash[i]; if (!e) return false; const max = stackMax(e.id); let n = e.n || 1;
    if (max > 1) for (const s of this.bag) if (s.id === e.id && s.n < max) { const k = Math.min(max - s.n, n); s.n += k; n -= k; if (!n) break; }
    if (n > 0 && this.bag.length >= this.slots) { e.n = n; this.changed(); return false; }
    if (n > 0) this.bag.push({ ...e, n });
    this.stash.splice(i, 1); this.changed(); return true;
  }
  storeKind(test) { let moved = 0; for (let i = this.bag.length - 1; i >= 0; i--) if (test(this.bag[i])) { if (this.store(i)) moved++; } return moved; }
  sortStash() { this.stash.sort((a, b) => (itemDef(a.id)?.type || '').localeCompare(itemDef(b.id)?.type || '') || a.id.localeCompare(b.id)); this.changed(); }
  save() { return JSON.parse(JSON.stringify({ bag: this.bag, equip: this.equip, ammo: this.ammo, quest: this.quest, sucata: this.sucata, slots: this.slots, stash: this.stash })); }
  load(s) { if (!s) return; this.bag = s.bag || []; this.slots = s.slots || SLOTS; this.stash = s.stash || []; this.equip = { primary: null, secondary: null, offhand: null, head: null, body: null, legs: null, ...(s.equip || {}) }; this.ammo = { ...this.ammo, ...(s.ammo || {}) }; this.quest = s.quest || {}; this.sucata = s.sucata || 0; this.changed(); }
}
