var Ph = Object.defineProperty;
var Ih = (t, e, a) => e in t ? Ph(t, e, { enumerable: !0, configurable: !0, writable: !0, value: a }) : t[e] = a;
var y = (t, e, a) => Ih(t, typeof e != "symbol" ? e + "" : e, a);
import { C as vt, M as ws, a as Rh, R as wh, P as br, B as ga, b as Na, c as Nn, V as Re, S as fc, d as Hi, D as qh, I as Bn, e as tn, f as Ca, g as Dt, h as Qa, F as ho, E as mc, Q as fs, i as bt, j as Oh, k as Nh, G as Go, l as et, T as pc, m as qt, n as gc, o as Ro, p as bc, q as Fn, r as vc, s as Bh, t as Fh, u as Dh, v as Lh, w as jh, U as _h, L as Gh, x as Hh, H as Uh, y as Vh, z as Wh, W as Kh, A as Xh, J as Yh } from "./three-tIftsQV1.js";
(function() {
  const e = document.createElement("link").relList;
  if (e && e.supports && e.supports("modulepreload"))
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
function Jh(t = document, e = window) {
  const a = (r) => {
    r.cancelable && r.preventDefault();
  };
  for (const r of ["gesturestart", "gesturechange", "gestureend"]) t.addEventListener(r, a, { passive: !1 });
  t.addEventListener("touchmove", (r) => {
    r.touches.length > 1 && a(r);
  }, { passive: !1 }), e.addEventListener("wheel", (r) => {
    r.ctrlKey && a(r);
  }, { passive: !1 });
  const o = e.visualViewport, s = t.querySelector('meta[name="viewport"]');
  if (!o || !s) return;
  let i = !1;
  o.addEventListener("resize", () => {
    if (o.scale <= 1.01 || i) return;
    const r = t.activeElement;
    if (r instanceof HTMLInputElement || r instanceof HTMLTextAreaElement) return;
    i = !0;
    const n = s.getAttribute("content") ?? "";
    s.setAttribute("content", n + ", minimum-scale=1"), setTimeout(() => {
      s.setAttribute("content", n), i = !1;
    }, 300);
  });
}
const K = 256;
function La(t) {
  if (t <= 0) return 0;
  let e = Math.floor(Math.sqrt(t));
  for (; e * e > t; ) e--;
  for (; (e + 1) * (e + 1) <= t; ) e++;
  return e;
}
const ra = (t, e) => Math.trunc(t / e), Ui = 10, Dn = 5, Zh = [30, 60, 90, 115, 135, 150], To = ["food", "wood", "stone", "metal", "coins"], H = [
  { key: "villager", cls: "villager", hp: 25, atk: 3, armor: 0, range: 0.6, cd: 15, speed: 0.95, radius: 0.28, sight: 8, pop: 1, cost: { food: 50 }, time: 20, era: 0, hunt: 2.6 },
  { key: "warrior", cls: "infantry", hp: 40, atk: 5, armor: 0, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 40, wood: 20 }, time: 18, era: 0, next: "axeman" },
  { key: "hunter", cls: "ranged", hp: 30, atk: 4, armor: 0, range: 5, cd: 20, speed: 1, radius: 0.28, sight: 8, pop: 1, cost: { food: 30, wood: 30 }, time: 20, era: 0, next: "archer", proj: "spear", muro: 25 },
  { key: "dog", cls: "scout", hp: 30, atk: 2, armor: 0, range: 0.6, cd: 10, speed: 1.9, radius: 0.25, sight: 12, pop: 1, cost: { food: 40 }, time: 15, era: 0, muro: 25 },
  { key: "axeman", cls: "infantry", hp: 55, atk: 7, armor: 1, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 45, wood: 25 }, time: 18, era: 1, next: "swordsman", muro: 200 },
  { key: "archer", cls: "ranged", hp: 32, atk: 5, armor: 0, range: 6, cd: 20, speed: 1, radius: 0.28, sight: 8, pop: 1, cost: { food: 30, wood: 40 }, time: 22, era: 1, next: "slinger", proj: "arrow", muro: 25 },
  { key: "spearman", cls: "spear", hp: 50, atk: 5, armor: 1, range: 0.9, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 35, wood: 25 }, time: 18, era: 1, next: "hoplite", nextEg: "lanceiro", bonus: [{ vs: "animal", dmg: 6 }, { vs: "cavalry", dmg: 8 }], muro: 50 },
  { key: "deer", cls: "animal", hp: 12, atk: 0, armor: 0, range: 0, cd: 10, speed: 0.9, radius: 0.32, sight: 6, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 150, mode: "flee", run: 1.8 } },
  { key: "boar", cls: "animal", hp: 40, atk: 3, armor: 0, range: 0.7, cd: 15, speed: 0.8, radius: 0.32, sight: 6, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 250, mode: "fight", run: 1.6 } },
  { key: "wolf", cls: "animal", hp: 20, atk: 3, armor: 0, range: 0.7, cd: 12, speed: 1.1, radius: 0.3, sight: 5, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 0, mode: "predator", run: 2 } },
  { key: "aurochs", cls: "animal", hp: 60, atk: 5, armor: 1, range: 0.8, cd: 15, speed: 0.7, radius: 0.45, sight: 6, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 400, mode: "fight", run: 1.4 } },
  { key: "barbarian", cls: "infantry", hp: 45, atk: 5, armor: 0, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 0, cost: {}, time: 0, era: 0 },
  // Era III (M2)
  { key: "swordsman", cls: "infantry", hp: 60, atk: 8, armor: 1, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 45, metal: 20 }, time: 20, era: 2, next: "hoplite", nextEg: "machado", bonus: [{ vs: "spear", dmg: 3 }] },
  { key: "slinger", cls: "ranged", hp: 32, atk: 5, armor: 0, range: 6, cd: 18, speed: 1.05, radius: 0.28, sight: 8, pop: 1, cost: { food: 30, stone: 25 }, time: 20, era: 2, next: "velite", nextEg: "nubio", proj: "stone", bonus: [{ vs: "infantry", dmg: 2 }], muro: 50 },
  { key: "horseman", cls: "cavalry", hp: 90, atk: 8, armor: 1, range: 0.8, cd: 15, speed: 1.75, radius: 0.45, sight: 9, pop: 2, cost: { food: 60, metal: 35 }, time: 26, era: 2, next: "eques", nextEg: "medjay", bonus: [{ vs: "ranged", dmg: 4 }, { vs: "siege", dmg: 10 }], muro: 50 },
  { key: "ram", cls: "siege", hp: 160, atk: 35, armor: 4, range: 1.15, cd: 30, speed: 0.5, radius: 0.6, sight: 5, pop: 3, cost: { wood: 150, metal: 30 }, time: 35, era: 2, siege: !0, muro: 200, nextEg: "ariete_coberto" },
  // Era IV · Reino (M3). O espadachim e o lanceiro viram hoplitas (a falange: lança e escudo redondo, vence a cavalaria);
  // o cavaleiro vira eques. O fundeiro continua (vira vélite na República)
  { key: "hoplite", cls: "infantry", hp: 70, atk: 9, armor: 2, range: 0.9, cd: 15, speed: 0.9, radius: 0.3, sight: 7, pop: 1, cost: { food: 50, metal: 25 }, time: 22, era: 3, next: "hastatus", bonus: [{ vs: "cavalry", dmg: 6 }, { vs: "animal", dmg: 4 }] },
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
  { key: "hipopotamo", cls: "animal", hp: 80, atk: 6, armor: 1, range: 0.9, cd: 16, speed: 0.7, radius: 0.55, sight: 6, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 500, mode: "fight", run: 1.3 } }
], ge = Object.fromEntries(H.map((t, e) => [t.key, e])), Ee = 60, ve = 100, he = [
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
    trainsEg: [["warrior", "hunter", "dog"], ["axeman", "spearman", "archer", "dog"], ["swordsman", "spearman", "slinger", "dog"], ["machado", "lanceiro", "nubio", "sherden", "dog"], ["guarda", "assiut_lanca", "assiut_arco", "sherden", "dog"], ["khopesh", "corredor", "arco_composto", "sherden", "farao", "dog"]],
    buildable: !0
  },
  { key: "farm", hp: 80, size: 3, sight: 3, cost: { wood: 60 }, time: 15, era: 1, walk: !0, buildable: !0 },
  { key: "pen", hp: 150, size: 3, sight: 5, cost: { wood: 80 }, time: 30, era: 1, buildable: !0 },
  { key: "sanctuary", hp: 250, size: 2, sight: 7, cost: { wood: 40, stone: 60 }, time: 40, era: 1, buildable: !0, cura: { r: 6, cd: 20 } },
  { key: "camp", hp: 400, size: 4, sight: 8, cost: {}, time: 0, era: 0 },
  // Era III (M2)
  { key: "forge", hp: 350, size: 2, sight: 6, cost: { wood: 100, stone: 60 }, time: 40, era: 2, buildable: !0, research: ["bronze", "iron"] },
  { key: "market", hp: 350, size: 3, sight: 7, cost: { wood: 150, stone: 40 }, time: 45, era: 2, buildable: !0, market: !0, research: ["wheel"] },
  { key: "stable", hp: 350, size: 3, sight: 7, cost: { wood: 150 }, time: 45, era: 2, buildable: !0, trains: [[], [], ["horseman"], ["eques"], ["eques"], ["ala"]], trainsEg: [[], [], ["horseman"], ["medjay"], ["medjay"], ["carro"]] },
  { key: "workshop", hp: 350, size: 3, sight: 6, cost: { wood: 175 }, time: 45, era: 2, buildable: !0, trains: [[], [], ["ram"], ["ram"], ["ram", "scorpio", "ballista"]], trainsEg: [[], [], ["ram"], ["ram"], ["ariete_coberto"]] },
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
], yc = 600 * 10, Fe = Object.fromEntries(he.map((t, e) => [t.key, e])), Ln = (t, e, a = "roma") => {
  const o = a === "egito" && t.trainsEg ? t.trainsEg : t.trains;
  return o?.[Math.min(e, o.length - 1)] ?? [];
}, x0 = (t) => new Set(he.flatMap((e) => (t === "egito" && e.trainsEg ? e.trainsEg : e.trains ?? []).flat())), Qh = { roma: x0("roma"), egito: x0("egito") }, Ao = (t, e) => e.some((a) => Qh[a].has(t)), eu = (t, e) => e === "egito" && t.nextEg !== void 0 ? t.nextEg : t.next, tu = { house: { wood: 15 }, tufa: { stone: 5 } }, qs = (t, e, a) => e === "egito" && a >= Ve ? tu[t.key] ?? t.cost : t.cost, au = 80, ou = ["sed", "hathor", "renenutet", "ptah", "sekhmet", "wepet", "opet", "montu", "vale", "khoiak", "bastet", "khnum"], ha = [
  { cost: { food: 400, wood: 150 }, time: 90 },
  { cost: { food: 900, wood: 400, stone: 200 }, time: 120 },
  { cost: { food: 1400, wood: 700, stone: 500, metal: 400 }, time: 150 },
  // Fundação de Roma (Era IV, M3)
  { cost: { food: 2e3, stone: 900, metal: 600, coins: 600 }, time: 180 },
  // República (Era V, M3)
  { cost: { food: 2600, stone: 1200, metal: 900, coins: 1400 }, time: 210 }
  // Império (Era VI, M4)
], Ga = [
  { key: "bronze", cost: { food: 120, metal: 60 }, time: 40, at: "forge" },
  // +1 ataque dos soldados
  { key: "iron", cost: { food: 180, metal: 120 }, time: 60, at: "forge", needs: "bronze" },
  // +1 ataque e +1 armadura dos soldados
  { key: "wheel", cost: { wood: 120, metal: 40 }, time: 40, at: "market" }
  // coletores levam 15
], Gt = 200, Vi = Object.fromEntries(Ga.map((t, e) => [t.key, e])), Co = { give: 100, get: 60, fair: 85 }, su = 300, Oo = ["food", "wood", "stone", "metal", "coins"], po = { berry: 0.4, carcass: 0.5, farm: 0.33, wood: 0.37, stone: 0.3, metal: 0.28, silver: 0.25 }, iu = 10, jn = ["#c0392b", "#2e6fd8", "#e0a526", "#7c3fb0"], Ot = 6, De = -1, ot = 60 * Ui, ru = ot * 12, nu = 2, lu = 3, qi = [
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
], Ve = 3, xc = (t) => t === "beta" ? "beta" : "normal", k0 = [12, 16, 19, 23, 26, 30], cu = 4, du = 4, hu = 10, uu = 8, fu = 4, M0 = [100, 160, 180, 200, 220, 240], mu = [15], pu = 130;
function $a(t, e, a) {
  let o = Math.imul(t | 0, 374761393) + Math.imul(e | 0, 668265263) + Math.imul(a | 0, 1442695041) | 0;
  return o = Math.imul(o ^ o >>> 13, 1274126177), ((o ^ o >>> 16) >>> 0) / 4294967296;
}
const A0 = (t) => t * t * (3 - 2 * t);
function gu(t, e, a) {
  const o = Math.floor(t), s = Math.floor(e), i = t - o, r = e - s, n = A0(i), l = A0(r), c = $a(o, s, a), d = $a(o + 1, s, a), h = $a(o, s + 1, a), f = $a(o + 1, s + 1, a);
  return c + (d - c) * n + (h - c) * l + (c - d - h + f) * n * l;
}
function oa(t, e, a, o = 4) {
  let s = 0, i = 0.5, r = 1, n = 0;
  for (let l = 0; l < o; l++)
    s += i * gu(t * r, e * r, a + l * 31), n += i, i *= 0.5, r *= 2.03;
  return s / n;
}
const os = (t, e, a) => t < e ? e : t > a ? a : t, Bt = (t, e, a) => {
  const o = os((a - t) / (e - t), 0, 1);
  return o * o * (3 - 2 * o);
}, Pa = (t, e, a) => t + (e - t) * a;
class kc {
  constructor(e) {
    y(this, "a");
    y(this, "b");
    y(this, "c");
    y(this, "d");
    this.a = 2654435769, this.b = 608135816, this.c = 3084996962, this.d = e >>> 0;
    for (let a = 0; a < 16; a++) this.next();
  }
  next() {
    let e = this.a | 0, a = this.b | 0, o = this.c | 0, s = this.d | 0;
    const i = (e + a | 0) + s | 0;
    return s = s + 1 | 0, e = a ^ a >>> 9, a = o + (o << 3) | 0, o = o << 21 | o >>> 11, o = o + i | 0, this.a = e, this.b = a, this.c = o, this.d = s, i >>> 0;
  }
  /** inteiro em [0, n) */
  int(e) {
    return this.next() % e;
  }
  /** número em [0, 1) (divisão exata em IEEE 754: determinístico) */
  float() {
    return this.next() / 4294967296;
  }
  save() {
    return [this.a, this.b, this.c, this.d];
  }
  load(e) {
    [this.a, this.b, this.c, this.d] = e;
  }
}
const wa = 0, qa = 1, co = 2, no = 3, Ba = 4, ua = 5, ms = (t) => t === no || t === Ba || t === ua, _n = 3, Mc = 1, an = 2, Ac = 3, on = 4, Nt = 1, ka = 2, Jt = 3, Lt = 4, Aa = 1.4142135623730951, Wi = 1.7320508075688772, bu = 0.585, vr = 8.5, vu = 1 / (0.66 * 0.66) - 1, z0 = 2, ao = (t, e) => Math.sqrt(t * t + e * e), zc = { 2: [0, 1], 3: [0.5, Wi / 2], 4: [Aa / 2, Aa / 2] }, yu = {
  2: [[0, 1], [0, -1]],
  3: [[0.5, Wi / 2], [-1, 0], [0.5, -Wi / 2]],
  4: [[Aa / 2, Aa / 2], [-Aa / 2, Aa / 2], [-Aa / 2, -Aa / 2], [Aa / 2, -Aa / 2]]
};
function Cs(t, e, a) {
  const [o, s] = zc[a];
  for (let i = 0; i < 24; i++) {
    if (e < 0) {
      e = -e;
      continue;
    }
    if (o * e - s * t > 1e-9) {
      const n = t * o + e * s;
      t = 2 * n * o - t, e = 2 * n * s - e;
      continue;
    }
    break;
  }
  return [t, e];
}
function $c(t, e, a = _n, o = "lacio") {
  const s = os(e, 2, 4), i = s === 2 ? 192 : 256, r = i / 2, n = a >= 2, l = a >= 3, c = o === "nilo", d = 2, h = i / d + 1, f = new Float32Array(h * h), m = i * (s === 2 ? 0.32 : 0.36), g = 13, p = i * 0.075, [v, M] = zc[s], k = [v * m, M * m], x = [i * 0.21, i * 0.4], A = c ? Math.floor(m * M) - 19 : 0, C = 4.8, z = [v * (m + 7) + M * 18, M * (m + 7) - v * 18], T = ($, E) => {
    const [q, w] = Cs($, E, s), F = Math.sqrt(q * q + w * w);
    let D = c ? (oa(q * 0.018 + 7.3, w * 0.018 - 3.1, t, 4) - 0.3) * 4 + 2.1 + (oa(q * 0.09, w * 0.09, t + 9, 2) - 0.5) * 0.8 : (oa(q * 0.02 + 7.3, w * 0.02 - 3.1, t, 4) - 0.28) * 10 + 1.4 + (oa(q * 0.08, w * 0.08, t + 9, 2) - 0.5) * 1.2;
    const oe = Math.max(Math.abs($), Math.abs(E)) / r;
    D += Bt(0.8, 0.98, oe) * 20 * (0.6 + 0.4 * oa(q * 0.04, w * 0.04, t + 3, 2));
    const J = w, ee = (oa(q * 0.05, 0.5, t + 21, 2) - 0.5) * 3, ye = (c ? C : 2.5) + ee * 0.45;
    if (F > p * 0.8) {
      let Ue = 0;
      for (const Pt of x) Ue = Math.max(Ue, 1 - Bt(3, 6, Math.abs(F - Pt)));
      const je = Pa(-2.2, -0.35, Ue);
      if (c) {
        const Pt = 0.95 + (oa(q * 0.05, w * 0.05, t + 31, 2) - 0.5) * 0.4;
        D = Pa(D, Math.min(D, Pt), Bt(ye + A, ye + A - 12, J)), D = Pa(je, D, Bt(ye, ye + 5, J));
      } else if (n) {
        let Pt = 0;
        for (const mo of x) Pt = Math.max(Pt, 1 - Bt(5, 11, Math.abs(F - mo)));
        D = Pa(D, Math.min(D, 1), Bt(ye + 9 + 12 * Pt, ye + 3, J) * (0.75 + 0.25 * Pt)), D = Pa(je, D, Bt(ye, ye + 6.5 + 4 * Pt, J));
      } else
        D = Pa(D, Math.min(D, 1), Bt(ye + 9, ye + 3, J) * 0.75), D = Pa(je, D, Bt(ye, ye + 6.5, J));
    }
    D = Pa(-2.6, D, Bt(p, p + 10, F));
    const Te = ao(q - k[0], w - k[1]);
    return D = Pa(2.2, D, Bt(g, g + 8, Te)), D;
  };
  for (let $ = 0; $ < h; $++) for (let E = 0; E < h; E++) f[$ * h + E] = T(E * d - r, $ * d - r);
  const P = ($, E) => {
    const q = os($ / d, 0, h - 1.001), w = os(E / d, 0, h - 1.001), F = Math.floor(q), D = Math.floor(w), oe = q - F, J = w - D, ee = f[D * h + F], ye = f[D * h + F + 1], Te = f[(D + 1) * h + F], Ue = f[(D + 1) * h + F + 1];
    return ee + (ye - ee) * oe + (Te - ee) * J + (ee - ye - Te + Ue) * oe * J;
  }, R = ($, E, q) => q >= 0.5 && $ * $ + E * E > vu * d * d, N = ($, E) => {
    const q = ($ + 0.5) / d, w = (E + 0.5) / d, F = Math.floor(q), D = Math.floor(w), oe = q - F + w - D, J = f[D * h + F], ee = f[D * h + F + 1], ye = f[(D + 1) * h + F], Te = f[(D + 1) * h + F + 1];
    return oe <= 1 && R(ee - J, ye - J, (J + ee + ye) / 3) || oe >= 1 && R(Te - ye, Te - ee, (ee + ye + Te) / 3);
  }, O = ($, E) => {
    const q = $ >> 1, w = E >> 1, F = $ & 1, D = E & 1, oe = f[w * h + q], J = f[w * h + q + 1], ee = f[(w + 1) * h + q], ye = f[(w + 1) * h + q + 1], Te = R(J - oe, ee - oe, (oe + J + ee) / 3), Ue = R(ye - ee, ye - J, (J + ee + ye) / 3), je = R(J - oe, ye - J, (oe + J + ye) / 3), Pt = R(ye - ee, ee - oe, (oe + ee + ye) / 3);
    return F === D ? Te && F === 0 || Ue && F === 1 || je || Pt : Te || Ue || (F === 1 ? je : Pt);
  }, L = ($, E) => {
    const [q, w] = Cs($ + 0.5 - r, E + 0.5 - r, s), F = ao(q, w), D = (oa(q * 0.07, w * 0.07, t + 33, 2) - 0.5) * 9;
    return F > p * 0.8 && w < C + A - 7 + D || F < p + 15 + D * 0.6 ? !0 : ao(q - z[0], w - z[1]) < 9 + D * 0.4;
  }, B = new Uint8Array(i * i), S = new Uint8Array(i * i), I = new Uint16Array(i * i), G = [];
  for (let $ = 0; $ < i; $++) for (let E = 0; E < i; E++) {
    const q = P(E + 0.5, $ + 0.5), w = $ * i + E, F = Math.abs(P(E + 1, $ + 0.5) - P(E, $ + 0.5)) + Math.abs(P(E + 0.5, $ + 1) - P(E + 0.5, $));
    q < -0.9 ? B[w] = no : q < -0.05 ? B[w] = co : c ? B[w] = F > 2.2 ? Ba : L(E, $) ? wa : qa : q < 0.55 ? B[w] = qa : F > 2.2 ? B[w] = Ba : B[w] = wa;
  }
  const j = yu[s].map(([$, E]) => ({ x: Math.round(r + $ * m), z: Math.round(r + E * m), ux: $, uz: E })), _ = ($, E, q) => j.some((w) => ao($ - w.x, E - w.z) < q);
  for (let $ = 1; $ < i - 1; $++) for (let E = 1; E < i - 1; E++) {
    const q = $ * i + E;
    if (c) {
      W(E, $, q);
      continue;
    }
    if (B[q] !== wa) continue;
    const [w, F] = Cs(E + 0.5 - r, $ + 0.5 - r, s), D = ao(w, F);
    let oe = oa(w * 0.045 + 13, F * 0.045 - 7, t + 5, 3);
    const J = ao(w - v * (m + 18), F - M * (m + 18));
    oe += Bt(16, 6, J) * 0.35, oe += Bt(14, 8, F) * -0.25, D < p + 10 && (oe -= 0.3);
    const ee = P(E + 0.5, $ + 0.5);
    oe > bu && !_(E, $, 15) && $a(Math.round(w * 4), Math.round(F * 4), t + 77) > 0.12 ? (S[q] = ee > 9 ? Ac : $a(Math.round(w * 3), Math.round(F * 3), t + 78) < 0.14 ? an : Mc, I[q] = 100) : $a(Math.round(w * 2), Math.round(F * 2), t + 79) < 0.012 && !_(E, $, 11) && ee < 8 && (S[q] = an, I[q] = 100);
  }
  function W($, E, q) {
    const w = B[q];
    if (w !== wa && w !== qa) return;
    const [F, D] = Cs($ + 0.5 - r, E + 0.5 - r, s), oe = ao(F, D);
    let J = oa(F * 0.06 + 13, D * 0.06 - 7, t + 5, 3);
    J += Bt(12, 3, ao(F - z[0], D - z[1])) * 0.55, w === qa && (J -= 0.4), J -= Bt(C + 10, C + 3, D) * 0.3, oe < p + 8 && (J -= 0.3), (J > 0.6 && !_($, E, 15) && $a(Math.round(F * 4), Math.round(D * 4), t + 77) > 0.15 || w === qa && $a(Math.round(F * 2), Math.round(D * 2), t + 79) < 4e-3 && !_($, E, 11)) && (S[q] = on, I[q] = 100);
  }
  const V = ($) => $ === wa || c && $ === qa;
  if (n) for (let $ = 0; $ < i; $++) for (let E = 0; E < i; E++) {
    const q = $ * i + E;
    V(B[q]) && P(E + 0.5, $ + 0.5) > vr && (B[q] = ua);
  }
  if (s === 2 || s === 4) {
    const $ = (q, w) => {
      let F = Math.abs(2 * q - (i - 1)), D = Math.abs(2 * w - (i - 1));
      if (s === 4 && D > F) {
        const oe = F;
        F = D, D = oe;
      }
      return (D + i - 1) / 2 * i + (F + i - 1) / 2;
    };
    for (let q = 0; q < i; q++) for (let w = 0; w < i; w++) {
      const F = q * i + w, D = $(w, q);
      D !== F && (B[F] = B[D], S[F] = S[D], I[F] = I[D]);
    }
    const E = (h - 1) / 2;
    for (let q = 0; q < h; q++) for (let w = 0; w < h; w++) {
      let F = Math.abs(w - E), D = Math.abs(q - E);
      if (s === 4 && D > F) {
        const oe = F;
        F = D, D = oe;
      }
      f[q * h + w] = f[(D + E) * h + F + E];
    }
  }
  if (n) for (let $ = 0; $ < i; $++) for (let E = 0; E < i; E++) {
    const q = $ * i + E;
    (V(B[q]) || B[q] === ua) && O(E, $) && (B[q] = N(E, $) ? Ba : ua, S[q] = 0, I[q] = 0);
  }
  const Y = ($, E, q) => {
    if (s === 2) return $ === 0 ? [E, q] : [i - 1 - E, i - 1 - q];
    if (s === 4) {
      let J = E, ee = q;
      for (let ye = 0; ye < $; ye++) {
        const Te = J;
        J = i - 1 - ee, ee = Te;
      }
      return [J, ee];
    }
    let w = E + 0.5 - r, F = q + 0.5 - r;
    const D = -0.5, oe = Wi / 2;
    for (let J = 0; J < $; J++) {
      const ee = w * D - F * oe;
      F = w * oe + F * D, w = ee;
    }
    return [Math.floor(w + r), Math.floor(F + r)];
  }, ce = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [-1, 1], [2, 0]], $e = [[0, 0], [2, 0], [0, 2], [2, 2], [4, 1]], Le = new kc(t ^ 24301), Pe = ($, E, q, w) => {
    if (E < 1 || q < 1 || E >= i - 1 || q >= i - 1) return;
    const F = q * i + E;
    B[F] === no || B[F] === co || G.some((D) => D.x === E && D.z === q) || (S[F] = 0, I[F] = 0, !n && B[F] === Ba && (B[F] = wa), G.push({ kind: $, x: E, z: q, amount: w }));
  }, se = j[0];
  -se.uz, se.ux;
  const Se = ($, E, q, w, F, D, oe, J = ce) => {
    const ee = [];
    for (let ye = 0; ye < oe; ye++) {
      const [Te, Ue] = J[ye % J.length];
      ee.push([Math.round($ + q * (F + Te) + -w * (D + Ue) - 0.5), Math.round(E + w * (F + Te) + q * (D + Ue) - 0.5)]);
    }
    return ee;
  }, re = [
    { kind: Nt, amount: 125, tiles: Se(se.x, se.z, se.ux, se.uz, -5, 6, 6) },
    { kind: ka, amount: 350, tiles: Se(se.x, se.z, se.ux, se.uz, -9, -8, 5) },
    { kind: Jt, amount: 400, tiles: Se(se.x, se.z, se.ux, se.uz, -15, 14, 5) },
    { kind: Jt, amount: 800, tiles: Se(r, r, se.ux, se.uz, p + 12, 0, 6) },
    { kind: ka, amount: 500, tiles: Se(r, r, se.ux, se.uz, p + 22, 6, 4) },
    // mapa 3 (M3): veios de prata, um pequeno perto de cada início e um grande no centro (aparecem no Reino e viram moedas)
    ...l ? [
      // as pedras do veio ficam a 2 tiles uma da outra: girando o mapa (3 jogadores), duas não caem no mesmo tile e todos
      // ficam com a mesma prata
      { kind: Lt, amount: 300, tiles: Se(se.x, se.z, se.ux, se.uz, -16, -14, 4, $e) },
      { kind: Lt, amount: 600, tiles: Se(r, r, se.ux, se.uz, p + 12, -10, 5, $e) }
    ] : []
  ];
  for (let $ = 0; $ < s; $++) for (const E of re) for (const [q, w] of E.tiles) {
    const [F, D] = Y($, q, w);
    Pe(E.kind, F, D, E.amount);
  }
  for (const $ of j) for (let E = -8; E <= 7; E++) for (let q = -8; q <= 7; q++) {
    if ((q + 0.5) ** 2 + (E + 0.5) ** 2 >= 50) continue;
    const w = ($.z + E) * i + $.x + q;
    S[w] = 0, I[w] = 0;
  }
  Le.next();
  const Z = ($, E) => $ > 1 && E > 1 && $ < i - 2 && E < i - 2 && (B[E * i + $] === wa || B[E * i + $] === qa) && !S[E * i + $] && !G.some((q) => q.x === $ && q.z === E), ie = ($, E, q = 8) => {
    for (let w = 0; w < q; w++) for (let F = -w; F <= w; F++) for (let D = -w; D <= w; D++)
      if (Math.max(Math.abs(D), Math.abs(F)) === w && Z($ + D, E + F))
        return [$ + D, E + F];
    return [$, E];
  }, nt = c ? [
    // D47: as gazelas perto da aldeia (como os cervos), o javali, e os crocodilos e os hipopótamos na beira do lago do meio
    { kind: "gazela", base: "s", u: -15, v: 13, n: 5, r: 5 },
    { kind: "boar", base: "s", u: 3, v: -16, n: 1, r: 3 },
    { kind: "crocodilo", base: "c", u: p + 4, v: -11, n: 2, r: 4 },
    { kind: "hipopotamo", base: "c", u: p + 5, v: 12, n: 3, r: 5 }
  ] : [
    { kind: "deer", base: "s", u: -15, v: 13, n: 5, r: 5 },
    { kind: "boar", base: "s", u: 3, v: -16, n: 1, r: 3 },
    { kind: "wolf", base: "s", u: 28, v: -22, n: 2, r: 5 },
    { kind: "aurochs", base: "c", u: p + 30, v: 12, n: 3, r: 6 }
  ], We = [], me = [], we = ($) => Se($.base === "s" ? se.x : r, $.base === "s" ? se.z : r, se.ux, se.uz, $.u, $.v, 1)[0], [gt, zt] = Se(r, r, se.ux, se.uz, p + 36, 0, 1)[0], lt = n ? nt.map(($) => {
    const [E, q] = we($), w = Array.from({ length: $.n }, (F, D) => {
      const [oe, J] = ce[D % ce.length];
      return ie(E + oe, q + J, 24);
    });
    return { casa: Z(E, q) ? [E, q] : w[0], spots: w };
  }) : null, st = n ? ie(gt, zt) : null, Je = ($, [E, q]) => {
    const [w, F] = Y($, E, q);
    return Z(w, F) ? [w, F] : ie(w, F, 24);
  };
  for (let $ = 0; $ < s; $++) {
    nt.forEach((w, F) => {
      if (lt) {
        const [Te, Ue] = Y($, lt[F].casa[0], lt[F].casa[1]);
        We.push({ kind: w.kind, x: Te + 0.5, z: Ue + 0.5, r: w.r, spots: lt[F].spots.map((je) => Je($, je)) });
        return;
      }
      const [D, oe] = we(w), [J, ee] = Y($, D, oe), ye = [];
      for (let Te = 0; Te < w.n; Te++) {
        const [Ue, je] = ce[Te % ce.length], [Pt, mo] = Y($, D + Ue, oe + je);
        ye.push(ie(Pt, mo));
      }
      We.push({ kind: w.kind, x: J + 0.5, z: ee + 0.5, r: w.r, spots: ye });
    });
    const [E, q] = st ? Je($, st) : ie(...Y($, gt, zt));
    for (let w = -4; w <= 4; w++) for (let F = -4; F <= 4; F++) {
      const D = (q + w) * i + E + F;
      D >= 0 && D < i * i && (S[D] = 0, I[D] = 0);
    }
    me.push({ x: E, z: q, player: $ });
  }
  const ct = ea();
  return { size: i, seed: t, players: s, versao: a, tipo: o, trilhas: ct, hn: h, hstep: d, heights: f, terrain: B, tree: S, wood: I, res: G, starts: j, herds: We, camps: me };
  function ea() {
    const $ = i * i, E = 1073741823, q = [1, -1, 0, 0, 1, 1, -1, -1], w = [0, 0, 1, -1, 1, -1, 1, -1], F = new Uint8Array($);
    for (const te of G) F[te.z * i + te.x] = 1;
    const D = new Int32Array($), oe = new Int32Array($), J = new Int32Array($), ee = new Float64Array(8 * $ + 8), ye = (te) => {
      for (let de = 0; de < i; de++) for (let ne = 0; ne < i; ne++) {
        const ze = de * i + ne, qe = B[ze];
        if (ne < 2 || de < 2 || ne >= i - 2 || de >= i - 2 || qe === no || F[ze]) {
          D[ze] = -1;
          continue;
        }
        if (qe === Ba || qe === ua) {
          D[ze] = te;
          continue;
        }
        let Oe = 10 + Math.floor(oa(ne * 0.13, de * 0.13, t + 91, 2) * 24);
        S[ze] && (Oe += 60);
        const Ne = P(ne + 0.5, de + 0.5);
        Ne > 4 && (Oe += Math.floor((Ne - 4) * 30)), !n && N(ne, de) && (Oe += 300), D[ze] = Oe;
      }
    }, Te = (te, de) => {
      oe.fill(E), J.fill(-1);
      let ne = 0;
      const ze = (qe) => {
        let Oe = ne++;
        for (; Oe > 0; ) {
          const Ne = Oe - 1 >> 1;
          if (ee[Ne] <= qe) break;
          ee[Oe] = ee[Ne], Oe = Ne;
        }
        ee[Oe] = qe;
      };
      for (oe[te] = 0, ze(te); ne; ) {
        const qe = ee[0], Oe = ee[--ne];
        if (ne) {
          let dt = 0;
          for (; ; ) {
            const Ma = 2 * dt + 1;
            if (Ma >= ne) break;
            const Vo = Ma + 1, Ea = Vo < ne && ee[Vo] < ee[Ma] ? Vo : Ma;
            if (ee[Ea] >= Oe) break;
            ee[dt] = ee[Ea], dt = Ea;
          }
          ee[dt] = Oe;
        }
        const Ne = qe % 65536, $t = (qe - Ne) / 65536;
        if ($t > oe[Ne]) continue;
        if (de && de[Ne]) return Ne;
        const ta = Ne % i, Ze = (Ne - ta) / i;
        for (let dt = 0; dt < 8; dt++) {
          const Ma = ta + q[dt], Vo = Ze + w[dt], Ea = Vo * i + Ma, Ir = D[Ea];
          if (Ir < 0 || dt >= 4 && (D[Ze * i + Ma] < 0 || D[Vo * i + ta] < 0)) continue;
          const Rr = $t + (dt >= 4 ? Math.floor(Ir * 14 / 10) : Ir);
          Rr < oe[Ea] && (oe[Ea] = Rr, J[Ea] = Ne, ze(Rr * 65536 + Ea));
        }
      }
      return -1;
    }, Ue = (te) => {
      let de = -1, ne = E;
      for (const ze of te) ze >= 0 && ze < $ && oe[ze] < ne && (ne = oe[ze], de = ze);
      return de;
    }, je = (te, de) => q.map((ne, ze) => (de + w[ze]) * i + te + ne), Pt = (te, de, ne) => {
      for (let ze = 0; ze <= 8; ze++) for (let qe = -ze; qe <= ze; qe++) for (let Oe = -ze; Oe <= ze; Oe++) {
        if (Math.max(Math.abs(Oe), Math.abs(qe)) !== ze) continue;
        const Ne = te + Oe, $t = de + qe;
        if (Ne >= 0 && $t >= 0 && Ne < i && $t < i && ne($t * i + Ne)) return $t * i + Ne;
      }
      return -1;
    }, mo = (te, de) => {
      let ne = 0, ze = 1 / 0;
      return j.forEach((qe, Oe) => {
        const Ne = (qe.x - te) * (qe.x - te) + (qe.z - de) * (qe.z - de);
        Ne < ze && (ze = Ne, ne = Oe);
      }), ne;
    };
    ye(-1), Te(se.z * i + se.x);
    const zs = [];
    for (const [te, de] of [[1, 0], [2 * v * v - 1, 2 * v * M]]) for (const ne of x)
      zs.push(Pt(Math.floor(r + te * ne), Math.floor(r + de * ne), (ze) => B[ze] === co && oe[ze] < E));
    for (const te of G) mo(te.x, te.z) === 0 && zs.push(Ue(je(te.x, te.z)));
    zs.push(Pt(me[0].x, me[0].z, (te) => oe[te] < E));
    for (let te = 0; te < nt.length; te++) zs.push(Ue(We[te].spots.flatMap(([de, ne]) => je(de, ne))));
    const Ch = zs.filter((te) => te >= 0 && oe[te] < E).sort((te, de) => oe[te] - oe[de] || te - de), ni = new Uint8Array($);
    ni[se.z * i + se.x] = 1;
    const v0 = [];
    for (const te of Ch) {
      if (ni[te]) continue;
      const de = Te(te, ni);
      if (!(de < 0))
        for (let ne = de; ne >= 0; ne = J[ne])
          ni[ne] = 1, v0.push(ne);
    }
    const Sr = new Uint8Array($);
    for (const te of v0) {
      const de = te % i, ne = (te - de) / i;
      for (let ze = 0; ze < s; ze++) {
        const [qe, Oe] = Y(ze, de, ne);
        qe >= 0 && Oe >= 0 && qe < i && Oe < i && (Sr[Oe * i + qe] = 1);
      }
    }
    const $s = new Uint8Array($).fill(255), Uo = new Int32Array($);
    let y0 = 0, Er = 0;
    for (let te = 0; te < $; te++) Sr[te] && ($s[te] = 0, Uo[Er++] = te);
    for (; y0 < Er; ) {
      const te = Uo[y0++], de = $s[te];
      if (de >= z0) continue;
      const ne = te % i, ze = (te - ne) / i;
      for (let qe = 0; qe < 8; qe++) {
        const Oe = ne + q[qe], Ne = ze + w[qe];
        if (Oe < 0 || Ne < 0 || Oe >= i || Ne >= i) continue;
        const $t = Ne * i + Oe;
        $s[$t] > de + 1 && ($s[$t] = de + 1, Uo[Er++] = $t);
      }
    }
    for (let te = 0; te < $; te++) {
      const de = $s[te];
      if (!S[te] || de > z0) continue;
      const ne = te % i, ze = (te - ne) / i, [qe, Oe] = Cs(ne + 0.5 - r, ze + 0.5 - r, s);
      (de <= 1 || $a(Math.round(qe * 2), Math.round(Oe * 2), t + 93) < 0.45) && (S[te] = 0, I[te] = 0);
    }
    const Pr = (te) => !ms(B[te]) && !S[te] && !F[te], Ts = new Uint8Array($), Sh = (te) => {
      Ts.fill(0);
      let de = 0, ne = 0;
      for (Ts[te] = 1, Uo[ne++] = te; de < ne; ) {
        const ze = Uo[de++], qe = ze % i, Oe = (ze - qe) / i;
        for (let Ne = 0; Ne < 8; Ne++) {
          const $t = qe + q[Ne], ta = Oe + w[Ne];
          if ($t < 1 || ta < 1 || $t >= i - 1 || ta >= i - 1) continue;
          const Ze = ta * i + $t;
          Ts[Ze] || !Pr(Ze) || Ne >= 4 && (!Pr(Oe * i + $t) || !Pr(ta * i + qe)) || (Ts[Ze] = 1, Uo[ne++] = Ze);
        }
      }
    }, Eh = (te) => {
      for (let de = te; de >= 0; de = J[de]) {
        (B[de] === Ba || B[de] === ua) && (B[de] = wa);
        for (const ne of [de, de - 1, de + 1, de - i, de + i]) ne >= 0 && ne < $ && S[ne] && (S[ne] = 0, I[ne] = 0);
      }
    };
    for (let te = 0; te < 3; te++) {
      let de = !1;
      for (let ne = 0; ne < s; ne++) {
        const ze = j[ne], qe = ze.z * i + ze.x, Oe = j[(ne + 1) % s];
        Sh(qe);
        const Ne = [[Oe.z * i + Oe.x], [me[ne].z * i + me[ne].x]], $t = (Ze) => Ze >= 0 && Ze < $ && B[Ze] !== no && !F[Ze];
        for (const Ze of G) mo(Ze.x, Ze.z) === ne && Ne.push(je(Ze.x, Ze.z).filter($t));
        for (const Ze of We) mo(Ze.x, Ze.z) === ne && Ne.push(Ze.spots.flatMap(([dt, Ma]) => [Ma * i + dt, ...je(dt, Ma)]).filter($t));
        const ta = Ne.filter((Ze) => !Ze.some((dt) => Ts[dt]));
        if (ta.length) {
          de = !0, ye(te ? 500 : -1), Te(qe), globalThis.__trilhaLog?.push(`volta ${te} jogador ${ne}: ${ta.map((Ze) => Ze.slice(0, 1).map((dt) => `${dt % i},${(dt - dt % i) / i}`).join("")).join(" | ")}`);
          for (const Ze of ta) {
            const dt = Ue(Ze);
            dt >= 0 && Eh(dt);
          }
        }
      }
      if (!de) break;
    }
    return Sr;
  }
}
function Ce(t, e, a) {
  const o = os(e / t.hstep, 0, t.hn - 1.001), s = os(a / t.hstep, 0, t.hn - 1.001), i = Math.floor(o), r = Math.floor(s), n = o - i, l = s - r, c = t.hn, d = t.heights, h = d[r * c + i], f = d[r * c + i + 1], m = d[(r + 1) * c + i], g = d[(r + 1) * c + i + 1];
  return n + l <= 1 ? h + (f - h) * n + (m - h) * l : g + (m - g) * (1 - n) + (f - g) * (1 - l);
}
const X = {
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
}, Tc = 28, wo = ["pop", "tropa", "res", "constr"], Cc = 120, sn = 6, Oi = (t, e) => e >= 0 && e < t.players.length;
function Gn(t, e = 0) {
  const a = t.players.length, o = Array.from({ length: a }, () => {
    const i = new Array(Tc).fill(0);
    return i[X.fim] = -1, i[X.por] = -1, i;
  }), s = t.players.map((i) => {
    const r = new Array(sn).fill(-1);
    return e === 0 && (r[i.era] = 0), r;
  });
  return { t0: e, dt: ot, c: o, era: s, tipos: t.players.map(() => new Array(H.length).fill(0)), s: t.players.map(() => wo.map(() => [])) };
}
function Hn(t, e) {
  let a = 0, o = 0, s = 0;
  for (let i = 0; i < t.top; i++)
    if (!(!t.alive[i] || t.owner[i] !== e)) {
      if (t.isUnit(i)) {
        const r = t.udef(i);
        a += r.pop, r.cls !== "villager" && (o += r.pop);
      } else if (t.isBuilding(i) && t.done[i]) {
        const r = t.bdef(i);
        !r.wall && !r.estrada && s++;
      }
    }
  return [a, o, rn(t.est, e), s];
}
function rn(t, e) {
  const a = t.c[e];
  return a ? Math.floor((a[X.comida] + a[X.madeira] + a[X.pedra] + a[X.metal] + a[X.moedas]) / 100) : 0;
}
function xu(t, e) {
  const a = t.owner[e], o = t.est.c[a];
  if (!o) return;
  const s = H[t.kind[e]];
  o[s.cls === "villager" ? X.coletores : X.tropas]++;
  const i = t.est.tipos[a];
  i && t.kind[e] < i.length && i[t.kind[e]]++;
  const [r, n] = Hn(t, a);
  r > o[X.maxPop] && (o[X.maxPop] = r), n > o[X.maxTropa] && (o[X.maxTropa] = n);
}
function ku(t, e, a) {
  const o = t.est.c, s = t.owner[e], i = a >= 0 && a < t.alive.length ? t.owner[a] : -99, r = Oi(t, i) ? o[i] : null;
  if (t.isUnit(e)) {
    const n = H[t.kind[e]];
    if (n.animal) {
      r && r[X.caca]++;
      return;
    }
    if (!Oi(t, s)) {
      r && r[X.barbaros]++;
      return;
    }
    o[s][n.cls === "villager" ? X.perdC : X.perdT]++, r && i !== s && r[X.derrotou]++;
  } else if (t.isBuilding(e) && t.done[e]) {
    const n = t.bdef(e);
    if (n.estrada) return;
    Oi(t, s) && o[s][n.wall ? X.perdM : X.perdB]++, r && i !== s && (r[n.wall ? X.derrM : X.derrB]++, n.key === "camp" && r[X.acamp]++);
  }
}
function Mu(t, e) {
  const a = t.est.c[t.owner[e]];
  if (!a) return;
  const o = t.bdef(e);
  a[o.wall ? X.muros : o.estrada ? X.estradas : X.constr]++;
}
function Au(t, e, a, o) {
  const s = t.est.c[e];
  s && a >= 0 && a <= 4 && (s[X.comida + a] += o);
}
function zu(t, e, a) {
  const o = t.est.era[e];
  o && a >= 0 && a < o.length && (o[a] = t.tick);
}
function $u(t, e) {
  const a = t.est.c[e];
  a && (a[X.fome] = 1);
}
function Tu(t) {
  t.players.forEach((e, a) => {
    const o = t.est.c[a];
    !o || e.defeated || (o[X.fome] || o[X.invernos]++, o[X.fome] = 0);
  });
}
function Cu(t, e, a) {
  const o = t.est.c[e];
  !o || o[X.fim] >= 0 || (o[X.fim] = t.tick, o[X.por] = Oi(t, a) || a === Ot ? a : -1);
}
function Un(t, e, a) {
  const o = t.est.c[e];
  o && a > o[X.maravilha] && (o[X.maravilha] = a);
}
function Su(t, e, a) {
  const o = t.est.c[e];
  o && (o[X.dispensadas] += a);
}
function Eu(t) {
  const e = t.est, a = t.tick - e.t0;
  if (a < 0 || a % e.dt !== 0) return;
  let o = 0;
  if (t.players.forEach((s, i) => {
    if (s.defeated) return;
    const r = Hn(t, i), n = e.s[i];
    for (let l = 0; l < wo.length; l++)
      n[l].push(r[l]), n[l].length > o && (o = n[l].length);
  }), o > Cc) {
    for (const s of e.s) for (let i = 0; i < s.length; i++) s[i] = s[i].filter((r, n) => n % 2 === 0);
    e.dt *= 2;
  }
}
function Pu(t) {
  return JSON.parse(JSON.stringify(t));
}
const li = (t, e) => Array.isArray(t) && (e === void 0 || t.length === e) && t.every((a) => Number.isInteger(a));
function Iu(t, e) {
  if (!t || typeof t != "object") return null;
  const a = t, o = e.players.length;
  if (!Number.isInteger(a.t0) || !Number.isInteger(a.dt) || a.dt < 1 || a.t0 < 0 || !Array.isArray(a.c) || a.c.length !== o || !a.c.every((l) => li(l) && l.length <= Tc) || !Array.isArray(a.era) || a.era.length !== o || !a.era.every((l) => li(l) && l.length <= sn) || !Array.isArray(a.tipos) || a.tipos.length !== o || !a.tipos.every((l) => li(l) && l.length <= H.length) || !Array.isArray(a.s) || a.s.length !== o || !a.s.every((l) => Array.isArray(l) && l.length === wo.length && l.every((c) => li(c) && c.length <= Cc + 1))) return null;
  const s = Gn(e, a.t0), i = a.c.map((l) => {
    const c = s.c[0].slice();
    return l.forEach((d, h) => c[h] = d), c;
  }), r = a.era.map((l) => {
    const c = new Array(sn).fill(-1);
    return l.forEach((d, h) => c[h] = d), c;
  }), n = a.tipos.map((l) => {
    const c = new Array(H.length).fill(0);
    return l.forEach((d, h) => c[h] = d), c;
  });
  return { t0: a.t0, dt: a.dt, c: i, era: r, tipos: n, s: a.s.map((l) => l.map((c) => c.slice())) };
}
const Ru = ["food", "wood", "stone", "metal", "coins"], ps = (t) => t.season === 3, it = (t, e, a, o, s) => {
  e >= 0 && e < t.players.length && t.events.push({ t: "msg", player: e, key: a, x: o, z: s });
};
function wu(t) {
  nf(t), hf(t);
  for (let e = 0; e < t.top; e++) {
    if (!t.alive[e]) continue;
    const a = t.kind[e];
    a >= ve ? of(t, e) : a < Ee && (t.owner[e] === De ? tf(t, e) : qu(t, e));
  }
  Qu(t), df(t), cf(t), t.tick % 50 === 25 && (ff(t), gf(t)), Eu(t);
}
const yr = (t, e) => t.tick < t.firme[e], Sc = (t, e) => e === Ot || !!t.players[e]?.ai;
function qu(t, e) {
  switch (t.cd[e] > 0 && t.cd[e]--, (t.tick + e) % 20 === 0 && t.festaDe(t.owner[e]) === "cura" && t.hp[e] < H[t.kind[e]].hp && t.hp[e]++, t.kind[e] === ge.villager && (t.tick + e) % 5 === 0 && Bu(t, e), t.foodMode[e] && Ku(t, e), t.task[e]) {
    case rt:
      Gu(t, e);
      break;
    case ft:
      Xu(t, e);
      break;
    case tt:
      Bc(t, e);
      break;
    case xs:
      Lu(t, e);
      break;
    case No:
      break;
    // correndo (a vigia cuida)
    default:
      Du(t, e);
  }
}
const nn = 16, Ou = 4;
function Nu(t, e) {
  const a = t.owner[e];
  let o = 0, s = 0, i = 0;
  return t.near(t.x[e], t.z[e], H[t.kind[e]].sight, (r) => {
    const n = t.owner[r];
    if (!t.isUnit(r) || n === De || t.kind[r] === ge.villager || H[t.kind[r]].siege || !t.hostile(a, n) || !H[t.kind[r]].proj && t.muroNaLinha(t.x[r], t.z[r], t.x[e], t.z[e], n)) return;
    const l = t.x[e] - t.x[r], c = t.z[e] - t.z[r], d = La(l * l + c * c) || 1;
    o += ra(l * K, d), s += ra(c * K, d), i++;
  }), i ? [o, s] : null;
}
function Bu(t, e) {
  const a = t.task[e] === No;
  if (yr(t, e)) {
    a && $0(t, e);
    return;
  }
  const o = Nu(t, e);
  if (!o) {
    a && ++t.fails[e] >= Ou && $0(t, e);
    return;
  }
  if (!a) {
    const s = t.task[e] === Ye;
    if (t.fugaDe[e] = t.task[e] + 1 + (s ? nn : 0), s) {
      const r = t.state[e] === Mt;
      t.amx[e] = r ? t.slotX[e] : t.x[e], t.amz[e] = r ? t.slotZ[e] : t.z[e];
    }
    t.task[e] = No, t.alvo2[e] = -1;
    const i = t.owner[e];
    t.players[i] && t.tick - (t.avisoFuga[i] ?? -1e9) > 300 && (t.avisoFuga[i] = t.tick, it(t, i, "fuga", t.x[e], t.z[e]));
  }
  t.fails[e] = 0, (!a || t.state[e] === Xe || (t.tick + e) % 20 === 0) && Fu(t, e, o);
}
function Fu(t, e, [a, o]) {
  const s = La(a * a + o * o), i = xr(t, e);
  if (i >= 0 && t.reach(e, i, !1) > 2 * K && (s === 0 || (t.x[i] - t.x[e]) * a + (t.z[i] - t.z[e]) * o > 0)) {
    t.goNear(e, i, !1);
    return;
  }
  if (s === 0) return;
  const r = t.size * K - 1;
  t.goPoint(e, Math.min(r, Math.max(0, t.x[e] + ra(a * 7 * K, s))), Math.min(r, Math.max(0, t.z[e] + ra(o * 7 * K, s))));
}
function $0(t, e) {
  const a = t.fugaDe[e], o = (a & nn - 1) - 1;
  if (t.fugaDe[e] = 0, t.fails[e] = 0, t.task[e] === No && (t.task[e] = o >= 0 && o !== No ? o : Ye, t.state[e] = Xe, t.path[e] = null, t.field[e] = null, t.task[e] === Ye && a & nn)) {
    const s = t.amx[e] - t.x[e], i = t.amz[e] - t.z[e];
    s * s + i * i > K * K && t.goPoint(e, t.amx[e], t.amz[e]);
  }
}
const ss = 0, Ec = 1, Pc = 2, Ic = 3;
function Rc(t, e, a) {
  return H[t.kind[e]].animal?.mode === "predator" || t.aggro[e] > 0 && t.owner[t.aggro[e] - 1] === a;
}
function ln(t, e, a) {
  return t.isBuilding(a) ? H[t.kind[e]].siege ? ss : Pc : t.owner[a] === De ? Rc(t, a, t.owner[e]) ? ss : Ic : t.kind[a] === ge.villager ? Ec : ss;
}
function Vn(t, e, a, o = !1, s = Ic) {
  const i = t.owner[e], r = H[t.kind[e]].siege;
  let n = -1, l = 99, c = 1 / 0;
  const d = (f, m) => {
    if (m >= s || m > l) return;
    const g = t.x[f] - t.x[e], p = t.z[f] - t.z[e], v = g * g + p * p;
    (m < l || v < c) && (l = m, c = v, n = f);
  };
  r || t.near(t.x[e], t.z[e], a, (f) => {
    if (f === e || !t.isUnit(f) || t.ignoreT[e] === f && t.tick < t.ignoreUntil[e]) return;
    const m = t.owner[f];
    (m === De ? !Rc(t, f, i) : !t.hostile(i, m)) || d(f, m !== De && t.kind[f] === ge.villager ? Ec : ss);
  });
  const h = r ? ss : Pc;
  if ((o || r) && h < s && l > h) {
    const f = (a * K) ** 2;
    for (let m = 0; m < t.top; m++) if (t.isBuilding(m) && t.hostile(i, t.owner[m]) && !t.bdef(m).wall && !t.bdef(m).estrada && !(t.ignoreT[e] === m && t.tick < t.ignoreUntil[e])) {
      const g = t.x[m] - t.x[e], p = t.z[m] - t.z[e];
      g * g + p * p < f && d(m, h);
    }
  }
  return n;
}
function wc(t, e, a) {
  const o = t.state[e] === Mt;
  o && (t.amx[e] = t.slotX[e], t.amz[e] = t.slotZ[e]), t.task[e] = tt, t.tgt[e] = a, t.fails[e] = 0, t.rallyX[e] = t.x[e], t.rallyZ[e] = t.z[e], t.phase[e] = o ? 10 : 8;
}
function Du(t, e) {
  if (t.kind[e] === ge.villager || (t.tick + e) % 5 || yr(t, e)) return;
  const a = Vn(t, e, H[t.kind[e]].sight, t.state[e] !== Mt);
  a >= 0 && wc(t, e, a);
}
function Lu(t, e) {
  if ((t.tick + e) % 5 === 0) {
    const a = Vn(t, e, H[t.kind[e]].sight, !0);
    if (a >= 0) {
      t.task[e] = tt, t.tgt[e] = a, t.phase[e] = 9, t.fails[e] = 0;
      return;
    }
  }
  if (t.state[e] === Xe) {
    const a = t.amx[e] - t.x[e], o = t.amz[e] - t.z[e];
    if (a * a + o * o > (3 * K) ** 2 && t.fails[e]++ < 6) {
      if (t.goPoint(e, t.amx[e], t.amz[e]), t.lastPartial && !t.overBudget && Sc(t, t.owner[e]) && !H[t.kind[e]].proj) {
        const s = t.amx[e] >> 8, i = t.amz[e] >> 8, r = t.muroNoCaminho(e, s, i, s, i);
        r >= 0 && (t.task[e] = tt, t.tgt[e] = r, t.phase[e] = 9, t.fails[e] = 0, t.goNear(e, r, !1));
      } else if (t.lastPartial && !t.overBudget) {
        const s = t.amx[e] >> 8, i = t.amz[e] >> 8;
        qc(t, e, () => t.muroNoCaminho(e, s, i, s, i));
      }
    } else t.task[e] = Ye;
  }
}
function qc(t, e, a) {
  const o = t.owner[e];
  if (o < 0 || o >= t.players.length || t.players[o].ai || t.kind[e] === ge.villager || H[t.kind[e]].proj || t.tick - (t.avisoMuroInimigo[o] ?? -1e9) < 600) return;
  const s = a();
  s < 0 || (t.avisoMuroInimigo[o] = t.tick, it(t, o, "muroInimigo", t.x[s], t.z[s]));
}
function T0(t, e, a) {
  if (t.isBuilding(a)) {
    const [i, r, n] = t.footprint(a);
    return t.muroNoCaminho(e, i - 1, r - 1, i + n, r + n);
  }
  const o = t.x[a] >> 8, s = t.z[a] >> 8;
  return t.muroNoCaminho(e, o - 1, s - 1, o + 1, s + 1);
}
function ju(t, e) {
  return (t.map.tree[e] > 0 || t.resKind[e] !== 0) && t.resAmt[e] > 0;
}
function cn(t, e) {
  const a = t.tgt[e];
  return a < 0 ? !1 : t.tgtTile[e] ? ju(t, a) : t.alive[a] ? t.kind[a] === Ee ? t.work[a] > 0 : t.isBuilding(a) && t.done[a] === 1 && t.bdef(a).key === "farm" && t.owner[a] === t.owner[e] : !1;
}
function dn(t, e, a = -1) {
  let o = t.tgt[e];
  const s = t.size;
  if (o < -1 && (o = -1 - o), !t.tgtTile[e] && a < 0 && o >= 0 && (a = o), t.tgtTile[e] && o >= 0 && o < s * s) {
    const i = t.carryRes[e], r = t.map.tree[o] > 0 || i === Gs, n = t.resKind[o] || (i === Bo ? Nt : i === Yi ? ka : i === Ji ? Jt : i === gs ? Lt : 0), l = o % s, c = (o - l) / s;
    for (const [d, h] of bs) {
      if (d * d + h * h > 100) break;
      const f = l + d, m = c + h;
      if (f < 0 || m < 0 || f >= s || m >= s) continue;
      const g = m * s + f;
      if (!(g === a || !t.open(g)) && (r ? t.map.tree[g] && t.resAmt[g] > 0 : n && t.resKind[g] === n && t.resAmt[g] > 0))
        return t.tgt[e] = g, t.tgtTile[e] = 1, t.phase[e] = va, t.fails[e] = 0, t.goNear(e, g, !0), !0;
    }
  } else if (o >= 0 && t.kind[o] === Ee || t.carryRes[e] === Bo) {
    let i = -1, r = (10 * K) ** 2;
    for (let n = 0; n < t.top; n++) if (n !== a && t.alive[n] && t.kind[n] === Ee && t.work[n] > 0) {
      const l = t.x[n] - t.x[e], c = t.z[n] - t.z[e], d = l * l + c * c;
      d < r && (r = d, i = n);
    }
    if (i >= 0)
      return t.tgt[e] = i, t.tgtTile[e] = 0, t.phase[e] = va, t.goNear(e, i, !1), !0;
  }
  return !1;
}
function xr(t, e) {
  const a = t.owner[e];
  let o = -1, s = 1 / 0;
  for (let i = 0; i < t.top; i++) if (t.isBuilding(i) && t.owner[i] === a && t.done[i] && t.bdef(i).drop) {
    const r = t.x[i] - t.x[e], n = t.z[i] - t.z[e], l = r * r + n * n;
    l < s && (s = l, o = i);
  }
  return o;
}
function Ni(t, e) {
  const a = xr(t, e);
  if (t.dropB[e] = a, a < 0) {
    t.task[e] = Ye;
    return;
  }
  t.phase[e] = ai, t.fails[e] = 0, t.goNear(e, a, !1);
}
function _u(t, e, a) {
  const o = t.tgt[e];
  let s;
  a ? s = po.farm : t.tgtTile[e] ? t.map.tree[o] ? s = po.wood : s = t.resKind[o] === Nt ? po.berry : t.resKind[o] === ka ? po.stone : t.resKind[o] === Lt ? po.silver : po.metal : s = po.carcass;
  let i = Math.round(s * 1e3);
  return a && t.festaDe(t.owner[e]) === "campos" && (i = Math.floor(i * 5 / 4)), t.beta && (i = Math.floor(i * M0[Math.min(t.players[t.owner[e]]?.era ?? 0, M0.length - 1)] / 100)), t.players[t.owner[e]]?.hunger && (i = Math.floor(i * 7 / 10)), t.players[t.owner[e]]?.ai && (i = Math.floor(i * [80, 100, 115][t.difficulty] / 100)), i;
}
function Gu(t, e) {
  if (t.phase[e] === ai) {
    Uu(t, e);
    return;
  }
  if (!cn(t, e)) {
    t.carry[e] > 0 ? Ni(t, e) : dn(t, e) || (t.task[e] = Ye);
    return;
  }
  const a = t.tgt[e], o = t.tgtTile[e] === 1, s = !o && t.kind[a] >= ve, i = t.reach(e, a, o);
  if (t.phase[e] === va) {
    if (i <= (s ? 60 : o ? 330 : 220))
      t.phase[e] = Vc, t.state[e] = Xe, t.path[e] = null, t.field[e] = null;
    else if (t.state[e] === Xe && (t.tick + e) % 3 === 0) {
      if (t.overBudget) return;
      if (!t.goNear(e, a, o) || t.lastPartial || ++t.fails[e] > 4) {
        if (t.overBudget) return;
        t.fails[e] = 0, t.tgt[e] = -1 - a, dn(t, e, a) || (t.task[e] = Ye);
      }
    }
    return;
  }
  if (i > (s ? 140 : o ? 420 : 300)) {
    t.phase[e] = va, t.goNear(e, a, o);
    return;
  }
  if (s && ps(t)) return;
  if (o && t.resKind[a] === Nt && ps(t)) {
    t.carry[e] > 0 ? Ni(t, e) : t.task[e] = Ye;
    return;
  }
  const r = o ? t.map.tree[a] ? Gs : t.resKind[a] === Nt ? Bo : t.resKind[a] === ka ? Yi : t.resKind[a] === Lt ? gs : Ji : Bo;
  t.carry[e] > 0 && t.carryRes[e] !== r && (t.carry[e] = 0), t.carryRes[e] = r, t.frac[e] += _u(t, e, s);
  let n = Math.floor(t.frac[e] / 100);
  t.frac[e] %= 100;
  const l = s ? 1e9 : o ? t.resAmt[a] : t.work[a], c = t.carryCap(e);
  n = Math.min(n, l, c - t.carry[e]), n > 0 && (t.carry[e] += n, s || (o ? t.resAmt[a] -= n : t.work[a] -= n, (o ? t.resAmt[a] : t.work[a]) <= 0 && Hu(t, a, o))), (t.carry[e] >= c || !cn(t, e) && t.carry[e] > 0) && Ni(t, e);
}
function Hu(t, e, a) {
  if (!a) {
    t.remove(e);
    return;
  }
  const o = ms(t.map.terrain[e]) ? 1 : 0;
  if (t.map.tree[e]) {
    t.map.tree[e] = 0, t.map.wood[e] = 0, t.resAmt[e] = 0, t.setBlocked(e, o), t.events.push({ t: "tree", k: e });
    return;
  }
  t.resKind[e] = 0, t.resAmt[e] = 0, t.setBlocked(e, o), t.events.push({ t: "res", k: e });
}
function Ki(t, e, a, o) {
  var i;
  const s = (i = t.obtido)[e] ?? (i[e] = [0, 0, 0, 0, 0]);
  s[a] = (s[a] ?? 0) + o, Au(t, e, a, o);
}
function Uu(t, e) {
  let a = t.dropB[e];
  if (a < 0 || !t.isBuilding(a) || !t.done[a] || t.owner[a] !== t.owner[e]) {
    if (a = xr(t, e), t.dropB[e] = a, a < 0) {
      t.task[e] = Ye;
      return;
    }
    t.goNear(e, a, !1);
  }
  if (t.reach(e, a, !1) <= 200) {
    const o = t.players[t.owner[e]];
    if (o && (o.res[Ru[t.carryRes[e]]] += t.carry[e], Ki(t, o.id, t.carryRes[e], t.carry[e])), t.carry[e] = 0, t.state[e] = Xe, t.path[e] = null, t.foodMode[e] && !Nc(t, e)) {
      const s = un(t, e);
      if (s) {
        fn(t, e, s);
        return;
      }
    }
    cn(t, e) ? (t.phase[e] = va, t.fails[e] = 0, t.goNear(e, t.tgt[e], t.tgtTile[e] === 1)) : dn(t, e) || (t.task[e] = Ye);
    return;
  }
  t.state[e] === Xe && (++t.fails[e] > 5 ? t.task[e] = Ye : t.goNear(e, a, !1));
}
const Vu = 30, C0 = 0, Wu = 1, hn = 2, Oc = 3;
function Nc(t, e) {
  const a = t.tgt[e];
  return a < 0 ? !1 : t.task[e] === tt ? t.isAnimal(a) && (H[t.kind[a]].animal?.food ?? 0) > 0 : t.tgtTile[e] ? t.resKind[a] === Nt && t.resAmt[a] > 0 && !ps(t) : t.alive[a] ? t.kind[a] === Ee ? t.work[a] > 0 : t.isBuilding(a) && t.bdef(a).key === "farm" && !ps(t) : !1;
}
function un(t, e) {
  const a = t.owner[e], o = ps(t), s = t.size, i = xr(t, e), r = i >= 0 ? t.x[i] : t.x[e], n = i >= 0 ? t.z[i] : t.z[e], l = (Vu * K) ** 2, c = (v, M) => {
    const k = v - r, x = M - n;
    return k * k + x * x <= l;
  }, d = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
  for (let v = 0; v < t.top; v++) if (v !== e && t.isUnit(v) && t.owner[v] === a && t.kind[v] === ge.villager && t.tgt[v] >= 0 && (t.task[v] === rt || t.task[v] === tt)) {
    const M = t.task[v] === rt && t.tgtTile[v] ? h : d;
    M.set(t.tgt[v], (M.get(t.tgt[v]) ?? 0) + 1);
  }
  let f = -1, m = 1 / 0, g = C0;
  const p = (v, M, k, x) => {
    const A = M - t.x[e], C = k - t.z[e], z = A * A + C * C;
    z < m && (m = z, f = v, g = x);
  };
  for (let v = 0; v < t.top; v++) t.alive[v] && t.kind[v] === Ee && t.work[v] > 0 && (d.get(v) ?? 0) < 4 && c(t.x[v], t.z[v]) && p(v, t.x[v], t.z[v], C0);
  if (f >= 0) return { t: f, how: g };
  if (!o) {
    for (let v = 0; v < t.top; v++) t.isBuilding(v) && t.owner[v] === a && t.done[v] && t.bdef(v).key === "farm" && !d.has(v) && p(v, t.x[v], t.z[v], Wu);
    if (f >= 0) return { t: f, how: g };
    for (const v of t.map.res) {
      const M = v.z * s + v.x;
      if (t.resKind[M] !== Nt || t.resAmt[M] <= 0 || (h.get(M) ?? 0) >= 2 || !t.open(M)) continue;
      const k = v.x * K + 128, x = v.z * K + 128;
      c(k, x) && p(M, k, x, hn);
    }
    if (f >= 0) return { t: f, how: g };
  }
  for (let v = 0; v < t.top; v++) t.isAnimal(v) && H[t.kind[v]].animal.mode === "flee" && (d.get(v) ?? 0) < 2 && c(t.x[v], t.z[v]) && p(v, t.x[v], t.z[v], Oc);
  return f >= 0 ? { t: f, how: g } : null;
}
function fn(t, e, a) {
  if (t.fails[e] = 0, t.phase[e] = va, t.tgt[e] = a.t, a.how === Oc) {
    t.task[e] = tt, t.tgtTile[e] = 0, t.phase[e] = 0, t.goNear(e, a.t, !1);
    return;
  }
  t.task[e] = rt, t.tgtTile[e] = a.how === hn ? 1 : 0, t.goNear(e, a.t, a.how === hn);
}
function Ku(t, e) {
  if (t.foodMode[e] === 1 && (t.tick + e) % 30) return;
  t.foodMode[e] = 1;
  const a = t.task[e];
  if (a === Ye) {
    if (t.state[e] === Xe) {
      const s = un(t, e);
      s && fn(t, e, s);
    }
    return;
  }
  if (a !== rt || t.phase[e] === ai || Nc(t, e)) return;
  const o = un(t, e);
  o && (t.carry[e] > 0 && t.carryRes[e] !== Bo ? Ni(t, e) : fn(t, e, o));
}
function Xu(t, e) {
  const a = t.tgt[e];
  if (!t.isBuilding(a) || t.owner[a] !== t.owner[e]) {
    t.task[e] = Ye;
    return;
  }
  if (t.done[a]) {
    if (t.bdef(a).key === "farm" && !Ju(t, a, e))
      t.task[e] = rt, t.phase[e] = va, t.goNear(e, a, !1);
    else if (t.bdef(a).wall || t.bdef(a).estrada) {
      const n = Yu(t, e, a);
      n >= 0 ? (t.tgt[e] = n, t.fails[e] = 0, t.goNear(e, n, !1)) : t.task[e] = Ye;
    } else t.task[e] = Ye;
    return;
  }
  if (t.reach(e, a, !1) > 230) {
    t.state[e] === Xe && (++t.fails[e] > 5 ? t.task[e] = Ye : t.goNear(e, a, !1));
    return;
  }
  if (t.state[e] = Xe, t.path[e] = null, t.fails[e] = 0, t.aPagar[a]) {
    const n = t.owner[a], l = t.players[n], c = l ? qs(t.bdef(a), l.civ, l.era) : t.bdef(a).cost;
    if (!l || !t.canAfford(n, c)) {
      const d = Object.keys(c).find((h) => (l?.res[h] ?? 0) < (c[h] ?? 0) * 100) ?? "wood";
      l && t.tick - (t.avisoMuro[n] ?? -1e9) > 300 && (t.avisoMuro[n] = t.tick, it(t, n, (t.bdef(a).estrada ? "estradaFalta." : "muroFalta.") + d, t.x[a], t.z[a]));
      return;
    }
    t.pay(n, c), t.aPagar[a] = 0;
  }
  const o = (t.tick & 16383) + 1, s = t.tmr[a] !== o;
  t.tmr[a] = o, t.work[a] += t.festaDe(t.owner[a]) === "obra" ? s ? 15 : 9 : s ? 10 : 6;
  const i = t.bdef(a), r = i.time * 100;
  t.hp[a] = Math.max(t.hp[a], Math.floor(i.hp * Math.min(1, t.work[a] / r))), t.work[a] >= r && (t.done[a] = 1, t.hp[a] = i.hp, t.work[a] = 0, t.events.push({ t: "built", e: a }), Mu(t, a), i.wall ? t.muroPronto(a) : i.estrada ? t.estrada[(t.z[a] >> 8) * t.size + (t.x[a] >> 8)] = 1 : i.maravilha ? uf(t, a) : it(t, t.owner[a], "built." + i.key, t.x[a], t.z[a]));
}
function Yu(t, e, a) {
  let o = -1, s = (30 * K) ** 2;
  const i = !!t.bdef(a).estrada;
  for (let r = 0; r < t.top; r++) if (t.isBuilding(r) && !t.done[r] && t.owner[r] === t.owner[e] && (i ? t.bdef(r).estrada : t.bdef(r).wall)) {
    const n = t.x[r] - t.x[a], l = t.z[r] - t.z[a], c = n * n + l * l;
    c < s && (s = c, o = r);
  }
  return o;
}
function Ju(t, e, a) {
  for (let o = 0; o < t.top; o++) if (o !== a && t.isUnit(o) && t.task[o] === rt && t.tgt[o] === e && !t.tgtTile[o]) return !0;
  return !1;
}
function Bc(t, e) {
  let a = t.tgt[e];
  if (a < 0 || !t.alive[a] || a === e || t.kind[a] === Ee || t.isUnit(a) && t.owner[a] === t.owner[e]) {
    S0(t, e);
    return;
  }
  const o = H[t.kind[e]], s = t.kind[e] === ge.villager;
  if (!s && t.owner[e] !== De && (t.tick + e) % 5 === 0 && !yr(t, e) && !(t.isBuilding(a) && t.bdef(a).wall)) {
    const c = ln(t, e, a);
    if (c > ss) {
      const d = Vn(t, e, o.sight, !1, c);
      d >= 0 && (t.tgt[e] = a = d, t.fails[e] = 0);
    }
  }
  s && (t.amx[e] = t.x[a], t.amz[e] = t.z[a]);
  const i = o.hunt && t.owner[a] === De, r = Math.round((i ? o.hunt : o.range) * K), n = t.reach(e, a, !1), l = !o.proj && !i && t.isUnit(a) && t.muroNoMeio(t.x[e], t.z[e], t.x[a], t.z[a]);
  if (n <= r + 40 && !l) {
    t.fails[e] = 0, t.state[e] === Mt && (t.state[e] = Xe, t.path[e] = null, t.field[e] = null), t.cd[e] === 0 && (Zu(t, e, a), t.cd[e] = o.cd);
    return;
  }
  if ((t.phase[e] === 8 || t.phase[e] === 10) && t.owner[e] !== De) {
    const c = t.x[e] - t.rallyX[e], d = t.z[e] - t.rallyZ[e];
    if (c * c + d * d > (12 * K) ** 2) {
      t.ignoreT[e] = a, t.ignoreUntil[e] = t.tick + 100, t.task[e] = Ye, t.tgt[e] = -1, t.phase[e] === 8 && (t.amx[e] = t.rallyX[e], t.amz[e] = t.rallyZ[e]), t.phase[e] = 0, t.goPoint(e, t.amx[e], t.amz[e]);
      return;
    }
  }
  if (t.state[e] === Xe && (t.tick + e) % 4 === 0 || (t.tick + e) % 15 === 0) {
    if (t.overBudget) return;
    if (t.fails[e] > 8) {
      t.fails[e] = 0, t.ignoreT[e] = a, t.ignoreUntil[e] = t.tick + 300, S0(t, e);
      return;
    }
    if (t.owner[e] === De) {
      const c = t.map.herds[t.herd[e]];
      if (c) {
        const d = c.x * K - t.x[e], h = c.z * K - t.z[e];
        if (d * d + h * h > (16 * K) ** 2) {
          t.task[e] = Ye, t.aggro[e] = 0, t.fast[e] = 0, t.goPoint(e, c.x * K, c.z * K);
          return;
        }
      }
    }
    if ((o.proj || i) && n <= r + K * 2 && t.state[e] === Xe) {
      t.goPoint(e, t.x[a], t.z[a]), t.fails[e]++;
      return;
    }
    if (!t.goNear(e, a, !1) || t.lastPartial) {
      if (!s && t.owner[e] !== De && !t.overBudget) {
        if (o.proj) {
          !t.path[e] && !t.field[e] && t.goPoint(e, t.x[a], t.z[a]), t.fails[e]++;
          return;
        }
        if (Sc(t, t.owner[e])) {
          const c = T0(t, e, a);
          if (c >= 0 && c !== a) {
            t.alvo2[e] = a, t.tgt[e] = c, t.fails[e] = 0, t.goNear(e, c, !1);
            return;
          }
        } else qc(t, e, () => T0(t, e, a));
      }
      t.fails[e] += 3;
    } else t.fails[e]++;
  }
}
function S0(t, e) {
  const a = t.alvo2[e];
  if (a >= 0 && (t.alvo2[e] = -1, t.alive[a] && t.kind[a] !== Ee && a !== e && (t.owner[a] === De || t.hostile(t.owner[e], t.owner[a])))) {
    t.tgt[e] = a, t.fails[e] = 0;
    return;
  }
  if (t.kind[e] === ge.villager) {
    let s = -1, i = (3 * K) ** 2;
    for (let r = 0; r < t.top; r++) if (t.alive[r] && t.kind[r] === Ee) {
      const n = t.x[r] - t.amx[e], l = t.z[r] - t.amz[e], c = n * n + l * l;
      c < i && (i = c, s = r);
    }
    if (s >= 0) {
      t.task[e] = rt, t.tgt[e] = s, t.tgtTile[e] = 0, t.phase[e] = va, t.goNear(e, s, !1);
      return;
    }
  }
  const o = t.phase[e];
  if (o === 9 && t.owner[e] !== De) {
    t.rallyX[e] >= 0 && (t.amx[e] = t.rallyX[e], t.amz[e] = t.rallyZ[e]), t.task[e] = xs, t.phase[e] = 0, t.fails[e] = 0, t.tgt[e] = -1, t.goPoint(e, t.amx[e], t.amz[e]);
    return;
  }
  t.task[e] = Ye, t.tgt[e] = -1, t.phase[e] = 0, o === 10 && t.owner[e] !== De ? t.goPoint(e, t.amx[e], t.amz[e]) : (t.state[e] = Xe, t.path[e] = null, t.field[e] = null);
}
function Zu(t, e, a) {
  const o = H[t.kind[e]];
  if (o.siege && !t.isBuilding(a)) return;
  let s = t.atkOf(e);
  if (t.isUnit(a)) {
    const r = H[t.kind[a]];
    s -= t.armorOf(a);
    for (const n of o.bonus ?? []) r.cls === n.vs && (s += n.dmg);
  }
  t.beta && t.soldier(e) && (s = Math.floor((s * pu + 50) / 100)), t.isBuilding(a) && t.bdef(a).wall && (s = Math.floor((s * (o.muro ?? 100) + 50) / 100)), s = Math.max(1, s);
  const i = o.proj ?? (o.hunt && t.owner[a] === De ? "spear" : void 0);
  if (i) {
    const r = t.x[a] - t.x[e], n = t.z[a] - t.z[e], l = La(r * r + n * n), c = Math.max(3, Math.round(l / K));
    t.projectiles.push({ target: a, dmg: s, at: t.tick + c, by: e, k: t.kind[a], o: t.owner[a] }), t.events.push({ t: "proj", x0: t.x[e], z0: t.z[e], x1: t.x[a], z1: t.z[a], ticks: c, kind: i, tk: t.kind[a], gap: t.reach(e, a, !1), te: a, de: t.kind[e] });
  } else Fc(t, a, s, e);
}
function Qu(t) {
  if (!t.projectiles.length) return;
  const e = [];
  for (const a of t.projectiles) {
    if (a.at > t.tick) {
      e.push(a);
      continue;
    }
    t.alive[a.target] && t.kind[a.target] === a.k && t.owner[a.target] === a.o && Fc(t, a.target, t.testudo[a.target] ? Math.max(1, Math.ceil(a.dmg / 4)) : a.dmg, a.by);
  }
  t.projectiles = e;
}
function Fc(t, e, a, o) {
  t.hp[e] -= a;
  const s = t.owner[e];
  if (s === De)
    t.alive[o] && (t.aggro[e] = o + 1);
  else if (t.isUnit(e) && t.alive[o] && !yr(t, e)) {
    const r = t.task[e];
    t.kind[e] === ge.villager ? t.owner[o] === De && r !== tt && (t.task[e] = tt, t.tgt[e] = o, t.phase[e] = 0) : H[t.kind[e]].siege || (r === Ye ? wc(t, e, o) : r === xs ? (t.task[e] = tt, t.tgt[e] = o, t.phase[e] = 9, t.fails[e] = 0) : r === tt && t.isUnit(o) && t.tgt[e] !== o && ln(t, e, t.tgt[e]) > ln(t, e, o) && (t.isBuilding(t.tgt[e]) && t.bdef(t.tgt[e]).wall && t.alvo2[e] < 0 && (t.alvo2[e] = t.tgt[e]), t.tgt[e] = o, t.fails[e] = 0));
  }
  const i = t.players[s];
  if (i && t.tick - i.lastAlert > 300 && t.owner[o] !== s && (i.lastAlert = t.tick, it(t, s, "underAttack", t.x[e], t.z[e])), i && t.isBuilding(e) && t.bdef(e).key === "center") {
    const r = t.bdef(e).hp, n = t.hp[e] + a;
    (n > r / 2 && t.hp[e] <= r / 2 || n > r / 5 && t.hp[e] <= r / 5) && it(t, s, "centerDanger." + t.owner[o], t.x[e], t.z[e]);
  }
  t.hp[e] <= 0 && ef(t, e, o);
}
function ef(t, e, a) {
  if (ku(t, e, a), t.events.push({ t: "death", x: t.x[e], z: t.z[e], kind: t.kind[e], owner: t.owner[e] }), t.isUnit(e)) {
    const o = H[t.kind[e]].animal;
    o && o.food > 0 && t.spawnCarcass(t.kind[e], t.x[e], t.z[e], o.food);
  } else if (t.isBuilding(e)) {
    const o = t.bdef(e).key, s = t.owner[a];
    if (o === "camp" && s >= 0 && s < t.players.length && (t.players[s].res.food += 2e4, t.players[s].res.wood += 15e3, it(t, s, "campLoot", t.x[e], t.z[e])), o === "center") {
      const i = t.players[t.owner[e]];
      it(t, t.owner[e], "centerLost." + t.owner[a]), t.remove(e), i && Dc(t, i, t.owner[a]);
      return;
    }
  }
  t.remove(e);
}
function tf(t, e) {
  t.cd[e] > 0 && t.cd[e]--;
  const a = H[t.kind[e]], o = a.animal, s = t.map.herds[t.herd[e]];
  if (t.task[e] === tt) {
    Bc(t, e);
    return;
  }
  if (o.mode === "flee") {
    if (t.fast[e]) {
      (--t.tmr[e] <= 0 || t.state[e] === Xe) && (t.fast[e] = 0, t.tmr[e] = 20);
      return;
    }
    if ((t.tick + e) % 3 === 0) {
      let i = -1;
      if (t.aggro[e] > 0 && t.alive[t.aggro[e] - 1] && (i = t.aggro[e] - 1), i >= 0) {
        let r = t.x[e] - t.x[i], n = t.z[e] - t.z[i];
        const l = La(r * r + n * n) || 1;
        r = Math.trunc(r * 4 * K / l), n = Math.trunc(n * 4 * K / l), t.fast[e] = 1, t.tmr[e] = 18, t.aggro[e] = 0, t.goPoint(e, t.x[e] + r, t.z[e] + n);
        return;
      }
    }
  } else if (o.mode === "fight") {
    if (t.aggro[e] > 0) {
      const i = t.aggro[e] - 1;
      if (t.aggro[e] = 0, t.alive[i] && t.isUnit(i)) {
        t.task[e] = tt, t.tgt[e] = i, t.fast[e] = 1;
        return;
      }
    }
  } else if ((t.tick + e) % 10 === 0) {
    const i = af(t, e, a.sight + (t.season === 3 ? 3 : 0));
    if (i >= 0) {
      t.task[e] = tt, t.tgt[e] = i, t.fast[e] = 1;
      return;
    }
  }
  if (t.fast[e] = 0, t.state[e] === Xe && s) {
    if (t.tmr[e] > 0) {
      t.tmr[e]--;
      return;
    }
    const i = Math.max(1, s.r) * K, r = t.rng.int(2 * i + 1) - i, n = t.rng.int(2 * i + 1) - i;
    t.goPoint(e, Math.round(s.x * K) + r, Math.round(s.z * K) + n), t.tmr[e] = 50 + t.rng.int(90);
  }
}
function af(t, e, a) {
  let o = -1, s = 1 / 0;
  return t.near(t.x[e], t.z[e], a, (i) => {
    if (!t.isUnit(i) || t.owner[i] === De) return;
    const r = t.x[i] - t.x[e], n = t.z[i] - t.z[e], l = r * r + n * n;
    l < s && (s = l, o = i);
  }), o;
}
function of(t, e) {
  if (!t.done[e]) return;
  const a = t.owner[e], o = t.players[a];
  if (!o) return;
  const s = t.bdef(e), i = s.key;
  if (t.queue[e].length && rf(t, e, o), s.tower && sf(t, e, s.tower), i === "pen" && !ps(t) && t.tick % 10 === 0) {
    const n = t.festaDe(a) === "curral" ? 40 : 20;
    o.res.food += n, Ki(t, o.id, 0, n);
  }
  const r = s.cura;
  r && t.tick % r.cd === 0 && t.near(t.x[e], t.z[e], r.r, (n) => {
    t.isUnit(n) && t.owner[n] === a && t.hp[n] < H[t.kind[n]].hp && t.hp[n]++;
  }), s.moedas && t.tick % s.moedas === 0 && (o.res.coins += 100, Ki(t, o.id, gs, 100));
}
function sf(t, e, a) {
  if (t.cd[e] > 0) {
    t.cd[e]--;
    return;
  }
  if ((t.tick + e) % 3) return;
  const o = t.owner[e];
  let s = -1, i = 1 / 0;
  if (t.near(t.x[e], t.z[e], a.range + 1, (d) => {
    if (!t.isUnit(d) || !t.hostile(o, t.owner[d])) return;
    const h = t.reach(e, d, !1);
    h <= a.range * K && h < i && (i = h, s = d);
  }), s < 0) return;
  const r = Math.max(1, a.atk - t.armorOf(s)), n = t.x[s] - t.x[e], l = t.z[s] - t.z[e], c = Math.max(3, Math.round(La(n * n + l * l) / K));
  t.projectiles.push({ target: s, dmg: r, at: t.tick + c, by: e, k: t.kind[s], o: t.owner[s] }), t.events.push({ t: "proj", x0: t.x[e], z0: t.z[e], x1: t.x[s], z1: t.z[s], ticks: c, kind: "arrow", tk: t.kind[s], gap: t.reach(e, s, !1), te: s, h: 3.2 }), t.cd[e] = a.cd;
}
function rf(t, e, a) {
  if (a.hunger) return;
  const o = t.queue[e][0];
  if (o >= Gt) {
    const x = Ga[o - Gt];
    if (++t.work[e] < x.time * 10) return;
    t.work[e] = 0, t.queue[e].shift(), a.tech |= 1 << o - Gt, it(t, a.id, "tech." + x.key, t.x[e], t.z[e]);
    return;
  }
  const s = H[o];
  if (t.work[e] === 0 && t.pop(a.id) + s.pop > t.popCap(a.id)) {
    t.tick % 300 === 0 && it(t, a.id, t.popCap(a.id) >= t.limiteEra(a.era) ? "popEra" : "popHouses");
    return;
  }
  if (t.work[e]++, t.festaDe(a.id) === "treino" && t.bdef(e).key !== "center" && t.tick % 2 === 0 && t.work[e]++, t.work[e] < s.time * 10) return;
  t.work[e] = 0;
  const i = t.queue[e].shift(), [r, n, l] = t.footprint(e), c = t.size / 2, d = t.rallyX[e] >= 0 ? t.rallyX[e] >> 8 : c, h = t.rallyZ[e] >= 0 ? t.rallyZ[e] >> 8 : c, f = r + l / 2, m = n + l / 2, g = d - f, p = h - m, v = Math.sqrt(g * g + p * p) || 1, M = t.nearestFree(Math.round(f + g / v * (l / 2 + 1)), Math.round(m + p / v * (l / 2 + 1)), a.id);
  if (M < 0) return;
  const k = t.spawnUnit(a.id, H[i].key, M % t.size + 0.5, Math.floor(M / t.size) + 0.5);
  t.events.push({ t: "trained", e: k }), xu(t, k), t.rallyX[e] >= 0 && t.goPoint(k, t.rallyX[e], t.rallyZ[e]);
}
function nf(t) {
  if (t.tick === 0 || t.tick % ot !== 0) return;
  const e = t.month;
  if (e % 3 === 0)
    for (const a of t.players) !a.defeated && a.era >= 2 && lf(t, a.id) && it(t, a.id, "fair");
  for (const a of t.players) t.festaDe(a.id) && it(t, a.id, "festa." + e);
  if (e === 8) for (const a of t.players) it(t, a.id, "winterSoon");
  if (e >= 9) {
    for (const a of t.players) {
      if (a.defeated) continue;
      let o = t.pop(a.id) * (a.era <= 1 ? 1 : a.era <= 3 ? 2 : 3) * 100;
      a.civ === "egito" && a.era >= Ve && (o = Math.floor(o * au / 100)), t.festaDe(a.id) === "inverno" && (o = Math.floor(o / 2)), t.comido[a.id] = (t.comido[a.id] ?? 0) + Math.min(o, a.res.food), a.res.food >= o ? (a.res.food -= o, a.hunger && (a.hunger = !1)) : (a.res.food = 0, a.hunger || it(t, a.id, "hunger"), a.hunger = !0, $u(t, a.id));
    }
    if (e === 9) for (const a of t.players) it(t, a.id, "winter");
  }
  if (e === 0) {
    Tu(t);
    for (const a of t.players)
      a.hunger = !1, it(t, a.id, "spring");
  }
}
function lf(t, e) {
  for (let a = 0; a < t.top; a++) if (t.isBuilding(a) && t.owner[a] === e && t.done[a] && t.bdef(a).market) return !0;
  return !1;
}
function cf(t) {
  for (const e of t.players) {
    if (e.defeated || e.era < Ve || e.fundada < 0 || (t.tick - e.fundada) % (nu * ru) !== 0) continue;
    const o = t.pop(e.id), s = o * (t.beta ? uu : lu);
    e.res.coins += s * 100, Ki(t, e.id, gs, s * 100), it(t, e.id, `censo.${o}.${s}`);
  }
}
function df(t) {
  for (const e of t.players) {
    if (!e.aging) continue;
    if (!t.isBuilding(e.agingB) || t.owner[e.agingB] !== e.id) {
      e.aging = 0;
      continue;
    }
    if (--e.aging > 0) continue;
    e.era++, zu(t, e.id, e.era);
    const a = (o) => {
      const s = eu(H[o], e.civ);
      return s && H[ge[s]].era <= e.era ? ge[s] : o;
    };
    for (let o = 0; o < t.top; o++) if (t.isUnit(o) && t.owner[o] === e.id) {
      const s = a(t.kind[o]);
      if (s === t.kind[o]) continue;
      t.hp[o] = Math.round(t.hp[o] * H[s].hp / H[t.kind[o]].hp), t.kind[o] = s;
    }
    for (let o = 0; o < t.top; o++) t.isBuilding(o) && t.owner[o] === e.id && (t.queue[o] = t.queue[o].map((s) => s < Gt ? a(s) : s));
    t.events.push({ t: "age", player: e.id, era: e.era }), e.era === 2 && it(t, e.id, "metalSeen"), e.era === Ve && (e.fundada = t.tick, it(t, e.id, "fundacao"), it(t, e.id, "prataSeen"));
  }
}
function Dc(t, e, a = -1) {
  if (!e.defeated) {
    e.defeated = !0, e.aging = 0, Cu(t, e.id, a), t.marAte[e.id] = 0;
    for (const o of t.players) it(t, o.id, "defeated." + e.id);
    for (let o = 0; o < t.top; o++) t.alive[o] && t.owner[o] === e.id && t.remove(o);
    Lc(t);
  }
}
function hf(t) {
  var e;
  for (let a = 0; a < t.players.length; a++) ((e = t.auras)[a] ?? (e[a] = [])).length = 0;
  for (let a = 0; a < t.top; a++) if (t.alive[a] && t.kind[a] < Ee && H[t.kind[a]].aura) {
    const o = t.auras[t.owner[a]];
    o && o.push(t.x[a], t.z[a]);
  }
}
function uf(t, e) {
  const a = t.owner[e];
  if (!(a < 0 || a >= t.players.length)) {
    t.marAte[a] = t.tick + yc, Un(t, a, 1);
    for (const o of t.players) it(t, o.id, "maravilha." + a, t.x[e], t.z[e]);
  }
}
function ff(t) {
  if (t.outcome !== "playing") return;
  let e = -1;
  for (let a = 0; a < t.players.length; a++) {
    const o = t.marAte[a];
    if (!o) continue;
    let s = -1;
    for (let n = 0; n < t.top; n++) if (t.isBuilding(n) && t.owner[n] === a && t.done[n] && t.bdef(n).maravilha) {
      s = n;
      break;
    }
    if (s < 0 || t.players[a].defeated) {
      t.marAte[a] = 0;
      for (const n of t.players) it(t, n.id, "maravilhaCaiu." + a);
      continue;
    }
    const i = o - t.tick;
    if (i <= 0) {
      (e < 0 || o < t.marAte[e]) && (e = a);
      continue;
    }
    i <= yc / 2 && Un(t, a, 2);
    const r = Math.round(i / ot);
    if (i % ot < 50 && [8, 6, 4, 2, 1].includes(r)) for (const n of t.players) it(t, n.id, `maravilhaFalta.${a}.${r}`, t.x[s], t.z[s]);
  }
  e >= 0 && mf(t, e);
}
function mf(t, e) {
  if (Un(t, e, 3), t.times) {
    t.vencedor = t.times[e];
    const a = t.players.findIndex((o) => !o.ai);
    t.outcome = a >= 0 && t.vencedor === t.times[a] ? "victory" : "defeat", t.events.push({ t: "end", result: t.outcome, vencedor: t.vencedor, maravilha: e });
    return;
  }
  t.outcome = t.players[e].ai ? "defeat" : "victory", t.events.push({ t: "end", result: t.outcome, maravilha: e });
}
function pf(t, e) {
  for (let a = 0; a < t.top; a++) if (t.isBuilding(a) && t.owner[a] === e && t.bdef(a).key === "center") return !0;
  return !1;
}
function gf(t) {
  if (t.outcome === "playing") {
    for (const e of t.players) !e.defeated && !pf(t, e.id) && Dc(t, e);
    Lc(t);
  }
}
function Lc(t) {
  if (t.outcome !== "playing") return;
  if (t.times) {
    bf(t, t.times);
    return;
  }
  const e = t.players.filter((a) => !a.ai);
  e.length && e.every((a) => a.defeated) ? (t.outcome = "defeat", t.events.push({ t: "end", result: "defeat" })) : t.players.filter((a) => a.ai).every((a) => a.defeated) && t.players.some((a) => a.ai) && (t.outcome = "victory", t.events.push({ t: "end", result: "victory" }));
}
function bf(t, e) {
  const a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  if (t.players.forEach((r, n) => {
    r.defeated || a.add(e[n]), r.ai || o.add(e[n]);
  }), !(a.size <= 1 || ![...a].some((r) => o.has(r)))) return;
  t.vencedor = a.size === 1 ? [...a][0] : -1;
  const i = t.players.findIndex((r) => !r.ai);
  t.outcome = i >= 0 && t.vencedor === e[i] ? "victory" : "defeat", t.events.push({ t: "end", result: t.outcome, vencedor: t.vencedor });
}
const vf = [9, 12, 14, 17, 19, 21], E0 = [2, 3, 4, 5, 6, 8], yf = [42, 36, 30], xf = [84, 74, 64], kf = [124, 110, 96], Mf = [170, 150, 132], Af = [35, 15, 8], P0 = [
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
], I0 = [
  { warrior: 60, hunter: 40 },
  { axeman: 35, spearman: 30, archer: 35 },
  { swordsman: 30, spearman: 20, slinger: 28, horseman: 22 },
  { hoplite: 45, slinger: 25, eques: 30 },
  { hastatus: 30, triarius: 20, velite: 25, eques: 25 },
  { legionario: 32, auxiliar: 20, sagitario: 25, ala: 23 }
  // M4: o Império (o centurião vem à parte)
], R0 = [
  { machado: 34, lanceiro: 16, nubio: 28, medjay: 14, sherden: 8 },
  { guarda: 30, assiut_lanca: 18, assiut_arco: 30, medjay: 14, sherden: 8 },
  { khopesh: 30, corredor: 18, arco_composto: 27, carro: 20, sherden: 5 }
], zf = [0, 15, 17, 18, 19, 20], $f = [0, 11, 12, 13, 14, 15], jc = [1, -1, 0, 0, 1, 1, -1, -1], _c = [0, 0, 1, -1, 1, -1, 1, -1], Tf = [[1, 0], [0, 1], [1, 1], [1, -1]], Cf = {};
function Sf(t) {
  for (const e of t.players) {
    if (!e.ai || e.defeated) continue;
    const a = t.ai[e.id];
    t.tick < a.next || (a.next = t.tick + 10, (Cf[e.id] ?? Ef)(t, e.id, a));
  }
  Uf(t);
}
function Ef(t, e, a) {
  const o = t.players[e], s = Math.min(o.era, Dn), i = P0[t.difficulty] ?? P0[1], r = a.vez = (a.vez ?? 0) + 1, n = [], l = [], c = [];
  let d = 0;
  for (let $ = 0; $ < t.top; $++)
    !t.alive[$] || t.owner[$] !== e || (t.isBuilding($) ? c.push($) : t.isUnit($) && (t.kind[$] === ge.villager ? n.push($) : (l.push($), d += H[t.kind[$]].pop)));
  const h = c.find(($) => t.bdef($).key === "center" && t.done[$]);
  if (h === void 0) return;
  const f = ($) => t.done[$] === 1 || n.some((E) => t.task[E] === ft && t.tgt[E] === $), m = ($, E = !1) => c.filter((q) => t.bdef(q).key === $ && (!E || t.done[q]) && f(q)), g = n.length + d, p = t.popCap(e), v = c.filter(($) => !t.done[$] && f($) && !t.bdef($).wall && !t.bdef($).estrada), M = t.tick / ot, k = t.beta ? vf : i.vill, x = t.beta ? 0 : yf[t.difficulty], A = t.beta ? 0 : xf[t.difficulty], C = t.beta ? 0 : kf[t.difficulty], z = t.beta ? 0 : Mf[t.difficulty], T = o.era >= 5 && !t.temMaravilha(e) && M >= (t.beta ? 0 : z) + Af[t.difficulty] + (t.beta ? 6 : 0), P = (t.beta ? $f : zf)[s], R = Math.max(16, P + 8), N = c.some(($) => t.bdef($).wall), O = /* @__PURE__ */ new Set();
  for (const $ of n) t.task[$] === No && O.add($);
  const L = () => n.filter(($) => !O.has($)), B = ($, E, q) => {
    let w = N && P - 2 > E ? wr(t, e, $, h, L(), E, Math.min(q, P - 2)) : -1;
    return w < 0 && (w = wr(t, e, $, h, L(), E, q)), w < 0 && t.beta && (w = wr(t, e, $, h, L(), q, q + 9)), w >= 0 && O.add(w), w >= 0;
  }, S = ($, E, q) => {
    if (a.porta !== void 0 && a.porta >= 0) {
      const w = L0(t, e, $, a.porta, L(), 7);
      if (w >= 0)
        return O.add(w), !0;
    }
    return B($, E, q);
  };
  r % 3 === 1 && If(t, e, a);
  const I = a.alvo !== void 0 && a.alvo >= 0 && (t.players[a.alvo]?.defeated ?? !0);
  if (!a.onda?.length && (t.tick >= (a.planoT ?? 0) || I) && (Bf(t, e, a, h, i, P, c.filter(($) => t.done[$] && t.bdef($).key === "depot" && (t.x[$] - t.x[h] >> 8) ** 2 + (t.z[$] - t.z[h] >> 8) ** 2 > 400)), a.planoT = t.tick + ot, a.porta !== void 0 && a.porta >= 0)) {
    const [$, E] = is(t.size, a.porta);
    for (const q of c) t.done[q] && t.bdef(q).trains && t.bdef(q).key !== "center" && t.issue({ type: "rally", player: e, building: q, x: $, z: E });
  }
  const G = t.eraBuildingTypes(e) >= 2, j = ["food", "wood", "stone", "metal", "coins"], _ = [600, 400, 250, 400, 800], W = o.era >= 2 ? T ? he[Fe.coliseu].cost : ha[o.era]?.cost ?? {} : {}, V = ($) => Math.max(_[$], (W[j[$]] ?? 0) + ($ === 0 ? 300 : 100)) * 100, Y = ($) => Math.max(0, (W[j[$]] ?? 0) * 100 - o.res[j[$]]), ce = ($ = -1) => {
    let E = -1, q = 0;
    for (let w = 0; w < 5; w++) w !== $ && Y(w) > q && (w < 4 || o.era >= Ve) && (q = Y(w), E = w);
    return E;
  }, $e = t.month, Pe = ($e >= 6 && $e <= 8 ? 3 : $e === 9 ? 2 : $e === 10 ? 1 : 0) * (g + 4) * (o.era <= 1 ? 1 : o.era <= 3 ? 2 : 3) * 100, se = !o.aging && (o.era === 0 && n.length >= k[0] || o.era === 1 && n.length >= k[1] - 2 && M >= x - 6 && G || o.era === 2 && n.length >= k[2] - 2 && M >= A - 6 && G || o.era === 3 && n.length >= k[3] - 2 && M >= C - 6 && G || o.era === 4 && n.length >= k[4] - 2 && M >= z - 6 && G || T);
  n.length < k[s] && !t.queue[h].length && g < p && !o.aging && o.res.food >= Pe + 5e3 && t.issue({ type: "train", player: e, building: h, key: "villager" });
  const Se = v.filter(($) => t.bdef($).key === "house" || t.bdef($).key === "aqueduct").length;
  if (p - g <= (t.beta ? 3 : i.casa) && p < t.limiteEra(o.era) && Se < (!t.beta && o.res.wood > 2e4 && t.difficulty > 0 ? 2 : 1) && t.tick >= a.houseCd) {
    const $ = o.era >= 4 && m("aqueduct").length < 3 && t.canAfford(e, he[Fe.aqueduct].cost);
    B($ ? "aqueduct" : "house", 5, $ ? R : o.era >= Ve ? Math.max(14, P + 4) : 14) && (a.houseCd = t.tick + 100);
  }
  if (r % 30 === 0) for (const $ of c) {
    if (t.done[$] || t.bdef($).wall || n.some((w) => t.task[w] === ft && t.tgt[w] === $)) continue;
    let E = -1, q = 1 / 0;
    for (const w of n) if (!O.has(w) && t.task[w] !== ft) {
      const F = t.x[w] - t.x[$] >> 8, D = t.z[w] - t.z[$] >> 8, oe = F * F + D * D;
      oe < q && (q = oe, E = w);
    }
    E >= 0 && (t.issue({ type: "work", player: e, ids: [E], target: $ }), O.add(E));
  }
  if (n.length >= 6 && !m("depot").length) {
    const $ = Hf(t, e, h, L());
    $ >= 0 && O.add($);
  }
  if (o.era >= 2 && m("depot").length < 2) {
    const $ = pn(t, e, h, L(), (E) => t.resKind[E] === Jt);
    $ >= 0 && O.add($);
  } else if (o.era >= Ve && m("depot").length < 3) {
    const $ = pn(t, e, h, L(), (E) => t.resKind[E] === Lt);
    $ >= 0 && O.add($);
  }
  const re = m("military");
  n.length >= (t.beta ? 7 : 9) && !re.length ? B("military", 7, 16) : !t.beta && re.length < i.quarteis[s] && !se && n.length >= k[s] - 4 && !v.some(($) => t.bdef($).key === "military") && o.res.wood >= 15e3 && S("military", 7, 16);
  const Z = t.beta || t.difficulty === 0 ? 0 : Math.floor(Math.min(o.res.food, Math.max(o.res.wood, o.res.stone, o.res.metal)) / 2e4), ie = l.filter(($) => H[t.kind[$]].cls === "cavalry").length, nt = !t.beta && m("stable", !0).length && ie < 2 ? 4 : 0, We = t.beta ? E0[s] + (t.difficulty === 2 ? 1 : 0) : Math.min(i.tropa[s] + (o.era ? Math.floor(M / i.cresce) : 0) + Z + nt, t.limiteEra(o.era) - k[s]), me = { food: Math.ceil(Pe / 100) };
  o.era >= 2 && (me.stone = (m("forge").length ? 0 : 60) + (m("market").length ? 0 : 40) + (m("tower").length ? 0 : 120), me.metal = (!t.hasTech(e, "bronze") && m("forge", !0).length ? 60 : 0) + (m("stable", !0).length ? 35 : 0)), o.era >= Ve && (me.stone = (me.stone ?? 0) + (m("temple").length ? 0 : 150) + (m("mint").length ? 0 : 120), me.metal = (me.metal ?? 0) + (m("mint").length ? 0 : 80)), o.era >= 4 && (me.stone = (me.stone ?? 0) + (m("basilica").length ? 0 : 200), me.coins = m("basilica").length ? 0 : 100), o.era >= 5 && !m("termas").length && (me.stone = (me.stone ?? 0) + 250, me.coins = (me.coins ?? 0) + 80);
  const we = ($, E) => To.every((q) => o.res[q] >= (($[q] ?? 0) + (E[q] ?? 0)) * 100), gt = t.beta ? E0[s] : Math.max(3, Math.floor(i.tropa[s] / 2));
  if (!(se && (o.era < 2 || d >= gt))) {
    let $ = Math.min(We - d, p - g);
    const E = c.filter((J) => t.done[J] && !t.queue[J].length && ["military", "stable", "workshop"].includes(t.bdef(J).key)), q = new Array(H.length).fill(0);
    for (const J of l) q[t.kind[J]]++;
    const w = (J, ee) => we(J, t.bdef(ee).key === "military" ? me : { food: me.food, stone: me.stone, metal: !t.hasTech(e, "bronze") && m("forge", !0).length ? 60 : 0, coins: me.coins }), F = E.find((J) => t.bdef(J).key === "military"), D = o.civ === "egito" ? "farao" : "centuriao", oe = H[ge[D]];
    for (s >= 5 && F !== void 0 && $ >= oe.pop && d >= 12 && t.quantos(e, ge[D]) < Math.min(oe.max ?? 1, t.difficulty > 0 ? 2 : 1) && w(oe.cost, F) && (t.issue({ type: "train", player: e, building: F, key: D }), E.splice(E.indexOf(F), 1), $ -= oe.pop); $ > 0 && E.length; ) {
      const J = Rf(t, a, E, s, q, i, $, w);
      if (!J) break;
      t.issue({ type: "train", player: e, building: J.b, key: J.k }), E.splice(E.indexOf(J.b), 1), $ -= H[ge[J.k]].pop, q[ge[J.k]]++;
    }
  }
  if (o.era >= 2) {
    const $ = m("forge", !0)[0], E = m("market", !0)[0];
    $ !== void 0 && !t.queue[$].length && (t.hasTech(e, "bronze") ? !t.hasTech(e, "iron") && o.res.metal > 3e4 && t.issue({ type: "research", player: e, building: $, key: "iron" }) : t.issue({ type: "research", player: e, building: $, key: "bronze" })), E !== void 0 && !t.queue[E].length && !t.hasTech(e, "wheel") && o.res.metal > 15e3 && t.issue({ type: "research", player: e, building: E, key: "wheel" });
    const q = m("basilica", !0)[0] ?? E;
    if (q !== void 0 && r % 3 === 1) {
      let w = o.res.wood > (t.feiraDe(e) ? 5e4 : 9e4) ? "wood" : null, F = 0;
      if (!w) for (let J = 0; J < 5; J++) {
        const ee = o.res[j[J]] - V(J) - 1e4;
        ee > F && (J < 4 || o.era >= Ve) && (F = ee, w = j[J]);
      }
      const D = w ? ce(j.indexOf(w)) : -1, oe = D >= 0 ? j[D] : w !== "wood" ? null : o.res.stone < 2e4 ? "stone" : o.res.metal < 25e3 ? "metal" : o.era >= Ve && o.res.coins < 6e4 ? "coins" : o.res.food < 3e4 ? "food" : null;
      w && oe && oe !== w && t.issue({ type: "trade", player: e, building: q, give: w, get: oe });
    }
  }
  const lt = ($) => t.canAfford(e, { ...ha[$].cost, food: (ha[$].cost.food ?? 0) + Math.ceil(Pe / 100) });
  if (o.era === 0 && !o.aging && n.length >= (t.beta ? 8 : 10) && t.eraBuildingTypes(e) >= 2 && lt(0) && t.issue({ type: "ageup", player: e, building: h }), o.era === 1 && !o.aging && n.length >= (t.beta ? 11 : 18) && M >= x && t.eraBuildingTypes(e) >= 2 && lt(1) && t.issue({ type: "ageup", player: e, building: h }), o.era === 2 && !o.aging && n.length >= (t.beta ? 13 : 26) && M >= A && G && lt(2) && t.issue({ type: "ageup", player: e, building: h }), o.era === 3 && !o.aging && n.length >= (t.beta ? 15 : 30) && M >= C && G && lt(3) && t.issue({ type: "ageup", player: e, building: h }), o.era === 4 && !o.aging && n.length >= (t.beta ? 17 : 34) && M >= z && G && lt(4) && t.issue({ type: "ageup", player: e, building: h }), o.era >= 1 && !v.length && !(m("farm").length < Math.min(o.era >= 2 ? 14 : 10, Math.floor(n.length * 2 / 5)) && (B("farm", 6, 15) || !t.beta && B("farm", 15, Math.max(20, P + 5)))))
    if (!m("pen").length) B("pen", 7, 16);
    else if (!m("sanctuary").length && M > 30) S("sanctuary", 6, 14);
    else if (o.era >= Ve && !m("temple").length) S("temple", 6, R);
    else if (o.era >= Ve && !m("mint").length) B("mint", 6, R);
    else if (o.era >= 4 && !m("aqueduct").length) B("aqueduct", 7, R);
    else if (o.era >= 4 && !m("basilica").length) B("basilica", 7, R);
    else if (o.era >= 5 && !m("termas").length) S("termas", 6, R);
    else if (T && t.canAfford(e, he[Fe.coliseu].cost)) {
      const q = _f(t, e, "coliseu", h, L(), 7, Math.max(22, P + 4));
      q >= 0 && O.add(q);
    } else o.era >= 2 && (m("stable").length ? m("forge").length ? !m("market").length && (M > 50 || o.res.wood > 6e4) ? B("market", 7, 16) : !m("workshop").length && i.maquinas[s] > 0 && (M > (t.difficulty === 2 ? 40 : 48) || o.res.wood > 5e4) && B("workshop", 7, 16) : B("forge", 6, 14) : B("stable", 7, 16));
  if (o.era >= 2 && !se && a.porta !== void 0 && a.porta >= 0 && m("tower").length < i.torres[s] && !v.some(($) => t.bdef($).key === "tower") && we(he[Fe.tower].cost, { stone: (me.stone ?? 0) - (m("tower").length ? 0 : 120) })) {
    const $ = L0(t, e, "tower", a.porta, L(), 7);
    $ >= 0 && O.add($);
  }
  const st = t.muroDaEra(o.era);
  if (st && o.era >= i.muroEra && n.length >= (t.beta ? 7 : 12) && re.length && t.tick >= (a.muroT ?? 0)) {
    a.muroT = t.tick + i.muroCada;
    const $ = t.custoDe(e, st), E = $.wood ? "wood" : "stone", q = ($[E] ?? 1) * 100, w = ((se && !N ? ha[o.era]?.cost[E] ?? 0 : 0) + (me[E] ?? 0) + (E === "wood" ? 80 : 40)) * 100, F = Math.min(60, Math.floor((o.res[E] - w) / q));
    if (F >= 1) {
      const D = (Te) => {
        const Ue = t.bAt[Te] - 1;
        return Ue >= 0 && t.bdef(Ue).wall === !0 && t.owner[Ue] === e;
      }, oe = (a.muro ?? []).filter((Te) => D(Te) || !t.blocked[Te] && !t.bAt[Te]), J = oe.filter((Te) => !D(Te) && Xi(t, e, Te)).slice(0, F), ee = o.res[E] - w > q * 60 ? he[Fe[st]].hp : 0, ye = J.concat(F - J.length >= 4 ? Lf(t, e, h, P, F - J.length, ee, new Set(J)) : []);
      if (a.muro = [...new Set(oe.concat(ye))].slice(-400), ye.length) {
        const Te = n.filter((je) => t.task[je] === ft && t.isBuilding(t.tgt[je]) && t.bdef(t.tgt[je]).wall), Ue = Te.length >= i.construtores ? zo(t, Te, ye[0], 1) : zo(t, L().filter((je) => t.task[je] !== ft), ye[0], i.construtores - Te.length);
        if (Ue.length) {
          t.issue({ type: "wall", player: e, ids: Ue, tiles: ye });
          for (const je of Ue) O.add(je);
        }
      }
    }
  }
  if (o.era >= 4 && !se && r % 50 === 25 && a.estradas?.length && o.res.stone >= ((me.stone ?? 0) + 300) * 100) {
    const $ = a.estradas.filter((E) => Xi(t, e, E)).slice(0, 60);
    if ($.length >= 3) {
      const [E] = zo(t, L().filter((q) => t.task[q] !== ft), $[0], 1);
      E !== void 0 && (t.issue({ type: "road", player: e, ids: [E], tiles: $ }), O.add(E));
    }
  }
  if (r % 6 === 3) {
    const $ = c.filter((E) => !t.done[E] && t.bdef(E).wall);
    if ($.length && t.canAfford(e, t.bdef($[0]).cost) && n.filter((q) => t.task[q] === ft && t.isBuilding(t.tgt[q]) && t.bdef(t.tgt[q]).wall).length < i.construtores) {
      const q = $[0], w = (t.z[q] >> 8) * t.size + (t.x[q] >> 8), [F] = zo(t, L().filter((D) => t.task[D] !== ft), w, 1);
      F !== void 0 && (t.issue({ type: "work", player: e, ids: [F], target: q }), O.add(F));
    }
  }
  const Je = n.filter(($) => t.task[$] === Ye && t.state[$] === Xe && !O.has($));
  if (Je.length) {
    const $ = [0, 0, 0, 0, 0];
    for (const q of n) if (t.task[q] === rt) {
      const w = t.tgt[q], F = t.tgtTile[q] ? t.map.tree[w] ? Gs : t.resKind[w] === ka ? Yi : t.resKind[w] === Jt ? Ji : t.resKind[w] === Lt ? gs : Bo : Bo;
      $[F === gs ? 4 : F === Ji ? 3 : F === Yi ? 2 : F === Gs ? 1 : 0]++;
    }
    const E = o.era === 0 ? se ? [0.8, 0.15, 0.05, 0, 0] : [0.62, 0.3, 0.08, 0, 0] : o.era === 1 ? se ? [0.55, 0.25, 0.2, 0, 0] : [0.5, 0.35, 0.15, 0, 0] : o.era === 2 ? [0.42, 0.25, 0.13, 0.2, 0] : o.era === 3 ? [0.4, 0.2, 0.15, 0.13, 0.12] : [0.4, 0.15, 0.18, 0.12, 0.15];
    if (t.beta && o.era < ha.length) {
      const q = ha[o.era].cost, w = ["food", "wood", "stone", "metal", "coins"].map((D) => Math.max(0, (q[D] ?? 0) * 100 - o.res[D]));
      o.era < Ve && (w[4] = 0);
      const F = w[0] + w[1] + w[2] + w[3] + w[4];
      if (F > 0) for (let D = 0; D < 5; D++) E[D] = (E[D] + w[D] / F) / 2;
    }
    o.res.wood > V(1) && (E[0] += E[1] - 0.1, E[1] = 0.1), o.res.stone > V(2) && (E[0] += E[2], E[2] = 0), o.res.metal > V(3) && (E[0] += E[3], E[3] = 0), o.res.coins > V(4) && (E[0] += E[4], E[4] = 0);
    for (const q of Je) {
      const w = $[0] + $[1] + $[2] + $[3] + $[4] + 1, F = (D) => E[D] - $[D] / w;
      for (const D of [0, 1, 2, 3, 4].sort((oe, J) => F(J) - F(oe) || oe - J)) if (qr(t, e, q, D, h)) {
        $[D]++;
        break;
      }
    }
  }
  if (o.res.wood > V(1) && (t.tick + e * 7) % 200 === 0) {
    const $ = n.find((E) => t.task[E] === rt && t.tgtTile[E] && t.map.tree[t.tgt[E]] > 0 && !O.has(E));
    $ !== void 0 && t.carry[$] === 0 && qr(t, e, $, 0, h);
  }
  if (o.era >= 2 && (t.tick + e * 7) % 200 === 100) {
    const $ = (w) => {
      const F = t.tgt[w];
      return t.tgtTile[w] ? t.map.tree[F] ? 1 : t.resKind[F] === ka ? 2 : t.resKind[F] === Jt ? 3 : t.resKind[F] === Lt ? 4 : -1 : -1;
    }, E = ce(), q = E < 0 ? void 0 : n.find((w) => {
      const F = $(w);
      return t.task[w] === rt && !O.has(w) && t.carry[w] === 0 && F > 0 && F !== E && o.res[j[F]] > V(F);
    });
    q !== void 0 && qr(t, e, q, E, h);
  }
  if (r % 15 === 7) {
    const $ = c.find((E) => !t.done[E] && t.bdef(E).maravilha);
    if ($ !== void 0) {
      const E = n.filter((D) => t.task[D] === ft && t.tgt[D] === $).length, q = [4, 6, 8][t.difficulty] ?? 6, w = (t.z[$] >> 8) * t.size + (t.x[$] >> 8), F = zo(t, L().filter((D) => t.task[D] !== ft), w, q - E);
      if (F.length) {
        t.issue({ type: "work", player: e, ids: F, target: $ });
        for (const D of F) O.add(D);
      }
    }
  }
  r % 2 === 1 && Gf(t, e, l);
  const ct = Uc(t, e);
  ct >= 0 && (a.alvo = t.owner[ct], a.onda?.length || (a.attackAt = Math.min(a.attackAt || t.tick, t.tick)));
  let ea = !1;
  if (r % 3 === 0) {
    const $ = c.filter((q) => t.done[q] && (t.bdef(q).key === "depot" || t.bdef(q).key === "tower" || t.bdef(q).key === "mint") && (t.x[q] - t.x[h] >> 8) ** 2 + (t.z[q] - t.z[h] >> 8) ** 2 > 196), E = wf(t, e, h, Math.max(18, P + 5), $);
    if (E.alvo >= 0) {
      ea = !0, E.dono >= 0 && E.dono < t.players.length && (a.vinganca = E.dono);
      const q = new Set(a.onda ?? []);
      let w = l.filter((F) => !q.has(F) && !H[t.kind[F]].siege);
      a.onda?.length && (E.forca * 10 > mn(t, w) * 12 || t.hp[h] * 2 < he[Fe.center].hp) && (w = w.concat(a.onda.filter((F) => t.alive[F] && t.owner[F] === e && !H[t.kind[F]].siege)), a.onda = [], a.attackAt = Math.max(a.attackAt, t.tick + Math.floor(i.entre * ot / 2))), w = w.filter((F) => t.task[F] !== tt), w.length && t.issue({ type: "attack", player: e, ids: w, target: E.alvo });
    }
  }
  if (a.attackAt || (a.attackAt = i.ataque1 * ot), r % 2 === 0 && qf(t, e, a, i, l, ct >= 0 ? 4 : t.beta ? Math.max(3, Math.min(i.grupoMin, We - 1)) : i.grupoMin), r % 5 === 2 && !ea && a.porta !== void 0 && a.porta >= 0) {
    const [$, E] = is(t.size, a.porta), q = new Set(a.onda ?? []), w = /* @__PURE__ */ new Set(), F = l.filter((ee) => !q.has(ee) && t.task[ee] === Ye && t.state[ee] === Xe && !H[t.kind[ee]].siege), D = t.difficulty > 0 && o.era >= 2 ? c.filter((ee) => t.done[ee] && t.bdef(ee).key === "depot" && (t.x[ee] - t.x[h] >> 8) ** 2 + (t.z[ee] - t.z[h] >> 8) ** 2 > 400) : [], oe = t.difficulty === 2 ? 3 : 2;
    for (const ee of D) {
      const ye = (je) => (t.x[je] - t.x[ee]) ** 2 + (t.z[je] - t.z[ee]) ** 2 < (7 * K) ** 2;
      for (const je of l) !q.has(je) && ye(je) && w.size < oe * (D.indexOf(ee) + 1) && w.add(je);
      const Te = oe * (D.indexOf(ee) + 1) - w.size;
      if (Te <= 0 || d < 12) continue;
      const Ue = jf(t, F.filter((je) => !w.has(je)), t.x[ee], t.z[ee], Te);
      for (const je of Ue) w.add(je);
      Ue.length && t.issue({ type: "amove", player: e, ids: Ue, x: t.x[ee] + 2 * K, z: t.z[ee] + 2 * K });
    }
    const J = F.filter((ee) => !w.has(ee) && (t.x[ee] - $) ** 2 + (t.z[ee] - E) ** 2 > (7 * K) ** 2);
    J.length && t.issue({ type: "amove", player: e, ids: J, x: $, z: E });
  }
}
function Gc(t) {
  const e = H[t], a = e.cost;
  let o = (a.food ?? 0) + (a.wood ?? 0) + (a.stone ?? 0) + Math.floor((a.metal ?? 0) * 3 / 2) + (a.coins ?? 0) * 2;
  return o || (o = e.hp + e.atk * 8), e.siege ? Math.floor(o / 3) : o;
}
function mn(t, e) {
  let a = 0;
  for (const o of e) a += Math.floor(Gc(t.kind[o]) * t.hp[o] / H[t.kind[o]].hp);
  return a;
}
const w0 = (t, e) => (H[t].bonus ?? []).some((a) => a.vs === e), Pf = (t, e) => (w0(t, H[e].cls) ? 1 : 0) - (w0(e, H[t].cls) ? 1 : 0);
function If(t, e, a) {
  const o = t.vis[e], s = t.size, i = new Array(H.length).fill(0);
  for (let n = 0; n < t.top; n++) {
    if (!t.isUnit(n)) continue;
    const l = t.owner[n];
    if (l < 0 || !t.hostile(e, l)) continue;
    const c = H[t.kind[n]];
    c.cls === "villager" || c.cls === "animal" || o[(t.z[n] >> 8) * s + (t.x[n] >> 8)] && (i[t.kind[n]] += l === Ot ? 5 : 10);
  }
  const r = a.intel ?? [];
  a.intel = i.map((n, l) => Math.max(n, Math.floor((r[l] ?? 0) * 99 / 100)));
}
function Rf(t, e, a, o, s, i, r, n) {
  const l = [], c = t.players[t.owner[a[0]]]?.civ ?? "roma";
  for (const z of a) for (const T of Ln(t.bdef(z), o, c)) T !== "dog" && !H[ge[T]].max && n(H[ge[T]].cost, z) && l.push({ b: z, k: T });
  if (!l.length) return null;
  const d = (z) => H[ge[z.k]].pop <= r;
  let h = 0, f = 0;
  for (let z = 0; z < s.length; z++) H[z].cls === "siege" ? h += s[z] : f += s[z];
  const m = l.filter((z) => t.bdef(z.b).key === "workshop");
  if (m.length && h < i.maquinas[o] && f >= 6) {
    const z = (P) => s[ge[P]], T = c === "egito" ? ["ariete_coberto", "ram"] : z("ram") === 0 ? ["ram", "ballista"] : z("scorpio") <= z("ballista") ? ["scorpio", "ballista", "ram"] : ["ballista", "ram"];
    for (const P of T) {
      const R = m.find((N) => N.k === P);
      if (R) return d(R) ? R : null;
    }
  }
  const g = l.filter((z) => H[ge[z.k]].cls !== "siege");
  if (!g.length) return null;
  if (t.rng.int(100) >= i.contra) {
    const z = g.filter(d);
    return z.length ? z[t.rng.int(z.length)] : null;
  }
  const p = c === "egito" && o >= 3 ? R0[Math.min(o - 3, R0.length - 1)] : I0[Math.min(o, I0.length - 1)], v = e.intel ?? [];
  let M = 0;
  for (const z of v) M += z;
  const k = {};
  let x = 0;
  for (const z of Object.keys(p)) {
    let T = p[z];
    if (M > 0) {
      let P = 0;
      for (let R = 0; R < v.length; R++) v[R] && (P += v[R] * Pf(ge[z], R));
      T = Math.max(Math.floor(T * 15 / 100), T + Math.floor(T * 12 * P / M / 10));
    }
    k[z] = T, x += T;
  }
  let A = null, C = -1 / 0;
  for (const z of g) {
    const T = (k[z.k] ?? 5) / Math.max(1, x) - s[ge[z.k]] / Math.max(1, f);
    T > C && (C = T, A = z);
  }
  return A && d(A) ? A : null;
}
function wf(t, e, a, o, s) {
  let i = -1, r = 1 / 0, n = 0, l = -1;
  const c = (o * K) ** 2, d = (10 * K) ** 2;
  for (let h = 0; h < t.top; h++) {
    if (!t.isUnit(h)) continue;
    const f = t.owner[h];
    if (f < 0 || !t.hostile(e, f) || H[t.kind[h]].cls === "animal") continue;
    const m = t.x[h] - t.x[a], g = t.z[h] - t.z[a];
    let p = m * m + g * g;
    if (p >= c) {
      let v = !1;
      for (const M of s) {
        const k = t.x[h] - t.x[M], x = t.z[h] - t.z[M], A = k * k + x * x;
        if (A < d) {
          v = !0, p = c + A;
          break;
        }
      }
      if (!v) continue;
    }
    n += Gc(t.kind[h]), p < r && (r = p, i = h, l = f);
  }
  return { alvo: i, forca: n, dono: l };
}
function qf(t, e, a, o, s, i) {
  const r = t.size, n = (a.onda ?? []).filter((x) => t.alive[x] && t.owner[x] === e && t.isUnit(x)), l = Uc(t, e), c = l >= 0 && t.owner[l] === a.alvo ? l : a.alvo !== void 0 && a.alvo >= 0 ? Hc(t, a.alvo) : -1;
  if (n.length) {
    if (l >= 0 && c === l && (a.vez ?? 0) % 6 === 3) {
      const P = n.filter((R) => (t.x[R] - t.x[l]) ** 2 + (t.z[R] - t.z[l]) ** 2 < (12 * K) ** 2 && (H[t.kind[R]].siege || t.task[R] !== tt));
      P.length && t.issue({ type: "attack", player: e, ids: P, target: l });
    }
    a.onda = n;
    const x = mn(t, n);
    if (c < 0 || x * 100 < o.recua * (a.forca0 ?? x)) {
      Of(t, e, a, n), a.attackAt = Math.max(a.attackAt, t.tick + Math.floor(o.entre * ot * (c < 0 ? 1 : 2) / 2));
      return;
    }
    const A = a.rota ?? [], C = a.wp ?? 0, [z, T] = C < A.length ? is(r, A[C]) : [t.x[c], t.z[c]];
    if (C < A.length) {
      let P = 0;
      for (const R of n) (t.x[R] - z) ** 2 + (t.z[R] - T) ** 2 < (7 * K) ** 2 && P++;
      if (P * 10 >= n.length * 7 || t.tick - (a.wpT ?? 0) > 450) {
        a.wp = C + 1, a.wpT = t.tick;
        const [R, N] = a.wp < A.length ? is(r, A[a.wp]) : [t.x[c], t.z[c]];
        t.issue({ type: "amove", player: e, ids: n, x: R, z: N });
        return;
      }
    }
    if ((a.vez ?? 0) % 6 === 0) {
      const P = n.filter((R) => t.task[R] === Ye && t.state[R] === Xe);
      P.length && t.issue({ type: "amove", player: e, ids: P, x: z, z: T });
    }
    return;
  }
  if (a.onda = [], t.tick < a.attackAt || c < 0 || a.porta === void 0 || a.porta < 0) return;
  let d = 0;
  for (const x of s) d += H[t.kind[x]].pop;
  if (d < i) return;
  const h = Math.min(o.grupoMax, d - Math.floor(d * o.fica / 100)), f = (x) => H[t.kind[x]].proj && !H[t.kind[x]].siege ? 1 : 0, m = [...s].sort((x, A) => f(x) - f(A) || x - A), g = [];
  let p = 0;
  for (const x of m) {
    if (p >= h) break;
    g.push(x), p += H[t.kind[x]].pop;
  }
  if (p < i) return;
  a.onda = g, a.wp = 0, a.wpT = t.tick, a.forca0 = mn(t, g), a.ataques = (a.ataques ?? 0) + 1;
  const v = a.rota ?? [], [M, k] = v.length ? is(r, v[0]) : [t.x[c], t.z[c]];
  t.issue({ type: "amove", player: e, ids: g, x: M, z: k }), a.attackAt = t.tick + o.entre * ot;
}
function Of(t, e, a, o) {
  if (o.length && a.porta !== void 0 && a.porta >= 0) {
    const [s, i] = is(t.size, a.porta);
    t.issue({ type: "move", player: e, ids: o, x: s, z: i });
  }
  a.onda = [];
}
const is = (t, e) => [e % t * K + 128, Math.floor(e / t) * K + 128];
function Hc(t, e) {
  for (let a = 0; a < t.top; a++) if (t.isBuilding(a) && t.owner[a] === e && t.bdef(a).key === "center") return a;
  return -1;
}
let q0 = 0, Oa = new Int32Array(0), Fs = new Int32Array(0), ci = new Int32Array(0);
function Nf(t, e) {
  const a = t.size, o = a * a, s = t.blocked;
  q0 !== o && (q0 = o, Oa = new Int32Array(o), Fs = new Int32Array(o), ci = new Int32Array(o)), Oa.fill(-1);
  const [i, r, n] = t.footprint(e);
  let l = 0, c = 0;
  for (let d = r - 1; d <= r + n; d++) for (let h = i - 1; h <= i + n; h++) {
    if (h < 0 || d < 0 || h >= a || d >= a) continue;
    const f = d * a + h;
    s[f] || Oa[f] >= 0 || (Oa[f] = 0, Fs[f] = -1, ci[c++] = f);
  }
  for (; l < c; ) {
    const d = ci[l++], h = d % a, f = (d - h) / a;
    for (let m = 0; m < 8; m++) {
      const g = h + jc[m], p = f + _c[m];
      if (g < 0 || p < 0 || g >= a || p >= a) continue;
      const v = p * a + g;
      s[v] || Oa[v] >= 0 || m >= 4 && (s[f * a + g] || s[p * a + h]) || (Oa[v] = Oa[d] + 1, Fs[v] = d, ci[c++] = v);
    }
  }
}
function O0(t, e) {
  const a = t.size, [o, s, i] = t.footprint(e);
  let r = -1, n = 1 / 0;
  for (let l = s - 1; l <= s + i; l++) for (let c = o - 1; c <= o + i; c++) {
    if (c < 0 || l < 0 || c >= a || l >= a) continue;
    const d = l * a + c, h = Oa[d];
    h >= 0 && h < n && (n = h, r = d);
  }
  return r;
}
function Bf(t, e, a, o, s, i, r) {
  Nf(t, o);
  const n = t.players.length;
  let l = -1, c = -1, d = 1 / 0;
  for (const g of t.players) {
    if (g.id === e || g.defeated || !t.hostile(e, g.id)) continue;
    const p = Hc(t, g.id);
    if (p < 0) continue;
    const v = O0(t, p);
    if (v < 0) continue;
    const M = Oa[v] * (g.ai ? 100 : s.humano) * (a.vinganca === g.id ? 75 : 100) * (100 + 2 * ((g.id - e + n) % n));
    M < d && (d = M, l = g.id, c = v);
  }
  if (a.alvo = l, c < 0) {
    a.rota = [], a.porta === void 0 && (a.porta = -1);
    return;
  }
  const h = [];
  for (let g = c; g >= 0; g = Fs[g]) h.push(g);
  h.reverse();
  const f = Math.min(h.length - 1, Math.max(6, i ? i - 4 : 10));
  if (a.porta = h[f], t.players[e].era >= 4) {
    const g = h.slice(0, f + 1);
    for (const p of r) {
      const v = O0(t, p);
      if (v < 0) continue;
      const M = [];
      for (let k = v; k >= 0 && M.length < 60; k = Fs[k]) M.push(k);
      g.push(...M.reverse());
    }
    a.estradas = g.slice(0, 120);
  }
  const m = [];
  for (let g = f + 12; g < h.length - 1; g += 12) m.push(h[g]);
  m.push(h[h.length - 1]), a.rota = m;
}
let N0 = 0, B0 = 0, Ss = new Int32Array(0), di = new Int32Array(0), hi = new Int32Array(0);
function Ff(t, e, a, o) {
  const s = t.size, i = s * s;
  N0 !== i && (N0 = i, Ss = new Int32Array(i), di = new Int32Array(i), hi = new Int32Array(i), B0 = 0);
  const r = ++B0, [n, l, c] = t.footprint(e), d = t.x[e] >> 8, h = t.z[e] >> 8, f = a * a;
  let m = 0, g = 0;
  for (let p = l - 1; p <= l + c; p++) for (let v = n - 1; v <= n + c; v++) {
    if (v < 0 || p < 0 || v >= s || p >= s) continue;
    const M = p * s + v;
    Ss[M] === r || !o(M) || (Ss[M] = r, di[M] = -1, hi[g++] = M);
  }
  for (; m < g; ) {
    const p = hi[m++], v = p % s, M = (p - v) / s;
    if ((v - d) ** 2 + (M - h) ** 2 >= f) {
      const k = [];
      for (let x = p; x >= 0; x = di[x]) k.push(x);
      return k.reverse();
    }
    for (let k = 0; k < 8; k++) {
      const x = v + jc[k], A = M + _c[k];
      if (x < 0 || A < 0 || x >= s || A >= s) continue;
      const C = A * s + x;
      Ss[C] === r || !o(C) || k >= 4 && (!o(M * s + x) || !o(A * s + v)) || (Ss[C] = r, di[C] = p, hi[g++] = C);
    }
  }
  return null;
}
const Xi = (t, e, a) => {
  const o = t.map.terrain[a];
  return !t.blocked[a] && !t.bAt[a] && !ms(o) && o !== co && t.explored[e][a] === 1;
}, F0 = (t, e) => e >= 0 ? t >= 0 ? e / (t + e || 1) : 1 - t / (e - t) : t < 0 ? 2 - e / (-t - e) : 3 + t / (t - e);
function Df(t, e, a, o, s, i, r) {
  const n = t.size, l = (2 * s - 1) ** 2, c = (2 * s + 1) ** 2, d = [];
  let h = r[r.length - 1];
  for (const m of r) {
    const g = m % n, p = (m - g) / n;
    if (4 * ((g - a) ** 2 + (p - o) ** 2) >= l) {
      h = m;
      break;
    }
  }
  const f = F0(h % n - a, Math.floor(h / n) - o);
  for (let m = -s - 1; m <= s + 1; m++) for (let g = -s - 1; g <= s + 1; g++) {
    const p = 4 * (g * g + m * m);
    if (p < l || p >= c) continue;
    const v = a + g, M = o + m;
    if (v < 1 || M < 1 || v >= n - 1 || M >= n - 1) continue;
    const k = M * n + v;
    if (!i(k) || !Xi(t, e, k)) continue;
    let x = F0(g, m) - f;
    x < 0 && (x += 4), d.push({ k, a: x > 2 ? 4 - x : x });
  }
  return d.sort((m, g) => m.a - g.a || m.k - g.k).map((m) => m.k);
}
function D0(t, e, a, o, s, i, r, n) {
  const l = t.size, c = (i - 2) ** 2, d = (i + 3) ** 2;
  let h = null, f = 1 / 0;
  for (let m = 0; m < a.length; m++) {
    const g = a[m], p = g % l, v = (g - p) / l, M = (p - o) ** 2 + (v - s) ** 2;
    if (!(M < c || M > d))
      for (const [k, x] of Tf) {
        const A = [g];
        let C = !0;
        for (const T of [1, -1]) {
          let P = 1;
          for (; P <= r; P++) {
            const R = p + k * P * T, N = v + x * P * T;
            if (R < 1 || N < 1 || R >= l - 1 || N >= l - 1) {
              C = !1;
              break;
            }
            const O = N * l + R;
            if (!n(O)) break;
            A.push(O);
          }
          if (P > r && (C = !1), !C) break;
        }
        if (!C || !A.every((T) => Xi(t, e, T))) continue;
        const z = A.length * 4 + (k && x ? 1 : 0) + Math.abs(Math.sqrt(M) - i);
        z < f && (f = z, h = A);
      }
  }
  return h ? h.sort((m, g) => m - g) : null;
}
function Lf(t, e, a, o, s, i = 0, r = /* @__PURE__ */ new Set()) {
  const n = t.x[a] >> 8, l = t.z[a] >> 8, c = [], d = new Set(r), h = (g) => {
    const p = t.bAt[g] - 1;
    return p >= 0 && t.bdef(p).wall === !0 && t.bdef(p).hp >= i && (t.owner[p] === e || t.aliado(e, t.owner[p]));
  }, f = (g) => !t.blocked[g] && !d.has(g) && !h(g);
  let m = !1;
  for (let g = 0; g < 16 && c.length < s; g++) {
    const p = Ff(t, a, o + 6, f);
    if (!p) break;
    let v = D0(t, e, p, n, l, o, 12, f);
    if (!v && !m && (m = !0, v = Df(t, e, n, l, o, f, p)), v?.length || (v = D0(t, e, p, n, l, o + 3, 18, f)), !v?.length) break;
    const M = v.slice(0, s - c.length);
    for (const k of M)
      d.add(k), c.push(k);
    if (M.length < v.length) break;
  }
  return c;
}
function jf(t, e, a, o, s) {
  return [...e].sort((i, r) => (t.x[i] - a) ** 2 + (t.z[i] - o) ** 2 - ((t.x[r] - a) ** 2 + (t.z[r] - o) ** 2) || i - r).slice(0, s);
}
function zo(t, e, a, o) {
  const s = t.size, i = a % s * K + 128, r = Math.floor(a / s) * K + 128;
  return [...e].sort((n, l) => (t.x[n] - i) ** 2 + (t.z[n] - r) ** 2 - ((t.x[l] - i) ** 2 + (t.z[l] - r) ** 2) || n - l).slice(0, o);
}
function L0(t, e, a, o, s, i) {
  const r = he[Fe[a]];
  if (!t.canAfford(e, t.custoDe(e, a)) || !s.length) return -1;
  const n = t.size, l = o % n, c = (o - l) / n;
  for (const [d, h] of bs) {
    if (d * d + h * h > i * i) break;
    const f = l + d - (r.size >> 1), m = c + h - (r.size >> 1);
    if (!t.canPlace(e, a, f, m) || !kr(t, f, m, r.size)) continue;
    const [g] = zo(t, s.filter((p) => t.task[p] !== ft), m * n + f, 1);
    return g === void 0 ? -1 : (t.issue({ type: "build", player: e, ids: [g], key: a, tx: f, tz: m }), g);
  }
  return -1;
}
const Wn = [];
for (let t = -32; t <= 32; t++) for (let e = -32; e <= 32; e++) e * e + t * t <= 1024 && Wn.push([e, t]);
Wn.sort((t, e) => t[0] * t[0] + t[1] * t[1] - (e[0] * e[0] + e[1] * e[1]) || t[1] - e[1] || t[0] - e[0]);
function wr(t, e, a, o, s, i, r) {
  const n = he[Fe[a]];
  if (!t.canAfford(e, t.custoDe(e, a)) || !s.length) return -1;
  const l = t.x[o] >> 8, c = t.z[o] >> 8;
  for (const [d, h] of Wn) {
    const f = d * d + h * h;
    if (f < i * i) continue;
    if (f > r * r) break;
    const m = l + d - (n.size >> 1), g = c + h - (n.size >> 1);
    if (!t.canPlace(e, a, m, g) || !kr(t, m, g, n.size)) continue;
    const p = s.find((v) => t.task[v] !== ft && (t.carryRes[v] === Gs || t.task[v] === Ye)) ?? s.find((v) => t.task[v] !== ft) ?? s[0];
    return t.issue({ type: "build", player: e, ids: [p], key: a, tx: m, tz: g }), p;
  }
  return -1;
}
function _f(t, e, a, o, s, i, r) {
  const n = he[Fe[a]];
  if (!t.canAfford(e, t.custoDe(e, a)) || !s.length) return -1;
  const l = t.x[o] >> 8, c = t.z[o] >> 8;
  for (let d = i; d <= r; d++) for (let h = -d; h <= d; h++) for (let f = -d; f <= d; f++) {
    if (Math.max(Math.abs(f), Math.abs(h)) !== d) continue;
    const m = l + f - (n.size >> 1), g = c + h - (n.size >> 1);
    if (!t.canPlace(e, a, m, g) || !kr(t, m, g, n.size)) continue;
    const p = zo(t, s.filter((v) => t.task[v] !== ft), g * t.size + m, 3);
    return p.length ? (t.issue({ type: "build", player: e, ids: p, key: a, tx: m, tz: g }), p[0]) : -1;
  }
  return -1;
}
function Uc(t, e) {
  let a = -1, o = 1 / 0;
  for (let s = 0; s < t.players.length; s++)
    if (!(!t.marAte[s] || !t.hostile(e, s) || t.marAte[s] >= o)) {
      for (let i = 0; i < t.top; i++) if (t.isBuilding(i) && t.owner[i] === s && t.done[i] && t.bdef(i).maravilha) {
        a = i, o = t.marAte[s];
        break;
      }
    }
  return a;
}
function Gf(t, e, a) {
  const o = a.filter((d) => H[t.kind[d]].testudo);
  if (!o.length) return;
  const s = [], i = [], r = 9 * K, n = r * r, l = (2.5 * K) ** 2, c = [];
  for (let d = 0; d < t.top; d++) t.isBuilding(d) && t.done[d] && t.bdef(d).tower && t.owner[d] >= 0 && t.hostile(e, t.owner[d]) && c.push(t.x[d], t.z[d]);
  for (const d of o) {
    let h = !1, f = !1;
    if (t.state[d] === Mt) {
      for (let g = 0; g < c.length && !h; g += 2) (c[g] - t.x[d]) ** 2 + (c[g + 1] - t.z[d]) ** 2 <= n && (h = !0);
      t.near(t.x[d], t.z[d], 9, (g) => {
        if (!t.isUnit(g) || t.owner[g] < 0 || !t.hostile(e, t.owner[g])) return;
        const p = t.x[g] - t.x[d], v = t.z[g] - t.z[d], M = p * p + v * v;
        if (M > n) return;
        const k = H[t.kind[g]];
        k.proj && !k.siege ? h = !0 : M < l && k.cls !== "animal" && (f = !0);
      });
    }
    const m = h && !f ? 1 : 0;
    m !== t.testudo[d] && (m ? s : i).push(d);
  }
  s.length && t.issue({ type: "testudo", player: e, ids: s, on: !0 }), i.length && t.issue({ type: "testudo", player: e, ids: i, on: !1 });
}
function kr(t, e, a, o) {
  for (let s = a - 1; s <= a + o; s++) for (let i = e - 1; i <= e + o; i++) {
    const r = s * t.size + i, n = t.bAt[r] - 1;
    if (n >= 0 && !t.bdef(n).wall && !t.bdef(n).estrada) return !1;
  }
  return !0;
}
function Hf(t, e, a, o) {
  return pn(t, e, a, o, (s) => t.map.tree[s] > 0);
}
function pn(t, e, a, o, s) {
  if (!t.canAfford(e, t.custoDe(e, "depot")) || !o.length) return -1;
  const i = t.x[a] >> 8, r = t.z[a] >> 8, n = t.size;
  let l = bs;
  if (!bs.some(([c, d]) => {
    const h = i + c, f = r + d;
    return h >= 0 && f >= 0 && h < n && f < n && s(f * n + h);
  })) {
    let c = -1, d = 1 / 0;
    for (let h = 0; h < n * n; h += 2) if (s(h)) {
      const f = h % n, m = (h - f) / n, g = (f - i) ** 2 + (m - r) ** 2;
      g < d && (d = g, c = h);
    }
    if (c < 0) return -1;
    l = [[c % n - i, Math.floor(c / n) - r]];
  }
  for (const [c, d] of l) {
    const h = i + c, f = r + d;
    if (!(c * c + d * d < 36) && !(h < 2 || f < 2 || h >= n - 3 || f >= n - 3) && s(f * n + h))
      for (const [m, g] of [[2, 0], [-3, 0], [0, 2], [0, -3], [2, 2], [-3, -3], [2, -3], [-3, 2]]) {
        const p = h + m, v = f + g;
        if (t.canPlace(e, "depot", p, v) && kr(t, p, v, 2)) {
          const M = o.find((k) => t.task[k] !== ft) ?? o[0];
          return t.issue({ type: "build", player: e, ids: [M], key: "depot", tx: p, tz: v }), M;
        }
      }
  }
  return -1;
}
function qr(t, e, a, o, s) {
  const i = t.size, r = t.x[s] >> 8, n = t.z[s] >> 8;
  if (o === 0) {
    for (let k = 0; k < t.top; k++) if (t.isBuilding(k) && t.owner[k] === e && t.done[k] && t.bdef(k).key === "farm") {
      let x = !1;
      for (let A = 0; A < t.top; A++) if (t.isUnit(A) && t.task[A] === rt && t.tgt[A] === k && !t.tgtTile[A]) {
        x = !0;
        break;
      }
      if (!x)
        return t.issue({ type: "work", player: e, ids: [a], target: k }), !0;
    }
    let m = 0;
    for (let k = 0; k < t.top; k++) t.isUnit(k) && t.owner[k] === e && t.task[k] === rt && t.tgtTile[k] && t.resKind[t.tgt[k]] === Nt && m++;
    if (t.season !== 3 && m < 5) for (const [k, x] of bs) {
      if (k * k + x * x > 196) break;
      const A = r + k, z = (n + x) * i + A;
      if (z >= 0 && z < i * i && t.resKind[z] === Nt && t.resAmt[z] > 0)
        return t.issue({ type: "gather", player: e, ids: [a], k: z }), !0;
    }
    let g = -1, p = (25 * K) ** 2;
    for (let k = 0; k < t.top; k++) if (t.alive[k] && t.kind[k] === Ee && t.work[k] > 0) {
      let x = 0;
      for (let T = 0; T < t.top; T++) t.isUnit(T) && t.task[T] === rt && t.tgt[T] === k && !t.tgtTile[T] && x++;
      const A = t.x[k] - t.x[s], C = t.z[k] - t.z[s], z = A * A + C * C;
      x < 4 && z < p && (p = z, g = k);
    }
    if (g >= 0)
      return t.issue({ type: "work", player: e, ids: [a], target: g }), !0;
    let v = -1, M = (28 * K) ** 2;
    for (let k = 0; k < t.top; k++) if (t.isAnimal(k) && H[t.kind[k]].animal.food > 0 && H[t.kind[k]].key !== "aurochs" && H[t.kind[k]].key !== "hipopotamo") {
      const x = t.x[k] - t.x[s], A = t.z[k] - t.z[s], C = x * x + A * A;
      C < M && (M = C, v = k);
    }
    return v >= 0 ? (t.issue({ type: "attack", player: e, ids: [a], target: v }), !0) : !1;
  }
  if (o === 3 && t.players[e].era < 2 || o === 4 && t.players[e].era < Ve) return !1;
  const l = (m) => o === 1 ? t.map.tree[m] > 0 : o === 2 ? t.resKind[m] === ka : o === 4 ? t.resKind[m] === Lt : t.resKind[m] === Jt;
  let c = r, d = n;
  if (o === 1) {
    for (let m = 0; m < t.top; m++) if (t.isBuilding(m) && t.owner[m] === e && t.bdef(m).key === "depot") {
      c = t.x[m] >> 8, d = t.z[m] >> 8;
      break;
    }
  }
  for (const [m, g] of bs) {
    const p = c + m, v = d + g;
    if (p < 0 || v < 0 || p >= i || v >= i) continue;
    const M = v * i + p;
    if (l(M) && t.open(M))
      return t.issue({ type: "gather", player: e, ids: [a], k: M }), !0;
  }
  let h = -1, f = 1 / 0;
  for (let m = 0; m < i * i; m += 3) if (l(m) && t.open(m)) {
    const g = m % i, p = (m - g) / i, v = (g - c) ** 2 + (p - d) ** 2;
    v < f && (f = v, h = m);
  }
  return h >= 0 ? (t.issue({ type: "gather", player: e, ids: [a], k: h }), !0) : !1;
}
function Uf(t) {
  if (t.tick + 300 === t.barbNext && !t.barbWarned) {
    t.barbWarned = !0;
    const s = /* @__PURE__ */ new Set();
    for (let i = 0; i < t.top; i++) if (t.isBuilding(i) && t.owner[i] === Ot) {
      const r = j0(t, i);
      r >= 0 && !s.has(t.owner[r]) && (s.add(t.owner[r]), t.events.push({ t: "msg", player: t.owner[r], key: "raidSoon", x: t.x[i], z: t.z[i] }));
    }
  }
  if (t.tick !== t.barbNext) return;
  t.barbWarned = !1;
  const e = t.tick / ot, a = Math.max(...t.players.map((s) => s.era)), o = /* @__PURE__ */ new Set();
  for (let s = 0; s < t.top; s++) {
    if (!t.isBuilding(s) || t.owner[s] !== Ot) continue;
    const i = j0(t, s);
    if (i < 0 || o.has(t.owner[i])) continue;
    o.add(t.owner[i]);
    const r = t.players[t.owner[i]].era >= Ve, n = r ? "gaul" : "barbarian", l = r ? Math.min(7, 3 + Math.floor(e / 20)) : a >= 2 ? Math.min(7, 3 + Math.floor(e / 15)) : Math.min(5, 2 + Math.floor(e / 15)), c = [];
    for (let d = 0; d < l; d++) {
      const h = t.nearestFree((t.x[s] >> 8) + d % 3 - 1, (t.z[s] >> 8) + 3 + Math.floor(d / 3), Ot);
      h < 0 || c.push(t.spawnUnit(Ot, n, h % t.size + 0.5, Math.floor(h / t.size) + 0.5));
    }
    for (const d of c)
      t.task[d] = xs, t.amx[d] = t.x[i], t.amz[d] = t.z[i], t.rallyX[d] = t.x[i], t.rallyZ[d] = t.z[i];
    t.orderMove(c, t.x[i], t.z[i]);
  }
  t.barbNext = t.tick + (8 + t.rng.int(5)) * ot;
}
function j0(t, e) {
  let a = -1, o = 1 / 0;
  for (let s = 0; s < t.top; s++) if (t.isBuilding(s) && t.bdef(s).key === "center" && t.owner[s] >= 0 && t.owner[s] < t.players.length && !t.players[t.owner[s]].defeated) {
    const i = t.x[s] - t.x[e], r = t.z[s] - t.z[e], n = i * i + r * r;
    n < o && (o = n, a = s);
  }
  return a;
}
const be = 4096, Xe = 0, Mt = 1, Ye = 0, rt = 1, ft = 2, tt = 3, xs = 4, No = 5, Vf = 30, ba = 60, va = 0, Vc = 1, ai = 2, Bo = 0, Gs = 1, Yi = 2, Ji = 3, gs = 4, _0 = H.find((t) => t.aura)?.aura ?? { r: 0, atk: 0 }, ui = [1, -1, 0, 0, 1, 1, -1, -1], fi = [0, 0, 1, -1, 1, -1, 1, -1], G0 = [10, 10, 10, 10, 14, 14, 14, 14], Wc = 4294967295;
class Wf {
  constructor(e, a) {
    y(this, "dist");
    this.goal = e, this.dist = new Uint32Array(a).fill(Wc);
  }
}
const rs = [];
for (let t = -14; t <= 14; t++) for (let e = -14; e <= 14; e++) e * e + t * t <= 196 && rs.push([e, t]);
rs.sort((t, e) => t[0] * t[0] + t[1] * t[1] - (e[0] * e[0] + e[1] * e[1]) || t[1] - e[1] || t[0] - e[0]);
const bs = rs, H0 = /* @__PURE__ */ new Map();
function Kf(t) {
  let e = H0.get(t);
  if (e) return e;
  const a = [];
  for (let o = -t; o <= t; o++) for (let s = -t; s <= t; s++) s * s + o * o <= t * t + t && a.push(s, o);
  return e = new Int16Array(a), H0.set(t, e), e;
}
class Kn {
  constructor(e, a, o = {}) {
    y(this, "map");
    y(this, "size");
    y(this, "rng");
    y(this, "tick", 0);
    y(this, "difficulty", 1);
    y(this, "players", []);
    // entidades (estrutura de arrays)
    y(this, "alive", new Uint8Array(be));
    y(this, "kind", new Uint8Array(be));
    y(this, "owner", new Int8Array(be));
    y(this, "x", new Int32Array(be));
    y(this, "z", new Int32Array(be));
    y(this, "px", new Int32Array(be));
    y(this, "pz", new Int32Array(be));
    y(this, "hp", new Int16Array(be));
    y(this, "state", new Uint8Array(be));
    y(this, "stuck", new Uint8Array(be));
    y(this, "best", new Int32Array(be));
    y(this, "slotX", new Int32Array(be));
    y(this, "slotZ", new Int32Array(be));
    y(this, "task", new Uint8Array(be));
    y(this, "tgt", new Int32Array(be));
    y(this, "tgtTile", new Uint8Array(be));
    y(this, "phase", new Uint8Array(be));
    y(this, "carry", new Int16Array(be));
    y(this, "carryRes", new Uint8Array(be));
    y(this, "cd", new Uint16Array(be));
    y(this, "work", new Int32Array(be));
    y(this, "done", new Uint8Array(be));
    y(this, "sub", new Uint8Array(be));
    y(this, "aggro", new Int32Array(be));
    y(this, "tmr", new Int16Array(be));
    y(this, "herd", new Int16Array(be));
    y(this, "fast", new Uint8Array(be));
    y(this, "amx", new Int32Array(be));
    y(this, "amz", new Int32Array(be));
    y(this, "fails", new Uint8Array(be));
    y(this, "frac", new Int32Array(be));
    y(this, "rallyX", new Int32Array(be));
    y(this, "rallyZ", new Int32Array(be));
    y(this, "dropB", new Int32Array(be));
    y(this, "ignoreT", new Int32Array(be).fill(-1));
    y(this, "ignoreUntil", new Int32Array(be));
    // alvo inalcançável a ignorar por um tempo
    y(this, "foodMode", new Uint8Array(be));
    // coletor no modo Buscar comida (procura comida sozinho)
    /** muros (D35): o alvo a retomar depois de derrubar o bloco que fechava o caminho (-1: nenhum) */
    y(this, "alvo2", new Int32Array(be).fill(-1));
    /** fuga (D35): a tarefa de antes da fuga + 1 (+ 16 sem tarefa: volta ao lugar ou segue para onde ia) */
    y(this, "fugaDe", new Uint8Array(be));
    /** ordem firme (D36): até que tick a unidade segue a ordem de quem joga sem reagir ao que vê */
    y(this, "firme", new Int32Array(be));
    /** M4: 1 = o legionário está na formação tartaruga (leva um quarto do dano de tiros e anda devagar) */
    y(this, "testudo", new Uint8Array(be));
    /** muro marcado (D37): 1 = bloco desenhado que ainda não foi pago (é pago quando alguém começa a construí-lo) */
    y(this, "aPagar", new Uint8Array(be));
    /** quando cada tribo foi avisada de que falta material para o muro (só para o aviso na tela; não entra no jogo salvo) */
    y(this, "avisoMuro", []);
    /** D41: quando foi o último aviso "um muro inimigo fecha o caminho" para cada tribo (só a interface usa) */
    y(this, "avisoMuroInimigo", []);
    /** taxa dos materiais (D38): quanto cada tribo já obteve de comida, madeira, pedra e metal, e quanto já comeu (centésimos).
     *  Só para a interface: não entra no jogo salvo nem na conferência entre aparelhos */
    y(this, "obtido", []);
    y(this, "comido", []);
    /** fuga (D35): quando cada tribo foi avisada da última fuga (só para o aviso na tela; não entra no jogo salvo) */
    y(this, "avisoFuga", []);
    y(this, "queue", Array.from({ length: be }, () => []));
    y(this, "field", new Array(be).fill(null));
    y(this, "path", new Array(be).fill(null));
    y(this, "pathI", new Uint16Array(be));
    y(this, "top", 0);
    // mapa vivo
    y(this, "blocked");
    y(this, "bAt");
    // bAt = id da construção + 1 em cada tile. blocked: o fixo (sem os muros)
    /** muros (D35): dono + 1 do muro pronto em cada tile (0 = nenhum). O muro barra quem não é amigo do dono */
    y(this, "muroDono");
    /** estradas (M3, D39): 1 onde há estrada pronta. Quem anda em cima (qualquer um) vai 50% mais depressa */
    y(this, "estrada");
    /** o mapa de bloqueio de cada um: o fixo e os muros prontos de quem não é amigo (jogadores, bárbaros e bichos) */
    y(this, "bloq", []);
    y(this, "resKind");
    y(this, "resAmt");
    // recursos por tile (centésimos)
    y(this, "vis", []);
    y(this, "explored", []);
    y(this, "projectiles", []);
    // k, o: tipo e dono do alvo na hora do disparo
    y(this, "events", []);
    y(this, "ai", []);
    y(this, "barbNext", 0);
    y(this, "barbWarned", !1);
    y(this, "outcome", "playing");
    /** partida online (M6): o time de cada tribo; null = cada tribo é um time (o jogo solo e o jogo com um amigo) */
    y(this, "times", null);
    /** partida online (M6), depois do fim: o time que venceu (-1: nenhum time com gente) */
    y(this, "vencedor", -1);
    /** M4: o tick em que a maravilha (o Coliseu) de cada tribo dá a vitória (0: a tribo não tem o Coliseu pronto) */
    y(this, "marAte", []);
    /** M4: onde estão os centuriões de cada tribo neste passo ([x, z, x, z...]; para a força a mais de quem está perto) */
    y(this, "auras", []);
    /** estatísticas da partida (D43): o que cada tribo fez, para a tela do fim e as medalhas. Só contam; vão no jogo salvo */
    y(this, "est");
    /** regras do jogo (D34): normal ou beta. Escolhidas no começo e guardadas no jogo salvo */
    y(this, "regras");
    y(this, "pending", []);
    y(this, "seq", 0);
    /** jogo com amigo (anfitrião): recebe as ordens de fora aplicadas em cada passo, na ordem em que foram aplicadas */
    y(this, "onApplied", null);
    y(this, "hashHead");
    y(this, "hashNext", new Int32Array(be));
    y(this, "hs");
    y(this, "pushX", new Int32Array(be));
    y(this, "pushZ", new Int32Array(be));
    // A*
    y(this, "aStamp");
    y(this, "aG");
    y(this, "aFrom");
    y(this, "aClosed");
    y(this, "aId", 0);
    y(this, "aHeap");
    y(this, "lastPartial", !1);
    // o último caminho não chegou ao destino
    y(this, "flowCache", /* @__PURE__ */ new Map());
    y(this, "nodesTick", 0);
    y(this, "overBudget", !1);
    this.map = $c(e, a, o.mapa ?? _n, o.tipo === "nilo" ? "nilo" : "lacio"), this.size = this.map.size, this.rng = new kc(e), this.difficulty = o.difficulty ?? 1;
    const s = this.size * this.size;
    this.blocked = new Uint8Array(s), this.bAt = new Int16Array(s), this.resKind = new Uint8Array(s), this.resAmt = new Int32Array(s), this.muroDono = new Int8Array(s), this.estrada = new Uint8Array(s);
    for (let n = 0; n < s; n++) {
      const l = this.map.terrain[n];
      (ms(l) || this.map.tree[n]) && (this.blocked[n] = 1), this.map.tree[n] && (this.resAmt[n] = this.map.wood[n] * 100);
    }
    for (const n of this.map.res) {
      const l = n.z * this.size + n.x;
      this.resKind[l] = n.kind, this.resAmt[l] = n.amount * 100, this.blocked[l] = 1;
    }
    this.hs = this.size >> 1, this.hashHead = new Int32Array(this.hs * this.hs), this.aStamp = new Int32Array(s), this.aG = new Int32Array(s), this.aFrom = new Int32Array(s), this.aClosed = new Int32Array(s), this.aHeap = new Float64Array(s * 2), this.regras = xc(o.regras);
    const i = o.humans ?? 1, r = o.humanos;
    o.times && o.times.length === a && (this.times = o.times.slice()), this.map.starts.forEach((n, l) => {
      this.players.push({ id: l, color: jn[l], start: { x: n.x, z: n.z }, ai: r ? !r.includes(l) : l >= i, era: 0, res: { food: 2e4, wood: 15e3, stone: 5e3, metal: 0, coins: 0 }, aging: 0, agingB: -1, hunger: !1, defeated: !1, lastAlert: -9999, tech: 0, fundada: -1, civ: o.civs?.[l] === "egito" ? "egito" : "roma" }), this.vis.push(new Uint8Array(s)), this.explored.push(new Uint8Array(s)), this.spawnBuilding(l, "center", n.x - 2, n.z - 2, !0);
      for (let c = 0; c < (this.beta ? fu : 4); c++) this.spawnUnit(l, "villager", n.x - n.ux * 4 + (c - 1.5) * 1.1, n.z - n.uz * 4 + c % 2 * 0.8);
      this.beta || this.spawnUnit(l, "dog", n.x - n.ux * 3 - n.uz * 3, n.z - n.uz * 3 + n.ux * 3), this.ai.push({ next: 20 + l * 3, attackAt: 0, phase: 0, houseCd: 0 });
    }), this.est = Gn(this), this.marAte = this.players.map(() => 0), this.map.herds.forEach((n, l) => {
      for (const [c, d] of n.spots) {
        const h = this.spawnUnit(De, n.kind, c + 0.5, d + 0.5);
        this.herd[h] = l, this.tmr[h] = h * 7 % 60;
      }
    });
    for (const n of this.map.camps) this.spawnBuilding(Ot, "camp", n.x - 2, n.z - 2, !0);
    if (this.barbNext = 12 * ot, o.testUnits) {
      const n = this.map.starts[0];
      let l = 0;
      for (let c = 0; c < 40 && l < o.testUnits; c++) for (let d = 0; d < 20 && l < o.testUnits; d++) {
        const h = n.x - n.ux * 9 + (d - 10) * 0.9, f = n.z - n.uz * 9 - c * 0.9 * (n.uz >= 0 ? 1 : -1);
        this.blockedAt(Math.round(h * K), Math.round(f * K)) || (this.spawnUnit(0, "warrior", h, f), l++);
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
  open(e) {
    const a = this.size, o = e % a, s = (e - o) / a;
    for (let i = 0; i < 8; i++) {
      const r = o + ui[i], n = s + fi[i];
      if (r >= 0 && n >= 0 && r < a && n < a && !this.blocked[n * a + r]) return !0;
    }
    return !1;
  }
  // ── definições ──
  udef(e) {
    return H[this.kind[e]];
  }
  bdef(e) {
    return he[this.kind[e] - ve];
  }
  isUnit(e) {
    return this.alive[e] === 1 && this.kind[e] < Ee;
  }
  isBuilding(e) {
    return this.alive[e] === 1 && this.kind[e] >= ve;
  }
  isAnimal(e) {
    return this.isUnit(e) && this.owner[e] === De;
  }
  hostile(e, a) {
    if (e === a || e === De || a === De) return !1;
    const o = this.times;
    return !(o && e >= 0 && a >= 0 && e < o.length && a < o.length && o[e] === o[a]);
  }
  /** o time da tribo (no jogo solo, cada tribo é um time) */
  time(e) {
    return this.times?.[e] ?? e;
  }
  /** tribos diferentes do mesmo time (partida online, M6) */
  aliado(e, a) {
    return e !== a && e >= 0 && a >= 0 && e < this.players.length && a < this.players.length && this.time(e) === this.time(a);
  }
  /** o fim da partida para esta tribo: no M6, vence quem é do time vencedor; no solo, o que o evento diz */
  resultadoDe(e, a) {
    return a.vencedor === void 0 ? a.result : a.vencedor >= 0 && a.vencedor === this.time(e) ? "victory" : "defeat";
  }
  // ── pesquisas e números de cada unidade ──
  hasTech(e, a) {
    const o = this.players[e];
    return !!o && (o.tech & 1 << Vi[a]) !== 0;
  }
  /** a pesquisa já está na fila de alguma construção do jogador? */
  techQueued(e, a) {
    for (let o = 0; o < this.top; o++) if (this.isBuilding(o) && this.owner[o] === e && this.queue[o].includes(Gt + a)) return !0;
    return !1;
  }
  /** tropa de uma tribo (não coletor, bicho nem bárbaro) */
  soldier(e) {
    const a = H[this.kind[e]].cls;
    return a !== "villager" && a !== "animal" && this.owner[e] >= 0 && this.owner[e] < this.players.length;
  }
  /** ataque com as pesquisas (Bronze +1, Ferro +1) */
  atkOf(e) {
    const a = H[this.kind[e]];
    if (!this.soldier(e)) return a.atk;
    const o = this.owner[e];
    return this.aura(e) + a.atk + (this.hasTech(o, "bronze") ? 1 : 0) + (this.hasTech(o, "iron") ? 1 : 0);
  }
  /** M4: quantas unidades do tipo k a tribo tem, vivas e na fila de treino (o limite do centurião) */
  quantos(e, a) {
    let o = 0;
    for (let s = 0; s < this.top; s++)
      if (!(!this.alive[s] || this.owner[s] !== e)) {
        if (this.kind[s] === a) o++;
        else if (this.kind[s] >= ve)
          for (const i of this.queue[s]) i === a && o++;
      }
    return o;
  }
  /** M4: a tribo já tem a maravilha (pronta ou em obra)? */
  temMaravilha(e) {
    for (let a = 0; a < this.top; a++) if (this.isBuilding(a) && this.owner[a] === e && this.bdef(a).maravilha) return !0;
    return !1;
  }
  /** M4: a força a mais de quem está perto de um centurião da própria tribo (o centurião não conta; dois não somam) */
  aura(e) {
    const a = this.auras[this.owner[e]];
    if (!a || !a.length || H[this.kind[e]].aura) return 0;
    const o = _0.r * K;
    for (let s = 0; s < a.length; s += 2) {
      const i = this.x[e] - a[s], r = this.z[e] - a[s + 1];
      if (i * i + r * r <= o * o) return _0.atk;
    }
    return 0;
  }
  /** armadura com as pesquisas (Ferro +1) */
  armorOf(e) {
    return H[this.kind[e]].armor + (this.soldier(e) && this.hasTech(this.owner[e], "iron") ? 1 : 0);
  }
  /** quanto um coletor leva de cada vez (Roda: 15) */
  carryCap(e) {
    return ((this.beta ? mu[0] : iu) + (this.hasTech(this.owner[e], "wheel") ? 5 : 0)) * 100;
  }
  // regras beta: leva mais por viagem
  /** a feira: nos primeiros 30 s de cada estação (troca melhor no mercado) */
  get fair() {
    return this.tick >= 3 * ot && this.tick % (3 * ot) < su;
  }
  /** o festival romano deste mês para a tribo (D39): do Reino em diante, um por mês; antes disso, nenhum */
  festaDe(e) {
    const a = this.players[e];
    return a && a.era >= Ve && !a.defeated ? qi[this.month].ef : null;
  }
  /** a feira vale para a tribo: o dia de feira, ou o mês dos jogos (festival do mercado) */
  feiraDe(e) {
    return this.fair || this.festaDe(e) === "mercado";
  }
  // ── entidades ──
  alloc() {
    for (let e = 0; e < be; e++) if (!this.alive[e])
      return e >= this.top && (this.top = e + 1), e;
    throw new Error("entidades esgotadas");
  }
  reset(e) {
    this.state[e] = Xe, this.task[e] = Ye, this.tgt[e] = -1, this.tgtTile[e] = 0, this.phase[e] = 0, this.carry[e] = 0, this.cd[e] = 0, this.work[e] = 0, this.done[e] = 0, this.sub[e] = 0, this.aggro[e] = 0, this.tmr[e] = 0, this.herd[e] = -1, this.fast[e] = 0, this.fails[e] = 0, this.frac[e] = 0, this.field[e] = null, this.path[e] = null, this.queue[e] = [], this.rallyX[e] = -1, this.rallyZ[e] = -1, this.stuck[e] = 0, this.dropB[e] = -1, this.ignoreT[e] = -1, this.foodMode[e] = 0, this.alvo2[e] = -1, this.fugaDe[e] = 0, this.firme[e] = 0, this.aPagar[e] = 0, this.testudo[e] = 0;
  }
  spawnUnit(e, a, o, s) {
    const i = this.alloc();
    return this.reset(i), this.alive[i] = 1, this.kind[i] = ge[a], this.owner[i] = e, this.x[i] = this.px[i] = Math.round(o * K), this.z[i] = this.pz[i] = Math.round(s * K), this.hp[i] = H[ge[a]].hp, i;
  }
  spawnCarcass(e, a, o, s) {
    const i = this.alloc();
    return this.reset(i), this.alive[i] = 1, this.kind[i] = Ee, this.owner[i] = De, this.sub[i] = e, this.x[i] = this.px[i] = a, this.z[i] = this.pz[i] = o, this.work[i] = s * 100, this.hp[i] = 1, i;
  }
  /** (tx, tz) = canto do terreno ocupado */
  spawnBuilding(e, a, o, s, i) {
    const r = this.alloc();
    this.reset(r);
    const n = he[Fe[a]];
    this.alive[r] = 1, this.kind[r] = ve + Fe[a], this.owner[r] = e, this.x[r] = this.px[r] = o * K + n.size * 128, this.z[r] = this.pz[r] = s * K + n.size * 128, this.done[r] = i ? 1 : 0, this.hp[r] = i ? n.hp : Math.max(1, n.hp / 10 | 0);
    for (let l = 0; l < n.size; l++) for (let c = 0; c < n.size; c++) {
      const d = (s + l) * this.size + o + c;
      this.bAt[d] = r + 1, !n.walk && !n.wall && this.setBlocked(d, 1);
    }
    return !n.walk && !n.wall && this.tiraDeCima(o, s, n.size), i && n.wall && this.muroPronto(r), i && n.estrada && (this.estrada[s * this.size + o] = 1), this.events.push({ t: "placed", e: r }), r;
  }
  /** quem está em cima de uma construção nova (o retângulo tx, tz de lado s) vai para o tile livre mais perto. D41: uma
   *  casa posta onde os coletores estavam os prendia lá dentro para sempre (com o computador e com quem joga) */
  tiraDeCima(e, a, o) {
    for (let s = 0; s < this.top; s++) {
      if (!this.isUnit(s)) continue;
      const i = this.x[s] >> 8, r = this.z[s] >> 8;
      if (i < e || i >= e + o || r < a || r >= a + o) continue;
      const n = this.nearestFree(i, r, this.owner[s]);
      n < 0 || (this.x[s] = this.px[s] = n % this.size * K + 128, this.z[s] = this.pz[s] = Math.floor(n / this.size) * K + 128, this.path[s] = null, this.field[s] = null);
    }
  }
  footprint(e) {
    const a = this.bdef(e).size;
    return [(this.x[e] >> 8) - (a >> 1), (this.z[e] >> 8) - (a >> 1), a];
  }
  remove(e) {
    if (this.kind[e] >= ve) {
      const [a, o, s] = this.footprint(e), i = this.bdef(e).walk, r = this.bdef(e).wall;
      r && this.done[e] && this.muroFora(e), this.bdef(e).estrada && (this.estrada[o * this.size + a] = 0);
      for (let n = 0; n < s; n++) for (let l = 0; l < s; l++) {
        const c = (o + n) * this.size + a + l;
        this.bAt[c] = 0, !i && !r && this.setBlocked(c, 0);
      }
      this.events.push({ t: "gone", e });
    }
    this.alive[e] = 0, this.field[e] = null, this.path[e] = null, this.queue[e] = [];
  }
  /** bloqueado para quem é do dono o (sem o: só o fixo) */
  blockedAt(e, a, o) {
    const s = e >> 8, i = a >> 8;
    return s < 0 || i < 0 || s >= this.size || i >= this.size ? !0 : (o === void 0 ? this.blocked : this.bloqueioDe(o))[i * this.size + s] === 1;
  }
  // ── muros (D35): o muro pronto barra os inimigos (outras tribos, bárbaros e bichos); a própria tribo e os aliados passam ──
  /** quem é do dono o passa pelo muro de `dono`? */
  passaMuro(e, a) {
    return e === a || this.aliado(e, a);
  }
  iBloq(e) {
    const a = this.players.length;
    return e >= 0 && e < a ? e : e === Ot ? a : a + 1;
  }
  /** o mapa de bloqueio de quem é do dono o */
  bloqueioDe(e) {
    return this.bloq[this.iBloq(e)] ?? this.blocked;
  }
  /** refaz o mapa de cada um a partir do fixo e dos muros prontos (no começo e ao abrir um jogo salvo) */
  refazBloqueios() {
    const e = this.size * this.size;
    this.muroDono.fill(0);
    for (let a = 0; a < this.top; a++) this.isBuilding(a) && this.done[a] && this.bdef(a).wall && (this.muroDono[(this.z[a] >> 8) * this.size + (this.x[a] >> 8)] = this.owner[a] + 1);
    this.bloq = Array.from({ length: this.players.length + 2 }, () => this.blocked.slice());
    for (let a = 0; a < e; a++) this.muroDono[a] && this.refazTile(a);
    this.flowCache.clear(), this.estrada.fill(0);
    for (let a = 0; a < this.top; a++) this.isBuilding(a) && this.done[a] && this.bdef(a).estrada && (this.estrada[(this.z[a] >> 8) * this.size + (this.x[a] >> 8)] = 1);
  }
  /** o tile k em cada mapa: o fixo, ou um muro pronto de quem não é amigo */
  refazTile(e) {
    const a = this.muroDono[e] - 1, o = this.players.length;
    for (let s = 0; s < this.bloq.length; s++) this.bloq[s][e] = this.blocked[e] || a >= 0 && !this.passaMuro(s < o ? s : s === o ? Ot : De, a) ? 1 : 0;
  }
  /** o obstáculo fixo mudou num tile (árvore cortada, construção posta ou tirada) */
  setBlocked(e, a) {
    this.blocked[e] = a, this.bloq.length && this.refazTile(e);
  }
  /** o muro ficou pronto: passa a barrar quem não é amigo; quem não é amigo e está em cima sai para o lado */
  muroPronto(e) {
    const a = (this.z[e] >> 8) * this.size + (this.x[e] >> 8), o = this.owner[e];
    if (this.muroDono[a] = o + 1, !!this.bloq.length) {
      this.refazTile(a), this.flowCache.clear();
      for (let s = 0; s < this.top; s++) if (this.isUnit(s) && (this.z[s] >> 8) * this.size + (this.x[s] >> 8) === a && !this.passaMuro(this.owner[s], o)) {
        const i = this.nearestFree(this.x[s] >> 8, this.z[s] >> 8, this.owner[s]);
        if (i < 0) continue;
        this.x[s] = this.px[s] = i % this.size * K + 128, this.z[s] = this.pz[s] = Math.floor(i / this.size) * K + 128, this.path[s] = null, this.field[s] = null;
      }
    }
  }
  /** o muro caiu: o caminho abre para todos */
  muroFora(e) {
    const a = (this.z[e] >> 8) * this.size + (this.x[e] >> 8);
    this.muroDono[a] && (this.muroDono[a] = 0, this.bloq.length && (this.refazTile(a), this.flowCache.clear()));
  }
  /** o muro que o jogador constrói nesta era (D35): paliçada no Neolítico, muralha de pedra nos Metais, muralha de tufo a
   *  partir do Reino (M3) */
  muroDaEra(e) {
    return e >= Ve ? "tufa" : e >= 2 ? "wall" : e >= 1 ? "palisade" : null;
  }
  /** o muro de quem não é amigo que fecha o caminho de e até o retângulo (num caminho que ignora esses muros): o bloco a
   *  derrubar, ou -1 (não há caminho nem assim, ou o caminho não passa por muro) */
  muroNoCaminho(e, a, o, s, i) {
    const r = this.owner[e], n = this.size, l = (this.z[e] >> 8) * n + (this.x[e] >> 8), c = this.findPath(l, a, o, s, i, 12e3, this.blocked, !1);
    if (!c || this.lastPartial) return -1;
    const d = (f) => {
      const m = this.muroDono[f] - 1;
      return m >= 0 && !this.passaMuro(r, m) && this.bAt[f] ? this.bAt[f] - 1 : -1;
    };
    let h = l;
    for (const f of c) {
      let m = d(f);
      const g = h % n, p = (h - g) / n, v = f % n, M = (f - v) / n;
      if (m < 0 && g !== v && p !== M && (m = d(p * n + v), m < 0 && (m = d(M * n + g))), m >= 0) return m;
      h = f;
    }
    return -1;
  }
  canPlace(e, a, o, s) {
    const i = he[Fe[a]], r = this.size;
    if (o < 1 || s < 1 || o + i.size >= r - 1 || s + i.size >= r - 1) return !1;
    for (let n = 0; n < i.size; n++) for (let l = 0; l < i.size; l++) {
      const c = (s + n) * r + o + l, d = this.map.terrain[c];
      if (this.blocked[c] || this.bAt[c] || ms(d) || d === co || !this.explored[e][c]) return !1;
    }
    for (let n = 0; n < this.top; n++) if (this.isUnit(n)) {
      const l = this.x[n] >> 8, c = this.z[n] >> 8;
      if (l >= o && l < o + i.size && c >= s && c < s + i.size && this.state[n] === Xe && this.owner[n] !== e) return !1;
    }
    return !0;
  }
  // ── economia ──
  /** quanto o mercado b dá por 100 (a basílica paga melhor; na feira, ou no mês dos jogos, mais ainda) */
  troca(e, a) {
    const o = this.bdef(e).troca, s = this.feiraDe(a);
    return o ? s ? o.fair : o.get : s ? Co.fair : Co.get;
  }
  /** D46: o custo da construção para a tribo (o adobe do Egito: a casa e a muralha mais baratas) */
  custoDe(e, a) {
    const o = this.players[e], s = he[Fe[a]];
    return s ? qs(s, o?.civ ?? "roma", o?.era ?? 0) : {};
  }
  canAfford(e, a) {
    const o = this.players[e].res;
    return To.every((s) => o[s] >= (a[s] ?? 0) * 100);
  }
  pay(e, a) {
    const o = this.players[e].res;
    for (const s of To) o[s] -= (a[s] ?? 0) * 100;
  }
  refund(e, a) {
    const o = this.players[e].res;
    for (const s of To) o[s] += (a[s] ?? 0) * 100;
  }
  pop(e) {
    let a = 0;
    for (let o = 0; o < this.top; o++) this.isUnit(o) && this.owner[o] === e && (a += this.udef(o).pop);
    return a;
  }
  popCap(e) {
    const a = this.players[e].era;
    let o = 0;
    for (let s = 0; s < this.top; s++) this.isBuilding(s) && this.owner[s] === e && this.done[s] && this.bdef(s).pop && (o += this.vagas(this.bdef(s).key, a));
    return Math.min(this.limiteEra(a), o);
  }
  /** a população máxima da era (regras beta: 12 na primeira, 30 na última) */
  limiteEra(e) {
    return this.beta ? k0[Math.min(e, k0.length - 1)] : Zh[e];
  }
  /** quantas vagas a construção dá nesta era (o Centro e a casa; regras beta: 4 cada) */
  vagas(e, a) {
    const o = he[Fe[e]];
    return o?.pop ? this.beta ? o.pop[Math.min(a, o.pop.length - 1)] ? e === "center" ? cu : e === "aqueduct" ? hu : du : 0 : o.pop[Math.min(a, o.pop.length - 1)] : 0;
  }
  /** tipos de construção da era atual já prontos (requisito para avançar) */
  eraBuildingTypes(e) {
    const a = this.players[e].era, o = /* @__PURE__ */ new Set();
    for (let s = 0; s < this.top; s++) this.isBuilding(s) && this.owner[s] === e && this.done[s] && this.bdef(s).buildable && !this.bdef(s).wall && !this.bdef(s).estrada && this.bdef(s).era === a && o.add(this.bdef(s).key);
    return o.size;
  }
  // muros (D35) e estradas (M3) não contam
  // ── geometria ──
  /** distância (sub-tiles) da unidade até a borda do alvo (construção, tile ou unidade) */
  reach(e, a, o) {
    let s, i, r, n;
    if (o) {
      const d = a % this.size, h = (a - d) / this.size;
      s = d * K, i = h * K, r = s + K, n = i + K;
    } else if (this.kind[a] >= ve) {
      const [d, h, f] = this.footprint(a);
      s = d * K, i = h * K, r = s + f * K, n = i + f * K;
    } else {
      const d = this.x[a] - this.x[e], h = this.z[a] - this.z[e];
      return Math.max(0, La(d * d + h * h) - (this.kind[a] < Ee ? Math.round(H[this.kind[a]].radius * K) : 64));
    }
    const l = Math.max(s - this.x[e], 0, this.x[e] - r), c = Math.max(i - this.z[e], 0, this.z[e] - n);
    return La(l * l + c * c);
  }
  // ── caminho ──
  /** o tile livre mais perto (para quem é do dono o; sem o, só o fixo) */
  /** há muro de quem não é amigo de o na linha reta entre os dois pontos? (quem está do outro lado do muro não alcança) */
  /** há bloco de muro pronto (de qualquer dono) entre os dois pontos (contando o tile de cada ponta: quem está dentro dos
   *  troncos também não acerta)? O golpe de perto não passa pelos troncos nem pelas pedras (D35): quem luta de perto
   *  precisa estar do mesmo lado */
  muroNoMeio(e, a, o, s) {
    const i = this.size;
    let r = e >> 8, n = a >> 8;
    const l = o >> 8, c = s >> 8, d = (v) => this.muroDono[v] > 0, h = Math.abs(l - r), f = Math.abs(c - n), m = r < l ? 1 : -1, g = n < c ? 1 : -1;
    let p = h - f;
    for (let v = 0; v < 64; v++) {
      if (r < 0 || n < 0 || r >= i || n >= i) return !1;
      if (d(n * i + r)) return !0;
      if (r === l && n === c) return !1;
      const M = 2 * p;
      if (M > -f && M < h && (d(n * i + r + m) || d((n + g) * i + r))) return !0;
      M > -f && (p -= f, r += m), M < h && (p += h, n += g);
    }
    return !1;
  }
  muroNaLinha(e, a, o, s, i) {
    const r = this.size;
    let n = e >> 8, l = a >> 8;
    const c = o >> 8, d = s >> 8, h = (M) => {
      const k = this.muroDono[M] - 1;
      return k >= 0 && !this.passaMuro(i, k);
    }, f = Math.abs(c - n), m = Math.abs(d - l), g = n < c ? 1 : -1, p = l < d ? 1 : -1;
    let v = f - m;
    for (let M = 0; M < 64; M++) {
      if (n < 0 || l < 0 || n >= r || l >= r) return !1;
      if (h(l * r + n)) return !0;
      if (n === c && l === d) return !1;
      const k = 2 * v;
      if (k > -m && k < f && (h(l * r + n + g) || h((l + p) * r + n))) return !0;
      k > -m && (v -= m, n += g), k < f && (v += f, l += p);
    }
    return !1;
  }
  /** tem bloco de muro (de qualquer dono, pronto, em obra ou só marcado) no tile k? A tribo passa por ele, mas ninguém para
   *  em cima: sumiria dentro dos troncos (D35) */
  ehMuro(e) {
    const a = this.bAt[e] - 1;
    return a >= 0 && he[this.kind[a] - ve].wall === !0;
  }
  /** quem ficou parado em cima de um bloco de muro (o muro ficou pronto embaixo dele, ou foi empurrado) anda até o espaço
   *  livre mais perto, logo ao lado; a tarefa dele continua de lá (D35) */
  saiDoMuro() {
    const e = this.size;
    for (let a = 0; a < this.top; a++) {
      if (!this.alive[a] || this.kind[a] >= Ee || this.state[a] === Mt) continue;
      const o = this.x[a] >> 8, s = this.z[a] >> 8;
      if (o < 0 || s < 0 || o >= e || s >= e || !this.ehMuro(s * e + o)) continue;
      const i = this.bloqueioDe(this.owner[a]);
      let r = -1, n = 1 / 0;
      for (let l = 1; l <= 3 && r < 0; l++) for (let c = -l; c <= l; c++) for (let d = -l; d <= l; d++) {
        if (Math.max(Math.abs(d), Math.abs(c)) !== l) continue;
        const h = o + d, f = s + c;
        if (h < 0 || f < 0 || h >= e || f >= e) continue;
        const m = f * e + h;
        if (i[m] || this.bAt[m]) continue;
        const g = h * K + 128 - this.x[a], p = f * K + 128 - this.z[a], v = g * g + p * p;
        v < n && (n = v, r = m);
      }
      r >= 0 && this.goPoint(a, r % e * K + 128, Math.floor(r / e) * K + 128);
    }
  }
  nearestFree(e, a, o) {
    const s = o === void 0 ? this.blocked : this.bloqueioDe(o);
    for (const [i, r] of rs) {
      const n = e + i, l = a + r;
      if (n >= 0 && l >= 0 && n < this.size && l < this.size && !s[l * this.size + n] && !this.ehMuro(l * this.size + n)) return l * this.size + n;
    }
    return -1;
  }
  /** A* até qualquer tile do retângulo [gx0..gx1]×[gz0..gz1]; devolve a lista de tiles (sem o inicial) ou null */
  findPath(e, a, o, s, i, r = 16e3, n = this.blocked, l = !0) {
    const c = this.size, d = ++this.aId, h = this.aG, f = this.aFrom, m = this.aStamp, g = this.aClosed, p = this.aHeap;
    this.lastPartial = !1;
    const v = (S, I) => {
      const G = Math.max(a - S, 0, S - s), j = Math.max(o - I, 0, I - i);
      return 15 * Math.max(G, j) + 6 * Math.min(G, j);
    }, M = e % c, k = (e - M) / c;
    if (M >= a && M <= s && k >= o && k <= i) return [];
    let x = 0;
    const A = (S) => {
      let I = x++;
      for (p[I] = S; I > 0; ) {
        const G = I - 1 >> 1;
        if (p[G] <= p[I]) break;
        const j = p[G];
        p[G] = p[I], p[I] = j, I = G;
      }
    }, C = () => {
      const S = p[0];
      p[0] = p[--x];
      let I = 0;
      for (; ; ) {
        const G = I * 2 + 1, j = G + 1;
        let _ = I;
        if (G < x && p[G] < p[_] && (_ = G), j < x && p[j] < p[_] && (_ = j), _ === I) break;
        const W = p[_];
        p[_] = p[I], p[I] = W, I = _;
      }
      return S;
    };
    m[e] = d, h[e] = 0, f[e] = -1, A(v(M, k) * 65536 + e);
    let z = e, T = v(M, k), P = -1, R = 0;
    if (this.nodesTick > 6e4)
      return this.overBudget = !0, this.lastPartial = !0, null;
    for (; x > 0 && R < r; ) {
      const S = C(), I = S % 65536;
      if (g[I] === d) continue;
      g[I] = d, R++;
      const G = I % c, j = (I - G) / c, _ = v(G, j), W = this.ehMuro(I);
      if (_ === 0 && !W) {
        P = I;
        break;
      }
      _ < T && !W && (T = _, z = I);
      for (let V = 0; V < 8; V++) {
        const Y = G + ui[V], ce = j + fi[V];
        if (Y < 0 || ce < 0 || Y >= c || ce >= c) continue;
        const $e = ce * c + Y;
        if (n[$e] || g[$e] === d || V >= 4 && (n[j * c + Y] || n[ce * c + G])) continue;
        const Le = h[I] + G0[V];
        (m[$e] !== d || Le < h[$e]) && (m[$e] = d, h[$e] = Le, f[$e] = I, A((Le + v(Y, ce)) * 65536 + $e));
      }
    }
    this.lastPartial = P < 0, this.nodesTick += R;
    const N = P >= 0 ? P : z;
    if (N === e) return P >= 0 ? [] : null;
    const O = [];
    for (let S = N; S !== e && S >= 0; S = f[S]) O.push(S);
    if (O.reverse(), !l) return O;
    const L = [];
    let B = e;
    for (let S = 0; S < O.length; ) {
      let I = Math.min(O.length - 1, S + 12);
      for (; I > S && !this.clear(B, O[I], n); ) I--;
      L.push(O[I]), B = O[I], S = I + 1;
    }
    return L;
  }
  clear(e, a, o) {
    const s = this.size;
    let i = e % s, r = (e - i) / s;
    const n = a % s, l = (a - n) / s, c = Math.abs(n - i), d = Math.abs(l - r), h = i < n ? 1 : -1, f = r < l ? 1 : -1;
    let m = c - d;
    for (let g = 0; g < 64; g++) {
      if (o[r * s + i]) return !1;
      if (i === n && r === l) return !0;
      const p = 2 * m;
      if (p > -d && p < c && (o[r * s + i + h] || o[(r + f) * s + i]))
        return !1;
      p > -d && (m -= d, i += h), p < c && (m += c, r += f);
    }
    return !1;
  }
  /** manda uma unidade até perto de um retângulo de tiles (alvo) ou de um ponto */
  goTo(e, a, o, s, i, r, n, l = 16e3) {
    const c = (this.z[e] >> 8) * this.size + (this.x[e] >> 8), d = this.size, h = this.bloqueioDe(this.owner[e]);
    let f = !1;
    for (let M = Math.max(0, o); M <= Math.min(d - 1, i) && !f; M++) for (let k = Math.max(0, a); k <= Math.min(d - 1, s); k++) if (!h[M * d + k]) {
      f = !0;
      break;
    }
    if (!f)
      return this.lastPartial = !0, this.state[e] = Xe, !1;
    const m = this.findPath(c, a, o, s, i, l, h);
    if (this.field[e] = null, !m)
      return this.state[e] = Xe, !1;
    this.path[e] = m, this.pathI[e] = 0;
    const g = m.length ? m[m.length - 1] : c, p = g % this.size, v = (g - p) / this.size;
    return this.slotX[e] = r ?? p * K + 128, this.slotZ[e] = n ?? v * K + 128, this.state[e] = Mt, this.stuck[e] = 0, this.best[e] = 2147483647, !0;
  }
  /** campo de fluxo completo até um tile, guardado e reaproveitado por 1 minuto (destinos longe) */
  flowTo(e, a) {
    const o = e * 8 + this.iBloq(a), s = this.flowCache.get(o);
    if (s && this.tick - s.t < 600) return s.f;
    const i = this.buildFlow(e, [], a);
    if (this.flowCache.set(o, { f: i, t: this.tick }), this.flowCache.size > 12) {
      let r = -1, n = 1 / 0;
      for (const [l, c] of this.flowCache) c.t < n && (n = c.t, r = l);
      this.flowCache.delete(r);
    }
    return i;
  }
  /** vai longe seguindo o campo de fluxo (sem A*) */
  goFar(e, a, o) {
    const s = this.nearestFree(Math.min(this.size - 1, Math.max(0, a >> 8)), Math.min(this.size - 1, Math.max(0, o >> 8)), this.owner[e]);
    if (s < 0) return !1;
    const i = this.flowTo(s, this.owner[e]);
    if (i.dist[(this.z[e] >> 8) * this.size + (this.x[e] >> 8)] === Wc) {
      const r = s % this.size, n = (s - r) / this.size;
      return this.goTo(e, r, n, r, n, void 0, void 0, 4e3);
    }
    return this.field[e] = i, this.path[e] = null, this.lastPartial = !1, this.slotX[e] = s % this.size * K + 128, this.slotZ[e] = Math.floor(s / this.size) * K + 128, this.state[e] = Mt, this.stuck[e] = 0, this.best[e] = 2147483647, !0;
  }
  far(e, a, o) {
    const s = a - this.x[e], i = o - this.z[e];
    return s * s + i * i > (22 * K) ** 2;
  }
  goNear(e, a, o) {
    if (!o && this.far(e, this.x[a], this.z[a])) return this.goFar(e, this.x[a], this.z[a]);
    if (o) {
      const r = a % this.size, n = (a - r) / this.size;
      return this.goTo(e, r - 1, n - 1, r + 1, n + 1, void 0, void 0, 6e3);
    }
    if (this.kind[a] >= ve) {
      const [r, n, l] = this.footprint(a);
      if (this.bdef(a).walk) {
        const c = l >> 1;
        return this.goTo(e, r + c, n + c, r + c, n + c, this.x[a], this.z[a], 8e3);
      }
      return this.goTo(e, r - 1, n - 1, r + l, n + l, void 0, void 0, 8e3);
    }
    const s = this.x[a] >> 8, i = this.z[a] >> 8;
    return this.goTo(e, s - 1, i - 1, s + 1, i + 1, this.x[a], this.z[a], 3e3);
  }
  goPoint(e, a, o) {
    if (this.far(e, a, o)) {
      this.goFar(e, a, o);
      return;
    }
    const s = this.owner[e], i = this.nearestFree(Math.min(this.size - 1, Math.max(0, a >> 8)), Math.min(this.size - 1, Math.max(0, o >> 8)), s);
    if (i < 0) return;
    const r = i % this.size, n = (i - r) / this.size, l = !this.bloqueioDe(s)[(o >> 8) * this.size + (a >> 8)];
    this.goTo(e, r, n, r, n, l ? a : r * K + 128, l ? o : n * K + 128);
  }
  // ── comandos ──
  /** ordem para o próximo passo. ext: veio de fora da simulação (quem joga, ou o amigo pela rede); as da IA não */
  issue(e, a = !1) {
    this.pending.push({ ...e, ..."ids" in e ? { ids: e.ids.slice() } : {}, at: this.tick + 1, seq: this.seq++, ext: a ? 1 : 0 });
  }
  /** jogo com amigo (convidado): a ordem de fora que o anfitrião aplicou no passo `at` (chegam na ordem em que ele aplicou) */
  schedule(e, a) {
    this.pending.push({ ...e, ..."ids" in e ? { ids: e.ids.slice() } : {}, at: a, seq: this.seq++, ext: 1 });
  }
  /** as ordens de fora que ainda não foram aplicadas (quando o anfitrião recarrega o jogo para o amigo entrar) */
  takePendingExt() {
    const e = this.pending.filter((a) => a.ext);
    return this.pending = this.pending.filter((a) => !a.ext), e.map(({ at: a, seq: o, ext: s, ...i }) => i);
  }
  own(e) {
    return e.ids.filter((a) => this.isUnit(a) && this.owner[a] === e.player);
  }
  apply(e) {
    const a = this.players[e.player];
    if (!(!a || a.defeated)) {
      if ("ids" in e) {
        const o = e.ext === 1;
        for (const s of e.ids) this.isUnit(s) && this.owner[s] === e.player && (this.alvo2[s] = -1, o && (this.firme[s] = this.tick + Vf));
      }
      switch (e.type) {
        case "move":
        case "amove": {
          const o = this.own(e);
          for (const s of o)
            this.task[s] = e.type === "amove" ? xs : Ye, this.amx[s] = e.x, this.amz[s] = e.z, this.rallyX[s] = e.type === "amove" ? e.x : -1, this.rallyZ[s] = e.type === "amove" ? e.z : -1, this.tgt[s] = -1, this.aggro[s] = 0, this.fails[s] = 0;
          this.orderMove(o, e.x, e.z);
          break;
        }
        case "stop":
          for (const o of this.own(e))
            this.task[o] = Ye, this.state[o] = Xe, this.path[o] = null, this.field[o] = null, this.foodMode[o] = 0;
          break;
        case "food":
          for (const o of this.own(e)) this.kind[o] === ge.villager && (this.foodMode[o] = e.on ? 2 : 0);
          break;
        case "testudo":
          for (const o of this.own(e)) H[this.kind[o]].testudo && (this.testudo[o] = e.on ? 1 : 0);
          break;
        // M4: só quem tem a tartaruga (o legionário)
        case "disband": {
          const o = this.own(e);
          if (!o.length) return;
          for (const s of o)
            this.events.push({ t: "death", x: this.x[s], z: this.z[s], kind: this.kind[s], owner: this.owner[s] }), this.remove(s);
          Su(this, e.player, o.length), this.events.push({ t: "msg", player: e.player, key: "dispensadas." + o.length });
          break;
        }
        // 2 = acabou de ligar: as regras escolhem a comida já no próximo passo
        case "gather": {
          if (e.k < 0 || e.k >= this.size * this.size || !this.map.tree[e.k] && !this.resKind[e.k] || this.resKind[e.k] === Jt && a.era < 2 || this.resKind[e.k] === Lt && a.era < Ve) return;
          const o = this.resKind[e.k] === Nt;
          for (const s of this.own(e)) this.kind[s] === ge.villager && (this.task[s] = rt, this.tgt[s] = e.k, this.tgtTile[s] = 1, this.phase[s] = va, this.fails[s] = 0, o || (this.foodMode[s] = 0), this.goNear(s, e.k, !0));
          break;
        }
        case "work":
        case "attack": {
          const o = e.target;
          if (!this.alive[o]) return;
          for (const s of this.own(e)) {
            const i = this.kind[s] === ge.villager;
            if (this.kind[o] >= ve && this.owner[o] === e.player) {
              if (!i) continue;
              this.done[o] ? this.bdef(o).key === "farm" ? (this.task[s] = rt, this.tgt[s] = o, this.tgtTile[s] = 0, this.phase[s] = va, this.goNear(s, o, !1)) : this.bdef(o).drop && this.carry[s] > 0 && (this.task[s] = rt, this.phase[s] = ai, this.tgt[s] = -1, this.goNear(s, o, !1)) : (this.task[s] = ft, this.tgt[s] = o, this.tgtTile[s] = 0, this.goNear(s, o, !1));
              continue;
            }
            if (this.kind[o] === Ee) {
              i && (this.task[s] = rt, this.tgt[s] = o, this.tgtTile[s] = 0, this.phase[s] = va, this.goNear(s, o, !1));
              continue;
            }
            H[this.kind[s]].siege && this.kind[o] < ve || (this.owner[o] === De || this.hostile(e.player, this.owner[o])) && (this.task[s] = tt, this.tgt[s] = o, this.tgtTile[s] = 0, this.goNear(s, o, !1));
          }
          break;
        }
        case "build": {
          const o = this.own(e).filter((n) => this.kind[n] === ge.villager), s = he[Fe[e.key]];
          if (!o.length || !s?.buildable || s.era > a.era) return;
          const i = qs(s, a.civ, a.era);
          if (!this.canAfford(e.player, i) || !this.canPlace(e.player, e.key, e.tx, e.tz) || s.maravilha && this.temMaravilha(e.player)) return;
          this.pay(e.player, i);
          const r = this.spawnBuilding(e.player, e.key, e.tx, e.tz, !1);
          for (const n of o)
            this.task[n] = ft, this.tgt[n] = r, this.tgtTile[n] = 0, this.goNear(n, r, !1);
          break;
        }
        case "train": {
          const o = e.building;
          if (!this.isBuilding(o) || this.owner[o] !== e.player || !this.done[o] || !Ln(this.bdef(o), a.era, a.civ).includes(e.key) || this.queue[o].length >= 5) return;
          const i = H[ge[e.key]];
          if (!this.canAfford(e.player, i.cost) || i.max && this.quantos(e.player, ge[e.key]) >= i.max) return;
          this.pay(e.player, i.cost), this.queue[o].push(ge[e.key]);
          break;
        }
        case "cancel": {
          const o = e.building;
          if (!this.isBuilding(o) || this.owner[o] !== e.player || !this.queue[o].length) return;
          const s = this.queue[o].pop();
          this.refund(e.player, s >= Gt ? Ga[s - Gt].cost : H[s].cost), this.queue[o].length || (this.work[o] = 0);
          break;
        }
        case "ageup": {
          const o = e.building, s = ha[a.era];
          if (!s || a.era >= Dn || a.aging || !this.isBuilding(o) || this.owner[o] !== e.player || this.bdef(o).key !== "center" || this.eraBuildingTypes(e.player) < 2 || !this.canAfford(e.player, s.cost)) return;
          this.pay(e.player, s.cost), a.aging = s.time * 10, a.agingB = o;
          break;
        }
        case "rally":
          this.isBuilding(e.building) && this.owner[e.building] === e.player && (this.rallyX[e.building] = e.x, this.rallyZ[e.building] = e.z);
          break;
        case "research": {
          const o = e.building, s = Vi[e.key], i = Ga[s];
          if (!i || !this.isBuilding(o) || this.owner[o] !== e.player || !this.done[o] || !(this.bdef(o).research ?? []).includes(e.key) || a.era < 2 || this.hasTech(e.player, e.key) || this.techQueued(e.player, s) || i.needs && !this.hasTech(e.player, i.needs) || this.queue[o].length >= 5 || !this.canAfford(e.player, i.cost)) return;
          this.pay(e.player, i.cost), this.queue[o].push(Gt + s);
          break;
        }
        case "trade": {
          const o = e.building;
          if (!this.isBuilding(o) || this.owner[o] !== e.player || !this.done[o] || !this.bdef(o).market || e.give === e.get || !Oo.includes(e.give) || !Oo.includes(e.get) || (e.give === "coins" || e.get === "coins") && a.era < Ve || a.res[e.give] < Co.give * 100) return;
          a.res[e.give] -= Co.give * 100, a.res[e.get] += this.troca(o, e.player) * 100;
          break;
        }
        case "ia":
          a.ai = !0;
          break;
        // M6: o computador assume (a IA continua de onde a tribo estava)
        case "road": {
          const o = he[Fe.road], s = this.own(e).filter((r) => this.kind[r] === ge.villager);
          if (o.era > a.era || !s.length || !this.canAfford(e.player, qs(o, a.civ, a.era))) return;
          const i = [];
          for (const r of e.tiles.slice(0, ba)) {
            const n = r % this.size, l = (r - n) / this.size;
            if (r < 0 || r >= this.size * this.size || !this.canPlace(e.player, "road", n, l)) continue;
            const c = this.spawnBuilding(e.player, "road", n, l, !1);
            this.aPagar[c] = 1, i.push(c);
          }
          if (!i.length) return;
          for (const r of s)
            this.task[r] = ft, this.tgt[r] = i[0], this.tgtTile[r] = 0, this.goNear(r, i[0], !1);
          break;
        }
        case "wall": {
          const o = this.muroDaEra(a.era), s = this.own(e).filter((n) => this.kind[n] === ge.villager);
          if (!o || !s.length) return;
          const i = he[Fe[o]], r = [];
          if (!this.canAfford(e.player, qs(i, a.civ, a.era))) return;
          for (const n of e.tiles.slice(0, ba)) {
            const l = n % this.size, c = (n - l) / this.size;
            if (n < 0 || n >= this.size * this.size || !this.canPlace(e.player, o, l, c)) continue;
            const d = this.spawnBuilding(e.player, o, l, c, !1);
            this.aPagar[d] = 1, r.push(d);
          }
          if (!r.length) return;
          for (const n of s)
            this.task[n] = ft, this.tgt[n] = r[0], this.tgtTile[n] = 0, this.goNear(n, r[0], !1);
          break;
        }
      }
    }
  }
  orderMove(e, a, o) {
    if (!e.length) return;
    const s = this.owner[e[0]], i = this.bloqueioDe(s), r = this.size, n = this.nearestFree(Math.min(r - 1, Math.max(0, a >> 8)), Math.min(r - 1, Math.max(0, o >> 8)), s);
    if (n < 0) return;
    if (e.length === 1) {
      this.goPoint(e[0], a, o);
      return;
    }
    const l = i[(o >> 8) * r + (a >> 8)], c = l ? n % r * K + 128 : a, d = l ? Math.floor(n / r) * K + 128 : o;
    e.sort((m, g) => {
      const p = (this.x[m] - c) ** 2 + (this.z[m] - d) ** 2, v = (this.x[g] - c) ** 2 + (this.z[g] - d) ** 2;
      return p - v || m - g;
    });
    const h = this.buildFlow(n, e, s);
    let f = 0;
    for (const m of e) {
      let g = c, p = d;
      for (; f < rs.length; ) {
        const [v, M] = rs[f++], k = c + v * 218, x = d + M * 218;
        if (!this.blockedAt(k, x, s) && !this.ehMuro((x >> 8) * r + (k >> 8))) {
          g = k, p = x;
          break;
        }
      }
      this.slotX[m] = g, this.slotZ[m] = p, this.state[m] = Mt, this.field[m] = h, this.path[m] = null, this.stuck[m] = 0, this.best[m] = 2147483647;
    }
  }
  buildFlow(e, a, o) {
    const s = this.size, i = s * s, r = new Wf(e, i), n = r.dist, l = this.bloqueioDe(o), c = /* @__PURE__ */ new Set();
    for (const p of a) c.add((this.z[p] >> 8) * s + (this.x[p] >> 8));
    const d = this.aHeap;
    let h = 0;
    const f = (p) => {
      let v = h++;
      for (d[v] = p; v > 0; ) {
        const M = v - 1 >> 1;
        if (d[M] <= d[v]) break;
        const k = d[M];
        d[M] = d[v], d[v] = k, v = M;
      }
    }, m = () => {
      const p = d[0];
      d[0] = d[--h];
      let v = 0;
      for (; ; ) {
        const M = v * 2 + 1, k = M + 1;
        let x = v;
        if (M < h && d[M] < d[x] && (x = M), k < h && d[k] < d[x] && (x = k), x === v) break;
        const A = d[x];
        d[x] = d[v], d[v] = A, v = x;
      }
      return p;
    };
    n[e] = 0, f(e);
    let g = a.length ? c.size : -1;
    for (; h > 0; ) {
      const p = m(), v = p % 65536, M = (p - v) / 65536;
      if (M > n[v]) continue;
      if (g > 0 && c.has(v) && (c.delete(v), --g <= 0 && M > 400))
        break;
      const k = v % s, x = (v - k) / s;
      for (let A = 0; A < 8; A++) {
        const C = k + ui[A], z = x + fi[A];
        if (C < 0 || z < 0 || C >= s || z >= s) continue;
        const T = z * s + C;
        if (l[T] || A >= 4 && (l[x * s + C] || l[z * s + k])) continue;
        const P = M + G0[A];
        P < n[T] && (n[T] = P, f(P * 65536 + T));
      }
    }
    return r;
  }
  // ── passo ──
  step() {
    if (this.outcome !== "playing" && this.players.every((e) => !e.ai || e.defeated), this.px.set(this.x), this.pz.set(this.z), this.nodesTick = 0, this.overBudget = !1, this.pending.length) {
      const e = this.pending.filter((a) => a.at <= this.tick).sort((a, o) => o.ext - a.ext || a.seq - o.seq);
      this.pending = this.pending.filter((a) => a.at > this.tick);
      for (const a of e) this.apply(a);
      if (this.onApplied) {
        const a = e.filter((o) => o.ext);
        a.length && this.onApplied(this.tick, a);
      }
    }
    this.buildHash(), Sf(this), wu(this), this.saiDoMuro(), this.moveUnits(), this.separate(), this.tick % 2 === 0 && this.updateFog(), this.tick++;
  }
  speedOf(e) {
    const a = H[this.kind[e]], o = Math.round((this.fast[e] && a.animal ? a.animal.run : a.speed) * K / 10);
    return this.testudo[e] ? Math.round(o * 55 / 100) : o;
  }
  // M4: a tartaruga anda devagar
  moveUnits() {
    const e = this.size;
    for (let a = 0; a < this.top; a++) {
      if (!this.alive[a] || this.state[a] !== Mt || this.kind[a] >= Ee) continue;
      const o = this.x[a], s = this.z[a], i = this.owner[a], r = this.bloqueioDe(i);
      let n = this.speedOf(a);
      this.estrada[(s >> 8) * e + (o >> 8)] && (n += n >> 1);
      let l = this.slotX[a], c = this.slotZ[a];
      const d = this.path[a];
      if (d && this.pathI[a] < d.length) {
        const z = d[this.pathI[a]], T = z % e * K + 128, P = Math.floor(z / e) * K + 128;
        Math.abs(T - o) + Math.abs(P - s) < 110 && this.pathI[a] < d.length - 1 && this.pathI[a]++, (this.pathI[a] < d.length - 1 || Math.abs(T - o) + Math.abs(P - s) >= 110) && (l = T, c = P), this.pathI[a] === d.length - 1 && Math.abs(T - o) + Math.abs(P - s) < 110 && (this.path[a] = null, l = this.slotX[a], c = this.slotZ[a]);
      }
      const h = this.slotX[a] - o, f = this.slotZ[a] - s, m = h * h + f * f;
      if (!this.path[a] && m <= n * n) {
        this.x[a] = this.slotX[a], this.z[a] = this.slotZ[a], this.state[a] = Xe, this.field[a] = null;
        continue;
      }
      const g = this.field[a];
      if (g && !this.path[a] && m > 640 * 640) {
        const z = o >> 8, T = s >> 8, P = T * e + z;
        let R = g.dist[P], N = -1, O = -1;
        for (let L = 0; L < 8; L++) {
          const B = z + ui[L], S = T + fi[L];
          if (B < 0 || S < 0 || B >= e || S >= e) continue;
          const I = S * e + B;
          r[I] || L >= 4 && (r[T * e + B] || r[S * e + z]) || g.dist[I] < R && (R = g.dist[I], N = B, O = S);
        }
        N >= 0 && (l = N * K + 128, c = O * K + 128);
      }
      const p = l - o, v = c - s, M = La(p * p + v * v);
      if (M === 0) {
        this.state[a] = Xe;
        continue;
      }
      const k = Math.min(n, M);
      let x = o + ra(p * k, M), A = s + ra(v * k, M);
      (this.blockedAt(x, A, i) || this.quina(o, s, x, A, i)) && (this.blockedAt(x, s, i) ? this.blockedAt(o, A, i) ? (x = o, A = s) : x = o : A = s), this.x[a] = x, this.z[a] = A;
      const C = Math.abs(h) + Math.abs(f);
      C + 24 < this.best[a] ? (this.best[a] = C, this.stuck[a] = 0) : this.stuck[a] = Math.min(255, this.stuck[a] + 1), (this.stuck[a] > 30 || this.stuck[a] > 10 && C < 3 * K && !this.path[a]) && (this.state[a] = Xe, this.field[a] = null, this.path[a] = null);
    }
  }
  buildHash() {
    const e = this.hs, a = this.hashHead, o = this.hashNext;
    a.fill(-1);
    for (let s = 0; s < this.top; s++) {
      if (!this.alive[s] || this.kind[s] >= Ee) continue;
      const i = Math.min(e - 1, Math.max(0, this.z[s] >> 9)) * e + Math.min(e - 1, Math.max(0, this.x[s] >> 9));
      o[s] = a[i], a[i] = s;
    }
  }
  /** chama fn para cada unidade a até r tiles de (x, z) (usa a grade do tick) */
  near(e, a, o, s) {
    const i = this.hs, r = Math.max(0, (e >> 9) - Math.ceil(o / 2)), n = Math.min(i - 1, (e >> 9) + Math.ceil(o / 2)), l = Math.max(0, (a >> 9) - Math.ceil(o / 2)), c = Math.min(i - 1, (a >> 9) + Math.ceil(o / 2)), d = o * K * (o * K);
    for (let h = l; h <= c; h++) for (let f = r; f <= n; f++) for (let m = this.hashHead[h * i + f]; m !== -1; m = this.hashNext[m]) {
      const g = this.x[m] - e, p = this.z[m] - a;
      g * g + p * p <= d && this.alive[m] && s(m);
    }
  }
  separate() {
    const e = this.hs, a = this.hashHead, o = this.hashNext;
    this.buildHash();
    for (let s = 0; s < this.top; s++)
      this.pushX[s] = 0, this.pushZ[s] = 0;
    for (let s = 0; s < this.top; s++) {
      if (!this.isUnit(s)) continue;
      const i = Math.round(H[this.kind[s]].radius * K), r = this.x[s] >> 9, n = this.z[s] >> 9;
      for (let l = -1; l <= 1; l++) for (let c = -1; c <= 1; c++) {
        const d = r + c, h = n + l;
        if (!(d < 0 || h < 0 || d >= e || h >= e))
          for (let f = a[h * e + d]; f !== -1; f = o[f]) {
            if (f <= s || !this.isUnit(f)) continue;
            const m = Math.round(H[this.kind[f]].radius * K), g = i + m;
            let p = this.x[f] - this.x[s], v = this.z[f] - this.z[s];
            if (p >= g || p <= -g || v >= g || v <= -g) continue;
            let M = p * p + v * v;
            if (M >= g * g) continue;
            M === 0 && (p = 1 + s % 3, v = 1 + f % 3, M = p * p + v * v);
            const k = La(M) || 1, x = g - k >> 1, A = ra(p * x, k), C = ra(v * x, k), z = this.state[s] === Mt ? 1 : 2, T = this.state[f] === Mt ? 1 : 2;
            this.pushX[s] -= ra(A * z, 2), this.pushZ[s] -= ra(C * z, 2), this.pushX[f] += ra(A * T, 2), this.pushZ[f] += ra(C * T, 2);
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
  quina(e, a, o, s, i) {
    return e >> 8 === o >> 8 || a >> 8 === s >> 8 ? !1 : this.blockedAt(o, a, i) && this.blockedAt(e, s, i);
  }
  updateFog() {
    const e = this.size;
    for (let s = 0; s < this.players.length; s++) {
      const i = this.vis[s], r = this.explored[s];
      i.fill(0);
      for (let n = 0; n < this.top; n++) {
        if (!this.alive[n] || this.owner[n] !== s || this.kind[n] === Ee) continue;
        const l = this.kind[n] >= ve ? this.bdef(n).sight : H[this.kind[n]].sight, c = Kf(l), d = this.x[n] >> 8, h = this.z[n] >> 8;
        for (let f = 0; f < c.length; f += 2) {
          const m = d + c[f], g = h + c[f + 1];
          if (m < 0 || g < 0 || m >= e || g >= e) continue;
          const p = g * e + m;
          i[p] = 1, r[p] = 1;
        }
      }
    }
    const a = this.times;
    if (!a) return;
    const o = e * e;
    for (let s = 0; s < a.length; s++) for (let i = s + 1; i < a.length; i++) if (a[s] === a[i]) {
      const r = this.vis[s], n = this.vis[i], l = this.explored[s], c = this.explored[i];
      for (let d = 0; d < o; d++)
        r[d] !== n[d] && (r[d] = n[d] = 1), l[d] !== c[d] && (l[d] = c[d] = 1);
    }
  }
  /** calendário: mês 0 = março */
  get month() {
    return Math.floor(this.tick / ot) % 12;
  }
  get season() {
    return Math.floor(this.month / 3);
  }
  get year() {
    return Math.floor(this.tick / (ot * 12)) + 1;
  }
  drain() {
    const e = this.events;
    return this.events = [], e;
  }
  hash() {
    let e = 2166136261;
    const a = (o) => {
      for (let s = 0; s < 32; s += 8)
        e ^= o >>> s & 255, e = Math.imul(e, 16777619);
    };
    a(this.tick);
    for (let o = 0; o < this.top; o++) this.alive[o] && (a(o), a(this.kind[o]), a(this.owner[o]), a(this.x[o]), a(this.z[o]), a(this.hp[o]), a(this.task[o]), a(this.carry[o]));
    for (const o of this.players) for (const s of To) a(o.res[s]);
    return e >>> 0;
  }
}
function pt(t, e) {
  try {
    window.QG?.evento?.(t, e);
  } catch {
  }
}
const U0 = /* @__PURE__ */ new Set();
function lo(t, e) {
  const a = t + JSON.stringify(e);
  U0.has(a) || (U0.add(a), pt(t, e));
}
function Xf(t) {
  return t < 12 ? 10 : t < 25 ? 20 : t < 35 ? 30 : t < 50 ? 45 : 60;
}
const Yf = ["facil", "normal", "dificil"], Jf = [5, 15, 30, 60, 90], na = (t) => new vt(t), at = {
  uTime: { value: 0 },
  uFow: { value: null },
  uFowOn: { value: 1 },
  uWorld: { value: 256 },
  uSnow: { value: 0 },
  uSnowColor: { value: na("#f4f7fa") },
  uGrassA: { value: na("#6fa84a") },
  uGrassB: { value: na("#93c25a") },
  uLeaf: { value: 1 },
  uLeafColor: { value: na("#6fae46") },
  uCrop: { value: 0.35 },
  uCropColor: { value: na("#86c457") },
  uFlower: { value: 1 },
  uFruit: { value: 1 },
  uShallow: { value: na("#5cb8b2") },
  uDeep: { value: na("#1f6079") },
  uCheia: { value: 0 }
  // D47: quanto a água do Nilo subiu na cheia (a água fica mais funda onde cobriu a margem)
}, Kc = `
uniform float uTime; uniform float uLeaf; uniform float uCrop; uniform float uFlower; uniform float uFruit; uniform float uCheia;
varying vec3 vFowW;
#ifdef TERRAIN
attribute vec2 aGrass; varying vec2 vGrass;
#endif
#ifdef WATER
attribute float aDepth; varying float vDepth;
#endif
#ifdef ROAD
attribute vec4 aCell;
#endif`, Zf = `
uniform sampler2D uFow; uniform float uFowOn; uniform float uWorld; uniform float uTime;
uniform float uSnow; uniform vec3 uSnowColor; uniform vec3 uGrassA; uniform vec3 uGrassB; uniform vec3 uLeafColor; uniform vec3 uCropColor;
uniform vec3 uShallow; uniform vec3 uDeep;
varying vec3 vFowW;
#ifdef TERRAIN
varying vec2 vGrass;
#endif
#ifdef WATER
varying float vDepth;
#endif
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }`, Xc = `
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
  transformed.y += sin(position.x * 0.55 + uTime * 1.2) * 0.06 + cos(position.z * 0.45 + uTime * 0.9) * 0.06;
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
#endif`, Qf = `
  { vec4 w = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    w = instanceMatrix * w;
  #endif
    w = modelMatrix * w; vFowW = w.xyz; }
#ifdef TERRAIN
  vGrass = aGrass;
#endif`, em = `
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
    float foam = 1.0 - smoothstep(0.0, 0.32, d + (vn(vFowW.xz * 1.4 + uTime * 0.35) - 0.5) * 0.22);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.95, 0.94), foam * 0.85);
    diffuseColor.a = max(diffuseColor.a, foam * 0.9); }
#endif`, tm = `
#ifndef NO_SNOW
  { vec3 wn = inverseTransformDirection(normal, viewMatrix);
    float up = smoothstep(0.42, 0.82, wn.y);
    float patchy = smoothstep(0.2, 0.62, vn(vFowW.xz * 0.33) * 0.55 + 0.45 * uSnow);
    float s = uSnow * up * patchy * SNOW_K;
  #ifdef TERRAIN
    s *= smoothstep(-0.2, 0.7, vFowW.y);
  #endif
    diffuseColor.rgb = mix(diffuseColor.rgb, uSnowColor, clamp(s, 0.0, 1.0)); }
#endif`, am = `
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
function oi(t, e = {}) {
  const a = { SNOW_K: "1.0", WIND_AMP: "0.0", WIND_BYH: "false", HSTEP: "2.0", ...e };
  return t.defines = Object.assign(t.defines || {}, a), t.onBeforeCompile = (o) => {
    for (const s in at) o.uniforms[s] = at[s];
    o.vertexShader = o.vertexShader.replace("#include <common>", `#include <common>
` + Kc).replace("#include <begin_vertex>", `#include <begin_vertex>
` + Xc).replace("#include <project_vertex>", `#include <project_vertex>
` + Qf), o.fragmentShader = o.fragmentShader.replace("#include <common>", `#include <common>
` + Zf).replace("#include <color_fragment>", `#include <color_fragment>
` + em).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
` + tm).replace("#include <opaque_fragment>", `#include <opaque_fragment>
` + am);
  }, t.customProgramCacheKey = () => JSON.stringify(a), t;
}
function Yc(t) {
  const e = new Rh({ depthPacking: wh });
  return e.defines = { WIND_AMP: "0.0", WIND_BYH: "false", ...t }, e.onBeforeCompile = (a) => {
    for (const o in at) a.uniforms[o] = at[o];
    a.vertexShader = a.vertexShader.replace("#include <common>", `#include <common>
` + Kc).replace("#include <begin_vertex>", `#include <begin_vertex>
` + Xc);
  }, e.customProgramCacheKey = () => "d" + JSON.stringify(t), e;
}
const mt = (t = {}, e = {}) => oi(new ws({ flatShading: !0, ...t }), e);
function om(t) {
  const e = t.hn - 1;
  t.hstep;
  const a = t.size, o = new br(a, a, e, e).rotateX(-Math.PI / 2).translate(a / 2, 0, a / 2), s = o.attributes.position;
  for (let k = 0; k < s.count; k++) s.setY(k, t.heights[k]);
  const i = o.toNonIndexed(), r = i.attributes.position, n = r.count, l = new Float32Array(n * 3), c = new Float32Array(n * 2), d = t.tipo === "nilo", h = d ? { bed: [0.42, 0.38, 0.28], sand: [0.86, 0.74, 0.52], rock: [0.71, 0.56, 0.4], rock2: [0.79, 0.65, 0.47] } : { bed: [0.42, 0.4, 0.31], sand: [0.82, 0.74, 0.55], rock: [0.55, 0.53, 0.49], rock2: [0.64, 0.61, 0.55] }, f = (k) => new vt().setRGB(k[0], k[1], k[2], fc), m = Object.fromEntries(Object.entries(h).map(([k, x]) => [k, f(x)])), g = new Re(), p = new Re(), v = new Re();
  for (let k = 0; k < n; k += 3) {
    g.fromBufferAttribute(r, k), p.fromBufferAttribute(r, k + 1), v.fromBufferAttribute(r, k + 2);
    const x = (g.x + p.x + v.x) / 3, A = (g.y + p.y + v.y) / 3, C = (g.z + p.z + v.z) / 3, z = Math.min(a - 1, Math.max(0, Math.floor(x))), T = Math.min(a - 1, Math.max(0, Math.floor(C))), P = t.terrain[T * a + z], R = Math.abs(new Re().subVectors(v, p).cross(new Re().subVectors(g, p)).normalize().y), N = 0.93 + (k * 2654435761 >>> 0) / 4294967296 * 0.14, O = oa(x * 0.045, C * 0.045, 5, 2);
    let L = null, B = 0;
    if (A < -0.45) L = m.bed;
    else if (P === qa || P === co || P === no || A < 0.5) L = m.sand;
    else if (P === Ba || R < 0.66) L = A > 6 ? m.rock2 : m.rock;
    else if (P === ua && A > vr - 0.3) L = m.rock2;
    else if (d && P === ua) L = m.sand;
    else {
      B = 1;
      const S = 0.86 + O * 0.3 - Math.min(1, Math.max(0, (A - 4) / 12)) * 0.08;
      L = new vt(S, S, S);
    }
    for (let S = 0; S < 3; S++) {
      const I = (k + S) * 3;
      l[I] = L.r * N, l[I + 1] = L.g * N, l[I + 2] = L.b * N, c[(k + S) * 2] = B, c[(k + S) * 2 + 1] = O;
    }
  }
  i.setAttribute("color", new ga(l, 3)), i.setAttribute("aGrass", new ga(c, 2)), i.computeVertexNormals();
  const M = new Na(i, mt({ vertexColors: !0 }, { TERRAIN: "" }));
  return M.receiveShadow = !0, M.castShadow = !0, M;
}
function sm(t) {
  const e = t.size, a = Math.round(e / 1.6), o = new br(e, e, a, a).rotateX(-Math.PI / 2).translate(e / 2, 0, e / 2), s = o.attributes.position, i = new Float32Array(s.count);
  for (let n = 0; n < s.count; n++) i[n] = -Ce(t, s.getX(n), s.getZ(n));
  o.setAttribute("aDepth", new ga(i, 1));
  const r = new Na(o, oi(new Nn({ color: 16777215, specular: 10475744, shininess: 70, flatShading: !0, transparent: !0, depthWrite: !1 }), { WATER: "", NO_SNOW: "" }));
  return r.receiveShadow = !0, r.renderOrder = 2, r;
}
const kt = Math.PI * 2, V0 = new mc(), W0 = new fs(), K0 = new Re(), X0 = new Re(), oo = new Re(), aa = new vt();
function u(t = 0, e = 0, a = 0, o = 0, s = 1, i = 1, r = 1, n = 0, l = 0) {
  return V0.set(n, o, l, "YXZ"), W0.setFromEuler(V0), K0.set(t, e, a), X0.set(s, i, r), new bt().compose(K0, W0, X0);
}
function im() {
  const t = [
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
  ], e = new Qa();
  return e.setAttribute("position", new ho(t, 3)), e;
}
const mi = {
  box: new Dt(1, 1, 1).translate(0, 0.5, 0),
  cyl5: new Ca(0.5, 0.5, 1, 5).translate(0, 0.5, 0),
  cyl8: new Ca(0.5, 0.5, 1, 8).translate(0, 0.5, 0),
  cyl12: new Ca(0.5, 0.5, 1, 12).translate(0, 0.5, 0),
  cone4: new tn(0.5, 1, 4).translate(0, 0.5, 0),
  cone7: new tn(0.5, 1, 7).translate(0, 0.5, 0),
  ico: new Bn(0.5, 0),
  dode: new qh(0.5, 0),
  prism: im(),
  hemi: new Hi(0.5, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2)
  // meia esfera (cúpula), base em y = 0
}, $o = {};
for (const t in mi) $o[t] = mi[t].index ? mi[t].toNonIndexed() : mi[t];
const Y0 = /* @__PURE__ */ new Map();
function Mr(t, e, a, o) {
  const s = [t, e, a, o].join("/");
  let i = Y0.get(s);
  if (!i) {
    const r = new Oh(), n = t / 2;
    r.moveTo(-n, 0), r.lineTo(-a, 0), r.lineTo(-a, o), r.absarc(0, o, a, Math.PI, 0, !0), r.lineTo(a, 0), r.lineTo(n, 0), r.lineTo(n, e), r.lineTo(-n, e), r.lineTo(-n, 0);
    const l = new Nh(r, { depth: 1, bevelEnabled: !1, curveSegments: 6 }).translate(0, 0, -0.5);
    i = l.index ? l.toNonIndexed() : l, Y0.set(s, i);
  }
  return i;
}
class eo {
  constructor(e = Math.random) {
    y(this, "pos", []);
    y(this, "col", []);
    this.rand = e;
  }
  add(e, a, o, s = 0.06) {
    const i = $o[e], r = i.attributes.position;
    aa.set(a);
    const n = 1 + (this.rand() - 0.5) * s;
    for (let l = 0; l < r.count; l++)
      oo.fromBufferAttribute(r, l).applyMatrix4(o), this.pos.push(oo.x, oo.y, oo.z), this.col.push(aa.r * n, aa.g * n, aa.b * n);
    return this;
  }
  /** uma geometria qualquer (sem índice), como as peças de PRIM */
  addGeo(e, a, o, s = 0.06) {
    const i = e.attributes.position;
    aa.set(a);
    const r = 1 + (this.rand() - 0.5) * s;
    for (let n = 0; n < i.count; n++)
      oo.fromBufferAttribute(i, n).applyMatrix4(o), this.pos.push(oo.x, oo.y, oo.z), this.col.push(aa.r * r, aa.g * r, aa.b * r);
    return this;
  }
  /** polígono plano (convexo), em leque; vira para cima (+y) qualquer que seja a ordem dos pontos */
  poly(e, a, o = 0.06) {
    if (a.length < 3) return this;
    aa.set(e);
    const s = 1 + (this.rand() - 0.5) * o, [i, r, n] = a, c = (r[2] - i[2]) * (n[0] - i[0]) - (r[0] - i[0]) * (n[2] - i[2]) >= 0 ? a : a.slice().reverse();
    for (let d = 1; d + 1 < c.length; d++) for (const h of [c[0], c[d], c[d + 1]])
      this.pos.push(h[0], h[1], h[2]), this.col.push(aa.r * s, aa.g * s, aa.b * s);
    return this;
  }
  build() {
    const e = new Qa();
    return e.setAttribute("position", new ho(this.pos, 3)), e.setAttribute("color", new ho(this.col, 3)), e.computeVertexNormals(), e.computeBoundingSphere(), e;
  }
}
const Q = (t) => {
  const e = new eo();
  return t(e), e.build();
};
function Ha(t) {
  let e = t >>> 0;
  return () => {
    e = e + 1831565813 | 0;
    let a = Math.imul(e ^ e >>> 15, 1 | e);
    return a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a, ((a ^ a >>> 14) >>> 0) / 4294967296;
  };
}
const pi = new bt().makeScale(0, 0, 0), rm = (() => {
  let t = 0, e = 0;
  for (let a = 0; a < 6; a++)
    t += Math.sin(e) * 0.78, e += 0.045;
  return t;
})(), nm = (() => {
  let t = 0, e = 0;
  for (let a = 0; a < 6; a++)
    t += Math.cos(e) * 0.78, e += 0.045;
  return t;
})(), J0 = (() => {
  const t = new Ca(0.5, 0.5, 1, 5, 1, !0).translate(0, 0.5, 0);
  return t.index ? t.toNonIndexed() : t;
})(), lm = (() => {
  const o = Math.cos(0.75), s = Math.sin(0.75), i = [-0.18, 0, 0], r = [0.18, 0, 0], n = [0.18, 0, 0.9], l = [-0.18, 0, 0.9], c = [0, -s * 1.05, 0.9 + o * 1.05], d = [[i, r, n], [i, n, l], [l, n, c]], h = [];
  for (const [m, g, p] of d) h.push(...m, ...p, ...g);
  for (const [m, g, p] of d) h.push(...m, ...g, ...p);
  const f = new Qa();
  return f.setAttribute("position", new ho(h, 3)), f;
})();
function cm(t, e = !1) {
  const a = new Go(), o = Ha(t.seed * 7 + 1), s = t.size, i = {
    oakT: Q((S) => {
      S.add("cyl5", "#6b4a32", u(0, 0, 0, 0, 0.36, 1.8, 0.36)), S.add("cyl5", "#634430", u(0.12, 1.1, 0, 0, 0.14, 0.8, 0.14, 0, -0.9));
    }),
    oakC: Q((S) => {
      S.add("ico", "#ffffff", u(0, 0, 0, 0, 2.4, 2, 2.4)), S.add("ico", "#e6e6e6", u(0.75, -0.3, 0.3, 0.6, 1.6, 1.35, 1.6)), S.add("ico", "#f3f3f3", u(-0.65, 0.15, -0.45, 1.2, 1.7, 1.45, 1.7));
    }),
    pineT: Q((S) => {
      S.add("cyl5", "#6e4d36", u(0, 0, 0, 0, 0.3, 2.3, 0.3, 0, 0.07)), S.add("cyl5", "#6e4d36", u(-0.15, 2.18, 0, 0, 0.24, 1.4, 0.24, 0, -0.2));
    }),
    // começa no topo da parte de baixo (antes ficava um degrau)
    pineC: Q((S) => {
      S.add("ico", "#ffffff", u(0, 0, 0, 0, 3.7, 1.15, 3.5)), S.add("ico", "#e8e8e8", u(0.45, 0.4, 0.2, 0.5, 2.5, 0.85, 2.4));
    }),
    firT: Q((S) => S.add("cyl5", "#5d4330", u(0, 0, 0, 0, 0.26, 0.9, 0.26))),
    firC: Q((S) => {
      S.add("cone7", "#ffffff", u(0, 0.6, 0, 0, 2.3, 1.9, 2.3)), S.add("cone7", "#ececec", u(0, 1.55, 0, 0.4, 1.75, 1.7, 1.75)), S.add("cone7", "#f6f6f6", u(0, 2.4, 0, 0.8, 1.2, 1.5, 1.2));
    }),
    // D47, a palmeira do Nilo: tronco fino, um pouco curvo, com anéis; a copa de folhas compridas, umas em pé e outras caídas,
    // e os cachos de tâmaras embaixo. O alto do tronco fica em (PALM_X, PALM_Y): a copa é desenhada a partir dali
    palmT: Q((S) => {
      let I = 0, G = 0, j = 0;
      for (let _ = 0; _ < 6; _++) {
        const W = 0.22 - _ * 0.015;
        S.addGeo(J0, _ % 2 ? "#a08766" : "#93795a", u(I, G, 0, 0, W, 0.8, W, 0, -j)), S.addGeo(J0, "#76603f", u(I + Math.sin(j) * 0.7, G + Math.cos(j) * 0.7, 0, 0, W * 1.12, 0.09, W * 1.12, 0, -j)), I += Math.sin(j) * 0.78, G += Math.cos(j) * 0.78, j += 0.045;
      }
    }),
    palmC: Q((S) => {
      const I = rm, G = ["#5d8f3c", "#679a43", "#557f36"];
      S.add("ico", "#6e7a3a", u(I, -0.18, 0, 0, 0.34, 0.34, 0.34));
      for (let j = 0; j < 10; j++) {
        const _ = j / 10 * kt + j % 3 * 0.17, W = j % 3 === 0 ? -0.55 : j % 3 === 1 ? -0.12 : 0.15, V = G[j % 3];
        S.addGeo(lm, V, u(I, -0.02, 0, _, 1, 1, 1, W), 0);
      }
      for (const [j, _] of [[0.15, 0.1], [-0.08, -0.15]]) S.add("ico", "#b5672f", u(I + j, -0.42, _, j * 9, 0.19, 0.26, 0.19), 0.1);
    })
  }, r = mt({ vertexColors: !0 }), n = [
    { kind: Mc, t: i.oakT, c: i.oakC, mat: mt({ vertexColors: !0 }, { LEAF: "", CANOPY: "", WIND: "", WIND_AMP: "0.07" }), cy: 2.35, depth: { CANOPY: "", WIND: "", WIND_AMP: "0.07" }, s: 0.55 },
    { kind: an, t: i.pineT, c: i.pineC, mat: mt({ vertexColors: !0, color: "#56803e" }, { WIND: "", WIND_AMP: "0.05" }), cy: 3.45, depth: null, s: 0.5 },
    { kind: Ac, t: i.firT, c: i.firC, mat: mt({ vertexColors: !0, color: "#3e6a42" }, { WIND: "", WIND_AMP: "0.02", WIND_BYH: "true" }), cy: 0, depth: null, s: 0.5 },
    { kind: on, t: i.palmT, c: i.palmC, mat: mt({ vertexColors: !0 }, { WIND: "", WIND_AMP: "0.06" }), cy: nm, depth: null, s: 0.55 }
  ], l = [], c = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), h = 3, f = (S, I) => Math.min(h - 1, Math.floor(S / s * h)) * h + Math.min(h - 1, Math.floor(I / s * h));
  for (const S of n) {
    const I = [];
    for (let j = 0; j < s * s; j++) t.tree[j] === S.kind && I.push(j);
    for (let j = I.length - 1; j > 0; j--) {
      const _ = Math.floor(o() * (j + 1)), W = I[j];
      I[j] = I[_], I[_] = W;
    }
    const G = Array.from({ length: h * h }, () => []);
    for (const j of I) {
      const _ = j % s + 0.5 + (o() - 0.5) * 0.4, W = Math.floor(j / s) + 0.5 + (o() - 0.5) * 0.4, V = Ce(t, _, W), Y = S.s * (0.85 + o() * 0.45), ce = o() * kt;
      G[f(_, W)].push({ mt: u(_, V - 0.1, W, ce, Y, Y, Y), mc: u(_, V - 0.1 + S.cy * Y, W, ce, Y, Y, Y), c: new vt(0.85 + o() * 0.3, 0.85 + o() * 0.3, 0.8 + o() * 0.25), k: j });
    }
    for (const j of G) {
      if (!j.length) continue;
      const _ = new et(S.t, r, j.length), W = new et(S.c, S.mat, j.length);
      j.forEach((V, Y) => {
        _.setMatrixAt(Y, V.mt), W.setMatrixAt(Y, V.mc), W.setColorAt(Y, V.c), c.set(V.k, { t: _, c: W, i: Y });
      });
      for (const V of [_, W])
        V.castShadow = !0, V.receiveShadow = !0, V.computeBoundingSphere(), a.add(V);
      S.depth && (W.customDepthMaterial = Yc(S.depth)), l.push({ t: _, c: W, n: j.length });
    }
  }
  const m = [], g = (S, I, G, j, _ = !0) => {
    const W = new et($o.dode, mt(), Math.max(1, S.length * j));
    let V = 0;
    for (const Y of S) for (let ce = 0; ce < j; ce++) {
      const $e = Y.x + 0.5 + (o() - 0.5) * 0.7, Le = Y.z + 0.5 + (o() - 0.5) * 0.7, Pe = G * (0.6 + o() * 0.6);
      if (W.setMatrixAt(V, u($e, Ce(t, $e, Le) + Pe * 0.15, Le, o() * kt, Pe, Pe * (0.55 + o() * 0.4), Pe, o() * 0.5, o() * 0.5)), _) {
        const se = Y.z * s + Y.x, Se = d.get(se) ?? [];
        Se.push({ m: W, i: V }), d.set(se, Se);
      }
      W.setColorAt(V++, new vt(I).multiplyScalar(0.85 + o() * 0.3));
    }
    return W.count = V, W.castShadow = W.receiveShadow = !0, W.computeBoundingSphere(), a.add(W), W;
  };
  g(t.res.filter((S) => S.kind === ka), "#c4bdae", 0.75, 2);
  const p = t.res.filter((S) => S.kind === Jt);
  m.push(g(p, "#7a6a58", 0.7, 2), g(p, "#4fa58a", 0.32, 2));
  const v = [], M = t.res.filter((S) => S.kind === Lt);
  if (M.length) {
    const S = new et($o.dode, mt(), M.length * 2), I = new et($o.dode, oi(new Nn({ color: "#ffffff", specular: e ? "#ffe9a8" : "#ffffff", shininess: 90, emissive: e ? "#4a3510" : "#3c3f44", flatShading: !0 })), M.length * 2 * 3);
    let G = 0, j = 0;
    for (const _ of M) {
      const W = _.z * s + _.x, V = d.get(W) ?? [];
      for (let Y = 0; Y < 2; Y++) {
        const ce = _.x + 0.5 + (o() - 0.5) * 0.6, $e = _.z + 0.5 + (o() - 0.5) * 0.6, Le = 0.7 * (0.65 + o() * 0.5), Pe = Le * (0.6 + o() * 0.3), se = Ce(t, ce, $e);
        S.setMatrixAt(G, u(ce, se + Pe * 0.18, $e, o() * kt, Le, Pe, Le, o() * 0.4, o() * 0.4)), S.setColorAt(G, new vt(e ? "#9a8c74" : "#8e9198").multiplyScalar(0.88 + o() * 0.24)), V.push({ m: S, i: G }), G++;
        for (let Se = 0; Se < 3; Se++) {
          const re = o() * kt, Z = 0.25 + o() * 0.45, ie = Le * 0.42, nt = ce + Math.cos(re) * ie * (1 - Z * 0.6), We = $e + Math.sin(re) * ie * (1 - Z * 0.6), me = se + Pe * 0.18 + Pe * 0.5 * Z;
          I.setMatrixAt(j, u(nt, me, We, -re, Le * 0.13, Le * 0.08, Le * (0.42 + o() * 0.25), (o() - 0.5) * 0.6, (o() - 0.5) * 0.5)), I.setColorAt(j, new vt(e ? "#f2c24a" : "#f4f6fa").multiplyScalar(0.92 + o() * 0.1)), V.push({ m: I, i: j }), j++;
        }
      }
      d.set(W, V);
    }
    for (const _ of [S, I])
      _.count = _ === S ? G : j, _.castShadow = _.receiveShadow = !0, _.computeBoundingSphere(), a.add(_), v.push(_);
  }
  const k = t.res.filter((S) => S.kind === Nt), x = new et($o.ico, mt({ color: "#4f7f3a" }, { WIND: "", WIND_AMP: "0.03" }), Math.max(1, k.length)), A = new et($o.ico, mt({ color: "#c0303a" }, { NO_SNOW: "", FRUIT: "" }), Math.max(1, k.length * 6)), C = /* @__PURE__ */ new Map(), z = /* @__PURE__ */ new Map();
  k.forEach((S, I) => {
    const G = S.x + 0.5, j = S.z + 0.5, _ = Ce(t, G, j);
    x.setMatrixAt(I, u(G, _ + 0.35, j, o() * kt, 1.05, 0.85, 1.05));
    const W = [];
    for (let V = 0; V < 6; V++) {
      const Y = o() * kt, ce = u(G + Math.cos(Y) * 0.45, _ + 0.35 + o() * 0.35, j + Math.sin(Y) * 0.45, 0, 0.11, 0.11, 0.11);
      A.setMatrixAt(I * 6 + V, ce), W.push(ce);
    }
    C.set(S.z * s + S.x, W), z.set(S.z * s + S.x, I * 6);
  });
  for (const S of [x, A])
    S.castShadow = !0, S.computeBoundingSphere(), a.add(S);
  const T = Q((S) => {
    for (let I = 0; I < 3; I++) S.add("cone4", "#ffffff", u((I - 1) * 0.12, 0, I % 2 * 0.1, I * 2, 0.14, 0.5 + I * 0.08, 0.14, (I - 1) * 0.3, (I - 1) * 0.25), 0.15);
  }), P = [];
  for (let S = 0; S < 3e4 && P.length < 3200; S++) {
    const I = o() * s, G = o() * s, j = Math.floor(G) * s + Math.floor(I), _ = t.terrain[j];
    if (_ !== wa && _ !== ua || t.tree[j]) continue;
    const W = Ce(t, I, G);
    W < 0.7 || W > 14 || _ === ua && W > vr - 0.3 || P.push(u(I, W - 0.02, G, o() * kt, 0.6 + o() * 0.6, 0.5 + o() * 0.6, 0.6 + o() * 0.6));
  }
  const R = new et(T, mt({ vertexColors: !0 }, { GRASSTUFT: "", WIND: "", WIND_AMP: "0.08", WIND_BYH: "true", SNOW_K: "0.6" }), Math.max(1, P.length));
  P.forEach((S, I) => {
    R.setMatrixAt(I, S), R.setColorAt(I, new vt(0.85 + o() * 0.3, 0.85 + o() * 0.3, 0.85 + o() * 0.3));
  }), R.receiveShadow = !0, R.computeBoundingSphere(), a.add(R);
  const N = (S, I) => {
    for (const G of l) G.t.count = G.c.count = Math.floor(G.n * S);
    R.count = Math.floor(P.length * I);
  }, O = (S) => {
    const I = c.get(S);
    I && (I.t.setMatrixAt(I.i, pi), I.c.setMatrixAt(I.i, pi), I.t.instanceMatrix.needsUpdate = I.c.instanceMatrix.needsUpdate = !0, c.delete(S));
  }, L = (S) => {
    B(S, !1);
    const I = d.get(S);
    if (I) {
      for (const { m: G, i: j } of I)
        G.setMatrixAt(j, pi), G.instanceMatrix.needsUpdate = !0;
      d.delete(S);
    }
  }, B = (S, I) => {
    const G = C.get(S), j = z.get(S);
    !G || j === void 0 || (G.forEach((_, W) => A.setMatrixAt(j + W, I ? _ : pi)), A.instanceMatrix.needsUpdate = !0);
  };
  return { group: a, trees: l, metal: m, silver: v, tufts: R, setDensity: N, removeTree: O, removeRes: L, setBerries: B };
}
function dm(t, e = !1) {
  const a = t[0].index !== null, o = new Set(Object.keys(t[0].attributes)), s = new Set(Object.keys(t[0].morphAttributes)), i = {}, r = {}, n = t[0].morphTargetsRelative, l = new Qa();
  let c = 0;
  for (let d = 0; d < t.length; ++d) {
    const h = t[d];
    let f = 0;
    if (a !== (h.index !== null))
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + d + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."), null;
    for (const m in h.attributes) {
      if (!o.has(m))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + d + '. All geometries must have compatible attributes; make sure "' + m + '" attribute exists among all geometries, or in none of them.'), null;
      i[m] === void 0 && (i[m] = []), i[m].push(h.attributes[m]), f++;
    }
    if (f !== o.size)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + d + ". Make sure all geometries have the same number of attributes."), null;
    if (n !== h.morphTargetsRelative)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + d + ". .morphTargetsRelative must be consistent throughout all geometries."), null;
    for (const m in h.morphAttributes) {
      if (!s.has(m))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + d + ".  .morphAttributes must be consistent throughout all geometries."), null;
      r[m] === void 0 && (r[m] = []), r[m].push(h.morphAttributes[m]);
    }
    if (e) {
      let m;
      if (a)
        m = h.index.count;
      else if (h.attributes.position !== void 0)
        m = h.attributes.position.count;
      else
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + d + ". The geometry must have either an index or a position attribute"), null;
      l.addGroup(c, m, d), c += m;
    }
  }
  if (a) {
    let d = 0;
    const h = [];
    for (let f = 0; f < t.length; ++f) {
      const m = t[f].index;
      for (let g = 0; g < m.count; ++g)
        h.push(m.getX(g) + d);
      d += t[f].attributes.position.count;
    }
    l.setIndex(h);
  }
  for (const d in i) {
    const h = Z0(i[d]);
    if (!h)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + d + " attribute."), null;
    l.setAttribute(d, h);
  }
  for (const d in r) {
    const h = r[d][0].length;
    if (h === 0) break;
    l.morphAttributes = l.morphAttributes || {}, l.morphAttributes[d] = [];
    for (let f = 0; f < h; ++f) {
      const m = [];
      for (let p = 0; p < r[d].length; ++p)
        m.push(r[d][p][f]);
      const g = Z0(m);
      if (!g)
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + d + " morphAttribute."), null;
      l.morphAttributes[d].push(g);
    }
  }
  return l;
}
function Z0(t) {
  let e, a, o, s = -1, i = 0;
  for (let c = 0; c < t.length; ++c) {
    const d = t[c];
    if (e === void 0 && (e = d.array.constructor), e !== d.array.constructor)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."), null;
    if (a === void 0 && (a = d.itemSize), a !== d.itemSize)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."), null;
    if (o === void 0 && (o = d.normalized), o !== d.normalized)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."), null;
    if (s === -1 && (s = d.gpuType), s !== d.gpuType)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."), null;
    i += d.count * a;
  }
  const r = new e(i), n = new ga(r, a, o);
  let l = 0;
  for (let c = 0; c < t.length; ++c) {
    const d = t[c];
    if (d.isInterleavedBufferAttribute) {
      const h = l / a;
      for (let f = 0, m = d.count; f < m; f++)
        for (let g = 0; g < a; g++) {
          const p = d.getComponent(f, g);
          n.setComponent(f + h, g, p);
        }
    } else
      r.set(d.array, l);
    l += d.count * a;
  }
  return s !== void 0 && (n.gpuType = s), n;
}
const sa = {
  emit: (t, e, a, o) => {
  }
}, It = new bt().makeScale(0, 0, 0), Q0 = ["#e3b98f", "#d1a074", "#b98559", "#9a6a45"], el = ["#2a1c12", "#3b2817", "#5a3a1e", "#1f1a17", "#6b4a2a"], hm = ["#7b5634", "#8d6a43", "#6a4a2c", "#9a7a55"], tl = ["#b9a27a", "#a08a5c", "#8f7a52", "#c8b48a"], um = ["#d9a43a", "#7a5634", "#bdb6a8", "#4f9c85", "#c3cfdc"], Or = ["spear", "club", "axe", "pick", "mallet", "bow", "arrow", "sword", "sling"], wt = "#b5813e", Ia = "#6e4f37", ca = "#8a6545", fm = (() => {
  const t = new Ca(0.5, 0.5, 1, 8, 1, !1, 0, Math.PI).applyMatrix4(new bt().makeBasis(new Re(0, 0, 1), new Re(1, 0, 0), new Re(0, 1, 0)));
  return t.index ? t.toNonIndexed() : t;
})(), gn = 0.21, Hs = -0.86, Us = 0.44, al = 0.8, Jc = 0.27, mm = ["#b07a4f", "#a06a42", "#93623d"], pm = ["#6b4630", "#5c3c28", "#4e3322"], go = "#efe9d8", gm = "#e2d9c2", Nr = "#d9ceb2", bm = ["#ddd0b4", "#cdbb98", "#c4ab8a", "#e3d9c3"];
function Xn(t) {
  const e = [], a = [], o = new vt();
  for (const [i, r] of t) {
    const n = i.index ? i.toNonIndexed() : i, l = n.attributes.position.array;
    o.set(r);
    for (let c = 0; c < l.length; c += 3)
      e.push(l[c], l[c + 1], l[c + 2]), a.push(o.r, o.g, o.b);
  }
  const s = new Qa();
  return s.setAttribute("position", new ho(e, 3)), s.setAttribute("color", new ho(a, 3)), s.computeVertexNormals(), s;
}
const Br = {
  leg: new Dt(0.12, 0.44, 0.13).translate(0, -0.22, 0),
  skirt: new Ca(0.17, 0.22, 0.26, 8).translate(0, -0.13, 0),
  torso: new Dt(0.34, 0.42, 0.22).translate(0, 0.21, 0),
  arm: new Dt(0.09, 0.38, 0.09).translate(0, -0.19, 0),
  head: new Bn(0.13, 0),
  // cabelo no alto, dos lados e atrás; o rosto (frente, +z) fica à mostra. As duas partes se encontram sem sobrepor
  hair: dm([new Hi(0.142, 8, 2, 0, Math.PI * 2, 0, Math.PI * 0.36), new Hi(0.142, 6, 2, Math.PI * 0.75, Math.PI * 1.5, Math.PI * 0.36, Math.PI * 0.26)]),
  shield: new Ca(0.24, 0.24, 0.05, 10).rotateX(Math.PI / 2),
  spear: Q((t) => {
    t.add("cyl5", "#7a5a3c", u(0, -0.55, 0, 0, 0.04, 1.75, 0.04), 0), t.add("cone4", "#9a948a", u(0, 1.2, 0, 0, 0.07, 0.2, 0.07), 0);
  }),
  club: Q((t) => {
    t.add("cyl5", "#6b4a2f", u(0, -0.1, 0, 0, 0.05, 0.5, 0.05), 0), t.add("cyl5", "#5a3d27", u(0, 0.35, 0, 0, 0.12, 0.3, 0.12), 0);
  }),
  axe: Q((t) => {
    t.add("cyl5", "#7a5a3c", u(0, -0.08, 0, 0, 0.045, 0.66, 0.045), 0), t.add("box", "#8d8a85", u(0, 0.43, 0.07, 0, 0.045, 0.14, 0.15), 0), t.add("box", "#b9b4aa", u(0, 0.44, 0.15, 0, 0.03, 0.12, 0.03), 0);
  }),
  pick: Q((t) => {
    t.add("cyl5", "#7a5a3c", u(0, -0.08, 0, 0, 0.045, 0.7, 0.045), 0), t.add("box", "#8d8a85", u(0, 0.55, 0.02, 0, 0.055, 0.06, 0.24), 0), t.add("cone4", "#a29d94", u(0, 0.58, 0.14, 0, 0.06, 0.13, 0.06, Math.PI / 2), 0);
  }),
  // arco pouco curvo (como um arco de verdade): empunhadura na origem, barriga para a frente, corda para trás
  mallet: Q((t) => {
    t.add("cyl5", "#7a5a3c", u(0, -0.08, 0, 0, 0.045, 0.62, 0.045), 0), t.add("box", "#8d8a85", u(0, 0.45, 0, 0, 0.12, 0.12, 0.26), 0);
  }),
  // flecha encaixada no arco: a ponta vai para +y (o encaixe na corda fica atrás da mão)
  arrow: Q((t) => {
    t.add("cyl5", "#8a6a48", u(0, -0.3, 0, 0, 0.018, 0.66, 0.018), 0), t.add("cone4", "#b9b4aa", u(0, 0.36, 0, 0, 0.045, 0.1, 0.045), 0), t.add("box", "#e8e2d4", u(0, -0.3, 0, 0, 0.012, 0.1, 0.06), 0);
  }),
  bow: Xn([[new pc(0.62, 0.02, 4, 10, 1.1).rotateZ(-0.55).rotateY(-Math.PI / 2).translate(0, 0, -0.62), "#6b4a2f"], [new Dt(8e-3, 0.65, 8e-3).translate(0, 0, -0.094), "#ddd6c6"]]),
  // espada curta de bronze: punho na mão, lâmina para +y, o fio para +z
  sword: Q((t) => {
    t.add("cyl5", "#4a3326", u(0, -0.09, 0, 0, 0.045, 0.17, 0.045), 0), t.add("box", wt, u(0, 0.07, 0, 0, 0.05, 0.04, 0.17), 0), t.add("box", "#c9965a", u(0, 0.1, 0, 0, 0.024, 0.33, 0.075), 0), t.add("cone4", "#c9965a", u(0, 0.43, 0, Math.PI / 4, 0.055, 0.08, 0.055), 0);
  }),
  // funda: duas cordas saindo da mão (+y) e a bolsa de couro com a pedra na ponta
  sling: Q((t) => {
    for (const e of [-1, 1]) t.add("box", "#d8cfb8", u(e * 0.02, 0, 0, 0, 0.01, 0.38, 0.01, 0, -e * 0.05), 0);
    t.add("box", "#7a5634", u(0, 0.36, 0, 0, 0.09, 0.08, 0.06), 0), t.add("dode", "#8f8a80", u(0, 0.4, 0, 0, 0.07, 0.07, 0.07), 0);
  }),
  carry: new Dt(0.26, 0.26, 0.15)
}, ol = {
  body: new Dt(1, 1, 1),
  neck: new Dt(1, 1, 1).translate(0, 0.5, 0),
  collar: new Dt(1, 1, 1),
  // coleira com a cor do time (cão do jogador)
  head: Q((t) => {
    t.add("box", "#ffffff", u(0, -0.5, 0, 0, 1, 1, 0.65), 0), t.add("box", "#e4e4e4", u(0, -0.42, 0.55, 0, 0.72, 0.66, 0.5), 0);
  }),
  ears: Q((t) => {
    for (const e of [-1, 1]) t.add("cone4", "#ffffff", u(e * 0.07, 0, 0, 0, 0.07, 0.13, 0.05, 0, -e * 0.35), 0);
  }),
  leg: new Dt(1, 1, 1).translate(0, -0.5, 0),
  tail: new Dt(1, 1, 1).translate(0, -0.5, 0),
  antlers: Q((t) => {
    for (const e of [-1, 1])
      t.add("cyl5", "#d8c8a8", u(e * 0.08, 0, 0, 0, 0.035, 0.42, 0.035, 0.25, -e * 0.5), 0), t.add("cyl5", "#d8c8a8", u(e * 0.2, 0.25, 0.04, 0, 0.03, 0.26, 0.03, -0.4, -e * 0.1), 0), t.add("cyl5", "#d8c8a8", u(e * 0.25, 0.3, -0.02, 0, 0.03, 0.22, 0.03, 0.5, -e * 0.9), 0);
  }),
  horns: Q((t) => {
    for (const e of [-1, 1])
      t.add("cyl5", "#e8dcc0", u(e * 0.12, 0, 0.02, 0, 0.06, 0.28, 0.06, 0, -e * 1.3), 0), t.add("cone4", "#3a3530", u(e * 0.36, 0.08, 0.05, 0, 0.07, 0.28, 0.07, 0.5, -e * 0.3), 0);
  }),
  tusks: Q((t) => {
    for (const e of [-1, 1]) t.add("cone4", "#f0eadc", u(e * 0.1, 0, 0, 0, 0.05, 0.14, 0.05, 0, -e * 0.5), 0);
  }),
  // D47: o corpo redondo do hipopótamo
  redondo: new Bn(0.56, 1),
  // D47: os chifres da gazela: finos, com anéis, subindo e curvando para trás em gancho
  chifres: Q((t) => {
    for (const e of [-1, 1])
      t.add("cyl5", "#3a3128", u(e * 0.04, 0, 0, 0, 0.03, 0.2, 0.03, -0.35, -e * 0.12), 0), t.add("cone4", "#2e2720", u(e * 0.055, 0.18, -0.07, 0, 0.026, 0.14, 0.026, -1.1, -e * 0.1), 0);
  })
}, Fr = {
  body: Q((t) => {
    for (const e of [-1, 1])
      t.add("box", "#6e4f37", u(e * 0.42, 0.3, 0, 0, 0.1, 0.1, 1.6), 0), t.add("box", "#6e4f37", u(e * 0.42, 0.3, 0.75, 0, 0.1, 0.26, 0.1), 0), t.add("box", "#6e4f37", u(e * 0.42, 0.3, -0.75, 0, 0.1, 0.26, 0.1), 0);
    t.add("box", "#6e4f37", u(0, 0.3, 0.75, 0, 0.94, 0.1, 0.1), 0), t.add("box", "#6e4f37", u(0, 0.3, -0.75, 0, 0.94, 0.1, 0.1), 0);
    for (const e of [-1, 1]) t.add("box", e < 0 ? "#8d6a46" : "#76573a", u(e * 0.26, 0.85, 0, 0, 0.9, 0.05, 1.7, 0, -e * 0.93), 0);
    t.add("box", "#4f3a2a", u(0, 1.16, 0, 0, 0.1, 0.1, 1.76), 0), t.add("prism", "#5e4431", u(0, 0.5, -0.84, 0, 1.04, 0.7, 0.05), 0), t.add("prism", "#5e4431", u(0, 0.85, 0.84, 0, 0.52, 0.35, 0.05), 0);
  }),
  wheel: new Ca(0.22, 0.22, 0.08, 9).rotateZ(Math.PI / 2),
  log: Q((t) => {
    t.add("cyl8", "#5e4431", u(0, 0, -0.9, 0, 0.22, 1.85, 0.22, Math.PI / 2), 0), t.add("box", "#b5813e", u(0, -0.14, 0.95, 0, 0.3, 0.28, 0.26), 0), t.add("cone4", "#c9965a", u(0, 0, 1.08, Math.PI / 4, 0.26, 0.2, 0.26, Math.PI / 2), 0);
    for (const e of [-1, 1]) t.add("box", "#d8cfb8", u(0, 0, e * 0.4, 0, 0.02, 0.62, 0.02), 0);
  }),
  cloth: new Dt(0.13, 0.05, 1.5).translate(0, 1.25, 0),
  // faixa na cor do time, na cumeeira
  // D46: o aríete coberto (Beni Hasan): um abrigo maior, de esteiras de junco em duas águas, cobrindo o aríete inteiro
  coberta: Q((t) => {
    for (const e of [-1, 1]) t.add("box", e < 0 ? "#c9b07a" : "#b59c68", u(e * 0.36, 1, 0, 0, 1.15, 0.06, 1.98, 0, -e * 0.85), 0);
    t.add("box", "#7a5a3c", u(0, 1.4, 0, 0, 0.1, 0.1, 2.02), 0);
    for (const e of [-0.98, 0.98]) for (const a of [-1, 1]) t.add("box", "#6e4f37", u(a * 0.36, 1, e, 0, 1.15, 0.07, 0.07, 0, -a * 0.85), 0);
  })
}, Zc = Q((t) => {
  t.add("cyl5", "#7a5a3c", u(0, -0.7, 0, 0, 0.05, 0.6, 0.05), 0), t.add("cone4", "#6f7276", u(0, -0.14, 0, 0, 0.085, 0.14, 0.085), 0), t.add("box", "#5d5f62", u(0, -0.17, 0, 0, 0.06, 0.04, 0.06), 0);
  for (let e = 0; e < 3; e++) {
    const a = e * Math.PI * 2 / 3;
    t.add("box", "#b08a5c", u(Math.sin(a) * 0.04, -0.7, Math.cos(a) * 0.04, a, 0.012, 0.17, 0.07), 0);
  }
}).rotateX(Math.PI / 2), Qc = Q((t) => {
  t.add("dode", "#8f8a80", u(0, 0, -0.2, 0, 0.42, 0.38, 0.4), 0), t.add("dode", "#7f7a71", u(0.06, 0.07, -0.24, 0.6, 0.26, 0.24, 0.26), 0);
}), gi = "#b9bdc3", vm = "#7a5a3c", sl = "#5e4b38", Dr = "#9c6c32", bi = "#c99350", il = (t, e) => Xn([[new Dt(t, t, 1).translate(0, 0, 0.5), e]]), Lr = (t) => Q((e) => {
  e.add("cyl12", "#6b4a2f", u(-0.035, 0, 0, 0, t * 2, 0.07, t * 2, 0, -Math.PI / 2), 0), e.add("cyl12", "#856043", u(-0.04, 0, 0, 0, t * 1.5, 0.08, t * 1.5, 0, -Math.PI / 2), 0), e.add("cyl8", "#4a3526", u(-0.06, 0, 0, 0, 0.09, 0.12, 0.09, 0, -Math.PI / 2), 0);
}), rl = {
  // armas (a mão na origem, o cabo para +y, a ponta ou o fio para +y/+z, como as ferramentas)
  // lança longa (hasta): a mão a uns 40% do comprimento (de perto a estocada não deixa um cabo enorme para trás); em pé, ela
  // sobe na mão até o conto encostar no chão (HASTA_UP)
  hasta: Q((t) => {
    t.add("cyl5", vm, u(0, -0.95, 0, 0, 0.042, 2.3, 0.042), 0), t.add("cone4", "#b8b4aa", u(0, 1.33, 0, 0, 0.085, 0.29, 0.085), 0), t.add("cone4", wt, u(0, -0.95, 0, 0, 0.05, 0.1, 0.05, Math.PI), 0);
  }),
  javelin: Q((t) => {
    t.add("cyl5", "#8a6a48", u(0, -0.45, 0, 0, 0.03, 1.42, 0.03), 0), t.add("cyl5", "#8d9096", u(0, 0.9, 0, 0, 0.018, 0.16, 0.018), 0), t.add("cone4", "#a9adb3", u(0, 1.04, 0, 0, 0.05, 0.16, 0.05), 0);
  }),
  gladius: Q((t) => {
    t.add("ico", "#8a6a44", u(0, -0.11, 0, 0, 0.065, 0.055, 0.065), 0), t.add("cyl5", "#d6cbb2", u(0, -0.1, 0, 0, 0.042, 0.17, 0.042), 0), t.add("box", "#8a6a44", u(0, 0.07, 0, 0, 0.05, 0.04, 0.13), 0), t.add("box", gi, u(0, 0.11, 0, 0, 0.022, 0.31, 0.072), 0), t.add("cone4", gi, u(0, 0.42, 0, Math.PI / 4, 0.06, 0.1, 0.06), 0);
  }),
  longsword: Q((t) => {
    t.add("ico", "#6b4a2f", u(0, -0.14, 0, 0, 0.06, 0.05, 0.06), 0), t.add("cyl5", "#4a3326", u(0, -0.13, 0, 0, 0.042, 0.2, 0.042), 0), t.add("box", "#6f7276", u(0, 0.07, 0, 0, 0.045, 0.035, 0.12), 0), t.add("box", gi, u(0, 0.1, 0, 0, 0.02, 0.6, 0.058), 0), t.add("cone4", gi, u(0, 0.7, 0, Math.PI / 4, 0.045, 0.05, 0.045), 0);
  }),
  // escudos (o centro na origem, a frente para +z)
  aspis: Q((t) => {
    t.add("cyl12", Dr, u(0, 0, -0.03, 0, 0.72, 0.05, 0.72, Math.PI / 2), 0), t.add("cyl12", bi, u(0, 0, -0.01, 0, 0.62, 0.06, 0.62, Math.PI / 2), 0);
  }),
  emblem: Q((t) => {
    t.add("cyl8", "#ffffff", u(0, 0, 0.045, 0, 0.26, 0.016, 0.26, Math.PI / 2), 0);
  }),
  // na cor do time
  parma: Q((t) => {
    t.add("cyl12", Dr, u(0, 0, -0.025, 0, 0.42, 0.035, 0.42, Math.PI / 2), 0), t.add("cyl12", "#8a6a44", u(0, 0, -0.02, 0, 0.36, 0.04, 0.36, Math.PI / 2), 0), t.add("hemi", bi, u(0, 0, 0.015, 0, 0.11, 0.08, 0.11, Math.PI / 2), 0);
  }),
  // escudo comprido e curvo (scutum): quatro tábuas num arco, na cor do time; o umbo de ferro e a faixa do meio à parte
  scutum: Q((t) => {
    for (let a = 0; a < 4; a++) {
      const o = (a - 1.5) * 0.28;
      t.add("box", "#ffffff", u(Math.sin(o) * 0.45, -0.39, Math.cos(o) * 0.45 - 0.45, o, 0.127, 0.78, 0.03), 0);
    }
  }),
  scutumTrim: Q((t) => {
    t.add("box", wt, u(0, -0.36, 0.014, 0, 0.034, 0.72, 0.02), 0), t.add("hemi", "#9ea3a8", u(0, 0, 0.012, 0, 0.15, 0.08, 0.15, Math.PI / 2), 0);
  }),
  // escudo oval dos gauleses (pintado: a cor vem da instância; a faixa e o umbo escuros continuam escuros)
  oval: Q((t) => {
    t.add("cyl12", "#ffffff", u(0, 0, -0.02, 0, 0.42, 0.035, 0.76, Math.PI / 2), 0), t.add("box", "#4a3a2a", u(0, -0.34, 0.012, 0, 0.034, 0.68, 0.02), 0), t.add("cyl8", "#4c4c4c", u(0, 0, 0.012, 0, 0.13, 0.05, 0.13, Math.PI / 2), 0);
  }),
  // cabeça (a origem no centro da cabeça; o rosto para +z; o alto do capacete fica a 0,17)
  crest: Q((t) => {
    for (const e of [0.45, 0.12, -0.21, -0.54, -0.87, -1.2]) t.add("box", "#ffffff", u(0, 0.03 + Math.cos(e) * 0.125, -0.012 + Math.sin(e) * 0.125, 0, 0.034, 0.085 - Math.max(0, -e - 0.6) * 0.06, 0.085, e), 0);
  }),
  // crista de crina: um arco por cima do capacete, da testa à nuca (cor da instância)
  plumes: Q((t) => {
    t.add("cyl5", wt, u(0, 0.15, -5e-3, 0, 0.05, 0.06, 0.05), 0), [-1, 0, 1].forEach((e) => t.add("box", e ? "#7d3a92" : "#26212a", u(e * 0.03, 0.19, -5e-3, 0, 0.028, 0.25, 0.014, 0, -e * 0.16), 0)), t.add("box", wt, u(0, -0.04, -0.12, 0, 0.24, 0.05, 0.06, 0.4), 0);
  }),
  // botão do capacete, três penas em pé e a aba da nuca
  knob: Q((t) => {
    t.add("cyl5", wt, u(0, 0.15, -5e-3, 0, 0.05, 0.06, 0.05), 0), t.add("box", wt, u(0, -0.04, -0.12, 0, 0.24, 0.05, 0.06, 0.4), 0);
  }),
  wolfhood: Q((t) => {
    const e = "#77706a", a = "#5f5952";
    t.add("box", e, u(0, 0.075, 0.07, 0, 0.1, 0.075, 0.18), 0), t.add("box", a, u(0, 0.07, 0.165, 0, 0.07, 0.055, 0.045), 0), t.add("box", "#1e1c1b", u(0, 0.1, 0.19, 0, 0.035, 0.025, 0.02), 0);
    for (const o of [-1, 1]) t.add("cone4", e, u(o * 0.065, 0.14, -0.01, Math.PI / 4, 0.06, 0.1, 0.04, 0, -o * 0.2), 0);
    t.add("box", a, u(0, -0.3, -0.158, 0, 0.22, 0.36, 0.03, 0.1), 0);
  }),
  mustache: Q((t) => {
    for (const e of [-1, 1])
      t.add("box", "#ffffff", u(e * 0.03, -0.052, 0.103, e * 0.37, 0.055, 0.022, 0.022, 0, e * 0.3), 0), t.add("box", "#ffffff", u(e * 0.057, -0.105, 0.091, e * 0.37, 0.018, 0.06, 0.018), 0);
  }),
  // cor do cabelo
  // corpo (a origem no quadril; o tronco vai de 0 a 0,42; a frente para +z)
  pectoral: Q((t) => {
    t.add("box", bi, u(0, 0.15, 0.1, 0, 0.2, 0.2, 0.03), 0), t.add("box", Dr, u(0, 0.24, 0.108, 0, 0.13, 0.03, 0.03), 0);
    for (const e of [-1, 1]) t.add("box", "#5a3d27", u(e * 0.08, 0.34, 0, 0, 0.04, 0.03, 0.24), 0);
  }),
  mail: Q((t) => {
    t.add("box", "#7c8187", u(0, 0.31, 0, 0, 0.38, 0.12, 0.25), 0), t.add("box", "#6f747a", u(0, 0, 0, 0, 0.36, 0.07, 0.24), 0);
  }),
  // ombreiras e barra da cota de malha
  torque: Xn([[new pc(0.1, 0.018, 4, 12).rotateX(Math.PI / 2).translate(0, 0.43, 0.012), "#dcab3c"]]),
  greave: Q((t) => {
    t.add("box", bi, u(0, -0.42, 0.045, 0, 0.14, 0.22, 0.05), 0);
  }),
  // na perna (a origem no quadril)
  // M4: a armadura de tiras de ferro do legionário (lorica segmentata): faixas em volta do tronco e as placas dos ombros
  segmentata: Q((t) => {
    for (let e = 0; e < 4; e++) t.add("box", e % 2 ? "#9aa0a7" : "#b4b9bf", u(0, 0.07 + e * 0.075, 0, 0, 0.36, 0.06, 0.25), 0);
    for (const e of [-1, 1])
      t.add("box", "#a7adb3", u(e * 0.14, 0.33, 0, 0, 0.14, 0.05, 0.26, 0, e * 0.35), 0), t.add("box", "#8d9399", u(e * 0.17, 0.29, 0, 0, 0.12, 0.04, 0.24, 0, e * 0.55), 0);
    t.add("box", "#c8a24a", u(0, 0.23, 0.128, 0, 0.05, 0.05, 0.02), 0);
  }),
  // M4: a crista atravessada do centurião (de orelha a orelha), na cor do time
  crestT: Q((t) => {
    for (const e of [-1.05, -0.62, -0.2, 0.2, 0.62, 1.05]) t.add("box", "#ffffff", u(Math.sin(e) * 0.13, 0.035 + Math.cos(e) * 0.13, -0.01, 0, 0.09, 0.09 - Math.max(0, Math.abs(e) - 0.7) * 0.07, 0.036, 0, -e), 0);
  }),
  // M4: o capacete cônico do sagitário (o arqueiro do Império, vindo do Oriente): ponta alta e a proteção do pescoço
  conico: Q((t) => {
    t.add("cone7", "#a9a294", u(0, 0.07, 0, 0, 0.27, 0.2, 0.27), 0), t.add("box", "#8d877a", u(0, -0.05, -0.1, 0, 0.22, 0.08, 0.05, 0.35), 0);
  }),
  // escorpião (virado para +z): carrinho de duas rodas com pés na frente, poste, a calha e a armação das molas de corda
  sBody: Q((t) => {
    for (const e of [-1, 1])
      t.add("box", Ia, u(e * 0.2, 0.17, -0.05, 0, 0.07, 0.07, 0.95), 0), t.add("box", Ia, u(e * 0.2, 0, 0.36, 0, 0.06, 0.2, 0.06), 0);
    t.add("cyl5", "#4a3526", u(0.34, 0.2, -0.32, 0, 0.05, 0.68, 0.05, 0, Math.PI / 2), 0);
    for (const e of [-0.45, 0.36]) t.add("box", Ia, u(0, 0.18, e, 0, 0.46, 0.06, 0.06), 0);
    t.add("box", ca, u(0, 0.2, 0.02, 0, 0.1, 0.5, 0.1), 0), t.add("cyl8", ca, u(0, 0.68, 0.02, 0, 0.22, 0.05, 0.22), 0), t.add("box", Ia, u(0, 0.73, -0.06, 0, 0.12, 0.1, 1.04), 0), t.add("box", "#a07c55", u(0, 0.83, -0.12, 0, 0.05, 0.015, 0.86), 0);
    for (const e of [0.72, 1]) t.add("box", ca, u(0, e, 0.22, 0, 0.56, 0.06, 0.1), 0);
    for (const e of [-0.27, -0.06, 0.06, 0.27]) t.add("box", ca, u(e, 0.72, 0.22, 0, 0.05, 0.34, 0.1), 0);
    for (const e of [-1, 1]) {
      t.add("cyl8", sl, u(e * 0.165, 0.72, 0.22, 0, 0.085, 0.34, 0.085), 0);
      for (const a of [0.705, 1.045]) t.add("cyl8", wt, u(e * 0.165, a, 0.22, 0, 0.13, 0.03, 0.13), 0);
    }
    t.add("cyl8", "#5e4431", u(0.13, 0.88, -0.5, 0, 0.09, 0.26, 0.09, 0, Math.PI / 2), 0);
    for (const e of [-1, 1]) t.add("box", ca, u(e * 0.15, 0.8, -0.5, 0, 0.03, 0.16, 0.03), 0);
  }),
  sPlate: Q((t) => {
    t.add("box", "#ffffff", u(0, 0.36, 0.3, 0, 0.5, 0.3, 0.025), 0);
  }),
  // escudo da frente, na cor do time
  sArm: Q((t) => {
    t.add("box", Ia, u(0.15, -0.02, 0, 0, 0.3, 0.045, 0.04), 0), t.add("box", wt, u(0.29, -0.025, 0, 0, 0.03, 0.05, 0.05), 0);
  }),
  sString: il(0.012, "#e2dccb"),
  sBolt: Zc,
  sWheel: Lr(0.2),
  // balista (virada para +z): armação grande de quatro rodas, a calha inclinada, a armação das molas na frente e a manivela atrás
  bBody: Q((t) => {
    for (const e of [-1, 1]) t.add("box", Ia, u(e * 0.4, 0.26, -0.02, 0, 0.1, 0.1, 1.6), 0);
    for (const e of [-0.74, 0, 0.7]) t.add("box", Ia, u(0, 0.27, e, 0, 0.9, 0.08, 0.1), 0);
    for (const e of [-1, 1]) for (const a of [-0.55, 0.55]) t.add("cyl5", "#4a3526", u(e * 0.52, 0.26, a, 0, 0.06, 0.2, 0.06, 0, e * Math.PI / 2), 0);
    for (const e of [-1, 1]) t.add("box", ca, u(e * 0.12, 0.33, 0.05, 0, 0.1, 0.55, 0.1), 0);
    t.add("box", ca, u(0, 0.33, -0.5, 0, 0.1, 0.5, 0.1, -0.3), 0), t.add("box", Ia, u(0, 0.84, 0.04, 0, 0.22, 0.12, 1.72, -0.06), 0), t.add("box", "#a07c55", u(0, 0.955, 0.02, 0, 0.12, 0.02, 1.5, -0.06), 0);
    for (const e of [0.8, 1.32]) t.add("box", ca, u(0, e, 0.62, 0, 1.12, 0.1, 0.16), 0);
    for (const e of [-0.54, -0.13, 0.13, 0.54]) t.add("box", ca, u(e, 0.8, 0.62, 0, 0.1, 0.62, 0.16), 0);
    for (const e of [-1, 1]) {
      t.add("cyl8", sl, u(e * 0.335, 0.8, 0.62, 0, 0.17, 0.62, 0.17), 0);
      for (const a of [0.78, 1.4]) t.add("cyl8", wt, u(e * 0.335, a, 0.62, 0, 0.25, 0.05, 0.25), 0);
    }
    t.add("cyl8", "#5e4431", u(0.26, 0.99, -0.72, 0, 0.13, 0.52, 0.13, 0, Math.PI / 2), 0);
    for (const e of [-1, 1])
      t.add("box", ca, u(e * 0.3, 0.84, -0.72, 0, 0.035, 0.3, 0.035), 0), t.add("box", ca, u(e * 0.3, 0.99, -0.87, 0, 0.035, 0.3, 0.035, Math.PI / 2), 0);
  }),
  bPlate: Q((t) => {
    for (const e of [-1, 1]) t.add("box", "#ffffff", u(e * 0.462, 0.2, -0.02, 0, 0.025, 0.16, 1), 0);
    t.add("box", "#ffffff", u(0, 0.46, 0.715, 0, 0.88, 0.26, 0.025), 0);
  }),
  // tábuas na cor do time
  bArm: Q((t) => {
    t.add("box", Ia, u(0.25, -0.045, 0, 0, 0.5, 0.09, 0.08), 0), t.add("box", wt, u(0.48, -0.05, 0, 0, 0.05, 0.1, 0.09), 0);
  }),
  bString: il(0.022, "#e2dccb"),
  bStone: Qc,
  bWheel: Lr(0.26),
  // trouxa de prata nas costas (M3): saco claro amarrado, com pedras de prata por cima (material que brilha)
  prataCarga: Q((t) => {
    t.add("box", "#e9edf2", u(0, -0.13, 0, 0, 0.26, 0.24, 0.15), 0), t.add("box", "#b9c0c9", u(0, 0.07, 0, 0, 0.27, 0.03, 0.16), 0);
    for (const [e, a, o] of [[-0.07, 0.01, 0.1], [0.05, -0.02, 0.12], [0, 0.03, 0.08]]) t.add("ico", "#ffffff", u(e, 0.11, a, e * 9, o, o * 0.8, o), 0);
  }),
  // D46: a trouxa de ouro do Egito: a mesma trouxa clara, com as pedras douradas
  ouroCarga: Q((t) => {
    t.add("box", "#e9e2d0", u(0, -0.13, 0, 0, 0.26, 0.24, 0.15), 0), t.add("box", "#b9a988", u(0, 0.07, 0, 0, 0.27, 0.03, 0.16), 0);
    for (const [e, a, o] of [[-0.07, 0.01, 0.1], [0.05, -0.02, 0.12], [0, 0.03, 0.08]]) t.add("ico", "#f0c24a", u(e, 0.11, a, e * 9, o, o * 0.8, o), 0);
  }),
  // ── D46: o Egito ──
  // o machado de meia-lua (o "machado épsilon", de cobre), preso no alto do cabo
  // (a lâmina é meio disco: o lado reto preso no cabo pelas amarras, a meia-lua do fio para a frente)
  machadoEg: Q((t) => {
    t.add("cyl5", "#7a5a3c", u(0, -0.1, 0, 0, 0.045, 0.7, 0.045), 0), t.addGeo(fm, "#d08f4f", u(0, 0.45, 0.015, 0, 0.03, 0.36, 0.42), 0);
    for (const e of [0.31, 0.43, 0.55]) t.add("box", "#5e4431", u(0, e, 0.012, 0, 0.06, 0.035, 0.06), 0);
  }),
  // o khopesh: o punho, um pedaço reto de bronze e a lâmina em forma de foice, com o gancho para a frente
  khopesh: Q((t) => {
    t.add("cyl5", "#4a3326", u(0, -0.1, 0, 0, 0.045, 0.18, 0.045), 0), t.add("box", "#b98a4a", u(0, 0.08, 0, 0, 0.035, 0.22, 0.05), 0), t.add("box", "#c99a58", u(0, 0.29, 0, 0, 0.03, 0.2, 0.07, 0.45), 0), t.add("box", "#c99a58", u(0, 0.47, 0.085, 0, 0.03, 0.17, 0.07, 1.25), 0);
  }),
  // o escudo egípcio: alto, de topo redondo; a frente na cor do time (pintada por instância)
  egipcio: Q((t) => {
    t.add("box", "#ffffff", u(0, -0.38, -0.02, 0, 0.42, 0.52, 0.03), 0), t.add("cyl12", "#ffffff", u(0, 0.14, -0.026, 0, 0.42, 0.024, 0.42, Math.PI / 2), 0);
  }),
  // a borda de couro e as manchas do couro de vaca (por cima da frente)
  egipcioBorda: Q((t) => {
    t.add("box", "#5e4431", u(0, -0.395, -0.02, 0, 0.44, 0.03, 0.036), 0);
    for (const e of [-1, 1]) t.add("box", "#5e4431", u(e * 0.21, -0.38, -0.02, 0, 0.026, 0.52, 0.036), 0);
    for (const [e, a, o] of [[-0.09, -0.14, 0.11], [0.08, 0.06, 0.08], [0.07, -0.27, 0.07]]) t.add("cyl8", "#3a2c22", u(e, a, -6e-3, 0, o, 0.012, o * 0.8, Math.PI / 2), 0);
  }),
  // o colar largo (usekh) nos ombros, na cor do time; o do faraó, de ouro e azul
  colar: Q((t) => {
    t.add("cyl12", "#ffffff", u(0, 0.37, 0, 0, 0.44, 0.05, 0.3), 0);
  }),
  colarOuro: Q((t) => {
    t.add("cyl12", "#d9b04a", u(0, 0.37, 0, 0, 0.46, 0.05, 0.32), 0), t.add("cyl12", "#2f5fa8", u(0, 0.38, 0, 0, 0.34, 0.05, 0.22), 0);
  }),
  // a pena dos arqueiros núbios e dos medjay, presa atrás da cabeça
  pena: Q((t) => {
    t.add("box", "#f1ece0", u(0, 0.08, -0.1, 0, 0.035, 0.24, 0.015, -0.35), 0), t.add("box", "#3a3530", u(0, 0.3, -0.18, 0, 0.036, 0.05, 0.016, -0.35), 0);
  }),
  // o capacete dos sherden: dois chifres curvos e o disco no alto (o capacete é o de bronze de sempre)
  chifresElmo: Q((t) => {
    for (const e of [-1, 1])
      t.add("cone4", "#ece2c8", u(e * 0.11, 0.07, 0, 0, 0.06, 0.2, 0.06, 0, -e * 1), 0), t.add("cone4", "#ece2c8", u(e * 0.27, 0.18, 0, 0, 0.045, 0.13, 0.045, 0, -e * 0.15), 0);
    t.add("cyl8", wt, u(0, 0.16, 0, 0, 0.05, 0.08, 0.05), 0), t.add("cyl8", "#d9b04a", u(0, 0.24, -0.015, 0, 0.13, 0.03, 0.13, Math.PI / 2), 0);
  }),
  // o khat: o lenço preso na testa que cobre a cabeça e fica fofo atrás, preso na nuca. O que cobre a cabeça é o próprio
  // cabelo pintado da cor do lenço (`cap`, no look): esta peça é só a parte fofa de trás e a ponta que cai até a nuca
  khat: Q((t) => {
    t.add("box", "#ffffff", u(0, -0.08, -0.105, 0, 0.27, 0.22, 0.1, 0.12), 0), t.add("box", "#ffffff", u(0, -0.2, -0.15, 0, 0.13, 0.14, 0.05, 0.18), 0);
  }),
  // a coroa azul de guerra (khepresh) do faraó, com bolinhas de ouro e o ureu (a cobra de ouro) na frente
  khepresh: Q((t) => {
    t.add("ico", "#2c4f9a", u(0, 0.12, -0.02, 0, 0.3, 0.38, 0.32), 0);
    for (const [e, a, o] of [[0.07, 0.2, 0.12], [-0.08, 0.26, 0.1], [0.02, 0.32, 0.06], [-0.1, 0.14, 0.14], [0.11, 0.1, 0.12]]) t.add("ico", "#e6c160", u(e, a, o, 0, 0.035, 0.035, 0.035), 0);
    t.add("cone4", "#e6c160", u(0, 0.05, 0.16, 0, 0.045, 0.12, 0.045), 0);
  }),
  // a aljava nas costas, com as penas das flechas aparecendo
  aljava: Q((t) => {
    t.add("cyl8", "#8a5a34", u(0.06, 0.04, -0.15, 0, 0.11, 0.42, 0.11, 0, -0.35), 0);
    for (const e of [-0.025, 0.025]) t.add("box", "#e8e2d4", u(0.2 + e, 0.42, -0.15 + e, 0, 0.012, 0.1, 0.05, 0, -0.35), 0);
  }),
  // o carro de guerra (virado para +z; o piso na altura 0, o eixo das rodas atrás, a lança subindo até a canga dos cavalos)
  carroCaixa: Q((t) => {
    t.add("box", "#7a5a3c", u(0, -0.04, 0, 0, 0.78, 0.05, 0.6), 0), t.add("box", "#5e4431", u(0, -0.06, -0.18, 0, 1, 0.06, 0.06), 0);
    const e = 0.3, a = -0.03, o = gn - Hs + 0.05, s = 0.5, i = Math.hypot(o - e, s - a);
    t.add("box", "#6e4f37", u(0, (a + s) / 2, (e + o) / 2, 0, 0.06, 0.06, i, -Math.atan2(s - a, o - e)), 0), t.add("box", "#6e4f37", u(0, s - 0.03, o, 0, Jc * 2 + 0.3, 0.06, 0.07), 0);
    for (const r of [-1, 1]) t.add("cyl5", "#6e4f37", u(r * 0.36, 0, 0.27, 0, 0.04, 0.5, 0.04), 0);
  }),
  // os painéis da frente e dos lados do carro (na cor do time; os do faraó, de ouro)
  carroPainel: Q((t) => {
    t.add("box", "#ffffff", u(0, 0, 0.28, 0, 0.74, 0.46, 0.04), 0);
    for (const e of [-1, 1]) t.add("box", "#ffffff", u(e * 0.37, 0, 0.02, 0, 0.04, 0.34, 0.52), 0);
  }),
  carroRoda: Lr(0.44)
}, ym = /* @__PURE__ */ new Set(["emblem", "scutum", "oval", "crest", "crestT", "mustache", "sPlate", "bPlate", "egipcio", "colar", "khat", "carroPainel"]), xm = { sBody: 48, sPlate: 48, sArm: 96, sString: 96, sBolt: 48, sWheel: 96, bBody: 48, bPlate: 48, bArm: 96, bString: 96, bStone: 48, bWheel: 192, greave: 512, carroCaixa: 64, carroPainel: 64, carroRoda: 128, khepresh: 16, colarOuro: 16, chifresElmo: 128 }, km = { hasta: "spear", javelin: "spear", gladius: "sword", longsword: "sword", khopesh: "sword" }, jr = (t) => t && km[t] || t, Mm = { spear: 1.4, hasta: 1.6, javelin: 1.2 }, Am = { aspis: [-0.05, -0.26, 0.2], parma: [0.04, -0.24, 0.14], scutum: [0.02, -0.27, 0.19], oval: [0.03, -0.24, 0.16], egipcio: [0.02, -0.25, 0.17] }, Ds = /* @__PURE__ */ new Set(["horseman", "eques", "ala"]), Vs = /* @__PURE__ */ new Set(["carro", "farao"]), nl = {
  // a espada longa: o braço fica alto e o pulso deita a lâmina, que cai em cima da borda do escudo, do lado do ombro (longe
  // da cabeça)
  longsword: { up: -2.75, end: -2.3, wrist: 1.9, spin: 0.1, rz: 0, L: 0.75 },
  gladius: { up: -2.65, end: -1.35, wrist: 0.9, spin: 0.2, rz: -0.15, L: 0.48 },
  // D46: o khopesh (a lâmina sobe reta e faz a curva da foice, com o gancho para a frente) e o machado de meia-lua (o cabo e o
  // fio da lâmina larga): pts são os pontos (altura, frente) da arma que podem encostar no outro
  khopesh: { up: -2.65, end: -1.35, wrist: 0.9, spin: 0.2, rz: -0.15, L: 0.53, pts: [[0.14, 0], [0.22, 0], [0.3, 5e-3], [0.38, 0.045], [0.45, 0.08], [0.49, 0.14], [0.52, 0.2], [0.53, 0.24]] },
  machadoEg: { up: -2.7, end: -1.4, wrist: 0.75, spin: 0, rz: -0.15, L: 0.62, pts: [[0.15, 0], [0.3, 0], [0.45, 0], [0.6, 0], [0.3, 0.12], [0.38, 0.19], [0.45, 0.225], [0.52, 0.19], [0.6, 0.12]] }
}, fa = {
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
  hipopotamo: { body: [0.86, 0.76, 1.5], leg: 0.3, legW: 0.2, head: [0.46, 0.4, 0.56], neck: 0.08, tail: [0.06, 0.18, 0.06], color: ["#9a7f80", "#a58a8a", "#8e7476"], redondo: !0 }
}, ed = fa.horse.leg + fa.horse.body[1], xo = (t) => t * t * (3 - 2 * t);
function Wo(t, e, a) {
  if (t < 0.12) return a - 0.12 * Math.sin(t / 0.12 * Math.PI);
  if (t < 0.68) return a + (e - a) * xo((t - 0.12) / 0.56);
  if (t < 0.8) return e;
  const o = (t - 0.8) / 0.2;
  return e + (a - e) * o * o;
}
const Ko = (t) => t > 0.85 ? (t - 0.85) / 0.15 : t < 0.15 ? 1 - t / 0.15 : 0, bn = 2.6;
function td(t) {
  const e = H[t]?.key ?? "";
  if (Vs.has(e)) return Us + 0.62;
  if (Ds.has(e)) return fa.horse.leg + fa.horse.body[1] * 0.5;
  if (e === "ram") return 0.6;
  if (e === "scorpio") return 0.75;
  if (e === "ballista") return 0.85;
  const a = fa[e];
  return a ? a.leg + a.body[1] * 0.5 : 0.72;
}
function zm(t) {
  const e = H[t]?.key ?? "";
  if (Vs.has(e)) return Us + 1.15;
  if (Ds.has(e)) return ed + 0.1;
  if (e === "ram" || e === "ariete_coberto") return e === "ram" ? 1.15 : 1.45;
  if (e === "scorpio") return 1.08;
  if (e === "ballista") return 1.45;
  const a = fa[e];
  return a ? a.leg + a.body[1] + 0.06 : 1.15;
}
const so = (t) => {
  let e = Math.imul(t ^ 2654435769, 2246822507);
  return e ^= e >>> 13, e = Math.imul(e, 3266489909), ((e ^ e >>> 16) >>> 0) / 4294967296;
}, At = (t, e) => t[Math.floor(e * t.length) % t.length];
class $m {
  constructor(e = 720, a = 160) {
    y(this, "group", new Go());
    y(this, "hm", {});
    y(this, "am", {});
    y(this, "rm", {});
    y(this, "slotR");
    y(this, "maxR", 48);
    y(this, "ring");
    y(this, "barBg");
    y(this, "barFg");
    y(this, "slotH");
    y(this, "slotA");
    y(this, "lookKey", []);
    y(this, "heading", new Float32Array(4096));
    y(this, "phase", new Float32Array(4096));
    y(this, "lastP", new Float32Array(4096));
    y(this, "lastCd", new Int16Array(4096));
    y(this, "lastCarry", new Int16Array(4096));
    // para o som: golpe, ataque e entrega
    /** muros (D35): a peça do muro na frente de quem ataca (troncos ou pedras): a que distância (do centro de quem ataca) e até
     *  que altura ela vai. O golpe, a estocada e a mordida param ali: os troncos ficam no meio do terreno do bloco, não na
     *  borda. Guardado por unidade (quem ataca fica parado: a conta é feita uma vez) */
    y(this, "muroFrente", /* @__PURE__ */ new Map());
    y(this, "m", { b: new bt(), hip: new bt(), tor: new bt(), l: new bt(), t: new bt(), al: new bt(), ar: new bt(), hd: new bt(), lgL: new bt(), lgR: new bt() });
    /** peças do M3 (XGEO): cada uma desenha só quem a usa; xn = quantas neste quadro */
    y(this, "xm", {});
    y(this, "xn", {});
    /** M3: onde cada pessoa estava no último quadro (corpo, cabeça e escudo): a espada do M3 e a mordida dos bichos param nela
     *  em vez de atravessar. vq: o quadro; vb: pé (x, y, z), giro, escala; vh: cabeça (x, y, z), raio, altura da crista;
     *  ve: escudo (tipo, centro, eixos do lado, de cima e da frente, meia largura, quanto sobe e quanto desce do centro) */
    y(this, "quadro", 0);
    y(this, "vq", new Int32Array(4096).fill(-9));
    y(this, "vb", new Float32Array(4096 * 5));
    y(this, "vh", new Float32Array(4096 * 5));
    y(this, "ve", new Float32Array(4096 * 16));
    /** o golpe das espadas do M3 contra uma pessoa: o ângulo do braço em que a lâmina encosta nela (guardado por unidade) */
    y(this, "lamina", /* @__PURE__ */ new Map());
    /** M3: meio passo para trás de quem golpeia com a espada longa (ou o gládio) uma pessoa muito perto, só no desenho (vai e
     *  volta aos poucos): colado, a lâmina comprida batia logo na borda do escudo dele, quase sem descer */
    y(this, "recuo", new Float32Array(4096));
    y(this, "e", new mc());
    y(this, "q", new fs());
    y(this, "p", new Re());
    y(this, "s", new Re());
    y(this, "v", new Re());
    y(this, "c", new vt());
    /** as cores das peças pintadas, já lidas (ler o texto da cor a cada quadro, para centenas de soldados, pesa no celular) */
    y(this, "cores", /* @__PURE__ */ new Map());
    y(this, "_s0", new bt());
    y(this, "_s1", new bt());
    y(this, "_s2", new bt());
    y(this, "_sp", new Re());
    y(this, "_za", new Re(0, 0, 1));
    y(this, "_d", new Re());
    y(this, "_cq", new fs());
    y(this, "_cp", new Re());
    y(this, "_cs", new Re());
    this.maxH = e, this.maxA = a;
    const o = mt({}, { NO_SNOW: "" }), s = mt({ vertexColors: !0 }, { NO_SNOW: "" });
    for (const l in Br) {
      const c = l === "leg" || l === "arm" ? e * 2 : e, d = !!Br[l].attributes.color, h = new et(Br[l], d ? s : o, c);
      h.instanceMatrix.setUsage(qt), h.frustumCulled = !1, h.castShadow = !0, h.count = 0;
      for (let f = 0; f < c; f++) h.setColorAt(f, this.c.set("#ffffff"));
      this.group.add(h), this.hm[l] = h;
    }
    for (const l in ol) {
      const c = l === "leg" ? a * 4 : a, d = ["head", "ears", "antlers", "horns", "tusks", "chifres"].includes(l), h = new et(ol[l], d ? s : o, c);
      h.instanceMatrix.setUsage(qt), h.frustumCulled = !1, h.castShadow = !0, h.count = 0;
      for (let f = 0; f < c; f++) h.setColorAt(f, this.c.set("#ffffff"));
      this.group.add(h), this.am[l] = h;
    }
    for (const l in Fr) {
      const c = l === "wheel" ? this.maxR * 4 : this.maxR, d = !!Fr[l].attributes.color, h = new et(Fr[l], d ? s : o, c);
      h.instanceMatrix.setUsage(qt), h.frustumCulled = !1, h.castShadow = !0, h.count = 0;
      for (let f = 0; f < c; f++) h.setColorAt(f, this.c.set(l === "wheel" ? "#6b4a2f" : "#ffffff"));
      this.group.add(h), this.rm[l] = h;
    }
    const i = oi(new Nn({ vertexColors: !0, specular: "#ffffff", shininess: 70, emissive: "#3a3e45", flatShading: !0 }), { NO_SNOW: "" });
    for (const l in rl) {
      const c = xm[l] ?? e, d = new et(rl[l], l === "prataCarga" || l === "ouroCarga" ? i : s, c);
      if (d.instanceMatrix.setUsage(qt), d.frustumCulled = !1, d.castShadow = !0, d.count = 0, ym.has(l)) for (let h = 0; h < c; h++) d.setColorAt(h, this.c.set("#ffffff"));
      this.group.add(d), this.xm[l] = d, this.xn[l] = 0;
    }
    this.slotR = new Int32Array(this.maxR).fill(-1);
    const r = new gc(0.36, 0.46, 28).rotateX(-Math.PI / 2);
    this.ring = new et(r, new Ro({ color: 16777215, transparent: !0, opacity: 0.95, depthWrite: !1, toneMapped: !1 }), e);
    const n = new br(1, 0.11);
    this.barBg = new et(n, new Ro({ color: 1711900, transparent: !0, opacity: 0.75, depthTest: !1, toneMapped: !1 }), 400), this.barFg = new et(n.clone().translate(0.5, 0, 0), new Ro({ color: 16777215, transparent: !0, opacity: 1, depthTest: !1, toneMapped: !1 }), 400);
    for (const l of [this.ring, this.barBg, this.barFg])
      l.instanceMatrix.setUsage(qt), l.frustumCulled = !1, l.count = 0, this.group.add(l);
    this.ring.renderOrder = 5, this.barBg.renderOrder = 8, this.barFg.renderOrder = 9;
    for (let l = 0; l < e; l++) this.ring.setColorAt(l, this.c.set("#9dffc4"));
    for (let l = 0; l < 400; l++) this.barFg.setColorAt(l, this.c.set("#6fe08a"));
    this.slotH = new Int32Array(e).fill(-1), this.slotA = new Int32Array(a).fill(-1);
  }
  /** d: distância até a face da peça; top: até onde ela vai (as pontas dos troncos são finas e escapam dos raios: vale a
   *  altura do modelo, menor na obra); esp: a grossura (a paliçada é uma fileira de troncos; a muralha ocupa o bloco) */
  frenteMuro(e, a, o, s, i, r) {
    const n = `${o}|${Math.round(s * 50)}|${Math.round(i * 50)}|${Math.round(r * 50)}|${e.done[o]}|${e.work[o] >> 5}`, l = this.muroFrente.get(a);
    if (l && l.k === n) return l;
    const c = Math.sin(r), d = Math.cos(r), h = he[e.kind[o] - ve], f = h.key === "palisade", m = h.key === "tufa";
    let g = 1 / 0;
    for (const M of [0.1, 0.3, 0.55, 0.8]) {
      const k = Il(e, o, s, i, c, d, M * (e.done[o] ? 1 : 0.3));
      k !== null && k < g && (g = k);
    }
    const p = e.done[o] ? 1 : Math.max(0.12, Math.min(1, e.work[o] / (h.time * 100))), v = { k: n, d: g, top: zp(h.key) * p, esp: f ? 0.26 : m ? 0.74 : 1 };
    return this.muroFrente.set(a, v), this.muroFrente.size > 512 && this.muroFrente.clear(), v;
  }
  /** o muro (de qualquer dono) até 2 m na frente de quem atira: a lança na mão sobe por cima dele (D35) */
  muroNaFrente(e, a, o, s, i) {
    const r = Math.sin(i), n = Math.cos(i), l = e.size;
    for (let c = 0.2; c <= 2; c += 0.2) {
      const d = Math.floor(o + r * c), h = Math.floor(s + n * c);
      if (d < 0 || h < 0 || d >= l || h >= l) return null;
      const f = e.bAt[h * l + d] - 1;
      if (f >= 0 && e.isBuilding(f) && e.bdef(f).wall) {
        const m = this.frenteMuro(e, a, f, o, s, i);
        return m.d < 3 ? m : null;
      }
    }
    return null;
  }
  trs(e, a, o, s, i = 0, r = 0, n = 0, l = 1, c = l, d = l) {
    return this.e.set(i, r, n, "YXZ"), this.q.setFromEuler(this.e), this.p.set(a, o, s), this.s.set(l, c, d), e.compose(this.p, this.q, this.s);
  }
  /** uma peça do M3 neste quadro (col: a cor, nas pintadas por instância) */
  put(e, a, o) {
    const s = this.xm[e], i = this.xn[e];
    !s || i >= s.instanceMatrix.count || (s.setMatrixAt(i, a), o !== void 0 && s.instanceColor && s.setColorAt(i, this.cor(o)), this.xn[e] = i + 1);
  }
  cor(e) {
    let a = this.cores.get(e);
    return a || (a = new vt(e), this.cores.set(e, a)), a;
  }
  /** a ferramenta na mão: as de sempre têm uma vaga por pessoa; as armas do M3 são peças à parte */
  tool(e, a, o) {
    Or.includes(a) ? this.hm[a].setMatrixAt(e, o) : this.put(a, o);
  }
  look(e, a) {
    const o = so(a * 7 + 1), s = so(a * 13 + 5), i = e.owner[a], r = i >= 0 && i < e.players.length ? e.players[i].era : 0, n = i === Ot ? "#4f6b4a" : e.players[i]?.color ?? "#888", l = H[e.kind[a]].key, c = At(Q0, o), d = At(el, s), h = At(mm, o), f = At(pm, s), m = At(hm, s), g = At(tl, o), p = { skin: c, hair: d, tunic: m, skirt: n, legs: c, arms: c, weapon: null, shield: null, bigHair: !1, sc: 0.95 + o * 0.08, team: n };
    switch (l) {
      case "villager":
        return { ...p, tunic: r >= 3 ? At(bm, s) : r ? g : m, arms: r ? c : m };
      case "warrior":
        return { ...p, tunic: n, skirt: m, weapon: "club", sc: 1.02 };
      case "axeman":
        return { ...p, tunic: n, skirt: g, weapon: "axe", sc: 1.04 };
      case "hunter":
        return { ...p, weapon: "spear" };
      case "archer":
        return { ...p, tunic: n, skirt: g, weapon: "bow" };
      case "spearman":
        return { ...p, tunic: n, skirt: g, weapon: "spear", shield: r >= 2 ? wt : "#8a6a44", sc: 1.04, helmet: r >= 2 };
      case "swordsman":
        return { ...p, tunic: n, skirt: g, weapon: "sword", shield: "#8a6a44", sc: 1.05, helmet: !0 };
      case "slinger":
        return { ...p, tunic: g, skirt: n, weapon: "sling", sc: 0.98 };
      case "horseman":
        return { ...p, tunic: n, skirt: g, weapon: "spear", helmet: !0, sc: 1 };
      case "barbarian":
        return { ...p, tunic: At(["#4f6b4a", "#6b5a3a", "#3f5a6a"], o), skirt: "#5a4d3c", legs: "#5a4d3c", weapon: "spear", shield: At(["#3f6a4a", "#8a6a3a"], s), hair: At(["#c48a4a", "#8a5a2a", "#d9a35f"], o), bigHair: !0, sc: 1.05 };
      // ── M3 ──
      // hoplita (Reino): lança longa, escudo redondo grande de bronze com o emblema do time, capacete de bronze com crista
      // de crina na cor do time e caneleiras de bronze
      case "hoplite":
        return { ...p, tunic: n, skirt: g, weapon: "hasta", shield: wt, shieldKind: "aspis", helmet: !0, sc: 1.05, extras: [["crest", "head", n], ["greave", "legs"]] };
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
        return { ...p, skin: h, arms: h, legs: h, tunic: h, hair: "#17120e", skirt: go, weapon: "machadoEg", shield: n, shieldKind: "egipcio", sc: 1.03, extras: [["colar", "torso", n]] };
      case "lanceiro":
        return { ...p, skin: h, arms: h, legs: h, tunic: h, hair: "#17120e", skirt: go, weapon: "spear", shield: n, shieldKind: "egipcio", sc: 1.02, extras: [["colar", "torso", n]] };
      case "nubio":
        return { ...p, skin: f, arms: f, legs: f, tunic: f, hair: "#120d0a", skirt: n, weapon: "bow", sc: 1, extras: [["pena", "head"], ["colar", "torso", n]] };
      case "medjay":
        return { ...p, skin: f, arms: f, legs: f, tunic: f, hair: "#120d0a", skirt: n, weapon: "javelin", sc: 0.98, extras: [["pena", "head"], ["colar", "torso", n]] };
      case "sherden":
        return { ...p, tunic: n, skirt: go, weapon: "longsword", shield: wt, shieldKind: "aspis", helmet: !0, sc: 1.06, extras: [["chifresElmo", "head"]] };
      case "guarda":
        return { ...p, skin: h, arms: h, legs: h, tunic: h, hair: "#17120e", cap: "#ece6d4", skirt: go, weapon: "machadoEg", shield: n, shieldKind: "egipcio", sc: 1.04, extras: [["khat", "head", "#ece6d4"], ["colar", "torso", n]] };
      case "assiut_lanca":
        return { ...p, skin: h, arms: h, legs: h, tunic: h, hair: "#17120e", skirt: gm, weapon: "hasta", shield: n, shieldKind: "egipcio", sc: 1.03, extras: [["colar", "torso", n]] };
      case "assiut_arco":
        return { ...p, skin: f, arms: f, legs: f, tunic: f, hair: "#120d0a", skirt: n, weapon: "bow", sc: 1, extras: [["pena", "head"], ["aljava", "torso"], ["colar", "torso", n]] };
      case "khopesh":
        return { ...p, skin: h, arms: h, legs: h, tunic: Nr, hair: "#17120e", cap: n, skirt: go, weapon: "khopesh", shield: n, shieldKind: "egipcio", sc: 1.05, extras: [["khat", "head", n]] };
      case "corredor":
        return { ...p, skin: h, arms: h, legs: h, tunic: h, hair: "#17120e", skirt: go, weapon: "spear", shield: n, sc: 0.99, extras: [["colar", "torso", n]] };
      case "arco_composto":
        return { ...p, skin: h, arms: h, legs: h, tunic: Nr, hair: "#17120e", cap: n, skirt: n, weapon: "bow", sc: 1.02, extras: [["khat", "head", n], ["aljava", "torso"]] };
      case "carro":
        return { ...p, skin: h, arms: h, legs: h, tunic: Nr, hair: "#17120e", cap: n, skirt: go, weapon: "bow", sc: 1, extras: [["khat", "head", n]] };
      case "farao":
        return { ...p, skin: h, arms: h, legs: h, tunic: "#f3ecd8", hair: "#17120e", skirt: "#f3ecd8", weapon: "bow", sc: 1.06, extras: [["khepresh", "head"], ["colarOuro", "torso"]] };
      // gaulês (bárbaro do Reino em diante): espada longa, escudo oval pintado, torque de ouro, cabelo grande e bigode
      case "gaul": {
        const v = At(["#c48a4a", "#d9a35f", "#a8733a", "#e0b870"], o);
        return { ...p, tunic: At(["#3f6a4a", "#6a3f3a", "#3f5a7a", "#7a6a3a"], s), skirt: "#5a4d3c", legs: At(["#7a5a3a", "#6a4a3a", "#7a6248"], o), weapon: "longsword", shield: At(["#4f7a5a", "#9a5a3a", "#5a6a8a", "#a08048"], s), shieldKind: "oval", hair: v, bigHair: !0, sc: 1.07, extras: [["torque", "torso"], ["mustache", "head", v]] };
      }
    }
    return p;
  }
  colorHuman(e, a) {
    const o = this.hm, s = this.c;
    o.leg.setColorAt(e * 2, s.set(a.legs)), o.leg.setColorAt(e * 2 + 1, s), o.skirt.setColorAt(e, s.set(a.skirt)), o.torso.setColorAt(e, s.set(a.tunic)), o.arm.setColorAt(e * 2, s.set(a.arms)), o.arm.setColorAt(e * 2 + 1, s), o.head.setColorAt(e, s.set(a.skin)), o.hair.setColorAt(e, s.set(a.cap ?? (a.helmet ? wt : a.hair))), o.shield.setColorAt(e, s.set(a.shield ?? "#888"));
    for (const i in o) o[i].instanceColor && (o[i].instanceColor.needsUpdate = !0);
  }
  speciesOf(e, a) {
    const o = e.kind[a] === Ee ? e.sub[a] : e.kind[a];
    return H[o]?.key ?? "deer";
  }
  update(e, a, o, s, i, r, n, l) {
    const c = e.size, d = e.vis[i], h = this.hm, f = this.am, m = this.rm;
    let g = 0, p = 0, v = 0, M = 0, k = 0;
    for (const x in this.xn) this.xn[x] = 0;
    this.quadro++;
    for (let x = 0; x < e.top; x++) {
      if (!e.alive[x]) continue;
      const A = e.kind[x];
      if (A >= ve) {
        const V = he[A - ve], Y = e.x[x] / 256, ce = e.z[x] / 256;
        if (r && e.owner[x] !== i && !d[Math.floor(ce) * c + Math.floor(Y)]) continue;
        const $e = Ce(e.map, Y, ce), Le = s.has(x);
        Le && v < this.maxH && this.ring.setMatrixAt(v++, u(Y, $e + 0.08, ce, 0, V.size * 0.95, 1, V.size * 0.95)), (Le || e.hp[x] < V.hp) && M < 400 && this.bar(M++, Y, $e + (V.estrada ? 0.7 : 2.3), ce, e.hp[x] / V.hp, V.size * 0.6, l);
        continue;
      }
      const C = (e.px[x] + (e.x[x] - e.px[x]) * a) / 256, z = (e.pz[x] + (e.z[x] - e.pz[x]) * a) / 256;
      if (r && e.owner[x] !== i) {
        const V = Math.floor(C), Y = Math.floor(z);
        if (V < 0 || Y < 0 || V >= c || Y >= c || !d[Y * c + V]) continue;
      }
      const T = e.x[x] - e.px[x], P = e.z[x] - e.pz[x], R = (T !== 0 || P !== 0) && e.state[x] === Mt, N = Ce(e.map, C, z);
      let O = this.heading[x];
      if (R) O = Math.atan2(T, P);
      else if (A !== Ee && (e.task[x] === rt || e.task[x] === ft || e.task[x] === tt) && e.tgt[x] >= 0) {
        const V = e.tgt[x];
        let Y, ce;
        e.task[x] === rt && e.tgtTile[x] ? (Y = V % c + 0.5, ce = Math.floor(V / c) + 0.5) : (Y = e.x[V] / 256, ce = e.z[V] / 256), Math.abs(Y - C) + Math.abs(ce - z) > 0.05 && (O = Math.atan2(Y - C, ce - z));
      }
      const L = this.heading[x];
      this.heading[x] = L + Math.atan2(Math.sin(O - L), Math.cos(O - L)) * Math.min(1, o * 10);
      const B = this.heading[x], S = Math.hypot(T, P) / 256 * 10, I = A === Ee ? "" : H[A].key, G = A === Ee || e.owner[x] === De || I === "dog";
      if (I === "ram" || I === "ariete_coberto") {
        if (k >= this.maxR) continue;
        this.phase[x] += R ? o * S / 0.22 : 0, this.slotR[k] !== x * 8 + e.owner[x] + 1 && (this.slotR[k] = x * 8 + e.owner[x] + 1, m.cloth.setColorAt(k, this.c.set(e.players[e.owner[x]]?.color ?? "#888")), m.cloth.instanceColor && (m.cloth.instanceColor.needsUpdate = !0)), this.poseRam(e, x, k, C, N, z, B, a), k++;
      } else if (Vs.has(I)) {
        if (p + 2 > this.maxA || g >= this.maxH) continue;
        const V = fa.horse, Y = S > 1.1, ce = Math.cos(B), $e = Math.sin(B), Le = I === "farao";
        this.phase[x] += R ? o * S * 2.6 / (V.leg * al) : 0;
        for (const We of [-1, 1]) {
          const me = x * 64 + A + (We > 0 ? 262144 : 0);
          if (this.slotA[p] !== me) {
            this.slotA[p] = me;
            const lt = this.c.set(Le ? "#ece6da" : At(V.color, so(x * 3 + We)));
            for (const st of ["body", "neck", "head", "ears", "tail"]) f[st].setColorAt(p, lt);
            for (let st = 0; st < 4; st++) f.leg.setColorAt(p * 4 + st, lt);
            f.collar.setColorAt(p, this.c.set(e.players[e.owner[x]]?.color ?? "#888"));
            for (const st in f) f[st].instanceColor && (f[st].instanceColor.needsUpdate = !0);
          }
          const we = We * Jc, gt = C + we * ce + gn * $e, zt = z - we * $e + gn * ce;
          this.poseAnimal(p, V, gt, Ce(e.map, gt, zt), zt, B, R, this.phase[x] + We * 0.35, n, !1, Y, !1, al, !1, 0, 0, !0, !0), p++;
        }
        const Pe = this.m, se = C + Hs * $e, Se = z + Hs * ce, re = Ce(e.map, se, Se);
        this.trs(Pe.b, se, re + Us, Se, 0, B, 0), this.put("carroCaixa", Pe.b), this.put("carroPainel", Pe.b, Le ? "#d9b04a" : e.players[e.owner[x]]?.color ?? "#888");
        for (const We of [-1, 1]) this.put("carroRoda", Pe.l.multiplyMatrices(Pe.b, this.trs(Pe.t, We * 0.48, -0.02, -0.18, this.phase[x] * 0.7)));
        const Z = e.owner[x], ie = `${A}:${Z}:${Z >= 0 && Z < e.players.length ? e.players[Z].era : 0}`, nt = this.look(e, x);
        if ((this.slotH[g] !== x || this.lookKey[g] !== ie) && (this.slotH[g] = x, this.lookKey[g] = ie, this.colorHuman(g, nt)), R && Y) {
          const We = this.phase[x] / Math.PI % 2;
          We < this.lastP[x] && sa.emit("animal.hooves", C, z, 0.5), this.lastP[x] = We;
        }
        this.poseHuman(e, x, g, nt, se, re, Se, B, !1, n, a, Us, !0), g++;
      } else if (Ds.has(I)) {
        if (p >= this.maxA || g >= this.maxH) continue;
        const V = fa.horse, Y = S > 1.1;
        this.phase[x] += R ? o * S * 2.6 / V.leg : 0;
        const ce = x * 64 + A;
        if (this.slotA[p] !== ce) {
          this.slotA[p] = ce;
          const Se = this.c.set(At(V.color, so(x)));
          for (const re of ["body", "neck", "head", "ears", "tail"]) f[re].setColorAt(p, Se);
          for (let re = 0; re < 4; re++) f.leg.setColorAt(p * 4 + re, Se);
          f.collar.setColorAt(p, this.c.set(e.players[e.owner[x]]?.color ?? "#888"));
          for (const re in f) f[re].instanceColor && (f[re].instanceColor.needsUpdate = !0);
        }
        this.poseAnimal(p, V, C, N, z, B, R, this.phase[x], n, !1, Y, !1, 1, !1, 0, 0, !0, !0), p++;
        const $e = e.owner[x], Le = `${A}:${$e}:${$e >= 0 && $e < e.players.length ? e.players[$e].era : 0}`, Pe = this.look(e, x);
        (this.slotH[g] !== x || this.lookKey[g] !== Le) && (this.slotH[g] = x, this.lookKey[g] = Le, this.colorHuman(g, Pe));
        const se = R ? Math.abs(Math.cos(this.phase[x])) * (Y ? 0.06 : 0.025) : 0;
        if (R && Y) {
          const Se = this.phase[x] / Math.PI % 2;
          Se < this.lastP[x] && sa.emit("animal.hooves", C, z, 0.5), this.lastP[x] = Se;
        }
        this.poseHuman(e, x, g, Pe, C, N, z, B, R, n, a, ed + se - 0.44 * Pe.sc), g++;
      } else if (I === "scorpio" || I === "ballista") {
        if (g >= this.maxH) continue;
        this.phase[x] += R ? o * S / (I === "ballista" ? 0.26 : 0.2) : 0, this.poseMachine(e, x, g, I === "ballista", C, N, z, B, R, n, a), g++;
      } else if (G) {
        if (p >= this.maxA) continue;
        const V = this.speciesOf(e, x), Y = fa[V] ?? fa.deer;
        this.phase[x] += R ? o * S * 2.6 / Y.leg : 0;
        const ce = x * 64 + A;
        if (this.slotA[p] !== ce) {
          this.slotA[p] = ce;
          const re = this.c.set(At(Y.color, so(x)));
          A === Ee && re.multiplyScalar(0.8);
          for (const Z of ["body", "neck", "head", "ears", "tail", "redondo"]) f[Z].setColorAt(p, re);
          for (let Z = 0; Z < 4; Z++) f.leg.setColorAt(p * 4 + Z, re);
          f.collar.setColorAt(p, this.c.set(e.players[e.owner[x]]?.color ?? "#888"));
          for (const Z in f) f[Z].instanceColor && (f[Z].instanceColor.needsUpdate = !0);
        }
        const $e = A !== Ee && e.task[x] === tt && !R;
        let Le = 0, Pe = 0, se = 0;
        const Se = A === Ee ? 1 : 1 + (V === "aurochs" ? 0.1 : 0);
        if ($e) {
          const re = 1 - Math.max(0, Math.min(1, (e.cd[x] - a) / H[A].cd));
          Le = re > 0.8 ? (re - 0.8) / 0.2 : re < 0.2 ? 1 - re / 0.2 : 0;
          const Z = e.tgt[x];
          if (Z >= 0 && e.alive[Z]) {
            const ie = Math.hypot(e.x[Z] - e.x[x], e.z[Z] - e.z[x]) / 256, nt = Y.body[2] * 0.5 + Y.neck * 0.3 + Y.head[2] * 0.85, We = e.kind[Z] < Ee ? H[e.kind[Z]].radius : 0.5;
            if (e.kind[Z] >= ve && he[e.kind[Z] - ve].wall) Pe = Math.max(0, Math.min(0.5, this.frenteMuro(e, x, Z, C, z, B).d - nt));
            else {
              const we = ie - We * 0.95;
              Pe = Math.max(0, Math.min(Y.body[2] * 0.3, we - nt)), e.kind[Z] < Ee && (se = Math.min(0, we - nt * Se) / Se);
            }
            const me = this.escudoNaFrente(Z, C, N + (Y.leg + Y.body[1] * 0.8) * Se, z, B);
            me !== null && (se = Math.min(se, Math.min(0, me - nt * Se) / Se), Pe = Math.max(0, Math.min(Pe, (me - nt * Se) / Se)));
          }
        }
        $e && e.cd[x] > this.lastCd[x] && sa.emit(V === "boar" ? "hit.boar" : V === "aurochs" ? "hit.aurochs" : "hit.bite", C, z), this.lastCd[x] = A === Ee ? 0 : e.cd[x], this.poseAnimal(p, Y, C, N, z, B, R, this.phase[x], n, A === Ee, e.fast[x] === 1, V === "deer" && so(x * 3) < 0.5, Se, $e, Le, Pe, e.owner[x] >= 0 && A !== Ee, !1, se), p++;
      } else {
        if (g >= this.maxH) continue;
        this.phase[x] += R ? o * S * 7.2 : 0;
        const V = e.owner[x], Y = `${A}:${V}:${V >= 0 && V < e.players.length ? e.players[V].era : 0}`, ce = this.look(e, x);
        (this.slotH[g] !== x || this.lookKey[g] !== Y) && (this.slotH[g] = x, this.lookKey[g] = Y, this.colorHuman(g, ce)), this.poseHuman(e, x, g, ce, C, N, z, B, R, n, a), g++;
      }
      const j = Vs.has(I), _ = Ds.has(I), W = j ? 2.3 : I === "ram" || I === "ariete_coberto" || I === "ballista" ? 1.9 : _ ? 1.6 : I === "scorpio" ? 1.5 : G ? 1.2 : 1;
      s.has(x) && v < this.maxH && this.ring.setMatrixAt(v++, u(C, N + 0.06, z, 0, W, 1, W)), A !== Ee && (s.has(x) || e.hp[x] < H[A].hp) && M < 400 && this.bar(M++, C, N + (j ? 2.5 : _ ? 2.6 : I === "ram" ? 1.75 : I === "ariete_coberto" ? 2 : I === "ballista" ? 1.95 : I === "scorpio" ? 1.6 : G ? 1.3 : 1.55), z, e.hp[x] / H[A].hp, I === "ram" || I === "ariete_coberto" || j || _ || I === "ballista" || I === "scorpio" ? 0.9 : 0.7, l);
    }
    for (const x in h)
      h[x].count = g, h[x].instanceMatrix.needsUpdate = !0;
    h.leg.count = h.arm.count = g * 2;
    for (const x in f)
      f[x].count = p, f[x].instanceMatrix.needsUpdate = !0;
    f.leg.count = p * 4;
    for (const x in m)
      m[x].count = k, m[x].instanceMatrix.needsUpdate = !0;
    m.wheel.count = k * 4;
    for (const x in this.xm) {
      const A = this.xm[x], C = this.xn[x];
      A.count = C, A.visible = C > 0, C && (A.instanceMatrix.clearUpdateRanges(), A.instanceMatrix.addUpdateRange(0, C * 16), A.instanceMatrix.needsUpdate = !0, A.instanceColor && (A.instanceColor.clearUpdateRanges(), A.instanceColor.addUpdateRange(0, C * 3), A.instanceColor.needsUpdate = !0));
    }
    this.ring.count = v, this.ring.instanceMatrix.needsUpdate = !0, this.barBg.count = this.barFg.count = M, this.barBg.instanceMatrix.needsUpdate = this.barFg.instanceMatrix.needsUpdate = !0, this.barFg.instanceColor && (this.barFg.instanceColor.needsUpdate = !0);
  }
  bar(e, a, o, s, i, r, n) {
    i = Math.max(0, Math.min(1, i)), this.p.set(a, o, s), this.s.set(r, 1, 1), this.barBg.setMatrixAt(e, this.m.l.compose(this.p, n, this.s)), this.v.set(-r / 2, 0, 0).applyQuaternion(n), this.p.set(a + this.v.x, o + this.v.y, s + this.v.z), this.s.set(r * i, 1, 1), this.barFg.setMatrixAt(e, this.m.l.compose(this.p, n, this.s)), this.barFg.setColorAt(e, this.c.set(i > 0.6 ? "#6fe08a" : i > 0.3 ? "#f2c14e" : "#e0533c"));
  }
  /** mão direita ou esquerda (ponto no braço) em coordenadas do mundo, com a orientação do tronco e um giro em X */
  gripTorso(e, a, o, s, i = 0) {
    return this.v.set(0, -0.35, o).applyMatrix4(a), e.copy(this.m.tor).setPosition(this.v).multiply(this.trs(this.m.t, 0, 0, 0, s, i));
  }
  /** M3: guarda o escudo de e (a matriz dele tem a escala da pessoa) */
  guardaEscudo(e, a, o) {
    const s = o.elements, i = e * 16, r = this.ve, n = Math.hypot(s[0], s[1], s[2]) || 1, [l, c, d] = a === "aspis" ? [0.36, 0.36, 0.36] : a === "parma" ? [0.21, 0.21, 0.21] : a === "oval" ? [0.21, 0.38, 0.38] : a === "scutum" ? [0.25, 0.39, 0.39] : a === "egipcio" ? [0.21, 0.35, 0.4] : [0.24, 0.24, 0.24];
    r[i] = { round: 1, aspis: 2, parma: 3, scutum: 4, oval: 5, egipcio: 6 }[a], r[i + 1] = s[12], r[i + 2] = s[13], r[i + 3] = s[14];
    for (let h = 0; h < 3; h++)
      r[i + 4 + h] = s[h] / n, r[i + 7 + h] = s[4 + h] / n, r[i + 10 + h] = s[8 + h] / n;
    r[i + 13] = l * n, r[i + 14] = c * n, r[i + 15] = d * n;
  }
  /** M3: guarda o corpo e a cabeça de e (depois de body: a cabeça está em m.hd) */
  guardaCorpo(e, a, o, s, i, r) {
    const n = this.vb, l = this.vh, c = this.m.hd.elements, d = e * 5;
    n[d] = o, n[d + 1] = s, n[d + 2] = i, n[d + 3] = r, n[d + 4] = a.sc, l[d] = c[12], l[d + 1] = c[13], l[d + 2] = c[14], l[d + 3] = 0.15 * a.sc * (a.bigHair ? 1.18 : 1), l[d + 4] = a.extras?.some(([h]) => h === "crest" || h === "crestT" || h === "plumes" || h === "knob" || h === "conico") ? 0.22 * a.sc : 0, this.vq[e] = this.quadro;
  }
  /** M3: o ponto (px, py, pz) está dentro da pessoa t (corpo, pernas, cabeça com a crista ou escudo)? f = folga */
  dentro(e, a, o, s, i) {
    const r = this.vb, n = this.vh, l = this.ve, c = e * 5, d = r[c + 4], h = r[c + 3], f = a - r[c], m = s - r[c + 2], g = (o - r[c + 1]) / d, p = (f * Math.cos(h) - m * Math.sin(h)) / d, v = (f * Math.sin(h) + m * Math.cos(h)) / d, M = i / d;
    if (Math.abs(p) < 0.27 + M && g > 0.3 && g < 0.92 + M && Math.abs(v) < 0.14 + M || Math.abs(p) < 0.2 + M && g > -0.1 && g <= 0.3 && Math.abs(v) < 0.13 + M) return !0;
    const k = a - n[c], x = o - n[c + 1], A = s - n[c + 2], C = n[c + 3] + i;
    if (k * k + x * x + A * A < C * C || n[c + 4] > 0 && x > 0 && x < n[c + 4] + i && k * k + A * A < (0.06 + i) ** 2) return !0;
    const z = e * 16, T = l[z];
    if (T) {
      const P = a - l[z + 1], R = o - l[z + 2], N = s - l[z + 3], O = P * l[z + 10] + R * l[z + 11] + N * l[z + 12];
      if (Math.abs(O) < 0.05 + i) {
        const L = P * l[z + 4] + R * l[z + 5] + N * l[z + 6], B = P * l[z + 7] + R * l[z + 8] + N * l[z + 9], S = l[z + 13] + i;
        if (T === 4) {
          if (Math.abs(L) < S && B < l[z + 14] + i && B > -l[z + 15] - i) return !0;
        } else {
          const I = B > 0 ? l[z + 14] + i : l[z + 15] + i;
          if ((L / S) ** 2 + (B / I) ** 2 < 1) return !0;
        }
      }
    }
    return !1;
  }
  /** M3: o golpe do gládio ou da espada longa contra uma pessoa: até onde ele vai no caminho de GOLPE (0 = erguido, 1 = o
   *  fim) antes de a lâmina encostar nela (no escudo, no ombro, na cabeça ou na crista); null = não encosta (ou a pessoa não foi
   *  desenhada agora). Faz as contas com as mesmas matrizes do desenho, no instante da pancada (guardado por unidade) */
  bladeStop(e, a, o, s, i, r, n, l) {
    if (this.vq[a] < this.quadro - 1) return null;
    const c = this.vb, d = a * 5, h = a * 16, f = this.ve, m = `${a}|${Math.round(s * 40)}|${Math.round(r * 40)}|${Math.round(n * 40)}|${Math.round(c[d] * 40)}|${Math.round(c[d + 2] * 40)}|${Math.round(c[d + 3] * 20)}|${Math.round(f[h + 1] * 25)}|${Math.round(f[h + 2] * 25)}|${Math.round(f[h + 3] * 25)}`, g = this.lamina.get(e);
    if (g && g.k === m) return g.a;
    const p = this._s0, v = this._s1, M = this._s2, k = this._sp;
    this.trs(p, s, i, r, 0, n, 0, o.sc), p.multiply(this.trs(this.m.t, 0, 0.46, 0, 0.2));
    let x = null;
    for (let A = 0; A <= 1.0001 && x === null; A += 0.025)
      if (v.multiplyMatrices(p, this.trs(this.m.t, -0.215, 0.38, 0, l.up + (l.end - l.up) * A, 0, -l.rz)), M.multiplyMatrices(v, this.trs(this.m.t, 0, -0.35, 0, Math.PI - 0.75 + l.wrist * A, l.spin)), l.pts) {
        for (const [C, z] of l.pts)
          if (k.set(0, C, z).applyMatrix4(M), this.dentro(a, k.x, k.y, k.z, 0.025)) {
            x = Math.max(0, A - 0.025);
            break;
          }
      } else for (let C = 0.12; C <= l.L + 1e-6; C += 0.04)
        if (k.set(0, C, 0).applyMatrix4(M), this.dentro(a, k.x, k.y, k.z, 0.025)) {
          x = Math.max(0, A - 0.025);
          break;
        }
    return this.lamina.set(e, { k: m, a: x }), this.lamina.size > 512 && this.lamina.clear(), x;
  }
  /** M3: a distância (do centro do bicho, andando na direção h) até a frente do escudo da pessoa t, se o escudo estiver
   *  virado para ele e no caminho do focinho (na altura py); null = sem escudo no caminho */
  escudoNaFrente(e, a, o, s, i) {
    if (this.vq[e] < this.quadro - 1) return null;
    const r = this.ve, n = e * 16;
    if (!r[n]) return null;
    const l = Math.sin(i), c = Math.cos(i), d = l * r[n + 10] + c * r[n + 12];
    if (d > -0.3) return null;
    const h = ((r[n + 1] - a) * r[n + 10] + (r[n + 2] - o) * r[n + 11] + (r[n + 3] - s) * r[n + 12]) / d;
    if (h < 0) return null;
    const f = a + l * h - r[n + 1], m = o - r[n + 2], g = s + c * h - r[n + 3], p = f * r[n + 4] + m * r[n + 5] + g * r[n + 6], v = f * r[n + 7] + m * r[n + 8] + g * r[n + 9];
    return Math.abs(p) > r[n + 13] + 0.1 || v > r[n + 14] + 0.12 || v < -r[n + 15] - 0.12 ? null : h - 0.06;
  }
  /** o corpo de uma pessoa (pernas, saia, tronco, braços, cabeça e cabelo) na pose dada; deixa prontas as matrizes do tronco,
   *  dos braços, da cabeça e das pernas (para o escudo, a ferramenta e as peças do M3) */
  body(e, a, o, s, i, r, n, l, c, d, h, f, m, g = 0, p = 0) {
    const v = this.hm, M = this.m;
    this.trs(M.b, o, s, i, 0, r, 0, a.sc), M.hip.multiplyMatrices(M.b, this.trs(M.t, 0, 0.46, 0)), M.tor.multiplyMatrices(M.hip, this.trs(M.t, 0, 0, 0, m)), v.torso.setMatrixAt(e, M.tor), v.leg.setMatrixAt(e * 2, M.lgL.multiplyMatrices(M.hip, this.trs(M.t, 0.09, 0, 0, n, 0, g))), v.leg.setMatrixAt(e * 2 + 1, M.lgR.multiplyMatrices(M.hip, this.trs(M.t, -0.09, 0, 0, l, 0, p))), v.skirt.setMatrixAt(e, M.l.multiplyMatrices(M.hip, this.trs(M.t, 0, 0.03, 0, m * 0.35))), M.al.multiplyMatrices(M.tor, this.trs(M.t, 0.215, 0.38, 0, c, 0, -h)), v.arm.setMatrixAt(e * 2, M.al), M.ar.multiplyMatrices(M.tor, this.trs(M.t, -0.215, 0.38, 0, d, 0, -f)), v.arm.setMatrixAt(e * 2 + 1, M.ar), M.hd.multiplyMatrices(M.tor, this.trs(M.t, 0, 0.53, 0, -m * 0.6)), v.head.setMatrixAt(e, M.hd), v.hair.setMatrixAt(e, M.l.multiplyMatrices(M.hd, this.trs(M.t, 0, 0.03, -0.012, 0, 0, 0, a.bigHair ? 1.18 : 1)));
  }
  /** mount > 0: montado (altura extra do quadril, em cima do cavalo) */
  poseHuman(e, a, o, s, i, r, n, l, c, d, h, f = 0, m = !1) {
    const g = this.hm, p = this.m, v = this.phase[a], M = Math.sin(v), k = d + a * 0.37, x = f > 0 && !m;
    let A = 0, C = 0, z = 0.05 + Math.sin(k * 1.3) * 0.03, T = -0.05 - Math.sin(k * 1.3) * 0.03, P = 0.07, R = -0.07, N = 0, O = 0, L = 0, B = 0, S = 0, I = 0;
    const G = jr(s.weapon), j = G === "spear" && s.weapon ? s.weapon : "spear";
    let _ = s.weapon, W = G === "spear" ? "torso" : s.weapon === "bow" ? "left" : "arm", V = G === "spear" ? 0.12 : s.weapon === "bow" ? 0 : s.weapon === "sling" ? Math.PI - 0.12 : s.weapon === "longsword" || s.weapon === "khopesh" ? Math.PI - 1 : G === "sword" ? Math.PI - 0.3 : 0.79, Y = !1, ce = 0, $e = !1, Le = s.weapon === "hasta" ? -0.55 : 0;
    const Pe = () => {
      R = -0.42, P = 0.42, z = T + 0.06;
    }, se = e.task[a];
    if (x && (c || se !== tt || e.state[a] === Mt))
      z = -0.75, P = 0.1, T = -0.25, N = c ? 0.14 : 0.03;
    else if (c)
      A = M * 0.65, C = -M * 0.65, z = -M * 0.5, T = M * 0.5, O = Math.abs(Math.cos(v)) * 0.035;
    else if (se === rt && e.phase[a] === Vc) {
      const re = e.tgt[a], Z = e.tgtTile[a] === 1, ie = Z && e.map.tree[re] > 0, nt = Z && e.resKind[re] === 1, We = !Z && e.kind[re] >= ve, me = (we, gt) => {
        const zt = k / we % 1;
        zt < this.lastP[a] && sa.emit(gt, i, n), this.lastP[a] = zt;
      };
      if (ie)
        T = Wo(k / 1 % 1, -2.75, -1.35), Pe(), N = 0.1 + Ko(k / 1 % 1) * 0.12, _ = "axe", W = "arm", V = Math.PI - 0.6, me(1, "work.chop");
      else if (Z && !nt)
        T = Wo(k / 1.15 % 1, -2.8, -0.55), Pe(), N = 0.22 + Ko(k / 1.15 % 1) * 0.14, _ = "pick", W = "arm", V = Math.PI - 0.6, me(1.15, e.resKind[re] >= 3 ? "work.pickMetal" : "work.pick");
      else if (We)
        T = Wo(k / 1.4 % 1, -1.95, -0.35), Pe(), N = 0.32 + Ko(k / 1.4 % 1) * 0.1, _ = "pick", W = "arm", V = Math.PI - 0.7, me(1.4, "work.hoe");
      else if (nt) {
        const we = Math.sin(k * 4.5);
        T = -0.95 + we * 0.45, z = -0.95 - we * 0.45, R = -0.2, P = 0.2, N = 0.5, _ = null, me(1.4, "work.rustle");
      } else
        T = -0.55 + Math.sin(k * 7) * 0.3, z = -0.4, N = 0.68, _ = null, me(1.6, "work.rustle");
    } else if (se === ft && e.state[a] !== Mt) {
      const re = k / 0.75 % 1;
      T = Wo(re, -2.3, -0.7), R = -0.15, z = -0.75, N = 0.15 + Ko(re) * 0.08, _ = "mallet", W = "arm", V = Math.PI - 0.75, re < this.lastP[a] && sa.emit("work.mallet", i, n), this.lastP[a] = re;
    } else if (se === tt && e.state[a] !== Mt) {
      const re = H[e.kind[a]], Z = 1 - Math.max(0, Math.min(1, (e.cd[a] - h) / re.cd)), ie = e.tgt[a], nt = !!re.hunt && ie >= 0 && e.owner[ie] === De;
      if (e.cd[a] > this.lastCd[a] && !re.proj && !(nt && ie >= 0 && e.alive[ie] && e.reach(a, ie, !1) / 256 >= bn)) {
        const we = ie >= 0 && e.kind[ie] >= ve;
        sa.emit(we ? "hit.wall" : G === "sword" ? "hit.sword" : s.weapon === "axe" || s.weapon === "machadoEg" ? "hit.axe" : G === "spear" ? "hit.spear" : "hit.club", i, n);
      }
      const We = ie >= 0 && e.alive[ie] ? e.reach(a, ie, !1) / 256 : 9, me = ie >= 0 && e.alive[ie] && e.kind[ie] >= ve && he[e.kind[ie] - ve].wall ? this.frenteMuro(e, a, ie, i, n, l) : null;
      if (re.proj === "arrow" || s.weapon === "bow")
        _ = "bow", W = "left", V = 0, z = -1.5, P = 0.2, R = -0.3, N = -0.04, T = Z < 0.2 ? -0.95 - Z / 0.2 * 0.5 : -1.45, $e = Z >= 0.25;
      else if (re.proj === "stone")
        if (_ = "sling", W = "arm", z = -0.55, P = 0.18, N = -0.03, Z < 0.2) {
          const we = Z / 0.2;
          T = -0.75 - we * 2.05, V = Math.PI / 2 + 0.7 - we * 0.85;
        } else if (Z < 0.85)
          T = -2.8, R = -0.18, V = Math.PI / 2 - 0.1, S = k * 15;
        else {
          const we = (Z - 0.85) / 0.15;
          T = -2.8 + xo(we) * 2.05, V = Math.PI / 2 - 0.1 + we * 0.8, N = -0.03 + we * 0.12;
        }
      else if ((re.proj === "spear" || nt) && We >= bn) {
        if (_ = Z < 0.3 ? null : j, W = "torso", V = Math.PI / 2 - 0.25, ce = 0.1, z = -1, N = -0.05, Z < 0.3)
          T = -1.25 + Z / 0.3 * 1.05, N = 0.12 - Z / 0.3 * 0.17;
        else if (Z < 0.75) T = -0.2 - xo((Z - 0.3) / 0.45) * 2.55;
        else if (Z < 0.9) T = -2.75;
        else {
          const gt = (Z - 0.9) / 0.1;
          T = -2.75 + gt * gt * 1.5, N = -0.05 + gt * 0.17;
        }
        const we = this.muroNaFrente(e, a, i, n, l);
        if (we) {
          const gt = (0.84 - 0.35 * Math.cos(T)) * s.sc + f, zt = 0.35 * Math.sin(-T) * s.sc, lt = Math.atan2(we.top + 0.25 - gt, Math.max(0.12, we.d - zt));
          lt > 0.25 && (V = Math.PI / 2 - Math.min(1.35, lt));
        }
      } else if (G === "spear" || re.proj === "spear" || nt) {
        if (_ = j, W = "torso", ce = 0.05, z = s.shieldKind === "aspis" ? -0.55 : s.shield ? -0.9 : -0.5, P = 0.15, j === "hasta")
          if (Z < 0.15) T = -2.3;
          else if (Z < 0.85) T = -2.3 - xo((Z - 0.15) / 0.7) * 0.6;
          else {
            const ct = (Z - 0.85) / 0.15;
            T = -2.9 + ct * ct * 0.6;
          }
        else if (Z < 0.15) T = -1.25;
        else if (Z < 0.85) T = -1.25 + xo((Z - 0.15) / 0.7) * 0.9;
        else {
          const ct = (Z - 0.85) / 0.15;
          T = -0.35 - ct * ct * 0.9;
        }
        N = 0.06 + (Z > 0.85 ? (Z - 0.85) / 0.15 : Z < 0.15 ? 1 - Z / 0.15 : 0) * 0.12;
        let we = We, gt = 0.72, zt = ie >= 0 ? Math.hypot(e.x[ie] - e.x[a], e.z[ie] - e.z[a]) / 256 : We;
        if (ie >= 0 && this.recuo[ie] > 0 && e.tgt[ie] === a && (zt += this.recuo[ie], we += this.recuo[ie]), me)
          we = me.d, zt = me.d, gt = Math.min(0.72, me.top * 0.6);
        else if (ie >= 0 && e.alive[ie] && e.kind[ie] < Ee) {
          const ct = fa[H[e.kind[ie]].key];
          if (gt = td(e.kind[ie]), ct) {
            const ea = Math.cos(Math.atan2(e.x[a] - e.x[ie], e.z[a] - e.z[ie]) - this.heading[ie]);
            we = zt - Math.max(ct.body[0] * 0.55, ct.body[2] * 0.5 * Math.abs(ea));
          } else {
            const ea = H[e.kind[ie]].radius;
            we = zt - (ea > 0.35 ? ea * 0.85 : 0.2);
          }
        }
        const lt = 0.35 * Math.sin(-T), st = (0.84 - 0.35 * Math.cos(T)) * s.sc + f, Je = Math.atan2(st - gt, Math.max(0.4, zt - lt));
        V = Math.PI / 2 + Je, Le = Math.max(0, lt + (Mm[j] ?? 1.4) * Math.cos(Je) - we + 0.03);
      } else {
        _ || (_ = "club");
        const we = ie >= 0 && e.alive[ie] ? e.kind[ie] >= ve ? he[e.kind[ie] - ve].estrada ? 0.15 : 1 : zm(e.kind[ie]) : 0.6, gt = !!nl[_] && !me && ie >= 0 && e.alive[ie] && e.kind[ie] < Ee && !Ds.has(H[e.kind[ie]].key) && this.vq[ie] >= this.quadro - 1;
        if (gt) {
          const Je = Math.hypot(e.x[ie] - e.x[a], e.z[ie] - e.z[a]) / 256, ct = Math.max(0, Math.min(0.35, (_ === "longsword" ? 1.15 : _ === "machadoEg" ? 1.1 : _ === "khopesh" ? 1.05 : 1) - Je));
          this.recuo[a] += (ct - this.recuo[a]) * 0.25, Y = !0, i -= Math.sin(l) * this.recuo[a], n -= Math.cos(l) * this.recuo[a];
        }
        const zt = we + (jr(_) === "sword" ? 0.18 : 0), lt = _ === "longsword" ? 0.72 : 0.5;
        let st = -0.6;
        for (; st > -2.2 && (0.84 - 0.35 * Math.cos(st) - lt * Math.cos(st - 0.75)) * s.sc + f < zt; ) st -= 0.05;
        if (me) {
          const Je = (E) => (0.84 - 0.35 * Math.cos(E) - lt * Math.cos(E - 0.75)) * s.sc + f, ct = (E) => (0.35 * Math.sin(-E) + lt * Math.sin(0.75 - E)) * s.sc + 0.06;
          I = Math.max(0, Math.min(0.5, me.d - 0.74 * s.sc));
          const ea = me.d - I;
          let $ = -2.6;
          for (; $ < -0.6 && !(ct($) >= ea - 0.02 && (Je($) <= me.top + 0.04 || ct($) >= ea + me.esp)); ) $ += 0.04;
          st = $;
        }
        if (W = "arm", V = Math.PI - 0.75, T = Wo(Z, -2.6, Math.max(-2.25, st)), R = -0.15, z = -0.5, N = 0.08 + Ko(Z) * 0.12, I) {
          const Je = I * Ko(Z);
          i += Math.sin(l) * Je, n += Math.cos(l) * Je;
        }
        if (jr(_) === "sword" && (S = 0.22), gt) {
          const Je = nl[_], ct = this.bladeStop(a, ie, s, i, r + f, n, l, Je) ?? 1;
          T = Wo(Z, Je.up, Je.up + (Je.end - Je.up) * ct), V = Math.PI - 0.75 + Je.wrist * Math.max(0, Math.min(ct, (T - Je.up) / (Je.end - Je.up))), S = Je.spin, R = Je.rz;
        }
      }
    }
    !Y && this.recuo[a] > 0 && (this.recuo[a] = this.recuo[a] < 4e-3 ? 0 : this.recuo[a] * 0.75, i -= Math.sin(l) * this.recuo[a], n -= Math.cos(l) * this.recuo[a]), x && (A = C = -0.38, L = 0.5, B = -0.5), this.lastCd[a] = e.cd[a], this.lastCarry[a] > 0 && e.carry[a] === 0 && e.task[a] === rt && sa.emit(["drop.food", "drop.wood", "drop.stone", "drop.metal", "drop.metal"][e.carryRes[a]] ?? "drop.food", i, n), this.lastCarry[a] = e.carry[a];
    const Se = e.testudo[a] === 1 && s.shieldKind === "scutum" && !x;
    if (Se && (z = -2.95, P = 0.12), this.body(o, s, i, r + O + f, n, l, A, C, z, T, P, R, N, L, B), s.shield) {
      const re = s.shieldKind ?? "round", Z = Am[re] ?? [0.04, -0.24, 0.13];
      this.v.set(Z[0], Z[1], Z[2]).applyMatrix4(p.al), p.l.copy(p.tor).setPosition(this.v), Se && p.l.multiplyMatrices(p.tor, this.trs(p.t, 0.06, 0.775, 0, -Math.PI / 2 + 0.1)), x && re !== "round" && p.l.multiply(this.trs(p.t, 0.05, 0, -0.08, 0, 0.9)), this.guardaEscudo(a, re, p.l), re === "round" ? g.shield.setMatrixAt(o, p.l) : (g.shield.setMatrixAt(o, It), re === "aspis" ? (this.put("aspis", p.l), this.put("emblem", p.l, s.team ?? "#888")) : re === "scutum" ? (this.put("scutum", p.l, s.shield), this.put("scutumTrim", p.l)) : re === "oval" ? this.put("oval", p.l, s.shield) : re === "egipcio" ? (this.put("egipcio", p.l, s.shield), this.put("egipcioBorda", p.l)) : this.put(re, p.l));
    } else
      g.shield.setMatrixAt(o, It), this.ve[a * 16] = 0;
    this.guardaCorpo(a, s, i, r + O + f, n, l);
    for (const re of Or) g[re].setMatrixAt(o, It);
    if (_ && (W === "arm" ? this.tool(o, _, p.l.multiplyMatrices(p.ar, this.trs(p.t, 0, -0.35, 0, V, S))) : (this.gripTorso(p.l, W === "left" ? p.al : p.ar, W === "left" ? 0.02 : 0, V, W === "torso" ? ce : 0), Le && p.l.multiply(this.trs(p.t, 0, -Le, 0)), this.tool(o, _, p.l))), s.extras) for (const [re, Z, ie] of s.extras)
      Z === "legs" ? (this.put(re, p.lgL), this.put(re, p.lgR)) : this.put(re, Z === "head" ? p.hd : p.tor, ie);
    $e && g.arrow.setMatrixAt(o, this.gripTorso(p.l, p.al, 0.02, Math.PI / 2, -0.12)), e.carry[a] > 0 && e.carryRes[a] === 4 ? (g.carry.setMatrixAt(o, It), this.put(e.players[e.owner[a]]?.civ === "egito" ? "ouroCarga" : "prataCarga", p.l.multiplyMatrices(p.tor, this.trs(p.t, 0, 0.2, -0.19)))) : e.carry[a] > 0 ? (g.carry.setMatrixAt(o, p.l.multiplyMatrices(p.tor, this.trs(p.t, 0, 0.2, -0.19))), g.carry.setColorAt(o, this.c.set(um[e.carryRes[a]] ?? "#888")), g.carry.instanceColor && (g.carry.instanceColor.needsUpdate = !0)) : g.carry.setMatrixAt(o, It);
  }
  poseAnimal(e, a, o, s, i, r, n, l, c, d, h, f, m, g = !1, p = 0, v = 0, M = !1, k = !1, x = 0) {
    const A = this.am, C = this.m, [z, T, P] = a.body, [R, N, O] = a.head, L = a.leg + T * 0.5, B = n ? Math.sin(l) * (h ? 0.8 : 0.45) : 0, S = n ? Math.abs(Math.cos(l)) * (h ? 0.06 : 0.025) : 0;
    d ? this.trs(C.b, o, s + z * 0.5 - L * 0, i, 0, r, Math.PI / 2, m) : this.trs(C.b, o, s + S, i, 0, r, 0, m), d && C.b.multiply(this.trs(C.t, 0, -L + z * 0.1, 0)), x && C.b.multiply(this.trs(C.t, 0, 0, x)), p > 0 && C.b.multiply(this.trs(C.t, 0, 0, v * p, 0.1 * p)), A.body.setMatrixAt(e, a.redondo ? It : C.l.multiplyMatrices(C.b, this.trs(C.t, 0, L, 0, 0, 0, 0, z, T, P))), A.redondo.setMatrixAt(e, a.redondo ? C.l.multiplyMatrices(C.b, this.trs(C.t, 0, L, 0, 0, 0, 0, z, T, P)) : It);
    const I = a.pernasAbertas ?? 1, G = a.redondo ? a.leg + 0.2 : a.leg, j = a.redondo ? 0.29 : 0.32, _ = a.redondo ? 0.3 : 0.36;
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([Pe, se], Se) => A.leg.setMatrixAt(e * 4 + Se, C.l.multiplyMatrices(C.b, this.trs(C.t, Pe * z * j * I, G, se * P * _, Pe * se > 0 ? B : -B, 0, I > 1 ? -Pe * 0.5 : 0, a.legW, G, a.legW))));
    const W = d ? 0.2 : k ? h ? 0.22 : n ? 0.08 : 0.12 + Math.sin(c * 1.3 + o) * 0.04 : g ? 0.05 + p * (a.mordeReto ? 0.08 : 0.55) : a.semPastar ? n ? 0 : Math.sin(c * 0.8 + o) * 0.04 : n ? h ? 0.15 : -0.3 : 0.9 + Math.sin(c * 1.7 + o) * 0.08;
    C.hd.multiplyMatrices(C.b, this.trs(C.t, 0, L + T * 0.3, P * 0.46, W));
    const V = a.neckTilt ?? 0.29, Y = a.neckW ?? 0.72;
    A.neck.setMatrixAt(e, C.l.multiplyMatrices(C.hd, this.trs(C.t, 0, -0.04, 0, V, 0, 0, R * Y, a.neck * 1.05 + 0.1, N * Y))), k ? A.collar.setMatrixAt(e, C.l.multiplyMatrices(C.b, this.trs(C.t, 0, L + T * 0.5 - 0.17, -P * 0.04, 0, 0, 0, z * 1.14, 0.22, P * 0.4))) : A.collar.setMatrixAt(e, M ? C.l.multiplyMatrices(C.hd, this.trs(C.t, 0, a.neck * 0.45, a.neck * 0.13, 0.29, 0, 0, R * 0.9, 0.06, N * 0.9)) : It), C.hd.multiply(this.trs(C.t, 0, a.neck * Math.cos(V) / Math.cos(0.29), a.neck * Math.sin(V) * (0.3 / Math.sin(0.29)) + O * 0.3, -W * 0.6 + (a.headTilt ?? 0))), A.head.setMatrixAt(e, C.l.multiplyMatrices(C.hd, this.trs(C.t, 0, 0, 0, 0, 0, 0, R, N, O)));
    const ce = Math.min(R / 0.15, 1.35);
    A.ears.setMatrixAt(e, a.semOrelhas ? It : C.l.multiplyMatrices(C.hd, this.trs(C.t, 0, N * 0.5, -O * 0.2, -(a.headTilt ?? 0) * 0.85, 0, 0, ce, ce, ce))), A.chifres.setMatrixAt(e, a.chifres ? C.l.multiplyMatrices(C.hd, this.trs(C.t, 0, N * 0.42, -O * 0.05)) : It), A.antlers.setMatrixAt(e, f && a.antl ? C.l.multiplyMatrices(C.hd, this.trs(C.t, 0, N * 0.45, -O * 0.12)) : It), A.horns.setMatrixAt(e, a.horns ? C.l.multiplyMatrices(C.hd, this.trs(C.t, 0, N * 0.35, O * 0.02)) : It), A.tusks.setMatrixAt(e, a.tusks ? C.l.multiplyMatrices(C.hd, this.trs(C.t, 0, -N * 0.25, O * 0.72, -0.6)) : It);
    const $e = a.caudaRx ?? -0.4, Le = a.caudaRx !== void 0 ? L - T * 0.1 : L + T * 0.32;
    A.tail.setMatrixAt(e, C.l.multiplyMatrices(C.b, this.trs(C.t, 0, Le, -P * 0.5, $e + (n ? Math.sin(l * 2) * 0.15 : Math.sin(c * 3 + o) * 0.06), a.caudaRx !== void 0 && n ? Math.sin(l) * 0.25 : 0, 0, a.tail[0], a.tail[1], a.tail[2])));
  }
  /** aríete: rodas giram andando; atacando, o tronco recua devagar e bate rápido */
  poseRam(e, a, o, s, i, r, n, l) {
    const c = this.rm, d = this.m, h = this.phase[a];
    e.task[a] === tt && e.cd[a] > this.lastCd[a] && sa.emit("ram.boom", s, r), this.lastCd[a] = e.cd[a];
    {
      const v = h / Math.PI % 2;
      v < this.lastP[a] && sa.emit("ram.creak", s, r, 0.7), this.lastP[a] = v;
    }
    this.trs(d.b, s, i, r, 0, n, 0);
    const f = H[e.kind[a]].key === "ariete_coberto";
    c.body.setMatrixAt(o, d.b), c.cloth.setMatrixAt(o, f ? d.l.multiplyMatrices(d.b, this.trs(d.t, 0, 0.28, 0)) : d.b), c.coberta.setMatrixAt(o, f ? d.b : It), [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([v, M], k) => c.wheel.setMatrixAt(o * 4 + k, d.l.multiplyMatrices(d.b, this.trs(d.t, v * 0.5, 0.22, M * 0.55, h))));
    let m = 0;
    if (e.task[a] === tt && e.state[a] !== Mt) {
      const v = 1 - Math.max(0, Math.min(1, (e.cd[a] - l) / H[e.kind[a]].cd));
      m = v < 0.15 ? 0.06 * (1 - v / 0.15) : v < 0.85 ? xo((v - 0.15) / 0.7) * 0.5 : 0.5 * (1 - ((v - 0.85) / 0.15) ** 2);
    }
    let g = 0;
    const p = e.tgt[a];
    if (e.task[a] === tt && p >= 0 && e.alive[p] && e.kind[p] >= ve) {
      const v = Il(e, p, s, r, Math.sin(n), Math.cos(n), 0.62);
      v !== null && (g = Math.max(0, Math.min(0.9, v - 1.33)));
    }
    c.log.setMatrixAt(o, d.l.multiplyMatrices(d.b, this.trs(d.t, 0, 0.62, 0.05 + g - m)));
  }
  /** escorpião e balista (M3): as rodas giram andando; atacando, a manivela puxa os braços para trás devagar (o operador gira a
   *  manivela) e o virote ou a pedra aparece na calha; no disparo, os braços voltam de uma vez. Parada sem alvo: armada */
  poseMachine(e, a, o, s, i, r, n, l, c, d, h) {
    const f = this.m, m = s ? "b" : "s", g = e.players[e.owner[a]]?.color ?? "#888", p = e.task[a] === tt && e.state[a] !== Mt, v = p ? 1 - Math.max(0, Math.min(1, (e.cd[a] - h) / H[e.kind[a]].cd)) : 1, M = c ? 0.3 : v < 0.1 ? 0 : v < 0.85 ? xo((v - 0.1) / 0.75) : 1, k = !c && v >= 0.3;
    this.lastCd[a] = e.cd[a], this.trs(f.b, i, r, n, 0, l, 0), this.put(m + "Body", f.b), this.put(m + "Plate", f.b, g);
    const x = s ? [[0.52, 0.26, 0.55], [-0.52, 0.26, 0.55], [0.52, 0.26, -0.55], [-0.52, 0.26, -0.55]] : [[0.34, 0.2, -0.32], [-0.34, 0.2, -0.32]];
    for (const [O, L, B] of x) this.put(m + "Wheel", f.l.multiplyMatrices(f.b, this.trs(f.t, O, L, B, this.phase[a])));
    const A = s ? { px: 0.335, py: 1.11, pz: 0.62, L: 0.5, back: 0.55 } : { px: 0.165, py: 0.87, pz: 0.22, L: 0.3, back: 0.36 }, C = -0.12 + M * 0.82, z = Math.cos(C), T = Math.sin(C);
    this.put(m + "Arm", f.l.multiplyMatrices(f.b, this.trs(f.t, A.px, A.py, A.pz, 0, C))), this.put(m + "Arm", f.l.multiplyMatrices(f.b, this.trs(f.t, -A.px, A.py, A.pz, 0, Math.PI - C)));
    const P = A.px + A.L * z, R = A.pz - A.L * T, N = R - 0.02 - A.back * M;
    for (const O of [-1, 1]) this.put(m + "String", this.cord(O * P, A.py, R, 0, A.py, N));
    k && this.put(s ? "bStone" : "sBolt", f.l.multiplyMatrices(f.b, this.trs(f.t, 0, s ? A.py + 0.06 : A.py, N + (s ? 0.42 : 0.72)))), this.crew(e, a, o, i, n, l, s ? -1.1 : -0.8, s ? -1.8 : -1.55, c, p && v < 0.85, d);
  }
  /** corda esticada de a até b (no espaço da máquina, m.b) */
  cord(e, a, o, s, i, r) {
    this._d.set(s - e, i - a, r - o);
    const n = this._d.length() || 1e-3;
    return this._d.divideScalar(n), this._cq.setFromUnitVectors(this._za, this._d), this._cp.set(e, a, o), this._cs.set(1, 1, n), this.m.l.multiplyMatrices(this.m.b, this.m.t.compose(this._cp, this._cq, this._cs));
  }
  /** o operador da máquina: em pé atrás dela (dz, no espaço da máquina), virado para a frente, com capacete e a túnica do time.
   *  Andando, empurra; na carga, gira a manivela (os braços em volta de ang); esperando, fica com a mão na manivela */
  crew(e, a, o, s, i, r, n, l, c, d, h) {
    const f = e.owner[a], m = e.players[f]?.color ?? "#888", g = so(a * 7 + 1), p = so(a * 13 + 5), v = At(Q0, g), M = { skin: v, hair: At(el, p), tunic: m, skirt: At(tl, g), legs: v, arms: v, weapon: null, shield: null, bigHair: !1, sc: 1, helmet: !0, team: m }, k = "crew:" + f;
    (this.slotH[o] !== a + 8192 || this.lookKey[o] !== k) && (this.slotH[o] = a + 8192, this.lookKey[o] = k, this.colorHuman(o, M));
    const x = s + Math.sin(r) * n, A = i + Math.cos(r) * n, C = h * 6 + a;
    let z = 0, T = 0, P = l + 0.5, R = l, N = 0.08;
    if (c) {
      const L = Math.sin(C * 1.4);
      z = L * 0.55, T = -L * 0.55, P = R = -1.3, N = 0.22;
    } else if (d) {
      const L = Math.sin(C);
      R = l + L * 0.3, P = l - L * 0.3, N = 0.16;
    }
    this.body(o, M, x, Ce(e.map, x, A), A, r, z, T, P, R, 0.1, -0.1, N);
    const O = this.hm;
    O.shield.setMatrixAt(o, It), O.carry.setMatrixAt(o, It);
    for (const L of Or) O[L].setMatrixAt(o, It);
  }
}
const jt = "#b98e62", Qo = "#a67b52", Xa = "#c69c6e", to = "#7d5a3c", ns = "#efe6d2", So = "#e2d6bc", Zt = "#d8bf8c", ya = "#c9ac78", Qt = "#e6d2a4", Tm = "#f1e9d6", ks = "#2f6fb0", ad = "#b8432f", Eo = "#d9b04a", Cm = "#f1ece0", ll = "#a8743c", Sa = "#8a6545", Vt = "#6e4f37", Yn = "#d1b878", Ms = "#cdb48a", od = "#4c9cc0", Ct = "#33261c", Sm = "#5d8f4a", cl = /* @__PURE__ */ new Map();
function Jn(t) {
  let e = cl.get(t);
  if (!e) {
    const a = new Ca(t * Math.SQRT1_2, Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0);
    e = a.index ? a.toNonIndexed() : a, cl.set(t, e);
  }
  return e;
}
function uo(t, e, a, o, s, i, r = Qt) {
  t.add("box", ks, u(e, a - 0.1, o, 0, s + 0.012, 0.05, i + 0.012), 0.02), t.add("box", ad, u(e, a - 0.05, o, 0, s + 0.016, 0.03, i + 0.016), 0.02), t.add("box", r, u(e, a - 0.02, o, 0, s + 0.1, 0.12, i + 0.1), 0.02);
}
function Zn(t, e, a, o, s, i) {
  t.add("cyl8", ya, u(e, a, o, 0, i * 2.6, 0.06, i * 2.6), 0.02), t.add("cyl8", Qt, u(e, a + 0.06, o, 0, i * 2, s - 0.26, i * 2), 0.02);
  for (const [r, n] of [[0, ks], [1, ad]]) t.add("cyl8", n, u(e, a + s - 0.32 + r * 0.045, o, 0, i * 2.08, 0.04, i * 2.08), 0.01);
  t.add("cone7", Sm, u(e, a + s - 0.02, o, 0, i * 3.6, 0.22, i * 3.6, Math.PI), 0.03), t.add("box", Zt, u(e, a + s - 0.02, o, 0, i * 2.6, 0.05, i * 2.6), 0.02);
}
function Zi(t, e, a, o, s, i, r = Zt) {
  t.addGeo(Jn(0.82), r, u(e, 0, a, 0, o, s, i), 0.02), t.add("box", Qt, u(e, s - 0.02, a, 0, o * 0.86, 0.1, i * 0.9), 0.02), t.add("box", ks, u(e, s * 0.55, a + i * 0.42, 0, o * 0.55, s * 0.25, 0.02), 0.02), t.add("cyl5", Vt, u(e, 0, a + i * 0.5 + 0.04, 0, 0.05, s + 0.6, 0.05), 0), t.add("box", Cm, u(e + 0.11, s + 0.38, a + i * 0.5 + 0.04, 0, 0.2, 0.14, 0.02), 0);
}
function sd(t, e, a, o, s, i, r) {
  t.add("box", ya, u(e, i, a, 0, o, r * 0.45, s), 0.02);
  for (const l of [-1, 1])
    t.add("box", ya, u(e + l * (o - 0.07) / 2, i, a, 0, 0.07, r, s), 0.02), t.add("box", ya, u(e, i, a + l * (s - 0.07) / 2, 0, o - 2 * 0.07, r, 0.07), 0.02);
  t.add("box", od, u(e, i, a, 0, o - 2 * 0.07, r * 0.8, s - 2 * 0.07), 0.02);
}
function dl(t, e, a, o) {
  t.add("box", ya, u(e, 0, a, 0, 0.26, 0.1, 0.26), 0.02), t.addGeo(Jn(0.62), "#d9b98a", u(e, 0.1, a, 0, 0.17, o, 0.17), 0.02), t.add("cone4", Eo, u(e, 0.1 + o, a, Math.PI / 4, 0.15, 0.14, 0.15), 0.02);
}
function _r(t, e, a, o = 1) {
  t.add("cyl5", "#8a7055", u(e, 0, a, 0, 0.07 * o, 1 * o, 0.07 * o, 0.05), 0.04);
  for (let s = 0; s < 7; s++) {
    const i = s / 7 * kt;
    t.add("cone4", s % 2 ? "#5d8f3c" : "#679a43", u(e + Math.sin(i) * 0.05, 0.98 * o, a + Math.cos(i) * 0.05, i, 0.16 * o, 0.55 * o, 0.03, Math.PI / 2 + 0.55), 0.06);
  }
}
function ls(t, e, a, o = 1, s = "#b0703f") {
  t.add("ico", s, u(e, 0.18 * o, a, 0, 0.26 * o, 0.32 * o, 0.26 * o), 0.08), t.add("cyl8", s, u(e, 0.3 * o, a, 0, 0.12 * o, 0.08 * o, 0.12 * o), 0.08);
}
function Gr(t, e, a, o, s, i = 1) {
  t.add("ico", "#d8c69a", u(e, a + 0.13 * i, o, s, 0.3 * i, 0.27 * i, 0.25 * i), 0.12), t.add("cyl5", "#a89670", u(e, a + 0.24 * i, o, s, 0.07 * i, 0.07 * i, 0.07 * i), 0.05);
}
function hl(t, e, a, o, s) {
  const i = Math.sin(o), r = Math.cos(o), n = Math.cos(o), l = -Math.sin(o);
  t.add("box", s, u(e, 0.78, a, o, 0.34, 0.42, 1));
  for (const [c, d] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) t.add("box", s, u(e + n * c * 0.12 + i * d * 0.36, 0, a + l * c * 0.12 + r * d * 0.36, o, 0.09, 0.8, 0.09));
  t.add("box", s, u(e + i * 0.52, 1, a + r * 0.52, o, 0.16, 0.5, 0.2, 0.5)), t.add("box", s, u(e + i * 0.72, 1.34, a + r * 0.72, o, 0.15, 0.17, 0.42, 0.25)), t.add("box", "#2a211b", u(e + i * 0.5, 1.1, a + r * 0.5, o, 0.05, 0.42, 0.12, 0.5)), t.add("box", "#2a211b", u(e - i * 0.52, 0.55, a - r * 0.52, o, 0.07, 0.42, 0.07, -0.25));
}
function Em(t, e, a, o, s) {
  t.add("cyl12", "#6b4a2f", u(e, a + s, o, 0, s * 2, 0.06, s * 2, 0, Math.PI / 2), 0.02);
  for (let i = 0; i < 3; i++) t.add("box", "#5a3e28", u(e + 0.035, a + s, o, 0, 0.025, s * 1.9, 0.04, i * Math.PI / 3), 0.02);
}
function Pm(t, e) {
  t.add("box", to, u(0, -0.45, 0, 0, 3.86, 0.5, 3.86), 0.02), t.add("box", Ms, u(0, 0, 0, 0, 3.8, 0.05, 3.8), 0.03);
  for (let s = 0; s < 5; s++) t.add("box", ya, u(0, 0.05, 1.75 - s * 0.42, 0, 0.62, 0.02, 0.36), 0.03);
  const a = e ? 1.42 : 1.12, o = a + 0.05;
  t.add("box", ns, u(0, 0.05, -1.17, 0, 3.1, a, 1.16)), uo(t, 0, 0.05 + a, -1.17, 3.1, 1.16, So), t.add("box", Ct, u(0, 0.05, -0.585, 0, 0.42, 0.82, 0.03), 0), t.add("box", Qt, u(0, 0.85, -0.58, 0, 0.6, 0.08, 0.05), 0.02);
  for (const s of [-1.1, -0.65, 0.65, 1.1]) t.add("box", Ct, u(s, a - 0.28, -0.585, 0, 0.17, 0.1, 0.03), 0);
  for (let s = 0; s < 4; s++) Zn(t, -1.2 + s * 0.8, 0.05, -0.27, a - 0.06, 0.07);
  t.add("box", So, u(0, o - 0.06, -0.4, 0, 3.02, 0.1, 0.62), 0.02), sd(t, 1.05, 0.95, 1, 0.8, 0.05, 0.17);
  for (const [s, i] of [[0.85, 0.82], [1.2, 1.05], [1, 1.15]]) t.add("cyl8", "#4f8a42", u(s, 0.18, i, 0, 0.16, 0.02, 0.16), 0.03);
  if (t.add("cone7", "#f1d7e2", u(1.2, 0.19, 1.05, 0, 0.07, 0.07, 0.07), 0.03), _r(t, -1.35, 1.3, 1.05), _r(t, -1.45, 0.35, 0.9), _r(t, 1.55, -0.1, 0.85), e)
    Zi(t, -1.05, 1.62, 1.1, 1.55, 0.48), Zi(t, 1.05, 1.62, 1.1, 1.55, 0.48), t.add("box", Qt, u(0, 0, 1.62, 0, 1, 1.18, 0.36), 0.02), t.add("box", Ct, u(0, 0, 1.8, 0, 0.42, 0.85, 0.02), 0), uo(t, 0, 1.18, 1.62, 1, 0.36), t.add("box", Qt, u(0, 1.02, -0.47, 0, 0.8, 0.07, 0.24), 0.02), t.add("box", Eo, u(0, 1.09, -0.58, 0, 0.66, 0.36, 0.03), 0.02), t.add("box", Ct, u(0, 1.12, -0.575, 0, 0.5, 0.28, 0.03), 0);
  else {
    for (const s of [-1, 1])
      t.add("box", jt, u(s * 1.88, 0.05, 0.5, 0, 0.12, 0.42, 2.66), 0.03), t.add("box", jt, u(s * 1.15, 0.05, 1.84, 0, 1.58, 0.42, 0.12), 0.03);
    for (const s of [-1, 1]) t.add("box", ns, u(s * 0.4, 0.05, 1.84, 0, 0.16, 0.62, 0.18), 0.02);
  }
}
function Im(t, e) {
  t.add("box", to, u(0, -0.3, 0, 0, 1.84, 0.33, 1.84), 0.02);
  const a = e ? 1.42 : 0.86, o = -0.12, s = 1.3;
  t.add("box", jt, u(-0.08, 0, o, 0, 1.44, e ? 0.8 : a, s)), e && t.add("box", ns, u(-0.08, 0.8, o, 0, 1.46, a - 0.8, s + 0.02));
  for (const i of [-1, 1])
    t.add("box", e ? So : Qo, u(-0.08, a, o + i * (s / 2 - 0.025), 0, 1.44, 0.14, 0.05), 0.02), t.add("box", e ? So : Qo, u(-0.08 + i * 0.695, a, o, 0, 0.05, 0.14, s), 0.02);
  for (const [i, r] of [[-0.62, -0.62], [-0.08, -0.62], [-0.62, -0.2], [-0.08, -0.2]]) t.add("cyl5", Vt, u(i, a, r, 0, 0.04, 0.46, 0.04), 0);
  t.add("box", Yn, u(-0.35, a + 0.46, -0.41, 0, 0.66, 0.04, 0.56), 0.06), t.add("box", e ? So : Xa, u(0.36, a, -0.5, 0, 0.3, 0.3, 0.3), 0.02), t.add("prism", e ? So : Xa, u(0.36, a + 0.3, -0.5, Math.PI / 2, 0.3, 0.16, 0.3), 0.02), t.add("box", Ct, u(0.36, a + 0.12, -0.345, 0, 0.18, 0.18, 0.02), 0);
  for (let i = 0; i < 5; i++) t.add("box", Qo, u(0.77, 0, 0.42 - i * 0.24, 0, 0.18, (i + 1) * a / 5, 0.24), 0.03);
  t.add("box", Ct, u(-0.3, 0, o + s / 2 + 5e-3, 0, 0.3, 0.6, 0.03), 0);
  for (const i of [-1, 1]) t.add("box", ns, u(-0.3 + i * 0.18, 0, o + s / 2 + 0.01, 0, 0.06, 0.66, 0.04), 0.02);
  t.add("box", ns, u(-0.3, 0.6, o + s / 2 + 0.01, 0, 0.42, 0.07, 0.04), 0.02);
  for (const i of [0.2, 0.45]) t.add("box", Ct, u(i, e ? 1.1 : 0.6, o + s / 2 + 5e-3, 0, 0.12, 0.1, 0.03), 0);
  if (e) for (const i of [-0.5, -0.08]) t.add("box", Ct, u(i, 1.1, o + s / 2 + 5e-3, 0, 0.14, 0.18, 0.03), 0);
  t.add("hemi", Qo, u(-0.68, 0, 0.78, 0, 0.32, 0.3, 0.32), 0.04), t.add("box", Ct, u(-0.68, 0.02, 0.93, 0, 0.1, 0.08, 0.03), 0), ls(t, 0.2, 0.75, 0.9);
}
function Rm(t) {
  t.add("box", to, u(0, -0.3, 0, 0, 1.84, 0.33, 1.84), 0.02), t.add("box", Ms, u(0, 0, 0, 0, 1.8, 0.04, 1.8), 0.03);
  for (const e of [-1, 1])
    t.add("box", jt, u(e * 0.86, 0, -0.05, 0, 0.1, 0.48, 1.7), 0.03), t.add("box", jt, u(0, 0, -0.86, 0, 1.62, 0.48, 0.1), 0.03), t.add("box", jt, u(e * 0.55, 0, 0.86, 0, 0.62, 0.48, 0.1), 0.03);
  for (const [e, a, o, s] of [[-0.45, -0.42, 0.33, 0.7], [0.36, -0.42, 0.35, 0.78], [-0.48, 0.32, 0.28, 0.6]])
    t.add("cyl8", Xa, u(e, 0, a, 0, o * 2, s, o * 2)), t.add("hemi", Xa, u(e, s, a, 0, o * 2, o * 1.5, o * 2), 0.04), t.add("box", Ct, u(e, s + o * 0.45, a + o * 0.82, 0, 0.11, 0.11, 0.04), 0);
  for (const e of [-1, 1]) t.add("cyl5", Vt, u(0.36 + e * 0.1, 0, -0.02, 0, 0.035, 1.12, 0.035, -0.32), 0);
  for (let e = 0; e < 5; e++) t.add("box", Sa, u(0.36, 0.14 + e * 0.2, 0.02 - e * 0.066, 0, 0.22, 0.025, 0.03), 0);
  Gr(t, 0.42, 0.04, 0.42, 0.3), Gr(t, 0.15, 0.04, 0.5, 1.2, 0.9), Gr(t, 0.3, 0.24, 0.45, 0.8, 0.8);
}
function wm(t, e) {
  t.add("box", ya, u(0, -0.35, 0, 0, 2.9, 0.42, 2.9), 0.02), t.add("box", Zt, u(0, 0.04, 0, 0, 2.82, 0.04, 2.82), 0.02), t.add("box", Qt, u(0, 0.08, -0.85, 0, 2, 1.2, 1.06)), uo(t, 0, 1.28, -0.85, 2, 1.06), t.add("box", Ct, u(0, 0.08, -0.315, 0, 0.36, 0.72, 0.03), 0);
  for (const a of [-1, 1]) t.add("box", ks, u(a * 0.55, 0.45, -0.31, 0, 0.42, 0.5, 0.02), 0.02);
  for (const a of [-0.75, -0.25, 0.25, 0.75]) Zn(t, a, 0.08, 0.02, 1.05, 0.065);
  if (t.add("box", Zt, u(0, 1.11, -0.12, 0, 1.96, 0.09, 0.4), 0.02), t.add("box", Qt, u(0, 0.08, 0.7, 0, 0.36, 0.3, 0.32), 0.02), t.add("box", Zt, u(0, 0.38, 0.7, 0, 0.44, 0.05, 0.4), 0.02), t.add("cyl8", "#3b2d24", u(0, 0.43, 0.7, 0, 0.26, 0.02, 0.26), 0), e)
    Zi(t, -0.78, 1.18, 0.86, 1.6, 0.44), Zi(t, 0.78, 1.18, 0.86, 1.6, 0.44), t.add("box", Qt, u(0, 0.08, 1.18, 0, 0.72, 1.1, 0.34), 0.02), t.add("box", Ct, u(0, 0.08, 1.35, 0, 0.32, 0.8, 0.02), 0), uo(t, 0, 1.18, 1.18, 0.72, 0.34), dl(t, -1.3, 1.35, 1.55), dl(t, 1.3, 1.35, 1.55);
  else for (const a of [-1, 1])
    t.add("box", Zt, u(a * 0.95, 0.08, 1.2, 0, 0.6, 0.55, 0.28), 0.02), t.add("box", Qt, u(a * 0.95, 0.63, 1.2, 0, 0.64, 0.06, 0.32), 0.02);
}
function qm(t) {
  t.add("box", to, u(0, -0.3, 0, 0, 1.84, 0.33, 1.84), 0.02), t.add("box", ns, u(0, 0, -0.25, 0, 1.6, 1, 1.2)), uo(t, 0, 1, -0.25, 1.6, 1.2, So), t.add("box", Ct, u(0, 0, 0.355, 0, 0.36, 0.66, 0.03), 0);
  for (const e of [-1, 1]) t.add("box", Zt, u(e * 0.22, 0, 0.37, 0, 0.08, 0.74, 0.06), 0.02);
  t.add("box", Zt, u(0, 0.7, 0.37, 0, 0.52, 0.08, 0.06), 0.02), t.add("box", Sa, u(0.45, 0, 0.66, 0, 0.62, 0.36, 0.34), 0.03), t.add("cyl5", Vt, u(0.45, 0.36, 0.66, 0, 0.04, 0.42, 0.04), 0), t.add("box", Eo, u(0.45, 0.76, 0.66, 0, 0.42, 0.025, 0.025), 0.02);
  for (const e of [-1, 1])
    t.add("box", "#9a8a6a", u(0.45 + e * 0.2, 0.58, 0.66, 0, 8e-3, 0.18, 8e-3), 0), t.add("cyl8", Eo, u(0.45 + e * 0.2, 0.56, 0.66, 0, 0.14, 0.02, 0.14), 0.02);
  for (let e = 0; e < 4; e++) t.add("cyl12", Eo, u(0.3 - e * 0.03, 0.37 + e * 0.022, 0.6, 0, 0.12, 0.02, 0.12), 0.03);
  for (const [e, a] of [[-0.45, 0.62], [-0.7, 0.36]])
    t.add("box", Sa, u(e, 0, a, 0.2, 0.34, 0.24, 0.24), 0.03), t.add("box", Eo, u(e, 0.24, a, 0.2, 0.36, 0.04, 0.26), 0.02);
}
const Hr = { juntas: to, blocos: [jt, Qo, Xa, jt], capa: Xa };
function Om(t) {
  t.add("box", to, u(0, -0.32, 0, 0, 2.9, 0.34, 2.9), 0.02);
  for (const c of [-1, 1]) {
    t.add("box", ya, u(c * 0.44, 0, 0, 0, 0.2, 0.3, 2.9), 0.02);
    for (let d = 0; d < 4; d++) t.add("box", "#4f7d3a", u(c * 1.05, 0, -1.08 + d * 0.72, 0, 0.72, 0.1, 0.6), 0.04);
    for (let d = 0; d < 4; d++) for (let h = 0; h < 3; h++) t.add("cone4", "#86b84c", u(c * (0.85 + h * 0.2), 0.1, -1.08 + d * 0.72, h, 0.1, 0.22, 0.1), 0.08);
  }
  t.add("box", Zt, u(0, -0.05, 0, 0, 0.68, 0.08, 2.9), 0.02), t.add("box", od, u(0, 0.03, 0, 0, 0.68, 0.16, 2.88), 0.02);
  for (const c of [-1, 1]) t.add("box", Vt, u(c * 0.4, 0, -0.5, 0, 0.08, 0.62, 0.08), 0.02);
  t.add("box", Vt, u(0, 0.55, -0.5, 0, 0.9, 0.07, 0.08), 0.02), t.add("box", Sa, u(0, 0.24, -0.5, 0, 0.66, 0.24, 0.05), 0.03), t.add("cyl5", Vt, u(0.85, 0, 0.55, 0, 0.08, 1.2, 0.08), 0);
  const e = 0.38, a = 1.5, o = 0.85, s = 1.2, i = o - Math.cos(e) * a * 0.62, r = s + Math.sin(e) * a * 0.62, n = o + Math.cos(e) * a * 0.38, l = s - Math.sin(e) * a * 0.38;
  t.add("box", Sa, u((i + n) / 2, (r + l) / 2 - 0.025, 0.55, 0, a, 0.05, 0.05, 0, -e), 0), t.add("ico", Qo, u(n + 0.05, l - 0.08, 0.55, 0, 0.24, 0.22, 0.24), 0.05), t.add("box", "#7a6a50", u(i, r - 0.55, 0.55, 0, 0.01, 0.55, 0.01), 0), t.add("cyl8", "#8a5a34", u(i, r - 0.7, 0.55, 0, 0.16, 0.15, 0.16), 0.03);
}
function Nm(t) {
  t.add("box", ya, u(0, -0.32, 0, 0, 2.9, 0.4, 2.9), 0.02), t.add("box", Zt, u(0, 0.04, 0, 0, 2.84, 0.05, 2.84), 0.02);
  const e = (o, s, i) => {
    const r = Math.cos(i), n = -Math.sin(i), l = Math.sin(i), c = Math.cos(i);
    for (const [d, h] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) t.add("cyl5", Vt, u(o + r * d * 0.42 + l * h * 0.3, 0.06, s + n * d * 0.42 + c * h * 0.3, 0, 0.05, h > 0 ? 1 : 1.18, 0.05), 0);
    for (let d = 0; d < 6; d++) t.add("box", d % 2 ? "#f1ece0" : ks, u(o + r * (-0.42 + 0.084 + d * 0.168), 1.12, s + n * (-0.42 + 0.084 + d * 0.168), i, 0.168, 0.03, 0.78, 0.2), 0.02);
    t.add("box", Sa, u(o + l * 0.18, 0.06, s + c * 0.18, i, 0.8, 0.4, 0.26), 0.03);
  };
  e(0.55, -0.75, 0), e(0.6, 0.55, 0), ls(t, 0.25, -0.35, 0.9), ls(t, 0.45, -0.32, 0.8, "#a35f3b"), ls(t, 0.95, 0.15, 0.85);
  for (const [o, s] of [[0.9, -0.3], [1.1, 1]])
    t.add("cyl8", "#b8954f", u(o, 0.06, s, 0, 0.3, 0.22, 0.3), 0.04), t.add("ico", "#d9a43a", u(o, 0.28, s, 0, 0.22, 0.1, 0.22), 0.05);
  for (let o = 0; o < 3; o++) t.add("cyl8", "#9a5a3a", u(0.25 + o * 0.05, 0.12 + o % 2 * 0.16, 1.25, 0, 0.15, 1, 0.15, 0, Math.PI / 2), 0.02);
  const a = -0.85;
  for (const o of [-0.5, 0.5]) t.add("box", Vt, u(a, 0.06, o, 0, 0.5, 0.25, 0.08), 0.02);
  t.add("box", "#c9a05a", u(a, 0.3, 0, 0, 0.5, 0.2, 1.5), 0.04);
  for (const o of [-1, 1]) t.add("cone4", "#c9a05a", u(a, 0.32, o * 0.75, Math.PI / 4, 0.42, 0.55, 0.42, o * (Math.PI / 2 - 0.5)), 0.04);
  for (let o = -3; o <= 3; o++) t.add("box", "#9a7a3e", u(a, 0.3, o * 0.2, 0, 0.52, 0.21, 0.025), 0.02);
  t.add("cyl5", Vt, u(a, 0.5, -0.1, 0, 0.05, 1.3, 0.05), 0), t.add("cyl8", "#efe6d0", u(a, 1.55, -0.1, 0, 0.1, 0.12, 0.1, 0, Math.PI / 2), 0.02), t.add("box", "#efe6d0", u(a, 1.5, -0.1, 0, 0.9, 0.08, 0.07), 0.02);
}
function Bm(t) {
  t.add("box", ya, u(0, -0.32, 0, 0, 2.9, 0.38, 2.9), 0.02), t.add("box", Ms, u(0, 0.03, 0.15, 0, 2.8, 0.04, 2.5), 0.03), t.add("box", Qt, u(0, 0.05, -1.05, 0, 2.7, 1.1, 0.72)), uo(t, 0, 1.15, -1.05, 2.7, 0.72);
  for (const e of [-1, 1])
    t.add("box", Qt, u(e * 1.1, 0.05, 0.05, 0, 0.5, 0.92, 1.5)), uo(t, e * 1.1, 0.97, 0.05, 0.5, 1.5);
  for (const e of [-0.6, -0.2, 0.2, 0.6]) Zn(t, e, 0.05, -0.55, 0.96, 0.055);
  t.add("box", Zt, u(0, 1, -0.62, 0, 1.6, 0.08, 0.26), 0.02), t.add("box", Ct, u(0, 0.05, -0.685, 0, 0.32, 0.62, 0.03), 0), sd(t, -0.35, 0.35, 0.6, 0.6, 0.05, 0.14);
  for (let e = 0; e < 3; e++) {
    t.add("box", "#5e3f2a", u(0.38, 0.05, -0.05 + e * 0.4, 0, 0.42, 0.06, 0.28), 0.03);
    for (let a = 0; a < 3; a++) t.add("ico", e === 1 ? "#7fae4a" : "#5f9a42", u(0.25 + a * 0.13, 0.15, -0.05 + e * 0.4, a, 0.12, 0.14, 0.12), 0.06);
  }
  t.add("box", Sa, u(-0.3, 0.05, 1.05, 0, 0.8, 0.34, 0.3), 0.03);
  for (let e = 0; e < 4; e++) t.add("cyl8", "#efe6cf", u(-0.58 + e * 0.12, 0.42, 1.05 + e % 2 * 0.05, 0, 0.06, 0.26, 0.06, 0, Math.PI / 2), 0.02);
  t.add("box", "#3a3530", u(0, 0.39, 1, 0.2, 0.2, 0.02, 0.06), 0.02);
  for (const e of [-1, 1])
    t.add("box", Zt, u(e * 0.78, 0.05, 1.38, 0, 0.75, 0.5, 0.14), 0.02);
}
function Fm(t) {
  t.add("box", to, u(0, -0.32, 0, 0, 2.9, 0.36, 2.9), 0.02), t.add("box", Ms, u(0, 0.03, 0, 0, 2.84, 0.04, 2.84), 0.03), t.addGeo(Jn(0.86), jt, u(-0.75, 0, -0.75, 0, 1, 1.95, 1), 0.02);
  for (let e = 0; e < 4; e++) for (const a of [-1, 1]) {
    const o = -0.36 + e * 0.24;
    t.add("box", Xa, u(-0.75 + o, 1.95, -0.75 + a * 0.4, 0, 0.12, 0.16, 0.08), 0.02), t.add("box", Xa, u(-0.75 + a * 0.4, 1.95, -0.75 + o, 0, 0.08, 0.16, 0.12), 0.02);
  }
  t.add("box", Ct, u(-0.75, 0, -0.27, 0, 0.3, 0.55, 0.03), 0), t.add("box", Ct, u(-0.75, 1.35, -0.29, 0, 0.12, 0.2, 0.03), 0);
  for (const e of [-1, 1])
    t.add("box", jt, u(1.38, 0.03, e * 0.75, 0, 0.12, 0.45, 1.25), 0.03), t.add("box", jt, u(e * 0.75 + 0.3, 0.03, 1.38, 0, 1, 0.45, 0.12), 0.03);
  for (const [e, a] of [[0.35, 0.2], [1.1, 0.2], [0.35, 0.95], [1.1, 0.95]]) t.add("cyl5", Vt, u(e, 0.03, a, 0, 0.05, 0.95, 0.05), 0);
  t.add("box", Yn, u(0.72, 0.98, 0.58, 0, 0.95, 0.04, 0.95), 0.06), t.add("box", Sa, u(0.72, 0.03, 0.85, 0, 0.7, 0.22, 0.18), 0.03);
  for (let e = 0; e < 4; e++) t.add("cyl5", "#7a5a3c", u(-0.15 + e * 0.08, 0.03, -0.25, 0, 0.03, 1.45, 0.03, -0.18), 0);
  ls(t, 0, 0.5, 0.9), ls(t, -0.25, 0.65, 0.75);
}
function Dm(t) {
  t.add("box", to, u(0, -0.32, 0, 0, 2.9, 0.36, 2.9), 0.02), t.add("box", Ms, u(0, 0.03, 0, 0, 2.84, 0.04, 2.84), 0.03), t.add("box", jt, u(0, 0.03, -1.1, 0, 2.3, 1.15, 0.16));
  for (const o of [-1.05, -0.35, 0.35, 1.05]) for (const s of [-0.3, 0.6]) t.add("cyl8", Qt, u(o, 0.03, s, 0, 0.14, 1.72, 0.14), 0.02);
  t.add("box", Yn, u(0, 1.8, -0.25, 0, 2.3, 0.06, 1.8), 0.06), t.add("box", Vt, u(0, 1.75, -0.25, 0, 2.34, 0.05, 1.84), 0.02);
  const e = -0.5, a = -0.55;
  t.add("box", Sa, u(e, 0.42, a, 0, 0.6, 0.04, 0.5), 0.02), t.add("box", ll, u(e, 0.46, a + 0.24, 0, 0.6, 0.38, 0.03), 0.02);
  for (const o of [-1, 1])
    t.add("box", ll, u(e + o * 0.3, 0.46, a + 0.05, 0, 0.03, 0.28, 0.42), 0.02), Em(t, e + o * 0.36, 0.03, a - 0.12, 0.38);
  t.add("box", Vt, u(e, 0.3, a + 0.78, 0, 0.05, 0.05, 1.1, 0.25), 0.02), hl(t, 0.55, -0.35, Math.PI, "#6b4a32"), hl(t, 1, 0.25, Math.PI * 0.95, "#8a5f3c"), t.add("box", Sa, u(0.75, 0.03, -0.88, 0, 1, 0.36, 0.22), 0.03);
}
function Lm(t) {
  t.add("box", to, u(0, -0.32, 0, 0, 2.9, 0.36, 2.9), 0.02), t.add("box", Ms, u(0, 0.03, 0, 0, 2.84, 0.04, 2.84), 0.03), t.add("box", jt, u(0, 0.03, -0.9, 0, 2.6, 1.05, 0.95)), uo(t, 0, 1.08, -0.9, 2.6, 0.95, Xa), t.add("box", Ct, u(0, 0.03, -0.42, 0, 0.42, 0.7, 0.03), 0);
  for (const e of [-0.9, -0.5, 0.5, 0.9]) t.add("box", Ct, u(e, 0.7, -0.42, 0, 0.14, 0.12, 0.03), 0);
  for (const e of [-1, 1])
    t.add("box", jt, u(e * 1.38, 0.03, 0.45, 0, 0.12, 0.5, 1.8), 0.03), t.add("box", jt, u(e * 0.85, 0.03, 1.38, 0, 1, 0.5, 0.12), 0.03);
  for (let e = 0; e < 4; e++) {
    const a = -1 + e * 0.28;
    t.add("box", e % 2 ? "#8a5a34" : "#a06a3e", u(a, 0.03, -0.38, 0, 0.2, 0.32, 0.03, -0.12), 0.02), t.add("cyl12", e % 2 ? "#8a5a34" : "#a06a3e", u(a, 0.34, -0.34, 0, 0.2, 0.03, 0.2, Math.PI / 2 - 0.12), 0.02);
  }
  t.add("box", Vt, u(0.75, 0.6, -0.3, 0, 0.8, 0.05, 0.06), 0);
  for (let e = 0; e < 5; e++) t.add("cyl5", "#7a5a3c", u(0.45 + e * 0.15, 0.03, -0.25, 0, 0.03, 1.35, 0.03, -0.1), 0);
  for (const [e, a] of [[-0.6, 0.6], [0.55, 0.75]]) t.add("cyl8", "#b8954f", u(e, 0.03, a, 0, 0.36, 0.06, 0.36), 0.03);
}
function jm(t) {
  t.add("box", ya, u(0, -0.42, -0.3, 0, 4.4, 0.48, 4), 0.02), t.add("box", Zt, u(0, 0, -0.3, 0, 4.1, 0.07, 4), 0.02);
  const e = 3.7, a = 2.55, o = -0.45;
  t.add("cone4", Tm, u(0, 0.06, o, Math.PI / 4, e * Math.SQRT2, a, e * Math.SQRT2), 0.015), t.add("cone4", Eo, u(0, 0.06 + a * 0.88, o, Math.PI / 4, e * Math.SQRT2 * 0.12, a * 0.12 + 0.01, e * Math.SQRT2 * 0.12), 0.015), t.add("box", Ct, u(0, 0.55, o + e * (0.5 - 0.55 / a / 2) + 0.03, 0, 0.18, 0.2, 0.08, 0.55), 0);
  const s = "#d6b980", i = "#c4a56c", r = "#c9a85e", n = 1.35, l = new bt().makeTranslation(1.55, 0.06, 1.72).multiply(new bt().makeScale(n, n, n)), c = (d, h, f = 0.03) => t.add("box", d, l.clone().multiply(h), f);
  c(i, u(0, 0, -0.12, 0, 0.56, 0.1, 1.25), 0.02), c(s, u(0, 0.1, -0.3, 0, 0.36, 0.3, 0.78));
  for (const d of [-1, 1]) c(s, u(d * 0.11, 0.1, 0.32, 0, 0.1, 0.09, 0.42));
  c(s, u(0, 0.1, 0.06, 0, 0.3, 0.42, 0.22)), c(r, u(0, 0.46, 0.06, 0, 0.3, 0.22, 0.26));
  for (const d of [-1, 1]) c(r, u(d * 0.13, 0.24, 0.1, 0, 0.06, 0.32, 0.12));
  for (const d of [0.52, 0.6]) c(ks, u(0, d, 0.06, 0, 0.31, 0.02, 0.265), 0.01);
  c(s, u(0, 0.32, 0.18, 0, 0.17, 0.2, 0.06), 0.02), c(i, u(0, 0.1, -0.72, 0, 0.06, 0.06, 0.3, 0.35));
}
const id = /* @__PURE__ */ new Set(["center", "house", "depot", "military", "temple", "mint", "tufa", "aqueduct", "basilica", "termas", "coliseu", "stable"]), rd = (t, e) => ["center", "house", "temple", "stable"].includes(t) && e >= 5 ? 5 : 3;
function _m(t, e, a) {
  switch (e) {
    case "center":
      Pm(t, a >= 5);
      break;
    case "house":
      Im(t, a >= 5);
      break;
    case "depot":
      Rm(t);
      break;
    case "military":
      Lm(t);
      break;
    case "temple":
      wm(t, a >= 5);
      break;
    case "mint":
      qm(t);
      break;
    case "aqueduct":
      Om(t);
      break;
    case "basilica":
      Nm(t);
      break;
    case "termas":
      Bm(t);
      break;
    case "coliseu":
      jm(t);
      break;
    case "stable":
      a >= 5 ? Dm(t) : Fm(t);
      break;
  }
}
const ul = {
  temple: { f: [0, 0.45, 0.7, 0.14], s: [0, 0.7, 0.7, 0.35] }
}, Be = "#6e4f37", Tt = "#8a6545", Ur = "#a0754c", bo = "#c9a75e", Xo = "#b8954f", vi = "#cdb48a", vn = "#9b968c", fl = "#b98b62", Xt = "#b5813e", Os = "#8a857c", yi = "#a7a196";
function xi(t, e, a, o, s, i, r) {
  const n = r() * kt;
  t.add("cone7", i, u(e, 0, a, n, o * 2, s, o * 2));
  for (let l = 0; l < 3; l++) {
    const c = l * kt / 3 + n;
    t.add("cyl5", Be, u(e + Math.cos(c) * 0.08, s - 0.3, a + Math.sin(c) * 0.08, 0, 0.05, 0.6, 0.05, Math.sin(c) * 0.3, Math.cos(c) * 0.3));
  }
  t.add("box", "#3b2b1f", u(e + Math.sin(n) * o * 0.95, 0, a + Math.cos(n) * o * 0.95, n, 0.36, s * 0.4, 0.05, -Math.atan2(o, s)));
}
function ml(t, e, a, o, s, i, r, n, l, c = 0) {
  t.add("cyl8", n, u(e, 0, a, c, o * 2, i, s * 2)), t.add("cone7", l, u(e, i - 0.06, a, c, o * 2 + 0.44, r, s * 2 + 0.44));
  const d = i - 0.06 + r * 0.86, h = Math.sin(c), f = Math.cos(c), m = Math.cos(c), g = -Math.sin(c);
  for (const p of [-1, 1]) t.add("cyl5", Be, u(e + m * p * 0.05, d, a + g * p * 0.05, c, 0.045, 0.42, 0.045, 0, p * 0.62));
  t.add("box", "#3a2a1e", u(e + h * s * 0.94, 0, a + f * s * 0.94, c, 0.42, i * 0.8, 0.08));
}
function Vr(t, e, a, o, s, i, r, n) {
  const l = Math.cos(r), c = -Math.sin(r), d = Math.sin(r), h = Math.cos(r);
  for (const [f, m] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) t.add("cyl5", Be, u(e + l * f * o / 2 + d * m * s / 2, 0, a + c * f * o / 2 + h * m * s / 2, 0, 0.07, m > 0 ? 1.15 : 1.35, 0.07));
  t.add("box", i, u(e, 1.24, a, r, o + 0.2, 0.05, s + 0.3, 0.18)), t.add("box", Tt, u(e + d * s * 0.3, 0, a + h * s * 0.3, r, o * 0.9, 0.55, 0.32)), n.forEach((f, m) => t.add(m % 2 ? "ico" : "cyl8", f, u(e + d * s * 0.3 + l * (m - (n.length - 1) / 2) * 0.24, 0.55, a + h * s * 0.3 + c * (m - (n.length - 1) / 2) * 0.24, 0, 0.17, m % 2 ? 0.17 : 0.2, 0.17)));
}
function Gm(t, e, a, o, s) {
  const i = Math.sin(o), r = Math.cos(o), n = Math.cos(o), l = -Math.sin(o);
  t.add("box", s, u(e, 0.78, a, o, 0.34, 0.42, 1));
  for (const [c, d] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) t.add("box", s, u(e + n * c * 0.12 + i * d * 0.36, 0, a + l * c * 0.12 + r * d * 0.36, o, 0.09, 0.8, 0.09));
  t.add("box", s, u(e + i * 0.52, 1, a + r * 0.52, o, 0.16, 0.5, 0.2, 0.5)), t.add("box", s, u(e + i * 0.72, 1.34, a + r * 0.72, o, 0.15, 0.17, 0.42, 0.25)), t.add("box", "#2a211b", u(e + i * 0.5, 1.1, a + r * 0.5, o, 0.05, 0.42, 0.12, 0.5)), t.add("box", "#2a211b", u(e - i * 0.52, 0.55, a - r * 0.52, o, 0.07, 0.42, 0.07, -0.25));
}
function pl(t, e, a, o, s, i, r = 0) {
  t.add("cyl8", "#6b4a2f", u(e, a + s * Math.cos(r), o, i, s * 2, 0.08, s * 2, 0, Math.PI / 2 + r));
}
function ki(t, e, a, o = 1) {
  for (let s = 0; s < 9; s++) {
    const i = s / 9 * kt;
    t.add("dode", "#8a857c", u(e + Math.cos(i) * 0.5 * o, 0.05, a + Math.sin(i) * 0.5 * o, i, 0.24 * o, 0.18 * o, 0.24 * o));
  }
  t.add("cyl5", "#4a3526", u(e, 0.08, a, 0.3, 0.1, 0.8 * o, 0.1, Math.PI / 2, 0)), t.add("cyl5", "#4a3526", u(e, 0.1, a, 1.9, 0.1, 0.8 * o, 0.1, Math.PI / 2, 0));
}
function Mi(t, e, a, o, s, i, r, n, l, c = 0, d = 0) {
  t.add("box", n, u(e, d, a, c, o, i, s)), t.add("prism", l, u(e, d + i - 0.04, a, c, o + 0.4, r, s + 0.36)), t.add("box", "#3a2a1e", u(e + Math.sin(c) * (s / 2 + 0.01), d, a + Math.cos(c) * (s / 2 + 0.01), c, Math.min(0.5, o * 0.3), i * 0.72, 0.06));
}
function gl(t, e, a, o) {
  for (let s = 0; s < a; s++) {
    const i = s / a * kt;
    t.add("box", vn, u(Math.cos(i) * e, 0, Math.sin(i) * e, i, 0.3, o * (0.8 + s % 3 * 0.15), 0.22));
  }
}
function Hm(t, e) {
  const a = Math.round(e * 4);
  for (let o = 0; o <= a; o++) {
    const s = -e + o * 2 * e / a;
    for (const [i, r] of [[s, -e], [s, e], [-e, s], [e, s]]) t.add("cyl5", Be, u(i, 0, r, 0, 0.08, 0.6, 0.08));
  }
  for (const o of [0.25, 0.48])
    t.add("box", Tt, u(0, o, -e, 0, e * 2, 0.05, 0.05)), t.add("box", Tt, u(0, o, e, 0, e * 2, 0.05, 0.05)), t.add("box", Tt, u(-e, o, 0, 0, 0.05, 0.05, e * 2)), t.add("box", Tt, u(e, o, 0, 0, 0.05, 0.05, e * 2));
}
function Wr(t, e, a, o) {
  t.add("ico", "#ece6d6", u(e, 0.32, a, o, 0.5, 0.36, 0.62)), t.add("box", "#3a332e", u(e + Math.sin(o) * 0.32, 0.36, a + Math.cos(o) * 0.32, o, 0.13, 0.16, 0.2));
  for (const [s, i] of [[-0.1, -0.15], [0.1, -0.15], [-0.1, 0.15], [0.1, 0.15]]) t.add("box", "#3a332e", u(e + s, 0, a + i, o, 0.05, 0.2, 0.05));
}
const Fo = "#b4532f", Ua = "#94402a", vs = "#ede6d7", Ya = "#ddd2bd", Ws = "#d3ae79", Va = "#b9673e", ja = "#c9b98e", Um = "#b9a87e", Do = "#d6c9a2", Vm = "#6c624e", Wm = "#b3ac9d", Km = "#a59e8f", ma = "#e0dacb", qo = "#d0c9b8", Et = "#f4f0e7", Xm = "#b06a40", Ym = "#d8c69a", bl = "#dfe3e8", vl = "#6f7276", Qi = "#4c9cc0", yt = "#33261c", Ta = (t, e, a) => [t * Math.cos(a) + e * Math.sin(a), -t * Math.sin(a) + e * Math.cos(a)], Jm = (t, e, a, o, s, i, r, n = 0.03) => t.poly(e, [[a, r, o], [s, r, o], [s, r, i], [a, r, i]], n);
function xa(t, e, a, o, s, i, r, n = 0, l = Fo) {
  t.add("prism", l, u(e, a, o, n, s, i, r), 0.03);
  const c = Math.max(3, Math.round(r / 0.2)), d = Math.hypot(s / 2, i), h = Math.atan2(i, s / 2);
  for (const f of [-1, 1]) for (let m = 0; m < c; m++) {
    const [g, p] = Ta(f * s / 4, -r / 2 + (m + 0.5) * r / c, n);
    t.add("box", Ua, u(e + g, a + i / 2, o + p, n, d * 0.97, 0.03, 0.05, 0, -f * h), 0.04);
  }
  t.add("box", Ua, u(e, a + i - 0.035, o, n, 0.09, 0.07, r), 0.03);
}
function Qn(t, e, a, o, s, i, r, n, l) {
  const [c, d] = Ta(0, r / 2 + 0.013, n);
  t.add("prism", l, u(e + c, a + 0.035, o + d, n, s * 0.84, i * 0.82, 0.026), 0.02);
}
function yl(t, e, a, o) {
  t.add("cone4", Fo, u(0, e, 0, Math.PI / 4, a, o, a), 0.03);
  const s = Math.hypot(a / 2, o), i = Math.atan2(a / 2, o);
  for (let r = 0; r < 4; r++) {
    const n = r * Math.PI / 2 + Math.PI / 4;
    t.add("box", Ua, u(0, e + o, 0, n, 0.07, s, 0.07, Math.PI - i), 0.03);
  }
  t.add("cone4", Va, u(0, e + o - 0.04, 0, Math.PI / 4, 0.14, 0.2, 0.14), 0.03);
}
function Wa(t, e, a, o, s, i, r, n = r, l = !1) {
  if (t.add("box", n, u(e, a, o, 0, i * 2.7, 0.05, i * 2.7), 0.02), t.add("cyl8", r, u(e, a + 0.05, o, 0, i * 2, s - 0.12, i * 2), 0.02), t.add("box", n, u(e, a + s - 0.075, o, Math.PI / 4, i * 2.1, 0.04, i * 2.1), 0.02), t.add("box", n, u(e, a + s - 0.04, o, 0, i * 2.9, 0.04, i * 2.9), 0.02), l) for (const c of [-1, 1]) t.add("cyl8", n, u(e + c * i * 1.3, a + s - 0.095, o - i * 1.3, 0, 0.075, i * 2.6, 0.075, Math.PI / 2), 0.02);
}
function nd(t, e, a, o = 1, s = Xm) {
  t.add("ico", s, u(e, 0.2 * o, a, 0, 0.19 * o, 0.34 * o, 0.19 * o), 0.08), t.add("cyl5", s, u(e, 0.34 * o, a, 0, 0.065 * o, 0.13 * o, 0.065 * o), 0.08), t.add("cyl8", s, u(e, 0.46 * o, a, 0, 0.09 * o, 0.025 * o, 0.09 * o), 0.08);
  for (const i of [-1, 1]) t.add("box", s, u(e + i * 0.055 * o, 0.33 * o, a, 0, 0.02 * o, 0.12 * o, 0.03 * o, 0, i * 0.3), 0.08);
}
function xl(t, e, a, o, s, i = 1) {
  t.add("ico", Ym, u(e, a + 0.13 * i, o, s, 0.3 * i, 0.27 * i, 0.25 * i), 0.12), t.add("cyl5", "#a89670", u(e, a + 0.24 * i, o, s, 0.07 * i, 0.07 * i, 0.07 * i), 0.05);
}
const Ai = 0.42;
function yn(t, e, a, o, s, i = !1) {
  i ? (t.add("cyl8", o, u(e, 0, a, 0, 0.56, 0.34, 0.56), 0.03), t.add("cyl8", s, u(e, 0.34, a, 0, 0.64, 0.06, 0.64), 0.02)) : (t.add("box", o, u(e, 0, a, 0, 0.36, 0.34, 0.34), 0.03), t.add("box", s, u(e, 0.34, a, 0, 0.44, 0.06, 0.42), 0.02)), t.add("cyl8", "#3b2d24", u(e, 0.4, a, 0, 0.3, 0.02, 0.3), 0);
}
function kl(t, e, a, o) {
  t.add("box", o, u(e, 0, a, 0, 0.36, 0.32, 0.36), 0.02), Wa(t, e, 0.32, a, 1.25, 0.08, o);
  const s = "#c9a24a";
  t.add("box", s, u(e, 1.57, a, 0, 0.12, 0.26, 0.09), 0.05), t.add("ico", s, u(e, 1.9, a, 0, 0.1, 0.11, 0.1), 0.05), t.add("box", s, u(e + 0.08, 1.7, a, 0, 0.04, 0.24, 0.04, 0, -0.5), 0.05);
}
function Zm(t, e, a = !1) {
  const o = e ? ma : Wm, s = e ? qo : Km, i = e ? "#aaa393" : "#87806f";
  t.add("box", i, u(0, -0.45, 0, 0, 3.86, 0.5, 3.86), 0.02);
  const r = 6, n = 3.86 / r;
  for (let l = 0; l < r; l++) for (let c = 0; c < r; c++) Jm(t, (l * 7 + c * 5) % 3 ? o : s, -1.93 + l * n + 0.02, -1.93 + c * n + 0.02, -1.93 + (l + 1) * n - 0.02, -1.93 + (c + 1) * n - 0.02, 0.06);
  if (e) {
    t.add("box", qo, u(0, 0.05, -1, 0, 3.1, 0.22, 1.42), 0.02);
    for (let l = 0; l < 2; l++) t.add("box", ma, u(0, 0.05, -0.27 + l * 0, 0, 2.2, 0.15 - l * 0.07, 0.12 + (1 - l) * 0.12), 0.02);
    t.add("box", vs, u(0, 0.27, -1.2, 0, 2.9, 1.35, 0.96)), t.add("box", Xt, u(0, 0.27, -0.71, 0, 0.56, 0.9, 0.03), 0.02);
    for (const l of [-0.95, 0.95]) t.add("box", yt, u(l, 0.85, -0.71, 0, 0.22, 0.4, 0.03), 0);
    for (let l = 0; l < 6; l++) Wa(t, -1.35 + l * 0.54, 0.27, -0.42, 1.35, 0.065, Et, Et, !0);
    t.add("box", Ya, u(0, 1.62, -0.92, 0, 3.12, 0.14, 1.6), 0.02), xa(t, 0, 1.76, -0.92, 3.2, 0.62, 1.62, 0), Qn(t, 0, 1.76, -0.92, 3.2, 0.62, 1.62, 0, vs), t.add("box", qo, u(-0.55, 0.06, 0.85, 0, 1.3, 0.44, 0.6), 0.02), t.add("box", ma, u(-0.55, 0.5, 0.85, 0, 1.36, 0.06, 0.66), 0.02);
    for (const l of [-1, -0.55, -0.1]) t.add("cone4", Xt, u(l, 0.28, 1.15, Math.PI / 4, 0.13, 0.24, 0.13, Math.PI / 2), 0.03);
    for (const l of [-1.15, 0.05]) t.add("box", ma, u(l, 0.56, 0.85, 0, 0.06, 0.2, 0.6), 0.02);
    if (yn(t, 1.2, 1.3, Et, ma, !0), !a) kl(t, -1.45, 1.5, Et);
    else {
      t.add("box", Et, u(-1.45, 0.06, 1.45, 0, 0.42, 0.34, 0.42), 0.02), t.add("cyl12", Et, u(-1.45, 0.4, 1.45, 0, 0.26, 2.1, 0.26), 0.02);
      const l = 0.135, c = 0.3, d = 12, h = Math.atan2(c, 2 * Math.PI * l);
      for (let f = 0; f < 6 * d; f++) {
        const m = f * 2 * Math.PI / d;
        t.add("box", "#d9d2c2", u(-1.45 + Math.sin(m) * l, 0.55 + f * c / d, 1.45 + Math.cos(m) * l, m, 2 * Math.PI * l / d * 1.08, 0.035, 0.025, 0, h), 0.02);
      }
      t.add("box", Et, u(-1.45, 2.5, 1.45, 0, 0.34, 0.07, 0.34), 0.02), t.add("cone7", zi, u(-1.45, 2.57, 1.45, 0, 0.16, 0.3, 0.14), 0.03), t.add("ico", zi, u(-1.45, 2.93, 1.45, 0, 0.1, 0.11, 0.1), 0.03);
      for (const [f, m, g] of [[-1.42, 1.78, 1], [1.42, 1.78, 1], [0, 2.4, 1.15]])
        t.add("box", Et, u(f, m - 0.03, -0.2, 0, 0.17 * g, 0.09, 0.17 * g), 0.02), t.add("cone7", zi, u(f, m + 0.06, -0.2, 0, 0.14 * g, 0.26 * g, 0.12 * g), 0.03), t.add("ico", zi, u(f, m + 0.06 + 0.3 * g, -0.2, 0, 0.08 * g, 0.09 * g, 0.08 * g), 0.03);
    }
  } else {
    t.add("box", Ws, u(0, 0.05, -1.15, 0, 3, 1.2, 1)), t.add("box", Va, u(0, 1.12, -1.15, 0, 3.04, 0.13, 1.04), 0.02), t.add("box", yt, u(0, 0.05, -0.64, 0, 0.42, 0.72, 0.03), 0);
    for (const l of [-1, 1]) t.add("box", yt, u(l, 0.55, -0.64, 0, 0.24, 0.3, 0.03), 0);
    for (let l = 0; l < 5; l++) Wa(t, -1.3 + l * 0.65, 0.05, -0.32, 1.12, 0.075, "#eadfc6", Ws);
    t.add("box", Va, u(0, 1.17, -0.32, 0, 2.86, 0.1, 0.2), 0.02), xa(t, 0, 1.25, -0.95, 1.72, 0.5, 3.15, Math.PI / 2), yn(t, 1.2, 1.3, ja, Do, !0), kl(t, -1.3, 1.25, Do), t.add("cyl8", ja, u(-0.15, 0.06, 0.95, 0, 0.44, 0.28, 0.44), 0.03), t.add("cyl8", "#2c3a40", u(-0.15, 0.3, 0.95, 0, 0.3, 0.05, 0.3), 0);
  }
}
function Qm(t, e) {
  const a = e ? "#f0e9dc" : "#d9bb8c", o = e ? 1 : 0.9, s = 0.8, i = 0.15, r = 0.25, n = e ? "#b8553a" : "#c9925f", l = s + 0.1, c = o + 0.1, d = o - 0.14, h = Math.atan2(c - d, l - r);
  t.add("box", e ? "#c9c0ae" : "#b9a684", u(0, -0.3, 0, 0, s * 2 + 0.04, 0.33, s * 2 + 0.04), 0.02);
  for (const f of [-1, 1])
    t.add("box", a, u(0, 0, f * (s - i / 2), 0, s * 2, o - 0.012, i)), t.add("box", a, u(f * (s - i / 2), 0, 0, 0, i, o - 0.012, s * 2 - i * 2));
  if (e) for (const f of [-1, 1])
    t.add("box", "#a5432f", u(0, 0, f * (s + 3e-3), 0, s * 2 + 0.012, 0.16, 0.02), 0.02), t.add("box", "#a5432f", u(f * (s + 3e-3), 0, 0, 0, 0.02, 0.16, s * 2), 0.02);
  for (const f of [-1, 1])
    t.add("box", n, u(0, 0, f * (r + 0.02), 0, r * 2 + 0.08, d - 0.02, 0.04), 0.03), t.add("box", n, u(f * (r + 0.02), 0, 0, 0, 0.04, d - 0.02, r * 2), 0.03);
  t.add("box", "#d6cbb5", u(0, 0, 0, 0, r * 2, 0.03, r * 2), 0.02), t.add("box", "#b5a991", u(0, 0.03, 0, 0, 0.3, 0.04, 0.3), 0.02), t.add("box", Qi, u(0, 0.05, 0, 0, 0.23, 0.03, 0.23), 0.02);
  for (let f = 0; f < 4; f++) {
    const m = f * Math.PI / 2, g = (x, A, C) => {
      const [z, T] = Ta(x, C, m);
      return [z, A, T];
    };
    t.poly(Fo, [g(-l, c, l), g(l, c, l), g(r, d, r), g(-r, d, r)], 0.04);
    for (const x of [-0.66, -0.44, -0.22, 0, 0.22, 0.44, 0.66]) {
      const A = Math.max(Math.abs(x) + 0.03, r), C = (A + l) / 2, z = d + (C - r) * Math.tan(h), [T, P] = Ta(x, C, m);
      t.add("box", Ua, u(T, z, P, m, 0.045, 0.03, (l - A) / Math.cos(h), -h), 0.04);
    }
    const [p, v] = Ta(0, l, m), [M, k] = Ta(0, r, m);
    t.add("box", Ua, u(p, c - 0.07, v, m, l * 2, 0.07, 0.04), 0.02), t.add("box", Ua, u(M, d - 0.06, k, m, r * 2, 0.06, 0.03), 0.02);
  }
  t.add("box", yt, u(0, 0, s + 5e-3, 0, 0.3, e ? 0.66 : 0.6, 0.03), 0);
  for (const f of [-1, 1]) for (const m of [-0.4, 0.35]) t.add("box", yt, u(f * (s + 5e-3), 0.52, m, 0, 0.03, 0.14, 0.12), 0);
  if (e) {
    for (const f of [-1, 1]) t.add("box", Ya, u(f * 0.2, 0, s + 0.02, 0, 0.07, 0.72, 0.05), 0.02);
    t.add("prism", Va, u(0, 0.72, s + 0.03, 0, 0.52, 0.14, 0.06), 0.02), t.add("box", "#9a8f7c", u(-0.5, 0, s + 0.09, 0, 0.36, 0.15, 0.12), 0.03), t.add("cyl8", Va, u(0.52, 0, s + 0.1, 0, 0.16, 0.13, 0.16), 0.03), t.add("cone7", "#4f7a3a", u(0.52, 0.12, s + 0.1, 0, 0.17, 0.42, 0.17), 0.05);
  } else nd(t, 0.55, s + 0.11, 1.15, "#a35f3b");
}
function ep(t, e) {
  const a = e ? "#ded3bf" : "#c8b590", o = e ? "#a9553b" : "#ae9870";
  t.add("box", o, u(0, -0.28, -0.38, 0, 1.86, 0.4, 0.96), 0.02), t.add("box", a, u(0, 0.1, -0.38, 0, 1.76, 0.9, 0.88));
  for (const s of [-0.86, -0.29, 0.29, 0.86]) t.add("box", o, u(s, 0.1, 0.07, 0, 0.12, 0.9, 0.06), 0.03);
  for (const s of [-0.575, 0.575]) t.add("box", yt, u(s, 0.6, 0.065, 0, 0.09, 0.26, 0.03), 0);
  for (const s of [-1, 1]) for (const i of [-0.62, -0.14]) t.add("box", yt, u(s * 0.885, 0.6, i, 0, 0.03, 0.26, 0.09), 0);
  t.add("box", yt, u(0, 0.1, 0.065, 0, 0.34, 0.56, 0.03), 0), t.add("box", o, u(0, 0.66, 0.075, 0, 0.46, 0.08, 0.05), 0.02), xa(t, 0, 1, -0.38, 1.12, 0.42, 1.96, Math.PI / 2);
  for (const [s, i, r] of [[0.42, 0.45, 1], [0.62, 0.38, 1.05], [0.78, 0.6, 0.95], [0.55, 0.72, 1]]) nd(t, s, i, r);
  for (const [s, i, r] of [[-0.75, 0.42, 0.3], [-0.45, 0.45, -0.2], [-0.62, 0.72, 0.9]]) xl(t, s, 0, i, r);
  xl(t, -0.6, 0.22, 0.5, 0.5, 0.9), t.add("box", Tt, u(-0.05, 0, 0.62, 0.2, 0.3, 0.26, 0.3), 0.05);
}
function tp(t) {
  t.add("box", Os, u(0, -0.3, -0.82, 0, 2.2, 0.52, 0.98), 0.02), t.add("box", Ws, u(0, 0.2, -0.82, 0, 2.1, 0.85, 0.86));
  for (const e of [-0.55, 0.55]) t.add("box", yt, u(e, 0.2, -0.385, 0, 0.3, 0.6, 0.03), 0);
  for (const e of [-0.9, 0, 0.9]) t.add("box", yt, u(e, 0.62, -0.385, 0, 0.15, 0.15, 0.03), 0);
  xa(t, 0, 1.05, -0.82, 1.12, 0.46, 2.3, Math.PI / 2);
  for (const e of [0.2, 1]) t.add("box", Be, u(e, 0, 0.5, 0, 0.07, 0.9, 0.07));
  t.add("box", Be, u(0.6, 0.82, 0.5, 0, 0.9, 0.06, 0.06));
  for (let e = 0; e < 5; e++) {
    const a = 0.3 + e * 0.15;
    t.add("cyl5", "#8a6a48", u(a, 0, 0.66, 0, 0.035, 1.4, 0.035, -0.12), 0.05), t.add("cone4", Xt, u(a, 1.39, 0.49, 0, 0.07, 0.18, 0.07, -0.12), 0.03);
  }
  for (const [e, a, o] of [[0.35, 0.78, 0.1], [0.85, 0.8, -0.15]]) t.add("cyl8", Xt, u(e, 0.26, a, o, 0.5, 0.04, 0.5, Math.PI / 2 - 0.2), 0.03);
  t.add("cyl5", Be, u(-0.85, 0, 0.55, 0, 0.17, 1.1, 0.17));
  for (const e of [-1, 1]) t.add("box", Be, u(-0.3 + e * 0.16, 0, 0.75, 0, 0.05, 0.62, 0.05, 0, e * 0.12));
  t.add("cyl8", "#d6b85a", u(-0.3, 0.6, 0.72, 0, 0.56, 0.09, 0.56, Math.PI / 2), 0.04), t.add("cyl8", "#b5523b", u(-0.3, 0.6, 0.81, 0, 0.32, 0.012, 0.32, Math.PI / 2), 0.02), t.add("cyl8", "#efe6cf", u(-0.3, 0.6, 0.822, 0, 0.13, 0.012, 0.13, Math.PI / 2), 0.02);
}
const ld = 0.3;
function ap(t) {
  const e = "#7d6549", a = "#8f6e4a", o = "#a7845c";
  for (let i = 0; i < 4; i++) {
    const r = i * Math.PI / 2, n = i === 0, l = (c, d) => Ta(c, d, r);
    {
      const [c, d] = l(0, 1.36);
      t.add("box", e, u(c, -0.3, d, r, 1.36 * 2 + 0.28, 0.48, 0.3), 0.04);
    }
    for (const [c, d] of n ? [[-1.36, -0.34], [0.34, 1.36]] : [[-1.36, 1.36]]) {
      const [h, f] = l((c + d) / 2, 1.36);
      t.add("box", "#5e4632", u(h, 0.1, f, r, d - c, 0.42, 0.05), 0.03);
      const m = Math.max(1, Math.round((d - c) / 0.27));
      for (let g = 0; g <= m; g++) {
        const [p, v] = l(c + (d - c) * g / m, 1.4000000000000001);
        t.add("box", g % 2 ? a : o, u(p, 0.1, v, r, 0.1, 0.5, 0.1), 0.06), t.add("cone4", o, u(p, 0.6, v, r + Math.PI / 4, 0.14, 0.13, 0.14), 0.05);
      }
    }
  }
  for (const i of [-1, 1]) t.add("box", Be, u(i * 0.36, 0, 1.36 + 0.04, 0, 0.13, 0.98, 0.13));
  t.add("box", Be, u(0, 0.86, 1.36 + 0.04, 0, 0.86, 0.09, 0.11));
  for (const [i, r] of [[-0.72, -0.66], [0, -0.66], [0.72, -0.66], [-0.72, 0.32], [0.72, 0.32]])
    t.add("prism", "#b8946a", u(i, 0, r, 0, 0.56, 0.5, 0.72), 0.06), t.add("prism", "#6d5139", u(i, 0, r + 0.365, 0, 0.26, 0.27, 0.02), 0.02), t.add("cyl5", Be, u(i, 0, r + 0.37, 0, 0.03, 0.56, 0.03), 0.03);
  t.add("box", "#9a948a", u(0, 0, ld, 0, 0.26, 0.14, 0.26), 0.03);
}
function op(t, e, a = !1) {
  const o = a ? "#e7e1d4" : e ? Ya : ja, s = e ? Et : Do, i = a ? Et : e ? vs : "#e9dcc1", r = e ? Et : "#efe5cf", n = e ? Et : Ws, l = e ? Ya : Va, c = 0.6, d = 1.15, h = -1.3, f = 0.62, m = e ? 1.25 : 1.15, g = c + m;
  t.add("box", s, u(0, -0.3, (h + f) / 2, 0, d * 2 + 0.08, 0.38, f - h + 0.08), 0.02), t.add("box", o, u(0, 0, (h + f) / 2, 0, d * 2, c - 0.08, f - h)), t.add("box", s, u(0, c - 0.08, (h + f) / 2, 0, d * 2 + 0.06, 0.08, f - h + 0.06), 0.02);
  for (let N = 1; N <= 4; N++) t.add("box", s, u(0, -0.12, f + (5 - N) * 0.085 - 0.01, 0, (e ? 1.5 : 1.24) - N * 0.012, 0.12 + N * 0.15, (5 - N) * 0.17 + 0.02), 0.03);
  const p = e ? 0.92 : 0.98, v = h + 0.08, M = e ? -0.3 : -0.25;
  if (t.add("box", i, u(0, c, (v + M) / 2, 0, p * 2, m, M - v)), e) t.add("box", Xt, u(0, c, M + 5e-3, 0, 0.42, 0.82, 0.03), 0.02);
  else for (const N of [-0.6, 0, 0.6])
    t.add("box", yt, u(N, c, M + 5e-3, 0, N ? 0.3 : 0.4, N ? 0.62 : 0.76, 0.03), 0), t.add("box", Va, u(N, c + (N ? 0.62 : 0.76), M + 0.01, 0, (N ? 0.3 : 0.4) + 0.1, 0.07, 0.04), 0.02);
  const k = e ? [-1, -0.6, -0.2, 0.2, 0.6, 1] : [-0.95, -0.34, 0.34, 0.95], x = 0.48;
  for (const N of k) Wa(t, N, c, x, m, e ? 0.068 : 0.085, r, n, e);
  for (const N of e ? [-1, 1] : [-0.95, -0.34, 0.34, 0.95]) Wa(t, N, c, 0.02, m, e ? 0.068 : 0.085, r, n, e);
  if (e) for (const N of [-1, 1]) for (const O of [-1.05, -0.65]) Wa(t, N * (p + 0.03), c, O, m, 0.06, r, n, !0);
  t.add("box", l, u(0, g, (h + f) / 2 - 0.02, 0, d * 2 - 0.04, 0.15, f - h - 0.04), 0.02), t.add("box", e ? "#cfc7b6" : Ws, u(0, g + 0.04, f - 0.04, 0, d * 2 - 0.02, 0.07, 0.03), 0.02);
  const A = 2.4, C = e ? 0.62 : 0.46, z = f - h + (e ? 0.12 : 0.36), T = (h + f) / 2 + (e ? 0.04 : 0.16), P = g + 0.15;
  xa(t, 0, P, T, A, C, z, 0), Qn(t, 0, P, T, A, C, z, 0, e ? vs : Va);
  const R = T + z / 2 + 0.03;
  if (e) {
    t.add("cone4", "#d9b04a", u(0, P + C - 0.02, R - 0.02, Math.PI / 4, 0.16, 0.24, 0.05), 0.03);
    for (const N of [-1, 1]) t.add("cone4", "#d9b04a", u(N * (A / 2 - 0.08), P, R - 0.02, Math.PI / 4, 0.1, 0.16, 0.04), 0.03);
  } else
    for (const [N, O] of [[R - 0.2, 1.15], [T - 0.15, 1], [T - z / 2 + 0.25, 1]]) {
      const L = P + C - 0.03, B = "#b5653c";
      t.add("box", Ua, u(0, L, N, 0, 0.16 * O, 0.05, 0.14 * O), 0.03), t.add("cone7", B, u(0, L + 0.05, N, 0, 0.15 * O, 0.24 * O, 0.13 * O), 0.05), t.add("box", B, u(0, L + 0.2 * O, N, 0, 0.09 * O, 0.11 * O, 0.07 * O), 0.05), t.add("ico", "#c27a4c", u(0, L + 0.35 * O, N, 0, 0.075 * O, 0.085 * O, 0.075 * O), 0.05);
    }
  yn(t, 0.95, 1.08, o, s);
}
function sp(t) {
  const e = "#aea595", a = "#9c9384";
  t.add("box", a, u(0, -0.25, -0.3, 0, 1.84, 0.31, 1.3), 0.02), t.add("box", e, u(0, 0.06, -0.75, 0, 1.7, 1.06, 0.2));
  for (const o of [-1, 1]) t.add("box", e, u(o * 0.79, 0.06, -0.3, 0, 0.12, 1.06, 1.1));
  for (let o = 0; o < 3; o++) t.add("box", a, u(0, 0.3 + o * 0.3, -0.64, 0, 1.6, 0.025, 0.02), 0);
  xa(t, 0, 1.12, -0.3, 1.24, 0.42, 1.84, Math.PI / 2), t.add("cyl8", "#8f5236", u(-0.42, 0.06, -0.38, 0, 0.7, 0.14, 0.7), 0.03), t.add("hemi", "#a5603f", u(-0.42, 0.2, -0.38, 0, 0.66, 0.6, 0.66), 0.04), t.add("box", "#2b1d16", u(-0.42, 0.22, -0.05, 0, 0.22, 0.18, 0.03), 0), t.add("cyl5", "#8f5236", u(-0.5, 0.45, -0.52, 0, 0.17, 1.35, 0.17), 0.03), t.add("box", a, u(0.18, 0.06, -0.2, 0.3, 0.24, 0.3, 0.22), 0.03), t.add("box", vl, u(0.18, 0.36, -0.2, 0.3, 0.32, 0.07, 0.14), 0.02), t.add("cyl5", Be, u(0.3, 0.43, -0.12, 0.3, 0.03, 0.22, 0.03, Math.PI / 2 - 0.1), 0.02), t.add("box", vl, u(0.29, 0.4, -0.12, 0.3, 0.06, 0.06, 0.1), 0.02), t.add("box", Tt, u(0.38, 0.4, 0.5, 0, 0.74, 0.05, 0.36), 0.03);
  for (const [o, s] of [[-0.3, -0.13], [0.3, -0.13], [-0.3, 0.13], [0.3, 0.13]]) t.add("box", Be, u(0.38 + o, 0, 0.5 + s, 0, 0.05, 0.4, 0.05), 0.03);
  for (const [o, s, i] of [[-0.22, -0.06, 3], [-0.08, 0.07, 4], [0.05, -0.07, 2], [0.18, 0.05, 3], [0.28, -0.07, 2]]) for (let r = 0; r < i; r++) t.add("cyl8", r % 2 ? "#c5cbd2" : bl, u(0.38 + o + r % 2 * 8e-3, 0.45 + r * 0.03, 0.5 + s - r % 3 * 6e-3, r, 0.1, 0.03, 0.1), 0.02);
  t.add("ico", "#a0825a", u(0.62, 0.52, 0.56, 0, 0.12, 0.13, 0.11), 0.05), t.add("box", "#6b4a2f", u(-0.5, 0.06, 0.48, 0.15, 0.4, 0.26, 0.26), 0.04);
  for (let o = 0; o < 3; o++) t.add("box", bl, u(-0.58 + o * 0.08, 0.32, 0.48, 0.15, 0.06, 0.05, 0.18), 0.03);
  for (const [o, s] of [[0, -0.05], [0.1, 0.07], [-0.06, 0.1]]) t.add("dode", "#c9ccd2", u(-0.05 + o, 0.1, 0.15 + s, o * 9, 0.14, 0.1, 0.13), 0.08);
}
function ip(t) {
  const e = "#bdb29c", a = "#aa9f88", s = [-1.05, -0.25, 0.55];
  for (const i of s) t.addGeo(Mr(0.8, 1.85, 0.26, 1.02), i === -0.25 ? a : e, u(i, 0, 0, 0, 1, 1, 0.44), 0.04);
  for (const i of [-1.45, -0.65, 0.15, 0.95]) t.add("box", a, u(i, -0.4, 0, 0, 0.3, 0.45, 0.5), 0.03);
  for (const i of [-1.45, -0.65, 0.15]) t.add("box", a, u(i === -1.45 ? -1.41 : i, 1, 0, 0, i === -1.45 ? 0.1 : 0.36, 0.06, 0.48), 0.02);
  for (const i of [-1, 1]) t.add("box", a, u(-0.27, 1.56, i * 0.215, 0, 2.44, 0.05, 0.04), 0.02);
  t.add("box", a, u(-0.27, 1.85, 0, 0, 2.44, 0.1, 0.5), 0.02);
  for (const i of [-1, 1]) t.add("box", e, u(-0.27, 1.85 + 0.1, i * 0.2, 0, 2.44, 0.16, 0.1), 0.03);
  t.add("box", Qi, u(-0.28, 1.85 + 0.1, 0, 0, 2.42, 0.1, 0.3), 0.03), t.add("box", "#7fc3dc", u(-0.28, 1.85 + 0.2, 0, 0, 2.38, 5e-3, 0.12), 0.02), t.add("box", e, u(1.2, -0.3, 0, 0, 0.56, 1.85 + 0.62, 0.9)), t.add("box", a, u(1.2, 1.85 + 0.32, 0, 0, 0.64, 0.07, 0.98), 0.02), t.add("cone4", Fo, u(1.2, 1.85 + 0.39, 0, Math.PI / 4, 0.92, 0.38, 1.3), 0.03), t.add("box", Xt, u(1.2, 0.86, 0.47, 0, 0.08, 0.06, 0.12), 0.02), t.add("box", "#a9dcec", u(1.2, 0.26, 0.55, 0, 0.05, 0.62, 0.05), 0.02), t.add("box", a, u(1.1, 0, 0.84, 0, 0.62, 0.28, 0.62), 0.03), t.add("box", Qi, u(1.1, 0.22, 0.84, 0, 0.5, 0.07, 0.5), 0.02);
}
function rp(t) {
  const e = vs, a = Ya, o = 1.12, s = -1.15, i = 0.72, r = 0.6, n = 2, l = 1.3;
  t.add("box", qo, u(0, -0.3, 0, 0, 2.86, 0.44, 2.86), 0.02), t.add("box", ma, u(0, 0.1, 0.04, 0, 2.6, 0.04, 2.6), 0.02), t.add("box", e, u(0, 0.14, (s + i) / 2, 0, r * 2, n - 0.14, i - s));
  for (const d of [-1, 1]) t.add("box", a, u(d * (r + 0.21), 0.14, (s + i) / 2, 0, 0.42, l - 0.14, i - s));
  for (const d of [-1, 1]) for (let h = 0; h < 5; h++) t.add("box", yt, u(d * (r + 5e-3), 1.5, s + 0.2 + h * 0.37, 0, 0.03, 0.28, 0.15), 0);
  t.add("box", yt, u(0, 0.14, i + 5e-3, 0, 0.36, 0.76, 0.03), 0);
  for (const d of [-1, 1]) t.add("box", yt, u(d * 0.82, 0.14, i + 5e-3, 0, 0.22, 0.52, 0.03), 0);
  for (const d of [-o, -0.56, 0, 0.56, o]) Wa(t, d, 0.14, o, l - 0.14, 0.058, Et);
  for (const d of [-1, 1]) for (const h of [-1, -0.42, 0.16, 0.62]) Wa(t, d * o, 0.14, h, l - 0.14, 0.058, Et);
  t.add("box", a, u(0, l, o, 0, o * 2 + 0.14, 0.1, 0.14), 0.02);
  for (const d of [-1, 1]) t.add("box", a, u(d * o, l, (s + o) / 2 - 0.05, 0, 0.14, 0.1, o - s + 0.1), 0.02);
  const c = (d, h, f, m, g, p) => {
    const v = Math.hypot(f - d, h - m), M = Math.atan2(h - m, Math.abs(f - d)), k = Math.sign(f - d);
    t.add("box", Fo, u((d + f) / 2, (h + m) / 2 - 0.02, (g + p) / 2, 0, v, 0.05, p - g, 0, -k * M), 0.03);
    for (let x = 0; x < Math.round((p - g) / 0.2); x++) t.add("box", Ua, u((d + f) / 2, (h + m) / 2 + 0.03, g + (x + 0.5) * 0.2, 0, v, 0.03, 0.045, 0, -k * M), 0.04);
  };
  for (const d of [-1, 1]) c(d * r, 1.58, d * (o + 0.1), l + 0.08, s - 0.06, o + 0.08);
  {
    const d = o - i + 0.16, h = Math.atan2(0.14, d), f = (i + o) / 2 + 0.04;
    t.add("box", Fo, u(0, l + 0.09, f, 0, r * 2 + 0.02, 0.05, d, h), 0.03);
    for (let m = 0; m < 6; m++) t.add("box", Ua, u(-r + (m + 0.5) * r / 3, l + 0.135, f, 0, 0.045, 0.03, d, h), 0.04);
  }
  xa(t, 0, n, (s + i) / 2, r * 2 + 0.24, 0.42, i - s + 0.14, 0), Qn(t, 0, n, (s + i) / 2, r * 2 + 0.24, 0.42, i - s + 0.14, 0, a);
}
const cd = 0.37, Po = 1.62;
function np(t, e = !1) {
  const a = new eo(Ha(311 + t)), o = cd, s = 0.016, i = 4, r = 0.36, n = -0.35, l = e ? Hr.blocos : [ja, Um, Do, ja], c = e ? Hr.juntas : Vm, d = e ? Hr.capa : Do, h = t & 2 ? -0.5 : -o, f = t & 1 ? 0.5 : o, m = t & 8 ? -0.5 : -o, g = t & 4 ? 0.5 : o, p = (t & 3) !== 0, v = (t & 12) !== 0, M = (C, z, T) => {
    const R = z + (z > -0.499 ? 0.012 : 0), N = T - (T < 0.499 ? 0.012 : 0), O = N - R, L = (R + N) / 2;
    a.add("box", c, C === "x" ? u(L, n, 0, 0, O, Po - n - 0.1, o * 2 - 0.012 * 2) : u(0, n, L, 0, o * 2 - 0.012 * 2, Po - n - 0.1, O), 0);
  }, k = (C, z, T, P, R, N, O) => {
    const L = T - z, B = (z + T) / 2;
    L < 0.02 || a.add("box", N, C === "x" ? u(B, P, 0, 0, L, R - P, o * 2) : u(0, P, B, 0, o * 2, R - P, L), O);
  };
  (p || !v) && M("x", h, f), v && M("z", m, g);
  for (let C = 0; C < i; C++) {
    const z = C === 0 ? n : C * r + s / 2, T = (C + 1) * r - s / 2, P = C % 2 === 1, R = p && v ? P ? "z" : "x" : v ? "z" : "x", N = (O, L, B, S, I) => {
      const G = P ? 0.25 : 0, j = [];
      for (let W = -1 + G; W <= 1; W += 0.5) W > L + 0.05 && W < B - 0.05 && j.push(W);
      const _ = [L, ...j, B];
      for (let W = 0; W + 1 < _.length; W++) {
        const V = _[W] + (W > 0 || S || !P && Math.abs(_[W] + 0.5) < 1e-6 ? s / 2 : 0), Y = _[W + 1] - (W + 2 < _.length || I || !P && Math.abs(_[W + 1] - 0.5) < 1e-6 ? s / 2 : 0), ce = Math.abs(V + 0.5) < 0.01 || Math.abs(Y - 0.5) < 0.01;
        k(O, V, Y, z, T, ce ? l[C] : l[(C + W + (O === "z" ? 1 : 0)) % 4], ce ? 0 : 0.05);
      }
    };
    R === "x" ? (N("x", h, f, !1, !1), v && (g > o && N("z", o + s / 2, g, !0, !1), m < -o && N("z", m, -o - s / 2, !1, !0))) : (N("z", m, g, !1, !1), p && (f > o && N("x", o + s / 2, f, !0, !1), h < -o && N("x", h, -o - s / 2, !1, !0)));
  }
  const x = i * r, A = (C, z, T) => {
    const P = T - z + (z > -0.5 ? 0.03 : 0) + (T < 0.5 ? 0.03 : 0), R = (z + T) / 2 + (z > -0.5 ? -0.015 : 0) + (T < 0.5 ? 0.015 : 0);
    a.add("box", d, C === "x" ? u(R, x, 0, 0, P, Po - x, o * 2 + 0.06) : u(0, x + (p ? 2e-3 : 0), R, 0, o * 2 + 0.06, Po - x, P), 0);
  };
  return (p || !v) && A("x", h, f), v && A("z", m, g), a.build();
}
function lp(t) {
  const e = "tufa-previa/" + (t & 15);
  let a = io.get(e);
  if (a) return a;
  const o = new eo(Ha(5)), s = cd, i = t & 2 ? -0.5 : -s, r = t & 1 ? 0.5 : s, n = t & 8 ? -0.5 : -s, l = t & 4 ? 0.5 : s, c = (t & 3) !== 0, d = (t & 12) !== 0, h = Po - 0.18;
  return (c || !d) && o.add("box", ja, u((i + r) / 2, -0.1, 0, 0, r - i, h + 0.1, s * 2), 0), d && (l > s && o.add("box", ja, u(0, -0.1, (s + l) / 2, 0, s * 2, h + 0.1, l - s), 0), n < -s && o.add("box", ja, u(0, -0.1, (n - s) / 2, 0, s * 2, h + 0.1, -s - n), 0), c || o.add("box", ja, u(0, -0.1, 0, 0, s * 2, h + 0.1, s * 2), 0)), (c || !d) && o.add("box", Do, u((i + r) / 2, h, 0, 0, r - i, 0.18, s * 2 + 0.06), 0), d && o.add("box", Do, u(0, h + 2e-3, (n + l) / 2, 0, s * 2 + 0.06, 0.18, l - n), 0), a = o.build(), io.set(e, a), a;
}
const dd = "#b8663f", cp = "#a3573a", zi = "#d9b04a";
function dp(t) {
  t.add("box", qo, u(0, -0.3, 0, 0, 2.9, 0.42, 2.9), 0.02), t.add("box", ma, u(0, 0.1, 0, 0, 2.7, 0.04, 2.7), 0.02), t.add("box", dd, u(0, 0.14, -0.6, 0, 1.5, 1.05, 1.3));
  for (const e of [-1, 1])
    t.add("box", cp, u(e * 1, 0.14, -0.6, 0, 0.6, 0.75, 1.3)), t.add("box", Fo, u(e * 1, 0.89, -0.6, 0, 0.66, 0.06, 1.36), 0.03);
  for (const e of [-1, 1]) for (const a of [-1, -0.6, -0.2]) t.add("box", yt, u(e * 1.305, 0.35, a, 0, 0.03, 0.3, 0.16), 0);
  t.add("box", Ya, u(0, 1.19, -0.6, 0, 1.56, 0.08, 1.36), 0.02), t.add("cyl12", Ya, u(0, 1.27, -0.6, 0, 1.2, 0.16, 1.2), 0.02), t.add("hemi", vs, u(0, 1.43, -0.6, 0, 1.16, 0.62, 1.16), 0.03), t.add("cyl8", Xt, u(0, 1.7, -0.6, 0, 0.18, 0.06, 0.18), 0.02);
  for (const e of [-0.45, 0, 0.45])
    t.addGeo(Mr(0.36, 0.62, 0.11, 0.3), ma, u(e, 0.14, 0.06, 0, 1, 1, 0.04), 0.02), t.add("box", yt, u(e, 0.14, 0.06, 0, 0.22, 0.3, 0.02), 0), t.add("cyl12", yt, u(e, 0.44, 0.05, 0, 0.22, 0.02, 0.22, Math.PI / 2), 0);
  t.add("box", Et, u(0, 0.96, 0.06, 0, 1.52, 0.07, 0.05), 0.02), t.add("box", Et, u(0, 0.12, 0.85, 0, 2.2, 0.1, 0.95), 0.02), t.add("box", Qi, u(0, 0.17, 0.85, 0, 1.96, 0.06, 0.72), 0.02), t.add("box", "#7fc3dc", u(0.25, 0.235, 0.8, 0, 0.9, 5e-3, 0.18), 0.02);
  for (const e of [-1, 1]) for (const a of [0.45, 0.85, 1.25]) Wa(t, e * 1.25, 0.14, a, 0.7, 0.05, Et, Et, !0);
  for (const e of [-1, 1]) t.add("box", ma, u(e * 1.25, 0.84, 0.85, 0, 0.12, 0.06, 0.98), 0.02);
}
function hp(t) {
  const s = [0.66, 0.62, 0.58], i = [ma, "#d8d1bf", ma];
  t.add("cyl12", qo, u(0, -0.35, 0, 0, 2.3 * 2.16, 0.45, 1.95 * 2.2), 0.02);
  const r = (n, l) => [Math.cos(n) * 2.3 * l, Math.sin(n) * 1.95 * l];
  for (let n = 0; n < 26; n++) {
    const l = (n + 0.5) / 26 * kt, [c, d] = r(l, 1), [h, f] = r(n / 26 * kt, 1), [m, g] = r((n + 1) / 26 * kt, 1), p = Math.hypot(m - h, g - f) + 0.03, v = -Math.atan2(g - f, m - h);
    let M = 0.08;
    s.forEach((k, x) => {
      t.addGeo(Mr(p, k, p * 0.28, k * 0.45), i[x], u(c, M, d, v, 1, 1, 0.22), 0.03), t.add("box", qo, u(c, M + k - 0.03, d, v, p, 0.05, 0.27), 0.02), M += k;
    }), t.add("box", "#d8d1bf", u(c, M, d, v, p, 0.34, 0.2), 0.03), n % 2 === 0 && t.add("box", yt, u(c * 1.005, M + 0.12, d * 1.005, v, 0.12, 0.1, 0.21), 0);
    for (const [k, x] of [[0.86, 1.45], [0.74, 1.05], [0.62, 0.66]]) {
      const [A, C] = r(l, k), z = p * k + 0.03;
      t.add("box", k > 0.8 ? Ya : k > 0.7 ? "#d3cab6" : Ya, u(A, 0.08, C, v, z, x, 0.42), 0.03);
    }
  }
  t.add("cyl12", "#d8c08a", u(0, 0.06, 0, 0, 2.3 * 1.08, 0.1, 1.95 * 1.08), 0.04), t.add("cyl12", "#b9a684", u(0, 0.06, 0, 0, 2.3 * 1.12, 0.2, 1.95 * 1.12), 0.02), t.add("cyl12", "#d8c08a", u(0, 0.07, 0, 0, 2.3 * 1.06, 0.2, 1.95 * 1.06), 0.03);
  for (let n = 0; n < 26; n += 2) {
    const [l, c] = r((n + 0.5) / 26 * kt, 1);
    t.add("cyl5", Be, u(l, 2.2, c, 0, 0.035, 0.36, 0.035), 0);
  }
}
function up(t) {
  const e = dd, a = "#c98a5e", o = 0.62, s = 0.52;
  t.add("box", "#9a8f7c", u(0, -0.3, -0.06, 0, 1.78, 0.32, 1.58), 0.02), t.add("box", e, u(0, 0, -0.06, 0, 1.7, o + s * 2, 1.5)), t.add("box", a, u(0, o - 0.04, -0.06, 0, 1.74, 0.06, 1.54), 0.02), t.add("box", a, u(0, o + s - 0.04, -0.06, 0, 1.74, 0.06, 1.54), 0.02);
  for (const i of [-0.52, 0, 0.52])
    t.addGeo(Mr(0.36, 0.5, 0.13, 0.28), a, u(i, 0, 0.7, 0, 1, 1, 0.03), 0.03), t.add("box", yt, u(i, 0, 0.7, 0, 0.26, 0.28, 0.02), 0), t.add("cyl12", yt, u(i, 0.28, 0.69, 0, 0.26, 0.02, 0.26, Math.PI / 2), 0);
  for (const i of [o + 0.17, o + s + 0.15]) {
    for (const r of [-0.55, -0.18, 0.18, 0.55]) t.add("box", yt, u(r, i, 0.695, 0, 0.13, 0.18, 0.03), 0);
    for (const r of [-1, 1]) for (const n of [-0.5, 0, 0.45]) t.add("box", yt, u(r * 0.855, i, n, 0, 0.03, 0.18, 0.13), 0);
  }
  t.add("box", Tt, u(0, o + 0.02, 0.8, 0, 1.3, 0.05, 0.22), 0.03), t.add("box", Be, u(0, o + 0.07, 0.9, 0, 1.3, 0.18, 0.03), 0.03);
  for (const i of [-0.45, 0.1, 0.5])
    t.add("cyl8", Va, u(i, o + 0.07, 0.8, 0, 0.1, 0.08, 0.1), 0.03), t.add("ico", "#4f7a3a", u(i, o + 0.2, 0.8, 0, 0.14, 0.21, 0.14), 0.05);
  xa(t, 0, o + s * 2, -0.06, 1.86, 0.42, 1.66, 0);
}
function fp(t, e, a) {
  const o = new eo(a), s = e;
  switch (t) {
    case "center":
      if (s >= 3) Zm(o, s >= 4, s >= 5);
      else if (s === 0)
        ki(o, 0, 0, 1), [0.4, 1.5, 2.6, 3.6, 4.7, 5.6].forEach((i, r) => xi(o, Math.cos(i) * 1.45, Math.sin(i) * 1.45, 0.48, 1.25 + r % 2 * 0.2, [Ur, "#8d6a46", "#b58a5d"][r % 3], a));
      else if (s === 1)
        Mi(o, 0, -0.4, 2.2, 3.2, 1.3, 1.5, vi, bo, Math.PI / 2), ki(o, 1.2, 1.3, 0.6), o.add("cyl8", "#a0654a", u(-1.3, 0, 1.3, 0, 0.5, 0.55, 0.5));
      else {
        ml(o, 0, -0.45, 1.5, 1.02, 1.3, 1.75, vi, bo);
        for (const i of [-1, 1])
          o.add("cyl5", Be, u(i * 0.55, 0, 0.95, 0, 0.12, 1.45, 0.12)), o.add("cyl8", Xt, u(i * 0.55, 0.95, 1.02, 0, 0.36, 0.05, 0.36, Math.PI / 2));
        o.add("box", Tt, u(0, 1.42, 0.85, 0, 1.4, 0.1, 0.36)), ki(o, 1.2, 1.3, 0.6), o.add("cyl8", "#a0654a", u(-1.3, 0, 1.3, 0, 0.5, 0.55, 0.5)), o.add("cyl8", "#8a5a40", u(-1, 0, 1.55, 0, 0.32, 0.38, 0.32));
      }
      break;
    case "house":
      s >= 5 ? up(o) : s >= 3 ? Qm(o, s >= 4) : s === 0 ? (xi(o, 0, 0, 0.8, 1.5, Ur, a), o.add("box", "#9a7148", u(0.6, 0, 0.6, 0.4, 0.3, 0.4, 0.03))) : s === 1 ? Mi(o, 0, 0, 1.3, 1.6, 1, 0.95, vi, Xo, a() < 0.5 ? 0 : Math.PI / 2) : (ml(o, 0, -0.08, 0.66, 0.5, 0.85, 1, fl, Xo), o.add("cyl8", "#a0654a", u(0.62, 0, 0.62, 0, 0.26, 0.32, 0.26)));
      break;
    case "depot":
      if (s >= 3) ep(o, s >= 4);
      else if (s === 0) {
        for (let i = 0; i < 6; i++) o.add("cyl5", "#5e4431", u(-0.3, 0.1 + i % 3 * 0.18, -0.35 + Math.floor(i / 3) * 0.18 + i % 3 * 0.05, 0.2, 0.17, 1.2, 0.17, Math.PI / 2, 0));
        o.add("prism", Ur, u(0.35, 0, 0.3, 0.3, 1, 0.8, 1.1)), o.add("cyl8", "#b48a5c", u(0.55, 0, -0.5, 0, 0.3, 0.3, 0.3));
      } else if (s === 1) {
        for (const [i, r] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) o.add("cyl5", Be, u(i, 0, r, 0, 0.13, 0.6, 0.13));
        o.add("cyl8", vi, u(0, 0.6, 0, 0, 1.3, 0.8, 1.3)), o.add("cone7", bo, u(0, 1.38, 0, 0, 1.8, 0.9, 1.8));
      } else {
        for (const [i, r] of [[-0.5, -0.55], [0.5, -0.55], [-0.5, 0.1], [0.5, 0.1]]) o.add("cyl5", Be, u(i, 0, r, 0, 0.12, 0.5, 0.12));
        o.add("box", Tt, u(0, 0.5, -0.22, 0, 1.25, 0.75, 0.9)), o.add("prism", bo, u(0, 1.22, -0.22, Math.PI / 2, 1.2, 0.6, 1.6)), o.add("cyl8", "#a0654a", u(-0.55, 0, 0.62, 0, 0.3, 0.42, 0.3)), o.add("cyl8", "#8a5a40", u(-0.22, 0, 0.7, 0, 0.26, 0.36, 0.26));
        for (let i = 0; i < 3; i++) o.add("box", Xt, u(0.42, i * 0.07, 0.62 + i % 2 * 0.03, i % 2 ? 0.2 : -0.1, 0.36, 0.07, 0.12));
      }
      break;
    case "military":
      if (s >= 4) ap(o);
      else if (s === 3) tp(o);
      else if (s === 0) {
        gl(o, 1.15, 10, 0.32), xi(o, -0.55, -0.5, 0.5, 1.2, "#8d6a46", a);
        for (let i = 0; i < 4; i++) o.add("cyl5", "#8a6a48", u(0.6 + i * 0.12, 0, 0.55, 0, 0.04, 1.3, 0.04, 0.12));
        o.add("cyl5", Be, u(0.5, 0, -0.6, 0, 0.12, 0.9, 0.12));
      } else if (s === 1) {
        Mi(o, -0.3, -0.2, 1.8, 2.2, 1.2, 1.2, "#c4a77c", Xo, 0);
        for (let i = 0; i < 7; i++) o.add("cyl5", Tt, u(-1.3 + i * 0.4, 0, 1.25, 0, 0.14, 0.9 + i % 2 * 0.15, 0.14));
        for (let i = 0; i < 3; i++) o.add("cyl5", "#8a6a48", u(1, 0, -0.6 + i * 0.25, 0, 0.04, 1.3, 0.04, 0, 0.1));
      } else {
        o.add("box", Os, u(-0.15, 0, -0.45, 0, 2.6, 0.25, 1.35)), Mi(o, -0.15, -0.45, 1.25, 2.5, 0.85, 0.85, "#9c7a52", Xo, Math.PI / 2, 0.25), o.add("box", Be, u(0.9, 0, 0.75, 0, 0.9, 0.08, 0.1));
        for (let i = 0; i < 4; i++) o.add("cyl5", "#8a6a48", u(0.6 + i * 0.2, 0, 0.72, 0, 0.04, 1.35, 0.04, -0.12));
        o.add("cyl5", Be, u(-0.9, 0, 0.8, 0, 0.1, 1.2, 0.1)), o.add("box", Be, u(-0.9, 0.85, 0.8, 0, 0.6, 0.08, 0.08)), o.add("cyl8", Xt, u(-0.9, 0.62, 0.87, 0, 0.42, 0.05, 0.42, Math.PI / 2));
      }
      break;
    case "farm":
      o.add("box", "#7d5f3e", u(0, -0.02, 0, 0, 3, 0.08, 3), 0.02);
      for (let i = 0; i < 4; i++) o.add("box", "#6b4f33", u(0, 0.03, -1.12 + i * 0.75, 0, 2.8, 0.07, 0.28), 0.03);
      for (const [i, r] of [[-1.45, -1.45], [1.45, -1.45], [-1.45, 1.45], [1.45, 1.45]]) o.add("cyl5", Tt, u(i, 0, r, 0, 0.08, 0.5, 0.08));
      break;
    case "pen":
      Hm(o, 1.35), Wr(o, -0.5, -0.3, 0.6), Wr(o, 0.45, 0.2, 2.5), Wr(o, -0.2, 0.65, 4.1), o.add("box", "#a0754c", u(0.8, 0, -0.8, 0.3, 0.5, 0.2, 0.3));
      break;
    case "sanctuary":
      if (s < 2)
        o.add("box", "#a8a397", u(0, -0.1, 0, 0.3, 0.5, 2, 0.35, 0.05)), gl(o, 0.85, 8, 0.45), o.add("dode", "#8a857c", u(0.5, 0, 0.45, 0, 0.4, 0.3, 0.4));
      else {
        for (const [i, r] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) o.add("cyl5", Be, u(i, 0, r, 0, 0.1, 1.15, 0.1));
        s >= 3 ? yl(o, 1.1, 1.9, 0.75) : o.add("cone4", bo, u(0, 1.1, 0, Math.PI / 4, 1.9, 0.75, 1.9)), o.add("box", yi, u(0, 0, 0, 0, 0.6, 0.55, 0.45)), o.add("cyl8", Xt, u(0, 0.55, 0, 0, 0.32, 0.08, 0.32)), o.add("box", "#a8a397", u(-0.75, -0.1, 0.75, 0.3, 0.3, 1.2, 0.22, 0.05)), o.add("box", "#a8a397", u(0.78, -0.1, 0.72, -0.4, 0.26, 1, 0.2, -0.05));
      }
      break;
    case "camp":
      ki(o, 0, 0, 1);
      for (let i = 0; i < 4; i++) {
        const r = i / 4 * kt + 0.4;
        xi(o, Math.cos(r) * 1.4, Math.sin(r) * 1.4, 0.55, 1.4, ["#6b5a45", "#5d5040", "#7a6248"][i % 3], a);
      }
      for (let i = 0; i < 9; i++) {
        const r = -0.9 + i * 0.22;
        o.add("cyl5", "#5a4030", u(Math.cos(r) * 1.95, 0, Math.sin(r) * 1.95, 0, 0.16, 1.1 + i % 2 * 0.2, 0.16));
      }
      break;
    // ── Idade dos Metais ──
    case "forge":
      o.add("box", fl, u(0, 0, -0.75, 0, 1.8, 1.05, 0.2));
      for (const i of [-1, 1]) o.add("cyl5", Be, u(i * 0.82, 0, 0.1, 0, 0.1, 1.05, 0.1));
      s >= 3 ? xa(o, 0, 1, -0.3, 2, 0.6, 1.2, 0) : o.add("prism", Xo, u(0, 1, -0.3, 0, 2, 0.6, 1.2)), o.add("ico", "#a5603f", u(0.45, 0.32, -0.25, 0, 0.75, 0.72, 0.7)), o.add("cyl5", "#8f5236", u(0.55, 0.5, -0.45, 0, 0.2, 1.25, 0.2)), o.add("box", "#2b1d16", u(0.45, 0.12, 0.08, 0, 0.26, 0.22, 0.06)), o.add("box", Os, u(-0.42, 0, 0.35, 0.3, 0.32, 0.38, 0.3)), o.add("box", "#5c5a57", u(-0.42, 0.38, 0.35, 0.3, 0.42, 0.1, 0.18));
      for (let i = 0; i < 3; i++) o.add("box", Xt, u(-0.55 + i * 0.05, i * 0.06, -0.35, 0.1 * i, 0.3, 0.06, 0.1));
      break;
    case "market":
      Vr(o, -0.72, -0.7, 1.1, 0.8, "#b5523b", 0, ["#a0654a", "#d9a43a", "#8a5a40"]), Vr(o, 0.78, -0.55, 1, 0.8, "#d8b45a", -0.25, ["#bdb6a8", "#7a5634", "#a0654a"]), Vr(o, -0.05, 0.85, 1.2, 0.75, "#5b7f9a", Math.PI, [Xt, "#d9a43a", "#bdb6a8"]), o.add("cyl8", "#a0654a", u(0.95, 0, 0.75, 0, 0.3, 0.45, 0.3)), o.add("cyl8", "#c9a75e", u(1.15, 0, 0.45, 0, 0.32, 0.22, 0.32)), o.add("ico", "#d6c49a", u(1.05, 0.15, 1.05, 0, 0.3, 0.3, 0.3));
      break;
    case "stable":
      o.add("box", Tt, u(0, 0, -1.2, 0, 2.7, 1, 0.16));
      for (const i of [-1, 1]) o.add("box", Tt, u(i * 1.3, 0, -0.75, 0, 0.14, 1, 0.9));
      for (let i = 0; i < 4; i++) o.add("cyl5", Be, u(-1.3 + i * 0.866, 0, -0.32, 0, 0.11, 1, 0.11));
      s >= 3 ? xa(o, 0, 0.97, -0.76, 3, 0.62, 1.3, 0) : o.add("prism", bo, u(0, 0.97, -0.76, 0, 3, 0.62, 1.3));
      for (let i = 0; i < 5; i++) o.add("cyl5", Be, u(-1.35 + i * 0.675, 0, 1.35, 0, 0.08, 0.62, 0.08));
      for (const i of [0.28, 0.52]) o.add("box", Tt, u(0, i, 1.35, 0, 2.75, 0.05, 0.05));
      Gm(o, 0.2, 0.55, -1.2, "#7a5236"), o.add("box", "#d6b85a", u(-1, 0, 0.6, 0.3, 0.5, 0.36, 0.38)), o.add("box", "#c9ab50", u(-1.05, 0.36, 0.62, 0.4, 0.46, 0.32, 0.34));
      break;
    case "workshop":
      for (const [i, r] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, -0.2], [1.2, -0.2]]) o.add("cyl5", Be, u(i, 0, r, 0, 0.12, 1.15, 0.12));
      s >= 3 ? xa(o, 0, 1.12, -0.7, 2.8, 0.6, 1.4, 0) : o.add("prism", Xo, u(0, 1.12, -0.7, 0, 2.8, 0.6, 1.4)), o.add("box", Tt, u(0, 0, -1.25, 0, 2.5, 0.9, 0.12));
      for (const i of [-1, 1])
        o.add("box", Be, u(i * 0.32, 0.35, 0.55, 0, 0.1, 0.1, 1.5)), o.add("box", Be, u(i * 0.32, 0.35, 0.55, 0, 0.1, 0.75, 0.1));
      o.add("box", Be, u(0, 1.05, 0.55, 0, 0.75, 0.1, 0.1)), o.add("cyl8", "#5e4431", u(0, 0.65, 0.4, 0, 0.26, 1.5, 0.26, Math.PI / 2));
      for (const i of [-1, 1]) for (const r of [-0.1, 1.2]) o.add("box", Tt, u(i * 0.32, 0, r, 0, 0.16, 0.35, 0.16));
      o.add("cyl5", "#4a3a2c", u(0, 0.77, 0.55, 0, 0.03, 0.3, 0.03)), pl(o, -0.95, 0, 0.9, 0.3, 0.4, -0.12), pl(o, 1.05, 0.02, 0.35, 0.3, -0.3, 0.1);
      for (let i = 0; i < 3; i++) o.add("cyl5", "#5e4431", u(0.9, 0.1 + i % 2 * 0.16, -0.65 + i * 0.12, Math.PI / 2, 0.18, 1.1, 0.18, Math.PI / 2));
      break;
    case "wall":
      o.add("box", Os, u(0, 0, 0, 0, 1, 0.55, 1), 0.1);
      for (const [i, r, n] of [[-0.25, -0.25, vn], [0.25, -0.25, yi], [-0.25, 0.25, yi], [0.25, 0.25, vn]]) o.add("box", n, u(i, 0.55, r, (i + r) * 0.4, 0.5, 0.36 + Math.abs(i - r) * 0.2, 0.5), 0.12);
      o.add("dode", Os, u(0, 0.95, 0, 0.4, 0.5, 0.3, 0.5));
      break;
    // ── Reino e República (M3) ──
    case "temple":
      op(o, s >= 4, s >= 5);
      break;
    case "termas":
      dp(o);
      break;
    case "coliseu":
      hp(o);
      break;
    case "mint":
      sp(o);
      break;
    case "aqueduct":
      ip(o);
      break;
    case "basilica":
      rp(o);
      break;
    case "road":
      fd(o);
      break;
    // só para as contas de raio (o desenho de verdade é o RoadLayer)
    case "tower":
      o.add("cyl8", "#b3ada2", u(0, 0, 0, 0.2, 1.5, 2.2, 1.5)), o.add("cyl8", yi, u(0, 0, 0, 0.6, 1.62, 0.4, 1.62)), o.add("cyl8", "#9d978b", u(0, 1.15, 0, 0.4, 1.56, 0.12, 1.56)), o.add("box", "#2b211a", u(0, 0, 0.7, 0, 0.42, 0.8, 0.14)), o.add("box", "#2b211a", u(0.55, 1.4, 0.48, 0.8, 0.08, 0.3, 0.12)), o.add("box", Tt, u(0, 2.2, 0, 0, 1.8, 0.14, 1.8));
      for (let i = 0; i < 8; i++) {
        const r = i / 8 * kt;
        o.add("cyl5", Be, u(Math.cos(r) * 0.84, 2.3, Math.sin(r) * 0.84, 0, 0.08, 0.95, 0.08));
      }
      for (const [i, r, n] of [[0, 0.85, 0], [0, -0.85, 0], [0.85, 0, Math.PI / 2], [-0.85, 0, Math.PI / 2]]) o.add("box", Be, u(i, 2.62, r, n, 1.7, 0.08, 0.06));
      s >= 3 ? yl(o, 3.2, 2.6, 1) : o.add("cone4", bo, u(0, 3.2, 0, Math.PI / 4, 2.6, 1, 2.6));
      break;
  }
  return o.build();
}
function mp(t, e, a) {
  const o = [], s = [], i = new vt(), r = (h, f) => Ce(t, h, f), n = (h, f, m, g, p, v) => {
    const M = [[h, f], [h, g], [m, g], [m, f]].map(([k, x]) => [k, r(k, x) + p, x]);
    i.set(v);
    for (const k of [0, 1, 3, 1, 2, 3])
      o.push(...M[k]), s.push(i.r, i.g, i.b);
  };
  for (let h = 0; h < 6; h++) for (let f = 0; f < 6; f++) {
    const m = e - 1.5 + h * 0.5, g = a - 1.5 + f * 0.5;
    n(m, g, m + 0.5, g + 0.5, 0.05, (h + f) % 2 ? "#7d5f3e" : "#795b3a");
  }
  for (let h = 0; h < 4; h++) {
    const f = a - 1.12 + h * 0.75;
    for (let m = 0; m < 7; m++) {
      const g = e - 1.4 + m * 0.4;
      n(g, f - 0.14, g + 0.4, f + 0.14, 0.09, "#6b4f33");
    }
  }
  const l = new eo();
  for (const [h, f] of [[-1.45, -1.45], [1.45, -1.45], [-1.45, 1.45], [1.45, 1.45]]) l.add("cyl5", Tt, u(e + h, r(e + h, a + f), a + f, 0, 0.08, 0.5, 0.08));
  const c = l.build();
  o.push(...c.attributes.position.array), s.push(...c.attributes.color.array);
  const d = new Qa();
  return d.setAttribute("position", new ho(o, 3)), d.setAttribute("color", new ho(s, 3)), d.computeVertexNormals(), d.computeBoundingSphere(), d;
}
const pp = "#7a5a3c", gp = "#8d6a48", bp = "#b89068", Ml = "#6a5640", Al = "#4f3a28";
function vp(t, e) {
  const a = new eo(e), o = t >> 4;
  t &= 15;
  const s = (n, l) => {
    const c = 1.02 + (e() - 0.5) * 0.24, d = 0.21 + e() * 0.03, h = e() * kt;
    a.add("cyl5", e() < 0.5 ? pp : gp, u(n, -0.35, l, h, d, c + 0.35, d), 0.12), a.add("cone4", bp, u(n, c - 0.01, l, h, d * 1.02, 0.24, d * 1.02), 0.1);
  };
  a.add("box", Ml, u(0, -0.3, 0, 0, 0.42, 0.4, 0.42), 0.12), s(0, 0);
  const i = [[1, 0, 1], [-1, 0, 2], [0, 1, 4], [0, -1, 8]];
  let r = 0;
  for (const [n, l, c] of i)
    if (t & c) {
      r++, s(n * 0.25, l * 0.25), (c === 1 || c === 4 || o & c) && s(n * 0.5, l * 0.5), a.add("box", Ml, u(n * 0.25, -0.3, l * 0.25, 0, n ? 0.52 : 0.4, 0.39, l ? 0.52 : 0.4), 0.12);
      for (const d of [-1, 1]) a.add("box", Al, u(n * 0.25 + (l ? d * 0.12 : 0), 0.55 + d * 0.04, l * 0.25 + (n ? d * 0.12 : 0), 0, n ? 0.54 : 0.06, 0.07, l ? 0.54 : 0.06), 0.08);
    }
  if (!r) {
    for (const [n, l] of [[0.2, 0.17], [-0.19, 0.18], [0.18, -0.19], [-0.2, -0.17]]) s(n, l);
    a.add("cyl8", Al, u(0, 0.52, 0, 0, 0.7, 0.07, 0.7), 0.08);
  }
  return a.build();
}
function hd(t, e) {
  const a = t.size, o = t.x[e] >> 8, s = t.z[e] >> 8, i = t.owner[e];
  let r = 0;
  const n = (l, c, d) => {
    if (l < 0 || c < 0 || l >= a || c >= a) return;
    const h = t.bAt[c * a + l] - 1;
    h >= 0 && t.isBuilding(h) && t.owner[h] === i && he[t.kind[h] - ve].wall && (r |= d, he[t.kind[h] - ve].key !== "palisade" && (r |= d << 4));
  };
  return n(o + 1, s, 1), n(o - 1, s, 2), n(o, s + 1, 4), n(o, s - 1, 8), r;
}
const yp = "#45474b", zl = ["#707276", "#67696d", "#7b7c80", "#606266", "#76777b", "#6b6c70"], xp = "#aaa59a", kp = "#9b958b", ud = 0.07;
function fd(t) {
  t.add("box", yp, u(0, -0.12, 0, 0, 1, 0.12 + ud - 0.012, 1), 0.02);
}
function Es(t, e, a, o) {
  const s = [];
  for (let i = 0; i < t.length; i++) {
    const r = t[i], n = t[(i + 1) % t.length], l = e * r[0] + a * r[1] - o, c = e * n[0] + a * n[1] - o;
    if (l <= 0 && s.push(r), l < 0 && c > 0 || l > 0 && c < 0) {
      const d = l / (l - c);
      s.push([r[0] + (n[0] - r[0]) * d, r[1] + (n[1] - r[1]) * d]);
    }
  }
  return s;
}
const Mp = (t) => {
  let e = 0;
  for (let a = 0; a < t.length; a++) {
    const o = t[a], s = t[(a + 1) % t.length];
    e += o[0] * s[1] - s[0] * o[1];
  }
  return Math.abs(e) / 2;
};
let $i = null;
function md(t, e = !0) {
  const a = new eo(Ha(77 + t));
  if (!$i) {
    const r = Ha(4243);
    $i = [];
    for (let n = 0; n < 6; n++) for (let l = 0; l < 6; l++) $i.push([(n + 0.5 + (r() - 0.5) * 0.7) / 3, (l + 0.5 + (r() - 0.5) * 0.7) / 3]);
  }
  e && fd(a);
  const o = t & 1, s = t >> 1, i = [];
  $i.forEach(([r, n], l) => {
    for (let c = -1; c <= 1; c++) for (let d = -1; d <= 1; d++) i.push([r + c * 2, n + d * 2, l]);
  });
  for (const [r, n, l] of i) {
    if (r < o - 0.6 || r > o + 1.6 || n < s - 0.6 || n > s + 1.6) continue;
    let c = [[r - 1, n - 1], [r + 1, n - 1], [r + 1, n + 1], [r - 1, n + 1]];
    for (const [d, h] of i) {
      const f = d - r, m = h - n, g = f * f + m * m;
      if (!(g < 1e-9 || g > 1.6) && (c = Es(c, f, m, (f * (r + d) + m * (n + h)) / 2), !c.length))
        break;
    }
    c = c.map(([d, h]) => [r + (d - r) * 0.88, n + (h - n) * 0.88]), c = Es(c, 1, 0, o + 1), c = Es(c, -1, 0, -o), c = Es(c, 0, 1, s + 1), c = Es(c, 0, -1, -s), !(c.length < 3 || Mp(c) < 2e-3) && a.poly(zl[l % zl.length], c.map(([d, h]) => [d - o - 0.5, ud, h - s - 0.5]), 0);
  }
  return a.build();
}
function $l(t) {
  const e = new eo(Ha(t === "x" ? 5 : 6)), a = t === "z" ? 0.15 : 0.145, o = t === "z" ? 0.503 : 0.5015, s = t === "z" ? 1 : 0.988;
  return [[-0.5, -0.17], [-0.155, 0.155], [0.17, 0.5]].forEach(([i, r], n) => {
    const l = (r - i) * s, c = (i + r) / 2 * s, d = n % 2 ? kp : xp;
    e.add("box", d, t === "z" ? u(c, -0.08, o - 0.07, 0, l, a + 0.08, 0.14) : u(o - 0.07, -0.08, c, 0, 0.14, a + 0.08, l), 0.04);
  }), e.build();
}
function pd(t, e, a, o) {
  const s = t.size;
  let i = 0;
  const r = (n, l, c) => {
    if (n < 0 || l < 0 || n >= s || l >= s) return;
    const d = l * s + n, h = t.bAt[d] - 1;
    (o?.has(d) || h >= 0 && t.isBuilding(h) && he[t.kind[h] - ve].estrada) && (i |= c);
  };
  return r(e + 1, a, 1), r(e - 1, a, 2), r(e, a + 1, 4), r(e, a - 1, 8), i;
}
const xn = (t, e = {}, a = {}) => mt({ vertexColors: !0, ...e }, { ROAD: "", HSTEP: t.toFixed(2), SNOW_K: "0.35", ...a });
class kn {
  /** colored: a prévia (cores por instância e sem a base escura) */
  constructor(e, a, o = !1, s = 0) {
    y(this, "group", new Go());
    y(this, "pav", []);
    y(this, "cz");
    y(this, "cx");
    y(this, "n", [0, 0, 0, 0]);
    y(this, "ncz", 0);
    y(this, "ncx", 0);
    y(this, "sig", 0);
    y(this, "lastSig", -1);
    y(this, "_m", new bt());
    y(this, "_q", new fs());
    y(this, "_p", new Re());
    y(this, "_s", new Re());
    y(this, "_y", new Re(0, 1, 0));
    const i = (r, n) => {
      const l = r.clone(), c = new Bh(new Float32Array(n * 4), 4);
      c.setUsage(qt), l.setAttribute("aCell", c);
      const d = new et(l, e, n);
      if (d.instanceMatrix.setUsage(qt), d.frustumCulled = !1, d.receiveShadow = !0, d.castShadow = !1, d.count = 0, d.renderOrder = s, o) {
        const h = new vt("#ffffff");
        for (let f = 0; f < n; f++) d.setColorAt(f, h);
      }
      return this.group.add(d), d;
    };
    for (let r = 0; r < 4; r++) this.pav.push(i(md(r, !o), a));
    this.cz = i($l("z"), a * 2), this.cx = i($l("x"), a * 2);
  }
  begin() {
    this.n.fill(0), this.ncz = this.ncx = 0, this.sig = 0;
  }
  /** um bloco no tile (tx, tz): mask = vizinhos com estrada (roadMask); prog = obra (0 a 1); col = cor da prévia */
  add(e, a, o, s, i = 1, r) {
    const n = (a & 1) + 2 * (o & 1), l = a + 0.5, c = o + 0.5, d = e.heights, h = e.hn, f = Math.min(h - 2, Math.floor(l / e.hstep)), m = Math.min(h - 2, Math.floor(c / e.hstep)), g = d[m * h + f], p = d[m * h + f + 1], v = d[(m + 1) * h + f], M = d[(m + 1) * h + f + 1], k = (x, A, C) => A >= x.instanceMatrix.count ? !1 : (this._q.setFromAxisAngle(this._y, C), this._p.set(l, 0, c), this._s.set(1, Math.max(0.12, i), 1), x.setMatrixAt(A, this._m.compose(this._p, this._q, this._s)), x.geometry.attributes.aCell.setXYZW(A, g, p, v, M), r && x.setColorAt(A, r), !0);
    k(this.pav[n], this.n[n], 0) && this.n[n]++, !(s & 4) && k(this.cz, this.ncz, 0) && this.ncz++, !(s & 8) && k(this.cz, this.ncz, Math.PI) && this.ncz++, !(s & 1) && k(this.cx, this.ncx, 0) && this.ncx++, !(s & 2) && k(this.cx, this.ncx, Math.PI) && this.ncx++, this.sig = Math.imul(this.sig, 31) + a * 7 + o * 131 + s * 17 + Math.round(i * 50) + (r ? Math.round(r.r * 97 + r.g * 89 + r.b * 13) : 0) | 0;
  }
  /** só manda para a placa de vídeo o que mudou (a estrada quase nunca muda) */
  end() {
    const e = [...this.pav, this.cz, this.cx], a = [...this.n, this.ncz, this.ncx], o = this.sig !== this.lastSig || e.some((s, i) => s.count !== a[i]);
    this.lastSig = this.sig, e.forEach((s, i) => {
      if (s.count = a[i], s.visible = a[i] > 0, !o || !a[i]) return;
      const r = s.geometry.attributes.aCell;
      s.instanceMatrix.clearUpdateRanges(), s.instanceMatrix.addUpdateRange(0, a[i] * 16), s.instanceMatrix.needsUpdate = !0, r.clearUpdateRanges(), r.addUpdateRange(0, a[i] * 4), r.needsUpdate = !0, s.instanceColor && (s.instanceColor.clearUpdateRanges(), s.instanceColor.addUpdateRange(0, a[i] * 3), s.instanceColor.needsUpdate = !0);
    });
  }
}
const Ap = { center: 5, house: 5, depot: 4, military: 4, forge: 3, stable: 3, workshop: 3, tower: 3, sanctuary: 3, tufa: 0, mint: 0, aqueduct: 0, basilica: 0, road: 0 }, er = (t, e) => t === "temple" ? e >= 5 ? 5 : e >= 4 ? 4 : 3 : Math.max(0, Math.min(e, Ap[t] ?? 2)), e0 = (t, e) => t === "farm" || t === "palisade" || t === "tufa" || t === "road" ? 0 : (e * 2654435761 >>> 0) % 4 * Math.PI / 2;
function gd(t, e) {
  const a = he[t.kind[e] - ve], o = t.owner[e], s = o >= 0 && o < t.players.length ? t.players[o] : null, i = s ? s.era : 0;
  return or(a.key, i, a.key === "palisade" || a.key === "tufa" ? hd(t, e) : -1, s?.civ ?? "roma");
}
const tr = (t, e, a) => a === "egito" && e >= 3, ar = (t, e, a = "roma") => tr(t, e, a) ? id.has(t) ? "eg:" + t + rd(t, e) : t + er(t, 2) : t + er(t, e), io = /* @__PURE__ */ new Map();
function or(t, e, a = -1, o = "roma") {
  const s = tr(t, e, o);
  if (t === "palisade" || t === "tufa") {
    const n = t === "tufa" ? Math.max(0, a) & 15 : Math.max(0, a), l = t + (s && t === "tufa" ? "-eg/" : "/") + n;
    let c = io.get(l);
    return c || (c = t === "palisade" ? vp(n, Ha(97 + n * 13)) : np(n, s), io.set(l, c)), c;
  }
  if (t === "road") {
    let n = io.get(t);
    return n || (n = md(0), io.set(t, n)), n;
  }
  const i = ar(t, e, o);
  let r = io.get(i);
  if (!r) {
    if (s && id.has(t)) {
      const n = rd(t, e), l = new eo(Ha(t.length * 37 + n));
      _m(l, t, n), r = l.build();
    } else {
      const n = er(t, s ? 2 : e);
      r = fp(t, n, Ha(t.length * 31 + n));
    }
    io.set(i, r);
  }
  return r;
}
const zp = (t) => t === "tufa" ? Po : t === "palisade" ? 1.3 : 1.2, Tl = {
  center: { f: [1.2, Ai + 0.02, 1.3, 0.24], s: [1.2, Ai + 0.3, 1.3, 0.55] },
  temple: { f: [0.95, Ai + 0.02, 1.08, 0.2], s: [0.95, Ai + 0.3, 1.08, 0.45] },
  mint: { f: [-0.42, 0.22, -0.02, 0.12], s: [-0.5, 1.85, -0.52, 0.5] }
}, Ti = new bc(), Cl = new Re(), Sl = new Re(), El = new Re(), Pl = new Re();
function Il(t, e, a, o, s, i, r) {
  const n = he[t.kind[e] - ve], l = gd(t, e), c = l.attributes.position.array, d = t.done[e] ? 1 : Math.max(0.12, Math.min(1, t.work[e] / (n.time * 100))), h = t.x[e] / 256, f = t.z[e] / 256, m = e0(n.key, e), g = Math.cos(m), p = Math.sin(m), v = a - h, M = o - f, k = v * g - M * p, x = v * p + M * g, A = s * g - i * p, C = s * p + i * g, z = Math.hypot(A, C) || 1;
  let T = 1 / 0;
  for (const P of [0, 0.1, -0.1]) {
    Ti.origin.set(k - C / z * P, r / d, x + A / z * P), Ti.direction.set(A / z, 0, C / z);
    for (let R = 0; R + 8 < c.length; R += 9) {
      if (Cl.set(c[R], c[R + 1], c[R + 2]), Sl.set(c[R + 3], c[R + 4], c[R + 5]), El.set(c[R + 6], c[R + 7], c[R + 8]), !Ti.intersectTriangle(Cl, Sl, El, !1, Pl)) continue;
      const N = Pl.distanceTo(Ti.origin);
      N < T && (T = N);
    }
  }
  return T < 1 / 0 ? T : null;
}
const $p = Q((t) => t.add("cyl5", Be, u(0, 0, 0, 0, 0.06, 2, 0.06), 0)), Tp = new Dt(0.42, 0.34, 0.03).translate(0.24, 1.75, 0), Rl = { house: 0.04, depot: 0.025, mint: 0.035 }, wl = { temple: 0.8, aqueduct: 0.7, basilica: 0.7, center: 0.5, termas: 0.6, coliseu: 1.4, house: 1 }, Cp = Q((t) => {
  t.add("cyl5", Be, u(0, 0, 0, 0, 0.05, 1.78, 0.05), 0), t.add("box", Be, u(0, 1.5, 0, 0, 0.52, 0.04, 0.04), 0), t.add("cone4", "#d9b04a", u(0, 1.78, 0, Math.PI / 4, 0.09, 0.16, 0.09), 0), t.add("cyl8", "#d9b04a", u(0, 1.64, -0.01, 0, 0.13, 0.02, 0.13, Math.PI / 2), 0);
}), Sp = Q((t) => {
  t.add("box", "#ffffff", u(0, 1.12, 0.035, 0, 0.44, 0.38, 0.02), 0), t.add("box", "#d9b04a", u(0, 1.07, 0.035, 0, 0.44, 0.05, 0.024), 0);
});
class Ep {
  constructor() {
    y(this, "group", new Go());
    y(this, "meshes", /* @__PURE__ */ new Map());
    y(this, "poles");
    y(this, "flags");
    y(this, "crops");
    y(this, "fair");
    y(this, "vexPole");
    y(this, "vexCloth");
    y(this, "fairB");
    y(this, "mat", mt({ vertexColors: !0 }));
    y(this, "farms", /* @__PURE__ */ new Map());
    /** as estradas (M3): criadas na primeira vez (precisam do passo do terreno) */
    y(this, "roads", null);
    y(this, "fires", []);
    y(this, "smokes", []);
    this.poles = new et($p, mt({ vertexColors: !0 }), 256), this.flags = new et(Tp, mt({}, { NO_SNOW: "" }), 256);
    const e = Q((o) => {
      for (let s = 0; s < 3; s++) o.add("cone4", "#ffffff", u((s - 1) * 0.1, 0, s % 2 * 0.08, s, 0.1, 0.75, 0.1, (s - 1) * 0.15, 0), 0.1);
    });
    this.crops = new et(e, mt({ vertexColors: !0 }, { CROP: "", CROPCOL: "", WIND: "", WIND_AMP: "0.06", WIND_BYH: "true", SNOW_K: "0.5" }), 2560), this.crops.customDepthMaterial = Yc({ CROP: "" });
    const a = (o, s) => Q((i) => {
      const r = [[-o, -o], [o, -o], [o, o], [-o, o]], n = ["#e0533c", "#f2c14e", "#5bb39a", "#5b7f9a", "#efe6cf"], l = s - 0.1;
      for (const [c, d] of r) i.add("cyl5", Be, u(c, 0, d, 0, 0.07, s, 0.07), 0);
      for (let c = 0; c < 4; c++) {
        const [d, h] = r[c], [f, m] = r[(c + 1) % 4], g = Math.hypot(f - d, m - h), p = Math.atan2(f - d, m - h);
        i.add("box", "#e8e2d4", u((d + f) / 2, l, (h + m) / 2, p, 0.015, 0.015, g), 0);
        for (let v = 1; v < 8; v++) {
          const M = v / 8, k = Math.sin(M * Math.PI) * 0.18;
          i.add("cone4", n[(v + c) % n.length], u(d + (f - d) * M, l - k - 0.2, h + (m - h) * M, p, 0.16, 0.2, 0.03, Math.PI), 0);
        }
      }
    });
    this.fair = new et(a(1.38, 2.05), mt({ vertexColors: !0 }), 16), this.fairB = new et(a(1.42, 2.75), mt({ vertexColors: !0 }), 16), this.vexPole = new et(Cp, mt({ vertexColors: !0 }), 32), this.vexCloth = new et(Sp, mt({ vertexColors: !0 }, { NO_SNOW: "" }), 32);
    for (const o of [this.poles, this.flags, this.crops, this.fair, this.fairB, this.vexPole, this.vexCloth])
      o.instanceMatrix.setUsage(qt), o.frustumCulled = !1, o.castShadow = !0, o.receiveShadow = !0, o.count = 0, this.group.add(o);
    for (let o = 0; o < 256; o++) this.flags.setColorAt(o, new vt("#ffffff"));
    for (let o = 0; o < 32; o++) this.vexCloth.setColorAt(o, new vt("#ffffff"));
  }
  /** a malha (instanciada) de uma construção na era do dono; a paliçada e a muralha de tufo têm uma por desenho de vizinhos */
  mesh(e, a, o = -1, s = "roma") {
    const i = Math.max(0, o), r = e === "palisade" ? "palisade/" + i : e === "tufa" ? "tufa" + (tr(e, a, s) ? "-eg/" : "/") + (i & 15) : ar(e, a, s);
    let n = this.meshes.get(r);
    return n || (n = new et(or(e, a, o, s), this.mat, e === "center" || e === "camp" ? 8 : e === "palisade" || e === "wall" || e === "tufa" ? 160 : 64), n.instanceMatrix.setUsage(qt), n.frustumCulled = !1, n.castShadow = !0, n.receiveShadow = !0, n.count = 0, this.meshes.set(r, n), this.group.add(n)), n;
  }
  /** atualiza tudo a partir do mundo (≈100 construções e as estradas: barato) */
  update(e, a, o, s = 0) {
    const i = /* @__PURE__ */ new Map();
    let r = 0, n = 0, l = 0, c = 0, d = 0;
    const h = e.size, f = e.explored[a];
    this.fires.length = 0, this.smokes.length = 0;
    const m = new vt(), g = /* @__PURE__ */ new Set();
    this.roads || (this.roads = new kn(xn(e.map.hstep), 1024), this.group.add(this.roads.group)), this.roads.begin();
    for (let p = 0; p < e.top; p++) {
      if (!e.alive[p] || e.kind[p] < ve) continue;
      const v = he[e.kind[p] - ve], M = e.owner[p], k = e.x[p] / 256, x = e.z[p] / 256;
      if (o && M !== a && !f[Math.floor(x) * h + Math.floor(k)]) continue;
      const A = M >= 0 && M < e.players.length ? e.players[M].era : 0, C = M >= 0 && M < e.players.length ? e.players[M].civ : "roma", z = tr(v.key, A, C);
      if (v.key === "farm") {
        let S = this.farms.get(p);
        if (S && (S.x !== k || S.z !== x) && (this.group.remove(S.mesh), S.mesh.geometry.dispose(), S = void 0), !S) {
          const I = new Na(mp(e.map, k, x), this.mat);
          I.receiveShadow = I.castShadow = !0, this.group.add(I), S = { mesh: I, x: k, z: x }, this.farms.set(p, S);
        }
        if (S.mesh.visible = !0, g.add(p), e.done[p]) for (let I = 0; I < 4; I++) for (let G = 0; G < 9 && n < this.crops.instanceMatrix.count; G++) {
          const j = k - 1.25 + G * 0.31, _ = x - 1.12 + I * 0.75;
          this.crops.setMatrixAt(n++, u(j, Ce(e.map, j, _) + 0.08, _, (G * 7 + I) % 6, 1, 0.85 + (G + I) % 3 * 0.12, 1));
        }
        continue;
      }
      const T = e.done[p] === 1, P = T ? 1 : Math.max(0.12, Math.min(1, e.work[p] / (v.time * 100)));
      if (v.estrada) {
        const S = e.x[p] >> 8, I = e.z[p] >> 8;
        this.roads.add(e.map, S, I, pd(e, S, I), P);
        continue;
      }
      const R = this.mesh(v.key, A, v.key === "palisade" || v.key === "tufa" ? hd(e, p) : -1, C), N = i.get(R) ?? 0;
      if (N >= R.instanceMatrix.count) continue;
      const O = Ce(e.map, k, x), L = er(v.key, A), B = e0(v.key, p);
      if (R.setMatrixAt(N, u(k, O - 0.02, x, B, 1, P, 1)), i.set(R, N + 1), v.key !== "farm" && !v.wall && T && r < 256) {
        const S = v.size / 2 - (Rl[v.key] !== void 0 && (v.era >= 3 || L >= 3) ? Rl[v.key] : 0.25), I = k + S, G = x - S, j = wl[v.key] && (v.key !== "center" || L >= 3) && (v.key !== "house" || L >= 5) ? wl[v.key] : 0, _ = Ce(e.map, I, G);
        this.poles.setMatrixAt(r, u(I, _, G, 0, 1, 1 + j / 2, 1)), this.flags.setMatrixAt(r, u(I, _ + j, G, Math.sin(s * 1.1 + p) * 0.15)), this.flags.setColorAt(r, m.set(M === Ot ? "#efe6cf" : e.players[M]?.color ?? "#888")), r++;
      }
      if (T && v.key === "military" && L >= 4 && !z && d < 32) {
        const [S, I] = Ta(0, ld, B);
        this.vexPole.setMatrixAt(d, u(k + S, O + 0.12, x + I, B)), this.vexCloth.setMatrixAt(d, u(k + S, O + 0.12, x + I, B + Math.sin(s * 1.3 + p) * 0.12)), this.vexCloth.setColorAt(d, m.set(e.players[M]?.color ?? "#888")), d++;
      }
      if (T && v.key === "forge") {
        const G = k + 0.45 * Math.cos(B) + 0.12 * Math.sin(B), j = x - 0.45 * Math.sin(B) + 0.12 * Math.cos(B), _ = k + 0.55 * Math.cos(B) - 0.45 * Math.sin(B), W = x - 0.55 * Math.sin(B) - 0.45 * Math.cos(B);
        this.fires.push({ x: G, y: Ce(e.map, G, j) + 0.1, z: j, s: 0.16 }), this.smokes.push({ x: _, y: Ce(e.map, _, W) + 1.5, z: W, s: 0.6 });
      }
      if (T && v.market && e.feiraDe(M) && (v.troca ? c < 16 && this.fairB.setMatrixAt(c++, u(k, O - 0.02, x, B)) : l < 16 && this.fair.setMatrixAt(l++, u(k, O - 0.02, x, B))), T && (v.key === "center" && L < 3 || v.key === "camp")) {
        const S = A >= 1 && v.key === "center", I = S ? k + 1.2 * Math.cos(B) + 1.3 * Math.sin(B) : k, G = S ? x - 1.2 * Math.sin(B) + 1.3 * Math.cos(B) : x;
        this.fires.push({ x: I, y: Ce(e.map, I, G) + 0.15, z: G, s: A >= 1 && v.key === "center" ? 0.42 : 0.6 }), this.smokes.push({ x: I, y: Ce(e.map, I, G) + 0.3, z: G, s: 1 });
      } else if (T && (z ? ul[v.key] : Tl[v.key])) {
        const S = z ? ul[v.key] : Tl[v.key], [I, G] = Ta(S.f[0], S.f[2], B), [j, _] = Ta(S.s[0], S.s[2], B);
        this.fires.push({ x: k + I, y: O - 0.02 + S.f[1], z: x + G, s: S.f[3] }), this.smokes.push({ x: k + j, y: O - 0.02 + S.s[1], z: x + _, s: S.s[3] });
      }
    }
    for (const p of this.meshes.values())
      p.count = i.get(p) ?? 0, p.instanceMatrix.needsUpdate = !0;
    this.roads.end();
    for (const [p, v] of this.farms) g.has(p) || (!e.alive[p] || e.kind[p] !== ve + Fe.farm ? (this.group.remove(v.mesh), v.mesh.geometry.dispose(), this.farms.delete(p)) : v.mesh.visible = !1);
    this.poles.count = this.flags.count = r, this.poles.instanceMatrix.needsUpdate = this.flags.instanceMatrix.needsUpdate = !0, this.flags.instanceColor && (this.flags.instanceColor.needsUpdate = !0), this.vexPole.count = this.vexCloth.count = d, this.vexPole.instanceMatrix.needsUpdate = this.vexCloth.instanceMatrix.needsUpdate = !0, this.vexCloth.instanceColor && (this.vexCloth.instanceColor.needsUpdate = !0), this.crops.count = n, this.crops.instanceMatrix.needsUpdate = !0, this.fair.count = l, this.fair.instanceMatrix.needsUpdate = !0, this.fairB.count = c, this.fairB.instanceMatrix.needsUpdate = !0;
  }
}
class Pp {
  constructor(e = 48) {
    y(this, "mesh");
    this.mesh = new et(new tn(0.32, 1, 6).translate(0, 0.5, 0), oi(new Ro({ color: 16777215, toneMapped: !1 }), { NO_SNOW: "" }), e), this.mesh.instanceMatrix.setUsage(qt), this.mesh.frustumCulled = !1;
    for (let a = 0; a < e; a++) this.mesh.setColorAt(a, new vt(a % 2 ? "#ffd166" : "#ff7b2e"));
  }
  update(e, a) {
    let o = 0;
    const s = this.mesh.instanceMatrix.count;
    for (const i of e) {
      const r = 0.85 + Math.sin(a * 13 + i.x) * 0.12 + Math.sin(a * 29 + i.z) * 0.08;
      o < s && this.mesh.setMatrixAt(o++, u(i.x, i.y, i.z, a * 2 + i.x, i.s, i.s * 1.25 * r, i.s)), o < s && this.mesh.setMatrixAt(o++, u(i.x, i.y, i.z, -a * 3, i.s * 0.55, i.s * 0.85 * (2 - r), i.s * 0.55));
    }
    this.mesh.count = o, this.mesh.instanceMatrix.needsUpdate = !0;
  }
}
const Ip = `uniform sampler2D uFow; uniform float uFowOn; uniform float uWorld; uniform float uPR; uniform float uSize;
attribute float aA; attribute float aS; attribute vec3 aC; varying float vA; varying vec3 vC;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float f = texture2D(uFow, position.xz / uWorld).r;
  vA = aA * mix(1.0, smoothstep(0.35, 0.75, f), uFowOn); vC = aC;
  gl_PointSize = uSize * aS * uPR * 260.0 / -mv.z; }`, Rp = `varying float vA; varying vec3 vC;
void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.12, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vC, a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
class wp {
  constructor(e, a = 500) {
    y(this, "n");
    y(this, "pos");
    y(this, "a");
    y(this, "sz");
    y(this, "colr");
    y(this, "age");
    y(this, "life");
    y(this, "vel");
    y(this, "grow");
    y(this, "next", 0);
    y(this, "acc", 0);
    y(this, "geo", new Qa());
    y(this, "mat");
    y(this, "points");
    this.n = a, this.pos = new Float32Array(a * 3), this.a = new Float32Array(a), this.sz = new Float32Array(a).fill(1), this.colr = new Float32Array(a * 3), this.age = new Float32Array(a).fill(99), this.life = new Float32Array(a), this.vel = new Float32Array(a * 3), this.grow = new Float32Array(a), this.geo.setAttribute("position", new ga(this.pos, 3).setUsage(qt)), this.geo.setAttribute("aA", new ga(this.a, 1).setUsage(qt)), this.geo.setAttribute("aS", new ga(this.sz, 1).setUsage(qt)), this.geo.setAttribute("aC", new ga(this.colr, 3).setUsage(qt)), this.mat = new Fn({ transparent: !0, depthWrite: !1, uniforms: { ...e, uPR: { value: 1 }, uSize: { value: 2.6 } }, vertexShader: Ip, fragmentShader: Rp }), this.points = new vc(this.geo, this.mat), this.points.frustumCulled = !1, this.points.renderOrder = 3;
  }
  emit(e, a, o, s, i, r, n, l, c, d) {
    const h = this.next;
    this.next = (this.next + 1) % this.n, this.pos.set([e, a, o], h * 3), this.vel.set([s, i, r], h * 3), this.colr.set([d.r, d.g, d.b], h * 3), this.age[h] = 0, this.life[h] = n, this.sz[h] = l, this.grow[h] = c;
  }
  smoke(e, a) {
    this.acc += e;
    const o = new vt(0.86, 0.85, 0.83);
    for (; this.acc > 0.2; ) {
      this.acc -= 0.2;
      for (const s of a) Math.random() < 0.5 && this.emit(s.x + (Math.random() - 0.5) * 0.2, s.y + 0.4, s.z + (Math.random() - 0.5) * 0.2, 0.2 + Math.random() * 0.2, 0.6 + Math.random() * 0.4, 0.1 + Math.random() * 0.15, 3.5 + Math.random() * 2, 0.5, 1.6, o);
    }
  }
  /** nuvem de poeira (queda de unidade, obra pronta, construção destruída) */
  puff(e, a, o, s) {
    const i = new vt(0.62, 0.55, 0.45), r = s ? 22 : 9;
    for (let n = 0; n < r; n++) {
      const l = Math.random() * kt, c = (s ? 1.4 : 0.7) * (0.4 + Math.random());
      this.emit(e, a + 0.2, o, Math.cos(l) * c, 0.3 + Math.random() * 0.6, Math.sin(l) * c, 0.9 + Math.random() * 0.6, s ? 1.4 : 0.8, 1.2, i);
    }
  }
  update(e) {
    for (let a = 0; a < this.n; a++) {
      if (this.age[a] > this.life[a]) {
        this.a[a] = 0;
        continue;
      }
      this.age[a] += e;
      const o = this.age[a] / this.life[a], s = 1 - Math.min(0.9, e * 1.5);
      this.vel[a * 3] *= s, this.vel[a * 3 + 2] *= s, this.pos[a * 3] += this.vel[a * 3] * e, this.pos[a * 3 + 1] += this.vel[a * 3 + 1] * e, this.pos[a * 3 + 2] += this.vel[a * 3 + 2] * e, this.a[a] = Math.sin(Math.min(o, 1) * Math.PI) * 0.4, this.sz[a] = this.sz[a] + this.grow[a] * e / this.life[a] * 0.5;
    }
    for (const a of ["position", "aA", "aS", "aC"]) this.geo.attributes[a].needsUpdate = !0;
  }
}
const Ci = {
  spear: { a: 1.7, y: 1.1, arc: 0.18, fica: 0.35, som: "spear.hit" },
  arrow: { a: 0.75, y: 0.88, arc: 0.1, fica: 0.35, som: "arrow.hit" },
  stone: { a: 0.3, y: 1.55, arc: 0.07, fica: 0.03, som: "stone.hit" },
  bolt: { a: 0.62, y: 0.92, arc: 0.04, fica: 0.35, som: "arrow.hit" },
  // o virote sai da calha do escorpião, quase reto
  boulder: { a: 0.9, y: 0.98, arc: 0.16, fica: 0.05, som: "stone.hit" }
  // a pedra grande sai da calha da balista, em arco alto
}, ql = ["spear", "arrow", "stone", "bolt", "boulder"];
class qp {
  constructor() {
    y(this, "group", new Go());
    y(this, "meshes", {});
    y(this, "list", []);
    /** chamado quando algo chega ao alvo (a cena levanta poeira onde a pedra grande bate) */
    y(this, "impacto", null);
    y(this, "ray", new bc());
    y(this, "ta", new Re());
    y(this, "tb", new Re());
    y(this, "tc", new Re());
    y(this, "th", new Re());
    const e = {
      spear: Q((o) => {
        o.add("cyl5", "#7a5a3c", u(0, -1.88, 0, 0, 0.035, 1.7, 0.035), 0), o.add("cone4", "#b9b4aa", u(0, -0.18, 0, 0, 0.065, 0.18, 0.065), 0);
      }).rotateX(Math.PI / 2),
      arrow: Q((o) => {
        o.add("cyl5", "#8a6a48", u(0, -0.72, 0, 0, 0.018, 0.64, 0.018), 0), o.add("cone4", "#b9b4aa", u(0, -0.1, 0, 0, 0.045, 0.1, 0.045), 0), o.add("box", "#e8e2d4", u(0, -0.7, 0, 0, 0.012, 0.12, 0.07), 0), o.add("box", "#e8e2d4", u(0, -0.7, 0, 0, 0.07, 0.12, 0.012), 0);
      }).rotateX(Math.PI / 2),
      stone: Q((o) => o.add("dode", "#8f8a80", u(0, 0, -0.05, 0, 0.11, 0.1, 0.11), 0)),
      // pedra da funda (a frente na origem)
      bolt: Zc,
      boulder: Qc
    }, a = mt({ vertexColors: !0 }, { NO_SNOW: "" });
    for (const o of ql) {
      const s = new et(e[o], a, o === "boulder" ? 48 : 96);
      s.instanceMatrix.setUsage(qt), s.frustumCulled = !1, s.castShadow = !0, s.count = 0, this.meshes[o] = s, this.group.add(s);
    }
  }
  /** gap = distância até a superfície do alvo (a mesma que decide arremesso ou estocada); tk = tipo do alvo; te = o alvo; h = altura de saída (torre) */
  add(e, a, o, s, i, r, n, l, c, d, h, f) {
    const m = Ci[n] ?? Ci.arrow;
    let g = 0;
    if (f !== void 0 && Vs.has(H[f]?.key ?? "")) {
      const O = Math.hypot(s - a, i - o) || 1;
      a += (s - a) / O * Hs, o += (i - o) / O * Hs, g = Us;
    }
    if (n === "spear" && l < bn) return;
    let p, v, M;
    if (c >= ve) {
      const O = e.alive[d] && e.kind[d] === c ? this.hitBuilding(e, d, a, o) : null;
      O ? (p = O.x, v = O.z, M = O.y) : (p = s, v = i, M = Ce(e.map, s, i) + 0.08);
    } else {
      const O = Math.hypot(s - a, i - o) || 1, L = O - (H[c]?.radius ?? 0.3) * 0.8;
      p = a + (s - a) / O * L, v = o + (i - o) / O * L, M = Ce(e.map, p, v) + td(c);
    }
    const k = Math.hypot(p - a, v - o) || 1, x = (p - a) / k, A = (v - o) / k;
    let C = h !== void 0 ? 0.9 : m.a;
    if (h === void 0) for (let O = 0.1; O < Math.min(C + 0.4, k - 0.3); O += 0.1) {
      const L = e.bAt[Math.floor(o + A * O) * e.size + Math.floor(a + x * O)] - 1;
      if (L >= 0 && L !== d && e.isBuilding(L) && he[e.kind[L] - ve].wall) {
        C = Math.max(0.1, Math.min(C, O - 0.45));
        break;
      }
    }
    if (k - C < 0.15) return;
    const z = a + x * C, T = o + A * C, P = h !== void 0 ? Ce(e.map, a, o) + h : Ce(e.map, z, T) + m.y + g;
    let R = (k - C) * m.arc;
    const N = k - C;
    for (let O = 0.15; O < N - 0.3; O += 0.15) {
      const L = O / N, B = z + x * O, S = T + A * O, I = e.bAt[Math.floor(S) * e.size + Math.floor(B)] - 1;
      if (I < 0 || I === d || !e.isBuilding(I) || !he[e.kind[I] - ve].wall) continue;
      const G = Ce(e.map, B, S) + (he[e.kind[I] - ve].key === "tufa" ? Po + 0.4 : 1.6) - (P + (M - P) * L), j = Math.sin(L * Math.PI);
      j > 0.05 && G > R * j && (R = G / j);
    }
    this.list.push({ x0: z, z0: T, y0: P, x1: p, z1: v, y1: M, arc: R, t: 0, dur: Math.max(0.15, r / 10), kind: n });
  }
  /** primeiro ponto do modelo da construção na direção de quem atira (raio contra os triângulos), em coordenadas do mundo */
  hitBuilding(e, a, o, s) {
    const i = he[e.kind[a] - ve], r = gd(e, a), n = r.attributes.position.array, l = e.done[a] ? 1 : Math.max(0.12, Math.min(1, e.work[a] / (i.time * 100))), c = e.x[a] / 256, d = e.z[a] / 256, h = Ce(e.map, c, d) - 0.02, f = e0(i.key, a), m = o - c, g = s - d, p = Math.cos(f), v = Math.sin(f), M = m * p - g * v, k = m * v + g * p, x = Math.hypot(M, k) || 1, A = -M / x, C = -k / x, z = -C, T = A;
    let P = 0, R = 0, N = 0, O = !1;
    for (const L of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4]) {
      let B = 1 / 0;
      for (const S of [0.9, 0.6, 0.35]) {
        const I = M + z * L, G = k + T * L, j = -(I * A + G * C);
        this.ray.origin.set(I, S / l, G), this.ray.direction.set(A, 0, C);
        for (let _ = 0; _ + 8 < n.length; _ += 9) {
          if (this.ta.set(n[_], n[_ + 1], n[_ + 2]), this.tb.set(n[_ + 3], n[_ + 4], n[_ + 5]), this.tc.set(n[_ + 6], n[_ + 7], n[_ + 8]), !this.ray.intersectTriangle(this.ta, this.tb, this.tc, !1, this.th)) continue;
          const W = this.th.distanceTo(this.ray.origin);
          W > j + 0.1 || W >= B || (B = W, P = this.th.x + A * 0.05, R = this.th.y, N = this.th.z + C * 0.05);
        }
      }
      if (B < 1 / 0) {
        O = !0;
        break;
      }
    }
    return O ? { x: c + P * p + N * v, y: h + R * l, z: d - P * v + N * p } : null;
  }
  update(e) {
    const a = { spear: 0, arrow: 0, stone: 0, bolt: 0, boulder: 0 }, o = [], s = new fs(), i = new fs(), r = new Re(), n = new Re(1, 1, 1), l = new Re(), c = new Re(0, 0, 1), d = new bt();
    for (const h of this.list) {
      const f = Ci[h.kind] ?? Ci.arrow;
      if (h.t += e, !h.hit && h.t >= h.dur && (h.hit = !0, sa.emit(f.som, h.x1, h.z1), this.impacto?.(h.x1, h.y1, h.z1, h.kind)), h.t > h.dur + f.fica) continue;
      const m = this.meshes[h.kind] ?? this.meshes.arrow, g = a[h.kind] ?? 0;
      if (g >= m.instanceMatrix.count) continue;
      o.push(h);
      const p = Math.min(1, h.t / h.dur);
      r.set(h.x0 + (h.x1 - h.x0) * p, h.y0 + (h.y1 - h.y0) * p + Math.sin(p * Math.PI) * h.arc, h.z0 + (h.z1 - h.z0) * p), l.set(h.x1 - h.x0, h.y1 - h.y0 + Math.cos(p * Math.PI) * h.arc * Math.PI, h.z1 - h.z0).normalize(), s.setFromUnitVectors(c, l), h.kind === "boulder" && s.multiply(i.setFromAxisAngle(c, h.t * 7)), m.setMatrixAt(g, d.compose(r, s, n)), a[h.kind] = g + 1;
    }
    this.list = o;
    for (const h of ql)
      this.meshes[h].count = a[h], this.meshes[h].instanceMatrix.needsUpdate = !0;
  }
}
const Op = (t, e, a) => t + (e - t) * a, Np = (t, e, a) => {
  const o = Math.min(1, Math.max(0, (a - t) / (e - t)));
  return o * o * (3 - 2 * o);
};
class Bp {
  constructor(e, a, o, s) {
    y(this, "cam");
    y(this, "x");
    y(this, "z");
    y(this, "yaw");
    y(this, "dist");
    y(this, "tx");
    y(this, "tz");
    y(this, "tyaw");
    y(this, "tdist");
    y(this, "minD", 14);
    y(this, "maxD", 110);
    this.map = e, this.cam = new Fh(42, 1, 0.5, 900), this.x = this.tx = a, this.z = this.tz = o, this.yaw = this.tyaw = s, this.dist = 70, this.tdist = 44;
  }
  pitch(e = this.dist) {
    return Op(0.66, 1.12, Np(this.minD, this.maxD, e));
  }
  update(e) {
    const a = 1 - Math.exp(-e * 9), o = this.map.size;
    this.tx = Math.min(o - 8, Math.max(8, this.tx)), this.tz = Math.min(o - 8, Math.max(8, this.tz)), this.tdist = Math.min(this.maxD, Math.max(this.minD, this.tdist)), this.x += (this.tx - this.x) * a, this.z += (this.tz - this.z) * a, this.yaw += (this.tyaw - this.yaw) * a, this.dist += (this.tdist - this.dist) * a;
    const s = this.pitch(), i = Math.max(Ce(this.map, this.x, this.z), 0), r = Math.cos(s) * this.dist;
    this.cam.position.set(this.x + Math.sin(this.yaw) * r, i + Math.sin(s) * this.dist, this.z + Math.cos(this.yaw) * r), this.cam.lookAt(this.x, i + 0.6, this.z), this.cam.updateMatrixWorld();
  }
  /** arrasta a câmera em pixels de tela */
  pan(e, a, o) {
    const s = this.pitch(), i = 0.77 * this.dist / o, r = Math.cos(this.yaw), n = -Math.sin(this.yaw), l = -Math.sin(this.yaw), c = -Math.cos(this.yaw);
    this.tx += (-e * r + a * l / Math.sin(s)) * i, this.tz += (-e * n + a * c / Math.sin(s)) * i;
  }
  setAspect(e, a) {
    this.cam.aspect = e / a, this.cam.fov = e / a < 1 ? 55 : 42, this.cam.updateProjectionMatrix();
  }
  /** posição no chão sob um ponto da tela (marcha ao longo do raio e refina) */
  ground(e, a, o, s) {
    const i = new Re(e / o * 2 - 1, -(a / s) * 2 + 1, 0.5).unproject(this.cam), r = this.cam.position.clone(), n = i.sub(r).normalize();
    let l = 0, c = 0;
    const d = this.map.size;
    for (let h = 0; h < 400; h++) {
      l += 0.6 + l * 0.01;
      const f = r.x + n.x * l, m = r.y + n.y * l, g = r.z + n.z * l;
      if (f < -20 || g < -20 || f > d + 20 || g > d + 20 || l > 900) return null;
      if (m <= Math.max(Ce(this.map, f, g), -0.1)) {
        let p = c, v = l;
        for (let M = 0; M < 12; M++) {
          const k = (p + v) / 2;
          r.y + n.y * k <= Math.max(Ce(this.map, r.x + n.x * k, r.z + n.z * k), -0.1) ? v = k : p = k;
        }
        return new Re(r.x + n.x * v, r.y + n.y * v, r.z + n.z * v);
      }
      c = l;
    }
    return null;
  }
  toScreen(e, a, o, s, i, r) {
    r.set(e, a, o).project(this.cam);
    const n = r.z < 1;
    return r.set((r.x + 1) / 2 * s, (1 - r.y) / 2 * i, n ? 1 : 0), r;
  }
}
const Fp = [
  { grassA: "#6fa84a", grassB: "#93c25a", leaf: "#7cbc4c", leafAmt: 1, crop: 0.32, cropC: "#86c457", flower: 1, snow: 0, sun: "#fff2dc", sunI: 2.7, elev: 0.95, top: "#78ade0", hor: "#d3e6ef", hS: "#cfe6ff", hG: "#6b7a4a", hI: 1, fog: "#cfe2eb", sh: "#5cb8b2", dp: "#1f6079", w: [0, 0, 1] },
  { grassA: "#86a845", grassB: "#bcae57", leaf: "#4f8a3a", leafAmt: 1, crop: 1, cropC: "#e3bf52", flower: 0.3, snow: 0, sun: "#fff0d0", sunI: 3, elev: 1.1, top: "#64a2de", hor: "#d9e7ee", hS: "#d6ebff", hG: "#7a7a4a", hI: 1.05, fog: "#d4e3ea", sh: "#62c0b4", dp: "#1d6a80", w: [0, 0, 0] },
  { grassA: "#8f9a4c", grassB: "#ad8b47", leaf: "#d4782f", leafAmt: 0.82, crop: 0.14, cropC: "#b99a5c", flower: 0, snow: 0, sun: "#ffd6a6", sunI: 2.55, elev: 0.72, top: "#8aa8c6", hor: "#e6d9c4", hS: "#e8dccb", hG: "#7a5f3a", hI: 1, fog: "#e0d4c2", sh: "#5aa9a2", dp: "#235a6e", w: [0, 1, 0] },
  { grassA: "#7e8a6c", grassB: "#8d9079", leaf: "#6b5a45", leafAmt: 0, crop: 0, cropC: "#9a8a6a", flower: 0, snow: 1, sun: "#e9f0ff", sunI: 2.15, elev: 0.5, top: "#98b0c6", hor: "#e6ebee", hS: "#e6eef8", hG: "#8b9096", hI: 1.2, fog: "#e1e7ec", sh: "#4f8f98", dp: "#1f4a5e", w: [1, 0, 0] }
], Dp = [
  { grassA: "#5f9e3e", grassB: "#86b84c", leaf: "#6aa848", leafAmt: 1, crop: 0.32, cropC: "#86c457", flower: 0.6, snow: 0, sun: "#fff0d4", sunI: 2.9, elev: 1, top: "#6aa6e2", hor: "#ead9b8", hS: "#d8e8fb", hG: "#8a7a52", hI: 1, fog: "#e6dcc4", sh: "#5cb8b2", dp: "#1f6079", w: [0, 0, 0] },
  { grassA: "#7aa040", grassB: "#b0a650", leaf: "#4f8a3a", leafAmt: 1, crop: 1, cropC: "#e3bf52", flower: 0.2, snow: 0, sun: "#ffecc6", sunI: 3.15, elev: 1.15, top: "#5a9ddf", hor: "#efdcb4", hS: "#dbeafc", hG: "#94804e", hI: 1.05, fog: "#ecdfc0", sh: "#62c0b4", dp: "#1d6a80", w: [0, 0, 0] },
  { grassA: "#869a42", grassB: "#b09a4e", leaf: "#5a8a3c", leafAmt: 1, crop: 0.5, cropC: "#cdb05a", flower: 0, snow: 0, sun: "#ffe2b4", sunI: 2.85, elev: 0.95, top: "#6aa0d6", hor: "#ecd6ae", hS: "#e4e2d8", hG: "#8a7448", hI: 1, fog: "#e8d8b8", sh: "#5aa9a2", dp: "#235a6e", w: [0, 0, 0] },
  { grassA: "#4f9a3c", grassB: "#73b048", leaf: "#5a9a42", leafAmt: 1, crop: 0, cropC: "#9a8a6a", flower: 0.3, snow: 0, sun: "#fff4dc", sunI: 2.7, elev: 0.85, top: "#7aaee0", hor: "#e2dcc8", hS: "#dcecfa", hG: "#7a7450", hI: 1.05, fog: "#dfdccc", sh: "#b8a476", dp: "#7a6a48", w: [0, 0, 0] }
  // a cheia: a água barrenta do Nilo cheio (o lodo fértil)
], Ol = ["grassA", "grassB", "leaf", "cropC", "sun", "top", "hor", "hS", "hG", "fog", "sh", "dp"], Nl = ["leafAmt", "crop", "flower", "snow", "sunI", "elev", "hI"];
class Lp {
  /** nilo (D47): as estações do Vale do Nilo */
  constructor(e, a = !1) {
    y(this, "c", {});
    y(this, "n", {});
    y(this, "w", [0, 0, 0]);
    y(this, "tmp", new vt());
    y(this, "tab");
    this.tab = a ? Dp : Fp;
    const o = this.tab[e];
    for (const s of Ol) this.c[s] = na(o[s]);
    for (const s of Nl) this.n[s] = o[s];
    this.w = [...o.w];
  }
  /** aproxima-se da estação atual em alguns segundos */
  update(e, a, o) {
    const s = this.tab[a], i = 1 - Math.exp(-e * 0.3);
    for (const l of Ol) this.c[l].lerp(this.tmp.set(s[l]), i);
    for (const l of Nl) this.n[l] += (s[l] - this.n[l]) * i;
    for (let l = 0; l < 3; l++) this.w[l] += (s.w[l] - this.w[l]) * i;
    const r = this.c, n = this.n;
    at.uGrassA.value.copy(r.grassA), at.uGrassB.value.copy(r.grassB), at.uLeafColor.value.copy(r.leaf), at.uCropColor.value.copy(r.cropC), at.uLeaf.value = n.leafAmt, at.uCrop.value = n.crop, at.uFlower.value = n.flower, at.uSnow.value = n.snow, at.uFruit.value = Math.max(0, 1 - n.snow * 1.6), at.uShallow.value.copy(r.sh), at.uDeep.value.copy(r.dp), o.sun.color.copy(r.sun), o.sun.intensity = n.sunI, o.hemi.color.copy(r.hS), o.hemi.groundColor.copy(r.hG), o.hemi.intensity = n.hI, o.sky.uniforms.uTop.value.copy(r.top), o.sky.uniforms.uHor.value.copy(r.hor), o.fog.color.copy(r.fog);
  }
  get elev() {
    return this.n.elev;
  }
}
const jp = `uniform sampler2D uFow; uniform float uFowOn; uniform float uWorld; uniform float uPR; uniform float uSize;
attribute float aK; attribute float aS; varying float vK; varying float vF;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float f = texture2D(uFow, position.xz / uWorld).r; vF = mix(1.0, 0.3 + 0.7 * smoothstep(0.35, 0.75, f), uFowOn); vK = aK;
  gl_PointSize = min(uSize * aS * uPR * 260.0 / -mv.z, 14.0 * uPR); }`, _p = `uniform vec3 uColA; uniform vec3 uColB; uniform float uAmt; varying float vK; varying float vF;
void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.3, d) * uAmt * vF;
  if (a < 0.01) discard; gl_FragColor = vec4(mix(uColA, uColB, vK), a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
class Gp {
  constructor(e, a = 1) {
    y(this, "group", new Go());
    y(this, "list");
    this.map = e, this.list = [
      this.make(Math.round(1500 * a), 0.55, "#ffffff", "#e8eef6", 2.2, 0.4, 30),
      // neve
      this.make(Math.round(220 * a), 0.85, "#d9772f", "#b8452a", 0.9, 1.4, 11),
      // folhas
      this.make(Math.round(110 * a), 0.62, "#f49ac0", "#e2709c", 0.6, 1.1, 6)
      // pétalas (bem rosadas, para não parecer neve)
    ];
  }
  make(e, a, o, s, i, r, n) {
    e = Math.max(1, e);
    const l = new Float32Array(e * 3), c = new Float32Array(e), d = new Float32Array(e), h = new Float32Array(e);
    for (let p = 0; p < e; p++)
      l[p * 3] = (Math.random() - 0.5) * 90, l[p * 3 + 1] = -999, l[p * 3 + 2] = (Math.random() - 0.5) * 90, c[p] = Math.random(), d[p] = Math.random() * 100, h[p] = 0.7 + Math.random() * 0.6;
    const f = new Qa();
    f.setAttribute("position", new ga(l, 3).setUsage(qt)), f.setAttribute("aK", new ga(c, 1)), f.setAttribute("aS", new ga(h, 1));
    const m = new Fn({ transparent: !0, depthWrite: !1, uniforms: { uFow: at.uFow, uFowOn: at.uFowOn, uWorld: at.uWorld, uPR: { value: 1 }, uSize: { value: a }, uColA: { value: na(o) }, uColB: { value: na(s) }, uAmt: { value: 0 } }, vertexShader: jp, fragmentShader: _p }), g = new vc(f, m);
    return g.frustumCulled = !1, g.renderOrder = 4, g.visible = !1, this.group.add(g), { p: g, pos: l, seed: d, n: e, use: e, fall: i, sway: r, m, hMax: n };
  }
  /** quantidade de partículas (qualidade gráfica) */
  setScale(e) {
    for (const a of this.list)
      a.use = Math.max(1, Math.round(a.n * e)), a.p.geometry.setDrawRange(0, a.use);
  }
  setPixelRatio(e) {
    for (const a of this.list) a.m.uniforms.uPR.value = e;
  }
  update(e, a, o, s, i) {
    this.list.forEach((r, n) => {
      if (r.m.uniforms.uAmt.value = o[n], o[n] < 0.01) {
        r.p.visible = !1;
        return;
      }
      r.p.visible = !0;
      for (let l = 0; l < r.use; l++) {
        const c = r.seed[l];
        let d = r.pos[l * 3], h = r.pos[l * 3 + 1], f = r.pos[l * 3 + 2];
        h -= r.fall * e * (0.7 + c % 1 * 0.6), d += (Math.sin(a + c) * r.sway + 0.4) * e, f += Math.cos(a * 0.8 + c) * r.sway * 0.5 * e;
        const m = d - s, g = f - i;
        m > 45 && (d -= 90), m < -45 && (d += 90), g > 45 && (f -= 90), g < -45 && (f += 90);
        const p = Ce(this.map, d, f);
        (h < p || h > p + r.hMax + 4) && (h = p + r.hMax * (0.45 + Math.random() * 0.55)), r.pos[l * 3] = d, r.pos[l * 3 + 1] = h, r.pos[l * 3 + 2] = f;
      }
      r.p.geometry.attributes.position.needsUpdate = !0;
    });
  }
}
const Hp = 0.5, es = [
  { key: "high", pr: 2, shadow: 2048, trees: 1, tufts: 1, weather: 1 },
  { key: "medium", pr: 1.5, shadow: 1024, trees: 0.75, tufts: 0.5, weather: 0.55 },
  { key: "low", pr: 1, shadow: 0, trees: 0.55, tufts: 0, weather: 0.25 }
], Up = { move: "#9dffc4", attack: "#ff7a5c", work: "#ffd166" };
class bd {
  constructor(e, a, o) {
    y(this, "renderer");
    y(this, "scene", new Wh());
    y(this, "camera");
    y(this, "sun");
    y(this, "hemi");
    y(this, "sky");
    y(this, "skyMat");
    y(this, "nature");
    y(this, "units", new $m());
    y(this, "buildings", new Ep());
    y(this, "flames", new Pp());
    y(this, "particles");
    y(this, "projectiles", new qp());
    y(this, "weather");
    y(this, "seasons");
    /** a água dos rios e do lago (D47: no Nilo, ela sobe na cheia) */
    y(this, "water");
    y(this, "fowTex");
    y(this, "fowData");
    y(this, "fogOn", !0);
    y(this, "ghost");
    y(this, "foot");
    y(this, "ghostKey", "");
    y(this, "pings", []);
    y(this, "pingI", 0);
    y(this, "rally");
    y(this, "rallyFlag");
    y(this, "shadowExt", 0);
    y(this, "lastFogTick", -1);
    y(this, "q", 0);
    y(this, "metalOn", !1);
    y(this, "silverOn", !1);
    // prévia do muro desenhado (D35): uma malha por desenho de bloco (a paliçada e a muralha de tufo mudam com os vizinhos);
    // a estrada (M3) tem as suas camadas (acompanham o chão)
    y(this, "wallGhosts", /* @__PURE__ */ new Map());
    y(this, "ghostMat", null);
    y(this, "ghostMatX", null);
    y(this, "roadGhost", null);
    y(this, "roadGhostX", null);
    this.world = a, this.me = o;
    const s = a.map, i = s.size;
    this.renderer = e, this.scene.fog = new Dh(13624043, 130, 360), this.fowData = new Uint8Array(new ArrayBuffer(i * i)), this.fowTex = new Lh(this.fowData, i, i, jh, _h), this.fowTex.magFilter = this.fowTex.minFilter = Gh, this.fowTex.needsUpdate = !0, at.uFow.value = this.fowTex, at.uWorld.value = i, this.skyMat = new Fn({
      side: Hh,
      depthWrite: !1,
      fog: !1,
      uniforms: { uTop: { value: na("#78ade0") }, uHor: { value: na("#d3e6ef") } },
      vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; varying vec3 vD; void main(){ float t = pow(clamp(vD.y, 0.0, 1.0), 0.55); gl_FragColor = vec4(mix(uHor, uTop, t), 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
    }), this.sky = new Na(new Hi(600, 24, 12), this.skyMat), this.sky.renderOrder = -10, this.scene.add(this.sky), this.hemi = new Uh(13625087, 7043658, 1), this.scene.add(this.hemi), this.sun = new Vh(16773852, 2.7), this.sun.castShadow = !0, this.sun.shadow.bias = -4e-4, this.sun.shadow.normalBias = 0.04, this.scene.add(this.sun, this.sun.target), this.water = sm(s), this.scene.add(om(s), this.water), this.nature = cm(s, a.players[o]?.civ === "egito"), this.scene.add(this.nature.group);
    for (const c of this.nature.metal) c.visible = a.players[o].era >= 2;
    for (const c of this.nature.silver) c.visible = a.players[o].era >= Ve;
    this.syncNature(), this.scene.add(this.buildings.group, this.flames.mesh, this.projectiles.group, this.units.group), this.particles = new wp({ uFow: at.uFow, uFowOn: at.uFowOn, uWorld: at.uWorld }, 600), this.scene.add(this.particles.points), this.projectiles.impacto = (c, d, h, f) => {
      f === "boulder" && this.seen(c, h) && this.particles.puff(c, d - 0.2, h, !1);
    }, this.weather = new Gp(s), this.scene.add(this.weather.group), this.seasons = new Lp(a.season, s.tipo === "nilo"), this.ghost = new Na(new Qa(), new ws({ vertexColors: !0, transparent: !0, opacity: 0.62, depthWrite: !1, flatShading: !0 })), this.ghost.visible = !1, this.ghost.renderOrder = 7, this.foot = new Na(new br(1, 1).rotateX(-Math.PI / 2), new Ro({ color: 7331978, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, toneMapped: !1 })), this.foot.visible = !1, this.foot.renderOrder = 6, this.scene.add(this.ghost, this.foot);
    const r = new gc(0.3, 0.55, 28).rotateX(-Math.PI / 2);
    for (let c = 0; c < 4; c++) {
      const d = new Na(r, new Ro({ color: 16777215, transparent: !0, opacity: 0, depthWrite: !1, toneMapped: !1 }));
      d.renderOrder = 6, d.visible = !1, this.scene.add(d), this.pings.push({ m: d, t: 0 });
    }
    this.rally = new Go(), this.rally.add(new Na(new Ca(0.04, 0.04, 1.6, 5).translate(0, 0.8, 0), new ws({ color: 7229239 }))), this.rallyFlag = new Na(new Dt(0.5, 0.34, 0.03).translate(0.27, 1.38, 0), new Ro({ color: 16777215, toneMapped: !1 })), this.rally.add(this.rallyFlag), this.rally.visible = !1, this.scene.add(this.rally);
    const n = a.players[o].start, l = i / 2;
    this.camera = new Bp(s, n.x + (l - n.x) * 0.06, n.z + (l - n.z) * 0.06, Math.atan2(n.x - l, n.z - l)), this.updateFog(!0);
  }
  /** um só renderizador para todas as partidas (o iPhone limita quantos contextos WebGL existem) */
  static makeRenderer(e) {
    const a = new Kh({ canvas: e, antialias: !0, powerPreference: "high-performance" });
    return a.outputColorSpace = fc, a.toneMapping = Xh, a.toneMappingExposure = 1.08, a.shadowMap.enabled = !0, a.shadowMap.type = Yh, a;
  }
  /** árvores cortadas, pedras acabadas e frutos (ao carregar um jogo salvo) */
  syncNature() {
    const e = this.world;
    for (const a of e.map.res) {
      const o = a.z * e.size + a.x;
      e.resKind[o] === 0 ? this.nature.removeRes(o) : e.resKind[o] === Nt && e.resAmt[o] <= 0 && this.nature.setBerries(o, !1);
    }
  }
  setQuality(e) {
    this.q = e;
    const a = es[e], o = Math.min(window.devicePixelRatio || 1, a.pr);
    this.renderer.setPixelRatio(o), this.sun.castShadow = a.shadow > 0, a.shadow > 0 && this.sun.shadow.mapSize.x !== a.shadow && (this.sun.shadow.mapSize.set(a.shadow, a.shadow), this.sun.shadow.map?.dispose(), this.sun.shadow.map = null), this.nature.setDensity(a.trees, a.tufts), this.particles.mat.uniforms.uPR.value = o, this.weather.setPixelRatio(o), this.weather.setScale(a.weather);
  }
  get quality() {
    return this.q;
  }
  resize(e, a) {
    this.renderer.setSize(e, a, !1), this.camera.setAspect(e, a);
  }
  setFog(e) {
    this.fogOn = e, at.uFowOn.value = e ? 1 : 0;
  }
  seen(e, a) {
    if (!this.fogOn) return !0;
    const o = this.world.size, s = Math.floor(e), i = Math.floor(a);
    return s >= 0 && i >= 0 && s < o && i < o && this.world.vis[this.me][i * o + s] === 1;
  }
  /** acontecimentos da simulação que mudam a cena */
  consume(e) {
    const a = this.world, o = a.map;
    for (const s of e) switch (s.t) {
      case "tree":
        this.nature.removeTree(s.k);
        break;
      case "res": {
        const i = s.k;
        a.resKind[i] === 0 ? this.nature.removeRes(i) : a.resKind[i] === Nt && this.nature.setBerries(i, a.resAmt[i] > 0);
        break;
      }
      case "death":
        if (s.kind < ve) {
          const i = s.x / 256, r = s.z / 256;
          this.seen(i, r) && this.particles.puff(i, Ce(o, i, r), r, !1);
        }
        break;
      case "built":
      case "gone": {
        const i = a.x[s.e] / 256, r = a.z[s.e] / 256;
        this.seen(i, r) && this.particles.puff(i, Ce(o, i, r), r, !0);
        break;
      }
      case "proj": {
        const i = s.x0 / 256, r = s.z0 / 256, n = s.x1 / 256, l = s.z1 / 256;
        (this.seen(i, r) || this.seen(n, l)) && this.projectiles.add(a, i, r, n, l, s.ticks, s.kind, s.gap / 256, s.tk, s.te, s.h, s.de);
        break;
      }
      case "age":
        if (s.player === this.me && s.era >= 2) for (const i of this.nature.metal) i.visible = !0;
        if (s.player === this.me && s.era >= Ve) for (const i of this.nature.silver) i.visible = !0;
        break;
    }
  }
  /** prévia do muro (ou da estrada): um bloco por tile, na ordem do desenho. Verde onde dá para construir, vermelho onde não dá;
   *  os blocos depois de `drawn` (a linha reta até o cursor, ainda não posta) ficam mais claros. key: o que se desenha
   *  (sem ela, o muro da era: paliçada, muralha de pedra ou de tufo) */
  setWallGhost(e, a = [], o = e?.length ?? 0, s) {
    for (const p of this.wallGhosts.values()) p.count = 0;
    this.roadGhost?.begin(), this.roadGhostX?.begin();
    const i = this.world, r = i.size, n = i.players[this.me].era, l = new vt(), c = new Set(e ?? []), d = s ?? i.muroDaEra(n) ?? "palisade", h = (p) => l.set(a[p] ? p < o ? "#c6ffd4" : "#f4fff6" : "#ff8f80");
    if (e?.length && d === "road") {
      this.roadGhost || (this.roadGhost = new kn(xn(i.map.hstep, { transparent: !0, opacity: 0.66, depthWrite: !1 }, { NO_SNOW: "" }), ba * 2, !0, 7), this.roadGhostX = new kn(xn(i.map.hstep, { transparent: !0, opacity: 0.55, depthWrite: !1, depthTest: !1 }, { NO_SNOW: "" }), ba * 2, !0, 8), this.scene.add(this.roadGhost.group, this.roadGhostX.group));
      for (let p = 0; p < e.length; p++) {
        const v = e[p], M = v % r, k = Math.floor(v / r);
        (a[p] ? this.roadGhost : this.roadGhostX).add(i.map, M, k, pd(i, M, k, c), 1, h(p));
      }
    }
    if (this.roadGhost?.end(), this.roadGhostX?.end(), !e?.length || d === "road") return;
    this.ghostMat ?? (this.ghostMat = new ws({ vertexColors: !0, transparent: !0, opacity: 0.62, depthWrite: !1, flatShading: !0 })), this.ghostMatX ?? (this.ghostMatX = new ws({ vertexColors: !0, transparent: !0, opacity: 0.55, depthWrite: !1, depthTest: !1, flatShading: !0 }));
    const f = (p) => {
      const v = i.bAt[p] - 1;
      return v >= 0 && i.isBuilding(v) && i.owner[v] === this.me && i.bdef(v).wall;
    }, m = (p) => {
      const v = i.bAt[p] - 1;
      return f(p) && i.bdef(v).key !== "palisade";
    }, g = i.players[this.me]?.civ ?? "roma";
    for (let p = 0; p < e.length; p++) {
      const v = e[p], M = v % r, k = Math.floor(v / r), x = M + 0.5, A = k + 0.5;
      let C = -1;
      if (d === "palisade" || d === "tufa") {
        C = 0;
        const P = (R, N, O) => {
          if (R < 0 || N < 0 || R >= r || N >= r) return;
          const L = N * r + R;
          (c.has(L) || f(L)) && (C |= O), !c.has(L) && m(L) && (C |= O << 4);
        };
        P(M + 1, k, 1), P(M - 1, k, 2), P(M, k + 1, 4), P(M, k - 1, 8), d === "tufa" && (C &= 15);
      }
      const z = (d === "palisade" || d === "tufa" ? d + "/" + C : ar(d, n, g)) + (a[p] ? "" : "/x");
      let T = this.wallGhosts.get(z);
      T || (T = new et(d === "tufa" ? lp(C) : or(d, n, C, g), a[p] ? this.ghostMat : this.ghostMatX, ba * 2), T.renderOrder = a[p] ? 7 : 8, T.frustumCulled = !1, T.count = 0, this.wallGhosts.set(z, T), this.scene.add(T)), !(T.count >= ba * 2) && (T.setMatrixAt(T.count, new bt().makeTranslation(x, Ce(i.map, x, A), A)), T.setColorAt(T.count, h(p)), T.count++);
    }
    for (const p of this.wallGhosts.values())
      p.instanceMatrix.needsUpdate = !0, p.instanceColor && (p.instanceColor.needsUpdate = !0);
  }
  /** prévia da construção: canto (tx, tz), verde se dá para construir */
  setGhost(e, a = 0, o = 0, s = !0) {
    if (!e) {
      this.ghost.visible = this.foot.visible = !1;
      return;
    }
    const i = he[Fe[e]], r = this.world.players[this.me].era, n = this.world.players[this.me].civ, l = ar(e, r, n);
    l !== this.ghostKey && (this.ghost.geometry = or(e, r, -1, n), this.ghostKey = l);
    const c = a + i.size / 2, d = o + i.size / 2, h = Ce(this.world.map, c, d);
    this.ghost.position.set(c, h, d), this.ghost.visible = !0, this.ghost.material.color.set(s ? "#d8ffe2" : "#ff8f80"), this.foot.position.set(c, h + 0.12, d), this.foot.scale.set(i.size, 1, i.size), this.foot.visible = !0, this.foot.material.color.set(s ? "#6fe08a" : "#e0533c");
  }
  ping(e, a, o) {
    const s = this.pings[this.pingI++ % this.pings.length];
    s.t = 0.7, s.m.position.set(e, Ce(this.world.map, e, a) + 0.08, a), s.m.material.color.set(Up[o]), s.m.visible = !0;
  }
  render(e, a, o, s) {
    const i = this.world, r = this.camera;
    at.uTime.value = s, r.update(e), this.seasons.update(e, i.season, { sun: this.sun, hemi: this.hemi, sky: this.skyMat, fog: this.scene.fog });
    const n = i.map.tipo === "nilo" && i.season === 3 ? Hp : 0;
    this.water.position.y += (n - this.water.position.y) * (1 - Math.exp(-e * 0.25)), at.uCheia.value = this.water.position.y;
    const l = 2.25, c = this.seasons.elev;
    this.sun.position.set(r.x + Math.cos(l) * Math.cos(c) * 120, Math.sin(c) * 120, r.z + Math.sin(l) * Math.cos(c) * 120), this.sun.target.position.set(r.x, 0, r.z), this.sun.target.updateMatrixWorld();
    const d = Math.round(Math.min(90, Math.max(28, r.dist * 0.95)) / 4) * 4;
    if (d !== this.shadowExt) {
      this.shadowExt = d;
      const g = this.sun.shadow.camera;
      g.left = -d, g.right = d, g.top = d, g.bottom = -d, g.near = 1, g.far = 300, g.updateProjectionMatrix();
    }
    this.sky.position.copy(r.cam.position), this.updateFog();
    const h = i.players[this.me].era >= 2, f = i.players[this.me].era >= Ve;
    if (h !== this.metalOn) {
      this.metalOn = h;
      for (const g of this.nature.metal) g.visible = h;
    }
    if (f !== this.silverOn) {
      this.silverOn = f;
      for (const g of this.nature.silver) g.visible = f;
    }
    this.buildings.update(i, this.me, this.fogOn, s), this.units.update(i, a, e, o, this.me, this.fogOn, s, r.cam.quaternion), this.flames.update(this.buildings.fires, s), this.particles.smoke(e, this.buildings.smokes), this.particles.update(e), this.projectiles.update(e), this.weather.update(e, s, this.seasons.w, r.x, r.z);
    for (const g of this.pings) if (g.t > 0) {
      g.t -= e;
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
      this.rally.position.set(g, Ce(i.map, g, p), p), this.rally.visible = !0, this.rallyFlag.rotation.y = Math.sin(s * 1.4) * 0.2, this.rallyFlag.material.color.set(i.players[this.me].color);
    } else this.rally.visible = !1;
    this.renderer.render(this.scene, r.cam);
  }
  updateFog(e = !1) {
    const a = this.world;
    if (!e && a.tick === this.lastFogTick) return;
    this.lastFogTick = a.tick;
    const o = a.vis[this.me], s = a.explored[this.me], i = this.fowData;
    for (let r = 0; r < i.length; r++) i[r] = o[r] ? 255 : s[r] ? 128 : 0;
    this.fowTex.needsUpdate = !0;
  }
  /** libera a memória da placa de vídeo ao sair da partida */
  dispose() {
    this.scene.traverse((e) => {
      const a = e;
      a.geometry && a.geometry.dispose();
      const o = a.material;
      Array.isArray(o) ? o.forEach((s) => s.dispose()) : o?.dispose();
    }), this.fowTex.dispose(), this.sun.shadow.map?.dispose(), this.renderer.renderLists.dispose();
  }
}
const t0 = {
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
  "menu.tagline": "From the Stone Age to Rome and Egypt",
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
  "unit.hoplite.d": "Phalanx soldier with a long spear and a big round shield. Beats cavalry. Weak against slingers.",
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
  "menu.saved.nilo": " · Nile Valley"
}, Vp = {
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
  "menu.tagline": "Da Idade da Pedra a Roma e ao Egito",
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
  "unit.hoplite.d": "Soldado da falange, com lança comprida e escudo redondo grande. Vence a cavalaria. Fraco contra fundeiros.",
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
  "menu.saved.nilo": " · Vale do Nilo"
}, vd = { en: t0, pt: Vp }, yd = "origines_lang";
let Ho = "en";
try {
  const t = localStorage.getItem(yd);
  (t === "pt" || t === "en") && (Ho = t);
} catch {
}
const Bi = [], _t = () => Ho;
function Bl(t) {
  Ho = t;
  try {
    localStorage.setItem(yd, t);
  } catch {
  }
  document.documentElement.lang = t === "pt" ? "pt-BR" : "en", Bi.forEach((e) => e());
}
const xd = (t) => (Bi.push(t), () => {
  const e = Bi.indexOf(t);
  e >= 0 && Bi.splice(e, 1);
});
function b(t, e = {}) {
  let a = vd[Ho][t] ?? t0[t] ?? t;
  for (const o in e) a = a.split(`{${o}}`).join(String(e[o]));
  return a;
}
function Qe(t, e, a = {}) {
  return Fa(t, e, void 0, a);
}
function Fa(t, e, a, o = {}) {
  const s = (i) => i in vd[Ho] || i in t0;
  for (const i of [e === "egito" && a === "nilo" ? t + ".eg.nilo" : "", e === "egito" ? t + ".eg" : "", a === "nilo" ? t + ".nilo" : ""]) if (i && s(i)) return b(i, o);
  return b(t, o);
}
const Ke = (t) => Math.floor(t).toLocaleString(Ho === "pt" ? "pt-BR" : "en-US");
typeof document < "u" && (document.documentElement.lang = Ho === "pt" ? "pt-BR" : "en");
const Wp = (t, e = "currentColor") => `<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${t}</svg>`, Ks = {
  food: '<path d="M12 21V8"/><path d="M12 8c-2.5 0-4-1.8-4-4 2.5 0 4 1.8 4 4zM12 8c2.5 0 4-1.8 4-4-2.5 0-4 1.8-4 4zM12 13c-2.5 0-4-1.8-4-4 2.5 0 4 1.8 4 4zM12 13c2.5 0 4-1.8 4-4-2.5 0-4 1.8-4 4zM12 18c-2.5 0-4-1.8-4-4 2.5 0 4 1.8 4 4zM12 18c2.5 0 4-1.8 4-4-2.5 0-4 1.8-4 4z"/>',
  wood: '<ellipse cx="7" cy="12" rx="3" ry="5"/><path d="M7 7h11c1.7 0 3 2.2 3 5s-1.3 5-3 5H7"/><circle cx="7" cy="12" r="1.2"/>',
  stone: '<path d="M4 17l3-8 5-3 6 2 2 7-4 3H8z"/><path d="M7 9l4 3 7-4M11 12l1 8"/>',
  metal: '<path d="M3 16l3-7h12l3 7z"/><path d="M6 9l2 7M18 9l-2 7"/>',
  coins: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/>',
  ouro: '<ellipse cx="12" cy="12.5" rx="8.5" ry="5.5"/><ellipse cx="12" cy="12.5" rx="4.5" ry="2.4"/><path d="M6 8.5l1.5-2M18 8.5l-1.5-2"/>',
  // D46: o ouro do Egito (um anel, o deben)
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
  testudo: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M9 6v12M15 6v12M3 12h18"/>',
  // escudos juntos
  // D43: o fim da partida (estatísticas e medalhas)
  coroa: '<path d="M3.5 18L2.5 7.5l5 4L12 4.5l4.5 7 5-4-1 10.5z"/><path d="M4 21h16"/>',
  bussola: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  medalha: '<path d="M8 3l4 6 4-6"/><circle cx="12" cy="15" r="6"/><path d="M12 12.5l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z"/>',
  grafico: '<path d="M4 4v16h16"/><path d="M7 15l4-4 3 3 5-6"/>'
}, Kp = { food: "#d4a334", wood: "#b07a48", stone: "#a3a9b0", metal: "#5bb39a", coins: "#d6a84a", ouro: "#e9c46a", cheia: "#7fb6d6", pop: "#ecf1ec" }, Xp = ["#8fd16a", "#f2c14e", "#e08a3c", "#a9d3f2"];
function pe(t, e) {
  const a = Ks[t] ?? Ks.animal;
  return !e && t.startsWith("season.") && (e = Xp[Number(t.slice(7))]), Wp(a, e ?? Kp[t] ?? "currentColor");
}
function Yp(t) {
  return Ks[t] ?? Ks.animal;
}
function Da(t) {
  return t in Ks ? pe(t, "currentColor") : pe(["deer", "boar", "wolf", "aurochs", "gazela", "crocodilo", "hipopotamo"].includes(t) ? "animal" : "villager", "currentColor");
}
const ro = (t) => t.replace(/[&<>"]/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[e]), si = (t) => H.find((e) => e.key === t), Fl = H.filter((t) => t.pop > 0 && t.cls !== "villager").map((t) => t.key), Jp = (t, e) => H.filter((a) => a.cls === t && (a.pop > 0 && Ao(a.key, e) || a.key === "barbarian" || a.key === "gaul")).map((a) => a.key), a0 = ["roma"];
function kd(t, e = a0) {
  const a = si(t);
  if (!a) return [];
  const o = [];
  for (const s of a.bonus ?? [])
    if (s.vs === "animal") o.push({ k: "animais", dmg: s.dmg });
    else for (const i of Jp(s.vs, e)) o.push({ k: i, dmg: s.dmg });
  return a.siege && o.push({ k: "construcoes" }), o;
}
function Md(t, e = a0) {
  const a = si(t);
  if (!a) return [];
  const o = [];
  for (const s of H) if (s.pop > 0 && Ao(s.key, e))
    for (const i of s.bonus ?? []) i.vs === a.cls && o.push({ k: s.key, dmg: i.dmg });
  return a.siege && o.push({ k: "todos" }), o;
}
function Zp(t) {
  const e = si(t)?.cls;
  return e === "ranged" ? "vs.far" : e === "scout" ? "vs.scout" : e === "cavalry" ? "vs.fast" : e === "infantry" ? "vs.foot" : null;
}
function Ad(t) {
  const e = si(t);
  if (!e || e.cls === "animal") return null;
  const a = e.muro ?? 100;
  return e.proj ? "vs.muroCima" : a >= 150 ? "vs.muroForte" : a <= 50 ? "vs.muroFraco" : null;
}
const cs = ["spearman", "horseman", "slinger", "swordsman"], Qp = [cs, cs, cs, ["hoplite", "eques", "slinger"], ["triarius", "eques", "velite", "hastatus"], ["auxiliar", "ala", "sagitario", "legionario"]], e1 = [cs, cs, cs, ["lanceiro", "medjay", "nubio", "machado"], ["assiut_lanca", "medjay", "assiut_arco", "guarda"], ["corredor", "carro", "arco_composto", "khopesh"]], t1 = (t, e = "roma") => {
  const a = e === "egito" ? e1 : Qp;
  return a[Math.min(t, a.length - 1)];
}, Dl = (t) => b(t === "animais" ? "vs.animals" : t === "construcoes" ? "vs.buildings" : t === "todos" ? "vs.anyone" : `unit.${t}`), a1 = (t) => t === "animais" ? pe("animal", "currentColor") : t === "construcoes" ? pe("house", "currentColor") : t === "todos" ? pe("army", "currentColor") : Da(t), sr = (t) => t.length ? t.map((e) => `<span class="vs-i" title="${ro(Dl(e.k))}">${a1(e.k)}<span>${ro(Dl(e.k))}</span></span>`).join("") : '<span class="vs-i vs-nada">—</span>';
function Ll(t, e = a0) {
  const a = kd(t, e), o = Md(t, e), s = Ad(t);
  return !a.length && !o.length && !s ? "" : `<div class="vs">${a.length ? `<div class="vs-l vs-win"><b>${b("vs.win")}</b>${sr(a)}</div>` : ""}${o.length ? `<div class="vs-l vs-lose"><b>${b("vs.lose")}</b>${sr(o)}</div>` : ""}${s ? `<div class="vs-l vs-muro"><b>${b("vs.muros")}</b><span class="vs-mt">${ro(b(s))}</span></div>` : ""}</div>`;
}
function o1(t, e = "roma", a = [e]) {
  const o = t1(t, e), s = [...o, o[0]].map((l, c) => (c ? `<span class="vs-seta">${b("vs.beats")} ›</span>` : "") + `<span class="vs-c">${Da(l)}<b>${ro(b(`unit.${l}`))}</b></span>`).join(""), i = Fl.filter((l) => Ao(l, [e])), r = Fl.filter((l) => !Ao(l, [e]) && Ao(l, a)), n = [...i, ...r, "barbarian", "gaul"].map((l) => {
    const c = si(l), d = c.pop > 0 && c.era > t && Ao(l, [e]), h = Zp(l), f = Ad(l), m = l === "barbarian" || l === "gaul", g = !m && !Ao(l, [e]), p = m ? b("vs.enemy") : g ? b(`vs.civ.${e === "egito" ? "roma" : "egito"}`) : d ? b("vs.from", { era: Qe(`era.${c.era}.in`, e) }) : "";
    return `<li class="vs-row${d ? " futura" : ""}"><div class="vs-who">${Da(l)}<b>${ro(b(`unit.${l}`))}</b>${p ? `<small>${ro(p)}</small>` : ""}${h ? `<em>${ro(b(h))}</em>` : ""}${f ? `<em class="vs-muro">${ro(b(f))}</em>` : ""}</div><div class="vs-l vs-win"><b>${b("vs.win")}</b>${sr(kd(l, a))}</div><div class="vs-l vs-lose"><b>${b("vs.lose")}</b>${sr(Md(l, a))}</div></li>`;
  }).join("");
  return `<p class="vs-intro">${b("vs.intro")}</p><div class="vs-ciclo" aria-label="${b("vs.cycle")}">${s}</div><ul class="vs-tab">${n}</ul>`;
}
const zd = "origines_dicas";
let $d = !1;
function s1() {
  if ($d) return !0;
  try {
    return localStorage.getItem(zd) === "1";
  } catch {
    return !0;
  }
}
function i1() {
  $d = !0;
  try {
    localStorage.setItem(zd, "1");
  } catch {
  }
}
const Ls = [
  { ic: "center", k: "tribo" },
  { ic: "villager", k: "ordens", dev: !0 },
  { ic: "house", k: "gente", dev: !0 },
  { ic: "food", k: "inverno" },
  { ic: "vs", k: "defesa" }
], r1 = (t, e, a) => {
  const o = Ls[t];
  return Fa(`dica.${o.k}${o.dev ? e ? ".touch" : ".mouse" : ""}`, void 0, a);
};
function n1(t, e, a) {
  const o = Ls[t], s = Ls.length, i = t === s - 1, r = b("dica.de", { n: t + 1, total: s });
  return `<div class="card panel dica-card" role="dialog" aria-modal="true" aria-labelledby="dica-titulo">
    <div class="dica-top"><span class="dica-ic">${pe(o.ic)}</span>
      <span class="dica-pontos" role="img" aria-label="${r}" title="${r}">${Ls.map((n, l) => `<i${l <= t ? ' class="on"' : ""}></i>`).join("")}</span></div>
    <h2 id="dica-titulo">${Fa(`dica.${o.k}.t`, void 0, a)}</h2>
    <p>${r1(t, e, a)}</p>
    <div class="dica-btns">${i ? "<span></span>" : `<button id="btn-dica-pular" class="link">${b("dica.pular")}</button>`}
      <button id="${i ? "btn-dica-jogar" : "btn-dica-proxima"}" class="primary">${b(i ? "dica.jogar" : "dica.proxima")}</button></div>
  </div>`;
}
const Ar = (t) => t === "logistica" ? "combate" : "logistica", l1 = (t) => t === "logistica" ? 1 : t === "combate" ? 2 : 0, c1 = (t) => t === 1 ? "logistica" : t === 2 ? "combate" : null, o0 = (t) => {
  const e = H.find((a) => a.key === t);
  return !!e && e.pop > 0 && e.cls !== "villager";
}, d1 = (t) => {
  const e = H[t];
  return !!e && e.pop > 0 && e.cls !== "villager";
}, Mn = (t) => {
  const e = he[Fe[t]];
  if (!e) return !1;
  const a = (e.trains ?? []).flat();
  return a.length > 0 && a.every(o0) && !(e.research ?? []).length;
};
function ds(t, e, a) {
  return e ? t.isBuilding(a) ? e === "logistica" : t.isUnit(a) ? d1(t.kind[a]) ? e === "combate" : e === "logistica" : !1 : !0;
}
const h1 = /* @__PURE__ */ new Set(["gather", "work", "food", "build", "wall", "road", "ageup", "rally", "research", "trade"]);
function Td(t, e, a) {
  if (!e) return a;
  switch (a.type) {
    case "ia":
      return null;
    // não é ordem de quem joga
    case "train":
      return e === "logistica" || o0(a.key) ? a : null;
    // treinar tropas: os dois
    case "cancel":
      return e === "logistica" || t.isBuilding(a.building) && Mn(t.bdef(a.building).key) ? a : null;
    default: {
      if (h1.has(a.type) && e !== "logistica") return null;
      if (!("ids" in a)) return e === "logistica" ? a : null;
      const o = a.ids.filter((s) => ds(t, e, s));
      return o.length ? { ...a, ids: o } : null;
    }
  }
}
const vo = [0, 0.2, 0.5, 0.85], jl = "origines_som", _l = { music: 1, sfx: 3, amb: 2, muted: !1 };
class u1 {
  constructor() {
    y(this, "ctx", null);
    y(this, "opts", { ..._l });
    y(this, "master");
    y(this, "duckG");
    y(this, "buses", {});
    y(this, "scene", "menu");
    y(this, "paused", !1);
    y(this, "hidden", !1);
    y(this, "onReady", []);
    y(this, "onChange", []);
    y(this, "voices", []);
    y(this, "maxVoices", 16);
    /** uma vez, na carga da página */
    y(this, "installed", !1);
    try {
      const e = JSON.parse(localStorage.getItem(jl) ?? "null");
      e && typeof e == "object" && (this.opts = { ..._l, ...e });
    } catch {
    }
  }
  install() {
    if (this.installed) return;
    this.installed = !0;
    const e = () => this.unlock();
    for (const a of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) addEventListener(a, e, { capture: !0, passive: !0 });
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
    const e = this.ctx;
    if (e.state !== "running" && e.state !== "closed" && !this.hidden) {
      e.resume().catch(() => {
      });
      try {
        const a = e.createBufferSource();
        a.buffer = e.createBuffer(1, 1, e.sampleRate), a.connect(e.destination), a.start(0);
      } catch {
      }
    }
  }
  /** roda f assim que o som estiver tocando: na hora, se já está; senão, quando o resume() terminar (o iPhone liga o som aos poucos) */
  whenRunning(e) {
    const a = this.ctx;
    if (a) {
      if (this.running) {
        e();
        return;
      }
      this.hidden || a.state === "closed" || a.resume().then(() => {
        this.running && e();
      }).catch(() => {
      });
    }
  }
  /** roda f quando o som existir (agora, se já existe) */
  ready(e) {
    this.ctx ? e() : this.onReady.push(e);
  }
  changed(e) {
    this.onChange.push(e);
  }
  out(e) {
    return this.ctx ? this.buses[e] : null;
  }
  get now() {
    return this.ctx?.currentTime ?? 0;
  }
  get running() {
    return !!this.ctx && this.ctx.state === "running" && !this.hidden;
  }
  // ── volumes ──
  setScene(e) {
    this.scene = e, this.paused = !1, this.apply();
  }
  setPaused(e) {
    this.paused = e, this.apply();
  }
  setOpts(e) {
    this.opts = { ...this.opts, ...e };
    try {
      localStorage.setItem(jl, JSON.stringify(this.opts));
    } catch {
    }
    this.apply();
    for (const a of this.onChange) a();
  }
  toggleMute() {
    this.setOpts({ muted: !this.opts.muted });
  }
  level(e) {
    const a = this.opts;
    if (a.muted) return 0;
    switch (e) {
      case "music":
        return this.scene === "menu" ? a.music ? Math.max(vo[2], vo[a.music]) : 0 : vo[a.music];
      case "amb":
        return this.scene === "game" ? vo[a.amb] * (this.paused ? 0.35 : 1) : 0;
      case "sfx":
        return vo[a.sfx];
      case "ui":
        return vo[a.sfx] * 0.8;
      case "alert":
        return a.sfx ? Math.max(0.5, vo[a.sfx]) : 0;
    }
  }
  apply(e = !1) {
    if (!this.ctx) return;
    const a = this.ctx.currentTime;
    for (const o of Object.keys(this.buses)) {
      const s = this.buses[o].gain;
      s.cancelScheduledValues(a), e ? s.setValueAtTime(this.level(o), a) : s.setTargetAtTime(this.level(o), a, o === "music" ? 0.8 : 0.15);
    }
  }
  /** a música abaixa um pouco quando toca um aviso e volta sozinha */
  duck(e = 0.55, a = 2.2) {
    if (!this.ctx) return;
    const o = this.duckG.gain, s = this.ctx.currentTime;
    o.cancelScheduledValues(s), o.setTargetAtTime(1 - e, s, 0.05), o.setTargetAtTime(1, s + a, 0.6);
  }
  setHidden(e) {
    this.hidden = e, this.ctx && (e ? this.ctx.suspend().catch(() => {
    }) : this.ctx.resume().catch(() => {
    }));
  }
  /** limite de sons ao mesmo tempo: só toca se houver vaga; ocupa a vaga por dur segundos */
  voice(e) {
    const a = this.now;
    return this.voices = this.voices.filter((o) => o > a), this.voices.length >= this.maxVoices ? !1 : (this.voices.push(a + e), !0);
  }
}
const ae = new u1(), ir = { 1: { vagas: 2, times: [0, 1] }, 2: { vagas: 4, times: [0, 0, 1, 1] }, 3: { vagas: 3, times: [0, 1, 2] }, 4: { vagas: 4, times: [0, 1, 2, 3] } }, An = ["ajuda", "atacar", "cuidado"], f1 = (t) => t.map((e, a) => e ? a : -1).filter((e) => e >= 0), Gl = { ajuda: "ajuda", atacar: "vs", cuidado: "cuidado" }, m1 = ["food", "wood", "stone", "metal", "coins"], p1 = ["I", "II", "III", "IV", "V", "VI"], xt = (t) => t.replace(/[&<>"]/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[e]), gr = class gr {
  constructor(e, a, o, s, i) {
    y(this, "root");
    y(this, "box");
    y(this, "minimap");
    y(this, "$", {});
    y(this, "cardMode", "main");
    y(this, "cardFor", "");
    y(this, "sigTop", "");
    y(this, "sigSel", "");
    y(this, "sigCard", "");
    y(this, "sigMode", "");
    y(this, "idleN", -1);
    y(this, "toasts", []);
    y(this, "btns", []);
    y(this, "progs", []);
    y(this, "mode", "normal");
    y(this, "placeOk", !0);
    y(this, "slow", 0);
    y(this, "hintHidden", !1);
    y(this, "muroN", -1);
    y(this, "muroDesenho", 0);
    // muro desenhado (D35): blocos que dá para construir (-1 = não é muro) e blocos desenhados
    y(this, "give", "food");
    // mercado: o que vai ser dado na troca
    // dica dos ícones: no celular os botões só têm ícone; tocar mostra nome, custo e para que serve, segurar só consulta
    y(this, "tipEl");
    y(this, "tipTimer", 0);
    y(this, "holdTimer", 0);
    y(this, "hoverTimer", 0);
    y(this, "tipHeld", !1);
    y(this, "placeKey", "");
    y(this, "tipUp", (e) => {
      clearTimeout(this.holdTimer), !(e.pointerType === "mouse" || this.tipEl.hidden) && (clearTimeout(this.tipTimer), this.tipTimer = window.setTimeout(() => this.hideTip(), this.tipHeld ? 4e3 : 2500));
    });
    // quem segurou para ler ganha mais tempo
    y(this, "offLang");
    // ── dicas da primeira partida (docs/15) ──
    y(this, "dica", -1);
    y(this, "dicaFim", null);
    // ── jogo com um amigo ──
    y(this, "amigoNome", null);
    y(this, "amigoFaixa", null);
    // ── papéis no jogo com um amigo (D31): o meu papel (null = comando tudo) e quem tem o outro ──
    y(this, "papel", null);
    y(this, "papelQuem", "");
    // ── partida online (M6): as tribos no alto (com o apelido de cada pessoa e os aliados), sinais e marcas ──
    y(this, "tribos", null);
    y(this, "sigTribos", "");
    y(this, "sinalTipo", null);
    y(this, "marcas", []);
    /** onde um ponto do mapa fica na tela: [x, y, visível] (posto pelo main, com a câmera) */
    y(this, "projetor", null);
    // ── taxa dos materiais (D38): quanto entra por minuto de jogo, na média dos últimos 2 minutos ──
    y(this, "amostras", []);
    /** M4: o Coliseu contando para vencer (de qualquer tribo): o tempo que falta, no alto. Muda a cada segundo, sozinho */
    y(this, "sigMar", "");
    // ── D42: dispensar ──
    y(this, "dispensarAte", 0);
    this.world = e, this.me = a, this.act = o, this.touch = s, this.selected = i, this.root = document.getElementById("hud"), this.box = document.createElement("div"), this.box.className = "box", document.body.appendChild(this.box), this.minimap = document.createElement("canvas"), this.minimap.id = "minimapa", this.tipEl = document.createElement("div"), this.tipEl.className = "tip panel", this.tipEl.id = "dica", this.tipEl.setAttribute("role", "tooltip"), this.tipEl.hidden = !0, document.body.appendChild(this.tipEl), this.bindTips(), this.build(), this.offLang = xd(() => this.build()), ae.changed(() => {
      const r = document.getElementById("btn-som");
      if (!r) return;
      const n = ae.opts.muted;
      r.innerHTML = pe(n ? "mute" : "sound"), r.title = b(n ? "snd.unmute" : "snd.mute"), r.setAttribute("aria-label", r.title), r.setAttribute("aria-pressed", String(n));
    });
  }
  dispose() {
    this.offLang(), this.root.innerHTML = "", this.box.remove(), this.hideTip(), this.tipEl.remove(), removeEventListener("pointerup", this.tipUp), removeEventListener("pointercancel", this.tipUp);
  }
  bindTips() {
    const e = (a) => a.target?.closest?.(gr.TIP_SEL) ?? null;
    this.root.addEventListener("pointerdown", (a) => {
      if (a.pointerType === "mouse") return;
      clearTimeout(this.holdTimer), this.tipHeld = !1;
      const o = e(a);
      o && (o.classList.contains("cb") && this.showTip(o), this.holdTimer = window.setTimeout(() => {
        this.tipHeld = !0, this.showTip(o);
      }, 550));
    }), this.root.addEventListener("pointerover", (a) => {
      if (a.pointerType !== "mouse") return;
      const o = e(a);
      o?.classList.contains("cb") && (clearTimeout(this.hoverTimer), this.hoverTimer = window.setTimeout(() => this.showTip(o), 250));
    }), this.root.addEventListener("pointerout", (a) => {
      if (a.pointerType !== "mouse") return;
      const o = e(a);
      o && o.contains(a.relatedTarget) || (clearTimeout(this.hoverTimer), this.hideTip());
    }), this.root.addEventListener("click", (a) => {
      this.tipHeld && (this.tipHeld = !1, a.stopPropagation(), a.preventDefault());
    }, !0), this.root.addEventListener("contextmenu", (a) => {
      e(a) && a.preventDefault();
    }), addEventListener("pointerup", this.tipUp), addEventListener("pointercancel", this.tipUp);
  }
  showTip(e) {
    let a = "";
    if (e.classList.contains("cb")) {
      const l = this.btns[Number(e.dataset.i)];
      if (!l) return;
      a = this.tipHtml(l);
    } else {
      const l = e.getAttribute("title") ?? e.getAttribute("aria-label");
      if (!l) return;
      a = `<div class="tip-h"><b>${xt(l)}</b></div>`;
    }
    const o = this.tipEl;
    clearTimeout(this.tipTimer), o.innerHTML = a, o.hidden = !1;
    const s = e.getBoundingClientRect(), i = o.offsetWidth, r = o.offsetHeight;
    let n = s.top - r - 8;
    n < 8 && (n = s.bottom + 8), o.style.left = `${Math.round(Math.max(8, Math.min(innerWidth - i - 8, s.left + s.width / 2 - i / 2)))}px`, o.style.top = `${Math.round(n)}px`;
  }
  hideTip() {
    clearTimeout(this.tipTimer), clearTimeout(this.hoverTimer), this.tipEl.hidden = !0;
  }
  tipHtml(e) {
    return `<div class="tip-h"><span class="tip-ic">${Da(e.ic)}</span><b>${xt(e.tip?.name ?? e.label)}</b>${e.cost ? this.costHtml(e.cost) : ""}</div>` + (e.tip?.desc ? `<p>${xt(e.tip.desc)}</p>` : "") + (e.vs ? Ll(e.vs, this.civs) : "") + (e.why ? `<p class="tip-why">${xt(e.why)}</p>` : "");
  }
  costHtml(e) {
    const a = this.world.players[this.me].res;
    return `<span class="cost">${To.filter((o) => e[o]).map((o) => `<span class="c${a[o] < e[o] * 100 ? " no" : ""}">${pe(this.icRes(o))}${e[o]}</span>`).join("")}</span>`;
  }
  // ── D46: a civilização de quem joga (e das outras tribos) nos nomes e nos ícones ──
  get civ() {
    return this.world.players[this.me]?.civ ?? "roma";
  }
  /** as civilizações da partida (para a ajuda de quem vence quem) */
  get civs() {
    return [...new Set(this.world.players.map((e) => e.civ))];
  }
  civDe(e) {
    return this.world.players[e]?.civ ?? "roma";
  }
  /** D47: o mapa da partida (no Vale do Nilo, a cheia no lugar do inverno) */
  get mapa() {
    return this.world.tipoMapa;
  }
  /** o ícone do recurso: as moedas de Roma, o ouro do Egito */
  icRes(e) {
    return e === "coins" && this.civ === "egito" ? "ouro" : e;
  }
  /** o nome do recurso (moedas ou ouro) */
  nomeRes(e) {
    return Qe(`res.${e}`, this.civ);
  }
  /** o botão de construir dá a versão desta era (D35: a paliçada vira muralha de pedra nos Metais; antes disso, a muralha não aparece) */
  trocada(e, a) {
    const o = he[Fe[e]];
    return o.next && he[Fe[o.next]].era <= a ? !0 : he.some((s) => s.next === e && s.era <= a && o.era > a);
  }
  bldDesc(e, a, o = this.civ) {
    const s = he[Fe[e]], i = s.troca ?? Co;
    return Fa(`bld.${e}.d`, Math.max(a, s.era) >= Ve ? o : "roma", this.mapa, { n: this.world.vagas(e, Math.max(a, s.era)), get: i.get, fair: i.fair });
  }
  /** a chave do que está sendo desenhado com o dedo: a estrada (M3) ou o muro desta era (D35) */
  chaveDesenho(e) {
    return this.placeKey && he[Fe[this.placeKey]]?.estrada ? this.placeKey : this.world.muroDaEra(e) ?? this.placeKey;
  }
  build() {
    const e = this.touch;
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
          <button id="btn-som" title="${b(ae.opts.muted ? "snd.unmute" : "snd.mute")}" aria-label="${b(ae.opts.muted ? "snd.unmute" : "snd.mute")}" aria-pressed="${ae.opts.muted}">${pe(ae.opts.muted ? "mute" : "sound")}</button>
          <button id="btn-quem-vence" title="${b("btn.vs")}" aria-label="${b("btn.vs")}">${pe("vs")}</button>
          <button id="btn-ajuda" title="${b("btn.help")}" aria-label="${b("btn.help")}">${pe("help")}</button>
          <button id="btn-menu" title="${b("btn.menu")}" aria-label="${b("btn.menu")}">${pe("menu")}<span class="btn-label">${b("btn.menu")}</span></button>
        </div>
      </header>
      <div class="middle">
        <p class="amigo-faixa panel" id="amigo-faixa" hidden></p>
        <div class="toasts" id="toasts" aria-live="polite"></div>
        <div class="modebar panel" id="modebar" hidden><span id="modebar-text"></span>
          <button id="btn-confirmar-obra" class="primary" hidden>${pe("check")}<span>${b("cmd.place")}</span></button>
          <button id="btn-desfazer-muro" hidden>${pe("undo")}<span>${b("cmd.undo")}</span></button>
          <button id="btn-cancelar-modo">${pe("cancel")}<span>${b("cmd.cancel")}</span></button></div>
        <p class="hint panel" id="hint"${this.hintHidden ? ' style="opacity:0"' : ""}>${b(e ? "hint.touch" : "hint.mouse")}</p>
      </div>
      <footer class="bottom">
        <section class="sel panel" id="sel" hidden></section>
        <section class="cmd panel" id="cmd" hidden></section>
        <div class="side">
          <div class="quick panel">
            <button id="btn-ocioso" title="${b("btn.idle")}">${pe("idle")}<span class="btn-label">${b("btn.idle")}</span><span class="badge" id="idle-n" hidden></span></button>
            <button id="btn-exercito" title="${b("btn.army")}">${pe("army")}<span class="btn-label">${b("btn.army")}</span></button>
            <button id="btn-aldeia" title="${b("btn.home")}">${pe("home")}<span class="btn-label">${b("btn.home")}</span></button>
            <button id="btn-sinal" title="${b("sinal.btn")}" hidden>${pe("sinal")}<span class="btn-label">${b("sinal.btn")}</span></button>
          </div>
          <div class="sinais panel" id="sinais" hidden>${An.map((o) => `<button data-sinal="${o}">${pe(Gl[o])}<span>${b(`sinal.${o}`)}</span></button>`).join("")}</div>
          <div class="mini panel" id="mini"></div>
        </div>
      </footer>
      <div class="marcas" id="marcas" aria-live="polite"></div>
      <div class="modal" id="ajuda" data-open="false"><div class="card panel">
        <h2>${b("help.title")}</h2><p class="goal">${b("help.goal")}</p>
        <button id="btn-dicas-rever" class="rever">${pe("help")}<span>${b("dica.rever")}</span></button>
        <ul>${["help.l1", "help.l6", "help.l7", "help.l2", "help.l3", "help.l4", "help.l11", "help.l9", "help.l8", "help.l10", "help.l12", "help.l13", "help.l14", e ? "help.l5.touch" : "help.l5.mouse"].map((o) => `<li>${Fa(o, this.civ, this.mapa)}</li>`).join("")}</ul>
        <p class="hint-copy">${b(e ? "hint.touch" : "hint.mouse")}</p>
        <div class="row-btns"><button id="btn-quem-vence-ajuda">${pe("vs")}<span>${b("btn.vs")}</span></button><button id="btn-fechar-ajuda" class="primary">${b("help.close")}</button></div></div></div>
      <div class="modal" id="vantagens" data-open="false"><div class="card panel vs-card">
        <h2>${pe("vs")}${b("btn.vs")}</h2><div id="vantagens-corpo"></div>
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
    }, a("btn-menu", () => this.act.menu()), a("btn-som", () => ae.toggleMute()), a("btn-ocioso", () => this.act.idle()), a("btn-exercito", () => this.act.army()), a("btn-aldeia", () => this.act.home()), a("btn-sinal", () => {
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
  abrirDicas(e) {
    this.hideTip(), this.$.ajuda.dataset.open = "false", this.$.vantagens.dataset.open = "false", this.dica = 0, this.dicaFim = e, this.desenharDica();
  }
  get dicasAbertas() {
    return this.dica >= 0;
  }
  desenharDica() {
    const e = this.$.dicas;
    if (e) {
      if (this.dica < 0) {
        e.dataset.open = "false", e.innerHTML = "";
        return;
      }
      e.innerHTML = n1(this.dica, this.touch, this.mapa), e.dataset.open = "true", this.touch || e.querySelector("button.primary")?.focus({ preventScroll: !0 });
    }
  }
  proximaDica() {
    this.dica < 0 || (this.dica < Ls.length - 1 ? (this.dica++, this.desenharDica()) : this.fecharDicas());
  }
  fecharDicas() {
    if (this.dica < 0) return;
    this.dica = -1, this.desenharDica(), i1();
    const e = this.dicaFim;
    this.dicaFim = null, e?.();
  }
  /** no alto da tela: com quem está jogando (null: sozinho) */
  setAmigo(e) {
    this.amigoNome = e;
    const a = this.$["amigo-chip"];
    if (!a) return;
    const o = e && this.papel ? b("amigo.chipPapel", { name: e, papel: b(`papel.${this.papel}`) }) : e ? b("amigo.chip", { name: e }) : "";
    a.hidden = !e, a.innerHTML = e ? `${pe("amigo")}<span>${xt(o)}</span>` : "";
  }
  setPapel(e, a) {
    this.papel = e, this.papelQuem = a;
    const o = document.getElementById("btn-ocioso"), s = document.getElementById("btn-exercito");
    o && (o.hidden = e === "combate"), s && (s.hidden = e === "logistica"), this.setAmigo(this.amigoNome), this.sigSel = "", this.refresh();
  }
  /** nomes: o apelido em cada vaga ('' = computador); null = jogo sem partida online */
  setTribos(e) {
    this.tribos = e, this.sigTribos = "";
    const a = this.$.tribos;
    if (!a) return;
    a.hidden = !e, e || (a.innerHTML = "");
    const o = !!e && this.world.players.some((i, r) => this.world.aliado(this.me, r)), s = document.getElementById("btn-sinal");
    s && (s.hidden = !o), o || (this.$.sinais.hidden = !0);
  }
  desenharTribos() {
    const e = this.tribos, a = this.$.tribos;
    if (!e || !a) return;
    const o = this.world, s = o.players.map((i) => `${i.ai ? 1 : 0}${i.defeated ? 1 : 0}`).join("") + _t();
    s !== this.sigTribos && (this.sigTribos = s, a.innerHTML = o.players.map((i, r) => {
      const n = r === this.me ? b("tribe.you") : e[r] ? i.ai ? b("online.computadorDe", { name: e[r] }) : e[r] : b("sala.computador"), l = o.aliado(this.me, r);
      return `<span class="trib${r === this.me ? " eu" : ""}${l ? " aliado" : ""}${i.defeated ? " fora" : ""}" style="--cor:${i.color}" title="${xt(n)}${l ? " · " + b("online.aliado") : ""}"><i></i>${xt(n)}${l ? pe("amigo") : ""}</span>`;
    }).join(""));
  }
  /** o modo sinal: qual sinal o próximo toque no mapa põe */
  setSinal(e) {
    this.sinalTipo = e;
  }
  /** a marca de um sinal no mapa (some depois de 6 s) */
  addMarca(e, a, o, s) {
    const i = document.createElement("div");
    i.className = `marca-sinal ${o}`, i.innerHTML = `${pe(Gl[o])}<span><b>${xt(s)}</b>${b(`sinal.${o}`)}</span>`, this.$.marcas.appendChild(i), this.marcas.push({ x: e, z: a, ate: performance.now() + 6e3, el: i }), this.marcas.length > 6 && this.marcas.shift().el.remove(), this.posicionarMarcas();
  }
  posicionarMarcas() {
    const e = performance.now();
    this.marcas = this.marcas.filter((a) => a.ate > e ? !0 : (a.el.remove(), !1));
    for (const a of this.marcas) {
      const o = this.projetor?.(a.x, a.z);
      o && (a.el.style.transform = `translate(${Math.round(o[0])}px, ${Math.round(o[1])}px)`, a.el.hidden = !o[2]);
    }
  }
  /** a faixa de aviso do jogo com amigo (pausado pelo anfitrião, esperando, sincronizando…); null some */
  setFaixa(e) {
    this.amigoFaixa = e;
    const a = this.$["amigo-faixa"];
    a && (a.hidden = !e, a.textContent = e ?? "");
  }
  openHelp() {
    this.$.ajuda.dataset.open = "true";
  }
  /** quem vence quem: a tabela com a era de agora (as tropas das próximas eras aparecem apagadas) */
  openVs() {
    this.hideTip(), this.$["vantagens-corpo"].innerHTML = o1(this.world.players[this.me].era, this.civ, this.civs), this.$.vantagens.dataset.open = "true";
  }
  hideHint() {
    this.hintHidden || (this.hintHidden = !0, this.$.hint.style.opacity = "0");
  }
  /** wall: 1 = escolhendo o começo da muralha, 2 = escolhendo o fim */
  /** muro: blocos que dá para construir (-1 = não é muro) e blocos desenhados */
  setMode(e, a = !0, o = -1, s = "", i = 0) {
    this.mode = e, this.placeOk = a, this.muroN = o, this.muroDesenho = i, this.placeKey = s, e !== "normal" && this.hideTip();
  }
  /** nome da construção na era (o Centro vira Salão do chefe, o campo de treino vira Quartel) */
  bldName(e, a, o = this.civ) {
    const s = o === "egito";
    for (let i = a; i >= 0; i--) {
      const r = s && i >= Ve ? `bld.${e}.e${i}.eg` : `bld.${e}.e${i}`, n = b(r);
      if (n !== r) return n;
    }
    return Qe(`bld.${e}`, s && Math.max(a, he[Fe[e]]?.era ?? 0) >= Ve ? "egito" : "roma");
  }
  resetCard() {
    this.cardMode = "main";
  }
  // ── avisos ──
  toast(e, a, o, s = "") {
    if (this.toasts.some((r) => r.text === e && r.t > 2.5)) return;
    const i = document.createElement("button");
    for (i.className = "toast panel", i.dataset.aviso = s || "info", i.innerHTML = `<span>${xt(e)}</span>${a !== void 0 ? `<span class="go">${b("msg.go")}</span>` : ""}`, i.onclick = () => {
      a !== void 0 && o !== void 0 && this.act.jump(a, o), i.remove(), this.toasts = this.toasts.filter((r) => r.el !== i);
    }, this.$.toasts.prepend(i), this.toasts.unshift({ el: i, t: 5, text: e }); this.toasts.length > 3; ) this.toasts.pop().el.remove();
  }
  tribe(e) {
    return this.tribos && e >= 0 && e < this.tribos.length && e !== this.me ? this.tribos[e] || b("sala.computador") : e === this.me ? b("tribe.you") : b(e === De ? "tribe.wild" : `tribe.${e === Ot ? 6 : e}`);
  }
  onEvents(e) {
    for (const a of e) {
      if (a.t === "age") {
        this.toast(a.player === this.me ? b("msg.ageMe", { era: Qe(`era.${a.era}.in`, this.civ) }) : b("msg.ageOther", { p: this.tribe(a.player), era: Qe(`era.${a.era}.in`, this.civDe(a.player)) }), void 0, void 0, "era");
        continue;
      }
      if (a.t !== "msg" || a.player !== this.me) continue;
      const [o, s] = a.key.split("."), i = a.x !== void 0 ? a.x / 256 : void 0, r = a.z !== void 0 ? a.z / 256 : void 0;
      if (o === "built") this.toast(b("msg.built", { b: this.bldName(s, this.world.players[this.me].era) }), i, r, "built");
      else if (o === "defeated") {
        const n = Number(s), l = this.tribos?.[n];
        this.toast(n === this.me ? b("msg.youDefeated") : l ? b("msg.defeatedDe", { p: l }) : b("msg.defeated", { p: this.tribos ? b(`tribe.${n}`) : this.tribe(n) }), void 0, void 0, "defeated");
      } else if (o === "maravilha" || o === "maravilhaCaiu") {
        const n = Number(s), l = n === this.me;
        this.toast(Qe(`msg.${o}${l ? ".meu" : ""}`, this.civDe(n), { p: this.tribe(n) }), i, r, o);
      } else if (o === "maravilhaFalta") {
        const [, n, l] = a.key.split("."), c = Number(n) === this.me;
        this.toast(Qe(`msg.maravilhaFalta${c ? ".meu" : ""}`, this.civDe(Number(n)), { p: this.tribe(Number(n)), n: l }), i, r, o);
      } else if (o === "tech") this.toast(b("msg.tech", { tech: b(`tech.${s}`) }), i, r, "tech");
      else if (o === "dispensadas") this.toast(b(s === "1" ? "msg.dispensada" : "msg.dispensadas", { n: s }), void 0, void 0, o);
      else if (o === "muroFalta" || o === "estradaFalta") this.toast(b(`msg.${o}`, { res: this.nomeRes(s).toLowerCase() }), i, r, o);
      else if (o === "censo") {
        const [, n, l] = a.key.split(".");
        this.toast(Qe("msg.censo", this.civ, { n: Ke(Number(n)), m: Ke(Number(l)) }), void 0, void 0, "censo");
      } else if (o === "festa") {
        const n = qi[Number(s)];
        n && this.toast(Qe("msg.festa", this.civ, { nome: b(`festa.${this.festaNome(Number(s))}`), ef: b(`festa.ef.${n.ef}`) }), void 0, void 0, "festa");
      } else this.toast(Fa(`msg.${o}`, this.civ, this.mapa, { n: this.world.players[this.me].era <= 1 ? 1 : 2 }), o === "underAttack" || o === "raidSoon" || o === "centerLost" || o === "centerDanger" || o === "campLoot" || o === "fuga" || o === "muroInimigo" ? i : void 0, r, o);
    }
  }
  /** D46: o nome da festa do mês (as do Egito têm os mesmos presentes das romanas) */
  festaNome(e) {
    return this.civ === "egito" ? ou[e] : qi[e].key;
  }
  // ── atualização ──
  update(e, a = !1) {
    for (const o of this.toasts) (o.t -= e) <= 0 && o.el.remove();
    this.toasts = this.toasts.filter((o) => o.t > 0);
    for (const o of this.progs) o.el.style.width = `${Math.round(Math.max(0, Math.min(1, o.f())) * 100)}%`;
    this.marcas.length && this.posicionarMarcas(), this.slow -= e, !(!a && this.slow > 0) && (this.slow = 0.15, this.renderTop(), this.renderMar(), this.renderMode(), this.renderSel(), this.renderCard(), this.renderIdle(), this.desenharTribos());
  }
  /** por minuto: comida (o que entra menos o que a tribo come), madeira, pedra e metal; null nos primeiros 10 s */
  taxas() {
    const e = this.world, a = e.obtido[this.me] ?? [0, 0, 0, 0, 0], o = e.comido[this.me] ?? 0, s = this.amostras[this.amostras.length - 1];
    s && (e.tick < s.t || a.some((d, h) => d < (s.o[h] ?? 0))) && (this.amostras = []);
    const i = this.amostras[this.amostras.length - 1];
    if (!i || e.tick - i.t >= Ui)
      for (this.amostras.push({ t: e.tick, o: a.slice(), c: o }); this.amostras.length > 2 && e.tick - this.amostras[1].t >= 2 * ot; ) this.amostras.shift();
    const r = this.amostras[0], n = this.amostras[this.amostras.length - 1], l = n.t - r.t;
    if (l < 10 * Ui) return null;
    const c = l / ot;
    return [0, 1, 2, 3, 4].map((d) => Math.round(((n.o[d] ?? 0) - (r.o[d] ?? 0) - (d === 0 ? n.c - r.c : 0)) / 100 / c));
  }
  renderTop() {
    const e = this.world, a = e.players[this.me], o = a.era, s = o >= Ve ? ["food", "wood", "stone", "metal", "coins"] : o >= 2 ? ["food", "wood", "stone", "metal"] : ["food", "wood", "stone"], i = e.pop(this.me), r = e.popCap(this.me), n = this.taxas(), l = e.festaDe(this.me) ? qi[e.month] : null, c = s.map((g) => Math.floor(a.res[g] / 100)).join(",") + `|${n?.join(",")}|${i}|${r}|${o}|${a.aging > 0}|${e.season}|${e.year}|${l?.key}|${_t()}`;
    if (c === this.sigTop) return;
    this.sigTop = c;
    const d = (g) => {
      if (!n) return "";
      const p = n[g];
      return `<small class="taxa${p < 0 ? " neg" : p === 0 ? " zero" : ""}">${p > 0 ? "+" : p < 0 ? "−" : ""}${Ke(Math.abs(p))}${b("taxa.min")}</small>`;
    }, h = (g, p) => n ? b(p === 0 ? "taxa.tip.food" : "taxa.tip", { res: this.nomeRes(g), n: Ke(a.res[g] / 100), v: `${n[p] > 0 ? "+" : n[p] < 0 ? "−" : ""}${Ke(Math.abs(n[p]))}` }) : this.nomeRes(g);
    this.$.res.innerHTML = s.map((g, p) => `<div class="r" title="${xt(h(g, p))}">${pe(this.icRes(g))}<span class="q"><span>${Ke(a.res[g] / 100)}</span>${d(p)}</span></div>`).join("") + `<div class="r${i >= r ? " full" : ""}" title="${b("pop.tip", { n: i, cap: r, max: this.world.limiteEra(o) })}">${pe("pop")}<span>${i}/${r}</span></div>`, this.$.era.innerHTML = `<span class="num">${p1[o]}</span><span class="name">${Qe(`era.${o}`, this.civ)}</span>${a.aging > 0 ? '<span class="era-prog"><i data-p="aging"></i></span>' : ""}`, this.$.era.title = Qe(`era.${o}`, this.civ);
    const f = l ? this.festaNome(e.month) : "", m = l ? `<span class="festa">${pe("festa", "#e9c46a")}<span>${xt(b(`festa.${f}`))}</span></span>` : "";
    this.$.cal.innerHTML = `${pe(this.mapa === "nilo" && e.season === 3 ? "cheia" : `season.${e.season}`)}<span class="name">${Fa(`season.${e.season}`, void 0, this.mapa)}</span><span class="yr">${b("cal.year", { y: e.year })}</span>${m}<span class="cal-prog"><i data-p="season"></i></span>`, this.$.cal.title = `${Fa(`season.${e.season}`, void 0, this.mapa)} · ${b("cal.year", { y: e.year })}` + (l ? ` · ${Qe("cal.festa", this.civ)}: ${b(`festa.${f}`)} (${b(`festa.${f}.d`)}). ${b(`festa.ef.${l.ef}`)}` : ""), this.$.cal.dataset.festa = l ? f : "", this.$.cal.dataset.season = String(e.season), this.bindProgs();
  }
  renderMar() {
    const e = this.world, a = this.$["mar-chip"];
    if (!a) return;
    const o = e.marAte.map((c, d) => ({ p: d, falta: c ? c - e.tick : 0 })).filter((c) => c.falta > 0).sort((c, d) => c.falta - d.falta)[0], s = o ? Math.ceil(o.falta / 10) : -1, i = o ? `${o.p}|${s}|${_t()}` : "";
    if (i === this.sigMar || (this.sigMar = i, a.hidden = !o, !o)) return;
    const r = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, n = o.p === this.me || e.aliado(o.p, this.me), l = this.civDe(o.p);
    a.innerHTML = `${pe(l === "egito" ? "piramide" : "coliseu", n ? "#e9c46a" : "#ef7b63")}<span class="name">${xt(Qe("mar.chip", l, { p: this.tribe(o.p) }))}</span><b>${r}</b>`, a.title = Qe(o.p === this.me ? "mar.chip.meu" : "mar.chip.outro", l, { p: this.tribe(o.p), t: r }), a.setAttribute("aria-label", a.title), a.classList.toggle("meu", n);
  }
  renderMode() {
    const e = this.world.players[this.me].era, a = this.mode === "place" && this.muroN >= 0, o = a && this.world.canAfford(this.me, this.world.custoDe(this.me, this.chaveDesenho(e))), s = `${this.mode}|${this.placeOk}|${this.muroN}|${this.muroDesenho}|${o}|${this.placeKey}|${e}|${_t()}`;
    if (s === this.sigMode) return;
    this.sigMode = s;
    const i = this.$.modebar;
    i.hidden = this.mode === "normal", this.root.dataset.mode = this.mode, i.classList.toggle("muro", a), this.$["btn-confirmar-obra"].hidden = !(this.mode === "place" && (this.touch || a)), this.$["btn-confirmar-obra"].setAttribute("aria-disabled", String(!this.placeOk)), this.$["btn-desfazer-muro"].hidden = !a, this.$["btn-desfazer-muro"].setAttribute("aria-disabled", String(!this.muroDesenho));
    const r = this.touch ? "touch" : "mouse";
    let n = this.mode === "place" ? this.placeOk ? b(`place.${r}`) : b("place.bad") : this.mode === "rally" ? b("rally.hint") : this.mode === "sinal" && this.sinalTipo ? b("sinal.toque", { sinal: b(`sinal.${this.sinalTipo}`) }) : "", l = this.mode === "place" && this.placeKey ? this.bldName(this.placeKey, e) : "";
    if (a) {
      const c = this.chaveDesenho(e), d = this.world.custoDe(this.me, c), [h, f] = Object.entries(d)[0], m = !!he[Fe[c]].estrada;
      l = this.bldName(c, e), this.world.canAfford(this.me, d) ? n = this.muroDesenho ? b("muro.blocos", { n: this.muroN, v: this.muroN * f, res: this.nomeRes(h).toLowerCase() }) + (this.muroN < this.muroDesenho ? " · " + b("muro.vermelhos") : "") : b(`place.${m ? "estrada" : "muro"}.${r}`) : n = b("muro.falta", { v: f, res: this.nomeRes(h).toLowerCase() }), this.muroDesenho && !this.touch && (n += " · " + b("place.muro.mouse2"));
    }
    this.$["modebar-text"].innerHTML = (l ? `<b class="mb-name">${xt(l)}</b> · ` : "") + xt(n) + (a && this.touch ? `<small class="mb-dica">${xt(b("place.muro.dica"))}</small>` : "");
  }
  renderIdle() {
    const e = this.world;
    let a = 0;
    for (let o = 0; o < e.top; o++) e.isUnit(o) && e.owner[o] === this.me && e.kind[o] === ge.villager && e.task[o] === 0 && e.state[o] !== Mt && a++;
    a !== this.idleN && (this.idleN = a, this.$["idle-n"].hidden = a === 0, this.$["idle-n"].textContent = String(a));
  }
  /** o que a pessoa está fazendo agora */
  doing(e) {
    const a = this.world, o = a.task[e], s = a.tgt[e];
    if (o === rt)
      return a.phase[e] === ai ? b("do.return", { n: Math.floor(a.carry[e] / 100), res: this.nomeRes(m1[a.carryRes[e]]).toLowerCase() }) : s < 0 ? b("do.move") : a.tgtTile[e] ? Qe(a.map.tree[s] ? "do.wood" : a.resKind[s] === Nt ? "do.berry" : a.resKind[s] === ka ? "do.stone" : a.resKind[s] === Lt ? "do.silver" : "do.metal", this.civ) : b(a.kind[s] === Ee ? "do.meat" : "do.farm");
    if (o === ft) {
      if (s >= 0 && a.aPagar[s] && a.isBuilding(s)) {
        const i = a.custoDe(a.owner[s], a.bdef(s).key);
        if (!a.canAfford(a.owner[s], i)) return b("do.waitRes", { res: this.nomeRes(Object.keys(i)[0]).toLowerCase() });
      }
      return b("do.build");
    }
    return b(o === tt ? s >= 0 && a.owner[s] === De ? "do.hunt" : "do.fight" : o === xs ? "do.amove" : o === No ? "do.flee" : a.state[e] === Mt ? "do.move" : a.foodMode[e] ? "do.forage" : "do.idle");
  }
  renderSel() {
    const e = this.world, a = [...this.selected].filter((r) => e.alive[r]);
    if (!a.length) {
      this.sigSel !== "none" && (this.sigSel = "none", this.$.sel.hidden = !0);
      return;
    }
    let o, s;
    if (a.length === 1) {
      const r = a[0], n = e.kind[r], l = e.owner[r], c = l === this.me;
      if (n >= ve) {
        const d = he[n - ve], h = e.players[l]?.era ?? 0, f = e.done[r] === 1, m = this.civDe(l), g = e.queue[r], p = d.key === "farm" && f ? this.farmer(r) : null;
        if (o = `b${r}|${e.hp[r]}|${f}|${g.join(",")}|${p}|${_t()}|${this.papel}`, o === this.sigSel) return;
        const v = c ? f ? "" : b("info.building") : this.tribe(l), M = this.bldDesc(d.key, h, m);
        s = this.head(Da(d.key === "coliseu" && m === "egito" ? "piramide" : d.key), this.bldName(d.key, h, m), v, c) + this.hp(e.hp[r], d.hp) + (!f && c ? `<div class="prog"><i data-p="build:${r}"></i></div>` : "") + `<div class="sel-desc">${M}</div>` + (p !== null ? `<div class="sel-line">${b("info.farmer", { who: b(p ? "info.yes" : "info.no") })}</div>` : "") + (c ? this.quemComanda(r, d.key) : "") + (g.length ? `<div class="queue" aria-label="${b("info.queue")}">${g.map((k, x) => {
          const A = k >= Gt ? Ga[k - Gt].key : H[k].key;
          return `<span class="qi" title="${b(k >= Gt ? `tech.${A}` : `unit.${A}`)}">${Da(A)}${x === 0 ? `<i class="qp" data-p="queue:${r}"></i>` : ""}</span>`;
        }).join("")}</div>` : "");
      } else if (n === Ee) {
        const d = Math.floor(e.work[r] / 100);
        if (o = `c${r}|${d}|${_t()}`, o === this.sigSel) return;
        s = this.head(pe("carcass", "currentColor"), b("unit.carcass"), b(`unit.${H[e.sub[r]]?.key ?? "deer"}`), !1) + `<div class="sel-desc">${b("unit.carcass.d", { food: d })}</div>`;
      } else {
        const d = H[n], h = c ? this.doing(r) : this.tribe(l), f = c ? this.quemComanda(r) : "";
        if (o = `u${r}|${e.hp[r]}|${h}|${_t()}|${this.papel}`, o === this.sigSel) return;
        s = this.head(Da(d.key), b(`unit.${d.key}`), h, c) + this.hp(e.hp[r], d.hp) + `<div class="sel-desc">${b(`unit.${d.key}.d`, { food: d.animal?.food ?? 0 })}</div>` + f + Ll(d.key, this.civs);
      }
    } else {
      const r = /* @__PURE__ */ new Map();
      for (const l of a) r.set(e.kind[l], (r.get(e.kind[l]) || 0) + 1);
      const n = [...r.entries()].sort((l, c) => l[0] - c[0]);
      if (o = "m" + n.map(([l, c]) => `${l}:${c}`).join(",") + _t(), o === this.sigSel) return;
      s = this.head(pe("pop", "currentColor"), b("sel.many", { n: a.length }), "", !0) + `<div class="sel-icons">${n.map(([l, c]) => `<button data-selecionar="${H[l]?.key ?? l}" title="${b(`unit.${H[l]?.key}`)}">${Da(H[l]?.key ?? "")}<span>${c}</span></button>`).join("")}</div>`;
    }
    this.sigSel = o, this.$.sel.hidden = !1, this.$.sel.innerHTML = s, this.$.sel.querySelectorAll("[data-selecionar]").forEach((r) => r.onclick = () => this.act.keepKind(ge[r.dataset.selecionar]));
    const i = this.$.sel.querySelector("#btn-limpar-selecao");
    i && (i.onclick = () => this.act.clear()), this.bindProgs();
  }
  head(e, a, o, s) {
    return `<div class="sel-head"><span class="sel-ic">${e}</span><div class="sel-name"><div class="sel-title">${xt(a)}</div>${o ? `<div class="sel-sub">${xt(o)}</div>` : ""}</div><button id="btn-limpar-selecao" class="x" title="${b("sel.clear")}" aria-label="${b("sel.clear")}">${pe("close")}</button></div>`;
  }
  /** com papel (D31): no que é do outro papel, quem comanda; no campo de treino, o Líder de Combate só treina tropas */
  quemComanda(e, a = "") {
    const o = this.papel;
    if (!o || ds(this.world, o, e)) return "";
    const s = b(`papel.${Ar(o)}`), i = xt(this.papelQuem || "?"), r = a && Mn(a) ? b("papel.soTreinar", { name: i, papel: s }) : b("papel.quem", { name: i, papel: s });
    return `<div class="sel-line papel-quem">${pe("amigo")}<span>${r}</span></div>`;
  }
  hp(e, a) {
    const o = Math.max(0, Math.min(1, e / a));
    return `<div class="hp" title="${b("info.hp")} ${Math.max(0, e)}/${a}"><i style="width:${Math.round(o * 100)}%" class="${o > 0.6 ? "ok" : o > 0.3 ? "mid" : "low"}"></i></div>`;
  }
  farmer(e) {
    const a = this.world;
    for (let o = 0; o < a.top; o++) if (a.isUnit(o) && a.task[o] === rt && a.tgt[o] === e && !a.tgtTile[o]) return !0;
    return !1;
  }
  /** dispensar as unidades escolhidas (o botão ou a tecla Delete): o primeiro aperto pergunta ("Confirmar"), o segundo, em
   *  até 3 s, dispensa. Assim ninguém manda embora uma tropa sem querer */
  dispensar() {
    const e = this.world;
    [...this.selected].filter((o) => e.alive[o] && e.isUnit(o) && e.owner[o] === this.me && ds(e, this.papel, o)).length && (this.dispensarAte > performance.now() ? (this.dispensarAte = 0, this.act.disband()) : this.dispensarAte = performance.now() + 3e3, this.refresh());
  }
  // ── cartão de comandos ──
  missing(e) {
    const a = this.world.players[this.me].res;
    return To.find((o) => a[o] < (e[o] ?? 0) * 100);
  }
  whyCost(e) {
    const a = this.missing(e);
    return a ? b("why.cost", { res: this.nomeRes(a).toLowerCase() }) : void 0;
  }
  buttons() {
    const e = this.world, a = this.me, o = e.players[a], s = [...this.selected].filter((M) => e.alive[M]), i = s.filter((M) => e.isUnit(M) && e.owner[M] === a && ds(e, this.papel, M)), r = i.filter((M) => e.kind[M] === ge.villager), n = this.papel === "combate", l = [];
    if (i.length) {
      if (this.cardMode === "build" && r.length) {
        l.push({ id: "btn-voltar-comandos", ic: "back", label: b("cmd.back"), act: () => {
          this.cardMode = "main", this.refresh();
        } });
        for (const x of he) if (x.buildable && x.era <= o.era + 1 && !this.trocada(x.key, o.era)) {
          const A = e.custoDe(a, x.key), C = x.era > o.era ? b("why.era", { era: Qe(`era.${x.era}.in`, this.civ) }) : this.whyCost(A), z = this.bldName(x.key, Math.max(o.era, x.era));
          l.push({ data: ["construir", x.key], ic: x.key === "coliseu" && this.civ === "egito" ? "piramide" : x.key, label: z, tip: { name: z, desc: this.bldDesc(x.key, o.era) }, cost: A, why: C, act: () => this.act.startPlace(x.key) });
        }
        return l;
      }
      if (r.length && l.push({ id: "btn-construir", ic: "build", label: b("cmd.build"), act: () => {
        this.cardMode = "build", this.refresh();
      } }), r.length) {
        const x = r.every((A) => e.foodMode[A] > 0);
        l.push({ id: "btn-buscar-comida", ic: "food", label: b("cmd.food"), tip: { name: b("cmd.food"), desc: x ? b("cmd.food.off") : Fa("cmd.food.d", void 0, this.mapa) }, pressed: x, act: () => this.act.food(!x) });
      }
      const M = i.filter((x) => H[e.kind[x]].testudo);
      if (M.length && this.act.testudo) {
        const x = M.every((A) => e.testudo[A]);
        l.push({ id: "btn-testudo", ic: "testudo", label: b("cmd.testudo"), tip: { name: b("cmd.testudo"), desc: b(x ? "cmd.testudo.off" : "cmd.testudo.d") }, pressed: x, act: () => this.act.testudo?.(!x) });
      }
      l.push({ id: "btn-parar", ic: "stop", label: b("cmd.stop"), act: () => this.act.stop() });
      const k = this.dispensarAte > performance.now();
      return l.push({ id: "btn-dispensar", ic: "dispensar", label: b(k ? "cmd.disband.ok" : "cmd.disband"), tip: { name: b("cmd.disband"), desc: b("cmd.disband.d") }, perigo: k, act: () => this.dispensar() }), l;
    }
    if (s.length !== 1 || !e.isBuilding(s[0]) || e.owner[s[0]] !== a) return l;
    const c = s[0], d = e.bdef(c), h = e.done[c] === 1, f = o.era;
    if (!h) return l;
    const m = Ln(d, f, o.civ), g = e.pop(a), p = e.popCap(a);
    let v = 0;
    for (let M = 0; M < e.top; M++) if (e.isBuilding(M) && e.owner[M] === a)
      for (const k of e.queue[M]) k < Gt && (v += H[k].pop);
    for (const M of m) {
      if (n && !o0(M)) continue;
      const k = H[ge[M]], x = e.queue[c], A = x.length >= 5 ? b("why.queue") : k.max && e.quantos(a, ge[M]) >= k.max ? b("why.max", { n: k.max }) : this.whyCost(k.cost) ?? (g + v + k.pop > p ? b(p >= this.world.limiteEra(f) ? "why.popEra" : "why.pop") : void 0);
      l.push({ data: ["treinar", M], ic: M, label: b(`unit.${M}`), tip: { name: b(`unit.${M}`), desc: b(`unit.${M}.d`) }, vs: M, cost: k.cost, why: A, badge: x.filter((C) => C === ge[M]).length, act: () => this.act.train(c, M) });
    }
    for (const M of n ? [] : d.research ?? []) {
      const k = Vi[M], x = Ga[k], A = e.queue[c];
      if (e.hasTech(a, M)) continue;
      const C = e.techQueued(a, k) ? b("why.techQueued") : x.needs && !e.hasTech(a, x.needs) ? b("why.needs", { tech: b(`tech.${x.needs}`) }) : A.length >= 5 ? b("why.queue") : this.whyCost(x.cost);
      l.push({ data: ["pesquisar", M], ic: M, label: `${b(`tech.${M}`)}: ${b(`tech.${M}.d`)}`, tip: { name: b(`tech.${M}`), desc: b(`tech.${M}.d`) }, cost: x.cost, why: C, act: () => this.act.research(c, M) });
    }
    if (d.market && !n) {
      const M = e.troca(c, a), k = e.feiraDe(a), x = Oo.filter((A) => A !== "coins" || f >= Ve);
      x.includes(this.give) || (this.give = x[0]);
      for (const A of x) l.push({ data: ["dar", A], ic: this.icRes(A), label: b("trade.give", { res: this.nomeRes(A).toLowerCase() }), short: b("trade.giveShort"), pressed: this.give === A, act: () => {
        this.give = A;
      } });
      for (const A of x) if (A !== this.give) {
        const C = o.res[this.give] < Co.give * 100 ? b("why.trade", { res: this.nomeRes(this.give).toLowerCase() }) : void 0;
        l.push({ data: ["receber", A], ic: this.icRes(A), label: (k ? b("trade.fair") + " " : "") + b("trade.get", { n: M, res: this.nomeRes(A).toLowerCase() }), short: `+${M}`, cost: { [this.give]: Co.give }, why: C, act: () => this.act.trade(c, this.give, A) });
      }
    }
    if (e.queue[c].length && (!n || Mn(d.key)) && l.push({ id: "btn-cancelar-fila", ic: "cancel", label: b("cmd.cancelQueue"), act: () => this.act.cancelQueue(c) }), d.key === "center" && !n) {
      if (o.aging > 0) l.push({ id: "btn-avancar-era", ic: "ageup", label: b("cmd.aging", { era: Qe(`era.${f + 1}.to`, this.civ) }), why: b("why.ageBusy"), prog: () => 1 - o.aging / (ha[f].time * 10), act: () => {
      } });
      else if (f < Dn) {
        const M = e.eraBuildingTypes(a), k = ha[f], x = f + 1 === Ve, A = this.civ === "egito" && f + 1 > Ve, C = x ? Qe("cmd.fundar", this.civ) : A ? b(`cmd.avanco.${f + 1}.eg`) : b("cmd.ageup", { era: b(`era.${f + 1}.to`) }), z = x ? `${Qe("cmd.fundar.d", this.civ)} ${b("help.l4")}` : A ? `${b(`cmd.avanco.${f + 1}.eg.d`)} ${b("help.l4")}` : b("help.l4");
        l.push({ id: "btn-avancar-era", ic: "ageup", label: C, tip: { name: C, desc: z }, cost: k.cost, why: M < 2 ? b("why.age", { n: M }) : this.whyCost(k.cost), act: () => this.act.ageUp(c) });
      }
    }
    return m.length && !n && l.push({ id: "btn-ponto-reuniao", ic: "rally", label: b("cmd.rally"), tip: { name: b("cmd.rally"), desc: b("rally.hint") }, pressed: this.mode === "rally", act: () => this.act.rally(c) }), l;
  }
  refresh() {
    this.sigCard = "", this.slow = 0;
  }
  renderCard() {
    const e = [...this.selected].filter((r) => this.world.alive[r]), a = e.slice(0, 4).join(",");
    a !== this.cardFor && (this.cardFor = a, this.cardMode = "main", this.dispensarAte = 0);
    const o = this.buttons(), s = o.map((r) => `${r.id ?? r.data?.join("=")}|${r.label}|${r.why ?? ""}|${r.badge ?? ""}|${r.pressed ?? ""}|${r.perigo ?? ""}`).join(";") + _t();
    if (s === this.sigCard) {
      this.btns = o;
      return;
    }
    this.sigCard = s, this.btns = o;
    const i = this.$.cmd;
    i.hidden = o.length === 0, i.innerHTML = o.map((r, n) => {
      const l = r.id ? `id="${r.id}"` : `data-${r.data[0]}="${r.data[1]}"`, c = r.cost ? this.costHtml(r.cost) : "";
      return `<button ${l} data-i="${n}" class="cb${r.why ? " off" : ""}${r.perigo ? " perigo" : ""}" aria-disabled="${!!r.why}" aria-pressed="${!!r.pressed}" aria-label="${xt(r.label + (r.why ? " — " + r.why : ""))}"><span class="cb-ic">${Da(r.ic)}${r.badge ? `<span class="badge">${r.badge}</span>` : ""}</span><span class="cb-l">${xt(r.label)}</span>${r.short ? `<span class="cb-s">${xt(r.short)}</span>` : ""}${c}${r.prog ? '<span class="cb-p"><i data-p="btn"></i></span>' : ""}</button>`;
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
    const e = this.world, a = e.players[this.me];
    this.progs = [], this.root.querySelectorAll("[data-p]").forEach((o) => {
      const [s, i] = (o.dataset.p ?? "").split(":"), r = Number(i);
      let n = null;
      s === "aging" || s === "btn" ? n = () => a.aging > 0 ? 1 - a.aging / (ha[Math.min(a.era, ha.length - 1)].time * 10) : 0 : s === "season" ? n = () => e.tick % 1800 / 1800 : s === "build" ? n = () => e.alive[r] ? e.work[r] / (e.bdef(r).time * 100) : 0 : s === "queue" && (n = () => {
        if (!e.alive[r] || !e.queue[r].length) return 0;
        const l = e.queue[r][0];
        return e.work[r] / ((l >= Gt ? Ga[l - Gt].time : H[l].time) * 10);
      }), n && this.progs.push({ el: o, f: n });
    });
  }
};
// ── dica dos ícones ──
y(gr, "TIP_SEL", ".cb, .qi, .sel-icons button, .sel .vs-i, .r, .era-chip, .cal, .tools button, .quick button");
let zn = gr;
class g1 {
  constructor(e, a, o, s) {
    y(this, "ctx");
    y(this, "base");
    y(this, "img");
    y(this, "t", 1);
    /** partida online (M6): o sinal de um aliado, um círculo piscando por 6 s */
    y(this, "marcas", []);
    y(this, "metalOn", !1);
    y(this, "prataOn", !1);
    this.world = a, this.me = o, this.cam = s;
    const i = a.size;
    e.width = e.height = i, this.ctx = e.getContext("2d"), this.base = this.ctx.createImageData(i, i), this.img = this.ctx.createImageData(i, i);
    const r = a.map, n = this.base.data;
    for (let d = 0; d < i; d++) for (let h = 0; h < i; h++) {
      const f = d * i + h, m = r.terrain[f], g = r.heights[Math.round(d / r.hstep) * r.hn + Math.round(h / r.hstep)];
      let p = [104, 150, 72];
      if (m === no) p = [46, 104, 128];
      else if (m === co) p = [86, 150, 160];
      else if (m === qa) p = [205, 186, 140];
      else if (m === Ba || m === ua && g > vr - 0.3) p = [140, 135, 125];
      else {
        const v = Math.max(0, Math.min(1, (g - 1) / 12));
        p = [104 + v * 30, 150 - v * 10, 72 + v * 20];
      }
      r.tree[f] && (p = [52, 92, 50]), n.set([p[0], p[1], p[2], 255], f * 4);
    }
    for (const d of r.res) {
      const h = d.kind === Nt ? [200, 60, 70] : d.kind === ka ? [215, 210, 200] : d.kind === Jt ? [90, 190, 160] : [255, 255, 255];
      d.kind === Jt || d.kind === Lt || !a.resKind[d.z * i + d.x] || this.base.data.set([h[0], h[1], h[2], 255], (d.z * i + d.x) * 4);
    }
    let l = !1;
    const c = (d) => {
      const h = e.getBoundingClientRect();
      this.cam.tx = (d.clientX - h.left) / h.width * i, this.cam.tz = (d.clientY - h.top) / h.height * i;
    };
    e.addEventListener("pointerdown", (d) => {
      l = !0, e.setPointerCapture(d.pointerId), c(d), d.stopPropagation();
    }), e.addEventListener("pointermove", (d) => {
      l && c(d);
    }), e.addEventListener("pointerup", () => {
      l = !1;
    }), e.addEventListener("pointercancel", () => {
      l = !1;
    });
  }
  marcar(e, a, o) {
    this.marcas.push({ x: e, z: a, cor: o, ate: performance.now() + 6e3 }), this.marcas.length > 6 && this.marcas.shift(), this.t = 1;
  }
  /** árvore cortada ou pedra acabada: vira chão no minimapa */
  clearTile(e) {
    this.base.data.set([112, 148, 76, 255], e * 4), this.t = 1;
  }
  update(e, a, o, s) {
    if ((this.t += e) < 0.25) return;
    if (this.t = 0, !this.metalOn && this.world.players[this.me].era >= 2) {
      this.metalOn = !0;
      const m = this.world.size;
      for (const g of this.world.map.res) g.kind === Jt && this.world.resKind[g.z * m + g.x] === Jt && this.base.data.set([90, 190, 160, 255], (g.z * m + g.x) * 4);
    }
    if (!this.prataOn && this.world.players[this.me].era >= Ve) {
      this.prataOn = !0;
      const m = this.world.size;
      for (const g of this.world.map.res) g.kind === Lt && this.world.resKind[g.z * m + g.x] === Lt && this.base.data.set([196, 212, 240, 255], (g.z * m + g.x) * 4);
    }
    const i = this.world.size, r = this.base.data, n = this.img.data, l = this.world.vis[this.me], c = this.world.explored[this.me];
    for (let m = 0; m < i * i; m++) {
      const g = !a || l[m] ? 1 : c[m] ? 0.5 : 0.08, p = m * 4;
      n[p] = r[p] * g, n[p + 1] = r[p + 1] * g, n[p + 2] = r[p + 2] * g, n[p + 3] = 255;
    }
    this.ctx.putImageData(this.img, 0, 0);
    const d = this.world;
    for (let m = 0; m < d.top; m++) {
      if (!d.alive[m]) continue;
      const g = d.x[m] / 256, p = d.z[m] / 256, v = d.owner[m] === this.me;
      if (a && !v && !l[Math.floor(p) * i + Math.floor(g)] || d.kind[m] === Ee) continue;
      const M = d.kind[m] >= ve, k = d.owner[m], x = M ? d.bdef(m).size === 1 ? 2 : 7 : k === De ? 2 : 3;
      this.ctx.fillStyle = k === De ? "#e8d9b0" : k === Ot ? "#2f3b27" : d.players[k]?.color ?? "#fff", this.ctx.fillRect(g - x / 2, p - x / 2, x, x), M && x > 2 && (this.ctx.strokeStyle = "#fff", this.ctx.lineWidth = 1, this.ctx.strokeRect(g - x / 2, p - x / 2, x, x));
    }
    const h = performance.now();
    this.marcas = this.marcas.filter((m) => m.ate > h);
    for (const m of this.marcas) {
      const g = 5 + Math.floor(h / 250) % 2 * 2;
      this.ctx.strokeStyle = m.cor, this.ctx.lineWidth = 2.5, this.ctx.beginPath(), this.ctx.arc(m.x, m.z, g, 0, Math.PI * 2), this.ctx.stroke(), this.ctx.strokeStyle = "#fff", this.ctx.lineWidth = 1, this.ctx.beginPath(), this.ctx.arc(m.x, m.z, g + 2, 0, Math.PI * 2), this.ctx.stroke();
    }
    const f = [[0, 0], [o, 0], [o, s], [0, s]].map(([m, g]) => this.cam.ground(m, g, o, s));
    f.every((m) => m) && (this.ctx.strokeStyle = "rgba(255,255,255,0.9)", this.ctx.lineWidth = 1.5, this.ctx.beginPath(), f.forEach((m, g) => g ? this.ctx.lineTo(m.x, m.z) : this.ctx.moveTo(m.x, m.z)), this.ctx.closePath(), this.ctx.stroke());
  }
}
class b1 {
  constructor(e, a, o, s, i, r) {
    y(this, "selected", /* @__PURE__ */ new Set());
    /** papel no jogo com um amigo (D31): só seleciona em grupo e só manda no que é do papel; null = tudo */
    y(this, "papel", null);
    y(this, "pointers", /* @__PURE__ */ new Map());
    y(this, "gesture", "none");
    y(this, "longTimer", 0);
    y(this, "lastTap", { t: 0, x: 0, y: 0 });
    y(this, "keys", /* @__PURE__ */ new Set());
    y(this, "v", new Re());
    y(this, "v2", new Re());
    y(this, "right", new Re());
    y(this, "ac", new AbortController());
    this.canvas = e, this.world = a, this.me = o, this.cam = s, this.box = i, this.hooks = r;
    const n = { signal: this.ac.signal };
    e.addEventListener("pointerdown", (l) => this.down(l), n), e.addEventListener("pointermove", (l) => this.move(l), n), e.addEventListener("pointerup", (l) => this.up(l), n), e.addEventListener("pointercancel", (l) => this.cancel(l), n), e.addEventListener("contextmenu", (l) => l.preventDefault(), n), e.addEventListener("wheel", (l) => {
      l.preventDefault(), this.cam.tdist *= Math.exp(l.deltaY * 12e-4), this.hooks.onInteract();
    }, { passive: !1, signal: this.ac.signal }), addEventListener("keydown", (l) => this.key(l), n), addEventListener("keyup", (l) => this.keys.delete(l.key.toLowerCase()), n), addEventListener("blur", () => this.keys.clear(), n);
  }
  manda(e) {
    return ds(this.world, this.papel, e);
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
  key(e) {
    const a = e.target?.tagName;
    if (!(a === "BUTTON" && (e.key === " " || e.key === "Enter"))) {
      if (e.key === "Delete") {
        a !== "INPUT" && a !== "TEXTAREA" && this.hooks.onDisband?.();
        return;
      }
      if (e.key === "Escape") {
        this.hooks.mode() !== "normal" ? this.hooks.onCancel() : this.selected.size && (this.selected.clear(), this.hooks.onSelect());
        return;
      }
      if (e.key === "Enter" && this.hooks.mode() === "place" && this.hooks.drawing()) {
        this.hooks.onPlaceConfirm(!1);
        return;
      }
      this.keys.add(e.key.toLowerCase());
    }
  }
  down(e) {
    if (this.canvas.setPointerCapture(e.pointerId), this.hooks.onInteract(), this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), button: e.button, type: e.pointerType }), clearTimeout(this.longTimer), this.pointers.size === 2) {
      this.gesture === "draw" && this.endDraw(), this.gesture = "pinch", this.hideBox();
      return;
    }
    e.pointerType === "mouse" ? e.button === 1 || e.button === 0 && e.altKey ? this.gesture = "rotate" : this.gesture = "none" : (this.gesture = "none", this.hooks.mode() === "normal" && (this.longTimer = window.setTimeout(() => {
      this.gesture === "none" && this.pointers.size === 1 && (this.gesture = "box", this.drawBox());
    }, 380)));
  }
  move(e) {
    const a = this.pointers.get(e.pointerId);
    if (!a) {
      if (e.pointerType === "mouse" && this.hooks.mode() === "place") {
        const r = this.cam.ground(e.clientX, e.clientY, this.W, this.H);
        r && this.hooks.onPlaceAt(r.x, r.z);
      }
      return;
    }
    const o = e.clientX - a.x, s = e.clientY - a.y, i = Math.hypot(e.clientX - a.sx, e.clientY - a.sy);
    if (this.gesture === "draw") {
      const r = this.cam.ground(e.clientX, e.clientY, this.W, this.H);
      r && this.hooks.onDraw("move", r.x, r.z), a.x = e.clientX, a.y = e.clientY;
      return;
    }
    if (this.gesture === "none" && this.pointers.size === 1 && this.hooks.mode() === "place" && this.hooks.drawing() && (a.type !== "mouse" || a.button === 0) && i > (a.type === "mouse" ? 6 : 10)) {
      this.gesture = "draw", clearTimeout(this.longTimer);
      const r = this.cam.ground(a.sx, a.sy, this.W, this.H), n = this.cam.ground(e.clientX, e.clientY, this.W, this.H);
      r && this.hooks.onDraw("start", r.x, r.z), n && this.hooks.onDraw("move", n.x, n.z), a.x = e.clientX, a.y = e.clientY;
      return;
    }
    if (this.gesture === "pinch" && this.pointers.size === 2) {
      const r = [...this.pointers.entries()].find(([h]) => h !== e.pointerId)[1], n = Math.hypot(a.x - r.x, a.y - r.y), l = Math.hypot(e.clientX - r.x, e.clientY - r.y);
      l > 10 && n > 10 && (this.cam.tdist *= n / l);
      const c = Math.atan2(a.y - r.y, a.x - r.x), d = Math.atan2(e.clientY - r.y, e.clientX - r.x);
      this.cam.tyaw += Math.atan2(Math.sin(d - c), Math.cos(d - c)), this.cam.pan(o * 0.5, s * 0.5, this.H);
    } else if (this.gesture === "rotate")
      this.cam.tyaw -= o * 6e-3;
    else if (a.type === "mouse")
      if (a.button === 0 && this.hooks.mode() === "place") {
        const r = this.cam.ground(e.clientX, e.clientY, this.W, this.H);
        r && this.hooks.onPlaceAt(r.x, r.z);
      } else a.button === 0 && (this.gesture === "box" || i > 6) && (this.gesture = "box", this.drawBox(a, e));
    else
      this.gesture === "none" && this.hooks.mode() === "normal" && i > 10 && performance.now() - a.t >= 380 && Math.hypot(a.x - a.sx, a.y - a.sy) < 10 && (this.gesture = "box"), this.gesture === "box" ? this.drawBox(a, e) : (this.gesture === "pan" || i > 10) && (this.gesture = "pan", clearTimeout(this.longTimer), this.cam.pan(o, s, this.H));
    a.x = e.clientX, a.y = e.clientY;
  }
  up(e) {
    const a = this.pointers.get(e.pointerId);
    if (this.pointers.delete(e.pointerId), clearTimeout(this.longTimer), !a) return;
    if (this.gesture === "pinch") {
      this.pointers.size === 0 && (this.gesture = "none");
      return;
    }
    if (this.gesture === "draw") {
      this.endDraw(e.clientX, e.clientY);
      return;
    }
    if (this.gesture === "box") {
      this.selectBox(a.sx, a.sy, e.clientX, e.clientY, e.shiftKey), this.hideBox(), this.gesture = "none";
      return;
    }
    if (this.gesture === "pan" || this.gesture === "rotate") {
      this.gesture = "none";
      return;
    }
    this.gesture = "none";
    const o = e.clientX, s = e.clientY, i = this.hooks.mode(), r = performance.now(), n = r - this.lastTap.t < 320 && Math.hypot(o - this.lastTap.x, s - this.lastTap.y) < 30;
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
          f && this.hooks.onPlaceAt(f.x, f.z), this.hooks.onPlaceConfirm(e.shiftKey);
          return;
        }
        if (i === "rally" || i === "sinal") {
          const f = this.cam.ground(o, s, this.W, this.H);
          f && this.hooks.onRally(f.x, f.z);
          return;
        }
        this.clickSelect(o, s, e.shiftKey, n);
      }
      return;
    }
    const l = this.cam.ground(o, s, this.W, this.H);
    if (i === "place") {
      l && (this.hooks.drawing() ? this.hooks.onDraw("tap", l.x, l.z) : this.hooks.onPlaceAt(l.x, l.z));
      return;
    }
    if (i === "rally" || i === "sinal") {
      l && this.hooks.onRally(l.x, l.z);
      return;
    }
    const c = this.target(o, s, l), d = this.world, h = this.ownUnitsSelected();
    if (c.kind === "unit" && d.owner[c.e] === this.me && d.kind[c.e] !== Ee && this.manda(c.e)) {
      this.clickSelect(o, s, !1, n);
      return;
    }
    if (c.kind === "building" && d.owner[c.e] === this.me) {
      const f = !d.done[c.e] || he[d.kind[c.e] - ve].walk;
      h && f ? this.hooks.onCommand(c) : this.only(c.e);
      return;
    }
    if (h && l) {
      this.hooks.onCommand(c);
      return;
    }
    if (c.kind === "unit" || c.kind === "building") {
      this.only(c.e);
      return;
    }
    this.selected.size && (this.selected.clear(), this.hooks.onSelect());
  }
  cancel(e) {
    this.pointers.delete(e.pointerId), clearTimeout(this.longTimer), this.hideBox(), this.gesture === "draw" && this.endDraw(), this.gesture = "none";
  }
  /** fim de um traço do muro (o que foi desenhado fica) */
  endDraw(e, a) {
    this.gesture = "none";
    const o = e !== void 0 && a !== void 0 ? this.cam.ground(e, a, this.W, this.H) : null;
    this.hooks.onDraw("end", o?.x ?? -1, o?.z ?? -1);
  }
  only(e) {
    this.selected.clear(), this.selected.add(e), this.hooks.onSelect();
  }
  ownUnitsSelected() {
    for (const e of this.selected) if (this.world.isUnit(e) && this.world.owner[e] === this.me && this.manda(e)) return !0;
    return !1;
  }
  singleOwnBuilding() {
    if (this.selected.size !== 1) return -1;
    const e = this.selected.values().next().value;
    return this.world.isBuilding(e) && this.world.owner[e] === this.me ? e : -1;
  }
  seen(e, a, o = !1) {
    if (!this.hooks.fogOn()) return !0;
    const s = this.world.size, i = Math.floor(e), r = Math.floor(a);
    return i < 0 || r < 0 || i >= s || r >= s ? !1 : (o ? this.world.explored : this.world.vis)[this.me][r * s + i] === 1;
  }
  /** pessoa, animal ou caça mais perto do ponto da tela */
  pickUnit(e, a, o) {
    const s = this.world, i = this.lastTouch ? 34 : 24;
    let r = -1, n = i * i;
    for (let l = 0; l < s.top; l++) {
      if (!s.alive[l] || s.kind[l] >= ve) continue;
      const c = s.owner[l] === this.me;
      if (o && !c) continue;
      const d = s.x[l] / 256, h = s.z[l] / 256;
      if (!c && !this.seen(d, h) || (this.cam.toScreen(d, Ce(s.map, d, h) + (s.kind[l] === Ee ? 0.2 : 0.6), h, this.W, this.H, this.v), !this.v.z)) continue;
      const f = (this.v.x - e) ** 2 + (this.v.y - a) ** 2;
      f < n && (n = f, r = l);
    }
    return [r, Math.sqrt(n)];
  }
  get lastTouch() {
    for (const e of this.pointers.values()) return e.type !== "mouse";
    return matchMedia("(pointer: coarse)").matches;
  }
  /** construção sob o ponto da tela (pelo tamanho dela na tela) */
  pickBuilding(e, a) {
    const o = this.world;
    let s = -1, i = 1;
    this.right.set(1, 0, 0).applyQuaternion(this.cam.cam.quaternion);
    for (let r = 0; r < o.top; r++) {
      if (!o.isBuilding(r)) continue;
      const n = o.x[r] / 256, l = o.z[r] / 256;
      if (o.owner[r] !== this.me && !this.seen(n, l, !0)) continue;
      const c = he[o.kind[r] - ve].size, d = Ce(o.map, n, l) + (c >= 3 ? 0.7 : 0.5);
      if (this.cam.toScreen(n, d, l, this.W, this.H, this.v), !this.v.z) continue;
      this.cam.toScreen(n + this.right.x * c * 0.55, d, l + this.right.z * c * 0.55, this.W, this.H, this.v2);
      const h = Math.max(18, Math.hypot(this.v2.x - this.v.x, this.v2.y - this.v.y)), f = Math.hypot(this.v.x - e, this.v.y - a) / h;
      f < i && (i = f, s = r);
    }
    return [s, i];
  }
  /** árvore, arbusto ou pedra perto do ponto (a copa de uma árvore cobre o chão atrás dela) */
  pickTile(e, a, o) {
    const s = this.world, i = s.size, r = Math.floor(o.x), n = Math.floor(o.z), l = this.lastTouch ? 36 : 28;
    let c = -1, d = l * l;
    for (let h = -3; h <= 2; h++) for (let f = -3; f <= 3; f++) {
      const m = r + f, g = n + h;
      if (m < 0 || g < 0 || m >= i || g >= i) continue;
      const p = g * i + m, v = s.map.tree[p] > 0;
      if (!(!(v || s.resKind[p]) || s.resAmt[p] <= 0 || !s.explored[this.me][p]) && !(s.resKind[p] === 3 && s.players[this.me].era < 2))
        for (const M of v ? [0.6, 1.5, 2.4] : [0.3]) {
          if (this.cam.toScreen(m + 0.5, Ce(s.map, m + 0.5, g + 0.5) + M, g + 0.5, this.W, this.H, this.v), !this.v.z) continue;
          const k = (this.v.x - e) ** 2 + (this.v.y - a) ** 2;
          k < d && (d = k, c = p);
        }
    }
    return c;
  }
  /** o que está sob o ponto da tela */
  target(e, a, o = this.cam.ground(e, a, this.W, this.H)) {
    const s = this.world, i = o?.x ?? 0, r = o?.z ?? 0, [n, l] = this.pickUnit(e, a, !1), [c, d] = this.pickBuilding(e, a);
    if (n >= 0 && (c < 0 || l < 14 || d > 0.75)) return { kind: "unit", e: n, k: -1, x: s.x[n] / 256, z: s.z[n] / 256 };
    if (c >= 0) return { kind: "building", e: c, k: -1, x: s.x[c] / 256, z: s.z[c] / 256 };
    if (o) {
      const h = this.pickTile(e, a, o);
      if (h >= 0) return { kind: "tile", e: -1, k: h, x: h % s.size + 0.5, z: Math.floor(h / s.size) + 0.5 };
    }
    return { kind: "ground", e: -1, k: -1, x: i, z: r };
  }
  clickSelect(e, a, o, s) {
    const i = this.world, r = this.target(e, a, null), n = r.kind === "unit" ? r.e : -1;
    if (o && !this.ownUnitsSelected() && this.selected.clear(), n >= 0 && i.owner[n] === this.me && i.kind[n] !== Ee && this.manda(n)) {
      if (o || this.selected.clear(), s) {
        const l = i.kind[n];
        for (let c = 0; c < i.top; c++) if (i.isUnit(c) && i.owner[c] === this.me && i.kind[c] === l && this.manda(c)) {
          const d = i.x[c] / 256, h = i.z[c] / 256;
          this.cam.toScreen(d, Ce(i.map, d, h), h, this.W, this.H, this.v), this.v.z && this.v.x >= 0 && this.v.y >= 0 && this.v.x <= this.W && this.v.y <= this.H && this.selected.add(c);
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
  selectBox(e, a, o, s, i) {
    const r = this.world, n = Math.min(e, o), l = Math.max(e, o), c = Math.min(a, s), d = Math.max(a, s);
    (!i || !this.ownUnitsSelected()) && this.selected.clear();
    for (let h = 0; h < r.top; h++) {
      if (!r.isUnit(h) || r.owner[h] !== this.me || !this.manda(h)) continue;
      const f = r.x[h] / 256, m = r.z[h] / 256;
      this.cam.toScreen(f, Ce(r.map, f, m) + 0.5, m, this.W, this.H, this.v), this.v.z && this.v.x >= n && this.v.x <= l && this.v.y >= c && this.v.y <= d && this.selected.add(h);
    }
    this.hooks.onSelect();
  }
  drawBox(e, a) {
    const o = this.box;
    if (o.style.display = "block", !e || !a) {
      const s = [...this.pointers.values()][0];
      if (!s) return;
      o.style.left = s.sx + "px", o.style.top = s.sy + "px", o.style.width = o.style.height = "2px";
      return;
    }
    o.style.left = Math.min(e.sx, a.clientX) + "px", o.style.top = Math.min(e.sy, a.clientY) + "px", o.style.width = Math.abs(a.clientX - e.sx) + "px", o.style.height = Math.abs(a.clientY - e.sy) + "px";
  }
  hideBox() {
    this.box.style.display = "none";
  }
  /** teclado: WASD/setas movem, Q/E giram, +/- zoom */
  update(e) {
    const a = this.keys;
    let o = 0, s = 0;
    const i = 900 * e;
    (a.has("a") || a.has("arrowleft")) && (o += i), (a.has("d") || a.has("arrowright")) && (o -= i), (a.has("w") || a.has("arrowup")) && (s += i), (a.has("s") || a.has("arrowdown")) && (s -= i), (o || s) && (this.cam.pan(o, s, this.H), this.hooks.onInteract()), a.has("q") && (this.cam.tyaw += e * 1.6), a.has("e") && (this.cam.tyaw -= e * 1.6), (a.has("+") || a.has("=")) && (this.cam.tdist *= 1 - e * 1.2), a.has("-") && (this.cam.tdist *= 1 + e * 1.2);
  }
}
const Xs = (() => {
  const t = "9c158c5";
  return /^[0-9a-f]{7}$/.test(t) ? parseInt(t, 16) : 0;
})(), Cd = new URLSearchParams(location.search), Sd = Cd.get("online") || `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/online/origines`, Ed = Sd.replace(/^ws/, "http"), v1 = !location.pathname.startsWith("/jogar/") && !Cd.get("online"), za = /^[A-HJ-NP-Z2-9]{4}$/, Hl = (t) => t.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, "").slice(0, 4);
let y1 = null;
function x1() {
  return v1 ? Promise.resolve(!1) : y1 ?? (y1 = fetch(Ed + "/saude", { cache: "no-store" }).then((t) => t.ok ? t.json() : null).then((t) => !!t?.ok && !!t?.banco).catch(() => !1));
}
class Ys {
  // já entrou na sala alguma vez
  constructor(e, a) {
    y(this, "codigo", "");
    y(this, "parceiro", "");
    y(this, "ws", null);
    y(this, "fechado", !1);
    y(this, "caiuEm", 0);
    y(this, "conectou", !1);
    this.papel = e, this.on = a;
  }
  /** o anfitrião abre a sala: pede um código ao servidor e entra nela */
  static async convidar(e) {
    const a = await fetch(Ed + "/nova", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: "{}" });
    if (!a.ok) throw new Error(a.status === 401 ? "conta" : "rede");
    const { codigo: o } = await a.json();
    if (!za.test(o)) throw new Error("rede");
    const s = new Ys("anfitriao", e);
    return s.codigo = o, s.abrir(), s;
  }
  /** o amigo entra com o código */
  static entrar(e, a) {
    const o = new Ys("convidado", a);
    return o.codigo = e, o.abrir(), o;
  }
  abrir() {
    let e;
    try {
      e = new WebSocket(`${Sd}/sala/${this.codigo}?modo=${this.papel === "anfitriao" ? "criar" : "entrar"}`);
    } catch {
      this.caiu();
      return;
    }
    this.ws = e, e.onmessage = (a) => {
      this.ws === e && typeof a.data == "string" && this.receber(a.data);
    }, e.onclose = () => {
      this.ws === e && (this.ws = null, this.fechado || this.caiu());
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
  receber(e) {
    let a;
    try {
      a = JSON.parse(e);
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
  enviar(e) {
    this.ws && this.ws.readyState === WebSocket.OPEN && this.ws.send(e);
  }
  /** anfitrião: o turno (protocolo.ts) */
  turno(e) {
    this.enviar(JSON.stringify({ t: "t", d: e }));
  }
  /** anfitrião: o jogo salvo (já em JSON), para o amigo começar dele */
  jogo(e) {
    this.enviar(`{"t":"s","v":${Xs},"d":${e}}`);
  }
  /** anfitrião: pausou ou voltou ao jogo; junto vai o papel do amigo (D31: 0 sem papel, 1 Logística, 2 Combate) */
  pausa(e, a = 0) {
    this.enviar(JSON.stringify({ t: "p", d: [e ? 1 : 0, a] }));
  }
  /** convidado: uma ordem (em números) */
  ordem(e) {
    this.enviar(JSON.stringify({ t: "c", d: e }));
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
    const e = this.ws;
    this.ws = null, e && setTimeout(() => {
      try {
        e.close();
      } catch {
      }
    }, 150);
  }
}
const ii = [
  { key: "vitoria", icone: "coroa", niveis: [1, 2, 3], valor: (t, e) => e.resultado !== "victory" ? 0 : e.contraGente ? 3 : e.dificuldade + 1 },
  { key: "eras", icone: "ageup", niveis: [2, 4, 5], valor: (t) => t.era },
  // M4: o ouro é o Império
  { key: "maravilha", icone: "coliseu", niveis: [1, 2, 3], valor: (t) => t.c[X.maravilha] ?? 0 },
  // M4: o Coliseu (pronto, 5 minutos de pé, a vitória)
  { key: "guerreiro", icone: "warrior", niveis: [15, 50, 120], valor: (t) => t.c[X.derrotou] + t.c[X.barbaros] },
  { key: "derrubador", icone: "ram", niveis: [3, 10, 25], valor: (t) => t.c[X.derrB] },
  { key: "general", icone: "army", niveis: [15, 30, 50], valor: (t) => t.c[X.maxTropa] },
  { key: "defensor", icone: "ajuda", niveis: [5, 15, 35], valor: (t) => t.c[X.barbaros] },
  { key: "construtor", icone: "build", niveis: [15, 30, 50], valor: (t) => t.c[X.constr] },
  { key: "muralha", icone: "wall", niveis: [20, 60, 150], valor: (t) => t.c[X.muros] },
  { key: "celeiro", icone: "food", niveis: [5e3, 15e3, 3e4], valor: (t) => t.juntado },
  { key: "cacador", icone: "hunter", niveis: [5, 12, 25], valor: (t) => t.c[X.caca] },
  { key: "inverno", icone: "season.3", niveis: [2, 4, 7], valor: (t) => t.c[X.invernos] },
  { key: "explorador", icone: "bussola", niveis: [20, 40, 65], valor: (t) => t.descoberto },
  { key: "inventor", icone: "wheel", niveis: [1, 2, 3], valor: (t) => t.pesquisas },
  { key: "resistente", icone: "center", niveis: [20, 45, 90], valor: (t, e) => e.resultado === "defeat" ? e.minutos : 0 },
  // partidas terminadas neste aparelho (a da primeira partida garante uma medalha; o valor vem da coleção, em premiar)
  { key: "aventureiro", icone: "medalha", niveis: [1, 5, 15], valor: () => 0 }
], Pd = (t, e) => e >= t.niveis[2] ? 3 : e >= t.niveis[1] ? 2 : e >= t.niveis[0] ? 1 : 0;
function k1(t) {
  const e = t.tribos[t.me];
  if (!e) return [];
  const a = [];
  for (const o of ii) {
    const s = o.valor(e, t), i = Pd(o, s);
    i && a.push({ key: o.key, nivel: i, valor: s, nova: !1 });
  }
  return a;
}
const Id = "origines_medalhas", M1 = () => ({ v: 1, m: {}, r: {}, jogos: 0, vit: [0, 0, 0] }), Ps = (t, e = 1e9) => Number.isInteger(t) && t >= 0 && t <= e;
function Rd() {
  const t = M1();
  try {
    const e = JSON.parse(localStorage.getItem(Id) ?? "null");
    if (!e || e.v !== 1) return t;
    for (const a of ii) {
      const o = e.m?.[a.key];
      Array.isArray(o) && Ps(o[0], 3) && Ps(o[1]) && (t.m[a.key] = [o[0], o[1]]);
    }
    for (const a of s0) Ps(e.r?.[a]) && (t.r[a] = e.r[a]);
    Ps(e.jogos) && (t.jogos = e.jogos), Array.isArray(e.vit) && e.vit.length === 3 && e.vit.every((a) => Ps(a)) && (t.vit = [e.vit[0], e.vit[1], e.vit[2]]);
  } catch {
  }
  return t;
}
function A1(t) {
  try {
    return localStorage.setItem(Id, JSON.stringify(t)), !0;
  } catch {
    return !1;
  }
}
const s0 = ["derrotou", "juntou", "exercito", "construiu", "era"];
function z1(t, e) {
  return t === "derrotou" ? e.c[X.derrotou] + e.c[X.barbaros] : t === "juntou" ? e.juntado : t === "exercito" ? e.c[X.maxTropa] : t === "construiu" ? e.c[X.constr] : e.era;
}
function $1(t) {
  const e = Rd(), a = k1(t), o = t.tribos[t.me], s = [];
  for (const n of a) {
    const l = e.m[n.key] ?? [0, 0];
    n.nova = n.nivel > l[0], e.m[n.key] = [Math.max(l[0], n.nivel), l[1] + 1];
  }
  if (o) for (const n of s0) {
    const l = z1(n, o), c = e.r[n] ?? 0;
    l > c && (e.jogos > 0 && c > 0 && s.push(n), e.r[n] = l);
  }
  e.jogos++;
  const i = ii.find((n) => n.key === "aventureiro"), r = Pd(i, e.jogos);
  if (r) {
    const n = e.m.aventureiro ?? [0, 0];
    a.push({ key: "aventureiro", nivel: r, valor: e.jogos, nova: r > n[0] }), e.m.aventureiro = [Math.max(n[0], r), n[1] + 1];
  }
  return t.resultado === "victory" && e.vit[t.contraGente ? 2 : Math.min(2, Math.max(0, t.dificuldade))]++, { ganhas: a, recordes: s, guardou: A1(e), colecao: e };
}
const T1 = ["#2c3530", "#c07a3e", "#c9d1d8", "#e8b84a"], C1 = ["#46524b", "#8a5226", "#8e979f", "#a8801f"];
function i0(t, e) {
  const a = T1[e], o = C1[e];
  return `<svg class="med-svg" viewBox="0 0 48 58" aria-hidden="true"><path d="M15 30L9 55l7.5-4.5L21 57l4-23z" fill="${o}"/><path d="M33 30l6 25-7.5-4.5L27 57l-4-23z" fill="${o}"/><circle cx="24" cy="22" r="19.5" fill="${a}" stroke="${o}" stroke-width="3"/><g transform="translate(12 10)" fill="none" stroke="${e ? "#1d1a12" : "#7d8a83"}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${Yp(t)}</g></svg>`;
}
const zr = ["#c0392b", "#2e6fd8", "#c89008", "#8e52c4"], S1 = ["circulo", "quadrado", "triangulo", "losango"];
function E1(t, e, a, o, s) {
  const i = t.est, r = t.players.map((l, c) => {
    const d = i.c[c].slice(), h = l.defeated || d[X.fim] >= 0, f = h ? d[X.fim] >= 0 ? d[X.fim] : t.tick : -1, m = i.tipos[c];
    let g = -1, p = 0;
    m.forEach((T, P) => {
      T > p && H[P] && H[P].cls !== "villager" && (p = T, g = P);
    });
    let v = 0;
    const M = t.explored[c];
    for (let T = 0; T < M.length; T++) M[T] && v++;
    const k = i.s[c][0].map((T, P) => i.t0 + P * i.dt), x = wo.map((T, P) => i.s[c][P].slice()), A = h ? f : t.tick, C = h ? [0, 0, rn(i, c), 0] : Hn(t, c);
    if (k.length && k[k.length - 1] >= A) {
      k.pop();
      for (const T of x) T.pop();
    }
    k.push(A), x.forEach((T, P) => T.push(C[P]));
    let z = 0;
    return Ga.forEach((T, P) => {
      l.tech & 1 << P && z++;
    }), {
      p: c,
      nome: a[c] ?? "",
      eu: c === e,
      aliado: t.aliado(c, e),
      era: l.era,
      perdeu: h,
      fim: f,
      por: d[X.por],
      civ: l.civ,
      c: d,
      eras: i.era[c].slice(),
      juntado: rn(i, c),
      descoberto: Math.round(v * 100 / Math.max(1, M.length)),
      pesquisas: z,
      favorita: g,
      favN: p,
      ts: k,
      v: x
    };
  }), n = !!s && t.players.some((l, c) => c !== e && !t.aliado(c, e) && !l.ai);
  return { resultado: o, online: s, tick: t.tick, minutos: Math.floor(t.tick / 600), dificuldade: t.difficulty, beta: t.beta, me: e, t0: i.t0, contraGente: n, tribos: r };
}
const wd = ["resumo", "comparar", "grafico"], Rt = (t) => t.replace(/[&<>"]/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[e]), Ja = (t) => Math.floor(t / ot), Ul = "#18201c";
function Fi(t, e) {
  if (e.eu) return b("estat.voce");
  if (t.online && e.nome && e.nome !== b(`tribe.${e.p}`)) return e.nome.length > 11 ? e.nome.slice(0, 10) + "…" : e.nome;
  const a = b(`cor.${e.p}`);
  return a.charAt(0).toUpperCase() + a.slice(1);
}
const $r = (t) => t.eu ? b("tribe.you") : t.nome, qd = (t) => Qe(`titulo.${t.tribos[t.me]?.era ?? 0}`, t.tribos[t.me]?.civ);
function P1(t, e, a) {
  return t === "vitoria" ? a.contraGente ? b("med.vitoria.gente") : b("med.vitoria.d", { dif: b(`diff.${Math.min(2, Math.max(0, a.dificuldade))}`) }) : t === "eras" ? Qe(`med.eras.d.${e}`, a.tribos[a.me]?.civ) : t === "maravilha" ? Qe(`med.maravilha.d${e}`, a.tribos[a.me]?.civ) : Jo(`med.${t}.d`, e);
}
const Jo = (t, e, a = {}) => b(e === 1 && b(`${t}1`) !== `${t}1` ? `${t}1` : t, { n: Ke(e), ...a }), Od = (t) => ii.find((e) => e.key === t)?.icone ?? "medalha";
function I1(t) {
  if (!t.ganhas.length) return "";
  const e = t.ganhas.filter((o) => o.nova).length, a = t.ganhas.slice(0, 8);
  return `<div class="meds-curtas" aria-label="${Rt(b(t.ganhas.length === 1 ? "fim.medalha1" : "fim.medalhas", { n: t.ganhas.length }))}">` + a.map((o, s) => `<span class="med-mini n${o.nivel}" style="--i:${s}" title="${Rt(b(`med.${o.key}`))}">${i0(Od(o.key), o.nivel)}</span>`).join("") + (t.ganhas.length > a.length ? `<span class="med-mais">+${t.ganhas.length - a.length}</span>` : "") + `</div><p class="muted small">${b(t.ganhas.length === 1 ? "fim.medalha1" : "fim.medalhas", { n: t.ganhas.length })}${e ? ` · <b class="nova">${b(e === 1 ? "fim.nova1" : "fim.novas", { n: e })}</b>` : ""}</p>`;
}
function R1(t, e, a, o, s = !1) {
  const i = t.tribos[t.me], r = [qd(t), b("pause.time", { m: t.minutos }), t.online ? b("online.jogar") : b(`diff.${t.dificuldade}`)].join(" · "), n = wd.map((c) => `<button data-aba="${c}" role="tab" aria-selected="${a.aba === c}">${b(`estat.aba.${c}`)}</button>`).join(""), l = a.aba === "resumo" ? w1(t, e) : a.aba === "comparar" ? O1(t) : F1(t, a);
  return `<div class="screen end estat ${t.resultado}"><div class="card panel estat-card">
    <div class="estat-cab"><div class="estat-top"><h2>${Rt(o)}</h2><p class="muted">${Rt(r)}</p></div>
    <div class="seg abas" role="tablist" aria-label="${b("estat.t")}">${n}</div></div>
    <div class="estat-corpo aba-${a.aba}" id="estat-corpo">${t.t0 > 0 ? `<p class="muted small parcial">${b("estat.parcial", { m: Ja(t.t0) })}</p>` : ""}${i ? l : ""}</div>
    <div class="estat-pe">${s ? `<button id="btn-sair-partida" class="big">${b("online.sair")}</button><button id="btn-olhar-partida" class="big primary">${b("online.olhar")}</button>` : `<button id="btn-fim-menu" class="big primary">${b("end.menu")}</button><button id="btn-continuar-olhando" class="big">${b("end.watch")}</button>`}</div>
  </div></div>`;
}
function w1(t, e) {
  const a = t.tribos[t.me], o = a.c, s = new Set(e.recordes), i = e.ganhas.length ? `<div class="meds">${e.ganhas.map((f, m) => `<div class="med n${f.nivel}${f.nova ? " nova" : ""}" style="--i:${m}">${i0(Od(f.key), f.nivel)}<div><b>${b(`med.${f.key}`)}</b><small>${Rt(P1(f.key, f.valor, t))}</small>${f.nova ? `<em>${b("estat.nova")}</em>` : ""}</div></div>`).join("")}</div>` : `<p class="muted">${b("estat.semMedalha")}</p>`, r = (f, m, g, p = "", v) => `<div class="tile">${pe(f)}<div><span class="tile-l">${m}</span><span class="tile-v">${g}</span>${p ? `<span class="tile-d">${p}</span>` : ""}${v && s.has(v) ? `<em class="rec">${b("estat.recorde")}</em>` : ""}</div></div>`, n = ["food", "wood", "stone", "metal", "coins"].map((f, m) => ({ k: f, n: Math.floor(o[X.comida + m] / 100) })).filter((f) => f.n > 0).map((f) => `<span class="res-mini">${pe(f.k)}${Ke(f.n)}</span>`).join(""), l = a.favorita >= 0 ? `${b(`unit.${H[a.favorita].key}`)} ×${a.favN}` : "-", c = a.perdeu ? `<p class="estat-res">${Rt(b("estat.perdeuEm", { m: Ja(a.fim) }))}${a.por >= 0 ? " · " + Rt(b("estat.perdeuPor", { p: q1(t, a.por) })) : ""}</p>` : "", d = [
    r("army", b("estat.tropas"), Ke(o[X.tropas])),
    r("warrior", b("estat.derrotou"), Ke(o[X.derrotou] + o[X.barbaros]), o[X.barbaros] ? Jo("estat.derrotou.d", o[X.barbaros]) : "", "derrotou"),
    r("cancel", b("estat.perdidas"), Ke(o[X.perdT] + o[X.perdC]), b("estat.perdidas.d", { t: Jo("estat.nTropas", o[X.perdT]), c: Jo("estat.nColetores", o[X.perdC]) })),
    r("build", b("estat.constr"), Ke(o[X.constr]), o[X.muros] ? Jo("estat.constr.d", o[X.muros]) : "", "construiu"),
    r("ram", b("estat.derrB"), Ke(o[X.derrB]), o[X.acamp] ? Jo("estat.derrB.d", o[X.acamp]) : ""),
    r("house", b("estat.perdB"), Ke(o[X.perdB])),
    r("food", b("estat.juntou"), Ke(a.juntado), n, "juntou"),
    r("pop", b("estat.exercito"), Ke(o[X.maxTropa]), b("estat.exercito.d", { n: Ke(o[X.maxPop]) }), "exercito"),
    r("villager", b("estat.coletores"), Ke(o[X.coletores])),
    r("hunter", b("estat.caca"), Ke(o[X.caca])),
    r("season.3", b("estat.invernos"), Ke(o[X.invernos])),
    r("bussola", b("estat.mapa"), `${a.descoberto}%`),
    r(a.favorita >= 0 ? H[a.favorita].key : "army", b("estat.favorita"), Rt(l))
  ].join(""), h = a.eras.map((f, m) => ({ tk: f, n: m })).filter((f) => f.n <= a.era && f.n > 0).map((f) => `<li>${pe("ageup")}<span>${Qe(`era.${f.n}`, a.civ)}</span><b>${f.tk >= 0 ? b("estat.aosMin", { m: Ja(f.tk) }) : "-"}</b></li>`).join("");
  return `<section class="fim-sec"><h3>${b("estat.medalhas")}</h3>${i}${e.guardou ? "" : `<p class="muted small">${b("estat.naoGuardou")}</p>`}</section>
    <section class="fim-sec"><h3>${b("estat.suaTribo")}</h3>${c}<div class="tiles">${d}</div></section>
    ${h ? `<section class="fim-sec"><h3>${b("estat.eras")}</h3><ol class="eras-fim">${h}${s.has("era") ? `<li class="rec-li"><em class="rec">${b("estat.recorde")}</em></li>` : ""}</ol></section>` : ""}`;
}
function q1(t, e) {
  const a = t.tribos[e];
  return a ? $r(a) : b("tribe.6");
}
function O1(t) {
  const e = t.tribos, a = [
    { k: "era", v: (r) => r.era, txt: (r) => Qe(`era.${r.era}`, r.civ), mais: !0 },
    { k: "tropas", v: (r) => r.c[X.tropas], mais: !0 },
    { k: "coletores", v: (r) => r.c[X.coletores], mais: !0 },
    { k: "derrotou", v: (r) => r.c[X.derrotou] + r.c[X.barbaros], mais: !0 },
    { k: "perdidas", v: (r) => r.c[X.perdT] + r.c[X.perdC] },
    { k: "constr", v: (r) => r.c[X.constr], mais: !0 },
    { k: "muros", v: (r) => r.c[X.muros], mais: !0 },
    { k: "derrB", v: (r) => r.c[X.derrB], mais: !0 },
    { k: "perdB", v: (r) => r.c[X.perdB] },
    { k: "juntou", v: (r) => r.juntado, mais: !0 },
    { k: "exercito", v: (r) => r.c[X.maxTropa], mais: !0 },
    { k: "pop", v: (r) => r.c[X.maxPop], mais: !0 },
    { k: "caca", v: (r) => r.c[X.caca], mais: !0 },
    { k: "mapa", v: (r) => r.descoberto, txt: (r) => `${r.descoberto}%`, mais: !0 }
  ], o = `<tr><th scope="col"></th>${e.map((r) => `<th scope="col" class="${r.eu ? "eu" : ""}">${r0(r.p)}<span>${Rt($r(r))}</span>${r.aliado ? `<small>${b("estat.aliado")}</small>` : ""}</th>`).join("")}</tr>`, s = `<tr><th scope="row">${b("estat.resultado")}</th>${e.map((r) => `<td class="${r.eu ? "eu" : ""}">${Rt(r.perdeu ? b("estat.perdeuEm", { m: Ja(r.fim) }) : t.resultado === "victory" && (r.eu || r.aliado) ? b("estat.venceu") : b("estat.ateFim"))}</td>`).join("")}</tr>`, i = a.map((r) => {
    const n = e.map(r.v), l = Math.max(...n), c = r.mais && l > 0 && n.filter((d) => d === l).length === 1;
    return `<tr><th scope="row">${b(`estat.${r.k}`)}</th>${e.map((d, h) => `<td class="${d.eu ? "eu" : ""}">${r.txt ? Rt(r.txt(d)) : Ke(n[h])}${c && n[h] === l ? ` <span class="estrela" title="${b("estat.melhor")}" aria-label="${b("estat.melhor")}">★</span>` : ""}</td>`).join("")}</tr>`;
  }).join("");
  return `<p class="muted small">${b("estat.comparar.d")}</p><div class="tabela-wrap"><table class="comp">${o}${s}${i}</table></div>`;
}
function N1(t) {
  const e = t.vit[0] + t.vit[1] + t.vit[2], a = ii.map((s) => {
    const [i, r] = t.m[s.key] ?? [0, 0], n = i, l = b(`med.${s.key}.como`, { b: Ke(s.niveis[0]), p: Ke(s.niveis[1]), o: Ke(s.niveis[2]) });
    return `<div class="med n${n}${n ? "" : " falta"}">${i0(s.icone, n)}<div><b>${b(`med.${s.key}`)}</b><small>${n ? `${b(`med.nivel.${n}`)} · ${b("med.vezes", { n: r })}` : b("med.falta")}</small><small class="como">${Rt(l)}</small></div></div>`;
  }).join(""), o = s0.filter((s) => (t.r[s] ?? 0) > 0).map((s) => `<li><span>${b(`rec.${s}`)}</span><b>${s === "era" ? b(`era.${t.r[s]}`) : Ke(t.r[s])}</b></li>`).join("");
  return `<div class="screen start medalhas"><div class="card panel med-card">
    <h2>${b("med.t")}</h2>
    <p class="muted small">${b("med.d")} · ${b(t.jogos === 1 ? "med.jogos1" : "med.jogos", { n: t.jogos })}${e ? ` · ${b("med.vit", { f: t.vit[0], n: t.vit[1], d: t.vit[2] })}` : ""}</p>
    <div class="colecao">${a}</div>
    ${o ? `<h3>${b("med.recordes")}</h3><ul class="recordes">${o}</ul>` : ""}
    <button id="btn-medalhas-voltar" class="big primary">${b("menu.back")}</button>
  </div></div>`;
}
function Di(t, e, a, o, s, i = zr[t]) {
  const r = S1[t] ?? "circulo", d = `fill="${s ? i : Ul}" stroke="${s ? Ul : i}" stroke-width="2"`;
  return r === "quadrado" ? `<rect x="${(e - o).toFixed(1)}" y="${(a - o).toFixed(1)}" width="${2 * o}" height="${2 * o}" rx="1.5" ${d}/>` : r === "triangulo" ? `<path d="M${e.toFixed(1)} ${(a - o * 1.2).toFixed(1)}L${(e + o * 1.15).toFixed(1)} ${(a + o * 0.85).toFixed(1)}H${(e - o * 1.15).toFixed(1)}Z" ${d}/>` : r === "losango" ? `<path d="M${e.toFixed(1)} ${(a - o * 1.25).toFixed(1)}L${(e + o * 1.1).toFixed(1)} ${a.toFixed(1)}L${e.toFixed(1)} ${(a + o * 1.25).toFixed(1)}L${(e - o * 1.1).toFixed(1)} ${a.toFixed(1)}Z" ${d}/>` : `<circle cx="${e.toFixed(1)}" cy="${a.toFixed(1)}" r="${o}" ${d}/>`;
}
function r0(t) {
  return `<svg class="chave" viewBox="0 0 22 12" aria-hidden="true"><path d="M1 6h20" stroke="${zr[t]}" stroke-width="2" stroke-linecap="round"/>${Di(t, 11, 6, 3.5, !0)}</svg>`;
}
const Nd = (t) => {
  const e = Math.pow(10, Math.floor(Math.log10(Math.max(t, 1e-9)))), a = t / e;
  return (a <= 1 ? 1 : a <= 2 ? 2 : a <= 2.5 ? 2.5 : a <= 5 ? 5 : 10) * e;
};
function $n(t) {
  if (t < 1e4) return Ke(t);
  const e = t / 1e3, a = (Number.isInteger(e) ? e : Math.round(e * 10) / 10).toLocaleString(_t() === "pt" ? "pt-BR" : "en-US");
  return _t() === "pt" ? `${a} mil` : `${a}K`;
}
function Bd(t) {
  const e = /* @__PURE__ */ new Set();
  for (const a of t.tribos) for (const o of a.ts) e.add(o);
  return [...e].sort((a, o) => a - o);
}
function n0(t, e, a) {
  const o = t.ts, s = t.v[e];
  if (!o.length || a > o[o.length - 1] || a < o[0]) return null;
  let i = 0;
  for (; i < o.length - 1 && o[i + 1] < a; ) i++;
  if (o[i] === a || i === o.length - 1) return s[i];
  const r = o[i], n = o[i + 1];
  return a >= n ? s[i + 1] : s[i] + (s[i + 1] - s[i]) * (a - r) / (n - r);
}
function Fd(t, e, a, o) {
  let s = 0;
  for (const d of t.tribos) for (const h of d.v[e]) h > s && (s = h);
  const i = Nd(Math.max(1, s) / 4), r = Math.max(i, Math.ceil(Math.max(1, s) / i) * i), n = t.t0, l = Math.max(t.tick, t.t0 + ot), c = Math.max(30, 10 + $n(r).length * 7);
  return { W: a, H: o, L: c, R: 92, T: 12, B: 26, x0: n, x1: l, ymax: r };
}
const Zo = (t, e) => t.L + (e - t.x0) / (t.x1 - t.x0) * (t.W - t.L - t.R), ko = (t, e) => t.T + (1 - e / t.ymax) * (t.H - t.T - t.B);
function B1(t, e, a, o) {
  const s = Fd(t, e, a, o), i = [];
  i.push(`<svg class="graf-svg" width="${a}" height="${o}" viewBox="0 0 ${a} ${o}" aria-hidden="true">`);
  const r = Nd(s.ymax / 4);
  for (let m = 0; m <= s.ymax + 1e-9; m += r) {
    const g = ko(s, m).toFixed(1);
    i.push(`<line x1="${s.L}" x2="${s.W - s.R}" y1="${g}" y2="${g}" class="${m === 0 ? "eixo" : "grade"}"/>`), i.push(`<text x="${s.L - 6}" y="${(ko(s, m) + 4).toFixed(1)}" text-anchor="end" class="tick">${$n(m)}</text>`);
  }
  const n = (s.x1 - s.x0) / ot, l = Math.max(2, Math.floor((s.W - s.L - s.R) / 54)), c = [1, 2, 5, 10, 15, 20, 30, 60, 120, 240].find((m) => n / m <= l) ?? 480;
  for (let m = Math.ceil(Ja(s.x0) / c) * c; m * ot <= s.x1; m += c) {
    const g = Zo(s, m * ot);
    g < s.L - 1 || (i.push(`<line x1="${g.toFixed(1)}" x2="${g.toFixed(1)}" y1="${s.H - s.B}" y2="${s.H - s.B + 4}" class="eixo"/>`), i.push(`<text x="${g.toFixed(1)}" y="${s.H - s.B + 16}" text-anchor="middle" class="tick">${m}</text>`));
  }
  i.push(`<text x="${s.W - s.R + 6}" y="${s.H - s.B + 16}" class="tick">${b("estat.minutos")}</text>`);
  const d = t.tribos.slice().sort((m, g) => (m.eu ? 1 : 0) - (g.eu ? 1 : 0));
  for (const m of d) {
    if (!m.ts.length) continue;
    const g = m.ts.map((p, v) => `${v ? "L" : "M"}${Zo(s, p).toFixed(1)} ${ko(s, m.v[e][v]).toFixed(1)}`).join("");
    i.push(`<path d="${g}" fill="none" stroke="${zr[m.p]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`);
  }
  for (const m of d) {
    m.eras.forEach((p, v) => {
      if (v < 1 || p < s.x0 || p > s.x1) return;
      const M = n0(m, e, p);
      M !== null && i.push(Di(m.p, Zo(s, p), ko(s, M), 4, !0));
    });
    const g = m.ts.length - 1;
    g >= 0 && i.push(Di(m.p, Zo(s, m.ts[g]), ko(s, m.v[e][g]), 5, !m.perdeu));
  }
  const h = [], f = t.tribos.slice().sort((m, g) => (g.eu ? 1 : 0) - (m.eu ? 1 : 0) || (m.perdeu ? 1 : 0) - (g.perdeu ? 1 : 0));
  for (const m of f) {
    const g = m.ts.length - 1;
    if (g < 0) continue;
    const p = Zo(s, m.ts[g]) + 9, v = ko(s, m.v[e][g]) + 4, M = (A) => A.length * 6.6 + 4;
    let k = m.perdeu ? Fi(t, m) : `${Fi(t, m)} ${$n(Math.round(m.v[e][g]))}`;
    p + M(k) > s.W - 2 && (k = Fi(t, m));
    const x = [p, v - 11, p + M(k), v + 3];
    x[2] > s.W - 2 || x[1] < 0 || h.some((A) => x[0] < A[2] && x[2] > A[0] && x[1] < A[3] && x[3] > A[1]) || (h.push(x), i.push(`<text x="${p.toFixed(1)}" y="${v.toFixed(1)}" class="rot${m.eu ? " eu" : ""}">${Rt(k)}</text>`));
  }
  return i.push(`<g class="mira" visibility="hidden"><line class="mira-l" y1="${s.T}" y2="${s.H - s.B}"/>${t.tribos.map((m) => `<g class="mira-p" data-p="${m.p}">${Di(m.p, 0, 0, 5, !0)}</g>`).join("")}</g>`), i.push("</svg>"), i.join("");
}
function F1(t, e) {
  const a = e.serie, o = b(`estat.serie.${wo[a]}`), s = wo.map((r, n) => `<button data-grafico="${n}" aria-pressed="${n === a}">${b(`estat.serie.${r}`)}</button>`).join(""), i = t.tribos.map((r) => `<span class="leg${r.eu ? " eu" : ""}">${r0(r.p)}${Rt($r(r))}${r.perdeu ? ` <small>${Rt(b("estat.fora", { m: Ja(r.fim) }))}</small>` : ""}</span>`).join("");
  return `<div class="graf-barra"><div class="seg series" role="group" aria-label="${b("estat.aba.grafico")}">${s}</div>
    <button id="btn-grafico-tabela" class="link">${pe(e.tabela ? "grafico" : "menu")}<span>${b(e.tabela ? "estat.verGrafico" : "estat.verTabela")}</span></button></div>
    <div class="legenda">${i}</div>
    ${e.tabela ? D1(t, a) : `<div class="graf" id="graf" tabindex="0" role="img" aria-label="${Rt(b("estat.graf.aria", { s: o }))}"><div class="graf-tip" id="graf-tip" hidden></div></div>`}
    <p class="muted small graf-d">${b(`estat.serie.${wo[a]}.d`)}</p>`;
}
function D1(t, e) {
  const a = Bd(t), o = Math.max(1, Math.ceil(a.length / 12)), s = a.filter((n, l) => l % o === 0);
  s[s.length - 1] !== a[a.length - 1] && s.push(a[a.length - 1]);
  const i = `<tr><th scope="col">${b("estat.minutos")}</th>${t.tribos.map((n) => `<th scope="col" class="${n.eu ? "eu" : ""}">${r0(n.p)}<span>${Rt($r(n))}</span></th>`).join("")}</tr>`, r = s.map((n) => `<tr><th scope="row">${Ja(n)}</th>${t.tribos.map((l) => {
    const c = n0(l, e, n);
    return `<td class="${l.eu ? "eu" : ""}">${c === null ? "-" : Ke(Math.round(c))}</td>`;
  }).join("")}</tr>`).join("");
  return `<div class="tabela-wrap"><table class="comp graf-tab">${i}${r}</table></div>`;
}
function L1(t, e, a) {
  const o = t.querySelector("#graf");
  if (!o) return;
  const s = Math.max(260, Math.floor(o.clientWidth)), i = Math.max(150, Math.floor(o.clientHeight)), r = o.querySelector("#graf-tip");
  o.insertAdjacentHTML("afterbegin", B1(e, a, s, i));
  const n = o.querySelector("svg"), l = Fd(e, a, s, i), c = Bd(e), d = n.querySelector(".mira"), h = n.querySelector(".mira-l");
  let f = -1;
  const m = (v) => {
    if (v < 0 || v >= c.length) return;
    f = v;
    const M = c[v], k = Zo(l, M);
    h.setAttribute("x1", k.toFixed(1)), h.setAttribute("x2", k.toFixed(1)), d.setAttribute("visibility", "visible");
    const x = e.tribos.map((T) => ({ tr: T, v: n0(T, a, M) }));
    n.querySelectorAll(".mira-p").forEach((T) => {
      const P = x[Number(T.dataset.p)];
      if (!P || P.v === null) {
        T.setAttribute("visibility", "hidden");
        return;
      }
      T.setAttribute("visibility", "visible"), T.setAttribute("transform", `translate(${k.toFixed(1)} ${ko(l, P.v).toFixed(1)})`);
    }), r.textContent = "";
    const A = document.createElement("p");
    A.className = "tip-h", A.textContent = v === c.length - 1 ? b("estat.fimEm", { m: Ja(M) }) : b("estat.minuto", { m: Ja(M) }), r.appendChild(A);
    for (const T of x.slice().sort((P, R) => (R.tr.eu ? 1 : 0) - (P.tr.eu ? 1 : 0) || (R.v ?? -1) - (P.v ?? -1))) {
      const P = document.createElement("p");
      P.className = "tip-r", P.insertAdjacentHTML("afterbegin", `<svg class="chave-l" viewBox="0 0 14 4" aria-hidden="true"><path d="M1 2h12" stroke="${zr[T.tr.p]}" stroke-width="2.5" stroke-linecap="round"/></svg>`);
      const R = document.createElement("b");
      R.textContent = T.v === null ? b("estat.foraCurto") : Ke(Math.round(T.v)), P.appendChild(R);
      const N = document.createElement("span");
      N.textContent = Fi(e, T.tr), P.appendChild(N), r.appendChild(P);
    }
    r.hidden = !1;
    const C = r.offsetWidth, z = k + 12 + C > s ? k - 12 - C : k + 12;
    r.style.left = `${Math.max(0, z)}px`, r.style.top = `${l.T}px`;
  }, g = () => {
    d.setAttribute("visibility", "hidden"), r.hidden = !0, f = -1;
  }, p = (v) => {
    const M = n.getBoundingClientRect(), k = v - M.left, x = l.x0 + (k - l.L) / (l.W - l.L - l.R) * (l.x1 - l.x0);
    let A = 0;
    for (let C = 1; C < c.length; C++) Math.abs(c[C] - x) < Math.abs(c[A] - x) && (A = C);
    return A;
  };
  o.onpointermove = (v) => {
    (v.pointerType === "mouse" || v.buttons) && m(p(v.clientX));
  }, o.onpointerdown = (v) => m(p(v.clientX)), o.onpointerleave = (v) => {
    v.pointerType === "mouse" && g();
  }, o.onkeydown = (v) => {
    v.key === "ArrowRight" || v.key === "ArrowLeft" ? (v.preventDefault(), m(f < 0 ? c.length - 1 : Math.max(0, Math.min(c.length - 1, f + (v.key === "ArrowRight" ? 1 : -1))))) : v.key === "Escape" && g();
  }, o.onfocus = () => {
    f < 0 && m(c.length - 1);
  };
}
const Vl = /* @__PURE__ */ new WeakMap();
function l0(t) {
  let e = Vl.get(t);
  if (!e) {
    const a = t.sampleRate * 2, o = t.createBuffer(1, a, t.sampleRate), s = o.getChannelData(0);
    let i = 22222;
    for (let r = 0; r < a; r++)
      i = i * 16807 % 2147483647, s[r] = i / 10737418235e-1 - 1;
    e = { noise: o, pluck: /* @__PURE__ */ new Map() }, Vl.set(t, e);
  }
  return e;
}
function pa(t, e, a) {
  const o = t.createBufferSource();
  return o.buffer = l0(t).noise, o.loop = !0, o.start(e, e * 7.31 % 1.5), o.stop(e + a + 0.05), o;
}
function Ge(t, e, a, o, s, i = 0) {
  const r = t.createGain(), n = Math.max(2e-4, a);
  return r.gain.value = 1e-4, r.gain.setValueAtTime(1e-4, e), r.gain.exponentialRampToValueAtTime(n, e + o), i && r.gain.setValueAtTime(n, e + o + i), r.gain.exponentialRampToValueAtTime(1e-4, e + o + i + s), r;
}
function He(t, e, a, o = 1) {
  const s = t.createBiquadFilter();
  return s.type = e, s.frequency.value = a, s.Q.value = o, s;
}
function _e(t, e, a, o, s) {
  const i = t.createOscillator();
  return i.type = e, i.frequency.setValueAtTime(a, o), i.start(o), i.stop(o + s + 0.05), i;
}
function xe(...t) {
  for (let e = 0; e < t.length - 1; e++) t[e].connect(t[e + 1]);
  return t[t.length - 1];
}
function Ie(t, e, a, o, s, i, r, n, l = 4e-3) {
  const c = _e(t, o, s, a, r);
  c.frequency.exponentialRampToValueAtTime(Math.max(20, i), a + r), xe(c, Ge(t, a, n, l, r), e);
}
function fe(t, e, a, o, s, i, r, n, l = 3e-3) {
  xe(pa(t, a, r + l), He(t, o, s, i), Ge(t, a, n, l, r), e);
}
function Si(t, e, a, o, s) {
  const i = pa(t, a, s.dur), r = He(t, "bandpass", s.f, 3), n = t.createGain(), l = _e(t, "sine", s.lfo[0], a, s.dur), c = t.createGain();
  return l.frequency.linearRampToValueAtTime(s.lfo[1], a + s.dur * 0.9), c.gain.value = 0.5, n.gain.value = 0.5, l.connect(c).connect(n.gain), xe(i, r, n, Ge(t, a, 0.1 * o, s.dur * 0.22, s.dur * 0.73), e), fe(t, e, a + s.snapAt, "bandpass", s.snapF, 2, 0.03, (s.snap ?? 0.08) * o), Math.max(s.dur, s.snapAt + 0.06);
}
function ut(t, e, a, o, s, i = [1, 2.4, 3.6, 5.1], r = 1.6) {
  i.forEach((n, l) => xe(_e(t, "sine", o * n, a, r), Ge(t, a, s / (1 + l * 0.9), 3e-3, r / (1 + l * 0.6)), e));
}
function j1(t, e, a, o, s, i) {
  const r = _e(t, "sine", o, a, i), n = _e(t, "sine", o * 1.4, a, i), l = t.createGain();
  l.gain.setValueAtTime(o * 1.6, a), l.gain.exponentialRampToValueAtTime(o * 0.1, a + i), n.connect(l).connect(r.frequency), xe(r, Ge(t, a, s, 2e-3, i), e);
  for (const [c, d] of [[2.756, 0.5], [5.404, 0.3], [8.933, 0.18]]) for (const h of [1, 1.007]) xe(_e(t, "sine", o * c * h, a, i * 0.7), Ge(t, a, s * d * 0.5, 2e-3, i * (0.7 - c * 0.04)), e);
}
function Tr(t, e) {
  const a = Math.round(e * 10), o = l0(t);
  let s = o.pluck.get(a);
  if (s) return s;
  const i = t.sampleRate, r = Math.floor(i * 1.8), n = Math.max(2, Math.round(i / e));
  s = t.createBuffer(1, r, i);
  const l = s.getChannelData(0), c = new Float32Array(n);
  let d = a * 7 + 1;
  for (let h = 0; h < n; h++)
    d = d * 16807 % 2147483647, c[h] = (d / 10737418235e-1 - 1) * 0.6;
  for (let h = 0, f = 0; h < r; h++) {
    const m = c[f], g = c[(f + 1) % n];
    c[f] = 0.996 * 0.5 * (m + g), l[h] = m, f = (f + 1) % n;
  }
  return o.pluck.set(a, s), s;
}
function _1(t, e, a, o, s, i = 2600, r = 1.6) {
  const n = t.createBufferSource();
  n.buffer = Tr(t, o), n.start(a), n.stop(a + r), xe(n, He(t, "lowpass", i, 0.7), Ge(t, a, s, 2e-3, r), e);
}
function Ft(t, e, a, o, s, i, r, n, l = "sawtooth") {
  const c = t.createOscillator();
  c.type = l, c.frequency.setValueAtTime(s[0][1], a);
  for (const [m, g] of s.slice(1)) c.frequency.linearRampToValueAtTime(g, a + m);
  const d = t.createOscillator(), h = t.createGain();
  d.frequency.value = r[0], h.gain.value = r[1], d.connect(h).connect(c.frequency), c.start(a), c.stop(a + o + 0.05), d.start(a), d.stop(a + o + 0.05);
  const f = Ge(t, a, n, Math.min(0.05, o * 0.2), o * 0.8, o * 0.1);
  for (const [m, g] of i) {
    const p = t.createGain();
    p.gain.value = g, xe(c, He(t, "bandpass", m, 6), p, f);
  }
  f.connect(e);
}
function Ei(t) {
  const e = t.createBufferSource();
  return e.buffer = l0(t).noise, e.loop = !0, e.start(), e;
}
function Tn(t, e, a, o, s) {
  const i = 3 + s % 4, r = 2600 + s * 137 % 1600;
  for (let n = 0; n < i; n++) {
    const l = a + n * (0.07 + (s + n) % 3 * 0.02), c = r * (1 + (s * (n + 3) % 7 - 3) * 0.06), d = _e(t, "sine", c, l, 0.07);
    d.frequency.exponentialRampToValueAtTime(c * (n % 2 ? 0.8 : 1.35), l + 0.06), xe(d, Ge(t, l, 0.05 * o, 0.01, 0.05), e);
  }
  return i * 0.1;
}
const Pi = (t) => 440 * Math.pow(2, (t - 69) / 12), Kt = {
  // interface
  "ui.click": (t, e, a, o) => (Ie(t, e, a, "sine", 700, 420, 0.05, 0.2 * o), fe(t, e, a, "bandpass", 2400, 2, 0.025, 0.06 * o), 0.08),
  "ui.denied": (t, e, a, o) => {
    const s = _e(t, "sine", 240, a, 0.15);
    return s.frequency.exponentialRampToValueAtTime(170, a + 0.14), xe(s, He(t, "lowpass", 900), Ge(t, a, 0.16 * o, 6e-3, 0.14), e), 0.16;
  },
  "sel.villager": (t, e, a, o) => (Ie(t, e, a, "triangle", 560, 480, 0.05, 0.12 * o), Ie(t, e, a + 0.07, "triangle", 700, 600, 0.05, 0.1 * o), 0.14),
  "sel.soldier": (t, e, a, o) => (Ie(t, e, a, "sine", 180, 90, 0.12, 0.24 * o), fe(t, e, a, "lowpass", 600, 1, 0.04, 0.1 * o), 0.14),
  "sel.building": (t, e, a, o) => (Ie(t, e, a, "sine", 300, 220, 0.08, 0.18 * o), Ie(t, e, a + 0.09, "sine", 300, 220, 0.08, 0.13 * o), 0.2),
  "order.move": (t, e, a, o) => (fe(t, e, a, "lowpass", 500, 1, 0.05, 0.13 * o), fe(t, e, a + 0.11, "lowpass", 450, 1, 0.05, 0.11 * o), 0.18),
  "order.work": (t, e, a, o) => (fe(t, e, a, "bandpass", 2600, 3, 0.03, 0.12 * o), Ie(t, e, a, "sine", 1500, 1300, 0.02, 0.05 * o), 0.05),
  "order.attack": (t, e, a, o) => (Ie(t, e, a, "sine", 150, 70, 0.18, 0.28 * o), fe(t, e, a, "lowpass", 800, 1, 0.05, 0.1 * o), 0.2),
  place: (t, e, a, o) => (Ie(t, e, a, "sine", 190, 85, 0.2, 0.3 * o), fe(t, e, a, "lowpass", 400, 1, 0.08, 0.12 * o), 0.22),
  "place.bad": (t, e, a, o) => {
    const s = _e(t, "triangle", 170, a, 0.17);
    return s.frequency.exponentialRampToValueAtTime(120, a + 0.16), xe(s, He(t, "lowpass", 900), Ge(t, a, 0.18 * o, 5e-3, 0.16), e), 0.18;
  },
  trained: (t, e, a, o) => (ut(t, e, a, 880, 0.14 * o, [1, 1.5], 0.35), 0.4),
  built: (t, e, a, o) => (Ie(t, e, a, "sine", 180, 100, 0.14, 0.2 * o), Ie(t, e, a + 0.12, "sine", 150, 90, 0.14, 0.18 * o), ut(t, e, a + 0.26, 1046, 0.09 * o, [1, 1.5], 0.6), 0.9),
  // D43: medalhas no fim da partida (o nível mais alto ganho): sininhos subindo, mais notas no ouro
  "medalha.1": (t, e, a, o) => (ut(t, e, a, 784, 0.09 * o, [1, 2.4, 3.6], 0.8), ut(t, e, a + 0.13, 1046, 0.08 * o, [1, 2.4, 3.6], 1), 1.2),
  "medalha.2": (t, e, a, o) => ([784, 988, 1175].forEach((s, i) => ut(t, e, a + i * 0.12, s, (0.085 - i * 8e-3) * o, [1, 2.4, 3.6], 0.9 + i * 0.2)), 1.5),
  "medalha.3": (t, e, a, o) => ([1046, 1318, 1568, 2093].forEach((s, i) => ut(t, e, a + i * 0.11, s, (0.08 - i * 8e-3) * o, [1, 2.4, 3.6], 0.9 + i * 0.2)), ut(t, e, a + 0.5, 2637, 0.04 * o, [1, 2.4], 1.4), 1.9),
  // M4: o Coliseu pronto (os címbalos, a fanfarra da tuba subindo e um sino)
  maravilha: (t, e, a, o) => (u0(t, e, a, 0.7 * o), [62, 66, 69, 74].forEach((s, i) => rr(t, e, a + 0.12 + i * 0.16, 440 * 2 ** ((s - 69) / 12), i === 3 ? 0.8 : 0.14, 0.7 * o)), ut(t, e, a + 0.75, 1175, 0.05 * o, [1, 2.4, 3.6], 1.2), 2),
  // avisos
  tech: (t, e, a, o) => (ut(t, e, a, 660, 0.15 * o, [1, 2, 2.76, 4.07], 1.6), ut(t, e, a + 0.18, 990, 0.1 * o, [1, 2, 2.76], 1.2), 1.8),
  metal: (t, e, a, o) => ([880, 1108, 1320].forEach((s, i) => ut(t, e, a + i * 0.11, s, 0.09 * o, [1, 2.4, 3.6], 0.9)), 1.2),
  horn: (t, e, a, o) => {
    const s = Ge(t, a, 0.2 * o, 0.18, 0.4, 0.9), i = He(t, "lowpass", 1100, 0.7);
    for (const [r, n] of [[98, 1], [98.7, 0.8], [147, 0.45]]) {
      const l = _e(t, "sawtooth", r, a, 1.6), c = t.createGain();
      c.gain.value = n, xe(l, c, i);
    }
    return xe(i, s, e), 1.6;
  },
  "drums.war": (t, e, a, o) => ([0, 0.45, 0.9, 1.2, 1.5, 1.95, 2.25, 2.55].forEach((s, i) => {
    Ie(t, e, a + s, "sine", 95, 55, 0.3, (0.12 + i * 0.025) * o), fe(t, e, a + s, "lowpass", 300, 1, 0.05, 0.06 * o);
  }), 2.9),
  gong: (t, e, a, o) => (ut(t, e, a, 110, 0.22 * o, [1, 1.44, 2.05, 2.84, 3.82], 3), fe(t, e, a, "lowpass", 2e3, 1, 0.05, 0.08 * o), 3),
  winter: (t, e, a, o) => {
    const s = pa(t, a, 1.8), i = He(t, "lowpass", 300, 0.8);
    return i.frequency.linearRampToValueAtTime(900, a + 0.8), i.frequency.linearRampToValueAtTime(300, a + 1.7), xe(s, i, Ge(t, a, 0.1 * o, 0.5, 1.2), e), ut(t, e, a + 0.3, 520, 0.1 * o, [1, 2.4, 3.6], 2), 2.3;
  },
  spring: (t, e, a, o) => {
    for (let s = 0; s < 5; s++) Tn(t, e, a + s * 0.22, o * 1.6, 3 + s * 5);
    return 1.6;
  },
  hunger: (t, e, a, o) => (xe(_e(t, "sine", 98, a, 1.1), Ge(t, a, 0.1 * o, 0.1, 0.9), e), xe(_e(t, "sine", 147, a, 1.1), Ge(t, a, 0.06 * o, 0.1, 0.9), e), 1.1),
  soft: (t, e, a, o) => (ut(t, e, a, 784, 0.07 * o, [1, 2], 0.5), 0.5),
  fair: (t, e, a, o) => {
    [587, 740, 880, 988, 880].forEach((s, i) => Lo(t, e, a + i * 0.14, s, 0.13, 0.1 * o));
    for (let s = 0; s < 4; s++) Js(t, e, a + s * 0.18, 0.5 * o);
    return 0.9;
  },
  // censo (eras romanas): moedas caindo na bolsa ("tlim-tlim") e o saquinho no fim
  coins: (t, e, a, o) => ([0, 0.08, 0.15, 0.25, 0.3, 0.41].forEach((s, i) => ut(t, e, a + s, [3e3, 3500, 3200, 3800, 3350, 4100][i], (0.09 - i * 8e-3) * o, [1, 1.47, 2.09], 0.22)), fe(t, e, a + 0.48, "lowpass", 600, 1, 0.07, 0.1 * o), 0.75),
  // festival romano do mês: o aulo toca uma frase de dança sobre o tímpano e o chocalho
  festa: (t, e, a, o) => {
    [[69, 0, 0.11], [74, 0.12, 0.11], [76, 0.24, 0.11], [78, 0.36, 0.11], [76, 0.48, 0.11], [74, 0.6, 0.4]].forEach(([s, i, r]) => c0(t, e, a + i, 440 * Math.pow(2, (s - 69) / 12), r, 0.4 * o)), [[0, 0], [0.24, 1], [0.36, 1], [0.48, 0], [0.72, 1]].forEach(([s, i]) => Ht(t, e, a + s, 110, (i ? 0.35 : 0.5) * o, i === 1));
    for (const s of [0.12, 0.36, 0.6, 0.84]) Js(t, e, a + s, 0.4 * o);
    return 1.2;
  },
  // trabalho
  "work.chop": (t, e, a, o) => (fe(t, e, a, "bandpass", 1100, 1.5, 0.05, 0.28 * o), Ie(t, e, a, "sine", 260, 170, 0.06, 0.18 * o), 0.08),
  "work.pick": (t, e, a, o) => (ut(t, e, a, 2100, 0.1 * o, [1, 1.45], 0.09), fe(t, e, a, "highpass", 3e3, 1, 0.015, 0.06 * o), 0.1),
  "work.pickMetal": (t, e, a, o) => (ut(t, e, a, 2600, 0.09 * o, [1, 1.5, 2.04], 0.2), fe(t, e, a, "highpass", 3e3, 1, 0.012, 0.05 * o), 0.2),
  "work.hoe": (t, e, a, o) => (fe(t, e, a, "lowpass", 350, 1, 0.09, 0.22 * o), Ie(t, e, a, "sine", 120, 80, 0.08, 0.12 * o), 0.1),
  "work.mallet": (t, e, a, o) => (Ie(t, e, a, "sine", 330, 240, 0.07, 0.22 * o), fe(t, e, a, "bandpass", 900, 1.5, 0.04, 0.1 * o), 0.08),
  "work.rustle": (t, e, a, o) => {
    for (const s of [0, 0.07, 0.15]) fe(t, e, a + s, "bandpass", 4e3, 1, 0.05, 0.06 * o);
    return 0.22;
  },
  "drop.wood": (t, e, a, o) => (Ie(t, e, a, "sine", 160, 110, 0.12, 0.2 * o), fe(t, e, a, "lowpass", 500, 1, 0.06, 0.1 * o), 0.14),
  "drop.stone": (t, e, a, o) => {
    for (let s = 0; s < 4; s++) fe(t, e, a + s * 0.035, "bandpass", 1500 + s * 200, 2, 0.03, 0.08 * o);
    return 0.18;
  },
  "drop.food": (t, e, a, o) => {
    for (const s of [0, 0.06]) fe(t, e, a + s, "bandpass", 2e3, 1, 0.06, 0.07 * o);
    return 0.14;
  },
  "drop.metal": (t, e, a, o) => (ut(t, e, a, 2600, 0.07 * o, [1, 1.5], 0.15), ut(t, e, a + 0.07, 2900, 0.06 * o, [1, 1.5], 0.15), 0.25),
  "tree.fall": (t, e, a, o) => {
    const s = _e(t, "sawtooth", 90, a, 0.45);
    return s.frequency.linearRampToValueAtTime(70, a + 0.45), xe(s, He(t, "bandpass", 400, 4), Ge(t, a, 0.05 * o, 0.05, 0.4), e), fe(t, e, a + 0.4, "lowpass", 700, 1, 0.7, 0.18 * o, 0.01), Ie(t, e, a + 0.4, "sine", 70, 45, 0.4, 0.16 * o), 1.2;
  },
  "res.crumble": (t, e, a, o) => {
    for (let s = 0; s < 5; s++) fe(t, e, a + s * 0.09, "lowpass", 900, 1, 0.08, (0.14 - s * 0.02) * o);
    return 0.55;
  },
  puff: (t, e, a, o) => (fe(t, e, a, "lowpass", 600, 0.7, 0.3, 0.15 * o, 0.02), Ie(t, e, a, "sine", 150, 100, 0.12, 0.05 * o), 0.34),
  "fall.animal": (t, e, a, o) => (Ie(t, e, a, "sine", 95, 50, 0.25, 0.22 * o), fe(t, e, a + 0.05, "lowpass", 600, 0.7, 0.3, 0.12 * o, 0.02), 0.4),
  crash: (t, e, a, o) => {
    fe(t, e, a, "lowpass", 1200, 0.8, 1.1, 0.26 * o, 0.01);
    for (const s of [0, 0.18, 0.36]) Ie(t, e, a + s, "sine", 80, 45, 0.25, 0.18 * o);
    return 1.2;
  },
  // batalha
  "hit.club": (t, e, a, o) => (Ie(t, e, a, "sine", 320, 210, 0.07, 0.26 * o), fe(t, e, a, "bandpass", 1600, 1.5, 0.04, 0.1 * o), 0.08),
  "hit.axe": (t, e, a, o) => (fe(t, e, a, "bandpass", 1e3, 2, 0.06, 0.26 * o), Ie(t, e, a, "sine", 240, 160, 0.06, 0.16 * o), 0.08),
  // espada: tinido de metal (pedido do dono, 20/11/2026), com o chiado da lâmina e a pancada por baixo
  "hit.sword": (t, e, a, o) => (j1(t, e, a, 1250, 0.07 * o, 0.55), fe(t, e, a, "highpass", 4500, 0.8, 0.05, 0.09 * o), Ie(t, e, a, "sine", 260, 170, 0.05, 0.1 * o), 0.55),
  "hit.spear": (t, e, a, o) => {
    const s = pa(t, a, 0.12), i = He(t, "bandpass", 2200, 2);
    return i.frequency.exponentialRampToValueAtTime(900, a + 0.1), xe(s, i, Ge(t, a, 0.12 * o, 0.01, 0.1), e), Ie(t, e, a + 0.08, "sine", 400, 300, 0.03, 0.08 * o), 0.13;
  },
  "hit.wall": (t, e, a, o) => (Ie(t, e, a, "sine", 200, 130, 0.09, 0.24 * o), fe(t, e, a, "lowpass", 700, 1, 0.05, 0.12 * o), 0.1),
  "hit.bite": (t, e, a, o) => (fe(t, e, a, "bandpass", 1500, 2, 0.04, 0.12 * o), Ie(t, e, a, "sine", 500, 300, 0.05, 0.08 * o), Ft(t, e, a, 0.18, [[0, 110], [0.18, 95]], [[400, 1]], [22, 8], 0.05 * o), 0.2),
  "hit.boar": (t, e, a, o) => (Ft(t, e, a, 0.1, [[0, 140], [0.1, 120]], [[500, 1], [1100, 0.4]], [30, 10], 0.1 * o), Ft(t, e, a + 0.13, 0.08, [[0, 130], [0.08, 115]], [[500, 1]], [30, 10], 0.08 * o), Ie(t, e, a, "sine", 120, 70, 0.12, 0.12 * o), 0.25),
  "hit.aurochs": (t, e, a, o) => (Ie(t, e, a, "sine", 100, 55, 0.2, 0.2 * o), fe(t, e, a, "bandpass", 700, 1.5, 0.12, 0.08 * o), 0.22),
  throw: (t, e, a, o) => {
    const s = pa(t, a, 0.36), i = He(t, "bandpass", 500, 1.2);
    return i.frequency.exponentialRampToValueAtTime(1600, a + 0.15), i.frequency.exponentialRampToValueAtTime(700, a + 0.34), xe(s, i, Ge(t, a, 0.1 * o, 0.08, 0.26), e), 0.36;
  },
  // arco, torre e funda soam parecidos (pedido do dono, 20/11/2026): o mesmo zunido, com o estalo da soltura
  bow: (t, e, a, o) => Si(t, e, a, o, { dur: 0.3, f: 1800, lfo: [16, 24], snapAt: 0, snapF: 2900, snap: 0.1 }),
  // a corda estala primeiro, depois a flecha zune
  tower: (t, e, a, o) => Si(t, e, a, o, { dur: 0.34, f: 1500, lfo: [13, 20], snapAt: 0, snapF: 2300, snap: 0.1 }),
  // como o arco, um pouco mais grave
  sling: (t, e, a, o) => Si(t, e, a, o, { dur: 0.45, f: 1400, lfo: [10, 18], snapAt: 0.42, snapF: 2500 }),
  // gira (o zunido tremula) e solta a pedra no fim
  // escorpião (virote grosso): o zunido do arco, mais grave, com o "toc" da madeira do braço batendo
  scorpio: (t, e, a, o) => (Ie(t, e, a, "sine", 260, 140, 0.08, 0.05 * o), Si(t, e, a, o, { dur: 0.42, f: 1e3, lfo: [9, 15], snapAt: 0, snapF: 1700, snap: 0.1 })),
  // balista (pedra grande): "tum" de madeira dos braços batendo na trave e o zunido grave da pedra saindo
  ballista: (t, e, a, o) => {
    Ie(t, e, a, "sine", 150, 70, 0.24, 0.3 * o), fe(t, e, a, "bandpass", 650, 1.5, 0.06, 0.12 * o);
    const s = pa(t, a + 0.04, 0.6), i = He(t, "bandpass", 350, 2);
    return i.frequency.setValueAtTime(350, a + 0.04), i.frequency.exponentialRampToValueAtTime(700, a + 0.3), i.frequency.exponentialRampToValueAtTime(400, a + 0.64), xe(s, i, Ge(t, a + 0.04, 0.08 * o, 0.14, 0.46), e), 0.7;
  },
  "arrow.hit": (t, e, a, o) => (Ie(t, e, a, "sine", 420, 260, 0.04, 0.16 * o), fe(t, e, a, "bandpass", 2200, 2, 0.03, 0.08 * o), 0.06),
  "spear.hit": (t, e, a, o) => (Ie(t, e, a, "sine", 300, 180, 0.06, 0.2 * o), fe(t, e, a, "bandpass", 1500, 2, 0.04, 0.08 * o), 0.08),
  "stone.hit": (t, e, a, o) => (fe(t, e, a, "bandpass", 2600, 4, 0.03, 0.16 * o), Ie(t, e, a, "sine", 950, 800, 0.02, 0.06 * o), 0.05),
  "ram.boom": (t, e, a, o) => (Ie(t, e, a, "sine", 72, 42, 0.55, 0.42 * o), fe(t, e, a, "lowpass", 350, 1, 0.4, 0.24 * o), fe(t, e, a + 0.02, "bandpass", 900, 2, 0.08, 0.08 * o), 0.6),
  "ram.creak": (t, e, a, o) => {
    const s = _e(t, "sawtooth", 140, a, 0.3);
    return s.frequency.linearRampToValueAtTime(120, a + 0.3), xe(s, He(t, "bandpass", 600, 5), Ge(t, a, 0.03 * o, 0.05, 0.25), e), 0.3;
  },
  // animais
  "animal.sheep": (t, e, a, o) => (Ft(t, e, a, 0.7, [[0, 330], [0.6, 300]], [[800, 1], [1800, 0.5], [2600, 0.2]], [7, 18], 0.07 * o), 0.7),
  "animal.horse": (t, e, a, o) => (Ft(t, e, a, 0.9, [[0, 500], [0.15, 900], [0.5, 700], [0.9, 450]], [[1e3, 1], [2200, 0.4]], [9, 40], 0.05 * o), 0.9),
  "animal.dog": (t, e, a, o) => {
    for (const s of [0, 0.16]) Ft(t, e, a + s, 0.1, [[0, 420], [0.09, 300]], [[900, 1], [1700, 0.5]], [0, 0], 0.08 * o);
    return 0.28;
  },
  "animal.wolf": (t, e, a, o) => (Ft(t, e, a, 0.45, [[0, 95], [0.45, 90]], [[350, 1]], [22, 6], 0.06 * o), 0.45),
  "animal.howl": (t, e, a, o) => {
    for (const [s, i] of [[0, 1], [0.28, 0.3]]) {
      const r = _e(t, "sine", 420, a + s, 1.6);
      r.frequency.linearRampToValueAtTime(620, a + s + 0.6), r.frequency.linearRampToValueAtTime(540, a + s + 1.5), xe(r, He(t, "lowpass", 1200), Ge(t, a + s, 0.05 * o * i, 0.25, 1.2, 0.1), e);
    }
    return 1.9;
  },
  "animal.boar": (t, e, a, o) => (Ft(t, e, a, 0.12, [[0, 125], [0.12, 110]], [[500, 1]], [28, 10], 0.07 * o), Ft(t, e, a + 0.16, 0.1, [[0, 120], [0.1, 105]], [[500, 1]], [28, 10], 0.06 * o), 0.28),
  "animal.aurochs": (t, e, a, o) => (Ft(t, e, a, 1, [[0, 120], [1, 100]], [[350, 1], [800, 0.4]], [4, 3], 0.07 * o), 1),
  "animal.deer": (t, e, a, o) => (fe(t, e, a, "bandpass", 1200, 2, 0.12, 0.07 * o), fe(t, e, a + 0.05, "bandpass", 600, 2, 0.1, 0.05 * o), 0.17),
  "animal.crow": (t, e, a, o) => {
    for (const s of [0, 0.3]) Ft(t, e, a + s, 0.18, [[0, 620], [0.18, 520]], [[1300, 1], [2600, 0.4]], [0, 0], 0.04 * o);
    return 0.5;
  },
  "animal.hooves": (t, e, a, o) => {
    for (const s of [0, 0.07, 0.2, 0.27])
      Ie(t, e, a + s, "sine", 180, 120, 0.04, 0.1 * o), fe(t, e, a + s, "lowpass", 900, 1, 0.02, 0.05 * o);
    return 0.32;
  },
  bird: (t, e, a, o) => Tn(t, e, a, o, 1 + Math.floor(a * 977 % 97)),
  // D47, os bichos do Nilo (sem susto: nada de rugido)
  // gazela: dois bufos curtos pelo nariz, o aviso que a manada dá quando vê alguém
  "animal.gazela": (t, e, a, o) => {
    for (const [s, i] of [[0, 1700], [0.2, 1500]])
      fe(t, e, a + s, "bandpass", i, 1.4, 0.08, 0.07 * o, 8e-3), Ft(t, e, a + s, 0.07, [[0, 560], [0.07, 470]], [[1300, 1]], [0, 0], 0.025 * o);
    return 0.3;
  },
  // crocodilo: o ronco grave e comprido que ele faz na água (baixinho)
  "animal.crocodilo": (t, e, a, o) => (Ft(t, e, a, 0.85, [[0, 64], [0.5, 58], [0.85, 52]], [[230, 1], [480, 0.35]], [11, 4], 0.07 * o), fe(t, e, a + 0.05, "lowpass", 280, 0.8, 0.7, 0.04 * o, 0.2), 0.9),
  // hipopótamo: a "risada": um bufo e uns roncos graves, cada vez mais rápidos (huh… huh-huh-huh)
  "animal.hipopotamo": (t, e, a, o) => (fe(t, e, a, "lowpass", 600, 0.8, 0.22, 0.06 * o, 0.02), [0.28, 0.58, 0.8, 0.96, 1.08].forEach((s, i) => Ft(t, e, a + s, 0.15, [[0, 150 - i * 6], [0.15, 118 - i * 6]], [[420, 1], [900, 0.35]], [0, 0], (0.075 - i * 8e-3) * o)), 1.25),
  // rã (o ambiente perto da água, no Nilo): "croc-croc"
  "animal.ra": (t, e, a, o) => {
    for (const s of [0, 0.17]) Ft(t, e, a + s, 0.1, [[0, 260], [0.1, 230]], [[700, 1], [1500, 0.5]], [38, 30], 0.05 * o, "square");
    return 0.28;
  },
  // D46, os avisos do Egito: a festa do mês (a flauta, as palmas, o sistro e o tambor), a pirâmide pronta (as duas
  // trombetas, como as de Tutancâmon, e o sistro) e o ataque (o toque de guerra da trombeta)
  "festa.eg": (t, e, a, o) => {
    [[74, 0, 0.11], [76, 0.12, 0.11], [77, 0.24, 0.11], [79, 0.36, 0.11], [77, 0.48, 0.11], [74, 0.6, 0.4]].forEach(([s, i, r]) => Lo(t, e, a + i, Pi(s), r, 0.65 * o));
    for (const s of [0, 0.24, 0.48, 0.72]) lr(t, e, a + s, 0.28 * o);
    for (const s of [0.12, 0.36, 0.6, 0.84]) us(t, e, a + s, 0.45 * o);
    return Ht(t, e, a, 110, 0.42 * o), Ht(t, e, a + 0.48, 110, 0.38 * o), 1.2;
  },
  "maravilha.eg": (t, e, a, o) => {
    for (const s of [0, 0.1, 0.2]) us(t, e, a + s, 0.8 * o);
    return [[57, 0.15, 0.25, 1], [62, 0.45, 0.25, 1], [69, 0.75, 0.9, 0.8], [62, 0.75, 0.9, 0.6]].forEach(([s, i, r, n]) => cr(t, e, a + i, Pi(s), r, 0.7 * n * o)), [50, 57, 62, 66].forEach((s, i) => nr(t, e, a + 0.75 + i * 0.05, Pi(s), 0.9 * o)), 2;
  },
  "horn.eg": (t, e, a, o) => ([[57, 0, 0.3], [62, 0.38, 0.3], [57, 0.76, 0.75]].forEach(([s, i, r]) => cr(t, e, a + i, Pi(s), r, 1.2 * o)), 1.6),
  // D47, a cheia do Nilo (no lugar do inverno): a água subindo (um "vuuum" de onda grave) e o sino
  cheia: (t, e, a, o) => {
    const s = pa(t, a, 2), i = He(t, "lowpass", 220, 0.9);
    return i.frequency.linearRampToValueAtTime(650, a + 1.1), i.frequency.linearRampToValueAtTime(260, a + 1.9), xe(s, i, Ge(t, a, 0.12 * o, 0.7, 1.2), e), ut(t, e, a + 0.4, 440, 0.1 * o, [1, 2.4, 3.6], 2), 2.4;
  }
}, G1 = {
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
  "animal.ra": 3
};
for (const [t, e] of Object.entries(G1)) {
  const a = Kt[t];
  Kt[t] = (o, s, i, r) => a(o, s, i, r * e);
}
function la(t, e, a, o, s) {
  Ie(t, e, a, "sine", o * 1.6, o, 0.4, 0.22 * s), fe(t, e, a, "lowpass", 400, 1, 0.05, 0.08 * s);
}
function Lo(t, e, a, o, s, i, r = 0.22) {
  const n = Ge(t, a, 0.13 * i, 0.05, 0.14, Math.max(0, s - 0.08)), l = _e(t, "sine", o, a, s + 0.3), c = _e(t, "triangle", o * 2, a, s + 0.3), d = t.createGain();
  d.gain.value = r;
  const h = _e(t, "sine", 5, a, s + 0.3), f = t.createGain();
  f.gain.setValueAtTime(0, a), f.gain.linearRampToValueAtTime(o * 6e-3, a + 0.2), h.connect(f), f.connect(l.frequency), f.connect(c.frequency), xe(l, n), xe(c, d, n), n.connect(e), xe(pa(t, a, s + 0.1), He(t, "bandpass", o * 2, 8), Ge(t, a, 0.02 * i, 0.03, 0.1, Math.max(0, s - 0.05)), e);
}
function H1(t, e, a, o, s, i) {
  Lo(t, e, a, o, s, i * 0.9, 0.05);
}
function U1(t, e, a, o, s) {
  _1(t, e, a, o, 0.2 * s);
}
function V1(t, e, a, o, s) {
  xe(_e(t, "sine", o, a, 0.4), Ge(t, a, 0.12 * s, 2e-3, 0.35), e), xe(_e(t, "sine", o * 2.92, a, 0.2), Ge(t, a, 0.04 * s, 2e-3, 0.15), e), fe(t, e, a, "bandpass", 3e3, 3, 0.01, 0.03 * s);
}
function Li(t, e, a, o, s) {
  ut(t, e, a, o, 0.08 * s, [1, 2.4, 3.6, 5.1], 2);
}
function Cn(t, e, a, o, s, i) {
  const r = He(t, "lowpass", o * 3, 0.8);
  r.frequency.linearRampToValueAtTime(o * 6, a + 0.15), r.frequency.linearRampToValueAtTime(o * 4, a + s);
  for (const n of [1, 1.004]) xe(_e(t, "sawtooth", o * n, a, s + 0.3), r);
  xe(r, Ge(t, a, 0.07 * i, 0.08, 0.2, Math.max(0, s - 0.1)), e);
}
function W1(t, e, a, o, s, i) {
  const r = He(t, "lowpass", 420, 0.7), n = t.createGain();
  n.gain.value = 1e-4, n.gain.setValueAtTime(1e-4, a), n.gain.linearRampToValueAtTime(0.05 * i, a + 1.5), n.gain.setValueAtTime(0.05 * i, a + Math.max(1.5, s - 1.5)), n.gain.linearRampToValueAtTime(1e-4, a + s);
  for (const l of [1, 1.5]) xe(_e(t, "sawtooth", o * l, a, s), r);
  xe(r, n, e);
}
function Js(t, e, a, o) {
  fe(t, e, a, "highpass", 5e3, 1, 0.06, 0.05 * o, 5e-3);
}
function Dd(t, e, a, o, s) {
  const i = [_e(t, "sawtooth", e, a, o), _e(t, "square", e, a, o)], r = t.createGain();
  r.gain.value = 0.35;
  const n = He(t, "lowpass", Math.min(3e3, s), 0.5), l = He(t, "peaking", 1200, 1.2);
  return l.gain.value = 6, i[0].connect(n), xe(i[1], r, n), n.connect(l), { o: i, out: l };
}
function c0(t, e, a, o, s, i) {
  const r = Dd(t, o, a, s + 0.3, o * 6), n = _e(t, "sine", 5.5, a, s + 0.3), l = t.createGain();
  for (const c of r.o)
    c.frequency.setValueAtTime(o * 0.97, a), c.frequency.exponentialRampToValueAtTime(o, a + 0.05);
  l.gain.setValueAtTime(0, a), l.gain.linearRampToValueAtTime(o * 5e-3, a + 0.4), n.connect(l);
  for (const c of r.o) l.connect(c.frequency);
  xe(r.out, Ge(t, a, 0.085 * i, 0.03, 0.12, Math.max(0, s - 0.05)), e), xe(pa(t, a, 0.1), He(t, "bandpass", Math.min(4e3, o * 4), 3), Ge(t, a, 0.012 * i, 8e-3, 0.07), e);
}
function Ld(t, e, a, o, s, i) {
  const r = Dd(t, o, a, s, o * 4), n = t.createGain(), l = Math.min(0.6, s / 3);
  n.gain.value = 1e-4, n.gain.setValueAtTime(1e-4, a), n.gain.linearRampToValueAtTime(0.035 * i, a + l), n.gain.setValueAtTime(0.035 * i, a + s - l), n.gain.linearRampToValueAtTime(1e-4, a + s), xe(r.out, n, e);
}
function hs(t, e, a, o) {
  const s = t.createGain(), i = Math.max(2e-4, a);
  return s.gain.value = 1e-4, s.gain.setValueAtTime(1e-4, e), s.gain.exponentialRampToValueAtTime(i, e + 3e-3), s.gain.exponentialRampToValueAtTime(i * 0.3, e + o * 0.4), s.gain.exponentialRampToValueAtTime(1e-4, e + o), s;
}
function d0(t, e, a, o, s) {
  const i = t.createBufferSource();
  i.buffer = Tr(t, o), i.start(a), i.stop(a + 1.8), xe(i, He(t, "lowpass", 1900, 0.7), hs(t, a, 0.1 * s, 1.78), e), xe(_e(t, "sine", o, a, 1.6), hs(t, a, 0.06 * s, 1.6), e), xe(_e(t, "sine", o * 2, a, 0.9), hs(t, a, 0.02 * s, 0.9), e);
}
function Ht(t, e, a, o, s, i = !1) {
  if (i) {
    fe(t, e, a, "bandpass", 2200, 1.2, 0.045, 0.2 * s), Ie(t, e, a, "sine", o * 4, o * 3.2, 0.06, 0.1 * s);
    return;
  }
  Ie(t, e, a, "sine", o * 1.5, o, 0.28, 0.24 * s), fe(t, e, a, "bandpass", 700, 0.8, 0.07, 0.08 * s);
}
function h0(t, e, a, o, s, i, r) {
  const n = He(t, "lowpass", r.lo, 0.9);
  n.frequency.setValueAtTime(r.lo, a), n.frequency.exponentialRampToValueAtTime(r.hi, a + r.a), n.frequency.exponentialRampToValueAtTime(r.rest, a + r.a + Math.min(0.5, s));
  for (const l of [1, r.det]) {
    const c = _e(t, "sawtooth", o * l * r.scoop, a, s + 0.35);
    c.frequency.exponentialRampToValueAtTime(o * l, a + 0.05), c.connect(n);
  }
  xe(n, Ge(t, a, i, r.a, 0.18, Math.max(0, s - r.a)), e);
}
function rr(t, e, a, o, s, i) {
  h0(t, e, a, o, s, 0.115 * i, { lo: o * 1.5, hi: Math.min(3600, o * 7), rest: Math.min(2400, o * 4), a: 0.03, det: 1.003, scoop: 0.985 });
}
function ji(t, e, a, o, s, i) {
  const r = Math.max(500, Math.min(1600, o * 4));
  h0(t, e, a, o, s, 0.13 * i, { lo: r * 0.45, hi: r, rest: r * 0.8, a: 0.09, det: 0.997, scoop: 0.99 });
}
function js(t, e, a, o, s) {
  Ie(t, e, a, "triangle", o * 1.6, o, 0.12, 0.24 * s), fe(t, e, a, "bandpass", 1900, 0.9, 0.1, 0.18 * s, 2e-3);
}
function jd(t, e, a, o, s, i) {
  const r = t.createGain(), n = Math.min(0.08, s / 4), l = 0.045 * i;
  r.gain.value = 1e-4, r.gain.setValueAtTime(1e-4, a), r.gain.linearRampToValueAtTime(l, a + n), r.gain.setValueAtTime(l, a + Math.max(n, s - 0.12)), r.gain.linearRampToValueAtTime(1e-4, a + s + 0.15);
  const c = He(t, "lowpass", Math.min(4800, o * 6), 0.7), d = t.createGain(), h = t.createGain(), f = _e(t, "sine", 4.2, a, s + 0.2);
  d.gain.value = 0.85, h.gain.value = 0.15, f.connect(h).connect(d.gain);
  for (const [m, g, p] of [[1, 1, "triangle"], [2, 0.16, "square"], [3, 0.22, "triangle"], [4, 0.1, "sine"]]) {
    const v = t.createGain();
    v.gain.value = g, xe(_e(t, p, o * m, a, s + 0.2), v, c);
  }
  xe(c, d, r, e), xe(pa(t, a, 0.08), He(t, "bandpass", Math.min(5e3, o * 4), 2), Ge(t, a, 8e-3 * i, 0.01, 0.06), e);
}
function u0(t, e, a, o) {
  fe(t, e, a, "highpass", 6500, 0.7, 1.1, 0.035 * o, 2e-3), fe(t, e, a, "bandpass", 3600, 1.4, 0.45, 0.04 * o, 2e-3), ut(t, e, a, 1180, 0.02 * o, [1, 1.47, 2.09, 2.56], 0.9);
}
function Sn(t, e, a, o, s, i) {
  const r = t.createGain(), n = Math.min(0.35, s / 3), l = 0.05 * i;
  r.gain.value = 1e-4, r.gain.setValueAtTime(1e-4, a), r.gain.linearRampToValueAtTime(l, a + n), r.gain.setValueAtTime(l, a + Math.max(n, s - 0.2)), r.gain.linearRampToValueAtTime(1e-4, a + s + 0.3);
  const c = _e(t, "sine", 5.2, a, s + 0.4), d = t.createGain(), h = t.createGain();
  d.gain.value = o * 6e-3, c.connect(d), h.gain.value = 0.6;
  for (const f of [0.996, 1, 1.004]) {
    const m = _e(t, "sawtooth", o * f, a, s + 0.4);
    d.connect(m.frequency), m.connect(h);
  }
  for (const [f, m] of [[700, 1], [1150, 0.55], [2600, 0.18]]) {
    const g = t.createGain();
    g.gain.value = m, xe(h, He(t, "bandpass", f, 5), g, r);
  }
  r.connect(e);
}
function nr(t, e, a, o, s) {
  const i = t.createBufferSource();
  i.buffer = Tr(t, o), i.start(a), i.stop(a + 1.9), xe(i, He(t, "lowpass", 1300, 0.6), hs(t, a, 0.1 * s, 1.88), e), xe(_e(t, "sine", o, a, 1.8), hs(t, a, 0.055 * s, 1.8), e);
}
function K1(t, e, a, o, s) {
  const i = t.createBufferSource();
  i.buffer = Tr(t, o), i.start(a), i.stop(a + 0.9);
  const r = He(t, "peaking", 1400, 2);
  r.gain.value = 8, xe(i, He(t, "highpass", 180, 0.7), r, hs(t, a, 0.1 * s, 0.85), e);
}
function _d(t, e, a, o, s, i) {
  const r = He(t, "lowpass", Math.min(3200, o * 5), 0.6);
  for (const n of [1, 1.006]) {
    const l = _e(t, "square", o * n, a, s + 0.25);
    l.frequency.setValueAtTime(o * n * 0.98, a), l.frequency.exponentialRampToValueAtTime(o * n, a + 0.04), l.connect(r);
  }
  xe(r, Ge(t, a, 0.055 * i, 0.03, 0.1, Math.max(0, s - 0.05)), e), xe(pa(t, a, 0.08), He(t, "bandpass", Math.min(4e3, o * 3), 3), Ge(t, a, 0.01 * i, 6e-3, 0.06), e);
}
function us(t, e, a, o) {
  for (const [s, i] of [[0, 1], [0.04, 0.65], [0.08, 0.4]])
    fe(t, e, a + s, "highpass", 6e3, 0.8, 0.05, 0.03 * o * i, 2e-3), ut(t, e, a + s, 3300 + s * 3e3, 0.012 * o * i, [1, 1.53, 2.31], 0.16);
}
function lr(t, e, a, o) {
  fe(t, e, a, "bandpass", 1300, 1.2, 0.04, 0.16 * o, 1e-3), fe(t, e, a + 8e-3, "bandpass", 2400, 1.5, 0.03, 0.08 * o, 1e-3);
}
function cr(t, e, a, o, s, i) {
  const r = He(t, "peaking", 1600, 1.4);
  r.gain.value = 9, r.connect(e), h0(t, r, a, o, s, 0.07 * i, { lo: o * 2, hi: Math.min(4200, o * 9), rest: Math.min(3e3, o * 6), a: 0.025, det: 1.006, scoop: 0.97 });
}
const ke = (t) => 440 * Math.pow(2, (t - 69) / 12);
function Gd(t, e, a, o, s) {
  const i = ke(o.m), r = o.d * s;
  switch (o.i) {
    case "drum":
      la(t, e, a, i, o.v);
      break;
    case "drumHi":
      la(t, e, a, i * 1.8, o.v * 0.8);
      break;
    case "flute":
      Lo(t, e, a, i, r, o.v);
      break;
    case "ocarina":
      H1(t, e, a, i, r, o.v);
      break;
    case "lyre":
      U1(t, e, a, i, o.v);
      break;
    case "stones":
      V1(t, e, a, i, o.v);
      break;
    case "bells":
      Li(t, e, a, i, o.v);
      break;
    case "horn":
      Cn(t, e, a, i, r, o.v);
      break;
    case "drone":
      W1(t, e, a, i, r, o.v);
      break;
    case "shaker":
      Js(t, e, a, o.v);
      break;
    case "aulos":
      c0(t, e, a, i, r, o.v);
      break;
    case "aulosHeld":
      Ld(t, e, a, i, r, o.v);
      break;
    case "kithara":
      d0(t, e, a, i, o.v);
      break;
    case "tymp":
      Ht(t, e, a, i, o.v);
      break;
    case "tympRim":
      Ht(t, e, a, i, o.v, !0);
      break;
    case "tuba":
      rr(t, e, a, i, r, o.v);
      break;
    case "cornu":
      ji(t, e, a, i, r, o.v);
      break;
    case "march":
      js(t, e, a, i, o.v);
      break;
    case "hydraulis":
      jd(t, e, a, i, r, o.v);
      break;
    case "cymbal":
      u0(t, e, a, o.v);
      break;
    case "choir":
      Sn(t, e, a, i, r, o.v);
      break;
    case "harpa":
      nr(t, e, a, i, o.v);
      break;
    case "alaude":
      K1(t, e, a, i, o.v);
      break;
    case "memet":
      _d(t, e, a, i, r, o.v);
      break;
    case "sistro":
      us(t, e, a, o.v);
      break;
    case "palmas":
      lr(t, e, a, o.v);
      break;
    case "trombeta":
      cr(t, e, a, i, r, o.v);
      break;
  }
}
const ys = 62, En = [[[0, 2], [3, 1], [5, 1]], [[7, 3], [5, 1]], [[3, 1], [5, 1], [7, 1], [10, 1]], [[12, 4]], [[10, 2], [7, 1], [5, 1]], [[3, 2], [5, 2]], [[7, 1], [5, 1], [3, 1], [2, 1]], [[0, 4]]], X1 = [...En.slice(0, 3), [[12, 2], [10, 1], [12, 1]], ...En.slice(4, 7), [[0, 2], [-5, 1], [0, 1]]], Y1 = [[[7, 1], [10, 1], [12, 2]], [[14, 2], [12, 2]], [[10, 1], [12, 1], [14, 1], [15, 1]], [[17, 3], [15, 1]], [[14, 2], [12, 1], [10, 1]], [[12, 2], [7, 2]], [[10, 1], [9, 1], [7, 1], [5, 1]], [[7, 4]]], Yo = [[0, 7, 12, 15], [0, 7, 12, 15], [-2, 5, 10, 14], [-2, 5, 10, 14], [0, 7, 12, 15], [7, 14, 19, 22], [-2, 5, 10, 14], [0, 7, 12, 15]];
function Pn() {
  const t = [];
  let e = 0;
  const a = (o, s, i) => o.forEach((r, n) => {
    let l = 0;
    for (const [c, d] of r)
      t.push({ b: (e + n) * 4 + l, i: s, m: ys + c, d, v: i }), l += d;
  });
  for (let o = 0; o < 4; o++, e += 8) {
    a(o === 2 ? Y1 : o === 1 ? X1 : En, "flute", 1);
    for (let s = 0; s < 8; s++) {
      const i = (e + s) * 4;
      if (t.push({ b: i, i: "drum", m: 38, d: 1, v: 0.9 }, { b: i + 2, i: "drum", m: 43, d: 1, v: 0.6 }), o >= 2) {
        t.push({ b: i + 3.5, i: "drumHi", m: 43, d: 1, v: 0.4 });
        for (let r = 0; r < 4; r++) t.push({ b: i + r + 0.5, i: "shaker", m: 0, d: 0.5, v: 0.7 });
      }
      o >= 1 && Yo[s].concat([Yo[s][2], Yo[s][1], Yo[s][2], Yo[s][1]]).forEach((r, n) => t.push({ b: i + n * 0.5, i: "lyre", m: 50 + r, d: 0.5, v: 0.7 })), o === 3 && t.push({ b: i, i: "bells", m: 74 + Yo[s][0], d: 2, v: 0.8 });
    }
    o === 2 && [[0, 50], [8, 45], [16, 48], [24, 50]].forEach(([s, i]) => t.push({ b: e * 4 + s, i: "horn", m: i, d: 7, v: 0.9 }));
  }
  return t.push({ b: 128, i: "drum", m: 38, d: 1, v: 1 }, { b: 128, i: "flute", m: ys, d: 3, v: 0.9 }), { bpm: 80, beats: 132, notes: t };
}
const J1 = [[0, 3, 5, 7, 10], [0, 2, 3, 5, 7, 9, 10], [0, 2, 4, 5, 7, 9, 10], [0, 1, 3, 5, 7, 8, 10], [0, 2, 4, 5, 7, 9], [0, 2, 4, 5, 7, 9, 11]], Z1 = [72, 80, 88, 76, 90, 84], Q1 = [["aulos", "aulos", "kithara"], ["cornu", "tuba", "aulos"], ["hydraulis", "tuba", "choir"]];
function Hd(t) {
  let e = t >>> 0;
  return () => {
    e = e + 1831565813 | 0;
    let a = Math.imul(e ^ e >>> 15, 1 | e);
    return a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a, ((a ^ a >>> 14) >>> 0) / 4294967296;
  };
}
const Wl = [[1, 1, 2], [0.5, 0.5, 1, 2], [1.5, 0.5, 2], [2, 1, 1], [1, 1, 1, 1], [3, 1], [2, 2]];
function Ud(t, e, a) {
  const o = (c) => {
    const d = [];
    let h = c;
    for (let f = 0; f < 2; f++) {
      const m = Wl[Math.floor(t() * Wl.length)], g = [];
      for (const p of m)
        g.push([h, p]), h = Math.max(-2, Math.min(e + 3, h + [-2, -1, -1, 1, 1, 2, 0][Math.floor(t() * 7)]));
      d.push(g);
    }
    return d;
  }, s = o(a), i = o(2 + Math.floor(t() * 3)), r = o(e), n = (c, d) => c.map((h) => h.map(([f, m]) => [f + d, m])), l = [[[2, 2], [1, 2]], [[0, 4]]];
  return [...s, ...n(s, 1), ...i, ...l, ...s, ...n(s, -1), ...r, ...l, ...r, ...n(r, -1), ...i, ...l, ...s, ...i, ...s, ...l];
}
function Vd(t, e, a, o) {
  const s = Math.min(t, 5), i = Hd(o * 97 + s * 13 + e * 5), r = J1[s], n = r.length, l = (M) => ys + 12 * Math.floor(M / n) + r[(M % n + n) % n], c = e === 1, d = a === 3, h = Math.round(Z1[s] * (c ? 1.15 : 1) * (d ? 0.85 : a === 2 ? 0.93 : 1)), f = [], m = Ud(i, n, s === 3 ? [0, 2, 4][Math.floor(i() * 3)] : Math.floor(i() * 3)), g = s >= 3 ? Q1[s - 3][e] : s === 0 ? "flute" : s === 1 ? "ocarina" : "flute", p = s === 0 || s >= 3 || a !== 1 ? 0 : 12, v = g === "kithara" ? 2.4 : 0.85;
  return m.forEach((M, k) => {
    let x = 0;
    const A = k * 4, C = !c && k % 8 === 7 && i() < 0.3;
    for (const [T, P] of M)
      !C && !(d && i() < 0.25) && f.push({ b: A + x, i: g, m: l(T) + p, d: P * 0.95, v }), x += P;
    const z = d ? 0.4 : c ? 1 : 0.7;
    if (s === 0) {
      if (f.push({ b: A, i: "drum", m: 38, d: 1, v: 0.9 }), i() < z && f.push({ b: A + 2, i: "drum", m: 43, d: 1, v: 0.6 }), c) for (let T = 0; T < 4; T++) f.push({ b: A + T + 0.5, i: "shaker", m: 0, d: 0.5, v: 0.6 });
      k % 4 === 3 && i() < z && f.push({ b: A + 3, i: "drumHi", m: 43, d: 0.5, v: 0.5 }, { b: A + 3.5, i: "drumHi", m: 43, d: 0.5, v: 0.4 });
    } else if (s === 1)
      k % 8 === 0 && f.push({ b: A, i: "drone", m: 38, d: 32, v: 0.9 }), (k % 2 === 0 || c) && f.push({ b: A, i: "drum", m: 38, d: 1, v: 0.7 }), i() < z && [0, 1.5, 3].forEach((T, P) => f.push({ b: A + T, i: "stones", m: l([0, 2, 4][P] + k % 2) - 12, d: 1, v: 0.6 }));
    else if (s === 2) {
      const T = k % 8 < 4 ? 0 : k % 8 < 6 ? -2 : 5, P = [T, T + 7, T + 12, T + 16];
      i() < z + 0.2 && [0, 1, 2, 3, 2, 1, 2, 1].forEach((R, N) => f.push({ b: A + N * 0.5, i: "lyre", m: 50 + P[R], d: 0.5, v: 0.6 })), f.push({ b: A, i: "drum", m: 38, d: 1, v: 0.8 }), c && f.push({ b: A + 2, i: "drum", m: 43, d: 1, v: 0.6 }, { b: A + 3.5, i: "shaker", m: 0, d: 0.5, v: 0.6 }), k % 8 === 0 && f.push({ b: A, i: "bells", m: 74 + T, d: 2, v: 0.7 }), k % 8 === 6 && i() < 0.7 && f.push({ b: A, i: "horn", m: 45 + (i() < 0.5 ? 0 : 5), d: 6, v: 0.8 });
    } else {
      const T = k % 8, P = a === 1 ? 12 : 0, R = (O, L, B, S, I) => f.push({ b: A + O, i: L, m: B, d: S, v: I }), N = (O, L, B) => L.forEach((S, I) => R(O + I * 0.06, "kithara", S, 1, B));
      if ((k % 16 === 0 && !d || a === 1 && T === 0) && R(0, "bells", 74, 2, 0.5), s === 3) {
        const O = (T < 4 || T === 7 ? [0, 7, 12, 15] : T < 6 ? [-4, 3, 8, 12] : [1, 8, 13, 17]).map((S) => 50 + S + P), L = g === "kithara";
        T === 0 && !d && R(0, "aulosHeld", 50, 31, L ? 1 : 0.8), L ? (R(0, "kithara", O[0] - P, 1, 0.5), i() < z && R(2, "kithara", O[1] - P, 1, 0.4)) : c ? i() < z + 0.2 && [0, 1, 2, 3, 2, 1, 2, 1].forEach((S, I) => R(I * 0.5, "kithara", O[S], 0.5, 0.45)) : (N(0, O, 0.45), i() < z && (R(2, "kithara", O[2], 1, 0.4), R(3, "kithara", O[1], 1, 0.35)));
        const B = (S, I, G) => R(S, I ? "tympRim" : "tymp", 45, 1, G);
        if (d)
          T % 4 === 0 && B(0, !1, 0.6);
        else if (c) {
          B(0, !1, 0.85), B(1, !0, 0.45), i() < 0.6 && B(1.5, !0, 0.35), B(2, !1, 0.6), B(3, !0, 0.5), i() < 0.5 && B(3.5, !0, 0.35);
          for (let S = 0; S < 4; S++) R(S + 0.5, "shaker", 0, 0.5, 0.4);
        } else
          (!L || T % 2 === 0) && B(0, !1, L ? 0.5 : 0.7), i() < z && B(2.5, !0, 0.4), T === 7 && (B(3, !0, 0.45), B(3.5, !0, 0.5));
      } else if (s === 4) {
        const O = T < 4 || T === 7 ? 0 : T < 6 ? 5 : -5, L = [O, O + 7, O + 12, O + 16].map((G) => 50 + G + P), B = 50 + (O === 5 ? -7 : O), S = T === 7 && !d && (c || k % 16 === 15);
        c ? (d || (R(0, "cornu", B, 1.7, 0.32), S || R(2, "cornu", B + 7, 1.7, 0.26)), i() < z + 0.3 && (N(1, L.slice(1), 0.35), N(3, L.slice(1), 0.35))) : ((T === 0 || !d && T >= 4 && T !== 5) && R(0, "cornu", B, T === 0 ? 15.5 : T === 4 ? 7.5 : 3.7, 0.28), i() < z + 0.2 && N(0, L, 0.4), i() < z && R(2, "kithara", L[2], 1, 0.35));
        const I = (G, j) => R(G, "march", 55, 0.5, j);
        if (d ? R(0, "drum", 38, 1, 0.6) : c ? (R(0, "drum", 38, 1, 0.75), R(2, "drum", 38, 1, 0.6), I(1, 0.5), I(3, 0.5), T === 3 || T === 7 ? [3.25, 3.5, 3.75].forEach((G, j) => I(G, 0.3 + j * 0.08)) : i() < 0.5 && I(3.5, 0.3)) : (R(0, "drum", 38, 1, 0.6), i() < z && I(2, 0.3)), S) {
          const G = g === "tuba" ? "cornu" : "tuba";
          [57, 62, 66, 69].forEach((j, _) => R(1 + _ * 0.5, G, j - (G === "cornu" ? 12 : 0), _ === 3 ? 1.3 : 0.4, 0.48));
        }
      } else {
        const O = T < 4 || T === 7 ? 0 : T < 6 ? 5 : 7, L = [O, O + 4, O + 7].map((S) => 50 + S), B = g === "hydraulis";
        T % 2 === 0 && !d && L.forEach((S) => R(0, "hydraulis", S, 7.6, B ? 0.45 : 0.6)), T % 4 === 0 && R(0, "hydraulis", 38 + O, 15.6, d ? 0.5 : 0.7), !c && (T === 0 || T === 4) && !d && g !== "choir" && R(0, "choir", 62 + O, 7.5, 0.7), c ? (R(0, "tymp", 45, 1, 0.8), R(2, "tymp", 45, 1, 0.6), R(1, "march", 55, 0.5, 0.45), R(3, "march", 55, 0.5, 0.45), T === 0 && !d && R(0, "cymbal", 0, 1, 0.8)) : (R(0, "tymp", 45, 1, d ? 0.5 : 0.65), T === 7 && !d && R(3, "cymbal", 0, 1, 0.5));
      }
    }
  }), { bpm: h, beats: m.length * 4, notes: f };
}
const eg = [[0, 2, 5, 7, 10], [0, 2, 3, 5, 7, 8, 10], [0, 2, 4, 5, 7, 9, 10]], tg = [76, 82, 88], ag = [["harpa", "flute", "flute"], ["harpa", "memet", "memet"], ["alaude", "memet", "harpa"]], og = [
  (t) => {
    const e = t < 4 || t === 7 ? 0 : t < 6 ? -2 : 5;
    return [e, e + 7, e + 12];
  },
  (t) => t < 4 || t === 7 ? [0, 3, 7] : t < 6 ? [-4, 0, 3] : [-2, 2, 5],
  (t) => t < 4 || t === 7 ? [0, 4, 7] : t < 6 ? [5, 9, 12] : [-2, 2, 5]
];
function Wd(t, e, a, o) {
  const s = Math.min(Math.max(t, 3), 5) - 3, i = Hd(o * 89 + s * 17 + e * 7 + 1e3), r = eg[s], n = r.length, l = (k) => ys + 12 * Math.floor(k / n) + r[(k % n + n) % n], c = e === 1, d = a === 3, h = Math.round(tg[s] * (c ? 1.15 : 1) * (d ? 0.88 : a === 2 ? 0.94 : 1)), f = [], m = Ud(i, n, Math.floor(i() * 3)), g = ag[s][e], p = g === "harpa" || g === "alaude", v = p ? 2.3 : g === "memet" ? 1 : 0.85, M = g === "flute" && a === 1 ? 12 : 0;
  return m.forEach((k, x) => {
    let A = 0;
    const C = x * 4, z = x % 8, T = !c && z === 7 && i() < 0.3;
    for (const [B, S] of k)
      !T && !(d && i() < 0.25) && f.push({ b: C + A, i: g, m: l(B) + M, d: S * 0.95, v }), A += S;
    const P = (B, S, I, G, j) => f.push({ b: C + B, i: S, m: I, d: G, v: j }), R = d ? 0.4 : c ? 1 : 0.7, N = og[s](z).map((B) => 50 + B), O = s === 2 && g !== "harpa" ? "kithara" : "harpa";
    p ? (P(0, O, N[0], 1, 0.55), i() < R && P(2, O, N[1], 1, 0.45)) : c ? i() < R + 0.2 && [0, 1, 2, 1, 0, 1, 2, 1].forEach((B, S) => P(S * 0.5, O, N[B] + (S === 2 || S === 6 ? 12 : 0), 0.5, 0.45)) : (N.forEach((B, S) => P(S * 0.07, O, B, 1, 0.45)), i() < R && (P(2, O, N[2], 1, 0.4), P(3, O, N[1], 1, 0.35)));
    const L = (B, S, I) => P(B, S ? "tympRim" : "tymp", 45, 1, I);
    d ? z % 4 === 0 && L(0, !1, 0.55) : c ? (L(0, !1, 0.8), L(1.5, !0, 0.4), L(2, !1, 0.6), L(3, !0, 0.45), s === 0 ? (P(1, "palmas", 0, 0.5, 0.5), P(3, "palmas", 0, 0.5, 0.5)) : (P(1, "sistro", 0, 0.5, 0.6), P(3, "sistro", 0, 0.5, 0.6), s === 2 && P(2, "march", 55, 0.5, 0.35))) : (L(0, !1, 0.6), i() < R && L(2.5, !0, 0.35), s === 0 && z === 7 && (P(2, "palmas", 0, 0.5, 0.4), P(3, "palmas", 0, 0.5, 0.45)), s >= 1 && z === 0 && P(0, "sistro", 0, 1, 0.5)), s === 2 && c && z === 7 && !d && (P(1, "trombeta", 57, 0.4, 0.5), P(1.5, "trombeta", 62, 0.4, 0.5), P(2, "trombeta", 69, 1.3, 0.45));
  }), { bpm: h, beats: m.length * 4, notes: f };
}
class sg {
  constructor() {
    y(this, "base", null);
    y(this, "tens", null);
    y(this, "batt", null);
    y(this, "queue", []);
    y(this, "qi", 0);
    y(this, "mode", "off");
    y(this, "pieceEnd", 0);
    y(this, "nextStart", 0);
    y(this, "pieceN", 0);
    y(this, "seed", 1);
    y(this, "tension", 0);
    y(this, "battle", 0);
    y(this, "layerT", 0);
    y(this, "getEra", () => 0);
    y(this, "getSeason", () => 0);
    y(this, "getCiv", () => "roma");
    ae.ready(() => {
      const e = ae.ctx, a = ae.out("music");
      this.base = e.createGain(), this.tens = e.createGain(), this.batt = e.createGain();
      for (const o of [this.base, this.tens, this.batt]) o.connect(a);
      this.tens.gain.value = this.batt.gain.value = 0, setInterval(() => this.tick(), 200), this.mode === "menu" && this.startMenu();
    });
  }
  /** tela inicial: o tema em laço */
  menu() {
    this.mode !== "menu" && (this.mode = "menu", this.startMenu());
  }
  startMenu() {
    ae.ctx && (this.clear(), this.enqueue(Pn(), ae.now + 0.4));
  }
  /** partida: depois de uns segundos, as peças da era, com silêncio entre elas */
  game(e, a, o = () => "roma") {
    this.getEra = e, this.getSeason = a, this.getCiv = o, this.mode = "game", this.pieceN = 0, this.seed = (Date.now() & 65535) + 1, ae.ctx && (this.clear(), this.nextStart = ae.now + 6);
  }
  stop() {
    this.mode = "off", this.clear();
  }
  /** página de escuta: toca uma peça de uma era agora (kind 0 calma, 1 animada, 2 calma), sem silêncio antes */
  preview(e, a, o, s = "roma") {
    this.mode = "game", this.getEra = () => e, this.getSeason = () => o, this.getCiv = () => s, this.pieceN = a, this.seed = 7, ae.ctx && (this.clear(), this.nextStart = ae.now + 0.5);
  }
  /** 0..1: inimigos perto da aldeia / aviso dos bárbaros */
  setTension(e) {
    this.tension = e;
  }
  /** 0..1: o seu exército lutando perto da câmera */
  setBattle(e) {
    this.battle = e;
  }
  clear() {
    const e = ae.now;
    this.queue = [], this.qi = 0, this.pieceEnd = e, this.base && (this.base.gain.cancelScheduledValues(e), this.base.gain.setValueAtTime(this.base.gain.value, e), this.base.gain.linearRampToValueAtTime(0, e + 0.6), this.base.gain.linearRampToValueAtTime(1, e + 1.6));
  }
  enqueue(e, a) {
    const o = 60 / e.bpm;
    for (const s of e.notes) this.queue.push({ t: a + s.b * o, n: s, spb: o, out: "base" });
    this.queue.sort((s, i) => s.t - i.t), this.qi = 0, this.pieceEnd = a + e.beats * o;
  }
  tick() {
    if (!ae.running || !this.base) return;
    const e = ae.now, a = e + 1.2;
    if (this.qi >= this.queue.length) {
      if (this.mode === "menu" && e > this.pieceEnd - 0.5) this.enqueue(Pn(), Math.max(e + 0.2, this.pieceEnd + 3));
      else if (this.mode === "game" && e >= this.nextStart - 0.5) {
        const s = this.getEra(), i = (this.getCiv() === "egito" && s >= 3 ? Wd : Vd)(s, this.pieceN % 3, this.getSeason(), this.seed + this.pieceN);
        this.pieceN++, this.enqueue(i, Math.max(e + 0.2, this.nextStart)), this.nextStart = this.pieceEnd + 60 + (this.seed * 7 + this.pieceN * 31) % 90;
      }
    }
    for (; this.qi < this.queue.length && this.queue[this.qi].t < a; ) {
      const s = this.queue[this.qi++];
      s.t >= e - 0.05 && Gd(ae.ctx, this.base, Math.max(s.t, e), s.n, s.spb);
    }
    const o = ae.ctx;
    if (this.tens.gain.setTargetAtTime(this.mode === "game" ? this.tension : 0, e, 1.2), this.batt.gain.setTargetAtTime(this.mode === "game" ? this.battle : 0, e, this.battle > 0.05 ? 0.4 : 2.5), this.mode === "game" && (this.tension > 0.02 || this.battle > 0.02)) {
      const s = 0.7142857142857143;
      for (this.layerT < e && (this.layerT = e + 0.05); this.layerT < a; ) {
        const i = this.layerT, r = Math.round(i / s % 4);
        this.tension > 0.02 && la(o, this.tens, i, ke(33), 0.8), this.battle > 0.02 && (la(o, this.batt, i, ke(r % 2 ? 43 : 38), 0.9), la(o, this.batt, i + s / 2, ke(48), 0.55), Js(o, this.batt, i + s / 4, 0.8), Js(o, this.batt, i + s * 0.75, 0.8)), this.layerT += s;
      }
    }
  }
  /** vinhetas curtas (canal de avisos): nova era, vitória, derrota */
  stinger(e, a = 0, o = "roma") {
    const s = ae.ctx, i = ae.out("alert");
    !s || !i || !ae.voice(3) || (ae.duck(0.7, 3.5), Kd(s, i, s.currentTime + 0.05, e, a, o));
  }
}
function Kd(t, e, a, o, s = 0, i = "roma") {
  if (o === "age" && i === "egito" && s >= 3) return ig(t, e, a, s);
  if (o === "age" && s === 3)
    return [[0, 0, 0.7], [0.24, 1, 0.4], [0.36, 1, 0.45], [0.48, 0, 0.75], [0.6, 1, 0.45], [0.66, 1, 0.5], [0.72, 1, 0.55], [0.78, 1, 0.6]].forEach(([r, n, l]) => Ht(t, e, a + r, ke(45), l, n === 1)), Ld(t, e, a + 0.86, ke(50), 2.6, 1), [[69, 0.86, 0.3], [70, 1.18, 0.14], [69, 1.34, 0.14], [67, 1.5, 0.14], [69, 1.66, 0.3], [74, 2, 1.3]].forEach(([r, n, l]) => c0(t, e, a + n, ke(r), l, 1)), [50, 57, 62, 66].forEach((r, n) => d0(t, e, a + 2 + n * 0.04, ke(r), 0.9)), Ht(t, e, a + 2, ke(45), 0.9), Li(t, e, a + 2, ke(74), 0.8), 3.6;
  if (o === "age" && s >= 5) {
    for (let r = 0; r < 8; r++) Ht(t, e, a + r * 0.07, ke(45), 0.35 + r * 0.06);
    return u0(t, e, a + 0.6, 0.9), [50, 54, 57, 62].forEach((r) => jd(t, e, a + 0.6, ke(r), 2.6, 0.75)), [[62, 0.6, 0.3], [66, 0.95, 0.3], [69, 1.3, 0.4], [74, 1.8, 1.2]].forEach(([r, n, l]) => rr(t, e, a + n, ke(r), l, 0.75)), Sn(t, e, a + 1.8, ke(66), 1.6, 0.8), Sn(t, e, a + 1.8, ke(62), 1.6, 0.6), Ht(t, e, a + 1.8, ke(45), 0.9), 3.8;
  }
  if (o === "age" && s >= 4) {
    for (let r = 0; r < 7; r++) js(t, e, a + r * 0.08, ke(55), 0.35 + r * 0.07);
    return la(t, e, a + 0.56, ke(38), 0.8), ji(t, e, a + 0.56, ke(50), 1, 0.65), [[62, 0.56, 0.13], [62, 0.74, 0.13], [62, 0.92, 0.13], [69, 1.1, 0.5], [66, 1.72, 0.13], [69, 1.9, 0.13], [74, 2.08, 1.1]].forEach(([r, n, l]) => rr(t, e, a + n, ke(r), l, 0.8)), js(t, e, a + 1.72, ke(55), 0.5), js(t, e, a + 1.9, ke(55), 0.55), la(t, e, a + 2.08, ke(38), 0.9), ji(t, e, a + 2.08, ke(50), 1.2, 0.65), ji(t, e, a + 2.08, ke(57), 1.2, 0.5), 3.5;
  }
  if (o === "age") {
    for (let n = 0; n < 6; n++) la(t, e, a + n * 0.12, ke(38 + n % 2 * 5), 0.5 + n * 0.08);
    return [0, 4, 7, 12].map((n) => ys + n + (s >= 2 ? 0 : -12)).forEach((n, l) => s >= 2 ? Cn(t, e, a + 0.75 + l * 0.22, ke(n - 12), 0.3, 1.4) : Lo(t, e, a + 0.75 + l * 0.2, ke(n + 12), 0.3, 1.2)), s >= 2 ? Li(t, e, a + 1.6, ke(74), 1.2) : la(t, e, a + 1.6, ke(38), 1), 3.6;
  }
  if (o === "victory") {
    [0, 4, 7, 12, 7, 12].forEach((r, n) => Cn(t, e, a + n * 0.25, ke(50 + r), n === 5 ? 1.2 : 0.22, 1.3));
    for (let r = 0; r < 8; r++) la(t, e, a + r * 0.125, ke(38 + r % 2 * 5), 0.7);
    return Li(t, e, a + 1.3, ke(74), 1.3), 3.3;
  }
  return [12, 10, 7, 5, 3, 0].forEach((r, n) => Lo(t, e, a + n * 0.35, ke(ys + r), n === 5 ? 1.4 : 0.32, 0.9)), la(t, e, a + 2.1, ke(38), 0.6), 3.5;
}
function ig(t, e, a, o) {
  if (o === 3) {
    for (let s = 0; s < 6; s++) Ht(t, e, a + s * 0.1, ke(45), 0.35 + s * 0.07, s % 2 === 1);
    return [50, 52, 55, 57, 60, 62, 64, 67, 69, 74].forEach((s, i) => nr(t, e, a + 0.6 + i * 0.06, ke(s), 0.9)), [[74, 1.3, 0.3], [72, 1.62, 0.15], [69, 1.8, 0.15], [74, 2, 1.2]].forEach(([s, i, r]) => Lo(t, e, a + i, ke(s), r, 1)), lr(t, e, a + 2, 0.8), lr(t, e, a + 2.25, 0.6), Ht(t, e, a + 2, ke(45), 0.9), 3.4;
  }
  if (o === 4) {
    for (const s of [0, 0.2, 0.4, 0.6]) us(t, e, a + s, 1);
    return Ht(t, e, a, ke(45), 0.7), Ht(t, e, a + 0.4, ke(45), 0.6, !0), [[62, 0.7, 0.3], [65, 1.02, 0.15], [67, 1.18, 0.15], [69, 1.34, 0.3], [74, 1.8, 1.3]].forEach(([s, i, r]) => _d(t, e, a + i, ke(s), r, 1.3)), [50, 57, 62, 65].forEach((s, i) => nr(t, e, a + 1.8 + i * 0.05, ke(s), 1.2)), Ht(t, e, a + 1.8, ke(45), 0.9), us(t, e, a + 1.8, 0.8), 3.4;
  }
  for (let s = 0; s < 7; s++) js(t, e, a + s * 0.08, ke(55), 0.35 + s * 0.07);
  [[57, 0.6, 0.25, 1], [62, 0.92, 0.25, 1], [57, 1.24, 0.25, 0.9], [69, 1.56, 1.2, 0.9], [62, 1.56, 1.2, 0.7]].forEach(([s, i, r, n]) => cr(t, e, a + i, ke(s), r, n));
  for (const s of [1.56, 1.76, 1.96]) us(t, e, a + s, 0.8);
  return [50, 54, 57, 62].forEach((s, i) => d0(t, e, a + 1.56 + i * 0.04, ke(s), 0.9)), la(t, e, a + 1.56, ke(38), 0.9), 3.6;
}
const St = new sg(), Is = { theme: Pn, eraPiece: Vd, eraPieceEg: Wd, play: Gd, stingerAt: Kd };
class Xd {
  constructor() {
    y(this, "loops", {});
    y(this, "wf", null);
    y(this, "t", null);
    y(this, "next", {});
    y(this, "seed", 1);
  }
  start() {
    const e = ae.ctx, a = ae.out("amb");
    if (!e || !a || this.loops.wind) return;
    const o = (s, i) => {
      const r = e.createGain();
      r.gain.value = 0, r.connect(a), this.loops[s] = { g: r, stop: i(r) };
    };
    o("wind", (s) => {
      const i = Ei(e), r = e.createBiquadFilter();
      r.type = "lowpass", r.frequency.value = 380, r.Q.value = 0.6, this.wf = r;
      const n = e.createOscillator(), l = e.createGain();
      n.frequency.value = 0.07, l.gain.value = 220, n.connect(l).connect(r.frequency);
      const c = e.createGain(), d = e.createOscillator(), h = e.createGain();
      return c.gain.value = 0.75, d.frequency.value = 0.11, h.gain.value = 0.25, d.connect(h).connect(c.gain), i.connect(r).connect(c).connect(s), n.start(), d.start(), () => {
        i.stop(), n.stop(), d.stop();
      };
    }), o("water", (s) => {
      const i = Ei(e), r = e.createBiquadFilter();
      r.type = "bandpass", r.frequency.value = 700, r.Q.value = 0.9;
      const n = e.createGain(), l = e.createOscillator(), c = e.createGain();
      return n.gain.value = 0.8, l.frequency.value = 0.4, c.gain.value = 0.2, l.connect(c).connect(n.gain), i.connect(r).connect(n).connect(s), l.start(), () => {
        i.stop(), l.stop();
      };
    }), o("fire", (s) => {
      const i = Ei(e), r = e.createBiquadFilter();
      return r.type = "lowpass", r.frequency.value = 170, i.connect(r).connect(s), () => i.stop();
    }), o("market", (s) => {
      const i = Ei(e), r = e.createBiquadFilter();
      r.type = "bandpass", r.frequency.value = 600, r.Q.value = 3;
      const n = e.createOscillator(), l = e.createGain();
      return n.frequency.value = 3.3, l.gain.value = 250, n.connect(l).connect(r.frequency), i.connect(r).connect(s), n.start(), () => {
        i.stop(), n.stop();
      };
    }), o("insects", (s) => {
      const i = e.createOscillator();
      i.type = "triangle", i.frequency.value = 4300;
      const r = e.createGain(), n = e.createOscillator(), l = e.createGain();
      r.gain.value = 0.5, n.frequency.value = 32, l.gain.value = 0.5, n.connect(l).connect(r.gain);
      const c = e.createGain(), d = e.createOscillator(), h = e.createGain();
      return c.gain.value = 0.5, d.frequency.value = 0.3, h.gain.value = 0.5, d.connect(h).connect(c.gain), i.connect(r).connect(c).connect(s), i.start(), n.start(), d.start(), () => {
        i.stop(), n.stop(), d.stop();
      };
    });
  }
  stop() {
    const e = ae.now;
    for (const a in this.loops) {
      const o = this.loops[a];
      o.g.gain.setTargetAtTime(0, e, 0.3), setTimeout(() => {
        try {
          o.stop();
        } catch {
        }
      }, 1500);
    }
    this.loops = {}, this.wf = null;
  }
  /** novos alvos (4 vezes por segundo): as camadas vão até eles devagar */
  set(e) {
    this.t = e;
    const a = ae.now, o = this.loops;
    if (!o.wind) return;
    const s = e.season, i = Math.min(1, Math.max(0, (e.zoom - 20) / 60)), r = !!e.nilo && s === 3, n = {
      wind: (r ? 0.3 : [0.32, 0.22, 0.48, 0.7][s] ?? 0.3) * (0.6 + i * 0.6),
      water: e.water * (r ? 0.85 : 0.6) * (1 - i * 0.5),
      fire: e.fire * 0.5,
      market: e.market * (e.fair ? 0.12 : 0.06),
      insects: s === 1 ? 0.012 * (1 - i * 0.5) : 0
    };
    for (const l in n) o[l]?.g.gain.setTargetAtTime(n[l], a, 1);
    this.wf && this.wf.frequency.setTargetAtTime(s === 3 && !r ? 700 : 380, a, 2);
  }
  /** sons de vez em quando */
  tick() {
    const e = this.t, a = ae.ctx, o = ae.out("amb");
    if (!e || !a || !o || !ae.running) return;
    const s = a.currentTime, i = e.season, r = () => (this.seed = this.seed * 16807 % 2147483647, this.seed / 2147483647), n = (h, f) => (this.next[h] ?? 0) > s ? !1 : (this.next[h] = s + f(), !0), l = 1 - Math.min(1, Math.max(0, (e.zoom - 20) / 70)), c = !!e.nilo, d = (c ? [0.9, 0.6, 0.4, 0.5] : [0.9, 0.6, 0.25, 0])[i] * (0.4 + e.trees * 0.6);
    d > 0.05 && n("bird", () => 1.5 + r() * 4 / d) && Tn(a, o, s + 0.05, 0.9 * l + 0.3, 1 + Math.floor(r() * 90)), i === 3 && !c && n("crow", () => 9 + r() * 14) && Kt["animal.crow"](a, o, s + 0.05, 0.6), c && i !== 2 && e.water > 0.15 && n("ra", () => 4 + r() * 7) && Kt["animal.ra"](a, o, s + 0.05, (0.4 + 0.5 * l) * Math.min(1, e.water * 1.5)), i === 2 && e.trees > 0.2 && n("leaves", () => 2 + r() * 4) && Kt["work.rustle"](a, o, s + 0.05, 0.6 * l), e.fire > 0.05 && n("crackle", () => 0.08 + r() * 0.35) && Kt["stone.hit"](a, o, s + 0.02, 0.18 * e.fire * (0.5 + r())), e.forge > 0.05 && n("forge", () => 1.1 + r() * 1.2) && Kt["work.pickMetal"](a, o, s + 0.02, 0.8 * e.forge), e.pens > 0.05 && n("sheep", () => 6 + r() * 10) && Kt["animal.sheep"](a, o, s + 0.05, 0.9 * e.pens), e.stables > 0.05 && n("horse", () => 9 + r() * 12) && Kt["animal.horse"](a, o, s + 0.05, 0.8 * e.stables);
  }
}
const ts = (t, e, a) => Math.max(e, Math.min(a, t)), rg = { arrow: "bow", stone: "sling", bolt: "scorpio", boulder: "ballista" }, Kl = {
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
}, Xl = /* @__PURE__ */ new Map(), In = {};
function dr(t, e = 1, a = 0, o = "sfx", s = 0.07) {
  const i = ae.ctx, r = ae.out(o), n = Kt[t];
  if (!i || !r || !n || !ae.running || e < 0.01) return;
  const l = i.currentTime;
  if ((Xl.get(t) ?? -9) > l - s || !ae.voice(0.35)) return;
  Xl.set(t, l), In[t] = (In[t] ?? 0) + 1;
  let c = r;
  if (a && i.createStereoPanner) {
    const d = i.createStereoPanner();
    d.pan.value = ts(a, -1, 1), d.connect(r), c = d;
  }
  n(i, c, l + 0.01, ts(e, 0, 1.2));
}
const da = (t) => ae.whenRunning(() => dr(t, 1, 0, "ui", 0.04));
class ng {
  // avisos esperando a vez (hora do som)
  constructor(e, a, o) {
    y(this, "amb", new Xd());
    y(this, "t", 0);
    y(this, "slow", 0);
    y(this, "raidUntil", 0);
    y(this, "animalT", 0);
    y(this, "avisoAt", 0);
    y(this, "fila", []);
    this.w = e, this.me = a, this.cam = o, ae.setScene("game"), St.game(() => e.players[a].era, () => e.season, () => e.players[a].civ), sa.emit = (s, i, r, n) => this.at(s, i, r, n), ae.ready(() => this.amb.start());
  }
  dispose() {
    sa.emit = () => {
    }, this.amb.stop();
  }
  /** som do mundo na posição (x, z): só perto da câmera e fora da névoa; volume pela distância, lado pela tela */
  at(e, a, o, s = 1) {
    if (!ae.running) return;
    const i = this.w, r = i.size, n = Math.floor(a), l = Math.floor(o);
    if (n < 0 || l < 0 || n >= r || l >= r || !i.vis[this.me][l * r + n]) return;
    const c = this.cam, d = a - c.x, h = o - c.z, f = Math.hypot(d, h), m = ts(1 - f / 22, 0, 1), g = ts(1.25 - c.dist / 70, 0.3, 1);
    if (m < 0.05) return;
    const p = (d * Math.cos(c.yaw) - h * Math.sin(c.yaw)) / 12;
    dr(e, s * m * m * g, p);
  }
  /** aviso (ouve-se de qualquer lugar); os importantes abaixam a música um pouco. Um de cada vez: o seguinte espera 1,3 s, e todos
   *  esperam a vinheta de uma era nova acabar (na virada do mês chegam juntos feira, festival e primavera; na Fundação de Roma,
   *  a vinheta, a prata e o censo). A mensagem na tela aparece na hora do mesmo jeito */
  aviso(e) {
    const a = ae.now;
    if (ae.running && this.avisoAt > a && this.fila.length < 4) {
      this.fila.push({ id: e, at: this.avisoAt }), this.avisoAt += 1.3;
      return;
    }
    this.tocaAviso(e), this.avisoAt = Math.max(this.avisoAt, a + 1.3);
  }
  tocaAviso(e) {
    dr(e, 1, 0, "alert", 0.5), (e === "horn" || e === "horn.eg" || e === "drums.war" || e === "gong") && ae.duck();
  }
  /** D46/D47: o som do aviso no Egito (a festa do mês e o toque de ataque, da Era IV em diante; a pirâmide pronta, pela tribo
   *  dona dela) e no Nilo (a cheia no lugar do inverno) */
  variante(e, a) {
    const o = this.w, s = o.players[this.me];
    return e === "winter" && o.tipoMapa === "nilo" ? "cheia" : e === "maravilha" ? o.players[Number(a.split(".")[1])]?.civ === "egito" ? "maravilha.eg" : e : (e === "festa" || e === "horn") && s?.civ === "egito" && s.era >= 3 ? e + ".eg" : e;
  }
  onEvents(e) {
    const a = this.w, o = a.size;
    for (const s of e) switch (s.t) {
      case "proj":
        this.at(s.h !== void 0 ? "tower" : rg[s.kind] ?? "throw", s.x0 / 256, s.z0 / 256);
        break;
      case "death": {
        const i = s.x / 256, r = s.z / 256;
        this.at(s.kind >= ve ? "crash" : s.owner === De ? "fall.animal" : "puff", i, r);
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
        s.player === this.me && (St.stinger("age", s.era, a.players[this.me].civ), ae.running && (this.avisoAt = Math.max(this.avisoAt, ae.now + 3.6)));
        break;
      case "end":
        St.stinger(this.w.resultadoDe(this.me, s));
        break;
      // M6: o time vencedor
      case "msg": {
        if (s.player !== this.me) break;
        const i = s.key.split(".")[0];
        Kl[i] && this.aviso(this.variante(Kl[i], s.key)), i === "raidSoon" && (this.raidUntil = this.w.tick + 400);
        break;
      }
    }
  }
  /** a cada quadro: ambiente pela câmera, sons de bichos por perto, camadas da música */
  update(e, a) {
    for (ae.setPaused(a); ae.running && this.fila.length && this.fila[0].at <= ae.now; ) this.tocaAviso(this.fila.shift().id);
    if (this.t += e, (this.slow -= e) > 0 || (this.slow = 0.25, !ae.running)) return;
    const o = this.w, s = this.me, i = o.size, r = this.cam, n = r.x, l = r.z, c = o.vis[s];
    let d = 0, h = 0, f = 0;
    for (let z = -8; z <= 8; z += 2) for (let T = -8; T <= 8; T += 2) {
      const P = Math.floor(n + T), R = Math.floor(l + z);
      if (P < 0 || R < 0 || P >= i || R >= i) continue;
      const N = R * i + P;
      f++;
      const O = o.map.terrain[N];
      (O === no || O === co) && d++, o.map.tree[N] && h++;
    }
    let m = 0, g = 0, p = 0, v = 0, M = 0, k = 0, x = 0;
    const A = [];
    for (let z = 0; z < o.top; z++) {
      if (!o.alive[z]) continue;
      const T = o.x[z] / 256, P = o.z[z] / 256, R = Math.hypot(T - n, P - l);
      if (R > 18 || !c[Math.floor(P) * i + Math.floor(T)] && o.owner[z] !== s) continue;
      const N = ts(1 - R / 16, 0, 1);
      if (o.kind[z] >= ve) {
        if (!o.done[z]) continue;
        const O = he[o.kind[z] - ve].key;
        O === "center" || O === "camp" ? m = Math.max(m, N) : O === "forge" ? g = Math.max(g, N) : O === "market" ? p = Math.max(p, N) : O === "pen" ? v = Math.max(v, N) : O === "stable" && (M = Math.max(M, N));
      } else if (o.kind[z] < H.length) {
        o.owner[z] === De ? R < 14 && A.push(z) : o.task[z] === tt && (k++, o.owner[z] === s && x++);
        const O = H[o.kind[z]].key;
        (O === "horseman" || O === "eques" || O === "carro" || O === "farao") && (M = Math.max(M, N * 0.5));
      }
    }
    if (this.amb.set({ season: o.season, zoom: r.dist, water: f ? Math.min(1, d / f * 3) : 0, fire: m, market: p, fair: o.fair, forge: g, pens: v, stables: M, trees: f ? Math.min(1, h / f * 2) : 0, nilo: o.tipoMapa === "nilo" }), this.amb.tick(), A.length && (this.animalT -= 0.25) <= 0) {
      const z = A[Math.floor(this.t * 7.7 % A.length)], T = H[o.kind[z]].key, P = T === "wolf" ? o.season === 3 ? "animal.howl" : "animal.wolf" : `animal.${T}`;
      Kt[P] && this.at(P, o.x[z] / 256, o.z[z] / 256, T === "wolf" && o.season === 3 ? 0.6 : 0.8), this.animalT = 5 + this.t * 13 % 7;
    }
    let C = o.tick < this.raidUntil;
    if (!C && Math.floor(this.t * 4) % 4 === 0) {
      const z = o.players[s];
      for (let T = 0; T < o.top && !C; T++) if (o.isUnit(T) && o.owner[T] !== s && o.owner[T] !== De && (o.owner[T] === Ot || o.hostile(s, o.owner[T]))) {
        const P = o.x[T] / 256 - z.start.x, R = o.z[T] / 256 - z.start.z;
        P * P + R * R < 196 && (C = !0);
      }
    }
    St.setTension(C ? 0.6 : 0), St.setBattle(x > 0 ? ts((k - 1) / 8, 0.3, 1) : 0);
  }
}
const Yl = "origines_opts", lg = 4500, ht = (t) => t.replace(/[&<>"]/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[e]);
class cg {
  // partida online
  constructor(e) {
    y(this, "root");
    y(this, "screen", null);
    y(this, "rivals", 3);
    y(this, "diff", 1);
    y(this, "regras", "normal");
    y(this, "civ", "roma");
    y(this, "civRivais", "sorteio");
    y(this, "mapa", "lacio");
    y(this, "dicaRegras", null);
    // a explicação aberta (segurou o botão)
    y(this, "amigoOn", !1);
    y(this, "convite", null);
    y(this, "codigo", "");
    y(this, "amigoMsg", "");
    y(this, "amigoBusy", !1);
    y(this, "escolhendoPapel", !1);
    // "Convidar um amigo" tocado: falta escolher o papel do amigo
    y(this, "onlineOn", !1);
    y(this, "codigoPartida", "");
    y(this, "partidaMsg", "");
    y(this, "partidaBusy", !1);
    y(this, "vagaEscolhida", -1);
    y(this, "autoFim", 0);
    this.act = e, this.root = document.getElementById("menus");
    try {
      const o = JSON.parse(localStorage.getItem(Yl) ?? "{}");
      o.rivals >= 1 && o.rivals <= 3 && (this.rivals = o.rivals), o.diff >= 0 && o.diff <= 2 && (this.diff = o.diff), o.regras === "beta" && (this.regras = "beta"), o.civ === "egito" && (this.civ = "egito"), (o.civRivais === "roma" || o.civRivais === "egito") && (this.civRivais = o.civRivais), o.mapa === "nilo" && (this.mapa = "nilo");
    } catch {
    }
    xd(() => this.render());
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
  showStart(e) {
    const a = this.screen?.k === "start" ? this.screen.step : "main";
    this.screen = { k: "start", info: e, step: a }, this.render();
  }
  /** a nuvem respondeu depois: atualiza a tela inicial sem tirar a pessoa do passo em que está */
  updateStart(e) {
    this.screen?.k === "start" && (this.screen.info = e, this.render());
  }
  /** owner: a conta dona do jogo ('' sem conta); acc: a conta em que a pessoa está agora */
  showPause(e, a, o, s, i = !1) {
    this.screen = { k: "pause", minutes: e, quality: a, saved: "", owner: o, acc: s, beta: i }, this.render();
  }
  /** a conta mudou (entrou, saiu ou o jogo passou para a conta): redesenha a pausa */
  updatePause(e, a, o) {
    this.screen?.k === "pause" && (this.screen.owner = e, this.screen.acc = a, o && (this.screen.saved = o), this.render());
  }
  showEnd(e, a, o, s, i, r, n = !0, l) {
    this.screen = { k: "end", result: e, minutes: a, era: o, online: s, fim: i, premio: r, auto: n && !!i && !!r, desc: l }, this.render();
  }
  /** D43: as estatísticas da partida (do cartão de vitória/derrota, sozinho depois de uns segundos, ou do menu olhando) */
  showEstat(e, a, o, s = !1) {
    this.screen = { k: "estat", fim: e, premio: a, estado: { aba: "resumo", serie: 1, tabela: !1 }, rotulo: o, olhar: s }, this.render();
  }
  abrirEstat() {
    const e = this.screen;
    e?.k !== "end" || !e.fim || !e.premio || (e.auto = !1, this.showEstat(e.fim, e.premio, b(this.fimKey(e))));
  }
  fimKey(e) {
    return e.online === "time" ? `end.time.${e.result}` : e.online ? `end.online.${e.result}` : `end.${e.result}`;
  }
  hide() {
    this.screen = null, this.render();
  }
  // ── jogo com um amigo ──
  /** o servidor do jogo com amigo respondeu: os botões de amigo aparecem */
  setAmigoDisponivel(e) {
    e !== this.amigoOn && (this.amigoOn = e, (this.screen?.k === "start" || this.screen?.k === "pause") && this.render());
  }
  get amigoDisponivel() {
    return this.amigoOn;
  }
  /** o convite do anfitrião mudou (na pausa) */
  setConvite(e) {
    this.convite = e, this.screen?.k === "pause" && this.render();
  }
  /** a tela "Entrar no jogo de um amigo": a mensagem de baixo (entrando, erro…) e se está esperando a resposta */
  setAmigoMsg(e, a = !1) {
    this.amigoMsg = e, this.amigoBusy = a;
    const o = this.root.querySelector("#amigo-msg");
    o && (o.textContent = e);
    const s = this.root.querySelector("#btn-entrar-codigo");
    s && (s.disabled = a || !za.test(this.codigo));
  }
  /** abre a tela inicial já no passo "Entrar no jogo de um amigo" (depois de um erro, por exemplo) */
  showStartAmigo(e) {
    this.screen = { k: "start", info: e, step: "amigo" }, this.render();
  }
  /** o menu de quem está no jogo de um amigo */
  showGuest(e, a, o = null) {
    this.screen = { k: "guest", nome: e, quality: a, papel: o }, this.render();
  }
  showInfo(e, a) {
    this.screen = { k: "info", titulo: e, texto: a }, this.render();
  }
  // ── partida online (M6) ──
  /** o servidor da partida online respondeu: "Jogar online" aparece */
  setOnlineDisponivel(e) {
    e !== this.onlineOn && (this.onlineOn = e, this.screen?.k === "start" && this.render());
  }
  /** a mensagem de baixo nas telas da partida online (criando, entrando, erro…) e se está esperando a resposta */
  setPartidaMsg(e, a = !1) {
    this.partidaMsg = e, this.partidaBusy = a;
    const o = this.root.querySelector("#partida-msg");
    o && (o.textContent = e);
    const s = this.root.querySelector("#btn-entrar-partida");
    s && (s.disabled = a || !za.test(this.codigoPartida));
    const i = this.root.querySelector("#btn-criar-partida");
    i && (i.disabled = a);
  }
  /** a tela inicial no passo "Jogar online" (depois de um erro, ou ao sair de uma partida) */
  showStartOnline(e) {
    this.screen = { k: "start", info: e, step: "online" }, this.render();
  }
  showLobby(e) {
    this.screen?.k !== "lobby" && (this.vagaEscolhida = -1), this.screen = { k: "lobby", sala: e }, this.partidaBusy = !1, this.render();
  }
  showOnline(e, a) {
    this.screen = { k: "online", quality: e, anfitriao: a }, this.render();
  }
  showOlhar(e, a) {
    this.screen = { k: "olhar", timeVivo: e, estat: a }, this.render();
  }
  /** regras (D34): um toque escolhe; segurar mostra o que a regra tem e o que muda (fica aberto até o próximo toque) */
  segurarRegras(e) {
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
      const l = () => clearTimeout(s);
      r.onpointerup = l, r.onpointercancel = l, r.onpointerleave = l, r.oncontextmenu = (c) => c.preventDefault(), r.onclick = () => {
        if (i) {
          i = !1;
          return;
        }
        this.regras = n, this.dicaRegras = null, e(), this.render();
      };
    });
  }
  textoRegras(e) {
    const a = e === "beta" ? [1, 2, 3, 4, 5] : [1, 2, 3];
    return `<p class="acct-k">${b(`regras.${e}.t`)}</p><ul>${a.map((o) => `<li>${b(`regras.${e}.l${o}`)}</li>`).join("")}</ul>`;
  }
  /** a sala de espera: as vagas com a cor de cada tribo; no 2 contra 2, em dois times */
  vagas(e, a) {
    const o = ir[e.modo] ?? ir[1], s = (r) => {
      const n = e.vagas[r] ?? "", l = r === e.eu, c = `<button data-vaga="${r}" class="vaga${n ? "" : " cpu"}" style="--cor:${jn[r]}" aria-pressed="${this.vagaEscolhida === r}"${a ? "" : ' tabindex="-1"'}><i class="cor" aria-hidden="true"></i><span>${n ? ht(n) : b("sala.computador")}</span>${l ? `<small>${b("sala.voce")}</small>` : ""}</button>`;
      if (!e.civs) return c;
      const d = e.civs[r] ?? "roma", h = l || a && !n;
      return `<div class="vaga-l">${c}<button data-civ-vaga="${r}" class="civ-vaga" aria-label="${ht(b("sala.civ", { civ: b(`civ.${d}`) }))}"${h ? "" : " disabled"}>${pe(d === "egito" ? "piramide" : "coliseu")}<span>${b(`civ.${d}`)}</span></button></div>`;
    }, i = Array.from({ length: o.vagas }, (r, n) => n);
    return e.modo !== 2 ? `<div class="vagas">${i.map(s).join("")}</div>` : `<div class="vagas times">${[0, 1].map((r) => `<div class="time"><p class="acct-k">${b("sala.time", { n: r + 1 })}</p>${i.filter((n) => o.times[n] === r).map(s).join("")}</div>`).join("")}</div>`;
  }
  /** na pausa do anfitrião: convidar um amigo, o código e quem está jogando junto */
  pauseFriend(e) {
    if (!this.amigoOn || e === "off" || e === "loading") return "";
    const a = this.convite, o = (i) => `<b>${ht(i)}</b>`;
    if (!e.logado) return `<p class="muted small">${b("amigo.semConta")}</p>`;
    if ((!a || a.estado === "erro") && this.escolhendoPapel) {
      const i = (r, n) => `<button id="btn-papel-${r}" class="big papel">${pe(n)}<span>${b(`papel.${r}`)}<small>${b(`papel.${r}.d`)}</small></span></button>`;
      return `<div class="acct on papeis"><p class="acct-l">${b("papel.pergunta")}</p><p class="acct-s">${b("papel.regra")}</p>${i("logistica", "villager")}${i("combate", "army")}<button id="btn-papel-voltar" class="link">${b("papel.voltar")}</button></div>`;
    }
    if (!a || a.estado === "erro") return `${a ? `<p class="saved fail">${b("amigo.erroCriar")}</p>` : ""}<button id="btn-convidar-amigo" class="big">${pe("amigo")}<span>${b("amigo.convidar")}</span></button><p class="muted small">${b("amigo.convidar.d")}</p>`;
    if (a.estado === "criando") return `<p class="muted">${b("amigo.criando")}</p>`;
    const s = a.papel ? `<p class="acct-s papeis-l">${b("papel.dele", { papel: o(b(`papel.${a.papel}`)) })} · ${b("papel.seu", { papel: o(b(`papel.${Ar(a.papel)}`)) })}</p>` : "";
    return `<div class="acct on convite"><p class="acct-k">${b("amigo.codigo")}</p><p class="codigo" aria-label="${ht((a.codigo ?? "").split("").join(" "))}">${ht(a.codigo ?? "")}</p>
      ${a.estado === "junto" ? `<p class="acct-l">${b("amigo.jogando", { name: o(a.nome ?? "") })}</p>` : `<p class="acct-s">${b("amigo.instrucoes")}</p><p class="acct-l">${b("amigo.esperando")}</p>`}
      ${s}${a.papel ? `<button id="btn-trocar-papeis" class="acct-btn">${b("papel.trocar")}</button>` : ""}
      <button id="btn-encerrar-convite" class="acct-btn">${b("amigo.encerrar")}</button></div>`;
  }
  soundRows() {
    return ["music", "sfx", "amb"].map((e) => `<div class="opt"><div class="opt-l">${b(`snd.${e}`)}</div><div class="seg">${[0, 1, 2, 3].map((a) => `<button data-${{ music: "musica", sfx: "efeitos", amb: "ambiente" }[e]}="${a}" aria-pressed="${ae.opts[e] === a}">${b(`snd.l${a}`)}</button>`).join("")}</div></div>`).join("");
  }
  lang() {
    return `<div class="seg" role="group" aria-label="${b("lang.label")}"><button id="btn-idioma-en" aria-pressed="${_t() === "en"}">EN</button><button id="btn-idioma-pt" aria-pressed="${_t() === "pt"}">PT</button></div>`;
  }
  /** na pausa: em que conta este jogo está sendo salvo (fora do site, nada) */
  pauseAccount(e, a) {
    if (a === "off" || a === "loading") return "";
    const o = a.logado ? a.apelido ?? "" : "", s = (r) => `<b>${ht(r)}</b>`, i = `<button id="btn-entrar-conta-pausa" class="acct-btn strong">${b("acct.pauseLogin")}</button>`;
    return e && e === o ? `<div class="acct on small"><p class="acct-l">${b("acct.pauseAccount", { name: s(o) })}</p></div>` : e ? `<div class="acct small warn"><p class="acct-l">${b("acct.pauseOther", { name: s(e) })}</p>${o ? `<button id="btn-perfil-conta-pausa" class="acct-btn">${b("acct.switch")}</button>` : i}</div>` : o ? `<div class="acct on small"><p class="acct-l">${b("acct.pauseAdopt", { name: s(o) })}</p></div>` : `<div class="acct small"><p class="acct-l">${b("acct.pauseNone")}</p>${i}</div>`;
  }
  render() {
    const e = this.screen, a = this.root;
    if (clearTimeout(this.autoFim), a.dataset.open = String(!!e), a.dataset.screen = e?.k ?? "", !e) {
      a.innerHTML = "";
      return;
    }
    if (e.k === "start") {
      const { acc: n, save: l, other: c } = e.info, d = typeof n == "object" && n.logado ? n.apelido ?? "" : "", h = (z) => `<b>${ht(z)}</b>`, f = l ? l.adopt ? b("save.adopt", { name: h(d) }) : d ? b("save.inAccount", { name: h(d) }) : b("save.deviceOnly") : "", m = n === "off" ? "" : n === "loading" ? `<div class="acct"><p class="acct-l">${b("acct.checking")}</p></div>` : n.logado ? `<div class="acct on"><p class="acct-k">${b("acct.yours")}</p><p class="acct-name">${ht(d)}</p><p class="acct-l">${b(e.info.pending ? "acct.looking" : "acct.savesHere")}</p>
            <button id="btn-perfil-conta" class="acct-btn">${b("acct.switch")}</button></div>` : `<div class="acct"><p class="acct-k">${b("acct.none")}</p><p class="acct-l">${b("acct.deviceOnly")}</p>
            <button id="btn-entrar-conta" class="acct-btn strong">${b("acct.login")}</button>
            ${c ? `<p class="acct-s">${b("acct.otherHint", { name: h(c) })}</p>` : `<p class="acct-s">${b("acct.why")}</p>`}</div>`, g = n !== "loading" && !e.info.pending, p = `${m}
        ${g && l ? `<button id="btn-continuar" class="big primary">${b("menu.continue")}<small>${b("menu.saved", { era: Qe(`era.${l.meta.era}`, l.meta.civ), y: l.meta.year, r: l.meta.rivals })}${l.meta.tipo === "nilo" ? b("menu.saved.nilo") : ""}${l.meta.regras === "beta" ? ` · ${b("regras.salvo")}` : ""}</small><small class="where">${f}</small></button>` : ""}
        <button id="btn-novo-jogo" class="big${g && l ? "" : " primary"}">${b("menu.new")}</button>
        ${this.amigoOn && n !== "off" ? `<button id="btn-entrar-amigo" class="big">${pe("amigo")}<span>${b("amigo.entrar")}</span></button>` : ""}
        ${this.onlineOn && n !== "off" ? `<button id="btn-jogar-online" class="big">${pe("online")}<span>${b("online.jogar")}</span></button>` : ""}
        <button id="btn-medalhas" class="big">${pe("medalha")}<span>${b("btn.medalhas")}</span></button>`, v = `<p class="acct-k">${b("online.jogar")}</p>
        ${d ? `<p class="acct-s">${b("online.jogar.d")}</p>
          <button id="btn-criar-partida" class="big primary"${this.partidaBusy ? " disabled" : ""}>${pe("online")}<span>${b("online.criar")}</span></button>
          <p class="acct-l">${b("online.digite")}</p>
          <input id="codigo-partida" class="codigo-in" maxlength="4" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-label="${b("online.digite")}" value="${ht(this.codigoPartida)}">
          <button id="btn-entrar-partida" class="big"${this.partidaBusy || !za.test(this.codigoPartida) ? " disabled" : ""}>${b("online.entrarBtn")}</button>
          <p class="acct-s" id="partida-msg" aria-live="polite">${ht(this.partidaMsg)}</p>` : `<p class="acct-l">${b("online.semConta")}</p><button id="btn-entrar-conta" class="acct-btn strong">${b("acct.login")}</button>`}
        <button id="btn-voltar-inicio" class="link">${b("menu.back")}</button>`, M = `<p class="acct-k">${b("amigo.entrar")}</p>
        ${d ? `<p class="acct-l">${b("amigo.digite")}</p>
          <input id="codigo-amigo" class="codigo-in" maxlength="4" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-label="${b("amigo.codigoCampo")}" value="${ht(this.codigo)}">
          <button id="btn-entrar-codigo" class="big primary"${this.amigoBusy || !za.test(this.codigo) ? " disabled" : ""}>${b("amigo.entrarBtn")}</button>
          <p class="acct-s" id="amigo-msg" aria-live="polite">${ht(this.amigoMsg)}</p>` : `<p class="acct-l">${b("amigo.semConta")}</p><button id="btn-entrar-conta" class="acct-btn strong">${b("acct.login")}</button>`}
        <button id="btn-voltar-inicio" class="link">${b("menu.back")}</button>`, k = n === "off" ? "" : `<p class="muted small">${d ? b("new.inAccount", { name: h(d) }) : b("new.deviceOnly")}${l && !l.adopt ? " " + b("new.replaces") : ""}</p>`, x = `<div class="opt"><div class="opt-l">${b("civ.label")}</div><div class="seg civs">${["roma", "egito"].map((z) => `<button data-civ="${z}" aria-pressed="${this.civ === z}">${pe(z === "egito" ? "piramide" : "coliseu")}<span>${b(`civ.${z}`)}</span></button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${b("civ.rivais")}</div><div class="seg civs">${["roma", "egito", "sorteio"].map((z) => `<button data-civ-rivais="${z}" aria-pressed="${this.civRivais === z}">${z === "sorteio" ? "" : pe(z === "egito" ? "piramide" : "coliseu")}<span>${b(`civ.${z}`)}</span></button>`).join("")}</div></div>`, A = `<div class="opt"><div class="opt-l">${b("mapa.label")}</div><div class="seg">${["lacio", "nilo"].map((z) => `<button data-mapa="${z}" aria-pressed="${this.mapa === z}">${b(`mapa.${z}`)}</button>`).join("")}</div></div>`, C = `${k}${x}${A}<div class="opt"><div class="opt-l">${b("menu.rivals")}</div><div class="seg">${[1, 2, 3].map((z) => `<button data-rivais="${z}" aria-pressed="${this.rivals === z}">${z}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${b("menu.difficulty")}</div><div class="seg">${[0, 1, 2].map((z) => `<button data-dificuldade="${z}" aria-pressed="${this.diff === z}">${b(`diff.${z}`)}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${b("regras.label")}</div><div class="seg">${["normal", "beta"].map((z) => `<button data-regras="${z}" aria-pressed="${this.regras === z}" title="${b("regras.segure")}">${b(`regras.${z}`)}</button>`).join("")}</div></div>
        <p class="muted small regras-dica">${b("regras.segure")}</p>
        <div class="regras-tip" id="regras-tip" aria-live="polite"${this.dicaRegras ? "" : " hidden"}>${this.dicaRegras ? this.textoRegras(this.dicaRegras) : ""}</div>
        <button id="btn-comecar" class="big primary">${b("menu.start")}</button>
        <button id="btn-voltar-inicio" class="link">${b("menu.back")}</button>`;
      a.innerHTML = `<div class="screen start">
        <div class="brand"><div class="logo">Origines</div><div class="tag">${b("menu.tagline")}</div></div>
        <div class="card panel">${e.step === "main" ? p : e.step === "amigo" ? M : e.step === "online" ? v : C}</div>
        <div class="foot">${this.lang()}<button id="btn-som-inicio" class="snd" title="${b(ae.opts.muted ? "snd.unmute" : "snd.mute")}" aria-label="${b(ae.opts.muted ? "snd.unmute" : "snd.mute")}" aria-pressed="${ae.opts.muted}">${pe(ae.opts.muted ? "mute" : "sound")}</button><span class="credits">${b("menu.credits")}</span></div>
        ${n === "off" ? `<p class="local">${b("menu.local")}</p>` : ""}</div>`;
    } else if (e.k === "pause")
      a.innerHTML = `<div class="screen pause"><div class="card panel">
        <h2>${b("pause.title")}</h2><p class="muted">${b("pause.time", { m: e.minutes })}${e.beta ? ` · ${b("regras.naPartida")}` : ""}</p>
        ${this.pauseAccount(e.owner, e.acc)}
        <button id="btn-voltar-jogo" class="big primary">${b("pause.resume")}</button>
        <button id="btn-salvar" class="big">${b("pause.save")}</button>
        ${e.saved ? `<p class="saved ${e.saved === "fail" ? "fail" : e.saved === "saving" ? "" : e.saved === "other" || e.saved === "localOnly" ? "warn" : "ok"}">${b({ saving: "pause.saving", both: "pause.savedBoth", local: "pause.saved", localOnly: "pause.savedLocalOnly", other: "pause.savedOther", cloudOnly: "pause.savedCloudOnly", fail: "pause.saveFail" }[e.saved], { name: `<b>${ht(e.owner)}</b>` })}</p>` : ""}
        ${this.pauseFriend(e.acc)}
        <div class="opt"><div class="opt-l">${b("q.label")}</div><div class="seg">${es.map((n, l) => `<button data-qualidade="${n.key}" aria-pressed="${e.quality === l}">${b(`q.${n.key}`)}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${b("lang.label")}</div>${this.lang()}</div>
        ${this.soundRows()}
        <div class="row2"><button id="btn-ajuda-pausa">${b("btn.help")}</button><button id="btn-sair">${b("pause.quit")}</button></div>
      </div></div>`;
    else if (e.k === "guest")
      a.innerHTML = `<div class="screen pause"><div class="card panel">
        <h2>${b("amigo.titulo", { name: ht(e.nome) })}</h2><p class="muted">${b("amigo.noJogoDe", { name: `<b>${ht(e.nome)}</b>` })}</p>
        ${e.papel ? `<p class="papel-guest">${b("papel.seuPapel", { papel: `<b>${b(`papel.${e.papel}`)}</b>` })}<br><small>${b(`papel.${e.papel}.d`)}</small></p>` : ""}
        <button id="btn-voltar-jogo" class="big primary">${b("pause.resume")}</button>
        <div class="opt"><div class="opt-l">${b("q.label")}</div><div class="seg">${es.map((n, l) => `<button data-qualidade="${n.key}" aria-pressed="${e.quality === l}">${b(`q.${n.key}`)}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${b("lang.label")}</div>${this.lang()}</div>
        ${this.soundRows()}
        <div class="row2"><button id="btn-ajuda-pausa">${b("btn.help")}</button><button id="btn-sair-amigo">${b("amigo.sair")}</button></div>
      </div></div>`;
    else if (e.k === "lobby") {
      const n = e.sala, l = n.eu === n.criador, c = n.vagas.filter(Boolean).length, d = n.vagas[n.criador] ?? "", h = [1, 2, 3, 4].map((p) => `<button data-modo="${p}" aria-pressed="${n.modo === p}">${b(`modo.${p}`)}</button>`).join(""), f = [0, 1, 2].map((p) => `<button data-dif-partida="${p}" aria-pressed="${n.dif === p}">${b(`diff.${p}`)}</button>`).join(""), m = ["normal", "beta"].map((p) => `<button data-regras-partida="${p}" aria-pressed="${n.regras === p}">${b(`regras.${p}`)}</button>`).join(""), g = n.mapa ? ["lacio", "nilo"].map((p) => `<button data-mapa-partida="${p}" aria-pressed="${n.mapa === p}">${b(`mapa.${p}`)}</button>`).join("") : "";
      a.innerHTML = `<div class="screen lobby"><div class="card panel">
        <h2>${b("sala.titulo")}</h2>
        <div class="acct on convite"><p class="acct-k">${b("sala.codigo")}</p><p class="codigo" aria-label="${ht(n.codigo.split("").join(" "))}">${ht(n.codigo)}</p><p class="acct-s">${b("sala.instrucoes")}</p></div>
        ${l ? `<div class="opt"><div class="opt-l">${b("sala.modo")}</div><div class="seg modos">${h}</div></div>
          <div class="opt"><div class="opt-l">${b("sala.dif")}</div><div class="seg">${f}</div></div>
          <div class="opt"><div class="opt-l">${b("regras.label")}</div><div class="seg">${m}</div></div>${g ? `
          <div class="opt"><div class="opt-l">${b("mapa.label")}</div><div class="seg">${g}</div></div>` : ""}` : `<p class="acct-l">${b(`modo.${n.modo}`)} · ${b("sala.dif")}: ${b(`diff.${n.dif}`)} · ${b("regras.label")}: ${b(`regras.${n.regras}`)}${n.mapa ? ` · ${b("mapa.label")}: ${b(`mapa.${n.mapa}`)}` : ""}</p>`}
        ${n.regras === "beta" ? `<div class="regras-tip">${this.textoRegras("beta")}</div>` : ""}
        <p class="muted small">${b(`modo.${n.modo}.d`)}</p>
        ${this.vagas(n, l)}
        ${n.civs ? `<p class="muted small">${b(l ? "sala.civs.criador" : "sala.civs")}</p>` : ""}
        ${l ? `<p class="muted small">${b("sala.trocar")}</p><button id="btn-comecar-partida" class="big primary"${c < 2 ? " disabled" : ""}>${b("sala.comecar")}</button>${c < 2 ? `<p class="muted small">${b("sala.precisa")}</p>` : ""}` : `<p class="acct-l">${b("sala.esperando", { name: `<b>${ht(d)}</b>` })}</p>`}
        <p class="acct-s" id="partida-msg" aria-live="polite">${ht(this.partidaMsg)}</p>
        <button id="btn-sair-sala" class="link">${b("sala.sair")}</button>
      </div></div>`;
    } else if (e.k === "online")
      a.innerHTML = `<div class="screen pause"><div class="card panel">
        <h2>${b("online.titulo")}</h2><p class="muted">${b(e.anfitriao ? "online.pausadoTodos" : "online.naoPausa")}</p>
        <button id="btn-voltar-jogo" class="big primary">${b("pause.resume")}</button>
        <div class="opt"><div class="opt-l">${b("q.label")}</div><div class="seg">${es.map((n, l) => `<button data-qualidade="${n.key}" aria-pressed="${e.quality === l}">${b(`q.${n.key}`)}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${b("lang.label")}</div>${this.lang()}</div>
        ${this.soundRows()}
        <div class="row2"><button id="btn-ajuda-pausa">${b("btn.help")}</button><button id="btn-sair-partida">${b("online.sair")}</button></div>
        <p class="muted small">${b("online.sair.d")}</p>
      </div></div>`;
    else if (e.k === "olhar")
      a.innerHTML = `<div class="screen end defeat"><div class="card panel">
        <h2>${b("online.perdeu")}</h2><p>${b(e.timeVivo ? "online.perdeu.time" : "online.perdeu.d")}</p>
        ${e.estat ? `<button id="btn-olhar-estatisticas" class="big">${pe("grafico")}<span>${b("fim.estat")}</span></button>` : ""}
        <button id="btn-olhar-partida" class="big primary">${b("online.olhar")}</button>
        <button id="btn-sair-partida" class="big">${b("online.sair")}</button>
      </div></div>`;
    else if (e.k === "info")
      a.innerHTML = `<div class="screen end"><div class="card panel">
        <h2>${ht(e.titulo)}</h2><p>${ht(e.texto)}</p>
        <button id="btn-fim-menu" class="big primary">${b("end.menu")}</button>
      </div></div>`;
    else if (e.k === "estat")
      a.innerHTML = R1(e.fim, e.premio, e.estado, e.rotulo, e.olhar), e.estado.aba === "grafico" && !e.estado.tabela && L1(a, e.fim, e.estado.serie), e.estado.aba === "resumo" && !e.premio.tocou && e.premio.ganhas.length && (e.premio.tocou = !0, da(`medalha.${Math.max(...e.premio.ganhas.map((n) => n.nivel))}`));
    else if (e.k === "medalhas")
      a.innerHTML = N1(Rd());
    else {
      const n = this.fimKey(e), l = !!e.fim && !!e.premio;
      a.innerHTML = `<div class="screen end ${e.result}"><div class="card panel${l ? " fim2" : ""}">
        <div class="fim-info"><h2>${b(n)}</h2><p>${e.desc ? ht(e.desc) : b(`${n}.d`)}</p><p class="muted">${Qe(`era.${e.era}`, e.fim?.tribos[e.fim.me]?.civ)} · ${b("pause.time", { m: e.minutes })}</p>
        ${l ? `<p class="titulo-fim">${b("fim.titulo", { t: `<b>${ht(qd(e.fim))}</b>` })}</p>${I1(e.premio)}` : ""}</div>
        <div class="fim-botoes">${l ? `<button id="btn-fim-estatisticas" class="big primary${e.auto ? " auto" : ""}">${pe("grafico")}<span>${b("fim.estat")}</span></button>` : ""}
        <button id="btn-fim-menu" class="big${l ? "" : " primary"}">${b("end.menu")}</button>
        <button id="btn-continuar-olhando" class="big">${b("end.watch")}</button></div>
      </div></div>`, e.auto && (this.autoFim = window.setTimeout(() => this.abrirEstat(), lg), a.querySelector(".card")?.addEventListener("pointerdown", () => {
        this.screen?.k === "end" && this.screen.auto && (this.screen.auto = !1, clearTimeout(this.autoFim), a.querySelector("#btn-fim-estatisticas")?.classList.remove("auto"));
      }, { capture: !0 }));
    }
    const o = (n, l) => a.querySelectorAll(n).forEach((c) => c.onclick = () => l(c)), s = () => {
      try {
        localStorage.setItem(Yl, JSON.stringify({ rivals: this.rivals, diff: this.diff, regras: this.regras, civ: this.civ, civRivais: this.civRivais, mapa: this.mapa }));
      } catch {
      }
    };
    o("#btn-idioma-en", () => Bl("en")), o("#btn-idioma-pt", () => Bl("pt")), o("#btn-continuar", () => this.act.cont()), o("#btn-novo-jogo", () => {
      this.screen?.k === "start" && (this.screen.step = "new", this.render());
    }), o("#btn-voltar-inicio", () => {
      this.screen?.k === "start" && (this.screen.step = "main", this.dicaRegras = null, this.render());
    }), o("[data-rivais]", (n) => {
      this.rivals = Number(n.dataset.rivais), s(), this.render();
    }), o("[data-dificuldade]", (n) => {
      this.diff = Number(n.dataset.dificuldade), s(), this.render();
    }), o("[data-civ]", (n) => {
      this.civ = n.dataset.civ === "egito" ? "egito" : "roma", s(), this.render();
    }), o("[data-mapa]", (n) => {
      this.mapa = n.dataset.mapa === "nilo" ? "nilo" : "lacio", s(), this.render();
    }), o("[data-civ-rivais]", (n) => {
      const l = n.dataset.civRivais;
      this.civRivais = l === "roma" || l === "egito" ? l : "sorteio", s(), this.render();
    }), o("#btn-comecar", () => {
      this.dicaRegras = null, this.act.start({ rivals: this.rivals, difficulty: this.diff, regras: this.regras, civ: this.civ, civRivais: this.civRivais, mapa: this.mapa });
    }), this.segurarRegras(s), o("#btn-voltar-jogo", () => this.act.resume()), o("#btn-salvar", async () => {
      if (this.screen?.k !== "pause" || this.screen.saved === "saving") return;
      this.screen.saved = "saving", this.render();
      const n = await this.act.save();
      this.screen?.k === "pause" && (this.screen.saved = n, this.render());
    }), o("#btn-entrar-conta", () => this.act.login()), o("#btn-entrar-conta-pausa", () => this.act.loginPause()), o("#btn-perfil-conta-pausa", () => this.act.profile()), o("#btn-perfil-conta", () => this.act.profile()), o("[data-qualidade]", (n) => {
      const l = es.findIndex((c) => c.key === n.dataset.qualidade);
      l >= 0 && (this.screen?.k === "pause" || this.screen?.k === "guest" || this.screen?.k === "online") && (this.screen.quality = l, this.act.quality(l), this.render());
    }), o("#btn-entrar-amigo", () => {
      this.screen?.k === "start" && (this.screen.step = "amigo", this.amigoMsg = "", this.amigoBusy = !1, this.render());
    }), o("#btn-entrar-codigo", () => {
      za.test(this.codigo) && !this.amigoBusy && this.act.entrarAmigo(this.codigo);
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
      za.test(this.codigoPartida) && !this.partidaBusy && this.act.entrarPartida(this.codigoPartida);
    }), o("[data-modo]", (n) => {
      this.screen?.k === "lobby" && this.act.cfgPartida(Number(n.dataset.modo), this.screen.sala.dif, this.screen.sala.regras, this.screen.sala.mapa);
    }), o("[data-dif-partida]", (n) => {
      this.screen?.k === "lobby" && this.act.cfgPartida(this.screen.sala.modo, Number(n.dataset.difPartida), this.screen.sala.regras, this.screen.sala.mapa);
    }), o("[data-regras-partida]", (n) => {
      this.screen?.k === "lobby" && this.act.cfgPartida(this.screen.sala.modo, this.screen.sala.dif, n.dataset.regrasPartida === "beta" ? "beta" : "normal", this.screen.sala.mapa);
    }), o("[data-mapa-partida]", (n) => {
      this.screen?.k === "lobby" && this.act.cfgPartida(this.screen.sala.modo, this.screen.sala.dif, this.screen.sala.regras, n.dataset.mapaPartida === "nilo" ? "nilo" : "lacio");
    }), o("[data-civ-vaga]", (n) => {
      if (this.screen?.k !== "lobby") return;
      const l = Number(n.dataset.civVaga);
      this.act.civVaga(this.screen.sala.civs?.[l] === "egito" ? "roma" : "egito", l);
    }), o("[data-vaga]", (n) => {
      if (this.screen?.k !== "lobby" || this.screen.sala.eu !== this.screen.sala.criador) return;
      const l = Number(n.dataset.vaga), c = this.vagaEscolhida;
      if (c < 0) {
        this.vagaEscolhida = l, this.render();
        return;
      }
      if (this.vagaEscolhida = -1, c === l) {
        this.render();
        return;
      }
      this.act.trocarVagas(c, l);
    }), o("#btn-comecar-partida", () => this.act.comecarPartida()), o("#btn-sair-sala", () => this.act.sairPartida()), o("#btn-sair-partida", () => this.act.sairPartida()), o("#btn-olhar-partida", () => this.act.olharPartida()), o("#btn-olhar-estatisticas", () => {
      this.screen?.k === "olhar" && this.screen.estat?.();
    });
    const i = a.querySelector("#codigo-partida");
    i && (i.oninput = () => {
      const n = Hl(i.value);
      i.value !== n && (i.value = n), this.codigoPartida = n, this.setPartidaMsg(this.partidaBusy ? this.partidaMsg : "", this.partidaBusy);
    }, i.onkeydown = (n) => {
      n.key === "Enter" && za.test(this.codigoPartida) && !this.partidaBusy && this.act.entrarPartida(this.codigoPartida);
    });
    const r = a.querySelector("#codigo-amigo");
    r && (r.oninput = () => {
      const n = Hl(r.value);
      r.value !== n && (r.value = n), this.codigo = n, this.setAmigoMsg(this.amigoBusy ? this.amigoMsg : "", this.amigoBusy);
    }, r.onkeydown = (n) => {
      n.key === "Enter" && za.test(this.codigo) && !this.amigoBusy && this.act.entrarAmigo(this.codigo);
    }, this.amigoBusy || setTimeout(() => r.focus({ preventScroll: !0 }), 50)), o("#btn-ajuda-pausa", () => this.act.help()), o("#btn-som-inicio", () => {
      ae.toggleMute(), this.render();
    }), o("[data-musica]", (n) => {
      ae.setOpts({ music: Number(n.dataset.musica), muted: !1 }), this.render();
    }), o("[data-efeitos]", (n) => {
      ae.setOpts({ sfx: Number(n.dataset.efeitos), muted: !1 }), this.render();
    }), o("[data-ambiente]", (n) => {
      ae.setOpts({ amb: Number(n.dataset.ambiente), muted: !1 }), this.render();
    }), o("#btn-sair", () => this.act.quit()), o("#btn-fim-menu", () => this.act.toMenu()), o("#btn-fim-estatisticas", () => this.abrirEstat()), o("[data-aba]", (n) => {
      const l = n.dataset.aba;
      this.screen?.k === "estat" && wd.includes(l) && (this.screen.estado.aba = l, this.render(), this.root.querySelector(`[data-aba="${l}"]`)?.focus({ preventScroll: !0 }));
    }), o("[data-grafico]", (n) => {
      const l = Number(n.dataset.grafico);
      this.screen?.k === "estat" && l >= 0 && l <= 3 && (this.screen.estado.serie = l, this.render(), this.root.querySelector(`[data-grafico="${l}"]`)?.focus({ preventScroll: !0 }));
    }), o("#btn-grafico-tabela", () => {
      this.screen?.k === "estat" && (this.screen.estado.tabela = !this.screen.estado.tabela, this.render());
    }), o("#btn-medalhas", () => {
      this.screen = { k: "medalhas", volta: this.screen }, this.render();
    }), o("#btn-medalhas-voltar", () => {
      this.screen?.k === "medalhas" && (this.screen = this.screen.volta, this.render());
    }), o("#btn-continuar-olhando", () => this.act.watch()), a.querySelector(".primary")?.focus({ preventScroll: !0 });
  }
}
function dg(t, e, a, o) {
  const s = a.filter((d) => t.isUnit(d) && t.owner[d] === e), i = s.filter((d) => t.kind[d] === ge.villager), r = s.filter((d) => t.kind[d] !== ge.villager), n = Math.round(o.x * 256), l = Math.round(o.z * 256), c = (d) => d.length ? [{ type: "move", player: e, ids: d, x: n, z: l }] : [];
  if (o.kind === "tile" && i.length) return { cmds: [{ type: "gather", player: e, ids: i, k: o.k }, ...c(r)], ping: "work" };
  if (o.kind === "building" && t.alive[o.e]) {
    const d = o.e;
    return t.owner[d] === e ? { cmds: [...i.length ? [{ type: "work", player: e, ids: i, target: d }] : [], ...c(r)], ping: i.length ? "work" : "move" } : { cmds: [{ type: "attack", player: e, ids: s, target: d }], ping: "attack" };
  }
  if (o.kind === "unit" && t.alive[o.e]) {
    const d = o.e;
    if (t.kind[d] === Ee) return { cmds: [...i.length ? [{ type: "work", player: e, ids: i, target: d }] : [], ...c(r)], ping: i.length ? "work" : "move" };
    if (t.owner[d] !== e && (t.owner[d] === De || t.hostile(e, t.owner[d]))) return { cmds: [{ type: "attack", player: e, ids: s, target: d }], ping: "attack" };
  }
  return { cmds: c(s), ping: "move" };
}
const hg = (t, e) => {
  for (const a of e) if (t.isUnit(a) && t.kind[a] === ge.villager) return !0;
  return !1;
}, ug = {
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
}, fg = {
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
}, mg = {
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
}, pg = { roma: ug, egito: fg, nilo: mg }, Yd = "origines_curiosidades", gg = 12;
function bg() {
  try {
    const t = JSON.parse(localStorage.getItem(Yd) ?? "{}");
    return t && typeof t == "object" ? t : {};
  } catch {
    return {};
  }
}
function vg(t) {
  try {
    localStorage.setItem(Yd, JSON.stringify(t));
  } catch {
  }
}
function yg(t, e) {
  return e === "nilo" ? [t, "nilo"] : [t];
}
function xg(t, e, a, o = 3, s = Math.random) {
  const i = bg(), r = [], n = yg(t, e);
  for (let l = 0; l < o; l++) {
    const c = n.length > 1 && l === 1 ? n[1] : n[0], d = pg[c][a], h = i[c] ?? [];
    let f = d.map((g, p) => p).filter((g) => !h.includes(g));
    f.length || (i[c] = [], f = d.map((g, p) => p));
    const m = f[Math.floor(s() * f.length)];
    r.push(d[m]), i[c] = [...(i[c] ?? []).filter((g) => g !== m), m].slice(-Math.min(gg, d.length - 1));
  }
  return vg(i), r;
}
const Kr = 3, kg = 3e3, Mg = 350, Jl = (t) => t.replace(/[&<>"]/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[e]);
function Ag(t, e, a, o = kg) {
  const s = xg(t, e, _t() === "pt" ? "pt" : "en", Kr), i = document.createElement("div");
  i.id = "carregando", i.className = "carregando", i.setAttribute("role", "dialog"), i.setAttribute("aria-modal", "true"), i.setAttribute("aria-label", b("carregando.titulo")), i.innerHTML = `<div class="carregando-meio">
      <div class="carregando-ic">${pe(t === "egito" ? "piramide" : "coliseu")}</div>
      <div class="carregando-t">${Jl(b("carregando.titulo"))}</div>
      <div class="carregando-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
      <div class="carregando-voce">${Jl(b("carregando.voce"))}</div>
      <p class="carregando-frase" role="status" aria-live="polite"></p>
    </div>`, document.body.appendChild(i);
  const r = i.querySelector(".carregando-frase"), n = i.querySelector(".carregando-barra"), l = n.querySelector("i"), c = (z) => z.stopPropagation();
  addEventListener("keydown", c, !0);
  let d = 0, h = 0, f = !1;
  const m = () => {
    f || (f = !0, clearTimeout(d), cancelAnimationFrame(h), removeEventListener("keydown", c, !0), i.remove());
  }, g = (z) => {
    r.classList.remove("vis"), clearTimeout(d), d = window.setTimeout(() => {
      r.textContent = s[z], r.dataset.n = String(z + 1), r.classList.add("vis");
    }, z ? 200 : 0);
  }, p = Kr * o;
  let v = 0, M = -1, k = -1, x = -1, A = !1;
  const C = (z) => {
    M >= 0 && (v += Math.min(250, Math.max(0, z - M))), M = z;
    const T = Math.min(Kr - 1, Math.floor(v / o));
    T !== k && (k = T, g(T));
    const P = Math.min(1, v / p);
    l.style.transform = `scaleX(${P})`;
    const R = Math.round(P * 100);
    if (R !== x && (x = R, n.setAttribute("aria-valuenow", String(R))), v >= p && !A && (A = !0, i.classList.add("saindo"), a.saindo?.()), v >= p + Mg) {
      m(), a.fim();
      return;
    }
    h = requestAnimationFrame(C);
  };
  return h = requestAnimationFrame(C), m;
}
const Zl = (t) => t === "egito" ? 1 : 0, Jd = (t) => t === 1 || t === "egito" ? "egito" : "roma", zg = (t) => t === "nilo" ? 1 : 0, Zd = (t) => t === 1 || t === "nilo" ? "nilo" : "lacio", Qd = 2, eh = [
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
], Ql = /* @__PURE__ */ new WeakMap();
function $g(t) {
  let e = Ql.get(t);
  if (e) return e;
  const a = $c(t.map.seed, t.players.length, t.map.versao, t.map.tipo), o = a.size * a.size, s = new Uint8Array(o), i = new Int32Array(o);
  for (let r = 0; r < o; r++) a.tree[r] && (i[r] = a.wood[r] * 100);
  for (const r of a.res) {
    const n = r.z * a.size + r.x;
    s[n] = r.kind, i[n] = r.amount * 100;
  }
  return e = { tree: a.tree, kind: s, amt: i }, Ql.set(t, e), e;
}
function Tg(t) {
  const e = [];
  let a = 0, o = 0;
  for (let s = 0; s < t.length; s++) {
    const i = t[s] ? 1 : 0;
    i === a ? o++ : (e.push(o), a = i, o = 1);
  }
  return e.push(o), e;
}
function ec(t, e) {
  let a = 0, o = 0;
  for (const s of t)
    o && e.fill(1, a, a + s), a += s, o ^= 1;
}
function f0(t) {
  const e = $g(t), a = t.size, o = t.top, s = {};
  for (const d of eh) s[d] = Array.from(t[d].subarray(0, o));
  const i = [];
  for (let d = 0; d < o; d++) t.alive[d] && t.queue[d].length && i.push([d, t.queue[d].slice()]);
  const r = [], n = [], l = [];
  for (let d = 0; d < a * a; d++)
    e.tree[d] && !t.map.tree[d] && r.push(d), t.resAmt[d] !== e.amt[d] && n.push(d, t.resAmt[d]), t.resKind[d] !== e.kind[d] && l.push(d, t.resKind[d]);
  const c = t.players.find((d) => !d.ai) ?? t.players[0];
  return {
    v: Qd,
    mapa: t.map.versao,
    ...t.map.tipo === "nilo" ? { tipo: 1 } : {},
    seed: t.map.seed,
    players: t.players.length,
    humans: t.players.filter((d) => !d.ai).length,
    difficulty: t.difficulty,
    tick: t.tick,
    rng: t.rng.save(),
    top: o,
    ent: s,
    queue: i,
    P: t.players.map((d) => ({ res: { ...d.res }, era: d.era, aging: d.aging, agingB: d.agingB, hunger: d.hunger, defeated: d.defeated, lastAlert: d.lastAlert, ai: d.ai, tech: d.tech, fundada: d.fundada, ...d.civ === "egito" ? { civ: 1 } : {} })),
    ai: t.ai.map((d) => JSON.parse(JSON.stringify(d))),
    barbNext: t.barbNext,
    barbWarned: t.barbWarned,
    outcome: t.outcome,
    ...t.times ? { times: t.times.slice(), vencedor: t.vencedor } : {},
    ...t.beta ? { regras: "beta" } : {},
    cut: r,
    amt: n,
    kindDiff: l,
    explored: t.explored.map(Tg),
    projectiles: t.projectiles.map((d) => ({ ...d })),
    est: Pu(t.est),
    ...t.marAte.some(Boolean) ? { mar: t.marAte.slice() } : {},
    meta: { era: c.era, year: t.year, rivals: t.players.filter((d) => d.ai).length, difficulty: t.difficulty, minutes: Math.floor(t.tick / 600), ...t.beta ? { regras: "beta" } : {}, ...c.civ === "egito" ? { civ: "egito" } : {}, ...t.map.tipo === "nilo" ? { tipo: "nilo" } : {} }
  };
}
function As(t) {
  if (!t || t.v !== 1 && t.v !== Qd) throw new Error("save version");
  const e = t.v === 1 ? 1 : t.mapa;
  if (typeof e != "number" || !Number.isInteger(e) || e < 1 || e > _n) throw new Error("save version");
  const a = Array.isArray(t.times) && t.times.length === t.players && t.times.every((r) => Number.isInteger(r) && r >= 0 && r < 8) ? t.times : void 0, o = new Kn(t.seed, t.players, { humans: t.humans, difficulty: t.difficulty, mapa: e, times: a, regras: xc(t.regras), tipo: Zd(t.tipo) }), s = o.size, i = s * s;
  for (const r of eh) {
    const n = o[r];
    n.fill(r === "ignoreT" || r === "dropB" || r === "tgt" || r === "alvo2" ? -1 : 0), t.ent[r] && n.set(t.ent[r]);
  }
  o.top = t.top;
  for (let r = 0; r < be; r++)
    o.queue[r] = [], o.field[r] = null, o.path[r] = null;
  for (const [r, n] of t.queue) o.queue[r] = n.slice();
  if (o.px.set(o.x), o.pz.set(o.z), !t.ent.foodMode)
    for (let r = 0; r < t.top; r++) o.alive[r] && o.kind[r] === ve + Fe.center && (o.hp[r] = Math.min(he[Fe.center].hp, o.hp[r] * 2));
  for (const r of t.cut)
    o.map.tree[r] = 0, o.map.wood[r] = 0;
  for (let r = 0; r < t.amt.length; r += 2) o.resAmt[t.amt[r]] = t.amt[r + 1];
  for (let r = 0; r < t.kindDiff.length; r += 2) o.resKind[t.kindDiff[r]] = t.kindDiff[r + 1];
  for (let r = 0; r < i; r++) o.resKind[r] === Nt && o.resAmt[r] <= 0 && (o.resKind[r] = 0, o.resAmt[r] = 0);
  for (let r = 0; r < i; r++) !o.map.tree[r] && !o.resKind[r] && (o.resAmt[r] = 0);
  o.bAt.fill(0);
  for (let r = 0; r < i; r++) o.blocked[r] = ms(o.map.terrain[r]) || o.map.tree[r] || o.resKind[r] ? 1 : 0;
  for (let r = 0; r < o.top; r++) if (o.alive[r] && o.kind[r] >= ve) {
    const [n, l, c] = o.footprint(r), d = he[o.kind[r] - ve];
    for (let h = 0; h < c; h++) for (let f = 0; f < c; f++) {
      const m = (l + h) * s + n + f;
      o.bAt[m] = r + 1, !d.walk && !d.wall && (o.blocked[m] = 1);
    }
  }
  o.refazBloqueios(), t.explored.forEach((r, n) => {
    o.explored[n].fill(0), ec(r, o.explored[n]);
  }), t.P.forEach((r, n) => {
    const l = o.players[n];
    Object.assign(l.res, r.res), l.era = r.era, l.aging = r.aging, l.agingB = r.agingB, l.hunger = r.hunger, l.defeated = r.defeated, l.lastAlert = r.lastAlert, l.ai = r.ai, l.tech = r.tech ?? 0, l.fundada = Number.isInteger(r.fundada) ? r.fundada : -1, l.civ = Jd(r.civ);
  }), o.ai = t.ai.map((r) => JSON.parse(JSON.stringify(r))), o.barbNext = t.barbNext, o.barbWarned = t.barbWarned, o.outcome = t.outcome, a && Number.isInteger(t.vencedor) && (o.vencedor = t.vencedor), o.tick = t.tick, o.rng.load(t.rng), o.projectiles = t.projectiles.map((r) => ({ ...r })), o.est = Iu(t.est, o) ?? Gn(o, t.tick), o.marAte = o.players.map((r, n) => Array.isArray(t.mar) && Number.isInteger(t.mar[n]) && t.mar[n] > 0 ? t.mar[n] : 0), o.events.length = 0;
  for (let r = 0; r < o.top; r++) o.alive[r] && o.state[r] === Mt && (o.task[r] === Ye ? o.goPoint(r, o.slotX[r], o.slotZ[r]) : o.state[r] = Xe);
  return o.updateFog(), t.explored.forEach((r, n) => {
    o.explored[n].fill(0), ec(r, o.explored[n]);
  }), o;
}
const tc = "origines_save_v1", hr = "origines_save_meta_v1", jo = (t) => t ? `${tc}@${t}` : tc, Zs = (t) => t ? `${hr}@${t}` : hr;
function th(t, e) {
  try {
    return localStorage.setItem(jo(e), JSON.stringify(t)), localStorage.setItem(Zs(e), JSON.stringify(t.meta)), !0;
  } catch {
    return !1;
  }
}
function ac(t, e) {
  const a = f0(t);
  return a.meta.savedAt = Date.now(), { d: a, ok: th(a, e) };
}
function Cg(t, e) {
  th(t, e);
}
function _s(t) {
  try {
    const e = localStorage.getItem(Zs(t));
    return e && localStorage.getItem(jo(t)) ? JSON.parse(e) : null;
  } catch {
    return null;
  }
}
function Sg(t) {
  try {
    const e = localStorage.getItem(jo(t));
    return e ? As(JSON.parse(e)) : null;
  } catch {
    return null;
  }
}
function m0(t) {
  try {
    localStorage.removeItem(jo(t)), localStorage.removeItem(Zs(t));
  } catch {
  }
}
function p0(t, e) {
  if (t !== e)
    try {
      const a = localStorage.getItem(jo(t)), o = localStorage.getItem(Zs(t));
      if (!a || !o) return;
      localStorage.setItem(jo(e), a), localStorage.setItem(Zs(e), o), m0(t);
    } catch {
    }
}
function Eg(t) {
  try {
    const e = localStorage.getItem(jo(t));
    if (!e) return null;
    const a = JSON.parse(e);
    return { seed: a.seed, tick: a.tick };
  } catch {
    return null;
  }
}
const ah = "origines_save_contas_v1", Pg = () => {
  try {
    return localStorage.getItem(ah) === "1";
  } catch {
    return !0;
  }
}, Ig = () => {
  try {
    localStorage.setItem(ah, "1");
  } catch {
  }
};
function Rg() {
  const t = [];
  try {
    for (let e = 0; e < localStorage.length; e++) {
      const a = localStorage.key(e);
      if (!a || !a.startsWith(hr + "@")) continue;
      const o = a.slice(hr.length + 1), s = _s(o);
      s && t.push({ dono: o, meta: s });
    }
  } catch {
  }
  return t.sort((e, a) => (a.meta.savedAt ?? 0) - (e.meta.savedAt ?? 0));
}
const g0 = "/api/origines/save", oh = !location.pathname.startsWith("/jogar/");
let Yt = null, Ka = null, sh = oh;
const ih = [], Qs = () => ih.forEach((t) => t()), Cr = () => sh ? !Yt || !Ka ? "off" : Ka : "loading", wg = (t) => {
  ih.push(t);
}, _o = () => !!Ka?.logado, Za = () => Ka?.logado ? Ka.apelido ?? "" : "";
async function qg() {
  if (!oh) {
    try {
      const t = window;
      t.QGConta || await new Promise((e, a) => {
        const o = document.createElement("script");
        o.src = "/conta.js?v=2", o.onload = () => e(), o.onerror = () => a(new Error("conta")), document.head.appendChild(o);
      }), Yt = t.QGConta ?? null, Yt && (Ka = await Yt.me(), Yt.aoMudar((e) => {
        Ka = e, Qs();
      }));
    } catch {
      Yt = null, Ka = null;
    }
    sh = !0, Qs();
  }
}
async function fo() {
  if (!Yt) return;
  const t = Za();
  try {
    const e = await Yt.me();
    e && (Ka = e);
  } catch {
  }
  Za() !== t && Qs();
}
const oc = async () => {
  Yt && (await Yt.entrar(), await fo(), Qs());
};
async function Og() {
  Yt && (await Yt.perfil(), await fo(), _o() || (await Yt.entrar({ aba: "entrar" }), await fo()), Qs());
}
async function Ng() {
  if (!_o()) return null;
  try {
    const t = await fetch(g0, { credentials: "same-origin" });
    return t.ok ? (await t.json()).save ?? null : null;
  } catch {
    return null;
  }
}
async function rh() {
  if (!_o()) return null;
  try {
    const t = await fetch(`${g0}?dados=1`, { credentials: "same-origin" });
    return t.ok ? (await t.json()).dados ?? null : null;
  } catch {
    return null;
  }
}
const nh = (t, e = !1) => fetch(g0, { method: "POST", credentials: "same-origin", keepalive: e, headers: { "content-type": "application/json" }, body: JSON.stringify(t) });
async function sc(t, e, a = !1) {
  if (a || await fo(), !_o()) return "none";
  if (!e || Za() !== e) return "other";
  try {
    const o = { dados: t };
    return a && JSON.stringify(o).length > 6e4 && (a = !1), (await nh(o, a)).ok ? "ok" : "fail";
  } catch {
    return "fail";
  }
}
async function Bg(t) {
  if (await fo(), !(!t || Za() !== t))
    try {
      await nh({ apagar: !0 });
    } catch {
    }
}
const Fg = (t) => ({ era: t.era, year: t.ano, rivals: t.rivais, difficulty: t.dificuldade, minutes: t.minutos, savedAt: t.salvoEm }), lh = ["move", "amove", "gather", "work", "attack", "build", "train", "cancel", "ageup", "rally", "stop", "food", "research", "trade", "wall", "ia", "road", "disband", "testudo"], yo = 400, Dg = ba, Lg = 600, Ns = (t) => typeof t == "number" && Number.isInteger(t) && Math.abs(t) <= 2 ** 32;
function Rn(t) {
  const e = [lh.indexOf(t.type), t.player], a = (o) => {
    e.push(o.length, ...o);
  };
  switch (t.type) {
    case "move":
    case "amove":
      a(t.ids), e.push(t.x, t.z);
      break;
    case "gather":
      a(t.ids), e.push(t.k);
      break;
    case "work":
    case "attack":
      a(t.ids), e.push(t.target);
      break;
    case "build":
      a(t.ids), e.push(Fe[t.key], t.tx, t.tz);
      break;
    case "train":
      e.push(t.building, ge[t.key]);
      break;
    case "cancel":
    case "ageup":
      e.push(t.building);
      break;
    case "rally":
      e.push(t.building, t.x, t.z);
      break;
    case "stop":
    case "disband":
      a(t.ids);
      break;
    case "food":
    case "testudo":
      a(t.ids), e.push(t.on ? 1 : 0);
      break;
    case "research":
      e.push(t.building, Vi[t.key]);
      break;
    case "trade":
      e.push(t.building, Oo.indexOf(t.give), Oo.indexOf(t.get));
      break;
    case "wall":
    case "road":
      a(t.ids), a(t.tiles);
      break;
  }
  return e;
}
function ch(t) {
  if (!Array.isArray(t) || t.length < 2 || t.length > Lg || !t.every(Ns)) return null;
  const e = t;
  let a = 2, o = !0;
  const s = () => a >= e.length ? (o = !1, 0) : e[a++], i = (d) => {
    const h = s();
    if (h < 0 || h > d || a + h > e.length)
      return o = !1, [];
    const f = e.slice(a, a + h);
    return a += h, f;
  }, r = (d, h) => {
    const f = d[h];
    return f || (o = !1), f?.key ?? "";
  }, n = lh[e[0]], l = e[1];
  let c = null;
  switch (n) {
    case "move":
    case "amove": {
      const d = i(yo);
      c = { type: n, player: l, ids: d, x: s(), z: s() };
      break;
    }
    case "gather": {
      const d = i(yo);
      c = { type: "gather", player: l, ids: d, k: s() };
      break;
    }
    case "work":
    case "attack": {
      const d = i(yo);
      c = { type: n, player: l, ids: d, target: s() };
      break;
    }
    case "build": {
      const d = i(yo);
      c = { type: "build", player: l, ids: d, key: r(he, s()), tx: s(), tz: s() };
      break;
    }
    case "train": {
      const d = s();
      c = { type: "train", player: l, building: d, key: r(H, s()) };
      break;
    }
    case "cancel":
    case "ageup":
      c = { type: n, player: l, building: s() };
      break;
    case "rally":
      c = { type: "rally", player: l, building: s(), x: s(), z: s() };
      break;
    case "stop":
    case "disband":
      c = { type: n, player: l, ids: i(yo) };
      break;
    case "food":
    case "testudo": {
      const d = i(yo), h = s();
      h !== 0 && h !== 1 && (o = !1), c = { type: n, player: l, ids: d, on: h === 1 };
      break;
    }
    case "research": {
      const d = s();
      c = { type: "research", player: l, building: d, key: r(Ga, s()) };
      break;
    }
    case "trade": {
      const d = s(), h = Oo[s()], f = Oo[s()];
      (!h || !f) && (o = !1), c = { type: "trade", player: l, building: d, give: h, get: f };
      break;
    }
    case "wall":
    case "road": {
      const d = i(yo);
      c = { type: n, player: l, ids: d, tiles: i(Dg) };
      break;
    }
    case "ia":
      c = { type: "ia", player: l };
      break;
    default:
      return null;
  }
  return o && a === e.length ? c : null;
}
class dh {
  constructor() {
    y(this, "ordens", []);
    y(this, "marcas", []);
    y(this, "avisado", 0);
  }
  /** começa (ou recomeça, depois de mandar o jogo ao amigo) a partir deste mundo */
  ligar(e) {
    this.ordens = [], this.marcas = [], this.avisado = e.tick, e.onApplied = (a, o) => {
      for (const s of o) this.ordens.push([a, ...Rn(s)]);
    };
  }
  /** depois de cada passo: a cada 50 passos, a impressão digital da partida */
  depoisDoPasso(e) {
    e.tick % 50 === 0 && this.marcas.push([e.tick, e.hash()]);
  }
  /** o turno para mandar agora, ou null: de 2 em 2 passos, ou já se tem ordem ou impressão para mandar
   *  (agora: na pausa, para o amigo parar no mesmo passo) */
  turno(e, a = !1) {
    if (e.tick <= this.avisado || !a && !this.ordens.length && !this.marcas.length && e.tick - this.avisado < 2) return null;
    const o = [e.tick, this.marcas, this.ordens];
    return this.marcas = [], this.ordens = [], this.avisado = e.tick, o;
  }
  /** ordem que chegou do amigo: entra no jogo como ordem de fora, sempre para a tribo de quem joga (me). Com papéis
   *  (D31), `filtro` tira dela o que não é do papel do amigo; se não sobrar nada, ela não entra */
  ordemDoAmigo(e, a, o, s) {
    let i = ch(a);
    return !i || i.type === "ia" || (i.player = o, s && (i = s(i), !i)) ? null : (e.issue(i, !0), i);
  }
}
class hh {
  constructor() {
    /** pode simular até este passo (o anfitrião já avisou tudo o que aconteceu antes dele) */
    y(this, "ate", 0);
    /** a impressão digital deu diferente: precisa pedir o jogo de novo */
    y(this, "divergiu", !1);
    y(this, "marcas", /* @__PURE__ */ new Map());
  }
  /** começa a partir do mundo que veio do anfitrião */
  ligar(e) {
    this.ate = e.tick, this.marcas.clear(), this.divergiu = !1;
  }
  /** um turno do anfitrião: agenda as ordens nos passos certos. false se a mensagem não é um turno válido */
  receber(e, a) {
    if (!Array.isArray(a) || a.length !== 3 || !Ns(a[0]) || !Array.isArray(a[1]) || !Array.isArray(a[2])) return !1;
    const [o, s, i] = a;
    if (o < this.ate) return !1;
    for (const r of i) {
      if (!Array.isArray(r) || !Ns(r[0]) || r[0] < e.tick) continue;
      const n = ch(r.slice(1));
      n && e.schedule(n, r[0]);
    }
    for (const r of s) Array.isArray(r) && Ns(r[0]) && Ns(r[1]) && this.marcas.set(r[0], r[1]);
    return this.ate = o, !0;
  }
  /** depois de cada passo: confere a impressão digital, se o anfitrião mandou uma para este passo */
  depoisDoPasso(e) {
    const a = this.marcas.get(e.tick);
    a !== void 0 && (this.marcas.delete(e.tick), a !== e.hash() && (this.divergiu = !0));
  }
}
const uh = new URLSearchParams(location.search), fh = (uh.get("online") || `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/online/origines`) + "/partida", mh = fh.replace(/^ws/, "http"), jg = !location.pathname.startsWith("/jogar/") && !uh.get("online"), Wt = (t, e = 0) => typeof t == "number" && Number.isInteger(t) ? t : e, ic = (t) => t === 1 ? "beta" : "normal", Xr = (t) => Array.isArray(t) ? t.filter((e) => typeof e == "number" && Number.isInteger(e)) : [], rc = (t) => Array.isArray(t) ? t.slice(0, 4).map((e) => typeof e == "string" ? e.slice(0, 40) : "") : [], nc = (t) => Array.isArray(t) ? t.slice(0, 4).map(Jd) : void 0, lc = (t) => t === 0 || t === 1 ? Zd(t) : void 0;
let _g = null;
function Gg() {
  return jg ? Promise.resolve(!1) : _g ?? (_g = fetch(mh + "/saude", { cache: "no-store" }).then((t) => t.ok ? t.json() : null).then((t) => !!t?.ok && !!t?.banco).catch(() => !1));
}
class ei {
  constructor(e, a) {
    y(this, "codigo", "");
    y(this, "ws", null);
    y(this, "fechado", !1);
    y(this, "caiuEm", 0);
    this.criar = e, this.on = a;
  }
  /** quem cria: pede um código ao servidor e entra na sala */
  static async nova(e) {
    const a = await fetch(mh + "/nova", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: "{}" });
    if (!a.ok) throw new Error(a.status === 401 ? "conta" : "rede");
    const { codigo: o } = await a.json();
    if (!za.test(o)) throw new Error("rede");
    const s = new ei(!0, e);
    return s.codigo = o, s.abrir(), s;
  }
  /** quem entra com o código */
  static entrar(e, a) {
    const o = new ei(!1, a);
    return o.codigo = e, o.abrir(), o;
  }
  abrir() {
    let e;
    try {
      e = new WebSocket(`${fh}/sala/${this.codigo}?modo=${this.criar ? "criar" : "entrar"}&v=${Xs}`);
    } catch {
      this.caiu();
      return;
    }
    this.ws = e, e.onmessage = (a) => {
      this.ws === e && typeof a.data == "string" && this.receber(a.data);
    }, e.onclose = () => {
      this.ws === e && (this.ws = null, this.fechado || this.caiu());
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
  receber(e) {
    let a;
    try {
      a = JSON.parse(e);
    } catch {
      return;
    }
    switch (a.t) {
      case "ok":
        this.caiuEm = 0, this.criar = !1;
        break;
      // voltando, entra como quem já está (a vaga é dela)
      case "sala":
        this.on({ t: "sala", sala: { codigo: this.codigo, modo: Wt(a.modo, 1), dif: Wt(a.dif, 1), regras: ic(a.regras), vagas: rc(a.vagas), criador: Wt(a.criador), eu: Wt(a.eu, -1), mapa: lc(a.mapa), civs: nc(a.civs) } });
        break;
      case "comeca":
        this.on({ t: "comeca", c: { semente: Wt(a.semente), modo: Wt(a.modo, 1), dif: Wt(a.dif, 1), regras: ic(a.regras), vagas: rc(a.vagas), eu: Wt(a.eu, -1), anf: Wt(a.anf), fora: Xr(a.fora), volta: a.volta === !0, mapa: lc(a.mapa) ?? "lacio", civs: nc(a.civs) ?? [] } });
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
        this.on({ t: "ordem", v: Wt(a.v, -1), d: a.d });
        break;
      case "r":
        this.on({ t: "pede", v: Wt(a.v, -1) });
        break;
      case "sinal": {
        const o = Xr(a.d);
        o.length === 4 && this.on({ t: "sinal", v: o[0], tipo: o[1], x: o[2], z: o[3] });
        break;
      }
      case "caiu":
      case "voltou":
      case "saiu":
        this.on({ t: a.t, v: Wt(a.v, -1) });
        break;
      case "anfitriao":
        this.on({ t: "anfitriao", v: Wt(a.v, -1), fora: Xr(a.fora) });
        break;
      case "fim":
        this.fechar(), this.on({ t: "fim", motivo: typeof a.motivo == "string" ? a.motivo : "" });
        break;
      case "erro":
        this.fechar(), this.on({ t: "erro", msg: typeof a.msg == "string" ? a.msg : "" });
        break;
    }
  }
  enviar(e) {
    this.ws && this.ws.readyState === WebSocket.OPEN && this.ws.send(typeof e == "string" ? e : JSON.stringify(e));
  }
  // sala de espera (só quem criou)
  /** mapa: só com o servidor que conhece o mapa (o de antes recusa a mensagem com 4 números) */
  cfg(e, a, o, s) {
    const i = [e, a, o === "beta" ? 1 : 0];
    s && i.push(zg(s)), this.enviar({ t: "cfg", d: i });
  }
  /** D46: a civilização da minha vaga (de qualquer pessoa) ou de uma vaga do computador (só quem criou) */
  civ(e, a) {
    this.enviar({ t: "civ", d: a === void 0 ? [Zl(e)] : [Zl(e), a] });
  }
  trocar(e, a) {
    this.enviar({ t: "troca", d: [e, a] });
  }
  comecar() {
    this.enviar('{"t":"comeca"}');
  }
  // partida
  /** anfitrião: o turno (protocolo.ts) */
  turno(e) {
    this.enviar({ t: "t", d: e });
  }
  /** anfitrião: o jogo salvo (já em JSON), para todos recomeçarem dele */
  jogo(e) {
    this.enviar(`{"t":"s","v":${Xs},"d":${e}}`);
  }
  /** anfitrião: pausou ou voltou ao jogo (vale para todos) */
  pausa(e) {
    this.enviar({ t: "p", d: [e ? 1 : 0] });
  }
  /** anfitrião sem a partida (recarregou a página): outra pessoa passa a dar o ritmo */
  cede() {
    this.enviar('{"t":"cede"}');
  }
  /** uma ordem da minha tribo (em números); o servidor carimba a vaga */
  ordem(e) {
    this.enviar({ t: "c", d: e });
  }
  /** pede o jogo de novo (deu diferente, ou ficou muito para trás) */
  pedir() {
    this.enviar('{"t":"r"}');
  }
  /** um sinal pronto no mapa, para os aliados (tipo: posição em SINAIS; x, z: o tile) */
  sinal(e, a, o) {
    this.enviar({ t: "sinal", d: [e, a, o] });
  }
  /** sair de vez (na partida, o computador assume a tribo) */
  sair() {
    this.fechado || (this.enviar('{"t":"sai"}'), this.fechar());
  }
  fechar() {
    this.fechado = !0;
    const e = this.ws;
    this.ws = null, e && setTimeout(() => {
      try {
        e.close();
      } catch {
      }
    }, 150);
  }
}
const ph = [
  ["Botões e ordens", ["ui.click", "ui.denied", "sel.villager", "sel.soldier", "sel.building", "order.move", "order.work", "order.attack", "place", "place.bad", "trained", "built"]],
  ["Avisos", ["horn", "drums.war", "gong", "tech", "metal", "fair", "winter", "spring", "hunger", "soft", "coins", "festa"]],
  ["Avisos do Egito e do Nilo", ["horn.eg", "festa.eg", "cheia"]],
  // D46 e D47
  ["Fim da partida", ["medalha.1", "medalha.2", "medalha.3", "maravilha", "maravilha.eg"]],
  // D43: o som das medalhas; M4: o Coliseu pronto; D46: a pirâmide
  ["Trabalho", ["work.chop", "work.pick", "work.pickMetal", "work.hoe", "work.mallet", "work.rustle", "drop.wood", "drop.stone", "drop.food", "drop.metal", "tree.fall", "res.crumble"]],
  ["Batalha", ["hit.club", "hit.axe", "hit.sword", "hit.spear", "hit.wall", "hit.bite", "hit.boar", "hit.aurochs", "throw", "bow", "tower", "sling", "scorpio", "ballista", "arrow.hit", "spear.hit", "stone.hit", "ram.boom", "ram.creak", "puff", "fall.animal", "crash"]],
  ["Animais", ["animal.sheep", "animal.horse", "animal.dog", "animal.wolf", "animal.howl", "animal.boar", "animal.aurochs", "animal.deer", "animal.crow", "animal.hooves", "bird"]],
  ["Bichos do Nilo", ["animal.gazela", "animal.crocodilo", "animal.hipopotamo", "animal.ra"]]
  // D47
], Hg = {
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
  "animal.ra": "Rã (perto do rio, no Nilo)"
}, Ug = [
  ["age:1", "Chegou o Neolítico"],
  ["age:2", "Chegou a Idade dos Metais"],
  ["age:3", "Chegou o Reino (Fundação de Roma)"],
  ["age:4", "Chegou a República"],
  ["age:5", "Chegou o Império"],
  ["age:3:eg", "Egito: Antigo Império (Unificar as Duas Terras)"],
  ["age:4:eg", "Egito: Médio Império (Reunificar o Egito)"],
  ["age:5:eg", "Egito: Novo Império (Expulsar os hicsos)"],
  ["victory", "Vitória"],
  ["defeat", "Derrota"]
], Vg = ["Pedra", "Neolítico", "Metais", "Reino", "República", "Império"], Wg = ["calma", "animada", "calma 2"], Kg = ["primavera", "verão", "outono", "inverno"], Xg = [["era:3:0:1", "Reino no verão"], ["era:3:0:3", "Reino no inverno"], ["era:4:1:1", "República no verão"], ["era:4:0:3", "República no inverno"], ["era:5:1:1", "Império no verão"], ["era:5:0:3", "Império no inverno"]], Yg = ["horn", "drums.war", "gong", "tech", "metal", "fair", "winter", "spring", "hunger", "soft", "coins", "festa", "horn.eg", "festa.eg", "cheia"], Jg = [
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
];
function Zg() {
  ae.install(), ae.setScene("menu");
  const t = new Xd(), e = document.createElement("div");
  e.id = "escuta", e.innerHTML = `<style>#escuta{position:fixed;inset:0;overflow:auto;background:#141a17;color:#e8ede9;font:15px system-ui,sans-serif;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));z-index:50}
    #escuta h1{font-size:20px;margin:0 0 4px}#escuta h2{font-size:15px;margin:18px 0 6px;color:#f2c14e}#escuta p{margin:0 0 8px;color:#a9b8b0;max-width:720px}
    #escuta button{margin:3px;padding:8px 12px;border-radius:8px;border:1px solid #3b4a42;background:#22302a;color:#e8ede9;font:inherit;cursor:pointer}
    #escuta button[aria-pressed=true]{background:#f2c14e;color:#141a17}</style>
    <h1>Origines · página de escuta</h1><p>Toque em cada botão para ouvir. Tudo é feito por código, sem arquivos de som. Os volumes são os do jogo (efeitos no "alto").</p>
    <p id="escuta-estado" role="status">Som: toque em qualquer botão para ligar.</p><p>No iPhone, com a chavinha do modo silencioso ligada, esta página fica muda (como o jogo).</p>
    ${ph.map(([l, c]) => `<h2>${l}</h2>${c.map((d) => `<button data-som="${d}" title="${d}">${Hg[d] ?? d}</button>`).join("")}`).join("")}
    <h2>Música</h2><button data-musica-teste="tema">Tema da tela inicial</button>
    ${Vg.map((l, c) => Wg.map((d, h) => `<button data-musica-teste="era:${c}:${h}">${l} · ${d}</button>`).join("")).join("")}
    <button data-musica-teste="inverno">Metais no inverno</button>${Xg.map(([l, c]) => `<button data-musica-teste="${l}">${c}</button>`).join("")}
    <h2>Música do Egito</h2>${Jg.map(([l, c]) => `<button data-musica-teste="${l}">${c}</button>`).join("")}<button data-musica-teste="tensao">+ tensão</button><button data-musica-teste="batalha">+ batalha</button><button data-musica-teste="parar">Parar a música</button>
    <h2>Vinhetas</h2>${Ug.map(([l, c]) => `<button data-vinheta="${l}">${c}</button>`).join("")}
    <h2>Ambiente</h2>${Kg.map((l, c) => `<button data-ambiente-teste="${c}">${l}</button>`).join("")}<button data-ambiente-teste="rio">perto do rio</button><button data-ambiente-teste="nilo">Nilo: perto do rio (rãs)</button><button data-ambiente-teste="cheia">Nilo: a cheia</button><button data-ambiente-teste="aldeia">aldeia (fogueira, forja, ovelhas)</button><button data-ambiente-teste="feira">mercado em dia de feira</button><button data-ambiente-teste="parar">parar</button>`, document.body.appendChild(e);
  const a = { season: 0, zoom: 40, water: 0, fire: 0, market: 0, fair: !1, forge: 0, pens: 0, stables: 0, trees: 0.6, nilo: !1 };
  let o = { ...a }, s = 0;
  const i = (l) => {
    ae.setScene("game"), t.start(), o = l, t.set(l), s || (s = window.setInterval(() => {
      t.set(o), t.tick();
    }, 250));
  };
  e.addEventListener("click", (l) => {
    const c = l.target.closest("button");
    c && (ae.unlock(), e.querySelectorAll("[aria-pressed]").forEach((d) => d.removeAttribute("aria-pressed")), c.setAttribute("aria-pressed", "true"), ae.whenRunning(() => n(c)));
  });
  const r = e.querySelector("#escuta-estado");
  window.setInterval(() => {
    r.textContent = ae.ctx ? ae.running ? "Som: ligado." : "Som: ligando… se não tocar, toque de novo." : "Som: toque em qualquer botão para ligar.";
  }, 400);
  function n(l) {
    const c = l.dataset;
    if (c.som && dr(c.som, 1, 0, Yg.includes(c.som) ? "alert" : "sfx", 0), c.musicaTeste) {
      const d = c.musicaTeste;
      if (ae.setScene(d === "tema" ? "menu" : "game"), ae.setOpts({ music: Math.max(2, ae.opts.music) }), d === "tema")
        St.stop(), St.menu();
      else if (d === "parar") St.stop();
      else if (d === "tensao") St.setTension(0.6);
      else if (d === "batalha") St.setBattle(0.9);
      else if (d === "inverno") St.preview(2, 0, 3);
      else {
        const [, h, f, m] = d.split(":").map(Number);
        St.setTension(0), St.setBattle(0), St.preview(h, f, m || 0, d.startsWith("eg:") ? "egito" : "roma");
      }
    }
    if (c.vinheta) {
      const [d, h, f] = c.vinheta.split(":");
      St.stinger(d, Number(h) || 0, f === "eg" ? "egito" : "roma");
    }
    if (c.ambienteTeste) {
      const d = c.ambienteTeste;
      d === "parar" ? (t.set({ ...a, season: 1, trees: 0 }), o = { ...a, season: -1, trees: 0 }) : i(d === "rio" ? { ...a, season: 1, water: 1, zoom: 22 } : d === "nilo" ? { ...a, season: 0, water: 1, zoom: 22, nilo: !0 } : d === "cheia" ? { ...a, season: 3, water: 1, zoom: 22, nilo: !0 } : d === "aldeia" ? { ...a, fire: 1, forge: 1, pens: 1, zoom: 22 } : d === "feira" ? { ...a, market: 1, fair: !0, zoom: 22 } : { ...a, season: Number(d) });
    }
  }
}
async function Qg(t) {
  const a = new OfflineAudioContext(1, 176400, 44100);
  let o = 0;
  if (Kt[t]) o = Kt[t](a, a.destination, 0.01, 1);
  else if (t.startsWith("musica:")) {
    const [, c, d] = t.split(":"), h = c === "tema" ? Is.theme() : c === "eg" ? Is.eraPieceEg(Number(d), 1, 0, 3) : Is.eraPiece(Number(d), 1, 0, 3), f = 60 / h.bpm;
    for (const m of h.notes) m.b * f < 3.6 && Is.play(a, a.destination, 0.01 + m.b * f, m, f);
    o = 4;
  } else if (t.startsWith("vinheta:")) {
    const [, c, d, h] = t.split(":");
    o = Is.stingerAt(a, a.destination, 0.01, c, Number(d) || 0, h === "eg" ? "egito" : "roma");
  }
  const s = await a.startRendering(), i = s.getChannelData(0);
  let r = 0, n = 0, l = 0;
  for (let c = 0; c < i.length; c++) {
    const d = Math.abs(i[c]);
    d > r && (r = d), c < Math.max(1, o) * 44100 && (n += i[c] * i[c], l++);
  }
  return { id: t, peak: r, rms: Math.sqrt(n / Math.max(1, l)), dur: o };
}
const e2 = ph.flatMap((t) => t[1]);
Jh();
const Ut = new URLSearchParams(location.search), ur = (t, e) => {
  const a = Number(Ut.get(t));
  return Ut.has(t) && Number.isFinite(a) && a >= 0 ? a : e;
}, gh = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 1, b0 = document.getElementById("scene"), ti = bd.makeRenderer(b0);
let ue = 0;
const Ra = 1 / Ui;
let ia = gh ? 1 : 0, fr = !0;
try {
  const t = localStorage.getItem("origines_q");
  t !== null && (ia = Math.min(2, Math.max(0, Number(t) || 0)), fr = !1);
} catch {
}
const bh = (t) => {
  ia = t;
  try {
    localStorage.setItem("origines_q", String(t));
  } catch {
  }
};
class t2 {
  /** owner: a conta dona deste jogo (o apelido; '' = sem conta). O jogo só vai para a nuvem dessa conta */
  constructor(e, a = "") {
    y(this, "scene");
    y(this, "hud");
    y(this, "input");
    y(this, "minimap");
    y(this, "snd");
    y(this, "sel", /* @__PURE__ */ new Set());
    y(this, "paused", !1);
    y(this, "ended", !1);
    /** D43: a foto do fim da partida, as medalhas (uma vez por partida) e o que o cartão do fim mostra (para reabrir pelo menu) */
    y(this, "fim", null);
    y(this, "premio", null);
    y(this, "fimCartao", null);
    y(this, "acc", 0);
    y(this, "time", 0);
    y(this, "saveT", 0);
    y(this, "idleCursor", 0);
    y(this, "autoT", 0);
    y(this, "autoN", 0);
    y(this, "marco", 0);
    y(this, "perfT", 0);
    y(this, "perfN", 0);
    y(this, "derrotaPor", "");
    // medição: marcos de tempo, quadros por segundo, quem derrubou o Centro
    y(this, "mode", "normal");
    y(this, "placeKey", "");
    y(this, "place", { tx: 0, tz: 0, ok: !1 });
    y(this, "rallyB", -1);
    // muro desenhado (D35): os blocos na ordem do desenho, onde começa cada traço (para desfazer), a linha reta até o
    // cursor (mouse, ainda não posta) e os blocos que dá para construir (os que vão na ordem)
    y(this, "muro", []);
    y(this, "muroTracos", []);
    y(this, "muroPrevia", []);
    y(this, "wallTiles", []);
    // ── partida online (M6): sinais prontos para os aliados ──
    y(this, "sinalTipo", null);
    y(this, "ultimoSinal", /* @__PURE__ */ new Map());
    /** papéis no jogo com um amigo (D31): o meu papel vale no painel e na seleção; o que não é dele sai da seleção em grupo */
    y(this, "papelVisto");
    /** as dicas da primeira partida (docs/15), ou de novo pela Ajuda. Sozinho, o jogo fica parado enquanto a pessoa lê;
     *  com um amigo ou online, o jogo continua (como na Ajuda) */
    y(this, "dicasPausou", !1);
    /** D49: a tela de carregamento com as curiosidades, antes de cada partida. Com `parar` (sozinho, ou dando o ritmo
     *  online), a partida espera parada por trás até a tela sumir; no jogo de outra pessoa, o jogo dela segue */
    y(this, "carregando", !1);
    y(this, "cancelaCarregando", null);
    y(this, "carregandoSai", !1);
    y(this, "quadrosCarregando", 0);
    /** no jogo de um amigo (convidado): o jogo é do anfitrião; aqui nada é salvo, nem depois que o anfitrião sai */
    y(this, "guest", Ae?.papel === "convidado");
    /** partida online (M6): nada é salvo, e os avisos da partida solo não são medidos (só o aviso amigo) */
    y(this, "naRede", !!le);
    this.world = e, this.owner = a;
    const o = e;
    this.marco = Math.floor(o.tick / 600), this.scene = new bd(ti, o, ue), this.scene.setQuality(ia), Ut.get("fog") === "0" && this.scene.setFog(!1), this.hud = new zn(o, ue, {
      idle: () => {
        if (Bs() === "combate") return;
        const r = this.own((l) => o.kind[l] === ge.villager && o.task[l] === 0 && o.state[l] === 0);
        if (!r.length) return;
        const n = r[this.idleCursor++ % r.length];
        this.select([n]), this.focus([n]);
      },
      army: () => {
        if (Bs() === "logistica") return;
        const r = this.own((n) => o.kind[n] !== ge.villager);
        this.select(r), this.focus(r);
      },
      home: () => {
        const r = o.players[ue].start;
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
        r.length && this.send({ type: "stop", player: ue, ids: r });
      },
      food: (r) => {
        const n = this.own((l) => this.sel.has(l) && o.kind[l] === ge.villager);
        n.length && this.send({ type: "food", player: ue, ids: n, on: r });
      },
      startPlace: (r) => this.startPlace(r),
      train: (r, n) => this.send({ type: "train", player: ue, building: r, key: n }),
      cancelQueue: (r) => this.send({ type: "cancel", player: ue, building: r }),
      ageUp: (r) => this.send({ type: "ageup", player: ue, building: r }),
      research: (r, n) => this.send({ type: "research", player: ue, building: r, key: n }),
      trade: (r, n, l) => this.send({ type: "trade", player: ue, building: r, give: n, get: l }),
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
        r.length && this.send({ type: "disband", player: ue, ids: r });
      },
      testudo: (r) => {
        const n = this.own((l) => this.sel.has(l) && !!H[o.kind[l]].testudo);
        n.length && this.send({ type: "testudo", player: ue, ids: n, on: r });
      }
      // M4   // D42
    }, gh, this.sel), this.minimap = new g1(this.hud.minimap, o, ue, this.scene.camera), this.snd = new ng(o, ue, this.scene.camera), this.input = new b1(b0, o, ue, this.scene.camera, this.hud.box, {
      onCommand: (r) => {
        if (this.mode !== "normal") return;
        const { cmds: n, ping: l } = dg(o, ue, [...this.sel], r), c = n.filter((d) => this.send(d));
        c.length && Ri(c[0].type === "attack" ? o.owner[c[0].target] === De ? "cacar" : "atacar" : c[0].type === "gather" ? "coletar" : c[0].type === "work" ? "trabalhar" : "mover"), c.length && (this.scene.ping(r.x, r.z, l), da(l === "attack" ? "order.attack" : l === "work" ? "order.work" : "order.move"));
      },
      onRally: (r, n) => {
        if (this.mode === "sinal") {
          this.porSinal(r, n);
          return;
        }
        const l = this.mode === "rally" && o.alive[this.rallyB] ? this.rallyB : this.input.singleOwnBuilding();
        l >= 0 && this.send({ type: "rally", player: ue, building: l, x: Math.round(r * 256), z: Math.round(n * 256) }) && (this.scene.ping(r, n, "move"), Ri("reuniao")), this.setMode("normal");
      },
      onPlaceAt: (r, n) => this.movePlace(r, n),
      onPlaceConfirm: (r) => this.confirmPlace(r),
      onCancel: () => this.setMode("normal"),
      drawing: () => this.isMuro(),
      onDraw: (r, n, l) => this.desenha(r, n, l),
      onSelect: () => {
        this.mode === "place" && !hg(o, this.sel) && this.setMode("normal"), this.mode === "rally" && this.setMode("normal"), this.selectSound();
      },
      onInteract: () => this.hud.hideHint(),
      onDisband: () => this.hud.dispensar(),
      // D42: a tecla Delete
      mode: () => this.mode,
      fogOn: () => this.scene.fogOn
    }), this.input.selected = this.sel, this.resize(), this.aplicarPapel();
    const s = this.scene.camera.cam, i = s.position.clone();
    this.hud.projetor = (r, n) => (i.set(r, Ce(o.map, r, n) + 0.6, n).project(s), [(i.x + 1) / 2 * innerWidth, (1 - i.y) / 2 * innerHeight, i.z < 1 && Math.abs(i.x) < 1.05 && Math.abs(i.y) < 1.05]), le && (this.hud.setTribos(le.nomes), le.olhando && !wn(o) && this.scene.setFog(!1), le.aviso && le.aviso.ate > performance.now() && this.hud.toast(le.aviso.texto), le.aviso = null);
  }
  porSinal(e, a) {
    const o = le, s = this.sinalTipo ? An.indexOf(this.sinalTipo) : -1;
    if (this.setMode("normal"), !o || s < 0) return;
    const i = Math.max(0, Math.min(this.world.size - 1, Math.floor(e))), r = Math.max(0, Math.min(this.world.size - 1, Math.floor(a)));
    o.conn.sinal(s, i, r), this.mostrarSinal(ue, s, i, r);
  }
  /** o sinal de um aliado (ou o meu): marca no mapa e no minimapa, o anel no chão, um aviso e um som */
  mostrarSinal(e, a, o, s) {
    const i = An[a], r = e === ue ? b("tribe.you") : le?.nomes[e] || b("sala.computador");
    if (!i || o < 0 || s < 0 || o >= this.world.size || s >= this.world.size) return;
    this.hud.addMarca(o + 0.5, s + 0.5, i, r), this.minimap.marcar(o + 0.5, s + 0.5, jn[e] ?? "#fff"), this.scene.ping(o + 0.5, s + 0.5, i === "atacar" ? "attack" : i === "ajuda" ? "move" : "work");
    const n = performance.now();
    e !== ue && n - (this.ultimoSinal.get(e) ?? -1e9) > 1500 && (this.ultimoSinal.set(e, n), this.hud.toast(b("sinal.de", { name: r, sinal: b(`sinal.${i}`) }), (o + 0.5) * 256, (s + 0.5) * 256, "sinal"), da("soft"));
  }
  /** partida online: a minha tribo perdeu e a partida continua (posso olhar ou sair). Sem o time, a partida acabou para
   *  mim: as medalhas e as estatísticas (D43) já valem */
  perdeuTribo() {
    if (!le || this.ended) return;
    this.setMode("normal"), this.sel.clear();
    const e = wn(this.world);
    e || this.fotografa("defeat"), Me.showOlhar(e, e ? void 0 : () => {
      this.fim && this.premio && Me.showEstat(this.fim, this.premio, b("online.perdeu"), !0);
    });
  }
  /** D43: os nomes das tribos na tela do fim (a minha, as cores, ou os apelidos da partida online) */
  nomesDasTribos() {
    const e = le;
    return this.world.players.map((a, o) => o === ue ? b("tribe.you") : e ? e.nomes[o] ? a.ai ? b("online.computadorDe", { name: e.nomes[o] }) : e.nomes[o] : `${b("sala.computador")} (${b(`cor.${o}`)})` : b(`tribe.${o}`));
  }
  /** D43: tira a foto do fim e dá as medalhas (só na primeira vez em cada partida; a foto é sempre a de agora) */
  fotografa(e) {
    const a = le ? le.modo === 2 ? "time" : "tribo" : void 0;
    this.fim = E1(this.world, ue, this.nomesDasTribos(), e, a), this.premio || (this.premio = $1(this.fim));
  }
  reabrirFim() {
    const e = this.fimCartao;
    e && (this.setMode("normal"), Me.showEnd(e.result, Math.floor(this.world.tick / 600), this.world.players[ue].era, e.online, this.fim ?? void 0, this.premio ?? void 0, !1, e.desc));
  }
  aplicarPapel() {
    const e = Bs();
    if (e !== this.papelVisto) {
      if (this.papelVisto = e, this.hud.setPapel(e, Ae?.parceiro ?? ""), this.input.papel = e, e && this.sel.size > 1)
        for (const a of [...this.sel]) ds(this.world, e, a) || this.sel.delete(a);
      this.hud.refresh();
    }
  }
  /** som de seleção (sem vozes): ferramenta, tambor, ou o som da construção ou do bicho */
  selectSound() {
    const e = this.world, a = [...this.sel][0];
    if (a === void 0 || !e.alive[a] || e.owner[a] !== ue) return;
    if (e.isBuilding(a)) {
      const s = e.bdef(a).key;
      da(s === "pen" ? "animal.sheep" : s === "stable" ? "animal.horse" : s === "forge" ? "work.pickMetal" : s === "market" ? "soft" : "sel.building");
      return;
    }
    const o = e.kind[a];
    da(o === ge.villager ? "sel.villager" : o === ge.dog ? "animal.dog" : o === ge.horseman ? "animal.horse" : "sel.soldier");
  }
  own(e) {
    const a = this.world, o = [];
    for (let s = 0; s < a.top; s++) a.isUnit(s) && a.owner[s] === ue && e(s) && o.push(s);
    return o;
  }
  select(e) {
    this.sel.clear();
    for (const a of e) this.sel.add(a);
    this.setMode("normal");
  }
  focus(e) {
    if (!e.length) return;
    let a = 0, o = 0;
    for (const s of e)
      a += this.world.x[s] / 256, o += this.world.z[s] / 256;
    this.scene.camera.tx = a / e.length, this.scene.camera.tz = o / e.length;
  }
  setMode(e) {
    this.mode = e, e !== "place" && (this.scene.setGhost(null), this.scene.setWallGhost(null), this.muro = [], this.muroTracos = [], this.muroPrevia = [], this.wallTiles = []), this.hud.setMode(e, this.place.ok, this.isMuro() ? this.wallTiles.length : -1, e === "place" ? this.placeKey : "", this.muro.length), this.hud.refresh();
  }
  startPlace(e) {
    if (this.placeKey = e, this.mode = "place", this.hud.resetCard(), he[Fe[e]]?.wall || he[Fe[e]]?.estrada) {
      this.muro = [], this.muroTracos = [], this.muroPrevia = [], this.renderMuro();
      return;
    }
    this.movePlace(this.scene.camera.x, this.scene.camera.z);
  }
  // ── muro desenhado (D35) ──
  /** desenhando com o dedo: o muro (D35) ou a estrada (M3), que se desenha igual */
  isMuro() {
    const e = he[Fe[this.placeKey]];
    return this.mode === "place" && !!(e?.wall || e?.estrada);
  }
  isEstrada() {
    return this.mode === "place" && !!he[Fe[this.placeKey]]?.estrada;
  }
  /** blocos de A até B, sempre encostados de lado (sem pular na diagonal) */
  wallLine(e, a, o, s) {
    const i = this.world.size, r = [a * i + e], n = Math.sign(o - e), l = Math.sign(s - a), c = o - e, d = s - a, h = Math.hypot(c, d) || 1, f = (p, v) => Math.abs((p - e) * d - (v - a) * c) / h;
    let m = e, g = a;
    for (; (m !== o || g !== s) && r.length < ba * 2; )
      m === o ? g += l : g === s || f(m + n, g) <= f(m, g + l) ? m += n : g += l, r.push(g * i + m);
    return r;
  }
  /** põe o bloco (tx, tz) no muro, ligado ao último por blocos encostados de lado; `solto`: começa um pedaço novo */
  muroAte(e, a, o) {
    const s = this.world.size;
    if (e < 0 || a < 0 || e >= s || a >= s) return;
    const i = this.muro[this.muro.length - 1], r = i === void 0 || o ? [a * s + e] : this.wallLine(i % s, Math.floor(i / s), e, a).slice(1);
    for (const n of r) {
      if (this.muro.length >= ba) break;
      this.muro.includes(n) || this.muro.push(n);
    }
  }
  /** o dedo (ou o mouse) desenhando: arrastar desenha à mão; tocar liga o último bloco ao tocado em linha reta */
  desenha(e, a, o) {
    if (!this.isMuro()) return;
    const s = this.world.size, i = Math.floor(a), r = Math.floor(o), n = this.muro.length;
    if (e === "start") {
      const l = this.muro[this.muro.length - 1], c = l !== void 0 && Math.abs(l % s - i) <= 1 && Math.abs(Math.floor(l / s) - r) <= 1;
      this.muroTracos.push(this.muro.length), this.muroAte(i, r, !c);
    } else e === "move" ? this.muroAte(i, r, !1) : e === "tap" && (this.muroTracos.push(this.muro.length), this.muroAte(i, r, !1));
    this.muroTracos.length && this.muroTracos[this.muroTracos.length - 1] === this.muro.length && e !== "move" && this.muroTracos.pop(), this.muro.length >= ba && e !== "end" && (e !== "move" || this.muro.length !== n) ? da("place.bad") : this.muro.length !== n && e !== "move" && da("order.work"), this.muroPrevia = [], this.renderMuro();
  }
  /** desfaz o último traço */
  muroDesfaz() {
    !this.isMuro() || !this.muroTracos.length || (this.muro.length = this.muroTracos.pop(), this.muroPrevia = [], this.renderMuro());
  }
  /** a prévia: verde o que dá para construir, vermelho o que não dá (lugar ocupado); a linha até o cursor, na cor da madeira.
   *  D37: cada bloco é pago quando o coletor começa a construí-lo; para desenhar, basta o material do primeiro bloco */
  renderMuro() {
    const e = this.world, a = e.size, o = this.isEstrada() ? this.placeKey : e.muroDaEra(e.players[ue].era) ?? this.placeKey, s = e.canAfford(ue, he[Fe[o]].cost), i = this.muroPrevia.filter((l) => !this.muro.includes(l)), r = [...this.muro, ...i], n = r.map((l) => s && e.canPlace(ue, o, l % a, Math.floor(l / a)));
    this.wallTiles = this.muro.filter((l, c) => n[c]), this.place = { tx: 0, tz: 0, ok: this.wallTiles.length > 0 }, this.scene.setWallGhost(r, n, this.muro.length, o), this.hud.setMode("place", this.place.ok, this.wallTiles.length, this.placeKey, this.muro.length);
  }
  movePlace(e, a) {
    if (this.mode !== "place") return;
    if (this.isMuro()) {
      const l = this.world.size, c = Math.floor(e), d = Math.floor(a), h = this.muro[this.muro.length - 1];
      if (c < 0 || d < 0 || c >= l || d >= l) return;
      this.muroPrevia = h === void 0 ? [d * l + c] : this.wallLine(h % l, Math.floor(h / l), c, d).slice(1, ba - this.muro.length + 1), this.renderMuro();
      return;
    }
    const o = this.world, s = he[Fe[this.placeKey]], i = Math.round(e - s.size / 2), r = Math.round(a - s.size / 2), n = o.canPlace(ue, this.placeKey, i, r) && o.canAfford(ue, s.cost);
    this.place = { tx: i, tz: r, ok: n }, this.scene.setGhost(this.placeKey, i, r, n), this.hud.setMode("place", n, -1, this.placeKey);
  }
  confirmPlace(e) {
    const a = this.world, o = this.own((i) => this.sel.has(i) && a.kind[i] === ge.villager);
    if (this.mode !== "place" || !o.length) {
      this.setMode("normal");
      return;
    }
    if (!this.place.ok) {
      this.hud.toast(b("place.bad"), void 0, void 0, "place"), da("place.bad");
      return;
    }
    if (this.isMuro()) {
      this.send({ type: this.isEstrada() ? "road" : "wall", player: ue, ids: o, tiles: this.wallTiles.slice() }), da("place"), Ri(this.isEstrada() ? "construir" : "muralha");
      const i = this.wallTiles[0];
      this.scene.ping(i % a.size + 0.5, Math.floor(i / a.size) + 0.5, "work"), this.setMode("normal"), this.hud.resetCard();
      return;
    }
    this.send({ type: "build", player: ue, ids: o, key: this.placeKey, tx: this.place.tx, tz: this.place.tz }), da("place"), Ri("construir");
    const s = he[Fe[this.placeKey]];
    this.scene.ping(this.place.tx + s.size / 2, this.place.tz + s.size / 2, "work"), e && a.canAfford(ue, { wood: (s.cost.wood ?? 0) * 2, stone: (s.cost.stone ?? 0) * 2 }) ? (this.place.ok = !1, this.scene.setGhost(this.placeKey, this.place.tx, this.place.tz, !1)) : (this.setMode("normal"), this.hud.resetCard());
  }
  pause() {
    if (this.ended) {
      this.reabrirFim();
      return;
    }
    if (le) {
      this.setMode("normal");
      const e = Ii();
      if (e && le.ativo && !this.paused) {
        this.paused = !0;
        const a = le.host.turno(this.world, !0);
        a && le.conn.turno(a), le.conn.pausa(!0);
      }
      Me.showOnline(ia, e);
      return;
    }
    if (Ae?.papel === "convidado") {
      this.setMode("normal"), Me.showGuest(Ae.parceiro, ia, Ae.papelConvidado);
      return;
    }
    if (this.paused = !0, this.setMode("normal"), Me.showPause(Math.floor(this.world.tick / 600), ia, this.owner, Cr(), this.world.beta), fo(), Ae?.papel === "anfitriao" && Ae.ativo) {
      const e = Ae.host.turno(this.world, !0);
      e && Ae.amigo.turno(e), mr(!0);
    }
  }
  dicas() {
    this.ended || (this.setMode("normal"), !Ae && !le && !this.paused && (this.paused = !0, this.dicasPausou = !0), this.hud.abrirDicas(() => {
      this.dicasPausou && (this.dicasPausou = !1, Me.open || (this.paused = !1));
    }));
  }
  carregar(e, a) {
    e && (this.paused = !0), this.carregando = !0, this.carregandoSai = !1, this.quadrosCarregando = 0, this.cancelaCarregando = Ag(this.world.players[ue]?.civ ?? "roma", this.world.tipoMapa, {
      saindo: () => {
        this.carregandoSai = !0;
      },
      fim: () => {
        this.cancelaCarregando = null, this.carregando = !1, e && !Me.open && !this.ended && (this.paused = !1), a?.();
      }
    });
  }
  resume() {
    const e = this.paused;
    this.paused = this.dicasPausou, Me.hide(), Ae?.papel === "anfitriao" && Ae.ativo && mr(!1), le && Ii() && le.ativo && e && le.conn.pausa(!1);
  }
  /** jogo sem conta: passa para a conta em que a pessoa entrou (no aparelho, vai para o lugar dela) */
  adopt() {
    const e = Za();
    !this.owner && e && (p0("", e), this.owner = e);
  }
  /** salva no aparelho (no lugar da conta dona do jogo) e, se a pessoa estiver nessa conta, na nuvem */
  async save() {
    if (this.ended || this.guest || this.naRede) return "fail";
    await fo(), this.adopt();
    const { d: e, ok: a } = ac(this.world, this.owner), o = await sc(e, this.owner);
    return a || lo("problema", { tipo: "aparelho" }), o === "fail" && lo("problema", { tipo: "nuvem" }), o === "ok" ? a ? "both" : "cloudOnly" : a ? o === "fail" ? "localOnly" : o === "other" && this.owner ? "other" : "local" : "fail";
  }
  /** salva sem esperar (a cada 5 min, ao sair da partida e ao fechar a aba) */
  autoSave(e = !1) {
    if (this.ended || this.guest || this.naRede) return;
    this.adopt();
    const { d: a, ok: o } = ac(this.world, this.owner);
    !o && !e && lo("problema", { tipo: "aparelho" }), sc(a, this.owner, e).then((s) => {
      s === "fail" && !e && lo("problema", { tipo: "nuvem" });
    });
  }
  resize() {
    this.scene.resize(innerWidth, innerHeight);
  }
  /** ordem de quem joga: sozinho ou anfitrião, entra no jogo; no jogo de um amigo, vai para o anfitrião, que a põe no jogo */
  send(e) {
    const a = Td(this.world, Bs(), e);
    if (!a) return !1;
    if (Ae?.papel === "convidado") Ae.amigo.ordem(Rn(a));
    else if (le && !Ii()) {
      if (!le.ativo) return !1;
      le.conn.ordem(Rn(a));
    } else this.world.issue(a, !0);
    return !0;
  }
  /** o anfitrião vê onde o amigo mandou (o mesmo sinal das ordens) */
  pingAmigo(e) {
    const a = this.world, o = a.size;
    e.type === "move" || e.type === "amove" || e.type === "rally" ? this.scene.ping(e.x / 256, e.z / 256, e.type === "amove" ? "attack" : "move") : e.type === "gather" ? this.scene.ping(e.k % o + 0.5, Math.floor(e.k / o) + 0.5, "work") : (e.type === "work" || e.type === "attack") && a.alive[e.target] ? this.scene.ping(a.x[e.target] / 256, a.z[e.target] / 256, e.type === "attack" && a.owner[e.target] !== De ? "attack" : "work") : e.type === "build" && this.scene.ping(e.tx + 1, e.tz + 1, "work");
  }
  /** câmera e seleção, para continuar iguais quando o jogo recarrega (o amigo entrou ou pediu o jogo de novo) */
  view() {
    const e = this.scene.camera;
    return { tx: e.tx, tz: e.tz, yaw: e.tyaw, dist: e.tdist, sel: [...this.sel] };
  }
  setView(e) {
    const a = this.scene.camera;
    a.x = a.tx = e.tx, a.z = a.tz = e.tz, a.yaw = a.tyaw = e.yaw, a.dist = a.tdist = e.dist;
    for (const o of e.sel) this.world.isUnit(o) && this.world.owner[o] === ue && this.sel.add(o);
  }
  /** convidado: anda até o passo que o anfitrião já mandou (mais depressa quando fica para trás) e confere a partida */
  seguir(e, a) {
    const o = this.world, s = a.guest, i = s.ate - o.tick;
    if (i > 0) {
      this.acc += e * (a.pausado || i > 30 ? 6 : i > 6 ? 2 : 1);
      let n = 0;
      for (; this.acc >= Ra && o.tick < s.ate && n < 40; )
        o.step(), s.depoisDoPasso(o), this.acc -= Ra, n++;
    }
    o.tick >= s.ate && (this.acc = Math.min(this.acc, Ra * 0.95));
    const r = !a.pausado && performance.now() - a.ultimoTurno > 4e3;
    r !== a.parado && !a.amigo.reconectando && (a.parado = r, this.hud.setFaixa(r ? b("amigo.espera") : a.pausado ? b("amigo.pausado") : null)), (s.divergiu || s.ate - o.tick > 600) && !a.pediu && (a.pediu = !0, a.amigo.pedir(), this.hud.setFaixa(b("amigo.sincronizando")), pt("amigo", { acao: "sincronizou", papel: "convidado" }));
  }
  /** partida online, quem não dá o ritmo: como o convidado do jogo com um amigo */
  seguirOnline(e, a) {
    const o = this.world, s = a.guest, i = s.ate - o.tick;
    if (i > 0) {
      this.acc += e * (a.pausado || i > 30 ? 6 : i > 6 ? 2 : 1);
      let n = 0;
      for (; this.acc >= Ra && o.tick < s.ate && n < 40; )
        o.step(), s.depoisDoPasso(o), this.acc -= Ra, n++;
    }
    o.tick >= s.ate && (this.acc = Math.min(this.acc, Ra * 0.95));
    const r = !a.pausado && performance.now() - a.ultimoTurno > 4e3;
    r !== a.parado && !a.conn.reconectando && (a.parado = r, this.hud.setFaixa(r ? b("online.esperaAnf", { name: a.nomes[a.anf] || "" }) : a.pausado ? b("online.pausado", { name: a.nomes[a.anf] || "" }) : null)), (s.divergiu || s.ate - o.tick > 600) && !a.pediu && (a.pediu = !0, a.conn.pedir(), this.hud.setFaixa(b("online.sincronizando")));
  }
  frame(e) {
    const a = this.world, o = Ae, s = o?.papel === "anfitriao" && o.ativo ? o.host : null, i = le, r = i && i.ativo && i.anf === i.eu ? i.host : null;
    if (o?.papel === "convidado")
      o.ativo && this.seguir(e, o);
    else if (i && !r)
      i.ativo && this.seguirOnline(e, i);
    else if (!this.paused) {
      this.acc += e;
      let c = 0;
      for (; this.acc >= Ra && c < 4; )
        a.step(), s?.depoisDoPasso(a), r?.depoisDoPasso(a), this.acc -= Ra, c++;
      c === 4 && (this.acc = 0);
    }
    if (s) {
      const c = s.turno(a);
      c && o.amigo.turno(c);
    }
    if (r) {
      const c = r.turno(a);
      c && i.conn.turno(c);
    }
    const n = a.drain();
    if (n.length) {
      this.scene.consume(n), this.hud.onEvents(n), this.snd.onEvents(n);
      for (const c of n)
        (c.t === "tree" || c.t === "res" && a.resKind[c.k] === 0) && this.minimap.clearTile(c.k), c.t === "age" && c.player === ue && !this.guest && !this.naRede && pt("era_nova", { era: c.era, civ: a.players[ue].civ }), c.t === "msg" && c.player === ue && !this.guest && !this.naRede && this.medir(c.key), c.t === "msg" && c.player === ue && c.key === `defeated.${ue}` && this.naRede && a.outcome === "playing" && this.perdeuTribo(), c.t === "end" && !this.ended && this.end(a.resultadoDe(ue, c), c.maravilha);
    }
    this.input.update(e);
    for (const c of [...this.sel]) a.alive[c] || this.sel.delete(c);
    this.time += e, (!this.carregando || this.carregandoSai || this.quadrosCarregando++ < 2) && this.scene.render(e, this.paused ? 1 : this.acc / Ra, this.sel, this.time), this.minimap.update(e, this.scene.fogOn, innerWidth, innerHeight), this.hud.update(e), this.snd.update(e, this.paused), !this.paused && !this.ended && !this.guest && !this.naRede && (this.saveT += e) > 300 && (this.saveT = 0, this.autoSave());
    const l = Math.floor(a.tick / 600);
    if (!this.ended && !this.guest && !this.naRede && l > this.marco) {
      for (const c of Jf) c > this.marco && c <= l && pt("marco_partida", { min: c, civ: a.players[ue].civ });
      this.marco = l;
    }
    if (!hc && !this.paused && !this.carregando && !document.hidden && (this.perfT += e, this.perfT > 10 && this.perfN++, this.perfT >= 40 && (hc = !0, pt("desempenho", { fps: Xf(this.perfN / (this.perfT - 10)), q: ["alta", "media", "baixa"][ia] }))), fr && !this.paused && !this.carregando && (this.autoT += e, this.autoN++, this.autoT > 4)) {
      fr = !1;
      const c = this.autoN / this.autoT;
      c < 40 && ia < 2 && (bh(ia + 1), this.scene.setQuality(ia), this.hud.toast(b("q.auto", { q: b(`q.${es[ia].key}`), fps: Math.round(c) })));
    }
  }
  /** avisos da partida para a medição anônima do site (o que cada um quer dizer: docs/09-medicao.md) */
  medir(e) {
    const [a, o] = e.split("."), s = this.world, i = s.players[ue].era, r = Number(o) === Ot ? "barbaros" : "rival";
    a === "centerDanger" ? pt("centro_em_perigo", { por: r, era: i }) : a === "centerLost" ? this.derrotaPor = r : a === "hunger" && pt("fome", { era: i, ano: Math.min(3, s.year) });
  }
  end(e, a) {
    const o = this.world, s = a === void 0 ? void 0 : Qe(e === "victory" ? "end.mar.victory.d" : "end.mar.defeat.d", o.players[a]?.civ, { p: a === ue ? b("tribe.you") : this.nomesDasTribos()[a] ?? "" });
    if (this.naRede) {
      pt("amigo", { acao: e === "victory" ? "venceu" : "perdeu", papel: Ii() ? "anfitriao" : "convidado" });
      const i = le?.modo === 2 ? "time" : "tribo";
      this.fotografa(e), this.fimCartao = { result: e, online: i, desc: s }, this.ended = !0, this.setMode("normal"), Me.showEnd(e, Math.floor(o.tick / 600), o.players[ue].era, i, this.fim, this.premio, !0, s);
      return;
    }
    this.guest || (e === "victory" ? pt("fim_vitoria", { civ: o.players[ue].civ, era: o.players[ue].era }) : pt("fim_derrota", { civ: o.players[ue].civ, por: this.derrotaPor || "rival" }), m0(this.owner), Bg(this.owner)), this.fotografa(e), this.fimCartao = { result: e, desc: s }, this.ended = !0, this.setMode("normal"), Me.showEnd(e, Math.floor(this.world.tick / 600), this.world.players[ue].era, void 0, this.fim, this.premio, !0, s);
  }
  dispose() {
    this.cancelaCarregando?.(), this.snd.dispose(), this.input.dispose(), this.hud.dispose(), this.scene.dispose();
  }
}
let U = null, Ae = null;
const vh = (t, e, a = null) => ({ amigo: t, papel: e, parceiro: "", ativo: !1, pediu: !1, pausado: !1, parado: !1, ultimoTurno: performance.now(), host: new dh(), guest: new hh(), papelConvidado: a });
function Bs() {
  const t = Ae;
  return !t || !t.papelConvidado ? null : t.papel === "convidado" ? t.papelConvidado : t.ativo ? Ar(t.papelConvidado) : null;
}
function mr(t) {
  const e = Ae;
  e?.papel === "anfitriao" && e.amigo.pausa(t, l1(e.papelConvidado));
}
const pr = (t, e) => Me.setConvite({ estado: e, codigo: t.amigo.codigo, nome: e === "junto" ? t.parceiro : void 0, papel: t.papelConvidado ?? void 0 });
async function a2(t) {
  if (!(!U || Ae || U.ended)) {
    Me.setConvite({ estado: "criando" });
    try {
      Ae = vh(await Ys.convidar(s2), "anfitriao", t), pt("amigo", { acao: "convidou", papel: t });
    } catch {
      Me.setConvite({ estado: "erro" });
    }
  }
}
function o2() {
  const t = Ae;
  if (!t || t.papel !== "anfitriao" || !t.papelConvidado) return;
  t.papelConvidado = Ar(t.papelConvidado), t.ativo && mr(U?.paused ?? !1), pr(t, t.ativo ? "junto" : "aberto"), U?.aplicarPapel();
  const e = Bs();
  e && U?.hud.toast(b("papel.agora", { papel: b(`papel.${e}`) }));
}
function s2(t) {
  const e = Ae;
  if (!(!e || e.papel !== "anfitriao"))
    switch (t.t) {
      case "codigo":
        pr(e, "aberto");
        break;
      case "entrou": {
        const a = e.ativo;
        e.parceiro = t.nome, pr(e, "junto"), dc(!a), a || (U?.hud.toast(e.papelConvidado ? b("amigo.entrouComo", { name: t.nome, papel: b(`papel.${e.papelConvidado}`) }) : b("amigo.entrou", { name: t.nome })), pt("amigo", { acao: "entrou", papel: "anfitriao" }));
        break;
      }
      case "saiu":
        cc(e, t.nome);
        break;
      case "ordem":
        if (e.ativo && U && !U.ended) {
          const a = U.world, o = e.host.ordemDoAmigo(a, t.d, ue, (s) => Td(a, e.papelConvidado, s));
          o && U.pingAmigo(o);
        }
        break;
      // só o que é do papel dele (D31)
      case "pede":
        e.ativo && (dc(!1), pt("amigo", { acao: "sincronizou", papel: "anfitriao" }));
        break;
      case "caiu":
        U?.hud.setFaixa(b("amigo.caiu"));
        break;
      case "reconectou":
        U?.hud.setFaixa(null), t.sozinho && e.ativo && cc(e, e.parceiro);
        break;
      case "erro":
        yh(!1), Me.setConvite({ estado: "erro" });
        break;
    }
}
function cc(t, e) {
  t.ativo = !1, U && (U.world.onApplied = null, U.hud.setAmigo(null), U.hud.toast(b(t.papelConvidado ? "amigo.saiuTudo" : "amigo.saiu", { name: e })), U.aplicarPapel()), pr(t, "aberto");
}
function dc(t) {
  const e = U, a = Ae;
  if (!e || !a || e.ended) return;
  const o = JSON.stringify(f0(e.world)), s = As(JSON.parse(o));
  for (const r of e.world.takePendingExt()) s.issue(r, !0);
  const i = e.paused && !t;
  _a(s, e.owner, e.view()), a.host.ligar(s), a.ativo = !0, a.amigo.jogo(o), U.hud.setAmigo(a.parceiro), U.aplicarPapel(), i ? U.pause() : mr(!1);
}
function yh(t = !0) {
  const e = Ae;
  !e || e.papel !== "anfitriao" || (Ae = null, e.amigo.sair(), U && (U.world.onApplied = null, U.hud.setAmigo(null), U.hud.setFaixa(null), U.aplicarPapel()), Me.setConvite(null), t && pt("amigo", { acao: "encerrou", papel: "anfitriao" }));
}
function i2(t) {
  Ae || U || (Me.setAmigoMsg(b("amigo.entrando"), !0), Ae = vh(Ys.entrar(t, r2), "convidado"));
}
function r2(t) {
  const e = Ae;
  if (!(!e || e.papel !== "convidado"))
    switch (t.t) {
      case "oi":
        e.parceiro = t.nome, Me.setAmigoMsg(b("amigo.entrandoEm", { name: t.nome }), !0);
        break;
      case "jogo": {
        if (t.v !== Xs) {
          Yr(b("amigo.erro.t"), b("amigo.versao"));
          return;
        }
        let a = null;
        try {
          a = As(t.d);
        } catch {
          a = null;
        }
        if (!a) {
          e.pediu = !0, e.amigo.pedir();
          return;
        }
        const o = !U;
        _a(a, "", U ? U.view() : void 0), e.guest.ligar(a), e.ativo = !0, e.pediu = !1, e.parado = !1, e.ultimoTurno = performance.now(), U.hud.setAmigo(e.parceiro), U.hud.setFaixa(e.pausado ? b("amigo.pausado") : null), o && (pt("amigo", { acao: "entrou", papel: "convidado" }), as(!1));
        break;
      }
      case "turno":
        e.ativo && U && (e.ultimoTurno = performance.now(), e.guest.receber(U.world, t.d));
        break;
      case "pausa": {
        e.pausado = t.on, e.ultimoTurno = performance.now(), U?.hud.setFaixa(t.on ? b("amigo.pausado") : null);
        const a = c1(t.papel);
        if (a !== e.papelConvidado) {
          const o = e.papelConvidado;
          e.papelConvidado = a, U?.aplicarPapel(), a && U && U.hud.toast(b(o ? "papel.agora" : "papel.voceE", { papel: b(`papel.${a}`) }));
        }
        break;
      }
      case "espera":
        U?.hud.setFaixa(b("amigo.espera"));
        break;
      case "voltou":
        e.ultimoTurno = performance.now(), e.parado = !1, U?.hud.setFaixa(b("amigo.sincronizando"));
        break;
      // o jogo vem de novo
      case "caiu":
        U?.hud.setFaixa(b("amigo.caiu")), pt("amigo", { acao: "caiu", papel: "convidado" });
        break;
      case "reconectou":
        e.ultimoTurno = performance.now(), e.parado = !1, U?.hud.setFaixa(b("amigo.sincronizando"));
        break;
      // a sala avisa o anfitrião, que manda o jogo de novo
      case "fim":
        Yr(b("amigo.fim.t"), b("amigo.fim")), pt("amigo", { acao: "fim", papel: "convidado" });
        break;
      case "erro":
        Yr(b("amigo.erro.t"), !t.msg || t.msg === "rede" ? b("amigo.semRede") : t.msg);
        break;
    }
}
function Yr(t, e) {
  const a = Ae;
  Ae = null, a?.amigo.sair(), U ? (U.paused = !0, U.hud.setFaixa(null), Me.showInfo(t, e)) : Me.setAmigoMsg(e, !1);
}
let le = null;
function Rs(t) {
  U?.hud.toast(t), le && (le.aviso = { texto: t, ate: performance.now() + 4e3 });
}
const Ii = () => !!le && le.anf === le.eu, wn = (t) => t.players.some((e, a) => t.time(a) === t.time(ue) && !e.defeated), xh = (t) => ({ conn: t, eu: -1, anf: 0, modo: 1, nomes: [], fora: /* @__PURE__ */ new Set(), host: new dh(), guest: new hh(), ativo: !1, pediu: !1, pausado: !1, parado: !1, ultimoTurno: performance.now(), olhando: !1, aviso: null }), Mo = (t) => le?.nomes[t] || b("sala.computador");
async function n2() {
  if (!(le || Ae || U)) {
    Me.setPartidaMsg(b("online.criando"), !0);
    try {
      le = xh(await ei.nova(kh)), pt("amigo", { acao: "criou", papel: "anfitriao" });
    } catch {
      Me.setPartidaMsg(b("online.erroCriar"), !1);
    }
  }
}
function l2(t) {
  le || Ae || U || (Me.setPartidaMsg(b("online.entrando"), !0), le = xh(ei.entrar(t, kh)));
}
function kh(t) {
  const e = le;
  if (e)
    switch (t.t) {
      case "sala":
        e.eu = t.sala.eu, Me.setPartidaMsg("", !1), Me.showLobby(t.sala);
        break;
      case "comeca":
        c2(e, t.c);
        break;
      case "turno":
        e.ativo && U && e.anf !== e.eu && (e.ultimoTurno = performance.now(), e.guest.receber(U.world, t.d));
        break;
      case "jogo":
        d2(e, t.v, t.d);
        break;
      case "pausa":
        e.anf !== e.eu && (e.pausado = t.on, e.ultimoTurno = performance.now(), U?.hud.setFaixa(t.on ? b("online.pausado", { name: Mo(e.anf) }) : null));
        break;
      case "ordem":
        e.anf === e.eu && e.ativo && U && !U.ended && e.nomes[t.v] && !e.fora.has(t.v) && e.host.ordemDoAmigo(U.world, t.d, t.v);
        break;
      case "pede":
        e.anf === e.eu && e.ativo && _i();
        break;
      case "sinal":
        U && e.ativo && U.world.aliado(ue, t.v) && U.mostrarSinal(t.v, t.tipo, t.x, t.z);
        break;
      case "caiu":
        if (!U) break;
        t.v === e.anf ? U.hud.setFaixa(b("online.esperaAnf", { name: Mo(t.v) })) : Rs(b("online.caiu", { name: Mo(t.v) }));
        break;
      case "voltou":
        U && (Rs(b("online.voltou", { name: Mo(t.v) })), t.v === e.anf && U.hud.setFaixa(b("online.sincronizando"))), e.anf === e.eu && _i();
        break;
      case "saiu":
        e.fora.add(t.v), U && Rs(b("online.saiu", { name: Mo(t.v) })), e.anf === e.eu && e.ativo && U && !U.ended && U.world.players[t.v] && !U.world.players[t.v].ai && (U.world.issue({ type: "ia", player: t.v }, !0), pt("amigo", { acao: "assumiu", papel: "anfitriao" }));
        break;
      case "anfitriao":
        e.anf = t.v;
        for (const a of t.fora) e.fora.add(a);
        if (t.v === e.eu) {
          if (!U || !e.ativo) {
            e.conn.cede();
            break;
          }
          for (const a of e.fora) U.world.players[a] && !U.world.players[a].ai && U.world.issue({ type: "ia", player: a }, !0);
          Rs(b("online.anfitriaoVoce")), _i();
        } else
          e.pediu = !0, Rs(b("online.anfitriao", { name: Mo(t.v) })), U?.hud.setFaixa(b("online.sincronizando"));
        break;
      case "reconectando":
        U ? U.hud.setFaixa(b("online.reconectando")) : Me.setPartidaMsg(b("online.reconectando"), !0);
        break;
      case "fim":
        qn(t.motivo === "criador" ? b("sala.fechou") : b("online.fim"));
        break;
      case "erro":
        qn(!t.msg || t.msg === "rede" ? b("online.semRede") : t.msg);
        break;
    }
}
function c2(t, e) {
  t.eu = e.eu, t.anf = e.anf, t.modo = e.modo, t.nomes = e.vagas;
  for (const s of e.fora) t.fora.add(s);
  if (ue = e.eu, e.volta) {
    t.anf === t.eu ? U && t.ativo ? _i() : t.conn.cede() : (t.pediu = !0, U?.hud.setFaixa(b("online.sincronizando")));
    return;
  }
  const a = ir[e.modo] ?? ir[1], o = new Kn(e.semente, a.vagas, { humanos: f1(e.vagas), times: a.times, difficulty: e.dif, regras: e.regras, civs: e.civs.length ? e.civs : void 0, tipo: e.mapa });
  _a(o, ""), t.anf === t.eu ? t.host.ligar(o) : t.guest.ligar(o), t.ativo = !0, t.ultimoTurno = performance.now(), U?.hud.toast(b("online.voceE", { cor: b(`cor.${e.eu}`) })), t.anf === t.eu && pt("amigo", { acao: "comecou", papel: "anfitriao" }), as(t.anf === t.eu);
}
function d2(t, e, a) {
  if (t.anf === t.eu || U?.ended) return;
  if (e !== Xs) {
    qn(b("amigo.versao"));
    return;
  }
  let o = null;
  try {
    o = As(a);
  } catch {
    o = null;
  }
  if (!o) {
    t.conn.pedir();
    return;
  }
  ue = t.eu, _a(o, "", U ? U.view() : void 0), t.guest.ligar(o), t.ativo = !0, t.pediu = !1, t.parado = !1, t.ultimoTurno = performance.now(), U.hud.setFaixa(t.pausado ? b("online.pausado", { name: Mo(t.anf) }) : null);
}
function _i() {
  const t = U, e = le;
  if (!t || !e || t.ended) return;
  const a = JSON.stringify(f0(t.world)), o = As(JSON.parse(a));
  for (const r of t.world.takePendingExt()) o.issue(r, !0);
  const s = t.paused, i = Me.kind;
  _a(o, "", t.view()), e.host.ligar(o), e.ativo = !0, e.pediu = !1, e.conn.jogo(a), s ? (U.paused = !0, i === "online" && Me.showOnline(ia, !0), e.conn.pausa(!0)) : e.conn.pausa(!1), U.hud.setFaixa(null);
}
function qn(t) {
  const e = le;
  if (le = null, e?.conn.sair(), ue = 0, U) {
    U.paused = !0, U.hud.setFaixa(null), Me.showInfo(b("online.titulo"), t);
    return;
  }
  ri(), Me.showStartOnline(Io), Me.setPartidaMsg(t, !1);
}
function h2() {
  const t = le;
  t && (t.ativo && pt("amigo", { acao: "saiu", papel: t.anf === t.eu ? "anfitriao" : "convidado" }), Gi("online"));
}
let hc = !1;
const Ri = (t) => lo("ordem_primeira", { tipo: t }), Jr = (t, e) => pt("partida_continuada", { era: t.players[ue].era, de: e });
b0.addEventListener("webglcontextlost", () => lo("problema", { tipo: "webgl" }));
const Mh = {
  cont: async () => {
    const t = Io.save;
    if (!t) return;
    if (t.from === "cloud") {
      const a = await rh();
      let o = null;
      try {
        o = a ? As(a) : null;
      } catch {
        o = null;
      }
      if (o && a) {
        Cg(a, t.owner), _a(o, t.owner), Jr(o, "nuvem"), as();
        return;
      }
      lo("problema", { tipo: "carregar" });
    }
    const e = Sg(t.owner);
    if (!e) {
      lo("problema", { tipo: "carregar" }), m0(t.owner), ri();
      return;
    }
    if (t.adopt) {
      const a = Za();
      if (a) {
        p0("", a), _a(e, a), Jr(e, "aparelho"), as();
        return;
      }
    }
    _a(e, t.owner), Jr(e, "aparelho"), as();
  },
  start: (t) => {
    const e = [t.civ, ...Array.from({ length: t.rivals }, () => t.civRivais === "sorteio" ? Math.random() < 0.5 ? "roma" : "egito" : t.civRivais)];
    _a(new Kn(ur("seed", Date.now() % 1000000007 >>> 0), t.rivals + 1, { humans: 1, difficulty: t.difficulty, regras: t.regras, civs: e, tipo: t.mapa, testUnits: Math.min(600, ur("units", 0)) }), Za()), pt("partida_nova", { escolha: `${t.civ}_${t.mapa}`, dif: Yf[t.difficulty] ?? "normal" });
    const a = Ut.get("dicas") === "1" || Ut.get("autostart") !== "1" && !s1();
    as(!0, () => {
      a && U?.dicas();
    });
  },
  resume: () => U?.resume(),
  save: () => U?.save() ?? Promise.resolve("fail"),
  quit: () => {
    U?.autoSave(), Gi();
  },
  quality: (t) => {
    bh(t), fr = !1, U?.scene.setQuality(t);
  },
  help: () => {
    U?.resume(), U?.hud.openHelp();
  },
  watch: () => Me.hide(),
  toMenu: () => Gi(le ? "online" : ""),
  login: () => {
    oc();
  },
  profile: () => {
    Og();
  },
  // na pausa: entrou na conta, então o jogo (sem conta) passa para ela e já é salvo lá
  loginPause: async () => {
    if (await oc(), U && _o()) {
      const t = await U.save();
      Me.updatePause(U.owner, Cr(), t);
    }
  },
  convidar: (t) => {
    a2(t);
  },
  trocarPapeis: () => o2(),
  encerrarConvite: () => yh(),
  entrarAmigo: (t) => i2(t),
  sairAmigo: () => {
    const t = Ae;
    Ae = null, t?.amigo.sair(), Gi();
  },
  criarPartida: () => {
    n2();
  },
  entrarPartida: (t) => l2(t),
  cfgPartida: (t, e, a, o) => le?.conn.cfg(t, e, a, o),
  civVaga: (t, e) => {
    const a = le;
    a && a.conn.civ(t, e === a.eu ? void 0 : e);
  },
  trocarVagas: (t, e) => le?.conn.trocar(t, e),
  comecarPartida: () => le?.conn.comecar(),
  sairPartida: () => h2(),
  olharPartida: () => {
    Me.hide(), le && U && (le.olhando = !0, wn(U.world) || U.scene.setFog(!1));
  }
  // sem o time, vê o mapa inteiro
}, Me = new cg(Mh);
function as(t = !0, e) {
  if (!U || Ut.get("autostart") === "1" && Ut.get("carregando") !== "1") {
    e?.();
    return;
  }
  U.carregar(t, e);
}
function _a(t, e, a) {
  U?.dispose(), U = new t2(t, e), a && U.setView(a), Me.hide();
  const o = U;
  window.__amigo = () => Ae && { papel: Ae.papel, ativo: Ae.ativo, pediu: Ae.pediu, divergiu: Ae.guest.divergiu, ate: Ae.guest.ate, parceiro: Ae.parceiro }, window.__online = () => le && { eu: le.eu, anf: le.anf, ativo: le.ativo, pediu: le.pediu, divergiu: le.guest.divergiu, fora: [...le.fora], olhando: le.olhando }, window.__origines = {
    world: t,
    scene: o.scene,
    input: o.input,
    game: o,
    screen: (s, i, r = 0.5) => {
      const n = o.scene.camera.cam.position.clone().set(s, Ce(t.map, s, i) + r, i).project(o.scene.camera.cam);
      return [(n.x + 1) / 2 * innerWidth, (1 - n.y) / 2 * innerHeight, n.z < 1 ? 1 : 0];
    }
  };
}
function Gi(t = "") {
  if (Ae) {
    const e = Ae;
    Ae = null, e.amigo.sair();
  }
  if (le) {
    const e = le;
    le = null, e.conn.sair();
  }
  ue = 0, Me.setConvite(null), U?.dispose(), U = null, ae.setScene("menu"), St.menu(), ti.setClearColor(1911332, 1), ti.clear(), ri(), t === "online" && (Me.setPartidaMsg("", !1), Me.showStartOnline(Io));
}
let Io = { acc: "loading", save: null, other: null }, Zr = 0;
async function ri() {
  const t = ++Zr;
  if (Io = uc(null, _o()), Me.showStart(Io), !_o()) return;
  const e = await Ng();
  t !== Zr || Me.kind !== "start" || (await u2(e), !(t !== Zr || Me.kind !== "start") && (Io = uc(e, !1), Me.updateStart(Io)));
}
async function u2(t) {
  const e = Za();
  if (!e || Pg()) return;
  const a = Eg("");
  if (a && t && !_s(e)) {
    const o = await rh();
    o && o.seed === a.seed && a.tick >= o.tick && p0("", e);
  }
  Ig();
}
function uc(t, e) {
  const a = Cr();
  if (a === "loading") return { acc: a, save: null, other: null };
  const o = Za();
  if (o) {
    const i = t ? Fg(t) : null, r = _s(o);
    if (i && (!r || (i.savedAt ?? 0) > (r.savedAt ?? 0))) return { acc: a, save: { meta: i, from: "cloud", owner: o, adopt: !1 }, other: null, pending: e };
    if (r) return { acc: a, save: { meta: r, from: "device", owner: o, adopt: !1 }, other: null, pending: e };
    const n = _s("");
    return { acc: a, save: n ? { meta: n, from: "device", owner: "", adopt: !0 } : null, other: null, pending: e };
  }
  const s = _s("");
  return { acc: a, save: s ? { meta: s, from: "device", owner: "", adopt: !1 } : null, other: Rg()[0]?.dono ?? null };
}
wg(() => {
  Me.kind === "start" ? ri() : Me.kind === "pause" && U && Me.updatePause(U.owner, Cr());
});
addEventListener("resize", () => {
  ti.setSize(innerWidth, innerHeight, !1), U?.resize();
});
ti.setSize(innerWidth, innerHeight, !1);
let On = performance.now();
const Ah = () => U?.autoSave(!0);
document.addEventListener("visibilitychange", () => {
  On = performance.now(), document.hidden ? Ah() : fo();
});
addEventListener("pagehide", () => {
  if (Ah(), Ae?.papel === "anfitriao") {
    const t = Ae;
    Ae = null, t.amigo.sair();
  }
  if (le) {
    const t = le;
    le = null, t.conn.sair();
  }
});
let wi = 0, Qr = 0, zh = !1;
Ut.get("autostart") === "1" && (window.__clock = { manual: (t) => {
  zh = t;
}, step: (t) => U?.frame(t) });
function $h(t) {
  const e = Math.min(0.1, (t - On) / 1e3);
  On = t, U && !zh && U.frame(e), Qr++, wi += e, wi > 1 && (window.__fps = Qr / wi, Qr = 0, wi = 0), requestAnimationFrame($h);
}
requestAnimationFrame($h);
const Th = Ut.get("sons") === "1" || location.hash === "#sons";
ae.install();
Th || St.menu();
document.addEventListener("click", (t) => {
  const e = t.target?.closest?.("button");
  e && e.closest("#hud, #menus") && e.id !== "btn-som" && e.id !== "btn-som-inicio" && da(e.getAttribute("aria-disabled") === "true" ? "ui.denied" : "ui.click");
}, !0);
window.__som = { ids: e2, measure: Qg, audio: ae, played: In, music: St };
if (Th) Zg();
else if (Ut.get("autostart") === "1") {
  const t = (e) => {
    const a = Ut.get(e);
    return a === "egito" || a === "roma" ? a : null;
  };
  Mh.start({
    rivals: Math.min(3, Math.max(1, ur("players", 4) - 1)),
    difficulty: Math.min(2, ur("difficulty", 1)),
    regras: Ut.get("regras") === "beta" ? "beta" : "normal",
    civ: t("civ") ?? "roma",
    civRivais: Ut.get("civrivais") === "sorteio" ? "sorteio" : t("civrivais") ?? "roma",
    mapa: Ut.get("mapa") === "nilo" ? "nilo" : "lacio"
  });
} else
  ri(), qg();
x1().then((t) => Me.setAmigoDisponivel(t));
Gg().then((t) => Me.setOnlineDisponivel(t));
const en = document.getElementById("loading");
en && (en.style.opacity = "0", setTimeout(() => en.remove(), 450));
