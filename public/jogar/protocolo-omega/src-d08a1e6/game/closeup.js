// "Ver de perto": a câmera gira em volta do soldado para olhar a armadura, a mochila e as armas guardadas.
import * as THREE from 'three';
import { ITEMS, itemName } from './items.js';
import { Bus } from './ctx.js';

const SPOTS = { // [ângulo em volta dele (0 = frente), altura, distância, inclinação]
  frente: ['Frente', 0.45, 1.2, 1.7, 0.05], mochila: ['Mochila', Math.PI + 0.35, 1.22, 1.15, 0.12], armas: ['Armas', Math.PI + 1.0, 1.12, 1.4, 0.1], capacete: ['Capacete', 0.5, 1.58, 0.8, 0.03], pernas: ['Pernas', 0.6, 0.55, 1.25, 0.12], tudo: ['Corpo todo', 0.7, 0.92, 2.75, 0.08],
};
export class CloseUp {
  constructor(ui, player) {
    this.ui = ui; this.P = player; this.on = false; this.v = { a: 0, h: 1.2, d: 2.2, t: 0.1 }; this.w = { ...this.v }; this.ptr = new Map();
    const st = document.createElement('style'); st.textContent = `
#closeup{position:fixed;inset:0;z-index:30;touch-action:none;cursor:grab}#closeup:active{cursor:grabbing}
#closeup .cuBar{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:8px;flex-wrap:wrap;justify-content:center;width:min(94vw,680px)}
#closeup button{min-height:44px;padding:8px 14px;font:600 15px/1.1 var(--ui,sans-serif);color:#f2efe6;background:rgba(18,20,20,.78);border:1px solid rgba(255,255,255,.22);border-radius:8px;cursor:pointer}
#closeup button.on{background:#c8641e;border-color:#ffb27a}#closeup .cuX{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top));font-size:17px}
#closeup .cuInfo{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(14px,env(safe-area-inset-top));max-width:min(58vw,330px);padding:10px 14px;background:rgba(14,16,16,.66);border-left:3px solid #e07a2a;border-radius:4px;color:#efece2;font:500 14px/1.45 var(--ui,sans-serif);pointer-events:none}
#closeup .cuInfo b{display:block;font-size:16px;margin-bottom:3px}#closeup .cuInfo span{display:block}#closeup .cuInfo i{font-style:normal;color:#a9a698}
body.closeup #hud,body.closeup #touch{opacity:0!important;pointer-events:none!important}
.cuOpen{width:100%;min-height:44px;margin:0 0 10px;padding:9px 12px;font:600 15px/1.1 var(--ui,sans-serif);color:#fff;background:#b5561a;border:1px solid #e88b4c;border-radius:6px;cursor:pointer}.cuOpen:hover{background:#cb6421}`;
    document.head.appendChild(st);
    const el = this.el = document.createElement('section'); el.id = 'closeup'; el.className = 'hidden';
    el.innerHTML = `<div class="cuInfo"></div><button class="cuX">Fechar ✕</button><div class="cuBar">${Object.entries(SPOTS).map(([k, v]) => `<button data-k="${k}">${v[0]}</button>`).join('')}</div>`; document.body.appendChild(el);
    el.querySelector('.cuX').addEventListener('click', () => ui.close()); el.querySelector('.cuBar').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this.spot(b.dataset.k); });
    // arrastar gira; roda do mouse ou dois dedos aproximam
    el.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; el.setPointerCapture?.(e.pointerId); this.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
    const up = (e) => this.ptr.delete(e.pointerId); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('pointermove', (e) => { const p = this.ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; const W = this.w;
      if (this.ptr.size === 2) { const o = [...this.ptr.entries()].find(([id]) => id !== e.pointerId)[1]; const a = Math.hypot(p.x - o.x, p.y - o.y), b = Math.hypot(e.clientX - o.x, e.clientY - o.y); if (a > 5) W.d = THREE.MathUtils.clamp(W.d * a / Math.max(20, b), 0.7, 4.5); }
      else { W.a -= dx * 0.009; W.h = THREE.MathUtils.clamp(W.h + dy * 0.0022 * W.d, 0.15, 1.85); W.t = THREE.MathUtils.clamp(W.t + dy * 0.0016, -0.35, 0.9); this.mark(null); }
      p.x = e.clientX; p.y = e.clientY; });
    el.addEventListener('wheel', (e) => { this.w.d = THREE.MathUtils.clamp(this.w.d * (1 + Math.sign(e.deltaY) * 0.1), 0.7, 4.5); e.preventDefault(); }, { passive: false });
    // botão dentro do inventário
    const eq = document.querySelector('#inventory .equip'); if (eq) { const b = document.createElement('button'); b.className = 'cuOpen'; b.textContent = '👁 Ver de perto'; b.addEventListener('click', () => this.open()); eq.insertBefore(b, eq.firstChild); }
  }
  spot(k) { const s = SPOTS[k]; let a = s[1]; while (a - this.v.a > Math.PI) a -= Math.PI * 2; while (a - this.v.a < -Math.PI) a += Math.PI * 2; this.w.a = a; this.w.h = s[2]; this.w.d = s[3] * (innerWidth < innerHeight ? 1.35 : 1); this.w.t = s[4]; this.mark(k); }
  mark(k) { for (const b of this.el.querySelectorAll('.cuBar button')) b.classList.toggle('on', b.dataset.k === k); }
  open() {
    const P = this.P; if (P.dead || P.mode === 'drive' || P.level === 'espaco') { Bus.toast('Agora não dá para olhar de perto.'); return; }
    this.ui.show('closeup'); this.on = true; document.body.classList.add('closeup'); this.wasFP = P.fp; if (P.fp) P.setFP(false); this.hp = P.hp;
    this.v.a = Math.PI; this.v.h = 1.4; this.v.d = 3.4; this.v.t = 0.1; this.spot('mochila'); this.info(); P.closeup = this;
  }
  onClose() { if (!this.on) return; this.on = false; document.body.classList.remove('closeup'); this.ptr.clear(); if (this.wasFP) this.P.setFP(true); this.P.closeup = null; this.P.camPos = null; }
  info() { // o que ele está carregando de verdade
    const P = this.P, inv = P.inv, e = inv.equip, nm = (x) => (x ? itemName(x) : ''), hand = P.gunMesh?.visible ? P.curSlot : null, L = [];
    if (e.primary) L.push([hand === 'primary' ? 'Na mão' : 'Nas costas', nm(e.primary)]); if (e.secondary) L.push([hand === 'secondary' ? 'Na mão' : 'No coldre', nm(e.secondary)]); if (e.offhand) L.push([P.toolShown() ? 'Na mão' : ITEMS[e.offhand.id]?.melee ? (e.offhand.id === 'faca' ? 'Na bainha' : 'Na mochila') : 'Segunda mão', nm(e.offhand)]);
    const g = inv.count('granada') + inv.count('pem'); if (g) L.push(['No cinto', g + (g > 1 ? ' granadas' : ' granada')]); L.push(['Mochila', inv.bag.filter(Boolean).length + ' de ' + inv.slots + ' espaços']);
    const wear = ['head', 'body', 'legs'].map((s) => nm(e[s])).filter(Boolean).join(' · ') || 'Sem armadura';
    this.el.querySelector('.cuInfo').innerHTML = `<b></b>` + L.map(() => '<span><i></i> <u style="text-decoration:none"></u></span>').join(''); this.el.querySelector('.cuInfo b').textContent = wear; [...this.el.querySelectorAll('.cuInfo span')].forEach((s, i) => { s.children[0].textContent = L[i][0] + ':'; s.children[1].textContent = L[i][1]; });
  }
  camera(cam, dt) {
    const P = this.P, v = this.v, w = this.w, k = 1 - Math.exp(-Math.min(dt || 0.016, 0.05) * 7); for (const q of ['a', 'h', 'd', 't']) v[q] += (w[q] - v[q]) * k;
    const cr = P.crouch ? 0.72 : 1, piv = new THREE.Vector3(P.p.x, P.p.y + v.h * cr, P.p.z), yaw = P.bodyYaw + Math.PI + v.a; // 0 = na frente dele
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(v.t), Math.sin(v.t), Math.cos(yaw) * Math.cos(v.t)); let d = v.d; const hit = P.world.col.raycast(piv, dir, d + 0.2); if (hit && hit.box !== 'ground') d = Math.max(0.55, hit.dist - 0.2);
    cam.position.copy(piv).addScaledVector(dir, d); if (cam.position.y < P.p.y + 0.12) cam.position.y = P.p.y + 0.12; cam.up.set(0, 1, 0); const wd = innerWidth > innerHeight ? 0.1 : 0; cam.lookAt(piv.x - Math.cos(yaw) * d * wd, piv.y - d * (0.1 + (wd ? 0 : 0.03)), piv.z + Math.sin(yaw) * d * wd); // sobe e vai para o lado, longe dos botões e do texto
  }
}
