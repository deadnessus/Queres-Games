var mm = Object.defineProperty;
var pm = (e, t, a) => t in e ? mm(e, t, { enumerable: !0, configurable: !0, writable: !0, value: a }) : e[t] = a;
var x = (e, t, a) => pm(e, typeof t != "symbol" ? t + "" : t, a);
import { C as kt, M as Yi, a as gm, R as vm, P as ki, B as ja, b as Dc, c as ho, V as We, S as Fh, d as Ai, D as bm, I as Lc, e as X0, f as ra, g as Rt, h as Xo, F as ds, E as _h, Q as zi, i as ht, j as s0, k as Gc, G as Xs, l as it, m as ym, n as Dh, o as xm, T as jc, p as Qt, q as Lh, r as Os, s as Gh, t as Hc, u as jh, v as Mm, w as km, x as Am, y as zm, z as Tm, U as Cm, L as $m, A as Sm, H as Pm, J as Em, K as wm, W as Im, N as Om, O as Rm } from "./three-D7nn9Fmf.js";
(function() {
  const t = document.createElement("link").relList;
  if (t && t.supports && t.supports("modulepreload"))
    return;
  for (const s of document.querySelectorAll('link[rel="modulepreload"]'))
    o(s);
  new MutationObserver((s) => {
    for (const i of s)
      if (i.type === "childList")
        for (const r of i.addedNodes)
          r.tagName === "LINK" && r.rel === "modulepreload" && o(r);
  }).observe(document, { childList: !0, subtree: !0 });
  function a(s) {
    const i = {};
    return s.integrity && (i.integrity = s.integrity), s.referrerPolicy && (i.referrerPolicy = s.referrerPolicy), s.crossOrigin === "use-credentials" ? i.credentials = "include" : s.crossOrigin === "anonymous" ? i.credentials = "omit" : i.credentials = "same-origin", i;
  }
  function o(s) {
    if (s.ep)
      return;
    s.ep = !0;
    const i = a(s);
    fetch(s.href, i);
  }
})();
function qm(e = document, t = window) {
  const a = (r) => {
    r.cancelable && r.preventDefault();
  };
  for (const r of ["gesturestart", "gesturechange", "gestureend"]) e.addEventListener(r, a, { passive: !1 });
  e.addEventListener("touchmove", (r) => {
    r.touches.length > 1 && a(r);
  }, { passive: !1 }), t.addEventListener("wheel", (r) => {
    r.ctrlKey && a(r);
  }, { passive: !1 });
  const o = t.visualViewport, s = e.querySelector('meta[name="viewport"]');
  if (!o || !s) return;
  let i = !1;
  o.addEventListener("resize", () => {
    if (o.scale <= 1.01 || i) return;
    const r = e.activeElement;
    if (r instanceof HTMLInputElement || r instanceof HTMLTextAreaElement) return;
    i = !0;
    const n = s.getAttribute("content") ?? "";
    s.setAttribute("content", n + ", minimum-scale=1"), setTimeout(() => {
      s.setAttribute("content", n), i = !1;
    }, 300);
  });
}
const ie = 256;
function Io(e) {
  if (e <= 0) return 0;
  let t = Math.floor(Math.sqrt(e));
  for (; t * t > e; ) t--;
  for (; (t + 1) * (t + 1) <= e; ) t++;
  return t;
}
const Fa = (e, t) => Math.trunc(e / t), la = ["roma", "egito", "grecia"], Y0 = (e) => la.indexOf(e) < 0 ? 0 : la.indexOf(e), Uc = (e) => e === 1 || e === "egito" ? "egito" : e === 2 || e === "grecia" ? "grecia" : "roma", As = ["lacio", "nilo", "atica"], Hh = (e) => As.indexOf(e) < 0 ? 0 : As.indexOf(e), Wc = (e) => e === 1 || e === "nilo" ? "nilo" : e === 2 || e === "atica" ? "atica" : "lacio", Cn = 10, Vc = 5, Nm = [30, 60, 90, 115, 135, 150], Cs = ["food", "wood", "stone", "metal", "coins"], L = [
  { key: "villager", cls: "villager", hp: 25, atk: 3, armor: 0, range: 0.6, cd: 15, speed: 0.95, radius: 0.28, sight: 8, pop: 1, cost: { food: 50 }, time: 20, era: 0, hunt: 2.6 },
  { key: "warrior", cls: "infantry", hp: 40, atk: 5, armor: 0, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 40, wood: 20 }, time: 18, era: 0, next: "axeman" },
  { key: "hunter", cls: "ranged", hp: 30, atk: 4, armor: 0, range: 5, cd: 20, speed: 1, radius: 0.28, sight: 8, pop: 1, cost: { food: 30, wood: 30 }, time: 20, era: 0, next: "archer", proj: "spear", muro: 25 },
  { key: "dog", cls: "scout", hp: 30, atk: 2, armor: 0, range: 0.6, cd: 10, speed: 1.9, radius: 0.25, sight: 12, pop: 1, cost: { food: 40 }, time: 15, era: 0, muro: 25 },
  { key: "axeman", cls: "infantry", hp: 55, atk: 7, armor: 1, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 45, wood: 25 }, time: 18, era: 1, next: "swordsman", muro: 200 },
  { key: "archer", cls: "ranged", hp: 32, atk: 5, armor: 0, range: 6, cd: 20, speed: 1, radius: 0.28, sight: 8, pop: 1, cost: { food: 30, wood: 40 }, time: 22, era: 1, next: "slinger", proj: "arrow", muro: 25 },
  { key: "spearman", cls: "spear", hp: 50, atk: 5, armor: 1, range: 0.9, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 35, wood: 25 }, time: 18, era: 1, next: "hoplite", nextCiv: { egito: "lanceiro", grecia: "hoplita" }, bonus: [{ vs: "animal", dmg: 6 }, { vs: "cavalry", dmg: 8 }], muro: 50 },
  { key: "deer", cls: "animal", hp: 12, atk: 0, armor: 0, range: 0, cd: 10, speed: 0.9, radius: 0.32, sight: 6, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 150, mode: "flee", run: 1.8 } },
  { key: "boar", cls: "animal", hp: 40, atk: 3, armor: 0, range: 0.7, cd: 15, speed: 0.8, radius: 0.32, sight: 6, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 250, mode: "fight", run: 1.6 } },
  { key: "wolf", cls: "animal", hp: 20, atk: 3, armor: 0, range: 0.7, cd: 12, speed: 1.1, radius: 0.3, sight: 5, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 0, mode: "predator", run: 2 } },
  { key: "aurochs", cls: "animal", hp: 60, atk: 5, armor: 1, range: 0.8, cd: 15, speed: 0.7, radius: 0.45, sight: 6, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 400, mode: "fight", run: 1.4 } },
  { key: "barbarian", cls: "infantry", hp: 45, atk: 5, armor: 0, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 0, cost: {}, time: 0, era: 0 },
  // Era III (M2)
  { key: "swordsman", cls: "infantry", hp: 60, atk: 8, armor: 1, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 45, metal: 20 }, time: 20, era: 2, next: "hoplite", nextCiv: { egito: "machado", grecia: "peltasta" }, bonus: [{ vs: "spear", dmg: 3 }] },
  { key: "slinger", cls: "ranged", hp: 32, atk: 5, armor: 0, range: 6, cd: 18, speed: 1.05, radius: 0.28, sight: 8, pop: 1, cost: { food: 30, stone: 25 }, time: 20, era: 2, next: "velite", nextCiv: { egito: "nubio", grecia: "arqueiro_creta" }, proj: "stone", bonus: [{ vs: "infantry", dmg: 2 }], muro: 50 },
  { key: "horseman", cls: "cavalry", hp: 90, atk: 8, armor: 1, range: 0.8, cd: 15, speed: 1.75, radius: 0.45, sight: 9, pop: 2, cost: { food: 60, metal: 35 }, time: 26, era: 2, next: "eques", nextCiv: { egito: "medjay", grecia: "hippeus" }, bonus: [{ vs: "ranged", dmg: 4 }, { vs: "siege", dmg: 10 }], muro: 50 },
  { key: "ram", cls: "siege", hp: 160, atk: 35, armor: 4, range: 1.15, cd: 30, speed: 0.5, radius: 0.6, sight: 5, pop: 3, cost: { wood: 150, metal: 30 }, time: 35, era: 2, siege: !0, muro: 200, nextCiv: { egito: "ariete_coberto", grecia: "cavalo_troia" } },
  // Era IV · Reino (M3). O espadachim e o lanceiro viram hoplitas (a falange: lança e escudo redondo, vence a cavalaria);
  // o cavaleiro vira eques. O fundeiro continua (vira vélite na República)
  { key: "hoplite", cls: "infantry", hp: 70, atk: 9, armor: 2, range: 0.9, cd: 15, speed: 0.9, radius: 0.3, sight: 7, pop: 1, cost: { food: 50, metal: 25 }, time: 22, era: 3, next: "hastatus", bonus: [{ vs: "cavalry", dmg: 6 }, { vs: "spear", dmg: 3 }, { vs: "animal", dmg: 4 }] },
  // D52: +3 contra lanceiros (dono, 01/12/2026: Roma tinha resposta fraca à falange grega)
  { key: "eques", cls: "cavalry", hp: 100, atk: 9, armor: 2, range: 0.8, cd: 15, speed: 1.8, radius: 0.45, sight: 9, pop: 2, cost: { food: 60, metal: 30, coins: 10 }, time: 26, era: 3, next: "ala", bonus: [{ vs: "ranged", dmg: 4 }, { vs: "siege", dmg: 10 }], muro: 50 },
  // Era V · República (M3): a legião manipular (hastatus, triarius, vélite) e a artilharia (scorpio e ballista)
  { key: "hastatus", cls: "infantry", hp: 75, atk: 10, armor: 2, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 50, metal: 25, coins: 10 }, time: 22, era: 4, next: "legionario", bonus: [{ vs: "spear", dmg: 3 }] },
  { key: "triarius", cls: "spear", hp: 75, atk: 7, armor: 3, range: 0.9, cd: 15, speed: 0.9, radius: 0.3, sight: 7, pop: 1, cost: { food: 45, metal: 25, coins: 10 }, time: 22, era: 4, next: "auxiliar", bonus: [{ vs: "cavalry", dmg: 9 }, { vs: "animal", dmg: 6 }], muro: 50 },
  { key: "velite", cls: "ranged", hp: 38, atk: 6, armor: 0, range: 5.5, cd: 18, speed: 1.1, radius: 0.28, sight: 8, pop: 1, cost: { food: 35, wood: 25, coins: 5 }, time: 20, era: 4, next: "sagitario", proj: "spear", bonus: [{ vs: "infantry", dmg: 3 }], muro: 25 },
  { key: "scorpio", cls: "siege", hp: 90, atk: 14, armor: 2, range: 9, cd: 35, speed: 0.55, radius: 0.5, sight: 10, pop: 3, cost: { wood: 120, metal: 40, coins: 30 }, time: 35, era: 4, proj: "bolt", bonus: [{ vs: "infantry", dmg: 4 }], muro: 25 },
  { key: "ballista", cls: "siege", hp: 110, atk: 45, armor: 2, range: 8, cd: 50, speed: 0.5, radius: 0.55, sight: 9, pop: 3, cost: { wood: 160, stone: 60, coins: 40 }, time: 40, era: 4, proj: "boulder", siege: !0, muro: 200 },
  // bárbaros das eras romanas (M3): a partir do Reino, as incursões trazem guerreiros gauleses, mais fortes
  { key: "gaul", cls: "infantry", hp: 65, atk: 8, armor: 1, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 0, cost: {}, time: 0, era: 3 },
  // Era VI · Império (M4): a legião imperial. O hastatus vira legionário (com a tartaruga), o triário vira auxiliar, o vélite
  // vira sagitário (arqueiro) e o eques vira ala; o centurião faz quem está perto bater mais
  { key: "legionario", cls: "infantry", hp: 85, atk: 11, armor: 3, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 55, metal: 30, coins: 15 }, time: 24, era: 5, bonus: [{ vs: "spear", dmg: 3 }], testudo: !0 },
  { key: "auxiliar", cls: "spear", hp: 80, atk: 8, armor: 3, range: 0.9, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 45, metal: 25, coins: 10 }, time: 22, era: 5, bonus: [{ vs: "cavalry", dmg: 10 }, { vs: "animal", dmg: 6 }], muro: 50 },
  { key: "sagitario", cls: "ranged", hp: 40, atk: 7, armor: 0, range: 7, cd: 18, speed: 1.05, radius: 0.28, sight: 9, pop: 1, cost: { food: 35, wood: 35, coins: 10 }, time: 22, era: 5, proj: "arrow", bonus: [{ vs: "infantry", dmg: 3 }], muro: 25 },
  { key: "ala", cls: "cavalry", hp: 110, atk: 10, armor: 2, range: 0.8, cd: 15, speed: 1.85, radius: 0.45, sight: 10, pop: 2, cost: { food: 60, metal: 35, coins: 15 }, time: 26, era: 5, bonus: [{ vs: "ranged", dmg: 5 }, { vs: "siege", dmg: 12 }], muro: 50 },
  { key: "centuriao", cls: "infantry", hp: 130, atk: 12, armor: 3, range: 0.7, cd: 15, speed: 0.95, radius: 0.32, sight: 9, pop: 1, cost: { food: 90, metal: 50, coins: 50 }, time: 30, era: 5, bonus: [{ vs: "spear", dmg: 3 }], aura: { r: 5, atk: 2 }, max: 2 },
  // ── Egito (D46, docs/19-estudo-egito.md): da Era IV em diante, a tribo do Egito treina estas no lugar das romanas, com
  // as mesmas funções na roda de quem vence quem. Os arqueiros atiram mais longe (a "terra do arco"); sem cavalo até o
  // Novo Império (o medjay, a pé, faz o papel da cavalaria); sem scorpio nem ballista (o aríete coberto); os sherden
  // (a guarda dos Povos do Mar) desde a Era IV; o faraó no carro de ouro no lugar do centurião (só 1, a mesma força a mais)
  // Era IV · Antigo Império
  { key: "machado", cls: "infantry", hp: 70, atk: 9, armor: 1, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 50, metal: 25 }, time: 22, era: 3, next: "guarda", bonus: [{ vs: "spear", dmg: 3 }], muro: 200 },
  { key: "lanceiro", cls: "spear", hp: 60, atk: 6, armor: 2, range: 0.9, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 40, wood: 20, metal: 15 }, time: 20, era: 3, next: "assiut_lanca", bonus: [{ vs: "cavalry", dmg: 8 }, { vs: "animal", dmg: 6 }], muro: 50 },
  { key: "nubio", cls: "ranged", hp: 32, atk: 5, armor: 0, range: 6.5, cd: 20, speed: 1, radius: 0.28, sight: 9, pop: 1, cost: { food: 30, wood: 35 }, time: 20, era: 3, next: "assiut_arco", proj: "arrow", bonus: [{ vs: "infantry", dmg: 2 }], muro: 25 },
  { key: "medjay", cls: "cavalry", hp: 60, atk: 7, armor: 1, range: 0.8, cd: 15, speed: 1.5, radius: 0.3, sight: 10, pop: 1, cost: { food: 40, metal: 15, coins: 5 }, time: 18, era: 3, bonus: [{ vs: "ranged", dmg: 4 }, { vs: "siege", dmg: 8 }], muro: 50 },
  { key: "sherden", cls: "infantry", hp: 85, atk: 10, armor: 3, range: 0.7, cd: 15, speed: 0.95, radius: 0.32, sight: 7, pop: 1, cost: { food: 60, metal: 35, coins: 20 }, time: 26, era: 3, bonus: [{ vs: "spear", dmg: 3 }] },
  // Era V · Médio Império
  { key: "guarda", cls: "infantry", hp: 75, atk: 10, armor: 2, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 50, metal: 25, coins: 10 }, time: 22, era: 4, next: "khopesh", bonus: [{ vs: "spear", dmg: 3 }] },
  { key: "assiut_lanca", cls: "spear", hp: 75, atk: 7, armor: 3, range: 0.9, cd: 15, speed: 0.9, radius: 0.3, sight: 7, pop: 1, cost: { food: 45, metal: 25, coins: 10 }, time: 22, era: 4, next: "corredor", bonus: [{ vs: "cavalry", dmg: 9 }, { vs: "animal", dmg: 6 }], muro: 50 },
  { key: "assiut_arco", cls: "ranged", hp: 38, atk: 6, armor: 0, range: 6, cd: 20, speed: 1.05, radius: 0.28, sight: 9, pop: 1, cost: { food: 35, wood: 30, coins: 5 }, time: 20, era: 4, next: "arco_composto", proj: "arrow", bonus: [{ vs: "infantry", dmg: 3 }], muro: 25 },
  { key: "ariete_coberto", cls: "siege", hp: 200, atk: 35, armor: 6, range: 1.15, cd: 30, speed: 0.5, radius: 0.62, sight: 5, pop: 3, cost: { wood: 180, metal: 40 }, time: 40, era: 4, siege: !0, muro: 200 },
  // Era VI · Novo Império
  { key: "khopesh", cls: "infantry", hp: 85, atk: 12, armor: 2, range: 0.7, cd: 15, speed: 1, radius: 0.3, sight: 7, pop: 1, cost: { food: 55, metal: 30, coins: 15 }, time: 24, era: 5, bonus: [{ vs: "spear", dmg: 3 }] },
  { key: "corredor", cls: "spear", hp: 75, atk: 8, armor: 2, range: 0.9, cd: 15, speed: 1.15, radius: 0.3, sight: 8, pop: 1, cost: { food: 45, metal: 25, coins: 10 }, time: 22, era: 5, bonus: [{ vs: "cavalry", dmg: 10 }, { vs: "animal", dmg: 6 }], muro: 50 },
  { key: "arco_composto", cls: "ranged", hp: 40, atk: 7, armor: 0, range: 7.5, cd: 18, speed: 1.05, radius: 0.28, sight: 10, pop: 1, cost: { food: 35, wood: 35, coins: 10 }, time: 22, era: 5, proj: "arrow", bonus: [{ vs: "infantry", dmg: 3 }], muro: 25 },
  { key: "carro", cls: "cavalry", hp: 110, atk: 8, armor: 2, range: 3, cd: 18, speed: 1.95, radius: 1.05, sight: 10, pop: 2, cost: { food: 60, wood: 40, metal: 25, coins: 15 }, time: 28, era: 5, proj: "arrow", bonus: [{ vs: "ranged", dmg: 5 }, { vs: "siege", dmg: 12 }], muro: 25 },
  { key: "farao", cls: "cavalry", hp: 180, atk: 12, armor: 3, range: 3, cd: 18, speed: 1.7, radius: 1.05, sight: 11, pop: 2, cost: { food: 120, metal: 60, coins: 80 }, time: 35, era: 5, proj: "arrow", bonus: [{ vs: "ranged", dmg: 4 }], aura: { r: 5, atk: 2 }, max: 1, muro: 25 },
  // ── os bichos do Vale do Nilo (D47): a gazela (foge, como o cervo), o crocodilo (caça gente, como o lobo; fica perto da
  // água) e o hipopótamo (briga quando atacado, como o auroque, e dá muita comida)
  { key: "gazela", cls: "animal", hp: 12, atk: 0, armor: 0, range: 0, cd: 10, speed: 0.95, radius: 0.3, sight: 7, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 130, mode: "flee", run: 2 } },
  { key: "crocodilo", cls: "animal", hp: 35, atk: 4, armor: 1, range: 0.8, cd: 14, speed: 0.75, radius: 0.4, sight: 5, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 0, mode: "predator", run: 1.5 } },
  { key: "hipopotamo", cls: "animal", hp: 80, atk: 6, armor: 1, range: 0.9, cd: 16, speed: 0.7, radius: 0.55, sight: 6, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 500, mode: "fight", run: 1.3 } },
  // ── Grécia (D50, docs/20-estudo-grecia.md): da Era IV em diante, a tribo da Grécia treina estas, nos mesmos papéis de
  // Roma. O exército gira em volta da falange (o hoplita, o lanceiro da Grécia: as tropas de falange juntas levam metade do
  // dano de perto); quem vence o hoplita é o peltasta, que atira dardos de perto; a cavalaria é fraca até Alexandre (o
  // hippeus); tudo com cara de Atenas (o hoplita de elite no lugar do espartano). Alexandre no lugar do centurião (só 1)
  // Era IV · Período Arcaico
  { key: "hoplita", cls: "spear", hp: 65, atk: 7, armor: 2, range: 0.9, cd: 15, speed: 0.9, radius: 0.3, sight: 7, pop: 1, cost: { food: 45, wood: 20, metal: 20 }, time: 22, era: 3, next: "hoplita_atenas", bonus: [{ vs: "cavalry", dmg: 8 }, { vs: "animal", dmg: 6 }], muro: 50, falange: !0 },
  { key: "peltasta", cls: "infantry", hp: 55, atk: 7, armor: 1, range: 3, cd: 18, speed: 1.05, radius: 0.3, sight: 8, pop: 1, cost: { food: 40, wood: 30, metal: 10 }, time: 20, era: 3, next: "peltasta_ificrates", proj: "spear", bonus: [{ vs: "spear", dmg: 5 }], muro: 50 },
  { key: "arqueiro_creta", cls: "ranged", hp: 36, atk: 5, armor: 1, range: 6, cd: 20, speed: 1, radius: 0.28, sight: 9, pop: 1, cost: { food: 30, wood: 35 }, time: 20, era: 3, next: "fundeiro_rodes", proj: "arrow", bonus: [{ vs: "infantry", dmg: 2 }], muro: 25 },
  { key: "hippeus", cls: "cavalry", hp: 85, atk: 8, armor: 1, range: 0.8, cd: 15, speed: 1.75, radius: 0.45, sight: 9, pop: 2, cost: { food: 55, metal: 25, coins: 5 }, time: 24, era: 3, next: "hetairos", bonus: [{ vs: "ranged", dmg: 4 }, { vs: "siege", dmg: 10 }], muro: 50 },
  { key: "hoplita_elite", cls: "spear", hp: 85, atk: 9, armor: 3, range: 0.9, cd: 15, speed: 0.95, radius: 0.32, sight: 7, pop: 1, cost: { food: 60, metal: 35, coins: 20 }, time: 26, era: 3, bonus: [{ vs: "cavalry", dmg: 9 }, { vs: "animal", dmg: 6 }], muro: 50, falange: !0 },
  { key: "cavalo_troia", cls: "siege", hp: 160, atk: 35, armor: 4, range: 1.15, cd: 30, speed: 0.5, radius: 0.6, sight: 5, pop: 3, cost: { wood: 150, metal: 30 }, time: 35, era: 3, siege: !0, muro: 200 },
  // Era V · Período Clássico
  { key: "peltasta_ificrates", cls: "infantry", hp: 65, atk: 8, armor: 1, range: 3, cd: 18, speed: 1.05, radius: 0.3, sight: 8, pop: 1, cost: { food: 45, wood: 25, metal: 15, coins: 10 }, time: 22, era: 4, next: "escudo_prata", proj: "spear", bonus: [{ vs: "spear", dmg: 5 }], muro: 50 },
  { key: "hoplita_atenas", cls: "spear", hp: 75, atk: 7, armor: 3, range: 0.9, cd: 15, speed: 0.9, radius: 0.3, sight: 7, pop: 1, cost: { food: 45, metal: 25, coins: 10 }, time: 22, era: 4, next: "falangita", bonus: [{ vs: "cavalry", dmg: 9 }, { vs: "animal", dmg: 6 }], muro: 50, falange: !0 },
  { key: "fundeiro_rodes", cls: "ranged", hp: 36, atk: 6, armor: 0, range: 6, cd: 18, speed: 1.05, radius: 0.28, sight: 9, pop: 1, cost: { food: 30, stone: 25, coins: 5 }, time: 20, era: 4, next: "gastrafeta", proj: "stone", bonus: [{ vs: "infantry", dmg: 3 }], muro: 25 },
  { key: "catapulta", cls: "siege", hp: 90, atk: 14, armor: 2, range: 9, cd: 35, speed: 0.55, radius: 0.5, sight: 10, pop: 3, cost: { wood: 120, metal: 40, coins: 30 }, time: 35, era: 4, proj: "bolt", bonus: [{ vs: "infantry", dmg: 4 }], muro: 25 },
  // Era VI · Período Helenístico
  { key: "escudo_prata", cls: "infantry", hp: 85, atk: 11, armor: 3, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 55, metal: 30, coins: 15 }, time: 24, era: 5, bonus: [{ vs: "spear", dmg: 3 }] },
  { key: "falangita", cls: "spear", hp: 80, atk: 8, armor: 3, range: 1.3, cd: 15, speed: 0.9, radius: 0.3, sight: 7, pop: 1, cost: { food: 45, metal: 25, coins: 10 }, time: 22, era: 5, bonus: [{ vs: "cavalry", dmg: 10 }, { vs: "animal", dmg: 6 }], muro: 50, falange: !0 },
  { key: "gastrafeta", cls: "ranged", hp: 40, atk: 9, armor: 0, range: 7.5, cd: 24, speed: 1, radius: 0.28, sight: 10, pop: 1, cost: { food: 35, wood: 40, coins: 10 }, time: 22, era: 5, proj: "arrow", bonus: [{ vs: "infantry", dmg: 3 }], muro: 25 },
  { key: "hetairos", cls: "cavalry", hp: 115, atk: 11, armor: 2, range: 0.8, cd: 15, speed: 1.85, radius: 0.45, sight: 10, pop: 2, cost: { food: 60, metal: 35, coins: 20 }, time: 26, era: 5, bonus: [{ vs: "ranged", dmg: 5 }, { vs: "siege", dmg: 12 }], muro: 50 },
  { key: "alexandre", cls: "cavalry", hp: 180, atk: 13, armor: 3, range: 0.8, cd: 15, speed: 1.85, radius: 0.45, sight: 11, pop: 2, cost: { food: 120, metal: 60, coins: 80 }, time: 35, era: 5, bonus: [{ vs: "ranged", dmg: 4 }], aura: { r: 5, atk: 2 }, max: 1, muro: 50 },
  { key: "helepolis", cls: "siege", hp: 400, atk: 45, armor: 6, range: 5, cd: 50, speed: 0.35, radius: 0.9, sight: 8, pop: 4, cost: { wood: 300, stone: 100, metal: 80, coins: 60 }, time: 60, era: 5, proj: "boulder", siege: !0, max: 1, muro: 200 },
  // ── o bicho da Ática (D51): a cabra-selvagem, da serra (foge, como o cervo e a gazela)
  { key: "cabra", cls: "animal", hp: 14, atk: 0, armor: 0, range: 0, cd: 10, speed: 0.95, radius: 0.3, sight: 7, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 120, mode: "flee", run: 1.9 } }
], Ce = Object.fromEntries(L.map((e, t) => [e.key, t])), Ne = 99, Se = 100, xe = [
  { key: "center", hp: 1200, size: 4, sight: 14, cost: {}, time: 0, era: 0, pop: [8, 10, 10, 10, 10, 10], drop: !0, trains: [["villager"], ["villager"], ["villager"]] },
  { key: "house", hp: 150, size: 2, sight: 5, cost: { wood: 30 }, time: 20, era: 0, pop: [4, 5, 6, 6, 6, 10], buildable: !0 },
  { key: "depot", hp: 200, size: 2, sight: 6, cost: { wood: 60 }, time: 25, era: 0, drop: !0, buildable: !0 },
  {
    key: "military",
    hp: 300,
    size: 3,
    sight: 7,
    cost: { wood: 100 },
    time: 40,
    era: 0,
    trains: [["warrior", "hunter", "dog"], ["axeman", "spearman", "archer", "dog"], ["swordsman", "spearman", "slinger", "dog"], ["hoplite", "slinger", "dog"], ["hastatus", "triarius", "velite", "dog"], ["legionario", "auxiliar", "sagitario", "centuriao", "dog"]],
    trainsCiv: {
      egito: [["warrior", "hunter", "dog"], ["axeman", "spearman", "archer", "dog"], ["swordsman", "spearman", "slinger", "dog"], ["machado", "lanceiro", "nubio", "sherden", "dog"], ["guarda", "assiut_lanca", "assiut_arco", "sherden", "dog"], ["khopesh", "corredor", "arco_composto", "sherden", "farao", "dog"]],
      grecia: [["warrior", "hunter", "dog"], ["axeman", "spearman", "archer", "dog"], ["swordsman", "spearman", "slinger", "dog"], ["peltasta", "hoplita", "arqueiro_creta", "hoplita_elite", "dog"], ["peltasta_ificrates", "hoplita_atenas", "fundeiro_rodes", "hoplita_elite", "dog"], ["escudo_prata", "falangita", "gastrafeta", "hoplita_elite", "alexandre", "dog"]]
    },
    buildable: !0
  },
  { key: "farm", hp: 80, size: 3, sight: 3, cost: { wood: 60 }, time: 15, era: 1, walk: !0, buildable: !0 },
  { key: "pen", hp: 150, size: 3, sight: 5, cost: { wood: 80 }, time: 30, era: 1, buildable: !0 },
  { key: "sanctuary", hp: 250, size: 2, sight: 7, cost: { wood: 40, stone: 60 }, time: 40, era: 1, buildable: !0, cura: { r: 6, cd: 20 } },
  { key: "camp", hp: 400, size: 4, sight: 8, cost: {}, time: 0, era: 0 },
  // Era III (M2)
  { key: "forge", hp: 350, size: 2, sight: 6, cost: { wood: 100, stone: 60 }, time: 40, era: 2, buildable: !0, research: ["bronze", "iron"] },
  { key: "market", hp: 350, size: 3, sight: 7, cost: { wood: 150, stone: 40 }, time: 45, era: 2, buildable: !0, market: !0, research: ["wheel"] },
  { key: "stable", hp: 350, size: 3, sight: 7, cost: { wood: 150 }, time: 45, era: 2, buildable: !0, trains: [[], [], ["horseman"], ["eques"], ["eques"], ["ala"]], trainsCiv: { egito: [[], [], ["horseman"], ["medjay"], ["medjay"], ["carro"]], grecia: [[], [], ["horseman"], ["hippeus"], ["hippeus"], ["hetairos"]] } },
  { key: "workshop", hp: 350, size: 3, sight: 6, cost: { wood: 175 }, time: 45, era: 2, buildable: !0, trains: [[], [], ["ram"], ["ram"], ["ram", "scorpio", "ballista"]], trainsCiv: { egito: [[], [], ["ram"], ["ram"], ["ariete_coberto"]], grecia: [[], [], ["ram"], ["cavalo_troia"], ["cavalo_troia", "catapulta"], ["cavalo_troia", "catapulta", "helepolis"]] } },
  { key: "wall", hp: 450, size: 1, sight: 2, cost: { stone: 8 }, time: 6, era: 2, buildable: !0, wall: !0, next: "tufa" },
  // muralha de pedra (D35: 300 → 450 de vida)
  { key: "tower", hp: 450, size: 2, sight: 9, cost: { wood: 60, stone: 120 }, time: 50, era: 2, buildable: !0, tower: { atk: 6, range: 7, cd: 20 } },
  // muros (D35): paliçada de madeira no Neolítico; a partir da Idade dos Metais, a muralha de pedra (acima)
  { key: "palisade", hp: 200, size: 1, sight: 2, cost: { wood: 4 }, time: 4, era: 1, buildable: !0, wall: !0, next: "wall" },
  // Era IV · Reino (M3)
  { key: "tufa", hp: 600, size: 1, sight: 2, cost: { stone: 10 }, time: 7, era: 3, buildable: !0, wall: !0 },
  // muralha de tufo (a Muralha Serviana)
  { key: "temple", hp: 500, size: 3, sight: 8, cost: { wood: 100, stone: 150 }, time: 60, era: 3, buildable: !0, cura: { r: 8, cd: 10 } },
  { key: "mint", hp: 400, size: 2, sight: 6, cost: { stone: 120, metal: 80 }, time: 50, era: 3, buildable: !0, moedas: 40 },
  // casa da moeda: 1 moeda a cada 4 s
  // Era V · República (M3)
  { key: "aqueduct", hp: 600, size: 3, sight: 6, cost: { stone: 250, coins: 50 }, time: 70, era: 4, buildable: !0, pop: [0, 0, 0, 0, 20, 20] },
  { key: "basilica", hp: 600, size: 3, sight: 7, cost: { wood: 150, stone: 200, coins: 100 }, time: 70, era: 4, buildable: !0, market: !0, troca: { get: 75, fair: 90 } },
  { key: "road", hp: 100, size: 1, sight: 1, cost: { stone: 2 }, time: 2, era: 4, buildable: !0, walk: !0, estrada: !0 },
  // Era VI · Império (M4): as termas (curam mais que o templo) e o Coliseu, a maravilha
  { key: "termas", hp: 600, size: 3, sight: 7, cost: { wood: 150, stone: 250, coins: 80 }, time: 70, era: 5, buildable: !0, cura: { r: 9, cd: 5 } },
  { key: "coliseu", hp: 4e3, size: 5, sight: 10, cost: { wood: 600, stone: 1500, metal: 400, coins: 800 }, time: 1500, era: 5, buildable: !0, maravilha: !0 }
], Uh = 600 * 10, et = Object.fromEntries(xe.map((e, t) => [e.key, t])), Kc = (e, t, a = "roma") => {
  const o = e.trainsCiv?.[a] ?? e.trains;
  return o?.[Math.min(t, o.length - 1)] ?? [];
}, Bm = (e) => new Set(xe.flatMap((t) => (t.trainsCiv?.[e] ?? t.trains ?? []).flat())), Fm = Object.fromEntries(la.map((e) => [e, Bm(e)])), Qo = (e, t) => t.some((a) => Fm[a].has(e)), _m = (e, t) => e.nextCiv?.[t] ?? e.next, Dm = { house: { wood: 15 }, tufa: { stone: 5 } }, Ji = (e, t, a) => t === "egito" && a >= rt ? Dm[e.key] ?? e.cost : e.cost, Lm = 80, Gm = ["sed", "hathor", "renenutet", "ptah", "sekhmet", "wepet", "opet", "montu", "vale", "khoiak", "bastet", "khnum"], jm = ["hermeias", "pa", "targelias", "plinterias", "asclepias", "panateneias", "olimpicos", "carneias", "istmicos", "dionisiacas", "teogamia", "calqueias"], Hm = 0.3, Um = 90, Wm = 110, Vm = 1.5, Xa = [
  { cost: { food: 400, wood: 150 }, time: 90 },
  { cost: { food: 900, wood: 400, stone: 200 }, time: 120 },
  { cost: { food: 1400, wood: 700, stone: 500, metal: 400 }, time: 150 },
  // Fundação de Roma (Era IV, M3)
  { cost: { food: 2e3, stone: 900, metal: 600, coins: 600 }, time: 180 },
  // República (Era V, M3)
  { cost: { food: 2600, stone: 1200, metal: 900, coins: 1400 }, time: 210 }
  // Império (Era VI, M4)
], No = [
  { key: "bronze", cost: { food: 120, metal: 60 }, time: 40, at: "forge" },
  // +1 ataque dos soldados
  { key: "iron", cost: { food: 180, metal: 120 }, time: 60, at: "forge", needs: "bronze" },
  // +1 ataque e +1 armadura dos soldados
  { key: "wheel", cost: { wood: 120, metal: 40 }, time: 40, at: "market" }
  // coletores levam 15
], ba = 200, $n = Object.fromEntries(No.map((e, t) => [e.key, t])), $s = { give: 100, get: 60, fair: 85 }, Km = 300, Fs = ["food", "wood", "stone", "metal", "coins"], ps = { berry: 0.4, carcass: 0.5, farm: 0.33, wood: 0.37, stone: 0.3, metal: 0.28, silver: 0.25 }, Xm = 10, Xc = ["#c0392b", "#2e6fd8", "#e0a526", "#7c3fb0"], ea = 6, tt = -1, At = 60 * Cn, Ym = At * 12, Jm = 2, Zm = 3, fn = [
  { key: "equirria", ef: "treino" },
  // março: as corridas de cavalo para Marte, o deus da guerra
  { key: "parilia", ef: "curral" },
  // abril: Pales, a deusa dos pastores (e o aniversário de Roma, 21 de abril)
  { key: "ambarvalia", ef: "campos" },
  // maio: a bênção dos campos
  { key: "vestalia", ef: "obra" },
  // junho: Vesta, a deusa do lar
  { key: "apollinares", ef: "cura" },
  // julho: os jogos de Apolo, o deus médico
  { key: "consualia", ef: "campos" },
  // agosto: Conso, o deus dos celeiros
  { key: "romani", ef: "mercado" },
  // setembro: os Jogos Romanos
  { key: "armilustrium", ef: "treino" },
  // outubro: as armas purificadas e guardadas
  { key: "plebeii", ef: "mercado" },
  // novembro: os Jogos Plebeus
  { key: "saturnalia", ef: "inverno" },
  // dezembro: Saturno, o deus da fartura
  { key: "compitalia", ef: "inverno" },
  // janeiro: os deuses das encruzilhadas
  { key: "terminalia", ef: "obra" }
  // fevereiro: Término, o deus dos marcos e das divisas
], rt = 3, Wh = (e) => e === "beta" ? "beta" : "normal", Bd = [12, 16, 19, 23, 26, 30], Qm = 4, e1 = 4, t1 = 10, a1 = 8, o1 = 4, Fd = [100, 160, 180, 200, 220, 240], s1 = [15], i1 = 130;
function _a(e, t, a) {
  let o = Math.imul(e | 0, 374761393) + Math.imul(t | 0, 668265263) + Math.imul(a | 0, 1442695041) | 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177), ((o ^ o >>> 16) >>> 0) / 4294967296;
}
const _d = (e) => e * e * (3 - 2 * e);
function r1(e, t, a) {
  const o = Math.floor(e), s = Math.floor(t), i = e - o, r = t - s, n = _d(i), c = _d(r), d = _a(o, s, a), h = _a(o + 1, s, a), u = _a(o, s + 1, a), f = _a(o + 1, s + 1, a);
  return d + (h - d) * n + (u - d) * c + (d - h - u + f) * n * c;
}
function jt(e, t, a, o = 4) {
  let s = 0, i = 0.5, r = 1, n = 0;
  for (let c = 0; c < o; c++)
    s += i * r1(e * r, t * r, a + c * 31), n += i, i *= 0.5, r *= 2.03;
  return s / n;
}
const Ss = (e, t, a) => e < t ? t : e > a ? a : e, Tt = (e, t, a) => {
  const o = Ss((a - e) / (t - e), 0, 1);
  return o * o * (3 - 2 * o);
}, Ha = (e, t, a) => e + (t - e) * a;
class Vh {
  constructor(t) {
    x(this, "a");
    x(this, "b");
    x(this, "c");
    x(this, "d");
    this.a = 2654435769, this.b = 608135816, this.c = 3084996962, this.d = t >>> 0;
    for (let a = 0; a < 16; a++) this.next();
  }
  next() {
    let t = this.a | 0, a = this.b | 0, o = this.c | 0, s = this.d | 0;
    const i = (t + a | 0) + s | 0;
    return s = s + 1 | 0, t = a ^ a >>> 9, a = o + (o << 3) | 0, o = o << 21 | o >>> 11, o = o + i | 0, this.a = t, this.b = a, this.c = o, this.d = s, i >>> 0;
  }
  /** inteiro em [0, n) */
  int(t) {
    return this.next() % t;
  }
  /** número em [0, 1) (divisão exata em IEEE 754: determinístico) */
  float() {
    return this.next() / 4294967296;
  }
  save() {
    return [this.a, this.b, this.c, this.d];
  }
  load(t) {
    [this.a, this.b, this.c, this.d] = t;
  }
}
const qa = 0, To = 1, ns = 2, Oo = 3, uo = 4, La = 5, Ti = (e) => e === Oo || e === uo || e === La, Yc = 3, fi = 1, Zi = 2, mn = 3, J0 = 4, na = 1, so = 2, Sa = 3, ta = 4, co = 1.4142135623730951, Sn = 1.7320508075688772, Dd = 0.585, i0 = 8.5, n1 = 1 / (0.66 * 0.66) - 1, Ld = 2, ka = (e, t) => Math.sqrt(e * e + t * t), Kh = { 2: [0, 1], 3: [0.5, Sn / 2], 4: [co / 2, co / 2] }, c1 = {
  2: [[0, 1], [0, -1]],
  3: [[0.5, Sn / 2], [-1, 0], [0.5, -Sn / 2]],
  4: [[co / 2, co / 2], [-co / 2, co / 2], [-co / 2, -co / 2], [co / 2, -co / 2]]
};
function Qs(e, t, a) {
  const [o, s] = Kh[a];
  for (let i = 0; i < 24; i++) {
    if (t < 0) {
      t = -t;
      continue;
    }
    if (o * t - s * e > 1e-9) {
      const n = e * o + t * s;
      e = 2 * n * o - e, t = 2 * n * s - t;
      continue;
    }
    break;
  }
  return [e, t];
}
function Xh(e, t, a = Yc, o = "lacio") {
  const s = Ss(t, 2, 4), i = s === 2 ? 192 : 256, r = i / 2, n = a >= 2, c = a >= 3, d = o === "nilo", h = 2, u = i / h + 1, f = new Float32Array(u * u), m = i * (s === 2 ? 0.32 : 0.36), g = 13, p = i * 0.075, [v, k] = Kh[s], M = [v * m, k * m], y = [i * 0.21, i * 0.4], T = d ? Math.floor(m * k) - 19 : 0, z = 4.8, C = [v * (m + 7) + k * 18, k * (m + 7) - v * 18], A = o === "atica", S = m + 27, $ = -4.6, P = 11, E = [v * m, k * m], O = [y[0], 0], I = [y[1], 0], q = [v * (p + 6), k * (p + 6)], R = (F, _) => [F * v + Math.abs(_) * k, F * k - Math.abs(_) * v], Z = R(m + 4, 19), ee = (F, _, G, H) => {
    const K = H[0] - G[0], J = H[1] - G[1], ve = Ss(((F - G[0]) * K + (_ - G[1]) * J) / (K * K + J * J), 0, 1);
    return ka(F - G[0] - K * ve, _ - G[1] - J * ve);
  }, U = (F, _) => S + (jt(F * 0.03 + 3.7, _ * 0.03 - 8.1, e + 47, 2) - 0.5) * 8, se = (F, _) => [(S - 9.5) * F - m, (S - 9.5) * _], w = { perto: se(0.99, -0.14), longe: se(0.92, 0.39) }, B = [
    { kind: "cabra", base: "s", u: -15, v: 13, n: 5, r: 5 },
    // as cabras-selvagens perto da aldeia (como os cervos)
    { kind: "boar", base: "s", u: 3, v: -16, n: 1, r: 3 },
    { kind: "wolf", base: "s", u: 8, v: -30, n: 2, r: 5 },
    // os lobos no pé do morro, perto da costa
    { kind: "boar", base: "c", u: p + 30, v: 12, n: 2, r: 5 }
    // os javalis do meio (como o de Erimanto), no lugar dos auroques
  ], W = [];
  if (A) {
    const F = [
      ["s", -5, 6],
      ["s", -9, -8],
      ["s", -15, 14],
      ["c", p + 12, 0],
      ["c", p + 22, 6],
      ["c", p + 36, 0],
      ["s", ...w.perto],
      ["s", ...w.longe],
      ...B.map((_) => [_.base, _.u, _.v])
    ];
    for (const [_, G, H] of F) W.push(R(_ === "s" ? m + G : G, H));
  }
  const j = (F, _, G) => {
    let H = Math.min(
      ka(F - E[0], _ - E[1]) - 21,
      _ - 12,
      G - (p + 9),
      U(F, _) - 8 - G,
      ee(F, _, E, O) - 4,
      ee(F, _, E, I) - 4,
      ee(F, _, E, q) - 4
    );
    for (const [J, ve] of W) H = Math.min(H, ka(F - J, _ - ve) - 7);
    return H += (jt(F * 0.08, _ * 0.08, e + 43, 2) - 0.5) * 6, H <= 0 ? 0 : (0.55 + 0.45 * Tt(0.38, 0.62, jt(F * 0.045 + 1.7, _ * 0.045 - 4.2, e + 41, 3))) * (4 * Tt(0, 6, H) + P * Tt(3, 10, H) * (0.7 + 0.3 * jt(F * 0.1, _ * 0.1, e + 45, 2)));
  }, ae = (F, _) => {
    const [G, H] = Qs(F, _, s), K = Math.sqrt(G * G + H * H);
    let J = d ? (jt(G * 0.018 + 7.3, H * 0.018 - 3.1, e, 4) - 0.3) * 4 + 2.1 + (jt(G * 0.09, H * 0.09, e + 9, 2) - 0.5) * 0.8 : A ? Math.max(0.85, (jt(G * 0.02 + 7.3, H * 0.02 - 3.1, e, 4) - 0.3) * 6 + 1.7 + (jt(G * 0.08, H * 0.08, e + 9, 2) - 0.5) * 1.2) + j(G, H, K) : (jt(G * 0.02 + 7.3, H * 0.02 - 3.1, e, 4) - 0.28) * 10 + 1.4 + (jt(G * 0.08, H * 0.08, e + 9, 2) - 0.5) * 1.2;
    const ve = Math.max(Math.abs(F), Math.abs(_)) / r;
    A || (J += Tt(0.8, 0.98, ve) * 20 * (0.6 + 0.4 * jt(G * 0.04, H * 0.04, e + 3, 2)));
    const ze = H, Oe = (jt(G * 0.05, 0.5, e + 21, 2) - 0.5) * 3, Le = (d ? z : 2.5) + Oe * 0.45;
    if (K > p * 0.8) {
      let zt = 0;
      for (const Jt of y) zt = Math.max(zt, 1 - Tt(3, 6, Math.abs(K - Jt)));
      const ca = Ha(-2.2, -0.35, zt);
      if (d) {
        const Jt = 0.95 + (jt(G * 0.05, H * 0.05, e + 31, 2) - 0.5) * 0.4;
        J = Ha(J, Math.min(J, Jt), Tt(Le + T, Le + T - 12, ze)), J = Ha(ca, J, Tt(Le, Le + 5, ze));
      } else if (n) {
        let Jt = 0;
        for (const ms of y) Jt = Math.max(Jt, 1 - Tt(5, 11, Math.abs(K - ms)));
        J = Ha(J, Math.min(J, 1), Tt(Le + 9 + 12 * Jt, Le + 3, ze) * (0.75 + 0.25 * Jt)), J = Ha(ca, J, Tt(Le, Le + 6.5 + 4 * Jt, ze));
      } else
        J = Ha(J, Math.min(J, 1), Tt(Le + 9, Le + 3, ze) * 0.75), J = Ha(ca, J, Tt(Le, Le + 6.5, ze));
    }
    J = Ha(-2.6, J, Tt(p, p + 10, K));
    const yt = ka(G - M[0], H - M[1]);
    if (J = Ha(2.2, J, Tt(g, g + 8, yt)), A) {
      const zt = U(G, H);
      J = Ha(J, Math.min(J, 0.9), Tt(zt - 13, zt - 4, K)), J = Ha(J, $, Tt(zt - 3, zt + 7, K));
    }
    return J;
  };
  for (let F = 0; F < u; F++) for (let _ = 0; _ < u; _++) f[F * u + _] = ae(_ * h - r, F * h - r);
  const oe = (F, _) => {
    const G = Ss(F / h, 0, u - 1.001), H = Ss(_ / h, 0, u - 1.001), K = Math.floor(G), J = Math.floor(H), ve = G - K, ze = H - J, Oe = f[J * u + K], Le = f[J * u + K + 1], yt = f[(J + 1) * u + K], zt = f[(J + 1) * u + K + 1];
    return Oe + (Le - Oe) * ve + (yt - Oe) * ze + (Oe - Le - yt + zt) * ve * ze;
  }, le = (F, _, G) => G >= 0.5 && F * F + _ * _ > n1 * h * h, ke = (F, _) => {
    const G = (F + 0.5) / h, H = (_ + 0.5) / h, K = Math.floor(G), J = Math.floor(H), ve = G - K + H - J, ze = f[J * u + K], Oe = f[J * u + K + 1], Le = f[(J + 1) * u + K], yt = f[(J + 1) * u + K + 1];
    return ve <= 1 && le(Oe - ze, Le - ze, (ze + Oe + Le) / 3) || ve >= 1 && le(yt - Le, yt - Oe, (Oe + Le + yt) / 3);
  }, Ie = (F, _) => {
    const G = F >> 1, H = _ >> 1, K = F & 1, J = _ & 1, ve = f[H * u + G], ze = f[H * u + G + 1], Oe = f[(H + 1) * u + G], Le = f[(H + 1) * u + G + 1], yt = le(ze - ve, Oe - ve, (ve + ze + Oe) / 3), zt = le(Le - Oe, Le - ze, (ze + Oe + Le) / 3), ca = le(ze - ve, Le - ze, (ve + ze + Le) / 3), Jt = le(Le - Oe, Oe - ve, (ve + Oe + Le) / 3);
    return K === J ? yt && K === 0 || zt && K === 1 || ca || Jt : yt || zt || (K === 1 ? ca : Jt);
  }, De = (F, _) => {
    const [G, H] = Qs(F + 0.5 - r, _ + 0.5 - r, s), K = ka(G, H), J = (jt(G * 0.07, H * 0.07, e + 33, 2) - 0.5) * 9;
    return K > p * 0.8 && H < z + T - 7 + J || K < p + 15 + J * 0.6 ? !0 : ka(G - C[0], H - C[1]) < 9 + J * 0.4;
  }, de = new Uint8Array(i * i), je = new Uint8Array(i * i), ce = new Uint16Array(i * i), Q = [];
  for (let F = 0; F < i; F++) for (let _ = 0; _ < i; _++) {
    const G = oe(_ + 0.5, F + 0.5), H = F * i + _, K = Math.abs(oe(_ + 1, F + 0.5) - oe(_, F + 0.5)) + Math.abs(oe(_ + 0.5, F + 1) - oe(_ + 0.5, F));
    G < -0.9 ? de[H] = Oo : G < -0.05 ? de[H] = ns : d ? de[H] = K > 2.2 ? uo : De(_, F) ? qa : To : G < 0.55 ? de[H] = To : K > 2.2 ? de[H] = uo : de[H] = qa;
  }
  const re = c1[s].map(([F, _]) => ({ x: Math.round(r + F * m), z: Math.round(r + _ * m), ux: F, uz: _ })), ot = (F, _, G) => re.some((H) => ka(F - H.x, _ - H.z) < G);
  for (let F = 1; F < i - 1; F++) for (let _ = 1; _ < i - 1; _++) {
    const G = F * i + _;
    if (d) {
      Yt(_, F, G);
      continue;
    }
    if (A) {
      dt(_, F, G);
      continue;
    }
    if (de[G] !== qa) continue;
    const [H, K] = Qs(_ + 0.5 - r, F + 0.5 - r, s), J = ka(H, K);
    let ve = jt(H * 0.045 + 13, K * 0.045 - 7, e + 5, 3);
    const ze = ka(H - v * (m + 18), K - k * (m + 18));
    ve += Tt(16, 6, ze) * 0.35, ve += Tt(14, 8, K) * -0.25, J < p + 10 && (ve -= 0.3);
    const Oe = oe(_ + 0.5, F + 0.5);
    ve > Dd && !ot(_, F, 15) && _a(Math.round(H * 4), Math.round(K * 4), e + 77) > 0.12 ? (je[G] = Oe > 9 ? mn : _a(Math.round(H * 3), Math.round(K * 3), e + 78) < 0.14 ? Zi : fi, ce[G] = 100) : _a(Math.round(H * 2), Math.round(K * 2), e + 79) < 0.012 && !ot(_, F, 11) && Oe < 8 && (je[G] = Zi, ce[G] = 100);
  }
  function Yt(F, _, G) {
    const H = de[G];
    if (H !== qa && H !== To) return;
    const [K, J] = Qs(F + 0.5 - r, _ + 0.5 - r, s), ve = ka(K, J);
    let ze = jt(K * 0.06 + 13, J * 0.06 - 7, e + 5, 3);
    ze += Tt(12, 3, ka(K - C[0], J - C[1])) * 0.55, H === To && (ze -= 0.4), ze -= Tt(z + 10, z + 3, J) * 0.3, ve < p + 8 && (ze -= 0.3), (ze > 0.6 && !ot(F, _, 15) && _a(Math.round(K * 4), Math.round(J * 4), e + 77) > 0.15 || H === To && _a(Math.round(K * 2), Math.round(J * 2), e + 79) < 4e-3 && !ot(F, _, 11)) && (je[G] = J0, ce[G] = 100);
  }
  function dt(F, _, G) {
    if (de[G] !== qa) return;
    const [H, K] = Qs(F + 0.5 - r, _ + 0.5 - r, s), J = ka(H, K);
    let ve = jt(H * 0.045 + 13, K * 0.045 - 7, e + 5, 3);
    ve += Tt(13, 5, ka(H - Z[0], K - Z[1])) * 0.42, ve += Tt(14, 8, K) * -0.25, ve -= Tt(U(H, K) - 16, U(H, K) - 6, J) * 0.3, J < p + 10 && (ve -= 0.3);
    const ze = oe(F + 0.5, _ + 0.5);
    ve += Tt(3.5, 6.5, ze) * 0.16, ve > Dd && !ot(F, _, 15) && _a(Math.round(H * 4), Math.round(K * 4), e + 77) > 0.12 ? (je[G] = ze > 9 ? mn : ze > 4.8 ? Zi : fi, ce[G] = 100) : _a(Math.round(H * 2), Math.round(K * 2), e + 79) < (ze > 4 ? 0.05 : 0.015) && !ot(F, _, 11) && (je[G] = ze > 9 ? mn : ze > 4 ? Zi : fi, ce[G] = 100);
  }
  const Ee = (F) => F === qa || d && F === To;
  if (n) for (let F = 0; F < i; F++) for (let _ = 0; _ < i; _++) {
    const G = F * i + _;
    Ee(de[G]) && oe(_ + 0.5, F + 0.5) > i0 && (de[G] = La);
  }
  if (s === 2 || s === 4) {
    const F = (G, H) => {
      let K = Math.abs(2 * G - (i - 1)), J = Math.abs(2 * H - (i - 1));
      if (s === 4 && J > K) {
        const ve = K;
        K = J, J = ve;
      }
      return (J + i - 1) / 2 * i + (K + i - 1) / 2;
    };
    for (let G = 0; G < i; G++) for (let H = 0; H < i; H++) {
      const K = G * i + H, J = F(H, G);
      J !== K && (de[K] = de[J], je[K] = je[J], ce[K] = ce[J]);
    }
    const _ = (u - 1) / 2;
    for (let G = 0; G < u; G++) for (let H = 0; H < u; H++) {
      let K = Math.abs(H - _), J = Math.abs(G - _);
      if (s === 4 && J > K) {
        const ve = K;
        K = J, J = ve;
      }
      f[G * u + H] = f[(J + _) * u + K + _];
    }
  }
  if (n) for (let F = 0; F < i; F++) for (let _ = 0; _ < i; _++) {
    const G = F * i + _;
    (Ee(de[G]) || de[G] === La) && Ie(_, F) && (de[G] = ke(_, F) ? uo : La, je[G] = 0, ce[G] = 0);
  }
  const Fe = (F, _, G) => {
    if (s === 2) return F === 0 ? [_, G] : [i - 1 - _, i - 1 - G];
    if (s === 4) {
      let ze = _, Oe = G;
      for (let Le = 0; Le < F; Le++) {
        const yt = ze;
        ze = i - 1 - Oe, Oe = yt;
      }
      return [ze, Oe];
    }
    let H = _ + 0.5 - r, K = G + 0.5 - r;
    const J = -0.5, ve = Sn / 2;
    for (let ze = 0; ze < F; ze++) {
      const Oe = H * J - K * ve;
      K = H * ve + K * J, H = Oe;
    }
    return [Math.floor(H + r), Math.floor(K + r)];
  }, st = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [-1, 1], [2, 0]], Lt = [[0, 0], [2, 0], [0, 2], [2, 2], [4, 1]], N = new Vh(e ^ 24301), V = (F, _, G, H) => {
    if (_ < 1 || G < 1 || _ >= i - 1 || G >= i - 1) return;
    const K = G * i + _;
    de[K] === Oo || de[K] === ns || Q.some((J) => J.x === _ && J.z === G) || (je[K] = 0, ce[K] = 0, !n && de[K] === uo && (de[K] = qa), Q.push({ kind: F, x: _, z: G, amount: H }));
  }, D = re[0];
  -D.uz, D.ux;
  const te = (F, _, G, H, K, J, ve, ze = st) => {
    const Oe = [];
    for (let Le = 0; Le < ve; Le++) {
      const [yt, zt] = ze[Le % ze.length];
      Oe.push([Math.round(F + G * (K + yt) + -H * (J + zt) - 0.5), Math.round(_ + H * (K + yt) + G * (J + zt) - 0.5)]);
    }
    return Oe;
  }, me = [
    { kind: na, amount: 125, tiles: te(D.x, D.z, D.ux, D.uz, -5, 6, 6) },
    { kind: so, amount: 350, tiles: te(D.x, D.z, D.ux, D.uz, -9, -8, 5) },
    { kind: Sa, amount: 400, tiles: te(D.x, D.z, D.ux, D.uz, -15, 14, 5) },
    { kind: Sa, amount: 800, tiles: te(r, r, D.ux, D.uz, p + 12, 0, 6) },
    { kind: so, amount: 500, tiles: te(r, r, D.ux, D.uz, p + 22, 6, 4) },
    // mapa 3 (M3): veios de prata, um pequeno perto de cada início e um grande no centro (aparecem no Reino e viram moedas);
    // na Ática, os dois perto do mar
    ...c && A ? [
      // D51, o Láurion: os dois veios de cada tribo ficam perto do mar, com a mesma prata do Lácio
      { kind: ta, amount: 300, tiles: te(D.x, D.z, D.ux, D.uz, w.perto[0], w.perto[1], 4, Lt) },
      { kind: ta, amount: 600, tiles: te(D.x, D.z, D.ux, D.uz, w.longe[0], w.longe[1], 5, Lt) }
    ] : c ? [
      // as pedras do veio ficam a 2 tiles uma da outra: girando o mapa (3 jogadores), duas não caem no mesmo tile e todos
      // ficam com a mesma prata
      { kind: ta, amount: 300, tiles: te(D.x, D.z, D.ux, D.uz, -16, -14, 4, Lt) },
      { kind: ta, amount: 600, tiles: te(r, r, D.ux, D.uz, p + 12, -10, 5, Lt) }
    ] : []
  ];
  for (let F = 0; F < s; F++) for (const _ of me) for (const [G, H] of _.tiles) {
    const [K, J] = Fe(F, G, H);
    V(_.kind, K, J, _.amount);
  }
  for (const F of re) for (let _ = -8; _ <= 7; _++) for (let G = -8; G <= 7; G++) {
    if ((G + 0.5) ** 2 + (_ + 0.5) ** 2 >= 50) continue;
    const H = (F.z + _) * i + F.x + G;
    je[H] = 0, ce[H] = 0;
  }
  N.next();
  const Pe = (F, _) => F > 1 && _ > 1 && F < i - 2 && _ < i - 2 && (de[_ * i + F] === qa || de[_ * i + F] === To) && !je[_ * i + F] && !Q.some((G) => G.x === F && G.z === _), bt = (F, _, G = 8) => {
    for (let H = 0; H < G; H++) for (let K = -H; K <= H; K++) for (let J = -H; J <= H; J++)
      if (Math.max(Math.abs(J), Math.abs(K)) === H && Pe(F + J, _ + K))
        return [F + J, _ + K];
    return [F, _];
  }, Xe = d ? [
    // D47: as gazelas perto da aldeia (como os cervos), o javali, e os crocodilos e os hipopótamos na beira do lago do meio
    { kind: "gazela", base: "s", u: -15, v: 13, n: 5, r: 5 },
    { kind: "boar", base: "s", u: 3, v: -16, n: 1, r: 3 },
    { kind: "crocodilo", base: "c", u: p + 4, v: -11, n: 2, r: 4 },
    { kind: "hipopotamo", base: "c", u: p + 5, v: 12, n: 3, r: 5 }
  ] : A ? B : [
    { kind: "deer", base: "s", u: -15, v: 13, n: 5, r: 5 },
    { kind: "boar", base: "s", u: 3, v: -16, n: 1, r: 3 },
    { kind: "wolf", base: "s", u: 28, v: -22, n: 2, r: 5 },
    { kind: "aurochs", base: "c", u: p + 30, v: 12, n: 3, r: 6 }
  ], at = [], pa = [], Wt = (F) => te(F.base === "s" ? D.x : r, F.base === "s" ? D.z : r, D.ux, D.uz, F.u, F.v, 1)[0], [ga, Nt] = te(r, r, D.ux, D.uz, p + 36, 0, 1)[0], qr = n ? Xe.map((F) => {
    const [_, G] = Wt(F), H = Array.from({ length: F.n }, (K, J) => {
      const [ve, ze] = st[J % st.length];
      return bt(_ + ve, G + ze, 24);
    });
    return { casa: Pe(_, G) ? [_, G] : H[0], spots: H };
  }) : null, Od = n ? bt(ga, Nt) : null, Rd = (F, [_, G]) => {
    const [H, K] = Fe(F, _, G);
    return Pe(H, K) ? [H, K] : bt(H, K, 24);
  };
  for (let F = 0; F < s; F++) {
    Xe.forEach((H, K) => {
      if (qr) {
        const [yt, zt] = Fe(F, qr[K].casa[0], qr[K].casa[1]);
        at.push({ kind: H.kind, x: yt + 0.5, z: zt + 0.5, r: H.r, spots: qr[K].spots.map((ca) => Rd(F, ca)) });
        return;
      }
      const [J, ve] = Wt(H), [ze, Oe] = Fe(F, J, ve), Le = [];
      for (let yt = 0; yt < H.n; yt++) {
        const [zt, ca] = st[yt % st.length], [Jt, ms] = Fe(F, J + zt, ve + ca);
        Le.push(bt(Jt, ms));
      }
      at.push({ kind: H.kind, x: ze + 0.5, z: Oe + 0.5, r: H.r, spots: Le });
    });
    const [_, G] = Od ? Rd(F, Od) : bt(...Fe(F, ga, Nt));
    for (let H = -4; H <= 4; H++) for (let K = -4; K <= 4; K++) {
      const J = (G + H) * i + _ + K;
      J >= 0 && J < i * i && (je[J] = 0, ce[J] = 0);
    }
    pa.push({ x: _, z: G, player: F });
  }
  const dm = lm();
  return { size: i, seed: e, players: s, versao: a, tipo: o, trilhas: dm, hn: u, hstep: h, heights: f, terrain: de, tree: je, wood: ce, res: Q, starts: re, herds: at, camps: pa };
  function lm() {
    const F = i * i, _ = 1073741823, G = [1, -1, 0, 0, 1, 1, -1, -1], H = [0, 0, 1, -1, 1, -1, 1, -1], K = new Uint8Array(F);
    for (const he of Q) K[he.z * i + he.x] = 1;
    const J = new Int32Array(F), ve = new Int32Array(F), ze = new Int32Array(F), Oe = new Float64Array(8 * F + 8), Le = (he) => {
      for (let ye = 0; ye < i; ye++) for (let pe = 0; pe < i; pe++) {
        const qe = ye * i + pe, Ye = de[qe];
        if (pe < 2 || ye < 2 || pe >= i - 2 || ye >= i - 2 || Ye === Oo || K[qe]) {
          J[qe] = -1;
          continue;
        }
        if (Ye === uo || Ye === La) {
          J[qe] = he;
          continue;
        }
        let Je = 10 + Math.floor(jt(pe * 0.13, ye * 0.13, e + 91, 2) * 24);
        je[qe] && (Je += 60);
        const Ze = oe(pe + 0.5, ye + 0.5);
        Ze > 4 && (Je += Math.floor((Ze - 4) * 30)), !n && ke(pe, ye) && (Je += 300), J[qe] = Je;
      }
    }, yt = (he, ye) => {
      ve.fill(_), ze.fill(-1);
      let pe = 0;
      const qe = (Ye) => {
        let Je = pe++;
        for (; Je > 0; ) {
          const Ze = Je - 1 >> 1;
          if (Oe[Ze] <= Ye) break;
          Oe[Je] = Oe[Ze], Je = Ze;
        }
        Oe[Je] = Ye;
      };
      for (ve[he] = 0, qe(he); pe; ) {
        const Ye = Oe[0], Je = Oe[--pe];
        if (pe) {
          let Pt = 0;
          for (; ; ) {
            const ro = 2 * Pt + 1;
            if (ro >= pe) break;
            const Zs = ro + 1, Mo = Zs < pe && Oe[Zs] < Oe[ro] ? Zs : ro;
            if (Oe[Mo] >= Je) break;
            Oe[Pt] = Oe[Mo], Pt = Mo;
          }
          Oe[Pt] = Je;
        }
        const Ze = Ye % 65536, Gt = (Ye - Ze) / 65536;
        if (Gt > ve[Ze]) continue;
        if (ye && ye[Ze]) return Ze;
        const Oa = Ze % i, pt = (Ze - Oa) / i;
        for (let Pt = 0; Pt < 8; Pt++) {
          const ro = Oa + G[Pt], Zs = pt + H[Pt], Mo = Zs * i + ro, A0 = J[Mo];
          if (A0 < 0 || Pt >= 4 && (J[pt * i + ro] < 0 || J[Zs * i + Oa] < 0)) continue;
          const z0 = Gt + (Pt >= 4 ? Math.floor(A0 * 14 / 10) : A0);
          z0 < ve[Mo] && (ve[Mo] = z0, ze[Mo] = Ze, qe(z0 * 65536 + Mo));
        }
      }
      return -1;
    }, zt = (he) => {
      let ye = -1, pe = _;
      for (const qe of he) qe >= 0 && qe < F && ve[qe] < pe && (pe = ve[qe], ye = qe);
      return ye;
    }, ca = (he, ye) => G.map((pe, qe) => (ye + H[qe]) * i + he + pe), Jt = (he, ye, pe) => {
      for (let qe = 0; qe <= 8; qe++) for (let Ye = -qe; Ye <= qe; Ye++) for (let Je = -qe; Je <= qe; Je++) {
        if (Math.max(Math.abs(Je), Math.abs(Ye)) !== qe) continue;
        const Ze = he + Je, Gt = ye + Ye;
        if (Ze >= 0 && Gt >= 0 && Ze < i && Gt < i && pe(Gt * i + Ze)) return Gt * i + Ze;
      }
      return -1;
    }, ms = (he, ye) => {
      let pe = 0, qe = 1 / 0;
      return re.forEach((Ye, Je) => {
        const Ze = (Ye.x - he) * (Ye.x - he) + (Ye.z - ye) * (Ye.z - ye);
        Ze < qe && (qe = Ze, pe = Je);
      }), pe;
    };
    Le(-1), yt(D.z * i + D.x);
    const Fi = [];
    for (const [he, ye] of [[1, 0], [2 * v * v - 1, 2 * v * k]]) for (const pe of y)
      Fi.push(Jt(Math.floor(r + he * pe), Math.floor(r + ye * pe), (qe) => de[qe] === ns && ve[qe] < _));
    for (const he of Q) ms(he.x, he.z) === 0 && Fi.push(zt(ca(he.x, he.z)));
    Fi.push(Jt(pa[0].x, pa[0].z, (he) => ve[he] < _));
    for (let he = 0; he < Xe.length; he++) Fi.push(zt(at[he].spots.flatMap(([ye, pe]) => ca(ye, pe))));
    const hm = Fi.filter((he) => he >= 0 && ve[he] < _).sort((he, ye) => ve[he] - ve[ye] || he - ye), Nr = new Uint8Array(F);
    Nr[D.z * i + D.x] = 1;
    const qd = [];
    for (const he of hm) {
      if (Nr[he]) continue;
      const ye = yt(he, Nr);
      if (!(ye < 0))
        for (let pe = ye; pe >= 0; pe = ze[pe])
          Nr[pe] = 1, qd.push(pe);
    }
    const x0 = new Uint8Array(F);
    for (const he of qd) {
      const ye = he % i, pe = (he - ye) / i;
      for (let qe = 0; qe < s; qe++) {
        const [Ye, Je] = Fe(qe, ye, pe);
        Ye >= 0 && Je >= 0 && Ye < i && Je < i && (x0[Je * i + Ye] = 1);
      }
    }
    const _i = new Uint8Array(F).fill(255), Js = new Int32Array(F);
    let Nd = 0, M0 = 0;
    for (let he = 0; he < F; he++) x0[he] && (_i[he] = 0, Js[M0++] = he);
    for (; Nd < M0; ) {
      const he = Js[Nd++], ye = _i[he];
      if (ye >= Ld) continue;
      const pe = he % i, qe = (he - pe) / i;
      for (let Ye = 0; Ye < 8; Ye++) {
        const Je = pe + G[Ye], Ze = qe + H[Ye];
        if (Je < 0 || Ze < 0 || Je >= i || Ze >= i) continue;
        const Gt = Ze * i + Je;
        _i[Gt] > ye + 1 && (_i[Gt] = ye + 1, Js[M0++] = Gt);
      }
    }
    for (let he = 0; he < F; he++) {
      const ye = _i[he];
      if (!je[he] || ye > Ld) continue;
      const pe = he % i, qe = (he - pe) / i, [Ye, Je] = Qs(pe + 0.5 - r, qe + 0.5 - r, s);
      (ye <= 1 || _a(Math.round(Ye * 2), Math.round(Je * 2), e + 93) < 0.45) && (je[he] = 0, ce[he] = 0);
    }
    const k0 = (he) => !Ti(de[he]) && !je[he] && !K[he], Di = new Uint8Array(F), um = (he) => {
      Di.fill(0);
      let ye = 0, pe = 0;
      for (Di[he] = 1, Js[pe++] = he; ye < pe; ) {
        const qe = Js[ye++], Ye = qe % i, Je = (qe - Ye) / i;
        for (let Ze = 0; Ze < 8; Ze++) {
          const Gt = Ye + G[Ze], Oa = Je + H[Ze];
          if (Gt < 1 || Oa < 1 || Gt >= i - 1 || Oa >= i - 1) continue;
          const pt = Oa * i + Gt;
          Di[pt] || !k0(pt) || Ze >= 4 && (!k0(Je * i + Gt) || !k0(Oa * i + Ye)) || (Di[pt] = 1, Js[pe++] = pt);
        }
      }
    }, fm = (he) => {
      for (let ye = he; ye >= 0; ye = ze[ye]) {
        (de[ye] === uo || de[ye] === La) && (de[ye] = qa);
        for (const pe of [ye, ye - 1, ye + 1, ye - i, ye + i]) pe >= 0 && pe < F && je[pe] && (je[pe] = 0, ce[pe] = 0);
      }
    };
    for (let he = 0; he < 3; he++) {
      let ye = !1;
      for (let pe = 0; pe < s; pe++) {
        const qe = re[pe], Ye = qe.z * i + qe.x, Je = re[(pe + 1) % s];
        um(Ye);
        const Ze = [[Je.z * i + Je.x], [pa[pe].z * i + pa[pe].x]], Gt = (pt) => pt >= 0 && pt < F && de[pt] !== Oo && !K[pt];
        for (const pt of Q) ms(pt.x, pt.z) === pe && Ze.push(ca(pt.x, pt.z).filter(Gt));
        for (const pt of at) ms(pt.x, pt.z) === pe && Ze.push(pt.spots.flatMap(([Pt, ro]) => [ro * i + Pt, ...ca(Pt, ro)]).filter(Gt));
        const Oa = Ze.filter((pt) => !pt.some((Pt) => Di[Pt]));
        if (Oa.length) {
          ye = !0, Le(he ? 500 : -1), yt(Ye), globalThis.__trilhaLog?.push(`volta ${he} jogador ${pe}: ${Oa.map((pt) => pt.slice(0, 1).map((Pt) => `${Pt % i},${(Pt - Pt % i) / i}`).join("")).join(" | ")}`);
          for (const pt of Oa) {
            const Pt = zt(pt);
            Pt >= 0 && fm(Pt);
          }
        }
      }
      if (!ye) break;
    }
    return x0;
  }
}
function Be(e, t, a) {
  const o = Ss(t / e.hstep, 0, e.hn - 1.001), s = Ss(a / e.hstep, 0, e.hn - 1.001), i = Math.floor(o), r = Math.floor(s), n = o - i, c = s - r, d = e.hn, h = e.heights, u = h[r * d + i], f = h[r * d + i + 1], m = h[(r + 1) * d + i], g = h[(r + 1) * d + i + 1];
  return n + c <= 1 ? u + (f - u) * n + (m - u) * c : g + (m - g) * (1 - n) + (f - g) * (1 - c);
}
const ne = {
  tropas: 0,
  coletores: 1,
  // treinados (tropas: soldados, cães e máquinas)
  perdT: 2,
  perdC: 3,
  // tropas e coletores perdidos (mortos por outra tribo, por bárbaros ou por bichos)
  derrotou: 4,
  barbaros: 5,
  caca: 6,
  // unidades de outras tribos derrotadas, bárbaros derrotados, animais caçados
  constr: 7,
  muros: 8,
  estradas: 9,
  // construções feitas (sem muros nem estradas), blocos de muro, pedaços de estrada
  perdB: 10,
  perdM: 11,
  // construções e blocos de muro perdidos
  derrB: 12,
  derrM: 13,
  acamp: 14,
  // construções e blocos de muro de outras tribos derrubados; acampamentos bárbaros
  comida: 15,
  madeira: 16,
  pedra: 17,
  metal: 18,
  moedas: 19,
  // o que a tribo juntou (centésimos, como os recursos)
  maxPop: 20,
  maxTropa: 21,
  // a maior população e o maior exército (em vagas) ao mesmo tempo
  invernos: 22,
  fome: 23,
  // invernos passados sem fome; 1 = passou fome neste inverno (para a conta de cima)
  dispensadas: 24,
  // unidades dispensadas (D42)
  fim: 25,
  por: 26,
  // o tick em que a tribo perdeu e o dono de quem derrubou o Centro (-1: não perdeu / ninguém)
  maravilha: 27
  // M4: o Coliseu: 1 ficou pronto, 2 ficou 5 minutos de pé, 3 deu a vitória
}, Yh = 28, Rs = ["pop", "tropa", "res", "constr"], Jh = 120, Z0 = 6, pn = (e, t) => t >= 0 && t < e.players.length;
function Jc(e, t = 0) {
  const a = e.players.length, o = Array.from({ length: a }, () => {
    const i = new Array(Yh).fill(0);
    return i[ne.fim] = -1, i[ne.por] = -1, i;
  }), s = e.players.map((i) => {
    const r = new Array(Z0).fill(-1);
    return t === 0 && (r[i.era] = 0), r;
  });
  return { t0: t, dt: At, c: o, era: s, tipos: e.players.map(() => new Array(L.length).fill(0)), s: e.players.map(() => Rs.map(() => [])) };
}
function Zc(e, t) {
  let a = 0, o = 0, s = 0;
  for (let i = 0; i < e.top; i++)
    if (!(!e.alive[i] || e.owner[i] !== t)) {
      if (e.isUnit(i)) {
        const r = e.udef(i);
        a += r.pop, r.cls !== "villager" && (o += r.pop);
      } else if (e.isBuilding(i) && e.done[i]) {
        const r = e.bdef(i);
        !r.wall && !r.estrada && s++;
      }
    }
  return [a, o, Q0(e.est, t), s];
}
function Q0(e, t) {
  const a = e.c[t];
  return a ? Math.floor((a[ne.comida] + a[ne.madeira] + a[ne.pedra] + a[ne.metal] + a[ne.moedas]) / 100) : 0;
}
function d1(e, t) {
  const a = e.owner[t], o = e.est.c[a];
  if (!o) return;
  const s = L[e.kind[t]];
  o[s.cls === "villager" ? ne.coletores : ne.tropas]++;
  const i = e.est.tipos[a];
  i && e.kind[t] < i.length && i[e.kind[t]]++;
  const [r, n] = Zc(e, a);
  r > o[ne.maxPop] && (o[ne.maxPop] = r), n > o[ne.maxTropa] && (o[ne.maxTropa] = n);
}
function l1(e, t, a) {
  const o = e.est.c, s = e.owner[t], i = a >= 0 && a < e.alive.length ? e.owner[a] : -99, r = pn(e, i) ? o[i] : null;
  if (e.isUnit(t)) {
    const n = L[e.kind[t]];
    if (n.animal) {
      r && r[ne.caca]++;
      return;
    }
    if (!pn(e, s)) {
      r && r[ne.barbaros]++;
      return;
    }
    o[s][n.cls === "villager" ? ne.perdC : ne.perdT]++, r && i !== s && r[ne.derrotou]++;
  } else if (e.isBuilding(t) && e.done[t]) {
    const n = e.bdef(t);
    if (n.estrada) return;
    pn(e, s) && o[s][n.wall ? ne.perdM : ne.perdB]++, r && i !== s && (r[n.wall ? ne.derrM : ne.derrB]++, n.key === "camp" && r[ne.acamp]++);
  }
}
function h1(e, t) {
  const a = e.est.c[e.owner[t]];
  if (!a) return;
  const o = e.bdef(t);
  a[o.wall ? ne.muros : o.estrada ? ne.estradas : ne.constr]++;
}
function u1(e, t, a, o) {
  const s = e.est.c[t];
  s && a >= 0 && a <= 4 && (s[ne.comida + a] += o);
}
function f1(e, t, a) {
  const o = e.est.era[t];
  o && a >= 0 && a < o.length && (o[a] = e.tick);
}
function m1(e, t) {
  const a = e.est.c[t];
  a && (a[ne.fome] = 1);
}
function p1(e) {
  e.players.forEach((t, a) => {
    const o = e.est.c[a];
    !o || t.defeated || (o[ne.fome] || o[ne.invernos]++, o[ne.fome] = 0);
  });
}
function g1(e, t, a) {
  const o = e.est.c[t];
  !o || o[ne.fim] >= 0 || (o[ne.fim] = e.tick, o[ne.por] = pn(e, a) || a === ea ? a : -1);
}
function Qc(e, t, a) {
  const o = e.est.c[t];
  o && a > o[ne.maravilha] && (o[ne.maravilha] = a);
}
function v1(e, t, a) {
  const o = e.est.c[t];
  o && (o[ne.dispensadas] += a);
}
function b1(e) {
  const t = e.est, a = e.tick - t.t0;
  if (a < 0 || a % t.dt !== 0) return;
  let o = 0;
  if (e.players.forEach((s, i) => {
    if (s.defeated) return;
    const r = Zc(e, i), n = t.s[i];
    for (let c = 0; c < Rs.length; c++)
      n[c].push(r[c]), n[c].length > o && (o = n[c].length);
  }), o > Jh) {
    for (const s of t.s) for (let i = 0; i < s.length; i++) s[i] = s[i].filter((r, n) => n % 2 === 0);
    t.dt *= 2;
  }
}
function y1(e) {
  return JSON.parse(JSON.stringify(e));
}
const Br = (e, t) => Array.isArray(e) && (t === void 0 || e.length === t) && e.every((a) => Number.isInteger(a));
function x1(e, t) {
  if (!e || typeof e != "object") return null;
  const a = e, o = t.players.length;
  if (!Number.isInteger(a.t0) || !Number.isInteger(a.dt) || a.dt < 1 || a.t0 < 0 || !Array.isArray(a.c) || a.c.length !== o || !a.c.every((c) => Br(c) && c.length <= Yh) || !Array.isArray(a.era) || a.era.length !== o || !a.era.every((c) => Br(c) && c.length <= Z0) || !Array.isArray(a.tipos) || a.tipos.length !== o || !a.tipos.every((c) => Br(c) && c.length <= L.length) || !Array.isArray(a.s) || a.s.length !== o || !a.s.every((c) => Array.isArray(c) && c.length === Rs.length && c.every((d) => Br(d) && d.length <= Jh + 1))) return null;
  const s = Jc(t, a.t0), i = a.c.map((c) => {
    const d = s.c[0].slice();
    return c.forEach((h, u) => d[u] = h), d;
  }), r = a.era.map((c) => {
    const d = new Array(Z0).fill(-1);
    return c.forEach((h, u) => d[u] = h), d;
  }), n = a.tipos.map((c) => {
    const d = new Array(L.length).fill(0);
    return c.forEach((h, u) => d[u] = h), d;
  });
  return { t0: a.t0, dt: a.dt, c: i, era: r, tipos: n, s: a.s.map((c) => c.map((d) => d.slice())) };
}
const M1 = ["food", "wood", "stone", "metal", "coins"], Ci = (e) => e.season === 3, $t = (e, t, a, o, s) => {
  t >= 0 && t < e.players.length && e.events.push({ t: "msg", player: t, key: a, x: o, z: s });
};
function k1(e) {
  X1(e), Q1(e), ep(e);
  for (let t = 0; t < e.top; t++) {
    if (!e.alive[t]) continue;
    const a = e.kind[t];
    a >= Se ? W1(e, t) : a < Ne && (e.owner[t] === tt ? H1(e, t) : A1(e, t));
  }
  G1(e), Z1(e), J1(e), e.tick % 50 === 25 && (ap(e), ip(e)), b1(e);
}
const r0 = (e, t) => e.tick < e.firme[t], Zh = (e, t) => t === ea || !!e.players[t]?.ai;
function A1(e, t) {
  switch (e.cd[t] > 0 && e.cd[t]--, (e.tick + t) % 20 === 0 && e.festaDe(e.owner[t]) === "cura" && e.hp[t] < L[e.kind[t]].hp && e.hp[t]++, e.kind[t] === Ce.villager && (e.tick + t) % 5 === 0 && C1(e, t), e.foodMode[t] && B1(e, t), e.task[t]) {
    case St:
      I1(e, t);
      break;
    case It:
      F1(e, t);
      break;
    case nt:
      nu(e, t);
      break;
    case Oi:
      P1(e, t);
      break;
    case _s:
      break;
    // correndo (a vigia cuida)
    default:
      S1(e, t);
  }
}
const ec = 16, z1 = 4;
function T1(e, t) {
  const a = e.owner[t];
  let o = 0, s = 0, i = 0;
  return e.near(e.x[t], e.z[t], L[e.kind[t]].sight, (r) => {
    const n = e.owner[r];
    if (!e.isUnit(r) || n === tt || e.kind[r] === Ce.villager || L[e.kind[r]].siege || !e.hostile(a, n) || !L[e.kind[r]].proj && e.muroNaLinha(e.x[r], e.z[r], e.x[t], e.z[t], n)) return;
    const c = e.x[t] - e.x[r], d = e.z[t] - e.z[r], h = Io(c * c + d * d) || 1;
    o += Fa(c * ie, h), s += Fa(d * ie, h), i++;
  }), i ? [o, s] : null;
}
function C1(e, t) {
  const a = e.task[t] === _s;
  if (r0(e, t)) {
    a && Gd(e, t);
    return;
  }
  const o = T1(e, t);
  if (!o) {
    a && ++e.fails[t] >= z1 && Gd(e, t);
    return;
  }
  if (!a) {
    const s = e.task[t] === mt;
    if (e.fugaDe[t] = e.task[t] + 1 + (s ? ec : 0), s) {
      const r = e.state[t] === Mt;
      e.amx[t] = r ? e.slotX[t] : e.x[t], e.amz[t] = r ? e.slotZ[t] : e.z[t];
    }
    e.task[t] = _s, e.alvo2[t] = -1;
    const i = e.owner[t];
    e.players[i] && e.tick - (e.avisoFuga[i] ?? -1e9) > 300 && (e.avisoFuga[i] = e.tick, $t(e, i, "fuga", e.x[t], e.z[t]));
  }
  e.fails[t] = 0, (!a || e.state[t] === ft || (e.tick + t) % 20 === 0) && $1(e, t, o);
}
function $1(e, t, [a, o]) {
  const s = Io(a * a + o * o), i = n0(e, t);
  if (i >= 0 && e.reach(t, i, !1) > 2 * ie && (s === 0 || (e.x[i] - e.x[t]) * a + (e.z[i] - e.z[t]) * o > 0)) {
    e.goNear(t, i, !1);
    return;
  }
  if (s === 0) return;
  const r = e.size * ie - 1;
  e.goPoint(t, Math.min(r, Math.max(0, e.x[t] + Fa(a * 7 * ie, s))), Math.min(r, Math.max(0, e.z[t] + Fa(o * 7 * ie, s))));
}
function Gd(e, t) {
  const a = e.fugaDe[t], o = (a & ec - 1) - 1;
  if (e.fugaDe[t] = 0, e.fails[t] = 0, e.task[t] === _s && (e.task[t] = o >= 0 && o !== _s ? o : mt, e.state[t] = ft, e.path[t] = null, e.field[t] = null, e.task[t] === mt && a & ec)) {
    const s = e.amx[t] - e.x[t], i = e.amz[t] - e.z[t];
    s * s + i * i > ie * ie && e.goPoint(t, e.amx[t], e.amz[t]);
  }
}
const mi = 0, Qh = 1, eu = 2, tu = 3;
function au(e, t, a) {
  return L[e.kind[t]].animal?.mode === "predator" || e.aggro[t] > 0 && e.owner[e.aggro[t] - 1] === a;
}
function tc(e, t, a) {
  return e.isBuilding(a) ? L[e.kind[t]].siege ? mi : eu : e.owner[a] === tt ? au(e, a, e.owner[t]) ? mi : tu : e.kind[a] === Ce.villager ? Qh : mi;
}
function ed(e, t, a, o = !1, s = tu) {
  const i = e.owner[t], r = L[e.kind[t]].siege;
  let n = -1, c = 99, d = 1 / 0;
  const h = (f, m) => {
    if (m >= s || m > c) return;
    const g = e.x[f] - e.x[t], p = e.z[f] - e.z[t], v = g * g + p * p;
    (m < c || v < d) && (c = m, d = v, n = f);
  };
  r || e.near(e.x[t], e.z[t], a, (f) => {
    if (f === t || !e.isUnit(f) || e.ignoreT[t] === f && e.tick < e.ignoreUntil[t]) return;
    const m = e.owner[f];
    (m === tt ? !au(e, f, i) : !e.hostile(i, m)) || h(f, m !== tt && e.kind[f] === Ce.villager ? Qh : mi);
  });
  const u = r ? mi : eu;
  if ((o || r) && u < s && c > u) {
    const f = (a * ie) ** 2;
    for (let m = 0; m < e.top; m++) if (e.isBuilding(m) && e.hostile(i, e.owner[m]) && !e.bdef(m).wall && !e.bdef(m).estrada && !(e.ignoreT[t] === m && e.tick < e.ignoreUntil[t])) {
      const g = e.x[m] - e.x[t], p = e.z[m] - e.z[t];
      g * g + p * p < f && h(m, u);
    }
  }
  return n;
}
function ou(e, t, a) {
  const o = e.state[t] === Mt;
  o && (e.amx[t] = e.slotX[t], e.amz[t] = e.slotZ[t]), e.task[t] = nt, e.tgt[t] = a, e.fails[t] = 0, e.rallyX[t] = e.x[t], e.rallyZ[t] = e.z[t], e.phase[t] = o ? 10 : 8;
}
function S1(e, t) {
  if (e.kind[t] === Ce.villager || (e.tick + t) % 5 || r0(e, t)) return;
  const a = ed(e, t, L[e.kind[t]].sight, e.state[t] !== Mt);
  a >= 0 && ou(e, t, a);
}
function P1(e, t) {
  if ((e.tick + t) % 5 === 0) {
    const a = ed(e, t, L[e.kind[t]].sight, !0);
    if (a >= 0) {
      e.task[t] = nt, e.tgt[t] = a, e.phase[t] = 9, e.fails[t] = 0;
      return;
    }
  }
  if (e.state[t] === ft) {
    const a = e.amx[t] - e.x[t], o = e.amz[t] - e.z[t];
    if (a * a + o * o > (3 * ie) ** 2 && e.fails[t]++ < 6) {
      if (e.goPoint(t, e.amx[t], e.amz[t]), e.lastPartial && !e.overBudget && Zh(e, e.owner[t]) && !L[e.kind[t]].proj) {
        const s = e.amx[t] >> 8, i = e.amz[t] >> 8, r = e.muroNoCaminho(t, s, i, s, i);
        r >= 0 && (e.task[t] = nt, e.tgt[t] = r, e.phase[t] = 9, e.fails[t] = 0, e.goNear(t, r, !1));
      } else if (e.lastPartial && !e.overBudget) {
        const s = e.amx[t] >> 8, i = e.amz[t] >> 8;
        su(e, t, () => e.muroNoCaminho(t, s, i, s, i));
      }
    } else e.task[t] = mt;
  }
}
function su(e, t, a) {
  const o = e.owner[t];
  if (o < 0 || o >= e.players.length || e.players[o].ai || e.kind[t] === Ce.villager || L[e.kind[t]].proj || e.tick - (e.avisoMuroInimigo[o] ?? -1e9) < 600) return;
  const s = a();
  s < 0 || (e.avisoMuroInimigo[o] = e.tick, $t(e, o, "muroInimigo", e.x[s], e.z[s]));
}
function jd(e, t, a) {
  if (e.isBuilding(a)) {
    const [i, r, n] = e.footprint(a);
    return e.muroNoCaminho(t, i - 1, r - 1, i + n, r + n);
  }
  const o = e.x[a] >> 8, s = e.z[a] >> 8;
  return e.muroNoCaminho(t, o - 1, s - 1, o + 1, s + 1);
}
function E1(e, t) {
  return (e.map.tree[t] > 0 || e.resKind[t] !== 0) && e.resAmt[t] > 0;
}
function ac(e, t) {
  const a = e.tgt[t];
  return a < 0 ? !1 : e.tgtTile[t] ? E1(e, a) : e.alive[a] ? e.kind[a] === Ne ? e.work[a] > 0 : e.isBuilding(a) && e.done[a] === 1 && e.bdef(a).key === "farm" && e.owner[a] === e.owner[t] : !1;
}
function oc(e, t, a = -1) {
  let o = e.tgt[t];
  const s = e.size;
  if (o < -1 && (o = -1 - o), !e.tgtTile[t] && a < 0 && o >= 0 && (a = o), e.tgtTile[t] && o >= 0 && o < s * s) {
    const i = e.carryRes[t], r = e.map.tree[o] > 0 || i === dr, n = e.resKind[o] || (i === Ds ? na : i === wn ? so : i === In ? Sa : i === $i ? ta : 0), c = o % s, d = (o - c) / s;
    for (const [h, u] of Si) {
      if (h * h + u * u > 100) break;
      const f = c + h, m = d + u;
      if (f < 0 || m < 0 || f >= s || m >= s) continue;
      const g = m * s + f;
      if (!(g === a || !e.open(g)) && (r ? e.map.tree[g] && e.resAmt[g] > 0 : n && e.resKind[g] === n && e.resAmt[g] > 0))
        return e.tgt[t] = g, e.tgtTile[t] = 1, e.phase[t] = eo, e.fails[t] = 0, e.goNear(t, g, !0), !0;
    }
  } else if (o >= 0 && e.kind[o] === Ne || e.carryRes[t] === Ds) {
    let i = -1, r = (10 * ie) ** 2;
    for (let n = 0; n < e.top; n++) if (n !== a && e.alive[n] && e.kind[n] === Ne && e.work[n] > 0) {
      const c = e.x[n] - e.x[t], d = e.z[n] - e.z[t], h = c * c + d * d;
      h < r && (r = h, i = n);
    }
    if (i >= 0)
      return e.tgt[t] = i, e.tgtTile[t] = 0, e.phase[t] = eo, e.goNear(t, i, !1), !0;
  }
  return !1;
}
function n0(e, t) {
  const a = e.owner[t];
  let o = -1, s = 1 / 0;
  for (let i = 0; i < e.top; i++) if (e.isBuilding(i) && e.owner[i] === a && e.done[i] && e.bdef(i).drop) {
    const r = e.x[i] - e.x[t], n = e.z[i] - e.z[t], c = r * r + n * n;
    c < s && (s = c, o = i);
  }
  return o;
}
function gn(e, t) {
  const a = n0(e, t);
  if (e.dropB[t] = a, a < 0) {
    e.task[t] = mt;
    return;
  }
  e.phase[t] = $r, e.fails[t] = 0, e.goNear(t, a, !1);
}
function w1(e, t, a) {
  const o = e.tgt[t], s = e.players[e.owner[t]], i = !!s && s.civ === "grecia" && s.era >= rt;
  let r;
  a ? r = ps.farm : e.tgtTile[t] ? e.map.tree[o] ? r = ps.wood : r = e.resKind[o] === na ? ps.berry : e.resKind[o] === so ? ps.stone : e.resKind[o] === ta ? i ? Hm : ps.silver : ps.metal : r = ps.carcass;
  let n = Math.round(r * 1e3);
  return a && i && (n = Math.floor(n * Um / 100)), a && e.festaDe(e.owner[t]) === "campos" && (n = Math.floor(n * 5 / 4)), e.beta && (n = Math.floor(n * Fd[Math.min(e.players[e.owner[t]]?.era ?? 0, Fd.length - 1)] / 100)), e.players[e.owner[t]]?.hunger && (n = Math.floor(n * 7 / 10)), e.players[e.owner[t]]?.ai && (n = Math.floor(n * [80, 100, 115][e.difficulty] / 100)), n;
}
function I1(e, t) {
  if (e.phase[t] === $r) {
    R1(e, t);
    return;
  }
  if (!ac(e, t)) {
    e.carry[t] > 0 ? gn(e, t) : oc(e, t) || (e.task[t] = mt);
    return;
  }
  const a = e.tgt[t], o = e.tgtTile[t] === 1, s = !o && e.kind[a] >= Se, i = e.reach(t, a, o);
  if (e.phase[t] === eo) {
    if (i <= (s ? 60 : o ? 330 : 220))
      e.phase[t] = gu, e.state[t] = ft, e.path[t] = null, e.field[t] = null;
    else if (e.state[t] === ft && (e.tick + t) % 3 === 0) {
      if (e.overBudget) return;
      if (!e.goNear(t, a, o) || e.lastPartial || ++e.fails[t] > 4) {
        if (e.overBudget) return;
        e.fails[t] = 0, e.tgt[t] = -1 - a, oc(e, t, a) || (e.task[t] = mt);
      }
    }
    return;
  }
  if (i > (s ? 140 : o ? 420 : 300)) {
    e.phase[t] = eo, e.goNear(t, a, o);
    return;
  }
  if (s && Ci(e)) return;
  if (o && e.resKind[a] === na && Ci(e)) {
    e.carry[t] > 0 ? gn(e, t) : e.task[t] = mt;
    return;
  }
  const r = o ? e.map.tree[a] ? dr : e.resKind[a] === na ? Ds : e.resKind[a] === so ? wn : e.resKind[a] === ta ? $i : In : Ds;
  e.carry[t] > 0 && e.carryRes[t] !== r && (e.carry[t] = 0), e.carryRes[t] = r, e.frac[t] += w1(e, t, s);
  let n = Math.floor(e.frac[t] / 100);
  e.frac[t] %= 100;
  const c = s ? 1e9 : o ? e.resAmt[a] : e.work[a], d = e.carryCap(t);
  n = Math.min(n, c, d - e.carry[t]), n > 0 && (e.carry[t] += n, s || (o ? e.resAmt[a] -= n : e.work[a] -= n, (o ? e.resAmt[a] : e.work[a]) <= 0 && O1(e, a, o))), (e.carry[t] >= d || !ac(e, t) && e.carry[t] > 0) && gn(e, t);
}
function O1(e, t, a) {
  if (!a) {
    e.remove(t);
    return;
  }
  const o = Ti(e.map.terrain[t]) ? 1 : 0;
  if (e.map.tree[t]) {
    e.map.tree[t] = 0, e.map.wood[t] = 0, e.resAmt[t] = 0, e.setBlocked(t, o), e.events.push({ t: "tree", k: t });
    return;
  }
  e.resKind[t] = 0, e.resAmt[t] = 0, e.setBlocked(t, o), e.events.push({ t: "res", k: t });
}
function Pn(e, t, a, o) {
  var i;
  const s = (i = e.obtido)[t] ?? (i[t] = [0, 0, 0, 0, 0]);
  s[a] = (s[a] ?? 0) + o, u1(e, t, a, o);
}
function R1(e, t) {
  let a = e.dropB[t];
  if (a < 0 || !e.isBuilding(a) || !e.done[a] || e.owner[a] !== e.owner[t]) {
    if (a = n0(e, t), e.dropB[t] = a, a < 0) {
      e.task[t] = mt;
      return;
    }
    e.goNear(t, a, !1);
  }
  if (e.reach(t, a, !1) <= 200) {
    const o = e.players[e.owner[t]];
    if (o && (o.res[M1[e.carryRes[t]]] += e.carry[t], Pn(e, o.id, e.carryRes[t], e.carry[t])), e.carry[t] = 0, e.state[t] = ft, e.path[t] = null, e.foodMode[t] && !ru(e, t)) {
      const s = ic(e, t);
      if (s) {
        rc(e, t, s);
        return;
      }
    }
    ac(e, t) ? (e.phase[t] = eo, e.fails[t] = 0, e.goNear(t, e.tgt[t], e.tgtTile[t] === 1)) : oc(e, t) || (e.task[t] = mt);
    return;
  }
  e.state[t] === ft && (++e.fails[t] > 5 ? e.task[t] = mt : e.goNear(t, a, !1));
}
const q1 = 30, Hd = 0, N1 = 1, sc = 2, iu = 3;
function ru(e, t) {
  const a = e.tgt[t];
  return a < 0 ? !1 : e.task[t] === nt ? e.isAnimal(a) && (L[e.kind[a]].animal?.food ?? 0) > 0 : e.tgtTile[t] ? e.resKind[a] === na && e.resAmt[a] > 0 && !Ci(e) : e.alive[a] ? e.kind[a] === Ne ? e.work[a] > 0 : e.isBuilding(a) && e.bdef(a).key === "farm" && !Ci(e) : !1;
}
function ic(e, t) {
  const a = e.owner[t], o = Ci(e), s = e.size, i = n0(e, t), r = i >= 0 ? e.x[i] : e.x[t], n = i >= 0 ? e.z[i] : e.z[t], c = (q1 * ie) ** 2, d = (v, k) => {
    const M = v - r, y = k - n;
    return M * M + y * y <= c;
  }, h = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
  for (let v = 0; v < e.top; v++) if (v !== t && e.isUnit(v) && e.owner[v] === a && e.kind[v] === Ce.villager && e.tgt[v] >= 0 && (e.task[v] === St || e.task[v] === nt)) {
    const k = e.task[v] === St && e.tgtTile[v] ? u : h;
    k.set(e.tgt[v], (k.get(e.tgt[v]) ?? 0) + 1);
  }
  let f = -1, m = 1 / 0, g = Hd;
  const p = (v, k, M, y) => {
    const T = k - e.x[t], z = M - e.z[t], C = T * T + z * z;
    C < m && (m = C, f = v, g = y);
  };
  for (let v = 0; v < e.top; v++) e.alive[v] && e.kind[v] === Ne && e.work[v] > 0 && (h.get(v) ?? 0) < 4 && d(e.x[v], e.z[v]) && p(v, e.x[v], e.z[v], Hd);
  if (f >= 0) return { t: f, how: g };
  if (!o) {
    for (let v = 0; v < e.top; v++) e.isBuilding(v) && e.owner[v] === a && e.done[v] && e.bdef(v).key === "farm" && !h.has(v) && p(v, e.x[v], e.z[v], N1);
    if (f >= 0) return { t: f, how: g };
    for (const v of e.map.res) {
      const k = v.z * s + v.x;
      if (e.resKind[k] !== na || e.resAmt[k] <= 0 || (u.get(k) ?? 0) >= 2 || !e.open(k)) continue;
      const M = v.x * ie + 128, y = v.z * ie + 128;
      d(M, y) && p(k, M, y, sc);
    }
    if (f >= 0) return { t: f, how: g };
  }
  for (let v = 0; v < e.top; v++) e.isAnimal(v) && L[e.kind[v]].animal.mode === "flee" && (h.get(v) ?? 0) < 2 && d(e.x[v], e.z[v]) && p(v, e.x[v], e.z[v], iu);
  return f >= 0 ? { t: f, how: g } : null;
}
function rc(e, t, a) {
  if (e.fails[t] = 0, e.phase[t] = eo, e.tgt[t] = a.t, a.how === iu) {
    e.task[t] = nt, e.tgtTile[t] = 0, e.phase[t] = 0, e.goNear(t, a.t, !1);
    return;
  }
  e.task[t] = St, e.tgtTile[t] = a.how === sc ? 1 : 0, e.goNear(t, a.t, a.how === sc);
}
function B1(e, t) {
  if (e.foodMode[t] === 1 && (e.tick + t) % 30) return;
  e.foodMode[t] = 1;
  const a = e.task[t];
  if (a === mt) {
    if (e.state[t] === ft) {
      const s = ic(e, t);
      s && rc(e, t, s);
    }
    return;
  }
  if (a !== St || e.phase[t] === $r || ru(e, t)) return;
  const o = ic(e, t);
  o && (e.carry[t] > 0 && e.carryRes[t] !== Ds ? gn(e, t) : rc(e, t, o));
}
function F1(e, t) {
  const a = e.tgt[t];
  if (!e.isBuilding(a) || e.owner[a] !== e.owner[t]) {
    e.task[t] = mt;
    return;
  }
  if (e.done[a]) {
    if (e.bdef(a).key === "farm" && !D1(e, a, t))
      e.task[t] = St, e.phase[t] = eo, e.goNear(t, a, !1);
    else if (e.bdef(a).wall || e.bdef(a).estrada) {
      const n = _1(e, t, a);
      n >= 0 ? (e.tgt[t] = n, e.fails[t] = 0, e.goNear(t, n, !1)) : e.task[t] = mt;
    } else e.task[t] = mt;
    return;
  }
  if (e.reach(t, a, !1) > 230) {
    e.state[t] === ft && (++e.fails[t] > 5 ? e.task[t] = mt : e.goNear(t, a, !1));
    return;
  }
  if (e.state[t] = ft, e.path[t] = null, e.fails[t] = 0, e.aPagar[a]) {
    const n = e.owner[a], c = e.players[n], d = c ? Ji(e.bdef(a), c.civ, c.era) : e.bdef(a).cost;
    if (!c || !e.canAfford(n, d)) {
      const h = Object.keys(d).find((u) => (c?.res[u] ?? 0) < (d[u] ?? 0) * 100) ?? "wood";
      c && e.tick - (e.avisoMuro[n] ?? -1e9) > 300 && (e.avisoMuro[n] = e.tick, $t(e, n, (e.bdef(a).estrada ? "estradaFalta." : "muroFalta.") + h, e.x[a], e.z[a]));
      return;
    }
    e.pay(n, d), e.aPagar[a] = 0;
  }
  const o = (e.tick & 16383) + 1, s = e.tmr[a] !== o;
  e.tmr[a] = o, e.work[a] += e.festaDe(e.owner[a]) === "obra" ? s ? 15 : 9 : s ? 10 : 6;
  const i = e.bdef(a), r = i.time * 100;
  e.hp[a] = Math.max(e.hp[a], Math.floor(i.hp * Math.min(1, e.work[a] / r))), e.work[a] >= r && (e.done[a] = 1, e.hp[a] = i.hp, e.work[a] = 0, e.events.push({ t: "built", e: a }), h1(e, a), i.wall ? e.muroPronto(a) : i.estrada ? e.estrada[(e.z[a] >> 8) * e.size + (e.x[a] >> 8)] = 1 : i.maravilha ? tp(e, a) : $t(e, e.owner[a], "built." + i.key, e.x[a], e.z[a]));
}
function _1(e, t, a) {
  let o = -1, s = (30 * ie) ** 2;
  const i = !!e.bdef(a).estrada;
  for (let r = 0; r < e.top; r++) if (e.isBuilding(r) && !e.done[r] && e.owner[r] === e.owner[t] && (i ? e.bdef(r).estrada : e.bdef(r).wall)) {
    const n = e.x[r] - e.x[a], c = e.z[r] - e.z[a], d = n * n + c * c;
    d < s && (s = d, o = r);
  }
  return o;
}
function D1(e, t, a) {
  for (let o = 0; o < e.top; o++) if (o !== a && e.isUnit(o) && e.task[o] === St && e.tgt[o] === t && !e.tgtTile[o]) return !0;
  return !1;
}
function nu(e, t) {
  let a = e.tgt[t];
  if (a < 0 || !e.alive[a] || a === t || e.kind[a] === Ne || e.isUnit(a) && e.owner[a] === e.owner[t]) {
    Ud(e, t);
    return;
  }
  const o = L[e.kind[t]], s = e.kind[t] === Ce.villager;
  if (!s && e.owner[t] !== tt && (e.tick + t) % 5 === 0 && !r0(e, t) && !(e.isBuilding(a) && e.bdef(a).wall)) {
    const d = tc(e, t, a);
    if (d > mi) {
      const h = ed(e, t, o.sight, !1, d);
      h >= 0 && (e.tgt[t] = a = h, e.fails[t] = 0);
    }
  }
  s && (e.amx[t] = e.x[a], e.amz[t] = e.z[a]);
  const i = o.hunt && e.owner[a] === tt, r = Math.round((i ? o.hunt : o.range) * ie), n = e.reach(t, a, !1), c = !o.proj && !i && e.isUnit(a) && e.muroNoMeio(e.x[t], e.z[t], e.x[a], e.z[a]);
  if (n <= r + 40 && !c) {
    e.fails[t] = 0, e.state[t] === Mt && (e.state[t] = ft, e.path[t] = null, e.field[t] = null), e.cd[t] === 0 && (L1(e, t, a), e.cd[t] = o.cd);
    return;
  }
  if ((e.phase[t] === 8 || e.phase[t] === 10) && e.owner[t] !== tt) {
    const d = e.x[t] - e.rallyX[t], h = e.z[t] - e.rallyZ[t];
    if (d * d + h * h > (12 * ie) ** 2) {
      e.ignoreT[t] = a, e.ignoreUntil[t] = e.tick + 100, e.task[t] = mt, e.tgt[t] = -1, e.phase[t] === 8 && (e.amx[t] = e.rallyX[t], e.amz[t] = e.rallyZ[t]), e.phase[t] = 0, e.goPoint(t, e.amx[t], e.amz[t]);
      return;
    }
  }
  if (e.state[t] === ft && (e.tick + t) % 4 === 0 || (e.tick + t) % 15 === 0) {
    if (e.overBudget) return;
    if (e.fails[t] > 8) {
      e.fails[t] = 0, e.ignoreT[t] = a, e.ignoreUntil[t] = e.tick + 300, Ud(e, t);
      return;
    }
    if (e.owner[t] === tt) {
      const d = e.map.herds[e.herd[t]];
      if (d) {
        const h = d.x * ie - e.x[t], u = d.z * ie - e.z[t];
        if (h * h + u * u > (16 * ie) ** 2) {
          e.task[t] = mt, e.aggro[t] = 0, e.fast[t] = 0, e.goPoint(t, d.x * ie, d.z * ie);
          return;
        }
      }
    }
    if ((o.proj || i) && n <= r + ie * 2 && e.state[t] === ft) {
      e.goPoint(t, e.x[a], e.z[a]), e.fails[t]++;
      return;
    }
    if (!e.goNear(t, a, !1) || e.lastPartial) {
      if (!s && e.owner[t] !== tt && !e.overBudget) {
        if (o.proj) {
          !e.path[t] && !e.field[t] && e.goPoint(t, e.x[a], e.z[a]), e.fails[t]++;
          return;
        }
        if (Zh(e, e.owner[t])) {
          const d = jd(e, t, a);
          if (d >= 0 && d !== a) {
            e.alvo2[t] = a, e.tgt[t] = d, e.fails[t] = 0, e.goNear(t, d, !1);
            return;
          }
        } else su(e, t, () => jd(e, t, a));
      }
      e.fails[t] += 3;
    } else e.fails[t]++;
  }
}
function Ud(e, t) {
  const a = e.alvo2[t];
  if (a >= 0 && (e.alvo2[t] = -1, e.alive[a] && e.kind[a] !== Ne && a !== t && (e.owner[a] === tt || e.hostile(e.owner[t], e.owner[a])))) {
    e.tgt[t] = a, e.fails[t] = 0;
    return;
  }
  if (e.kind[t] === Ce.villager) {
    let s = -1, i = (3 * ie) ** 2;
    for (let r = 0; r < e.top; r++) if (e.alive[r] && e.kind[r] === Ne) {
      const n = e.x[r] - e.amx[t], c = e.z[r] - e.amz[t], d = n * n + c * c;
      d < i && (i = d, s = r);
    }
    if (s >= 0) {
      e.task[t] = St, e.tgt[t] = s, e.tgtTile[t] = 0, e.phase[t] = eo, e.goNear(t, s, !1);
      return;
    }
  }
  const o = e.phase[t];
  if (o === 9 && e.owner[t] !== tt) {
    e.rallyX[t] >= 0 && (e.amx[t] = e.rallyX[t], e.amz[t] = e.rallyZ[t]), e.task[t] = Oi, e.phase[t] = 0, e.fails[t] = 0, e.tgt[t] = -1, e.goPoint(t, e.amx[t], e.amz[t]);
    return;
  }
  e.task[t] = mt, e.tgt[t] = -1, e.phase[t] = 0, o === 10 && e.owner[t] !== tt ? e.goPoint(t, e.amx[t], e.amz[t]) : (e.state[t] = ft, e.path[t] = null, e.field[t] = null);
}
function L1(e, t, a) {
  const o = L[e.kind[t]];
  if (o.siege && !e.isBuilding(a)) return;
  let s = e.atkOf(t);
  if (e.isUnit(a)) {
    const r = L[e.kind[a]];
    s -= e.armorOf(a);
    for (const n of o.bonus ?? []) r.cls === n.vs && (s += n.dmg);
  }
  e.beta && e.soldier(t) && (s = Math.floor((s * i1 + 50) / 100)), e.isBuilding(a) && e.bdef(a).wall && (s = Math.floor((s * (o.muro ?? 100) + 50) / 100)), s = Math.max(1, s);
  const i = o.proj ?? (o.hunt && e.owner[a] === tt ? "spear" : void 0);
  if (!i && e.isUnit(a) && e.emFalange(a) && (s = Math.max(1, s + 1 >> 1)), i) {
    const r = e.x[a] - e.x[t], n = e.z[a] - e.z[t], c = Io(r * r + n * n), d = Math.max(3, Math.round(c / ie));
    e.projectiles.push({ target: a, dmg: s, at: e.tick + d, by: t, k: e.kind[a], o: e.owner[a] }), e.events.push({ t: "proj", x0: e.x[t], z0: e.z[t], x1: e.x[a], z1: e.z[a], ticks: d, kind: i, tk: e.kind[a], gap: e.reach(t, a, !1), te: a, de: e.kind[t] });
  } else cu(e, a, s, t);
}
function G1(e) {
  if (!e.projectiles.length) return;
  const t = [];
  for (const a of e.projectiles) {
    if (a.at > e.tick) {
      t.push(a);
      continue;
    }
    e.alive[a.target] && e.kind[a.target] === a.k && e.owner[a.target] === a.o && cu(e, a.target, e.testudo[a.target] ? Math.max(1, Math.ceil(a.dmg / 4)) : a.dmg, a.by);
  }
  e.projectiles = t;
}
function cu(e, t, a, o) {
  e.hp[t] -= a;
  const s = e.owner[t];
  if (s === tt)
    e.alive[o] && (e.aggro[t] = o + 1);
  else if (e.isUnit(t) && e.alive[o] && !r0(e, t)) {
    const r = e.task[t];
    e.kind[t] === Ce.villager ? e.owner[o] === tt && r !== nt && (e.task[t] = nt, e.tgt[t] = o, e.phase[t] = 0) : L[e.kind[t]].siege || (r === mt ? ou(e, t, o) : r === Oi ? (e.task[t] = nt, e.tgt[t] = o, e.phase[t] = 9, e.fails[t] = 0) : r === nt && e.isUnit(o) && e.tgt[t] !== o && tc(e, t, e.tgt[t]) > tc(e, t, o) && (e.isBuilding(e.tgt[t]) && e.bdef(e.tgt[t]).wall && e.alvo2[t] < 0 && (e.alvo2[t] = e.tgt[t]), e.tgt[t] = o, e.fails[t] = 0));
  }
  const i = e.players[s];
  if (i && e.tick - i.lastAlert > 300 && e.owner[o] !== s && (i.lastAlert = e.tick, $t(e, s, "underAttack", e.x[t], e.z[t])), i && e.isBuilding(t) && e.bdef(t).key === "center") {
    const r = e.bdef(t).hp, n = e.hp[t] + a;
    (n > r / 2 && e.hp[t] <= r / 2 || n > r / 5 && e.hp[t] <= r / 5) && $t(e, s, "centerDanger." + e.owner[o], e.x[t], e.z[t]);
  }
  e.hp[t] <= 0 && j1(e, t, o);
}
function j1(e, t, a) {
  if (l1(e, t, a), e.events.push({ t: "death", x: e.x[t], z: e.z[t], kind: e.kind[t], owner: e.owner[t] }), e.isUnit(t)) {
    const o = L[e.kind[t]].animal;
    o && o.food > 0 && e.spawnCarcass(e.kind[t], e.x[t], e.z[t], o.food);
  } else if (e.isBuilding(t)) {
    const o = e.bdef(t).key, s = e.owner[a];
    if (o === "camp" && s >= 0 && s < e.players.length && (e.players[s].res.food += 2e4, e.players[s].res.wood += 15e3, $t(e, s, "campLoot", e.x[t], e.z[t])), o === "center") {
      const i = e.players[e.owner[t]];
      $t(e, e.owner[t], "centerLost." + e.owner[a]), e.remove(t), i && du(e, i, e.owner[a]);
      return;
    }
  }
  e.remove(t);
}
function H1(e, t) {
  e.cd[t] > 0 && e.cd[t]--;
  const a = L[e.kind[t]], o = a.animal, s = e.map.herds[e.herd[t]];
  if (e.task[t] === nt) {
    nu(e, t);
    return;
  }
  if (o.mode === "flee") {
    if (e.fast[t]) {
      (--e.tmr[t] <= 0 || e.state[t] === ft) && (e.fast[t] = 0, e.tmr[t] = 20);
      return;
    }
    if ((e.tick + t) % 3 === 0) {
      let i = -1;
      if (e.aggro[t] > 0 && e.alive[e.aggro[t] - 1] && (i = e.aggro[t] - 1), i >= 0) {
        let r = e.x[t] - e.x[i], n = e.z[t] - e.z[i];
        const c = Io(r * r + n * n) || 1;
        r = Math.trunc(r * 4 * ie / c), n = Math.trunc(n * 4 * ie / c), e.fast[t] = 1, e.tmr[t] = 18, e.aggro[t] = 0, e.goPoint(t, e.x[t] + r, e.z[t] + n);
        return;
      }
    }
  } else if (o.mode === "fight") {
    if (e.aggro[t] > 0) {
      const i = e.aggro[t] - 1;
      if (e.aggro[t] = 0, e.alive[i] && e.isUnit(i)) {
        e.task[t] = nt, e.tgt[t] = i, e.fast[t] = 1;
        return;
      }
    }
  } else if ((e.tick + t) % 10 === 0) {
    const i = U1(e, t, a.sight + (e.season === 3 ? 3 : 0));
    if (i >= 0) {
      e.task[t] = nt, e.tgt[t] = i, e.fast[t] = 1;
      return;
    }
  }
  if (e.fast[t] = 0, e.state[t] === ft && s) {
    if (e.tmr[t] > 0) {
      e.tmr[t]--;
      return;
    }
    const i = Math.max(1, s.r) * ie, r = e.rng.int(2 * i + 1) - i, n = e.rng.int(2 * i + 1) - i;
    e.goPoint(t, Math.round(s.x * ie) + r, Math.round(s.z * ie) + n), e.tmr[t] = 50 + e.rng.int(90);
  }
}
function U1(e, t, a) {
  let o = -1, s = 1 / 0;
  return e.near(e.x[t], e.z[t], a, (i) => {
    if (!e.isUnit(i) || e.owner[i] === tt) return;
    const r = e.x[i] - e.x[t], n = e.z[i] - e.z[t], c = r * r + n * n;
    c < s && (s = c, o = i);
  }), o;
}
function W1(e, t) {
  if (!e.done[t]) return;
  const a = e.owner[t], o = e.players[a];
  if (!o) return;
  const s = e.bdef(t), i = s.key;
  if (e.queue[t].length && K1(e, t, o), s.tower && V1(e, t, s.tower), i === "pen" && !Ci(e) && e.tick % 10 === 0) {
    const n = e.festaDe(a) === "curral" ? 40 : 20;
    o.res.food += n, Pn(e, o.id, 0, n);
  }
  const r = s.cura;
  r && e.tick % r.cd === 0 && e.near(e.x[t], e.z[t], r.r, (n) => {
    e.isUnit(n) && e.owner[n] === a && e.hp[n] < L[e.kind[n]].hp && e.hp[n]++;
  }), s.moedas && e.tick % s.moedas === 0 && (o.res.coins += 100, Pn(e, o.id, $i, 100));
}
function V1(e, t, a) {
  if (e.cd[t] > 0) {
    e.cd[t]--;
    return;
  }
  if ((e.tick + t) % 3) return;
  const o = e.owner[t];
  let s = -1, i = 1 / 0;
  if (e.near(e.x[t], e.z[t], a.range + 1, (h) => {
    if (!e.isUnit(h) || !e.hostile(o, e.owner[h])) return;
    const u = e.reach(t, h, !1);
    u <= a.range * ie && u < i && (i = u, s = h);
  }), s < 0) return;
  const r = Math.max(1, a.atk - e.armorOf(s)), n = e.x[s] - e.x[t], c = e.z[s] - e.z[t], d = Math.max(3, Math.round(Io(n * n + c * c) / ie));
  e.projectiles.push({ target: s, dmg: r, at: e.tick + d, by: t, k: e.kind[s], o: e.owner[s] }), e.events.push({ t: "proj", x0: e.x[t], z0: e.z[t], x1: e.x[s], z1: e.z[s], ticks: d, kind: "arrow", tk: e.kind[s], gap: e.reach(t, s, !1), te: s, h: 3.2 }), e.cd[t] = a.cd;
}
function K1(e, t, a) {
  if (a.hunger) return;
  const o = e.queue[t][0];
  if (o >= ba) {
    const y = No[o - ba];
    if (++e.work[t] < y.time * 10) return;
    e.work[t] = 0, e.queue[t].shift(), a.tech |= 1 << o - ba, $t(e, a.id, "tech." + y.key, e.x[t], e.z[t]);
    return;
  }
  const s = L[o];
  if (e.work[t] === 0 && e.pop(a.id) + s.pop > e.popCap(a.id)) {
    e.tick % 300 === 0 && $t(e, a.id, e.popCap(a.id) >= e.limiteEra(a.era) ? "popEra" : "popHouses");
    return;
  }
  if (e.work[t]++, e.festaDe(a.id) === "treino" && e.bdef(t).key !== "center" && e.tick % 2 === 0 && e.work[t]++, e.work[t] < s.time * 10) return;
  e.work[t] = 0;
  const i = e.queue[t].shift(), [r, n, c] = e.footprint(t), d = e.size / 2, h = e.rallyX[t] >= 0 ? e.rallyX[t] >> 8 : d, u = e.rallyZ[t] >= 0 ? e.rallyZ[t] >> 8 : d, f = r + c / 2, m = n + c / 2, g = h - f, p = u - m, v = Math.sqrt(g * g + p * p) || 1, k = e.nearestFree(Math.round(f + g / v * (c / 2 + 1)), Math.round(m + p / v * (c / 2 + 1)), a.id);
  if (k < 0) return;
  const M = e.spawnUnit(a.id, L[i].key, k % e.size + 0.5, Math.floor(k / e.size) + 0.5);
  e.events.push({ t: "trained", e: M }), d1(e, M), e.rallyX[t] >= 0 && e.goPoint(M, e.rallyX[t], e.rallyZ[t]);
}
function X1(e) {
  if (e.tick === 0 || e.tick % At !== 0) return;
  const t = e.month;
  if (t % 3 === 0)
    for (const a of e.players) !a.defeated && a.era >= 2 && Y1(e, a.id) && $t(e, a.id, "fair");
  for (const a of e.players) e.festaDe(a.id) && $t(e, a.id, "festa." + t);
  if (t === 8) for (const a of e.players) $t(e, a.id, "winterSoon");
  if (t >= 9) {
    for (const a of e.players) {
      if (a.defeated) continue;
      let o = e.pop(a.id) * (a.era <= 1 ? 1 : a.era <= 3 ? 2 : 3) * 100;
      a.civ === "egito" && a.era >= rt && (o = Math.floor(o * Lm / 100)), e.festaDe(a.id) === "inverno" && (o = Math.floor(o / 2)), e.comido[a.id] = (e.comido[a.id] ?? 0) + Math.min(o, a.res.food), a.res.food >= o ? (a.res.food -= o, a.hunger && (a.hunger = !1)) : (a.res.food = 0, a.hunger || $t(e, a.id, "hunger"), a.hunger = !0, m1(e, a.id));
    }
    if (t === 9) for (const a of e.players) $t(e, a.id, "winter");
  }
  if (t === 0) {
    p1(e);
    for (const a of e.players)
      a.hunger = !1, $t(e, a.id, "spring");
  }
}
function Y1(e, t) {
  for (let a = 0; a < e.top; a++) if (e.isBuilding(a) && e.owner[a] === t && e.done[a] && e.bdef(a).market) return !0;
  return !1;
}
function J1(e) {
  for (const t of e.players) {
    if (t.defeated || t.era < rt || t.fundada < 0 || (e.tick - t.fundada) % (Jm * Ym) !== 0) continue;
    const o = e.pop(t.id), s = o * (e.beta ? a1 : Zm);
    t.res.coins += s * 100, Pn(e, t.id, $i, s * 100), $t(e, t.id, `censo.${o}.${s}`);
  }
}
function Z1(e) {
  for (const t of e.players) {
    if (!t.aging) continue;
    if (!e.isBuilding(t.agingB) || e.owner[t.agingB] !== t.id) {
      t.aging = 0;
      continue;
    }
    if (--t.aging > 0) continue;
    t.era++, f1(e, t.id, t.era);
    const a = (o) => {
      const s = _m(L[o], t.civ);
      return s && L[Ce[s]].era <= t.era ? Ce[s] : o;
    };
    for (let o = 0; o < e.top; o++) if (e.isUnit(o) && e.owner[o] === t.id) {
      const s = a(e.kind[o]);
      if (s === e.kind[o]) continue;
      e.hp[o] = Math.round(e.hp[o] * L[s].hp / L[e.kind[o]].hp), e.kind[o] = s;
    }
    for (let o = 0; o < e.top; o++) e.isBuilding(o) && e.owner[o] === t.id && (e.queue[o] = e.queue[o].map((s) => s < ba ? a(s) : s));
    e.events.push({ t: "age", player: t.id, era: t.era }), t.era === 2 && $t(e, t.id, "metalSeen"), t.era === rt && (t.fundada = e.tick, $t(e, t.id, "fundacao"), $t(e, t.id, "prataSeen"));
  }
}
function du(e, t, a = -1) {
  if (!t.defeated) {
    t.defeated = !0, t.aging = 0, g1(e, t.id, a), e.marAte[t.id] = 0;
    for (const o of e.players) $t(e, o.id, "defeated." + t.id);
    for (let o = 0; o < e.top; o++) e.alive[o] && e.owner[o] === t.id && e.remove(o);
    lu(e);
  }
}
function Q1(e) {
  var t;
  for (let a = 0; a < e.players.length; a++) ((t = e.auras)[a] ?? (t[a] = [])).length = 0;
  for (let a = 0; a < e.top; a++) if (e.alive[a] && e.kind[a] < Ne && L[e.kind[a]].aura) {
    const o = e.auras[e.owner[a]];
    o && o.push(e.x[a], e.z[a]);
  }
}
function ep(e) {
  var t;
  for (let a = 0; a < e.players.length; a++) ((t = e.falanges)[a] ?? (t[a] = [])).length = 0;
  for (let a = 0; a < e.top; a++) if (e.alive[a] && e.kind[a] < Ne && L[e.kind[a]].falange && e.state[a] !== Mt) {
    const o = e.falanges[e.owner[a]];
    o && o.push(e.x[a], e.z[a], a);
  }
}
function tp(e, t) {
  const a = e.owner[t];
  if (!(a < 0 || a >= e.players.length)) {
    e.marAte[a] = e.tick + Uh, Qc(e, a, 1);
    for (const o of e.players) $t(e, o.id, "maravilha." + a, e.x[t], e.z[t]);
  }
}
function ap(e) {
  if (e.outcome !== "playing") return;
  let t = -1;
  for (let a = 0; a < e.players.length; a++) {
    const o = e.marAte[a];
    if (!o) continue;
    let s = -1;
    for (let n = 0; n < e.top; n++) if (e.isBuilding(n) && e.owner[n] === a && e.done[n] && e.bdef(n).maravilha) {
      s = n;
      break;
    }
    if (s < 0 || e.players[a].defeated) {
      e.marAte[a] = 0;
      for (const n of e.players) $t(e, n.id, "maravilhaCaiu." + a);
      continue;
    }
    const i = o - e.tick;
    if (i <= 0) {
      (t < 0 || o < e.marAte[t]) && (t = a);
      continue;
    }
    i <= Uh / 2 && Qc(e, a, 2);
    const r = Math.round(i / At);
    if (i % At < 50 && [8, 6, 4, 2, 1].includes(r)) for (const n of e.players) $t(e, n.id, `maravilhaFalta.${a}.${r}`, e.x[s], e.z[s]);
  }
  t >= 0 && op(e, t);
}
function op(e, t) {
  if (Qc(e, t, 3), e.times) {
    e.vencedor = e.times[t];
    const a = e.players.findIndex((o) => !o.ai);
    e.outcome = a >= 0 && e.vencedor === e.times[a] ? "victory" : "defeat", e.events.push({ t: "end", result: e.outcome, vencedor: e.vencedor, maravilha: t });
    return;
  }
  e.outcome = e.players[t].ai ? "defeat" : "victory", e.events.push({ t: "end", result: e.outcome, maravilha: t });
}
function sp(e, t) {
  for (let a = 0; a < e.top; a++) if (e.isBuilding(a) && e.owner[a] === t && e.bdef(a).key === "center") return !0;
  return !1;
}
function ip(e) {
  if (e.outcome === "playing") {
    for (const t of e.players) !t.defeated && !sp(e, t.id) && du(e, t);
    lu(e);
  }
}
function lu(e) {
  if (e.outcome !== "playing") return;
  if (e.times) {
    rp(e, e.times);
    return;
  }
  const t = e.players.filter((a) => !a.ai);
  t.length && t.every((a) => a.defeated) ? (e.outcome = "defeat", e.events.push({ t: "end", result: "defeat" })) : e.players.filter((a) => a.ai).every((a) => a.defeated) && e.players.some((a) => a.ai) && (e.outcome = "victory", e.events.push({ t: "end", result: "victory" }));
}
function rp(e, t) {
  const a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  if (e.players.forEach((r, n) => {
    r.defeated || a.add(t[n]), r.ai || o.add(t[n]);
  }), !(a.size <= 1 || ![...a].some((r) => o.has(r)))) return;
  e.vencedor = a.size === 1 ? [...a][0] : -1;
  const i = e.players.findIndex((r) => !r.ai);
  e.outcome = i >= 0 && e.vencedor === t[i] ? "victory" : "defeat", e.events.push({ t: "end", result: e.outcome, vencedor: e.vencedor });
}
const np = [9, 12, 14, 17, 19, 21], Wd = [2, 3, 4, 5, 6, 8], cp = [42, 36, 30], dp = [84, 74, 64], lp = [124, 110, 96], hp = [170, 150, 132], up = [35, 15, 8], Vd = [
  // Fácil: poucas tropas, ataques pequenos e espaçados, muro só a partir dos Metais
  {
    vill: [12, 22, 28, 32, 36, 38],
    tropa: [3, 8, 12, 16, 20, 22],
    cresce: 10,
    quarteis: [1, 1, 1, 1, 1, 1],
    muroEra: 2,
    construtores: 1,
    muroCada: 900,
    torres: [0, 0, 1, 1, 2, 2],
    maquinas: [0, 0, 1, 1, 1, 1],
    ataque1: 24,
    entre: 10,
    grupoMin: 6,
    grupoMax: 8,
    fica: 0,
    casa: 3,
    recua: 50,
    contra: 30,
    humano: 100
  },
  // Normal
  {
    vill: [15, 26, 32, 36, 40, 42],
    tropa: [5, 14, 22, 28, 34, 38],
    cresce: 6,
    quarteis: [1, 2, 2, 2, 2, 2],
    muroEra: 1,
    construtores: 2,
    muroCada: 400,
    torres: [0, 0, 2, 3, 3, 3],
    maquinas: [0, 0, 2, 2, 3, 3],
    ataque1: 15,
    entre: 6,
    grupoMin: 8,
    grupoMax: 40,
    fica: 20,
    casa: 5,
    recua: 40,
    contra: 85,
    humano: 100
  },
  // Difícil
  {
    vill: [16, 28, 34, 38, 42, 44],
    tropa: [7, 20, 30, 38, 46, 52],
    cresce: 5,
    quarteis: [1, 2, 3, 3, 3, 3],
    muroEra: 1,
    construtores: 3,
    muroCada: 300,
    torres: [0, 0, 3, 4, 4, 4],
    maquinas: [0, 0, 3, 3, 4, 4],
    ataque1: 11,
    entre: 4,
    grupoMin: 10,
    grupoMax: 99,
    fica: 15,
    casa: 6,
    recua: 33,
    contra: 100,
    humano: 60
  }
], Kd = [
  { warrior: 60, hunter: 40 },
  { axeman: 35, spearman: 30, archer: 35 },
  { swordsman: 30, spearman: 20, slinger: 28, horseman: 22 },
  { hoplite: 45, slinger: 25, eques: 30 },
  { hastatus: 30, triarius: 20, velite: 25, eques: 25 },
  { legionario: 32, auxiliar: 20, sagitario: 25, ala: 23 }
  // M4: o Império (o centurião vem à parte)
], fp = [
  { machado: 34, lanceiro: 16, nubio: 28, medjay: 14, sherden: 8 },
  { guarda: 30, assiut_lanca: 18, assiut_arco: 30, medjay: 14, sherden: 8 },
  { khopesh: 30, corredor: 18, arco_composto: 27, carro: 20, sherden: 5 }
], mp = [
  { hoplita: 34, peltasta: 22, arqueiro_creta: 22, hippeus: 14, hoplita_elite: 8 },
  { hoplita_atenas: 32, peltasta_ificrates: 22, fundeiro_rodes: 24, hippeus: 14, hoplita_elite: 8 },
  { falangita: 30, escudo_prata: 20, gastrafeta: 24, hetairos: 20, hoplita_elite: 6 }
], pp = { egito: fp, grecia: mp }, gp = { roma: "centuriao", egito: "farao", grecia: "alexandre" }, vp = [0, 15, 17, 18, 19, 20], bp = [0, 11, 12, 13, 14, 15], hu = [1, -1, 0, 0, 1, 1, -1, -1], uu = [0, 0, 1, -1, 1, -1, 1, -1], yp = [[1, 0], [0, 1], [1, 1], [1, -1]], xp = {};
function Mp(e) {
  for (const t of e.players) {
    if (!t.ai || t.defeated) continue;
    const a = e.ai[t.id];
    e.tick < a.next || (a.next = e.tick + 10, (xp[t.id] ?? kp)(e, t.id, a));
  }
  Fp(e);
}
function kp(e, t, a) {
  const o = e.players[t], s = Math.min(o.era, Vc), i = Vd[e.difficulty] ?? Vd[1], r = a.vez = (a.vez ?? 0) + 1, n = [], c = [], d = [];
  let h = 0;
  for (let N = 0; N < e.top; N++)
    !e.alive[N] || e.owner[N] !== t || (e.isBuilding(N) ? d.push(N) : e.isUnit(N) && (e.kind[N] === Ce.villager ? n.push(N) : (c.push(N), h += L[e.kind[N]].pop)));
  const u = d.find((N) => e.bdef(N).key === "center" && e.done[N]);
  if (u === void 0) return;
  const f = (N) => e.done[N] === 1 || n.some((V) => e.task[V] === It && e.tgt[V] === N), m = (N, V = !1) => d.filter((D) => e.bdef(D).key === N && (!V || e.done[D]) && f(D)), g = n.length + h, p = e.popCap(t), v = d.filter((N) => !e.done[N] && f(N) && !e.bdef(N).wall && !e.bdef(N).estrada), k = e.tick / At, M = e.beta ? np : i.vill, y = e.beta ? 0 : cp[e.difficulty], T = e.beta ? 0 : dp[e.difficulty], z = e.beta ? 0 : lp[e.difficulty], C = e.beta ? 0 : hp[e.difficulty], A = o.era >= 5 && !e.temMaravilha(t) && k >= (e.beta ? 0 : C) + up[e.difficulty] + (e.beta ? 6 : 0), S = (e.beta ? bp : vp)[s], $ = Math.max(16, S + 8), P = d.some((N) => e.bdef(N).wall), E = /* @__PURE__ */ new Set();
  for (const N of n) e.task[N] === _s && E.add(N);
  const O = () => n.filter((N) => !E.has(N)), I = (N, V, D) => {
    let te = P && S - 2 > V ? T0(e, t, N, u, O(), V, Math.min(D, S - 2)) : -1;
    return te < 0 && (te = T0(e, t, N, u, O(), V, D)), te < 0 && e.beta && (te = T0(e, t, N, u, O(), D, D + 9)), te >= 0 && E.add(te), te >= 0;
  }, q = (N, V, D) => {
    if (a.porta !== void 0 && a.porta >= 0) {
      const te = al(e, t, N, a.porta, O(), 7);
      if (te >= 0)
        return E.add(te), !0;
    }
    return I(N, V, D);
  };
  r % 3 === 1 && zp(e, t, a);
  const R = a.alvo !== void 0 && a.alvo >= 0 && (e.players[a.alvo]?.defeated ?? !0);
  if (!a.onda?.length && (e.tick >= (a.planoT ?? 0) || R) && (Ep(e, t, a, u, i, S, d.filter((N) => e.done[N] && e.bdef(N).key === "depot" && (e.x[N] - e.x[u] >> 8) ** 2 + (e.z[N] - e.z[u] >> 8) ** 2 > 400)), a.planoT = e.tick + At, a.porta !== void 0 && a.porta >= 0)) {
    const [N, V] = pi(e.size, a.porta);
    for (const D of d) e.done[D] && e.bdef(D).trains && e.bdef(D).key !== "center" && e.issue({ type: "rally", player: t, building: D, x: N, z: V });
  }
  const Z = e.eraBuildingTypes(t) >= 2, ee = ["food", "wood", "stone", "metal", "coins"], U = [600, 400, 250, 400, 800], se = o.era >= 2 ? A ? xe[et.coliseu].cost : Xa[o.era]?.cost ?? {} : {}, w = (N) => Math.max(U[N], (se[ee[N]] ?? 0) + (N === 0 ? 300 : 100)) * 100, B = (N) => Math.max(0, (se[ee[N]] ?? 0) * 100 - o.res[ee[N]]), W = (N = -1) => {
    let V = -1, D = 0;
    for (let te = 0; te < 5; te++) te !== N && B(te) > D && (te < 4 || o.era >= rt) && (D = B(te), V = te);
    return V;
  }, j = e.month, oe = (j >= 6 && j <= 8 ? 3 : j === 9 ? 2 : j === 10 ? 1 : 0) * (g + 4) * (o.era <= 1 ? 1 : o.era <= 3 ? 2 : 3) * 100, le = !o.aging && (o.era === 0 && n.length >= M[0] || o.era === 1 && n.length >= M[1] - 2 && k >= y - 6 && Z || o.era === 2 && n.length >= M[2] - 2 && k >= T - 6 && Z || o.era === 3 && n.length >= M[3] - 2 && k >= z - 6 && Z || o.era === 4 && n.length >= M[4] - 2 && k >= C - 6 && Z || A);
  n.length < M[s] && !e.queue[u].length && g < p && !o.aging && o.res.food >= oe + 5e3 && e.issue({ type: "train", player: t, building: u, key: "villager" });
  const ke = v.filter((N) => e.bdef(N).key === "house" || e.bdef(N).key === "aqueduct").length;
  if (p - g <= (e.beta ? 3 : i.casa) && p < e.limiteEra(o.era) && ke < (!e.beta && o.res.wood > 2e4 && e.difficulty > 0 ? 2 : 1) && e.tick >= a.houseCd) {
    const N = o.era >= 4 && m("aqueduct").length < 3 && e.canAfford(t, xe[et.aqueduct].cost);
    I(N ? "aqueduct" : "house", 5, N ? $ : o.era >= rt ? Math.max(14, S + 4) : 14) && (a.houseCd = e.tick + 100);
  }
  if (r % 30 === 0) for (const N of d) {
    if (e.done[N] || e.bdef(N).wall || n.some((te) => e.task[te] === It && e.tgt[te] === N)) continue;
    let V = -1, D = 1 / 0;
    for (const te of n) if (!E.has(te) && e.task[te] !== It) {
      const me = e.x[te] - e.x[N] >> 8, Pe = e.z[te] - e.z[N] >> 8, bt = me * me + Pe * Pe;
      bt < D && (D = bt, V = te);
    }
    V >= 0 && (e.issue({ type: "work", player: t, ids: [V], target: N }), E.add(V));
  }
  if (n.length >= 6 && !m("depot").length) {
    const N = Bp(e, t, u, O());
    N >= 0 && E.add(N);
  }
  if (o.era >= 2 && m("depot").length < 2) {
    const N = cc(e, t, u, O(), (V) => e.resKind[V] === Sa);
    N >= 0 && E.add(N);
  } else if (o.era >= rt && m("depot").length < 3) {
    const N = cc(e, t, u, O(), (V) => e.resKind[V] === ta);
    N >= 0 && E.add(N);
  }
  const Ie = m("military");
  n.length >= (e.beta ? 7 : 9) && !Ie.length ? I("military", 7, 16) : !e.beta && Ie.length < i.quarteis[s] && !le && n.length >= M[s] - 4 && !v.some((N) => e.bdef(N).key === "military") && o.res.wood >= 15e3 && q("military", 7, 16);
  const De = e.beta || e.difficulty === 0 ? 0 : Math.floor(Math.min(o.res.food, Math.max(o.res.wood, o.res.stone, o.res.metal)) / 2e4), de = c.filter((N) => L[e.kind[N]].cls === "cavalry").length, je = !e.beta && m("stable", !0).length && de < 2 ? 4 : 0, ce = e.beta ? Wd[s] + (e.difficulty === 2 ? 1 : 0) : Math.min(i.tropa[s] + (o.era ? Math.floor(k / i.cresce) : 0) + De + je, e.limiteEra(o.era) - M[s]), Q = { food: Math.ceil(oe / 100) };
  o.era >= 2 && (Q.stone = (m("forge").length ? 0 : 60) + (m("market").length ? 0 : 40) + (m("tower").length ? 0 : 120), Q.metal = (!e.hasTech(t, "bronze") && m("forge", !0).length ? 60 : 0) + (m("stable", !0).length ? 35 : 0)), o.era >= rt && (Q.stone = (Q.stone ?? 0) + (m("temple").length ? 0 : 150) + (m("mint").length ? 0 : 120), Q.metal = (Q.metal ?? 0) + (m("mint").length ? 0 : 80)), o.era >= 4 && (Q.stone = (Q.stone ?? 0) + (m("basilica").length ? 0 : 200), Q.coins = m("basilica").length ? 0 : 100), o.era >= 5 && !m("termas").length && (Q.stone = (Q.stone ?? 0) + 250, Q.coins = (Q.coins ?? 0) + 80);
  const re = (N, V) => Cs.every((D) => o.res[D] >= ((N[D] ?? 0) + (V[D] ?? 0)) * 100), ot = e.beta ? Wd[s] : Math.max(3, Math.floor(i.tropa[s] / 2));
  if (!(le && (o.era < 2 || h >= ot))) {
    let N = Math.min(ce - h, p - g);
    const V = d.filter((Xe) => e.done[Xe] && !e.queue[Xe].length && ["military", "stable", "workshop"].includes(e.bdef(Xe).key)), D = new Array(L.length).fill(0);
    for (const Xe of c) D[e.kind[Xe]]++;
    const te = (Xe, at) => re(Xe, e.bdef(at).key === "military" ? Q : { food: Q.food, stone: Q.stone, metal: !e.hasTech(t, "bronze") && m("forge", !0).length ? 60 : 0, coins: Q.coins }), me = V.find((Xe) => e.bdef(Xe).key === "military"), Pe = gp[o.civ] ?? "centuriao", bt = L[Ce[Pe]];
    for (s >= 5 && me !== void 0 && N >= bt.pop && h >= 12 && e.quantos(t, Ce[Pe]) < Math.min(bt.max ?? 1, e.difficulty > 0 ? 2 : 1) && te(bt.cost, me) && (e.issue({ type: "train", player: t, building: me, key: Pe }), V.splice(V.indexOf(me), 1), N -= bt.pop); N > 0 && V.length; ) {
      const Xe = Tp(e, a, V, s, D, i, N, te);
      if (!Xe) break;
      e.issue({ type: "train", player: t, building: Xe.b, key: Xe.k }), V.splice(V.indexOf(Xe.b), 1), N -= L[Ce[Xe.k]].pop, D[Ce[Xe.k]]++;
    }
  }
  if (o.era >= 2) {
    const N = m("forge", !0)[0], V = m("market", !0)[0];
    N !== void 0 && !e.queue[N].length && (e.hasTech(t, "bronze") ? !e.hasTech(t, "iron") && o.res.metal > 3e4 && e.issue({ type: "research", player: t, building: N, key: "iron" }) : e.issue({ type: "research", player: t, building: N, key: "bronze" })), V !== void 0 && !e.queue[V].length && !e.hasTech(t, "wheel") && o.res.metal > 15e3 && e.issue({ type: "research", player: t, building: V, key: "wheel" });
    const D = m("basilica", !0)[0] ?? V;
    if (D !== void 0 && r % 3 === 1) {
      let te = o.res.wood > (e.feiraDe(t) ? 5e4 : 9e4) ? "wood" : null, me = 0;
      if (!te) for (let Xe = 0; Xe < 5; Xe++) {
        const at = o.res[ee[Xe]] - w(Xe) - 1e4;
        at > me && (Xe < 4 || o.era >= rt) && (me = at, te = ee[Xe]);
      }
      const Pe = te ? W(ee.indexOf(te)) : -1, bt = Pe >= 0 ? ee[Pe] : te !== "wood" ? null : o.res.stone < 2e4 ? "stone" : o.res.metal < 25e3 ? "metal" : o.era >= rt && o.res.coins < 6e4 ? "coins" : o.res.food < 3e4 ? "food" : null;
      te && bt && bt !== te && e.issue({ type: "trade", player: t, building: D, give: te, get: bt });
    }
  }
  const dt = (N) => e.canAfford(t, { ...Xa[N].cost, food: (Xa[N].cost.food ?? 0) + Math.ceil(oe / 100) });
  if (o.era === 0 && !o.aging && n.length >= (e.beta ? 8 : 10) && e.eraBuildingTypes(t) >= 2 && dt(0) && e.issue({ type: "ageup", player: t, building: u }), o.era === 1 && !o.aging && n.length >= (e.beta ? 11 : 18) && k >= y && e.eraBuildingTypes(t) >= 2 && dt(1) && e.issue({ type: "ageup", player: t, building: u }), o.era === 2 && !o.aging && n.length >= (e.beta ? 13 : 26) && k >= T && Z && dt(2) && e.issue({ type: "ageup", player: t, building: u }), o.era === 3 && !o.aging && n.length >= (e.beta ? 15 : 30) && k >= z && Z && dt(3) && e.issue({ type: "ageup", player: t, building: u }), o.era === 4 && !o.aging && n.length >= (e.beta ? 17 : 34) && k >= C && Z && dt(4) && e.issue({ type: "ageup", player: t, building: u }), o.era >= 1 && !v.length && !(m("farm").length < Math.min(o.era >= 2 ? 14 : 10, Math.floor(n.length * 2 / 5)) && (I("farm", 6, 15) || !e.beta && I("farm", 15, Math.max(20, S + 5)))))
    if (!m("pen").length) I("pen", 7, 16);
    else if (!m("sanctuary").length && k > 30) q("sanctuary", 6, 14);
    else if (o.era >= rt && !m("temple").length) q("temple", 6, $);
    else if (o.era >= rt && !m("mint").length) I("mint", 6, $);
    else if (o.era >= 4 && !m("aqueduct").length) I("aqueduct", 7, $);
    else if (o.era >= 4 && !m("basilica").length) I("basilica", 7, $);
    else if (o.era >= 5 && !m("termas").length) q("termas", 6, $);
    else if (A && e.canAfford(t, xe[et.coliseu].cost)) {
      const D = qp(e, t, "coliseu", u, O(), 7, Math.max(22, S + 4));
      D >= 0 && E.add(D);
    } else o.era >= 2 && (m("stable").length ? m("forge").length ? !m("market").length && (k > 50 || o.res.wood > 6e4) ? I("market", 7, 16) : !m("workshop").length && i.maquinas[s] > 0 && (k > (e.difficulty === 2 ? 40 : 48) || o.res.wood > 5e4) && I("workshop", 7, 16) : I("forge", 6, 14) : I("stable", 7, 16));
  if (o.era >= 2 && !le && a.porta !== void 0 && a.porta >= 0 && m("tower").length < i.torres[s] && !v.some((N) => e.bdef(N).key === "tower") && re(xe[et.tower].cost, { stone: (Q.stone ?? 0) - (m("tower").length ? 0 : 120) })) {
    const N = al(e, t, "tower", a.porta, O(), 7);
    N >= 0 && E.add(N);
  }
  const Ee = e.muroDaEra(o.era);
  if (Ee && o.era >= i.muroEra && n.length >= (e.beta ? 7 : 12) && Ie.length && e.tick >= (a.muroT ?? 0)) {
    a.muroT = e.tick + i.muroCada;
    const N = e.custoDe(t, Ee), V = N.wood ? "wood" : "stone", D = (N[V] ?? 1) * 100, te = ((le && !P ? Xa[o.era]?.cost[V] ?? 0 : 0) + (Q[V] ?? 0) + (V === "wood" ? 80 : 40)) * 100, me = Math.min(60, Math.floor((o.res[V] - te) / D));
    if (me >= 1) {
      const Pe = (Wt) => {
        const ga = e.bAt[Wt] - 1;
        return ga >= 0 && e.bdef(ga).wall === !0 && e.owner[ga] === t;
      }, bt = (a.muro ?? []).filter((Wt) => Pe(Wt) || !e.blocked[Wt] && !e.bAt[Wt]), Xe = bt.filter((Wt) => !Pe(Wt) && En(e, t, Wt)).slice(0, me), at = o.res[V] - te > D * 60 ? xe[et[Ee]].hp : 0, pa = Xe.concat(me - Xe.length >= 4 ? Op(e, t, u, S, me - Xe.length, at, new Set(Xe)) : []);
      if (a.muro = [...new Set(bt.concat(pa))].slice(-400), pa.length) {
        const Wt = n.filter((Nt) => e.task[Nt] === It && e.isBuilding(e.tgt[Nt]) && e.bdef(e.tgt[Nt]).wall), ga = Wt.length >= i.construtores ? zs(e, Wt, pa[0], 1) : zs(e, O().filter((Nt) => e.task[Nt] !== It), pa[0], i.construtores - Wt.length);
        if (ga.length) {
          e.issue({ type: "wall", player: t, ids: ga, tiles: pa });
          for (const Nt of ga) E.add(Nt);
        }
      }
    }
  }
  if (o.era >= 4 && !le && r % 50 === 25 && a.estradas?.length && o.res.stone >= ((Q.stone ?? 0) + 300) * 100) {
    const N = a.estradas.filter((V) => En(e, t, V)).slice(0, 60);
    if (N.length >= 3) {
      const [V] = zs(e, O().filter((D) => e.task[D] !== It), N[0], 1);
      V !== void 0 && (e.issue({ type: "road", player: t, ids: [V], tiles: N }), E.add(V));
    }
  }
  if (r % 6 === 3) {
    const N = d.filter((V) => !e.done[V] && e.bdef(V).wall);
    if (N.length && e.canAfford(t, e.bdef(N[0]).cost) && n.filter((D) => e.task[D] === It && e.isBuilding(e.tgt[D]) && e.bdef(e.tgt[D]).wall).length < i.construtores) {
      const D = N[0], te = (e.z[D] >> 8) * e.size + (e.x[D] >> 8), [me] = zs(e, O().filter((Pe) => e.task[Pe] !== It), te, 1);
      me !== void 0 && (e.issue({ type: "work", player: t, ids: [me], target: D }), E.add(me));
    }
  }
  const Fe = n.filter((N) => e.task[N] === mt && e.state[N] === ft && !E.has(N));
  if (Fe.length) {
    const N = [0, 0, 0, 0, 0];
    for (const D of n) if (e.task[D] === St) {
      const te = e.tgt[D], me = e.tgtTile[D] ? e.map.tree[te] ? dr : e.resKind[te] === so ? wn : e.resKind[te] === Sa ? In : e.resKind[te] === ta ? $i : Ds : Ds;
      N[me === $i ? 4 : me === In ? 3 : me === wn ? 2 : me === dr ? 1 : 0]++;
    }
    const V = o.era === 0 ? le ? [0.8, 0.15, 0.05, 0, 0] : [0.62, 0.3, 0.08, 0, 0] : o.era === 1 ? le ? [0.55, 0.25, 0.2, 0, 0] : [0.5, 0.35, 0.15, 0, 0] : o.era === 2 ? [0.42, 0.25, 0.13, 0.2, 0] : o.era === 3 ? [0.4, 0.2, 0.15, 0.13, 0.12] : [0.4, 0.15, 0.18, 0.12, 0.15];
    if (e.beta && o.era < Xa.length) {
      const D = Xa[o.era].cost, te = ["food", "wood", "stone", "metal", "coins"].map((Pe) => Math.max(0, (D[Pe] ?? 0) * 100 - o.res[Pe]));
      o.era < rt && (te[4] = 0);
      const me = te[0] + te[1] + te[2] + te[3] + te[4];
      if (me > 0) for (let Pe = 0; Pe < 5; Pe++) V[Pe] = (V[Pe] + te[Pe] / me) / 2;
    }
    o.res.wood > w(1) && (V[0] += V[1] - 0.1, V[1] = 0.1), o.res.stone > w(2) && (V[0] += V[2], V[2] = 0), o.res.metal > w(3) && (V[0] += V[3], V[3] = 0), o.res.coins > w(4) && (V[0] += V[4], V[4] = 0);
    for (const D of Fe) {
      const te = N[0] + N[1] + N[2] + N[3] + N[4] + 1, me = (Pe) => V[Pe] - N[Pe] / te;
      for (const Pe of [0, 1, 2, 3, 4].sort((bt, Xe) => me(Xe) - me(bt) || bt - Xe)) if (C0(e, t, D, Pe, u)) {
        N[Pe]++;
        break;
      }
    }
  }
  if (o.res.wood > w(1) && (e.tick + t * 7) % 200 === 0) {
    const N = n.find((V) => e.task[V] === St && e.tgtTile[V] && e.map.tree[e.tgt[V]] > 0 && !E.has(V));
    N !== void 0 && e.carry[N] === 0 && C0(e, t, N, 0, u);
  }
  if (o.era >= 2 && (e.tick + t * 7) % 200 === 100) {
    const N = (te) => {
      const me = e.tgt[te];
      return e.tgtTile[te] ? e.map.tree[me] ? 1 : e.resKind[me] === so ? 2 : e.resKind[me] === Sa ? 3 : e.resKind[me] === ta ? 4 : -1 : -1;
    }, V = W(), D = V < 0 ? void 0 : n.find((te) => {
      const me = N(te);
      return e.task[te] === St && !E.has(te) && e.carry[te] === 0 && me > 0 && me !== V && o.res[ee[me]] > w(me);
    });
    D !== void 0 && C0(e, t, D, V, u);
  }
  if (r % 15 === 7) {
    const N = d.find((V) => !e.done[V] && e.bdef(V).maravilha);
    if (N !== void 0) {
      const V = n.filter((Pe) => e.task[Pe] === It && e.tgt[Pe] === N).length, D = [4, 6, 8][e.difficulty] ?? 6, te = (e.z[N] >> 8) * e.size + (e.x[N] >> 8), me = zs(e, O().filter((Pe) => e.task[Pe] !== It), te, D - V);
      if (me.length) {
        e.issue({ type: "work", player: t, ids: me, target: N });
        for (const Pe of me) E.add(Pe);
      }
    }
  }
  r % 2 === 1 && Np(e, t, c);
  const st = pu(e, t);
  st >= 0 && (a.alvo = e.owner[st], a.onda?.length || (a.attackAt = Math.min(a.attackAt || e.tick, e.tick)));
  let Lt = !1;
  if (r % 3 === 0) {
    const N = d.filter((D) => e.done[D] && (e.bdef(D).key === "depot" || e.bdef(D).key === "tower" || e.bdef(D).key === "mint") && (e.x[D] - e.x[u] >> 8) ** 2 + (e.z[D] - e.z[u] >> 8) ** 2 > 196), V = Cp(e, t, u, Math.max(18, S + 5), N);
    if (V.alvo >= 0) {
      Lt = !0, V.dono >= 0 && V.dono < e.players.length && (a.vinganca = V.dono);
      const D = new Set(a.onda ?? []);
      let te = c.filter((me) => !D.has(me) && !L[e.kind[me]].siege);
      a.onda?.length && (V.forca * 10 > nc(e, te) * 12 || e.hp[u] * 2 < xe[et.center].hp) && (te = te.concat(a.onda.filter((me) => e.alive[me] && e.owner[me] === t && !L[e.kind[me]].siege)), a.onda = [], a.attackAt = Math.max(a.attackAt, e.tick + Math.floor(i.entre * At / 2))), te = te.filter((me) => e.task[me] !== nt), te.length && e.issue({ type: "attack", player: t, ids: te, target: V.alvo });
    }
  }
  if (a.attackAt || (a.attackAt = i.ataque1 * At), r % 2 === 0 && $p(e, t, a, i, c, st >= 0 ? 4 : e.beta ? Math.max(3, Math.min(i.grupoMin, ce - 1)) : i.grupoMin), r % 5 === 2 && !Lt && a.porta !== void 0 && a.porta >= 0) {
    const [N, V] = pi(e.size, a.porta), D = new Set(a.onda ?? []), te = /* @__PURE__ */ new Set(), me = c.filter((at) => !D.has(at) && e.task[at] === mt && e.state[at] === ft && !L[e.kind[at]].siege), Pe = e.difficulty > 0 && o.era >= 2 ? d.filter((at) => e.done[at] && e.bdef(at).key === "depot" && (e.x[at] - e.x[u] >> 8) ** 2 + (e.z[at] - e.z[u] >> 8) ** 2 > 400) : [], bt = e.difficulty === 2 ? 3 : 2;
    for (const at of Pe) {
      const pa = (Nt) => (e.x[Nt] - e.x[at]) ** 2 + (e.z[Nt] - e.z[at]) ** 2 < (7 * ie) ** 2;
      for (const Nt of c) !D.has(Nt) && pa(Nt) && te.size < bt * (Pe.indexOf(at) + 1) && te.add(Nt);
      const Wt = bt * (Pe.indexOf(at) + 1) - te.size;
      if (Wt <= 0 || h < 12) continue;
      const ga = Rp(e, me.filter((Nt) => !te.has(Nt)), e.x[at], e.z[at], Wt);
      for (const Nt of ga) te.add(Nt);
      ga.length && e.issue({ type: "amove", player: t, ids: ga, x: e.x[at] + 2 * ie, z: e.z[at] + 2 * ie });
    }
    const Xe = me.filter((at) => !te.has(at) && (e.x[at] - N) ** 2 + (e.z[at] - V) ** 2 > (7 * ie) ** 2);
    Xe.length && e.issue({ type: "amove", player: t, ids: Xe, x: N, z: V });
  }
}
function fu(e) {
  const t = L[e], a = t.cost;
  let o = (a.food ?? 0) + (a.wood ?? 0) + (a.stone ?? 0) + Math.floor((a.metal ?? 0) * 3 / 2) + (a.coins ?? 0) * 2;
  return o || (o = t.hp + t.atk * 8), t.siege ? Math.floor(o / 3) : o;
}
function nc(e, t) {
  let a = 0;
  for (const o of t) a += Math.floor(fu(e.kind[o]) * e.hp[o] / L[e.kind[o]].hp);
  return a;
}
const Xd = (e, t) => (L[e].bonus ?? []).some((a) => a.vs === t), Ap = (e, t) => {
  const a = L[e], o = L[t];
  return (Xd(e, o.cls) ? 1 : 0) - (Xd(t, a.cls) && !(a.falange && !o.proj) ? 1 : 0) + (o.falange && a.proj ? 1 : 0);
};
function zp(e, t, a) {
  const o = e.vis[t], s = e.size, i = new Array(L.length).fill(0);
  for (let n = 0; n < e.top; n++) {
    if (!e.isUnit(n)) continue;
    const c = e.owner[n];
    if (c < 0 || !e.hostile(t, c)) continue;
    const d = L[e.kind[n]];
    d.cls === "villager" || d.cls === "animal" || o[(e.z[n] >> 8) * s + (e.x[n] >> 8)] && (i[e.kind[n]] += c === ea ? 5 : 10);
  }
  const r = a.intel ?? [];
  a.intel = i.map((n, c) => Math.max(n, Math.floor((r[c] ?? 0) * 99 / 100)));
}
function Tp(e, t, a, o, s, i, r, n) {
  const c = [], d = e.players[e.owner[a[0]]]?.civ ?? "roma";
  for (const A of a) for (const S of Kc(e.bdef(A), o, d)) S !== "dog" && !L[Ce[S]].max && n(L[Ce[S]].cost, A) && c.push({ b: A, k: S });
  if (!c.length) return null;
  const h = (A) => L[Ce[A.k]].pop <= r;
  let u = 0, f = 0;
  for (let A = 0; A < s.length; A++) L[A].cls === "siege" ? u += s[A] : f += s[A];
  const m = c.filter((A) => e.bdef(A.b).key === "workshop");
  if (m.length && u < i.maquinas[o] && f >= 6) {
    const A = ($) => s[Ce[$]], S = d === "egito" ? ["ariete_coberto", "ram"] : d === "grecia" ? A("cavalo_troia") + A("ram") === 0 ? ["cavalo_troia", "ram", "catapulta"] : ["catapulta", "cavalo_troia", "ram"] : A("ram") === 0 ? ["ram", "ballista"] : A("scorpio") <= A("ballista") ? ["scorpio", "ballista", "ram"] : ["ballista", "ram"];
    for (const $ of S) {
      const P = m.find((E) => E.k === $);
      if (P) return h(P) ? P : null;
    }
  }
  const g = c.filter((A) => L[Ce[A.k]].cls !== "siege");
  if (!g.length) return null;
  if (e.rng.int(100) >= i.contra) {
    const A = g.filter(h);
    return A.length ? A[e.rng.int(A.length)] : null;
  }
  const p = pp[d], v = p && o >= 3 ? p[Math.min(o - 3, p.length - 1)] : Kd[Math.min(o, Kd.length - 1)], k = t.intel ?? [];
  let M = 0;
  for (const A of k) M += A;
  const y = {};
  let T = 0;
  for (const A of Object.keys(v)) {
    let S = v[A];
    if (M > 0) {
      let $ = 0;
      for (let P = 0; P < k.length; P++) k[P] && ($ += k[P] * Ap(Ce[A], P));
      S = Math.max(Math.floor(S * 15 / 100), S + Math.floor(S * 12 * $ / M / 10));
    }
    y[A] = S, T += S;
  }
  let z = null, C = -1 / 0;
  for (const A of g) {
    const S = (y[A.k] ?? 5) / Math.max(1, T) - s[Ce[A.k]] / Math.max(1, f);
    S > C && (C = S, z = A);
  }
  return z && h(z) ? z : null;
}
function Cp(e, t, a, o, s) {
  let i = -1, r = 1 / 0, n = 0, c = -1;
  const d = (o * ie) ** 2, h = (10 * ie) ** 2;
  for (let u = 0; u < e.top; u++) {
    if (!e.isUnit(u)) continue;
    const f = e.owner[u];
    if (f < 0 || !e.hostile(t, f) || L[e.kind[u]].cls === "animal") continue;
    const m = e.x[u] - e.x[a], g = e.z[u] - e.z[a];
    let p = m * m + g * g;
    if (p >= d) {
      let v = !1;
      for (const k of s) {
        const M = e.x[u] - e.x[k], y = e.z[u] - e.z[k], T = M * M + y * y;
        if (T < h) {
          v = !0, p = d + T;
          break;
        }
      }
      if (!v) continue;
    }
    n += fu(e.kind[u]), p < r && (r = p, i = u, c = f);
  }
  return { alvo: i, forca: n, dono: c };
}
function $p(e, t, a, o, s, i) {
  const r = e.size, n = (a.onda ?? []).filter((y) => e.alive[y] && e.owner[y] === t && e.isUnit(y)), c = pu(e, t), d = c >= 0 && e.owner[c] === a.alvo ? c : a.alvo !== void 0 && a.alvo >= 0 ? mu(e, a.alvo) : -1;
  if (n.length) {
    if (c >= 0 && d === c && (a.vez ?? 0) % 6 === 3) {
      const S = n.filter(($) => (e.x[$] - e.x[c]) ** 2 + (e.z[$] - e.z[c]) ** 2 < (12 * ie) ** 2 && (L[e.kind[$]].siege || e.task[$] !== nt));
      S.length && e.issue({ type: "attack", player: t, ids: S, target: c });
    }
    a.onda = n;
    const y = nc(e, n);
    if (d < 0 || y * 100 < o.recua * (a.forca0 ?? y)) {
      Sp(e, t, a, n), a.attackAt = Math.max(a.attackAt, e.tick + Math.floor(o.entre * At * (d < 0 ? 1 : 2) / 2));
      return;
    }
    const T = a.rota ?? [], z = a.wp ?? 0, [C, A] = z < T.length ? pi(r, T[z]) : [e.x[d], e.z[d]];
    if (z < T.length) {
      let S = 0;
      for (const $ of n) (e.x[$] - C) ** 2 + (e.z[$] - A) ** 2 < (7 * ie) ** 2 && S++;
      if (S * 10 >= n.length * 7 || e.tick - (a.wpT ?? 0) > 450) {
        a.wp = z + 1, a.wpT = e.tick;
        const [$, P] = a.wp < T.length ? pi(r, T[a.wp]) : [e.x[d], e.z[d]];
        e.issue({ type: "amove", player: t, ids: n, x: $, z: P });
        return;
      }
    }
    if ((a.vez ?? 0) % 6 === 0) {
      const S = n.filter(($) => e.task[$] === mt && e.state[$] === ft);
      S.length && e.issue({ type: "amove", player: t, ids: S, x: C, z: A });
    }
    return;
  }
  if (a.onda = [], e.tick < a.attackAt || d < 0 || a.porta === void 0 || a.porta < 0) return;
  let h = 0;
  for (const y of s) h += L[e.kind[y]].pop;
  if (h < i) return;
  const u = Math.min(o.grupoMax, h - Math.floor(h * o.fica / 100)), f = (y) => L[e.kind[y]].proj && !L[e.kind[y]].siege ? 1 : 0, m = [...s].sort((y, T) => f(y) - f(T) || y - T), g = [];
  let p = 0;
  for (const y of m) {
    if (p >= u) break;
    g.push(y), p += L[e.kind[y]].pop;
  }
  if (p < i) return;
  a.onda = g, a.wp = 0, a.wpT = e.tick, a.forca0 = nc(e, g), a.ataques = (a.ataques ?? 0) + 1;
  const v = a.rota ?? [], [k, M] = v.length ? pi(r, v[0]) : [e.x[d], e.z[d]];
  e.issue({ type: "amove", player: t, ids: g, x: k, z: M }), a.attackAt = e.tick + o.entre * At;
}
function Sp(e, t, a, o) {
  if (o.length && a.porta !== void 0 && a.porta >= 0) {
    const [s, i] = pi(e.size, a.porta);
    e.issue({ type: "move", player: t, ids: o, x: s, z: i });
  }
  a.onda = [];
}
const pi = (e, t) => [t % e * ie + 128, Math.floor(t / e) * ie + 128];
function mu(e, t) {
  for (let a = 0; a < e.top; a++) if (e.isBuilding(a) && e.owner[a] === t && e.bdef(a).key === "center") return a;
  return -1;
}
let Yd = 0, Co = new Int32Array(0), ar = new Int32Array(0), Fr = new Int32Array(0);
function Pp(e, t) {
  const a = e.size, o = a * a, s = e.blocked;
  Yd !== o && (Yd = o, Co = new Int32Array(o), ar = new Int32Array(o), Fr = new Int32Array(o)), Co.fill(-1);
  const [i, r, n] = e.footprint(t);
  let c = 0, d = 0;
  for (let h = r - 1; h <= r + n; h++) for (let u = i - 1; u <= i + n; u++) {
    if (u < 0 || h < 0 || u >= a || h >= a) continue;
    const f = h * a + u;
    s[f] || Co[f] >= 0 || (Co[f] = 0, ar[f] = -1, Fr[d++] = f);
  }
  for (; c < d; ) {
    const h = Fr[c++], u = h % a, f = (h - u) / a;
    for (let m = 0; m < 8; m++) {
      const g = u + hu[m], p = f + uu[m];
      if (g < 0 || p < 0 || g >= a || p >= a) continue;
      const v = p * a + g;
      s[v] || Co[v] >= 0 || m >= 4 && (s[f * a + g] || s[p * a + u]) || (Co[v] = Co[h] + 1, ar[v] = h, Fr[d++] = v);
    }
  }
}
function Jd(e, t) {
  const a = e.size, [o, s, i] = e.footprint(t);
  let r = -1, n = 1 / 0;
  for (let c = s - 1; c <= s + i; c++) for (let d = o - 1; d <= o + i; d++) {
    if (d < 0 || c < 0 || d >= a || c >= a) continue;
    const h = c * a + d, u = Co[h];
    u >= 0 && u < n && (n = u, r = h);
  }
  return r;
}
function Ep(e, t, a, o, s, i, r) {
  Pp(e, o);
  const n = e.players.length;
  let c = -1, d = -1, h = 1 / 0;
  for (const g of e.players) {
    if (g.id === t || g.defeated || !e.hostile(t, g.id)) continue;
    const p = mu(e, g.id);
    if (p < 0) continue;
    const v = Jd(e, p);
    if (v < 0) continue;
    const k = Co[v] * (g.ai ? 100 : s.humano) * (a.vinganca === g.id ? 75 : 100) * (100 + 2 * ((g.id - t + n) % n));
    k < h && (h = k, c = g.id, d = v);
  }
  if (a.alvo = c, d < 0) {
    a.rota = [], a.porta === void 0 && (a.porta = -1);
    return;
  }
  const u = [];
  for (let g = d; g >= 0; g = ar[g]) u.push(g);
  u.reverse();
  const f = Math.min(u.length - 1, Math.max(6, i ? i - 4 : 10));
  if (a.porta = u[f], e.players[t].era >= 4) {
    const g = u.slice(0, f + 1);
    for (const p of r) {
      const v = Jd(e, p);
      if (v < 0) continue;
      const k = [];
      for (let M = v; M >= 0 && k.length < 60; M = ar[M]) k.push(M);
      g.push(...k.reverse());
    }
    a.estradas = g.slice(0, 120);
  }
  const m = [];
  for (let g = f + 12; g < u.length - 1; g += 12) m.push(u[g]);
  m.push(u[u.length - 1]), a.rota = m;
}
let Zd = 0, Qd = 0, Li = new Int32Array(0), _r = new Int32Array(0), Dr = new Int32Array(0);
function wp(e, t, a, o) {
  const s = e.size, i = s * s;
  Zd !== i && (Zd = i, Li = new Int32Array(i), _r = new Int32Array(i), Dr = new Int32Array(i), Qd = 0);
  const r = ++Qd, [n, c, d] = e.footprint(t), h = e.x[t] >> 8, u = e.z[t] >> 8, f = a * a;
  let m = 0, g = 0;
  for (let p = c - 1; p <= c + d; p++) for (let v = n - 1; v <= n + d; v++) {
    if (v < 0 || p < 0 || v >= s || p >= s) continue;
    const k = p * s + v;
    Li[k] === r || !o(k) || (Li[k] = r, _r[k] = -1, Dr[g++] = k);
  }
  for (; m < g; ) {
    const p = Dr[m++], v = p % s, k = (p - v) / s;
    if ((v - h) ** 2 + (k - u) ** 2 >= f) {
      const M = [];
      for (let y = p; y >= 0; y = _r[y]) M.push(y);
      return M.reverse();
    }
    for (let M = 0; M < 8; M++) {
      const y = v + hu[M], T = k + uu[M];
      if (y < 0 || T < 0 || y >= s || T >= s) continue;
      const z = T * s + y;
      Li[z] === r || !o(z) || M >= 4 && (!o(k * s + y) || !o(T * s + v)) || (Li[z] = r, _r[z] = p, Dr[g++] = z);
    }
  }
  return null;
}
const En = (e, t, a) => {
  const o = e.map.terrain[a];
  return !e.blocked[a] && !e.bAt[a] && !Ti(o) && o !== ns && e.explored[t][a] === 1;
}, el = (e, t) => t >= 0 ? e >= 0 ? t / (e + t || 1) : 1 - e / (t - e) : e < 0 ? 2 - t / (-e - t) : 3 + e / (e - t);
function Ip(e, t, a, o, s, i, r) {
  const n = e.size, c = (2 * s - 1) ** 2, d = (2 * s + 1) ** 2, h = [];
  let u = r[r.length - 1];
  for (const m of r) {
    const g = m % n, p = (m - g) / n;
    if (4 * ((g - a) ** 2 + (p - o) ** 2) >= c) {
      u = m;
      break;
    }
  }
  const f = el(u % n - a, Math.floor(u / n) - o);
  for (let m = -s - 1; m <= s + 1; m++) for (let g = -s - 1; g <= s + 1; g++) {
    const p = 4 * (g * g + m * m);
    if (p < c || p >= d) continue;
    const v = a + g, k = o + m;
    if (v < 1 || k < 1 || v >= n - 1 || k >= n - 1) continue;
    const M = k * n + v;
    if (!i(M) || !En(e, t, M)) continue;
    let y = el(g, m) - f;
    y < 0 && (y += 4), h.push({ k: M, a: y > 2 ? 4 - y : y });
  }
  return h.sort((m, g) => m.a - g.a || m.k - g.k).map((m) => m.k);
}
function tl(e, t, a, o, s, i, r, n) {
  const c = e.size, d = (i - 2) ** 2, h = (i + 3) ** 2;
  let u = null, f = 1 / 0;
  for (let m = 0; m < a.length; m++) {
    const g = a[m], p = g % c, v = (g - p) / c, k = (p - o) ** 2 + (v - s) ** 2;
    if (!(k < d || k > h))
      for (const [M, y] of yp) {
        const T = [g];
        let z = !0;
        for (const A of [1, -1]) {
          let S = 1;
          for (; S <= r; S++) {
            const $ = p + M * S * A, P = v + y * S * A;
            if ($ < 1 || P < 1 || $ >= c - 1 || P >= c - 1) {
              z = !1;
              break;
            }
            const E = P * c + $;
            if (!n(E)) break;
            T.push(E);
          }
          if (S > r && (z = !1), !z) break;
        }
        if (!z || !T.every((A) => En(e, t, A))) continue;
        const C = T.length * 4 + (M && y ? 1 : 0) + Math.abs(Math.sqrt(k) - i);
        C < f && (f = C, u = T);
      }
  }
  return u ? u.sort((m, g) => m - g) : null;
}
function Op(e, t, a, o, s, i = 0, r = /* @__PURE__ */ new Set()) {
  const n = e.x[a] >> 8, c = e.z[a] >> 8, d = [], h = new Set(r), u = (g) => {
    const p = e.bAt[g] - 1;
    return p >= 0 && e.bdef(p).wall === !0 && e.bdef(p).hp >= i && (e.owner[p] === t || e.aliado(t, e.owner[p]));
  }, f = (g) => !e.blocked[g] && !h.has(g) && !u(g);
  let m = !1;
  for (let g = 0; g < 16 && d.length < s; g++) {
    const p = wp(e, a, o + 6, f);
    if (!p) break;
    let v = tl(e, t, p, n, c, o, 12, f);
    if (!v && !m && (m = !0, v = Ip(e, t, n, c, o, f, p)), v?.length || (v = tl(e, t, p, n, c, o + 3, 18, f)), !v?.length) break;
    const k = v.slice(0, s - d.length);
    for (const M of k)
      h.add(M), d.push(M);
    if (k.length < v.length) break;
  }
  return d;
}
function Rp(e, t, a, o, s) {
  return [...t].sort((i, r) => (e.x[i] - a) ** 2 + (e.z[i] - o) ** 2 - ((e.x[r] - a) ** 2 + (e.z[r] - o) ** 2) || i - r).slice(0, s);
}
function zs(e, t, a, o) {
  const s = e.size, i = a % s * ie + 128, r = Math.floor(a / s) * ie + 128;
  return [...t].sort((n, c) => (e.x[n] - i) ** 2 + (e.z[n] - r) ** 2 - ((e.x[c] - i) ** 2 + (e.z[c] - r) ** 2) || n - c).slice(0, o);
}
function al(e, t, a, o, s, i) {
  const r = xe[et[a]];
  if (!e.canAfford(t, e.custoDe(t, a)) || !s.length) return -1;
  const n = e.size, c = o % n, d = (o - c) / n;
  for (const [h, u] of Si) {
    if (h * h + u * u > i * i) break;
    const f = c + h - (r.size >> 1), m = d + u - (r.size >> 1);
    if (!e.canPlace(t, a, f, m) || !c0(e, f, m, r.size)) continue;
    const [g] = zs(e, s.filter((p) => e.task[p] !== It), m * n + f, 1);
    return g === void 0 ? -1 : (e.issue({ type: "build", player: t, ids: [g], key: a, tx: f, tz: m }), g);
  }
  return -1;
}
const td = [];
for (let e = -32; e <= 32; e++) for (let t = -32; t <= 32; t++) t * t + e * e <= 1024 && td.push([t, e]);
td.sort((e, t) => e[0] * e[0] + e[1] * e[1] - (t[0] * t[0] + t[1] * t[1]) || e[1] - t[1] || e[0] - t[0]);
function T0(e, t, a, o, s, i, r) {
  const n = xe[et[a]];
  if (!e.canAfford(t, e.custoDe(t, a)) || !s.length) return -1;
  const c = e.x[o] >> 8, d = e.z[o] >> 8;
  for (const [h, u] of td) {
    const f = h * h + u * u;
    if (f < i * i) continue;
    if (f > r * r) break;
    const m = c + h - (n.size >> 1), g = d + u - (n.size >> 1);
    if (!e.canPlace(t, a, m, g) || !c0(e, m, g, n.size)) continue;
    const p = s.find((v) => e.task[v] !== It && (e.carryRes[v] === dr || e.task[v] === mt)) ?? s.find((v) => e.task[v] !== It) ?? s[0];
    return e.issue({ type: "build", player: t, ids: [p], key: a, tx: m, tz: g }), p;
  }
  return -1;
}
function qp(e, t, a, o, s, i, r) {
  const n = xe[et[a]];
  if (!e.canAfford(t, e.custoDe(t, a)) || !s.length) return -1;
  const c = e.x[o] >> 8, d = e.z[o] >> 8;
  for (let h = i; h <= r; h++) for (let u = -h; u <= h; u++) for (let f = -h; f <= h; f++) {
    if (Math.max(Math.abs(f), Math.abs(u)) !== h) continue;
    const m = c + f - (n.size >> 1), g = d + u - (n.size >> 1);
    if (!e.canPlace(t, a, m, g) || !c0(e, m, g, n.size)) continue;
    const p = zs(e, s.filter((v) => e.task[v] !== It), g * e.size + m, 3);
    return p.length ? (e.issue({ type: "build", player: t, ids: p, key: a, tx: m, tz: g }), p[0]) : -1;
  }
  return -1;
}
function pu(e, t) {
  let a = -1, o = 1 / 0;
  for (let s = 0; s < e.players.length; s++)
    if (!(!e.marAte[s] || !e.hostile(t, s) || e.marAte[s] >= o)) {
      for (let i = 0; i < e.top; i++) if (e.isBuilding(i) && e.owner[i] === s && e.done[i] && e.bdef(i).maravilha) {
        a = i, o = e.marAte[s];
        break;
      }
    }
  return a;
}
function Np(e, t, a) {
  const o = a.filter((h) => L[e.kind[h]].testudo);
  if (!o.length) return;
  const s = [], i = [], r = 9 * ie, n = r * r, c = (2.5 * ie) ** 2, d = [];
  for (let h = 0; h < e.top; h++) e.isBuilding(h) && e.done[h] && e.bdef(h).tower && e.owner[h] >= 0 && e.hostile(t, e.owner[h]) && d.push(e.x[h], e.z[h]);
  for (const h of o) {
    let u = !1, f = !1;
    if (e.state[h] === Mt) {
      for (let g = 0; g < d.length && !u; g += 2) (d[g] - e.x[h]) ** 2 + (d[g + 1] - e.z[h]) ** 2 <= n && (u = !0);
      e.near(e.x[h], e.z[h], 9, (g) => {
        if (!e.isUnit(g) || e.owner[g] < 0 || !e.hostile(t, e.owner[g])) return;
        const p = e.x[g] - e.x[h], v = e.z[g] - e.z[h], k = p * p + v * v;
        if (k > n) return;
        const M = L[e.kind[g]];
        M.proj && !M.siege ? u = !0 : k < c && M.cls !== "animal" && (f = !0);
      });
    }
    const m = u && !f ? 1 : 0;
    m !== e.testudo[h] && (m ? s : i).push(h);
  }
  s.length && e.issue({ type: "testudo", player: t, ids: s, on: !0 }), i.length && e.issue({ type: "testudo", player: t, ids: i, on: !1 });
}
function c0(e, t, a, o) {
  for (let s = a - 1; s <= a + o; s++) for (let i = t - 1; i <= t + o; i++) {
    const r = s * e.size + i, n = e.bAt[r] - 1;
    if (n >= 0 && !e.bdef(n).wall && !e.bdef(n).estrada) return !1;
  }
  return !0;
}
function Bp(e, t, a, o) {
  return cc(e, t, a, o, (s) => e.map.tree[s] > 0);
}
function cc(e, t, a, o, s) {
  if (!e.canAfford(t, e.custoDe(t, "depot")) || !o.length) return -1;
  const i = e.x[a] >> 8, r = e.z[a] >> 8, n = e.size;
  let c = Si;
  if (!Si.some(([d, h]) => {
    const u = i + d, f = r + h;
    return u >= 0 && f >= 0 && u < n && f < n && s(f * n + u);
  })) {
    let d = -1, h = 1 / 0;
    for (let u = 0; u < n * n; u += 2) if (s(u)) {
      const f = u % n, m = (u - f) / n, g = (f - i) ** 2 + (m - r) ** 2;
      g < h && (h = g, d = u);
    }
    if (d < 0) return -1;
    c = [[d % n - i, Math.floor(d / n) - r]];
  }
  for (const [d, h] of c) {
    const u = i + d, f = r + h;
    if (!(d * d + h * h < 36) && !(u < 2 || f < 2 || u >= n - 3 || f >= n - 3) && s(f * n + u))
      for (const [m, g] of [[2, 0], [-3, 0], [0, 2], [0, -3], [2, 2], [-3, -3], [2, -3], [-3, 2]]) {
        const p = u + m, v = f + g;
        if (e.canPlace(t, "depot", p, v) && c0(e, p, v, 2)) {
          const k = o.find((M) => e.task[M] !== It) ?? o[0];
          return e.issue({ type: "build", player: t, ids: [k], key: "depot", tx: p, tz: v }), k;
        }
      }
  }
  return -1;
}
function C0(e, t, a, o, s) {
  const i = e.size, r = e.x[s] >> 8, n = e.z[s] >> 8;
  if (o === 0) {
    for (let M = 0; M < e.top; M++) if (e.isBuilding(M) && e.owner[M] === t && e.done[M] && e.bdef(M).key === "farm") {
      let y = !1;
      for (let T = 0; T < e.top; T++) if (e.isUnit(T) && e.task[T] === St && e.tgt[T] === M && !e.tgtTile[T]) {
        y = !0;
        break;
      }
      if (!y)
        return e.issue({ type: "work", player: t, ids: [a], target: M }), !0;
    }
    let m = 0;
    for (let M = 0; M < e.top; M++) e.isUnit(M) && e.owner[M] === t && e.task[M] === St && e.tgtTile[M] && e.resKind[e.tgt[M]] === na && m++;
    if (e.season !== 3 && m < 5) for (const [M, y] of Si) {
      if (M * M + y * y > 196) break;
      const T = r + M, C = (n + y) * i + T;
      if (C >= 0 && C < i * i && e.resKind[C] === na && e.resAmt[C] > 0)
        return e.issue({ type: "gather", player: t, ids: [a], k: C }), !0;
    }
    let g = -1, p = (25 * ie) ** 2;
    for (let M = 0; M < e.top; M++) if (e.alive[M] && e.kind[M] === Ne && e.work[M] > 0) {
      let y = 0;
      for (let A = 0; A < e.top; A++) e.isUnit(A) && e.task[A] === St && e.tgt[A] === M && !e.tgtTile[A] && y++;
      const T = e.x[M] - e.x[s], z = e.z[M] - e.z[s], C = T * T + z * z;
      y < 4 && C < p && (p = C, g = M);
    }
    if (g >= 0)
      return e.issue({ type: "work", player: t, ids: [a], target: g }), !0;
    let v = -1, k = (28 * ie) ** 2;
    for (let M = 0; M < e.top; M++) if (e.isAnimal(M) && L[e.kind[M]].animal.food > 0 && L[e.kind[M]].key !== "aurochs" && L[e.kind[M]].key !== "hipopotamo") {
      const y = e.x[M] - e.x[s], T = e.z[M] - e.z[s], z = y * y + T * T;
      z < k && (k = z, v = M);
    }
    return v >= 0 ? (e.issue({ type: "attack", player: t, ids: [a], target: v }), !0) : !1;
  }
  if (o === 3 && e.players[t].era < 2 || o === 4 && e.players[t].era < rt) return !1;
  const c = (m) => o === 1 ? e.map.tree[m] > 0 : o === 2 ? e.resKind[m] === so : o === 4 ? e.resKind[m] === ta : e.resKind[m] === Sa;
  let d = r, h = n;
  if (o === 1) {
    for (let m = 0; m < e.top; m++) if (e.isBuilding(m) && e.owner[m] === t && e.bdef(m).key === "depot") {
      d = e.x[m] >> 8, h = e.z[m] >> 8;
      break;
    }
  }
  for (const [m, g] of Si) {
    const p = d + m, v = h + g;
    if (p < 0 || v < 0 || p >= i || v >= i) continue;
    const k = v * i + p;
    if (c(k) && e.open(k))
      return e.issue({ type: "gather", player: t, ids: [a], k }), !0;
  }
  let u = -1, f = 1 / 0;
  for (let m = 0; m < i * i; m += 3) if (c(m) && e.open(m)) {
    const g = m % i, p = (m - g) / i, v = (g - d) ** 2 + (p - h) ** 2;
    v < f && (f = v, u = m);
  }
  return u >= 0 ? (e.issue({ type: "gather", player: t, ids: [a], k: u }), !0) : !1;
}
function Fp(e) {
  if (e.tick + 300 === e.barbNext && !e.barbWarned) {
    e.barbWarned = !0;
    const s = /* @__PURE__ */ new Set();
    for (let i = 0; i < e.top; i++) if (e.isBuilding(i) && e.owner[i] === ea) {
      const r = ol(e, i);
      r >= 0 && !s.has(e.owner[r]) && (s.add(e.owner[r]), e.events.push({ t: "msg", player: e.owner[r], key: "raidSoon", x: e.x[i], z: e.z[i] }));
    }
  }
  if (e.tick !== e.barbNext) return;
  e.barbWarned = !1;
  const t = e.tick / At, a = Math.max(...e.players.map((s) => s.era)), o = /* @__PURE__ */ new Set();
  for (let s = 0; s < e.top; s++) {
    if (!e.isBuilding(s) || e.owner[s] !== ea) continue;
    const i = ol(e, s);
    if (i < 0 || o.has(e.owner[i])) continue;
    o.add(e.owner[i]);
    const r = e.players[e.owner[i]].era >= rt, n = r ? "gaul" : "barbarian", c = r ? Math.min(7, 3 + Math.floor(t / 20)) : a >= 2 ? Math.min(7, 3 + Math.floor(t / 15)) : Math.min(5, 2 + Math.floor(t / 15)), d = [];
    for (let h = 0; h < c; h++) {
      const u = e.nearestFree((e.x[s] >> 8) + h % 3 - 1, (e.z[s] >> 8) + 3 + Math.floor(h / 3), ea);
      u < 0 || d.push(e.spawnUnit(ea, n, u % e.size + 0.5, Math.floor(u / e.size) + 0.5));
    }
    for (const h of d)
      e.task[h] = Oi, e.amx[h] = e.x[i], e.amz[h] = e.z[i], e.rallyX[h] = e.x[i], e.rallyZ[h] = e.z[i];
    e.orderMove(d, e.x[i], e.z[i]);
  }
  e.barbNext = e.tick + (8 + e.rng.int(5)) * At;
}
function ol(e, t) {
  let a = -1, o = 1 / 0;
  for (let s = 0; s < e.top; s++) if (e.isBuilding(s) && e.bdef(s).key === "center" && e.owner[s] >= 0 && e.owner[s] < e.players.length && !e.players[e.owner[s]].defeated) {
    const i = e.x[s] - e.x[t], r = e.z[s] - e.z[t], n = i * i + r * r;
    n < o && (o = n, a = s);
  }
  return a;
}
const $e = 4096, ft = 0, Mt = 1, mt = 0, St = 1, It = 2, nt = 3, Oi = 4, _s = 5, _p = 30, Ja = 60, eo = 0, gu = 1, $r = 2, Ds = 0, dr = 1, wn = 2, In = 3, $i = 4, sl = L.find((e) => e.aura)?.aura ?? { r: 0, atk: 0 }, Lr = [1, -1, 0, 0, 1, 1, -1, -1], Gr = [0, 0, 1, -1, 1, -1, 1, -1], il = [10, 10, 10, 10, 14, 14, 14, 14], vu = 4294967295;
class Dp {
  constructor(t, a) {
    x(this, "dist");
    this.goal = t, this.dist = new Uint32Array(a).fill(vu);
  }
}
const gi = [];
for (let e = -14; e <= 14; e++) for (let t = -14; t <= 14; t++) t * t + e * e <= 196 && gi.push([t, e]);
gi.sort((e, t) => e[0] * e[0] + e[1] * e[1] - (t[0] * t[0] + t[1] * t[1]) || e[1] - t[1] || e[0] - t[0]);
const Si = gi, rl = /* @__PURE__ */ new Map();
function Lp(e) {
  let t = rl.get(e);
  if (t) return t;
  const a = [];
  for (let o = -e; o <= e; o++) for (let s = -e; s <= e; s++) s * s + o * o <= e * e + e && a.push(s, o);
  return t = new Int16Array(a), rl.set(e, t), t;
}
class ad {
  constructor(t, a, o = {}) {
    x(this, "map");
    x(this, "size");
    x(this, "rng");
    x(this, "tick", 0);
    x(this, "difficulty", 1);
    x(this, "players", []);
    // entidades (estrutura de arrays)
    x(this, "alive", new Uint8Array($e));
    x(this, "kind", new Uint8Array($e));
    x(this, "owner", new Int8Array($e));
    x(this, "x", new Int32Array($e));
    x(this, "z", new Int32Array($e));
    x(this, "px", new Int32Array($e));
    x(this, "pz", new Int32Array($e));
    x(this, "hp", new Int16Array($e));
    x(this, "state", new Uint8Array($e));
    x(this, "stuck", new Uint8Array($e));
    x(this, "best", new Int32Array($e));
    x(this, "slotX", new Int32Array($e));
    x(this, "slotZ", new Int32Array($e));
    x(this, "task", new Uint8Array($e));
    x(this, "tgt", new Int32Array($e));
    x(this, "tgtTile", new Uint8Array($e));
    x(this, "phase", new Uint8Array($e));
    x(this, "carry", new Int16Array($e));
    x(this, "carryRes", new Uint8Array($e));
    x(this, "cd", new Uint16Array($e));
    x(this, "work", new Int32Array($e));
    x(this, "done", new Uint8Array($e));
    x(this, "sub", new Uint8Array($e));
    x(this, "aggro", new Int32Array($e));
    x(this, "tmr", new Int16Array($e));
    x(this, "herd", new Int16Array($e));
    x(this, "fast", new Uint8Array($e));
    x(this, "amx", new Int32Array($e));
    x(this, "amz", new Int32Array($e));
    x(this, "fails", new Uint8Array($e));
    x(this, "frac", new Int32Array($e));
    x(this, "rallyX", new Int32Array($e));
    x(this, "rallyZ", new Int32Array($e));
    x(this, "dropB", new Int32Array($e));
    x(this, "ignoreT", new Int32Array($e).fill(-1));
    x(this, "ignoreUntil", new Int32Array($e));
    // alvo inalcançável a ignorar por um tempo
    x(this, "foodMode", new Uint8Array($e));
    // coletor no modo Buscar comida (procura comida sozinho)
    /** muros (D35): o alvo a retomar depois de derrubar o bloco que fechava o caminho (-1: nenhum) */
    x(this, "alvo2", new Int32Array($e).fill(-1));
    /** fuga (D35): a tarefa de antes da fuga + 1 (+ 16 sem tarefa: volta ao lugar ou segue para onde ia) */
    x(this, "fugaDe", new Uint8Array($e));
    /** ordem firme (D36): até que tick a unidade segue a ordem de quem joga sem reagir ao que vê */
    x(this, "firme", new Int32Array($e));
    /** M4: 1 = o legionário está na formação tartaruga (leva um quarto do dano de tiros e anda devagar) */
    x(this, "testudo", new Uint8Array($e));
    /** muro marcado (D37): 1 = bloco desenhado que ainda não foi pago (é pago quando alguém começa a construí-lo) */
    x(this, "aPagar", new Uint8Array($e));
    /** quando cada tribo foi avisada de que falta material para o muro (só para o aviso na tela; não entra no jogo salvo) */
    x(this, "avisoMuro", []);
    /** D41: quando foi o último aviso "um muro inimigo fecha o caminho" para cada tribo (só a interface usa) */
    x(this, "avisoMuroInimigo", []);
    /** taxa dos materiais (D38): quanto cada tribo já obteve de comida, madeira, pedra e metal, e quanto já comeu (centésimos).
     *  Só para a interface: não entra no jogo salvo nem na conferência entre aparelhos */
    x(this, "obtido", []);
    x(this, "comido", []);
    /** fuga (D35): quando cada tribo foi avisada da última fuga (só para o aviso na tela; não entra no jogo salvo) */
    x(this, "avisoFuga", []);
    x(this, "queue", Array.from({ length: $e }, () => []));
    x(this, "field", new Array($e).fill(null));
    x(this, "path", new Array($e).fill(null));
    x(this, "pathI", new Uint16Array($e));
    x(this, "top", 0);
    // mapa vivo
    x(this, "blocked");
    x(this, "bAt");
    // bAt = id da construção + 1 em cada tile. blocked: o fixo (sem os muros)
    /** muros (D35): dono + 1 do muro pronto em cada tile (0 = nenhum). O muro barra quem não é amigo do dono */
    x(this, "muroDono");
    /** estradas (M3, D39): 1 onde há estrada pronta. Quem anda em cima (qualquer um) vai 50% mais depressa */
    x(this, "estrada");
    /** o mapa de bloqueio de cada um: o fixo e os muros prontos de quem não é amigo (jogadores, bárbaros e bichos) */
    x(this, "bloq", []);
    x(this, "resKind");
    x(this, "resAmt");
    // recursos por tile (centésimos)
    x(this, "vis", []);
    x(this, "explored", []);
    x(this, "projectiles", []);
    // k, o: tipo e dono do alvo na hora do disparo
    x(this, "events", []);
    x(this, "ai", []);
    x(this, "barbNext", 0);
    x(this, "barbWarned", !1);
    x(this, "outcome", "playing");
    /** partida online (M6): o time de cada tribo; null = cada tribo é um time (o jogo solo e o jogo com um amigo) */
    x(this, "times", null);
    /** partida online (M6), depois do fim: o time que venceu (-1: nenhum time com gente) */
    x(this, "vencedor", -1);
    /** M4: o tick em que a maravilha (o Coliseu) de cada tribo dá a vitória (0: a tribo não tem o Coliseu pronto) */
    x(this, "marAte", []);
    /** M4: onde estão os centuriões de cada tribo neste passo ([x, z, x, z...]; para a força a mais de quem está perto) */
    x(this, "auras", []);
    /** D50: as tropas de falange paradas ou brigando de cada tribo neste passo ([x, z, e, x, z, e...]; rules.ts, falanges) */
    x(this, "falanges", []);
    /** estatísticas da partida (D43): o que cada tribo fez, para a tela do fim e as medalhas. Só contam; vão no jogo salvo */
    x(this, "est");
    /** regras do jogo (D34): normal ou beta. Escolhidas no começo e guardadas no jogo salvo */
    x(this, "regras");
    x(this, "pending", []);
    x(this, "seq", 0);
    /** jogo com amigo (anfitrião): recebe as ordens de fora aplicadas em cada passo, na ordem em que foram aplicadas */
    x(this, "onApplied", null);
    x(this, "hashHead");
    x(this, "hashNext", new Int32Array($e));
    x(this, "hs");
    x(this, "pushX", new Int32Array($e));
    x(this, "pushZ", new Int32Array($e));
    // A*
    x(this, "aStamp");
    x(this, "aG");
    x(this, "aFrom");
    x(this, "aClosed");
    x(this, "aId", 0);
    x(this, "aHeap");
    x(this, "lastPartial", !1);
    // o último caminho não chegou ao destino
    x(this, "flowCache", /* @__PURE__ */ new Map());
    x(this, "nodesTick", 0);
    x(this, "overBudget", !1);
    this.map = Xh(t, a, o.mapa ?? Yc, o.tipo ?? "lacio"), this.size = this.map.size, this.rng = new Vh(t), this.difficulty = o.difficulty ?? 1;
    const s = this.size * this.size;
    this.blocked = new Uint8Array(s), this.bAt = new Int16Array(s), this.resKind = new Uint8Array(s), this.resAmt = new Int32Array(s), this.muroDono = new Int8Array(s), this.estrada = new Uint8Array(s);
    for (let n = 0; n < s; n++) {
      const c = this.map.terrain[n];
      (Ti(c) || this.map.tree[n]) && (this.blocked[n] = 1), this.map.tree[n] && (this.resAmt[n] = this.map.wood[n] * 100);
    }
    for (const n of this.map.res) {
      const c = n.z * this.size + n.x;
      this.resKind[c] = n.kind, this.resAmt[c] = n.amount * 100, this.blocked[c] = 1;
    }
    this.hs = this.size >> 1, this.hashHead = new Int32Array(this.hs * this.hs), this.aStamp = new Int32Array(s), this.aG = new Int32Array(s), this.aFrom = new Int32Array(s), this.aClosed = new Int32Array(s), this.aHeap = new Float64Array(s * 2), this.regras = Wh(o.regras);
    const i = o.humans ?? 1, r = o.humanos;
    o.times && o.times.length === a && (this.times = o.times.slice()), this.map.starts.forEach((n, c) => {
      this.players.push({ id: c, color: Xc[c], start: { x: n.x, z: n.z }, ai: r ? !r.includes(c) : c >= i, era: 0, res: { food: 2e4, wood: 15e3, stone: 5e3, metal: 0, coins: 0 }, aging: 0, agingB: -1, hunger: !1, defeated: !1, lastAlert: -9999, tech: 0, fundada: -1, civ: Uc(o.civs?.[c]) }), this.vis.push(new Uint8Array(s)), this.explored.push(new Uint8Array(s)), this.spawnBuilding(c, "center", n.x - 2, n.z - 2, !0);
      for (let d = 0; d < (this.beta ? o1 : 4); d++) this.spawnUnit(c, "villager", n.x - n.ux * 4 + (d - 1.5) * 1.1, n.z - n.uz * 4 + d % 2 * 0.8);
      this.beta || this.spawnUnit(c, "dog", n.x - n.ux * 3 - n.uz * 3, n.z - n.uz * 3 + n.ux * 3), this.ai.push({ next: 20 + c * 3, attackAt: 0, phase: 0, houseCd: 0 });
    }), this.est = Jc(this), this.marAte = this.players.map(() => 0), this.map.herds.forEach((n, c) => {
      for (const [d, h] of n.spots) {
        const u = this.spawnUnit(tt, n.kind, d + 0.5, h + 0.5);
        this.herd[u] = c, this.tmr[u] = u * 7 % 60;
      }
    });
    for (const n of this.map.camps) this.spawnBuilding(ea, "camp", n.x - 2, n.z - 2, !0);
    if (this.barbNext = 12 * At, o.testUnits) {
      const n = this.map.starts[0];
      let c = 0;
      for (let d = 0; d < 40 && c < o.testUnits; d++) for (let h = 0; h < 20 && c < o.testUnits; h++) {
        const u = n.x - n.ux * 9 + (h - 10) * 0.9, f = n.z - n.uz * 9 - d * 0.9 * (n.uz >= 0 ? 1 : -1);
        this.blockedAt(Math.round(u * ie), Math.round(f * ie)) || (this.spawnUnit(0, "warrior", u, f), c++);
      }
    }
    this.refazBloqueios(), this.updateFog();
  }
  get beta() {
    return this.regras === "beta";
  }
  /** D47: o mapa da partida (o Lácio ou o Vale do Nilo) */
  get tipoMapa() {
    return this.map.tipo;
  }
  // teto de busca de caminho por tick
  /** o tile tem algum vizinho livre (dá para chegar perto)? */
  open(t) {
    const a = this.size, o = t % a, s = (t - o) / a;
    for (let i = 0; i < 8; i++) {
      const r = o + Lr[i], n = s + Gr[i];
      if (r >= 0 && n >= 0 && r < a && n < a && !this.blocked[n * a + r]) return !0;
    }
    return !1;
  }
  // ── definições ──
  udef(t) {
    return L[this.kind[t]];
  }
  bdef(t) {
    return xe[this.kind[t] - Se];
  }
  isUnit(t) {
    return this.alive[t] === 1 && this.kind[t] < Ne;
  }
  isBuilding(t) {
    return this.alive[t] === 1 && this.kind[t] >= Se;
  }
  isAnimal(t) {
    return this.isUnit(t) && this.owner[t] === tt;
  }
  hostile(t, a) {
    if (t === a || t === tt || a === tt) return !1;
    const o = this.times;
    return !(o && t >= 0 && a >= 0 && t < o.length && a < o.length && o[t] === o[a]);
  }
  /** o time da tribo (no jogo solo, cada tribo é um time) */
  time(t) {
    return this.times?.[t] ?? t;
  }
  /** tribos diferentes do mesmo time (partida online, M6) */
  aliado(t, a) {
    return t !== a && t >= 0 && a >= 0 && t < this.players.length && a < this.players.length && this.time(t) === this.time(a);
  }
  /** o fim da partida para esta tribo: no M6, vence quem é do time vencedor; no solo, o que o evento diz */
  resultadoDe(t, a) {
    return a.vencedor === void 0 ? a.result : a.vencedor >= 0 && a.vencedor === this.time(t) ? "victory" : "defeat";
  }
  // ── pesquisas e números de cada unidade ──
  hasTech(t, a) {
    const o = this.players[t];
    return !!o && (o.tech & 1 << $n[a]) !== 0;
  }
  /** a pesquisa já está na fila de alguma construção do jogador? */
  techQueued(t, a) {
    for (let o = 0; o < this.top; o++) if (this.isBuilding(o) && this.owner[o] === t && this.queue[o].includes(ba + a)) return !0;
    return !1;
  }
  /** tropa de uma tribo (não coletor, bicho nem bárbaro) */
  soldier(t) {
    const a = L[this.kind[t]].cls;
    return a !== "villager" && a !== "animal" && this.owner[t] >= 0 && this.owner[t] < this.players.length;
  }
  /** ataque com as pesquisas (Bronze +1, Ferro +1) */
  atkOf(t) {
    const a = L[this.kind[t]];
    if (!this.soldier(t)) return a.atk;
    const o = this.owner[t];
    return this.aura(t) + a.atk + (this.hasTech(o, "bronze") ? 1 : 0) + (this.hasTech(o, "iron") ? 1 : 0);
  }
  /** M4: quantas unidades do tipo k a tribo tem, vivas e na fila de treino (o limite do centurião) */
  quantos(t, a) {
    let o = 0;
    for (let s = 0; s < this.top; s++)
      if (!(!this.alive[s] || this.owner[s] !== t)) {
        if (this.kind[s] === a) o++;
        else if (this.kind[s] >= Se)
          for (const i of this.queue[s]) i === a && o++;
      }
    return o;
  }
  /** M4: a tribo já tem a maravilha (pronta ou em obra)? */
  temMaravilha(t) {
    for (let a = 0; a < this.top; a++) if (this.isBuilding(a) && this.owner[a] === t && this.bdef(a).maravilha) return !0;
    return !1;
  }
  /** M4: a força a mais de quem está perto de um centurião da própria tribo (o centurião não conta; dois não somam) */
  aura(t) {
    const a = this.auras[this.owner[t]];
    if (!a || !a.length || L[this.kind[t]].aura) return 0;
    const o = sl.r * ie;
    for (let s = 0; s < a.length; s += 2) {
      const i = this.x[t] - a[s], r = this.z[t] - a[s + 1];
      if (i * i + r * r <= o * o) return sl.atk;
    }
    return 0;
  }
  /** armadura com as pesquisas (Ferro +1) */
  armorOf(t) {
    return L[this.kind[t]].armor + (this.soldier(t) && this.hasTech(this.owner[t], "iron") ? 1 : 0);
  }
  /** quanto um coletor leva de cada vez (Roda: 15) */
  carryCap(t) {
    return ((this.beta ? s1[0] : Xm) + (this.hasTech(this.owner[t], "wheel") ? 5 : 0)) * 100;
  }
  // regras beta: leva mais por viagem
  /** a feira: nos primeiros 30 s de cada estação (troca melhor no mercado) */
  get fair() {
    return this.tick >= 3 * At && this.tick % (3 * At) < Km;
  }
  /** o festival romano deste mês para a tribo (D39): do Reino em diante, um por mês; antes disso, nenhum */
  festaDe(t) {
    const a = this.players[t];
    return a && a.era >= rt && !a.defeated ? fn[this.month].ef : null;
  }
  /** a feira vale para a tribo: o dia de feira, ou o mês dos jogos (festival do mercado) */
  feiraDe(t) {
    return this.fair || this.festaDe(t) === "mercado";
  }
  // ── entidades ──
  alloc() {
    for (let t = 0; t < $e; t++) if (!this.alive[t])
      return t >= this.top && (this.top = t + 1), t;
    throw new Error("entidades esgotadas");
  }
  reset(t) {
    this.state[t] = ft, this.task[t] = mt, this.tgt[t] = -1, this.tgtTile[t] = 0, this.phase[t] = 0, this.carry[t] = 0, this.cd[t] = 0, this.work[t] = 0, this.done[t] = 0, this.sub[t] = 0, this.aggro[t] = 0, this.tmr[t] = 0, this.herd[t] = -1, this.fast[t] = 0, this.fails[t] = 0, this.frac[t] = 0, this.field[t] = null, this.path[t] = null, this.queue[t] = [], this.rallyX[t] = -1, this.rallyZ[t] = -1, this.stuck[t] = 0, this.dropB[t] = -1, this.ignoreT[t] = -1, this.foodMode[t] = 0, this.alvo2[t] = -1, this.fugaDe[t] = 0, this.firme[t] = 0, this.aPagar[t] = 0, this.testudo[t] = 0;
  }
  spawnUnit(t, a, o, s) {
    const i = this.alloc();
    return this.reset(i), this.alive[i] = 1, this.kind[i] = Ce[a], this.owner[i] = t, this.x[i] = this.px[i] = Math.round(o * ie), this.z[i] = this.pz[i] = Math.round(s * ie), this.hp[i] = L[Ce[a]].hp, i;
  }
  spawnCarcass(t, a, o, s) {
    const i = this.alloc();
    return this.reset(i), this.alive[i] = 1, this.kind[i] = Ne, this.owner[i] = tt, this.sub[i] = t, this.x[i] = this.px[i] = a, this.z[i] = this.pz[i] = o, this.work[i] = s * 100, this.hp[i] = 1, i;
  }
  /** (tx, tz) = canto do terreno ocupado */
  spawnBuilding(t, a, o, s, i) {
    const r = this.alloc();
    this.reset(r);
    const n = xe[et[a]];
    this.alive[r] = 1, this.kind[r] = Se + et[a], this.owner[r] = t, this.x[r] = this.px[r] = o * ie + n.size * 128, this.z[r] = this.pz[r] = s * ie + n.size * 128, this.done[r] = i ? 1 : 0, this.hp[r] = i ? n.hp : Math.max(1, n.hp / 10 | 0);
    for (let c = 0; c < n.size; c++) for (let d = 0; d < n.size; d++) {
      const h = (s + c) * this.size + o + d;
      this.bAt[h] = r + 1, !n.walk && !n.wall && this.setBlocked(h, 1);
    }
    return !n.walk && !n.wall && this.tiraDeCima(o, s, n.size), i && n.wall && this.muroPronto(r), i && n.estrada && (this.estrada[s * this.size + o] = 1), this.events.push({ t: "placed", e: r }), r;
  }
  /** quem está em cima de uma construção nova (o retângulo tx, tz de lado s) vai para o tile livre mais perto. D41: uma
   *  casa posta onde os coletores estavam os prendia lá dentro para sempre (com o computador e com quem joga) */
  tiraDeCima(t, a, o) {
    for (let s = 0; s < this.top; s++) {
      if (!this.isUnit(s)) continue;
      const i = this.x[s] >> 8, r = this.z[s] >> 8;
      if (i < t || i >= t + o || r < a || r >= a + o) continue;
      const n = this.nearestFree(i, r, this.owner[s]);
      n < 0 || (this.x[s] = this.px[s] = n % this.size * ie + 128, this.z[s] = this.pz[s] = Math.floor(n / this.size) * ie + 128, this.path[s] = null, this.field[s] = null);
    }
  }
  footprint(t) {
    const a = this.bdef(t).size;
    return [(this.x[t] >> 8) - (a >> 1), (this.z[t] >> 8) - (a >> 1), a];
  }
  remove(t) {
    if (this.kind[t] >= Se) {
      const [a, o, s] = this.footprint(t), i = this.bdef(t).walk, r = this.bdef(t).wall;
      r && this.done[t] && this.muroFora(t), this.bdef(t).estrada && (this.estrada[o * this.size + a] = 0);
      for (let n = 0; n < s; n++) for (let c = 0; c < s; c++) {
        const d = (o + n) * this.size + a + c;
        this.bAt[d] = 0, !i && !r && this.setBlocked(d, 0);
      }
      this.events.push({ t: "gone", e: t });
    }
    this.alive[t] = 0, this.field[t] = null, this.path[t] = null, this.queue[t] = [];
  }
  /** bloqueado para quem é do dono o (sem o: só o fixo) */
  blockedAt(t, a, o) {
    const s = t >> 8, i = a >> 8;
    return s < 0 || i < 0 || s >= this.size || i >= this.size ? !0 : (o === void 0 ? this.blocked : this.bloqueioDe(o))[i * this.size + s] === 1;
  }
  // ── muros (D35): o muro pronto barra os inimigos (outras tribos, bárbaros e bichos); a própria tribo e os aliados passam ──
  /** quem é do dono o passa pelo muro de `dono`? */
  passaMuro(t, a) {
    return t === a || this.aliado(t, a);
  }
  iBloq(t) {
    const a = this.players.length;
    return t >= 0 && t < a ? t : t === ea ? a : a + 1;
  }
  /** o mapa de bloqueio de quem é do dono o */
  bloqueioDe(t) {
    return this.bloq[this.iBloq(t)] ?? this.blocked;
  }
  /** refaz o mapa de cada um a partir do fixo e dos muros prontos (no começo e ao abrir um jogo salvo) */
  refazBloqueios() {
    const t = this.size * this.size;
    this.muroDono.fill(0);
    for (let a = 0; a < this.top; a++) this.isBuilding(a) && this.done[a] && this.bdef(a).wall && (this.muroDono[(this.z[a] >> 8) * this.size + (this.x[a] >> 8)] = this.owner[a] + 1);
    this.bloq = Array.from({ length: this.players.length + 2 }, () => this.blocked.slice());
    for (let a = 0; a < t; a++) this.muroDono[a] && this.refazTile(a);
    this.flowCache.clear(), this.estrada.fill(0);
    for (let a = 0; a < this.top; a++) this.isBuilding(a) && this.done[a] && this.bdef(a).estrada && (this.estrada[(this.z[a] >> 8) * this.size + (this.x[a] >> 8)] = 1);
  }
  /** o tile k em cada mapa: o fixo, ou um muro pronto de quem não é amigo */
  refazTile(t) {
    const a = this.muroDono[t] - 1, o = this.players.length;
    for (let s = 0; s < this.bloq.length; s++) this.bloq[s][t] = this.blocked[t] || a >= 0 && !this.passaMuro(s < o ? s : s === o ? ea : tt, a) ? 1 : 0;
  }
  /** o obstáculo fixo mudou num tile (árvore cortada, construção posta ou tirada) */
  setBlocked(t, a) {
    this.blocked[t] = a, this.bloq.length && this.refazTile(t);
  }
  /** o muro ficou pronto: passa a barrar quem não é amigo; quem não é amigo e está em cima sai para o lado */
  muroPronto(t) {
    const a = (this.z[t] >> 8) * this.size + (this.x[t] >> 8), o = this.owner[t];
    if (this.muroDono[a] = o + 1, !!this.bloq.length) {
      this.refazTile(a), this.flowCache.clear();
      for (let s = 0; s < this.top; s++) if (this.isUnit(s) && (this.z[s] >> 8) * this.size + (this.x[s] >> 8) === a && !this.passaMuro(this.owner[s], o)) {
        const i = this.nearestFree(this.x[s] >> 8, this.z[s] >> 8, this.owner[s]);
        if (i < 0) continue;
        this.x[s] = this.px[s] = i % this.size * ie + 128, this.z[s] = this.pz[s] = Math.floor(i / this.size) * ie + 128, this.path[s] = null, this.field[s] = null;
      }
    }
  }
  /** o muro caiu: o caminho abre para todos */
  muroFora(t) {
    const a = (this.z[t] >> 8) * this.size + (this.x[t] >> 8);
    this.muroDono[a] && (this.muroDono[a] = 0, this.bloq.length && (this.refazTile(a), this.flowCache.clear()));
  }
  /** o muro que o jogador constrói nesta era (D35): paliçada no Neolítico, muralha de pedra nos Metais, muralha de tufo a
   *  partir do Reino (M3) */
  muroDaEra(t) {
    return t >= rt ? "tufa" : t >= 2 ? "wall" : t >= 1 ? "palisade" : null;
  }
  /** o muro de quem não é amigo que fecha o caminho de e até o retângulo (num caminho que ignora esses muros): o bloco a
   *  derrubar, ou -1 (não há caminho nem assim, ou o caminho não passa por muro) */
  muroNoCaminho(t, a, o, s, i) {
    const r = this.owner[t], n = this.size, c = (this.z[t] >> 8) * n + (this.x[t] >> 8), d = this.findPath(c, a, o, s, i, 12e3, this.blocked, !1);
    if (!d || this.lastPartial) return -1;
    const h = (f) => {
      const m = this.muroDono[f] - 1;
      return m >= 0 && !this.passaMuro(r, m) && this.bAt[f] ? this.bAt[f] - 1 : -1;
    };
    let u = c;
    for (const f of d) {
      let m = h(f);
      const g = u % n, p = (u - g) / n, v = f % n, k = (f - v) / n;
      if (m < 0 && g !== v && p !== k && (m = h(p * n + v), m < 0 && (m = h(k * n + g))), m >= 0) return m;
      u = f;
    }
    return -1;
  }
  canPlace(t, a, o, s) {
    const i = xe[et[a]], r = this.size;
    if (o < 1 || s < 1 || o + i.size >= r - 1 || s + i.size >= r - 1) return !1;
    for (let n = 0; n < i.size; n++) for (let c = 0; c < i.size; c++) {
      const d = (s + n) * r + o + c, h = this.map.terrain[d];
      if (this.blocked[d] || this.bAt[d] || Ti(h) || h === ns || !this.explored[t][d]) return !1;
    }
    for (let n = 0; n < this.top; n++) if (this.isUnit(n)) {
      const c = this.x[n] >> 8, d = this.z[n] >> 8;
      if (c >= o && c < o + i.size && d >= s && d < s + i.size && this.state[n] === ft && this.owner[n] !== t) return !1;
    }
    return !0;
  }
  // ── economia ──
  /** quanto o mercado b dá por 100 (a basílica paga melhor; na feira, ou no mês dos jogos, mais ainda) */
  troca(t, a) {
    const o = this.bdef(t).troca, s = this.feiraDe(a);
    return o ? s ? o.fair : o.get : s ? $s.fair : $s.get;
  }
  /** D46: o custo da construção para a tribo (o adobe do Egito: a casa e a muralha mais baratas) */
  custoDe(t, a) {
    const o = this.players[t], s = xe[et[a]];
    return s ? Ji(s, o?.civ ?? "roma", o?.era ?? 0) : {};
  }
  canAfford(t, a) {
    const o = this.players[t].res;
    return Cs.every((s) => o[s] >= (a[s] ?? 0) * 100);
  }
  pay(t, a) {
    const o = this.players[t].res;
    for (const s of Cs) o[s] -= (a[s] ?? 0) * 100;
  }
  refund(t, a) {
    const o = this.players[t].res;
    for (const s of Cs) o[s] += (a[s] ?? 0) * 100;
  }
  pop(t) {
    let a = 0;
    for (let o = 0; o < this.top; o++) this.isUnit(o) && this.owner[o] === t && (a += this.udef(o).pop);
    return a;
  }
  popCap(t) {
    const a = this.players[t].era;
    let o = 0;
    for (let s = 0; s < this.top; s++) this.isBuilding(s) && this.owner[s] === t && this.done[s] && this.bdef(s).pop && (o += this.vagas(this.bdef(s).key, a));
    return Math.min(this.limiteEra(a), o);
  }
  /** a população máxima da era (regras beta: 12 na primeira, 30 na última) */
  limiteEra(t) {
    return this.beta ? Bd[Math.min(t, Bd.length - 1)] : Nm[t];
  }
  /** quantas vagas a construção dá nesta era (o Centro e a casa; regras beta: 4 cada) */
  vagas(t, a) {
    const o = xe[et[t]];
    return o?.pop ? this.beta ? o.pop[Math.min(a, o.pop.length - 1)] ? t === "center" ? Qm : t === "aqueduct" ? t1 : e1 : 0 : o.pop[Math.min(a, o.pop.length - 1)] : 0;
  }
  /** tipos de construção da era atual já prontos (requisito para avançar) */
  eraBuildingTypes(t) {
    const a = this.players[t].era, o = /* @__PURE__ */ new Set();
    for (let s = 0; s < this.top; s++) this.isBuilding(s) && this.owner[s] === t && this.done[s] && this.bdef(s).buildable && !this.bdef(s).wall && !this.bdef(s).estrada && this.bdef(s).era === a && o.add(this.bdef(s).key);
    return o.size;
  }
  // muros (D35) e estradas (M3) não contam
  // ── geometria ──
  /** distância (sub-tiles) da unidade até a borda do alvo (construção, tile ou unidade) */
  reach(t, a, o) {
    let s, i, r, n;
    if (o) {
      const h = a % this.size, u = (a - h) / this.size;
      s = h * ie, i = u * ie, r = s + ie, n = i + ie;
    } else if (this.kind[a] >= Se) {
      const [h, u, f] = this.footprint(a);
      s = h * ie, i = u * ie, r = s + f * ie, n = i + f * ie;
    } else {
      const h = this.x[a] - this.x[t], u = this.z[a] - this.z[t];
      return Math.max(0, Io(h * h + u * u) - (this.kind[a] < Ne ? Math.round(L[this.kind[a]].radius * ie) : 64));
    }
    const c = Math.max(s - this.x[t], 0, this.x[t] - r), d = Math.max(i - this.z[t], 0, this.z[t] - n);
    return Io(c * c + d * d);
  }
  // ── caminho ──
  /** o tile livre mais perto (para quem é do dono o; sem o, só o fixo) */
  /** há muro de quem não é amigo de o na linha reta entre os dois pontos? (quem está do outro lado do muro não alcança) */
  /** há bloco de muro pronto (de qualquer dono) entre os dois pontos (contando o tile de cada ponta: quem está dentro dos
   *  troncos também não acerta)? O golpe de perto não passa pelos troncos nem pelas pedras (D35): quem luta de perto
   *  precisa estar do mesmo lado */
  muroNoMeio(t, a, o, s) {
    const i = this.size;
    let r = t >> 8, n = a >> 8;
    const c = o >> 8, d = s >> 8, h = (v) => this.muroDono[v] > 0, u = Math.abs(c - r), f = Math.abs(d - n), m = r < c ? 1 : -1, g = n < d ? 1 : -1;
    let p = u - f;
    for (let v = 0; v < 64; v++) {
      if (r < 0 || n < 0 || r >= i || n >= i) return !1;
      if (h(n * i + r)) return !0;
      if (r === c && n === d) return !1;
      const k = 2 * p;
      if (k > -f && k < u && (h(n * i + r + m) || h((n + g) * i + r))) return !0;
      k > -f && (p -= f, r += m), k < u && (p += u, n += g);
    }
    return !1;
  }
  muroNaLinha(t, a, o, s, i) {
    const r = this.size;
    let n = t >> 8, c = a >> 8;
    const d = o >> 8, h = s >> 8, u = (k) => {
      const M = this.muroDono[k] - 1;
      return M >= 0 && !this.passaMuro(i, M);
    }, f = Math.abs(d - n), m = Math.abs(h - c), g = n < d ? 1 : -1, p = c < h ? 1 : -1;
    let v = f - m;
    for (let k = 0; k < 64; k++) {
      if (n < 0 || c < 0 || n >= r || c >= r) return !1;
      if (u(c * r + n)) return !0;
      if (n === d && c === h) return !1;
      const M = 2 * v;
      if (M > -m && M < f && (u(c * r + n + g) || u((c + p) * r + n))) return !0;
      M > -m && (v -= m, n += g), M < f && (v += f, c += p);
    }
    return !1;
  }
  /** tem bloco de muro (de qualquer dono, pronto, em obra ou só marcado) no tile k? A tribo passa por ele, mas ninguém para
   *  em cima: sumiria dentro dos troncos (D35) */
  ehMuro(t) {
    const a = this.bAt[t] - 1;
    return a >= 0 && xe[this.kind[a] - Se].wall === !0;
  }
  /** quem ficou parado em cima de um bloco de muro (o muro ficou pronto embaixo dele, ou foi empurrado) anda até o espaço
   *  livre mais perto, logo ao lado; a tarefa dele continua de lá (D35) */
  saiDoMuro() {
    const t = this.size;
    for (let a = 0; a < this.top; a++) {
      if (!this.alive[a] || this.kind[a] >= Ne || this.state[a] === Mt) continue;
      const o = this.x[a] >> 8, s = this.z[a] >> 8;
      if (o < 0 || s < 0 || o >= t || s >= t || !this.ehMuro(s * t + o)) continue;
      const i = this.bloqueioDe(this.owner[a]);
      let r = -1, n = 1 / 0;
      for (let c = 1; c <= 3 && r < 0; c++) for (let d = -c; d <= c; d++) for (let h = -c; h <= c; h++) {
        if (Math.max(Math.abs(h), Math.abs(d)) !== c) continue;
        const u = o + h, f = s + d;
        if (u < 0 || f < 0 || u >= t || f >= t) continue;
        const m = f * t + u;
        if (i[m] || this.bAt[m]) continue;
        const g = u * ie + 128 - this.x[a], p = f * ie + 128 - this.z[a], v = g * g + p * p;
        v < n && (n = v, r = m);
      }
      r >= 0 && this.goPoint(a, r % t * ie + 128, Math.floor(r / t) * ie + 128);
    }
  }
  nearestFree(t, a, o) {
    const s = o === void 0 ? this.blocked : this.bloqueioDe(o);
    for (const [i, r] of gi) {
      const n = t + i, c = a + r;
      if (n >= 0 && c >= 0 && n < this.size && c < this.size && !s[c * this.size + n] && !this.ehMuro(c * this.size + n)) return c * this.size + n;
    }
    return -1;
  }
  /** A* até qualquer tile do retângulo [gx0..gx1]×[gz0..gz1]; devolve a lista de tiles (sem o inicial) ou null */
  findPath(t, a, o, s, i, r = 16e3, n = this.blocked, c = !0) {
    const d = this.size, h = ++this.aId, u = this.aG, f = this.aFrom, m = this.aStamp, g = this.aClosed, p = this.aHeap;
    this.lastPartial = !1;
    const v = (q, R) => {
      const Z = Math.max(a - q, 0, q - s), ee = Math.max(o - R, 0, R - i);
      return 15 * Math.max(Z, ee) + 6 * Math.min(Z, ee);
    }, k = t % d, M = (t - k) / d;
    if (k >= a && k <= s && M >= o && M <= i) return [];
    let y = 0;
    const T = (q) => {
      let R = y++;
      for (p[R] = q; R > 0; ) {
        const Z = R - 1 >> 1;
        if (p[Z] <= p[R]) break;
        const ee = p[Z];
        p[Z] = p[R], p[R] = ee, R = Z;
      }
    }, z = () => {
      const q = p[0];
      p[0] = p[--y];
      let R = 0;
      for (; ; ) {
        const Z = R * 2 + 1, ee = Z + 1;
        let U = R;
        if (Z < y && p[Z] < p[U] && (U = Z), ee < y && p[ee] < p[U] && (U = ee), U === R) break;
        const se = p[U];
        p[U] = p[R], p[R] = se, R = U;
      }
      return q;
    };
    m[t] = h, u[t] = 0, f[t] = -1, T(v(k, M) * 65536 + t);
    let C = t, A = v(k, M), S = -1, $ = 0;
    if (this.nodesTick > 6e4)
      return this.overBudget = !0, this.lastPartial = !0, null;
    for (; y > 0 && $ < r; ) {
      const q = z(), R = q % 65536;
      if (g[R] === h) continue;
      g[R] = h, $++;
      const Z = R % d, ee = (R - Z) / d, U = v(Z, ee), se = this.ehMuro(R);
      if (U === 0 && !se) {
        S = R;
        break;
      }
      U < A && !se && (A = U, C = R);
      for (let w = 0; w < 8; w++) {
        const B = Z + Lr[w], W = ee + Gr[w];
        if (B < 0 || W < 0 || B >= d || W >= d) continue;
        const j = W * d + B;
        if (n[j] || g[j] === h || w >= 4 && (n[ee * d + B] || n[W * d + Z])) continue;
        const ae = u[R] + il[w];
        (m[j] !== h || ae < u[j]) && (m[j] = h, u[j] = ae, f[j] = R, T((ae + v(B, W)) * 65536 + j));
      }
    }
    this.lastPartial = S < 0, this.nodesTick += $;
    const P = S >= 0 ? S : C;
    if (P === t) return S >= 0 ? [] : null;
    const E = [];
    for (let q = P; q !== t && q >= 0; q = f[q]) E.push(q);
    if (E.reverse(), !c) return E;
    const O = [];
    let I = t;
    for (let q = 0; q < E.length; ) {
      let R = Math.min(E.length - 1, q + 12);
      for (; R > q && !this.clear(I, E[R], n); ) R--;
      O.push(E[R]), I = E[R], q = R + 1;
    }
    return O;
  }
  clear(t, a, o) {
    const s = this.size;
    let i = t % s, r = (t - i) / s;
    const n = a % s, c = (a - n) / s, d = Math.abs(n - i), h = Math.abs(c - r), u = i < n ? 1 : -1, f = r < c ? 1 : -1;
    let m = d - h;
    for (let g = 0; g < 64; g++) {
      if (o[r * s + i]) return !1;
      if (i === n && r === c) return !0;
      const p = 2 * m;
      if (p > -h && p < d && (o[r * s + i + u] || o[(r + f) * s + i]))
        return !1;
      p > -h && (m -= h, i += u), p < d && (m += d, r += f);
    }
    return !1;
  }
  /** manda uma unidade até perto de um retângulo de tiles (alvo) ou de um ponto */
  goTo(t, a, o, s, i, r, n, c = 16e3) {
    const d = (this.z[t] >> 8) * this.size + (this.x[t] >> 8), h = this.size, u = this.bloqueioDe(this.owner[t]);
    let f = !1;
    for (let k = Math.max(0, o); k <= Math.min(h - 1, i) && !f; k++) for (let M = Math.max(0, a); M <= Math.min(h - 1, s); M++) if (!u[k * h + M]) {
      f = !0;
      break;
    }
    if (!f)
      return this.lastPartial = !0, this.state[t] = ft, !1;
    const m = this.findPath(d, a, o, s, i, c, u);
    if (this.field[t] = null, !m)
      return this.state[t] = ft, !1;
    this.path[t] = m, this.pathI[t] = 0;
    const g = m.length ? m[m.length - 1] : d, p = g % this.size, v = (g - p) / this.size;
    return this.slotX[t] = r ?? p * ie + 128, this.slotZ[t] = n ?? v * ie + 128, this.state[t] = Mt, this.stuck[t] = 0, this.best[t] = 2147483647, !0;
  }
  /** campo de fluxo completo até um tile, guardado e reaproveitado por 1 minuto (destinos longe) */
  flowTo(t, a) {
    const o = t * 8 + this.iBloq(a), s = this.flowCache.get(o);
    if (s && this.tick - s.t < 600) return s.f;
    const i = this.buildFlow(t, [], a);
    if (this.flowCache.set(o, { f: i, t: this.tick }), this.flowCache.size > 12) {
      let r = -1, n = 1 / 0;
      for (const [c, d] of this.flowCache) d.t < n && (n = d.t, r = c);
      this.flowCache.delete(r);
    }
    return i;
  }
  /** vai longe seguindo o campo de fluxo (sem A*) */
  goFar(t, a, o) {
    const s = this.nearestFree(Math.min(this.size - 1, Math.max(0, a >> 8)), Math.min(this.size - 1, Math.max(0, o >> 8)), this.owner[t]);
    if (s < 0) return !1;
    const i = this.flowTo(s, this.owner[t]);
    if (i.dist[(this.z[t] >> 8) * this.size + (this.x[t] >> 8)] === vu) {
      const r = s % this.size, n = (s - r) / this.size;
      return this.goTo(t, r, n, r, n, void 0, void 0, 4e3);
    }
    return this.field[t] = i, this.path[t] = null, this.lastPartial = !1, this.slotX[t] = s % this.size * ie + 128, this.slotZ[t] = Math.floor(s / this.size) * ie + 128, this.state[t] = Mt, this.stuck[t] = 0, this.best[t] = 2147483647, !0;
  }
  far(t, a, o) {
    const s = a - this.x[t], i = o - this.z[t];
    return s * s + i * i > (22 * ie) ** 2;
  }
  goNear(t, a, o) {
    if (!o && this.far(t, this.x[a], this.z[a])) return this.goFar(t, this.x[a], this.z[a]);
    if (o) {
      const r = a % this.size, n = (a - r) / this.size;
      return this.goTo(t, r - 1, n - 1, r + 1, n + 1, void 0, void 0, 6e3);
    }
    if (this.kind[a] >= Se) {
      const [r, n, c] = this.footprint(a);
      if (this.bdef(a).walk) {
        const d = c >> 1;
        return this.goTo(t, r + d, n + d, r + d, n + d, this.x[a], this.z[a], 8e3);
      }
      return this.goTo(t, r - 1, n - 1, r + c, n + c, void 0, void 0, 8e3);
    }
    const s = this.x[a] >> 8, i = this.z[a] >> 8;
    return this.goTo(t, s - 1, i - 1, s + 1, i + 1, this.x[a], this.z[a], 3e3);
  }
  goPoint(t, a, o) {
    if (this.far(t, a, o)) {
      this.goFar(t, a, o);
      return;
    }
    const s = this.owner[t], i = this.nearestFree(Math.min(this.size - 1, Math.max(0, a >> 8)), Math.min(this.size - 1, Math.max(0, o >> 8)), s);
    if (i < 0) return;
    const r = i % this.size, n = (i - r) / this.size, c = !this.bloqueioDe(s)[(o >> 8) * this.size + (a >> 8)];
    this.goTo(t, r, n, r, n, c ? a : r * ie + 128, c ? o : n * ie + 128);
  }
  // ── comandos ──
  /** ordem para o próximo passo. ext: veio de fora da simulação (quem joga, ou o amigo pela rede); as da IA não */
  issue(t, a = !1) {
    this.pending.push({ ...t, ..."ids" in t ? { ids: t.ids.slice() } : {}, at: this.tick + 1, seq: this.seq++, ext: a ? 1 : 0 });
  }
  /** jogo com amigo (convidado): a ordem de fora que o anfitrião aplicou no passo `at` (chegam na ordem em que ele aplicou) */
  schedule(t, a) {
    this.pending.push({ ...t, ..."ids" in t ? { ids: t.ids.slice() } : {}, at: a, seq: this.seq++, ext: 1 });
  }
  /** as ordens de fora que ainda não foram aplicadas (quando o anfitrião recarrega o jogo para o amigo entrar) */
  takePendingExt() {
    const t = this.pending.filter((a) => a.ext);
    return this.pending = this.pending.filter((a) => !a.ext), t.map(({ at: a, seq: o, ext: s, ...i }) => i);
  }
  own(t) {
    return t.ids.filter((a) => this.isUnit(a) && this.owner[a] === t.player);
  }
  apply(t) {
    const a = this.players[t.player];
    if (!(!a || a.defeated)) {
      if ("ids" in t) {
        const o = t.ext === 1;
        for (const s of t.ids) this.isUnit(s) && this.owner[s] === t.player && (this.alvo2[s] = -1, o && (this.firme[s] = this.tick + _p));
      }
      switch (t.type) {
        case "move":
        case "amove": {
          const o = this.own(t);
          for (const s of o)
            this.task[s] = t.type === "amove" ? Oi : mt, this.amx[s] = t.x, this.amz[s] = t.z, this.rallyX[s] = t.type === "amove" ? t.x : -1, this.rallyZ[s] = t.type === "amove" ? t.z : -1, this.tgt[s] = -1, this.aggro[s] = 0, this.fails[s] = 0;
          this.orderMove(o, t.x, t.z);
          break;
        }
        case "stop":
          for (const o of this.own(t))
            this.task[o] = mt, this.state[o] = ft, this.path[o] = null, this.field[o] = null, this.foodMode[o] = 0;
          break;
        case "food":
          for (const o of this.own(t)) this.kind[o] === Ce.villager && (this.foodMode[o] = t.on ? 2 : 0);
          break;
        case "testudo":
          for (const o of this.own(t)) L[this.kind[o]].testudo && (this.testudo[o] = t.on ? 1 : 0);
          break;
        // M4: só quem tem a tartaruga (o legionário)
        case "disband": {
          const o = this.own(t);
          if (!o.length) return;
          for (const s of o)
            this.events.push({ t: "death", x: this.x[s], z: this.z[s], kind: this.kind[s], owner: this.owner[s] }), this.remove(s);
          v1(this, t.player, o.length), this.events.push({ t: "msg", player: t.player, key: "dispensadas." + o.length });
          break;
        }
        // 2 = acabou de ligar: as regras escolhem a comida já no próximo passo
        case "gather": {
          if (t.k < 0 || t.k >= this.size * this.size || !this.map.tree[t.k] && !this.resKind[t.k] || this.resKind[t.k] === Sa && a.era < 2 || this.resKind[t.k] === ta && a.era < rt) return;
          const o = this.resKind[t.k] === na;
          for (const s of this.own(t)) this.kind[s] === Ce.villager && (this.task[s] = St, this.tgt[s] = t.k, this.tgtTile[s] = 1, this.phase[s] = eo, this.fails[s] = 0, o || (this.foodMode[s] = 0), this.goNear(s, t.k, !0));
          break;
        }
        case "work":
        case "attack": {
          const o = t.target;
          if (!this.alive[o]) return;
          for (const s of this.own(t)) {
            const i = this.kind[s] === Ce.villager;
            if (this.kind[o] >= Se && this.owner[o] === t.player) {
              if (!i) continue;
              this.done[o] ? this.bdef(o).key === "farm" ? (this.task[s] = St, this.tgt[s] = o, this.tgtTile[s] = 0, this.phase[s] = eo, this.goNear(s, o, !1)) : this.bdef(o).drop && this.carry[s] > 0 && (this.task[s] = St, this.phase[s] = $r, this.tgt[s] = -1, this.goNear(s, o, !1)) : (this.task[s] = It, this.tgt[s] = o, this.tgtTile[s] = 0, this.goNear(s, o, !1));
              continue;
            }
            if (this.kind[o] === Ne) {
              i && (this.task[s] = St, this.tgt[s] = o, this.tgtTile[s] = 0, this.phase[s] = eo, this.goNear(s, o, !1));
              continue;
            }
            L[this.kind[s]].siege && this.kind[o] < Se || (this.owner[o] === tt || this.hostile(t.player, this.owner[o])) && (this.task[s] = nt, this.tgt[s] = o, this.tgtTile[s] = 0, this.goNear(s, o, !1));
          }
          break;
        }
        case "build": {
          const o = this.own(t).filter((n) => this.kind[n] === Ce.villager), s = xe[et[t.key]];
          if (!o.length || !s?.buildable || s.era > a.era) return;
          const i = Ji(s, a.civ, a.era);
          if (!this.canAfford(t.player, i) || !this.canPlace(t.player, t.key, t.tx, t.tz) || s.maravilha && this.temMaravilha(t.player)) return;
          this.pay(t.player, i);
          const r = this.spawnBuilding(t.player, t.key, t.tx, t.tz, !1);
          for (const n of o)
            this.task[n] = It, this.tgt[n] = r, this.tgtTile[n] = 0, this.goNear(n, r, !1);
          break;
        }
        case "train": {
          const o = t.building;
          if (!this.isBuilding(o) || this.owner[o] !== t.player || !this.done[o] || !Kc(this.bdef(o), a.era, a.civ).includes(t.key) || this.queue[o].length >= 5) return;
          const i = L[Ce[t.key]];
          if (!this.canAfford(t.player, i.cost) || i.max && this.quantos(t.player, Ce[t.key]) >= i.max) return;
          this.pay(t.player, i.cost), this.queue[o].push(Ce[t.key]);
          break;
        }
        case "cancel": {
          const o = t.building;
          if (!this.isBuilding(o) || this.owner[o] !== t.player || !this.queue[o].length) return;
          const s = this.queue[o].pop();
          this.refund(t.player, s >= ba ? No[s - ba].cost : L[s].cost), this.queue[o].length || (this.work[o] = 0);
          break;
        }
        case "ageup": {
          const o = t.building, s = Xa[a.era];
          if (!s || a.era >= Vc || a.aging || !this.isBuilding(o) || this.owner[o] !== t.player || this.bdef(o).key !== "center" || this.eraBuildingTypes(t.player) < 2 || !this.canAfford(t.player, s.cost)) return;
          this.pay(t.player, s.cost), a.aging = s.time * 10, a.agingB = o;
          break;
        }
        case "rally":
          this.isBuilding(t.building) && this.owner[t.building] === t.player && (this.rallyX[t.building] = t.x, this.rallyZ[t.building] = t.z);
          break;
        case "research": {
          const o = t.building, s = $n[t.key], i = No[s];
          if (!i || !this.isBuilding(o) || this.owner[o] !== t.player || !this.done[o] || !(this.bdef(o).research ?? []).includes(t.key) || a.era < 2 || this.hasTech(t.player, t.key) || this.techQueued(t.player, s) || i.needs && !this.hasTech(t.player, i.needs) || this.queue[o].length >= 5 || !this.canAfford(t.player, i.cost)) return;
          this.pay(t.player, i.cost), this.queue[o].push(ba + s);
          break;
        }
        case "trade": {
          const o = t.building;
          if (!this.isBuilding(o) || this.owner[o] !== t.player || !this.done[o] || !this.bdef(o).market || t.give === t.get || !Fs.includes(t.give) || !Fs.includes(t.get) || (t.give === "coins" || t.get === "coins") && a.era < rt || a.res[t.give] < $s.give * 100) return;
          a.res[t.give] -= $s.give * 100, a.res[t.get] += this.troca(o, t.player) * 100;
          break;
        }
        case "ia":
          a.ai = !0;
          break;
        // M6: o computador assume (a IA continua de onde a tribo estava)
        case "road": {
          const o = xe[et.road], s = this.own(t).filter((r) => this.kind[r] === Ce.villager);
          if (o.era > a.era || !s.length || !this.canAfford(t.player, Ji(o, a.civ, a.era))) return;
          const i = [];
          for (const r of t.tiles.slice(0, Ja)) {
            const n = r % this.size, c = (r - n) / this.size;
            if (r < 0 || r >= this.size * this.size || !this.canPlace(t.player, "road", n, c)) continue;
            const d = this.spawnBuilding(t.player, "road", n, c, !1);
            this.aPagar[d] = 1, i.push(d);
          }
          if (!i.length) return;
          for (const r of s)
            this.task[r] = It, this.tgt[r] = i[0], this.tgtTile[r] = 0, this.goNear(r, i[0], !1);
          break;
        }
        case "wall": {
          const o = this.muroDaEra(a.era), s = this.own(t).filter((n) => this.kind[n] === Ce.villager);
          if (!o || !s.length) return;
          const i = xe[et[o]], r = [];
          if (!this.canAfford(t.player, Ji(i, a.civ, a.era))) return;
          for (const n of t.tiles.slice(0, Ja)) {
            const c = n % this.size, d = (n - c) / this.size;
            if (n < 0 || n >= this.size * this.size || !this.canPlace(t.player, o, c, d)) continue;
            const h = this.spawnBuilding(t.player, o, c, d, !1);
            this.aPagar[h] = 1, r.push(h);
          }
          if (!r.length) return;
          for (const n of s)
            this.task[n] = It, this.tgt[n] = r[0], this.tgtTile[n] = 0, this.goNear(n, r[0], !1);
          break;
        }
      }
    }
  }
  orderMove(t, a, o) {
    if (!t.length) return;
    const s = this.owner[t[0]], i = this.bloqueioDe(s), r = this.size, n = this.nearestFree(Math.min(r - 1, Math.max(0, a >> 8)), Math.min(r - 1, Math.max(0, o >> 8)), s);
    if (n < 0) return;
    if (t.length === 1) {
      this.goPoint(t[0], a, o);
      return;
    }
    const c = i[(o >> 8) * r + (a >> 8)], d = c ? n % r * ie + 128 : a, h = c ? Math.floor(n / r) * ie + 128 : o;
    t.sort((m, g) => {
      const p = (this.x[m] - d) ** 2 + (this.z[m] - h) ** 2, v = (this.x[g] - d) ** 2 + (this.z[g] - h) ** 2;
      return p - v || m - g;
    });
    const u = this.buildFlow(n, t, s);
    let f = 0;
    for (const m of t) {
      let g = d, p = h;
      for (; f < gi.length; ) {
        const [v, k] = gi[f++], M = d + v * 218, y = h + k * 218;
        if (!this.blockedAt(M, y, s) && !this.ehMuro((y >> 8) * r + (M >> 8))) {
          g = M, p = y;
          break;
        }
      }
      this.slotX[m] = g, this.slotZ[m] = p, this.state[m] = Mt, this.field[m] = u, this.path[m] = null, this.stuck[m] = 0, this.best[m] = 2147483647;
    }
  }
  buildFlow(t, a, o) {
    const s = this.size, i = s * s, r = new Dp(t, i), n = r.dist, c = this.bloqueioDe(o), d = /* @__PURE__ */ new Set();
    for (const p of a) d.add((this.z[p] >> 8) * s + (this.x[p] >> 8));
    const h = this.aHeap;
    let u = 0;
    const f = (p) => {
      let v = u++;
      for (h[v] = p; v > 0; ) {
        const k = v - 1 >> 1;
        if (h[k] <= h[v]) break;
        const M = h[k];
        h[k] = h[v], h[v] = M, v = k;
      }
    }, m = () => {
      const p = h[0];
      h[0] = h[--u];
      let v = 0;
      for (; ; ) {
        const k = v * 2 + 1, M = k + 1;
        let y = v;
        if (k < u && h[k] < h[y] && (y = k), M < u && h[M] < h[y] && (y = M), y === v) break;
        const T = h[y];
        h[y] = h[v], h[v] = T, v = y;
      }
      return p;
    };
    n[t] = 0, f(t);
    let g = a.length ? d.size : -1;
    for (; u > 0; ) {
      const p = m(), v = p % 65536, k = (p - v) / 65536;
      if (k > n[v]) continue;
      if (g > 0 && d.has(v) && (d.delete(v), --g <= 0 && k > 400))
        break;
      const M = v % s, y = (v - M) / s;
      for (let T = 0; T < 8; T++) {
        const z = M + Lr[T], C = y + Gr[T];
        if (z < 0 || C < 0 || z >= s || C >= s) continue;
        const A = C * s + z;
        if (c[A] || T >= 4 && (c[y * s + z] || c[C * s + M])) continue;
        const S = k + il[T];
        S < n[A] && (n[A] = S, f(S * 65536 + A));
      }
    }
    return r;
  }
  // ── passo ──
  step() {
    if (this.outcome !== "playing" && this.players.every((t) => !t.ai || t.defeated), this.px.set(this.x), this.pz.set(this.z), this.nodesTick = 0, this.overBudget = !1, this.pending.length) {
      const t = this.pending.filter((a) => a.at <= this.tick).sort((a, o) => o.ext - a.ext || a.seq - o.seq);
      this.pending = this.pending.filter((a) => a.at > this.tick);
      for (const a of t) this.apply(a);
      if (this.onApplied) {
        const a = t.filter((o) => o.ext);
        a.length && this.onApplied(this.tick, a);
      }
    }
    this.buildHash(), Mp(this), k1(this), this.saiDoMuro(), this.moveUnits(), this.separate(), this.tick % 2 === 0 && this.updateFog(), this.tick++;
  }
  speedOf(t) {
    const a = L[this.kind[t]];
    let o = Math.round((this.fast[t] && a.animal ? a.animal.run : a.speed) * ie / 10);
    return this.atleta(t) && (o = Math.round(o * Wm / 100)), this.testudo[t] ? Math.round(o * 55 / 100) : o;
  }
  /** D50: tropa a pé de uma tribo da Grécia, da Era IV em diante (anda 10% mais depressa) */
  atleta(t) {
    const a = L[this.kind[t]].cls;
    if (a !== "infantry" && a !== "spear" && a !== "ranged") return !1;
    const o = this.players[this.owner[t]];
    return !!o && o.civ === "grecia" && o.era >= rt;
  }
  /** D50: a falange fechada: tropa de falange parada ou brigando, com outra da mesma tribo a até FALANGE_R (leva metade do
   *  dano dos golpes de perto). Vale a lista do começo do passo (rules.ts, falanges) */
  emFalange(t) {
    if (!L[this.kind[t]].falange || this.state[t] === Mt) return !1;
    const a = this.falanges[this.owner[t]];
    if (!a || a.length < 6) return !1;
    const o = Math.round(Vm * ie), s = o * o;
    for (let i = 0; i < a.length; i += 3) {
      if (a[i + 2] === t) continue;
      const r = this.x[t] - a[i], n = this.z[t] - a[i + 1];
      if (r * r + n * n <= s) return !0;
    }
    return !1;
  }
  moveUnits() {
    const t = this.size;
    for (let a = 0; a < this.top; a++) {
      if (!this.alive[a] || this.state[a] !== Mt || this.kind[a] >= Ne) continue;
      const o = this.x[a], s = this.z[a], i = this.owner[a], r = this.bloqueioDe(i);
      let n = this.speedOf(a);
      this.estrada[(s >> 8) * t + (o >> 8)] && (n += n >> 1);
      let c = this.slotX[a], d = this.slotZ[a];
      const h = this.path[a];
      if (h && this.pathI[a] < h.length) {
        const C = h[this.pathI[a]], A = C % t * ie + 128, S = Math.floor(C / t) * ie + 128;
        Math.abs(A - o) + Math.abs(S - s) < 110 && this.pathI[a] < h.length - 1 && this.pathI[a]++, (this.pathI[a] < h.length - 1 || Math.abs(A - o) + Math.abs(S - s) >= 110) && (c = A, d = S), this.pathI[a] === h.length - 1 && Math.abs(A - o) + Math.abs(S - s) < 110 && (this.path[a] = null, c = this.slotX[a], d = this.slotZ[a]);
      }
      const u = this.slotX[a] - o, f = this.slotZ[a] - s, m = u * u + f * f;
      if (!this.path[a] && m <= n * n) {
        this.x[a] = this.slotX[a], this.z[a] = this.slotZ[a], this.state[a] = ft, this.field[a] = null;
        continue;
      }
      const g = this.field[a];
      if (g && !this.path[a] && m > 640 * 640) {
        const C = o >> 8, A = s >> 8, S = A * t + C;
        let $ = g.dist[S], P = -1, E = -1;
        for (let O = 0; O < 8; O++) {
          const I = C + Lr[O], q = A + Gr[O];
          if (I < 0 || q < 0 || I >= t || q >= t) continue;
          const R = q * t + I;
          r[R] || O >= 4 && (r[A * t + I] || r[q * t + C]) || g.dist[R] < $ && ($ = g.dist[R], P = I, E = q);
        }
        P >= 0 && (c = P * ie + 128, d = E * ie + 128);
      }
      const p = c - o, v = d - s, k = Io(p * p + v * v);
      if (k === 0) {
        this.state[a] = ft;
        continue;
      }
      const M = Math.min(n, k);
      let y = o + Fa(p * M, k), T = s + Fa(v * M, k);
      (this.blockedAt(y, T, i) || this.quina(o, s, y, T, i)) && (this.blockedAt(y, s, i) ? this.blockedAt(o, T, i) ? (y = o, T = s) : y = o : T = s), this.x[a] = y, this.z[a] = T;
      const z = Math.abs(u) + Math.abs(f);
      z + 24 < this.best[a] ? (this.best[a] = z, this.stuck[a] = 0) : this.stuck[a] = Math.min(255, this.stuck[a] + 1), (this.stuck[a] > 30 || this.stuck[a] > 10 && z < 3 * ie && !this.path[a]) && (this.state[a] = ft, this.field[a] = null, this.path[a] = null);
    }
  }
  buildHash() {
    const t = this.hs, a = this.hashHead, o = this.hashNext;
    a.fill(-1);
    for (let s = 0; s < this.top; s++) {
      if (!this.alive[s] || this.kind[s] >= Ne) continue;
      const i = Math.min(t - 1, Math.max(0, this.z[s] >> 9)) * t + Math.min(t - 1, Math.max(0, this.x[s] >> 9));
      o[s] = a[i], a[i] = s;
    }
  }
  /** chama fn para cada unidade a até r tiles de (x, z) (usa a grade do tick) */
  near(t, a, o, s) {
    const i = this.hs, r = Math.max(0, (t >> 9) - Math.ceil(o / 2)), n = Math.min(i - 1, (t >> 9) + Math.ceil(o / 2)), c = Math.max(0, (a >> 9) - Math.ceil(o / 2)), d = Math.min(i - 1, (a >> 9) + Math.ceil(o / 2)), h = o * ie * (o * ie);
    for (let u = c; u <= d; u++) for (let f = r; f <= n; f++) for (let m = this.hashHead[u * i + f]; m !== -1; m = this.hashNext[m]) {
      const g = this.x[m] - t, p = this.z[m] - a;
      g * g + p * p <= h && this.alive[m] && s(m);
    }
  }
  separate() {
    const t = this.hs, a = this.hashHead, o = this.hashNext;
    this.buildHash();
    for (let s = 0; s < this.top; s++)
      this.pushX[s] = 0, this.pushZ[s] = 0;
    for (let s = 0; s < this.top; s++) {
      if (!this.isUnit(s)) continue;
      const i = Math.round(L[this.kind[s]].radius * ie), r = this.x[s] >> 9, n = this.z[s] >> 9;
      for (let c = -1; c <= 1; c++) for (let d = -1; d <= 1; d++) {
        const h = r + d, u = n + c;
        if (!(h < 0 || u < 0 || h >= t || u >= t))
          for (let f = a[u * t + h]; f !== -1; f = o[f]) {
            if (f <= s || !this.isUnit(f)) continue;
            const m = Math.round(L[this.kind[f]].radius * ie), g = i + m;
            let p = this.x[f] - this.x[s], v = this.z[f] - this.z[s];
            if (p >= g || p <= -g || v >= g || v <= -g) continue;
            let k = p * p + v * v;
            if (k >= g * g) continue;
            k === 0 && (p = 1 + s % 3, v = 1 + f % 3, k = p * p + v * v);
            const M = Io(k) || 1, y = g - M >> 1, T = Fa(p * y, M), z = Fa(v * y, M), C = this.state[s] === Mt ? 1 : 2, A = this.state[f] === Mt ? 1 : 2;
            this.pushX[s] -= Fa(T * C, 2), this.pushZ[s] -= Fa(z * C, 2), this.pushX[f] += Fa(T * A, 2), this.pushZ[f] += Fa(z * A, 2);
          }
      }
    }
    for (let s = 0; s < this.top; s++) {
      if (!this.pushX[s] && !this.pushZ[s]) continue;
      const i = this.x[s] + this.pushX[s], r = this.z[s] + this.pushZ[s], n = this.owner[s];
      !this.blockedAt(i, r, n) && !this.quina(this.x[s], this.z[s], i, r, n) ? (this.x[s] = i, this.z[s] = r) : this.blockedAt(i, this.z[s], n) ? this.blockedAt(this.x[s], r, n) || (this.z[s] = r) : this.x[s] = i;
    }
  }
  /** o passo de (x0, z0) a (x1, z1) cruza na diagonal a quina entre dois tiles bloqueados? D41: o empurrão entre quem se
   *  aperta numa árvore passava gente na diagonal, por entre duas pedras que se tocam pela quina, para dentro de um buraco
   *  fechado, e ela nunca mais saía de lá. Os caminhos já não cortam essas quinas; o passo também não corta */
  quina(t, a, o, s, i) {
    return t >> 8 === o >> 8 || a >> 8 === s >> 8 ? !1 : this.blockedAt(o, a, i) && this.blockedAt(t, s, i);
  }
  updateFog() {
    const t = this.size;
    for (let s = 0; s < this.players.length; s++) {
      const i = this.vis[s], r = this.explored[s];
      i.fill(0);
      for (let n = 0; n < this.top; n++) {
        if (!this.alive[n] || this.owner[n] !== s || this.kind[n] === Ne) continue;
        const c = this.kind[n] >= Se ? this.bdef(n).sight : L[this.kind[n]].sight, d = Lp(c), h = this.x[n] >> 8, u = this.z[n] >> 8;
        for (let f = 0; f < d.length; f += 2) {
          const m = h + d[f], g = u + d[f + 1];
          if (m < 0 || g < 0 || m >= t || g >= t) continue;
          const p = g * t + m;
          i[p] = 1, r[p] = 1;
        }
      }
    }
    const a = this.times;
    if (!a) return;
    const o = t * t;
    for (let s = 0; s < a.length; s++) for (let i = s + 1; i < a.length; i++) if (a[s] === a[i]) {
      const r = this.vis[s], n = this.vis[i], c = this.explored[s], d = this.explored[i];
      for (let h = 0; h < o; h++)
        r[h] !== n[h] && (r[h] = n[h] = 1), c[h] !== d[h] && (c[h] = d[h] = 1);
    }
  }
  /** calendário: mês 0 = março */
  get month() {
    return Math.floor(this.tick / At) % 12;
  }
  get season() {
    return Math.floor(this.month / 3);
  }
  get year() {
    return Math.floor(this.tick / (At * 12)) + 1;
  }
  drain() {
    const t = this.events;
    return this.events = [], t;
  }
  hash() {
    let t = 2166136261;
    const a = (o) => {
      for (let s = 0; s < 32; s += 8)
        t ^= o >>> s & 255, t = Math.imul(t, 16777619);
    };
    a(this.tick);
    for (let o = 0; o < this.top; o++) this.alive[o] && (a(o), a(this.kind[o]), a(this.owner[o]), a(this.x[o]), a(this.z[o]), a(this.hp[o]), a(this.task[o]), a(this.carry[o]));
    for (const o of this.players) for (const s of Cs) a(o.res[s]);
    return t >>> 0;
  }
}
function Ot(e, t) {
  try {
    window.QG?.evento?.(e, t);
  } catch {
  }
}
const nl = /* @__PURE__ */ new Set();
function ss(e, t) {
  const a = e + JSON.stringify(t);
  nl.has(a) || (nl.add(a), Ot(e, t));
}
function Gp(e) {
  return e < 12 ? 10 : e < 25 ? 20 : e < 35 ? 30 : e < 50 ? 45 : 60;
}
const jp = ["facil", "normal", "dificil"], Hp = [5, 15, 30, 60, 90], Ta = (e) => new kt(e), vt = {
  uTime: { value: 0 },
  uFow: { value: null },
  uFowOn: { value: 1 },
  uWorld: { value: 256 },
  uSnow: { value: 0 },
  uSnowColor: { value: Ta("#f4f7fa") },
  uGrassA: { value: Ta("#6fa84a") },
  uGrassB: { value: Ta("#93c25a") },
  uLeaf: { value: 1 },
  uLeafColor: { value: Ta("#6fae46") },
  uCrop: { value: 0.35 },
  uCropColor: { value: Ta("#86c457") },
  uFlower: { value: 1 },
  uFruit: { value: 1 },
  uShallow: { value: Ta("#5cb8b2") },
  uDeep: { value: Ta("#1f6079") },
  uCheia: { value: 0 },
  // D47: quanto a água do Nilo subiu na cheia (a água fica mais funda onde cobriu a margem)
  // D51, a Ática: o azul do mar (só na água funda além da costa) e a altura de onde a neve começa (no Lácio, de baixo)
  uSea: { value: Ta("#1d5f9e") },
  uSnowLine: { value: -100 }
}, bu = `
uniform float uTime; uniform float uLeaf; uniform float uCrop; uniform float uFlower; uniform float uFruit; uniform float uCheia;
varying vec3 vFowW;
#ifdef TERRAIN
attribute vec2 aGrass; varying vec2 vGrass;
#endif
#ifdef WATER
attribute float aDepth; varying float vDepth;
#endif
#ifdef SEA
uniform float uWorld;
#endif
#ifdef ROAD
attribute vec4 aCell;
#endif`, Up = `
uniform sampler2D uFow; uniform float uFowOn; uniform float uWorld; uniform float uTime;
uniform float uSnow; uniform vec3 uSnowColor; uniform vec3 uGrassA; uniform vec3 uGrassB; uniform vec3 uLeafColor; uniform vec3 uCropColor;
uniform vec3 uShallow; uniform vec3 uDeep; uniform vec3 uSea; uniform float uSnowLine;
varying vec3 vFowW;
#ifdef TERRAIN
varying vec2 vGrass;
#endif
#ifdef WATER
varying float vDepth;
#endif
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }`, yu = `
#ifdef CANOPY
  transformed *= mix(0.1, 1.0, uLeaf);
#endif
#ifdef CROP
  transformed.y *= max(uCrop, 0.02);
#endif
#ifdef FLOWER
  transformed *= uFlower;
#endif
#ifdef FRUIT
  transformed *= uFruit;
#endif
#ifdef WIND
  { vec3 ip = vec3(0.0);
  #ifdef USE_INSTANCING
    ip = instanceMatrix[3].xyz;
  #endif
    float ph = ip.x * 0.37 + ip.z * 0.23;
    float k = WIND_AMP * (WIND_BYH ? max(position.y, 0.0) : 1.0);
    transformed.x += sin(uTime * 1.7 + ph) * k; transformed.z += cos(uTime * 1.3 + ph * 1.3) * k * 0.6; }
#endif
#ifdef WATER
  { float onda = 0.06;
  #ifdef SEA
    // D51: o mar continua além da beira do mapa, liso: a onda some perto da beira, para a emenda não abrir
    onda *= smoothstep(0.0, 6.0, min(min(position.x, uWorld - position.x), min(position.z, uWorld - position.z)));
  #endif
    transformed.y += sin(position.x * 0.55 + uTime * 1.2) * onda + cos(position.z * 0.45 + uTime * 0.9) * onda; }
  vDepth = aDepth + uCheia;
#endif
#if defined( ROAD ) && defined( USE_INSTANCING )
  // estrada (M3): cada vértice vai para a altura do chão onde está; aCell traz as alturas dos 4 cantos do quadrado do
  // terreno (a mesma conta de heightAt, com a mesma diagonal); a escala em y da instância (obra subindo) não vale para o chão
  { vec4 wp = instanceMatrix * vec4(transformed, 1.0);
    vec2 c0 = floor(instanceMatrix[3].xz / HSTEP) * HSTEP, f = clamp((wp.xz - c0) / HSTEP, 0.0, 1.0);
    float h = f.x + f.y <= 1.0 ? aCell.x + (aCell.y - aCell.x) * f.x + (aCell.z - aCell.x) * f.y
                               : aCell.w + (aCell.z - aCell.w) * (1.0 - f.x) + (aCell.y - aCell.w) * (1.0 - f.y);
    transformed.y += h / max(length(instanceMatrix[1].xyz), 0.001); }
#endif`, Wp = `
  { vec4 w = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    w = instanceMatrix * w;
  #endif
    w = modelMatrix * w; vFowW = w.xyz; }
#ifdef TERRAIN
  vGrass = aGrass;
#endif`, Vp = `
#ifdef TERRAIN
  diffuseColor.rgb *= mix(vec3(1.0), mix(uGrassA, uGrassB, vGrass.y), vGrass.x);
#endif
#ifdef LEAF
  diffuseColor.rgb *= uLeafColor;
#endif
#ifdef GRASSTUFT
  diffuseColor.rgb *= mix(uGrassA, uGrassB, 0.45) * 1.08;
#endif
#ifdef CROPCOL
  diffuseColor.rgb *= uCropColor;
#endif
#ifdef WATER
  { float d = clamp(vDepth, 0.0, 3.0);
    diffuseColor.rgb = mix(uShallow, uDeep, smoothstep(0.1, 2.4, d));
    diffuseColor.a = mix(0.55, 0.92, smoothstep(0.0, 1.4, d));
  #ifdef SEA
    // D51: o mar (mais fundo que o rio e o lago) é de outro azul e não deixa ver o fundo
    { float m = smoothstep(2.7, 4.2, vDepth); diffuseColor.rgb = mix(diffuseColor.rgb, uSea, m); diffuseColor.a = mix(diffuseColor.a, 1.0, m); }
  #endif
    float foam = 1.0 - smoothstep(0.0, 0.32, d + (vn(vFowW.xz * 1.4 + uTime * 0.35) - 0.5) * 0.22);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.95, 0.94), foam * 0.85);
    diffuseColor.a = max(diffuseColor.a, foam * 0.9); }
#endif`, Kp = `
#ifndef NO_SNOW
  { vec3 wn = inverseTransformDirection(normal, viewMatrix);
    float up = smoothstep(0.42, 0.82, wn.y);
    float patchy = smoothstep(0.2, 0.62, vn(vFowW.xz * 0.33) * 0.55 + 0.45 * uSnow);
    float s = uSnow * up * patchy * SNOW_K * smoothstep(uSnowLine, uSnowLine + 2.2, vFowW.y);   // D51: na Ática, só no alto
  #ifdef TERRAIN
    s *= smoothstep(-0.2, 0.7, vFowW.y);
  #endif
    diffuseColor.rgb = mix(diffuseColor.rgb, uSnowColor, clamp(s, 0.0, 1.0)); }
#endif`, Xp = `
  { float cl = smoothstep(0.56, 0.86, vn(vFowW.xz * 0.017 + vec2(uTime * 0.011, uTime * 0.005)));
    gl_FragColor.rgb *= 1.0 - cl * 0.13;
    float f = texture2D(uFow, vFowW.xz / uWorld).r;
    float n = vn(vFowW.xz * 0.09 + uTime * 0.05);
    float vis = smoothstep(0.62, 0.93, f);
    float ex = smoothstep(0.07, 0.42, f + (n - 0.5) * 0.14);
    vec3 c = gl_FragColor.rgb;
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    vec3 exc = mix(vec3(l), c, 0.55) * 0.58 + vec3(0.010, 0.014, 0.022);
    vec3 un = c * 0.07 + vec3(0.016, 0.020, 0.030) * (0.8 + n * 0.5);
    gl_FragColor.rgb = mix(c, mix(mix(un, exc, ex), c, vis), uFowOn); }`;
function Sr(e, t = {}) {
  const a = { SNOW_K: "1.0", WIND_AMP: "0.0", WIND_BYH: "false", HSTEP: "2.0", ...t };
  return e.defines = Object.assign(e.defines || {}, a), e.onBeforeCompile = (o) => {
    for (const s in vt) o.uniforms[s] = vt[s];
    o.vertexShader = o.vertexShader.replace("#include <common>", `#include <common>
` + bu).replace("#include <begin_vertex>", `#include <begin_vertex>
` + yu).replace("#include <project_vertex>", `#include <project_vertex>
` + Wp), o.fragmentShader = o.fragmentShader.replace("#include <common>", `#include <common>
` + Up).replace("#include <color_fragment>", `#include <color_fragment>
` + Vp).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
` + Kp).replace("#include <opaque_fragment>", `#include <opaque_fragment>
` + Xp);
  }, e.customProgramCacheKey = () => JSON.stringify(a), e;
}
function dc(e) {
  const t = new gm({ depthPacking: vm });
  return t.defines = { WIND_AMP: "0.0", WIND_BYH: "false", ...e }, t.onBeforeCompile = (a) => {
    for (const o in vt) a.uniforms[o] = vt[o];
    a.vertexShader = a.vertexShader.replace("#include <common>", `#include <common>
` + bu).replace("#include <begin_vertex>", `#include <begin_vertex>
` + yu);
  }, t.customProgramCacheKey = () => "d" + JSON.stringify(e), t;
}
const lt = (e = {}, t = {}) => Sr(new Yi({ flatShading: !0, ...e }), t);
function Yp(e) {
  const t = e.hn - 1;
  e.hstep;
  const a = e.size, o = new ki(a, a, t, t).rotateX(-Math.PI / 2).translate(a / 2, 0, a / 2), s = o.attributes.position;
  for (let M = 0; M < s.count; M++) s.setY(M, e.heights[M]);
  const i = o.toNonIndexed(), r = i.attributes.position, n = r.count, c = new Float32Array(n * 3), d = new Float32Array(n * 2), h = e.tipo === "nilo", u = h ? { bed: [0.42, 0.38, 0.28], sand: [0.86, 0.74, 0.52], rock: [0.71, 0.56, 0.4], rock2: [0.79, 0.65, 0.47] } : e.tipo === "atica" ? { bed: [0.5, 0.47, 0.37], sand: [0.88, 0.81, 0.63], rock: [0.7, 0.68, 0.62], rock2: [0.82, 0.8, 0.74] } : { bed: [0.42, 0.4, 0.31], sand: [0.82, 0.74, 0.55], rock: [0.55, 0.53, 0.49], rock2: [0.64, 0.61, 0.55] }, f = (M) => new kt().setRGB(M[0], M[1], M[2], Fh), m = Object.fromEntries(Object.entries(u).map(([M, y]) => [M, f(y)])), g = new We(), p = new We(), v = new We();
  for (let M = 0; M < n; M += 3) {
    g.fromBufferAttribute(r, M), p.fromBufferAttribute(r, M + 1), v.fromBufferAttribute(r, M + 2);
    const y = (g.x + p.x + v.x) / 3, T = (g.y + p.y + v.y) / 3, z = (g.z + p.z + v.z) / 3, C = Math.min(a - 1, Math.max(0, Math.floor(y))), A = Math.min(a - 1, Math.max(0, Math.floor(z))), S = e.terrain[A * a + C], $ = Math.abs(new We().subVectors(v, p).cross(new We().subVectors(g, p)).normalize().y), P = 0.93 + (M * 2654435761 >>> 0) / 4294967296 * 0.14, E = jt(y * 0.045, z * 0.045, 5, 2);
    let O = null, I = 0;
    if (T < -0.45) O = m.bed;
    else if (S === To || S === ns || S === Oo || T < 0.5) O = m.sand;
    else if (S === uo || $ < 0.66) O = T > 6 ? m.rock2 : m.rock;
    else if (S === La && T > i0 - 0.3) O = m.rock2;
    else if (h && S === La) O = m.sand;
    else {
      I = 1;
      const q = 0.86 + E * 0.3 - Math.min(1, Math.max(0, (T - 4) / 12)) * 0.08;
      O = new kt(q, q, q);
    }
    for (let q = 0; q < 3; q++) {
      const R = (M + q) * 3;
      c[R] = O.r * P, c[R + 1] = O.g * P, c[R + 2] = O.b * P, d[(M + q) * 2] = I, d[(M + q) * 2 + 1] = E;
    }
  }
  i.setAttribute("color", new ja(c, 3)), i.setAttribute("aGrass", new ja(d, 2)), i.computeVertexNormals();
  const k = new ho(i, lt({ vertexColors: !0 }, { TERRAIN: "" }));
  return k.receiveShadow = !0, k.castShadow = !0, k;
}
function Jp(e) {
  const t = e.size, a = Math.round(t / 1.6), o = e.tipo === "atica", s = new ki(t, t, a, a).rotateX(-Math.PI / 2).translate(t / 2, 0, t / 2), i = s.attributes.position, r = new Float32Array(i.count);
  for (let d = 0; d < i.count; d++) r[d] = -Be(e, i.getX(d), i.getZ(d));
  s.setAttribute("aDepth", new ja(r, 1));
  const n = Sr(new Dc({ color: 16777215, specular: o ? 3888480 : 10475744, shininess: 70, flatShading: !0, transparent: !0, depthWrite: !1 }), o ? { WATER: "", NO_SNOW: "", SEA: "" } : { WATER: "", NO_SNOW: "" }), c = new ho(s, n);
  if (c.receiveShadow = !0, c.renderOrder = 2, o) {
    const d = t * 3, h = 6;
    for (const [u, f, m, g] of [[-d, -d, t + d, 0], [-d, t, t + d, t + d], [-d, 0, 0, t], [t, 0, t + d, t]]) {
      const p = new ki(m - u, g - f, 1, 1).rotateX(-Math.PI / 2).translate((u + m) / 2, 0, (f + g) / 2);
      p.setAttribute("aDepth", new ja(new Float32Array(p.attributes.position.count).fill(h), 1));
      const v = new ho(p, n);
      v.renderOrder = 2, c.add(v);
    }
  }
  return c;
}
const ct = Math.PI * 2, cl = new _h(), dl = new zi(), ll = new We(), hl = new We(), Jo = new We(), Ra = new kt();
function l(e = 0, t = 0, a = 0, o = 0, s = 1, i = 1, r = 1, n = 0, c = 0) {
  return cl.set(n, o, c, "YXZ"), dl.setFromEuler(cl), ll.set(e, t, a), hl.set(s, i, r), new ht().compose(ll, dl, hl);
}
function Zp() {
  const e = [
    -0.5,
    0,
    0.5,
    0.5,
    0,
    0.5,
    0,
    1,
    0.5,
    0.5,
    0,
    -0.5,
    -0.5,
    0,
    -0.5,
    0,
    1,
    -0.5,
    -0.5,
    0,
    0.5,
    0,
    1,
    0.5,
    0,
    1,
    -0.5,
    -0.5,
    0,
    0.5,
    0,
    1,
    -0.5,
    -0.5,
    0,
    -0.5,
    0.5,
    0,
    0.5,
    0.5,
    0,
    -0.5,
    0,
    1,
    -0.5,
    0.5,
    0,
    0.5,
    0,
    1,
    -0.5,
    0,
    1,
    0.5
  ], t = new Xo();
  return t.setAttribute("position", new ds(e, 3)), t;
}
const jr = {
  box: new Rt(1, 1, 1).translate(0, 0.5, 0),
  cyl5: new ra(0.5, 0.5, 1, 5).translate(0, 0.5, 0),
  cyl8: new ra(0.5, 0.5, 1, 8).translate(0, 0.5, 0),
  cyl12: new ra(0.5, 0.5, 1, 12).translate(0, 0.5, 0),
  cone4: new X0(0.5, 1, 4).translate(0, 0.5, 0),
  cone7: new X0(0.5, 1, 7).translate(0, 0.5, 0),
  ico: new Lc(0.5, 0),
  dode: new bm(0.5, 0),
  prism: Zp(),
  hemi: new Ai(0.5, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2)
  // meia esfera (cúpula), base em y = 0
}, es = {};
for (const e in jr) es[e] = jr[e].index ? jr[e].toNonIndexed() : jr[e];
const ul = /* @__PURE__ */ new Map();
function d0(e, t, a, o) {
  const s = [e, t, a, o].join("/");
  let i = ul.get(s);
  if (!i) {
    const r = new s0(), n = e / 2;
    r.moveTo(-n, 0), r.lineTo(-a, 0), r.lineTo(-a, o), r.absarc(0, o, a, Math.PI, 0, !0), r.lineTo(a, 0), r.lineTo(n, 0), r.lineTo(n, t), r.lineTo(-n, t), r.lineTo(-n, 0);
    const c = new Gc(r, { depth: 1, bevelEnabled: !1, curveSegments: 6 }).translate(0, 0, -0.5);
    i = c.index ? c.toNonIndexed() : c, ul.set(s, i);
  }
  return i;
}
class io {
  constructor(t = Math.random) {
    x(this, "pos", []);
    x(this, "col", []);
    this.rand = t;
  }
  add(t, a, o, s = 0.06) {
    const i = es[t], r = i.attributes.position;
    Ra.set(a);
    const n = 1 + (this.rand() - 0.5) * s;
    for (let c = 0; c < r.count; c++)
      Jo.fromBufferAttribute(r, c).applyMatrix4(o), this.pos.push(Jo.x, Jo.y, Jo.z), this.col.push(Ra.r * n, Ra.g * n, Ra.b * n);
    return this;
  }
  /** uma geometria qualquer (sem índice), como as peças de PRIM */
  addGeo(t, a, o, s = 0.06) {
    const i = t.attributes.position;
    Ra.set(a);
    const r = 1 + (this.rand() - 0.5) * s;
    for (let n = 0; n < i.count; n++)
      Jo.fromBufferAttribute(i, n).applyMatrix4(o), this.pos.push(Jo.x, Jo.y, Jo.z), this.col.push(Ra.r * r, Ra.g * r, Ra.b * r);
    return this;
  }
  /** polígono plano (convexo), em leque; vira para cima (+y) qualquer que seja a ordem dos pontos */
  poly(t, a, o = 0.06) {
    if (a.length < 3) return this;
    Ra.set(t);
    const s = 1 + (this.rand() - 0.5) * o, [i, r, n] = a, d = (r[2] - i[2]) * (n[0] - i[0]) - (r[0] - i[0]) * (n[2] - i[2]) >= 0 ? a : a.slice().reverse();
    for (let h = 1; h + 1 < d.length; h++) for (const u of [d[0], d[h], d[h + 1]])
      this.pos.push(u[0], u[1], u[2]), this.col.push(Ra.r * s, Ra.g * s, Ra.b * s);
    return this;
  }
  build() {
    const t = new Xo();
    return t.setAttribute("position", new ds(this.pos, 3)), t.setAttribute("color", new ds(this.col, 3)), t.computeVertexNormals(), t.computeBoundingSphere(), t;
  }
}
const Y = (e) => {
  const t = new io();
  return e(t), t.build();
};
function to(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 | 0;
    let a = Math.imul(t ^ t >>> 15, 1 | t);
    return a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a, ((a ^ a >>> 14) >>> 0) / 4294967296;
  };
}
const Hr = new ht().makeScale(0, 0, 0), Qp = (() => {
  let e = 0, t = 0;
  for (let a = 0; a < 6; a++)
    e += Math.sin(t) * 0.78, t += 0.045;
  return e;
})(), e2 = (() => {
  let e = 0, t = 0;
  for (let a = 0; a < 6; a++)
    e += Math.cos(t) * 0.78, t += 0.045;
  return e;
})(), $o = (() => {
  const e = new ra(0.5, 0.5, 1, 5, 1, !0).translate(0, 0.5, 0);
  return e.index ? e.toNonIndexed() : e;
})(), t2 = (() => {
  const o = Math.cos(0.75), s = Math.sin(0.75), i = [-0.18, 0, 0], r = [0.18, 0, 0], n = [0.18, 0, 0.9], c = [-0.18, 0, 0.9], d = [0, -s * 1.05, 0.9 + o * 1.05], h = [[i, r, n], [i, n, c], [c, n, d]], u = [];
  for (const [m, g, p] of h) u.push(...m, ...p, ...g);
  for (const [m, g, p] of h) u.push(...m, ...g, ...p);
  const f = new Xo();
  return f.setAttribute("position", new ds(u, 3)), f;
})();
let a2 = null;
const o2 = () => a2 ?? (a2 = {
  oliveiraT: Y((e) => {
    e.addGeo($o, "#8d8374", l(0, -0.05, 0, 0, 0.5, 0.78, 0.5, 0.12, -0.2)), e.addGeo($o, "#85796a", l(0.14, 0.66, 0.08, 0.8, 0.22, 0.78, 0.22, 0.05, 0.7)), e.addGeo($o, "#7c7163", l(0.12, 0.66, 0.08, 0, 0.2, 0.76, 0.2, 0.15, -0.65)), e.addGeo($o, "#85796a", l(0.13, 0.66, 0.06, 0, 0.18, 0.7, 0.18, -0.7, 0.05));
  }),
  oliveiraC: Y((e) => {
    e.add("ico", "#ffffff", l(-0.42, 0.02, 0.04, 0, 1.3, 0.72, 1.2)), e.add("ico", "#e2e9e2", l(0.62, -0.06, 0.12, 0.7, 1.15, 0.66, 1.1)), e.add("ico", "#f1f2ea", l(0.12, 0.12, -0.6, 1.3, 1.2, 0.7, 1.05)), e.add("ico", "#e8ede4", l(0.05, 0.16, 0.55, 2.1, 1.05, 0.64, 1));
  }),
  ciprT: Y((e) => e.addGeo($o, "#5b4636", l(0, 0, 0, 0, 0.26, 0.6, 0.26))),
  ciprC: Y((e) => {
    e.add("ico", "#ffffff", l(0, 0, 0, 0, 1, 3.4, 1)), e.add("cone7", "#e9ece6", l(0, 1.2, 0, 0.3, 0.62, 1.4, 0.62));
  }),
  vinhaT: Y((e) => {
    for (const t of [-0.44, 0.44]) e.add("box", "#8b7357", l(t, 0, 0, 0, 0.07, 0.8, 0.07));
    e.add("box", "#6a6258", l(0, 0.6, 0, 0, 0.92, 0.025, 0.025)), e.addGeo($o, "#5e4632", l(-0.12, 0, 0, 0, 0.08, 0.62, 0.08, 0, 0.18)), e.addGeo($o, "#5e4632", l(0.18, 0, 0.02, 0, 0.07, 0.6, 0.07, 0.1, -0.15));
  }),
  vinhaF: Y((e) => {
    for (let t = 0; t < 4; t++) e.add("ico", ["#ffffff", "#e8eee2", "#f2f5ee", "#e2eadb"][t], l(-0.37 + t * 0.25, 0.02 + t % 2 * 0.05, t % 2 ? 0.03 : -0.03, t * 0.9, 0.38, 0.3, 0.32));
  }),
  arbusto: Y((e) => e.add("ico", "#ffffff", l(0, 0.12, 0, 0, 0.66, 0.44, 0.58)))
  // uma bola achatada só: são centenas
}), s2 = (e) => (e * 2654435761 >>> 0) / 4294967296;
function i2(e, t = !1) {
  const a = new Xs(), o = to(e.seed * 7 + 1), s = e.size, i = e.tipo === "atica" ? o2() : null, r = (w) => {
    let B = 0;
    for (const W of [1, -1, s, -s, s + 1, s - 1, 1 - s, -1 - s]) e.tree[w + W] && B++;
    return s2(w) < (B <= 2 ? 0.5 : 0.08);
  }, n = {
    oakT: Y((w) => {
      w.add("cyl5", "#6b4a32", l(0, 0, 0, 0, 0.36, 1.8, 0.36)), w.add("cyl5", "#634430", l(0.12, 1.1, 0, 0, 0.14, 0.8, 0.14, 0, -0.9));
    }),
    oakC: Y((w) => {
      w.add("ico", "#ffffff", l(0, 0, 0, 0, 2.4, 2, 2.4)), w.add("ico", "#e6e6e6", l(0.75, -0.3, 0.3, 0.6, 1.6, 1.35, 1.6)), w.add("ico", "#f3f3f3", l(-0.65, 0.15, -0.45, 1.2, 1.7, 1.45, 1.7));
    }),
    pineT: Y((w) => {
      w.add("cyl5", "#6e4d36", l(0, 0, 0, 0, 0.3, 2.3, 0.3, 0, 0.07)), w.add("cyl5", "#6e4d36", l(-0.15, 2.18, 0, 0, 0.24, 1.4, 0.24, 0, -0.2));
    }),
    // começa no topo da parte de baixo (antes ficava um degrau)
    pineC: Y((w) => {
      w.add("ico", "#ffffff", l(0, 0, 0, 0, 3.7, 1.15, 3.5)), w.add("ico", "#e8e8e8", l(0.45, 0.4, 0.2, 0.5, 2.5, 0.85, 2.4));
    }),
    firT: Y((w) => w.add("cyl5", "#5d4330", l(0, 0, 0, 0, 0.26, 0.9, 0.26))),
    firC: Y((w) => {
      w.add("cone7", "#ffffff", l(0, 0.6, 0, 0, 2.3, 1.9, 2.3)), w.add("cone7", "#ececec", l(0, 1.55, 0, 0.4, 1.75, 1.7, 1.75)), w.add("cone7", "#f6f6f6", l(0, 2.4, 0, 0.8, 1.2, 1.5, 1.2));
    }),
    // D47, a palmeira do Nilo: tronco fino, um pouco curvo, com anéis; a copa de folhas compridas, umas em pé e outras caídas,
    // e os cachos de tâmaras embaixo. O alto do tronco fica em (PALM_X, PALM_Y): a copa é desenhada a partir dali
    palmT: Y((w) => {
      let B = 0, W = 0, j = 0;
      for (let ae = 0; ae < 6; ae++) {
        const oe = 0.22 - ae * 0.015;
        w.addGeo($o, ae % 2 ? "#a08766" : "#93795a", l(B, W, 0, 0, oe, 0.8, oe, 0, -j)), w.addGeo($o, "#76603f", l(B + Math.sin(j) * 0.7, W + Math.cos(j) * 0.7, 0, 0, oe * 1.12, 0.09, oe * 1.12, 0, -j)), B += Math.sin(j) * 0.78, W += Math.cos(j) * 0.78, j += 0.045;
      }
    }),
    palmC: Y((w) => {
      const B = Qp, W = ["#5d8f3c", "#679a43", "#557f36"];
      w.add("ico", "#6e7a3a", l(B, -0.18, 0, 0, 0.34, 0.34, 0.34));
      for (let j = 0; j < 10; j++) {
        const ae = j / 10 * ct + j % 3 * 0.17, oe = j % 3 === 0 ? -0.55 : j % 3 === 1 ? -0.12 : 0.15, le = W[j % 3];
        w.addGeo(t2, le, l(B, -0.02, 0, ae, 1, 1, 1, oe), 0);
      }
      for (const [j, ae] of [[0.15, 0.1], [-0.08, -0.15]]) w.add("ico", "#b5672f", l(B + j, -0.42, ae, j * 9, 0.19, 0.26, 0.19), 0.1);
    })
  }, c = lt({ vertexColors: !0 }), d = e.tipo === "atica", h = { kind: Zi, t: n.pineT, c: n.pineC, mat: lt({ vertexColors: !0, color: "#56803e" }, { WIND: "", WIND_AMP: "0.05" }), cy: 3.45, depth: null, s: 0.5 }, u = { kind: mn, t: n.firT, c: n.firC, mat: lt({ vertexColors: !0, color: "#3e6a42" }, { WIND: "", WIND_AMP: "0.02", WIND_BYH: "true" }), cy: 0, depth: null, s: 0.5 }, f = d ? [
    { kind: fi, pick: (w) => !r(w), t: i.oliveiraT, c: i.oliveiraC, mat: lt({ vertexColors: !0, color: "#86a07e" }, { WIND: "", WIND_AMP: "0.05" }), cy: 1.55, depth: null, s: 0.64 },
    { kind: fi, pick: r, t: i.ciprT, c: i.ciprC, mat: lt({ vertexColors: !0, color: "#3a5b36" }, { WIND: "", WIND_AMP: "0.025", WIND_BYH: "true" }), cy: 2.15, depth: null, s: 0.5 },
    h,
    u
  ] : [
    { kind: fi, t: n.oakT, c: n.oakC, mat: lt({ vertexColors: !0 }, { LEAF: "", CANOPY: "", WIND: "", WIND_AMP: "0.07" }), cy: 2.35, depth: { CANOPY: "", WIND: "", WIND_AMP: "0.07" }, s: 0.55 },
    h,
    u,
    { kind: J0, t: n.palmT, c: n.palmC, mat: lt({ vertexColors: !0 }, { WIND: "", WIND_AMP: "0.06" }), cy: e2, depth: null, s: 0.55 }
  ], m = [], g = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), v = 3, k = (w, B) => Math.min(v - 1, Math.floor(w / s * v)) * v + Math.min(v - 1, Math.floor(B / s * v));
  for (const w of f) {
    const B = [];
    for (let j = 0; j < s * s; j++) e.tree[j] === w.kind && (!w.pick || w.pick(j)) && B.push(j);
    for (let j = B.length - 1; j > 0; j--) {
      const ae = Math.floor(o() * (j + 1)), oe = B[j];
      B[j] = B[ae], B[ae] = oe;
    }
    const W = Array.from({ length: v * v }, () => []);
    for (const j of B) {
      const ae = j % s + 0.5 + (o() - 0.5) * 0.4, oe = Math.floor(j / s) + 0.5 + (o() - 0.5) * 0.4, le = Be(e, ae, oe), ke = w.s * (0.85 + o() * 0.45), Ie = o() * ct;
      W[k(ae, oe)].push({ mt: l(ae, le - 0.1, oe, Ie, ke, ke, ke), mc: l(ae, le - 0.1 + w.cy * ke, oe, Ie, ke, ke, ke), c: new kt(0.85 + o() * 0.3, 0.85 + o() * 0.3, 0.8 + o() * 0.25), k: j });
    }
    for (const j of W) {
      if (!j.length) continue;
      const ae = new it(w.t, c, j.length), oe = new it(w.c, w.mat, j.length);
      j.forEach((le, ke) => {
        ae.setMatrixAt(ke, le.mt), oe.setMatrixAt(ke, le.mc), oe.setColorAt(ke, le.c), g.set(le.k, { t: ae, c: oe, i: ke });
      });
      for (const le of [ae, oe])
        le.castShadow = !0, le.receiveShadow = !0, le.computeBoundingSphere(), a.add(le);
      w.depth && (oe.customDepthMaterial = dc(w.depth)), m.push({ t: ae, c: oe, n: j.length });
    }
  }
  const M = [], y = (w, B, W, j, ae = !0) => {
    const oe = new it(es.dode, lt(), Math.max(1, w.length * j));
    let le = 0;
    for (const ke of w) for (let Ie = 0; Ie < j; Ie++) {
      const De = ke.x + 0.5 + (o() - 0.5) * 0.7, de = ke.z + 0.5 + (o() - 0.5) * 0.7, je = W * (0.6 + o() * 0.6);
      if (oe.setMatrixAt(le, l(De, Be(e, De, de) + je * 0.15, de, o() * ct, je, je * (0.55 + o() * 0.4), je, o() * 0.5, o() * 0.5)), ae) {
        const ce = ke.z * s + ke.x, Q = p.get(ce) ?? [];
        Q.push({ m: oe, i: le }), p.set(ce, Q);
      }
      oe.setColorAt(le++, new kt(B).multiplyScalar(0.85 + o() * 0.3));
    }
    return oe.count = le, oe.castShadow = oe.receiveShadow = !0, oe.computeBoundingSphere(), a.add(oe), oe;
  };
  y(e.res.filter((w) => w.kind === so), "#c4bdae", 0.75, 2);
  const T = e.res.filter((w) => w.kind === Sa);
  M.push(y(T, "#7a6a58", 0.7, 2), y(T, "#4fa58a", 0.32, 2));
  const z = [], C = e.res.filter((w) => w.kind === ta);
  if (C.length) {
    const w = new it(es.dode, lt(), C.length * 2), B = new it(es.dode, Sr(new Dc({ color: "#ffffff", specular: t ? "#ffe9a8" : "#ffffff", shininess: 90, emissive: t ? "#4a3510" : "#3c3f44", flatShading: !0 })), C.length * 2 * 3);
    let W = 0, j = 0;
    for (const ae of C) {
      const oe = ae.z * s + ae.x, le = p.get(oe) ?? [];
      for (let ke = 0; ke < 2; ke++) {
        const Ie = ae.x + 0.5 + (o() - 0.5) * 0.6, De = ae.z + 0.5 + (o() - 0.5) * 0.6, de = 0.7 * (0.65 + o() * 0.5), je = de * (0.6 + o() * 0.3), ce = Be(e, Ie, De);
        w.setMatrixAt(W, l(Ie, ce + je * 0.18, De, o() * ct, de, je, de, o() * 0.4, o() * 0.4)), w.setColorAt(W, new kt(t ? "#9a8c74" : "#8e9198").multiplyScalar(0.88 + o() * 0.24)), le.push({ m: w, i: W }), W++;
        for (let Q = 0; Q < 3; Q++) {
          const re = o() * ct, ot = 0.25 + o() * 0.45, Yt = de * 0.42, dt = Ie + Math.cos(re) * Yt * (1 - ot * 0.6), Ee = De + Math.sin(re) * Yt * (1 - ot * 0.6), Fe = ce + je * 0.18 + je * 0.5 * ot;
          B.setMatrixAt(j, l(dt, Fe, Ee, -re, de * 0.13, de * 0.08, de * (0.42 + o() * 0.25), (o() - 0.5) * 0.6, (o() - 0.5) * 0.5)), B.setColorAt(j, new kt(t ? "#f2c24a" : "#f4f6fa").multiplyScalar(0.92 + o() * 0.1)), le.push({ m: B, i: j }), j++;
        }
      }
      p.set(oe, le);
    }
    for (const ae of [w, B])
      ae.count = ae === w ? W : j, ae.castShadow = ae.receiveShadow = !0, ae.computeBoundingSphere(), a.add(ae), z.push(ae);
  }
  const A = e.res.filter((w) => w.kind === na), S = /* @__PURE__ */ new Map(), $ = /* @__PURE__ */ new Map();
  let P;
  if (d) {
    const w = new it(i.vinhaT, c, Math.max(1, A.length)), B = new it(i.vinhaF, lt({ vertexColors: !0 }, { LEAF: "", CANOPY: "", WIND: "", WIND_AMP: "0.02" }), Math.max(1, A.length));
    P = new it(es.ico, lt({ color: "#5c2c6c" }, { NO_SNOW: "", FRUIT: "" }), Math.max(1, A.length * 4)), A.forEach((W, j) => {
      const ae = W.x + 0.5, oe = W.z + 0.5, le = Be(e, ae, oe);
      w.setMatrixAt(j, l(ae, le - 0.05, oe)), B.setMatrixAt(j, l(ae, le + 0.6, oe, 0, 1, 0.9 + o() * 0.2, 1)), B.setColorAt(j, new kt(0.85 + o() * 0.2, 0.9 + o() * 0.15, 0.85 + o() * 0.2));
      const ke = [];
      for (let Ie = 0; Ie < 4; Ie++) {
        const De = l(ae - 0.33 + Ie * 0.22 + (o() - 0.5) * 0.06, le + 0.42 + o() * 0.06, oe + (Ie % 2 ? 0.17 : -0.17), o() * ct, 0.15, 0.23, 0.15);
        P.setMatrixAt(j * 4 + Ie, De), ke.push(De);
      }
      S.set(W.z * s + W.x, ke), $.set(W.z * s + W.x, j * 4);
    });
    for (const W of [w, B])
      W.castShadow = !0, W.receiveShadow = !0, W.computeBoundingSphere(), a.add(W);
    B.customDepthMaterial = dc({ CANOPY: "", WIND: "", WIND_AMP: "0.02" }), P.castShadow = !0, P.computeBoundingSphere(), a.add(P);
  } else {
    const w = new it(es.ico, lt({ color: "#4f7f3a" }, { WIND: "", WIND_AMP: "0.03" }), Math.max(1, A.length));
    P = new it(es.ico, lt({ color: "#c0303a" }, { NO_SNOW: "", FRUIT: "" }), Math.max(1, A.length * 6)), A.forEach((B, W) => {
      const j = B.x + 0.5, ae = B.z + 0.5, oe = Be(e, j, ae);
      w.setMatrixAt(W, l(j, oe + 0.35, ae, o() * ct, 1.05, 0.85, 1.05));
      const le = [];
      for (let ke = 0; ke < 6; ke++) {
        const Ie = o() * ct, De = l(j + Math.cos(Ie) * 0.45, oe + 0.35 + o() * 0.35, ae + Math.sin(Ie) * 0.45, 0, 0.11, 0.11, 0.11);
        P.setMatrixAt(W * 6 + ke, De), le.push(De);
      }
      S.set(B.z * s + B.x, le), $.set(B.z * s + B.x, W * 6);
    });
    for (const B of [w, P])
      B.castShadow = !0, B.computeBoundingSphere(), a.add(B);
  }
  const E = [];
  if (d)
    for (let w = 0; w < 2e4 && E.length < 700; w++) {
      const B = o() * s, W = o() * s, j = Math.floor(W) * s + Math.floor(B), ae = e.terrain[j];
      if (e.tree[j] || ae !== qa && ae !== La && ae !== uo) continue;
      const oe = Be(e, B, W);
      oe < (ae === qa ? 4.2 : 2.5) || E.push(l(B, oe - 0.08, W, o() * ct, 0.7 + o() * 0.6, 0.6 + o() * 0.5, 0.7 + o() * 0.6));
    }
  const O = E.length ? new it(i.arbusto, lt({ vertexColors: !0, color: "#56703f" }, { WIND: "", WIND_AMP: "0.02" }), E.length) : null;
  O && (E.forEach((w, B) => {
    O.setMatrixAt(B, w), O.setColorAt(B, new kt(0.8 + o() * 0.35, 0.85 + o() * 0.3, 0.8 + o() * 0.3));
  }), O.receiveShadow = !0, O.computeBoundingSphere(), a.add(O));
  const I = Y((w) => {
    for (let B = 0; B < 3; B++) w.add("cone4", "#ffffff", l((B - 1) * 0.12, 0, B % 2 * 0.1, B * 2, 0.14, 0.5 + B * 0.08, 0.14, (B - 1) * 0.3, (B - 1) * 0.25), 0.15);
  }), q = [];
  for (let w = 0; w < 3e4 && q.length < 3200; w++) {
    const B = o() * s, W = o() * s, j = Math.floor(W) * s + Math.floor(B), ae = e.terrain[j];
    if (ae !== qa && ae !== La || e.tree[j]) continue;
    const oe = Be(e, B, W);
    oe < 0.7 || oe > 14 || ae === La && oe > i0 - 0.3 || q.push(l(B, oe - 0.02, W, o() * ct, 0.6 + o() * 0.6, 0.5 + o() * 0.6, 0.6 + o() * 0.6));
  }
  const R = new it(I, lt({ vertexColors: !0 }, { GRASSTUFT: "", WIND: "", WIND_AMP: "0.08", WIND_BYH: "true", SNOW_K: "0.6" }), Math.max(1, q.length));
  q.forEach((w, B) => {
    R.setMatrixAt(B, w), R.setColorAt(B, new kt(0.85 + o() * 0.3, 0.85 + o() * 0.3, 0.85 + o() * 0.3));
  }), R.receiveShadow = !0, R.computeBoundingSphere(), a.add(R);
  const Z = (w, B) => {
    for (const W of m) W.t.count = W.c.count = Math.floor(W.n * w);
    R.count = Math.floor(q.length * B), O && (O.count = Math.floor(E.length * w));
  }, ee = (w) => {
    const B = g.get(w);
    B && (B.t.setMatrixAt(B.i, Hr), B.c.setMatrixAt(B.i, Hr), B.t.instanceMatrix.needsUpdate = B.c.instanceMatrix.needsUpdate = !0, g.delete(w));
  }, U = (w) => {
    se(w, !1);
    const B = p.get(w);
    if (B) {
      for (const { m: W, i: j } of B)
        W.setMatrixAt(j, Hr), W.instanceMatrix.needsUpdate = !0;
      p.delete(w);
    }
  }, se = (w, B) => {
    const W = S.get(w), j = $.get(w);
    !W || j === void 0 || (W.forEach((ae, oe) => P.setMatrixAt(j + oe, B ? ae : Hr)), P.instanceMatrix.needsUpdate = !0);
  };
  return { group: a, trees: m, metal: M, silver: z, tufts: R, setDensity: Z, removeTree: ee, removeRes: U, setBerries: se };
}
function r2(e, t = !1) {
  const a = e[0].index !== null, o = new Set(Object.keys(e[0].attributes)), s = new Set(Object.keys(e[0].morphAttributes)), i = {}, r = {}, n = e[0].morphTargetsRelative, c = new Xo();
  let d = 0;
  for (let h = 0; h < e.length; ++h) {
    const u = e[h];
    let f = 0;
    if (a !== (u.index !== null))
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."), null;
    for (const m in u.attributes) {
      if (!o.has(m))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + '. All geometries must have compatible attributes; make sure "' + m + '" attribute exists among all geometries, or in none of them.'), null;
      i[m] === void 0 && (i[m] = []), i[m].push(u.attributes[m]), f++;
    }
    if (f !== o.size)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". Make sure all geometries have the same number of attributes."), null;
    if (n !== u.morphTargetsRelative)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". .morphTargetsRelative must be consistent throughout all geometries."), null;
    for (const m in u.morphAttributes) {
      if (!s.has(m))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ".  .morphAttributes must be consistent throughout all geometries."), null;
      r[m] === void 0 && (r[m] = []), r[m].push(u.morphAttributes[m]);
    }
    if (t) {
      let m;
      if (a)
        m = u.index.count;
      else if (u.attributes.position !== void 0)
        m = u.attributes.position.count;
      else
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". The geometry must have either an index or a position attribute"), null;
      c.addGroup(d, m, h), d += m;
    }
  }
  if (a) {
    let h = 0;
    const u = [];
    for (let f = 0; f < e.length; ++f) {
      const m = e[f].index;
      for (let g = 0; g < m.count; ++g)
        u.push(m.getX(g) + h);
      h += e[f].attributes.position.count;
    }
    c.setIndex(u);
  }
  for (const h in i) {
    const u = fl(i[h]);
    if (!u)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + h + " attribute."), null;
    c.setAttribute(h, u);
  }
  for (const h in r) {
    const u = r[h][0].length;
    if (u === 0) break;
    c.morphAttributes = c.morphAttributes || {}, c.morphAttributes[h] = [];
    for (let f = 0; f < u; ++f) {
      const m = [];
      for (let p = 0; p < r[h].length; ++p)
        m.push(r[h][p][f]);
      const g = fl(m);
      if (!g)
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + h + " morphAttribute."), null;
      c.morphAttributes[h].push(g);
    }
  }
  return c;
}
function fl(e) {
  let t, a, o, s = -1, i = 0;
  for (let d = 0; d < e.length; ++d) {
    const h = e[d];
    if (t === void 0 && (t = h.array.constructor), t !== h.array.constructor)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."), null;
    if (a === void 0 && (a = h.itemSize), a !== h.itemSize)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."), null;
    if (o === void 0 && (o = h.normalized), o !== h.normalized)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."), null;
    if (s === -1 && (s = h.gpuType), s !== h.gpuType)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."), null;
    i += h.count * a;
  }
  const r = new t(i), n = new ja(r, a, o);
  let c = 0;
  for (let d = 0; d < e.length; ++d) {
    const h = e[d];
    if (h.isInterleavedBufferAttribute) {
      const u = c / a;
      for (let f = 0, m = h.count; f < m; f++)
        for (let g = 0; g < a; g++) {
          const p = h.getComponent(f, g);
          n.setComponent(f + u, g, p);
        }
    } else
      r.set(h.array, c);
    c += h.count * a;
  }
  return s !== void 0 && (n.gpuType = s), n;
}
const Na = {
  emit: (e, t, a, o) => {
  }
}, ua = "#b5813e", Ls = "#9c6c32", xu = "#c99350", aa = "#ffffff", n2 = "#ece5d2", ml = "#ddd2b8", c2 = "#f3ecd9", Ts = "#2a2220", On = "#e8b53a", Ur = "#b9bdc3", d2 = "#7a5a3c", as = "#6e4f37", Gi = "#8a6545", l2 = "#7a5234", h2 = "#5e3f28", Ri = (e) => e.index ? e.toNonIndexed() : e, go = (e) => Ri(new ym(new s0(e.map(([t, a]) => new Dh(t, a))))), l0 = (e, t) => Ri(new xm(e, t));
function od(e, t) {
  const a = new Gc(new s0(e.map(([o, s]) => new Dh(o, s))), { depth: t, bevelEnabled: !1 });
  return Ri(a.translate(0, 0, -t / 2));
}
const u2 = (e, t) => od(e, t).rotateY(-Math.PI / 2);
function Mu(e, t) {
  let a = 0;
  for (let i = 0; i < e.length; i++) {
    const [r, n] = e[i], [c, d] = e[(i + 1) % e.length];
    a += r * d - c * n;
  }
  const o = a > 0 ? 1 : -1, s = e.length;
  return e.map((i, r) => {
    const n = e[(r - 1 + s) % s], c = e[(r + 1) % s], d = [i[0] - n[0], i[1] - n[1]], h = [c[0] - i[0], c[1] - i[1]], u = Math.hypot(d[0], d[1]) || 1, f = Math.hypot(h[0], h[1]) || 1, m = [d[1] / u * o, -d[0] / u * o], g = [h[1] / f * o, -h[0] / f * o];
    let p = m[0] + g[0], v = m[1] + g[1];
    const k = Math.hypot(p, v) || 1;
    p /= k, v /= k;
    const M = Math.min(2.2, 1 / Math.max(0.3, p * m[0] + v * m[1]));
    return [i[0] + p * t * M, i[1] + v * t * M];
  });
}
function Ma(e) {
  return Y((t) => {
    for (const [a, o] of e) t.addGeo(Ri(a), o, new ht(), 0);
  });
}
function ku(e, t, a, o, s, i) {
  const r = [];
  for (let n = 0; n < e; n++) r.push([new ra(t, a, s - o, 1, 1, !0, n / e * Math.PI * 2, Math.PI * 2 / e * 0.84).translate(0, (o + s) / 2, 0), i[n % i.length]]);
  return r;
}
const f2 = [[0, 0.1], [0.05, 0.13], [0.105, 0.205], [0.12, 0.1], [0.135, 0.02], [0.13, -0.07], [0.11, -0.14], [0.075, -0.19], [0.045, -0.205], [0.05, -0.235], [0.02, -0.225], [0, -0.21], [-0.02, -0.225], [-0.05, -0.235], [-0.045, -0.205], [-0.075, -0.19], [-0.11, -0.14], [-0.13, -0.07], [-0.135, 0.02], [-0.12, 0.1], [-0.105, 0.205], [-0.05, 0.13]], pl = [[-0.128, 0], [-0.085, 0], [-0.06, -0.1], [-0.08, -0.16], [-0.115, -0.13]], m2 = [[0.215, 0.07], [0.19, 0.055], [0.15, 0.072], [0.115, 0], [0.125, -0.035], [0.15, -0.085], [0.125, -0.165], [0.1, -0.165], [0.118, -0.1], [0.07, -0.065], [-0.11, -0.075], [-0.165, -0.1], [-0.205, -0.135], [-0.225, -0.115], [-0.185, -0.075], [-0.15, -0.035], [-0.17, -0.02], [-0.235, -0.01], [-0.2, 0.035], [-0.145, 0.02], [-0.085, 0.04], [-0.16, 0.15], [-0.11, 0.14], [-0.12, 0.2], [-0.07, 0.165], [-0.06, 0.235], [0, 0.16], [0.03, 0.05], [0.12, 0.155], [0.115, 0.19], [0.14, 0.16], [0.205, 0.095]], p2 = [[0.24, 0.07], [0.25, 0.045], [0.235, 0.02], [0.2, 0.012], [0.181, -0.024], [0.137, -0.015], [0.11, -0.05], [0.095, -0.04], [0.1, -0.18], [0.125, -0.19], [0.125, -0.2], [0.06, -0.2], [0.06, -0.07], [-0.07, -0.07], [-0.075, -0.2], [-0.14, -0.2], [-0.135, -0.11], [-0.155, -0.05], [-0.16, 0.02], [-0.2, 0.05], [-0.215, 0.11], [-0.2, 0.165], [-0.175, 0.15], [-0.19, 0.11], [-0.175, 0.06], [-0.14, 0.045], [0, 0.055], [0.033, 0.081], [0.015, 0.115], [0.059, 0.121], [0.072, 0.163], [0.11, 0.14], [0.148, 0.163], [0.161, 0.121], [0.205, 0.115], [0.2, 0.085]], lc = Array.from({ length: 32 }, (e, t) => {
  const a = Math.PI / 2 + t * Math.PI / 16, o = t % 2 ? 0.065 : t / 2 % 2 ? 0.125 : 0.175;
  return [Math.cos(a) * o, Math.sin(a) * o];
}), gs = (e, t, a, o) => l0(a, o).translate(e, t, 0), hc = (e, t) => e.map(([a, o]) => [a * t, o * t]);
function $0(e, t, a) {
  return Ma([[go(Mu(e, 0.012)).translate(0, 0, t), Ts], [go(e).translate(0, 0, t + 4e-3), c2], ...(a ?? []).map(([o, s]) => [o.translate(0, 0, t + 8e-3), s])]);
}
const g2 = {
  // a coruja de Atena (o hoplita de elite): de frente, com os olhos grandes
  coruja: $0(f2, 0.03, [
    [go(pl), "#d6c9a6"],
    [go(pl.map(([e, t]) => [-e, t])), "#d6c9a6"],
    [gs(0.052, 0.045, 0.045, 7), Ts],
    [gs(-0.052, 0.045, 0.045, 7), Ts],
    [gs(0.052, 0.045, 0.036, 7).translate(0, 0, 2e-3), On],
    [gs(-0.052, 0.045, 0.036, 7).translate(0, 0, 2e-3), On],
    [gs(0.052, 0.045, 0.017, 5).translate(0, 0, 4e-3), Ts],
    [gs(-0.052, 0.045, 0.017, 5).translate(0, 0, 4e-3), Ts],
    [go([[-0.016, 0], [0.016, 0], [0, -0.045]]), "#9a6a32"]
  ]),
  // o cavalo alado (o hoplita do Período Arcaico)
  pegaso: $0(m2, 0.03),
  // o leão (o hoplita ateniense, de Maratona)
  leao: $0(p2, 0.03, [[gs(0.205, 0.058, 0.011, 6), Ts]])
}, v2 = Y((e) => {
  e.add("cyl12", ua, l(0, 0, -0.035, 0, 0.72, 0.06, 0.72, Math.PI / 2), 0);
}), b2 = Ma([[l0(0.3, 12).translate(0, 0, 0.027), aa]]), y2 = Ma([
  [new ra(0.36, 0.36, 0.06, 12).rotateX(Math.PI / 2).translate(0, 0, -5e-3), "#c4cad2"],
  [l0(0.3, 12).translate(0, 0, 0.027), "#e6eaef"],
  [go(hc(lc, 0.7)).translate(0, 0, 0.031), "#d9a632"]
]), x2 = Y((e) => {
  e.add("cyl12", ua, l(0, 0, -0.03, 0, 0.54, 0.05, 0.54, Math.PI / 2), 0), e.addGeo(go(Mu(hc(lc, 0.92), 0.011)), Ts, l(0, 0, 0.026), 0), e.addGeo(go(hc(lc, 0.92)), On, l(0, 0, 0.03), 0);
}), M2 = Ma([[l0(0.225, 12).translate(0, 0, 0.022), aa]]);
function Au(e, t, a) {
  const o = (e * e - t * t + a * a) / (2 * a), s = Math.sqrt(e * e - o * o), i = Math.atan2(o, s), r = Math.atan2(o - a, s), n = [];
  for (let c = 0; c <= 12; c++) {
    const d = i - c / 12 * (Math.PI + 2 * i);
    n.push([Math.cos(d) * e, Math.sin(d) * e + 0.06]);
  }
  for (let c = 1; c < 8; c++) {
    const d = Math.PI - r + c / 8 * (Math.PI + 2 * r);
    n.push([Math.cos(d) * t, a + Math.sin(d) * t + 0.06]);
  }
  return n;
}
const k2 = Ma([[od(Au(0.28, 0.28, 0.28), 0.03), "#7d5a3a"]]), A2 = Ma([[go(Au(0.25, 0.31, 0.28)).translate(0, 0, 0.0165), aa]]), z2 = 0.06, T2 = 0.2, C2 = Y((e) => {
  e.add("cyl5", "#7a5a3c", l(0, -0.95, 0, 0, 0.044, 3.75, 0.044), 0), e.add("cone4", "#b8b4aa", l(0, 2.78, 0, 0, 0.08, 0.28, 0.08), 0), e.add("cone4", ua, l(0, -0.95, 0, 0, 0.055, 0.12, 0.055, Math.PI), 0), e.add("cyl5", ua, l(0, 0.9, 0, 0, 0.062, 0.14, 0.062), 0);
}), $2 = 3.06, S2 = Y((e) => {
  e.add("cyl5", "#8a6a48", l(0, -0.9, 0, 0, 0.04, 3, 0.04), 0), e.add("cone4", "#c3c6ca", l(0, 2.08, 0, 0, 0.085, 0.3, 0.085), 0), e.add("cone4", "#a9adb3", l(0, -0.9, 0, 0, 0.06, 0.15, 0.06, Math.PI), 0);
}), P2 = 2.38, E2 = Y((e) => {
  e.add("cyl5", "#8a6a48", l(0, -0.55, 0, 0, 0.032, 1.8, 0.032), 0), e.add("cyl5", "#8d9096", l(0, 1.22, 0, 0, 0.02, 0.14, 0.02), 0), e.add("cone4", "#a9adb3", l(0, 1.34, 0, 0, 0.055, 0.17, 0.055), 0);
}), w2 = 1.5, I2 = Y((e) => {
  e.add("cyl5", "#4a3326", l(0, -0.1, 0, 0, 0.045, 0.18, 0.045), 0), e.add("box", "#4a3326", l(0, -0.12, -0.02, 0, 0.04, 0.035, 0.06, -0.5), 0), e.add("box", ua, l(0, 0.07, 0, 0, 0.05, 0.035, 0.11), 0), e.add("box", Ur, l(0, 0.09, -4e-3, 0, 0.022, 0.165, 0.05, -0.06), 0), e.add("box", Ur, l(0, 0.245, -0.014, 0, 0.022, 0.15, 0.062, 0.06), 0), e.add("box", Ur, l(0, 0.385, -4e-3, 0, 0.022, 0.13, 0.074, 0.2), 0), e.add("cone4", Ur, l(0, 0.5, 0.022, Math.PI / 4, 0.03, 0.08, 0.03, 0.5), 0);
}), O2 = [[0.14, 0], [0.22, 0], [0.3, 5e-3], [0.38, 0.015], [0.45, 0.03], [0.5, 0.045], [0.56, 0.06]], R2 = { pontas: [0.359, 0.508], garra: 0.24, solta: 0.508, cima: -0.05 }, q2 = Y((e) => {
  e.add("box", d2, l(0, -0.02, 0, 0, 0.05, 0.74, 0.06), 0), e.add("box", "#a07c55", l(0, 0.18, -0.04, 0, 0.035, 0.6, 0.02), 0), e.add("box", as, l(0, -0.07, 0, 0, 0.11, 0.05, 0.08), 0);
  for (const t of [-1, 1]) e.add("box", as, l(t * 0.075, -0.07, 0, 0, 0.07, 0.04, 0.08, 0, -t * 0.5), 0);
  e.add("box", as, l(0, 0.62, 0, 0, 0.09, 0.09, 0.08), 0), e.add("box", ua, l(0, 0.22, 0.04, 0, 0.025, 0.05, 0.05), 0), e.addGeo(Ri(new jc(0.5, 0.022, 3, 6, 1.6).rotateZ(Math.PI / 2 - 0.8).translate(0, 0.16, 0)), "#4a3526", new ht(), 0);
}), N2 = Y((e) => {
  for (const t of [-1, 1])
    e.add("box", ua, l(t * 0.048, 0.045, 0.1, t * 0.42, 0.1, 0.05, 0.035), 0), e.add("box", ua, l(t * 0.078, -0.13, 0.075, t * 0.78, 0.12, 0.15, 0.03), 0);
  e.add("box", ua, l(0, -0.025, 0.118, 0, 0.026, 0.085, 0.022), 0), e.add("box", Ls, l(0, -0.12, -0.13, 0, 0.2, 0.1, 0.03, 0.3), 0), e.add("box", Ls, l(0, 0.15, -0.02, 0, 0.03, 0.065, 0.05), 0);
}), B2 = Y((e) => {
  e.add("box", ua, l(0, 0.075, 0.112, 0, 0.21, 0.025, 0.065, -0.3), 0);
  for (const t of [-1, 1]) e.add("box", ua, l(t * 0.112, -0.105, 0.045, t * 0.25, 0.025, 0.125, 0.09), 0);
  e.add("box", Ls, l(0, -0.1, -0.13, 0, 0.2, 0.085, 0.03, 0.3), 0), e.add("box", Ls, l(0, 0.15, -0.02, 0, 0.03, 0.065, 0.05), 0);
}), F2 = Ma([[u2([[0.075, 0.195], [0.11, 0.25], [0.07, 0.33], [-0.04, 0.35], [-0.15, 0.315], [-0.225, 0.2], [-0.24, 0.07], [-0.19, 0.13], [-0.12, 0.2]], 0.04), aa]]), _2 = Y((e) => {
  e.add("cone7", aa, l(0, 0.12, -0.01, 0, 0.24, 0.17, 0.24, 0.75), 0), e.add("box", aa, l(0, 0.07, 0.112, 0, 0.21, 0.022, 0.055, -0.2), 0);
  for (const t of [-1, 1]) e.add("box", aa, l(t * 0.108, -0.125, 0.04, t * 0.35, 0.025, 0.15, 0.11), 0);
  e.add("box", aa, l(0, -0.09, -0.13, 0, 0.2, 0.08, 0.03, 0.3), 0);
}), D2 = Ma([
  [new Ai(0.5, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.27, 0.24, 0.27).translate(0, 0.1, -0.01), ua],
  [new ra(0.135, 0.215, 0.07, 10, 1, !0).translate(0, 0.065, -0.01), Ls]
]), L2 = Ma([
  [new ra(0.205, 0.205, 0.016, 8).translate(0, 0.08, -0.01), "#dcc48c"],
  [new Ai(0.5, 9, 2, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.32, 0.22, 0.32).translate(0, 0.08, -0.01), "#cfb47c"]
]), G2 = Y((e) => {
  e.add("cyl8", "#cdbd98", l(0, 0.075, -0.01, 0, 0.29, 0.075, 0.29), 0), e.add("cyl8", "#d8c9a3", l(0, 0.145, -0.01, 0, 0.33, 0.05, 0.33), 0);
}), j2 = Y((e) => {
  e.add("cone7", ua, l(0, 0.05, -0.01, 0, 0.3, 0.21, 0.3), 0), e.add("cyl8", Ls, l(0, 0.045, -0.01, 0, 0.31, 0.022, 0.31), 0);
}), H2 = Y((e) => {
  const t = "#a5643a", a = "#8a5230";
  e.add("cone7", t, l(0, 0.04, -0.01, 0, 0.29, 0.24, 0.29, 0.45), 0);
  for (const o of [-1, 1]) e.add("box", a, l(o * 0.12, -0.11, -0.01, 0, 0.025, 0.15, 0.09), 0);
  e.add("box", a, l(0, -0.11, -0.128, 0, 0.18, 0.13, 0.025), 0);
}), U2 = Y((e) => {
  for (const t of [-1, 1])
    e.add("box", On, l(t * 0.1, 0.07, -0.02, 0, 0.03, 0.05, 0.03), 0), e.add("cone4", "#f6f3ec", l(t * 0.105, 0.1, -0.02, 0, 0.04, 0.32, 0.1, -0.1, -t * 0.28), 0);
}), W2 = Ma([
  ...[-1, 1].map((e) => [new Rt(0.15, 0.035, 0.235).translate(e * 0.095, 0.4225, 0), ml]),
  ...ku(8, 0.19, 0.215, -0.13, 0.03, [n2, ml])
]), V2 = Ma([
  ...[-1, 1].map((e) => [new Rt(0.12, 0.09, 0.02).translate(e * 0.065, 0.3, 0.115), xu]),
  [new Rt(0.15, 0.13, 0.016).translate(0, 0.13, 0.113), Ls],
  ...ku(8, 0.19, 0.215, -0.13, 0.03, [l2, h2])
]), K2 = Y((e) => {
  e.add("box", aa, l(0, -0.231, -0.235, 0, 0.36, 0.66, 0.022, 0.168), 0), e.add("box", aa, l(0, 0.41, -0.078, 0, 0.36, 0.04, 0.1), 0);
}), X2 = Y((e) => {
  e.add("box", aa, l(0, 7e-3, -0.276, 0, 0.36, 0.44, 0.022, 0.35), 0), e.add("box", aa, l(0, 0.41, -0.078, 0, 0.36, 0.04, 0.1), 0);
}), Y2 = Y((e) => {
  e.add("cyl8", ua, l(0.07, 0.19, -0.135, 0, 0.26, 0.025, 0.26, -Math.PI / 2), 0), e.add("box", xu, l(0.07, 0.19, -0.18, 0, 0.05, 0.05, 0.03, -Math.PI / 2), 0), e.add("cyl5", "#7a4e2c", l(-0.08, 0, -0.15, 0, 0.1, 0.42, 0.1, 0, 0.32), 0);
  for (const t of [-0.025, 0.025]) e.add("box", "#e8e2d4", l(-0.215 + t, 0.4, -0.15 + t, 0, 0.012, 0.1, 0.05, 0, 0.32), 0);
}), J2 = Y((e) => {
  e.add("box", "#5e3f28", l(0.15, 0.02, 0.117, 0, 0.03, 0.483, 0.012, 0, 0.593), 0), e.add("box", "#6b4a2c", l(0.11, -0.09, 0.15, -0.5, 0.11, 0.11, 0.06), 0), e.add("ico", "#8a8e93", l(0.105, 0.03, 0.15, 0, 0.05, 0.045, 0.05), 0);
}), Z2 = Ma([
  [od([[-0.176, -5e-3], [0.176, -5e-3], [0.176, 0.426], [0.035, 0.426], [-0.176, 0.2]], 0.232), aa],
  [new Rt(0.025, 0.309, 0.238).translate(0, 0.1545, 0).rotateZ(-0.752).translate(-0.176, 0.2, 0), "#8a7458"],
  [new Rt(0.358, 0.03, 0.238).translate(0, 0.075, 0), "#6e5a40"]
]), Q2 = Y((e) => {
  for (const [t, a, o] of [[-0.012, 0, 0.05], [0.016, 0.02, -0.03]])
    e.add("box", "#8a6a48", l(t, -0.33, a, 0, 0.026, 1.28, 0.026, o), 0), e.add("cone4", "#a9adb3", l(t, 0.94, a + o * 1.27, 0, 0.045, 0.13, 0.045, o), 0);
}), e5 = Ma([[go([[0, 0.045], [0.011, 0.012], [0.036, 0], [0.011, -0.012], [0, -0.04], [-0.011, -0.012], [-0.036, 0], [-0.011, 0.012]]).rotateX(-Math.PI / 2).translate(0, 0.112, 0.085), "#f7f5ef"]]), t5 = Y((e) => {
  const t = "#5d5448", a = "#4a4239";
  for (const o of [-1, 1])
    e.add("cyl5", t, l(o * 0.035, 0, 0.02, 0, 0.055, 0.17, 0.055, -0.45, -o * 0.14), 0), e.add("cyl5", t, l(o * 0.058, 0.152, -0.052, 0, 0.048, 0.16, 0.048, -1.15, -o * 0.12), 0), e.add("cone4", a, l(o * 0.075, 0.216, -0.197, 0, 0.044, 0.15, 0.044, -1.95, -o * 0.06), 0);
  e.add("box", "#3a3028", l(0, -0.196, 0.18, 0, 0.035, 0.07, 0.035, 0.1), 0);
}), a5 = Y((e) => {
  const t = "#9a7048", a = "#7d5a3a", o = "#5e4431", s = "#2c221b";
  for (const n of [-1, 1]) e.add("box", o, l(n * 0.42, 0.3, 0, 0, 0.1, 0.1, 1.6), 0);
  for (const n of [-0.75, 0.75]) e.add("box", o, l(0, 0.3, n, 0, 0.94, 0.1, 0.1), 0);
  e.add("box", a, l(0, 0.38, -0.02, 0, 0.8, 0.05, 1.3), 0);
  for (const n of [-1, 1]) for (const c of [-0.5, 0.5])
    e.add("box", t, l(n * 0.27, 0.43, c, 0, 0.13, 0.78, 0.13), 0), e.add("box", s, l(n * 0.27, 0.43, c, 0, 0.15, 0.08, 0.15), 0);
  e.add("box", t, l(0, 1.18, -0.02, 0, 0.62, 0.6, 1.4), 0);
  for (const n of [-1, 1]) for (const c of [1.36, 1.56]) e.add("box", a, l(n * 0.312, c, -0.02, 0, 6e-3, 0.025, 1.38), 0);
  e.add("box", s, l(0.313, 1.27, -0.15, 0, 8e-3, 0.28, 0.34), 0), e.add("box", t, l(0, 1.5, 0.3, 0, 0.34, 0.95, 0.42, 0.3), 0), e.add("box", o, l(0, 1.571, 0.071, 0, 0.1, 1, 0.08, 0.3), 0);
  const i = l(0, 2.12, 0.75, 0, 1, 1, 1, 0.6), r = (n, c, d, h, u, f, m, g = 0, p = 0) => i.clone().multiply(l(n, c, d, h, u, f, m, g, p));
  e.add("box", t, r(0, 0, 0, 0, 0.3, 0.3, 0.62), 0);
  for (const n of [-1, 1])
    e.add("cone4", t, r(n * 0.08, 0.28, -0.22, 0, 0.07, 0.15, 0.05, -0.25), 0), e.add("box", s, r(n * 0.151, 0.15, 0.03, 0, 6e-3, 0.05, 0.07), 0);
  e.add("box", s, r(0, 0.04, 0.312, 0, 0.16, 0.03, 6e-3), 0), e.add("box", s, l(0, 1.156, -0.925, 0, 0.09, 0.6, 0.09, 0.35), 0);
}), o5 = { y: 0.8, z: -0.05, sx: 5.23, sy: 0.8, sz: 0.5 }, zu = { px: 0.06, py: 0.9, pz: 0.48, L: 0.58, back: 0.34 }, s5 = Y((e) => {
  for (const t of [-1, 1])
    e.add("box", as, l(t * 0.22, 0.12, -0.08, 0, 0.07, 0.07, 1), 0), e.add("box", as, l(t * 0.22, 0, 0.36, 0, 0.06, 0.16, 0.06), 0);
  e.add("cyl5", "#4a3526", l(0.34, 0.2, -0.32, 0, 0.05, 0.68, 0.05, 0, Math.PI / 2), 0);
  for (const t of [-0.45, 0.36]) e.add("box", as, l(0, 0.13, t, 0, 0.5, 0.06, 0.06), 0);
  e.add("box", Gi, l(0, 0.15, 0, 0, 0.11, 0.6, 0.11), 0);
  for (const t of [-1, 1]) e.add("box", Gi, l(t * 0.1, 0.13, 0, 0, 0.05, 0.42, 0.05, 0, -t * 0.5), 0);
  e.add("box", Gi, l(0, 0.13, -0.12, 0, 0.05, 0.42, 0.05, 0.5), 0), e.add("cyl8", as, l(0, 0.72, 0, 0, 0.2, 0.06, 0.2), 0), e.add("box", as, l(0, 0.77, -0.07, 0, 0.13, 0.09, 1.12), 0), e.add("box", "#a07c55", l(0, 0.86, -0.1, 0, 0.07, 0.025, 0.98), 0), e.add("box", Gi, l(0, 0.79, zu.pz - 0.02, 0, 0.17, 0.15, 0.1), 0), e.add("cyl8", "#5e4431", l(0.13, 0.86, -0.56, 0, 0.09, 0.26, 0.09, 0, Math.PI / 2), 0);
  for (const t of [-1, 1]) e.add("box", Gi, l(t * 0.15, 0.76, -0.56, 0, 0.03, 0.18, 0.03), 0);
}), i5 = Y((e) => {
  e.add("box", "#5a4030", l(0.17, -0.035, 0, 0, 0.34, 0.07, 0.065), 0), e.add("box", "#d6c49a", l(0.17, -0.015, 0, 0, 0.3, 0.03, 0.07), 0), e.add("box", "#5a4030", l(0.45, -0.025, -0.02, 0.2, 0.24, 0.05, 0.045), 0), e.add("box", ua, l(0.57, -0.03, -0.045, 0, 0.035, 0.06, 0.04), 0);
}), r5 = Y((e) => {
  e.add("box", aa, l(0, 0.26, 0.1, 0, 0.36, 0.32, 0.025), 0);
}), Rn = [[0.58, 1.9, 0.82], [1.9, 3.05, 0.73], [3.05, 4.05, 0.63]], lr = { y: 1, z: 0.86, dobra: 1.19, meia: 0.19 }, n5 = Y((e) => {
  const t = "#6e4f37", a = "#4f3a2a", o = "#a8865e", s = "#977652", i = "#80858b", r = "#686d73", n = "#211912";
  e.add("box", a, l(0, 0.28, 0, 0, 1.74, 0.3, 1.74), 0), Rn.forEach(([h, u, f], m) => {
    const g = u - h;
    e.add("box", m % 2 ? s : o, l(0, h, 0, 0, f * 2, g, f * 2), 0);
    for (const C of [-1, 1]) for (const A of [-1, 1]) e.add("box", a, l(C * f, h, A * f, 0, 0.1, g, 0.1), 0);
    e.add("box", t, l(0, u - 0.08, 0, 0, f * 2 + 0.12, 0.12, f * 2 + 0.12), 0);
    const p = m === 0 ? lr.y : h + g * 0.45, v = m === 0 ? lr.meia : 0.15, k = (g - 0.2) / 2, M = (v + 0.05 + f - 0.07) / 2, y = f - 0.07 - v - 0.05;
    for (const C of [-1, 1]) for (const A of [0, 1]) e.add("box", (A + (C > 0 ? 1 : 0)) % 2 ? i : r, l(C * M, h + 0.04 + A * (k + 0.04), f + 0.01, 0, y, k, 0.02), 0);
    const T = p + v * 0.85 + 0.04, z = h + 0.04;
    e.add("box", i, l(0, T, f + 0.01, 0, v * 2 + 0.06, Math.max(0.05, u - 0.12 - T), 0.02), 0), e.add("box", r, l(0, z, f + 0.01, 0, v * 2 + 0.06, Math.max(0.05, p - v * 0.85 - 0.04 - z), 0.02), 0);
    for (const C of [-1, 1]) for (const A of [-1, 1]) for (const S of [0, 1]) e.add("box", (A + S + 2) % 2 ? i : r, l(C * (f + 0.01), h + 0.04 + S * (k + 0.04), A * f * 0.48, 0, 0.02, k, f * 0.88), 0);
    e.add("box", n, l(0, p - v * 0.85, f + 0.015, 0, v * 2, v * 1.7, 0.01), 0);
  });
  const [, c, d] = Rn[2];
  for (const h of [-1, 1])
    e.add("box", t, l(0, c, h * d, 0, d * 2 + 0.1, 0.28, 0.08), 0), e.add("box", t, l(h * d, c, 0, 0, 0.08, 0.28, d * 2 + 0.1), 0);
  e.add("cyl5", a, l(-d + 0.1, c, -d + 0.1, 0, 0.05, 1.15, 0.05), 0), e.add("box", n, l(0, 0.58, -0.835, 0, 0.42, 0.62, 0.02), 0);
}), c5 = Y((e) => {
  Rn.slice(1).forEach(([s, i, r]) => {
    const n = i - s, c = s + n * 0.45, d = 0.15, h = c + d * 0.85 + 0.02;
    e.addGeo(Ri(new Rt(d * 2 + 0.04, d * 1.7, 0.03).translate(0, -d * 0.85, 0.015)), aa, l(0, h, r + 0.03, 0, 1, 1, 1, -0.75), 0);
  });
  const [, t, a] = Rn[2], o = [Math.sin(-Math.PI / 4), Math.cos(-Math.PI / 4)];
  e.add("box", aa, l(-a + 0.1 + o[0] * 0.27, t + 0.75, -a + 0.1 + o[1] * 0.27, -Math.PI / 4, 0.02, 0.32, 0.5), 0);
}), d5 = Ma([[new Rt(lr.meia * 2 + 0.05, lr.meia * 1.8, 0.035).translate(0, -0.19 * 0.9, 0.018), aa]]), l5 = [-1, 1].flatMap((e) => [-0.56, 0, 0.56].map((t) => [e * 0.92, 0.3, t])), _t = new ht().makeScale(0, 0, 0), gl = ["#e3b98f", "#d1a074", "#b98559", "#9a6a45"], vl = ["#2a1c12", "#3b2817", "#5a3a1e", "#1f1a17", "#6b4a2a"], h5 = ["#7b5634", "#8d6a43", "#6a4a2c", "#9a7a55"], bl = ["#b9a27a", "#a08a5c", "#8f7a52", "#c8b48a"], u5 = ["#d9a43a", "#7a5634", "#bdb6a8", "#4f9c85", "#c3cfdc"], S0 = ["spear", "club", "axe", "pick", "mallet", "bow", "arrow", "sword", "sling"], Vt = "#b5813e", ko = "#6e4f37", Ua = "#8a6545", f5 = (() => {
  const e = new ra(0.5, 0.5, 1, 8, 1, !1, 0, Math.PI).applyMatrix4(new ht().makeBasis(new We(0, 0, 1), new We(1, 0, 0), new We(0, 1, 0)));
  return e.index ? e.toNonIndexed() : e;
})(), uc = 0.21, hr = -0.86, ur = 0.44, yl = 0.8, Tu = 0.27, m5 = ["#b07a4f", "#a06a42", "#93623d"], p5 = ["#6b4630", "#5c3c28", "#4e3322"], vs = "#efe9d8", g5 = "#e2d9c2", P0 = "#d9ceb2", v5 = ["#ddd0b4", "#cdbb98", "#c4ab8a", "#e3d9c3"], Wa = "#ece5d2", b5 = "#c08a45", xl = "#d9b04a", y5 = ["#ece5d2", "#f1ecdf", "#e3d9c2", "#eee6d3"];
function sd(e) {
  const t = [], a = [], o = new kt();
  for (const [i, r] of e) {
    const n = i.index ? i.toNonIndexed() : i, c = n.attributes.position.array;
    o.set(r);
    for (let d = 0; d < c.length; d += 3)
      t.push(c[d], c[d + 1], c[d + 2]), a.push(o.r, o.g, o.b);
  }
  const s = new Xo();
  return s.setAttribute("position", new ds(t, 3)), s.setAttribute("color", new ds(a, 3)), s.computeVertexNormals(), s;
}
const E0 = {
  leg: new Rt(0.12, 0.44, 0.13).translate(0, -0.22, 0),
  skirt: new ra(0.17, 0.22, 0.26, 8).translate(0, -0.13, 0),
  torso: new Rt(0.34, 0.42, 0.22).translate(0, 0.21, 0),
  arm: new Rt(0.09, 0.38, 0.09).translate(0, -0.19, 0),
  head: new Lc(0.13, 0),
  // cabelo no alto, dos lados e atrás; o rosto (frente, +z) fica à mostra. As duas partes se encontram sem sobrepor
  hair: r2([new Ai(0.142, 8, 2, 0, Math.PI * 2, 0, Math.PI * 0.36), new Ai(0.142, 6, 2, Math.PI * 0.75, Math.PI * 1.5, Math.PI * 0.36, Math.PI * 0.26)]),
  shield: new ra(0.24, 0.24, 0.05, 10).rotateX(Math.PI / 2),
  spear: Y((e) => {
    e.add("cyl5", "#7a5a3c", l(0, -0.55, 0, 0, 0.04, 1.75, 0.04), 0), e.add("cone4", "#9a948a", l(0, 1.2, 0, 0, 0.07, 0.2, 0.07), 0);
  }),
  club: Y((e) => {
    e.add("cyl5", "#6b4a2f", l(0, -0.1, 0, 0, 0.05, 0.5, 0.05), 0), e.add("cyl5", "#5a3d27", l(0, 0.35, 0, 0, 0.12, 0.3, 0.12), 0);
  }),
  axe: Y((e) => {
    e.add("cyl5", "#7a5a3c", l(0, -0.08, 0, 0, 0.045, 0.66, 0.045), 0), e.add("box", "#8d8a85", l(0, 0.43, 0.07, 0, 0.045, 0.14, 0.15), 0), e.add("box", "#b9b4aa", l(0, 0.44, 0.15, 0, 0.03, 0.12, 0.03), 0);
  }),
  pick: Y((e) => {
    e.add("cyl5", "#7a5a3c", l(0, -0.08, 0, 0, 0.045, 0.7, 0.045), 0), e.add("box", "#8d8a85", l(0, 0.55, 0.02, 0, 0.055, 0.06, 0.24), 0), e.add("cone4", "#a29d94", l(0, 0.58, 0.14, 0, 0.06, 0.13, 0.06, Math.PI / 2), 0);
  }),
  // arco pouco curvo (como um arco de verdade): empunhadura na origem, barriga para a frente, corda para trás
  mallet: Y((e) => {
    e.add("cyl5", "#7a5a3c", l(0, -0.08, 0, 0, 0.045, 0.62, 0.045), 0), e.add("box", "#8d8a85", l(0, 0.45, 0, 0, 0.12, 0.12, 0.26), 0);
  }),
  // flecha encaixada no arco: a ponta vai para +y (o encaixe na corda fica atrás da mão)
  arrow: Y((e) => {
    e.add("cyl5", "#8a6a48", l(0, -0.3, 0, 0, 0.018, 0.66, 0.018), 0), e.add("cone4", "#b9b4aa", l(0, 0.36, 0, 0, 0.045, 0.1, 0.045), 0), e.add("box", "#e8e2d4", l(0, -0.3, 0, 0, 0.012, 0.1, 0.06), 0);
  }),
  bow: sd([[new jc(0.62, 0.02, 4, 10, 1.1).rotateZ(-0.55).rotateY(-Math.PI / 2).translate(0, 0, -0.62), "#6b4a2f"], [new Rt(8e-3, 0.65, 8e-3).translate(0, 0, -0.094), "#ddd6c6"]]),
  // espada curta de bronze: punho na mão, lâmina para +y, o fio para +z
  sword: Y((e) => {
    e.add("cyl5", "#4a3326", l(0, -0.09, 0, 0, 0.045, 0.17, 0.045), 0), e.add("box", Vt, l(0, 0.07, 0, 0, 0.05, 0.04, 0.17), 0), e.add("box", "#c9965a", l(0, 0.1, 0, 0, 0.024, 0.33, 0.075), 0), e.add("cone4", "#c9965a", l(0, 0.43, 0, Math.PI / 4, 0.055, 0.08, 0.055), 0);
  }),
  // funda: duas cordas saindo da mão (+y) e a bolsa de couro com a pedra na ponta
  sling: Y((e) => {
    for (const t of [-1, 1]) e.add("box", "#d8cfb8", l(t * 0.02, 0, 0, 0, 0.01, 0.38, 0.01, 0, -t * 0.05), 0);
    e.add("box", "#7a5634", l(0, 0.36, 0, 0, 0.09, 0.08, 0.06), 0), e.add("dode", "#8f8a80", l(0, 0.4, 0, 0, 0.07, 0.07, 0.07), 0);
  }),
  carry: new Rt(0.26, 0.26, 0.15)
}, Ml = {
  body: new Rt(1, 1, 1),
  neck: new Rt(1, 1, 1).translate(0, 0.5, 0),
  collar: new Rt(1, 1, 1),
  // coleira com a cor do time (cão do jogador)
  head: Y((e) => {
    e.add("box", "#ffffff", l(0, -0.5, 0, 0, 1, 1, 0.65), 0), e.add("box", "#e4e4e4", l(0, -0.42, 0.55, 0, 0.72, 0.66, 0.5), 0);
  }),
  ears: Y((e) => {
    for (const t of [-1, 1]) e.add("cone4", "#ffffff", l(t * 0.07, 0, 0, 0, 0.07, 0.13, 0.05, 0, -t * 0.35), 0);
  }),
  leg: new Rt(1, 1, 1).translate(0, -0.5, 0),
  tail: new Rt(1, 1, 1).translate(0, -0.5, 0),
  antlers: Y((e) => {
    for (const t of [-1, 1])
      e.add("cyl5", "#d8c8a8", l(t * 0.08, 0, 0, 0, 0.035, 0.42, 0.035, 0.25, -t * 0.5), 0), e.add("cyl5", "#d8c8a8", l(t * 0.2, 0.25, 0.04, 0, 0.03, 0.26, 0.03, -0.4, -t * 0.1), 0), e.add("cyl5", "#d8c8a8", l(t * 0.25, 0.3, -0.02, 0, 0.03, 0.22, 0.03, 0.5, -t * 0.9), 0);
  }),
  horns: Y((e) => {
    for (const t of [-1, 1])
      e.add("cyl5", "#e8dcc0", l(t * 0.12, 0, 0.02, 0, 0.06, 0.28, 0.06, 0, -t * 1.3), 0), e.add("cone4", "#3a3530", l(t * 0.36, 0.08, 0.05, 0, 0.07, 0.28, 0.07, 0.5, -t * 0.3), 0);
  }),
  tusks: Y((e) => {
    for (const t of [-1, 1]) e.add("cone4", "#f0eadc", l(t * 0.1, 0, 0, 0, 0.05, 0.14, 0.05, 0, -t * 0.5), 0);
  }),
  // D47: o corpo redondo do hipopótamo
  redondo: new Lc(0.56, 1),
  // D47: os chifres da gazela: finos, com anéis, subindo e curvando para trás em gancho
  chifres: Y((e) => {
    for (const t of [-1, 1])
      e.add("cyl5", "#3a3128", l(t * 0.04, 0, 0, 0, 0.03, 0.2, 0.03, -0.35, -t * 0.12), 0), e.add("cone4", "#2e2720", l(t * 0.055, 0.18, -0.07, 0, 0.026, 0.14, 0.026, -1.1, -t * 0.1), 0);
  }),
  // D51: os chifres compridos da cabra-selvagem, curvados para trás, e a barbicha
  chifresCabra: t5
}, w0 = {
  body: Y((e) => {
    for (const t of [-1, 1])
      e.add("box", "#6e4f37", l(t * 0.42, 0.3, 0, 0, 0.1, 0.1, 1.6), 0), e.add("box", "#6e4f37", l(t * 0.42, 0.3, 0.75, 0, 0.1, 0.26, 0.1), 0), e.add("box", "#6e4f37", l(t * 0.42, 0.3, -0.75, 0, 0.1, 0.26, 0.1), 0);
    e.add("box", "#6e4f37", l(0, 0.3, 0.75, 0, 0.94, 0.1, 0.1), 0), e.add("box", "#6e4f37", l(0, 0.3, -0.75, 0, 0.94, 0.1, 0.1), 0);
    for (const t of [-1, 1]) e.add("box", t < 0 ? "#8d6a46" : "#76573a", l(t * 0.26, 0.85, 0, 0, 0.9, 0.05, 1.7, 0, -t * 0.93), 0);
    e.add("box", "#4f3a2a", l(0, 1.16, 0, 0, 0.1, 0.1, 1.76), 0), e.add("prism", "#5e4431", l(0, 0.5, -0.84, 0, 1.04, 0.7, 0.05), 0), e.add("prism", "#5e4431", l(0, 0.85, 0.84, 0, 0.52, 0.35, 0.05), 0);
  }),
  wheel: new ra(0.22, 0.22, 0.08, 9).rotateZ(Math.PI / 2),
  log: Y((e) => {
    e.add("cyl8", "#5e4431", l(0, 0, -0.9, 0, 0.22, 1.85, 0.22, Math.PI / 2), 0), e.add("box", "#b5813e", l(0, -0.14, 0.95, 0, 0.3, 0.28, 0.26), 0), e.add("cone4", "#c9965a", l(0, 0, 1.08, Math.PI / 4, 0.26, 0.2, 0.26, Math.PI / 2), 0);
    for (const t of [-1, 1]) e.add("box", "#d8cfb8", l(0, 0, t * 0.4, 0, 0.02, 0.62, 0.02), 0);
  }),
  cloth: new Rt(0.13, 0.05, 1.5).translate(0, 1.25, 0),
  // faixa na cor do time, na cumeeira
  // D46: o aríete coberto (Beni Hasan): um abrigo maior, de esteiras de junco em duas águas, cobrindo o aríete inteiro
  coberta: Y((e) => {
    for (const t of [-1, 1]) e.add("box", t < 0 ? "#c9b07a" : "#b59c68", l(t * 0.36, 1, 0, 0, 1.15, 0.06, 1.98, 0, -t * 0.85), 0);
    e.add("box", "#7a5a3c", l(0, 1.4, 0, 0, 0.1, 0.1, 2.02), 0);
    for (const t of [-0.98, 0.98]) for (const a of [-1, 1]) e.add("box", "#6e4f37", l(a * 0.36, 1, t, 0, 1.15, 0.07, 0.07, 0, -a * 0.85), 0);
  })
}, fc = Y((e) => {
  e.add("cyl5", "#7a5a3c", l(0, -0.7, 0, 0, 0.05, 0.6, 0.05), 0), e.add("cone4", "#6f7276", l(0, -0.14, 0, 0, 0.085, 0.14, 0.085), 0), e.add("box", "#5d5f62", l(0, -0.17, 0, 0, 0.06, 0.04, 0.06), 0);
  for (let t = 0; t < 3; t++) {
    const a = t * Math.PI * 2 / 3;
    e.add("box", "#b08a5c", l(Math.sin(a) * 0.04, -0.7, Math.cos(a) * 0.04, a, 0.012, 0.17, 0.07), 0);
  }
}).rotateX(Math.PI / 2), mc = Y((e) => {
  e.add("dode", "#8f8a80", l(0, 0, -0.2, 0, 0.42, 0.38, 0.4), 0), e.add("dode", "#7f7a71", l(0.06, 0.07, -0.24, 0.6, 0.26, 0.24, 0.26), 0);
}), Wr = "#b9bdc3", x5 = "#7a5a3c", kl = "#5e4b38", I0 = "#9c6c32", Vr = "#c99350", Kr = (e, t) => sd([[new Rt(e, e, 1).translate(0, 0, 0.5), t]]), ji = (e) => Y((t) => {
  t.add("cyl12", "#6b4a2f", l(-0.035, 0, 0, 0, e * 2, 0.07, e * 2, 0, -Math.PI / 2), 0), t.add("cyl12", "#856043", l(-0.04, 0, 0, 0, e * 1.5, 0.08, e * 1.5, 0, -Math.PI / 2), 0), t.add("cyl8", "#4a3526", l(-0.06, 0, 0, 0, 0.09, 0.12, 0.09, 0, -Math.PI / 2), 0);
}), Al = {
  // armas (a mão na origem, o cabo para +y, a ponta ou o fio para +y/+z, como as ferramentas)
  // lança longa (hasta): a mão a uns 40% do comprimento (de perto a estocada não deixa um cabo enorme para trás); em pé, ela
  // sobe na mão até o conto encostar no chão (HASTA_UP)
  hasta: Y((e) => {
    e.add("cyl5", x5, l(0, -0.95, 0, 0, 0.042, 2.3, 0.042), 0), e.add("cone4", "#b8b4aa", l(0, 1.33, 0, 0, 0.085, 0.29, 0.085), 0), e.add("cone4", Vt, l(0, -0.95, 0, 0, 0.05, 0.1, 0.05, Math.PI), 0);
  }),
  javelin: Y((e) => {
    e.add("cyl5", "#8a6a48", l(0, -0.45, 0, 0, 0.03, 1.42, 0.03), 0), e.add("cyl5", "#8d9096", l(0, 0.9, 0, 0, 0.018, 0.16, 0.018), 0), e.add("cone4", "#a9adb3", l(0, 1.04, 0, 0, 0.05, 0.16, 0.05), 0);
  }),
  gladius: Y((e) => {
    e.add("ico", "#8a6a44", l(0, -0.11, 0, 0, 0.065, 0.055, 0.065), 0), e.add("cyl5", "#d6cbb2", l(0, -0.1, 0, 0, 0.042, 0.17, 0.042), 0), e.add("box", "#8a6a44", l(0, 0.07, 0, 0, 0.05, 0.04, 0.13), 0), e.add("box", Wr, l(0, 0.11, 0, 0, 0.022, 0.31, 0.072), 0), e.add("cone4", Wr, l(0, 0.42, 0, Math.PI / 4, 0.06, 0.1, 0.06), 0);
  }),
  longsword: Y((e) => {
    e.add("ico", "#6b4a2f", l(0, -0.14, 0, 0, 0.06, 0.05, 0.06), 0), e.add("cyl5", "#4a3326", l(0, -0.13, 0, 0, 0.042, 0.2, 0.042), 0), e.add("box", "#6f7276", l(0, 0.07, 0, 0, 0.045, 0.035, 0.12), 0), e.add("box", Wr, l(0, 0.1, 0, 0, 0.02, 0.6, 0.058), 0), e.add("cone4", Wr, l(0, 0.7, 0, Math.PI / 4, 0.045, 0.05, 0.045), 0);
  }),
  // escudos (o centro na origem, a frente para +z)
  aspis: Y((e) => {
    e.add("cyl12", I0, l(0, 0, -0.03, 0, 0.72, 0.05, 0.72, Math.PI / 2), 0), e.add("cyl12", Vr, l(0, 0, -0.01, 0, 0.62, 0.06, 0.62, Math.PI / 2), 0);
  }),
  emblem: Y((e) => {
    e.add("cyl8", "#ffffff", l(0, 0, 0.045, 0, 0.26, 0.016, 0.26, Math.PI / 2), 0);
  }),
  // na cor do time
  parma: Y((e) => {
    e.add("cyl12", I0, l(0, 0, -0.025, 0, 0.42, 0.035, 0.42, Math.PI / 2), 0), e.add("cyl12", "#8a6a44", l(0, 0, -0.02, 0, 0.36, 0.04, 0.36, Math.PI / 2), 0), e.add("hemi", Vr, l(0, 0, 0.015, 0, 0.11, 0.08, 0.11, Math.PI / 2), 0);
  }),
  // escudo comprido e curvo (scutum): quatro tábuas num arco, na cor do time; o umbo de ferro e a faixa do meio à parte
  scutum: Y((e) => {
    for (let a = 0; a < 4; a++) {
      const o = (a - 1.5) * 0.28;
      e.add("box", "#ffffff", l(Math.sin(o) * 0.45, -0.39, Math.cos(o) * 0.45 - 0.45, o, 0.127, 0.78, 0.03), 0);
    }
  }),
  scutumTrim: Y((e) => {
    e.add("box", Vt, l(0, -0.36, 0.014, 0, 0.034, 0.72, 0.02), 0), e.add("hemi", "#9ea3a8", l(0, 0, 0.012, 0, 0.15, 0.08, 0.15, Math.PI / 2), 0);
  }),
  // escudo oval dos gauleses (pintado: a cor vem da instância; a faixa e o umbo escuros continuam escuros)
  oval: Y((e) => {
    e.add("cyl12", "#ffffff", l(0, 0, -0.02, 0, 0.42, 0.035, 0.76, Math.PI / 2), 0), e.add("box", "#4a3a2a", l(0, -0.34, 0.012, 0, 0.034, 0.68, 0.02), 0), e.add("cyl8", "#4c4c4c", l(0, 0, 0.012, 0, 0.13, 0.05, 0.13, Math.PI / 2), 0);
  }),
  // cabeça (a origem no centro da cabeça; o rosto para +z; o alto do capacete fica a 0,17)
  crest: Y((e) => {
    for (const t of [0.45, 0.12, -0.21, -0.54, -0.87, -1.2]) e.add("box", "#ffffff", l(0, 0.03 + Math.cos(t) * 0.125, -0.012 + Math.sin(t) * 0.125, 0, 0.034, 0.085 - Math.max(0, -t - 0.6) * 0.06, 0.085, t), 0);
  }),
  // crista de crina: um arco por cima do capacete, da testa à nuca (cor da instância)
  plumes: Y((e) => {
    e.add("cyl5", Vt, l(0, 0.15, -5e-3, 0, 0.05, 0.06, 0.05), 0), [-1, 0, 1].forEach((t) => e.add("box", t ? "#7d3a92" : "#26212a", l(t * 0.03, 0.19, -5e-3, 0, 0.028, 0.25, 0.014, 0, -t * 0.16), 0)), e.add("box", Vt, l(0, -0.04, -0.12, 0, 0.24, 0.05, 0.06, 0.4), 0);
  }),
  // botão do capacete, três penas em pé e a aba da nuca
  knob: Y((e) => {
    e.add("cyl5", Vt, l(0, 0.15, -5e-3, 0, 0.05, 0.06, 0.05), 0), e.add("box", Vt, l(0, -0.04, -0.12, 0, 0.24, 0.05, 0.06, 0.4), 0);
  }),
  wolfhood: Y((e) => {
    const t = "#77706a", a = "#5f5952";
    e.add("box", t, l(0, 0.075, 0.07, 0, 0.1, 0.075, 0.18), 0), e.add("box", a, l(0, 0.07, 0.165, 0, 0.07, 0.055, 0.045), 0), e.add("box", "#1e1c1b", l(0, 0.1, 0.19, 0, 0.035, 0.025, 0.02), 0);
    for (const o of [-1, 1]) e.add("cone4", t, l(o * 0.065, 0.14, -0.01, Math.PI / 4, 0.06, 0.1, 0.04, 0, -o * 0.2), 0);
    e.add("box", a, l(0, -0.3, -0.158, 0, 0.22, 0.36, 0.03, 0.1), 0);
  }),
  mustache: Y((e) => {
    for (const t of [-1, 1])
      e.add("box", "#ffffff", l(t * 0.03, -0.052, 0.103, t * 0.37, 0.055, 0.022, 0.022, 0, t * 0.3), 0), e.add("box", "#ffffff", l(t * 0.057, -0.105, 0.091, t * 0.37, 0.018, 0.06, 0.018), 0);
  }),
  // cor do cabelo
  // corpo (a origem no quadril; o tronco vai de 0 a 0,42; a frente para +z)
  pectoral: Y((e) => {
    e.add("box", Vr, l(0, 0.15, 0.1, 0, 0.2, 0.2, 0.03), 0), e.add("box", I0, l(0, 0.24, 0.108, 0, 0.13, 0.03, 0.03), 0);
    for (const t of [-1, 1]) e.add("box", "#5a3d27", l(t * 0.08, 0.34, 0, 0, 0.04, 0.03, 0.24), 0);
  }),
  mail: Y((e) => {
    e.add("box", "#7c8187", l(0, 0.31, 0, 0, 0.38, 0.12, 0.25), 0), e.add("box", "#6f747a", l(0, 0, 0, 0, 0.36, 0.07, 0.24), 0);
  }),
  // ombreiras e barra da cota de malha
  torque: sd([[new jc(0.1, 0.018, 4, 12).rotateX(Math.PI / 2).translate(0, 0.43, 0.012), "#dcab3c"]]),
  greave: Y((e) => {
    e.add("box", Vr, l(0, -0.42, 0.045, 0, 0.14, 0.22, 0.05), 0);
  }),
  // na perna (a origem no quadril)
  // M4: a armadura de tiras de ferro do legionário (lorica segmentata): faixas em volta do tronco e as placas dos ombros
  segmentata: Y((e) => {
    for (let t = 0; t < 4; t++) e.add("box", t % 2 ? "#9aa0a7" : "#b4b9bf", l(0, 0.07 + t * 0.075, 0, 0, 0.36, 0.06, 0.25), 0);
    for (const t of [-1, 1])
      e.add("box", "#a7adb3", l(t * 0.14, 0.33, 0, 0, 0.14, 0.05, 0.26, 0, t * 0.35), 0), e.add("box", "#8d9399", l(t * 0.17, 0.29, 0, 0, 0.12, 0.04, 0.24, 0, t * 0.55), 0);
    e.add("box", "#c8a24a", l(0, 0.23, 0.128, 0, 0.05, 0.05, 0.02), 0);
  }),
  // M4: a crista atravessada do centurião (de orelha a orelha), na cor do time
  crestT: Y((e) => {
    for (const t of [-1.05, -0.62, -0.2, 0.2, 0.62, 1.05]) e.add("box", "#ffffff", l(Math.sin(t) * 0.13, 0.035 + Math.cos(t) * 0.13, -0.01, 0, 0.09, 0.09 - Math.max(0, Math.abs(t) - 0.7) * 0.07, 0.036, 0, -t), 0);
  }),
  // M4: o capacete cônico do sagitário (o arqueiro do Império, vindo do Oriente): ponta alta e a proteção do pescoço
  conico: Y((e) => {
    e.add("cone7", "#a9a294", l(0, 0.07, 0, 0, 0.27, 0.2, 0.27), 0), e.add("box", "#8d877a", l(0, -0.05, -0.1, 0, 0.22, 0.08, 0.05, 0.35), 0);
  }),
  // escorpião (virado para +z): carrinho de duas rodas com pés na frente, poste, a calha e a armação das molas de corda
  sBody: Y((e) => {
    for (const t of [-1, 1])
      e.add("box", ko, l(t * 0.2, 0.17, -0.05, 0, 0.07, 0.07, 0.95), 0), e.add("box", ko, l(t * 0.2, 0, 0.36, 0, 0.06, 0.2, 0.06), 0);
    e.add("cyl5", "#4a3526", l(0.34, 0.2, -0.32, 0, 0.05, 0.68, 0.05, 0, Math.PI / 2), 0);
    for (const t of [-0.45, 0.36]) e.add("box", ko, l(0, 0.18, t, 0, 0.46, 0.06, 0.06), 0);
    e.add("box", Ua, l(0, 0.2, 0.02, 0, 0.1, 0.5, 0.1), 0), e.add("cyl8", Ua, l(0, 0.68, 0.02, 0, 0.22, 0.05, 0.22), 0), e.add("box", ko, l(0, 0.73, -0.06, 0, 0.12, 0.1, 1.04), 0), e.add("box", "#a07c55", l(0, 0.83, -0.12, 0, 0.05, 0.015, 0.86), 0);
    for (const t of [0.72, 1]) e.add("box", Ua, l(0, t, 0.22, 0, 0.56, 0.06, 0.1), 0);
    for (const t of [-0.27, -0.06, 0.06, 0.27]) e.add("box", Ua, l(t, 0.72, 0.22, 0, 0.05, 0.34, 0.1), 0);
    for (const t of [-1, 1]) {
      e.add("cyl8", kl, l(t * 0.165, 0.72, 0.22, 0, 0.085, 0.34, 0.085), 0);
      for (const a of [0.705, 1.045]) e.add("cyl8", Vt, l(t * 0.165, a, 0.22, 0, 0.13, 0.03, 0.13), 0);
    }
    e.add("cyl8", "#5e4431", l(0.13, 0.88, -0.5, 0, 0.09, 0.26, 0.09, 0, Math.PI / 2), 0);
    for (const t of [-1, 1]) e.add("box", Ua, l(t * 0.15, 0.8, -0.5, 0, 0.03, 0.16, 0.03), 0);
  }),
  sPlate: Y((e) => {
    e.add("box", "#ffffff", l(0, 0.36, 0.3, 0, 0.5, 0.3, 0.025), 0);
  }),
  // escudo da frente, na cor do time
  sArm: Y((e) => {
    e.add("box", ko, l(0.15, -0.02, 0, 0, 0.3, 0.045, 0.04), 0), e.add("box", Vt, l(0.29, -0.025, 0, 0, 0.03, 0.05, 0.05), 0);
  }),
  sString: Kr(0.012, "#e2dccb"),
  sBolt: fc,
  sWheel: ji(0.2),
  // balista (virada para +z): armação grande de quatro rodas, a calha inclinada, a armação das molas na frente e a manivela atrás
  bBody: Y((e) => {
    for (const t of [-1, 1]) e.add("box", ko, l(t * 0.4, 0.26, -0.02, 0, 0.1, 0.1, 1.6), 0);
    for (const t of [-0.74, 0, 0.7]) e.add("box", ko, l(0, 0.27, t, 0, 0.9, 0.08, 0.1), 0);
    for (const t of [-1, 1]) for (const a of [-0.55, 0.55]) e.add("cyl5", "#4a3526", l(t * 0.52, 0.26, a, 0, 0.06, 0.2, 0.06, 0, t * Math.PI / 2), 0);
    for (const t of [-1, 1]) e.add("box", Ua, l(t * 0.12, 0.33, 0.05, 0, 0.1, 0.55, 0.1), 0);
    e.add("box", Ua, l(0, 0.33, -0.5, 0, 0.1, 0.5, 0.1, -0.3), 0), e.add("box", ko, l(0, 0.84, 0.04, 0, 0.22, 0.12, 1.72, -0.06), 0), e.add("box", "#a07c55", l(0, 0.955, 0.02, 0, 0.12, 0.02, 1.5, -0.06), 0);
    for (const t of [0.8, 1.32]) e.add("box", Ua, l(0, t, 0.62, 0, 1.12, 0.1, 0.16), 0);
    for (const t of [-0.54, -0.13, 0.13, 0.54]) e.add("box", Ua, l(t, 0.8, 0.62, 0, 0.1, 0.62, 0.16), 0);
    for (const t of [-1, 1]) {
      e.add("cyl8", kl, l(t * 0.335, 0.8, 0.62, 0, 0.17, 0.62, 0.17), 0);
      for (const a of [0.78, 1.4]) e.add("cyl8", Vt, l(t * 0.335, a, 0.62, 0, 0.25, 0.05, 0.25), 0);
    }
    e.add("cyl8", "#5e4431", l(0.26, 0.99, -0.72, 0, 0.13, 0.52, 0.13, 0, Math.PI / 2), 0);
    for (const t of [-1, 1])
      e.add("box", Ua, l(t * 0.3, 0.84, -0.72, 0, 0.035, 0.3, 0.035), 0), e.add("box", Ua, l(t * 0.3, 0.99, -0.87, 0, 0.035, 0.3, 0.035, Math.PI / 2), 0);
  }),
  bPlate: Y((e) => {
    for (const t of [-1, 1]) e.add("box", "#ffffff", l(t * 0.462, 0.2, -0.02, 0, 0.025, 0.16, 1), 0);
    e.add("box", "#ffffff", l(0, 0.46, 0.715, 0, 0.88, 0.26, 0.025), 0);
  }),
  // tábuas na cor do time
  bArm: Y((e) => {
    e.add("box", ko, l(0.25, -0.045, 0, 0, 0.5, 0.09, 0.08), 0), e.add("box", Vt, l(0.48, -0.05, 0, 0, 0.05, 0.1, 0.09), 0);
  }),
  bString: Kr(0.022, "#e2dccb"),
  bStone: mc,
  bWheel: ji(0.26),
  // trouxa de prata nas costas (M3): saco claro amarrado, com pedras de prata por cima (material que brilha)
  prataCarga: Y((e) => {
    e.add("box", "#e9edf2", l(0, -0.13, 0, 0, 0.26, 0.24, 0.15), 0), e.add("box", "#b9c0c9", l(0, 0.07, 0, 0, 0.27, 0.03, 0.16), 0);
    for (const [t, a, o] of [[-0.07, 0.01, 0.1], [0.05, -0.02, 0.12], [0, 0.03, 0.08]]) e.add("ico", "#ffffff", l(t, 0.11, a, t * 9, o, o * 0.8, o), 0);
  }),
  // D46: a trouxa de ouro do Egito: a mesma trouxa clara, com as pedras douradas
  ouroCarga: Y((e) => {
    e.add("box", "#e9e2d0", l(0, -0.13, 0, 0, 0.26, 0.24, 0.15), 0), e.add("box", "#b9a988", l(0, 0.07, 0, 0, 0.27, 0.03, 0.16), 0);
    for (const [t, a, o] of [[-0.07, 0.01, 0.1], [0.05, -0.02, 0.12], [0, 0.03, 0.08]]) e.add("ico", "#f0c24a", l(t, 0.11, a, t * 9, o, o * 0.8, o), 0);
  }),
  // ── D46: o Egito ──
  // o machado de meia-lua (o "machado épsilon", de cobre), preso no alto do cabo
  // (a lâmina é meio disco: o lado reto preso no cabo pelas amarras, a meia-lua do fio para a frente)
  machadoEg: Y((e) => {
    e.add("cyl5", "#7a5a3c", l(0, -0.1, 0, 0, 0.045, 0.7, 0.045), 0), e.addGeo(f5, "#d08f4f", l(0, 0.45, 0.015, 0, 0.03, 0.36, 0.42), 0);
    for (const t of [0.31, 0.43, 0.55]) e.add("box", "#5e4431", l(0, t, 0.012, 0, 0.06, 0.035, 0.06), 0);
  }),
  // o khopesh: o punho, um pedaço reto de bronze e a lâmina em forma de foice, com o gancho para a frente
  khopesh: Y((e) => {
    e.add("cyl5", "#4a3326", l(0, -0.1, 0, 0, 0.045, 0.18, 0.045), 0), e.add("box", "#b98a4a", l(0, 0.08, 0, 0, 0.035, 0.22, 0.05), 0), e.add("box", "#c99a58", l(0, 0.29, 0, 0, 0.03, 0.2, 0.07, 0.45), 0), e.add("box", "#c99a58", l(0, 0.47, 0.085, 0, 0.03, 0.17, 0.07, 1.25), 0);
  }),
  // o escudo egípcio: alto, de topo redondo; a frente na cor do time (pintada por instância)
  egipcio: Y((e) => {
    e.add("box", "#ffffff", l(0, -0.38, -0.02, 0, 0.42, 0.52, 0.03), 0), e.add("cyl12", "#ffffff", l(0, 0.14, -0.026, 0, 0.42, 0.024, 0.42, Math.PI / 2), 0);
  }),
  // a borda de couro e as manchas do couro de vaca (por cima da frente)
  egipcioBorda: Y((e) => {
    e.add("box", "#5e4431", l(0, -0.395, -0.02, 0, 0.44, 0.03, 0.036), 0);
    for (const t of [-1, 1]) e.add("box", "#5e4431", l(t * 0.21, -0.38, -0.02, 0, 0.026, 0.52, 0.036), 0);
    for (const [t, a, o] of [[-0.09, -0.14, 0.11], [0.08, 0.06, 0.08], [0.07, -0.27, 0.07]]) e.add("cyl8", "#3a2c22", l(t, a, -6e-3, 0, o, 0.012, o * 0.8, Math.PI / 2), 0);
  }),
  // o colar largo (usekh) nos ombros, na cor do time; o do faraó, de ouro e azul
  colar: Y((e) => {
    e.add("cyl12", "#ffffff", l(0, 0.37, 0, 0, 0.44, 0.05, 0.3), 0);
  }),
  colarOuro: Y((e) => {
    e.add("cyl12", "#d9b04a", l(0, 0.37, 0, 0, 0.46, 0.05, 0.32), 0), e.add("cyl12", "#2f5fa8", l(0, 0.38, 0, 0, 0.34, 0.05, 0.22), 0);
  }),
  // a pena dos arqueiros núbios e dos medjay, presa atrás da cabeça
  pena: Y((e) => {
    e.add("box", "#f1ece0", l(0, 0.08, -0.1, 0, 0.035, 0.24, 0.015, -0.35), 0), e.add("box", "#3a3530", l(0, 0.3, -0.18, 0, 0.036, 0.05, 0.016, -0.35), 0);
  }),
  // o capacete dos sherden: dois chifres curvos e o disco no alto (o capacete é o de bronze de sempre)
  chifresElmo: Y((e) => {
    for (const t of [-1, 1])
      e.add("cone4", "#ece2c8", l(t * 0.11, 0.07, 0, 0, 0.06, 0.2, 0.06, 0, -t * 1), 0), e.add("cone4", "#ece2c8", l(t * 0.27, 0.18, 0, 0, 0.045, 0.13, 0.045, 0, -t * 0.15), 0);
    e.add("cyl8", Vt, l(0, 0.16, 0, 0, 0.05, 0.08, 0.05), 0), e.add("cyl8", "#d9b04a", l(0, 0.24, -0.015, 0, 0.13, 0.03, 0.13, Math.PI / 2), 0);
  }),
  // o khat: o lenço preso na testa que cobre a cabeça e fica fofo atrás, preso na nuca. O que cobre a cabeça é o próprio
  // cabelo pintado da cor do lenço (`cap`, no look): esta peça é só a parte fofa de trás e a ponta que cai até a nuca
  khat: Y((e) => {
    e.add("box", "#ffffff", l(0, -0.08, -0.105, 0, 0.27, 0.22, 0.1, 0.12), 0), e.add("box", "#ffffff", l(0, -0.2, -0.15, 0, 0.13, 0.14, 0.05, 0.18), 0);
  }),
  // a coroa azul de guerra (khepresh) do faraó, com bolinhas de ouro e o ureu (a cobra de ouro) na frente
  khepresh: Y((e) => {
    e.add("ico", "#2c4f9a", l(0, 0.12, -0.02, 0, 0.3, 0.38, 0.32), 0);
    for (const [t, a, o] of [[0.07, 0.2, 0.12], [-0.08, 0.26, 0.1], [0.02, 0.32, 0.06], [-0.1, 0.14, 0.14], [0.11, 0.1, 0.12]]) e.add("ico", "#e6c160", l(t, a, o, 0, 0.035, 0.035, 0.035), 0);
    e.add("cone4", "#e6c160", l(0, 0.05, 0.16, 0, 0.045, 0.12, 0.045), 0);
  }),
  // a aljava nas costas, com as penas das flechas aparecendo
  aljava: Y((e) => {
    e.add("cyl8", "#8a5a34", l(0.06, 0.04, -0.15, 0, 0.11, 0.42, 0.11, 0, -0.35), 0);
    for (const t of [-0.025, 0.025]) e.add("box", "#e8e2d4", l(0.2 + t, 0.42, -0.15 + t, 0, 0.012, 0.1, 0.05, 0, -0.35), 0);
  }),
  // o carro de guerra (virado para +z; o piso na altura 0, o eixo das rodas atrás, a lança subindo até a canga dos cavalos)
  carroCaixa: Y((e) => {
    e.add("box", "#7a5a3c", l(0, -0.04, 0, 0, 0.78, 0.05, 0.6), 0), e.add("box", "#5e4431", l(0, -0.06, -0.18, 0, 1, 0.06, 0.06), 0);
    const t = 0.3, a = -0.03, o = uc - hr + 0.05, s = 0.5, i = Math.hypot(o - t, s - a);
    e.add("box", "#6e4f37", l(0, (a + s) / 2, (t + o) / 2, 0, 0.06, 0.06, i, -Math.atan2(s - a, o - t)), 0), e.add("box", "#6e4f37", l(0, s - 0.03, o, 0, Tu * 2 + 0.3, 0.06, 0.07), 0);
    for (const r of [-1, 1]) e.add("cyl5", "#6e4f37", l(r * 0.36, 0, 0.27, 0, 0.04, 0.5, 0.04), 0);
  }),
  // os painéis da frente e dos lados do carro (na cor do time; os do faraó, de ouro)
  carroPainel: Y((e) => {
    e.add("box", "#ffffff", l(0, 0, 0.28, 0, 0.74, 0.46, 0.04), 0);
    for (const t of [-1, 1]) e.add("box", "#ffffff", l(t * 0.37, 0, 0.02, 0, 0.04, 0.34, 0.52), 0);
  }),
  carroRoda: ji(0.44),
  // ── D50: a Grécia (as peças estão em grecia-tropas.ts) ──
  // os escudos: o aspis pintado (a borda de bronze e a frente na cor do time), o de prata, o pequeno da falange e a pelta
  aspisGr: v2,
  aspisGrFace: b2,
  aspisPrata: y2,
  macedonio: x2,
  macedonioFace: M2,
  pelta: k2,
  peltaFace: A2,
  // os bichos dos escudos: a coruja, o cavalo alado e o leão
  ...g2,
  // as armas (o gastrafeta com as duas metades da corda, que vão das pontas do arco até a garra)
  sarissa: C2,
  xyston: S2,
  dardoLongo: E2,
  kopis: I2,
  gastrafeta: q2,
  gCorda: Kr(8e-3, "#e2dccb"),
  // na cabeça: os capacetes coríntio, ático, frígio e beócio, a crista alta, o pétaso, a kausia, o pílos, a alopekis e as plumas
  corintio: N2,
  atico: B2,
  cristaGr: F2,
  frigio: _2,
  beocio: D2,
  petaso: L2,
  kausia: G2,
  pilos: j2,
  alopekis: H2,
  plumas: U2,
  // no tronco: a couraça de linho, a de bronze, as capas, o arqueiro cretense, o fundeiro de Rodes e a exomis do coletor
  linotorax: W2,
  musculosa: V2,
  capa: K2,
  capaCavalo: X2,
  cretense: Y2,
  fundeiro: J2,
  exomis: Z2,
  // no braço esquerdo: os dardos de reserva; na cabeça do cavalo: a estrela de Bucéfalo
  dardosMao: Q2,
  estrela: e5,
  // o Cavalo de Troia (a plataforma e o cavalo; as rodas, a tora e a manta são as do aríete)
  troia: a5,
  // a catapulta de Siracusa (como o escorpião: c = catapulta) e a helépolis
  cBody: s5,
  cPlate: r5,
  cArm: i5,
  cString: Kr(0.016, "#e2dccb"),
  cBolt: fc,
  cWheel: ji(0.2),
  hBody: n5,
  hTime: c5,
  hPortinhola: d5,
  hPedra: mc,
  hRoda: ji(0.3)
}, M5 = /* @__PURE__ */ new Set([
  "emblem",
  "scutum",
  "oval",
  "crest",
  "crestT",
  "mustache",
  "sPlate",
  "bPlate",
  "egipcio",
  "colar",
  "khat",
  "carroPainel",
  "aspisGrFace",
  "macedonioFace",
  "peltaFace",
  "cristaGr",
  "frigio",
  "capa",
  "capaCavalo",
  "exomis",
  "cPlate",
  "hTime",
  "hPortinhola"
]), k5 = {
  sBody: 48,
  sPlate: 48,
  sArm: 96,
  sString: 96,
  sBolt: 48,
  sWheel: 96,
  bBody: 48,
  bPlate: 48,
  bArm: 96,
  bString: 96,
  bStone: 48,
  bWheel: 192,
  greave: 1024,
  carroCaixa: 64,
  carroPainel: 64,
  carroRoda: 128,
  khepresh: 16,
  colarOuro: 16,
  chifresElmo: 128,
  // D50: Alexandre e a helépolis são no máximo 1 por tribo; as máquinas, poucas
  plumas: 16,
  estrela: 16,
  troia: 48,
  cBody: 48,
  cPlate: 48,
  cArm: 96,
  cString: 96,
  cBolt: 48,
  cWheel: 96,
  hBody: 16,
  hTime: 16,
  hPortinhola: 16,
  hPedra: 16,
  hRoda: 96,
  gCorda: 512
}, A5 = {
  hasta: "spear",
  javelin: "spear",
  gladius: "sword",
  longsword: "sword",
  khopesh: "sword",
  // D46: o khopesh como a espada; o machado de meia-lua, como o machado
  sarissa: "spear",
  xyston: "spear",
  dardoLongo: "spear",
  kopis: "sword"
}, O0 = (e) => e && A5[e] || e, z5 = { spear: 1.4, hasta: 1.6, javelin: 1.2, sarissa: $2, xyston: P2, dardoLongo: w2 }, T5 = { armR: -1.4, rzR: -0.95, armL: -1.45, rzL: 0.3 }, C5 = { armR: -0.85, rzR: -0.75, armL: -1, rzL: 0.25, lean: 0.55, desce: 0.75 }, Xr = { armR: -1.4, rzR: 0.3, rot: -0.4, yaw: 0 }, zl = 0.31, R0 = {
  escudo: [0.04, 0.06, 0.27],
  escudoMac: [0.04, 0.14, 0.26],
  armL: -0.5,
  rzL: 0.4,
  armLMac: -0.6,
  rzLMac: 0.5,
  armR: -2.45,
  rzR: -0.05,
  legL: -0.18,
  legR: 0.1,
  lean: 0.05,
  desce: 0.06,
  sobe: 0.6,
  sobeSarissa: 0.45,
  slide: -0.5,
  slideSarissa: -0.55
}, $5 = {
  aspis: [-0.05, -0.26, 0.2],
  parma: [0.04, -0.24, 0.14],
  scutum: [0.02, -0.27, 0.19],
  oval: [0.03, -0.24, 0.16],
  egipcio: [0.02, -0.25, 0.17],
  // a aspis: a borda de cima no queixo
  aspisGr: [-0.05, -0.26, 0.2],
  prata: [-0.05, -0.26, 0.2],
  pelta: [0.04, -0.17, 0.15],
  macedonio: [0, -0.25, 0.17]
}, Tl = /* @__PURE__ */ new Set(["aspis", "aspisGr", "prata"]), S5 = { crest: 0.22, crestT: 0.22, plumes: 0.22, knob: 0.22, conico: 0.22, cristaGr: 0.34, frigio: 0.25, plumas: 0.4, pilos: 0.26, alopekis: 0.26, beocio: 0.22, petaso: 0.19, kausia: 0.19 }, or = /* @__PURE__ */ new Set(["horseman", "eques", "ala", "hippeus", "hetairos", "alexandre"]), fr = /* @__PURE__ */ new Set(["carro", "farao"]), P5 = /* @__PURE__ */ new Set(["ram", "ariete_coberto", "scorpio", "ballista", "cavalo_troia", "catapulta", "helepolis"]), Cl = {
  // a espada longa: o braço fica alto e o pulso deita a lâmina, que cai em cima da borda do escudo, do lado do ombro (longe
  // da cabeça)
  longsword: { up: -2.75, end: -2.3, wrist: 1.9, spin: 0.1, rz: 0, L: 0.75 },
  gladius: { up: -2.65, end: -1.35, wrist: 0.9, spin: 0.2, rz: -0.15, L: 0.48 },
  // D46: o khopesh (a lâmina sobe reta e faz a curva da foice, com o gancho para a frente) e o machado de meia-lua (o cabo e o
  // fio da lâmina larga): pts são os pontos (altura, frente) da arma que podem encostar no outro
  khopesh: { up: -2.65, end: -1.35, wrist: 0.9, spin: 0.2, rz: -0.15, L: 0.53, pts: [[0.14, 0], [0.22, 0], [0.3, 5e-3], [0.38, 0.045], [0.45, 0.08], [0.49, 0.14], [0.52, 0.2], [0.53, 0.24]] },
  machadoEg: { up: -2.7, end: -1.4, wrist: 0.75, spin: 0, rz: -0.15, L: 0.62, pts: [[0.15, 0], [0.3, 0], [0.45, 0], [0.6, 0], [0.3, 0.12], [0.38, 0.19], [0.45, 0.225], [0.52, 0.19], [0.6, 0.12]] },
  // D50: a kopis (a lâmina curva, que alarga perto da ponta)
  kopis: { up: -2.65, end: -1.35, wrist: 0.9, spin: 0.2, rz: -0.15, L: 0.56, pts: O2 }
}, Ga = {
  deer: { body: [0.34, 0.4, 0.95], leg: 0.72, legW: 0.075, head: [0.17, 0.2, 0.36], neck: 0.32, tail: [0.08, 0.12, 0.06], color: ["#8a5a36", "#7d5230", "#93613b"], antl: !0 },
  boar: { body: [0.4, 0.42, 0.85], leg: 0.3, legW: 0.1, head: [0.24, 0.26, 0.46], neck: 0.04, tail: [0.04, 0.14, 0.04], color: ["#3e3229", "#4a3b30"], tusks: !0 },
  wolf: { body: [0.24, 0.28, 0.72], leg: 0.38, legW: 0.07, head: [0.17, 0.18, 0.34], neck: 0.18, tail: [0.07, 0.34, 0.07], color: ["#77746f", "#6a665f"] },
  aurochs: { body: [0.58, 0.64, 1.4], leg: 0.66, legW: 0.15, head: [0.3, 0.32, 0.5], neck: 0.1, tail: [0.06, 0.42, 0.06], color: ["#2b221d", "#3a2a20"], horns: !0 },
  dog: { body: [0.2, 0.24, 0.58], leg: 0.32, legW: 0.06, head: [0.15, 0.16, 0.3], neck: 0.16, tail: [0.05, 0.3, 0.05], color: ["#7a6650", "#5d4d3c", "#8a7a62"] },
  horse: { body: [0.36, 0.46, 1.15], leg: 0.78, legW: 0.085, head: [0.17, 0.22, 0.46], neck: 0.52, tail: [0.08, 0.5, 0.08], color: ["#6b4a32", "#3b2a20", "#8a5f3c", "#5a3d28"], neckTilt: 0.72, headTilt: 0.85, neckW: 1 },
  // D47: a gazela (fina e clara, chifres em gancho para trás), o crocodilo (comprido e baixo, focinho chato, a cauda grossa
  // deitada no chão) e o hipopótamo (redondo, pernas curtas, cabeção)
  gazela: { body: [0.25, 0.3, 0.74], leg: 0.62, legW: 0.055, head: [0.13, 0.15, 0.3], neck: 0.32, tail: [0.05, 0.12, 0.04], color: ["#c99a5e", "#d4a76a", "#bd8e55"], chifres: !0, neckTilt: 0.5 },
  crocodilo: { body: [0.44, 0.2, 1.2], leg: 0.13, legW: 0.09, head: [0.22, 0.12, 0.62], neck: 0.02, tail: [0.2, 1.05, 0.12], color: ["#4f5a32", "#5a6638", "#465230"], caudaRx: 1.52, semPastar: !0, pernasAbertas: 1.45, semOrelhas: !0, headTilt: 0.12, mordeReto: !0 },
  hipopotamo: { body: [0.86, 0.76, 1.5], leg: 0.3, legW: 0.2, head: [0.46, 0.4, 0.56], neck: 0.08, tail: [0.06, 0.18, 0.06], color: ["#9a7f80", "#a58a8a", "#8e7476"], redondo: !0 },
  // D51: a cabra-selvagem da Ática (o agrími): pequena e atarracada, castanha, com os chifres curvados para trás e a barbicha
  cabra: { body: [0.25, 0.3, 0.6], leg: 0.42, legW: 0.065, head: [0.12, 0.15, 0.26], neck: 0.22, tail: [0.05, 0.1, 0.04], color: ["#94775a", "#86694c", "#a08364"], neckTilt: 0.45, cabra: !0 }
}, E5 = Ga.horse.color.filter((e) => e !== "#3b2a20"), Cu = Ga.horse.leg + Ga.horse.body[1], Va = (e) => e * e * (3 - 2 * e);
function ei(e, t, a) {
  if (e < 0.12) return a - 0.12 * Math.sin(e / 0.12 * Math.PI);
  if (e < 0.68) return a + (t - a) * Va((e - 0.12) / 0.56);
  if (e < 0.8) return t;
  const o = (e - 0.8) / 0.2;
  return t + (a - t) * o * o;
}
const ti = (e) => e > 0.85 ? (e - 0.85) / 0.15 : e < 0.15 ? 1 - e / 0.15 : 0, pc = 2.6;
function gc(e) {
  const t = L[e]?.key ?? "";
  if (fr.has(t)) return ur + 0.62;
  if (or.has(t)) return Ga.horse.leg + Ga.horse.body[1] * 0.5;
  if (t === "ram") return 0.6;
  if (t === "scorpio" || t === "catapulta") return 0.75;
  if (t === "ballista") return 0.85;
  if (t === "cavalo_troia") return 1.3;
  if (t === "helepolis") return 1.4;
  const a = Ga[t];
  return a ? a.leg + a.body[1] * 0.5 : 0.72;
}
function w5(e) {
  const t = L[e]?.key ?? "";
  if (fr.has(t)) return ur + 1.15;
  if (or.has(t)) return Cu + 0.1;
  if (t === "ram" || t === "ariete_coberto") return t === "ram" ? 1.15 : 1.45;
  if (t === "scorpio" || t === "catapulta") return 1.08;
  if (t === "ballista") return 1.45;
  if (t === "cavalo_troia") return 1.25;
  if (t === "helepolis") return 1.1;
  const a = Ga[t];
  return a ? a.leg + a.body[1] + 0.06 : 1.15;
}
const Zo = (e) => {
  let t = Math.imul(e ^ 2654435769, 2246822507);
  return t ^= t >>> 13, t = Math.imul(t, 3266489909), ((t ^ t >>> 16) >>> 0) / 4294967296;
}, Bt = (e, t) => e[Math.floor(t * e.length) % e.length];
class I5 {
  constructor(t = 720, a = 160) {
    x(this, "group", new Xs());
    x(this, "hm", {});
    x(this, "am", {});
    x(this, "rm", {});
    x(this, "slotR");
    x(this, "maxR", 48);
    x(this, "ring");
    x(this, "barBg");
    x(this, "barFg");
    x(this, "slotH");
    x(this, "slotA");
    x(this, "lookKey", []);
    x(this, "heading", new Float32Array(4096));
    x(this, "phase", new Float32Array(4096));
    x(this, "lastP", new Float32Array(4096));
    x(this, "lastCd", new Int16Array(4096));
    x(this, "lastCarry", new Int16Array(4096));
    // para o som: golpe, ataque e entrega
    /** muros (D35): a peça do muro na frente de quem ataca (troncos ou pedras): a que distância (do centro de quem ataca) e até
     *  que altura ela vai. O golpe, a estocada e a mordida param ali: os troncos ficam no meio do terreno do bloco, não na
     *  borda. Guardado por unidade (quem ataca fica parado: a conta é feita uma vez) */
    x(this, "muroFrente", /* @__PURE__ */ new Map());
    x(this, "m", { b: new ht(), hip: new ht(), tor: new ht(), l: new ht(), t: new ht(), al: new ht(), ar: new ht(), hd: new ht(), lgL: new ht(), lgR: new ht() });
    /** peças do M3 (XGEO): cada uma desenha só quem a usa; xn = quantas neste quadro */
    x(this, "xm", {});
    x(this, "xn", {});
    /** M3: onde cada pessoa estava no último quadro (corpo, cabeça e escudo): a espada do M3 e a mordida dos bichos param nela
     *  em vez de atravessar. vq: o quadro; vb: pé (x, y, z), giro, escala; vh: cabeça (x, y, z), raio, altura da crista;
     *  ve: escudo (tipo, centro, eixos do lado, de cima e da frente, meia largura, quanto sobe e quanto desce do centro) */
    x(this, "quadro", 0);
    x(this, "vq", new Int32Array(4096).fill(-9));
    x(this, "vb", new Float32Array(4096 * 5));
    x(this, "vh", new Float32Array(4096 * 5));
    x(this, "ve", new Float32Array(4096 * 16));
    /** o golpe das espadas do M3 contra uma pessoa: o ângulo do braço em que a lâmina encosta nela (guardado por unidade) */
    x(this, "lamina", /* @__PURE__ */ new Map());
    /** M3: meio passo para trás de quem golpeia com a espada longa (ou o gládio) uma pessoa muito perto, só no desenho (vai e
     *  volta aos poucos): colado, a lâmina comprida batia logo na borda do escudo dele, quase sem descer */
    x(this, "recuo", new Float32Array(4096));
    /** D50: a falange fechada, de 0 (aberta) a 1 (fechada), mudando aos poucos (num instante curto); atrasT: de 0 a 1, há outra
     *  tropa da falange logo na frente (a lança sobe) */
    x(this, "falT", new Float32Array(4096));
    x(this, "atrasT", new Float32Array(4096));
    x(this, "_fp", new We());
    x(this, "e", new _h());
    x(this, "q", new zi());
    x(this, "p", new We());
    x(this, "s", new We());
    x(this, "v", new We());
    x(this, "c", new kt());
    /** as cores das peças pintadas, já lidas (ler o texto da cor a cada quadro, para centenas de soldados, pesa no celular) */
    x(this, "cores", /* @__PURE__ */ new Map());
    x(this, "_s0", new ht());
    x(this, "_s1", new ht());
    x(this, "_s2", new ht());
    x(this, "_sp", new We());
    x(this, "_mao", new ht());
    x(this, "_cm", new ht());
    x(this, "_ct", new ht());
    x(this, "_gm", new ht());
    x(this, "_za", new We(0, 0, 1));
    x(this, "_d", new We());
    x(this, "_cq", new zi());
    x(this, "_cp", new We());
    x(this, "_cs", new We());
    this.maxH = t, this.maxA = a;
    const o = lt({}, { NO_SNOW: "" }), s = lt({ vertexColors: !0 }, { NO_SNOW: "" });
    for (const c in E0) {
      const d = c === "leg" || c === "arm" ? t * 2 : t, h = !!E0[c].attributes.color, u = new it(E0[c], h ? s : o, d);
      u.instanceMatrix.setUsage(Qt), u.frustumCulled = !1, u.castShadow = !0, u.count = 0;
      for (let f = 0; f < d; f++) u.setColorAt(f, this.c.set("#ffffff"));
      this.group.add(u), this.hm[c] = u;
    }
    for (const c in Ml) {
      const d = c === "leg" ? a * 4 : a, h = ["head", "ears", "antlers", "horns", "tusks", "chifres", "chifresCabra"].includes(c), u = new it(Ml[c], h ? s : o, d);
      u.instanceMatrix.setUsage(Qt), u.frustumCulled = !1, u.castShadow = !0, u.count = 0;
      for (let f = 0; f < d; f++) u.setColorAt(f, this.c.set("#ffffff"));
      this.group.add(u), this.am[c] = u;
    }
    for (const c in w0) {
      const d = c === "wheel" ? this.maxR * 4 : this.maxR, h = !!w0[c].attributes.color, u = new it(w0[c], h ? s : o, d);
      u.instanceMatrix.setUsage(Qt), u.frustumCulled = !1, u.castShadow = !0, u.count = 0;
      for (let f = 0; f < d; f++) u.setColorAt(f, this.c.set(c === "wheel" ? "#6b4a2f" : "#ffffff"));
      this.group.add(u), this.rm[c] = u;
    }
    const i = Sr(new Dc({ vertexColors: !0, specular: "#ffffff", shininess: 70, emissive: "#3a3e45", flatShading: !0 }), { NO_SNOW: "" });
    for (const c in Al) {
      const d = k5[c] ?? t, h = new it(Al[c], c === "prataCarga" || c === "ouroCarga" || c === "aspisPrata" ? i : s, d);
      if (h.instanceMatrix.setUsage(Qt), h.frustumCulled = !1, h.castShadow = !0, h.count = 0, M5.has(c)) for (let u = 0; u < d; u++) h.setColorAt(u, this.c.set("#ffffff"));
      this.group.add(h), this.xm[c] = h, this.xn[c] = 0;
    }
    this.slotR = new Int32Array(this.maxR).fill(-1);
    const r = new Lh(0.36, 0.46, 28).rotateX(-Math.PI / 2);
    this.ring = new it(r, new Os({ color: 16777215, transparent: !0, opacity: 0.95, depthWrite: !1, toneMapped: !1 }), t);
    const n = new ki(1, 0.11);
    this.barBg = new it(n, new Os({ color: 1711900, transparent: !0, opacity: 0.75, depthTest: !1, toneMapped: !1 }), 400), this.barFg = new it(n.clone().translate(0.5, 0, 0), new Os({ color: 16777215, transparent: !0, opacity: 1, depthTest: !1, toneMapped: !1 }), 400);
    for (const c of [this.ring, this.barBg, this.barFg])
      c.instanceMatrix.setUsage(Qt), c.frustumCulled = !1, c.count = 0, this.group.add(c);
    this.ring.renderOrder = 5, this.barBg.renderOrder = 8, this.barFg.renderOrder = 9;
    for (let c = 0; c < t; c++) this.ring.setColorAt(c, this.c.set("#9dffc4"));
    for (let c = 0; c < 400; c++) this.barFg.setColorAt(c, this.c.set("#6fe08a"));
    this.slotH = new Int32Array(t).fill(-1), this.slotA = new Int32Array(a).fill(-1);
  }
  /** d: distância até a face da peça; top: até onde ela vai (as pontas dos troncos são finas e escapam dos raios: vale a
   *  altura do modelo, menor na obra); esp: a grossura (a paliçada é uma fileira de troncos; a muralha ocupa o bloco) */
  frenteMuro(t, a, o, s, i, r) {
    const n = `${o}|${Math.round(s * 50)}|${Math.round(i * 50)}|${Math.round(r * 50)}|${t.done[o]}|${t.work[o] >> 5}`, c = this.muroFrente.get(a);
    if (c && c.k === n) return c;
    const d = Math.sin(r), h = Math.cos(r), u = xe[t.kind[o] - Se], f = u.key === "palisade", m = u.key === "tufa";
    let g = 1 / 0;
    for (const k of [0.1, 0.3, 0.55, 0.8]) {
      const M = th(t, o, s, i, d, h, k * (t.done[o] ? 1 : 0.3));
      M !== null && M < g && (g = M);
    }
    const p = t.done[o] ? 1 : Math.max(0.12, Math.min(1, t.work[o] / (u.time * 100))), v = { k: n, d: g, top: b3(u.key) * p, esp: f ? 0.26 : m ? 0.74 : 1 };
    return this.muroFrente.set(a, v), this.muroFrente.size > 512 && this.muroFrente.clear(), v;
  }
  /** o muro (de qualquer dono) até 2 m na frente de quem atira: a lança na mão sobe por cima dele (D35) */
  muroNaFrente(t, a, o, s, i) {
    const r = Math.sin(i), n = Math.cos(i), c = t.size;
    for (let d = 0.2; d <= 2; d += 0.2) {
      const h = Math.floor(o + r * d), u = Math.floor(s + n * d);
      if (h < 0 || u < 0 || h >= c || u >= c) return null;
      const f = t.bAt[u * c + h] - 1;
      if (f >= 0 && t.isBuilding(f) && t.bdef(f).wall) {
        const m = this.frenteMuro(t, a, f, o, s, i);
        return m.d < 3 ? m : null;
      }
    }
    return null;
  }
  /** D50: lê a falange fechada da simulação (World.emFalange, só para ler) e vê se há outra tropa da falange da tribo logo na
   *  frente (até 1,7 m, quase na mesma linha) */
  falangeDe(t, a, o) {
    const s = t.emFalange(a), i = t.falanges[t.owner[a]];
    let r = !1;
    if (s && i) {
      const c = this.heading[a], d = Math.sin(c), h = Math.cos(c);
      for (let u = 0; u < i.length; u += 3) {
        if (i[u + 2] === a) continue;
        const f = (i[u] - t.x[a]) / 256, m = (i[u + 1] - t.z[a]) / 256, g = f * d + m * h, p = f * h - m * d;
        if (g > 0.25 && g < 1.7 && Math.abs(p) < 0.45) {
          r = !0;
          break;
        }
      }
    }
    const n = Math.min(1, o * 8);
    this.falT[a] += ((s ? 1 : 0) - this.falT[a]) * n, this.atrasT[a] += ((r ? 1 : 0) - this.atrasT[a]) * n;
  }
  trs(t, a, o, s, i = 0, r = 0, n = 0, c = 1, d = c, h = c) {
    return this.e.set(i, r, n, "YXZ"), this.q.setFromEuler(this.e), this.p.set(a, o, s), this.s.set(c, d, h), t.compose(this.p, this.q, this.s);
  }
  /** uma peça do M3 neste quadro (col: a cor, nas pintadas por instância) */
  put(t, a, o) {
    const s = this.xm[t], i = this.xn[t];
    !s || i >= s.instanceMatrix.count || (s.setMatrixAt(i, a), o !== void 0 && s.instanceColor && s.setColorAt(i, this.cor(o)), this.xn[t] = i + 1);
  }
  cor(t) {
    let a = this.cores.get(t);
    return a || (a = new kt(t), this.cores.set(t, a)), a;
  }
  /** a ferramenta na mão: as de sempre têm uma vaga por pessoa; as armas do M3 são peças à parte */
  tool(t, a, o) {
    S0.includes(a) ? this.hm[a].setMatrixAt(t, o) : this.put(a, o);
  }
  look(t, a) {
    const o = Zo(a * 7 + 1), s = Zo(a * 13 + 5), i = t.owner[a], r = i >= 0 && i < t.players.length ? t.players[i].era : 0, n = i === ea ? "#4f6b4a" : t.players[i]?.color ?? "#888", c = L[t.kind[a]].key, d = Bt(gl, o), h = Bt(vl, s), u = Bt(m5, o), f = Bt(p5, s), m = Bt(h5, s), g = Bt(bl, o), p = { skin: d, hair: h, tunic: m, skirt: n, legs: d, arms: d, weapon: null, shield: null, bigHair: !1, sc: 0.95 + o * 0.08, team: n };
    switch (c) {
      case "villager":
        return r >= 3 && t.players[i]?.civ === "grecia" ? { ...p, tunic: d, arms: d, extras: [["exomis", "torso", Bt(y5, s)]] } : { ...p, tunic: r >= 3 ? Bt(v5, s) : r ? g : m, arms: r ? d : m };
      case "warrior":
        return { ...p, tunic: n, skirt: m, weapon: "club", sc: 1.02 };
      case "axeman":
        return { ...p, tunic: n, skirt: g, weapon: "axe", sc: 1.04 };
      case "hunter":
        return { ...p, weapon: "spear" };
      case "archer":
        return { ...p, tunic: n, skirt: g, weapon: "bow" };
      case "spearman":
        return { ...p, tunic: n, skirt: g, weapon: "spear", shield: r >= 2 ? Vt : "#8a6a44", sc: 1.04, helmet: r >= 2 };
      case "swordsman":
        return { ...p, tunic: n, skirt: g, weapon: "sword", shield: "#8a6a44", sc: 1.05, helmet: !0 };
      case "slinger":
        return { ...p, tunic: g, skirt: n, weapon: "sling", sc: 0.98 };
      case "horseman":
        return { ...p, tunic: n, skirt: g, weapon: "spear", helmet: !0, sc: 1 };
      case "barbarian":
        return { ...p, tunic: Bt(["#4f6b4a", "#6b5a3a", "#3f5a6a"], o), skirt: "#5a4d3c", legs: "#5a4d3c", weapon: "spear", shield: Bt(["#3f6a4a", "#8a6a3a"], s), hair: Bt(["#c48a4a", "#8a5a2a", "#d9a35f"], o), bigHair: !0, sc: 1.05 };
      // ── M3 ──
      // hoplita (Reino): lança longa, escudo redondo grande de bronze com o emblema do time, capacete de bronze com crista
      // de crina na cor do time e caneleiras de bronze
      case "hoplite":
        return { ...p, tunic: n, skirt: g, weapon: "hasta", shield: Vt, shieldKind: "aspis", helmet: !0, sc: 1.05, extras: [["crest", "head", n], ["greave", "legs"]] };
      // eques: cavaleiro romano com lança, escudinho redondo (parma) e capacete com crista preta
      case "eques":
        return { ...p, tunic: n, skirt: g, weapon: "spear", shield: "#8a6a44", shieldKind: "parma", helmet: !0, sc: 1, extras: [["crest", "head", "#2b2422"]] };
      // hastado (República): escudo comprido e curvo na cor do time, gládio, capacete Montefortino com três penas e o
      // peitoral quadrado de bronze
      case "hastatus":
        return { ...p, tunic: n, skirt: g, weapon: "gladius", shield: n, shieldKind: "scutum", helmet: !0, sc: 1.04, extras: [["plumes", "head"], ["pectoral", "torso"]] };
      // triário: o veterano de cota de malha, com o escudo comprido, a lança longa e o capacete com crista
      case "triarius":
        return { ...p, tunic: "#9a9ea4", skirt: n, weapon: "hasta", shield: n, shieldKind: "scutum", helmet: !0, sc: 1.06, extras: [["mail", "torso"], ["knob", "head"], ["crest", "head", "#2b2422"]] };
      // vélite: tropa leve com a pele de lobo na cabeça, escudinho redondo e dardos
      case "velite":
        return { ...p, tunic: n, skirt: g, weapon: "javelin", shield: "#8a6a44", shieldKind: "parma", cap: "#77706a", sc: 0.98, extras: [["wolfhood", "head"]] };
      // ── M4: o Império ──
      // legionário: a armadura de tiras de ferro, o escudo retangular curvo na cor do time, o gládio e o capacete imperial
      // (com a proteção da nuca)
      case "legionario":
        return { ...p, tunic: n, skirt: "#7a3328", weapon: "gladius", shield: n, shieldKind: "scutum", helmet: !0, sc: 1.05, extras: [["segmentata", "torso"], ["knob", "head"]] };
      // auxiliar: cota de malha, escudo oval na cor do time, a lança longa
      case "auxiliar":
        return { ...p, tunic: "#8f949a", skirt: n, weapon: "hasta", shield: n, shieldKind: "oval", helmet: !0, sc: 1.04, extras: [["mail", "torso"]] };
      // sagitário: o arqueiro com o capacete cônico e a cota de malha
      case "sagitario":
        return { ...p, tunic: n, skirt: g, weapon: "bow", sc: 1, cap: "#a9a294", extras: [["mail", "torso"], ["conico", "head"]] };
      // ala: a cavalaria do Império, com cota de malha, escudo oval e a crista amarela
      case "ala":
        return { ...p, tunic: "#8f949a", skirt: n, weapon: "spear", shield: n, shieldKind: "oval", helmet: !0, sc: 1, extras: [["mail", "torso"], ["crest", "head", "#d9b04a"]] };
      // centurião: cota de malha, caneleiras, o gládio, o escudo e a crista atravessada na cor do time
      case "centuriao":
        return { ...p, tunic: "#8f949a", skirt: n, weapon: "gladius", shield: n, shieldKind: "scutum", helmet: !0, sc: 1.1, extras: [["mail", "torso"], ["crestT", "head", n], ["greave", "legs"]] };
      // ── D46: o Egito. Peito nu e saiote de linho branco; o time no escudo (alto, de topo redondo, de couro de vaca), no
      // colar largo e, em quem não tem escudo, no saiote; os núbios com a pena; no Novo Império, o corpete de linho e o khat
      case "machado":
        return { ...p, skin: u, arms: u, legs: u, tunic: u, hair: "#17120e", skirt: vs, weapon: "machadoEg", shield: n, shieldKind: "egipcio", sc: 1.03, extras: [["colar", "torso", n]] };
      case "lanceiro":
        return { ...p, skin: u, arms: u, legs: u, tunic: u, hair: "#17120e", skirt: vs, weapon: "spear", shield: n, shieldKind: "egipcio", sc: 1.02, extras: [["colar", "torso", n]] };
      case "nubio":
        return { ...p, skin: f, arms: f, legs: f, tunic: f, hair: "#120d0a", skirt: n, weapon: "bow", sc: 1, extras: [["pena", "head"], ["colar", "torso", n]] };
      case "medjay":
        return { ...p, skin: f, arms: f, legs: f, tunic: f, hair: "#120d0a", skirt: n, weapon: "javelin", sc: 0.98, extras: [["pena", "head"], ["colar", "torso", n]] };
      case "sherden":
        return { ...p, tunic: n, skirt: vs, weapon: "longsword", shield: Vt, shieldKind: "aspis", helmet: !0, sc: 1.06, extras: [["chifresElmo", "head"]] };
      case "guarda":
        return { ...p, skin: u, arms: u, legs: u, tunic: u, hair: "#17120e", cap: "#ece6d4", skirt: vs, weapon: "machadoEg", shield: n, shieldKind: "egipcio", sc: 1.04, extras: [["khat", "head", "#ece6d4"], ["colar", "torso", n]] };
      case "assiut_lanca":
        return { ...p, skin: u, arms: u, legs: u, tunic: u, hair: "#17120e", skirt: g5, weapon: "hasta", shield: n, shieldKind: "egipcio", sc: 1.03, extras: [["colar", "torso", n]] };
      case "assiut_arco":
        return { ...p, skin: f, arms: f, legs: f, tunic: f, hair: "#120d0a", skirt: n, weapon: "bow", sc: 1, extras: [["pena", "head"], ["aljava", "torso"], ["colar", "torso", n]] };
      case "khopesh":
        return { ...p, skin: u, arms: u, legs: u, tunic: P0, hair: "#17120e", cap: n, skirt: vs, weapon: "khopesh", shield: n, shieldKind: "egipcio", sc: 1.05, extras: [["khat", "head", n]] };
      case "corredor":
        return { ...p, skin: u, arms: u, legs: u, tunic: u, hair: "#17120e", skirt: vs, weapon: "spear", shield: n, sc: 0.99, extras: [["colar", "torso", n]] };
      case "arco_composto":
        return { ...p, skin: u, arms: u, legs: u, tunic: P0, hair: "#17120e", cap: n, skirt: n, weapon: "bow", sc: 1.02, extras: [["khat", "head", n], ["aljava", "torso"]] };
      case "carro":
        return { ...p, skin: u, arms: u, legs: u, tunic: P0, hair: "#17120e", cap: n, skirt: vs, weapon: "bow", sc: 1, extras: [["khat", "head", n]] };
      case "farao":
        return { ...p, skin: u, arms: u, legs: u, tunic: "#f3ecd8", hair: "#17120e", skirt: "#f3ecd8", weapon: "bow", sc: 1.06, extras: [["khepresh", "head"], ["colarOuro", "torso"]] };
      // ── D50: a Grécia, tudo com cara de Atenas (docs/20-estudo-grecia.md, seções 4 e 14). O time no escudo pintado inteiro
      // (com um bicho grande: o cavalo alado, o leão e, no de elite, a coruja de Atena), na crista alta e na saia (o quíton);
      // a couraça de linho branca com a saia de tiras; os capacetes mudam com a era: coríntio (o rosto coberto) no Arcaico,
      // ático (o rosto à mostra) no Clássico e frígio (o alto curvado para a frente) no Helenístico
      case "hoplita":
        return { ...p, tunic: Wa, skirt: n, weapon: "hasta", shield: n, shieldKind: "aspisGr", brasao: "pegaso", helmet: !0, sc: 1.04, extras: [["corintio", "head"], ["cristaGr", "head", n], ["linotorax", "torso"], ["greave", "legs"]] };
      case "hoplita_atenas":
        return { ...p, tunic: Wa, skirt: n, weapon: "hasta", shield: n, shieldKind: "aspisGr", brasao: "leao", helmet: !0, sc: 1.05, extras: [["atico", "head"], ["cristaGr", "head", n], ["linotorax", "torso"], ["greave", "legs"]] };
      // o hoplita de elite (os soldados escolhidos de Atenas): a couraça de bronze com os músculos, a capa e a coruja no escudo
      case "hoplita_elite":
        return { ...p, tunic: b5, skirt: n, weapon: "hasta", shield: n, shieldKind: "aspisGr", brasao: "coruja", helmet: !0, sc: 1.08, extras: [["corintio", "head"], ["cristaGr", "head", n], ["musculosa", "torso"], ["capa", "torso", n], ["greave", "legs"]] };
      // os peltastas: leves, com a pelta (o escudo de meia-lua) e os dardos (dois de reserva na mão do escudo); o do Arcaico com
      // o gorro trácio de pele de raposa; o de Ifícrates com a couraça de linho, o pílos de bronze e os dardos mais compridos
      case "peltasta":
        return { ...p, tunic: n, skirt: g, weapon: "javelin", shield: n, shieldKind: "pelta", cap: "#a5643a", sc: 1, extras: [["alopekis", "head"], ["dardosMao", "armL"]] };
      case "peltasta_ificrates":
        return { ...p, tunic: Wa, skirt: n, weapon: "dardoLongo", shield: n, shieldKind: "pelta", helmet: !0, sc: 1.02, extras: [["pilos", "head"], ["linotorax", "torso"], ["dardosMao", "armL"]] };
      // o arqueiro de Creta: o escudinho de bronze nas costas e a aljava; o fundeiro de Rodes: a bolsa das balas de chumbo
      case "arqueiro_creta":
        return { ...p, tunic: n, skirt: Wa, weapon: "bow", sc: 1, extras: [["cretense", "torso"]] };
      case "fundeiro_rodes":
        return { ...p, tunic: n, skirt: Wa, weapon: "sling", sc: 0.99, extras: [["fundeiro", "torso"]] };
      // a cavalaria: o hippeus (o cavaleiro leve, de pétaso e dardo) e os hetairos (os Companheiros: o capacete beócio, a
      // couraça de linho, a capa e o xyston, a lança comprida)
      case "hippeus":
        return { ...p, tunic: n, skirt: Wa, weapon: "javelin", cap: "#cfb47c", sc: 1, extras: [["petaso", "head"]] };
      // o cabelo na cor do chapéu
      case "hetairos":
        return { ...p, tunic: Wa, skirt: n, weapon: "xyston", helmet: !0, sc: 1.02, extras: [["beocio", "head"], ["linotorax", "torso"], ["capaCavalo", "torso", n]] };
      // Alexandre, no Bucéfalo: o capacete de ouro com as duas plumas brancas, a capa e o xyston, a lança dos Companheiros (o
      // cavalo preto com a estrela branca na testa fica no desenho do cavalo). A cavalo, a lança passa pelo lado direito do
      // cavalo até o alvo; a espada, de cima do cavalo, descia por dentro do pescoço dele
      case "alexandre":
        return { ...p, tunic: Wa, skirt: n, weapon: "xyston", helmet: !0, cap: xl, sc: 1.1, extras: [["frigio", "head", xl], ["plumas", "head"], ["linotorax", "torso"], ["capaCavalo", "torso", n], ["greave", "legs"]] };
      // o Helenístico: o escudo de prata (o argiráspide, com a kopis e a crista) e o falangita (a sarissa e o escudo pequeno da
      // falange macedônica, com o sol de Vergina); o gastrafeta, com a kausia (a boina macedônica) e a aljava dos virotes
      case "escudo_prata":
        return { ...p, tunic: Wa, skirt: n, weapon: "kopis", shield: "#dfe3e8", shieldKind: "prata", helmet: !0, sc: 1.05, extras: [["frigio", "head", Vt], ["cristaGr", "head", n], ["linotorax", "torso"], ["greave", "legs"]] };
      case "falangita":
        return { ...p, tunic: Wa, skirt: n, weapon: "sarissa", shield: n, shieldKind: "macedonio", helmet: !0, sc: 1.04, extras: [["frigio", "head", Vt], ["linotorax", "torso"], ["greave", "legs"]] };
      case "gastrafeta":
        return { ...p, tunic: n, skirt: Wa, weapon: "gastrafeta", sc: 1, extras: [["kausia", "head"], ["aljava", "torso"]] };
      // gaulês (bárbaro do Reino em diante): espada longa, escudo oval pintado, torque de ouro, cabelo grande e bigode
      case "gaul": {
        const v = Bt(["#c48a4a", "#d9a35f", "#a8733a", "#e0b870"], o);
        return { ...p, tunic: Bt(["#3f6a4a", "#6a3f3a", "#3f5a7a", "#7a6a3a"], s), skirt: "#5a4d3c", legs: Bt(["#7a5a3a", "#6a4a3a", "#7a6248"], o), weapon: "longsword", shield: Bt(["#4f7a5a", "#9a5a3a", "#5a6a8a", "#a08048"], s), shieldKind: "oval", hair: v, bigHair: !0, sc: 1.07, extras: [["torque", "torso"], ["mustache", "head", v]] };
      }
    }
    return p;
  }
  colorHuman(t, a) {
    const o = this.hm, s = this.c;
    o.leg.setColorAt(t * 2, s.set(a.legs)), o.leg.setColorAt(t * 2 + 1, s), o.skirt.setColorAt(t, s.set(a.skirt)), o.torso.setColorAt(t, s.set(a.tunic)), o.arm.setColorAt(t * 2, s.set(a.arms)), o.arm.setColorAt(t * 2 + 1, s), o.head.setColorAt(t, s.set(a.skin)), o.hair.setColorAt(t, s.set(a.cap ?? (a.helmet ? Vt : a.hair))), o.shield.setColorAt(t, s.set(a.shield ?? "#888"));
    for (const i in o) o[i].instanceColor && (o[i].instanceColor.needsUpdate = !0);
  }
  speciesOf(t, a) {
    const o = t.kind[a] === Ne ? t.sub[a] : t.kind[a];
    return L[o]?.key ?? "deer";
  }
  update(t, a, o, s, i, r, n, c) {
    const d = t.size, h = t.vis[i], u = this.hm, f = this.am, m = this.rm;
    let g = 0, p = 0, v = 0, k = 0, M = 0;
    for (const y in this.xn) this.xn[y] = 0;
    this.quadro++;
    for (let y = 0; y < t.top; y++) {
      if (!t.alive[y]) continue;
      const T = t.kind[y];
      if (T >= Se) {
        const B = xe[T - Se], W = t.x[y] / 256, j = t.z[y] / 256;
        if (r && t.owner[y] !== i && !h[Math.floor(j) * d + Math.floor(W)]) continue;
        const ae = Be(t.map, W, j), oe = s.has(y);
        oe && v < this.maxH && this.ring.setMatrixAt(v++, l(W, ae + 0.08, j, 0, B.size * 0.95, 1, B.size * 0.95)), (oe || t.hp[y] < B.hp) && k < 400 && this.bar(k++, W, ae + (B.estrada ? 0.7 : 2.3), j, t.hp[y] / B.hp, B.size * 0.6, c);
        continue;
      }
      const z = (t.px[y] + (t.x[y] - t.px[y]) * a) / 256, C = (t.pz[y] + (t.z[y] - t.pz[y]) * a) / 256;
      if (r && t.owner[y] !== i) {
        const B = Math.floor(z), W = Math.floor(C);
        if (B < 0 || W < 0 || B >= d || W >= d || !h[W * d + B]) continue;
      }
      const A = t.x[y] - t.px[y], S = t.z[y] - t.pz[y], $ = (A !== 0 || S !== 0) && t.state[y] === Mt, P = Be(t.map, z, C);
      let E = this.heading[y];
      if ($) E = Math.atan2(A, S);
      else if (T !== Ne && (t.task[y] === St || t.task[y] === It || t.task[y] === nt) && t.tgt[y] >= 0) {
        const B = t.tgt[y];
        let W, j;
        t.task[y] === St && t.tgtTile[y] ? (W = B % d + 0.5, j = Math.floor(B / d) + 0.5) : (W = t.x[B] / 256, j = t.z[B] / 256), Math.abs(W - z) + Math.abs(j - C) > 0.05 && (E = Math.atan2(W - z, j - C));
      }
      const O = this.heading[y];
      this.heading[y] = O + Math.atan2(Math.sin(E - O), Math.cos(E - O)) * Math.min(1, o * 10);
      const I = this.heading[y], q = Math.hypot(A, S) / 256 * 10, R = T === Ne ? "" : L[T].key, Z = T === Ne || t.owner[y] === tt || R === "dog";
      if (R === "ram" || R === "ariete_coberto" || R === "cavalo_troia") {
        if (M >= this.maxR) continue;
        this.phase[y] += $ ? o * q / 0.22 : 0, this.slotR[M] !== y * 8 + t.owner[y] + 1 && (this.slotR[M] = y * 8 + t.owner[y] + 1, m.cloth.setColorAt(M, this.c.set(t.players[t.owner[y]]?.color ?? "#888")), m.cloth.instanceColor && (m.cloth.instanceColor.needsUpdate = !0)), this.poseRam(t, y, M, z, P, C, I, a), M++;
      } else if (fr.has(R)) {
        if (p + 2 > this.maxA || g >= this.maxH) continue;
        const B = Ga.horse, W = q > 1.1, j = Math.cos(I), ae = Math.sin(I), oe = R === "farao";
        this.phase[y] += $ ? o * q * 2.6 / (B.leg * yl) : 0;
        for (const Q of [-1, 1]) {
          const re = y * 64 + T + (Q > 0 ? 262144 : 0);
          if (this.slotA[p] !== re) {
            this.slotA[p] = re;
            const Ee = this.c.set(oe ? "#ece6da" : Bt(B.color, Zo(y * 3 + Q)));
            for (const Fe of ["body", "neck", "head", "ears", "tail"]) f[Fe].setColorAt(p, Ee);
            for (let Fe = 0; Fe < 4; Fe++) f.leg.setColorAt(p * 4 + Fe, Ee);
            f.collar.setColorAt(p, this.c.set(t.players[t.owner[y]]?.color ?? "#888"));
            for (const Fe in f) f[Fe].instanceColor && (f[Fe].instanceColor.needsUpdate = !0);
          }
          const ot = Q * Tu, Yt = z + ot * j + uc * ae, dt = C - ot * ae + uc * j;
          this.poseAnimal(p, B, Yt, Be(t.map, Yt, dt), dt, I, $, this.phase[y] + Q * 0.35, n, !1, W, !1, yl, !1, 0, 0, !0, !0), p++;
        }
        const le = this.m, ke = z + hr * ae, Ie = C + hr * j, De = Be(t.map, ke, Ie);
        this.trs(le.b, ke, De + ur, Ie, 0, I, 0), this.put("carroCaixa", le.b), this.put("carroPainel", le.b, oe ? "#d9b04a" : t.players[t.owner[y]]?.color ?? "#888");
        for (const Q of [-1, 1]) this.put("carroRoda", le.l.multiplyMatrices(le.b, this.trs(le.t, Q * 0.48, -0.02, -0.18, this.phase[y] * 0.7)));
        const de = t.owner[y], je = `${T}:${de}:${de >= 0 && de < t.players.length ? t.players[de].era : 0}`, ce = this.look(t, y);
        if ((this.slotH[g] !== y || this.lookKey[g] !== je) && (this.slotH[g] = y, this.lookKey[g] = je, this.colorHuman(g, ce)), $ && W) {
          const Q = this.phase[y] / Math.PI % 2;
          Q < this.lastP[y] && Na.emit("animal.hooves", z, C, 0.5), this.lastP[y] = Q;
        }
        this.poseHuman(t, y, g, ce, ke, De, Ie, I, !1, n, a, ur, !0), g++;
      } else if (or.has(R)) {
        if (p >= this.maxA || g >= this.maxH) continue;
        const B = Ga.horse, W = q > 1.1;
        this.phase[y] += $ ? o * q * 2.6 / B.leg : 0;
        const j = y * 64 + T, ae = R === "alexandre";
        if (this.slotA[p] !== j) {
          this.slotA[p] = j;
          const De = this.c.set(ae ? "#2a2420" : Bt(R === "hippeus" || R === "hetairos" ? E5 : B.color, Zo(y)));
          for (const de of ["body", "neck", "head", "ears", "tail"]) f[de].setColorAt(p, De);
          for (let de = 0; de < 4; de++) f.leg.setColorAt(p * 4 + de, De);
          f.collar.setColorAt(p, this.c.set(t.players[t.owner[y]]?.color ?? "#888"));
          for (const de in f) f[de].instanceColor && (f[de].instanceColor.needsUpdate = !0);
        }
        this.poseAnimal(p, B, z, P, C, I, $, this.phase[y], n, !1, W, !1, 1, !1, 0, 0, !0, !0), ae && this.put("estrela", this.m.hd), p++;
        const oe = t.owner[y], le = `${T}:${oe}:${oe >= 0 && oe < t.players.length ? t.players[oe].era : 0}`, ke = this.look(t, y);
        (this.slotH[g] !== y || this.lookKey[g] !== le) && (this.slotH[g] = y, this.lookKey[g] = le, this.colorHuman(g, ke));
        const Ie = $ ? Math.abs(Math.cos(this.phase[y])) * (W ? 0.06 : 0.025) : 0;
        if ($ && W) {
          const De = this.phase[y] / Math.PI % 2;
          De < this.lastP[y] && Na.emit("animal.hooves", z, C, 0.5), this.lastP[y] = De;
        }
        this.poseHuman(t, y, g, ke, z, P, C, I, $, n, a, Cu + Ie - 0.44 * ke.sc), g++;
      } else if (R === "scorpio" || R === "ballista" || R === "catapulta") {
        if (g >= this.maxH) continue;
        this.phase[y] += $ ? o * q / (R === "ballista" ? 0.26 : 0.2) : 0, this.poseMachine(t, y, g, R === "ballista" ? "b" : R === "catapulta" ? "c" : "s", z, P, C, I, $, n, a), g++;
      } else if (R === "helepolis")
        this.phase[y] += $ ? o * q / 0.3 : 0, this.poseHelepolis(t, y, z, P, C, I, $, a);
      else if (Z) {
        if (p >= this.maxA) continue;
        const B = this.speciesOf(t, y), W = Ga[B] ?? Ga.deer;
        this.phase[y] += $ ? o * q * 2.6 / W.leg : 0;
        const j = y * 64 + T;
        if (this.slotA[p] !== j) {
          this.slotA[p] = j;
          const De = this.c.set(Bt(W.color, Zo(y)));
          T === Ne && De.multiplyScalar(0.8);
          for (const de of ["body", "neck", "head", "ears", "tail", "redondo"]) f[de].setColorAt(p, De);
          for (let de = 0; de < 4; de++) f.leg.setColorAt(p * 4 + de, De);
          f.collar.setColorAt(p, this.c.set(t.players[t.owner[y]]?.color ?? "#888"));
          for (const de in f) f[de].instanceColor && (f[de].instanceColor.needsUpdate = !0);
        }
        const ae = T !== Ne && t.task[y] === nt && !$;
        let oe = 0, le = 0, ke = 0;
        const Ie = T === Ne ? 1 : 1 + (B === "aurochs" ? 0.1 : 0);
        if (ae) {
          const De = 1 - Math.max(0, Math.min(1, (t.cd[y] - a) / L[T].cd));
          oe = De > 0.8 ? (De - 0.8) / 0.2 : De < 0.2 ? 1 - De / 0.2 : 0;
          const de = t.tgt[y];
          if (de >= 0 && t.alive[de]) {
            const je = Math.hypot(t.x[de] - t.x[y], t.z[de] - t.z[y]) / 256, ce = W.body[2] * 0.5 + W.neck * 0.3 + W.head[2] * 0.85, Q = t.kind[de] < Ne ? L[t.kind[de]].radius : 0.5;
            if (t.kind[de] >= Se && xe[t.kind[de] - Se].wall) le = Math.max(0, Math.min(0.5, this.frenteMuro(t, y, de, z, C, I).d - ce));
            else {
              const ot = je - Q * 0.95;
              le = Math.max(0, Math.min(W.body[2] * 0.3, ot - ce)), t.kind[de] < Ne && (ke = Math.min(0, ot - ce * Ie) / Ie);
            }
            const re = this.escudoNaFrente(de, z, P + (W.leg + W.body[1] * 0.8) * Ie, C, I);
            re !== null && (ke = Math.min(ke, Math.min(0, re - ce * Ie) / Ie), le = Math.max(0, Math.min(le, (re - ce * Ie) / Ie)));
          }
        }
        ae && t.cd[y] > this.lastCd[y] && Na.emit(B === "boar" ? "hit.boar" : B === "aurochs" ? "hit.aurochs" : "hit.bite", z, C), this.lastCd[y] = T === Ne ? 0 : t.cd[y], this.poseAnimal(p, W, z, P, C, I, $, this.phase[y], n, T === Ne, t.fast[y] === 1, B === "deer" && Zo(y * 3) < 0.5, Ie, ae, oe, le, t.owner[y] >= 0 && T !== Ne, !1, ke), p++;
      } else {
        if (g >= this.maxH) continue;
        this.phase[y] += $ ? o * q * 7.2 : 0;
        const B = t.owner[y], W = `${T}:${B}:${B >= 0 && B < t.players.length ? t.players[B].era : 0}`, j = this.look(t, y);
        (this.slotH[g] !== y || this.lookKey[g] !== W) && (this.slotH[g] = y, this.lookKey[g] = W, this.colorHuman(g, j)), L[T].falange && this.falangeDe(t, y, o), this.poseHuman(t, y, g, j, z, P, C, I, $, n, a), g++;
      }
      const ee = fr.has(R), U = or.has(R), se = P5.has(R), w = R === "helepolis" ? 2.8 : ee ? 2.3 : R === "ram" || R === "ariete_coberto" || R === "cavalo_troia" || R === "ballista" ? 1.9 : U ? 1.6 : R === "scorpio" || R === "catapulta" ? 1.5 : Z ? 1.2 : 1;
      s.has(y) && v < this.maxH && this.ring.setMatrixAt(v++, l(z, P + 0.06, C, 0, w, 1, w)), T !== Ne && (s.has(y) || t.hp[y] < L[T].hp) && k < 400 && this.bar(k++, z, P + (R === "helepolis" ? 5.4 : R === "cavalo_troia" ? 2.85 : ee ? 2.5 : U ? 2.6 : R === "ram" ? 1.75 : R === "ariete_coberto" ? 2 : R === "ballista" ? 1.95 : R === "scorpio" || R === "catapulta" ? 1.6 : Z ? 1.3 : 1.55), C, t.hp[y] / L[T].hp, R === "helepolis" ? 1.2 : ee || U || se ? 0.9 : 0.7, c);
    }
    for (const y in u)
      u[y].count = g, u[y].instanceMatrix.needsUpdate = !0;
    u.leg.count = u.arm.count = g * 2;
    for (const y in f)
      f[y].count = p, f[y].instanceMatrix.needsUpdate = !0;
    f.leg.count = p * 4;
    for (const y in m)
      m[y].count = M, m[y].instanceMatrix.needsUpdate = !0;
    m.wheel.count = M * 4;
    for (const y in this.xm) {
      const T = this.xm[y], z = this.xn[y];
      T.count = z, T.visible = z > 0, z && (T.instanceMatrix.clearUpdateRanges(), T.instanceMatrix.addUpdateRange(0, z * 16), T.instanceMatrix.needsUpdate = !0, T.instanceColor && (T.instanceColor.clearUpdateRanges(), T.instanceColor.addUpdateRange(0, z * 3), T.instanceColor.needsUpdate = !0));
    }
    this.ring.count = v, this.ring.instanceMatrix.needsUpdate = !0, this.barBg.count = this.barFg.count = k, this.barBg.instanceMatrix.needsUpdate = this.barFg.instanceMatrix.needsUpdate = !0, this.barFg.instanceColor && (this.barFg.instanceColor.needsUpdate = !0);
  }
  bar(t, a, o, s, i, r, n) {
    i = Math.max(0, Math.min(1, i)), this.p.set(a, o, s), this.s.set(r, 1, 1), this.barBg.setMatrixAt(t, this.m.l.compose(this.p, n, this.s)), this.v.set(-r / 2, 0, 0).applyQuaternion(n), this.p.set(a + this.v.x, o + this.v.y, s + this.v.z), this.s.set(r * i, 1, 1), this.barFg.setMatrixAt(t, this.m.l.compose(this.p, n, this.s)), this.barFg.setColorAt(t, this.c.set(i > 0.6 ? "#6fe08a" : i > 0.3 ? "#f2c14e" : "#e0533c"));
  }
  /** mão direita ou esquerda (ponto no braço) em coordenadas do mundo, com a orientação do tronco e um giro em X */
  gripTorso(t, a, o, s, i = 0) {
    return this.v.set(0, -0.35, o).applyMatrix4(a), t.copy(this.m.tor).setPosition(this.v).multiply(this.trs(this.m.t, 0, 0, 0, s, i));
  }
  /** M3: guarda o escudo de e (a matriz dele tem a escala da pessoa) */
  guardaEscudo(t, a, o) {
    const s = o.elements, i = t * 16, r = this.ve, n = Math.hypot(s[0], s[1], s[2]) || 1, [c, d, h] = Tl.has(a) ? [0.36, 0.36, 0.36] : a === "parma" ? [0.21, 0.21, 0.21] : a === "oval" ? [0.21, 0.38, 0.38] : a === "scutum" ? [0.25, 0.39, 0.39] : a === "egipcio" ? [0.21, 0.35, 0.4] : a === "pelta" ? [0.27, (z2 + T2) / 2, 0.22] : a === "macedonio" ? [0.27, 0.27, 0.27] : [0.24, 0.24, 0.24];
    r[i] = { round: 1, aspis: 2, parma: 3, scutum: 4, oval: 5, egipcio: 6, aspisGr: 7, pelta: 8, prata: 9, macedonio: 10 }[a], r[i + 1] = s[12], r[i + 2] = s[13], r[i + 3] = s[14];
    for (let u = 0; u < 3; u++)
      r[i + 4 + u] = s[u] / n, r[i + 7 + u] = s[4 + u] / n, r[i + 10 + u] = s[8 + u] / n;
    r[i + 13] = c * n, r[i + 14] = d * n, r[i + 15] = h * n;
  }
  /** M3: guarda o corpo e a cabeça de e (depois de body: a cabeça está em m.hd) */
  guardaCorpo(t, a, o, s, i, r) {
    const n = this.vb, c = this.vh, d = this.m.hd.elements, h = t * 5;
    n[h] = o, n[h + 1] = s, n[h + 2] = i, n[h + 3] = r, n[h + 4] = a.sc, c[h] = d[12], c[h + 1] = d[13], c[h + 2] = d[14], c[h + 3] = 0.15 * a.sc * (a.bigHair ? 1.18 : 1);
    let u = 0;
    if (a.extras) for (const [f] of a.extras) u = Math.max(u, S5[f] ?? 0);
    c[h + 4] = u * a.sc, this.vq[t] = this.quadro;
  }
  /** M3: o ponto (px, py, pz) está dentro da pessoa t (corpo, pernas, cabeça com a crista ou escudo)? f = folga */
  dentro(t, a, o, s, i) {
    const r = this.vb, n = this.vh, c = this.ve, d = t * 5, h = r[d + 4], u = r[d + 3], f = a - r[d], m = s - r[d + 2], g = (o - r[d + 1]) / h, p = (f * Math.cos(u) - m * Math.sin(u)) / h, v = (f * Math.sin(u) + m * Math.cos(u)) / h, k = i / h;
    if (Math.abs(p) < 0.27 + k && g > 0.3 && g < 0.92 + k && Math.abs(v) < 0.14 + k || Math.abs(p) < 0.2 + k && g > -0.1 && g <= 0.3 && Math.abs(v) < 0.13 + k) return !0;
    const M = a - n[d], y = o - n[d + 1], T = s - n[d + 2], z = n[d + 3] + i;
    if (M * M + y * y + T * T < z * z || n[d + 4] > 0 && y > 0 && y < n[d + 4] + i && M * M + T * T < (0.06 + i) ** 2) return !0;
    const C = t * 16, A = c[C];
    if (A) {
      const S = a - c[C + 1], $ = o - c[C + 2], P = s - c[C + 3], E = S * c[C + 10] + $ * c[C + 11] + P * c[C + 12];
      if (Math.abs(E) < 0.05 + i) {
        const O = S * c[C + 4] + $ * c[C + 5] + P * c[C + 6], I = S * c[C + 7] + $ * c[C + 8] + P * c[C + 9], q = c[C + 13] + i;
        if (A === 4) {
          if (Math.abs(O) < q && I < c[C + 14] + i && I > -c[C + 15] - i) return !0;
        } else {
          const R = I > 0 ? c[C + 14] + i : c[C + 15] + i;
          if ((O / q) ** 2 + (I / R) ** 2 < 1) return !0;
        }
      }
    }
    return !1;
  }
  /** M3: o golpe do gládio ou da espada longa contra uma pessoa: até onde ele vai no caminho de GOLPE (0 = erguido, 1 = o
   *  fim) antes de a lâmina encostar nela (no escudo, no ombro, na cabeça ou na crista); null = não encosta (ou a pessoa não foi
   *  desenhada agora). Faz as contas com as mesmas matrizes do desenho, no instante da pancada (guardado por unidade) */
  bladeStop(t, a, o, s, i, r, n, c) {
    if (this.vq[a] < this.quadro - 1) return null;
    const d = this.vb, h = a * 5, u = a * 16, f = this.ve, m = `${a}|${Math.round(s * 40)}|${Math.round(r * 40)}|${Math.round(n * 40)}|${Math.round(d[h] * 40)}|${Math.round(d[h + 2] * 40)}|${Math.round(d[h + 3] * 20)}|${Math.round(f[u + 1] * 25)}|${Math.round(f[u + 2] * 25)}|${Math.round(f[u + 3] * 25)}`, g = this.lamina.get(t);
    if (g && g.k === m) return g.a;
    const p = this._s0, v = this._s1, k = this._s2, M = this._sp;
    this.trs(p, s, i, r, 0, n, 0, o.sc), p.multiply(this.trs(this.m.t, 0, 0.46, 0, 0.2));
    let y = null;
    for (let T = 0; T <= 1.0001 && y === null; T += 0.025)
      if (v.multiplyMatrices(p, this.trs(this.m.t, -0.215, 0.38, 0, c.up + (c.end - c.up) * T, 0, -c.rz)), k.multiplyMatrices(v, this.trs(this.m.t, 0, -0.35, 0, Math.PI - 0.75 + c.wrist * T, c.spin)), c.pts) {
        for (const [z, C] of c.pts)
          if (M.set(0, z, C).applyMatrix4(k), this.dentro(a, M.x, M.y, M.z, 0.025)) {
            y = Math.max(0, T - 0.025);
            break;
          }
      } else for (let z = 0.12; z <= c.L + 1e-6; z += 0.04)
        if (M.set(0, z, 0).applyMatrix4(k), this.dentro(a, M.x, M.y, M.z, 0.025)) {
          y = Math.max(0, T - 0.025);
          break;
        }
    return this.lamina.set(t, { k: m, a: y }), this.lamina.size > 512 && this.lamina.clear(), y;
  }
  /** M3: a distância (do centro do bicho, andando na direção h) até a frente do escudo da pessoa t, se o escudo estiver
   *  virado para ele e no caminho do focinho (na altura py); null = sem escudo no caminho */
  escudoNaFrente(t, a, o, s, i) {
    if (this.vq[t] < this.quadro - 1) return null;
    const r = this.ve, n = t * 16;
    if (!r[n]) return null;
    const c = Math.sin(i), d = Math.cos(i), h = c * r[n + 10] + d * r[n + 12];
    if (h > -0.3) return null;
    const u = ((r[n + 1] - a) * r[n + 10] + (r[n + 2] - o) * r[n + 11] + (r[n + 3] - s) * r[n + 12]) / h;
    if (u < 0) return null;
    const f = a + c * u - r[n + 1], m = o - r[n + 2], g = s + d * u - r[n + 3], p = f * r[n + 4] + m * r[n + 5] + g * r[n + 6], v = f * r[n + 7] + m * r[n + 8] + g * r[n + 9];
    return Math.abs(p) > r[n + 13] + 0.1 || v > r[n + 14] + 0.12 || v < -r[n + 15] - 0.12 ? null : u - 0.06;
  }
  /** o corpo de uma pessoa (pernas, saia, tronco, braços, cabeça e cabelo) na pose dada; deixa prontas as matrizes do tronco,
   *  dos braços, da cabeça e das pernas (para o escudo, a ferramenta e as peças do M3) */
  body(t, a, o, s, i, r, n, c, d, h, u, f, m, g = 0, p = 0) {
    const v = this.hm, k = this.m;
    this.trs(k.b, o, s, i, 0, r, 0, a.sc), k.hip.multiplyMatrices(k.b, this.trs(k.t, 0, 0.46, 0)), k.tor.multiplyMatrices(k.hip, this.trs(k.t, 0, 0, 0, m)), v.torso.setMatrixAt(t, k.tor), v.leg.setMatrixAt(t * 2, k.lgL.multiplyMatrices(k.hip, this.trs(k.t, 0.09, 0, 0, n, 0, g))), v.leg.setMatrixAt(t * 2 + 1, k.lgR.multiplyMatrices(k.hip, this.trs(k.t, -0.09, 0, 0, c, 0, p))), v.skirt.setMatrixAt(t, k.l.multiplyMatrices(k.hip, this.trs(k.t, 0, 0.03, 0, m * 0.35))), k.al.multiplyMatrices(k.tor, this.trs(k.t, 0.215, 0.38, 0, d, 0, -u)), v.arm.setMatrixAt(t * 2, k.al), k.ar.multiplyMatrices(k.tor, this.trs(k.t, -0.215, 0.38, 0, h, 0, -f)), v.arm.setMatrixAt(t * 2 + 1, k.ar), k.hd.multiplyMatrices(k.tor, this.trs(k.t, 0, 0.53, 0, -m * 0.6)), v.head.setMatrixAt(t, k.hd), v.hair.setMatrixAt(t, k.l.multiplyMatrices(k.hd, this.trs(k.t, 0, 0.03, -0.012, 0, 0, 0, a.bigHair ? 1.18 : 1)));
  }
  /** mount > 0: montado (altura extra do quadril, em cima do cavalo) */
  poseHuman(t, a, o, s, i, r, n, c, d, h, u, f = 0, m = !1) {
    const g = this.hm, p = this.m, v = this.phase[a], k = Math.sin(v), M = h + a * 0.37, y = f > 0 && !m;
    let T = 0, z = 0, C = 0.05 + Math.sin(M * 1.3) * 0.03, A = -0.05 - Math.sin(M * 1.3) * 0.03, S = 0.07, $ = -0.07, P = 0, E = 0, O = 0, I = 0, q = 0, R = 0;
    const Z = O0(s.weapon), ee = Z === "spear" && s.weapon ? s.weapon : "spear";
    let U = s.weapon, se = Z === "spear" || s.weapon === "gastrafeta" ? "torso" : s.weapon === "bow" ? "left" : "arm", w = Z === "spear" ? 0.12 : s.weapon === "bow" ? 0 : s.weapon === "sling" ? Math.PI - 0.12 : s.weapon === "longsword" || s.weapon === "khopesh" || s.weapon === "kopis" ? Math.PI - 1 : Z === "sword" ? Math.PI - 0.3 : 0.79, B = !1, W = 0, j = !1, ae = s.weapon === "hasta" ? -0.55 : s.weapon === "sarissa" ? -0.57 : 0, oe = 0, le = !0, ke = !0;
    const Ie = () => {
      $ = -0.42, S = 0.42, C = A + 0.06;
    }, De = t.task[a];
    if (y && (d || De !== nt || t.state[a] === Mt))
      C = -0.75, S = 0.1, A = -0.25, P = d ? 0.14 : 0.03;
    else if (d)
      T = k * 0.65, z = -k * 0.65, C = -k * 0.5, A = k * 0.5, E = Math.abs(Math.cos(v)) * 0.035;
    else if (De === St && t.phase[a] === gu) {
      const ce = t.tgt[a], Q = t.tgtTile[a] === 1, re = Q && t.map.tree[ce] > 0, ot = Q && t.resKind[ce] === 1, Yt = !Q && t.kind[ce] >= Se, dt = (Ee, Fe) => {
        const st = M / Ee % 1;
        st < this.lastP[a] && Na.emit(Fe, i, n), this.lastP[a] = st;
      };
      if (re)
        A = ei(M / 1 % 1, -2.75, -1.35), Ie(), P = 0.1 + ti(M / 1 % 1) * 0.12, U = "axe", se = "arm", w = Math.PI - 0.6, dt(1, "work.chop");
      else if (Q && !ot)
        A = ei(M / 1.15 % 1, -2.8, -0.55), Ie(), P = 0.22 + ti(M / 1.15 % 1) * 0.14, U = "pick", se = "arm", w = Math.PI - 0.6, dt(1.15, t.resKind[ce] >= 3 ? "work.pickMetal" : "work.pick");
      else if (Yt)
        A = ei(M / 1.4 % 1, -1.95, -0.35), Ie(), P = 0.32 + ti(M / 1.4 % 1) * 0.1, U = "pick", se = "arm", w = Math.PI - 0.7, dt(1.4, "work.hoe");
      else if (ot) {
        const Ee = Math.sin(M * 4.5);
        A = -0.95 + Ee * 0.45, C = -0.95 - Ee * 0.45, $ = -0.2, S = 0.2, P = 0.5, U = null, dt(1.4, "work.rustle");
      } else
        A = -0.55 + Math.sin(M * 7) * 0.3, C = -0.4, P = 0.68, U = null, dt(1.6, "work.rustle");
    } else if (De === It && t.state[a] !== Mt) {
      const ce = M / 0.75 % 1;
      A = ei(ce, -2.3, -0.7), $ = -0.15, C = -0.75, P = 0.15 + ti(ce) * 0.08, U = "mallet", se = "arm", w = Math.PI - 0.75, ce < this.lastP[a] && Na.emit("work.mallet", i, n), this.lastP[a] = ce;
    } else if (De === nt && t.state[a] !== Mt) {
      const ce = L[t.kind[a]], Q = 1 - Math.max(0, Math.min(1, (t.cd[a] - u) / ce.cd)), re = t.tgt[a], ot = !!ce.hunt && re >= 0 && t.owner[re] === tt;
      if (t.cd[a] > this.lastCd[a] && !ce.proj && !(ot && re >= 0 && t.alive[re] && t.reach(a, re, !1) / 256 >= pc)) {
        const Ee = re >= 0 && t.kind[re] >= Se;
        Na.emit(Ee ? "hit.wall" : Z === "sword" ? "hit.sword" : s.weapon === "axe" || s.weapon === "machadoEg" ? "hit.axe" : Z === "spear" ? "hit.spear" : "hit.club", i, n);
      }
      const Yt = re >= 0 && t.alive[re] ? t.reach(a, re, !1) / 256 : 9, dt = re >= 0 && t.alive[re] && t.kind[re] >= Se && xe[t.kind[re] - Se].wall ? this.frenteMuro(t, a, re, i, n, c) : null;
      if (s.weapon === "gastrafeta") {
        const Ee = T5, Fe = C5, st = Q < 0.08 ? 0 : Q < 0.26 ? Va((Q - 0.08) / 0.18) : Q < 0.62 ? 1 : Q < 0.8 ? 1 - Va((Q - 0.62) / 0.18) : 0;
        A = Ee.armR + (Fe.armR - Ee.armR) * st, $ = Ee.rzR + (Fe.rzR - Ee.rzR) * st, C = Ee.armL + (Fe.armL - Ee.armL) * st, S = Ee.rzL + (Fe.rzL - Ee.rzL) * st, P = Fe.lean * st + (Q >= 0.3 && Q < 0.58 ? Math.sin((Q - 0.3) / 0.28 * Math.PI * 2) * 0.035 : 0), U = "gastrafeta", se = "torso", oe = -zl * (1 - st * 0.5), W = zl * (1 - st * 0.5);
        const Lt = re >= 0 && t.alive[re] && t.kind[re] < Ne ? gc(t.kind[re]) : 0.45, N = Math.atan2(0.82 * s.sc + f - Lt, Math.max(1, Yt + 0.5)) - (Q < 0.08 ? 0.12 * (1 - Q / 0.08) : 0);
        w = Math.PI / 2 + N * (1 - st) + Fe.desce * st - P, le = Q >= 0.45, ke = Q >= 0.6;
      } else if (ce.proj === "arrow" || s.weapon === "bow")
        U = "bow", se = "left", w = 0, C = -1.5, S = 0.2, $ = -0.3, P = -0.04, A = Q < 0.2 ? -0.95 - Q / 0.2 * 0.5 : -1.45, j = Q >= 0.25;
      else if (ce.proj === "stone")
        if (U = "sling", se = "arm", C = -0.55, S = 0.18, P = -0.03, Q < 0.2) {
          const Ee = Q / 0.2;
          A = -0.75 - Ee * 2.05, w = Math.PI / 2 + 0.7 - Ee * 0.85;
        } else if (Q < 0.85)
          A = -2.8, $ = -0.18, w = Math.PI / 2 - 0.1, q = M * 15;
        else {
          const Ee = (Q - 0.85) / 0.15;
          A = -2.8 + Va(Ee) * 2.05, w = Math.PI / 2 - 0.1 + Ee * 0.8, P = -0.03 + Ee * 0.12;
        }
      else if ((ce.proj === "spear" || ot) && Yt >= pc) {
        if (U = Q < 0.3 ? null : ee, se = "torso", w = Math.PI / 2 - 0.25, W = 0.1, C = -1, P = -0.05, Q < 0.3)
          A = -1.25 + Q / 0.3 * 1.05, P = 0.12 - Q / 0.3 * 0.17;
        else if (Q < 0.75) A = -0.2 - Va((Q - 0.3) / 0.45) * 2.55;
        else if (Q < 0.9) A = -2.75;
        else {
          const Fe = (Q - 0.9) / 0.1;
          A = -2.75 + Fe * Fe * 1.5, P = -0.05 + Fe * 0.17;
        }
        const Ee = this.muroNaFrente(t, a, i, n, c);
        if (Ee) {
          const Fe = (0.84 - 0.35 * Math.cos(A)) * s.sc + f, st = 0.35 * Math.sin(-A) * s.sc, Lt = Math.atan2(Ee.top + 0.25 - Fe, Math.max(0.12, Ee.d - st));
          Lt > 0.25 && (w = Math.PI / 2 - Math.min(1.35, Lt));
        }
      } else if (Z === "spear" || ce.proj === "spear" || ot) {
        if (U = ee, se = "torso", W = 0.05, C = Tl.has(s.shieldKind ?? "") ? -0.55 : s.shield ? -0.9 : -0.5, S = 0.15, ee === "hasta" || ee === "sarissa" || s.shieldKind === "pelta")
          if (Q < 0.15) A = -2.3;
          else if (Q < 0.85) A = -2.3 - Va((Q - 0.15) / 0.7) * 0.6;
          else {
            const D = (Q - 0.85) / 0.15;
            A = -2.9 + D * D * 0.6;
          }
        else if (Q < 0.15) A = -1.25;
        else if (Q < 0.85) A = -1.25 + Va((Q - 0.15) / 0.7) * 0.9;
        else {
          const D = (Q - 0.85) / 0.15;
          A = -0.35 - D * D * 0.9;
        }
        P = 0.06 + (Q > 0.85 ? (Q - 0.85) / 0.15 : Q < 0.15 ? 1 - Q / 0.15 : 0) * 0.12;
        let Ee = Yt, Fe = 0.72, st = re >= 0 ? Math.hypot(t.x[re] - t.x[a], t.z[re] - t.z[a]) / 256 : Yt;
        if (re >= 0 && this.recuo[re] > 0 && t.tgt[re] === a && (st += this.recuo[re], Ee += this.recuo[re]), dt)
          Ee = dt.d, st = dt.d, Fe = Math.min(0.72, dt.top * 0.6);
        else if (re >= 0 && t.alive[re] && t.kind[re] < Ne) {
          const D = Ga[L[t.kind[re]].key];
          if (Fe = gc(t.kind[re]), D) {
            const te = Math.cos(Math.atan2(t.x[a] - t.x[re], t.z[a] - t.z[re]) - this.heading[re]);
            Ee = st - Math.max(D.body[0] * 0.55, D.body[2] * 0.5 * Math.abs(te));
          } else {
            const te = L[t.kind[re]].radius;
            Ee = st - (te > 0.35 ? te * 0.85 : 0.2);
          }
        }
        const Lt = 0.35 * Math.sin(-A), N = (0.84 - 0.35 * Math.cos(A)) * s.sc + f, V = Math.atan2(N - Fe, Math.max(0.4, st - Lt));
        w = Math.PI / 2 + V, ae = Math.max(0, Lt + (z5[ee] ?? 1.4) * Math.cos(V) - Ee + 0.03);
      } else {
        U || (U = "club");
        const Ee = re >= 0 && t.alive[re] ? t.kind[re] >= Se ? xe[t.kind[re] - Se].estrada ? 0.15 : 1 : w5(t.kind[re]) : 0.6, Fe = !!Cl[U] && !dt && re >= 0 && t.alive[re] && t.kind[re] < Ne && !or.has(L[t.kind[re]].key) && this.vq[re] >= this.quadro - 1;
        if (Fe) {
          const V = Math.hypot(t.x[re] - t.x[a], t.z[re] - t.z[a]) / 256, D = Math.max(0, Math.min(0.35, (U === "longsword" ? 1.15 : U === "machadoEg" ? 1.1 : U === "khopesh" || U === "kopis" ? 1.05 : 1) - V));
          this.recuo[a] += (D - this.recuo[a]) * 0.25, B = !0, i -= Math.sin(c) * this.recuo[a], n -= Math.cos(c) * this.recuo[a];
        }
        const st = Ee + (O0(U) === "sword" ? 0.18 : 0), Lt = U === "longsword" ? 0.72 : 0.5;
        let N = -0.6;
        for (; N > -2.2 && (0.84 - 0.35 * Math.cos(N) - Lt * Math.cos(N - 0.75)) * s.sc + f < st; ) N -= 0.05;
        if (dt) {
          const V = (Pe) => (0.84 - 0.35 * Math.cos(Pe) - Lt * Math.cos(Pe - 0.75)) * s.sc + f, D = (Pe) => (0.35 * Math.sin(-Pe) + Lt * Math.sin(0.75 - Pe)) * s.sc + 0.06;
          R = Math.max(0, Math.min(0.5, dt.d - 0.74 * s.sc));
          const te = dt.d - R;
          let me = -2.6;
          for (; me < -0.6 && !(D(me) >= te - 0.02 && (V(me) <= dt.top + 0.04 || D(me) >= te + dt.esp)); ) me += 0.04;
          N = me;
        }
        if (se = "arm", w = Math.PI - 0.75, A = ei(Q, -2.6, Math.max(-2.25, N)), $ = -0.15, C = -0.5, P = 0.08 + ti(Q) * 0.12, R) {
          const V = R * ti(Q);
          i += Math.sin(c) * V, n += Math.cos(c) * V;
        }
        if (O0(U) === "sword" && (q = 0.22), Fe) {
          const V = Cl[U], D = this.bladeStop(a, re, s, i, r + f, n, c, V) ?? 1;
          A = ei(Q, V.up, V.up + (V.end - V.up) * D), w = Math.PI - 0.75 + V.wrist * Math.max(0, Math.min(D, (A - V.up) / (V.end - V.up))), q = V.spin, $ = V.rz;
        }
      }
    }
    !B && this.recuo[a] > 0 && (this.recuo[a] = this.recuo[a] < 4e-3 ? 0 : this.recuo[a] * 0.75, i -= Math.sin(c) * this.recuo[a], n -= Math.cos(c) * this.recuo[a]), s.weapon === "gastrafeta" && !(De === nt && t.state[a] !== Mt) && (A = Xr.armR, $ = Xr.rzR, w = Xr.rot, W = Xr.yaw, se = "torso");
    const de = L[t.kind[a]].falange ? this.falT[a] : 0;
    if (de > 2e-3) {
      const ce = R0, Q = s.shieldKind === "macedonio", re = (ot, Yt) => ot + (Yt - ot) * de;
      if (C = re(C, Q ? ce.armLMac : ce.armL), S = re(S, Q ? ce.rzLMac : ce.rzL), !(De === nt && t.state[a] !== Mt)) {
        const ot = s.weapon === "sarissa";
        A = re(A, ce.armR), $ = re($, ce.rzR), T = re(T, ce.legL), z = re(z, ce.legR), P = re(P, ce.lean), W = re(W, 0), w = re(w, Math.PI / 2 + (ot ? 0 : ce.desce) - this.atrasT[a] * (ot ? ce.sobeSarissa : ce.sobe)), ae = re(ae, ot ? ce.slideSarissa : ce.slide);
      }
    }
    y && (T = z = -0.38, O = 0.5, I = -0.5), this.lastCd[a] = t.cd[a], this.lastCarry[a] > 0 && t.carry[a] === 0 && t.task[a] === St && Na.emit(["drop.food", "drop.wood", "drop.stone", "drop.metal", "drop.metal"][t.carryRes[a]] ?? "drop.food", i, n), this.lastCarry[a] = t.carry[a];
    const je = t.testudo[a] === 1 && s.shieldKind === "scutum" && !y;
    if (je && (C = -2.95, S = 0.12), this.body(o, s, i, r + E + f, n, c + oe, T, z, C, A, S, $, P, O, I), s.shield) {
      const ce = s.shieldKind ?? "round", Q = $5[ce] ?? [0.04, -0.24, 0.13];
      if (this.v.set(Q[0], Q[1], Q[2]).applyMatrix4(p.al), de > 2e-3) {
        const re = ce === "macedonio" ? R0.escudoMac : R0.escudo;
        this.v.lerp(this._fp.set(re[0], re[1], re[2]).applyMatrix4(p.tor), de);
      }
      p.l.copy(p.tor).setPosition(this.v), je && p.l.multiplyMatrices(p.tor, this.trs(p.t, 0.06, 0.775, 0, -Math.PI / 2 + 0.1)), y && ce !== "round" && p.l.multiply(this.trs(p.t, 0.05, 0, -0.08, 0, 0.9)), this.guardaEscudo(a, ce, p.l), ce === "round" ? g.shield.setMatrixAt(o, p.l) : (g.shield.setMatrixAt(o, _t), ce === "aspis" ? (this.put("aspis", p.l), this.put("emblem", p.l, s.team ?? "#888")) : ce === "scutum" ? (this.put("scutum", p.l, s.shield), this.put("scutumTrim", p.l)) : ce === "oval" ? this.put("oval", p.l, s.shield) : ce === "egipcio" ? (this.put("egipcio", p.l, s.shield), this.put("egipcioBorda", p.l)) : ce === "aspisGr" ? (this.put("aspisGr", p.l), this.put("aspisGrFace", p.l, s.shield)) : ce === "pelta" ? (this.put("pelta", p.l), this.put("peltaFace", p.l, s.shield)) : ce === "prata" ? this.put("aspisPrata", p.l) : ce === "macedonio" ? (this.put("macedonio", p.l), this.put("macedonioFace", p.l, s.shield)) : this.put(ce, p.l), s.brasao && this.put(s.brasao, p.l));
    } else
      g.shield.setMatrixAt(o, _t), this.ve[a * 16] = 0;
    this.guardaCorpo(a, s, i, r + E + f, n, c + oe);
    for (const ce of S0) g[ce].setMatrixAt(o, _t);
    if (U && (se === "arm" ? this.tool(o, U, p.l.multiplyMatrices(p.ar, this.trs(p.t, 0, -0.35, 0, w, q))) : (this.gripTorso(p.l, se === "left" ? p.al : p.ar, se === "left" ? 0.02 : 0, w, se === "torso" ? W : 0), ae && p.l.multiply(this.trs(p.t, 0, -ae, 0)), this.tool(o, U, p.l)), U === "gastrafeta" && this.cordaGastrafeta(o, p.l, le, ke)), s.extras) for (const [ce, Q, re] of s.extras)
      Q === "legs" ? (this.put(ce, p.lgL), this.put(ce, p.lgR)) : Q === "armL" ? this.put(ce, this.gripTorso(this._mao, p.al, 0.03, 0.12), re) : this.put(ce, Q === "head" ? p.hd : p.tor, re);
    j && g.arrow.setMatrixAt(o, this.gripTorso(p.l, p.al, 0.02, Math.PI / 2, -0.12)), t.carry[a] > 0 && t.carryRes[a] === 4 ? (g.carry.setMatrixAt(o, _t), this.put(t.players[t.owner[a]]?.civ === "egito" ? "ouroCarga" : "prataCarga", p.l.multiplyMatrices(p.tor, this.trs(p.t, 0, 0.2, -0.19)))) : t.carry[a] > 0 ? (g.carry.setMatrixAt(o, p.l.multiplyMatrices(p.tor, this.trs(p.t, 0, 0.2, -0.19))), g.carry.setColorAt(o, this.c.set(u5[t.carryRes[a]] ?? "#888")), g.carry.instanceColor && (g.carry.instanceColor.needsUpdate = !0)) : g.carry.setMatrixAt(o, _t);
  }
  poseAnimal(t, a, o, s, i, r, n, c, d, h, u, f, m, g = !1, p = 0, v = 0, k = !1, M = !1, y = 0) {
    const T = this.am, z = this.m, [C, A, S] = a.body, [$, P, E] = a.head, O = a.leg + A * 0.5, I = n ? Math.sin(c) * (u ? 0.8 : 0.45) : 0, q = n ? Math.abs(Math.cos(c)) * (u ? 0.06 : 0.025) : 0;
    h ? this.trs(z.b, o, s + C * 0.5 - O * 0, i, 0, r, Math.PI / 2, m) : this.trs(z.b, o, s + q, i, 0, r, 0, m), h && z.b.multiply(this.trs(z.t, 0, -O + C * 0.1, 0)), y && z.b.multiply(this.trs(z.t, 0, 0, y)), p > 0 && z.b.multiply(this.trs(z.t, 0, 0, v * p, 0.1 * p)), T.body.setMatrixAt(t, a.redondo ? _t : z.l.multiplyMatrices(z.b, this.trs(z.t, 0, O, 0, 0, 0, 0, C, A, S))), T.redondo.setMatrixAt(t, a.redondo ? z.l.multiplyMatrices(z.b, this.trs(z.t, 0, O, 0, 0, 0, 0, C, A, S)) : _t);
    const R = a.pernasAbertas ?? 1, Z = a.redondo ? a.leg + 0.2 : a.leg, ee = a.redondo ? 0.29 : 0.32, U = a.redondo ? 0.3 : 0.36;
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([oe, le], ke) => T.leg.setMatrixAt(t * 4 + ke, z.l.multiplyMatrices(z.b, this.trs(z.t, oe * C * ee * R, Z, le * S * U, oe * le > 0 ? I : -I, 0, R > 1 ? -oe * 0.5 : 0, a.legW, Z, a.legW))));
    const se = h ? 0.2 : M ? u ? 0.22 : n ? 0.08 : 0.12 + Math.sin(d * 1.3 + o) * 0.04 : g ? 0.05 + p * (a.mordeReto ? 0.08 : 0.55) : a.semPastar ? n ? 0 : Math.sin(d * 0.8 + o) * 0.04 : n ? u ? 0.15 : -0.3 : 0.9 + Math.sin(d * 1.7 + o) * 0.08;
    z.hd.multiplyMatrices(z.b, this.trs(z.t, 0, O + A * 0.3, S * 0.46, se));
    const w = a.neckTilt ?? 0.29, B = a.neckW ?? 0.72;
    T.neck.setMatrixAt(t, z.l.multiplyMatrices(z.hd, this.trs(z.t, 0, -0.04, 0, w, 0, 0, $ * B, a.neck * 1.05 + 0.1, P * B))), M ? T.collar.setMatrixAt(t, z.l.multiplyMatrices(z.b, this.trs(z.t, 0, O + A * 0.5 - 0.17, -S * 0.04, 0, 0, 0, C * 1.14, 0.22, S * 0.4))) : T.collar.setMatrixAt(t, k ? z.l.multiplyMatrices(z.hd, this.trs(z.t, 0, a.neck * 0.45, a.neck * 0.13, 0.29, 0, 0, $ * 0.9, 0.06, P * 0.9)) : _t), z.hd.multiply(this.trs(z.t, 0, a.neck * Math.cos(w) / Math.cos(0.29), a.neck * Math.sin(w) * (0.3 / Math.sin(0.29)) + E * 0.3, -se * 0.6 + (a.headTilt ?? 0))), T.head.setMatrixAt(t, z.l.multiplyMatrices(z.hd, this.trs(z.t, 0, 0, 0, 0, 0, 0, $, P, E)));
    const W = Math.min($ / 0.15, 1.35);
    T.ears.setMatrixAt(t, a.semOrelhas ? _t : z.l.multiplyMatrices(z.hd, this.trs(z.t, 0, P * 0.5, -E * 0.2, -(a.headTilt ?? 0) * 0.85, 0, 0, W, W, W))), T.chifres.setMatrixAt(t, a.chifres ? z.l.multiplyMatrices(z.hd, this.trs(z.t, 0, P * 0.42, -E * 0.05)) : _t), T.chifresCabra.setMatrixAt(t, a.cabra ? z.l.multiplyMatrices(z.hd, this.trs(z.t, 0, P * 0.42, -E * 0.05)) : _t), T.antlers.setMatrixAt(t, f && a.antl ? z.l.multiplyMatrices(z.hd, this.trs(z.t, 0, P * 0.45, -E * 0.12)) : _t), T.horns.setMatrixAt(t, a.horns ? z.l.multiplyMatrices(z.hd, this.trs(z.t, 0, P * 0.35, E * 0.02)) : _t), T.tusks.setMatrixAt(t, a.tusks ? z.l.multiplyMatrices(z.hd, this.trs(z.t, 0, -P * 0.25, E * 0.72, -0.6)) : _t);
    const j = a.caudaRx ?? -0.4, ae = a.caudaRx !== void 0 ? O - A * 0.1 : O + A * 0.32;
    T.tail.setMatrixAt(t, z.l.multiplyMatrices(z.b, this.trs(z.t, 0, ae, -S * 0.5, j + (n ? Math.sin(c * 2) * 0.15 : Math.sin(d * 3 + o) * 0.06), a.caudaRx !== void 0 && n ? Math.sin(c) * 0.25 : 0, 0, a.tail[0], a.tail[1], a.tail[2])));
  }
  /** aríete: rodas giram andando; atacando, o tronco recua devagar e bate rápido */
  poseRam(t, a, o, s, i, r, n, c) {
    const d = this.rm, h = this.m, u = this.phase[a];
    t.task[a] === nt && t.cd[a] > this.lastCd[a] && Na.emit("ram.boom", s, r), this.lastCd[a] = t.cd[a];
    {
      const y = u / Math.PI % 2;
      y < this.lastP[a] && Na.emit("ram.creak", s, r, 0.7), this.lastP[a] = y;
    }
    this.trs(h.b, s, i, r, 0, n, 0);
    const f = L[t.kind[a]].key, m = f === "ariete_coberto", g = f === "cavalo_troia", p = o5;
    d.body.setMatrixAt(o, g ? _t : h.b), d.cloth.setMatrixAt(o, g ? h.l.multiplyMatrices(h.b, this.trs(h.t, 0, p.y, p.z, 0, 0, 0, p.sx, p.sy, p.sz)) : m ? h.l.multiplyMatrices(h.b, this.trs(h.t, 0, 0.28, 0)) : h.b), d.coberta.setMatrixAt(o, m ? h.b : _t), g && this.put("troia", h.b), [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([y, T], z) => d.wheel.setMatrixAt(o * 4 + z, h.l.multiplyMatrices(h.b, this.trs(h.t, y * 0.5, 0.22, T * 0.55, u))));
    let v = 0;
    if (t.task[a] === nt && t.state[a] !== Mt) {
      const y = 1 - Math.max(0, Math.min(1, (t.cd[a] - c) / L[t.kind[a]].cd));
      v = y < 0.15 ? 0.06 * (1 - y / 0.15) : y < 0.85 ? Va((y - 0.15) / 0.7) * 0.5 : 0.5 * (1 - ((y - 0.85) / 0.15) ** 2);
    }
    let k = 0;
    const M = t.tgt[a];
    if (t.task[a] === nt && M >= 0 && t.alive[M] && t.kind[M] >= Se) {
      const y = th(t, M, s, r, Math.sin(n), Math.cos(n), 0.62);
      y !== null && (k = Math.max(0, Math.min(0.9, y - 1.33)));
    }
    d.log.setMatrixAt(o, h.l.multiplyMatrices(h.b, this.trs(h.t, 0, 0.62, 0.05 + k - v)));
  }
  /** escorpião e balista (M3): as rodas giram andando; atacando, a manivela puxa os braços para trás devagar (o operador gira a
   *  manivela) e o virote ou a pedra aparece na calha; no disparo, os braços voltam de uma vez. Parada sem alvo: armada.
   *  D50: a catapulta de Siracusa (P = 'c') do mesmo jeito, com os braços do arco enorme no lugar dos das molas */
  poseMachine(t, a, o, s, i, r, n, c, d, h, u) {
    const f = this.m, m = s === "b", g = s === "c", p = t.players[t.owner[a]]?.color ?? "#888", v = t.task[a] === nt && t.state[a] !== Mt, k = v ? 1 - Math.max(0, Math.min(1, (t.cd[a] - u) / L[t.kind[a]].cd)) : 1, M = d ? 0.3 : k < 0.1 ? 0 : k < 0.85 ? Va((k - 0.1) / 0.75) : 1, y = !d && k >= 0.3;
    this.lastCd[a] = t.cd[a], this.trs(f.b, i, r, n, 0, c, 0), this.put(s + "Body", f.b), this.put(s + "Plate", f.b, p);
    const T = m ? [[0.52, 0.26, 0.55], [-0.52, 0.26, 0.55], [0.52, 0.26, -0.55], [-0.52, 0.26, -0.55]] : [[0.34, 0.2, -0.32], [-0.34, 0.2, -0.32]];
    for (const [O, I, q] of T) this.put(s + "Wheel", f.l.multiplyMatrices(f.b, this.trs(f.t, O, I, q, this.phase[a])));
    const z = m ? { px: 0.335, py: 1.11, pz: 0.62, L: 0.5, back: 0.55 } : g ? zu : { px: 0.165, py: 0.87, pz: 0.22, L: 0.3, back: 0.36 }, C = g ? 0.04 + M * 0.3 : -0.12 + M * 0.82, A = Math.cos(C), S = Math.sin(C);
    this.put(s + "Arm", f.l.multiplyMatrices(f.b, this.trs(f.t, z.px, z.py, z.pz, 0, C))), this.put(s + "Arm", f.l.multiplyMatrices(f.b, this.trs(f.t, -z.px, z.py, z.pz, 0, Math.PI - C)));
    const $ = z.px + z.L * A, P = z.pz - z.L * S, E = P - 0.02 - z.back * M;
    for (const O of [-1, 1]) this.put(s + "String", this.cord(O * $, z.py, P, 0, z.py, E));
    y && this.put(m ? "bStone" : g ? "cBolt" : "sBolt", f.l.multiplyMatrices(f.b, this.trs(f.t, 0, m ? z.py + 0.06 : g ? z.py + 0.012 : z.py, E + (m ? 0.42 : 0.72)))), this.crew(t, a, o, i, n, c, m ? -1.1 : -0.8, m ? -1.8 : -1.55, d, v && k < 0.85, h);
  }
  /** D50: a helépolis: as 6 rodas giram andando (a torre alta balança um pouco); atacando, a portinhola da janela de baixo abre
   *  antes do disparo, a pedra aparece na janela e sai no disparo (o voo é o da pedra grande da balista, que sai dali); depois
   *  a portinhola fecha enquanto carregam de novo */
  poseHelepolis(t, a, o, s, i, r, n, c) {
    const d = this.m, h = t.players[t.owner[a]]?.color ?? "#888", u = this.phase[a], f = t.task[a] === nt && t.state[a] !== Mt, m = f ? 1 - Math.max(0, Math.min(1, (t.cd[a] - c) / L[t.kind[a]].cd)) : 1;
    this.lastCd[a] = t.cd[a], this.trs(d.b, o, s, i, 0, r, 0), n && d.b.multiply(this.trs(d.t, 0, 0, 0, Math.sin(u * 0.5) * 0.01, 0, Math.sin(u * 0.5 + 1) * 8e-3)), this.put("hBody", d.b), this.put("hTime", d.b, h);
    for (const [v, k, M] of l5) this.put("hRoda", d.l.multiplyMatrices(d.b, this.trs(d.t, v, k, M, u)));
    const g = f ? m < 0.12 ? 1 : m < 0.3 ? 1 - Va((m - 0.12) / 0.18) : m < 0.7 ? 0 : m < 0.85 ? Va((m - 0.7) / 0.15) : 1 : 0, p = lr;
    this.put("hPortinhola", d.l.multiplyMatrices(d.b, this.trs(d.t, 0, p.dobra, p.z, -g * 1.25)), h), f && m >= 0.8 && this.put("hPedra", d.l.multiplyMatrices(d.b, this.trs(d.t, 0, p.y, p.z + 0.2)));
  }
  /** D50: corda esticada de a até b, no espaço de uma peça (base) */
  cordaEm(t, a, o, s, i, r, n) {
    this._d.set(i - a, r - o, n - s);
    const c = this._d.length() || 1e-3;
    return this._d.divideScalar(c), this._cq.setFromUnitVectors(this._za, this._d), this._cp.set(a, o, s), this._cs.set(1, 1, c), this._cm.multiplyMatrices(t, this._ct.compose(this._cp, this._cq, this._cs));
  }
  /** D50: as duas metades da corda do gastrafeta (das pontas do arco até a garra, quando armado; senão, retas entre as pontas)
   *  e o virote na calha (a flecha de sempre, menor) */
  cordaGastrafeta(t, a, o, s) {
    const i = R2, r = o ? i.garra : i.solta, n = o ? i.cima : 0;
    for (const c of [-1, 1]) this.put("gCorda", this.cordaEm(a, c * i.pontas[0], i.pontas[1], 0, 0, r, n));
    this.hm.arrow.setMatrixAt(t, s ? this._gm.multiplyMatrices(a, this.trs(this._ct, 0, 0.465, i.cima - 0.012, 0, 0, 0, 0.75)) : _t);
  }
  /** corda esticada de a até b (no espaço da máquina, m.b) */
  cord(t, a, o, s, i, r) {
    this._d.set(s - t, i - a, r - o);
    const n = this._d.length() || 1e-3;
    return this._d.divideScalar(n), this._cq.setFromUnitVectors(this._za, this._d), this._cp.set(t, a, o), this._cs.set(1, 1, n), this.m.l.multiplyMatrices(this.m.b, this.m.t.compose(this._cp, this._cq, this._cs));
  }
  /** o operador da máquina: em pé atrás dela (dz, no espaço da máquina), virado para a frente, com capacete e a túnica do time.
   *  Andando, empurra; na carga, gira a manivela (os braços em volta de ang); esperando, fica com a mão na manivela */
  crew(t, a, o, s, i, r, n, c, d, h, u) {
    const f = t.owner[a], m = t.players[f]?.color ?? "#888", g = Zo(a * 7 + 1), p = Zo(a * 13 + 5), v = Bt(gl, g), k = { skin: v, hair: Bt(vl, p), tunic: m, skirt: Bt(bl, g), legs: v, arms: v, weapon: null, shield: null, bigHair: !1, sc: 1, helmet: !0, team: m }, M = "crew:" + f;
    (this.slotH[o] !== a + 8192 || this.lookKey[o] !== M) && (this.slotH[o] = a + 8192, this.lookKey[o] = M, this.colorHuman(o, k));
    const y = s + Math.sin(r) * n, T = i + Math.cos(r) * n, z = u * 6 + a;
    let C = 0, A = 0, S = c + 0.5, $ = c, P = 0.08;
    if (d) {
      const O = Math.sin(z * 1.4);
      C = O * 0.55, A = -O * 0.55, S = $ = -1.3, P = 0.22;
    } else if (h) {
      const O = Math.sin(z);
      $ = c + O * 0.3, S = c - O * 0.3, P = 0.16;
    }
    this.body(o, k, y, Be(t.map, y, T), T, r, C, A, S, $, 0.1, -0.1, P);
    const E = this.hm;
    E.shield.setMatrixAt(o, _t), E.carry.setMatrixAt(o, _t);
    for (const O of S0) E[O].setMatrixAt(o, _t);
  }
}
const fa = "#b98e62", ci = "#a67b52", Ho = "#c69c6e", Yo = "#7d5a3c", vi = "#efe6d2", Ps = "#e2d6bc", Pa = "#d8bf8c", ao = "#c9ac78", Ea = "#e6d2a4", O5 = "#f1e9d6", qi = "#2f6fb0", $u = "#b8432f", Es = "#d9b04a", R5 = "#f1ece0", $l = "#a8743c", vo = "#8a6545", xa = "#6e4f37", id = "#d1b878", Ni = "#cdb48a", Su = "#4c9cc0", Ut = "#33261c", q5 = "#5d8f4a", Sl = /* @__PURE__ */ new Map();
function rd(e) {
  let t = Sl.get(e);
  if (!t) {
    const a = new ra(e * Math.SQRT1_2, Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0);
    t = a.index ? a.toNonIndexed() : a, Sl.set(e, t);
  }
  return t;
}
function ls(e, t, a, o, s, i, r = Ea) {
  e.add("box", qi, l(t, a - 0.1, o, 0, s + 0.012, 0.05, i + 0.012), 0.02), e.add("box", $u, l(t, a - 0.05, o, 0, s + 0.016, 0.03, i + 0.016), 0.02), e.add("box", r, l(t, a - 0.02, o, 0, s + 0.1, 0.12, i + 0.1), 0.02);
}
function nd(e, t, a, o, s, i) {
  e.add("cyl8", ao, l(t, a, o, 0, i * 2.6, 0.06, i * 2.6), 0.02), e.add("cyl8", Ea, l(t, a + 0.06, o, 0, i * 2, s - 0.26, i * 2), 0.02);
  for (const [r, n] of [[0, qi], [1, $u]]) e.add("cyl8", n, l(t, a + s - 0.32 + r * 0.045, o, 0, i * 2.08, 0.04, i * 2.08), 0.01);
  e.add("cone7", q5, l(t, a + s - 0.02, o, 0, i * 3.6, 0.22, i * 3.6, Math.PI), 0.03), e.add("box", Pa, l(t, a + s - 0.02, o, 0, i * 2.6, 0.05, i * 2.6), 0.02);
}
function qn(e, t, a, o, s, i, r = Pa) {
  e.addGeo(rd(0.82), r, l(t, 0, a, 0, o, s, i), 0.02), e.add("box", Ea, l(t, s - 0.02, a, 0, o * 0.86, 0.1, i * 0.9), 0.02), e.add("box", qi, l(t, s * 0.55, a + i * 0.42, 0, o * 0.55, s * 0.25, 0.02), 0.02), e.add("cyl5", xa, l(t, 0, a + i * 0.5 + 0.04, 0, 0.05, s + 0.6, 0.05), 0), e.add("box", R5, l(t + 0.11, s + 0.38, a + i * 0.5 + 0.04, 0, 0.2, 0.14, 0.02), 0);
}
function Pu(e, t, a, o, s, i, r) {
  e.add("box", ao, l(t, i, a, 0, o, r * 0.45, s), 0.02);
  for (const c of [-1, 1])
    e.add("box", ao, l(t + c * (o - 0.07) / 2, i, a, 0, 0.07, r, s), 0.02), e.add("box", ao, l(t, i, a + c * (s - 0.07) / 2, 0, o - 2 * 0.07, r, 0.07), 0.02);
  e.add("box", Su, l(t, i, a, 0, o - 2 * 0.07, r * 0.8, s - 2 * 0.07), 0.02);
}
function Pl(e, t, a, o) {
  e.add("box", ao, l(t, 0, a, 0, 0.26, 0.1, 0.26), 0.02), e.addGeo(rd(0.62), "#d9b98a", l(t, 0.1, a, 0, 0.17, o, 0.17), 0.02), e.add("cone4", Es, l(t, 0.1 + o, a, Math.PI / 4, 0.15, 0.14, 0.15), 0.02);
}
function q0(e, t, a, o = 1) {
  e.add("cyl5", "#8a7055", l(t, 0, a, 0, 0.07 * o, 1 * o, 0.07 * o, 0.05), 0.04);
  for (let s = 0; s < 7; s++) {
    const i = s / 7 * ct;
    e.add("cone4", s % 2 ? "#5d8f3c" : "#679a43", l(t + Math.sin(i) * 0.05, 0.98 * o, a + Math.cos(i) * 0.05, i, 0.16 * o, 0.55 * o, 0.03, Math.PI / 2 + 0.55), 0.06);
  }
}
function bi(e, t, a, o = 1, s = "#b0703f") {
  e.add("ico", s, l(t, 0.18 * o, a, 0, 0.26 * o, 0.32 * o, 0.26 * o), 0.08), e.add("cyl8", s, l(t, 0.3 * o, a, 0, 0.12 * o, 0.08 * o, 0.12 * o), 0.08);
}
function N0(e, t, a, o, s, i = 1) {
  e.add("ico", "#d8c69a", l(t, a + 0.13 * i, o, s, 0.3 * i, 0.27 * i, 0.25 * i), 0.12), e.add("cyl5", "#a89670", l(t, a + 0.24 * i, o, s, 0.07 * i, 0.07 * i, 0.07 * i), 0.05);
}
function El(e, t, a, o, s) {
  const i = Math.sin(o), r = Math.cos(o), n = Math.cos(o), c = -Math.sin(o);
  e.add("box", s, l(t, 0.78, a, o, 0.34, 0.42, 1));
  for (const [d, h] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) e.add("box", s, l(t + n * d * 0.12 + i * h * 0.36, 0, a + c * d * 0.12 + r * h * 0.36, o, 0.09, 0.8, 0.09));
  e.add("box", s, l(t + i * 0.52, 1, a + r * 0.52, o, 0.16, 0.5, 0.2, 0.5)), e.add("box", s, l(t + i * 0.72, 1.34, a + r * 0.72, o, 0.15, 0.17, 0.42, 0.25)), e.add("box", "#2a211b", l(t + i * 0.5, 1.1, a + r * 0.5, o, 0.05, 0.42, 0.12, 0.5)), e.add("box", "#2a211b", l(t - i * 0.52, 0.55, a - r * 0.52, o, 0.07, 0.42, 0.07, -0.25));
}
function N5(e, t, a, o, s) {
  e.add("cyl12", "#6b4a2f", l(t, a + s, o, 0, s * 2, 0.06, s * 2, 0, Math.PI / 2), 0.02);
  for (let i = 0; i < 3; i++) e.add("box", "#5a3e28", l(t + 0.035, a + s, o, 0, 0.025, s * 1.9, 0.04, i * Math.PI / 3), 0.02);
}
function B5(e, t) {
  e.add("box", Yo, l(0, -0.45, 0, 0, 3.86, 0.5, 3.86), 0.02), e.add("box", Ni, l(0, 0, 0, 0, 3.8, 0.05, 3.8), 0.03);
  for (let s = 0; s < 5; s++) e.add("box", ao, l(0, 0.05, 1.75 - s * 0.42, 0, 0.62, 0.02, 0.36), 0.03);
  const a = t ? 1.42 : 1.12, o = a + 0.05;
  e.add("box", vi, l(0, 0.05, -1.17, 0, 3.1, a, 1.16)), ls(e, 0, 0.05 + a, -1.17, 3.1, 1.16, Ps), e.add("box", Ut, l(0, 0.05, -0.585, 0, 0.42, 0.82, 0.03), 0), e.add("box", Ea, l(0, 0.85, -0.58, 0, 0.6, 0.08, 0.05), 0.02);
  for (const s of [-1.1, -0.65, 0.65, 1.1]) e.add("box", Ut, l(s, a - 0.28, -0.585, 0, 0.17, 0.1, 0.03), 0);
  for (let s = 0; s < 4; s++) nd(e, -1.2 + s * 0.8, 0.05, -0.27, a - 0.06, 0.07);
  e.add("box", Ps, l(0, o - 0.06, -0.4, 0, 3.02, 0.1, 0.62), 0.02), Pu(e, 1.05, 0.95, 1, 0.8, 0.05, 0.17);
  for (const [s, i] of [[0.85, 0.82], [1.2, 1.05], [1, 1.15]]) e.add("cyl8", "#4f8a42", l(s, 0.18, i, 0, 0.16, 0.02, 0.16), 0.03);
  if (e.add("cone7", "#f1d7e2", l(1.2, 0.19, 1.05, 0, 0.07, 0.07, 0.07), 0.03), q0(e, -1.35, 1.3, 1.05), q0(e, -1.45, 0.35, 0.9), q0(e, 1.55, -0.1, 0.85), t)
    qn(e, -1.05, 1.62, 1.1, 1.55, 0.48), qn(e, 1.05, 1.62, 1.1, 1.55, 0.48), e.add("box", Ea, l(0, 0, 1.62, 0, 1, 1.18, 0.36), 0.02), e.add("box", Ut, l(0, 0, 1.8, 0, 0.42, 0.85, 0.02), 0), ls(e, 0, 1.18, 1.62, 1, 0.36), e.add("box", Ea, l(0, 1.02, -0.47, 0, 0.8, 0.07, 0.24), 0.02), e.add("box", Es, l(0, 1.09, -0.58, 0, 0.66, 0.36, 0.03), 0.02), e.add("box", Ut, l(0, 1.12, -0.575, 0, 0.5, 0.28, 0.03), 0);
  else {
    for (const s of [-1, 1])
      e.add("box", fa, l(s * 1.88, 0.05, 0.5, 0, 0.12, 0.42, 2.66), 0.03), e.add("box", fa, l(s * 1.15, 0.05, 1.84, 0, 1.58, 0.42, 0.12), 0.03);
    for (const s of [-1, 1]) e.add("box", vi, l(s * 0.4, 0.05, 1.84, 0, 0.16, 0.62, 0.18), 0.02);
  }
}
function F5(e, t) {
  e.add("box", Yo, l(0, -0.3, 0, 0, 1.84, 0.33, 1.84), 0.02);
  const a = t ? 1.42 : 0.86, o = -0.12, s = 1.3;
  e.add("box", fa, l(-0.08, 0, o, 0, 1.44, t ? 0.8 : a, s)), t && e.add("box", vi, l(-0.08, 0.8, o, 0, 1.46, a - 0.8, s + 0.02));
  for (const i of [-1, 1])
    e.add("box", t ? Ps : ci, l(-0.08, a, o + i * (s / 2 - 0.025), 0, 1.44, 0.14, 0.05), 0.02), e.add("box", t ? Ps : ci, l(-0.08 + i * 0.695, a, o, 0, 0.05, 0.14, s), 0.02);
  for (const [i, r] of [[-0.62, -0.62], [-0.08, -0.62], [-0.62, -0.2], [-0.08, -0.2]]) e.add("cyl5", xa, l(i, a, r, 0, 0.04, 0.46, 0.04), 0);
  e.add("box", id, l(-0.35, a + 0.46, -0.41, 0, 0.66, 0.04, 0.56), 0.06), e.add("box", t ? Ps : Ho, l(0.36, a, -0.5, 0, 0.3, 0.3, 0.3), 0.02), e.add("prism", t ? Ps : Ho, l(0.36, a + 0.3, -0.5, Math.PI / 2, 0.3, 0.16, 0.3), 0.02), e.add("box", Ut, l(0.36, a + 0.12, -0.345, 0, 0.18, 0.18, 0.02), 0);
  for (let i = 0; i < 5; i++) e.add("box", ci, l(0.77, 0, 0.42 - i * 0.24, 0, 0.18, (i + 1) * a / 5, 0.24), 0.03);
  e.add("box", Ut, l(-0.3, 0, o + s / 2 + 5e-3, 0, 0.3, 0.6, 0.03), 0);
  for (const i of [-1, 1]) e.add("box", vi, l(-0.3 + i * 0.18, 0, o + s / 2 + 0.01, 0, 0.06, 0.66, 0.04), 0.02);
  e.add("box", vi, l(-0.3, 0.6, o + s / 2 + 0.01, 0, 0.42, 0.07, 0.04), 0.02);
  for (const i of [0.2, 0.45]) e.add("box", Ut, l(i, t ? 1.1 : 0.6, o + s / 2 + 5e-3, 0, 0.12, 0.1, 0.03), 0);
  if (t) for (const i of [-0.5, -0.08]) e.add("box", Ut, l(i, 1.1, o + s / 2 + 5e-3, 0, 0.14, 0.18, 0.03), 0);
  e.add("hemi", ci, l(-0.68, 0, 0.78, 0, 0.32, 0.3, 0.32), 0.04), e.add("box", Ut, l(-0.68, 0.02, 0.93, 0, 0.1, 0.08, 0.03), 0), bi(e, 0.2, 0.75, 0.9);
}
function _5(e) {
  e.add("box", Yo, l(0, -0.3, 0, 0, 1.84, 0.33, 1.84), 0.02), e.add("box", Ni, l(0, 0, 0, 0, 1.8, 0.04, 1.8), 0.03);
  for (const t of [-1, 1])
    e.add("box", fa, l(t * 0.86, 0, -0.05, 0, 0.1, 0.48, 1.7), 0.03), e.add("box", fa, l(0, 0, -0.86, 0, 1.62, 0.48, 0.1), 0.03), e.add("box", fa, l(t * 0.55, 0, 0.86, 0, 0.62, 0.48, 0.1), 0.03);
  for (const [t, a, o, s] of [[-0.45, -0.42, 0.33, 0.7], [0.36, -0.42, 0.35, 0.78], [-0.48, 0.32, 0.28, 0.6]])
    e.add("cyl8", Ho, l(t, 0, a, 0, o * 2, s, o * 2)), e.add("hemi", Ho, l(t, s, a, 0, o * 2, o * 1.5, o * 2), 0.04), e.add("box", Ut, l(t, s + o * 0.45, a + o * 0.82, 0, 0.11, 0.11, 0.04), 0);
  for (const t of [-1, 1]) e.add("cyl5", xa, l(0.36 + t * 0.1, 0, -0.02, 0, 0.035, 1.12, 0.035, -0.32), 0);
  for (let t = 0; t < 5; t++) e.add("box", vo, l(0.36, 0.14 + t * 0.2, 0.02 - t * 0.066, 0, 0.22, 0.025, 0.03), 0);
  N0(e, 0.42, 0.04, 0.42, 0.3), N0(e, 0.15, 0.04, 0.5, 1.2, 0.9), N0(e, 0.3, 0.24, 0.45, 0.8, 0.8);
}
function D5(e, t) {
  e.add("box", ao, l(0, -0.35, 0, 0, 2.9, 0.42, 2.9), 0.02), e.add("box", Pa, l(0, 0.04, 0, 0, 2.82, 0.04, 2.82), 0.02), e.add("box", Ea, l(0, 0.08, -0.85, 0, 2, 1.2, 1.06)), ls(e, 0, 1.28, -0.85, 2, 1.06), e.add("box", Ut, l(0, 0.08, -0.315, 0, 0.36, 0.72, 0.03), 0);
  for (const a of [-1, 1]) e.add("box", qi, l(a * 0.55, 0.45, -0.31, 0, 0.42, 0.5, 0.02), 0.02);
  for (const a of [-0.75, -0.25, 0.25, 0.75]) nd(e, a, 0.08, 0.02, 1.05, 0.065);
  if (e.add("box", Pa, l(0, 1.11, -0.12, 0, 1.96, 0.09, 0.4), 0.02), e.add("box", Ea, l(0, 0.08, 0.7, 0, 0.36, 0.3, 0.32), 0.02), e.add("box", Pa, l(0, 0.38, 0.7, 0, 0.44, 0.05, 0.4), 0.02), e.add("cyl8", "#3b2d24", l(0, 0.43, 0.7, 0, 0.26, 0.02, 0.26), 0), t)
    qn(e, -0.78, 1.18, 0.86, 1.6, 0.44), qn(e, 0.78, 1.18, 0.86, 1.6, 0.44), e.add("box", Ea, l(0, 0.08, 1.18, 0, 0.72, 1.1, 0.34), 0.02), e.add("box", Ut, l(0, 0.08, 1.35, 0, 0.32, 0.8, 0.02), 0), ls(e, 0, 1.18, 1.18, 0.72, 0.34), Pl(e, -1.3, 1.35, 1.55), Pl(e, 1.3, 1.35, 1.55);
  else for (const a of [-1, 1])
    e.add("box", Pa, l(a * 0.95, 0.08, 1.2, 0, 0.6, 0.55, 0.28), 0.02), e.add("box", Ea, l(a * 0.95, 0.63, 1.2, 0, 0.64, 0.06, 0.32), 0.02);
}
function L5(e) {
  e.add("box", Yo, l(0, -0.3, 0, 0, 1.84, 0.33, 1.84), 0.02), e.add("box", vi, l(0, 0, -0.25, 0, 1.6, 1, 1.2)), ls(e, 0, 1, -0.25, 1.6, 1.2, Ps), e.add("box", Ut, l(0, 0, 0.355, 0, 0.36, 0.66, 0.03), 0);
  for (const t of [-1, 1]) e.add("box", Pa, l(t * 0.22, 0, 0.37, 0, 0.08, 0.74, 0.06), 0.02);
  e.add("box", Pa, l(0, 0.7, 0.37, 0, 0.52, 0.08, 0.06), 0.02), e.add("box", vo, l(0.45, 0, 0.66, 0, 0.62, 0.36, 0.34), 0.03), e.add("cyl5", xa, l(0.45, 0.36, 0.66, 0, 0.04, 0.42, 0.04), 0), e.add("box", Es, l(0.45, 0.76, 0.66, 0, 0.42, 0.025, 0.025), 0.02);
  for (const t of [-1, 1])
    e.add("box", "#9a8a6a", l(0.45 + t * 0.2, 0.58, 0.66, 0, 8e-3, 0.18, 8e-3), 0), e.add("cyl8", Es, l(0.45 + t * 0.2, 0.56, 0.66, 0, 0.14, 0.02, 0.14), 0.02);
  for (let t = 0; t < 4; t++) e.add("cyl12", Es, l(0.3 - t * 0.03, 0.37 + t * 0.022, 0.6, 0, 0.12, 0.02, 0.12), 0.03);
  for (const [t, a] of [[-0.45, 0.62], [-0.7, 0.36]])
    e.add("box", vo, l(t, 0, a, 0.2, 0.34, 0.24, 0.24), 0.03), e.add("box", Es, l(t, 0.24, a, 0.2, 0.36, 0.04, 0.26), 0.02);
}
const G5 = { juntas: Yo, blocos: [fa, ci, Ho, fa], capa: Ho };
function j5(e) {
  e.add("box", Yo, l(0, -0.32, 0, 0, 2.9, 0.34, 2.9), 0.02);
  for (const d of [-1, 1]) {
    e.add("box", ao, l(d * 0.44, 0, 0, 0, 0.2, 0.3, 2.9), 0.02);
    for (let h = 0; h < 4; h++) e.add("box", "#4f7d3a", l(d * 1.05, 0, -1.08 + h * 0.72, 0, 0.72, 0.1, 0.6), 0.04);
    for (let h = 0; h < 4; h++) for (let u = 0; u < 3; u++) e.add("cone4", "#86b84c", l(d * (0.85 + u * 0.2), 0.1, -1.08 + h * 0.72, u, 0.1, 0.22, 0.1), 0.08);
  }
  e.add("box", Pa, l(0, -0.05, 0, 0, 0.68, 0.08, 2.9), 0.02), e.add("box", Su, l(0, 0.03, 0, 0, 0.68, 0.16, 2.88), 0.02);
  for (const d of [-1, 1]) e.add("box", xa, l(d * 0.4, 0, -0.5, 0, 0.08, 0.62, 0.08), 0.02);
  e.add("box", xa, l(0, 0.55, -0.5, 0, 0.9, 0.07, 0.08), 0.02), e.add("box", vo, l(0, 0.24, -0.5, 0, 0.66, 0.24, 0.05), 0.03), e.add("cyl5", xa, l(0.85, 0, 0.55, 0, 0.08, 1.2, 0.08), 0);
  const t = 0.38, a = 1.5, o = 0.85, s = 1.2, i = o - Math.cos(t) * a * 0.62, r = s + Math.sin(t) * a * 0.62, n = o + Math.cos(t) * a * 0.38, c = s - Math.sin(t) * a * 0.38;
  e.add("box", vo, l((i + n) / 2, (r + c) / 2 - 0.025, 0.55, 0, a, 0.05, 0.05, 0, -t), 0), e.add("ico", ci, l(n + 0.05, c - 0.08, 0.55, 0, 0.24, 0.22, 0.24), 0.05), e.add("box", "#7a6a50", l(i, r - 0.55, 0.55, 0, 0.01, 0.55, 0.01), 0), e.add("cyl8", "#8a5a34", l(i, r - 0.7, 0.55, 0, 0.16, 0.15, 0.16), 0.03);
}
function H5(e) {
  e.add("box", ao, l(0, -0.32, 0, 0, 2.9, 0.4, 2.9), 0.02), e.add("box", Pa, l(0, 0.04, 0, 0, 2.84, 0.05, 2.84), 0.02);
  const t = (o, s, i) => {
    const r = Math.cos(i), n = -Math.sin(i), c = Math.sin(i), d = Math.cos(i);
    for (const [h, u] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) e.add("cyl5", xa, l(o + r * h * 0.42 + c * u * 0.3, 0.06, s + n * h * 0.42 + d * u * 0.3, 0, 0.05, u > 0 ? 1 : 1.18, 0.05), 0);
    for (let h = 0; h < 6; h++) e.add("box", h % 2 ? "#f1ece0" : qi, l(o + r * (-0.42 + 0.084 + h * 0.168), 1.12, s + n * (-0.42 + 0.084 + h * 0.168), i, 0.168, 0.03, 0.78, 0.2), 0.02);
    e.add("box", vo, l(o + c * 0.18, 0.06, s + d * 0.18, i, 0.8, 0.4, 0.26), 0.03);
  };
  t(0.55, -0.75, 0), t(0.6, 0.55, 0), bi(e, 0.25, -0.35, 0.9), bi(e, 0.45, -0.32, 0.8, "#a35f3b"), bi(e, 0.95, 0.15, 0.85);
  for (const [o, s] of [[0.9, -0.3], [1.1, 1]])
    e.add("cyl8", "#b8954f", l(o, 0.06, s, 0, 0.3, 0.22, 0.3), 0.04), e.add("ico", "#d9a43a", l(o, 0.28, s, 0, 0.22, 0.1, 0.22), 0.05);
  for (let o = 0; o < 3; o++) e.add("cyl8", "#9a5a3a", l(0.25 + o * 0.05, 0.12 + o % 2 * 0.16, 1.25, 0, 0.15, 1, 0.15, 0, Math.PI / 2), 0.02);
  const a = -0.85;
  for (const o of [-0.5, 0.5]) e.add("box", xa, l(a, 0.06, o, 0, 0.5, 0.25, 0.08), 0.02);
  e.add("box", "#c9a05a", l(a, 0.3, 0, 0, 0.5, 0.2, 1.5), 0.04);
  for (const o of [-1, 1]) e.add("cone4", "#c9a05a", l(a, 0.32, o * 0.75, Math.PI / 4, 0.42, 0.55, 0.42, o * (Math.PI / 2 - 0.5)), 0.04);
  for (let o = -3; o <= 3; o++) e.add("box", "#9a7a3e", l(a, 0.3, o * 0.2, 0, 0.52, 0.21, 0.025), 0.02);
  e.add("cyl5", xa, l(a, 0.5, -0.1, 0, 0.05, 1.3, 0.05), 0), e.add("cyl8", "#efe6d0", l(a, 1.55, -0.1, 0, 0.1, 0.12, 0.1, 0, Math.PI / 2), 0.02), e.add("box", "#efe6d0", l(a, 1.5, -0.1, 0, 0.9, 0.08, 0.07), 0.02);
}
function U5(e) {
  e.add("box", ao, l(0, -0.32, 0, 0, 2.9, 0.38, 2.9), 0.02), e.add("box", Ni, l(0, 0.03, 0.15, 0, 2.8, 0.04, 2.5), 0.03), e.add("box", Ea, l(0, 0.05, -1.05, 0, 2.7, 1.1, 0.72)), ls(e, 0, 1.15, -1.05, 2.7, 0.72);
  for (const t of [-1, 1])
    e.add("box", Ea, l(t * 1.1, 0.05, 0.05, 0, 0.5, 0.92, 1.5)), ls(e, t * 1.1, 0.97, 0.05, 0.5, 1.5);
  for (const t of [-0.6, -0.2, 0.2, 0.6]) nd(e, t, 0.05, -0.55, 0.96, 0.055);
  e.add("box", Pa, l(0, 1, -0.62, 0, 1.6, 0.08, 0.26), 0.02), e.add("box", Ut, l(0, 0.05, -0.685, 0, 0.32, 0.62, 0.03), 0), Pu(e, -0.35, 0.35, 0.6, 0.6, 0.05, 0.14);
  for (let t = 0; t < 3; t++) {
    e.add("box", "#5e3f2a", l(0.38, 0.05, -0.05 + t * 0.4, 0, 0.42, 0.06, 0.28), 0.03);
    for (let a = 0; a < 3; a++) e.add("ico", t === 1 ? "#7fae4a" : "#5f9a42", l(0.25 + a * 0.13, 0.15, -0.05 + t * 0.4, a, 0.12, 0.14, 0.12), 0.06);
  }
  e.add("box", vo, l(-0.3, 0.05, 1.05, 0, 0.8, 0.34, 0.3), 0.03);
  for (let t = 0; t < 4; t++) e.add("cyl8", "#efe6cf", l(-0.58 + t * 0.12, 0.42, 1.05 + t % 2 * 0.05, 0, 0.06, 0.26, 0.06, 0, Math.PI / 2), 0.02);
  e.add("box", "#3a3530", l(0, 0.39, 1, 0.2, 0.2, 0.02, 0.06), 0.02);
  for (const t of [-1, 1])
    e.add("box", Pa, l(t * 0.78, 0.05, 1.38, 0, 0.75, 0.5, 0.14), 0.02);
}
function W5(e) {
  e.add("box", Yo, l(0, -0.32, 0, 0, 2.9, 0.36, 2.9), 0.02), e.add("box", Ni, l(0, 0.03, 0, 0, 2.84, 0.04, 2.84), 0.03), e.addGeo(rd(0.86), fa, l(-0.75, 0, -0.75, 0, 1, 1.95, 1), 0.02);
  for (let t = 0; t < 4; t++) for (const a of [-1, 1]) {
    const o = -0.36 + t * 0.24;
    e.add("box", Ho, l(-0.75 + o, 1.95, -0.75 + a * 0.4, 0, 0.12, 0.16, 0.08), 0.02), e.add("box", Ho, l(-0.75 + a * 0.4, 1.95, -0.75 + o, 0, 0.08, 0.16, 0.12), 0.02);
  }
  e.add("box", Ut, l(-0.75, 0, -0.27, 0, 0.3, 0.55, 0.03), 0), e.add("box", Ut, l(-0.75, 1.35, -0.29, 0, 0.12, 0.2, 0.03), 0);
  for (const t of [-1, 1])
    e.add("box", fa, l(1.38, 0.03, t * 0.75, 0, 0.12, 0.45, 1.25), 0.03), e.add("box", fa, l(t * 0.75 + 0.3, 0.03, 1.38, 0, 1, 0.45, 0.12), 0.03);
  for (const [t, a] of [[0.35, 0.2], [1.1, 0.2], [0.35, 0.95], [1.1, 0.95]]) e.add("cyl5", xa, l(t, 0.03, a, 0, 0.05, 0.95, 0.05), 0);
  e.add("box", id, l(0.72, 0.98, 0.58, 0, 0.95, 0.04, 0.95), 0.06), e.add("box", vo, l(0.72, 0.03, 0.85, 0, 0.7, 0.22, 0.18), 0.03);
  for (let t = 0; t < 4; t++) e.add("cyl5", "#7a5a3c", l(-0.15 + t * 0.08, 0.03, -0.25, 0, 0.03, 1.45, 0.03, -0.18), 0);
  bi(e, 0, 0.5, 0.9), bi(e, -0.25, 0.65, 0.75);
}
function V5(e) {
  e.add("box", Yo, l(0, -0.32, 0, 0, 2.9, 0.36, 2.9), 0.02), e.add("box", Ni, l(0, 0.03, 0, 0, 2.84, 0.04, 2.84), 0.03), e.add("box", fa, l(0, 0.03, -1.1, 0, 2.3, 1.15, 0.16));
  for (const o of [-1.05, -0.35, 0.35, 1.05]) for (const s of [-0.3, 0.6]) e.add("cyl8", Ea, l(o, 0.03, s, 0, 0.14, 1.72, 0.14), 0.02);
  e.add("box", id, l(0, 1.8, -0.25, 0, 2.3, 0.06, 1.8), 0.06), e.add("box", xa, l(0, 1.75, -0.25, 0, 2.34, 0.05, 1.84), 0.02);
  const t = -0.5, a = -0.55;
  e.add("box", vo, l(t, 0.42, a, 0, 0.6, 0.04, 0.5), 0.02), e.add("box", $l, l(t, 0.46, a + 0.24, 0, 0.6, 0.38, 0.03), 0.02);
  for (const o of [-1, 1])
    e.add("box", $l, l(t + o * 0.3, 0.46, a + 0.05, 0, 0.03, 0.28, 0.42), 0.02), N5(e, t + o * 0.36, 0.03, a - 0.12, 0.38);
  e.add("box", xa, l(t, 0.3, a + 0.78, 0, 0.05, 0.05, 1.1, 0.25), 0.02), El(e, 0.55, -0.35, Math.PI, "#6b4a32"), El(e, 1, 0.25, Math.PI * 0.95, "#8a5f3c"), e.add("box", vo, l(0.75, 0.03, -0.88, 0, 1, 0.36, 0.22), 0.03);
}
function K5(e) {
  e.add("box", Yo, l(0, -0.32, 0, 0, 2.9, 0.36, 2.9), 0.02), e.add("box", Ni, l(0, 0.03, 0, 0, 2.84, 0.04, 2.84), 0.03), e.add("box", fa, l(0, 0.03, -0.9, 0, 2.6, 1.05, 0.95)), ls(e, 0, 1.08, -0.9, 2.6, 0.95, Ho), e.add("box", Ut, l(0, 0.03, -0.42, 0, 0.42, 0.7, 0.03), 0);
  for (const t of [-0.9, -0.5, 0.5, 0.9]) e.add("box", Ut, l(t, 0.7, -0.42, 0, 0.14, 0.12, 0.03), 0);
  for (const t of [-1, 1])
    e.add("box", fa, l(t * 1.38, 0.03, 0.45, 0, 0.12, 0.5, 1.8), 0.03), e.add("box", fa, l(t * 0.85, 0.03, 1.38, 0, 1, 0.5, 0.12), 0.03);
  for (let t = 0; t < 4; t++) {
    const a = -1 + t * 0.28;
    e.add("box", t % 2 ? "#8a5a34" : "#a06a3e", l(a, 0.03, -0.38, 0, 0.2, 0.32, 0.03, -0.12), 0.02), e.add("cyl12", t % 2 ? "#8a5a34" : "#a06a3e", l(a, 0.34, -0.34, 0, 0.2, 0.03, 0.2, Math.PI / 2 - 0.12), 0.02);
  }
  e.add("box", xa, l(0.75, 0.6, -0.3, 0, 0.8, 0.05, 0.06), 0);
  for (let t = 0; t < 5; t++) e.add("cyl5", "#7a5a3c", l(0.45 + t * 0.15, 0.03, -0.25, 0, 0.03, 1.35, 0.03, -0.1), 0);
  for (const [t, a] of [[-0.6, 0.6], [0.55, 0.75]]) e.add("cyl8", "#b8954f", l(t, 0.03, a, 0, 0.36, 0.06, 0.36), 0.03);
}
function X5(e) {
  e.add("box", ao, l(0, -0.42, -0.3, 0, 4.4, 0.48, 4), 0.02), e.add("box", Pa, l(0, 0, -0.3, 0, 4.1, 0.07, 4), 0.02);
  const t = 3.7, a = 2.55, o = -0.45;
  e.add("cone4", O5, l(0, 0.06, o, Math.PI / 4, t * Math.SQRT2, a, t * Math.SQRT2), 0.015), e.add("cone4", Es, l(0, 0.06 + a * 0.88, o, Math.PI / 4, t * Math.SQRT2 * 0.12, a * 0.12 + 0.01, t * Math.SQRT2 * 0.12), 0.015), e.add("box", Ut, l(0, 0.55, o + t * (0.5 - 0.55 / a / 2) + 0.03, 0, 0.18, 0.2, 0.08, 0.55), 0);
  const s = "#d6b980", i = "#c4a56c", r = "#c9a85e", n = 1.35, c = new ht().makeTranslation(1.55, 0.06, 1.72).multiply(new ht().makeScale(n, n, n)), d = (h, u, f = 0.03) => e.add("box", h, c.clone().multiply(u), f);
  d(i, l(0, 0, -0.12, 0, 0.56, 0.1, 1.25), 0.02), d(s, l(0, 0.1, -0.3, 0, 0.36, 0.3, 0.78));
  for (const h of [-1, 1]) d(s, l(h * 0.11, 0.1, 0.32, 0, 0.1, 0.09, 0.42));
  d(s, l(0, 0.1, 0.06, 0, 0.3, 0.42, 0.22)), d(r, l(0, 0.46, 0.06, 0, 0.3, 0.22, 0.26));
  for (const h of [-1, 1]) d(r, l(h * 0.13, 0.24, 0.1, 0, 0.06, 0.32, 0.12));
  for (const h of [0.52, 0.6]) d(qi, l(0, h, 0.06, 0, 0.31, 0.02, 0.265), 0.01);
  d(s, l(0, 0.32, 0.18, 0, 0.17, 0.2, 0.06), 0.02), d(i, l(0, 0.1, -0.72, 0, 0.06, 0.06, 0.3, 0.35));
}
const Y5 = /* @__PURE__ */ new Set(["center", "house", "depot", "military", "temple", "mint", "tufa", "aqueduct", "basilica", "termas", "coliseu", "stable"]), J5 = (e, t) => ["center", "house", "temple", "stable"].includes(e) && t >= 5 ? 5 : 3;
function Z5(e, t, a) {
  switch (t) {
    case "center":
      B5(e, a >= 5);
      break;
    case "house":
      F5(e, a >= 5);
      break;
    case "depot":
      _5(e);
      break;
    case "military":
      K5(e);
      break;
    case "temple":
      D5(e, a >= 5);
      break;
    case "mint":
      L5(e);
      break;
    case "aqueduct":
      j5(e);
      break;
    case "basilica":
      H5(e);
      break;
    case "termas":
      U5(e);
      break;
    case "coliseu":
      X5(e);
      break;
    case "stable":
      a >= 5 ? V5(e) : W5(e);
      break;
  }
}
const Q5 = {
  temple: { f: [0, 0.45, 0.7, 0.14], s: [0, 0.7, 0.7, 0.35] }
}, Ke = "#f2eee5", Ct = "#e3ddd1", Nn = "#d5cdbe", bo = "#ddd1b6", oa = "#cdbf9f", hs = "#978b73", wa = "#f1ece2", yi = "#b4a68a", Pi = "#b75a33", Bn = "#99462a", Ei = "#2c5ea6", ws = "#24385f", yo = "#b53a2c", di = "#d6a043", Za = "#d9b04a", Bo = "#b5813e", eg = "#9aae62", tg = "#c2b45c", Eu = "#dfe3e8", cd = "#8a6545", Ia = "#6e4f37", ma = "#33261c", B0 = "#d6b85a", ag = "#dcc697", wu = "#c9a879", h0 = "#d3b685", vn = "#4c9cc0", og = "#a9dcec", Fn = "#b2a386", cs = "#9c8d71", vc = "#c6b99c", Iu = "#6f8f4a", sg = "#8ea06a", ig = "#7a8f5a", Ou = "#6d5c4a", rg = "#3f6a3a", wl = "#c0703f", bc = "#2b2522", Il = "#b46a3e", Ol = "#5f8f3e", ng = "#2f3542", cg = "#e9dfc6", dg = "#97897a", Rl = "#aa9c86", Pr = (e, t, a) => [e * Math.cos(a) + t * Math.sin(a), -e * Math.sin(a) + t * Math.cos(a)], ql = /* @__PURE__ */ new Map();
function u0(e, t) {
  let a = ql.get(e);
  if (!a) {
    const o = t();
    a = o.index ? o.toNonIndexed() : o, ql.set(e, a);
  }
  return a;
}
const qs = (e, t = 8) => u0(`c${e}/${t}`, () => new ra(e, 0.5, 1, t, 1, !0).translate(0, 0.5, 0)), f0 = () => u0("placa", () => new ki(1, 1)), _e = (e, t, a, o, s, i, r, n, c = 0.02) => e.addGeo(f0(), t, l(a, o, s, i, r, n, 1), c), Dt = (e, t, a, o, s, i, r, n = 0.03) => e.poly(t, [[a, r, o], [s, r, o], [s, r, i], [a, r, i]], n), Yr = new kt();
function Qa(e, t, a, o, s = 1) {
  if (a.length < 3) return;
  let i = 0, r = 0, n = 0;
  for (let d = 0; d < a.length; d++) {
    const h = a[d], u = a[(d + 1) % a.length];
    i += (h[1] - u[1]) * (h[2] + u[2]), r += (h[2] - u[2]) * (h[0] + u[0]), n += (h[0] - u[0]) * (h[1] + u[1]);
  }
  const c = i * o[0] + r * o[1] + n * o[2] >= 0 ? a : a.slice().reverse();
  Yr.set(t);
  for (let d = 1; d + 1 < c.length; d++) for (const h of [c[0], c[d], c[d + 1]])
    e.pos.push(h[0], h[1], h[2]), e.col.push(Yr.r * s, Yr.g * s, Yr.b * s);
}
function xo(e, t, a, o, s, i) {
  const r = i * 0.5, n = i * 0.42, c = s - r - n, d = i * 0.78;
  e.addGeo(qs(0.39), Ke, l(t, a, o, 0, i * 2, c, i * 2), 0.02), e.addGeo(qs(0.74), Ke, l(t, a + c, o, 0, d * 2, r, d * 2), 0.02), e.add("box", Ke, l(t, a + c + r, o, 0, i * 2.5, n, i * 2.5), 0.02);
}
function m0(e, t, a, o, s, i) {
  const r = i * 0.6, n = i * 2, c = s - r - n;
  e.add("box", Ke, l(t, a, o, 0, i * 2.8, r, i * 2.8), 0.02), e.addGeo(qs(0.45), Ke, l(t, a + r, o, 0, i * 2, c, i * 2), 0.02), e.add("cyl5", di, l(t - i * 1.85, a + s - i * 1.1, o, 0, i * 1.8, i * 3.7, i * 1.8, 0, -Math.PI / 2), 0.02), e.add("box", Ke, l(t, a + s - i * 0.4, o, 0, i * 2.9, i * 0.4, i * 2.4), 0.02);
}
function lg(e, t, a, o, s, i) {
  const r = i * 0.6, n = i * 2.2, c = s - r - n;
  e.add("box", Ke, l(t, a, o, 0, i * 2.8, r, i * 2.8), 0.02), e.addGeo(qs(0.45), Ke, l(t, a + r, o, 0, i * 2, c, i * 2), 0.02), e.addGeo(qs(0.8, 6), eg, l(t, a + r + c, o, 0, i * 1.8, n * 0.55, i * 1.8), 0.03), e.addGeo(qs(0.78, 6), tg, l(t, a + r + c + n * 0.4, o, Math.PI / 6, i * 2.2, n * 0.45, i * 2.2), 0.03), e.add("box", Ke, l(t, a + s - n * 0.15, o, Math.PI / 4, i * 2.5, n * 0.15, i * 2.5), 0.02);
}
const hg = [xo, m0, lg];
function Ru(e, t, a, o, s, i) {
  e.add("cyl5", Ke, l(t, a, o, 0, i * 2, s - i * 0.8, i * 2), 0.02), e.add("box", Ke, l(t, a + s - i * 0.8, o, 0, i * 2.6, i * 0.8, i * 2.6), 0.02);
}
function Er(e, t, a, o, s, i, r, n, c) {
  for (let d = 0; d < r; d++) {
    const h = r - 1 - d;
    e.add("box", d % 2 ? Nn : Ct, l(t, a + (d ? d * n : -0.3), o, 0, s + h * 2 * c, d ? n : n + 0.3, i + h * 2 * c), 0.02);
  }
}
function qu(e, t, a, o, s, i, r, n, c, d = 0.2) {
  const h = Math.atan2(i, s / 2), u = Math.hypot(s / 2, i) * 0.97, f = Math.max(2, Math.round(r / d)), m = 7e-3;
  for (const g of [-1, 1]) for (let p = 0; p < f; p++) {
    const [v, k] = Pr(g * (s / 4 + Math.sin(h) * m), -r / 2 + (p + 0.5) * r / f, n);
    e.addGeo(f0(), c, l(t + v, a + i / 2 + Math.cos(h) * m, o + k, n + g * Math.PI / 2, 0.045, u, 1, h - Math.PI / 2), 0.04);
  }
}
function fs(e, t, a, o, s, i, r, n, c = wa) {
  e.add("prism", Pi, l(t, a, o, n, s, i, r), 0.03), qu(e, t, a, o, s, i, r, n, Bn, 0.17), e.add("box", Bn, l(t, a + i - 0.03, o, n, 0.07, 0.05, r + 0.01), 0.03);
  for (const d of [-1, 1]) {
    const [h, u] = Pr(0, d * (r / 2 + 4e-3), n);
    e.add("prism", c, l(t + h, a + 0.02, o + u, n, s * 0.82, i * 0.78, 0.012), 0.02);
  }
}
function Gs(e, t, a, o, s, i, r, n, c = Pi) {
  const d = s - t, h = r - o, u = Math.hypot(d, h), f = Math.hypot(u, i - a), m = Math.atan2(d, h), g = -Math.atan2(i - a, u);
  e.add("box", c, l((t + s) / 2, (a + i) / 2 - 0.015, (o + r) / 2, m, n, 0.03, f, g), 0.03);
  const p = Math.max(2, Math.round(n / 0.17));
  for (let v = 0; v < p; v++) {
    const [k, M] = Pr(-n / 2 + (v + 0.5) * n / p, 0, m);
    e.addGeo(f0(), Bn, l((t + s) / 2 + k, (a + i) / 2 + 0.022, (o + r) / 2 + M, m, 0.045, f * 0.96, 1, g - Math.PI / 2), 0.04);
  }
}
function dd(e, t, a, o, s, i, r = 0.07) {
  _e(e, yo, t, a, o, s, i, r);
  const n = Math.max(2, Math.round(i / r));
  for (let c = 0; c < n; c++) {
    const [d, h] = Pr(-i / 2 + (c + 0.5) * i / n, 1e-3, s);
    _e(e, "#f3ede1", t + d, a + (c % 2 ? -r / 4 : r / 4), o + h, s, i / n, r / 2);
  }
}
function Uo(e, t, a, o, s, i, r = wa) {
  e.add("box", r, l(t, 0, a, 0, o, i, s)), e.add("box", yi, l(t, 0, a, 0, o + 0.012, 0.13, s + 0.012), 0.03);
}
function wi(e, t, a = 0, o = !0) {
  const { cx: s, cz: i, ex0: r, ex1: n, ez0: c, ez1: d, ya: h } = t, u = h + t.ha, f = u + t.hf, m = f + t.hk, g = s + (r + n) / 2, p = i + (c + d) / 2, v = n - r, k = d - c;
  e.add("box", Ke, l(g, h, p, 0, v, t.ha, k), 0.02), e.add("box", Ct, l(g, u, p, 0, v - 4e-3, t.hf, k - 4e-3), 0.02), e.add("box", Ke, l(g, f, p, 0, v + 0.07, t.hk, k + 0.07), 0.02);
  const M = u + t.hf / 2;
  if (t.ordem === 0) {
    const z = Math.min(0.075, v / (t.tf * 2.2)), C = (A, S, $) => Array.from({ length: A }, (P, E) => S + z / 2 + E * ($ - S - z) / (A - 1));
    for (const A of C(t.tf, r, n))
      _e(e, ws, s + A, M, i + d + 8e-3, 0, z, t.hf - 8e-3), _e(e, ws, s + A, M, i + c - 8e-3, Math.PI, z, t.hf - 8e-3);
    for (const A of C(t.tl, c, d))
      _e(e, ws, s + n + 8e-3, M, i + A, Math.PI / 2, z, t.hf - 8e-3), _e(e, ws, s + r - 8e-3, M, i + A, -Math.PI / 2, z, t.hf - 8e-3);
  } else {
    const z = u + t.hf - 8e-3;
    _e(e, di, g, z, i + d + 8e-3, 0, v, 0.016), _e(e, di, g, z, i + c - 8e-3, Math.PI, v, 0.016), _e(e, di, s + n + 8e-3, z, p, Math.PI / 2, k, 0.016), _e(e, di, s + r - 8e-3, z, p, -Math.PI / 2, k, 0.016);
  }
  const y = v + 0.12, T = k + 0.12;
  e.add("prism", Ke, l(g, m, p, 0, y, t.hr, T), 0.02), qu(e, g, m, p, y, t.hr, T, 0, Nn, 0.2), e.add("box", Nn, l(g, m + t.hr - 0.03, p, 0, 0.07, 0.05, T + 0.01), 0.02);
  for (const z of [-1, 1]) {
    const C = p + z * (T / 2 + 5e-3);
    if (e.add("prism", Ei, l(g, m + 0.03, C, 0, y * 0.84, t.hr * 0.72, 0.012), 0.02), e.add("box", yo, l(g + z * (y / 2 - 0.012), m - 0.015, p, 0, 0.035, 0.05, T), 0.02), o) {
      e.add("cone4", Za, l(g, m + t.hr - 0.035, p + z * (T / 2 - 0.03), Math.PI / 4, 0.11, 0.18, 0.05), 0.03);
      for (const A of [-1, 1]) e.add("cone4", Za, l(g + A * (y / 2 - 0.04), m - 0.01, p + z * (T / 2 - 0.03), Math.PI / 4, 0.07, 0.13, 0.04), 0.03);
    }
    if (z > 0) for (let A = 0; A < a; A++) {
      const S = (A + 0.5) / a * 2 - 1, $ = t.hr * 0.72 * (1 - Math.abs(S)) * 0.85, P = g + S * y * 0.4, E = C + 0.014;
      $ < 0.07 ? e.add("box", Ke, l(P, m + 0.035, E, 0, 0.1, 0.032, 0.024), 0.02) : (e.add("box", Ke, l(P, m + 0.035, E, 0, 0.042, $ - 0.04, 0.024), 0.02), e.add("box", Ke, l(P, m + $ - 6e-3, E, 0, 0.03, 0.032, 0.03), 0.02));
    }
  }
}
function ug(e, t) {
  const { cx: a, cz: o, ex0: s, ex1: i, ez0: r, ez1: n } = t, c = t.ya + t.ha + t.hf / 2, d = a + (s + i) / 2, h = o + (r + n) / 2, u = i - s, f = n - r, m = t.hf - 4e-3;
  _e(e, "#f2f2f2", d, c, o + n + 4e-3, 0, u, m, 0), _e(e, "#f2f2f2", d, c, o + r - 4e-3, Math.PI, u, m, 0), _e(e, "#f2f2f2", a + i + 4e-3, c, h, Math.PI / 2, f, m, 0), _e(e, "#f2f2f2", a + s - 4e-3, c, h, -Math.PI / 2, f, m, 0);
}
function Nu(e, t, a, o, s, i, r, n, c) {
  const d = hg[c], h = i[0], u = i[i.length - 1], f = s[0], m = s[s.length - 1];
  for (const g of s) for (const p of [h, u]) d(e, t + g, a, o + p, r, n);
  for (const g of i.slice(1, -1)) for (const p of [f, m]) d(e, t + p, a, o + g, r, n);
}
const p0 = (e, t, a) => Array.from({ length: a }, (o, s) => e + s * (t - e) / (a - 1)), Bu = [{ r: 0.085, h: 0.95 }, { r: 0.058, h: 1.06 }, { r: 0.058, h: 1.1 }], sr = p0(-0.72, 0.72, 4), So = p0(-1.08, 0.72, 5), si = 0.21, Fu = (e) => {
  const { r: t, h: a } = Bu[e], o = e === 0 ? t * 1.25 : t * 1.5;
  return { cx: 0, cz: 0, ex0: sr[0] - o, ex1: sr[3] + o, ez0: So[0] - o, ez1: So[4] + o, ya: si + a, ha: 0.09, hf: 0.1, hk: 0.05, hr: 0.27, tf: 7, tl: 9, ordem: e };
};
function ld(e, t, a, o = 0) {
  e.add("box", oa, l(t, o, a, 0, 0.46, 0.06, 0.42), 0.02), e.add("box", Ke, l(t, o + 0.06, a, 0, 0.36, 0.3, 0.32), 0.02), e.add("box", yo, l(t, o + 0.26, a, 0, 0.372, 0.05, 0.332), 0.02), e.add("box", Ke, l(t, o + 0.36, a, 0, 0.42, 0.06, 0.38), 0.02), e.add("cyl5", "#3b2d24", l(t, o + 0.42, a, 0, 0.24, 0.01, 0.24), 0);
}
function hd(e, t, a, o = 1, s = 0, i = 3) {
  e.add("cyl5", Ou, l(t, s, a, 0.4, 0.09 * o, 0.56 * o, 0.09 * o, 0.14, -0.1), 0.05);
  for (const [r, n, c, d] of [[0.02, 0.62, 0.03, 1], [0.15, 0.55, -0.06, 0.72], [-0.13, 0.57, 0.08, 0.78]].slice(0, i)) e.add("ico", d === 1 ? sg : ig, l(t + r * o, s + n * o, a + c * o, d * 2, 0.52 * d * o, 0.36 * d * o, 0.52 * d * o), 0.06);
}
function yc(e, t, a, o = 1) {
  e.add("cyl5", Ou, l(t, 0, a, 0, 0.06 * o, 0.2 * o, 0.06 * o), 0.04), e.add("cone7", rg, l(t, 0.14 * o, a, 0, 0.27 * o, 1.05 * o, 0.27 * o), 0.05);
}
function is(e, t, a, o = 1, s = !0, i = 0) {
  e.add("ico", s ? bc : wl, l(t, i + 0.19 * o, a, 0, 0.2 * o, 0.34 * o, 0.2 * o), 0.05), e.add("cyl5", s ? wl : bc, l(t, i + 0.32 * o, a, 0, 0.075 * o, 0.14 * o, 0.075 * o), 0.05);
}
function bn(e, t, a, o = 1, s = 0) {
  e.add("ico", Il, l(t, s + 0.3 * o, a, 0, 0.5 * o, 0.62 * o, 0.5 * o), 0.05), e.add("cyl5", Il, l(t, s + 0.56 * o, a, 0, 0.27 * o, 0.07 * o, 0.27 * o), 0.04), e.poly(ma, Array.from({ length: 5 }, (i, r) => [t + Math.sin(r / 5 * ct) * 0.085 * o, s + 0.632 * o, a + Math.cos(r / 5 * ct) * 0.085 * o]), 0);
}
function F0(e, t, a, o, s, i = 1) {
  e.add("ico", "#d8c69a", l(t, a + 0.13 * i, o, s, 0.3 * i, 0.27 * i, 0.25 * i), 0.12), e.add("cyl5", "#a89670", l(t, a + 0.24 * i, o, s, 0.07 * i, 0.07 * i, 0.07 * i), 0.05);
}
function fg(e, t, a, o = 0) {
  e.add("box", Ke, l(t, 0, a, o, 0.11, 0.6, 0.09), 0.02), e.add("ico", Ke, l(t, 0.66, a, o, 0.1, 0.13, 0.1), 0.02);
  const [s, i] = Pr(0, 0.035, o);
  e.add("box", "#6b5a48", l(t + s, 0.56, a + i, o, 0.07, 0.07, 0.04), 0.03);
}
function Nl(e, t, a, o, s, i = "#2a211b") {
  const r = Math.sin(o), n = Math.cos(o), c = Math.cos(o), d = -Math.sin(o);
  e.add("box", s, l(t, 0.78, a, o, 0.34, 0.42, 1));
  for (const [h, u] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) e.add("box", s, l(t + c * h * 0.12 + r * u * 0.36, 0, a + d * h * 0.12 + n * u * 0.36, o, 0.09, 0.8, 0.09));
  e.add("box", s, l(t + r * 0.52, 1, a + n * 0.52, o, 0.16, 0.5, 0.2, 0.5)), e.add("box", s, l(t + r * 0.72, 1.34, a + n * 0.72, o, 0.15, 0.17, 0.42, 0.25)), e.add("box", i, l(t + r * 0.5, 1.1, a + n * 0.5, o, 0.05, 0.42, 0.12, 0.5)), e.add("box", i, l(t - r * 0.52, 0.55, a - n * 0.52, o, 0.07, 0.42, 0.07, -0.25));
}
function _u(e, t, a, o, s, i, r = 8) {
  Dt(e, ng, t - o / 2, a - s / 2, t + o / 2, a + s / 2, i, 0.02), Dt(e, yo, t - o / 2 + 0.05, a - s / 2 + 0.05, t + o / 2 - 0.05, a + s / 2 - 0.05, i + 2e-3, 0.02), Dt(e, cg, t - o / 2 + 0.08, a - s / 2 + 0.08, t + o / 2 - 0.08, a + s / 2 - 0.08, i + 4e-3, 0.02);
  const n = Math.min(o, s) / 2 - 0.12, c = n * 0.3, d = i + 6e-3;
  for (let h = 0; h < r; h++) {
    const u = h / r * ct, f = Math.PI / r * 0.62;
    e.poly(Za, [[t + Math.sin(u - f) * c, d, a + Math.cos(u - f) * c], [t + Math.sin(u) * n, d, a + Math.cos(u) * n], [t + Math.sin(u + f) * c, d, a + Math.cos(u + f) * c]], 0.03);
  }
  e.poly(Za, Array.from({ length: 8 }, (h, u) => [t + Math.sin(u / 8 * ct) * c * 1.05, d + 1e-3, a + Math.cos(u / 8 * ct) * c * 1.05]), 0.02);
}
function mg(e) {
  e.add("box", hs, l(0, -0.45, 0, 0, 3.86, 0.5, 3.86), 0.02);
  const t = 4, a = 3.86 / t;
  for (let d = 0; d < t; d++) for (let h = 0; h < t; h++) Dt(e, (d + h) % 2 ? bo : oa, -1.93 + d * a + 0.02, -1.93 + h * a + 0.02, -1.93 + (d + 1) * a - 0.02, -1.93 + (h + 1) * a - 0.02, 0.05);
  e.add("box", oa, l(0, 0.05, -1.3, 0, 3.24, 0.08, 0.88), 0.02), e.add("box", wa, l(0, 0.13, -1.66, 0, 3.08, 0.97, 0.12));
  for (const d of [-1, 1]) e.add("box", wa, l(d * 1.48, 0.13, -1.31, 0, 0.12, 0.97, 0.7));
  for (let d = 0; d < 7; d++) xo(e, -1.32 + d * 0.44, 0.13, -0.98, 0.92, 0.06);
  const o = { ez1: -0.905, ya: 1.05, ha: 0.08, hf: 0.08, hk: 0.05 }, s = o.ya + o.ha, i = s + o.hf, r = i + o.hk;
  e.add("box", Ke, l(0, o.ya, -1.3125, 0, 3.2, o.ha, 0.815), 0.02), e.add("box", Ct, l(0, s, -1.3125, 0, 3.196, o.hf, 0.811), 0.02), _e(e, yo, 0, s + o.hf / 2, o.ez1 + 4e-3, 0, 3.2, o.hf - 4e-3);
  for (let d = 0; d < 13; d++) _e(e, ws, -1.6 + 0.035 + d * (3.2 - 0.07) / 12, s + o.hf / 2, o.ez1 + 8e-3, 0, 0.06, o.hf - 8e-3);
  e.add("box", Ke, l(0, i, -1.3125, 0, 3.26, o.hk, 0.875), 0.02), fs(e, 0, r, -1.3125, 0.96, 0.24, 3.28, Math.PI / 2, Ei);
  for (const d of [-1, 1])
    e.add("box", Ct, l(1.15 + d * 0.4, 0.05, 1, 0, 0.06, 0.2, 0.86), 0.02), e.add("box", Ct, l(1.15 + d * 0.25, 0.05, 1 + 0.4, 0, 0.3, 0.2, 0.06), 0.02);
  e.add("box", Ct, l(1.15, 0.05, 0.6, 0, 0.86, 0.2, 0.06), 0.02), ld(e, 1.15, 1, 0.05);
  const n = -1.15, c = 0.95;
  for (const [d, h] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) e.add("box", Ia, l(n + d * 0.4, 0.05, c + h * 0.28, 0, 0.05, h > 0 ? 0.92 : 1.08, 0.05), 0.02);
  for (let d = 0; d < 4; d++) e.add("box", d % 2 ? "#f1ece0" : Ei, l(n - 0.315 + d * 0.21, 1.05, c, 0, 0.21, 0.03, 0.74, 0.27), 0.02);
  e.add("box", cd, l(n, 0.05, c + 0.12, 0, 0.82, 0.4, 0.24), 0.03), is(e, n - 0.22, c + 0.12, 0.7, !0, 0.45), is(e, n + 0.05, c + 0.12, 0.7, !1, 0.45), e.add("cyl8", "#b8954f", l(n + 0.27, 0.45, c + 0.12, 0, 0.2, 0.08, 0.2), 0.04), e.add("ico", "#5e6b3a", l(n + 0.27, 0.53, c + 0.12, 0, 0.17, 0.07, 0.17), 0.05), is(e, -0.55, 0.7, 1, !0, 0.05), is(e, -0.38, 0.85, 0.95, !1, 0.05), e.add("box", Ke, l(0.1, 0.05, 0.15, 0, 0.32, 0.36, 0.32), 0.02), e.add("cone7", Bo, l(0.1, 0.41, 0.15, 0, 0.17, 0.5, 0.15), 0.04), e.add("ico", Bo, l(0.1, 0.96, 0.15, 0, 0.11, 0.13, 0.11), 0.04), e.add("box", Bo, l(0.19, 0.74, 0.15, 0, 0.04, 0.28, 0.04, 0, -0.45), 0.04), yc(e, -1.68, -0.5, 1.1), yc(e, 1.68, -0.5, 1.1);
}
function pg(e) {
  e.add("box", hs, l(0, -0.45, 0, 0, 3.86, 0.5, 3.86), 0.02), Dt(e, oa, -1.93, -1.93, 1.93, 1.93, 0.05), Dt(e, bo, -0.72, -0.62, 0.72, 0.95, 0.052), Uo(e, 0, -1.24, 3.2, 0.72, 1.45), dd(e, 0, 1.08, -0.877, 0, 3.2);
  for (let a = 0; a < 5; a++) _e(e, ma, -1.2 + a * 0.6, 1.28, -0.874, 0, 0.16, 0.22, 0);
  fs(e, 0, 1.45, -1.24, 0.86, 0.2, 3.3, Math.PI / 2);
  for (const a of [-1, 1]) {
    Uo(e, a * 1.3, 0.05, 0.6, 1.62, 0.86), Gs(e, a * 1.62, 1.04, 0.05, a * 0.7, 0.86, 0.05, 1.7);
    for (const o of [-0.45, 0.05, 0.55]) xo(e, a * 0.78, 0.05, o, 0.78, 0.045);
    e.add("box", Ke, l(a * 0.78, 0.8, 0.05, 0, 0.13, 0.06, 1.62), 0.02);
  }
  for (let a = 0; a < 4; a++) xo(e, -0.6 + a * 0.4, 0.05, -0.7, 0.78, 0.045);
  e.add("box", Ke, l(0, 0.8, -0.7, 0, 1.7, 0.06, 0.12), 0.02), Gs(e, 0, 1, -0.86, 0, 0.86, -0.62, 1.42), _u(e, 0, 0.18, 1.2, 1.05, 0.056, 16), e.add("box", Ct, l(0, 0.05, 1.28, 0, 1.3, 0.06, 0.66), 0.02);
  for (const a of [-0.45, -0.15, 0.15, 0.45]) m0(e, a, 0.11, 1.5, 0.8, 0.045);
  wi(e, { cx: 0, cz: 0, ex0: -0.56, ex1: 0.56, ez0: 0.98, ez1: 1.57, ya: 0.91, ha: 0.07, hf: 0.07, hk: 0.04, hr: 0.2, tf: 0, tl: 0, ordem: 1 }), e.add("cyl8", Za, l(0, 1.15, 1.645, 0, 0.12, 0.01, 0.12, Math.PI / 2), 0.02), e.add("box", wa, l(0, 0.11, 1.05, 0, 1, 0.8, 0.1)), _e(e, Ia, 0, 0.45, 1.101, 0, 0.36, 0.66);
  for (const a of [-1, 1]) e.add("box", wa, l(a * 1.15, 0.05, 1.04, 0, 0.9, 0.5, 0.1));
}
function gg(e) {
  e.add("box", yi, l(0, -0.3, 0, 0, 1.84, 0.33, 1.84), 0.02), Dt(e, h0, -0.44, -0.3, 0.86, 0.86, 0.03), Uo(e, 0, -0.59, 1.76, 0.58, 0.86), fs(e, 0, 0.86, -0.59, 0.72, 0.16, 1.8, Math.PI / 2);
  for (const t of [-0.05, 0.42]) Ru(e, t, 0.03, -0.1, 0.62, 0.035);
  Gs(e, 0.2, 0.8, -0.3, 0.2, 0.66, 0, 1.22), _e(e, ma, 0.2, 0.3, -0.298, 0, 0.24, 0.48, 0), _e(e, ma, -0.32, 0.45, -0.298, 0, 0.12, 0.14, 0), Uo(e, -0.66, 0.29, 0.44, 1.18, 0.7), Gs(e, -0.9, 0.84, 0.29, -0.38, 0.7, 0.29, 1.22), e.add("box", wa, l(0.22, 0, 0.84, 0, 1.32, 0.52, 0.08)), e.add("box", wa, l(0.84, 0, 0.28, 0, 0.08, 0.52, 1.04)), e.add("box", Pi, l(0.22, 0.52, 0.84, 0, 1.34, 0.04, 0.12), 0.03), e.add("box", Pi, l(0.84, 0.52, 0.28, 0, 0.12, 0.04, 1.04), 0.03), _e(e, Ia, 0.3, 0.22, 0.882, 0, 0.24, 0.42, 0.02), dd(e, 0.22, 0.46, 0.882, 0, 1.32, 0.06);
  for (const t of [-1, 1]) for (const a of [-0.75, -0.42]) _e(e, ma, t * 0.882, 0.6, a, t * Math.PI / 2, 0.12, 0.13, 0);
  e.add("box", bo, l(0.36, 0.03, 0.3, 0, 0.18, 0.22, 0.18), 0.03), e.add("box", yo, l(0.36, 0.2, 0.3, 0, 0.19, 0.03, 0.19), 0.02), e.add("box", bo, l(0.36, 0.25, 0.3, 0, 0.22, 0.03, 0.22), 0.02), bn(e, -0.22, 0.15, 0.62, -0.06), is(e, -0.25, 0.62, 0.9, !0, 0.03), hd(e, 0.58, 0.6, 0.75, 0.03, 2);
}
function vg(e) {
  e.add("box", yi, l(0, -0.3, 0, 0, 1.84, 0.33, 1.84), 0.02), Dt(e, bo, -0.84, -0.36, 0.84, 0.84, 0.03), Uo(e, 0, -0.62, 1.76, 0.52, 1.32), dd(e, 0, 0.85, -0.357, 0, 1.76, 0.065);
  for (const t of [-0.55, 0, 0.55]) _e(e, ma, t, 1.02, -0.354, 0, 0.14, 0.2, 0);
  fs(e, 0, 1.32, -0.62, 0.66, 0.16, 1.8, Math.PI / 2);
  for (const t of [-1, 1]) {
    e.add("box", wa, l(t * 0.84, 0, 0.24, 0, 0.08, 0.7, 1.2)), e.add("box", yi, l(t * 0.84, 0, 0.24, 0, 0.09, 0.13, 1.21), 0.03), Gs(e, t * 0.9, 0.82, 0.24, t * 0.36, 0.66, 0.24, 1.22);
    for (const a of [-0.1, 0.56]) Ru(e, t * 0.42, 0.03, a, 0.6, 0.032);
  }
  Gs(e, 0, 0.8, -0.36, 0, 0.66, -0.06, 0.72);
  for (const t of [-1, 1])
    e.add("box", wa, l(t * 0.52, 0, 0.84, 0, 0.62, 0.7, 0.08)), e.add("box", yi, l(t * 0.52, 0, 0.84, 0, 0.63, 0.13, 0.09), 0.03);
  e.add("box", wa, l(0, 0.56, 0.84, 0, 0.42, 0.14, 0.08)), _e(e, Ia, 0, 0.28, 0.85, 0, 0.3, 0.56, 0.02);
  for (const t of [-1, 1]) m0(e, t * 0.16, 0, 0.92, 0.66, 0.03);
  e.add("box", Ke, l(0, 0.66, 0.89, 0, 0.46, 0.05, 0.12), 0.02), e.add("prism", Pi, l(0, 0.71, 0.88, 0, 0.52, 0.12, 0.16), 0.03), e.add("prism", Ei, l(0, 0.725, 0.962, 0, 0.42, 0.085, 8e-3), 0.02), _u(e, 0, 0.3, 0.62, 0.62, 0.034, 8);
}
function bg(e) {
  e.add("box", yi, l(0, -0.3, 0, 0, 1.84, 0.33, 1.84), 0.02), Dt(e, h0, -0.88, -0.2, 0.88, 0.88, 0.03), Uo(e, 0, -0.55, 1.76, 0.66, 0.92), fs(e, 0, 0.92, -0.55, 0.78, 0.18, 1.8, Math.PI / 2), _e(e, Ia, -0.25, 0.32, -0.218, 0, 0.5, 0.64, 0.02), _e(e, ma, -0.25, 0.32, -0.217, 0, 0.02, 0.64, 0);
  for (const t of [0.32, 0.62]) _e(e, ma, t, 0.7, -0.218, 0, 0.12, 0.1, 0);
  bn(e, -0.62, 0.08, 0.95, -0.2), bn(e, -0.62, 0.55, 0.9, -0.2), bn(e, -0.2, 0.32, 0.85, -0.18), e.add("box", Ia, l(0.5, 0.03, 0.02, 0, 0.8, 0.06, 0.1), 0.03), e.add("box", Ia, l(0.5, 0.32, 0, 0, 0.8, 0.05, 0.05), 0.03);
  for (let t = 0; t < 4; t++) is(e, 0.2 + t * 0.2, 0.08, 1, t % 2 === 0, 0.03);
  F0(e, 0.25, 0.03, 0.55, 0.3), F0(e, 0.52, 0.03, 0.6, 1.1, 0.95), F0(e, 0.38, 0.22, 0.57, 0.7, 0.85);
}
function yg(e, t) {
  e.add("box", hs, l(0, -0.32, 0, 0, 2.9, 0.36, 2.9), 0.02), Dt(e, ag, -1.45, -1.45, 1.45, 1.45, 0.035), Uo(e, 0, -0.93, 2.2, 0.36, 1.06), fs(e, 0, 1.06, -0.93, 0.48, 0.14, 2.28, Math.PI / 2);
  for (let i = 0; i < 5; i++) xo(e, -0.9 + i * 0.45, 0.035, -0.47, 0.84, 0.05);
  e.add("box", Ke, l(0, 0.875, -0.47, 0, 1.96, 0.07, 0.13), 0.02), Gs(e, 0, 1.02, -0.75, 0, 0.94, -0.4, 2), _e(e, ma, -0.45, 0.3, -0.748, 0, 0.26, 0.5, 0), _e(e, ma, 0.45, 0.3, -0.748, 0, 0.26, 0.5, 0);
  const a = t ? -0.15 : 0.3;
  Dt(e, wu, -0.95, a - 0.28, -0.05, a + 0.28, 0.04), fg(e, t ? 0.15 : 0.95, t ? 0.15 : 0.95, t ? 0 : -0.6);
  const o = t ? 0.7 : 0.55, s = t ? -0.12 : 0.05;
  for (const i of [-1, 1]) e.add("box", Ia, l(o + i * 0.3, 0.035, s, 0, 0.05, 0.75, 0.05), 0.02);
  e.add("box", Ia, l(o, 0.7, s, 0, 0.66, 0.05, 0.05), 0.02);
  for (let i = 0; i < 3; i++) {
    const r = o - 0.18 + i * 0.18;
    e.add("cyl5", "#8a6a48", l(r, 0.035, s - 0.05, 0, 0.03, 1.25, 0.03, 0.1), 0.04), e.add("cone4", Bo, l(r, 1.27, s - 0.18, 0, 0.06, 0.14, 0.06, 0.1), 0.03);
  }
  for (const i of [-1, 1]) e.add("cyl8", Bo, l(o + i * 0.17, 0.27, s + 0.08, 0, 0.42, 0.04, 0.42, Math.PI / 2 - 0.15), 0.03);
  if (t) {
    Dt(e, h0, -1.45, 0.62, 1.45, 1.36, 0.04);
    for (const i of [0.87, 1.11]) Dt(e, Ke, -1, i - 0.012, 1.4, i + 0.012, 0.045, 0.01);
    e.add("box", Ke, l(-1.05, 0, 0.99, 0, 0.16, 0.065, 0.72), 0.02);
    for (const i of [-0.03, 0.03]) Dt(e, hs, -1.05 + i - 8e-3, 0.64, -1.05 + i + 8e-3, 1.34, 0.066, 0.01);
    for (const i of [0.66, 0.99, 1.32]) e.add("box", Ke, l(-1.05, 0.06, i, 0, 0.05, 0.34, 0.05), 0.02);
    e.add("box", Ke, l(1.2, 0.04, 0.99, 0, 0.09, 0.55, 0.09), 0.02), e.add("cone4", Ke, l(1.2, 0.59, 0.99, Math.PI / 4, 0.12, 0.1, 0.12), 0.02);
  }
}
function xg(e, t) {
  const { r: a, h: o } = Bu[t], s = Fu(t), i = a + 0.1;
  Er(e, 0, 0, (So[0] + So[4]) / 2, sr[3] - sr[0] + 2 * i, So[4] - So[0] + 2 * i, 3, si / 3, 0.08), Nu(e, 0, si, 0, sr, So, o, a, t);
  const r = So[0] + 0.28, n = So[4] - 0.45;
  e.add("box", Ct, l(0, si, (r + n) / 2, 0, 0.9, o, n - r)), _e(e, ma, 0, si + 0.33, n + 3e-3, 0, 0.3, 0.66, 0), _e(e, Bo, 0, si + 0.68, n + 3e-3, 0, 0.36, 0.05), wi(e, s, t === 2 ? 7 : 5), ld(e, 0.45, 1.25), hd(e, -0.85, 1.15, 0.85);
}
const Du = { cx: 0, cz: 0, ex0: -0.56, ex1: 0.56, ez0: -0.84, ez1: 0.58, ya: 0.98, ha: 0.08, hf: 0.09, hk: 0.045, hr: 0.2, tf: 5, tl: 8, ordem: 0 };
function Mg(e) {
  e.add("box", hs, l(0, -0.3, 0, 0, 1.84, 0.33, 1.84), 0.02), Dt(e, oa, -0.9, -0.9, 0.9, 0.9, 0.03), Er(e, 0, 0.03, -0.12, 1.2, 1.56, 2, 0.06, 0.08), e.add("box", Ct, l(0, 0.15, -0.3, 0, 1, 0.83, 1.06));
  for (const t of [-1, 1]) e.add("box", Ke, l(t * 0.45, 0.15, 0.37, 0, 0.1, 0.83, 0.3), 0.02);
  for (const t of [-1, 1]) xo(e, t * 0.18, 0.15, 0.48, 0.83, 0.06);
  _e(e, Bo, 0, 0.48, 0.233, 0, 0.3, 0.62), wi(e, Du, 3), e.add("box", Ke, l(-0.55, 0.03, 0.75, 0, 0.16, 0.44, 0.16), 0.02), e.add("ico", dg, l(-0.55, 0.6, 0.75, 0, 0.21, 0.27, 0.18), 0.04), e.add("ico", Rl, l(-0.55, 0.79, 0.76, 0, 0.19, 0.15, 0.17), 0.04);
  for (const t of [-1, 1])
    _e(e, "#f4e9b8", -0.55 + t * 0.045, 0.79, 0.834, 0, 0.055, 0.055, 0), _e(e, bc, -0.55 + t * 0.045, 0.79, 0.836, 0, 0.024, 0.024, 0), e.add("cone4", Rl, l(-0.55 + t * 0.06, 0.84, 0.76, Math.PI / 4, 0.045, 0.07, 0.045), 0.03);
  e.add("box", cd, l(0.5, 0.03, 0.74, 0, 0.46, 0.36, 0.26), 0.03);
  for (const [t, a, o] of [[-0.12, -0.04, 3], [0, 0.05, 4], [0.13, -0.03, 2]]) e.add("cyl5", Eu, l(0.5 + t, 0.39, 0.74 + a, 0.3, 0.09, o * 0.025, 0.09), 0.03);
}
const kg = [[0.18, 0.02], [0.7, 0.16], [0.43, 0.74], [0.96, 0.86], [0.27, 1.3], [0.74, 1.42]];
function Ag(e, t, a) {
  const o = new io(to(523 + e)), s = -0.35, i = a - 0.13, r = "#5a5244", n = [Fn, cs, vc, "#a99b7f", "#bcae91"], c = (k, M) => {
    const y = Math.sin(k * 127.1 + M * 311.7) * 43758.5453;
    return y - Math.floor(y);
  }, d = e & 2 ? -0.5 : -t, h = e & 1 ? 0.5 : t, u = e & 8 ? -0.5 : -t, f = e & 4 ? 0.5 : t, m = (e & 3) !== 0, g = (e & 12) !== 0, p = (k, M, y, T, z, C) => {
    if (y - M < 0.02) return;
    const A = (I, q, R) => k === "x" ? [I, q, R] : [R, q, I], S = [];
    kg.forEach(([I, q], R) => {
      for (let Z = -2; Z <= 2; Z++) S.push([I + T + Z, q, R]);
    });
    for (const [I, q, R] of S) {
      if (I < M - 0.7 || I > y + 0.7) continue;
      let Z = [[I - 1, q - 1], [I + 1, q - 1], [I + 1, q + 1], [I - 1, q + 1]];
      for (const [j, ae] of S) {
        const oe = j - I, le = ae - q, ke = oe * oe + le * le;
        if (!(ke < 1e-9 || ke > 1.8) && (Z = Hi(Z, oe, le, (oe * (I + j) + le * (q + ae)) / 2), !Z.length))
          break;
      }
      if (Z = Z.map(([j, ae]) => [I + (j - I) * 0.9, q + (ae - q) * 0.9]), Z = Hi(Z, 1, 0, y), Z = Hi(Z, -1, 0, -M), Z = Hi(Z, 0, -1, -s), Z = Hi(Z, 0, 1, i), Z.length < 3) continue;
      const ee = R + (T ? 31 : 0), U = t + 5e-3 + c(ee, 1) * 0.04, se = 0.94 + c(ee, 2) * 0.12, w = n[Math.floor(c(ee, 3) * n.length)], B = Z.map(([j, ae]) => A(j, ae, U)), W = Z.map(([j, ae]) => A(j, ae, -U));
      Qa(o, w, B, k === "x" ? [0, 0, 1] : [1, 0, 0], se), Qa(o, w, W, k === "x" ? [0, 0, -1] : [-1, 0, 0], se);
      for (let j = 0; j < Z.length; j++) {
        const [ae, oe] = Z[j], [le, ke] = Z[(j + 1) % Z.length], Ie = z && Math.abs(ae - M) < 1e-6 && Math.abs(le - M) < 1e-6 ? -1 : C && Math.abs(ae - y) < 1e-6 && Math.abs(le - y) < 1e-6 ? 1 : 0;
        Ie && Qa(o, w, [A(ae, oe, U), A(le, ke, U), A(le, ke, -U), A(ae, oe, -U)], A(Ie, 0, 0), se * 0.92);
      }
    }
    const $ = M + (z ? 3e-3 : 0), P = y - (C ? 3e-3 : 0), E = P - $, O = ($ + P) / 2;
    o.add("box", r, k === "x" ? l(O, s, 0, 0, E, i - s, t * 2 - 0.01) : l(0, s, O, 0, t * 2 - 0.01, i - s, E), 0);
    for (const [I, q, R] of [[z, M, -1], [C, y, 1]]) I && Qa(o, cs, [A(q + R * 1e-3, s, -t), A(q + R * 1e-3, s, t), A(q + R * 1e-3, i, t), A(q + R * 1e-3, i, -t)], A(R, 0, 0), 0.96);
  };
  (m || !g) && p("x", d, h, 0, !(e & 2), !(e & 1)), g && (m ? (f > t && p("z", t, f, 0.37, !1, !1), u < -t && p("z", u, -t, 0.37, !1, !1)) : p("z", u, f, 0.37, !(e & 8), !(e & 4)));
  const v = (k, M, y, T) => {
    const z = y - M + (M > -0.5 ? 0.04 : 0) + (y < 0.5 ? 0.04 : 0), C = (M + y) / 2 + (M > -0.5 ? -0.02 : 0) + (y < 0.5 ? 0.02 : 0);
    o.add("box", vc, k === "x" ? l(C, i + T, 0, 0, z, a - i, t * 2 + 0.1) : l(0, i + T, C, 0, t * 2 + 0.1, a - i, z), 0);
  };
  return (m || !g) && v("x", d, h, 0), g && v("z", u, f, m ? 2e-3 : 0), o.build();
}
function Hi(e, t, a, o) {
  const s = [];
  for (let i = 0; i < e.length; i++) {
    const r = e[i], n = e[(i + 1) % e.length], c = t * r[0] + a * r[1] - o, d = t * n[0] + a * n[1] - o;
    if (c <= 0 && s.push(r), c < 0 && d > 0 || c > 0 && d < 0) {
      const h = c / (c - d);
      s.push([r[0] + (n[0] - r[0]) * h, r[1] + (n[1] - r[1]) * h]);
    }
  }
  return s;
}
function zg(e) {
  e.add("box", cs, l(0, -0.32, 0, 0, 2.9, 0.36, 2.9), 0.02), Dt(e, oa, -1.45, -0.3, 1.45, 1.45, 0.03), e.addGeo(Bl(), Fn, l(-0.25, -0.1, -0.92, 0.3, 2.2, 1.3, 1), 0.04), e.addGeo(Bl(), cs, l(0.55, -0.1, -0.88, 1.1, 1.2, 1, 0.75), 0.04);
  for (const [t, a, o] of [[-1.15, -0.42, 0.3], [-0.1, -0.38, 0.22]]) e.add("ico", cs, l(t, o * 0.25, a, t * 3, o, o * 0.8, o), 0.05);
  for (const [t, a, o] of [[-0.6, -1.1, 0.3], [0.05, -1.15, 0.24]]) e.add("ico", Iu, l(t, 0.95 + o * 0.1, a, t, o, o * 0.7, o), 0.06);
  e.addGeo(Tg(), bo, l(-0.62, 0, -0.42, 0.06, 1, 1, 0.16), 0.02), e.add("box", ma, l(-0.62, 0, -0.47, 0.06, 0.28, 0.32, 0.06), 0), e.add("cyl8", ma, l(-0.62, 0.32, -0.47, 0.06, 0.28, 0.06, 0.28, Math.PI / 2), 0), e.add("box", oa, l(-0.3, 0.03, -0.18, 0, 0.64, 0.1, 0.2), 0.02), e.add("box", vn, l(-0.3, 0.1, -0.18, 0, 0.62, 0.035, 0.12), 0.02), e.add("box", oa, l(-0.62, 0.03, -0.32, 0, 0.2, 0.1, 0.3), 0.02), e.add("box", vn, l(-0.62, 0.1, -0.32, 0, 0.12, 0.035, 0.28), 0.02), Er(e, 0.55, 0.03, -0.05, 1.3, 1, 1, 0.07, 0.05), e.add("box", Ct, l(0.55, 0.1, -0.5, 0, 1.2, 0.85, 0.1));
  for (const t of [-1, 1]) e.add("box", Ct, l(0.55 + t * 0.56, 0.1, -0.2, 0, 0.08, 0.85, 0.6));
  for (const t of [0.2, 0.55, 0.9]) xo(e, t, 0.1, 0.32, 0.85, 0.05);
  wi(e, { cx: 0.55, cz: 0, ex0: -0.62, ex1: 0.62, ez0: -0.56, ez1: 0.39, ya: 0.95, ha: 0.07, hf: 0.08, hk: 0.04, hr: 0.18, tf: 7, tl: 0, ordem: 0 }, 0, !1), e.add("box", oa, l(0.55, 0.1, -0.29, 0, 1, 0.28, 0.3), 0.02), e.add("box", vn, l(0.55, 0.36, -0.29, 0, 0.9, 0.03, 0.22), 0.02);
  for (const t of [0.25, 0.55, 0.85])
    e.add("box", Za, l(t, 0.66, -0.43, 0, 0.08, 0.08, 0.06), 0.03), e.add("box", og, l(t, 0.38, -0.39, 0, 0.03, 0.3, 0.03), 0.02);
  is(e, 0.35, 0.74, 1.05, !0, 0.03), is(e, 0.75, 0.8, 1, !1, 0.03), e.add("box", bo, l(-0.6, 0.03, 0.62, 0, 0.6, 0.18, 0.18), 0.02), yc(e, -1.12, 0.85, 1.05);
}
const Bl = () => u0("rochedo", () => new ra(0.31, 0.5, 1, 7).translate(0, 0.5, 0)), Tg = () => u0("portal", () => {
  const e = new s0(), t = 0.25, a = 0.14, o = 0.32;
  return e.moveTo(-t, 0), e.lineTo(-a, 0), e.lineTo(-a, o), e.absarc(0, o, a, Math.PI, 0, !0), e.lineTo(a, 0), e.lineTo(t, 0), e.lineTo(t, 0.58), e.lineTo(-t, 0.58), e.lineTo(-t, 0), new Gc(e, { depth: 1, bevelEnabled: !1, curveSegments: 5 }).translate(0, 0, -0.5);
});
function Cg(e) {
  e.add("box", hs, l(0, -0.32, 0, 0, 2.9, 0.36, 2.9), 0.02), Dt(e, oa, -1.45, -1.45, 1.45, 1.45, 0.03), Er(e, 0, 0.03, -0.25, 2.56, 1.36, 2, 0.06, 0.08);
  const t = 0.15;
  e.add("box", wa, l(0, t, -0.87, 0, 2.5, 1, 0.1));
  for (const n of [-1, 1]) e.add("box", wa, l(n * 1.22, t, -0.37, 0, 0.1, 1, 1));
  for (let n = 0; n < 3; n++) {
    const c = -0.75 + n * 0.75, d = -0.818;
    _e(e, ws, c, 0.62, d, 0, 0.62, 0.5, 0), _e(e, ["#7fb0d6", "#e0c58a", "#9fc28a"][n], c, 0.62, d + 2e-3, 0, 0.54, 0.42, 0.02), _e(e, n === 1 ? yo : di, c - 0.1, 0.56, d + 4e-3, 0, 0.2, 0.09, 0.02), _e(e, n === 2 ? Ei : "#6b4a32", c + 0.12, 0.66, d + 4e-3, 0, 0.13, 0.16, 0.02);
  }
  for (let n = 0; n < 7; n++) xo(e, -1.08 + n * 0.36, t, 0.3, 0.95, 0.055);
  for (const n of [-0.6, 0, 0.6]) m0(e, n, t, -0.28, 1.08, 0.042);
  const a = t + 0.95, o = 0.07, s = 0.08, i = 0.05, r = 0.3 + 0.07;
  e.add("box", Ke, l(0, a, -0.25, 0, 2.5, o, 1.24), 0.02), e.add("box", Ct, l(0, a + o, -0.25, 0, 2.496, s, 1.236), 0.02), _e(e, yo, 0, a + o + s / 2, r + 4e-3, 0, 2.5, s - 4e-3);
  for (let n = 0; n < 13; n++) _e(e, ws, -1.25 + 0.03 + n * (2.5 - 0.06) / 12, a + o + s / 2, r + 8e-3, 0, 0.055, s - 8e-3);
  e.add("box", Ke, l(0, a + o + s, -0.25, 0, 2.56, i, 1.3), 0.02), fs(e, 0, a + o + s + i, -0.25, 1.4, 0.3, 2.62, Math.PI / 2, Ei), e.add("box", cd, l(0.62, 0.03, 0.85, 0, 0.5, 0.36, 0.26), 0.03);
  for (const [n, c] of [[-0.12, 3], [0.02, 2]]) e.add("cyl5", Eu, l(0.62 + n, 0.39, 0.85, 0.2, 0.09, c * 0.025, 0.09), 0.03);
  e.add("box", Ia, l(0.76, 0.39, 0.85, 0, 0.025, 0.26, 0.025), 0), e.add("box", Bo, l(0.76, 0.64, 0.85, 0, 0.24, 0.02, 0.02), 0.02);
  for (const n of [-1, 1]) e.add("cyl5", Bo, l(0.76 + n * 0.11, 0.52, 0.85, 0, 0.08, 0.015, 0.08), 0.02);
  for (const n of [-0.9, -0.3])
    e.add("box", bo, l(n, 0.03, 0.88, 0, 0.42, 0.16, 0.16), 0.02);
}
function $g(e, t, a, o, s, i, r, n = 10) {
  const c = (s - o) / i, d = (h, u, f) => [t + Math.cos(u) * h, f, a - Math.sin(u) * h];
  for (let h = 0; h < i; h++) {
    const u = o + h * c, f = h === i - 1 ? s : u + c, m = (h + 1) * r, g = h % 2 ? oa : bo;
    for (let p = 0; p < n; p++) {
      const v = p / n * Math.PI, k = (p + 1) / n * Math.PI, M = (v + k) / 2, y = 0.97 + (p * 7 + h * 3) % 5 * 0.015;
      Qa(e, g, [d(u, v, m), d(f, v, m), d(f, k, m), d(u, k, m)], [0, 1, 0], y), Qa(e, Ct, [d(u, v, m - r), d(u, k, m - r), d(u, k, m), d(u, v, m)], [-Math.cos(M), 0, Math.sin(M)], y), h === i - 1 && Qa(e, oa, [d(s, v, 0), d(s, k, 0), d(s, k, m), d(s, v, m)], [Math.cos(M), 0, -Math.sin(M)], y);
    }
    for (const p of [0, Math.PI]) Qa(e, Nn, [d(u, p, h * r), d(s, p, h * r), d(s, p, m), d(u, p, m)], [0, 0, 1]);
  }
}
function Sg(e) {
  e.add("box", hs, l(0, -0.32, 0, 0, 2.9, 0.36, 2.9), 0.02), Dt(e, h0, -1.45, -1.45, 1.45, 1.45, 0.03), $g(e, 0, -0.22, 0.5, 1.26, 4, 0.11), e.add("cyl12", "#e6dcc4", l(0, 0, -0.22, 0, 0.96, 0.045, 0.96), 0.02), e.add("cyl8", Ke, l(0, 0.045, -0.22, 0, 0.16, 0.16, 0.16), 0.02), e.add("cyl8", yo, l(0, 0.2, -0.22, 0, 0.17, 0.025, 0.17), 0.02);
  const t = 0.78, a = 0.82;
  e.add("cyl12", oa, l(t, -0.2, a, 0, 0.92, 0.27, 0.92), 0.02), e.add("cyl12", Ct, l(t, 0.07, a, 0, 0.82, 0.06, 0.82), 0.02), e.add("cyl12", Ct, l(t, 0.13, a, 0, 0.44, 0.6, 0.44), 0.02), _e(e, ma, t, 0.38, a + 0.222, 0, 0.13, 0.46, 0);
  for (let i = 0; i < 6; i++) {
    const r = (i + 0.5) / 6 * ct;
    xo(e, t + Math.sin(r) * 0.33, 0.13, a + Math.cos(r) * 0.33, 0.6, 0.033);
  }
  e.add("cyl12", Ke, l(t, 0.73, a, 0, 0.8, 0.06, 0.8), 0.02), e.add("cyl12", yo, l(t, 0.79, a, 0, 0.81, 0.06, 0.81), 0.02), e.addGeo(qs(0, 12), Pi, l(t, 0.85, a, 0, 0.9, 0.3, 0.9), 0.03), e.add("cone4", Za, l(t, 1.13, a, Math.PI / 4, 0.08, 0.14, 0.08), 0.03);
  for (let i = 0; i < 12; i++) {
    const r = i / 12 * ct, n = Math.atan2(0.3, 0.45);
    e.addGeo(f0(), Bn, l(t + Math.sin(r) * 0.226, 0.85 + 0.15 + 6e-3, a + Math.cos(r) * 0.226, r, 0.035, Math.hypot(0.45, 0.3) * 0.92, 1, n - Math.PI / 2), 0.04);
  }
  const o = -0.82, s = 0.88;
  e.add("box", Ke, l(o, 0.03, s, 0, 0.28, 0.3, 0.28), 0.02), e.add("box", Ct, l(o, 0.33, s, 0, 0.32, 0.04, 0.32), 0.02), e.add("cyl5", Ia, l(o, 0.37, s, 0, 0.045, 0.92, 0.045), 0.03);
  for (let i = 0; i < 10; i++) {
    const r = i * 1.25, n = 0.055;
    e.add("box", Ol, l(o + Math.sin(r) * n, 0.42 + i * 0.068, s + Math.cos(r) * n, r + Math.PI / 2, 0.1, 0.048, 0.048, 0, 0.55), 0.03);
  }
  e.add("box", Ol, l(o + Math.sin(12.5) * 0.06, 1.1, s + Math.cos(12.5) * 0.06, 12.5 + Math.PI / 2, 0.06, 0.05, 0.11), 0.03);
}
function Pg(e) {
  e.add("box", hs, l(0, -0.32, 0, 0, 2.9, 0.36, 2.9), 0.02), Dt(e, wu, -1.45, -1.45, 1.45, 1.45, 0.035), Uo(e, 0, -1.04, 2.2, 0.12, 1.75);
  for (const t of [-1, 1]) Uo(e, t * 1.04, -0.62, 0.12, 0.86, 1.75);
  for (const t of [-0.36, 0.36]) e.add("box", Ct, l(t, 0.035, -0.25, 0, 0.12, 1.6, 0.12), 0.02);
  e.add("box", Ia, l(0, 1.6, -0.25, 0, 2.2, 0.15, 0.12), 0.02), fs(e, 0, 1.75, -0.64, 1.04, 0.24, 2.3, Math.PI / 2), e.add("box", oa, l(-0.84, 0.035, -0.62, 0, 0.2, 0.44, 0.56), 0.02), e.add("box", B0, l(-0.84, 0.47, -0.62, 0, 0.14, 0.03, 0.48), 0.05), Nl(e, 0.12, -0.62, -Math.PI / 2, "#5e4230"), e.add("box", B0, l(0.82, 0.035, -0.66, 0.1, 0.3, 0.28, 0.42), 0.05), Nl(e, 0.92, 0.3, 0, "#8a5f3c"), e.add("cyl5", Ia, l(0.6, 0.035, 0.98, 0, 0.07, 0.95, 0.07), 0.03), e.add("box", "#7a6a50", l(0.76, 0.86, 1, -1.2, 0.012, 0.012, 0.36), 0), e.add("box", oa, l(-0.6, 0.035, 0.75, 0, 0.72, 0.3, 0.3), 0.02), e.add("box", vn, l(-0.6, 0.3, 0.75, 0, 0.62, 0.03, 0.2), 0.02), e.add("box", B0, l(-1.02, 0.035, 0.12, 0.3, 0.42, 0.3, 0.3), 0.05), e.add("box", "#c9ab50", l(-1, 0.335, 0.12, 0.6, 0.38, 0.26, 0.28), 0.05);
}
const da = 0.95, ir = p0(-0.96, 0.96, 8), Po = p0(-1.68, 0.48, 9), no = 0.12, li = 0.075, ii = 1.12, za = da + 0.21, Lu = { cx: no, cz: 0, ex0: ir[0] - li * 1.25, ex1: ir[7] + li * 1.25, ez0: Po[0] - li * 1.25, ez1: Po[8] + li * 1.25, ya: za + ii, ha: 0.1, hf: 0.11, hk: 0.055, hr: 0.3, tf: 15, tl: 17, ordem: 0 };
function Eg(e) {
  const t = [[-1.6, -2.08], [-0.3, -2.14], [1.5, -2.12], [2.02, -1.8], [2.08, -0.2], [1.98, 1.4], [1.25, 1.95], [-0.5, 2], [-1.6, 1.8], [-1.98, 0.9], [-2.04, -1]], a = (v, k) => t.map(([M, y], T) => {
    const z = v + (T * 5 + k) % 4 * 0.03;
    return [Math.max(-2.44, Math.min(2.44, M * z)), Math.max(-2.44, Math.min(2.44, y * z))];
  }), o = a(1.05, 1), s = a(1.12, 0), i = 0.3, r = -0.35;
  Qa(e, vc, t.map(([v, k]) => [v, da, k]), [0, 1, 0]);
  for (let v = 0; v < t.length; v++) {
    const k = (v + 1) % t.length, [M, y] = t[v], [T, z] = t[k], [C, A] = o[v], [S, $] = o[k], [P, E] = s[v], [O, I] = s[k], q = z - y, R = -(T - M);
    if (Qa(e, v % 2 ? Fn : cs, [[M, da, y], [T, da, z], [S, i, $], [C, i, A]], [q, 0.15, R], 0.97 + v % 3 * 0.03), Qa(e, v % 2 ? cs : Fn, [[C, i, A], [S, i, $], [O, r, I], [P, r, E]], [q, 0.5, R], 0.95 + v % 2 * 0.04), v < 5 || v > 7) {
      const Z = Math.hypot(T - M, z - y), ee = (T - M) / Z, U = (z - y) / Z;
      e.add("box", oa, l((M + T) / 2 - q / Z * 0.1, da - 0.05, (y + z) / 2 - R / Z * 0.1, Math.atan2(ee, U) + Math.PI / 2, Z - 0.1, 0.3, 0.13), 0.03);
    }
  }
  for (const [v, k, M] of [[-2.1, -1.6, 0.42], [-1.2, -2.25, 0.36], [0.6, -2.3, 0.4], [2.15, -1.2, 0.38], [2.2, 0.6, 0.42], [1.8, 1.9, 0.36], [-1.9, 1.5, 0.4], [-2.2, 0.2, 0.34], [1, 2.2, 0.3]]) e.add("ico", cs, l(v, M * 0.2, k, v + k, M, M * 0.75, M), 0.05);
  for (const [v, k, M] of [[-2, -0.8, 0.22], [1.95, 1.2, 0.2], [0.2, -2.25, 0.22], [-1.75, 1.95, 0.18]]) e.add("ico", Iu, l(v, 0.45 + M * 0.3, k, v, M, M * 0.6, M), 0.06);
  for (let v = 0; v < 7; v++) e.add("box", v % 2 ? bo : oa, l(-0.95, -0.3, 2.4 - v * 0.09, 0, 0.62, 0.42 + v * 0.13, 0.12), 0.02);
  e.add("box", Ct, l(-0.95, da, 1.72, 0, 1.1, 0.06, 0.5), 0.02);
  for (const v of [-1.32, -1.07, -0.83, -0.58]) xo(e, v, da + 0.06, 1.88, 0.66, 0.045);
  e.add("box", Ct, l(-0.95, da + 0.06, 1.55, 0, 1, 0.66, 0.08)), _e(e, ma, -0.95, da + 0.33, 1.594, 0, 0.26, 0.54, 0), wi(e, { cx: -0.95, cz: 0, ex0: -0.48, ex1: 0.48, ez0: 1.47, ez1: 1.94, ya: da + 0.72, ha: 0.06, hf: 0.07, hk: 0.035, hr: 0.16, tf: 7, tl: 0, ordem: 0 }, 0, !1);
  const n = Lu, c = li + 0.1;
  Er(e, no, da, (Po[0] + Po[8]) / 2, ir[7] - ir[0] + 2 * c, Po[8] - Po[0] + 2 * c, 3, 0.07, 0.08), Nu(e, no, za, 0, ir, Po, ii, li, 0);
  const d = Po[0] + 0.32, h = Po[8] - 0.36, u = 1.36, f = 0.4, m = 0.82;
  e.add("box", Ct, l(no, za, d + 0.05, 0, u, ii, 0.1));
  for (const v of [-1, 1]) e.add("box", Ct, l(no + v * (u / 2 - 0.05), za, (d + h) / 2, 0, 0.1, ii, h - d));
  for (const v of [-1, 1]) e.add("box", Ct, l(no + v * (u + f) / 4, za, h - 0.05, 0, (u - f) / 2, ii, 0.1));
  e.add("box", Ct, l(no, za + m, h - 0.05, 0, f, ii - m, 0.1)), Dt(e, "#4a3f35", no - u / 2 + 0.1, d + 0.1, no + u / 2 - 0.1, h - 0.1, za + 2e-3, 0.02);
  const g = no, p = h - 0.32;
  e.add("box", Ct, l(g, za, p, 0, 0.26, 0.1, 0.22), 0.02), e.add("cone7", Za, l(g, za + 0.1, p, 0, 0.24, 0.62, 0.2), 0.04), e.add("ico", "#efe2c8", l(g, za + 0.76, p, 0, 0.1, 0.12, 0.1), 0.03), e.add("cone4", Za, l(g, za + 0.8, p, Math.PI / 4, 0.12, 0.18, 0.12), 0.03), e.add("cyl8", Za, l(g + 0.17, za + 0.12, p, 0, 0.3, 0.03, 0.3, 0, Math.PI / 2 - 0.15), 0.03), e.add("cyl5", Za, l(g - 0.15, za + 0.1, p, 0, 0.025, 0.95, 0.025), 0.02), wi(e, n, 7), ld(e, 0.75, 1.5, da), hd(e, 1.55, 1.3, 1.05, da);
}
const wg = /* @__PURE__ */ new Set(["center", "house", "depot", "military", "temple", "mint", "tufa", "aqueduct", "basilica", "termas", "coliseu", "stable"]), Ig = (e, t) => e === "temple" ? Math.min(5, Math.max(3, t)) : (e === "center" || e === "house") && t >= 5 ? 5 : e === "military" && t >= 4 ? 4 : 3;
function Og(e, t, a) {
  switch (t) {
    case "center":
      a >= 5 ? pg(e) : mg(e);
      break;
    case "house":
      a >= 5 ? vg(e) : gg(e);
      break;
    case "depot":
      bg(e);
      break;
    case "military":
      yg(e, a >= 4);
      break;
    case "temple":
      xg(e, a - 3);
      break;
    case "mint":
      Mg(e);
      break;
    case "aqueduct":
      zg(e);
      break;
    case "basilica":
      Cg(e);
      break;
    case "termas":
      Sg(e);
      break;
    case "coliseu":
      Eg(e);
      break;
    case "stable":
      Pg(e);
      break;
  }
}
function Rg(e, t) {
  const a = e === "temple" ? Fu(t - 3) : e === "mint" ? Du : e === "coliseu" ? Lu : null;
  if (!a) return null;
  const o = new io(to(7));
  return ug(o, a), o.build();
}
const qg = {
  center: { f: [1.15, 0.05 + 0.44, 1, 0.22], s: [1.15, 0.05 + 0.72, 1, 0.5] },
  temple: { f: [0.45, 0.44, 1.25, 0.2], s: [0.45, 0.72, 1.25, 0.45] },
  coliseu: { f: [0.75, da + 0.44, 1.5, 0.22], s: [0.75, da + 0.72, 1.5, 0.5] }
}, Ng = (e, t) => e === "center" && t >= 5 ? void 0 : qg[e], Qe = "#6e4f37", Ht = "#8a6545", _0 = "#a0754c", bs = "#c9a75e", ai = "#b8954f", Jr = "#cdb48a", xc = "#9b968c", Fl = "#b98b62", Ca = "#b5813e", Qi = "#8a857c", Zr = "#a7a196";
function Qr(e, t, a, o, s, i, r) {
  const n = r() * ct;
  e.add("cone7", i, l(t, 0, a, n, o * 2, s, o * 2));
  for (let c = 0; c < 3; c++) {
    const d = c * ct / 3 + n;
    e.add("cyl5", Qe, l(t + Math.cos(d) * 0.08, s - 0.3, a + Math.sin(d) * 0.08, 0, 0.05, 0.6, 0.05, Math.sin(d) * 0.3, Math.cos(d) * 0.3));
  }
  e.add("box", "#3b2b1f", l(t + Math.sin(n) * o * 0.95, 0, a + Math.cos(n) * o * 0.95, n, 0.36, s * 0.4, 0.05, -Math.atan2(o, s)));
}
function _l(e, t, a, o, s, i, r, n, c, d = 0) {
  e.add("cyl8", n, l(t, 0, a, d, o * 2, i, s * 2)), e.add("cone7", c, l(t, i - 0.06, a, d, o * 2 + 0.44, r, s * 2 + 0.44));
  const h = i - 0.06 + r * 0.86, u = Math.sin(d), f = Math.cos(d), m = Math.cos(d), g = -Math.sin(d);
  for (const p of [-1, 1]) e.add("cyl5", Qe, l(t + m * p * 0.05, h, a + g * p * 0.05, d, 0.045, 0.42, 0.045, 0, p * 0.62));
  e.add("box", "#3a2a1e", l(t + u * s * 0.94, 0, a + f * s * 0.94, d, 0.42, i * 0.8, 0.08));
}
function D0(e, t, a, o, s, i, r, n) {
  const c = Math.cos(r), d = -Math.sin(r), h = Math.sin(r), u = Math.cos(r);
  for (const [f, m] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) e.add("cyl5", Qe, l(t + c * f * o / 2 + h * m * s / 2, 0, a + d * f * o / 2 + u * m * s / 2, 0, 0.07, m > 0 ? 1.15 : 1.35, 0.07));
  e.add("box", i, l(t, 1.24, a, r, o + 0.2, 0.05, s + 0.3, 0.18)), e.add("box", Ht, l(t + h * s * 0.3, 0, a + u * s * 0.3, r, o * 0.9, 0.55, 0.32)), n.forEach((f, m) => e.add(m % 2 ? "ico" : "cyl8", f, l(t + h * s * 0.3 + c * (m - (n.length - 1) / 2) * 0.24, 0.55, a + u * s * 0.3 + d * (m - (n.length - 1) / 2) * 0.24, 0, 0.17, m % 2 ? 0.17 : 0.2, 0.17)));
}
function Bg(e, t, a, o, s) {
  const i = Math.sin(o), r = Math.cos(o), n = Math.cos(o), c = -Math.sin(o);
  e.add("box", s, l(t, 0.78, a, o, 0.34, 0.42, 1));
  for (const [d, h] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) e.add("box", s, l(t + n * d * 0.12 + i * h * 0.36, 0, a + c * d * 0.12 + r * h * 0.36, o, 0.09, 0.8, 0.09));
  e.add("box", s, l(t + i * 0.52, 1, a + r * 0.52, o, 0.16, 0.5, 0.2, 0.5)), e.add("box", s, l(t + i * 0.72, 1.34, a + r * 0.72, o, 0.15, 0.17, 0.42, 0.25)), e.add("box", "#2a211b", l(t + i * 0.5, 1.1, a + r * 0.5, o, 0.05, 0.42, 0.12, 0.5)), e.add("box", "#2a211b", l(t - i * 0.52, 0.55, a - r * 0.52, o, 0.07, 0.42, 0.07, -0.25));
}
function Dl(e, t, a, o, s, i, r = 0) {
  e.add("cyl8", "#6b4a2f", l(t, a + s * Math.cos(r), o, i, s * 2, 0.08, s * 2, 0, Math.PI / 2 + r));
}
function en(e, t, a, o = 1) {
  for (let s = 0; s < 9; s++) {
    const i = s / 9 * ct;
    e.add("dode", "#8a857c", l(t + Math.cos(i) * 0.5 * o, 0.05, a + Math.sin(i) * 0.5 * o, i, 0.24 * o, 0.18 * o, 0.24 * o));
  }
  e.add("cyl5", "#4a3526", l(t, 0.08, a, 0.3, 0.1, 0.8 * o, 0.1, Math.PI / 2, 0)), e.add("cyl5", "#4a3526", l(t, 0.1, a, 1.9, 0.1, 0.8 * o, 0.1, Math.PI / 2, 0));
}
function tn(e, t, a, o, s, i, r, n, c, d = 0, h = 0) {
  e.add("box", n, l(t, h, a, d, o, i, s)), e.add("prism", c, l(t, h + i - 0.04, a, d, o + 0.4, r, s + 0.36)), e.add("box", "#3a2a1e", l(t + Math.sin(d) * (s / 2 + 0.01), h, a + Math.cos(d) * (s / 2 + 0.01), d, Math.min(0.5, o * 0.3), i * 0.72, 0.06));
}
function Ll(e, t, a, o) {
  for (let s = 0; s < a; s++) {
    const i = s / a * ct;
    e.add("box", xc, l(Math.cos(i) * t, 0, Math.sin(i) * t, i, 0.3, o * (0.8 + s % 3 * 0.15), 0.22));
  }
}
function Fg(e, t) {
  const a = Math.round(t * 4);
  for (let o = 0; o <= a; o++) {
    const s = -t + o * 2 * t / a;
    for (const [i, r] of [[s, -t], [s, t], [-t, s], [t, s]]) e.add("cyl5", Qe, l(i, 0, r, 0, 0.08, 0.6, 0.08));
  }
  for (const o of [0.25, 0.48])
    e.add("box", Ht, l(0, o, -t, 0, t * 2, 0.05, 0.05)), e.add("box", Ht, l(0, o, t, 0, t * 2, 0.05, 0.05)), e.add("box", Ht, l(-t, o, 0, 0, 0.05, 0.05, t * 2)), e.add("box", Ht, l(t, o, 0, 0, 0.05, 0.05, t * 2));
}
function L0(e, t, a, o) {
  e.add("ico", "#ece6d6", l(t, 0.32, a, o, 0.5, 0.36, 0.62)), e.add("box", "#3a332e", l(t + Math.sin(o) * 0.32, 0.36, a + Math.cos(o) * 0.32, o, 0.13, 0.16, 0.2));
  for (const [s, i] of [[-0.1, -0.15], [0.1, -0.15], [-0.1, 0.15], [0.1, 0.15]]) e.add("box", "#3a332e", l(t + s, 0, a + i, o, 0.05, 0.2, 0.05));
}
const js = "#b4532f", Fo = "#94402a", Ii = "#ede6d7", Wo = "#ddd2bd", mr = "#d3ae79", _o = "#b9673e", Ro = "#c9b98e", _g = "#b9a87e", Hs = "#d6c9a2", Dg = "#6c624e", Lg = "#b3ac9d", Gg = "#a59e8f", Ya = "#e0dacb", Ns = "#d0c9b8", Xt = "#f4f0e7", jg = "#b06a40", Hg = "#d8c69a", Gl = "#dfe3e8", jl = "#6f7276", _n = "#4c9cc0", qt = "#33261c", mo = (e, t, a) => [e * Math.cos(a) + t * Math.sin(a), -e * Math.sin(a) + t * Math.cos(a)], Ug = (e, t, a, o, s, i, r, n = 0.03) => e.poly(t, [[a, r, o], [s, r, o], [s, r, i], [a, r, i]], n);
function oo(e, t, a, o, s, i, r, n = 0, c = js) {
  e.add("prism", c, l(t, a, o, n, s, i, r), 0.03);
  const d = Math.max(3, Math.round(r / 0.2)), h = Math.hypot(s / 2, i), u = Math.atan2(i, s / 2);
  for (const f of [-1, 1]) for (let m = 0; m < d; m++) {
    const [g, p] = mo(f * s / 4, -r / 2 + (m + 0.5) * r / d, n);
    e.add("box", Fo, l(t + g, a + i / 2, o + p, n, h * 0.97, 0.03, 0.05, 0, -f * u), 0.04);
  }
  e.add("box", Fo, l(t, a + i - 0.035, o, n, 0.09, 0.07, r), 0.03);
}
function ud(e, t, a, o, s, i, r, n, c) {
  const [d, h] = mo(0, r / 2 + 0.013, n);
  e.add("prism", c, l(t + d, a + 0.035, o + h, n, s * 0.84, i * 0.82, 0.026), 0.02);
}
function Hl(e, t, a, o) {
  e.add("cone4", js, l(0, t, 0, Math.PI / 4, a, o, a), 0.03);
  const s = Math.hypot(a / 2, o), i = Math.atan2(a / 2, o);
  for (let r = 0; r < 4; r++) {
    const n = r * Math.PI / 2 + Math.PI / 4;
    e.add("box", Fo, l(0, t + o, 0, n, 0.07, s, 0.07, Math.PI - i), 0.03);
  }
  e.add("cone4", _o, l(0, t + o - 0.04, 0, Math.PI / 4, 0.14, 0.2, 0.14), 0.03);
}
function Do(e, t, a, o, s, i, r, n = r, c = !1) {
  if (e.add("box", n, l(t, a, o, 0, i * 2.7, 0.05, i * 2.7), 0.02), e.add("cyl8", r, l(t, a + 0.05, o, 0, i * 2, s - 0.12, i * 2), 0.02), e.add("box", n, l(t, a + s - 0.075, o, Math.PI / 4, i * 2.1, 0.04, i * 2.1), 0.02), e.add("box", n, l(t, a + s - 0.04, o, 0, i * 2.9, 0.04, i * 2.9), 0.02), c) for (const d of [-1, 1]) e.add("cyl8", n, l(t + d * i * 1.3, a + s - 0.095, o - i * 1.3, 0, 0.075, i * 2.6, 0.075, Math.PI / 2), 0.02);
}
function Gu(e, t, a, o = 1, s = jg) {
  e.add("ico", s, l(t, 0.2 * o, a, 0, 0.19 * o, 0.34 * o, 0.19 * o), 0.08), e.add("cyl5", s, l(t, 0.34 * o, a, 0, 0.065 * o, 0.13 * o, 0.065 * o), 0.08), e.add("cyl8", s, l(t, 0.46 * o, a, 0, 0.09 * o, 0.025 * o, 0.09 * o), 0.08);
  for (const i of [-1, 1]) e.add("box", s, l(t + i * 0.055 * o, 0.33 * o, a, 0, 0.02 * o, 0.12 * o, 0.03 * o, 0, i * 0.3), 0.08);
}
function Ul(e, t, a, o, s, i = 1) {
  e.add("ico", Hg, l(t, a + 0.13 * i, o, s, 0.3 * i, 0.27 * i, 0.25 * i), 0.12), e.add("cyl5", "#a89670", l(t, a + 0.24 * i, o, s, 0.07 * i, 0.07 * i, 0.07 * i), 0.05);
}
const an = 0.42;
function Mc(e, t, a, o, s, i = !1) {
  i ? (e.add("cyl8", o, l(t, 0, a, 0, 0.56, 0.34, 0.56), 0.03), e.add("cyl8", s, l(t, 0.34, a, 0, 0.64, 0.06, 0.64), 0.02)) : (e.add("box", o, l(t, 0, a, 0, 0.36, 0.34, 0.34), 0.03), e.add("box", s, l(t, 0.34, a, 0, 0.44, 0.06, 0.42), 0.02)), e.add("cyl8", "#3b2d24", l(t, 0.4, a, 0, 0.3, 0.02, 0.3), 0);
}
function Wl(e, t, a, o) {
  e.add("box", o, l(t, 0, a, 0, 0.36, 0.32, 0.36), 0.02), Do(e, t, 0.32, a, 1.25, 0.08, o);
  const s = "#c9a24a";
  e.add("box", s, l(t, 1.57, a, 0, 0.12, 0.26, 0.09), 0.05), e.add("ico", s, l(t, 1.9, a, 0, 0.1, 0.11, 0.1), 0.05), e.add("box", s, l(t + 0.08, 1.7, a, 0, 0.04, 0.24, 0.04, 0, -0.5), 0.05);
}
function Wg(e, t, a = !1) {
  const o = t ? Ya : Lg, s = t ? Ns : Gg, i = t ? "#aaa393" : "#87806f";
  e.add("box", i, l(0, -0.45, 0, 0, 3.86, 0.5, 3.86), 0.02);
  const r = 6, n = 3.86 / r;
  for (let c = 0; c < r; c++) for (let d = 0; d < r; d++) Ug(e, (c * 7 + d * 5) % 3 ? o : s, -1.93 + c * n + 0.02, -1.93 + d * n + 0.02, -1.93 + (c + 1) * n - 0.02, -1.93 + (d + 1) * n - 0.02, 0.06);
  if (t) {
    e.add("box", Ns, l(0, 0.05, -1, 0, 3.1, 0.22, 1.42), 0.02);
    for (let c = 0; c < 2; c++) e.add("box", Ya, l(0, 0.05, -0.27 + c * 0, 0, 2.2, 0.15 - c * 0.07, 0.12 + (1 - c) * 0.12), 0.02);
    e.add("box", Ii, l(0, 0.27, -1.2, 0, 2.9, 1.35, 0.96)), e.add("box", Ca, l(0, 0.27, -0.71, 0, 0.56, 0.9, 0.03), 0.02);
    for (const c of [-0.95, 0.95]) e.add("box", qt, l(c, 0.85, -0.71, 0, 0.22, 0.4, 0.03), 0);
    for (let c = 0; c < 6; c++) Do(e, -1.35 + c * 0.54, 0.27, -0.42, 1.35, 0.065, Xt, Xt, !0);
    e.add("box", Wo, l(0, 1.62, -0.92, 0, 3.12, 0.14, 1.6), 0.02), oo(e, 0, 1.76, -0.92, 3.2, 0.62, 1.62, 0), ud(e, 0, 1.76, -0.92, 3.2, 0.62, 1.62, 0, Ii), e.add("box", Ns, l(-0.55, 0.06, 0.85, 0, 1.3, 0.44, 0.6), 0.02), e.add("box", Ya, l(-0.55, 0.5, 0.85, 0, 1.36, 0.06, 0.66), 0.02);
    for (const c of [-1, -0.55, -0.1]) e.add("cone4", Ca, l(c, 0.28, 1.15, Math.PI / 4, 0.13, 0.24, 0.13, Math.PI / 2), 0.03);
    for (const c of [-1.15, 0.05]) e.add("box", Ya, l(c, 0.56, 0.85, 0, 0.06, 0.2, 0.6), 0.02);
    if (Mc(e, 1.2, 1.3, Xt, Ya, !0), !a) Wl(e, -1.45, 1.5, Xt);
    else {
      e.add("box", Xt, l(-1.45, 0.06, 1.45, 0, 0.42, 0.34, 0.42), 0.02), e.add("cyl12", Xt, l(-1.45, 0.4, 1.45, 0, 0.26, 2.1, 0.26), 0.02);
      const c = 0.135, d = 0.3, h = 12, u = Math.atan2(d, 2 * Math.PI * c);
      for (let f = 0; f < 6 * h; f++) {
        const m = f * 2 * Math.PI / h;
        e.add("box", "#d9d2c2", l(-1.45 + Math.sin(m) * c, 0.55 + f * d / h, 1.45 + Math.cos(m) * c, m, 2 * Math.PI * c / h * 1.08, 0.035, 0.025, 0, u), 0.02);
      }
      e.add("box", Xt, l(-1.45, 2.5, 1.45, 0, 0.34, 0.07, 0.34), 0.02), e.add("cone7", on, l(-1.45, 2.57, 1.45, 0, 0.16, 0.3, 0.14), 0.03), e.add("ico", on, l(-1.45, 2.93, 1.45, 0, 0.1, 0.11, 0.1), 0.03);
      for (const [f, m, g] of [[-1.42, 1.78, 1], [1.42, 1.78, 1], [0, 2.4, 1.15]])
        e.add("box", Xt, l(f, m - 0.03, -0.2, 0, 0.17 * g, 0.09, 0.17 * g), 0.02), e.add("cone7", on, l(f, m + 0.06, -0.2, 0, 0.14 * g, 0.26 * g, 0.12 * g), 0.03), e.add("ico", on, l(f, m + 0.06 + 0.3 * g, -0.2, 0, 0.08 * g, 0.09 * g, 0.08 * g), 0.03);
    }
  } else {
    e.add("box", mr, l(0, 0.05, -1.15, 0, 3, 1.2, 1)), e.add("box", _o, l(0, 1.12, -1.15, 0, 3.04, 0.13, 1.04), 0.02), e.add("box", qt, l(0, 0.05, -0.64, 0, 0.42, 0.72, 0.03), 0);
    for (const c of [-1, 1]) e.add("box", qt, l(c, 0.55, -0.64, 0, 0.24, 0.3, 0.03), 0);
    for (let c = 0; c < 5; c++) Do(e, -1.3 + c * 0.65, 0.05, -0.32, 1.12, 0.075, "#eadfc6", mr);
    e.add("box", _o, l(0, 1.17, -0.32, 0, 2.86, 0.1, 0.2), 0.02), oo(e, 0, 1.25, -0.95, 1.72, 0.5, 3.15, Math.PI / 2), Mc(e, 1.2, 1.3, Ro, Hs, !0), Wl(e, -1.3, 1.25, Hs), e.add("cyl8", Ro, l(-0.15, 0.06, 0.95, 0, 0.44, 0.28, 0.44), 0.03), e.add("cyl8", "#2c3a40", l(-0.15, 0.3, 0.95, 0, 0.3, 0.05, 0.3), 0);
  }
}
function Vg(e, t) {
  const a = t ? "#f0e9dc" : "#d9bb8c", o = t ? 1 : 0.9, s = 0.8, i = 0.15, r = 0.25, n = t ? "#b8553a" : "#c9925f", c = s + 0.1, d = o + 0.1, h = o - 0.14, u = Math.atan2(d - h, c - r);
  e.add("box", t ? "#c9c0ae" : "#b9a684", l(0, -0.3, 0, 0, s * 2 + 0.04, 0.33, s * 2 + 0.04), 0.02);
  for (const f of [-1, 1])
    e.add("box", a, l(0, 0, f * (s - i / 2), 0, s * 2, o - 0.012, i)), e.add("box", a, l(f * (s - i / 2), 0, 0, 0, i, o - 0.012, s * 2 - i * 2));
  if (t) for (const f of [-1, 1])
    e.add("box", "#a5432f", l(0, 0, f * (s + 3e-3), 0, s * 2 + 0.012, 0.16, 0.02), 0.02), e.add("box", "#a5432f", l(f * (s + 3e-3), 0, 0, 0, 0.02, 0.16, s * 2), 0.02);
  for (const f of [-1, 1])
    e.add("box", n, l(0, 0, f * (r + 0.02), 0, r * 2 + 0.08, h - 0.02, 0.04), 0.03), e.add("box", n, l(f * (r + 0.02), 0, 0, 0, 0.04, h - 0.02, r * 2), 0.03);
  e.add("box", "#d6cbb5", l(0, 0, 0, 0, r * 2, 0.03, r * 2), 0.02), e.add("box", "#b5a991", l(0, 0.03, 0, 0, 0.3, 0.04, 0.3), 0.02), e.add("box", _n, l(0, 0.05, 0, 0, 0.23, 0.03, 0.23), 0.02);
  for (let f = 0; f < 4; f++) {
    const m = f * Math.PI / 2, g = (y, T, z) => {
      const [C, A] = mo(y, z, m);
      return [C, T, A];
    };
    e.poly(js, [g(-c, d, c), g(c, d, c), g(r, h, r), g(-r, h, r)], 0.04);
    for (const y of [-0.66, -0.44, -0.22, 0, 0.22, 0.44, 0.66]) {
      const T = Math.max(Math.abs(y) + 0.03, r), z = (T + c) / 2, C = h + (z - r) * Math.tan(u), [A, S] = mo(y, z, m);
      e.add("box", Fo, l(A, C, S, m, 0.045, 0.03, (c - T) / Math.cos(u), -u), 0.04);
    }
    const [p, v] = mo(0, c, m), [k, M] = mo(0, r, m);
    e.add("box", Fo, l(p, d - 0.07, v, m, c * 2, 0.07, 0.04), 0.02), e.add("box", Fo, l(k, h - 0.06, M, m, r * 2, 0.06, 0.03), 0.02);
  }
  e.add("box", qt, l(0, 0, s + 5e-3, 0, 0.3, t ? 0.66 : 0.6, 0.03), 0);
  for (const f of [-1, 1]) for (const m of [-0.4, 0.35]) e.add("box", qt, l(f * (s + 5e-3), 0.52, m, 0, 0.03, 0.14, 0.12), 0);
  if (t) {
    for (const f of [-1, 1]) e.add("box", Wo, l(f * 0.2, 0, s + 0.02, 0, 0.07, 0.72, 0.05), 0.02);
    e.add("prism", _o, l(0, 0.72, s + 0.03, 0, 0.52, 0.14, 0.06), 0.02), e.add("box", "#9a8f7c", l(-0.5, 0, s + 0.09, 0, 0.36, 0.15, 0.12), 0.03), e.add("cyl8", _o, l(0.52, 0, s + 0.1, 0, 0.16, 0.13, 0.16), 0.03), e.add("cone7", "#4f7a3a", l(0.52, 0.12, s + 0.1, 0, 0.17, 0.42, 0.17), 0.05);
  } else Gu(e, 0.55, s + 0.11, 1.15, "#a35f3b");
}
function Kg(e, t) {
  const a = t ? "#ded3bf" : "#c8b590", o = t ? "#a9553b" : "#ae9870";
  e.add("box", o, l(0, -0.28, -0.38, 0, 1.86, 0.4, 0.96), 0.02), e.add("box", a, l(0, 0.1, -0.38, 0, 1.76, 0.9, 0.88));
  for (const s of [-0.86, -0.29, 0.29, 0.86]) e.add("box", o, l(s, 0.1, 0.07, 0, 0.12, 0.9, 0.06), 0.03);
  for (const s of [-0.575, 0.575]) e.add("box", qt, l(s, 0.6, 0.065, 0, 0.09, 0.26, 0.03), 0);
  for (const s of [-1, 1]) for (const i of [-0.62, -0.14]) e.add("box", qt, l(s * 0.885, 0.6, i, 0, 0.03, 0.26, 0.09), 0);
  e.add("box", qt, l(0, 0.1, 0.065, 0, 0.34, 0.56, 0.03), 0), e.add("box", o, l(0, 0.66, 0.075, 0, 0.46, 0.08, 0.05), 0.02), oo(e, 0, 1, -0.38, 1.12, 0.42, 1.96, Math.PI / 2);
  for (const [s, i, r] of [[0.42, 0.45, 1], [0.62, 0.38, 1.05], [0.78, 0.6, 0.95], [0.55, 0.72, 1]]) Gu(e, s, i, r);
  for (const [s, i, r] of [[-0.75, 0.42, 0.3], [-0.45, 0.45, -0.2], [-0.62, 0.72, 0.9]]) Ul(e, s, 0, i, r);
  Ul(e, -0.6, 0.22, 0.5, 0.5, 0.9), e.add("box", Ht, l(-0.05, 0, 0.62, 0.2, 0.3, 0.26, 0.3), 0.05);
}
function Xg(e) {
  e.add("box", Qi, l(0, -0.3, -0.82, 0, 2.2, 0.52, 0.98), 0.02), e.add("box", mr, l(0, 0.2, -0.82, 0, 2.1, 0.85, 0.86));
  for (const t of [-0.55, 0.55]) e.add("box", qt, l(t, 0.2, -0.385, 0, 0.3, 0.6, 0.03), 0);
  for (const t of [-0.9, 0, 0.9]) e.add("box", qt, l(t, 0.62, -0.385, 0, 0.15, 0.15, 0.03), 0);
  oo(e, 0, 1.05, -0.82, 1.12, 0.46, 2.3, Math.PI / 2);
  for (const t of [0.2, 1]) e.add("box", Qe, l(t, 0, 0.5, 0, 0.07, 0.9, 0.07));
  e.add("box", Qe, l(0.6, 0.82, 0.5, 0, 0.9, 0.06, 0.06));
  for (let t = 0; t < 5; t++) {
    const a = 0.3 + t * 0.15;
    e.add("cyl5", "#8a6a48", l(a, 0, 0.66, 0, 0.035, 1.4, 0.035, -0.12), 0.05), e.add("cone4", Ca, l(a, 1.39, 0.49, 0, 0.07, 0.18, 0.07, -0.12), 0.03);
  }
  for (const [t, a, o] of [[0.35, 0.78, 0.1], [0.85, 0.8, -0.15]]) e.add("cyl8", Ca, l(t, 0.26, a, o, 0.5, 0.04, 0.5, Math.PI / 2 - 0.2), 0.03);
  e.add("cyl5", Qe, l(-0.85, 0, 0.55, 0, 0.17, 1.1, 0.17));
  for (const t of [-1, 1]) e.add("box", Qe, l(-0.3 + t * 0.16, 0, 0.75, 0, 0.05, 0.62, 0.05, 0, t * 0.12));
  e.add("cyl8", "#d6b85a", l(-0.3, 0.6, 0.72, 0, 0.56, 0.09, 0.56, Math.PI / 2), 0.04), e.add("cyl8", "#b5523b", l(-0.3, 0.6, 0.81, 0, 0.32, 0.012, 0.32, Math.PI / 2), 0.02), e.add("cyl8", "#efe6cf", l(-0.3, 0.6, 0.822, 0, 0.13, 0.012, 0.13, Math.PI / 2), 0.02);
}
const ju = 0.3;
function Yg(e) {
  const t = "#7d6549", a = "#8f6e4a", o = "#a7845c";
  for (let i = 0; i < 4; i++) {
    const r = i * Math.PI / 2, n = i === 0, c = (d, h) => mo(d, h, r);
    {
      const [d, h] = c(0, 1.36);
      e.add("box", t, l(d, -0.3, h, r, 1.36 * 2 + 0.28, 0.48, 0.3), 0.04);
    }
    for (const [d, h] of n ? [[-1.36, -0.34], [0.34, 1.36]] : [[-1.36, 1.36]]) {
      const [u, f] = c((d + h) / 2, 1.36);
      e.add("box", "#5e4632", l(u, 0.1, f, r, h - d, 0.42, 0.05), 0.03);
      const m = Math.max(1, Math.round((h - d) / 0.27));
      for (let g = 0; g <= m; g++) {
        const [p, v] = c(d + (h - d) * g / m, 1.4000000000000001);
        e.add("box", g % 2 ? a : o, l(p, 0.1, v, r, 0.1, 0.5, 0.1), 0.06), e.add("cone4", o, l(p, 0.6, v, r + Math.PI / 4, 0.14, 0.13, 0.14), 0.05);
      }
    }
  }
  for (const i of [-1, 1]) e.add("box", Qe, l(i * 0.36, 0, 1.36 + 0.04, 0, 0.13, 0.98, 0.13));
  e.add("box", Qe, l(0, 0.86, 1.36 + 0.04, 0, 0.86, 0.09, 0.11));
  for (const [i, r] of [[-0.72, -0.66], [0, -0.66], [0.72, -0.66], [-0.72, 0.32], [0.72, 0.32]])
    e.add("prism", "#b8946a", l(i, 0, r, 0, 0.56, 0.5, 0.72), 0.06), e.add("prism", "#6d5139", l(i, 0, r + 0.365, 0, 0.26, 0.27, 0.02), 0.02), e.add("cyl5", Qe, l(i, 0, r + 0.37, 0, 0.03, 0.56, 0.03), 0.03);
  e.add("box", "#9a948a", l(0, 0, ju, 0, 0.26, 0.14, 0.26), 0.03);
}
function Jg(e, t, a = !1) {
  const o = a ? "#e7e1d4" : t ? Wo : Ro, s = t ? Xt : Hs, i = a ? Xt : t ? Ii : "#e9dcc1", r = t ? Xt : "#efe5cf", n = t ? Xt : mr, c = t ? Wo : _o, d = 0.6, h = 1.15, u = -1.3, f = 0.62, m = t ? 1.25 : 1.15, g = d + m;
  e.add("box", s, l(0, -0.3, (u + f) / 2, 0, h * 2 + 0.08, 0.38, f - u + 0.08), 0.02), e.add("box", o, l(0, 0, (u + f) / 2, 0, h * 2, d - 0.08, f - u)), e.add("box", s, l(0, d - 0.08, (u + f) / 2, 0, h * 2 + 0.06, 0.08, f - u + 0.06), 0.02);
  for (let P = 1; P <= 4; P++) e.add("box", s, l(0, -0.12, f + (5 - P) * 0.085 - 0.01, 0, (t ? 1.5 : 1.24) - P * 0.012, 0.12 + P * 0.15, (5 - P) * 0.17 + 0.02), 0.03);
  const p = t ? 0.92 : 0.98, v = u + 0.08, k = t ? -0.3 : -0.25;
  if (e.add("box", i, l(0, d, (v + k) / 2, 0, p * 2, m, k - v)), t) e.add("box", Ca, l(0, d, k + 5e-3, 0, 0.42, 0.82, 0.03), 0.02);
  else for (const P of [-0.6, 0, 0.6])
    e.add("box", qt, l(P, d, k + 5e-3, 0, P ? 0.3 : 0.4, P ? 0.62 : 0.76, 0.03), 0), e.add("box", _o, l(P, d + (P ? 0.62 : 0.76), k + 0.01, 0, (P ? 0.3 : 0.4) + 0.1, 0.07, 0.04), 0.02);
  const M = t ? [-1, -0.6, -0.2, 0.2, 0.6, 1] : [-0.95, -0.34, 0.34, 0.95], y = 0.48;
  for (const P of M) Do(e, P, d, y, m, t ? 0.068 : 0.085, r, n, t);
  for (const P of t ? [-1, 1] : [-0.95, -0.34, 0.34, 0.95]) Do(e, P, d, 0.02, m, t ? 0.068 : 0.085, r, n, t);
  if (t) for (const P of [-1, 1]) for (const E of [-1.05, -0.65]) Do(e, P * (p + 0.03), d, E, m, 0.06, r, n, !0);
  e.add("box", c, l(0, g, (u + f) / 2 - 0.02, 0, h * 2 - 0.04, 0.15, f - u - 0.04), 0.02), e.add("box", t ? "#cfc7b6" : mr, l(0, g + 0.04, f - 0.04, 0, h * 2 - 0.02, 0.07, 0.03), 0.02);
  const T = 2.4, z = t ? 0.62 : 0.46, C = f - u + (t ? 0.12 : 0.36), A = (u + f) / 2 + (t ? 0.04 : 0.16), S = g + 0.15;
  oo(e, 0, S, A, T, z, C, 0), ud(e, 0, S, A, T, z, C, 0, t ? Ii : _o);
  const $ = A + C / 2 + 0.03;
  if (t) {
    e.add("cone4", "#d9b04a", l(0, S + z - 0.02, $ - 0.02, Math.PI / 4, 0.16, 0.24, 0.05), 0.03);
    for (const P of [-1, 1]) e.add("cone4", "#d9b04a", l(P * (T / 2 - 0.08), S, $ - 0.02, Math.PI / 4, 0.1, 0.16, 0.04), 0.03);
  } else
    for (const [P, E] of [[$ - 0.2, 1.15], [A - 0.15, 1], [A - C / 2 + 0.25, 1]]) {
      const O = S + z - 0.03, I = "#b5653c";
      e.add("box", Fo, l(0, O, P, 0, 0.16 * E, 0.05, 0.14 * E), 0.03), e.add("cone7", I, l(0, O + 0.05, P, 0, 0.15 * E, 0.24 * E, 0.13 * E), 0.05), e.add("box", I, l(0, O + 0.2 * E, P, 0, 0.09 * E, 0.11 * E, 0.07 * E), 0.05), e.add("ico", "#c27a4c", l(0, O + 0.35 * E, P, 0, 0.075 * E, 0.085 * E, 0.075 * E), 0.05);
    }
  Mc(e, 0.95, 1.08, o, s);
}
function Zg(e) {
  const t = "#aea595", a = "#9c9384";
  e.add("box", a, l(0, -0.25, -0.3, 0, 1.84, 0.31, 1.3), 0.02), e.add("box", t, l(0, 0.06, -0.75, 0, 1.7, 1.06, 0.2));
  for (const o of [-1, 1]) e.add("box", t, l(o * 0.79, 0.06, -0.3, 0, 0.12, 1.06, 1.1));
  for (let o = 0; o < 3; o++) e.add("box", a, l(0, 0.3 + o * 0.3, -0.64, 0, 1.6, 0.025, 0.02), 0);
  oo(e, 0, 1.12, -0.3, 1.24, 0.42, 1.84, Math.PI / 2), e.add("cyl8", "#8f5236", l(-0.42, 0.06, -0.38, 0, 0.7, 0.14, 0.7), 0.03), e.add("hemi", "#a5603f", l(-0.42, 0.2, -0.38, 0, 0.66, 0.6, 0.66), 0.04), e.add("box", "#2b1d16", l(-0.42, 0.22, -0.05, 0, 0.22, 0.18, 0.03), 0), e.add("cyl5", "#8f5236", l(-0.5, 0.45, -0.52, 0, 0.17, 1.35, 0.17), 0.03), e.add("box", a, l(0.18, 0.06, -0.2, 0.3, 0.24, 0.3, 0.22), 0.03), e.add("box", jl, l(0.18, 0.36, -0.2, 0.3, 0.32, 0.07, 0.14), 0.02), e.add("cyl5", Qe, l(0.3, 0.43, -0.12, 0.3, 0.03, 0.22, 0.03, Math.PI / 2 - 0.1), 0.02), e.add("box", jl, l(0.29, 0.4, -0.12, 0.3, 0.06, 0.06, 0.1), 0.02), e.add("box", Ht, l(0.38, 0.4, 0.5, 0, 0.74, 0.05, 0.36), 0.03);
  for (const [o, s] of [[-0.3, -0.13], [0.3, -0.13], [-0.3, 0.13], [0.3, 0.13]]) e.add("box", Qe, l(0.38 + o, 0, 0.5 + s, 0, 0.05, 0.4, 0.05), 0.03);
  for (const [o, s, i] of [[-0.22, -0.06, 3], [-0.08, 0.07, 4], [0.05, -0.07, 2], [0.18, 0.05, 3], [0.28, -0.07, 2]]) for (let r = 0; r < i; r++) e.add("cyl8", r % 2 ? "#c5cbd2" : Gl, l(0.38 + o + r % 2 * 8e-3, 0.45 + r * 0.03, 0.5 + s - r % 3 * 6e-3, r, 0.1, 0.03, 0.1), 0.02);
  e.add("ico", "#a0825a", l(0.62, 0.52, 0.56, 0, 0.12, 0.13, 0.11), 0.05), e.add("box", "#6b4a2f", l(-0.5, 0.06, 0.48, 0.15, 0.4, 0.26, 0.26), 0.04);
  for (let o = 0; o < 3; o++) e.add("box", Gl, l(-0.58 + o * 0.08, 0.32, 0.48, 0.15, 0.06, 0.05, 0.18), 0.03);
  for (const [o, s] of [[0, -0.05], [0.1, 0.07], [-0.06, 0.1]]) e.add("dode", "#c9ccd2", l(-0.05 + o, 0.1, 0.15 + s, o * 9, 0.14, 0.1, 0.13), 0.08);
}
function Qg(e) {
  const t = "#bdb29c", a = "#aa9f88", s = [-1.05, -0.25, 0.55];
  for (const i of s) e.addGeo(d0(0.8, 1.85, 0.26, 1.02), i === -0.25 ? a : t, l(i, 0, 0, 0, 1, 1, 0.44), 0.04);
  for (const i of [-1.45, -0.65, 0.15, 0.95]) e.add("box", a, l(i, -0.4, 0, 0, 0.3, 0.45, 0.5), 0.03);
  for (const i of [-1.45, -0.65, 0.15]) e.add("box", a, l(i === -1.45 ? -1.41 : i, 1, 0, 0, i === -1.45 ? 0.1 : 0.36, 0.06, 0.48), 0.02);
  for (const i of [-1, 1]) e.add("box", a, l(-0.27, 1.56, i * 0.215, 0, 2.44, 0.05, 0.04), 0.02);
  e.add("box", a, l(-0.27, 1.85, 0, 0, 2.44, 0.1, 0.5), 0.02);
  for (const i of [-1, 1]) e.add("box", t, l(-0.27, 1.85 + 0.1, i * 0.2, 0, 2.44, 0.16, 0.1), 0.03);
  e.add("box", _n, l(-0.28, 1.85 + 0.1, 0, 0, 2.42, 0.1, 0.3), 0.03), e.add("box", "#7fc3dc", l(-0.28, 1.85 + 0.2, 0, 0, 2.38, 5e-3, 0.12), 0.02), e.add("box", t, l(1.2, -0.3, 0, 0, 0.56, 1.85 + 0.62, 0.9)), e.add("box", a, l(1.2, 1.85 + 0.32, 0, 0, 0.64, 0.07, 0.98), 0.02), e.add("cone4", js, l(1.2, 1.85 + 0.39, 0, Math.PI / 4, 0.92, 0.38, 1.3), 0.03), e.add("box", Ca, l(1.2, 0.86, 0.47, 0, 0.08, 0.06, 0.12), 0.02), e.add("box", "#a9dcec", l(1.2, 0.26, 0.55, 0, 0.05, 0.62, 0.05), 0.02), e.add("box", a, l(1.1, 0, 0.84, 0, 0.62, 0.28, 0.62), 0.03), e.add("box", _n, l(1.1, 0.22, 0.84, 0, 0.5, 0.07, 0.5), 0.02);
}
function e3(e) {
  const t = Ii, a = Wo, o = 1.12, s = -1.15, i = 0.72, r = 0.6, n = 2, c = 1.3;
  e.add("box", Ns, l(0, -0.3, 0, 0, 2.86, 0.44, 2.86), 0.02), e.add("box", Ya, l(0, 0.1, 0.04, 0, 2.6, 0.04, 2.6), 0.02), e.add("box", t, l(0, 0.14, (s + i) / 2, 0, r * 2, n - 0.14, i - s));
  for (const h of [-1, 1]) e.add("box", a, l(h * (r + 0.21), 0.14, (s + i) / 2, 0, 0.42, c - 0.14, i - s));
  for (const h of [-1, 1]) for (let u = 0; u < 5; u++) e.add("box", qt, l(h * (r + 5e-3), 1.5, s + 0.2 + u * 0.37, 0, 0.03, 0.28, 0.15), 0);
  e.add("box", qt, l(0, 0.14, i + 5e-3, 0, 0.36, 0.76, 0.03), 0);
  for (const h of [-1, 1]) e.add("box", qt, l(h * 0.82, 0.14, i + 5e-3, 0, 0.22, 0.52, 0.03), 0);
  for (const h of [-o, -0.56, 0, 0.56, o]) Do(e, h, 0.14, o, c - 0.14, 0.058, Xt);
  for (const h of [-1, 1]) for (const u of [-1, -0.42, 0.16, 0.62]) Do(e, h * o, 0.14, u, c - 0.14, 0.058, Xt);
  e.add("box", a, l(0, c, o, 0, o * 2 + 0.14, 0.1, 0.14), 0.02);
  for (const h of [-1, 1]) e.add("box", a, l(h * o, c, (s + o) / 2 - 0.05, 0, 0.14, 0.1, o - s + 0.1), 0.02);
  const d = (h, u, f, m, g, p) => {
    const v = Math.hypot(f - h, u - m), k = Math.atan2(u - m, Math.abs(f - h)), M = Math.sign(f - h);
    e.add("box", js, l((h + f) / 2, (u + m) / 2 - 0.02, (g + p) / 2, 0, v, 0.05, p - g, 0, -M * k), 0.03);
    for (let y = 0; y < Math.round((p - g) / 0.2); y++) e.add("box", Fo, l((h + f) / 2, (u + m) / 2 + 0.03, g + (y + 0.5) * 0.2, 0, v, 0.03, 0.045, 0, -M * k), 0.04);
  };
  for (const h of [-1, 1]) d(h * r, 1.58, h * (o + 0.1), c + 0.08, s - 0.06, o + 0.08);
  {
    const h = o - i + 0.16, u = Math.atan2(0.14, h), f = (i + o) / 2 + 0.04;
    e.add("box", js, l(0, c + 0.09, f, 0, r * 2 + 0.02, 0.05, h, u), 0.03);
    for (let m = 0; m < 6; m++) e.add("box", Fo, l(-r + (m + 0.5) * r / 3, c + 0.135, f, 0, 0.045, 0.03, h, u), 0.04);
  }
  oo(e, 0, n, (s + i) / 2, r * 2 + 0.24, 0.42, i - s + 0.14, 0), ud(e, 0, n, (s + i) / 2, r * 2 + 0.24, 0.42, i - s + 0.14, 0, a);
}
const fd = 0.37, rs = 1.62;
function Hu(e, t) {
  const a = new io(to(311 + e)), o = fd, s = 0.016, i = 4, r = 0.36, n = -0.35, c = t ? t.blocos : [Ro, _g, Hs, Ro], d = t ? t.juntas : Dg, h = t ? t.capa : Hs, u = e & 2 ? -0.5 : -o, f = e & 1 ? 0.5 : o, m = e & 8 ? -0.5 : -o, g = e & 4 ? 0.5 : o, p = (e & 3) !== 0, v = (e & 12) !== 0, k = (z, C, A) => {
    const $ = C + (C > -0.499 ? 0.012 : 0), P = A - (A < 0.499 ? 0.012 : 0), E = P - $, O = ($ + P) / 2;
    a.add("box", d, z === "x" ? l(O, n, 0, 0, E, rs - n - 0.1, o * 2 - 0.012 * 2) : l(0, n, O, 0, o * 2 - 0.012 * 2, rs - n - 0.1, E), 0);
  }, M = (z, C, A, S, $, P, E) => {
    const O = A - C, I = (C + A) / 2;
    O < 0.02 || a.add("box", P, z === "x" ? l(I, S, 0, 0, O, $ - S, o * 2) : l(0, S, I, 0, o * 2, $ - S, O), E);
  };
  (p || !v) && k("x", u, f), v && k("z", m, g);
  for (let z = 0; z < i; z++) {
    const C = z === 0 ? n : z * r + s / 2, A = (z + 1) * r - s / 2, S = z % 2 === 1, $ = p && v ? S ? "z" : "x" : v ? "z" : "x", P = (E, O, I, q, R) => {
      const Z = S ? 0.25 : 0, ee = [];
      for (let se = -1 + Z; se <= 1; se += 0.5) se > O + 0.05 && se < I - 0.05 && ee.push(se);
      const U = [O, ...ee, I];
      for (let se = 0; se + 1 < U.length; se++) {
        const w = U[se] + (se > 0 || q || !S && Math.abs(U[se] + 0.5) < 1e-6 ? s / 2 : 0), B = U[se + 1] - (se + 2 < U.length || R || !S && Math.abs(U[se + 1] - 0.5) < 1e-6 ? s / 2 : 0), W = Math.abs(w + 0.5) < 0.01 || Math.abs(B - 0.5) < 0.01;
        M(E, w, B, C, A, W ? c[z] : c[(z + se + (E === "z" ? 1 : 0)) % 4], W ? 0 : 0.05);
      }
    };
    $ === "x" ? (P("x", u, f, !1, !1), v && (g > o && P("z", o + s / 2, g, !0, !1), m < -o && P("z", m, -o - s / 2, !1, !0))) : (P("z", m, g, !1, !1), p && (f > o && P("x", o + s / 2, f, !0, !1), u < -o && P("x", u, -o - s / 2, !1, !0)));
  }
  const y = i * r, T = (z, C, A) => {
    const S = A - C + (C > -0.5 ? 0.03 : 0) + (A < 0.5 ? 0.03 : 0), $ = (C + A) / 2 + (C > -0.5 ? -0.015 : 0) + (A < 0.5 ? 0.015 : 0);
    a.add("box", h, z === "x" ? l($, y, 0, 0, S, rs - y, o * 2 + 0.06) : l(0, y + (p ? 2e-3 : 0), $, 0, o * 2 + 0.06, rs - y, S), 0);
  };
  return (p || !v) && T("x", u, f), v && T("z", m, g), a.build();
}
function t3(e) {
  const t = "tufa-previa/" + (e & 15);
  let a = ts.get(t);
  if (a) return a;
  const o = new io(to(5)), s = fd, i = e & 2 ? -0.5 : -s, r = e & 1 ? 0.5 : s, n = e & 8 ? -0.5 : -s, c = e & 4 ? 0.5 : s, d = (e & 3) !== 0, h = (e & 12) !== 0, u = rs - 0.18;
  return (d || !h) && o.add("box", Ro, l((i + r) / 2, -0.1, 0, 0, r - i, u + 0.1, s * 2), 0), h && (c > s && o.add("box", Ro, l(0, -0.1, (s + c) / 2, 0, s * 2, u + 0.1, c - s), 0), n < -s && o.add("box", Ro, l(0, -0.1, (n - s) / 2, 0, s * 2, u + 0.1, -s - n), 0), d || o.add("box", Ro, l(0, -0.1, 0, 0, s * 2, u + 0.1, s * 2), 0)), (d || !h) && o.add("box", Hs, l((i + r) / 2, u, 0, 0, r - i, 0.18, s * 2 + 0.06), 0), h && o.add("box", Hs, l(0, u + 2e-3, (n + c) / 2, 0, s * 2 + 0.06, 0.18, c - n), 0), a = o.build(), ts.set(t, a), a;
}
const Uu = "#b8663f", a3 = "#a3573a", on = "#d9b04a";
function o3(e) {
  e.add("box", Ns, l(0, -0.3, 0, 0, 2.9, 0.42, 2.9), 0.02), e.add("box", Ya, l(0, 0.1, 0, 0, 2.7, 0.04, 2.7), 0.02), e.add("box", Uu, l(0, 0.14, -0.6, 0, 1.5, 1.05, 1.3));
  for (const t of [-1, 1])
    e.add("box", a3, l(t * 1, 0.14, -0.6, 0, 0.6, 0.75, 1.3)), e.add("box", js, l(t * 1, 0.89, -0.6, 0, 0.66, 0.06, 1.36), 0.03);
  for (const t of [-1, 1]) for (const a of [-1, -0.6, -0.2]) e.add("box", qt, l(t * 1.305, 0.35, a, 0, 0.03, 0.3, 0.16), 0);
  e.add("box", Wo, l(0, 1.19, -0.6, 0, 1.56, 0.08, 1.36), 0.02), e.add("cyl12", Wo, l(0, 1.27, -0.6, 0, 1.2, 0.16, 1.2), 0.02), e.add("hemi", Ii, l(0, 1.43, -0.6, 0, 1.16, 0.62, 1.16), 0.03), e.add("cyl8", Ca, l(0, 1.7, -0.6, 0, 0.18, 0.06, 0.18), 0.02);
  for (const t of [-0.45, 0, 0.45])
    e.addGeo(d0(0.36, 0.62, 0.11, 0.3), Ya, l(t, 0.14, 0.06, 0, 1, 1, 0.04), 0.02), e.add("box", qt, l(t, 0.14, 0.06, 0, 0.22, 0.3, 0.02), 0), e.add("cyl12", qt, l(t, 0.44, 0.05, 0, 0.22, 0.02, 0.22, Math.PI / 2), 0);
  e.add("box", Xt, l(0, 0.96, 0.06, 0, 1.52, 0.07, 0.05), 0.02), e.add("box", Xt, l(0, 0.12, 0.85, 0, 2.2, 0.1, 0.95), 0.02), e.add("box", _n, l(0, 0.17, 0.85, 0, 1.96, 0.06, 0.72), 0.02), e.add("box", "#7fc3dc", l(0.25, 0.235, 0.8, 0, 0.9, 5e-3, 0.18), 0.02);
  for (const t of [-1, 1]) for (const a of [0.45, 0.85, 1.25]) Do(e, t * 1.25, 0.14, a, 0.7, 0.05, Xt, Xt, !0);
  for (const t of [-1, 1]) e.add("box", Ya, l(t * 1.25, 0.84, 0.85, 0, 0.12, 0.06, 0.98), 0.02);
}
function s3(e) {
  const s = [0.66, 0.62, 0.58], i = [Ya, "#d8d1bf", Ya];
  e.add("cyl12", Ns, l(0, -0.35, 0, 0, 2.3 * 2.16, 0.45, 1.95 * 2.2), 0.02);
  const r = (n, c) => [Math.cos(n) * 2.3 * c, Math.sin(n) * 1.95 * c];
  for (let n = 0; n < 26; n++) {
    const c = (n + 0.5) / 26 * ct, [d, h] = r(c, 1), [u, f] = r(n / 26 * ct, 1), [m, g] = r((n + 1) / 26 * ct, 1), p = Math.hypot(m - u, g - f) + 0.03, v = -Math.atan2(g - f, m - u);
    let k = 0.08;
    s.forEach((M, y) => {
      e.addGeo(d0(p, M, p * 0.28, M * 0.45), i[y], l(d, k, h, v, 1, 1, 0.22), 0.03), e.add("box", Ns, l(d, k + M - 0.03, h, v, p, 0.05, 0.27), 0.02), k += M;
    }), e.add("box", "#d8d1bf", l(d, k, h, v, p, 0.34, 0.2), 0.03), n % 2 === 0 && e.add("box", qt, l(d * 1.005, k + 0.12, h * 1.005, v, 0.12, 0.1, 0.21), 0);
    for (const [M, y] of [[0.86, 1.45], [0.74, 1.05], [0.62, 0.66]]) {
      const [T, z] = r(c, M), C = p * M + 0.03;
      e.add("box", M > 0.8 ? Wo : M > 0.7 ? "#d3cab6" : Wo, l(T, 0.08, z, v, C, y, 0.42), 0.03);
    }
  }
  e.add("cyl12", "#d8c08a", l(0, 0.06, 0, 0, 2.3 * 1.08, 0.1, 1.95 * 1.08), 0.04), e.add("cyl12", "#b9a684", l(0, 0.06, 0, 0, 2.3 * 1.12, 0.2, 1.95 * 1.12), 0.02), e.add("cyl12", "#d8c08a", l(0, 0.07, 0, 0, 2.3 * 1.06, 0.2, 1.95 * 1.06), 0.03);
  for (let n = 0; n < 26; n += 2) {
    const [c, d] = r((n + 0.5) / 26 * ct, 1);
    e.add("cyl5", Qe, l(c, 2.2, d, 0, 0.035, 0.36, 0.035), 0);
  }
}
function i3(e) {
  const t = Uu, a = "#c98a5e", o = 0.62, s = 0.52;
  e.add("box", "#9a8f7c", l(0, -0.3, -0.06, 0, 1.78, 0.32, 1.58), 0.02), e.add("box", t, l(0, 0, -0.06, 0, 1.7, o + s * 2, 1.5)), e.add("box", a, l(0, o - 0.04, -0.06, 0, 1.74, 0.06, 1.54), 0.02), e.add("box", a, l(0, o + s - 0.04, -0.06, 0, 1.74, 0.06, 1.54), 0.02);
  for (const i of [-0.52, 0, 0.52])
    e.addGeo(d0(0.36, 0.5, 0.13, 0.28), a, l(i, 0, 0.7, 0, 1, 1, 0.03), 0.03), e.add("box", qt, l(i, 0, 0.7, 0, 0.26, 0.28, 0.02), 0), e.add("cyl12", qt, l(i, 0.28, 0.69, 0, 0.26, 0.02, 0.26, Math.PI / 2), 0);
  for (const i of [o + 0.17, o + s + 0.15]) {
    for (const r of [-0.55, -0.18, 0.18, 0.55]) e.add("box", qt, l(r, i, 0.695, 0, 0.13, 0.18, 0.03), 0);
    for (const r of [-1, 1]) for (const n of [-0.5, 0, 0.45]) e.add("box", qt, l(r * 0.855, i, n, 0, 0.03, 0.18, 0.13), 0);
  }
  e.add("box", Ht, l(0, o + 0.02, 0.8, 0, 1.3, 0.05, 0.22), 0.03), e.add("box", Qe, l(0, o + 0.07, 0.9, 0, 1.3, 0.18, 0.03), 0.03);
  for (const i of [-0.45, 0.1, 0.5])
    e.add("cyl8", _o, l(i, o + 0.07, 0.8, 0, 0.1, 0.08, 0.1), 0.03), e.add("ico", "#4f7a3a", l(i, o + 0.2, 0.8, 0, 0.14, 0.21, 0.14), 0.05);
  oo(e, 0, o + s * 2, -0.06, 1.86, 0.42, 1.66, 0);
}
function r3(e, t, a) {
  const o = new io(a), s = t;
  switch (e) {
    case "center":
      if (s >= 3) Wg(o, s >= 4, s >= 5);
      else if (s === 0)
        en(o, 0, 0, 1), [0.4, 1.5, 2.6, 3.6, 4.7, 5.6].forEach((i, r) => Qr(o, Math.cos(i) * 1.45, Math.sin(i) * 1.45, 0.48, 1.25 + r % 2 * 0.2, [_0, "#8d6a46", "#b58a5d"][r % 3], a));
      else if (s === 1)
        tn(o, 0, -0.4, 2.2, 3.2, 1.3, 1.5, Jr, bs, Math.PI / 2), en(o, 1.2, 1.3, 0.6), o.add("cyl8", "#a0654a", l(-1.3, 0, 1.3, 0, 0.5, 0.55, 0.5));
      else {
        _l(o, 0, -0.45, 1.5, 1.02, 1.3, 1.75, Jr, bs);
        for (const i of [-1, 1])
          o.add("cyl5", Qe, l(i * 0.55, 0, 0.95, 0, 0.12, 1.45, 0.12)), o.add("cyl8", Ca, l(i * 0.55, 0.95, 1.02, 0, 0.36, 0.05, 0.36, Math.PI / 2));
        o.add("box", Ht, l(0, 1.42, 0.85, 0, 1.4, 0.1, 0.36)), en(o, 1.2, 1.3, 0.6), o.add("cyl8", "#a0654a", l(-1.3, 0, 1.3, 0, 0.5, 0.55, 0.5)), o.add("cyl8", "#8a5a40", l(-1, 0, 1.55, 0, 0.32, 0.38, 0.32));
      }
      break;
    case "house":
      s >= 5 ? i3(o) : s >= 3 ? Vg(o, s >= 4) : s === 0 ? (Qr(o, 0, 0, 0.8, 1.5, _0, a), o.add("box", "#9a7148", l(0.6, 0, 0.6, 0.4, 0.3, 0.4, 0.03))) : s === 1 ? tn(o, 0, 0, 1.3, 1.6, 1, 0.95, Jr, ai, a() < 0.5 ? 0 : Math.PI / 2) : (_l(o, 0, -0.08, 0.66, 0.5, 0.85, 1, Fl, ai), o.add("cyl8", "#a0654a", l(0.62, 0, 0.62, 0, 0.26, 0.32, 0.26)));
      break;
    case "depot":
      if (s >= 3) Kg(o, s >= 4);
      else if (s === 0) {
        for (let i = 0; i < 6; i++) o.add("cyl5", "#5e4431", l(-0.3, 0.1 + i % 3 * 0.18, -0.35 + Math.floor(i / 3) * 0.18 + i % 3 * 0.05, 0.2, 0.17, 1.2, 0.17, Math.PI / 2, 0));
        o.add("prism", _0, l(0.35, 0, 0.3, 0.3, 1, 0.8, 1.1)), o.add("cyl8", "#b48a5c", l(0.55, 0, -0.5, 0, 0.3, 0.3, 0.3));
      } else if (s === 1) {
        for (const [i, r] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) o.add("cyl5", Qe, l(i, 0, r, 0, 0.13, 0.6, 0.13));
        o.add("cyl8", Jr, l(0, 0.6, 0, 0, 1.3, 0.8, 1.3)), o.add("cone7", bs, l(0, 1.38, 0, 0, 1.8, 0.9, 1.8));
      } else {
        for (const [i, r] of [[-0.5, -0.55], [0.5, -0.55], [-0.5, 0.1], [0.5, 0.1]]) o.add("cyl5", Qe, l(i, 0, r, 0, 0.12, 0.5, 0.12));
        o.add("box", Ht, l(0, 0.5, -0.22, 0, 1.25, 0.75, 0.9)), o.add("prism", bs, l(0, 1.22, -0.22, Math.PI / 2, 1.2, 0.6, 1.6)), o.add("cyl8", "#a0654a", l(-0.55, 0, 0.62, 0, 0.3, 0.42, 0.3)), o.add("cyl8", "#8a5a40", l(-0.22, 0, 0.7, 0, 0.26, 0.36, 0.26));
        for (let i = 0; i < 3; i++) o.add("box", Ca, l(0.42, i * 0.07, 0.62 + i % 2 * 0.03, i % 2 ? 0.2 : -0.1, 0.36, 0.07, 0.12));
      }
      break;
    case "military":
      if (s >= 4) Yg(o);
      else if (s === 3) Xg(o);
      else if (s === 0) {
        Ll(o, 1.15, 10, 0.32), Qr(o, -0.55, -0.5, 0.5, 1.2, "#8d6a46", a);
        for (let i = 0; i < 4; i++) o.add("cyl5", "#8a6a48", l(0.6 + i * 0.12, 0, 0.55, 0, 0.04, 1.3, 0.04, 0.12));
        o.add("cyl5", Qe, l(0.5, 0, -0.6, 0, 0.12, 0.9, 0.12));
      } else if (s === 1) {
        tn(o, -0.3, -0.2, 1.8, 2.2, 1.2, 1.2, "#c4a77c", ai, 0);
        for (let i = 0; i < 7; i++) o.add("cyl5", Ht, l(-1.3 + i * 0.4, 0, 1.25, 0, 0.14, 0.9 + i % 2 * 0.15, 0.14));
        for (let i = 0; i < 3; i++) o.add("cyl5", "#8a6a48", l(1, 0, -0.6 + i * 0.25, 0, 0.04, 1.3, 0.04, 0, 0.1));
      } else {
        o.add("box", Qi, l(-0.15, 0, -0.45, 0, 2.6, 0.25, 1.35)), tn(o, -0.15, -0.45, 1.25, 2.5, 0.85, 0.85, "#9c7a52", ai, Math.PI / 2, 0.25), o.add("box", Qe, l(0.9, 0, 0.75, 0, 0.9, 0.08, 0.1));
        for (let i = 0; i < 4; i++) o.add("cyl5", "#8a6a48", l(0.6 + i * 0.2, 0, 0.72, 0, 0.04, 1.35, 0.04, -0.12));
        o.add("cyl5", Qe, l(-0.9, 0, 0.8, 0, 0.1, 1.2, 0.1)), o.add("box", Qe, l(-0.9, 0.85, 0.8, 0, 0.6, 0.08, 0.08)), o.add("cyl8", Ca, l(-0.9, 0.62, 0.87, 0, 0.42, 0.05, 0.42, Math.PI / 2));
      }
      break;
    case "farm":
      o.add("box", "#7d5f3e", l(0, -0.02, 0, 0, 3, 0.08, 3), 0.02);
      for (let i = 0; i < 4; i++) o.add("box", "#6b4f33", l(0, 0.03, -1.12 + i * 0.75, 0, 2.8, 0.07, 0.28), 0.03);
      for (const [i, r] of [[-1.45, -1.45], [1.45, -1.45], [-1.45, 1.45], [1.45, 1.45]]) o.add("cyl5", Ht, l(i, 0, r, 0, 0.08, 0.5, 0.08));
      break;
    case "pen":
      Fg(o, 1.35), L0(o, -0.5, -0.3, 0.6), L0(o, 0.45, 0.2, 2.5), L0(o, -0.2, 0.65, 4.1), o.add("box", "#a0754c", l(0.8, 0, -0.8, 0.3, 0.5, 0.2, 0.3));
      break;
    case "sanctuary":
      if (s < 2)
        o.add("box", "#a8a397", l(0, -0.1, 0, 0.3, 0.5, 2, 0.35, 0.05)), Ll(o, 0.85, 8, 0.45), o.add("dode", "#8a857c", l(0.5, 0, 0.45, 0, 0.4, 0.3, 0.4));
      else {
        for (const [i, r] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) o.add("cyl5", Qe, l(i, 0, r, 0, 0.1, 1.15, 0.1));
        s >= 3 ? Hl(o, 1.1, 1.9, 0.75) : o.add("cone4", bs, l(0, 1.1, 0, Math.PI / 4, 1.9, 0.75, 1.9)), o.add("box", Zr, l(0, 0, 0, 0, 0.6, 0.55, 0.45)), o.add("cyl8", Ca, l(0, 0.55, 0, 0, 0.32, 0.08, 0.32)), o.add("box", "#a8a397", l(-0.75, -0.1, 0.75, 0.3, 0.3, 1.2, 0.22, 0.05)), o.add("box", "#a8a397", l(0.78, -0.1, 0.72, -0.4, 0.26, 1, 0.2, -0.05));
      }
      break;
    case "camp":
      en(o, 0, 0, 1);
      for (let i = 0; i < 4; i++) {
        const r = i / 4 * ct + 0.4;
        Qr(o, Math.cos(r) * 1.4, Math.sin(r) * 1.4, 0.55, 1.4, ["#6b5a45", "#5d5040", "#7a6248"][i % 3], a);
      }
      for (let i = 0; i < 9; i++) {
        const r = -0.9 + i * 0.22;
        o.add("cyl5", "#5a4030", l(Math.cos(r) * 1.95, 0, Math.sin(r) * 1.95, 0, 0.16, 1.1 + i % 2 * 0.2, 0.16));
      }
      break;
    // ── Idade dos Metais ──
    case "forge":
      o.add("box", Fl, l(0, 0, -0.75, 0, 1.8, 1.05, 0.2));
      for (const i of [-1, 1]) o.add("cyl5", Qe, l(i * 0.82, 0, 0.1, 0, 0.1, 1.05, 0.1));
      s >= 3 ? oo(o, 0, 1, -0.3, 2, 0.6, 1.2, 0) : o.add("prism", ai, l(0, 1, -0.3, 0, 2, 0.6, 1.2)), o.add("ico", "#a5603f", l(0.45, 0.32, -0.25, 0, 0.75, 0.72, 0.7)), o.add("cyl5", "#8f5236", l(0.55, 0.5, -0.45, 0, 0.2, 1.25, 0.2)), o.add("box", "#2b1d16", l(0.45, 0.12, 0.08, 0, 0.26, 0.22, 0.06)), o.add("box", Qi, l(-0.42, 0, 0.35, 0.3, 0.32, 0.38, 0.3)), o.add("box", "#5c5a57", l(-0.42, 0.38, 0.35, 0.3, 0.42, 0.1, 0.18));
      for (let i = 0; i < 3; i++) o.add("box", Ca, l(-0.55 + i * 0.05, i * 0.06, -0.35, 0.1 * i, 0.3, 0.06, 0.1));
      break;
    case "market":
      D0(o, -0.72, -0.7, 1.1, 0.8, "#b5523b", 0, ["#a0654a", "#d9a43a", "#8a5a40"]), D0(o, 0.78, -0.55, 1, 0.8, "#d8b45a", -0.25, ["#bdb6a8", "#7a5634", "#a0654a"]), D0(o, -0.05, 0.85, 1.2, 0.75, "#5b7f9a", Math.PI, [Ca, "#d9a43a", "#bdb6a8"]), o.add("cyl8", "#a0654a", l(0.95, 0, 0.75, 0, 0.3, 0.45, 0.3)), o.add("cyl8", "#c9a75e", l(1.15, 0, 0.45, 0, 0.32, 0.22, 0.32)), o.add("ico", "#d6c49a", l(1.05, 0.15, 1.05, 0, 0.3, 0.3, 0.3));
      break;
    case "stable":
      o.add("box", Ht, l(0, 0, -1.2, 0, 2.7, 1, 0.16));
      for (const i of [-1, 1]) o.add("box", Ht, l(i * 1.3, 0, -0.75, 0, 0.14, 1, 0.9));
      for (let i = 0; i < 4; i++) o.add("cyl5", Qe, l(-1.3 + i * 0.866, 0, -0.32, 0, 0.11, 1, 0.11));
      s >= 3 ? oo(o, 0, 0.97, -0.76, 3, 0.62, 1.3, 0) : o.add("prism", bs, l(0, 0.97, -0.76, 0, 3, 0.62, 1.3));
      for (let i = 0; i < 5; i++) o.add("cyl5", Qe, l(-1.35 + i * 0.675, 0, 1.35, 0, 0.08, 0.62, 0.08));
      for (const i of [0.28, 0.52]) o.add("box", Ht, l(0, i, 1.35, 0, 2.75, 0.05, 0.05));
      Bg(o, 0.2, 0.55, -1.2, "#7a5236"), o.add("box", "#d6b85a", l(-1, 0, 0.6, 0.3, 0.5, 0.36, 0.38)), o.add("box", "#c9ab50", l(-1.05, 0.36, 0.62, 0.4, 0.46, 0.32, 0.34));
      break;
    case "workshop":
      for (const [i, r] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, -0.2], [1.2, -0.2]]) o.add("cyl5", Qe, l(i, 0, r, 0, 0.12, 1.15, 0.12));
      s >= 3 ? oo(o, 0, 1.12, -0.7, 2.8, 0.6, 1.4, 0) : o.add("prism", ai, l(0, 1.12, -0.7, 0, 2.8, 0.6, 1.4)), o.add("box", Ht, l(0, 0, -1.25, 0, 2.5, 0.9, 0.12));
      for (const i of [-1, 1])
        o.add("box", Qe, l(i * 0.32, 0.35, 0.55, 0, 0.1, 0.1, 1.5)), o.add("box", Qe, l(i * 0.32, 0.35, 0.55, 0, 0.1, 0.75, 0.1));
      o.add("box", Qe, l(0, 1.05, 0.55, 0, 0.75, 0.1, 0.1)), o.add("cyl8", "#5e4431", l(0, 0.65, 0.4, 0, 0.26, 1.5, 0.26, Math.PI / 2));
      for (const i of [-1, 1]) for (const r of [-0.1, 1.2]) o.add("box", Ht, l(i * 0.32, 0, r, 0, 0.16, 0.35, 0.16));
      o.add("cyl5", "#4a3a2c", l(0, 0.77, 0.55, 0, 0.03, 0.3, 0.03)), Dl(o, -0.95, 0, 0.9, 0.3, 0.4, -0.12), Dl(o, 1.05, 0.02, 0.35, 0.3, -0.3, 0.1);
      for (let i = 0; i < 3; i++) o.add("cyl5", "#5e4431", l(0.9, 0.1 + i % 2 * 0.16, -0.65 + i * 0.12, Math.PI / 2, 0.18, 1.1, 0.18, Math.PI / 2));
      break;
    case "wall":
      o.add("box", Qi, l(0, 0, 0, 0, 1, 0.55, 1), 0.1);
      for (const [i, r, n] of [[-0.25, -0.25, xc], [0.25, -0.25, Zr], [-0.25, 0.25, Zr], [0.25, 0.25, xc]]) o.add("box", n, l(i, 0.55, r, (i + r) * 0.4, 0.5, 0.36 + Math.abs(i - r) * 0.2, 0.5), 0.12);
      o.add("dode", Qi, l(0, 0.95, 0, 0.4, 0.5, 0.3, 0.5));
      break;
    // ── Reino e República (M3) ──
    case "temple":
      Jg(o, s >= 4, s >= 5);
      break;
    case "termas":
      o3(o);
      break;
    case "coliseu":
      s3(o);
      break;
    case "mint":
      Zg(o);
      break;
    case "aqueduct":
      Qg(o);
      break;
    case "basilica":
      e3(o);
      break;
    case "road":
      Ku(o);
      break;
    // só para as contas de raio (o desenho de verdade é o RoadLayer)
    case "tower":
      o.add("cyl8", "#b3ada2", l(0, 0, 0, 0.2, 1.5, 2.2, 1.5)), o.add("cyl8", Zr, l(0, 0, 0, 0.6, 1.62, 0.4, 1.62)), o.add("cyl8", "#9d978b", l(0, 1.15, 0, 0.4, 1.56, 0.12, 1.56)), o.add("box", "#2b211a", l(0, 0, 0.7, 0, 0.42, 0.8, 0.14)), o.add("box", "#2b211a", l(0.55, 1.4, 0.48, 0.8, 0.08, 0.3, 0.12)), o.add("box", Ht, l(0, 2.2, 0, 0, 1.8, 0.14, 1.8));
      for (let i = 0; i < 8; i++) {
        const r = i / 8 * ct;
        o.add("cyl5", Qe, l(Math.cos(r) * 0.84, 2.3, Math.sin(r) * 0.84, 0, 0.08, 0.95, 0.08));
      }
      for (const [i, r, n] of [[0, 0.85, 0], [0, -0.85, 0], [0.85, 0, Math.PI / 2], [-0.85, 0, Math.PI / 2]]) o.add("box", Qe, l(i, 2.62, r, n, 1.7, 0.08, 0.06));
      s >= 3 ? Hl(o, 3.2, 2.6, 1) : o.add("cone4", bs, l(0, 3.2, 0, Math.PI / 4, 2.6, 1, 2.6));
      break;
  }
  return o.build();
}
function n3(e, t, a) {
  const o = [], s = [], i = new kt(), r = (u, f) => Be(e, u, f), n = (u, f, m, g, p, v) => {
    const k = [[u, f], [u, g], [m, g], [m, f]].map(([M, y]) => [M, r(M, y) + p, y]);
    i.set(v);
    for (const M of [0, 1, 3, 1, 2, 3])
      o.push(...k[M]), s.push(i.r, i.g, i.b);
  };
  for (let u = 0; u < 6; u++) for (let f = 0; f < 6; f++) {
    const m = t - 1.5 + u * 0.5, g = a - 1.5 + f * 0.5;
    n(m, g, m + 0.5, g + 0.5, 0.05, (u + f) % 2 ? "#7d5f3e" : "#795b3a");
  }
  for (let u = 0; u < 4; u++) {
    const f = a - 1.12 + u * 0.75;
    for (let m = 0; m < 7; m++) {
      const g = t - 1.4 + m * 0.4;
      n(g, f - 0.14, g + 0.4, f + 0.14, 0.09, "#6b4f33");
    }
  }
  const c = new io();
  for (const [u, f] of [[-1.45, -1.45], [1.45, -1.45], [-1.45, 1.45], [1.45, 1.45]]) c.add("cyl5", Ht, l(t + u, r(t + u, a + f), a + f, 0, 0.08, 0.5, 0.08));
  const d = c.build();
  o.push(...d.attributes.position.array), s.push(...d.attributes.color.array);
  const h = new Xo();
  return h.setAttribute("position", new ds(o, 3)), h.setAttribute("color", new ds(s, 3)), h.computeVertexNormals(), h.computeBoundingSphere(), h;
}
const c3 = "#7a5a3c", d3 = "#8d6a48", l3 = "#b89068", Vl = "#6a5640", Kl = "#4f3a28";
function h3(e, t) {
  const a = new io(t), o = e >> 4;
  e &= 15;
  const s = (n, c) => {
    const d = 1.02 + (t() - 0.5) * 0.24, h = 0.21 + t() * 0.03, u = t() * ct;
    a.add("cyl5", t() < 0.5 ? c3 : d3, l(n, -0.35, c, u, h, d + 0.35, h), 0.12), a.add("cone4", l3, l(n, d - 0.01, c, u, h * 1.02, 0.24, h * 1.02), 0.1);
  };
  a.add("box", Vl, l(0, -0.3, 0, 0, 0.42, 0.4, 0.42), 0.12), s(0, 0);
  const i = [[1, 0, 1], [-1, 0, 2], [0, 1, 4], [0, -1, 8]];
  let r = 0;
  for (const [n, c, d] of i)
    if (e & d) {
      r++, s(n * 0.25, c * 0.25), (d === 1 || d === 4 || o & d) && s(n * 0.5, c * 0.5), a.add("box", Vl, l(n * 0.25, -0.3, c * 0.25, 0, n ? 0.52 : 0.4, 0.39, c ? 0.52 : 0.4), 0.12);
      for (const h of [-1, 1]) a.add("box", Kl, l(n * 0.25 + (c ? h * 0.12 : 0), 0.55 + h * 0.04, c * 0.25 + (n ? h * 0.12 : 0), 0, n ? 0.54 : 0.06, 0.07, c ? 0.54 : 0.06), 0.08);
    }
  if (!r) {
    for (const [n, c] of [[0.2, 0.17], [-0.19, 0.18], [0.18, -0.19], [-0.2, -0.17]]) s(n, c);
    a.add("cyl8", Kl, l(0, 0.52, 0, 0, 0.7, 0.07, 0.7), 0.08);
  }
  return a.build();
}
function Wu(e, t) {
  const a = e.size, o = e.x[t] >> 8, s = e.z[t] >> 8, i = e.owner[t];
  let r = 0;
  const n = (c, d, h) => {
    if (c < 0 || d < 0 || c >= a || d >= a) return;
    const u = e.bAt[d * a + c] - 1;
    u >= 0 && e.isBuilding(u) && e.owner[u] === i && xe[e.kind[u] - Se].wall && (r |= h, xe[e.kind[u] - Se].key !== "palisade" && (r |= h << 4));
  };
  return n(o + 1, s, 1), n(o - 1, s, 2), n(o, s + 1, 4), n(o, s - 1, 8), r;
}
const u3 = "#45474b", Xl = ["#707276", "#67696d", "#7b7c80", "#606266", "#76777b", "#6b6c70"], f3 = "#aaa59a", m3 = "#9b958b", Vu = 0.07;
function Ku(e) {
  e.add("box", u3, l(0, -0.12, 0, 0, 1, 0.12 + Vu - 0.012, 1), 0.02);
}
function Ui(e, t, a, o) {
  const s = [];
  for (let i = 0; i < e.length; i++) {
    const r = e[i], n = e[(i + 1) % e.length], c = t * r[0] + a * r[1] - o, d = t * n[0] + a * n[1] - o;
    if (c <= 0 && s.push(r), c < 0 && d > 0 || c > 0 && d < 0) {
      const h = c / (c - d);
      s.push([r[0] + (n[0] - r[0]) * h, r[1] + (n[1] - r[1]) * h]);
    }
  }
  return s;
}
const p3 = (e) => {
  let t = 0;
  for (let a = 0; a < e.length; a++) {
    const o = e[a], s = e[(a + 1) % e.length];
    t += o[0] * s[1] - s[0] * o[1];
  }
  return Math.abs(t) / 2;
};
let sn = null;
function Xu(e, t = !0) {
  const a = new io(to(77 + e));
  if (!sn) {
    const r = to(4243);
    sn = [];
    for (let n = 0; n < 6; n++) for (let c = 0; c < 6; c++) sn.push([(n + 0.5 + (r() - 0.5) * 0.7) / 3, (c + 0.5 + (r() - 0.5) * 0.7) / 3]);
  }
  t && Ku(a);
  const o = e & 1, s = e >> 1, i = [];
  sn.forEach(([r, n], c) => {
    for (let d = -1; d <= 1; d++) for (let h = -1; h <= 1; h++) i.push([r + d * 2, n + h * 2, c]);
  });
  for (const [r, n, c] of i) {
    if (r < o - 0.6 || r > o + 1.6 || n < s - 0.6 || n > s + 1.6) continue;
    let d = [[r - 1, n - 1], [r + 1, n - 1], [r + 1, n + 1], [r - 1, n + 1]];
    for (const [h, u] of i) {
      const f = h - r, m = u - n, g = f * f + m * m;
      if (!(g < 1e-9 || g > 1.6) && (d = Ui(d, f, m, (f * (r + h) + m * (n + u)) / 2), !d.length))
        break;
    }
    d = d.map(([h, u]) => [r + (h - r) * 0.88, n + (u - n) * 0.88]), d = Ui(d, 1, 0, o + 1), d = Ui(d, -1, 0, -o), d = Ui(d, 0, 1, s + 1), d = Ui(d, 0, -1, -s), !(d.length < 3 || p3(d) < 2e-3) && a.poly(Xl[c % Xl.length], d.map(([h, u]) => [h - o - 0.5, Vu, u - s - 0.5]), 0);
  }
  return a.build();
}
function Yl(e) {
  const t = new io(to(e === "x" ? 5 : 6)), a = e === "z" ? 0.15 : 0.145, o = e === "z" ? 0.503 : 0.5015, s = e === "z" ? 1 : 0.988;
  return [[-0.5, -0.17], [-0.155, 0.155], [0.17, 0.5]].forEach(([i, r], n) => {
    const c = (r - i) * s, d = (i + r) / 2 * s, h = n % 2 ? m3 : f3;
    t.add("box", h, e === "z" ? l(d, -0.08, o - 0.07, 0, c, a + 0.08, 0.14) : l(o - 0.07, -0.08, d, 0, 0.14, a + 0.08, c), 0.04);
  }), t.build();
}
function Yu(e, t, a, o) {
  const s = e.size;
  let i = 0;
  const r = (n, c, d) => {
    if (n < 0 || c < 0 || n >= s || c >= s) return;
    const h = c * s + n, u = e.bAt[h] - 1;
    (o?.has(h) || u >= 0 && e.isBuilding(u) && xe[e.kind[u] - Se].estrada) && (i |= d);
  };
  return r(t + 1, a, 1), r(t - 1, a, 2), r(t, a + 1, 4), r(t, a - 1, 8), i;
}
const kc = (e, t = {}, a = {}) => lt({ vertexColors: !0, ...t }, { ROAD: "", HSTEP: e.toFixed(2), SNOW_K: "0.35", ...a });
class Ac {
  /** colored: a prévia (cores por instância e sem a base escura) */
  constructor(t, a, o = !1, s = 0) {
    x(this, "group", new Xs());
    x(this, "pav", []);
    x(this, "cz");
    x(this, "cx");
    x(this, "n", [0, 0, 0, 0]);
    x(this, "ncz", 0);
    x(this, "ncx", 0);
    x(this, "sig", 0);
    x(this, "lastSig", -1);
    x(this, "_m", new ht());
    x(this, "_q", new zi());
    x(this, "_p", new We());
    x(this, "_s", new We());
    x(this, "_y", new We(0, 1, 0));
    const i = (r, n) => {
      const c = r.clone(), d = new Mm(new Float32Array(n * 4), 4);
      d.setUsage(Qt), c.setAttribute("aCell", d);
      const h = new it(c, t, n);
      if (h.instanceMatrix.setUsage(Qt), h.frustumCulled = !1, h.receiveShadow = !0, h.castShadow = !1, h.count = 0, h.renderOrder = s, o) {
        const u = new kt("#ffffff");
        for (let f = 0; f < n; f++) h.setColorAt(f, u);
      }
      return this.group.add(h), h;
    };
    for (let r = 0; r < 4; r++) this.pav.push(i(Xu(r, !o), a));
    this.cz = i(Yl("z"), a * 2), this.cx = i(Yl("x"), a * 2);
  }
  begin() {
    this.n.fill(0), this.ncz = this.ncx = 0, this.sig = 0;
  }
  /** um bloco no tile (tx, tz): mask = vizinhos com estrada (roadMask); prog = obra (0 a 1); col = cor da prévia */
  add(t, a, o, s, i = 1, r) {
    const n = (a & 1) + 2 * (o & 1), c = a + 0.5, d = o + 0.5, h = t.heights, u = t.hn, f = Math.min(u - 2, Math.floor(c / t.hstep)), m = Math.min(u - 2, Math.floor(d / t.hstep)), g = h[m * u + f], p = h[m * u + f + 1], v = h[(m + 1) * u + f], k = h[(m + 1) * u + f + 1], M = (y, T, z) => T >= y.instanceMatrix.count ? !1 : (this._q.setFromAxisAngle(this._y, z), this._p.set(c, 0, d), this._s.set(1, Math.max(0.12, i), 1), y.setMatrixAt(T, this._m.compose(this._p, this._q, this._s)), y.geometry.attributes.aCell.setXYZW(T, g, p, v, k), r && y.setColorAt(T, r), !0);
    M(this.pav[n], this.n[n], 0) && this.n[n]++, !(s & 4) && M(this.cz, this.ncz, 0) && this.ncz++, !(s & 8) && M(this.cz, this.ncz, Math.PI) && this.ncz++, !(s & 1) && M(this.cx, this.ncx, 0) && this.ncx++, !(s & 2) && M(this.cx, this.ncx, Math.PI) && this.ncx++, this.sig = Math.imul(this.sig, 31) + a * 7 + o * 131 + s * 17 + Math.round(i * 50) + (r ? Math.round(r.r * 97 + r.g * 89 + r.b * 13) : 0) | 0;
  }
  /** só manda para a placa de vídeo o que mudou (a estrada quase nunca muda) */
  end() {
    const t = [...this.pav, this.cz, this.cx], a = [...this.n, this.ncz, this.ncx], o = this.sig !== this.lastSig || t.some((s, i) => s.count !== a[i]);
    this.lastSig = this.sig, t.forEach((s, i) => {
      if (s.count = a[i], s.visible = a[i] > 0, !o || !a[i]) return;
      const r = s.geometry.attributes.aCell;
      s.instanceMatrix.clearUpdateRanges(), s.instanceMatrix.addUpdateRange(0, a[i] * 16), s.instanceMatrix.needsUpdate = !0, r.clearUpdateRanges(), r.addUpdateRange(0, a[i] * 4), r.needsUpdate = !0, s.instanceColor && (s.instanceColor.clearUpdateRanges(), s.instanceColor.addUpdateRange(0, a[i] * 3), s.instanceColor.needsUpdate = !0);
    });
  }
}
const g3 = { center: 5, house: 5, depot: 4, military: 4, forge: 3, stable: 3, workshop: 3, tower: 3, sanctuary: 3, tufa: 0, mint: 0, aqueduct: 0, basilica: 0, road: 0 }, Dn = (e, t) => e === "temple" ? t >= 5 ? 5 : t >= 4 ? 4 : 3 : Math.max(0, Math.min(t, g3[e] ?? 2)), md = (e, t) => e === "farm" || e === "palisade" || e === "tufa" || e === "road" ? 0 : (t * 2654435761 >>> 0) % 4 * Math.PI / 2;
function Ju(e, t) {
  const a = xe[e.kind[t] - Se], o = e.owner[t], s = o >= 0 && o < e.players.length ? e.players[o] : null, i = s ? s.era : 0;
  return Gn(a.key, i, a.key === "palisade" || a.key === "tufa" ? Wu(e, t) : -1, s?.civ ?? "roma");
}
const v3 = {
  egito: { pre: "eg:", muro: "-eg/", tem: Y5, era: J5, modelo: Z5, semente: 37, comum: 2, muralha: (e) => Hu(e, G5), fogo: (e) => Q5[e] },
  grecia: { pre: "gr:", muro: "-gr/", tem: wg, era: Ig, modelo: Og, semente: 43, comum: 3, muralha: (e) => Ag(e, fd, rs), fogo: Ng, corTime: Rg }
}, Ln = (e, t) => t >= 3 ? v3[e] ?? null : null, pr = (e, t, a = "roma") => {
  const o = Ln(a, t);
  return o ? o.tem.has(e) ? o.pre + e + o.era(e, t) : e + Dn(e, o.comum) : e + Dn(e, t);
}, ts = /* @__PURE__ */ new Map();
function Gn(e, t, a = -1, o = "roma") {
  const s = Ln(o, t);
  if (e === "palisade" || e === "tufa") {
    const n = e === "tufa" ? Math.max(0, a) & 15 : Math.max(0, a), c = e + (s && e === "tufa" ? s.muro : "/") + n;
    let d = ts.get(c);
    return d || (d = e === "palisade" ? h3(n, to(97 + n * 13)) : s ? s.muralha(n) : Hu(n), ts.set(c, d)), d;
  }
  if (e === "road") {
    let n = ts.get(e);
    return n || (n = Xu(0), ts.set(e, n)), n;
  }
  const i = pr(e, t, o);
  let r = ts.get(i);
  if (!r) {
    if (s && s.tem.has(e)) {
      const n = s.era(e, t), c = new io(to(e.length * s.semente + n));
      s.modelo(c, e, n), r = c.build();
    } else {
      const n = Dn(e, s ? s.comum : t);
      r = r3(e, n, to(e.length * 31 + n));
    }
    ts.set(i, r);
  }
  return r;
}
const b3 = (e) => e === "tufa" ? rs : e === "palisade" ? 1.3 : 1.2, y3 = {
  center: { f: [1.2, an + 0.02, 1.3, 0.24], s: [1.2, an + 0.3, 1.3, 0.55] },
  temple: { f: [0.95, an + 0.02, 1.08, 0.2], s: [0.95, an + 0.3, 1.08, 0.45] },
  mint: { f: [-0.42, 0.22, -0.02, 0.12], s: [-0.5, 1.85, -0.52, 0.5] }
}, rn = new Gh(), Jl = new We(), Zl = new We(), Ql = new We(), eh = new We();
function th(e, t, a, o, s, i, r) {
  const n = xe[e.kind[t] - Se], c = Ju(e, t), d = c.attributes.position.array, h = e.done[t] ? 1 : Math.max(0.12, Math.min(1, e.work[t] / (n.time * 100))), u = e.x[t] / 256, f = e.z[t] / 256, m = md(n.key, t), g = Math.cos(m), p = Math.sin(m), v = a - u, k = o - f, M = v * g - k * p, y = v * p + k * g, T = s * g - i * p, z = s * p + i * g, C = Math.hypot(T, z) || 1;
  let A = 1 / 0;
  for (const S of [0, 0.1, -0.1]) {
    rn.origin.set(M - z / C * S, r / h, y + T / C * S), rn.direction.set(T / C, 0, z / C);
    for (let $ = 0; $ + 8 < d.length; $ += 9) {
      if (Jl.set(d[$], d[$ + 1], d[$ + 2]), Zl.set(d[$ + 3], d[$ + 4], d[$ + 5]), Ql.set(d[$ + 6], d[$ + 7], d[$ + 8]), !rn.intersectTriangle(Jl, Zl, Ql, !1, eh)) continue;
      const P = eh.distanceTo(rn.origin);
      P < A && (A = P);
    }
  }
  return A < 1 / 0 ? A : null;
}
const x3 = Y((e) => e.add("cyl5", Qe, l(0, 0, 0, 0, 0.06, 2, 0.06), 0)), M3 = new Rt(0.42, 0.34, 0.03).translate(0.24, 1.75, 0), ah = { house: 0.04, depot: 0.025, mint: 0.035 }, oh = { temple: 0.8, aqueduct: 0.7, basilica: 0.7, center: 0.5, termas: 0.6, coliseu: 1.4, house: 1 }, k3 = Y((e) => {
  e.add("cyl5", Qe, l(0, 0, 0, 0, 0.05, 1.78, 0.05), 0), e.add("box", Qe, l(0, 1.5, 0, 0, 0.52, 0.04, 0.04), 0), e.add("cone4", "#d9b04a", l(0, 1.78, 0, Math.PI / 4, 0.09, 0.16, 0.09), 0), e.add("cyl8", "#d9b04a", l(0, 1.64, -0.01, 0, 0.13, 0.02, 0.13, Math.PI / 2), 0);
}), A3 = Y((e) => {
  e.add("box", "#ffffff", l(0, 1.12, 0.035, 0, 0.44, 0.38, 0.02), 0), e.add("box", "#d9b04a", l(0, 1.07, 0.035, 0, 0.44, 0.05, 0.024), 0);
});
class z3 {
  constructor() {
    x(this, "group", new Xs());
    x(this, "meshes", /* @__PURE__ */ new Map());
    x(this, "poles");
    x(this, "flags");
    x(this, "crops");
    x(this, "fair");
    x(this, "vexPole");
    x(this, "vexCloth");
    x(this, "fairB");
    x(this, "mat", lt({ vertexColors: !0 }));
    /** D50: as peças na cor do time de cada desenho (o friso dos templos gregos): uma malha por desenho (null: não tem) */
    x(this, "cores", /* @__PURE__ */ new Map());
    x(this, "corMat", lt({ vertexColors: !0 }));
    x(this, "farms", /* @__PURE__ */ new Map());
    /** as estradas (M3): criadas na primeira vez (precisam do passo do terreno) */
    x(this, "roads", null);
    x(this, "fires", []);
    x(this, "smokes", []);
    this.poles = new it(x3, lt({ vertexColors: !0 }), 256), this.flags = new it(M3, lt({}, { NO_SNOW: "" }), 256);
    const t = Y((o) => {
      for (let s = 0; s < 3; s++) o.add("cone4", "#ffffff", l((s - 1) * 0.1, 0, s % 2 * 0.08, s, 0.1, 0.75, 0.1, (s - 1) * 0.15, 0), 0.1);
    });
    this.crops = new it(t, lt({ vertexColors: !0 }, { CROP: "", CROPCOL: "", WIND: "", WIND_AMP: "0.06", WIND_BYH: "true", SNOW_K: "0.5" }), 2560), this.crops.customDepthMaterial = dc({ CROP: "" });
    const a = (o, s) => Y((i) => {
      const r = [[-o, -o], [o, -o], [o, o], [-o, o]], n = ["#e0533c", "#f2c14e", "#5bb39a", "#5b7f9a", "#efe6cf"], c = s - 0.1;
      for (const [d, h] of r) i.add("cyl5", Qe, l(d, 0, h, 0, 0.07, s, 0.07), 0);
      for (let d = 0; d < 4; d++) {
        const [h, u] = r[d], [f, m] = r[(d + 1) % 4], g = Math.hypot(f - h, m - u), p = Math.atan2(f - h, m - u);
        i.add("box", "#e8e2d4", l((h + f) / 2, c, (u + m) / 2, p, 0.015, 0.015, g), 0);
        for (let v = 1; v < 8; v++) {
          const k = v / 8, M = Math.sin(k * Math.PI) * 0.18;
          i.add("cone4", n[(v + d) % n.length], l(h + (f - h) * k, c - M - 0.2, u + (m - u) * k, p, 0.16, 0.2, 0.03, Math.PI), 0);
        }
      }
    });
    this.fair = new it(a(1.38, 2.05), lt({ vertexColors: !0 }), 16), this.fairB = new it(a(1.42, 2.75), lt({ vertexColors: !0 }), 16), this.vexPole = new it(k3, lt({ vertexColors: !0 }), 32), this.vexCloth = new it(A3, lt({ vertexColors: !0 }, { NO_SNOW: "" }), 32);
    for (const o of [this.poles, this.flags, this.crops, this.fair, this.fairB, this.vexPole, this.vexCloth])
      o.instanceMatrix.setUsage(Qt), o.frustumCulled = !1, o.castShadow = !0, o.receiveShadow = !0, o.count = 0, this.group.add(o);
    for (let o = 0; o < 256; o++) this.flags.setColorAt(o, new kt("#ffffff"));
    for (let o = 0; o < 32; o++) this.vexCloth.setColorAt(o, new kt("#ffffff"));
  }
  /** a malha (instanciada) de uma construção na era do dono; a paliçada e a muralha de tufo têm uma por desenho de vizinhos */
  mesh(t, a, o = -1, s = "roma") {
    const i = Math.max(0, o), r = Ln(s, a), n = t === "palisade" ? "palisade/" + i : t === "tufa" ? "tufa" + (r ? r.muro : "/") + (i & 15) : pr(t, a, s);
    let c = this.meshes.get(n);
    return c || (c = new it(Gn(t, a, o, s), this.mat, t === "center" || t === "camp" ? 8 : t === "palisade" || t === "wall" || t === "tufa" ? 160 : 64), c.instanceMatrix.setUsage(Qt), c.frustumCulled = !1, c.castShadow = !0, c.receiveShadow = !0, c.count = 0, this.meshes.set(n, c), this.group.add(c)), c;
  }
  /** D50: a malha das peças na cor do time (o friso dos templos gregos) de um desenho, ou null se ele não tem */
  corDoTime(t, a, o, s) {
    const i = pr(t, a, o);
    if (this.cores.has(i)) return this.cores.get(i);
    const r = s.tem.has(t) ? s.corTime?.(t, s.era(t, a)) ?? null : null;
    let n = null;
    if (r) {
      n = new it(r, this.corMat, 64), n.instanceMatrix.setUsage(Qt), n.frustumCulled = !1, n.castShadow = !0, n.receiveShadow = !0, n.count = 0;
      for (let c = 0; c < 64; c++) n.setColorAt(c, new kt("#ffffff"));
      this.group.add(n);
    }
    return this.cores.set(i, n), n;
  }
  /** atualiza tudo a partir do mundo (≈100 construções e as estradas: barato) */
  update(t, a, o, s = 0) {
    const i = /* @__PURE__ */ new Map();
    let r = 0, n = 0, c = 0, d = 0, h = 0;
    const u = t.size, f = t.explored[a];
    this.fires.length = 0, this.smokes.length = 0;
    const m = new kt(), g = /* @__PURE__ */ new Set();
    this.roads || (this.roads = new Ac(kc(t.map.hstep), 1024), this.group.add(this.roads.group)), this.roads.begin();
    for (let p = 0; p < t.top; p++) {
      if (!t.alive[p] || t.kind[p] < Se) continue;
      const v = xe[t.kind[p] - Se], k = t.owner[p], M = t.x[p] / 256, y = t.z[p] / 256;
      if (o && k !== a && !f[Math.floor(y) * u + Math.floor(M)]) continue;
      const T = k >= 0 && k < t.players.length ? t.players[k].era : 0, z = k >= 0 && k < t.players.length ? t.players[k].civ : "roma", C = Ln(z, T);
      if (v.key === "farm") {
        let ee = this.farms.get(p);
        if (ee && (ee.x !== M || ee.z !== y) && (this.group.remove(ee.mesh), ee.mesh.geometry.dispose(), ee = void 0), !ee) {
          const U = new ho(n3(t.map, M, y), this.mat);
          U.receiveShadow = U.castShadow = !0, this.group.add(U), ee = { mesh: U, x: M, z: y }, this.farms.set(p, ee);
        }
        if (ee.mesh.visible = !0, g.add(p), t.done[p]) for (let U = 0; U < 4; U++) for (let se = 0; se < 9 && n < this.crops.instanceMatrix.count; se++) {
          const w = M - 1.25 + se * 0.31, B = y - 1.12 + U * 0.75;
          this.crops.setMatrixAt(n++, l(w, Be(t.map, w, B) + 0.08, B, (se * 7 + U) % 6, 1, 0.85 + (se + U) % 3 * 0.12, 1));
        }
        continue;
      }
      const A = t.done[p] === 1, S = A ? 1 : Math.max(0.12, Math.min(1, t.work[p] / (v.time * 100)));
      if (v.estrada) {
        const ee = t.x[p] >> 8, U = t.z[p] >> 8;
        this.roads.add(t.map, ee, U, Yu(t, ee, U), S);
        continue;
      }
      const $ = this.mesh(v.key, T, v.key === "palisade" || v.key === "tufa" ? Wu(t, p) : -1, z), P = i.get($) ?? 0;
      if (P >= $.instanceMatrix.count) continue;
      const E = Be(t.map, M, y), O = Dn(v.key, T), I = md(v.key, p), q = l(M, E - 0.02, y, I, 1, S, 1);
      $.setMatrixAt(P, q), i.set($, P + 1);
      const R = C?.corTime ? this.corDoTime(v.key, T, z, C) : null;
      if (R) {
        const ee = i.get(R) ?? 0;
        ee < R.instanceMatrix.count && (R.setMatrixAt(ee, q), R.setColorAt(ee, m.set(k === ea ? "#efe6cf" : t.players[k]?.color ?? "#888")), i.set(R, ee + 1));
      }
      if (v.key !== "farm" && !v.wall && A && r < 256) {
        const ee = v.size / 2 - (ah[v.key] !== void 0 && (v.era >= 3 || O >= 3) ? ah[v.key] : 0.25), U = M + ee, se = y - ee, w = oh[v.key] && (v.key !== "center" || O >= 3) && (v.key !== "house" || O >= 5) ? oh[v.key] : 0, B = Be(t.map, U, se);
        this.poles.setMatrixAt(r, l(U, B, se, 0, 1, 1 + w / 2, 1)), this.flags.setMatrixAt(r, l(U, B + w, se, Math.sin(s * 1.1 + p) * 0.15)), this.flags.setColorAt(r, m.set(k === ea ? "#efe6cf" : t.players[k]?.color ?? "#888")), r++;
      }
      if (A && v.key === "military" && O >= 4 && !C && h < 32) {
        const [ee, U] = mo(0, ju, I);
        this.vexPole.setMatrixAt(h, l(M + ee, E + 0.12, y + U, I)), this.vexCloth.setMatrixAt(h, l(M + ee, E + 0.12, y + U, I + Math.sin(s * 1.3 + p) * 0.12)), this.vexCloth.setColorAt(h, m.set(t.players[k]?.color ?? "#888")), h++;
      }
      if (A && v.key === "forge") {
        const se = M + 0.45 * Math.cos(I) + 0.12 * Math.sin(I), w = y - 0.45 * Math.sin(I) + 0.12 * Math.cos(I), B = M + 0.55 * Math.cos(I) - 0.45 * Math.sin(I), W = y - 0.55 * Math.sin(I) - 0.45 * Math.cos(I);
        this.fires.push({ x: se, y: Be(t.map, se, w) + 0.1, z: w, s: 0.16 }), this.smokes.push({ x: B, y: Be(t.map, B, W) + 1.5, z: W, s: 0.6 });
      }
      A && v.market && t.feiraDe(k) && (v.troca ? d < 16 && this.fairB.setMatrixAt(d++, l(M, E - 0.02, y, I)) : c < 16 && this.fair.setMatrixAt(c++, l(M, E - 0.02, y, I)));
      const Z = C ? C.fogo(v.key, C.era(v.key, T)) : y3[v.key];
      if (A && (v.key === "center" && O < 3 || v.key === "camp")) {
        const ee = T >= 1 && v.key === "center", U = ee ? M + 1.2 * Math.cos(I) + 1.3 * Math.sin(I) : M, se = ee ? y - 1.2 * Math.sin(I) + 1.3 * Math.cos(I) : y;
        this.fires.push({ x: U, y: Be(t.map, U, se) + 0.15, z: se, s: T >= 1 && v.key === "center" ? 0.42 : 0.6 }), this.smokes.push({ x: U, y: Be(t.map, U, se) + 0.3, z: se, s: 1 });
      } else if (A && Z) {
        const [ee, U] = mo(Z.f[0], Z.f[2], I), [se, w] = mo(Z.s[0], Z.s[2], I);
        this.fires.push({ x: M + ee, y: E - 0.02 + Z.f[1], z: y + U, s: Z.f[3] }), this.smokes.push({ x: M + se, y: E - 0.02 + Z.s[1], z: y + w, s: Z.s[3] });
      }
    }
    for (const p of this.meshes.values())
      p.count = i.get(p) ?? 0, p.instanceMatrix.needsUpdate = !0;
    for (const p of this.cores.values()) p && (p.count = i.get(p) ?? 0, p.instanceMatrix.needsUpdate = !0, p.instanceColor && (p.instanceColor.needsUpdate = !0));
    this.roads.end();
    for (const [p, v] of this.farms) g.has(p) || (!t.alive[p] || t.kind[p] !== Se + et.farm ? (this.group.remove(v.mesh), v.mesh.geometry.dispose(), this.farms.delete(p)) : v.mesh.visible = !1);
    this.poles.count = this.flags.count = r, this.poles.instanceMatrix.needsUpdate = this.flags.instanceMatrix.needsUpdate = !0, this.flags.instanceColor && (this.flags.instanceColor.needsUpdate = !0), this.vexPole.count = this.vexCloth.count = h, this.vexPole.instanceMatrix.needsUpdate = this.vexCloth.instanceMatrix.needsUpdate = !0, this.vexCloth.instanceColor && (this.vexCloth.instanceColor.needsUpdate = !0), this.crops.count = n, this.crops.instanceMatrix.needsUpdate = !0, this.fair.count = c, this.fair.instanceMatrix.needsUpdate = !0, this.fairB.count = d, this.fairB.instanceMatrix.needsUpdate = !0;
  }
}
class T3 {
  constructor(t = 48) {
    x(this, "mesh");
    this.mesh = new it(new X0(0.32, 1, 6).translate(0, 0.5, 0), Sr(new Os({ color: 16777215, toneMapped: !1 }), { NO_SNOW: "" }), t), this.mesh.instanceMatrix.setUsage(Qt), this.mesh.frustumCulled = !1;
    for (let a = 0; a < t; a++) this.mesh.setColorAt(a, new kt(a % 2 ? "#ffd166" : "#ff7b2e"));
  }
  update(t, a) {
    let o = 0;
    const s = this.mesh.instanceMatrix.count;
    for (const i of t) {
      const r = 0.85 + Math.sin(a * 13 + i.x) * 0.12 + Math.sin(a * 29 + i.z) * 0.08;
      o < s && this.mesh.setMatrixAt(o++, l(i.x, i.y, i.z, a * 2 + i.x, i.s, i.s * 1.25 * r, i.s)), o < s && this.mesh.setMatrixAt(o++, l(i.x, i.y, i.z, -a * 3, i.s * 0.55, i.s * 0.85 * (2 - r), i.s * 0.55));
    }
    this.mesh.count = o, this.mesh.instanceMatrix.needsUpdate = !0;
  }
}
const C3 = `uniform sampler2D uFow; uniform float uFowOn; uniform float uWorld; uniform float uPR; uniform float uSize;
attribute float aA; attribute float aS; attribute vec3 aC; varying float vA; varying vec3 vC;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float f = texture2D(uFow, position.xz / uWorld).r;
  vA = aA * mix(1.0, smoothstep(0.35, 0.75, f), uFowOn); vC = aC;
  gl_PointSize = uSize * aS * uPR * 260.0 / -mv.z; }`, $3 = `varying float vA; varying vec3 vC;
void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.12, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vC, a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
class S3 {
  constructor(t, a = 500) {
    x(this, "n");
    x(this, "pos");
    x(this, "a");
    x(this, "sz");
    x(this, "colr");
    x(this, "age");
    x(this, "life");
    x(this, "vel");
    x(this, "grow");
    x(this, "next", 0);
    x(this, "acc", 0);
    x(this, "geo", new Xo());
    x(this, "mat");
    x(this, "points");
    this.n = a, this.pos = new Float32Array(a * 3), this.a = new Float32Array(a), this.sz = new Float32Array(a).fill(1), this.colr = new Float32Array(a * 3), this.age = new Float32Array(a).fill(99), this.life = new Float32Array(a), this.vel = new Float32Array(a * 3), this.grow = new Float32Array(a), this.geo.setAttribute("position", new ja(this.pos, 3).setUsage(Qt)), this.geo.setAttribute("aA", new ja(this.a, 1).setUsage(Qt)), this.geo.setAttribute("aS", new ja(this.sz, 1).setUsage(Qt)), this.geo.setAttribute("aC", new ja(this.colr, 3).setUsage(Qt)), this.mat = new Hc({ transparent: !0, depthWrite: !1, uniforms: { ...t, uPR: { value: 1 }, uSize: { value: 2.6 } }, vertexShader: C3, fragmentShader: $3 }), this.points = new jh(this.geo, this.mat), this.points.frustumCulled = !1, this.points.renderOrder = 3;
  }
  emit(t, a, o, s, i, r, n, c, d, h) {
    const u = this.next;
    this.next = (this.next + 1) % this.n, this.pos.set([t, a, o], u * 3), this.vel.set([s, i, r], u * 3), this.colr.set([h.r, h.g, h.b], u * 3), this.age[u] = 0, this.life[u] = n, this.sz[u] = c, this.grow[u] = d;
  }
  smoke(t, a) {
    this.acc += t;
    const o = new kt(0.86, 0.85, 0.83);
    for (; this.acc > 0.2; ) {
      this.acc -= 0.2;
      for (const s of a) Math.random() < 0.5 && this.emit(s.x + (Math.random() - 0.5) * 0.2, s.y + 0.4, s.z + (Math.random() - 0.5) * 0.2, 0.2 + Math.random() * 0.2, 0.6 + Math.random() * 0.4, 0.1 + Math.random() * 0.15, 3.5 + Math.random() * 2, 0.5, 1.6, o);
    }
  }
  /** nuvem de poeira (queda de unidade, obra pronta, construção destruída) */
  puff(t, a, o, s) {
    const i = new kt(0.62, 0.55, 0.45), r = s ? 22 : 9;
    for (let n = 0; n < r; n++) {
      const c = Math.random() * ct, d = (s ? 1.4 : 0.7) * (0.4 + Math.random());
      this.emit(t, a + 0.2, o, Math.cos(c) * d, 0.3 + Math.random() * 0.6, Math.sin(c) * d, 0.9 + Math.random() * 0.6, s ? 1.4 : 0.8, 1.2, i);
    }
  }
  update(t) {
    for (let a = 0; a < this.n; a++) {
      if (this.age[a] > this.life[a]) {
        this.a[a] = 0;
        continue;
      }
      this.age[a] += t;
      const o = this.age[a] / this.life[a], s = 1 - Math.min(0.9, t * 1.5);
      this.vel[a * 3] *= s, this.vel[a * 3 + 2] *= s, this.pos[a * 3] += this.vel[a * 3] * t, this.pos[a * 3 + 1] += this.vel[a * 3 + 1] * t, this.pos[a * 3 + 2] += this.vel[a * 3 + 2] * t, this.a[a] = Math.sin(Math.min(o, 1) * Math.PI) * 0.4, this.sz[a] = this.sz[a] + this.grow[a] * t / this.life[a] * 0.5;
    }
    for (const a of ["position", "aA", "aS", "aC"]) this.geo.attributes[a].needsUpdate = !0;
  }
}
const nn = {
  spear: { a: 1.7, y: 1.1, arc: 0.18, fica: 0.35, som: "spear.hit" },
  arrow: { a: 0.75, y: 0.88, arc: 0.1, fica: 0.35, som: "arrow.hit" },
  stone: { a: 0.3, y: 1.55, arc: 0.07, fica: 0.03, som: "stone.hit" },
  bolt: { a: 0.62, y: 0.92, arc: 0.04, fica: 0.35, som: "arrow.hit" },
  // o virote sai da calha do escorpião, quase reto
  boulder: { a: 0.9, y: 0.98, arc: 0.16, fica: 0.05, som: "stone.hit" }
  // a pedra grande sai da calha da balista, em arco alto
}, sh = ["spear", "arrow", "stone", "bolt", "boulder"];
class P3 {
  constructor() {
    x(this, "group", new Xs());
    x(this, "meshes", {});
    x(this, "list", []);
    /** chamado quando algo chega ao alvo (a cena levanta poeira onde a pedra grande bate) */
    x(this, "impacto", null);
    x(this, "ray", new Gh());
    x(this, "ta", new We());
    x(this, "tb", new We());
    x(this, "tc", new We());
    x(this, "th", new We());
    const t = {
      spear: Y((o) => {
        o.add("cyl5", "#7a5a3c", l(0, -1.88, 0, 0, 0.035, 1.7, 0.035), 0), o.add("cone4", "#b9b4aa", l(0, -0.18, 0, 0, 0.065, 0.18, 0.065), 0);
      }).rotateX(Math.PI / 2),
      arrow: Y((o) => {
        o.add("cyl5", "#8a6a48", l(0, -0.72, 0, 0, 0.018, 0.64, 0.018), 0), o.add("cone4", "#b9b4aa", l(0, -0.1, 0, 0, 0.045, 0.1, 0.045), 0), o.add("box", "#e8e2d4", l(0, -0.7, 0, 0, 0.012, 0.12, 0.07), 0), o.add("box", "#e8e2d4", l(0, -0.7, 0, 0, 0.07, 0.12, 0.012), 0);
      }).rotateX(Math.PI / 2),
      stone: Y((o) => o.add("dode", "#8f8a80", l(0, 0, -0.05, 0, 0.11, 0.1, 0.11), 0)),
      // pedra da funda (a frente na origem)
      bolt: fc,
      boulder: mc
    }, a = lt({ vertexColors: !0 }, { NO_SNOW: "" });
    for (const o of sh) {
      const s = new it(t[o], a, o === "boulder" ? 48 : 96);
      s.instanceMatrix.setUsage(Qt), s.frustumCulled = !1, s.castShadow = !0, s.count = 0, this.meshes[o] = s, this.group.add(s);
    }
  }
  /** gap = distância até a superfície do alvo (a mesma que decide arremesso ou estocada); tk = tipo do alvo; te = o alvo; h = altura de saída (torre) */
  add(t, a, o, s, i, r, n, c, d, h, u, f) {
    const m = nn[n] ?? nn.arrow;
    let g = 0;
    if (f !== void 0 && fr.has(L[f]?.key ?? "")) {
      const E = Math.hypot(s - a, i - o) || 1;
      a += (s - a) / E * hr, o += (i - o) / E * hr, g = ur;
    }
    if (n === "spear" && c < pc) return;
    let p, v, k;
    if (d >= Se) {
      const E = t.alive[h] && t.kind[h] === d ? this.hitBuilding(t, h, a, o) : null;
      E ? (p = E.x, v = E.z, k = E.y) : (p = s, v = i, k = Be(t.map, s, i) + 0.08);
    } else {
      const E = Math.hypot(s - a, i - o) || 1, O = E - (L[d]?.radius ?? 0.3) * 0.8;
      p = a + (s - a) / E * O, v = o + (i - o) / E * O, k = Be(t.map, p, v) + gc(d);
    }
    const M = Math.hypot(p - a, v - o) || 1, y = (p - a) / M, T = (v - o) / M;
    let z = u !== void 0 ? 0.9 : m.a;
    if (u === void 0) for (let E = 0.1; E < Math.min(z + 0.4, M - 0.3); E += 0.1) {
      const O = t.bAt[Math.floor(o + T * E) * t.size + Math.floor(a + y * E)] - 1;
      if (O >= 0 && O !== h && t.isBuilding(O) && xe[t.kind[O] - Se].wall) {
        z = Math.max(0.1, Math.min(z, E - 0.45));
        break;
      }
    }
    if (M - z < 0.15) return;
    const C = a + y * z, A = o + T * z, S = u !== void 0 ? Be(t.map, a, o) + u : Be(t.map, C, A) + m.y + g;
    let $ = (M - z) * m.arc;
    const P = M - z;
    for (let E = 0.15; E < P - 0.3; E += 0.15) {
      const O = E / P, I = C + y * E, q = A + T * E, R = t.bAt[Math.floor(q) * t.size + Math.floor(I)] - 1;
      if (R < 0 || R === h || !t.isBuilding(R) || !xe[t.kind[R] - Se].wall) continue;
      const Z = Be(t.map, I, q) + (xe[t.kind[R] - Se].key === "tufa" ? rs + 0.4 : 1.6) - (S + (k - S) * O), ee = Math.sin(O * Math.PI);
      ee > 0.05 && Z > $ * ee && ($ = Z / ee);
    }
    this.list.push({ x0: C, z0: A, y0: S, x1: p, z1: v, y1: k, arc: $, t: 0, dur: Math.max(0.15, r / 10), kind: n });
  }
  /** primeiro ponto do modelo da construção na direção de quem atira (raio contra os triângulos), em coordenadas do mundo */
  hitBuilding(t, a, o, s) {
    const i = xe[t.kind[a] - Se], r = Ju(t, a), n = r.attributes.position.array, c = t.done[a] ? 1 : Math.max(0.12, Math.min(1, t.work[a] / (i.time * 100))), d = t.x[a] / 256, h = t.z[a] / 256, u = Be(t.map, d, h) - 0.02, f = md(i.key, a), m = o - d, g = s - h, p = Math.cos(f), v = Math.sin(f), k = m * p - g * v, M = m * v + g * p, y = Math.hypot(k, M) || 1, T = -k / y, z = -M / y, C = -z, A = T;
    let S = 0, $ = 0, P = 0, E = !1;
    for (const O of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4]) {
      let I = 1 / 0;
      for (const q of [0.9, 0.6, 0.35]) {
        const R = k + C * O, Z = M + A * O, ee = -(R * T + Z * z);
        this.ray.origin.set(R, q / c, Z), this.ray.direction.set(T, 0, z);
        for (let U = 0; U + 8 < n.length; U += 9) {
          if (this.ta.set(n[U], n[U + 1], n[U + 2]), this.tb.set(n[U + 3], n[U + 4], n[U + 5]), this.tc.set(n[U + 6], n[U + 7], n[U + 8]), !this.ray.intersectTriangle(this.ta, this.tb, this.tc, !1, this.th)) continue;
          const se = this.th.distanceTo(this.ray.origin);
          se > ee + 0.1 || se >= I || (I = se, S = this.th.x + T * 0.05, $ = this.th.y, P = this.th.z + z * 0.05);
        }
      }
      if (I < 1 / 0) {
        E = !0;
        break;
      }
    }
    return E ? { x: d + S * p + P * v, y: u + $ * c, z: h - S * v + P * p } : null;
  }
  update(t) {
    const a = { spear: 0, arrow: 0, stone: 0, bolt: 0, boulder: 0 }, o = [], s = new zi(), i = new zi(), r = new We(), n = new We(1, 1, 1), c = new We(), d = new We(0, 0, 1), h = new ht();
    for (const u of this.list) {
      const f = nn[u.kind] ?? nn.arrow;
      if (u.t += t, !u.hit && u.t >= u.dur && (u.hit = !0, Na.emit(f.som, u.x1, u.z1), this.impacto?.(u.x1, u.y1, u.z1, u.kind)), u.t > u.dur + f.fica) continue;
      const m = this.meshes[u.kind] ?? this.meshes.arrow, g = a[u.kind] ?? 0;
      if (g >= m.instanceMatrix.count) continue;
      o.push(u);
      const p = Math.min(1, u.t / u.dur);
      r.set(u.x0 + (u.x1 - u.x0) * p, u.y0 + (u.y1 - u.y0) * p + Math.sin(p * Math.PI) * u.arc, u.z0 + (u.z1 - u.z0) * p), c.set(u.x1 - u.x0, u.y1 - u.y0 + Math.cos(p * Math.PI) * u.arc * Math.PI, u.z1 - u.z0).normalize(), s.setFromUnitVectors(d, c), u.kind === "boulder" && s.multiply(i.setFromAxisAngle(d, u.t * 7)), m.setMatrixAt(g, h.compose(r, s, n)), a[u.kind] = g + 1;
    }
    this.list = o;
    for (const u of sh)
      this.meshes[u].count = a[u], this.meshes[u].instanceMatrix.needsUpdate = !0;
  }
}
const E3 = (e, t, a) => e + (t - e) * a, w3 = (e, t, a) => {
  const o = Math.min(1, Math.max(0, (a - e) / (t - e)));
  return o * o * (3 - 2 * o);
};
class I3 {
  constructor(t, a, o, s) {
    x(this, "cam");
    x(this, "x");
    x(this, "z");
    x(this, "yaw");
    x(this, "dist");
    x(this, "tx");
    x(this, "tz");
    x(this, "tyaw");
    x(this, "tdist");
    x(this, "minD", 14);
    x(this, "maxD", 110);
    this.map = t, this.cam = new km(42, 1, 0.5, 900), this.x = this.tx = a, this.z = this.tz = o, this.yaw = this.tyaw = s, this.dist = 70, this.tdist = 44;
  }
  pitch(t = this.dist) {
    return E3(0.66, 1.12, w3(this.minD, this.maxD, t));
  }
  update(t) {
    const a = 1 - Math.exp(-t * 9), o = this.map.size;
    this.tx = Math.min(o - 8, Math.max(8, this.tx)), this.tz = Math.min(o - 8, Math.max(8, this.tz)), this.tdist = Math.min(this.maxD, Math.max(this.minD, this.tdist)), this.x += (this.tx - this.x) * a, this.z += (this.tz - this.z) * a, this.yaw += (this.tyaw - this.yaw) * a, this.dist += (this.tdist - this.dist) * a;
    const s = this.pitch(), i = Math.max(Be(this.map, this.x, this.z), 0), r = Math.cos(s) * this.dist;
    this.cam.position.set(this.x + Math.sin(this.yaw) * r, i + Math.sin(s) * this.dist, this.z + Math.cos(this.yaw) * r), this.cam.lookAt(this.x, i + 0.6, this.z), this.cam.updateMatrixWorld();
  }
  /** arrasta a câmera em pixels de tela */
  pan(t, a, o) {
    const s = this.pitch(), i = 0.77 * this.dist / o, r = Math.cos(this.yaw), n = -Math.sin(this.yaw), c = -Math.sin(this.yaw), d = -Math.cos(this.yaw);
    this.tx += (-t * r + a * c / Math.sin(s)) * i, this.tz += (-t * n + a * d / Math.sin(s)) * i;
  }
  setAspect(t, a) {
    this.cam.aspect = t / a, this.cam.fov = t / a < 1 ? 55 : 42, this.cam.updateProjectionMatrix();
  }
  /** posição no chão sob um ponto da tela (marcha ao longo do raio e refina) */
  ground(t, a, o, s) {
    const i = new We(t / o * 2 - 1, -(a / s) * 2 + 1, 0.5).unproject(this.cam), r = this.cam.position.clone(), n = i.sub(r).normalize();
    let c = 0, d = 0;
    const h = this.map.size;
    for (let u = 0; u < 400; u++) {
      c += 0.6 + c * 0.01;
      const f = r.x + n.x * c, m = r.y + n.y * c, g = r.z + n.z * c;
      if (f < -20 || g < -20 || f > h + 20 || g > h + 20 || c > 900) return null;
      if (m <= Math.max(Be(this.map, f, g), -0.1)) {
        let p = d, v = c;
        for (let k = 0; k < 12; k++) {
          const M = (p + v) / 2;
          r.y + n.y * M <= Math.max(Be(this.map, r.x + n.x * M, r.z + n.z * M), -0.1) ? v = M : p = M;
        }
        return new We(r.x + n.x * v, r.y + n.y * v, r.z + n.z * v);
      }
      d = c;
    }
    return null;
  }
  toScreen(t, a, o, s, i, r) {
    r.set(t, a, o).project(this.cam);
    const n = r.z < 1;
    return r.set((r.x + 1) / 2 * s, (1 - r.y) / 2 * i, n ? 1 : 0), r;
  }
}
const Zu = [
  { grassA: "#6fa84a", grassB: "#93c25a", leaf: "#7cbc4c", leafAmt: 1, crop: 0.32, cropC: "#86c457", flower: 1, snow: 0, sun: "#fff2dc", sunI: 2.7, elev: 0.95, top: "#78ade0", hor: "#d3e6ef", hS: "#cfe6ff", hG: "#6b7a4a", hI: 1, fog: "#cfe2eb", sh: "#5cb8b2", dp: "#1f6079", w: [0, 0, 1] },
  { grassA: "#86a845", grassB: "#bcae57", leaf: "#4f8a3a", leafAmt: 1, crop: 1, cropC: "#e3bf52", flower: 0.3, snow: 0, sun: "#fff0d0", sunI: 3, elev: 1.1, top: "#64a2de", hor: "#d9e7ee", hS: "#d6ebff", hG: "#7a7a4a", hI: 1.05, fog: "#d4e3ea", sh: "#62c0b4", dp: "#1d6a80", w: [0, 0, 0] },
  { grassA: "#8f9a4c", grassB: "#ad8b47", leaf: "#d4782f", leafAmt: 0.82, crop: 0.14, cropC: "#b99a5c", flower: 0, snow: 0, sun: "#ffd6a6", sunI: 2.55, elev: 0.72, top: "#8aa8c6", hor: "#e6d9c4", hS: "#e8dccb", hG: "#7a5f3a", hI: 1, fog: "#e0d4c2", sh: "#5aa9a2", dp: "#235a6e", w: [0, 1, 0] },
  { grassA: "#7e8a6c", grassB: "#8d9079", leaf: "#6b5a45", leafAmt: 0, crop: 0, cropC: "#9a8a6a", flower: 0, snow: 1, sun: "#e9f0ff", sunI: 2.15, elev: 0.5, top: "#98b0c6", hor: "#e6ebee", hS: "#e6eef8", hG: "#8b9096", hI: 1.2, fog: "#e1e7ec", sh: "#4f8f98", dp: "#1f4a5e", w: [1, 0, 0] }
], O3 = [
  { grassA: "#5f9e3e", grassB: "#86b84c", leaf: "#6aa848", leafAmt: 1, crop: 0.32, cropC: "#86c457", flower: 0.6, snow: 0, sun: "#fff0d4", sunI: 2.9, elev: 1, top: "#6aa6e2", hor: "#ead9b8", hS: "#d8e8fb", hG: "#8a7a52", hI: 1, fog: "#e6dcc4", sh: "#5cb8b2", dp: "#1f6079", w: [0, 0, 0] },
  { grassA: "#7aa040", grassB: "#b0a650", leaf: "#4f8a3a", leafAmt: 1, crop: 1, cropC: "#e3bf52", flower: 0.2, snow: 0, sun: "#ffecc6", sunI: 3.15, elev: 1.15, top: "#5a9ddf", hor: "#efdcb4", hS: "#dbeafc", hG: "#94804e", hI: 1.05, fog: "#ecdfc0", sh: "#62c0b4", dp: "#1d6a80", w: [0, 0, 0] },
  { grassA: "#869a42", grassB: "#b09a4e", leaf: "#5a8a3c", leafAmt: 1, crop: 0.5, cropC: "#cdb05a", flower: 0, snow: 0, sun: "#ffe2b4", sunI: 2.85, elev: 0.95, top: "#6aa0d6", hor: "#ecd6ae", hS: "#e4e2d8", hG: "#8a7448", hI: 1, fog: "#e8d8b8", sh: "#5aa9a2", dp: "#235a6e", w: [0, 0, 0] },
  { grassA: "#4f9a3c", grassB: "#73b048", leaf: "#5a9a42", leafAmt: 1, crop: 0, cropC: "#9a8a6a", flower: 0.3, snow: 0, sun: "#fff4dc", sunI: 2.7, elev: 0.85, top: "#7aaee0", hor: "#e2dcc8", hS: "#dcecfa", hG: "#7a7450", hI: 1.05, fog: "#dfdccc", sh: "#b8a476", dp: "#7a6a48", w: [0, 0, 0] }
  // a cheia: a água barrenta do Nilo cheio (o lodo fértil)
], R3 = Zu.map((e, t) => t === 3 ? { ...e, grassA: "#6c8f4e", grassB: "#86a05c", hG: "#7c8a5c" } : e), ih = 7, rh = ["grassA", "grassB", "leaf", "cropC", "sun", "top", "hor", "hS", "hG", "fog", "sh", "dp"], nh = ["leafAmt", "crop", "flower", "snow", "sunI", "elev", "hI"];
class q3 {
  /** tipo: o mapa (D47: as estações do Vale do Nilo; D51: as da Ática) */
  constructor(t, a = "lacio") {
    x(this, "c", {});
    x(this, "n", {});
    x(this, "w", [0, 0, 0]);
    x(this, "tmp", new kt());
    x(this, "tab");
    this.tab = a === "nilo" ? O3 : a === "atica" ? R3 : Zu;
    const o = this.tab[t];
    for (const s of rh) this.c[s] = Ta(o[s]);
    for (const s of nh) this.n[s] = o[s];
    this.w = [...o.w];
  }
  /** aproxima-se da estação atual em alguns segundos */
  update(t, a, o) {
    const s = this.tab[a], i = 1 - Math.exp(-t * 0.3);
    for (const c of rh) this.c[c].lerp(this.tmp.set(s[c]), i);
    for (const c of nh) this.n[c] += (s[c] - this.n[c]) * i;
    for (let c = 0; c < 3; c++) this.w[c] += (s.w[c] - this.w[c]) * i;
    const r = this.c, n = this.n;
    vt.uGrassA.value.copy(r.grassA), vt.uGrassB.value.copy(r.grassB), vt.uLeafColor.value.copy(r.leaf), vt.uCropColor.value.copy(r.cropC), vt.uLeaf.value = n.leafAmt, vt.uCrop.value = n.crop, vt.uFlower.value = n.flower, vt.uSnow.value = n.snow, vt.uFruit.value = Math.max(0, 1 - n.snow * 1.6), vt.uShallow.value.copy(r.sh), vt.uDeep.value.copy(r.dp), o.sun.color.copy(r.sun), o.sun.intensity = n.sunI, o.hemi.color.copy(r.hS), o.hemi.groundColor.copy(r.hG), o.hemi.intensity = n.hI, o.sky.uniforms.uTop.value.copy(r.top), o.sky.uniforms.uHor.value.copy(r.hor), o.fog.color.copy(r.fog);
  }
  get elev() {
    return this.n.elev;
  }
}
const N3 = `uniform sampler2D uFow; uniform float uFowOn; uniform float uWorld; uniform float uPR; uniform float uSize;
attribute float aK; attribute float aS; varying float vK; varying float vF;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float f = texture2D(uFow, position.xz / uWorld).r; vF = mix(1.0, 0.3 + 0.7 * smoothstep(0.35, 0.75, f), uFowOn); vK = aK;
  gl_PointSize = min(uSize * aS * uPR * 260.0 / -mv.z, 14.0 * uPR); }`, B3 = `uniform vec3 uColA; uniform vec3 uColB; uniform float uAmt; varying float vK; varying float vF;
void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.3, d) * uAmt * vF;
  if (a < 0.01) discard; gl_FragColor = vec4(mix(uColA, uColB, vK), a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
class F3 {
  constructor(t, a = 1) {
    x(this, "group", new Xs());
    /** D51: a neve só cai sobre o chão acima desta altura (na Ática, o alto dos morros; no Lácio, em toda parte) */
    x(this, "neveAcima", -1 / 0);
    x(this, "list");
    this.map = t, this.list = [
      this.make(Math.round(1500 * a), 0.55, "#ffffff", "#e8eef6", 2.2, 0.4, 30),
      // neve
      this.make(Math.round(220 * a), 0.85, "#d9772f", "#b8452a", 0.9, 1.4, 11),
      // folhas
      this.make(Math.round(110 * a), 0.62, "#f49ac0", "#e2709c", 0.6, 1.1, 6)
      // pétalas (bem rosadas, para não parecer neve)
    ];
  }
  make(t, a, o, s, i, r, n) {
    t = Math.max(1, t);
    const c = new Float32Array(t * 3), d = new Float32Array(t), h = new Float32Array(t), u = new Float32Array(t);
    for (let p = 0; p < t; p++)
      c[p * 3] = (Math.random() - 0.5) * 90, c[p * 3 + 1] = -999, c[p * 3 + 2] = (Math.random() - 0.5) * 90, d[p] = Math.random(), h[p] = Math.random() * 100, u[p] = 0.7 + Math.random() * 0.6;
    const f = new Xo();
    f.setAttribute("position", new ja(c, 3).setUsage(Qt)), f.setAttribute("aK", new ja(d, 1)), f.setAttribute("aS", new ja(u, 1));
    const m = new Hc({ transparent: !0, depthWrite: !1, uniforms: { uFow: vt.uFow, uFowOn: vt.uFowOn, uWorld: vt.uWorld, uPR: { value: 1 }, uSize: { value: a }, uColA: { value: Ta(o) }, uColB: { value: Ta(s) }, uAmt: { value: 0 } }, vertexShader: N3, fragmentShader: B3 }), g = new jh(f, m);
    return g.frustumCulled = !1, g.renderOrder = 4, g.visible = !1, this.group.add(g), { p: g, pos: c, seed: h, n: t, use: t, fall: i, sway: r, m, hMax: n };
  }
  /** quantidade de partículas (qualidade gráfica) */
  setScale(t) {
    for (const a of this.list)
      a.use = Math.max(1, Math.round(a.n * t)), a.p.geometry.setDrawRange(0, a.use);
  }
  setPixelRatio(t) {
    for (const a of this.list) a.m.uniforms.uPR.value = t;
  }
  update(t, a, o, s, i) {
    this.list.forEach((r, n) => {
      if (r.m.uniforms.uAmt.value = o[n], o[n] < 0.01) {
        r.p.visible = !1;
        return;
      }
      r.p.visible = !0;
      for (let c = 0; c < r.use; c++) {
        const d = r.seed[c];
        let h = r.pos[c * 3], u = r.pos[c * 3 + 1], f = r.pos[c * 3 + 2];
        u -= r.fall * t * (0.7 + d % 1 * 0.6), h += (Math.sin(a + d) * r.sway + 0.4) * t, f += Math.cos(a * 0.8 + d) * r.sway * 0.5 * t;
        const m = h - s, g = f - i;
        m > 45 && (h -= 90), m < -45 && (h += 90), g > 45 && (f -= 90), g < -45 && (f += 90);
        const p = Be(this.map, h, f);
        (u < p || u > p + r.hMax + 4) && (u = p + r.hMax * (0.45 + Math.random() * 0.55)), n === 0 && p < this.neveAcima && (u = 1e4), r.pos[c * 3] = h, r.pos[c * 3 + 1] = u, r.pos[c * 3 + 2] = f;
      }
      r.p.geometry.attributes.position.needsUpdate = !0;
    });
  }
}
const _3 = 0.5, hi = [
  { key: "high", pr: 2, shadow: 2048, trees: 1, tufts: 1, weather: 1 },
  { key: "medium", pr: 1.5, shadow: 1024, trees: 0.75, tufts: 0.5, weather: 0.55 },
  { key: "low", pr: 1, shadow: 0, trees: 0.55, tufts: 0, weather: 0.25 }
], D3 = { move: "#9dffc4", attack: "#ff7a5c", work: "#ffd166" };
class Qu {
  constructor(t, a, o) {
    x(this, "renderer");
    x(this, "scene", new wm());
    x(this, "camera");
    x(this, "sun");
    x(this, "hemi");
    x(this, "sky");
    x(this, "skyMat");
    x(this, "nature");
    x(this, "units", new I5());
    x(this, "buildings", new z3());
    x(this, "flames", new T3());
    x(this, "particles");
    x(this, "projectiles", new P3());
    x(this, "weather");
    x(this, "seasons");
    /** a água dos rios e do lago (D47: no Nilo, ela sobe na cheia) */
    x(this, "water");
    x(this, "fowTex");
    x(this, "fowData");
    x(this, "fogOn", !0);
    x(this, "ghost");
    x(this, "foot");
    x(this, "ghostKey", "");
    x(this, "pings", []);
    x(this, "pingI", 0);
    x(this, "rally");
    x(this, "rallyFlag");
    x(this, "shadowExt", 0);
    x(this, "lastFogTick", -1);
    x(this, "q", 0);
    x(this, "metalOn", !1);
    x(this, "silverOn", !1);
    // prévia do muro desenhado (D35): uma malha por desenho de bloco (a paliçada e a muralha de tufo mudam com os vizinhos);
    // a estrada (M3) tem as suas camadas (acompanham o chão)
    x(this, "wallGhosts", /* @__PURE__ */ new Map());
    x(this, "ghostMat", null);
    x(this, "ghostMatX", null);
    x(this, "roadGhost", null);
    x(this, "roadGhostX", null);
    this.world = a, this.me = o;
    const s = a.map, i = s.size;
    this.renderer = t, this.scene.fog = new Am(13624043, 130, 360), this.fowData = new Uint8Array(new ArrayBuffer(i * i)), this.fowTex = new zm(this.fowData, i, i, Tm, Cm), this.fowTex.magFilter = this.fowTex.minFilter = $m, this.fowTex.needsUpdate = !0, vt.uFow.value = this.fowTex, vt.uWorld.value = i, this.skyMat = new Hc({
      side: Sm,
      depthWrite: !1,
      fog: !1,
      uniforms: { uTop: { value: Ta("#78ade0") }, uHor: { value: Ta("#d3e6ef") } },
      vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; varying vec3 vD; void main(){ float t = pow(clamp(vD.y, 0.0, 1.0), 0.55); gl_FragColor = vec4(mix(uHor, uTop, t), 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
    }), this.sky = new ho(new Ai(600, 24, 12), this.skyMat), this.sky.renderOrder = -10, this.scene.add(this.sky), this.hemi = new Pm(13625087, 7043658, 1), this.scene.add(this.hemi), this.sun = new Em(16773852, 2.7), this.sun.castShadow = !0, this.sun.shadow.bias = -4e-4, this.sun.shadow.normalBias = 0.04, this.scene.add(this.sun, this.sun.target), this.water = Jp(s), this.scene.add(Yp(s), this.water), this.nature = i2(s, a.players[o]?.civ === "egito"), this.scene.add(this.nature.group);
    for (const d of this.nature.metal) d.visible = a.players[o].era >= 2;
    for (const d of this.nature.silver) d.visible = a.players[o].era >= rt;
    this.syncNature(), this.scene.add(this.buildings.group, this.flames.mesh, this.projectiles.group, this.units.group), this.particles = new S3({ uFow: vt.uFow, uFowOn: vt.uFowOn, uWorld: vt.uWorld }, 600), this.scene.add(this.particles.points), this.projectiles.impacto = (d, h, u, f) => {
      f === "boulder" && this.seen(d, u) && this.particles.puff(d, h - 0.2, u, !1);
    }, this.weather = new F3(s), this.scene.add(this.weather.group), this.seasons = new q3(a.season, s.tipo), vt.uSnowLine.value = s.tipo === "atica" ? ih : -100, this.weather.neveAcima = s.tipo === "atica" ? ih - 1 : -1 / 0, this.ghost = new ho(new Xo(), new Yi({ vertexColors: !0, transparent: !0, opacity: 0.62, depthWrite: !1, flatShading: !0 })), this.ghost.visible = !1, this.ghost.renderOrder = 7, this.foot = new ho(new ki(1, 1).rotateX(-Math.PI / 2), new Os({ color: 7331978, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, toneMapped: !1 })), this.foot.visible = !1, this.foot.renderOrder = 6, this.scene.add(this.ghost, this.foot);
    const r = new Lh(0.3, 0.55, 28).rotateX(-Math.PI / 2);
    for (let d = 0; d < 4; d++) {
      const h = new ho(r, new Os({ color: 16777215, transparent: !0, opacity: 0, depthWrite: !1, toneMapped: !1 }));
      h.renderOrder = 6, h.visible = !1, this.scene.add(h), this.pings.push({ m: h, t: 0 });
    }
    this.rally = new Xs(), this.rally.add(new ho(new ra(0.04, 0.04, 1.6, 5).translate(0, 0.8, 0), new Yi({ color: 7229239 }))), this.rallyFlag = new ho(new Rt(0.5, 0.34, 0.03).translate(0.27, 1.38, 0), new Os({ color: 16777215, toneMapped: !1 })), this.rally.add(this.rallyFlag), this.rally.visible = !1, this.scene.add(this.rally);
    const n = a.players[o].start, c = i / 2;
    this.camera = new I3(s, n.x + (c - n.x) * 0.06, n.z + (c - n.z) * 0.06, Math.atan2(n.x - c, n.z - c)), this.updateFog(!0);
  }
  /** um só renderizador para todas as partidas (o iPhone limita quantos contextos WebGL existem) */
  static makeRenderer(t) {
    const a = new Im({ canvas: t, antialias: !0, powerPreference: "high-performance" });
    return a.outputColorSpace = Fh, a.toneMapping = Om, a.toneMappingExposure = 1.08, a.shadowMap.enabled = !0, a.shadowMap.type = Rm, a;
  }
  /** árvores cortadas, pedras acabadas e frutos (ao carregar um jogo salvo) */
  syncNature() {
    const t = this.world;
    for (const a of t.map.res) {
      const o = a.z * t.size + a.x;
      t.resKind[o] === 0 ? this.nature.removeRes(o) : t.resKind[o] === na && t.resAmt[o] <= 0 && this.nature.setBerries(o, !1);
    }
  }
  setQuality(t) {
    this.q = t;
    const a = hi[t], o = Math.min(window.devicePixelRatio || 1, a.pr);
    this.renderer.setPixelRatio(o), this.sun.castShadow = a.shadow > 0, a.shadow > 0 && this.sun.shadow.mapSize.x !== a.shadow && (this.sun.shadow.mapSize.set(a.shadow, a.shadow), this.sun.shadow.map?.dispose(), this.sun.shadow.map = null), this.nature.setDensity(a.trees, a.tufts), this.particles.mat.uniforms.uPR.value = o, this.weather.setPixelRatio(o), this.weather.setScale(a.weather);
  }
  get quality() {
    return this.q;
  }
  resize(t, a) {
    this.renderer.setSize(t, a, !1), this.camera.setAspect(t, a);
  }
  setFog(t) {
    this.fogOn = t, vt.uFowOn.value = t ? 1 : 0;
  }
  seen(t, a) {
    if (!this.fogOn) return !0;
    const o = this.world.size, s = Math.floor(t), i = Math.floor(a);
    return s >= 0 && i >= 0 && s < o && i < o && this.world.vis[this.me][i * o + s] === 1;
  }
  /** acontecimentos da simulação que mudam a cena */
  consume(t) {
    const a = this.world, o = a.map;
    for (const s of t) switch (s.t) {
      case "tree":
        this.nature.removeTree(s.k);
        break;
      case "res": {
        const i = s.k;
        a.resKind[i] === 0 ? this.nature.removeRes(i) : a.resKind[i] === na && this.nature.setBerries(i, a.resAmt[i] > 0);
        break;
      }
      case "death":
        if (s.kind < Se) {
          const i = s.x / 256, r = s.z / 256;
          this.seen(i, r) && this.particles.puff(i, Be(o, i, r), r, !1);
        }
        break;
      case "built":
      case "gone": {
        const i = a.x[s.e] / 256, r = a.z[s.e] / 256;
        this.seen(i, r) && this.particles.puff(i, Be(o, i, r), r, !0);
        break;
      }
      case "proj": {
        const i = s.x0 / 256, r = s.z0 / 256, n = s.x1 / 256, c = s.z1 / 256;
        (this.seen(i, r) || this.seen(n, c)) && this.projectiles.add(a, i, r, n, c, s.ticks, s.kind, s.gap / 256, s.tk, s.te, s.h, s.de);
        break;
      }
      case "age":
        if (s.player === this.me && s.era >= 2) for (const i of this.nature.metal) i.visible = !0;
        if (s.player === this.me && s.era >= rt) for (const i of this.nature.silver) i.visible = !0;
        break;
    }
  }
  /** prévia do muro (ou da estrada): um bloco por tile, na ordem do desenho. Verde onde dá para construir, vermelho onde não dá;
   *  os blocos depois de `drawn` (a linha reta até o cursor, ainda não posta) ficam mais claros. key: o que se desenha
   *  (sem ela, o muro da era: paliçada, muralha de pedra ou de tufo) */
  setWallGhost(t, a = [], o = t?.length ?? 0, s) {
    for (const p of this.wallGhosts.values()) p.count = 0;
    this.roadGhost?.begin(), this.roadGhostX?.begin();
    const i = this.world, r = i.size, n = i.players[this.me].era, c = new kt(), d = new Set(t ?? []), h = s ?? i.muroDaEra(n) ?? "palisade", u = (p) => c.set(a[p] ? p < o ? "#c6ffd4" : "#f4fff6" : "#ff8f80");
    if (t?.length && h === "road") {
      this.roadGhost || (this.roadGhost = new Ac(kc(i.map.hstep, { transparent: !0, opacity: 0.66, depthWrite: !1 }, { NO_SNOW: "" }), Ja * 2, !0, 7), this.roadGhostX = new Ac(kc(i.map.hstep, { transparent: !0, opacity: 0.55, depthWrite: !1, depthTest: !1 }, { NO_SNOW: "" }), Ja * 2, !0, 8), this.scene.add(this.roadGhost.group, this.roadGhostX.group));
      for (let p = 0; p < t.length; p++) {
        const v = t[p], k = v % r, M = Math.floor(v / r);
        (a[p] ? this.roadGhost : this.roadGhostX).add(i.map, k, M, Yu(i, k, M, d), 1, u(p));
      }
    }
    if (this.roadGhost?.end(), this.roadGhostX?.end(), !t?.length || h === "road") return;
    this.ghostMat ?? (this.ghostMat = new Yi({ vertexColors: !0, transparent: !0, opacity: 0.62, depthWrite: !1, flatShading: !0 })), this.ghostMatX ?? (this.ghostMatX = new Yi({ vertexColors: !0, transparent: !0, opacity: 0.55, depthWrite: !1, depthTest: !1, flatShading: !0 }));
    const f = (p) => {
      const v = i.bAt[p] - 1;
      return v >= 0 && i.isBuilding(v) && i.owner[v] === this.me && i.bdef(v).wall;
    }, m = (p) => {
      const v = i.bAt[p] - 1;
      return f(p) && i.bdef(v).key !== "palisade";
    }, g = i.players[this.me]?.civ ?? "roma";
    for (let p = 0; p < t.length; p++) {
      const v = t[p], k = v % r, M = Math.floor(v / r), y = k + 0.5, T = M + 0.5;
      let z = -1;
      if (h === "palisade" || h === "tufa") {
        z = 0;
        const S = ($, P, E) => {
          if ($ < 0 || P < 0 || $ >= r || P >= r) return;
          const O = P * r + $;
          (d.has(O) || f(O)) && (z |= E), !d.has(O) && m(O) && (z |= E << 4);
        };
        S(k + 1, M, 1), S(k - 1, M, 2), S(k, M + 1, 4), S(k, M - 1, 8), h === "tufa" && (z &= 15);
      }
      const C = (h === "palisade" || h === "tufa" ? h + "/" + z : pr(h, n, g)) + (a[p] ? "" : "/x");
      let A = this.wallGhosts.get(C);
      A || (A = new it(h === "tufa" ? t3(z) : Gn(h, n, z, g), a[p] ? this.ghostMat : this.ghostMatX, Ja * 2), A.renderOrder = a[p] ? 7 : 8, A.frustumCulled = !1, A.count = 0, this.wallGhosts.set(C, A), this.scene.add(A)), !(A.count >= Ja * 2) && (A.setMatrixAt(A.count, new ht().makeTranslation(y, Be(i.map, y, T), T)), A.setColorAt(A.count, u(p)), A.count++);
    }
    for (const p of this.wallGhosts.values())
      p.instanceMatrix.needsUpdate = !0, p.instanceColor && (p.instanceColor.needsUpdate = !0);
  }
  /** prévia da construção: canto (tx, tz), verde se dá para construir */
  setGhost(t, a = 0, o = 0, s = !0) {
    if (!t) {
      this.ghost.visible = this.foot.visible = !1;
      return;
    }
    const i = xe[et[t]], r = this.world.players[this.me].era, n = this.world.players[this.me].civ, c = pr(t, r, n);
    c !== this.ghostKey && (this.ghost.geometry = Gn(t, r, -1, n), this.ghostKey = c);
    const d = a + i.size / 2, h = o + i.size / 2, u = Be(this.world.map, d, h);
    this.ghost.position.set(d, u, h), this.ghost.visible = !0, this.ghost.material.color.set(s ? "#d8ffe2" : "#ff8f80"), this.foot.position.set(d, u + 0.12, h), this.foot.scale.set(i.size, 1, i.size), this.foot.visible = !0, this.foot.material.color.set(s ? "#6fe08a" : "#e0533c");
  }
  ping(t, a, o) {
    const s = this.pings[this.pingI++ % this.pings.length];
    s.t = 0.7, s.m.position.set(t, Be(this.world.map, t, a) + 0.08, a), s.m.material.color.set(D3[o]), s.m.visible = !0;
  }
  render(t, a, o, s) {
    const i = this.world, r = this.camera;
    vt.uTime.value = s, r.update(t), this.seasons.update(t, i.season, { sun: this.sun, hemi: this.hemi, sky: this.skyMat, fog: this.scene.fog });
    const n = i.map.tipo === "nilo" && i.season === 3 ? _3 : 0;
    this.water.position.y += (n - this.water.position.y) * (1 - Math.exp(-t * 0.25)), vt.uCheia.value = this.water.position.y;
    const c = 2.25, d = this.seasons.elev;
    this.sun.position.set(r.x + Math.cos(c) * Math.cos(d) * 120, Math.sin(d) * 120, r.z + Math.sin(c) * Math.cos(d) * 120), this.sun.target.position.set(r.x, 0, r.z), this.sun.target.updateMatrixWorld();
    const h = Math.round(Math.min(90, Math.max(28, r.dist * 0.95)) / 4) * 4;
    if (h !== this.shadowExt) {
      this.shadowExt = h;
      const g = this.sun.shadow.camera;
      g.left = -h, g.right = h, g.top = h, g.bottom = -h, g.near = 1, g.far = 300, g.updateProjectionMatrix();
    }
    this.sky.position.copy(r.cam.position), this.updateFog();
    const u = i.players[this.me].era >= 2, f = i.players[this.me].era >= rt;
    if (u !== this.metalOn) {
      this.metalOn = u;
      for (const g of this.nature.metal) g.visible = u;
    }
    if (f !== this.silverOn) {
      this.silverOn = f;
      for (const g of this.nature.silver) g.visible = f;
    }
    this.buildings.update(i, this.me, this.fogOn, s), this.units.update(i, a, t, o, this.me, this.fogOn, s, r.cam.quaternion), this.flames.update(this.buildings.fires, s), this.particles.smoke(t, this.buildings.smokes), this.particles.update(t), this.projectiles.update(t), this.weather.update(t, s, this.seasons.w, r.x, r.z);
    for (const g of this.pings) if (g.t > 0) {
      g.t -= t;
      const p = 1 - Math.max(0, g.t) / 0.7;
      g.m.scale.setScalar(1.4 - p * 0.8), g.m.material.opacity = Math.max(0, 1 - p), g.t <= 0 && (g.m.visible = !1);
    }
    let m = -1;
    if (o.size === 1) {
      const g = o.values().next().value;
      i.isBuilding(g) && i.owner[g] === this.me && i.rallyX[g] >= 0 && (m = g);
    }
    if (m >= 0) {
      const g = i.rallyX[m] / 256, p = i.rallyZ[m] / 256;
      this.rally.position.set(g, Be(i.map, g, p), p), this.rally.visible = !0, this.rallyFlag.rotation.y = Math.sin(s * 1.4) * 0.2, this.rallyFlag.material.color.set(i.players[this.me].color);
    } else this.rally.visible = !1;
    this.renderer.render(this.scene, r.cam);
  }
  updateFog(t = !1) {
    const a = this.world;
    if (!t && a.tick === this.lastFogTick) return;
    this.lastFogTick = a.tick;
    const o = a.vis[this.me], s = a.explored[this.me], i = this.fowData;
    for (let r = 0; r < i.length; r++) i[r] = o[r] ? 255 : s[r] ? 128 : 0;
    this.fowTex.needsUpdate = !0;
  }
  /** libera a memória da placa de vídeo ao sair da partida */
  dispose() {
    this.scene.traverse((t) => {
      const a = t;
      a.geometry && a.geometry.dispose();
      const o = a.material;
      Array.isArray(o) ? o.forEach((s) => s.dispose()) : o?.dispose();
    }), this.fowTex.dispose(), this.sun.shadow.map?.dispose(), this.renderer.renderLists.dispose();
  }
}
const pd = {
  "res.food": "Food",
  "res.wood": "Wood",
  "res.stone": "Stone",
  "res.metal": "Metal",
  "res.coins": "Coins",
  "res.pop": "Population",
  "pop.tip": "Population: {n} of {cap} (this era allows up to {max})",
  "era.0": "Stone Age",
  "era.1": "Neolithic",
  "era.2": "Age of Metals",
  "era.3": "Kingdom",
  "era.4": "Republic",
  "era.5": "Empire",
  "era.1.to": "the Neolithic",
  "era.2.to": "the Age of Metals",
  "era.3.to": "the Kingdom",
  "era.4.to": "the Republic",
  "era.5.to": "the Empire",
  "era.1.in": "the Neolithic",
  "era.2.in": "the Age of Metals",
  "era.3.in": "the Kingdom",
  "era.4.in": "the Republic",
  "era.5.in": "the Empire",
  "season.0": "Spring",
  "season.1": "Summer",
  "season.2": "Autumn",
  "season.3": "Winter",
  "cal.year": "Year {y}",
  "tribe.0": "Red tribe",
  "tribe.1": "Blue tribe",
  "tribe.2": "Yellow tribe",
  "tribe.3": "Purple tribe",
  "tribe.6": "Barbarians",
  "tribe.wild": "Wild animal",
  "tribe.you": "Your tribe",
  "unit.villager": "Gatherer",
  "unit.warrior": "Club Warrior",
  "unit.hunter": "Hunter",
  "unit.dog": "Dog",
  "unit.axeman": "Axe Warrior",
  "unit.archer": "Archer",
  "unit.spearman": "Spearman",
  "unit.deer": "Deer",
  "unit.boar": "Wild Boar",
  "unit.wolf": "Wolf",
  "unit.aurochs": "Aurochs",
  "unit.barbarian": "Barbarian",
  "unit.carcass": "Hunted game",
  "unit.villager.d": "Gathers food, wood and stone, hunts and builds.",
  "unit.warrior.d": "Basic fighter with a club.",
  "unit.hunter.d": "Throws spears from afar.",
  "unit.dog.d": "Fast scout that sees far.",
  "unit.axeman.d": "Stronger fighter with a stone axe.",
  "unit.archer.d": "Shoots arrows from afar.",
  "unit.spearman.d": "Strong against animals and horsemen.",
  "unit.deer.d": "Runs away when hit. {food} food.",
  "unit.boar.d": "Fights back! {food} food.",
  "unit.wolf.d": "Dangerous. Hunts people who come close.",
  "unit.aurochs.d": "Huge and strong. {food} food.",
  "unit.barbarian.d": "Attacks every tribe.",
  "unit.carcass.d": "Gatherers can take {food} food from it.",
  "bld.center": "Village Center",
  "bld.house": "House",
  "bld.depot": "Storehouse",
  "bld.military": "Training Ground",
  "bld.farm": "Wheat Field",
  "bld.pen": "Sheep Pen",
  "bld.sanctuary": "Shrine",
  "bld.camp": "Barbarian Camp",
  "bld.center.d": "Trains gatherers and receives resources. Advance to the next era here.",
  "bld.house.d": "Room for {n} more people.",
  "bld.depot.d": "Gatherers drop resources here. Build it near trees or stone.",
  "bld.military.d": "Trains warriors.",
  "bld.farm.d": "One gatherer farms it. Gives food all year, except in winter.",
  "bld.pen.d": "The sheep give food by themselves (not in winter).",
  "bld.sanctuary.d": "Slowly heals your people nearby.",
  "bld.camp.d": "Destroy it to take its loot.",
  "do.idle": "Waiting for orders",
  "do.forage": "Looking for food",
  "do.move": "Walking",
  "do.wood": "Cutting wood",
  "do.berry": "Picking berries",
  "do.stone": "Mining stone",
  "do.metal": "Mining metal",
  "do.farm": "Farming",
  "do.meat": "Taking the meat",
  "do.hunt": "Hunting",
  "do.build": "Building",
  "do.fight": "Fighting",
  "do.return": "Carrying {n} {res} home",
  "do.amove": "Marching",
  "do.flee": "Running away!",
  "msg.fuga": "Your gatherers are running from enemies!",
  "info.hp": "Health",
  "info.building": "Under construction",
  "info.queue": "Training",
  "info.food": "Food",
  "info.farmer": "Farmer: {who}",
  "info.yes": "working",
  "info.no": "nobody — send a gatherer",
  "sel.none": "Nothing selected",
  "sel.many": "{n} selected",
  "sel.clear": "Clear selection",
  "cmd.build": "Build",
  "cmd.back": "Back",
  "cmd.stop": "Stop",
  "cmd.disband": "Disband",
  "cmd.disband.ok": "Confirm",
  "cmd.disband.d": "The chosen units leave the tribe and free their places (the cost does not come back). Press twice to confirm; on a computer, the Delete key also works.",
  "msg.dispensada": "1 unit left the tribe.",
  "msg.dispensadas": "{n} units left the tribe.",
  "cmd.food": "Find food",
  "cmd.food.d": "The gatherer looks for food by itself and does not stand still: meat on the ground, free fields and berries. In winter fields and berries rest, so it goes hunting deer.",
  "cmd.food.off": "On: this gatherer looks for food by itself. Press again to turn it off.",
  "cmd.rally": "Gather point",
  "cmd.ageup": "Advance to {era}",
  "cmd.aging": "Advancing to {era}…",
  "cmd.cancelQueue": "Cancel the last one",
  "cmd.place": "Build here",
  "cmd.cancel": "Cancel",
  "why.cost": "Not enough {res}.",
  "why.pop": "Build more houses to train more people.",
  "why.popEra": "Population limit of this era reached.",
  "why.queue": "The line is full (5).",
  "why.age": "First build 2 different kinds of buildings of this era ({n}/2).",
  "why.ageBusy": "Already advancing.",
  "why.villager": "Select a gatherer to build.",
  "why.era": "Available in {era}.",
  "why.maxEra": "More eras are coming in the next updates.",
  "why.done": "Wait until it is built.",
  "place.mouse": "Click where to build · right-click to cancel · hold Shift to build more",
  "place.touch": "Tap where to build, then confirm",
  "place.bad": "Can't build there.",
  "rally.hint": "Tap where the new people should go",
  "rally.set": "Gather point set.",
  "btn.idle": "Idle",
  "btn.army": "Army",
  "btn.home": "Home",
  "btn.fog": "Fog",
  "btn.help": "Help",
  "btn.menu": "Menu",
  "q.high": "High",
  "q.medium": "Medium",
  "q.low": "Low",
  "q.auto": "Graphics set to {q} ({fps} fps)",
  "q.label": "Graphics",
  "hint.mouse": "Left-click to select · right-click on a tree, bush, animal or the ground to give an order · drag to select many · WASD to move the view · wheel to zoom · Q/E to rotate",
  "hint.touch": "Tap to select · then tap a tree, bush, animal or the ground to give an order · drag to move the view · hold and drag to select many · pinch to zoom",
  "msg.built": "{b} is ready.",
  "msg.hunger": "Hunger! There was not enough food for the winter: your people work slower.",
  "msg.spring": "Spring: fields and bushes give food again.",
  "msg.winter": "Winter: every person eats {n} food each month. Fields and berries rest.",
  "msg.winterSoon": "Winter starts next month. Store food!",
  "msg.underAttack": "We are under attack!",
  "msg.campLoot": "Barbarian camp destroyed: +200 food and +150 wood!",
  "msg.centerLost": "Our Village Center was destroyed!",
  "msg.centerDanger": "Our Village Center is falling! Defend it or the tribe loses.",
  "msg.popEra": "Population limit of this era reached.",
  "msg.popHouses": "Build more houses so your tribe can grow.",
  "msg.raidSoon": "Barbarians are coming!",
  "msg.defeated": "{p} was defeated.",
  "msg.youDefeated": "Your tribe was defeated.",
  "msg.ageMe": "Your tribe entered {era}!",
  "msg.ageOther": "{p} entered {era}.",
  "msg.go": "See",
  "menu.tagline": "From the Stone Age to Rome, Egypt and Greece",
  "menu.continue": "Continue",
  "menu.saved": "{era} · year {y} · {r} rivals",
  "menu.new": "New game",
  "menu.rivals": "Rival tribes",
  "menu.difficulty": "Difficulty",
  "diff.0": "Easy",
  "diff.1": "Normal",
  "diff.2": "Hard",
  "menu.start": "Start",
  "menu.back": "Back",
  "menu.credits": "Made by Bento, Jojô and Pai",
  "menu.local": "Your game is saved on this device.",
  "acct.checking": "Checking your account…",
  "acct.looking": "Looking for the saved game of this account…",
  "acct.yours": "Your account",
  "acct.savesHere": "Your game is saved in this account (and on this device).",
  "acct.switch": "See code or switch account",
  "acct.none": "No account",
  "acct.deviceOnly": "Your game is saved only on this device.",
  "acct.login": "Sign in or create an account",
  "acct.why": "With an account, you can continue on another device.",
  "acct.otherHint": "The game of the account {name} is saved in it. Sign in to continue it.",
  "save.inAccount": "Saved in the account {name}",
  "save.deviceOnly": "Saved only on this device",
  "save.adopt": "Game from this device, without an account: it moves to the account {name}",
  "new.inAccount": "The new game will be saved in the account {name}.",
  "new.deviceOnly": "The new game will be saved only on this device.",
  "new.replaces": "It takes the place of the saved game.",
  "acct.pauseAccount": "Saving in the account {name}.",
  "acct.pauseNone": "No account: saving only on this device.",
  "acct.pauseLogin": "Sign in to save in an account",
  "acct.pauseOther": "This game belongs to the account {name}. Sign in to it to save online; for now it is saved on this device.",
  "acct.pauseAdopt": "When you save, this game moves to the account {name}.",
  "pause.saving": "Saving…",
  "pause.savedBoth": "Saved in the account {name} and on this device.",
  "pause.savedLocalOnly": "Saved on this device. The account {name} did not answer; it will try again.",
  "pause.savedOther": "Saved on this device. This game belongs to the account {name}.",
  "pause.savedCloudOnly": "Saved in the account {name}. It did not fit on this device.",
  "pause.title": "Paused",
  "pause.resume": "Back to the game",
  "pause.save": "Save the game",
  "pause.saved": "Saved on this device.",
  "pause.saveFail": "Couldn't save on this device.",
  "pause.quit": "Save and leave",
  "pause.time": "{m} minutes played",
  "end.victory": "Victory!",
  "end.victory.d": "All rival tribes were defeated. Your people will be remembered.",
  "end.defeat": "Defeat",
  "end.defeat.d": "Your Village Center fell and your tribe was defeated. Try again!",
  "end.watch": "Keep watching",
  "end.menu": "Back to the menu",
  "carregando.titulo": "Getting the world ready",
  "carregando.voce": "Did you know?",
  "help.title": "How to play",
  "help.close": "Back to the game",
  "help.goal": "Goal: grow your tribe, survive the winters and destroy the Village Center of each rival tribe. If your Village Center falls, you lose. Reach the Neolithic to farm the land.",
  "help.l1": "Select gatherers and send them to berries, trees, stone or animals: they bring everything home by themselves.",
  "help.l2": "Build houses to grow, a storehouse near the trees and a training ground for warriors.",
  "help.l5.touch": "Touch and hold an icon to see its name and what it does.",
  "help.l5.mouse": "Rest the mouse on an icon to see its name and what it does.",
  "help.l6": "Trees, stone, berries and animals run out and do not come back. Wheat fields never run out.",
  "help.l7": '"Find food": the gatherer looks for food by itself; in winter it goes hunting.',
  "help.l3": "In winter each person eats food. Keep some stored!",
  "help.l4": "When 2 kinds of buildings are ready, the Village Center can advance to the next era.",
  "amigo.convidar": "Invite a friend",
  "amigo.convidar.d": "A friend joins your game with a code. You choose their role: Logistics Chief or Combat Leader.",
  "papel.logistica": "Logistics Chief",
  "papel.combate": "Combat Leader",
  "papel.logistica.d": "Gatherers, buildings, training, research, advancing the era and the market.",
  "papel.combate.d": "All the troops: move, attack and train more troops.",
  "papel.pergunta": "What will your friend's role be?",
  "papel.regra": "You get the other role. Both of you can train troops.",
  "papel.voltar": "Back",
  "papel.dele": "Your friend: {papel}",
  "papel.seu": "You: {papel}",
  "papel.trocar": "Swap roles",
  "papel.seuPapel": "Your role: {papel}",
  "papel.agora": "Now you are the {papel}.",
  "papel.voceE": "You are the {papel}.",
  "papel.quem": "{name} ({papel}) commands this.",
  "papel.soTreinar": "You can train troops here. The rest is up to {name} ({papel}).",
  "amigo.entrouComo": "{name} joined as {papel}!",
  "amigo.saiuTudo": "{name} left. You command everything again.",
  "amigo.chipPapel": "With {name} · You: {papel}",
  "online.jogar": "Play online",
  "online.jogar.d": "Each person with their own tribe, up to 4, with a code.",
  "online.criar": "Create a match",
  "online.entrar": "Join with a code",
  "online.digite": "Type the match code:",
  "online.entrarBtn": "Join",
  "online.semConta": "To play online, log in to your account.",
  "online.criando": "Creating the match…",
  "online.entrando": "Joining…",
  "online.erroCriar": "Could not create the match. Try again.",
  "online.semRede": "No connection to the server. Try again.",
  "sala.titulo": "Waiting room",
  "sala.codigo": "Match code",
  "sala.instrucoes": 'Ask your friends to tap "Play online", then "Join with a code", and type this code.',
  "sala.modo": "Mode",
  "modo.1": "1 vs 1",
  "modo.2": "2 vs 2",
  "modo.3": "All vs all (3)",
  "modo.4": "All vs all (4)",
  "modo.1.d": "Two tribes, one against the other.",
  "modo.2.d": "Two teams of two tribes. Allies are side by side.",
  "modo.3.d": "Three tribes, each on its own.",
  "modo.4.d": "Four tribes, each on its own.",
  "sala.dif": "Computer in empty places",
  "sala.time": "Team {n}",
  "sala.computador": "Computer",
  "sala.voce": "you",
  "sala.trocar": "Tap two tribes to swap places.",
  "sala.comecar": "Start",
  "sala.precisa": "You need at least 2 people to start.",
  "sala.civ": "Civilization: {civ}",
  "sala.civs": "Tap your civilization to switch between Rome and Egypt.",
  "sala.civs.criador": "Tap your civilization to switch between Rome and Egypt. You also choose the computer's.",
  "sala.esperando": "Waiting for {name} to start…",
  "sala.sair": "Leave",
  "sala.fechou": "The person who created the match left.",
  "online.titulo": "Online match",
  "online.pausadoTodos": "The game is paused for everyone.",
  "online.naoPausa": "Only the host pauses an online match: the game goes on.",
  "online.pausado": "{name} paused the game.",
  "online.sair": "Leave the match",
  "online.sair.d": "The computer takes over your tribe.",
  "online.esperaAnf": "Waiting for {name} to come back…",
  "online.sincronizando": "Syncing…",
  "online.reconectando": "The internet blinked. Reconnecting…",
  "online.caiu": "{name}'s internet blinked.",
  "online.voltou": "{name} is back.",
  "online.saiu": "{name} left. The computer took over the tribe.",
  "online.anfitriao": "{name} now sets the pace of the match.",
  "online.anfitriaoVoce": "You now set the pace of the match.",
  "online.fim": "The match is over.",
  "online.voceE": "You are the {cor} tribe.",
  "online.aliado": "ally",
  "online.computadorDe": "{name} (computer)",
  "online.perdeu": "Your tribe lost",
  "online.perdeu.time": "Your team goes on: cheer for your ally!",
  "online.perdeu.d": "You can keep watching the match or leave.",
  "online.olhar": "Keep watching",
  "end.time.victory": "Your team won!",
  "end.time.defeat": "Your team lost",
  "end.time.victory.d": "Your team was the last one standing.",
  "end.time.defeat.d": "Not this time. How about another match?",
  "end.online.victory": "You won!",
  "end.online.defeat": "You lost",
  "end.online.victory.d": "Your tribe was the last one standing.",
  "end.online.defeat.d": "Not this time. How about another match?",
  "sinal.btn": "Signal",
  "sinal.ajuda": "Help here",
  "sinal.atacar": "Attack here",
  "sinal.cuidado": "Watch out",
  "sinal.toque": "Tap the map: {sinal}",
  "sinal.de": "{name}: {sinal}",
  "cor.0": "red",
  "cor.1": "blue",
  "cor.2": "yellow",
  "cor.3": "purple",
  "msg.defeatedDe": "{p}'s tribe was defeated.",
  "regras.label": "Rules",
  "regras.normal": "Normal",
  "regras.beta": "Beta",
  "regras.segure": "Hold a button to see what changes.",
  "regras.normal.t": "Normal rules",
  "regras.normal.l1": "The usual rules: 4 gatherers and a dog at the start.",
  "regras.normal.l2": "The Village Center gives 8 places and each house 4 to 6. Up to 30 people in the Stone Age, 60 in the Neolithic and 90 in the Metal Age.",
  "regras.normal.l3": "Gatherers carry 10 per trip.",
  "regras.beta.t": "Beta rules: what changes",
  "regras.beta.l1": "You start with 4 gatherers and no dog.",
  "regras.beta.l2": "The Village Center and each house give 4 places. People limit per era: 12, 16, 19, 23, 26 and 30 (normal: 30, 60, 90…).",
  "regras.beta.l3": "Gatherers carry 15 (normal: 10) and work faster each era: they bring 17% more in the Stone Age, 50% more in the Neolithic and 61% more in the Metal Age.",
  "regras.beta.l4": "Troops hit 30% harder.",
  "regras.beta.l5": "Eras go faster: about 10 minutes to the Neolithic and 12 more to the Metal Age.",
  "regras.salvo": "beta rules",
  "regras.naPartida": "Playing with the beta rules.",
  "amigo.criando": "Creating the invite…",
  "amigo.codigo": "Code for your friend",
  "amigo.instrucoes": `Ask your friend to open Origines, tap "Join a friend's game" and type this code.`,
  "amigo.esperando": "Waiting for your friend…",
  "amigo.jogando": "{name} is playing with you.",
  "amigo.encerrar": "End the invite",
  "amigo.semConta": "To play with a friend, sign in to your account.",
  "amigo.erroCriar": "Couldn't create the invite now. Try again.",
  "amigo.entrar": "Join a friend's game",
  "amigo.digite": "Type the code your friend got.",
  "amigo.codigoCampo": "Code",
  "amigo.entrarBtn": "Join",
  "amigo.entrando": "Joining…",
  "amigo.entrandoEm": "Joining {name}'s game…",
  "amigo.semRede": "No connection to the server. Try again.",
  "amigo.versao": "You have different versions of the game. Both of you reload the page and try again.",
  "amigo.chip": "With {name}",
  "amigo.entrou": "{name} joined your game!",
  "amigo.saiu": "{name} left the game.",
  "amigo.pausado": "The host paused the game.",
  "amigo.espera": "Waiting for the host to come back…",
  "amigo.sincronizando": "Syncing the game…",
  "amigo.caiu": "The connection dropped. Reconnecting…",
  "amigo.fim.t": "The game stopped",
  "amigo.fim": "The host left. The game stopped.",
  "amigo.erro.t": "Couldn't join",
  "amigo.titulo": "Playing with {name}",
  "amigo.noJogoDe": "You are in {name}'s game. Only the person who invited you saves the game.",
  "amigo.sair": "Leave your friend's game",
  "help.l8": `"Invite a friend" (in the menu): choose your friend's role, Logistics Chief (gatherers and buildings) or Combat Leader (troops). They join with a 4-letter code, and both of you can train troops.`,
  "help.l10": '"Play online" (on the start screen, with your account): each person plays their own tribe, up to 4, with a code. In 2 vs 2, allies do not attack each other, see together and can send ready-made signals on the map.',
  "help.l9": "Who beats whom? Tap the crossed swords at the top of the screen. When you pick a troop, the panel also shows who it beats and who it loses to.",
  "btn.vs": "Who beats whom",
  "vs.win": "Beats",
  "vs.lose": "Loses to",
  "vs.beats": "beats",
  "vs.cycle": "The circle of troops",
  "vs.intro": "Every troop beats some and loses to others. Send the right one against the enemy, and mix your troops!",
  "vs.animals": "Animals",
  "vs.buildings": "Buildings",
  "vs.anyone": "Any soldier (it cannot fight back)",
  "vs.enemy": "Enemy",
  "vs.from": "Arrives {era}",
  "vs.far": "Attacks from afar",
  "vs.scout": "Scout: runs fast and sees far; fights little",
  "vs.fast": "Very fast",
  "vs.foot": "Fights on foot",
  "vs.muros": "Walls",
  "vs.muroForte": "Breaks walls fast",
  "vs.muroFraco": "Breaks walls slowly",
  "vs.muroCima": "Shoots over walls (breaks them slowly)",
  "lang.label": "Language",
  loading: "Loading the world…",
  // Idade dos Metais (M2)
  "bld.forge": "Forge",
  "bld.forge.d": "Research Bronze and Iron: stronger soldiers.",
  "bld.market": "Market",
  "bld.market.d": "Trade 100 of a resource for {get} of another. On fair days (the start of each season) you get {fair}. Research the Wheel here.",
  "bld.stable": "Stable",
  "bld.stable.d": "Trains horsemen.",
  "bld.workshop": "Workshop",
  "bld.workshop.d": "Builds battering rams.",
  "bld.wall": "Stone Wall",
  "bld.wall.d": "Stronger than the palisade. Draw it with your finger: your gatherers build it block by block. It stops enemies; your tribe walks through. To get past an enemy wall, send your troops to knock down one block.",
  "bld.palisade": "Palisade",
  "bld.palisade.d": "A wall of sharpened logs. Draw it with your finger: your gatherers build it block by block. It stops enemies; your tribe walks through. To get past an enemy wall, send your troops to knock down one block.",
  "bld.tower": "Tower",
  "bld.tower.d": "Shoots arrows at enemies nearby.",
  "bld.center.e2": "Chief's Hall",
  "bld.military.e2": "Barracks",
  "unit.swordsman": "Swordsman",
  "unit.swordsman.d": "Strong fighter with a bronze sword. Beats spearmen.",
  "unit.slinger": "Slinger",
  "unit.slinger.d": "Throws stones with a sling. Good against fighters on foot.",
  "unit.horseman": "Horseman",
  "unit.horseman.d": "Fast. Beats ranged troops and rams. Weak against spearmen.",
  "unit.ram": "Battering Ram",
  "unit.ram.d": "Slow. Only attacks buildings, but hits very hard.",
  "tech.bronze": "Bronze",
  "tech.bronze.d": "+1 attack for soldiers.",
  "tech.iron": "Iron",
  "tech.iron.d": "+1 attack and +1 armor for soldiers.",
  "tech.wheel": "Wheel",
  "tech.wheel.d": "Gatherers carry 15 instead of 10.",
  "trade.give": "Give {res}",
  "trade.giveShort": "Give",
  "trade.get": "Get {n} {res}",
  "trade.fair": "Fair day!",
  "why.techDone": "Already researched.",
  "why.techQueued": "Already in the line.",
  "why.needs": "First research {tech}.",
  "why.trade": "You need 100 {res} to trade.",
  "msg.tech": "Research done: {tech}!",
  "msg.fair": "Fair day! Better trades at the Market for 30 seconds.",
  "msg.metalSeen": "Metal appeared on the map! Gatherers can mine it.",
  "place.muro.mouse": "Drag to draw the wall · click: straight line · right-click cancels",
  "place.muro.touch": "Drag your finger to draw the wall",
  "place.muro.mouse2": "Enter builds",
  "place.muro.dica": "Tap: straight line · Two fingers: move the map",
  "muro.blocos": "{n} blocks · {v} {res}, paid one at a time",
  "muro.vermelhos": "the red ones can’t be built",
  "cmd.undo": "Undo",
  "muro.falta": "you need {v} {res} for the first block",
  "do.waitRes": "Waiting for {res}",
  "msg.muroFalta": "Not enough {res} for the next wall block",
  "msg.muroInimigo": "An enemy wall blocks the way. Order your troops to attack a wall block to get through (axes and rams knock it down fast).",
  "taxa.min": "/min",
  "taxa.tip": "{res}: {n} · {v} per minute (average of the last 2 minutes)",
  "taxa.tip.food": "Food: {n} · {v} per minute (what comes in minus what the tribe eats; average of the last 2 minutes)",
  // M3: Reino e República
  "bld.center.e3": "Forum",
  "bld.house.e3": "Atrium House",
  "bld.house.e4": "Domus",
  "bld.depot.e3": "Horreum",
  "bld.military.e4": "Castra",
  "bld.tufa": "Tufa Wall",
  "bld.tufa.d": "Big blocks of tufa, the stone of Rome: stronger than the dry-stone wall. Draw it with your finger: your gatherers build it block by block. It stops enemies; your tribe walks through. To get past an enemy wall, send your troops to knock down one block.",
  "bld.temple": "Temple",
  "bld.temple.e3": "Etruscan Temple",
  "bld.temple.d": "Heals your people nearby, faster and from farther away than the shrine.",
  "bld.mint": "Mint",
  "bld.mint.d": 'Makes 1 coin by itself every 4 seconds. The word "money" comes from Moneta, the temple where Rome made its coins.',
  "bld.aqueduct": "Aqueduct",
  "bld.aqueduct.d": "Brings water to the city: room for {n} more people.",
  "bld.basilica": "Basilica",
  "bld.basilica.d": "The hall of business and justice. Trade 100 of a resource for {get} of another ({fair} on fair days).",
  "bld.road": "Road",
  "bld.road.d": "A paved Roman road. Draw it with your finger: your gatherers pave it block by block. Everyone walks 50% faster on it.",
  "unit.hoplite": "Hoplite",
  "unit.hoplite.d": "Phalanx soldier with a long spear and a big round shield. Beats cavalry and spearmen. Weak against slingers.",
  "unit.eques": "Eques",
  "unit.eques.d": "Roman horseman. Fast. Beats ranged troops and siege machines. Weak against spears.",
  "unit.hastatus": "Hastatus",
  "unit.hastatus.d": "Legionary with a big shield and a short sword (the gladius). Beats triarii. Weak against velites.",
  "unit.triarius": "Triarius",
  "unit.triarius.d": "Veteran with a long spear. Beats cavalry. Weak against hastati.",
  "unit.velite": "Velite",
  "unit.velite.d": "Light soldier who throws javelins and wears a wolf skin. Beats soldiers on foot. Weak against cavalry.",
  "unit.scorpio": "Scorpio",
  "unit.scorpio.d": "A machine that shoots big bolts at people from far away. Slow. Weak against cavalry.",
  "unit.ballista": "Ballista",
  "unit.ballista.d": "A machine that throws big stones at buildings from far away. It only attacks buildings.",
  "unit.gaul": "Gaulish Warrior",
  "unit.gaul.d": "Barbarian from the north with a long sword. Stronger than the other barbarians: comes to tribes that have reached Era IV.",
  "cmd.fundar": "Found Rome",
  "cmd.fundar.d": "The great advance: the village becomes the city of Rome. Coins, silver, the census and festivals arrive.",
  "do.silver": "Mining silver",
  "msg.fundacao": "Rome is founded! Coins arrive, and every month there is a festival.",
  "msg.prataSeen": "Silver appeared on the map! Gatherers mine it and it turns into coins.",
  "msg.censo": "Census! {n} people counted: +{m} coins.",
  "msg.festa": "Festival: {nome}! {ef}",
  "cal.festa": "Festival this month",
  "festa.equirria": "Equirria",
  "festa.parilia": "Parilia",
  "festa.ambarvalia": "Ambarvalia",
  "festa.vestalia": "Vestalia",
  "festa.apollinares": "Games of Apollo",
  "festa.consualia": "Consualia",
  "festa.romani": "Roman Games",
  "festa.armilustrium": "Armilustrium",
  "festa.plebeii": "Plebeian Games",
  "festa.saturnalia": "Saturnalia",
  "festa.compitalia": "Compitalia",
  "festa.terminalia": "Terminalia",
  "festa.equirria.d": "horse races for Mars, god of war",
  "festa.parilia.d": "Pales, goddess of shepherds, and the birthday of Rome",
  "festa.ambarvalia.d": "the blessing of the fields",
  "festa.vestalia.d": "Vesta, goddess of the home",
  "festa.apollinares.d": "Apollo, the healer god",
  "festa.consualia.d": "Consus, god of the granaries",
  "festa.romani.d": "games for Jupiter",
  "festa.armilustrium.d": "the weapons are cleaned and put away",
  "festa.plebeii.d": "games of the people",
  "festa.saturnalia.d": "Saturn, god of plenty",
  "festa.compitalia.d": "the gods of the crossroads",
  "festa.terminalia.d": "Terminus, god of boundary stones",
  "festa.ef.treino": "Troops train 50% faster this month.",
  "festa.ef.campos": "Fields give 25% more this month.",
  "festa.ef.curral": "Sheep pens give double this month.",
  "festa.ef.obra": "Building goes 50% faster this month.",
  "festa.ef.cura": "Everyone heals slowly this month, anywhere.",
  "festa.ef.mercado": "Fair-day trades at the Market all month.",
  "festa.ef.inverno": "Your tribe eats half as much this month.",
  "place.estrada.mouse": "Drag to draw the road · click: straight line · right-click cancels",
  "place.estrada.touch": "Drag your finger to draw the road",
  "msg.estradaFalta": "Not enough {res} for the next road block",
  "help.l12": '"Disband": pick units and press Disband twice. They leave the tribe and free their places, for example to make room for stronger troops (the cost does not come back).',
  "help.l11": "After you found Rome (the Kingdom): coins come from silver, the Mint, the Market and the census (every 2 years). Each month there is a festival with a small bonus: look at the calendar at the top.",
  // dicas da primeira partida (docs/15)
  "dica.de": "Tip {n} of {total}",
  "dica.proxima": "Next",
  "dica.pular": "Skip tips",
  "dica.jogar": "Play!",
  "dica.rever": "See the tips again",
  "dica.tribo.t": "Your tribe",
  "dica.tribo": "You lead a Stone Age tribe. Make it grow and advance through the eras until you become Rome or Egypt. To win, destroy the Village Center of the rival tribes. If yours falls, you lose.",
  "dica.ordens.t": "Giving orders",
  "dica.ordens.touch": "Tap a gatherer to pick it. Then tap a berry bush or a tree: it gathers and carries everything home by itself. Drag your finger to move the view.",
  "dica.ordens.mouse": "Click a gatherer to pick it. Then right-click a berry bush or a tree: it gathers and carries everything home by itself. WASD moves the view.",
  "dica.gente.t": "More people",
  "dica.gente.touch": "Tap the Village Center and train gatherers: they cost food. To fit more people, pick a gatherer, tap Build and then House (it costs wood).",
  "dica.gente.mouse": "Click the Village Center and train gatherers: they cost food. To fit more people, pick a gatherer, click Build and then House (it costs wood).",
  "dica.inverno.t": "Winter",
  "dica.inverno": "At the end of each year comes winter: berries and fields rest, and every person eats. Keep food stored! The Find food button makes a gatherer look for food by itself.",
  "dica.defesa.t": "Protect the village",
  "dica.defesa": "Rival tribes and barbarians will attack. Train warriors at the Training Ground. The crossed swords at the top show who beats whom, and Help (the ? or the Menu) explains the rest.",
  // som
  "snd.label": "Sound",
  "snd.music": "Music",
  "snd.sfx": "Effects",
  "snd.amb": "Ambience",
  "snd.l0": "Off",
  "snd.l1": "Low",
  "snd.l2": "Medium",
  "snd.l3": "High",
  "snd.mute": "Mute",
  "snd.unmute": "Turn sound on",
  // D43: o fim da partida (estatísticas e medalhas)
  "fim.estat": "See the statistics",
  "fim.titulo": "Your title: {t}",
  "fim.medalhas": "{n} medals this game",
  "fim.medalha1": "1 medal this game",
  "fim.novas": "{n} new!",
  "fim.nova1": "1 new!",
  "btn.medalhas": "Medals",
  "titulo.0": "Band leader",
  "titulo.1": "Village chief",
  "titulo.2": "War chief",
  "titulo.3": "King of Rome",
  "titulo.4": "Consul of Rome",
  "titulo.5": "Emperor of Rome",
  "estat.t": "Game statistics",
  "estat.aba.resumo": "Summary",
  "estat.aba.comparar": "Compare",
  "estat.aba.grafico": "Chart",
  "estat.voce": "You",
  "estat.parcial": "The numbers count from minute {m}: this game was saved before Origines kept statistics.",
  "estat.medalhas": "Medals this game",
  "estat.semMedalha": "No medals this time.",
  "estat.nova": "New!",
  "estat.recorde": "New record!",
  "estat.naoGuardou": "This device did not let us keep the medals (storage is blocked).",
  "estat.suaTribo": "Your tribe",
  "estat.eras": "Ages",
  "estat.aosMin": "at {m} min",
  "estat.perdeuEm": "Lost at {m} min",
  "estat.perdeuPor": "{p} destroyed the Center",
  "estat.tropas": "Troops trained",
  "estat.coletores": "Gatherers trained",
  "estat.derrotou": "Enemies defeated",
  "estat.derrotou.d": "{n} of them barbarians",
  "estat.derrotou.d1": "1 of them a barbarian",
  "estat.constr.d1": "and 1 wall block",
  "estat.derrB.d1": "1 barbarian camp",
  "estat.nTropas": "{n} troops",
  "estat.nTropas1": "1 troop",
  "estat.nColetores": "{n} gatherers",
  "estat.nColetores1": "1 gatherer",
  "estat.perdidas": "Units lost",
  "estat.perdidas.d": "{t} and {c}",
  "estat.constr": "Buildings made",
  "estat.constr.d": "and {n} wall blocks",
  "estat.derrB": "Buildings destroyed",
  "estat.derrB.d": "{n} barbarian camps",
  "estat.perdB": "Buildings lost",
  "estat.juntou": "Resources gathered",
  "estat.exercito": "Biggest army",
  "estat.exercito.d": "biggest population: {n}",
  "estat.caca": "Animals hunted",
  "estat.invernos": "Winters without hunger",
  "estat.mapa": "Map discovered",
  "estat.favorita": "Favorite troop",
  "estat.era": "Age reached",
  "estat.muros": "Wall blocks",
  "estat.pop": "Biggest population",
  "estat.resultado": "Result",
  "estat.venceu": "Won",
  "estat.ateFim": "To the end",
  "estat.aliado": "ally",
  "estat.melhor": "the highest number",
  "estat.comparar.d": "The star ★ marks who did the most.",
  "estat.minutos": "minutes",
  "estat.minuto": "Minute {m}",
  "estat.fimEm": "End · {m} min",
  "estat.fora": "(lost at {m} min)",
  "estat.foraCurto": "out",
  "estat.serie.pop": "Population",
  "estat.serie.tropa": "Army",
  "estat.serie.res": "Resources",
  "estat.serie.constr": "Buildings",
  "estat.serie.pop.d": "How many people each tribe had (gatherers and troops), minute by minute.",
  "estat.serie.tropa.d": "The size of each army (the troops' population), minute by minute.",
  "estat.serie.res.d": "Everything each tribe had gathered so far: food, wood, stone, metal and coins (or gold).",
  "estat.serie.constr.d": "How many buildings each tribe had standing (walls not counted).",
  "estat.graf.aria": "Chart of each tribe's {s} over time. Use the arrow keys to read each minute.",
  "estat.verTabela": "Show as a table",
  "estat.verGrafico": "Show the chart",
  "med.vitoria": "Victory",
  "med.vitoria.d": "Won on {dif}",
  "med.vitoria.gente": "Beat other people online",
  "med.vitoria.como": "Win the game: bronze on Easy, silver on Normal, gold on Hard or against other people online.",
  "med.eras": "Time traveler",
  "med.eras.d.2": "Reached the Age of Metals",
  "med.eras.d.3": "Reached the Kingdom",
  "med.eras.d.4": "Reached the Republic",
  "med.eras.d.5": "Reached the Empire",
  "med.eras.como": "Advance through the ages: bronze in the Age of Metals, silver in the Republic, gold in the Empire.",
  "med.guerreiro": "Warrior",
  "med.guerreiro.d": "Defeated {n} enemies",
  "med.guerreiro.como": "Defeat enemies: bronze {b}, silver {p}, gold {o}.",
  "med.derrubador": "Wrecker",
  "med.derrubador.d": "Destroyed {n} buildings",
  "med.derrubador.d1": "Destroyed 1 building",
  "med.derrubador.como": "Destroy enemy buildings: bronze {b}, silver {p}, gold {o}.",
  "med.general": "General",
  "med.general.d": "Had an army of {n} at once",
  "med.general.como": "Have a big army at once (in population): bronze {b}, silver {p}, gold {o}.",
  "med.defensor": "Defender",
  "med.defensor.d": "Defeated {n} barbarians",
  "med.defensor.como": "Defeat barbarians: bronze {b}, silver {p}, gold {o}.",
  "med.construtor": "Builder",
  "med.construtor.d": "Made {n} buildings",
  "med.construtor.como": "Make buildings (walls not counted): bronze {b}, silver {p}, gold {o}.",
  "med.muralha": "Great wall",
  "med.muralha.d": "Made {n} wall blocks",
  "med.muralha.como": "Make wall blocks: bronze {b}, silver {p}, gold {o}.",
  "med.celeiro": "Full barn",
  "med.celeiro.d": "Gathered {n} resources",
  "med.celeiro.como": "Gather resources: bronze {b}, silver {p}, gold {o}.",
  "med.cacador": "Hunter",
  "med.cacador.d": "Hunted {n} animals",
  "med.cacador.como": "Hunt animals: bronze {b}, silver {p}, gold {o}.",
  "med.inverno": "No hunger",
  "med.inverno.d": "Went through {n} winters without hunger",
  "med.inverno.como": "Go through winters without hunger: bronze {b}, silver {p}, gold {o}.",
  "med.explorador": "Explorer",
  "med.explorador.d": "Discovered {n}% of the map",
  "med.explorador.como": "Discover the map: bronze {b}%, silver {p}%, gold {o}%.",
  "med.inventor": "Inventor",
  "med.inventor.d": "Made {n} researches",
  "med.inventor.d1": "Made 1 research",
  "med.inventor.como": "Research at the forge and the market: bronze {b}, silver {p}, gold {o}.",
  "med.resistente": "Tough one",
  "med.resistente.d": "Held on for {n} minutes",
  "med.resistente.como": "When you lose, hold on for a long time: bronze {b} min, silver {p} min, gold {o} min.",
  "med.aventureiro": "Adventurer",
  "med.aventureiro.d": "Finished {n} games",
  "med.aventureiro.d1": "Finished the first game",
  "med.aventureiro.como": "Finish games: bronze {b}, silver {p}, gold {o}.",
  "med.t": "Your medals",
  "med.d": "Kept only on this device",
  "med.jogos": "{n} games finished",
  "med.jogos1": "1 game finished",
  "med.vit": "wins: {f} on Easy, {n} on Normal, {d} on Hard",
  "med.nivel.1": "Bronze",
  "med.nivel.2": "Silver",
  "med.nivel.3": "Gold",
  "med.vezes": "won {n}×",
  "med.falta": "Not won yet",
  "med.recordes": "Your records",
  "rec.derrotou": "Enemies defeated",
  "rec.juntou": "Resources gathered",
  "rec.exercito": "Biggest army",
  "rec.construiu": "Buildings made",
  "rec.era": "Furthest age",
  // M4: a Era VI (Império) e a vitória por maravilha
  "unit.legionario": "Legionary",
  "unit.legionario.d": "Heavy soldier of the Empire, with armor of iron bands, a big shield and the gladius. Has the Tortoise. Beats auxiliaries. Weak against archers.",
  "unit.auxiliar": "Auxiliary",
  "unit.auxiliar.d": "Soldier from the provinces, with a spear and an oval shield. Beats cavalry. Weak against legionaries.",
  "unit.sagitario": "Sagittarius",
  "unit.sagitario.d": "Archer of the Empire. Shoots far. Beats soldiers on foot. Weak against cavalry.",
  "unit.ala": "Ala",
  "unit.ala.d": "Cavalry of the Empire. Fast. Beats ranged troops and siege machines. Weak against spears.",
  "unit.centuriao": "Centurion",
  "unit.centuriao.d": "Leader of a century, with the crest across the helmet. Your troops near him hit 2 harder. At most 2 per tribe.",
  "bld.termas": "Baths",
  "bld.termas.d": "Heal your people nearby, faster than the temple (2 health per second).",
  "bld.coliseu": "Colosseum",
  "bld.coliseu.d": "The wonder of Rome. When it is finished, if it stands for 10 minutes, you win the game. One per tribe.",
  "bld.center.e5": "Imperial Forum",
  "bld.house.e5": "Insula",
  "bld.temple.e5": "Marble Temple",
  "cmd.testudo": "Tortoise",
  "cmd.testudo.d": "The legionaries join their shields: arrows, stones and javelins hurt them 4 times less, but they walk slowly.",
  "cmd.testudo.off": "Leave the Tortoise formation (walk at normal speed again).",
  "why.max": "At most {n} per tribe.",
  "mar.chip": "Colosseum of {p}",
  "mar.chip.meu": "Your Colosseum: if it stands for {t} more, you win!",
  "mar.chip.outro": "The Colosseum of {p}: if it stands for {t} more, they win. Destroy it!",
  "msg.maravilha": "{p} finished the Colosseum! If it stands for 10 minutes, they win. Destroy it!",
  "msg.maravilha.meu": "Your Colosseum is finished! Keep it standing for 10 minutes to win.",
  "msg.maravilhaCaiu": "The Colosseum of {p} fell.",
  "msg.maravilhaCaiu.meu": "Your Colosseum fell!",
  "msg.maravilhaFalta": "{n} min left for the Colosseum of {p}!",
  "msg.maravilhaFalta.meu": "{n} min left: protect your Colosseum!",
  "end.mar.victory.d": "Your Colosseum stood for 10 minutes. Rome is yours!",
  "end.mar.defeat.d": "The Colosseum of {p} stood for 10 minutes.",
  "help.l13": '"Tortoise" (Empire): with legionaries selected, they join their shields. Arrows and stones hurt much less, but they walk slowly.',
  "help.l14": "Colosseum (Empire): build it and keep it standing for 10 minutes to win. If a rival builds one, attack it!",
  "med.maravilha": "Wonder",
  "med.maravilha.d1": "Built the Colosseum",
  "med.maravilha.d2": "Kept the Colosseum standing for 5 minutes",
  "med.maravilha.d3": "Won with the Colosseum",
  "med.maravilha.como": "Build the Colosseum: bronze when it is finished, silver after 5 minutes standing, gold when you win with it.",
  // D46: o Egito (docs/19-estudo-egito.md). Uma chave com '.eg' no fim vale para a tribo do Egito (função tc); as eras, as
  // construções e os avisos da Era IV em diante
  "civ.label": "Your civilization",
  "civ.rivais": "Rivals' civilization",
  "civ.roma": "Rome",
  "civ.egito": "Egypt",
  "civ.sorteio": "Random",
  "vs.civ.roma": "Roman",
  "vs.civ.egito": "Egyptian",
  "era.3.eg": "Old Kingdom",
  "era.4.eg": "Middle Kingdom",
  "era.5.eg": "New Kingdom",
  "era.3.to.eg": "the Old Kingdom",
  "era.4.to.eg": "the Middle Kingdom",
  "era.5.to.eg": "the New Kingdom",
  "era.3.in.eg": "the Old Kingdom",
  "era.4.in.eg": "the Middle Kingdom",
  "era.5.in.eg": "the New Kingdom",
  "res.coins.eg": "Gold",
  "do.silver.eg": "Mining gold",
  "cmd.fundar.eg": "Unite the Two Lands",
  "cmd.fundar.d.eg": "The great advance: Upper and Lower Egypt become one kingdom, with the double crown. Gold, the cattle count and festivals arrive.",
  "cmd.avanco.4.eg": "Reunite Egypt",
  "cmd.avanco.4.eg.d": "Mentuhotep II reunites the country and the Middle Kingdom begins.",
  "cmd.avanco.5.eg": "Drive out the Hyksos",
  "cmd.avanco.5.eg.d": "Ahmose I defeats the Hyksos, who had brought the war chariot, and the New Kingdom begins.",
  "msg.fundacao.eg": "Egypt is united! Gold arrives, and every month has a festival.",
  "msg.prataSeen.eg": "Gold veins appeared on the map! Gatherers dig the gold of Nubia.",
  "msg.censo.eg": "Cattle count! The pharaoh counted {n} people and the herds: +{m} gold.",
  "msg.festa.eg": "{nome}! {ef}",
  "cal.festa.eg": "This month's festival",
  "festa.sed": "Sed Festival",
  "festa.sed.d": "the jubilee in which the king ran around a field to show he was still strong",
  "festa.hathor": "Festival of Hathor",
  "festa.hathor.d": "Hathor, goddess of music and joy",
  "festa.renenutet": "Festival of Renenutet",
  "festa.renenutet.d": "Renenutet, goddess of the harvest and the granaries",
  "festa.ptah": "Festival of Ptah",
  "festa.ptah.d": "Ptah, god of craftsmen and builders",
  "festa.sekhmet": "Festival of Sekhmet",
  "festa.sekhmet.d": "Sekhmet, the goddess whose priests were doctors",
  "festa.wepet": "Wepet-Renpet",
  "festa.wepet.d": "the New Year, which came with the flood of the Nile",
  "festa.opet": "Opet Festival",
  "festa.opet.d": "the great boat procession of Amun, in Thebes",
  "festa.montu": "Festival of Montu",
  "festa.montu.d": "Montu, the war god of Thebes",
  "festa.vale": "Beautiful Festival of the Valley",
  "festa.vale.d": "the feast of Thebes, with flowers and music",
  "festa.khoiak": "Khoiak",
  "festa.khoiak.d": "the feast of Osiris, when little gardens were planted",
  "festa.bastet": "Festival of Bastet",
  "festa.bastet.d": "Bastet, the cat goddess who guarded the home",
  "festa.khnum": "Festival of Khnum",
  "festa.khnum.d": "Khnum, the potter god",
  "bld.center.e3.eg": "Palace",
  "bld.center.e5.eg": "Pharaoh's Palace",
  "bld.house.e3.eg": "Mud-brick House",
  "bld.house.e5.eg": "Two-story House",
  "bld.house.d.eg": "A house of sun-dried mud bricks with a roof terrace: room for {n} more people. In Egypt it costs half the wood.",
  "bld.depot.e3.eg": "Granary",
  "bld.depot.d.eg": "Gatherers drop resources here. Pharaoh's granaries kept so much food that in winter your tribe eats a fifth less.",
  "bld.stable.e3.eg": "Medjay Post",
  "bld.stable.e5.eg": "Chariot Stable",
  "bld.stable.d.eg": "Trains the medjay, the desert scouts (in the New Kingdom, the war chariots).",
  "bld.temple.e5.eg": "Pylon Temple",
  "bld.mint.eg": "Treasury",
  "bld.mint.d.eg": 'The "white house", where the gold of the taxes was kept. Makes 1 gold by itself every 4 seconds.',
  "bld.tufa.eg": "Mud-brick Wall",
  "bld.tufa.d.eg": "Thick walls of mud brick, like the fortress of Buhen: they cost half the stone. Draw it with your finger: your gatherers build it block by block. It stops enemies; your tribe walks through. To get past an enemy wall, send your troops to knock down one block.",
  "bld.aqueduct.eg": "Canal",
  "bld.aqueduct.d.eg": "Takes river water to more fields, like the canals of the Faiyum: room for {n} more people.",
  "bld.basilica.eg": "River Market",
  "bld.basilica.d.eg": "Trade along the Nile, with boats from Punt and Byblos. Trade 100 of a resource for {get} of another ({fair} on fair days).",
  "bld.road.eg": "Processional Way",
  "bld.road.d.eg": "The stone road between the temples. Draw it with your finger: your gatherers pave it block by block. Everyone walks 50% faster on it.",
  "bld.termas.eg": "House of Life",
  "bld.termas.d.eg": "Where scribes copied books, including medicine books: heals your people nearby, faster than the temple (2 health per second).",
  "bld.coliseu.eg": "Great Pyramid",
  "bld.coliseu.d.eg": "The wonder of Egypt, with the Sphinx on guard. When it is finished, if it stands for 10 minutes, you win the game. One per tribe.",
  "unit.machado": "Axe Soldier",
  "unit.machado.d": "Crescent copper axe and a cowhide shield. Knocks down walls fast. Beats spearmen. Weak against archers.",
  "unit.lanceiro": "Egyptian Spearman",
  "unit.lanceiro.d": "Spear and a big leather shield. Beats the fast troops (the medjay and cavalry). Weak against the axe soldier.",
  "unit.nubio": "Nubian Archer",
  "unit.nubio.d": 'The archers of the "land of the bow". Shoot farther than slingers. Beat those who fight on foot. Weak against the fast troops.',
  "unit.medjay": "Medjay",
  "unit.medjay.d": "Nubian desert scout, on foot. Fast and cheap (takes 1 place). Beats those who shoot and siege machines. Weak against spears.",
  "unit.sherden": "Sherden",
  "unit.sherden.d": "Warrior of the Sea Peoples who served the pharaoh, with a horned helmet, round shield and long sword. Strong and costly. Beats spearmen.",
  "unit.guarda": "Pharaoh's Guard",
  "unit.guarda.d": "Career soldier of the Middle Kingdom, with axe and shield. Beats spearmen. Weak against archers.",
  "unit.assiut_lanca": "Assiut Spearman",
  "unit.assiut_lanca.d": "Like the little wooden soldiers found at Assiut: spear and big shield. Beats the fast troops. Weak against the guard.",
  "unit.assiut_arco": "Assiut Archer",
  "unit.assiut_arco.d": "Nubian archer, like in the Assiut model. Shoots far. Beats those who fight on foot. Weak against the medjay.",
  "unit.ariete_coberto": "Covered Ram",
  "unit.ariete_coberto.d": "A shelter protects those pushing the beam against the wall. Takes more arrows than the ram. Only attacks buildings.",
  "unit.khopesh": "Khopesh Soldier",
  "unit.khopesh.d": "The sickle-shaped sword and a leather shield. Hits hard. Beats the runners. Weak against archers.",
  "unit.corredor": "Chariot Runner",
  "unit.corredor.d": "Ran on foot beside the chariots, with spear and shield. A bit faster. Beats war chariots. Weak against the khopesh soldier.",
  "unit.arco_composto": "Composite Archer",
  "unit.arco_composto.d": "The bow of wood, horn and sinew that came with the Hyksos. Shoots very far. Beats those who fight on foot. Weak against chariots.",
  "unit.carro": "War Chariot",
  "unit.carro.d": "Two men: the driver and the archer. Very fast, shoots from close by. Beats those who shoot and siege machines. Weak against spears. Takes 2 places.",
  "unit.farao": "Pharaoh",
  "unit.farao.d": "The king in the golden chariot, with the blue war crown, like Ramesses II at Kadesh. Troops near him hit harder. Only one per tribe.",
  "msg.maravilha.eg": "{p} finished the Great Pyramid! If it stands for 10 minutes, they win. Destroy it!",
  "msg.maravilha.meu.eg": "Your Great Pyramid is finished! Keep it standing for 10 minutes to win.",
  "msg.maravilhaCaiu.eg": "The Great Pyramid of {p} fell.",
  "msg.maravilhaCaiu.meu.eg": "Your Great Pyramid fell!",
  "msg.maravilhaFalta.eg": "{n} min left for the Great Pyramid of {p}!",
  "msg.maravilhaFalta.meu.eg": "{n} min left: protect your Great Pyramid!",
  "mar.chip.eg": "Pyramid of {p}",
  "mar.chip.meu.eg": "Your Great Pyramid: if it stands for {t} more, you win!",
  "mar.chip.outro.eg": "The Great Pyramid of {p}: if it stands for {t} more, they win. Destroy it!",
  "end.mar.victory.d.eg": "Your Great Pyramid stood for 10 minutes. Egypt is yours!",
  "end.mar.defeat.d.eg": "The Great Pyramid of {p} stood for 10 minutes.",
  "titulo.3.eg": "Pharaoh of the Old Kingdom",
  "titulo.4.eg": "Pharaoh of the Middle Kingdom",
  "titulo.5.eg": "Pharaoh of the New Kingdom",
  "med.eras.d.3.eg": "Reached the Old Kingdom",
  "med.eras.d.4.eg": "Reached the Middle Kingdom",
  "med.eras.d.5.eg": "Reached the New Kingdom",
  "med.maravilha.d1.eg": "Built the Great Pyramid",
  "med.maravilha.d2.eg": "Kept the Great Pyramid standing for 5 minutes",
  "med.maravilha.d3.eg": "Won with the Great Pyramid",
  "med.maravilha.como.eg": "Build the Great Pyramid: bronze when it is finished, silver after 5 minutes standing, gold when you win with it.",
  "help.l11.eg": "After uniting Egypt (the Old Kingdom): gold comes from the gold veins, the Treasury, the Market and the cattle count (every 2 years). Every month has a festival with a small bonus: see the calendar at the top of the screen.",
  "help.l13.eg": "Pharaoh (New Kingdom): only one per tribe; troops near him hit harder. Egypt has no tortoise, but its archers shoot farther.",
  "help.l14.eg": "Great Pyramid (New Kingdom): build it and keep it standing for 10 minutes to win. If a rival builds a wonder, attack it!",
  // D47: o Vale do Nilo. Uma chave com '.nilo' no fim vale no mapa do Nilo (função tcm): a cheia no lugar do inverno
  "mapa.label": "Map",
  "mapa.lacio": "Latium",
  "mapa.nilo": "Nile Valley",
  "unit.gazela": "Gazelle",
  "unit.gazela.d": "Runs away when hit. {food} food.",
  "unit.crocodilo": "Crocodile",
  "unit.crocodilo.d": "Dangerous. Stays by the water and attacks whoever comes close.",
  "unit.hipopotamo": "Hippopotamus",
  "unit.hipopotamo.d": "Huge and grumpy: fights back! {food} food.",
  "season.3.nilo": "Flood",
  "bld.farm.d.nilo": "One gatherer farms it. Gives food all year, except during the flood, when the river covers the fields.",
  "bld.pen.d.nilo": "The sheep give food by themselves (not during the flood).",
  "cmd.food.d.nilo": "The gatherer looks for food by itself and does not stand still: meat on the ground, free fields and berries. During the flood fields and berries rest, so it goes hunting gazelles.",
  "msg.hunger.nilo": "Hunger! There was not enough food during the flood: your people work slower.",
  "msg.winter.nilo": "The Nile flood: the river covered the fields. Every person eats {n} food each month, from what was stored.",
  "msg.winterSoon.nilo": "The Nile flood starts next month. Store food!",
  "msg.spring.nilo": "The river went down and left the land fertile: fields and bushes give food again.",
  "help.l3.nilo": "During the Nile flood every person eats. Keep food stored!",
  "help.l7.nilo": '"Find food": the gatherer looks for food by itself; during the flood, it goes hunting.',
  "dica.inverno.t.nilo": "The flood",
  "dica.inverno.nilo": "At the end of each year the Nile floods: berries and fields rest under the water, and every person eats. Keep food stored! The Find food button makes the gatherer find food by itself.",
  "bld.depot.d.eg.nilo": "Gatherers drop resources here. Pharaoh's granaries kept so much food that during the flood your tribe eats a fifth less.",
  "menu.saved.nilo": " · Nile Valley",
  // D50: a Grécia (docs/20-estudo-grecia.md). Uma chave com '.gr' no fim vale para a tribo da Grécia (função tc), como o '.eg'
  "civ.grecia": "Greece",
  "vs.civ.grecia": "Greek",
  "era.3.gr": "Archaic Period",
  "era.4.gr": "Classical Period",
  "era.5.gr": "Hellenistic Period",
  "era.3.to.gr": "the Archaic Period",
  "era.4.to.gr": "the Classical Period",
  "era.5.to.gr": "the Hellenistic Period",
  "era.3.in.gr": "the Archaic Period",
  "era.4.in.gr": "the Classical Period",
  "era.5.in.gr": "the Hellenistic Period",
  "res.coins.gr": "Drachmas",
  "cmd.fundar.gr": "Open the Olympic Games",
  "cmd.fundar.d.gr": "The great advance: the first Games at Olympia, and the village becomes a polis, a Greek city. Drachmas, the citizen count and festivals arrive.",
  "cmd.avanco.4.gr": "Create democracy",
  "cmd.avanco.4.gr.d": "Cleisthenes gives power to the assembly of the people of Athens, and the Classical Period begins.",
  "cmd.avanco.5.gr": "Crown Alexander",
  "cmd.avanco.5.gr.d": "Alexander becomes king of Macedon at 20 and takes the Greek language and art as far as Egypt and India. The Hellenistic Period begins.",
  "msg.fundacao.gr": "The first Olympic Games! The village is now a polis: drachmas arrive, and every month has a festival.",
  "msg.prataSeen.gr": "The silver of Laurion appeared on the map! Gatherers mine it, and it becomes drachmas, the owl coins of Athens.",
  "msg.censo.gr": "Citizen count! The city counted {n} citizens: +{m} drachmas.",
  "msg.festa.gr": "{nome}! {ef}",
  "cal.festa.gr": "This month's festival",
  "festa.hermeias": "Hermaia",
  "festa.hermeias.d": "the festival of Hermes in the gymnasiums, with races and wrestling for the boys",
  "festa.pa": "Festival of Pan",
  "festa.pa.d": "Pan, god of shepherds and flocks, with a torch race",
  "festa.targelias": "Thargelia",
  "festa.targelias.d": "Apollo and Artemis, with the first fruits of the harvest",
  "festa.plinterias": "Plynteria",
  "festa.plinterias.d": "the day to wash Athena's old statue and her clothes",
  "festa.asclepias": "Asclepieia",
  "festa.asclepias.d": "Asclepius, god of medicine, with theater, music and games at Epidaurus",
  "festa.panateneias": "Panathenaea",
  "festa.panateneias.d": "Athena's great festival; the prize of the games was oil from the sacred olive trees",
  "festa.olimpicos": "Olympic Games",
  "festa.olimpicos.d": "the greatest festival of Greece, with a crowd and the fair of Olympia",
  "festa.carneias": "Carneia",
  "festa.carneias.d": "the festival of Sparta, with a race to catch a runner decorated with ribbons",
  "festa.istmicos": "Isthmian Games",
  "festa.istmicos.d": "in Corinth, the city of two ports and of trade",
  "festa.dionisiacas": "Dionysia",
  "festa.dionisiacas.d": "Dionysus, god of grapes, festivals and theater: plays in the villages",
  "festa.teogamia": "Theogamia",
  "festa.teogamia.d": "the wedding of Zeus and Hera, in the month of weddings",
  "festa.calqueias": "Chalkeia",
  "festa.calqueias.d": "the festival of smiths and craftsmen, for Hephaestus and Athena",
  "bld.center.e3.gr": "Agora",
  "bld.center.e5.gr": "Palace of Pella",
  "bld.house.e3.gr": "Courtyard House",
  "bld.house.e5.gr": "Mosaic House",
  "bld.depot.e3.gr": "Amphora Store",
  "bld.depot.d.gr": "Gatherers drop resources here, in amphorae and big jars of olive oil and grain.",
  "bld.military.e3.gr": "Gymnasium",
  "bld.military.d.gr": "Where young people trained in running and wrestling. Trains the troops of Greece.",
  "bld.stable.d.gr": "Trains the hippeus, the horsemen of Athens (in the Hellenistic Period, the Companions of Alexander).",
  "bld.workshop.d.gr": "Builds the Trojan Horse, which knocks down walls; from the Classical Period, the catapult of Syracuse; in the Hellenistic, the helepolis.",
  "bld.temple.e3.gr": "Doric Temple",
  "bld.temple.e4.gr": "Ionic Temple",
  "bld.temple.e5.gr": "Corinthian Temple",
  "bld.mint.gr": "Treasury",
  "bld.mint.d.gr": "Like the treasuries of Delphi, small temples where cities kept their riches. Makes 1 drachma by itself every 4 seconds.",
  "bld.tufa.gr": "Cyclopean Wall",
  "bld.tufa.d.gr": "Huge stones fitted together: the Greeks thought only the Cyclopes, one-eyed giants, could lift them. Draw it with your finger: your gatherers build it block by block. It stops enemies; your tribe walks through. To get past an enemy wall, send your troops to knock down one block.",
  "bld.aqueduct.gr": "Fountain House",
  "bld.aqueduct.d.gr": "Where people fetched water, brought by tunnels like the one Eupalinos dug through a mountain: room for {n} more people.",
  "bld.basilica.gr": "Stoa",
  "bld.basilica.d.gr": 'The long porch of business and conversation; the Painted Stoa of Athens gave its name to the "Stoic" philosophers. Trade 100 of a resource for {get} of another ({fair} on fair days).',
  "bld.road.gr": "Sacred Way",
  "bld.road.d.gr": "The road of the processions, like the one from Athens to Eleusis. Draw it with your finger: your gatherers pave it block by block. Everyone walks 50% faster on it.",
  "bld.termas.gr": "Sanctuary of Asclepius",
  "bld.termas.d.gr": "Asclepius, god of medicine: the sick slept here hoping for a healing dream, next to the theater. Heals your people nearby, faster than the temple (2 health per second).",
  "bld.coliseu.gr": "Parthenon",
  "bld.coliseu.d.gr": "The wonder of Greece: the temple of Athena on the Acropolis of Athens. When it is finished, if it stands for 10 minutes, you win the game. One per tribe.",
  "unit.hoplita": "Greek Hoplite",
  "unit.hoplita.d": "The citizen of the polis in bronze: Corinthian helmet, a big round shield and a spear. Makes the phalanx. Beats cavalry. Weak against peltasts.",
  "unit.peltasta": "Peltast",
  "unit.peltasta.d": "Light troop from Thrace, with a crescent shield and javelins thrown from close by (the phalanx does not protect against them). Beats hoplites. Weak against archers.",
  "unit.arqueiro_creta": "Cretan Archer",
  "unit.arqueiro_creta.d": "Crete was the island of archers; they also carried a small bronze shield. Beats peltasts and foot soldiers. Weak against cavalry.",
  "unit.hippeus": "Hippeus",
  "unit.hippeus.d": "The horseman of Athens, with a wide-brimmed hat. Fast and cheaper than other cavalry, but weaker. Beats those who shoot and siege machines. Weak against hoplites. Takes 2 places.",
  "unit.hoplita_elite": "Elite Hoplite",
  "unit.hoplita_elite.d": "The picked soldiers of Athens, with the owl shield of Athena. Very well trained: makes the phalanx and beats cavalry. Weak against peltasts.",
  "unit.cavalo_troia": "Trojan Horse",
  "unit.cavalo_troia.d": "The giant wooden horse of the myth, on wheels, used as a battering ram. Slow. Only attacks buildings, but hits very hard.",
  "unit.peltasta_ificrates": "Iphicrates' Peltast",
  "unit.peltasta_ificrates.d": "The Athenian general Iphicrates gave his soldiers longer weapons. Throws javelins from close by. Beats hoplites. Weak against slingers.",
  "unit.hoplita_atenas": "Athenian Hoplite",
  "unit.hoplita_atenas.d": "The hoplites of Marathon, who, Herodotus says, were the first Greeks to charge running. Makes the phalanx. Beats cavalry. Weak against peltasts.",
  "unit.fundeiro_rodes": "Rhodian Slinger",
  "unit.fundeiro_rodes.d": "With lead bullets, they threw farther than anyone. Beats peltasts and foot soldiers. Weak against cavalry.",
  "unit.catapulta": "Catapult of Syracuse",
  "unit.catapulta.d": "The first catapult (Syracuse, 399 BC): a giant bow on a stand that shoots big arrows at people from far away. Slow. Weak against cavalry.",
  "unit.escudo_prata": "Silver Shield",
  "unit.escudo_prata.d": "Veterans of Alexander's guard, with shields covered in silver. Beats phalangites. Weak against the gastraphetes.",
  "unit.falangita": "Phalangite",
  "unit.falangita.d": "The phalanx of Macedon, with the sarissa, a spear about 6 m long: the second row also reaches. Makes the phalanx. Beats cavalry. Weak against the silver shields.",
  "unit.gastrafeta": "Gastraphetes",
  "unit.gastrafeta.d": 'The "belly bow", the first crossbow in Europe: shoots far and hard, but reloads slowly. Beats foot soldiers. Weak against cavalry.',
  "unit.hetairos": "Companion",
  "unit.hetairos.d": "Alexander's Companions, the heavy cavalry with the long spear. Beats those who shoot and siege machines. Weak against phalangites. Takes 2 places.",
  "unit.alexandre": "Alexander",
  "unit.alexandre.d": "Alexander the Great on Bucephalus, the horse he tamed as a boy by turning it toward the sun (it was afraid of its own shadow). Troops near him hit harder. Only one per tribe.",
  "unit.helepolis": "Helepolis",
  "unit.helepolis.d": '"The taker of cities": a huge siege tower on wheels, with catapults inside that throw stones at buildings. Very slow. Only one per tribe. Takes 4 places.',
  "msg.maravilha.gr": "{p} finished the Parthenon! If it stands for 10 minutes, they win. Destroy it!",
  "msg.maravilha.meu.gr": "Your Parthenon is finished! Keep it standing for 10 minutes to win.",
  "msg.maravilhaCaiu.gr": "The Parthenon of {p} fell.",
  "msg.maravilhaCaiu.meu.gr": "Your Parthenon fell!",
  "msg.maravilhaFalta.gr": "{n} min left for the Parthenon of {p}!",
  "msg.maravilhaFalta.meu.gr": "{n} min left: protect your Parthenon!",
  "mar.chip.gr": "Parthenon of {p}",
  "mar.chip.meu.gr": "Your Parthenon: if it stands for {t} more, you win!",
  "mar.chip.outro.gr": "The Parthenon of {p}: if it stands for {t} more, they win. Destroy it!",
  "end.mar.victory.d.gr": "Your Parthenon stood for 10 minutes. Greece is yours!",
  "end.mar.defeat.d.gr": "The Parthenon of {p} stood for 10 minutes.",
  "titulo.3.gr": "Archon of Athens",
  "titulo.4.gr": "Strategos of Athens",
  "titulo.5.gr": "King of Macedon",
  "med.eras.d.3.gr": "Reached the Archaic Period",
  "med.eras.d.4.gr": "Reached the Classical Period",
  "med.eras.d.5.gr": "Reached the Hellenistic Period",
  "med.maravilha.d1.gr": "Built the Parthenon",
  "med.maravilha.d2.gr": "Kept the Parthenon standing for 5 minutes",
  "med.maravilha.d3.gr": "Won with the Parthenon",
  "med.maravilha.como.gr": "Build the Parthenon: bronze when it is finished, silver after 5 minutes standing, gold when you win with it.",
  "help.l11.gr": "After opening the Olympic Games (the Archaic Period): drachmas come from the silver of Laurion, the Treasury, the market and the citizen count (every 2 years). Every month has a festival with a small bonus: see the calendar at the top of the screen.",
  "help.l13.gr": "Phalanx: two or more hoplites (or phalangites) standing or fighting side by side close their shields by themselves: blows from close by hurt half. Walking, the formation opens, and javelins, arrows and stones hurt the same. Alexander (Hellenistic Period): only one per tribe; troops near him hit harder.",
  "help.l14.gr": "Parthenon (Hellenistic Period): build it and keep it standing for 10 minutes to win. If a rival builds a wonder, attack it!",
  "vs.falange": "Phalanx: blows from close by hurt half; walking, the formation opens.",
  "info.falange": "phalanx closed",
  "sel.falange": "{n} in a closed phalanx (blows from close by hurt half)",
  // D51: o mapa da Ática
  "mapa.atica": "Attica",
  "menu.saved.atica": " · Attica",
  "unit.cabra": "Wild Goat",
  "unit.cabra.d": "Runs away when hit. {food} food."
}, L3 = {
  "res.food": "Comida",
  "res.wood": "Madeira",
  "res.stone": "Pedra",
  "res.metal": "Metal",
  "res.coins": "Moedas",
  "res.pop": "População",
  "pop.tip": "População: {n} de {cap} (esta era permite até {max})",
  "era.0": "Idade da Pedra",
  "era.1": "Neolítico",
  "era.2": "Idade dos Metais",
  "era.3": "Reino",
  "era.4": "República",
  "era.5": "Império",
  "era.1.to": "o Neolítico",
  "era.2.to": "a Idade dos Metais",
  "era.3.to": "o Reino",
  "era.4.to": "a República",
  "era.5.to": "o Império",
  "era.1.in": "no Neolítico",
  "era.2.in": "na Idade dos Metais",
  "era.3.in": "no Reino",
  "era.4.in": "na República",
  "era.5.in": "no Império",
  "season.0": "Primavera",
  "season.1": "Verão",
  "season.2": "Outono",
  "season.3": "Inverno",
  "cal.year": "Ano {y}",
  "tribe.0": "Tribo vermelha",
  "tribe.1": "Tribo azul",
  "tribe.2": "Tribo amarela",
  "tribe.3": "Tribo roxa",
  "tribe.6": "Bárbaros",
  "tribe.wild": "Animal selvagem",
  "tribe.you": "Sua tribo",
  "unit.villager": "Coletor",
  "unit.warrior": "Guerreiro de clava",
  "unit.hunter": "Caçador",
  "unit.dog": "Cão",
  "unit.axeman": "Guerreiro de machado",
  "unit.archer": "Arqueiro",
  "unit.spearman": "Lanceiro",
  "unit.deer": "Cervo",
  "unit.boar": "Javali",
  "unit.wolf": "Lobo",
  "unit.aurochs": "Auroque",
  "unit.barbarian": "Bárbaro",
  "unit.carcass": "Caça abatida",
  "unit.villager.d": "Coleta comida, madeira e pedra, caça e constrói.",
  "unit.warrior.d": "Lutador básico com clava.",
  "unit.hunter.d": "Arremessa lanças de longe.",
  "unit.dog.d": "Batedor rápido que enxerga longe.",
  "unit.axeman.d": "Lutador mais forte, com machado de pedra.",
  "unit.archer.d": "Atira flechas de longe.",
  "unit.spearman.d": "Forte contra animais e cavaleiros.",
  "unit.deer.d": "Foge quando é atingido. {food} de comida.",
  "unit.boar.d": "Revida! {food} de comida.",
  "unit.wolf.d": "Perigoso. Ataca quem chega perto.",
  "unit.aurochs.d": "Enorme e forte. {food} de comida.",
  "unit.barbarian.d": "Ataca todas as tribos.",
  "unit.carcass.d": "Os coletores podem tirar {food} de comida daqui.",
  "bld.center": "Centro da aldeia",
  "bld.house": "Casa",
  "bld.depot": "Depósito",
  "bld.military": "Campo de treino",
  "bld.farm": "Campo de trigo",
  "bld.pen": "Curral",
  "bld.sanctuary": "Santuário",
  "bld.camp": "Acampamento bárbaro",
  "bld.center.d": "Treina coletores e recebe recursos. Aqui se avança para a próxima era.",
  "bld.house.d": "Espaço para mais {n} pessoas.",
  "bld.depot.d": "Os coletores entregam recursos aqui. Construa perto de árvores ou pedras.",
  "bld.military.d": "Treina guerreiros.",
  "bld.farm.d": "Um coletor cultiva. Dá comida o ano todo, menos no inverno.",
  "bld.pen.d": "As ovelhas dão comida sozinhas (menos no inverno).",
  "bld.sanctuary.d": "Cura devagar o seu povo que estiver perto.",
  "bld.camp.d": "Destrua para pegar o que eles guardam.",
  "do.idle": "Esperando ordens",
  "do.forage": "Procurando comida",
  "do.move": "Andando",
  "do.wood": "Cortando madeira",
  "do.berry": "Colhendo frutos",
  "do.stone": "Tirando pedra",
  "do.metal": "Tirando metal",
  "do.farm": "Cultivando",
  "do.meat": "Pegando a carne",
  "do.hunt": "Caçando",
  "do.build": "Construindo",
  "do.fight": "Lutando",
  "do.return": "Levando {n} de {res} para casa",
  "do.amove": "Marchando",
  "do.flee": "Fugindo!",
  "msg.fuga": "Seus coletores estão fugindo de inimigos!",
  "info.hp": "Vida",
  "info.building": "Em construção",
  "info.queue": "Treinando",
  "info.food": "Comida",
  "info.farmer": "Lavrador: {who}",
  "info.yes": "trabalhando",
  "info.no": "ninguém — mande um coletor",
  "sel.none": "Nada selecionado",
  "sel.many": "{n} selecionados",
  "sel.clear": "Limpar seleção",
  "cmd.build": "Construir",
  "cmd.back": "Voltar",
  "cmd.stop": "Parar",
  "cmd.disband": "Dispensar",
  "cmd.disband.ok": "Confirmar",
  "cmd.disband.d": "As unidades escolhidas vão embora da tribo e liberam as vagas (o custo não volta). Aperte duas vezes para confirmar; no computador, a tecla Delete também serve.",
  "msg.dispensada": "1 unidade foi dispensada.",
  "msg.dispensadas": "{n} unidades foram dispensadas.",
  "cmd.food": "Buscar comida",
  "cmd.food.d": "O coletor procura comida sozinho e não fica parado: carne no chão, campos livres e frutos. No inverno campos e frutos descansam, então ele vai caçar veados.",
  "cmd.food.off": "Ligado: este coletor procura comida sozinho. Aperte de novo para desligar.",
  "cmd.rally": "Ponto de encontro",
  "cmd.ageup": "Avançar para {era}",
  "cmd.aging": "Avançando para {era}…",
  "cmd.cancelQueue": "Cancelar o último",
  "cmd.place": "Construir aqui",
  "cmd.cancel": "Cancelar",
  "why.cost": "Falta {res}.",
  "why.pop": "Construa mais casas para treinar mais gente.",
  "why.popEra": "Limite de população desta era.",
  "why.queue": "A fila está cheia (5).",
  "why.age": "Antes, construa 2 tipos diferentes de construção desta era ({n}/2).",
  "why.ageBusy": "Já está avançando.",
  "why.villager": "Selecione um coletor para construir.",
  "why.era": "Disponível {era}.",
  "why.maxEra": "Mais eras chegam nas próximas atualizações.",
  "why.done": "Espere terminar a construção.",
  "place.mouse": "Clique onde construir · botão direito cancela · segure Shift para construir mais",
  "place.touch": "Toque onde construir e depois confirme",
  "place.bad": "Não dá para construir aí.",
  "rally.hint": "Toque para onde as pessoas novas devem ir",
  "rally.set": "Ponto de encontro marcado.",
  "btn.idle": "Ocioso",
  "btn.army": "Exército",
  "btn.home": "Aldeia",
  "btn.fog": "Névoa",
  "btn.help": "Ajuda",
  "btn.menu": "Menu",
  "q.high": "Alta",
  "q.medium": "Média",
  "q.low": "Baixa",
  "q.auto": "Gráficos ajustados para {q} ({fps} fps)",
  "q.label": "Gráficos",
  "hint.mouse": "Clique para selecionar · botão direito numa árvore, arbusto, animal ou no chão para dar uma ordem · arraste para selecionar vários · WASD move a vista · roda para zoom · Q/E para girar",
  "hint.touch": "Toque para selecionar · depois toque numa árvore, arbusto, animal ou no chão para dar uma ordem · arraste para mover a vista · segure e arraste para selecionar vários · pinça para zoom",
  "msg.built": "{b} ficou pronto.",
  "msg.hunger": "Fome! Faltou comida no inverno: seu povo trabalha mais devagar.",
  "msg.spring": "Primavera: os campos e os arbustos voltam a dar comida.",
  "msg.winter": "Inverno: cada pessoa come {n} de comida por mês. Campos e frutos descansam.",
  "msg.winterSoon": "O inverno começa no próximo mês. Guarde comida!",
  "msg.underAttack": "Estamos sendo atacados!",
  "msg.campLoot": "Acampamento bárbaro destruído: +200 de comida e +150 de madeira!",
  "msg.centerLost": "Nosso Centro da aldeia foi destruído!",
  "msg.centerDanger": "O Centro da aldeia está caindo! Defenda-o ou a tribo perde.",
  "msg.popEra": "Limite de população desta era.",
  "msg.popHouses": "Construa mais casas para a tribo crescer.",
  "msg.raidSoon": "Os bárbaros estão vindo!",
  "msg.defeated": "{p} foi derrotada.",
  "msg.youDefeated": "Sua tribo foi derrotada.",
  "msg.ageMe": "Sua tribo entrou {era}!",
  "msg.ageOther": "{p} entrou {era}.",
  "msg.go": "Ver",
  "menu.tagline": "Da Idade da Pedra a Roma, ao Egito e à Grécia",
  "menu.continue": "Continuar",
  "menu.saved": "{era} · ano {y} · {r} rivais",
  "menu.new": "Novo jogo",
  "menu.rivals": "Tribos rivais",
  "menu.difficulty": "Dificuldade",
  "diff.0": "Fácil",
  "diff.1": "Normal",
  "diff.2": "Difícil",
  "menu.start": "Começar",
  "menu.back": "Voltar",
  "menu.credits": "Feito por Bento, Jojô e Pai",
  "menu.local": "Seu jogo fica salvo neste aparelho.",
  "acct.checking": "Conferindo sua conta…",
  "acct.looking": "Procurando o jogo salvo desta conta…",
  "acct.yours": "Sua conta",
  "acct.savesHere": "Seu jogo fica salvo nesta conta (e neste aparelho).",
  "acct.switch": "Ver código ou trocar de conta",
  "acct.none": "Sem conta",
  "acct.deviceOnly": "Seu jogo fica salvo só neste aparelho.",
  "acct.login": "Entrar ou criar conta",
  "acct.why": "Com uma conta, você continua em outro aparelho.",
  "acct.otherHint": "O jogo da conta {name} está guardado nela. Entre na conta para continuar.",
  "save.inAccount": "Salvo na conta {name}",
  "save.deviceOnly": "Salvo só neste aparelho",
  "save.adopt": "Jogo deste aparelho, sem conta: vai passar para a conta {name}",
  "new.inAccount": "O jogo novo vai ficar salvo na conta {name}.",
  "new.deviceOnly": "O jogo novo vai ficar salvo só neste aparelho.",
  "new.replaces": "Ele fica no lugar do jogo salvo.",
  "acct.pauseAccount": "Salvando na conta {name}.",
  "acct.pauseNone": "Sem conta: salvando só neste aparelho.",
  "acct.pauseLogin": "Entrar para salvar numa conta",
  "acct.pauseOther": "Este jogo é da conta {name}. Entre nela para salvar na nuvem; por enquanto ele fica salvo neste aparelho.",
  "acct.pauseAdopt": "Ao salvar, este jogo passa para a conta {name}.",
  "pause.saving": "Salvando…",
  "pause.savedBoth": "Salvo na conta {name} e neste aparelho.",
  "pause.savedLocalOnly": "Salvo neste aparelho. A conta {name} não respondeu; tento de novo depois.",
  "pause.savedOther": "Salvo neste aparelho. Este jogo é da conta {name}.",
  "pause.savedCloudOnly": "Salvo na conta {name}. Neste aparelho não coube.",
  "pause.title": "Pausado",
  "pause.resume": "Voltar ao jogo",
  "pause.save": "Salvar o jogo",
  "pause.saved": "Salvo neste aparelho.",
  "pause.saveFail": "Não deu para salvar neste aparelho.",
  "pause.quit": "Salvar e sair",
  "pause.time": "{m} minutos de jogo",
  "end.victory": "Vitória!",
  "end.victory.d": "Todas as tribos rivais foram derrotadas. Seu povo será lembrado.",
  "end.defeat": "Derrota",
  "end.defeat.d": "O Centro da aldeia caiu e sua tribo foi derrotada. Tente de novo!",
  "end.watch": "Continuar olhando",
  "end.menu": "Voltar ao menu",
  "carregando.titulo": "Preparando o mundo",
  "carregando.voce": "Você sabia?",
  "help.title": "Como jogar",
  "help.close": "Voltar ao jogo",
  "help.goal": "Objetivo: fazer sua tribo crescer, passar pelos invernos e destruir o Centro da aldeia de cada tribo rival. Se o seu Centro cair, você perde. Chegue ao Neolítico para plantar.",
  "help.l1": "Selecione coletores e mande-os para frutos, árvores, pedras ou animais: eles levam tudo para casa sozinhos.",
  "help.l2": "Construa casas para crescer, um depósito perto das árvores e um campo de treino para os guerreiros.",
  "help.l5.touch": "Toque e segure um ícone para ver o nome e para que ele serve.",
  "help.l5.mouse": "Pare o mouse em cima de um ícone para ver o nome e para que ele serve.",
  "help.l6": "Árvores, pedras, frutos e animais acabam e não voltam. Os campos de trigo não acabam.",
  "help.l7": '"Buscar comida": o coletor procura comida sozinho; no inverno, vai caçar.',
  "help.l3": "No inverno cada pessoa come. Deixe comida guardada!",
  "help.l4": "Com 2 tipos de construção prontos, o Centro da aldeia pode avançar para a próxima era.",
  "amigo.convidar": "Convidar um amigo",
  "amigo.convidar.d": "Um amigo entra no seu jogo com um código. Você escolhe o papel dele: Chefe de Logística ou Líder de Combate.",
  "papel.logistica": "Chefe de Logística",
  "papel.combate": "Líder de Combate",
  "papel.logistica.d": "Coletores, construções, treinar, pesquisas, avançar de era e mercado.",
  "papel.combate.d": "Todas as tropas: andar, atacar e treinar mais tropas.",
  "papel.pergunta": "Qual vai ser o papel do seu amigo?",
  "papel.regra": "Você fica com o outro papel. Os dois podem treinar tropas.",
  "papel.voltar": "Voltar",
  "papel.dele": "Seu amigo: {papel}",
  "papel.seu": "Você: {papel}",
  "papel.trocar": "Trocar os papéis",
  "papel.seuPapel": "Seu papel: {papel}",
  "papel.agora": "Agora você é o {papel}.",
  "papel.voceE": "Você é o {papel}.",
  "papel.quem": "Quem comanda é {name} ({papel}).",
  "papel.soTreinar": "Aqui você pode treinar tropas. O resto é com {name} ({papel}).",
  "amigo.entrouComo": "{name} entrou como {papel}!",
  "amigo.saiuTudo": "{name} saiu. Você comanda tudo de novo.",
  "amigo.chipPapel": "Com {name} · Você: {papel}",
  "online.jogar": "Jogar online",
  "online.jogar.d": "Cada pessoa com a sua tribo, até 4, com um código.",
  "online.criar": "Criar partida",
  "online.entrar": "Entrar com código",
  "online.digite": "Digite o código da partida:",
  "online.entrarBtn": "Entrar",
  "online.semConta": "Para jogar online, entre na sua conta.",
  "online.criando": "Criando a partida…",
  "online.entrando": "Entrando…",
  "online.erroCriar": "Não deu para criar a partida. Tente de novo.",
  "online.semRede": "Sem conexão com o servidor. Tente de novo.",
  "sala.titulo": "Sala de espera",
  "sala.codigo": "Código da partida",
  "sala.instrucoes": 'Peça aos amigos para tocar em "Jogar online", depois em "Entrar com código", e digitar este código.',
  "sala.modo": "Modo",
  "modo.1": "1 contra 1",
  "modo.2": "2 contra 2",
  "modo.3": "Todos (3)",
  "modo.4": "Todos (4)",
  "modo.1.d": "Duas tribos, uma contra a outra.",
  "modo.2.d": "Dois times de duas tribos. Aliados ficam lado a lado.",
  "modo.3.d": "Três tribos, cada uma por si.",
  "modo.4.d": "Quatro tribos, cada uma por si.",
  "sala.dif": "Computador nas vagas vazias",
  "sala.time": "Time {n}",
  "sala.computador": "Computador",
  "sala.voce": "você",
  "sala.trocar": "Toque em duas tribos para trocar as pessoas de lugar.",
  "sala.comecar": "Começar",
  "sala.precisa": "Para começar, precisa de pelo menos 2 pessoas.",
  "sala.civ": "Civilização: {civ}",
  "sala.civs": "Toque na sua civilização para trocar entre Roma e Egito.",
  "sala.civs.criador": "Toque na sua civilização para trocar entre Roma e Egito. A do computador, você escolhe também.",
  "sala.esperando": "Esperando {name} começar…",
  "sala.sair": "Sair",
  "sala.fechou": "Quem criou a partida saiu.",
  "online.titulo": "Partida online",
  "online.pausadoTodos": "O jogo está pausado para todos.",
  "online.naoPausa": "Na partida online, só quem dá o ritmo pausa: o jogo continua.",
  "online.pausado": "{name} pausou o jogo.",
  "online.sair": "Sair da partida",
  "online.sair.d": "O computador assume a sua tribo.",
  "online.esperaAnf": "Esperando {name} voltar…",
  "online.sincronizando": "Sincronizando…",
  "online.reconectando": "A internet piscou. Reconectando…",
  "online.caiu": "A internet de {name} piscou.",
  "online.voltou": "{name} voltou.",
  "online.saiu": "{name} saiu. O computador assumiu a tribo.",
  "online.anfitriao": "Agora {name} dá o ritmo da partida.",
  "online.anfitriaoVoce": "Agora você dá o ritmo da partida.",
  "online.fim": "A partida acabou.",
  "online.voceE": "Você é a tribo {cor}.",
  "online.aliado": "aliado",
  "online.computadorDe": "{name} (computador)",
  "online.perdeu": "Sua tribo perdeu",
  "online.perdeu.time": "Seu time continua: torça pelo seu aliado!",
  "online.perdeu.d": "Você pode continuar olhando a partida ou sair.",
  "online.olhar": "Continuar olhando",
  "end.time.victory": "Seu time venceu!",
  "end.time.defeat": "Seu time perdeu",
  "end.time.victory.d": "O seu time foi o último de pé.",
  "end.time.defeat.d": "Desta vez não deu. Que tal outra partida?",
  "end.online.victory": "Você venceu!",
  "end.online.defeat": "Você perdeu",
  "end.online.victory.d": "A sua tribo foi a última de pé.",
  "end.online.defeat.d": "Desta vez não deu. Que tal outra partida?",
  "sinal.btn": "Sinal",
  "sinal.ajuda": "Ajuda aqui",
  "sinal.atacar": "Atacar aqui",
  "sinal.cuidado": "Cuidado",
  "sinal.toque": "Toque no mapa: {sinal}",
  "sinal.de": "{name}: {sinal}",
  "cor.0": "vermelha",
  "cor.1": "azul",
  "cor.2": "amarela",
  "cor.3": "roxa",
  "msg.defeatedDe": "A tribo de {p} foi derrotada.",
  "regras.label": "Regras",
  "regras.normal": "Normal",
  "regras.beta": "Beta",
  "regras.segure": "Segure um botão para ver o que muda.",
  "regras.normal.t": "Regras normais",
  "regras.normal.l1": "As regras de sempre: 4 coletores e um cão no começo.",
  "regras.normal.l2": "O Centro dá 8 vagas e cada casa 4 a 6. Até 30 pessoas na Idade da Pedra, 60 no Neolítico e 90 nos Metais.",
  "regras.normal.l3": "Os coletores carregam 10 por viagem.",
  "regras.beta.t": "Regras beta: o que muda",
  "regras.beta.l1": "Começa com 4 coletores, sem o cão.",
  "regras.beta.l2": "O Centro e cada casa dão 4 vagas. Limite de gente por era: 12, 16, 19, 23, 26 e 30 (normal: 30, 60, 90…).",
  "regras.beta.l3": "Os coletores carregam 15 (normal: 10) e trabalham mais depressa a cada era: rendem 17% a mais na Idade da Pedra, 50% no Neolítico e 61% nos Metais.",
  "regras.beta.l4": "As tropas batem 30% mais forte.",
  "regras.beta.l5": "As eras passam mais depressa: cerca de 10 min até o Neolítico e mais 12 até os Metais.",
  "regras.salvo": "regras beta",
  "regras.naPartida": "Jogando com as regras beta.",
  "amigo.criando": "Criando o convite…",
  "amigo.codigo": "Código para o seu amigo",
  "amigo.instrucoes": 'Peça ao seu amigo para abrir o Origines, tocar em "Entrar no jogo de um amigo" e digitar este código.',
  "amigo.esperando": "Esperando o amigo…",
  "amigo.jogando": "{name} está jogando com você.",
  "amigo.encerrar": "Encerrar o convite",
  "amigo.semConta": "Para jogar com um amigo, entre na sua conta.",
  "amigo.erroCriar": "Não deu para criar o convite agora. Tente de novo.",
  "amigo.entrar": "Entrar no jogo de um amigo",
  "amigo.digite": "Digite o código que o seu amigo recebeu.",
  "amigo.codigoCampo": "Código",
  "amigo.entrarBtn": "Entrar",
  "amigo.entrando": "Entrando…",
  "amigo.entrandoEm": "Entrando no jogo de {name}…",
  "amigo.semRede": "Sem conexão com o servidor. Tente de novo.",
  "amigo.versao": "Vocês estão com versões diferentes do jogo. Recarreguem a página e tentem de novo.",
  "amigo.chip": "Com {name}",
  "amigo.entrou": "{name} entrou no seu jogo!",
  "amigo.saiu": "{name} saiu do jogo.",
  "amigo.pausado": "O anfitrião pausou o jogo.",
  "amigo.espera": "Esperando o anfitrião voltar…",
  "amigo.sincronizando": "Sincronizando o jogo…",
  "amigo.caiu": "A internet piscou. Reconectando…",
  "amigo.fim.t": "O jogo parou",
  "amigo.fim": "O anfitrião saiu. O jogo parou.",
  "amigo.erro.t": "Não deu para entrar",
  "amigo.titulo": "Jogando com {name}",
  "amigo.noJogoDe": "Você está no jogo de {name}. Só quem convidou salva o jogo.",
  "amigo.sair": "Sair do jogo do amigo",
  "help.l8": '"Convidar um amigo" (no menu): escolha o papel do amigo, Chefe de Logística (coletores e construções) ou Líder de Combate (tropas). Ele entra com um código de 4 letras, e os dois podem treinar tropas.',
  "help.l10": '"Jogar online" (na tela inicial, com a conta): cada pessoa joga com a sua tribo, até 4, com um código. No 2 contra 2, aliados não se atacam, enxergam juntos e podem mandar sinais prontos no mapa.',
  "help.l9": "Quem vence quem? Toque nas espadas cruzadas no alto da tela. Ao escolher uma tropa, o painel também mostra quem ela vence e para quem perde.",
  "btn.vs": "Quem vence quem",
  "vs.win": "Vence",
  "vs.lose": "Perde para",
  "vs.beats": "vence",
  "vs.cycle": "A roda das tropas",
  "vs.intro": "Cada tropa vence algumas e perde para outras. Mande a certa contra o inimigo e misture as tropas!",
  "vs.animals": "Animais",
  "vs.buildings": "Construções",
  "vs.anyone": "Qualquer soldado (ele não se defende)",
  "vs.enemy": "Inimigo",
  "vs.from": "Chega {era}",
  "vs.far": "Ataca de longe",
  "vs.scout": "Batedor: corre e enxerga longe; luta pouco",
  "vs.fast": "Muito rápido",
  "vs.foot": "Luta a pé",
  "vs.muros": "Muros",
  "vs.muroForte": "Derruba muro depressa",
  "vs.muroFraco": "Derruba muro devagar",
  "vs.muroCima": "Atira por cima do muro (derruba devagar)",
  "lang.label": "Idioma",
  loading: "Carregando o mundo…",
  // Idade dos Metais (M2)
  "bld.forge": "Forja",
  "bld.forge.d": "Pesquise Bronze e Ferro: soldados mais fortes.",
  "bld.market": "Mercado",
  "bld.market.d": "Troque 100 de um recurso por {get} de outro. Nos dias de feira (no começo de cada estação), você recebe {fair}. Aqui se pesquisa a Roda.",
  "bld.stable": "Estábulo",
  "bld.stable.d": "Treina cavaleiros.",
  "bld.workshop": "Oficina",
  "bld.workshop.d": "Faz aríetes.",
  "bld.wall": "Muralha",
  "bld.wall.d": "Mais forte que a paliçada. Desenhe com o dedo: os coletores fazem bloco a bloco. Barra os inimigos; a sua tribo passa. Para passar pelo muro de outra tribo, mande as tropas derrubarem um bloco.",
  "bld.palisade": "Paliçada",
  "bld.palisade.d": "Muro de troncos apontados. Desenhe com o dedo: os coletores fazem bloco a bloco. Barra os inimigos; a sua tribo passa. Para passar pelo muro de outra tribo, mande as tropas derrubarem um bloco.",
  "bld.tower": "Torre",
  "bld.tower.d": "Atira flechas nos inimigos por perto.",
  "bld.center.e2": "Salão do chefe",
  "bld.military.e2": "Quartel",
  "unit.swordsman": "Espadachim",
  "unit.swordsman.d": "Lutador forte, com espada de bronze. Vence lanceiros.",
  "unit.slinger": "Fundeiro",
  "unit.slinger.d": "Atira pedras com a funda. Bom contra lutadores a pé.",
  "unit.horseman": "Cavaleiro",
  "unit.horseman.d": "Rápido. Vence quem atira de longe e os aríetes. Fraco contra lanceiros.",
  "unit.ram": "Aríete",
  "unit.ram.d": "Lento. Só ataca construções, mas bate muito forte.",
  "tech.bronze": "Bronze",
  "tech.bronze.d": "+1 de ataque para os soldados.",
  "tech.iron": "Ferro",
  "tech.iron.d": "+1 de ataque e +1 de armadura para os soldados.",
  "tech.wheel": "Roda",
  "tech.wheel.d": "Os coletores levam 15 em vez de 10.",
  "trade.give": "Dar {res}",
  "trade.giveShort": "Dar",
  "trade.get": "Receber {n} de {res}",
  "trade.fair": "Dia de feira!",
  "why.techDone": "Já pesquisado.",
  "why.techQueued": "Já está na fila.",
  "why.needs": "Primeiro pesquise {tech}.",
  "why.trade": "Precisa de 100 de {res} para trocar.",
  "msg.tech": "Pesquisa pronta: {tech}!",
  "msg.fair": "Dia de feira! Trocas melhores no Mercado por 30 segundos.",
  "msg.metalSeen": "O metal apareceu no mapa! Os coletores já podem minerar.",
  "place.muro.mouse": "Arraste para desenhar o muro · clique: linha reta · botão direito cancela",
  "place.muro.touch": "Arraste o dedo para desenhar o muro",
  "place.muro.mouse2": "Enter constrói",
  "place.muro.dica": "Toque: linha reta · Dois dedos: mover o mapa",
  "muro.blocos": "{n} blocos · {v} de {res}, pagos um a um",
  "muro.vermelhos": "os vermelhos não dá para construir",
  "cmd.undo": "Desfazer",
  "muro.falta": "falta {v} de {res} para o primeiro bloco",
  "do.waitRes": "Esperando {res}",
  "msg.muroFalta": "Falta {res} para o próximo bloco do muro",
  "msg.muroInimigo": "Um muro inimigo fecha o caminho. Mande as tropas atacar um bloco do muro para passar (machados e aríetes derrubam depressa).",
  "taxa.min": "/min",
  "taxa.tip": "{res}: {n} · {v} por minuto (média dos últimos 2 minutos)",
  "taxa.tip.food": "Comida: {n} · {v} por minuto (o que entra menos o que a tribo come; média dos últimos 2 minutos)",
  // M3: Reino e República
  "bld.center.e3": "Fórum",
  "bld.house.e3": "Casa de átrio",
  "bld.house.e4": "Domus",
  "bld.depot.e3": "Horreum",
  "bld.military.e4": "Castra",
  "bld.tufa": "Muralha de tufo",
  "bld.tufa.d": "Blocos grandes de tufo, a pedra de Roma: mais forte que a muralha seca. Desenhe com o dedo: os coletores fazem bloco a bloco. Barra os inimigos; a sua tribo passa. Para passar pelo muro de outra tribo, mande as tropas derrubarem um bloco.",
  "bld.temple": "Templo",
  "bld.temple.e3": "Templo etrusco",
  "bld.temple.d": "Cura a sua gente por perto, mais depressa e de mais longe que o santuário.",
  "bld.mint": "Casa da moeda",
  "bld.mint.d": 'Faz 1 moeda sozinha a cada 4 segundos. A palavra "moeda" vem de Moneta, o templo onde Roma fazia o seu dinheiro.',
  "bld.aqueduct": "Aqueduto",
  "bld.aqueduct.d": "Traz água para a cidade: espaço para mais {n} pessoas.",
  "bld.basilica": "Basílica",
  "bld.basilica.d": "O salão dos negócios e da justiça. Troque 100 de um recurso por {get} de outro ({fair} nos dias de feira).",
  "bld.road": "Estrada",
  "bld.road.d": "Estrada romana de pedras. Desenhe com o dedo: os coletores calçam bloco a bloco. Todo mundo anda 50% mais depressa em cima dela.",
  "unit.hoplite": "Hoplita",
  "unit.hoplite.d": "Soldado da falange, com lança comprida e escudo redondo grande. Vence a cavalaria e os lanceiros. Fraco contra fundeiros.",
  "unit.eques": "Eques",
  "unit.eques.d": "Cavaleiro romano. Rápido. Vence quem atira de longe e as máquinas de cerco. Fraco contra lanças.",
  "unit.hastatus": "Hastatus",
  "unit.hastatus.d": "Legionário com escudo grande e espada curta (o gládio). Vence os triários. Fraco contra os vélites.",
  "unit.triarius": "Triarius",
  "unit.triarius.d": "Veterano com lança comprida. Vence a cavalaria. Fraco contra os hastati.",
  "unit.velite": "Vélite",
  "unit.velite.d": "Soldado leve que atira dardos e usa pele de lobo na cabeça. Vence quem luta a pé. Fraco contra a cavalaria.",
  "unit.scorpio": "Scorpio",
  "unit.scorpio.d": "Máquina que atira virotes grandes nas pessoas, de longe. Lento. Fraco contra a cavalaria.",
  "unit.ballista": "Ballista",
  "unit.ballista.d": "Máquina que atira pedras grandes nas construções, de longe. Só ataca construções.",
  "unit.gaul": "Guerreiro gaulês",
  "unit.gaul.d": "Bárbaro do norte, com espada comprida. Mais forte que os outros bárbaros: vem contra as tribos que já chegaram à Era IV.",
  "cmd.fundar": "Fundar Roma",
  "cmd.fundar.d": "O grande avanço: a aldeia vira a cidade de Roma. Chegam as moedas, a prata, o censo e os festivais.",
  "do.silver": "Tirando prata",
  "msg.fundacao": "Roma foi fundada! Chegam as moedas, e todo mês tem festival.",
  "msg.prataSeen": "A prata apareceu no mapa! Os coletores tiram a prata e ela vira moedas.",
  "msg.censo": "Censo! Foram contadas {n} pessoas: +{m} moedas.",
  "msg.festa": "Festival: {nome}! {ef}",
  "cal.festa": "Festival deste mês",
  "festa.equirria": "Equírria",
  "festa.parilia": "Parília",
  "festa.ambarvalia": "Ambarválias",
  "festa.vestalia": "Vestália",
  "festa.apollinares": "Jogos de Apolo",
  "festa.consualia": "Consuália",
  "festa.romani": "Jogos Romanos",
  "festa.armilustrium": "Armilústrio",
  "festa.plebeii": "Jogos Plebeus",
  "festa.saturnalia": "Saturnália",
  "festa.compitalia": "Compitália",
  "festa.terminalia": "Terminália",
  "festa.equirria.d": "corridas de cavalo para Marte, o deus da guerra",
  "festa.parilia.d": "Pales, a deusa dos pastores, e o aniversário de Roma",
  "festa.ambarvalia.d": "a bênção dos campos",
  "festa.vestalia.d": "Vesta, a deusa do lar",
  "festa.apollinares.d": "Apolo, o deus que cura",
  "festa.consualia.d": "Conso, o deus dos celeiros",
  "festa.romani.d": "jogos para Júpiter",
  "festa.armilustrium.d": "as armas são limpas e guardadas",
  "festa.plebeii.d": "jogos do povo",
  "festa.saturnalia.d": "Saturno, o deus da fartura",
  "festa.compitalia.d": "os deuses das encruzilhadas",
  "festa.terminalia.d": "Término, o deus dos marcos das divisas",
  "festa.ef.treino": "As tropas treinam 50% mais depressa neste mês.",
  "festa.ef.campos": "Os campos rendem 25% mais neste mês.",
  "festa.ef.curral": "Os currais rendem o dobro neste mês.",
  "festa.ef.obra": "As obras andam 50% mais depressa neste mês.",
  "festa.ef.cura": "Todo mundo se cura devagar neste mês, em qualquer lugar.",
  "festa.ef.mercado": "O mercado troca como na feira o mês inteiro.",
  "festa.ef.inverno": "A sua tribo come a metade neste mês.",
  "place.estrada.mouse": "Arraste para desenhar a estrada · clique: linha reta · botão direito cancela",
  "place.estrada.touch": "Arraste o dedo para desenhar a estrada",
  "msg.estradaFalta": "Falta {res} para o próximo bloco da estrada",
  "help.l12": '"Dispensar": escolha unidades e aperte Dispensar duas vezes. Elas vão embora da tribo e liberam as vagas, por exemplo para dar lugar a tropas mais fortes (o custo não volta).',
  "help.l11": "Depois de fundar Roma (o Reino): as moedas vêm da prata, da casa da moeda, do mercado e do censo (a cada 2 anos). Todo mês tem um festival com um bônus pequeno: veja no calendário, no alto da tela.",
  // dicas da primeira partida (docs/15)
  "dica.de": "Dica {n} de {total}",
  "dica.proxima": "Próxima",
  "dica.pular": "Pular dicas",
  "dica.jogar": "Jogar!",
  "dica.rever": "Ver as dicas de novo",
  "dica.tribo.t": "Sua tribo",
  "dica.tribo": "Você comanda uma tribo da Idade da Pedra. Faça ela crescer e avance de era até virar Roma ou o Egito. Para vencer, derrube o Centro da aldeia das tribos rivais. Se o seu cair, você perde.",
  "dica.ordens.t": "Dar ordens",
  "dica.ordens.touch": "Toque num coletor para escolher. Depois toque num arbusto de frutos ou numa árvore: ele colhe e leva tudo para casa sozinho. Arraste o dedo para mover a vista.",
  "dica.ordens.mouse": "Clique num coletor para escolher. Depois clique com o botão direito num arbusto de frutos ou numa árvore: ele colhe e leva tudo para casa sozinho. WASD move a vista.",
  "dica.gente.t": "Mais gente",
  "dica.gente.touch": "Toque no Centro da aldeia e treine coletores: eles custam comida. Para caber mais gente, escolha um coletor, toque em Construir e depois em Casa (custa madeira).",
  "dica.gente.mouse": "Clique no Centro da aldeia e treine coletores: eles custam comida. Para caber mais gente, escolha um coletor, clique em Construir e depois em Casa (custa madeira).",
  "dica.inverno.t": "O inverno",
  "dica.inverno": "No fim de cada ano chega o inverno: os frutos e os campos descansam, e cada pessoa come. Deixe comida guardada! O botão Buscar comida faz o coletor achar comida sozinho.",
  "dica.defesa.t": "Proteja a aldeia",
  "dica.defesa": "Tribos rivais e bárbaros vão atacar. Treine guerreiros no campo de treino. As espadas cruzadas, no alto, mostram quem vence quem, e a Ajuda (no ? ou no Menu) explica o resto.",
  // som
  "snd.label": "Som",
  "snd.music": "Música",
  "snd.sfx": "Efeitos",
  "snd.amb": "Ambiente",
  "snd.l0": "Desligado",
  "snd.l1": "Baixo",
  "snd.l2": "Médio",
  "snd.l3": "Alto",
  "snd.mute": "Silenciar",
  "snd.unmute": "Ligar o som",
  // D43: o fim da partida (estatísticas e medalhas)
  "fim.estat": "Ver as estatísticas",
  "fim.titulo": "Seu título: {t}",
  "fim.medalhas": "{n} medalhas nesta partida",
  "fim.medalha1": "1 medalha nesta partida",
  "fim.novas": "{n} novas!",
  "fim.nova1": "1 nova!",
  "btn.medalhas": "Medalhas",
  "titulo.0": "Chefe do bando",
  "titulo.1": "Chefe da aldeia",
  "titulo.2": "Chefe guerreiro",
  "titulo.3": "Rei de Roma",
  "titulo.4": "Cônsul de Roma",
  "titulo.5": "Imperador de Roma",
  "estat.t": "Estatísticas da partida",
  "estat.aba.resumo": "Resumo",
  "estat.aba.comparar": "Comparar",
  "estat.aba.grafico": "Gráfico",
  "estat.voce": "Você",
  "estat.parcial": "Os números contam a partir do minuto {m}: este jogo foi salvo antes de o Origines guardar as estatísticas.",
  "estat.medalhas": "Medalhas desta partida",
  "estat.semMedalha": "Nenhuma medalha desta vez.",
  "estat.nova": "Nova!",
  "estat.recorde": "Novo recorde!",
  "estat.naoGuardou": "Este aparelho não deixou guardar as medalhas (o armazenamento está bloqueado).",
  "estat.suaTribo": "Sua tribo",
  "estat.eras": "Eras",
  "estat.aosMin": "aos {m} min",
  "estat.perdeuEm": "Perdeu aos {m} min",
  "estat.perdeuPor": "{p} derrubou o Centro",
  "estat.tropas": "Tropas treinadas",
  "estat.coletores": "Coletores treinados",
  "estat.derrotou": "Inimigos derrotados",
  "estat.derrotou.d": "{n} deles eram bárbaros",
  "estat.derrotou.d1": "1 deles era bárbaro",
  "estat.constr.d1": "e 1 bloco de muro",
  "estat.derrB.d1": "1 acampamento bárbaro",
  "estat.nTropas": "{n} tropas",
  "estat.nTropas1": "1 tropa",
  "estat.nColetores": "{n} coletores",
  "estat.nColetores1": "1 coletor",
  "estat.perdidas": "Unidades perdidas",
  "estat.perdidas.d": "{t} e {c}",
  "estat.constr": "Construções feitas",
  "estat.constr.d": "e {n} blocos de muro",
  "estat.derrB": "Construções derrubadas",
  "estat.derrB.d": "{n} acampamentos bárbaros",
  "estat.perdB": "Construções perdidas",
  "estat.juntou": "Recursos juntados",
  "estat.exercito": "Maior exército",
  "estat.exercito.d": "maior população: {n}",
  "estat.caca": "Animais caçados",
  "estat.invernos": "Invernos sem fome",
  "estat.mapa": "Mapa descoberto",
  "estat.favorita": "Tropa favorita",
  "estat.era": "Era alcançada",
  "estat.muros": "Blocos de muro",
  "estat.pop": "Maior população",
  "estat.resultado": "Resultado",
  "estat.venceu": "Venceu",
  "estat.ateFim": "Até o fim",
  "estat.aliado": "aliada",
  "estat.melhor": "o maior número",
  "estat.comparar.d": "A estrela ★ marca quem fez mais.",
  "estat.minutos": "minutos",
  "estat.minuto": "Minuto {m}",
  "estat.fimEm": "Fim · {m} min",
  "estat.fora": "(perdeu aos {m} min)",
  "estat.foraCurto": "fora",
  "estat.serie.pop": "População",
  "estat.serie.tropa": "Exército",
  "estat.serie.res": "Recursos",
  "estat.serie.constr": "Construções",
  "estat.serie.pop.d": "Quantas pessoas cada tribo tinha (coletores e tropas), minuto a minuto.",
  "estat.serie.tropa.d": "O tamanho do exército de cada tribo (as vagas das tropas), minuto a minuto.",
  "estat.serie.res.d": "Tudo o que cada tribo já tinha juntado: comida, madeira, pedra, metal e moedas (ou ouro).",
  "estat.serie.constr.d": "Quantas construções cada tribo tinha de pé (sem contar os muros).",
  "estat.graf.aria": "Gráfico de {s} de cada tribo com o tempo. Use as setas para ler cada minuto.",
  "estat.verTabela": "Ver em tabela",
  "estat.verGrafico": "Ver o gráfico",
  "med.vitoria": "Vitória",
  "med.vitoria.d": "Venceu no {dif}",
  "med.vitoria.gente": "Venceu outras pessoas online",
  "med.vitoria.como": "Vença a partida: bronze no Fácil, prata no Normal, ouro no Difícil ou contra outras pessoas online.",
  "med.eras": "Viajante do tempo",
  "med.eras.d.2": "Chegou à Idade dos Metais",
  "med.eras.d.3": "Chegou ao Reino",
  "med.eras.d.4": "Chegou à República",
  "med.eras.d.5": "Chegou ao Império",
  "med.eras.como": "Avance de era: bronze na Idade dos Metais, prata na República, ouro no Império.",
  "med.guerreiro": "Guerreiro",
  "med.guerreiro.d": "Derrotou {n} inimigos",
  "med.guerreiro.como": "Derrote inimigos: bronze {b}, prata {p}, ouro {o}.",
  "med.derrubador": "Derrubador",
  "med.derrubador.d": "Derrubou {n} construções",
  "med.derrubador.d1": "Derrubou 1 construção",
  "med.derrubador.como": "Derrube construções inimigas: bronze {b}, prata {p}, ouro {o}.",
  "med.general": "General",
  "med.general.d": "Teve um exército de {n} ao mesmo tempo",
  "med.general.como": "Tenha um exército grande ao mesmo tempo (em vagas): bronze {b}, prata {p}, ouro {o}.",
  "med.defensor": "Defensor",
  "med.defensor.d": "Derrotou {n} bárbaros",
  "med.defensor.como": "Derrote bárbaros: bronze {b}, prata {p}, ouro {o}.",
  "med.construtor": "Construtor",
  "med.construtor.d": "Fez {n} construções",
  "med.construtor.como": "Faça construções (sem contar os muros): bronze {b}, prata {p}, ouro {o}.",
  "med.muralha": "Muralha",
  "med.muralha.d": "Fez {n} blocos de muro",
  "med.muralha.como": "Faça blocos de muro: bronze {b}, prata {p}, ouro {o}.",
  "med.celeiro": "Celeiro cheio",
  "med.celeiro.d": "Juntou {n} recursos",
  "med.celeiro.como": "Junte recursos: bronze {b}, prata {p}, ouro {o}.",
  "med.cacador": "Caçador",
  "med.cacador.d": "Caçou {n} animais",
  "med.cacador.como": "Cace animais: bronze {b}, prata {p}, ouro {o}.",
  "med.inverno": "Sem fome",
  "med.inverno.d": "Passou {n} invernos sem fome",
  "med.inverno.como": "Passe invernos sem fome: bronze {b}, prata {p}, ouro {o}.",
  "med.explorador": "Explorador",
  "med.explorador.d": "Descobriu {n}% do mapa",
  "med.explorador.como": "Descubra o mapa: bronze {b}%, prata {p}%, ouro {o}%.",
  "med.inventor": "Inventor",
  "med.inventor.d": "Fez {n} pesquisas",
  "med.inventor.d1": "Fez 1 pesquisa",
  "med.inventor.como": "Faça pesquisas na forja e no mercado: bronze {b}, prata {p}, ouro {o}.",
  "med.resistente": "Resistente",
  "med.resistente.d": "Resistiu {n} minutos",
  "med.resistente.como": "Quando perder, resista bastante: bronze {b} min, prata {p} min, ouro {o} min.",
  "med.aventureiro": "Aventureiro",
  "med.aventureiro.d": "Terminou {n} partidas",
  "med.aventureiro.d1": "Terminou a primeira partida",
  "med.aventureiro.como": "Termine partidas: bronze {b}, prata {p}, ouro {o}.",
  "med.t": "Suas medalhas",
  "med.d": "Guardadas só neste aparelho",
  "med.jogos": "{n} partidas terminadas",
  "med.jogos1": "1 partida terminada",
  "med.vit": "vitórias: {f} no Fácil, {n} no Normal, {d} no Difícil",
  "med.nivel.1": "Bronze",
  "med.nivel.2": "Prata",
  "med.nivel.3": "Ouro",
  "med.vezes": "ganhou {n}×",
  "med.falta": "Ainda não ganhou",
  "med.recordes": "Seus recordes",
  "rec.derrotou": "Inimigos derrotados",
  "rec.juntou": "Recursos juntados",
  "rec.exercito": "Maior exército",
  "rec.construiu": "Construções feitas",
  "rec.era": "Era mais longe",
  // M4: a Era VI (Império) e a vitória por maravilha
  "unit.legionario": "Legionário",
  "unit.legionario.d": "Soldado pesado do Império, com armadura de tiras de ferro, escudo grande e gládio. Tem a Tartaruga. Vence os auxiliares. Fraco contra os sagitários.",
  "unit.auxiliar": "Auxiliar",
  "unit.auxiliar.d": "Soldado das províncias, com lança e escudo oval. Vence a cavalaria. Fraco contra os legionários.",
  "unit.sagitario": "Sagitário",
  "unit.sagitario.d": "Arqueiro do Império. Atira longe. Vence quem luta a pé. Fraco contra a cavalaria.",
  "unit.ala": "Ala",
  "unit.ala.d": "Cavalaria do Império. Rápida. Vence quem atira de longe e as máquinas de cerco. Fraca contra lanças.",
  "unit.centuriao": "Centurião",
  "unit.centuriao.d": "Chefe de uma centúria, com a crista atravessada no capacete. As suas tropas perto dele batem 2 a mais. No máximo 2 por tribo.",
  "bld.termas": "Termas",
  "bld.termas.d": "Curam a sua gente por perto, mais depressa que o templo (2 de vida por segundo).",
  "bld.coliseu": "Coliseu",
  "bld.coliseu.d": "A maravilha de Roma. Depois de pronto, se ficar de pé por 10 minutos, você vence a partida. Um por tribo.",
  "bld.center.e5": "Fórum Imperial",
  "bld.house.e5": "Ínsula",
  "bld.temple.e5": "Templo de mármore",
  "cmd.testudo": "Tartaruga",
  "cmd.testudo.d": "Os legionários juntam os escudos: flechas, pedras e dardos machucam 4 vezes menos, mas eles andam devagar.",
  "cmd.testudo.off": "Sair da formação tartaruga (andar na velocidade normal de novo).",
  "why.max": "No máximo {n} por tribo.",
  "mar.chip": "Coliseu de {p}",
  "mar.chip.meu": "O seu Coliseu: se ficar de pé por mais {t}, você vence!",
  "mar.chip.outro": "O Coliseu de {p}: se ficar de pé por mais {t}, ela vence. Derrube!",
  "msg.maravilha": "{p} terminou o Coliseu! Se ele ficar de pé por 10 minutos, ela vence. Derrube!",
  "msg.maravilha.meu": "O seu Coliseu ficou pronto! Mantenha ele de pé por 10 minutos para vencer.",
  "msg.maravilhaCaiu": "O Coliseu de {p} caiu.",
  "msg.maravilhaCaiu.meu": "O seu Coliseu caiu!",
  "msg.maravilhaFalta": "Faltam {n} min para o Coliseu de {p}!",
  "msg.maravilhaFalta.meu": "Faltam {n} min: proteja o seu Coliseu!",
  "end.mar.victory.d": "O seu Coliseu ficou de pé por 10 minutos. Roma é sua!",
  "end.mar.defeat.d": "O Coliseu de {p} ficou de pé por 10 minutos.",
  "help.l13": '"Tartaruga" (Império): com legionários escolhidos, eles juntam os escudos. Flechas e pedras machucam bem menos, mas eles andam devagar.',
  "help.l14": "Coliseu (Império): construa e mantenha ele de pé por 10 minutos para vencer. Se um rival construir um, ataque!",
  "med.maravilha": "Maravilha",
  "med.maravilha.d1": "Construiu o Coliseu",
  "med.maravilha.d2": "Manteve o Coliseu de pé por 5 minutos",
  "med.maravilha.d3": "Venceu com o Coliseu",
  "med.maravilha.como": "Construa o Coliseu: bronze quando fica pronto, prata depois de 5 minutos de pé, ouro quando você vence com ele.",
  // D46: o Egito (docs/19-estudo-egito.md). Uma chave com '.eg' no fim vale para a tribo do Egito (função tc); as eras, as
  // construções e os avisos da Era IV em diante
  "civ.label": "Sua civilização",
  "civ.rivais": "Civilização dos rivais",
  "civ.roma": "Roma",
  "civ.egito": "Egito",
  "civ.sorteio": "Sorteio",
  "vs.civ.roma": "de Roma",
  "vs.civ.egito": "do Egito",
  "era.3.eg": "Antigo Império",
  "era.4.eg": "Médio Império",
  "era.5.eg": "Novo Império",
  "era.3.to.eg": "o Antigo Império",
  "era.4.to.eg": "o Médio Império",
  "era.5.to.eg": "o Novo Império",
  "era.3.in.eg": "no Antigo Império",
  "era.4.in.eg": "no Médio Império",
  "era.5.in.eg": "no Novo Império",
  "res.coins.eg": "Ouro",
  "do.silver.eg": "Tirando ouro",
  "cmd.fundar.eg": "Unificar as Duas Terras",
  "cmd.fundar.d.eg": "O grande avanço: o Alto e o Baixo Egito viram um reino só, com a coroa dupla. Chegam o ouro, a contagem do gado e as festas.",
  "cmd.avanco.4.eg": "Reunificar o Egito",
  "cmd.avanco.4.eg.d": "Mentuhotep II junta o país de novo, e começa o Médio Império.",
  "cmd.avanco.5.eg": "Expulsar os hicsos",
  "cmd.avanco.5.eg.d": "Ahmose I vence os hicsos, que tinham trazido o carro de guerra, e começa o Novo Império.",
  "msg.fundacao.eg": "O Egito foi unificado! Chega o ouro, e todo mês tem festa.",
  "msg.prataSeen.eg": "Os veios de ouro apareceram no mapa! Os coletores tiram o ouro da Núbia.",
  "msg.censo.eg": "Contagem do gado! O faraó contou {n} pessoas e os rebanhos: +{m} de ouro.",
  "msg.festa.eg": "{nome}! {ef}",
  "cal.festa.eg": "Festa deste mês",
  "festa.sed": "Festa Sed",
  "festa.sed.d": "o jubileu em que o rei corria em volta de um campo para mostrar que ainda era forte",
  "festa.hathor": "Festa de Hathor",
  "festa.hathor.d": "Hathor, a deusa da música e da alegria",
  "festa.renenutet": "Festa de Renenutet",
  "festa.renenutet.d": "Renenutet, a deusa da colheita e dos celeiros",
  "festa.ptah": "Festa de Ptah",
  "festa.ptah.d": "Ptah, o deus dos artesãos e dos construtores",
  "festa.sekhmet": "Festa de Sekhmet",
  "festa.sekhmet.d": "Sekhmet, a deusa cujos sacerdotes eram médicos",
  "festa.wepet": "Wepet-Renpet",
  "festa.wepet.d": "o Ano Novo, que chegava com a cheia do Nilo",
  "festa.opet": "Festa de Opet",
  "festa.opet.d": "a grande procissão de barcos de Amon, em Tebas",
  "festa.montu": "Festa de Montu",
  "festa.montu.d": "Montu, o deus da guerra de Tebas",
  "festa.vale": "Belo Festival do Vale",
  "festa.vale.d": "a festa de Tebas, com flores e música",
  "festa.khoiak": "Khoiak",
  "festa.khoiak.d": "a festa de Osíris, quando se plantavam pequenos jardins",
  "festa.bastet": "Festa de Bastet",
  "festa.bastet.d": "Bastet, a deusa-gata que guardava a casa",
  "festa.khnum": "Festa de Khnum",
  "festa.khnum.d": "Khnum, o deus-oleiro",
  "bld.center.e3.eg": "Palácio",
  "bld.center.e5.eg": "Palácio do faraó",
  "bld.house.e3.eg": "Casa de adobe",
  "bld.house.e5.eg": "Casa de dois andares",
  "bld.house.d.eg": "Casa de tijolo de barro cru, com terraço no telhado: espaço para mais {n} pessoas. No Egito, custa metade da madeira.",
  "bld.depot.e3.eg": "Celeiro",
  "bld.depot.d.eg": "Os coletores entregam recursos aqui. Os celeiros do faraó guardavam tanta comida que, no inverno, a tribo come um quinto a menos.",
  "bld.stable.e3.eg": "Posto dos medjay",
  "bld.stable.e5.eg": "Estrebaria dos carros",
  "bld.stable.d.eg": "Treina os medjay, os batedores do deserto (no Novo Império, os carros de guerra).",
  "bld.temple.e5.eg": "Templo com pilone",
  "bld.mint.eg": "Tesouro",
  "bld.mint.d.eg": 'A "casa branca", onde se guardava o ouro dos impostos. Faz 1 de ouro sozinha a cada 4 segundos.',
  "bld.tufa.eg": "Muralha de adobe",
  "bld.tufa.d.eg": "Muros grossos de tijolo de barro, como a fortaleza de Buhen: custam metade da pedra. Desenhe com o dedo: os coletores fazem bloco a bloco. Barra os inimigos; a sua tribo passa. Para passar pelo muro de outra tribo, mande as tropas derrubarem um bloco.",
  "bld.aqueduct.eg": "Canal",
  "bld.aqueduct.d.eg": "Leva a água do rio para mais campos, como os canais do Faium: espaço para mais {n} pessoas.",
  "bld.basilica.eg": "Mercado do cais",
  "bld.basilica.d.eg": "O comércio pelo Nilo, com barcos de Punt e de Biblos. Troque 100 de um recurso por {get} de outro ({fair} nos dias de feira).",
  "bld.road.eg": "Avenida de procissão",
  "bld.road.d.eg": "O caminho de pedra entre os templos. Desenhe com o dedo: os coletores calçam bloco a bloco. Todo mundo anda 50% mais depressa em cima dela.",
  "bld.termas.eg": "Casa da Vida",
  "bld.termas.d.eg": "Onde os escribas copiavam os livros, inclusive os de medicina: cura a sua gente por perto, mais depressa que o templo (2 de vida por segundo).",
  "bld.coliseu.eg": "Grande Pirâmide",
  "bld.coliseu.d.eg": "A maravilha do Egito, com a Esfinge de guarda. Depois de pronta, se ficar de pé por 10 minutos, você vence a partida. Uma por tribo.",
  "unit.machado": "Soldado do machado",
  "unit.machado.d": "Machado de cobre em meia-lua e escudo de couro de vaca. Derruba muros depressa. Vence os lanceiros. Fraco contra os arqueiros.",
  "unit.lanceiro": "Lanceiro egípcio",
  "unit.lanceiro.d": "Lança e escudo grande de couro. Vence a tropa rápida (o medjay e a cavalaria). Fraco contra o soldado do machado.",
  "unit.nubio": "Arqueiro núbio",
  "unit.nubio.d": 'Os arqueiros da "terra do arco". Atiram mais longe que os fundeiros. Vencem quem luta a pé. Fracos contra a tropa rápida.',
  "unit.medjay": "Medjay",
  "unit.medjay.d": "Batedor núbio do deserto, a pé. Rápido e barato (ocupa 1 vaga). Vence quem atira e as máquinas de cerco. Fraco contra lanças.",
  "unit.sherden": "Sherden",
  "unit.sherden.d": "Guerreiro dos Povos do Mar que serviu ao faraó, com capacete de chifres, escudo redondo e espada comprida. Forte e caro. Vence os lanceiros.",
  "unit.guarda": "Guarda do faraó",
  "unit.guarda.d": "Soldado de carreira do Médio Império, com machado e escudo. Vence os lanceiros. Fraco contra os arqueiros.",
  "unit.assiut_lanca": "Lanceiro de Assiut",
  "unit.assiut_lanca.d": "Como os soldadinhos de madeira achados em Assiut: lança e escudo grande. Vence a tropa rápida. Fraco contra a guarda.",
  "unit.assiut_arco": "Arqueiro de Assiut",
  "unit.assiut_arco.d": "Arqueiro núbio, como na maquete de Assiut. Atira longe. Vence quem luta a pé. Fraco contra o medjay.",
  "unit.ariete_coberto": "Aríete coberto",
  "unit.ariete_coberto.d": "Um abrigo protege quem empurra a viga contra a muralha. Aguenta mais flechas que o aríete. Só ataca construções.",
  "unit.khopesh": "Soldado do khopesh",
  "unit.khopesh.d": "A espada em forma de foice e escudo de couro. Bate forte. Vence os corredores. Fraco contra os arqueiros.",
  "unit.corredor": "Corredor de carro",
  "unit.corredor.d": "Corria a pé junto dos carros, com lança e escudo. Um pouco mais rápido. Vence os carros de guerra. Fraco contra o soldado do khopesh.",
  "unit.arco_composto": "Arqueiro do arco composto",
  "unit.arco_composto.d": "O arco de madeira, chifre e tendão que chegou com os hicsos. Atira muito longe. Vence quem luta a pé. Fraco contra os carros.",
  "unit.carro": "Carro de guerra",
  "unit.carro.d": "Dois homens: o cocheiro e o arqueiro. Corre muito e atira de perto. Vence quem atira e as máquinas. Fraco contra lanças. Ocupa 2 vagas.",
  "unit.farao": "Faraó",
  "unit.farao.d": "O rei no carro de ouro, com a coroa azul de guerra, como Ramsés II em Kadesh. As tropas perto dele batem mais forte. Só um por tribo.",
  "msg.maravilha.eg": "{p} terminou a Grande Pirâmide! Se ela ficar de pé por 10 minutos, essa tribo vence. Derrube!",
  "msg.maravilha.meu.eg": "A sua Grande Pirâmide ficou pronta! Mantenha ela de pé por 10 minutos para vencer.",
  "msg.maravilhaCaiu.eg": "A Grande Pirâmide de {p} caiu.",
  "msg.maravilhaCaiu.meu.eg": "A sua Grande Pirâmide caiu!",
  "msg.maravilhaFalta.eg": "Faltam {n} min para a Grande Pirâmide de {p}!",
  "msg.maravilhaFalta.meu.eg": "Faltam {n} min: proteja a sua Grande Pirâmide!",
  "mar.chip.eg": "Pirâmide de {p}",
  "mar.chip.meu.eg": "A sua Grande Pirâmide: se ficar de pé por mais {t}, você vence!",
  "mar.chip.outro.eg": "A Grande Pirâmide de {p}: se ficar de pé por mais {t}, essa tribo vence. Derrube!",
  "end.mar.victory.d.eg": "A sua Grande Pirâmide ficou de pé por 10 minutos. O Egito é seu!",
  "end.mar.defeat.d.eg": "A Grande Pirâmide de {p} ficou de pé por 10 minutos.",
  "titulo.3.eg": "Faraó do Antigo Império",
  "titulo.4.eg": "Faraó do Médio Império",
  "titulo.5.eg": "Faraó do Novo Império",
  "med.eras.d.3.eg": "Chegou ao Antigo Império",
  "med.eras.d.4.eg": "Chegou ao Médio Império",
  "med.eras.d.5.eg": "Chegou ao Novo Império",
  "med.maravilha.d1.eg": "Construiu a Grande Pirâmide",
  "med.maravilha.d2.eg": "Manteve a Grande Pirâmide de pé por 5 minutos",
  "med.maravilha.d3.eg": "Venceu com a Grande Pirâmide",
  "med.maravilha.como.eg": "Construa a Grande Pirâmide: bronze quando fica pronta, prata depois de 5 minutos de pé, ouro quando você vence com ela.",
  "help.l11.eg": "Depois de unificar o Egito (o Antigo Império): o ouro vem dos veios de ouro, do Tesouro, do mercado e da contagem do gado (a cada 2 anos). Todo mês tem uma festa com um bônus pequeno: veja no calendário, no alto da tela.",
  "help.l13.eg": "Faraó (Novo Império): só um por tribo; as tropas perto dele batem mais forte. O Egito não tem a tartaruga, mas os arqueiros dele atiram mais longe.",
  "help.l14.eg": "Grande Pirâmide (Novo Império): construa e mantenha ela de pé por 10 minutos para vencer. Se um rival construir uma maravilha, ataque!",
  // D47: o Vale do Nilo. Uma chave com '.nilo' no fim vale no mapa do Nilo (função tcm): a cheia no lugar do inverno
  "mapa.label": "Mapa",
  "mapa.lacio": "Lácio",
  "mapa.nilo": "Vale do Nilo",
  "unit.gazela": "Gazela",
  "unit.gazela.d": "Foge quando é atingida. {food} de comida.",
  "unit.crocodilo": "Crocodilo",
  "unit.crocodilo.d": "Perigoso. Fica na beira da água e ataca quem chega perto.",
  "unit.hipopotamo": "Hipopótamo",
  "unit.hipopotamo.d": "Enorme e bravo: revida! {food} de comida.",
  "season.3.nilo": "Cheia",
  "bld.farm.d.nilo": "Um coletor cultiva. Dá comida o ano todo, menos na cheia, quando o rio cobre os campos.",
  "bld.pen.d.nilo": "As ovelhas dão comida sozinhas (menos na cheia).",
  "cmd.food.d.nilo": "O coletor procura comida sozinho e não fica parado: carne no chão, campos livres e frutos. Na cheia, campos e frutos descansam, então ele vai caçar gazelas.",
  "msg.hunger.nilo": "Fome! Faltou comida na cheia: seu povo trabalha mais devagar.",
  "msg.winter.nilo": "A cheia do Nilo: o rio cobriu os campos. Cada pessoa come {n} de comida por mês, do que foi guardado.",
  "msg.winterSoon.nilo": "A cheia do Nilo começa no próximo mês. Guarde comida!",
  "msg.spring.nilo": "O rio baixou e deixou a terra fértil: os campos e os arbustos voltam a dar comida.",
  "help.l3.nilo": "Na cheia do Nilo cada pessoa come. Deixe comida guardada!",
  "help.l7.nilo": '"Buscar comida": o coletor procura comida sozinho; na cheia, vai caçar.',
  "dica.inverno.t.nilo": "A cheia",
  "dica.inverno.nilo": "No fim de cada ano o Nilo enche: os frutos e os campos descansam debaixo da água, e cada pessoa come. Deixe comida guardada! O botão Buscar comida faz o coletor achar comida sozinho.",
  "bld.depot.d.eg.nilo": "Os coletores entregam recursos aqui. Os celeiros do faraó guardavam tanta comida que, na cheia, a tribo come um quinto a menos.",
  "menu.saved.nilo": " · Vale do Nilo",
  // D50: a Grécia (docs/20-estudo-grecia.md). Uma chave com '.gr' no fim vale para a tribo da Grécia (função tc), como o '.eg'
  "civ.grecia": "Grécia",
  "vs.civ.grecia": "da Grécia",
  "era.3.gr": "Período Arcaico",
  "era.4.gr": "Período Clássico",
  "era.5.gr": "Período Helenístico",
  "era.3.to.gr": "o Período Arcaico",
  "era.4.to.gr": "o Período Clássico",
  "era.5.to.gr": "o Período Helenístico",
  "era.3.in.gr": "no Período Arcaico",
  "era.4.in.gr": "no Período Clássico",
  "era.5.in.gr": "no Período Helenístico",
  "res.coins.gr": "Dracmas",
  "cmd.fundar.gr": "Abrir os Jogos Olímpicos",
  "cmd.fundar.d.gr": "O grande avanço: os primeiros Jogos de Olímpia, e a aldeia vira uma pólis, uma cidade grega. Chegam as dracmas, a contagem dos cidadãos e as festas.",
  "cmd.avanco.4.gr": "Criar a democracia",
  "cmd.avanco.4.gr.d": "Clístenes dá o poder à assembleia do povo de Atenas, e começa o Período Clássico.",
  "cmd.avanco.5.gr": "Coroar Alexandre",
  "cmd.avanco.5.gr.d": "Alexandre vira rei da Macedônia aos 20 anos e leva a língua e a arte gregas até o Egito e a Índia. Começa o Período Helenístico.",
  "msg.fundacao.gr": "Os primeiros Jogos Olímpicos! A aldeia virou uma pólis: chegam as dracmas, e todo mês tem festa.",
  "msg.prataSeen.gr": "A prata do Láurion apareceu no mapa! Os coletores tiram a prata, e ela vira dracmas, as moedas da coruja de Atenas.",
  "msg.censo.gr": "Contagem dos cidadãos! A cidade contou {n} cidadãos: +{m} dracmas.",
  "msg.festa.gr": "{nome}! {ef}",
  "cal.festa.gr": "Festa deste mês",
  "festa.hermeias": "Hermeias",
  "festa.hermeias.d": "a festa de Hermes nos ginásios, com corridas e lutas dos meninos",
  "festa.pa": "Festa de Pã",
  "festa.pa.d": "Pã, o deus dos pastores e dos rebanhos, com uma corrida de tochas",
  "festa.targelias": "Targélias",
  "festa.targelias.d": "Apolo e Ártemis, com os primeiros frutos da colheita",
  "festa.plinterias": "Plintérias",
  "festa.plinterias.d": "o dia de lavar a estátua antiga de Atena e as roupas dela",
  "festa.asclepias": "Asclépias",
  "festa.asclepias.d": "Asclépio, o deus da medicina, com teatro, música e jogos em Epidauro",
  "festa.panateneias": "Panateneias",
  "festa.panateneias.d": "a grande festa de Atena; o prêmio dos jogos era o azeite das oliveiras sagradas",
  "festa.olimpicos": "Jogos Olímpicos",
  "festa.olimpicos.d": "a maior festa da Grécia, com uma multidão e a feira de Olímpia",
  "festa.carneias": "Carneias",
  "festa.carneias.d": "a festa de Esparta, com uma corrida para pegar um corredor enfeitado de fitas",
  "festa.istmicos": "Jogos Ístmicos",
  "festa.istmicos.d": "em Corinto, a cidade dos dois portos e do comércio",
  "festa.dionisiacas": "Dionisíacas",
  "festa.dionisiacas.d": "Dionísio, o deus das uvas, da festa e do teatro: peças de teatro nas aldeias",
  "festa.teogamia": "Teogâmia",
  "festa.teogamia.d": "o casamento de Zeus e Hera, no mês dos casamentos",
  "festa.calqueias": "Calqueias",
  "festa.calqueias.d": "a festa dos ferreiros e dos artesãos, de Hefesto e Atena",
  "bld.center.e3.gr": "Ágora",
  "bld.center.e5.gr": "Palácio de Pela",
  "bld.house.e3.gr": "Casa de pátio",
  "bld.house.e5.gr": "Casa de mosaico",
  "bld.depot.e3.gr": "Armazém",
  "bld.depot.d.gr": "Os coletores entregam recursos aqui, em ânforas e jarras enormes de azeite e de grãos.",
  "bld.military.e3.gr": "Ginásio",
  "bld.military.d.gr": "Onde os jovens treinavam corrida e luta. Treina as tropas da Grécia.",
  "bld.stable.d.gr": "Treina os hippeus, os cavaleiros de Atenas (no Período Helenístico, os Companheiros de Alexandre).",
  "bld.workshop.d.gr": "Faz o Cavalo de Troia, que derruba muros; desde o Período Clássico, a catapulta de Siracusa; no Helenístico, a helépolis.",
  "bld.temple.e3.gr": "Templo dórico",
  "bld.temple.e4.gr": "Templo jônico",
  "bld.temple.e5.gr": "Templo coríntio",
  "bld.mint.gr": "Tesouro",
  "bld.mint.d.gr": "Como os tesouros de Delfos, templos pequenos onde as cidades guardavam as riquezas. Faz 1 dracma sozinho a cada 4 segundos.",
  "bld.tufa.gr": "Muralha ciclópica",
  "bld.tufa.d.gr": "Pedras enormes encaixadas: os gregos achavam que só os ciclopes, gigantes de um olho, conseguiriam erguê-las. Desenhe com o dedo: os coletores fazem bloco a bloco. Barra os inimigos; a sua tribo passa. Para passar pelo muro de outra tribo, mande as tropas derrubarem um bloco.",
  "bld.aqueduct.gr": "Fonte",
  "bld.aqueduct.d.gr": "A casa da fonte, onde se buscava água, trazida por túneis como o que Eupalino cavou dentro de uma montanha: espaço para mais {n} pessoas.",
  "bld.basilica.gr": "Stoa",
  "bld.basilica.d.gr": 'O pórtico comprido dos negócios e das conversas; a Stoa Pintada de Atenas deu nome aos filósofos "estoicos". Troque 100 de um recurso por {get} de outro ({fair} nos dias de feira).',
  "bld.road.gr": "Via sagrada",
  "bld.road.d.gr": "O caminho das procissões, como o de Atenas a Elêusis. Desenhe com o dedo: os coletores calçam bloco a bloco. Todo mundo anda 50% mais depressa em cima dela.",
  "bld.termas.gr": "Santuário de Asclépio",
  "bld.termas.d.gr": "Asclépio, o deus da medicina: os doentes dormiam ali, esperando um sonho de cura, ao lado do teatro. Cura a sua gente por perto, mais depressa que o templo (2 de vida por segundo).",
  "bld.coliseu.gr": "Partenon",
  "bld.coliseu.d.gr": "A maravilha da Grécia: o templo de Atena na Acrópole de Atenas. Depois de pronto, se ficar de pé por 10 minutos, você vence a partida. Um por tribo.",
  "unit.hoplita": "Hoplita grego",
  "unit.hoplita.d": "O cidadão da pólis, de bronze: capacete coríntio, escudo redondo grande e lança. Faz a falange. Vence a cavalaria. Fraco contra peltastas.",
  "unit.peltasta": "Peltasta",
  "unit.peltasta.d": "Tropa leve da Trácia, com o escudo de meia-lua e dardos atirados de perto (a falange não protege deles). Vence os hoplitas. Fraco contra arqueiros.",
  "unit.arqueiro_creta": "Arqueiro cretense",
  "unit.arqueiro_creta.d": "Creta era a ilha dos arqueiros; eles levavam também um escudinho de bronze. Vence peltastas e a infantaria. Fraco contra a cavalaria.",
  "unit.hippeus": "Hippeus",
  "unit.hippeus.d": "O cavaleiro de Atenas, com o chapéu de abas largas. Rápido e mais barato que as outras cavalarias, mas mais fraco. Vence quem atira e as máquinas. Fraco contra hoplitas. Ocupa 2 vagas.",
  "unit.hoplita_elite": "Hoplita de elite",
  "unit.hoplita_elite.d": "Os soldados escolhidos de Atenas, com o escudo da coruja de Atena. Muito treinados: fazem a falange e vencem a cavalaria. Fracos contra peltastas.",
  "unit.cavalo_troia": "Cavalo de Troia",
  "unit.cavalo_troia.d": "O cavalo de madeira gigante do mito, sobre rodas, no papel do aríete. Lento. Só ataca construções, mas bate muito forte.",
  "unit.peltasta_ificrates": "Peltasta de Ifícrates",
  "unit.peltasta_ificrates.d": "O general ateniense Ifícrates deu armas mais compridas aos seus soldados. Atira dardos de perto. Vence os hoplitas. Fraco contra fundeiros.",
  "unit.hoplita_atenas": "Hoplita ateniense",
  "unit.hoplita_atenas.d": "Os hoplitas de Maratona, que, segundo Heródoto, foram os primeiros gregos a atacar correndo. Faz a falange. Vence a cavalaria. Fraco contra peltastas.",
  "unit.fundeiro_rodes": "Fundeiro de Rodes",
  "unit.fundeiro_rodes.d": "Com balas de chumbo, atiravam mais longe que todos. Vence peltastas e a infantaria. Fraco contra a cavalaria.",
  "unit.catapulta": "Catapulta de Siracusa",
  "unit.catapulta.d": "A primeira catapulta (Siracusa, 399 a.C.): um arco gigante numa base, que atira flechas grandes nas pessoas, de longe. Lenta. Fraca contra a cavalaria.",
  "unit.escudo_prata": "Escudo de prata",
  "unit.escudo_prata.d": "Os veteranos da guarda de Alexandre, com escudos cobertos de prata. Vence os falangitas. Fraco contra o gastrafeta.",
  "unit.falangita": "Falangita",
  "unit.falangita.d": "A falange da Macedônia, com a sarissa, uma lança de uns 6 m: a segunda fila também alcança. Faz a falange. Vence a cavalaria. Fraco contra o escudo de prata.",
  "unit.gastrafeta": "Gastrafeta",
  "unit.gastrafeta.d": 'O "arco de barriga", a primeira besta da Europa: atira longe e forte, mas recarrega devagar. Vence a infantaria. Fraco contra a cavalaria.',
  "unit.hetairos": "Hetairos",
  "unit.hetairos.d": "Os Companheiros de Alexandre, a cavalaria pesada da lança comprida. Vence quem atira e as máquinas. Fraco contra falangitas. Ocupa 2 vagas.",
  "unit.alexandre": "Alexandre",
  "unit.alexandre.d": "Alexandre, o Grande, no Bucéfalo, o cavalo que ele domou ainda menino, virando-o para o sol (o cavalo tinha medo da própria sombra). As tropas perto dele batem mais forte. Só um por tribo.",
  "unit.helepolis": "Helépolis",
  "unit.helepolis.d": '"A tomadora de cidades": uma torre de cerco enorme sobre rodas, com catapultas dentro que atiram pedras nas construções. Muito lenta. Só uma por tribo. Ocupa 4 vagas.',
  "msg.maravilha.gr": "{p} terminou o Partenon! Se ele ficar de pé por 10 minutos, essa tribo vence. Derrube!",
  "msg.maravilha.meu.gr": "O seu Partenon ficou pronto! Mantenha ele de pé por 10 minutos para vencer.",
  "msg.maravilhaCaiu.gr": "O Partenon de {p} caiu.",
  "msg.maravilhaCaiu.meu.gr": "O seu Partenon caiu!",
  "msg.maravilhaFalta.gr": "Faltam {n} min para o Partenon de {p}!",
  "msg.maravilhaFalta.meu.gr": "Faltam {n} min: proteja o seu Partenon!",
  "mar.chip.gr": "Partenon de {p}",
  "mar.chip.meu.gr": "O seu Partenon: se ficar de pé por mais {t}, você vence!",
  "mar.chip.outro.gr": "O Partenon de {p}: se ficar de pé por mais {t}, essa tribo vence. Derrube!",
  "end.mar.victory.d.gr": "O seu Partenon ficou de pé por 10 minutos. A Grécia é sua!",
  "end.mar.defeat.d.gr": "O Partenon de {p} ficou de pé por 10 minutos.",
  "titulo.3.gr": "Arconte de Atenas",
  "titulo.4.gr": "Estratego de Atenas",
  "titulo.5.gr": "Rei da Macedônia",
  "med.eras.d.3.gr": "Chegou ao Período Arcaico",
  "med.eras.d.4.gr": "Chegou ao Período Clássico",
  "med.eras.d.5.gr": "Chegou ao Período Helenístico",
  "med.maravilha.d1.gr": "Construiu o Partenon",
  "med.maravilha.d2.gr": "Manteve o Partenon de pé por 5 minutos",
  "med.maravilha.d3.gr": "Venceu com o Partenon",
  "med.maravilha.como.gr": "Construa o Partenon: bronze quando fica pronto, prata depois de 5 minutos de pé, ouro quando você vence com ele.",
  "help.l11.gr": "Depois de abrir os Jogos Olímpicos (o Período Arcaico): as dracmas vêm da prata do Láurion, do Tesouro, do mercado e da contagem dos cidadãos (a cada 2 anos). Todo mês tem uma festa com um bônus pequeno: veja no calendário, no alto da tela.",
  "help.l13.gr": "Falange: dois ou mais hoplitas (ou falangitas) parados ou brigando lado a lado fecham os escudos sozinhos: os golpes de perto machucam a metade. Andando, a formação se abre, e dardos, flechas e pedras machucam igual. Alexandre (Período Helenístico): só um por tribo; as tropas perto dele batem mais forte.",
  "help.l14.gr": "Partenon (Período Helenístico): construa e mantenha ele de pé por 10 minutos para vencer. Se um rival construir uma maravilha, ataque!",
  "vs.falange": "Falange: os golpes de perto machucam a metade; andando, a formação se abre.",
  "info.falange": "falange fechada",
  "sel.falange": "{n} na falange fechada (os golpes de perto machucam a metade)",
  // D51: o mapa da Ática
  "mapa.atica": "Ática",
  "menu.saved.atica": " · Ática",
  "unit.cabra": "Cabra-selvagem",
  "unit.cabra.d": "Foge quando é atingida. {food} de comida."
}, ef = { en: pd, pt: L3 }, tf = "origines_lang";
let Ys = "en";
try {
  const e = localStorage.getItem(tf);
  (e === "pt" || e === "en") && (Ys = e);
} catch {
}
const yn = [], va = () => Ys;
function ch(e) {
  Ys = e;
  try {
    localStorage.setItem(tf, e);
  } catch {
  }
  document.documentElement.lang = e === "pt" ? "pt-BR" : "en", yn.forEach((t) => t());
}
const af = (e) => (yn.push(e), () => {
  const t = yn.indexOf(e);
  t >= 0 && yn.splice(t, 1);
});
function b(e, t = {}) {
  let a = ef[Ys][e] ?? pd[e] ?? e;
  for (const o in t) a = a.split(`{${o}}`).join(String(t[o]));
  return a;
}
function gt(e, t, a = {}) {
  return Eo(e, t, void 0, a);
}
function Eo(e, t, a, o = {}) {
  const s = (n) => n in ef[Ys] || n in pd, i = t ? zc[t] ?? "" : "", r = a && a !== "lacio" ? "." + a : "";
  for (const n of [i && r ? e + i + r : "", i ? e + i : "", r ? e + r : ""]) if (n && s(n)) return b(n, o);
  return b(e, o);
}
const zc = { egito: ".eg", grecia: ".gr" }, ut = (e) => Math.floor(e).toLocaleString(Ys === "pt" ? "pt-BR" : "en-US");
typeof document < "u" && (document.documentElement.lang = Ys === "pt" ? "pt-BR" : "en");
const G3 = (e, t = "currentColor") => `<svg viewBox="0 0 24 24" fill="none" stroke="${t}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${e}</svg>`, gr = {
  food: '<path d="M12 21V8"/><path d="M12 8c-2.5 0-4-1.8-4-4 2.5 0 4 1.8 4 4zM12 8c2.5 0 4-1.8 4-4-2.5 0-4 1.8-4 4zM12 13c-2.5 0-4-1.8-4-4 2.5 0 4 1.8 4 4zM12 13c2.5 0 4-1.8 4-4-2.5 0-4 1.8-4 4zM12 18c-2.5 0-4-1.8-4-4 2.5 0 4 1.8 4 4zM12 18c2.5 0 4-1.8 4-4-2.5 0-4 1.8-4 4z"/>',
  wood: '<ellipse cx="7" cy="12" rx="3" ry="5"/><path d="M7 7h11c1.7 0 3 2.2 3 5s-1.3 5-3 5H7"/><circle cx="7" cy="12" r="1.2"/>',
  stone: '<path d="M4 17l3-8 5-3 6 2 2 7-4 3H8z"/><path d="M7 9l4 3 7-4M11 12l1 8"/>',
  metal: '<path d="M3 16l3-7h12l3 7z"/><path d="M6 9l2 7M18 9l-2 7"/>',
  coins: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/>',
  ouro: '<ellipse cx="12" cy="12.5" rx="8.5" ry="5.5"/><ellipse cx="12" cy="12.5" rx="4.5" ry="2.4"/><path d="M6 8.5l1.5-2M18 8.5l-1.5-2"/>',
  // D46: o ouro do Egito (um anel, o deben)
  coruja: '<circle cx="12" cy="12" r="9"/><circle cx="9.4" cy="11" r="2"/><circle cx="14.6" cy="11" r="2"/><path d="M12 13.2l-.9 1.6h1.8z"/><path d="M8.2 7.4 7.2 5.6M15.8 7.4l1-1.8M8.6 17.2c1 .7 2.1 1 3.4 1s2.4-.3 3.4-1"/>',
  // D50: a dracma de Atenas, com a coruja
  pop: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.2"/><path d="M15.5 14.2c3 .2 5.5 2.4 5.5 5.8"/>',
  villager: '<circle cx="11" cy="5.5" r="2.8"/><path d="M6 21v-6a5 5 0 0 1 10 0v6"/><path d="M15 13h5.5l-1.2 5H16"/>',
  warrior: '<path d="M5 20l8.5-8.5"/><path d="M13 11.5c.5-3.5 3.5-6.5 6.5-6 .5 3-2.5 6-6.5 6.5z"/>',
  axeman: '<path d="M5 20L16.5 8.5"/><path d="M13.5 5.5c3-1.5 6 .5 6.5 4.5-2.5.5-4-.5-4-.5l-2-2s-1-1-.5-2z"/>',
  hunter: '<path d="M4 20L17 7"/><path d="M14.5 4.5H20v5.5z"/><path d="M7 14l3 3"/>',
  archer: '<path d="M6 3c7 2 12 7 14 15"/><path d="M6 3l14 15"/><path d="M12 9.5l5-1-1 5"/>',
  spearman: '<circle cx="9" cy="14" r="5"/><path d="M13 11L20.5 3.5"/><path d="M18 3.5h2.5V6"/>',
  dog: '<circle cx="6.5" cy="9.5" r="1.7"/><circle cx="10.5" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="18.5" cy="9.5" r="1.7"/><path d="M8 17c0-3 2-5.5 4.5-5.5S17 14 17 17c0 2.2-2 2.4-4.5 1.4C10 19.4 8 19.2 8 17z"/>',
  animal: '<path d="M7 4l2 4M17 4l-2 4"/><path d="M6 10c0-2 3-3 6-3s6 1 6 3l-1 6c-.4 2.5-2.5 4-5 4s-4.6-1.5-5-4z"/><circle cx="10" cy="13" r=".6"/><circle cx="14" cy="13" r=".6"/>',
  barbarian: '<path d="M5 20l8.5-8.5"/><path d="M13 11.5c.5-3.5 3.5-6.5 6.5-6 .5 3-2.5 6-6.5 6.5z"/><path d="M4 6l4 1-1 4"/>',
  carcass: '<path d="M7.5 15C4.5 15 3 13 3 11s3-6 8-6 8 3 8 6-3 5-6 5"/><path d="M13.5 16l4 4"/><circle cx="19" cy="21" r="1"/>',
  center: '<path d="M12 3c2 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 2 3 3 3 0-3-1-5 0-7z"/>',
  house: '<path d="M3 20L12 4l9 16z"/><path d="M10 20v-5h4v5"/>',
  depot: '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M4 13.5h16M9 9V5h6v4"/>',
  military: '<path d="M5 5l14 14M19 5L5 19"/><path d="M4 8.5V4h4.5M20 8.5V4h-4.5"/>',
  farm: '<path d="M12 21V8"/><path d="M12 8c-2.5 0-4-1.8-4-4 2.5 0 4 1.8 4 4zM12 8c2.5 0 4-1.8 4-4-2.5 0-4 1.8-4 4zM12 13c-2.5 0-4-1.8-4-4 2.5 0 4 1.8 4 4zM12 13c2.5 0 4-1.8 4-4-2.5 0-4 1.8-4 4z"/><path d="M3 21h18"/>',
  pen: '<ellipse cx="11" cy="12" rx="6.5" ry="4.5"/><circle cx="18.5" cy="10" r="2"/><path d="M7.5 16.5v3M14.5 16.5v3"/>',
  sanctuary: '<path d="M9 21V7l3-4 3 4v14"/><path d="M5 21h14"/>',
  camp: '<path d="M3 20L10 6l7 14z"/><path d="M14 9l7 11h-4"/>',
  ageup: '<path d="M12 3l5 7h-3.2v6h-3.6v-6H7z"/><path d="M5 20h14"/>',
  swordsman: '<path d="M5 19L17 7"/><path d="M17 7l2.5-3.5L16 6"/><path d="M6.5 14.5l3 3"/><path d="M4 20l1.5-1.5"/>',
  slinger: '<path d="M6 20c0-6 2-10 6-12"/><path d="M12 8c3-1 5-3 6-5"/><circle cx="18.5" cy="3.8" r="1.6"/><circle cx="7" cy="8" r="2.2"/>',
  horseman: '<path d="M4 20l2-6c1-3 4-4 7-4h3l3-4 1 3-2 3v8"/><path d="M8 14v6M16 14v6"/><circle cx="12" cy="5" r="2"/>',
  ram: '<path d="M3 13l5-6h8l5 6z"/><path d="M2 11h20"/><circle cx="7" cy="17" r="2.2"/><circle cx="17" cy="17" r="2.2"/>',
  forge: '<path d="M4 15h11l3-3h2v3l-3 3H7z"/><path d="M8 18v3M14 18v3"/><path d="M10 11V4l3 2"/>',
  market: '<path d="M3 9l2-5h14l2 5"/><path d="M3 9c0 2 4 2 4 0 0 2 5 2 5 0 0 2 5 2 5 0 0 2 4 2 4 0"/><path d="M5 11v9h14v-9"/>',
  stable: '<path d="M3 11l9-6 9 6"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6M9 14l6 6M15 14l-6 6"/>',
  workshop: '<path d="M4 19l7-7"/><path d="M10 7l3-3 5 5-3 3z"/><circle cx="17" cy="17" r="3"/><path d="M17 14v6M14 17h6"/>',
  wall: '<path d="M3 9h18v11H3z"/><path d="M3 14.5h18M8 9v5.5M15 9v5.5M11.5 14.5V20M5 9V6h3v3M10.5 9V6h3v3M16 9V6h3v3"/>',
  palisade: '<path d="M5 21V8l2-3 2 3v13M10 21V7l2-3 2 3v14M15 21V8l2-3 2 3v13"/><path d="M3 12.5h18M3 17h18"/>',
  // paliçada (D35): troncos apontados
  tower: '<path d="M7 21V9h10v12"/><path d="M5 9V4h3v2h3V4h2v2h3V4h3v5z"/><path d="M10.5 21v-4h3v4"/>',
  // M3: Reino e República
  hoplite: '<circle cx="9" cy="13.5" r="6"/><circle cx="9" cy="13.5" r="1.8"/><path d="M14 9L21 2"/><path d="M18.5 2H21v2.5"/>',
  // falange: escudo redondo e lança
  eques: '<path d="M4 20l2-6c1-3 4-4 7-4h3l3-4 1 3-2 3v8"/><path d="M8 14v6M16 14v6"/><path d="M9.5 7.5a3 3 0 0 1 6 0z"/><path d="M12.5 4.5V2.5"/>',
  // cavalo e capacete com crista
  hastatus: '<rect x="3.5" y="5" width="9" height="14" rx="2"/><path d="M8 9v6"/><path d="M14 18L20.5 6"/><path d="M15.5 12l3.5 1.6"/>',
  // escudo retangular e gládio
  triarius: '<rect x="3.5" y="7" width="8" height="13" rx="2"/><path d="M13 21L21 3"/><path d="M18.6 3.2H21v2.4"/>',
  // escudo retangular e lança comprida
  velite: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M11 13L20 4M13.5 15.5L21.5 7.5"/><path d="M17.5 4H20v2.5M19 7.5h2.5V10"/>',
  // escudo pequeno e dardos
  scorpio: '<path d="M4 6.5c3 3 13 3 16 0"/><path d="M4 6.5l8 3.5 8-3.5"/><path d="M12 3v9"/><path d="M12 12l-5 9M12 12l5 9M12 12v9"/>',
  // arco grande no tripé
  ballista: '<path d="M4 14.5h16"/><path d="M6 14.5l3-7h6l3 7"/><path d="M9 7.5L6.5 3M15 7.5l2.5-4.5"/><circle cx="7" cy="18.5" r="2.2"/><circle cx="17" cy="18.5" r="2.2"/>',
  gaul: '<ellipse cx="8" cy="13" rx="4" ry="6.5"/><path d="M14 20L21 3"/><path d="M13 14.5l3 1.5"/>',
  // escudo oval e espada comprida
  tufa: '<path d="M3 6h18v14H3z"/><path d="M3 13h18M9.5 6v7M15.5 6v7M6.5 13v7M12.5 13v7M18 13v7"/>',
  // blocos grandes de tufo
  temple: '<path d="M3 9l9-5 9 5z"/><path d="M5.5 9v8.5M10 9v8.5M14 9v8.5M18.5 9v8.5"/><path d="M3 20.5h18M4 17.5h16"/>',
  mint: '<ellipse cx="9" cy="16.5" rx="5.5" ry="2.2"/><path d="M3.5 16.5v-3M14.5 16.5v-3"/><ellipse cx="9" cy="13.5" rx="5.5" ry="2.2"/><path d="M15 9l5.5-5.5M17.5 3.5l3 3"/>',
  // pilha de moedas e martelo
  aqueduct: '<path d="M2 6.5h20M2 9.5h20"/><path d="M3 21v-7.5a2.5 2.5 0 0 1 5 0V21M9.5 21v-7.5a2.5 2.5 0 0 1 5 0V21M16 21v-7.5a2.5 2.5 0 0 1 5 0V21"/>',
  // arcos
  basilica: '<path d="M2 10l10-5.5L22 10"/><path d="M4 10h16v10H4z"/><path d="M8 10v10M12 10v10M16 10v10"/>',
  road: '<path d="M8 21L10.5 3M16 21L13.5 3"/><path d="M10 8h4M9.3 13h5.4M8.6 18h6.8"/>',
  // estrada de pedras
  festa: '<path d="M12 21c-5 0-8-4-8-9 0-3 1-5 2-6M12 21c5 0 8-4 8-9 0-3-1-5-2-6"/><path d="M6 6c1 1 1.5 2 1 3M4.5 10.5c1.3.3 2.3 1.2 2.5 2.5M5.6 15.5c1.2-.2 2.3.3 3 1.3M18 6c-1 1-1.5 2-1 3M19.5 10.5c-1.3.3-2.3 1.2-2.5 2.5M18.4 15.5c-1.2-.2-2.3.3-3 1.3"/>',
  // coroa de louros (festival)
  bronze: '<path d="M6 19L18 7"/><path d="M18 7l2-4-4 2"/><path d="M7.5 13.5l3 3"/><circle cx="6" cy="19" r="1.5"/>',
  iron: '<path d="M4 18h12l4-4H8z"/><path d="M8 14V9h8v5"/><path d="M12 9V5"/>',
  wheel: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4v6M12 14v6M4 12h6M14 12h6"/>',
  trade: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  dispensar: '<circle cx="8.5" cy="6.5" r="2.7"/><path d="M3.5 21v-5.5a5 5 0 0 1 8.5-3.6"/><path d="M14 16.5h7.5M18.5 13.5l3 3-3 3"/>',
  // D42: alguém indo embora
  amigo: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19.5c0-3.2 2.4-5.5 5.5-5.5s5.5 2.3 5.5 5.5"/><circle cx="16.5" cy="9" r="2.4"/><path d="M16 14.1c2.8-.2 4.9 1.9 4.9 5"/>',
  build: '<path d="M13.5 5.5l5 5-2.5 2.5-5-5z"/><path d="M11 8l-7 7 2.5 2.5 7-7"/><path d="M14 4l2-1 5 5-1 2"/>',
  rally: '<path d="M6 21V4"/><path d="M6 4h11l-2.2 4L17 12H6"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  vs: '<path d="M5 5l9 9M19 5l-9 9"/><path d="M11.5 16.5l5-5M7.5 11.5l5 5"/><path d="M15 15l4 4M9 15l-4 4"/>',
  // duas espadas cruzadas: quem vence quem
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17.5v.01"/>',
  online: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9s1.3-6.3 3.8-9z"/>',
  // partida online (M6)
  sinal: '<path d="M6 21V4"/><path d="M6 4h9l-2 3.5 2 3.5H6"/><path d="M18 6.5a4 4 0 0 1 0 5M20.5 4.5a7 7 0 0 1 0 9"/>',
  // sinal para os aliados
  ajuda: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M12 8v6M9 11h6"/>',
  cuidado: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17.5v.01"/>',
  idle: '<circle cx="12" cy="7" r="3"/><path d="M7 21v-4a5 5 0 0 1 10 0v4"/><path d="M19 4l2-2M21 6h2"/>',
  army: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>',
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  cancel: '<path d="M6 6l12 12M18 6L6 18"/>',
  "season.0": '<path d="M12 21V11"/><path d="M12 11c0-4 3-7 7-7 0 4-3 7-7 7z"/><path d="M12 14c0-3-2.5-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5z"/>',
  "season.1": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  "season.2": '<path d="M5 19c0-9 6-14 15-15-1 9-6 15-15 15z"/><path d="M5 19l8-8"/>',
  "season.3": '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9 4l3 2 3-2M9 20l3-2 3 2"/>',
  // M4: o Império
  legionario: '<rect x="3" y="4.5" width="10" height="15" rx="2.5"/><circle cx="8" cy="12" r="1.6"/><path d="M5 8h6M5 16h6"/><path d="M15 19.5L21 7"/><path d="M16.2 14l3.6 1.5"/>',
  // escudo retangular com o umbo e o gládio
  auxiliar: '<ellipse cx="8" cy="13" rx="4.5" ry="6.5"/><path d="M8 8v10"/><path d="M14 21L21 3"/><path d="M18.6 3.2H21v2.4"/>',
  // escudo oval e lança
  sagitario: '<path d="M7 3c4 1 5 3 4.5 5.5S14 13 20 15"/><path d="M7 3l13 12"/><path d="M4 20l9-9"/><path d="M10.5 10.5l3 .2-.2 3"/>',
  // arco composto e flecha
  ala: '<path d="M4 20l2-6c1-3 4-4 7-4h3l3-4 1 3-2 3v8"/><path d="M8 14v6M16 14v6"/><path d="M10 9L16 2"/><path d="M14.5 2H16v1.5"/>',
  // cavalo e lança
  centuriao: '<path d="M6 14a6 6 0 0 1 12 0v3H6z"/><path d="M4 8.5h16"/><path d="M5 8.5c0-2 3-3.5 7-3.5s7 1.5 7 3.5"/><path d="M9 17v3M15 17v3"/>',
  // capacete com a crista atravessada
  termas: '<path d="M3 10l9-5 9 5"/><path d="M5 10v10h14V10"/><path d="M7 15c1.2-1 2.4-1 3.6 0s2.4 1 3.6 0 2.4-1 3.6 0"/><path d="M10 8.5c0-1 1-1 1-2M14 8.5c0-1 1-1 1-2"/>',
  // prédio com água e vapor
  cheia: '<path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M3 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
  // D47: a cheia do Nilo
  // D46: as tropas do Egito
  machado: '<path d="M5 20L15.5 9.5"/><path d="M13.5 4.5c3.5-.5 6.5 2.5 6 6-1.6-.9-3.3-.8-4.5.3l-2-2c1.1-1.2 1.2-2.9.5-4.3z"/>',
  lanceiro: '<path d="M3.5 9a4.5 4.5 0 0 1 9 0v11h-9z"/><path d="M8 10v7"/><path d="M14 21L21 3"/><path d="M18.6 3.2H21v2.4"/>',
  nubio: '<path d="M8 3c5 2 6.5 6 6.5 9s-1.5 7-6.5 9"/><path d="M8 3v18"/><path d="M3 12h15"/><path d="M15.5 9.5l3 2.5-3 2.5"/>',
  medjay: '<circle cx="13" cy="4.5" r="2"/><path d="M12.5 7.5L11 13l3.5 3 1 5"/><path d="M11 13l-4.5 3.5"/><path d="M12 9l4.5 2"/><path d="M5 7.5l14 13"/>',
  sherden: '<path d="M6 15a6 6 0 0 1 12 0v3H6z"/><path d="M6.5 12.5C4.5 11 3.5 8 4.5 5c1.3 2 2.6 3.5 4.3 4.5"/><path d="M17.5 12.5c2-1.5 3-4.5 2-7.5-1.3 2-2.6 3.5-4.3 4.5"/><circle cx="12" cy="7.5" r="1.4"/>',
  guarda: '<path d="M3.5 8a4 4 0 0 1 8 0v8a4 4 0 0 1-8 0z"/><path d="M7.5 7v11"/><path d="M13 20l6-12"/><path d="M17 5.5c2-.5 4 1 4 3.5l-3.3-.2z"/>',
  assiut_lanca: '<path d="M3.5 7.5a4.5 3 0 0 1 9 0V20h-9z"/><path d="M5.5 11h5M5.5 15h5"/><path d="M14 21L21 3"/><path d="M18.6 3.2H21v2.4"/>',
  assiut_arco: '<path d="M7 3c5 2 6.5 6 6.5 9S12 19 7 21"/><path d="M7 3v18"/><path d="M3 12h13"/><path d="M13.5 9.5l3 2.5-3 2.5"/><path d="M17.5 4.5l3 1.5-2 7"/>',
  ariete_coberto: '<path d="M3 13l4-6h10l4 6z"/><path d="M7 7l5-3.5L17 7"/><path d="M1.5 11.5h21"/><circle cx="7" cy="17.5" r="2.2"/><circle cx="17" cy="17.5" r="2.2"/>',
  khopesh: '<path d="M4.5 20.5l4-4"/><path d="M8.5 16.5l4-4c3-3 7.5-3.5 8.5-.5-2.2-1-4.3-.6-5.8.9L12 16"/><path d="M6.5 14.5l3 3"/>',
  corredor: '<circle cx="8" cy="12" r="5"/><circle cx="8" cy="12" r="1.5"/><path d="M14 21L21 3"/><path d="M18.6 3.2H21v2.4"/>',
  arco_composto: '<path d="M7 3c3 0 2 4 4 6s5 1.5 5 3-3 1-5 3-1 6-4 6"/><path d="M7 3v18"/><path d="M3 12h17"/><path d="M17.5 9.5l3 2.5-3 2.5"/>',
  carro: '<circle cx="8.5" cy="15.5" r="4.5"/><path d="M8.5 11v9M4 15.5h9M5.3 12.3l6.4 6.4M11.7 12.3l-6.4 6.4"/><path d="M4 10.5h9l2.5-4"/><path d="M13 10.5l8.5 1.5"/>',
  farao: '<path d="M7.5 21L15.5 5c1-2 4.5-1.5 3.8 1"/><path d="M16.5 21L8.5 5"/><path d="M8.5 5l-4 1.5M8.5 5l-3.5 3.5M8.5 5L6.5 9.5"/>',
  piramide: '<path d="M12 3 2.5 20h19z"/><path d="m12 3 2.6 17"/><path d="M7.9 11.9h8.6M5.5 16.3h13.6"/>',
  // D46: a Grande Pirâmide (o Egito)
  coliseu: '<ellipse cx="12" cy="9" rx="9" ry="3.5"/><path d="M3 9v8c0 2 4 3.5 9 3.5s9-1.5 9-3.5V9"/><path d="M6.5 12.5v4M10 13.3v4.5M14 13.3v4.5M17.5 12.5v4"/>',
  // a arena com os arcos
  partenon: '<path d="M3 8.6 12 4l9 4.6z"/><path d="M3.5 9.8h17"/><path d="M5.6 10.6v7M9.2 10.6v7M12 10.6v7M14.8 10.6v7M18.4 10.6v7"/><path d="M4 18.3h16M2.8 20.6h18.4"/>',
  // D50: o Partenon (a Grécia)
  testudo: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M9 6v12M15 6v12M3 12h18"/>',
  // escudos juntos
  // D43: o fim da partida (estatísticas e medalhas)
  coroa: '<path d="M3.5 18L2.5 7.5l5 4L12 4.5l4.5 7 5-4-1 10.5z"/><path d="M4 21h16"/>',
  bussola: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  medalha: '<path d="M8 3l4 6 4-6"/><circle cx="12" cy="15" r="6"/><path d="M12 12.5l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z"/>',
  grafico: '<path d="M4 4v16h16"/><path d="M7 15l4-4 3 3 5-6"/>'
}, j3 = { food: "#d4a334", wood: "#b07a48", stone: "#a3a9b0", metal: "#5bb39a", coins: "#d6a84a", ouro: "#e9c46a", coruja: "#cfd5dc", cheia: "#7fb6d6", pop: "#ecf1ec" }, H3 = ["#8fd16a", "#f2c14e", "#e08a3c", "#a9d3f2"];
function Te(e, t) {
  const a = gr[e] ?? gr.animal;
  return !t && e.startsWith("season.") && (t = H3[Number(e.slice(7))]), G3(a, t ?? j3[e] ?? "currentColor");
}
function U3(e) {
  return gr[e] ?? gr.animal;
}
function wo(e) {
  return e in gr ? Te(e, "currentColor") : Te(["deer", "boar", "wolf", "aurochs", "gazela", "crocodilo", "hipopotamo", "cabra"].includes(e) ? "animal" : "villager", "currentColor");
}
const Bs = { roma: "coliseu", egito: "piramide", grecia: "partenon" }, W3 = { egito: "ouro", grecia: "coruja" }, os = (e) => e.replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]), wr = (e) => L.find((t) => t.key === e), dh = L.filter((e) => e.pop > 0 && e.cls !== "villager").map((e) => e.key), V3 = (e, t) => L.filter((a) => a.cls === e && (a.pop > 0 && Qo(a.key, t) || a.key === "barbarian" || a.key === "gaul")).map((a) => a.key), gd = ["roma"];
function of(e, t = gd) {
  const a = wr(e);
  if (!a) return [];
  const o = [];
  for (const s of a.bonus ?? [])
    if (s.vs === "animal") o.push({ k: "animais", dmg: s.dmg });
    else for (const i of V3(s.vs, t)) o.push({ k: i, dmg: s.dmg });
  return a.siege && o.push({ k: "construcoes" }), o;
}
function sf(e, t = gd) {
  const a = wr(e);
  if (!a) return [];
  const o = [];
  for (const s of L) if (s.pop > 0 && Qo(s.key, t))
    for (const i of s.bonus ?? []) i.vs === a.cls && o.push({ k: s.key, dmg: i.dmg });
  return a.siege && o.push({ k: "todos" }), o;
}
function K3(e) {
  const t = wr(e), a = t?.cls;
  return t?.falange ? "vs.falange" : a === "ranged" ? "vs.far" : a === "scout" ? "vs.scout" : a === "cavalry" ? "vs.fast" : a === "infantry" ? "vs.foot" : null;
}
function rf(e) {
  const t = wr(e);
  if (!t || t.cls === "animal") return null;
  const a = t.muro ?? 100;
  return t.proj ? "vs.muroCima" : a >= 150 ? "vs.muroForte" : a <= 50 ? "vs.muroFraco" : null;
}
const Lo = ["spearman", "horseman", "slinger", "swordsman"], X3 = [Lo, Lo, Lo, ["hoplite", "eques", "slinger"], ["triarius", "eques", "velite", "hastatus"], ["auxiliar", "ala", "sagitario", "legionario"]], Y3 = [Lo, Lo, Lo, ["lanceiro", "medjay", "nubio", "machado"], ["assiut_lanca", "medjay", "assiut_arco", "guarda"], ["corredor", "carro", "arco_composto", "khopesh"]], J3 = [Lo, Lo, Lo, ["hoplita", "hippeus", "arqueiro_creta", "peltasta"], ["hoplita_atenas", "hippeus", "fundeiro_rodes", "peltasta_ificrates"], ["falangita", "hetairos", "gastrafeta", "escudo_prata"]], Z3 = { egito: Y3, grecia: J3 }, Q3 = (e, t = "roma") => {
  const a = Z3[t] ?? X3;
  return a[Math.min(e, a.length - 1)];
}, lh = (e) => b(e === "animais" ? "vs.animals" : e === "construcoes" ? "vs.buildings" : e === "todos" ? "vs.anyone" : `unit.${e}`), ev = (e) => e === "animais" ? Te("animal", "currentColor") : e === "construcoes" ? Te("house", "currentColor") : e === "todos" ? Te("army", "currentColor") : wo(e), jn = (e) => e.length ? e.map((t) => `<span class="vs-i" title="${os(lh(t.k))}">${ev(t.k)}<span>${os(lh(t.k))}</span></span>`).join("") : '<span class="vs-i vs-nada">—</span>';
function hh(e, t = gd) {
  const a = of(e, t), o = sf(e, t), s = rf(e);
  return !a.length && !o.length && !s ? "" : `<div class="vs">${a.length ? `<div class="vs-l vs-win"><b>${b("vs.win")}</b>${jn(a)}</div>` : ""}${o.length ? `<div class="vs-l vs-lose"><b>${b("vs.lose")}</b>${jn(o)}</div>` : ""}${s ? `<div class="vs-l vs-muro"><b>${b("vs.muros")}</b><span class="vs-mt">${os(b(s))}</span></div>` : ""}</div>`;
}
function tv(e, t = "roma", a = [t]) {
  const o = Q3(e, t), s = [...o, o[0]].map((c, d) => (d ? `<span class="vs-seta">${b("vs.beats")} ›</span>` : "") + `<span class="vs-c">${wo(c)}<b>${os(b(`unit.${c}`))}</b></span>`).join(""), i = dh.filter((c) => Qo(c, [t])), r = dh.filter((c) => !Qo(c, [t]) && Qo(c, a)), n = [...i, ...r, "barbarian", "gaul"].map((c) => {
    const d = wr(c), h = d.pop > 0 && d.era > e && Qo(c, [t]), u = K3(c), f = rf(c), m = c === "barbarian" || c === "gaul", g = !m && !Qo(c, [t]), p = m ? b("vs.enemy") : g ? b(`vs.civ.${a.find((v) => v !== t && Qo(c, [v])) ?? "roma"}`) : h ? b("vs.from", { era: gt(`era.${d.era}.in`, t) }) : "";
    return `<li class="vs-row${h ? " futura" : ""}"><div class="vs-who">${wo(c)}<b>${os(b(`unit.${c}`))}</b>${p ? `<small>${os(p)}</small>` : ""}${u ? `<em>${os(b(u))}</em>` : ""}${f ? `<em class="vs-muro">${os(b(f))}</em>` : ""}</div><div class="vs-l vs-win"><b>${b("vs.win")}</b>${jn(of(c, a))}</div><div class="vs-l vs-lose"><b>${b("vs.lose")}</b>${jn(sf(c, a))}</div></li>`;
  }).join("");
  return `<p class="vs-intro">${b("vs.intro")}</p><div class="vs-ciclo" aria-label="${b("vs.cycle")}">${s}</div><ul class="vs-tab">${n}</ul>`;
}
const nf = "origines_dicas";
let cf = !1;
function av() {
  if (cf) return !0;
  try {
    return localStorage.getItem(nf) === "1";
  } catch {
    return !0;
  }
}
function ov() {
  cf = !0;
  try {
    localStorage.setItem(nf, "1");
  } catch {
  }
}
const rr = [
  { ic: "center", k: "tribo" },
  { ic: "villager", k: "ordens", dev: !0 },
  { ic: "house", k: "gente", dev: !0 },
  { ic: "food", k: "inverno" },
  { ic: "vs", k: "defesa" }
], sv = (e, t, a) => {
  const o = rr[e];
  return Eo(`dica.${o.k}${o.dev ? t ? ".touch" : ".mouse" : ""}`, void 0, a);
};
function iv(e, t, a) {
  const o = rr[e], s = rr.length, i = e === s - 1, r = b("dica.de", { n: e + 1, total: s });
  return `<div class="card panel dica-card" role="dialog" aria-modal="true" aria-labelledby="dica-titulo">
    <div class="dica-top"><span class="dica-ic">${Te(o.ic)}</span>
      <span class="dica-pontos" role="img" aria-label="${r}" title="${r}">${rr.map((n, c) => `<i${c <= e ? ' class="on"' : ""}></i>`).join("")}</span></div>
    <h2 id="dica-titulo">${Eo(`dica.${o.k}.t`, void 0, a)}</h2>
    <p>${sv(e, t, a)}</p>
    <div class="dica-btns">${i ? "<span></span>" : `<button id="btn-dica-pular" class="link">${b("dica.pular")}</button>`}
      <button id="${i ? "btn-dica-jogar" : "btn-dica-proxima"}" class="primary">${b(i ? "dica.jogar" : "dica.proxima")}</button></div>
  </div>`;
}
const g0 = (e) => e === "logistica" ? "combate" : "logistica", rv = (e) => e === "logistica" ? 1 : e === "combate" ? 2 : 0, nv = (e) => e === 1 ? "logistica" : e === 2 ? "combate" : null, vd = (e) => {
  const t = L.find((a) => a.key === e);
  return !!t && t.pop > 0 && t.cls !== "villager";
}, cv = (e) => {
  const t = L[e];
  return !!t && t.pop > 0 && t.cls !== "villager";
}, Tc = (e) => {
  const t = xe[et[e]];
  if (!t) return !1;
  const a = (t.trains ?? []).flat();
  return a.length > 0 && a.every(vd) && !(t.research ?? []).length;
};
function xi(e, t, a) {
  return t ? e.isBuilding(a) ? t === "logistica" : e.isUnit(a) ? cv(e.kind[a]) ? t === "combate" : t === "logistica" : !1 : !0;
}
const dv = /* @__PURE__ */ new Set(["gather", "work", "food", "build", "wall", "road", "ageup", "rally", "research", "trade"]);
function df(e, t, a) {
  if (!t) return a;
  switch (a.type) {
    case "ia":
      return null;
    // não é ordem de quem joga
    case "train":
      return t === "logistica" || vd(a.key) ? a : null;
    // treinar tropas: os dois
    case "cancel":
      return t === "logistica" || e.isBuilding(a.building) && Tc(e.bdef(a.building).key) ? a : null;
    default: {
      if (dv.has(a.type) && t !== "logistica") return null;
      if (!("ids" in a)) return t === "logistica" ? a : null;
      const o = a.ids.filter((s) => xi(e, t, s));
      return o.length ? { ...a, ids: o } : null;
    }
  }
}
const ys = [0, 0.2, 0.5, 0.85], uh = "origines_som", fh = { music: 1, sfx: 3, amb: 2, muted: !1 };
class lv {
  constructor() {
    x(this, "ctx", null);
    x(this, "opts", { ...fh });
    x(this, "master");
    x(this, "duckG");
    x(this, "buses", {});
    x(this, "scene", "menu");
    x(this, "paused", !1);
    x(this, "hidden", !1);
    x(this, "onReady", []);
    x(this, "onChange", []);
    x(this, "voices", []);
    x(this, "maxVoices", 16);
    /** uma vez, na carga da página */
    x(this, "installed", !1);
    try {
      const t = JSON.parse(localStorage.getItem(uh) ?? "null");
      t && typeof t == "object" && (this.opts = { ...fh, ...t });
    } catch {
    }
  }
  install() {
    if (this.installed) return;
    this.installed = !0;
    const t = () => this.unlock();
    for (const a of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) addEventListener(a, t, { capture: !0, passive: !0 });
    document.addEventListener("visibilitychange", () => this.setHidden(document.hidden)), addEventListener("pagehide", () => this.setHidden(!0)), addEventListener("pageshow", () => this.setHidden(document.hidden));
  }
  /** cria o som no primeiro toque (antes disso o navegador não deixa) */
  unlock() {
    if (!this.ctx) {
      const a = window.AudioContext ?? window.webkitAudioContext;
      if (!a) return;
      try {
        this.ctx = new a({ latencyHint: "interactive" });
      } catch {
        return;
      }
      const o = this.ctx, s = o.createDynamicsCompressor();
      s.threshold.value = -12, s.knee.value = 8, s.ratio.value = 10, s.attack.value = 4e-3, s.release.value = 0.25, s.connect(o.destination), this.master = o.createGain(), this.master.connect(s), this.duckG = o.createGain(), this.duckG.connect(this.master);
      for (const i of ["music", "amb", "sfx", "ui", "alert"]) {
        const r = o.createGain();
        r.gain.value = 0, r.connect(i === "music" ? this.duckG : this.master), this.buses[i] = r;
      }
      this.apply(!0);
      for (const i of this.onReady.splice(0)) i();
    }
    const t = this.ctx;
    if (t.state !== "running" && t.state !== "closed" && !this.hidden) {
      t.resume().catch(() => {
      });
      try {
        const a = t.createBufferSource();
        a.buffer = t.createBuffer(1, 1, t.sampleRate), a.connect(t.destination), a.start(0);
      } catch {
      }
    }
  }
  /** roda f assim que o som estiver tocando: na hora, se já está; senão, quando o resume() terminar (o iPhone liga o som aos poucos) */
  whenRunning(t) {
    const a = this.ctx;
    if (a) {
      if (this.running) {
        t();
        return;
      }
      this.hidden || a.state === "closed" || a.resume().then(() => {
        this.running && t();
      }).catch(() => {
      });
    }
  }
  /** roda f quando o som existir (agora, se já existe) */
  ready(t) {
    this.ctx ? t() : this.onReady.push(t);
  }
  changed(t) {
    this.onChange.push(t);
  }
  out(t) {
    return this.ctx ? this.buses[t] : null;
  }
  get now() {
    return this.ctx?.currentTime ?? 0;
  }
  get running() {
    return !!this.ctx && this.ctx.state === "running" && !this.hidden;
  }
  // ── volumes ──
  setScene(t) {
    this.scene = t, this.paused = !1, this.apply();
  }
  setPaused(t) {
    this.paused = t, this.apply();
  }
  setOpts(t) {
    this.opts = { ...this.opts, ...t };
    try {
      localStorage.setItem(uh, JSON.stringify(this.opts));
    } catch {
    }
    this.apply();
    for (const a of this.onChange) a();
  }
  toggleMute() {
    this.setOpts({ muted: !this.opts.muted });
  }
  level(t) {
    const a = this.opts;
    if (a.muted) return 0;
    switch (t) {
      case "music":
        return this.scene === "menu" ? a.music ? Math.max(ys[2], ys[a.music]) : 0 : ys[a.music];
      case "amb":
        return this.scene === "game" ? ys[a.amb] * (this.paused ? 0.35 : 1) : 0;
      case "sfx":
        return ys[a.sfx];
      case "ui":
        return ys[a.sfx] * 0.8;
      case "alert":
        return a.sfx ? Math.max(0.5, ys[a.sfx]) : 0;
    }
  }
  apply(t = !1) {
    if (!this.ctx) return;
    const a = this.ctx.currentTime;
    for (const o of Object.keys(this.buses)) {
      const s = this.buses[o].gain;
      s.cancelScheduledValues(a), t ? s.setValueAtTime(this.level(o), a) : s.setTargetAtTime(this.level(o), a, o === "music" ? 0.8 : 0.15);
    }
  }
  /** a música abaixa um pouco quando toca um aviso e volta sozinha */
  duck(t = 0.55, a = 2.2) {
    if (!this.ctx) return;
    const o = this.duckG.gain, s = this.ctx.currentTime;
    o.cancelScheduledValues(s), o.setTargetAtTime(1 - t, s, 0.05), o.setTargetAtTime(1, s + a, 0.6);
  }
  setHidden(t) {
    this.hidden = t, this.ctx && (t ? this.ctx.suspend().catch(() => {
    }) : this.ctx.resume().catch(() => {
    }));
  }
  /** limite de sons ao mesmo tempo: só toca se houver vaga; ocupa a vaga por dur segundos */
  voice(t) {
    const a = this.now;
    return this.voices = this.voices.filter((o) => o > a), this.voices.length >= this.maxVoices ? !1 : (this.voices.push(a + t), !0);
  }
}
const ue = new lv(), Hn = { 1: { vagas: 2, times: [0, 1] }, 2: { vagas: 4, times: [0, 0, 1, 1] }, 3: { vagas: 3, times: [0, 1, 2] }, 4: { vagas: 4, times: [0, 1, 2, 3] } }, Cc = ["ajuda", "atacar", "cuidado"], hv = (e) => e.map((t, a) => t ? a : -1).filter((t) => t >= 0), mh = { ajuda: "ajuda", atacar: "vs", cuidado: "cuidado" }, uv = ["food", "wood", "stone", "metal", "coins"], fv = ["I", "II", "III", "IV", "V", "VI"], Ft = (e) => e.replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]), o0 = class o0 {
  constructor(t, a, o, s, i) {
    x(this, "root");
    x(this, "box");
    x(this, "minimap");
    x(this, "$", {});
    x(this, "cardMode", "main");
    x(this, "cardFor", "");
    x(this, "sigTop", "");
    x(this, "sigSel", "");
    x(this, "sigCard", "");
    x(this, "sigMode", "");
    x(this, "idleN", -1);
    x(this, "toasts", []);
    x(this, "btns", []);
    x(this, "progs", []);
    x(this, "mode", "normal");
    x(this, "placeOk", !0);
    x(this, "slow", 0);
    x(this, "hintHidden", !1);
    x(this, "muroN", -1);
    x(this, "muroDesenho", 0);
    // muro desenhado (D35): blocos que dá para construir (-1 = não é muro) e blocos desenhados
    x(this, "give", "food");
    // mercado: o que vai ser dado na troca
    // dica dos ícones: no celular os botões só têm ícone; tocar mostra nome, custo e para que serve, segurar só consulta
    x(this, "tipEl");
    x(this, "tipTimer", 0);
    x(this, "holdTimer", 0);
    x(this, "hoverTimer", 0);
    x(this, "tipHeld", !1);
    x(this, "placeKey", "");
    x(this, "tipUp", (t) => {
      clearTimeout(this.holdTimer), !(t.pointerType === "mouse" || this.tipEl.hidden) && (clearTimeout(this.tipTimer), this.tipTimer = window.setTimeout(() => this.hideTip(), this.tipHeld ? 4e3 : 2500));
    });
    // quem segurou para ler ganha mais tempo
    x(this, "offLang");
    // ── dicas da primeira partida (docs/15) ──
    x(this, "dica", -1);
    x(this, "dicaFim", null);
    // ── jogo com um amigo ──
    x(this, "amigoNome", null);
    x(this, "amigoFaixa", null);
    // ── papéis no jogo com um amigo (D31): o meu papel (null = comando tudo) e quem tem o outro ──
    x(this, "papel", null);
    x(this, "papelQuem", "");
    // ── partida online (M6): as tribos no alto (com o apelido de cada pessoa e os aliados), sinais e marcas ──
    x(this, "tribos", null);
    x(this, "sigTribos", "");
    x(this, "sinalTipo", null);
    x(this, "marcas", []);
    /** onde um ponto do mapa fica na tela: [x, y, visível] (posto pelo main, com a câmera) */
    x(this, "projetor", null);
    // ── taxa dos materiais (D38): quanto entra por minuto de jogo, na média dos últimos 2 minutos ──
    x(this, "amostras", []);
    /** M4: o Coliseu contando para vencer (de qualquer tribo): o tempo que falta, no alto. Muda a cada segundo, sozinho */
    x(this, "sigMar", "");
    // ── D42: dispensar ──
    x(this, "dispensarAte", 0);
    this.world = t, this.me = a, this.act = o, this.touch = s, this.selected = i, this.root = document.getElementById("hud"), this.box = document.createElement("div"), this.box.className = "box", document.body.appendChild(this.box), this.minimap = document.createElement("canvas"), this.minimap.id = "minimapa", this.tipEl = document.createElement("div"), this.tipEl.className = "tip panel", this.tipEl.id = "dica", this.tipEl.setAttribute("role", "tooltip"), this.tipEl.hidden = !0, document.body.appendChild(this.tipEl), this.bindTips(), this.build(), this.offLang = af(() => this.build()), ue.changed(() => {
      const r = document.getElementById("btn-som");
      if (!r) return;
      const n = ue.opts.muted;
      r.innerHTML = Te(n ? "mute" : "sound"), r.title = b(n ? "snd.unmute" : "snd.mute"), r.setAttribute("aria-label", r.title), r.setAttribute("aria-pressed", String(n));
    });
  }
  dispose() {
    this.offLang(), this.root.innerHTML = "", this.box.remove(), this.hideTip(), this.tipEl.remove(), removeEventListener("pointerup", this.tipUp), removeEventListener("pointercancel", this.tipUp);
  }
  bindTips() {
    const t = (a) => a.target?.closest?.(o0.TIP_SEL) ?? null;
    this.root.addEventListener("pointerdown", (a) => {
      if (a.pointerType === "mouse") return;
      clearTimeout(this.holdTimer), this.tipHeld = !1;
      const o = t(a);
      o && (o.classList.contains("cb") && this.showTip(o), this.holdTimer = window.setTimeout(() => {
        this.tipHeld = !0, this.showTip(o);
      }, 550));
    }), this.root.addEventListener("pointerover", (a) => {
      if (a.pointerType !== "mouse") return;
      const o = t(a);
      o?.classList.contains("cb") && (clearTimeout(this.hoverTimer), this.hoverTimer = window.setTimeout(() => this.showTip(o), 250));
    }), this.root.addEventListener("pointerout", (a) => {
      if (a.pointerType !== "mouse") return;
      const o = t(a);
      o && o.contains(a.relatedTarget) || (clearTimeout(this.hoverTimer), this.hideTip());
    }), this.root.addEventListener("click", (a) => {
      this.tipHeld && (this.tipHeld = !1, a.stopPropagation(), a.preventDefault());
    }, !0), this.root.addEventListener("contextmenu", (a) => {
      t(a) && a.preventDefault();
    }), addEventListener("pointerup", this.tipUp), addEventListener("pointercancel", this.tipUp);
  }
  showTip(t) {
    let a = "";
    if (t.classList.contains("cb")) {
      const c = this.btns[Number(t.dataset.i)];
      if (!c) return;
      a = this.tipHtml(c);
    } else {
      const c = t.getAttribute("title") ?? t.getAttribute("aria-label");
      if (!c) return;
      a = `<div class="tip-h"><b>${Ft(c)}</b></div>`;
    }
    const o = this.tipEl;
    clearTimeout(this.tipTimer), o.innerHTML = a, o.hidden = !1;
    const s = t.getBoundingClientRect(), i = o.offsetWidth, r = o.offsetHeight;
    let n = s.top - r - 8;
    n < 8 && (n = s.bottom + 8), o.style.left = `${Math.round(Math.max(8, Math.min(innerWidth - i - 8, s.left + s.width / 2 - i / 2)))}px`, o.style.top = `${Math.round(n)}px`;
  }
  hideTip() {
    clearTimeout(this.tipTimer), clearTimeout(this.hoverTimer), this.tipEl.hidden = !0;
  }
  tipHtml(t) {
    return `<div class="tip-h"><span class="tip-ic">${wo(t.ic)}</span><b>${Ft(t.tip?.name ?? t.label)}</b>${t.cost ? this.costHtml(t.cost) : ""}</div>` + (t.tip?.desc ? `<p>${Ft(t.tip.desc)}</p>` : "") + (t.vs ? hh(t.vs, this.civs) : "") + (t.why ? `<p class="tip-why">${Ft(t.why)}</p>` : "");
  }
  costHtml(t) {
    const a = this.world.players[this.me].res;
    return `<span class="cost">${Cs.filter((o) => t[o]).map((o) => `<span class="c${a[o] < t[o] * 100 ? " no" : ""}">${Te(this.icRes(o))}${t[o]}</span>`).join("")}</span>`;
  }
  // ── D46: a civilização de quem joga (e das outras tribos) nos nomes e nos ícones ──
  get civ() {
    return this.world.players[this.me]?.civ ?? "roma";
  }
  /** as civilizações da partida (para a ajuda de quem vence quem) */
  get civs() {
    return [...new Set(this.world.players.map((t) => t.civ))];
  }
  civDe(t) {
    return this.world.players[t]?.civ ?? "roma";
  }
  /** D47: o mapa da partida (no Vale do Nilo, a cheia no lugar do inverno) */
  get mapa() {
    return this.world.tipoMapa;
  }
  /** o ícone do recurso: as moedas de Roma, o ouro do Egito, a dracma da coruja da Grécia (D50) */
  icRes(t) {
    return t === "coins" ? W3[this.civ] ?? t : t;
  }
  /** o nome do recurso (moedas ou ouro) */
  nomeRes(t) {
    return gt(`res.${t}`, this.civ);
  }
  /** o botão de construir dá a versão desta era (D35: a paliçada vira muralha de pedra nos Metais; antes disso, a muralha não aparece) */
  trocada(t, a) {
    const o = xe[et[t]];
    return o.next && xe[et[o.next]].era <= a ? !0 : xe.some((s) => s.next === t && s.era <= a && o.era > a);
  }
  bldDesc(t, a, o = this.civ) {
    const s = xe[et[t]], i = s.troca ?? $s;
    return Eo(`bld.${t}.d`, Math.max(a, s.era) >= rt ? o : "roma", this.mapa, { n: this.world.vagas(t, Math.max(a, s.era)), get: i.get, fair: i.fair });
  }
  /** a chave do que está sendo desenhado com o dedo: a estrada (M3) ou o muro desta era (D35) */
  chaveDesenho(t) {
    return this.placeKey && xe[et[this.placeKey]]?.estrada ? this.placeKey : this.world.muroDaEra(t) ?? this.placeKey;
  }
  build() {
    const t = this.touch;
    this.root.innerHTML = `
      <header class="row top">
        <div class="era-chip panel" id="era"></div>
        <div class="res panel" id="res"></div>
        <div class="cal panel" id="cal"></div>
        <div class="mar-chip panel" id="mar-chip" hidden></div>
        <div class="amigo-chip panel" id="amigo-chip" hidden></div>
        <div class="tribos panel" id="tribos" hidden></div>
        <div class="spacer"></div>
        <div class="tools panel">
          <button id="btn-som" title="${b(ue.opts.muted ? "snd.unmute" : "snd.mute")}" aria-label="${b(ue.opts.muted ? "snd.unmute" : "snd.mute")}" aria-pressed="${ue.opts.muted}">${Te(ue.opts.muted ? "mute" : "sound")}</button>
          <button id="btn-quem-vence" title="${b("btn.vs")}" aria-label="${b("btn.vs")}">${Te("vs")}</button>
          <button id="btn-ajuda" title="${b("btn.help")}" aria-label="${b("btn.help")}">${Te("help")}</button>
          <button id="btn-menu" title="${b("btn.menu")}" aria-label="${b("btn.menu")}">${Te("menu")}<span class="btn-label">${b("btn.menu")}</span></button>
        </div>
      </header>
      <div class="middle">
        <p class="amigo-faixa panel" id="amigo-faixa" hidden></p>
        <div class="toasts" id="toasts" aria-live="polite"></div>
        <div class="modebar panel" id="modebar" hidden><span id="modebar-text"></span>
          <button id="btn-confirmar-obra" class="primary" hidden>${Te("check")}<span>${b("cmd.place")}</span></button>
          <button id="btn-desfazer-muro" hidden>${Te("undo")}<span>${b("cmd.undo")}</span></button>
          <button id="btn-cancelar-modo">${Te("cancel")}<span>${b("cmd.cancel")}</span></button></div>
        <p class="hint panel" id="hint"${this.hintHidden ? ' style="opacity:0"' : ""}>${b(t ? "hint.touch" : "hint.mouse")}</p>
      </div>
      <footer class="bottom">
        <section class="sel panel" id="sel" hidden></section>
        <section class="cmd panel" id="cmd" hidden></section>
        <div class="side">
          <div class="quick panel">
            <button id="btn-ocioso" title="${b("btn.idle")}">${Te("idle")}<span class="btn-label">${b("btn.idle")}</span><span class="badge" id="idle-n" hidden></span></button>
            <button id="btn-exercito" title="${b("btn.army")}">${Te("army")}<span class="btn-label">${b("btn.army")}</span></button>
            <button id="btn-aldeia" title="${b("btn.home")}">${Te("home")}<span class="btn-label">${b("btn.home")}</span></button>
            <button id="btn-sinal" title="${b("sinal.btn")}" hidden>${Te("sinal")}<span class="btn-label">${b("sinal.btn")}</span></button>
          </div>
          <div class="sinais panel" id="sinais" hidden>${Cc.map((o) => `<button data-sinal="${o}">${Te(mh[o])}<span>${b(`sinal.${o}`)}</span></button>`).join("")}</div>
          <div class="mini panel" id="mini"></div>
        </div>
      </footer>
      <div class="marcas" id="marcas" aria-live="polite"></div>
      <div class="modal" id="ajuda" data-open="false"><div class="card panel">
        <h2>${b("help.title")}</h2><p class="goal">${b("help.goal")}</p>
        <button id="btn-dicas-rever" class="rever">${Te("help")}<span>${b("dica.rever")}</span></button>
        <ul>${["help.l1", "help.l6", "help.l7", "help.l2", "help.l3", "help.l4", "help.l11", "help.l9", "help.l8", "help.l10", "help.l12", "help.l13", "help.l14", t ? "help.l5.touch" : "help.l5.mouse"].map((o) => `<li>${Eo(o, this.civ, this.mapa)}</li>`).join("")}</ul>
        <p class="hint-copy">${b(t ? "hint.touch" : "hint.mouse")}</p>
        <div class="row-btns"><button id="btn-quem-vence-ajuda">${Te("vs")}<span>${b("btn.vs")}</span></button><button id="btn-fechar-ajuda" class="primary">${b("help.close")}</button></div></div></div>
      <div class="modal" id="vantagens" data-open="false"><div class="card panel vs-card">
        <h2>${Te("vs")}${b("btn.vs")}</h2><div id="vantagens-corpo"></div>
        <button id="btn-fechar-vantagens" class="primary">${b("help.close")}</button></div></div>
      <div class="modal dicas" id="dicas" data-open="false"></div>`;
    for (const o of ["era", "res", "cal", "mar-chip", "amigo-chip", "tribos", "sinais", "marcas", "amigo-faixa", "toasts", "modebar", "modebar-text", "btn-confirmar-obra", "btn-desfazer-muro", "hint", "sel", "cmd", "mini", "ajuda", "vantagens", "vantagens-corpo", "dicas", "idle-n"]) this.$[o] = document.getElementById(o);
    this.$.mini.appendChild(this.minimap);
    const a = (o, s) => {
      document.getElementById(o).onclick = s;
    };
    a("btn-ajuda", () => this.$.ajuda.dataset.open = "true"), a("btn-fechar-ajuda", () => this.$.ajuda.dataset.open = "false"), a("btn-quem-vence", () => this.openVs()), a("btn-quem-vence-ajuda", () => {
      this.$.ajuda.dataset.open = "false", this.openVs();
    }), a("btn-fechar-vantagens", () => this.$.vantagens.dataset.open = "false"), a("btn-dicas-rever", () => {
      this.$.ajuda.dataset.open = "false", this.act.dicas?.();
    }), this.$.dicas.onclick = (o) => {
      const s = o.target?.closest?.("button");
      s?.id === "btn-dica-proxima" ? this.proximaDica() : (s?.id === "btn-dica-pular" || s?.id === "btn-dica-jogar") && this.fecharDicas();
    }, a("btn-menu", () => this.act.menu()), a("btn-som", () => ue.toggleMute()), a("btn-ocioso", () => this.act.idle()), a("btn-exercito", () => this.act.army()), a("btn-aldeia", () => this.act.home()), a("btn-sinal", () => {
      const o = this.$.sinais;
      o.hidden = !o.hidden;
    }), this.$.sinais.querySelectorAll("[data-sinal]").forEach((o) => o.onclick = () => {
      this.$.sinais.hidden = !0, this.act.sinal?.(o.dataset.sinal);
    }), a("btn-confirmar-obra", () => this.act.placeConfirm()), a("btn-cancelar-modo", () => this.act.cancelMode()), a("btn-desfazer-muro", () => this.act.undoWall()), this.$.ajuda.onclick = (o) => {
      o.target === this.$.ajuda && (this.$.ajuda.dataset.open = "false");
    }, this.$.vantagens.onclick = (o) => {
      o.target === this.$.vantagens && (this.$.vantagens.dataset.open = "false");
    }, this.sigTop = this.sigSel = this.sigCard = this.sigMode = this.sigMar = "", this.idleN = -1, this.toasts = [], this.setAmigo(this.amigoNome), this.setFaixa(this.amigoFaixa), this.setPapel(this.papel, this.papelQuem), this.setTribos(this.tribos), this.sigTribos = "", this.dica >= 0 && this.desenharDica(), this.update(0, !0);
  }
  /** abre as dicas na primeira; fim: chamado quando a pessoa termina ou pula */
  abrirDicas(t) {
    this.hideTip(), this.$.ajuda.dataset.open = "false", this.$.vantagens.dataset.open = "false", this.dica = 0, this.dicaFim = t, this.desenharDica();
  }
  get dicasAbertas() {
    return this.dica >= 0;
  }
  desenharDica() {
    const t = this.$.dicas;
    if (t) {
      if (this.dica < 0) {
        t.dataset.open = "false", t.innerHTML = "";
        return;
      }
      t.innerHTML = iv(this.dica, this.touch, this.mapa), t.dataset.open = "true", this.touch || t.querySelector("button.primary")?.focus({ preventScroll: !0 });
    }
  }
  proximaDica() {
    this.dica < 0 || (this.dica < rr.length - 1 ? (this.dica++, this.desenharDica()) : this.fecharDicas());
  }
  fecharDicas() {
    if (this.dica < 0) return;
    this.dica = -1, this.desenharDica(), ov();
    const t = this.dicaFim;
    this.dicaFim = null, t?.();
  }
  /** no alto da tela: com quem está jogando (null: sozinho) */
  setAmigo(t) {
    this.amigoNome = t;
    const a = this.$["amigo-chip"];
    if (!a) return;
    const o = t && this.papel ? b("amigo.chipPapel", { name: t, papel: b(`papel.${this.papel}`) }) : t ? b("amigo.chip", { name: t }) : "";
    a.hidden = !t, a.innerHTML = t ? `${Te("amigo")}<span>${Ft(o)}</span>` : "";
  }
  setPapel(t, a) {
    this.papel = t, this.papelQuem = a;
    const o = document.getElementById("btn-ocioso"), s = document.getElementById("btn-exercito");
    o && (o.hidden = t === "combate"), s && (s.hidden = t === "logistica"), this.setAmigo(this.amigoNome), this.sigSel = "", this.refresh();
  }
  /** nomes: o apelido em cada vaga ('' = computador); null = jogo sem partida online */
  setTribos(t) {
    this.tribos = t, this.sigTribos = "";
    const a = this.$.tribos;
    if (!a) return;
    a.hidden = !t, t || (a.innerHTML = "");
    const o = !!t && this.world.players.some((i, r) => this.world.aliado(this.me, r)), s = document.getElementById("btn-sinal");
    s && (s.hidden = !o), o || (this.$.sinais.hidden = !0);
  }
  desenharTribos() {
    const t = this.tribos, a = this.$.tribos;
    if (!t || !a) return;
    const o = this.world, s = o.players.map((i) => `${i.ai ? 1 : 0}${i.defeated ? 1 : 0}`).join("") + va();
    s !== this.sigTribos && (this.sigTribos = s, a.innerHTML = o.players.map((i, r) => {
      const n = r === this.me ? b("tribe.you") : t[r] ? i.ai ? b("online.computadorDe", { name: t[r] }) : t[r] : b("sala.computador"), c = o.aliado(this.me, r);
      return `<span class="trib${r === this.me ? " eu" : ""}${c ? " aliado" : ""}${i.defeated ? " fora" : ""}" style="--cor:${i.color}" title="${Ft(n)}${c ? " · " + b("online.aliado") : ""}"><i></i>${Ft(n)}${c ? Te("amigo") : ""}</span>`;
    }).join(""));
  }
  /** o modo sinal: qual sinal o próximo toque no mapa põe */
  setSinal(t) {
    this.sinalTipo = t;
  }
  /** a marca de um sinal no mapa (some depois de 6 s) */
  addMarca(t, a, o, s) {
    const i = document.createElement("div");
    i.className = `marca-sinal ${o}`, i.innerHTML = `${Te(mh[o])}<span><b>${Ft(s)}</b>${b(`sinal.${o}`)}</span>`, this.$.marcas.appendChild(i), this.marcas.push({ x: t, z: a, ate: performance.now() + 6e3, el: i }), this.marcas.length > 6 && this.marcas.shift().el.remove(), this.posicionarMarcas();
  }
  posicionarMarcas() {
    const t = performance.now();
    this.marcas = this.marcas.filter((a) => a.ate > t ? !0 : (a.el.remove(), !1));
    for (const a of this.marcas) {
      const o = this.projetor?.(a.x, a.z);
      o && (a.el.style.transform = `translate(${Math.round(o[0])}px, ${Math.round(o[1])}px)`, a.el.hidden = !o[2]);
    }
  }
  /** a faixa de aviso do jogo com amigo (pausado pelo anfitrião, esperando, sincronizando…); null some */
  setFaixa(t) {
    this.amigoFaixa = t;
    const a = this.$["amigo-faixa"];
    a && (a.hidden = !t, a.textContent = t ?? "");
  }
  openHelp() {
    this.$.ajuda.dataset.open = "true";
  }
  /** quem vence quem: a tabela com a era de agora (as tropas das próximas eras aparecem apagadas) */
  openVs() {
    this.hideTip(), this.$["vantagens-corpo"].innerHTML = tv(this.world.players[this.me].era, this.civ, this.civs), this.$.vantagens.dataset.open = "true";
  }
  hideHint() {
    this.hintHidden || (this.hintHidden = !0, this.$.hint.style.opacity = "0");
  }
  /** wall: 1 = escolhendo o começo da muralha, 2 = escolhendo o fim */
  /** muro: blocos que dá para construir (-1 = não é muro) e blocos desenhados */
  setMode(t, a = !0, o = -1, s = "", i = 0) {
    this.mode = t, this.placeOk = a, this.muroN = o, this.muroDesenho = i, this.placeKey = s, t !== "normal" && this.hideTip();
  }
  /** nome da construção na era (o Centro vira Salão do chefe, o campo de treino vira Quartel) */
  bldName(t, a, o = this.civ) {
    const s = zc[o] ?? "";
    for (let i = a; i >= 0; i--) {
      const r = s && i >= rt ? `bld.${t}.e${i}${s}` : `bld.${t}.e${i}`, n = b(r);
      if (n !== r) return n;
    }
    return gt(`bld.${t}`, s && Math.max(a, xe[et[t]]?.era ?? 0) >= rt ? o : "roma");
  }
  resetCard() {
    this.cardMode = "main";
  }
  // ── avisos ──
  toast(t, a, o, s = "") {
    if (this.toasts.some((r) => r.text === t && r.t > 2.5)) return;
    const i = document.createElement("button");
    for (i.className = "toast panel", i.dataset.aviso = s || "info", i.innerHTML = `<span>${Ft(t)}</span>${a !== void 0 ? `<span class="go">${b("msg.go")}</span>` : ""}`, i.onclick = () => {
      a !== void 0 && o !== void 0 && this.act.jump(a, o), i.remove(), this.toasts = this.toasts.filter((r) => r.el !== i);
    }, this.$.toasts.prepend(i), this.toasts.unshift({ el: i, t: 5, text: t }); this.toasts.length > 3; ) this.toasts.pop().el.remove();
  }
  tribe(t) {
    return this.tribos && t >= 0 && t < this.tribos.length && t !== this.me ? this.tribos[t] || b("sala.computador") : t === this.me ? b("tribe.you") : b(t === tt ? "tribe.wild" : `tribe.${t === ea ? 6 : t}`);
  }
  onEvents(t) {
    for (const a of t) {
      if (a.t === "age") {
        this.toast(a.player === this.me ? b("msg.ageMe", { era: gt(`era.${a.era}.in`, this.civ) }) : b("msg.ageOther", { p: this.tribe(a.player), era: gt(`era.${a.era}.in`, this.civDe(a.player)) }), void 0, void 0, "era");
        continue;
      }
      if (a.t !== "msg" || a.player !== this.me) continue;
      const [o, s] = a.key.split("."), i = a.x !== void 0 ? a.x / 256 : void 0, r = a.z !== void 0 ? a.z / 256 : void 0;
      if (o === "built") this.toast(b("msg.built", { b: this.bldName(s, this.world.players[this.me].era) }), i, r, "built");
      else if (o === "defeated") {
        const n = Number(s), c = this.tribos?.[n];
        this.toast(n === this.me ? b("msg.youDefeated") : c ? b("msg.defeatedDe", { p: c }) : b("msg.defeated", { p: this.tribos ? b(`tribe.${n}`) : this.tribe(n) }), void 0, void 0, "defeated");
      } else if (o === "maravilha" || o === "maravilhaCaiu") {
        const n = Number(s), c = n === this.me;
        this.toast(gt(`msg.${o}${c ? ".meu" : ""}`, this.civDe(n), { p: this.tribe(n) }), i, r, o);
      } else if (o === "maravilhaFalta") {
        const [, n, c] = a.key.split("."), d = Number(n) === this.me;
        this.toast(gt(`msg.maravilhaFalta${d ? ".meu" : ""}`, this.civDe(Number(n)), { p: this.tribe(Number(n)), n: c }), i, r, o);
      } else if (o === "tech") this.toast(b("msg.tech", { tech: b(`tech.${s}`) }), i, r, "tech");
      else if (o === "dispensadas") this.toast(b(s === "1" ? "msg.dispensada" : "msg.dispensadas", { n: s }), void 0, void 0, o);
      else if (o === "muroFalta" || o === "estradaFalta") this.toast(b(`msg.${o}`, { res: this.nomeRes(s).toLowerCase() }), i, r, o);
      else if (o === "censo") {
        const [, n, c] = a.key.split(".");
        this.toast(gt("msg.censo", this.civ, { n: ut(Number(n)), m: ut(Number(c)) }), void 0, void 0, "censo");
      } else if (o === "festa") {
        const n = fn[Number(s)];
        n && this.toast(gt("msg.festa", this.civ, { nome: b(`festa.${this.festaNome(Number(s))}`), ef: b(`festa.ef.${n.ef}`) }), void 0, void 0, "festa");
      } else this.toast(Eo(`msg.${o}`, this.civ, this.mapa, { n: this.world.players[this.me].era <= 1 ? 1 : 2 }), o === "underAttack" || o === "raidSoon" || o === "centerLost" || o === "centerDanger" || o === "campLoot" || o === "fuga" || o === "muroInimigo" ? i : void 0, r, o);
    }
  }
  /** D46: o nome da festa do mês (as do Egito e as da Grécia têm os mesmos presentes das romanas) */
  festaNome(t) {
    return this.civ === "egito" ? Gm[t] : this.civ === "grecia" ? jm[t] : fn[t].key;
  }
  // ── atualização ──
  update(t, a = !1) {
    for (const o of this.toasts) (o.t -= t) <= 0 && o.el.remove();
    this.toasts = this.toasts.filter((o) => o.t > 0);
    for (const o of this.progs) o.el.style.width = `${Math.round(Math.max(0, Math.min(1, o.f())) * 100)}%`;
    this.marcas.length && this.posicionarMarcas(), this.slow -= t, !(!a && this.slow > 0) && (this.slow = 0.15, this.renderTop(), this.renderMar(), this.renderMode(), this.renderSel(), this.renderCard(), this.renderIdle(), this.desenharTribos());
  }
  /** por minuto: comida (o que entra menos o que a tribo come), madeira, pedra e metal; null nos primeiros 10 s */
  taxas() {
    const t = this.world, a = t.obtido[this.me] ?? [0, 0, 0, 0, 0], o = t.comido[this.me] ?? 0, s = this.amostras[this.amostras.length - 1];
    s && (t.tick < s.t || a.some((h, u) => h < (s.o[u] ?? 0))) && (this.amostras = []);
    const i = this.amostras[this.amostras.length - 1];
    if (!i || t.tick - i.t >= Cn)
      for (this.amostras.push({ t: t.tick, o: a.slice(), c: o }); this.amostras.length > 2 && t.tick - this.amostras[1].t >= 2 * At; ) this.amostras.shift();
    const r = this.amostras[0], n = this.amostras[this.amostras.length - 1], c = n.t - r.t;
    if (c < 10 * Cn) return null;
    const d = c / At;
    return [0, 1, 2, 3, 4].map((h) => Math.round(((n.o[h] ?? 0) - (r.o[h] ?? 0) - (h === 0 ? n.c - r.c : 0)) / 100 / d));
  }
  renderTop() {
    const t = this.world, a = t.players[this.me], o = a.era, s = o >= rt ? ["food", "wood", "stone", "metal", "coins"] : o >= 2 ? ["food", "wood", "stone", "metal"] : ["food", "wood", "stone"], i = t.pop(this.me), r = t.popCap(this.me), n = this.taxas(), c = t.festaDe(this.me) ? fn[t.month] : null, d = s.map((g) => Math.floor(a.res[g] / 100)).join(",") + `|${n?.join(",")}|${i}|${r}|${o}|${a.aging > 0}|${t.season}|${t.year}|${c?.key}|${va()}`;
    if (d === this.sigTop) return;
    this.sigTop = d;
    const h = (g) => {
      if (!n) return "";
      const p = n[g];
      return `<small class="taxa${p < 0 ? " neg" : p === 0 ? " zero" : ""}">${p > 0 ? "+" : p < 0 ? "−" : ""}${ut(Math.abs(p))}${b("taxa.min")}</small>`;
    }, u = (g, p) => n ? b(p === 0 ? "taxa.tip.food" : "taxa.tip", { res: this.nomeRes(g), n: ut(a.res[g] / 100), v: `${n[p] > 0 ? "+" : n[p] < 0 ? "−" : ""}${ut(Math.abs(n[p]))}` }) : this.nomeRes(g);
    this.$.res.innerHTML = s.map((g, p) => `<div class="r" title="${Ft(u(g, p))}">${Te(this.icRes(g))}<span class="q"><span>${ut(a.res[g] / 100)}</span>${h(p)}</span></div>`).join("") + `<div class="r${i >= r ? " full" : ""}" title="${b("pop.tip", { n: i, cap: r, max: this.world.limiteEra(o) })}">${Te("pop")}<span>${i}/${r}</span></div>`, this.$.era.innerHTML = `<span class="num">${fv[o]}</span><span class="name">${gt(`era.${o}`, this.civ)}</span>${a.aging > 0 ? '<span class="era-prog"><i data-p="aging"></i></span>' : ""}`, this.$.era.title = gt(`era.${o}`, this.civ);
    const f = c ? this.festaNome(t.month) : "", m = c ? `<span class="festa">${Te("festa", "#e9c46a")}<span>${Ft(b(`festa.${f}`))}</span></span>` : "";
    this.$.cal.innerHTML = `${Te(this.mapa === "nilo" && t.season === 3 ? "cheia" : `season.${t.season}`)}<span class="name">${Eo(`season.${t.season}`, void 0, this.mapa)}</span><span class="yr">${b("cal.year", { y: t.year })}</span>${m}<span class="cal-prog"><i data-p="season"></i></span>`, this.$.cal.title = `${Eo(`season.${t.season}`, void 0, this.mapa)} · ${b("cal.year", { y: t.year })}` + (c ? ` · ${gt("cal.festa", this.civ)}: ${b(`festa.${f}`)} (${b(`festa.${f}.d`)}). ${b(`festa.ef.${c.ef}`)}` : ""), this.$.cal.dataset.festa = c ? f : "", this.$.cal.dataset.season = String(t.season), this.bindProgs();
  }
  renderMar() {
    const t = this.world, a = this.$["mar-chip"];
    if (!a) return;
    const o = t.marAte.map((d, h) => ({ p: h, falta: d ? d - t.tick : 0 })).filter((d) => d.falta > 0).sort((d, h) => d.falta - h.falta)[0], s = o ? Math.ceil(o.falta / 10) : -1, i = o ? `${o.p}|${s}|${va()}` : "";
    if (i === this.sigMar || (this.sigMar = i, a.hidden = !o, !o)) return;
    const r = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, n = o.p === this.me || t.aliado(o.p, this.me), c = this.civDe(o.p);
    a.innerHTML = `${Te(Bs[c], n ? "#e9c46a" : "#ef7b63")}<span class="name">${Ft(gt("mar.chip", c, { p: this.tribe(o.p) }))}</span><b>${r}</b>`, a.title = gt(o.p === this.me ? "mar.chip.meu" : "mar.chip.outro", c, { p: this.tribe(o.p), t: r }), a.setAttribute("aria-label", a.title), a.classList.toggle("meu", n);
  }
  renderMode() {
    const t = this.world.players[this.me].era, a = this.mode === "place" && this.muroN >= 0, o = a && this.world.canAfford(this.me, this.world.custoDe(this.me, this.chaveDesenho(t))), s = `${this.mode}|${this.placeOk}|${this.muroN}|${this.muroDesenho}|${o}|${this.placeKey}|${t}|${va()}`;
    if (s === this.sigMode) return;
    this.sigMode = s;
    const i = this.$.modebar;
    i.hidden = this.mode === "normal", this.root.dataset.mode = this.mode, i.classList.toggle("muro", a), this.$["btn-confirmar-obra"].hidden = !(this.mode === "place" && (this.touch || a)), this.$["btn-confirmar-obra"].setAttribute("aria-disabled", String(!this.placeOk)), this.$["btn-desfazer-muro"].hidden = !a, this.$["btn-desfazer-muro"].setAttribute("aria-disabled", String(!this.muroDesenho));
    const r = this.touch ? "touch" : "mouse";
    let n = this.mode === "place" ? this.placeOk ? b(`place.${r}`) : b("place.bad") : this.mode === "rally" ? b("rally.hint") : this.mode === "sinal" && this.sinalTipo ? b("sinal.toque", { sinal: b(`sinal.${this.sinalTipo}`) }) : "", c = this.mode === "place" && this.placeKey ? this.bldName(this.placeKey, t) : "";
    if (a) {
      const d = this.chaveDesenho(t), h = this.world.custoDe(this.me, d), [u, f] = Object.entries(h)[0], m = !!xe[et[d]].estrada;
      c = this.bldName(d, t), this.world.canAfford(this.me, h) ? n = this.muroDesenho ? b("muro.blocos", { n: this.muroN, v: this.muroN * f, res: this.nomeRes(u).toLowerCase() }) + (this.muroN < this.muroDesenho ? " · " + b("muro.vermelhos") : "") : b(`place.${m ? "estrada" : "muro"}.${r}`) : n = b("muro.falta", { v: f, res: this.nomeRes(u).toLowerCase() }), this.muroDesenho && !this.touch && (n += " · " + b("place.muro.mouse2"));
    }
    this.$["modebar-text"].innerHTML = (c ? `<b class="mb-name">${Ft(c)}</b> · ` : "") + Ft(n) + (a && this.touch ? `<small class="mb-dica">${Ft(b("place.muro.dica"))}</small>` : "");
  }
  renderIdle() {
    const t = this.world;
    let a = 0;
    for (let o = 0; o < t.top; o++) t.isUnit(o) && t.owner[o] === this.me && t.kind[o] === Ce.villager && t.task[o] === 0 && t.state[o] !== Mt && a++;
    a !== this.idleN && (this.idleN = a, this.$["idle-n"].hidden = a === 0, this.$["idle-n"].textContent = String(a));
  }
  /** o que a pessoa está fazendo agora */
  doing(t) {
    const a = this.world, o = a.task[t], s = a.tgt[t];
    if (o === St)
      return a.phase[t] === $r ? b("do.return", { n: Math.floor(a.carry[t] / 100), res: this.nomeRes(uv[a.carryRes[t]]).toLowerCase() }) : s < 0 ? b("do.move") : a.tgtTile[t] ? gt(a.map.tree[s] ? "do.wood" : a.resKind[s] === na ? "do.berry" : a.resKind[s] === so ? "do.stone" : a.resKind[s] === ta ? "do.silver" : "do.metal", this.civ) : b(a.kind[s] === Ne ? "do.meat" : "do.farm");
    if (o === It) {
      if (s >= 0 && a.aPagar[s] && a.isBuilding(s)) {
        const i = a.custoDe(a.owner[s], a.bdef(s).key);
        if (!a.canAfford(a.owner[s], i)) return b("do.waitRes", { res: this.nomeRes(Object.keys(i)[0]).toLowerCase() });
      }
      return b("do.build");
    }
    return b(o === nt ? s >= 0 && a.owner[s] === tt ? "do.hunt" : "do.fight" : o === Oi ? "do.amove" : o === _s ? "do.flee" : a.state[t] === Mt ? "do.move" : a.foodMode[t] ? "do.forage" : "do.idle");
  }
  renderSel() {
    const t = this.world, a = [...this.selected].filter((r) => t.alive[r]);
    if (!a.length) {
      this.sigSel !== "none" && (this.sigSel = "none", this.$.sel.hidden = !0);
      return;
    }
    let o, s;
    if (a.length === 1) {
      const r = a[0], n = t.kind[r], c = t.owner[r], d = c === this.me;
      if (n >= Se) {
        const h = xe[n - Se], u = t.players[c]?.era ?? 0, f = t.done[r] === 1, m = this.civDe(c), g = t.queue[r], p = h.key === "farm" && f ? this.farmer(r) : null;
        if (o = `b${r}|${t.hp[r]}|${f}|${g.join(",")}|${p}|${va()}|${this.papel}`, o === this.sigSel) return;
        const v = d ? f ? "" : b("info.building") : this.tribe(c), k = this.bldDesc(h.key, u, m);
        s = this.head(wo(h.key === "coliseu" ? Bs[m] : h.key), this.bldName(h.key, u, m), v, d) + this.hp(t.hp[r], h.hp) + (!f && d ? `<div class="prog"><i data-p="build:${r}"></i></div>` : "") + `<div class="sel-desc">${k}</div>` + (p !== null ? `<div class="sel-line">${b("info.farmer", { who: b(p ? "info.yes" : "info.no") })}</div>` : "") + (d ? this.quemComanda(r, h.key) : "") + (g.length ? `<div class="queue" aria-label="${b("info.queue")}">${g.map((M, y) => {
          const T = M >= ba ? No[M - ba].key : L[M].key;
          return `<span class="qi" title="${b(M >= ba ? `tech.${T}` : `unit.${T}`)}">${wo(T)}${y === 0 ? `<i class="qp" data-p="queue:${r}"></i>` : ""}</span>`;
        }).join("")}</div>` : "");
      } else if (n === Ne) {
        const h = Math.floor(t.work[r] / 100);
        if (o = `c${r}|${h}|${va()}`, o === this.sigSel) return;
        s = this.head(Te("carcass", "currentColor"), b("unit.carcass"), b(`unit.${L[t.sub[r]]?.key ?? "deer"}`), !1) + `<div class="sel-desc">${b("unit.carcass.d", { food: h })}</div>`;
      } else {
        const h = L[n], u = h.falange && t.emFalange(r) ? ` · ${b("info.falange")}` : "", f = d ? this.doing(r) + u : this.tribe(c) + u, m = d ? this.quemComanda(r) : "";
        if (o = `u${r}|${t.hp[r]}|${f}|${va()}|${this.papel}`, o === this.sigSel) return;
        s = this.head(wo(h.key), b(`unit.${h.key}`), f, d) + this.hp(t.hp[r], h.hp) + `<div class="sel-desc">${b(`unit.${h.key}.d`, { food: h.animal?.food ?? 0 })}</div>` + m + hh(h.key, this.civs);
      }
    } else {
      const r = /* @__PURE__ */ new Map();
      for (const d of a) r.set(t.kind[d], (r.get(t.kind[d]) || 0) + 1);
      const n = [...r.entries()].sort((d, h) => d[0] - h[0]);
      let c = 0;
      for (const d of a) L[t.kind[d]]?.falange && t.emFalange(d) && c++;
      if (o = "m" + n.map(([d, h]) => `${d}:${h}`).join(",") + va() + "|" + c, o === this.sigSel) return;
      s = this.head(Te("pop", "currentColor"), b("sel.many", { n: a.length }), c ? b("sel.falange", { n: c }) : "", !0) + `<div class="sel-icons">${n.map(([d, h]) => `<button data-selecionar="${L[d]?.key ?? d}" title="${b(`unit.${L[d]?.key}`)}">${wo(L[d]?.key ?? "")}<span>${h}</span></button>`).join("")}</div>`;
    }
    this.sigSel = o, this.$.sel.hidden = !1, this.$.sel.innerHTML = s, this.$.sel.querySelectorAll("[data-selecionar]").forEach((r) => r.onclick = () => this.act.keepKind(Ce[r.dataset.selecionar]));
    const i = this.$.sel.querySelector("#btn-limpar-selecao");
    i && (i.onclick = () => this.act.clear()), this.bindProgs();
  }
  head(t, a, o, s) {
    return `<div class="sel-head"><span class="sel-ic">${t}</span><div class="sel-name"><div class="sel-title">${Ft(a)}</div>${o ? `<div class="sel-sub">${Ft(o)}</div>` : ""}</div><button id="btn-limpar-selecao" class="x" title="${b("sel.clear")}" aria-label="${b("sel.clear")}">${Te("close")}</button></div>`;
  }
  /** com papel (D31): no que é do outro papel, quem comanda; no campo de treino, o Líder de Combate só treina tropas */
  quemComanda(t, a = "") {
    const o = this.papel;
    if (!o || xi(this.world, o, t)) return "";
    const s = b(`papel.${g0(o)}`), i = Ft(this.papelQuem || "?"), r = a && Tc(a) ? b("papel.soTreinar", { name: i, papel: s }) : b("papel.quem", { name: i, papel: s });
    return `<div class="sel-line papel-quem">${Te("amigo")}<span>${r}</span></div>`;
  }
  hp(t, a) {
    const o = Math.max(0, Math.min(1, t / a));
    return `<div class="hp" title="${b("info.hp")} ${Math.max(0, t)}/${a}"><i style="width:${Math.round(o * 100)}%" class="${o > 0.6 ? "ok" : o > 0.3 ? "mid" : "low"}"></i></div>`;
  }
  farmer(t) {
    const a = this.world;
    for (let o = 0; o < a.top; o++) if (a.isUnit(o) && a.task[o] === St && a.tgt[o] === t && !a.tgtTile[o]) return !0;
    return !1;
  }
  /** dispensar as unidades escolhidas (o botão ou a tecla Delete): o primeiro aperto pergunta ("Confirmar"), o segundo, em
   *  até 3 s, dispensa. Assim ninguém manda embora uma tropa sem querer */
  dispensar() {
    const t = this.world;
    [...this.selected].filter((o) => t.alive[o] && t.isUnit(o) && t.owner[o] === this.me && xi(t, this.papel, o)).length && (this.dispensarAte > performance.now() ? (this.dispensarAte = 0, this.act.disband()) : this.dispensarAte = performance.now() + 3e3, this.refresh());
  }
  // ── cartão de comandos ──
  missing(t) {
    const a = this.world.players[this.me].res;
    return Cs.find((o) => a[o] < (t[o] ?? 0) * 100);
  }
  whyCost(t) {
    const a = this.missing(t);
    return a ? b("why.cost", { res: this.nomeRes(a).toLowerCase() }) : void 0;
  }
  buttons() {
    const t = this.world, a = this.me, o = t.players[a], s = [...this.selected].filter((k) => t.alive[k]), i = s.filter((k) => t.isUnit(k) && t.owner[k] === a && xi(t, this.papel, k)), r = i.filter((k) => t.kind[k] === Ce.villager), n = this.papel === "combate", c = [];
    if (i.length) {
      if (this.cardMode === "build" && r.length) {
        c.push({ id: "btn-voltar-comandos", ic: "back", label: b("cmd.back"), act: () => {
          this.cardMode = "main", this.refresh();
        } });
        for (const y of xe) if (y.buildable && y.era <= o.era + 1 && !this.trocada(y.key, o.era)) {
          const T = t.custoDe(a, y.key), z = y.era > o.era ? b("why.era", { era: gt(`era.${y.era}.in`, this.civ) }) : this.whyCost(T), C = this.bldName(y.key, Math.max(o.era, y.era));
          c.push({ data: ["construir", y.key], ic: y.key === "coliseu" ? Bs[this.civ] : y.key, label: C, tip: { name: C, desc: this.bldDesc(y.key, o.era) }, cost: T, why: z, act: () => this.act.startPlace(y.key) });
        }
        return c;
      }
      if (r.length && c.push({ id: "btn-construir", ic: "build", label: b("cmd.build"), act: () => {
        this.cardMode = "build", this.refresh();
      } }), r.length) {
        const y = r.every((T) => t.foodMode[T] > 0);
        c.push({ id: "btn-buscar-comida", ic: "food", label: b("cmd.food"), tip: { name: b("cmd.food"), desc: y ? b("cmd.food.off") : Eo("cmd.food.d", void 0, this.mapa) }, pressed: y, act: () => this.act.food(!y) });
      }
      const k = i.filter((y) => L[t.kind[y]].testudo);
      if (k.length && this.act.testudo) {
        const y = k.every((T) => t.testudo[T]);
        c.push({ id: "btn-testudo", ic: "testudo", label: b("cmd.testudo"), tip: { name: b("cmd.testudo"), desc: b(y ? "cmd.testudo.off" : "cmd.testudo.d") }, pressed: y, act: () => this.act.testudo?.(!y) });
      }
      c.push({ id: "btn-parar", ic: "stop", label: b("cmd.stop"), act: () => this.act.stop() });
      const M = this.dispensarAte > performance.now();
      return c.push({ id: "btn-dispensar", ic: "dispensar", label: b(M ? "cmd.disband.ok" : "cmd.disband"), tip: { name: b("cmd.disband"), desc: b("cmd.disband.d") }, perigo: M, act: () => this.dispensar() }), c;
    }
    if (s.length !== 1 || !t.isBuilding(s[0]) || t.owner[s[0]] !== a) return c;
    const d = s[0], h = t.bdef(d), u = t.done[d] === 1, f = o.era;
    if (!u) return c;
    const m = Kc(h, f, o.civ), g = t.pop(a), p = t.popCap(a);
    let v = 0;
    for (let k = 0; k < t.top; k++) if (t.isBuilding(k) && t.owner[k] === a)
      for (const M of t.queue[k]) M < ba && (v += L[M].pop);
    for (const k of m) {
      if (n && !vd(k)) continue;
      const M = L[Ce[k]], y = t.queue[d], T = y.length >= 5 ? b("why.queue") : M.max && t.quantos(a, Ce[k]) >= M.max ? b("why.max", { n: M.max }) : this.whyCost(M.cost) ?? (g + v + M.pop > p ? b(p >= this.world.limiteEra(f) ? "why.popEra" : "why.pop") : void 0);
      c.push({ data: ["treinar", k], ic: k, label: b(`unit.${k}`), tip: { name: b(`unit.${k}`), desc: b(`unit.${k}.d`) }, vs: k, cost: M.cost, why: T, badge: y.filter((z) => z === Ce[k]).length, act: () => this.act.train(d, k) });
    }
    for (const k of n ? [] : h.research ?? []) {
      const M = $n[k], y = No[M], T = t.queue[d];
      if (t.hasTech(a, k)) continue;
      const z = t.techQueued(a, M) ? b("why.techQueued") : y.needs && !t.hasTech(a, y.needs) ? b("why.needs", { tech: b(`tech.${y.needs}`) }) : T.length >= 5 ? b("why.queue") : this.whyCost(y.cost);
      c.push({ data: ["pesquisar", k], ic: k, label: `${b(`tech.${k}`)}: ${b(`tech.${k}.d`)}`, tip: { name: b(`tech.${k}`), desc: b(`tech.${k}.d`) }, cost: y.cost, why: z, act: () => this.act.research(d, k) });
    }
    if (h.market && !n) {
      const k = t.troca(d, a), M = t.feiraDe(a), y = Fs.filter((T) => T !== "coins" || f >= rt);
      y.includes(this.give) || (this.give = y[0]);
      for (const T of y) c.push({ data: ["dar", T], ic: this.icRes(T), label: b("trade.give", { res: this.nomeRes(T).toLowerCase() }), short: b("trade.giveShort"), pressed: this.give === T, act: () => {
        this.give = T;
      } });
      for (const T of y) if (T !== this.give) {
        const z = o.res[this.give] < $s.give * 100 ? b("why.trade", { res: this.nomeRes(this.give).toLowerCase() }) : void 0;
        c.push({ data: ["receber", T], ic: this.icRes(T), label: (M ? b("trade.fair") + " " : "") + b("trade.get", { n: k, res: this.nomeRes(T).toLowerCase() }), short: `+${k}`, cost: { [this.give]: $s.give }, why: z, act: () => this.act.trade(d, this.give, T) });
      }
    }
    if (t.queue[d].length && (!n || Tc(h.key)) && c.push({ id: "btn-cancelar-fila", ic: "cancel", label: b("cmd.cancelQueue"), act: () => this.act.cancelQueue(d) }), h.key === "center" && !n) {
      if (o.aging > 0) c.push({ id: "btn-avancar-era", ic: "ageup", label: b("cmd.aging", { era: gt(`era.${f + 1}.to`, this.civ) }), why: b("why.ageBusy"), prog: () => 1 - o.aging / (Xa[f].time * 10), act: () => {
      } });
      else if (f < Vc) {
        const k = t.eraBuildingTypes(a), M = Xa[f], y = f + 1 === rt, T = f + 1 > rt ? zc[this.civ] ?? "" : "", z = y ? gt("cmd.fundar", this.civ) : T ? b(`cmd.avanco.${f + 1}${T}`) : b("cmd.ageup", { era: b(`era.${f + 1}.to`) }), C = y ? `${gt("cmd.fundar.d", this.civ)} ${b("help.l4")}` : T ? `${b(`cmd.avanco.${f + 1}${T}.d`)} ${b("help.l4")}` : b("help.l4");
        c.push({ id: "btn-avancar-era", ic: "ageup", label: z, tip: { name: z, desc: C }, cost: M.cost, why: k < 2 ? b("why.age", { n: k }) : this.whyCost(M.cost), act: () => this.act.ageUp(d) });
      }
    }
    return m.length && !n && c.push({ id: "btn-ponto-reuniao", ic: "rally", label: b("cmd.rally"), tip: { name: b("cmd.rally"), desc: b("rally.hint") }, pressed: this.mode === "rally", act: () => this.act.rally(d) }), c;
  }
  refresh() {
    this.sigCard = "", this.slow = 0;
  }
  renderCard() {
    const t = [...this.selected].filter((r) => this.world.alive[r]), a = t.slice(0, 4).join(",");
    a !== this.cardFor && (this.cardFor = a, this.cardMode = "main", this.dispensarAte = 0);
    const o = this.buttons(), s = o.map((r) => `${r.id ?? r.data?.join("=")}|${r.label}|${r.why ?? ""}|${r.badge ?? ""}|${r.pressed ?? ""}|${r.perigo ?? ""}`).join(";") + va();
    if (s === this.sigCard) {
      this.btns = o;
      return;
    }
    this.sigCard = s, this.btns = o;
    const i = this.$.cmd;
    i.hidden = o.length === 0, i.innerHTML = o.map((r, n) => {
      const c = r.id ? `id="${r.id}"` : `data-${r.data[0]}="${r.data[1]}"`, d = r.cost ? this.costHtml(r.cost) : "";
      return `<button ${c} data-i="${n}" class="cb${r.why ? " off" : ""}${r.perigo ? " perigo" : ""}" aria-disabled="${!!r.why}" aria-pressed="${!!r.pressed}" aria-label="${Ft(r.label + (r.why ? " — " + r.why : ""))}"><span class="cb-ic">${wo(r.ic)}${r.badge ? `<span class="badge">${r.badge}</span>` : ""}</span><span class="cb-l">${Ft(r.label)}</span>${r.short ? `<span class="cb-s">${Ft(r.short)}</span>` : ""}${d}${r.prog ? '<span class="cb-p"><i data-p="btn"></i></span>' : ""}</button>`;
    }).join(""), i.querySelectorAll("button[data-i]").forEach((r) => r.onclick = () => {
      const n = this.btns[Number(r.dataset.i)];
      if (n) {
        if (n.why) {
          this.tipEl.hidden && this.toast(n.why, void 0, void 0, "why");
          return;
        }
        n.act(), this.refresh();
      }
    }), this.bindProgs();
  }
  bindProgs() {
    const t = this.world, a = t.players[this.me];
    this.progs = [], this.root.querySelectorAll("[data-p]").forEach((o) => {
      const [s, i] = (o.dataset.p ?? "").split(":"), r = Number(i);
      let n = null;
      s === "aging" || s === "btn" ? n = () => a.aging > 0 ? 1 - a.aging / (Xa[Math.min(a.era, Xa.length - 1)].time * 10) : 0 : s === "season" ? n = () => t.tick % 1800 / 1800 : s === "build" ? n = () => t.alive[r] ? t.work[r] / (t.bdef(r).time * 100) : 0 : s === "queue" && (n = () => {
        if (!t.alive[r] || !t.queue[r].length) return 0;
        const c = t.queue[r][0];
        return t.work[r] / ((c >= ba ? No[c - ba].time : L[c].time) * 10);
      }), n && this.progs.push({ el: o, f: n });
    });
  }
};
// ── dica dos ícones ──
x(o0, "TIP_SEL", ".cb, .qi, .sel-icons button, .sel .vs-i, .r, .era-chip, .cal, .tools button, .quick button");
let $c = o0;
class mv {
  constructor(t, a, o, s) {
    x(this, "ctx");
    x(this, "base");
    x(this, "img");
    x(this, "t", 1);
    /** partida online (M6): o sinal de um aliado, um círculo piscando por 6 s */
    x(this, "marcas", []);
    x(this, "metalOn", !1);
    x(this, "prataOn", !1);
    this.world = a, this.me = o, this.cam = s;
    const i = a.size;
    t.width = t.height = i, this.ctx = t.getContext("2d"), this.base = this.ctx.createImageData(i, i), this.img = this.ctx.createImageData(i, i);
    const r = a.map, n = this.base.data, c = r.tipo === "atica";
    for (let u = 0; u < i; u++) for (let f = 0; f < i; f++) {
      const m = u * i + f, g = r.terrain[m], p = r.heights[Math.round(u / r.hstep) * r.hn + Math.round(f / r.hstep)];
      let v = [104, 150, 72];
      if (g === Oo) v = c && p < -3 ? [30, 88, 156] : [46, 104, 128];
      else if (g === ns) v = [86, 150, 160];
      else if (g === To) v = c ? [222, 205, 158] : [205, 186, 140];
      else if (g === uo || g === La && p > i0 - 0.3) v = c ? [178, 173, 160] : [140, 135, 125];
      else {
        const k = Math.max(0, Math.min(1, (p - 1) / 12));
        v = [104 + k * 30, 150 - k * 10, 72 + k * 20];
      }
      r.tree[m] && (v = [52, 92, 50]), n.set([v[0], v[1], v[2], 255], m * 4);
    }
    for (const u of r.res) {
      const f = u.kind === na ? [200, 60, 70] : u.kind === so ? [215, 210, 200] : u.kind === Sa ? [90, 190, 160] : [255, 255, 255];
      u.kind === Sa || u.kind === ta || !a.resKind[u.z * i + u.x] || this.base.data.set([f[0], f[1], f[2], 255], (u.z * i + u.x) * 4);
    }
    let d = !1;
    const h = (u) => {
      const f = t.getBoundingClientRect();
      this.cam.tx = (u.clientX - f.left) / f.width * i, this.cam.tz = (u.clientY - f.top) / f.height * i;
    };
    t.addEventListener("pointerdown", (u) => {
      d = !0, t.setPointerCapture(u.pointerId), h(u), u.stopPropagation();
    }), t.addEventListener("pointermove", (u) => {
      d && h(u);
    }), t.addEventListener("pointerup", () => {
      d = !1;
    }), t.addEventListener("pointercancel", () => {
      d = !1;
    });
  }
  marcar(t, a, o) {
    this.marcas.push({ x: t, z: a, cor: o, ate: performance.now() + 6e3 }), this.marcas.length > 6 && this.marcas.shift(), this.t = 1;
  }
  /** árvore cortada ou pedra acabada: vira chão no minimapa */
  clearTile(t) {
    this.base.data.set([112, 148, 76, 255], t * 4), this.t = 1;
  }
  update(t, a, o, s) {
    if ((this.t += t) < 0.25) return;
    if (this.t = 0, !this.metalOn && this.world.players[this.me].era >= 2) {
      this.metalOn = !0;
      const m = this.world.size;
      for (const g of this.world.map.res) g.kind === Sa && this.world.resKind[g.z * m + g.x] === Sa && this.base.data.set([90, 190, 160, 255], (g.z * m + g.x) * 4);
    }
    if (!this.prataOn && this.world.players[this.me].era >= rt) {
      this.prataOn = !0;
      const m = this.world.size;
      for (const g of this.world.map.res) g.kind === ta && this.world.resKind[g.z * m + g.x] === ta && this.base.data.set([196, 212, 240, 255], (g.z * m + g.x) * 4);
    }
    const i = this.world.size, r = this.base.data, n = this.img.data, c = this.world.vis[this.me], d = this.world.explored[this.me];
    for (let m = 0; m < i * i; m++) {
      const g = !a || c[m] ? 1 : d[m] ? 0.5 : 0.08, p = m * 4;
      n[p] = r[p] * g, n[p + 1] = r[p + 1] * g, n[p + 2] = r[p + 2] * g, n[p + 3] = 255;
    }
    this.ctx.putImageData(this.img, 0, 0);
    const h = this.world;
    for (let m = 0; m < h.top; m++) {
      if (!h.alive[m]) continue;
      const g = h.x[m] / 256, p = h.z[m] / 256, v = h.owner[m] === this.me;
      if (a && !v && !c[Math.floor(p) * i + Math.floor(g)] || h.kind[m] === Ne) continue;
      const k = h.kind[m] >= Se, M = h.owner[m], y = k ? h.bdef(m).size === 1 ? 2 : 7 : M === tt ? 2 : 3;
      this.ctx.fillStyle = M === tt ? "#e8d9b0" : M === ea ? "#2f3b27" : h.players[M]?.color ?? "#fff", this.ctx.fillRect(g - y / 2, p - y / 2, y, y), k && y > 2 && (this.ctx.strokeStyle = "#fff", this.ctx.lineWidth = 1, this.ctx.strokeRect(g - y / 2, p - y / 2, y, y));
    }
    const u = performance.now();
    this.marcas = this.marcas.filter((m) => m.ate > u);
    for (const m of this.marcas) {
      const g = 5 + Math.floor(u / 250) % 2 * 2;
      this.ctx.strokeStyle = m.cor, this.ctx.lineWidth = 2.5, this.ctx.beginPath(), this.ctx.arc(m.x, m.z, g, 0, Math.PI * 2), this.ctx.stroke(), this.ctx.strokeStyle = "#fff", this.ctx.lineWidth = 1, this.ctx.beginPath(), this.ctx.arc(m.x, m.z, g + 2, 0, Math.PI * 2), this.ctx.stroke();
    }
    const f = [[0, 0], [o, 0], [o, s], [0, s]].map(([m, g]) => this.cam.ground(m, g, o, s));
    f.every((m) => m) && (this.ctx.strokeStyle = "rgba(255,255,255,0.9)", this.ctx.lineWidth = 1.5, this.ctx.beginPath(), f.forEach((m, g) => g ? this.ctx.lineTo(m.x, m.z) : this.ctx.moveTo(m.x, m.z)), this.ctx.closePath(), this.ctx.stroke());
  }
}
class pv {
  constructor(t, a, o, s, i, r) {
    x(this, "selected", /* @__PURE__ */ new Set());
    /** papel no jogo com um amigo (D31): só seleciona em grupo e só manda no que é do papel; null = tudo */
    x(this, "papel", null);
    x(this, "pointers", /* @__PURE__ */ new Map());
    x(this, "gesture", "none");
    x(this, "longTimer", 0);
    x(this, "lastTap", { t: 0, x: 0, y: 0 });
    x(this, "keys", /* @__PURE__ */ new Set());
    x(this, "v", new We());
    x(this, "v2", new We());
    x(this, "right", new We());
    x(this, "ac", new AbortController());
    this.canvas = t, this.world = a, this.me = o, this.cam = s, this.box = i, this.hooks = r;
    const n = { signal: this.ac.signal };
    t.addEventListener("pointerdown", (c) => this.down(c), n), t.addEventListener("pointermove", (c) => this.move(c), n), t.addEventListener("pointerup", (c) => this.up(c), n), t.addEventListener("pointercancel", (c) => this.cancel(c), n), t.addEventListener("contextmenu", (c) => c.preventDefault(), n), t.addEventListener("wheel", (c) => {
      c.preventDefault(), this.cam.tdist *= Math.exp(c.deltaY * 12e-4), this.hooks.onInteract();
    }, { passive: !1, signal: this.ac.signal }), addEventListener("keydown", (c) => this.key(c), n), addEventListener("keyup", (c) => this.keys.delete(c.key.toLowerCase()), n), addEventListener("blur", () => this.keys.clear(), n);
  }
  manda(t) {
    return xi(this.world, this.papel, t);
  }
  dispose() {
    this.ac.abort(), clearTimeout(this.longTimer), this.hideBox();
  }
  get W() {
    return this.canvas.clientWidth;
  }
  get H() {
    return this.canvas.clientHeight;
  }
  key(t) {
    const a = t.target?.tagName;
    if (!(a === "BUTTON" && (t.key === " " || t.key === "Enter"))) {
      if (t.key === "Delete") {
        a !== "INPUT" && a !== "TEXTAREA" && this.hooks.onDisband?.();
        return;
      }
      if (t.key === "Escape") {
        this.hooks.mode() !== "normal" ? this.hooks.onCancel() : this.selected.size && (this.selected.clear(), this.hooks.onSelect());
        return;
      }
      if (t.key === "Enter" && this.hooks.mode() === "place" && this.hooks.drawing()) {
        this.hooks.onPlaceConfirm(!1);
        return;
      }
      this.keys.add(t.key.toLowerCase());
    }
  }
  down(t) {
    if (this.canvas.setPointerCapture(t.pointerId), this.hooks.onInteract(), this.pointers.set(t.pointerId, { x: t.clientX, y: t.clientY, sx: t.clientX, sy: t.clientY, t: performance.now(), button: t.button, type: t.pointerType }), clearTimeout(this.longTimer), this.pointers.size === 2) {
      this.gesture === "draw" && this.endDraw(), this.gesture = "pinch", this.hideBox();
      return;
    }
    t.pointerType === "mouse" ? t.button === 1 || t.button === 0 && t.altKey ? this.gesture = "rotate" : this.gesture = "none" : (this.gesture = "none", this.hooks.mode() === "normal" && (this.longTimer = window.setTimeout(() => {
      this.gesture === "none" && this.pointers.size === 1 && (this.gesture = "box", this.drawBox());
    }, 380)));
  }
  move(t) {
    const a = this.pointers.get(t.pointerId);
    if (!a) {
      if (t.pointerType === "mouse" && this.hooks.mode() === "place") {
        const r = this.cam.ground(t.clientX, t.clientY, this.W, this.H);
        r && this.hooks.onPlaceAt(r.x, r.z);
      }
      return;
    }
    const o = t.clientX - a.x, s = t.clientY - a.y, i = Math.hypot(t.clientX - a.sx, t.clientY - a.sy);
    if (this.gesture === "draw") {
      const r = this.cam.ground(t.clientX, t.clientY, this.W, this.H);
      r && this.hooks.onDraw("move", r.x, r.z), a.x = t.clientX, a.y = t.clientY;
      return;
    }
    if (this.gesture === "none" && this.pointers.size === 1 && this.hooks.mode() === "place" && this.hooks.drawing() && (a.type !== "mouse" || a.button === 0) && i > (a.type === "mouse" ? 6 : 10)) {
      this.gesture = "draw", clearTimeout(this.longTimer);
      const r = this.cam.ground(a.sx, a.sy, this.W, this.H), n = this.cam.ground(t.clientX, t.clientY, this.W, this.H);
      r && this.hooks.onDraw("start", r.x, r.z), n && this.hooks.onDraw("move", n.x, n.z), a.x = t.clientX, a.y = t.clientY;
      return;
    }
    if (this.gesture === "pinch" && this.pointers.size === 2) {
      const r = [...this.pointers.entries()].find(([u]) => u !== t.pointerId)[1], n = Math.hypot(a.x - r.x, a.y - r.y), c = Math.hypot(t.clientX - r.x, t.clientY - r.y);
      c > 10 && n > 10 && (this.cam.tdist *= n / c);
      const d = Math.atan2(a.y - r.y, a.x - r.x), h = Math.atan2(t.clientY - r.y, t.clientX - r.x);
      this.cam.tyaw += Math.atan2(Math.sin(h - d), Math.cos(h - d)), this.cam.pan(o * 0.5, s * 0.5, this.H);
    } else if (this.gesture === "rotate")
      this.cam.tyaw -= o * 6e-3;
    else if (a.type === "mouse")
      if (a.button === 0 && this.hooks.mode() === "place") {
        const r = this.cam.ground(t.clientX, t.clientY, this.W, this.H);
        r && this.hooks.onPlaceAt(r.x, r.z);
      } else a.button === 0 && (this.gesture === "box" || i > 6) && (this.gesture = "box", this.drawBox(a, t));
    else
      this.gesture === "none" && this.hooks.mode() === "normal" && i > 10 && performance.now() - a.t >= 380 && Math.hypot(a.x - a.sx, a.y - a.sy) < 10 && (this.gesture = "box"), this.gesture === "box" ? this.drawBox(a, t) : (this.gesture === "pan" || i > 10) && (this.gesture = "pan", clearTimeout(this.longTimer), this.cam.pan(o, s, this.H));
    a.x = t.clientX, a.y = t.clientY;
  }
  up(t) {
    const a = this.pointers.get(t.pointerId);
    if (this.pointers.delete(t.pointerId), clearTimeout(this.longTimer), !a) return;
    if (this.gesture === "pinch") {
      this.pointers.size === 0 && (this.gesture = "none");
      return;
    }
    if (this.gesture === "draw") {
      this.endDraw(t.clientX, t.clientY);
      return;
    }
    if (this.gesture === "box") {
      this.selectBox(a.sx, a.sy, t.clientX, t.clientY, t.shiftKey), this.hideBox(), this.gesture = "none";
      return;
    }
    if (this.gesture === "pan" || this.gesture === "rotate") {
      this.gesture = "none";
      return;
    }
    this.gesture = "none";
    const o = t.clientX, s = t.clientY, i = this.hooks.mode(), r = performance.now(), n = r - this.lastTap.t < 320 && Math.hypot(o - this.lastTap.x, s - this.lastTap.y) < 30;
    if (this.lastTap = { t: r, x: o, y: s }, a.type === "mouse") {
      if (a.button === 2) {
        if (i === "place") {
          this.hooks.onCancel();
          return;
        }
        const f = this.cam.ground(o, s, this.W, this.H);
        if (!f) return;
        if (i === "rally" || i === "sinal" || this.singleOwnBuilding() >= 0) {
          this.hooks.onRally(f.x, f.z);
          return;
        }
        this.ownUnitsSelected() && this.hooks.onCommand(this.target(o, s, f));
      } else if (a.button === 0) {
        if (i === "place") {
          const f = this.cam.ground(o, s, this.W, this.H);
          if (this.hooks.drawing()) {
            f && this.hooks.onDraw("tap", f.x, f.z);
            return;
          }
          f && this.hooks.onPlaceAt(f.x, f.z), this.hooks.onPlaceConfirm(t.shiftKey);
          return;
        }
        if (i === "rally" || i === "sinal") {
          const f = this.cam.ground(o, s, this.W, this.H);
          f && this.hooks.onRally(f.x, f.z);
          return;
        }
        this.clickSelect(o, s, t.shiftKey, n);
      }
      return;
    }
    const c = this.cam.ground(o, s, this.W, this.H);
    if (i === "place") {
      c && (this.hooks.drawing() ? this.hooks.onDraw("tap", c.x, c.z) : this.hooks.onPlaceAt(c.x, c.z));
      return;
    }
    if (i === "rally" || i === "sinal") {
      c && this.hooks.onRally(c.x, c.z);
      return;
    }
    const d = this.target(o, s, c), h = this.world, u = this.ownUnitsSelected();
    if (d.kind === "unit" && h.owner[d.e] === this.me && h.kind[d.e] !== Ne && this.manda(d.e)) {
      this.clickSelect(o, s, !1, n);
      return;
    }
    if (d.kind === "building" && h.owner[d.e] === this.me) {
      const f = !h.done[d.e] || xe[h.kind[d.e] - Se].walk;
      u && f ? this.hooks.onCommand(d) : this.only(d.e);
      return;
    }
    if (u && c) {
      this.hooks.onCommand(d);
      return;
    }
    if (d.kind === "unit" || d.kind === "building") {
      this.only(d.e);
      return;
    }
    this.selected.size && (this.selected.clear(), this.hooks.onSelect());
  }
  cancel(t) {
    this.pointers.delete(t.pointerId), clearTimeout(this.longTimer), this.hideBox(), this.gesture === "draw" && this.endDraw(), this.gesture = "none";
  }
  /** fim de um traço do muro (o que foi desenhado fica) */
  endDraw(t, a) {
    this.gesture = "none";
    const o = t !== void 0 && a !== void 0 ? this.cam.ground(t, a, this.W, this.H) : null;
    this.hooks.onDraw("end", o?.x ?? -1, o?.z ?? -1);
  }
  only(t) {
    this.selected.clear(), this.selected.add(t), this.hooks.onSelect();
  }
  ownUnitsSelected() {
    for (const t of this.selected) if (this.world.isUnit(t) && this.world.owner[t] === this.me && this.manda(t)) return !0;
    return !1;
  }
  singleOwnBuilding() {
    if (this.selected.size !== 1) return -1;
    const t = this.selected.values().next().value;
    return this.world.isBuilding(t) && this.world.owner[t] === this.me ? t : -1;
  }
  seen(t, a, o = !1) {
    if (!this.hooks.fogOn()) return !0;
    const s = this.world.size, i = Math.floor(t), r = Math.floor(a);
    return i < 0 || r < 0 || i >= s || r >= s ? !1 : (o ? this.world.explored : this.world.vis)[this.me][r * s + i] === 1;
  }
  /** pessoa, animal ou caça mais perto do ponto da tela */
  pickUnit(t, a, o) {
    const s = this.world, i = this.lastTouch ? 34 : 24;
    let r = -1, n = i * i;
    for (let c = 0; c < s.top; c++) {
      if (!s.alive[c] || s.kind[c] >= Se) continue;
      const d = s.owner[c] === this.me;
      if (o && !d) continue;
      const h = s.x[c] / 256, u = s.z[c] / 256;
      if (!d && !this.seen(h, u) || (this.cam.toScreen(h, Be(s.map, h, u) + (s.kind[c] === Ne ? 0.2 : 0.6), u, this.W, this.H, this.v), !this.v.z)) continue;
      const f = (this.v.x - t) ** 2 + (this.v.y - a) ** 2;
      f < n && (n = f, r = c);
    }
    return [r, Math.sqrt(n)];
  }
  get lastTouch() {
    for (const t of this.pointers.values()) return t.type !== "mouse";
    return matchMedia("(pointer: coarse)").matches;
  }
  /** construção sob o ponto da tela (pelo tamanho dela na tela) */
  pickBuilding(t, a) {
    const o = this.world;
    let s = -1, i = 1;
    this.right.set(1, 0, 0).applyQuaternion(this.cam.cam.quaternion);
    for (let r = 0; r < o.top; r++) {
      if (!o.isBuilding(r)) continue;
      const n = o.x[r] / 256, c = o.z[r] / 256;
      if (o.owner[r] !== this.me && !this.seen(n, c, !0)) continue;
      const d = xe[o.kind[r] - Se].size, h = Be(o.map, n, c) + (d >= 3 ? 0.7 : 0.5);
      if (this.cam.toScreen(n, h, c, this.W, this.H, this.v), !this.v.z) continue;
      this.cam.toScreen(n + this.right.x * d * 0.55, h, c + this.right.z * d * 0.55, this.W, this.H, this.v2);
      const u = Math.max(18, Math.hypot(this.v2.x - this.v.x, this.v2.y - this.v.y)), f = Math.hypot(this.v.x - t, this.v.y - a) / u;
      f < i && (i = f, s = r);
    }
    return [s, i];
  }
  /** árvore, arbusto ou pedra perto do ponto (a copa de uma árvore cobre o chão atrás dela) */
  pickTile(t, a, o) {
    const s = this.world, i = s.size, r = Math.floor(o.x), n = Math.floor(o.z), c = this.lastTouch ? 36 : 28;
    let d = -1, h = c * c;
    for (let u = -3; u <= 2; u++) for (let f = -3; f <= 3; f++) {
      const m = r + f, g = n + u;
      if (m < 0 || g < 0 || m >= i || g >= i) continue;
      const p = g * i + m, v = s.map.tree[p] > 0;
      if (!(!(v || s.resKind[p]) || s.resAmt[p] <= 0 || !s.explored[this.me][p]) && !(s.resKind[p] === 3 && s.players[this.me].era < 2))
        for (const k of v ? [0.6, 1.5, 2.4] : [0.3]) {
          if (this.cam.toScreen(m + 0.5, Be(s.map, m + 0.5, g + 0.5) + k, g + 0.5, this.W, this.H, this.v), !this.v.z) continue;
          const M = (this.v.x - t) ** 2 + (this.v.y - a) ** 2;
          M < h && (h = M, d = p);
        }
    }
    return d;
  }
  /** o que está sob o ponto da tela */
  target(t, a, o = this.cam.ground(t, a, this.W, this.H)) {
    const s = this.world, i = o?.x ?? 0, r = o?.z ?? 0, [n, c] = this.pickUnit(t, a, !1), [d, h] = this.pickBuilding(t, a);
    if (n >= 0 && (d < 0 || c < 14 || h > 0.75)) return { kind: "unit", e: n, k: -1, x: s.x[n] / 256, z: s.z[n] / 256 };
    if (d >= 0) return { kind: "building", e: d, k: -1, x: s.x[d] / 256, z: s.z[d] / 256 };
    if (o) {
      const u = this.pickTile(t, a, o);
      if (u >= 0) return { kind: "tile", e: -1, k: u, x: u % s.size + 0.5, z: Math.floor(u / s.size) + 0.5 };
    }
    return { kind: "ground", e: -1, k: -1, x: i, z: r };
  }
  clickSelect(t, a, o, s) {
    const i = this.world, r = this.target(t, a, null), n = r.kind === "unit" ? r.e : -1;
    if (o && !this.ownUnitsSelected() && this.selected.clear(), n >= 0 && i.owner[n] === this.me && i.kind[n] !== Ne && this.manda(n)) {
      if (o || this.selected.clear(), s) {
        const c = i.kind[n];
        for (let d = 0; d < i.top; d++) if (i.isUnit(d) && i.owner[d] === this.me && i.kind[d] === c && this.manda(d)) {
          const h = i.x[d] / 256, u = i.z[d] / 256;
          this.cam.toScreen(h, Be(i.map, h, u), u, this.W, this.H, this.v), this.v.z && this.v.x >= 0 && this.v.y >= 0 && this.v.x <= this.W && this.v.y <= this.H && this.selected.add(d);
        }
      } else o && this.selected.has(n) ? this.selected.delete(n) : this.selected.add(n);
      this.hooks.onSelect();
      return;
    }
    if (r.kind === "unit" || r.kind === "building") {
      this.only(r.e);
      return;
    }
    !o && this.selected.size && (this.selected.clear(), this.hooks.onSelect());
  }
  selectBox(t, a, o, s, i) {
    const r = this.world, n = Math.min(t, o), c = Math.max(t, o), d = Math.min(a, s), h = Math.max(a, s);
    (!i || !this.ownUnitsSelected()) && this.selected.clear();
    for (let u = 0; u < r.top; u++) {
      if (!r.isUnit(u) || r.owner[u] !== this.me || !this.manda(u)) continue;
      const f = r.x[u] / 256, m = r.z[u] / 256;
      this.cam.toScreen(f, Be(r.map, f, m) + 0.5, m, this.W, this.H, this.v), this.v.z && this.v.x >= n && this.v.x <= c && this.v.y >= d && this.v.y <= h && this.selected.add(u);
    }
    this.hooks.onSelect();
  }
  drawBox(t, a) {
    const o = this.box;
    if (o.style.display = "block", !t || !a) {
      const s = [...this.pointers.values()][0];
      if (!s) return;
      o.style.left = s.sx + "px", o.style.top = s.sy + "px", o.style.width = o.style.height = "2px";
      return;
    }
    o.style.left = Math.min(t.sx, a.clientX) + "px", o.style.top = Math.min(t.sy, a.clientY) + "px", o.style.width = Math.abs(a.clientX - t.sx) + "px", o.style.height = Math.abs(a.clientY - t.sy) + "px";
  }
  hideBox() {
    this.box.style.display = "none";
  }
  /** teclado: WASD/setas movem, Q/E giram, +/- zoom */
  update(t) {
    const a = this.keys;
    let o = 0, s = 0;
    const i = 900 * t;
    (a.has("a") || a.has("arrowleft")) && (o += i), (a.has("d") || a.has("arrowright")) && (o -= i), (a.has("w") || a.has("arrowup")) && (s += i), (a.has("s") || a.has("arrowdown")) && (s -= i), (o || s) && (this.cam.pan(o, s, this.H), this.hooks.onInteract()), a.has("q") && (this.cam.tyaw += t * 1.6), a.has("e") && (this.cam.tyaw -= t * 1.6), (a.has("+") || a.has("=")) && (this.cam.tdist *= 1 - t * 1.2), a.has("-") && (this.cam.tdist *= 1 + t * 1.2);
  }
}
const vr = (() => {
  const e = "d152653";
  return /^[0-9a-f]{7}$/.test(e) ? parseInt(e, 16) : 0;
})(), lf = new URLSearchParams(location.search), hf = lf.get("online") || `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/online/origines`, uf = hf.replace(/^ws/, "http"), gv = !location.pathname.startsWith("/jogar/") && !lf.get("online"), lo = /^[A-HJ-NP-Z2-9]{4}$/, ph = (e) => e.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, "").slice(0, 4);
let vv = null;
function bv() {
  return gv ? Promise.resolve(!1) : vv ?? (vv = fetch(uf + "/saude", { cache: "no-store" }).then((e) => e.ok ? e.json() : null).then((e) => !!e?.ok && !!e?.banco).catch(() => !1));
}
class br {
  // já entrou na sala alguma vez
  constructor(t, a) {
    x(this, "codigo", "");
    x(this, "parceiro", "");
    x(this, "ws", null);
    x(this, "fechado", !1);
    x(this, "caiuEm", 0);
    x(this, "conectou", !1);
    this.papel = t, this.on = a;
  }
  /** o anfitrião abre a sala: pede um código ao servidor e entra nela */
  static async convidar(t) {
    const a = await fetch(uf + "/nova", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: "{}" });
    if (!a.ok) throw new Error(a.status === 401 ? "conta" : "rede");
    const { codigo: o } = await a.json();
    if (!lo.test(o)) throw new Error("rede");
    const s = new br("anfitriao", t);
    return s.codigo = o, s.abrir(), s;
  }
  /** o amigo entra com o código */
  static entrar(t, a) {
    const o = new br("convidado", a);
    return o.codigo = t, o.abrir(), o;
  }
  abrir() {
    let t;
    try {
      t = new WebSocket(`${hf}/sala/${this.codigo}?modo=${this.papel === "anfitriao" ? "criar" : "entrar"}`);
    } catch {
      this.caiu();
      return;
    }
    this.ws = t, t.onmessage = (a) => {
      this.ws === t && typeof a.data == "string" && this.receber(a.data);
    }, t.onclose = () => {
      this.ws === t && (this.ws = null, this.fechado || this.caiu());
    };
  }
  /** a internet caiu e está tentando voltar */
  get reconectando() {
    return this.caiuEm > 0;
  }
  /** a internet piscou: tenta de novo a cada 2 s, por até 30 s */
  caiu() {
    if (!this.fechado) {
      if (this.caiuEm || (this.caiuEm = Date.now(), this.on({ t: "caiu" })), Date.now() - this.caiuEm > 3e4) {
        this.fechar(), this.on(this.papel === "convidado" && this.conectou ? { t: "fim" } : { t: "erro", msg: "rede" });
        return;
      }
      setTimeout(() => {
        this.fechado || this.abrir();
      }, 2e3);
    }
  }
  receber(t) {
    let a;
    try {
      a = JSON.parse(t);
    } catch {
      return;
    }
    const o = typeof a.nome == "string" ? a.nome : "";
    switch (a.t) {
      case "ok": {
        const s = this.caiuEm > 0;
        this.caiuEm = 0, this.conectou = !0, this.papel === "convidado" ? (this.parceiro = o, this.on(s ? { t: "reconectou", sozinho: !1 } : { t: "oi", nome: o })) : this.on(s ? { t: "reconectou", sozinho: a.amigo === "" } : { t: "codigo", codigo: this.codigo });
        break;
      }
      case "entrou":
        this.parceiro = o, this.on({ t: "entrou", nome: o });
        break;
      case "saiu":
        this.on({ t: "saiu", nome: o });
        break;
      case "c":
        this.on({ t: "ordem", d: a.d });
        break;
      case "r":
        this.on({ t: "pede" });
        break;
      case "s":
        this.on({ t: "jogo", v: Number(a.v), d: a.d });
        break;
      case "t":
        this.on({ t: "turno", d: a.d });
        break;
      case "p":
        this.on({ t: "pausa", on: Array.isArray(a.d) && a.d[0] === 1, papel: Array.isArray(a.d) && typeof a.d[1] == "number" ? a.d[1] : 0 });
        break;
      case "espera":
        this.on({ t: "espera" });
        break;
      case "voltou":
        this.on({ t: "voltou" });
        break;
      case "fim":
        this.fechar(), this.on({ t: "fim" });
        break;
      case "erro":
        if (this.caiuEm) break;
        this.fechar(), this.on({ t: "erro", msg: typeof a.msg == "string" ? a.msg : "" });
        break;
    }
  }
  enviar(t) {
    this.ws && this.ws.readyState === WebSocket.OPEN && this.ws.send(t);
  }
  /** anfitrião: o turno (protocolo.ts) */
  turno(t) {
    this.enviar(JSON.stringify({ t: "t", d: t }));
  }
  /** anfitrião: o jogo salvo (já em JSON), para o amigo começar dele */
  jogo(t) {
    this.enviar(`{"t":"s","v":${vr},"d":${t}}`);
  }
  /** anfitrião: pausou ou voltou ao jogo; junto vai o papel do amigo (D31: 0 sem papel, 1 Logística, 2 Combate) */
  pausa(t, a = 0) {
    this.enviar(JSON.stringify({ t: "p", d: [t ? 1 : 0, a] }));
  }
  /** convidado: uma ordem (em números) */
  ordem(t) {
    this.enviar(JSON.stringify({ t: "c", d: t }));
  }
  /** convidado: pede o jogo de novo (deu diferente, ou ficou muito para trás) */
  pedir() {
    this.enviar('{"t":"r"}');
  }
  /** sair de vez: o anfitrião encerra a sala (o jogo para para o amigo); o amigo só sai */
  sair() {
    this.fechado || (this.enviar(this.papel === "anfitriao" ? '{"t":"fim"}' : '{"t":"sai"}'), this.fechar());
  }
  fechar() {
    this.fechado = !0;
    const t = this.ws;
    this.ws = null, t && setTimeout(() => {
      try {
        t.close();
      } catch {
      }
    }, 150);
  }
}
const Ir = [
  { key: "vitoria", icone: "coroa", niveis: [1, 2, 3], valor: (e, t) => t.resultado !== "victory" ? 0 : t.contraGente ? 3 : t.dificuldade + 1 },
  { key: "eras", icone: "ageup", niveis: [2, 4, 5], valor: (e) => e.era },
  // M4: o ouro é o Império
  { key: "maravilha", icone: "coliseu", niveis: [1, 2, 3], valor: (e) => e.c[ne.maravilha] ?? 0 },
  // M4: o Coliseu (pronto, 5 minutos de pé, a vitória)
  { key: "guerreiro", icone: "warrior", niveis: [15, 50, 120], valor: (e) => e.c[ne.derrotou] + e.c[ne.barbaros] },
  { key: "derrubador", icone: "ram", niveis: [3, 10, 25], valor: (e) => e.c[ne.derrB] },
  { key: "general", icone: "army", niveis: [15, 30, 50], valor: (e) => e.c[ne.maxTropa] },
  { key: "defensor", icone: "ajuda", niveis: [5, 15, 35], valor: (e) => e.c[ne.barbaros] },
  { key: "construtor", icone: "build", niveis: [15, 30, 50], valor: (e) => e.c[ne.constr] },
  { key: "muralha", icone: "wall", niveis: [20, 60, 150], valor: (e) => e.c[ne.muros] },
  { key: "celeiro", icone: "food", niveis: [5e3, 15e3, 3e4], valor: (e) => e.juntado },
  { key: "cacador", icone: "hunter", niveis: [5, 12, 25], valor: (e) => e.c[ne.caca] },
  { key: "inverno", icone: "season.3", niveis: [2, 4, 7], valor: (e) => e.c[ne.invernos] },
  { key: "explorador", icone: "bussola", niveis: [20, 40, 65], valor: (e) => e.descoberto },
  { key: "inventor", icone: "wheel", niveis: [1, 2, 3], valor: (e) => e.pesquisas },
  { key: "resistente", icone: "center", niveis: [20, 45, 90], valor: (e, t) => t.resultado === "defeat" ? t.minutos : 0 },
  // partidas terminadas neste aparelho (a da primeira partida garante uma medalha; o valor vem da coleção, em premiar)
  { key: "aventureiro", icone: "medalha", niveis: [1, 5, 15], valor: () => 0 }
], ff = (e, t) => t >= e.niveis[2] ? 3 : t >= e.niveis[1] ? 2 : t >= e.niveis[0] ? 1 : 0;
function yv(e) {
  const t = e.tribos[e.me];
  if (!t) return [];
  const a = [];
  for (const o of Ir) {
    const s = o.valor(t, e), i = ff(o, s);
    i && a.push({ key: o.key, nivel: i, valor: s, nova: !1 });
  }
  return a;
}
const mf = "origines_medalhas", xv = () => ({ v: 1, m: {}, r: {}, jogos: 0, vit: [0, 0, 0] }), Wi = (e, t = 1e9) => Number.isInteger(e) && e >= 0 && e <= t;
function pf() {
  const e = xv();
  try {
    const t = JSON.parse(localStorage.getItem(mf) ?? "null");
    if (!t || t.v !== 1) return e;
    for (const a of Ir) {
      const o = t.m?.[a.key];
      Array.isArray(o) && Wi(o[0], 3) && Wi(o[1]) && (e.m[a.key] = [o[0], o[1]]);
    }
    for (const a of bd) Wi(t.r?.[a]) && (e.r[a] = t.r[a]);
    Wi(t.jogos) && (e.jogos = t.jogos), Array.isArray(t.vit) && t.vit.length === 3 && t.vit.every((a) => Wi(a)) && (e.vit = [t.vit[0], t.vit[1], t.vit[2]]);
  } catch {
  }
  return e;
}
function Mv(e) {
  try {
    return localStorage.setItem(mf, JSON.stringify(e)), !0;
  } catch {
    return !1;
  }
}
const bd = ["derrotou", "juntou", "exercito", "construiu", "era"];
function kv(e, t) {
  return e === "derrotou" ? t.c[ne.derrotou] + t.c[ne.barbaros] : e === "juntou" ? t.juntado : e === "exercito" ? t.c[ne.maxTropa] : e === "construiu" ? t.c[ne.constr] : t.era;
}
function Av(e) {
  const t = pf(), a = yv(e), o = e.tribos[e.me], s = [];
  for (const n of a) {
    const c = t.m[n.key] ?? [0, 0];
    n.nova = n.nivel > c[0], t.m[n.key] = [Math.max(c[0], n.nivel), c[1] + 1];
  }
  if (o) for (const n of bd) {
    const c = kv(n, o), d = t.r[n] ?? 0;
    c > d && (t.jogos > 0 && d > 0 && s.push(n), t.r[n] = c);
  }
  t.jogos++;
  const i = Ir.find((n) => n.key === "aventureiro"), r = ff(i, t.jogos);
  if (r) {
    const n = t.m.aventureiro ?? [0, 0];
    a.push({ key: "aventureiro", nivel: r, valor: t.jogos, nova: r > n[0] }), t.m.aventureiro = [Math.max(n[0], r), n[1] + 1];
  }
  return e.resultado === "victory" && t.vit[e.contraGente ? 2 : Math.min(2, Math.max(0, e.dificuldade))]++, { ganhas: a, recordes: s, guardou: Mv(t), colecao: t };
}
const zv = ["#2c3530", "#c07a3e", "#c9d1d8", "#e8b84a"], Tv = ["#46524b", "#8a5226", "#8e979f", "#a8801f"];
function yd(e, t) {
  const a = zv[t], o = Tv[t];
  return `<svg class="med-svg" viewBox="0 0 48 58" aria-hidden="true"><path d="M15 30L9 55l7.5-4.5L21 57l4-23z" fill="${o}"/><path d="M33 30l6 25-7.5-4.5L27 57l-4-23z" fill="${o}"/><circle cx="24" cy="22" r="19.5" fill="${a}" stroke="${o}" stroke-width="3"/><g transform="translate(12 10)" fill="none" stroke="${t ? "#1d1a12" : "#7d8a83"}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${U3(e)}</g></svg>`;
}
const v0 = ["#c0392b", "#2e6fd8", "#c89008", "#8e52c4"], Cv = ["circulo", "quadrado", "triangulo", "losango"];
function $v(e, t, a, o, s) {
  const i = e.est, r = e.players.map((c, d) => {
    const h = i.c[d].slice(), u = c.defeated || h[ne.fim] >= 0, f = u ? h[ne.fim] >= 0 ? h[ne.fim] : e.tick : -1, m = i.tipos[d];
    let g = -1, p = 0;
    m.forEach((A, S) => {
      A > p && L[S] && L[S].cls !== "villager" && (p = A, g = S);
    });
    let v = 0;
    const k = e.explored[d];
    for (let A = 0; A < k.length; A++) k[A] && v++;
    const M = i.s[d][0].map((A, S) => i.t0 + S * i.dt), y = Rs.map((A, S) => i.s[d][S].slice()), T = u ? f : e.tick, z = u ? [0, 0, Q0(i, d), 0] : Zc(e, d);
    if (M.length && M[M.length - 1] >= T) {
      M.pop();
      for (const A of y) A.pop();
    }
    M.push(T), y.forEach((A, S) => A.push(z[S]));
    let C = 0;
    return No.forEach((A, S) => {
      c.tech & 1 << S && C++;
    }), {
      p: d,
      nome: a[d] ?? "",
      eu: d === t,
      aliado: e.aliado(d, t),
      era: c.era,
      perdeu: u,
      fim: f,
      por: h[ne.por],
      civ: c.civ,
      c: h,
      eras: i.era[d].slice(),
      juntado: Q0(i, d),
      descoberto: Math.round(v * 100 / Math.max(1, k.length)),
      pesquisas: C,
      favorita: g,
      favN: p,
      ts: M,
      v: y
    };
  }), n = !!s && e.players.some((c, d) => d !== t && !e.aliado(d, t) && !c.ai);
  return { resultado: o, online: s, tick: e.tick, minutos: Math.floor(e.tick / 600), dificuldade: e.difficulty, beta: e.beta, me: t, t0: i.t0, contraGente: n, tribos: r };
}
const gf = ["resumo", "comparar", "grafico"], sa = (e) => e.replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]), Vo = (e) => Math.floor(e / At), gh = "#18201c";
function xn(e, t) {
  if (t.eu) return b("estat.voce");
  if (e.online && t.nome && t.nome !== b(`tribe.${t.p}`)) return t.nome.length > 11 ? t.nome.slice(0, 10) + "…" : t.nome;
  const a = b(`cor.${t.p}`);
  return a.charAt(0).toUpperCase() + a.slice(1);
}
const b0 = (e) => e.eu ? b("tribe.you") : e.nome, vf = (e) => gt(`titulo.${e.tribos[e.me]?.era ?? 0}`, e.tribos[e.me]?.civ);
function Sv(e, t, a) {
  return e === "vitoria" ? a.contraGente ? b("med.vitoria.gente") : b("med.vitoria.d", { dif: b(`diff.${Math.min(2, Math.max(0, a.dificuldade))}`) }) : e === "eras" ? gt(`med.eras.d.${t}`, a.tribos[a.me]?.civ) : e === "maravilha" ? gt(`med.maravilha.d${t}`, a.tribos[a.me]?.civ) : ri(`med.${e}.d`, t);
}
const ri = (e, t, a = {}) => b(t === 1 && b(`${e}1`) !== `${e}1` ? `${e}1` : e, { n: ut(t), ...a }), bf = (e) => Ir.find((t) => t.key === e)?.icone ?? "medalha";
function Pv(e) {
  if (!e.ganhas.length) return "";
  const t = e.ganhas.filter((o) => o.nova).length, a = e.ganhas.slice(0, 8);
  return `<div class="meds-curtas" aria-label="${sa(b(e.ganhas.length === 1 ? "fim.medalha1" : "fim.medalhas", { n: e.ganhas.length }))}">` + a.map((o, s) => `<span class="med-mini n${o.nivel}" style="--i:${s}" title="${sa(b(`med.${o.key}`))}">${yd(bf(o.key), o.nivel)}</span>`).join("") + (e.ganhas.length > a.length ? `<span class="med-mais">+${e.ganhas.length - a.length}</span>` : "") + `</div><p class="muted small">${b(e.ganhas.length === 1 ? "fim.medalha1" : "fim.medalhas", { n: e.ganhas.length })}${t ? ` · <b class="nova">${b(t === 1 ? "fim.nova1" : "fim.novas", { n: t })}</b>` : ""}</p>`;
}
function Ev(e, t, a, o, s = !1) {
  const i = e.tribos[e.me], r = [vf(e), b("pause.time", { m: e.minutos }), e.online ? b("online.jogar") : b(`diff.${e.dificuldade}`)].join(" · "), n = gf.map((d) => `<button data-aba="${d}" role="tab" aria-selected="${a.aba === d}">${b(`estat.aba.${d}`)}</button>`).join(""), c = a.aba === "resumo" ? wv(e, t) : a.aba === "comparar" ? Ov(e) : Nv(e, a);
  return `<div class="screen end estat ${e.resultado}"><div class="card panel estat-card">
    <div class="estat-cab"><div class="estat-top"><h2>${sa(o)}</h2><p class="muted">${sa(r)}</p></div>
    <div class="seg abas" role="tablist" aria-label="${b("estat.t")}">${n}</div></div>
    <div class="estat-corpo aba-${a.aba}" id="estat-corpo">${e.t0 > 0 ? `<p class="muted small parcial">${b("estat.parcial", { m: Vo(e.t0) })}</p>` : ""}${i ? c : ""}</div>
    <div class="estat-pe">${s ? `<button id="btn-sair-partida" class="big">${b("online.sair")}</button><button id="btn-olhar-partida" class="big primary">${b("online.olhar")}</button>` : `<button id="btn-fim-menu" class="big primary">${b("end.menu")}</button><button id="btn-continuar-olhando" class="big">${b("end.watch")}</button>`}</div>
  </div></div>`;
}
function wv(e, t) {
  const a = e.tribos[e.me], o = a.c, s = new Set(t.recordes), i = t.ganhas.length ? `<div class="meds">${t.ganhas.map((f, m) => `<div class="med n${f.nivel}${f.nova ? " nova" : ""}" style="--i:${m}">${yd(bf(f.key), f.nivel)}<div><b>${b(`med.${f.key}`)}</b><small>${sa(Sv(f.key, f.valor, e))}</small>${f.nova ? `<em>${b("estat.nova")}</em>` : ""}</div></div>`).join("")}</div>` : `<p class="muted">${b("estat.semMedalha")}</p>`, r = (f, m, g, p = "", v) => `<div class="tile">${Te(f)}<div><span class="tile-l">${m}</span><span class="tile-v">${g}</span>${p ? `<span class="tile-d">${p}</span>` : ""}${v && s.has(v) ? `<em class="rec">${b("estat.recorde")}</em>` : ""}</div></div>`, n = ["food", "wood", "stone", "metal", "coins"].map((f, m) => ({ k: f, n: Math.floor(o[ne.comida + m] / 100) })).filter((f) => f.n > 0).map((f) => `<span class="res-mini">${Te(f.k)}${ut(f.n)}</span>`).join(""), c = a.favorita >= 0 ? `${b(`unit.${L[a.favorita].key}`)} ×${a.favN}` : "-", d = a.perdeu ? `<p class="estat-res">${sa(b("estat.perdeuEm", { m: Vo(a.fim) }))}${a.por >= 0 ? " · " + sa(b("estat.perdeuPor", { p: Iv(e, a.por) })) : ""}</p>` : "", h = [
    r("army", b("estat.tropas"), ut(o[ne.tropas])),
    r("warrior", b("estat.derrotou"), ut(o[ne.derrotou] + o[ne.barbaros]), o[ne.barbaros] ? ri("estat.derrotou.d", o[ne.barbaros]) : "", "derrotou"),
    r("cancel", b("estat.perdidas"), ut(o[ne.perdT] + o[ne.perdC]), b("estat.perdidas.d", { t: ri("estat.nTropas", o[ne.perdT]), c: ri("estat.nColetores", o[ne.perdC]) })),
    r("build", b("estat.constr"), ut(o[ne.constr]), o[ne.muros] ? ri("estat.constr.d", o[ne.muros]) : "", "construiu"),
    r("ram", b("estat.derrB"), ut(o[ne.derrB]), o[ne.acamp] ? ri("estat.derrB.d", o[ne.acamp]) : ""),
    r("house", b("estat.perdB"), ut(o[ne.perdB])),
    r("food", b("estat.juntou"), ut(a.juntado), n, "juntou"),
    r("pop", b("estat.exercito"), ut(o[ne.maxTropa]), b("estat.exercito.d", { n: ut(o[ne.maxPop]) }), "exercito"),
    r("villager", b("estat.coletores"), ut(o[ne.coletores])),
    r("hunter", b("estat.caca"), ut(o[ne.caca])),
    r("season.3", b("estat.invernos"), ut(o[ne.invernos])),
    r("bussola", b("estat.mapa"), `${a.descoberto}%`),
    r(a.favorita >= 0 ? L[a.favorita].key : "army", b("estat.favorita"), sa(c))
  ].join(""), u = a.eras.map((f, m) => ({ tk: f, n: m })).filter((f) => f.n <= a.era && f.n > 0).map((f) => `<li>${Te("ageup")}<span>${gt(`era.${f.n}`, a.civ)}</span><b>${f.tk >= 0 ? b("estat.aosMin", { m: Vo(f.tk) }) : "-"}</b></li>`).join("");
  return `<section class="fim-sec"><h3>${b("estat.medalhas")}</h3>${i}${t.guardou ? "" : `<p class="muted small">${b("estat.naoGuardou")}</p>`}</section>
    <section class="fim-sec"><h3>${b("estat.suaTribo")}</h3>${d}<div class="tiles">${h}</div></section>
    ${u ? `<section class="fim-sec"><h3>${b("estat.eras")}</h3><ol class="eras-fim">${u}${s.has("era") ? `<li class="rec-li"><em class="rec">${b("estat.recorde")}</em></li>` : ""}</ol></section>` : ""}`;
}
function Iv(e, t) {
  const a = e.tribos[t];
  return a ? b0(a) : b("tribe.6");
}
function Ov(e) {
  const t = e.tribos, a = [
    { k: "era", v: (r) => r.era, txt: (r) => gt(`era.${r.era}`, r.civ), mais: !0 },
    { k: "tropas", v: (r) => r.c[ne.tropas], mais: !0 },
    { k: "coletores", v: (r) => r.c[ne.coletores], mais: !0 },
    { k: "derrotou", v: (r) => r.c[ne.derrotou] + r.c[ne.barbaros], mais: !0 },
    { k: "perdidas", v: (r) => r.c[ne.perdT] + r.c[ne.perdC] },
    { k: "constr", v: (r) => r.c[ne.constr], mais: !0 },
    { k: "muros", v: (r) => r.c[ne.muros], mais: !0 },
    { k: "derrB", v: (r) => r.c[ne.derrB], mais: !0 },
    { k: "perdB", v: (r) => r.c[ne.perdB] },
    { k: "juntou", v: (r) => r.juntado, mais: !0 },
    { k: "exercito", v: (r) => r.c[ne.maxTropa], mais: !0 },
    { k: "pop", v: (r) => r.c[ne.maxPop], mais: !0 },
    { k: "caca", v: (r) => r.c[ne.caca], mais: !0 },
    { k: "mapa", v: (r) => r.descoberto, txt: (r) => `${r.descoberto}%`, mais: !0 }
  ], o = `<tr><th scope="col"></th>${t.map((r) => `<th scope="col" class="${r.eu ? "eu" : ""}">${xd(r.p)}<span>${sa(b0(r))}</span>${r.aliado ? `<small>${b("estat.aliado")}</small>` : ""}</th>`).join("")}</tr>`, s = `<tr><th scope="row">${b("estat.resultado")}</th>${t.map((r) => `<td class="${r.eu ? "eu" : ""}">${sa(r.perdeu ? b("estat.perdeuEm", { m: Vo(r.fim) }) : e.resultado === "victory" && (r.eu || r.aliado) ? b("estat.venceu") : b("estat.ateFim"))}</td>`).join("")}</tr>`, i = a.map((r) => {
    const n = t.map(r.v), c = Math.max(...n), d = r.mais && c > 0 && n.filter((h) => h === c).length === 1;
    return `<tr><th scope="row">${b(`estat.${r.k}`)}</th>${t.map((h, u) => `<td class="${h.eu ? "eu" : ""}">${r.txt ? sa(r.txt(h)) : ut(n[u])}${d && n[u] === c ? ` <span class="estrela" title="${b("estat.melhor")}" aria-label="${b("estat.melhor")}">★</span>` : ""}</td>`).join("")}</tr>`;
  }).join("");
  return `<p class="muted small">${b("estat.comparar.d")}</p><div class="tabela-wrap"><table class="comp">${o}${s}${i}</table></div>`;
}
function Rv(e) {
  const t = e.vit[0] + e.vit[1] + e.vit[2], a = Ir.map((s) => {
    const [i, r] = e.m[s.key] ?? [0, 0], n = i, c = b(`med.${s.key}.como`, { b: ut(s.niveis[0]), p: ut(s.niveis[1]), o: ut(s.niveis[2]) });
    return `<div class="med n${n}${n ? "" : " falta"}">${yd(s.icone, n)}<div><b>${b(`med.${s.key}`)}</b><small>${n ? `${b(`med.nivel.${n}`)} · ${b("med.vezes", { n: r })}` : b("med.falta")}</small><small class="como">${sa(c)}</small></div></div>`;
  }).join(""), o = bd.filter((s) => (e.r[s] ?? 0) > 0).map((s) => `<li><span>${b(`rec.${s}`)}</span><b>${s === "era" ? b(`era.${e.r[s]}`) : ut(e.r[s])}</b></li>`).join("");
  return `<div class="screen start medalhas"><div class="card panel med-card">
    <h2>${b("med.t")}</h2>
    <p class="muted small">${b("med.d")} · ${b(e.jogos === 1 ? "med.jogos1" : "med.jogos", { n: e.jogos })}${t ? ` · ${b("med.vit", { f: e.vit[0], n: e.vit[1], d: e.vit[2] })}` : ""}</p>
    <div class="colecao">${a}</div>
    ${o ? `<h3>${b("med.recordes")}</h3><ul class="recordes">${o}</ul>` : ""}
    <button id="btn-medalhas-voltar" class="big primary">${b("menu.back")}</button>
  </div></div>`;
}
function Mn(e, t, a, o, s, i = v0[e]) {
  const r = Cv[e] ?? "circulo", h = `fill="${s ? i : gh}" stroke="${s ? gh : i}" stroke-width="2"`;
  return r === "quadrado" ? `<rect x="${(t - o).toFixed(1)}" y="${(a - o).toFixed(1)}" width="${2 * o}" height="${2 * o}" rx="1.5" ${h}/>` : r === "triangulo" ? `<path d="M${t.toFixed(1)} ${(a - o * 1.2).toFixed(1)}L${(t + o * 1.15).toFixed(1)} ${(a + o * 0.85).toFixed(1)}H${(t - o * 1.15).toFixed(1)}Z" ${h}/>` : r === "losango" ? `<path d="M${t.toFixed(1)} ${(a - o * 1.25).toFixed(1)}L${(t + o * 1.1).toFixed(1)} ${a.toFixed(1)}L${t.toFixed(1)} ${(a + o * 1.25).toFixed(1)}L${(t - o * 1.1).toFixed(1)} ${a.toFixed(1)}Z" ${h}/>` : `<circle cx="${t.toFixed(1)}" cy="${a.toFixed(1)}" r="${o}" ${h}/>`;
}
function xd(e) {
  return `<svg class="chave" viewBox="0 0 22 12" aria-hidden="true"><path d="M1 6h20" stroke="${v0[e]}" stroke-width="2" stroke-linecap="round"/>${Mn(e, 11, 6, 3.5, !0)}</svg>`;
}
const yf = (e) => {
  const t = Math.pow(10, Math.floor(Math.log10(Math.max(e, 1e-9)))), a = e / t;
  return (a <= 1 ? 1 : a <= 2 ? 2 : a <= 2.5 ? 2.5 : a <= 5 ? 5 : 10) * t;
};
function Sc(e) {
  if (e < 1e4) return ut(e);
  const t = e / 1e3, a = (Number.isInteger(t) ? t : Math.round(t * 10) / 10).toLocaleString(va() === "pt" ? "pt-BR" : "en-US");
  return va() === "pt" ? `${a} mil` : `${a}K`;
}
function xf(e) {
  const t = /* @__PURE__ */ new Set();
  for (const a of e.tribos) for (const o of a.ts) t.add(o);
  return [...t].sort((a, o) => a - o);
}
function Md(e, t, a) {
  const o = e.ts, s = e.v[t];
  if (!o.length || a > o[o.length - 1] || a < o[0]) return null;
  let i = 0;
  for (; i < o.length - 1 && o[i + 1] < a; ) i++;
  if (o[i] === a || i === o.length - 1) return s[i];
  const r = o[i], n = o[i + 1];
  return a >= n ? s[i + 1] : s[i] + (s[i + 1] - s[i]) * (a - r) / (n - r);
}
function Mf(e, t, a, o) {
  let s = 0;
  for (const h of e.tribos) for (const u of h.v[t]) u > s && (s = u);
  const i = yf(Math.max(1, s) / 4), r = Math.max(i, Math.ceil(Math.max(1, s) / i) * i), n = e.t0, c = Math.max(e.tick, e.t0 + At), d = Math.max(30, 10 + Sc(r).length * 7);
  return { W: a, H: o, L: d, R: 92, T: 12, B: 26, x0: n, x1: c, ymax: r };
}
const ni = (e, t) => e.L + (t - e.x0) / (e.x1 - e.x0) * (e.W - e.L - e.R), Ms = (e, t) => e.T + (1 - t / e.ymax) * (e.H - e.T - e.B);
function qv(e, t, a, o) {
  const s = Mf(e, t, a, o), i = [];
  i.push(`<svg class="graf-svg" width="${a}" height="${o}" viewBox="0 0 ${a} ${o}" aria-hidden="true">`);
  const r = yf(s.ymax / 4);
  for (let m = 0; m <= s.ymax + 1e-9; m += r) {
    const g = Ms(s, m).toFixed(1);
    i.push(`<line x1="${s.L}" x2="${s.W - s.R}" y1="${g}" y2="${g}" class="${m === 0 ? "eixo" : "grade"}"/>`), i.push(`<text x="${s.L - 6}" y="${(Ms(s, m) + 4).toFixed(1)}" text-anchor="end" class="tick">${Sc(m)}</text>`);
  }
  const n = (s.x1 - s.x0) / At, c = Math.max(2, Math.floor((s.W - s.L - s.R) / 54)), d = [1, 2, 5, 10, 15, 20, 30, 60, 120, 240].find((m) => n / m <= c) ?? 480;
  for (let m = Math.ceil(Vo(s.x0) / d) * d; m * At <= s.x1; m += d) {
    const g = ni(s, m * At);
    g < s.L - 1 || (i.push(`<line x1="${g.toFixed(1)}" x2="${g.toFixed(1)}" y1="${s.H - s.B}" y2="${s.H - s.B + 4}" class="eixo"/>`), i.push(`<text x="${g.toFixed(1)}" y="${s.H - s.B + 16}" text-anchor="middle" class="tick">${m}</text>`));
  }
  i.push(`<text x="${s.W - s.R + 6}" y="${s.H - s.B + 16}" class="tick">${b("estat.minutos")}</text>`);
  const h = e.tribos.slice().sort((m, g) => (m.eu ? 1 : 0) - (g.eu ? 1 : 0));
  for (const m of h) {
    if (!m.ts.length) continue;
    const g = m.ts.map((p, v) => `${v ? "L" : "M"}${ni(s, p).toFixed(1)} ${Ms(s, m.v[t][v]).toFixed(1)}`).join("");
    i.push(`<path d="${g}" fill="none" stroke="${v0[m.p]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`);
  }
  for (const m of h) {
    m.eras.forEach((p, v) => {
      if (v < 1 || p < s.x0 || p > s.x1) return;
      const k = Md(m, t, p);
      k !== null && i.push(Mn(m.p, ni(s, p), Ms(s, k), 4, !0));
    });
    const g = m.ts.length - 1;
    g >= 0 && i.push(Mn(m.p, ni(s, m.ts[g]), Ms(s, m.v[t][g]), 5, !m.perdeu));
  }
  const u = [], f = e.tribos.slice().sort((m, g) => (g.eu ? 1 : 0) - (m.eu ? 1 : 0) || (m.perdeu ? 1 : 0) - (g.perdeu ? 1 : 0));
  for (const m of f) {
    const g = m.ts.length - 1;
    if (g < 0) continue;
    const p = ni(s, m.ts[g]) + 9, v = Ms(s, m.v[t][g]) + 4, k = (T) => T.length * 6.6 + 4;
    let M = m.perdeu ? xn(e, m) : `${xn(e, m)} ${Sc(Math.round(m.v[t][g]))}`;
    p + k(M) > s.W - 2 && (M = xn(e, m));
    const y = [p, v - 11, p + k(M), v + 3];
    y[2] > s.W - 2 || y[1] < 0 || u.some((T) => y[0] < T[2] && y[2] > T[0] && y[1] < T[3] && y[3] > T[1]) || (u.push(y), i.push(`<text x="${p.toFixed(1)}" y="${v.toFixed(1)}" class="rot${m.eu ? " eu" : ""}">${sa(M)}</text>`));
  }
  return i.push(`<g class="mira" visibility="hidden"><line class="mira-l" y1="${s.T}" y2="${s.H - s.B}"/>${e.tribos.map((m) => `<g class="mira-p" data-p="${m.p}">${Mn(m.p, 0, 0, 5, !0)}</g>`).join("")}</g>`), i.push("</svg>"), i.join("");
}
function Nv(e, t) {
  const a = t.serie, o = b(`estat.serie.${Rs[a]}`), s = Rs.map((r, n) => `<button data-grafico="${n}" aria-pressed="${n === a}">${b(`estat.serie.${r}`)}</button>`).join(""), i = e.tribos.map((r) => `<span class="leg${r.eu ? " eu" : ""}">${xd(r.p)}${sa(b0(r))}${r.perdeu ? ` <small>${sa(b("estat.fora", { m: Vo(r.fim) }))}</small>` : ""}</span>`).join("");
  return `<div class="graf-barra"><div class="seg series" role="group" aria-label="${b("estat.aba.grafico")}">${s}</div>
    <button id="btn-grafico-tabela" class="link">${Te(t.tabela ? "grafico" : "menu")}<span>${b(t.tabela ? "estat.verGrafico" : "estat.verTabela")}</span></button></div>
    <div class="legenda">${i}</div>
    ${t.tabela ? Bv(e, a) : `<div class="graf" id="graf" tabindex="0" role="img" aria-label="${sa(b("estat.graf.aria", { s: o }))}"><div class="graf-tip" id="graf-tip" hidden></div></div>`}
    <p class="muted small graf-d">${b(`estat.serie.${Rs[a]}.d`)}</p>`;
}
function Bv(e, t) {
  const a = xf(e), o = Math.max(1, Math.ceil(a.length / 12)), s = a.filter((n, c) => c % o === 0);
  s[s.length - 1] !== a[a.length - 1] && s.push(a[a.length - 1]);
  const i = `<tr><th scope="col">${b("estat.minutos")}</th>${e.tribos.map((n) => `<th scope="col" class="${n.eu ? "eu" : ""}">${xd(n.p)}<span>${sa(b0(n))}</span></th>`).join("")}</tr>`, r = s.map((n) => `<tr><th scope="row">${Vo(n)}</th>${e.tribos.map((c) => {
    const d = Md(c, t, n);
    return `<td class="${c.eu ? "eu" : ""}">${d === null ? "-" : ut(Math.round(d))}</td>`;
  }).join("")}</tr>`).join("");
  return `<div class="tabela-wrap"><table class="comp graf-tab">${i}${r}</table></div>`;
}
function Fv(e, t, a) {
  const o = e.querySelector("#graf");
  if (!o) return;
  const s = Math.max(260, Math.floor(o.clientWidth)), i = Math.max(150, Math.floor(o.clientHeight)), r = o.querySelector("#graf-tip");
  o.insertAdjacentHTML("afterbegin", qv(t, a, s, i));
  const n = o.querySelector("svg"), c = Mf(t, a, s, i), d = xf(t), h = n.querySelector(".mira"), u = n.querySelector(".mira-l");
  let f = -1;
  const m = (v) => {
    if (v < 0 || v >= d.length) return;
    f = v;
    const k = d[v], M = ni(c, k);
    u.setAttribute("x1", M.toFixed(1)), u.setAttribute("x2", M.toFixed(1)), h.setAttribute("visibility", "visible");
    const y = t.tribos.map((A) => ({ tr: A, v: Md(A, a, k) }));
    n.querySelectorAll(".mira-p").forEach((A) => {
      const S = y[Number(A.dataset.p)];
      if (!S || S.v === null) {
        A.setAttribute("visibility", "hidden");
        return;
      }
      A.setAttribute("visibility", "visible"), A.setAttribute("transform", `translate(${M.toFixed(1)} ${Ms(c, S.v).toFixed(1)})`);
    }), r.textContent = "";
    const T = document.createElement("p");
    T.className = "tip-h", T.textContent = v === d.length - 1 ? b("estat.fimEm", { m: Vo(k) }) : b("estat.minuto", { m: Vo(k) }), r.appendChild(T);
    for (const A of y.slice().sort((S, $) => ($.tr.eu ? 1 : 0) - (S.tr.eu ? 1 : 0) || ($.v ?? -1) - (S.v ?? -1))) {
      const S = document.createElement("p");
      S.className = "tip-r", S.insertAdjacentHTML("afterbegin", `<svg class="chave-l" viewBox="0 0 14 4" aria-hidden="true"><path d="M1 2h12" stroke="${v0[A.tr.p]}" stroke-width="2.5" stroke-linecap="round"/></svg>`);
      const $ = document.createElement("b");
      $.textContent = A.v === null ? b("estat.foraCurto") : ut(Math.round(A.v)), S.appendChild($);
      const P = document.createElement("span");
      P.textContent = xn(t, A.tr), S.appendChild(P), r.appendChild(S);
    }
    r.hidden = !1;
    const z = r.offsetWidth, C = M + 12 + z > s ? M - 12 - z : M + 12;
    r.style.left = `${Math.max(0, C)}px`, r.style.top = `${c.T}px`;
  }, g = () => {
    h.setAttribute("visibility", "hidden"), r.hidden = !0, f = -1;
  }, p = (v) => {
    const k = n.getBoundingClientRect(), M = v - k.left, y = c.x0 + (M - c.L) / (c.W - c.L - c.R) * (c.x1 - c.x0);
    let T = 0;
    for (let z = 1; z < d.length; z++) Math.abs(d[z] - y) < Math.abs(d[T] - y) && (T = z);
    return T;
  };
  o.onpointermove = (v) => {
    (v.pointerType === "mouse" || v.buttons) && m(p(v.clientX));
  }, o.onpointerdown = (v) => m(p(v.clientX)), o.onpointerleave = (v) => {
    v.pointerType === "mouse" && g();
  }, o.onkeydown = (v) => {
    v.key === "ArrowRight" || v.key === "ArrowLeft" ? (v.preventDefault(), m(f < 0 ? d.length - 1 : Math.max(0, Math.min(d.length - 1, f + (v.key === "ArrowRight" ? 1 : -1))))) : v.key === "Escape" && g();
  }, o.onfocus = () => {
    f < 0 && m(d.length - 1);
  };
}
const vh = /* @__PURE__ */ new WeakMap();
function kd(e) {
  let t = vh.get(e);
  if (!t) {
    const a = e.sampleRate * 2, o = e.createBuffer(1, a, e.sampleRate), s = o.getChannelData(0);
    let i = 22222;
    for (let r = 0; r < a; r++)
      i = i * 16807 % 2147483647, s[r] = i / 10737418235e-1 - 1;
    t = { noise: o, pluck: /* @__PURE__ */ new Map() }, vh.set(e, t);
  }
  return t;
}
function ia(e, t, a) {
  const o = e.createBufferSource();
  return o.buffer = kd(e).noise, o.loop = !0, o.start(t, t * 7.31 % 1.5), o.stop(t + a + 0.05), o;
}
function He(e, t, a, o, s, i = 0) {
  const r = e.createGain(), n = Math.max(2e-4, a);
  return r.gain.value = 1e-4, r.gain.setValueAtTime(1e-4, t), r.gain.exponentialRampToValueAtTime(n, t + o), i && r.gain.setValueAtTime(n, t + o + i), r.gain.exponentialRampToValueAtTime(1e-4, t + o + i + s), r;
}
function Ue(e, t, a, o = 1) {
  const s = e.createBiquadFilter();
  return s.type = t, s.frequency.value = a, s.Q.value = o, s;
}
function Ve(e, t, a, o, s) {
  const i = e.createOscillator();
  return i.type = t, i.frequency.setValueAtTime(a, o), i.start(o), i.stop(o + s + 0.05), i;
}
function be(...e) {
  for (let t = 0; t < e.length - 1; t++) e[t].connect(e[t + 1]);
  return e[e.length - 1];
}
function Ge(e, t, a, o, s, i, r, n, c = 4e-3) {
  const d = Ve(e, o, s, a, r);
  d.frequency.exponentialRampToValueAtTime(Math.max(20, i), a + r), be(d, He(e, a, n, c, r), t);
}
function Ae(e, t, a, o, s, i, r, n, c = 3e-3) {
  be(ia(e, a, r + c), Ue(e, o, s, i), He(e, a, n, c, r), t);
}
function cn(e, t, a, o, s) {
  const i = ia(e, a, s.dur), r = Ue(e, "bandpass", s.f, 3), n = e.createGain(), c = Ve(e, "sine", s.lfo[0], a, s.dur), d = e.createGain();
  return c.frequency.linearRampToValueAtTime(s.lfo[1], a + s.dur * 0.9), d.gain.value = 0.5, n.gain.value = 0.5, c.connect(d).connect(n.gain), be(i, r, n, He(e, a, 0.1 * o, s.dur * 0.22, s.dur * 0.73), t), Ae(e, t, a + s.snapAt, "bandpass", s.snapF, 2, 0.03, (s.snap ?? 0.08) * o), Math.max(s.dur, s.snapAt + 0.06);
}
function wt(e, t, a, o, s, i = [1, 2.4, 3.6, 5.1], r = 1.6) {
  i.forEach((n, c) => be(Ve(e, "sine", o * n, a, r), He(e, a, s / (1 + c * 0.9), 3e-3, r / (1 + c * 0.6)), t));
}
function bh(e, t, a, o, s, i) {
  const r = Ve(e, "sine", o, a, i), n = Ve(e, "sine", o * 1.4, a, i), c = e.createGain();
  c.gain.setValueAtTime(o * 1.6, a), c.gain.exponentialRampToValueAtTime(o * 0.1, a + i), n.connect(c).connect(r.frequency), be(r, He(e, a, s, 2e-3, i), t);
  for (const [d, h] of [[2.756, 0.5], [5.404, 0.3], [8.933, 0.18]]) for (const u of [1, 1.007]) be(Ve(e, "sine", o * d * u, a, i * 0.7), He(e, a, s * h * 0.5, 2e-3, i * (0.7 - d * 0.04)), t);
}
function Or(e, t) {
  const a = Math.round(t * 10), o = kd(e);
  let s = o.pluck.get(a);
  if (s) return s;
  const i = e.sampleRate, r = Math.floor(i * 1.8), n = Math.max(2, Math.round(i / t));
  s = e.createBuffer(1, r, i);
  const c = s.getChannelData(0), d = new Float32Array(n);
  let h = a * 7 + 1;
  for (let u = 0; u < n; u++)
    h = h * 16807 % 2147483647, d[u] = (h / 10737418235e-1 - 1) * 0.6;
  for (let u = 0, f = 0; u < r; u++) {
    const m = d[f], g = d[(f + 1) % n];
    d[f] = 0.996 * 0.5 * (m + g), c[u] = m, f = (f + 1) % n;
  }
  return o.pluck.set(a, s), s;
}
function _v(e, t, a, o, s, i = 2600, r = 1.6) {
  const n = e.createBufferSource();
  n.buffer = Or(e, o), n.start(a), n.stop(a + r), be(n, Ue(e, "lowpass", i, 0.7), He(e, a, s, 2e-3, r), t);
}
function Zt(e, t, a, o, s, i, r, n, c = "sawtooth") {
  const d = e.createOscillator();
  d.type = c, d.frequency.setValueAtTime(s[0][1], a);
  for (const [m, g] of s.slice(1)) d.frequency.linearRampToValueAtTime(g, a + m);
  const h = e.createOscillator(), u = e.createGain();
  h.frequency.value = r[0], u.gain.value = r[1], h.connect(u).connect(d.frequency), d.start(a), d.stop(a + o + 0.05), h.start(a), h.stop(a + o + 0.05);
  const f = He(e, a, n, Math.min(0.05, o * 0.2), o * 0.8, o * 0.1);
  for (const [m, g] of i) {
    const p = e.createGain();
    p.gain.value = g, be(d, Ue(e, "bandpass", m, 6), p, f);
  }
  f.connect(t);
}
function Vi(e) {
  const t = e.createBufferSource();
  return t.buffer = kd(e).noise, t.loop = !0, t.start(), t;
}
function Pc(e, t, a, o, s) {
  const i = 3 + s % 4, r = 2600 + s * 137 % 1600;
  for (let n = 0; n < i; n++) {
    const c = a + n * (0.07 + (s + n) % 3 * 0.02), d = r * (1 + (s * (n + 3) % 7 - 3) * 0.06), h = Ve(e, "sine", d, c, 0.07);
    h.frequency.exponentialRampToValueAtTime(d * (n % 2 ? 0.8 : 1.35), c + 0.06), be(h, He(e, c, 0.05 * o, 0.01, 0.05), t);
  }
  return i * 0.1;
}
const Ao = (e) => 440 * Math.pow(2, (e - 69) / 12), ha = {
  // interface
  "ui.click": (e, t, a, o) => (Ge(e, t, a, "sine", 700, 420, 0.05, 0.2 * o), Ae(e, t, a, "bandpass", 2400, 2, 0.025, 0.06 * o), 0.08),
  "ui.denied": (e, t, a, o) => {
    const s = Ve(e, "sine", 240, a, 0.15);
    return s.frequency.exponentialRampToValueAtTime(170, a + 0.14), be(s, Ue(e, "lowpass", 900), He(e, a, 0.16 * o, 6e-3, 0.14), t), 0.16;
  },
  "sel.villager": (e, t, a, o) => (Ge(e, t, a, "triangle", 560, 480, 0.05, 0.12 * o), Ge(e, t, a + 0.07, "triangle", 700, 600, 0.05, 0.1 * o), 0.14),
  "sel.soldier": (e, t, a, o) => (Ge(e, t, a, "sine", 180, 90, 0.12, 0.24 * o), Ae(e, t, a, "lowpass", 600, 1, 0.04, 0.1 * o), 0.14),
  "sel.building": (e, t, a, o) => (Ge(e, t, a, "sine", 300, 220, 0.08, 0.18 * o), Ge(e, t, a + 0.09, "sine", 300, 220, 0.08, 0.13 * o), 0.2),
  "order.move": (e, t, a, o) => (Ae(e, t, a, "lowpass", 500, 1, 0.05, 0.13 * o), Ae(e, t, a + 0.11, "lowpass", 450, 1, 0.05, 0.11 * o), 0.18),
  "order.work": (e, t, a, o) => (Ae(e, t, a, "bandpass", 2600, 3, 0.03, 0.12 * o), Ge(e, t, a, "sine", 1500, 1300, 0.02, 0.05 * o), 0.05),
  "order.attack": (e, t, a, o) => (Ge(e, t, a, "sine", 150, 70, 0.18, 0.28 * o), Ae(e, t, a, "lowpass", 800, 1, 0.05, 0.1 * o), 0.2),
  place: (e, t, a, o) => (Ge(e, t, a, "sine", 190, 85, 0.2, 0.3 * o), Ae(e, t, a, "lowpass", 400, 1, 0.08, 0.12 * o), 0.22),
  "place.bad": (e, t, a, o) => {
    const s = Ve(e, "triangle", 170, a, 0.17);
    return s.frequency.exponentialRampToValueAtTime(120, a + 0.16), be(s, Ue(e, "lowpass", 900), He(e, a, 0.18 * o, 5e-3, 0.16), t), 0.18;
  },
  trained: (e, t, a, o) => (wt(e, t, a, 880, 0.14 * o, [1, 1.5], 0.35), 0.4),
  built: (e, t, a, o) => (Ge(e, t, a, "sine", 180, 100, 0.14, 0.2 * o), Ge(e, t, a + 0.12, "sine", 150, 90, 0.14, 0.18 * o), wt(e, t, a + 0.26, 1046, 0.09 * o, [1, 1.5], 0.6), 0.9),
  // D43: medalhas no fim da partida (o nível mais alto ganho): sininhos subindo, mais notas no ouro
  "medalha.1": (e, t, a, o) => (wt(e, t, a, 784, 0.09 * o, [1, 2.4, 3.6], 0.8), wt(e, t, a + 0.13, 1046, 0.08 * o, [1, 2.4, 3.6], 1), 1.2),
  "medalha.2": (e, t, a, o) => ([784, 988, 1175].forEach((s, i) => wt(e, t, a + i * 0.12, s, (0.085 - i * 8e-3) * o, [1, 2.4, 3.6], 0.9 + i * 0.2)), 1.5),
  "medalha.3": (e, t, a, o) => ([1046, 1318, 1568, 2093].forEach((s, i) => wt(e, t, a + i * 0.11, s, (0.08 - i * 8e-3) * o, [1, 2.4, 3.6], 0.9 + i * 0.2)), wt(e, t, a + 0.5, 2637, 0.04 * o, [1, 2.4], 1.4), 1.9),
  // M4: o Coliseu pronto (os címbalos, a fanfarra da tuba subindo e um sino)
  maravilha: (e, t, a, o) => (zd(e, t, a, 0.7 * o), [62, 66, 69, 74].forEach((s, i) => Un(e, t, a + 0.12 + i * 0.16, 440 * 2 ** ((s - 69) / 12), i === 3 ? 0.8 : 0.14, 0.7 * o)), wt(e, t, a + 0.75, 1175, 0.05 * o, [1, 2.4, 3.6], 1.2), 2),
  // avisos
  tech: (e, t, a, o) => (wt(e, t, a, 660, 0.15 * o, [1, 2, 2.76, 4.07], 1.6), wt(e, t, a + 0.18, 990, 0.1 * o, [1, 2, 2.76], 1.2), 1.8),
  metal: (e, t, a, o) => ([880, 1108, 1320].forEach((s, i) => wt(e, t, a + i * 0.11, s, 0.09 * o, [1, 2.4, 3.6], 0.9)), 1.2),
  horn: (e, t, a, o) => {
    const s = He(e, a, 0.2 * o, 0.18, 0.4, 0.9), i = Ue(e, "lowpass", 1100, 0.7);
    for (const [r, n] of [[98, 1], [98.7, 0.8], [147, 0.45]]) {
      const c = Ve(e, "sawtooth", r, a, 1.6), d = e.createGain();
      d.gain.value = n, be(c, d, i);
    }
    return be(i, s, t), 1.6;
  },
  "drums.war": (e, t, a, o) => ([0, 0.45, 0.9, 1.2, 1.5, 1.95, 2.25, 2.55].forEach((s, i) => {
    Ge(e, t, a + s, "sine", 95, 55, 0.3, (0.12 + i * 0.025) * o), Ae(e, t, a + s, "lowpass", 300, 1, 0.05, 0.06 * o);
  }), 2.9),
  gong: (e, t, a, o) => (wt(e, t, a, 110, 0.22 * o, [1, 1.44, 2.05, 2.84, 3.82], 3), Ae(e, t, a, "lowpass", 2e3, 1, 0.05, 0.08 * o), 3),
  winter: (e, t, a, o) => {
    const s = ia(e, a, 1.8), i = Ue(e, "lowpass", 300, 0.8);
    return i.frequency.linearRampToValueAtTime(900, a + 0.8), i.frequency.linearRampToValueAtTime(300, a + 1.7), be(s, i, He(e, a, 0.1 * o, 0.5, 1.2), t), wt(e, t, a + 0.3, 520, 0.1 * o, [1, 2.4, 3.6], 2), 2.3;
  },
  spring: (e, t, a, o) => {
    for (let s = 0; s < 5; s++) Pc(e, t, a + s * 0.22, o * 1.6, 3 + s * 5);
    return 1.6;
  },
  hunger: (e, t, a, o) => (be(Ve(e, "sine", 98, a, 1.1), He(e, a, 0.1 * o, 0.1, 0.9), t), be(Ve(e, "sine", 147, a, 1.1), He(e, a, 0.06 * o, 0.1, 0.9), t), 1.1),
  soft: (e, t, a, o) => (wt(e, t, a, 784, 0.07 * o, [1, 2], 0.5), 0.5),
  fair: (e, t, a, o) => {
    [587, 740, 880, 988, 880].forEach((s, i) => Us(e, t, a + i * 0.14, s, 0.13, 0.1 * o));
    for (let s = 0; s < 4; s++) yr(e, t, a + s * 0.18, 0.5 * o);
    return 0.9;
  },
  // censo (eras romanas): moedas caindo na bolsa ("tlim-tlim") e o saquinho no fim
  coins: (e, t, a, o) => ([0, 0.08, 0.15, 0.25, 0.3, 0.41].forEach((s, i) => wt(e, t, a + s, [3e3, 3500, 3200, 3800, 3350, 4100][i], (0.09 - i * 8e-3) * o, [1, 1.47, 2.09], 0.22)), Ae(e, t, a + 0.48, "lowpass", 600, 1, 0.07, 0.1 * o), 0.75),
  // festival romano do mês: o aulo toca uma frase de dança sobre o tímpano e o chocalho
  festa: (e, t, a, o) => {
    [[69, 0, 0.11], [74, 0.12, 0.11], [76, 0.24, 0.11], [78, 0.36, 0.11], [76, 0.48, 0.11], [74, 0.6, 0.4]].forEach(([s, i, r]) => xr(e, t, a + i, 440 * Math.pow(2, (s - 69) / 12), r, 0.4 * o)), [[0, 0], [0.24, 1], [0.36, 1], [0.48, 0], [0.72, 1]].forEach(([s, i]) => xt(e, t, a + s, 110, (i ? 0.35 : 0.5) * o, i === 1));
    for (const s of [0.12, 0.36, 0.6, 0.84]) yr(e, t, a + s, 0.4 * o);
    return 1.2;
  },
  // trabalho
  "work.chop": (e, t, a, o) => (Ae(e, t, a, "bandpass", 1100, 1.5, 0.05, 0.28 * o), Ge(e, t, a, "sine", 260, 170, 0.06, 0.18 * o), 0.08),
  "work.pick": (e, t, a, o) => (wt(e, t, a, 2100, 0.1 * o, [1, 1.45], 0.09), Ae(e, t, a, "highpass", 3e3, 1, 0.015, 0.06 * o), 0.1),
  "work.pickMetal": (e, t, a, o) => (wt(e, t, a, 2600, 0.09 * o, [1, 1.5, 2.04], 0.2), Ae(e, t, a, "highpass", 3e3, 1, 0.012, 0.05 * o), 0.2),
  "work.hoe": (e, t, a, o) => (Ae(e, t, a, "lowpass", 350, 1, 0.09, 0.22 * o), Ge(e, t, a, "sine", 120, 80, 0.08, 0.12 * o), 0.1),
  "work.mallet": (e, t, a, o) => (Ge(e, t, a, "sine", 330, 240, 0.07, 0.22 * o), Ae(e, t, a, "bandpass", 900, 1.5, 0.04, 0.1 * o), 0.08),
  "work.rustle": (e, t, a, o) => {
    for (const s of [0, 0.07, 0.15]) Ae(e, t, a + s, "bandpass", 4e3, 1, 0.05, 0.06 * o);
    return 0.22;
  },
  "drop.wood": (e, t, a, o) => (Ge(e, t, a, "sine", 160, 110, 0.12, 0.2 * o), Ae(e, t, a, "lowpass", 500, 1, 0.06, 0.1 * o), 0.14),
  "drop.stone": (e, t, a, o) => {
    for (let s = 0; s < 4; s++) Ae(e, t, a + s * 0.035, "bandpass", 1500 + s * 200, 2, 0.03, 0.08 * o);
    return 0.18;
  },
  "drop.food": (e, t, a, o) => {
    for (const s of [0, 0.06]) Ae(e, t, a + s, "bandpass", 2e3, 1, 0.06, 0.07 * o);
    return 0.14;
  },
  "drop.metal": (e, t, a, o) => (wt(e, t, a, 2600, 0.07 * o, [1, 1.5], 0.15), wt(e, t, a + 0.07, 2900, 0.06 * o, [1, 1.5], 0.15), 0.25),
  "tree.fall": (e, t, a, o) => {
    const s = Ve(e, "sawtooth", 90, a, 0.45);
    return s.frequency.linearRampToValueAtTime(70, a + 0.45), be(s, Ue(e, "bandpass", 400, 4), He(e, a, 0.05 * o, 0.05, 0.4), t), Ae(e, t, a + 0.4, "lowpass", 700, 1, 0.7, 0.18 * o, 0.01), Ge(e, t, a + 0.4, "sine", 70, 45, 0.4, 0.16 * o), 1.2;
  },
  "res.crumble": (e, t, a, o) => {
    for (let s = 0; s < 5; s++) Ae(e, t, a + s * 0.09, "lowpass", 900, 1, 0.08, (0.14 - s * 0.02) * o);
    return 0.55;
  },
  puff: (e, t, a, o) => (Ae(e, t, a, "lowpass", 600, 0.7, 0.3, 0.15 * o, 0.02), Ge(e, t, a, "sine", 150, 100, 0.12, 0.05 * o), 0.34),
  "fall.animal": (e, t, a, o) => (Ge(e, t, a, "sine", 95, 50, 0.25, 0.22 * o), Ae(e, t, a + 0.05, "lowpass", 600, 0.7, 0.3, 0.12 * o, 0.02), 0.4),
  crash: (e, t, a, o) => {
    Ae(e, t, a, "lowpass", 1200, 0.8, 1.1, 0.26 * o, 0.01);
    for (const s of [0, 0.18, 0.36]) Ge(e, t, a + s, "sine", 80, 45, 0.25, 0.18 * o);
    return 1.2;
  },
  // batalha
  "hit.club": (e, t, a, o) => (Ge(e, t, a, "sine", 320, 210, 0.07, 0.26 * o), Ae(e, t, a, "bandpass", 1600, 1.5, 0.04, 0.1 * o), 0.08),
  "hit.axe": (e, t, a, o) => (Ae(e, t, a, "bandpass", 1e3, 2, 0.06, 0.26 * o), Ge(e, t, a, "sine", 240, 160, 0.06, 0.16 * o), 0.08),
  // espada: tinido de metal (pedido do dono, 20/11/2026), com o chiado da lâmina e a pancada por baixo
  "hit.sword": (e, t, a, o) => (bh(e, t, a, 1250, 0.07 * o, 0.55), Ae(e, t, a, "highpass", 4500, 0.8, 0.05, 0.09 * o), Ge(e, t, a, "sine", 260, 170, 0.05, 0.1 * o), 0.55),
  "hit.spear": (e, t, a, o) => {
    const s = ia(e, a, 0.12), i = Ue(e, "bandpass", 2200, 2);
    return i.frequency.exponentialRampToValueAtTime(900, a + 0.1), be(s, i, He(e, a, 0.12 * o, 0.01, 0.1), t), Ge(e, t, a + 0.08, "sine", 400, 300, 0.03, 0.08 * o), 0.13;
  },
  "hit.wall": (e, t, a, o) => (Ge(e, t, a, "sine", 200, 130, 0.09, 0.24 * o), Ae(e, t, a, "lowpass", 700, 1, 0.05, 0.12 * o), 0.1),
  "hit.bite": (e, t, a, o) => (Ae(e, t, a, "bandpass", 1500, 2, 0.04, 0.12 * o), Ge(e, t, a, "sine", 500, 300, 0.05, 0.08 * o), Zt(e, t, a, 0.18, [[0, 110], [0.18, 95]], [[400, 1]], [22, 8], 0.05 * o), 0.2),
  "hit.boar": (e, t, a, o) => (Zt(e, t, a, 0.1, [[0, 140], [0.1, 120]], [[500, 1], [1100, 0.4]], [30, 10], 0.1 * o), Zt(e, t, a + 0.13, 0.08, [[0, 130], [0.08, 115]], [[500, 1]], [30, 10], 0.08 * o), Ge(e, t, a, "sine", 120, 70, 0.12, 0.12 * o), 0.25),
  "hit.aurochs": (e, t, a, o) => (Ge(e, t, a, "sine", 100, 55, 0.2, 0.2 * o), Ae(e, t, a, "bandpass", 700, 1.5, 0.12, 0.08 * o), 0.22),
  throw: (e, t, a, o) => {
    const s = ia(e, a, 0.36), i = Ue(e, "bandpass", 500, 1.2);
    return i.frequency.exponentialRampToValueAtTime(1600, a + 0.15), i.frequency.exponentialRampToValueAtTime(700, a + 0.34), be(s, i, He(e, a, 0.1 * o, 0.08, 0.26), t), 0.36;
  },
  // arco, torre e funda soam parecidos (pedido do dono, 20/11/2026): o mesmo zunido, com o estalo da soltura
  bow: (e, t, a, o) => cn(e, t, a, o, { dur: 0.3, f: 1800, lfo: [16, 24], snapAt: 0, snapF: 2900, snap: 0.1 }),
  // a corda estala primeiro, depois a flecha zune
  tower: (e, t, a, o) => cn(e, t, a, o, { dur: 0.34, f: 1500, lfo: [13, 20], snapAt: 0, snapF: 2300, snap: 0.1 }),
  // como o arco, um pouco mais grave
  sling: (e, t, a, o) => cn(e, t, a, o, { dur: 0.45, f: 1400, lfo: [10, 18], snapAt: 0.42, snapF: 2500 }),
  // gira (o zunido tremula) e solta a pedra no fim
  // escorpião (virote grosso): o zunido do arco, mais grave, com o "toc" da madeira do braço batendo
  scorpio: (e, t, a, o) => (Ge(e, t, a, "sine", 260, 140, 0.08, 0.05 * o), cn(e, t, a, o, { dur: 0.42, f: 1e3, lfo: [9, 15], snapAt: 0, snapF: 1700, snap: 0.1 })),
  // balista (pedra grande): "tum" de madeira dos braços batendo na trave e o zunido grave da pedra saindo
  ballista: (e, t, a, o) => {
    Ge(e, t, a, "sine", 150, 70, 0.24, 0.3 * o), Ae(e, t, a, "bandpass", 650, 1.5, 0.06, 0.12 * o);
    const s = ia(e, a + 0.04, 0.6), i = Ue(e, "bandpass", 350, 2);
    return i.frequency.setValueAtTime(350, a + 0.04), i.frequency.exponentialRampToValueAtTime(700, a + 0.3), i.frequency.exponentialRampToValueAtTime(400, a + 0.64), be(s, i, He(e, a + 0.04, 0.08 * o, 0.14, 0.46), t), 0.7;
  },
  "arrow.hit": (e, t, a, o) => (Ge(e, t, a, "sine", 420, 260, 0.04, 0.16 * o), Ae(e, t, a, "bandpass", 2200, 2, 0.03, 0.08 * o), 0.06),
  "spear.hit": (e, t, a, o) => (Ge(e, t, a, "sine", 300, 180, 0.06, 0.2 * o), Ae(e, t, a, "bandpass", 1500, 2, 0.04, 0.08 * o), 0.08),
  "stone.hit": (e, t, a, o) => (Ae(e, t, a, "bandpass", 2600, 4, 0.03, 0.16 * o), Ge(e, t, a, "sine", 950, 800, 0.02, 0.06 * o), 0.05),
  "ram.boom": (e, t, a, o) => (Ge(e, t, a, "sine", 72, 42, 0.55, 0.42 * o), Ae(e, t, a, "lowpass", 350, 1, 0.4, 0.24 * o), Ae(e, t, a + 0.02, "bandpass", 900, 2, 0.08, 0.08 * o), 0.6),
  "ram.creak": (e, t, a, o) => {
    const s = Ve(e, "sawtooth", 140, a, 0.3);
    return s.frequency.linearRampToValueAtTime(120, a + 0.3), be(s, Ue(e, "bandpass", 600, 5), He(e, a, 0.03 * o, 0.05, 0.25), t), 0.3;
  },
  // animais
  "animal.sheep": (e, t, a, o) => (Zt(e, t, a, 0.7, [[0, 330], [0.6, 300]], [[800, 1], [1800, 0.5], [2600, 0.2]], [7, 18], 0.07 * o), 0.7),
  "animal.horse": (e, t, a, o) => (Zt(e, t, a, 0.9, [[0, 500], [0.15, 900], [0.5, 700], [0.9, 450]], [[1e3, 1], [2200, 0.4]], [9, 40], 0.05 * o), 0.9),
  "animal.dog": (e, t, a, o) => {
    for (const s of [0, 0.16]) Zt(e, t, a + s, 0.1, [[0, 420], [0.09, 300]], [[900, 1], [1700, 0.5]], [0, 0], 0.08 * o);
    return 0.28;
  },
  "animal.wolf": (e, t, a, o) => (Zt(e, t, a, 0.45, [[0, 95], [0.45, 90]], [[350, 1]], [22, 6], 0.06 * o), 0.45),
  "animal.howl": (e, t, a, o) => {
    for (const [s, i] of [[0, 1], [0.28, 0.3]]) {
      const r = Ve(e, "sine", 420, a + s, 1.6);
      r.frequency.linearRampToValueAtTime(620, a + s + 0.6), r.frequency.linearRampToValueAtTime(540, a + s + 1.5), be(r, Ue(e, "lowpass", 1200), He(e, a + s, 0.05 * o * i, 0.25, 1.2, 0.1), t);
    }
    return 1.9;
  },
  "animal.boar": (e, t, a, o) => (Zt(e, t, a, 0.12, [[0, 125], [0.12, 110]], [[500, 1]], [28, 10], 0.07 * o), Zt(e, t, a + 0.16, 0.1, [[0, 120], [0.1, 105]], [[500, 1]], [28, 10], 0.06 * o), 0.28),
  "animal.aurochs": (e, t, a, o) => (Zt(e, t, a, 1, [[0, 120], [1, 100]], [[350, 1], [800, 0.4]], [4, 3], 0.07 * o), 1),
  "animal.deer": (e, t, a, o) => (Ae(e, t, a, "bandpass", 1200, 2, 0.12, 0.07 * o), Ae(e, t, a + 0.05, "bandpass", 600, 2, 0.1, 0.05 * o), 0.17),
  "animal.crow": (e, t, a, o) => {
    for (const s of [0, 0.3]) Zt(e, t, a + s, 0.18, [[0, 620], [0.18, 520]], [[1300, 1], [2600, 0.4]], [0, 0], 0.04 * o);
    return 0.5;
  },
  "animal.hooves": (e, t, a, o) => {
    for (const s of [0, 0.07, 0.2, 0.27])
      Ge(e, t, a + s, "sine", 180, 120, 0.04, 0.1 * o), Ae(e, t, a + s, "lowpass", 900, 1, 0.02, 0.05 * o);
    return 0.32;
  },
  bird: (e, t, a, o) => Pc(e, t, a, o, 1 + Math.floor(a * 977 % 97)),
  // D47, os bichos do Nilo (sem susto: nada de rugido)
  // gazela: dois bufos curtos pelo nariz, o aviso que a manada dá quando vê alguém
  "animal.gazela": (e, t, a, o) => {
    for (const [s, i] of [[0, 1700], [0.2, 1500]])
      Ae(e, t, a + s, "bandpass", i, 1.4, 0.08, 0.07 * o, 8e-3), Zt(e, t, a + s, 0.07, [[0, 560], [0.07, 470]], [[1300, 1]], [0, 0], 0.025 * o);
    return 0.3;
  },
  // crocodilo: o ronco grave e comprido que ele faz na água (baixinho)
  "animal.crocodilo": (e, t, a, o) => (Zt(e, t, a, 0.85, [[0, 64], [0.5, 58], [0.85, 52]], [[230, 1], [480, 0.35]], [11, 4], 0.07 * o), Ae(e, t, a + 0.05, "lowpass", 280, 0.8, 0.7, 0.04 * o, 0.2), 0.9),
  // hipopótamo: a "risada": um bufo e uns roncos graves, cada vez mais rápidos (huh… huh-huh-huh)
  "animal.hipopotamo": (e, t, a, o) => (Ae(e, t, a, "lowpass", 600, 0.8, 0.22, 0.06 * o, 0.02), [0.28, 0.58, 0.8, 0.96, 1.08].forEach((s, i) => Zt(e, t, a + s, 0.15, [[0, 150 - i * 6], [0.15, 118 - i * 6]], [[420, 1], [900, 0.35]], [0, 0], (0.075 - i * 8e-3) * o)), 1.25),
  // rã (o ambiente perto da água, no Nilo): "croc-croc"
  "animal.ra": (e, t, a, o) => {
    for (const s of [0, 0.17]) Zt(e, t, a + s, 0.1, [[0, 260], [0.1, 230]], [[700, 1], [1500, 0.5]], [38, 30], 0.05 * o, "square");
    return 0.28;
  },
  // D46, os avisos do Egito: a festa do mês (a flauta, as palmas, o sistro e o tambor), a pirâmide pronta (as duas
  // trombetas, como as de Tutancâmon, e o sistro) e o ataque (o toque de guerra da trombeta)
  "festa.eg": (e, t, a, o) => {
    [[74, 0, 0.11], [76, 0.12, 0.11], [77, 0.24, 0.11], [79, 0.36, 0.11], [77, 0.48, 0.11], [74, 0.6, 0.4]].forEach(([s, i, r]) => Us(e, t, a + i, Ao(s), r, 0.65 * o));
    for (const s of [0, 0.24, 0.48, 0.72]) Vn(e, t, a + s, 0.28 * o);
    for (const s of [0.12, 0.36, 0.6, 0.84]) Mi(e, t, a + s, 0.45 * o);
    return xt(e, t, a, 110, 0.42 * o), xt(e, t, a + 0.48, 110, 0.38 * o), 1.2;
  },
  "maravilha.eg": (e, t, a, o) => {
    for (const s of [0, 0.1, 0.2]) Mi(e, t, a + s, 0.8 * o);
    return [[57, 0.15, 0.25, 1], [62, 0.45, 0.25, 1], [69, 0.75, 0.9, 0.8], [62, 0.75, 0.9, 0.6]].forEach(([s, i, r, n]) => Kn(e, t, a + i, Ao(s), r, 0.7 * n * o)), [50, 57, 62, 66].forEach((s, i) => Wn(e, t, a + 0.75 + i * 0.05, Ao(s), 0.9 * o)), 2;
  },
  "horn.eg": (e, t, a, o) => ([[57, 0, 0.3], [62, 0.38, 0.3], [57, 0.76, 0.75]].forEach(([s, i, r]) => Kn(e, t, a + i, Ao(s), r, 1.2 * o)), 1.6),
  // D47, a cheia do Nilo (no lugar do inverno): a água subindo (um "vuuum" de onda grave) e o sino
  cheia: (e, t, a, o) => {
    const s = ia(e, a, 2), i = Ue(e, "lowpass", 220, 0.9);
    return i.frequency.linearRampToValueAtTime(650, a + 1.1), i.frequency.linearRampToValueAtTime(260, a + 1.9), be(s, i, He(e, a, 0.12 * o, 0.7, 1.2), t), wt(e, t, a + 0.4, 440, 0.1 * o, [1, 2.4, 3.6], 2), 2.4;
  },
  // D50, os avisos da Grécia (docs/20-estudo-grecia.md, seção 10): o ataque (a salpinx, a trombeta reta de bronze, chamando em
  // duas notas, Ré e Lá), a festa do mês (a lira dançando no ritmo de 5 dos hinos de Delfos, com os crótalos e o tímpano) e o
  // Partenon pronto (a cítara e duas salpinx, no toque de largada dos Jogos)
  "horn.gr": (e, t, a, o) => ([[62, 0, 0.22], [69, 0.3, 0.22], [62, 0.6, 0.22], [69, 0.9, 0.62]].forEach(([s, i, r]) => kr(e, t, a + i, Ao(s), r, 1.05 * o)), 1.6),
  "festa.gr": (e, t, a, o) => {
    [[74, 0], [76, 0.2], [78, 0.3], [76, 0.5], [74, 0.7], [71, 0.8], [74, 1]].forEach(([s, i]) => Td(e, t, a + i, Ao(s), 1.2 * o));
    for (const s of [0, 0.2, 0.3, 0.5, 0.7, 0.8]) Mr(e, t, a + s, 0.5 * o);
    for (const [s, i] of [[0, 0.45], [0.5, 0.38], [1, 0.45]]) xt(e, t, a + s, 110, i * o);
    return 1.4;
  },
  "maravilha.gr": (e, t, a, o) => {
    [50, 57, 62, 66, 69].forEach((s, i) => fo(e, t, a + i * 0.05, Ao(s), 0.75 * o)), [[69, 0.3, 0.2, 1], [69, 0.55, 0.2, 1], [74, 0.8, 1, 0.9], [62, 0.3, 0.2, 0.6], [62, 0.55, 0.2, 0.6], [69, 0.8, 1, 0.6]].forEach(([s, i, r, n]) => kr(e, t, a + i, Ao(s), r, 0.5 * n * o)), [50, 57, 62, 66].forEach((s, i) => fo(e, t, a + 0.8 + i * 0.04, Ao(s), 0.7 * o));
    for (const s of [0.8, 0.9, 1]) Mr(e, t, a + s, 0.35 * o);
    return 2;
  },
  // D50, a falange fechando os escudos (pronto para quando a falange existir): um "tum" de escudos de bronze, três quase juntos
  falange: (e, t, a, o) => {
    for (const [s, i] of [[0, 1], [0.05, 0.7], [0.1, 0.5]])
      Ge(e, t, a + s, "sine", 150, 85, 0.18, 0.2 * o * i), bh(e, t, a + s, 360 + s * 500, 0.02 * o * i, 0.35);
    return Ae(e, t, a, "lowpass", 900, 0.8, 0.08, 0.08 * o), 0.5;
  },
  // D51, a Ática (sem susto: nada de grito). A cabra-selvagem: o "méé" tremido, mais agudo e mais "nasal" que o da ovelha
  "animal.cabra": (e, t, a, o) => (Zt(e, t, a, 0.55, [[0, 430], [0.08, 470], [0.55, 400]], [[950, 1], [2100, 0.55], [3100, 0.2]], [12, 30], 0.07 * o), 0.55),
  // a gaivota (o ambiente perto do mar): "quiá, quiá-quiá", longe e baixinho
  "animal.gaivota": (e, t, a, o) => ([[0, 0.28, 1], [0.4, 0.18, 0.8], [0.64, 0.18, 0.65]].forEach(([s, i, r]) => Zt(e, t, a + s, i, [[0, 1100], [0.05, 1450], [i, 980]], [[1500, 1], [3e3, 0.35]], [0, 0], 0.035 * o * r)), 0.9),
  // uma onda do mar: a água chegando (o ronco grave cresce e o filtro abre), a quebra (o chiado da espuma) e a volta pela areia
  "mar.onda": (e, t, a, o) => {
    const s = ia(e, a, 3.2), i = Ue(e, "lowpass", 250, 0.7);
    i.frequency.setValueAtTime(250, a), i.frequency.exponentialRampToValueAtTime(900, a + 1.1), i.frequency.exponentialRampToValueAtTime(300, a + 3), be(s, i, He(e, a, 0.12 * o, 1, 2), t);
    const r = ia(e, a + 0.9, 3), n = Ue(e, "bandpass", 2500, 0.8);
    return n.frequency.setValueAtTime(2500, a + 0.9), n.frequency.exponentialRampToValueAtTime(4200, a + 3.6), be(r, n, He(e, a + 0.9, 0.06 * o, 0.25, 2.6), t), 3.8;
  }
}, Dv = {
  "order.move": 5,
  "order.work": 3.5,
  "work.rustle": 3,
  "drop.stone": 5,
  "drop.food": 4,
  sling: 4,
  "ram.creak": 5,
  throw: 2.5,
  "stone.hit": 2,
  "res.crumble": 2,
  "hit.spear": 1.5,
  "hit.bite": 1.5,
  bow: 4,
  tower: 4,
  scorpio: 1.8,
  "animal.dog": 3.5,
  "animal.wolf": 4,
  "animal.boar": 5,
  "animal.deer": 5,
  "animal.crow": 3,
  "animal.sheep": 2.5,
  "animal.horse": 2,
  "animal.aurochs": 2,
  horn: 0.7,
  gong: 0.7,
  "ram.boom": 0.8,
  "animal.gazela": 4,
  "animal.crocodilo": 2.5,
  "animal.hipopotamo": 2.5,
  "animal.ra": 3,
  "animal.cabra": 1.4,
  "animal.gaivota": 1.6,
  "mar.onda": 2.8
  // D51
};
for (const [e, t] of Object.entries(Dv)) {
  const a = ha[e];
  ha[e] = (o, s, i, r) => a(o, s, i, r * t);
}
function Da(e, t, a, o, s) {
  Ge(e, t, a, "sine", o * 1.6, o, 0.4, 0.22 * s), Ae(e, t, a, "lowpass", 400, 1, 0.05, 0.08 * s);
}
function Us(e, t, a, o, s, i, r = 0.22) {
  const n = He(e, a, 0.13 * i, 0.05, 0.14, Math.max(0, s - 0.08)), c = Ve(e, "sine", o, a, s + 0.3), d = Ve(e, "triangle", o * 2, a, s + 0.3), h = e.createGain();
  h.gain.value = r;
  const u = Ve(e, "sine", 5, a, s + 0.3), f = e.createGain();
  f.gain.setValueAtTime(0, a), f.gain.linearRampToValueAtTime(o * 6e-3, a + 0.2), u.connect(f), f.connect(c.frequency), f.connect(d.frequency), be(c, n), be(d, h, n), n.connect(t), be(ia(e, a, s + 0.1), Ue(e, "bandpass", o * 2, 8), He(e, a, 0.02 * i, 0.03, 0.1, Math.max(0, s - 0.05)), t);
}
function Lv(e, t, a, o, s, i) {
  Us(e, t, a, o, s, i * 0.9, 0.05);
}
function Gv(e, t, a, o, s) {
  _v(e, t, a, o, 0.2 * s);
}
function jv(e, t, a, o, s) {
  be(Ve(e, "sine", o, a, 0.4), He(e, a, 0.12 * s, 2e-3, 0.35), t), be(Ve(e, "sine", o * 2.92, a, 0.2), He(e, a, 0.04 * s, 2e-3, 0.15), t), Ae(e, t, a, "bandpass", 3e3, 3, 0.01, 0.03 * s);
}
function kn(e, t, a, o, s) {
  wt(e, t, a, o, 0.08 * s, [1, 2.4, 3.6, 5.1], 2);
}
function Ec(e, t, a, o, s, i) {
  const r = Ue(e, "lowpass", o * 3, 0.8);
  r.frequency.linearRampToValueAtTime(o * 6, a + 0.15), r.frequency.linearRampToValueAtTime(o * 4, a + s);
  for (const n of [1, 1.004]) be(Ve(e, "sawtooth", o * n, a, s + 0.3), r);
  be(r, He(e, a, 0.07 * i, 0.08, 0.2, Math.max(0, s - 0.1)), t);
}
function Hv(e, t, a, o, s, i) {
  const r = Ue(e, "lowpass", 420, 0.7), n = e.createGain();
  n.gain.value = 1e-4, n.gain.setValueAtTime(1e-4, a), n.gain.linearRampToValueAtTime(0.05 * i, a + 1.5), n.gain.setValueAtTime(0.05 * i, a + Math.max(1.5, s - 1.5)), n.gain.linearRampToValueAtTime(1e-4, a + s);
  for (const c of [1, 1.5]) be(Ve(e, "sawtooth", o * c, a, s), r);
  be(r, n, t);
}
function yr(e, t, a, o) {
  Ae(e, t, a, "highpass", 5e3, 1, 0.06, 0.05 * o, 5e-3);
}
function kf(e, t, a, o, s) {
  const i = [Ve(e, "sawtooth", t, a, o), Ve(e, "square", t, a, o)], r = e.createGain();
  r.gain.value = 0.35;
  const n = Ue(e, "lowpass", Math.min(3e3, s), 0.5), c = Ue(e, "peaking", 1200, 1.2);
  return c.gain.value = 6, i[0].connect(n), be(i[1], r, n), n.connect(c), { o: i, out: c };
}
function xr(e, t, a, o, s, i) {
  const r = kf(e, o, a, s + 0.3, o * 6), n = Ve(e, "sine", 5.5, a, s + 0.3), c = e.createGain();
  for (const d of r.o)
    d.frequency.setValueAtTime(o * 0.97, a), d.frequency.exponentialRampToValueAtTime(o, a + 0.05);
  c.gain.setValueAtTime(0, a), c.gain.linearRampToValueAtTime(o * 5e-3, a + 0.4), n.connect(c);
  for (const d of r.o) c.connect(d.frequency);
  be(r.out, He(e, a, 0.085 * i, 0.03, 0.12, Math.max(0, s - 0.05)), t), be(ia(e, a, 0.1), Ue(e, "bandpass", Math.min(4e3, o * 4), 3), He(e, a, 0.012 * i, 8e-3, 0.07), t);
}
function Af(e, t, a, o, s, i) {
  const r = kf(e, o, a, s, o * 4), n = e.createGain(), c = Math.min(0.6, s / 3);
  n.gain.value = 1e-4, n.gain.setValueAtTime(1e-4, a), n.gain.linearRampToValueAtTime(0.035 * i, a + c), n.gain.setValueAtTime(0.035 * i, a + s - c), n.gain.linearRampToValueAtTime(1e-4, a + s), be(r.out, n, t);
}
function Go(e, t, a, o) {
  const s = e.createGain(), i = Math.max(2e-4, a);
  return s.gain.value = 1e-4, s.gain.setValueAtTime(1e-4, t), s.gain.exponentialRampToValueAtTime(i, t + 3e-3), s.gain.exponentialRampToValueAtTime(i * 0.3, t + o * 0.4), s.gain.exponentialRampToValueAtTime(1e-4, t + o), s;
}
function fo(e, t, a, o, s) {
  const i = e.createBufferSource();
  i.buffer = Or(e, o), i.start(a), i.stop(a + 1.8), be(i, Ue(e, "lowpass", 1900, 0.7), Go(e, a, 0.1 * s, 1.78), t), be(Ve(e, "sine", o, a, 1.6), Go(e, a, 0.06 * s, 1.6), t), be(Ve(e, "sine", o * 2, a, 0.9), Go(e, a, 0.02 * s, 0.9), t);
}
function xt(e, t, a, o, s, i = !1) {
  if (i) {
    Ae(e, t, a, "bandpass", 2200, 1.2, 0.045, 0.2 * s), Ge(e, t, a, "sine", o * 4, o * 3.2, 0.06, 0.1 * s);
    return;
  }
  Ge(e, t, a, "sine", o * 1.5, o, 0.28, 0.24 * s), Ae(e, t, a, "bandpass", 700, 0.8, 0.07, 0.08 * s);
}
function Ad(e, t, a, o, s, i, r) {
  const n = Ue(e, "lowpass", r.lo, 0.9);
  n.frequency.setValueAtTime(r.lo, a), n.frequency.exponentialRampToValueAtTime(r.hi, a + r.a), n.frequency.exponentialRampToValueAtTime(r.rest, a + r.a + Math.min(0.5, s));
  for (const c of [1, r.det]) {
    const d = Ve(e, "sawtooth", o * c * r.scoop, a, s + 0.35);
    d.frequency.exponentialRampToValueAtTime(o * c, a + 0.05), d.connect(n);
  }
  be(n, He(e, a, i, r.a, 0.18, Math.max(0, s - r.a)), t);
}
function Un(e, t, a, o, s, i) {
  Ad(e, t, a, o, s, 0.115 * i, { lo: o * 1.5, hi: Math.min(3600, o * 7), rest: Math.min(2400, o * 4), a: 0.03, det: 1.003, scoop: 0.985 });
}
function An(e, t, a, o, s, i) {
  const r = Math.max(500, Math.min(1600, o * 4));
  Ad(e, t, a, o, s, 0.13 * i, { lo: r * 0.45, hi: r, rest: r * 0.8, a: 0.09, det: 0.997, scoop: 0.99 });
}
function nr(e, t, a, o, s) {
  Ge(e, t, a, "triangle", o * 1.6, o, 0.12, 0.24 * s), Ae(e, t, a, "bandpass", 1900, 0.9, 0.1, 0.18 * s, 2e-3);
}
function zf(e, t, a, o, s, i) {
  const r = e.createGain(), n = Math.min(0.08, s / 4), c = 0.045 * i;
  r.gain.value = 1e-4, r.gain.setValueAtTime(1e-4, a), r.gain.linearRampToValueAtTime(c, a + n), r.gain.setValueAtTime(c, a + Math.max(n, s - 0.12)), r.gain.linearRampToValueAtTime(1e-4, a + s + 0.15);
  const d = Ue(e, "lowpass", Math.min(4800, o * 6), 0.7), h = e.createGain(), u = e.createGain(), f = Ve(e, "sine", 4.2, a, s + 0.2);
  h.gain.value = 0.85, u.gain.value = 0.15, f.connect(u).connect(h.gain);
  for (const [m, g, p] of [[1, 1, "triangle"], [2, 0.16, "square"], [3, 0.22, "triangle"], [4, 0.1, "sine"]]) {
    const v = e.createGain();
    v.gain.value = g, be(Ve(e, p, o * m, a, s + 0.2), v, d);
  }
  be(d, h, r, t), be(ia(e, a, 0.08), Ue(e, "bandpass", Math.min(5e3, o * 4), 2), He(e, a, 8e-3 * i, 0.01, 0.06), t);
}
function zd(e, t, a, o) {
  Ae(e, t, a, "highpass", 6500, 0.7, 1.1, 0.035 * o, 2e-3), Ae(e, t, a, "bandpass", 3600, 1.4, 0.45, 0.04 * o, 2e-3), wt(e, t, a, 1180, 0.02 * o, [1, 1.47, 2.09, 2.56], 0.9);
}
function wc(e, t, a, o, s, i) {
  const r = e.createGain(), n = Math.min(0.35, s / 3), c = 0.05 * i;
  r.gain.value = 1e-4, r.gain.setValueAtTime(1e-4, a), r.gain.linearRampToValueAtTime(c, a + n), r.gain.setValueAtTime(c, a + Math.max(n, s - 0.2)), r.gain.linearRampToValueAtTime(1e-4, a + s + 0.3);
  const d = Ve(e, "sine", 5.2, a, s + 0.4), h = e.createGain(), u = e.createGain();
  h.gain.value = o * 6e-3, d.connect(h), u.gain.value = 0.6;
  for (const f of [0.996, 1, 1.004]) {
    const m = Ve(e, "sawtooth", o * f, a, s + 0.4);
    h.connect(m.frequency), m.connect(u);
  }
  for (const [f, m] of [[700, 1], [1150, 0.55], [2600, 0.18]]) {
    const g = e.createGain();
    g.gain.value = m, be(u, Ue(e, "bandpass", f, 5), g, r);
  }
  r.connect(t);
}
function Wn(e, t, a, o, s) {
  const i = e.createBufferSource();
  i.buffer = Or(e, o), i.start(a), i.stop(a + 1.9), be(i, Ue(e, "lowpass", 1300, 0.6), Go(e, a, 0.1 * s, 1.88), t), be(Ve(e, "sine", o, a, 1.8), Go(e, a, 0.055 * s, 1.8), t);
}
function Uv(e, t, a, o, s) {
  const i = e.createBufferSource();
  i.buffer = Or(e, o), i.start(a), i.stop(a + 0.9);
  const r = Ue(e, "peaking", 1400, 2);
  r.gain.value = 8, be(i, Ue(e, "highpass", 180, 0.7), r, Go(e, a, 0.1 * s, 0.85), t);
}
function Tf(e, t, a, o, s, i) {
  const r = Ue(e, "lowpass", Math.min(3200, o * 5), 0.6);
  for (const n of [1, 1.006]) {
    const c = Ve(e, "square", o * n, a, s + 0.25);
    c.frequency.setValueAtTime(o * n * 0.98, a), c.frequency.exponentialRampToValueAtTime(o * n, a + 0.04), c.connect(r);
  }
  be(r, He(e, a, 0.055 * i, 0.03, 0.1, Math.max(0, s - 0.05)), t), be(ia(e, a, 0.08), Ue(e, "bandpass", Math.min(4e3, o * 3), 3), He(e, a, 0.01 * i, 6e-3, 0.06), t);
}
function Mi(e, t, a, o) {
  for (const [s, i] of [[0, 1], [0.04, 0.65], [0.08, 0.4]])
    Ae(e, t, a + s, "highpass", 6e3, 0.8, 0.05, 0.03 * o * i, 2e-3), wt(e, t, a + s, 3300 + s * 3e3, 0.012 * o * i, [1, 1.53, 2.31], 0.16);
}
function Vn(e, t, a, o) {
  Ae(e, t, a, "bandpass", 1300, 1.2, 0.04, 0.16 * o, 1e-3), Ae(e, t, a + 8e-3, "bandpass", 2400, 1.5, 0.03, 0.08 * o, 1e-3);
}
function Kn(e, t, a, o, s, i) {
  const r = Ue(e, "peaking", 1600, 1.4);
  r.gain.value = 9, r.connect(t), Ad(e, r, a, o, s, 0.07 * i, { lo: o * 2, hi: Math.min(4200, o * 9), rest: Math.min(3e3, o * 6), a: 0.025, det: 1.006, scoop: 0.97 });
}
function Td(e, t, a, o, s) {
  const i = e.createBufferSource();
  i.buffer = Or(e, o), i.start(a), i.stop(a + 1.3), be(i, Ue(e, "lowpass", 3200, 0.7), Go(e, a, 0.09 * s, 1.25), t), be(Ve(e, "sine", o, a, 1.1), Go(e, a, 0.035 * s, 1.1), t), be(Ve(e, "sine", o * 2, a, 0.7), Go(e, a, 0.02 * s, 0.7), t);
}
function Cf(e, t, a, o, s, i) {
  const r = He(e, a, 0.12 * i, 0.04, 0.12, Math.max(0, s - 0.06)), n = e.createGain();
  n.gain.value = 0.12;
  const c = Ve(e, "sine", o * 0.985, a, s + 0.3), d = Ve(e, "sine", o * 3 * 0.985, a, s + 0.3);
  c.frequency.exponentialRampToValueAtTime(o, a + 0.06), d.frequency.exponentialRampToValueAtTime(o * 3, a + 0.06), be(c, r), be(d, n, r), r.connect(t), be(ia(e, a, s + 0.1), Ue(e, "bandpass", Math.min(5e3, o * 2), 4), He(e, a, 0.03 * i, 0.02, 0.1, Math.max(0, s - 0.05)), t), be(ia(e, a, 0.08), Ue(e, "bandpass", Math.min(6e3, o * 3), 2), He(e, a, 0.025 * i, 8e-3, 0.06), t);
}
function Mr(e, t, a, o) {
  for (const [s, i] of [[0, 0.7], [0.028, 1]])
    Ae(e, t, a + s, "bandpass", 2700, 3.5, 0.025, 0.14 * o * i, 1e-3), Ge(e, t, a + s, "sine", 1900, 1500, 0.035, 0.05 * o * i, 1e-3);
}
function kr(e, t, a, o, s, i) {
  const r = Ue(e, "lowpass", o * 2, 0.9), n = Ue(e, "peaking", 2300, 1.1);
  n.gain.value = 6, r.frequency.setValueAtTime(o * 2, a), r.frequency.exponentialRampToValueAtTime(Math.min(5200, o * 11), a + 0.06), r.frequency.exponentialRampToValueAtTime(Math.min(3800, o * 7), a + 0.06 + Math.min(0.5, s));
  const c = Ve(e, "sine", 5.2, a, s + 0.35), d = e.createGain();
  d.gain.value = 0, d.gain.setValueAtTime(0, a), d.gain.linearRampToValueAtTime(s > 0.4 ? o * 7e-3 : 0, a + Math.min(s, 0.5)), c.connect(d);
  for (const h of [1, 1.002]) {
    const u = Ve(e, "sawtooth", o * h * 0.97, a, s + 0.35);
    u.frequency.exponentialRampToValueAtTime(o * h, a + 0.04), d.connect(u.frequency), u.connect(r);
  }
  be(r, n, He(e, a, 0.08 * i, 0.03, 0.16, Math.max(0, s - 0.03)), t), be(ia(e, a, 0.06), Ue(e, "bandpass", 1800, 2), He(e, a, 0.012 * i, 5e-3, 0.05), t);
}
const fe = (e) => 440 * Math.pow(2, (e - 69) / 12);
function $f(e, t, a, o, s) {
  const i = fe(o.m), r = o.d * s;
  switch (o.i) {
    case "drum":
      Da(e, t, a, i, o.v);
      break;
    case "drumHi":
      Da(e, t, a, i * 1.8, o.v * 0.8);
      break;
    case "flute":
      Us(e, t, a, i, r, o.v);
      break;
    case "ocarina":
      Lv(e, t, a, i, r, o.v);
      break;
    case "lyre":
      Gv(e, t, a, i, o.v);
      break;
    case "stones":
      jv(e, t, a, i, o.v);
      break;
    case "bells":
      kn(e, t, a, i, o.v);
      break;
    case "horn":
      Ec(e, t, a, i, r, o.v);
      break;
    case "drone":
      Hv(e, t, a, i, r, o.v);
      break;
    case "shaker":
      yr(e, t, a, o.v);
      break;
    case "aulos":
      xr(e, t, a, i, r, o.v);
      break;
    case "aulosHeld":
      Af(e, t, a, i, r, o.v);
      break;
    case "kithara":
      fo(e, t, a, i, o.v);
      break;
    case "tymp":
      xt(e, t, a, i, o.v);
      break;
    case "tympRim":
      xt(e, t, a, i, o.v, !0);
      break;
    case "tuba":
      Un(e, t, a, i, r, o.v);
      break;
    case "cornu":
      An(e, t, a, i, r, o.v);
      break;
    case "march":
      nr(e, t, a, i, o.v);
      break;
    case "hydraulis":
      zf(e, t, a, i, r, o.v);
      break;
    case "cymbal":
      zd(e, t, a, o.v);
      break;
    case "choir":
      wc(e, t, a, i, r, o.v);
      break;
    case "harpa":
      Wn(e, t, a, i, o.v);
      break;
    case "alaude":
      Uv(e, t, a, i, o.v);
      break;
    case "memet":
      Tf(e, t, a, i, r, o.v);
      break;
    case "sistro":
      Mi(e, t, a, o.v);
      break;
    case "palmas":
      Vn(e, t, a, o.v);
      break;
    case "trombeta":
      Kn(e, t, a, i, r, o.v);
      break;
    case "lira":
      Td(e, t, a, i, o.v);
      break;
    case "siringe":
      Cf(e, t, a, i, r, o.v);
      break;
    case "crotalos":
      Mr(e, t, a, o.v);
      break;
    case "salpinx":
      kr(e, t, a, i, r, o.v);
      break;
  }
}
const Ws = 62, Ic = [[[0, 2], [3, 1], [5, 1]], [[7, 3], [5, 1]], [[3, 1], [5, 1], [7, 1], [10, 1]], [[12, 4]], [[10, 2], [7, 1], [5, 1]], [[3, 2], [5, 2]], [[7, 1], [5, 1], [3, 1], [2, 1]], [[0, 4]]], Wv = [...Ic.slice(0, 3), [[12, 2], [10, 1], [12, 1]], ...Ic.slice(4, 7), [[0, 2], [-5, 1], [0, 1]]], Vv = [[[7, 1], [10, 1], [12, 2]], [[14, 2], [12, 2]], [[10, 1], [12, 1], [14, 1], [15, 1]], [[17, 3], [15, 1]], [[14, 2], [12, 1], [10, 1]], [[12, 2], [7, 2]], [[10, 1], [9, 1], [7, 1], [5, 1]], [[7, 4]]], oi = [[0, 7, 12, 15], [0, 7, 12, 15], [-2, 5, 10, 14], [-2, 5, 10, 14], [0, 7, 12, 15], [7, 14, 19, 22], [-2, 5, 10, 14], [0, 7, 12, 15]];
function Oc() {
  const e = [];
  let t = 0;
  const a = (o, s, i) => o.forEach((r, n) => {
    let c = 0;
    for (const [d, h] of r)
      e.push({ b: (t + n) * 4 + c, i: s, m: Ws + d, d: h, v: i }), c += h;
  });
  for (let o = 0; o < 4; o++, t += 8) {
    a(o === 2 ? Vv : o === 1 ? Wv : Ic, "flute", 1);
    for (let s = 0; s < 8; s++) {
      const i = (t + s) * 4;
      if (e.push({ b: i, i: "drum", m: 38, d: 1, v: 0.9 }, { b: i + 2, i: "drum", m: 43, d: 1, v: 0.6 }), o >= 2) {
        e.push({ b: i + 3.5, i: "drumHi", m: 43, d: 1, v: 0.4 });
        for (let r = 0; r < 4; r++) e.push({ b: i + r + 0.5, i: "shaker", m: 0, d: 0.5, v: 0.7 });
      }
      o >= 1 && oi[s].concat([oi[s][2], oi[s][1], oi[s][2], oi[s][1]]).forEach((r, n) => e.push({ b: i + n * 0.5, i: "lyre", m: 50 + r, d: 0.5, v: 0.7 })), o === 3 && e.push({ b: i, i: "bells", m: 74 + oi[s][0], d: 2, v: 0.8 });
    }
    o === 2 && [[0, 50], [8, 45], [16, 48], [24, 50]].forEach(([s, i]) => e.push({ b: t * 4 + s, i: "horn", m: i, d: 7, v: 0.9 }));
  }
  return e.push({ b: 128, i: "drum", m: 38, d: 1, v: 1 }, { b: 128, i: "flute", m: Ws, d: 3, v: 0.9 }), { bpm: 80, beats: 132, notes: e };
}
const Kv = [[0, 3, 5, 7, 10], [0, 2, 3, 5, 7, 9, 10], [0, 2, 4, 5, 7, 9, 10], [0, 1, 3, 5, 7, 8, 10], [0, 2, 4, 5, 7, 9], [0, 2, 4, 5, 7, 9, 11]], Xv = [72, 80, 88, 76, 90, 84], Yv = [["aulos", "aulos", "kithara"], ["cornu", "tuba", "aulos"], ["hydraulis", "tuba", "choir"]];
function Cd(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 | 0;
    let a = Math.imul(t ^ t >>> 15, 1 | t);
    return a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a, ((a ^ a >>> 14) >>> 0) / 4294967296;
  };
}
const Jv = [[1, 1, 2], [0.5, 0.5, 1, 2], [1.5, 0.5, 2], [2, 1, 1], [1, 1, 1, 1], [3, 1], [2, 2]], Zv = [[[2, 2], [1, 2]], [[0, 4]]], Qv = [[2, 1, 2], [2, 1, 2], [2, 1, 2], [1, 1, 1, 2], [2, 1, 1, 1], [3, 2]], eb = [[[2, 2], [3, 1], [1, 2]], [[0, 5]]];
function Xn(e, t, a, o = Jv, s = Zv) {
  const i = (h) => {
    const u = [];
    let f = h;
    for (let m = 0; m < 2; m++) {
      const g = o[Math.floor(e() * o.length)], p = [];
      for (const v of g)
        p.push([f, v]), f = Math.max(-2, Math.min(t + 3, f + [-2, -1, -1, 1, 1, 2, 0][Math.floor(e() * 7)]));
      u.push(p);
    }
    return u;
  }, r = i(a), n = i(2 + Math.floor(e() * 3)), c = i(t), d = (h, u) => h.map((f) => f.map(([m, g]) => [m + u, g]));
  return [...r, ...d(r, 1), ...n, ...s, ...r, ...d(r, -1), ...c, ...s, ...c, ...d(c, -1), ...n, ...s, ...r, ...n, ...r, ...s];
}
function Rc(e, t, a, o) {
  const s = Math.min(e, 5), i = Cd(o * 97 + s * 13 + t * 5), r = Kv[s], n = r.length, c = (k) => Ws + 12 * Math.floor(k / n) + r[(k % n + n) % n], d = t === 1, h = a === 3, u = Math.round(Xv[s] * (d ? 1.15 : 1) * (h ? 0.85 : a === 2 ? 0.93 : 1)), f = [], m = Xn(i, n, s === 3 ? [0, 2, 4][Math.floor(i() * 3)] : Math.floor(i() * 3)), g = s >= 3 ? Yv[s - 3][t] : s === 0 ? "flute" : s === 1 ? "ocarina" : "flute", p = s === 0 || s >= 3 || a !== 1 ? 0 : 12, v = g === "kithara" ? 2.4 : 0.85;
  return m.forEach((k, M) => {
    let y = 0;
    const T = M * 4, z = !d && M % 8 === 7 && i() < 0.3;
    for (const [A, S] of k)
      !z && !(h && i() < 0.25) && f.push({ b: T + y, i: g, m: c(A) + p, d: S * 0.95, v }), y += S;
    const C = h ? 0.4 : d ? 1 : 0.7;
    if (s === 0) {
      if (f.push({ b: T, i: "drum", m: 38, d: 1, v: 0.9 }), i() < C && f.push({ b: T + 2, i: "drum", m: 43, d: 1, v: 0.6 }), d) for (let A = 0; A < 4; A++) f.push({ b: T + A + 0.5, i: "shaker", m: 0, d: 0.5, v: 0.6 });
      M % 4 === 3 && i() < C && f.push({ b: T + 3, i: "drumHi", m: 43, d: 0.5, v: 0.5 }, { b: T + 3.5, i: "drumHi", m: 43, d: 0.5, v: 0.4 });
    } else if (s === 1)
      M % 8 === 0 && f.push({ b: T, i: "drone", m: 38, d: 32, v: 0.9 }), (M % 2 === 0 || d) && f.push({ b: T, i: "drum", m: 38, d: 1, v: 0.7 }), i() < C && [0, 1.5, 3].forEach((A, S) => f.push({ b: T + A, i: "stones", m: c([0, 2, 4][S] + M % 2) - 12, d: 1, v: 0.6 }));
    else if (s === 2) {
      const A = M % 8 < 4 ? 0 : M % 8 < 6 ? -2 : 5, S = [A, A + 7, A + 12, A + 16];
      i() < C + 0.2 && [0, 1, 2, 3, 2, 1, 2, 1].forEach(($, P) => f.push({ b: T + P * 0.5, i: "lyre", m: 50 + S[$], d: 0.5, v: 0.6 })), f.push({ b: T, i: "drum", m: 38, d: 1, v: 0.8 }), d && f.push({ b: T + 2, i: "drum", m: 43, d: 1, v: 0.6 }, { b: T + 3.5, i: "shaker", m: 0, d: 0.5, v: 0.6 }), M % 8 === 0 && f.push({ b: T, i: "bells", m: 74 + A, d: 2, v: 0.7 }), M % 8 === 6 && i() < 0.7 && f.push({ b: T, i: "horn", m: 45 + (i() < 0.5 ? 0 : 5), d: 6, v: 0.8 });
    } else {
      const A = M % 8, S = a === 1 ? 12 : 0, $ = (E, O, I, q, R) => f.push({ b: T + E, i: O, m: I, d: q, v: R }), P = (E, O, I) => O.forEach((q, R) => $(E + R * 0.06, "kithara", q, 1, I));
      if ((M % 16 === 0 && !h || a === 1 && A === 0) && $(0, "bells", 74, 2, 0.5), s === 3) {
        const E = (A < 4 || A === 7 ? [0, 7, 12, 15] : A < 6 ? [-4, 3, 8, 12] : [1, 8, 13, 17]).map((q) => 50 + q + S), O = g === "kithara";
        A === 0 && !h && $(0, "aulosHeld", 50, 31, O ? 1 : 0.8), O ? ($(0, "kithara", E[0] - S, 1, 0.5), i() < C && $(2, "kithara", E[1] - S, 1, 0.4)) : d ? i() < C + 0.2 && [0, 1, 2, 3, 2, 1, 2, 1].forEach((q, R) => $(R * 0.5, "kithara", E[q], 0.5, 0.45)) : (P(0, E, 0.45), i() < C && ($(2, "kithara", E[2], 1, 0.4), $(3, "kithara", E[1], 1, 0.35)));
        const I = (q, R, Z) => $(q, R ? "tympRim" : "tymp", 45, 1, Z);
        if (h)
          A % 4 === 0 && I(0, !1, 0.6);
        else if (d) {
          I(0, !1, 0.85), I(1, !0, 0.45), i() < 0.6 && I(1.5, !0, 0.35), I(2, !1, 0.6), I(3, !0, 0.5), i() < 0.5 && I(3.5, !0, 0.35);
          for (let q = 0; q < 4; q++) $(q + 0.5, "shaker", 0, 0.5, 0.4);
        } else
          (!O || A % 2 === 0) && I(0, !1, O ? 0.5 : 0.7), i() < C && I(2.5, !0, 0.4), A === 7 && (I(3, !0, 0.45), I(3.5, !0, 0.5));
      } else if (s === 4) {
        const E = A < 4 || A === 7 ? 0 : A < 6 ? 5 : -5, O = [E, E + 7, E + 12, E + 16].map((Z) => 50 + Z + S), I = 50 + (E === 5 ? -7 : E), q = A === 7 && !h && (d || M % 16 === 15);
        d ? (h || ($(0, "cornu", I, 1.7, 0.32), q || $(2, "cornu", I + 7, 1.7, 0.26)), i() < C + 0.3 && (P(1, O.slice(1), 0.35), P(3, O.slice(1), 0.35))) : ((A === 0 || !h && A >= 4 && A !== 5) && $(0, "cornu", I, A === 0 ? 15.5 : A === 4 ? 7.5 : 3.7, 0.28), i() < C + 0.2 && P(0, O, 0.4), i() < C && $(2, "kithara", O[2], 1, 0.35));
        const R = (Z, ee) => $(Z, "march", 55, 0.5, ee);
        if (h ? $(0, "drum", 38, 1, 0.6) : d ? ($(0, "drum", 38, 1, 0.75), $(2, "drum", 38, 1, 0.6), R(1, 0.5), R(3, 0.5), A === 3 || A === 7 ? [3.25, 3.5, 3.75].forEach((Z, ee) => R(Z, 0.3 + ee * 0.08)) : i() < 0.5 && R(3.5, 0.3)) : ($(0, "drum", 38, 1, 0.6), i() < C && R(2, 0.3)), q) {
          const Z = g === "tuba" ? "cornu" : "tuba";
          [57, 62, 66, 69].forEach((ee, U) => $(1 + U * 0.5, Z, ee - (Z === "cornu" ? 12 : 0), U === 3 ? 1.3 : 0.4, 0.48));
        }
      } else {
        const E = A < 4 || A === 7 ? 0 : A < 6 ? 5 : 7, O = [E, E + 4, E + 7].map((q) => 50 + q), I = g === "hydraulis";
        A % 2 === 0 && !h && O.forEach((q) => $(0, "hydraulis", q, 7.6, I ? 0.45 : 0.6)), A % 4 === 0 && $(0, "hydraulis", 38 + E, 15.6, h ? 0.5 : 0.7), !d && (A === 0 || A === 4) && !h && g !== "choir" && $(0, "choir", 62 + E, 7.5, 0.7), d ? ($(0, "tymp", 45, 1, 0.8), $(2, "tymp", 45, 1, 0.6), $(1, "march", 55, 0.5, 0.45), $(3, "march", 55, 0.5, 0.45), A === 0 && !h && $(0, "cymbal", 0, 1, 0.8)) : ($(0, "tymp", 45, 1, h ? 0.5 : 0.65), A === 7 && !h && $(3, "cymbal", 0, 1, 0.5));
      }
    }
  }), { bpm: u, beats: m.length * 4, notes: f };
}
const tb = [[0, 2, 5, 7, 10], [0, 2, 3, 5, 7, 8, 10], [0, 2, 4, 5, 7, 9, 10]], ab = [76, 82, 88], ob = [["harpa", "flute", "flute"], ["harpa", "memet", "memet"], ["alaude", "memet", "harpa"]], sb = [
  (e) => {
    const t = e < 4 || e === 7 ? 0 : e < 6 ? -2 : 5;
    return [t, t + 7, t + 12];
  },
  (e) => e < 4 || e === 7 ? [0, 3, 7] : e < 6 ? [-4, 0, 3] : [-2, 2, 5],
  (e) => e < 4 || e === 7 ? [0, 4, 7] : e < 6 ? [5, 9, 12] : [-2, 2, 5]
];
function Sf(e, t, a, o) {
  const s = Math.min(Math.max(e, 3), 5) - 3, i = Cd(o * 89 + s * 17 + t * 7 + 1e3), r = tb[s], n = r.length, c = (M) => Ws + 12 * Math.floor(M / n) + r[(M % n + n) % n], d = t === 1, h = a === 3, u = Math.round(ab[s] * (d ? 1.15 : 1) * (h ? 0.88 : a === 2 ? 0.94 : 1)), f = [], m = Xn(i, n, Math.floor(i() * 3)), g = ob[s][t], p = g === "harpa" || g === "alaude", v = p ? 2.3 : g === "memet" ? 1 : 0.85, k = g === "flute" && a === 1 ? 12 : 0;
  return m.forEach((M, y) => {
    let T = 0;
    const z = y * 4, C = y % 8, A = !d && C === 7 && i() < 0.3;
    for (const [I, q] of M)
      !A && !(h && i() < 0.25) && f.push({ b: z + T, i: g, m: c(I) + k, d: q * 0.95, v }), T += q;
    const S = (I, q, R, Z, ee) => f.push({ b: z + I, i: q, m: R, d: Z, v: ee }), $ = h ? 0.4 : d ? 1 : 0.7, P = sb[s](C).map((I) => 50 + I), E = s === 2 && g !== "harpa" ? "kithara" : "harpa";
    p ? (S(0, E, P[0], 1, 0.55), i() < $ && S(2, E, P[1], 1, 0.45)) : d ? i() < $ + 0.2 && [0, 1, 2, 1, 0, 1, 2, 1].forEach((I, q) => S(q * 0.5, E, P[I] + (q === 2 || q === 6 ? 12 : 0), 0.5, 0.45)) : (P.forEach((I, q) => S(q * 0.07, E, I, 1, 0.45)), i() < $ && (S(2, E, P[2], 1, 0.4), S(3, E, P[1], 1, 0.35)));
    const O = (I, q, R) => S(I, q ? "tympRim" : "tymp", 45, 1, R);
    h ? C % 4 === 0 && O(0, !1, 0.55) : d ? (O(0, !1, 0.8), O(1.5, !0, 0.4), O(2, !1, 0.6), O(3, !0, 0.45), s === 0 ? (S(1, "palmas", 0, 0.5, 0.5), S(3, "palmas", 0, 0.5, 0.5)) : (S(1, "sistro", 0, 0.5, 0.6), S(3, "sistro", 0, 0.5, 0.6), s === 2 && S(2, "march", 55, 0.5, 0.35))) : (O(0, !1, 0.6), i() < $ && O(2.5, !0, 0.35), s === 0 && C === 7 && (S(2, "palmas", 0, 0.5, 0.4), S(3, "palmas", 0, 0.5, 0.45)), s >= 1 && C === 0 && S(0, "sistro", 0, 1, 0.5)), s === 2 && d && C === 7 && !h && (S(1, "trombeta", 57, 0.4, 0.5), S(1.5, "trombeta", 62, 0.4, 0.5), S(2, "trombeta", 69, 1.3, 0.45));
  }), { bpm: u, beats: m.length * 4, notes: f };
}
const ib = [[0, 2, 4, 7, 9], [0, 2, 3, 5, 7, 9, 10], [0, 2, 4, 6, 7, 9, 11]], rb = [80, 74, 82], nb = [150, 150, 160], cb = [
  [["lira", "lira"], ["siringe", "siringe"], ["siringe", "lira"]],
  [["kithara", "aulos"], ["aulos", "kithara"], ["aulos", "kithara"]],
  [["kithara", "kithara"], ["kithara", "kithara"], ["aulos", "aulos"]]
], db = { kithara: 2.4, lira: 3.2, siringe: 1, aulos: 0.85 }, lb = [
  (e) => e < 4 || e === 7 ? [0, 7, 16] : e < 6 ? [-3, 4, 12] : [-5, 2, 7],
  (e) => e < 4 || e === 7 ? [0, 7, 15] : e < 6 ? [-2, 5, 14] : [5, 9, 12],
  (e) => e < 4 || e === 7 ? [0, 7, 16] : e < 6 ? [2, 9, 18] : [-5, 2, 11]
];
function Pf(e, t, a, o) {
  const s = Math.min(Math.max(e, 3), 5) - 3, i = Cd(o * 83 + s * 19 + t * 11 + 2e3), r = ib[s], n = r.length, c = (y) => Ws + 12 * Math.floor(y / n) + r[(y % n + n) % n], d = t === 1, h = a === 3, u = d && s > 0, f = u ? 5 : 4, m = Math.round((u ? nb[s] : rb[s] * (d ? 1.15 : 1)) * (h ? 0.88 : a === 2 ? 0.94 : 1)), g = [], p = u ? Xn(i, n, Math.floor(i() * 3), Qv, eb) : Xn(i, n, Math.floor(i() * 3)), [v, k] = cb[s][t], M = a === 1 ? 12 : 0;
  return p.forEach((y, T) => {
    const z = T * f, C = T % 8, A = !d && C === 7 && i() < 0.3, S = Math.floor(T / 2) % 2 === 0 ? v : k;
    let $ = 0;
    for (const [se, w] of y)
      !A && !(h && i() < 0.25) && g.push({ b: z + $, i: S, m: c(se), d: w * 0.95, v: db[S] ?? 1 }), $ += w;
    const P = (se, w, B, W, j) => g.push({ b: z + se, i: w, m: B, d: W, v: j }), E = h ? 0.4 : d ? 1 : 0.7, O = lb[s](C).map((se) => 50 + se), I = s === 0 ? "lira" : "kithara", q = s === 0 && t === 0 ? 0.6 : 0.45, R = S === "lira" || S === "kithara", Z = (se, w) => O.forEach((B, W) => P(se + W * 0.06, I, B + M, 1, w));
    R ? (P(0, I, O[0], 1, q + 0.1), i() < E && P(u ? 3 : 2, I, O[1], 1, q)) : u ? i() < E + 0.2 && (Z(0, q), Z(3, q * 0.85)) : d ? i() < E + 0.2 && [0, 1, 2, 1, 0, 1, 2, 1].forEach((se, w) => P(w * 0.5, I, O[se] + M + ((w === 2 || w === 6) && !M ? 12 : 0), 0.5, q)) : (Z(0, q), i() < E && (P(2, I, O[2] + M, 1, q * 0.9), P(3, I, O[1] + M, 1, q * 0.8)));
    const ee = (se, w, B) => P(se, w ? "tympRim" : "tymp", 45, 1, R && !w ? B * 0.8 : B), U = (se, w) => P(se, "crotalos", 0, 0.25, w);
    h ? C % 4 === 0 && ee(0, !1, 0.5) : u ? (ee(0, !1, 0.8), ee(2, !0, 0.45), ee(3, !1, 0.6), i() < 0.5 && ee(4, !0, 0.35), s === 2 && (U(1, 0.45), U(4, 0.4), (C === 3 || C === 7) && U(4.5, 0.35))) : d ? (ee(0, !1, 0.6), ee(2, !1, 0.4), P(1, "palmas", 0, 0.5, 0.45), P(3, "palmas", 0, 0.5, 0.45), U(1.5, 0.4), U(3.5, 0.45)) : (ee(0, !1, s === 0 ? 0.45 : 0.6), i() < E && ee(2.5, !0, 0.35), C === 7 && (s === 1 ? (ee(3, !0, 0.4), ee(3.5, !0, 0.45)) : (U(2, 0.4), U(3, 0.45))), s === 0 && M && C === 3 && U(3, 0.35)), s === 2 && !h && (u && C === 7 ? (P(0, "salpinx", 69, 1.5, 0.45), P(2, "salpinx", 69, 0.7, 0.4), P(3, "salpinx", 74, 1.8, 0.45)) : !u && (T === 16 || T === 18) ? (P(0, "salpinx", T === 16 ? 62 : 69, 1.4, 0.35), P(2, "salpinx", T === 16 ? 69 : 74, 1.8, 0.35)) : !u && T === 31 && (P(0, "salpinx", 62, 3.5, 0.3), P(0, "salpinx", 69, 3.5, 0.25)));
  }), { bpm: m, beats: p.length * f, notes: g };
}
function Ef(e, t, a, o, s) {
  return (t < 3 ? Rc : e === "egito" ? Sf : e === "grecia" ? Pf : Rc)(t, a, o, s);
}
class hb {
  constructor() {
    x(this, "base", null);
    x(this, "tens", null);
    x(this, "batt", null);
    x(this, "queue", []);
    x(this, "qi", 0);
    x(this, "mode", "off");
    x(this, "pieceEnd", 0);
    x(this, "nextStart", 0);
    x(this, "pieceN", 0);
    x(this, "seed", 1);
    x(this, "tension", 0);
    x(this, "battle", 0);
    x(this, "layerT", 0);
    x(this, "getEra", () => 0);
    x(this, "getSeason", () => 0);
    x(this, "getCiv", () => "roma");
    ue.ready(() => {
      const t = ue.ctx, a = ue.out("music");
      this.base = t.createGain(), this.tens = t.createGain(), this.batt = t.createGain();
      for (const o of [this.base, this.tens, this.batt]) o.connect(a);
      this.tens.gain.value = this.batt.gain.value = 0, setInterval(() => this.tick(), 200), this.mode === "menu" && this.startMenu();
    });
  }
  /** tela inicial: o tema em laço */
  menu() {
    this.mode !== "menu" && (this.mode = "menu", this.startMenu());
  }
  startMenu() {
    ue.ctx && (this.clear(), this.enqueue(Oc(), ue.now + 0.4));
  }
  /** partida: depois de uns segundos, as peças da era, com silêncio entre elas */
  game(t, a, o = () => "roma") {
    this.getEra = t, this.getSeason = a, this.getCiv = o, this.mode = "game", this.pieceN = 0, this.seed = (Date.now() & 65535) + 1, ue.ctx && (this.clear(), this.nextStart = ue.now + 6);
  }
  stop() {
    this.mode = "off", this.clear();
  }
  /** página de escuta: toca uma peça de uma era agora (kind 0 calma, 1 animada, 2 calma), sem silêncio antes */
  preview(t, a, o, s = "roma") {
    this.mode = "game", this.getEra = () => t, this.getSeason = () => o, this.getCiv = () => s, this.pieceN = a, this.seed = 7, ue.ctx && (this.clear(), this.nextStart = ue.now + 0.5);
  }
  /** 0..1: inimigos perto da aldeia / aviso dos bárbaros */
  setTension(t) {
    this.tension = t;
  }
  /** 0..1: o seu exército lutando perto da câmera */
  setBattle(t) {
    this.battle = t;
  }
  clear() {
    const t = ue.now;
    this.queue = [], this.qi = 0, this.pieceEnd = t, this.base && (this.base.gain.cancelScheduledValues(t), this.base.gain.setValueAtTime(this.base.gain.value, t), this.base.gain.linearRampToValueAtTime(0, t + 0.6), this.base.gain.linearRampToValueAtTime(1, t + 1.6));
  }
  enqueue(t, a) {
    const o = 60 / t.bpm;
    for (const s of t.notes) this.queue.push({ t: a + s.b * o, n: s, spb: o, out: "base" });
    this.queue.sort((s, i) => s.t - i.t), this.qi = 0, this.pieceEnd = a + t.beats * o;
  }
  tick() {
    if (!ue.running || !this.base) return;
    const t = ue.now, a = t + 1.2;
    if (this.qi >= this.queue.length) {
      if (this.mode === "menu" && t > this.pieceEnd - 0.5) this.enqueue(Oc(), Math.max(t + 0.2, this.pieceEnd + 3));
      else if (this.mode === "game" && t >= this.nextStart - 0.5) {
        const s = Ef(this.getCiv(), this.getEra(), this.pieceN % 3, this.getSeason(), this.seed + this.pieceN);
        this.pieceN++, this.enqueue(s, Math.max(t + 0.2, this.nextStart)), this.nextStart = this.pieceEnd + 60 + (this.seed * 7 + this.pieceN * 31) % 90;
      }
    }
    for (; this.qi < this.queue.length && this.queue[this.qi].t < a; ) {
      const s = this.queue[this.qi++];
      s.t >= t - 0.05 && $f(ue.ctx, this.base, Math.max(s.t, t), s.n, s.spb);
    }
    const o = ue.ctx;
    if (this.tens.gain.setTargetAtTime(this.mode === "game" ? this.tension : 0, t, 1.2), this.batt.gain.setTargetAtTime(this.mode === "game" ? this.battle : 0, t, this.battle > 0.05 ? 0.4 : 2.5), this.mode === "game" && (this.tension > 0.02 || this.battle > 0.02)) {
      const s = 0.7142857142857143;
      for (this.layerT < t && (this.layerT = t + 0.05); this.layerT < a; ) {
        const i = this.layerT, r = Math.round(i / s % 4);
        this.tension > 0.02 && Da(o, this.tens, i, fe(33), 0.8), this.battle > 0.02 && (Da(o, this.batt, i, fe(r % 2 ? 43 : 38), 0.9), Da(o, this.batt, i + s / 2, fe(48), 0.55), yr(o, this.batt, i + s / 4, 0.8), yr(o, this.batt, i + s * 0.75, 0.8)), this.layerT += s;
      }
    }
  }
  /** vinhetas curtas (canal de avisos): nova era, vitória, derrota */
  stinger(t, a = 0, o = "roma") {
    const s = ue.ctx, i = ue.out("alert");
    !s || !i || !ue.voice(3) || (ue.duck(0.7, 3.5), wf(s, i, s.currentTime + 0.05, t, a, o));
  }
}
function wf(e, t, a, o, s = 0, i = "roma") {
  if (o === "age" && i === "egito" && s >= 3) return ub(e, t, a, s);
  if (o === "age" && i === "grecia" && s >= 3) return fb(e, t, a, s);
  if (o === "age" && s === 3)
    return [[0, 0, 0.7], [0.24, 1, 0.4], [0.36, 1, 0.45], [0.48, 0, 0.75], [0.6, 1, 0.45], [0.66, 1, 0.5], [0.72, 1, 0.55], [0.78, 1, 0.6]].forEach(([r, n, c]) => xt(e, t, a + r, fe(45), c, n === 1)), Af(e, t, a + 0.86, fe(50), 2.6, 1), [[69, 0.86, 0.3], [70, 1.18, 0.14], [69, 1.34, 0.14], [67, 1.5, 0.14], [69, 1.66, 0.3], [74, 2, 1.3]].forEach(([r, n, c]) => xr(e, t, a + n, fe(r), c, 1)), [50, 57, 62, 66].forEach((r, n) => fo(e, t, a + 2 + n * 0.04, fe(r), 0.9)), xt(e, t, a + 2, fe(45), 0.9), kn(e, t, a + 2, fe(74), 0.8), 3.6;
  if (o === "age" && s >= 5) {
    for (let r = 0; r < 8; r++) xt(e, t, a + r * 0.07, fe(45), 0.35 + r * 0.06);
    return zd(e, t, a + 0.6, 0.9), [50, 54, 57, 62].forEach((r) => zf(e, t, a + 0.6, fe(r), 2.6, 0.75)), [[62, 0.6, 0.3], [66, 0.95, 0.3], [69, 1.3, 0.4], [74, 1.8, 1.2]].forEach(([r, n, c]) => Un(e, t, a + n, fe(r), c, 0.75)), wc(e, t, a + 1.8, fe(66), 1.6, 0.8), wc(e, t, a + 1.8, fe(62), 1.6, 0.6), xt(e, t, a + 1.8, fe(45), 0.9), 3.8;
  }
  if (o === "age" && s >= 4) {
    for (let r = 0; r < 7; r++) nr(e, t, a + r * 0.08, fe(55), 0.35 + r * 0.07);
    return Da(e, t, a + 0.56, fe(38), 0.8), An(e, t, a + 0.56, fe(50), 1, 0.65), [[62, 0.56, 0.13], [62, 0.74, 0.13], [62, 0.92, 0.13], [69, 1.1, 0.5], [66, 1.72, 0.13], [69, 1.9, 0.13], [74, 2.08, 1.1]].forEach(([r, n, c]) => Un(e, t, a + n, fe(r), c, 0.8)), nr(e, t, a + 1.72, fe(55), 0.5), nr(e, t, a + 1.9, fe(55), 0.55), Da(e, t, a + 2.08, fe(38), 0.9), An(e, t, a + 2.08, fe(50), 1.2, 0.65), An(e, t, a + 2.08, fe(57), 1.2, 0.5), 3.5;
  }
  if (o === "age") {
    for (let n = 0; n < 6; n++) Da(e, t, a + n * 0.12, fe(38 + n % 2 * 5), 0.5 + n * 0.08);
    return [0, 4, 7, 12].map((n) => Ws + n + (s >= 2 ? 0 : -12)).forEach((n, c) => s >= 2 ? Ec(e, t, a + 0.75 + c * 0.22, fe(n - 12), 0.3, 1.4) : Us(e, t, a + 0.75 + c * 0.2, fe(n + 12), 0.3, 1.2)), s >= 2 ? kn(e, t, a + 1.6, fe(74), 1.2) : Da(e, t, a + 1.6, fe(38), 1), 3.6;
  }
  if (o === "victory") {
    [0, 4, 7, 12, 7, 12].forEach((r, n) => Ec(e, t, a + n * 0.25, fe(50 + r), n === 5 ? 1.2 : 0.22, 1.3));
    for (let r = 0; r < 8; r++) Da(e, t, a + r * 0.125, fe(38 + r % 2 * 5), 0.7);
    return kn(e, t, a + 1.3, fe(74), 1.3), 3.3;
  }
  return [12, 10, 7, 5, 3, 0].forEach((r, n) => Us(e, t, a + n * 0.35, fe(Ws + r), n === 5 ? 1.4 : 0.32, 0.9)), Da(e, t, a + 2.1, fe(38), 0.6), 3.5;
}
function ub(e, t, a, o) {
  if (o === 3) {
    for (let s = 0; s < 6; s++) xt(e, t, a + s * 0.1, fe(45), 0.35 + s * 0.07, s % 2 === 1);
    return [50, 52, 55, 57, 60, 62, 64, 67, 69, 74].forEach((s, i) => Wn(e, t, a + 0.6 + i * 0.06, fe(s), 0.9)), [[74, 1.3, 0.3], [72, 1.62, 0.15], [69, 1.8, 0.15], [74, 2, 1.2]].forEach(([s, i, r]) => Us(e, t, a + i, fe(s), r, 1)), Vn(e, t, a + 2, 0.8), Vn(e, t, a + 2.25, 0.6), xt(e, t, a + 2, fe(45), 0.9), 3.4;
  }
  if (o === 4) {
    for (const s of [0, 0.2, 0.4, 0.6]) Mi(e, t, a + s, 1);
    return xt(e, t, a, fe(45), 0.7), xt(e, t, a + 0.4, fe(45), 0.6, !0), [[62, 0.7, 0.3], [65, 1.02, 0.15], [67, 1.18, 0.15], [69, 1.34, 0.3], [74, 1.8, 1.3]].forEach(([s, i, r]) => Tf(e, t, a + i, fe(s), r, 1.3)), [50, 57, 62, 65].forEach((s, i) => Wn(e, t, a + 1.8 + i * 0.05, fe(s), 1.2)), xt(e, t, a + 1.8, fe(45), 0.9), Mi(e, t, a + 1.8, 0.8), 3.4;
  }
  for (let s = 0; s < 7; s++) nr(e, t, a + s * 0.08, fe(55), 0.35 + s * 0.07);
  [[57, 0.6, 0.25, 1], [62, 0.92, 0.25, 1], [57, 1.24, 0.25, 0.9], [69, 1.56, 1.2, 0.9], [62, 1.56, 1.2, 0.7]].forEach(([s, i, r, n]) => Kn(e, t, a + i, fe(s), r, n));
  for (const s of [1.56, 1.76, 1.96]) Mi(e, t, a + s, 0.8);
  return [50, 54, 57, 62].forEach((s, i) => fo(e, t, a + 1.56 + i * 0.04, fe(s), 0.9)), Da(e, t, a + 1.56, fe(38), 0.9), 3.6;
}
function fb(e, t, a, o) {
  if (o === 3) {
    [[69, 0, 0.16], [69, 0.24, 0.16], [74, 0.48, 0.7]].forEach(([s, i, r]) => kr(e, t, a + i, fe(s), r, 1));
    for (const [s, i] of [[1.3, 0.6], [1.38, 0.7], [1.46, 0.8], [1.7, 0.9], [1.9, 0.9]]) Mr(e, t, a + s, i);
    return xt(e, t, a + 1.3, fe(45), 0.6), xt(e, t, a + 1.7, fe(45), 0.45, !0), xt(e, t, a + 1.9, fe(45), 0.5, !0), [[66, 2.1, 0.18], [69, 2.3, 0.18], [71, 2.5, 0.18], [74, 2.7, 0.65]].forEach(([s, i, r]) => Cf(e, t, a + i, fe(s), r, 1.2)), [50, 57, 62, 66].forEach((s, i) => Td(e, t, a + 2.7 + i * 0.05, fe(s), 1)), xt(e, t, a + 2.7, fe(45), 0.8), 3.5;
  }
  if (o === 4)
    return xt(e, t, a, fe(45), 0.6), [50, 57, 62, 65].forEach((s, i) => fo(e, t, a + i * 0.05, fe(s), 0.8)), [[69, 0.3], [72, 0.62], [74, 0.78]].forEach(([s, i]) => fo(e, t, a + i, fe(s), 1.9)), xt(e, t, a + 0.78, fe(45), 0.35, !0), [[74, 1.15, 0.3], [72, 1.47, 0.14], [71, 1.63, 0.3], [69, 1.95, 0.25]].forEach(([s, i, r]) => xr(e, t, a + i, fe(s), r, 0.9)), xt(e, t, a + 1.15, fe(45), 0.45), xt(e, t, a + 1.63, fe(45), 0.35, !0), xr(e, t, a + 2.25, fe(74), 0.95, 0.9), [50, 57, 62, 65, 69].forEach((s, i) => fo(e, t, a + 2.25 + i * 0.05, fe(s), 0.85)), xt(e, t, a + 2.25, fe(45), 0.8), 3.4;
  for (let s = 0; s < 7; s++) xt(e, t, a + s * 0.08, fe(45), 0.35 + s * 0.07, s % 2 === 1);
  [[69, 0.6, 0.3, 0.85], [69, 0.94, 0.14, 0.85], [74, 1.1, 0.3, 0.85], [78, 1.5, 1.3, 0.7], [62, 0.6, 0.3, 0.5], [62, 0.94, 0.14, 0.5], [69, 1.1, 0.3, 0.5], [74, 1.5, 1.3, 0.5]].forEach(([s, i, r, n]) => kr(e, t, a + i, fe(s), r, n)), [62, 64, 66, 68, 69, 71, 73, 74].forEach((s, i) => fo(e, t, a + 0.6 + i * 0.1, fe(s), 0.8)), [50, 57, 62, 66].forEach((s, i) => fo(e, t, a + 1.5 + i * 0.04, fe(s), 0.8));
  for (const s of [1.5, 1.62, 1.74]) Mr(e, t, a + s, 0.7);
  return xt(e, t, a + 1.5, fe(45), 0.8), 3.6;
}
const Kt = new hb(), Ki = { theme: Oc, eraPiece: Rc, eraPieceEg: Sf, eraPieceGr: Pf, pecaDe: Ef, play: $f, stingerAt: wf };
class If {
  constructor() {
    x(this, "loops", {});
    x(this, "wf", null);
    x(this, "t", null);
    x(this, "next", {});
    x(this, "seed", 1);
  }
  start() {
    const t = ue.ctx, a = ue.out("amb");
    if (!t || !a || this.loops.wind) return;
    const o = (s, i) => this.mk(t, a, s, i);
    o("wind", (s) => {
      const i = Vi(t), r = t.createBiquadFilter();
      r.type = "lowpass", r.frequency.value = 380, r.Q.value = 0.6, this.wf = r;
      const n = t.createOscillator(), c = t.createGain();
      n.frequency.value = 0.07, c.gain.value = 220, n.connect(c).connect(r.frequency);
      const d = t.createGain(), h = t.createOscillator(), u = t.createGain();
      return d.gain.value = 0.75, h.frequency.value = 0.11, u.gain.value = 0.25, h.connect(u).connect(d.gain), i.connect(r).connect(d).connect(s), n.start(), h.start(), () => {
        i.stop(), n.stop(), h.stop();
      };
    }), o("water", (s) => {
      const i = Vi(t), r = t.createBiquadFilter();
      r.type = "bandpass", r.frequency.value = 700, r.Q.value = 0.9;
      const n = t.createGain(), c = t.createOscillator(), d = t.createGain();
      return n.gain.value = 0.8, c.frequency.value = 0.4, d.gain.value = 0.2, c.connect(d).connect(n.gain), i.connect(r).connect(n).connect(s), c.start(), () => {
        i.stop(), c.stop();
      };
    }), o("fire", (s) => {
      const i = Vi(t), r = t.createBiquadFilter();
      return r.type = "lowpass", r.frequency.value = 170, i.connect(r).connect(s), () => i.stop();
    }), o("market", (s) => {
      const i = Vi(t), r = t.createBiquadFilter();
      r.type = "bandpass", r.frequency.value = 600, r.Q.value = 3;
      const n = t.createOscillator(), c = t.createGain();
      return n.frequency.value = 3.3, c.gain.value = 250, n.connect(c).connect(r.frequency), i.connect(r).connect(s), n.start(), () => {
        i.stop(), n.stop();
      };
    }), o("insects", (s) => {
      const i = t.createOscillator();
      i.type = "triangle", i.frequency.value = 4300;
      const r = t.createGain(), n = t.createOscillator(), c = t.createGain();
      r.gain.value = 0.5, n.frequency.value = 32, c.gain.value = 0.5, n.connect(c).connect(r.gain);
      const d = t.createGain(), h = t.createOscillator(), u = t.createGain();
      return d.gain.value = 0.5, h.frequency.value = 0.3, u.gain.value = 0.5, h.connect(u).connect(d.gain), i.connect(r).connect(d).connect(s), i.start(), n.start(), h.start(), () => {
        i.stop(), n.stop(), h.stop();
      };
    });
  }
  mk(t, a, o, s) {
    const i = t.createGain();
    i.gain.value = 0, i.connect(a), this.loops[o] = { g: i, stop: s(i) };
  }
  /** D51: o mar longe, o ronco grave das ondas, que cresce e baixa devagar (as ondas quebrando perto vêm no tick). Só nasce
   *  quando há mar por perto: no Lácio e no Nilo, nada a mais para o celular calcular */
  criaMar() {
    const t = ue.ctx, a = ue.out("amb");
    !t || !a || this.loops.mar || this.mk(t, a, "mar", (o) => {
      const s = Vi(t), i = t.createBiquadFilter();
      i.type = "lowpass", i.frequency.value = 480, i.Q.value = 0.5;
      const r = t.createGain(), n = t.createOscillator(), c = t.createGain();
      return r.gain.value = 0.65, n.frequency.value = 0.11, c.gain.value = 0.35, n.connect(c).connect(r.gain), s.connect(i).connect(r).connect(o), n.start(), () => {
        s.stop(), n.stop();
      };
    });
  }
  stop() {
    const t = ue.now;
    for (const a in this.loops) {
      const o = this.loops[a];
      o.g.gain.setTargetAtTime(0, t, 0.3), setTimeout(() => {
        try {
          o.stop();
        } catch {
        }
      }, 1500);
    }
    this.loops = {}, this.wf = null;
  }
  /** novos alvos (4 vezes por segundo): as camadas vão até eles devagar */
  set(t) {
    this.t = t;
    const a = ue.now, o = this.loops;
    if (!o.wind) return;
    const s = t.season, i = Math.min(1, Math.max(0, (t.zoom - 20) / 60)), r = !!t.nilo && s === 3, n = t.mar ?? 0;
    n > 0 && !o.mar && this.criaMar();
    const c = {
      wind: (r ? 0.3 : [0.32, 0.22, 0.48, 0.7][s] ?? 0.3) * (0.6 + i * 0.6),
      water: t.water * (r ? 0.85 : 0.6) * (1 - i * 0.5),
      fire: t.fire * 0.5,
      market: t.market * (t.fair ? 0.12 : 0.06),
      insects: s === 1 ? 0.012 * (1 - i * 0.5) : 0,
      mar: n * 0.32 * (1 - i * 0.4)
    };
    for (const d in c) o[d]?.g.gain.setTargetAtTime(c[d], a, 1);
    this.wf && this.wf.frequency.setTargetAtTime(s === 3 && !r ? 700 : 380, a, 2);
  }
  /** sons de vez em quando */
  tick() {
    const t = this.t, a = ue.ctx, o = ue.out("amb");
    if (!t || !a || !o || !ue.running) return;
    const s = a.currentTime, i = t.season, r = () => (this.seed = this.seed * 16807 % 2147483647, this.seed / 2147483647), n = (f, m) => (this.next[f] ?? 0) > s ? !1 : (this.next[f] = s + m(), !0), c = 1 - Math.min(1, Math.max(0, (t.zoom - 20) / 70)), d = !!t.nilo, h = (d ? [0.9, 0.6, 0.4, 0.5] : [0.9, 0.6, 0.25, 0])[i] * (0.4 + t.trees * 0.6);
    h > 0.05 && n("bird", () => 1.5 + r() * 4 / h) && Pc(a, o, s + 0.05, 0.9 * c + 0.3, 1 + Math.floor(r() * 90)), i === 3 && !d && n("crow", () => 9 + r() * 14) && ha["animal.crow"](a, o, s + 0.05, 0.6), d && i !== 2 && t.water > 0.15 && n("ra", () => 4 + r() * 7) && ha["animal.ra"](a, o, s + 0.05, (0.4 + 0.5 * c) * Math.min(1, t.water * 1.5));
    const u = t.mar ?? 0;
    u > 0.05 && n("onda", () => 3.5 + r() * 4.5) && ha["mar.onda"](a, o, s + 0.05, u * (0.55 + 0.45 * r()) * (0.5 + 0.5 * c)), u > 0.25 && n("gaivota", () => 8 + r() * 14) && ha["animal.gaivota"](a, o, s + 0.05, (0.35 + 0.45 * c) * u), i === 2 && t.trees > 0.2 && n("leaves", () => 2 + r() * 4) && ha["work.rustle"](a, o, s + 0.05, 0.6 * c), t.fire > 0.05 && n("crackle", () => 0.08 + r() * 0.35) && ha["stone.hit"](a, o, s + 0.02, 0.18 * t.fire * (0.5 + r())), t.forge > 0.05 && n("forge", () => 1.1 + r() * 1.2) && ha["work.pickMetal"](a, o, s + 0.02, 0.8 * t.forge), t.pens > 0.05 && n("sheep", () => 6 + r() * 10) && ha["animal.sheep"](a, o, s + 0.05, 0.9 * t.pens), t.stables > 0.05 && n("horse", () => 9 + r() * 12) && ha["animal.horse"](a, o, s + 0.05, 0.8 * t.stables);
  }
}
const po = (e, t, a) => Math.max(t, Math.min(a, e)), mb = { arrow: "bow", stone: "sling", bolt: "scorpio", boulder: "ballista" }, pb = /* @__PURE__ */ new Set(["horseman", "eques", "ala", "carro", "farao", "hippeus", "hetairos", "alexandre"]), yh = {
  underAttack: "horn",
  raidSoon: "drums.war",
  centerLost: "gong",
  tech: "tech",
  fair: "fair",
  winter: "winter",
  spring: "spring",
  hunger: "hunger",
  winterSoon: "soft",
  metalSeen: "metal",
  campLoot: "metal",
  prataSeen: "metal",
  censo: "coins",
  festa: "festa",
  maravilha: "maravilha",
  maravilhaCaiu: "soft",
  maravilhaFalta: "soft"
  // M4: o Coliseu
}, dn = { egito: ".eg", grecia: ".gr" };
function gb(e, t, a, o) {
  const s = e.players[t];
  if (a === "winter" && e.tipoMapa === "nilo") return "cheia";
  if (a === "maravilha") {
    const i = e.players[Number(o.split(".")[1])];
    return i && dn[i.civ] ? a + dn[i.civ] : a;
  }
  return (a === "festa" || a === "horn") && s && s.era >= 3 && dn[s.civ] ? a + dn[s.civ] : a;
}
const vb = (e) => e === Oo, $d = 10, xh = /* @__PURE__ */ new WeakMap();
function Of(e) {
  const t = xh.get(e);
  if (t !== void 0) return t;
  const a = e.size, o = a * a, s = new Int32Array(o);
  let i = 0, r = 0;
  const n = (f) => {
    const m = (g, p) => {
      f[g] > p && (f[g] = p, s[r++] = g);
    };
    for (; i < r; ) {
      const g = s[i++], p = g % a, v = f[g] + 1;
      v > 255 || (p > 0 && m(g - 1, v), p < a - 1 && m(g + 1, v), g >= a && m(g - a, v), g < o - a && m(g + a, v));
    }
  }, c = new Uint8Array(o).fill(255);
  for (let f = 0; f < o; f++) vb(e.terrain[f]) || (c[f] = 0, s[r++] = f);
  n(c);
  const d = Math.round(a * 0.15), h = new Uint8Array(o).fill(255);
  i = r = 0;
  for (let f = 0; f < o; f++) {
    const m = f % a, g = (f - m) / a;
    c[f] >= $d && Math.min(m, g, a - 1 - m, a - 1 - g) < d && (h[f] = 0, s[r++] = f);
  }
  const u = r >= a / 2 ? h : null;
  return u && n(u), xh.set(e, u), u;
}
function bb(e, t, a, o) {
  if (e.tipoMapa !== "atica") return 0;
  const s = e.size, i = Of(e.map), r = 14 + po((o - 20) / 60, 0, 1) * 14, n = i ? i[po(Math.floor(a), 0, s - 1) * s + po(Math.floor(t), 0, s - 1)] - $d : Math.min(t, a, s - t, s - a) - 8;
  return po(1 - n / r, 0, 1);
}
const Mh = /* @__PURE__ */ new Map(), qc = {};
function Yn(e, t = 1, a = 0, o = "sfx", s = 0.07) {
  const i = ue.ctx, r = ue.out(o), n = ha[e];
  if (!i || !r || !n || !ue.running || t < 0.01) return;
  const c = i.currentTime;
  if ((Mh.get(e) ?? -9) > c - s || !ue.voice(0.35)) return;
  Mh.set(e, c), qc[e] = (qc[e] ?? 0) + 1;
  let d = r;
  if (a && i.createStereoPanner) {
    const h = i.createStereoPanner();
    h.pan.value = po(a, -1, 1), h.connect(r), d = h;
  }
  n(i, d, c + 0.01, po(t, 0, 1.2));
}
const Ka = (e) => ue.whenRunning(() => Yn(e, 1, 0, "ui", 0.04));
class yb {
  // avisos esperando a vez (hora do som)
  constructor(t, a, o) {
    x(this, "amb", new If());
    x(this, "t", 0);
    x(this, "slow", 0);
    x(this, "raidUntil", 0);
    x(this, "animalT", 0);
    /** D50: as tropas que estavam na falange fechada na última olhada (para o "tum" quando ela fecha) */
    x(this, "fal", /* @__PURE__ */ new Set());
    x(this, "avisoAt", 0);
    x(this, "fila", []);
    this.w = t, this.me = a, this.cam = o, ue.setScene("game"), Kt.game(() => t.players[a].era, () => t.season, () => t.players[a].civ), Na.emit = (s, i, r, n) => this.at(s, i, r, n), ue.ready(() => this.amb.start());
  }
  dispose() {
    Na.emit = () => {
    }, this.amb.stop();
  }
  /** som do mundo na posição (x, z): só perto da câmera e fora da névoa; volume pela distância, lado pela tela */
  at(t, a, o, s = 1) {
    if (!ue.running) return;
    const i = this.w, r = i.size, n = Math.floor(a), c = Math.floor(o);
    if (n < 0 || c < 0 || n >= r || c >= r || !i.vis[this.me][c * r + n]) return;
    const d = this.cam, h = a - d.x, u = o - d.z, f = Math.hypot(h, u), m = po(1 - f / 22, 0, 1), g = po(1.25 - d.dist / 70, 0.3, 1);
    if (m < 0.05) return;
    const p = (h * Math.cos(d.yaw) - u * Math.sin(d.yaw)) / 12;
    Yn(t, s * m * m * g, p);
  }
  /** aviso (ouve-se de qualquer lugar); os importantes abaixam a música um pouco. Um de cada vez: o seguinte espera 1,3 s, e todos
   *  esperam a vinheta de uma era nova acabar (na virada do mês chegam juntos feira, festival e primavera; na Fundação de Roma,
   *  a vinheta, a prata e o censo). A mensagem na tela aparece na hora do mesmo jeito */
  aviso(t) {
    const a = ue.now;
    if (ue.running && this.avisoAt > a && this.fila.length < 4) {
      this.fila.push({ id: t, at: this.avisoAt }), this.avisoAt += 1.3;
      return;
    }
    this.tocaAviso(t), this.avisoAt = Math.max(this.avisoAt, a + 1.3);
  }
  tocaAviso(t) {
    Yn(t, 1, 0, "alert", 0.5), (t === "horn" || t === "horn.eg" || t === "horn.gr" || t === "drums.war" || t === "gong") && ue.duck();
  }
  onEvents(t) {
    const a = this.w, o = a.size;
    for (const s of t) switch (s.t) {
      case "proj":
        this.at(s.h !== void 0 ? "tower" : mb[s.kind] ?? "throw", s.x0 / 256, s.z0 / 256);
        break;
      case "death": {
        const i = s.x / 256, r = s.z / 256;
        this.at(s.kind >= Se ? "crash" : s.owner === tt ? "fall.animal" : "puff", i, r);
        break;
      }
      case "built":
        a.alive[s.e] && this.at("built", a.x[s.e] / 256, a.z[s.e] / 256);
        break;
      case "trained":
        a.alive[s.e] && a.owner[s.e] === this.me && this.at("trained", a.x[s.e] / 256, a.z[s.e] / 256, 0.8);
        break;
      case "tree":
        this.at("tree.fall", s.k % o + 0.5, Math.floor(s.k / o) + 0.5);
        break;
      case "res":
        a.resKind[s.k] === 0 && this.at("res.crumble", s.k % o + 0.5, Math.floor(s.k / o) + 0.5);
        break;
      case "age":
        s.player === this.me && (Kt.stinger("age", s.era, a.players[this.me].civ), ue.running && (this.avisoAt = Math.max(this.avisoAt, ue.now + 3.6)));
        break;
      case "end":
        Kt.stinger(this.w.resultadoDe(this.me, s));
        break;
      // M6: o time vencedor
      case "msg": {
        if (s.player !== this.me) break;
        const i = s.key.split(".")[0];
        yh[i] && this.aviso(gb(a, this.me, yh[i], s.key)), i === "raidSoon" && (this.raidUntil = this.w.tick + 400);
        break;
      }
    }
  }
  /** a cada quadro: ambiente pela câmera, sons de bichos por perto, camadas da música */
  update(t, a) {
    for (ue.setPaused(a); ue.running && this.fila.length && this.fila[0].at <= ue.now; ) this.tocaAviso(this.fila.shift().id);
    if (this.t += t, (this.slow -= t) > 0 || (this.slow = 0.25, !ue.running)) return;
    const o = this.w, s = this.me, i = o.size, r = this.cam, n = r.x, c = r.z, d = o.vis[s], h = o.tipoMapa === "atica" ? Of(o.map) : null;
    let u = 0, f = 0, m = 0;
    for (let $ = -8; $ <= 8; $ += 2) for (let P = -8; P <= 8; P += 2) {
      const E = Math.floor(n + P), O = Math.floor(c + $);
      if (E < 0 || O < 0 || E >= i || O >= i) continue;
      const I = O * i + E;
      m++;
      const q = o.map.terrain[I];
      (q === Oo || q === ns) && !(h && h[I] <= $d + 2) && u++, o.map.tree[I] && f++;
    }
    let g = 0, p = 0, v = 0, k = 0, M = 0, y = 0, T = 0;
    const z = [];
    for (let $ = 0; $ < o.top; $++) {
      if (!o.alive[$]) continue;
      const P = o.x[$] / 256, E = o.z[$] / 256, O = Math.hypot(P - n, E - c);
      if (O > 18 || !d[Math.floor(E) * i + Math.floor(P)] && o.owner[$] !== s) continue;
      const I = po(1 - O / 16, 0, 1);
      if (o.kind[$] >= Se) {
        if (!o.done[$]) continue;
        const q = xe[o.kind[$] - Se].key;
        q === "center" || q === "camp" ? g = Math.max(g, I) : q === "forge" ? p = Math.max(p, I) : q === "market" ? v = Math.max(v, I) : q === "pen" ? k = Math.max(k, I) : q === "stable" && (M = Math.max(M, I));
      } else o.kind[$] < L.length && (o.owner[$] === tt ? O < 14 && z.push($) : o.task[$] === nt && (y++, o.owner[$] === s && T++), pb.has(L[o.kind[$]].key) && (M = Math.max(M, I * 0.5)));
    }
    this.amb.set({ season: o.season, zoom: r.dist, water: m ? Math.min(1, u / m * 3) : 0, fire: g, market: v, fair: o.fair, forge: p, pens: k, stables: M, trees: m ? Math.min(1, f / m * 2) : 0, nilo: o.tipoMapa === "nilo", mar: bb(o, n, c, r.dist) }), this.amb.tick();
    const C = /* @__PURE__ */ new Set();
    let A = -1;
    for (let $ = 0; $ < o.top; $++) o.alive[$] && o.kind[$] < L.length && L[o.kind[$]].falange && o.emFalange($) && (C.add($), A < 0 && !this.fal.has($) && (A = $));
    if (this.fal = C, A >= 0 && this.at("falange", o.x[A] / 256, o.z[A] / 256), z.length && (this.animalT -= 0.25) <= 0) {
      const $ = z[Math.floor(this.t * 7.7 % z.length)], P = L[o.kind[$]].key, E = P === "wolf" ? o.season === 3 ? "animal.howl" : "animal.wolf" : `animal.${P}`;
      ha[E] && this.at(E, o.x[$] / 256, o.z[$] / 256, P === "wolf" && o.season === 3 ? 0.6 : 0.8), this.animalT = 5 + this.t * 13 % 7;
    }
    let S = o.tick < this.raidUntil;
    if (!S && Math.floor(this.t * 4) % 4 === 0) {
      const $ = o.players[s];
      for (let P = 0; P < o.top && !S; P++) if (o.isUnit(P) && o.owner[P] !== s && o.owner[P] !== tt && (o.owner[P] === ea || o.hostile(s, o.owner[P]))) {
        const E = o.x[P] / 256 - $.start.x, O = o.z[P] / 256 - $.start.z;
        E * E + O * O < 196 && (S = !0);
      }
    }
    Kt.setTension(S ? 0.6 : 0), Kt.setBattle(T > 0 ? po((y - 1) / 8, 0.3, 1) : 0);
  }
}
const kh = "origines_opts", xb = 4500, Et = (e) => e.replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]);
class Mb {
  // partida online
  constructor(t) {
    x(this, "root");
    x(this, "screen", null);
    x(this, "rivals", 3);
    x(this, "diff", 1);
    x(this, "regras", "normal");
    x(this, "civ", "roma");
    x(this, "civRivais", "sorteio");
    x(this, "mapa", "lacio");
    x(this, "dicaRegras", null);
    // a explicação aberta (segurou o botão)
    x(this, "amigoOn", !1);
    x(this, "convite", null);
    x(this, "codigo", "");
    x(this, "amigoMsg", "");
    x(this, "amigoBusy", !1);
    x(this, "escolhendoPapel", !1);
    // "Convidar um amigo" tocado: falta escolher o papel do amigo
    x(this, "onlineOn", !1);
    x(this, "codigoPartida", "");
    x(this, "partidaMsg", "");
    x(this, "partidaBusy", !1);
    x(this, "vagaEscolhida", -1);
    x(this, "autoFim", 0);
    this.act = t, this.root = document.getElementById("menus");
    try {
      const o = JSON.parse(localStorage.getItem(kh) ?? "{}");
      o.rivals >= 1 && o.rivals <= 3 && (this.rivals = o.rivals), o.diff >= 0 && o.diff <= 2 && (this.diff = o.diff), o.regras === "beta" && (this.regras = "beta"), la.includes(o.civ) && (this.civ = o.civ), la.includes(o.civRivais) && (this.civRivais = o.civRivais), As.includes(o.mapa) && (this.mapa = o.mapa);
    } catch {
    }
    af(() => this.render());
    let a = 0;
    addEventListener("resize", () => {
      this.screen?.k !== "estat" || this.screen.estado.aba !== "grafico" || (clearTimeout(a), a = window.setTimeout(() => this.render(), 150));
    });
  }
  get open() {
    return this.screen !== null;
  }
  get kind() {
    return this.screen?.k ?? null;
  }
  /** a tela inicial; se ela já está aberta (a conta mudou, por exemplo), continua no mesmo passo */
  showStart(t) {
    const a = this.screen?.k === "start" ? this.screen.step : "main";
    this.screen = { k: "start", info: t, step: a }, this.render();
  }
  /** a nuvem respondeu depois: atualiza a tela inicial sem tirar a pessoa do passo em que está */
  updateStart(t) {
    this.screen?.k === "start" && (this.screen.info = t, this.render());
  }
  /** owner: a conta dona do jogo ('' sem conta); acc: a conta em que a pessoa está agora */
  showPause(t, a, o, s, i = !1) {
    this.screen = { k: "pause", minutes: t, quality: a, saved: "", owner: o, acc: s, beta: i }, this.render();
  }
  /** a conta mudou (entrou, saiu ou o jogo passou para a conta): redesenha a pausa */
  updatePause(t, a, o) {
    this.screen?.k === "pause" && (this.screen.owner = t, this.screen.acc = a, o && (this.screen.saved = o), this.render());
  }
  showEnd(t, a, o, s, i, r, n = !0, c) {
    this.screen = { k: "end", result: t, minutes: a, era: o, online: s, fim: i, premio: r, auto: n && !!i && !!r, desc: c }, this.render();
  }
  /** D43: as estatísticas da partida (do cartão de vitória/derrota, sozinho depois de uns segundos, ou do menu olhando) */
  showEstat(t, a, o, s = !1) {
    this.screen = { k: "estat", fim: t, premio: a, estado: { aba: "resumo", serie: 1, tabela: !1 }, rotulo: o, olhar: s }, this.render();
  }
  abrirEstat() {
    const t = this.screen;
    t?.k !== "end" || !t.fim || !t.premio || (t.auto = !1, this.showEstat(t.fim, t.premio, b(this.fimKey(t))));
  }
  fimKey(t) {
    return t.online === "time" ? `end.time.${t.result}` : t.online ? `end.online.${t.result}` : `end.${t.result}`;
  }
  hide() {
    this.screen = null, this.render();
  }
  // ── jogo com um amigo ──
  /** o servidor do jogo com amigo respondeu: os botões de amigo aparecem */
  setAmigoDisponivel(t) {
    t !== this.amigoOn && (this.amigoOn = t, (this.screen?.k === "start" || this.screen?.k === "pause") && this.render());
  }
  get amigoDisponivel() {
    return this.amigoOn;
  }
  /** o convite do anfitrião mudou (na pausa) */
  setConvite(t) {
    this.convite = t, this.screen?.k === "pause" && this.render();
  }
  /** a tela "Entrar no jogo de um amigo": a mensagem de baixo (entrando, erro…) e se está esperando a resposta */
  setAmigoMsg(t, a = !1) {
    this.amigoMsg = t, this.amigoBusy = a;
    const o = this.root.querySelector("#amigo-msg");
    o && (o.textContent = t);
    const s = this.root.querySelector("#btn-entrar-codigo");
    s && (s.disabled = a || !lo.test(this.codigo));
  }
  /** abre a tela inicial já no passo "Entrar no jogo de um amigo" (depois de um erro, por exemplo) */
  showStartAmigo(t) {
    this.screen = { k: "start", info: t, step: "amigo" }, this.render();
  }
  /** o menu de quem está no jogo de um amigo */
  showGuest(t, a, o = null) {
    this.screen = { k: "guest", nome: t, quality: a, papel: o }, this.render();
  }
  showInfo(t, a) {
    this.screen = { k: "info", titulo: t, texto: a }, this.render();
  }
  // ── partida online (M6) ──
  /** o servidor da partida online respondeu: "Jogar online" aparece */
  setOnlineDisponivel(t) {
    t !== this.onlineOn && (this.onlineOn = t, this.screen?.k === "start" && this.render());
  }
  /** a mensagem de baixo nas telas da partida online (criando, entrando, erro…) e se está esperando a resposta */
  setPartidaMsg(t, a = !1) {
    this.partidaMsg = t, this.partidaBusy = a;
    const o = this.root.querySelector("#partida-msg");
    o && (o.textContent = t);
    const s = this.root.querySelector("#btn-entrar-partida");
    s && (s.disabled = a || !lo.test(this.codigoPartida));
    const i = this.root.querySelector("#btn-criar-partida");
    i && (i.disabled = a);
  }
  /** a tela inicial no passo "Jogar online" (depois de um erro, ou ao sair de uma partida) */
  showStartOnline(t) {
    this.screen = { k: "start", info: t, step: "online" }, this.render();
  }
  showLobby(t) {
    this.screen?.k !== "lobby" && (this.vagaEscolhida = -1), this.screen = { k: "lobby", sala: t }, this.partidaBusy = !1, this.render();
  }
  showOnline(t, a) {
    this.screen = { k: "online", quality: t, anfitriao: a }, this.render();
  }
  showOlhar(t, a) {
    this.screen = { k: "olhar", timeVivo: t, estat: a }, this.render();
  }
  /** regras (D34): um toque escolhe; segurar mostra o que a regra tem e o que muda (fica aberto até o próximo toque) */
  segurarRegras(t) {
    const a = this.root.querySelector("#regras-tip");
    if (!a) return;
    const o = (r) => {
      this.dicaRegras = r, a.innerHTML = this.textoRegras(r), a.hidden = !1;
    };
    let s = 0, i = !1;
    this.root.querySelectorAll("[data-regras]").forEach((r) => {
      const n = r.dataset.regras;
      r.onpointerdown = () => {
        i = !1, clearTimeout(s), s = window.setTimeout(() => {
          i = !0, o(n);
        }, 450);
      };
      const c = () => clearTimeout(s);
      r.onpointerup = c, r.onpointercancel = c, r.onpointerleave = c, r.oncontextmenu = (d) => d.preventDefault(), r.onclick = () => {
        if (i) {
          i = !1;
          return;
        }
        this.regras = n, this.dicaRegras = null, t(), this.render();
      };
    });
  }
  textoRegras(t) {
    const a = t === "beta" ? [1, 2, 3, 4, 5] : [1, 2, 3];
    return `<p class="acct-k">${b(`regras.${t}.t`)}</p><ul>${a.map((o) => `<li>${b(`regras.${t}.l${o}`)}</li>`).join("")}</ul>`;
  }
  /** a sala de espera: as vagas com a cor de cada tribo; no 2 contra 2, em dois times */
  vagas(t, a) {
    const o = Hn[t.modo] ?? Hn[1], s = (r) => {
      const n = t.vagas[r] ?? "", c = r === t.eu, d = `<button data-vaga="${r}" class="vaga${n ? "" : " cpu"}" style="--cor:${Xc[r]}" aria-pressed="${this.vagaEscolhida === r}"${a ? "" : ' tabindex="-1"'}><i class="cor" aria-hidden="true"></i><span>${n ? Et(n) : b("sala.computador")}</span>${c ? `<small>${b("sala.voce")}</small>` : ""}</button>`;
      if (!t.civs) return d;
      const h = t.civs[r] ?? "roma", u = c || a && !n;
      return `<div class="vaga-l">${d}<button data-civ-vaga="${r}" class="civ-vaga" aria-label="${Et(b("sala.civ", { civ: b(`civ.${h}`) }))}"${u ? "" : " disabled"}>${Te(Bs[h])}<span>${b(`civ.${h}`)}</span></button></div>`;
    }, i = Array.from({ length: o.vagas }, (r, n) => n);
    return t.modo !== 2 ? `<div class="vagas">${i.map(s).join("")}</div>` : `<div class="vagas times">${[0, 1].map((r) => `<div class="time"><p class="acct-k">${b("sala.time", { n: r + 1 })}</p>${i.filter((n) => o.times[n] === r).map(s).join("")}</div>`).join("")}</div>`;
  }
  /** na pausa do anfitrião: convidar um amigo, o código e quem está jogando junto */
  pauseFriend(t) {
    if (!this.amigoOn || t === "off" || t === "loading") return "";
    const a = this.convite, o = (i) => `<b>${Et(i)}</b>`;
    if (!t.logado) return `<p class="muted small">${b("amigo.semConta")}</p>`;
    if ((!a || a.estado === "erro") && this.escolhendoPapel) {
      const i = (r, n) => `<button id="btn-papel-${r}" class="big papel">${Te(n)}<span>${b(`papel.${r}`)}<small>${b(`papel.${r}.d`)}</small></span></button>`;
      return `<div class="acct on papeis"><p class="acct-l">${b("papel.pergunta")}</p><p class="acct-s">${b("papel.regra")}</p>${i("logistica", "villager")}${i("combate", "army")}<button id="btn-papel-voltar" class="link">${b("papel.voltar")}</button></div>`;
    }
    if (!a || a.estado === "erro") return `${a ? `<p class="saved fail">${b("amigo.erroCriar")}</p>` : ""}<button id="btn-convidar-amigo" class="big">${Te("amigo")}<span>${b("amigo.convidar")}</span></button><p class="muted small">${b("amigo.convidar.d")}</p>`;
    if (a.estado === "criando") return `<p class="muted">${b("amigo.criando")}</p>`;
    const s = a.papel ? `<p class="acct-s papeis-l">${b("papel.dele", { papel: o(b(`papel.${a.papel}`)) })} · ${b("papel.seu", { papel: o(b(`papel.${g0(a.papel)}`)) })}</p>` : "";
    return `<div class="acct on convite"><p class="acct-k">${b("amigo.codigo")}</p><p class="codigo" aria-label="${Et((a.codigo ?? "").split("").join(" "))}">${Et(a.codigo ?? "")}</p>
      ${a.estado === "junto" ? `<p class="acct-l">${b("amigo.jogando", { name: o(a.nome ?? "") })}</p>` : `<p class="acct-s">${b("amigo.instrucoes")}</p><p class="acct-l">${b("amigo.esperando")}</p>`}
      ${s}${a.papel ? `<button id="btn-trocar-papeis" class="acct-btn">${b("papel.trocar")}</button>` : ""}
      <button id="btn-encerrar-convite" class="acct-btn">${b("amigo.encerrar")}</button></div>`;
  }
  soundRows() {
    return ["music", "sfx", "amb"].map((t) => `<div class="opt"><div class="opt-l">${b(`snd.${t}`)}</div><div class="seg">${[0, 1, 2, 3].map((a) => `<button data-${{ music: "musica", sfx: "efeitos", amb: "ambiente" }[t]}="${a}" aria-pressed="${ue.opts[t] === a}">${b(`snd.l${a}`)}</button>`).join("")}</div></div>`).join("");
  }
  lang() {
    return `<div class="seg" role="group" aria-label="${b("lang.label")}"><button id="btn-idioma-en" aria-pressed="${va() === "en"}">EN</button><button id="btn-idioma-pt" aria-pressed="${va() === "pt"}">PT</button></div>`;
  }
  /** na pausa: em que conta este jogo está sendo salvo (fora do site, nada) */
  pauseAccount(t, a) {
    if (a === "off" || a === "loading") return "";
    const o = a.logado ? a.apelido ?? "" : "", s = (r) => `<b>${Et(r)}</b>`, i = `<button id="btn-entrar-conta-pausa" class="acct-btn strong">${b("acct.pauseLogin")}</button>`;
    return t && t === o ? `<div class="acct on small"><p class="acct-l">${b("acct.pauseAccount", { name: s(o) })}</p></div>` : t ? `<div class="acct small warn"><p class="acct-l">${b("acct.pauseOther", { name: s(t) })}</p>${o ? `<button id="btn-perfil-conta-pausa" class="acct-btn">${b("acct.switch")}</button>` : i}</div>` : o ? `<div class="acct on small"><p class="acct-l">${b("acct.pauseAdopt", { name: s(o) })}</p></div>` : `<div class="acct small"><p class="acct-l">${b("acct.pauseNone")}</p>${i}</div>`;
  }
  render() {
    const t = this.screen, a = this.root;
    if (clearTimeout(this.autoFim), a.dataset.open = String(!!t), a.dataset.screen = t?.k ?? "", !t) {
      a.innerHTML = "";
      return;
    }
    if (t.k === "start") {
      const { acc: n, save: c, other: d } = t.info, h = typeof n == "object" && n.logado ? n.apelido ?? "" : "", u = (C) => `<b>${Et(C)}</b>`, f = c ? c.adopt ? b("save.adopt", { name: u(h) }) : h ? b("save.inAccount", { name: u(h) }) : b("save.deviceOnly") : "", m = n === "off" ? "" : n === "loading" ? `<div class="acct"><p class="acct-l">${b("acct.checking")}</p></div>` : n.logado ? `<div class="acct on"><p class="acct-k">${b("acct.yours")}</p><p class="acct-name">${Et(h)}</p><p class="acct-l">${b(t.info.pending ? "acct.looking" : "acct.savesHere")}</p>
            <button id="btn-perfil-conta" class="acct-btn">${b("acct.switch")}</button></div>` : `<div class="acct"><p class="acct-k">${b("acct.none")}</p><p class="acct-l">${b("acct.deviceOnly")}</p>
            <button id="btn-entrar-conta" class="acct-btn strong">${b("acct.login")}</button>
            ${d ? `<p class="acct-s">${b("acct.otherHint", { name: u(d) })}</p>` : `<p class="acct-s">${b("acct.why")}</p>`}</div>`, g = n !== "loading" && !t.info.pending, p = `${m}
        ${g && c ? `<button id="btn-continuar" class="big primary">${b("menu.continue")}<small>${b("menu.saved", { era: gt(`era.${c.meta.era}`, c.meta.civ), y: c.meta.year, r: c.meta.rivals })}${c.meta.tipo ? b(`menu.saved.${c.meta.tipo}`) : ""}${c.meta.regras === "beta" ? ` · ${b("regras.salvo")}` : ""}</small><small class="where">${f}</small></button>` : ""}
        <button id="btn-novo-jogo" class="big${g && c ? "" : " primary"}">${b("menu.new")}</button>
        ${this.amigoOn && n !== "off" ? `<button id="btn-entrar-amigo" class="big">${Te("amigo")}<span>${b("amigo.entrar")}</span></button>` : ""}
        ${this.onlineOn && n !== "off" ? `<button id="btn-jogar-online" class="big">${Te("online")}<span>${b("online.jogar")}</span></button>` : ""}
        <button id="btn-medalhas" class="big">${Te("medalha")}<span>${b("btn.medalhas")}</span></button>`, v = `<p class="acct-k">${b("online.jogar")}</p>
        ${h ? `<p class="acct-s">${b("online.jogar.d")}</p>
          <button id="btn-criar-partida" class="big primary"${this.partidaBusy ? " disabled" : ""}>${Te("online")}<span>${b("online.criar")}</span></button>
          <p class="acct-l">${b("online.digite")}</p>
          <input id="codigo-partida" class="codigo-in" maxlength="4" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-label="${b("online.digite")}" value="${Et(this.codigoPartida)}">
          <button id="btn-entrar-partida" class="big"${this.partidaBusy || !lo.test(this.codigoPartida) ? " disabled" : ""}>${b("online.entrarBtn")}</button>
          <p class="acct-s" id="partida-msg" aria-live="polite">${Et(this.partidaMsg)}</p>` : `<p class="acct-l">${b("online.semConta")}</p><button id="btn-entrar-conta" class="acct-btn strong">${b("acct.login")}</button>`}
        <button id="btn-voltar-inicio" class="link">${b("menu.back")}</button>`, k = `<p class="acct-k">${b("amigo.entrar")}</p>
        ${h ? `<p class="acct-l">${b("amigo.digite")}</p>
          <input id="codigo-amigo" class="codigo-in" maxlength="4" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-label="${b("amigo.codigoCampo")}" value="${Et(this.codigo)}">
          <button id="btn-entrar-codigo" class="big primary"${this.amigoBusy || !lo.test(this.codigo) ? " disabled" : ""}>${b("amigo.entrarBtn")}</button>
          <p class="acct-s" id="amigo-msg" aria-live="polite">${Et(this.amigoMsg)}</p>` : `<p class="acct-l">${b("amigo.semConta")}</p><button id="btn-entrar-conta" class="acct-btn strong">${b("acct.login")}</button>`}
        <button id="btn-voltar-inicio" class="link">${b("menu.back")}</button>`, M = n === "off" ? "" : `<p class="muted small">${h ? b("new.inAccount", { name: u(h) }) : b("new.deviceOnly")}${c && !c.adopt ? " " + b("new.replaces") : ""}</p>`, y = `<div class="opt"><div class="opt-l">${b("civ.label")}</div><div class="seg civs">${la.map((C) => `<button data-civ="${C}" aria-pressed="${this.civ === C}">${Te(Bs[C])}<span>${b(`civ.${C}`)}</span></button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${b("civ.rivais")}</div><div class="seg civs">${[...la, "sorteio"].map((C) => `<button data-civ-rivais="${C}" aria-pressed="${this.civRivais === C}">${C === "sorteio" ? "" : Te(Bs[C])}<span>${b(`civ.${C}`)}</span></button>`).join("")}</div></div>`, T = `<div class="opt"><div class="opt-l">${b("mapa.label")}</div><div class="seg">${As.map((C) => `<button data-mapa="${C}" aria-pressed="${this.mapa === C}">${b(`mapa.${C}`)}</button>`).join("")}</div></div>`, z = `${M}${y}${T}<div class="opt"><div class="opt-l">${b("menu.rivals")}</div><div class="seg">${[1, 2, 3].map((C) => `<button data-rivais="${C}" aria-pressed="${this.rivals === C}">${C}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${b("menu.difficulty")}</div><div class="seg">${[0, 1, 2].map((C) => `<button data-dificuldade="${C}" aria-pressed="${this.diff === C}">${b(`diff.${C}`)}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${b("regras.label")}</div><div class="seg">${["normal", "beta"].map((C) => `<button data-regras="${C}" aria-pressed="${this.regras === C}" title="${b("regras.segure")}">${b(`regras.${C}`)}</button>`).join("")}</div></div>
        <p class="muted small regras-dica">${b("regras.segure")}</p>
        <div class="regras-tip" id="regras-tip" aria-live="polite"${this.dicaRegras ? "" : " hidden"}>${this.dicaRegras ? this.textoRegras(this.dicaRegras) : ""}</div>
        <button id="btn-comecar" class="big primary">${b("menu.start")}</button>
        <button id="btn-voltar-inicio" class="link">${b("menu.back")}</button>`;
      a.innerHTML = `<div class="screen start">
        <div class="brand"><div class="logo">Origines</div><div class="tag">${b("menu.tagline")}</div></div>
        <div class="card panel">${t.step === "main" ? p : t.step === "amigo" ? k : t.step === "online" ? v : z}</div>
        <div class="foot">${this.lang()}<button id="btn-som-inicio" class="snd" title="${b(ue.opts.muted ? "snd.unmute" : "snd.mute")}" aria-label="${b(ue.opts.muted ? "snd.unmute" : "snd.mute")}" aria-pressed="${ue.opts.muted}">${Te(ue.opts.muted ? "mute" : "sound")}</button><span class="credits">${b("menu.credits")}</span></div>
        ${n === "off" ? `<p class="local">${b("menu.local")}</p>` : ""}</div>`;
    } else if (t.k === "pause")
      a.innerHTML = `<div class="screen pause"><div class="card panel">
        <h2>${b("pause.title")}</h2><p class="muted">${b("pause.time", { m: t.minutes })}${t.beta ? ` · ${b("regras.naPartida")}` : ""}</p>
        ${this.pauseAccount(t.owner, t.acc)}
        <button id="btn-voltar-jogo" class="big primary">${b("pause.resume")}</button>
        <button id="btn-salvar" class="big">${b("pause.save")}</button>
        ${t.saved ? `<p class="saved ${t.saved === "fail" ? "fail" : t.saved === "saving" ? "" : t.saved === "other" || t.saved === "localOnly" ? "warn" : "ok"}">${b({ saving: "pause.saving", both: "pause.savedBoth", local: "pause.saved", localOnly: "pause.savedLocalOnly", other: "pause.savedOther", cloudOnly: "pause.savedCloudOnly", fail: "pause.saveFail" }[t.saved], { name: `<b>${Et(t.owner)}</b>` })}</p>` : ""}
        ${this.pauseFriend(t.acc)}
        <div class="opt"><div class="opt-l">${b("q.label")}</div><div class="seg">${hi.map((n, c) => `<button data-qualidade="${n.key}" aria-pressed="${t.quality === c}">${b(`q.${n.key}`)}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${b("lang.label")}</div>${this.lang()}</div>
        ${this.soundRows()}
        <div class="row2"><button id="btn-ajuda-pausa">${b("btn.help")}</button><button id="btn-sair">${b("pause.quit")}</button></div>
      </div></div>`;
    else if (t.k === "guest")
      a.innerHTML = `<div class="screen pause"><div class="card panel">
        <h2>${b("amigo.titulo", { name: Et(t.nome) })}</h2><p class="muted">${b("amigo.noJogoDe", { name: `<b>${Et(t.nome)}</b>` })}</p>
        ${t.papel ? `<p class="papel-guest">${b("papel.seuPapel", { papel: `<b>${b(`papel.${t.papel}`)}</b>` })}<br><small>${b(`papel.${t.papel}.d`)}</small></p>` : ""}
        <button id="btn-voltar-jogo" class="big primary">${b("pause.resume")}</button>
        <div class="opt"><div class="opt-l">${b("q.label")}</div><div class="seg">${hi.map((n, c) => `<button data-qualidade="${n.key}" aria-pressed="${t.quality === c}">${b(`q.${n.key}`)}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${b("lang.label")}</div>${this.lang()}</div>
        ${this.soundRows()}
        <div class="row2"><button id="btn-ajuda-pausa">${b("btn.help")}</button><button id="btn-sair-amigo">${b("amigo.sair")}</button></div>
      </div></div>`;
    else if (t.k === "lobby") {
      const n = t.sala, c = n.eu === n.criador, d = n.vagas.filter(Boolean).length, h = n.vagas[n.criador] ?? "", u = [1, 2, 3, 4].map((p) => `<button data-modo="${p}" aria-pressed="${n.modo === p}">${b(`modo.${p}`)}</button>`).join(""), f = [0, 1, 2].map((p) => `<button data-dif-partida="${p}" aria-pressed="${n.dif === p}">${b(`diff.${p}`)}</button>`).join(""), m = ["normal", "beta"].map((p) => `<button data-regras-partida="${p}" aria-pressed="${n.regras === p}">${b(`regras.${p}`)}</button>`).join(""), g = n.mapa ? As.map((p) => `<button data-mapa-partida="${p}" aria-pressed="${n.mapa === p}">${b(`mapa.${p}`)}</button>`).join("") : "";
      a.innerHTML = `<div class="screen lobby"><div class="card panel">
        <h2>${b("sala.titulo")}</h2>
        <div class="acct on convite"><p class="acct-k">${b("sala.codigo")}</p><p class="codigo" aria-label="${Et(n.codigo.split("").join(" "))}">${Et(n.codigo)}</p><p class="acct-s">${b("sala.instrucoes")}</p></div>
        ${c ? `<div class="opt"><div class="opt-l">${b("sala.modo")}</div><div class="seg modos">${u}</div></div>
          <div class="opt"><div class="opt-l">${b("sala.dif")}</div><div class="seg">${f}</div></div>
          <div class="opt"><div class="opt-l">${b("regras.label")}</div><div class="seg">${m}</div></div>${g ? `
          <div class="opt"><div class="opt-l">${b("mapa.label")}</div><div class="seg">${g}</div></div>` : ""}` : `<p class="acct-l">${b(`modo.${n.modo}`)} · ${b("sala.dif")}: ${b(`diff.${n.dif}`)} · ${b("regras.label")}: ${b(`regras.${n.regras}`)}${n.mapa ? ` · ${b("mapa.label")}: ${b(`mapa.${n.mapa}`)}` : ""}</p>`}
        ${n.regras === "beta" ? `<div class="regras-tip">${this.textoRegras("beta")}</div>` : ""}
        <p class="muted small">${b(`modo.${n.modo}.d`)}</p>
        ${this.vagas(n, c)}
        ${n.civs ? `<p class="muted small">${b(c ? "sala.civs.criador" : "sala.civs")}</p>` : ""}
        ${c ? `<p class="muted small">${b("sala.trocar")}</p><button id="btn-comecar-partida" class="big primary"${d < 2 ? " disabled" : ""}>${b("sala.comecar")}</button>${d < 2 ? `<p class="muted small">${b("sala.precisa")}</p>` : ""}` : `<p class="acct-l">${b("sala.esperando", { name: `<b>${Et(h)}</b>` })}</p>`}
        <p class="acct-s" id="partida-msg" aria-live="polite">${Et(this.partidaMsg)}</p>
        <button id="btn-sair-sala" class="link">${b("sala.sair")}</button>
      </div></div>`;
    } else if (t.k === "online")
      a.innerHTML = `<div class="screen pause"><div class="card panel">
        <h2>${b("online.titulo")}</h2><p class="muted">${b(t.anfitriao ? "online.pausadoTodos" : "online.naoPausa")}</p>
        <button id="btn-voltar-jogo" class="big primary">${b("pause.resume")}</button>
        <div class="opt"><div class="opt-l">${b("q.label")}</div><div class="seg">${hi.map((n, c) => `<button data-qualidade="${n.key}" aria-pressed="${t.quality === c}">${b(`q.${n.key}`)}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${b("lang.label")}</div>${this.lang()}</div>
        ${this.soundRows()}
        <div class="row2"><button id="btn-ajuda-pausa">${b("btn.help")}</button><button id="btn-sair-partida">${b("online.sair")}</button></div>
        <p class="muted small">${b("online.sair.d")}</p>
      </div></div>`;
    else if (t.k === "olhar")
      a.innerHTML = `<div class="screen end defeat"><div class="card panel">
        <h2>${b("online.perdeu")}</h2><p>${b(t.timeVivo ? "online.perdeu.time" : "online.perdeu.d")}</p>
        ${t.estat ? `<button id="btn-olhar-estatisticas" class="big">${Te("grafico")}<span>${b("fim.estat")}</span></button>` : ""}
        <button id="btn-olhar-partida" class="big primary">${b("online.olhar")}</button>
        <button id="btn-sair-partida" class="big">${b("online.sair")}</button>
      </div></div>`;
    else if (t.k === "info")
      a.innerHTML = `<div class="screen end"><div class="card panel">
        <h2>${Et(t.titulo)}</h2><p>${Et(t.texto)}</p>
        <button id="btn-fim-menu" class="big primary">${b("end.menu")}</button>
      </div></div>`;
    else if (t.k === "estat")
      a.innerHTML = Ev(t.fim, t.premio, t.estado, t.rotulo, t.olhar), t.estado.aba === "grafico" && !t.estado.tabela && Fv(a, t.fim, t.estado.serie), t.estado.aba === "resumo" && !t.premio.tocou && t.premio.ganhas.length && (t.premio.tocou = !0, Ka(`medalha.${Math.max(...t.premio.ganhas.map((n) => n.nivel))}`));
    else if (t.k === "medalhas")
      a.innerHTML = Rv(pf());
    else {
      const n = this.fimKey(t), c = !!t.fim && !!t.premio;
      a.innerHTML = `<div class="screen end ${t.result}"><div class="card panel${c ? " fim2" : ""}">
        <div class="fim-info"><h2>${b(n)}</h2><p>${t.desc ? Et(t.desc) : b(`${n}.d`)}</p><p class="muted">${gt(`era.${t.era}`, t.fim?.tribos[t.fim.me]?.civ)} · ${b("pause.time", { m: t.minutes })}</p>
        ${c ? `<p class="titulo-fim">${b("fim.titulo", { t: `<b>${Et(vf(t.fim))}</b>` })}</p>${Pv(t.premio)}` : ""}</div>
        <div class="fim-botoes">${c ? `<button id="btn-fim-estatisticas" class="big primary${t.auto ? " auto" : ""}">${Te("grafico")}<span>${b("fim.estat")}</span></button>` : ""}
        <button id="btn-fim-menu" class="big${c ? "" : " primary"}">${b("end.menu")}</button>
        <button id="btn-continuar-olhando" class="big">${b("end.watch")}</button></div>
      </div></div>`, t.auto && (this.autoFim = window.setTimeout(() => this.abrirEstat(), xb), a.querySelector(".card")?.addEventListener("pointerdown", () => {
        this.screen?.k === "end" && this.screen.auto && (this.screen.auto = !1, clearTimeout(this.autoFim), a.querySelector("#btn-fim-estatisticas")?.classList.remove("auto"));
      }, { capture: !0 }));
    }
    const o = (n, c) => a.querySelectorAll(n).forEach((d) => d.onclick = () => c(d)), s = () => {
      try {
        localStorage.setItem(kh, JSON.stringify({ rivals: this.rivals, diff: this.diff, regras: this.regras, civ: this.civ, civRivais: this.civRivais, mapa: this.mapa }));
      } catch {
      }
    };
    o("#btn-idioma-en", () => ch("en")), o("#btn-idioma-pt", () => ch("pt")), o("#btn-continuar", () => this.act.cont()), o("#btn-novo-jogo", () => {
      this.screen?.k === "start" && (this.screen.step = "new", this.render());
    }), o("#btn-voltar-inicio", () => {
      this.screen?.k === "start" && (this.screen.step = "main", this.dicaRegras = null, this.render());
    }), o("[data-rivais]", (n) => {
      this.rivals = Number(n.dataset.rivais), s(), this.render();
    }), o("[data-dificuldade]", (n) => {
      this.diff = Number(n.dataset.dificuldade), s(), this.render();
    }), o("[data-civ]", (n) => {
      const c = n.dataset.civ;
      this.civ = la.includes(c) ? c : "roma", s(), this.render();
    }), o("[data-mapa]", (n) => {
      const c = n.dataset.mapa;
      this.mapa = As.includes(c) ? c : "lacio", s(), this.render();
    }), o("[data-civ-rivais]", (n) => {
      const c = n.dataset.civRivais;
      this.civRivais = la.includes(c) ? c : "sorteio", s(), this.render();
    }), o("#btn-comecar", () => {
      this.dicaRegras = null, this.act.start({ rivals: this.rivals, difficulty: this.diff, regras: this.regras, civ: this.civ, civRivais: this.civRivais, mapa: this.mapa });
    }), this.segurarRegras(s), o("#btn-voltar-jogo", () => this.act.resume()), o("#btn-salvar", async () => {
      if (this.screen?.k !== "pause" || this.screen.saved === "saving") return;
      this.screen.saved = "saving", this.render();
      const n = await this.act.save();
      this.screen?.k === "pause" && (this.screen.saved = n, this.render());
    }), o("#btn-entrar-conta", () => this.act.login()), o("#btn-entrar-conta-pausa", () => this.act.loginPause()), o("#btn-perfil-conta-pausa", () => this.act.profile()), o("#btn-perfil-conta", () => this.act.profile()), o("[data-qualidade]", (n) => {
      const c = hi.findIndex((d) => d.key === n.dataset.qualidade);
      c >= 0 && (this.screen?.k === "pause" || this.screen?.k === "guest" || this.screen?.k === "online") && (this.screen.quality = c, this.act.quality(c), this.render());
    }), o("#btn-entrar-amigo", () => {
      this.screen?.k === "start" && (this.screen.step = "amigo", this.amigoMsg = "", this.amigoBusy = !1, this.render());
    }), o("#btn-entrar-codigo", () => {
      lo.test(this.codigo) && !this.amigoBusy && this.act.entrarAmigo(this.codigo);
    }), o("#btn-convidar-amigo", () => {
      this.escolhendoPapel = !0, this.render();
    }), o("#btn-papel-logistica", () => {
      this.escolhendoPapel = !1, this.act.convidar("logistica");
    }), o("#btn-papel-combate", () => {
      this.escolhendoPapel = !1, this.act.convidar("combate");
    }), o("#btn-papel-voltar", () => {
      this.escolhendoPapel = !1, this.render();
    }), o("#btn-trocar-papeis", () => this.act.trocarPapeis()), o("#btn-encerrar-convite", () => this.act.encerrarConvite()), o("#btn-sair-amigo", () => this.act.sairAmigo()), o("#btn-jogar-online", () => {
      this.screen?.k === "start" && (this.screen.step = "online", this.partidaMsg = "", this.partidaBusy = !1, this.render());
    }), o("#btn-criar-partida", () => {
      this.partidaBusy || this.act.criarPartida();
    }), o("#btn-entrar-partida", () => {
      lo.test(this.codigoPartida) && !this.partidaBusy && this.act.entrarPartida(this.codigoPartida);
    }), o("[data-modo]", (n) => {
      this.screen?.k === "lobby" && this.act.cfgPartida(Number(n.dataset.modo), this.screen.sala.dif, this.screen.sala.regras, this.screen.sala.mapa);
    }), o("[data-dif-partida]", (n) => {
      this.screen?.k === "lobby" && this.act.cfgPartida(this.screen.sala.modo, Number(n.dataset.difPartida), this.screen.sala.regras, this.screen.sala.mapa);
    }), o("[data-regras-partida]", (n) => {
      this.screen?.k === "lobby" && this.act.cfgPartida(this.screen.sala.modo, this.screen.sala.dif, n.dataset.regrasPartida === "beta" ? "beta" : "normal", this.screen.sala.mapa);
    }), o("[data-mapa-partida]", (n) => {
      if (this.screen?.k === "lobby") {
        const c = n.dataset.mapaPartida;
        this.act.cfgPartida(this.screen.sala.modo, this.screen.sala.dif, this.screen.sala.regras, As.includes(c) ? c : "lacio");
      }
    }), o("[data-civ-vaga]", (n) => {
      if (this.screen?.k !== "lobby") return;
      const c = Number(n.dataset.civVaga), d = this.screen.sala.civs?.[c] ?? "roma";
      this.act.civVaga(la[(la.indexOf(d) + 1) % la.length], c);
    }), o("[data-vaga]", (n) => {
      if (this.screen?.k !== "lobby" || this.screen.sala.eu !== this.screen.sala.criador) return;
      const c = Number(n.dataset.vaga), d = this.vagaEscolhida;
      if (d < 0) {
        this.vagaEscolhida = c, this.render();
        return;
      }
      if (this.vagaEscolhida = -1, d === c) {
        this.render();
        return;
      }
      this.act.trocarVagas(d, c);
    }), o("#btn-comecar-partida", () => this.act.comecarPartida()), o("#btn-sair-sala", () => this.act.sairPartida()), o("#btn-sair-partida", () => this.act.sairPartida()), o("#btn-olhar-partida", () => this.act.olharPartida()), o("#btn-olhar-estatisticas", () => {
      this.screen?.k === "olhar" && this.screen.estat?.();
    });
    const i = a.querySelector("#codigo-partida");
    i && (i.oninput = () => {
      const n = ph(i.value);
      i.value !== n && (i.value = n), this.codigoPartida = n, this.setPartidaMsg(this.partidaBusy ? this.partidaMsg : "", this.partidaBusy);
    }, i.onkeydown = (n) => {
      n.key === "Enter" && lo.test(this.codigoPartida) && !this.partidaBusy && this.act.entrarPartida(this.codigoPartida);
    });
    const r = a.querySelector("#codigo-amigo");
    r && (r.oninput = () => {
      const n = ph(r.value);
      r.value !== n && (r.value = n), this.codigo = n, this.setAmigoMsg(this.amigoBusy ? this.amigoMsg : "", this.amigoBusy);
    }, r.onkeydown = (n) => {
      n.key === "Enter" && lo.test(this.codigo) && !this.amigoBusy && this.act.entrarAmigo(this.codigo);
    }, this.amigoBusy || setTimeout(() => r.focus({ preventScroll: !0 }), 50)), o("#btn-ajuda-pausa", () => this.act.help()), o("#btn-som-inicio", () => {
      ue.toggleMute(), this.render();
    }), o("[data-musica]", (n) => {
      ue.setOpts({ music: Number(n.dataset.musica), muted: !1 }), this.render();
    }), o("[data-efeitos]", (n) => {
      ue.setOpts({ sfx: Number(n.dataset.efeitos), muted: !1 }), this.render();
    }), o("[data-ambiente]", (n) => {
      ue.setOpts({ amb: Number(n.dataset.ambiente), muted: !1 }), this.render();
    }), o("#btn-sair", () => this.act.quit()), o("#btn-fim-menu", () => this.act.toMenu()), o("#btn-fim-estatisticas", () => this.abrirEstat()), o("[data-aba]", (n) => {
      const c = n.dataset.aba;
      this.screen?.k === "estat" && gf.includes(c) && (this.screen.estado.aba = c, this.render(), this.root.querySelector(`[data-aba="${c}"]`)?.focus({ preventScroll: !0 }));
    }), o("[data-grafico]", (n) => {
      const c = Number(n.dataset.grafico);
      this.screen?.k === "estat" && c >= 0 && c <= 3 && (this.screen.estado.serie = c, this.render(), this.root.querySelector(`[data-grafico="${c}"]`)?.focus({ preventScroll: !0 }));
    }), o("#btn-grafico-tabela", () => {
      this.screen?.k === "estat" && (this.screen.estado.tabela = !this.screen.estado.tabela, this.render());
    }), o("#btn-medalhas", () => {
      this.screen = { k: "medalhas", volta: this.screen }, this.render();
    }), o("#btn-medalhas-voltar", () => {
      this.screen?.k === "medalhas" && (this.screen = this.screen.volta, this.render());
    }), o("#btn-continuar-olhando", () => this.act.watch()), a.querySelector(".primary")?.focus({ preventScroll: !0 });
  }
}
function kb(e, t, a, o) {
  const s = a.filter((h) => e.isUnit(h) && e.owner[h] === t), i = s.filter((h) => e.kind[h] === Ce.villager), r = s.filter((h) => e.kind[h] !== Ce.villager), n = Math.round(o.x * 256), c = Math.round(o.z * 256), d = (h) => h.length ? [{ type: "move", player: t, ids: h, x: n, z: c }] : [];
  if (o.kind === "tile" && i.length) return { cmds: [{ type: "gather", player: t, ids: i, k: o.k }, ...d(r)], ping: "work" };
  if (o.kind === "building" && e.alive[o.e]) {
    const h = o.e;
    return e.owner[h] === t ? { cmds: [...i.length ? [{ type: "work", player: t, ids: i, target: h }] : [], ...d(r)], ping: i.length ? "work" : "move" } : { cmds: [{ type: "attack", player: t, ids: s, target: h }], ping: "attack" };
  }
  if (o.kind === "unit" && e.alive[o.e]) {
    const h = o.e;
    if (e.kind[h] === Ne) return { cmds: [...i.length ? [{ type: "work", player: t, ids: i, target: h }] : [], ...d(r)], ping: i.length ? "work" : "move" };
    if (e.owner[h] !== t && (e.owner[h] === tt || e.hostile(t, e.owner[h]))) return { cmds: [{ type: "attack", player: t, ids: s, target: h }], ping: "attack" };
  }
  return { cmds: d(s), ping: "move" };
}
const Ab = (e, t) => {
  for (const a of t) if (e.isUnit(a) && e.kind[a] === Ce.villager) return !0;
  return !1;
}, zb = {
  pt: [
    "Segundo a lenda, Roma foi fundada pelos gêmeos Rômulo e Remo, em 753 a.C.",
    "A água chegava a Roma por 11 aquedutos, e um deles, a Água Virgem, funciona até hoje.",
    "O primeiro aqueduto de Roma, a Água Ápia, é de 312 a.C.",
    "Os romanos fizeram mais de 80 mil quilômetros de estradas de pedra.",
    "A Via Ápia, começada em 312 a.C., existe até hoje e dá para andar nela.",
    "O Coliseu tinha lugar para umas 50 mil pessoas.",
    "Um toldo enorme, o velário, fazia sombra no Coliseu, e marinheiros puxavam as cordas.",
    "O Circo Máximo, onde corriam as bigas, cabia mais de 150 mil pessoas.",
    "A cúpula do Panteão é de concreto romano e está de pé há quase 1.900 anos.",
    "Os números romanos não tinham o zero.",
    "Julho e agosto têm esse nome por causa de Júlio César e do imperador Augusto.",
    "Na Saturnália, em dezembro, os romanos trocavam presentes e faziam festa.",
    "Roma tinha bombeiros: os vigiles, criados pelo imperador Augusto.",
    "Uma legião romana tinha uns 5 mil soldados.",
    "Na tartaruga, os legionários juntavam os escudos por cima e dos lados, como um casco.",
    "As crianças romanas brincavam com nozes, como se fossem bolinhas de gude.",
    "Os romanos escreviam em tabuinhas de cera, com um estilete de ponta fina.",
    "O latim, a língua dos romanos, deu origem ao português.",
    "O Império Romano chegou ao maior tamanho com o imperador Trajano, em 117 d.C.",
    "O denário, a moeda de prata de Roma, apareceu por volta de 211 a.C.",
    "As termas romanas tinham salas de água quente, morna e fria.",
    "Toda noite, os soldados romanos em marcha montavam um acampamento com fosso e estacas.",
    'SPQR quer dizer "o Senado e o Povo Romano".',
    "Conta a lenda que os gansos do Capitólio acordaram os romanos num ataque dos gauleses.",
    "A coluna de Trajano tem uma faixa em espiral que conta, em figuras, duas guerras.",
    "No censo, Roma contava os cidadãos e o que cada um tinha."
  ],
  en: [
    "Legend says Rome was founded by the twins Romulus and Remus, in 753 BC.",
    "Water reached Rome through 11 aqueducts, and one of them, the Aqua Virgo, still works today.",
    "Rome's first aqueduct, the Aqua Appia, dates from 312 BC.",
    "The Romans built more than 80,000 kilometres of stone roads.",
    "The Appian Way, begun in 312 BC, still exists and you can walk on it.",
    "The Colosseum had room for about 50,000 people.",
    "A huge awning, the velarium, shaded the Colosseum, and sailors pulled its ropes.",
    "The Circus Maximus, where chariots raced, held more than 150,000 people.",
    "The Pantheon's dome is made of Roman concrete and has stood for almost 1,900 years.",
    "Roman numerals had no zero.",
    "July and August are named after Julius Caesar and the emperor Augustus.",
    "At the Saturnalia, in December, Romans gave each other presents and threw parties.",
    "Rome had firefighters: the vigiles, created by the emperor Augustus.",
    "A Roman legion had about 5,000 soldiers.",
    "In the tortoise, legionaries joined their shields above and around them, like a shell.",
    "Roman children played with nuts, as if they were marbles.",
    "Romans wrote on wax tablets, with a sharp stylus.",
    "Latin, the language of the Romans, gave rise to Portuguese, Spanish, Italian and French.",
    "The Roman Empire reached its largest size under the emperor Trajan, in AD 117.",
    "The denarius, the silver coin of Rome, appeared around 211 BC.",
    "Roman baths had hot, warm and cold rooms.",
    "Every night, Roman soldiers on the march built a camp with a ditch and stakes.",
    'SPQR means "the Senate and People of Rome".',
    "Legend says the geese of the Capitol woke the Romans during an attack by the Gauls.",
    "Trajan's Column has a spiral band that tells the story of two wars in pictures.",
    "In the census, Rome counted its citizens and what each one owned."
  ]
}, Tb = {
  pt: [
    '"Faraó" quer dizer "casa grande": era o nome do palácio do rei.',
    "Por uns 3.800 anos, a Grande Pirâmide foi a construção mais alta do mundo.",
    "Quem construiu as pirâmides eram trabalhadores pagos, que moravam numa vila ao lado.",
    "A Grande Pirâmide tem mais de 2 milhões de blocos de pedra.",
    "Os hieróglifos tinham centenas de desenhos: bichos, pessoas, plantas e objetos.",
    "A Pedra de Roseta ajudou Champollion a ler os hieróglifos, em 1822.",
    'O papiro, a "folha de papel" do Egito, era feito de uma planta do Nilo.',
    "Os egípcios adoravam gatos, e a deusa Bastet era mostrada como uma gata.",
    "O ano egípcio tinha 365 dias: 12 meses de 30 dias e mais 5 dias de festa.",
    "Homens e mulheres do Egito pintavam os olhos com kohl, que também protegia do sol forte.",
    "Os egípcios jogavam Senet, um jogo de tabuleiro com 30 casas.",
    'Os egípcios chamavam a Núbia de "terra do arco", pelos seus grandes arqueiros.',
    "No Antigo Império, contava-se o gado de 2 em 2 anos para cobrar os impostos.",
    "Hatshepsut foi uma mulher faraó e mandou uma grande viagem à terra de Punt.",
    "Ramsés II foi faraó por 66 anos.",
    "Nos anos 1960, os templos de Abu Simbel foram cortados em blocos e levados para um lugar mais alto.",
    "Cleópatra viveu mais perto do nosso tempo do que do tempo em que fizeram a Grande Pirâmide.",
    "Os carros de guerra egípcios levavam dois soldados: o cocheiro e o arqueiro.",
    "O cavalo só chegou ao Egito por volta de 1650 a.C.",
    "A Esfinge de Gizé tem corpo de leão e cabeça de gente.",
    "Um papiro de uns 3.600 anos ensina os médicos a cuidar de 48 tipos de ferimentos.",
    "O Egito não usava moedas: o valor das coisas era medido em deben, um peso de cobre.",
    "As trombetas de Tutancâmon ainda tocam: são as mais antigas do mundo.",
    "Um obelisco era feito de uma pedra só, às vezes com quase 30 metros de altura.",
    "Narmer uniu o Alto e o Baixo Egito, e o rei passou a usar uma coroa dupla.",
    "O shaduf, uma alavanca com balde, tirava a água do Nilo para regar os campos."
  ],
  en: [
    `"Pharaoh" means "great house": it was the name of the king's palace.`,
    "For about 3,800 years, the Great Pyramid was the tallest building in the world.",
    "The pyramids were built by paid workers, who lived in a village next to them.",
    "The Great Pyramid has more than 2 million stone blocks.",
    "Hieroglyphs had hundreds of signs: animals, people, plants and objects.",
    "The Rosetta Stone helped Champollion read hieroglyphs, in 1822.",
    'Papyrus, the "paper" of Egypt, was made from a plant that grows by the Nile.',
    "Egyptians loved cats, and the goddess Bastet was shown as a cat.",
    "The Egyptian year had 365 days: 12 months of 30 days and 5 more days of festivals.",
    "Egyptian men and women painted their eyes with kohl, which also protected them from the strong sun.",
    "Egyptians played Senet, a board game with 30 squares.",
    'Egyptians called Nubia "the land of the bow", because of its great archers.',
    "In the Old Kingdom, cattle were counted every 2 years to collect taxes.",
    "Hatshepsut was a female pharaoh who sent a great expedition to the land of Punt.",
    "Ramesses II was pharaoh for 66 years.",
    "In the 1960s, the temples of Abu Simbel were cut into blocks and moved to higher ground.",
    "Cleopatra lived closer to our time than to the time the Great Pyramid was built.",
    "Egyptian war chariots carried two soldiers: the driver and the archer.",
    "The horse only reached Egypt around 1650 BC.",
    "The Sphinx of Giza has the body of a lion and a human head.",
    "A papyrus about 3,600 years old teaches doctors how to treat 48 kinds of injuries.",
    "Egypt did not use coins: the value of things was measured in deben, a weight of copper.",
    "Tutankhamun's trumpets can still be played: they are the oldest in the world.",
    "An obelisk was made of a single stone, sometimes almost 30 metres tall.",
    "Narmer united Upper and Lower Egypt, and the king began to wear a double crown.",
    "The shaduf, a lever with a bucket, lifted water from the Nile to water the fields."
  ]
}, Cb = {
  pt: [
    "O Nilo é um dos rios mais compridos do mundo: tem mais de 6.600 quilômetros.",
    "Todo ano o Nilo enchia e deixava nos campos uma lama preta e boa para plantar.",
    'Os egípcios chamavam o seu país de Kemet, "a terra preta", por causa da lama do Nilo.',
    'O deserto era a "terra vermelha", e o vale do Nilo, a "terra preta".',
    "O hipopótamo, bicho do Nilo, era um perigo para os barcos dos pescadores.",
    "O crocodilo do Nilo era o bicho do deus Sobek.",
    "O íbis, uma ave do Nilo, era o bicho do deus Thoth, o deus da escrita.",
    "Os barcos desciam o Nilo com a correnteza e subiam com o vento, de vela aberta."
  ],
  en: [
    "The Nile is one of the longest rivers in the world: more than 6,600 kilometres.",
    "Every year the Nile flooded and left a black mud on the fields that was good for planting.",
    'Egyptians called their country Kemet, "the black land", because of the mud of the Nile.',
    'The desert was the "red land", and the Nile valley, the "black land".',
    "The hippopotamus, an animal of the Nile, was a danger to fishermen's boats.",
    "The Nile crocodile was the animal of the god Sobek.",
    "The ibis, a bird of the Nile, was the animal of Thoth, the god of writing.",
    "Boats went down the Nile with the current and came back up with the wind in their sails."
  ]
}, $b = {
  pt: [
    "Os primeiros Jogos Olímpicos que conhecemos foram em 776 a.C., em Olímpia.",
    'A primeira prova dos Jogos era uma corrida de uns 192 metros: dela vem a palavra "estádio".',
    "O primeiro campeão olímpico conhecido, Corebo, era cozinheiro.",
    "O prêmio dos Jogos Olímpicos era uma coroa de folhas de oliveira.",
    "Em Olímpia também havia corridas só de meninas, nos jogos de Hera.",
    "Nos Jogos havia até uma corrida de soldados, de capacete e escudo.",
    '"Democracia" é uma palavra grega que quer dizer "poder do povo".',
    'A palavra "alfabeto" vem das duas primeiras letras gregas: alfa e beta.',
    "Os gregos pintavam os templos e as estátuas de azul, vermelho e dourado.",
    "As moedas de prata de Atenas tinham uma coruja, a ave da deusa Atena.",
    "Diz o mito que Hermes fez a primeira lira com o casco de uma tartaruga.",
    "Alexandre domou o cavalo Bucéfalo ainda menino: o cavalo tinha medo da própria sombra.",
    "Eratóstenes calculou o tamanho da Terra, há mais de 2.200 anos, medindo sombras.",
    "O túnel de Eupalino foi cavado dos dois lados da montanha, e as turmas se encontraram no meio.",
    "O teatro de Epidauro tem lugar para umas 14 mil pessoas e ainda é usado hoje.",
    '"Lacônico", quem fala pouco, vem da Lacônia, a terra dos espartanos.',
    "O Partenon, o templo de Atena na Acrópole, levou uns 15 anos para ficar pronto.",
    "Dentro do Partenon havia uma estátua de Atena de uns 12 metros, de ouro e marfim.",
    "A maratona de hoje lembra um mensageiro que correu de Maratona até Atenas.",
    "Os gregos assistiam ao teatro ao ar livre, e os atores usavam máscaras.",
    'Conta-se que Arquimedes gritou "Eureka!" ("achei!") quando teve uma ideia no banho.',
    'A palavra "música" vem das Musas, as nove deusas das artes.',
    "As crianças gregas escreviam em tábuas cobertas de cera, que dava para alisar e usar de novo.",
    "Alexandre fundou várias cidades chamadas Alexandria; a do Egito existe até hoje.",
    "A biblioteca de Alexandria queria ter uma cópia de todos os livros do mundo.",
    "Os médicos de hoje ainda fazem o juramento de Hipócrates, um médico grego."
  ],
  en: [
    "The first Olympic Games we know of were held in 776 BC, at Olympia.",
    'The first event of the Games was a race of about 192 metres: the word "stadium" comes from it.',
    "The first known Olympic champion, Koroibos, was a cook.",
    "The prize of the Olympic Games was a crown of olive leaves.",
    "At Olympia there were also races just for girls, in the games of Hera.",
    "The Games even had a race for soldiers, with helmet and shield.",
    '"Democracy" is a Greek word that means "power of the people".',
    'The word "alphabet" comes from the first two Greek letters: alpha and beta.',
    "The Greeks painted their temples and statues blue, red and gold.",
    "The silver coins of Athens had an owl, the bird of the goddess Athena.",
    "The myth says Hermes made the first lyre from the shell of a tortoise.",
    "Alexander tamed the horse Bucephalus as a boy: the horse was afraid of its own shadow.",
    "Eratosthenes worked out the size of the Earth over 2,200 years ago by measuring shadows.",
    "The tunnel of Eupalinos was dug from both sides of a mountain, and the teams met in the middle.",
    "The theater of Epidaurus has seats for about 14,000 people and is still used today.",
    '"Laconic", someone who says little, comes from Laconia, the land of the Spartans.',
    "The Parthenon, the temple of Athena on the Acropolis, took about 15 years to build.",
    "Inside the Parthenon stood a statue of Athena about 12 metres tall, of gold and ivory.",
    "Today's marathon recalls a messenger who ran from Marathon to Athens.",
    "The Greeks watched plays in open-air theaters, and the actors wore masks.",
    'They say Archimedes shouted "Eureka!" ("I found it!") when he had an idea in the bath.',
    'The word "music" comes from the Muses, the nine goddesses of the arts.',
    "Greek children wrote on tablets covered with wax, which could be smoothed and used again.",
    "Alexander founded several cities called Alexandria; the one in Egypt still exists.",
    "The Library of Alexandria wanted to have a copy of every book in the world.",
    "Doctors today still take the Hippocratic Oath, named after a Greek doctor."
  ]
}, Sb = {
  pt: [
    "A Ática, a região de Atenas, é uma ponta de terra com mar de três lados.",
    "O mármore branco do Partenon veio do monte Pentélico, ali perto de Atenas.",
    "Das minas de prata do Láurion, Atenas tirou a prata das suas moedas de coruja.",
    "Com a prata do Láurion, Atenas construiu uma frota de 200 navios.",
    "O mel do monte Himeto, perto de Atenas, era famoso em toda a Grécia.",
    "Diz o mito que Atena deu a primeira oliveira a Atenas, e assim ganhou a cidade.",
    "No cabo Súnio, na ponta da Ática, fica um templo de Poseidon, o deus do mar.",
    "O Pireu era o porto de Atenas, ligado à cidade por dois muros compridos."
  ],
  en: [
    "Attica, the region of Athens, is a point of land with sea on three sides.",
    "The white marble of the Parthenon came from Mount Pentelicus, near Athens.",
    "From the silver mines of Laurion, Athens got the silver for its owl coins.",
    "With the silver of Laurion, Athens built a fleet of 200 ships.",
    "The honey of Mount Hymettus, near Athens, was famous all over Greece.",
    "The myth says Athena gave Athens the first olive tree, and so the city became hers.",
    "At Cape Sounion, at the tip of Attica, stands a temple of Poseidon, god of the sea.",
    "Piraeus was the port of Athens, joined to the city by two long walls."
  ]
}, Pb = { roma: zb, egito: Tb, grecia: $b, nilo: Cb, atica: Sb }, Rf = "origines_curiosidades", Eb = 12;
function wb() {
  try {
    const e = JSON.parse(localStorage.getItem(Rf) ?? "{}");
    return e && typeof e == "object" ? e : {};
  } catch {
    return {};
  }
}
function Ib(e) {
  try {
    localStorage.setItem(Rf, JSON.stringify(e));
  } catch {
  }
}
function Ob(e, t) {
  return t !== "lacio" ? [e, t] : [e];
}
function Rb(e, t, a, o = 3, s = Math.random) {
  const i = wb(), r = [], n = Ob(e, t);
  for (let c = 0; c < o; c++) {
    const d = n.length > 1 && c === 1 ? n[1] : n[0], h = Pb[d][a], u = i[d] ?? [];
    let f = h.map((g, p) => p).filter((g) => !u.includes(g));
    f.length || (i[d] = [], f = h.map((g, p) => p));
    const m = f[Math.floor(s() * f.length)];
    r.push(h[m]), i[d] = [...(i[d] ?? []).filter((g) => g !== m), m].slice(-Math.min(Eb, h.length - 1));
  }
  return Ib(i), r;
}
const G0 = 3, qb = 3e3, Nb = 350, Ah = (e) => e.replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]);
function Bb(e, t, a, o = qb) {
  const s = Rb(e, t, va() === "pt" ? "pt" : "en", G0), i = document.createElement("div");
  i.id = "carregando", i.className = "carregando", i.setAttribute("role", "dialog"), i.setAttribute("aria-modal", "true"), i.setAttribute("aria-label", b("carregando.titulo")), i.innerHTML = `<div class="carregando-meio">
      <div class="carregando-ic">${Te(Bs[e])}</div>
      <div class="carregando-t">${Ah(b("carregando.titulo"))}</div>
      <div class="carregando-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
      <div class="carregando-voce">${Ah(b("carregando.voce"))}</div>
      <p class="carregando-frase" role="status" aria-live="polite"></p>
    </div>`, document.body.appendChild(i);
  const r = i.querySelector(".carregando-frase"), n = i.querySelector(".carregando-barra"), c = n.querySelector("i"), d = (C) => C.stopPropagation();
  addEventListener("keydown", d, !0);
  let h = 0, u = 0, f = !1;
  const m = () => {
    f || (f = !0, clearTimeout(h), cancelAnimationFrame(u), removeEventListener("keydown", d, !0), i.remove());
  }, g = (C) => {
    r.classList.remove("vis"), clearTimeout(h), h = window.setTimeout(() => {
      r.textContent = s[C], r.dataset.n = String(C + 1), r.classList.add("vis");
    }, C ? 200 : 0);
  }, p = G0 * o;
  let v = 0, k = -1, M = -1, y = -1, T = !1;
  const z = (C) => {
    k >= 0 && (v += Math.min(250, Math.max(0, C - k))), k = C;
    const A = Math.min(G0 - 1, Math.floor(v / o));
    A !== M && (M = A, g(A));
    const S = Math.min(1, v / p);
    c.style.transform = `scaleX(${S})`;
    const $ = Math.round(S * 100);
    if ($ !== y && (y = $, n.setAttribute("aria-valuenow", String($))), v >= p && !T && (T = !0, i.classList.add("saindo"), a.saindo?.()), v >= p + Nb) {
      m(), a.fim();
      return;
    }
    u = requestAnimationFrame(z);
  };
  return u = requestAnimationFrame(z), m;
}
const qf = 3, Nf = [
  "alive",
  "kind",
  "owner",
  "x",
  "z",
  "hp",
  "state",
  "slotX",
  "slotZ",
  "task",
  "tgt",
  "tgtTile",
  "phase",
  "carry",
  "carryRes",
  "cd",
  "work",
  "done",
  "sub",
  "aggro",
  "tmr",
  "herd",
  "fast",
  "amx",
  "amz",
  "fails",
  "frac",
  "rallyX",
  "rallyZ",
  "dropB",
  "ignoreT",
  "ignoreUntil",
  "stuck",
  "best",
  "foodMode",
  "alvo2",
  "fugaDe",
  "firme",
  "aPagar",
  "testudo"
], zh = /* @__PURE__ */ new WeakMap();
function Fb(e) {
  let t = zh.get(e);
  if (t) return t;
  const a = Xh(e.map.seed, e.players.length, e.map.versao, e.map.tipo), o = a.size * a.size, s = new Uint8Array(o), i = new Int32Array(o);
  for (let r = 0; r < o; r++) a.tree[r] && (i[r] = a.wood[r] * 100);
  for (const r of a.res) {
    const n = r.z * a.size + r.x;
    s[n] = r.kind, i[n] = r.amount * 100;
  }
  return t = { tree: a.tree, kind: s, amt: i }, zh.set(e, t), t;
}
function _b(e) {
  const t = [];
  let a = 0, o = 0;
  for (let s = 0; s < e.length; s++) {
    const i = e[s] ? 1 : 0;
    i === a ? o++ : (t.push(o), a = i, o = 1);
  }
  return t.push(o), t;
}
function Th(e, t) {
  let a = 0, o = 0;
  for (const s of e)
    o && t.fill(1, a, a + s), a += s, o ^= 1;
}
function Sd(e) {
  const t = Fb(e), a = e.size, o = e.top, s = {};
  for (const h of Nf) s[h] = Array.from(e[h].subarray(0, o));
  const i = [];
  for (let h = 0; h < o; h++) e.alive[h] && e.queue[h].length && i.push([h, e.queue[h].slice()]);
  const r = [], n = [], c = [];
  for (let h = 0; h < a * a; h++)
    t.tree[h] && !e.map.tree[h] && r.push(h), e.resAmt[h] !== t.amt[h] && n.push(h, e.resAmt[h]), e.resKind[h] !== t.kind[h] && c.push(h, e.resKind[h]);
  const d = e.players.find((h) => !h.ai) ?? e.players[0];
  return {
    v: qf,
    mapa: e.map.versao,
    ...e.map.tipo !== "lacio" ? { tipo: Hh(e.map.tipo) } : {},
    carc: Ne,
    seed: e.map.seed,
    players: e.players.length,
    humans: e.players.filter((h) => !h.ai).length,
    difficulty: e.difficulty,
    tick: e.tick,
    rng: e.rng.save(),
    top: o,
    ent: s,
    queue: i,
    P: e.players.map((h) => ({ res: { ...h.res }, era: h.era, aging: h.aging, agingB: h.agingB, hunger: h.hunger, defeated: h.defeated, lastAlert: h.lastAlert, ai: h.ai, tech: h.tech, fundada: h.fundada, ...h.civ !== "roma" ? { civ: Y0(h.civ) } : {} })),
    ai: e.ai.map((h) => JSON.parse(JSON.stringify(h))),
    barbNext: e.barbNext,
    barbWarned: e.barbWarned,
    outcome: e.outcome,
    ...e.times ? { times: e.times.slice(), vencedor: e.vencedor } : {},
    ...e.beta ? { regras: "beta" } : {},
    cut: r,
    amt: n,
    kindDiff: c,
    explored: e.explored.map(_b),
    projectiles: e.projectiles.map((h) => ({ ...h })),
    est: y1(e.est),
    ...e.marAte.some(Boolean) ? { mar: e.marAte.slice() } : {},
    meta: { era: d.era, year: e.year, rivals: e.players.filter((h) => h.ai).length, difficulty: e.difficulty, minutes: Math.floor(e.tick / 600), ...e.beta ? { regras: "beta" } : {}, ...d.civ !== "roma" ? { civ: d.civ } : {}, ...e.map.tipo !== "lacio" ? { tipo: e.map.tipo } : {} }
  };
}
function Bi(e) {
  if (!e || e.v !== 1 && e.v !== 2 && e.v !== qf) throw new Error("save version");
  const t = e.v === 1 ? 1 : e.mapa;
  if (typeof t != "number" || !Number.isInteger(t) || t < 1 || t > Yc) throw new Error("save version");
  const a = Array.isArray(e.times) && e.times.length === e.players && e.times.every((r) => Number.isInteger(r) && r >= 0 && r < 8) ? e.times : void 0, o = new ad(e.seed, e.players, { humans: e.humans, difficulty: e.difficulty, mapa: t, times: a, regras: Wh(e.regras), tipo: Wc(e.tipo) }), s = o.size, i = s * s;
  for (const r of Nf) {
    const n = o[r];
    n.fill(r === "ignoreT" || r === "dropB" || r === "tgt" || r === "alvo2" ? -1 : 0), e.ent[r] && n.set(e.ent[r]);
  }
  if (o.top = e.top, e.carc === void 0)
    for (let r = 0; r < e.top; r++) o.kind[r] === 60 && (o.kind[r] = Ne);
  for (let r = 0; r < $e; r++)
    o.queue[r] = [], o.field[r] = null, o.path[r] = null;
  for (const [r, n] of e.queue) o.queue[r] = n.slice();
  if (o.px.set(o.x), o.pz.set(o.z), !e.ent.foodMode)
    for (let r = 0; r < e.top; r++) o.alive[r] && o.kind[r] === Se + et.center && (o.hp[r] = Math.min(xe[et.center].hp, o.hp[r] * 2));
  for (const r of e.cut)
    o.map.tree[r] = 0, o.map.wood[r] = 0;
  for (let r = 0; r < e.amt.length; r += 2) o.resAmt[e.amt[r]] = e.amt[r + 1];
  for (let r = 0; r < e.kindDiff.length; r += 2) o.resKind[e.kindDiff[r]] = e.kindDiff[r + 1];
  for (let r = 0; r < i; r++) o.resKind[r] === na && o.resAmt[r] <= 0 && (o.resKind[r] = 0, o.resAmt[r] = 0);
  for (let r = 0; r < i; r++) !o.map.tree[r] && !o.resKind[r] && (o.resAmt[r] = 0);
  o.bAt.fill(0);
  for (let r = 0; r < i; r++) o.blocked[r] = Ti(o.map.terrain[r]) || o.map.tree[r] || o.resKind[r] ? 1 : 0;
  for (let r = 0; r < o.top; r++) if (o.alive[r] && o.kind[r] >= Se) {
    const [n, c, d] = o.footprint(r), h = xe[o.kind[r] - Se];
    for (let u = 0; u < d; u++) for (let f = 0; f < d; f++) {
      const m = (c + u) * s + n + f;
      o.bAt[m] = r + 1, !h.walk && !h.wall && (o.blocked[m] = 1);
    }
  }
  o.refazBloqueios(), e.explored.forEach((r, n) => {
    o.explored[n].fill(0), Th(r, o.explored[n]);
  }), e.P.forEach((r, n) => {
    const c = o.players[n];
    Object.assign(c.res, r.res), c.era = r.era, c.aging = r.aging, c.agingB = r.agingB, c.hunger = r.hunger, c.defeated = r.defeated, c.lastAlert = r.lastAlert, c.ai = r.ai, c.tech = r.tech ?? 0, c.fundada = Number.isInteger(r.fundada) ? r.fundada : -1, c.civ = Uc(r.civ);
  }), o.ai = e.ai.map((r) => JSON.parse(JSON.stringify(r))), o.barbNext = e.barbNext, o.barbWarned = e.barbWarned, o.outcome = e.outcome, a && Number.isInteger(e.vencedor) && (o.vencedor = e.vencedor), o.tick = e.tick, o.rng.load(e.rng), o.projectiles = e.projectiles.map((r) => ({ ...r })), o.est = x1(e.est, o) ?? Jc(o, e.tick), o.marAte = o.players.map((r, n) => Array.isArray(e.mar) && Number.isInteger(e.mar[n]) && e.mar[n] > 0 ? e.mar[n] : 0), o.events.length = 0;
  for (let r = 0; r < o.top; r++) o.alive[r] && o.state[r] === Mt && (o.task[r] === mt ? o.goPoint(r, o.slotX[r], o.slotZ[r]) : o.state[r] = ft);
  return o.updateFog(), e.explored.forEach((r, n) => {
    o.explored[n].fill(0), Th(r, o.explored[n]);
  }), o;
}
const Ch = "origines_save_v1", Jn = "origines_save_meta_v1", Vs = (e) => e ? `${Ch}@${e}` : Ch, Ar = (e) => e ? `${Jn}@${e}` : Jn;
function Bf(e, t) {
  try {
    return localStorage.setItem(Vs(t), JSON.stringify(e)), localStorage.setItem(Ar(t), JSON.stringify(e.meta)), !0;
  } catch {
    return !1;
  }
}
function $h(e, t) {
  const a = Sd(e);
  return a.meta.savedAt = Date.now(), { d: a, ok: Bf(a, t) };
}
function Db(e, t) {
  Bf(e, t);
}
function cr(e) {
  try {
    const t = localStorage.getItem(Ar(e));
    return t && localStorage.getItem(Vs(e)) ? JSON.parse(t) : null;
  } catch {
    return null;
  }
}
function Lb(e) {
  try {
    const t = localStorage.getItem(Vs(e));
    return t ? Bi(JSON.parse(t)) : null;
  } catch {
    return null;
  }
}
function Pd(e) {
  try {
    localStorage.removeItem(Vs(e)), localStorage.removeItem(Ar(e));
  } catch {
  }
}
function Ed(e, t) {
  if (e !== t)
    try {
      const a = localStorage.getItem(Vs(e)), o = localStorage.getItem(Ar(e));
      if (!a || !o) return;
      localStorage.setItem(Vs(t), a), localStorage.setItem(Ar(t), o), Pd(e);
    } catch {
    }
}
function Gb(e) {
  try {
    const t = localStorage.getItem(Vs(e));
    if (!t) return null;
    const a = JSON.parse(t);
    return { seed: a.seed, tick: a.tick };
  } catch {
    return null;
  }
}
const Ff = "origines_save_contas_v1", jb = () => {
  try {
    return localStorage.getItem(Ff) === "1";
  } catch {
    return !0;
  }
}, Hb = () => {
  try {
    localStorage.setItem(Ff, "1");
  } catch {
  }
};
function Ub() {
  const e = [];
  try {
    for (let t = 0; t < localStorage.length; t++) {
      const a = localStorage.key(t);
      if (!a || !a.startsWith(Jn + "@")) continue;
      const o = a.slice(Jn.length + 1), s = cr(o);
      s && e.push({ dono: o, meta: s });
    }
  } catch {
  }
  return e.sort((t, a) => (a.meta.savedAt ?? 0) - (t.meta.savedAt ?? 0));
}
const wd = "/api/origines/save", _f = !location.pathname.startsWith("/jogar/");
let $a = null, jo = null, Df = _f;
const Lf = [], zr = () => Lf.forEach((e) => e()), y0 = () => Df ? !$a || !jo ? "off" : jo : "loading", Wb = (e) => {
  Lf.push(e);
}, Ks = () => !!jo?.logado, Ko = () => jo?.logado ? jo.apelido ?? "" : "";
async function Vb() {
  if (!_f) {
    try {
      const e = window;
      e.QGConta || await new Promise((t, a) => {
        const o = document.createElement("script");
        o.src = "/conta.js?v=2", o.onload = () => t(), o.onerror = () => a(new Error("conta")), document.head.appendChild(o);
      }), $a = e.QGConta ?? null, $a && (jo = await $a.me(), $a.aoMudar((t) => {
        jo = t, zr();
      }));
    } catch {
      $a = null, jo = null;
    }
    Df = !0, zr();
  }
}
async function us() {
  if (!$a) return;
  const e = Ko();
  try {
    const t = await $a.me();
    t && (jo = t);
  } catch {
  }
  Ko() !== e && zr();
}
const Sh = async () => {
  $a && (await $a.entrar(), await us(), zr());
};
async function Kb() {
  $a && (await $a.perfil(), await us(), Ks() || (await $a.entrar({ aba: "entrar" }), await us()), zr());
}
async function Xb() {
  if (!Ks()) return null;
  try {
    const e = await fetch(wd, { credentials: "same-origin" });
    return e.ok ? (await e.json()).save ?? null : null;
  } catch {
    return null;
  }
}
async function Gf() {
  if (!Ks()) return null;
  try {
    const e = await fetch(`${wd}?dados=1`, { credentials: "same-origin" });
    return e.ok ? (await e.json()).dados ?? null : null;
  } catch {
    return null;
  }
}
const jf = (e, t = !1) => fetch(wd, { method: "POST", credentials: "same-origin", keepalive: t, headers: { "content-type": "application/json" }, body: JSON.stringify(e) });
async function Ph(e, t, a = !1) {
  if (a || await us(), !Ks()) return "none";
  if (!t || Ko() !== t) return "other";
  try {
    const o = { dados: e };
    return a && JSON.stringify(o).length > 6e4 && (a = !1), (await jf(o, a)).ok ? "ok" : "fail";
  } catch {
    return "fail";
  }
}
async function Yb(e) {
  if (await us(), !(!e || Ko() !== e))
    try {
      await jf({ apagar: !0 });
    } catch {
    }
}
const Jb = (e) => ({ era: e.era, year: e.ano, rivals: e.rivais, difficulty: e.dificuldade, minutes: e.minutos, savedAt: e.salvoEm }), Hf = ["move", "amove", "gather", "work", "attack", "build", "train", "cancel", "ageup", "rally", "stop", "food", "research", "trade", "wall", "ia", "road", "disband", "testudo"], xs = 400, Zb = Ja, Qb = 600, er = (e) => typeof e == "number" && Number.isInteger(e) && Math.abs(e) <= 2 ** 32;
function Nc(e) {
  const t = [Hf.indexOf(e.type), e.player], a = (o) => {
    t.push(o.length, ...o);
  };
  switch (e.type) {
    case "move":
    case "amove":
      a(e.ids), t.push(e.x, e.z);
      break;
    case "gather":
      a(e.ids), t.push(e.k);
      break;
    case "work":
    case "attack":
      a(e.ids), t.push(e.target);
      break;
    case "build":
      a(e.ids), t.push(et[e.key], e.tx, e.tz);
      break;
    case "train":
      t.push(e.building, Ce[e.key]);
      break;
    case "cancel":
    case "ageup":
      t.push(e.building);
      break;
    case "rally":
      t.push(e.building, e.x, e.z);
      break;
    case "stop":
    case "disband":
      a(e.ids);
      break;
    case "food":
    case "testudo":
      a(e.ids), t.push(e.on ? 1 : 0);
      break;
    case "research":
      t.push(e.building, $n[e.key]);
      break;
    case "trade":
      t.push(e.building, Fs.indexOf(e.give), Fs.indexOf(e.get));
      break;
    case "wall":
    case "road":
      a(e.ids), a(e.tiles);
      break;
  }
  return t;
}
function Uf(e) {
  if (!Array.isArray(e) || e.length < 2 || e.length > Qb || !e.every(er)) return null;
  const t = e;
  let a = 2, o = !0;
  const s = () => a >= t.length ? (o = !1, 0) : t[a++], i = (h) => {
    const u = s();
    if (u < 0 || u > h || a + u > t.length)
      return o = !1, [];
    const f = t.slice(a, a + u);
    return a += u, f;
  }, r = (h, u) => {
    const f = h[u];
    return f || (o = !1), f?.key ?? "";
  }, n = Hf[t[0]], c = t[1];
  let d = null;
  switch (n) {
    case "move":
    case "amove": {
      const h = i(xs);
      d = { type: n, player: c, ids: h, x: s(), z: s() };
      break;
    }
    case "gather": {
      const h = i(xs);
      d = { type: "gather", player: c, ids: h, k: s() };
      break;
    }
    case "work":
    case "attack": {
      const h = i(xs);
      d = { type: n, player: c, ids: h, target: s() };
      break;
    }
    case "build": {
      const h = i(xs);
      d = { type: "build", player: c, ids: h, key: r(xe, s()), tx: s(), tz: s() };
      break;
    }
    case "train": {
      const h = s();
      d = { type: "train", player: c, building: h, key: r(L, s()) };
      break;
    }
    case "cancel":
    case "ageup":
      d = { type: n, player: c, building: s() };
      break;
    case "rally":
      d = { type: "rally", player: c, building: s(), x: s(), z: s() };
      break;
    case "stop":
    case "disband":
      d = { type: n, player: c, ids: i(xs) };
      break;
    case "food":
    case "testudo": {
      const h = i(xs), u = s();
      u !== 0 && u !== 1 && (o = !1), d = { type: n, player: c, ids: h, on: u === 1 };
      break;
    }
    case "research": {
      const h = s();
      d = { type: "research", player: c, building: h, key: r(No, s()) };
      break;
    }
    case "trade": {
      const h = s(), u = Fs[s()], f = Fs[s()];
      (!u || !f) && (o = !1), d = { type: "trade", player: c, building: h, give: u, get: f };
      break;
    }
    case "wall":
    case "road": {
      const h = i(xs);
      d = { type: n, player: c, ids: h, tiles: i(Zb) };
      break;
    }
    case "ia":
      d = { type: "ia", player: c };
      break;
    default:
      return null;
  }
  return o && a === t.length ? d : null;
}
class Wf {
  constructor() {
    x(this, "ordens", []);
    x(this, "marcas", []);
    x(this, "avisado", 0);
  }
  /** começa (ou recomeça, depois de mandar o jogo ao amigo) a partir deste mundo */
  ligar(t) {
    this.ordens = [], this.marcas = [], this.avisado = t.tick, t.onApplied = (a, o) => {
      for (const s of o) this.ordens.push([a, ...Nc(s)]);
    };
  }
  /** depois de cada passo: a cada 50 passos, a impressão digital da partida */
  depoisDoPasso(t) {
    t.tick % 50 === 0 && this.marcas.push([t.tick, t.hash()]);
  }
  /** o turno para mandar agora, ou null: de 2 em 2 passos, ou já se tem ordem ou impressão para mandar
   *  (agora: na pausa, para o amigo parar no mesmo passo) */
  turno(t, a = !1) {
    if (t.tick <= this.avisado || !a && !this.ordens.length && !this.marcas.length && t.tick - this.avisado < 2) return null;
    const o = [t.tick, this.marcas, this.ordens];
    return this.marcas = [], this.ordens = [], this.avisado = t.tick, o;
  }
  /** ordem que chegou do amigo: entra no jogo como ordem de fora, sempre para a tribo de quem joga (me). Com papéis
   *  (D31), `filtro` tira dela o que não é do papel do amigo; se não sobrar nada, ela não entra */
  ordemDoAmigo(t, a, o, s) {
    let i = Uf(a);
    return !i || i.type === "ia" || (i.player = o, s && (i = s(i), !i)) ? null : (t.issue(i, !0), i);
  }
}
class Vf {
  constructor() {
    /** pode simular até este passo (o anfitrião já avisou tudo o que aconteceu antes dele) */
    x(this, "ate", 0);
    /** a impressão digital deu diferente: precisa pedir o jogo de novo */
    x(this, "divergiu", !1);
    x(this, "marcas", /* @__PURE__ */ new Map());
  }
  /** começa a partir do mundo que veio do anfitrião */
  ligar(t) {
    this.ate = t.tick, this.marcas.clear(), this.divergiu = !1;
  }
  /** um turno do anfitrião: agenda as ordens nos passos certos. false se a mensagem não é um turno válido */
  receber(t, a) {
    if (!Array.isArray(a) || a.length !== 3 || !er(a[0]) || !Array.isArray(a[1]) || !Array.isArray(a[2])) return !1;
    const [o, s, i] = a;
    if (o < this.ate) return !1;
    for (const r of i) {
      if (!Array.isArray(r) || !er(r[0]) || r[0] < t.tick) continue;
      const n = Uf(r.slice(1));
      n && t.schedule(n, r[0]);
    }
    for (const r of s) Array.isArray(r) && er(r[0]) && er(r[1]) && this.marcas.set(r[0], r[1]);
    return this.ate = o, !0;
  }
  /** depois de cada passo: confere a impressão digital, se o anfitrião mandou uma para este passo */
  depoisDoPasso(t) {
    const a = this.marcas.get(t.tick);
    a !== void 0 && (this.marcas.delete(t.tick), a !== t.hash() && (this.divergiu = !0));
  }
}
const Kf = new URLSearchParams(location.search), Xf = (Kf.get("online") || `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/online/origines`) + "/partida", Yf = Xf.replace(/^ws/, "http"), e4 = !location.pathname.startsWith("/jogar/") && !Kf.get("online"), Aa = (e, t = 0) => typeof e == "number" && Number.isInteger(e) ? e : t, Eh = (e) => e === 1 ? "beta" : "normal", j0 = (e) => Array.isArray(e) ? e.filter((t) => typeof t == "number" && Number.isInteger(t)) : [], wh = (e) => Array.isArray(e) ? e.slice(0, 4).map((t) => typeof t == "string" ? t.slice(0, 40) : "") : [], Ih = (e) => Array.isArray(e) ? e.slice(0, 4).map(Uc) : void 0, Oh = (e) => e === 0 || e === 1 || e === 2 ? Wc(e) : void 0;
let t4 = null;
function a4() {
  return e4 ? Promise.resolve(!1) : t4 ?? (t4 = fetch(Yf + "/saude", { cache: "no-store" }).then((e) => e.ok ? e.json() : null).then((e) => !!e?.ok && !!e?.banco).catch(() => !1));
}
class Tr {
  constructor(t, a) {
    x(this, "codigo", "");
    x(this, "ws", null);
    x(this, "fechado", !1);
    x(this, "caiuEm", 0);
    this.criar = t, this.on = a;
  }
  /** quem cria: pede um código ao servidor e entra na sala */
  static async nova(t) {
    const a = await fetch(Yf + "/nova", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: "{}" });
    if (!a.ok) throw new Error(a.status === 401 ? "conta" : "rede");
    const { codigo: o } = await a.json();
    if (!lo.test(o)) throw new Error("rede");
    const s = new Tr(!0, t);
    return s.codigo = o, s.abrir(), s;
  }
  /** quem entra com o código */
  static entrar(t, a) {
    const o = new Tr(!1, a);
    return o.codigo = t, o.abrir(), o;
  }
  abrir() {
    let t;
    try {
      t = new WebSocket(`${Xf}/sala/${this.codigo}?modo=${this.criar ? "criar" : "entrar"}&v=${vr}`);
    } catch {
      this.caiu();
      return;
    }
    this.ws = t, t.onmessage = (a) => {
      this.ws === t && typeof a.data == "string" && this.receber(a.data);
    }, t.onclose = () => {
      this.ws === t && (this.ws = null, this.fechado || this.caiu());
    };
  }
  get reconectando() {
    return this.caiuEm > 0;
  }
  /** a internet piscou: tenta de novo a cada 2 s, por até 30 s (a vaga fica guardada esse tempo no servidor) */
  caiu() {
    if (!this.fechado) {
      if (this.caiuEm || (this.caiuEm = Date.now(), this.on({ t: "reconectando" })), Date.now() - this.caiuEm > 3e4) {
        this.fechar(), this.on({ t: "erro", msg: "rede" });
        return;
      }
      setTimeout(() => {
        this.fechado || this.abrir();
      }, 2e3);
    }
  }
  receber(t) {
    let a;
    try {
      a = JSON.parse(t);
    } catch {
      return;
    }
    switch (a.t) {
      case "ok":
        this.caiuEm = 0, this.criar = !1;
        break;
      // voltando, entra como quem já está (a vaga é dela)
      case "sala":
        this.on({ t: "sala", sala: { codigo: this.codigo, modo: Aa(a.modo, 1), dif: Aa(a.dif, 1), regras: Eh(a.regras), vagas: wh(a.vagas), criador: Aa(a.criador), eu: Aa(a.eu, -1), mapa: Oh(a.mapa), civs: Ih(a.civs) } });
        break;
      case "comeca":
        this.on({ t: "comeca", c: { semente: Aa(a.semente), modo: Aa(a.modo, 1), dif: Aa(a.dif, 1), regras: Eh(a.regras), vagas: wh(a.vagas), eu: Aa(a.eu, -1), anf: Aa(a.anf), fora: j0(a.fora), volta: a.volta === !0, mapa: Oh(a.mapa) ?? "lacio", civs: Ih(a.civs) ?? [] } });
        break;
      case "t":
        this.on({ t: "turno", d: a.d });
        break;
      case "s":
        this.on({ t: "jogo", v: Number(a.v), d: a.d });
        break;
      case "p":
        this.on({ t: "pausa", on: Array.isArray(a.d) && a.d[0] === 1 });
        break;
      case "c":
        this.on({ t: "ordem", v: Aa(a.v, -1), d: a.d });
        break;
      case "r":
        this.on({ t: "pede", v: Aa(a.v, -1) });
        break;
      case "sinal": {
        const o = j0(a.d);
        o.length === 4 && this.on({ t: "sinal", v: o[0], tipo: o[1], x: o[2], z: o[3] });
        break;
      }
      case "caiu":
      case "voltou":
      case "saiu":
        this.on({ t: a.t, v: Aa(a.v, -1) });
        break;
      case "anfitriao":
        this.on({ t: "anfitriao", v: Aa(a.v, -1), fora: j0(a.fora) });
        break;
      case "fim":
        this.fechar(), this.on({ t: "fim", motivo: typeof a.motivo == "string" ? a.motivo : "" });
        break;
      case "erro":
        this.fechar(), this.on({ t: "erro", msg: typeof a.msg == "string" ? a.msg : "" });
        break;
    }
  }
  enviar(t) {
    this.ws && this.ws.readyState === WebSocket.OPEN && this.ws.send(typeof t == "string" ? t : JSON.stringify(t));
  }
  // sala de espera (só quem criou)
  /** mapa: só com o servidor que conhece o mapa (o de antes recusa a mensagem com 4 números) */
  cfg(t, a, o, s) {
    const i = [t, a, o === "beta" ? 1 : 0];
    s && i.push(Hh(s)), this.enviar({ t: "cfg", d: i });
  }
  /** D46: a civilização da minha vaga (de qualquer pessoa) ou de uma vaga do computador (só quem criou) */
  civ(t, a) {
    this.enviar({ t: "civ", d: a === void 0 ? [Y0(t)] : [Y0(t), a] });
  }
  trocar(t, a) {
    this.enviar({ t: "troca", d: [t, a] });
  }
  comecar() {
    this.enviar('{"t":"comeca"}');
  }
  // partida
  /** anfitrião: o turno (protocolo.ts) */
  turno(t) {
    this.enviar({ t: "t", d: t });
  }
  /** anfitrião: o jogo salvo (já em JSON), para todos recomeçarem dele */
  jogo(t) {
    this.enviar(`{"t":"s","v":${vr},"d":${t}}`);
  }
  /** anfitrião: pausou ou voltou ao jogo (vale para todos) */
  pausa(t) {
    this.enviar({ t: "p", d: [t ? 1 : 0] });
  }
  /** anfitrião sem a partida (recarregou a página): outra pessoa passa a dar o ritmo */
  cede() {
    this.enviar('{"t":"cede"}');
  }
  /** uma ordem da minha tribo (em números); o servidor carimba a vaga */
  ordem(t) {
    this.enviar({ t: "c", d: t });
  }
  /** pede o jogo de novo (deu diferente, ou ficou muito para trás) */
  pedir() {
    this.enviar('{"t":"r"}');
  }
  /** um sinal pronto no mapa, para os aliados (tipo: posição em SINAIS; x, z: o tile) */
  sinal(t, a, o) {
    this.enviar({ t: "sinal", d: [t, a, o] });
  }
  /** sair de vez (na partida, o computador assume a tribo) */
  sair() {
    this.fechado || (this.enviar('{"t":"sai"}'), this.fechar());
  }
  fechar() {
    this.fechado = !0;
    const t = this.ws;
    this.ws = null, t && setTimeout(() => {
      try {
        t.close();
      } catch {
      }
    }, 150);
  }
}
const Jf = [
  ["Botões e ordens", ["ui.click", "ui.denied", "sel.villager", "sel.soldier", "sel.building", "order.move", "order.work", "order.attack", "place", "place.bad", "trained", "built"]],
  ["Avisos", ["horn", "drums.war", "gong", "tech", "metal", "fair", "winter", "spring", "hunger", "soft", "coins", "festa"]],
  ["Avisos do Egito e do Nilo", ["horn.eg", "festa.eg", "cheia"]],
  // D46 e D47
  ["Avisos da Grécia", ["horn.gr", "festa.gr", "falange"]],
  // D50
  ["Fim da partida", ["medalha.1", "medalha.2", "medalha.3", "maravilha", "maravilha.eg", "maravilha.gr"]],
  // D43: o som das medalhas; M4: o Coliseu pronto; D46: a pirâmide; D50: o Partenon
  ["Trabalho", ["work.chop", "work.pick", "work.pickMetal", "work.hoe", "work.mallet", "work.rustle", "drop.wood", "drop.stone", "drop.food", "drop.metal", "tree.fall", "res.crumble"]],
  ["Batalha", ["hit.club", "hit.axe", "hit.sword", "hit.spear", "hit.wall", "hit.bite", "hit.boar", "hit.aurochs", "throw", "bow", "tower", "sling", "scorpio", "ballista", "arrow.hit", "spear.hit", "stone.hit", "ram.boom", "ram.creak", "puff", "fall.animal", "crash"]],
  ["Animais", ["animal.sheep", "animal.horse", "animal.dog", "animal.wolf", "animal.howl", "animal.boar", "animal.aurochs", "animal.deer", "animal.crow", "animal.hooves", "bird"]],
  ["Bichos do Nilo", ["animal.gazela", "animal.crocodilo", "animal.hipopotamo", "animal.ra"]],
  // D47
  ["Bichos e mar da Ática", ["animal.cabra", "animal.gaivota", "mar.onda"]]
  // D51
], o4 = {
  "ui.click": "Toque num botão",
  "ui.denied": "Botão que não dá",
  "sel.villager": "Escolher coletor",
  "sel.soldier": "Escolher soldado",
  "sel.building": "Escolher construção",
  "order.move": "Ordem: andar",
  "order.work": "Ordem: trabalhar",
  "order.attack": "Ordem: atacar",
  place: "Construção colocada",
  "place.bad": "Lugar ruim para construir",
  trained: "Unidade pronta",
  built: "Construção pronta",
  horn: "Trompa: ataque!",
  "drums.war": "Tambores: bárbaros vindo",
  gong: "Gongo: Centro perdido",
  tech: "Pesquisa pronta",
  metal: "Metal encontrado",
  fair: "Dia de feira",
  winter: "Chegou o inverno",
  spring: "Chegou a primavera",
  hunger: "Fome",
  soft: "Aviso calmo",
  coins: "Censo: moedas entrando",
  festa: "Festival romano do mês",
  maravilha: "Coliseu pronto (Império)",
  "medalha.1": "Medalha de bronze",
  "medalha.2": "Medalha de prata",
  "medalha.3": "Medalha de ouro",
  "work.chop": "Machado na árvore",
  "work.pick": "Picareta na pedra",
  "work.pickMetal": "Picareta no metal",
  "work.hoe": "Enxada na roça",
  "work.mallet": "Martelo na obra",
  "work.rustle": "Mexendo nas folhas",
  "drop.wood": "Entrega de madeira",
  "drop.stone": "Entrega de pedra",
  "drop.food": "Entrega de comida",
  "drop.metal": "Entrega de metal",
  "tree.fall": "Árvore caindo",
  "res.crumble": "Pedreira acabando",
  "hit.club": "Golpe de clava",
  "hit.axe": "Golpe de machado",
  "hit.sword": "Golpe de espada",
  "hit.spear": "Golpe de lança",
  "hit.wall": "Golpe na construção",
  "hit.bite": "Mordida",
  "hit.boar": "Javali atacando",
  "hit.aurochs": "Auroque atacando",
  throw: "Lança arremessada",
  bow: "Arco",
  tower: "Torre atirando",
  sling: "Funda",
  scorpio: "Escorpião atirando",
  ballista: "Balista atirando",
  "arrow.hit": "Flecha acertando",
  "spear.hit": "Lança acertando",
  "stone.hit": "Pedra acertando",
  "ram.boom": "Aríete batendo",
  "ram.creak": "Aríete andando",
  puff: "Alguém caiu",
  "fall.animal": "Bicho caindo",
  crash: "Construção desabando",
  "animal.sheep": "Ovelha",
  "animal.horse": "Cavalo",
  "animal.dog": "Cachorro",
  "animal.wolf": "Lobo",
  "animal.howl": "Uivo do lobo (inverno)",
  "animal.boar": "Javali",
  "animal.aurochs": "Auroque",
  "animal.deer": "Cervo",
  "animal.crow": "Corvo (inverno)",
  "animal.hooves": "Cascos do cavalo",
  bird: "Passarinho",
  "horn.eg": "Trombeta: ataque! (Egito)",
  "festa.eg": "Festa egípcia do mês",
  cheia: "Chegou a cheia do Nilo",
  "maravilha.eg": "Pirâmide pronta (Egito)",
  "animal.gazela": "Gazela",
  "animal.crocodilo": "Crocodilo",
  "animal.hipopotamo": "Hipopótamo",
  "animal.ra": "Rã (perto do rio, no Nilo)",
  "horn.gr": "Salpinx: ataque! (Grécia)",
  "festa.gr": "Festa grega do mês",
  falange: "Falange fechando os escudos",
  "maravilha.gr": "Partenon pronto (Grécia)",
  "animal.cabra": "Cabra-selvagem",
  "animal.gaivota": "Gaivota (perto do mar, na Ática)",
  "mar.onda": "Onda do mar (Ática)"
}, s4 = [
  ["age:1", "Chegou o Neolítico"],
  ["age:2", "Chegou a Idade dos Metais"],
  ["age:3", "Chegou o Reino (Fundação de Roma)"],
  ["age:4", "Chegou a República"],
  ["age:5", "Chegou o Império"],
  ["age:3:eg", "Egito: Antigo Império (Unificar as Duas Terras)"],
  ["age:4:eg", "Egito: Médio Império (Reunificar o Egito)"],
  ["age:5:eg", "Egito: Novo Império (Expulsar os hicsos)"],
  ["age:3:gr", "Grécia: Período Arcaico (Abrir os Jogos Olímpicos)"],
  ["age:4:gr", "Grécia: Período Clássico (Criar a democracia)"],
  ["age:5:gr", "Grécia: Período Helenístico (Coroar Alexandre)"],
  ["victory", "Vitória"],
  ["defeat", "Derrota"]
], i4 = ["Pedra", "Neolítico", "Metais", "Reino", "República", "Império"], r4 = ["calma", "animada", "calma 2"], n4 = ["primavera", "verão", "outono", "inverno"], c4 = [["era:3:0:1", "Reino no verão"], ["era:3:0:3", "Reino no inverno"], ["era:4:1:1", "República no verão"], ["era:4:0:3", "República no inverno"], ["era:5:1:1", "Império no verão"], ["era:5:0:3", "Império no inverno"]], d4 = ["horn", "drums.war", "gong", "tech", "metal", "fair", "winter", "spring", "hunger", "soft", "coins", "festa", "horn.eg", "festa.eg", "cheia", "horn.gr", "festa.gr"], l4 = [
  ["eg:3:0", "Antigo Império · calma"],
  ["eg:3:1", "Antigo Império · animada"],
  ["eg:3:2", "Antigo Império · calma 2"],
  ["eg:4:0", "Médio Império · calma"],
  ["eg:4:1", "Médio Império · animada"],
  ["eg:4:2", "Médio Império · calma 2"],
  ["eg:5:0", "Novo Império · calma"],
  ["eg:5:1", "Novo Império · animada"],
  ["eg:5:2", "Novo Império · calma 2"],
  ["eg:3:2:1", "Antigo Império no verão"],
  ["eg:5:0:3", "Novo Império na cheia"]
], h4 = [
  ["gr:3:0", "Arcaico · calma (lira)"],
  ["gr:3:1", "Arcaico · animada (siringe)"],
  ["gr:3:2", "Arcaico · calma 2 (siringe e lira)"],
  ["gr:4:0", "Clássico · calma (cítara e aulo)"],
  ["gr:4:1", "Clássico · animada, em 5"],
  ["gr:4:2", "Clássico · calma 2 (aulo e cítara)"],
  ["gr:5:0", "Helenístico · calma (cítara; a salpinx entra na frase alta)"],
  ["gr:5:1", "Helenístico · animada, em 5 (com a salpinx)"],
  ["gr:5:2", "Helenístico · calma 2 (aulo)"],
  ["gr:3:1:1", "Arcaico no verão"],
  ["gr:5:1:3", "Helenístico no inverno"]
], Zn = (e) => e === "eg" ? "egito" : e === "gr" ? "grecia" : "roma";
function u4() {
  ue.install(), ue.setScene("menu");
  const e = new If(), t = document.createElement("div");
  t.id = "escuta", t.innerHTML = `<style>#escuta{position:fixed;inset:0;overflow:auto;background:#141a17;color:#e8ede9;font:15px system-ui,sans-serif;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));z-index:50}
    #escuta h1{font-size:20px;margin:0 0 4px}#escuta h2{font-size:15px;margin:18px 0 6px;color:#f2c14e}#escuta p{margin:0 0 8px;color:#a9b8b0;max-width:720px}
    #escuta button{margin:3px;padding:8px 12px;border-radius:8px;border:1px solid #3b4a42;background:#22302a;color:#e8ede9;font:inherit;cursor:pointer}
    #escuta button[aria-pressed=true]{background:#f2c14e;color:#141a17}</style>
    <h1>Origines · página de escuta</h1><p>Toque em cada botão para ouvir. Tudo é feito por código, sem arquivos de som. Os volumes são os do jogo (efeitos no "alto").</p>
    <p id="escuta-estado" role="status">Som: toque em qualquer botão para ligar.</p><p>No iPhone, com a chavinha do modo silencioso ligada, esta página fica muda (como o jogo).</p>
    ${Jf.map(([c, d]) => `<h2>${c}</h2>${d.map((h) => `<button data-som="${h}" title="${h}">${o4[h] ?? h}</button>`).join("")}`).join("")}
    <h2>Música</h2><button data-musica-teste="tema">Tema da tela inicial</button>
    ${i4.map((c, d) => r4.map((h, u) => `<button data-musica-teste="era:${d}:${u}">${c} · ${h}</button>`).join("")).join("")}
    <button data-musica-teste="inverno">Metais no inverno</button>${c4.map(([c, d]) => `<button data-musica-teste="${c}">${d}</button>`).join("")}
    <h2>Música do Egito</h2>${l4.map(([c, d]) => `<button data-musica-teste="${c}">${d}</button>`).join("")}
    <h2>Música da Grécia</h2>${h4.map(([c, d]) => `<button data-musica-teste="${c}">${d}</button>`).join("")}<button data-musica-teste="tensao">+ tensão</button><button data-musica-teste="batalha">+ batalha</button><button data-musica-teste="parar">Parar a música</button>
    <h2>Vinhetas</h2>${s4.map(([c, d]) => `<button data-vinheta="${c}">${d}</button>`).join("")}
    <h2>Ambiente</h2>${n4.map((c, d) => `<button data-ambiente-teste="${d}">${c}</button>`).join("")}<button data-ambiente-teste="rio">perto do rio</button><button data-ambiente-teste="nilo">Nilo: perto do rio (rãs)</button><button data-ambiente-teste="cheia">Nilo: a cheia</button><button data-ambiente-teste="mar">Ática: perto do mar (ondas e gaivotas)</button><button data-ambiente-teste="aldeia">aldeia (fogueira, forja, ovelhas)</button><button data-ambiente-teste="feira">mercado em dia de feira</button><button data-ambiente-teste="parar">parar</button>`, document.body.appendChild(t);
  const a = { season: 0, zoom: 40, water: 0, fire: 0, market: 0, fair: !1, forge: 0, pens: 0, stables: 0, trees: 0.6, nilo: !1, mar: 0 };
  let o = { ...a }, s = 0;
  const i = (c) => {
    ue.setScene("game"), e.start(), o = c, e.set(c), s || (s = window.setInterval(() => {
      e.set(o), e.tick();
    }, 250));
  };
  t.addEventListener("click", (c) => {
    const d = c.target.closest("button");
    d && (ue.unlock(), t.querySelectorAll("[aria-pressed]").forEach((h) => h.removeAttribute("aria-pressed")), d.setAttribute("aria-pressed", "true"), ue.whenRunning(() => n(d)));
  });
  const r = t.querySelector("#escuta-estado");
  window.setInterval(() => {
    r.textContent = ue.ctx ? ue.running ? "Som: ligado." : "Som: ligando… se não tocar, toque de novo." : "Som: toque em qualquer botão para ligar.";
  }, 400);
  function n(c) {
    const d = c.dataset;
    if (d.som && Yn(d.som, 1, 0, d4.includes(d.som) ? "alert" : "sfx", 0), d.musicaTeste) {
      const h = d.musicaTeste;
      if (ue.setScene(h === "tema" ? "menu" : "game"), ue.setOpts({ music: Math.max(2, ue.opts.music) }), h === "tema")
        Kt.stop(), Kt.menu();
      else if (h === "parar") Kt.stop();
      else if (h === "tensao") Kt.setTension(0.6);
      else if (h === "batalha") Kt.setBattle(0.9);
      else if (h === "inverno") Kt.preview(2, 0, 3);
      else {
        const [, u, f, m] = h.split(":").map(Number);
        Kt.setTension(0), Kt.setBattle(0), Kt.preview(u, f, m || 0, Zn(h.split(":")[0]));
      }
    }
    if (d.vinheta) {
      const [h, u, f] = d.vinheta.split(":");
      Kt.stinger(h, Number(u) || 0, Zn(f));
    }
    if (d.ambienteTeste) {
      const h = d.ambienteTeste;
      h === "parar" ? (e.set({ ...a, season: 1, trees: 0 }), o = { ...a, season: -1, trees: 0 }) : i(h === "rio" ? { ...a, season: 1, water: 1, zoom: 22 } : h === "nilo" ? { ...a, season: 0, water: 1, zoom: 22, nilo: !0 } : h === "cheia" ? { ...a, season: 3, water: 1, zoom: 22, nilo: !0 } : h === "mar" ? { ...a, season: 1, trees: 0.2, zoom: 22, mar: 1 } : h === "aldeia" ? { ...a, fire: 1, forge: 1, pens: 1, zoom: 22 } : h === "feira" ? { ...a, market: 1, fair: !0, zoom: 22 } : { ...a, season: Number(h) });
    }
  }
}
async function f4(e) {
  const a = new OfflineAudioContext(1, 176400, 44100);
  let o = 0;
  if (ha[e]) o = ha[e](a, a.destination, 0.01, 1);
  else if (e.startsWith("musica:")) {
    const [, d, h] = e.split(":"), u = d === "tema" ? Ki.theme() : d === "eg" || d === "gr" ? Ki.pecaDe(Zn(d), Number(h), 1, 0, 3) : Ki.eraPiece(Number(h), 1, 0, 3), f = 60 / u.bpm;
    for (const m of u.notes) m.b * f < 3.6 && Ki.play(a, a.destination, 0.01 + m.b * f, m, f);
    o = 4;
  } else if (e.startsWith("vinheta:")) {
    const [, d, h, u] = e.split(":");
    o = Ki.stingerAt(a, a.destination, 0.01, d, Number(h) || 0, Zn(u));
  }
  const s = await a.startRendering(), i = s.getChannelData(0);
  let r = 0, n = 0, c = 0;
  for (let d = 0; d < i.length; d++) {
    const h = Math.abs(i[d]);
    h > r && (r = h), d < Math.max(1, o) * 44100 && (n += i[d] * i[d], c++);
  }
  return { id: e, peak: r, rms: Math.sqrt(n / Math.max(1, c)), dur: o };
}
const m4 = Jf.flatMap((e) => e[1]);
qm();
const ya = new URLSearchParams(location.search), Qn = (e, t) => {
  const a = Number(ya.get(e));
  return ya.has(e) && Number.isFinite(a) && a >= 0 ? a : t;
}, Zf = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 1, Id = document.getElementById("scene"), Cr = Qu.makeRenderer(Id);
let Me = 0;
const zo = 1 / Cn;
let Ba = Zf ? 1 : 0, e0 = !0;
try {
  const e = localStorage.getItem("origines_q");
  e !== null && (Ba = Math.min(2, Math.max(0, Number(e) || 0)), e0 = !1);
} catch {
}
const Qf = (e) => {
  Ba = e;
  try {
    localStorage.setItem("origines_q", String(e));
  } catch {
  }
};
class p4 {
  /** owner: a conta dona deste jogo (o apelido; '' = sem conta). O jogo só vai para a nuvem dessa conta */
  constructor(t, a = "") {
    x(this, "scene");
    x(this, "hud");
    x(this, "input");
    x(this, "minimap");
    x(this, "snd");
    x(this, "sel", /* @__PURE__ */ new Set());
    x(this, "paused", !1);
    x(this, "ended", !1);
    /** D43: a foto do fim da partida, as medalhas (uma vez por partida) e o que o cartão do fim mostra (para reabrir pelo menu) */
    x(this, "fim", null);
    x(this, "premio", null);
    x(this, "fimCartao", null);
    x(this, "acc", 0);
    x(this, "time", 0);
    x(this, "saveT", 0);
    x(this, "idleCursor", 0);
    x(this, "autoT", 0);
    x(this, "autoN", 0);
    x(this, "marco", 0);
    x(this, "perfT", 0);
    x(this, "perfN", 0);
    x(this, "derrotaPor", "");
    // medição: marcos de tempo, quadros por segundo, quem derrubou o Centro
    x(this, "mode", "normal");
    x(this, "placeKey", "");
    x(this, "place", { tx: 0, tz: 0, ok: !1 });
    x(this, "rallyB", -1);
    // muro desenhado (D35): os blocos na ordem do desenho, onde começa cada traço (para desfazer), a linha reta até o
    // cursor (mouse, ainda não posta) e os blocos que dá para construir (os que vão na ordem)
    x(this, "muro", []);
    x(this, "muroTracos", []);
    x(this, "muroPrevia", []);
    x(this, "wallTiles", []);
    // ── partida online (M6): sinais prontos para os aliados ──
    x(this, "sinalTipo", null);
    x(this, "ultimoSinal", /* @__PURE__ */ new Map());
    /** papéis no jogo com um amigo (D31): o meu papel vale no painel e na seleção; o que não é dele sai da seleção em grupo */
    x(this, "papelVisto");
    /** as dicas da primeira partida (docs/15), ou de novo pela Ajuda. Sozinho, o jogo fica parado enquanto a pessoa lê;
     *  com um amigo ou online, o jogo continua (como na Ajuda) */
    x(this, "dicasPausou", !1);
    /** D49: a tela de carregamento com as curiosidades, antes de cada partida. Com `parar` (sozinho, ou dando o ritmo
     *  online), a partida espera parada por trás até a tela sumir; no jogo de outra pessoa, o jogo dela segue */
    x(this, "carregando", !1);
    x(this, "cancelaCarregando", null);
    x(this, "carregandoSai", !1);
    x(this, "quadrosCarregando", 0);
    /** no jogo de um amigo (convidado): o jogo é do anfitrião; aqui nada é salvo, nem depois que o anfitrião sai */
    x(this, "guest", Re?.papel === "convidado");
    /** partida online (M6): nada é salvo, e os avisos da partida solo não são medidos (só o aviso amigo) */
    x(this, "naRede", !!ge);
    this.world = t, this.owner = a;
    const o = t;
    this.marco = Math.floor(o.tick / 600), this.scene = new Qu(Cr, o, Me), this.scene.setQuality(Ba), ya.get("fog") === "0" && this.scene.setFog(!1), this.hud = new $c(o, Me, {
      idle: () => {
        if (tr() === "combate") return;
        const r = this.own((c) => o.kind[c] === Ce.villager && o.task[c] === 0 && o.state[c] === 0);
        if (!r.length) return;
        const n = r[this.idleCursor++ % r.length];
        this.select([n]), this.focus([n]);
      },
      army: () => {
        if (tr() === "logistica") return;
        const r = this.own((n) => o.kind[n] !== Ce.villager);
        this.select(r), this.focus(r);
      },
      home: () => {
        const r = o.players[Me].start;
        this.scene.camera.tx = r.x, this.scene.camera.tz = r.z;
      },
      menu: () => this.pause(),
      keepKind: (r) => {
        for (const n of [...this.sel]) o.kind[n] !== r && this.sel.delete(n);
      },
      clear: () => {
        this.sel.clear(), this.setMode("normal");
      },
      stop: () => {
        const r = this.own((n) => this.sel.has(n));
        r.length && this.send({ type: "stop", player: Me, ids: r });
      },
      food: (r) => {
        const n = this.own((c) => this.sel.has(c) && o.kind[c] === Ce.villager);
        n.length && this.send({ type: "food", player: Me, ids: n, on: r });
      },
      startPlace: (r) => this.startPlace(r),
      train: (r, n) => this.send({ type: "train", player: Me, building: r, key: n }),
      cancelQueue: (r) => this.send({ type: "cancel", player: Me, building: r }),
      ageUp: (r) => this.send({ type: "ageup", player: Me, building: r }),
      research: (r, n) => this.send({ type: "research", player: Me, building: r, key: n }),
      trade: (r, n, c) => this.send({ type: "trade", player: Me, building: r, give: n, get: c }),
      rally: (r) => {
        this.rallyB = r, this.setMode(this.mode === "rally" ? "normal" : "rally");
      },
      placeConfirm: () => this.confirmPlace(!1),
      undoWall: () => this.muroDesfaz(),
      cancelMode: () => this.setMode("normal"),
      jump: (r, n) => {
        this.scene.camera.tx = r, this.scene.camera.tz = n;
      },
      sinal: (r) => {
        this.sinalTipo = r, this.hud.setSinal(r), this.setMode("sinal");
      },
      dicas: () => this.dicas(),
      disband: () => {
        const r = this.own((n) => this.sel.has(n));
        r.length && this.send({ type: "disband", player: Me, ids: r });
      },
      testudo: (r) => {
        const n = this.own((c) => this.sel.has(c) && !!L[o.kind[c]].testudo);
        n.length && this.send({ type: "testudo", player: Me, ids: n, on: r });
      }
      // M4   // D42
    }, Zf, this.sel), this.minimap = new mv(this.hud.minimap, o, Me, this.scene.camera), this.snd = new yb(o, Me, this.scene.camera), this.input = new pv(Id, o, Me, this.scene.camera, this.hud.box, {
      onCommand: (r) => {
        if (this.mode !== "normal") return;
        const { cmds: n, ping: c } = kb(o, Me, [...this.sel], r), d = n.filter((h) => this.send(h));
        d.length && hn(d[0].type === "attack" ? o.owner[d[0].target] === tt ? "cacar" : "atacar" : d[0].type === "gather" ? "coletar" : d[0].type === "work" ? "trabalhar" : "mover"), d.length && (this.scene.ping(r.x, r.z, c), Ka(c === "attack" ? "order.attack" : c === "work" ? "order.work" : "order.move"));
      },
      onRally: (r, n) => {
        if (this.mode === "sinal") {
          this.porSinal(r, n);
          return;
        }
        const c = this.mode === "rally" && o.alive[this.rallyB] ? this.rallyB : this.input.singleOwnBuilding();
        c >= 0 && this.send({ type: "rally", player: Me, building: c, x: Math.round(r * 256), z: Math.round(n * 256) }) && (this.scene.ping(r, n, "move"), hn("reuniao")), this.setMode("normal");
      },
      onPlaceAt: (r, n) => this.movePlace(r, n),
      onPlaceConfirm: (r) => this.confirmPlace(r),
      onCancel: () => this.setMode("normal"),
      drawing: () => this.isMuro(),
      onDraw: (r, n, c) => this.desenha(r, n, c),
      onSelect: () => {
        this.mode === "place" && !Ab(o, this.sel) && this.setMode("normal"), this.mode === "rally" && this.setMode("normal"), this.selectSound();
      },
      onInteract: () => this.hud.hideHint(),
      onDisband: () => this.hud.dispensar(),
      // D42: a tecla Delete
      mode: () => this.mode,
      fogOn: () => this.scene.fogOn
    }), this.input.selected = this.sel, this.resize(), this.aplicarPapel();
    const s = this.scene.camera.cam, i = s.position.clone();
    this.hud.projetor = (r, n) => (i.set(r, Be(o.map, r, n) + 0.6, n).project(s), [(i.x + 1) / 2 * innerWidth, (1 - i.y) / 2 * innerHeight, i.z < 1 && Math.abs(i.x) < 1.05 && Math.abs(i.y) < 1.05]), ge && (this.hud.setTribos(ge.nomes), ge.olhando && !Bc(o) && this.scene.setFog(!1), ge.aviso && ge.aviso.ate > performance.now() && this.hud.toast(ge.aviso.texto), ge.aviso = null);
  }
  porSinal(t, a) {
    const o = ge, s = this.sinalTipo ? Cc.indexOf(this.sinalTipo) : -1;
    if (this.setMode("normal"), !o || s < 0) return;
    const i = Math.max(0, Math.min(this.world.size - 1, Math.floor(t))), r = Math.max(0, Math.min(this.world.size - 1, Math.floor(a)));
    o.conn.sinal(s, i, r), this.mostrarSinal(Me, s, i, r);
  }
  /** o sinal de um aliado (ou o meu): marca no mapa e no minimapa, o anel no chão, um aviso e um som */
  mostrarSinal(t, a, o, s) {
    const i = Cc[a], r = t === Me ? b("tribe.you") : ge?.nomes[t] || b("sala.computador");
    if (!i || o < 0 || s < 0 || o >= this.world.size || s >= this.world.size) return;
    this.hud.addMarca(o + 0.5, s + 0.5, i, r), this.minimap.marcar(o + 0.5, s + 0.5, Xc[t] ?? "#fff"), this.scene.ping(o + 0.5, s + 0.5, i === "atacar" ? "attack" : i === "ajuda" ? "move" : "work");
    const n = performance.now();
    t !== Me && n - (this.ultimoSinal.get(t) ?? -1e9) > 1500 && (this.ultimoSinal.set(t, n), this.hud.toast(b("sinal.de", { name: r, sinal: b(`sinal.${i}`) }), (o + 0.5) * 256, (s + 0.5) * 256, "sinal"), Ka("soft"));
  }
  /** partida online: a minha tribo perdeu e a partida continua (posso olhar ou sair). Sem o time, a partida acabou para
   *  mim: as medalhas e as estatísticas (D43) já valem */
  perdeuTribo() {
    if (!ge || this.ended) return;
    this.setMode("normal"), this.sel.clear();
    const t = Bc(this.world);
    t || this.fotografa("defeat"), we.showOlhar(t, t ? void 0 : () => {
      this.fim && this.premio && we.showEstat(this.fim, this.premio, b("online.perdeu"), !0);
    });
  }
  /** D43: os nomes das tribos na tela do fim (a minha, as cores, ou os apelidos da partida online) */
  nomesDasTribos() {
    const t = ge;
    return this.world.players.map((a, o) => o === Me ? b("tribe.you") : t ? t.nomes[o] ? a.ai ? b("online.computadorDe", { name: t.nomes[o] }) : t.nomes[o] : `${b("sala.computador")} (${b(`cor.${o}`)})` : b(`tribe.${o}`));
  }
  /** D43: tira a foto do fim e dá as medalhas (só na primeira vez em cada partida; a foto é sempre a de agora) */
  fotografa(t) {
    const a = ge ? ge.modo === 2 ? "time" : "tribo" : void 0;
    this.fim = $v(this.world, Me, this.nomesDasTribos(), t, a), this.premio || (this.premio = Av(this.fim));
  }
  reabrirFim() {
    const t = this.fimCartao;
    t && (this.setMode("normal"), we.showEnd(t.result, Math.floor(this.world.tick / 600), this.world.players[Me].era, t.online, this.fim ?? void 0, this.premio ?? void 0, !1, t.desc));
  }
  aplicarPapel() {
    const t = tr();
    if (t !== this.papelVisto) {
      if (this.papelVisto = t, this.hud.setPapel(t, Re?.parceiro ?? ""), this.input.papel = t, t && this.sel.size > 1)
        for (const a of [...this.sel]) xi(this.world, t, a) || this.sel.delete(a);
      this.hud.refresh();
    }
  }
  /** som de seleção (sem vozes): ferramenta, tambor, ou o som da construção ou do bicho */
  selectSound() {
    const t = this.world, a = [...this.sel][0];
    if (a === void 0 || !t.alive[a] || t.owner[a] !== Me) return;
    if (t.isBuilding(a)) {
      const s = t.bdef(a).key;
      Ka(s === "pen" ? "animal.sheep" : s === "stable" ? "animal.horse" : s === "forge" ? "work.pickMetal" : s === "market" ? "soft" : "sel.building");
      return;
    }
    const o = t.kind[a];
    Ka(o === Ce.villager ? "sel.villager" : o === Ce.dog ? "animal.dog" : o === Ce.horseman ? "animal.horse" : "sel.soldier");
  }
  own(t) {
    const a = this.world, o = [];
    for (let s = 0; s < a.top; s++) a.isUnit(s) && a.owner[s] === Me && t(s) && o.push(s);
    return o;
  }
  select(t) {
    this.sel.clear();
    for (const a of t) this.sel.add(a);
    this.setMode("normal");
  }
  focus(t) {
    if (!t.length) return;
    let a = 0, o = 0;
    for (const s of t)
      a += this.world.x[s] / 256, o += this.world.z[s] / 256;
    this.scene.camera.tx = a / t.length, this.scene.camera.tz = o / t.length;
  }
  setMode(t) {
    this.mode = t, t !== "place" && (this.scene.setGhost(null), this.scene.setWallGhost(null), this.muro = [], this.muroTracos = [], this.muroPrevia = [], this.wallTiles = []), this.hud.setMode(t, this.place.ok, this.isMuro() ? this.wallTiles.length : -1, t === "place" ? this.placeKey : "", this.muro.length), this.hud.refresh();
  }
  startPlace(t) {
    if (this.placeKey = t, this.mode = "place", this.hud.resetCard(), xe[et[t]]?.wall || xe[et[t]]?.estrada) {
      this.muro = [], this.muroTracos = [], this.muroPrevia = [], this.renderMuro();
      return;
    }
    this.movePlace(this.scene.camera.x, this.scene.camera.z);
  }
  // ── muro desenhado (D35) ──
  /** desenhando com o dedo: o muro (D35) ou a estrada (M3), que se desenha igual */
  isMuro() {
    const t = xe[et[this.placeKey]];
    return this.mode === "place" && !!(t?.wall || t?.estrada);
  }
  isEstrada() {
    return this.mode === "place" && !!xe[et[this.placeKey]]?.estrada;
  }
  /** blocos de A até B, sempre encostados de lado (sem pular na diagonal) */
  wallLine(t, a, o, s) {
    const i = this.world.size, r = [a * i + t], n = Math.sign(o - t), c = Math.sign(s - a), d = o - t, h = s - a, u = Math.hypot(d, h) || 1, f = (p, v) => Math.abs((p - t) * h - (v - a) * d) / u;
    let m = t, g = a;
    for (; (m !== o || g !== s) && r.length < Ja * 2; )
      m === o ? g += c : g === s || f(m + n, g) <= f(m, g + c) ? m += n : g += c, r.push(g * i + m);
    return r;
  }
  /** põe o bloco (tx, tz) no muro, ligado ao último por blocos encostados de lado; `solto`: começa um pedaço novo */
  muroAte(t, a, o) {
    const s = this.world.size;
    if (t < 0 || a < 0 || t >= s || a >= s) return;
    const i = this.muro[this.muro.length - 1], r = i === void 0 || o ? [a * s + t] : this.wallLine(i % s, Math.floor(i / s), t, a).slice(1);
    for (const n of r) {
      if (this.muro.length >= Ja) break;
      this.muro.includes(n) || this.muro.push(n);
    }
  }
  /** o dedo (ou o mouse) desenhando: arrastar desenha à mão; tocar liga o último bloco ao tocado em linha reta */
  desenha(t, a, o) {
    if (!this.isMuro()) return;
    const s = this.world.size, i = Math.floor(a), r = Math.floor(o), n = this.muro.length;
    if (t === "start") {
      const c = this.muro[this.muro.length - 1], d = c !== void 0 && Math.abs(c % s - i) <= 1 && Math.abs(Math.floor(c / s) - r) <= 1;
      this.muroTracos.push(this.muro.length), this.muroAte(i, r, !d);
    } else t === "move" ? this.muroAte(i, r, !1) : t === "tap" && (this.muroTracos.push(this.muro.length), this.muroAte(i, r, !1));
    this.muroTracos.length && this.muroTracos[this.muroTracos.length - 1] === this.muro.length && t !== "move" && this.muroTracos.pop(), this.muro.length >= Ja && t !== "end" && (t !== "move" || this.muro.length !== n) ? Ka("place.bad") : this.muro.length !== n && t !== "move" && Ka("order.work"), this.muroPrevia = [], this.renderMuro();
  }
  /** desfaz o último traço */
  muroDesfaz() {
    !this.isMuro() || !this.muroTracos.length || (this.muro.length = this.muroTracos.pop(), this.muroPrevia = [], this.renderMuro());
  }
  /** a prévia: verde o que dá para construir, vermelho o que não dá (lugar ocupado); a linha até o cursor, na cor da madeira.
   *  D37: cada bloco é pago quando o coletor começa a construí-lo; para desenhar, basta o material do primeiro bloco */
  renderMuro() {
    const t = this.world, a = t.size, o = this.isEstrada() ? this.placeKey : t.muroDaEra(t.players[Me].era) ?? this.placeKey, s = t.canAfford(Me, xe[et[o]].cost), i = this.muroPrevia.filter((c) => !this.muro.includes(c)), r = [...this.muro, ...i], n = r.map((c) => s && t.canPlace(Me, o, c % a, Math.floor(c / a)));
    this.wallTiles = this.muro.filter((c, d) => n[d]), this.place = { tx: 0, tz: 0, ok: this.wallTiles.length > 0 }, this.scene.setWallGhost(r, n, this.muro.length, o), this.hud.setMode("place", this.place.ok, this.wallTiles.length, this.placeKey, this.muro.length);
  }
  movePlace(t, a) {
    if (this.mode !== "place") return;
    if (this.isMuro()) {
      const c = this.world.size, d = Math.floor(t), h = Math.floor(a), u = this.muro[this.muro.length - 1];
      if (d < 0 || h < 0 || d >= c || h >= c) return;
      this.muroPrevia = u === void 0 ? [h * c + d] : this.wallLine(u % c, Math.floor(u / c), d, h).slice(1, Ja - this.muro.length + 1), this.renderMuro();
      return;
    }
    const o = this.world, s = xe[et[this.placeKey]], i = Math.round(t - s.size / 2), r = Math.round(a - s.size / 2), n = o.canPlace(Me, this.placeKey, i, r) && o.canAfford(Me, s.cost);
    this.place = { tx: i, tz: r, ok: n }, this.scene.setGhost(this.placeKey, i, r, n), this.hud.setMode("place", n, -1, this.placeKey);
  }
  confirmPlace(t) {
    const a = this.world, o = this.own((i) => this.sel.has(i) && a.kind[i] === Ce.villager);
    if (this.mode !== "place" || !o.length) {
      this.setMode("normal");
      return;
    }
    if (!this.place.ok) {
      this.hud.toast(b("place.bad"), void 0, void 0, "place"), Ka("place.bad");
      return;
    }
    if (this.isMuro()) {
      this.send({ type: this.isEstrada() ? "road" : "wall", player: Me, ids: o, tiles: this.wallTiles.slice() }), Ka("place"), hn(this.isEstrada() ? "construir" : "muralha");
      const i = this.wallTiles[0];
      this.scene.ping(i % a.size + 0.5, Math.floor(i / a.size) + 0.5, "work"), this.setMode("normal"), this.hud.resetCard();
      return;
    }
    this.send({ type: "build", player: Me, ids: o, key: this.placeKey, tx: this.place.tx, tz: this.place.tz }), Ka("place"), hn("construir");
    const s = xe[et[this.placeKey]];
    this.scene.ping(this.place.tx + s.size / 2, this.place.tz + s.size / 2, "work"), t && a.canAfford(Me, { wood: (s.cost.wood ?? 0) * 2, stone: (s.cost.stone ?? 0) * 2 }) ? (this.place.ok = !1, this.scene.setGhost(this.placeKey, this.place.tx, this.place.tz, !1)) : (this.setMode("normal"), this.hud.resetCard());
  }
  pause() {
    if (this.ended) {
      this.reabrirFim();
      return;
    }
    if (ge) {
      this.setMode("normal");
      const t = ln();
      if (t && ge.ativo && !this.paused) {
        this.paused = !0;
        const a = ge.host.turno(this.world, !0);
        a && ge.conn.turno(a), ge.conn.pausa(!0);
      }
      we.showOnline(Ba, t);
      return;
    }
    if (Re?.papel === "convidado") {
      this.setMode("normal"), we.showGuest(Re.parceiro, Ba, Re.papelConvidado);
      return;
    }
    if (this.paused = !0, this.setMode("normal"), we.showPause(Math.floor(this.world.tick / 600), Ba, this.owner, y0(), this.world.beta), us(), Re?.papel === "anfitriao" && Re.ativo) {
      const t = Re.host.turno(this.world, !0);
      t && Re.amigo.turno(t), t0(!0);
    }
  }
  dicas() {
    this.ended || (this.setMode("normal"), !Re && !ge && !this.paused && (this.paused = !0, this.dicasPausou = !0), this.hud.abrirDicas(() => {
      this.dicasPausou && (this.dicasPausou = !1, we.open || (this.paused = !1));
    }));
  }
  carregar(t, a) {
    t && (this.paused = !0), this.carregando = !0, this.carregandoSai = !1, this.quadrosCarregando = 0, this.cancelaCarregando = Bb(this.world.players[Me]?.civ ?? "roma", this.world.tipoMapa, {
      saindo: () => {
        this.carregandoSai = !0;
      },
      fim: () => {
        this.cancelaCarregando = null, this.carregando = !1, t && !we.open && !this.ended && (this.paused = !1), a?.();
      }
    });
  }
  resume() {
    const t = this.paused;
    this.paused = this.dicasPausou, we.hide(), Re?.papel === "anfitriao" && Re.ativo && t0(!1), ge && ln() && ge.ativo && t && ge.conn.pausa(!1);
  }
  /** jogo sem conta: passa para a conta em que a pessoa entrou (no aparelho, vai para o lugar dela) */
  adopt() {
    const t = Ko();
    !this.owner && t && (Ed("", t), this.owner = t);
  }
  /** salva no aparelho (no lugar da conta dona do jogo) e, se a pessoa estiver nessa conta, na nuvem */
  async save() {
    if (this.ended || this.guest || this.naRede) return "fail";
    await us(), this.adopt();
    const { d: t, ok: a } = $h(this.world, this.owner), o = await Ph(t, this.owner);
    return a || ss("problema", { tipo: "aparelho" }), o === "fail" && ss("problema", { tipo: "nuvem" }), o === "ok" ? a ? "both" : "cloudOnly" : a ? o === "fail" ? "localOnly" : o === "other" && this.owner ? "other" : "local" : "fail";
  }
  /** salva sem esperar (a cada 5 min, ao sair da partida e ao fechar a aba) */
  autoSave(t = !1) {
    if (this.ended || this.guest || this.naRede) return;
    this.adopt();
    const { d: a, ok: o } = $h(this.world, this.owner);
    !o && !t && ss("problema", { tipo: "aparelho" }), Ph(a, this.owner, t).then((s) => {
      s === "fail" && !t && ss("problema", { tipo: "nuvem" });
    });
  }
  resize() {
    this.scene.resize(innerWidth, innerHeight);
  }
  /** ordem de quem joga: sozinho ou anfitrião, entra no jogo; no jogo de um amigo, vai para o anfitrião, que a põe no jogo */
  send(t) {
    const a = df(this.world, tr(), t);
    if (!a) return !1;
    if (Re?.papel === "convidado") Re.amigo.ordem(Nc(a));
    else if (ge && !ln()) {
      if (!ge.ativo) return !1;
      ge.conn.ordem(Nc(a));
    } else this.world.issue(a, !0);
    return !0;
  }
  /** o anfitrião vê onde o amigo mandou (o mesmo sinal das ordens) */
  pingAmigo(t) {
    const a = this.world, o = a.size;
    t.type === "move" || t.type === "amove" || t.type === "rally" ? this.scene.ping(t.x / 256, t.z / 256, t.type === "amove" ? "attack" : "move") : t.type === "gather" ? this.scene.ping(t.k % o + 0.5, Math.floor(t.k / o) + 0.5, "work") : (t.type === "work" || t.type === "attack") && a.alive[t.target] ? this.scene.ping(a.x[t.target] / 256, a.z[t.target] / 256, t.type === "attack" && a.owner[t.target] !== tt ? "attack" : "work") : t.type === "build" && this.scene.ping(t.tx + 1, t.tz + 1, "work");
  }
  /** câmera e seleção, para continuar iguais quando o jogo recarrega (o amigo entrou ou pediu o jogo de novo) */
  view() {
    const t = this.scene.camera;
    return { tx: t.tx, tz: t.tz, yaw: t.tyaw, dist: t.tdist, sel: [...this.sel] };
  }
  setView(t) {
    const a = this.scene.camera;
    a.x = a.tx = t.tx, a.z = a.tz = t.tz, a.yaw = a.tyaw = t.yaw, a.dist = a.tdist = t.dist;
    for (const o of t.sel) this.world.isUnit(o) && this.world.owner[o] === Me && this.sel.add(o);
  }
  /** convidado: anda até o passo que o anfitrião já mandou (mais depressa quando fica para trás) e confere a partida */
  seguir(t, a) {
    const o = this.world, s = a.guest, i = s.ate - o.tick;
    if (i > 0) {
      this.acc += t * (a.pausado || i > 30 ? 6 : i > 6 ? 2 : 1);
      let n = 0;
      for (; this.acc >= zo && o.tick < s.ate && n < 40; )
        o.step(), s.depoisDoPasso(o), this.acc -= zo, n++;
    }
    o.tick >= s.ate && (this.acc = Math.min(this.acc, zo * 0.95));
    const r = !a.pausado && performance.now() - a.ultimoTurno > 4e3;
    r !== a.parado && !a.amigo.reconectando && (a.parado = r, this.hud.setFaixa(r ? b("amigo.espera") : a.pausado ? b("amigo.pausado") : null)), (s.divergiu || s.ate - o.tick > 600) && !a.pediu && (a.pediu = !0, a.amigo.pedir(), this.hud.setFaixa(b("amigo.sincronizando")), Ot("amigo", { acao: "sincronizou", papel: "convidado" }));
  }
  /** partida online, quem não dá o ritmo: como o convidado do jogo com um amigo */
  seguirOnline(t, a) {
    const o = this.world, s = a.guest, i = s.ate - o.tick;
    if (i > 0) {
      this.acc += t * (a.pausado || i > 30 ? 6 : i > 6 ? 2 : 1);
      let n = 0;
      for (; this.acc >= zo && o.tick < s.ate && n < 40; )
        o.step(), s.depoisDoPasso(o), this.acc -= zo, n++;
    }
    o.tick >= s.ate && (this.acc = Math.min(this.acc, zo * 0.95));
    const r = !a.pausado && performance.now() - a.ultimoTurno > 4e3;
    r !== a.parado && !a.conn.reconectando && (a.parado = r, this.hud.setFaixa(r ? b("online.esperaAnf", { name: a.nomes[a.anf] || "" }) : a.pausado ? b("online.pausado", { name: a.nomes[a.anf] || "" }) : null)), (s.divergiu || s.ate - o.tick > 600) && !a.pediu && (a.pediu = !0, a.conn.pedir(), this.hud.setFaixa(b("online.sincronizando")));
  }
  frame(t) {
    const a = this.world, o = Re, s = o?.papel === "anfitriao" && o.ativo ? o.host : null, i = ge, r = i && i.ativo && i.anf === i.eu ? i.host : null;
    if (o?.papel === "convidado")
      o.ativo && this.seguir(t, o);
    else if (i && !r)
      i.ativo && this.seguirOnline(t, i);
    else if (!this.paused) {
      this.acc += t;
      let d = 0;
      for (; this.acc >= zo && d < 4; )
        a.step(), s?.depoisDoPasso(a), r?.depoisDoPasso(a), this.acc -= zo, d++;
      d === 4 && (this.acc = 0);
    }
    if (s) {
      const d = s.turno(a);
      d && o.amigo.turno(d);
    }
    if (r) {
      const d = r.turno(a);
      d && i.conn.turno(d);
    }
    const n = a.drain();
    if (n.length) {
      this.scene.consume(n), this.hud.onEvents(n), this.snd.onEvents(n);
      for (const d of n)
        (d.t === "tree" || d.t === "res" && a.resKind[d.k] === 0) && this.minimap.clearTile(d.k), d.t === "age" && d.player === Me && !this.guest && !this.naRede && Ot("era_nova", { era: d.era, civ: a.players[Me].civ }), d.t === "msg" && d.player === Me && !this.guest && !this.naRede && this.medir(d.key), d.t === "msg" && d.player === Me && d.key === `defeated.${Me}` && this.naRede && a.outcome === "playing" && this.perdeuTribo(), d.t === "end" && !this.ended && this.end(a.resultadoDe(Me, d), d.maravilha);
    }
    this.input.update(t);
    for (const d of [...this.sel]) a.alive[d] || this.sel.delete(d);
    this.time += t, (!this.carregando || this.carregandoSai || this.quadrosCarregando++ < 2) && this.scene.render(t, this.paused ? 1 : this.acc / zo, this.sel, this.time), this.minimap.update(t, this.scene.fogOn, innerWidth, innerHeight), this.hud.update(t), this.snd.update(t, this.paused), !this.paused && !this.ended && !this.guest && !this.naRede && (this.saveT += t) > 300 && (this.saveT = 0, this.autoSave());
    const c = Math.floor(a.tick / 600);
    if (!this.ended && !this.guest && !this.naRede && c > this.marco) {
      for (const d of Hp) d > this.marco && d <= c && Ot("marco_partida", { min: d, civ: a.players[Me].civ });
      this.marco = c;
    }
    if (!Nh && !this.paused && !this.carregando && !document.hidden && (this.perfT += t, this.perfT > 10 && this.perfN++, this.perfT >= 40 && (Nh = !0, Ot("desempenho", { fps: Gp(this.perfN / (this.perfT - 10)), q: ["alta", "media", "baixa"][Ba] }))), e0 && !this.paused && !this.carregando && (this.autoT += t, this.autoN++, this.autoT > 4)) {
      e0 = !1;
      const d = this.autoN / this.autoT;
      d < 40 && Ba < 2 && (Qf(Ba + 1), this.scene.setQuality(Ba), this.hud.toast(b("q.auto", { q: b(`q.${hi[Ba].key}`), fps: Math.round(d) })));
    }
  }
  /** avisos da partida para a medição anônima do site (o que cada um quer dizer: docs/09-medicao.md) */
  medir(t) {
    const [a, o] = t.split("."), s = this.world, i = s.players[Me].era, r = Number(o) === ea ? "barbaros" : "rival";
    a === "centerDanger" ? Ot("centro_em_perigo", { por: r, era: i }) : a === "centerLost" ? this.derrotaPor = r : a === "hunger" && Ot("fome", { era: i, ano: Math.min(3, s.year) });
  }
  end(t, a) {
    const o = this.world, s = a === void 0 ? void 0 : gt(t === "victory" ? "end.mar.victory.d" : "end.mar.defeat.d", o.players[a]?.civ, { p: a === Me ? b("tribe.you") : this.nomesDasTribos()[a] ?? "" });
    if (this.naRede) {
      Ot("amigo", { acao: t === "victory" ? "venceu" : "perdeu", papel: ln() ? "anfitriao" : "convidado" });
      const i = ge?.modo === 2 ? "time" : "tribo";
      this.fotografa(t), this.fimCartao = { result: t, online: i, desc: s }, this.ended = !0, this.setMode("normal"), we.showEnd(t, Math.floor(o.tick / 600), o.players[Me].era, i, this.fim, this.premio, !0, s);
      return;
    }
    this.guest || (t === "victory" ? Ot("fim_vitoria", { civ: o.players[Me].civ, era: o.players[Me].era }) : Ot("fim_derrota", { civ: o.players[Me].civ, por: this.derrotaPor || "rival" }), Pd(this.owner), Yb(this.owner)), this.fotografa(t), this.fimCartao = { result: t, desc: s }, this.ended = !0, this.setMode("normal"), we.showEnd(t, Math.floor(this.world.tick / 600), this.world.players[Me].era, void 0, this.fim, this.premio, !0, s);
  }
  dispose() {
    this.cancelaCarregando?.(), this.snd.dispose(), this.input.dispose(), this.hud.dispose(), this.scene.dispose();
  }
}
let X = null, Re = null;
const em = (e, t, a = null) => ({ amigo: e, papel: t, parceiro: "", ativo: !1, pediu: !1, pausado: !1, parado: !1, ultimoTurno: performance.now(), host: new Wf(), guest: new Vf(), papelConvidado: a });
function tr() {
  const e = Re;
  return !e || !e.papelConvidado ? null : e.papel === "convidado" ? e.papelConvidado : e.ativo ? g0(e.papelConvidado) : null;
}
function t0(e) {
  const t = Re;
  t?.papel === "anfitriao" && t.amigo.pausa(e, rv(t.papelConvidado));
}
const a0 = (e, t) => we.setConvite({ estado: t, codigo: e.amigo.codigo, nome: t === "junto" ? e.parceiro : void 0, papel: e.papelConvidado ?? void 0 });
async function g4(e) {
  if (!(!X || Re || X.ended)) {
    we.setConvite({ estado: "criando" });
    try {
      Re = em(await br.convidar(b4), "anfitriao", e), Ot("amigo", { acao: "convidou", papel: e });
    } catch {
      we.setConvite({ estado: "erro" });
    }
  }
}
function v4() {
  const e = Re;
  if (!e || e.papel !== "anfitriao" || !e.papelConvidado) return;
  e.papelConvidado = g0(e.papelConvidado), e.ativo && t0(X?.paused ?? !1), a0(e, e.ativo ? "junto" : "aberto"), X?.aplicarPapel();
  const t = tr();
  t && X?.hud.toast(b("papel.agora", { papel: b(`papel.${t}`) }));
}
function b4(e) {
  const t = Re;
  if (!(!t || t.papel !== "anfitriao"))
    switch (e.t) {
      case "codigo":
        a0(t, "aberto");
        break;
      case "entrou": {
        const a = t.ativo;
        t.parceiro = e.nome, a0(t, "junto"), qh(!a), a || (X?.hud.toast(t.papelConvidado ? b("amigo.entrouComo", { name: e.nome, papel: b(`papel.${t.papelConvidado}`) }) : b("amigo.entrou", { name: e.nome })), Ot("amigo", { acao: "entrou", papel: "anfitriao" }));
        break;
      }
      case "saiu":
        Rh(t, e.nome);
        break;
      case "ordem":
        if (t.ativo && X && !X.ended) {
          const a = X.world, o = t.host.ordemDoAmigo(a, e.d, Me, (s) => df(a, t.papelConvidado, s));
          o && X.pingAmigo(o);
        }
        break;
      // só o que é do papel dele (D31)
      case "pede":
        t.ativo && (qh(!1), Ot("amigo", { acao: "sincronizou", papel: "anfitriao" }));
        break;
      case "caiu":
        X?.hud.setFaixa(b("amigo.caiu"));
        break;
      case "reconectou":
        X?.hud.setFaixa(null), e.sozinho && t.ativo && Rh(t, t.parceiro);
        break;
      case "erro":
        tm(!1), we.setConvite({ estado: "erro" });
        break;
    }
}
function Rh(e, t) {
  e.ativo = !1, X && (X.world.onApplied = null, X.hud.setAmigo(null), X.hud.toast(b(e.papelConvidado ? "amigo.saiuTudo" : "amigo.saiu", { name: t })), X.aplicarPapel()), a0(e, "aberto");
}
function qh(e) {
  const t = X, a = Re;
  if (!t || !a || t.ended) return;
  const o = JSON.stringify(Sd(t.world)), s = Bi(JSON.parse(o));
  for (const r of t.world.takePendingExt()) s.issue(r, !0);
  const i = t.paused && !e;
  qo(s, t.owner, t.view()), a.host.ligar(s), a.ativo = !0, a.amigo.jogo(o), X.hud.setAmigo(a.parceiro), X.aplicarPapel(), i ? X.pause() : t0(!1);
}
function tm(e = !0) {
  const t = Re;
  !t || t.papel !== "anfitriao" || (Re = null, t.amigo.sair(), X && (X.world.onApplied = null, X.hud.setAmigo(null), X.hud.setFaixa(null), X.aplicarPapel()), we.setConvite(null), e && Ot("amigo", { acao: "encerrou", papel: "anfitriao" }));
}
function y4(e) {
  Re || X || (we.setAmigoMsg(b("amigo.entrando"), !0), Re = em(br.entrar(e, x4), "convidado"));
}
function x4(e) {
  const t = Re;
  if (!(!t || t.papel !== "convidado"))
    switch (e.t) {
      case "oi":
        t.parceiro = e.nome, we.setAmigoMsg(b("amigo.entrandoEm", { name: e.nome }), !0);
        break;
      case "jogo": {
        if (e.v !== vr) {
          H0(b("amigo.erro.t"), b("amigo.versao"));
          return;
        }
        let a = null;
        try {
          a = Bi(e.d);
        } catch {
          a = null;
        }
        if (!a) {
          t.pediu = !0, t.amigo.pedir();
          return;
        }
        const o = !X;
        qo(a, "", X ? X.view() : void 0), t.guest.ligar(a), t.ativo = !0, t.pediu = !1, t.parado = !1, t.ultimoTurno = performance.now(), X.hud.setAmigo(t.parceiro), X.hud.setFaixa(t.pausado ? b("amigo.pausado") : null), o && (Ot("amigo", { acao: "entrou", papel: "convidado" }), ui(!1));
        break;
      }
      case "turno":
        t.ativo && X && (t.ultimoTurno = performance.now(), t.guest.receber(X.world, e.d));
        break;
      case "pausa": {
        t.pausado = e.on, t.ultimoTurno = performance.now(), X?.hud.setFaixa(e.on ? b("amigo.pausado") : null);
        const a = nv(e.papel);
        if (a !== t.papelConvidado) {
          const o = t.papelConvidado;
          t.papelConvidado = a, X?.aplicarPapel(), a && X && X.hud.toast(b(o ? "papel.agora" : "papel.voceE", { papel: b(`papel.${a}`) }));
        }
        break;
      }
      case "espera":
        X?.hud.setFaixa(b("amigo.espera"));
        break;
      case "voltou":
        t.ultimoTurno = performance.now(), t.parado = !1, X?.hud.setFaixa(b("amigo.sincronizando"));
        break;
      // o jogo vem de novo
      case "caiu":
        X?.hud.setFaixa(b("amigo.caiu")), Ot("amigo", { acao: "caiu", papel: "convidado" });
        break;
      case "reconectou":
        t.ultimoTurno = performance.now(), t.parado = !1, X?.hud.setFaixa(b("amigo.sincronizando"));
        break;
      // a sala avisa o anfitrião, que manda o jogo de novo
      case "fim":
        H0(b("amigo.fim.t"), b("amigo.fim")), Ot("amigo", { acao: "fim", papel: "convidado" });
        break;
      case "erro":
        H0(b("amigo.erro.t"), !e.msg || e.msg === "rede" ? b("amigo.semRede") : e.msg);
        break;
    }
}
function H0(e, t) {
  const a = Re;
  Re = null, a?.amigo.sair(), X ? (X.paused = !0, X.hud.setFaixa(null), we.showInfo(e, t)) : we.setAmigoMsg(t, !1);
}
let ge = null;
function Xi(e) {
  X?.hud.toast(e), ge && (ge.aviso = { texto: e, ate: performance.now() + 4e3 });
}
const ln = () => !!ge && ge.anf === ge.eu, Bc = (e) => e.players.some((t, a) => e.time(a) === e.time(Me) && !t.defeated), am = (e) => ({ conn: e, eu: -1, anf: 0, modo: 1, nomes: [], fora: /* @__PURE__ */ new Set(), host: new Wf(), guest: new Vf(), ativo: !1, pediu: !1, pausado: !1, parado: !1, ultimoTurno: performance.now(), olhando: !1, aviso: null }), ks = (e) => ge?.nomes[e] || b("sala.computador");
async function M4() {
  if (!(ge || Re || X)) {
    we.setPartidaMsg(b("online.criando"), !0);
    try {
      ge = am(await Tr.nova(om)), Ot("amigo", { acao: "criou", papel: "anfitriao" });
    } catch {
      we.setPartidaMsg(b("online.erroCriar"), !1);
    }
  }
}
function k4(e) {
  ge || Re || X || (we.setPartidaMsg(b("online.entrando"), !0), ge = am(Tr.entrar(e, om)));
}
function om(e) {
  const t = ge;
  if (t)
    switch (e.t) {
      case "sala":
        t.eu = e.sala.eu, we.setPartidaMsg("", !1), we.showLobby(e.sala);
        break;
      case "comeca":
        A4(t, e.c);
        break;
      case "turno":
        t.ativo && X && t.anf !== t.eu && (t.ultimoTurno = performance.now(), t.guest.receber(X.world, e.d));
        break;
      case "jogo":
        z4(t, e.v, e.d);
        break;
      case "pausa":
        t.anf !== t.eu && (t.pausado = e.on, t.ultimoTurno = performance.now(), X?.hud.setFaixa(e.on ? b("online.pausado", { name: ks(t.anf) }) : null));
        break;
      case "ordem":
        t.anf === t.eu && t.ativo && X && !X.ended && t.nomes[e.v] && !t.fora.has(e.v) && t.host.ordemDoAmigo(X.world, e.d, e.v);
        break;
      case "pede":
        t.anf === t.eu && t.ativo && zn();
        break;
      case "sinal":
        X && t.ativo && X.world.aliado(Me, e.v) && X.mostrarSinal(e.v, e.tipo, e.x, e.z);
        break;
      case "caiu":
        if (!X) break;
        e.v === t.anf ? X.hud.setFaixa(b("online.esperaAnf", { name: ks(e.v) })) : Xi(b("online.caiu", { name: ks(e.v) }));
        break;
      case "voltou":
        X && (Xi(b("online.voltou", { name: ks(e.v) })), e.v === t.anf && X.hud.setFaixa(b("online.sincronizando"))), t.anf === t.eu && zn();
        break;
      case "saiu":
        t.fora.add(e.v), X && Xi(b("online.saiu", { name: ks(e.v) })), t.anf === t.eu && t.ativo && X && !X.ended && X.world.players[e.v] && !X.world.players[e.v].ai && (X.world.issue({ type: "ia", player: e.v }, !0), Ot("amigo", { acao: "assumiu", papel: "anfitriao" }));
        break;
      case "anfitriao":
        t.anf = e.v;
        for (const a of e.fora) t.fora.add(a);
        if (e.v === t.eu) {
          if (!X || !t.ativo) {
            t.conn.cede();
            break;
          }
          for (const a of t.fora) X.world.players[a] && !X.world.players[a].ai && X.world.issue({ type: "ia", player: a }, !0);
          Xi(b("online.anfitriaoVoce")), zn();
        } else
          t.pediu = !0, Xi(b("online.anfitriao", { name: ks(e.v) })), X?.hud.setFaixa(b("online.sincronizando"));
        break;
      case "reconectando":
        X ? X.hud.setFaixa(b("online.reconectando")) : we.setPartidaMsg(b("online.reconectando"), !0);
        break;
      case "fim":
        Fc(e.motivo === "criador" ? b("sala.fechou") : b("online.fim"));
        break;
      case "erro":
        Fc(!e.msg || e.msg === "rede" ? b("online.semRede") : e.msg);
        break;
    }
}
function A4(e, t) {
  e.eu = t.eu, e.anf = t.anf, e.modo = t.modo, e.nomes = t.vagas;
  for (const s of t.fora) e.fora.add(s);
  if (Me = t.eu, t.volta) {
    e.anf === e.eu ? X && e.ativo ? zn() : e.conn.cede() : (e.pediu = !0, X?.hud.setFaixa(b("online.sincronizando")));
    return;
  }
  const a = Hn[t.modo] ?? Hn[1], o = new ad(t.semente, a.vagas, { humanos: hv(t.vagas), times: a.times, difficulty: t.dif, regras: t.regras, civs: t.civs.length ? t.civs : void 0, tipo: t.mapa });
  qo(o, ""), e.anf === e.eu ? e.host.ligar(o) : e.guest.ligar(o), e.ativo = !0, e.ultimoTurno = performance.now(), X?.hud.toast(b("online.voceE", { cor: b(`cor.${t.eu}`) })), e.anf === e.eu && Ot("amigo", { acao: "comecou", papel: "anfitriao" }), ui(e.anf === e.eu);
}
function z4(e, t, a) {
  if (e.anf === e.eu || X?.ended) return;
  if (t !== vr) {
    Fc(b("amigo.versao"));
    return;
  }
  let o = null;
  try {
    o = Bi(a);
  } catch {
    o = null;
  }
  if (!o) {
    e.conn.pedir();
    return;
  }
  Me = e.eu, qo(o, "", X ? X.view() : void 0), e.guest.ligar(o), e.ativo = !0, e.pediu = !1, e.parado = !1, e.ultimoTurno = performance.now(), X.hud.setFaixa(e.pausado ? b("online.pausado", { name: ks(e.anf) }) : null);
}
function zn() {
  const e = X, t = ge;
  if (!e || !t || e.ended) return;
  const a = JSON.stringify(Sd(e.world)), o = Bi(JSON.parse(a));
  for (const r of e.world.takePendingExt()) o.issue(r, !0);
  const s = e.paused, i = we.kind;
  qo(o, "", e.view()), t.host.ligar(o), t.ativo = !0, t.pediu = !1, t.conn.jogo(a), s ? (X.paused = !0, i === "online" && we.showOnline(Ba, !0), t.conn.pausa(!0)) : t.conn.pausa(!1), X.hud.setFaixa(null);
}
function Fc(e) {
  const t = ge;
  if (ge = null, t?.conn.sair(), Me = 0, X) {
    X.paused = !0, X.hud.setFaixa(null), we.showInfo(b("online.titulo"), e);
    return;
  }
  Rr(), we.showStartOnline(Is), we.setPartidaMsg(e, !1);
}
function T4() {
  const e = ge;
  e && (e.ativo && Ot("amigo", { acao: "saiu", papel: e.anf === e.eu ? "anfitriao" : "convidado" }), Tn("online"));
}
let Nh = !1;
const hn = (e) => ss("ordem_primeira", { tipo: e }), U0 = (e, t) => Ot("partida_continuada", { era: e.players[Me].era, de: t });
Id.addEventListener("webglcontextlost", () => ss("problema", { tipo: "webgl" }));
const sm = {
  cont: async () => {
    const e = Is.save;
    if (!e) return;
    if (e.from === "cloud") {
      const a = await Gf();
      let o = null;
      try {
        o = a ? Bi(a) : null;
      } catch {
        o = null;
      }
      if (o && a) {
        Db(a, e.owner), qo(o, e.owner), U0(o, "nuvem"), ui();
        return;
      }
      ss("problema", { tipo: "carregar" });
    }
    const t = Lb(e.owner);
    if (!t) {
      ss("problema", { tipo: "carregar" }), Pd(e.owner), Rr();
      return;
    }
    if (e.adopt) {
      const a = Ko();
      if (a) {
        Ed("", a), qo(t, a), U0(t, "aparelho"), ui();
        return;
      }
    }
    qo(t, e.owner), U0(t, "aparelho"), ui();
  },
  start: (e) => {
    const t = [e.civ, ...Array.from({ length: e.rivals }, () => e.civRivais === "sorteio" ? la[Math.floor(Math.random() * la.length)] : e.civRivais)];
    qo(new ad(Qn("seed", Date.now() % 1000000007 >>> 0), e.rivals + 1, { humans: 1, difficulty: e.difficulty, regras: e.regras, civs: t, tipo: e.mapa, testUnits: Math.min(600, Qn("units", 0)) }), Ko()), Ot("partida_nova", { escolha: `${e.civ}_${e.mapa}`, dif: jp[e.difficulty] ?? "normal" });
    const a = ya.get("dicas") === "1" || ya.get("autostart") !== "1" && !av();
    ui(!0, () => {
      a && X?.dicas();
    });
  },
  resume: () => X?.resume(),
  save: () => X?.save() ?? Promise.resolve("fail"),
  quit: () => {
    X?.autoSave(), Tn();
  },
  quality: (e) => {
    Qf(e), e0 = !1, X?.scene.setQuality(e);
  },
  help: () => {
    X?.resume(), X?.hud.openHelp();
  },
  watch: () => we.hide(),
  toMenu: () => Tn(ge ? "online" : ""),
  login: () => {
    Sh();
  },
  profile: () => {
    Kb();
  },
  // na pausa: entrou na conta, então o jogo (sem conta) passa para ela e já é salvo lá
  loginPause: async () => {
    if (await Sh(), X && Ks()) {
      const e = await X.save();
      we.updatePause(X.owner, y0(), e);
    }
  },
  convidar: (e) => {
    g4(e);
  },
  trocarPapeis: () => v4(),
  encerrarConvite: () => tm(),
  entrarAmigo: (e) => y4(e),
  sairAmigo: () => {
    const e = Re;
    Re = null, e?.amigo.sair(), Tn();
  },
  criarPartida: () => {
    M4();
  },
  entrarPartida: (e) => k4(e),
  cfgPartida: (e, t, a, o) => ge?.conn.cfg(e, t, a, o),
  civVaga: (e, t) => {
    const a = ge;
    a && a.conn.civ(e, t === a.eu ? void 0 : t);
  },
  trocarVagas: (e, t) => ge?.conn.trocar(e, t),
  comecarPartida: () => ge?.conn.comecar(),
  sairPartida: () => T4(),
  olharPartida: () => {
    we.hide(), ge && X && (ge.olhando = !0, Bc(X.world) || X.scene.setFog(!1));
  }
  // sem o time, vê o mapa inteiro
}, we = new Mb(sm);
function ui(e = !0, t) {
  if (!X || ya.get("autostart") === "1" && ya.get("carregando") !== "1") {
    t?.();
    return;
  }
  X.carregar(e, t);
}
function qo(e, t, a) {
  X?.dispose(), X = new p4(e, t), a && X.setView(a), we.hide();
  const o = X;
  window.__amigo = () => Re && { papel: Re.papel, ativo: Re.ativo, pediu: Re.pediu, divergiu: Re.guest.divergiu, ate: Re.guest.ate, parceiro: Re.parceiro }, window.__online = () => ge && { eu: ge.eu, anf: ge.anf, ativo: ge.ativo, pediu: ge.pediu, divergiu: ge.guest.divergiu, fora: [...ge.fora], olhando: ge.olhando }, window.__origines = {
    world: e,
    scene: o.scene,
    input: o.input,
    game: o,
    screen: (s, i, r = 0.5) => {
      const n = o.scene.camera.cam.position.clone().set(s, Be(e.map, s, i) + r, i).project(o.scene.camera.cam);
      return [(n.x + 1) / 2 * innerWidth, (1 - n.y) / 2 * innerHeight, n.z < 1 ? 1 : 0];
    }
  };
}
function Tn(e = "") {
  if (Re) {
    const t = Re;
    Re = null, t.amigo.sair();
  }
  if (ge) {
    const t = ge;
    ge = null, t.conn.sair();
  }
  Me = 0, we.setConvite(null), X?.dispose(), X = null, ue.setScene("menu"), Kt.menu(), Cr.setClearColor(1911332, 1), Cr.clear(), Rr(), e === "online" && (we.setPartidaMsg("", !1), we.showStartOnline(Is));
}
let Is = { acc: "loading", save: null, other: null }, W0 = 0;
async function Rr() {
  const e = ++W0;
  if (Is = Bh(null, Ks()), we.showStart(Is), !Ks()) return;
  const t = await Xb();
  e !== W0 || we.kind !== "start" || (await C4(t), !(e !== W0 || we.kind !== "start") && (Is = Bh(t, !1), we.updateStart(Is)));
}
async function C4(e) {
  const t = Ko();
  if (!t || jb()) return;
  const a = Gb("");
  if (a && e && !cr(t)) {
    const o = await Gf();
    o && o.seed === a.seed && a.tick >= o.tick && Ed("", t);
  }
  Hb();
}
function Bh(e, t) {
  const a = y0();
  if (a === "loading") return { acc: a, save: null, other: null };
  const o = Ko();
  if (o) {
    const i = e ? Jb(e) : null, r = cr(o);
    if (i && (!r || (i.savedAt ?? 0) > (r.savedAt ?? 0))) return { acc: a, save: { meta: i, from: "cloud", owner: o, adopt: !1 }, other: null, pending: t };
    if (r) return { acc: a, save: { meta: r, from: "device", owner: o, adopt: !1 }, other: null, pending: t };
    const n = cr("");
    return { acc: a, save: n ? { meta: n, from: "device", owner: "", adopt: !0 } : null, other: null, pending: t };
  }
  const s = cr("");
  return { acc: a, save: s ? { meta: s, from: "device", owner: "", adopt: !1 } : null, other: Ub()[0]?.dono ?? null };
}
Wb(() => {
  we.kind === "start" ? Rr() : we.kind === "pause" && X && we.updatePause(X.owner, y0());
});
addEventListener("resize", () => {
  Cr.setSize(innerWidth, innerHeight, !1), X?.resize();
});
Cr.setSize(innerWidth, innerHeight, !1);
let _c = performance.now();
const im = () => X?.autoSave(!0);
document.addEventListener("visibilitychange", () => {
  _c = performance.now(), document.hidden ? im() : us();
});
addEventListener("pagehide", () => {
  if (im(), Re?.papel === "anfitriao") {
    const e = Re;
    Re = null, e.amigo.sair();
  }
  if (ge) {
    const e = ge;
    ge = null, e.conn.sair();
  }
});
let un = 0, V0 = 0, rm = !1;
ya.get("autostart") === "1" && (window.__clock = { manual: (e) => {
  rm = e;
}, step: (e) => X?.frame(e) });
function nm(e) {
  const t = Math.min(0.1, (e - _c) / 1e3);
  _c = e, X && !rm && X.frame(t), V0++, un += t, un > 1 && (window.__fps = V0 / un, V0 = 0, un = 0), requestAnimationFrame(nm);
}
requestAnimationFrame(nm);
const cm = ya.get("sons") === "1" || location.hash === "#sons";
ue.install();
cm || Kt.menu();
document.addEventListener("click", (e) => {
  const t = e.target?.closest?.("button");
  t && t.closest("#hud, #menus") && t.id !== "btn-som" && t.id !== "btn-som-inicio" && Ka(t.getAttribute("aria-disabled") === "true" ? "ui.denied" : "ui.click");
}, !0);
window.__som = { ids: m4, measure: f4, audio: ue, played: qc, music: Kt };
if (cm) u4();
else if (ya.get("autostart") === "1") {
  const e = (t) => {
    const a = ya.get(t);
    return la.includes(a ?? "") ? a : null;
  };
  sm.start({
    rivals: Math.min(3, Math.max(1, Qn("players", 4) - 1)),
    difficulty: Math.min(2, Qn("difficulty", 1)),
    regras: ya.get("regras") === "beta" ? "beta" : "normal",
    civ: e("civ") ?? "roma",
    civRivais: ya.get("civrivais") === "sorteio" ? "sorteio" : e("civrivais") ?? "roma",
    mapa: Wc(ya.get("mapa"))
  });
} else
  Rr(), Vb();
bv().then((e) => we.setAmigoDisponivel(e));
a4().then((e) => we.setOnlineDisponivel(e));
const K0 = document.getElementById("loading");
K0 && (K0.style.opacity = "0", setTimeout(() => K0.remove(), 450));
