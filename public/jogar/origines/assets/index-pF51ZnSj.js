var id = Object.defineProperty;
var rd = (e, t, a) => t in e ? id(e, t, { enumerable: !0, configurable: !0, writable: !0, value: a }) : e[t] = a;
var v = (e, t, a) => rd(e, typeof t != "symbol" ? t + "" : t, a);
import { C as ue, M as Js, a as nd, R as ld, P as Si, V as Ft, B as sa, b as va, c as jr, S as Z0, d as ni, D as cd, I as Q0, e as lr, f as cs, g as Ie, h as Ua, F as fs, E as tl, Q as Fs, i as ve, j as dd, k as hd, G as ks, l as Xt, T as el, m as Ce, n as al, o as ds, p as sl, q as _r, r as ol, s as ud, t as fd, u as md, v as pd, w as gd, U as bd, L as vd, x as yd, H as xd, y as kd, z as Md, W as zd, A as Ad, J as $d } from "./three-tIftsQV1.js";
(function() {
  const t = document.createElement("link").relList;
  if (t && t.supports && t.supports("modulepreload"))
    return;
  for (const o of document.querySelectorAll('link[rel="modulepreload"]'))
    s(o);
  new MutationObserver((o) => {
    for (const i of o)
      if (i.type === "childList")
        for (const r of i.addedNodes)
          r.tagName === "LINK" && r.rel === "modulepreload" && s(r);
  }).observe(document, { childList: !0, subtree: !0 });
  function a(o) {
    const i = {};
    return o.integrity && (i.integrity = o.integrity), o.referrerPolicy && (i.referrerPolicy = o.referrerPolicy), o.crossOrigin === "use-credentials" ? i.credentials = "include" : o.crossOrigin === "anonymous" ? i.credentials = "omit" : i.credentials = "same-origin", i;
  }
  function s(o) {
    if (o.ep)
      return;
    o.ep = !0;
    const i = a(o);
    fetch(o.href, i);
  }
})();
function Td(e = document, t = window) {
  const a = (r) => {
    r.cancelable && r.preventDefault();
  };
  for (const r of ["gesturestart", "gesturechange", "gestureend"]) e.addEventListener(r, a, { passive: !1 });
  e.addEventListener("touchmove", (r) => {
    r.touches.length > 1 && a(r);
  }, { passive: !1 }), t.addEventListener("wheel", (r) => {
    r.ctrlKey && a(r);
  }, { passive: !1 });
  const s = t.visualViewport, o = e.querySelector('meta[name="viewport"]');
  if (!s || !o) return;
  let i = !1;
  s.addEventListener("resize", () => {
    if (s.scale <= 1.01 || i) return;
    const r = e.activeElement;
    if (r instanceof HTMLInputElement || r instanceof HTMLTextAreaElement) return;
    i = !0;
    const n = o.getAttribute("content") ?? "";
    o.setAttribute("content", n + ", minimum-scale=1"), setTimeout(() => {
      o.setAttribute("content", n), i = !1;
    }, 300);
  });
}
const Z = 256;
function xa(e) {
  if (e <= 0) return 0;
  let t = Math.floor(Math.sqrt(e));
  for (; t * t > e; ) t--;
  for (; (t + 1) * (t + 1) <= e; ) t++;
  return t;
}
const We = (e, t) => Math.trunc(e / t), li = 10, Hr = 5, Cd = [30, 60, 90, 115, 135, 150], os = ["food", "wood", "stone", "metal", "coins"], j = [
  { key: "villager", cls: "villager", hp: 25, atk: 3, armor: 0, range: 0.6, cd: 15, speed: 0.95, radius: 0.28, sight: 8, pop: 1, cost: { food: 50 }, time: 20, era: 0, hunt: 2.6 },
  { key: "warrior", cls: "infantry", hp: 40, atk: 5, armor: 0, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 40, wood: 20 }, time: 18, era: 0, next: "axeman" },
  { key: "hunter", cls: "ranged", hp: 30, atk: 4, armor: 0, range: 5, cd: 20, speed: 1, radius: 0.28, sight: 8, pop: 1, cost: { food: 30, wood: 30 }, time: 20, era: 0, next: "archer", proj: "spear", muro: 25 },
  { key: "dog", cls: "scout", hp: 30, atk: 2, armor: 0, range: 0.6, cd: 10, speed: 1.9, radius: 0.25, sight: 12, pop: 1, cost: { food: 40 }, time: 15, era: 0, muro: 25 },
  { key: "axeman", cls: "infantry", hp: 55, atk: 7, armor: 1, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 45, wood: 25 }, time: 18, era: 1, next: "swordsman", muro: 200 },
  { key: "archer", cls: "ranged", hp: 32, atk: 5, armor: 0, range: 6, cd: 20, speed: 1, radius: 0.28, sight: 8, pop: 1, cost: { food: 30, wood: 40 }, time: 22, era: 1, next: "slinger", proj: "arrow", muro: 25 },
  { key: "spearman", cls: "spear", hp: 50, atk: 5, armor: 1, range: 0.9, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 35, wood: 25 }, time: 18, era: 1, next: "hoplite", bonus: [{ vs: "animal", dmg: 6 }, { vs: "cavalry", dmg: 8 }], muro: 50 },
  { key: "deer", cls: "animal", hp: 12, atk: 0, armor: 0, range: 0, cd: 10, speed: 0.9, radius: 0.32, sight: 6, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 150, mode: "flee", run: 1.8 } },
  { key: "boar", cls: "animal", hp: 40, atk: 3, armor: 0, range: 0.7, cd: 15, speed: 0.8, radius: 0.32, sight: 6, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 250, mode: "fight", run: 1.6 } },
  { key: "wolf", cls: "animal", hp: 20, atk: 3, armor: 0, range: 0.7, cd: 12, speed: 1.1, radius: 0.3, sight: 5, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 0, mode: "predator", run: 2 } },
  { key: "aurochs", cls: "animal", hp: 60, atk: 5, armor: 1, range: 0.8, cd: 15, speed: 0.7, radius: 0.45, sight: 6, pop: 0, cost: {}, time: 0, era: 0, animal: { food: 400, mode: "fight", run: 1.4 } },
  { key: "barbarian", cls: "infantry", hp: 45, atk: 5, armor: 0, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 0, cost: {}, time: 0, era: 0 },
  // Era III (M2)
  { key: "swordsman", cls: "infantry", hp: 60, atk: 8, armor: 1, range: 0.7, cd: 15, speed: 0.95, radius: 0.3, sight: 7, pop: 1, cost: { food: 45, metal: 20 }, time: 20, era: 2, next: "hoplite", bonus: [{ vs: "spear", dmg: 3 }] },
  { key: "slinger", cls: "ranged", hp: 32, atk: 5, armor: 0, range: 6, cd: 18, speed: 1.05, radius: 0.28, sight: 8, pop: 1, cost: { food: 30, stone: 25 }, time: 20, era: 2, next: "velite", proj: "stone", bonus: [{ vs: "infantry", dmg: 2 }], muro: 50 },
  { key: "horseman", cls: "cavalry", hp: 90, atk: 8, armor: 1, range: 0.8, cd: 15, speed: 1.75, radius: 0.45, sight: 9, pop: 2, cost: { food: 60, metal: 35 }, time: 26, era: 2, next: "eques", bonus: [{ vs: "ranged", dmg: 4 }, { vs: "siege", dmg: 10 }], muro: 50 },
  { key: "ram", cls: "siege", hp: 160, atk: 35, armor: 4, range: 1.15, cd: 30, speed: 0.5, radius: 0.6, sight: 5, pop: 3, cost: { wood: 150, metal: 30 }, time: 35, era: 2, siege: !0, muro: 200 },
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
  { key: "centuriao", cls: "infantry", hp: 130, atk: 12, armor: 3, range: 0.7, cd: 15, speed: 0.95, radius: 0.32, sight: 9, pop: 1, cost: { food: 90, metal: 50, coins: 50 }, time: 30, era: 5, bonus: [{ vs: "spear", dmg: 3 }], aura: { r: 5, atk: 2 }, max: 2 }
], pt = Object.fromEntries(j.map((e, t) => [e.key, t])), St = 60, bt = 100, dt = [
  { key: "center", hp: 1200, size: 4, sight: 14, cost: {}, time: 0, era: 0, pop: [8, 10, 10, 10, 10, 10], drop: !0, trains: [["villager"], ["villager"], ["villager"]] },
  { key: "house", hp: 150, size: 2, sight: 5, cost: { wood: 30 }, time: 20, era: 0, pop: [4, 5, 6, 6, 6, 10], buildable: !0 },
  { key: "depot", hp: 200, size: 2, sight: 6, cost: { wood: 60 }, time: 25, era: 0, drop: !0, buildable: !0 },
  { key: "military", hp: 300, size: 3, sight: 7, cost: { wood: 100 }, time: 40, era: 0, trains: [["warrior", "hunter", "dog"], ["axeman", "spearman", "archer", "dog"], ["swordsman", "spearman", "slinger", "dog"], ["hoplite", "slinger", "dog"], ["hastatus", "triarius", "velite", "dog"], ["legionario", "auxiliar", "sagitario", "centuriao", "dog"]], buildable: !0 },
  { key: "farm", hp: 80, size: 3, sight: 3, cost: { wood: 60 }, time: 15, era: 1, walk: !0, buildable: !0 },
  { key: "pen", hp: 150, size: 3, sight: 5, cost: { wood: 80 }, time: 30, era: 1, buildable: !0 },
  { key: "sanctuary", hp: 250, size: 2, sight: 7, cost: { wood: 40, stone: 60 }, time: 40, era: 1, buildable: !0, cura: { r: 6, cd: 20 } },
  { key: "camp", hp: 400, size: 4, sight: 8, cost: {}, time: 0, era: 0 },
  // Era III (M2)
  { key: "forge", hp: 350, size: 2, sight: 6, cost: { wood: 100, stone: 60 }, time: 40, era: 2, buildable: !0, research: ["bronze", "iron"] },
  { key: "market", hp: 350, size: 3, sight: 7, cost: { wood: 150, stone: 40 }, time: 45, era: 2, buildable: !0, market: !0, research: ["wheel"] },
  { key: "stable", hp: 350, size: 3, sight: 7, cost: { wood: 150 }, time: 45, era: 2, buildable: !0, trains: [[], [], ["horseman"], ["eques"], ["eques"], ["ala"]] },
  { key: "workshop", hp: 350, size: 3, sight: 6, cost: { wood: 175 }, time: 45, era: 2, buildable: !0, trains: [[], [], ["ram"], ["ram"], ["ram", "scorpio", "ballista"]] },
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
], il = 600 * 10, It = Object.fromEntries(dt.map((e, t) => [e.key, t])), Ur = (e, t) => e.trains?.[Math.min(t, e.trains.length - 1)] ?? [], ta = [
  { cost: { food: 400, wood: 150 }, time: 90 },
  { cost: { food: 900, wood: 400, stone: 200 }, time: 120 },
  { cost: { food: 1400, wood: 700, stone: 500, metal: 400 }, time: 150 },
  // Fundação de Roma (Era IV, M3)
  { cost: { food: 2e3, stone: 900, metal: 600, coins: 600 }, time: 180 },
  // República (Era V, M3)
  { cost: { food: 2600, stone: 1200, metal: 900, coins: 1400 }, time: 210 }
  // Império (Era VI, M4)
], Aa = [
  { key: "bronze", cost: { food: 120, metal: 60 }, time: 40, at: "forge" },
  // +1 ataque dos soldados
  { key: "iron", cost: { food: 180, metal: 120 }, time: 60, at: "forge", needs: "bronze" },
  // +1 ataque e +1 armadura dos soldados
  { key: "wheel", cost: { wood: 120, metal: 40 }, time: 40, at: "market" }
  // coletores levam 15
], Be = 200, ci = Object.fromEntries(Aa.map((e, t) => [e.key, t])), is = { give: 100, get: 60, fair: 85 }, Sd = 300, ms = ["food", "wood", "stone", "metal", "coins"], Wa = { berry: 0.4, carcass: 0.5, farm: 0.33, wood: 0.37, stone: 0.3, metal: 0.28, silver: 0.25 }, Ed = 10, Gr = ["#c0392b", "#2e6fd8", "#e0a526", "#7c3fb0"], Se = 6, Nt = -1, ee = 60 * li, Pd = ee * 12, Id = 2, qd = 3, cr = [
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
], se = 3, rl = (e) => e === "beta" ? "beta" : "normal", bn = [12, 16, 19, 23, 26, 30], Rd = 4, Od = 4, Bd = 10, Dd = 8, Fd = 4, vn = [100, 160, 180, 200, 220, 240], Nd = [15], wd = 130;
function Na(e, t, a) {
  let s = Math.imul(e | 0, 374761393) + Math.imul(t | 0, 668265263) + Math.imul(a | 0, 1442695041) | 0;
  return s = Math.imul(s ^ s >>> 13, 1274126177), ((s ^ s >>> 16) >>> 0) / 4294967296;
}
const yn = (e) => e * e * (3 - 2 * e);
function Ld(e, t, a) {
  const s = Math.floor(e), o = Math.floor(t), i = e - s, r = t - o, n = yn(i), l = yn(r), c = Na(s, o, a), d = Na(s + 1, o, a), h = Na(s, o + 1, a), f = Na(s + 1, o + 1, a);
  return c + (d - c) * n + (h - c) * l + (c - d - h + f) * n * l;
}
function Za(e, t, a, s = 4) {
  let o = 0, i = 0.5, r = 1, n = 0;
  for (let l = 0; l < s; l++)
    o += i * Ld(e * r, t * r, a + l * 31), n += i, i *= 0.5, r *= 2.03;
  return o / n;
}
const qs = (e, t, a) => e < t ? t : e > a ? a : e, Xe = (e, t, a) => {
  const s = qs((a - e) / (t - e), 0, 1);
  return s * s * (3 - 2 * s);
}, Va = (e, t, a) => e + (t - e) * a;
class nl {
  constructor(t) {
    v(this, "a");
    v(this, "b");
    v(this, "c");
    v(this, "d");
    this.a = 2654435769, this.b = 608135816, this.c = 3084996962, this.d = t >>> 0;
    for (let a = 0; a < 16; a++) this.next();
  }
  next() {
    let t = this.a | 0, a = this.b | 0, s = this.c | 0, o = this.d | 0;
    const i = (t + a | 0) + o | 0;
    return o = o + 1 | 0, t = a ^ a >>> 9, a = s + (s << 3) | 0, s = s << 21 | s >>> 11, s = s + i | 0, this.a = t, this.b = a, this.c = s, this.d = o, i >>> 0;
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
const Oa = 0, di = 1, ja = 2, wa = 3, Da = 4, ha = 5, Ns = (e) => e === wa || e === Da || e === ha, Wr = 3, ll = 1, dr = 2, cl = 3, Ee = 1, na = 2, Le = 3, qe = 4, ca = 1.4142135623730951, hi = 1.7320508075688772, jd = 0.585, Ei = 8.5, _d = 1 / (0.66 * 0.66) - 1, xn = 2, Ao = (e, t) => Math.sqrt(e * e + t * t), dl = { 2: [0, 1], 3: [0.5, hi / 2], 4: [ca / 2, ca / 2] }, Hd = {
  2: [[0, 1], [0, -1]],
  3: [[0.5, hi / 2], [-1, 0], [0.5, -hi / 2]],
  4: [[ca / 2, ca / 2], [-ca / 2, ca / 2], [-ca / 2, -ca / 2], [ca / 2, -ca / 2]]
};
function _i(e, t, a) {
  const [s, o] = dl[a];
  for (let i = 0; i < 24; i++) {
    if (t < 0) {
      t = -t;
      continue;
    }
    if (s * t - o * e > 1e-9) {
      const n = e * s + t * o;
      e = 2 * n * s - e, t = 2 * n * o - t;
      continue;
    }
    break;
  }
  return [e, t];
}
function hl(e, t, a = Wr) {
  const s = qs(t, 2, 4), o = s === 2 ? 192 : 256, i = o / 2, r = a >= 2, n = a >= 3, l = 2, c = o / l + 1, d = new Float32Array(c * c), h = o * (s === 2 ? 0.32 : 0.36), f = 13, u = o * 0.075, [m, b] = dl[s], y = [m * h, b * h], k = [o * 0.21, o * 0.4], M = (F, H) => {
    const [V, W] = _i(F, H, s), U = Math.sqrt(V * V + W * W);
    let X = (Za(V * 0.02 + 7.3, W * 0.02 - 3.1, e, 4) - 0.28) * 10 + 1.4 + (Za(V * 0.08, W * 0.08, e + 9, 2) - 0.5) * 1.2;
    const ut = Math.max(Math.abs(F), Math.abs(H)) / i;
    X += Xe(0.8, 0.98, ut) * 20 * (0.6 + 0.4 * Za(V * 0.04, W * 0.04, e + 3, 2));
    const vt = W, D = 2.5 + (Za(V * 0.05, 0.5, e + 21, 2) - 0.5) * 3 * 0.45;
    if (U > u * 0.8) {
      let K = 0;
      for (const ot of k) K = Math.max(K, 1 - Xe(3, 6, Math.abs(U - ot)));
      const at = Va(-2.2, -0.35, K);
      if (r) {
        let ot = 0;
        for (const Zt of k) ot = Math.max(ot, 1 - Xe(5, 11, Math.abs(U - Zt)));
        X = Va(X, Math.min(X, 1), Xe(D + 9 + 12 * ot, D + 3, vt) * (0.75 + 0.25 * ot)), X = Va(at, X, Xe(D, D + 6.5 + 4 * ot, vt));
      } else
        X = Va(X, Math.min(X, 1), Xe(D + 9, D + 3, vt) * 0.75), X = Va(at, X, Xe(D, D + 6.5, vt));
    }
    X = Va(-2.6, X, Xe(u, u + 10, U));
    const Y = Ao(V - y[0], W - y[1]);
    return X = Va(2.2, X, Xe(f, f + 8, Y)), X;
  };
  for (let F = 0; F < c; F++) for (let H = 0; H < c; H++) d[F * c + H] = M(H * l - i, F * l - i);
  const x = (F, H) => {
    const V = qs(F / l, 0, c - 1.001), W = qs(H / l, 0, c - 1.001), U = Math.floor(V), X = Math.floor(W), ut = V - U, vt = W - X, E = d[X * c + U], D = d[X * c + U + 1], Y = d[(X + 1) * c + U], K = d[(X + 1) * c + U + 1];
    return E + (D - E) * ut + (Y - E) * vt + (E - D - Y + K) * ut * vt;
  }, z = (F, H, V) => V >= 0.5 && F * F + H * H > _d * l * l, A = (F, H) => {
    const V = (F + 0.5) / l, W = (H + 0.5) / l, U = Math.floor(V), X = Math.floor(W), ut = V - U + W - X, vt = d[X * c + U], E = d[X * c + U + 1], D = d[(X + 1) * c + U], Y = d[(X + 1) * c + U + 1];
    return ut <= 1 && z(E - vt, D - vt, (vt + E + D) / 3) || ut >= 1 && z(Y - D, Y - E, (E + D + Y) / 3);
  }, T = (F, H) => {
    const V = F >> 1, W = H >> 1, U = F & 1, X = H & 1, ut = d[W * c + V], vt = d[W * c + V + 1], E = d[(W + 1) * c + V], D = d[(W + 1) * c + V + 1], Y = z(vt - ut, E - ut, (ut + vt + E) / 3), K = z(D - E, D - vt, (vt + E + D) / 3), at = z(vt - ut, D - vt, (ut + vt + D) / 3), ot = z(D - E, E - ut, (ut + E + D) / 3);
    return U === X ? Y && U === 0 || K && U === 1 || at || ot : Y || K || (U === 1 ? at : ot);
  }, C = new Uint8Array(o * o), S = new Uint8Array(o * o), P = new Uint16Array(o * o), q = [];
  for (let F = 0; F < o; F++) for (let H = 0; H < o; H++) {
    const V = x(H + 0.5, F + 0.5), W = F * o + H, U = Math.abs(x(H + 1, F + 0.5) - x(H, F + 0.5)) + Math.abs(x(H + 0.5, F + 1) - x(H + 0.5, F));
    V < -0.9 ? C[W] = wa : V < -0.05 ? C[W] = ja : V < 0.55 ? C[W] = di : U > 2.2 ? C[W] = Da : C[W] = Oa;
  }
  const O = Hd[s].map(([F, H]) => ({ x: Math.round(i + F * h), z: Math.round(i + H * h), ux: F, uz: H })), L = (F, H, V) => O.some((W) => Ao(F - W.x, H - W.z) < V);
  for (let F = 1; F < o - 1; F++) for (let H = 1; H < o - 1; H++) {
    const V = F * o + H;
    if (C[V] !== Oa) continue;
    const [W, U] = _i(H + 0.5 - i, F + 0.5 - i, s), X = Ao(W, U);
    let ut = Za(W * 0.045 + 13, U * 0.045 - 7, e + 5, 3);
    const vt = Ao(W - m * (h + 18), U - b * (h + 18));
    ut += Xe(16, 6, vt) * 0.35, ut += Xe(14, 8, U) * -0.25, X < u + 10 && (ut -= 0.3);
    const E = x(H + 0.5, F + 0.5);
    ut > jd && !L(H, F, 15) && Na(Math.round(W * 4), Math.round(U * 4), e + 77) > 0.12 ? (S[V] = E > 9 ? cl : Na(Math.round(W * 3), Math.round(U * 3), e + 78) < 0.14 ? dr : ll, P[V] = 100) : Na(Math.round(W * 2), Math.round(U * 2), e + 79) < 0.012 && !L(H, F, 11) && E < 8 && (S[V] = dr, P[V] = 100);
  }
  if (r) for (let F = 0; F < o; F++) for (let H = 0; H < o; H++) {
    const V = F * o + H;
    C[V] === Oa && x(H + 0.5, F + 0.5) > Ei && (C[V] = ha);
  }
  if (s === 2 || s === 4) {
    const F = (V, W) => {
      let U = Math.abs(2 * V - (o - 1)), X = Math.abs(2 * W - (o - 1));
      if (s === 4 && X > U) {
        const ut = U;
        U = X, X = ut;
      }
      return (X + o - 1) / 2 * o + (U + o - 1) / 2;
    };
    for (let V = 0; V < o; V++) for (let W = 0; W < o; W++) {
      const U = V * o + W, X = F(W, V);
      X !== U && (C[U] = C[X], S[U] = S[X], P[U] = P[X]);
    }
    const H = (c - 1) / 2;
    for (let V = 0; V < c; V++) for (let W = 0; W < c; W++) {
      let U = Math.abs(W - H), X = Math.abs(V - H);
      if (s === 4 && X > U) {
        const ut = U;
        U = X, X = ut;
      }
      d[V * c + W] = d[(X + H) * c + U + H];
    }
  }
  if (r) for (let F = 0; F < o; F++) for (let H = 0; H < o; H++) {
    const V = F * o + H;
    (C[V] === Oa || C[V] === ha) && T(H, F) && (C[V] = A(H, F) ? Da : ha, S[V] = 0, P[V] = 0);
  }
  const $ = (F, H, V) => {
    if (s === 2) return F === 0 ? [H, V] : [o - 1 - H, o - 1 - V];
    if (s === 4) {
      let vt = H, E = V;
      for (let D = 0; D < F; D++) {
        const Y = vt;
        vt = o - 1 - E, E = Y;
      }
      return [vt, E];
    }
    let W = H + 0.5 - i, U = V + 0.5 - i;
    const X = -0.5, ut = hi / 2;
    for (let vt = 0; vt < F; vt++) {
      const E = W * X - U * ut;
      U = W * ut + U * X, W = E;
    }
    return [Math.floor(W + i), Math.floor(U + i)];
  }, R = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [-1, 1], [2, 0]], I = [[0, 0], [2, 0], [0, 2], [2, 2], [4, 1]], _ = new nl(e ^ 24301), N = (F, H, V, W) => {
    if (H < 1 || V < 1 || H >= o - 1 || V >= o - 1) return;
    const U = V * o + H;
    C[U] === wa || C[U] === ja || q.some((X) => X.x === H && X.z === V) || (S[U] = 0, P[U] = 0, !r && C[U] === Da && (C[U] = Oa), q.push({ kind: F, x: H, z: V, amount: W }));
  }, B = O[0];
  -B.uz, B.ux;
  const w = (F, H, V, W, U, X, ut, vt = R) => {
    const E = [];
    for (let D = 0; D < ut; D++) {
      const [Y, K] = vt[D % vt.length];
      E.push([Math.round(F + V * (U + Y) + -W * (X + K) - 0.5), Math.round(H + W * (U + Y) + V * (X + K) - 0.5)]);
    }
    return E;
  }, J = [
    { kind: Ee, amount: 125, tiles: w(B.x, B.z, B.ux, B.uz, -5, 6, 6) },
    { kind: na, amount: 350, tiles: w(B.x, B.z, B.ux, B.uz, -9, -8, 5) },
    { kind: Le, amount: 400, tiles: w(B.x, B.z, B.ux, B.uz, -15, 14, 5) },
    { kind: Le, amount: 800, tiles: w(i, i, B.ux, B.uz, u + 12, 0, 6) },
    { kind: na, amount: 500, tiles: w(i, i, B.ux, B.uz, u + 22, 6, 4) },
    // mapa 3 (M3): veios de prata, um pequeno perto de cada início e um grande no centro (aparecem no Reino e viram moedas)
    ...n ? [
      // as pedras do veio ficam a 2 tiles uma da outra: girando o mapa (3 jogadores), duas não caem no mesmo tile e todos
      // ficam com a mesma prata
      { kind: qe, amount: 300, tiles: w(B.x, B.z, B.ux, B.uz, -16, -14, 4, I) },
      { kind: qe, amount: 600, tiles: w(i, i, B.ux, B.uz, u + 12, -10, 5, I) }
    ] : []
  ];
  for (let F = 0; F < s; F++) for (const H of J) for (const [V, W] of H.tiles) {
    const [U, X] = $(F, V, W);
    N(H.kind, U, X, H.amount);
  }
  for (const F of O) for (let H = -8; H <= 7; H++) for (let V = -8; V <= 7; V++) {
    if ((V + 0.5) ** 2 + (H + 0.5) ** 2 >= 50) continue;
    const W = (F.z + H) * o + F.x + V;
    S[W] = 0, P[W] = 0;
  }
  _.next();
  const it = (F, H) => F > 1 && H > 1 && F < o - 2 && H < o - 2 && (C[H * o + F] === Oa || C[H * o + F] === di) && !S[H * o + F] && !q.some((V) => V.x === F && V.z === H), Mt = (F, H, V = 8) => {
    for (let W = 0; W < V; W++) for (let U = -W; U <= W; U++) for (let X = -W; X <= W; X++)
      if (Math.max(Math.abs(X), Math.abs(U)) === W && it(F + X, H + U))
        return [F + X, H + U];
    return [F, H];
  }, zt = [
    { kind: "deer", base: "s", u: -15, v: 13, n: 5, r: 5 },
    { kind: "boar", base: "s", u: 3, v: -16, n: 1, r: 3 },
    { kind: "wolf", base: "s", u: 28, v: -22, n: 2, r: 5 },
    { kind: "aurochs", base: "c", u: u + 30, v: 12, n: 3, r: 6 }
  ], qt = [], Jt = [], Lt = (F) => w(F.base === "s" ? B.x : i, F.base === "s" ? B.z : i, B.ux, B.uz, F.u, F.v, 1)[0], [ht, tt] = w(i, i, B.ux, B.uz, u + 36, 0, 1)[0], lt = r ? zt.map((F) => {
    const [H, V] = Lt(F), W = Array.from({ length: F.n }, (U, X) => {
      const [ut, vt] = R[X % R.length];
      return Mt(H + ut, V + vt, 24);
    });
    return { casa: it(H, V) ? [H, V] : W[0], spots: W };
  }) : null, ke = r ? Mt(ht, tt) : null, Re = (F, [H, V]) => {
    const [W, U] = $(F, H, V);
    return it(W, U) ? [W, U] : Mt(W, U, 24);
  };
  for (let F = 0; F < s; F++) {
    zt.forEach((W, U) => {
      if (lt) {
        const [Y, K] = $(F, lt[U].casa[0], lt[U].casa[1]);
        qt.push({ kind: W.kind, x: Y + 0.5, z: K + 0.5, r: W.r, spots: lt[U].spots.map((at) => Re(F, at)) });
        return;
      }
      const [X, ut] = Lt(W), [vt, E] = $(F, X, ut), D = [];
      for (let Y = 0; Y < W.n; Y++) {
        const [K, at] = R[Y % R.length], [ot, Zt] = $(F, X + K, ut + at);
        D.push(Mt(ot, Zt));
      }
      qt.push({ kind: W.kind, x: vt + 0.5, z: E + 0.5, r: W.r, spots: D });
    });
    const [H, V] = ke ? Re(F, ke) : Mt(...$(F, ht, tt));
    for (let W = -4; W <= 4; W++) for (let U = -4; U <= 4; U++) {
      const X = (V + W) * o + H + U;
      X >= 0 && X < o * o && (S[X] = 0, P[X] = 0);
    }
    Jt.push({ x: H, z: V, player: F });
  }
  const Vt = yt();
  return { size: o, seed: e, players: s, versao: a, trilhas: Vt, hn: c, hstep: l, heights: d, terrain: C, tree: S, wood: P, res: q, starts: O, herds: qt, camps: Jt };
  function yt() {
    const F = o * o, H = 1073741823, V = [1, -1, 0, 0, 1, 1, -1, -1], W = [0, 0, 1, -1, 1, -1, 1, -1], U = new Uint8Array(F);
    for (const et of q) U[et.z * o + et.x] = 1;
    const X = new Int32Array(F), ut = new Int32Array(F), vt = new Int32Array(F), E = new Float64Array(8 * F + 8), D = (et) => {
      for (let ft = 0; ft < o; ft++) for (let rt = 0; rt < o; rt++) {
        const Tt = ft * o + rt, Rt = C[Tt];
        if (rt < 2 || ft < 2 || rt >= o - 2 || ft >= o - 2 || Rt === wa || U[Tt]) {
          X[Tt] = -1;
          continue;
        }
        if (Rt === Da || Rt === ha) {
          X[Tt] = et;
          continue;
        }
        let Ot = 10 + Math.floor(Za(rt * 0.13, ft * 0.13, e + 91, 2) * 24);
        S[Tt] && (Ot += 60);
        const Bt = x(rt + 0.5, ft + 0.5);
        Bt > 4 && (Ot += Math.floor((Bt - 4) * 30)), !r && A(rt, ft) && (Ot += 300), X[Tt] = Ot;
      }
    }, Y = (et, ft) => {
      ut.fill(H), vt.fill(-1);
      let rt = 0;
      const Tt = (Rt) => {
        let Ot = rt++;
        for (; Ot > 0; ) {
          const Bt = Ot - 1 >> 1;
          if (E[Bt] <= Rt) break;
          E[Ot] = E[Bt], Ot = Bt;
        }
        E[Ot] = Rt;
      };
      for (ut[et] = 0, Tt(et); rt; ) {
        const Rt = E[0], Ot = E[--rt];
        if (rt) {
          let ne = 0;
          for (; ; ) {
            const la = 2 * ne + 1;
            if (la >= rt) break;
            const zs = la + 1, ma = zs < rt && E[zs] < E[la] ? zs : la;
            if (E[ma] >= Ot) break;
            E[ne] = E[ma], ne = ma;
          }
          E[ne] = Ot;
        }
        const Bt = Rt % 65536, be = (Rt - Bt) / 65536;
        if (be > ut[Bt]) continue;
        if (ft && ft[Bt]) return Bt;
        const _e = Bt % o, Kt = (Bt - _e) / o;
        for (let ne = 0; ne < 8; ne++) {
          const la = _e + V[ne], zs = Kt + W[ne], ma = zs * o + la, Li = X[ma];
          if (Li < 0 || ne >= 4 && (X[Kt * o + la] < 0 || X[zs * o + _e] < 0)) continue;
          const ji = be + (ne >= 4 ? Math.floor(Li * 14 / 10) : Li);
          ji < ut[ma] && (ut[ma] = ji, vt[ma] = Bt, Tt(ji * 65536 + ma));
        }
      }
      return -1;
    }, K = (et) => {
      let ft = -1, rt = H;
      for (const Tt of et) Tt >= 0 && Tt < F && ut[Tt] < rt && (rt = ut[Tt], ft = Tt);
      return ft;
    }, at = (et, ft) => V.map((rt, Tt) => (ft + W[Tt]) * o + et + rt), ot = (et, ft, rt) => {
      for (let Tt = 0; Tt <= 8; Tt++) for (let Rt = -Tt; Rt <= Tt; Rt++) for (let Ot = -Tt; Ot <= Tt; Ot++) {
        if (Math.max(Math.abs(Ot), Math.abs(Rt)) !== Tt) continue;
        const Bt = et + Ot, be = ft + Rt;
        if (Bt >= 0 && be >= 0 && Bt < o && be < o && rt(be * o + Bt)) return be * o + Bt;
      }
      return -1;
    }, Zt = (et, ft) => {
      let rt = 0, Tt = 1 / 0;
      return O.forEach((Rt, Ot) => {
        const Bt = (Rt.x - et) * (Rt.x - et) + (Rt.z - ft) * (Rt.z - ft);
        Bt < Tt && (Tt = Bt, rt = Ot);
      }), rt;
    };
    D(-1), Y(B.z * o + B.x);
    const re = [];
    for (const [et, ft] of [[1, 0], [2 * m * m - 1, 2 * m * b]]) for (const rt of k)
      re.push(ot(Math.floor(i + et * rt), Math.floor(i + ft * rt), (Tt) => C[Tt] === ja && ut[Tt] < H));
    for (const et of q) Zt(et.x, et.z) === 0 && re.push(K(at(et.x, et.z)));
    re.push(ot(Jt[0].x, Jt[0].z, (et) => ut[et] < H));
    for (let et = 0; et < zt.length; et++) re.push(K(qt[et].spots.flatMap(([ft, rt]) => at(ft, rt))));
    const Ht = re.filter((et) => et >= 0 && ut[et] < H).sort((et, ft) => ut[et] - ut[ft] || et - ft), je = new Uint8Array(F);
    je[B.z * o + B.x] = 1;
    const Me = [];
    for (const et of Ht) {
      if (je[et]) continue;
      const ft = Y(et, je);
      if (!(ft < 0))
        for (let rt = ft; rt >= 0; rt = vt[rt])
          je[rt] = 1, Me.push(rt);
    }
    const Pe = new Uint8Array(F);
    for (const et of Me) {
      const ft = et % o, rt = (et - ft) / o;
      for (let Tt = 0; Tt < s; Tt++) {
        const [Rt, Ot] = $(Tt, ft, rt);
        Rt >= 0 && Ot >= 0 && Rt < o && Ot < o && (Pe[Ot * o + Rt] = 1);
      }
    }
    const ae = new Uint8Array(F).fill(255), Ms = new Int32Array(F);
    let gn = 0, Ni = 0;
    for (let et = 0; et < F; et++) Pe[et] && (ae[et] = 0, Ms[Ni++] = et);
    for (; gn < Ni; ) {
      const et = Ms[gn++], ft = ae[et];
      if (ft >= xn) continue;
      const rt = et % o, Tt = (et - rt) / o;
      for (let Rt = 0; Rt < 8; Rt++) {
        const Ot = rt + V[Rt], Bt = Tt + W[Rt];
        if (Ot < 0 || Bt < 0 || Ot >= o || Bt >= o) continue;
        const be = Bt * o + Ot;
        ae[be] > ft + 1 && (ae[be] = ft + 1, Ms[Ni++] = be);
      }
    }
    for (let et = 0; et < F; et++) {
      const ft = ae[et];
      if (!S[et] || ft > xn) continue;
      const rt = et % o, Tt = (et - rt) / o, [Rt, Ot] = _i(rt + 0.5 - i, Tt + 0.5 - i, s);
      (ft <= 1 || Na(Math.round(Rt * 2), Math.round(Ot * 2), e + 93) < 0.45) && (S[et] = 0, P[et] = 0);
    }
    const wi = (et) => !Ns(C[et]) && !S[et] && !U[et], Ws = new Uint8Array(F), sd = (et) => {
      Ws.fill(0);
      let ft = 0, rt = 0;
      for (Ws[et] = 1, Ms[rt++] = et; ft < rt; ) {
        const Tt = Ms[ft++], Rt = Tt % o, Ot = (Tt - Rt) / o;
        for (let Bt = 0; Bt < 8; Bt++) {
          const be = Rt + V[Bt], _e = Ot + W[Bt];
          if (be < 1 || _e < 1 || be >= o - 1 || _e >= o - 1) continue;
          const Kt = _e * o + be;
          Ws[Kt] || !wi(Kt) || Bt >= 4 && (!wi(Ot * o + be) || !wi(_e * o + Rt)) || (Ws[Kt] = 1, Ms[rt++] = Kt);
        }
      }
    }, od = (et) => {
      for (let ft = et; ft >= 0; ft = vt[ft]) {
        (C[ft] === Da || C[ft] === ha) && (C[ft] = Oa);
        for (const rt of [ft, ft - 1, ft + 1, ft - o, ft + o]) rt >= 0 && rt < F && S[rt] && (S[rt] = 0, P[rt] = 0);
      }
    };
    for (let et = 0; et < 3; et++) {
      let ft = !1;
      for (let rt = 0; rt < s; rt++) {
        const Tt = O[rt], Rt = Tt.z * o + Tt.x, Ot = O[(rt + 1) % s];
        sd(Rt);
        const Bt = [[Ot.z * o + Ot.x], [Jt[rt].z * o + Jt[rt].x]], be = (Kt) => Kt >= 0 && Kt < F && C[Kt] !== wa && !U[Kt];
        for (const Kt of q) Zt(Kt.x, Kt.z) === rt && Bt.push(at(Kt.x, Kt.z).filter(be));
        for (const Kt of qt) Zt(Kt.x, Kt.z) === rt && Bt.push(Kt.spots.flatMap(([ne, la]) => [la * o + ne, ...at(ne, la)]).filter(be));
        const _e = Bt.filter((Kt) => !Kt.some((ne) => Ws[ne]));
        if (_e.length) {
          ft = !0, D(et ? 500 : -1), Y(Rt), globalThis.__trilhaLog?.push(`volta ${et} jogador ${rt}: ${_e.map((Kt) => Kt.slice(0, 1).map((ne) => `${ne % o},${(ne - ne % o) / o}`).join("")).join(" | ")}`);
          for (const Kt of _e) {
            const ne = K(Kt);
            ne >= 0 && od(ne);
          }
        }
      }
      if (!ft) break;
    }
    return Pe;
  }
}
function Et(e, t, a) {
  const s = qs(t / e.hstep, 0, e.hn - 1.001), o = qs(a / e.hstep, 0, e.hn - 1.001), i = Math.floor(s), r = Math.floor(o), n = s - i, l = o - r, c = e.hn, d = e.heights, h = d[r * c + i], f = d[r * c + i + 1], u = d[(r + 1) * c + i], m = d[(r + 1) * c + i + 1];
  return n + l <= 1 ? h + (f - h) * n + (u - h) * l : m + (u - m) * (1 - n) + (f - m) * (1 - l);
}
const Q = {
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
}, ul = 28, hs = ["pop", "tropa", "res", "constr"], fl = 120, hr = 6, Jo = (e, t) => t >= 0 && t < e.players.length;
function Vr(e, t = 0) {
  const a = e.players.length, s = Array.from({ length: a }, () => {
    const i = new Array(ul).fill(0);
    return i[Q.fim] = -1, i[Q.por] = -1, i;
  }), o = e.players.map((i) => {
    const r = new Array(hr).fill(-1);
    return t === 0 && (r[i.era] = 0), r;
  });
  return { t0: t, dt: ee, c: s, era: o, tipos: e.players.map(() => new Array(j.length).fill(0)), s: e.players.map(() => hs.map(() => [])) };
}
function Kr(e, t) {
  let a = 0, s = 0, o = 0;
  for (let i = 0; i < e.top; i++)
    if (!(!e.alive[i] || e.owner[i] !== t)) {
      if (e.isUnit(i)) {
        const r = e.udef(i);
        a += r.pop, r.cls !== "villager" && (s += r.pop);
      } else if (e.isBuilding(i) && e.done[i]) {
        const r = e.bdef(i);
        !r.wall && !r.estrada && o++;
      }
    }
  return [a, s, ur(e.est, t), o];
}
function ur(e, t) {
  const a = e.c[t];
  return a ? Math.floor((a[Q.comida] + a[Q.madeira] + a[Q.pedra] + a[Q.metal] + a[Q.moedas]) / 100) : 0;
}
function Ud(e, t) {
  const a = e.owner[t], s = e.est.c[a];
  if (!s) return;
  const o = j[e.kind[t]];
  s[o.cls === "villager" ? Q.coletores : Q.tropas]++;
  const i = e.est.tipos[a];
  i && e.kind[t] < i.length && i[e.kind[t]]++;
  const [r, n] = Kr(e, a);
  r > s[Q.maxPop] && (s[Q.maxPop] = r), n > s[Q.maxTropa] && (s[Q.maxTropa] = n);
}
function Gd(e, t, a) {
  const s = e.est.c, o = e.owner[t], i = a >= 0 && a < e.alive.length ? e.owner[a] : -99, r = Jo(e, i) ? s[i] : null;
  if (e.isUnit(t)) {
    const n = j[e.kind[t]];
    if (n.animal) {
      r && r[Q.caca]++;
      return;
    }
    if (!Jo(e, o)) {
      r && r[Q.barbaros]++;
      return;
    }
    s[o][n.cls === "villager" ? Q.perdC : Q.perdT]++, r && i !== o && r[Q.derrotou]++;
  } else if (e.isBuilding(t) && e.done[t]) {
    const n = e.bdef(t);
    if (n.estrada) return;
    Jo(e, o) && s[o][n.wall ? Q.perdM : Q.perdB]++, r && i !== o && (r[n.wall ? Q.derrM : Q.derrB]++, n.key === "camp" && r[Q.acamp]++);
  }
}
function Wd(e, t) {
  const a = e.est.c[e.owner[t]];
  if (!a) return;
  const s = e.bdef(t);
  a[s.wall ? Q.muros : s.estrada ? Q.estradas : Q.constr]++;
}
function Vd(e, t, a, s) {
  const o = e.est.c[t];
  o && a >= 0 && a <= 4 && (o[Q.comida + a] += s);
}
function Kd(e, t, a) {
  const s = e.est.era[t];
  s && a >= 0 && a < s.length && (s[a] = e.tick);
}
function Xd(e, t) {
  const a = e.est.c[t];
  a && (a[Q.fome] = 1);
}
function Yd(e) {
  e.players.forEach((t, a) => {
    const s = e.est.c[a];
    !s || t.defeated || (s[Q.fome] || s[Q.invernos]++, s[Q.fome] = 0);
  });
}
function Jd(e, t, a) {
  const s = e.est.c[t];
  !s || s[Q.fim] >= 0 || (s[Q.fim] = e.tick, s[Q.por] = Jo(e, a) || a === Se ? a : -1);
}
function Xr(e, t, a) {
  const s = e.est.c[t];
  s && a > s[Q.maravilha] && (s[Q.maravilha] = a);
}
function Zd(e, t, a) {
  const s = e.est.c[t];
  s && (s[Q.dispensadas] += a);
}
function Qd(e) {
  const t = e.est, a = e.tick - t.t0;
  if (a < 0 || a % t.dt !== 0) return;
  let s = 0;
  if (e.players.forEach((o, i) => {
    if (o.defeated) return;
    const r = Kr(e, i), n = t.s[i];
    for (let l = 0; l < hs.length; l++)
      n[l].push(r[l]), n[l].length > s && (s = n[l].length);
  }), s > fl) {
    for (const o of t.s) for (let i = 0; i < o.length; i++) o[i] = o[i].filter((r, n) => n % 2 === 0);
    t.dt *= 2;
  }
}
function th(e) {
  return JSON.parse(JSON.stringify(e));
}
const $o = (e, t) => Array.isArray(e) && (t === void 0 || e.length === t) && e.every((a) => Number.isInteger(a));
function eh(e, t) {
  if (!e || typeof e != "object") return null;
  const a = e, s = t.players.length;
  if (!Number.isInteger(a.t0) || !Number.isInteger(a.dt) || a.dt < 1 || a.t0 < 0 || !Array.isArray(a.c) || a.c.length !== s || !a.c.every((l) => $o(l) && l.length <= ul) || !Array.isArray(a.era) || a.era.length !== s || !a.era.every((l) => $o(l) && l.length <= hr) || !Array.isArray(a.tipos) || a.tipos.length !== s || !a.tipos.every((l) => $o(l) && l.length <= j.length) || !Array.isArray(a.s) || a.s.length !== s || !a.s.every((l) => Array.isArray(l) && l.length === hs.length && l.every((c) => $o(c) && c.length <= fl + 1))) return null;
  const o = Vr(t, a.t0), i = a.c.map((l) => {
    const c = o.c[0].slice();
    return l.forEach((d, h) => c[h] = d), c;
  }), r = a.era.map((l) => {
    const c = new Array(hr).fill(-1);
    return l.forEach((d, h) => c[h] = d), c;
  }), n = a.tipos.map((l) => {
    const c = new Array(j.length).fill(0);
    return l.forEach((d, h) => c[h] = d), c;
  });
  return { t0: a.t0, dt: a.dt, c: i, era: r, tipos: n, s: a.s.map((l) => l.map((c) => c.slice())) };
}
const ah = ["food", "wood", "stone", "metal", "coins"], ws = (e) => e.season === 3, oe = (e, t, a, s, o) => {
  t >= 0 && t < e.players.length && e.events.push({ t: "msg", player: t, key: a, x: s, z: o });
};
function sh(e) {
  Ph(e), Oh(e);
  for (let t = 0; t < e.top; t++) {
    if (!e.alive[t]) continue;
    const a = e.kind[t];
    a >= bt ? Ch(e, t) : a < St && (e.owner[t] === Nt ? $h(e, t) : oh(e, t));
  }
  zh(e), Rh(e), qh(e), e.tick % 50 === 25 && (Dh(e), wh(e)), Qd(e);
}
const Pi = (e, t) => e.tick < e.firme[t], ml = (e, t) => t === Se || !!e.players[t]?.ai;
function oh(e, t) {
  switch (e.cd[t] > 0 && e.cd[t]--, (e.tick + t) % 20 === 0 && e.festaDe(e.owner[t]) === "cura" && e.hp[t] < j[e.kind[t]].hp && e.hp[t]++, e.kind[t] === pt.villager && (e.tick + t) % 5 === 0 && nh(e, t), e.foodMode[t] && vh(e, t), e.task[t]) {
    case ie:
      fh(e, t);
      break;
    case le:
      yh(e, t);
      break;
    case Yt:
      zl(e, t);
      break;
    case Hs:
      dh(e, t);
      break;
    case ps:
      break;
    // correndo (a vigia cuida)
    default:
      ch(e, t);
  }
}
const fr = 16, ih = 4;
function rh(e, t) {
  const a = e.owner[t];
  let s = 0, o = 0, i = 0;
  return e.near(e.x[t], e.z[t], j[e.kind[t]].sight, (r) => {
    const n = e.owner[r];
    if (!e.isUnit(r) || n === Nt || e.kind[r] === pt.villager || j[e.kind[r]].siege || !e.hostile(a, n) || !j[e.kind[r]].proj && e.muroNaLinha(e.x[r], e.z[r], e.x[t], e.z[t], n)) return;
    const l = e.x[t] - e.x[r], c = e.z[t] - e.z[r], d = xa(l * l + c * c) || 1;
    s += We(l * Z, d), o += We(c * Z, d), i++;
  }), i ? [s, o] : null;
}
function nh(e, t) {
  const a = e.task[t] === ps;
  if (Pi(e, t)) {
    a && kn(e, t);
    return;
  }
  const s = rh(e, t);
  if (!s) {
    a && ++e.fails[t] >= ih && kn(e, t);
    return;
  }
  if (!a) {
    const o = e.task[t] === Wt;
    if (e.fugaDe[t] = e.task[t] + 1 + (o ? fr : 0), o) {
      const r = e.state[t] === ge;
      e.amx[t] = r ? e.slotX[t] : e.x[t], e.amz[t] = r ? e.slotZ[t] : e.z[t];
    }
    e.task[t] = ps, e.alvo2[t] = -1;
    const i = e.owner[t];
    e.players[i] && e.tick - (e.avisoFuga[i] ?? -1e9) > 300 && (e.avisoFuga[i] = e.tick, oe(e, i, "fuga", e.x[t], e.z[t]));
  }
  e.fails[t] = 0, (!a || e.state[t] === Gt || (e.tick + t) % 20 === 0) && lh(e, t, s);
}
function lh(e, t, [a, s]) {
  const o = xa(a * a + s * s), i = Ii(e, t);
  if (i >= 0 && e.reach(t, i, !1) > 2 * Z && (o === 0 || (e.x[i] - e.x[t]) * a + (e.z[i] - e.z[t]) * s > 0)) {
    e.goNear(t, i, !1);
    return;
  }
  if (o === 0) return;
  const r = e.size * Z - 1;
  e.goPoint(t, Math.min(r, Math.max(0, e.x[t] + We(a * 7 * Z, o))), Math.min(r, Math.max(0, e.z[t] + We(s * 7 * Z, o))));
}
function kn(e, t) {
  const a = e.fugaDe[t], s = (a & fr - 1) - 1;
  if (e.fugaDe[t] = 0, e.fails[t] = 0, e.task[t] === ps && (e.task[t] = s >= 0 && s !== ps ? s : Wt, e.state[t] = Gt, e.path[t] = null, e.field[t] = null, e.task[t] === Wt && a & fr)) {
    const o = e.amx[t] - e.x[t], i = e.amz[t] - e.z[t];
    o * o + i * i > Z * Z && e.goPoint(t, e.amx[t], e.amz[t]);
  }
}
const Rs = 0, pl = 1, gl = 2, bl = 3;
function vl(e, t, a) {
  return j[e.kind[t]].animal?.mode === "predator" || e.aggro[t] > 0 && e.owner[e.aggro[t] - 1] === a;
}
function mr(e, t, a) {
  return e.isBuilding(a) ? j[e.kind[t]].siege ? Rs : gl : e.owner[a] === Nt ? vl(e, a, e.owner[t]) ? Rs : bl : e.kind[a] === pt.villager ? pl : Rs;
}
function Yr(e, t, a, s = !1, o = bl) {
  const i = e.owner[t], r = j[e.kind[t]].siege;
  let n = -1, l = 99, c = 1 / 0;
  const d = (f, u) => {
    if (u >= o || u > l) return;
    const m = e.x[f] - e.x[t], b = e.z[f] - e.z[t], y = m * m + b * b;
    (u < l || y < c) && (l = u, c = y, n = f);
  };
  r || e.near(e.x[t], e.z[t], a, (f) => {
    if (f === t || !e.isUnit(f) || e.ignoreT[t] === f && e.tick < e.ignoreUntil[t]) return;
    const u = e.owner[f];
    (u === Nt ? !vl(e, f, i) : !e.hostile(i, u)) || d(f, u !== Nt && e.kind[f] === pt.villager ? pl : Rs);
  });
  const h = r ? Rs : gl;
  if ((s || r) && h < o && l > h) {
    const f = (a * Z) ** 2;
    for (let u = 0; u < e.top; u++) if (e.isBuilding(u) && e.hostile(i, e.owner[u]) && !e.bdef(u).wall && !e.bdef(u).estrada && !(e.ignoreT[t] === u && e.tick < e.ignoreUntil[t])) {
      const m = e.x[u] - e.x[t], b = e.z[u] - e.z[t];
      m * m + b * b < f && d(u, h);
    }
  }
  return n;
}
function yl(e, t, a) {
  const s = e.state[t] === ge;
  s && (e.amx[t] = e.slotX[t], e.amz[t] = e.slotZ[t]), e.task[t] = Yt, e.tgt[t] = a, e.fails[t] = 0, e.rallyX[t] = e.x[t], e.rallyZ[t] = e.z[t], e.phase[t] = s ? 10 : 8;
}
function ch(e, t) {
  if (e.kind[t] === pt.villager || (e.tick + t) % 5 || Pi(e, t)) return;
  const a = Yr(e, t, j[e.kind[t]].sight, e.state[t] !== ge);
  a >= 0 && yl(e, t, a);
}
function dh(e, t) {
  if ((e.tick + t) % 5 === 0) {
    const a = Yr(e, t, j[e.kind[t]].sight, !0);
    if (a >= 0) {
      e.task[t] = Yt, e.tgt[t] = a, e.phase[t] = 9, e.fails[t] = 0;
      return;
    }
  }
  if (e.state[t] === Gt) {
    const a = e.amx[t] - e.x[t], s = e.amz[t] - e.z[t];
    if (a * a + s * s > (3 * Z) ** 2 && e.fails[t]++ < 6) {
      if (e.goPoint(t, e.amx[t], e.amz[t]), e.lastPartial && !e.overBudget && ml(e, e.owner[t]) && !j[e.kind[t]].proj) {
        const o = e.amx[t] >> 8, i = e.amz[t] >> 8, r = e.muroNoCaminho(t, o, i, o, i);
        r >= 0 && (e.task[t] = Yt, e.tgt[t] = r, e.phase[t] = 9, e.fails[t] = 0, e.goNear(t, r, !1));
      } else if (e.lastPartial && !e.overBudget) {
        const o = e.amx[t] >> 8, i = e.amz[t] >> 8;
        xl(e, t, () => e.muroNoCaminho(t, o, i, o, i));
      }
    } else e.task[t] = Wt;
  }
}
function xl(e, t, a) {
  const s = e.owner[t];
  if (s < 0 || s >= e.players.length || e.players[s].ai || e.kind[t] === pt.villager || j[e.kind[t]].proj || e.tick - (e.avisoMuroInimigo[s] ?? -1e9) < 600) return;
  const o = a();
  o < 0 || (e.avisoMuroInimigo[s] = e.tick, oe(e, s, "muroInimigo", e.x[o], e.z[o]));
}
function Mn(e, t, a) {
  if (e.isBuilding(a)) {
    const [i, r, n] = e.footprint(a);
    return e.muroNoCaminho(t, i - 1, r - 1, i + n, r + n);
  }
  const s = e.x[a] >> 8, o = e.z[a] >> 8;
  return e.muroNoCaminho(t, s - 1, o - 1, s + 1, o + 1);
}
function hh(e, t) {
  return (e.map.tree[t] > 0 || e.resKind[t] !== 0) && e.resAmt[t] > 0;
}
function pr(e, t) {
  const a = e.tgt[t];
  return a < 0 ? !1 : e.tgtTile[t] ? hh(e, a) : e.alive[a] ? e.kind[a] === St ? e.work[a] > 0 : e.isBuilding(a) && e.done[a] === 1 && e.bdef(a).key === "farm" && e.owner[a] === e.owner[t] : !1;
}
function gr(e, t, a = -1) {
  let s = e.tgt[t];
  const o = e.size;
  if (s < -1 && (s = -1 - s), !e.tgtTile[t] && a < 0 && s >= 0 && (a = s), e.tgtTile[t] && s >= 0 && s < o * o) {
    const i = e.carryRes[t], r = e.map.tree[s] > 0 || i === io, n = e.resKind[s] || (i === gs ? Ee : i === mi ? na : i === pi ? Le : i === Ls ? qe : 0), l = s % o, c = (s - l) / o;
    for (const [d, h] of js) {
      if (d * d + h * h > 100) break;
      const f = l + d, u = c + h;
      if (f < 0 || u < 0 || f >= o || u >= o) continue;
      const m = u * o + f;
      if (!(m === a || !e.open(m)) && (r ? e.map.tree[m] && e.resAmt[m] > 0 : n && e.resKind[m] === n && e.resAmt[m] > 0))
        return e.tgt[t] = m, e.tgtTile[t] = 1, e.phase[t] = ia, e.fails[t] = 0, e.goNear(t, m, !0), !0;
    }
  } else if (s >= 0 && e.kind[s] === St || e.carryRes[t] === gs) {
    let i = -1, r = (10 * Z) ** 2;
    for (let n = 0; n < e.top; n++) if (n !== a && e.alive[n] && e.kind[n] === St && e.work[n] > 0) {
      const l = e.x[n] - e.x[t], c = e.z[n] - e.z[t], d = l * l + c * c;
      d < r && (r = d, i = n);
    }
    if (i >= 0)
      return e.tgt[t] = i, e.tgtTile[t] = 0, e.phase[t] = ia, e.goNear(t, i, !1), !0;
  }
  return !1;
}
function Ii(e, t) {
  const a = e.owner[t];
  let s = -1, o = 1 / 0;
  for (let i = 0; i < e.top; i++) if (e.isBuilding(i) && e.owner[i] === a && e.done[i] && e.bdef(i).drop) {
    const r = e.x[i] - e.x[t], n = e.z[i] - e.z[t], l = r * r + n * n;
    l < o && (o = l, s = i);
  }
  return s;
}
function Zo(e, t) {
  const a = Ii(e, t);
  if (e.dropB[t] = a, a < 0) {
    e.task[t] = Wt;
    return;
  }
  e.phase[t] = yo, e.fails[t] = 0, e.goNear(t, a, !1);
}
function uh(e, t, a) {
  const s = e.tgt[t];
  let o;
  a ? o = Wa.farm : e.tgtTile[t] ? e.map.tree[s] ? o = Wa.wood : o = e.resKind[s] === Ee ? Wa.berry : e.resKind[s] === na ? Wa.stone : e.resKind[s] === qe ? Wa.silver : Wa.metal : o = Wa.carcass;
  let i = Math.round(o * 1e3);
  return a && e.festaDe(e.owner[t]) === "campos" && (i = Math.floor(i * 5 / 4)), e.beta && (i = Math.floor(i * vn[Math.min(e.players[e.owner[t]]?.era ?? 0, vn.length - 1)] / 100)), e.players[e.owner[t]]?.hunger && (i = Math.floor(i * 7 / 10)), e.players[e.owner[t]]?.ai && (i = Math.floor(i * [80, 100, 115][e.difficulty] / 100)), i;
}
function fh(e, t) {
  if (e.phase[t] === yo) {
    ph(e, t);
    return;
  }
  if (!pr(e, t)) {
    e.carry[t] > 0 ? Zo(e, t) : gr(e, t) || (e.task[t] = Wt);
    return;
  }
  const a = e.tgt[t], s = e.tgtTile[t] === 1, o = !s && e.kind[a] >= bt, i = e.reach(t, a, s);
  if (e.phase[t] === ia) {
    if (i <= (o ? 60 : s ? 330 : 220))
      e.phase[t] = ql, e.state[t] = Gt, e.path[t] = null, e.field[t] = null;
    else if (e.state[t] === Gt && (e.tick + t) % 3 === 0) {
      if (e.overBudget) return;
      if (!e.goNear(t, a, s) || e.lastPartial || ++e.fails[t] > 4) {
        if (e.overBudget) return;
        e.fails[t] = 0, e.tgt[t] = -1 - a, gr(e, t, a) || (e.task[t] = Wt);
      }
    }
    return;
  }
  if (i > (o ? 140 : s ? 420 : 300)) {
    e.phase[t] = ia, e.goNear(t, a, s);
    return;
  }
  if (o && ws(e)) return;
  if (s && e.resKind[a] === Ee && ws(e)) {
    e.carry[t] > 0 ? Zo(e, t) : e.task[t] = Wt;
    return;
  }
  const r = s ? e.map.tree[a] ? io : e.resKind[a] === Ee ? gs : e.resKind[a] === na ? mi : e.resKind[a] === qe ? Ls : pi : gs;
  e.carry[t] > 0 && e.carryRes[t] !== r && (e.carry[t] = 0), e.carryRes[t] = r, e.frac[t] += uh(e, t, o);
  let n = Math.floor(e.frac[t] / 100);
  e.frac[t] %= 100;
  const l = o ? 1e9 : s ? e.resAmt[a] : e.work[a], c = e.carryCap(t);
  n = Math.min(n, l, c - e.carry[t]), n > 0 && (e.carry[t] += n, o || (s ? e.resAmt[a] -= n : e.work[a] -= n, (s ? e.resAmt[a] : e.work[a]) <= 0 && mh(e, a, s))), (e.carry[t] >= c || !pr(e, t) && e.carry[t] > 0) && Zo(e, t);
}
function mh(e, t, a) {
  if (!a) {
    e.remove(t);
    return;
  }
  const s = Ns(e.map.terrain[t]) ? 1 : 0;
  if (e.map.tree[t]) {
    e.map.tree[t] = 0, e.map.wood[t] = 0, e.resAmt[t] = 0, e.setBlocked(t, s), e.events.push({ t: "tree", k: t });
    return;
  }
  e.resKind[t] = 0, e.resAmt[t] = 0, e.setBlocked(t, s), e.events.push({ t: "res", k: t });
}
function ui(e, t, a, s) {
  var i;
  const o = (i = e.obtido)[t] ?? (i[t] = [0, 0, 0, 0, 0]);
  o[a] = (o[a] ?? 0) + s, Vd(e, t, a, s);
}
function ph(e, t) {
  let a = e.dropB[t];
  if (a < 0 || !e.isBuilding(a) || !e.done[a] || e.owner[a] !== e.owner[t]) {
    if (a = Ii(e, t), e.dropB[t] = a, a < 0) {
      e.task[t] = Wt;
      return;
    }
    e.goNear(t, a, !1);
  }
  if (e.reach(t, a, !1) <= 200) {
    const s = e.players[e.owner[t]];
    if (s && (s.res[ah[e.carryRes[t]]] += e.carry[t], ui(e, s.id, e.carryRes[t], e.carry[t])), e.carry[t] = 0, e.state[t] = Gt, e.path[t] = null, e.foodMode[t] && !Ml(e, t)) {
      const o = vr(e, t);
      if (o) {
        yr(e, t, o);
        return;
      }
    }
    pr(e, t) ? (e.phase[t] = ia, e.fails[t] = 0, e.goNear(t, e.tgt[t], e.tgtTile[t] === 1)) : gr(e, t) || (e.task[t] = Wt);
    return;
  }
  e.state[t] === Gt && (++e.fails[t] > 5 ? e.task[t] = Wt : e.goNear(t, a, !1));
}
const gh = 30, zn = 0, bh = 1, br = 2, kl = 3;
function Ml(e, t) {
  const a = e.tgt[t];
  return a < 0 ? !1 : e.task[t] === Yt ? e.isAnimal(a) && (j[e.kind[a]].animal?.food ?? 0) > 0 : e.tgtTile[t] ? e.resKind[a] === Ee && e.resAmt[a] > 0 && !ws(e) : e.alive[a] ? e.kind[a] === St ? e.work[a] > 0 : e.isBuilding(a) && e.bdef(a).key === "farm" && !ws(e) : !1;
}
function vr(e, t) {
  const a = e.owner[t], s = ws(e), o = e.size, i = Ii(e, t), r = i >= 0 ? e.x[i] : e.x[t], n = i >= 0 ? e.z[i] : e.z[t], l = (gh * Z) ** 2, c = (y, k) => {
    const M = y - r, x = k - n;
    return M * M + x * x <= l;
  }, d = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
  for (let y = 0; y < e.top; y++) if (y !== t && e.isUnit(y) && e.owner[y] === a && e.kind[y] === pt.villager && e.tgt[y] >= 0 && (e.task[y] === ie || e.task[y] === Yt)) {
    const k = e.task[y] === ie && e.tgtTile[y] ? h : d;
    k.set(e.tgt[y], (k.get(e.tgt[y]) ?? 0) + 1);
  }
  let f = -1, u = 1 / 0, m = zn;
  const b = (y, k, M, x) => {
    const z = k - e.x[t], A = M - e.z[t], T = z * z + A * A;
    T < u && (u = T, f = y, m = x);
  };
  for (let y = 0; y < e.top; y++) e.alive[y] && e.kind[y] === St && e.work[y] > 0 && (d.get(y) ?? 0) < 4 && c(e.x[y], e.z[y]) && b(y, e.x[y], e.z[y], zn);
  if (f >= 0) return { t: f, how: m };
  if (!s) {
    for (let y = 0; y < e.top; y++) e.isBuilding(y) && e.owner[y] === a && e.done[y] && e.bdef(y).key === "farm" && !d.has(y) && b(y, e.x[y], e.z[y], bh);
    if (f >= 0) return { t: f, how: m };
    for (const y of e.map.res) {
      const k = y.z * o + y.x;
      if (e.resKind[k] !== Ee || e.resAmt[k] <= 0 || (h.get(k) ?? 0) >= 2 || !e.open(k)) continue;
      const M = y.x * Z + 128, x = y.z * Z + 128;
      c(M, x) && b(k, M, x, br);
    }
    if (f >= 0) return { t: f, how: m };
  }
  for (let y = 0; y < e.top; y++) e.isAnimal(y) && j[e.kind[y]].animal.mode === "flee" && (d.get(y) ?? 0) < 2 && c(e.x[y], e.z[y]) && b(y, e.x[y], e.z[y], kl);
  return f >= 0 ? { t: f, how: m } : null;
}
function yr(e, t, a) {
  if (e.fails[t] = 0, e.phase[t] = ia, e.tgt[t] = a.t, a.how === kl) {
    e.task[t] = Yt, e.tgtTile[t] = 0, e.phase[t] = 0, e.goNear(t, a.t, !1);
    return;
  }
  e.task[t] = ie, e.tgtTile[t] = a.how === br ? 1 : 0, e.goNear(t, a.t, a.how === br);
}
function vh(e, t) {
  if (e.foodMode[t] === 1 && (e.tick + t) % 30) return;
  e.foodMode[t] = 1;
  const a = e.task[t];
  if (a === Wt) {
    if (e.state[t] === Gt) {
      const o = vr(e, t);
      o && yr(e, t, o);
    }
    return;
  }
  if (a !== ie || e.phase[t] === yo || Ml(e, t)) return;
  const s = vr(e, t);
  s && (e.carry[t] > 0 && e.carryRes[t] !== gs ? Zo(e, t) : yr(e, t, s));
}
function yh(e, t) {
  const a = e.tgt[t];
  if (!e.isBuilding(a) || e.owner[a] !== e.owner[t]) {
    e.task[t] = Wt;
    return;
  }
  if (e.done[a]) {
    if (e.bdef(a).key === "farm" && !kh(e, a, t))
      e.task[t] = ie, e.phase[t] = ia, e.goNear(t, a, !1);
    else if (e.bdef(a).wall || e.bdef(a).estrada) {
      const n = xh(e, t, a);
      n >= 0 ? (e.tgt[t] = n, e.fails[t] = 0, e.goNear(t, n, !1)) : e.task[t] = Wt;
    } else e.task[t] = Wt;
    return;
  }
  if (e.reach(t, a, !1) > 230) {
    e.state[t] === Gt && (++e.fails[t] > 5 ? e.task[t] = Wt : e.goNear(t, a, !1));
    return;
  }
  if (e.state[t] = Gt, e.path[t] = null, e.fails[t] = 0, e.aPagar[a]) {
    const n = e.owner[a], l = e.players[n], c = e.bdef(a).cost;
    if (!l || !e.canAfford(n, c)) {
      const d = Object.keys(c).find((h) => (l?.res[h] ?? 0) < (c[h] ?? 0) * 100) ?? "wood";
      l && e.tick - (e.avisoMuro[n] ?? -1e9) > 300 && (e.avisoMuro[n] = e.tick, oe(e, n, (e.bdef(a).estrada ? "estradaFalta." : "muroFalta.") + d, e.x[a], e.z[a]));
      return;
    }
    e.pay(n, c), e.aPagar[a] = 0;
  }
  const s = (e.tick & 16383) + 1, o = e.tmr[a] !== s;
  e.tmr[a] = s, e.work[a] += e.festaDe(e.owner[a]) === "obra" ? o ? 15 : 9 : o ? 10 : 6;
  const i = e.bdef(a), r = i.time * 100;
  e.hp[a] = Math.max(e.hp[a], Math.floor(i.hp * Math.min(1, e.work[a] / r))), e.work[a] >= r && (e.done[a] = 1, e.hp[a] = i.hp, e.work[a] = 0, e.events.push({ t: "built", e: a }), Wd(e, a), i.wall ? e.muroPronto(a) : i.estrada ? e.estrada[(e.z[a] >> 8) * e.size + (e.x[a] >> 8)] = 1 : i.maravilha ? Bh(e, a) : oe(e, e.owner[a], "built." + i.key, e.x[a], e.z[a]));
}
function xh(e, t, a) {
  let s = -1, o = (30 * Z) ** 2;
  const i = !!e.bdef(a).estrada;
  for (let r = 0; r < e.top; r++) if (e.isBuilding(r) && !e.done[r] && e.owner[r] === e.owner[t] && (i ? e.bdef(r).estrada : e.bdef(r).wall)) {
    const n = e.x[r] - e.x[a], l = e.z[r] - e.z[a], c = n * n + l * l;
    c < o && (o = c, s = r);
  }
  return s;
}
function kh(e, t, a) {
  for (let s = 0; s < e.top; s++) if (s !== a && e.isUnit(s) && e.task[s] === ie && e.tgt[s] === t && !e.tgtTile[s]) return !0;
  return !1;
}
function zl(e, t) {
  let a = e.tgt[t];
  if (a < 0 || !e.alive[a] || a === t || e.kind[a] === St || e.isUnit(a) && e.owner[a] === e.owner[t]) {
    An(e, t);
    return;
  }
  const s = j[e.kind[t]], o = e.kind[t] === pt.villager;
  if (!o && e.owner[t] !== Nt && (e.tick + t) % 5 === 0 && !Pi(e, t) && !(e.isBuilding(a) && e.bdef(a).wall)) {
    const c = mr(e, t, a);
    if (c > Rs) {
      const d = Yr(e, t, s.sight, !1, c);
      d >= 0 && (e.tgt[t] = a = d, e.fails[t] = 0);
    }
  }
  o && (e.amx[t] = e.x[a], e.amz[t] = e.z[a]);
  const i = s.hunt && e.owner[a] === Nt, r = Math.round((i ? s.hunt : s.range) * Z), n = e.reach(t, a, !1), l = !s.proj && !i && e.isUnit(a) && e.muroNoMeio(e.x[t], e.z[t], e.x[a], e.z[a]);
  if (n <= r + 40 && !l) {
    e.fails[t] = 0, e.state[t] === ge && (e.state[t] = Gt, e.path[t] = null, e.field[t] = null), e.cd[t] === 0 && (Mh(e, t, a), e.cd[t] = s.cd);
    return;
  }
  if ((e.phase[t] === 8 || e.phase[t] === 10) && e.owner[t] !== Nt) {
    const c = e.x[t] - e.rallyX[t], d = e.z[t] - e.rallyZ[t];
    if (c * c + d * d > (12 * Z) ** 2) {
      e.ignoreT[t] = a, e.ignoreUntil[t] = e.tick + 100, e.task[t] = Wt, e.tgt[t] = -1, e.phase[t] === 8 && (e.amx[t] = e.rallyX[t], e.amz[t] = e.rallyZ[t]), e.phase[t] = 0, e.goPoint(t, e.amx[t], e.amz[t]);
      return;
    }
  }
  if (e.state[t] === Gt && (e.tick + t) % 4 === 0 || (e.tick + t) % 15 === 0) {
    if (e.overBudget) return;
    if (e.fails[t] > 8) {
      e.fails[t] = 0, e.ignoreT[t] = a, e.ignoreUntil[t] = e.tick + 300, An(e, t);
      return;
    }
    if (e.owner[t] === Nt) {
      const c = e.map.herds[e.herd[t]];
      if (c) {
        const d = c.x * Z - e.x[t], h = c.z * Z - e.z[t];
        if (d * d + h * h > (16 * Z) ** 2) {
          e.task[t] = Wt, e.aggro[t] = 0, e.fast[t] = 0, e.goPoint(t, c.x * Z, c.z * Z);
          return;
        }
      }
    }
    if ((s.proj || i) && n <= r + Z * 2 && e.state[t] === Gt) {
      e.goPoint(t, e.x[a], e.z[a]), e.fails[t]++;
      return;
    }
    if (!e.goNear(t, a, !1) || e.lastPartial) {
      if (!o && e.owner[t] !== Nt && !e.overBudget) {
        if (s.proj) {
          !e.path[t] && !e.field[t] && e.goPoint(t, e.x[a], e.z[a]), e.fails[t]++;
          return;
        }
        if (ml(e, e.owner[t])) {
          const c = Mn(e, t, a);
          if (c >= 0 && c !== a) {
            e.alvo2[t] = a, e.tgt[t] = c, e.fails[t] = 0, e.goNear(t, c, !1);
            return;
          }
        } else xl(e, t, () => Mn(e, t, a));
      }
      e.fails[t] += 3;
    } else e.fails[t]++;
  }
}
function An(e, t) {
  const a = e.alvo2[t];
  if (a >= 0 && (e.alvo2[t] = -1, e.alive[a] && e.kind[a] !== St && a !== t && (e.owner[a] === Nt || e.hostile(e.owner[t], e.owner[a])))) {
    e.tgt[t] = a, e.fails[t] = 0;
    return;
  }
  if (e.kind[t] === pt.villager) {
    let o = -1, i = (3 * Z) ** 2;
    for (let r = 0; r < e.top; r++) if (e.alive[r] && e.kind[r] === St) {
      const n = e.x[r] - e.amx[t], l = e.z[r] - e.amz[t], c = n * n + l * l;
      c < i && (i = c, o = r);
    }
    if (o >= 0) {
      e.task[t] = ie, e.tgt[t] = o, e.tgtTile[t] = 0, e.phase[t] = ia, e.goNear(t, o, !1);
      return;
    }
  }
  const s = e.phase[t];
  if (s === 9 && e.owner[t] !== Nt) {
    e.rallyX[t] >= 0 && (e.amx[t] = e.rallyX[t], e.amz[t] = e.rallyZ[t]), e.task[t] = Hs, e.phase[t] = 0, e.fails[t] = 0, e.tgt[t] = -1, e.goPoint(t, e.amx[t], e.amz[t]);
    return;
  }
  e.task[t] = Wt, e.tgt[t] = -1, e.phase[t] = 0, s === 10 && e.owner[t] !== Nt ? e.goPoint(t, e.amx[t], e.amz[t]) : (e.state[t] = Gt, e.path[t] = null, e.field[t] = null);
}
function Mh(e, t, a) {
  const s = j[e.kind[t]];
  if (s.siege && !e.isBuilding(a)) return;
  let o = e.atkOf(t);
  if (e.isUnit(a)) {
    const r = j[e.kind[a]];
    o -= e.armorOf(a);
    for (const n of s.bonus ?? []) r.cls === n.vs && (o += n.dmg);
  }
  e.beta && e.soldier(t) && (o = Math.floor((o * wd + 50) / 100)), e.isBuilding(a) && e.bdef(a).wall && (o = Math.floor((o * (s.muro ?? 100) + 50) / 100)), o = Math.max(1, o);
  const i = s.proj ?? (s.hunt && e.owner[a] === Nt ? "spear" : void 0);
  if (i) {
    const r = e.x[a] - e.x[t], n = e.z[a] - e.z[t], l = xa(r * r + n * n), c = Math.max(3, Math.round(l / Z));
    e.projectiles.push({ target: a, dmg: o, at: e.tick + c, by: t, k: e.kind[a], o: e.owner[a] }), e.events.push({ t: "proj", x0: e.x[t], z0: e.z[t], x1: e.x[a], z1: e.z[a], ticks: c, kind: i, tk: e.kind[a], gap: e.reach(t, a, !1), te: a });
  } else Al(e, a, o, t);
}
function zh(e) {
  if (!e.projectiles.length) return;
  const t = [];
  for (const a of e.projectiles) {
    if (a.at > e.tick) {
      t.push(a);
      continue;
    }
    e.alive[a.target] && e.kind[a.target] === a.k && e.owner[a.target] === a.o && Al(e, a.target, e.testudo[a.target] ? Math.max(1, Math.ceil(a.dmg / 4)) : a.dmg, a.by);
  }
  e.projectiles = t;
}
function Al(e, t, a, s) {
  e.hp[t] -= a;
  const o = e.owner[t];
  if (o === Nt)
    e.alive[s] && (e.aggro[t] = s + 1);
  else if (e.isUnit(t) && e.alive[s] && !Pi(e, t)) {
    const r = e.task[t];
    e.kind[t] === pt.villager ? e.owner[s] === Nt && r !== Yt && (e.task[t] = Yt, e.tgt[t] = s, e.phase[t] = 0) : j[e.kind[t]].siege || (r === Wt ? yl(e, t, s) : r === Hs ? (e.task[t] = Yt, e.tgt[t] = s, e.phase[t] = 9, e.fails[t] = 0) : r === Yt && e.isUnit(s) && e.tgt[t] !== s && mr(e, t, e.tgt[t]) > mr(e, t, s) && (e.isBuilding(e.tgt[t]) && e.bdef(e.tgt[t]).wall && e.alvo2[t] < 0 && (e.alvo2[t] = e.tgt[t]), e.tgt[t] = s, e.fails[t] = 0));
  }
  const i = e.players[o];
  if (i && e.tick - i.lastAlert > 300 && e.owner[s] !== o && (i.lastAlert = e.tick, oe(e, o, "underAttack", e.x[t], e.z[t])), i && e.isBuilding(t) && e.bdef(t).key === "center") {
    const r = e.bdef(t).hp, n = e.hp[t] + a;
    (n > r / 2 && e.hp[t] <= r / 2 || n > r / 5 && e.hp[t] <= r / 5) && oe(e, o, "centerDanger." + e.owner[s], e.x[t], e.z[t]);
  }
  e.hp[t] <= 0 && Ah(e, t, s);
}
function Ah(e, t, a) {
  if (Gd(e, t, a), e.events.push({ t: "death", x: e.x[t], z: e.z[t], kind: e.kind[t], owner: e.owner[t] }), e.isUnit(t)) {
    const s = j[e.kind[t]].animal;
    s && s.food > 0 && e.spawnCarcass(e.kind[t], e.x[t], e.z[t], s.food);
  } else if (e.isBuilding(t)) {
    const s = e.bdef(t).key, o = e.owner[a];
    if (s === "camp" && o >= 0 && o < e.players.length && (e.players[o].res.food += 2e4, e.players[o].res.wood += 15e3, oe(e, o, "campLoot", e.x[t], e.z[t])), s === "center") {
      const i = e.players[e.owner[t]];
      oe(e, e.owner[t], "centerLost." + e.owner[a]), e.remove(t), i && $l(e, i, e.owner[a]);
      return;
    }
  }
  e.remove(t);
}
function $h(e, t) {
  e.cd[t] > 0 && e.cd[t]--;
  const a = j[e.kind[t]], s = a.animal, o = e.map.herds[e.herd[t]];
  if (e.task[t] === Yt) {
    zl(e, t);
    return;
  }
  if (s.mode === "flee") {
    if (e.fast[t]) {
      (--e.tmr[t] <= 0 || e.state[t] === Gt) && (e.fast[t] = 0, e.tmr[t] = 20);
      return;
    }
    if ((e.tick + t) % 3 === 0) {
      let i = -1;
      if (e.aggro[t] > 0 && e.alive[e.aggro[t] - 1] && (i = e.aggro[t] - 1), i >= 0) {
        let r = e.x[t] - e.x[i], n = e.z[t] - e.z[i];
        const l = xa(r * r + n * n) || 1;
        r = Math.trunc(r * 4 * Z / l), n = Math.trunc(n * 4 * Z / l), e.fast[t] = 1, e.tmr[t] = 18, e.aggro[t] = 0, e.goPoint(t, e.x[t] + r, e.z[t] + n);
        return;
      }
    }
  } else if (s.mode === "fight") {
    if (e.aggro[t] > 0) {
      const i = e.aggro[t] - 1;
      if (e.aggro[t] = 0, e.alive[i] && e.isUnit(i)) {
        e.task[t] = Yt, e.tgt[t] = i, e.fast[t] = 1;
        return;
      }
    }
  } else if ((e.tick + t) % 10 === 0) {
    const i = Th(e, t, a.sight + (e.season === 3 ? 3 : 0));
    if (i >= 0) {
      e.task[t] = Yt, e.tgt[t] = i, e.fast[t] = 1;
      return;
    }
  }
  if (e.fast[t] = 0, e.state[t] === Gt && o) {
    if (e.tmr[t] > 0) {
      e.tmr[t]--;
      return;
    }
    const i = Math.max(1, o.r) * Z, r = e.rng.int(2 * i + 1) - i, n = e.rng.int(2 * i + 1) - i;
    e.goPoint(t, Math.round(o.x * Z) + r, Math.round(o.z * Z) + n), e.tmr[t] = 50 + e.rng.int(90);
  }
}
function Th(e, t, a) {
  let s = -1, o = 1 / 0;
  return e.near(e.x[t], e.z[t], a, (i) => {
    if (!e.isUnit(i) || e.owner[i] === Nt) return;
    const r = e.x[i] - e.x[t], n = e.z[i] - e.z[t], l = r * r + n * n;
    l < o && (o = l, s = i);
  }), s;
}
function Ch(e, t) {
  if (!e.done[t]) return;
  const a = e.owner[t], s = e.players[a];
  if (!s) return;
  const o = e.bdef(t), i = o.key;
  if (e.queue[t].length && Eh(e, t, s), o.tower && Sh(e, t, o.tower), i === "pen" && !ws(e) && e.tick % 10 === 0) {
    const n = e.festaDe(a) === "curral" ? 40 : 20;
    s.res.food += n, ui(e, s.id, 0, n);
  }
  const r = o.cura;
  r && e.tick % r.cd === 0 && e.near(e.x[t], e.z[t], r.r, (n) => {
    e.isUnit(n) && e.owner[n] === a && e.hp[n] < j[e.kind[n]].hp && e.hp[n]++;
  }), o.moedas && e.tick % o.moedas === 0 && (s.res.coins += 100, ui(e, s.id, Ls, 100));
}
function Sh(e, t, a) {
  if (e.cd[t] > 0) {
    e.cd[t]--;
    return;
  }
  if ((e.tick + t) % 3) return;
  const s = e.owner[t];
  let o = -1, i = 1 / 0;
  if (e.near(e.x[t], e.z[t], a.range + 1, (d) => {
    if (!e.isUnit(d) || !e.hostile(s, e.owner[d])) return;
    const h = e.reach(t, d, !1);
    h <= a.range * Z && h < i && (i = h, o = d);
  }), o < 0) return;
  const r = Math.max(1, a.atk - e.armorOf(o)), n = e.x[o] - e.x[t], l = e.z[o] - e.z[t], c = Math.max(3, Math.round(xa(n * n + l * l) / Z));
  e.projectiles.push({ target: o, dmg: r, at: e.tick + c, by: t, k: e.kind[o], o: e.owner[o] }), e.events.push({ t: "proj", x0: e.x[t], z0: e.z[t], x1: e.x[o], z1: e.z[o], ticks: c, kind: "arrow", tk: e.kind[o], gap: e.reach(t, o, !1), te: o, h: 3.2 }), e.cd[t] = a.cd;
}
function Eh(e, t, a) {
  if (a.hunger) return;
  const s = e.queue[t][0];
  if (s >= Be) {
    const x = Aa[s - Be];
    if (++e.work[t] < x.time * 10) return;
    e.work[t] = 0, e.queue[t].shift(), a.tech |= 1 << s - Be, oe(e, a.id, "tech." + x.key, e.x[t], e.z[t]);
    return;
  }
  const o = j[s];
  if (e.work[t] === 0 && e.pop(a.id) + o.pop > e.popCap(a.id)) {
    e.tick % 300 === 0 && oe(e, a.id, e.popCap(a.id) >= e.limiteEra(a.era) ? "popEra" : "popHouses");
    return;
  }
  if (e.work[t]++, e.festaDe(a.id) === "treino" && e.bdef(t).key !== "center" && e.tick % 2 === 0 && e.work[t]++, e.work[t] < o.time * 10) return;
  e.work[t] = 0;
  const i = e.queue[t].shift(), [r, n, l] = e.footprint(t), c = e.size / 2, d = e.rallyX[t] >= 0 ? e.rallyX[t] >> 8 : c, h = e.rallyZ[t] >= 0 ? e.rallyZ[t] >> 8 : c, f = r + l / 2, u = n + l / 2, m = d - f, b = h - u, y = Math.sqrt(m * m + b * b) || 1, k = e.nearestFree(Math.round(f + m / y * (l / 2 + 1)), Math.round(u + b / y * (l / 2 + 1)), a.id);
  if (k < 0) return;
  const M = e.spawnUnit(a.id, j[i].key, k % e.size + 0.5, Math.floor(k / e.size) + 0.5);
  e.events.push({ t: "trained", e: M }), Ud(e, M), e.rallyX[t] >= 0 && e.goPoint(M, e.rallyX[t], e.rallyZ[t]);
}
function Ph(e) {
  if (e.tick === 0 || e.tick % ee !== 0) return;
  const t = e.month;
  if (t % 3 === 0)
    for (const a of e.players) !a.defeated && a.era >= 2 && Ih(e, a.id) && oe(e, a.id, "fair");
  for (const a of e.players) e.festaDe(a.id) && oe(e, a.id, "festa." + t);
  if (t === 8) for (const a of e.players) oe(e, a.id, "winterSoon");
  if (t >= 9) {
    for (const a of e.players) {
      if (a.defeated) continue;
      let s = e.pop(a.id) * (a.era <= 1 ? 1 : a.era <= 3 ? 2 : 3) * 100;
      e.festaDe(a.id) === "inverno" && (s = Math.floor(s / 2)), e.comido[a.id] = (e.comido[a.id] ?? 0) + Math.min(s, a.res.food), a.res.food >= s ? (a.res.food -= s, a.hunger && (a.hunger = !1)) : (a.res.food = 0, a.hunger || oe(e, a.id, "hunger"), a.hunger = !0, Xd(e, a.id));
    }
    if (t === 9) for (const a of e.players) oe(e, a.id, "winter");
  }
  if (t === 0) {
    Yd(e);
    for (const a of e.players)
      a.hunger = !1, oe(e, a.id, "spring");
  }
}
function Ih(e, t) {
  for (let a = 0; a < e.top; a++) if (e.isBuilding(a) && e.owner[a] === t && e.done[a] && e.bdef(a).market) return !0;
  return !1;
}
function qh(e) {
  for (const t of e.players) {
    if (t.defeated || t.era < se || t.fundada < 0 || (e.tick - t.fundada) % (Id * Pd) !== 0) continue;
    const s = e.pop(t.id), o = s * (e.beta ? Dd : qd);
    t.res.coins += o * 100, ui(e, t.id, Ls, o * 100), oe(e, t.id, `censo.${s}.${o}`);
  }
}
function Rh(e) {
  for (const t of e.players) {
    if (!t.aging) continue;
    if (!e.isBuilding(t.agingB) || e.owner[t.agingB] !== t.id) {
      t.aging = 0;
      continue;
    }
    if (--t.aging > 0) continue;
    t.era++, Kd(e, t.id, t.era);
    const a = (s) => {
      const o = j[s].next;
      return o && j[pt[o]].era <= t.era ? pt[o] : s;
    };
    for (let s = 0; s < e.top; s++) if (e.isUnit(s) && e.owner[s] === t.id) {
      const o = a(e.kind[s]);
      if (o === e.kind[s]) continue;
      e.hp[s] = Math.round(e.hp[s] * j[o].hp / j[e.kind[s]].hp), e.kind[s] = o;
    }
    for (let s = 0; s < e.top; s++) e.isBuilding(s) && e.owner[s] === t.id && (e.queue[s] = e.queue[s].map((o) => o < Be ? a(o) : o));
    e.events.push({ t: "age", player: t.id, era: t.era }), t.era === 2 && oe(e, t.id, "metalSeen"), t.era === se && (t.fundada = e.tick, oe(e, t.id, "fundacao"), oe(e, t.id, "prataSeen"));
  }
}
function $l(e, t, a = -1) {
  if (!t.defeated) {
    t.defeated = !0, t.aging = 0, Jd(e, t.id, a), e.marAte[t.id] = 0;
    for (const s of e.players) oe(e, s.id, "defeated." + t.id);
    for (let s = 0; s < e.top; s++) e.alive[s] && e.owner[s] === t.id && e.remove(s);
    Tl(e);
  }
}
function Oh(e) {
  var t;
  for (let a = 0; a < e.players.length; a++) ((t = e.auras)[a] ?? (t[a] = [])).length = 0;
  for (let a = 0; a < e.top; a++) if (e.alive[a] && e.kind[a] < St && j[e.kind[a]].aura) {
    const s = e.auras[e.owner[a]];
    s && s.push(e.x[a], e.z[a]);
  }
}
function Bh(e, t) {
  const a = e.owner[t];
  if (!(a < 0 || a >= e.players.length)) {
    e.marAte[a] = e.tick + il, Xr(e, a, 1);
    for (const s of e.players) oe(e, s.id, "maravilha." + a, e.x[t], e.z[t]);
  }
}
function Dh(e) {
  if (e.outcome !== "playing") return;
  let t = -1;
  for (let a = 0; a < e.players.length; a++) {
    const s = e.marAte[a];
    if (!s) continue;
    let o = -1;
    for (let n = 0; n < e.top; n++) if (e.isBuilding(n) && e.owner[n] === a && e.done[n] && e.bdef(n).maravilha) {
      o = n;
      break;
    }
    if (o < 0 || e.players[a].defeated) {
      e.marAte[a] = 0;
      for (const n of e.players) oe(e, n.id, "maravilhaCaiu." + a);
      continue;
    }
    const i = s - e.tick;
    if (i <= 0) {
      (t < 0 || s < e.marAte[t]) && (t = a);
      continue;
    }
    i <= il / 2 && Xr(e, a, 2);
    const r = Math.round(i / ee);
    if (i % ee < 50 && [8, 6, 4, 2, 1].includes(r)) for (const n of e.players) oe(e, n.id, `maravilhaFalta.${a}.${r}`, e.x[o], e.z[o]);
  }
  t >= 0 && Fh(e, t);
}
function Fh(e, t) {
  if (Xr(e, t, 3), e.times) {
    e.vencedor = e.times[t];
    const a = e.players.findIndex((s) => !s.ai);
    e.outcome = a >= 0 && e.vencedor === e.times[a] ? "victory" : "defeat", e.events.push({ t: "end", result: e.outcome, vencedor: e.vencedor, maravilha: t });
    return;
  }
  e.outcome = e.players[t].ai ? "defeat" : "victory", e.events.push({ t: "end", result: e.outcome, maravilha: t });
}
function Nh(e, t) {
  for (let a = 0; a < e.top; a++) if (e.isBuilding(a) && e.owner[a] === t && e.bdef(a).key === "center") return !0;
  return !1;
}
function wh(e) {
  if (e.outcome === "playing") {
    for (const t of e.players) !t.defeated && !Nh(e, t.id) && $l(e, t);
    Tl(e);
  }
}
function Tl(e) {
  if (e.outcome !== "playing") return;
  if (e.times) {
    Lh(e, e.times);
    return;
  }
  const t = e.players.filter((a) => !a.ai);
  t.length && t.every((a) => a.defeated) ? (e.outcome = "defeat", e.events.push({ t: "end", result: "defeat" })) : e.players.filter((a) => a.ai).every((a) => a.defeated) && e.players.some((a) => a.ai) && (e.outcome = "victory", e.events.push({ t: "end", result: "victory" }));
}
function Lh(e, t) {
  const a = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set();
  if (e.players.forEach((r, n) => {
    r.defeated || a.add(t[n]), r.ai || s.add(t[n]);
  }), !(a.size <= 1 || ![...a].some((r) => s.has(r)))) return;
  e.vencedor = a.size === 1 ? [...a][0] : -1;
  const i = e.players.findIndex((r) => !r.ai);
  e.outcome = i >= 0 && e.vencedor === t[i] ? "victory" : "defeat", e.events.push({ t: "end", result: e.outcome, vencedor: e.vencedor });
}
const jh = [9, 12, 14, 17, 19, 21], $n = [2, 3, 4, 5, 6, 8], _h = [42, 36, 30], Hh = [84, 74, 64], Uh = [124, 110, 96], Gh = [170, 150, 132], Wh = [35, 15, 8], Tn = [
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
], Cn = [
  { warrior: 60, hunter: 40 },
  { axeman: 35, spearman: 30, archer: 35 },
  { swordsman: 30, spearman: 20, slinger: 28, horseman: 22 },
  { hoplite: 45, slinger: 25, eques: 30 },
  { hastatus: 30, triarius: 20, velite: 25, eques: 25 },
  { legionario: 32, auxiliar: 20, sagitario: 25, ala: 23 }
  // M4: o Império (o centurião vem à parte)
], Vh = [0, 15, 17, 18, 19, 20], Kh = [0, 11, 12, 13, 14, 15], Cl = [1, -1, 0, 0, 1, 1, -1, -1], Sl = [0, 0, 1, -1, 1, -1, 1, -1], Xh = [[1, 0], [0, 1], [1, 1], [1, -1]], Yh = {};
function Jh(e) {
  for (const t of e.players) {
    if (!t.ai || t.defeated) continue;
    const a = e.ai[t.id];
    e.tick < a.next || (a.next = e.tick + 10, (Yh[t.id] ?? Zh)(e, t.id, a));
  }
  mu(e);
}
function Zh(e, t, a) {
  const s = e.players[t], o = Math.min(s.era, Hr), i = Tn[e.difficulty] ?? Tn[1], r = a.vez = (a.vez ?? 0) + 1, n = [], l = [], c = [];
  let d = 0;
  for (let E = 0; E < e.top; E++)
    !e.alive[E] || e.owner[E] !== t || (e.isBuilding(E) ? c.push(E) : e.isUnit(E) && (e.kind[E] === pt.villager ? n.push(E) : (l.push(E), d += j[e.kind[E]].pop)));
  const h = c.find((E) => e.bdef(E).key === "center" && e.done[E]);
  if (h === void 0) return;
  const f = (E) => e.done[E] === 1 || n.some((D) => e.task[D] === le && e.tgt[D] === E), u = (E, D = !1) => c.filter((Y) => e.bdef(Y).key === E && (!D || e.done[Y]) && f(Y)), m = n.length + d, b = e.popCap(t), y = c.filter((E) => !e.done[E] && f(E) && !e.bdef(E).wall && !e.bdef(E).estrada), k = e.tick / ee, M = e.beta ? jh : i.vill, x = e.beta ? 0 : _h[e.difficulty], z = e.beta ? 0 : Hh[e.difficulty], A = e.beta ? 0 : Uh[e.difficulty], T = e.beta ? 0 : Gh[e.difficulty], C = s.era >= 5 && !e.temMaravilha(t) && k >= (e.beta ? 0 : T) + Wh[e.difficulty] + (e.beta ? 6 : 0), S = (e.beta ? Kh : Vh)[o], P = Math.max(16, S + 8), q = c.some((E) => e.bdef(E).wall), O = /* @__PURE__ */ new Set();
  for (const E of n) e.task[E] === ps && O.add(E);
  const L = () => n.filter((E) => !O.has(E)), $ = (E, D, Y) => {
    let K = q && S - 2 > D ? Hi(e, t, E, h, L(), D, Math.min(Y, S - 2)) : -1;
    return K < 0 && (K = Hi(e, t, E, h, L(), D, Y)), K < 0 && e.beta && (K = Hi(e, t, E, h, L(), Y, Y + 9)), K >= 0 && O.add(K), K >= 0;
  }, R = (E, D, Y) => {
    if (a.porta !== void 0 && a.porta >= 0) {
      const K = Bn(e, t, E, a.porta, L(), 7);
      if (K >= 0)
        return O.add(K), !0;
    }
    return $(E, D, Y);
  };
  r % 3 === 1 && tu(e, t, a);
  const I = a.alvo !== void 0 && a.alvo >= 0 && (e.players[a.alvo]?.defeated ?? !0);
  if (!a.onda?.length && (e.tick >= (a.planoT ?? 0) || I) && (ru(e, t, a, h, i, S, c.filter((E) => e.done[E] && e.bdef(E).key === "depot" && (e.x[E] - e.x[h] >> 8) ** 2 + (e.z[E] - e.z[h] >> 8) ** 2 > 400)), a.planoT = e.tick + ee, a.porta !== void 0 && a.porta >= 0)) {
    const [E, D] = Os(e.size, a.porta);
    for (const Y of c) e.done[Y] && e.bdef(Y).trains && e.bdef(Y).key !== "center" && e.issue({ type: "rally", player: t, building: Y, x: E, z: D });
  }
  const _ = e.eraBuildingTypes(t) >= 2, N = ["food", "wood", "stone", "metal", "coins"], B = [600, 400, 250, 400, 800], w = s.era >= 2 ? C ? dt[It.coliseu].cost : ta[s.era]?.cost ?? {} : {}, J = (E) => Math.max(B[E], (w[N[E]] ?? 0) + (E === 0 ? 300 : 100)) * 100, it = (E) => Math.max(0, (w[N[E]] ?? 0) * 100 - s.res[N[E]]), Mt = (E = -1) => {
    let D = -1, Y = 0;
    for (let K = 0; K < 5; K++) K !== E && it(K) > Y && (K < 4 || s.era >= se) && (Y = it(K), D = K);
    return D;
  }, zt = e.month, Jt = (zt >= 6 && zt <= 8 ? 3 : zt === 9 ? 2 : zt === 10 ? 1 : 0) * (m + 4) * (s.era <= 1 ? 1 : s.era <= 3 ? 2 : 3) * 100, Lt = !s.aging && (s.era === 0 && n.length >= M[0] || s.era === 1 && n.length >= M[1] - 2 && k >= x - 6 && _ || s.era === 2 && n.length >= M[2] - 2 && k >= z - 6 && _ || s.era === 3 && n.length >= M[3] - 2 && k >= A - 6 && _ || s.era === 4 && n.length >= M[4] - 2 && k >= T - 6 && _ || C);
  n.length < M[o] && !e.queue[h].length && m < b && !s.aging && s.res.food >= Jt + 5e3 && e.issue({ type: "train", player: t, building: h, key: "villager" });
  const ht = y.filter((E) => e.bdef(E).key === "house" || e.bdef(E).key === "aqueduct").length;
  if (b - m <= (e.beta ? 3 : i.casa) && b < e.limiteEra(s.era) && ht < (!e.beta && s.res.wood > 2e4 && e.difficulty > 0 ? 2 : 1) && e.tick >= a.houseCd) {
    const E = s.era >= 4 && u("aqueduct").length < 3 && e.canAfford(t, dt[It.aqueduct].cost);
    $(E ? "aqueduct" : "house", 5, E ? P : s.era >= se ? Math.max(14, S + 4) : 14) && (a.houseCd = e.tick + 100);
  }
  if (r % 30 === 0) for (const E of c) {
    if (e.done[E] || e.bdef(E).wall || n.some((K) => e.task[K] === le && e.tgt[K] === E)) continue;
    let D = -1, Y = 1 / 0;
    for (const K of n) if (!O.has(K) && e.task[K] !== le) {
      const at = e.x[K] - e.x[E] >> 8, ot = e.z[K] - e.z[E] >> 8, Zt = at * at + ot * ot;
      Zt < Y && (Y = Zt, D = K);
    }
    D >= 0 && (e.issue({ type: "work", player: t, ids: [D], target: E }), O.add(D));
  }
  if (n.length >= 6 && !u("depot").length) {
    const E = fu(e, t, h, L());
    E >= 0 && O.add(E);
  }
  if (s.era >= 2 && u("depot").length < 2) {
    const E = kr(e, t, h, L(), (D) => e.resKind[D] === Le);
    E >= 0 && O.add(E);
  } else if (s.era >= se && u("depot").length < 3) {
    const E = kr(e, t, h, L(), (D) => e.resKind[D] === qe);
    E >= 0 && O.add(E);
  }
  const tt = u("military");
  n.length >= (e.beta ? 7 : 9) && !tt.length ? $("military", 7, 16) : !e.beta && tt.length < i.quarteis[o] && !Lt && n.length >= M[o] - 4 && !y.some((E) => e.bdef(E).key === "military") && s.res.wood >= 15e3 && R("military", 7, 16);
  const lt = e.beta || e.difficulty === 0 ? 0 : Math.floor(Math.min(s.res.food, Math.max(s.res.wood, s.res.stone, s.res.metal)) / 2e4), ke = l.filter((E) => j[e.kind[E]].cls === "cavalry").length, Re = !e.beta && u("stable", !0).length && ke < 2 ? 4 : 0, Vt = e.beta ? $n[o] + (e.difficulty === 2 ? 1 : 0) : Math.min(i.tropa[o] + (s.era ? Math.floor(k / i.cresce) : 0) + lt + Re, e.limiteEra(s.era) - M[o]), yt = { food: Math.ceil(Jt / 100) };
  s.era >= 2 && (yt.stone = (u("forge").length ? 0 : 60) + (u("market").length ? 0 : 40) + (u("tower").length ? 0 : 120), yt.metal = (!e.hasTech(t, "bronze") && u("forge", !0).length ? 60 : 0) + (u("stable", !0).length ? 35 : 0)), s.era >= se && (yt.stone = (yt.stone ?? 0) + (u("temple").length ? 0 : 150) + (u("mint").length ? 0 : 120), yt.metal = (yt.metal ?? 0) + (u("mint").length ? 0 : 80)), s.era >= 4 && (yt.stone = (yt.stone ?? 0) + (u("basilica").length ? 0 : 200), yt.coins = u("basilica").length ? 0 : 100), s.era >= 5 && !u("termas").length && (yt.stone = (yt.stone ?? 0) + 250, yt.coins = (yt.coins ?? 0) + 80);
  const F = (E, D) => os.every((Y) => s.res[Y] >= ((E[Y] ?? 0) + (D[Y] ?? 0)) * 100), H = e.beta ? $n[o] : Math.max(3, Math.floor(i.tropa[o] / 2));
  if (!(Lt && (s.era < 2 || d >= H))) {
    let E = Math.min(Vt - d, b - m);
    const D = c.filter((ot) => e.done[ot] && !e.queue[ot].length && ["military", "stable", "workshop"].includes(e.bdef(ot).key)), Y = new Array(j.length).fill(0);
    for (const ot of l) Y[e.kind[ot]]++;
    const K = (ot, Zt) => F(ot, e.bdef(Zt).key === "military" ? yt : { food: yt.food, stone: yt.stone, metal: !e.hasTech(t, "bronze") && u("forge", !0).length ? 60 : 0, coins: yt.coins }), at = D.find((ot) => e.bdef(ot).key === "military");
    for (o >= 5 && at !== void 0 && E > 0 && d >= 12 && e.quantos(t, pt.centuriao) < (e.difficulty > 0 ? 2 : 1) && K(j[pt.centuriao].cost, at) && (e.issue({ type: "train", player: t, building: at, key: "centuriao" }), D.splice(D.indexOf(at), 1), E--); E > 0 && D.length; ) {
      const ot = eu(e, a, D, o, Y, i, E, K);
      if (!ot) break;
      e.issue({ type: "train", player: t, building: ot.b, key: ot.k }), D.splice(D.indexOf(ot.b), 1), E -= j[pt[ot.k]].pop, Y[pt[ot.k]]++;
    }
  }
  if (s.era >= 2) {
    const E = u("forge", !0)[0], D = u("market", !0)[0];
    E !== void 0 && !e.queue[E].length && (e.hasTech(t, "bronze") ? !e.hasTech(t, "iron") && s.res.metal > 3e4 && e.issue({ type: "research", player: t, building: E, key: "iron" }) : e.issue({ type: "research", player: t, building: E, key: "bronze" })), D !== void 0 && !e.queue[D].length && !e.hasTech(t, "wheel") && s.res.metal > 15e3 && e.issue({ type: "research", player: t, building: D, key: "wheel" });
    const Y = u("basilica", !0)[0] ?? D;
    if (Y !== void 0 && r % 3 === 1) {
      let K = s.res.wood > (e.feiraDe(t) ? 5e4 : 9e4) ? "wood" : null, at = 0;
      if (!K) for (let re = 0; re < 5; re++) {
        const Ht = s.res[N[re]] - J(re) - 1e4;
        Ht > at && (re < 4 || s.era >= se) && (at = Ht, K = N[re]);
      }
      const ot = K ? Mt(N.indexOf(K)) : -1, Zt = ot >= 0 ? N[ot] : K !== "wood" ? null : s.res.stone < 2e4 ? "stone" : s.res.metal < 25e3 ? "metal" : s.era >= se && s.res.coins < 6e4 ? "coins" : s.res.food < 3e4 ? "food" : null;
      K && Zt && Zt !== K && e.issue({ type: "trade", player: t, building: Y, give: K, get: Zt });
    }
  }
  const W = (E) => e.canAfford(t, { ...ta[E].cost, food: (ta[E].cost.food ?? 0) + Math.ceil(Jt / 100) });
  if (s.era === 0 && !s.aging && n.length >= (e.beta ? 8 : 10) && e.eraBuildingTypes(t) >= 2 && W(0) && e.issue({ type: "ageup", player: t, building: h }), s.era === 1 && !s.aging && n.length >= (e.beta ? 11 : 18) && k >= x && e.eraBuildingTypes(t) >= 2 && W(1) && e.issue({ type: "ageup", player: t, building: h }), s.era === 2 && !s.aging && n.length >= (e.beta ? 13 : 26) && k >= z && _ && W(2) && e.issue({ type: "ageup", player: t, building: h }), s.era === 3 && !s.aging && n.length >= (e.beta ? 15 : 30) && k >= A && _ && W(3) && e.issue({ type: "ageup", player: t, building: h }), s.era === 4 && !s.aging && n.length >= (e.beta ? 17 : 34) && k >= T && _ && W(4) && e.issue({ type: "ageup", player: t, building: h }), s.era >= 1 && !y.length && !(u("farm").length < Math.min(s.era >= 2 ? 14 : 10, Math.floor(n.length * 2 / 5)) && ($("farm", 6, 15) || !e.beta && $("farm", 15, Math.max(20, S + 5)))))
    if (!u("pen").length) $("pen", 7, 16);
    else if (!u("sanctuary").length && k > 30) R("sanctuary", 6, 14);
    else if (s.era >= se && !u("temple").length) R("temple", 6, P);
    else if (s.era >= se && !u("mint").length) $("mint", 6, P);
    else if (s.era >= 4 && !u("aqueduct").length) $("aqueduct", 7, P);
    else if (s.era >= 4 && !u("basilica").length) $("basilica", 7, P);
    else if (s.era >= 5 && !u("termas").length) R("termas", 6, P);
    else if (C && e.canAfford(t, dt[It.coliseu].cost)) {
      const Y = hu(e, t, "coliseu", h, L(), 7, Math.max(22, S + 4));
      Y >= 0 && O.add(Y);
    } else s.era >= 2 && (u("stable").length ? u("forge").length ? !u("market").length && (k > 50 || s.res.wood > 6e4) ? $("market", 7, 16) : !u("workshop").length && i.maquinas[o] > 0 && (k > (e.difficulty === 2 ? 40 : 48) || s.res.wood > 5e4) && $("workshop", 7, 16) : $("forge", 6, 14) : $("stable", 7, 16));
  if (s.era >= 2 && !Lt && a.porta !== void 0 && a.porta >= 0 && u("tower").length < i.torres[o] && !y.some((E) => e.bdef(E).key === "tower") && F(dt[It.tower].cost, { stone: (yt.stone ?? 0) - (u("tower").length ? 0 : 120) })) {
    const E = Bn(e, t, "tower", a.porta, L(), 7);
    E >= 0 && O.add(E);
  }
  const U = e.muroDaEra(s.era);
  if (U && s.era >= i.muroEra && n.length >= (e.beta ? 7 : 12) && tt.length && e.tick >= (a.muroT ?? 0)) {
    a.muroT = e.tick + i.muroCada;
    const E = dt[It[U]].cost, D = E.wood ? "wood" : "stone", Y = (E[D] ?? 1) * 100, K = ((Lt && !q ? ta[s.era]?.cost[D] ?? 0 : 0) + (yt[D] ?? 0) + (D === "wood" ? 80 : 40)) * 100, at = Math.min(60, Math.floor((s.res[D] - K) / Y));
    if (at >= 1) {
      const ot = (Me) => {
        const Pe = e.bAt[Me] - 1;
        return Pe >= 0 && e.bdef(Pe).wall === !0 && e.owner[Pe] === t;
      }, Zt = (a.muro ?? []).filter((Me) => ot(Me) || !e.blocked[Me] && !e.bAt[Me]), re = Zt.filter((Me) => !ot(Me) && fi(e, t, Me)).slice(0, at), Ht = s.res[D] - K > Y * 60 ? dt[It[U]].hp : 0, je = re.concat(at - re.length >= 4 ? cu(e, t, h, S, at - re.length, Ht, new Set(re)) : []);
      if (a.muro = [...new Set(Zt.concat(je))].slice(-400), je.length) {
        const Me = n.filter((ae) => e.task[ae] === le && e.isBuilding(e.tgt[ae]) && e.bdef(e.tgt[ae]).wall), Pe = Me.length >= i.construtores ? as(e, Me, je[0], 1) : as(e, L().filter((ae) => e.task[ae] !== le), je[0], i.construtores - Me.length);
        if (Pe.length) {
          e.issue({ type: "wall", player: t, ids: Pe, tiles: je });
          for (const ae of Pe) O.add(ae);
        }
      }
    }
  }
  if (s.era >= 4 && !Lt && r % 50 === 25 && a.estradas?.length && s.res.stone >= ((yt.stone ?? 0) + 300) * 100) {
    const E = a.estradas.filter((D) => fi(e, t, D)).slice(0, 60);
    if (E.length >= 3) {
      const [D] = as(e, L().filter((Y) => e.task[Y] !== le), E[0], 1);
      D !== void 0 && (e.issue({ type: "road", player: t, ids: [D], tiles: E }), O.add(D));
    }
  }
  if (r % 6 === 3) {
    const E = c.filter((D) => !e.done[D] && e.bdef(D).wall);
    if (E.length && e.canAfford(t, e.bdef(E[0]).cost) && n.filter((Y) => e.task[Y] === le && e.isBuilding(e.tgt[Y]) && e.bdef(e.tgt[Y]).wall).length < i.construtores) {
      const Y = E[0], K = (e.z[Y] >> 8) * e.size + (e.x[Y] >> 8), [at] = as(e, L().filter((ot) => e.task[ot] !== le), K, 1);
      at !== void 0 && (e.issue({ type: "work", player: t, ids: [at], target: Y }), O.add(at));
    }
  }
  const X = n.filter((E) => e.task[E] === Wt && e.state[E] === Gt && !O.has(E));
  if (X.length) {
    const E = [0, 0, 0, 0, 0];
    for (const Y of n) if (e.task[Y] === ie) {
      const K = e.tgt[Y], at = e.tgtTile[Y] ? e.map.tree[K] ? io : e.resKind[K] === na ? mi : e.resKind[K] === Le ? pi : e.resKind[K] === qe ? Ls : gs : gs;
      E[at === Ls ? 4 : at === pi ? 3 : at === mi ? 2 : at === io ? 1 : 0]++;
    }
    const D = s.era === 0 ? Lt ? [0.8, 0.15, 0.05, 0, 0] : [0.62, 0.3, 0.08, 0, 0] : s.era === 1 ? Lt ? [0.55, 0.25, 0.2, 0, 0] : [0.5, 0.35, 0.15, 0, 0] : s.era === 2 ? [0.42, 0.25, 0.13, 0.2, 0] : s.era === 3 ? [0.4, 0.2, 0.15, 0.13, 0.12] : [0.4, 0.15, 0.18, 0.12, 0.15];
    if (e.beta && s.era < ta.length) {
      const Y = ta[s.era].cost, K = ["food", "wood", "stone", "metal", "coins"].map((ot) => Math.max(0, (Y[ot] ?? 0) * 100 - s.res[ot]));
      s.era < se && (K[4] = 0);
      const at = K[0] + K[1] + K[2] + K[3] + K[4];
      if (at > 0) for (let ot = 0; ot < 5; ot++) D[ot] = (D[ot] + K[ot] / at) / 2;
    }
    s.res.wood > J(1) && (D[0] += D[1] - 0.1, D[1] = 0.1), s.res.stone > J(2) && (D[0] += D[2], D[2] = 0), s.res.metal > J(3) && (D[0] += D[3], D[3] = 0), s.res.coins > J(4) && (D[0] += D[4], D[4] = 0);
    for (const Y of X) {
      const K = E[0] + E[1] + E[2] + E[3] + E[4] + 1, at = (ot) => D[ot] - E[ot] / K;
      for (const ot of [0, 1, 2, 3, 4].sort((Zt, re) => at(re) - at(Zt) || Zt - re)) if (Ui(e, t, Y, ot, h)) {
        E[ot]++;
        break;
      }
    }
  }
  if (s.res.wood > J(1) && (e.tick + t * 7) % 200 === 0) {
    const E = n.find((D) => e.task[D] === ie && e.tgtTile[D] && e.map.tree[e.tgt[D]] > 0 && !O.has(D));
    E !== void 0 && e.carry[E] === 0 && Ui(e, t, E, 0, h);
  }
  if (s.era >= 2 && (e.tick + t * 7) % 200 === 100) {
    const E = (K) => {
      const at = e.tgt[K];
      return e.tgtTile[K] ? e.map.tree[at] ? 1 : e.resKind[at] === na ? 2 : e.resKind[at] === Le ? 3 : e.resKind[at] === qe ? 4 : -1 : -1;
    }, D = Mt(), Y = D < 0 ? void 0 : n.find((K) => {
      const at = E(K);
      return e.task[K] === ie && !O.has(K) && e.carry[K] === 0 && at > 0 && at !== D && s.res[N[at]] > J(at);
    });
    Y !== void 0 && Ui(e, t, Y, D, h);
  }
  if (r % 15 === 7) {
    const E = c.find((D) => !e.done[D] && e.bdef(D).maravilha);
    if (E !== void 0) {
      const D = n.filter((ot) => e.task[ot] === le && e.tgt[ot] === E).length, Y = [4, 6, 8][e.difficulty] ?? 6, K = (e.z[E] >> 8) * e.size + (e.x[E] >> 8), at = as(e, L().filter((ot) => e.task[ot] !== le), K, Y - D);
      if (at.length) {
        e.issue({ type: "work", player: t, ids: at, target: E });
        for (const ot of at) O.add(ot);
      }
    }
  }
  r % 2 === 1 && uu(e, t, l);
  const ut = Il(e, t);
  ut >= 0 && (a.alvo = e.owner[ut], a.onda?.length || (a.attackAt = Math.min(a.attackAt || e.tick, e.tick)));
  let vt = !1;
  if (r % 3 === 0) {
    const E = c.filter((Y) => e.done[Y] && (e.bdef(Y).key === "depot" || e.bdef(Y).key === "tower" || e.bdef(Y).key === "mint") && (e.x[Y] - e.x[h] >> 8) ** 2 + (e.z[Y] - e.z[h] >> 8) ** 2 > 196), D = au(e, t, h, Math.max(18, S + 5), E);
    if (D.alvo >= 0) {
      vt = !0, D.dono >= 0 && D.dono < e.players.length && (a.vinganca = D.dono);
      const Y = new Set(a.onda ?? []);
      let K = l.filter((at) => !Y.has(at) && !j[e.kind[at]].siege);
      a.onda?.length && (D.forca * 10 > xr(e, K) * 12 || e.hp[h] * 2 < dt[It.center].hp) && (K = K.concat(a.onda.filter((at) => e.alive[at] && e.owner[at] === t && !j[e.kind[at]].siege)), a.onda = [], a.attackAt = Math.max(a.attackAt, e.tick + Math.floor(i.entre * ee / 2))), K = K.filter((at) => e.task[at] !== Yt), K.length && e.issue({ type: "attack", player: t, ids: K, target: D.alvo });
    }
  }
  if (a.attackAt || (a.attackAt = i.ataque1 * ee), r % 2 === 0 && su(e, t, a, i, l, ut >= 0 ? 4 : e.beta ? Math.max(3, Math.min(i.grupoMin, Vt - 1)) : i.grupoMin), r % 5 === 2 && !vt && a.porta !== void 0 && a.porta >= 0) {
    const [E, D] = Os(e.size, a.porta), Y = new Set(a.onda ?? []), K = /* @__PURE__ */ new Set(), at = l.filter((Ht) => !Y.has(Ht) && e.task[Ht] === Wt && e.state[Ht] === Gt && !j[e.kind[Ht]].siege), ot = e.difficulty > 0 && s.era >= 2 ? c.filter((Ht) => e.done[Ht] && e.bdef(Ht).key === "depot" && (e.x[Ht] - e.x[h] >> 8) ** 2 + (e.z[Ht] - e.z[h] >> 8) ** 2 > 400) : [], Zt = e.difficulty === 2 ? 3 : 2;
    for (const Ht of ot) {
      const je = (ae) => (e.x[ae] - e.x[Ht]) ** 2 + (e.z[ae] - e.z[Ht]) ** 2 < (7 * Z) ** 2;
      for (const ae of l) !Y.has(ae) && je(ae) && K.size < Zt * (ot.indexOf(Ht) + 1) && K.add(ae);
      const Me = Zt * (ot.indexOf(Ht) + 1) - K.size;
      if (Me <= 0 || d < 12) continue;
      const Pe = du(e, at.filter((ae) => !K.has(ae)), e.x[Ht], e.z[Ht], Me);
      for (const ae of Pe) K.add(ae);
      Pe.length && e.issue({ type: "amove", player: t, ids: Pe, x: e.x[Ht] + 2 * Z, z: e.z[Ht] + 2 * Z });
    }
    const re = at.filter((Ht) => !K.has(Ht) && (e.x[Ht] - E) ** 2 + (e.z[Ht] - D) ** 2 > (7 * Z) ** 2);
    re.length && e.issue({ type: "amove", player: t, ids: re, x: E, z: D });
  }
}
function El(e) {
  const t = j[e], a = t.cost;
  let s = (a.food ?? 0) + (a.wood ?? 0) + (a.stone ?? 0) + Math.floor((a.metal ?? 0) * 3 / 2) + (a.coins ?? 0) * 2;
  return s || (s = t.hp + t.atk * 8), t.siege ? Math.floor(s / 3) : s;
}
function xr(e, t) {
  let a = 0;
  for (const s of t) a += Math.floor(El(e.kind[s]) * e.hp[s] / j[e.kind[s]].hp);
  return a;
}
const Sn = (e, t) => (j[e].bonus ?? []).some((a) => a.vs === t), Qh = (e, t) => (Sn(e, j[t].cls) ? 1 : 0) - (Sn(t, j[e].cls) ? 1 : 0);
function tu(e, t, a) {
  const s = e.vis[t], o = e.size, i = new Array(j.length).fill(0);
  for (let n = 0; n < e.top; n++) {
    if (!e.isUnit(n)) continue;
    const l = e.owner[n];
    if (l < 0 || !e.hostile(t, l)) continue;
    const c = j[e.kind[n]];
    c.cls === "villager" || c.cls === "animal" || s[(e.z[n] >> 8) * o + (e.x[n] >> 8)] && (i[e.kind[n]] += l === Se ? 5 : 10);
  }
  const r = a.intel ?? [];
  a.intel = i.map((n, l) => Math.max(n, Math.floor((r[l] ?? 0) * 99 / 100)));
}
function eu(e, t, a, s, o, i, r, n) {
  const l = [];
  for (const A of a) for (const T of Ur(e.bdef(A), s)) T !== "dog" && !j[pt[T]].max && n(j[pt[T]].cost, A) && l.push({ b: A, k: T });
  if (!l.length) return null;
  const c = (A) => j[pt[A.k]].pop <= r;
  let d = 0, h = 0;
  for (let A = 0; A < o.length; A++) j[A].cls === "siege" ? d += o[A] : h += o[A];
  const f = l.filter((A) => e.bdef(A.b).key === "workshop");
  if (f.length && d < i.maquinas[s] && h >= 6) {
    const A = (C) => o[pt[C]], T = A("ram") === 0 ? ["ram", "ballista"] : A("scorpio") <= A("ballista") ? ["scorpio", "ballista", "ram"] : ["ballista", "ram"];
    for (const C of T) {
      const S = f.find((P) => P.k === C);
      if (S) return c(S) ? S : null;
    }
  }
  const u = l.filter((A) => j[pt[A.k]].cls !== "siege");
  if (!u.length) return null;
  if (e.rng.int(100) >= i.contra) {
    const A = u.filter(c);
    return A.length ? A[e.rng.int(A.length)] : null;
  }
  const m = Cn[Math.min(s, Cn.length - 1)], b = t.intel ?? [];
  let y = 0;
  for (const A of b) y += A;
  const k = {};
  let M = 0;
  for (const A of Object.keys(m)) {
    let T = m[A];
    if (y > 0) {
      let C = 0;
      for (let S = 0; S < b.length; S++) b[S] && (C += b[S] * Qh(pt[A], S));
      T = Math.max(Math.floor(T * 15 / 100), T + Math.floor(T * 12 * C / y / 10));
    }
    k[A] = T, M += T;
  }
  let x = null, z = -1 / 0;
  for (const A of u) {
    const T = (k[A.k] ?? 5) / Math.max(1, M) - o[pt[A.k]] / Math.max(1, h);
    T > z && (z = T, x = A);
  }
  return x && c(x) ? x : null;
}
function au(e, t, a, s, o) {
  let i = -1, r = 1 / 0, n = 0, l = -1;
  const c = (s * Z) ** 2, d = (10 * Z) ** 2;
  for (let h = 0; h < e.top; h++) {
    if (!e.isUnit(h)) continue;
    const f = e.owner[h];
    if (f < 0 || !e.hostile(t, f) || j[e.kind[h]].cls === "animal") continue;
    const u = e.x[h] - e.x[a], m = e.z[h] - e.z[a];
    let b = u * u + m * m;
    if (b >= c) {
      let y = !1;
      for (const k of o) {
        const M = e.x[h] - e.x[k], x = e.z[h] - e.z[k], z = M * M + x * x;
        if (z < d) {
          y = !0, b = c + z;
          break;
        }
      }
      if (!y) continue;
    }
    n += El(e.kind[h]), b < r && (r = b, i = h, l = f);
  }
  return { alvo: i, forca: n, dono: l };
}
function su(e, t, a, s, o, i) {
  const r = e.size, n = (a.onda ?? []).filter((x) => e.alive[x] && e.owner[x] === t && e.isUnit(x)), l = Il(e, t), c = l >= 0 && e.owner[l] === a.alvo ? l : a.alvo !== void 0 && a.alvo >= 0 ? Pl(e, a.alvo) : -1;
  if (n.length) {
    if (l >= 0 && c === l && (a.vez ?? 0) % 6 === 3) {
      const S = n.filter((P) => (e.x[P] - e.x[l]) ** 2 + (e.z[P] - e.z[l]) ** 2 < (12 * Z) ** 2 && (j[e.kind[P]].siege || e.task[P] !== Yt));
      S.length && e.issue({ type: "attack", player: t, ids: S, target: l });
    }
    a.onda = n;
    const x = xr(e, n);
    if (c < 0 || x * 100 < s.recua * (a.forca0 ?? x)) {
      ou(e, t, a, n), a.attackAt = Math.max(a.attackAt, e.tick + Math.floor(s.entre * ee * (c < 0 ? 1 : 2) / 2));
      return;
    }
    const z = a.rota ?? [], A = a.wp ?? 0, [T, C] = A < z.length ? Os(r, z[A]) : [e.x[c], e.z[c]];
    if (A < z.length) {
      let S = 0;
      for (const P of n) (e.x[P] - T) ** 2 + (e.z[P] - C) ** 2 < (7 * Z) ** 2 && S++;
      if (S * 10 >= n.length * 7 || e.tick - (a.wpT ?? 0) > 450) {
        a.wp = A + 1, a.wpT = e.tick;
        const [P, q] = a.wp < z.length ? Os(r, z[a.wp]) : [e.x[c], e.z[c]];
        e.issue({ type: "amove", player: t, ids: n, x: P, z: q });
        return;
      }
    }
    if ((a.vez ?? 0) % 6 === 0) {
      const S = n.filter((P) => e.task[P] === Wt && e.state[P] === Gt);
      S.length && e.issue({ type: "amove", player: t, ids: S, x: T, z: C });
    }
    return;
  }
  if (a.onda = [], e.tick < a.attackAt || c < 0 || a.porta === void 0 || a.porta < 0) return;
  let d = 0;
  for (const x of o) d += j[e.kind[x]].pop;
  if (d < i) return;
  const h = Math.min(s.grupoMax, d - Math.floor(d * s.fica / 100)), f = (x) => j[e.kind[x]].proj && !j[e.kind[x]].siege ? 1 : 0, u = [...o].sort((x, z) => f(x) - f(z) || x - z), m = [];
  let b = 0;
  for (const x of u) {
    if (b >= h) break;
    m.push(x), b += j[e.kind[x]].pop;
  }
  if (b < i) return;
  a.onda = m, a.wp = 0, a.wpT = e.tick, a.forca0 = xr(e, m), a.ataques = (a.ataques ?? 0) + 1;
  const y = a.rota ?? [], [k, M] = y.length ? Os(r, y[0]) : [e.x[c], e.z[c]];
  e.issue({ type: "amove", player: t, ids: m, x: k, z: M }), a.attackAt = e.tick + s.entre * ee;
}
function ou(e, t, a, s) {
  if (s.length && a.porta !== void 0 && a.porta >= 0) {
    const [o, i] = Os(e.size, a.porta);
    e.issue({ type: "move", player: t, ids: s, x: o, z: i });
  }
  a.onda = [];
}
const Os = (e, t) => [t % e * Z + 128, Math.floor(t / e) * Z + 128];
function Pl(e, t) {
  for (let a = 0; a < e.top; a++) if (e.isBuilding(a) && e.owner[a] === t && e.bdef(a).key === "center") return a;
  return -1;
}
let En = 0, ba = new Int32Array(0), eo = new Int32Array(0), To = new Int32Array(0);
function iu(e, t) {
  const a = e.size, s = a * a, o = e.blocked;
  En !== s && (En = s, ba = new Int32Array(s), eo = new Int32Array(s), To = new Int32Array(s)), ba.fill(-1);
  const [i, r, n] = e.footprint(t);
  let l = 0, c = 0;
  for (let d = r - 1; d <= r + n; d++) for (let h = i - 1; h <= i + n; h++) {
    if (h < 0 || d < 0 || h >= a || d >= a) continue;
    const f = d * a + h;
    o[f] || ba[f] >= 0 || (ba[f] = 0, eo[f] = -1, To[c++] = f);
  }
  for (; l < c; ) {
    const d = To[l++], h = d % a, f = (d - h) / a;
    for (let u = 0; u < 8; u++) {
      const m = h + Cl[u], b = f + Sl[u];
      if (m < 0 || b < 0 || m >= a || b >= a) continue;
      const y = b * a + m;
      o[y] || ba[y] >= 0 || u >= 4 && (o[f * a + m] || o[b * a + h]) || (ba[y] = ba[d] + 1, eo[y] = d, To[c++] = y);
    }
  }
}
function Pn(e, t) {
  const a = e.size, [s, o, i] = e.footprint(t);
  let r = -1, n = 1 / 0;
  for (let l = o - 1; l <= o + i; l++) for (let c = s - 1; c <= s + i; c++) {
    if (c < 0 || l < 0 || c >= a || l >= a) continue;
    const d = l * a + c, h = ba[d];
    h >= 0 && h < n && (n = h, r = d);
  }
  return r;
}
function ru(e, t, a, s, o, i, r) {
  iu(e, s);
  const n = e.players.length;
  let l = -1, c = -1, d = 1 / 0;
  for (const m of e.players) {
    if (m.id === t || m.defeated || !e.hostile(t, m.id)) continue;
    const b = Pl(e, m.id);
    if (b < 0) continue;
    const y = Pn(e, b);
    if (y < 0) continue;
    const k = ba[y] * (m.ai ? 100 : o.humano) * (a.vinganca === m.id ? 75 : 100) * (100 + 2 * ((m.id - t + n) % n));
    k < d && (d = k, l = m.id, c = y);
  }
  if (a.alvo = l, c < 0) {
    a.rota = [], a.porta === void 0 && (a.porta = -1);
    return;
  }
  const h = [];
  for (let m = c; m >= 0; m = eo[m]) h.push(m);
  h.reverse();
  const f = Math.min(h.length - 1, Math.max(6, i ? i - 4 : 10));
  if (a.porta = h[f], e.players[t].era >= 4) {
    const m = h.slice(0, f + 1);
    for (const b of r) {
      const y = Pn(e, b);
      if (y < 0) continue;
      const k = [];
      for (let M = y; M >= 0 && k.length < 60; M = eo[M]) k.push(M);
      m.push(...k.reverse());
    }
    a.estradas = m.slice(0, 120);
  }
  const u = [];
  for (let m = f + 12; m < h.length - 1; m += 12) u.push(h[m]);
  u.push(h[h.length - 1]), a.rota = u;
}
let In = 0, qn = 0, Vs = new Int32Array(0), Co = new Int32Array(0), So = new Int32Array(0);
function nu(e, t, a, s) {
  const o = e.size, i = o * o;
  In !== i && (In = i, Vs = new Int32Array(i), Co = new Int32Array(i), So = new Int32Array(i), qn = 0);
  const r = ++qn, [n, l, c] = e.footprint(t), d = e.x[t] >> 8, h = e.z[t] >> 8, f = a * a;
  let u = 0, m = 0;
  for (let b = l - 1; b <= l + c; b++) for (let y = n - 1; y <= n + c; y++) {
    if (y < 0 || b < 0 || y >= o || b >= o) continue;
    const k = b * o + y;
    Vs[k] === r || !s(k) || (Vs[k] = r, Co[k] = -1, So[m++] = k);
  }
  for (; u < m; ) {
    const b = So[u++], y = b % o, k = (b - y) / o;
    if ((y - d) ** 2 + (k - h) ** 2 >= f) {
      const M = [];
      for (let x = b; x >= 0; x = Co[x]) M.push(x);
      return M.reverse();
    }
    for (let M = 0; M < 8; M++) {
      const x = y + Cl[M], z = k + Sl[M];
      if (x < 0 || z < 0 || x >= o || z >= o) continue;
      const A = z * o + x;
      Vs[A] === r || !s(A) || M >= 4 && (!s(k * o + x) || !s(z * o + y)) || (Vs[A] = r, Co[A] = b, So[m++] = A);
    }
  }
  return null;
}
const fi = (e, t, a) => {
  const s = e.map.terrain[a];
  return !e.blocked[a] && !e.bAt[a] && !Ns(s) && s !== ja && e.explored[t][a] === 1;
}, Rn = (e, t) => t >= 0 ? e >= 0 ? t / (e + t || 1) : 1 - e / (t - e) : e < 0 ? 2 - t / (-e - t) : 3 + e / (e - t);
function lu(e, t, a, s, o, i, r) {
  const n = e.size, l = (2 * o - 1) ** 2, c = (2 * o + 1) ** 2, d = [];
  let h = r[r.length - 1];
  for (const u of r) {
    const m = u % n, b = (u - m) / n;
    if (4 * ((m - a) ** 2 + (b - s) ** 2) >= l) {
      h = u;
      break;
    }
  }
  const f = Rn(h % n - a, Math.floor(h / n) - s);
  for (let u = -o - 1; u <= o + 1; u++) for (let m = -o - 1; m <= o + 1; m++) {
    const b = 4 * (m * m + u * u);
    if (b < l || b >= c) continue;
    const y = a + m, k = s + u;
    if (y < 1 || k < 1 || y >= n - 1 || k >= n - 1) continue;
    const M = k * n + y;
    if (!i(M) || !fi(e, t, M)) continue;
    let x = Rn(m, u) - f;
    x < 0 && (x += 4), d.push({ k: M, a: x > 2 ? 4 - x : x });
  }
  return d.sort((u, m) => u.a - m.a || u.k - m.k).map((u) => u.k);
}
function On(e, t, a, s, o, i, r, n) {
  const l = e.size, c = (i - 2) ** 2, d = (i + 3) ** 2;
  let h = null, f = 1 / 0;
  for (let u = 0; u < a.length; u++) {
    const m = a[u], b = m % l, y = (m - b) / l, k = (b - s) ** 2 + (y - o) ** 2;
    if (!(k < c || k > d))
      for (const [M, x] of Xh) {
        const z = [m];
        let A = !0;
        for (const C of [1, -1]) {
          let S = 1;
          for (; S <= r; S++) {
            const P = b + M * S * C, q = y + x * S * C;
            if (P < 1 || q < 1 || P >= l - 1 || q >= l - 1) {
              A = !1;
              break;
            }
            const O = q * l + P;
            if (!n(O)) break;
            z.push(O);
          }
          if (S > r && (A = !1), !A) break;
        }
        if (!A || !z.every((C) => fi(e, t, C))) continue;
        const T = z.length * 4 + (M && x ? 1 : 0) + Math.abs(Math.sqrt(k) - i);
        T < f && (f = T, h = z);
      }
  }
  return h ? h.sort((u, m) => u - m) : null;
}
function cu(e, t, a, s, o, i = 0, r = /* @__PURE__ */ new Set()) {
  const n = e.x[a] >> 8, l = e.z[a] >> 8, c = [], d = new Set(r), h = (m) => {
    const b = e.bAt[m] - 1;
    return b >= 0 && e.bdef(b).wall === !0 && e.bdef(b).hp >= i && (e.owner[b] === t || e.aliado(t, e.owner[b]));
  }, f = (m) => !e.blocked[m] && !d.has(m) && !h(m);
  let u = !1;
  for (let m = 0; m < 16 && c.length < o; m++) {
    const b = nu(e, a, s + 6, f);
    if (!b) break;
    let y = On(e, t, b, n, l, s, 12, f);
    if (!y && !u && (u = !0, y = lu(e, t, n, l, s, f, b)), y?.length || (y = On(e, t, b, n, l, s + 3, 18, f)), !y?.length) break;
    const k = y.slice(0, o - c.length);
    for (const M of k)
      d.add(M), c.push(M);
    if (k.length < y.length) break;
  }
  return c;
}
function du(e, t, a, s, o) {
  return [...t].sort((i, r) => (e.x[i] - a) ** 2 + (e.z[i] - s) ** 2 - ((e.x[r] - a) ** 2 + (e.z[r] - s) ** 2) || i - r).slice(0, o);
}
function as(e, t, a, s) {
  const o = e.size, i = a % o * Z + 128, r = Math.floor(a / o) * Z + 128;
  return [...t].sort((n, l) => (e.x[n] - i) ** 2 + (e.z[n] - r) ** 2 - ((e.x[l] - i) ** 2 + (e.z[l] - r) ** 2) || n - l).slice(0, s);
}
function Bn(e, t, a, s, o, i) {
  const r = dt[It[a]];
  if (!e.canAfford(t, r.cost) || !o.length) return -1;
  const n = e.size, l = s % n, c = (s - l) / n;
  for (const [d, h] of js) {
    if (d * d + h * h > i * i) break;
    const f = l + d - (r.size >> 1), u = c + h - (r.size >> 1);
    if (!e.canPlace(t, a, f, u) || !qi(e, f, u, r.size)) continue;
    const [m] = as(e, o.filter((b) => e.task[b] !== le), u * n + f, 1);
    return m === void 0 ? -1 : (e.issue({ type: "build", player: t, ids: [m], key: a, tx: f, tz: u }), m);
  }
  return -1;
}
const Jr = [];
for (let e = -32; e <= 32; e++) for (let t = -32; t <= 32; t++) t * t + e * e <= 1024 && Jr.push([t, e]);
Jr.sort((e, t) => e[0] * e[0] + e[1] * e[1] - (t[0] * t[0] + t[1] * t[1]) || e[1] - t[1] || e[0] - t[0]);
function Hi(e, t, a, s, o, i, r) {
  const n = dt[It[a]];
  if (!e.canAfford(t, n.cost) || !o.length) return -1;
  const l = e.x[s] >> 8, c = e.z[s] >> 8;
  for (const [d, h] of Jr) {
    const f = d * d + h * h;
    if (f < i * i) continue;
    if (f > r * r) break;
    const u = l + d - (n.size >> 1), m = c + h - (n.size >> 1);
    if (!e.canPlace(t, a, u, m) || !qi(e, u, m, n.size)) continue;
    const b = o.find((y) => e.task[y] !== le && (e.carryRes[y] === io || e.task[y] === Wt)) ?? o.find((y) => e.task[y] !== le) ?? o[0];
    return e.issue({ type: "build", player: t, ids: [b], key: a, tx: u, tz: m }), b;
  }
  return -1;
}
function hu(e, t, a, s, o, i, r) {
  const n = dt[It[a]];
  if (!e.canAfford(t, n.cost) || !o.length) return -1;
  const l = e.x[s] >> 8, c = e.z[s] >> 8;
  for (let d = i; d <= r; d++) for (let h = -d; h <= d; h++) for (let f = -d; f <= d; f++) {
    if (Math.max(Math.abs(f), Math.abs(h)) !== d) continue;
    const u = l + f - (n.size >> 1), m = c + h - (n.size >> 1);
    if (!e.canPlace(t, a, u, m) || !qi(e, u, m, n.size)) continue;
    const b = as(e, o.filter((y) => e.task[y] !== le), m * e.size + u, 3);
    return b.length ? (e.issue({ type: "build", player: t, ids: b, key: a, tx: u, tz: m }), b[0]) : -1;
  }
  return -1;
}
function Il(e, t) {
  let a = -1, s = 1 / 0;
  for (let o = 0; o < e.players.length; o++)
    if (!(!e.marAte[o] || !e.hostile(t, o) || e.marAte[o] >= s)) {
      for (let i = 0; i < e.top; i++) if (e.isBuilding(i) && e.owner[i] === o && e.done[i] && e.bdef(i).maravilha) {
        a = i, s = e.marAte[o];
        break;
      }
    }
  return a;
}
function uu(e, t, a) {
  const s = a.filter((d) => j[e.kind[d]].testudo);
  if (!s.length) return;
  const o = [], i = [], r = 9 * Z, n = r * r, l = (2.5 * Z) ** 2, c = [];
  for (let d = 0; d < e.top; d++) e.isBuilding(d) && e.done[d] && e.bdef(d).tower && e.owner[d] >= 0 && e.hostile(t, e.owner[d]) && c.push(e.x[d], e.z[d]);
  for (const d of s) {
    let h = !1, f = !1;
    if (e.state[d] === ge) {
      for (let m = 0; m < c.length && !h; m += 2) (c[m] - e.x[d]) ** 2 + (c[m + 1] - e.z[d]) ** 2 <= n && (h = !0);
      e.near(e.x[d], e.z[d], 9, (m) => {
        if (!e.isUnit(m) || e.owner[m] < 0 || !e.hostile(t, e.owner[m])) return;
        const b = e.x[m] - e.x[d], y = e.z[m] - e.z[d], k = b * b + y * y;
        if (k > n) return;
        const M = j[e.kind[m]];
        M.proj && !M.siege ? h = !0 : k < l && M.cls !== "animal" && (f = !0);
      });
    }
    const u = h && !f ? 1 : 0;
    u !== e.testudo[d] && (u ? o : i).push(d);
  }
  o.length && e.issue({ type: "testudo", player: t, ids: o, on: !0 }), i.length && e.issue({ type: "testudo", player: t, ids: i, on: !1 });
}
function qi(e, t, a, s) {
  for (let o = a - 1; o <= a + s; o++) for (let i = t - 1; i <= t + s; i++) {
    const r = o * e.size + i, n = e.bAt[r] - 1;
    if (n >= 0 && !e.bdef(n).wall && !e.bdef(n).estrada) return !1;
  }
  return !0;
}
function fu(e, t, a, s) {
  return kr(e, t, a, s, (o) => e.map.tree[o] > 0);
}
function kr(e, t, a, s, o) {
  const i = dt[It.depot];
  if (!e.canAfford(t, i.cost) || !s.length) return -1;
  const r = e.x[a] >> 8, n = e.z[a] >> 8, l = e.size;
  let c = js;
  if (!js.some(([d, h]) => {
    const f = r + d, u = n + h;
    return f >= 0 && u >= 0 && f < l && u < l && o(u * l + f);
  })) {
    let d = -1, h = 1 / 0;
    for (let f = 0; f < l * l; f += 2) if (o(f)) {
      const u = f % l, m = (f - u) / l, b = (u - r) ** 2 + (m - n) ** 2;
      b < h && (h = b, d = f);
    }
    if (d < 0) return -1;
    c = [[d % l - r, Math.floor(d / l) - n]];
  }
  for (const [d, h] of c) {
    const f = r + d, u = n + h;
    if (!(d * d + h * h < 36) && !(f < 2 || u < 2 || f >= l - 3 || u >= l - 3) && o(u * l + f))
      for (const [m, b] of [[2, 0], [-3, 0], [0, 2], [0, -3], [2, 2], [-3, -3], [2, -3], [-3, 2]]) {
        const y = f + m, k = u + b;
        if (e.canPlace(t, "depot", y, k) && qi(e, y, k, 2)) {
          const M = s.find((x) => e.task[x] !== le) ?? s[0];
          return e.issue({ type: "build", player: t, ids: [M], key: "depot", tx: y, tz: k }), M;
        }
      }
  }
  return -1;
}
function Ui(e, t, a, s, o) {
  const i = e.size, r = e.x[o] >> 8, n = e.z[o] >> 8;
  if (s === 0) {
    for (let M = 0; M < e.top; M++) if (e.isBuilding(M) && e.owner[M] === t && e.done[M] && e.bdef(M).key === "farm") {
      let x = !1;
      for (let z = 0; z < e.top; z++) if (e.isUnit(z) && e.task[z] === ie && e.tgt[z] === M && !e.tgtTile[z]) {
        x = !0;
        break;
      }
      if (!x)
        return e.issue({ type: "work", player: t, ids: [a], target: M }), !0;
    }
    let u = 0;
    for (let M = 0; M < e.top; M++) e.isUnit(M) && e.owner[M] === t && e.task[M] === ie && e.tgtTile[M] && e.resKind[e.tgt[M]] === Ee && u++;
    if (e.season !== 3 && u < 5) for (const [M, x] of js) {
      if (M * M + x * x > 196) break;
      const z = r + M, T = (n + x) * i + z;
      if (T >= 0 && T < i * i && e.resKind[T] === Ee && e.resAmt[T] > 0)
        return e.issue({ type: "gather", player: t, ids: [a], k: T }), !0;
    }
    let m = -1, b = (25 * Z) ** 2;
    for (let M = 0; M < e.top; M++) if (e.alive[M] && e.kind[M] === St && e.work[M] > 0) {
      let x = 0;
      for (let C = 0; C < e.top; C++) e.isUnit(C) && e.task[C] === ie && e.tgt[C] === M && !e.tgtTile[C] && x++;
      const z = e.x[M] - e.x[o], A = e.z[M] - e.z[o], T = z * z + A * A;
      x < 4 && T < b && (b = T, m = M);
    }
    if (m >= 0)
      return e.issue({ type: "work", player: t, ids: [a], target: m }), !0;
    let y = -1, k = (28 * Z) ** 2;
    for (let M = 0; M < e.top; M++) if (e.isAnimal(M) && j[e.kind[M]].animal.food > 0 && j[e.kind[M]].key !== "aurochs") {
      const x = e.x[M] - e.x[o], z = e.z[M] - e.z[o], A = x * x + z * z;
      A < k && (k = A, y = M);
    }
    return y >= 0 ? (e.issue({ type: "attack", player: t, ids: [a], target: y }), !0) : !1;
  }
  if (s === 3 && e.players[t].era < 2 || s === 4 && e.players[t].era < se) return !1;
  const l = (u) => s === 1 ? e.map.tree[u] > 0 : s === 2 ? e.resKind[u] === na : s === 4 ? e.resKind[u] === qe : e.resKind[u] === Le;
  let c = r, d = n;
  if (s === 1) {
    for (let u = 0; u < e.top; u++) if (e.isBuilding(u) && e.owner[u] === t && e.bdef(u).key === "depot") {
      c = e.x[u] >> 8, d = e.z[u] >> 8;
      break;
    }
  }
  for (const [u, m] of js) {
    const b = c + u, y = d + m;
    if (b < 0 || y < 0 || b >= i || y >= i) continue;
    const k = y * i + b;
    if (l(k) && e.open(k))
      return e.issue({ type: "gather", player: t, ids: [a], k }), !0;
  }
  let h = -1, f = 1 / 0;
  for (let u = 0; u < i * i; u += 3) if (l(u) && e.open(u)) {
    const m = u % i, b = (u - m) / i, y = (m - c) ** 2 + (b - d) ** 2;
    y < f && (f = y, h = u);
  }
  return h >= 0 ? (e.issue({ type: "gather", player: t, ids: [a], k: h }), !0) : !1;
}
function mu(e) {
  if (e.tick + 300 === e.barbNext && !e.barbWarned) {
    e.barbWarned = !0;
    const o = /* @__PURE__ */ new Set();
    for (let i = 0; i < e.top; i++) if (e.isBuilding(i) && e.owner[i] === Se) {
      const r = Dn(e, i);
      r >= 0 && !o.has(e.owner[r]) && (o.add(e.owner[r]), e.events.push({ t: "msg", player: e.owner[r], key: "raidSoon", x: e.x[i], z: e.z[i] }));
    }
  }
  if (e.tick !== e.barbNext) return;
  e.barbWarned = !1;
  const t = e.tick / ee, a = Math.max(...e.players.map((o) => o.era)), s = /* @__PURE__ */ new Set();
  for (let o = 0; o < e.top; o++) {
    if (!e.isBuilding(o) || e.owner[o] !== Se) continue;
    const i = Dn(e, o);
    if (i < 0 || s.has(e.owner[i])) continue;
    s.add(e.owner[i]);
    const r = e.players[e.owner[i]].era >= se, n = r ? "gaul" : "barbarian", l = r ? Math.min(7, 3 + Math.floor(t / 20)) : a >= 2 ? Math.min(7, 3 + Math.floor(t / 15)) : Math.min(5, 2 + Math.floor(t / 15)), c = [];
    for (let d = 0; d < l; d++) {
      const h = e.nearestFree((e.x[o] >> 8) + d % 3 - 1, (e.z[o] >> 8) + 3 + Math.floor(d / 3), Se);
      h < 0 || c.push(e.spawnUnit(Se, n, h % e.size + 0.5, Math.floor(h / e.size) + 0.5));
    }
    for (const d of c)
      e.task[d] = Hs, e.amx[d] = e.x[i], e.amz[d] = e.z[i], e.rallyX[d] = e.x[i], e.rallyZ[d] = e.z[i];
    e.orderMove(c, e.x[i], e.z[i]);
  }
  e.barbNext = e.tick + (8 + e.rng.int(5)) * ee;
}
function Dn(e, t) {
  let a = -1, s = 1 / 0;
  for (let o = 0; o < e.top; o++) if (e.isBuilding(o) && e.bdef(o).key === "center" && e.owner[o] >= 0 && e.owner[o] < e.players.length && !e.players[e.owner[o]].defeated) {
    const i = e.x[o] - e.x[t], r = e.z[o] - e.z[t], n = i * i + r * r;
    n < s && (s = n, a = o);
  }
  return a;
}
const gt = 4096, Gt = 0, ge = 1, Wt = 0, ie = 1, le = 2, Yt = 3, Hs = 4, ps = 5, pu = 30, oa = 60, ia = 0, ql = 1, yo = 2, gs = 0, io = 1, mi = 2, pi = 3, Ls = 4, Fn = j.find((e) => e.aura)?.aura ?? { r: 0, atk: 0 }, Eo = [1, -1, 0, 0, 1, 1, -1, -1], Po = [0, 0, 1, -1, 1, -1, 1, -1], Nn = [10, 10, 10, 10, 14, 14, 14, 14], Rl = 4294967295;
class gu {
  constructor(t, a) {
    v(this, "dist");
    this.goal = t, this.dist = new Uint32Array(a).fill(Rl);
  }
}
const Bs = [];
for (let e = -14; e <= 14; e++) for (let t = -14; t <= 14; t++) t * t + e * e <= 196 && Bs.push([t, e]);
Bs.sort((e, t) => e[0] * e[0] + e[1] * e[1] - (t[0] * t[0] + t[1] * t[1]) || e[1] - t[1] || e[0] - t[0]);
const js = Bs, wn = /* @__PURE__ */ new Map();
function bu(e) {
  let t = wn.get(e);
  if (t) return t;
  const a = [];
  for (let s = -e; s <= e; s++) for (let o = -e; o <= e; o++) o * o + s * s <= e * e + e && a.push(o, s);
  return t = new Int16Array(a), wn.set(e, t), t;
}
class Zr {
  constructor(t, a, s = {}) {
    v(this, "map");
    v(this, "size");
    v(this, "rng");
    v(this, "tick", 0);
    v(this, "difficulty", 1);
    v(this, "players", []);
    // entidades (estrutura de arrays)
    v(this, "alive", new Uint8Array(gt));
    v(this, "kind", new Uint8Array(gt));
    v(this, "owner", new Int8Array(gt));
    v(this, "x", new Int32Array(gt));
    v(this, "z", new Int32Array(gt));
    v(this, "px", new Int32Array(gt));
    v(this, "pz", new Int32Array(gt));
    v(this, "hp", new Int16Array(gt));
    v(this, "state", new Uint8Array(gt));
    v(this, "stuck", new Uint8Array(gt));
    v(this, "best", new Int32Array(gt));
    v(this, "slotX", new Int32Array(gt));
    v(this, "slotZ", new Int32Array(gt));
    v(this, "task", new Uint8Array(gt));
    v(this, "tgt", new Int32Array(gt));
    v(this, "tgtTile", new Uint8Array(gt));
    v(this, "phase", new Uint8Array(gt));
    v(this, "carry", new Int16Array(gt));
    v(this, "carryRes", new Uint8Array(gt));
    v(this, "cd", new Uint16Array(gt));
    v(this, "work", new Int32Array(gt));
    v(this, "done", new Uint8Array(gt));
    v(this, "sub", new Uint8Array(gt));
    v(this, "aggro", new Int32Array(gt));
    v(this, "tmr", new Int16Array(gt));
    v(this, "herd", new Int16Array(gt));
    v(this, "fast", new Uint8Array(gt));
    v(this, "amx", new Int32Array(gt));
    v(this, "amz", new Int32Array(gt));
    v(this, "fails", new Uint8Array(gt));
    v(this, "frac", new Int32Array(gt));
    v(this, "rallyX", new Int32Array(gt));
    v(this, "rallyZ", new Int32Array(gt));
    v(this, "dropB", new Int32Array(gt));
    v(this, "ignoreT", new Int32Array(gt).fill(-1));
    v(this, "ignoreUntil", new Int32Array(gt));
    // alvo inalcançável a ignorar por um tempo
    v(this, "foodMode", new Uint8Array(gt));
    // coletor no modo Buscar comida (procura comida sozinho)
    /** muros (D35): o alvo a retomar depois de derrubar o bloco que fechava o caminho (-1: nenhum) */
    v(this, "alvo2", new Int32Array(gt).fill(-1));
    /** fuga (D35): a tarefa de antes da fuga + 1 (+ 16 sem tarefa: volta ao lugar ou segue para onde ia) */
    v(this, "fugaDe", new Uint8Array(gt));
    /** ordem firme (D36): até que tick a unidade segue a ordem de quem joga sem reagir ao que vê */
    v(this, "firme", new Int32Array(gt));
    /** M4: 1 = o legionário está na formação tartaruga (leva um quarto do dano de tiros e anda devagar) */
    v(this, "testudo", new Uint8Array(gt));
    /** muro marcado (D37): 1 = bloco desenhado que ainda não foi pago (é pago quando alguém começa a construí-lo) */
    v(this, "aPagar", new Uint8Array(gt));
    /** quando cada tribo foi avisada de que falta material para o muro (só para o aviso na tela; não entra no jogo salvo) */
    v(this, "avisoMuro", []);
    /** D41: quando foi o último aviso "um muro inimigo fecha o caminho" para cada tribo (só a interface usa) */
    v(this, "avisoMuroInimigo", []);
    /** taxa dos materiais (D38): quanto cada tribo já obteve de comida, madeira, pedra e metal, e quanto já comeu (centésimos).
     *  Só para a interface: não entra no jogo salvo nem na conferência entre aparelhos */
    v(this, "obtido", []);
    v(this, "comido", []);
    /** fuga (D35): quando cada tribo foi avisada da última fuga (só para o aviso na tela; não entra no jogo salvo) */
    v(this, "avisoFuga", []);
    v(this, "queue", Array.from({ length: gt }, () => []));
    v(this, "field", new Array(gt).fill(null));
    v(this, "path", new Array(gt).fill(null));
    v(this, "pathI", new Uint16Array(gt));
    v(this, "top", 0);
    // mapa vivo
    v(this, "blocked");
    v(this, "bAt");
    // bAt = id da construção + 1 em cada tile. blocked: o fixo (sem os muros)
    /** muros (D35): dono + 1 do muro pronto em cada tile (0 = nenhum). O muro barra quem não é amigo do dono */
    v(this, "muroDono");
    /** estradas (M3, D39): 1 onde há estrada pronta. Quem anda em cima (qualquer um) vai 50% mais depressa */
    v(this, "estrada");
    /** o mapa de bloqueio de cada um: o fixo e os muros prontos de quem não é amigo (jogadores, bárbaros e bichos) */
    v(this, "bloq", []);
    v(this, "resKind");
    v(this, "resAmt");
    // recursos por tile (centésimos)
    v(this, "vis", []);
    v(this, "explored", []);
    v(this, "projectiles", []);
    // k, o: tipo e dono do alvo na hora do disparo
    v(this, "events", []);
    v(this, "ai", []);
    v(this, "barbNext", 0);
    v(this, "barbWarned", !1);
    v(this, "outcome", "playing");
    /** partida online (M6): o time de cada tribo; null = cada tribo é um time (o jogo solo e o jogo com um amigo) */
    v(this, "times", null);
    /** partida online (M6), depois do fim: o time que venceu (-1: nenhum time com gente) */
    v(this, "vencedor", -1);
    /** M4: o tick em que a maravilha (o Coliseu) de cada tribo dá a vitória (0: a tribo não tem o Coliseu pronto) */
    v(this, "marAte", []);
    /** M4: onde estão os centuriões de cada tribo neste passo ([x, z, x, z...]; para a força a mais de quem está perto) */
    v(this, "auras", []);
    /** estatísticas da partida (D43): o que cada tribo fez, para a tela do fim e as medalhas. Só contam; vão no jogo salvo */
    v(this, "est");
    /** regras do jogo (D34): normal ou beta. Escolhidas no começo e guardadas no jogo salvo */
    v(this, "regras");
    v(this, "pending", []);
    v(this, "seq", 0);
    /** jogo com amigo (anfitrião): recebe as ordens de fora aplicadas em cada passo, na ordem em que foram aplicadas */
    v(this, "onApplied", null);
    v(this, "hashHead");
    v(this, "hashNext", new Int32Array(gt));
    v(this, "hs");
    v(this, "pushX", new Int32Array(gt));
    v(this, "pushZ", new Int32Array(gt));
    // A*
    v(this, "aStamp");
    v(this, "aG");
    v(this, "aFrom");
    v(this, "aClosed");
    v(this, "aId", 0);
    v(this, "aHeap");
    v(this, "lastPartial", !1);
    // o último caminho não chegou ao destino
    v(this, "flowCache", /* @__PURE__ */ new Map());
    v(this, "nodesTick", 0);
    v(this, "overBudget", !1);
    this.map = hl(t, a, s.mapa ?? Wr), this.size = this.map.size, this.rng = new nl(t), this.difficulty = s.difficulty ?? 1;
    const o = this.size * this.size;
    this.blocked = new Uint8Array(o), this.bAt = new Int16Array(o), this.resKind = new Uint8Array(o), this.resAmt = new Int32Array(o), this.muroDono = new Int8Array(o), this.estrada = new Uint8Array(o);
    for (let n = 0; n < o; n++) {
      const l = this.map.terrain[n];
      (Ns(l) || this.map.tree[n]) && (this.blocked[n] = 1), this.map.tree[n] && (this.resAmt[n] = this.map.wood[n] * 100);
    }
    for (const n of this.map.res) {
      const l = n.z * this.size + n.x;
      this.resKind[l] = n.kind, this.resAmt[l] = n.amount * 100, this.blocked[l] = 1;
    }
    this.hs = this.size >> 1, this.hashHead = new Int32Array(this.hs * this.hs), this.aStamp = new Int32Array(o), this.aG = new Int32Array(o), this.aFrom = new Int32Array(o), this.aClosed = new Int32Array(o), this.aHeap = new Float64Array(o * 2), this.regras = rl(s.regras);
    const i = s.humans ?? 1, r = s.humanos;
    s.times && s.times.length === a && (this.times = s.times.slice()), this.map.starts.forEach((n, l) => {
      this.players.push({ id: l, color: Gr[l], start: { x: n.x, z: n.z }, ai: r ? !r.includes(l) : l >= i, era: 0, res: { food: 2e4, wood: 15e3, stone: 5e3, metal: 0, coins: 0 }, aging: 0, agingB: -1, hunger: !1, defeated: !1, lastAlert: -9999, tech: 0, fundada: -1 }), this.vis.push(new Uint8Array(o)), this.explored.push(new Uint8Array(o)), this.spawnBuilding(l, "center", n.x - 2, n.z - 2, !0);
      for (let c = 0; c < (this.beta ? Fd : 4); c++) this.spawnUnit(l, "villager", n.x - n.ux * 4 + (c - 1.5) * 1.1, n.z - n.uz * 4 + c % 2 * 0.8);
      this.beta || this.spawnUnit(l, "dog", n.x - n.ux * 3 - n.uz * 3, n.z - n.uz * 3 + n.ux * 3), this.ai.push({ next: 20 + l * 3, attackAt: 0, phase: 0, houseCd: 0 });
    }), this.est = Vr(this), this.marAte = this.players.map(() => 0), this.map.herds.forEach((n, l) => {
      for (const [c, d] of n.spots) {
        const h = this.spawnUnit(Nt, n.kind, c + 0.5, d + 0.5);
        this.herd[h] = l, this.tmr[h] = h * 7 % 60;
      }
    });
    for (const n of this.map.camps) this.spawnBuilding(Se, "camp", n.x - 2, n.z - 2, !0);
    if (this.barbNext = 12 * ee, s.testUnits) {
      const n = this.map.starts[0];
      let l = 0;
      for (let c = 0; c < 40 && l < s.testUnits; c++) for (let d = 0; d < 20 && l < s.testUnits; d++) {
        const h = n.x - n.ux * 9 + (d - 10) * 0.9, f = n.z - n.uz * 9 - c * 0.9 * (n.uz >= 0 ? 1 : -1);
        this.blockedAt(Math.round(h * Z), Math.round(f * Z)) || (this.spawnUnit(0, "warrior", h, f), l++);
      }
    }
    this.refazBloqueios(), this.updateFog();
  }
  get beta() {
    return this.regras === "beta";
  }
  // teto de busca de caminho por tick
  /** o tile tem algum vizinho livre (dá para chegar perto)? */
  open(t) {
    const a = this.size, s = t % a, o = (t - s) / a;
    for (let i = 0; i < 8; i++) {
      const r = s + Eo[i], n = o + Po[i];
      if (r >= 0 && n >= 0 && r < a && n < a && !this.blocked[n * a + r]) return !0;
    }
    return !1;
  }
  // ── definições ──
  udef(t) {
    return j[this.kind[t]];
  }
  bdef(t) {
    return dt[this.kind[t] - bt];
  }
  isUnit(t) {
    return this.alive[t] === 1 && this.kind[t] < St;
  }
  isBuilding(t) {
    return this.alive[t] === 1 && this.kind[t] >= bt;
  }
  isAnimal(t) {
    return this.isUnit(t) && this.owner[t] === Nt;
  }
  hostile(t, a) {
    if (t === a || t === Nt || a === Nt) return !1;
    const s = this.times;
    return !(s && t >= 0 && a >= 0 && t < s.length && a < s.length && s[t] === s[a]);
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
    const s = this.players[t];
    return !!s && (s.tech & 1 << ci[a]) !== 0;
  }
  /** a pesquisa já está na fila de alguma construção do jogador? */
  techQueued(t, a) {
    for (let s = 0; s < this.top; s++) if (this.isBuilding(s) && this.owner[s] === t && this.queue[s].includes(Be + a)) return !0;
    return !1;
  }
  /** tropa de uma tribo (não coletor, bicho nem bárbaro) */
  soldier(t) {
    const a = j[this.kind[t]].cls;
    return a !== "villager" && a !== "animal" && this.owner[t] >= 0 && this.owner[t] < this.players.length;
  }
  /** ataque com as pesquisas (Bronze +1, Ferro +1) */
  atkOf(t) {
    const a = j[this.kind[t]];
    if (!this.soldier(t)) return a.atk;
    const s = this.owner[t];
    return this.aura(t) + a.atk + (this.hasTech(s, "bronze") ? 1 : 0) + (this.hasTech(s, "iron") ? 1 : 0);
  }
  /** M4: quantas unidades do tipo k a tribo tem, vivas e na fila de treino (o limite do centurião) */
  quantos(t, a) {
    let s = 0;
    for (let o = 0; o < this.top; o++)
      if (!(!this.alive[o] || this.owner[o] !== t)) {
        if (this.kind[o] === a) s++;
        else if (this.kind[o] >= bt)
          for (const i of this.queue[o]) i === a && s++;
      }
    return s;
  }
  /** M4: a tribo já tem a maravilha (pronta ou em obra)? */
  temMaravilha(t) {
    for (let a = 0; a < this.top; a++) if (this.isBuilding(a) && this.owner[a] === t && this.bdef(a).maravilha) return !0;
    return !1;
  }
  /** M4: a força a mais de quem está perto de um centurião da própria tribo (o centurião não conta; dois não somam) */
  aura(t) {
    const a = this.auras[this.owner[t]];
    if (!a || !a.length || j[this.kind[t]].aura) return 0;
    const s = Fn.r * Z;
    for (let o = 0; o < a.length; o += 2) {
      const i = this.x[t] - a[o], r = this.z[t] - a[o + 1];
      if (i * i + r * r <= s * s) return Fn.atk;
    }
    return 0;
  }
  /** armadura com as pesquisas (Ferro +1) */
  armorOf(t) {
    return j[this.kind[t]].armor + (this.soldier(t) && this.hasTech(this.owner[t], "iron") ? 1 : 0);
  }
  /** quanto um coletor leva de cada vez (Roda: 15) */
  carryCap(t) {
    return ((this.beta ? Nd[0] : Ed) + (this.hasTech(this.owner[t], "wheel") ? 5 : 0)) * 100;
  }
  // regras beta: leva mais por viagem
  /** a feira: nos primeiros 30 s de cada estação (troca melhor no mercado) */
  get fair() {
    return this.tick >= 3 * ee && this.tick % (3 * ee) < Sd;
  }
  /** o festival romano deste mês para a tribo (D39): do Reino em diante, um por mês; antes disso, nenhum */
  festaDe(t) {
    const a = this.players[t];
    return a && a.era >= se && !a.defeated ? cr[this.month].ef : null;
  }
  /** a feira vale para a tribo: o dia de feira, ou o mês dos jogos (festival do mercado) */
  feiraDe(t) {
    return this.fair || this.festaDe(t) === "mercado";
  }
  // ── entidades ──
  alloc() {
    for (let t = 0; t < gt; t++) if (!this.alive[t])
      return t >= this.top && (this.top = t + 1), t;
    throw new Error("entidades esgotadas");
  }
  reset(t) {
    this.state[t] = Gt, this.task[t] = Wt, this.tgt[t] = -1, this.tgtTile[t] = 0, this.phase[t] = 0, this.carry[t] = 0, this.cd[t] = 0, this.work[t] = 0, this.done[t] = 0, this.sub[t] = 0, this.aggro[t] = 0, this.tmr[t] = 0, this.herd[t] = -1, this.fast[t] = 0, this.fails[t] = 0, this.frac[t] = 0, this.field[t] = null, this.path[t] = null, this.queue[t] = [], this.rallyX[t] = -1, this.rallyZ[t] = -1, this.stuck[t] = 0, this.dropB[t] = -1, this.ignoreT[t] = -1, this.foodMode[t] = 0, this.alvo2[t] = -1, this.fugaDe[t] = 0, this.firme[t] = 0, this.aPagar[t] = 0, this.testudo[t] = 0;
  }
  spawnUnit(t, a, s, o) {
    const i = this.alloc();
    return this.reset(i), this.alive[i] = 1, this.kind[i] = pt[a], this.owner[i] = t, this.x[i] = this.px[i] = Math.round(s * Z), this.z[i] = this.pz[i] = Math.round(o * Z), this.hp[i] = j[pt[a]].hp, i;
  }
  spawnCarcass(t, a, s, o) {
    const i = this.alloc();
    return this.reset(i), this.alive[i] = 1, this.kind[i] = St, this.owner[i] = Nt, this.sub[i] = t, this.x[i] = this.px[i] = a, this.z[i] = this.pz[i] = s, this.work[i] = o * 100, this.hp[i] = 1, i;
  }
  /** (tx, tz) = canto do terreno ocupado */
  spawnBuilding(t, a, s, o, i) {
    const r = this.alloc();
    this.reset(r);
    const n = dt[It[a]];
    this.alive[r] = 1, this.kind[r] = bt + It[a], this.owner[r] = t, this.x[r] = this.px[r] = s * Z + n.size * 128, this.z[r] = this.pz[r] = o * Z + n.size * 128, this.done[r] = i ? 1 : 0, this.hp[r] = i ? n.hp : Math.max(1, n.hp / 10 | 0);
    for (let l = 0; l < n.size; l++) for (let c = 0; c < n.size; c++) {
      const d = (o + l) * this.size + s + c;
      this.bAt[d] = r + 1, !n.walk && !n.wall && this.setBlocked(d, 1);
    }
    return !n.walk && !n.wall && this.tiraDeCima(s, o, n.size), i && n.wall && this.muroPronto(r), i && n.estrada && (this.estrada[o * this.size + s] = 1), this.events.push({ t: "placed", e: r }), r;
  }
  /** quem está em cima de uma construção nova (o retângulo tx, tz de lado s) vai para o tile livre mais perto. D41: uma
   *  casa posta onde os coletores estavam os prendia lá dentro para sempre (com o computador e com quem joga) */
  tiraDeCima(t, a, s) {
    for (let o = 0; o < this.top; o++) {
      if (!this.isUnit(o)) continue;
      const i = this.x[o] >> 8, r = this.z[o] >> 8;
      if (i < t || i >= t + s || r < a || r >= a + s) continue;
      const n = this.nearestFree(i, r, this.owner[o]);
      n < 0 || (this.x[o] = this.px[o] = n % this.size * Z + 128, this.z[o] = this.pz[o] = Math.floor(n / this.size) * Z + 128, this.path[o] = null, this.field[o] = null);
    }
  }
  footprint(t) {
    const a = this.bdef(t).size;
    return [(this.x[t] >> 8) - (a >> 1), (this.z[t] >> 8) - (a >> 1), a];
  }
  remove(t) {
    if (this.kind[t] >= bt) {
      const [a, s, o] = this.footprint(t), i = this.bdef(t).walk, r = this.bdef(t).wall;
      r && this.done[t] && this.muroFora(t), this.bdef(t).estrada && (this.estrada[s * this.size + a] = 0);
      for (let n = 0; n < o; n++) for (let l = 0; l < o; l++) {
        const c = (s + n) * this.size + a + l;
        this.bAt[c] = 0, !i && !r && this.setBlocked(c, 0);
      }
      this.events.push({ t: "gone", e: t });
    }
    this.alive[t] = 0, this.field[t] = null, this.path[t] = null, this.queue[t] = [];
  }
  /** bloqueado para quem é do dono o (sem o: só o fixo) */
  blockedAt(t, a, s) {
    const o = t >> 8, i = a >> 8;
    return o < 0 || i < 0 || o >= this.size || i >= this.size ? !0 : (s === void 0 ? this.blocked : this.bloqueioDe(s))[i * this.size + o] === 1;
  }
  // ── muros (D35): o muro pronto barra os inimigos (outras tribos, bárbaros e bichos); a própria tribo e os aliados passam ──
  /** quem é do dono o passa pelo muro de `dono`? */
  passaMuro(t, a) {
    return t === a || this.aliado(t, a);
  }
  iBloq(t) {
    const a = this.players.length;
    return t >= 0 && t < a ? t : t === Se ? a : a + 1;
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
    const a = this.muroDono[t] - 1, s = this.players.length;
    for (let o = 0; o < this.bloq.length; o++) this.bloq[o][t] = this.blocked[t] || a >= 0 && !this.passaMuro(o < s ? o : o === s ? Se : Nt, a) ? 1 : 0;
  }
  /** o obstáculo fixo mudou num tile (árvore cortada, construção posta ou tirada) */
  setBlocked(t, a) {
    this.blocked[t] = a, this.bloq.length && this.refazTile(t);
  }
  /** o muro ficou pronto: passa a barrar quem não é amigo; quem não é amigo e está em cima sai para o lado */
  muroPronto(t) {
    const a = (this.z[t] >> 8) * this.size + (this.x[t] >> 8), s = this.owner[t];
    if (this.muroDono[a] = s + 1, !!this.bloq.length) {
      this.refazTile(a), this.flowCache.clear();
      for (let o = 0; o < this.top; o++) if (this.isUnit(o) && (this.z[o] >> 8) * this.size + (this.x[o] >> 8) === a && !this.passaMuro(this.owner[o], s)) {
        const i = this.nearestFree(this.x[o] >> 8, this.z[o] >> 8, this.owner[o]);
        if (i < 0) continue;
        this.x[o] = this.px[o] = i % this.size * Z + 128, this.z[o] = this.pz[o] = Math.floor(i / this.size) * Z + 128, this.path[o] = null, this.field[o] = null;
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
    return t >= se ? "tufa" : t >= 2 ? "wall" : t >= 1 ? "palisade" : null;
  }
  /** o muro de quem não é amigo que fecha o caminho de e até o retângulo (num caminho que ignora esses muros): o bloco a
   *  derrubar, ou -1 (não há caminho nem assim, ou o caminho não passa por muro) */
  muroNoCaminho(t, a, s, o, i) {
    const r = this.owner[t], n = this.size, l = (this.z[t] >> 8) * n + (this.x[t] >> 8), c = this.findPath(l, a, s, o, i, 12e3, this.blocked, !1);
    if (!c || this.lastPartial) return -1;
    const d = (f) => {
      const u = this.muroDono[f] - 1;
      return u >= 0 && !this.passaMuro(r, u) && this.bAt[f] ? this.bAt[f] - 1 : -1;
    };
    let h = l;
    for (const f of c) {
      let u = d(f);
      const m = h % n, b = (h - m) / n, y = f % n, k = (f - y) / n;
      if (u < 0 && m !== y && b !== k && (u = d(b * n + y), u < 0 && (u = d(k * n + m))), u >= 0) return u;
      h = f;
    }
    return -1;
  }
  canPlace(t, a, s, o) {
    const i = dt[It[a]], r = this.size;
    if (s < 1 || o < 1 || s + i.size >= r - 1 || o + i.size >= r - 1) return !1;
    for (let n = 0; n < i.size; n++) for (let l = 0; l < i.size; l++) {
      const c = (o + n) * r + s + l, d = this.map.terrain[c];
      if (this.blocked[c] || this.bAt[c] || Ns(d) || d === ja || !this.explored[t][c]) return !1;
    }
    for (let n = 0; n < this.top; n++) if (this.isUnit(n)) {
      const l = this.x[n] >> 8, c = this.z[n] >> 8;
      if (l >= s && l < s + i.size && c >= o && c < o + i.size && this.state[n] === Gt && this.owner[n] !== t) return !1;
    }
    return !0;
  }
  // ── economia ──
  /** quanto o mercado b dá por 100 (a basílica paga melhor; na feira, ou no mês dos jogos, mais ainda) */
  troca(t, a) {
    const s = this.bdef(t).troca, o = this.feiraDe(a);
    return s ? o ? s.fair : s.get : o ? is.fair : is.get;
  }
  canAfford(t, a) {
    const s = this.players[t].res;
    return os.every((o) => s[o] >= (a[o] ?? 0) * 100);
  }
  pay(t, a) {
    const s = this.players[t].res;
    for (const o of os) s[o] -= (a[o] ?? 0) * 100;
  }
  refund(t, a) {
    const s = this.players[t].res;
    for (const o of os) s[o] += (a[o] ?? 0) * 100;
  }
  pop(t) {
    let a = 0;
    for (let s = 0; s < this.top; s++) this.isUnit(s) && this.owner[s] === t && (a += this.udef(s).pop);
    return a;
  }
  popCap(t) {
    const a = this.players[t].era;
    let s = 0;
    for (let o = 0; o < this.top; o++) this.isBuilding(o) && this.owner[o] === t && this.done[o] && this.bdef(o).pop && (s += this.vagas(this.bdef(o).key, a));
    return Math.min(this.limiteEra(a), s);
  }
  /** a população máxima da era (regras beta: 12 na primeira, 30 na última) */
  limiteEra(t) {
    return this.beta ? bn[Math.min(t, bn.length - 1)] : Cd[t];
  }
  /** quantas vagas a construção dá nesta era (o Centro e a casa; regras beta: 4 cada) */
  vagas(t, a) {
    const s = dt[It[t]];
    return s?.pop ? this.beta ? s.pop[Math.min(a, s.pop.length - 1)] ? t === "center" ? Rd : t === "aqueduct" ? Bd : Od : 0 : s.pop[Math.min(a, s.pop.length - 1)] : 0;
  }
  /** tipos de construção da era atual já prontos (requisito para avançar) */
  eraBuildingTypes(t) {
    const a = this.players[t].era, s = /* @__PURE__ */ new Set();
    for (let o = 0; o < this.top; o++) this.isBuilding(o) && this.owner[o] === t && this.done[o] && this.bdef(o).buildable && !this.bdef(o).wall && !this.bdef(o).estrada && this.bdef(o).era === a && s.add(this.bdef(o).key);
    return s.size;
  }
  // muros (D35) e estradas (M3) não contam
  // ── geometria ──
  /** distância (sub-tiles) da unidade até a borda do alvo (construção, tile ou unidade) */
  reach(t, a, s) {
    let o, i, r, n;
    if (s) {
      const d = a % this.size, h = (a - d) / this.size;
      o = d * Z, i = h * Z, r = o + Z, n = i + Z;
    } else if (this.kind[a] >= bt) {
      const [d, h, f] = this.footprint(a);
      o = d * Z, i = h * Z, r = o + f * Z, n = i + f * Z;
    } else {
      const d = this.x[a] - this.x[t], h = this.z[a] - this.z[t];
      return Math.max(0, xa(d * d + h * h) - (this.kind[a] < St ? Math.round(j[this.kind[a]].radius * Z) : 64));
    }
    const l = Math.max(o - this.x[t], 0, this.x[t] - r), c = Math.max(i - this.z[t], 0, this.z[t] - n);
    return xa(l * l + c * c);
  }
  // ── caminho ──
  /** o tile livre mais perto (para quem é do dono o; sem o, só o fixo) */
  /** há muro de quem não é amigo de o na linha reta entre os dois pontos? (quem está do outro lado do muro não alcança) */
  /** há bloco de muro pronto (de qualquer dono) entre os dois pontos (contando o tile de cada ponta: quem está dentro dos
   *  troncos também não acerta)? O golpe de perto não passa pelos troncos nem pelas pedras (D35): quem luta de perto
   *  precisa estar do mesmo lado */
  muroNoMeio(t, a, s, o) {
    const i = this.size;
    let r = t >> 8, n = a >> 8;
    const l = s >> 8, c = o >> 8, d = (y) => this.muroDono[y] > 0, h = Math.abs(l - r), f = Math.abs(c - n), u = r < l ? 1 : -1, m = n < c ? 1 : -1;
    let b = h - f;
    for (let y = 0; y < 64; y++) {
      if (r < 0 || n < 0 || r >= i || n >= i) return !1;
      if (d(n * i + r)) return !0;
      if (r === l && n === c) return !1;
      const k = 2 * b;
      if (k > -f && k < h && (d(n * i + r + u) || d((n + m) * i + r))) return !0;
      k > -f && (b -= f, r += u), k < h && (b += h, n += m);
    }
    return !1;
  }
  muroNaLinha(t, a, s, o, i) {
    const r = this.size;
    let n = t >> 8, l = a >> 8;
    const c = s >> 8, d = o >> 8, h = (k) => {
      const M = this.muroDono[k] - 1;
      return M >= 0 && !this.passaMuro(i, M);
    }, f = Math.abs(c - n), u = Math.abs(d - l), m = n < c ? 1 : -1, b = l < d ? 1 : -1;
    let y = f - u;
    for (let k = 0; k < 64; k++) {
      if (n < 0 || l < 0 || n >= r || l >= r) return !1;
      if (h(l * r + n)) return !0;
      if (n === c && l === d) return !1;
      const M = 2 * y;
      if (M > -u && M < f && (h(l * r + n + m) || h((l + b) * r + n))) return !0;
      M > -u && (y -= u, n += m), M < f && (y += f, l += b);
    }
    return !1;
  }
  /** tem bloco de muro (de qualquer dono, pronto, em obra ou só marcado) no tile k? A tribo passa por ele, mas ninguém para
   *  em cima: sumiria dentro dos troncos (D35) */
  ehMuro(t) {
    const a = this.bAt[t] - 1;
    return a >= 0 && dt[this.kind[a] - bt].wall === !0;
  }
  /** quem ficou parado em cima de um bloco de muro (o muro ficou pronto embaixo dele, ou foi empurrado) anda até o espaço
   *  livre mais perto, logo ao lado; a tarefa dele continua de lá (D35) */
  saiDoMuro() {
    const t = this.size;
    for (let a = 0; a < this.top; a++) {
      if (!this.alive[a] || this.kind[a] >= St || this.state[a] === ge) continue;
      const s = this.x[a] >> 8, o = this.z[a] >> 8;
      if (s < 0 || o < 0 || s >= t || o >= t || !this.ehMuro(o * t + s)) continue;
      const i = this.bloqueioDe(this.owner[a]);
      let r = -1, n = 1 / 0;
      for (let l = 1; l <= 3 && r < 0; l++) for (let c = -l; c <= l; c++) for (let d = -l; d <= l; d++) {
        if (Math.max(Math.abs(d), Math.abs(c)) !== l) continue;
        const h = s + d, f = o + c;
        if (h < 0 || f < 0 || h >= t || f >= t) continue;
        const u = f * t + h;
        if (i[u] || this.bAt[u]) continue;
        const m = h * Z + 128 - this.x[a], b = f * Z + 128 - this.z[a], y = m * m + b * b;
        y < n && (n = y, r = u);
      }
      r >= 0 && this.goPoint(a, r % t * Z + 128, Math.floor(r / t) * Z + 128);
    }
  }
  nearestFree(t, a, s) {
    const o = s === void 0 ? this.blocked : this.bloqueioDe(s);
    for (const [i, r] of Bs) {
      const n = t + i, l = a + r;
      if (n >= 0 && l >= 0 && n < this.size && l < this.size && !o[l * this.size + n] && !this.ehMuro(l * this.size + n)) return l * this.size + n;
    }
    return -1;
  }
  /** A* até qualquer tile do retângulo [gx0..gx1]×[gz0..gz1]; devolve a lista de tiles (sem o inicial) ou null */
  findPath(t, a, s, o, i, r = 16e3, n = this.blocked, l = !0) {
    const c = this.size, d = ++this.aId, h = this.aG, f = this.aFrom, u = this.aStamp, m = this.aClosed, b = this.aHeap;
    this.lastPartial = !1;
    const y = (R, I) => {
      const _ = Math.max(a - R, 0, R - o), N = Math.max(s - I, 0, I - i);
      return 15 * Math.max(_, N) + 6 * Math.min(_, N);
    }, k = t % c, M = (t - k) / c;
    if (k >= a && k <= o && M >= s && M <= i) return [];
    let x = 0;
    const z = (R) => {
      let I = x++;
      for (b[I] = R; I > 0; ) {
        const _ = I - 1 >> 1;
        if (b[_] <= b[I]) break;
        const N = b[_];
        b[_] = b[I], b[I] = N, I = _;
      }
    }, A = () => {
      const R = b[0];
      b[0] = b[--x];
      let I = 0;
      for (; ; ) {
        const _ = I * 2 + 1, N = _ + 1;
        let B = I;
        if (_ < x && b[_] < b[B] && (B = _), N < x && b[N] < b[B] && (B = N), B === I) break;
        const w = b[B];
        b[B] = b[I], b[I] = w, I = B;
      }
      return R;
    };
    u[t] = d, h[t] = 0, f[t] = -1, z(y(k, M) * 65536 + t);
    let T = t, C = y(k, M), S = -1, P = 0;
    if (this.nodesTick > 6e4)
      return this.overBudget = !0, this.lastPartial = !0, null;
    for (; x > 0 && P < r; ) {
      const R = A(), I = R % 65536;
      if (m[I] === d) continue;
      m[I] = d, P++;
      const _ = I % c, N = (I - _) / c, B = y(_, N), w = this.ehMuro(I);
      if (B === 0 && !w) {
        S = I;
        break;
      }
      B < C && !w && (C = B, T = I);
      for (let J = 0; J < 8; J++) {
        const it = _ + Eo[J], Mt = N + Po[J];
        if (it < 0 || Mt < 0 || it >= c || Mt >= c) continue;
        const zt = Mt * c + it;
        if (n[zt] || m[zt] === d || J >= 4 && (n[N * c + it] || n[Mt * c + _])) continue;
        const qt = h[I] + Nn[J];
        (u[zt] !== d || qt < h[zt]) && (u[zt] = d, h[zt] = qt, f[zt] = I, z((qt + y(it, Mt)) * 65536 + zt));
      }
    }
    this.lastPartial = S < 0, this.nodesTick += P;
    const q = S >= 0 ? S : T;
    if (q === t) return S >= 0 ? [] : null;
    const O = [];
    for (let R = q; R !== t && R >= 0; R = f[R]) O.push(R);
    if (O.reverse(), !l) return O;
    const L = [];
    let $ = t;
    for (let R = 0; R < O.length; ) {
      let I = Math.min(O.length - 1, R + 12);
      for (; I > R && !this.clear($, O[I], n); ) I--;
      L.push(O[I]), $ = O[I], R = I + 1;
    }
    return L;
  }
  clear(t, a, s) {
    const o = this.size;
    let i = t % o, r = (t - i) / o;
    const n = a % o, l = (a - n) / o, c = Math.abs(n - i), d = Math.abs(l - r), h = i < n ? 1 : -1, f = r < l ? 1 : -1;
    let u = c - d;
    for (let m = 0; m < 64; m++) {
      if (s[r * o + i]) return !1;
      if (i === n && r === l) return !0;
      const b = 2 * u;
      if (b > -d && b < c && (s[r * o + i + h] || s[(r + f) * o + i]))
        return !1;
      b > -d && (u -= d, i += h), b < c && (u += c, r += f);
    }
    return !1;
  }
  /** manda uma unidade até perto de um retângulo de tiles (alvo) ou de um ponto */
  goTo(t, a, s, o, i, r, n, l = 16e3) {
    const c = (this.z[t] >> 8) * this.size + (this.x[t] >> 8), d = this.size, h = this.bloqueioDe(this.owner[t]);
    let f = !1;
    for (let k = Math.max(0, s); k <= Math.min(d - 1, i) && !f; k++) for (let M = Math.max(0, a); M <= Math.min(d - 1, o); M++) if (!h[k * d + M]) {
      f = !0;
      break;
    }
    if (!f)
      return this.lastPartial = !0, this.state[t] = Gt, !1;
    const u = this.findPath(c, a, s, o, i, l, h);
    if (this.field[t] = null, !u)
      return this.state[t] = Gt, !1;
    this.path[t] = u, this.pathI[t] = 0;
    const m = u.length ? u[u.length - 1] : c, b = m % this.size, y = (m - b) / this.size;
    return this.slotX[t] = r ?? b * Z + 128, this.slotZ[t] = n ?? y * Z + 128, this.state[t] = ge, this.stuck[t] = 0, this.best[t] = 2147483647, !0;
  }
  /** campo de fluxo completo até um tile, guardado e reaproveitado por 1 minuto (destinos longe) */
  flowTo(t, a) {
    const s = t * 8 + this.iBloq(a), o = this.flowCache.get(s);
    if (o && this.tick - o.t < 600) return o.f;
    const i = this.buildFlow(t, [], a);
    if (this.flowCache.set(s, { f: i, t: this.tick }), this.flowCache.size > 12) {
      let r = -1, n = 1 / 0;
      for (const [l, c] of this.flowCache) c.t < n && (n = c.t, r = l);
      this.flowCache.delete(r);
    }
    return i;
  }
  /** vai longe seguindo o campo de fluxo (sem A*) */
  goFar(t, a, s) {
    const o = this.nearestFree(Math.min(this.size - 1, Math.max(0, a >> 8)), Math.min(this.size - 1, Math.max(0, s >> 8)), this.owner[t]);
    if (o < 0) return !1;
    const i = this.flowTo(o, this.owner[t]);
    if (i.dist[(this.z[t] >> 8) * this.size + (this.x[t] >> 8)] === Rl) {
      const r = o % this.size, n = (o - r) / this.size;
      return this.goTo(t, r, n, r, n, void 0, void 0, 4e3);
    }
    return this.field[t] = i, this.path[t] = null, this.lastPartial = !1, this.slotX[t] = o % this.size * Z + 128, this.slotZ[t] = Math.floor(o / this.size) * Z + 128, this.state[t] = ge, this.stuck[t] = 0, this.best[t] = 2147483647, !0;
  }
  far(t, a, s) {
    const o = a - this.x[t], i = s - this.z[t];
    return o * o + i * i > (22 * Z) ** 2;
  }
  goNear(t, a, s) {
    if (!s && this.far(t, this.x[a], this.z[a])) return this.goFar(t, this.x[a], this.z[a]);
    if (s) {
      const r = a % this.size, n = (a - r) / this.size;
      return this.goTo(t, r - 1, n - 1, r + 1, n + 1, void 0, void 0, 6e3);
    }
    if (this.kind[a] >= bt) {
      const [r, n, l] = this.footprint(a);
      if (this.bdef(a).walk) {
        const c = l >> 1;
        return this.goTo(t, r + c, n + c, r + c, n + c, this.x[a], this.z[a], 8e3);
      }
      return this.goTo(t, r - 1, n - 1, r + l, n + l, void 0, void 0, 8e3);
    }
    const o = this.x[a] >> 8, i = this.z[a] >> 8;
    return this.goTo(t, o - 1, i - 1, o + 1, i + 1, this.x[a], this.z[a], 3e3);
  }
  goPoint(t, a, s) {
    if (this.far(t, a, s)) {
      this.goFar(t, a, s);
      return;
    }
    const o = this.owner[t], i = this.nearestFree(Math.min(this.size - 1, Math.max(0, a >> 8)), Math.min(this.size - 1, Math.max(0, s >> 8)), o);
    if (i < 0) return;
    const r = i % this.size, n = (i - r) / this.size, l = !this.bloqueioDe(o)[(s >> 8) * this.size + (a >> 8)];
    this.goTo(t, r, n, r, n, l ? a : r * Z + 128, l ? s : n * Z + 128);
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
    return this.pending = this.pending.filter((a) => !a.ext), t.map(({ at: a, seq: s, ext: o, ...i }) => i);
  }
  own(t) {
    return t.ids.filter((a) => this.isUnit(a) && this.owner[a] === t.player);
  }
  apply(t) {
    const a = this.players[t.player];
    if (!(!a || a.defeated)) {
      if ("ids" in t) {
        const s = t.ext === 1;
        for (const o of t.ids) this.isUnit(o) && this.owner[o] === t.player && (this.alvo2[o] = -1, s && (this.firme[o] = this.tick + pu));
      }
      switch (t.type) {
        case "move":
        case "amove": {
          const s = this.own(t);
          for (const o of s)
            this.task[o] = t.type === "amove" ? Hs : Wt, this.amx[o] = t.x, this.amz[o] = t.z, this.rallyX[o] = t.type === "amove" ? t.x : -1, this.rallyZ[o] = t.type === "amove" ? t.z : -1, this.tgt[o] = -1, this.aggro[o] = 0, this.fails[o] = 0;
          this.orderMove(s, t.x, t.z);
          break;
        }
        case "stop":
          for (const s of this.own(t))
            this.task[s] = Wt, this.state[s] = Gt, this.path[s] = null, this.field[s] = null, this.foodMode[s] = 0;
          break;
        case "food":
          for (const s of this.own(t)) this.kind[s] === pt.villager && (this.foodMode[s] = t.on ? 2 : 0);
          break;
        case "testudo":
          for (const s of this.own(t)) j[this.kind[s]].testudo && (this.testudo[s] = t.on ? 1 : 0);
          break;
        // M4: só quem tem a tartaruga (o legionário)
        case "disband": {
          const s = this.own(t);
          if (!s.length) return;
          for (const o of s)
            this.events.push({ t: "death", x: this.x[o], z: this.z[o], kind: this.kind[o], owner: this.owner[o] }), this.remove(o);
          Zd(this, t.player, s.length), this.events.push({ t: "msg", player: t.player, key: "dispensadas." + s.length });
          break;
        }
        // 2 = acabou de ligar: as regras escolhem a comida já no próximo passo
        case "gather": {
          if (t.k < 0 || t.k >= this.size * this.size || !this.map.tree[t.k] && !this.resKind[t.k] || this.resKind[t.k] === Le && a.era < 2 || this.resKind[t.k] === qe && a.era < se) return;
          const s = this.resKind[t.k] === Ee;
          for (const o of this.own(t)) this.kind[o] === pt.villager && (this.task[o] = ie, this.tgt[o] = t.k, this.tgtTile[o] = 1, this.phase[o] = ia, this.fails[o] = 0, s || (this.foodMode[o] = 0), this.goNear(o, t.k, !0));
          break;
        }
        case "work":
        case "attack": {
          const s = t.target;
          if (!this.alive[s]) return;
          for (const o of this.own(t)) {
            const i = this.kind[o] === pt.villager;
            if (this.kind[s] >= bt && this.owner[s] === t.player) {
              if (!i) continue;
              this.done[s] ? this.bdef(s).key === "farm" ? (this.task[o] = ie, this.tgt[o] = s, this.tgtTile[o] = 0, this.phase[o] = ia, this.goNear(o, s, !1)) : this.bdef(s).drop && this.carry[o] > 0 && (this.task[o] = ie, this.phase[o] = yo, this.tgt[o] = -1, this.goNear(o, s, !1)) : (this.task[o] = le, this.tgt[o] = s, this.tgtTile[o] = 0, this.goNear(o, s, !1));
              continue;
            }
            if (this.kind[s] === St) {
              i && (this.task[o] = ie, this.tgt[o] = s, this.tgtTile[o] = 0, this.phase[o] = ia, this.goNear(o, s, !1));
              continue;
            }
            j[this.kind[o]].siege && this.kind[s] < bt || (this.owner[s] === Nt || this.hostile(t.player, this.owner[s])) && (this.task[o] = Yt, this.tgt[o] = s, this.tgtTile[o] = 0, this.goNear(o, s, !1));
          }
          break;
        }
        case "build": {
          const s = this.own(t).filter((r) => this.kind[r] === pt.villager), o = dt[It[t.key]];
          if (!s.length || !o?.buildable || o.era > a.era || !this.canAfford(t.player, o.cost) || !this.canPlace(t.player, t.key, t.tx, t.tz) || o.maravilha && this.temMaravilha(t.player)) return;
          this.pay(t.player, o.cost);
          const i = this.spawnBuilding(t.player, t.key, t.tx, t.tz, !1);
          for (const r of s)
            this.task[r] = le, this.tgt[r] = i, this.tgtTile[r] = 0, this.goNear(r, i, !1);
          break;
        }
        case "train": {
          const s = t.building;
          if (!this.isBuilding(s) || this.owner[s] !== t.player || !this.done[s] || !Ur(this.bdef(s), a.era).includes(t.key) || this.queue[s].length >= 5) return;
          const i = j[pt[t.key]];
          if (!this.canAfford(t.player, i.cost) || i.max && this.quantos(t.player, pt[t.key]) >= i.max) return;
          this.pay(t.player, i.cost), this.queue[s].push(pt[t.key]);
          break;
        }
        case "cancel": {
          const s = t.building;
          if (!this.isBuilding(s) || this.owner[s] !== t.player || !this.queue[s].length) return;
          const o = this.queue[s].pop();
          this.refund(t.player, o >= Be ? Aa[o - Be].cost : j[o].cost), this.queue[s].length || (this.work[s] = 0);
          break;
        }
        case "ageup": {
          const s = t.building, o = ta[a.era];
          if (!o || a.era >= Hr || a.aging || !this.isBuilding(s) || this.owner[s] !== t.player || this.bdef(s).key !== "center" || this.eraBuildingTypes(t.player) < 2 || !this.canAfford(t.player, o.cost)) return;
          this.pay(t.player, o.cost), a.aging = o.time * 10, a.agingB = s;
          break;
        }
        case "rally":
          this.isBuilding(t.building) && this.owner[t.building] === t.player && (this.rallyX[t.building] = t.x, this.rallyZ[t.building] = t.z);
          break;
        case "research": {
          const s = t.building, o = ci[t.key], i = Aa[o];
          if (!i || !this.isBuilding(s) || this.owner[s] !== t.player || !this.done[s] || !(this.bdef(s).research ?? []).includes(t.key) || a.era < 2 || this.hasTech(t.player, t.key) || this.techQueued(t.player, o) || i.needs && !this.hasTech(t.player, i.needs) || this.queue[s].length >= 5 || !this.canAfford(t.player, i.cost)) return;
          this.pay(t.player, i.cost), this.queue[s].push(Be + o);
          break;
        }
        case "trade": {
          const s = t.building;
          if (!this.isBuilding(s) || this.owner[s] !== t.player || !this.done[s] || !this.bdef(s).market || t.give === t.get || !ms.includes(t.give) || !ms.includes(t.get) || (t.give === "coins" || t.get === "coins") && a.era < se || a.res[t.give] < is.give * 100) return;
          a.res[t.give] -= is.give * 100, a.res[t.get] += this.troca(s, t.player) * 100;
          break;
        }
        case "ia":
          a.ai = !0;
          break;
        // M6: o computador assume (a IA continua de onde a tribo estava)
        case "road": {
          const s = dt[It.road], o = this.own(t).filter((r) => this.kind[r] === pt.villager);
          if (s.era > a.era || !o.length || !this.canAfford(t.player, s.cost)) return;
          const i = [];
          for (const r of t.tiles.slice(0, oa)) {
            const n = r % this.size, l = (r - n) / this.size;
            if (r < 0 || r >= this.size * this.size || !this.canPlace(t.player, "road", n, l)) continue;
            const c = this.spawnBuilding(t.player, "road", n, l, !1);
            this.aPagar[c] = 1, i.push(c);
          }
          if (!i.length) return;
          for (const r of o)
            this.task[r] = le, this.tgt[r] = i[0], this.tgtTile[r] = 0, this.goNear(r, i[0], !1);
          break;
        }
        case "wall": {
          const s = this.muroDaEra(a.era), o = this.own(t).filter((n) => this.kind[n] === pt.villager);
          if (!s || !o.length) return;
          const i = dt[It[s]], r = [];
          if (!this.canAfford(t.player, i.cost)) return;
          for (const n of t.tiles.slice(0, oa)) {
            const l = n % this.size, c = (n - l) / this.size;
            if (n < 0 || n >= this.size * this.size || !this.canPlace(t.player, s, l, c)) continue;
            const d = this.spawnBuilding(t.player, s, l, c, !1);
            this.aPagar[d] = 1, r.push(d);
          }
          if (!r.length) return;
          for (const n of o)
            this.task[n] = le, this.tgt[n] = r[0], this.tgtTile[n] = 0, this.goNear(n, r[0], !1);
          break;
        }
      }
    }
  }
  orderMove(t, a, s) {
    if (!t.length) return;
    const o = this.owner[t[0]], i = this.bloqueioDe(o), r = this.size, n = this.nearestFree(Math.min(r - 1, Math.max(0, a >> 8)), Math.min(r - 1, Math.max(0, s >> 8)), o);
    if (n < 0) return;
    if (t.length === 1) {
      this.goPoint(t[0], a, s);
      return;
    }
    const l = i[(s >> 8) * r + (a >> 8)], c = l ? n % r * Z + 128 : a, d = l ? Math.floor(n / r) * Z + 128 : s;
    t.sort((u, m) => {
      const b = (this.x[u] - c) ** 2 + (this.z[u] - d) ** 2, y = (this.x[m] - c) ** 2 + (this.z[m] - d) ** 2;
      return b - y || u - m;
    });
    const h = this.buildFlow(n, t, o);
    let f = 0;
    for (const u of t) {
      let m = c, b = d;
      for (; f < Bs.length; ) {
        const [y, k] = Bs[f++], M = c + y * 218, x = d + k * 218;
        if (!this.blockedAt(M, x, o) && !this.ehMuro((x >> 8) * r + (M >> 8))) {
          m = M, b = x;
          break;
        }
      }
      this.slotX[u] = m, this.slotZ[u] = b, this.state[u] = ge, this.field[u] = h, this.path[u] = null, this.stuck[u] = 0, this.best[u] = 2147483647;
    }
  }
  buildFlow(t, a, s) {
    const o = this.size, i = o * o, r = new gu(t, i), n = r.dist, l = this.bloqueioDe(s), c = /* @__PURE__ */ new Set();
    for (const b of a) c.add((this.z[b] >> 8) * o + (this.x[b] >> 8));
    const d = this.aHeap;
    let h = 0;
    const f = (b) => {
      let y = h++;
      for (d[y] = b; y > 0; ) {
        const k = y - 1 >> 1;
        if (d[k] <= d[y]) break;
        const M = d[k];
        d[k] = d[y], d[y] = M, y = k;
      }
    }, u = () => {
      const b = d[0];
      d[0] = d[--h];
      let y = 0;
      for (; ; ) {
        const k = y * 2 + 1, M = k + 1;
        let x = y;
        if (k < h && d[k] < d[x] && (x = k), M < h && d[M] < d[x] && (x = M), x === y) break;
        const z = d[x];
        d[x] = d[y], d[y] = z, y = x;
      }
      return b;
    };
    n[t] = 0, f(t);
    let m = a.length ? c.size : -1;
    for (; h > 0; ) {
      const b = u(), y = b % 65536, k = (b - y) / 65536;
      if (k > n[y]) continue;
      if (m > 0 && c.has(y) && (c.delete(y), --m <= 0 && k > 400))
        break;
      const M = y % o, x = (y - M) / o;
      for (let z = 0; z < 8; z++) {
        const A = M + Eo[z], T = x + Po[z];
        if (A < 0 || T < 0 || A >= o || T >= o) continue;
        const C = T * o + A;
        if (l[C] || z >= 4 && (l[x * o + A] || l[T * o + M])) continue;
        const S = k + Nn[z];
        S < n[C] && (n[C] = S, f(S * 65536 + C));
      }
    }
    return r;
  }
  // ── passo ──
  step() {
    if (this.outcome !== "playing" && this.players.every((t) => !t.ai || t.defeated), this.px.set(this.x), this.pz.set(this.z), this.nodesTick = 0, this.overBudget = !1, this.pending.length) {
      const t = this.pending.filter((a) => a.at <= this.tick).sort((a, s) => s.ext - a.ext || a.seq - s.seq);
      this.pending = this.pending.filter((a) => a.at > this.tick);
      for (const a of t) this.apply(a);
      if (this.onApplied) {
        const a = t.filter((s) => s.ext);
        a.length && this.onApplied(this.tick, a);
      }
    }
    this.buildHash(), Jh(this), sh(this), this.saiDoMuro(), this.moveUnits(), this.separate(), this.tick % 2 === 0 && this.updateFog(), this.tick++;
  }
  speedOf(t) {
    const a = j[this.kind[t]], s = Math.round((this.fast[t] && a.animal ? a.animal.run : a.speed) * Z / 10);
    return this.testudo[t] ? Math.round(s * 55 / 100) : s;
  }
  // M4: a tartaruga anda devagar
  moveUnits() {
    const t = this.size;
    for (let a = 0; a < this.top; a++) {
      if (!this.alive[a] || this.state[a] !== ge || this.kind[a] >= St) continue;
      const s = this.x[a], o = this.z[a], i = this.owner[a], r = this.bloqueioDe(i);
      let n = this.speedOf(a);
      this.estrada[(o >> 8) * t + (s >> 8)] && (n += n >> 1);
      let l = this.slotX[a], c = this.slotZ[a];
      const d = this.path[a];
      if (d && this.pathI[a] < d.length) {
        const T = d[this.pathI[a]], C = T % t * Z + 128, S = Math.floor(T / t) * Z + 128;
        Math.abs(C - s) + Math.abs(S - o) < 110 && this.pathI[a] < d.length - 1 && this.pathI[a]++, (this.pathI[a] < d.length - 1 || Math.abs(C - s) + Math.abs(S - o) >= 110) && (l = C, c = S), this.pathI[a] === d.length - 1 && Math.abs(C - s) + Math.abs(S - o) < 110 && (this.path[a] = null, l = this.slotX[a], c = this.slotZ[a]);
      }
      const h = this.slotX[a] - s, f = this.slotZ[a] - o, u = h * h + f * f;
      if (!this.path[a] && u <= n * n) {
        this.x[a] = this.slotX[a], this.z[a] = this.slotZ[a], this.state[a] = Gt, this.field[a] = null;
        continue;
      }
      const m = this.field[a];
      if (m && !this.path[a] && u > 640 * 640) {
        const T = s >> 8, C = o >> 8, S = C * t + T;
        let P = m.dist[S], q = -1, O = -1;
        for (let L = 0; L < 8; L++) {
          const $ = T + Eo[L], R = C + Po[L];
          if ($ < 0 || R < 0 || $ >= t || R >= t) continue;
          const I = R * t + $;
          r[I] || L >= 4 && (r[C * t + $] || r[R * t + T]) || m.dist[I] < P && (P = m.dist[I], q = $, O = R);
        }
        q >= 0 && (l = q * Z + 128, c = O * Z + 128);
      }
      const b = l - s, y = c - o, k = xa(b * b + y * y);
      if (k === 0) {
        this.state[a] = Gt;
        continue;
      }
      const M = Math.min(n, k);
      let x = s + We(b * M, k), z = o + We(y * M, k);
      (this.blockedAt(x, z, i) || this.quina(s, o, x, z, i)) && (this.blockedAt(x, o, i) ? this.blockedAt(s, z, i) ? (x = s, z = o) : x = s : z = o), this.x[a] = x, this.z[a] = z;
      const A = Math.abs(h) + Math.abs(f);
      A + 24 < this.best[a] ? (this.best[a] = A, this.stuck[a] = 0) : this.stuck[a] = Math.min(255, this.stuck[a] + 1), (this.stuck[a] > 30 || this.stuck[a] > 10 && A < 3 * Z && !this.path[a]) && (this.state[a] = Gt, this.field[a] = null, this.path[a] = null);
    }
  }
  buildHash() {
    const t = this.hs, a = this.hashHead, s = this.hashNext;
    a.fill(-1);
    for (let o = 0; o < this.top; o++) {
      if (!this.alive[o] || this.kind[o] >= St) continue;
      const i = Math.min(t - 1, Math.max(0, this.z[o] >> 9)) * t + Math.min(t - 1, Math.max(0, this.x[o] >> 9));
      s[o] = a[i], a[i] = o;
    }
  }
  /** chama fn para cada unidade a até r tiles de (x, z) (usa a grade do tick) */
  near(t, a, s, o) {
    const i = this.hs, r = Math.max(0, (t >> 9) - Math.ceil(s / 2)), n = Math.min(i - 1, (t >> 9) + Math.ceil(s / 2)), l = Math.max(0, (a >> 9) - Math.ceil(s / 2)), c = Math.min(i - 1, (a >> 9) + Math.ceil(s / 2)), d = s * Z * (s * Z);
    for (let h = l; h <= c; h++) for (let f = r; f <= n; f++) for (let u = this.hashHead[h * i + f]; u !== -1; u = this.hashNext[u]) {
      const m = this.x[u] - t, b = this.z[u] - a;
      m * m + b * b <= d && this.alive[u] && o(u);
    }
  }
  separate() {
    const t = this.hs, a = this.hashHead, s = this.hashNext;
    this.buildHash();
    for (let o = 0; o < this.top; o++)
      this.pushX[o] = 0, this.pushZ[o] = 0;
    for (let o = 0; o < this.top; o++) {
      if (!this.isUnit(o)) continue;
      const i = Math.round(j[this.kind[o]].radius * Z), r = this.x[o] >> 9, n = this.z[o] >> 9;
      for (let l = -1; l <= 1; l++) for (let c = -1; c <= 1; c++) {
        const d = r + c, h = n + l;
        if (!(d < 0 || h < 0 || d >= t || h >= t))
          for (let f = a[h * t + d]; f !== -1; f = s[f]) {
            if (f <= o || !this.isUnit(f)) continue;
            const u = Math.round(j[this.kind[f]].radius * Z), m = i + u;
            let b = this.x[f] - this.x[o], y = this.z[f] - this.z[o];
            if (b >= m || b <= -m || y >= m || y <= -m) continue;
            let k = b * b + y * y;
            if (k >= m * m) continue;
            k === 0 && (b = 1 + o % 3, y = 1 + f % 3, k = b * b + y * y);
            const M = xa(k) || 1, x = m - M >> 1, z = We(b * x, M), A = We(y * x, M), T = this.state[o] === ge ? 1 : 2, C = this.state[f] === ge ? 1 : 2;
            this.pushX[o] -= We(z * T, 2), this.pushZ[o] -= We(A * T, 2), this.pushX[f] += We(z * C, 2), this.pushZ[f] += We(A * C, 2);
          }
      }
    }
    for (let o = 0; o < this.top; o++) {
      if (!this.pushX[o] && !this.pushZ[o]) continue;
      const i = this.x[o] + this.pushX[o], r = this.z[o] + this.pushZ[o], n = this.owner[o];
      !this.blockedAt(i, r, n) && !this.quina(this.x[o], this.z[o], i, r, n) ? (this.x[o] = i, this.z[o] = r) : this.blockedAt(i, this.z[o], n) ? this.blockedAt(this.x[o], r, n) || (this.z[o] = r) : this.x[o] = i;
    }
  }
  /** o passo de (x0, z0) a (x1, z1) cruza na diagonal a quina entre dois tiles bloqueados? D41: o empurrão entre quem se
   *  aperta numa árvore passava gente na diagonal, por entre duas pedras que se tocam pela quina, para dentro de um buraco
   *  fechado, e ela nunca mais saía de lá. Os caminhos já não cortam essas quinas; o passo também não corta */
  quina(t, a, s, o, i) {
    return t >> 8 === s >> 8 || a >> 8 === o >> 8 ? !1 : this.blockedAt(s, a, i) && this.blockedAt(t, o, i);
  }
  updateFog() {
    const t = this.size;
    for (let o = 0; o < this.players.length; o++) {
      const i = this.vis[o], r = this.explored[o];
      i.fill(0);
      for (let n = 0; n < this.top; n++) {
        if (!this.alive[n] || this.owner[n] !== o || this.kind[n] === St) continue;
        const l = this.kind[n] >= bt ? this.bdef(n).sight : j[this.kind[n]].sight, c = bu(l), d = this.x[n] >> 8, h = this.z[n] >> 8;
        for (let f = 0; f < c.length; f += 2) {
          const u = d + c[f], m = h + c[f + 1];
          if (u < 0 || m < 0 || u >= t || m >= t) continue;
          const b = m * t + u;
          i[b] = 1, r[b] = 1;
        }
      }
    }
    const a = this.times;
    if (!a) return;
    const s = t * t;
    for (let o = 0; o < a.length; o++) for (let i = o + 1; i < a.length; i++) if (a[o] === a[i]) {
      const r = this.vis[o], n = this.vis[i], l = this.explored[o], c = this.explored[i];
      for (let d = 0; d < s; d++)
        r[d] !== n[d] && (r[d] = n[d] = 1), l[d] !== c[d] && (l[d] = c[d] = 1);
    }
  }
  /** calendário: mês 0 = março */
  get month() {
    return Math.floor(this.tick / ee) % 12;
  }
  get season() {
    return Math.floor(this.month / 3);
  }
  get year() {
    return Math.floor(this.tick / (ee * 12)) + 1;
  }
  drain() {
    const t = this.events;
    return this.events = [], t;
  }
  hash() {
    let t = 2166136261;
    const a = (s) => {
      for (let o = 0; o < 32; o += 8)
        t ^= s >>> o & 255, t = Math.imul(t, 16777619);
    };
    a(this.tick);
    for (let s = 0; s < this.top; s++) this.alive[s] && (a(s), a(this.kind[s]), a(this.owner[s]), a(this.x[s]), a(this.z[s]), a(this.hp[s]), a(this.task[s]), a(this.carry[s]));
    for (const s of this.players) for (const o of os) a(s.res[o]);
    return t >>> 0;
  }
}
function ce(e, t) {
  try {
    window.QG?.evento?.(e, t);
  } catch {
  }
}
const Ln = /* @__PURE__ */ new Set();
function La(e, t) {
  const a = e + JSON.stringify(t);
  Ln.has(a) || (Ln.add(a), ce(e, t));
}
function Gi(e) {
  const t = e / 600;
  return t < 10 ? 10 : t < 20 ? 20 : t < 30 ? 30 : t < 45 ? 45 : t < 60 ? 60 : t < 90 ? 90 : 120;
}
function vu(e) {
  return e < 12 ? 10 : e < 25 ? 20 : e < 35 ? 30 : e < 50 ? 45 : 60;
}
const yu = ["facil", "normal", "dificil"], xu = [5, 15, 30, 60, 90], Ve = (e) => new ue(e), Qt = {
  uTime: { value: 0 },
  uFow: { value: null },
  uFowOn: { value: 1 },
  uWorld: { value: 256 },
  uSnow: { value: 0 },
  uSnowColor: { value: Ve("#f4f7fa") },
  uGrassA: { value: Ve("#6fa84a") },
  uGrassB: { value: Ve("#93c25a") },
  uLeaf: { value: 1 },
  uLeafColor: { value: Ve("#6fae46") },
  uCrop: { value: 0.35 },
  uCropColor: { value: Ve("#86c457") },
  uFlower: { value: 1 },
  uFruit: { value: 1 },
  uShallow: { value: Ve("#5cb8b2") },
  uDeep: { value: Ve("#1f6079") }
}, Ol = `
uniform float uTime; uniform float uLeaf; uniform float uCrop; uniform float uFlower; uniform float uFruit;
varying vec3 vFowW;
#ifdef TERRAIN
attribute vec2 aGrass; varying vec2 vGrass;
#endif
#ifdef WATER
attribute float aDepth; varying float vDepth;
#endif
#ifdef ROAD
attribute vec4 aCell;
#endif`, ku = `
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
  return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }`, Bl = `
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
  vDepth = aDepth;
#endif
#if defined( ROAD ) && defined( USE_INSTANCING )
  // estrada (M3): cada vértice vai para a altura do chão onde está; aCell traz as alturas dos 4 cantos do quadrado do
  // terreno (a mesma conta de heightAt, com a mesma diagonal); a escala em y da instância (obra subindo) não vale para o chão
  { vec4 wp = instanceMatrix * vec4(transformed, 1.0);
    vec2 c0 = floor(instanceMatrix[3].xz / HSTEP) * HSTEP, f = clamp((wp.xz - c0) / HSTEP, 0.0, 1.0);
    float h = f.x + f.y <= 1.0 ? aCell.x + (aCell.y - aCell.x) * f.x + (aCell.z - aCell.x) * f.y
                               : aCell.w + (aCell.z - aCell.w) * (1.0 - f.x) + (aCell.y - aCell.w) * (1.0 - f.y);
    transformed.y += h / max(length(instanceMatrix[1].xyz), 0.001); }
#endif`, Mu = `
  { vec4 w = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    w = instanceMatrix * w;
  #endif
    w = modelMatrix * w; vFowW = w.xyz; }
#ifdef TERRAIN
  vGrass = aGrass;
#endif`, zu = `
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
#endif`, Au = `
#ifndef NO_SNOW
  { vec3 wn = inverseTransformDirection(normal, viewMatrix);
    float up = smoothstep(0.42, 0.82, wn.y);
    float patchy = smoothstep(0.2, 0.62, vn(vFowW.xz * 0.33) * 0.55 + 0.45 * uSnow);
    float s = uSnow * up * patchy * SNOW_K;
  #ifdef TERRAIN
    s *= smoothstep(-0.2, 0.7, vFowW.y);
  #endif
    diffuseColor.rgb = mix(diffuseColor.rgb, uSnowColor, clamp(s, 0.0, 1.0)); }
#endif`, $u = `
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
function xo(e, t = {}) {
  const a = { SNOW_K: "1.0", WIND_AMP: "0.0", WIND_BYH: "false", HSTEP: "2.0", ...t };
  return e.defines = Object.assign(e.defines || {}, a), e.onBeforeCompile = (s) => {
    for (const o in Qt) s.uniforms[o] = Qt[o];
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
` + Ol).replace("#include <begin_vertex>", `#include <begin_vertex>
` + Bl).replace("#include <project_vertex>", `#include <project_vertex>
` + Mu), s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
` + ku).replace("#include <color_fragment>", `#include <color_fragment>
` + zu).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
` + Au).replace("#include <opaque_fragment>", `#include <opaque_fragment>
` + $u);
  }, e.customProgramCacheKey = () => JSON.stringify(a), e;
}
function Dl(e) {
  const t = new nd({ depthPacking: ld });
  return t.defines = { WIND_AMP: "0.0", WIND_BYH: "false", ...e }, t.onBeforeCompile = (a) => {
    for (const s in Qt) a.uniforms[s] = Qt[s];
    a.vertexShader = a.vertexShader.replace("#include <common>", `#include <common>
` + Ol).replace("#include <begin_vertex>", `#include <begin_vertex>
` + Bl);
  }, t.customProgramCacheKey = () => "d" + JSON.stringify(e), t;
}
const he = (e = {}, t = {}) => xo(new Js({ flatShading: !0, ...e }), t);
function Tu(e) {
  const t = e.hn - 1;
  e.hstep;
  const a = e.size, s = new Si(a, a, t, t).rotateX(-Math.PI / 2).translate(a / 2, 0, a / 2), o = s.attributes.position;
  for (let k = 0; k < o.count; k++) o.setY(k, e.heights[k]);
  const i = s.toNonIndexed(), r = i.attributes.position, n = r.count, l = new Float32Array(n * 3), c = new Float32Array(n * 2), d = { bed: [0.42, 0.4, 0.31], sand: [0.82, 0.74, 0.55], rock: [0.55, 0.53, 0.49], rock2: [0.64, 0.61, 0.55] }, h = (k) => new ue().setRGB(k[0], k[1], k[2], Z0), f = Object.fromEntries(Object.entries(d).map(([k, M]) => [k, h(M)])), u = new Ft(), m = new Ft(), b = new Ft();
  for (let k = 0; k < n; k += 3) {
    u.fromBufferAttribute(r, k), m.fromBufferAttribute(r, k + 1), b.fromBufferAttribute(r, k + 2);
    const M = (u.x + m.x + b.x) / 3, x = (u.y + m.y + b.y) / 3, z = (u.z + m.z + b.z) / 3, A = Math.min(a - 1, Math.max(0, Math.floor(M))), T = Math.min(a - 1, Math.max(0, Math.floor(z))), C = e.terrain[T * a + A], S = Math.abs(new Ft().subVectors(b, m).cross(new Ft().subVectors(u, m)).normalize().y), P = 0.93 + (k * 2654435761 >>> 0) / 4294967296 * 0.14, q = Za(M * 0.045, z * 0.045, 5, 2);
    let O = null, L = 0;
    if (x < -0.45) O = f.bed;
    else if (C === di || C === ja || C === wa || x < 0.5) O = f.sand;
    else if (C === Da || S < 0.66) O = x > 6 ? f.rock2 : f.rock;
    else if (C === ha && x > Ei - 0.3) O = f.rock2;
    else {
      L = 1;
      const $ = 0.86 + q * 0.3 - Math.min(1, Math.max(0, (x - 4) / 12)) * 0.08;
      O = new ue($, $, $);
    }
    for (let $ = 0; $ < 3; $++) {
      const R = (k + $) * 3;
      l[R] = O.r * P, l[R + 1] = O.g * P, l[R + 2] = O.b * P, c[(k + $) * 2] = L, c[(k + $) * 2 + 1] = q;
    }
  }
  i.setAttribute("color", new sa(l, 3)), i.setAttribute("aGrass", new sa(c, 2)), i.computeVertexNormals();
  const y = new va(i, he({ vertexColors: !0 }, { TERRAIN: "" }));
  return y.receiveShadow = !0, y.castShadow = !0, y;
}
function Cu(e) {
  const t = e.size, a = Math.round(t / 1.6), s = new Si(t, t, a, a).rotateX(-Math.PI / 2).translate(t / 2, 0, t / 2), o = s.attributes.position, i = new Float32Array(o.count);
  for (let n = 0; n < o.count; n++) i[n] = -Et(e, o.getX(n), o.getZ(n));
  s.setAttribute("aDepth", new sa(i, 1));
  const r = new va(s, xo(new jr({ color: 16777215, specular: 10475744, shininess: 70, flatShading: !0, transparent: !0, depthWrite: !1 }), { WATER: "", NO_SNOW: "" }));
  return r.receiveShadow = !0, r.renderOrder = 2, r;
}
const xe = Math.PI * 2, jn = new tl(), _n = new Fs(), Hn = new Ft(), Un = new Ft(), Ra = new Ft(), He = new ue();
function p(e = 0, t = 0, a = 0, s = 0, o = 1, i = 1, r = 1, n = 0, l = 0) {
  return jn.set(n, s, l, "YXZ"), _n.setFromEuler(jn), Hn.set(e, t, a), Un.set(o, i, r), new ve().compose(Hn, _n, Un);
}
function Su() {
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
  ], t = new Ua();
  return t.setAttribute("position", new fs(e, 3)), t;
}
const Io = {
  box: new Ie(1, 1, 1).translate(0, 0.5, 0),
  cyl5: new cs(0.5, 0.5, 1, 5).translate(0, 0.5, 0),
  cyl8: new cs(0.5, 0.5, 1, 8).translate(0, 0.5, 0),
  cyl12: new cs(0.5, 0.5, 1, 12).translate(0, 0.5, 0),
  cone4: new lr(0.5, 1, 4).translate(0, 0.5, 0),
  cone7: new lr(0.5, 1, 7).translate(0, 0.5, 0),
  ico: new Q0(0.5, 0),
  dode: new cd(0.5, 0),
  prism: Su(),
  hemi: new ni(0.5, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2)
  // meia esfera (cúpula), base em y = 0
}, ss = {};
for (const e in Io) ss[e] = Io[e].index ? Io[e].toNonIndexed() : Io[e];
const Gn = /* @__PURE__ */ new Map();
function Ri(e, t, a, s) {
  const o = [e, t, a, s].join("/");
  let i = Gn.get(o);
  if (!i) {
    const r = new dd(), n = e / 2;
    r.moveTo(-n, 0), r.lineTo(-a, 0), r.lineTo(-a, s), r.absarc(0, s, a, Math.PI, 0, !0), r.lineTo(a, 0), r.lineTo(n, 0), r.lineTo(n, t), r.lineTo(-n, t), r.lineTo(-n, 0);
    const l = new hd(r, { depth: 1, bevelEnabled: !1, curveSegments: 6 }).translate(0, 0, -0.5);
    i = l.index ? l.toNonIndexed() : l, Gn.set(o, i);
  }
  return i;
}
class Ga {
  constructor(t = Math.random) {
    v(this, "pos", []);
    v(this, "col", []);
    this.rand = t;
  }
  add(t, a, s, o = 0.06) {
    const i = ss[t], r = i.attributes.position;
    He.set(a);
    const n = 1 + (this.rand() - 0.5) * o;
    for (let l = 0; l < r.count; l++)
      Ra.fromBufferAttribute(r, l).applyMatrix4(s), this.pos.push(Ra.x, Ra.y, Ra.z), this.col.push(He.r * n, He.g * n, He.b * n);
    return this;
  }
  /** uma geometria qualquer (sem índice), como as peças de PRIM */
  addGeo(t, a, s, o = 0.06) {
    const i = t.attributes.position;
    He.set(a);
    const r = 1 + (this.rand() - 0.5) * o;
    for (let n = 0; n < i.count; n++)
      Ra.fromBufferAttribute(i, n).applyMatrix4(s), this.pos.push(Ra.x, Ra.y, Ra.z), this.col.push(He.r * r, He.g * r, He.b * r);
    return this;
  }
  /** polígono plano (convexo), em leque; vira para cima (+y) qualquer que seja a ordem dos pontos */
  poly(t, a, s = 0.06) {
    if (a.length < 3) return this;
    He.set(t);
    const o = 1 + (this.rand() - 0.5) * s, [i, r, n] = a, c = (r[2] - i[2]) * (n[0] - i[0]) - (r[0] - i[0]) * (n[2] - i[2]) >= 0 ? a : a.slice().reverse();
    for (let d = 1; d + 1 < c.length; d++) for (const h of [c[0], c[d], c[d + 1]])
      this.pos.push(h[0], h[1], h[2]), this.col.push(He.r * o, He.g * o, He.b * o);
    return this;
  }
  build() {
    const t = new Ua();
    return t.setAttribute("position", new fs(this.pos, 3)), t.setAttribute("color", new fs(this.col, 3)), t.computeVertexNormals(), t.computeBoundingSphere(), t;
  }
}
const ct = (e) => {
  const t = new Ga();
  return e(t), t.build();
};
function _a(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 | 0;
    let a = Math.imul(t ^ t >>> 15, 1 | t);
    return a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a, ((a ^ a >>> 14) >>> 0) / 4294967296;
  };
}
const qo = new ve().makeScale(0, 0, 0);
function Eu(e) {
  const t = new ks(), a = _a(e.seed * 7 + 1), s = e.size, o = {
    oakT: ct(($) => {
      $.add("cyl5", "#6b4a32", p(0, 0, 0, 0, 0.36, 1.8, 0.36)), $.add("cyl5", "#634430", p(0.12, 1.1, 0, 0, 0.14, 0.8, 0.14, 0, -0.9));
    }),
    oakC: ct(($) => {
      $.add("ico", "#ffffff", p(0, 0, 0, 0, 2.4, 2, 2.4)), $.add("ico", "#e6e6e6", p(0.75, -0.3, 0.3, 0.6, 1.6, 1.35, 1.6)), $.add("ico", "#f3f3f3", p(-0.65, 0.15, -0.45, 1.2, 1.7, 1.45, 1.7));
    }),
    pineT: ct(($) => {
      $.add("cyl5", "#6e4d36", p(0, 0, 0, 0, 0.3, 2.3, 0.3, 0, 0.07)), $.add("cyl5", "#6e4d36", p(-0.15, 2.18, 0, 0, 0.24, 1.4, 0.24, 0, -0.2));
    }),
    // começa no topo da parte de baixo (antes ficava um degrau)
    pineC: ct(($) => {
      $.add("ico", "#ffffff", p(0, 0, 0, 0, 3.7, 1.15, 3.5)), $.add("ico", "#e8e8e8", p(0.45, 0.4, 0.2, 0.5, 2.5, 0.85, 2.4));
    }),
    firT: ct(($) => $.add("cyl5", "#5d4330", p(0, 0, 0, 0, 0.26, 0.9, 0.26))),
    firC: ct(($) => {
      $.add("cone7", "#ffffff", p(0, 0.6, 0, 0, 2.3, 1.9, 2.3)), $.add("cone7", "#ececec", p(0, 1.55, 0, 0.4, 1.75, 1.7, 1.75)), $.add("cone7", "#f6f6f6", p(0, 2.4, 0, 0.8, 1.2, 1.5, 1.2));
    })
  }, i = he({ vertexColors: !0 }), r = [
    { kind: ll, t: o.oakT, c: o.oakC, mat: he({ vertexColors: !0 }, { LEAF: "", CANOPY: "", WIND: "", WIND_AMP: "0.07" }), cy: 2.35, depth: { CANOPY: "", WIND: "", WIND_AMP: "0.07" }, s: 0.55 },
    { kind: dr, t: o.pineT, c: o.pineC, mat: he({ vertexColors: !0, color: "#56803e" }, { WIND: "", WIND_AMP: "0.05" }), cy: 3.45, depth: null, s: 0.5 },
    { kind: cl, t: o.firT, c: o.firC, mat: he({ vertexColors: !0, color: "#3e6a42" }, { WIND: "", WIND_AMP: "0.02", WIND_BYH: "true" }), cy: 0, depth: null, s: 0.5 }
  ], n = [], l = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), d = 3, h = ($, R) => Math.min(d - 1, Math.floor($ / s * d)) * d + Math.min(d - 1, Math.floor(R / s * d));
  for (const $ of r) {
    const R = [];
    for (let _ = 0; _ < s * s; _++) e.tree[_] === $.kind && R.push(_);
    for (let _ = R.length - 1; _ > 0; _--) {
      const N = Math.floor(a() * (_ + 1)), B = R[_];
      R[_] = R[N], R[N] = B;
    }
    const I = Array.from({ length: d * d }, () => []);
    for (const _ of R) {
      const N = _ % s + 0.5 + (a() - 0.5) * 0.4, B = Math.floor(_ / s) + 0.5 + (a() - 0.5) * 0.4, w = Et(e, N, B), J = $.s * (0.85 + a() * 0.45), it = a() * xe;
      I[h(N, B)].push({ mt: p(N, w - 0.1, B, it, J, J, J), mc: p(N, w - 0.1 + $.cy * J, B, it, J, J, J), c: new ue(0.85 + a() * 0.3, 0.85 + a() * 0.3, 0.8 + a() * 0.25), k: _ });
    }
    for (const _ of I) {
      if (!_.length) continue;
      const N = new Xt($.t, i, _.length), B = new Xt($.c, $.mat, _.length);
      _.forEach((w, J) => {
        N.setMatrixAt(J, w.mt), B.setMatrixAt(J, w.mc), B.setColorAt(J, w.c), l.set(w.k, { t: N, c: B, i: J });
      });
      for (const w of [N, B])
        w.castShadow = !0, w.receiveShadow = !0, w.computeBoundingSphere(), t.add(w);
      $.depth && (B.customDepthMaterial = Dl($.depth)), n.push({ t: N, c: B, n: _.length });
    }
  }
  const f = [], u = ($, R, I, _, N = !0) => {
    const B = new Xt(ss.dode, he(), Math.max(1, $.length * _));
    let w = 0;
    for (const J of $) for (let it = 0; it < _; it++) {
      const Mt = J.x + 0.5 + (a() - 0.5) * 0.7, zt = J.z + 0.5 + (a() - 0.5) * 0.7, qt = I * (0.6 + a() * 0.6);
      if (B.setMatrixAt(w, p(Mt, Et(e, Mt, zt) + qt * 0.15, zt, a() * xe, qt, qt * (0.55 + a() * 0.4), qt, a() * 0.5, a() * 0.5)), N) {
        const Jt = J.z * s + J.x, Lt = c.get(Jt) ?? [];
        Lt.push({ m: B, i: w }), c.set(Jt, Lt);
      }
      B.setColorAt(w++, new ue(R).multiplyScalar(0.85 + a() * 0.3));
    }
    return B.count = w, B.castShadow = B.receiveShadow = !0, B.computeBoundingSphere(), t.add(B), B;
  };
  u(e.res.filter(($) => $.kind === na), "#c4bdae", 0.75, 2);
  const m = e.res.filter(($) => $.kind === Le);
  f.push(u(m, "#7a6a58", 0.7, 2), u(m, "#4fa58a", 0.32, 2));
  const b = [], y = e.res.filter(($) => $.kind === qe);
  if (y.length) {
    const $ = new Xt(ss.dode, he(), y.length * 2), R = new Xt(ss.dode, xo(new jr({ color: "#ffffff", specular: "#ffffff", shininess: 90, emissive: "#3c3f44", flatShading: !0 })), y.length * 2 * 3);
    let I = 0, _ = 0;
    for (const N of y) {
      const B = N.z * s + N.x, w = c.get(B) ?? [];
      for (let J = 0; J < 2; J++) {
        const it = N.x + 0.5 + (a() - 0.5) * 0.6, Mt = N.z + 0.5 + (a() - 0.5) * 0.6, zt = 0.7 * (0.65 + a() * 0.5), qt = zt * (0.6 + a() * 0.3), Jt = Et(e, it, Mt);
        $.setMatrixAt(I, p(it, Jt + qt * 0.18, Mt, a() * xe, zt, qt, zt, a() * 0.4, a() * 0.4)), $.setColorAt(I, new ue("#8e9198").multiplyScalar(0.88 + a() * 0.24)), w.push({ m: $, i: I }), I++;
        for (let Lt = 0; Lt < 3; Lt++) {
          const ht = a() * xe, tt = 0.25 + a() * 0.45, lt = zt * 0.42, ke = it + Math.cos(ht) * lt * (1 - tt * 0.6), Re = Mt + Math.sin(ht) * lt * (1 - tt * 0.6), Vt = Jt + qt * 0.18 + qt * 0.5 * tt;
          R.setMatrixAt(_, p(ke, Vt, Re, -ht, zt * 0.13, zt * 0.08, zt * (0.42 + a() * 0.25), (a() - 0.5) * 0.6, (a() - 0.5) * 0.5)), R.setColorAt(_, new ue("#f4f6fa").multiplyScalar(0.92 + a() * 0.1)), w.push({ m: R, i: _ }), _++;
        }
      }
      c.set(B, w);
    }
    for (const N of [$, R])
      N.count = N === $ ? I : _, N.castShadow = N.receiveShadow = !0, N.computeBoundingSphere(), t.add(N), b.push(N);
  }
  const k = e.res.filter(($) => $.kind === Ee), M = new Xt(ss.ico, he({ color: "#4f7f3a" }, { WIND: "", WIND_AMP: "0.03" }), Math.max(1, k.length)), x = new Xt(ss.ico, he({ color: "#c0303a" }, { NO_SNOW: "", FRUIT: "" }), Math.max(1, k.length * 6)), z = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map();
  k.forEach(($, R) => {
    const I = $.x + 0.5, _ = $.z + 0.5, N = Et(e, I, _);
    M.setMatrixAt(R, p(I, N + 0.35, _, a() * xe, 1.05, 0.85, 1.05));
    const B = [];
    for (let w = 0; w < 6; w++) {
      const J = a() * xe, it = p(I + Math.cos(J) * 0.45, N + 0.35 + a() * 0.35, _ + Math.sin(J) * 0.45, 0, 0.11, 0.11, 0.11);
      x.setMatrixAt(R * 6 + w, it), B.push(it);
    }
    z.set($.z * s + $.x, B), A.set($.z * s + $.x, R * 6);
  });
  for (const $ of [M, x])
    $.castShadow = !0, $.computeBoundingSphere(), t.add($);
  const T = ct(($) => {
    for (let R = 0; R < 3; R++) $.add("cone4", "#ffffff", p((R - 1) * 0.12, 0, R % 2 * 0.1, R * 2, 0.14, 0.5 + R * 0.08, 0.14, (R - 1) * 0.3, (R - 1) * 0.25), 0.15);
  }), C = [];
  for (let $ = 0; $ < 3e4 && C.length < 3200; $++) {
    const R = a() * s, I = a() * s, _ = Math.floor(I) * s + Math.floor(R), N = e.terrain[_];
    if (N !== Oa && N !== ha || e.tree[_]) continue;
    const B = Et(e, R, I);
    B < 0.7 || B > 14 || N === ha && B > Ei - 0.3 || C.push(p(R, B - 0.02, I, a() * xe, 0.6 + a() * 0.6, 0.5 + a() * 0.6, 0.6 + a() * 0.6));
  }
  const S = new Xt(T, he({ vertexColors: !0 }, { GRASSTUFT: "", WIND: "", WIND_AMP: "0.08", WIND_BYH: "true", SNOW_K: "0.6" }), Math.max(1, C.length));
  C.forEach(($, R) => {
    S.setMatrixAt(R, $), S.setColorAt(R, new ue(0.85 + a() * 0.3, 0.85 + a() * 0.3, 0.85 + a() * 0.3));
  }), S.receiveShadow = !0, S.computeBoundingSphere(), t.add(S);
  const P = ($, R) => {
    for (const I of n) I.t.count = I.c.count = Math.floor(I.n * $);
    S.count = Math.floor(C.length * R);
  }, q = ($) => {
    const R = l.get($);
    R && (R.t.setMatrixAt(R.i, qo), R.c.setMatrixAt(R.i, qo), R.t.instanceMatrix.needsUpdate = R.c.instanceMatrix.needsUpdate = !0, l.delete($));
  }, O = ($) => {
    L($, !1);
    const R = c.get($);
    if (R) {
      for (const { m: I, i: _ } of R)
        I.setMatrixAt(_, qo), I.instanceMatrix.needsUpdate = !0;
      c.delete($);
    }
  }, L = ($, R) => {
    const I = z.get($), _ = A.get($);
    !I || _ === void 0 || (I.forEach((N, B) => x.setMatrixAt(_ + B, R ? N : qo)), x.instanceMatrix.needsUpdate = !0);
  };
  return { group: t, trees: n, metal: f, silver: b, tufts: S, setDensity: P, removeTree: q, removeRes: O, setBerries: L };
}
function Pu(e, t = !1) {
  const a = e[0].index !== null, s = new Set(Object.keys(e[0].attributes)), o = new Set(Object.keys(e[0].morphAttributes)), i = {}, r = {}, n = e[0].morphTargetsRelative, l = new Ua();
  let c = 0;
  for (let d = 0; d < e.length; ++d) {
    const h = e[d];
    let f = 0;
    if (a !== (h.index !== null))
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + d + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."), null;
    for (const u in h.attributes) {
      if (!s.has(u))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + d + '. All geometries must have compatible attributes; make sure "' + u + '" attribute exists among all geometries, or in none of them.'), null;
      i[u] === void 0 && (i[u] = []), i[u].push(h.attributes[u]), f++;
    }
    if (f !== s.size)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + d + ". Make sure all geometries have the same number of attributes."), null;
    if (n !== h.morphTargetsRelative)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + d + ". .morphTargetsRelative must be consistent throughout all geometries."), null;
    for (const u in h.morphAttributes) {
      if (!o.has(u))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + d + ".  .morphAttributes must be consistent throughout all geometries."), null;
      r[u] === void 0 && (r[u] = []), r[u].push(h.morphAttributes[u]);
    }
    if (t) {
      let u;
      if (a)
        u = h.index.count;
      else if (h.attributes.position !== void 0)
        u = h.attributes.position.count;
      else
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + d + ". The geometry must have either an index or a position attribute"), null;
      l.addGroup(c, u, d), c += u;
    }
  }
  if (a) {
    let d = 0;
    const h = [];
    for (let f = 0; f < e.length; ++f) {
      const u = e[f].index;
      for (let m = 0; m < u.count; ++m)
        h.push(u.getX(m) + d);
      d += e[f].attributes.position.count;
    }
    l.setIndex(h);
  }
  for (const d in i) {
    const h = Wn(i[d]);
    if (!h)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + d + " attribute."), null;
    l.setAttribute(d, h);
  }
  for (const d in r) {
    const h = r[d][0].length;
    if (h === 0) break;
    l.morphAttributes = l.morphAttributes || {}, l.morphAttributes[d] = [];
    for (let f = 0; f < h; ++f) {
      const u = [];
      for (let b = 0; b < r[d].length; ++b)
        u.push(r[d][b][f]);
      const m = Wn(u);
      if (!m)
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + d + " morphAttribute."), null;
      l.morphAttributes[d].push(m);
    }
  }
  return l;
}
function Wn(e) {
  let t, a, s, o = -1, i = 0;
  for (let c = 0; c < e.length; ++c) {
    const d = e[c];
    if (t === void 0 && (t = d.array.constructor), t !== d.array.constructor)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."), null;
    if (a === void 0 && (a = d.itemSize), a !== d.itemSize)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."), null;
    if (s === void 0 && (s = d.normalized), s !== d.normalized)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."), null;
    if (o === -1 && (o = d.gpuType), o !== d.gpuType)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."), null;
    i += d.count * a;
  }
  const r = new t(i), n = new sa(r, a, s);
  let l = 0;
  for (let c = 0; c < e.length; ++c) {
    const d = e[c];
    if (d.isInterleavedBufferAttribute) {
      const h = l / a;
      for (let f = 0, u = d.count; f < u; f++)
        for (let m = 0; m < a; m++) {
          const b = d.getComponent(f, m);
          n.setComponent(f + h, m, b);
        }
    } else
      r.set(d.array, l);
    l += d.count * a;
  }
  return o !== void 0 && (n.gpuType = o), n;
}
const Qe = {
  emit: (e, t, a, s) => {
  }
}, Ue = new ve().makeScale(0, 0, 0), Vn = ["#e3b98f", "#d1a074", "#b98559", "#9a6a45"], Kn = ["#2a1c12", "#3b2817", "#5a3a1e", "#1f1a17", "#6b4a2a"], Iu = ["#7b5634", "#8d6a43", "#6a4a2c", "#9a7a55"], Xn = ["#b9a27a", "#a08a5c", "#8f7a52", "#c8b48a"], qu = ["#d9a43a", "#7a5634", "#bdb6a8", "#4f9c85", "#c3cfdc"], Wi = ["spear", "club", "axe", "pick", "mallet", "bow", "arrow", "sword", "sling"], Oe = "#b5813e", pa = "#6e4f37", Ye = "#8a6545", Ru = ["#ddd0b4", "#cdbb98", "#c4ab8a", "#e3d9c3"];
function Qr(e) {
  const t = [], a = [], s = new ue();
  for (const [i, r] of e) {
    const n = i.index ? i.toNonIndexed() : i, l = n.attributes.position.array;
    s.set(r);
    for (let c = 0; c < l.length; c += 3)
      t.push(l[c], l[c + 1], l[c + 2]), a.push(s.r, s.g, s.b);
  }
  const o = new Ua();
  return o.setAttribute("position", new fs(t, 3)), o.setAttribute("color", new fs(a, 3)), o.computeVertexNormals(), o;
}
const Vi = {
  leg: new Ie(0.12, 0.44, 0.13).translate(0, -0.22, 0),
  skirt: new cs(0.17, 0.22, 0.26, 8).translate(0, -0.13, 0),
  torso: new Ie(0.34, 0.42, 0.22).translate(0, 0.21, 0),
  arm: new Ie(0.09, 0.38, 0.09).translate(0, -0.19, 0),
  head: new Q0(0.13, 0),
  // cabelo no alto, dos lados e atrás; o rosto (frente, +z) fica à mostra. As duas partes se encontram sem sobrepor
  hair: Pu([new ni(0.142, 8, 2, 0, Math.PI * 2, 0, Math.PI * 0.36), new ni(0.142, 6, 2, Math.PI * 0.75, Math.PI * 1.5, Math.PI * 0.36, Math.PI * 0.26)]),
  shield: new cs(0.24, 0.24, 0.05, 10).rotateX(Math.PI / 2),
  spear: ct((e) => {
    e.add("cyl5", "#7a5a3c", p(0, -0.55, 0, 0, 0.04, 1.75, 0.04), 0), e.add("cone4", "#9a948a", p(0, 1.2, 0, 0, 0.07, 0.2, 0.07), 0);
  }),
  club: ct((e) => {
    e.add("cyl5", "#6b4a2f", p(0, -0.1, 0, 0, 0.05, 0.5, 0.05), 0), e.add("cyl5", "#5a3d27", p(0, 0.35, 0, 0, 0.12, 0.3, 0.12), 0);
  }),
  axe: ct((e) => {
    e.add("cyl5", "#7a5a3c", p(0, -0.08, 0, 0, 0.045, 0.66, 0.045), 0), e.add("box", "#8d8a85", p(0, 0.43, 0.07, 0, 0.045, 0.14, 0.15), 0), e.add("box", "#b9b4aa", p(0, 0.44, 0.15, 0, 0.03, 0.12, 0.03), 0);
  }),
  pick: ct((e) => {
    e.add("cyl5", "#7a5a3c", p(0, -0.08, 0, 0, 0.045, 0.7, 0.045), 0), e.add("box", "#8d8a85", p(0, 0.55, 0.02, 0, 0.055, 0.06, 0.24), 0), e.add("cone4", "#a29d94", p(0, 0.58, 0.14, 0, 0.06, 0.13, 0.06, Math.PI / 2), 0);
  }),
  // arco pouco curvo (como um arco de verdade): empunhadura na origem, barriga para a frente, corda para trás
  mallet: ct((e) => {
    e.add("cyl5", "#7a5a3c", p(0, -0.08, 0, 0, 0.045, 0.62, 0.045), 0), e.add("box", "#8d8a85", p(0, 0.45, 0, 0, 0.12, 0.12, 0.26), 0);
  }),
  // flecha encaixada no arco: a ponta vai para +y (o encaixe na corda fica atrás da mão)
  arrow: ct((e) => {
    e.add("cyl5", "#8a6a48", p(0, -0.3, 0, 0, 0.018, 0.66, 0.018), 0), e.add("cone4", "#b9b4aa", p(0, 0.36, 0, 0, 0.045, 0.1, 0.045), 0), e.add("box", "#e8e2d4", p(0, -0.3, 0, 0, 0.012, 0.1, 0.06), 0);
  }),
  bow: Qr([[new el(0.62, 0.02, 4, 10, 1.1).rotateZ(-0.55).rotateY(-Math.PI / 2).translate(0, 0, -0.62), "#6b4a2f"], [new Ie(8e-3, 0.65, 8e-3).translate(0, 0, -0.094), "#ddd6c6"]]),
  // espada curta de bronze: punho na mão, lâmina para +y, o fio para +z
  sword: ct((e) => {
    e.add("cyl5", "#4a3326", p(0, -0.09, 0, 0, 0.045, 0.17, 0.045), 0), e.add("box", Oe, p(0, 0.07, 0, 0, 0.05, 0.04, 0.17), 0), e.add("box", "#c9965a", p(0, 0.1, 0, 0, 0.024, 0.33, 0.075), 0), e.add("cone4", "#c9965a", p(0, 0.43, 0, Math.PI / 4, 0.055, 0.08, 0.055), 0);
  }),
  // funda: duas cordas saindo da mão (+y) e a bolsa de couro com a pedra na ponta
  sling: ct((e) => {
    for (const t of [-1, 1]) e.add("box", "#d8cfb8", p(t * 0.02, 0, 0, 0, 0.01, 0.38, 0.01, 0, -t * 0.05), 0);
    e.add("box", "#7a5634", p(0, 0.36, 0, 0, 0.09, 0.08, 0.06), 0), e.add("dode", "#8f8a80", p(0, 0.4, 0, 0, 0.07, 0.07, 0.07), 0);
  }),
  carry: new Ie(0.26, 0.26, 0.15)
}, Yn = {
  body: new Ie(1, 1, 1),
  neck: new Ie(1, 1, 1).translate(0, 0.5, 0),
  collar: new Ie(1, 1, 1),
  // coleira com a cor do time (cão do jogador)
  head: ct((e) => {
    e.add("box", "#ffffff", p(0, -0.5, 0, 0, 1, 1, 0.65), 0), e.add("box", "#e4e4e4", p(0, -0.42, 0.55, 0, 0.72, 0.66, 0.5), 0);
  }),
  ears: ct((e) => {
    for (const t of [-1, 1]) e.add("cone4", "#ffffff", p(t * 0.07, 0, 0, 0, 0.07, 0.13, 0.05, 0, -t * 0.35), 0);
  }),
  leg: new Ie(1, 1, 1).translate(0, -0.5, 0),
  tail: new Ie(1, 1, 1).translate(0, -0.5, 0),
  antlers: ct((e) => {
    for (const t of [-1, 1])
      e.add("cyl5", "#d8c8a8", p(t * 0.08, 0, 0, 0, 0.035, 0.42, 0.035, 0.25, -t * 0.5), 0), e.add("cyl5", "#d8c8a8", p(t * 0.2, 0.25, 0.04, 0, 0.03, 0.26, 0.03, -0.4, -t * 0.1), 0), e.add("cyl5", "#d8c8a8", p(t * 0.25, 0.3, -0.02, 0, 0.03, 0.22, 0.03, 0.5, -t * 0.9), 0);
  }),
  horns: ct((e) => {
    for (const t of [-1, 1])
      e.add("cyl5", "#e8dcc0", p(t * 0.12, 0, 0.02, 0, 0.06, 0.28, 0.06, 0, -t * 1.3), 0), e.add("cone4", "#3a3530", p(t * 0.36, 0.08, 0.05, 0, 0.07, 0.28, 0.07, 0.5, -t * 0.3), 0);
  }),
  tusks: ct((e) => {
    for (const t of [-1, 1]) e.add("cone4", "#f0eadc", p(t * 0.1, 0, 0, 0, 0.05, 0.14, 0.05, 0, -t * 0.5), 0);
  })
}, Ki = {
  body: ct((e) => {
    for (const t of [-1, 1])
      e.add("box", "#6e4f37", p(t * 0.42, 0.3, 0, 0, 0.1, 0.1, 1.6), 0), e.add("box", "#6e4f37", p(t * 0.42, 0.3, 0.75, 0, 0.1, 0.26, 0.1), 0), e.add("box", "#6e4f37", p(t * 0.42, 0.3, -0.75, 0, 0.1, 0.26, 0.1), 0);
    e.add("box", "#6e4f37", p(0, 0.3, 0.75, 0, 0.94, 0.1, 0.1), 0), e.add("box", "#6e4f37", p(0, 0.3, -0.75, 0, 0.94, 0.1, 0.1), 0);
    for (const t of [-1, 1]) e.add("box", t < 0 ? "#8d6a46" : "#76573a", p(t * 0.26, 0.85, 0, 0, 0.9, 0.05, 1.7, 0, -t * 0.93), 0);
    e.add("box", "#4f3a2a", p(0, 1.16, 0, 0, 0.1, 0.1, 1.76), 0), e.add("prism", "#5e4431", p(0, 0.5, -0.84, 0, 1.04, 0.7, 0.05), 0), e.add("prism", "#5e4431", p(0, 0.85, 0.84, 0, 0.52, 0.35, 0.05), 0);
  }),
  wheel: new cs(0.22, 0.22, 0.08, 9).rotateZ(Math.PI / 2),
  log: ct((e) => {
    e.add("cyl8", "#5e4431", p(0, 0, -0.9, 0, 0.22, 1.85, 0.22, Math.PI / 2), 0), e.add("box", "#b5813e", p(0, -0.14, 0.95, 0, 0.3, 0.28, 0.26), 0), e.add("cone4", "#c9965a", p(0, 0, 1.08, Math.PI / 4, 0.26, 0.2, 0.26, Math.PI / 2), 0);
    for (const t of [-1, 1]) e.add("box", "#d8cfb8", p(0, 0, t * 0.4, 0, 0.02, 0.62, 0.02), 0);
  }),
  cloth: new Ie(0.13, 0.05, 1.5).translate(0, 1.25, 0)
  // faixa na cor do time, na cumeeira
}, Fl = ct((e) => {
  e.add("cyl5", "#7a5a3c", p(0, -0.7, 0, 0, 0.05, 0.6, 0.05), 0), e.add("cone4", "#6f7276", p(0, -0.14, 0, 0, 0.085, 0.14, 0.085), 0), e.add("box", "#5d5f62", p(0, -0.17, 0, 0, 0.06, 0.04, 0.06), 0);
  for (let t = 0; t < 3; t++) {
    const a = t * Math.PI * 2 / 3;
    e.add("box", "#b08a5c", p(Math.sin(a) * 0.04, -0.7, Math.cos(a) * 0.04, a, 0.012, 0.17, 0.07), 0);
  }
}).rotateX(Math.PI / 2), Nl = ct((e) => {
  e.add("dode", "#8f8a80", p(0, 0, -0.2, 0, 0.42, 0.38, 0.4), 0), e.add("dode", "#7f7a71", p(0.06, 0.07, -0.24, 0.6, 0.26, 0.24, 0.26), 0);
}), Ro = "#b9bdc3", Ou = "#7a5a3c", Jn = "#5e4b38", Xi = "#9c6c32", Oo = "#c99350", Zn = (e, t) => Qr([[new Ie(e, e, 1).translate(0, 0, 0.5), t]]), Qn = (e) => ct((t) => {
  t.add("cyl12", "#6b4a2f", p(-0.035, 0, 0, 0, e * 2, 0.07, e * 2, 0, -Math.PI / 2), 0), t.add("cyl12", "#856043", p(-0.04, 0, 0, 0, e * 1.5, 0.08, e * 1.5, 0, -Math.PI / 2), 0), t.add("cyl8", "#4a3526", p(-0.06, 0, 0, 0, 0.09, 0.12, 0.09, 0, -Math.PI / 2), 0);
}), t0 = {
  // armas (a mão na origem, o cabo para +y, a ponta ou o fio para +y/+z, como as ferramentas)
  // lança longa (hasta): a mão a uns 40% do comprimento (de perto a estocada não deixa um cabo enorme para trás); em pé, ela
  // sobe na mão até o conto encostar no chão (HASTA_UP)
  hasta: ct((e) => {
    e.add("cyl5", Ou, p(0, -0.95, 0, 0, 0.042, 2.3, 0.042), 0), e.add("cone4", "#b8b4aa", p(0, 1.33, 0, 0, 0.085, 0.29, 0.085), 0), e.add("cone4", Oe, p(0, -0.95, 0, 0, 0.05, 0.1, 0.05, Math.PI), 0);
  }),
  javelin: ct((e) => {
    e.add("cyl5", "#8a6a48", p(0, -0.45, 0, 0, 0.03, 1.42, 0.03), 0), e.add("cyl5", "#8d9096", p(0, 0.9, 0, 0, 0.018, 0.16, 0.018), 0), e.add("cone4", "#a9adb3", p(0, 1.04, 0, 0, 0.05, 0.16, 0.05), 0);
  }),
  gladius: ct((e) => {
    e.add("ico", "#8a6a44", p(0, -0.11, 0, 0, 0.065, 0.055, 0.065), 0), e.add("cyl5", "#d6cbb2", p(0, -0.1, 0, 0, 0.042, 0.17, 0.042), 0), e.add("box", "#8a6a44", p(0, 0.07, 0, 0, 0.05, 0.04, 0.13), 0), e.add("box", Ro, p(0, 0.11, 0, 0, 0.022, 0.31, 0.072), 0), e.add("cone4", Ro, p(0, 0.42, 0, Math.PI / 4, 0.06, 0.1, 0.06), 0);
  }),
  longsword: ct((e) => {
    e.add("ico", "#6b4a2f", p(0, -0.14, 0, 0, 0.06, 0.05, 0.06), 0), e.add("cyl5", "#4a3326", p(0, -0.13, 0, 0, 0.042, 0.2, 0.042), 0), e.add("box", "#6f7276", p(0, 0.07, 0, 0, 0.045, 0.035, 0.12), 0), e.add("box", Ro, p(0, 0.1, 0, 0, 0.02, 0.6, 0.058), 0), e.add("cone4", Ro, p(0, 0.7, 0, Math.PI / 4, 0.045, 0.05, 0.045), 0);
  }),
  // escudos (o centro na origem, a frente para +z)
  aspis: ct((e) => {
    e.add("cyl12", Xi, p(0, 0, -0.03, 0, 0.72, 0.05, 0.72, Math.PI / 2), 0), e.add("cyl12", Oo, p(0, 0, -0.01, 0, 0.62, 0.06, 0.62, Math.PI / 2), 0);
  }),
  emblem: ct((e) => {
    e.add("cyl8", "#ffffff", p(0, 0, 0.045, 0, 0.26, 0.016, 0.26, Math.PI / 2), 0);
  }),
  // na cor do time
  parma: ct((e) => {
    e.add("cyl12", Xi, p(0, 0, -0.025, 0, 0.42, 0.035, 0.42, Math.PI / 2), 0), e.add("cyl12", "#8a6a44", p(0, 0, -0.02, 0, 0.36, 0.04, 0.36, Math.PI / 2), 0), e.add("hemi", Oo, p(0, 0, 0.015, 0, 0.11, 0.08, 0.11, Math.PI / 2), 0);
  }),
  // escudo comprido e curvo (scutum): quatro tábuas num arco, na cor do time; o umbo de ferro e a faixa do meio à parte
  scutum: ct((e) => {
    for (let a = 0; a < 4; a++) {
      const s = (a - 1.5) * 0.28;
      e.add("box", "#ffffff", p(Math.sin(s) * 0.45, -0.39, Math.cos(s) * 0.45 - 0.45, s, 0.127, 0.78, 0.03), 0);
    }
  }),
  scutumTrim: ct((e) => {
    e.add("box", Oe, p(0, -0.36, 0.014, 0, 0.034, 0.72, 0.02), 0), e.add("hemi", "#9ea3a8", p(0, 0, 0.012, 0, 0.15, 0.08, 0.15, Math.PI / 2), 0);
  }),
  // escudo oval dos gauleses (pintado: a cor vem da instância; a faixa e o umbo escuros continuam escuros)
  oval: ct((e) => {
    e.add("cyl12", "#ffffff", p(0, 0, -0.02, 0, 0.42, 0.035, 0.76, Math.PI / 2), 0), e.add("box", "#4a3a2a", p(0, -0.34, 0.012, 0, 0.034, 0.68, 0.02), 0), e.add("cyl8", "#4c4c4c", p(0, 0, 0.012, 0, 0.13, 0.05, 0.13, Math.PI / 2), 0);
  }),
  // cabeça (a origem no centro da cabeça; o rosto para +z; o alto do capacete fica a 0,17)
  crest: ct((e) => {
    for (const t of [0.45, 0.12, -0.21, -0.54, -0.87, -1.2]) e.add("box", "#ffffff", p(0, 0.03 + Math.cos(t) * 0.125, -0.012 + Math.sin(t) * 0.125, 0, 0.034, 0.085 - Math.max(0, -t - 0.6) * 0.06, 0.085, t), 0);
  }),
  // crista de crina: um arco por cima do capacete, da testa à nuca (cor da instância)
  plumes: ct((e) => {
    e.add("cyl5", Oe, p(0, 0.15, -5e-3, 0, 0.05, 0.06, 0.05), 0), [-1, 0, 1].forEach((t) => e.add("box", t ? "#7d3a92" : "#26212a", p(t * 0.03, 0.19, -5e-3, 0, 0.028, 0.25, 0.014, 0, -t * 0.16), 0)), e.add("box", Oe, p(0, -0.04, -0.12, 0, 0.24, 0.05, 0.06, 0.4), 0);
  }),
  // botão do capacete, três penas em pé e a aba da nuca
  knob: ct((e) => {
    e.add("cyl5", Oe, p(0, 0.15, -5e-3, 0, 0.05, 0.06, 0.05), 0), e.add("box", Oe, p(0, -0.04, -0.12, 0, 0.24, 0.05, 0.06, 0.4), 0);
  }),
  wolfhood: ct((e) => {
    const t = "#77706a", a = "#5f5952";
    e.add("box", t, p(0, 0.075, 0.07, 0, 0.1, 0.075, 0.18), 0), e.add("box", a, p(0, 0.07, 0.165, 0, 0.07, 0.055, 0.045), 0), e.add("box", "#1e1c1b", p(0, 0.1, 0.19, 0, 0.035, 0.025, 0.02), 0);
    for (const s of [-1, 1]) e.add("cone4", t, p(s * 0.065, 0.14, -0.01, Math.PI / 4, 0.06, 0.1, 0.04, 0, -s * 0.2), 0);
    e.add("box", a, p(0, -0.3, -0.158, 0, 0.22, 0.36, 0.03, 0.1), 0);
  }),
  mustache: ct((e) => {
    for (const t of [-1, 1])
      e.add("box", "#ffffff", p(t * 0.03, -0.052, 0.103, t * 0.37, 0.055, 0.022, 0.022, 0, t * 0.3), 0), e.add("box", "#ffffff", p(t * 0.057, -0.105, 0.091, t * 0.37, 0.018, 0.06, 0.018), 0);
  }),
  // cor do cabelo
  // corpo (a origem no quadril; o tronco vai de 0 a 0,42; a frente para +z)
  pectoral: ct((e) => {
    e.add("box", Oo, p(0, 0.15, 0.1, 0, 0.2, 0.2, 0.03), 0), e.add("box", Xi, p(0, 0.24, 0.108, 0, 0.13, 0.03, 0.03), 0);
    for (const t of [-1, 1]) e.add("box", "#5a3d27", p(t * 0.08, 0.34, 0, 0, 0.04, 0.03, 0.24), 0);
  }),
  mail: ct((e) => {
    e.add("box", "#7c8187", p(0, 0.31, 0, 0, 0.38, 0.12, 0.25), 0), e.add("box", "#6f747a", p(0, 0, 0, 0, 0.36, 0.07, 0.24), 0);
  }),
  // ombreiras e barra da cota de malha
  torque: Qr([[new el(0.1, 0.018, 4, 12).rotateX(Math.PI / 2).translate(0, 0.43, 0.012), "#dcab3c"]]),
  greave: ct((e) => {
    e.add("box", Oo, p(0, -0.42, 0.045, 0, 0.14, 0.22, 0.05), 0);
  }),
  // na perna (a origem no quadril)
  // M4: a armadura de tiras de ferro do legionário (lorica segmentata): faixas em volta do tronco e as placas dos ombros
  segmentata: ct((e) => {
    for (let t = 0; t < 4; t++) e.add("box", t % 2 ? "#9aa0a7" : "#b4b9bf", p(0, 0.07 + t * 0.075, 0, 0, 0.36, 0.06, 0.25), 0);
    for (const t of [-1, 1])
      e.add("box", "#a7adb3", p(t * 0.14, 0.33, 0, 0, 0.14, 0.05, 0.26, 0, t * 0.35), 0), e.add("box", "#8d9399", p(t * 0.17, 0.29, 0, 0, 0.12, 0.04, 0.24, 0, t * 0.55), 0);
    e.add("box", "#c8a24a", p(0, 0.23, 0.128, 0, 0.05, 0.05, 0.02), 0);
  }),
  // M4: a crista atravessada do centurião (de orelha a orelha), na cor do time
  crestT: ct((e) => {
    for (const t of [-1.05, -0.62, -0.2, 0.2, 0.62, 1.05]) e.add("box", "#ffffff", p(Math.sin(t) * 0.13, 0.035 + Math.cos(t) * 0.13, -0.01, 0, 0.09, 0.09 - Math.max(0, Math.abs(t) - 0.7) * 0.07, 0.036, 0, -t), 0);
  }),
  // M4: o capacete cônico do sagitário (o arqueiro do Império, vindo do Oriente): ponta alta e a proteção do pescoço
  conico: ct((e) => {
    e.add("cone7", "#a9a294", p(0, 0.07, 0, 0, 0.27, 0.2, 0.27), 0), e.add("box", "#8d877a", p(0, -0.05, -0.1, 0, 0.22, 0.08, 0.05, 0.35), 0);
  }),
  // escorpião (virado para +z): carrinho de duas rodas com pés na frente, poste, a calha e a armação das molas de corda
  sBody: ct((e) => {
    for (const t of [-1, 1])
      e.add("box", pa, p(t * 0.2, 0.17, -0.05, 0, 0.07, 0.07, 0.95), 0), e.add("box", pa, p(t * 0.2, 0, 0.36, 0, 0.06, 0.2, 0.06), 0);
    e.add("cyl5", "#4a3526", p(0.34, 0.2, -0.32, 0, 0.05, 0.68, 0.05, 0, Math.PI / 2), 0);
    for (const t of [-0.45, 0.36]) e.add("box", pa, p(0, 0.18, t, 0, 0.46, 0.06, 0.06), 0);
    e.add("box", Ye, p(0, 0.2, 0.02, 0, 0.1, 0.5, 0.1), 0), e.add("cyl8", Ye, p(0, 0.68, 0.02, 0, 0.22, 0.05, 0.22), 0), e.add("box", pa, p(0, 0.73, -0.06, 0, 0.12, 0.1, 1.04), 0), e.add("box", "#a07c55", p(0, 0.83, -0.12, 0, 0.05, 0.015, 0.86), 0);
    for (const t of [0.72, 1]) e.add("box", Ye, p(0, t, 0.22, 0, 0.56, 0.06, 0.1), 0);
    for (const t of [-0.27, -0.06, 0.06, 0.27]) e.add("box", Ye, p(t, 0.72, 0.22, 0, 0.05, 0.34, 0.1), 0);
    for (const t of [-1, 1]) {
      e.add("cyl8", Jn, p(t * 0.165, 0.72, 0.22, 0, 0.085, 0.34, 0.085), 0);
      for (const a of [0.705, 1.045]) e.add("cyl8", Oe, p(t * 0.165, a, 0.22, 0, 0.13, 0.03, 0.13), 0);
    }
    e.add("cyl8", "#5e4431", p(0.13, 0.88, -0.5, 0, 0.09, 0.26, 0.09, 0, Math.PI / 2), 0);
    for (const t of [-1, 1]) e.add("box", Ye, p(t * 0.15, 0.8, -0.5, 0, 0.03, 0.16, 0.03), 0);
  }),
  sPlate: ct((e) => {
    e.add("box", "#ffffff", p(0, 0.36, 0.3, 0, 0.5, 0.3, 0.025), 0);
  }),
  // escudo da frente, na cor do time
  sArm: ct((e) => {
    e.add("box", pa, p(0.15, -0.02, 0, 0, 0.3, 0.045, 0.04), 0), e.add("box", Oe, p(0.29, -0.025, 0, 0, 0.03, 0.05, 0.05), 0);
  }),
  sString: Zn(0.012, "#e2dccb"),
  sBolt: Fl,
  sWheel: Qn(0.2),
  // balista (virada para +z): armação grande de quatro rodas, a calha inclinada, a armação das molas na frente e a manivela atrás
  bBody: ct((e) => {
    for (const t of [-1, 1]) e.add("box", pa, p(t * 0.4, 0.26, -0.02, 0, 0.1, 0.1, 1.6), 0);
    for (const t of [-0.74, 0, 0.7]) e.add("box", pa, p(0, 0.27, t, 0, 0.9, 0.08, 0.1), 0);
    for (const t of [-1, 1]) for (const a of [-0.55, 0.55]) e.add("cyl5", "#4a3526", p(t * 0.52, 0.26, a, 0, 0.06, 0.2, 0.06, 0, t * Math.PI / 2), 0);
    for (const t of [-1, 1]) e.add("box", Ye, p(t * 0.12, 0.33, 0.05, 0, 0.1, 0.55, 0.1), 0);
    e.add("box", Ye, p(0, 0.33, -0.5, 0, 0.1, 0.5, 0.1, -0.3), 0), e.add("box", pa, p(0, 0.84, 0.04, 0, 0.22, 0.12, 1.72, -0.06), 0), e.add("box", "#a07c55", p(0, 0.955, 0.02, 0, 0.12, 0.02, 1.5, -0.06), 0);
    for (const t of [0.8, 1.32]) e.add("box", Ye, p(0, t, 0.62, 0, 1.12, 0.1, 0.16), 0);
    for (const t of [-0.54, -0.13, 0.13, 0.54]) e.add("box", Ye, p(t, 0.8, 0.62, 0, 0.1, 0.62, 0.16), 0);
    for (const t of [-1, 1]) {
      e.add("cyl8", Jn, p(t * 0.335, 0.8, 0.62, 0, 0.17, 0.62, 0.17), 0);
      for (const a of [0.78, 1.4]) e.add("cyl8", Oe, p(t * 0.335, a, 0.62, 0, 0.25, 0.05, 0.25), 0);
    }
    e.add("cyl8", "#5e4431", p(0.26, 0.99, -0.72, 0, 0.13, 0.52, 0.13, 0, Math.PI / 2), 0);
    for (const t of [-1, 1])
      e.add("box", Ye, p(t * 0.3, 0.84, -0.72, 0, 0.035, 0.3, 0.035), 0), e.add("box", Ye, p(t * 0.3, 0.99, -0.87, 0, 0.035, 0.3, 0.035, Math.PI / 2), 0);
  }),
  bPlate: ct((e) => {
    for (const t of [-1, 1]) e.add("box", "#ffffff", p(t * 0.462, 0.2, -0.02, 0, 0.025, 0.16, 1), 0);
    e.add("box", "#ffffff", p(0, 0.46, 0.715, 0, 0.88, 0.26, 0.025), 0);
  }),
  // tábuas na cor do time
  bArm: ct((e) => {
    e.add("box", pa, p(0.25, -0.045, 0, 0, 0.5, 0.09, 0.08), 0), e.add("box", Oe, p(0.48, -0.05, 0, 0, 0.05, 0.1, 0.09), 0);
  }),
  bString: Zn(0.022, "#e2dccb"),
  bStone: Nl,
  bWheel: Qn(0.26),
  // trouxa de prata nas costas (M3): saco claro amarrado, com pedras de prata por cima (material que brilha)
  prataCarga: ct((e) => {
    e.add("box", "#e9edf2", p(0, -0.13, 0, 0, 0.26, 0.24, 0.15), 0), e.add("box", "#b9c0c9", p(0, 0.07, 0, 0, 0.27, 0.03, 0.16), 0);
    for (const [t, a, s] of [[-0.07, 0.01, 0.1], [0.05, -0.02, 0.12], [0, 0.03, 0.08]]) e.add("ico", "#ffffff", p(t, 0.11, a, t * 9, s, s * 0.8, s), 0);
  })
}, Bu = /* @__PURE__ */ new Set(["emblem", "scutum", "oval", "crest", "crestT", "mustache", "sPlate", "bPlate"]), Du = { sBody: 48, sPlate: 48, sArm: 96, sString: 96, sBolt: 48, sWheel: 96, bBody: 48, bPlate: 48, bArm: 96, bString: 96, bStone: 48, bWheel: 192, greave: 512 }, Fu = { hasta: "spear", javelin: "spear", gladius: "sword", longsword: "sword" }, Yi = (e) => e && Fu[e] || e, Nu = { spear: 1.4, hasta: 1.6, javelin: 1.2 }, wu = { aspis: [-0.05, -0.26, 0.2], parma: [0.04, -0.24, 0.14], scutum: [0.02, -0.27, 0.19], oval: [0.03, -0.24, 0.16] }, ao = /* @__PURE__ */ new Set(["horseman", "eques", "ala"]), Lu = {
  // a espada longa: o braço fica alto e o pulso deita a lâmina, que cai em cima da borda do escudo, do lado do ombro (longe
  // da cabeça)
  longsword: { up: -2.75, end: -2.3, wrist: 1.9, spin: 0.1, rz: 0, L: 0.75 },
  gladius: { up: -2.65, end: -1.35, wrist: 0.9, spin: 0.2, rz: -0.15, L: 0.48 }
}, ua = {
  deer: { body: [0.34, 0.4, 0.95], leg: 0.72, legW: 0.075, head: [0.17, 0.2, 0.36], neck: 0.32, tail: [0.08, 0.12, 0.06], color: ["#8a5a36", "#7d5230", "#93613b"], antl: !0 },
  boar: { body: [0.4, 0.42, 0.85], leg: 0.3, legW: 0.1, head: [0.24, 0.26, 0.46], neck: 0.04, tail: [0.04, 0.14, 0.04], color: ["#3e3229", "#4a3b30"], tusks: !0 },
  wolf: { body: [0.24, 0.28, 0.72], leg: 0.38, legW: 0.07, head: [0.17, 0.18, 0.34], neck: 0.18, tail: [0.07, 0.34, 0.07], color: ["#77746f", "#6a665f"] },
  aurochs: { body: [0.58, 0.64, 1.4], leg: 0.66, legW: 0.15, head: [0.3, 0.32, 0.5], neck: 0.1, tail: [0.06, 0.42, 0.06], color: ["#2b221d", "#3a2a20"], horns: !0 },
  dog: { body: [0.2, 0.24, 0.58], leg: 0.32, legW: 0.06, head: [0.15, 0.16, 0.3], neck: 0.16, tail: [0.05, 0.3, 0.05], color: ["#7a6650", "#5d4d3c", "#8a7a62"] },
  horse: { body: [0.36, 0.46, 1.15], leg: 0.78, legW: 0.085, head: [0.17, 0.22, 0.46], neck: 0.52, tail: [0.08, 0.5, 0.08], color: ["#6b4a32", "#3b2a20", "#8a5f3c", "#5a3d28"], neckTilt: 0.72, headTilt: 0.85, neckW: 1 }
}, wl = ua.horse.leg + ua.horse.body[1], Qa = (e) => e * e * (3 - 2 * e);
function As(e, t, a) {
  if (e < 0.12) return a - 0.12 * Math.sin(e / 0.12 * Math.PI);
  if (e < 0.68) return a + (t - a) * Qa((e - 0.12) / 0.56);
  if (e < 0.8) return t;
  const s = (e - 0.8) / 0.2;
  return t + (a - t) * s * s;
}
const $s = (e) => e > 0.85 ? (e - 0.85) / 0.15 : e < 0.15 ? 1 - e / 0.15 : 0, Mr = 2.6;
function Ll(e) {
  const t = j[e]?.key ?? "";
  if (ao.has(t)) return ua.horse.leg + ua.horse.body[1] * 0.5;
  if (t === "ram") return 0.6;
  if (t === "scorpio") return 0.75;
  if (t === "ballista") return 0.85;
  const a = ua[t];
  return a ? a.leg + a.body[1] * 0.5 : 0.72;
}
function ju(e) {
  const t = j[e]?.key ?? "";
  if (ao.has(t)) return wl + 0.1;
  if (t === "ram") return 1.15;
  if (t === "scorpio") return 1.08;
  if (t === "ballista") return 1.45;
  const a = ua[t];
  return a ? a.leg + a.body[1] + 0.06 : 1.15;
}
const Ka = (e) => {
  let t = Math.imul(e ^ 2654435769, 2246822507);
  return t ^= t >>> 13, t = Math.imul(t, 3266489909), ((t ^ t >>> 16) >>> 0) / 4294967296;
}, $e = (e, t) => e[Math.floor(t * e.length) % e.length];
class _u {
  constructor(t = 720, a = 160) {
    v(this, "group", new ks());
    v(this, "hm", {});
    v(this, "am", {});
    v(this, "rm", {});
    v(this, "slotR");
    v(this, "maxR", 48);
    v(this, "ring");
    v(this, "barBg");
    v(this, "barFg");
    v(this, "slotH");
    v(this, "slotA");
    v(this, "lookKey", []);
    v(this, "heading", new Float32Array(4096));
    v(this, "phase", new Float32Array(4096));
    v(this, "lastP", new Float32Array(4096));
    v(this, "lastCd", new Int16Array(4096));
    v(this, "lastCarry", new Int16Array(4096));
    // para o som: golpe, ataque e entrega
    /** muros (D35): a peça do muro na frente de quem ataca (troncos ou pedras): a que distância (do centro de quem ataca) e até
     *  que altura ela vai. O golpe, a estocada e a mordida param ali: os troncos ficam no meio do terreno do bloco, não na
     *  borda. Guardado por unidade (quem ataca fica parado: a conta é feita uma vez) */
    v(this, "muroFrente", /* @__PURE__ */ new Map());
    v(this, "m", { b: new ve(), hip: new ve(), tor: new ve(), l: new ve(), t: new ve(), al: new ve(), ar: new ve(), hd: new ve(), lgL: new ve(), lgR: new ve() });
    /** peças do M3 (XGEO): cada uma desenha só quem a usa; xn = quantas neste quadro */
    v(this, "xm", {});
    v(this, "xn", {});
    /** M3: onde cada pessoa estava no último quadro (corpo, cabeça e escudo): a espada do M3 e a mordida dos bichos param nela
     *  em vez de atravessar. vq: o quadro; vb: pé (x, y, z), giro, escala; vh: cabeça (x, y, z), raio, altura da crista;
     *  ve: escudo (tipo, centro, eixos do lado, de cima e da frente, meia largura, quanto sobe e quanto desce do centro) */
    v(this, "quadro", 0);
    v(this, "vq", new Int32Array(4096).fill(-9));
    v(this, "vb", new Float32Array(4096 * 5));
    v(this, "vh", new Float32Array(4096 * 5));
    v(this, "ve", new Float32Array(4096 * 16));
    /** o golpe das espadas do M3 contra uma pessoa: o ângulo do braço em que a lâmina encosta nela (guardado por unidade) */
    v(this, "lamina", /* @__PURE__ */ new Map());
    /** M3: meio passo para trás de quem golpeia com a espada longa (ou o gládio) uma pessoa muito perto, só no desenho (vai e
     *  volta aos poucos): colado, a lâmina comprida batia logo na borda do escudo dele, quase sem descer */
    v(this, "recuo", new Float32Array(4096));
    v(this, "e", new tl());
    v(this, "q", new Fs());
    v(this, "p", new Ft());
    v(this, "s", new Ft());
    v(this, "v", new Ft());
    v(this, "c", new ue());
    /** as cores das peças pintadas, já lidas (ler o texto da cor a cada quadro, para centenas de soldados, pesa no celular) */
    v(this, "cores", /* @__PURE__ */ new Map());
    v(this, "_s0", new ve());
    v(this, "_s1", new ve());
    v(this, "_s2", new ve());
    v(this, "_sp", new Ft());
    v(this, "_za", new Ft(0, 0, 1));
    v(this, "_d", new Ft());
    v(this, "_cq", new Fs());
    v(this, "_cp", new Ft());
    v(this, "_cs", new Ft());
    this.maxH = t, this.maxA = a;
    const s = he({}, { NO_SNOW: "" }), o = he({ vertexColors: !0 }, { NO_SNOW: "" });
    for (const l in Vi) {
      const c = l === "leg" || l === "arm" ? t * 2 : t, d = !!Vi[l].attributes.color, h = new Xt(Vi[l], d ? o : s, c);
      h.instanceMatrix.setUsage(Ce), h.frustumCulled = !1, h.castShadow = !0, h.count = 0;
      for (let f = 0; f < c; f++) h.setColorAt(f, this.c.set("#ffffff"));
      this.group.add(h), this.hm[l] = h;
    }
    for (const l in Yn) {
      const c = l === "leg" ? a * 4 : a, d = ["head", "ears", "antlers", "horns", "tusks"].includes(l), h = new Xt(Yn[l], d ? o : s, c);
      h.instanceMatrix.setUsage(Ce), h.frustumCulled = !1, h.castShadow = !0, h.count = 0;
      for (let f = 0; f < c; f++) h.setColorAt(f, this.c.set("#ffffff"));
      this.group.add(h), this.am[l] = h;
    }
    for (const l in Ki) {
      const c = l === "wheel" ? this.maxR * 4 : this.maxR, d = !!Ki[l].attributes.color, h = new Xt(Ki[l], d ? o : s, c);
      h.instanceMatrix.setUsage(Ce), h.frustumCulled = !1, h.castShadow = !0, h.count = 0;
      for (let f = 0; f < c; f++) h.setColorAt(f, this.c.set(l === "wheel" ? "#6b4a2f" : "#ffffff"));
      this.group.add(h), this.rm[l] = h;
    }
    const i = xo(new jr({ vertexColors: !0, specular: "#ffffff", shininess: 70, emissive: "#3a3e45", flatShading: !0 }), { NO_SNOW: "" });
    for (const l in t0) {
      const c = Du[l] ?? t, d = new Xt(t0[l], l === "prataCarga" ? i : o, c);
      if (d.instanceMatrix.setUsage(Ce), d.frustumCulled = !1, d.castShadow = !0, d.count = 0, Bu.has(l)) for (let h = 0; h < c; h++) d.setColorAt(h, this.c.set("#ffffff"));
      this.group.add(d), this.xm[l] = d, this.xn[l] = 0;
    }
    this.slotR = new Int32Array(this.maxR).fill(-1);
    const r = new al(0.36, 0.46, 28).rotateX(-Math.PI / 2);
    this.ring = new Xt(r, new ds({ color: 16777215, transparent: !0, opacity: 0.95, depthWrite: !1, toneMapped: !1 }), t);
    const n = new Si(1, 0.11);
    this.barBg = new Xt(n, new ds({ color: 1711900, transparent: !0, opacity: 0.75, depthTest: !1, toneMapped: !1 }), 400), this.barFg = new Xt(n.clone().translate(0.5, 0, 0), new ds({ color: 16777215, transparent: !0, opacity: 1, depthTest: !1, toneMapped: !1 }), 400);
    for (const l of [this.ring, this.barBg, this.barFg])
      l.instanceMatrix.setUsage(Ce), l.frustumCulled = !1, l.count = 0, this.group.add(l);
    this.ring.renderOrder = 5, this.barBg.renderOrder = 8, this.barFg.renderOrder = 9;
    for (let l = 0; l < t; l++) this.ring.setColorAt(l, this.c.set("#9dffc4"));
    for (let l = 0; l < 400; l++) this.barFg.setColorAt(l, this.c.set("#6fe08a"));
    this.slotH = new Int32Array(t).fill(-1), this.slotA = new Int32Array(a).fill(-1);
  }
  /** d: distância até a face da peça; top: até onde ela vai (as pontas dos troncos são finas e escapam dos raios: vale a
   *  altura do modelo, menor na obra); esp: a grossura (a paliçada é uma fileira de troncos; a muralha ocupa o bloco) */
  frenteMuro(t, a, s, o, i, r) {
    const n = `${s}|${Math.round(o * 50)}|${Math.round(i * 50)}|${Math.round(r * 50)}|${t.done[s]}|${t.work[s] >> 5}`, l = this.muroFrente.get(a);
    if (l && l.k === n) return l;
    const c = Math.sin(r), d = Math.cos(r), h = dt[t.kind[s] - bt], f = h.key === "palisade", u = h.key === "tufa";
    let m = 1 / 0;
    for (const k of [0.1, 0.3, 0.55, 0.8]) {
      const M = y0(t, s, o, i, c, d, k * (t.done[s] ? 1 : 0.3));
      M !== null && M < m && (m = M);
    }
    const b = t.done[s] ? 1 : Math.max(0.12, Math.min(1, t.work[s] / (h.time * 100))), y = { k: n, d: m, top: $f(h.key) * b, esp: f ? 0.26 : u ? 0.74 : 1 };
    return this.muroFrente.set(a, y), this.muroFrente.size > 512 && this.muroFrente.clear(), y;
  }
  /** o muro (de qualquer dono) até 2 m na frente de quem atira: a lança na mão sobe por cima dele (D35) */
  muroNaFrente(t, a, s, o, i) {
    const r = Math.sin(i), n = Math.cos(i), l = t.size;
    for (let c = 0.2; c <= 2; c += 0.2) {
      const d = Math.floor(s + r * c), h = Math.floor(o + n * c);
      if (d < 0 || h < 0 || d >= l || h >= l) return null;
      const f = t.bAt[h * l + d] - 1;
      if (f >= 0 && t.isBuilding(f) && t.bdef(f).wall) {
        const u = this.frenteMuro(t, a, f, s, o, i);
        return u.d < 3 ? u : null;
      }
    }
    return null;
  }
  trs(t, a, s, o, i = 0, r = 0, n = 0, l = 1, c = l, d = l) {
    return this.e.set(i, r, n, "YXZ"), this.q.setFromEuler(this.e), this.p.set(a, s, o), this.s.set(l, c, d), t.compose(this.p, this.q, this.s);
  }
  /** uma peça do M3 neste quadro (col: a cor, nas pintadas por instância) */
  put(t, a, s) {
    const o = this.xm[t], i = this.xn[t];
    !o || i >= o.instanceMatrix.count || (o.setMatrixAt(i, a), s !== void 0 && o.instanceColor && o.setColorAt(i, this.cor(s)), this.xn[t] = i + 1);
  }
  cor(t) {
    let a = this.cores.get(t);
    return a || (a = new ue(t), this.cores.set(t, a)), a;
  }
  /** a ferramenta na mão: as de sempre têm uma vaga por pessoa; as armas do M3 são peças à parte */
  tool(t, a, s) {
    Wi.includes(a) ? this.hm[a].setMatrixAt(t, s) : this.put(a, s);
  }
  look(t, a) {
    const s = Ka(a * 7 + 1), o = Ka(a * 13 + 5), i = t.owner[a], r = i >= 0 && i < t.players.length ? t.players[i].era : 0, n = i === Se ? "#4f6b4a" : t.players[i]?.color ?? "#888", l = j[t.kind[a]].key, c = $e(Vn, s), d = $e(Kn, o), h = $e(Iu, o), f = $e(Xn, s), u = { skin: c, hair: d, tunic: h, skirt: n, legs: c, arms: c, weapon: null, shield: null, bigHair: !1, sc: 0.95 + s * 0.08, team: n };
    switch (l) {
      case "villager":
        return { ...u, tunic: r >= 3 ? $e(Ru, o) : r ? f : h, arms: r ? c : h };
      case "warrior":
        return { ...u, tunic: n, skirt: h, weapon: "club", sc: 1.02 };
      case "axeman":
        return { ...u, tunic: n, skirt: f, weapon: "axe", sc: 1.04 };
      case "hunter":
        return { ...u, weapon: "spear" };
      case "archer":
        return { ...u, tunic: n, skirt: f, weapon: "bow" };
      case "spearman":
        return { ...u, tunic: n, skirt: f, weapon: "spear", shield: r >= 2 ? Oe : "#8a6a44", sc: 1.04, helmet: r >= 2 };
      case "swordsman":
        return { ...u, tunic: n, skirt: f, weapon: "sword", shield: "#8a6a44", sc: 1.05, helmet: !0 };
      case "slinger":
        return { ...u, tunic: f, skirt: n, weapon: "sling", sc: 0.98 };
      case "horseman":
        return { ...u, tunic: n, skirt: f, weapon: "spear", helmet: !0, sc: 1 };
      case "barbarian":
        return { ...u, tunic: $e(["#4f6b4a", "#6b5a3a", "#3f5a6a"], s), skirt: "#5a4d3c", legs: "#5a4d3c", weapon: "spear", shield: $e(["#3f6a4a", "#8a6a3a"], o), hair: $e(["#c48a4a", "#8a5a2a", "#d9a35f"], s), bigHair: !0, sc: 1.05 };
      // ── M3 ──
      // hoplita (Reino): lança longa, escudo redondo grande de bronze com o emblema do time, capacete de bronze com crista
      // de crina na cor do time e caneleiras de bronze
      case "hoplite":
        return { ...u, tunic: n, skirt: f, weapon: "hasta", shield: Oe, shieldKind: "aspis", helmet: !0, sc: 1.05, extras: [["crest", "head", n], ["greave", "legs"]] };
      // eques: cavaleiro romano com lança, escudinho redondo (parma) e capacete com crista preta
      case "eques":
        return { ...u, tunic: n, skirt: f, weapon: "spear", shield: "#8a6a44", shieldKind: "parma", helmet: !0, sc: 1, extras: [["crest", "head", "#2b2422"]] };
      // hastado (República): escudo comprido e curvo na cor do time, gládio, capacete Montefortino com três penas e o
      // peitoral quadrado de bronze
      case "hastatus":
        return { ...u, tunic: n, skirt: f, weapon: "gladius", shield: n, shieldKind: "scutum", helmet: !0, sc: 1.04, extras: [["plumes", "head"], ["pectoral", "torso"]] };
      // triário: o veterano de cota de malha, com o escudo comprido, a lança longa e o capacete com crista
      case "triarius":
        return { ...u, tunic: "#9a9ea4", skirt: n, weapon: "hasta", shield: n, shieldKind: "scutum", helmet: !0, sc: 1.06, extras: [["mail", "torso"], ["knob", "head"], ["crest", "head", "#2b2422"]] };
      // vélite: tropa leve com a pele de lobo na cabeça, escudinho redondo e dardos
      case "velite":
        return { ...u, tunic: n, skirt: f, weapon: "javelin", shield: "#8a6a44", shieldKind: "parma", cap: "#77706a", sc: 0.98, extras: [["wolfhood", "head"]] };
      // ── M4: o Império ──
      // legionário: a armadura de tiras de ferro, o escudo retangular curvo na cor do time, o gládio e o capacete imperial
      // (com a proteção da nuca)
      case "legionario":
        return { ...u, tunic: n, skirt: "#7a3328", weapon: "gladius", shield: n, shieldKind: "scutum", helmet: !0, sc: 1.05, extras: [["segmentata", "torso"], ["knob", "head"]] };
      // auxiliar: cota de malha, escudo oval na cor do time, a lança longa
      case "auxiliar":
        return { ...u, tunic: "#8f949a", skirt: n, weapon: "hasta", shield: n, shieldKind: "oval", helmet: !0, sc: 1.04, extras: [["mail", "torso"]] };
      // sagitário: o arqueiro com o capacete cônico e a cota de malha
      case "sagitario":
        return { ...u, tunic: n, skirt: f, weapon: "bow", sc: 1, cap: "#a9a294", extras: [["mail", "torso"], ["conico", "head"]] };
      // ala: a cavalaria do Império, com cota de malha, escudo oval e a crista amarela
      case "ala":
        return { ...u, tunic: "#8f949a", skirt: n, weapon: "spear", shield: n, shieldKind: "oval", helmet: !0, sc: 1, extras: [["mail", "torso"], ["crest", "head", "#d9b04a"]] };
      // centurião: cota de malha, caneleiras, o gládio, o escudo e a crista atravessada na cor do time
      case "centuriao":
        return { ...u, tunic: "#8f949a", skirt: n, weapon: "gladius", shield: n, shieldKind: "scutum", helmet: !0, sc: 1.1, extras: [["mail", "torso"], ["crestT", "head", n], ["greave", "legs"]] };
      // gaulês (bárbaro do Reino em diante): espada longa, escudo oval pintado, torque de ouro, cabelo grande e bigode
      case "gaul": {
        const m = $e(["#c48a4a", "#d9a35f", "#a8733a", "#e0b870"], s);
        return { ...u, tunic: $e(["#3f6a4a", "#6a3f3a", "#3f5a7a", "#7a6a3a"], o), skirt: "#5a4d3c", legs: $e(["#7a5a3a", "#6a4a3a", "#7a6248"], s), weapon: "longsword", shield: $e(["#4f7a5a", "#9a5a3a", "#5a6a8a", "#a08048"], o), shieldKind: "oval", hair: m, bigHair: !0, sc: 1.07, extras: [["torque", "torso"], ["mustache", "head", m]] };
      }
    }
    return u;
  }
  colorHuman(t, a) {
    const s = this.hm, o = this.c;
    s.leg.setColorAt(t * 2, o.set(a.legs)), s.leg.setColorAt(t * 2 + 1, o), s.skirt.setColorAt(t, o.set(a.skirt)), s.torso.setColorAt(t, o.set(a.tunic)), s.arm.setColorAt(t * 2, o.set(a.arms)), s.arm.setColorAt(t * 2 + 1, o), s.head.setColorAt(t, o.set(a.skin)), s.hair.setColorAt(t, o.set(a.cap ?? (a.helmet ? Oe : a.hair))), s.shield.setColorAt(t, o.set(a.shield ?? "#888"));
    for (const i in s) s[i].instanceColor && (s[i].instanceColor.needsUpdate = !0);
  }
  speciesOf(t, a) {
    const s = t.kind[a] === St ? t.sub[a] : t.kind[a];
    return j[s]?.key ?? "deer";
  }
  update(t, a, s, o, i, r, n, l) {
    const c = t.size, d = t.vis[i], h = this.hm, f = this.am, u = this.rm;
    let m = 0, b = 0, y = 0, k = 0, M = 0;
    for (const x in this.xn) this.xn[x] = 0;
    this.quadro++;
    for (let x = 0; x < t.top; x++) {
      if (!t.alive[x]) continue;
      const z = t.kind[x];
      if (z >= bt) {
        const w = dt[z - bt], J = t.x[x] / 256, it = t.z[x] / 256;
        if (r && t.owner[x] !== i && !d[Math.floor(it) * c + Math.floor(J)]) continue;
        const Mt = Et(t.map, J, it), zt = o.has(x);
        zt && y < this.maxH && this.ring.setMatrixAt(y++, p(J, Mt + 0.08, it, 0, w.size * 0.95, 1, w.size * 0.95)), (zt || t.hp[x] < w.hp) && k < 400 && this.bar(k++, J, Mt + (w.estrada ? 0.7 : 2.3), it, t.hp[x] / w.hp, w.size * 0.6, l);
        continue;
      }
      const A = (t.px[x] + (t.x[x] - t.px[x]) * a) / 256, T = (t.pz[x] + (t.z[x] - t.pz[x]) * a) / 256;
      if (r && t.owner[x] !== i) {
        const w = Math.floor(A), J = Math.floor(T);
        if (w < 0 || J < 0 || w >= c || J >= c || !d[J * c + w]) continue;
      }
      const C = t.x[x] - t.px[x], S = t.z[x] - t.pz[x], P = (C !== 0 || S !== 0) && t.state[x] === ge, q = Et(t.map, A, T);
      let O = this.heading[x];
      if (P) O = Math.atan2(C, S);
      else if (z !== St && (t.task[x] === ie || t.task[x] === le || t.task[x] === Yt) && t.tgt[x] >= 0) {
        const w = t.tgt[x];
        let J, it;
        t.task[x] === ie && t.tgtTile[x] ? (J = w % c + 0.5, it = Math.floor(w / c) + 0.5) : (J = t.x[w] / 256, it = t.z[w] / 256), Math.abs(J - A) + Math.abs(it - T) > 0.05 && (O = Math.atan2(J - A, it - T));
      }
      const L = this.heading[x];
      this.heading[x] = L + Math.atan2(Math.sin(O - L), Math.cos(O - L)) * Math.min(1, s * 10);
      const $ = this.heading[x], R = Math.hypot(C, S) / 256 * 10, I = z === St ? "" : j[z].key, _ = z === St || t.owner[x] === Nt || I === "dog";
      if (I === "ram") {
        if (M >= this.maxR) continue;
        this.phase[x] += P ? s * R / 0.22 : 0, this.slotR[M] !== x * 8 + t.owner[x] + 1 && (this.slotR[M] = x * 8 + t.owner[x] + 1, u.cloth.setColorAt(M, this.c.set(t.players[t.owner[x]]?.color ?? "#888")), u.cloth.instanceColor && (u.cloth.instanceColor.needsUpdate = !0)), this.poseRam(t, x, M, A, q, T, $, a), M++;
      } else if (ao.has(I)) {
        if (b >= this.maxA || m >= this.maxH) continue;
        const w = ua.horse, J = R > 1.1;
        this.phase[x] += P ? s * R * 2.6 / w.leg : 0;
        const it = x * 64 + z;
        if (this.slotA[b] !== it) {
          this.slotA[b] = it;
          const Lt = this.c.set($e(w.color, Ka(x)));
          for (const ht of ["body", "neck", "head", "ears", "tail"]) f[ht].setColorAt(b, Lt);
          for (let ht = 0; ht < 4; ht++) f.leg.setColorAt(b * 4 + ht, Lt);
          f.collar.setColorAt(b, this.c.set(t.players[t.owner[x]]?.color ?? "#888"));
          for (const ht in f) f[ht].instanceColor && (f[ht].instanceColor.needsUpdate = !0);
        }
        this.poseAnimal(b, w, A, q, T, $, P, this.phase[x], n, !1, J, !1, 1, !1, 0, 0, !0, !0), b++;
        const Mt = t.owner[x], zt = `${z}:${Mt}:${Mt >= 0 && Mt < t.players.length ? t.players[Mt].era : 0}`, qt = this.look(t, x);
        (this.slotH[m] !== x || this.lookKey[m] !== zt) && (this.slotH[m] = x, this.lookKey[m] = zt, this.colorHuman(m, qt));
        const Jt = P ? Math.abs(Math.cos(this.phase[x])) * (J ? 0.06 : 0.025) : 0;
        if (P && J) {
          const Lt = this.phase[x] / Math.PI % 2;
          Lt < this.lastP[x] && Qe.emit("animal.hooves", A, T, 0.5), this.lastP[x] = Lt;
        }
        this.poseHuman(t, x, m, qt, A, q, T, $, P, n, a, wl + Jt - 0.44 * qt.sc), m++;
      } else if (I === "scorpio" || I === "ballista") {
        if (m >= this.maxH) continue;
        this.phase[x] += P ? s * R / (I === "ballista" ? 0.26 : 0.2) : 0, this.poseMachine(t, x, m, I === "ballista", A, q, T, $, P, n, a), m++;
      } else if (_) {
        if (b >= this.maxA) continue;
        const w = this.speciesOf(t, x), J = ua[w] ?? ua.deer;
        this.phase[x] += P ? s * R * 2.6 / J.leg : 0;
        const it = x * 64 + z;
        if (this.slotA[b] !== it) {
          this.slotA[b] = it;
          const ht = this.c.set($e(J.color, Ka(x)));
          z === St && ht.multiplyScalar(0.8);
          for (const tt of ["body", "neck", "head", "ears", "tail"]) f[tt].setColorAt(b, ht);
          for (let tt = 0; tt < 4; tt++) f.leg.setColorAt(b * 4 + tt, ht);
          f.collar.setColorAt(b, this.c.set(t.players[t.owner[x]]?.color ?? "#888"));
          for (const tt in f) f[tt].instanceColor && (f[tt].instanceColor.needsUpdate = !0);
        }
        const Mt = z !== St && t.task[x] === Yt && !P;
        let zt = 0, qt = 0, Jt = 0;
        const Lt = z === St ? 1 : 1 + (w === "aurochs" ? 0.1 : 0);
        if (Mt) {
          const ht = 1 - Math.max(0, Math.min(1, (t.cd[x] - a) / j[z].cd));
          zt = ht > 0.8 ? (ht - 0.8) / 0.2 : ht < 0.2 ? 1 - ht / 0.2 : 0;
          const tt = t.tgt[x];
          if (tt >= 0 && t.alive[tt]) {
            const lt = Math.hypot(t.x[tt] - t.x[x], t.z[tt] - t.z[x]) / 256, ke = J.body[2] * 0.5 + J.neck * 0.3 + J.head[2] * 0.85, Re = t.kind[tt] < St ? j[t.kind[tt]].radius : 0.5;
            t.kind[tt] >= bt && dt[t.kind[tt] - bt].wall ? qt = Math.max(0, Math.min(0.5, this.frenteMuro(t, x, tt, A, T, $).d - ke)) : qt = Math.max(0, Math.min(J.body[2] * 0.3, lt - ke - Re * 0.95));
            const Vt = this.escudoNaFrente(tt, A, q + (J.leg + J.body[1] * 0.8) * Lt, T, $);
            Vt !== null && (Jt = Math.min(0, Vt - ke * Lt) / Lt, qt = Math.max(0, Math.min(qt, (Vt - ke * Lt) / Lt)));
          }
        }
        Mt && t.cd[x] > this.lastCd[x] && Qe.emit(w === "boar" ? "hit.boar" : w === "aurochs" ? "hit.aurochs" : "hit.bite", A, T), this.lastCd[x] = z === St ? 0 : t.cd[x], this.poseAnimal(b, J, A, q, T, $, P, this.phase[x], n, z === St, t.fast[x] === 1, w === "deer" && Ka(x * 3) < 0.5, Lt, Mt, zt, qt, t.owner[x] >= 0 && z !== St, !1, Jt), b++;
      } else {
        if (m >= this.maxH) continue;
        this.phase[x] += P ? s * R * 7.2 : 0;
        const w = t.owner[x], J = `${z}:${w}:${w >= 0 && w < t.players.length ? t.players[w].era : 0}`, it = this.look(t, x);
        (this.slotH[m] !== x || this.lookKey[m] !== J) && (this.slotH[m] = x, this.lookKey[m] = J, this.colorHuman(m, it)), this.poseHuman(t, x, m, it, A, q, T, $, P, n, a), m++;
      }
      const N = ao.has(I), B = I === "ram" || I === "ballista" ? 1.9 : N ? 1.6 : I === "scorpio" ? 1.5 : _ ? 1.2 : 1;
      o.has(x) && y < this.maxH && this.ring.setMatrixAt(y++, p(A, q + 0.06, T, 0, B, 1, B)), z !== St && (o.has(x) || t.hp[x] < j[z].hp) && k < 400 && this.bar(k++, A, q + (N ? 2.6 : I === "ram" ? 1.75 : I === "ballista" ? 1.95 : I === "scorpio" ? 1.6 : _ ? 1.3 : 1.55), T, t.hp[x] / j[z].hp, I === "ram" || N || I === "ballista" || I === "scorpio" ? 0.9 : 0.7, l);
    }
    for (const x in h)
      h[x].count = m, h[x].instanceMatrix.needsUpdate = !0;
    h.leg.count = h.arm.count = m * 2;
    for (const x in f)
      f[x].count = b, f[x].instanceMatrix.needsUpdate = !0;
    f.leg.count = b * 4;
    for (const x in u)
      u[x].count = M, u[x].instanceMatrix.needsUpdate = !0;
    u.wheel.count = M * 4;
    for (const x in this.xm) {
      const z = this.xm[x], A = this.xn[x];
      z.count = A, z.visible = A > 0, A && (z.instanceMatrix.clearUpdateRanges(), z.instanceMatrix.addUpdateRange(0, A * 16), z.instanceMatrix.needsUpdate = !0, z.instanceColor && (z.instanceColor.clearUpdateRanges(), z.instanceColor.addUpdateRange(0, A * 3), z.instanceColor.needsUpdate = !0));
    }
    this.ring.count = y, this.ring.instanceMatrix.needsUpdate = !0, this.barBg.count = this.barFg.count = k, this.barBg.instanceMatrix.needsUpdate = this.barFg.instanceMatrix.needsUpdate = !0, this.barFg.instanceColor && (this.barFg.instanceColor.needsUpdate = !0);
  }
  bar(t, a, s, o, i, r, n) {
    i = Math.max(0, Math.min(1, i)), this.p.set(a, s, o), this.s.set(r, 1, 1), this.barBg.setMatrixAt(t, this.m.l.compose(this.p, n, this.s)), this.v.set(-r / 2, 0, 0).applyQuaternion(n), this.p.set(a + this.v.x, s + this.v.y, o + this.v.z), this.s.set(r * i, 1, 1), this.barFg.setMatrixAt(t, this.m.l.compose(this.p, n, this.s)), this.barFg.setColorAt(t, this.c.set(i > 0.6 ? "#6fe08a" : i > 0.3 ? "#f2c14e" : "#e0533c"));
  }
  /** mão direita ou esquerda (ponto no braço) em coordenadas do mundo, com a orientação do tronco e um giro em X */
  gripTorso(t, a, s, o, i = 0) {
    return this.v.set(0, -0.35, s).applyMatrix4(a), t.copy(this.m.tor).setPosition(this.v).multiply(this.trs(this.m.t, 0, 0, 0, o, i));
  }
  /** M3: guarda o escudo de e (a matriz dele tem a escala da pessoa) */
  guardaEscudo(t, a, s) {
    const o = s.elements, i = t * 16, r = this.ve, n = Math.hypot(o[0], o[1], o[2]) || 1, [l, c, d] = a === "aspis" ? [0.36, 0.36, 0.36] : a === "parma" ? [0.21, 0.21, 0.21] : a === "oval" ? [0.21, 0.38, 0.38] : a === "scutum" ? [0.25, 0.39, 0.39] : [0.24, 0.24, 0.24];
    r[i] = { round: 1, aspis: 2, parma: 3, scutum: 4, oval: 5 }[a], r[i + 1] = o[12], r[i + 2] = o[13], r[i + 3] = o[14];
    for (let h = 0; h < 3; h++)
      r[i + 4 + h] = o[h] / n, r[i + 7 + h] = o[4 + h] / n, r[i + 10 + h] = o[8 + h] / n;
    r[i + 13] = l * n, r[i + 14] = c * n, r[i + 15] = d * n;
  }
  /** M3: guarda o corpo e a cabeça de e (depois de body: a cabeça está em m.hd) */
  guardaCorpo(t, a, s, o, i, r) {
    const n = this.vb, l = this.vh, c = this.m.hd.elements, d = t * 5;
    n[d] = s, n[d + 1] = o, n[d + 2] = i, n[d + 3] = r, n[d + 4] = a.sc, l[d] = c[12], l[d + 1] = c[13], l[d + 2] = c[14], l[d + 3] = 0.15 * a.sc * (a.bigHair ? 1.18 : 1), l[d + 4] = a.extras?.some(([h]) => h === "crest" || h === "crestT" || h === "plumes" || h === "knob" || h === "conico") ? 0.22 * a.sc : 0, this.vq[t] = this.quadro;
  }
  /** M3: o ponto (px, py, pz) está dentro da pessoa t (corpo, pernas, cabeça com a crista ou escudo)? f = folga */
  dentro(t, a, s, o, i) {
    const r = this.vb, n = this.vh, l = this.ve, c = t * 5, d = r[c + 4], h = r[c + 3], f = a - r[c], u = o - r[c + 2], m = (s - r[c + 1]) / d, b = (f * Math.cos(h) - u * Math.sin(h)) / d, y = (f * Math.sin(h) + u * Math.cos(h)) / d, k = i / d;
    if (Math.abs(b) < 0.27 + k && m > 0.3 && m < 0.92 + k && Math.abs(y) < 0.14 + k || Math.abs(b) < 0.2 + k && m > -0.1 && m <= 0.3 && Math.abs(y) < 0.13 + k) return !0;
    const M = a - n[c], x = s - n[c + 1], z = o - n[c + 2], A = n[c + 3] + i;
    if (M * M + x * x + z * z < A * A || n[c + 4] > 0 && x > 0 && x < n[c + 4] + i && M * M + z * z < (0.06 + i) ** 2) return !0;
    const T = t * 16, C = l[T];
    if (C) {
      const S = a - l[T + 1], P = s - l[T + 2], q = o - l[T + 3], O = S * l[T + 10] + P * l[T + 11] + q * l[T + 12];
      if (Math.abs(O) < 0.05 + i) {
        const L = S * l[T + 4] + P * l[T + 5] + q * l[T + 6], $ = S * l[T + 7] + P * l[T + 8] + q * l[T + 9], R = l[T + 13] + i;
        if (C === 4) {
          if (Math.abs(L) < R && $ < l[T + 14] + i && $ > -l[T + 15] - i) return !0;
        } else {
          const I = $ > 0 ? l[T + 14] + i : l[T + 15] + i;
          if ((L / R) ** 2 + ($ / I) ** 2 < 1) return !0;
        }
      }
    }
    return !1;
  }
  /** M3: o golpe do gládio ou da espada longa contra uma pessoa: até onde ele vai no caminho de GOLPE (0 = erguido, 1 = o
   *  fim) antes de a lâmina encostar nela (no escudo, no ombro, na cabeça ou na crista); null = não encosta (ou a pessoa não foi
   *  desenhada agora). Faz as contas com as mesmas matrizes do desenho, no instante da pancada (guardado por unidade) */
  bladeStop(t, a, s, o, i, r, n, l) {
    if (this.vq[a] < this.quadro - 1) return null;
    const c = this.vb, d = a * 5, h = a * 16, f = this.ve, u = `${a}|${Math.round(o * 40)}|${Math.round(r * 40)}|${Math.round(n * 40)}|${Math.round(c[d] * 40)}|${Math.round(c[d + 2] * 40)}|${Math.round(c[d + 3] * 20)}|${Math.round(f[h + 1] * 25)}|${Math.round(f[h + 2] * 25)}|${Math.round(f[h + 3] * 25)}`, m = this.lamina.get(t);
    if (m && m.k === u) return m.a;
    const b = this._s0, y = this._s1, k = this._s2, M = this._sp;
    this.trs(b, o, i, r, 0, n, 0, s.sc), b.multiply(this.trs(this.m.t, 0, 0.46, 0, 0.2));
    let x = null;
    for (let z = 0; z <= 1.0001 && x === null; z += 0.025) {
      y.multiplyMatrices(b, this.trs(this.m.t, -0.215, 0.38, 0, l.up + (l.end - l.up) * z, 0, -l.rz)), k.multiplyMatrices(y, this.trs(this.m.t, 0, -0.35, 0, Math.PI - 0.75 + l.wrist * z, l.spin));
      for (let A = 0.12; A <= l.L + 1e-6; A += 0.04)
        if (M.set(0, A, 0).applyMatrix4(k), this.dentro(a, M.x, M.y, M.z, 0.025)) {
          x = Math.max(0, z - 0.025);
          break;
        }
    }
    return this.lamina.set(t, { k: u, a: x }), this.lamina.size > 512 && this.lamina.clear(), x;
  }
  /** M3: a distância (do centro do bicho, andando na direção h) até a frente do escudo da pessoa t, se o escudo estiver
   *  virado para ele e no caminho do focinho (na altura py); null = sem escudo no caminho */
  escudoNaFrente(t, a, s, o, i) {
    if (this.vq[t] < this.quadro - 1) return null;
    const r = this.ve, n = t * 16;
    if (!r[n]) return null;
    const l = Math.sin(i), c = Math.cos(i), d = l * r[n + 10] + c * r[n + 12];
    if (d > -0.3) return null;
    const h = ((r[n + 1] - a) * r[n + 10] + (r[n + 2] - s) * r[n + 11] + (r[n + 3] - o) * r[n + 12]) / d;
    if (h < 0) return null;
    const f = a + l * h - r[n + 1], u = s - r[n + 2], m = o + c * h - r[n + 3], b = f * r[n + 4] + u * r[n + 5] + m * r[n + 6], y = f * r[n + 7] + u * r[n + 8] + m * r[n + 9];
    return Math.abs(b) > r[n + 13] + 0.1 || y > r[n + 14] + 0.12 || y < -r[n + 15] - 0.12 ? null : h - 0.06;
  }
  /** o corpo de uma pessoa (pernas, saia, tronco, braços, cabeça e cabelo) na pose dada; deixa prontas as matrizes do tronco,
   *  dos braços, da cabeça e das pernas (para o escudo, a ferramenta e as peças do M3) */
  body(t, a, s, o, i, r, n, l, c, d, h, f, u, m = 0, b = 0) {
    const y = this.hm, k = this.m;
    this.trs(k.b, s, o, i, 0, r, 0, a.sc), k.hip.multiplyMatrices(k.b, this.trs(k.t, 0, 0.46, 0)), k.tor.multiplyMatrices(k.hip, this.trs(k.t, 0, 0, 0, u)), y.torso.setMatrixAt(t, k.tor), y.leg.setMatrixAt(t * 2, k.lgL.multiplyMatrices(k.hip, this.trs(k.t, 0.09, 0, 0, n, 0, m))), y.leg.setMatrixAt(t * 2 + 1, k.lgR.multiplyMatrices(k.hip, this.trs(k.t, -0.09, 0, 0, l, 0, b))), y.skirt.setMatrixAt(t, k.l.multiplyMatrices(k.hip, this.trs(k.t, 0, 0.03, 0, u * 0.35))), k.al.multiplyMatrices(k.tor, this.trs(k.t, 0.215, 0.38, 0, c, 0, -h)), y.arm.setMatrixAt(t * 2, k.al), k.ar.multiplyMatrices(k.tor, this.trs(k.t, -0.215, 0.38, 0, d, 0, -f)), y.arm.setMatrixAt(t * 2 + 1, k.ar), k.hd.multiplyMatrices(k.tor, this.trs(k.t, 0, 0.53, 0, -u * 0.6)), y.head.setMatrixAt(t, k.hd), y.hair.setMatrixAt(t, k.l.multiplyMatrices(k.hd, this.trs(k.t, 0, 0.03, -0.012, 0, 0, 0, a.bigHair ? 1.18 : 1)));
  }
  /** mount > 0: montado (altura extra do quadril, em cima do cavalo) */
  poseHuman(t, a, s, o, i, r, n, l, c, d, h, f = 0) {
    const u = this.hm, m = this.m, b = this.phase[a], y = Math.sin(b), k = d + a * 0.37, M = f > 0;
    let x = 0, z = 0, A = 0.05 + Math.sin(k * 1.3) * 0.03, T = -0.05 - Math.sin(k * 1.3) * 0.03, C = 0.07, S = -0.07, P = 0, q = 0, O = 0, L = 0, $ = 0, R = 0;
    const I = Yi(o.weapon), _ = I === "spear" && o.weapon ? o.weapon : "spear";
    let N = o.weapon, B = I === "spear" ? "torso" : o.weapon === "bow" ? "left" : "arm", w = I === "spear" ? 0.12 : o.weapon === "bow" ? 0 : o.weapon === "sling" ? Math.PI - 0.12 : o.weapon === "longsword" ? Math.PI - 1 : I === "sword" ? Math.PI - 0.3 : 0.79, J = !1, it = 0, Mt = !1, zt = o.weapon === "hasta" ? -0.55 : 0;
    const qt = () => {
      S = -0.42, C = 0.42, A = T + 0.06;
    }, Jt = t.task[a];
    if (M && (c || Jt !== Yt || t.state[a] === ge))
      A = -0.75, C = 0.1, T = -0.25, P = c ? 0.14 : 0.03;
    else if (c)
      x = y * 0.65, z = -y * 0.65, A = -y * 0.5, T = y * 0.5, q = Math.abs(Math.cos(b)) * 0.035;
    else if (Jt === ie && t.phase[a] === ql) {
      const ht = t.tgt[a], tt = t.tgtTile[a] === 1, lt = tt && t.map.tree[ht] > 0, ke = tt && t.resKind[ht] === 1, Re = !tt && t.kind[ht] >= bt, Vt = (yt, F) => {
        const H = k / yt % 1;
        H < this.lastP[a] && Qe.emit(F, i, n), this.lastP[a] = H;
      };
      if (lt)
        T = As(k / 1 % 1, -2.75, -1.35), qt(), P = 0.1 + $s(k / 1 % 1) * 0.12, N = "axe", B = "arm", w = Math.PI - 0.6, Vt(1, "work.chop");
      else if (tt && !ke)
        T = As(k / 1.15 % 1, -2.8, -0.55), qt(), P = 0.22 + $s(k / 1.15 % 1) * 0.14, N = "pick", B = "arm", w = Math.PI - 0.6, Vt(1.15, t.resKind[ht] >= 3 ? "work.pickMetal" : "work.pick");
      else if (Re)
        T = As(k / 1.4 % 1, -1.95, -0.35), qt(), P = 0.32 + $s(k / 1.4 % 1) * 0.1, N = "pick", B = "arm", w = Math.PI - 0.7, Vt(1.4, "work.hoe");
      else if (ke) {
        const yt = Math.sin(k * 4.5);
        T = -0.95 + yt * 0.45, A = -0.95 - yt * 0.45, S = -0.2, C = 0.2, P = 0.5, N = null, Vt(1.4, "work.rustle");
      } else
        T = -0.55 + Math.sin(k * 7) * 0.3, A = -0.4, P = 0.68, N = null, Vt(1.6, "work.rustle");
    } else if (Jt === le && t.state[a] !== ge) {
      const ht = k / 0.75 % 1;
      T = As(ht, -2.3, -0.7), S = -0.15, A = -0.75, P = 0.15 + $s(ht) * 0.08, N = "mallet", B = "arm", w = Math.PI - 0.75, ht < this.lastP[a] && Qe.emit("work.mallet", i, n), this.lastP[a] = ht;
    } else if (Jt === Yt && t.state[a] !== ge) {
      const ht = j[t.kind[a]], tt = 1 - Math.max(0, Math.min(1, (t.cd[a] - h) / ht.cd)), lt = t.tgt[a], ke = !!ht.hunt && lt >= 0 && t.owner[lt] === Nt;
      if (t.cd[a] > this.lastCd[a] && !ht.proj && !(ke && lt >= 0 && t.alive[lt] && t.reach(a, lt, !1) / 256 >= Mr)) {
        const yt = lt >= 0 && t.kind[lt] >= bt;
        Qe.emit(yt ? "hit.wall" : I === "sword" ? "hit.sword" : o.weapon === "axe" ? "hit.axe" : I === "spear" ? "hit.spear" : "hit.club", i, n);
      }
      const Re = lt >= 0 && t.alive[lt] ? t.reach(a, lt, !1) / 256 : 9, Vt = lt >= 0 && t.alive[lt] && t.kind[lt] >= bt && dt[t.kind[lt] - bt].wall ? this.frenteMuro(t, a, lt, i, n, l) : null;
      if (ht.proj === "arrow" || o.weapon === "bow")
        N = "bow", B = "left", w = 0, A = -1.5, C = 0.2, S = -0.3, P = -0.04, T = tt < 0.2 ? -0.95 - tt / 0.2 * 0.5 : -1.45, Mt = tt >= 0.25;
      else if (ht.proj === "stone")
        if (N = "sling", B = "arm", A = -0.55, C = 0.18, P = -0.03, tt < 0.2) {
          const yt = tt / 0.2;
          T = -0.75 - yt * 2.05, w = Math.PI / 2 + 0.7 - yt * 0.85;
        } else if (tt < 0.85)
          T = -2.8, S = -0.18, w = Math.PI / 2 - 0.1, $ = k * 15;
        else {
          const yt = (tt - 0.85) / 0.15;
          T = -2.8 + Qa(yt) * 2.05, w = Math.PI / 2 - 0.1 + yt * 0.8, P = -0.03 + yt * 0.12;
        }
      else if ((ht.proj === "spear" || ke) && Re >= Mr) {
        if (N = tt < 0.3 ? null : _, B = "torso", w = Math.PI / 2 - 0.25, it = 0.1, A = -1, P = -0.05, tt < 0.3)
          T = -1.25 + tt / 0.3 * 1.05, P = 0.12 - tt / 0.3 * 0.17;
        else if (tt < 0.75) T = -0.2 - Qa((tt - 0.3) / 0.45) * 2.55;
        else if (tt < 0.9) T = -2.75;
        else {
          const F = (tt - 0.9) / 0.1;
          T = -2.75 + F * F * 1.5, P = -0.05 + F * 0.17;
        }
        const yt = this.muroNaFrente(t, a, i, n, l);
        if (yt) {
          const F = (0.84 - 0.35 * Math.cos(T)) * o.sc + f, H = 0.35 * Math.sin(-T) * o.sc, V = Math.atan2(yt.top + 0.25 - F, Math.max(0.12, yt.d - H));
          V > 0.25 && (w = Math.PI / 2 - Math.min(1.35, V));
        }
      } else if (I === "spear" || ht.proj === "spear" || ke) {
        if (N = _, B = "torso", it = 0.05, A = o.shieldKind === "aspis" ? -0.55 : o.shield ? -0.9 : -0.5, C = 0.15, _ === "hasta")
          if (tt < 0.15) T = -2.3;
          else if (tt < 0.85) T = -2.3 - Qa((tt - 0.15) / 0.7) * 0.6;
          else {
            const X = (tt - 0.85) / 0.15;
            T = -2.9 + X * X * 0.6;
          }
        else if (tt < 0.15) T = -1.25;
        else if (tt < 0.85) T = -1.25 + Qa((tt - 0.15) / 0.7) * 0.9;
        else {
          const X = (tt - 0.85) / 0.15;
          T = -0.35 - X * X * 0.9;
        }
        P = 0.06 + (tt > 0.85 ? (tt - 0.85) / 0.15 : tt < 0.15 ? 1 - tt / 0.15 : 0) * 0.12;
        let yt = Re, F = 0.72, H = lt >= 0 ? Math.hypot(t.x[lt] - t.x[a], t.z[lt] - t.z[a]) / 256 : Re;
        if (lt >= 0 && this.recuo[lt] > 0 && t.tgt[lt] === a && (H += this.recuo[lt], yt += this.recuo[lt]), Vt)
          yt = Vt.d, H = Vt.d, F = Math.min(0.72, Vt.top * 0.6);
        else if (lt >= 0 && t.alive[lt] && t.kind[lt] < St) {
          const X = ua[j[t.kind[lt]].key];
          if (F = Ll(t.kind[lt]), X) {
            const ut = Math.cos(Math.atan2(t.x[a] - t.x[lt], t.z[a] - t.z[lt]) - this.heading[lt]);
            yt = H - Math.max(X.body[0] * 0.55, X.body[2] * 0.5 * Math.abs(ut));
          } else {
            const ut = j[t.kind[lt]].radius;
            yt = H - (ut > 0.35 ? ut * 0.85 : 0.2);
          }
        }
        const V = 0.35 * Math.sin(-T), W = (0.84 - 0.35 * Math.cos(T)) * o.sc + f, U = Math.atan2(W - F, Math.max(0.4, H - V));
        w = Math.PI / 2 + U, zt = Math.max(0, V + (Nu[_] ?? 1.4) * Math.cos(U) - yt + 0.03);
      } else {
        N || (N = "club");
        const yt = lt >= 0 && t.alive[lt] ? t.kind[lt] >= bt ? dt[t.kind[lt] - bt].estrada ? 0.15 : 1 : ju(t.kind[lt]) : 0.6, F = (N === "gladius" || N === "longsword") && !Vt && lt >= 0 && t.alive[lt] && t.kind[lt] < St && !ao.has(j[t.kind[lt]].key) && this.vq[lt] >= this.quadro - 1;
        if (F) {
          const U = Math.hypot(t.x[lt] - t.x[a], t.z[lt] - t.z[a]) / 256, X = Math.max(0, Math.min(0.35, (N === "longsword" ? 1.15 : 1) - U));
          this.recuo[a] += (X - this.recuo[a]) * 0.25, J = !0, i -= Math.sin(l) * this.recuo[a], n -= Math.cos(l) * this.recuo[a];
        }
        const H = yt + (Yi(N) === "sword" ? 0.18 : 0), V = N === "longsword" ? 0.72 : 0.5;
        let W = -0.6;
        for (; W > -2.2 && (0.84 - 0.35 * Math.cos(W) - V * Math.cos(W - 0.75)) * o.sc + f < H; ) W -= 0.05;
        if (Vt) {
          const U = (E) => (0.84 - 0.35 * Math.cos(E) - V * Math.cos(E - 0.75)) * o.sc + f, X = (E) => (0.35 * Math.sin(-E) + V * Math.sin(0.75 - E)) * o.sc + 0.06;
          R = Math.max(0, Math.min(0.5, Vt.d - 0.74 * o.sc));
          const ut = Vt.d - R;
          let vt = -2.6;
          for (; vt < -0.6 && !(X(vt) >= ut - 0.02 && (U(vt) <= Vt.top + 0.04 || X(vt) >= ut + Vt.esp)); ) vt += 0.04;
          W = vt;
        }
        if (B = "arm", w = Math.PI - 0.75, T = As(tt, -2.6, Math.max(-2.25, W)), S = -0.15, A = -0.5, P = 0.08 + $s(tt) * 0.12, R) {
          const U = R * $s(tt);
          i += Math.sin(l) * U, n += Math.cos(l) * U;
        }
        if (Yi(N) === "sword" && ($ = 0.22), F) {
          const U = Lu[N], X = this.bladeStop(a, lt, o, i, r + f, n, l, U) ?? 1;
          T = As(tt, U.up, U.up + (U.end - U.up) * X), w = Math.PI - 0.75 + U.wrist * Math.max(0, Math.min(X, (T - U.up) / (U.end - U.up))), $ = U.spin, S = U.rz;
        }
      }
    }
    !J && this.recuo[a] > 0 && (this.recuo[a] = this.recuo[a] < 4e-3 ? 0 : this.recuo[a] * 0.75, i -= Math.sin(l) * this.recuo[a], n -= Math.cos(l) * this.recuo[a]), M && (x = z = -0.38, O = 0.5, L = -0.5), this.lastCd[a] = t.cd[a], this.lastCarry[a] > 0 && t.carry[a] === 0 && t.task[a] === ie && Qe.emit(["drop.food", "drop.wood", "drop.stone", "drop.metal", "drop.metal"][t.carryRes[a]] ?? "drop.food", i, n), this.lastCarry[a] = t.carry[a];
    const Lt = t.testudo[a] === 1 && o.shieldKind === "scutum" && !M;
    if (Lt && (A = -2.95, C = 0.12), this.body(s, o, i, r + q + f, n, l, x, z, A, T, C, S, P, O, L), o.shield) {
      const ht = o.shieldKind ?? "round", tt = wu[ht] ?? [0.04, -0.24, 0.13];
      this.v.set(tt[0], tt[1], tt[2]).applyMatrix4(m.al), m.l.copy(m.tor).setPosition(this.v), Lt && m.l.multiplyMatrices(m.tor, this.trs(m.t, 0.06, 0.775, 0, -Math.PI / 2 + 0.1)), M && ht !== "round" && m.l.multiply(this.trs(m.t, 0.05, 0, -0.08, 0, 0.9)), this.guardaEscudo(a, ht, m.l), ht === "round" ? u.shield.setMatrixAt(s, m.l) : (u.shield.setMatrixAt(s, Ue), ht === "aspis" ? (this.put("aspis", m.l), this.put("emblem", m.l, o.team ?? "#888")) : ht === "scutum" ? (this.put("scutum", m.l, o.shield), this.put("scutumTrim", m.l)) : ht === "oval" ? this.put("oval", m.l, o.shield) : this.put(ht, m.l));
    } else
      u.shield.setMatrixAt(s, Ue), this.ve[a * 16] = 0;
    this.guardaCorpo(a, o, i, r + q + f, n, l);
    for (const ht of Wi) u[ht].setMatrixAt(s, Ue);
    if (N && (B === "arm" ? this.tool(s, N, m.l.multiplyMatrices(m.ar, this.trs(m.t, 0, -0.35, 0, w, $))) : (this.gripTorso(m.l, B === "left" ? m.al : m.ar, B === "left" ? 0.02 : 0, w, B === "torso" ? it : 0), zt && m.l.multiply(this.trs(m.t, 0, -zt, 0)), this.tool(s, N, m.l))), o.extras) for (const [ht, tt, lt] of o.extras)
      tt === "legs" ? (this.put(ht, m.lgL), this.put(ht, m.lgR)) : this.put(ht, tt === "head" ? m.hd : m.tor, lt);
    Mt && u.arrow.setMatrixAt(s, this.gripTorso(m.l, m.al, 0.02, Math.PI / 2, -0.12)), t.carry[a] > 0 && t.carryRes[a] === 4 ? (u.carry.setMatrixAt(s, Ue), this.put("prataCarga", m.l.multiplyMatrices(m.tor, this.trs(m.t, 0, 0.2, -0.19)))) : t.carry[a] > 0 ? (u.carry.setMatrixAt(s, m.l.multiplyMatrices(m.tor, this.trs(m.t, 0, 0.2, -0.19))), u.carry.setColorAt(s, this.c.set(qu[t.carryRes[a]] ?? "#888")), u.carry.instanceColor && (u.carry.instanceColor.needsUpdate = !0)) : u.carry.setMatrixAt(s, Ue);
  }
  poseAnimal(t, a, s, o, i, r, n, l, c, d, h, f, u, m = !1, b = 0, y = 0, k = !1, M = !1, x = 0) {
    const z = this.am, A = this.m, [T, C, S] = a.body, [P, q, O] = a.head, L = a.leg + C * 0.5, $ = n ? Math.sin(l) * (h ? 0.8 : 0.45) : 0, R = n ? Math.abs(Math.cos(l)) * (h ? 0.06 : 0.025) : 0;
    d ? this.trs(A.b, s, o + T * 0.5 - L * 0, i, 0, r, Math.PI / 2, u) : this.trs(A.b, s, o + R, i, 0, r, 0, u), d && A.b.multiply(this.trs(A.t, 0, -L + T * 0.1, 0)), x && A.b.multiply(this.trs(A.t, 0, 0, x)), b > 0 && A.b.multiply(this.trs(A.t, 0, 0, y * b, 0.1 * b)), z.body.setMatrixAt(t, A.l.multiplyMatrices(A.b, this.trs(A.t, 0, L, 0, 0, 0, 0, T, C, S))), [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([w, J], it) => z.leg.setMatrixAt(t * 4 + it, A.l.multiplyMatrices(A.b, this.trs(A.t, w * T * 0.32, a.leg, J * S * 0.36, w * J > 0 ? $ : -$, 0, 0, a.legW, a.leg, a.legW))));
    const I = d ? 0.2 : M ? h ? 0.22 : n ? 0.08 : 0.12 + Math.sin(c * 1.3 + s) * 0.04 : m ? 0.05 + b * 0.55 : n ? h ? 0.15 : -0.3 : 0.9 + Math.sin(c * 1.7 + s) * 0.08;
    A.hd.multiplyMatrices(A.b, this.trs(A.t, 0, L + C * 0.3, S * 0.46, I));
    const _ = a.neckTilt ?? 0.29, N = a.neckW ?? 0.72;
    z.neck.setMatrixAt(t, A.l.multiplyMatrices(A.hd, this.trs(A.t, 0, -0.04, 0, _, 0, 0, P * N, a.neck * 1.05 + 0.1, q * N))), M ? z.collar.setMatrixAt(t, A.l.multiplyMatrices(A.b, this.trs(A.t, 0, L + C * 0.5 - 0.17, -S * 0.04, 0, 0, 0, T * 1.14, 0.22, S * 0.4))) : z.collar.setMatrixAt(t, k ? A.l.multiplyMatrices(A.hd, this.trs(A.t, 0, a.neck * 0.45, a.neck * 0.13, 0.29, 0, 0, P * 0.9, 0.06, q * 0.9)) : Ue), A.hd.multiply(this.trs(A.t, 0, a.neck * Math.cos(_) / Math.cos(0.29), a.neck * Math.sin(_) * (0.3 / Math.sin(0.29)) + O * 0.3, -I * 0.6 + (a.headTilt ?? 0))), z.head.setMatrixAt(t, A.l.multiplyMatrices(A.hd, this.trs(A.t, 0, 0, 0, 0, 0, 0, P, q, O)));
    const B = Math.min(P / 0.15, 1.35);
    z.ears.setMatrixAt(t, A.l.multiplyMatrices(A.hd, this.trs(A.t, 0, q * 0.5, -O * 0.2, -(a.headTilt ?? 0) * 0.85, 0, 0, B, B, B))), z.antlers.setMatrixAt(t, f && a.antl ? A.l.multiplyMatrices(A.hd, this.trs(A.t, 0, q * 0.45, -O * 0.12)) : Ue), z.horns.setMatrixAt(t, a.horns ? A.l.multiplyMatrices(A.hd, this.trs(A.t, 0, q * 0.35, O * 0.02)) : Ue), z.tusks.setMatrixAt(t, a.tusks ? A.l.multiplyMatrices(A.hd, this.trs(A.t, 0, -q * 0.25, O * 0.72, -0.6)) : Ue), z.tail.setMatrixAt(t, A.l.multiplyMatrices(A.b, this.trs(A.t, 0, L + C * 0.32, -S * 0.5, -0.4 + (n ? Math.sin(l * 2) * 0.15 : Math.sin(c * 3 + s) * 0.06), 0, 0, a.tail[0], a.tail[1], a.tail[2])));
  }
  /** aríete: rodas giram andando; atacando, o tronco recua devagar e bate rápido */
  poseRam(t, a, s, o, i, r, n, l) {
    const c = this.rm, d = this.m, h = this.phase[a];
    t.task[a] === Yt && t.cd[a] > this.lastCd[a] && Qe.emit("ram.boom", o, r), this.lastCd[a] = t.cd[a];
    {
      const b = h / Math.PI % 2;
      b < this.lastP[a] && Qe.emit("ram.creak", o, r, 0.7), this.lastP[a] = b;
    }
    this.trs(d.b, o, i, r, 0, n, 0), c.body.setMatrixAt(s, d.b), c.cloth.setMatrixAt(s, d.b), [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([b, y], k) => c.wheel.setMatrixAt(s * 4 + k, d.l.multiplyMatrices(d.b, this.trs(d.t, b * 0.5, 0.22, y * 0.55, h))));
    let f = 0;
    if (t.task[a] === Yt && t.state[a] !== ge) {
      const b = 1 - Math.max(0, Math.min(1, (t.cd[a] - l) / j[t.kind[a]].cd));
      f = b < 0.15 ? 0.06 * (1 - b / 0.15) : b < 0.85 ? Qa((b - 0.15) / 0.7) * 0.5 : 0.5 * (1 - ((b - 0.85) / 0.15) ** 2);
    }
    let u = 0;
    const m = t.tgt[a];
    if (t.task[a] === Yt && m >= 0 && t.alive[m] && t.kind[m] >= bt) {
      const b = y0(t, m, o, r, Math.sin(n), Math.cos(n), 0.62);
      b !== null && (u = Math.max(0, Math.min(0.9, b - 1.33)));
    }
    c.log.setMatrixAt(s, d.l.multiplyMatrices(d.b, this.trs(d.t, 0, 0.62, 0.05 + u - f)));
  }
  /** escorpião e balista (M3): as rodas giram andando; atacando, a manivela puxa os braços para trás devagar (o operador gira a
   *  manivela) e o virote ou a pedra aparece na calha; no disparo, os braços voltam de uma vez. Parada sem alvo: armada */
  poseMachine(t, a, s, o, i, r, n, l, c, d, h) {
    const f = this.m, u = o ? "b" : "s", m = t.players[t.owner[a]]?.color ?? "#888", b = t.task[a] === Yt && t.state[a] !== ge, y = b ? 1 - Math.max(0, Math.min(1, (t.cd[a] - h) / j[t.kind[a]].cd)) : 1, k = c ? 0.3 : y < 0.1 ? 0 : y < 0.85 ? Qa((y - 0.1) / 0.75) : 1, M = !c && y >= 0.3;
    this.lastCd[a] = t.cd[a], this.trs(f.b, i, r, n, 0, l, 0), this.put(u + "Body", f.b), this.put(u + "Plate", f.b, m);
    const x = o ? [[0.52, 0.26, 0.55], [-0.52, 0.26, 0.55], [0.52, 0.26, -0.55], [-0.52, 0.26, -0.55]] : [[0.34, 0.2, -0.32], [-0.34, 0.2, -0.32]];
    for (const [O, L, $] of x) this.put(u + "Wheel", f.l.multiplyMatrices(f.b, this.trs(f.t, O, L, $, this.phase[a])));
    const z = o ? { px: 0.335, py: 1.11, pz: 0.62, L: 0.5, back: 0.55 } : { px: 0.165, py: 0.87, pz: 0.22, L: 0.3, back: 0.36 }, A = -0.12 + k * 0.82, T = Math.cos(A), C = Math.sin(A);
    this.put(u + "Arm", f.l.multiplyMatrices(f.b, this.trs(f.t, z.px, z.py, z.pz, 0, A))), this.put(u + "Arm", f.l.multiplyMatrices(f.b, this.trs(f.t, -z.px, z.py, z.pz, 0, Math.PI - A)));
    const S = z.px + z.L * T, P = z.pz - z.L * C, q = P - 0.02 - z.back * k;
    for (const O of [-1, 1]) this.put(u + "String", this.cord(O * S, z.py, P, 0, z.py, q));
    M && this.put(o ? "bStone" : "sBolt", f.l.multiplyMatrices(f.b, this.trs(f.t, 0, o ? z.py + 0.06 : z.py, q + (o ? 0.42 : 0.72)))), this.crew(t, a, s, i, n, l, o ? -1.1 : -0.8, o ? -1.8 : -1.55, c, b && y < 0.85, d);
  }
  /** corda esticada de a até b (no espaço da máquina, m.b) */
  cord(t, a, s, o, i, r) {
    this._d.set(o - t, i - a, r - s);
    const n = this._d.length() || 1e-3;
    return this._d.divideScalar(n), this._cq.setFromUnitVectors(this._za, this._d), this._cp.set(t, a, s), this._cs.set(1, 1, n), this.m.l.multiplyMatrices(this.m.b, this.m.t.compose(this._cp, this._cq, this._cs));
  }
  /** o operador da máquina: em pé atrás dela (dz, no espaço da máquina), virado para a frente, com capacete e a túnica do time.
   *  Andando, empurra; na carga, gira a manivela (os braços em volta de ang); esperando, fica com a mão na manivela */
  crew(t, a, s, o, i, r, n, l, c, d, h) {
    const f = t.owner[a], u = t.players[f]?.color ?? "#888", m = Ka(a * 7 + 1), b = Ka(a * 13 + 5), y = $e(Vn, m), k = { skin: y, hair: $e(Kn, b), tunic: u, skirt: $e(Xn, m), legs: y, arms: y, weapon: null, shield: null, bigHair: !1, sc: 1, helmet: !0, team: u }, M = "crew:" + f;
    (this.slotH[s] !== a + 8192 || this.lookKey[s] !== M) && (this.slotH[s] = a + 8192, this.lookKey[s] = M, this.colorHuman(s, k));
    const x = o + Math.sin(r) * n, z = i + Math.cos(r) * n, A = h * 6 + a;
    let T = 0, C = 0, S = l + 0.5, P = l, q = 0.08;
    if (c) {
      const L = Math.sin(A * 1.4);
      T = L * 0.55, C = -L * 0.55, S = P = -1.3, q = 0.22;
    } else if (d) {
      const L = Math.sin(A);
      P = l + L * 0.3, S = l - L * 0.3, q = 0.16;
    }
    this.body(s, k, x, Et(t.map, x, z), z, r, T, C, S, P, 0.1, -0.1, q);
    const O = this.hm;
    O.shield.setMatrixAt(s, Ue), O.carry.setMatrixAt(s, Ue);
    for (const L of Wi) O[L].setMatrixAt(s, Ue);
  }
}
const Dt = "#6e4f37", ye = "#8a6545", Ji = "#a0754c", Xa = "#c9a75e", Ts = "#b8954f", Bo = "#cdb48a", zr = "#9b968c", e0 = "#b98b62", Ne = "#b5813e", Zs = "#8a857c", Do = "#a7a196";
function Fo(e, t, a, s, o, i, r) {
  const n = r() * xe;
  e.add("cone7", i, p(t, 0, a, n, s * 2, o, s * 2));
  for (let l = 0; l < 3; l++) {
    const c = l * xe / 3 + n;
    e.add("cyl5", Dt, p(t + Math.cos(c) * 0.08, o - 0.3, a + Math.sin(c) * 0.08, 0, 0.05, 0.6, 0.05, Math.sin(c) * 0.3, Math.cos(c) * 0.3));
  }
  e.add("box", "#3b2b1f", p(t + Math.sin(n) * s * 0.95, 0, a + Math.cos(n) * s * 0.95, n, 0.36, o * 0.4, 0.05, -Math.atan2(s, o)));
}
function a0(e, t, a, s, o, i, r, n, l, c = 0) {
  e.add("cyl8", n, p(t, 0, a, c, s * 2, i, o * 2)), e.add("cone7", l, p(t, i - 0.06, a, c, s * 2 + 0.44, r, o * 2 + 0.44));
  const d = i - 0.06 + r * 0.86, h = Math.sin(c), f = Math.cos(c), u = Math.cos(c), m = -Math.sin(c);
  for (const b of [-1, 1]) e.add("cyl5", Dt, p(t + u * b * 0.05, d, a + m * b * 0.05, c, 0.045, 0.42, 0.045, 0, b * 0.62));
  e.add("box", "#3a2a1e", p(t + h * o * 0.94, 0, a + f * o * 0.94, c, 0.42, i * 0.8, 0.08));
}
function Zi(e, t, a, s, o, i, r, n) {
  const l = Math.cos(r), c = -Math.sin(r), d = Math.sin(r), h = Math.cos(r);
  for (const [f, u] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) e.add("cyl5", Dt, p(t + l * f * s / 2 + d * u * o / 2, 0, a + c * f * s / 2 + h * u * o / 2, 0, 0.07, u > 0 ? 1.15 : 1.35, 0.07));
  e.add("box", i, p(t, 1.24, a, r, s + 0.2, 0.05, o + 0.3, 0.18)), e.add("box", ye, p(t + d * o * 0.3, 0, a + h * o * 0.3, r, s * 0.9, 0.55, 0.32)), n.forEach((f, u) => e.add(u % 2 ? "ico" : "cyl8", f, p(t + d * o * 0.3 + l * (u - (n.length - 1) / 2) * 0.24, 0.55, a + h * o * 0.3 + c * (u - (n.length - 1) / 2) * 0.24, 0, 0.17, u % 2 ? 0.17 : 0.2, 0.17)));
}
function Hu(e, t, a, s, o) {
  const i = Math.sin(s), r = Math.cos(s), n = Math.cos(s), l = -Math.sin(s);
  e.add("box", o, p(t, 0.78, a, s, 0.34, 0.42, 1));
  for (const [c, d] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) e.add("box", o, p(t + n * c * 0.12 + i * d * 0.36, 0, a + l * c * 0.12 + r * d * 0.36, s, 0.09, 0.8, 0.09));
  e.add("box", o, p(t + i * 0.52, 1, a + r * 0.52, s, 0.16, 0.5, 0.2, 0.5)), e.add("box", o, p(t + i * 0.72, 1.34, a + r * 0.72, s, 0.15, 0.17, 0.42, 0.25)), e.add("box", "#2a211b", p(t + i * 0.5, 1.1, a + r * 0.5, s, 0.05, 0.42, 0.12, 0.5)), e.add("box", "#2a211b", p(t - i * 0.52, 0.55, a - r * 0.52, s, 0.07, 0.42, 0.07, -0.25));
}
function s0(e, t, a, s, o, i, r = 0) {
  e.add("cyl8", "#6b4a2f", p(t, a + o * Math.cos(r), s, i, o * 2, 0.08, o * 2, 0, Math.PI / 2 + r));
}
function No(e, t, a, s = 1) {
  for (let o = 0; o < 9; o++) {
    const i = o / 9 * xe;
    e.add("dode", "#8a857c", p(t + Math.cos(i) * 0.5 * s, 0.05, a + Math.sin(i) * 0.5 * s, i, 0.24 * s, 0.18 * s, 0.24 * s));
  }
  e.add("cyl5", "#4a3526", p(t, 0.08, a, 0.3, 0.1, 0.8 * s, 0.1, Math.PI / 2, 0)), e.add("cyl5", "#4a3526", p(t, 0.1, a, 1.9, 0.1, 0.8 * s, 0.1, Math.PI / 2, 0));
}
function wo(e, t, a, s, o, i, r, n, l, c = 0, d = 0) {
  e.add("box", n, p(t, d, a, c, s, i, o)), e.add("prism", l, p(t, d + i - 0.04, a, c, s + 0.4, r, o + 0.36)), e.add("box", "#3a2a1e", p(t + Math.sin(c) * (o / 2 + 0.01), d, a + Math.cos(c) * (o / 2 + 0.01), c, Math.min(0.5, s * 0.3), i * 0.72, 0.06));
}
function o0(e, t, a, s) {
  for (let o = 0; o < a; o++) {
    const i = o / a * xe;
    e.add("box", zr, p(Math.cos(i) * t, 0, Math.sin(i) * t, i, 0.3, s * (0.8 + o % 3 * 0.15), 0.22));
  }
}
function Uu(e, t) {
  const a = Math.round(t * 4);
  for (let s = 0; s <= a; s++) {
    const o = -t + s * 2 * t / a;
    for (const [i, r] of [[o, -t], [o, t], [-t, o], [t, o]]) e.add("cyl5", Dt, p(i, 0, r, 0, 0.08, 0.6, 0.08));
  }
  for (const s of [0.25, 0.48])
    e.add("box", ye, p(0, s, -t, 0, t * 2, 0.05, 0.05)), e.add("box", ye, p(0, s, t, 0, t * 2, 0.05, 0.05)), e.add("box", ye, p(-t, s, 0, 0, 0.05, 0.05, t * 2)), e.add("box", ye, p(t, s, 0, 0, 0.05, 0.05, t * 2));
}
function Qi(e, t, a, s) {
  e.add("ico", "#ece6d6", p(t, 0.32, a, s, 0.5, 0.36, 0.62)), e.add("box", "#3a332e", p(t + Math.sin(s) * 0.32, 0.36, a + Math.cos(s) * 0.32, s, 0.13, 0.16, 0.2));
  for (const [o, i] of [[-0.1, -0.15], [0.1, -0.15], [-0.1, 0.15], [0.1, 0.15]]) e.add("box", "#3a332e", p(t + o, 0, a + i, s, 0.05, 0.2, 0.05));
}
const bs = "#b4532f", $a = "#94402a", _s = "#ede6d7", Ea = "#ddd2bd", ro = "#d3ae79", Ta = "#b9673e", ka = "#c9b98e", Gu = "#b9a87e", vs = "#d6c9a2", Wu = "#6c624e", Vu = "#b3ac9d", Ku = "#a59e8f", aa = "#e0dacb", us = "#d0c9b8", Ae = "#f4f0e7", Xu = "#b06a40", Yu = "#d8c69a", i0 = "#dfe3e8", r0 = "#6f7276", gi = "#4c9cc0", fe = "#33261c", fa = (e, t, a) => [e * Math.cos(a) + t * Math.sin(a), -e * Math.sin(a) + t * Math.cos(a)], Ju = (e, t, a, s, o, i, r, n = 0.03) => e.poly(t, [[a, r, s], [o, r, s], [o, r, i], [a, r, i]], n);
function ra(e, t, a, s, o, i, r, n = 0, l = bs) {
  e.add("prism", l, p(t, a, s, n, o, i, r), 0.03);
  const c = Math.max(3, Math.round(r / 0.2)), d = Math.hypot(o / 2, i), h = Math.atan2(i, o / 2);
  for (const f of [-1, 1]) for (let u = 0; u < c; u++) {
    const [m, b] = fa(f * o / 4, -r / 2 + (u + 0.5) * r / c, n);
    e.add("box", $a, p(t + m, a + i / 2, s + b, n, d * 0.97, 0.03, 0.05, 0, -f * h), 0.04);
  }
  e.add("box", $a, p(t, a + i - 0.035, s, n, 0.09, 0.07, r), 0.03);
}
function tn(e, t, a, s, o, i, r, n, l) {
  const [c, d] = fa(0, r / 2 + 0.013, n);
  e.add("prism", l, p(t + c, a + 0.035, s + d, n, o * 0.84, i * 0.82, 0.026), 0.02);
}
function n0(e, t, a, s) {
  e.add("cone4", bs, p(0, t, 0, Math.PI / 4, a, s, a), 0.03);
  const o = Math.hypot(a / 2, s), i = Math.atan2(a / 2, s);
  for (let r = 0; r < 4; r++) {
    const n = r * Math.PI / 2 + Math.PI / 4;
    e.add("box", $a, p(0, t + s, 0, n, 0.07, o, 0.07, Math.PI - i), 0.03);
  }
  e.add("cone4", Ta, p(0, t + s - 0.04, 0, Math.PI / 4, 0.14, 0.2, 0.14), 0.03);
}
function Ca(e, t, a, s, o, i, r, n = r, l = !1) {
  if (e.add("box", n, p(t, a, s, 0, i * 2.7, 0.05, i * 2.7), 0.02), e.add("cyl8", r, p(t, a + 0.05, s, 0, i * 2, o - 0.12, i * 2), 0.02), e.add("box", n, p(t, a + o - 0.075, s, Math.PI / 4, i * 2.1, 0.04, i * 2.1), 0.02), e.add("box", n, p(t, a + o - 0.04, s, 0, i * 2.9, 0.04, i * 2.9), 0.02), l) for (const c of [-1, 1]) e.add("cyl8", n, p(t + c * i * 1.3, a + o - 0.095, s - i * 1.3, 0, 0.075, i * 2.6, 0.075, Math.PI / 2), 0.02);
}
function jl(e, t, a, s = 1, o = Xu) {
  e.add("ico", o, p(t, 0.2 * s, a, 0, 0.19 * s, 0.34 * s, 0.19 * s), 0.08), e.add("cyl5", o, p(t, 0.34 * s, a, 0, 0.065 * s, 0.13 * s, 0.065 * s), 0.08), e.add("cyl8", o, p(t, 0.46 * s, a, 0, 0.09 * s, 0.025 * s, 0.09 * s), 0.08);
  for (const i of [-1, 1]) e.add("box", o, p(t + i * 0.055 * s, 0.33 * s, a, 0, 0.02 * s, 0.12 * s, 0.03 * s, 0, i * 0.3), 0.08);
}
function l0(e, t, a, s, o, i = 1) {
  e.add("ico", Yu, p(t, a + 0.13 * i, s, o, 0.3 * i, 0.27 * i, 0.25 * i), 0.12), e.add("cyl5", "#a89670", p(t, a + 0.24 * i, s, o, 0.07 * i, 0.07 * i, 0.07 * i), 0.05);
}
const Lo = 0.42;
function Ar(e, t, a, s, o, i = !1) {
  i ? (e.add("cyl8", s, p(t, 0, a, 0, 0.56, 0.34, 0.56), 0.03), e.add("cyl8", o, p(t, 0.34, a, 0, 0.64, 0.06, 0.64), 0.02)) : (e.add("box", s, p(t, 0, a, 0, 0.36, 0.34, 0.34), 0.03), e.add("box", o, p(t, 0.34, a, 0, 0.44, 0.06, 0.42), 0.02)), e.add("cyl8", "#3b2d24", p(t, 0.4, a, 0, 0.3, 0.02, 0.3), 0);
}
function c0(e, t, a, s) {
  e.add("box", s, p(t, 0, a, 0, 0.36, 0.32, 0.36), 0.02), Ca(e, t, 0.32, a, 1.25, 0.08, s);
  const o = "#c9a24a";
  e.add("box", o, p(t, 1.57, a, 0, 0.12, 0.26, 0.09), 0.05), e.add("ico", o, p(t, 1.9, a, 0, 0.1, 0.11, 0.1), 0.05), e.add("box", o, p(t + 0.08, 1.7, a, 0, 0.04, 0.24, 0.04, 0, -0.5), 0.05);
}
function Zu(e, t, a = !1) {
  const s = t ? aa : Vu, o = t ? us : Ku, i = t ? "#aaa393" : "#87806f";
  e.add("box", i, p(0, -0.45, 0, 0, 3.86, 0.5, 3.86), 0.02);
  const r = 6, n = 3.86 / r;
  for (let l = 0; l < r; l++) for (let c = 0; c < r; c++) Ju(e, (l * 7 + c * 5) % 3 ? s : o, -1.93 + l * n + 0.02, -1.93 + c * n + 0.02, -1.93 + (l + 1) * n - 0.02, -1.93 + (c + 1) * n - 0.02, 0.06);
  if (t) {
    e.add("box", us, p(0, 0.05, -1, 0, 3.1, 0.22, 1.42), 0.02);
    for (let l = 0; l < 2; l++) e.add("box", aa, p(0, 0.05, -0.27 + l * 0, 0, 2.2, 0.15 - l * 0.07, 0.12 + (1 - l) * 0.12), 0.02);
    e.add("box", _s, p(0, 0.27, -1.2, 0, 2.9, 1.35, 0.96)), e.add("box", Ne, p(0, 0.27, -0.71, 0, 0.56, 0.9, 0.03), 0.02);
    for (const l of [-0.95, 0.95]) e.add("box", fe, p(l, 0.85, -0.71, 0, 0.22, 0.4, 0.03), 0);
    for (let l = 0; l < 6; l++) Ca(e, -1.35 + l * 0.54, 0.27, -0.42, 1.35, 0.065, Ae, Ae, !0);
    e.add("box", Ea, p(0, 1.62, -0.92, 0, 3.12, 0.14, 1.6), 0.02), ra(e, 0, 1.76, -0.92, 3.2, 0.62, 1.62, 0), tn(e, 0, 1.76, -0.92, 3.2, 0.62, 1.62, 0, _s), e.add("box", us, p(-0.55, 0.06, 0.85, 0, 1.3, 0.44, 0.6), 0.02), e.add("box", aa, p(-0.55, 0.5, 0.85, 0, 1.36, 0.06, 0.66), 0.02);
    for (const l of [-1, -0.55, -0.1]) e.add("cone4", Ne, p(l, 0.28, 1.15, Math.PI / 4, 0.13, 0.24, 0.13, Math.PI / 2), 0.03);
    for (const l of [-1.15, 0.05]) e.add("box", aa, p(l, 0.56, 0.85, 0, 0.06, 0.2, 0.6), 0.02);
    if (Ar(e, 1.2, 1.3, Ae, aa, !0), !a) c0(e, -1.45, 1.5, Ae);
    else {
      e.add("box", Ae, p(-1.45, 0.06, 1.45, 0, 0.42, 0.34, 0.42), 0.02), e.add("cyl12", Ae, p(-1.45, 0.4, 1.45, 0, 0.26, 2.1, 0.26), 0.02);
      const l = 0.135, c = 0.3, d = 12, h = Math.atan2(c, 2 * Math.PI * l);
      for (let f = 0; f < 6 * d; f++) {
        const u = f * 2 * Math.PI / d;
        e.add("box", "#d9d2c2", p(-1.45 + Math.sin(u) * l, 0.55 + f * c / d, 1.45 + Math.cos(u) * l, u, 2 * Math.PI * l / d * 1.08, 0.035, 0.025, 0, h), 0.02);
      }
      e.add("box", Ae, p(-1.45, 2.5, 1.45, 0, 0.34, 0.07, 0.34), 0.02), e.add("cone7", jo, p(-1.45, 2.57, 1.45, 0, 0.16, 0.3, 0.14), 0.03), e.add("ico", jo, p(-1.45, 2.93, 1.45, 0, 0.1, 0.11, 0.1), 0.03);
      for (const [f, u, m] of [[-1.42, 1.78, 1], [1.42, 1.78, 1], [0, 2.4, 1.15]])
        e.add("box", Ae, p(f, u - 0.03, -0.2, 0, 0.17 * m, 0.09, 0.17 * m), 0.02), e.add("cone7", jo, p(f, u + 0.06, -0.2, 0, 0.14 * m, 0.26 * m, 0.12 * m), 0.03), e.add("ico", jo, p(f, u + 0.06 + 0.3 * m, -0.2, 0, 0.08 * m, 0.09 * m, 0.08 * m), 0.03);
    }
  } else {
    e.add("box", ro, p(0, 0.05, -1.15, 0, 3, 1.2, 1)), e.add("box", Ta, p(0, 1.12, -1.15, 0, 3.04, 0.13, 1.04), 0.02), e.add("box", fe, p(0, 0.05, -0.64, 0, 0.42, 0.72, 0.03), 0);
    for (const l of [-1, 1]) e.add("box", fe, p(l, 0.55, -0.64, 0, 0.24, 0.3, 0.03), 0);
    for (let l = 0; l < 5; l++) Ca(e, -1.3 + l * 0.65, 0.05, -0.32, 1.12, 0.075, "#eadfc6", ro);
    e.add("box", Ta, p(0, 1.17, -0.32, 0, 2.86, 0.1, 0.2), 0.02), ra(e, 0, 1.25, -0.95, 1.72, 0.5, 3.15, Math.PI / 2), Ar(e, 1.2, 1.3, ka, vs, !0), c0(e, -1.3, 1.25, vs), e.add("cyl8", ka, p(-0.15, 0.06, 0.95, 0, 0.44, 0.28, 0.44), 0.03), e.add("cyl8", "#2c3a40", p(-0.15, 0.3, 0.95, 0, 0.3, 0.05, 0.3), 0);
  }
}
function Qu(e, t) {
  const a = t ? "#f0e9dc" : "#d9bb8c", s = t ? 1 : 0.9, o = 0.8, i = 0.15, r = 0.25, n = t ? "#b8553a" : "#c9925f", l = o + 0.1, c = s + 0.1, d = s - 0.14, h = Math.atan2(c - d, l - r);
  e.add("box", t ? "#c9c0ae" : "#b9a684", p(0, -0.3, 0, 0, o * 2 + 0.04, 0.33, o * 2 + 0.04), 0.02);
  for (const f of [-1, 1])
    e.add("box", a, p(0, 0, f * (o - i / 2), 0, o * 2, s - 0.012, i)), e.add("box", a, p(f * (o - i / 2), 0, 0, 0, i, s - 0.012, o * 2 - i * 2));
  if (t) for (const f of [-1, 1])
    e.add("box", "#a5432f", p(0, 0, f * (o + 3e-3), 0, o * 2 + 0.012, 0.16, 0.02), 0.02), e.add("box", "#a5432f", p(f * (o + 3e-3), 0, 0, 0, 0.02, 0.16, o * 2), 0.02);
  for (const f of [-1, 1])
    e.add("box", n, p(0, 0, f * (r + 0.02), 0, r * 2 + 0.08, d - 0.02, 0.04), 0.03), e.add("box", n, p(f * (r + 0.02), 0, 0, 0, 0.04, d - 0.02, r * 2), 0.03);
  e.add("box", "#d6cbb5", p(0, 0, 0, 0, r * 2, 0.03, r * 2), 0.02), e.add("box", "#b5a991", p(0, 0.03, 0, 0, 0.3, 0.04, 0.3), 0.02), e.add("box", gi, p(0, 0.05, 0, 0, 0.23, 0.03, 0.23), 0.02);
  for (let f = 0; f < 4; f++) {
    const u = f * Math.PI / 2, m = (x, z, A) => {
      const [T, C] = fa(x, A, u);
      return [T, z, C];
    };
    e.poly(bs, [m(-l, c, l), m(l, c, l), m(r, d, r), m(-r, d, r)], 0.04);
    for (const x of [-0.66, -0.44, -0.22, 0, 0.22, 0.44, 0.66]) {
      const z = Math.max(Math.abs(x) + 0.03, r), A = (z + l) / 2, T = d + (A - r) * Math.tan(h), [C, S] = fa(x, A, u);
      e.add("box", $a, p(C, T, S, u, 0.045, 0.03, (l - z) / Math.cos(h), -h), 0.04);
    }
    const [b, y] = fa(0, l, u), [k, M] = fa(0, r, u);
    e.add("box", $a, p(b, c - 0.07, y, u, l * 2, 0.07, 0.04), 0.02), e.add("box", $a, p(k, d - 0.06, M, u, r * 2, 0.06, 0.03), 0.02);
  }
  e.add("box", fe, p(0, 0, o + 5e-3, 0, 0.3, t ? 0.66 : 0.6, 0.03), 0);
  for (const f of [-1, 1]) for (const u of [-0.4, 0.35]) e.add("box", fe, p(f * (o + 5e-3), 0.52, u, 0, 0.03, 0.14, 0.12), 0);
  if (t) {
    for (const f of [-1, 1]) e.add("box", Ea, p(f * 0.2, 0, o + 0.02, 0, 0.07, 0.72, 0.05), 0.02);
    e.add("prism", Ta, p(0, 0.72, o + 0.03, 0, 0.52, 0.14, 0.06), 0.02), e.add("box", "#9a8f7c", p(-0.5, 0, o + 0.09, 0, 0.36, 0.15, 0.12), 0.03), e.add("cyl8", Ta, p(0.52, 0, o + 0.1, 0, 0.16, 0.13, 0.16), 0.03), e.add("cone7", "#4f7a3a", p(0.52, 0.12, o + 0.1, 0, 0.17, 0.42, 0.17), 0.05);
  } else jl(e, 0.55, o + 0.11, 1.15, "#a35f3b");
}
function tf(e, t) {
  const a = t ? "#ded3bf" : "#c8b590", s = t ? "#a9553b" : "#ae9870";
  e.add("box", s, p(0, -0.28, -0.38, 0, 1.86, 0.4, 0.96), 0.02), e.add("box", a, p(0, 0.1, -0.38, 0, 1.76, 0.9, 0.88));
  for (const o of [-0.86, -0.29, 0.29, 0.86]) e.add("box", s, p(o, 0.1, 0.07, 0, 0.12, 0.9, 0.06), 0.03);
  for (const o of [-0.575, 0.575]) e.add("box", fe, p(o, 0.6, 0.065, 0, 0.09, 0.26, 0.03), 0);
  for (const o of [-1, 1]) for (const i of [-0.62, -0.14]) e.add("box", fe, p(o * 0.885, 0.6, i, 0, 0.03, 0.26, 0.09), 0);
  e.add("box", fe, p(0, 0.1, 0.065, 0, 0.34, 0.56, 0.03), 0), e.add("box", s, p(0, 0.66, 0.075, 0, 0.46, 0.08, 0.05), 0.02), ra(e, 0, 1, -0.38, 1.12, 0.42, 1.96, Math.PI / 2);
  for (const [o, i, r] of [[0.42, 0.45, 1], [0.62, 0.38, 1.05], [0.78, 0.6, 0.95], [0.55, 0.72, 1]]) jl(e, o, i, r);
  for (const [o, i, r] of [[-0.75, 0.42, 0.3], [-0.45, 0.45, -0.2], [-0.62, 0.72, 0.9]]) l0(e, o, 0, i, r);
  l0(e, -0.6, 0.22, 0.5, 0.5, 0.9), e.add("box", ye, p(-0.05, 0, 0.62, 0.2, 0.3, 0.26, 0.3), 0.05);
}
function ef(e) {
  e.add("box", Zs, p(0, -0.3, -0.82, 0, 2.2, 0.52, 0.98), 0.02), e.add("box", ro, p(0, 0.2, -0.82, 0, 2.1, 0.85, 0.86));
  for (const t of [-0.55, 0.55]) e.add("box", fe, p(t, 0.2, -0.385, 0, 0.3, 0.6, 0.03), 0);
  for (const t of [-0.9, 0, 0.9]) e.add("box", fe, p(t, 0.62, -0.385, 0, 0.15, 0.15, 0.03), 0);
  ra(e, 0, 1.05, -0.82, 1.12, 0.46, 2.3, Math.PI / 2);
  for (const t of [0.2, 1]) e.add("box", Dt, p(t, 0, 0.5, 0, 0.07, 0.9, 0.07));
  e.add("box", Dt, p(0.6, 0.82, 0.5, 0, 0.9, 0.06, 0.06));
  for (let t = 0; t < 5; t++) {
    const a = 0.3 + t * 0.15;
    e.add("cyl5", "#8a6a48", p(a, 0, 0.66, 0, 0.035, 1.4, 0.035, -0.12), 0.05), e.add("cone4", Ne, p(a, 1.39, 0.49, 0, 0.07, 0.18, 0.07, -0.12), 0.03);
  }
  for (const [t, a, s] of [[0.35, 0.78, 0.1], [0.85, 0.8, -0.15]]) e.add("cyl8", Ne, p(t, 0.26, a, s, 0.5, 0.04, 0.5, Math.PI / 2 - 0.2), 0.03);
  e.add("cyl5", Dt, p(-0.85, 0, 0.55, 0, 0.17, 1.1, 0.17));
  for (const t of [-1, 1]) e.add("box", Dt, p(-0.3 + t * 0.16, 0, 0.75, 0, 0.05, 0.62, 0.05, 0, t * 0.12));
  e.add("cyl8", "#d6b85a", p(-0.3, 0.6, 0.72, 0, 0.56, 0.09, 0.56, Math.PI / 2), 0.04), e.add("cyl8", "#b5523b", p(-0.3, 0.6, 0.81, 0, 0.32, 0.012, 0.32, Math.PI / 2), 0.02), e.add("cyl8", "#efe6cf", p(-0.3, 0.6, 0.822, 0, 0.13, 0.012, 0.13, Math.PI / 2), 0.02);
}
const _l = 0.3;
function af(e) {
  const t = "#7d6549", a = "#8f6e4a", s = "#a7845c";
  for (let i = 0; i < 4; i++) {
    const r = i * Math.PI / 2, n = i === 0, l = (c, d) => fa(c, d, r);
    {
      const [c, d] = l(0, 1.36);
      e.add("box", t, p(c, -0.3, d, r, 1.36 * 2 + 0.28, 0.48, 0.3), 0.04);
    }
    for (const [c, d] of n ? [[-1.36, -0.34], [0.34, 1.36]] : [[-1.36, 1.36]]) {
      const [h, f] = l((c + d) / 2, 1.36);
      e.add("box", "#5e4632", p(h, 0.1, f, r, d - c, 0.42, 0.05), 0.03);
      const u = Math.max(1, Math.round((d - c) / 0.27));
      for (let m = 0; m <= u; m++) {
        const [b, y] = l(c + (d - c) * m / u, 1.4000000000000001);
        e.add("box", m % 2 ? a : s, p(b, 0.1, y, r, 0.1, 0.5, 0.1), 0.06), e.add("cone4", s, p(b, 0.6, y, r + Math.PI / 4, 0.14, 0.13, 0.14), 0.05);
      }
    }
  }
  for (const i of [-1, 1]) e.add("box", Dt, p(i * 0.36, 0, 1.36 + 0.04, 0, 0.13, 0.98, 0.13));
  e.add("box", Dt, p(0, 0.86, 1.36 + 0.04, 0, 0.86, 0.09, 0.11));
  for (const [i, r] of [[-0.72, -0.66], [0, -0.66], [0.72, -0.66], [-0.72, 0.32], [0.72, 0.32]])
    e.add("prism", "#b8946a", p(i, 0, r, 0, 0.56, 0.5, 0.72), 0.06), e.add("prism", "#6d5139", p(i, 0, r + 0.365, 0, 0.26, 0.27, 0.02), 0.02), e.add("cyl5", Dt, p(i, 0, r + 0.37, 0, 0.03, 0.56, 0.03), 0.03);
  e.add("box", "#9a948a", p(0, 0, _l, 0, 0.26, 0.14, 0.26), 0.03);
}
function sf(e, t, a = !1) {
  const s = a ? "#e7e1d4" : t ? Ea : ka, o = t ? Ae : vs, i = a ? Ae : t ? _s : "#e9dcc1", r = t ? Ae : "#efe5cf", n = t ? Ae : ro, l = t ? Ea : Ta, c = 0.6, d = 1.15, h = -1.3, f = 0.62, u = t ? 1.25 : 1.15, m = c + u;
  e.add("box", o, p(0, -0.3, (h + f) / 2, 0, d * 2 + 0.08, 0.38, f - h + 0.08), 0.02), e.add("box", s, p(0, 0, (h + f) / 2, 0, d * 2, c - 0.08, f - h)), e.add("box", o, p(0, c - 0.08, (h + f) / 2, 0, d * 2 + 0.06, 0.08, f - h + 0.06), 0.02);
  for (let q = 1; q <= 4; q++) e.add("box", o, p(0, -0.12, f + (5 - q) * 0.085 - 0.01, 0, (t ? 1.5 : 1.24) - q * 0.012, 0.12 + q * 0.15, (5 - q) * 0.17 + 0.02), 0.03);
  const b = t ? 0.92 : 0.98, y = h + 0.08, k = t ? -0.3 : -0.25;
  if (e.add("box", i, p(0, c, (y + k) / 2, 0, b * 2, u, k - y)), t) e.add("box", Ne, p(0, c, k + 5e-3, 0, 0.42, 0.82, 0.03), 0.02);
  else for (const q of [-0.6, 0, 0.6])
    e.add("box", fe, p(q, c, k + 5e-3, 0, q ? 0.3 : 0.4, q ? 0.62 : 0.76, 0.03), 0), e.add("box", Ta, p(q, c + (q ? 0.62 : 0.76), k + 0.01, 0, (q ? 0.3 : 0.4) + 0.1, 0.07, 0.04), 0.02);
  const M = t ? [-1, -0.6, -0.2, 0.2, 0.6, 1] : [-0.95, -0.34, 0.34, 0.95], x = 0.48;
  for (const q of M) Ca(e, q, c, x, u, t ? 0.068 : 0.085, r, n, t);
  for (const q of t ? [-1, 1] : [-0.95, -0.34, 0.34, 0.95]) Ca(e, q, c, 0.02, u, t ? 0.068 : 0.085, r, n, t);
  if (t) for (const q of [-1, 1]) for (const O of [-1.05, -0.65]) Ca(e, q * (b + 0.03), c, O, u, 0.06, r, n, !0);
  e.add("box", l, p(0, m, (h + f) / 2 - 0.02, 0, d * 2 - 0.04, 0.15, f - h - 0.04), 0.02), e.add("box", t ? "#cfc7b6" : ro, p(0, m + 0.04, f - 0.04, 0, d * 2 - 0.02, 0.07, 0.03), 0.02);
  const z = 2.4, A = t ? 0.62 : 0.46, T = f - h + (t ? 0.12 : 0.36), C = (h + f) / 2 + (t ? 0.04 : 0.16), S = m + 0.15;
  ra(e, 0, S, C, z, A, T, 0), tn(e, 0, S, C, z, A, T, 0, t ? _s : Ta);
  const P = C + T / 2 + 0.03;
  if (t) {
    e.add("cone4", "#d9b04a", p(0, S + A - 0.02, P - 0.02, Math.PI / 4, 0.16, 0.24, 0.05), 0.03);
    for (const q of [-1, 1]) e.add("cone4", "#d9b04a", p(q * (z / 2 - 0.08), S, P - 0.02, Math.PI / 4, 0.1, 0.16, 0.04), 0.03);
  } else
    for (const [q, O] of [[P - 0.2, 1.15], [C - 0.15, 1], [C - T / 2 + 0.25, 1]]) {
      const L = S + A - 0.03, $ = "#b5653c";
      e.add("box", $a, p(0, L, q, 0, 0.16 * O, 0.05, 0.14 * O), 0.03), e.add("cone7", $, p(0, L + 0.05, q, 0, 0.15 * O, 0.24 * O, 0.13 * O), 0.05), e.add("box", $, p(0, L + 0.2 * O, q, 0, 0.09 * O, 0.11 * O, 0.07 * O), 0.05), e.add("ico", "#c27a4c", p(0, L + 0.35 * O, q, 0, 0.075 * O, 0.085 * O, 0.075 * O), 0.05);
    }
  Ar(e, 0.95, 1.08, s, o);
}
function of(e) {
  const t = "#aea595", a = "#9c9384";
  e.add("box", a, p(0, -0.25, -0.3, 0, 1.84, 0.31, 1.3), 0.02), e.add("box", t, p(0, 0.06, -0.75, 0, 1.7, 1.06, 0.2));
  for (const s of [-1, 1]) e.add("box", t, p(s * 0.79, 0.06, -0.3, 0, 0.12, 1.06, 1.1));
  for (let s = 0; s < 3; s++) e.add("box", a, p(0, 0.3 + s * 0.3, -0.64, 0, 1.6, 0.025, 0.02), 0);
  ra(e, 0, 1.12, -0.3, 1.24, 0.42, 1.84, Math.PI / 2), e.add("cyl8", "#8f5236", p(-0.42, 0.06, -0.38, 0, 0.7, 0.14, 0.7), 0.03), e.add("hemi", "#a5603f", p(-0.42, 0.2, -0.38, 0, 0.66, 0.6, 0.66), 0.04), e.add("box", "#2b1d16", p(-0.42, 0.22, -0.05, 0, 0.22, 0.18, 0.03), 0), e.add("cyl5", "#8f5236", p(-0.5, 0.45, -0.52, 0, 0.17, 1.35, 0.17), 0.03), e.add("box", a, p(0.18, 0.06, -0.2, 0.3, 0.24, 0.3, 0.22), 0.03), e.add("box", r0, p(0.18, 0.36, -0.2, 0.3, 0.32, 0.07, 0.14), 0.02), e.add("cyl5", Dt, p(0.3, 0.43, -0.12, 0.3, 0.03, 0.22, 0.03, Math.PI / 2 - 0.1), 0.02), e.add("box", r0, p(0.29, 0.4, -0.12, 0.3, 0.06, 0.06, 0.1), 0.02), e.add("box", ye, p(0.38, 0.4, 0.5, 0, 0.74, 0.05, 0.36), 0.03);
  for (const [s, o] of [[-0.3, -0.13], [0.3, -0.13], [-0.3, 0.13], [0.3, 0.13]]) e.add("box", Dt, p(0.38 + s, 0, 0.5 + o, 0, 0.05, 0.4, 0.05), 0.03);
  for (const [s, o, i] of [[-0.22, -0.06, 3], [-0.08, 0.07, 4], [0.05, -0.07, 2], [0.18, 0.05, 3], [0.28, -0.07, 2]]) for (let r = 0; r < i; r++) e.add("cyl8", r % 2 ? "#c5cbd2" : i0, p(0.38 + s + r % 2 * 8e-3, 0.45 + r * 0.03, 0.5 + o - r % 3 * 6e-3, r, 0.1, 0.03, 0.1), 0.02);
  e.add("ico", "#a0825a", p(0.62, 0.52, 0.56, 0, 0.12, 0.13, 0.11), 0.05), e.add("box", "#6b4a2f", p(-0.5, 0.06, 0.48, 0.15, 0.4, 0.26, 0.26), 0.04);
  for (let s = 0; s < 3; s++) e.add("box", i0, p(-0.58 + s * 0.08, 0.32, 0.48, 0.15, 0.06, 0.05, 0.18), 0.03);
  for (const [s, o] of [[0, -0.05], [0.1, 0.07], [-0.06, 0.1]]) e.add("dode", "#c9ccd2", p(-0.05 + s, 0.1, 0.15 + o, s * 9, 0.14, 0.1, 0.13), 0.08);
}
function rf(e) {
  const t = "#bdb29c", a = "#aa9f88", o = [-1.05, -0.25, 0.55];
  for (const i of o) e.addGeo(Ri(0.8, 1.85, 0.26, 1.02), i === -0.25 ? a : t, p(i, 0, 0, 0, 1, 1, 0.44), 0.04);
  for (const i of [-1.45, -0.65, 0.15, 0.95]) e.add("box", a, p(i, -0.4, 0, 0, 0.3, 0.45, 0.5), 0.03);
  for (const i of [-1.45, -0.65, 0.15]) e.add("box", a, p(i === -1.45 ? -1.41 : i, 1, 0, 0, i === -1.45 ? 0.1 : 0.36, 0.06, 0.48), 0.02);
  for (const i of [-1, 1]) e.add("box", a, p(-0.27, 1.56, i * 0.215, 0, 2.44, 0.05, 0.04), 0.02);
  e.add("box", a, p(-0.27, 1.85, 0, 0, 2.44, 0.1, 0.5), 0.02);
  for (const i of [-1, 1]) e.add("box", t, p(-0.27, 1.85 + 0.1, i * 0.2, 0, 2.44, 0.16, 0.1), 0.03);
  e.add("box", gi, p(-0.28, 1.85 + 0.1, 0, 0, 2.42, 0.1, 0.3), 0.03), e.add("box", "#7fc3dc", p(-0.28, 1.85 + 0.2, 0, 0, 2.38, 5e-3, 0.12), 0.02), e.add("box", t, p(1.2, -0.3, 0, 0, 0.56, 1.85 + 0.62, 0.9)), e.add("box", a, p(1.2, 1.85 + 0.32, 0, 0, 0.64, 0.07, 0.98), 0.02), e.add("cone4", bs, p(1.2, 1.85 + 0.39, 0, Math.PI / 4, 0.92, 0.38, 1.3), 0.03), e.add("box", Ne, p(1.2, 0.86, 0.47, 0, 0.08, 0.06, 0.12), 0.02), e.add("box", "#a9dcec", p(1.2, 0.26, 0.55, 0, 0.05, 0.62, 0.05), 0.02), e.add("box", a, p(1.1, 0, 0.84, 0, 0.62, 0.28, 0.62), 0.03), e.add("box", gi, p(1.1, 0.22, 0.84, 0, 0.5, 0.07, 0.5), 0.02);
}
function nf(e) {
  const t = _s, a = Ea, s = 1.12, o = -1.15, i = 0.72, r = 0.6, n = 2, l = 1.3;
  e.add("box", us, p(0, -0.3, 0, 0, 2.86, 0.44, 2.86), 0.02), e.add("box", aa, p(0, 0.1, 0.04, 0, 2.6, 0.04, 2.6), 0.02), e.add("box", t, p(0, 0.14, (o + i) / 2, 0, r * 2, n - 0.14, i - o));
  for (const d of [-1, 1]) e.add("box", a, p(d * (r + 0.21), 0.14, (o + i) / 2, 0, 0.42, l - 0.14, i - o));
  for (const d of [-1, 1]) for (let h = 0; h < 5; h++) e.add("box", fe, p(d * (r + 5e-3), 1.5, o + 0.2 + h * 0.37, 0, 0.03, 0.28, 0.15), 0);
  e.add("box", fe, p(0, 0.14, i + 5e-3, 0, 0.36, 0.76, 0.03), 0);
  for (const d of [-1, 1]) e.add("box", fe, p(d * 0.82, 0.14, i + 5e-3, 0, 0.22, 0.52, 0.03), 0);
  for (const d of [-s, -0.56, 0, 0.56, s]) Ca(e, d, 0.14, s, l - 0.14, 0.058, Ae);
  for (const d of [-1, 1]) for (const h of [-1, -0.42, 0.16, 0.62]) Ca(e, d * s, 0.14, h, l - 0.14, 0.058, Ae);
  e.add("box", a, p(0, l, s, 0, s * 2 + 0.14, 0.1, 0.14), 0.02);
  for (const d of [-1, 1]) e.add("box", a, p(d * s, l, (o + s) / 2 - 0.05, 0, 0.14, 0.1, s - o + 0.1), 0.02);
  const c = (d, h, f, u, m, b) => {
    const y = Math.hypot(f - d, h - u), k = Math.atan2(h - u, Math.abs(f - d)), M = Math.sign(f - d);
    e.add("box", bs, p((d + f) / 2, (h + u) / 2 - 0.02, (m + b) / 2, 0, y, 0.05, b - m, 0, -M * k), 0.03);
    for (let x = 0; x < Math.round((b - m) / 0.2); x++) e.add("box", $a, p((d + f) / 2, (h + u) / 2 + 0.03, m + (x + 0.5) * 0.2, 0, y, 0.03, 0.045, 0, -M * k), 0.04);
  };
  for (const d of [-1, 1]) c(d * r, 1.58, d * (s + 0.1), l + 0.08, o - 0.06, s + 0.08);
  {
    const d = s - i + 0.16, h = Math.atan2(0.14, d), f = (i + s) / 2 + 0.04;
    e.add("box", bs, p(0, l + 0.09, f, 0, r * 2 + 0.02, 0.05, d, h), 0.03);
    for (let u = 0; u < 6; u++) e.add("box", $a, p(-r + (u + 0.5) * r / 3, l + 0.135, f, 0, 0.045, 0.03, d, h), 0.04);
  }
  ra(e, 0, n, (o + i) / 2, r * 2 + 0.24, 0.42, i - o + 0.14, 0), tn(e, 0, n, (o + i) / 2, r * 2 + 0.24, 0.42, i - o + 0.14, 0, a);
}
const Hl = 0.37, rs = 1.62;
function lf(e) {
  const t = new Ga(_a(311 + e)), a = Hl, s = 0.016, o = 4, i = 0.36, r = -0.35, n = [ka, Gu, vs, ka], l = e & 2 ? -0.5 : -a, c = e & 1 ? 0.5 : a, d = e & 8 ? -0.5 : -a, h = e & 4 ? 0.5 : a, f = (e & 3) !== 0, u = (e & 12) !== 0, m = (M, x, z) => {
    const T = x + (x > -0.499 ? 0.012 : 0), C = z - (z < 0.499 ? 0.012 : 0), S = C - T, P = (T + C) / 2;
    t.add("box", Wu, M === "x" ? p(P, r, 0, 0, S, rs - r - 0.1, a * 2 - 0.012 * 2) : p(0, r, P, 0, a * 2 - 0.012 * 2, rs - r - 0.1, S), 0);
  }, b = (M, x, z, A, T, C, S) => {
    const P = z - x, q = (x + z) / 2;
    P < 0.02 || t.add("box", C, M === "x" ? p(q, A, 0, 0, P, T - A, a * 2) : p(0, A, q, 0, a * 2, T - A, P), S);
  };
  (f || !u) && m("x", l, c), u && m("z", d, h);
  for (let M = 0; M < o; M++) {
    const x = M === 0 ? r : M * i + s / 2, z = (M + 1) * i - s / 2, A = M % 2 === 1, T = f && u ? A ? "z" : "x" : u ? "z" : "x", C = (S, P, q, O, L) => {
      const $ = A ? 0.25 : 0, R = [];
      for (let _ = -1 + $; _ <= 1; _ += 0.5) _ > P + 0.05 && _ < q - 0.05 && R.push(_);
      const I = [P, ...R, q];
      for (let _ = 0; _ + 1 < I.length; _++) {
        const N = I[_] + (_ > 0 || O || !A && Math.abs(I[_] + 0.5) < 1e-6 ? s / 2 : 0), B = I[_ + 1] - (_ + 2 < I.length || L || !A && Math.abs(I[_ + 1] - 0.5) < 1e-6 ? s / 2 : 0), w = Math.abs(N + 0.5) < 0.01 || Math.abs(B - 0.5) < 0.01;
        b(S, N, B, x, z, w ? n[M] : n[(M + _ + (S === "z" ? 1 : 0)) % 4], w ? 0 : 0.05);
      }
    };
    T === "x" ? (C("x", l, c, !1, !1), u && (h > a && C("z", a + s / 2, h, !0, !1), d < -a && C("z", d, -a - s / 2, !1, !0))) : (C("z", d, h, !1, !1), f && (c > a && C("x", a + s / 2, c, !0, !1), l < -a && C("x", l, -a - s / 2, !1, !0)));
  }
  const y = o * i, k = (M, x, z) => {
    const A = z - x + (x > -0.5 ? 0.03 : 0) + (z < 0.5 ? 0.03 : 0), T = (x + z) / 2 + (x > -0.5 ? -0.015 : 0) + (z < 0.5 ? 0.015 : 0);
    t.add("box", vs, M === "x" ? p(T, y, 0, 0, A, rs - y, a * 2 + 0.06) : p(0, y + (f ? 2e-3 : 0), T, 0, a * 2 + 0.06, rs - y, A), 0);
  };
  return (f || !u) && k("x", l, c), u && k("z", d, h), t.build();
}
function cf(e) {
  const t = "tufa-previa/" + (e & 15);
  let a = Ba.get(t);
  if (a) return a;
  const s = new Ga(_a(5)), o = Hl, i = e & 2 ? -0.5 : -o, r = e & 1 ? 0.5 : o, n = e & 8 ? -0.5 : -o, l = e & 4 ? 0.5 : o, c = (e & 3) !== 0, d = (e & 12) !== 0, h = rs - 0.18;
  return (c || !d) && s.add("box", ka, p((i + r) / 2, -0.1, 0, 0, r - i, h + 0.1, o * 2), 0), d && (l > o && s.add("box", ka, p(0, -0.1, (o + l) / 2, 0, o * 2, h + 0.1, l - o), 0), n < -o && s.add("box", ka, p(0, -0.1, (n - o) / 2, 0, o * 2, h + 0.1, -o - n), 0), c || s.add("box", ka, p(0, -0.1, 0, 0, o * 2, h + 0.1, o * 2), 0)), (c || !d) && s.add("box", vs, p((i + r) / 2, h, 0, 0, r - i, 0.18, o * 2 + 0.06), 0), d && s.add("box", vs, p(0, h + 2e-3, (n + l) / 2, 0, o * 2 + 0.06, 0.18, l - n), 0), a = s.build(), Ba.set(t, a), a;
}
const Ul = "#b8663f", df = "#a3573a", jo = "#d9b04a";
function hf(e) {
  e.add("box", us, p(0, -0.3, 0, 0, 2.9, 0.42, 2.9), 0.02), e.add("box", aa, p(0, 0.1, 0, 0, 2.7, 0.04, 2.7), 0.02), e.add("box", Ul, p(0, 0.14, -0.6, 0, 1.5, 1.05, 1.3));
  for (const t of [-1, 1])
    e.add("box", df, p(t * 1, 0.14, -0.6, 0, 0.6, 0.75, 1.3)), e.add("box", bs, p(t * 1, 0.89, -0.6, 0, 0.66, 0.06, 1.36), 0.03);
  for (const t of [-1, 1]) for (const a of [-1, -0.6, -0.2]) e.add("box", fe, p(t * 1.305, 0.35, a, 0, 0.03, 0.3, 0.16), 0);
  e.add("box", Ea, p(0, 1.19, -0.6, 0, 1.56, 0.08, 1.36), 0.02), e.add("cyl12", Ea, p(0, 1.27, -0.6, 0, 1.2, 0.16, 1.2), 0.02), e.add("hemi", _s, p(0, 1.43, -0.6, 0, 1.16, 0.62, 1.16), 0.03), e.add("cyl8", Ne, p(0, 1.7, -0.6, 0, 0.18, 0.06, 0.18), 0.02);
  for (const t of [-0.45, 0, 0.45])
    e.addGeo(Ri(0.36, 0.62, 0.11, 0.3), aa, p(t, 0.14, 0.06, 0, 1, 1, 0.04), 0.02), e.add("box", fe, p(t, 0.14, 0.06, 0, 0.22, 0.3, 0.02), 0), e.add("cyl12", fe, p(t, 0.44, 0.05, 0, 0.22, 0.02, 0.22, Math.PI / 2), 0);
  e.add("box", Ae, p(0, 0.96, 0.06, 0, 1.52, 0.07, 0.05), 0.02), e.add("box", Ae, p(0, 0.12, 0.85, 0, 2.2, 0.1, 0.95), 0.02), e.add("box", gi, p(0, 0.17, 0.85, 0, 1.96, 0.06, 0.72), 0.02), e.add("box", "#7fc3dc", p(0.25, 0.235, 0.8, 0, 0.9, 5e-3, 0.18), 0.02);
  for (const t of [-1, 1]) for (const a of [0.45, 0.85, 1.25]) Ca(e, t * 1.25, 0.14, a, 0.7, 0.05, Ae, Ae, !0);
  for (const t of [-1, 1]) e.add("box", aa, p(t * 1.25, 0.84, 0.85, 0, 0.12, 0.06, 0.98), 0.02);
}
function uf(e) {
  const o = [0.66, 0.62, 0.58], i = [aa, "#d8d1bf", aa];
  e.add("cyl12", us, p(0, -0.35, 0, 0, 2.3 * 2.16, 0.45, 1.95 * 2.2), 0.02);
  const r = (n, l) => [Math.cos(n) * 2.3 * l, Math.sin(n) * 1.95 * l];
  for (let n = 0; n < 26; n++) {
    const l = (n + 0.5) / 26 * xe, [c, d] = r(l, 1), [h, f] = r(n / 26 * xe, 1), [u, m] = r((n + 1) / 26 * xe, 1), b = Math.hypot(u - h, m - f) + 0.03, y = -Math.atan2(m - f, u - h);
    let k = 0.08;
    o.forEach((M, x) => {
      e.addGeo(Ri(b, M, b * 0.28, M * 0.45), i[x], p(c, k, d, y, 1, 1, 0.22), 0.03), e.add("box", us, p(c, k + M - 0.03, d, y, b, 0.05, 0.27), 0.02), k += M;
    }), e.add("box", "#d8d1bf", p(c, k, d, y, b, 0.34, 0.2), 0.03), n % 2 === 0 && e.add("box", fe, p(c * 1.005, k + 0.12, d * 1.005, y, 0.12, 0.1, 0.21), 0);
    for (const [M, x] of [[0.86, 1.45], [0.74, 1.05], [0.62, 0.66]]) {
      const [z, A] = r(l, M), T = b * M + 0.03;
      e.add("box", M > 0.8 ? Ea : M > 0.7 ? "#d3cab6" : Ea, p(z, 0.08, A, y, T, x, 0.42), 0.03);
    }
  }
  e.add("cyl12", "#d8c08a", p(0, 0.06, 0, 0, 2.3 * 1.08, 0.1, 1.95 * 1.08), 0.04), e.add("cyl12", "#b9a684", p(0, 0.06, 0, 0, 2.3 * 1.12, 0.2, 1.95 * 1.12), 0.02), e.add("cyl12", "#d8c08a", p(0, 0.07, 0, 0, 2.3 * 1.06, 0.2, 1.95 * 1.06), 0.03);
  for (let n = 0; n < 26; n += 2) {
    const [l, c] = r((n + 0.5) / 26 * xe, 1);
    e.add("cyl5", Dt, p(l, 2.2, c, 0, 0.035, 0.36, 0.035), 0);
  }
}
function ff(e) {
  const t = Ul, a = "#c98a5e", s = 0.62, o = 0.52;
  e.add("box", "#9a8f7c", p(0, -0.3, -0.06, 0, 1.78, 0.32, 1.58), 0.02), e.add("box", t, p(0, 0, -0.06, 0, 1.7, s + o * 2, 1.5)), e.add("box", a, p(0, s - 0.04, -0.06, 0, 1.74, 0.06, 1.54), 0.02), e.add("box", a, p(0, s + o - 0.04, -0.06, 0, 1.74, 0.06, 1.54), 0.02);
  for (const i of [-0.52, 0, 0.52])
    e.addGeo(Ri(0.36, 0.5, 0.13, 0.28), a, p(i, 0, 0.7, 0, 1, 1, 0.03), 0.03), e.add("box", fe, p(i, 0, 0.7, 0, 0.26, 0.28, 0.02), 0), e.add("cyl12", fe, p(i, 0.28, 0.69, 0, 0.26, 0.02, 0.26, Math.PI / 2), 0);
  for (const i of [s + 0.17, s + o + 0.15]) {
    for (const r of [-0.55, -0.18, 0.18, 0.55]) e.add("box", fe, p(r, i, 0.695, 0, 0.13, 0.18, 0.03), 0);
    for (const r of [-1, 1]) for (const n of [-0.5, 0, 0.45]) e.add("box", fe, p(r * 0.855, i, n, 0, 0.03, 0.18, 0.13), 0);
  }
  e.add("box", ye, p(0, s + 0.02, 0.8, 0, 1.3, 0.05, 0.22), 0.03), e.add("box", Dt, p(0, s + 0.07, 0.9, 0, 1.3, 0.18, 0.03), 0.03);
  for (const i of [-0.45, 0.1, 0.5])
    e.add("cyl8", Ta, p(i, s + 0.07, 0.8, 0, 0.1, 0.08, 0.1), 0.03), e.add("ico", "#4f7a3a", p(i, s + 0.2, 0.8, 0, 0.14, 0.21, 0.14), 0.05);
  ra(e, 0, s + o * 2, -0.06, 1.86, 0.42, 1.66, 0);
}
function mf(e, t, a) {
  const s = new Ga(a), o = t;
  switch (e) {
    case "center":
      if (o >= 3) Zu(s, o >= 4, o >= 5);
      else if (o === 0)
        No(s, 0, 0, 1), [0.4, 1.5, 2.6, 3.6, 4.7, 5.6].forEach((i, r) => Fo(s, Math.cos(i) * 1.45, Math.sin(i) * 1.45, 0.48, 1.25 + r % 2 * 0.2, [Ji, "#8d6a46", "#b58a5d"][r % 3], a));
      else if (o === 1)
        wo(s, 0, -0.4, 2.2, 3.2, 1.3, 1.5, Bo, Xa, Math.PI / 2), No(s, 1.2, 1.3, 0.6), s.add("cyl8", "#a0654a", p(-1.3, 0, 1.3, 0, 0.5, 0.55, 0.5));
      else {
        a0(s, 0, -0.45, 1.5, 1.02, 1.3, 1.75, Bo, Xa);
        for (const i of [-1, 1])
          s.add("cyl5", Dt, p(i * 0.55, 0, 0.95, 0, 0.12, 1.45, 0.12)), s.add("cyl8", Ne, p(i * 0.55, 0.95, 1.02, 0, 0.36, 0.05, 0.36, Math.PI / 2));
        s.add("box", ye, p(0, 1.42, 0.85, 0, 1.4, 0.1, 0.36)), No(s, 1.2, 1.3, 0.6), s.add("cyl8", "#a0654a", p(-1.3, 0, 1.3, 0, 0.5, 0.55, 0.5)), s.add("cyl8", "#8a5a40", p(-1, 0, 1.55, 0, 0.32, 0.38, 0.32));
      }
      break;
    case "house":
      o >= 5 ? ff(s) : o >= 3 ? Qu(s, o >= 4) : o === 0 ? (Fo(s, 0, 0, 0.8, 1.5, Ji, a), s.add("box", "#9a7148", p(0.6, 0, 0.6, 0.4, 0.3, 0.4, 0.03))) : o === 1 ? wo(s, 0, 0, 1.3, 1.6, 1, 0.95, Bo, Ts, a() < 0.5 ? 0 : Math.PI / 2) : (a0(s, 0, -0.08, 0.66, 0.5, 0.85, 1, e0, Ts), s.add("cyl8", "#a0654a", p(0.62, 0, 0.62, 0, 0.26, 0.32, 0.26)));
      break;
    case "depot":
      if (o >= 3) tf(s, o >= 4);
      else if (o === 0) {
        for (let i = 0; i < 6; i++) s.add("cyl5", "#5e4431", p(-0.3, 0.1 + i % 3 * 0.18, -0.35 + Math.floor(i / 3) * 0.18 + i % 3 * 0.05, 0.2, 0.17, 1.2, 0.17, Math.PI / 2, 0));
        s.add("prism", Ji, p(0.35, 0, 0.3, 0.3, 1, 0.8, 1.1)), s.add("cyl8", "#b48a5c", p(0.55, 0, -0.5, 0, 0.3, 0.3, 0.3));
      } else if (o === 1) {
        for (const [i, r] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) s.add("cyl5", Dt, p(i, 0, r, 0, 0.13, 0.6, 0.13));
        s.add("cyl8", Bo, p(0, 0.6, 0, 0, 1.3, 0.8, 1.3)), s.add("cone7", Xa, p(0, 1.38, 0, 0, 1.8, 0.9, 1.8));
      } else {
        for (const [i, r] of [[-0.5, -0.55], [0.5, -0.55], [-0.5, 0.1], [0.5, 0.1]]) s.add("cyl5", Dt, p(i, 0, r, 0, 0.12, 0.5, 0.12));
        s.add("box", ye, p(0, 0.5, -0.22, 0, 1.25, 0.75, 0.9)), s.add("prism", Xa, p(0, 1.22, -0.22, Math.PI / 2, 1.2, 0.6, 1.6)), s.add("cyl8", "#a0654a", p(-0.55, 0, 0.62, 0, 0.3, 0.42, 0.3)), s.add("cyl8", "#8a5a40", p(-0.22, 0, 0.7, 0, 0.26, 0.36, 0.26));
        for (let i = 0; i < 3; i++) s.add("box", Ne, p(0.42, i * 0.07, 0.62 + i % 2 * 0.03, i % 2 ? 0.2 : -0.1, 0.36, 0.07, 0.12));
      }
      break;
    case "military":
      if (o >= 4) af(s);
      else if (o === 3) ef(s);
      else if (o === 0) {
        o0(s, 1.15, 10, 0.32), Fo(s, -0.55, -0.5, 0.5, 1.2, "#8d6a46", a);
        for (let i = 0; i < 4; i++) s.add("cyl5", "#8a6a48", p(0.6 + i * 0.12, 0, 0.55, 0, 0.04, 1.3, 0.04, 0.12));
        s.add("cyl5", Dt, p(0.5, 0, -0.6, 0, 0.12, 0.9, 0.12));
      } else if (o === 1) {
        wo(s, -0.3, -0.2, 1.8, 2.2, 1.2, 1.2, "#c4a77c", Ts, 0);
        for (let i = 0; i < 7; i++) s.add("cyl5", ye, p(-1.3 + i * 0.4, 0, 1.25, 0, 0.14, 0.9 + i % 2 * 0.15, 0.14));
        for (let i = 0; i < 3; i++) s.add("cyl5", "#8a6a48", p(1, 0, -0.6 + i * 0.25, 0, 0.04, 1.3, 0.04, 0, 0.1));
      } else {
        s.add("box", Zs, p(-0.15, 0, -0.45, 0, 2.6, 0.25, 1.35)), wo(s, -0.15, -0.45, 1.25, 2.5, 0.85, 0.85, "#9c7a52", Ts, Math.PI / 2, 0.25), s.add("box", Dt, p(0.9, 0, 0.75, 0, 0.9, 0.08, 0.1));
        for (let i = 0; i < 4; i++) s.add("cyl5", "#8a6a48", p(0.6 + i * 0.2, 0, 0.72, 0, 0.04, 1.35, 0.04, -0.12));
        s.add("cyl5", Dt, p(-0.9, 0, 0.8, 0, 0.1, 1.2, 0.1)), s.add("box", Dt, p(-0.9, 0.85, 0.8, 0, 0.6, 0.08, 0.08)), s.add("cyl8", Ne, p(-0.9, 0.62, 0.87, 0, 0.42, 0.05, 0.42, Math.PI / 2));
      }
      break;
    case "farm":
      s.add("box", "#7d5f3e", p(0, -0.02, 0, 0, 3, 0.08, 3), 0.02);
      for (let i = 0; i < 4; i++) s.add("box", "#6b4f33", p(0, 0.03, -1.12 + i * 0.75, 0, 2.8, 0.07, 0.28), 0.03);
      for (const [i, r] of [[-1.45, -1.45], [1.45, -1.45], [-1.45, 1.45], [1.45, 1.45]]) s.add("cyl5", ye, p(i, 0, r, 0, 0.08, 0.5, 0.08));
      break;
    case "pen":
      Uu(s, 1.35), Qi(s, -0.5, -0.3, 0.6), Qi(s, 0.45, 0.2, 2.5), Qi(s, -0.2, 0.65, 4.1), s.add("box", "#a0754c", p(0.8, 0, -0.8, 0.3, 0.5, 0.2, 0.3));
      break;
    case "sanctuary":
      if (o < 2)
        s.add("box", "#a8a397", p(0, -0.1, 0, 0.3, 0.5, 2, 0.35, 0.05)), o0(s, 0.85, 8, 0.45), s.add("dode", "#8a857c", p(0.5, 0, 0.45, 0, 0.4, 0.3, 0.4));
      else {
        for (const [i, r] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) s.add("cyl5", Dt, p(i, 0, r, 0, 0.1, 1.15, 0.1));
        o >= 3 ? n0(s, 1.1, 1.9, 0.75) : s.add("cone4", Xa, p(0, 1.1, 0, Math.PI / 4, 1.9, 0.75, 1.9)), s.add("box", Do, p(0, 0, 0, 0, 0.6, 0.55, 0.45)), s.add("cyl8", Ne, p(0, 0.55, 0, 0, 0.32, 0.08, 0.32)), s.add("box", "#a8a397", p(-0.75, -0.1, 0.75, 0.3, 0.3, 1.2, 0.22, 0.05)), s.add("box", "#a8a397", p(0.78, -0.1, 0.72, -0.4, 0.26, 1, 0.2, -0.05));
      }
      break;
    case "camp":
      No(s, 0, 0, 1);
      for (let i = 0; i < 4; i++) {
        const r = i / 4 * xe + 0.4;
        Fo(s, Math.cos(r) * 1.4, Math.sin(r) * 1.4, 0.55, 1.4, ["#6b5a45", "#5d5040", "#7a6248"][i % 3], a);
      }
      for (let i = 0; i < 9; i++) {
        const r = -0.9 + i * 0.22;
        s.add("cyl5", "#5a4030", p(Math.cos(r) * 1.95, 0, Math.sin(r) * 1.95, 0, 0.16, 1.1 + i % 2 * 0.2, 0.16));
      }
      break;
    // ── Idade dos Metais ──
    case "forge":
      s.add("box", e0, p(0, 0, -0.75, 0, 1.8, 1.05, 0.2));
      for (const i of [-1, 1]) s.add("cyl5", Dt, p(i * 0.82, 0, 0.1, 0, 0.1, 1.05, 0.1));
      o >= 3 ? ra(s, 0, 1, -0.3, 2, 0.6, 1.2, 0) : s.add("prism", Ts, p(0, 1, -0.3, 0, 2, 0.6, 1.2)), s.add("ico", "#a5603f", p(0.45, 0.32, -0.25, 0, 0.75, 0.72, 0.7)), s.add("cyl5", "#8f5236", p(0.55, 0.5, -0.45, 0, 0.2, 1.25, 0.2)), s.add("box", "#2b1d16", p(0.45, 0.12, 0.08, 0, 0.26, 0.22, 0.06)), s.add("box", Zs, p(-0.42, 0, 0.35, 0.3, 0.32, 0.38, 0.3)), s.add("box", "#5c5a57", p(-0.42, 0.38, 0.35, 0.3, 0.42, 0.1, 0.18));
      for (let i = 0; i < 3; i++) s.add("box", Ne, p(-0.55 + i * 0.05, i * 0.06, -0.35, 0.1 * i, 0.3, 0.06, 0.1));
      break;
    case "market":
      Zi(s, -0.72, -0.7, 1.1, 0.8, "#b5523b", 0, ["#a0654a", "#d9a43a", "#8a5a40"]), Zi(s, 0.78, -0.55, 1, 0.8, "#d8b45a", -0.25, ["#bdb6a8", "#7a5634", "#a0654a"]), Zi(s, -0.05, 0.85, 1.2, 0.75, "#5b7f9a", Math.PI, [Ne, "#d9a43a", "#bdb6a8"]), s.add("cyl8", "#a0654a", p(0.95, 0, 0.75, 0, 0.3, 0.45, 0.3)), s.add("cyl8", "#c9a75e", p(1.15, 0, 0.45, 0, 0.32, 0.22, 0.32)), s.add("ico", "#d6c49a", p(1.05, 0.15, 1.05, 0, 0.3, 0.3, 0.3));
      break;
    case "stable":
      s.add("box", ye, p(0, 0, -1.2, 0, 2.7, 1, 0.16));
      for (const i of [-1, 1]) s.add("box", ye, p(i * 1.3, 0, -0.75, 0, 0.14, 1, 0.9));
      for (let i = 0; i < 4; i++) s.add("cyl5", Dt, p(-1.3 + i * 0.866, 0, -0.32, 0, 0.11, 1, 0.11));
      o >= 3 ? ra(s, 0, 0.97, -0.76, 3, 0.62, 1.3, 0) : s.add("prism", Xa, p(0, 0.97, -0.76, 0, 3, 0.62, 1.3));
      for (let i = 0; i < 5; i++) s.add("cyl5", Dt, p(-1.35 + i * 0.675, 0, 1.35, 0, 0.08, 0.62, 0.08));
      for (const i of [0.28, 0.52]) s.add("box", ye, p(0, i, 1.35, 0, 2.75, 0.05, 0.05));
      Hu(s, 0.2, 0.55, -1.2, "#7a5236"), s.add("box", "#d6b85a", p(-1, 0, 0.6, 0.3, 0.5, 0.36, 0.38)), s.add("box", "#c9ab50", p(-1.05, 0.36, 0.62, 0.4, 0.46, 0.32, 0.34));
      break;
    case "workshop":
      for (const [i, r] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, -0.2], [1.2, -0.2]]) s.add("cyl5", Dt, p(i, 0, r, 0, 0.12, 1.15, 0.12));
      o >= 3 ? ra(s, 0, 1.12, -0.7, 2.8, 0.6, 1.4, 0) : s.add("prism", Ts, p(0, 1.12, -0.7, 0, 2.8, 0.6, 1.4)), s.add("box", ye, p(0, 0, -1.25, 0, 2.5, 0.9, 0.12));
      for (const i of [-1, 1])
        s.add("box", Dt, p(i * 0.32, 0.35, 0.55, 0, 0.1, 0.1, 1.5)), s.add("box", Dt, p(i * 0.32, 0.35, 0.55, 0, 0.1, 0.75, 0.1));
      s.add("box", Dt, p(0, 1.05, 0.55, 0, 0.75, 0.1, 0.1)), s.add("cyl8", "#5e4431", p(0, 0.65, 0.4, 0, 0.26, 1.5, 0.26, Math.PI / 2));
      for (const i of [-1, 1]) for (const r of [-0.1, 1.2]) s.add("box", ye, p(i * 0.32, 0, r, 0, 0.16, 0.35, 0.16));
      s.add("cyl5", "#4a3a2c", p(0, 0.77, 0.55, 0, 0.03, 0.3, 0.03)), s0(s, -0.95, 0, 0.9, 0.3, 0.4, -0.12), s0(s, 1.05, 0.02, 0.35, 0.3, -0.3, 0.1);
      for (let i = 0; i < 3; i++) s.add("cyl5", "#5e4431", p(0.9, 0.1 + i % 2 * 0.16, -0.65 + i * 0.12, Math.PI / 2, 0.18, 1.1, 0.18, Math.PI / 2));
      break;
    case "wall":
      s.add("box", Zs, p(0, 0, 0, 0, 1, 0.55, 1), 0.1);
      for (const [i, r, n] of [[-0.25, -0.25, zr], [0.25, -0.25, Do], [-0.25, 0.25, Do], [0.25, 0.25, zr]]) s.add("box", n, p(i, 0.55, r, (i + r) * 0.4, 0.5, 0.36 + Math.abs(i - r) * 0.2, 0.5), 0.12);
      s.add("dode", Zs, p(0, 0.95, 0, 0.4, 0.5, 0.3, 0.5));
      break;
    // ── Reino e República (M3) ──
    case "temple":
      sf(s, o >= 4, o >= 5);
      break;
    case "termas":
      hf(s);
      break;
    case "coliseu":
      uf(s);
      break;
    case "mint":
      of(s);
      break;
    case "aqueduct":
      rf(s);
      break;
    case "basilica":
      nf(s);
      break;
    case "road":
      Vl(s);
      break;
    // só para as contas de raio (o desenho de verdade é o RoadLayer)
    case "tower":
      s.add("cyl8", "#b3ada2", p(0, 0, 0, 0.2, 1.5, 2.2, 1.5)), s.add("cyl8", Do, p(0, 0, 0, 0.6, 1.62, 0.4, 1.62)), s.add("cyl8", "#9d978b", p(0, 1.15, 0, 0.4, 1.56, 0.12, 1.56)), s.add("box", "#2b211a", p(0, 0, 0.7, 0, 0.42, 0.8, 0.14)), s.add("box", "#2b211a", p(0.55, 1.4, 0.48, 0.8, 0.08, 0.3, 0.12)), s.add("box", ye, p(0, 2.2, 0, 0, 1.8, 0.14, 1.8));
      for (let i = 0; i < 8; i++) {
        const r = i / 8 * xe;
        s.add("cyl5", Dt, p(Math.cos(r) * 0.84, 2.3, Math.sin(r) * 0.84, 0, 0.08, 0.95, 0.08));
      }
      for (const [i, r, n] of [[0, 0.85, 0], [0, -0.85, 0], [0.85, 0, Math.PI / 2], [-0.85, 0, Math.PI / 2]]) s.add("box", Dt, p(i, 2.62, r, n, 1.7, 0.08, 0.06));
      o >= 3 ? n0(s, 3.2, 2.6, 1) : s.add("cone4", Xa, p(0, 3.2, 0, Math.PI / 4, 2.6, 1, 2.6));
      break;
  }
  return s.build();
}
function pf(e, t, a) {
  const s = [], o = [], i = new ue(), r = (h, f) => Et(e, h, f), n = (h, f, u, m, b, y) => {
    const k = [[h, f], [h, m], [u, m], [u, f]].map(([M, x]) => [M, r(M, x) + b, x]);
    i.set(y);
    for (const M of [0, 1, 3, 1, 2, 3])
      s.push(...k[M]), o.push(i.r, i.g, i.b);
  };
  for (let h = 0; h < 6; h++) for (let f = 0; f < 6; f++) {
    const u = t - 1.5 + h * 0.5, m = a - 1.5 + f * 0.5;
    n(u, m, u + 0.5, m + 0.5, 0.05, (h + f) % 2 ? "#7d5f3e" : "#795b3a");
  }
  for (let h = 0; h < 4; h++) {
    const f = a - 1.12 + h * 0.75;
    for (let u = 0; u < 7; u++) {
      const m = t - 1.4 + u * 0.4;
      n(m, f - 0.14, m + 0.4, f + 0.14, 0.09, "#6b4f33");
    }
  }
  const l = new Ga();
  for (const [h, f] of [[-1.45, -1.45], [1.45, -1.45], [-1.45, 1.45], [1.45, 1.45]]) l.add("cyl5", ye, p(t + h, r(t + h, a + f), a + f, 0, 0.08, 0.5, 0.08));
  const c = l.build();
  s.push(...c.attributes.position.array), o.push(...c.attributes.color.array);
  const d = new Ua();
  return d.setAttribute("position", new fs(s, 3)), d.setAttribute("color", new fs(o, 3)), d.computeVertexNormals(), d.computeBoundingSphere(), d;
}
const gf = "#7a5a3c", bf = "#8d6a48", vf = "#b89068", d0 = "#6a5640", h0 = "#4f3a28";
function yf(e, t) {
  const a = new Ga(t), s = e >> 4;
  e &= 15;
  const o = (n, l) => {
    const c = 1.02 + (t() - 0.5) * 0.24, d = 0.21 + t() * 0.03, h = t() * xe;
    a.add("cyl5", t() < 0.5 ? gf : bf, p(n, -0.35, l, h, d, c + 0.35, d), 0.12), a.add("cone4", vf, p(n, c - 0.01, l, h, d * 1.02, 0.24, d * 1.02), 0.1);
  };
  a.add("box", d0, p(0, -0.3, 0, 0, 0.42, 0.4, 0.42), 0.12), o(0, 0);
  const i = [[1, 0, 1], [-1, 0, 2], [0, 1, 4], [0, -1, 8]];
  let r = 0;
  for (const [n, l, c] of i)
    if (e & c) {
      r++, o(n * 0.25, l * 0.25), (c === 1 || c === 4 || s & c) && o(n * 0.5, l * 0.5), a.add("box", d0, p(n * 0.25, -0.3, l * 0.25, 0, n ? 0.52 : 0.4, 0.39, l ? 0.52 : 0.4), 0.12);
      for (const d of [-1, 1]) a.add("box", h0, p(n * 0.25 + (l ? d * 0.12 : 0), 0.55 + d * 0.04, l * 0.25 + (n ? d * 0.12 : 0), 0, n ? 0.54 : 0.06, 0.07, l ? 0.54 : 0.06), 0.08);
    }
  if (!r) {
    for (const [n, l] of [[0.2, 0.17], [-0.19, 0.18], [0.18, -0.19], [-0.2, -0.17]]) o(n, l);
    a.add("cyl8", h0, p(0, 0.52, 0, 0, 0.7, 0.07, 0.7), 0.08);
  }
  return a.build();
}
function Gl(e, t) {
  const a = e.size, s = e.x[t] >> 8, o = e.z[t] >> 8, i = e.owner[t];
  let r = 0;
  const n = (l, c, d) => {
    if (l < 0 || c < 0 || l >= a || c >= a) return;
    const h = e.bAt[c * a + l] - 1;
    h >= 0 && e.isBuilding(h) && e.owner[h] === i && dt[e.kind[h] - bt].wall && (r |= d, dt[e.kind[h] - bt].key !== "palisade" && (r |= d << 4));
  };
  return n(s + 1, o, 1), n(s - 1, o, 2), n(s, o + 1, 4), n(s, o - 1, 8), r;
}
const xf = "#45474b", u0 = ["#707276", "#67696d", "#7b7c80", "#606266", "#76777b", "#6b6c70"], kf = "#aaa59a", Mf = "#9b958b", Wl = 0.07;
function Vl(e) {
  e.add("box", xf, p(0, -0.12, 0, 0, 1, 0.12 + Wl - 0.012, 1), 0.02);
}
function Ks(e, t, a, s) {
  const o = [];
  for (let i = 0; i < e.length; i++) {
    const r = e[i], n = e[(i + 1) % e.length], l = t * r[0] + a * r[1] - s, c = t * n[0] + a * n[1] - s;
    if (l <= 0 && o.push(r), l < 0 && c > 0 || l > 0 && c < 0) {
      const d = l / (l - c);
      o.push([r[0] + (n[0] - r[0]) * d, r[1] + (n[1] - r[1]) * d]);
    }
  }
  return o;
}
const zf = (e) => {
  let t = 0;
  for (let a = 0; a < e.length; a++) {
    const s = e[a], o = e[(a + 1) % e.length];
    t += s[0] * o[1] - o[0] * s[1];
  }
  return Math.abs(t) / 2;
};
let _o = null;
function Kl(e, t = !0) {
  const a = new Ga(_a(77 + e));
  if (!_o) {
    const r = _a(4243);
    _o = [];
    for (let n = 0; n < 6; n++) for (let l = 0; l < 6; l++) _o.push([(n + 0.5 + (r() - 0.5) * 0.7) / 3, (l + 0.5 + (r() - 0.5) * 0.7) / 3]);
  }
  t && Vl(a);
  const s = e & 1, o = e >> 1, i = [];
  _o.forEach(([r, n], l) => {
    for (let c = -1; c <= 1; c++) for (let d = -1; d <= 1; d++) i.push([r + c * 2, n + d * 2, l]);
  });
  for (const [r, n, l] of i) {
    if (r < s - 0.6 || r > s + 1.6 || n < o - 0.6 || n > o + 1.6) continue;
    let c = [[r - 1, n - 1], [r + 1, n - 1], [r + 1, n + 1], [r - 1, n + 1]];
    for (const [d, h] of i) {
      const f = d - r, u = h - n, m = f * f + u * u;
      if (!(m < 1e-9 || m > 1.6) && (c = Ks(c, f, u, (f * (r + d) + u * (n + h)) / 2), !c.length))
        break;
    }
    c = c.map(([d, h]) => [r + (d - r) * 0.88, n + (h - n) * 0.88]), c = Ks(c, 1, 0, s + 1), c = Ks(c, -1, 0, -s), c = Ks(c, 0, 1, o + 1), c = Ks(c, 0, -1, -o), !(c.length < 3 || zf(c) < 2e-3) && a.poly(u0[l % u0.length], c.map(([d, h]) => [d - s - 0.5, Wl, h - o - 0.5]), 0);
  }
  return a.build();
}
function f0(e) {
  const t = new Ga(_a(e === "x" ? 5 : 6)), a = e === "z" ? 0.15 : 0.145, s = e === "z" ? 0.503 : 0.5015, o = e === "z" ? 1 : 0.988;
  return [[-0.5, -0.17], [-0.155, 0.155], [0.17, 0.5]].forEach(([i, r], n) => {
    const l = (r - i) * o, c = (i + r) / 2 * o, d = n % 2 ? Mf : kf;
    t.add("box", d, e === "z" ? p(c, -0.08, s - 0.07, 0, l, a + 0.08, 0.14) : p(s - 0.07, -0.08, c, 0, 0.14, a + 0.08, l), 0.04);
  }), t.build();
}
function Xl(e, t, a, s) {
  const o = e.size;
  let i = 0;
  const r = (n, l, c) => {
    if (n < 0 || l < 0 || n >= o || l >= o) return;
    const d = l * o + n, h = e.bAt[d] - 1;
    (s?.has(d) || h >= 0 && e.isBuilding(h) && dt[e.kind[h] - bt].estrada) && (i |= c);
  };
  return r(t + 1, a, 1), r(t - 1, a, 2), r(t, a + 1, 4), r(t, a - 1, 8), i;
}
const $r = (e, t = {}, a = {}) => he({ vertexColors: !0, ...t }, { ROAD: "", HSTEP: e.toFixed(2), SNOW_K: "0.35", ...a });
class Tr {
  /** colored: a prévia (cores por instância e sem a base escura) */
  constructor(t, a, s = !1, o = 0) {
    v(this, "group", new ks());
    v(this, "pav", []);
    v(this, "cz");
    v(this, "cx");
    v(this, "n", [0, 0, 0, 0]);
    v(this, "ncz", 0);
    v(this, "ncx", 0);
    v(this, "sig", 0);
    v(this, "lastSig", -1);
    v(this, "_m", new ve());
    v(this, "_q", new Fs());
    v(this, "_p", new Ft());
    v(this, "_s", new Ft());
    v(this, "_y", new Ft(0, 1, 0));
    const i = (r, n) => {
      const l = r.clone(), c = new ud(new Float32Array(n * 4), 4);
      c.setUsage(Ce), l.setAttribute("aCell", c);
      const d = new Xt(l, t, n);
      if (d.instanceMatrix.setUsage(Ce), d.frustumCulled = !1, d.receiveShadow = !0, d.castShadow = !1, d.count = 0, d.renderOrder = o, s) {
        const h = new ue("#ffffff");
        for (let f = 0; f < n; f++) d.setColorAt(f, h);
      }
      return this.group.add(d), d;
    };
    for (let r = 0; r < 4; r++) this.pav.push(i(Kl(r, !s), a));
    this.cz = i(f0("z"), a * 2), this.cx = i(f0("x"), a * 2);
  }
  begin() {
    this.n.fill(0), this.ncz = this.ncx = 0, this.sig = 0;
  }
  /** um bloco no tile (tx, tz): mask = vizinhos com estrada (roadMask); prog = obra (0 a 1); col = cor da prévia */
  add(t, a, s, o, i = 1, r) {
    const n = (a & 1) + 2 * (s & 1), l = a + 0.5, c = s + 0.5, d = t.heights, h = t.hn, f = Math.min(h - 2, Math.floor(l / t.hstep)), u = Math.min(h - 2, Math.floor(c / t.hstep)), m = d[u * h + f], b = d[u * h + f + 1], y = d[(u + 1) * h + f], k = d[(u + 1) * h + f + 1], M = (x, z, A) => z >= x.instanceMatrix.count ? !1 : (this._q.setFromAxisAngle(this._y, A), this._p.set(l, 0, c), this._s.set(1, Math.max(0.12, i), 1), x.setMatrixAt(z, this._m.compose(this._p, this._q, this._s)), x.geometry.attributes.aCell.setXYZW(z, m, b, y, k), r && x.setColorAt(z, r), !0);
    M(this.pav[n], this.n[n], 0) && this.n[n]++, !(o & 4) && M(this.cz, this.ncz, 0) && this.ncz++, !(o & 8) && M(this.cz, this.ncz, Math.PI) && this.ncz++, !(o & 1) && M(this.cx, this.ncx, 0) && this.ncx++, !(o & 2) && M(this.cx, this.ncx, Math.PI) && this.ncx++, this.sig = Math.imul(this.sig, 31) + a * 7 + s * 131 + o * 17 + Math.round(i * 50) + (r ? Math.round(r.r * 97 + r.g * 89 + r.b * 13) : 0) | 0;
  }
  /** só manda para a placa de vídeo o que mudou (a estrada quase nunca muda) */
  end() {
    const t = [...this.pav, this.cz, this.cx], a = [...this.n, this.ncz, this.ncx], s = this.sig !== this.lastSig || t.some((o, i) => o.count !== a[i]);
    this.lastSig = this.sig, t.forEach((o, i) => {
      if (o.count = a[i], o.visible = a[i] > 0, !s || !a[i]) return;
      const r = o.geometry.attributes.aCell;
      o.instanceMatrix.clearUpdateRanges(), o.instanceMatrix.addUpdateRange(0, a[i] * 16), o.instanceMatrix.needsUpdate = !0, r.clearUpdateRanges(), r.addUpdateRange(0, a[i] * 4), r.needsUpdate = !0, o.instanceColor && (o.instanceColor.clearUpdateRanges(), o.instanceColor.addUpdateRange(0, a[i] * 3), o.instanceColor.needsUpdate = !0);
    });
  }
}
const Af = { center: 5, house: 5, depot: 4, military: 4, forge: 3, stable: 3, workshop: 3, tower: 3, sanctuary: 3, tufa: 0, mint: 0, aqueduct: 0, basilica: 0, road: 0 }, no = (e, t) => e === "temple" ? t >= 5 ? 5 : t >= 4 ? 4 : 3 : Math.max(0, Math.min(t, Af[e] ?? 2)), en = (e, t) => e === "farm" || e === "palisade" || e === "tufa" || e === "road" ? 0 : (t * 2654435761 >>> 0) % 4 * Math.PI / 2;
function Yl(e, t) {
  const a = dt[e.kind[t] - bt], s = e.owner[t], o = s >= 0 && s < e.players.length ? e.players[s].era : 0;
  return bi(a.key, o, a.key === "palisade" || a.key === "tufa" ? Gl(e, t) : -1);
}
const Ba = /* @__PURE__ */ new Map();
function bi(e, t, a = -1) {
  if (e === "palisade" || e === "tufa") {
    const r = e === "tufa" ? Math.max(0, a) & 15 : Math.max(0, a), n = e + "/" + r;
    let l = Ba.get(n);
    return l || (l = e === "palisade" ? yf(r, _a(97 + r * 13)) : lf(r), Ba.set(n, l)), l;
  }
  if (e === "road") {
    let r = Ba.get(e);
    return r || (r = Kl(0), Ba.set(e, r)), r;
  }
  const s = no(e, t), o = e + s;
  let i = Ba.get(o);
  return i || (i = mf(e, s, _a(e.length * 31 + s)), Ba.set(o, i)), i;
}
const $f = (e) => e === "tufa" ? rs : e === "palisade" ? 1.3 : 1.2, m0 = {
  center: { f: [1.2, Lo + 0.02, 1.3, 0.24], s: [1.2, Lo + 0.3, 1.3, 0.55] },
  temple: { f: [0.95, Lo + 0.02, 1.08, 0.2], s: [0.95, Lo + 0.3, 1.08, 0.45] },
  mint: { f: [-0.42, 0.22, -0.02, 0.12], s: [-0.5, 1.85, -0.52, 0.5] }
}, Ho = new sl(), p0 = new Ft(), g0 = new Ft(), b0 = new Ft(), v0 = new Ft();
function y0(e, t, a, s, o, i, r) {
  const n = dt[e.kind[t] - bt], l = Yl(e, t), c = l.attributes.position.array, d = e.done[t] ? 1 : Math.max(0.12, Math.min(1, e.work[t] / (n.time * 100))), h = e.x[t] / 256, f = e.z[t] / 256, u = en(n.key, t), m = Math.cos(u), b = Math.sin(u), y = a - h, k = s - f, M = y * m - k * b, x = y * b + k * m, z = o * m - i * b, A = o * b + i * m, T = Math.hypot(z, A) || 1;
  let C = 1 / 0;
  for (const S of [0, 0.1, -0.1]) {
    Ho.origin.set(M - A / T * S, r / d, x + z / T * S), Ho.direction.set(z / T, 0, A / T);
    for (let P = 0; P + 8 < c.length; P += 9) {
      if (p0.set(c[P], c[P + 1], c[P + 2]), g0.set(c[P + 3], c[P + 4], c[P + 5]), b0.set(c[P + 6], c[P + 7], c[P + 8]), !Ho.intersectTriangle(p0, g0, b0, !1, v0)) continue;
      const q = v0.distanceTo(Ho.origin);
      q < C && (C = q);
    }
  }
  return C < 1 / 0 ? C : null;
}
const Tf = ct((e) => e.add("cyl5", Dt, p(0, 0, 0, 0, 0.06, 2, 0.06), 0)), Cf = new Ie(0.42, 0.34, 0.03).translate(0.24, 1.75, 0), x0 = { house: 0.04, depot: 0.025, mint: 0.035 }, k0 = { temple: 0.8, aqueduct: 0.7, basilica: 0.7, center: 0.5, termas: 0.6, coliseu: 1.4, house: 1 }, Sf = ct((e) => {
  e.add("cyl5", Dt, p(0, 0, 0, 0, 0.05, 1.78, 0.05), 0), e.add("box", Dt, p(0, 1.5, 0, 0, 0.52, 0.04, 0.04), 0), e.add("cone4", "#d9b04a", p(0, 1.78, 0, Math.PI / 4, 0.09, 0.16, 0.09), 0), e.add("cyl8", "#d9b04a", p(0, 1.64, -0.01, 0, 0.13, 0.02, 0.13, Math.PI / 2), 0);
}), Ef = ct((e) => {
  e.add("box", "#ffffff", p(0, 1.12, 0.035, 0, 0.44, 0.38, 0.02), 0), e.add("box", "#d9b04a", p(0, 1.07, 0.035, 0, 0.44, 0.05, 0.024), 0);
});
class Pf {
  constructor() {
    v(this, "group", new ks());
    v(this, "meshes", /* @__PURE__ */ new Map());
    v(this, "poles");
    v(this, "flags");
    v(this, "crops");
    v(this, "fair");
    v(this, "vexPole");
    v(this, "vexCloth");
    v(this, "fairB");
    v(this, "mat", he({ vertexColors: !0 }));
    v(this, "farms", /* @__PURE__ */ new Map());
    /** as estradas (M3): criadas na primeira vez (precisam do passo do terreno) */
    v(this, "roads", null);
    v(this, "fires", []);
    v(this, "smokes", []);
    this.poles = new Xt(Tf, he({ vertexColors: !0 }), 256), this.flags = new Xt(Cf, he({}, { NO_SNOW: "" }), 256);
    const t = ct((s) => {
      for (let o = 0; o < 3; o++) s.add("cone4", "#ffffff", p((o - 1) * 0.1, 0, o % 2 * 0.08, o, 0.1, 0.75, 0.1, (o - 1) * 0.15, 0), 0.1);
    });
    this.crops = new Xt(t, he({ vertexColors: !0 }, { CROP: "", CROPCOL: "", WIND: "", WIND_AMP: "0.06", WIND_BYH: "true", SNOW_K: "0.5" }), 2560), this.crops.customDepthMaterial = Dl({ CROP: "" });
    const a = (s, o) => ct((i) => {
      const r = [[-s, -s], [s, -s], [s, s], [-s, s]], n = ["#e0533c", "#f2c14e", "#5bb39a", "#5b7f9a", "#efe6cf"], l = o - 0.1;
      for (const [c, d] of r) i.add("cyl5", Dt, p(c, 0, d, 0, 0.07, o, 0.07), 0);
      for (let c = 0; c < 4; c++) {
        const [d, h] = r[c], [f, u] = r[(c + 1) % 4], m = Math.hypot(f - d, u - h), b = Math.atan2(f - d, u - h);
        i.add("box", "#e8e2d4", p((d + f) / 2, l, (h + u) / 2, b, 0.015, 0.015, m), 0);
        for (let y = 1; y < 8; y++) {
          const k = y / 8, M = Math.sin(k * Math.PI) * 0.18;
          i.add("cone4", n[(y + c) % n.length], p(d + (f - d) * k, l - M - 0.2, h + (u - h) * k, b, 0.16, 0.2, 0.03, Math.PI), 0);
        }
      }
    });
    this.fair = new Xt(a(1.38, 2.05), he({ vertexColors: !0 }), 16), this.fairB = new Xt(a(1.42, 2.75), he({ vertexColors: !0 }), 16), this.vexPole = new Xt(Sf, he({ vertexColors: !0 }), 32), this.vexCloth = new Xt(Ef, he({ vertexColors: !0 }, { NO_SNOW: "" }), 32);
    for (const s of [this.poles, this.flags, this.crops, this.fair, this.fairB, this.vexPole, this.vexCloth])
      s.instanceMatrix.setUsage(Ce), s.frustumCulled = !1, s.castShadow = !0, s.receiveShadow = !0, s.count = 0, this.group.add(s);
    for (let s = 0; s < 256; s++) this.flags.setColorAt(s, new ue("#ffffff"));
    for (let s = 0; s < 32; s++) this.vexCloth.setColorAt(s, new ue("#ffffff"));
  }
  /** a malha (instanciada) de uma construção na era do dono; a paliçada e a muralha de tufo têm uma por desenho de vizinhos */
  mesh(t, a, s = -1) {
    const o = Math.max(0, s), i = t === "palisade" ? "palisade/" + o : t === "tufa" ? "tufa/" + (o & 15) : t + no(t, a);
    let r = this.meshes.get(i);
    return r || (r = new Xt(bi(t, a, s), this.mat, t === "center" || t === "camp" ? 8 : t === "palisade" || t === "wall" || t === "tufa" ? 160 : 64), r.instanceMatrix.setUsage(Ce), r.frustumCulled = !1, r.castShadow = !0, r.receiveShadow = !0, r.count = 0, this.meshes.set(i, r), this.group.add(r)), r;
  }
  /** atualiza tudo a partir do mundo (≈100 construções e as estradas: barato) */
  update(t, a, s, o = 0) {
    const i = /* @__PURE__ */ new Map();
    let r = 0, n = 0, l = 0, c = 0, d = 0;
    const h = t.size, f = t.explored[a];
    this.fires.length = 0, this.smokes.length = 0;
    const u = new ue(), m = /* @__PURE__ */ new Set();
    this.roads || (this.roads = new Tr($r(t.map.hstep), 1024), this.group.add(this.roads.group)), this.roads.begin();
    for (let b = 0; b < t.top; b++) {
      if (!t.alive[b] || t.kind[b] < bt) continue;
      const y = dt[t.kind[b] - bt], k = t.owner[b], M = t.x[b] / 256, x = t.z[b] / 256;
      if (s && k !== a && !f[Math.floor(x) * h + Math.floor(M)]) continue;
      const z = k >= 0 && k < t.players.length ? t.players[k].era : 0;
      if (y.key === "farm") {
        let L = this.farms.get(b);
        if (L && (L.x !== M || L.z !== x) && (this.group.remove(L.mesh), L.mesh.geometry.dispose(), L = void 0), !L) {
          const $ = new va(pf(t.map, M, x), this.mat);
          $.receiveShadow = $.castShadow = !0, this.group.add($), L = { mesh: $, x: M, z: x }, this.farms.set(b, L);
        }
        if (L.mesh.visible = !0, m.add(b), t.done[b]) for (let $ = 0; $ < 4; $++) for (let R = 0; R < 9 && n < this.crops.instanceMatrix.count; R++) {
          const I = M - 1.25 + R * 0.31, _ = x - 1.12 + $ * 0.75;
          this.crops.setMatrixAt(n++, p(I, Et(t.map, I, _) + 0.08, _, (R * 7 + $) % 6, 1, 0.85 + (R + $) % 3 * 0.12, 1));
        }
        continue;
      }
      const A = t.done[b] === 1, T = A ? 1 : Math.max(0.12, Math.min(1, t.work[b] / (y.time * 100)));
      if (y.estrada) {
        const L = t.x[b] >> 8, $ = t.z[b] >> 8;
        this.roads.add(t.map, L, $, Xl(t, L, $), T);
        continue;
      }
      const C = this.mesh(y.key, z, y.key === "palisade" || y.key === "tufa" ? Gl(t, b) : -1), S = i.get(C) ?? 0;
      if (S >= C.instanceMatrix.count) continue;
      const P = Et(t.map, M, x), q = no(y.key, z), O = en(y.key, b);
      if (C.setMatrixAt(S, p(M, P - 0.02, x, O, 1, T, 1)), i.set(C, S + 1), y.key !== "farm" && !y.wall && A && r < 256) {
        const L = y.size / 2 - (x0[y.key] !== void 0 && (y.era >= 3 || q >= 3) ? x0[y.key] : 0.25), $ = M + L, R = x - L, I = k0[y.key] && (y.key !== "center" || q >= 3) && (y.key !== "house" || q >= 5) ? k0[y.key] : 0, _ = Et(t.map, $, R);
        this.poles.setMatrixAt(r, p($, _, R, 0, 1, 1 + I / 2, 1)), this.flags.setMatrixAt(r, p($, _ + I, R, Math.sin(o * 1.1 + b) * 0.15)), this.flags.setColorAt(r, u.set(k === Se ? "#efe6cf" : t.players[k]?.color ?? "#888")), r++;
      }
      if (A && y.key === "military" && q >= 4 && d < 32) {
        const [L, $] = fa(0, _l, O);
        this.vexPole.setMatrixAt(d, p(M + L, P + 0.12, x + $, O)), this.vexCloth.setMatrixAt(d, p(M + L, P + 0.12, x + $, O + Math.sin(o * 1.3 + b) * 0.12)), this.vexCloth.setColorAt(d, u.set(t.players[k]?.color ?? "#888")), d++;
      }
      if (A && y.key === "forge") {
        const R = M + 0.45 * Math.cos(O) + 0.12 * Math.sin(O), I = x - 0.45 * Math.sin(O) + 0.12 * Math.cos(O), _ = M + 0.55 * Math.cos(O) - 0.45 * Math.sin(O), N = x - 0.55 * Math.sin(O) - 0.45 * Math.cos(O);
        this.fires.push({ x: R, y: Et(t.map, R, I) + 0.1, z: I, s: 0.16 }), this.smokes.push({ x: _, y: Et(t.map, _, N) + 1.5, z: N, s: 0.6 });
      }
      if (A && y.market && t.feiraDe(k) && (y.troca ? c < 16 && this.fairB.setMatrixAt(c++, p(M, P - 0.02, x, O)) : l < 16 && this.fair.setMatrixAt(l++, p(M, P - 0.02, x, O))), A && (y.key === "center" && q < 3 || y.key === "camp")) {
        const L = z >= 1 && y.key === "center", $ = L ? M + 1.2 * Math.cos(O) + 1.3 * Math.sin(O) : M, R = L ? x - 1.2 * Math.sin(O) + 1.3 * Math.cos(O) : x;
        this.fires.push({ x: $, y: Et(t.map, $, R) + 0.15, z: R, s: z >= 1 && y.key === "center" ? 0.42 : 0.6 }), this.smokes.push({ x: $, y: Et(t.map, $, R) + 0.3, z: R, s: 1 });
      } else if (A && m0[y.key]) {
        const L = m0[y.key], [$, R] = fa(L.f[0], L.f[2], O), [I, _] = fa(L.s[0], L.s[2], O);
        this.fires.push({ x: M + $, y: P - 0.02 + L.f[1], z: x + R, s: L.f[3] }), this.smokes.push({ x: M + I, y: P - 0.02 + L.s[1], z: x + _, s: L.s[3] });
      }
    }
    for (const b of this.meshes.values())
      b.count = i.get(b) ?? 0, b.instanceMatrix.needsUpdate = !0;
    this.roads.end();
    for (const [b, y] of this.farms) m.has(b) || (!t.alive[b] || t.kind[b] !== bt + It.farm ? (this.group.remove(y.mesh), y.mesh.geometry.dispose(), this.farms.delete(b)) : y.mesh.visible = !1);
    this.poles.count = this.flags.count = r, this.poles.instanceMatrix.needsUpdate = this.flags.instanceMatrix.needsUpdate = !0, this.flags.instanceColor && (this.flags.instanceColor.needsUpdate = !0), this.vexPole.count = this.vexCloth.count = d, this.vexPole.instanceMatrix.needsUpdate = this.vexCloth.instanceMatrix.needsUpdate = !0, this.vexCloth.instanceColor && (this.vexCloth.instanceColor.needsUpdate = !0), this.crops.count = n, this.crops.instanceMatrix.needsUpdate = !0, this.fair.count = l, this.fair.instanceMatrix.needsUpdate = !0, this.fairB.count = c, this.fairB.instanceMatrix.needsUpdate = !0;
  }
}
class If {
  constructor(t = 48) {
    v(this, "mesh");
    this.mesh = new Xt(new lr(0.32, 1, 6).translate(0, 0.5, 0), xo(new ds({ color: 16777215, toneMapped: !1 }), { NO_SNOW: "" }), t), this.mesh.instanceMatrix.setUsage(Ce), this.mesh.frustumCulled = !1;
    for (let a = 0; a < t; a++) this.mesh.setColorAt(a, new ue(a % 2 ? "#ffd166" : "#ff7b2e"));
  }
  update(t, a) {
    let s = 0;
    const o = this.mesh.instanceMatrix.count;
    for (const i of t) {
      const r = 0.85 + Math.sin(a * 13 + i.x) * 0.12 + Math.sin(a * 29 + i.z) * 0.08;
      s < o && this.mesh.setMatrixAt(s++, p(i.x, i.y, i.z, a * 2 + i.x, i.s, i.s * 1.25 * r, i.s)), s < o && this.mesh.setMatrixAt(s++, p(i.x, i.y, i.z, -a * 3, i.s * 0.55, i.s * 0.85 * (2 - r), i.s * 0.55));
    }
    this.mesh.count = s, this.mesh.instanceMatrix.needsUpdate = !0;
  }
}
const qf = `uniform sampler2D uFow; uniform float uFowOn; uniform float uWorld; uniform float uPR; uniform float uSize;
attribute float aA; attribute float aS; attribute vec3 aC; varying float vA; varying vec3 vC;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float f = texture2D(uFow, position.xz / uWorld).r;
  vA = aA * mix(1.0, smoothstep(0.35, 0.75, f), uFowOn); vC = aC;
  gl_PointSize = uSize * aS * uPR * 260.0 / -mv.z; }`, Rf = `varying float vA; varying vec3 vC;
void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.12, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vC, a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
class Of {
  constructor(t, a = 500) {
    v(this, "n");
    v(this, "pos");
    v(this, "a");
    v(this, "sz");
    v(this, "colr");
    v(this, "age");
    v(this, "life");
    v(this, "vel");
    v(this, "grow");
    v(this, "next", 0);
    v(this, "acc", 0);
    v(this, "geo", new Ua());
    v(this, "mat");
    v(this, "points");
    this.n = a, this.pos = new Float32Array(a * 3), this.a = new Float32Array(a), this.sz = new Float32Array(a).fill(1), this.colr = new Float32Array(a * 3), this.age = new Float32Array(a).fill(99), this.life = new Float32Array(a), this.vel = new Float32Array(a * 3), this.grow = new Float32Array(a), this.geo.setAttribute("position", new sa(this.pos, 3).setUsage(Ce)), this.geo.setAttribute("aA", new sa(this.a, 1).setUsage(Ce)), this.geo.setAttribute("aS", new sa(this.sz, 1).setUsage(Ce)), this.geo.setAttribute("aC", new sa(this.colr, 3).setUsage(Ce)), this.mat = new _r({ transparent: !0, depthWrite: !1, uniforms: { ...t, uPR: { value: 1 }, uSize: { value: 2.6 } }, vertexShader: qf, fragmentShader: Rf }), this.points = new ol(this.geo, this.mat), this.points.frustumCulled = !1, this.points.renderOrder = 3;
  }
  emit(t, a, s, o, i, r, n, l, c, d) {
    const h = this.next;
    this.next = (this.next + 1) % this.n, this.pos.set([t, a, s], h * 3), this.vel.set([o, i, r], h * 3), this.colr.set([d.r, d.g, d.b], h * 3), this.age[h] = 0, this.life[h] = n, this.sz[h] = l, this.grow[h] = c;
  }
  smoke(t, a) {
    this.acc += t;
    const s = new ue(0.86, 0.85, 0.83);
    for (; this.acc > 0.2; ) {
      this.acc -= 0.2;
      for (const o of a) Math.random() < 0.5 && this.emit(o.x + (Math.random() - 0.5) * 0.2, o.y + 0.4, o.z + (Math.random() - 0.5) * 0.2, 0.2 + Math.random() * 0.2, 0.6 + Math.random() * 0.4, 0.1 + Math.random() * 0.15, 3.5 + Math.random() * 2, 0.5, 1.6, s);
    }
  }
  /** nuvem de poeira (queda de unidade, obra pronta, construção destruída) */
  puff(t, a, s, o) {
    const i = new ue(0.62, 0.55, 0.45), r = o ? 22 : 9;
    for (let n = 0; n < r; n++) {
      const l = Math.random() * xe, c = (o ? 1.4 : 0.7) * (0.4 + Math.random());
      this.emit(t, a + 0.2, s, Math.cos(l) * c, 0.3 + Math.random() * 0.6, Math.sin(l) * c, 0.9 + Math.random() * 0.6, o ? 1.4 : 0.8, 1.2, i);
    }
  }
  update(t) {
    for (let a = 0; a < this.n; a++) {
      if (this.age[a] > this.life[a]) {
        this.a[a] = 0;
        continue;
      }
      this.age[a] += t;
      const s = this.age[a] / this.life[a], o = 1 - Math.min(0.9, t * 1.5);
      this.vel[a * 3] *= o, this.vel[a * 3 + 2] *= o, this.pos[a * 3] += this.vel[a * 3] * t, this.pos[a * 3 + 1] += this.vel[a * 3 + 1] * t, this.pos[a * 3 + 2] += this.vel[a * 3 + 2] * t, this.a[a] = Math.sin(Math.min(s, 1) * Math.PI) * 0.4, this.sz[a] = this.sz[a] + this.grow[a] * t / this.life[a] * 0.5;
    }
    for (const a of ["position", "aA", "aS", "aC"]) this.geo.attributes[a].needsUpdate = !0;
  }
}
const Uo = {
  spear: { a: 1.7, y: 1.1, arc: 0.18, fica: 0.35, som: "spear.hit" },
  arrow: { a: 0.75, y: 0.88, arc: 0.1, fica: 0.35, som: "arrow.hit" },
  stone: { a: 0.3, y: 1.55, arc: 0.07, fica: 0.03, som: "stone.hit" },
  bolt: { a: 0.62, y: 0.92, arc: 0.04, fica: 0.35, som: "arrow.hit" },
  // o virote sai da calha do escorpião, quase reto
  boulder: { a: 0.9, y: 0.98, arc: 0.16, fica: 0.05, som: "stone.hit" }
  // a pedra grande sai da calha da balista, em arco alto
}, M0 = ["spear", "arrow", "stone", "bolt", "boulder"];
class Bf {
  constructor() {
    v(this, "group", new ks());
    v(this, "meshes", {});
    v(this, "list", []);
    /** chamado quando algo chega ao alvo (a cena levanta poeira onde a pedra grande bate) */
    v(this, "impacto", null);
    v(this, "ray", new sl());
    v(this, "ta", new Ft());
    v(this, "tb", new Ft());
    v(this, "tc", new Ft());
    v(this, "th", new Ft());
    const t = {
      spear: ct((s) => {
        s.add("cyl5", "#7a5a3c", p(0, -1.88, 0, 0, 0.035, 1.7, 0.035), 0), s.add("cone4", "#b9b4aa", p(0, -0.18, 0, 0, 0.065, 0.18, 0.065), 0);
      }).rotateX(Math.PI / 2),
      arrow: ct((s) => {
        s.add("cyl5", "#8a6a48", p(0, -0.72, 0, 0, 0.018, 0.64, 0.018), 0), s.add("cone4", "#b9b4aa", p(0, -0.1, 0, 0, 0.045, 0.1, 0.045), 0), s.add("box", "#e8e2d4", p(0, -0.7, 0, 0, 0.012, 0.12, 0.07), 0), s.add("box", "#e8e2d4", p(0, -0.7, 0, 0, 0.07, 0.12, 0.012), 0);
      }).rotateX(Math.PI / 2),
      stone: ct((s) => s.add("dode", "#8f8a80", p(0, 0, -0.05, 0, 0.11, 0.1, 0.11), 0)),
      // pedra da funda (a frente na origem)
      bolt: Fl,
      boulder: Nl
    }, a = he({ vertexColors: !0 }, { NO_SNOW: "" });
    for (const s of M0) {
      const o = new Xt(t[s], a, s === "boulder" ? 48 : 96);
      o.instanceMatrix.setUsage(Ce), o.frustumCulled = !1, o.castShadow = !0, o.count = 0, this.meshes[s] = o, this.group.add(o);
    }
  }
  /** gap = distância até a superfície do alvo (a mesma que decide arremesso ou estocada); tk = tipo do alvo; te = o alvo; h = altura de saída (torre) */
  add(t, a, s, o, i, r, n, l, c, d, h) {
    const f = Uo[n] ?? Uo.arrow;
    if (n === "spear" && l < Mr) return;
    let u, m, b;
    if (c >= bt) {
      const P = t.alive[d] ? this.hitBuilding(t, d, a, s) : null;
      P ? (u = P.x, m = P.z, b = P.y) : (u = o, m = i, b = Et(t.map, o, i) + 0.08);
    } else {
      const P = Math.hypot(o - a, i - s) || 1, q = P - (j[c]?.radius ?? 0.3) * 0.8;
      u = a + (o - a) / P * q, m = s + (i - s) / P * q, b = Et(t.map, u, m) + Ll(c);
    }
    const y = Math.hypot(u - a, m - s) || 1, k = (u - a) / y, M = (m - s) / y;
    let x = h !== void 0 ? 0.9 : f.a;
    if (h === void 0) for (let P = 0.1; P < Math.min(x + 0.4, y - 0.3); P += 0.1) {
      const q = t.bAt[Math.floor(s + M * P) * t.size + Math.floor(a + k * P)] - 1;
      if (q >= 0 && q !== d && t.isBuilding(q) && dt[t.kind[q] - bt].wall) {
        x = Math.max(0.1, Math.min(x, P - 0.45));
        break;
      }
    }
    if (y - x < 0.15) return;
    const z = a + k * x, A = s + M * x, T = h !== void 0 ? Et(t.map, a, s) + h : Et(t.map, z, A) + f.y;
    let C = (y - x) * f.arc;
    const S = y - x;
    for (let P = 0.15; P < S - 0.3; P += 0.15) {
      const q = P / S, O = z + k * P, L = A + M * P, $ = t.bAt[Math.floor(L) * t.size + Math.floor(O)] - 1;
      if ($ < 0 || $ === d || !t.isBuilding($) || !dt[t.kind[$] - bt].wall) continue;
      const R = Et(t.map, O, L) + (dt[t.kind[$] - bt].key === "tufa" ? rs + 0.4 : 1.6) - (T + (b - T) * q), I = Math.sin(q * Math.PI);
      I > 0.05 && R > C * I && (C = R / I);
    }
    this.list.push({ x0: z, z0: A, y0: T, x1: u, z1: m, y1: b, arc: C, t: 0, dur: Math.max(0.15, r / 10), kind: n });
  }
  /** primeiro ponto do modelo da construção na direção de quem atira (raio contra os triângulos), em coordenadas do mundo */
  hitBuilding(t, a, s, o) {
    const i = dt[t.kind[a] - bt], r = Yl(t, a), n = r.attributes.position.array, l = t.done[a] ? 1 : Math.max(0.12, Math.min(1, t.work[a] / (i.time * 100))), c = t.x[a] / 256, d = t.z[a] / 256, h = Et(t.map, c, d) - 0.02, f = en(i.key, a), u = s - c, m = o - d, b = Math.cos(f), y = Math.sin(f), k = u * b - m * y, M = u * y + m * b, x = Math.hypot(k, M) || 1, z = -k / x, A = -M / x, T = -A, C = z;
    let S = 0, P = 0, q = 0, O = !1;
    for (const L of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4]) {
      let $ = 1 / 0;
      for (const R of [0.9, 0.6, 0.35]) {
        const I = k + T * L, _ = M + C * L, N = -(I * z + _ * A);
        this.ray.origin.set(I, R / l, _), this.ray.direction.set(z, 0, A);
        for (let B = 0; B + 8 < n.length; B += 9) {
          if (this.ta.set(n[B], n[B + 1], n[B + 2]), this.tb.set(n[B + 3], n[B + 4], n[B + 5]), this.tc.set(n[B + 6], n[B + 7], n[B + 8]), !this.ray.intersectTriangle(this.ta, this.tb, this.tc, !1, this.th)) continue;
          const w = this.th.distanceTo(this.ray.origin);
          w > N + 0.1 || w >= $ || ($ = w, S = this.th.x + z * 0.05, P = this.th.y, q = this.th.z + A * 0.05);
        }
      }
      if ($ < 1 / 0) {
        O = !0;
        break;
      }
    }
    return O ? { x: c + S * b + q * y, y: h + P * l, z: d - S * y + q * b } : null;
  }
  update(t) {
    const a = { spear: 0, arrow: 0, stone: 0, bolt: 0, boulder: 0 }, s = [], o = new Fs(), i = new Fs(), r = new Ft(), n = new Ft(1, 1, 1), l = new Ft(), c = new Ft(0, 0, 1), d = new ve();
    for (const h of this.list) {
      const f = Uo[h.kind] ?? Uo.arrow;
      if (h.t += t, !h.hit && h.t >= h.dur && (h.hit = !0, Qe.emit(f.som, h.x1, h.z1), this.impacto?.(h.x1, h.y1, h.z1, h.kind)), h.t > h.dur + f.fica) continue;
      const u = this.meshes[h.kind] ?? this.meshes.arrow, m = a[h.kind] ?? 0;
      if (m >= u.instanceMatrix.count) continue;
      s.push(h);
      const b = Math.min(1, h.t / h.dur);
      r.set(h.x0 + (h.x1 - h.x0) * b, h.y0 + (h.y1 - h.y0) * b + Math.sin(b * Math.PI) * h.arc, h.z0 + (h.z1 - h.z0) * b), l.set(h.x1 - h.x0, h.y1 - h.y0 + Math.cos(b * Math.PI) * h.arc * Math.PI, h.z1 - h.z0).normalize(), o.setFromUnitVectors(c, l), h.kind === "boulder" && o.multiply(i.setFromAxisAngle(c, h.t * 7)), u.setMatrixAt(m, d.compose(r, o, n)), a[h.kind] = m + 1;
    }
    this.list = s;
    for (const h of M0)
      this.meshes[h].count = a[h], this.meshes[h].instanceMatrix.needsUpdate = !0;
  }
}
const Df = (e, t, a) => e + (t - e) * a, Ff = (e, t, a) => {
  const s = Math.min(1, Math.max(0, (a - e) / (t - e)));
  return s * s * (3 - 2 * s);
};
class Nf {
  constructor(t, a, s, o) {
    v(this, "cam");
    v(this, "x");
    v(this, "z");
    v(this, "yaw");
    v(this, "dist");
    v(this, "tx");
    v(this, "tz");
    v(this, "tyaw");
    v(this, "tdist");
    v(this, "minD", 14);
    v(this, "maxD", 110);
    this.map = t, this.cam = new fd(42, 1, 0.5, 900), this.x = this.tx = a, this.z = this.tz = s, this.yaw = this.tyaw = o, this.dist = 70, this.tdist = 44;
  }
  pitch(t = this.dist) {
    return Df(0.66, 1.12, Ff(this.minD, this.maxD, t));
  }
  update(t) {
    const a = 1 - Math.exp(-t * 9), s = this.map.size;
    this.tx = Math.min(s - 8, Math.max(8, this.tx)), this.tz = Math.min(s - 8, Math.max(8, this.tz)), this.tdist = Math.min(this.maxD, Math.max(this.minD, this.tdist)), this.x += (this.tx - this.x) * a, this.z += (this.tz - this.z) * a, this.yaw += (this.tyaw - this.yaw) * a, this.dist += (this.tdist - this.dist) * a;
    const o = this.pitch(), i = Math.max(Et(this.map, this.x, this.z), 0), r = Math.cos(o) * this.dist;
    this.cam.position.set(this.x + Math.sin(this.yaw) * r, i + Math.sin(o) * this.dist, this.z + Math.cos(this.yaw) * r), this.cam.lookAt(this.x, i + 0.6, this.z), this.cam.updateMatrixWorld();
  }
  /** arrasta a câmera em pixels de tela */
  pan(t, a, s) {
    const o = this.pitch(), i = 0.77 * this.dist / s, r = Math.cos(this.yaw), n = -Math.sin(this.yaw), l = -Math.sin(this.yaw), c = -Math.cos(this.yaw);
    this.tx += (-t * r + a * l / Math.sin(o)) * i, this.tz += (-t * n + a * c / Math.sin(o)) * i;
  }
  setAspect(t, a) {
    this.cam.aspect = t / a, this.cam.fov = t / a < 1 ? 55 : 42, this.cam.updateProjectionMatrix();
  }
  /** posição no chão sob um ponto da tela (marcha ao longo do raio e refina) */
  ground(t, a, s, o) {
    const i = new Ft(t / s * 2 - 1, -(a / o) * 2 + 1, 0.5).unproject(this.cam), r = this.cam.position.clone(), n = i.sub(r).normalize();
    let l = 0, c = 0;
    const d = this.map.size;
    for (let h = 0; h < 400; h++) {
      l += 0.6 + l * 0.01;
      const f = r.x + n.x * l, u = r.y + n.y * l, m = r.z + n.z * l;
      if (f < -20 || m < -20 || f > d + 20 || m > d + 20 || l > 900) return null;
      if (u <= Math.max(Et(this.map, f, m), -0.1)) {
        let b = c, y = l;
        for (let k = 0; k < 12; k++) {
          const M = (b + y) / 2;
          r.y + n.y * M <= Math.max(Et(this.map, r.x + n.x * M, r.z + n.z * M), -0.1) ? y = M : b = M;
        }
        return new Ft(r.x + n.x * y, r.y + n.y * y, r.z + n.z * y);
      }
      c = l;
    }
    return null;
  }
  toScreen(t, a, s, o, i, r) {
    r.set(t, a, s).project(this.cam);
    const n = r.z < 1;
    return r.set((r.x + 1) / 2 * o, (1 - r.y) / 2 * i, n ? 1 : 0), r;
  }
}
const z0 = [
  { grassA: "#6fa84a", grassB: "#93c25a", leaf: "#7cbc4c", leafAmt: 1, crop: 0.32, cropC: "#86c457", flower: 1, snow: 0, sun: "#fff2dc", sunI: 2.7, elev: 0.95, top: "#78ade0", hor: "#d3e6ef", hS: "#cfe6ff", hG: "#6b7a4a", hI: 1, fog: "#cfe2eb", sh: "#5cb8b2", dp: "#1f6079", w: [0, 0, 1] },
  { grassA: "#86a845", grassB: "#bcae57", leaf: "#4f8a3a", leafAmt: 1, crop: 1, cropC: "#e3bf52", flower: 0.3, snow: 0, sun: "#fff0d0", sunI: 3, elev: 1.1, top: "#64a2de", hor: "#d9e7ee", hS: "#d6ebff", hG: "#7a7a4a", hI: 1.05, fog: "#d4e3ea", sh: "#62c0b4", dp: "#1d6a80", w: [0, 0, 0] },
  { grassA: "#8f9a4c", grassB: "#ad8b47", leaf: "#d4782f", leafAmt: 0.82, crop: 0.14, cropC: "#b99a5c", flower: 0, snow: 0, sun: "#ffd6a6", sunI: 2.55, elev: 0.72, top: "#8aa8c6", hor: "#e6d9c4", hS: "#e8dccb", hG: "#7a5f3a", hI: 1, fog: "#e0d4c2", sh: "#5aa9a2", dp: "#235a6e", w: [0, 1, 0] },
  { grassA: "#7e8a6c", grassB: "#8d9079", leaf: "#6b5a45", leafAmt: 0, crop: 0, cropC: "#9a8a6a", flower: 0, snow: 1, sun: "#e9f0ff", sunI: 2.15, elev: 0.5, top: "#98b0c6", hor: "#e6ebee", hS: "#e6eef8", hG: "#8b9096", hI: 1.2, fog: "#e1e7ec", sh: "#4f8f98", dp: "#1f4a5e", w: [1, 0, 0] }
], A0 = ["grassA", "grassB", "leaf", "cropC", "sun", "top", "hor", "hS", "hG", "fog", "sh", "dp"], $0 = ["leafAmt", "crop", "flower", "snow", "sunI", "elev", "hI"];
class wf {
  constructor(t) {
    v(this, "c", {});
    v(this, "n", {});
    v(this, "w", [0, 0, 0]);
    v(this, "tmp", new ue());
    const a = z0[t];
    for (const s of A0) this.c[s] = Ve(a[s]);
    for (const s of $0) this.n[s] = a[s];
    this.w = [...a.w];
  }
  /** aproxima-se da estação atual em alguns segundos */
  update(t, a, s) {
    const o = z0[a], i = 1 - Math.exp(-t * 0.3);
    for (const l of A0) this.c[l].lerp(this.tmp.set(o[l]), i);
    for (const l of $0) this.n[l] += (o[l] - this.n[l]) * i;
    for (let l = 0; l < 3; l++) this.w[l] += (o.w[l] - this.w[l]) * i;
    const r = this.c, n = this.n;
    Qt.uGrassA.value.copy(r.grassA), Qt.uGrassB.value.copy(r.grassB), Qt.uLeafColor.value.copy(r.leaf), Qt.uCropColor.value.copy(r.cropC), Qt.uLeaf.value = n.leafAmt, Qt.uCrop.value = n.crop, Qt.uFlower.value = n.flower, Qt.uSnow.value = n.snow, Qt.uFruit.value = Math.max(0, 1 - n.snow * 1.6), Qt.uShallow.value.copy(r.sh), Qt.uDeep.value.copy(r.dp), s.sun.color.copy(r.sun), s.sun.intensity = n.sunI, s.hemi.color.copy(r.hS), s.hemi.groundColor.copy(r.hG), s.hemi.intensity = n.hI, s.sky.uniforms.uTop.value.copy(r.top), s.sky.uniforms.uHor.value.copy(r.hor), s.fog.color.copy(r.fog);
  }
  get elev() {
    return this.n.elev;
  }
}
const Lf = `uniform sampler2D uFow; uniform float uFowOn; uniform float uWorld; uniform float uPR; uniform float uSize;
attribute float aK; attribute float aS; varying float vK; varying float vF;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float f = texture2D(uFow, position.xz / uWorld).r; vF = mix(1.0, 0.3 + 0.7 * smoothstep(0.35, 0.75, f), uFowOn); vK = aK;
  gl_PointSize = min(uSize * aS * uPR * 260.0 / -mv.z, 14.0 * uPR); }`, jf = `uniform vec3 uColA; uniform vec3 uColB; uniform float uAmt; varying float vK; varying float vF;
void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.3, d) * uAmt * vF;
  if (a < 0.01) discard; gl_FragColor = vec4(mix(uColA, uColB, vK), a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
class _f {
  constructor(t, a = 1) {
    v(this, "group", new ks());
    v(this, "list");
    this.map = t, this.list = [
      this.make(Math.round(1500 * a), 0.55, "#ffffff", "#e8eef6", 2.2, 0.4, 30),
      // neve
      this.make(Math.round(220 * a), 0.85, "#d9772f", "#b8452a", 0.9, 1.4, 11),
      // folhas
      this.make(Math.round(110 * a), 0.62, "#f49ac0", "#e2709c", 0.6, 1.1, 6)
      // pétalas (bem rosadas, para não parecer neve)
    ];
  }
  make(t, a, s, o, i, r, n) {
    t = Math.max(1, t);
    const l = new Float32Array(t * 3), c = new Float32Array(t), d = new Float32Array(t), h = new Float32Array(t);
    for (let b = 0; b < t; b++)
      l[b * 3] = (Math.random() - 0.5) * 90, l[b * 3 + 1] = -999, l[b * 3 + 2] = (Math.random() - 0.5) * 90, c[b] = Math.random(), d[b] = Math.random() * 100, h[b] = 0.7 + Math.random() * 0.6;
    const f = new Ua();
    f.setAttribute("position", new sa(l, 3).setUsage(Ce)), f.setAttribute("aK", new sa(c, 1)), f.setAttribute("aS", new sa(h, 1));
    const u = new _r({ transparent: !0, depthWrite: !1, uniforms: { uFow: Qt.uFow, uFowOn: Qt.uFowOn, uWorld: Qt.uWorld, uPR: { value: 1 }, uSize: { value: a }, uColA: { value: Ve(s) }, uColB: { value: Ve(o) }, uAmt: { value: 0 } }, vertexShader: Lf, fragmentShader: jf }), m = new ol(f, u);
    return m.frustumCulled = !1, m.renderOrder = 4, m.visible = !1, this.group.add(m), { p: m, pos: l, seed: d, n: t, use: t, fall: i, sway: r, m: u, hMax: n };
  }
  /** quantidade de partículas (qualidade gráfica) */
  setScale(t) {
    for (const a of this.list)
      a.use = Math.max(1, Math.round(a.n * t)), a.p.geometry.setDrawRange(0, a.use);
  }
  setPixelRatio(t) {
    for (const a of this.list) a.m.uniforms.uPR.value = t;
  }
  update(t, a, s, o, i) {
    this.list.forEach((r, n) => {
      if (r.m.uniforms.uAmt.value = s[n], s[n] < 0.01) {
        r.p.visible = !1;
        return;
      }
      r.p.visible = !0;
      for (let l = 0; l < r.use; l++) {
        const c = r.seed[l];
        let d = r.pos[l * 3], h = r.pos[l * 3 + 1], f = r.pos[l * 3 + 2];
        h -= r.fall * t * (0.7 + c % 1 * 0.6), d += (Math.sin(a + c) * r.sway + 0.4) * t, f += Math.cos(a * 0.8 + c) * r.sway * 0.5 * t;
        const u = d - o, m = f - i;
        u > 45 && (d -= 90), u < -45 && (d += 90), m > 45 && (f -= 90), m < -45 && (f += 90);
        const b = Et(this.map, d, f);
        (h < b || h > b + r.hMax + 4) && (h = b + r.hMax * (0.45 + Math.random() * 0.55)), r.pos[l * 3] = d, r.pos[l * 3 + 1] = h, r.pos[l * 3 + 2] = f;
      }
      r.p.geometry.attributes.position.needsUpdate = !0;
    });
  }
}
const Ps = [
  { key: "high", pr: 2, shadow: 2048, trees: 1, tufts: 1, weather: 1 },
  { key: "medium", pr: 1.5, shadow: 1024, trees: 0.75, tufts: 0.5, weather: 0.55 },
  { key: "low", pr: 1, shadow: 0, trees: 0.55, tufts: 0, weather: 0.25 }
], Hf = { move: "#9dffc4", attack: "#ff7a5c", work: "#ffd166" };
class Jl {
  constructor(t, a, s) {
    v(this, "renderer");
    v(this, "scene", new Md());
    v(this, "camera");
    v(this, "sun");
    v(this, "hemi");
    v(this, "sky");
    v(this, "skyMat");
    v(this, "nature");
    v(this, "units", new _u());
    v(this, "buildings", new Pf());
    v(this, "flames", new If());
    v(this, "particles");
    v(this, "projectiles", new Bf());
    v(this, "weather");
    v(this, "seasons");
    v(this, "fowTex");
    v(this, "fowData");
    v(this, "fogOn", !0);
    v(this, "ghost");
    v(this, "foot");
    v(this, "ghostKey", "");
    v(this, "pings", []);
    v(this, "pingI", 0);
    v(this, "rally");
    v(this, "rallyFlag");
    v(this, "shadowExt", 0);
    v(this, "lastFogTick", -1);
    v(this, "q", 0);
    v(this, "metalOn", !1);
    v(this, "silverOn", !1);
    // prévia do muro desenhado (D35): uma malha por desenho de bloco (a paliçada e a muralha de tufo mudam com os vizinhos);
    // a estrada (M3) tem as suas camadas (acompanham o chão)
    v(this, "wallGhosts", /* @__PURE__ */ new Map());
    v(this, "ghostMat", null);
    v(this, "ghostMatX", null);
    v(this, "roadGhost", null);
    v(this, "roadGhostX", null);
    this.world = a, this.me = s;
    const o = a.map, i = o.size;
    this.renderer = t, this.scene.fog = new md(13624043, 130, 360), this.fowData = new Uint8Array(new ArrayBuffer(i * i)), this.fowTex = new pd(this.fowData, i, i, gd, bd), this.fowTex.magFilter = this.fowTex.minFilter = vd, this.fowTex.needsUpdate = !0, Qt.uFow.value = this.fowTex, Qt.uWorld.value = i, this.skyMat = new _r({
      side: yd,
      depthWrite: !1,
      fog: !1,
      uniforms: { uTop: { value: Ve("#78ade0") }, uHor: { value: Ve("#d3e6ef") } },
      vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; varying vec3 vD; void main(){ float t = pow(clamp(vD.y, 0.0, 1.0), 0.55); gl_FragColor = vec4(mix(uHor, uTop, t), 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
    }), this.sky = new va(new ni(600, 24, 12), this.skyMat), this.sky.renderOrder = -10, this.scene.add(this.sky), this.hemi = new xd(13625087, 7043658, 1), this.scene.add(this.hemi), this.sun = new kd(16773852, 2.7), this.sun.castShadow = !0, this.sun.shadow.bias = -4e-4, this.sun.shadow.normalBias = 0.04, this.scene.add(this.sun, this.sun.target), this.scene.add(Tu(o), Cu(o)), this.nature = Eu(o), this.scene.add(this.nature.group);
    for (const c of this.nature.metal) c.visible = a.players[s].era >= 2;
    for (const c of this.nature.silver) c.visible = a.players[s].era >= se;
    this.syncNature(), this.scene.add(this.buildings.group, this.flames.mesh, this.projectiles.group, this.units.group), this.particles = new Of({ uFow: Qt.uFow, uFowOn: Qt.uFowOn, uWorld: Qt.uWorld }, 600), this.scene.add(this.particles.points), this.projectiles.impacto = (c, d, h, f) => {
      f === "boulder" && this.seen(c, h) && this.particles.puff(c, d - 0.2, h, !1);
    }, this.weather = new _f(o), this.scene.add(this.weather.group), this.seasons = new wf(a.season), this.ghost = new va(new Ua(), new Js({ vertexColors: !0, transparent: !0, opacity: 0.62, depthWrite: !1, flatShading: !0 })), this.ghost.visible = !1, this.ghost.renderOrder = 7, this.foot = new va(new Si(1, 1).rotateX(-Math.PI / 2), new ds({ color: 7331978, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, toneMapped: !1 })), this.foot.visible = !1, this.foot.renderOrder = 6, this.scene.add(this.ghost, this.foot);
    const r = new al(0.3, 0.55, 28).rotateX(-Math.PI / 2);
    for (let c = 0; c < 4; c++) {
      const d = new va(r, new ds({ color: 16777215, transparent: !0, opacity: 0, depthWrite: !1, toneMapped: !1 }));
      d.renderOrder = 6, d.visible = !1, this.scene.add(d), this.pings.push({ m: d, t: 0 });
    }
    this.rally = new ks(), this.rally.add(new va(new cs(0.04, 0.04, 1.6, 5).translate(0, 0.8, 0), new Js({ color: 7229239 }))), this.rallyFlag = new va(new Ie(0.5, 0.34, 0.03).translate(0.27, 1.38, 0), new ds({ color: 16777215, toneMapped: !1 })), this.rally.add(this.rallyFlag), this.rally.visible = !1, this.scene.add(this.rally);
    const n = a.players[s].start, l = i / 2;
    this.camera = new Nf(o, n.x + (l - n.x) * 0.06, n.z + (l - n.z) * 0.06, Math.atan2(n.x - l, n.z - l)), this.updateFog(!0);
  }
  /** um só renderizador para todas as partidas (o iPhone limita quantos contextos WebGL existem) */
  static makeRenderer(t) {
    const a = new zd({ canvas: t, antialias: !0, powerPreference: "high-performance" });
    return a.outputColorSpace = Z0, a.toneMapping = Ad, a.toneMappingExposure = 1.08, a.shadowMap.enabled = !0, a.shadowMap.type = $d, a;
  }
  /** árvores cortadas, pedras acabadas e frutos (ao carregar um jogo salvo) */
  syncNature() {
    const t = this.world;
    for (const a of t.map.res) {
      const s = a.z * t.size + a.x;
      t.resKind[s] === 0 ? this.nature.removeRes(s) : t.resKind[s] === Ee && t.resAmt[s] <= 0 && this.nature.setBerries(s, !1);
    }
  }
  setQuality(t) {
    this.q = t;
    const a = Ps[t], s = Math.min(window.devicePixelRatio || 1, a.pr);
    this.renderer.setPixelRatio(s), this.sun.castShadow = a.shadow > 0, a.shadow > 0 && this.sun.shadow.mapSize.x !== a.shadow && (this.sun.shadow.mapSize.set(a.shadow, a.shadow), this.sun.shadow.map?.dispose(), this.sun.shadow.map = null), this.nature.setDensity(a.trees, a.tufts), this.particles.mat.uniforms.uPR.value = s, this.weather.setPixelRatio(s), this.weather.setScale(a.weather);
  }
  get quality() {
    return this.q;
  }
  resize(t, a) {
    this.renderer.setSize(t, a, !1), this.camera.setAspect(t, a);
  }
  setFog(t) {
    this.fogOn = t, Qt.uFowOn.value = t ? 1 : 0;
  }
  seen(t, a) {
    if (!this.fogOn) return !0;
    const s = this.world.size, o = Math.floor(t), i = Math.floor(a);
    return o >= 0 && i >= 0 && o < s && i < s && this.world.vis[this.me][i * s + o] === 1;
  }
  /** acontecimentos da simulação que mudam a cena */
  consume(t) {
    const a = this.world, s = a.map;
    for (const o of t) switch (o.t) {
      case "tree":
        this.nature.removeTree(o.k);
        break;
      case "res": {
        const i = o.k;
        a.resKind[i] === 0 ? this.nature.removeRes(i) : a.resKind[i] === Ee && this.nature.setBerries(i, a.resAmt[i] > 0);
        break;
      }
      case "death":
        if (o.kind < bt) {
          const i = o.x / 256, r = o.z / 256;
          this.seen(i, r) && this.particles.puff(i, Et(s, i, r), r, !1);
        }
        break;
      case "built":
      case "gone": {
        const i = a.x[o.e] / 256, r = a.z[o.e] / 256;
        this.seen(i, r) && this.particles.puff(i, Et(s, i, r), r, !0);
        break;
      }
      case "proj": {
        const i = o.x0 / 256, r = o.z0 / 256, n = o.x1 / 256, l = o.z1 / 256;
        (this.seen(i, r) || this.seen(n, l)) && this.projectiles.add(a, i, r, n, l, o.ticks, o.kind, o.gap / 256, o.tk, o.te, o.h);
        break;
      }
      case "age":
        if (o.player === this.me && o.era >= 2) for (const i of this.nature.metal) i.visible = !0;
        if (o.player === this.me && o.era >= se) for (const i of this.nature.silver) i.visible = !0;
        break;
    }
  }
  /** prévia do muro (ou da estrada): um bloco por tile, na ordem do desenho. Verde onde dá para construir, vermelho onde não dá;
   *  os blocos depois de `drawn` (a linha reta até o cursor, ainda não posta) ficam mais claros. key: o que se desenha
   *  (sem ela, o muro da era: paliçada, muralha de pedra ou de tufo) */
  setWallGhost(t, a = [], s = t?.length ?? 0, o) {
    for (const m of this.wallGhosts.values()) m.count = 0;
    this.roadGhost?.begin(), this.roadGhostX?.begin();
    const i = this.world, r = i.size, n = i.players[this.me].era, l = new ue(), c = new Set(t ?? []), d = o ?? i.muroDaEra(n) ?? "palisade", h = (m) => l.set(a[m] ? m < s ? "#c6ffd4" : "#f4fff6" : "#ff8f80");
    if (t?.length && d === "road") {
      this.roadGhost || (this.roadGhost = new Tr($r(i.map.hstep, { transparent: !0, opacity: 0.66, depthWrite: !1 }, { NO_SNOW: "" }), oa * 2, !0, 7), this.roadGhostX = new Tr($r(i.map.hstep, { transparent: !0, opacity: 0.55, depthWrite: !1, depthTest: !1 }, { NO_SNOW: "" }), oa * 2, !0, 8), this.scene.add(this.roadGhost.group, this.roadGhostX.group));
      for (let m = 0; m < t.length; m++) {
        const b = t[m], y = b % r, k = Math.floor(b / r);
        (a[m] ? this.roadGhost : this.roadGhostX).add(i.map, y, k, Xl(i, y, k, c), 1, h(m));
      }
    }
    if (this.roadGhost?.end(), this.roadGhostX?.end(), !t?.length || d === "road") return;
    this.ghostMat ?? (this.ghostMat = new Js({ vertexColors: !0, transparent: !0, opacity: 0.62, depthWrite: !1, flatShading: !0 })), this.ghostMatX ?? (this.ghostMatX = new Js({ vertexColors: !0, transparent: !0, opacity: 0.55, depthWrite: !1, depthTest: !1, flatShading: !0 }));
    const f = (m) => {
      const b = i.bAt[m] - 1;
      return b >= 0 && i.isBuilding(b) && i.owner[b] === this.me && i.bdef(b).wall;
    }, u = (m) => {
      const b = i.bAt[m] - 1;
      return f(m) && i.bdef(b).key !== "palisade";
    };
    for (let m = 0; m < t.length; m++) {
      const b = t[m], y = b % r, k = Math.floor(b / r), M = y + 0.5, x = k + 0.5;
      let z = -1;
      if (d === "palisade" || d === "tufa") {
        z = 0;
        const C = (S, P, q) => {
          if (S < 0 || P < 0 || S >= r || P >= r) return;
          const O = P * r + S;
          (c.has(O) || f(O)) && (z |= q), !c.has(O) && u(O) && (z |= q << 4);
        };
        C(y + 1, k, 1), C(y - 1, k, 2), C(y, k + 1, 4), C(y, k - 1, 8), d === "tufa" && (z &= 15);
      }
      const A = (d === "palisade" || d === "tufa" ? d + "/" + z : d + no(d, n)) + (a[m] ? "" : "/x");
      let T = this.wallGhosts.get(A);
      T || (T = new Xt(d === "tufa" ? cf(z) : bi(d, n, z), a[m] ? this.ghostMat : this.ghostMatX, oa * 2), T.renderOrder = a[m] ? 7 : 8, T.frustumCulled = !1, T.count = 0, this.wallGhosts.set(A, T), this.scene.add(T)), !(T.count >= oa * 2) && (T.setMatrixAt(T.count, new ve().makeTranslation(M, Et(i.map, M, x), x)), T.setColorAt(T.count, h(m)), T.count++);
    }
    for (const m of this.wallGhosts.values())
      m.instanceMatrix.needsUpdate = !0, m.instanceColor && (m.instanceColor.needsUpdate = !0);
  }
  /** prévia da construção: canto (tx, tz), verde se dá para construir */
  setGhost(t, a = 0, s = 0, o = !0) {
    if (!t) {
      this.ghost.visible = this.foot.visible = !1;
      return;
    }
    const i = dt[It[t]], r = this.world.players[this.me].era, n = t + no(t, r);
    n !== this.ghostKey && (this.ghost.geometry = bi(t, r), this.ghostKey = n);
    const l = a + i.size / 2, c = s + i.size / 2, d = Et(this.world.map, l, c);
    this.ghost.position.set(l, d, c), this.ghost.visible = !0, this.ghost.material.color.set(o ? "#d8ffe2" : "#ff8f80"), this.foot.position.set(l, d + 0.12, c), this.foot.scale.set(i.size, 1, i.size), this.foot.visible = !0, this.foot.material.color.set(o ? "#6fe08a" : "#e0533c");
  }
  ping(t, a, s) {
    const o = this.pings[this.pingI++ % this.pings.length];
    o.t = 0.7, o.m.position.set(t, Et(this.world.map, t, a) + 0.08, a), o.m.material.color.set(Hf[s]), o.m.visible = !0;
  }
  render(t, a, s, o) {
    const i = this.world, r = this.camera;
    Qt.uTime.value = o, r.update(t), this.seasons.update(t, i.season, { sun: this.sun, hemi: this.hemi, sky: this.skyMat, fog: this.scene.fog });
    const n = 2.25, l = this.seasons.elev;
    this.sun.position.set(r.x + Math.cos(n) * Math.cos(l) * 120, Math.sin(l) * 120, r.z + Math.sin(n) * Math.cos(l) * 120), this.sun.target.position.set(r.x, 0, r.z), this.sun.target.updateMatrixWorld();
    const c = Math.round(Math.min(90, Math.max(28, r.dist * 0.95)) / 4) * 4;
    if (c !== this.shadowExt) {
      this.shadowExt = c;
      const u = this.sun.shadow.camera;
      u.left = -c, u.right = c, u.top = c, u.bottom = -c, u.near = 1, u.far = 300, u.updateProjectionMatrix();
    }
    this.sky.position.copy(r.cam.position), this.updateFog();
    const d = i.players[this.me].era >= 2, h = i.players[this.me].era >= se;
    if (d !== this.metalOn) {
      this.metalOn = d;
      for (const u of this.nature.metal) u.visible = d;
    }
    if (h !== this.silverOn) {
      this.silverOn = h;
      for (const u of this.nature.silver) u.visible = h;
    }
    this.buildings.update(i, this.me, this.fogOn, o), this.units.update(i, a, t, s, this.me, this.fogOn, o, r.cam.quaternion), this.flames.update(this.buildings.fires, o), this.particles.smoke(t, this.buildings.smokes), this.particles.update(t), this.projectiles.update(t), this.weather.update(t, o, this.seasons.w, r.x, r.z);
    for (const u of this.pings) if (u.t > 0) {
      u.t -= t;
      const m = 1 - Math.max(0, u.t) / 0.7;
      u.m.scale.setScalar(1.4 - m * 0.8), u.m.material.opacity = Math.max(0, 1 - m), u.t <= 0 && (u.m.visible = !1);
    }
    let f = -1;
    if (s.size === 1) {
      const u = s.values().next().value;
      i.isBuilding(u) && i.owner[u] === this.me && i.rallyX[u] >= 0 && (f = u);
    }
    if (f >= 0) {
      const u = i.rallyX[f] / 256, m = i.rallyZ[f] / 256;
      this.rally.position.set(u, Et(i.map, u, m), m), this.rally.visible = !0, this.rallyFlag.rotation.y = Math.sin(o * 1.4) * 0.2, this.rallyFlag.material.color.set(i.players[this.me].color);
    } else this.rally.visible = !1;
    this.renderer.render(this.scene, r.cam);
  }
  updateFog(t = !1) {
    const a = this.world;
    if (!t && a.tick === this.lastFogTick) return;
    this.lastFogTick = a.tick;
    const s = a.vis[this.me], o = a.explored[this.me], i = this.fowData;
    for (let r = 0; r < i.length; r++) i[r] = s[r] ? 255 : o[r] ? 128 : 0;
    this.fowTex.needsUpdate = !0;
  }
  /** libera a memória da placa de vídeo ao sair da partida */
  dispose() {
    this.scene.traverse((t) => {
      const a = t;
      a.geometry && a.geometry.dispose();
      const s = a.material;
      Array.isArray(s) ? s.forEach((o) => o.dispose()) : s?.dispose();
    }), this.fowTex.dispose(), this.sun.shadow.map?.dispose(), this.renderer.renderLists.dispose();
  }
}
const Zl = {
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
  "menu.tagline": "From the Stone Age to the height of Rome",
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
  "unit.gaul.d": "Barbarian from the north with a long sword. Stronger than the other barbarians: comes to tribes that have founded Rome.",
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
  "dica.tribo": "You lead a Stone Age tribe. Make it grow and advance through the eras until you reach Rome. To win, destroy the Village Center of the rival tribes. If yours falls, you lose.",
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
  "estat.serie.res.d": "Everything each tribe had gathered so far: food, wood, stone, metal and coins.",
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
  "med.maravilha.como": "Build the Colosseum: bronze when it is finished, silver after 5 minutes standing, gold when you win with it."
}, Uf = {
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
  "menu.tagline": "Da Idade da Pedra ao auge de Roma",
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
  "unit.gaul.d": "Bárbaro do norte, com espada comprida. Mais forte que os outros bárbaros: vem contra as tribos que já fundaram Roma.",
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
  "dica.tribo": "Você comanda uma tribo da Idade da Pedra. Faça ela crescer e avance de era até chegar a Roma. Para vencer, derrube o Centro da aldeia das tribos rivais. Se o seu cair, você perde.",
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
  "estat.serie.res.d": "Tudo o que cada tribo já tinha juntado: comida, madeira, pedra, metal e moedas.",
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
  "med.maravilha.como": "Construa o Coliseu: bronze quando fica pronto, prata depois de 5 minutos de pé, ouro quando você vence com ele."
}, Gf = { en: Zl, pt: Uf }, Ql = "origines_lang";
let Us = "en";
try {
  const e = localStorage.getItem(Ql);
  (e === "pt" || e === "en") && (Us = e);
} catch {
}
const Qo = [], Fe = () => Us;
function T0(e) {
  Us = e;
  try {
    localStorage.setItem(Ql, e);
  } catch {
  }
  document.documentElement.lang = e === "pt" ? "pt-BR" : "en", Qo.forEach((t) => t());
}
const tc = (e) => (Qo.push(e), () => {
  const t = Qo.indexOf(e);
  t >= 0 && Qo.splice(t, 1);
});
function g(e, t = {}) {
  let a = Gf[Us][e] ?? Zl[e] ?? e;
  for (const s in t) a = a.split(`{${s}}`).join(String(t[s]));
  return a;
}
const Ut = (e) => Math.floor(e).toLocaleString(Us === "pt" ? "pt-BR" : "en-US");
typeof document < "u" && (document.documentElement.lang = Us === "pt" ? "pt-BR" : "en");
const Wf = (e, t = "currentColor") => `<svg viewBox="0 0 24 24" fill="none" stroke="${t}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${e}</svg>`, lo = {
  food: '<path d="M12 21V8"/><path d="M12 8c-2.5 0-4-1.8-4-4 2.5 0 4 1.8 4 4zM12 8c2.5 0 4-1.8 4-4-2.5 0-4 1.8-4 4zM12 13c-2.5 0-4-1.8-4-4 2.5 0 4 1.8 4 4zM12 13c2.5 0 4-1.8 4-4-2.5 0-4 1.8-4 4zM12 18c-2.5 0-4-1.8-4-4 2.5 0 4 1.8 4 4zM12 18c2.5 0 4-1.8 4-4-2.5 0-4 1.8-4 4z"/>',
  wood: '<ellipse cx="7" cy="12" rx="3" ry="5"/><path d="M7 7h11c1.7 0 3 2.2 3 5s-1.3 5-3 5H7"/><circle cx="7" cy="12" r="1.2"/>',
  stone: '<path d="M4 17l3-8 5-3 6 2 2 7-4 3H8z"/><path d="M7 9l4 3 7-4M11 12l1 8"/>',
  metal: '<path d="M3 16l3-7h12l3 7z"/><path d="M6 9l2 7M18 9l-2 7"/>',
  coins: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/>',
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
  coliseu: '<ellipse cx="12" cy="9" rx="9" ry="3.5"/><path d="M3 9v8c0 2 4 3.5 9 3.5s9-1.5 9-3.5V9"/><path d="M6.5 12.5v4M10 13.3v4.5M14 13.3v4.5M17.5 12.5v4"/>',
  // a arena com os arcos
  testudo: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M9 6v12M15 6v12M3 12h18"/>',
  // escudos juntos
  // D43: o fim da partida (estatísticas e medalhas)
  coroa: '<path d="M3.5 18L2.5 7.5l5 4L12 4.5l4.5 7 5-4-1 10.5z"/><path d="M4 21h16"/>',
  bussola: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  medalha: '<path d="M8 3l4 6 4-6"/><circle cx="12" cy="15" r="6"/><path d="M12 12.5l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z"/>',
  grafico: '<path d="M4 4v16h16"/><path d="M7 15l4-4 3 3 5-6"/>'
}, Vf = { food: "#d4a334", wood: "#b07a48", stone: "#a3a9b0", metal: "#5bb39a", coins: "#d6a84a", pop: "#ecf1ec" }, Kf = ["#8fd16a", "#f2c14e", "#e08a3c", "#a9d3f2"];
function kt(e, t) {
  const a = lo[e] ?? lo.animal;
  return !t && e.startsWith("season.") && (t = Kf[Number(e.slice(7))]), Wf(a, t ?? Vf[e] ?? "currentColor");
}
function Xf(e) {
  return lo[e] ?? lo.animal;
}
function ya(e) {
  return e in lo ? kt(e, "currentColor") : kt(["deer", "boar", "wolf", "aurochs"].includes(e) ? "animal" : "villager", "currentColor");
}
const Fa = (e) => e.replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]), ko = (e) => j.find((t) => t.key === e), Yf = j.filter((e) => e.pop > 0 && e.cls !== "villager").map((e) => e.key), Jf = (e) => j.filter((t) => t.cls === e && (t.pop > 0 || t.key === "barbarian" || t.key === "gaul")).map((t) => t.key);
function ec(e) {
  const t = ko(e);
  if (!t) return [];
  const a = [];
  for (const s of t.bonus ?? [])
    if (s.vs === "animal") a.push({ k: "animais", dmg: s.dmg });
    else for (const o of Jf(s.vs)) a.push({ k: o, dmg: s.dmg });
  return t.siege && a.push({ k: "construcoes" }), a;
}
function ac(e) {
  const t = ko(e);
  if (!t) return [];
  const a = [];
  for (const s of j) if (s.pop > 0)
    for (const o of s.bonus ?? []) o.vs === t.cls && a.push({ k: s.key, dmg: o.dmg });
  return t.siege && a.push({ k: "todos" }), a;
}
function Zf(e) {
  const t = ko(e)?.cls;
  return t === "ranged" ? "vs.far" : t === "scout" ? "vs.scout" : t === "cavalry" ? "vs.fast" : t === "infantry" ? "vs.foot" : null;
}
function sc(e) {
  const t = ko(e);
  if (!t || t.cls === "animal") return null;
  const a = t.muro ?? 100;
  return t.proj ? "vs.muroCima" : a >= 150 ? "vs.muroForte" : a <= 50 ? "vs.muroFraco" : null;
}
const tr = ["spearman", "horseman", "slinger", "swordsman"], C0 = [tr, tr, tr, ["hoplite", "eques", "slinger"], ["triarius", "eques", "velite", "hastatus"], ["auxiliar", "ala", "sagitario", "legionario"]], Qf = (e) => C0[Math.min(e, C0.length - 1)], S0 = (e) => g(e === "animais" ? "vs.animals" : e === "construcoes" ? "vs.buildings" : e === "todos" ? "vs.anyone" : `unit.${e}`), tm = (e) => e === "animais" ? kt("animal", "currentColor") : e === "construcoes" ? kt("house", "currentColor") : e === "todos" ? kt("army", "currentColor") : ya(e), vi = (e) => e.length ? e.map((t) => `<span class="vs-i" title="${Fa(S0(t.k))}">${tm(t.k)}<span>${Fa(S0(t.k))}</span></span>`).join("") : '<span class="vs-i vs-nada">—</span>';
function E0(e) {
  const t = ec(e), a = ac(e), s = sc(e);
  return !t.length && !a.length && !s ? "" : `<div class="vs">${t.length ? `<div class="vs-l vs-win"><b>${g("vs.win")}</b>${vi(t)}</div>` : ""}${a.length ? `<div class="vs-l vs-lose"><b>${g("vs.lose")}</b>${vi(a)}</div>` : ""}${s ? `<div class="vs-l vs-muro"><b>${g("vs.muros")}</b><span class="vs-mt">${Fa(g(s))}</span></div>` : ""}</div>`;
}
function em(e) {
  const t = Qf(e), a = [...t, t[0]].map((o, i) => (i ? `<span class="vs-seta">${g("vs.beats")} ›</span>` : "") + `<span class="vs-c">${ya(o)}<b>${Fa(g(`unit.${o}`))}</b></span>`).join(""), s = [...Yf, "barbarian", "gaul"].map((o) => {
    const i = ko(o), r = i.pop > 0 && i.era > e, n = Zf(o), l = sc(o), d = o === "barbarian" || o === "gaul" ? g("vs.enemy") : r ? g("vs.from", { era: g(`era.${i.era}.in`) }) : "";
    return `<li class="vs-row${r ? " futura" : ""}"><div class="vs-who">${ya(o)}<b>${Fa(g(`unit.${o}`))}</b>${d ? `<small>${Fa(d)}</small>` : ""}${n ? `<em>${Fa(g(n))}</em>` : ""}${l ? `<em class="vs-muro">${Fa(g(l))}</em>` : ""}</div><div class="vs-l vs-win"><b>${g("vs.win")}</b>${vi(ec(o))}</div><div class="vs-l vs-lose"><b>${g("vs.lose")}</b>${vi(ac(o))}</div></li>`;
  }).join("");
  return `<p class="vs-intro">${g("vs.intro")}</p><div class="vs-ciclo" aria-label="${g("vs.cycle")}">${a}</div><ul class="vs-tab">${s}</ul>`;
}
const oc = "origines_dicas";
let ic = !1;
function am() {
  if (ic) return !0;
  try {
    return localStorage.getItem(oc) === "1";
  } catch {
    return !0;
  }
}
function sm() {
  ic = !0;
  try {
    localStorage.setItem(oc, "1");
  } catch {
  }
}
const so = [
  { ic: "center", k: "tribo" },
  { ic: "villager", k: "ordens", dev: !0 },
  { ic: "house", k: "gente", dev: !0 },
  { ic: "food", k: "inverno" },
  { ic: "vs", k: "defesa" }
], om = (e, t) => {
  const a = so[e];
  return g(`dica.${a.k}${a.dev ? t ? ".touch" : ".mouse" : ""}`);
};
function im(e, t) {
  const a = so[e], s = so.length, o = e === s - 1, i = g("dica.de", { n: e + 1, total: s });
  return `<div class="card panel dica-card" role="dialog" aria-modal="true" aria-labelledby="dica-titulo">
    <div class="dica-top"><span class="dica-ic">${kt(a.ic)}</span>
      <span class="dica-pontos" role="img" aria-label="${i}" title="${i}">${so.map((r, n) => `<i${n <= e ? ' class="on"' : ""}></i>`).join("")}</span></div>
    <h2 id="dica-titulo">${g(`dica.${a.k}.t`)}</h2>
    <p>${om(e, t)}</p>
    <div class="dica-btns">${o ? "<span></span>" : `<button id="btn-dica-pular" class="link">${g("dica.pular")}</button>`}
      <button id="${o ? "btn-dica-jogar" : "btn-dica-proxima"}" class="primary">${g(o ? "dica.jogar" : "dica.proxima")}</button></div>
  </div>`;
}
const Oi = (e) => e === "logistica" ? "combate" : "logistica", rm = (e) => e === "logistica" ? 1 : e === "combate" ? 2 : 0, nm = (e) => e === 1 ? "logistica" : e === 2 ? "combate" : null, an = (e) => {
  const t = j.find((a) => a.key === e);
  return !!t && t.pop > 0 && t.cls !== "villager";
}, lm = (e) => {
  const t = j[e];
  return !!t && t.pop > 0 && t.cls !== "villager";
}, Cr = (e) => {
  const t = dt[It[e]];
  if (!t) return !1;
  const a = (t.trains ?? []).flat();
  return a.length > 0 && a.every(an) && !(t.research ?? []).length;
};
function Ds(e, t, a) {
  return t ? e.isBuilding(a) ? t === "logistica" : e.isUnit(a) ? lm(e.kind[a]) ? t === "combate" : t === "logistica" : !1 : !0;
}
const cm = /* @__PURE__ */ new Set(["gather", "work", "food", "build", "wall", "road", "ageup", "rally", "research", "trade"]);
function rc(e, t, a) {
  if (!t) return a;
  switch (a.type) {
    case "ia":
      return null;
    // não é ordem de quem joga
    case "train":
      return t === "logistica" || an(a.key) ? a : null;
    // treinar tropas: os dois
    case "cancel":
      return t === "logistica" || e.isBuilding(a.building) && Cr(e.bdef(a.building).key) ? a : null;
    default: {
      if (cm.has(a.type) && t !== "logistica") return null;
      if (!("ids" in a)) return t === "logistica" ? a : null;
      const s = a.ids.filter((o) => Ds(e, t, o));
      return s.length ? { ...a, ids: s } : null;
    }
  }
}
const Ya = [0, 0.2, 0.5, 0.85], P0 = "origines_som", I0 = { music: 1, sfx: 3, amb: 2, muted: !1 };
class dm {
  constructor() {
    v(this, "ctx", null);
    v(this, "opts", { ...I0 });
    v(this, "master");
    v(this, "duckG");
    v(this, "buses", {});
    v(this, "scene", "menu");
    v(this, "paused", !1);
    v(this, "hidden", !1);
    v(this, "onReady", []);
    v(this, "onChange", []);
    v(this, "voices", []);
    v(this, "maxVoices", 16);
    /** uma vez, na carga da página */
    v(this, "installed", !1);
    try {
      const t = JSON.parse(localStorage.getItem(P0) ?? "null");
      t && typeof t == "object" && (this.opts = { ...I0, ...t });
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
      const s = this.ctx, o = s.createDynamicsCompressor();
      o.threshold.value = -12, o.knee.value = 8, o.ratio.value = 10, o.attack.value = 4e-3, o.release.value = 0.25, o.connect(s.destination), this.master = s.createGain(), this.master.connect(o), this.duckG = s.createGain(), this.duckG.connect(this.master);
      for (const i of ["music", "amb", "sfx", "ui", "alert"]) {
        const r = s.createGain();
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
      localStorage.setItem(P0, JSON.stringify(this.opts));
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
        return this.scene === "menu" ? a.music ? Math.max(Ya[2], Ya[a.music]) : 0 : Ya[a.music];
      case "amb":
        return this.scene === "game" ? Ya[a.amb] * (this.paused ? 0.35 : 1) : 0;
      case "sfx":
        return Ya[a.sfx];
      case "ui":
        return Ya[a.sfx] * 0.8;
      case "alert":
        return a.sfx ? Math.max(0.5, Ya[a.sfx]) : 0;
    }
  }
  apply(t = !1) {
    if (!this.ctx) return;
    const a = this.ctx.currentTime;
    for (const s of Object.keys(this.buses)) {
      const o = this.buses[s].gain;
      o.cancelScheduledValues(a), t ? o.setValueAtTime(this.level(s), a) : o.setTargetAtTime(this.level(s), a, s === "music" ? 0.8 : 0.15);
    }
  }
  /** a música abaixa um pouco quando toca um aviso e volta sozinha */
  duck(t = 0.55, a = 2.2) {
    if (!this.ctx) return;
    const s = this.duckG.gain, o = this.ctx.currentTime;
    s.cancelScheduledValues(o), s.setTargetAtTime(1 - t, o, 0.05), s.setTargetAtTime(1, o + a, 0.6);
  }
  setHidden(t) {
    this.hidden = t, this.ctx && (t ? this.ctx.suspend().catch(() => {
    }) : this.ctx.resume().catch(() => {
    }));
  }
  /** limite de sons ao mesmo tempo: só toca se houver vaga; ocupa a vaga por dur segundos */
  voice(t) {
    const a = this.now;
    return this.voices = this.voices.filter((s) => s > a), this.voices.length >= this.maxVoices ? !1 : (this.voices.push(a + t), !0);
  }
}
const st = new dm(), yi = { 1: { vagas: 2, times: [0, 1] }, 2: { vagas: 4, times: [0, 0, 1, 1] }, 3: { vagas: 3, times: [0, 1, 2] }, 4: { vagas: 4, times: [0, 1, 2, 3] } }, Sr = ["ajuda", "atacar", "cuidado"], hm = (e) => e.map((t, a) => t ? a : -1).filter((t) => t >= 0), q0 = { ajuda: "ajuda", atacar: "vs", cuidado: "cuidado" }, um = ["food", "wood", "stone", "metal", "coins"], fm = ["I", "II", "III", "IV", "V", "VI"], me = (e) => e.replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]), Ci = class Ci {
  constructor(t, a, s, o, i) {
    v(this, "root");
    v(this, "box");
    v(this, "minimap");
    v(this, "$", {});
    v(this, "cardMode", "main");
    v(this, "cardFor", "");
    v(this, "sigTop", "");
    v(this, "sigSel", "");
    v(this, "sigCard", "");
    v(this, "sigMode", "");
    v(this, "idleN", -1);
    v(this, "toasts", []);
    v(this, "btns", []);
    v(this, "progs", []);
    v(this, "mode", "normal");
    v(this, "placeOk", !0);
    v(this, "slow", 0);
    v(this, "hintHidden", !1);
    v(this, "muroN", -1);
    v(this, "muroDesenho", 0);
    // muro desenhado (D35): blocos que dá para construir (-1 = não é muro) e blocos desenhados
    v(this, "give", "food");
    // mercado: o que vai ser dado na troca
    // dica dos ícones: no celular os botões só têm ícone; tocar mostra nome, custo e para que serve, segurar só consulta
    v(this, "tipEl");
    v(this, "tipTimer", 0);
    v(this, "holdTimer", 0);
    v(this, "hoverTimer", 0);
    v(this, "tipHeld", !1);
    v(this, "placeKey", "");
    v(this, "tipUp", (t) => {
      clearTimeout(this.holdTimer), !(t.pointerType === "mouse" || this.tipEl.hidden) && (clearTimeout(this.tipTimer), this.tipTimer = window.setTimeout(() => this.hideTip(), this.tipHeld ? 4e3 : 2500));
    });
    // quem segurou para ler ganha mais tempo
    v(this, "offLang");
    // ── dicas da primeira partida (docs/15) ──
    v(this, "dica", -1);
    v(this, "dicaFim", null);
    // ── jogo com um amigo ──
    v(this, "amigoNome", null);
    v(this, "amigoFaixa", null);
    // ── papéis no jogo com um amigo (D31): o meu papel (null = comando tudo) e quem tem o outro ──
    v(this, "papel", null);
    v(this, "papelQuem", "");
    // ── partida online (M6): as tribos no alto (com o apelido de cada pessoa e os aliados), sinais e marcas ──
    v(this, "tribos", null);
    v(this, "sigTribos", "");
    v(this, "sinalTipo", null);
    v(this, "marcas", []);
    /** onde um ponto do mapa fica na tela: [x, y, visível] (posto pelo main, com a câmera) */
    v(this, "projetor", null);
    // ── taxa dos materiais (D38): quanto entra por minuto de jogo, na média dos últimos 2 minutos ──
    v(this, "amostras", []);
    /** M4: o Coliseu contando para vencer (de qualquer tribo): o tempo que falta, no alto. Muda a cada segundo, sozinho */
    v(this, "sigMar", "");
    // ── D42: dispensar ──
    v(this, "dispensarAte", 0);
    this.world = t, this.me = a, this.act = s, this.touch = o, this.selected = i, this.root = document.getElementById("hud"), this.box = document.createElement("div"), this.box.className = "box", document.body.appendChild(this.box), this.minimap = document.createElement("canvas"), this.minimap.id = "minimapa", this.tipEl = document.createElement("div"), this.tipEl.className = "tip panel", this.tipEl.id = "dica", this.tipEl.setAttribute("role", "tooltip"), this.tipEl.hidden = !0, document.body.appendChild(this.tipEl), this.bindTips(), this.build(), this.offLang = tc(() => this.build()), st.changed(() => {
      const r = document.getElementById("btn-som");
      if (!r) return;
      const n = st.opts.muted;
      r.innerHTML = kt(n ? "mute" : "sound"), r.title = g(n ? "snd.unmute" : "snd.mute"), r.setAttribute("aria-label", r.title), r.setAttribute("aria-pressed", String(n));
    });
  }
  dispose() {
    this.offLang(), this.root.innerHTML = "", this.box.remove(), this.hideTip(), this.tipEl.remove(), removeEventListener("pointerup", this.tipUp), removeEventListener("pointercancel", this.tipUp);
  }
  bindTips() {
    const t = (a) => a.target?.closest?.(Ci.TIP_SEL) ?? null;
    this.root.addEventListener("pointerdown", (a) => {
      if (a.pointerType === "mouse") return;
      clearTimeout(this.holdTimer), this.tipHeld = !1;
      const s = t(a);
      s && (s.classList.contains("cb") && this.showTip(s), this.holdTimer = window.setTimeout(() => {
        this.tipHeld = !0, this.showTip(s);
      }, 550));
    }), this.root.addEventListener("pointerover", (a) => {
      if (a.pointerType !== "mouse") return;
      const s = t(a);
      s?.classList.contains("cb") && (clearTimeout(this.hoverTimer), this.hoverTimer = window.setTimeout(() => this.showTip(s), 250));
    }), this.root.addEventListener("pointerout", (a) => {
      if (a.pointerType !== "mouse") return;
      const s = t(a);
      s && s.contains(a.relatedTarget) || (clearTimeout(this.hoverTimer), this.hideTip());
    }), this.root.addEventListener("click", (a) => {
      this.tipHeld && (this.tipHeld = !1, a.stopPropagation(), a.preventDefault());
    }, !0), this.root.addEventListener("contextmenu", (a) => {
      t(a) && a.preventDefault();
    }), addEventListener("pointerup", this.tipUp), addEventListener("pointercancel", this.tipUp);
  }
  showTip(t) {
    let a = "";
    if (t.classList.contains("cb")) {
      const l = this.btns[Number(t.dataset.i)];
      if (!l) return;
      a = this.tipHtml(l);
    } else {
      const l = t.getAttribute("title") ?? t.getAttribute("aria-label");
      if (!l) return;
      a = `<div class="tip-h"><b>${me(l)}</b></div>`;
    }
    const s = this.tipEl;
    clearTimeout(this.tipTimer), s.innerHTML = a, s.hidden = !1;
    const o = t.getBoundingClientRect(), i = s.offsetWidth, r = s.offsetHeight;
    let n = o.top - r - 8;
    n < 8 && (n = o.bottom + 8), s.style.left = `${Math.round(Math.max(8, Math.min(innerWidth - i - 8, o.left + o.width / 2 - i / 2)))}px`, s.style.top = `${Math.round(n)}px`;
  }
  hideTip() {
    clearTimeout(this.tipTimer), clearTimeout(this.hoverTimer), this.tipEl.hidden = !0;
  }
  tipHtml(t) {
    return `<div class="tip-h"><span class="tip-ic">${ya(t.ic)}</span><b>${me(t.tip?.name ?? t.label)}</b>${t.cost ? this.costHtml(t.cost) : ""}</div>` + (t.tip?.desc ? `<p>${me(t.tip.desc)}</p>` : "") + (t.vs ? E0(t.vs) : "") + (t.why ? `<p class="tip-why">${me(t.why)}</p>` : "");
  }
  costHtml(t) {
    const a = this.world.players[this.me].res;
    return `<span class="cost">${os.filter((s) => t[s]).map((s) => `<span class="c${a[s] < t[s] * 100 ? " no" : ""}">${kt(s)}${t[s]}</span>`).join("")}</span>`;
  }
  /** o botão de construir dá a versão desta era (D35: a paliçada vira muralha de pedra nos Metais; antes disso, a muralha não aparece) */
  trocada(t, a) {
    const s = dt[It[t]];
    return s.next && dt[It[s.next]].era <= a ? !0 : dt.some((o) => o.next === t && o.era <= a && s.era > a);
  }
  bldDesc(t, a) {
    const s = dt[It[t]], o = s.troca ?? is;
    return g(`bld.${t}.d`, { n: this.world.vagas(t, Math.max(a, s.era)), get: o.get, fair: o.fair });
  }
  /** a chave do que está sendo desenhado com o dedo: a estrada (M3) ou o muro desta era (D35) */
  chaveDesenho(t) {
    return this.placeKey && dt[It[this.placeKey]]?.estrada ? this.placeKey : this.world.muroDaEra(t) ?? this.placeKey;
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
          <button id="btn-som" title="${g(st.opts.muted ? "snd.unmute" : "snd.mute")}" aria-label="${g(st.opts.muted ? "snd.unmute" : "snd.mute")}" aria-pressed="${st.opts.muted}">${kt(st.opts.muted ? "mute" : "sound")}</button>
          <button id="btn-quem-vence" title="${g("btn.vs")}" aria-label="${g("btn.vs")}">${kt("vs")}</button>
          <button id="btn-ajuda" title="${g("btn.help")}" aria-label="${g("btn.help")}">${kt("help")}</button>
          <button id="btn-menu" title="${g("btn.menu")}" aria-label="${g("btn.menu")}">${kt("menu")}<span class="btn-label">${g("btn.menu")}</span></button>
        </div>
      </header>
      <div class="middle">
        <p class="amigo-faixa panel" id="amigo-faixa" hidden></p>
        <div class="toasts" id="toasts" aria-live="polite"></div>
        <div class="modebar panel" id="modebar" hidden><span id="modebar-text"></span>
          <button id="btn-confirmar-obra" class="primary" hidden>${kt("check")}<span>${g("cmd.place")}</span></button>
          <button id="btn-desfazer-muro" hidden>${kt("undo")}<span>${g("cmd.undo")}</span></button>
          <button id="btn-cancelar-modo">${kt("cancel")}<span>${g("cmd.cancel")}</span></button></div>
        <p class="hint panel" id="hint"${this.hintHidden ? ' style="opacity:0"' : ""}>${g(t ? "hint.touch" : "hint.mouse")}</p>
      </div>
      <footer class="bottom">
        <section class="sel panel" id="sel" hidden></section>
        <section class="cmd panel" id="cmd" hidden></section>
        <div class="side">
          <div class="quick panel">
            <button id="btn-ocioso" title="${g("btn.idle")}">${kt("idle")}<span class="btn-label">${g("btn.idle")}</span><span class="badge" id="idle-n" hidden></span></button>
            <button id="btn-exercito" title="${g("btn.army")}">${kt("army")}<span class="btn-label">${g("btn.army")}</span></button>
            <button id="btn-aldeia" title="${g("btn.home")}">${kt("home")}<span class="btn-label">${g("btn.home")}</span></button>
            <button id="btn-sinal" title="${g("sinal.btn")}" hidden>${kt("sinal")}<span class="btn-label">${g("sinal.btn")}</span></button>
          </div>
          <div class="sinais panel" id="sinais" hidden>${Sr.map((s) => `<button data-sinal="${s}">${kt(q0[s])}<span>${g(`sinal.${s}`)}</span></button>`).join("")}</div>
          <div class="mini panel" id="mini"></div>
        </div>
      </footer>
      <div class="marcas" id="marcas" aria-live="polite"></div>
      <div class="modal" id="ajuda" data-open="false"><div class="card panel">
        <h2>${g("help.title")}</h2><p class="goal">${g("help.goal")}</p>
        <button id="btn-dicas-rever" class="rever">${kt("help")}<span>${g("dica.rever")}</span></button>
        <ul>${["help.l1", "help.l6", "help.l7", "help.l2", "help.l3", "help.l4", "help.l11", "help.l9", "help.l8", "help.l10", "help.l12", "help.l13", "help.l14", t ? "help.l5.touch" : "help.l5.mouse"].map((s) => `<li>${g(s)}</li>`).join("")}</ul>
        <p class="hint-copy">${g(t ? "hint.touch" : "hint.mouse")}</p>
        <div class="row-btns"><button id="btn-quem-vence-ajuda">${kt("vs")}<span>${g("btn.vs")}</span></button><button id="btn-fechar-ajuda" class="primary">${g("help.close")}</button></div></div></div>
      <div class="modal" id="vantagens" data-open="false"><div class="card panel vs-card">
        <h2>${kt("vs")}${g("btn.vs")}</h2><div id="vantagens-corpo"></div>
        <button id="btn-fechar-vantagens" class="primary">${g("help.close")}</button></div></div>
      <div class="modal dicas" id="dicas" data-open="false"></div>`;
    for (const s of ["era", "res", "cal", "mar-chip", "amigo-chip", "tribos", "sinais", "marcas", "amigo-faixa", "toasts", "modebar", "modebar-text", "btn-confirmar-obra", "btn-desfazer-muro", "hint", "sel", "cmd", "mini", "ajuda", "vantagens", "vantagens-corpo", "dicas", "idle-n"]) this.$[s] = document.getElementById(s);
    this.$.mini.appendChild(this.minimap);
    const a = (s, o) => {
      document.getElementById(s).onclick = o;
    };
    a("btn-ajuda", () => this.$.ajuda.dataset.open = "true"), a("btn-fechar-ajuda", () => this.$.ajuda.dataset.open = "false"), a("btn-quem-vence", () => this.openVs()), a("btn-quem-vence-ajuda", () => {
      this.$.ajuda.dataset.open = "false", this.openVs();
    }), a("btn-fechar-vantagens", () => this.$.vantagens.dataset.open = "false"), a("btn-dicas-rever", () => {
      this.$.ajuda.dataset.open = "false", this.act.dicas?.();
    }), this.$.dicas.onclick = (s) => {
      const o = s.target?.closest?.("button");
      o?.id === "btn-dica-proxima" ? this.proximaDica() : (o?.id === "btn-dica-pular" || o?.id === "btn-dica-jogar") && this.fecharDicas();
    }, a("btn-menu", () => this.act.menu()), a("btn-som", () => st.toggleMute()), a("btn-ocioso", () => this.act.idle()), a("btn-exercito", () => this.act.army()), a("btn-aldeia", () => this.act.home()), a("btn-sinal", () => {
      const s = this.$.sinais;
      s.hidden = !s.hidden;
    }), this.$.sinais.querySelectorAll("[data-sinal]").forEach((s) => s.onclick = () => {
      this.$.sinais.hidden = !0, this.act.sinal?.(s.dataset.sinal);
    }), a("btn-confirmar-obra", () => this.act.placeConfirm()), a("btn-cancelar-modo", () => this.act.cancelMode()), a("btn-desfazer-muro", () => this.act.undoWall()), this.$.ajuda.onclick = (s) => {
      s.target === this.$.ajuda && (this.$.ajuda.dataset.open = "false");
    }, this.$.vantagens.onclick = (s) => {
      s.target === this.$.vantagens && (this.$.vantagens.dataset.open = "false");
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
      t.innerHTML = im(this.dica, this.touch), t.dataset.open = "true", this.touch || t.querySelector("button.primary")?.focus({ preventScroll: !0 });
    }
  }
  proximaDica() {
    this.dica < 0 || (this.dica < so.length - 1 ? (this.dica++, this.desenharDica()) : this.fecharDicas());
  }
  fecharDicas() {
    if (this.dica < 0) return;
    this.dica = -1, this.desenharDica(), sm();
    const t = this.dicaFim;
    this.dicaFim = null, t?.();
  }
  /** no alto da tela: com quem está jogando (null: sozinho) */
  setAmigo(t) {
    this.amigoNome = t;
    const a = this.$["amigo-chip"];
    if (!a) return;
    const s = t && this.papel ? g("amigo.chipPapel", { name: t, papel: g(`papel.${this.papel}`) }) : t ? g("amigo.chip", { name: t }) : "";
    a.hidden = !t, a.innerHTML = t ? `${kt("amigo")}<span>${me(s)}</span>` : "";
  }
  setPapel(t, a) {
    this.papel = t, this.papelQuem = a;
    const s = document.getElementById("btn-ocioso"), o = document.getElementById("btn-exercito");
    s && (s.hidden = t === "combate"), o && (o.hidden = t === "logistica"), this.setAmigo(this.amigoNome), this.sigSel = "", this.refresh();
  }
  /** nomes: o apelido em cada vaga ('' = computador); null = jogo sem partida online */
  setTribos(t) {
    this.tribos = t, this.sigTribos = "";
    const a = this.$.tribos;
    if (!a) return;
    a.hidden = !t, t || (a.innerHTML = "");
    const s = !!t && this.world.players.some((i, r) => this.world.aliado(this.me, r)), o = document.getElementById("btn-sinal");
    o && (o.hidden = !s), s || (this.$.sinais.hidden = !0);
  }
  desenharTribos() {
    const t = this.tribos, a = this.$.tribos;
    if (!t || !a) return;
    const s = this.world, o = s.players.map((i) => `${i.ai ? 1 : 0}${i.defeated ? 1 : 0}`).join("") + Fe();
    o !== this.sigTribos && (this.sigTribos = o, a.innerHTML = s.players.map((i, r) => {
      const n = r === this.me ? g("tribe.you") : t[r] ? i.ai ? g("online.computadorDe", { name: t[r] }) : t[r] : g("sala.computador"), l = s.aliado(this.me, r);
      return `<span class="trib${r === this.me ? " eu" : ""}${l ? " aliado" : ""}${i.defeated ? " fora" : ""}" style="--cor:${i.color}" title="${me(n)}${l ? " · " + g("online.aliado") : ""}"><i></i>${me(n)}${l ? kt("amigo") : ""}</span>`;
    }).join(""));
  }
  /** o modo sinal: qual sinal o próximo toque no mapa põe */
  setSinal(t) {
    this.sinalTipo = t;
  }
  /** a marca de um sinal no mapa (some depois de 6 s) */
  addMarca(t, a, s, o) {
    const i = document.createElement("div");
    i.className = `marca-sinal ${s}`, i.innerHTML = `${kt(q0[s])}<span><b>${me(o)}</b>${g(`sinal.${s}`)}</span>`, this.$.marcas.appendChild(i), this.marcas.push({ x: t, z: a, ate: performance.now() + 6e3, el: i }), this.marcas.length > 6 && this.marcas.shift().el.remove(), this.posicionarMarcas();
  }
  posicionarMarcas() {
    const t = performance.now();
    this.marcas = this.marcas.filter((a) => a.ate > t ? !0 : (a.el.remove(), !1));
    for (const a of this.marcas) {
      const s = this.projetor?.(a.x, a.z);
      s && (a.el.style.transform = `translate(${Math.round(s[0])}px, ${Math.round(s[1])}px)`, a.el.hidden = !s[2]);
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
    this.hideTip(), this.$["vantagens-corpo"].innerHTML = em(this.world.players[this.me].era), this.$.vantagens.dataset.open = "true";
  }
  hideHint() {
    this.hintHidden || (this.hintHidden = !0, this.$.hint.style.opacity = "0");
  }
  /** wall: 1 = escolhendo o começo da muralha, 2 = escolhendo o fim */
  /** muro: blocos que dá para construir (-1 = não é muro) e blocos desenhados */
  setMode(t, a = !0, s = -1, o = "", i = 0) {
    this.mode = t, this.placeOk = a, this.muroN = s, this.muroDesenho = i, this.placeKey = o, t !== "normal" && this.hideTip();
  }
  /** nome da construção na era (o Centro vira Salão do chefe, o campo de treino vira Quartel) */
  bldName(t, a) {
    for (let s = a; s >= 0; s--) {
      const o = `bld.${t}.e${s}`, i = g(o);
      if (i !== o) return i;
    }
    return g(`bld.${t}`);
  }
  resetCard() {
    this.cardMode = "main";
  }
  // ── avisos ──
  toast(t, a, s, o = "") {
    if (this.toasts.some((r) => r.text === t && r.t > 2.5)) return;
    const i = document.createElement("button");
    for (i.className = "toast panel", i.dataset.aviso = o || "info", i.innerHTML = `<span>${me(t)}</span>${a !== void 0 ? `<span class="go">${g("msg.go")}</span>` : ""}`, i.onclick = () => {
      a !== void 0 && s !== void 0 && this.act.jump(a, s), i.remove(), this.toasts = this.toasts.filter((r) => r.el !== i);
    }, this.$.toasts.prepend(i), this.toasts.unshift({ el: i, t: 5, text: t }); this.toasts.length > 3; ) this.toasts.pop().el.remove();
  }
  tribe(t) {
    return this.tribos && t >= 0 && t < this.tribos.length && t !== this.me ? this.tribos[t] || g("sala.computador") : t === this.me ? g("tribe.you") : g(t === Nt ? "tribe.wild" : `tribe.${t === Se ? 6 : t}`);
  }
  onEvents(t) {
    for (const a of t) {
      if (a.t === "age") {
        this.toast(a.player === this.me ? g("msg.ageMe", { era: g(`era.${a.era}.in`) }) : g("msg.ageOther", { p: this.tribe(a.player), era: g(`era.${a.era}.in`) }), void 0, void 0, "era");
        continue;
      }
      if (a.t !== "msg" || a.player !== this.me) continue;
      const [s, o] = a.key.split("."), i = a.x !== void 0 ? a.x / 256 : void 0, r = a.z !== void 0 ? a.z / 256 : void 0;
      if (s === "built") this.toast(g("msg.built", { b: g(`bld.${o}`) }), i, r, "built");
      else if (s === "defeated") {
        const n = Number(o), l = this.tribos?.[n];
        this.toast(n === this.me ? g("msg.youDefeated") : l ? g("msg.defeatedDe", { p: l }) : g("msg.defeated", { p: this.tribos ? g(`tribe.${n}`) : this.tribe(n) }), void 0, void 0, "defeated");
      } else if (s === "maravilha" || s === "maravilhaCaiu") {
        const n = Number(o), l = n === this.me;
        this.toast(g(`msg.${s}${l ? ".meu" : ""}`, { p: this.tribe(n) }), i, r, s);
      } else if (s === "maravilhaFalta") {
        const [, n, l] = a.key.split("."), c = Number(n) === this.me;
        this.toast(g(`msg.maravilhaFalta${c ? ".meu" : ""}`, { p: this.tribe(Number(n)), n: l }), i, r, s);
      } else if (s === "tech") this.toast(g("msg.tech", { tech: g(`tech.${o}`) }), i, r, "tech");
      else if (s === "dispensadas") this.toast(g(o === "1" ? "msg.dispensada" : "msg.dispensadas", { n: o }), void 0, void 0, s);
      else if (s === "muroFalta" || s === "estradaFalta") this.toast(g(`msg.${s}`, { res: g(`res.${o}`).toLowerCase() }), i, r, s);
      else if (s === "censo") {
        const [, n, l] = a.key.split(".");
        this.toast(g("msg.censo", { n: Ut(Number(n)), m: Ut(Number(l)) }), void 0, void 0, "censo");
      } else if (s === "festa") {
        const n = cr[Number(o)];
        n && this.toast(g("msg.festa", { nome: g(`festa.${n.key}`), ef: g(`festa.ef.${n.ef}`) }), void 0, void 0, "festa");
      } else this.toast(g(`msg.${s}`, { n: this.world.players[this.me].era <= 1 ? 1 : 2 }), s === "underAttack" || s === "raidSoon" || s === "centerLost" || s === "centerDanger" || s === "campLoot" || s === "fuga" || s === "muroInimigo" ? i : void 0, r, s);
    }
  }
  // ── atualização ──
  update(t, a = !1) {
    for (const s of this.toasts) (s.t -= t) <= 0 && s.el.remove();
    this.toasts = this.toasts.filter((s) => s.t > 0);
    for (const s of this.progs) s.el.style.width = `${Math.round(Math.max(0, Math.min(1, s.f())) * 100)}%`;
    this.marcas.length && this.posicionarMarcas(), this.slow -= t, !(!a && this.slow > 0) && (this.slow = 0.15, this.renderTop(), this.renderMar(), this.renderMode(), this.renderSel(), this.renderCard(), this.renderIdle(), this.desenharTribos());
  }
  /** por minuto: comida (o que entra menos o que a tribo come), madeira, pedra e metal; null nos primeiros 10 s */
  taxas() {
    const t = this.world, a = t.obtido[this.me] ?? [0, 0, 0, 0, 0], s = t.comido[this.me] ?? 0, o = this.amostras[this.amostras.length - 1];
    o && (t.tick < o.t || a.some((d, h) => d < (o.o[h] ?? 0))) && (this.amostras = []);
    const i = this.amostras[this.amostras.length - 1];
    if (!i || t.tick - i.t >= li)
      for (this.amostras.push({ t: t.tick, o: a.slice(), c: s }); this.amostras.length > 2 && t.tick - this.amostras[1].t >= 2 * ee; ) this.amostras.shift();
    const r = this.amostras[0], n = this.amostras[this.amostras.length - 1], l = n.t - r.t;
    if (l < 10 * li) return null;
    const c = l / ee;
    return [0, 1, 2, 3, 4].map((d) => Math.round(((n.o[d] ?? 0) - (r.o[d] ?? 0) - (d === 0 ? n.c - r.c : 0)) / 100 / c));
  }
  renderTop() {
    const t = this.world, a = t.players[this.me], s = a.era, o = s >= se ? ["food", "wood", "stone", "metal", "coins"] : s >= 2 ? ["food", "wood", "stone", "metal"] : ["food", "wood", "stone"], i = t.pop(this.me), r = t.popCap(this.me), n = this.taxas(), l = t.festaDe(this.me) ? cr[t.month] : null, c = o.map((u) => Math.floor(a.res[u] / 100)).join(",") + `|${n?.join(",")}|${i}|${r}|${s}|${a.aging > 0}|${t.season}|${t.year}|${l?.key}|${Fe()}`;
    if (c === this.sigTop) return;
    this.sigTop = c;
    const d = (u) => {
      if (!n) return "";
      const m = n[u];
      return `<small class="taxa${m < 0 ? " neg" : m === 0 ? " zero" : ""}">${m > 0 ? "+" : m < 0 ? "−" : ""}${Ut(Math.abs(m))}${g("taxa.min")}</small>`;
    }, h = (u, m) => n ? g(m === 0 ? "taxa.tip.food" : "taxa.tip", { res: g(`res.${u}`), n: Ut(a.res[u] / 100), v: `${n[m] > 0 ? "+" : n[m] < 0 ? "−" : ""}${Ut(Math.abs(n[m]))}` }) : g(`res.${u}`);
    this.$.res.innerHTML = o.map((u, m) => `<div class="r" title="${me(h(u, m))}">${kt(u)}<span class="q"><span>${Ut(a.res[u] / 100)}</span>${d(m)}</span></div>`).join("") + `<div class="r${i >= r ? " full" : ""}" title="${g("pop.tip", { n: i, cap: r, max: this.world.limiteEra(s) })}">${kt("pop")}<span>${i}/${r}</span></div>`, this.$.era.innerHTML = `<span class="num">${fm[s]}</span><span class="name">${g(`era.${s}`)}</span>${a.aging > 0 ? '<span class="era-prog"><i data-p="aging"></i></span>' : ""}`, this.$.era.title = g(`era.${s}`);
    const f = l ? `<span class="festa">${kt("festa", "#e9c46a")}<span>${me(g(`festa.${l.key}`))}</span></span>` : "";
    this.$.cal.innerHTML = `${kt(`season.${t.season}`)}<span class="name">${g(`season.${t.season}`)}</span><span class="yr">${g("cal.year", { y: t.year })}</span>${f}<span class="cal-prog"><i data-p="season"></i></span>`, this.$.cal.title = `${g(`season.${t.season}`)} · ${g("cal.year", { y: t.year })}` + (l ? ` · ${g("cal.festa")}: ${g(`festa.${l.key}`)} (${g(`festa.${l.key}.d`)}). ${g(`festa.ef.${l.ef}`)}` : ""), this.$.cal.dataset.festa = l ? l.key : "", this.$.cal.dataset.season = String(t.season), this.bindProgs();
  }
  renderMar() {
    const t = this.world, a = this.$["mar-chip"];
    if (!a) return;
    const s = t.marAte.map((l, c) => ({ p: c, falta: l ? l - t.tick : 0 })).filter((l) => l.falta > 0).sort((l, c) => l.falta - c.falta)[0], o = s ? Math.ceil(s.falta / 10) : -1, i = s ? `${s.p}|${o}|${Fe()}` : "";
    if (i === this.sigMar || (this.sigMar = i, a.hidden = !s, !s)) return;
    const r = `${Math.floor(o / 60)}:${String(o % 60).padStart(2, "0")}`, n = s.p === this.me || t.aliado(s.p, this.me);
    a.innerHTML = `${kt("coliseu", n ? "#e9c46a" : "#ef7b63")}<span class="name">${me(g("mar.chip", { p: this.tribe(s.p) }))}</span><b>${r}</b>`, a.title = g(n ? "mar.chip.meu" : "mar.chip.outro", { p: this.tribe(s.p), t: r }), a.setAttribute("aria-label", a.title), a.classList.toggle("meu", n);
  }
  renderMode() {
    const t = this.world.players[this.me].era, a = this.mode === "place" && this.muroN >= 0, s = a && this.world.canAfford(this.me, dt[It[this.chaveDesenho(t)]].cost), o = `${this.mode}|${this.placeOk}|${this.muroN}|${this.muroDesenho}|${s}|${this.placeKey}|${t}|${Fe()}`;
    if (o === this.sigMode) return;
    this.sigMode = o;
    const i = this.$.modebar;
    i.hidden = this.mode === "normal", this.root.dataset.mode = this.mode, i.classList.toggle("muro", a), this.$["btn-confirmar-obra"].hidden = !(this.mode === "place" && (this.touch || a)), this.$["btn-confirmar-obra"].setAttribute("aria-disabled", String(!this.placeOk)), this.$["btn-desfazer-muro"].hidden = !a, this.$["btn-desfazer-muro"].setAttribute("aria-disabled", String(!this.muroDesenho));
    const r = this.touch ? "touch" : "mouse";
    let n = this.mode === "place" ? this.placeOk ? g(`place.${r}`) : g("place.bad") : this.mode === "rally" ? g("rally.hint") : this.mode === "sinal" && this.sinalTipo ? g("sinal.toque", { sinal: g(`sinal.${this.sinalTipo}`) }) : "", l = this.mode === "place" && this.placeKey ? this.bldName(this.placeKey, t) : "";
    if (a) {
      const c = this.chaveDesenho(t), [d, h] = Object.entries(dt[It[c]].cost)[0], f = !!dt[It[c]].estrada;
      l = this.bldName(c, t), this.world.canAfford(this.me, dt[It[c]].cost) ? n = this.muroDesenho ? g("muro.blocos", { n: this.muroN, v: this.muroN * h, res: g(`res.${d}`).toLowerCase() }) + (this.muroN < this.muroDesenho ? " · " + g("muro.vermelhos") : "") : g(`place.${f ? "estrada" : "muro"}.${r}`) : n = g("muro.falta", { v: h, res: g(`res.${d}`).toLowerCase() }), this.muroDesenho && !this.touch && (n += " · " + g("place.muro.mouse2"));
    }
    this.$["modebar-text"].innerHTML = (l ? `<b class="mb-name">${me(l)}</b> · ` : "") + me(n) + (a && this.touch ? `<small class="mb-dica">${me(g("place.muro.dica"))}</small>` : "");
  }
  renderIdle() {
    const t = this.world;
    let a = 0;
    for (let s = 0; s < t.top; s++) t.isUnit(s) && t.owner[s] === this.me && t.kind[s] === pt.villager && t.task[s] === 0 && t.state[s] !== ge && a++;
    a !== this.idleN && (this.idleN = a, this.$["idle-n"].hidden = a === 0, this.$["idle-n"].textContent = String(a));
  }
  /** o que a pessoa está fazendo agora */
  doing(t) {
    const a = this.world, s = a.task[t], o = a.tgt[t];
    return s === ie ? a.phase[t] === yo ? g("do.return", { n: Math.floor(a.carry[t] / 100), res: g(`res.${um[a.carryRes[t]]}`).toLowerCase() }) : o < 0 ? g("do.move") : a.tgtTile[t] ? g(a.map.tree[o] ? "do.wood" : a.resKind[o] === Ee ? "do.berry" : a.resKind[o] === na ? "do.stone" : a.resKind[o] === qe ? "do.silver" : "do.metal") : g(a.kind[o] === St ? "do.meat" : "do.farm") : s === le ? o >= 0 && a.aPagar[o] && a.isBuilding(o) && !a.canAfford(a.owner[o], a.bdef(o).cost) ? g("do.waitRes", { res: g(`res.${Object.keys(a.bdef(o).cost)[0]}`).toLowerCase() }) : g("do.build") : g(s === Yt ? o >= 0 && a.owner[o] === Nt ? "do.hunt" : "do.fight" : s === Hs ? "do.amove" : s === ps ? "do.flee" : a.state[t] === ge ? "do.move" : a.foodMode[t] ? "do.forage" : "do.idle");
  }
  renderSel() {
    const t = this.world, a = [...this.selected].filter((r) => t.alive[r]);
    if (!a.length) {
      this.sigSel !== "none" && (this.sigSel = "none", this.$.sel.hidden = !0);
      return;
    }
    let s, o;
    if (a.length === 1) {
      const r = a[0], n = t.kind[r], l = t.owner[r], c = l === this.me;
      if (n >= bt) {
        const d = dt[n - bt], h = t.players[l]?.era ?? 0, f = t.done[r] === 1, u = t.queue[r], m = d.key === "farm" && f ? this.farmer(r) : null;
        if (s = `b${r}|${t.hp[r]}|${f}|${u.join(",")}|${m}|${Fe()}|${this.papel}`, s === this.sigSel) return;
        const b = c ? f ? "" : g("info.building") : this.tribe(l), y = this.bldDesc(d.key, h);
        o = this.head(ya(d.key), this.bldName(d.key, h), b, c) + this.hp(t.hp[r], d.hp) + (!f && c ? `<div class="prog"><i data-p="build:${r}"></i></div>` : "") + `<div class="sel-desc">${y}</div>` + (m !== null ? `<div class="sel-line">${g("info.farmer", { who: g(m ? "info.yes" : "info.no") })}</div>` : "") + (c ? this.quemComanda(r, d.key) : "") + (u.length ? `<div class="queue" aria-label="${g("info.queue")}">${u.map((k, M) => {
          const x = k >= Be ? Aa[k - Be].key : j[k].key;
          return `<span class="qi" title="${g(k >= Be ? `tech.${x}` : `unit.${x}`)}">${ya(x)}${M === 0 ? `<i class="qp" data-p="queue:${r}"></i>` : ""}</span>`;
        }).join("")}</div>` : "");
      } else if (n === St) {
        const d = Math.floor(t.work[r] / 100);
        if (s = `c${r}|${d}|${Fe()}`, s === this.sigSel) return;
        o = this.head(kt("carcass", "currentColor"), g("unit.carcass"), g(`unit.${j[t.sub[r]]?.key ?? "deer"}`), !1) + `<div class="sel-desc">${g("unit.carcass.d", { food: d })}</div>`;
      } else {
        const d = j[n], h = c ? this.doing(r) : this.tribe(l), f = c ? this.quemComanda(r) : "";
        if (s = `u${r}|${t.hp[r]}|${h}|${Fe()}|${this.papel}`, s === this.sigSel) return;
        o = this.head(ya(d.key), g(`unit.${d.key}`), h, c) + this.hp(t.hp[r], d.hp) + `<div class="sel-desc">${g(`unit.${d.key}.d`, { food: d.animal?.food ?? 0 })}</div>` + f + E0(d.key);
      }
    } else {
      const r = /* @__PURE__ */ new Map();
      for (const l of a) r.set(t.kind[l], (r.get(t.kind[l]) || 0) + 1);
      const n = [...r.entries()].sort((l, c) => l[0] - c[0]);
      if (s = "m" + n.map(([l, c]) => `${l}:${c}`).join(",") + Fe(), s === this.sigSel) return;
      o = this.head(kt("pop", "currentColor"), g("sel.many", { n: a.length }), "", !0) + `<div class="sel-icons">${n.map(([l, c]) => `<button data-selecionar="${j[l]?.key ?? l}" title="${g(`unit.${j[l]?.key}`)}">${ya(j[l]?.key ?? "")}<span>${c}</span></button>`).join("")}</div>`;
    }
    this.sigSel = s, this.$.sel.hidden = !1, this.$.sel.innerHTML = o, this.$.sel.querySelectorAll("[data-selecionar]").forEach((r) => r.onclick = () => this.act.keepKind(pt[r.dataset.selecionar]));
    const i = this.$.sel.querySelector("#btn-limpar-selecao");
    i && (i.onclick = () => this.act.clear()), this.bindProgs();
  }
  head(t, a, s, o) {
    return `<div class="sel-head"><span class="sel-ic">${t}</span><div class="sel-name"><div class="sel-title">${me(a)}</div>${s ? `<div class="sel-sub">${me(s)}</div>` : ""}</div><button id="btn-limpar-selecao" class="x" title="${g("sel.clear")}" aria-label="${g("sel.clear")}">${kt("close")}</button></div>`;
  }
  /** com papel (D31): no que é do outro papel, quem comanda; no campo de treino, o Líder de Combate só treina tropas */
  quemComanda(t, a = "") {
    const s = this.papel;
    if (!s || Ds(this.world, s, t)) return "";
    const o = g(`papel.${Oi(s)}`), i = me(this.papelQuem || "?"), r = a && Cr(a) ? g("papel.soTreinar", { name: i, papel: o }) : g("papel.quem", { name: i, papel: o });
    return `<div class="sel-line papel-quem">${kt("amigo")}<span>${r}</span></div>`;
  }
  hp(t, a) {
    const s = Math.max(0, Math.min(1, t / a));
    return `<div class="hp" title="${g("info.hp")} ${Math.max(0, t)}/${a}"><i style="width:${Math.round(s * 100)}%" class="${s > 0.6 ? "ok" : s > 0.3 ? "mid" : "low"}"></i></div>`;
  }
  farmer(t) {
    const a = this.world;
    for (let s = 0; s < a.top; s++) if (a.isUnit(s) && a.task[s] === ie && a.tgt[s] === t && !a.tgtTile[s]) return !0;
    return !1;
  }
  /** dispensar as unidades escolhidas (o botão ou a tecla Delete): o primeiro aperto pergunta ("Confirmar"), o segundo, em
   *  até 3 s, dispensa. Assim ninguém manda embora uma tropa sem querer */
  dispensar() {
    const t = this.world;
    [...this.selected].filter((s) => t.alive[s] && t.isUnit(s) && t.owner[s] === this.me && Ds(t, this.papel, s)).length && (this.dispensarAte > performance.now() ? (this.dispensarAte = 0, this.act.disband()) : this.dispensarAte = performance.now() + 3e3, this.refresh());
  }
  // ── cartão de comandos ──
  missing(t) {
    const a = this.world.players[this.me].res;
    return os.find((s) => a[s] < (t[s] ?? 0) * 100);
  }
  whyCost(t) {
    const a = this.missing(t);
    return a ? g("why.cost", { res: g(`res.${a}`).toLowerCase() }) : void 0;
  }
  buttons() {
    const t = this.world, a = this.me, s = t.players[a], o = [...this.selected].filter((k) => t.alive[k]), i = o.filter((k) => t.isUnit(k) && t.owner[k] === a && Ds(t, this.papel, k)), r = i.filter((k) => t.kind[k] === pt.villager), n = this.papel === "combate", l = [];
    if (i.length) {
      if (this.cardMode === "build" && r.length) {
        l.push({ id: "btn-voltar-comandos", ic: "back", label: g("cmd.back"), act: () => {
          this.cardMode = "main", this.refresh();
        } });
        for (const x of dt) if (x.buildable && x.era <= s.era + 1 && !this.trocada(x.key, s.era)) {
          const z = x.era > s.era ? g("why.era", { era: g(`era.${x.era}.in`) }) : this.whyCost(x.cost), A = this.bldName(x.key, s.era);
          l.push({ data: ["construir", x.key], ic: x.key, label: A, tip: { name: A, desc: this.bldDesc(x.key, s.era) }, cost: x.cost, why: z, act: () => this.act.startPlace(x.key) });
        }
        return l;
      }
      if (r.length && l.push({ id: "btn-construir", ic: "build", label: g("cmd.build"), act: () => {
        this.cardMode = "build", this.refresh();
      } }), r.length) {
        const x = r.every((z) => t.foodMode[z] > 0);
        l.push({ id: "btn-buscar-comida", ic: "food", label: g("cmd.food"), tip: { name: g("cmd.food"), desc: g(x ? "cmd.food.off" : "cmd.food.d") }, pressed: x, act: () => this.act.food(!x) });
      }
      const k = i.filter((x) => j[t.kind[x]].testudo);
      if (k.length && this.act.testudo) {
        const x = k.every((z) => t.testudo[z]);
        l.push({ id: "btn-testudo", ic: "testudo", label: g("cmd.testudo"), tip: { name: g("cmd.testudo"), desc: g(x ? "cmd.testudo.off" : "cmd.testudo.d") }, pressed: x, act: () => this.act.testudo?.(!x) });
      }
      l.push({ id: "btn-parar", ic: "stop", label: g("cmd.stop"), act: () => this.act.stop() });
      const M = this.dispensarAte > performance.now();
      return l.push({ id: "btn-dispensar", ic: "dispensar", label: g(M ? "cmd.disband.ok" : "cmd.disband"), tip: { name: g("cmd.disband"), desc: g("cmd.disband.d") }, perigo: M, act: () => this.dispensar() }), l;
    }
    if (o.length !== 1 || !t.isBuilding(o[0]) || t.owner[o[0]] !== a) return l;
    const c = o[0], d = t.bdef(c), h = t.done[c] === 1, f = s.era;
    if (!h) return l;
    const u = Ur(d, f), m = t.pop(a), b = t.popCap(a);
    let y = 0;
    for (let k = 0; k < t.top; k++) if (t.isBuilding(k) && t.owner[k] === a)
      for (const M of t.queue[k]) M < Be && (y += j[M].pop);
    for (const k of u) {
      if (n && !an(k)) continue;
      const M = j[pt[k]], x = t.queue[c], z = x.length >= 5 ? g("why.queue") : M.max && t.quantos(a, pt[k]) >= M.max ? g("why.max", { n: M.max }) : this.whyCost(M.cost) ?? (m + y + M.pop > b ? g(b >= this.world.limiteEra(f) ? "why.popEra" : "why.pop") : void 0);
      l.push({ data: ["treinar", k], ic: k, label: g(`unit.${k}`), tip: { name: g(`unit.${k}`), desc: g(`unit.${k}.d`) }, vs: k, cost: M.cost, why: z, badge: x.filter((A) => A === pt[k]).length, act: () => this.act.train(c, k) });
    }
    for (const k of n ? [] : d.research ?? []) {
      const M = ci[k], x = Aa[M], z = t.queue[c];
      if (t.hasTech(a, k)) continue;
      const A = t.techQueued(a, M) ? g("why.techQueued") : x.needs && !t.hasTech(a, x.needs) ? g("why.needs", { tech: g(`tech.${x.needs}`) }) : z.length >= 5 ? g("why.queue") : this.whyCost(x.cost);
      l.push({ data: ["pesquisar", k], ic: k, label: `${g(`tech.${k}`)}: ${g(`tech.${k}.d`)}`, tip: { name: g(`tech.${k}`), desc: g(`tech.${k}.d`) }, cost: x.cost, why: A, act: () => this.act.research(c, k) });
    }
    if (d.market && !n) {
      const k = t.troca(c, a), M = t.feiraDe(a), x = ms.filter((z) => z !== "coins" || f >= se);
      x.includes(this.give) || (this.give = x[0]);
      for (const z of x) l.push({ data: ["dar", z], ic: z, label: g("trade.give", { res: g(`res.${z}`).toLowerCase() }), short: g("trade.giveShort"), pressed: this.give === z, act: () => {
        this.give = z;
      } });
      for (const z of x) if (z !== this.give) {
        const A = s.res[this.give] < is.give * 100 ? g("why.trade", { res: g(`res.${this.give}`).toLowerCase() }) : void 0;
        l.push({ data: ["receber", z], ic: z, label: (M ? g("trade.fair") + " " : "") + g("trade.get", { n: k, res: g(`res.${z}`).toLowerCase() }), short: `+${k}`, cost: { [this.give]: is.give }, why: A, act: () => this.act.trade(c, this.give, z) });
      }
    }
    if (t.queue[c].length && (!n || Cr(d.key)) && l.push({ id: "btn-cancelar-fila", ic: "cancel", label: g("cmd.cancelQueue"), act: () => this.act.cancelQueue(c) }), d.key === "center" && !n) {
      if (s.aging > 0) l.push({ id: "btn-avancar-era", ic: "ageup", label: g("cmd.aging", { era: g(`era.${f + 1}.to`) }), why: g("why.ageBusy"), prog: () => 1 - s.aging / (ta[f].time * 10), act: () => {
      } });
      else if (f < Hr) {
        const k = t.eraBuildingTypes(a), M = ta[f], x = f + 1 === se, z = x ? g("cmd.fundar") : g("cmd.ageup", { era: g(`era.${f + 1}.to`) });
        l.push({ id: "btn-avancar-era", ic: "ageup", label: z, tip: { name: z, desc: x ? `${g("cmd.fundar.d")} ${g("help.l4")}` : g("help.l4") }, cost: M.cost, why: k < 2 ? g("why.age", { n: k }) : this.whyCost(M.cost), act: () => this.act.ageUp(c) });
      }
    }
    return u.length && !n && l.push({ id: "btn-ponto-reuniao", ic: "rally", label: g("cmd.rally"), tip: { name: g("cmd.rally"), desc: g("rally.hint") }, pressed: this.mode === "rally", act: () => this.act.rally(c) }), l;
  }
  refresh() {
    this.sigCard = "", this.slow = 0;
  }
  renderCard() {
    const t = [...this.selected].filter((r) => this.world.alive[r]), a = t.slice(0, 4).join(",");
    a !== this.cardFor && (this.cardFor = a, this.cardMode = "main", this.dispensarAte = 0);
    const s = this.buttons(), o = s.map((r) => `${r.id ?? r.data?.join("=")}|${r.label}|${r.why ?? ""}|${r.badge ?? ""}|${r.pressed ?? ""}|${r.perigo ?? ""}`).join(";") + Fe();
    if (o === this.sigCard) {
      this.btns = s;
      return;
    }
    this.sigCard = o, this.btns = s;
    const i = this.$.cmd;
    i.hidden = s.length === 0, i.innerHTML = s.map((r, n) => {
      const l = r.id ? `id="${r.id}"` : `data-${r.data[0]}="${r.data[1]}"`, c = r.cost ? this.costHtml(r.cost) : "";
      return `<button ${l} data-i="${n}" class="cb${r.why ? " off" : ""}${r.perigo ? " perigo" : ""}" aria-disabled="${!!r.why}" aria-pressed="${!!r.pressed}" aria-label="${me(r.label + (r.why ? " — " + r.why : ""))}"><span class="cb-ic">${ya(r.ic)}${r.badge ? `<span class="badge">${r.badge}</span>` : ""}</span><span class="cb-l">${me(r.label)}</span>${r.short ? `<span class="cb-s">${me(r.short)}</span>` : ""}${c}${r.prog ? '<span class="cb-p"><i data-p="btn"></i></span>' : ""}</button>`;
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
    this.progs = [], this.root.querySelectorAll("[data-p]").forEach((s) => {
      const [o, i] = (s.dataset.p ?? "").split(":"), r = Number(i);
      let n = null;
      o === "aging" || o === "btn" ? n = () => a.aging > 0 ? 1 - a.aging / (ta[Math.min(a.era, ta.length - 1)].time * 10) : 0 : o === "season" ? n = () => t.tick % 1800 / 1800 : o === "build" ? n = () => t.alive[r] ? t.work[r] / (t.bdef(r).time * 100) : 0 : o === "queue" && (n = () => {
        if (!t.alive[r] || !t.queue[r].length) return 0;
        const l = t.queue[r][0];
        return t.work[r] / ((l >= Be ? Aa[l - Be].time : j[l].time) * 10);
      }), n && this.progs.push({ el: s, f: n });
    });
  }
};
// ── dica dos ícones ──
v(Ci, "TIP_SEL", ".cb, .qi, .sel-icons button, .sel .vs-i, .r, .era-chip, .cal, .tools button, .quick button");
let Er = Ci;
class mm {
  constructor(t, a, s, o) {
    v(this, "ctx");
    v(this, "base");
    v(this, "img");
    v(this, "t", 1);
    /** partida online (M6): o sinal de um aliado, um círculo piscando por 6 s */
    v(this, "marcas", []);
    v(this, "metalOn", !1);
    v(this, "prataOn", !1);
    this.world = a, this.me = s, this.cam = o;
    const i = a.size;
    t.width = t.height = i, this.ctx = t.getContext("2d"), this.base = this.ctx.createImageData(i, i), this.img = this.ctx.createImageData(i, i);
    const r = a.map, n = this.base.data;
    for (let d = 0; d < i; d++) for (let h = 0; h < i; h++) {
      const f = d * i + h, u = r.terrain[f], m = r.heights[Math.round(d / r.hstep) * r.hn + Math.round(h / r.hstep)];
      let b = [104, 150, 72];
      if (u === wa) b = [46, 104, 128];
      else if (u === ja) b = [86, 150, 160];
      else if (u === di) b = [205, 186, 140];
      else if (u === Da || u === ha && m > Ei - 0.3) b = [140, 135, 125];
      else {
        const y = Math.max(0, Math.min(1, (m - 1) / 12));
        b = [104 + y * 30, 150 - y * 10, 72 + y * 20];
      }
      r.tree[f] && (b = [52, 92, 50]), n.set([b[0], b[1], b[2], 255], f * 4);
    }
    for (const d of r.res) {
      const h = d.kind === Ee ? [200, 60, 70] : d.kind === na ? [215, 210, 200] : d.kind === Le ? [90, 190, 160] : [255, 255, 255];
      d.kind === Le || d.kind === qe || !a.resKind[d.z * i + d.x] || this.base.data.set([h[0], h[1], h[2], 255], (d.z * i + d.x) * 4);
    }
    let l = !1;
    const c = (d) => {
      const h = t.getBoundingClientRect();
      this.cam.tx = (d.clientX - h.left) / h.width * i, this.cam.tz = (d.clientY - h.top) / h.height * i;
    };
    t.addEventListener("pointerdown", (d) => {
      l = !0, t.setPointerCapture(d.pointerId), c(d), d.stopPropagation();
    }), t.addEventListener("pointermove", (d) => {
      l && c(d);
    }), t.addEventListener("pointerup", () => {
      l = !1;
    }), t.addEventListener("pointercancel", () => {
      l = !1;
    });
  }
  marcar(t, a, s) {
    this.marcas.push({ x: t, z: a, cor: s, ate: performance.now() + 6e3 }), this.marcas.length > 6 && this.marcas.shift(), this.t = 1;
  }
  /** árvore cortada ou pedra acabada: vira chão no minimapa */
  clearTile(t) {
    this.base.data.set([112, 148, 76, 255], t * 4), this.t = 1;
  }
  update(t, a, s, o) {
    if ((this.t += t) < 0.25) return;
    if (this.t = 0, !this.metalOn && this.world.players[this.me].era >= 2) {
      this.metalOn = !0;
      const u = this.world.size;
      for (const m of this.world.map.res) m.kind === Le && this.world.resKind[m.z * u + m.x] === Le && this.base.data.set([90, 190, 160, 255], (m.z * u + m.x) * 4);
    }
    if (!this.prataOn && this.world.players[this.me].era >= se) {
      this.prataOn = !0;
      const u = this.world.size;
      for (const m of this.world.map.res) m.kind === qe && this.world.resKind[m.z * u + m.x] === qe && this.base.data.set([196, 212, 240, 255], (m.z * u + m.x) * 4);
    }
    const i = this.world.size, r = this.base.data, n = this.img.data, l = this.world.vis[this.me], c = this.world.explored[this.me];
    for (let u = 0; u < i * i; u++) {
      const m = !a || l[u] ? 1 : c[u] ? 0.5 : 0.08, b = u * 4;
      n[b] = r[b] * m, n[b + 1] = r[b + 1] * m, n[b + 2] = r[b + 2] * m, n[b + 3] = 255;
    }
    this.ctx.putImageData(this.img, 0, 0);
    const d = this.world;
    for (let u = 0; u < d.top; u++) {
      if (!d.alive[u]) continue;
      const m = d.x[u] / 256, b = d.z[u] / 256, y = d.owner[u] === this.me;
      if (a && !y && !l[Math.floor(b) * i + Math.floor(m)] || d.kind[u] === St) continue;
      const k = d.kind[u] >= bt, M = d.owner[u], x = k ? d.bdef(u).size === 1 ? 2 : 7 : M === Nt ? 2 : 3;
      this.ctx.fillStyle = M === Nt ? "#e8d9b0" : M === Se ? "#2f3b27" : d.players[M]?.color ?? "#fff", this.ctx.fillRect(m - x / 2, b - x / 2, x, x), k && x > 2 && (this.ctx.strokeStyle = "#fff", this.ctx.lineWidth = 1, this.ctx.strokeRect(m - x / 2, b - x / 2, x, x));
    }
    const h = performance.now();
    this.marcas = this.marcas.filter((u) => u.ate > h);
    for (const u of this.marcas) {
      const m = 5 + Math.floor(h / 250) % 2 * 2;
      this.ctx.strokeStyle = u.cor, this.ctx.lineWidth = 2.5, this.ctx.beginPath(), this.ctx.arc(u.x, u.z, m, 0, Math.PI * 2), this.ctx.stroke(), this.ctx.strokeStyle = "#fff", this.ctx.lineWidth = 1, this.ctx.beginPath(), this.ctx.arc(u.x, u.z, m + 2, 0, Math.PI * 2), this.ctx.stroke();
    }
    const f = [[0, 0], [s, 0], [s, o], [0, o]].map(([u, m]) => this.cam.ground(u, m, s, o));
    f.every((u) => u) && (this.ctx.strokeStyle = "rgba(255,255,255,0.9)", this.ctx.lineWidth = 1.5, this.ctx.beginPath(), f.forEach((u, m) => m ? this.ctx.lineTo(u.x, u.z) : this.ctx.moveTo(u.x, u.z)), this.ctx.closePath(), this.ctx.stroke());
  }
}
class pm {
  constructor(t, a, s, o, i, r) {
    v(this, "selected", /* @__PURE__ */ new Set());
    /** papel no jogo com um amigo (D31): só seleciona em grupo e só manda no que é do papel; null = tudo */
    v(this, "papel", null);
    v(this, "pointers", /* @__PURE__ */ new Map());
    v(this, "gesture", "none");
    v(this, "longTimer", 0);
    v(this, "lastTap", { t: 0, x: 0, y: 0 });
    v(this, "keys", /* @__PURE__ */ new Set());
    v(this, "v", new Ft());
    v(this, "v2", new Ft());
    v(this, "right", new Ft());
    v(this, "ac", new AbortController());
    this.canvas = t, this.world = a, this.me = s, this.cam = o, this.box = i, this.hooks = r;
    const n = { signal: this.ac.signal };
    t.addEventListener("pointerdown", (l) => this.down(l), n), t.addEventListener("pointermove", (l) => this.move(l), n), t.addEventListener("pointerup", (l) => this.up(l), n), t.addEventListener("pointercancel", (l) => this.cancel(l), n), t.addEventListener("contextmenu", (l) => l.preventDefault(), n), t.addEventListener("wheel", (l) => {
      l.preventDefault(), this.cam.tdist *= Math.exp(l.deltaY * 12e-4), this.hooks.onInteract();
    }, { passive: !1, signal: this.ac.signal }), addEventListener("keydown", (l) => this.key(l), n), addEventListener("keyup", (l) => this.keys.delete(l.key.toLowerCase()), n), addEventListener("blur", () => this.keys.clear(), n);
  }
  manda(t) {
    return Ds(this.world, this.papel, t);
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
    const s = t.clientX - a.x, o = t.clientY - a.y, i = Math.hypot(t.clientX - a.sx, t.clientY - a.sy);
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
      const r = [...this.pointers.entries()].find(([h]) => h !== t.pointerId)[1], n = Math.hypot(a.x - r.x, a.y - r.y), l = Math.hypot(t.clientX - r.x, t.clientY - r.y);
      l > 10 && n > 10 && (this.cam.tdist *= n / l);
      const c = Math.atan2(a.y - r.y, a.x - r.x), d = Math.atan2(t.clientY - r.y, t.clientX - r.x);
      this.cam.tyaw += Math.atan2(Math.sin(d - c), Math.cos(d - c)), this.cam.pan(s * 0.5, o * 0.5, this.H);
    } else if (this.gesture === "rotate")
      this.cam.tyaw -= s * 6e-3;
    else if (a.type === "mouse")
      if (a.button === 0 && this.hooks.mode() === "place") {
        const r = this.cam.ground(t.clientX, t.clientY, this.W, this.H);
        r && this.hooks.onPlaceAt(r.x, r.z);
      } else a.button === 0 && (this.gesture === "box" || i > 6) && (this.gesture = "box", this.drawBox(a, t));
    else
      this.gesture === "none" && this.hooks.mode() === "normal" && i > 10 && performance.now() - a.t >= 380 && Math.hypot(a.x - a.sx, a.y - a.sy) < 10 && (this.gesture = "box"), this.gesture === "box" ? this.drawBox(a, t) : (this.gesture === "pan" || i > 10) && (this.gesture = "pan", clearTimeout(this.longTimer), this.cam.pan(s, o, this.H));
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
    const s = t.clientX, o = t.clientY, i = this.hooks.mode(), r = performance.now(), n = r - this.lastTap.t < 320 && Math.hypot(s - this.lastTap.x, o - this.lastTap.y) < 30;
    if (this.lastTap = { t: r, x: s, y: o }, a.type === "mouse") {
      if (a.button === 2) {
        if (i === "place") {
          this.hooks.onCancel();
          return;
        }
        const f = this.cam.ground(s, o, this.W, this.H);
        if (!f) return;
        if (i === "rally" || i === "sinal" || this.singleOwnBuilding() >= 0) {
          this.hooks.onRally(f.x, f.z);
          return;
        }
        this.ownUnitsSelected() && this.hooks.onCommand(this.target(s, o, f));
      } else if (a.button === 0) {
        if (i === "place") {
          const f = this.cam.ground(s, o, this.W, this.H);
          if (this.hooks.drawing()) {
            f && this.hooks.onDraw("tap", f.x, f.z);
            return;
          }
          f && this.hooks.onPlaceAt(f.x, f.z), this.hooks.onPlaceConfirm(t.shiftKey);
          return;
        }
        if (i === "rally" || i === "sinal") {
          const f = this.cam.ground(s, o, this.W, this.H);
          f && this.hooks.onRally(f.x, f.z);
          return;
        }
        this.clickSelect(s, o, t.shiftKey, n);
      }
      return;
    }
    const l = this.cam.ground(s, o, this.W, this.H);
    if (i === "place") {
      l && (this.hooks.drawing() ? this.hooks.onDraw("tap", l.x, l.z) : this.hooks.onPlaceAt(l.x, l.z));
      return;
    }
    if (i === "rally" || i === "sinal") {
      l && this.hooks.onRally(l.x, l.z);
      return;
    }
    const c = this.target(s, o, l), d = this.world, h = this.ownUnitsSelected();
    if (c.kind === "unit" && d.owner[c.e] === this.me && d.kind[c.e] !== St && this.manda(c.e)) {
      this.clickSelect(s, o, !1, n);
      return;
    }
    if (c.kind === "building" && d.owner[c.e] === this.me) {
      const f = !d.done[c.e] || dt[d.kind[c.e] - bt].walk;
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
  cancel(t) {
    this.pointers.delete(t.pointerId), clearTimeout(this.longTimer), this.hideBox(), this.gesture === "draw" && this.endDraw(), this.gesture = "none";
  }
  /** fim de um traço do muro (o que foi desenhado fica) */
  endDraw(t, a) {
    this.gesture = "none";
    const s = t !== void 0 && a !== void 0 ? this.cam.ground(t, a, this.W, this.H) : null;
    this.hooks.onDraw("end", s?.x ?? -1, s?.z ?? -1);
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
  seen(t, a, s = !1) {
    if (!this.hooks.fogOn()) return !0;
    const o = this.world.size, i = Math.floor(t), r = Math.floor(a);
    return i < 0 || r < 0 || i >= o || r >= o ? !1 : (s ? this.world.explored : this.world.vis)[this.me][r * o + i] === 1;
  }
  /** pessoa, animal ou caça mais perto do ponto da tela */
  pickUnit(t, a, s) {
    const o = this.world, i = this.lastTouch ? 34 : 24;
    let r = -1, n = i * i;
    for (let l = 0; l < o.top; l++) {
      if (!o.alive[l] || o.kind[l] >= bt) continue;
      const c = o.owner[l] === this.me;
      if (s && !c) continue;
      const d = o.x[l] / 256, h = o.z[l] / 256;
      if (!c && !this.seen(d, h) || (this.cam.toScreen(d, Et(o.map, d, h) + (o.kind[l] === St ? 0.2 : 0.6), h, this.W, this.H, this.v), !this.v.z)) continue;
      const f = (this.v.x - t) ** 2 + (this.v.y - a) ** 2;
      f < n && (n = f, r = l);
    }
    return [r, Math.sqrt(n)];
  }
  get lastTouch() {
    for (const t of this.pointers.values()) return t.type !== "mouse";
    return matchMedia("(pointer: coarse)").matches;
  }
  /** construção sob o ponto da tela (pelo tamanho dela na tela) */
  pickBuilding(t, a) {
    const s = this.world;
    let o = -1, i = 1;
    this.right.set(1, 0, 0).applyQuaternion(this.cam.cam.quaternion);
    for (let r = 0; r < s.top; r++) {
      if (!s.isBuilding(r)) continue;
      const n = s.x[r] / 256, l = s.z[r] / 256;
      if (s.owner[r] !== this.me && !this.seen(n, l, !0)) continue;
      const c = dt[s.kind[r] - bt].size, d = Et(s.map, n, l) + (c >= 3 ? 0.7 : 0.5);
      if (this.cam.toScreen(n, d, l, this.W, this.H, this.v), !this.v.z) continue;
      this.cam.toScreen(n + this.right.x * c * 0.55, d, l + this.right.z * c * 0.55, this.W, this.H, this.v2);
      const h = Math.max(18, Math.hypot(this.v2.x - this.v.x, this.v2.y - this.v.y)), f = Math.hypot(this.v.x - t, this.v.y - a) / h;
      f < i && (i = f, o = r);
    }
    return [o, i];
  }
  /** árvore, arbusto ou pedra perto do ponto (a copa de uma árvore cobre o chão atrás dela) */
  pickTile(t, a, s) {
    const o = this.world, i = o.size, r = Math.floor(s.x), n = Math.floor(s.z), l = this.lastTouch ? 36 : 28;
    let c = -1, d = l * l;
    for (let h = -3; h <= 2; h++) for (let f = -3; f <= 3; f++) {
      const u = r + f, m = n + h;
      if (u < 0 || m < 0 || u >= i || m >= i) continue;
      const b = m * i + u, y = o.map.tree[b] > 0;
      if (!(!(y || o.resKind[b]) || o.resAmt[b] <= 0 || !o.explored[this.me][b]) && !(o.resKind[b] === 3 && o.players[this.me].era < 2))
        for (const k of y ? [0.6, 1.5, 2.4] : [0.3]) {
          if (this.cam.toScreen(u + 0.5, Et(o.map, u + 0.5, m + 0.5) + k, m + 0.5, this.W, this.H, this.v), !this.v.z) continue;
          const M = (this.v.x - t) ** 2 + (this.v.y - a) ** 2;
          M < d && (d = M, c = b);
        }
    }
    return c;
  }
  /** o que está sob o ponto da tela */
  target(t, a, s = this.cam.ground(t, a, this.W, this.H)) {
    const o = this.world, i = s?.x ?? 0, r = s?.z ?? 0, [n, l] = this.pickUnit(t, a, !1), [c, d] = this.pickBuilding(t, a);
    if (n >= 0 && (c < 0 || l < 14 || d > 0.75)) return { kind: "unit", e: n, k: -1, x: o.x[n] / 256, z: o.z[n] / 256 };
    if (c >= 0) return { kind: "building", e: c, k: -1, x: o.x[c] / 256, z: o.z[c] / 256 };
    if (s) {
      const h = this.pickTile(t, a, s);
      if (h >= 0) return { kind: "tile", e: -1, k: h, x: h % o.size + 0.5, z: Math.floor(h / o.size) + 0.5 };
    }
    return { kind: "ground", e: -1, k: -1, x: i, z: r };
  }
  clickSelect(t, a, s, o) {
    const i = this.world, r = this.target(t, a, null), n = r.kind === "unit" ? r.e : -1;
    if (s && !this.ownUnitsSelected() && this.selected.clear(), n >= 0 && i.owner[n] === this.me && i.kind[n] !== St && this.manda(n)) {
      if (s || this.selected.clear(), o) {
        const l = i.kind[n];
        for (let c = 0; c < i.top; c++) if (i.isUnit(c) && i.owner[c] === this.me && i.kind[c] === l && this.manda(c)) {
          const d = i.x[c] / 256, h = i.z[c] / 256;
          this.cam.toScreen(d, Et(i.map, d, h), h, this.W, this.H, this.v), this.v.z && this.v.x >= 0 && this.v.y >= 0 && this.v.x <= this.W && this.v.y <= this.H && this.selected.add(c);
        }
      } else s && this.selected.has(n) ? this.selected.delete(n) : this.selected.add(n);
      this.hooks.onSelect();
      return;
    }
    if (r.kind === "unit" || r.kind === "building") {
      this.only(r.e);
      return;
    }
    !s && this.selected.size && (this.selected.clear(), this.hooks.onSelect());
  }
  selectBox(t, a, s, o, i) {
    const r = this.world, n = Math.min(t, s), l = Math.max(t, s), c = Math.min(a, o), d = Math.max(a, o);
    (!i || !this.ownUnitsSelected()) && this.selected.clear();
    for (let h = 0; h < r.top; h++) {
      if (!r.isUnit(h) || r.owner[h] !== this.me || !this.manda(h)) continue;
      const f = r.x[h] / 256, u = r.z[h] / 256;
      this.cam.toScreen(f, Et(r.map, f, u) + 0.5, u, this.W, this.H, this.v), this.v.z && this.v.x >= n && this.v.x <= l && this.v.y >= c && this.v.y <= d && this.selected.add(h);
    }
    this.hooks.onSelect();
  }
  drawBox(t, a) {
    const s = this.box;
    if (s.style.display = "block", !t || !a) {
      const o = [...this.pointers.values()][0];
      if (!o) return;
      s.style.left = o.sx + "px", s.style.top = o.sy + "px", s.style.width = s.style.height = "2px";
      return;
    }
    s.style.left = Math.min(t.sx, a.clientX) + "px", s.style.top = Math.min(t.sy, a.clientY) + "px", s.style.width = Math.abs(a.clientX - t.sx) + "px", s.style.height = Math.abs(a.clientY - t.sy) + "px";
  }
  hideBox() {
    this.box.style.display = "none";
  }
  /** teclado: WASD/setas movem, Q/E giram, +/- zoom */
  update(t) {
    const a = this.keys;
    let s = 0, o = 0;
    const i = 900 * t;
    (a.has("a") || a.has("arrowleft")) && (s += i), (a.has("d") || a.has("arrowright")) && (s -= i), (a.has("w") || a.has("arrowup")) && (o += i), (a.has("s") || a.has("arrowdown")) && (o -= i), (s || o) && (this.cam.pan(s, o, this.H), this.hooks.onInteract()), a.has("q") && (this.cam.tyaw += t * 1.6), a.has("e") && (this.cam.tyaw -= t * 1.6), (a.has("+") || a.has("=")) && (this.cam.tdist *= 1 - t * 1.2), a.has("-") && (this.cam.tdist *= 1 + t * 1.2);
  }
}
const co = (() => {
  const e = "4e0111b";
  return /^[0-9a-f]{7}$/.test(e) ? parseInt(e, 16) : 0;
})(), nc = new URLSearchParams(location.search), lc = nc.get("online") || `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/online/origines`, cc = lc.replace(/^ws/, "http"), gm = !location.pathname.startsWith("/jogar/") && !nc.get("online"), da = /^[A-HJ-NP-Z2-9]{4}$/, R0 = (e) => e.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, "").slice(0, 4);
let bm = null;
function vm() {
  return gm ? Promise.resolve(!1) : bm ?? (bm = fetch(cc + "/saude", { cache: "no-store" }).then((e) => e.ok ? e.json() : null).then((e) => !!e?.ok && !!e?.banco).catch(() => !1));
}
class ho {
  // já entrou na sala alguma vez
  constructor(t, a) {
    v(this, "codigo", "");
    v(this, "parceiro", "");
    v(this, "ws", null);
    v(this, "fechado", !1);
    v(this, "caiuEm", 0);
    v(this, "conectou", !1);
    this.papel = t, this.on = a;
  }
  /** o anfitrião abre a sala: pede um código ao servidor e entra nela */
  static async convidar(t) {
    const a = await fetch(cc + "/nova", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: "{}" });
    if (!a.ok) throw new Error(a.status === 401 ? "conta" : "rede");
    const { codigo: s } = await a.json();
    if (!da.test(s)) throw new Error("rede");
    const o = new ho("anfitriao", t);
    return o.codigo = s, o.abrir(), o;
  }
  /** o amigo entra com o código */
  static entrar(t, a) {
    const s = new ho("convidado", a);
    return s.codigo = t, s.abrir(), s;
  }
  abrir() {
    let t;
    try {
      t = new WebSocket(`${lc}/sala/${this.codigo}?modo=${this.papel === "anfitriao" ? "criar" : "entrar"}`);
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
    const s = typeof a.nome == "string" ? a.nome : "";
    switch (a.t) {
      case "ok": {
        const o = this.caiuEm > 0;
        this.caiuEm = 0, this.conectou = !0, this.papel === "convidado" ? (this.parceiro = s, this.on(o ? { t: "reconectou", sozinho: !1 } : { t: "oi", nome: s })) : this.on(o ? { t: "reconectou", sozinho: a.amigo === "" } : { t: "codigo", codigo: this.codigo });
        break;
      }
      case "entrou":
        this.parceiro = s, this.on({ t: "entrou", nome: s });
        break;
      case "saiu":
        this.on({ t: "saiu", nome: s });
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
    this.enviar(`{"t":"s","v":${co},"d":${t}}`);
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
const Mo = [
  { key: "vitoria", icone: "coroa", niveis: [1, 2, 3], valor: (e, t) => t.resultado !== "victory" ? 0 : t.contraGente ? 3 : t.dificuldade + 1 },
  { key: "eras", icone: "ageup", niveis: [2, 4, 5], valor: (e) => e.era },
  // M4: o ouro é o Império
  { key: "maravilha", icone: "coliseu", niveis: [1, 2, 3], valor: (e) => e.c[Q.maravilha] ?? 0 },
  // M4: o Coliseu (pronto, 5 minutos de pé, a vitória)
  { key: "guerreiro", icone: "warrior", niveis: [15, 50, 120], valor: (e) => e.c[Q.derrotou] + e.c[Q.barbaros] },
  { key: "derrubador", icone: "ram", niveis: [3, 10, 25], valor: (e) => e.c[Q.derrB] },
  { key: "general", icone: "army", niveis: [15, 30, 50], valor: (e) => e.c[Q.maxTropa] },
  { key: "defensor", icone: "ajuda", niveis: [5, 15, 35], valor: (e) => e.c[Q.barbaros] },
  { key: "construtor", icone: "build", niveis: [15, 30, 50], valor: (e) => e.c[Q.constr] },
  { key: "muralha", icone: "wall", niveis: [20, 60, 150], valor: (e) => e.c[Q.muros] },
  { key: "celeiro", icone: "food", niveis: [5e3, 15e3, 3e4], valor: (e) => e.juntado },
  { key: "cacador", icone: "hunter", niveis: [5, 12, 25], valor: (e) => e.c[Q.caca] },
  { key: "inverno", icone: "season.3", niveis: [2, 4, 7], valor: (e) => e.c[Q.invernos] },
  { key: "explorador", icone: "bussola", niveis: [20, 40, 65], valor: (e) => e.descoberto },
  { key: "inventor", icone: "wheel", niveis: [1, 2, 3], valor: (e) => e.pesquisas },
  { key: "resistente", icone: "center", niveis: [20, 45, 90], valor: (e, t) => t.resultado === "defeat" ? t.minutos : 0 },
  // partidas terminadas neste aparelho (a da primeira partida garante uma medalha; o valor vem da coleção, em premiar)
  { key: "aventureiro", icone: "medalha", niveis: [1, 5, 15], valor: () => 0 }
], dc = (e, t) => t >= e.niveis[2] ? 3 : t >= e.niveis[1] ? 2 : t >= e.niveis[0] ? 1 : 0;
function ym(e) {
  const t = e.tribos[e.me];
  if (!t) return [];
  const a = [];
  for (const s of Mo) {
    const o = s.valor(t, e), i = dc(s, o);
    i && a.push({ key: s.key, nivel: i, valor: o, nova: !1 });
  }
  return a;
}
const hc = "origines_medalhas", xm = () => ({ v: 1, m: {}, r: {}, jogos: 0, vit: [0, 0, 0] }), Xs = (e, t = 1e9) => Number.isInteger(e) && e >= 0 && e <= t;
function uc() {
  const e = xm();
  try {
    const t = JSON.parse(localStorage.getItem(hc) ?? "null");
    if (!t || t.v !== 1) return e;
    for (const a of Mo) {
      const s = t.m?.[a.key];
      Array.isArray(s) && Xs(s[0], 3) && Xs(s[1]) && (e.m[a.key] = [s[0], s[1]]);
    }
    for (const a of sn) Xs(t.r?.[a]) && (e.r[a] = t.r[a]);
    Xs(t.jogos) && (e.jogos = t.jogos), Array.isArray(t.vit) && t.vit.length === 3 && t.vit.every((a) => Xs(a)) && (e.vit = [t.vit[0], t.vit[1], t.vit[2]]);
  } catch {
  }
  return e;
}
function km(e) {
  try {
    return localStorage.setItem(hc, JSON.stringify(e)), !0;
  } catch {
    return !1;
  }
}
const sn = ["derrotou", "juntou", "exercito", "construiu", "era"];
function Mm(e, t) {
  return e === "derrotou" ? t.c[Q.derrotou] + t.c[Q.barbaros] : e === "juntou" ? t.juntado : e === "exercito" ? t.c[Q.maxTropa] : e === "construiu" ? t.c[Q.constr] : t.era;
}
function zm(e) {
  const t = uc(), a = ym(e), s = e.tribos[e.me], o = [];
  for (const n of a) {
    const l = t.m[n.key] ?? [0, 0];
    n.nova = n.nivel > l[0], t.m[n.key] = [Math.max(l[0], n.nivel), l[1] + 1];
  }
  if (s) for (const n of sn) {
    const l = Mm(n, s), c = t.r[n] ?? 0;
    l > c && (t.jogos > 0 && c > 0 && o.push(n), t.r[n] = l);
  }
  t.jogos++;
  const i = Mo.find((n) => n.key === "aventureiro"), r = dc(i, t.jogos);
  if (r) {
    const n = t.m.aventureiro ?? [0, 0];
    a.push({ key: "aventureiro", nivel: r, valor: t.jogos, nova: r > n[0] }), t.m.aventureiro = [Math.max(n[0], r), n[1] + 1];
  }
  return e.resultado === "victory" && t.vit[e.contraGente ? 2 : Math.min(2, Math.max(0, e.dificuldade))]++, { ganhas: a, recordes: o, guardou: km(t), colecao: t };
}
const Am = ["#2c3530", "#c07a3e", "#c9d1d8", "#e8b84a"], $m = ["#46524b", "#8a5226", "#8e979f", "#a8801f"];
function on(e, t) {
  const a = Am[t], s = $m[t];
  return `<svg class="med-svg" viewBox="0 0 48 58" aria-hidden="true"><path d="M15 30L9 55l7.5-4.5L21 57l4-23z" fill="${s}"/><path d="M33 30l6 25-7.5-4.5L27 57l-4-23z" fill="${s}"/><circle cx="24" cy="22" r="19.5" fill="${a}" stroke="${s}" stroke-width="3"/><g transform="translate(12 10)" fill="none" stroke="${t ? "#1d1a12" : "#7d8a83"}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${Xf(e)}</g></svg>`;
}
const Bi = ["#c0392b", "#2e6fd8", "#c89008", "#8e52c4"], Tm = ["circulo", "quadrado", "triangulo", "losango"];
function Cm(e, t, a, s, o) {
  const i = e.est, r = e.players.map((l, c) => {
    const d = i.c[c].slice(), h = l.defeated || d[Q.fim] >= 0, f = h ? d[Q.fim] >= 0 ? d[Q.fim] : e.tick : -1, u = i.tipos[c];
    let m = -1, b = 0;
    u.forEach((C, S) => {
      C > b && j[S] && j[S].cls !== "villager" && (b = C, m = S);
    });
    let y = 0;
    const k = e.explored[c];
    for (let C = 0; C < k.length; C++) k[C] && y++;
    const M = i.s[c][0].map((C, S) => i.t0 + S * i.dt), x = hs.map((C, S) => i.s[c][S].slice()), z = h ? f : e.tick, A = h ? [0, 0, ur(i, c), 0] : Kr(e, c);
    if (M.length && M[M.length - 1] >= z) {
      M.pop();
      for (const C of x) C.pop();
    }
    M.push(z), x.forEach((C, S) => C.push(A[S]));
    let T = 0;
    return Aa.forEach((C, S) => {
      l.tech & 1 << S && T++;
    }), {
      p: c,
      nome: a[c] ?? "",
      eu: c === t,
      aliado: e.aliado(c, t),
      era: l.era,
      perdeu: h,
      fim: f,
      por: d[Q.por],
      c: d,
      eras: i.era[c].slice(),
      juntado: ur(i, c),
      descoberto: Math.round(y * 100 / Math.max(1, k.length)),
      pesquisas: T,
      favorita: m,
      favN: b,
      ts: M,
      v: x
    };
  }), n = !!o && e.players.some((l, c) => c !== t && !e.aliado(c, t) && !l.ai);
  return { resultado: s, online: o, tick: e.tick, minutos: Math.floor(e.tick / 600), dificuldade: e.difficulty, beta: e.beta, me: t, t0: i.t0, contraGente: n, tribos: r };
}
const fc = ["resumo", "comparar", "grafico"], Te = (e) => e.replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]), Pa = (e) => Math.floor(e / ee), O0 = "#18201c";
function ti(e, t) {
  if (t.eu) return g("estat.voce");
  if (e.online && t.nome && t.nome !== g(`tribe.${t.p}`)) return t.nome.length > 11 ? t.nome.slice(0, 10) + "…" : t.nome;
  const a = g(`cor.${t.p}`);
  return a.charAt(0).toUpperCase() + a.slice(1);
}
const Di = (e) => e.eu ? g("tribe.you") : e.nome, mc = (e) => g(`titulo.${e.tribos[e.me]?.era ?? 0}`);
function Sm(e, t, a) {
  return e === "vitoria" ? a.contraGente ? g("med.vitoria.gente") : g("med.vitoria.d", { dif: g(`diff.${Math.min(2, Math.max(0, a.dificuldade))}`) }) : e === "eras" ? g(`med.eras.d.${t}`) : e === "maravilha" ? g(`med.maravilha.d${t}`) : Ss(`med.${e}.d`, t);
}
const Ss = (e, t, a = {}) => g(t === 1 && g(`${e}1`) !== `${e}1` ? `${e}1` : e, { n: Ut(t), ...a }), pc = (e) => Mo.find((t) => t.key === e)?.icone ?? "medalha";
function Em(e) {
  if (!e.ganhas.length) return "";
  const t = e.ganhas.filter((s) => s.nova).length, a = e.ganhas.slice(0, 8);
  return `<div class="meds-curtas" aria-label="${Te(g(e.ganhas.length === 1 ? "fim.medalha1" : "fim.medalhas", { n: e.ganhas.length }))}">` + a.map((s, o) => `<span class="med-mini n${s.nivel}" style="--i:${o}" title="${Te(g(`med.${s.key}`))}">${on(pc(s.key), s.nivel)}</span>`).join("") + (e.ganhas.length > a.length ? `<span class="med-mais">+${e.ganhas.length - a.length}</span>` : "") + `</div><p class="muted small">${g(e.ganhas.length === 1 ? "fim.medalha1" : "fim.medalhas", { n: e.ganhas.length })}${t ? ` · <b class="nova">${g(t === 1 ? "fim.nova1" : "fim.novas", { n: t })}</b>` : ""}</p>`;
}
function Pm(e, t, a, s, o = !1) {
  const i = e.tribos[e.me], r = [mc(e), g("pause.time", { m: e.minutos }), e.online ? g("online.jogar") : g(`diff.${e.dificuldade}`)].join(" · "), n = fc.map((c) => `<button data-aba="${c}" role="tab" aria-selected="${a.aba === c}">${g(`estat.aba.${c}`)}</button>`).join(""), l = a.aba === "resumo" ? Im(e, t) : a.aba === "comparar" ? Rm(e) : Dm(e, a);
  return `<div class="screen end estat ${e.resultado}"><div class="card panel estat-card">
    <div class="estat-cab"><div class="estat-top"><h2>${Te(s)}</h2><p class="muted">${Te(r)}</p></div>
    <div class="seg abas" role="tablist" aria-label="${g("estat.t")}">${n}</div></div>
    <div class="estat-corpo aba-${a.aba}" id="estat-corpo">${e.t0 > 0 ? `<p class="muted small parcial">${g("estat.parcial", { m: Pa(e.t0) })}</p>` : ""}${i ? l : ""}</div>
    <div class="estat-pe">${o ? `<button id="btn-sair-partida" class="big">${g("online.sair")}</button><button id="btn-olhar-partida" class="big primary">${g("online.olhar")}</button>` : `<button id="btn-fim-menu" class="big primary">${g("end.menu")}</button><button id="btn-continuar-olhando" class="big">${g("end.watch")}</button>`}</div>
  </div></div>`;
}
function Im(e, t) {
  const a = e.tribos[e.me], s = a.c, o = new Set(t.recordes), i = t.ganhas.length ? `<div class="meds">${t.ganhas.map((f, u) => `<div class="med n${f.nivel}${f.nova ? " nova" : ""}" style="--i:${u}">${on(pc(f.key), f.nivel)}<div><b>${g(`med.${f.key}`)}</b><small>${Te(Sm(f.key, f.valor, e))}</small>${f.nova ? `<em>${g("estat.nova")}</em>` : ""}</div></div>`).join("")}</div>` : `<p class="muted">${g("estat.semMedalha")}</p>`, r = (f, u, m, b = "", y) => `<div class="tile">${kt(f)}<div><span class="tile-l">${u}</span><span class="tile-v">${m}</span>${b ? `<span class="tile-d">${b}</span>` : ""}${y && o.has(y) ? `<em class="rec">${g("estat.recorde")}</em>` : ""}</div></div>`, n = ["food", "wood", "stone", "metal", "coins"].map((f, u) => ({ k: f, n: Math.floor(s[Q.comida + u] / 100) })).filter((f) => f.n > 0).map((f) => `<span class="res-mini">${kt(f.k)}${Ut(f.n)}</span>`).join(""), l = a.favorita >= 0 ? `${g(`unit.${j[a.favorita].key}`)} ×${a.favN}` : "-", c = a.perdeu ? `<p class="estat-res">${Te(g("estat.perdeuEm", { m: Pa(a.fim) }))}${a.por >= 0 ? " · " + Te(g("estat.perdeuPor", { p: qm(e, a.por) })) : ""}</p>` : "", d = [
    r("army", g("estat.tropas"), Ut(s[Q.tropas])),
    r("warrior", g("estat.derrotou"), Ut(s[Q.derrotou] + s[Q.barbaros]), s[Q.barbaros] ? Ss("estat.derrotou.d", s[Q.barbaros]) : "", "derrotou"),
    r("cancel", g("estat.perdidas"), Ut(s[Q.perdT] + s[Q.perdC]), g("estat.perdidas.d", { t: Ss("estat.nTropas", s[Q.perdT]), c: Ss("estat.nColetores", s[Q.perdC]) })),
    r("build", g("estat.constr"), Ut(s[Q.constr]), s[Q.muros] ? Ss("estat.constr.d", s[Q.muros]) : "", "construiu"),
    r("ram", g("estat.derrB"), Ut(s[Q.derrB]), s[Q.acamp] ? Ss("estat.derrB.d", s[Q.acamp]) : ""),
    r("house", g("estat.perdB"), Ut(s[Q.perdB])),
    r("food", g("estat.juntou"), Ut(a.juntado), n, "juntou"),
    r("pop", g("estat.exercito"), Ut(s[Q.maxTropa]), g("estat.exercito.d", { n: Ut(s[Q.maxPop]) }), "exercito"),
    r("villager", g("estat.coletores"), Ut(s[Q.coletores])),
    r("hunter", g("estat.caca"), Ut(s[Q.caca])),
    r("season.3", g("estat.invernos"), Ut(s[Q.invernos])),
    r("bussola", g("estat.mapa"), `${a.descoberto}%`),
    r(a.favorita >= 0 ? j[a.favorita].key : "army", g("estat.favorita"), Te(l))
  ].join(""), h = a.eras.map((f, u) => ({ tk: f, n: u })).filter((f) => f.n <= a.era && f.n > 0).map((f) => `<li>${kt("ageup")}<span>${g(`era.${f.n}`)}</span><b>${f.tk >= 0 ? g("estat.aosMin", { m: Pa(f.tk) }) : "-"}</b></li>`).join("");
  return `<section class="fim-sec"><h3>${g("estat.medalhas")}</h3>${i}${t.guardou ? "" : `<p class="muted small">${g("estat.naoGuardou")}</p>`}</section>
    <section class="fim-sec"><h3>${g("estat.suaTribo")}</h3>${c}<div class="tiles">${d}</div></section>
    ${h ? `<section class="fim-sec"><h3>${g("estat.eras")}</h3><ol class="eras-fim">${h}${o.has("era") ? `<li class="rec-li"><em class="rec">${g("estat.recorde")}</em></li>` : ""}</ol></section>` : ""}`;
}
function qm(e, t) {
  const a = e.tribos[t];
  return a ? Di(a) : g("tribe.6");
}
function Rm(e) {
  const t = e.tribos, a = [
    { k: "era", v: (r) => r.era, txt: (r) => g(`era.${r.era}`), mais: !0 },
    { k: "tropas", v: (r) => r.c[Q.tropas], mais: !0 },
    { k: "coletores", v: (r) => r.c[Q.coletores], mais: !0 },
    { k: "derrotou", v: (r) => r.c[Q.derrotou] + r.c[Q.barbaros], mais: !0 },
    { k: "perdidas", v: (r) => r.c[Q.perdT] + r.c[Q.perdC] },
    { k: "constr", v: (r) => r.c[Q.constr], mais: !0 },
    { k: "muros", v: (r) => r.c[Q.muros], mais: !0 },
    { k: "derrB", v: (r) => r.c[Q.derrB], mais: !0 },
    { k: "perdB", v: (r) => r.c[Q.perdB] },
    { k: "juntou", v: (r) => r.juntado, mais: !0 },
    { k: "exercito", v: (r) => r.c[Q.maxTropa], mais: !0 },
    { k: "pop", v: (r) => r.c[Q.maxPop], mais: !0 },
    { k: "caca", v: (r) => r.c[Q.caca], mais: !0 },
    { k: "mapa", v: (r) => r.descoberto, txt: (r) => `${r.descoberto}%`, mais: !0 }
  ], s = `<tr><th scope="col"></th>${t.map((r) => `<th scope="col" class="${r.eu ? "eu" : ""}">${rn(r.p)}<span>${Te(Di(r))}</span>${r.aliado ? `<small>${g("estat.aliado")}</small>` : ""}</th>`).join("")}</tr>`, o = `<tr><th scope="row">${g("estat.resultado")}</th>${t.map((r) => `<td class="${r.eu ? "eu" : ""}">${Te(r.perdeu ? g("estat.perdeuEm", { m: Pa(r.fim) }) : e.resultado === "victory" && (r.eu || r.aliado) ? g("estat.venceu") : g("estat.ateFim"))}</td>`).join("")}</tr>`, i = a.map((r) => {
    const n = t.map(r.v), l = Math.max(...n), c = r.mais && l > 0 && n.filter((d) => d === l).length === 1;
    return `<tr><th scope="row">${g(`estat.${r.k}`)}</th>${t.map((d, h) => `<td class="${d.eu ? "eu" : ""}">${r.txt ? Te(r.txt(d)) : Ut(n[h])}${c && n[h] === l ? ` <span class="estrela" title="${g("estat.melhor")}" aria-label="${g("estat.melhor")}">★</span>` : ""}</td>`).join("")}</tr>`;
  }).join("");
  return `<p class="muted small">${g("estat.comparar.d")}</p><div class="tabela-wrap"><table class="comp">${s}${o}${i}</table></div>`;
}
function Om(e) {
  const t = e.vit[0] + e.vit[1] + e.vit[2], a = Mo.map((o) => {
    const [i, r] = e.m[o.key] ?? [0, 0], n = i, l = g(`med.${o.key}.como`, { b: Ut(o.niveis[0]), p: Ut(o.niveis[1]), o: Ut(o.niveis[2]) });
    return `<div class="med n${n}${n ? "" : " falta"}">${on(o.icone, n)}<div><b>${g(`med.${o.key}`)}</b><small>${n ? `${g(`med.nivel.${n}`)} · ${g("med.vezes", { n: r })}` : g("med.falta")}</small><small class="como">${Te(l)}</small></div></div>`;
  }).join(""), s = sn.filter((o) => (e.r[o] ?? 0) > 0).map((o) => `<li><span>${g(`rec.${o}`)}</span><b>${o === "era" ? g(`era.${e.r[o]}`) : Ut(e.r[o])}</b></li>`).join("");
  return `<div class="screen start medalhas"><div class="card panel med-card">
    <h2>${g("med.t")}</h2>
    <p class="muted small">${g("med.d")} · ${g(e.jogos === 1 ? "med.jogos1" : "med.jogos", { n: e.jogos })}${t ? ` · ${g("med.vit", { f: e.vit[0], n: e.vit[1], d: e.vit[2] })}` : ""}</p>
    <div class="colecao">${a}</div>
    ${s ? `<h3>${g("med.recordes")}</h3><ul class="recordes">${s}</ul>` : ""}
    <button id="btn-medalhas-voltar" class="big primary">${g("menu.back")}</button>
  </div></div>`;
}
function ei(e, t, a, s, o, i = Bi[e]) {
  const r = Tm[e] ?? "circulo", d = `fill="${o ? i : O0}" stroke="${o ? O0 : i}" stroke-width="2"`;
  return r === "quadrado" ? `<rect x="${(t - s).toFixed(1)}" y="${(a - s).toFixed(1)}" width="${2 * s}" height="${2 * s}" rx="1.5" ${d}/>` : r === "triangulo" ? `<path d="M${t.toFixed(1)} ${(a - s * 1.2).toFixed(1)}L${(t + s * 1.15).toFixed(1)} ${(a + s * 0.85).toFixed(1)}H${(t - s * 1.15).toFixed(1)}Z" ${d}/>` : r === "losango" ? `<path d="M${t.toFixed(1)} ${(a - s * 1.25).toFixed(1)}L${(t + s * 1.1).toFixed(1)} ${a.toFixed(1)}L${t.toFixed(1)} ${(a + s * 1.25).toFixed(1)}L${(t - s * 1.1).toFixed(1)} ${a.toFixed(1)}Z" ${d}/>` : `<circle cx="${t.toFixed(1)}" cy="${a.toFixed(1)}" r="${s}" ${d}/>`;
}
function rn(e) {
  return `<svg class="chave" viewBox="0 0 22 12" aria-hidden="true"><path d="M1 6h20" stroke="${Bi[e]}" stroke-width="2" stroke-linecap="round"/>${ei(e, 11, 6, 3.5, !0)}</svg>`;
}
const gc = (e) => {
  const t = Math.pow(10, Math.floor(Math.log10(Math.max(e, 1e-9)))), a = e / t;
  return (a <= 1 ? 1 : a <= 2 ? 2 : a <= 2.5 ? 2.5 : a <= 5 ? 5 : 10) * t;
};
function Pr(e) {
  if (e < 1e4) return Ut(e);
  const t = e / 1e3, a = (Number.isInteger(t) ? t : Math.round(t * 10) / 10).toLocaleString(Fe() === "pt" ? "pt-BR" : "en-US");
  return Fe() === "pt" ? `${a} mil` : `${a}K`;
}
function bc(e) {
  const t = /* @__PURE__ */ new Set();
  for (const a of e.tribos) for (const s of a.ts) t.add(s);
  return [...t].sort((a, s) => a - s);
}
function nn(e, t, a) {
  const s = e.ts, o = e.v[t];
  if (!s.length || a > s[s.length - 1] || a < s[0]) return null;
  let i = 0;
  for (; i < s.length - 1 && s[i + 1] < a; ) i++;
  if (s[i] === a || i === s.length - 1) return o[i];
  const r = s[i], n = s[i + 1];
  return a >= n ? o[i + 1] : o[i] + (o[i + 1] - o[i]) * (a - r) / (n - r);
}
function vc(e, t, a, s) {
  let o = 0;
  for (const d of e.tribos) for (const h of d.v[t]) h > o && (o = h);
  const i = gc(Math.max(1, o) / 4), r = Math.max(i, Math.ceil(Math.max(1, o) / i) * i), n = e.t0, l = Math.max(e.tick, e.t0 + ee), c = Math.max(30, 10 + Pr(r).length * 7);
  return { W: a, H: s, L: c, R: 92, T: 12, B: 26, x0: n, x1: l, ymax: r };
}
const Es = (e, t) => e.L + (t - e.x0) / (e.x1 - e.x0) * (e.W - e.L - e.R), ts = (e, t) => e.T + (1 - t / e.ymax) * (e.H - e.T - e.B);
function Bm(e, t, a, s) {
  const o = vc(e, t, a, s), i = [];
  i.push(`<svg class="graf-svg" width="${a}" height="${s}" viewBox="0 0 ${a} ${s}" aria-hidden="true">`);
  const r = gc(o.ymax / 4);
  for (let u = 0; u <= o.ymax + 1e-9; u += r) {
    const m = ts(o, u).toFixed(1);
    i.push(`<line x1="${o.L}" x2="${o.W - o.R}" y1="${m}" y2="${m}" class="${u === 0 ? "eixo" : "grade"}"/>`), i.push(`<text x="${o.L - 6}" y="${(ts(o, u) + 4).toFixed(1)}" text-anchor="end" class="tick">${Pr(u)}</text>`);
  }
  const n = (o.x1 - o.x0) / ee, l = Math.max(2, Math.floor((o.W - o.L - o.R) / 54)), c = [1, 2, 5, 10, 15, 20, 30, 60, 120, 240].find((u) => n / u <= l) ?? 480;
  for (let u = Math.ceil(Pa(o.x0) / c) * c; u * ee <= o.x1; u += c) {
    const m = Es(o, u * ee);
    m < o.L - 1 || (i.push(`<line x1="${m.toFixed(1)}" x2="${m.toFixed(1)}" y1="${o.H - o.B}" y2="${o.H - o.B + 4}" class="eixo"/>`), i.push(`<text x="${m.toFixed(1)}" y="${o.H - o.B + 16}" text-anchor="middle" class="tick">${u}</text>`));
  }
  i.push(`<text x="${o.W - o.R + 6}" y="${o.H - o.B + 16}" class="tick">${g("estat.minutos")}</text>`);
  const d = e.tribos.slice().sort((u, m) => (u.eu ? 1 : 0) - (m.eu ? 1 : 0));
  for (const u of d) {
    if (!u.ts.length) continue;
    const m = u.ts.map((b, y) => `${y ? "L" : "M"}${Es(o, b).toFixed(1)} ${ts(o, u.v[t][y]).toFixed(1)}`).join("");
    i.push(`<path d="${m}" fill="none" stroke="${Bi[u.p]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`);
  }
  for (const u of d) {
    u.eras.forEach((b, y) => {
      if (y < 1 || b < o.x0 || b > o.x1) return;
      const k = nn(u, t, b);
      k !== null && i.push(ei(u.p, Es(o, b), ts(o, k), 4, !0));
    });
    const m = u.ts.length - 1;
    m >= 0 && i.push(ei(u.p, Es(o, u.ts[m]), ts(o, u.v[t][m]), 5, !u.perdeu));
  }
  const h = [], f = e.tribos.slice().sort((u, m) => (m.eu ? 1 : 0) - (u.eu ? 1 : 0) || (u.perdeu ? 1 : 0) - (m.perdeu ? 1 : 0));
  for (const u of f) {
    const m = u.ts.length - 1;
    if (m < 0) continue;
    const b = Es(o, u.ts[m]) + 9, y = ts(o, u.v[t][m]) + 4, k = (z) => z.length * 6.6 + 4;
    let M = u.perdeu ? ti(e, u) : `${ti(e, u)} ${Pr(Math.round(u.v[t][m]))}`;
    b + k(M) > o.W - 2 && (M = ti(e, u));
    const x = [b, y - 11, b + k(M), y + 3];
    x[2] > o.W - 2 || x[1] < 0 || h.some((z) => x[0] < z[2] && x[2] > z[0] && x[1] < z[3] && x[3] > z[1]) || (h.push(x), i.push(`<text x="${b.toFixed(1)}" y="${y.toFixed(1)}" class="rot${u.eu ? " eu" : ""}">${Te(M)}</text>`));
  }
  return i.push(`<g class="mira" visibility="hidden"><line class="mira-l" y1="${o.T}" y2="${o.H - o.B}"/>${e.tribos.map((u) => `<g class="mira-p" data-p="${u.p}">${ei(u.p, 0, 0, 5, !0)}</g>`).join("")}</g>`), i.push("</svg>"), i.join("");
}
function Dm(e, t) {
  const a = t.serie, s = g(`estat.serie.${hs[a]}`), o = hs.map((r, n) => `<button data-grafico="${n}" aria-pressed="${n === a}">${g(`estat.serie.${r}`)}</button>`).join(""), i = e.tribos.map((r) => `<span class="leg${r.eu ? " eu" : ""}">${rn(r.p)}${Te(Di(r))}${r.perdeu ? ` <small>${Te(g("estat.fora", { m: Pa(r.fim) }))}</small>` : ""}</span>`).join("");
  return `<div class="graf-barra"><div class="seg series" role="group" aria-label="${g("estat.aba.grafico")}">${o}</div>
    <button id="btn-grafico-tabela" class="link">${kt(t.tabela ? "grafico" : "menu")}<span>${g(t.tabela ? "estat.verGrafico" : "estat.verTabela")}</span></button></div>
    <div class="legenda">${i}</div>
    ${t.tabela ? Fm(e, a) : `<div class="graf" id="graf" tabindex="0" role="img" aria-label="${Te(g("estat.graf.aria", { s }))}"><div class="graf-tip" id="graf-tip" hidden></div></div>`}
    <p class="muted small graf-d">${g(`estat.serie.${hs[a]}.d`)}</p>`;
}
function Fm(e, t) {
  const a = bc(e), s = Math.max(1, Math.ceil(a.length / 12)), o = a.filter((n, l) => l % s === 0);
  o[o.length - 1] !== a[a.length - 1] && o.push(a[a.length - 1]);
  const i = `<tr><th scope="col">${g("estat.minutos")}</th>${e.tribos.map((n) => `<th scope="col" class="${n.eu ? "eu" : ""}">${rn(n.p)}<span>${Te(Di(n))}</span></th>`).join("")}</tr>`, r = o.map((n) => `<tr><th scope="row">${Pa(n)}</th>${e.tribos.map((l) => {
    const c = nn(l, t, n);
    return `<td class="${l.eu ? "eu" : ""}">${c === null ? "-" : Ut(Math.round(c))}</td>`;
  }).join("")}</tr>`).join("");
  return `<div class="tabela-wrap"><table class="comp graf-tab">${i}${r}</table></div>`;
}
function Nm(e, t, a) {
  const s = e.querySelector("#graf");
  if (!s) return;
  const o = Math.max(260, Math.floor(s.clientWidth)), i = Math.max(150, Math.floor(s.clientHeight)), r = s.querySelector("#graf-tip");
  s.insertAdjacentHTML("afterbegin", Bm(t, a, o, i));
  const n = s.querySelector("svg"), l = vc(t, a, o, i), c = bc(t), d = n.querySelector(".mira"), h = n.querySelector(".mira-l");
  let f = -1;
  const u = (y) => {
    if (y < 0 || y >= c.length) return;
    f = y;
    const k = c[y], M = Es(l, k);
    h.setAttribute("x1", M.toFixed(1)), h.setAttribute("x2", M.toFixed(1)), d.setAttribute("visibility", "visible");
    const x = t.tribos.map((C) => ({ tr: C, v: nn(C, a, k) }));
    n.querySelectorAll(".mira-p").forEach((C) => {
      const S = x[Number(C.dataset.p)];
      if (!S || S.v === null) {
        C.setAttribute("visibility", "hidden");
        return;
      }
      C.setAttribute("visibility", "visible"), C.setAttribute("transform", `translate(${M.toFixed(1)} ${ts(l, S.v).toFixed(1)})`);
    }), r.textContent = "";
    const z = document.createElement("p");
    z.className = "tip-h", z.textContent = y === c.length - 1 ? g("estat.fimEm", { m: Pa(k) }) : g("estat.minuto", { m: Pa(k) }), r.appendChild(z);
    for (const C of x.slice().sort((S, P) => (P.tr.eu ? 1 : 0) - (S.tr.eu ? 1 : 0) || (P.v ?? -1) - (S.v ?? -1))) {
      const S = document.createElement("p");
      S.className = "tip-r", S.insertAdjacentHTML("afterbegin", `<svg class="chave-l" viewBox="0 0 14 4" aria-hidden="true"><path d="M1 2h12" stroke="${Bi[C.tr.p]}" stroke-width="2.5" stroke-linecap="round"/></svg>`);
      const P = document.createElement("b");
      P.textContent = C.v === null ? g("estat.foraCurto") : Ut(Math.round(C.v)), S.appendChild(P);
      const q = document.createElement("span");
      q.textContent = ti(t, C.tr), S.appendChild(q), r.appendChild(S);
    }
    r.hidden = !1;
    const A = r.offsetWidth, T = M + 12 + A > o ? M - 12 - A : M + 12;
    r.style.left = `${Math.max(0, T)}px`, r.style.top = `${l.T}px`;
  }, m = () => {
    d.setAttribute("visibility", "hidden"), r.hidden = !0, f = -1;
  }, b = (y) => {
    const k = n.getBoundingClientRect(), M = y - k.left, x = l.x0 + (M - l.L) / (l.W - l.L - l.R) * (l.x1 - l.x0);
    let z = 0;
    for (let A = 1; A < c.length; A++) Math.abs(c[A] - x) < Math.abs(c[z] - x) && (z = A);
    return z;
  };
  s.onpointermove = (y) => {
    (y.pointerType === "mouse" || y.buttons) && u(b(y.clientX));
  }, s.onpointerdown = (y) => u(b(y.clientX)), s.onpointerleave = (y) => {
    y.pointerType === "mouse" && m();
  }, s.onkeydown = (y) => {
    y.key === "ArrowRight" || y.key === "ArrowLeft" ? (y.preventDefault(), u(f < 0 ? c.length - 1 : Math.max(0, Math.min(c.length - 1, f + (y.key === "ArrowRight" ? 1 : -1))))) : y.key === "Escape" && m();
  }, s.onfocus = () => {
    f < 0 && u(c.length - 1);
  };
}
const B0 = /* @__PURE__ */ new WeakMap();
function ln(e) {
  let t = B0.get(e);
  if (!t) {
    const a = e.sampleRate * 2, s = e.createBuffer(1, a, e.sampleRate), o = s.getChannelData(0);
    let i = 22222;
    for (let r = 0; r < a; r++)
      i = i * 16807 % 2147483647, o[r] = i / 10737418235e-1 - 1;
    t = { noise: s, pluck: /* @__PURE__ */ new Map() }, B0.set(e, t);
  }
  return t;
}
function Ma(e, t, a) {
  const s = e.createBufferSource();
  return s.buffer = ln(e).noise, s.loop = !0, s.start(t, t * 7.31 % 1.5), s.stop(t + a + 0.05), s;
}
function _t(e, t, a, s, o, i = 0) {
  const r = e.createGain(), n = Math.max(2e-4, a);
  return r.gain.value = 1e-4, r.gain.setValueAtTime(1e-4, t), r.gain.exponentialRampToValueAtTime(n, t + s), i && r.gain.setValueAtTime(n, t + s + i), r.gain.exponentialRampToValueAtTime(1e-4, t + s + i + o), r;
}
function te(e, t, a, s = 1) {
  const o = e.createBiquadFilter();
  return o.type = t, o.frequency.value = a, o.Q.value = s, o;
}
function jt(e, t, a, s, o) {
  const i = e.createOscillator();
  return i.type = t, i.frequency.setValueAtTime(a, s), i.start(s), i.stop(s + o + 0.05), i;
}
function Ct(...e) {
  for (let t = 0; t < e.length - 1; t++) e[t].connect(e[t + 1]);
  return e[e.length - 1];
}
function Pt(e, t, a, s, o, i, r, n, l = 4e-3) {
  const c = jt(e, s, o, a, r);
  c.frequency.exponentialRampToValueAtTime(Math.max(20, i), a + r), Ct(c, _t(e, a, n, l, r), t);
}
function xt(e, t, a, s, o, i, r, n, l = 3e-3) {
  Ct(Ma(e, a, r + l), te(e, s, o, i), _t(e, a, n, l, r), t);
}
function Go(e, t, a, s, o) {
  const i = Ma(e, a, o.dur), r = te(e, "bandpass", o.f, 3), n = e.createGain(), l = jt(e, "sine", o.lfo[0], a, o.dur), c = e.createGain();
  return l.frequency.linearRampToValueAtTime(o.lfo[1], a + o.dur * 0.9), c.gain.value = 0.5, n.gain.value = 0.5, l.connect(c).connect(n.gain), Ct(i, r, n, _t(e, a, 0.1 * s, o.dur * 0.22, o.dur * 0.73), t), xt(e, t, a + o.snapAt, "bandpass", o.snapF, 2, 0.03, (o.snap ?? 0.08) * s), Math.max(o.dur, o.snapAt + 0.06);
}
function pe(e, t, a, s, o, i = [1, 2.4, 3.6, 5.1], r = 1.6) {
  i.forEach((n, l) => Ct(jt(e, "sine", s * n, a, r), _t(e, a, o / (1 + l * 0.9), 3e-3, r / (1 + l * 0.6)), t));
}
function wm(e, t, a, s, o, i) {
  const r = jt(e, "sine", s, a, i), n = jt(e, "sine", s * 1.4, a, i), l = e.createGain();
  l.gain.setValueAtTime(s * 1.6, a), l.gain.exponentialRampToValueAtTime(s * 0.1, a + i), n.connect(l).connect(r.frequency), Ct(r, _t(e, a, o, 2e-3, i), t);
  for (const [c, d] of [[2.756, 0.5], [5.404, 0.3], [8.933, 0.18]]) for (const h of [1, 1.007]) Ct(jt(e, "sine", s * c * h, a, i * 0.7), _t(e, a, o * d * 0.5, 2e-3, i * (0.7 - c * 0.04)), t);
}
function yc(e, t) {
  const a = Math.round(t * 10), s = ln(e);
  let o = s.pluck.get(a);
  if (o) return o;
  const i = e.sampleRate, r = Math.floor(i * 1.8), n = Math.max(2, Math.round(i / t));
  o = e.createBuffer(1, r, i);
  const l = o.getChannelData(0), c = new Float32Array(n);
  let d = a * 7 + 1;
  for (let h = 0; h < n; h++)
    d = d * 16807 % 2147483647, c[h] = (d / 10737418235e-1 - 1) * 0.6;
  for (let h = 0, f = 0; h < r; h++) {
    const u = c[f], m = c[(f + 1) % n];
    c[f] = 0.996 * 0.5 * (u + m), l[h] = u, f = (f + 1) % n;
  }
  return s.pluck.set(a, o), o;
}
function Lm(e, t, a, s, o, i = 2600, r = 1.6) {
  const n = e.createBufferSource();
  n.buffer = yc(e, s), n.start(a), n.stop(a + r), Ct(n, te(e, "lowpass", i, 0.7), _t(e, a, o, 2e-3, r), t);
}
function Je(e, t, a, s, o, i, r, n, l = "sawtooth") {
  const c = e.createOscillator();
  c.type = l, c.frequency.setValueAtTime(o[0][1], a);
  for (const [u, m] of o.slice(1)) c.frequency.linearRampToValueAtTime(m, a + u);
  const d = e.createOscillator(), h = e.createGain();
  d.frequency.value = r[0], h.gain.value = r[1], d.connect(h).connect(c.frequency), c.start(a), c.stop(a + s + 0.05), d.start(a), d.stop(a + s + 0.05);
  const f = _t(e, a, n, Math.min(0.05, s * 0.2), s * 0.8, s * 0.1);
  for (const [u, m] of i) {
    const b = e.createGain();
    b.gain.value = m, Ct(c, te(e, "bandpass", u, 6), b, f);
  }
  f.connect(t);
}
function Wo(e) {
  const t = e.createBufferSource();
  return t.buffer = ln(e).noise, t.loop = !0, t.start(), t;
}
function Ir(e, t, a, s, o) {
  const i = 3 + o % 4, r = 2600 + o * 137 % 1600;
  for (let n = 0; n < i; n++) {
    const l = a + n * (0.07 + (o + n) % 3 * 0.02), c = r * (1 + (o * (n + 3) % 7 - 3) * 0.06), d = jt(e, "sine", c, l, 0.07);
    d.frequency.exponentialRampToValueAtTime(c * (n % 2 ? 0.8 : 1.35), l + 0.06), Ct(d, _t(e, l, 0.05 * s, 0.01, 0.05), t);
  }
  return i * 0.1;
}
const Ke = {
  // interface
  "ui.click": (e, t, a, s) => (Pt(e, t, a, "sine", 700, 420, 0.05, 0.2 * s), xt(e, t, a, "bandpass", 2400, 2, 0.025, 0.06 * s), 0.08),
  "ui.denied": (e, t, a, s) => {
    const o = jt(e, "sine", 240, a, 0.15);
    return o.frequency.exponentialRampToValueAtTime(170, a + 0.14), Ct(o, te(e, "lowpass", 900), _t(e, a, 0.16 * s, 6e-3, 0.14), t), 0.16;
  },
  "sel.villager": (e, t, a, s) => (Pt(e, t, a, "triangle", 560, 480, 0.05, 0.12 * s), Pt(e, t, a + 0.07, "triangle", 700, 600, 0.05, 0.1 * s), 0.14),
  "sel.soldier": (e, t, a, s) => (Pt(e, t, a, "sine", 180, 90, 0.12, 0.24 * s), xt(e, t, a, "lowpass", 600, 1, 0.04, 0.1 * s), 0.14),
  "sel.building": (e, t, a, s) => (Pt(e, t, a, "sine", 300, 220, 0.08, 0.18 * s), Pt(e, t, a + 0.09, "sine", 300, 220, 0.08, 0.13 * s), 0.2),
  "order.move": (e, t, a, s) => (xt(e, t, a, "lowpass", 500, 1, 0.05, 0.13 * s), xt(e, t, a + 0.11, "lowpass", 450, 1, 0.05, 0.11 * s), 0.18),
  "order.work": (e, t, a, s) => (xt(e, t, a, "bandpass", 2600, 3, 0.03, 0.12 * s), Pt(e, t, a, "sine", 1500, 1300, 0.02, 0.05 * s), 0.05),
  "order.attack": (e, t, a, s) => (Pt(e, t, a, "sine", 150, 70, 0.18, 0.28 * s), xt(e, t, a, "lowpass", 800, 1, 0.05, 0.1 * s), 0.2),
  place: (e, t, a, s) => (Pt(e, t, a, "sine", 190, 85, 0.2, 0.3 * s), xt(e, t, a, "lowpass", 400, 1, 0.08, 0.12 * s), 0.22),
  "place.bad": (e, t, a, s) => {
    const o = jt(e, "triangle", 170, a, 0.17);
    return o.frequency.exponentialRampToValueAtTime(120, a + 0.16), Ct(o, te(e, "lowpass", 900), _t(e, a, 0.18 * s, 5e-3, 0.16), t), 0.18;
  },
  trained: (e, t, a, s) => (pe(e, t, a, 880, 0.14 * s, [1, 1.5], 0.35), 0.4),
  built: (e, t, a, s) => (Pt(e, t, a, "sine", 180, 100, 0.14, 0.2 * s), Pt(e, t, a + 0.12, "sine", 150, 90, 0.14, 0.18 * s), pe(e, t, a + 0.26, 1046, 0.09 * s, [1, 1.5], 0.6), 0.9),
  // D43: medalhas no fim da partida (o nível mais alto ganho): sininhos subindo, mais notas no ouro
  "medalha.1": (e, t, a, s) => (pe(e, t, a, 784, 0.09 * s, [1, 2.4, 3.6], 0.8), pe(e, t, a + 0.13, 1046, 0.08 * s, [1, 2.4, 3.6], 1), 1.2),
  "medalha.2": (e, t, a, s) => ([784, 988, 1175].forEach((o, i) => pe(e, t, a + i * 0.12, o, (0.085 - i * 8e-3) * s, [1, 2.4, 3.6], 0.9 + i * 0.2)), 1.5),
  "medalha.3": (e, t, a, s) => ([1046, 1318, 1568, 2093].forEach((o, i) => pe(e, t, a + i * 0.11, o, (0.08 - i * 8e-3) * s, [1, 2.4, 3.6], 0.9 + i * 0.2)), pe(e, t, a + 0.5, 2637, 0.04 * s, [1, 2.4], 1.4), 1.9),
  // M4: o Coliseu pronto (os címbalos, a fanfarra da tuba subindo e um sino)
  maravilha: (e, t, a, s) => (dn(e, t, a, 0.7 * s), [62, 66, 69, 74].forEach((o, i) => xi(e, t, a + 0.12 + i * 0.16, 440 * 2 ** ((o - 69) / 12), i === 3 ? 0.8 : 0.14, 0.7 * s)), pe(e, t, a + 0.75, 1175, 0.05 * s, [1, 2.4, 3.6], 1.2), 2),
  // avisos
  tech: (e, t, a, s) => (pe(e, t, a, 660, 0.15 * s, [1, 2, 2.76, 4.07], 1.6), pe(e, t, a + 0.18, 990, 0.1 * s, [1, 2, 2.76], 1.2), 1.8),
  metal: (e, t, a, s) => ([880, 1108, 1320].forEach((o, i) => pe(e, t, a + i * 0.11, o, 0.09 * s, [1, 2.4, 3.6], 0.9)), 1.2),
  horn: (e, t, a, s) => {
    const o = _t(e, a, 0.2 * s, 0.18, 0.4, 0.9), i = te(e, "lowpass", 1100, 0.7);
    for (const [r, n] of [[98, 1], [98.7, 0.8], [147, 0.45]]) {
      const l = jt(e, "sawtooth", r, a, 1.6), c = e.createGain();
      c.gain.value = n, Ct(l, c, i);
    }
    return Ct(i, o, t), 1.6;
  },
  "drums.war": (e, t, a, s) => ([0, 0.45, 0.9, 1.2, 1.5, 1.95, 2.25, 2.55].forEach((o, i) => {
    Pt(e, t, a + o, "sine", 95, 55, 0.3, (0.12 + i * 0.025) * s), xt(e, t, a + o, "lowpass", 300, 1, 0.05, 0.06 * s);
  }), 2.9),
  gong: (e, t, a, s) => (pe(e, t, a, 110, 0.22 * s, [1, 1.44, 2.05, 2.84, 3.82], 3), xt(e, t, a, "lowpass", 2e3, 1, 0.05, 0.08 * s), 3),
  winter: (e, t, a, s) => {
    const o = Ma(e, a, 1.8), i = te(e, "lowpass", 300, 0.8);
    return i.frequency.linearRampToValueAtTime(900, a + 0.8), i.frequency.linearRampToValueAtTime(300, a + 1.7), Ct(o, i, _t(e, a, 0.1 * s, 0.5, 1.2), t), pe(e, t, a + 0.3, 520, 0.1 * s, [1, 2.4, 3.6], 2), 2.3;
  },
  spring: (e, t, a, s) => {
    for (let o = 0; o < 5; o++) Ir(e, t, a + o * 0.22, s * 1.6, 3 + o * 5);
    return 1.6;
  },
  hunger: (e, t, a, s) => (Ct(jt(e, "sine", 98, a, 1.1), _t(e, a, 0.1 * s, 0.1, 0.9), t), Ct(jt(e, "sine", 147, a, 1.1), _t(e, a, 0.06 * s, 0.1, 0.9), t), 1.1),
  soft: (e, t, a, s) => (pe(e, t, a, 784, 0.07 * s, [1, 2], 0.5), 0.5),
  fair: (e, t, a, s) => {
    [587, 740, 880, 988, 880].forEach((o, i) => uo(e, t, a + i * 0.14, o, 0.13, 0.1 * s));
    for (let o = 0; o < 4; o++) fo(e, t, a + o * 0.18, 0.5 * s);
    return 0.9;
  },
  // censo (eras romanas): moedas caindo na bolsa ("tlim-tlim") e o saquinho no fim
  coins: (e, t, a, s) => ([0, 0.08, 0.15, 0.25, 0.3, 0.41].forEach((o, i) => pe(e, t, a + o, [3e3, 3500, 3200, 3800, 3350, 4100][i], (0.09 - i * 8e-3) * s, [1, 1.47, 2.09], 0.22)), xt(e, t, a + 0.48, "lowpass", 600, 1, 0.07, 0.1 * s), 0.75),
  // festival romano do mês: o aulo toca uma frase de dança sobre o tímpano e o chocalho
  festa: (e, t, a, s) => {
    [[69, 0, 0.11], [74, 0.12, 0.11], [76, 0.24, 0.11], [78, 0.36, 0.11], [76, 0.48, 0.11], [74, 0.6, 0.4]].forEach(([o, i, r]) => cn(e, t, a + i, 440 * Math.pow(2, (o - 69) / 12), r, 0.4 * s)), [[0, 0], [0.24, 1], [0.36, 1], [0.48, 0], [0.72, 1]].forEach(([o, i]) => ns(e, t, a + o, 110, (i ? 0.35 : 0.5) * s, i === 1));
    for (const o of [0.12, 0.36, 0.6, 0.84]) fo(e, t, a + o, 0.4 * s);
    return 1.2;
  },
  // trabalho
  "work.chop": (e, t, a, s) => (xt(e, t, a, "bandpass", 1100, 1.5, 0.05, 0.28 * s), Pt(e, t, a, "sine", 260, 170, 0.06, 0.18 * s), 0.08),
  "work.pick": (e, t, a, s) => (pe(e, t, a, 2100, 0.1 * s, [1, 1.45], 0.09), xt(e, t, a, "highpass", 3e3, 1, 0.015, 0.06 * s), 0.1),
  "work.pickMetal": (e, t, a, s) => (pe(e, t, a, 2600, 0.09 * s, [1, 1.5, 2.04], 0.2), xt(e, t, a, "highpass", 3e3, 1, 0.012, 0.05 * s), 0.2),
  "work.hoe": (e, t, a, s) => (xt(e, t, a, "lowpass", 350, 1, 0.09, 0.22 * s), Pt(e, t, a, "sine", 120, 80, 0.08, 0.12 * s), 0.1),
  "work.mallet": (e, t, a, s) => (Pt(e, t, a, "sine", 330, 240, 0.07, 0.22 * s), xt(e, t, a, "bandpass", 900, 1.5, 0.04, 0.1 * s), 0.08),
  "work.rustle": (e, t, a, s) => {
    for (const o of [0, 0.07, 0.15]) xt(e, t, a + o, "bandpass", 4e3, 1, 0.05, 0.06 * s);
    return 0.22;
  },
  "drop.wood": (e, t, a, s) => (Pt(e, t, a, "sine", 160, 110, 0.12, 0.2 * s), xt(e, t, a, "lowpass", 500, 1, 0.06, 0.1 * s), 0.14),
  "drop.stone": (e, t, a, s) => {
    for (let o = 0; o < 4; o++) xt(e, t, a + o * 0.035, "bandpass", 1500 + o * 200, 2, 0.03, 0.08 * s);
    return 0.18;
  },
  "drop.food": (e, t, a, s) => {
    for (const o of [0, 0.06]) xt(e, t, a + o, "bandpass", 2e3, 1, 0.06, 0.07 * s);
    return 0.14;
  },
  "drop.metal": (e, t, a, s) => (pe(e, t, a, 2600, 0.07 * s, [1, 1.5], 0.15), pe(e, t, a + 0.07, 2900, 0.06 * s, [1, 1.5], 0.15), 0.25),
  "tree.fall": (e, t, a, s) => {
    const o = jt(e, "sawtooth", 90, a, 0.45);
    return o.frequency.linearRampToValueAtTime(70, a + 0.45), Ct(o, te(e, "bandpass", 400, 4), _t(e, a, 0.05 * s, 0.05, 0.4), t), xt(e, t, a + 0.4, "lowpass", 700, 1, 0.7, 0.18 * s, 0.01), Pt(e, t, a + 0.4, "sine", 70, 45, 0.4, 0.16 * s), 1.2;
  },
  "res.crumble": (e, t, a, s) => {
    for (let o = 0; o < 5; o++) xt(e, t, a + o * 0.09, "lowpass", 900, 1, 0.08, (0.14 - o * 0.02) * s);
    return 0.55;
  },
  puff: (e, t, a, s) => (xt(e, t, a, "lowpass", 600, 0.7, 0.3, 0.15 * s, 0.02), Pt(e, t, a, "sine", 150, 100, 0.12, 0.05 * s), 0.34),
  "fall.animal": (e, t, a, s) => (Pt(e, t, a, "sine", 95, 50, 0.25, 0.22 * s), xt(e, t, a + 0.05, "lowpass", 600, 0.7, 0.3, 0.12 * s, 0.02), 0.4),
  crash: (e, t, a, s) => {
    xt(e, t, a, "lowpass", 1200, 0.8, 1.1, 0.26 * s, 0.01);
    for (const o of [0, 0.18, 0.36]) Pt(e, t, a + o, "sine", 80, 45, 0.25, 0.18 * s);
    return 1.2;
  },
  // batalha
  "hit.club": (e, t, a, s) => (Pt(e, t, a, "sine", 320, 210, 0.07, 0.26 * s), xt(e, t, a, "bandpass", 1600, 1.5, 0.04, 0.1 * s), 0.08),
  "hit.axe": (e, t, a, s) => (xt(e, t, a, "bandpass", 1e3, 2, 0.06, 0.26 * s), Pt(e, t, a, "sine", 240, 160, 0.06, 0.16 * s), 0.08),
  // espada: tinido de metal (pedido do dono, 20/11/2026), com o chiado da lâmina e a pancada por baixo
  "hit.sword": (e, t, a, s) => (wm(e, t, a, 1250, 0.07 * s, 0.55), xt(e, t, a, "highpass", 4500, 0.8, 0.05, 0.09 * s), Pt(e, t, a, "sine", 260, 170, 0.05, 0.1 * s), 0.55),
  "hit.spear": (e, t, a, s) => {
    const o = Ma(e, a, 0.12), i = te(e, "bandpass", 2200, 2);
    return i.frequency.exponentialRampToValueAtTime(900, a + 0.1), Ct(o, i, _t(e, a, 0.12 * s, 0.01, 0.1), t), Pt(e, t, a + 0.08, "sine", 400, 300, 0.03, 0.08 * s), 0.13;
  },
  "hit.wall": (e, t, a, s) => (Pt(e, t, a, "sine", 200, 130, 0.09, 0.24 * s), xt(e, t, a, "lowpass", 700, 1, 0.05, 0.12 * s), 0.1),
  "hit.bite": (e, t, a, s) => (xt(e, t, a, "bandpass", 1500, 2, 0.04, 0.12 * s), Pt(e, t, a, "sine", 500, 300, 0.05, 0.08 * s), Je(e, t, a, 0.18, [[0, 110], [0.18, 95]], [[400, 1]], [22, 8], 0.05 * s), 0.2),
  "hit.boar": (e, t, a, s) => (Je(e, t, a, 0.1, [[0, 140], [0.1, 120]], [[500, 1], [1100, 0.4]], [30, 10], 0.1 * s), Je(e, t, a + 0.13, 0.08, [[0, 130], [0.08, 115]], [[500, 1]], [30, 10], 0.08 * s), Pt(e, t, a, "sine", 120, 70, 0.12, 0.12 * s), 0.25),
  "hit.aurochs": (e, t, a, s) => (Pt(e, t, a, "sine", 100, 55, 0.2, 0.2 * s), xt(e, t, a, "bandpass", 700, 1.5, 0.12, 0.08 * s), 0.22),
  throw: (e, t, a, s) => {
    const o = Ma(e, a, 0.36), i = te(e, "bandpass", 500, 1.2);
    return i.frequency.exponentialRampToValueAtTime(1600, a + 0.15), i.frequency.exponentialRampToValueAtTime(700, a + 0.34), Ct(o, i, _t(e, a, 0.1 * s, 0.08, 0.26), t), 0.36;
  },
  // arco, torre e funda soam parecidos (pedido do dono, 20/11/2026): o mesmo zunido, com o estalo da soltura
  bow: (e, t, a, s) => Go(e, t, a, s, { dur: 0.3, f: 1800, lfo: [16, 24], snapAt: 0, snapF: 2900, snap: 0.1 }),
  // a corda estala primeiro, depois a flecha zune
  tower: (e, t, a, s) => Go(e, t, a, s, { dur: 0.34, f: 1500, lfo: [13, 20], snapAt: 0, snapF: 2300, snap: 0.1 }),
  // como o arco, um pouco mais grave
  sling: (e, t, a, s) => Go(e, t, a, s, { dur: 0.45, f: 1400, lfo: [10, 18], snapAt: 0.42, snapF: 2500 }),
  // gira (o zunido tremula) e solta a pedra no fim
  // escorpião (virote grosso): o zunido do arco, mais grave, com o "toc" da madeira do braço batendo
  scorpio: (e, t, a, s) => (Pt(e, t, a, "sine", 260, 140, 0.08, 0.05 * s), Go(e, t, a, s, { dur: 0.42, f: 1e3, lfo: [9, 15], snapAt: 0, snapF: 1700, snap: 0.1 })),
  // balista (pedra grande): "tum" de madeira dos braços batendo na trave e o zunido grave da pedra saindo
  ballista: (e, t, a, s) => {
    Pt(e, t, a, "sine", 150, 70, 0.24, 0.3 * s), xt(e, t, a, "bandpass", 650, 1.5, 0.06, 0.12 * s);
    const o = Ma(e, a + 0.04, 0.6), i = te(e, "bandpass", 350, 2);
    return i.frequency.setValueAtTime(350, a + 0.04), i.frequency.exponentialRampToValueAtTime(700, a + 0.3), i.frequency.exponentialRampToValueAtTime(400, a + 0.64), Ct(o, i, _t(e, a + 0.04, 0.08 * s, 0.14, 0.46), t), 0.7;
  },
  "arrow.hit": (e, t, a, s) => (Pt(e, t, a, "sine", 420, 260, 0.04, 0.16 * s), xt(e, t, a, "bandpass", 2200, 2, 0.03, 0.08 * s), 0.06),
  "spear.hit": (e, t, a, s) => (Pt(e, t, a, "sine", 300, 180, 0.06, 0.2 * s), xt(e, t, a, "bandpass", 1500, 2, 0.04, 0.08 * s), 0.08),
  "stone.hit": (e, t, a, s) => (xt(e, t, a, "bandpass", 2600, 4, 0.03, 0.16 * s), Pt(e, t, a, "sine", 950, 800, 0.02, 0.06 * s), 0.05),
  "ram.boom": (e, t, a, s) => (Pt(e, t, a, "sine", 72, 42, 0.55, 0.42 * s), xt(e, t, a, "lowpass", 350, 1, 0.4, 0.24 * s), xt(e, t, a + 0.02, "bandpass", 900, 2, 0.08, 0.08 * s), 0.6),
  "ram.creak": (e, t, a, s) => {
    const o = jt(e, "sawtooth", 140, a, 0.3);
    return o.frequency.linearRampToValueAtTime(120, a + 0.3), Ct(o, te(e, "bandpass", 600, 5), _t(e, a, 0.03 * s, 0.05, 0.25), t), 0.3;
  },
  // animais
  "animal.sheep": (e, t, a, s) => (Je(e, t, a, 0.7, [[0, 330], [0.6, 300]], [[800, 1], [1800, 0.5], [2600, 0.2]], [7, 18], 0.07 * s), 0.7),
  "animal.horse": (e, t, a, s) => (Je(e, t, a, 0.9, [[0, 500], [0.15, 900], [0.5, 700], [0.9, 450]], [[1e3, 1], [2200, 0.4]], [9, 40], 0.05 * s), 0.9),
  "animal.dog": (e, t, a, s) => {
    for (const o of [0, 0.16]) Je(e, t, a + o, 0.1, [[0, 420], [0.09, 300]], [[900, 1], [1700, 0.5]], [0, 0], 0.08 * s);
    return 0.28;
  },
  "animal.wolf": (e, t, a, s) => (Je(e, t, a, 0.45, [[0, 95], [0.45, 90]], [[350, 1]], [22, 6], 0.06 * s), 0.45),
  "animal.howl": (e, t, a, s) => {
    for (const [o, i] of [[0, 1], [0.28, 0.3]]) {
      const r = jt(e, "sine", 420, a + o, 1.6);
      r.frequency.linearRampToValueAtTime(620, a + o + 0.6), r.frequency.linearRampToValueAtTime(540, a + o + 1.5), Ct(r, te(e, "lowpass", 1200), _t(e, a + o, 0.05 * s * i, 0.25, 1.2, 0.1), t);
    }
    return 1.9;
  },
  "animal.boar": (e, t, a, s) => (Je(e, t, a, 0.12, [[0, 125], [0.12, 110]], [[500, 1]], [28, 10], 0.07 * s), Je(e, t, a + 0.16, 0.1, [[0, 120], [0.1, 105]], [[500, 1]], [28, 10], 0.06 * s), 0.28),
  "animal.aurochs": (e, t, a, s) => (Je(e, t, a, 1, [[0, 120], [1, 100]], [[350, 1], [800, 0.4]], [4, 3], 0.07 * s), 1),
  "animal.deer": (e, t, a, s) => (xt(e, t, a, "bandpass", 1200, 2, 0.12, 0.07 * s), xt(e, t, a + 0.05, "bandpass", 600, 2, 0.1, 0.05 * s), 0.17),
  "animal.crow": (e, t, a, s) => {
    for (const o of [0, 0.3]) Je(e, t, a + o, 0.18, [[0, 620], [0.18, 520]], [[1300, 1], [2600, 0.4]], [0, 0], 0.04 * s);
    return 0.5;
  },
  "animal.hooves": (e, t, a, s) => {
    for (const o of [0, 0.07, 0.2, 0.27])
      Pt(e, t, a + o, "sine", 180, 120, 0.04, 0.1 * s), xt(e, t, a + o, "lowpass", 900, 1, 0.02, 0.05 * s);
    return 0.32;
  },
  bird: (e, t, a, s) => Ir(e, t, a, s, 1 + Math.floor(a * 977 % 97))
}, jm = {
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
  "ram.boom": 0.8
};
for (const [e, t] of Object.entries(jm)) {
  const a = Ke[e];
  Ke[e] = (s, o, i, r) => a(s, o, i, r * t);
}
function ea(e, t, a, s, o) {
  Pt(e, t, a, "sine", s * 1.6, s, 0.4, 0.22 * o), xt(e, t, a, "lowpass", 400, 1, 0.05, 0.08 * o);
}
function uo(e, t, a, s, o, i, r = 0.22) {
  const n = _t(e, a, 0.13 * i, 0.05, 0.14, Math.max(0, o - 0.08)), l = jt(e, "sine", s, a, o + 0.3), c = jt(e, "triangle", s * 2, a, o + 0.3), d = e.createGain();
  d.gain.value = r;
  const h = jt(e, "sine", 5, a, o + 0.3), f = e.createGain();
  f.gain.setValueAtTime(0, a), f.gain.linearRampToValueAtTime(s * 6e-3, a + 0.2), h.connect(f), f.connect(l.frequency), f.connect(c.frequency), Ct(l, n), Ct(c, d, n), n.connect(t), Ct(Ma(e, a, o + 0.1), te(e, "bandpass", s * 2, 8), _t(e, a, 0.02 * i, 0.03, 0.1, Math.max(0, o - 0.05)), t);
}
function _m(e, t, a, s, o, i) {
  uo(e, t, a, s, o, i * 0.9, 0.05);
}
function Hm(e, t, a, s, o) {
  Lm(e, t, a, s, 0.2 * o);
}
function Um(e, t, a, s, o) {
  Ct(jt(e, "sine", s, a, 0.4), _t(e, a, 0.12 * o, 2e-3, 0.35), t), Ct(jt(e, "sine", s * 2.92, a, 0.2), _t(e, a, 0.04 * o, 2e-3, 0.15), t), xt(e, t, a, "bandpass", 3e3, 3, 0.01, 0.03 * o);
}
function ai(e, t, a, s, o) {
  pe(e, t, a, s, 0.08 * o, [1, 2.4, 3.6, 5.1], 2);
}
function qr(e, t, a, s, o, i) {
  const r = te(e, "lowpass", s * 3, 0.8);
  r.frequency.linearRampToValueAtTime(s * 6, a + 0.15), r.frequency.linearRampToValueAtTime(s * 4, a + o);
  for (const n of [1, 1.004]) Ct(jt(e, "sawtooth", s * n, a, o + 0.3), r);
  Ct(r, _t(e, a, 0.07 * i, 0.08, 0.2, Math.max(0, o - 0.1)), t);
}
function Gm(e, t, a, s, o, i) {
  const r = te(e, "lowpass", 420, 0.7), n = e.createGain();
  n.gain.value = 1e-4, n.gain.setValueAtTime(1e-4, a), n.gain.linearRampToValueAtTime(0.05 * i, a + 1.5), n.gain.setValueAtTime(0.05 * i, a + Math.max(1.5, o - 1.5)), n.gain.linearRampToValueAtTime(1e-4, a + o);
  for (const l of [1, 1.5]) Ct(jt(e, "sawtooth", s * l, a, o), r);
  Ct(r, n, t);
}
function fo(e, t, a, s) {
  xt(e, t, a, "highpass", 5e3, 1, 0.06, 0.05 * s, 5e-3);
}
function xc(e, t, a, s, o) {
  const i = [jt(e, "sawtooth", t, a, s), jt(e, "square", t, a, s)], r = e.createGain();
  r.gain.value = 0.35;
  const n = te(e, "lowpass", Math.min(3e3, o), 0.5), l = te(e, "peaking", 1200, 1.2);
  return l.gain.value = 6, i[0].connect(n), Ct(i[1], r, n), n.connect(l), { o: i, out: l };
}
function cn(e, t, a, s, o, i) {
  const r = xc(e, s, a, o + 0.3, s * 6), n = jt(e, "sine", 5.5, a, o + 0.3), l = e.createGain();
  for (const c of r.o)
    c.frequency.setValueAtTime(s * 0.97, a), c.frequency.exponentialRampToValueAtTime(s, a + 0.05);
  l.gain.setValueAtTime(0, a), l.gain.linearRampToValueAtTime(s * 5e-3, a + 0.4), n.connect(l);
  for (const c of r.o) l.connect(c.frequency);
  Ct(r.out, _t(e, a, 0.085 * i, 0.03, 0.12, Math.max(0, o - 0.05)), t), Ct(Ma(e, a, 0.1), te(e, "bandpass", Math.min(4e3, s * 4), 3), _t(e, a, 0.012 * i, 8e-3, 0.07), t);
}
function kc(e, t, a, s, o, i) {
  const r = xc(e, s, a, o, s * 4), n = e.createGain(), l = Math.min(0.6, o / 3);
  n.gain.value = 1e-4, n.gain.setValueAtTime(1e-4, a), n.gain.linearRampToValueAtTime(0.035 * i, a + l), n.gain.setValueAtTime(0.035 * i, a + o - l), n.gain.linearRampToValueAtTime(1e-4, a + o), Ct(r.out, n, t);
}
function er(e, t, a, s) {
  const o = e.createGain(), i = Math.max(2e-4, a);
  return o.gain.value = 1e-4, o.gain.setValueAtTime(1e-4, t), o.gain.exponentialRampToValueAtTime(i, t + 3e-3), o.gain.exponentialRampToValueAtTime(i * 0.3, t + s * 0.4), o.gain.exponentialRampToValueAtTime(1e-4, t + s), o;
}
function Mc(e, t, a, s, o) {
  const i = e.createBufferSource();
  i.buffer = yc(e, s), i.start(a), i.stop(a + 1.8), Ct(i, te(e, "lowpass", 1900, 0.7), er(e, a, 0.1 * o, 1.78), t), Ct(jt(e, "sine", s, a, 1.6), er(e, a, 0.06 * o, 1.6), t), Ct(jt(e, "sine", s * 2, a, 0.9), er(e, a, 0.02 * o, 0.9), t);
}
function ns(e, t, a, s, o, i = !1) {
  if (i) {
    xt(e, t, a, "bandpass", 2200, 1.2, 0.045, 0.2 * o), Pt(e, t, a, "sine", s * 4, s * 3.2, 0.06, 0.1 * o);
    return;
  }
  Pt(e, t, a, "sine", s * 1.5, s, 0.28, 0.24 * o), xt(e, t, a, "bandpass", 700, 0.8, 0.07, 0.08 * o);
}
function zc(e, t, a, s, o, i, r) {
  const n = te(e, "lowpass", r.lo, 0.9);
  n.frequency.setValueAtTime(r.lo, a), n.frequency.exponentialRampToValueAtTime(r.hi, a + r.a), n.frequency.exponentialRampToValueAtTime(r.rest, a + r.a + Math.min(0.5, o));
  for (const l of [1, r.det]) {
    const c = jt(e, "sawtooth", s * l * r.scoop, a, o + 0.35);
    c.frequency.exponentialRampToValueAtTime(s * l, a + 0.05), c.connect(n);
  }
  Ct(n, _t(e, a, i, r.a, 0.18, Math.max(0, o - r.a)), t);
}
function xi(e, t, a, s, o, i) {
  zc(e, t, a, s, o, 0.115 * i, { lo: s * 1.5, hi: Math.min(3600, s * 7), rest: Math.min(2400, s * 4), a: 0.03, det: 1.003, scoop: 0.985 });
}
function si(e, t, a, s, o, i) {
  const r = Math.max(500, Math.min(1600, s * 4));
  zc(e, t, a, s, o, 0.13 * i, { lo: r * 0.45, hi: r, rest: r * 0.8, a: 0.09, det: 0.997, scoop: 0.99 });
}
function oi(e, t, a, s, o) {
  Pt(e, t, a, "triangle", s * 1.6, s, 0.12, 0.24 * o), xt(e, t, a, "bandpass", 1900, 0.9, 0.1, 0.18 * o, 2e-3);
}
function Ac(e, t, a, s, o, i) {
  const r = e.createGain(), n = Math.min(0.08, o / 4), l = 0.045 * i;
  r.gain.value = 1e-4, r.gain.setValueAtTime(1e-4, a), r.gain.linearRampToValueAtTime(l, a + n), r.gain.setValueAtTime(l, a + Math.max(n, o - 0.12)), r.gain.linearRampToValueAtTime(1e-4, a + o + 0.15);
  const c = te(e, "lowpass", Math.min(4800, s * 6), 0.7), d = e.createGain(), h = e.createGain(), f = jt(e, "sine", 4.2, a, o + 0.2);
  d.gain.value = 0.85, h.gain.value = 0.15, f.connect(h).connect(d.gain);
  for (const [u, m, b] of [[1, 1, "triangle"], [2, 0.16, "square"], [3, 0.22, "triangle"], [4, 0.1, "sine"]]) {
    const y = e.createGain();
    y.gain.value = m, Ct(jt(e, b, s * u, a, o + 0.2), y, c);
  }
  Ct(c, d, r, t), Ct(Ma(e, a, 0.08), te(e, "bandpass", Math.min(5e3, s * 4), 2), _t(e, a, 8e-3 * i, 0.01, 0.06), t);
}
function dn(e, t, a, s) {
  xt(e, t, a, "highpass", 6500, 0.7, 1.1, 0.035 * s, 2e-3), xt(e, t, a, "bandpass", 3600, 1.4, 0.45, 0.04 * s, 2e-3), pe(e, t, a, 1180, 0.02 * s, [1, 1.47, 2.09, 2.56], 0.9);
}
function Rr(e, t, a, s, o, i) {
  const r = e.createGain(), n = Math.min(0.35, o / 3), l = 0.05 * i;
  r.gain.value = 1e-4, r.gain.setValueAtTime(1e-4, a), r.gain.linearRampToValueAtTime(l, a + n), r.gain.setValueAtTime(l, a + Math.max(n, o - 0.2)), r.gain.linearRampToValueAtTime(1e-4, a + o + 0.3);
  const c = jt(e, "sine", 5.2, a, o + 0.4), d = e.createGain(), h = e.createGain();
  d.gain.value = s * 6e-3, c.connect(d), h.gain.value = 0.6;
  for (const f of [0.996, 1, 1.004]) {
    const u = jt(e, "sawtooth", s * f, a, o + 0.4);
    d.connect(u.frequency), u.connect(h);
  }
  for (const [f, u] of [[700, 1], [1150, 0.55], [2600, 0.18]]) {
    const m = e.createGain();
    m.gain.value = u, Ct(h, te(e, "bandpass", f, 5), m, r);
  }
  r.connect(t);
}
const wt = (e) => 440 * Math.pow(2, (e - 69) / 12);
function $c(e, t, a, s, o) {
  const i = wt(s.m), r = s.d * o;
  switch (s.i) {
    case "drum":
      ea(e, t, a, i, s.v);
      break;
    case "drumHi":
      ea(e, t, a, i * 1.8, s.v * 0.8);
      break;
    case "flute":
      uo(e, t, a, i, r, s.v);
      break;
    case "ocarina":
      _m(e, t, a, i, r, s.v);
      break;
    case "lyre":
      Hm(e, t, a, i, s.v);
      break;
    case "stones":
      Um(e, t, a, i, s.v);
      break;
    case "bells":
      ai(e, t, a, i, s.v);
      break;
    case "horn":
      qr(e, t, a, i, r, s.v);
      break;
    case "drone":
      Gm(e, t, a, i, r, s.v);
      break;
    case "shaker":
      fo(e, t, a, s.v);
      break;
    case "aulos":
      cn(e, t, a, i, r, s.v);
      break;
    case "aulosHeld":
      kc(e, t, a, i, r, s.v);
      break;
    case "kithara":
      Mc(e, t, a, i, s.v);
      break;
    case "tymp":
      ns(e, t, a, i, s.v);
      break;
    case "tympRim":
      ns(e, t, a, i, s.v, !0);
      break;
    case "tuba":
      xi(e, t, a, i, r, s.v);
      break;
    case "cornu":
      si(e, t, a, i, r, s.v);
      break;
    case "march":
      oi(e, t, a, i, s.v);
      break;
    case "hydraulis":
      Ac(e, t, a, i, r, s.v);
      break;
    case "cymbal":
      dn(e, t, a, s.v);
      break;
    case "choir":
      Rr(e, t, a, i, r, s.v);
      break;
  }
}
const mo = 62, Or = [[[0, 2], [3, 1], [5, 1]], [[7, 3], [5, 1]], [[3, 1], [5, 1], [7, 1], [10, 1]], [[12, 4]], [[10, 2], [7, 1], [5, 1]], [[3, 2], [5, 2]], [[7, 1], [5, 1], [3, 1], [2, 1]], [[0, 4]]], Wm = [...Or.slice(0, 3), [[12, 2], [10, 1], [12, 1]], ...Or.slice(4, 7), [[0, 2], [-5, 1], [0, 1]]], Vm = [[[7, 1], [10, 1], [12, 2]], [[14, 2], [12, 2]], [[10, 1], [12, 1], [14, 1], [15, 1]], [[17, 3], [15, 1]], [[14, 2], [12, 1], [10, 1]], [[12, 2], [7, 2]], [[10, 1], [9, 1], [7, 1], [5, 1]], [[7, 4]]], Cs = [[0, 7, 12, 15], [0, 7, 12, 15], [-2, 5, 10, 14], [-2, 5, 10, 14], [0, 7, 12, 15], [7, 14, 19, 22], [-2, 5, 10, 14], [0, 7, 12, 15]];
function Br() {
  const e = [];
  let t = 0;
  const a = (s, o, i) => s.forEach((r, n) => {
    let l = 0;
    for (const [c, d] of r)
      e.push({ b: (t + n) * 4 + l, i: o, m: mo + c, d, v: i }), l += d;
  });
  for (let s = 0; s < 4; s++, t += 8) {
    a(s === 2 ? Vm : s === 1 ? Wm : Or, "flute", 1);
    for (let o = 0; o < 8; o++) {
      const i = (t + o) * 4;
      if (e.push({ b: i, i: "drum", m: 38, d: 1, v: 0.9 }, { b: i + 2, i: "drum", m: 43, d: 1, v: 0.6 }), s >= 2) {
        e.push({ b: i + 3.5, i: "drumHi", m: 43, d: 1, v: 0.4 });
        for (let r = 0; r < 4; r++) e.push({ b: i + r + 0.5, i: "shaker", m: 0, d: 0.5, v: 0.7 });
      }
      s >= 1 && Cs[o].concat([Cs[o][2], Cs[o][1], Cs[o][2], Cs[o][1]]).forEach((r, n) => e.push({ b: i + n * 0.5, i: "lyre", m: 50 + r, d: 0.5, v: 0.7 })), s === 3 && e.push({ b: i, i: "bells", m: 74 + Cs[o][0], d: 2, v: 0.8 });
    }
    s === 2 && [[0, 50], [8, 45], [16, 48], [24, 50]].forEach(([o, i]) => e.push({ b: t * 4 + o, i: "horn", m: i, d: 7, v: 0.9 }));
  }
  return e.push({ b: 128, i: "drum", m: 38, d: 1, v: 1 }, { b: 128, i: "flute", m: mo, d: 3, v: 0.9 }), { bpm: 80, beats: 132, notes: e };
}
const Km = [[0, 3, 5, 7, 10], [0, 2, 3, 5, 7, 9, 10], [0, 2, 4, 5, 7, 9, 10], [0, 1, 3, 5, 7, 8, 10], [0, 2, 4, 5, 7, 9], [0, 2, 4, 5, 7, 9, 11]], Xm = [72, 80, 88, 76, 90, 84], Ym = [["aulos", "aulos", "kithara"], ["cornu", "tuba", "aulos"], ["hydraulis", "tuba", "choir"]];
function Jm(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 | 0;
    let a = Math.imul(t ^ t >>> 15, 1 | t);
    return a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a, ((a ^ a >>> 14) >>> 0) / 4294967296;
  };
}
const D0 = [[1, 1, 2], [0.5, 0.5, 1, 2], [1.5, 0.5, 2], [2, 1, 1], [1, 1, 1, 1], [3, 1], [2, 2]];
function Tc(e, t, a, s) {
  const o = Math.min(e, 5), i = Jm(s * 97 + o * 13 + t * 5), r = Km[o], n = r.length, l = (C) => mo + 12 * Math.floor(C / n) + r[(C % n + n) % n], c = t === 1, d = a === 3, h = Math.round(Xm[o] * (c ? 1.15 : 1) * (d ? 0.85 : a === 2 ? 0.93 : 1)), f = [], u = (C) => {
    const S = [];
    let P = C;
    for (let q = 0; q < 2; q++) {
      const O = D0[Math.floor(i() * D0.length)], L = [];
      for (const $ of O)
        L.push([P, $]), P = Math.max(-2, Math.min(n + 3, P + [-2, -1, -1, 1, 1, 2, 0][Math.floor(i() * 7)]));
      S.push(L);
    }
    return S;
  }, m = u(o === 3 ? [0, 2, 4][Math.floor(i() * 3)] : Math.floor(i() * 3)), b = u(2 + Math.floor(i() * 3)), y = u(n), k = (C, S) => C.map((P) => P.map(([q, O]) => [q + S, O])), M = [[[2, 2], [1, 2]], [[0, 4]]], x = [...m, ...k(m, 1), ...b, ...M, ...m, ...k(m, -1), ...y, ...M, ...y, ...k(y, -1), ...b, ...M, ...m, ...b, ...m, ...M], z = o >= 3 ? Ym[o - 3][t] : o === 0 ? "flute" : o === 1 ? "ocarina" : "flute", A = o === 0 || o >= 3 || a !== 1 ? 0 : 12, T = z === "kithara" ? 2.4 : 0.85;
  return x.forEach((C, S) => {
    let P = 0;
    const q = S * 4, O = !c && S % 8 === 7 && i() < 0.3;
    for (const [$, R] of C)
      !O && !(d && i() < 0.25) && f.push({ b: q + P, i: z, m: l($) + A, d: R * 0.95, v: T }), P += R;
    const L = d ? 0.4 : c ? 1 : 0.7;
    if (o === 0) {
      if (f.push({ b: q, i: "drum", m: 38, d: 1, v: 0.9 }), i() < L && f.push({ b: q + 2, i: "drum", m: 43, d: 1, v: 0.6 }), c) for (let $ = 0; $ < 4; $++) f.push({ b: q + $ + 0.5, i: "shaker", m: 0, d: 0.5, v: 0.6 });
      S % 4 === 3 && i() < L && f.push({ b: q + 3, i: "drumHi", m: 43, d: 0.5, v: 0.5 }, { b: q + 3.5, i: "drumHi", m: 43, d: 0.5, v: 0.4 });
    } else if (o === 1)
      S % 8 === 0 && f.push({ b: q, i: "drone", m: 38, d: 32, v: 0.9 }), (S % 2 === 0 || c) && f.push({ b: q, i: "drum", m: 38, d: 1, v: 0.7 }), i() < L && [0, 1.5, 3].forEach(($, R) => f.push({ b: q + $, i: "stones", m: l([0, 2, 4][R] + S % 2) - 12, d: 1, v: 0.6 }));
    else if (o === 2) {
      const $ = S % 8 < 4 ? 0 : S % 8 < 6 ? -2 : 5, R = [$, $ + 7, $ + 12, $ + 16];
      i() < L + 0.2 && [0, 1, 2, 3, 2, 1, 2, 1].forEach((I, _) => f.push({ b: q + _ * 0.5, i: "lyre", m: 50 + R[I], d: 0.5, v: 0.6 })), f.push({ b: q, i: "drum", m: 38, d: 1, v: 0.8 }), c && f.push({ b: q + 2, i: "drum", m: 43, d: 1, v: 0.6 }, { b: q + 3.5, i: "shaker", m: 0, d: 0.5, v: 0.6 }), S % 8 === 0 && f.push({ b: q, i: "bells", m: 74 + $, d: 2, v: 0.7 }), S % 8 === 6 && i() < 0.7 && f.push({ b: q, i: "horn", m: 45 + (i() < 0.5 ? 0 : 5), d: 6, v: 0.8 });
    } else {
      const $ = S % 8, R = a === 1 ? 12 : 0, I = (N, B, w, J, it) => f.push({ b: q + N, i: B, m: w, d: J, v: it }), _ = (N, B, w) => B.forEach((J, it) => I(N + it * 0.06, "kithara", J, 1, w));
      if ((S % 16 === 0 && !d || a === 1 && $ === 0) && I(0, "bells", 74, 2, 0.5), o === 3) {
        const N = ($ < 4 || $ === 7 ? [0, 7, 12, 15] : $ < 6 ? [-4, 3, 8, 12] : [1, 8, 13, 17]).map((J) => 50 + J + R), B = z === "kithara";
        $ === 0 && !d && I(0, "aulosHeld", 50, 31, B ? 1 : 0.8), B ? (I(0, "kithara", N[0] - R, 1, 0.5), i() < L && I(2, "kithara", N[1] - R, 1, 0.4)) : c ? i() < L + 0.2 && [0, 1, 2, 3, 2, 1, 2, 1].forEach((J, it) => I(it * 0.5, "kithara", N[J], 0.5, 0.45)) : (_(0, N, 0.45), i() < L && (I(2, "kithara", N[2], 1, 0.4), I(3, "kithara", N[1], 1, 0.35)));
        const w = (J, it, Mt) => I(J, it ? "tympRim" : "tymp", 45, 1, Mt);
        if (d)
          $ % 4 === 0 && w(0, !1, 0.6);
        else if (c) {
          w(0, !1, 0.85), w(1, !0, 0.45), i() < 0.6 && w(1.5, !0, 0.35), w(2, !1, 0.6), w(3, !0, 0.5), i() < 0.5 && w(3.5, !0, 0.35);
          for (let J = 0; J < 4; J++) I(J + 0.5, "shaker", 0, 0.5, 0.4);
        } else
          (!B || $ % 2 === 0) && w(0, !1, B ? 0.5 : 0.7), i() < L && w(2.5, !0, 0.4), $ === 7 && (w(3, !0, 0.45), w(3.5, !0, 0.5));
      } else if (o === 4) {
        const N = $ < 4 || $ === 7 ? 0 : $ < 6 ? 5 : -5, B = [N, N + 7, N + 12, N + 16].map((Mt) => 50 + Mt + R), w = 50 + (N === 5 ? -7 : N), J = $ === 7 && !d && (c || S % 16 === 15);
        c ? (d || (I(0, "cornu", w, 1.7, 0.32), J || I(2, "cornu", w + 7, 1.7, 0.26)), i() < L + 0.3 && (_(1, B.slice(1), 0.35), _(3, B.slice(1), 0.35))) : (($ === 0 || !d && $ >= 4 && $ !== 5) && I(0, "cornu", w, $ === 0 ? 15.5 : $ === 4 ? 7.5 : 3.7, 0.28), i() < L + 0.2 && _(0, B, 0.4), i() < L && I(2, "kithara", B[2], 1, 0.35));
        const it = (Mt, zt) => I(Mt, "march", 55, 0.5, zt);
        if (d ? I(0, "drum", 38, 1, 0.6) : c ? (I(0, "drum", 38, 1, 0.75), I(2, "drum", 38, 1, 0.6), it(1, 0.5), it(3, 0.5), $ === 3 || $ === 7 ? [3.25, 3.5, 3.75].forEach((Mt, zt) => it(Mt, 0.3 + zt * 0.08)) : i() < 0.5 && it(3.5, 0.3)) : (I(0, "drum", 38, 1, 0.6), i() < L && it(2, 0.3)), J) {
          const Mt = z === "tuba" ? "cornu" : "tuba";
          [57, 62, 66, 69].forEach((zt, qt) => I(1 + qt * 0.5, Mt, zt - (Mt === "cornu" ? 12 : 0), qt === 3 ? 1.3 : 0.4, 0.48));
        }
      } else {
        const N = $ < 4 || $ === 7 ? 0 : $ < 6 ? 5 : 7, B = [N, N + 4, N + 7].map((J) => 50 + J), w = z === "hydraulis";
        $ % 2 === 0 && !d && B.forEach((J) => I(0, "hydraulis", J, 7.6, w ? 0.45 : 0.6)), $ % 4 === 0 && I(0, "hydraulis", 38 + N, 15.6, d ? 0.5 : 0.7), !c && ($ === 0 || $ === 4) && !d && z !== "choir" && I(0, "choir", 62 + N, 7.5, 0.7), c ? (I(0, "tymp", 45, 1, 0.8), I(2, "tymp", 45, 1, 0.6), I(1, "march", 55, 0.5, 0.45), I(3, "march", 55, 0.5, 0.45), $ === 0 && !d && I(0, "cymbal", 0, 1, 0.8)) : (I(0, "tymp", 45, 1, d ? 0.5 : 0.65), $ === 7 && !d && I(3, "cymbal", 0, 1, 0.5));
      }
    }
  }), { bpm: h, beats: x.length * 4, notes: f };
}
class Zm {
  constructor() {
    v(this, "base", null);
    v(this, "tens", null);
    v(this, "batt", null);
    v(this, "queue", []);
    v(this, "qi", 0);
    v(this, "mode", "off");
    v(this, "pieceEnd", 0);
    v(this, "nextStart", 0);
    v(this, "pieceN", 0);
    v(this, "seed", 1);
    v(this, "tension", 0);
    v(this, "battle", 0);
    v(this, "layerT", 0);
    v(this, "getEra", () => 0);
    v(this, "getSeason", () => 0);
    st.ready(() => {
      const t = st.ctx, a = st.out("music");
      this.base = t.createGain(), this.tens = t.createGain(), this.batt = t.createGain();
      for (const s of [this.base, this.tens, this.batt]) s.connect(a);
      this.tens.gain.value = this.batt.gain.value = 0, setInterval(() => this.tick(), 200), this.mode === "menu" && this.startMenu();
    });
  }
  /** tela inicial: o tema em laço */
  menu() {
    this.mode !== "menu" && (this.mode = "menu", this.startMenu());
  }
  startMenu() {
    st.ctx && (this.clear(), this.enqueue(Br(), st.now + 0.4));
  }
  /** partida: depois de uns segundos, as peças da era, com silêncio entre elas */
  game(t, a) {
    this.getEra = t, this.getSeason = a, this.mode = "game", this.pieceN = 0, this.seed = (Date.now() & 65535) + 1, st.ctx && (this.clear(), this.nextStart = st.now + 6);
  }
  stop() {
    this.mode = "off", this.clear();
  }
  /** página de escuta: toca uma peça de uma era agora (kind 0 calma, 1 animada, 2 calma), sem silêncio antes */
  preview(t, a, s) {
    this.mode = "game", this.getEra = () => t, this.getSeason = () => s, this.pieceN = a, this.seed = 7, st.ctx && (this.clear(), this.nextStart = st.now + 0.5);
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
    const t = st.now;
    this.queue = [], this.qi = 0, this.pieceEnd = t, this.base && (this.base.gain.cancelScheduledValues(t), this.base.gain.setValueAtTime(this.base.gain.value, t), this.base.gain.linearRampToValueAtTime(0, t + 0.6), this.base.gain.linearRampToValueAtTime(1, t + 1.6));
  }
  enqueue(t, a) {
    const s = 60 / t.bpm;
    for (const o of t.notes) this.queue.push({ t: a + o.b * s, n: o, spb: s, out: "base" });
    this.queue.sort((o, i) => o.t - i.t), this.qi = 0, this.pieceEnd = a + t.beats * s;
  }
  tick() {
    if (!st.running || !this.base) return;
    const t = st.now, a = t + 1.2;
    if (this.qi >= this.queue.length) {
      if (this.mode === "menu" && t > this.pieceEnd - 0.5) this.enqueue(Br(), Math.max(t + 0.2, this.pieceEnd + 3));
      else if (this.mode === "game" && t >= this.nextStart - 0.5) {
        const o = Tc(this.getEra(), this.pieceN % 3, this.getSeason(), this.seed + this.pieceN);
        this.pieceN++, this.enqueue(o, Math.max(t + 0.2, this.nextStart)), this.nextStart = this.pieceEnd + 60 + (this.seed * 7 + this.pieceN * 31) % 90;
      }
    }
    for (; this.qi < this.queue.length && this.queue[this.qi].t < a; ) {
      const o = this.queue[this.qi++];
      o.t >= t - 0.05 && $c(st.ctx, this.base, Math.max(o.t, t), o.n, o.spb);
    }
    const s = st.ctx;
    if (this.tens.gain.setTargetAtTime(this.mode === "game" ? this.tension : 0, t, 1.2), this.batt.gain.setTargetAtTime(this.mode === "game" ? this.battle : 0, t, this.battle > 0.05 ? 0.4 : 2.5), this.mode === "game" && (this.tension > 0.02 || this.battle > 0.02)) {
      const o = 0.7142857142857143;
      for (this.layerT < t && (this.layerT = t + 0.05); this.layerT < a; ) {
        const i = this.layerT, r = Math.round(i / o % 4);
        this.tension > 0.02 && ea(s, this.tens, i, wt(33), 0.8), this.battle > 0.02 && (ea(s, this.batt, i, wt(r % 2 ? 43 : 38), 0.9), ea(s, this.batt, i + o / 2, wt(48), 0.55), fo(s, this.batt, i + o / 4, 0.8), fo(s, this.batt, i + o * 0.75, 0.8)), this.layerT += o;
      }
    }
  }
  /** vinhetas curtas (canal de avisos): nova era, vitória, derrota */
  stinger(t, a = 0) {
    const s = st.ctx, o = st.out("alert");
    !s || !o || !st.voice(3) || (st.duck(0.7, 3.5), Cc(s, o, s.currentTime + 0.05, t, a));
  }
}
function Cc(e, t, a, s, o = 0) {
  if (s === "age" && o === 3)
    return [[0, 0, 0.7], [0.24, 1, 0.4], [0.36, 1, 0.45], [0.48, 0, 0.75], [0.6, 1, 0.45], [0.66, 1, 0.5], [0.72, 1, 0.55], [0.78, 1, 0.6]].forEach(([i, r, n]) => ns(e, t, a + i, wt(45), n, r === 1)), kc(e, t, a + 0.86, wt(50), 2.6, 1), [[69, 0.86, 0.3], [70, 1.18, 0.14], [69, 1.34, 0.14], [67, 1.5, 0.14], [69, 1.66, 0.3], [74, 2, 1.3]].forEach(([i, r, n]) => cn(e, t, a + r, wt(i), n, 1)), [50, 57, 62, 66].forEach((i, r) => Mc(e, t, a + 2 + r * 0.04, wt(i), 0.9)), ns(e, t, a + 2, wt(45), 0.9), ai(e, t, a + 2, wt(74), 0.8), 3.6;
  if (s === "age" && o >= 5) {
    for (let i = 0; i < 8; i++) ns(e, t, a + i * 0.07, wt(45), 0.35 + i * 0.06);
    return dn(e, t, a + 0.6, 0.9), [50, 54, 57, 62].forEach((i) => Ac(e, t, a + 0.6, wt(i), 2.6, 0.75)), [[62, 0.6, 0.3], [66, 0.95, 0.3], [69, 1.3, 0.4], [74, 1.8, 1.2]].forEach(([i, r, n]) => xi(e, t, a + r, wt(i), n, 0.75)), Rr(e, t, a + 1.8, wt(66), 1.6, 0.8), Rr(e, t, a + 1.8, wt(62), 1.6, 0.6), ns(e, t, a + 1.8, wt(45), 0.9), 3.8;
  }
  if (s === "age" && o >= 4) {
    for (let i = 0; i < 7; i++) oi(e, t, a + i * 0.08, wt(55), 0.35 + i * 0.07);
    return ea(e, t, a + 0.56, wt(38), 0.8), si(e, t, a + 0.56, wt(50), 1, 0.65), [[62, 0.56, 0.13], [62, 0.74, 0.13], [62, 0.92, 0.13], [69, 1.1, 0.5], [66, 1.72, 0.13], [69, 1.9, 0.13], [74, 2.08, 1.1]].forEach(([i, r, n]) => xi(e, t, a + r, wt(i), n, 0.8)), oi(e, t, a + 1.72, wt(55), 0.5), oi(e, t, a + 1.9, wt(55), 0.55), ea(e, t, a + 2.08, wt(38), 0.9), si(e, t, a + 2.08, wt(50), 1.2, 0.65), si(e, t, a + 2.08, wt(57), 1.2, 0.5), 3.5;
  }
  if (s === "age") {
    for (let r = 0; r < 6; r++) ea(e, t, a + r * 0.12, wt(38 + r % 2 * 5), 0.5 + r * 0.08);
    return [0, 4, 7, 12].map((r) => mo + r + (o >= 2 ? 0 : -12)).forEach((r, n) => o >= 2 ? qr(e, t, a + 0.75 + n * 0.22, wt(r - 12), 0.3, 1.4) : uo(e, t, a + 0.75 + n * 0.2, wt(r + 12), 0.3, 1.2)), o >= 2 ? ai(e, t, a + 1.6, wt(74), 1.2) : ea(e, t, a + 1.6, wt(38), 1), 3.6;
  }
  if (s === "victory") {
    [0, 4, 7, 12, 7, 12].forEach((i, r) => qr(e, t, a + r * 0.25, wt(50 + i), r === 5 ? 1.2 : 0.22, 1.3));
    for (let i = 0; i < 8; i++) ea(e, t, a + i * 0.125, wt(38 + i % 2 * 5), 0.7);
    return ai(e, t, a + 1.3, wt(74), 1.3), 3.3;
  }
  return [12, 10, 7, 5, 3, 0].forEach((i, r) => uo(e, t, a + r * 0.35, wt(mo + i), r === 5 ? 1.4 : 0.32, 0.9)), ea(e, t, a + 2.1, wt(38), 0.6), 3.5;
}
const ze = new Zm(), Vo = { theme: Br, eraPiece: Tc, play: $c, stingerAt: Cc };
class Sc {
  constructor() {
    v(this, "loops", {});
    v(this, "wf", null);
    v(this, "t", null);
    v(this, "next", {});
    v(this, "seed", 1);
  }
  start() {
    const t = st.ctx, a = st.out("amb");
    if (!t || !a || this.loops.wind) return;
    const s = (o, i) => {
      const r = t.createGain();
      r.gain.value = 0, r.connect(a), this.loops[o] = { g: r, stop: i(r) };
    };
    s("wind", (o) => {
      const i = Wo(t), r = t.createBiquadFilter();
      r.type = "lowpass", r.frequency.value = 380, r.Q.value = 0.6, this.wf = r;
      const n = t.createOscillator(), l = t.createGain();
      n.frequency.value = 0.07, l.gain.value = 220, n.connect(l).connect(r.frequency);
      const c = t.createGain(), d = t.createOscillator(), h = t.createGain();
      return c.gain.value = 0.75, d.frequency.value = 0.11, h.gain.value = 0.25, d.connect(h).connect(c.gain), i.connect(r).connect(c).connect(o), n.start(), d.start(), () => {
        i.stop(), n.stop(), d.stop();
      };
    }), s("water", (o) => {
      const i = Wo(t), r = t.createBiquadFilter();
      r.type = "bandpass", r.frequency.value = 700, r.Q.value = 0.9;
      const n = t.createGain(), l = t.createOscillator(), c = t.createGain();
      return n.gain.value = 0.8, l.frequency.value = 0.4, c.gain.value = 0.2, l.connect(c).connect(n.gain), i.connect(r).connect(n).connect(o), l.start(), () => {
        i.stop(), l.stop();
      };
    }), s("fire", (o) => {
      const i = Wo(t), r = t.createBiquadFilter();
      return r.type = "lowpass", r.frequency.value = 170, i.connect(r).connect(o), () => i.stop();
    }), s("market", (o) => {
      const i = Wo(t), r = t.createBiquadFilter();
      r.type = "bandpass", r.frequency.value = 600, r.Q.value = 3;
      const n = t.createOscillator(), l = t.createGain();
      return n.frequency.value = 3.3, l.gain.value = 250, n.connect(l).connect(r.frequency), i.connect(r).connect(o), n.start(), () => {
        i.stop(), n.stop();
      };
    }), s("insects", (o) => {
      const i = t.createOscillator();
      i.type = "triangle", i.frequency.value = 4300;
      const r = t.createGain(), n = t.createOscillator(), l = t.createGain();
      r.gain.value = 0.5, n.frequency.value = 32, l.gain.value = 0.5, n.connect(l).connect(r.gain);
      const c = t.createGain(), d = t.createOscillator(), h = t.createGain();
      return c.gain.value = 0.5, d.frequency.value = 0.3, h.gain.value = 0.5, d.connect(h).connect(c.gain), i.connect(r).connect(c).connect(o), i.start(), n.start(), d.start(), () => {
        i.stop(), n.stop(), d.stop();
      };
    });
  }
  stop() {
    const t = st.now;
    for (const a in this.loops) {
      const s = this.loops[a];
      s.g.gain.setTargetAtTime(0, t, 0.3), setTimeout(() => {
        try {
          s.stop();
        } catch {
        }
      }, 1500);
    }
    this.loops = {}, this.wf = null;
  }
  /** novos alvos (4 vezes por segundo): as camadas vão até eles devagar */
  set(t) {
    this.t = t;
    const a = st.now, s = this.loops;
    if (!s.wind) return;
    const o = t.season, i = Math.min(1, Math.max(0, (t.zoom - 20) / 60)), r = {
      wind: ([0.32, 0.22, 0.48, 0.7][o] ?? 0.3) * (0.6 + i * 0.6),
      water: t.water * 0.6 * (1 - i * 0.5),
      fire: t.fire * 0.5,
      market: t.market * (t.fair ? 0.12 : 0.06),
      insects: o === 1 ? 0.012 * (1 - i * 0.5) : 0
    };
    for (const n in r) s[n]?.g.gain.setTargetAtTime(r[n], a, 1);
    this.wf && this.wf.frequency.setTargetAtTime(o === 3 ? 700 : 380, a, 2);
  }
  /** sons de vez em quando */
  tick() {
    const t = this.t, a = st.ctx, s = st.out("amb");
    if (!t || !a || !s || !st.running) return;
    const o = a.currentTime, i = t.season, r = () => (this.seed = this.seed * 16807 % 2147483647, this.seed / 2147483647), n = (d, h) => (this.next[d] ?? 0) > o ? !1 : (this.next[d] = o + h(), !0), l = 1 - Math.min(1, Math.max(0, (t.zoom - 20) / 70)), c = [0.9, 0.6, 0.25, 0][i] * (0.4 + t.trees * 0.6);
    c > 0.05 && n("bird", () => 1.5 + r() * 4 / c) && Ir(a, s, o + 0.05, 0.9 * l + 0.3, 1 + Math.floor(r() * 90)), i === 3 && n("crow", () => 9 + r() * 14) && Ke["animal.crow"](a, s, o + 0.05, 0.6), i === 2 && t.trees > 0.2 && n("leaves", () => 2 + r() * 4) && Ke["work.rustle"](a, s, o + 0.05, 0.6 * l), t.fire > 0.05 && n("crackle", () => 0.08 + r() * 0.35) && Ke["stone.hit"](a, s, o + 0.02, 0.18 * t.fire * (0.5 + r())), t.forge > 0.05 && n("forge", () => 1.1 + r() * 1.2) && Ke["work.pickMetal"](a, s, o + 0.02, 0.8 * t.forge), t.pens > 0.05 && n("sheep", () => 6 + r() * 10) && Ke["animal.sheep"](a, s, o + 0.05, 0.9 * t.pens), t.stables > 0.05 && n("horse", () => 9 + r() * 12) && Ke["animal.horse"](a, s, o + 0.05, 0.8 * t.stables);
  }
}
const Is = (e, t, a) => Math.max(t, Math.min(a, e)), Qm = { arrow: "bow", stone: "sling", bolt: "scorpio", boulder: "ballista" }, F0 = {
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
}, N0 = /* @__PURE__ */ new Map(), Dr = {};
function ki(e, t = 1, a = 0, s = "sfx", o = 0.07) {
  const i = st.ctx, r = st.out(s), n = Ke[e];
  if (!i || !r || !n || !st.running || t < 0.01) return;
  const l = i.currentTime;
  if ((N0.get(e) ?? -9) > l - o || !st.voice(0.35)) return;
  N0.set(e, l), Dr[e] = (Dr[e] ?? 0) + 1;
  let c = r;
  if (a && i.createStereoPanner) {
    const d = i.createStereoPanner();
    d.pan.value = Is(a, -1, 1), d.connect(r), c = d;
  }
  n(i, c, l + 0.01, Is(t, 0, 1.2));
}
const Ze = (e) => st.whenRunning(() => ki(e, 1, 0, "ui", 0.04));
class tp {
  // avisos esperando a vez (hora do som)
  constructor(t, a, s) {
    v(this, "amb", new Sc());
    v(this, "t", 0);
    v(this, "slow", 0);
    v(this, "raidUntil", 0);
    v(this, "animalT", 0);
    v(this, "avisoAt", 0);
    v(this, "fila", []);
    this.w = t, this.me = a, this.cam = s, st.setScene("game"), ze.game(() => t.players[a].era, () => t.season), Qe.emit = (o, i, r, n) => this.at(o, i, r, n), st.ready(() => this.amb.start());
  }
  dispose() {
    Qe.emit = () => {
    }, this.amb.stop();
  }
  /** som do mundo na posição (x, z): só perto da câmera e fora da névoa; volume pela distância, lado pela tela */
  at(t, a, s, o = 1) {
    if (!st.running) return;
    const i = this.w, r = i.size, n = Math.floor(a), l = Math.floor(s);
    if (n < 0 || l < 0 || n >= r || l >= r || !i.vis[this.me][l * r + n]) return;
    const c = this.cam, d = a - c.x, h = s - c.z, f = Math.hypot(d, h), u = Is(1 - f / 22, 0, 1), m = Is(1.25 - c.dist / 70, 0.3, 1);
    if (u < 0.05) return;
    const b = (d * Math.cos(c.yaw) - h * Math.sin(c.yaw)) / 12;
    ki(t, o * u * u * m, b);
  }
  /** aviso (ouve-se de qualquer lugar); os importantes abaixam a música um pouco. Um de cada vez: o seguinte espera 1,3 s, e todos
   *  esperam a vinheta de uma era nova acabar (na virada do mês chegam juntos feira, festival e primavera; na Fundação de Roma,
   *  a vinheta, a prata e o censo). A mensagem na tela aparece na hora do mesmo jeito */
  aviso(t) {
    const a = st.now;
    if (st.running && this.avisoAt > a && this.fila.length < 4) {
      this.fila.push({ id: t, at: this.avisoAt }), this.avisoAt += 1.3;
      return;
    }
    this.tocaAviso(t), this.avisoAt = Math.max(this.avisoAt, a + 1.3);
  }
  tocaAviso(t) {
    ki(t, 1, 0, "alert", 0.5), (t === "horn" || t === "drums.war" || t === "gong") && st.duck();
  }
  onEvents(t) {
    const a = this.w, s = a.size;
    for (const o of t) switch (o.t) {
      case "proj":
        this.at(o.h !== void 0 ? "tower" : Qm[o.kind] ?? "throw", o.x0 / 256, o.z0 / 256);
        break;
      case "death": {
        const i = o.x / 256, r = o.z / 256;
        this.at(o.kind >= bt ? "crash" : o.owner === Nt ? "fall.animal" : "puff", i, r);
        break;
      }
      case "built":
        a.alive[o.e] && this.at("built", a.x[o.e] / 256, a.z[o.e] / 256);
        break;
      case "trained":
        a.alive[o.e] && a.owner[o.e] === this.me && this.at("trained", a.x[o.e] / 256, a.z[o.e] / 256, 0.8);
        break;
      case "tree":
        this.at("tree.fall", o.k % s + 0.5, Math.floor(o.k / s) + 0.5);
        break;
      case "res":
        a.resKind[o.k] === 0 && this.at("res.crumble", o.k % s + 0.5, Math.floor(o.k / s) + 0.5);
        break;
      case "age":
        o.player === this.me && (ze.stinger("age", o.era), st.running && (this.avisoAt = Math.max(this.avisoAt, st.now + 3.4)));
        break;
      case "end":
        ze.stinger(this.w.resultadoDe(this.me, o));
        break;
      // M6: o time vencedor
      case "msg": {
        if (o.player !== this.me) break;
        const i = o.key.split(".")[0];
        F0[i] && this.aviso(F0[i]), i === "raidSoon" && (this.raidUntil = this.w.tick + 400);
        break;
      }
    }
  }
  /** a cada quadro: ambiente pela câmera, sons de bichos por perto, camadas da música */
  update(t, a) {
    for (st.setPaused(a); st.running && this.fila.length && this.fila[0].at <= st.now; ) this.tocaAviso(this.fila.shift().id);
    if (this.t += t, (this.slow -= t) > 0 || (this.slow = 0.25, !st.running)) return;
    const s = this.w, o = this.me, i = s.size, r = this.cam, n = r.x, l = r.z, c = s.vis[o];
    let d = 0, h = 0, f = 0;
    for (let T = -8; T <= 8; T += 2) for (let C = -8; C <= 8; C += 2) {
      const S = Math.floor(n + C), P = Math.floor(l + T);
      if (S < 0 || P < 0 || S >= i || P >= i) continue;
      const q = P * i + S;
      f++;
      const O = s.map.terrain[q];
      (O === wa || O === ja) && d++, s.map.tree[q] && h++;
    }
    let u = 0, m = 0, b = 0, y = 0, k = 0, M = 0, x = 0;
    const z = [];
    for (let T = 0; T < s.top; T++) {
      if (!s.alive[T]) continue;
      const C = s.x[T] / 256, S = s.z[T] / 256, P = Math.hypot(C - n, S - l);
      if (P > 18 || !c[Math.floor(S) * i + Math.floor(C)] && s.owner[T] !== o) continue;
      const q = Is(1 - P / 16, 0, 1);
      if (s.kind[T] >= bt) {
        if (!s.done[T]) continue;
        const O = dt[s.kind[T] - bt].key;
        O === "center" || O === "camp" ? u = Math.max(u, q) : O === "forge" ? m = Math.max(m, q) : O === "market" ? b = Math.max(b, q) : O === "pen" ? y = Math.max(y, q) : O === "stable" && (k = Math.max(k, q));
      } else if (s.kind[T] < j.length) {
        s.owner[T] === Nt ? P < 14 && z.push(T) : s.task[T] === Yt && (M++, s.owner[T] === o && x++);
        const O = j[s.kind[T]].key;
        (O === "horseman" || O === "eques") && (k = Math.max(k, q * 0.5));
      }
    }
    if (this.amb.set({ season: s.season, zoom: r.dist, water: f ? Math.min(1, d / f * 3) : 0, fire: u, market: b, fair: s.fair, forge: m, pens: y, stables: k, trees: f ? Math.min(1, h / f * 2) : 0 }), this.amb.tick(), z.length && (this.animalT -= 0.25) <= 0) {
      const T = z[Math.floor(this.t * 7.7 % z.length)], C = j[s.kind[T]].key, S = C === "wolf" ? s.season === 3 ? "animal.howl" : "animal.wolf" : `animal.${C}`;
      Ke[S] && this.at(S, s.x[T] / 256, s.z[T] / 256, C === "wolf" && s.season === 3 ? 0.6 : 0.8), this.animalT = 5 + this.t * 13 % 7;
    }
    let A = s.tick < this.raidUntil;
    if (!A && Math.floor(this.t * 4) % 4 === 0) {
      const T = s.players[o];
      for (let C = 0; C < s.top && !A; C++) if (s.isUnit(C) && s.owner[C] !== o && s.owner[C] !== Nt && (s.owner[C] === Se || s.hostile(o, s.owner[C]))) {
        const S = s.x[C] / 256 - T.start.x, P = s.z[C] / 256 - T.start.z;
        S * S + P * P < 196 && (A = !0);
      }
    }
    ze.setTension(A ? 0.6 : 0), ze.setBattle(x > 0 ? Is((M - 1) / 8, 0.3, 1) : 0);
  }
}
const w0 = "origines_opts", ep = 4500, de = (e) => e.replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]);
class ap {
  // partida online
  constructor(t) {
    v(this, "root");
    v(this, "screen", null);
    v(this, "rivals", 3);
    v(this, "diff", 1);
    v(this, "regras", "normal");
    v(this, "dicaRegras", null);
    // a explicação aberta (segurou o botão)
    v(this, "amigoOn", !1);
    v(this, "convite", null);
    v(this, "codigo", "");
    v(this, "amigoMsg", "");
    v(this, "amigoBusy", !1);
    v(this, "escolhendoPapel", !1);
    // "Convidar um amigo" tocado: falta escolher o papel do amigo
    v(this, "onlineOn", !1);
    v(this, "codigoPartida", "");
    v(this, "partidaMsg", "");
    v(this, "partidaBusy", !1);
    v(this, "vagaEscolhida", -1);
    v(this, "autoFim", 0);
    this.act = t, this.root = document.getElementById("menus");
    try {
      const s = JSON.parse(localStorage.getItem(w0) ?? "{}");
      s.rivals >= 1 && s.rivals <= 3 && (this.rivals = s.rivals), s.diff >= 0 && s.diff <= 2 && (this.diff = s.diff), s.regras === "beta" && (this.regras = "beta");
    } catch {
    }
    tc(() => this.render());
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
  showPause(t, a, s, o, i = !1) {
    this.screen = { k: "pause", minutes: t, quality: a, saved: "", owner: s, acc: o, beta: i }, this.render();
  }
  /** a conta mudou (entrou, saiu ou o jogo passou para a conta): redesenha a pausa */
  updatePause(t, a, s) {
    this.screen?.k === "pause" && (this.screen.owner = t, this.screen.acc = a, s && (this.screen.saved = s), this.render());
  }
  showEnd(t, a, s, o, i, r, n = !0, l) {
    this.screen = { k: "end", result: t, minutes: a, era: s, online: o, fim: i, premio: r, auto: n && !!i && !!r, desc: l }, this.render();
  }
  /** D43: as estatísticas da partida (do cartão de vitória/derrota, sozinho depois de uns segundos, ou do menu olhando) */
  showEstat(t, a, s, o = !1) {
    this.screen = { k: "estat", fim: t, premio: a, estado: { aba: "resumo", serie: 1, tabela: !1 }, rotulo: s, olhar: o }, this.render();
  }
  abrirEstat() {
    const t = this.screen;
    t?.k !== "end" || !t.fim || !t.premio || (t.auto = !1, this.showEstat(t.fim, t.premio, g(this.fimKey(t))));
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
    const s = this.root.querySelector("#amigo-msg");
    s && (s.textContent = t);
    const o = this.root.querySelector("#btn-entrar-codigo");
    o && (o.disabled = a || !da.test(this.codigo));
  }
  /** abre a tela inicial já no passo "Entrar no jogo de um amigo" (depois de um erro, por exemplo) */
  showStartAmigo(t) {
    this.screen = { k: "start", info: t, step: "amigo" }, this.render();
  }
  /** o menu de quem está no jogo de um amigo */
  showGuest(t, a, s = null) {
    this.screen = { k: "guest", nome: t, quality: a, papel: s }, this.render();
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
    const s = this.root.querySelector("#partida-msg");
    s && (s.textContent = t);
    const o = this.root.querySelector("#btn-entrar-partida");
    o && (o.disabled = a || !da.test(this.codigoPartida));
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
    const s = (r) => {
      this.dicaRegras = r, a.innerHTML = this.textoRegras(r), a.hidden = !1;
    };
    let o = 0, i = !1;
    this.root.querySelectorAll("[data-regras]").forEach((r) => {
      const n = r.dataset.regras;
      r.onpointerdown = () => {
        i = !1, clearTimeout(o), o = window.setTimeout(() => {
          i = !0, s(n);
        }, 450);
      };
      const l = () => clearTimeout(o);
      r.onpointerup = l, r.onpointercancel = l, r.onpointerleave = l, r.oncontextmenu = (c) => c.preventDefault(), r.onclick = () => {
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
    return `<p class="acct-k">${g(`regras.${t}.t`)}</p><ul>${a.map((s) => `<li>${g(`regras.${t}.l${s}`)}</li>`).join("")}</ul>`;
  }
  /** a sala de espera: as vagas com a cor de cada tribo; no 2 contra 2, em dois times */
  vagas(t, a) {
    const s = yi[t.modo] ?? yi[1], o = (r) => {
      const n = t.vagas[r] ?? "", l = r === t.eu;
      return `<button data-vaga="${r}" class="vaga${n ? "" : " cpu"}" style="--cor:${Gr[r]}" aria-pressed="${this.vagaEscolhida === r}"${a ? "" : ' tabindex="-1"'}><i class="cor" aria-hidden="true"></i><span>${n ? de(n) : g("sala.computador")}</span>${l ? `<small>${g("sala.voce")}</small>` : ""}</button>`;
    }, i = Array.from({ length: s.vagas }, (r, n) => n);
    return t.modo !== 2 ? `<div class="vagas">${i.map(o).join("")}</div>` : `<div class="vagas times">${[0, 1].map((r) => `<div class="time"><p class="acct-k">${g("sala.time", { n: r + 1 })}</p>${i.filter((n) => s.times[n] === r).map(o).join("")}</div>`).join("")}</div>`;
  }
  /** na pausa do anfitrião: convidar um amigo, o código e quem está jogando junto */
  pauseFriend(t) {
    if (!this.amigoOn || t === "off" || t === "loading") return "";
    const a = this.convite, s = (i) => `<b>${de(i)}</b>`;
    if (!t.logado) return `<p class="muted small">${g("amigo.semConta")}</p>`;
    if ((!a || a.estado === "erro") && this.escolhendoPapel) {
      const i = (r, n) => `<button id="btn-papel-${r}" class="big papel">${kt(n)}<span>${g(`papel.${r}`)}<small>${g(`papel.${r}.d`)}</small></span></button>`;
      return `<div class="acct on papeis"><p class="acct-l">${g("papel.pergunta")}</p><p class="acct-s">${g("papel.regra")}</p>${i("logistica", "villager")}${i("combate", "army")}<button id="btn-papel-voltar" class="link">${g("papel.voltar")}</button></div>`;
    }
    if (!a || a.estado === "erro") return `${a ? `<p class="saved fail">${g("amigo.erroCriar")}</p>` : ""}<button id="btn-convidar-amigo" class="big">${kt("amigo")}<span>${g("amigo.convidar")}</span></button><p class="muted small">${g("amigo.convidar.d")}</p>`;
    if (a.estado === "criando") return `<p class="muted">${g("amigo.criando")}</p>`;
    const o = a.papel ? `<p class="acct-s papeis-l">${g("papel.dele", { papel: s(g(`papel.${a.papel}`)) })} · ${g("papel.seu", { papel: s(g(`papel.${Oi(a.papel)}`)) })}</p>` : "";
    return `<div class="acct on convite"><p class="acct-k">${g("amigo.codigo")}</p><p class="codigo" aria-label="${de((a.codigo ?? "").split("").join(" "))}">${de(a.codigo ?? "")}</p>
      ${a.estado === "junto" ? `<p class="acct-l">${g("amigo.jogando", { name: s(a.nome ?? "") })}</p>` : `<p class="acct-s">${g("amigo.instrucoes")}</p><p class="acct-l">${g("amigo.esperando")}</p>`}
      ${o}${a.papel ? `<button id="btn-trocar-papeis" class="acct-btn">${g("papel.trocar")}</button>` : ""}
      <button id="btn-encerrar-convite" class="acct-btn">${g("amigo.encerrar")}</button></div>`;
  }
  soundRows() {
    return ["music", "sfx", "amb"].map((t) => `<div class="opt"><div class="opt-l">${g(`snd.${t}`)}</div><div class="seg">${[0, 1, 2, 3].map((a) => `<button data-${{ music: "musica", sfx: "efeitos", amb: "ambiente" }[t]}="${a}" aria-pressed="${st.opts[t] === a}">${g(`snd.l${a}`)}</button>`).join("")}</div></div>`).join("");
  }
  lang() {
    return `<div class="seg" role="group" aria-label="${g("lang.label")}"><button id="btn-idioma-en" aria-pressed="${Fe() === "en"}">EN</button><button id="btn-idioma-pt" aria-pressed="${Fe() === "pt"}">PT</button></div>`;
  }
  /** na pausa: em que conta este jogo está sendo salvo (fora do site, nada) */
  pauseAccount(t, a) {
    if (a === "off" || a === "loading") return "";
    const s = a.logado ? a.apelido ?? "" : "", o = (r) => `<b>${de(r)}</b>`, i = `<button id="btn-entrar-conta-pausa" class="acct-btn strong">${g("acct.pauseLogin")}</button>`;
    return t && t === s ? `<div class="acct on small"><p class="acct-l">${g("acct.pauseAccount", { name: o(s) })}</p></div>` : t ? `<div class="acct small warn"><p class="acct-l">${g("acct.pauseOther", { name: o(t) })}</p>${s ? `<button id="btn-perfil-conta-pausa" class="acct-btn">${g("acct.switch")}</button>` : i}</div>` : s ? `<div class="acct on small"><p class="acct-l">${g("acct.pauseAdopt", { name: o(s) })}</p></div>` : `<div class="acct small"><p class="acct-l">${g("acct.pauseNone")}</p>${i}</div>`;
  }
  render() {
    const t = this.screen, a = this.root;
    if (clearTimeout(this.autoFim), a.dataset.open = String(!!t), a.dataset.screen = t?.k ?? "", !t) {
      a.innerHTML = "";
      return;
    }
    if (t.k === "start") {
      const { acc: n, save: l, other: c } = t.info, d = typeof n == "object" && n.logado ? n.apelido ?? "" : "", h = (z) => `<b>${de(z)}</b>`, f = l ? l.adopt ? g("save.adopt", { name: h(d) }) : d ? g("save.inAccount", { name: h(d) }) : g("save.deviceOnly") : "", u = n === "off" ? "" : n === "loading" ? `<div class="acct"><p class="acct-l">${g("acct.checking")}</p></div>` : n.logado ? `<div class="acct on"><p class="acct-k">${g("acct.yours")}</p><p class="acct-name">${de(d)}</p><p class="acct-l">${g(t.info.pending ? "acct.looking" : "acct.savesHere")}</p>
            <button id="btn-perfil-conta" class="acct-btn">${g("acct.switch")}</button></div>` : `<div class="acct"><p class="acct-k">${g("acct.none")}</p><p class="acct-l">${g("acct.deviceOnly")}</p>
            <button id="btn-entrar-conta" class="acct-btn strong">${g("acct.login")}</button>
            ${c ? `<p class="acct-s">${g("acct.otherHint", { name: h(c) })}</p>` : `<p class="acct-s">${g("acct.why")}</p>`}</div>`, m = n !== "loading" && !t.info.pending, b = `${u}
        ${m && l ? `<button id="btn-continuar" class="big primary">${g("menu.continue")}<small>${g("menu.saved", { era: g(`era.${l.meta.era}`), y: l.meta.year, r: l.meta.rivals })}${l.meta.regras === "beta" ? ` · ${g("regras.salvo")}` : ""}</small><small class="where">${f}</small></button>` : ""}
        <button id="btn-novo-jogo" class="big${m && l ? "" : " primary"}">${g("menu.new")}</button>
        ${this.amigoOn && n !== "off" ? `<button id="btn-entrar-amigo" class="big">${kt("amigo")}<span>${g("amigo.entrar")}</span></button>` : ""}
        ${this.onlineOn && n !== "off" ? `<button id="btn-jogar-online" class="big">${kt("online")}<span>${g("online.jogar")}</span></button>` : ""}
        <button id="btn-medalhas" class="big">${kt("medalha")}<span>${g("btn.medalhas")}</span></button>`, y = `<p class="acct-k">${g("online.jogar")}</p>
        ${d ? `<p class="acct-s">${g("online.jogar.d")}</p>
          <button id="btn-criar-partida" class="big primary"${this.partidaBusy ? " disabled" : ""}>${kt("online")}<span>${g("online.criar")}</span></button>
          <p class="acct-l">${g("online.digite")}</p>
          <input id="codigo-partida" class="codigo-in" maxlength="4" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-label="${g("online.digite")}" value="${de(this.codigoPartida)}">
          <button id="btn-entrar-partida" class="big"${this.partidaBusy || !da.test(this.codigoPartida) ? " disabled" : ""}>${g("online.entrarBtn")}</button>
          <p class="acct-s" id="partida-msg" aria-live="polite">${de(this.partidaMsg)}</p>` : `<p class="acct-l">${g("online.semConta")}</p><button id="btn-entrar-conta" class="acct-btn strong">${g("acct.login")}</button>`}
        <button id="btn-voltar-inicio" class="link">${g("menu.back")}</button>`, k = `<p class="acct-k">${g("amigo.entrar")}</p>
        ${d ? `<p class="acct-l">${g("amigo.digite")}</p>
          <input id="codigo-amigo" class="codigo-in" maxlength="4" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-label="${g("amigo.codigoCampo")}" value="${de(this.codigo)}">
          <button id="btn-entrar-codigo" class="big primary"${this.amigoBusy || !da.test(this.codigo) ? " disabled" : ""}>${g("amigo.entrarBtn")}</button>
          <p class="acct-s" id="amigo-msg" aria-live="polite">${de(this.amigoMsg)}</p>` : `<p class="acct-l">${g("amigo.semConta")}</p><button id="btn-entrar-conta" class="acct-btn strong">${g("acct.login")}</button>`}
        <button id="btn-voltar-inicio" class="link">${g("menu.back")}</button>`, x = `${n === "off" ? "" : `<p class="muted small">${d ? g("new.inAccount", { name: h(d) }) : g("new.deviceOnly")}${l && !l.adopt ? " " + g("new.replaces") : ""}</p>`}<div class="opt"><div class="opt-l">${g("menu.rivals")}</div><div class="seg">${[1, 2, 3].map((z) => `<button data-rivais="${z}" aria-pressed="${this.rivals === z}">${z}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${g("menu.difficulty")}</div><div class="seg">${[0, 1, 2].map((z) => `<button data-dificuldade="${z}" aria-pressed="${this.diff === z}">${g(`diff.${z}`)}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${g("regras.label")}</div><div class="seg">${["normal", "beta"].map((z) => `<button data-regras="${z}" aria-pressed="${this.regras === z}" title="${g("regras.segure")}">${g(`regras.${z}`)}</button>`).join("")}</div></div>
        <p class="muted small regras-dica">${g("regras.segure")}</p>
        <div class="regras-tip" id="regras-tip" aria-live="polite"${this.dicaRegras ? "" : " hidden"}>${this.dicaRegras ? this.textoRegras(this.dicaRegras) : ""}</div>
        <button id="btn-comecar" class="big primary">${g("menu.start")}</button>
        <button id="btn-voltar-inicio" class="link">${g("menu.back")}</button>`;
      a.innerHTML = `<div class="screen start">
        <div class="brand"><div class="logo">Origines</div><div class="tag">${g("menu.tagline")}</div></div>
        <div class="card panel">${t.step === "main" ? b : t.step === "amigo" ? k : t.step === "online" ? y : x}</div>
        <div class="foot">${this.lang()}<button id="btn-som-inicio" class="snd" title="${g(st.opts.muted ? "snd.unmute" : "snd.mute")}" aria-label="${g(st.opts.muted ? "snd.unmute" : "snd.mute")}" aria-pressed="${st.opts.muted}">${kt(st.opts.muted ? "mute" : "sound")}</button><span class="credits">${g("menu.credits")}</span></div>
        ${n === "off" ? `<p class="local">${g("menu.local")}</p>` : ""}</div>`;
    } else if (t.k === "pause")
      a.innerHTML = `<div class="screen pause"><div class="card panel">
        <h2>${g("pause.title")}</h2><p class="muted">${g("pause.time", { m: t.minutes })}${t.beta ? ` · ${g("regras.naPartida")}` : ""}</p>
        ${this.pauseAccount(t.owner, t.acc)}
        <button id="btn-voltar-jogo" class="big primary">${g("pause.resume")}</button>
        <button id="btn-salvar" class="big">${g("pause.save")}</button>
        ${t.saved ? `<p class="saved ${t.saved === "fail" ? "fail" : t.saved === "saving" ? "" : t.saved === "other" || t.saved === "localOnly" ? "warn" : "ok"}">${g({ saving: "pause.saving", both: "pause.savedBoth", local: "pause.saved", localOnly: "pause.savedLocalOnly", other: "pause.savedOther", cloudOnly: "pause.savedCloudOnly", fail: "pause.saveFail" }[t.saved], { name: `<b>${de(t.owner)}</b>` })}</p>` : ""}
        ${this.pauseFriend(t.acc)}
        <div class="opt"><div class="opt-l">${g("q.label")}</div><div class="seg">${Ps.map((n, l) => `<button data-qualidade="${n.key}" aria-pressed="${t.quality === l}">${g(`q.${n.key}`)}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${g("lang.label")}</div>${this.lang()}</div>
        ${this.soundRows()}
        <div class="row2"><button id="btn-ajuda-pausa">${g("btn.help")}</button><button id="btn-sair">${g("pause.quit")}</button></div>
      </div></div>`;
    else if (t.k === "guest")
      a.innerHTML = `<div class="screen pause"><div class="card panel">
        <h2>${g("amigo.titulo", { name: de(t.nome) })}</h2><p class="muted">${g("amigo.noJogoDe", { name: `<b>${de(t.nome)}</b>` })}</p>
        ${t.papel ? `<p class="papel-guest">${g("papel.seuPapel", { papel: `<b>${g(`papel.${t.papel}`)}</b>` })}<br><small>${g(`papel.${t.papel}.d`)}</small></p>` : ""}
        <button id="btn-voltar-jogo" class="big primary">${g("pause.resume")}</button>
        <div class="opt"><div class="opt-l">${g("q.label")}</div><div class="seg">${Ps.map((n, l) => `<button data-qualidade="${n.key}" aria-pressed="${t.quality === l}">${g(`q.${n.key}`)}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${g("lang.label")}</div>${this.lang()}</div>
        ${this.soundRows()}
        <div class="row2"><button id="btn-ajuda-pausa">${g("btn.help")}</button><button id="btn-sair-amigo">${g("amigo.sair")}</button></div>
      </div></div>`;
    else if (t.k === "lobby") {
      const n = t.sala, l = n.eu === n.criador, c = n.vagas.filter(Boolean).length, d = n.vagas[n.criador] ?? "", h = [1, 2, 3, 4].map((m) => `<button data-modo="${m}" aria-pressed="${n.modo === m}">${g(`modo.${m}`)}</button>`).join(""), f = [0, 1, 2].map((m) => `<button data-dif-partida="${m}" aria-pressed="${n.dif === m}">${g(`diff.${m}`)}</button>`).join(""), u = ["normal", "beta"].map((m) => `<button data-regras-partida="${m}" aria-pressed="${n.regras === m}">${g(`regras.${m}`)}</button>`).join("");
      a.innerHTML = `<div class="screen lobby"><div class="card panel">
        <h2>${g("sala.titulo")}</h2>
        <div class="acct on convite"><p class="acct-k">${g("sala.codigo")}</p><p class="codigo" aria-label="${de(n.codigo.split("").join(" "))}">${de(n.codigo)}</p><p class="acct-s">${g("sala.instrucoes")}</p></div>
        ${l ? `<div class="opt"><div class="opt-l">${g("sala.modo")}</div><div class="seg modos">${h}</div></div>
          <div class="opt"><div class="opt-l">${g("sala.dif")}</div><div class="seg">${f}</div></div>
          <div class="opt"><div class="opt-l">${g("regras.label")}</div><div class="seg">${u}</div></div>` : `<p class="acct-l">${g(`modo.${n.modo}`)} · ${g("sala.dif")}: ${g(`diff.${n.dif}`)} · ${g("regras.label")}: ${g(`regras.${n.regras}`)}</p>`}
        ${n.regras === "beta" ? `<div class="regras-tip">${this.textoRegras("beta")}</div>` : ""}
        <p class="muted small">${g(`modo.${n.modo}.d`)}</p>
        ${this.vagas(n, l)}
        ${l ? `<p class="muted small">${g("sala.trocar")}</p><button id="btn-comecar-partida" class="big primary"${c < 2 ? " disabled" : ""}>${g("sala.comecar")}</button>${c < 2 ? `<p class="muted small">${g("sala.precisa")}</p>` : ""}` : `<p class="acct-l">${g("sala.esperando", { name: `<b>${de(d)}</b>` })}</p>`}
        <p class="acct-s" id="partida-msg" aria-live="polite">${de(this.partidaMsg)}</p>
        <button id="btn-sair-sala" class="link">${g("sala.sair")}</button>
      </div></div>`;
    } else if (t.k === "online")
      a.innerHTML = `<div class="screen pause"><div class="card panel">
        <h2>${g("online.titulo")}</h2><p class="muted">${g(t.anfitriao ? "online.pausadoTodos" : "online.naoPausa")}</p>
        <button id="btn-voltar-jogo" class="big primary">${g("pause.resume")}</button>
        <div class="opt"><div class="opt-l">${g("q.label")}</div><div class="seg">${Ps.map((n, l) => `<button data-qualidade="${n.key}" aria-pressed="${t.quality === l}">${g(`q.${n.key}`)}</button>`).join("")}</div></div>
        <div class="opt"><div class="opt-l">${g("lang.label")}</div>${this.lang()}</div>
        ${this.soundRows()}
        <div class="row2"><button id="btn-ajuda-pausa">${g("btn.help")}</button><button id="btn-sair-partida">${g("online.sair")}</button></div>
        <p class="muted small">${g("online.sair.d")}</p>
      </div></div>`;
    else if (t.k === "olhar")
      a.innerHTML = `<div class="screen end defeat"><div class="card panel">
        <h2>${g("online.perdeu")}</h2><p>${g(t.timeVivo ? "online.perdeu.time" : "online.perdeu.d")}</p>
        ${t.estat ? `<button id="btn-olhar-estatisticas" class="big">${kt("grafico")}<span>${g("fim.estat")}</span></button>` : ""}
        <button id="btn-olhar-partida" class="big primary">${g("online.olhar")}</button>
        <button id="btn-sair-partida" class="big">${g("online.sair")}</button>
      </div></div>`;
    else if (t.k === "info")
      a.innerHTML = `<div class="screen end"><div class="card panel">
        <h2>${de(t.titulo)}</h2><p>${de(t.texto)}</p>
        <button id="btn-fim-menu" class="big primary">${g("end.menu")}</button>
      </div></div>`;
    else if (t.k === "estat")
      a.innerHTML = Pm(t.fim, t.premio, t.estado, t.rotulo, t.olhar), t.estado.aba === "grafico" && !t.estado.tabela && Nm(a, t.fim, t.estado.serie), t.estado.aba === "resumo" && !t.premio.tocou && t.premio.ganhas.length && (t.premio.tocou = !0, Ze(`medalha.${Math.max(...t.premio.ganhas.map((n) => n.nivel))}`));
    else if (t.k === "medalhas")
      a.innerHTML = Om(uc());
    else {
      const n = this.fimKey(t), l = !!t.fim && !!t.premio;
      a.innerHTML = `<div class="screen end ${t.result}"><div class="card panel${l ? " fim2" : ""}">
        <div class="fim-info"><h2>${g(n)}</h2><p>${t.desc ? de(t.desc) : g(`${n}.d`)}</p><p class="muted">${g(`era.${t.era}`)} · ${g("pause.time", { m: t.minutes })}</p>
        ${l ? `<p class="titulo-fim">${g("fim.titulo", { t: `<b>${de(mc(t.fim))}</b>` })}</p>${Em(t.premio)}` : ""}</div>
        <div class="fim-botoes">${l ? `<button id="btn-fim-estatisticas" class="big primary${t.auto ? " auto" : ""}">${kt("grafico")}<span>${g("fim.estat")}</span></button>` : ""}
        <button id="btn-fim-menu" class="big${l ? "" : " primary"}">${g("end.menu")}</button>
        <button id="btn-continuar-olhando" class="big">${g("end.watch")}</button></div>
      </div></div>`, t.auto && (this.autoFim = window.setTimeout(() => this.abrirEstat(), ep), a.querySelector(".card")?.addEventListener("pointerdown", () => {
        this.screen?.k === "end" && this.screen.auto && (this.screen.auto = !1, clearTimeout(this.autoFim), a.querySelector("#btn-fim-estatisticas")?.classList.remove("auto"));
      }, { capture: !0 }));
    }
    const s = (n, l) => a.querySelectorAll(n).forEach((c) => c.onclick = () => l(c)), o = () => {
      try {
        localStorage.setItem(w0, JSON.stringify({ rivals: this.rivals, diff: this.diff, regras: this.regras }));
      } catch {
      }
    };
    s("#btn-idioma-en", () => T0("en")), s("#btn-idioma-pt", () => T0("pt")), s("#btn-continuar", () => this.act.cont()), s("#btn-novo-jogo", () => {
      this.screen?.k === "start" && (this.screen.step = "new", this.render());
    }), s("#btn-voltar-inicio", () => {
      this.screen?.k === "start" && (this.screen.step = "main", this.dicaRegras = null, this.render());
    }), s("[data-rivais]", (n) => {
      this.rivals = Number(n.dataset.rivais), o(), this.render();
    }), s("[data-dificuldade]", (n) => {
      this.diff = Number(n.dataset.dificuldade), o(), this.render();
    }), s("#btn-comecar", () => {
      this.dicaRegras = null, this.act.start(this.rivals, this.diff, this.regras);
    }), this.segurarRegras(o), s("#btn-voltar-jogo", () => this.act.resume()), s("#btn-salvar", async () => {
      if (this.screen?.k !== "pause" || this.screen.saved === "saving") return;
      this.screen.saved = "saving", this.render();
      const n = await this.act.save();
      this.screen?.k === "pause" && (this.screen.saved = n, this.render());
    }), s("#btn-entrar-conta", () => this.act.login()), s("#btn-entrar-conta-pausa", () => this.act.loginPause()), s("#btn-perfil-conta-pausa", () => this.act.profile()), s("#btn-perfil-conta", () => this.act.profile()), s("[data-qualidade]", (n) => {
      const l = Ps.findIndex((c) => c.key === n.dataset.qualidade);
      l >= 0 && (this.screen?.k === "pause" || this.screen?.k === "guest" || this.screen?.k === "online") && (this.screen.quality = l, this.act.quality(l), this.render());
    }), s("#btn-entrar-amigo", () => {
      this.screen?.k === "start" && (this.screen.step = "amigo", this.amigoMsg = "", this.amigoBusy = !1, this.render());
    }), s("#btn-entrar-codigo", () => {
      da.test(this.codigo) && !this.amigoBusy && this.act.entrarAmigo(this.codigo);
    }), s("#btn-convidar-amigo", () => {
      this.escolhendoPapel = !0, this.render();
    }), s("#btn-papel-logistica", () => {
      this.escolhendoPapel = !1, this.act.convidar("logistica");
    }), s("#btn-papel-combate", () => {
      this.escolhendoPapel = !1, this.act.convidar("combate");
    }), s("#btn-papel-voltar", () => {
      this.escolhendoPapel = !1, this.render();
    }), s("#btn-trocar-papeis", () => this.act.trocarPapeis()), s("#btn-encerrar-convite", () => this.act.encerrarConvite()), s("#btn-sair-amigo", () => this.act.sairAmigo()), s("#btn-jogar-online", () => {
      this.screen?.k === "start" && (this.screen.step = "online", this.partidaMsg = "", this.partidaBusy = !1, this.render());
    }), s("#btn-criar-partida", () => {
      this.partidaBusy || this.act.criarPartida();
    }), s("#btn-entrar-partida", () => {
      da.test(this.codigoPartida) && !this.partidaBusy && this.act.entrarPartida(this.codigoPartida);
    }), s("[data-modo]", (n) => {
      this.screen?.k === "lobby" && this.act.cfgPartida(Number(n.dataset.modo), this.screen.sala.dif, this.screen.sala.regras);
    }), s("[data-dif-partida]", (n) => {
      this.screen?.k === "lobby" && this.act.cfgPartida(this.screen.sala.modo, Number(n.dataset.difPartida), this.screen.sala.regras);
    }), s("[data-regras-partida]", (n) => {
      this.screen?.k === "lobby" && this.act.cfgPartida(this.screen.sala.modo, this.screen.sala.dif, n.dataset.regrasPartida === "beta" ? "beta" : "normal");
    }), s("[data-vaga]", (n) => {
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
    }), s("#btn-comecar-partida", () => this.act.comecarPartida()), s("#btn-sair-sala", () => this.act.sairPartida()), s("#btn-sair-partida", () => this.act.sairPartida()), s("#btn-olhar-partida", () => this.act.olharPartida()), s("#btn-olhar-estatisticas", () => {
      this.screen?.k === "olhar" && this.screen.estat?.();
    });
    const i = a.querySelector("#codigo-partida");
    i && (i.oninput = () => {
      const n = R0(i.value);
      i.value !== n && (i.value = n), this.codigoPartida = n, this.setPartidaMsg(this.partidaBusy ? this.partidaMsg : "", this.partidaBusy);
    }, i.onkeydown = (n) => {
      n.key === "Enter" && da.test(this.codigoPartida) && !this.partidaBusy && this.act.entrarPartida(this.codigoPartida);
    });
    const r = a.querySelector("#codigo-amigo");
    r && (r.oninput = () => {
      const n = R0(r.value);
      r.value !== n && (r.value = n), this.codigo = n, this.setAmigoMsg(this.amigoBusy ? this.amigoMsg : "", this.amigoBusy);
    }, r.onkeydown = (n) => {
      n.key === "Enter" && da.test(this.codigo) && !this.amigoBusy && this.act.entrarAmigo(this.codigo);
    }, this.amigoBusy || setTimeout(() => r.focus({ preventScroll: !0 }), 50)), s("#btn-ajuda-pausa", () => this.act.help()), s("#btn-som-inicio", () => {
      st.toggleMute(), this.render();
    }), s("[data-musica]", (n) => {
      st.setOpts({ music: Number(n.dataset.musica), muted: !1 }), this.render();
    }), s("[data-efeitos]", (n) => {
      st.setOpts({ sfx: Number(n.dataset.efeitos), muted: !1 }), this.render();
    }), s("[data-ambiente]", (n) => {
      st.setOpts({ amb: Number(n.dataset.ambiente), muted: !1 }), this.render();
    }), s("#btn-sair", () => this.act.quit()), s("#btn-fim-menu", () => this.act.toMenu()), s("#btn-fim-estatisticas", () => this.abrirEstat()), s("[data-aba]", (n) => {
      const l = n.dataset.aba;
      this.screen?.k === "estat" && fc.includes(l) && (this.screen.estado.aba = l, this.render(), this.root.querySelector(`[data-aba="${l}"]`)?.focus({ preventScroll: !0 }));
    }), s("[data-grafico]", (n) => {
      const l = Number(n.dataset.grafico);
      this.screen?.k === "estat" && l >= 0 && l <= 3 && (this.screen.estado.serie = l, this.render(), this.root.querySelector(`[data-grafico="${l}"]`)?.focus({ preventScroll: !0 }));
    }), s("#btn-grafico-tabela", () => {
      this.screen?.k === "estat" && (this.screen.estado.tabela = !this.screen.estado.tabela, this.render());
    }), s("#btn-medalhas", () => {
      this.screen = { k: "medalhas", volta: this.screen }, this.render();
    }), s("#btn-medalhas-voltar", () => {
      this.screen?.k === "medalhas" && (this.screen = this.screen.volta, this.render());
    }), s("#btn-continuar-olhando", () => this.act.watch()), a.querySelector(".primary")?.focus({ preventScroll: !0 });
  }
}
function sp(e, t, a, s) {
  const o = a.filter((d) => e.isUnit(d) && e.owner[d] === t), i = o.filter((d) => e.kind[d] === pt.villager), r = o.filter((d) => e.kind[d] !== pt.villager), n = Math.round(s.x * 256), l = Math.round(s.z * 256), c = (d) => d.length ? [{ type: "move", player: t, ids: d, x: n, z: l }] : [];
  if (s.kind === "tile" && i.length) return { cmds: [{ type: "gather", player: t, ids: i, k: s.k }, ...c(r)], ping: "work" };
  if (s.kind === "building" && e.alive[s.e]) {
    const d = s.e;
    return e.owner[d] === t ? { cmds: [...i.length ? [{ type: "work", player: t, ids: i, target: d }] : [], ...c(r)], ping: i.length ? "work" : "move" } : { cmds: [{ type: "attack", player: t, ids: o, target: d }], ping: "attack" };
  }
  if (s.kind === "unit" && e.alive[s.e]) {
    const d = s.e;
    if (e.kind[d] === St) return { cmds: [...i.length ? [{ type: "work", player: t, ids: i, target: d }] : [], ...c(r)], ping: i.length ? "work" : "move" };
    if (e.owner[d] !== t && (e.owner[d] === Nt || e.hostile(t, e.owner[d]))) return { cmds: [{ type: "attack", player: t, ids: o, target: d }], ping: "attack" };
  }
  return { cmds: c(o), ping: "move" };
}
const op = (e, t) => {
  for (const a of t) if (e.isUnit(a) && e.kind[a] === pt.villager) return !0;
  return !1;
}, Ec = 2, Pc = [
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
], L0 = /* @__PURE__ */ new WeakMap();
function ip(e) {
  let t = L0.get(e);
  if (t) return t;
  const a = hl(e.map.seed, e.players.length, e.map.versao), s = a.size * a.size, o = new Uint8Array(s), i = new Int32Array(s);
  for (let r = 0; r < s; r++) a.tree[r] && (i[r] = a.wood[r] * 100);
  for (const r of a.res) {
    const n = r.z * a.size + r.x;
    o[n] = r.kind, i[n] = r.amount * 100;
  }
  return t = { tree: a.tree, kind: o, amt: i }, L0.set(e, t), t;
}
function rp(e) {
  const t = [];
  let a = 0, s = 0;
  for (let o = 0; o < e.length; o++) {
    const i = e[o] ? 1 : 0;
    i === a ? s++ : (t.push(s), a = i, s = 1);
  }
  return t.push(s), t;
}
function j0(e, t) {
  let a = 0, s = 0;
  for (const o of e)
    s && t.fill(1, a, a + o), a += o, s ^= 1;
}
function hn(e) {
  const t = ip(e), a = e.size, s = e.top, o = {};
  for (const d of Pc) o[d] = Array.from(e[d].subarray(0, s));
  const i = [];
  for (let d = 0; d < s; d++) e.alive[d] && e.queue[d].length && i.push([d, e.queue[d].slice()]);
  const r = [], n = [], l = [];
  for (let d = 0; d < a * a; d++)
    t.tree[d] && !e.map.tree[d] && r.push(d), e.resAmt[d] !== t.amt[d] && n.push(d, e.resAmt[d]), e.resKind[d] !== t.kind[d] && l.push(d, e.resKind[d]);
  const c = e.players.find((d) => !d.ai) ?? e.players[0];
  return {
    v: Ec,
    mapa: e.map.versao,
    seed: e.map.seed,
    players: e.players.length,
    humans: e.players.filter((d) => !d.ai).length,
    difficulty: e.difficulty,
    tick: e.tick,
    rng: e.rng.save(),
    top: s,
    ent: o,
    queue: i,
    P: e.players.map((d) => ({ res: { ...d.res }, era: d.era, aging: d.aging, agingB: d.agingB, hunger: d.hunger, defeated: d.defeated, lastAlert: d.lastAlert, ai: d.ai, tech: d.tech, fundada: d.fundada })),
    ai: e.ai.map((d) => JSON.parse(JSON.stringify(d))),
    barbNext: e.barbNext,
    barbWarned: e.barbWarned,
    outcome: e.outcome,
    ...e.times ? { times: e.times.slice(), vencedor: e.vencedor } : {},
    ...e.beta ? { regras: "beta" } : {},
    cut: r,
    amt: n,
    kindDiff: l,
    explored: e.explored.map(rp),
    projectiles: e.projectiles.map((d) => ({ ...d })),
    est: th(e.est),
    ...e.marAte.some(Boolean) ? { mar: e.marAte.slice() } : {},
    meta: { era: c.era, year: e.year, rivals: e.players.filter((d) => d.ai).length, difficulty: e.difficulty, minutes: Math.floor(e.tick / 600), ...e.beta ? { regras: "beta" } : {} }
  };
}
function Gs(e) {
  if (!e || e.v !== 1 && e.v !== Ec) throw new Error("save version");
  const t = e.v === 1 ? 1 : e.mapa;
  if (typeof t != "number" || !Number.isInteger(t) || t < 1 || t > Wr) throw new Error("save version");
  const a = Array.isArray(e.times) && e.times.length === e.players && e.times.every((r) => Number.isInteger(r) && r >= 0 && r < 8) ? e.times : void 0, s = new Zr(e.seed, e.players, { humans: e.humans, difficulty: e.difficulty, mapa: t, times: a, regras: rl(e.regras) }), o = s.size, i = o * o;
  for (const r of Pc) {
    const n = s[r];
    n.fill(r === "ignoreT" || r === "dropB" || r === "tgt" || r === "alvo2" ? -1 : 0), e.ent[r] && n.set(e.ent[r]);
  }
  s.top = e.top;
  for (let r = 0; r < gt; r++)
    s.queue[r] = [], s.field[r] = null, s.path[r] = null;
  for (const [r, n] of e.queue) s.queue[r] = n.slice();
  if (s.px.set(s.x), s.pz.set(s.z), !e.ent.foodMode)
    for (let r = 0; r < e.top; r++) s.alive[r] && s.kind[r] === bt + It.center && (s.hp[r] = Math.min(dt[It.center].hp, s.hp[r] * 2));
  for (const r of e.cut)
    s.map.tree[r] = 0, s.map.wood[r] = 0;
  for (let r = 0; r < e.amt.length; r += 2) s.resAmt[e.amt[r]] = e.amt[r + 1];
  for (let r = 0; r < e.kindDiff.length; r += 2) s.resKind[e.kindDiff[r]] = e.kindDiff[r + 1];
  for (let r = 0; r < i; r++) s.resKind[r] === Ee && s.resAmt[r] <= 0 && (s.resKind[r] = 0, s.resAmt[r] = 0);
  for (let r = 0; r < i; r++) !s.map.tree[r] && !s.resKind[r] && (s.resAmt[r] = 0);
  s.bAt.fill(0);
  for (let r = 0; r < i; r++) s.blocked[r] = Ns(s.map.terrain[r]) || s.map.tree[r] || s.resKind[r] ? 1 : 0;
  for (let r = 0; r < s.top; r++) if (s.alive[r] && s.kind[r] >= bt) {
    const [n, l, c] = s.footprint(r), d = dt[s.kind[r] - bt];
    for (let h = 0; h < c; h++) for (let f = 0; f < c; f++) {
      const u = (l + h) * o + n + f;
      s.bAt[u] = r + 1, !d.walk && !d.wall && (s.blocked[u] = 1);
    }
  }
  s.refazBloqueios(), e.explored.forEach((r, n) => {
    s.explored[n].fill(0), j0(r, s.explored[n]);
  }), e.P.forEach((r, n) => {
    const l = s.players[n];
    Object.assign(l.res, r.res), l.era = r.era, l.aging = r.aging, l.agingB = r.agingB, l.hunger = r.hunger, l.defeated = r.defeated, l.lastAlert = r.lastAlert, l.ai = r.ai, l.tech = r.tech ?? 0, l.fundada = Number.isInteger(r.fundada) ? r.fundada : -1;
  }), s.ai = e.ai.map((r) => JSON.parse(JSON.stringify(r))), s.barbNext = e.barbNext, s.barbWarned = e.barbWarned, s.outcome = e.outcome, a && Number.isInteger(e.vencedor) && (s.vencedor = e.vencedor), s.tick = e.tick, s.rng.load(e.rng), s.projectiles = e.projectiles.map((r) => ({ ...r })), s.est = eh(e.est, s) ?? Vr(s, e.tick), s.marAte = s.players.map((r, n) => Array.isArray(e.mar) && Number.isInteger(e.mar[n]) && e.mar[n] > 0 ? e.mar[n] : 0), s.events.length = 0;
  for (let r = 0; r < s.top; r++) s.alive[r] && s.state[r] === ge && (s.task[r] === Wt ? s.goPoint(r, s.slotX[r], s.slotZ[r]) : s.state[r] = Gt);
  return s.updateFog(), e.explored.forEach((r, n) => {
    s.explored[n].fill(0), j0(r, s.explored[n]);
  }), s;
}
const _0 = "origines_save_v1", Mi = "origines_save_meta_v1", ys = (e) => e ? `${_0}@${e}` : _0, po = (e) => e ? `${Mi}@${e}` : Mi;
function Ic(e, t) {
  try {
    return localStorage.setItem(ys(t), JSON.stringify(e)), localStorage.setItem(po(t), JSON.stringify(e.meta)), !0;
  } catch {
    return !1;
  }
}
function H0(e, t) {
  const a = hn(e);
  return a.meta.savedAt = Date.now(), { d: a, ok: Ic(a, t) };
}
function np(e, t) {
  Ic(e, t);
}
function oo(e) {
  try {
    const t = localStorage.getItem(po(e));
    return t && localStorage.getItem(ys(e)) ? JSON.parse(t) : null;
  } catch {
    return null;
  }
}
function lp(e) {
  try {
    const t = localStorage.getItem(ys(e));
    return t ? Gs(JSON.parse(t)) : null;
  } catch {
    return null;
  }
}
function un(e) {
  try {
    localStorage.removeItem(ys(e)), localStorage.removeItem(po(e));
  } catch {
  }
}
function fn(e, t) {
  if (e !== t)
    try {
      const a = localStorage.getItem(ys(e)), s = localStorage.getItem(po(e));
      if (!a || !s) return;
      localStorage.setItem(ys(t), a), localStorage.setItem(po(t), s), un(e);
    } catch {
    }
}
function cp(e) {
  try {
    const t = localStorage.getItem(ys(e));
    if (!t) return null;
    const a = JSON.parse(t);
    return { seed: a.seed, tick: a.tick };
  } catch {
    return null;
  }
}
const qc = "origines_save_contas_v1", dp = () => {
  try {
    return localStorage.getItem(qc) === "1";
  } catch {
    return !0;
  }
}, hp = () => {
  try {
    localStorage.setItem(qc, "1");
  } catch {
  }
};
function up() {
  const e = [];
  try {
    for (let t = 0; t < localStorage.length; t++) {
      const a = localStorage.key(t);
      if (!a || !a.startsWith(Mi + "@")) continue;
      const s = a.slice(Mi.length + 1), o = oo(s);
      o && e.push({ dono: s, meta: o });
    }
  } catch {
  }
  return e.sort((t, a) => (a.meta.savedAt ?? 0) - (t.meta.savedAt ?? 0));
}
const mn = "/api/origines/save", Rc = !location.pathname.startsWith("/jogar/");
let we = null, Sa = null, Oc = Rc;
const Bc = [], go = () => Bc.forEach((e) => e()), Fi = () => Oc ? !we || !Sa ? "off" : Sa : "loading", fp = (e) => {
  Bc.push(e);
}, xs = () => !!Sa?.logado, Ia = () => Sa?.logado ? Sa.apelido ?? "" : "";
async function mp() {
  if (!Rc) {
    try {
      const e = window;
      e.QGConta || await new Promise((t, a) => {
        const s = document.createElement("script");
        s.src = "/conta.js?v=2", s.onload = () => t(), s.onerror = () => a(new Error("conta")), document.head.appendChild(s);
      }), we = e.QGConta ?? null, we && (Sa = await we.me(), we.aoMudar((t) => {
        Sa = t, go();
      }));
    } catch {
      we = null, Sa = null;
    }
    Oc = !0, go();
  }
}
async function Ha() {
  if (!we) return;
  const e = Ia();
  try {
    const t = await we.me();
    t && (Sa = t);
  } catch {
  }
  Ia() !== e && go();
}
const U0 = async () => {
  we && (await we.entrar(), await Ha(), go());
};
async function pp() {
  we && (await we.perfil(), await Ha(), xs() || (await we.entrar({ aba: "entrar" }), await Ha()), go());
}
async function gp() {
  if (!xs()) return null;
  try {
    const e = await fetch(mn, { credentials: "same-origin" });
    return e.ok ? (await e.json()).save ?? null : null;
  } catch {
    return null;
  }
}
async function Dc() {
  if (!xs()) return null;
  try {
    const e = await fetch(`${mn}?dados=1`, { credentials: "same-origin" });
    return e.ok ? (await e.json()).dados ?? null : null;
  } catch {
    return null;
  }
}
const Fc = (e, t = !1) => fetch(mn, { method: "POST", credentials: "same-origin", keepalive: t, headers: { "content-type": "application/json" }, body: JSON.stringify(e) });
async function G0(e, t, a = !1) {
  if (a || await Ha(), !xs()) return "none";
  if (!t || Ia() !== t) return "other";
  try {
    const s = { dados: e };
    return a && JSON.stringify(s).length > 6e4 && (a = !1), (await Fc(s, a)).ok ? "ok" : "fail";
  } catch {
    return "fail";
  }
}
async function bp(e) {
  if (await Ha(), !(!e || Ia() !== e))
    try {
      await Fc({ apagar: !0 });
    } catch {
    }
}
const vp = (e) => ({ era: e.era, year: e.ano, rivals: e.rivais, difficulty: e.dificuldade, minutes: e.minutos, savedAt: e.salvoEm }), Nc = ["move", "amove", "gather", "work", "attack", "build", "train", "cancel", "ageup", "rally", "stop", "food", "research", "trade", "wall", "ia", "road", "disband", "testudo"], Ja = 400, yp = oa, xp = 600, Qs = (e) => typeof e == "number" && Number.isInteger(e) && Math.abs(e) <= 2 ** 32;
function Fr(e) {
  const t = [Nc.indexOf(e.type), e.player], a = (s) => {
    t.push(s.length, ...s);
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
      a(e.ids), t.push(It[e.key], e.tx, e.tz);
      break;
    case "train":
      t.push(e.building, pt[e.key]);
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
      t.push(e.building, ci[e.key]);
      break;
    case "trade":
      t.push(e.building, ms.indexOf(e.give), ms.indexOf(e.get));
      break;
    case "wall":
    case "road":
      a(e.ids), a(e.tiles);
      break;
  }
  return t;
}
function wc(e) {
  if (!Array.isArray(e) || e.length < 2 || e.length > xp || !e.every(Qs)) return null;
  const t = e;
  let a = 2, s = !0;
  const o = () => a >= t.length ? (s = !1, 0) : t[a++], i = (d) => {
    const h = o();
    if (h < 0 || h > d || a + h > t.length)
      return s = !1, [];
    const f = t.slice(a, a + h);
    return a += h, f;
  }, r = (d, h) => {
    const f = d[h];
    return f || (s = !1), f?.key ?? "";
  }, n = Nc[t[0]], l = t[1];
  let c = null;
  switch (n) {
    case "move":
    case "amove": {
      const d = i(Ja);
      c = { type: n, player: l, ids: d, x: o(), z: o() };
      break;
    }
    case "gather": {
      const d = i(Ja);
      c = { type: "gather", player: l, ids: d, k: o() };
      break;
    }
    case "work":
    case "attack": {
      const d = i(Ja);
      c = { type: n, player: l, ids: d, target: o() };
      break;
    }
    case "build": {
      const d = i(Ja);
      c = { type: "build", player: l, ids: d, key: r(dt, o()), tx: o(), tz: o() };
      break;
    }
    case "train": {
      const d = o();
      c = { type: "train", player: l, building: d, key: r(j, o()) };
      break;
    }
    case "cancel":
    case "ageup":
      c = { type: n, player: l, building: o() };
      break;
    case "rally":
      c = { type: "rally", player: l, building: o(), x: o(), z: o() };
      break;
    case "stop":
    case "disband":
      c = { type: n, player: l, ids: i(Ja) };
      break;
    case "food":
    case "testudo": {
      const d = i(Ja), h = o();
      h !== 0 && h !== 1 && (s = !1), c = { type: n, player: l, ids: d, on: h === 1 };
      break;
    }
    case "research": {
      const d = o();
      c = { type: "research", player: l, building: d, key: r(Aa, o()) };
      break;
    }
    case "trade": {
      const d = o(), h = ms[o()], f = ms[o()];
      (!h || !f) && (s = !1), c = { type: "trade", player: l, building: d, give: h, get: f };
      break;
    }
    case "wall":
    case "road": {
      const d = i(Ja);
      c = { type: n, player: l, ids: d, tiles: i(yp) };
      break;
    }
    case "ia":
      c = { type: "ia", player: l };
      break;
    default:
      return null;
  }
  return s && a === t.length ? c : null;
}
class Lc {
  constructor() {
    v(this, "ordens", []);
    v(this, "marcas", []);
    v(this, "avisado", 0);
  }
  /** começa (ou recomeça, depois de mandar o jogo ao amigo) a partir deste mundo */
  ligar(t) {
    this.ordens = [], this.marcas = [], this.avisado = t.tick, t.onApplied = (a, s) => {
      for (const o of s) this.ordens.push([a, ...Fr(o)]);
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
    const s = [t.tick, this.marcas, this.ordens];
    return this.marcas = [], this.ordens = [], this.avisado = t.tick, s;
  }
  /** ordem que chegou do amigo: entra no jogo como ordem de fora, sempre para a tribo de quem joga (me). Com papéis
   *  (D31), `filtro` tira dela o que não é do papel do amigo; se não sobrar nada, ela não entra */
  ordemDoAmigo(t, a, s, o) {
    let i = wc(a);
    return !i || i.type === "ia" || (i.player = s, o && (i = o(i), !i)) ? null : (t.issue(i, !0), i);
  }
}
class jc {
  constructor() {
    /** pode simular até este passo (o anfitrião já avisou tudo o que aconteceu antes dele) */
    v(this, "ate", 0);
    /** a impressão digital deu diferente: precisa pedir o jogo de novo */
    v(this, "divergiu", !1);
    v(this, "marcas", /* @__PURE__ */ new Map());
  }
  /** começa a partir do mundo que veio do anfitrião */
  ligar(t) {
    this.ate = t.tick, this.marcas.clear(), this.divergiu = !1;
  }
  /** um turno do anfitrião: agenda as ordens nos passos certos. false se a mensagem não é um turno válido */
  receber(t, a) {
    if (!Array.isArray(a) || a.length !== 3 || !Qs(a[0]) || !Array.isArray(a[1]) || !Array.isArray(a[2])) return !1;
    const [s, o, i] = a;
    if (s < this.ate) return !1;
    for (const r of i) {
      if (!Array.isArray(r) || !Qs(r[0]) || r[0] < t.tick) continue;
      const n = wc(r.slice(1));
      n && t.schedule(n, r[0]);
    }
    for (const r of o) Array.isArray(r) && Qs(r[0]) && Qs(r[1]) && this.marcas.set(r[0], r[1]);
    return this.ate = s, !0;
  }
  /** depois de cada passo: confere a impressão digital, se o anfitrião mandou uma para este passo */
  depoisDoPasso(t) {
    const a = this.marcas.get(t.tick);
    a !== void 0 && (this.marcas.delete(t.tick), a !== t.hash() && (this.divergiu = !0));
  }
}
const _c = new URLSearchParams(location.search), Hc = (_c.get("online") || `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/online/origines`) + "/partida", Uc = Hc.replace(/^ws/, "http"), kp = !location.pathname.startsWith("/jogar/") && !_c.get("online"), De = (e, t = 0) => typeof e == "number" && Number.isInteger(e) ? e : t, W0 = (e) => e === 1 ? "beta" : "normal", ar = (e) => Array.isArray(e) ? e.filter((t) => typeof t == "number" && Number.isInteger(t)) : [], V0 = (e) => Array.isArray(e) ? e.slice(0, 4).map((t) => typeof t == "string" ? t.slice(0, 40) : "") : [];
let Mp = null;
function zp() {
  return kp ? Promise.resolve(!1) : Mp ?? (Mp = fetch(Uc + "/saude", { cache: "no-store" }).then((e) => e.ok ? e.json() : null).then((e) => !!e?.ok && !!e?.banco).catch(() => !1));
}
class bo {
  constructor(t, a) {
    v(this, "codigo", "");
    v(this, "ws", null);
    v(this, "fechado", !1);
    v(this, "caiuEm", 0);
    this.criar = t, this.on = a;
  }
  /** quem cria: pede um código ao servidor e entra na sala */
  static async nova(t) {
    const a = await fetch(Uc + "/nova", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: "{}" });
    if (!a.ok) throw new Error(a.status === 401 ? "conta" : "rede");
    const { codigo: s } = await a.json();
    if (!da.test(s)) throw new Error("rede");
    const o = new bo(!0, t);
    return o.codigo = s, o.abrir(), o;
  }
  /** quem entra com o código */
  static entrar(t, a) {
    const s = new bo(!1, a);
    return s.codigo = t, s.abrir(), s;
  }
  abrir() {
    let t;
    try {
      t = new WebSocket(`${Hc}/sala/${this.codigo}?modo=${this.criar ? "criar" : "entrar"}&v=${co}`);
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
        this.on({ t: "sala", sala: { codigo: this.codigo, modo: De(a.modo, 1), dif: De(a.dif, 1), regras: W0(a.regras), vagas: V0(a.vagas), criador: De(a.criador), eu: De(a.eu, -1) } });
        break;
      case "comeca":
        this.on({ t: "comeca", c: { semente: De(a.semente), modo: De(a.modo, 1), dif: De(a.dif, 1), regras: W0(a.regras), vagas: V0(a.vagas), eu: De(a.eu, -1), anf: De(a.anf), fora: ar(a.fora), volta: a.volta === !0 } });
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
        this.on({ t: "ordem", v: De(a.v, -1), d: a.d });
        break;
      case "r":
        this.on({ t: "pede", v: De(a.v, -1) });
        break;
      case "sinal": {
        const s = ar(a.d);
        s.length === 4 && this.on({ t: "sinal", v: s[0], tipo: s[1], x: s[2], z: s[3] });
        break;
      }
      case "caiu":
      case "voltou":
      case "saiu":
        this.on({ t: a.t, v: De(a.v, -1) });
        break;
      case "anfitriao":
        this.on({ t: "anfitriao", v: De(a.v, -1), fora: ar(a.fora) });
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
  cfg(t, a, s) {
    this.enviar({ t: "cfg", d: [t, a, s === "beta" ? 1 : 0] });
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
    this.enviar(`{"t":"s","v":${co},"d":${t}}`);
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
  sinal(t, a, s) {
    this.enviar({ t: "sinal", d: [t, a, s] });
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
const Gc = [
  ["Botões e ordens", ["ui.click", "ui.denied", "sel.villager", "sel.soldier", "sel.building", "order.move", "order.work", "order.attack", "place", "place.bad", "trained", "built"]],
  ["Avisos", ["horn", "drums.war", "gong", "tech", "metal", "fair", "winter", "spring", "hunger", "soft", "coins", "festa"]],
  ["Fim da partida", ["medalha.1", "medalha.2", "medalha.3", "maravilha"]],
  // D43: o som das medalhas; M4: o Coliseu pronto
  ["Trabalho", ["work.chop", "work.pick", "work.pickMetal", "work.hoe", "work.mallet", "work.rustle", "drop.wood", "drop.stone", "drop.food", "drop.metal", "tree.fall", "res.crumble"]],
  ["Batalha", ["hit.club", "hit.axe", "hit.sword", "hit.spear", "hit.wall", "hit.bite", "hit.boar", "hit.aurochs", "throw", "bow", "tower", "sling", "scorpio", "ballista", "arrow.hit", "spear.hit", "stone.hit", "ram.boom", "ram.creak", "puff", "fall.animal", "crash"]],
  ["Animais", ["animal.sheep", "animal.horse", "animal.dog", "animal.wolf", "animal.howl", "animal.boar", "animal.aurochs", "animal.deer", "animal.crow", "animal.hooves", "bird"]]
], Ap = {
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
  bird: "Passarinho"
}, $p = [["age:1", "Chegou o Neolítico"], ["age:2", "Chegou a Idade dos Metais"], ["age:3", "Chegou o Reino (Fundação de Roma)"], ["age:4", "Chegou a República"], ["age:5", "Chegou o Império"], ["victory", "Vitória"], ["defeat", "Derrota"]], Tp = ["Pedra", "Neolítico", "Metais", "Reino", "República", "Império"], Cp = ["calma", "animada", "calma 2"], Sp = ["primavera", "verão", "outono", "inverno"], Ep = [["era:3:0:1", "Reino no verão"], ["era:3:0:3", "Reino no inverno"], ["era:4:1:1", "República no verão"], ["era:4:0:3", "República no inverno"], ["era:5:1:1", "Império no verão"], ["era:5:0:3", "Império no inverno"]], Pp = ["horn", "drums.war", "gong", "tech", "metal", "fair", "winter", "spring", "hunger", "soft", "coins", "festa"];
function Ip() {
  st.install(), st.setScene("menu");
  const e = new Sc(), t = document.createElement("div");
  t.id = "escuta", t.innerHTML = `<style>#escuta{position:fixed;inset:0;overflow:auto;background:#141a17;color:#e8ede9;font:15px system-ui,sans-serif;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));z-index:50}
    #escuta h1{font-size:20px;margin:0 0 4px}#escuta h2{font-size:15px;margin:18px 0 6px;color:#f2c14e}#escuta p{margin:0 0 8px;color:#a9b8b0;max-width:720px}
    #escuta button{margin:3px;padding:8px 12px;border-radius:8px;border:1px solid #3b4a42;background:#22302a;color:#e8ede9;font:inherit;cursor:pointer}
    #escuta button[aria-pressed=true]{background:#f2c14e;color:#141a17}</style>
    <h1>Origines · página de escuta</h1><p>Toque em cada botão para ouvir. Tudo é feito por código, sem arquivos de som. Os volumes são os do jogo (efeitos no "alto").</p>
    <p id="escuta-estado" role="status">Som: toque em qualquer botão para ligar.</p><p>No iPhone, com a chavinha do modo silencioso ligada, esta página fica muda (como o jogo).</p>
    ${Gc.map(([l, c]) => `<h2>${l}</h2>${c.map((d) => `<button data-som="${d}" title="${d}">${Ap[d] ?? d}</button>`).join("")}`).join("")}
    <h2>Música</h2><button data-musica-teste="tema">Tema da tela inicial</button>
    ${Tp.map((l, c) => Cp.map((d, h) => `<button data-musica-teste="era:${c}:${h}">${l} · ${d}</button>`).join("")).join("")}
    <button data-musica-teste="inverno">Metais no inverno</button>${Ep.map(([l, c]) => `<button data-musica-teste="${l}">${c}</button>`).join("")}<button data-musica-teste="tensao">+ tensão</button><button data-musica-teste="batalha">+ batalha</button><button data-musica-teste="parar">Parar a música</button>
    <h2>Vinhetas</h2>${$p.map(([l, c]) => `<button data-vinheta="${l}">${c}</button>`).join("")}
    <h2>Ambiente</h2>${Sp.map((l, c) => `<button data-ambiente-teste="${c}">${l}</button>`).join("")}<button data-ambiente-teste="rio">perto do rio</button><button data-ambiente-teste="aldeia">aldeia (fogueira, forja, ovelhas)</button><button data-ambiente-teste="feira">mercado em dia de feira</button><button data-ambiente-teste="parar">parar</button>`, document.body.appendChild(t);
  const a = { season: 0, zoom: 40, water: 0, fire: 0, market: 0, fair: !1, forge: 0, pens: 0, stables: 0, trees: 0.6 };
  let s = { ...a }, o = 0;
  const i = (l) => {
    st.setScene("game"), e.start(), s = l, e.set(l), o || (o = window.setInterval(() => {
      e.set(s), e.tick();
    }, 250));
  };
  t.addEventListener("click", (l) => {
    const c = l.target.closest("button");
    c && (st.unlock(), t.querySelectorAll("[aria-pressed]").forEach((d) => d.removeAttribute("aria-pressed")), c.setAttribute("aria-pressed", "true"), st.whenRunning(() => n(c)));
  });
  const r = t.querySelector("#escuta-estado");
  window.setInterval(() => {
    r.textContent = st.ctx ? st.running ? "Som: ligado." : "Som: ligando… se não tocar, toque de novo." : "Som: toque em qualquer botão para ligar.";
  }, 400);
  function n(l) {
    const c = l.dataset;
    if (c.som && ki(c.som, 1, 0, Pp.includes(c.som) ? "alert" : "sfx", 0), c.musicaTeste) {
      const d = c.musicaTeste;
      if (st.setScene(d === "tema" ? "menu" : "game"), st.setOpts({ music: Math.max(2, st.opts.music) }), d === "tema")
        ze.stop(), ze.menu();
      else if (d === "parar") ze.stop();
      else if (d === "tensao") ze.setTension(0.6);
      else if (d === "batalha") ze.setBattle(0.9);
      else if (d === "inverno") ze.preview(2, 0, 3);
      else {
        const [, h, f, u] = d.split(":").map(Number);
        ze.setTension(0), ze.setBattle(0), ze.preview(h, f, u || 0);
      }
    }
    if (c.vinheta) {
      const [d, h] = c.vinheta.split(":");
      ze.stinger(d, Number(h) || 0);
    }
    if (c.ambienteTeste) {
      const d = c.ambienteTeste;
      d === "parar" ? (e.set({ ...a, season: 1, trees: 0 }), s = { ...a, season: -1, trees: 0 }) : i(d === "rio" ? { ...a, season: 1, water: 1, zoom: 22 } : d === "aldeia" ? { ...a, fire: 1, forge: 1, pens: 1, zoom: 22 } : d === "feira" ? { ...a, market: 1, fair: !0, zoom: 22 } : { ...a, season: Number(d) });
    }
  }
}
async function qp(e) {
  const a = new OfflineAudioContext(1, 176400, 44100);
  let s = 0;
  if (Ke[e]) s = Ke[e](a, a.destination, 0.01, 1);
  else if (e.startsWith("musica:")) {
    const [, c, d] = e.split(":"), h = c === "tema" ? Vo.theme() : Vo.eraPiece(Number(d), 1, 0, 3), f = 60 / h.bpm;
    for (const u of h.notes) u.b * f < 3.6 && Vo.play(a, a.destination, 0.01 + u.b * f, u, f);
    s = 4;
  } else if (e.startsWith("vinheta:")) {
    const [, c, d] = e.split(":");
    s = Vo.stingerAt(a, a.destination, 0.01, c, Number(d) || 0);
  }
  const o = await a.startRendering(), i = o.getChannelData(0);
  let r = 0, n = 0, l = 0;
  for (let c = 0; c < i.length; c++) {
    const d = Math.abs(i[c]);
    d > r && (r = d), c < Math.max(1, s) * 44100 && (n += i[c] * i[c], l++);
  }
  return { id: e, peak: r, rms: Math.sqrt(n / Math.max(1, l)), dur: s };
}
const Rp = Gc.flatMap((e) => e[1]);
Td();
const qa = new URLSearchParams(location.search), zi = (e, t) => {
  const a = Number(qa.get(e));
  return qa.has(e) && Number.isFinite(a) && a >= 0 ? a : t;
}, Wc = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 1, pn = document.getElementById("scene"), vo = Jl.makeRenderer(pn);
let mt = 0;
const ga = 1 / li;
let Ge = Wc ? 1 : 0, Ai = !0;
try {
  const e = localStorage.getItem("origines_q");
  e !== null && (Ge = Math.min(2, Math.max(0, Number(e) || 0)), Ai = !1);
} catch {
}
const Vc = (e) => {
  Ge = e;
  try {
    localStorage.setItem("origines_q", String(e));
  } catch {
  }
};
class Op {
  /** owner: a conta dona deste jogo (o apelido; '' = sem conta). O jogo só vai para a nuvem dessa conta */
  constructor(t, a = "") {
    v(this, "scene");
    v(this, "hud");
    v(this, "input");
    v(this, "minimap");
    v(this, "snd");
    v(this, "sel", /* @__PURE__ */ new Set());
    v(this, "paused", !1);
    v(this, "ended", !1);
    /** D43: a foto do fim da partida, as medalhas (uma vez por partida) e o que o cartão do fim mostra (para reabrir pelo menu) */
    v(this, "fim", null);
    v(this, "premio", null);
    v(this, "fimCartao", null);
    v(this, "acc", 0);
    v(this, "time", 0);
    v(this, "saveT", 0);
    v(this, "idleCursor", 0);
    v(this, "autoT", 0);
    v(this, "autoN", 0);
    v(this, "marco", 0);
    v(this, "perfT", 0);
    v(this, "perfN", 0);
    v(this, "derrotaPor", "");
    // medição: marcos de tempo, quadros por segundo, quem derrubou o Centro
    v(this, "mode", "normal");
    v(this, "placeKey", "");
    v(this, "place", { tx: 0, tz: 0, ok: !1 });
    v(this, "rallyB", -1);
    // muro desenhado (D35): os blocos na ordem do desenho, onde começa cada traço (para desfazer), a linha reta até o
    // cursor (mouse, ainda não posta) e os blocos que dá para construir (os que vão na ordem)
    v(this, "muro", []);
    v(this, "muroTracos", []);
    v(this, "muroPrevia", []);
    v(this, "wallTiles", []);
    // ── partida online (M6): sinais prontos para os aliados ──
    v(this, "sinalTipo", null);
    v(this, "ultimoSinal", /* @__PURE__ */ new Map());
    /** papéis no jogo com um amigo (D31): o meu papel vale no painel e na seleção; o que não é dele sai da seleção em grupo */
    v(this, "papelVisto");
    /** as dicas da primeira partida (docs/15), ou de novo pela Ajuda. Sozinho, o jogo fica parado enquanto a pessoa lê;
     *  com um amigo ou online, o jogo continua (como na Ajuda) */
    v(this, "dicasPausou", !1);
    /** no jogo de um amigo (convidado): o jogo é do anfitrião; aqui nada é salvo, nem depois que o anfitrião sai */
    v(this, "guest", At?.papel === "convidado");
    /** partida online (M6): nada é salvo, e os avisos da partida solo não são medidos (só o aviso amigo) */
    v(this, "naRede", !!nt);
    this.world = t, this.owner = a;
    const s = t;
    this.marco = Math.floor(s.tick / 600), this.scene = new Jl(vo, s, mt), this.scene.setQuality(Ge), qa.get("fog") === "0" && this.scene.setFog(!1), this.hud = new Er(s, mt, {
      idle: () => {
        if (to() === "combate") return;
        const r = this.own((l) => s.kind[l] === pt.villager && s.task[l] === 0 && s.state[l] === 0);
        if (!r.length) return;
        const n = r[this.idleCursor++ % r.length];
        this.select([n]), this.focus([n]);
      },
      army: () => {
        if (to() === "logistica") return;
        const r = this.own((n) => s.kind[n] !== pt.villager);
        this.select(r), this.focus(r);
      },
      home: () => {
        const r = s.players[mt].start;
        this.scene.camera.tx = r.x, this.scene.camera.tz = r.z;
      },
      menu: () => this.pause(),
      keepKind: (r) => {
        for (const n of [...this.sel]) s.kind[n] !== r && this.sel.delete(n);
      },
      clear: () => {
        this.sel.clear(), this.setMode("normal");
      },
      stop: () => {
        const r = this.own((n) => this.sel.has(n));
        r.length && this.send({ type: "stop", player: mt, ids: r });
      },
      food: (r) => {
        const n = this.own((l) => this.sel.has(l) && s.kind[l] === pt.villager);
        n.length && this.send({ type: "food", player: mt, ids: n, on: r });
      },
      startPlace: (r) => this.startPlace(r),
      train: (r, n) => this.send({ type: "train", player: mt, building: r, key: n }),
      cancelQueue: (r) => this.send({ type: "cancel", player: mt, building: r }),
      ageUp: (r) => this.send({ type: "ageup", player: mt, building: r }),
      research: (r, n) => this.send({ type: "research", player: mt, building: r, key: n }),
      trade: (r, n, l) => this.send({ type: "trade", player: mt, building: r, give: n, get: l }),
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
        r.length && this.send({ type: "disband", player: mt, ids: r });
      },
      testudo: (r) => {
        const n = this.own((l) => this.sel.has(l) && !!j[s.kind[l]].testudo);
        n.length && this.send({ type: "testudo", player: mt, ids: n, on: r });
      }
      // M4   // D42
    }, Wc, this.sel), this.minimap = new mm(this.hud.minimap, s, mt, this.scene.camera), this.snd = new tp(s, mt, this.scene.camera), this.input = new pm(pn, s, mt, this.scene.camera, this.hud.box, {
      onCommand: (r) => {
        if (this.mode !== "normal") return;
        const { cmds: n, ping: l } = sp(s, mt, [...this.sel], r), c = n.filter((d) => this.send(d));
        c.length && Xo(c[0].type === "attack" ? s.owner[c[0].target] === Nt ? "cacar" : "atacar" : c[0].type === "gather" ? "coletar" : c[0].type === "work" ? "trabalhar" : "mover"), c.length && (this.scene.ping(r.x, r.z, l), Ze(l === "attack" ? "order.attack" : l === "work" ? "order.work" : "order.move"));
      },
      onRally: (r, n) => {
        if (this.mode === "sinal") {
          this.porSinal(r, n);
          return;
        }
        const l = this.mode === "rally" && s.alive[this.rallyB] ? this.rallyB : this.input.singleOwnBuilding();
        l >= 0 && this.send({ type: "rally", player: mt, building: l, x: Math.round(r * 256), z: Math.round(n * 256) }) && (this.scene.ping(r, n, "move"), Xo("reuniao")), this.setMode("normal");
      },
      onPlaceAt: (r, n) => this.movePlace(r, n),
      onPlaceConfirm: (r) => this.confirmPlace(r),
      onCancel: () => this.setMode("normal"),
      drawing: () => this.isMuro(),
      onDraw: (r, n, l) => this.desenha(r, n, l),
      onSelect: () => {
        this.mode === "place" && !op(s, this.sel) && this.setMode("normal"), this.mode === "rally" && this.setMode("normal"), this.selectSound();
      },
      onInteract: () => this.hud.hideHint(),
      onDisband: () => this.hud.dispensar(),
      // D42: a tecla Delete
      mode: () => this.mode,
      fogOn: () => this.scene.fogOn
    }), this.input.selected = this.sel, this.resize(), this.aplicarPapel();
    const o = this.scene.camera.cam, i = o.position.clone();
    this.hud.projetor = (r, n) => (i.set(r, Et(s.map, r, n) + 0.6, n).project(o), [(i.x + 1) / 2 * innerWidth, (1 - i.y) / 2 * innerHeight, i.z < 1 && Math.abs(i.x) < 1.05 && Math.abs(i.y) < 1.05]), nt && (this.hud.setTribos(nt.nomes), nt.olhando && !Nr(s) && this.scene.setFog(!1), nt.aviso && nt.aviso.ate > performance.now() && this.hud.toast(nt.aviso.texto), nt.aviso = null);
  }
  porSinal(t, a) {
    const s = nt, o = this.sinalTipo ? Sr.indexOf(this.sinalTipo) : -1;
    if (this.setMode("normal"), !s || o < 0) return;
    const i = Math.max(0, Math.min(this.world.size - 1, Math.floor(t))), r = Math.max(0, Math.min(this.world.size - 1, Math.floor(a)));
    s.conn.sinal(o, i, r), this.mostrarSinal(mt, o, i, r);
  }
  /** o sinal de um aliado (ou o meu): marca no mapa e no minimapa, o anel no chão, um aviso e um som */
  mostrarSinal(t, a, s, o) {
    const i = Sr[a], r = t === mt ? g("tribe.you") : nt?.nomes[t] || g("sala.computador");
    if (!i || s < 0 || o < 0 || s >= this.world.size || o >= this.world.size) return;
    this.hud.addMarca(s + 0.5, o + 0.5, i, r), this.minimap.marcar(s + 0.5, o + 0.5, Gr[t] ?? "#fff"), this.scene.ping(s + 0.5, o + 0.5, i === "atacar" ? "attack" : i === "ajuda" ? "move" : "work");
    const n = performance.now();
    t !== mt && n - (this.ultimoSinal.get(t) ?? -1e9) > 1500 && (this.ultimoSinal.set(t, n), this.hud.toast(g("sinal.de", { name: r, sinal: g(`sinal.${i}`) }), (s + 0.5) * 256, (o + 0.5) * 256, "sinal"), Ze("soft"));
  }
  /** partida online: a minha tribo perdeu e a partida continua (posso olhar ou sair). Sem o time, a partida acabou para
   *  mim: as medalhas e as estatísticas (D43) já valem */
  perdeuTribo() {
    if (!nt || this.ended) return;
    this.setMode("normal"), this.sel.clear();
    const t = Nr(this.world);
    t || this.fotografa("defeat"), $t.showOlhar(t, t ? void 0 : () => {
      this.fim && this.premio && $t.showEstat(this.fim, this.premio, g("online.perdeu"), !0);
    });
  }
  /** D43: os nomes das tribos na tela do fim (a minha, as cores, ou os apelidos da partida online) */
  nomesDasTribos() {
    const t = nt;
    return this.world.players.map((a, s) => s === mt ? g("tribe.you") : t ? t.nomes[s] ? a.ai ? g("online.computadorDe", { name: t.nomes[s] }) : t.nomes[s] : `${g("sala.computador")} (${g(`cor.${s}`)})` : g(`tribe.${s}`));
  }
  /** D43: tira a foto do fim e dá as medalhas (só na primeira vez em cada partida; a foto é sempre a de agora) */
  fotografa(t) {
    const a = nt ? nt.modo === 2 ? "time" : "tribo" : void 0;
    this.fim = Cm(this.world, mt, this.nomesDasTribos(), t, a), this.premio || (this.premio = zm(this.fim));
  }
  reabrirFim() {
    const t = this.fimCartao;
    t && (this.setMode("normal"), $t.showEnd(t.result, Math.floor(this.world.tick / 600), this.world.players[mt].era, t.online, this.fim ?? void 0, this.premio ?? void 0, !1, t.desc));
  }
  aplicarPapel() {
    const t = to();
    if (t !== this.papelVisto) {
      if (this.papelVisto = t, this.hud.setPapel(t, At?.parceiro ?? ""), this.input.papel = t, t && this.sel.size > 1)
        for (const a of [...this.sel]) Ds(this.world, t, a) || this.sel.delete(a);
      this.hud.refresh();
    }
  }
  /** som de seleção (sem vozes): ferramenta, tambor, ou o som da construção ou do bicho */
  selectSound() {
    const t = this.world, a = [...this.sel][0];
    if (a === void 0 || !t.alive[a] || t.owner[a] !== mt) return;
    if (t.isBuilding(a)) {
      const o = t.bdef(a).key;
      Ze(o === "pen" ? "animal.sheep" : o === "stable" ? "animal.horse" : o === "forge" ? "work.pickMetal" : o === "market" ? "soft" : "sel.building");
      return;
    }
    const s = t.kind[a];
    Ze(s === pt.villager ? "sel.villager" : s === pt.dog ? "animal.dog" : s === pt.horseman ? "animal.horse" : "sel.soldier");
  }
  own(t) {
    const a = this.world, s = [];
    for (let o = 0; o < a.top; o++) a.isUnit(o) && a.owner[o] === mt && t(o) && s.push(o);
    return s;
  }
  select(t) {
    this.sel.clear();
    for (const a of t) this.sel.add(a);
    this.setMode("normal");
  }
  focus(t) {
    if (!t.length) return;
    let a = 0, s = 0;
    for (const o of t)
      a += this.world.x[o] / 256, s += this.world.z[o] / 256;
    this.scene.camera.tx = a / t.length, this.scene.camera.tz = s / t.length;
  }
  setMode(t) {
    this.mode = t, t !== "place" && (this.scene.setGhost(null), this.scene.setWallGhost(null), this.muro = [], this.muroTracos = [], this.muroPrevia = [], this.wallTiles = []), this.hud.setMode(t, this.place.ok, this.isMuro() ? this.wallTiles.length : -1, t === "place" ? this.placeKey : "", this.muro.length), this.hud.refresh();
  }
  startPlace(t) {
    if (this.placeKey = t, this.mode = "place", this.hud.resetCard(), dt[It[t]]?.wall || dt[It[t]]?.estrada) {
      this.muro = [], this.muroTracos = [], this.muroPrevia = [], this.renderMuro();
      return;
    }
    this.movePlace(this.scene.camera.x, this.scene.camera.z);
  }
  // ── muro desenhado (D35) ──
  /** desenhando com o dedo: o muro (D35) ou a estrada (M3), que se desenha igual */
  isMuro() {
    const t = dt[It[this.placeKey]];
    return this.mode === "place" && !!(t?.wall || t?.estrada);
  }
  isEstrada() {
    return this.mode === "place" && !!dt[It[this.placeKey]]?.estrada;
  }
  /** blocos de A até B, sempre encostados de lado (sem pular na diagonal) */
  wallLine(t, a, s, o) {
    const i = this.world.size, r = [a * i + t], n = Math.sign(s - t), l = Math.sign(o - a), c = s - t, d = o - a, h = Math.hypot(c, d) || 1, f = (b, y) => Math.abs((b - t) * d - (y - a) * c) / h;
    let u = t, m = a;
    for (; (u !== s || m !== o) && r.length < oa * 2; )
      u === s ? m += l : m === o || f(u + n, m) <= f(u, m + l) ? u += n : m += l, r.push(m * i + u);
    return r;
  }
  /** põe o bloco (tx, tz) no muro, ligado ao último por blocos encostados de lado; `solto`: começa um pedaço novo */
  muroAte(t, a, s) {
    const o = this.world.size;
    if (t < 0 || a < 0 || t >= o || a >= o) return;
    const i = this.muro[this.muro.length - 1], r = i === void 0 || s ? [a * o + t] : this.wallLine(i % o, Math.floor(i / o), t, a).slice(1);
    for (const n of r) {
      if (this.muro.length >= oa) break;
      this.muro.includes(n) || this.muro.push(n);
    }
  }
  /** o dedo (ou o mouse) desenhando: arrastar desenha à mão; tocar liga o último bloco ao tocado em linha reta */
  desenha(t, a, s) {
    if (!this.isMuro()) return;
    const o = this.world.size, i = Math.floor(a), r = Math.floor(s), n = this.muro.length;
    if (t === "start") {
      const l = this.muro[this.muro.length - 1], c = l !== void 0 && Math.abs(l % o - i) <= 1 && Math.abs(Math.floor(l / o) - r) <= 1;
      this.muroTracos.push(this.muro.length), this.muroAte(i, r, !c);
    } else t === "move" ? this.muroAte(i, r, !1) : t === "tap" && (this.muroTracos.push(this.muro.length), this.muroAte(i, r, !1));
    this.muroTracos.length && this.muroTracos[this.muroTracos.length - 1] === this.muro.length && t !== "move" && this.muroTracos.pop(), this.muro.length >= oa && t !== "end" && (t !== "move" || this.muro.length !== n) ? Ze("place.bad") : this.muro.length !== n && t !== "move" && Ze("order.work"), this.muroPrevia = [], this.renderMuro();
  }
  /** desfaz o último traço */
  muroDesfaz() {
    !this.isMuro() || !this.muroTracos.length || (this.muro.length = this.muroTracos.pop(), this.muroPrevia = [], this.renderMuro());
  }
  /** a prévia: verde o que dá para construir, vermelho o que não dá (lugar ocupado); a linha até o cursor, na cor da madeira.
   *  D37: cada bloco é pago quando o coletor começa a construí-lo; para desenhar, basta o material do primeiro bloco */
  renderMuro() {
    const t = this.world, a = t.size, s = this.isEstrada() ? this.placeKey : t.muroDaEra(t.players[mt].era) ?? this.placeKey, o = t.canAfford(mt, dt[It[s]].cost), i = this.muroPrevia.filter((l) => !this.muro.includes(l)), r = [...this.muro, ...i], n = r.map((l) => o && t.canPlace(mt, s, l % a, Math.floor(l / a)));
    this.wallTiles = this.muro.filter((l, c) => n[c]), this.place = { tx: 0, tz: 0, ok: this.wallTiles.length > 0 }, this.scene.setWallGhost(r, n, this.muro.length, s), this.hud.setMode("place", this.place.ok, this.wallTiles.length, this.placeKey, this.muro.length);
  }
  movePlace(t, a) {
    if (this.mode !== "place") return;
    if (this.isMuro()) {
      const l = this.world.size, c = Math.floor(t), d = Math.floor(a), h = this.muro[this.muro.length - 1];
      if (c < 0 || d < 0 || c >= l || d >= l) return;
      this.muroPrevia = h === void 0 ? [d * l + c] : this.wallLine(h % l, Math.floor(h / l), c, d).slice(1, oa - this.muro.length + 1), this.renderMuro();
      return;
    }
    const s = this.world, o = dt[It[this.placeKey]], i = Math.round(t - o.size / 2), r = Math.round(a - o.size / 2), n = s.canPlace(mt, this.placeKey, i, r) && s.canAfford(mt, o.cost);
    this.place = { tx: i, tz: r, ok: n }, this.scene.setGhost(this.placeKey, i, r, n), this.hud.setMode("place", n, -1, this.placeKey);
  }
  confirmPlace(t) {
    const a = this.world, s = this.own((i) => this.sel.has(i) && a.kind[i] === pt.villager);
    if (this.mode !== "place" || !s.length) {
      this.setMode("normal");
      return;
    }
    if (!this.place.ok) {
      this.hud.toast(g("place.bad"), void 0, void 0, "place"), Ze("place.bad");
      return;
    }
    if (this.isMuro()) {
      this.send({ type: this.isEstrada() ? "road" : "wall", player: mt, ids: s, tiles: this.wallTiles.slice() }), Ze("place"), Xo(this.isEstrada() ? "construir" : "muralha");
      const i = this.wallTiles[0];
      this.scene.ping(i % a.size + 0.5, Math.floor(i / a.size) + 0.5, "work"), this.setMode("normal"), this.hud.resetCard();
      return;
    }
    this.send({ type: "build", player: mt, ids: s, key: this.placeKey, tx: this.place.tx, tz: this.place.tz }), Ze("place"), Xo("construir");
    const o = dt[It[this.placeKey]];
    this.scene.ping(this.place.tx + o.size / 2, this.place.tz + o.size / 2, "work"), t && a.canAfford(mt, { wood: (o.cost.wood ?? 0) * 2, stone: (o.cost.stone ?? 0) * 2 }) ? (this.place.ok = !1, this.scene.setGhost(this.placeKey, this.place.tx, this.place.tz, !1)) : (this.setMode("normal"), this.hud.resetCard());
  }
  pause() {
    if (this.ended) {
      this.reabrirFim();
      return;
    }
    if (nt) {
      this.setMode("normal");
      const t = Ko();
      if (t && nt.ativo && !this.paused) {
        this.paused = !0;
        const a = nt.host.turno(this.world, !0);
        a && nt.conn.turno(a), nt.conn.pausa(!0);
      }
      $t.showOnline(Ge, t);
      return;
    }
    if (At?.papel === "convidado") {
      this.setMode("normal"), $t.showGuest(At.parceiro, Ge, At.papelConvidado);
      return;
    }
    if (this.paused = !0, this.setMode("normal"), $t.showPause(Math.floor(this.world.tick / 600), Ge, this.owner, Fi(), this.world.beta), Ha(), At?.papel === "anfitriao" && At.ativo) {
      const t = At.host.turno(this.world, !0);
      t && At.amigo.turno(t), $i(!0);
    }
  }
  dicas() {
    this.ended || (this.setMode("normal"), !At && !nt && !this.paused && (this.paused = !0, this.dicasPausou = !0), this.hud.abrirDicas(() => {
      this.dicasPausou && (this.dicasPausou = !1, $t.open || (this.paused = !1));
    }));
  }
  resume() {
    const t = this.paused;
    this.paused = this.dicasPausou, $t.hide(), At?.papel === "anfitriao" && At.ativo && $i(!1), nt && Ko() && nt.ativo && t && nt.conn.pausa(!1);
  }
  /** jogo sem conta: passa para a conta em que a pessoa entrou (no aparelho, vai para o lugar dela) */
  adopt() {
    const t = Ia();
    !this.owner && t && (fn("", t), this.owner = t);
  }
  /** salva no aparelho (no lugar da conta dona do jogo) e, se a pessoa estiver nessa conta, na nuvem */
  async save() {
    if (this.ended || this.guest || this.naRede) return "fail";
    await Ha(), this.adopt();
    const { d: t, ok: a } = H0(this.world, this.owner), s = await G0(t, this.owner);
    return a || La("problema", { tipo: "aparelho" }), s === "fail" && La("problema", { tipo: "nuvem" }), s === "ok" ? a ? "both" : "cloudOnly" : a ? s === "fail" ? "localOnly" : s === "other" && this.owner ? "other" : "local" : "fail";
  }
  /** salva sem esperar (a cada 5 min, ao sair da partida e ao fechar a aba) */
  autoSave(t = !1) {
    if (this.ended || this.guest || this.naRede) return;
    this.adopt();
    const { d: a, ok: s } = H0(this.world, this.owner);
    !s && !t && La("problema", { tipo: "aparelho" }), G0(a, this.owner, t).then((o) => {
      o === "fail" && !t && La("problema", { tipo: "nuvem" });
    });
  }
  resize() {
    this.scene.resize(innerWidth, innerHeight);
  }
  /** ordem de quem joga: sozinho ou anfitrião, entra no jogo; no jogo de um amigo, vai para o anfitrião, que a põe no jogo */
  send(t) {
    const a = rc(this.world, to(), t);
    if (!a) return !1;
    if (At?.papel === "convidado") At.amigo.ordem(Fr(a));
    else if (nt && !Ko()) {
      if (!nt.ativo) return !1;
      nt.conn.ordem(Fr(a));
    } else this.world.issue(a, !0);
    return !0;
  }
  /** o anfitrião vê onde o amigo mandou (o mesmo sinal das ordens) */
  pingAmigo(t) {
    const a = this.world, s = a.size;
    t.type === "move" || t.type === "amove" || t.type === "rally" ? this.scene.ping(t.x / 256, t.z / 256, t.type === "amove" ? "attack" : "move") : t.type === "gather" ? this.scene.ping(t.k % s + 0.5, Math.floor(t.k / s) + 0.5, "work") : (t.type === "work" || t.type === "attack") && a.alive[t.target] ? this.scene.ping(a.x[t.target] / 256, a.z[t.target] / 256, t.type === "attack" && a.owner[t.target] !== Nt ? "attack" : "work") : t.type === "build" && this.scene.ping(t.tx + 1, t.tz + 1, "work");
  }
  /** câmera e seleção, para continuar iguais quando o jogo recarrega (o amigo entrou ou pediu o jogo de novo) */
  view() {
    const t = this.scene.camera;
    return { tx: t.tx, tz: t.tz, yaw: t.tyaw, dist: t.tdist, sel: [...this.sel] };
  }
  setView(t) {
    const a = this.scene.camera;
    a.x = a.tx = t.tx, a.z = a.tz = t.tz, a.yaw = a.tyaw = t.yaw, a.dist = a.tdist = t.dist;
    for (const s of t.sel) this.world.isUnit(s) && this.world.owner[s] === mt && this.sel.add(s);
  }
  /** convidado: anda até o passo que o anfitrião já mandou (mais depressa quando fica para trás) e confere a partida */
  seguir(t, a) {
    const s = this.world, o = a.guest, i = o.ate - s.tick;
    if (i > 0) {
      this.acc += t * (a.pausado || i > 30 ? 6 : i > 6 ? 2 : 1);
      let n = 0;
      for (; this.acc >= ga && s.tick < o.ate && n < 40; )
        s.step(), o.depoisDoPasso(s), this.acc -= ga, n++;
    }
    s.tick >= o.ate && (this.acc = Math.min(this.acc, ga * 0.95));
    const r = !a.pausado && performance.now() - a.ultimoTurno > 4e3;
    r !== a.parado && !a.amigo.reconectando && (a.parado = r, this.hud.setFaixa(r ? g("amigo.espera") : a.pausado ? g("amigo.pausado") : null)), (o.divergiu || o.ate - s.tick > 600) && !a.pediu && (a.pediu = !0, a.amigo.pedir(), this.hud.setFaixa(g("amigo.sincronizando")), ce("amigo", { acao: "sincronizou", papel: "convidado" }));
  }
  /** partida online, quem não dá o ritmo: como o convidado do jogo com um amigo */
  seguirOnline(t, a) {
    const s = this.world, o = a.guest, i = o.ate - s.tick;
    if (i > 0) {
      this.acc += t * (a.pausado || i > 30 ? 6 : i > 6 ? 2 : 1);
      let n = 0;
      for (; this.acc >= ga && s.tick < o.ate && n < 40; )
        s.step(), o.depoisDoPasso(s), this.acc -= ga, n++;
    }
    s.tick >= o.ate && (this.acc = Math.min(this.acc, ga * 0.95));
    const r = !a.pausado && performance.now() - a.ultimoTurno > 4e3;
    r !== a.parado && !a.conn.reconectando && (a.parado = r, this.hud.setFaixa(r ? g("online.esperaAnf", { name: a.nomes[a.anf] || "" }) : a.pausado ? g("online.pausado", { name: a.nomes[a.anf] || "" }) : null)), (o.divergiu || o.ate - s.tick > 600) && !a.pediu && (a.pediu = !0, a.conn.pedir(), this.hud.setFaixa(g("online.sincronizando")));
  }
  frame(t) {
    const a = this.world, s = At, o = s?.papel === "anfitriao" && s.ativo ? s.host : null, i = nt, r = i && i.ativo && i.anf === i.eu ? i.host : null;
    if (s?.papel === "convidado")
      s.ativo && this.seguir(t, s);
    else if (i && !r)
      i.ativo && this.seguirOnline(t, i);
    else if (!this.paused) {
      this.acc += t;
      let c = 0;
      for (; this.acc >= ga && c < 4; )
        a.step(), o?.depoisDoPasso(a), r?.depoisDoPasso(a), this.acc -= ga, c++;
      c === 4 && (this.acc = 0);
    }
    if (o) {
      const c = o.turno(a);
      c && s.amigo.turno(c);
    }
    if (r) {
      const c = r.turno(a);
      c && i.conn.turno(c);
    }
    const n = a.drain();
    if (n.length) {
      this.scene.consume(n), this.hud.onEvents(n), this.snd.onEvents(n);
      for (const c of n)
        (c.t === "tree" || c.t === "res" && a.resKind[c.k] === 0) && this.minimap.clearTile(c.k), c.t === "age" && c.player === mt && !this.guest && !this.naRede && ce("era_nova", { era: c.era, min: Gi(a.tick) }), c.t === "msg" && c.player === mt && !this.guest && !this.naRede && this.medir(c.key), c.t === "msg" && c.player === mt && c.key === `defeated.${mt}` && this.naRede && a.outcome === "playing" && this.perdeuTribo(), c.t === "end" && !this.ended && this.end(a.resultadoDe(mt, c), c.maravilha);
    }
    this.input.update(t);
    for (const c of [...this.sel]) a.alive[c] || this.sel.delete(c);
    this.time += t, this.scene.render(t, this.paused ? 1 : this.acc / ga, this.sel, this.time), this.minimap.update(t, this.scene.fogOn, innerWidth, innerHeight), this.hud.update(t), this.snd.update(t, this.paused), !this.paused && !this.ended && !this.guest && !this.naRede && (this.saveT += t) > 300 && (this.saveT = 0, this.autoSave());
    const l = Math.floor(a.tick / 600);
    if (!this.ended && !this.guest && !this.naRede && l > this.marco) {
      for (const c of xu) c > this.marco && c <= l && ce("marco_partida", { min: c });
      this.marco = l;
    }
    if (!Y0 && !this.paused && !document.hidden && (this.perfT += t, this.perfT > 10 && this.perfN++, this.perfT >= 40 && (Y0 = !0, ce("desempenho", { fps: vu(this.perfN / (this.perfT - 10)), q: ["alta", "media", "baixa"][Ge] }))), Ai && !this.paused && (this.autoT += t, this.autoN++, this.autoT > 4)) {
      Ai = !1;
      const c = this.autoN / this.autoT;
      c < 40 && Ge < 2 && (Vc(Ge + 1), this.scene.setQuality(Ge), this.hud.toast(g("q.auto", { q: g(`q.${Ps[Ge].key}`), fps: Math.round(c) })));
    }
  }
  /** avisos da partida para a medição anônima do site (o que cada um quer dizer: docs/09-medicao.md) */
  medir(t) {
    const [a, s] = t.split("."), o = this.world, i = o.players[mt].era, r = Number(s) === Se ? "barbaros" : "rival";
    a === "centerDanger" ? ce("centro_em_perigo", { por: r, era: i }) : a === "centerLost" ? this.derrotaPor = r : a === "hunger" && ce("fome", { era: i, ano: Math.min(3, o.year) });
  }
  end(t, a) {
    const s = this.world, o = a === void 0 ? void 0 : g(t === "victory" ? "end.mar.victory.d" : "end.mar.defeat.d", { p: a === mt ? g("tribe.you") : this.nomesDasTribos()[a] ?? "" });
    if (this.naRede) {
      ce("amigo", { acao: t === "victory" ? "venceu" : "perdeu", papel: Ko() ? "anfitriao" : "convidado" });
      const i = nt?.modo === 2 ? "time" : "tribo";
      this.fotografa(t), this.fimCartao = { result: t, online: i, desc: o }, this.ended = !0, this.setMode("normal"), $t.showEnd(t, Math.floor(s.tick / 600), s.players[mt].era, i, this.fim, this.premio, !0, o);
      return;
    }
    this.guest || (t === "victory" ? ce("fim_vitoria", { era: s.players[mt].era, min: Gi(s.tick) }) : ce("fim_derrota", { por: this.derrotaPor || "rival", min: Gi(s.tick) }), un(this.owner), bp(this.owner)), this.fotografa(t), this.fimCartao = { result: t, desc: o }, this.ended = !0, this.setMode("normal"), $t.showEnd(t, Math.floor(this.world.tick / 600), this.world.players[mt].era, void 0, this.fim, this.premio, !0, o);
  }
  dispose() {
    this.snd.dispose(), this.input.dispose(), this.hud.dispose(), this.scene.dispose();
  }
}
let G = null, At = null;
const Kc = (e, t, a = null) => ({ amigo: e, papel: t, parceiro: "", ativo: !1, pediu: !1, pausado: !1, parado: !1, ultimoTurno: performance.now(), host: new Lc(), guest: new jc(), papelConvidado: a });
function to() {
  const e = At;
  return !e || !e.papelConvidado ? null : e.papel === "convidado" ? e.papelConvidado : e.ativo ? Oi(e.papelConvidado) : null;
}
function $i(e) {
  const t = At;
  t?.papel === "anfitriao" && t.amigo.pausa(e, rm(t.papelConvidado));
}
const Ti = (e, t) => $t.setConvite({ estado: t, codigo: e.amigo.codigo, nome: t === "junto" ? e.parceiro : void 0, papel: e.papelConvidado ?? void 0 });
async function Bp(e) {
  if (!(!G || At || G.ended)) {
    $t.setConvite({ estado: "criando" });
    try {
      At = Kc(await ho.convidar(Fp), "anfitriao", e), ce("amigo", { acao: "convidou", papel: e });
    } catch {
      $t.setConvite({ estado: "erro" });
    }
  }
}
function Dp() {
  const e = At;
  if (!e || e.papel !== "anfitriao" || !e.papelConvidado) return;
  e.papelConvidado = Oi(e.papelConvidado), e.ativo && $i(G?.paused ?? !1), Ti(e, e.ativo ? "junto" : "aberto"), G?.aplicarPapel();
  const t = to();
  t && G?.hud.toast(g("papel.agora", { papel: g(`papel.${t}`) }));
}
function Fp(e) {
  const t = At;
  if (!(!t || t.papel !== "anfitriao"))
    switch (e.t) {
      case "codigo":
        Ti(t, "aberto");
        break;
      case "entrou": {
        const a = t.ativo;
        t.parceiro = e.nome, Ti(t, "junto"), X0(!a), a || (G?.hud.toast(t.papelConvidado ? g("amigo.entrouComo", { name: e.nome, papel: g(`papel.${t.papelConvidado}`) }) : g("amigo.entrou", { name: e.nome })), ce("amigo", { acao: "entrou", papel: "anfitriao" }));
        break;
      }
      case "saiu":
        K0(t, e.nome);
        break;
      case "ordem":
        if (t.ativo && G && !G.ended) {
          const a = G.world, s = t.host.ordemDoAmigo(a, e.d, mt, (o) => rc(a, t.papelConvidado, o));
          s && G.pingAmigo(s);
        }
        break;
      // só o que é do papel dele (D31)
      case "pede":
        t.ativo && (X0(!1), ce("amigo", { acao: "sincronizou", papel: "anfitriao" }));
        break;
      case "caiu":
        G?.hud.setFaixa(g("amigo.caiu"));
        break;
      case "reconectou":
        G?.hud.setFaixa(null), e.sozinho && t.ativo && K0(t, t.parceiro);
        break;
      case "erro":
        Xc(!1), $t.setConvite({ estado: "erro" });
        break;
    }
}
function K0(e, t) {
  e.ativo = !1, G && (G.world.onApplied = null, G.hud.setAmigo(null), G.hud.toast(g(e.papelConvidado ? "amigo.saiuTudo" : "amigo.saiu", { name: t })), G.aplicarPapel()), Ti(e, "aberto");
}
function X0(e) {
  const t = G, a = At;
  if (!t || !a || t.ended) return;
  const s = JSON.stringify(hn(t.world)), o = Gs(JSON.parse(s));
  for (const r of t.world.takePendingExt()) o.issue(r, !0);
  const i = t.paused && !e;
  za(o, t.owner, t.view()), a.host.ligar(o), a.ativo = !0, a.amigo.jogo(s), G.hud.setAmigo(a.parceiro), G.aplicarPapel(), i ? G.pause() : $i(!1);
}
function Xc(e = !0) {
  const t = At;
  !t || t.papel !== "anfitriao" || (At = null, t.amigo.sair(), G && (G.world.onApplied = null, G.hud.setAmigo(null), G.hud.setFaixa(null), G.aplicarPapel()), $t.setConvite(null), e && ce("amigo", { acao: "encerrou", papel: "anfitriao" }));
}
function Np(e) {
  At || G || ($t.setAmigoMsg(g("amigo.entrando"), !0), At = Kc(ho.entrar(e, wp), "convidado"));
}
function wp(e) {
  const t = At;
  if (!(!t || t.papel !== "convidado"))
    switch (e.t) {
      case "oi":
        t.parceiro = e.nome, $t.setAmigoMsg(g("amigo.entrandoEm", { name: e.nome }), !0);
        break;
      case "jogo": {
        if (e.v !== co) {
          sr(g("amigo.erro.t"), g("amigo.versao"));
          return;
        }
        let a = null;
        try {
          a = Gs(e.d);
        } catch {
          a = null;
        }
        if (!a) {
          t.pediu = !0, t.amigo.pedir();
          return;
        }
        const s = !G;
        za(a, "", G ? G.view() : void 0), t.guest.ligar(a), t.ativo = !0, t.pediu = !1, t.parado = !1, t.ultimoTurno = performance.now(), G.hud.setAmigo(t.parceiro), G.hud.setFaixa(t.pausado ? g("amigo.pausado") : null), s && ce("amigo", { acao: "entrou", papel: "convidado" });
        break;
      }
      case "turno":
        t.ativo && G && (t.ultimoTurno = performance.now(), t.guest.receber(G.world, e.d));
        break;
      case "pausa": {
        t.pausado = e.on, t.ultimoTurno = performance.now(), G?.hud.setFaixa(e.on ? g("amigo.pausado") : null);
        const a = nm(e.papel);
        if (a !== t.papelConvidado) {
          const s = t.papelConvidado;
          t.papelConvidado = a, G?.aplicarPapel(), a && G && G.hud.toast(g(s ? "papel.agora" : "papel.voceE", { papel: g(`papel.${a}`) }));
        }
        break;
      }
      case "espera":
        G?.hud.setFaixa(g("amigo.espera"));
        break;
      case "voltou":
        t.ultimoTurno = performance.now(), t.parado = !1, G?.hud.setFaixa(g("amigo.sincronizando"));
        break;
      // o jogo vem de novo
      case "caiu":
        G?.hud.setFaixa(g("amigo.caiu")), ce("amigo", { acao: "caiu", papel: "convidado" });
        break;
      case "reconectou":
        t.ultimoTurno = performance.now(), t.parado = !1, G?.hud.setFaixa(g("amigo.sincronizando"));
        break;
      // a sala avisa o anfitrião, que manda o jogo de novo
      case "fim":
        sr(g("amigo.fim.t"), g("amigo.fim")), ce("amigo", { acao: "fim", papel: "convidado" });
        break;
      case "erro":
        sr(g("amigo.erro.t"), !e.msg || e.msg === "rede" ? g("amigo.semRede") : e.msg);
        break;
    }
}
function sr(e, t) {
  const a = At;
  At = null, a?.amigo.sair(), G ? (G.paused = !0, G.hud.setFaixa(null), $t.showInfo(e, t)) : $t.setAmigoMsg(t, !1);
}
let nt = null;
function Ys(e) {
  G?.hud.toast(e), nt && (nt.aviso = { texto: e, ate: performance.now() + 4e3 });
}
const Ko = () => !!nt && nt.anf === nt.eu, Nr = (e) => e.players.some((t, a) => e.time(a) === e.time(mt) && !t.defeated), Yc = (e) => ({ conn: e, eu: -1, anf: 0, modo: 1, nomes: [], fora: /* @__PURE__ */ new Set(), host: new Lc(), guest: new jc(), ativo: !1, pediu: !1, pausado: !1, parado: !1, ultimoTurno: performance.now(), olhando: !1, aviso: null }), es = (e) => nt?.nomes[e] || g("sala.computador");
async function Lp() {
  if (!(nt || At || G)) {
    $t.setPartidaMsg(g("online.criando"), !0);
    try {
      nt = Yc(await bo.nova(Jc)), ce("amigo", { acao: "criou", papel: "anfitriao" });
    } catch {
      $t.setPartidaMsg(g("online.erroCriar"), !1);
    }
  }
}
function jp(e) {
  nt || At || G || ($t.setPartidaMsg(g("online.entrando"), !0), nt = Yc(bo.entrar(e, Jc)));
}
function Jc(e) {
  const t = nt;
  if (t)
    switch (e.t) {
      case "sala":
        t.eu = e.sala.eu, $t.setPartidaMsg("", !1), $t.showLobby(e.sala);
        break;
      case "comeca":
        _p(t, e.c);
        break;
      case "turno":
        t.ativo && G && t.anf !== t.eu && (t.ultimoTurno = performance.now(), t.guest.receber(G.world, e.d));
        break;
      case "jogo":
        Hp(t, e.v, e.d);
        break;
      case "pausa":
        t.anf !== t.eu && (t.pausado = e.on, t.ultimoTurno = performance.now(), G?.hud.setFaixa(e.on ? g("online.pausado", { name: es(t.anf) }) : null));
        break;
      case "ordem":
        t.anf === t.eu && t.ativo && G && !G.ended && t.nomes[e.v] && !t.fora.has(e.v) && t.host.ordemDoAmigo(G.world, e.d, e.v);
        break;
      case "pede":
        t.anf === t.eu && t.ativo && ii();
        break;
      case "sinal":
        G && t.ativo && G.world.aliado(mt, e.v) && G.mostrarSinal(e.v, e.tipo, e.x, e.z);
        break;
      case "caiu":
        if (!G) break;
        e.v === t.anf ? G.hud.setFaixa(g("online.esperaAnf", { name: es(e.v) })) : Ys(g("online.caiu", { name: es(e.v) }));
        break;
      case "voltou":
        G && (Ys(g("online.voltou", { name: es(e.v) })), e.v === t.anf && G.hud.setFaixa(g("online.sincronizando"))), t.anf === t.eu && ii();
        break;
      case "saiu":
        t.fora.add(e.v), G && Ys(g("online.saiu", { name: es(e.v) })), t.anf === t.eu && t.ativo && G && !G.ended && G.world.players[e.v] && !G.world.players[e.v].ai && (G.world.issue({ type: "ia", player: e.v }, !0), ce("amigo", { acao: "assumiu", papel: "anfitriao" }));
        break;
      case "anfitriao":
        t.anf = e.v;
        for (const a of e.fora) t.fora.add(a);
        if (e.v === t.eu) {
          if (!G || !t.ativo) {
            t.conn.cede();
            break;
          }
          for (const a of t.fora) G.world.players[a] && !G.world.players[a].ai && G.world.issue({ type: "ia", player: a }, !0);
          Ys(g("online.anfitriaoVoce")), ii();
        } else
          t.pediu = !0, Ys(g("online.anfitriao", { name: es(e.v) })), G?.hud.setFaixa(g("online.sincronizando"));
        break;
      case "reconectando":
        G ? G.hud.setFaixa(g("online.reconectando")) : $t.setPartidaMsg(g("online.reconectando"), !0);
        break;
      case "fim":
        wr(e.motivo === "criador" ? g("sala.fechou") : g("online.fim"));
        break;
      case "erro":
        wr(!e.msg || e.msg === "rede" ? g("online.semRede") : e.msg);
        break;
    }
}
function _p(e, t) {
  e.eu = t.eu, e.anf = t.anf, e.modo = t.modo, e.nomes = t.vagas;
  for (const o of t.fora) e.fora.add(o);
  if (mt = t.eu, t.volta) {
    e.anf === e.eu ? G && e.ativo ? ii() : e.conn.cede() : (e.pediu = !0, G?.hud.setFaixa(g("online.sincronizando")));
    return;
  }
  const a = yi[t.modo] ?? yi[1], s = new Zr(t.semente, a.vagas, { humanos: hm(t.vagas), times: a.times, difficulty: t.dif, regras: t.regras });
  za(s, ""), e.anf === e.eu ? e.host.ligar(s) : e.guest.ligar(s), e.ativo = !0, e.ultimoTurno = performance.now(), G?.hud.toast(g("online.voceE", { cor: g(`cor.${t.eu}`) })), e.anf === e.eu && ce("amigo", { acao: "comecou", papel: "anfitriao" });
}
function Hp(e, t, a) {
  if (e.anf === e.eu || G?.ended) return;
  if (t !== co) {
    wr(g("amigo.versao"));
    return;
  }
  let s = null;
  try {
    s = Gs(a);
  } catch {
    s = null;
  }
  if (!s) {
    e.conn.pedir();
    return;
  }
  mt = e.eu, za(s, "", G ? G.view() : void 0), e.guest.ligar(s), e.ativo = !0, e.pediu = !1, e.parado = !1, e.ultimoTurno = performance.now(), G.hud.setFaixa(e.pausado ? g("online.pausado", { name: es(e.anf) }) : null);
}
function ii() {
  const e = G, t = nt;
  if (!e || !t || e.ended) return;
  const a = JSON.stringify(hn(e.world)), s = Gs(JSON.parse(a));
  for (const r of e.world.takePendingExt()) s.issue(r, !0);
  const o = e.paused, i = $t.kind;
  za(s, "", e.view()), t.host.ligar(s), t.ativo = !0, t.pediu = !1, t.conn.jogo(a), o ? (G.paused = !0, i === "online" && $t.showOnline(Ge, !0), t.conn.pausa(!0)) : t.conn.pausa(!1), G.hud.setFaixa(null);
}
function wr(e) {
  const t = nt;
  if (nt = null, t?.conn.sair(), mt = 0, G) {
    G.paused = !0, G.hud.setFaixa(null), $t.showInfo(g("online.titulo"), e);
    return;
  }
  zo(), $t.showStartOnline(ls), $t.setPartidaMsg(e, !1);
}
function Up() {
  const e = nt;
  e && (e.ativo && ce("amigo", { acao: "saiu", papel: e.anf === e.eu ? "anfitriao" : "convidado" }), ri("online"));
}
let Y0 = !1;
const Xo = (e) => La("ordem_primeira", { tipo: e }), or = (e, t) => ce("partida_continuada", { era: e.players[mt].era, de: t });
pn.addEventListener("webglcontextlost", () => La("problema", { tipo: "webgl" }));
const Zc = {
  cont: async () => {
    const e = ls.save;
    if (!e) return;
    if (e.from === "cloud") {
      const a = await Dc();
      let s = null;
      try {
        s = a ? Gs(a) : null;
      } catch {
        s = null;
      }
      if (s && a) {
        np(a, e.owner), za(s, e.owner), or(s, "nuvem");
        return;
      }
      La("problema", { tipo: "carregar" });
    }
    const t = lp(e.owner);
    if (!t) {
      La("problema", { tipo: "carregar" }), un(e.owner), zo();
      return;
    }
    if (e.adopt) {
      const a = Ia();
      if (a) {
        fn("", a), za(t, a), or(t, "aparelho");
        return;
      }
    }
    za(t, e.owner), or(t, "aparelho");
  },
  start: (e, t, a) => {
    za(new Zr(zi("seed", Date.now() % 1000000007 >>> 0), e + 1, { humans: 1, difficulty: t, regras: a, testUnits: Math.min(600, zi("units", 0)) }), Ia()), ce("partida_nova", { rivais: e, dif: yu[t] ?? "normal" }), (qa.get("dicas") === "1" || qa.get("autostart") !== "1" && !am()) && G?.dicas();
  },
  resume: () => G?.resume(),
  save: () => G?.save() ?? Promise.resolve("fail"),
  quit: () => {
    G?.autoSave(), ri();
  },
  quality: (e) => {
    Vc(e), Ai = !1, G?.scene.setQuality(e);
  },
  help: () => {
    G?.resume(), G?.hud.openHelp();
  },
  watch: () => $t.hide(),
  toMenu: () => ri(nt ? "online" : ""),
  login: () => {
    U0();
  },
  profile: () => {
    pp();
  },
  // na pausa: entrou na conta, então o jogo (sem conta) passa para ela e já é salvo lá
  loginPause: async () => {
    if (await U0(), G && xs()) {
      const e = await G.save();
      $t.updatePause(G.owner, Fi(), e);
    }
  },
  convidar: (e) => {
    Bp(e);
  },
  trocarPapeis: () => Dp(),
  encerrarConvite: () => Xc(),
  entrarAmigo: (e) => Np(e),
  sairAmigo: () => {
    const e = At;
    At = null, e?.amigo.sair(), ri();
  },
  criarPartida: () => {
    Lp();
  },
  entrarPartida: (e) => jp(e),
  cfgPartida: (e, t, a) => nt?.conn.cfg(e, t, a),
  trocarVagas: (e, t) => nt?.conn.trocar(e, t),
  comecarPartida: () => nt?.conn.comecar(),
  sairPartida: () => Up(),
  olharPartida: () => {
    $t.hide(), nt && G && (nt.olhando = !0, Nr(G.world) || G.scene.setFog(!1));
  }
  // sem o time, vê o mapa inteiro
}, $t = new ap(Zc);
function za(e, t, a) {
  G?.dispose(), G = new Op(e, t), a && G.setView(a), $t.hide();
  const s = G;
  window.__amigo = () => At && { papel: At.papel, ativo: At.ativo, pediu: At.pediu, divergiu: At.guest.divergiu, ate: At.guest.ate, parceiro: At.parceiro }, window.__online = () => nt && { eu: nt.eu, anf: nt.anf, ativo: nt.ativo, pediu: nt.pediu, divergiu: nt.guest.divergiu, fora: [...nt.fora], olhando: nt.olhando }, window.__origines = {
    world: e,
    scene: s.scene,
    input: s.input,
    game: s,
    screen: (o, i, r = 0.5) => {
      const n = s.scene.camera.cam.position.clone().set(o, Et(e.map, o, i) + r, i).project(s.scene.camera.cam);
      return [(n.x + 1) / 2 * innerWidth, (1 - n.y) / 2 * innerHeight, n.z < 1 ? 1 : 0];
    }
  };
}
function ri(e = "") {
  if (At) {
    const t = At;
    At = null, t.amigo.sair();
  }
  if (nt) {
    const t = nt;
    nt = null, t.conn.sair();
  }
  mt = 0, $t.setConvite(null), G?.dispose(), G = null, st.setScene("menu"), ze.menu(), vo.setClearColor(1911332, 1), vo.clear(), zo(), e === "online" && ($t.setPartidaMsg("", !1), $t.showStartOnline(ls));
}
let ls = { acc: "loading", save: null, other: null }, ir = 0;
async function zo() {
  const e = ++ir;
  if (ls = J0(null, xs()), $t.showStart(ls), !xs()) return;
  const t = await gp();
  e !== ir || $t.kind !== "start" || (await Gp(t), !(e !== ir || $t.kind !== "start") && (ls = J0(t, !1), $t.updateStart(ls)));
}
async function Gp(e) {
  const t = Ia();
  if (!t || dp()) return;
  const a = cp("");
  if (a && e && !oo(t)) {
    const s = await Dc();
    s && s.seed === a.seed && a.tick >= s.tick && fn("", t);
  }
  hp();
}
function J0(e, t) {
  const a = Fi();
  if (a === "loading") return { acc: a, save: null, other: null };
  const s = Ia();
  if (s) {
    const i = e ? vp(e) : null, r = oo(s);
    if (i && (!r || (i.savedAt ?? 0) > (r.savedAt ?? 0))) return { acc: a, save: { meta: i, from: "cloud", owner: s, adopt: !1 }, other: null, pending: t };
    if (r) return { acc: a, save: { meta: r, from: "device", owner: s, adopt: !1 }, other: null, pending: t };
    const n = oo("");
    return { acc: a, save: n ? { meta: n, from: "device", owner: "", adopt: !0 } : null, other: null, pending: t };
  }
  const o = oo("");
  return { acc: a, save: o ? { meta: o, from: "device", owner: "", adopt: !1 } : null, other: up()[0]?.dono ?? null };
}
fp(() => {
  $t.kind === "start" ? zo() : $t.kind === "pause" && G && $t.updatePause(G.owner, Fi());
});
addEventListener("resize", () => {
  vo.setSize(innerWidth, innerHeight, !1), G?.resize();
});
vo.setSize(innerWidth, innerHeight, !1);
let Lr = performance.now();
const Qc = () => G?.autoSave(!0);
document.addEventListener("visibilitychange", () => {
  Lr = performance.now(), document.hidden ? Qc() : Ha();
});
addEventListener("pagehide", () => {
  if (Qc(), At?.papel === "anfitriao") {
    const e = At;
    At = null, e.amigo.sair();
  }
  if (nt) {
    const e = nt;
    nt = null, e.conn.sair();
  }
});
let Yo = 0, rr = 0, td = !1;
qa.get("autostart") === "1" && (window.__clock = { manual: (e) => {
  td = e;
}, step: (e) => G?.frame(e) });
function ed(e) {
  const t = Math.min(0.1, (e - Lr) / 1e3);
  Lr = e, G && !td && G.frame(t), rr++, Yo += t, Yo > 1 && (window.__fps = rr / Yo, rr = 0, Yo = 0), requestAnimationFrame(ed);
}
requestAnimationFrame(ed);
const ad = qa.get("sons") === "1" || location.hash === "#sons";
st.install();
ad || ze.menu();
document.addEventListener("click", (e) => {
  const t = e.target?.closest?.("button");
  t && t.closest("#hud, #menus") && t.id !== "btn-som" && t.id !== "btn-som-inicio" && Ze(t.getAttribute("aria-disabled") === "true" ? "ui.denied" : "ui.click");
}, !0);
window.__som = { ids: Rp, measure: qp, audio: st, played: Dr, music: ze };
ad ? Ip() : qa.get("autostart") === "1" ? Zc.start(Math.min(3, Math.max(1, zi("players", 4) - 1)), Math.min(2, zi("difficulty", 1)), qa.get("regras") === "beta" ? "beta" : "normal") : (zo(), mp());
vm().then((e) => $t.setAmigoDisponivel(e));
zp().then((e) => $t.setOnlineDisponivel(e));
const nr = document.getElementById("loading");
nr && (nr.style.opacity = "0", setTimeout(() => nr.remove(), 450));
