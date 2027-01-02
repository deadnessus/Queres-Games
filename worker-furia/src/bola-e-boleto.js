// Bola & Boleto online: o servidor da liga, para o Worker do Fúria (worker-furia/src/bola-e-boleto.js no queres-games).
// Feito pelo `npm run servidor` do repositório deadnessus/football-simulator. Versão 469ddda5.
// Não edite aqui: mude servidor/liga.js ou src/motor/ lá e copie de novo (servidor/LEIA-ME.md).
// src/motor/regras.js
var VERSAO = 16;
var ANO0 = 2012;
var SEMANAS = 20;
var AGENDA = 6;
var AGENDA_DE_PREPARO = 12;
var preparo = (semana) => semana === 1 || semana === SEMANAS;
var agendaDa = (semana) => preparo(semana) ? AGENDA_DE_PREPARO : AGENDA;
var DIVS = ["A", "B", "C", "D"];
var ACIMA = { D: "C", C: "B", B: "A", A: null };
var ABAIXO = { A: "B", B: "C", C: "D", D: null };
var LIGAS = ["A", "B", "C", "D1", "D2"];
var VAGAS = 20;
var RODADAS = VAGAS - 1;
var NIVEL = { A: 74, B: 64, C: 55, D: 48 };
var TETO = { A: 99, B: 74, C: 65, D: 57 };
var COPA_SEMANAS = [2, 4, 7, 9, 12, 15, 18];
var COPA_FASES = ["1ª fase", "2ª fase", "3ª fase", "Oitavas de final", "Quartas de final", "Semifinal", "Final"];
var COPA_PREMIO = [4e4, 9e4, 18e4, 38e4, 8e5, 13e5, 2e6];
var COPA_TITULO = 4e6;
var RENDA_DO_VISITANTE = 0.4;
var rodadaDa = (semana) => semana <= RODADAS ? semana : 0;
var faseDaCopa = (semana) => COPA_SEMANAS.indexOf(semana);
var ECON = {
  D: { cota: 47e4, k: 0.7, ingresso: 18, consumo: 4, minimo: 2e3, camisa: 60, escritorio: 3600, viagem: 5e3, falencia: -2e5, patrocinio: 0.6, acesso: 2e5, campeao: 12e4 },
  C: { cota: 87e4, k: 1, ingresso: 22, consumo: 5, minimo: 4e3, camisa: 75, escritorio: 5200, viagem: 7e3, falencia: -32e4, patrocinio: 1, acesso: 45e4, campeao: 25e4 },
  B: { cota: 28e5, k: 2.4, ingresso: 30, consumo: 7, minimo: 7e3, camisa: 105, escritorio: 15e3, viagem: 14e3, falencia: -9e5, patrocinio: 2.8, acesso: 15e5, campeao: 7e5 },
  A: { cota: 91e5, k: 7, ingresso: 45, consumo: 10, minimo: 12e3, camisa: 160, escritorio: 42e3, viagem: 22e3, falencia: -3e6, patrocinio: 8, acesso: 0, campeao: 45e5 }
};
var TORCIDA_ESPERADA = { D: 5500, C: 8500, B: 17e3, A: 36e3 };
var CAIXA_INICIAL = 37e4;
var TORCIDA_INICIAL = 5500;
var IDA = 0.3;
var ALUGUEL_DO_LUGAR = 4;
var ARQUIBANCADA_COMUM = { D: 0, C: 1, B: 3, A: 5 };
var FECHADO_NA_OBRA = 0.25;
var ENTRADA_DA_OBRA = 0.4;
var FERIAS_DA_OBRA = 4;
var MARCA = { D: 20, C: 35, B: 50, A: 65 };
var MEIO_DO_ANO = 10;
var VENDA_DE_CAMISA = 0.12;
var ELENCO_MAX = 34;
var ELENCO_MIN = 18;
var ANUNCIOS_MAX = 4;
var EMPRESTADOS_MAX = 5;
var ENTRE_PRESIDENTES = [0.5, 2.5];
var LUVAS = 0.5;
var ANO_DE_CLUBE = SEMANAS;
var FALTAS_PARA_NAO_ESPERAR = 3;
var GASTO = [13, 19];
var VOLTA = 5;
var PUXA = 0.25;
var LESAO_NO_JOGO = 0.017;
var LESAO_NO_TREINO = 35e-4;
var IMPREVISTO = 0.36;
var DESPEDIDA = 12;
var maquina = (cura, evita, recaida, volta2, energia, folego) => ({ cura, sequela: recaida, evita, recaida, volta: volta2, energia, folego, gol: 0, penal: 0, jovem: 0, luva: 0, forca: 0 });
var COMISSAO_DA_MAQUINA = { A: maquina(0.3, 0.25, 0.5, 14, 4.5, 2), B: maquina(0.22, 0.18, 0.35, 10, 3.5, 1.5), C: maquina(0.14, 0.1, 0.2, 6, 2.5, 1), D: maquina(0.07, 0.05, 0.1, 3, 1.5, 0.5) };
var FIRMEZA = { D: 1.2, C: 1.2, B: 1.6, A: 1.6 };
var ENTRADA_POSICAO = 9;
var agora = (m) => (m.temporada - ANO0) * SEMANAS + m.semana;

// src/motor/aleatorio.js
function sorteio(e) {
  e.rng = e.rng + 1831565813 | 0;
  let t = Math.imul(e.rng ^ e.rng >>> 15, 1 | e.rng);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
var inteiro = (e, a, b) => a + Math.floor(sorteio(e) * (b - a + 1));
var entre = (e, a, b) => a + sorteio(e) * (b - a);
var chance = (e, p) => sorteio(e) < p;
var escolher = (e, lista4) => lista4[Math.floor(sorteio(e) * lista4.length)];
var normal = (e, media2, desvio) => media2 + desvio * Math.sqrt(-2 * Math.log(1 - sorteio(e))) * Math.cos(2 * Math.PI * sorteio(e));
function poisson(e, media2) {
  const L = Math.exp(-media2);
  let k = 0, p = 1;
  do {
    k++;
    p *= sorteio(e);
  } while (p > L);
  return k - 1;
}
function embaralhar(e, lista4) {
  const v = [...lista4];
  for (let i = v.length - 1; i > 0; i--) {
    const j = inteiro(e, 0, i);
    [v[i], v[j]] = [v[j], v[i]];
  }
  return v;
}
function pesado(e, lista4, peso2) {
  const ps = lista4.map(peso2), soma2 = ps.reduce((a, b) => a + b, 0);
  let r = sorteio(e) * soma2;
  for (let i = 0; i < lista4.length; i++) {
    r -= ps[i];
    if (r <= 0) return lista4[i];
  }
  return lista4[lista4.length - 1];
}
function fixo(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  h ^= h >>> 13;
  h = Math.imul(h, 1540483477);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
var opiniao = (texto) => fixo(texto) * 2 - 1;
var limitar = (v, a, b) => Math.max(a, Math.min(b, v));

// src/motor/tecnico.js
var SETOR = { GOL: "GOL", ZAG: "DEF", LD: "DEF", LE: "DEF", VOL: "MEI", MC: "MEI", MEI: "MEI", PD: "ATA", PE: "ATA", SA: "ATA", CA: "ATA" };
var FORMACAO = { ofensivo: { nome: "4-3-3", DEF: 4, MEI: 3, ATA: 3 }, equilibrado: { nome: "4-4-2", DEF: 4, MEI: 4, ATA: 2 }, retranqueiro: { nome: "5-4-1", DEF: 5, MEI: 4, ATA: 1 } };
var IMPROVISO = 7;
var forcaHoje = (j) => j.forca * (0.86 + 0.14 * (j.energia ?? 100) / 100) + (j.fase ?? 0);
var disponivel = (j) => !j.lesao && !j.suspenso;
var percebida = (tec, j) => forcaHoje(j) + opiniao(tec.id + "|" + j.nome) * (1 + (10 - tec.olho) * 0.95) + (j.idade <= 21.5 ? (tec.base - 5) * 0.7 : 0);
function escalar(tec, elenco) {
  const f = FORMACAO[tec.estilo], livres2 = elenco.filter(disponivel);
  const vis = new Map(livres2.map((j) => [j, percebida(tec, j)]));
  const time = [], usado = /* @__PURE__ */ new Set();
  const pegar = (setor, n) => {
    const doSetor = livres2.filter((j) => !usado.has(j) && SETOR[j.pos] === setor).sort((a, b) => vis.get(b) - vis.get(a)).slice(0, n);
    for (const j of doSetor) {
      usado.add(j);
      time.push({ j, setor, forca: forcaHoje(j) });
    }
    return n - doSetor.length;
  };
  const faltam = [["GOL", pegar("GOL", 1)], ["DEF", pegar("DEF", f.DEF)], ["MEI", pegar("MEI", f.MEI)], ["ATA", pegar("ATA", f.ATA)]];
  for (const [setor, n] of faltam) for (let i = 0; i < n; i++) {
    const j = livres2.filter((x) => !usado.has(x) && (setor === "GOL" || SETOR[x.pos] !== "GOL")).sort((a, b) => vis.get(b) - vis.get(a))[0];
    if (!j) break;
    usado.add(j);
    time.push({ j, setor, forca: Math.max(25, forcaHoje(j) - (setor === "GOL" ? 25 : IMPROVISO)), improvisado: true });
  }
  const banco = livres2.filter((j) => !usado.has(j)).sort((a, b) => vis.get(b) - vis.get(a)).slice(0, 9);
  return { formacao: f.nome, estilo: tec.estilo, time, banco };
}
var media = (v) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 35;
function setores(esc) {
  const de = (s2) => esc.time.filter((x) => x.setor === s2).map((x) => x.forca);
  const gol2 = media(de("GOL")), def = media(de("DEF")), mei = media(de("MEI")), ata = media(de("ATA"));
  return { ataque: 0.6 * ata + 0.4 * mei, defesa: 0.28 * gol2 + 0.5 * def + 0.22 * mei, gol: gol2, def, mei, ata, geral: media(esc.time.map((x) => x.forca)) };
}
function injustica(esc) {
  let pior = null;
  for (const b of esc.banco) for (const t of esc.time) {
    if (SETOR[b.pos] !== t.setor || t.improvisado) continue;
    const d = forcaHoje(b) - t.forca;
    if (d >= 4 && (!pior || d > pior.d)) pior = { banco: b, titular: t.j, d };
  }
  return pior;
}
function setorFraco(esc) {
  const s2 = setores(esc), v = [["GOL", s2.gol + 3], ["DEF", s2.def], ["MEI", s2.mei], ["ATA", s2.ata]];
  return v.sort((a, b) => a[1] - b[1])[0][0];
}
var moralAlvo = (tec) => limitar(44 + tec.motivacao * 3, 40, 80);

// src/motor/corpo.js
var LESOES = [
  { id: "pancada", nome: "pancada", peso: 32, semanas: [1, 1], fragil: 0, perde: 0, perda: [0, 0] },
  { id: "entorse", nome: "entorse no tornozelo", peso: 22, semanas: [2, 4], fragil: 2, perde: 0, perda: [0, 0] },
  { id: "muscular", nome: "lesão muscular", peso: 27, semanas: [2, 5], fragil: 4, perde: 0.05, perda: [1, 1] },
  { id: "joelho", nome: "lesão no joelho", peso: 9, semanas: [5, 9], fragil: 3, perde: 0.35, perda: [1, 2] },
  { id: "fratura", nome: "fratura", peso: 6, semanas: [7, 11], fragil: 1, perde: 0.2, perda: [1, 1] },
  { id: "ligamento", nome: "ruptura de ligamento", peso: 4, semanas: [18, 26], fragil: 4, perde: 0.8, perda: [2, 4] }
];
var lesaoDe = (j) => LESOES[(j.tipo || 1) - 1];
function sortearLesao(e, ef) {
  const l = pesado(e, LESOES, (x2) => x2.peso), sem = inteiro(e, ...l.semanas), x = sem * (1 - ef.cura), semanas2 = Math.max(1, Math.floor(x) + (chance(e, x % 1) ? 1 : 0));
  return { tipo: LESOES.indexOf(l) + 1, semanas: semanas2, sem };
}
var deNovo = (j, ef) => j.fragil ? 1 + 1.6 * (1 - ef.recaida) : 1;
var riscoNoJogo = (j, ef, extra = 0, clima = 1) => (LESAO_NO_JOGO + (100 - (j.energia ?? 100)) * 4e-4 + Math.max(0, j.idade - 30) * 1e-3 + extra) * clima * (1 - ef.evita) * deNovo(j, ef);
function depoisDaPartida(e, { elenco, time, ef }, jogo, meu, gasto = 0) {
  const de = new Map(elenco.map((j) => [j.id, j])), parte = new Map(time.map((j) => [j.id, 1]));
  for (const l of jogo.lances) if (l.lado === meu && ["troca", "lesao", "vermelho"].includes(l.tipo)) {
    if (l.min < 75) parte.set(l.id, 0.8);
    if (l.entraId) parte.set(l.entraId, 0.45);
  }
  for (const j of elenco) if (j.suspenso) j.suspenso--;
  for (const [id, p] of parte) {
    const j = de.get(id);
    if (!j) continue;
    j.jogos++;
    j.energia = limitar(j.energia - p * Math.max(4, inteiro(e, ...GASTO) + Math.max(0, j.idade - 30) * 0.7 + gasto - ef.folego), 20, 100);
  }
  for (const l of jogo.lances) if (l.lado === meu) {
    const j = de.get(l.id);
    if (!j) continue;
    if (l.tipo === "gol") {
      j.gols++;
      const a = de.get(l.passeId);
      if (a) a.ass++;
    } else if (l.tipo === "amarelo") {
      if (++j.amarelos % 3 === 0) j.suspenso = 1;
    } else if (l.tipo === "vermelho") j.suspenso = 1;
    else if (l.tipo === "lesao") {
      j.lesao = l.semanas + 1;
      j.tipo = l.ferida;
      j.fragil = 0;
    }
  }
}
function semanaDoCorpo(e, j, ef, { energia = ef.energia, treina = true } = {}) {
  let houve = null;
  if (j.lesao) {
    if (--j.lesao === 0) {
      const l = lesaoDe(j);
      let perdeu = 0;
      if (l.perde && chance(e, l.perde * (1 - ef.sequela))) {
        perdeu = Math.min(j.forca - 30, inteiro(e, ...l.perda));
        j.forca -= perdeu;
        j.pot = Math.max(j.forca, j.pot - perdeu);
      }
      j.fragil = Math.round(l.fragil * (1 - ef.recaida * 0.5));
      j.energia = Math.min(100, 70 + ef.volta);
      j.tipo = 0;
      houve = { tipo: "voltou", lesao: l.nome, perdeu };
      return houve;
    }
  } else if (j.fragil) j.fragil--;
  j.energia = limitar(j.energia + VOLTA + energia + (100 - j.energia) * PUXA, 20, 100);
  if (j.lesao || !treina) return null;
  if (chance(e, LESAO_NO_TREINO * (1 - ef.evita) * deNovo(j, ef))) {
    const x = sortearLesao(e, ef), outra = j.fragil > 0;
    j.lesao = x.semanas;
    j.tipo = x.tipo;
    j.fragil = 0;
    return { tipo: "treino", ferida: x.tipo, semanas: x.semanas, sem: x.sem, outra };
  }
  const antes = j.forca, i = Math.floor(j.idade), cresce = j.pos === "GOL" && i < 36 && j.forca < Math.min(92, j.pot + 2) ? ef.luva : 0;
  if (chance(e, (i <= 22 && j.forca < j.pot ? 8e-3 + ef.jovem : 0) + cresce)) {
    j.forca++;
    j.pot = Math.max(j.pot, j.forca);
    return { tipo: "evoluiu", de: antes, para: j.forca };
  }
  return houve;
}
function mudarFase(e, j, golsNaSemana = 0) {
  const antes = j.fase ?? 0;
  let f = antes;
  if (f) {
    if (chance(e, 0.28)) f -= Math.sign(f);
  } else if (chance(e, 0.06)) f = escolher(e, [-2, -1, -1, 1, 1, 2]);
  if (golsNaSemana >= 2) f = Math.min(2, f + 1);
  j.fase = f;
  return f - antes;
}
function zerarAno(j) {
  const lesao = Math.max(0, (j.lesao ?? 0) - 6);
  Object.assign(j, { jogos: 0, gols: 0, ass: 0, amarelos: 0, suspenso: 0, lesao, tipo: lesao ? j.tipo : 0, fragil: 0, energia: 100 });
  return j;
}

// src/motor/partida.js
var K = 0.042;
var GOLS_CASA = 1.36;
var GOLS_FORA = 1.04;
var ESTILO = { ofensivo: [1.1, 1.1], equilibrado: [1, 1], retranqueiro: [0.87, 0.86] };
var CLIMAS = {
  bom: { nome: "", gols: 1, lesao: 1, gasto: 0, publico: 1, gramado: 0 },
  chuva: { nome: "Chuva forte", gols: 0.92, lesao: 1.25, gasto: 1, publico: 0.86, gramado: -5 },
  calor: { nome: "Calor forte", gols: 0.98, lesao: 1.05, gasto: 3, publico: 0.97, gramado: 0 }
};
var sortearClima = (e) => {
  const r = sorteio(e);
  return r < 0.15 ? "chuva" : r < 0.33 ? "calor" : "bom";
};
function medias(casa, fora) {
  const [ac, dc] = ESTILO[casa.estilo], [af, df] = ESTILO[fora.estilo];
  const dif = (a, b) => limitar(a.setores.ataque + a.bonus - (b.setores.defesa + b.bonus), -40, 40);
  return [GOLS_CASA * Math.exp(K * dif(casa, fora)) * ac * df, GOLS_FORA * Math.exp(K * dif(fora, casa)) * af * dc];
}
var PESO_GOL = { GOL: 0, DEF: 0.5, MEI: 1.6, ATA: 4 };
var PESO_ASS = { GOL: 0.05, DEF: 1, MEI: 2.6, ATA: 2 };
var s = (j) => SETOR[j.pos];
var autor = (e, time) => pesado(e, time, (j) => PESO_GOL[s(j)] * (0.6 + fixo("faro|" + j.id) * 0.9) * Math.max(0.2, (j.forca - 25) / 30));
var passe = (e, time, quem) => pesado(e, time.filter((j) => j !== quem), (j) => PESO_ASS[s(j)] * Math.max(0.2, (j.forca - 25) / 30));
var FIM = 94;
function partidaCompleta(e, casa, fora, { chances: chances2 = true, clima = "bom", trocas = 5 } = {}) {
  const tempo = CLIMAS[clima], lances = [], minutos = /* @__PURE__ */ new Set(), lados = [["casa", casa, fora], ["fora", fora, casa]];
  const minuto = (de = 0, ate = FIM) => {
    let m, n2 = 0;
    do {
      m = sorteio(e) < 0.45 ? inteiro(e, 2, 45) : inteiro(e, 46, 93);
    } while ((m <= de || m > ate || minutos.has(m)) && n2++ < 60);
    if (m <= de || m > ate) m = inteiro(e, Math.min(de + 1, 93), Math.min(ate, 93));
    minutos.add(m);
    return m;
  };
  const sai = { casa: /* @__PURE__ */ new Map(), fora: /* @__PURE__ */ new Map() }, entra = { casa: [], fora: [] };
  for (const [lado2, eq] of lados) {
    const campo = eq.time.filter((j) => s(j) !== "GOL"), amarelo = /* @__PURE__ */ new Map();
    for (let i = poisson(e, 1.9); i > 0 && campo.length; i--) {
      let j = escolher(e, campo);
      if (amarelo.has(j.id) && sorteio(e) < 0.65) j = escolher(e, campo);
      if (sai[lado2].has(j.id)) continue;
      const min = minuto(), um = amarelo.get(j.id), direto = um === void 0 && sorteio(e) < 0.035;
      if (um !== void 0) lances.find((l) => l.tipo === "amarelo" && l.id === j.id).min = Math.min(um, min);
      if (direto || um !== void 0) {
        const quando2 = Math.max(min, um ?? 0);
        sai[lado2].set(j.id, quando2);
        lances.push({ min: quando2, lado: lado2, tipo: "vermelho", id: j.id, nome: j.nome, segundo: !direto });
      } else {
        amarelo.set(j.id, min);
        lances.push({ min, lado: lado2, tipo: "amarelo", id: j.id, nome: j.nome });
      }
    }
    const banco = [...eq.banco ?? []], troca = (j, min, ferido = false) => {
      const k = banco.findIndex((b2) => s(b2) === s(j)), i = k >= 0 ? k : s(j) === "GOL" ? -1 : banco.findIndex((b2) => s(b2) !== "GOL");
      if (i < 0 || entra[lado2].length >= trocas) return;
      const [b] = banco.splice(i, 1);
      entra[lado2].push({ j: b, min });
      lances.push({ min, lado: lado2, tipo: "troca", id: j.id, nome: j.nome, entraId: b.id, entra: b.nome, ferido });
    };
    for (const j of eq.time) if (!sai[lado2].has(j.id) && sorteio(e) < riscoNoJogo(j, eq.ef, eq.risco ?? 0, tempo.lesao)) {
      const min = minuto(), x = sortearLesao(e, eq.ef);
      sai[lado2].set(j.id, min);
      lances.push({ min, lado: lado2, tipo: "lesao", id: j.id, nome: j.nome, semanas: x.semanas, sem: x.sem, ferida: x.tipo, outra: !!j.fragil });
      troca(j, min, true);
    }
    const saem = campo.filter((j) => !sai[lado2].has(j.id)).sort((a, b) => a.energia - b.energia).slice(0, 3);
    saem.forEach((j, i) => {
      const min = 58 + i * 9 + inteiro(e, 0, 5), n2 = entra[lado2].length;
      troca(j, min);
      if (entra[lado2].length > n2) sai[lado2].set(j.id, min);
    });
  }
  const jogando = (lado2, eq, min) => {
    const v = eq.time.filter((j) => !(sai[lado2].get(j.id) <= min));
    for (const x of entra[lado2]) if (x.min <= min) v.push(x.j);
    return v.length > 5 ? v : eq.time;
  };
  const media2 = medias(casa, fora), reds = lances.filter((l) => l.tipo === "vermelho").sort((a, b) => a.min - b.min), marcos = [0, ...reds.map((l) => l.min), FIM], n = { casa: 0, fora: 0 }, gols = { casa: [], fora: [] };
  for (let k = 0; k + 1 < marcos.length; k++) {
    if (k) n[reds[k - 1].lado]++;
    const parte = (marcos[k + 1] - marcos[k]) / FIM;
    if (parte <= 0) continue;
    lados.forEach(([lado2], i) => {
      const outro = i ? "casa" : "fora";
      for (let g = poisson(e, media2[i] * tempo.gols * parte * 0.72 ** n[lado2] * 1.3 ** n[outro]); g > 0 && gols[lado2].length < 9; g--) gols[lado2].push(minuto(marcos[k], marcos[k + 1]));
    });
  }
  lados.forEach(([lado2, eq, outro], i) => {
    const goleiro = outro.time.find((j) => s(j) === "GOL")?.nome ?? "o goleiro";
    for (const min of gols[lado2]) {
      const q = jogando(lado2, eq, min), a = autor(e, q), penal = sorteio(e) < 0.09, p = !penal && sorteio(e) < 0.72 ? passe(e, q, a) : null;
      lances.push({ min, lado: lado2, tipo: "gol", id: a.id, nome: a.nome, passeId: p?.id ?? null, passe: p?.nome ?? null, penal, goleiro });
    }
    if (chances2) for (let k = Math.min(7, 2 + poisson(e, media2[i] * 1.5)); k > 0; k--) {
      const min = minuto(), a = autor(e, jogando(lado2, eq, min)), r = sorteio(e);
      lances.push({ min, lado: lado2, tipo: r < 0.46 ? "defesa" : r < 0.58 ? "trave" : r < 0.64 ? "anulado" : "fora", id: a.id, nome: a.nome, goleiro });
    }
  });
  const validos = lances.filter((l) => l.tipo !== "amarelo" || !(sai[l.lado].get(l.id) < l.min)).sort((a, b) => a.min - b.min);
  return { casa: casa.id, fora: fora.id, gc: gols.casa.length, gf: gols.fora.length, clima, lances: validos };
}
function penaltis(e, casa, fora) {
  const p = limitar(0.5 + ((casa.setores.gol ?? 50) - (fora.setores.gol ?? 50)) * 8e-3 + (casa.ef?.penal ?? 0) - (fora.ef?.penal ?? 0), 0.25, 0.75), ganhou = sorteio(e) < p;
  const [a, b] = escolher(e, [[5, 4], [4, 3], [4, 2], [5, 3], [3, 1], [6, 5]]);
  return ganhou ? [a, b] : [b, a];
}
var resumir = (jogo) => jogo.lances.filter((l) => l.tipo === "gol" || l.tipo === "vermelho" || l.tipo === "lesao").map((l) => {
  const v = [l.min, l.lado === "casa" ? 0 : 1, l.tipo === "gol" ? l.penal ? "p" : "g" : l.tipo[0], l.nome];
  if (l.tipo === "lesao") v.push(l.semanas);
  return v;
});

// src/dados/nomes.js
var GERACOES = [
  { ate: 1991, nomes: ["Wellington", "Anderson", "Marcelo", "Fábio", "Rodrigo", "Adriano", "Márcio", "Leandro", "Cléber", "Rogério", "Edson", "Gilberto", "Sandro", "Alessandro", "Everton", "Jéferson", "Rodolfo", "Robson", "Cristiano", "Maurício", "Eduardo", "Ricardo", "Alex", "Fabrício", "Luciano", "Vágner", "Josimar", "Claudinei", "Genílson", "Ademir", "Reinaldo", "Jaílton", "Valdir", "Marquinhos", "Juninho", "Ednaldo", "Zé Carlos", "Givanildo", "Romildo", "Nílton", "Jair", "Sérgio", "Élton", "Tiago", "Carlos Alberto", "João Paulo", "Luiz Fernando", "Marco Antônio", "José Roberto", "Paulo Sérgio", "Cléverson", "Adílson", "Jackson", "Fabiano", "Alexandre", "Régis", "Edvaldo", "Lindomar", "Ivan", "Wanderson", "Clodoaldo", "Paulinho", "Carlinhos", "Serginho", "Luizinho", "Toninho", "Edinho", "Nandinho", "Fabinho", "Betinho", "Ricardinho", "Netinho", "Zezinho", "Nelsinho", "Marcão", "Rodrigão", "Betão", "Paulão", "Fernandinho", "Cícero", "Damião", "Severino", "Nonato", "Raimundo", "Wagner", "Gérson", "Rildo", "Genivaldo", "Edmílson", "Evandro", "Flávio", "Antônio Carlos", "Luís Carlos", "Roberto", "Cláudio", "Valmir", "Ademílson", "Ronildo", "Gilmar", "Osvaldo", "Dedé", "Bira", "Nildo"] },
  { ate: 2001, nomes: ["Lucas", "Rafael", "Felipe", "Bruno", "Diego", "Gustavo", "Thiago", "Guilherme", "Renan", "Caio", "Igor", "Danilo", "Wesley", "Matheus", "Vinícius", "Gabriel", "Leonardo", "Vitor", "Douglas", "Jonathan", "Maicon", "Willian", "Patrick", "Jean", "Alan", "Erick", "Weverton", "Luan", "Yago", "João Vitor", "Pedro Henrique", "Carlos Eduardo", "Marcos Vinícius", "Victor Hugo", "Marlon", "Léo", "Juliano", "Wallace", "Otávio", "Ramon", "Hugo", "Raul", "Michel", "Everson", "Tales", "Denner", "Jhonatan", "Alisson", "Iago", "Elias", "Robert", "Neílton", "Cássio", "Washington", "Kelvin", "Airton", "Uálisson", "Romário", "Edílson", "Vitinho", "Thiaguinho", "Dieguinho", "Bruninho", "Lucão", "Biel", "Cadu", "Guga", "Rafinha", "Natan", "Jonas", "Luiz Henrique", "João Lucas", "Paulo Henrique", "José Vitor", "Wendel", "Walisson", "Raílson", "Ítalo", "Geovane", "Talisson", "Franklin", "Emerson", "Marquinho", "Dudu", "Fernando", "Mateus Henrique", "Luís Felipe", "Jean Carlos", "Alan Patrick", "Jefinho", "Leozinho", "Gui", "Roni", "Dener", "Allef", "Railan", "Ruanzinho", "Tiaguinho", "Neto"] },
  { ate: 9999, nomes: ["Kauã", "João Pedro", "Ryan", "Enzo", "Davi", "Yuri", "Breno", "Arthur", "Pedro", "Samuel", "Murilo", "Cauê", "Miguel", "Nícolas", "Luiz Gustavo", "Richard", "Kaio", "Riquelme", "Ruan", "Isaque", "Henrique", "Bernardo", "Lorenzo", "Kaique", "Rhuan", "Emanuel", "Nathan", "Benício", "Theo", "Heitor", "Gael", "Levi", "Vicente", "Tomás", "João Miguel", "Luiz Miguel", "Davi Lucas", "Pietro", "Anthony", "Bryan", "Ícaro", "Calebe", "Natanael", "Israel", "Kevin", "Derick", "Eric", "Juan", "Lázaro", "Asafe", "Endrio", "Kalebe", "Ravi", "Noah", "Josué", "Estêvão", "Martim", "Otto", "Rian", "Pedrinho", "Joãozinho", "Luquinhas", "Miguelzinho", "Arthurzinho", "Gabrielzinho", "Kauan", "Kaynan", "Adryan", "Rayan", "Vitor Gabriel", "João Gabriel", "Luiz Felipe", "Maycon", "Davizinho", "Enzo Gabriel", "Pedro Lucas", "Arthur Henrique", "João Lucca", "Kayky", "Kaick", "Wesley Gabriel", "Guilherme Augusto", "Nycolas", "Yan", "Cauã", "Matheusinho", "Ryanzinho", "Bernardinho", "Lucca", "Oliver", "Ravizinho", "Gustavinho", "Caíque", "Zion", "Valentim", "Augusto", "Benjamin", "Dante"] }
];
var APELIDOS = "Pipoca Farofa Paçoca Cocada Rapadura Cuscuz Pirão Torresmo Bolacha Biscoito Canjica Quindim Pudim Pastel Brigadeiro Picolé Jujuba Pirulito Angu Mingau Canela Pimenta Gengibre Batata Quiabo Jiló Chuchu Abóbora Moqueca Vatapá Acarajé Beiju Broa Cajá Umbu Pequi Jambo Graviola Pitomba Buriti Tucumã Açaí Guaraná Acerola Goiaba Tamarindo Pitanga Murici Mangaba Calango Lambari Piaba Siri Curió Canário Sabiá Carcará Gavião Quati Jabuti Grilo Besouro Cupim Vagalume Marimbondo Lagartixa Pardal Tico-Tico Bem-te-vi Quero-Quero Beija-Flor Juriti Sanhaço Arara Preá Cutia Capivara Guará Tamanduá Boto Pirarucu Tambaqui Dourado Bagre Caranguejo Camarão Polvo Rojão Faísca Trovão Relâmpago Marreta Martelo Prego Parafuso Carretel Vassoura Graveto Cipó Toco Barranco Ladeira Porteira Candeia Lampião Corisco Moringa Chinelo Botina Tamanco Berimbau Zabumba Sanfona Cavaco Pandeiro Cuíca Agogô Sereno Trevo Cometa Turbina Espoleta Ligeirinho Soneca Catatau Xodó Bilu Cascudo Jangada Jiboia Mandacaru Cacimba Garoa Ventania Maresia Apito Pedal Buzina Lanterna Cadeado Tijolo Andaime Betoneira Bússola".split(" ");
var SOBRENOMES = ["Santos", "Silva", "Oliveira", "Souza", "Lima", "Pereira", "Ferreira", "Costa", "Rodrigues", "Almeida", "Nascimento", "Alves", "Carvalho", "Araújo", "Ribeiro", "Barbosa", "Rocha", "Dias", "Teixeira", "Moreira", "Correia", "Cardoso", "Batista", "Freitas", "Moura", "Campos", "Pinheiro", "Cavalcante", "Farias", "Bezerra", "Vasconcelos", "Tavares", "Siqueira", "Macedo", "Prado", "Sales", "Brito", "Neves", "Antunes", "Viana", "Leal", "Peixoto", "Bastos", "Fontes", "Guedes", "Leite", "Lacerda", "Paiva", "Pacheco", "Rezende", "Chaves", "Dantas", "Furtado", "Goulart", "Jardim", "Lemos", "Machado", "Magalhães", "Marques", "Medeiros", "Meireles", "Monteiro", "Morais", "Nogueira", "Novaes", "Nunes", "Pires", "Ramos", "Rangel", "Reis", "Sena", "Soares", "Torres", "Trindade", "Valente", "Vargas", "Vidal", "Xavier", "Camargo", "Bittencourt", "Amaral", "Borges", "Braga", "Caldas", "Coelho", "Cordeiro", "Duarte", "Esteves", "Franco", "Godoy", "Holanda", "Maciel", "Mendes", "Miranda", "Goiano", "Baiano", "Mineiro", "Paraíba", "Maranhão", "Capixaba", "Potiguar", "Júnior", "Neto", "Filho"];
var CONHECIDOS = { Wellington: "Dias Silva", Anderson: "Silva Torres", Marcelo: "Rezende Oliveira Cordeiro Teixeira Medeiros", Fábio: "Santos Costa Júnior Silva Carvalho", Rodrigo: "Pacheco Mendes Lima", Adriano: "Correia", Márcio: "Araújo Santos Goiano Braga Bittencourt", Leandro: "Pereira Carvalho Almeida Campos", Cléber: "Machado Reis", Rogério: "Correia", Edson: "Bastos Silva", Gilberto: "Silva Braga", Sandro: "Goiano Dias Nascimento Barbosa", Everton: "Ribeiro Soares Santos Costa Silva Araújo Sena", Robson: "Nunes", Cristiano: "Araújo", Maurício: "Souza Lima Ramos Borges", Eduardo: "Costa Campos Leite Ramos Vargas Braga Batista", Ricardo: "Teixeira Rocha Oliveira Goulart Nunes Sales Pereira Carvalho", Alex: "Silva Dias Teixeira Alves Mineiro Pereira Maranhão", Fabrício: "Carvalho", Luciano: "Camargo Neves Dias", Vágner: "Moura", Josimar: "Pereira", Claudinei: "Oliveira", Ademir: "Santos", Reinaldo: "Lima", Jaílton: "Paraíba", Valdir: "Pereira Morais", Marquinhos: "Santos", Juninho: "Capixaba Potiguar Júnior", Ednaldo: "Rodrigues Pereira", "Zé Carlos": "Almeida", Givanildo: "Oliveira Souza", Romildo: "Soares Ribeiro", Nílton: "Santos", Jair: "Rodrigues Pereira Oliveira Costa", Sérgio: "Ramos Soares Reis Mendes Guedes Oliveira Machado", Élton: "Rodrigues", Tiago: "Silva Nunes Reis Mendes Cardoso Potiguar Dantas Costa", "Carlos Alberto": "Torres Silva Santos Dias", "Luiz Fernando": "Carvalho Costa", Paulinho: "Nogueira", Carlinhos: "Paraíba", Serginho: "Baiano", Toninho: "Baiano", Edinho: "Nascimento Baiano", Fabinho: "Capixaba", Betinho: "Souza", Ricardinho: "Paraíba", Netinho: "Neto", Nelsinho: "Batista", Cícero: "Santos", Severino: "Cavalcante", Wagner: "Moura Ribeiro", Gérson: "Oliveira Nunes", Genivaldo: "Santos", Edmílson: "Rodrigues Filho", Evandro: "Ramos", Flávio: "Rocha Costa Araújo Machado", "Antônio Carlos": "Magalhães Santos Júnior Neto", "Luís Carlos": "Goiano Vasconcelos", Roberto: "Leal Campos Dias Miranda Cavalcante", Cláudio: "Duarte Mineiro", Gilmar: "Mendes Santos Neves", Osvaldo: "Oliveira", "Paulo Sérgio": "Nascimento Pinheiro", Adílson: "Batista Goiano Rodrigues", Jackson: "Antunes Souza", Fabiano: "Oliveira Soares", Alexandre: "Morais Pires Borges Torres", Edvaldo: "Holanda Nogueira Neto", Ivan: "Valente", Wanderson: "Oliveira", Clodoaldo: "Tavares Silva", Lucas: "Moura Silva Lima Santos Ribeiro Neto Mineiro Esteves Braga Oliveira Siqueira Coelho Farias", Rafael: "Cardoso Braga", Felipe: "Neto Araújo Camargo", Bruno: "Rezende Soares Sena Araújo Reis Cardoso", Diego: "Costa Souza", Gustavo: "Lima Borges Mendes Franco", Thiago: "Silva Neves Pereira Lacerda Rodrigues Mendes Alves Potiguar", Guilherme: "Costa Fontes Siqueira", Renan: "Santos Filho Teixeira", Caio: "Ribeiro Júnior Souza Rangel Prado", Danilo: "Pereira", Wesley: "Morais Batista Carvalho", Matheus: "Nunes", Vinícius: "Júnior Morais", Gabriel: "Barbosa Magalhães Monteiro Braga", Leonardo: "Moura Araújo Jardim Medeiros Pereira", Vitor: "Pereira Júnior Meireles", Douglas: "Santos Costa Souza Silva Teixeira", Jonathan: "Costa", Maicon: "Siqueira", Willian: "Borges", Jean: "Silva", Alan: "Mineiro", Erick: "Silva", Weverton: "Pereira", Luan: "Pereira", Yago: "Santos", "Carlos Eduardo": "Marques Novaes Alves", Marlon: "Santos Freitas Teixeira Morais", Léo: "Moura Dias Lima Batista Goiano Medeiros Rocha", Wallace: "Souza Reis", Hugo: "Souza Leal Chaves", Michel: "Bastos Araújo Macedo Pereira", Alisson: "Farias", Elias: "Trindade Pereira Silva", Cássio: "Ramos Lima Mendes", Washington: "Rodrigues Reis", Airton: "Sena", Romário: "Farias Souza", Bruninho: "Rezende", Rafinha: "Bastos", Natan: "Souza", Jonas: "Oliveira", "João Lucas": "Reis Silva", "Paulo Henrique": "Costa Lima", Ítalo: "Ferreira", Emerson: "Ferreira", Dudu: "Camargo Braga", Fernando: "Morais Meireles Torres Santos", "Mateus Henrique": "Souza", "Luís Felipe": "Ramos", Gui: "Santos Araújo", Dener: "Souza", Neto: "Baiano Moura Júnior Filho Neto", Edílson: "Ferreira Pereira Carvalho Mendes", Davi: "Brito Miranda", Yuri: "Lima", Breno: "Borges", Arthur: "Lima Moreira", Pedro: "Cardoso Neto Rocha Campos", Samuel: "Xavier", Cauê: "Campos", Miguel: "Oliveira Coelho", Nícolas: "Ferreira Santos", "Luiz Gustavo": "Dias", Henrique: "Meireles Alves", Bernardo: "Silva Rezende", Emanuel: "Pinheiro Araújo", "Davi Lucas": "Santos Silva", Anthony: "Santos", Ícaro: "Silva", Israel: "Novaes", Juan: "Santos Vargas", Lázaro: "Ramos Barbosa Marques", Josué: "Oliveira", Otto: "Rezende", Gabrielzinho: "Araújo", "Luiz Felipe": "Ramos", Augusto: "Nunes", Dante: "Amaral Santos Costa", Bernardinho: "Rezende" };

// src/dados/elencos.js
var ELENCOS = {
  2012: {
    "fluminense": [["Fred", "CA", 1983, 87, 87], ["Diego Cavalieri", "GOL", 1982, 83, 83], ["Thiago Neves", "MEI", 1985, 82, 82], ["Deco", "MEI", 1977, 80, 80], ["Wellington Nem", "PD", 1992, 80, 81], ["Gum", "ZAG", 1986, 79, 79], ["Jean", "VOL", 1986, 79, 83], ["Leandro Euzébio", "ZAG", 1981, 79, 79], ["Carlinhos", "LE", 1987, 78, 79], ["Rafael Sóbis", "CA", 1985, 78, 81], ["Edinho", "VOL", 1983, 77, 77], ["Bruno", "LD", 1985, 76, 76], ["Wagner", "MEI", 1985, 76, 76], ["Valencia", "VOL", 1985, 75, 78], ["Anderson", "ZAG", 1982, 74, 74], ["Diguinho", "VOL", 1983, 73, 76], ["Digão", "ZAG", 1988, 73, 74], ["Carleto", "LE", 1989, 71, 78], ["Lanzini", "MEI", 1993, 71, 80], ["Samuel", "CA", 1991, 71, 71], ["Ricardo Berna", "GOL", 1979, 70, 70], ["Marcos Júnior", "PE", 1993, 68, 74], ["Wallace", "LD", 1994, 67, 86], ["Lucas Patinho", "MC", 1992, 66, 71], ["Matheus Carvalho", "CA", 1992, 66, 69], ["Fabinho", "VOL", 1993, 64, 89], ["Rafinha", "VOL", 1993, 63, 68], ["Biro Biro", "PE", 1994, 62, 73], ["Dalbert", "LE", 1993, 62, 83], ["Kléver", "GOL", 1989, 62, 65], ["Michael Morais", "PD", 1993, 59, 70], ["Cássio Gabriel", "MEI", 1992, 46, 64], ["Wellington Carvalho", "ZAG", 1993, 44, 66], ["Elivélton Viana", "VOL", 1992, 41, 64]],
    "atletico-mg": [["Ronaldinho Gaúcho", "MEI", 1980, 87, 87], ["Réver", "ZAG", 1985, 82, 82], ["Victor", "GOL", 1983, 82, 82], ["Bernard", "PE", 1992, 81, 85], ["Leonardo Silva", "ZAG", 1979, 80, 80], ["Marcos Rocha", "LD", 1988, 78, 84], ["Pierre", "VOL", 1982, 78, 78], ["Jô", "CA", 1987, 77, 86], ["Leandro Donizete", "VOL", 1982, 77, 77], ["Danilinho", "PD", 1987, 75, 75], ["Guilherme", "MEI", 1988, 75, 78], ["Júnior César", "LE", 1982, 75, 75], ["Rafael Marques", "ZAG", 1983, 73, 73], ["Richarlyson", "LE", 1982, 73, 73], ["Escudero", "MEI", 1987, 72, 80], ["Neto Berola", "PD", 1987, 72, 72], ["Carlos César", "LD", 1987, 71, 73], ["Rosinei", "MC", 1983, 71, 71], ["Serginho", "VOL", 1986, 71, 75], ["Giovanni", "GOL", 1987, 70, 70], ["Leonardo", "CA", 1982, 70, 70], ["Fillipe Soutto", "VOL", 1991, 69, 69], ["Michel Macedo", "LD", 1990, 69, 72], ["Renan Ribeiro", "GOL", 1990, 69, 80], ["Triguinho", "LE", 1979, 69, 69], ["Juninho", "CA", 1985, 66, 66], ["Jemerson", "ZAG", 1992, 62, 80], ["Leleu", "PE", 1993, 62, 71], ["Marquinhos", "CA", 1976, 62, 62], ["Sidimar", "ZAG", 1992, 56, 65]],
    "gremio": [["Zé Roberto", "MEI", 1974, 80, 80], ["Kléber", "CA", 1983, 79, 79], ["Marcelo Moreno", "CA", 1987, 79, 86], ["Elano", "MC", 1981, 78, 78], ["Marcelo Grohe", "GOL", 1987, 78, 81], ["Souza", "VOL", 1989, 78, 81], ["Fernando", "VOL", 1992, 77, 84], ["Gilberto Silva", "ZAG", 1976, 76, 76], ["Mário Fernandes", "LD", 1990, 76, 88], ["Werley", "ZAG", 1988, 76, 77], ["Pará", "LD", 1986, 75, 78], ["André Lima", "CA", 1985, 74, 77], ["Gabriel", "LD", 1981, 73, 73], ["Marquinhos", "MEI", 1981, 73, 73], ["Naldo", "ZAG", 1988, 73, 77], ["Vilson", "ZAG", 1988, 73, 73], ["Cris", "ZAG", 1977, 72, 72], ["Edílson", "LD", 1986, 72, 77], ["Léo Gago", "VOL", 1983, 72, 72], ["Marco Antônio", "MEI", 1984, 72, 72], ["Bertoglio", "PD", 1990, 71, 77], ["Fábio Aurélio", "LE", 1979, 71, 71], ["Leandro", "CA", 1993, 70, 79], ["Sorondo", "ZAG", 1979, 69, 69], ["Aldo", "LE", 1988, 68, 68], ["Leandro", "CA", 1980, 68, 68], ["Rondinelly", "MEI", 1991, 67, 70], ["Felipe Nunes", "VOL", 1990, 66, 67], ["Guilherme Biteco", "MEI", 1994, 65, 73], ["Patrick Borges", "ZAG", 1993, 64, 69], ["Rodrigo Sabiá", "ZAG", 1992, 64, 67], ["Yuri Mamute", "CA", 1995, 62, 72], ["Busatto", "GOL", 1990, 58, 68], ["Renê Santos", "ZAG", 1992, 47, 73]],
    "sao-paulo": [["Lucas Moura", "PD", 1992, 84, 88], ["Luís Fabiano", "CA", 1980, 83, 83], ["Rogério Ceni", "GOL", 1973, 82, 82], ["Ganso", "MEI", 1989, 79, 84], ["Jadson", "MEI", 1983, 79, 79], ["Cícero", "MC", 1984, 77, 80], ["Denílson", "VOL", 1988, 77, 86], ["Osvaldo", "PE", 1987, 77, 80], ["Rafael Tolói", "ZAG", 1990, 77, 85], ["Rhodolfo", "ZAG", 1986, 77, 78], ["Cortez", "LE", 1987, 76, 80], ["Douglas", "LD", 1990, 76, 86], ["Wellington", "VOL", 1991, 76, 76], ["Casemiro", "VOL", 1992, 74, 91], ["Fernandinho", "PE", 1985, 74, 74], ["Maicon", "MC", 1985, 74, 74], ["Paulo Miranda", "ZAG", 1988, 74, 75], ["Carlinhos Paraíba", "MC", 1983, 72, 72], ["Denis", "GOL", 1987, 72, 73], ["Fabrício", "VOL", 1982, 72, 72], ["Paulo Assunção", "VOL", 1980, 72, 72], ["Piris", "LD", 1989, 72, 82], ["Willian José", "CA", 1991, 72, 77], ["Édson Silva", "ZAG", 1986, 72, 74], ["João Filipe", "ZAG", 1988, 70, 70], ["Ademilson", "CA", 1994, 69, 75], ["Juninho", "VOL", 1989, 69, 72], ["Bruno Uvini", "ZAG", 1991, 68, 83], ["Zé Vitor", "VOL", 1991, 67, 68], ["Henrique Miranda", "LE", 1993, 65, 72], ["Mazola", "PE", 1989, 64, 74], ["Lucas Farias", "LE", 1994, 63, 69], ["Léo", "GOL", 1990, 62, 66], ["Roni", "PD", 1991, 61, 73], ["Diogo", "LE", 1989, 60, 71], ["Paulinho", "MEI", 1992, 60, 86], ["Ricardo Baiano", "MEI", 1980, 60, 60], ["Eric", "PD", 1989, 58, 65], ["Thiago Biriça", "PD", 1988, 56, 63]],
    "corinthians": [["Paulinho", "MC", 1988, 83, 86], ["Guerrero", "CA", 1984, 81, 81], ["Danilo", "MEI", 1979, 80, 80], ["Emerson", "PE", 1978, 80, 80], ["Ralf", "VOL", 1984, 80, 80], ["Cássio", "GOL", 1987, 79, 80], ["Leandro Castán", "ZAG", 1986, 79, 83], ["Chicão", "ZAG", 1981, 78, 78], ["Fábio Santos", "LE", 1985, 78, 81], ["Alex", "MEI", 1982, 77, 77], ["Douglas", "MEI", 1982, 77, 77], ["Jorge Henrique", "PD", 1982, 77, 77], ["Alessandro", "LD", 1979, 76, 76], ["Martínez", "PE", 1985, 76, 77], ["Paulo André", "ZAG", 1983, 76, 76], ["Romarinho", "PE", 1990, 75, 77], ["Willian", "CA", 1986, 75, 80], ["Guilherme", "VOL", 1991, 74, 80], ["Wallace", "ZAG", 1987, 74, 80], ["Edenilson", "MC", 1989, 73, 80], ["Polga", "ZAG", 1979, 72, 72], ["Júlio César", "GOL", 1984, 71, 71], ["Marquinhos", "ZAG", 1994, 71, 91], ["Gilsinho", "PD", 1984, 70, 70], ["Ramírez", "MEI", 1984, 70, 70], ["Defederico", "MEI", 1989, 69, 75], ["Guilherme Andrade", "LD", 1989, 69, 69], ["Dodô", "LE", 1992, 68, 83], ["Felipe", "ZAG", 1989, 68, 86], ["Weldinho", "LD", 1991, 68, 70], ["Denner Barbosa", "ZAG", 1993, 66, 72], ["Elias Oliveira", "PD", 1992, 66, 71], ["Fran", "MEI", 1992, 66, 72], ["Matheus Vidotto", "GOL", 1993, 66, 71], ["Weslley", "PE", 1992, 66, 74], ["Giovanni", "MEI", 1994, 65, 69], ["Adilson", "CA", 1987, 62, 67], ["Zizao", "PE", 1988, 60, 78]],
    "vasco": [["Dedé", "ZAG", 1988, 82, 85], ["Juninho Pernambucano", "MEI", 1975, 81, 81], ["Fernando Prass", "GOL", 1978, 80, 80], ["Diego Souza", "MEI", 1985, 79, 82], ["Rômulo", "VOL", 1990, 79, 84], ["Fagner", "LD", 1989, 78, 84], ["Alecsandro", "CA", 1981, 77, 77], ["Nílton", "VOL", 1987, 77, 77], ["Felipe", "MEI", 1977, 76, 76], ["Éder Luís", "PD", 1985, 76, 79], ["Tenorio", "CA", 1979, 75, 75], ["Wendel", "MC", 1982, 75, 75], ["Fellipe Bastos", "MC", 1990, 74, 80], ["Renato Silva", "ZAG", 1983, 74, 74], ["Rodolfo", "ZAG", 1982, 74, 74], ["Allan", "MC", 1991, 73, 84], ["Carlos Alberto", "MEI", 1984, 73, 73], ["Douglas Bacelar", "ZAG", 1990, 72, 72], ["Eduardo Costa", "VOL", 1982, 72, 72], ["Auremir", "LD", 1985, 71, 71], ["Thiago Feltri", "LE", 1985, 71, 71], ["William Matheus", "LE", 1990, 71, 72], ["Fabrício", "ZAG", 1990, 70, 71], ["Abelairas", "MC", 1985, 68, 71], ["Alessandro", "GOL", 1988, 68, 68], ["Dakson", "MEI", 1987, 67, 68], ["Pipico", "CA", 1985, 67, 67], ["Diogo Silva", "GOL", 1986, 66, 68], ["Hebert", "LE", 1991, 66, 73], ["Renato Augusto", "VOL", 1990, 66, 68], ["Chaparro", "MEI", 1991, 64, 67], ["Luan", "ZAG", 1993, 64, 79], ["Willen", "PE", 1992, 64, 68], ["Max", "LD", 1990, 63, 66], ["Jonathan", "PE", 1991, 60, 65], ["Yago Silva", "PD", 1994, 57, 67]],
    "botafogo": [["Seedorf", "MEI", 1976, 84, 84], ["Jefferson", "GOL", 1983, 82, 82], ["Elkeson", "PE", 1989, 78, 86], ["Andrezinho", "MEI", 1983, 77, 77], ["Antônio Carlos", "ZAG", 1983, 77, 78], ["Renato", "VOL", 1979, 77, 77], ["Fellype Gabriel", "MEI", 1985, 76, 76], ["Lodeiro", "MEI", 1989, 76, 83], ["Maicosuel", "MEI", 1986, 76, 77], ["Fábio Ferreira", "ZAG", 1984, 75, 75], ["Herrera", "CA", 1983, 75, 75], ["Lucas", "LD", 1988, 75, 80], ["Marcelo Mattos", "VOL", 1984, 75, 75], ["Márcio Azevedo", "LE", 1986, 75, 80], ["Bolívar", "ZAG", 1980, 74, 74], ["Gabriel", "VOL", 1992, 72, 80], ["Rafael Marques Mariano", "CA", 1983, 72, 72], ["Vítor Júnior", "MEI", 1986, 72, 74], ["Brinner", "ZAG", 1987, 71, 71], ["Bruno Mendes", "CA", 1994, 71, 74], ["Dória", "ZAG", 1994, 71, 80], ["Jadson", "VOL", 1993, 70, 74], ["Lima", "LE", 1991, 69, 74], ["Lucas Zen", "VOL", 1991, 69, 73], ["Renan", "GOL", 1989, 69, 71], ["Cidinho", "PD", 1993, 66, 73], ["Gilberto", "LD", 1993, 66, 80], ["John Lennon", "ZAG", 1991, 66, 69], ["Rodrigo Dantas", "MC", 1989, 66, 69], ["Túlio Maravilha", "CA", 1969, 66, 66], ["William Alves", "PE", 1991, 66, 71], ["Gerson Guimarães", "LD", 1992, 64, 72], ["Matías Tellechea", "PE", 1992, 64, 68], ["Túlio Souza", "VOL", 1983, 64, 64], ["Andrey Silva", "GOL", 1993, 58, 65]],
    "santos": [["Neymar", "PE", 1992, 90, 94], ["Arouca", "VOL", 1986, 80, 82], ["Edu Dracena", "ZAG", 1981, 79, 79], ["Rafael", "GOL", 1990, 78, 83], ["Durval", "ZAG", 1980, 77, 77], ["Adriano", "VOL", 1987, 75, 75], ["Alan Kardec", "CA", 1989, 75, 80], ["André", "CA", 1990, 75, 82], ["Juan", "LE", 1982, 75, 75], ["Bruno Rodrigo", "ZAG", 1985, 74, 76], ["Léo", "LE", 1975, 74, 74], ["Aranha", "GOL", 1980, 73, 73], ["Felipe Anderson", "MEI", 1993, 73, 80], ["Fucile", "LD", 1984, 73, 73], ["Henrique", "VOL", 1985, 73, 76], ["Miralles", "CA", 1983, 73, 73], ["Bruno Peres", "LD", 1990, 72, 83], ["Bernardo", "MEI", 1990, 71, 71], ["Bill", "CA", 1984, 71, 71], ["David Braz", "ZAG", 1987, 71, 79], ["Gérson Magrão", "LE", 1985, 71, 74], ["Patito Rodríguez", "PD", 1990, 71, 71], ["Ewerton Páscoa", "VOL", 1989, 68, 68], ["Anderson Carvalho", "VOL", 1990, 67, 74], ["Victor Andrade", "PE", 1995, 65, 80], ["Alison", "VOL", 1993, 64, 75], ["Crystian Souza", "LD", 1992, 64, 66], ["Fábio Costa", "GOL", 1977, 64, 64], ["Geuvânio", "PD", 1992, 64, 79], ["Vladimir", "GOL", 1989, 64, 70], ["João Pedro", "MEI", 1992, 63, 79], ["Jubal", "ZAG", 1993, 63, 71], ["Leandrinho", "VOL", 1993, 63, 69], ["Walace Novais", "ZAG", 1993, 63, 65], ["Diego Faria", "MEI", 1989, 62, 64], ["Pedro Castro", "VOL", 1993, 62, 68], ["Serginho", "VOL", 1979, 60, 60]],
    "cruzeiro": [["Montillo", "MEI", 1984, 83, 83], ["Fábio", "GOL", 1980, 82, 82], ["Borges", "CA", 1980, 77, 77], ["Wellington Paulista", "CA", 1983, 77, 77], ["Leandro Guerreiro", "VOL", 1978, 76, 76], ["Victorino", "ZAG", 1982, 76, 76], ["Léo", "ZAG", 1988, 75, 76], ["Tinga", "MC", 1978, 75, 75], ["Wallyson", "PE", 1988, 75, 75], ["Everton", "LE", 1984, 74, 74], ["Roger", "MEI", 1978, 74, 74], ["Anselmo Ramon", "CA", 1988, 73, 74], ["Ceará", "LD", 1980, 73, 73], ["Charles", "VOL", 1985, 73, 74], ["Marcelo Oliveira", "LE", 1987, 73, 78], ["Martinuccio", "PE", 1987, 73, 73], ["Alex Silva", "ZAG", 1985, 72, 75], ["Diego Renan", "LE", 1990, 72, 72], ["Sandro Silva", "VOL", 1984, 72, 72], ["Fabinho", "PD", 1983, 71, 71], ["Farías", "CA", 1980, 71, 71], ["Souza", "MEI", 1979, 71, 71], ["Thiago Carvalho", "ZAG", 1988, 71, 71], ["Willian Magrão", "VOL", 1987, 71, 72], ["Mateus", "ZAG", 1984, 70, 70], ["Uelliton", "VOL", 1987, 70, 70], ["Cribari", "ZAG", 1980, 69, 69], ["Prediger", "VOL", 1986, 67, 80], ["Reinaldo Alagoano", "PE", 1986, 67, 74], ["Diego Arias", "VOL", 1985, 66, 66], ["Fábio Lopes", "CA", 1985, 64, 64], ["Jackson", "LD", 1988, 64, 69], ["João Carlos", "ZAG", 1992, 63, 65], ["Maranhão", "PD", 1992, 63, 67]],
    "internacional": [["D'Alessandro", "MEI", 1981, 83, 83], ["Leandro Damião", "CA", 1989, 82, 86], ["Oscar", "MEI", 1991, 82, 89], ["Forlán", "CA", 1979, 80, 80], ["Guiñazú", "VOL", 1978, 80, 80], ["Dagoberto", "PE", 1983, 78, 78], ["Fred", "MC", 1993, 77, 88], ["Rodrigo Moledo", "ZAG", 1987, 77, 83], ["Juan", "ZAG", 1979, 76, 76], ["Muriel", "GOL", 1987, 76, 76], ["Índio", "ZAG", 1975, 76, 76], ["Dátolo", "MEI", 1984, 75, 78], ["Fabrício", "LE", 1987, 75, 75], ["Kléber", "LE", 1980, 75, 75], ["Nei", "LD", 1985, 75, 75], ["Rafael Moura", "CA", 1983, 75, 77], ["Ygor", "VOL", 1984, 75, 75], ["Bolatti", "VOL", 1985, 72, 75], ["Ilsinho", "PD", 1985, 72, 75], ["Jajá", "PE", 1986, 72, 74], ["Marcos Aurélio", "PD", 1984, 72, 72], ["Jackson", "ZAG", 1990, 71, 73], ["Josimar", "VOL", 1986, 71, 71], ["João Paulo", "MEI", 1991, 71, 76], ["Lucas Lima", "MEI", 1990, 70, 85], ["Edson Ratinho", "LD", 1986, 69, 71], ["Agenor", "GOL", 1989, 67, 71], ["Augusto César", "MC", 1992, 65, 71], ["Giovani Rosa", "CA", 1992, 65, 66], ["Romário", "ZAG", 1992, 63, 68], ["Cláudio Winck", "LD", 1994, 62, 71]],
    "flamengo": [["Vágner Love", "CA", 1984, 82, 82], ["Léo Moura", "LD", 1978, 78, 78], ["Renato Abreu", "MEI", 1978, 77, 77], ["Cáceres", "VOL", 1985, 76, 79], ["González", "ZAG", 1980, 76, 76], ["Felipe", "GOL", 1984, 75, 75], ["Ibson", "MC", 1983, 75, 75], ["Liedson", "CA", 1977, 75, 75], ["Willians", "VOL", 1986, 75, 81], ["Airton", "VOL", 1990, 74, 74], ["Adriano", "CA", 1982, 73, 73], ["Bottinelli", "MEI", 1986, 73, 73], ["Hernane", "CA", 1986, 73, 73], ["Ramon", "LE", 1988, 73, 74], ["Luiz Antônio", "VOL", 1991, 72, 72], ["Maldonado", "VOL", 1980, 72, 72], ["Paulo Victor", "GOL", 1987, 72, 77], ["Amaral", "VOL", 1988, 71, 71], ["Welinton", "ZAG", 1989, 71, 77], ["Diego Maurício", "PE", 1991, 70, 72], ["Wellington Silva", "LD", 1988, 70, 80], ["Adryan", "MEI", 1994, 69, 72], ["Muralha", "VOL", 1993, 69, 73], ["Negueba", "PD", 1992, 69, 70], ["Rafael Galhardo", "LD", 1991, 69, 75], ["Magal", "LE", 1987, 68, 68], ["Frauches", "ZAG", 1992, 67, 68], ["Thomás", "PE", 1993, 67, 71], ["Júlio César", "GOL", 1979, 66, 66], ["Nixon", "CA", 1992, 65, 68], ["Rômulo", "VOL", 1987, 65, 65], ["Paulo Sérgio", "CA", 1989, 64, 67], ["Marllon", "ZAG", 1992, 63, 76], ["William Amendoim", "MEI", 1987, 60, 65]],
    "nautico": [["Kieza", "CA", 1986, 77, 77], ["Araújo", "PE", 1977, 75, 75], ["Martinez", "MC", 1980, 74, 74], ["Rhayner", "PE", 1990, 73, 75], ["Souza", "MC", 1988, 73, 76], ["Elicarlos", "VOL", 1985, 72, 72], ["Patric", "LD", 1989, 72, 79], ["Felipe", "GOL", 1988, 71, 71], ["Jean Rolt", "ZAG", 1981, 71, 71], ["Ronaldo Alves", "ZAG", 1989, 71, 72], ["Alemão", "ZAG", 1986, 70, 70], ["Alessandro", "LD", 1977, 70, 70], ["Cleverson", "MEI", 1983, 70, 70], ["Kim", "CA", 1980, 70, 70], ["Rogério", "PD", 1990, 70, 75], ["Douglas Santos", "LE", 1994, 69, 85], ["Glaydson", "VOL", 1979, 69, 69], ["Lúcio", "LE", 1979, 69, 69], ["Marlon", "ZAG", 1986, 69, 69], ["Márcio Rozário", "ZAG", 1983, 69, 69], ["Rodrigo Tiuí", "CA", 1985, 69, 72], ["Vinícius Pacheco", "MEI", 1985, 69, 69], ["Ramón", "MEI", 1988, 68, 80], ["Andrés Romero", "PE", 1989, 67, 71], ["Cesinha", "ZAG", 1986, 67, 67], ["Rico", "CA", 1981, 67, 67], ["Breitner", "MEI", 1989, 66, 69], ["Jeff Silva", "LE", 1986, 66, 67], ["João Ananias", "VOL", 1991, 66, 69], ["Siloé", "CA", 1987.5, 66, 66], ["Dimba", "CA", 1992, 64, 69], ["Marquinho", "ZAG", 1983, 63, 63], ["Dorielton", "CA", 1990, 61, 69], ["Douglas dos Santos", "MEI", 1991, 61, 65], ["Léo Santos", "CA", 1990, 61, 63], ["Marcos Vinícius", "MEI", 1994, 57, 71], ["Darley", "GOL", 1989, 56, 77]],
    "coritiba": [["Rafinha", "PE", 1983, 78, 78], ["Vanderlei", "GOL", 1984, 77, 77], ["Deivid", "CA", 1979, 76, 76], ["Emerson", "ZAG", 1983, 76, 76], ["Éverton Ribeiro", "MEI", 1989, 76, 86], ["Lincoln", "MEI", 1979, 75, 75], ["Pereira", "ZAG", 1979, 74, 74], ["Robinho", "MEI", 1987, 74, 78], ["Tcheco", "MC", 1987.5, 74, 74], ["Ayrton", "LD", 1985, 73, 73], ["Lucas Mendes", "LE", 1990, 73, 87], ["Escudero", "ZAG", 1983, 72, 72], ["Everton Costa", "CA", 1986, 72, 72], ["Júnior Urso", "VOL", 1989, 72, 80], ["Keirrison", "CA", 1988, 72, 86], ["Anderson Aquino", "CA", 1986, 71, 71], ["Chico", "VOL", 1987, 71, 71], ["Demerson", "ZAG", 1986, 71, 71], ["Gil", "VOL", 1987, 71, 73], ["Marcel", "CA", 1981, 71, 71], ["Willian Farias", "VOL", 1989, 71, 72], ["Davi", "MEI", 1984, 70, 70], ["Roberto", "CA", 1985, 70, 70], ["Victor Ferraz", "LD", 1988, 70, 81], ["Ruidíaz", "CA", 1990, 69, 83], ["Sergio Manoel", "VOL", 1989, 69, 71], ["Luccas Claro", "ZAG", 1991, 68, 76], ["Renato", "MEI", 1988, 66, 74], ["Rafael Bonfim", "ZAG", 1991, 64, 66], ["Timbó", "LD", 1990, 64, 67], ["Alex Santos", "PD", 1993, 62, 67], ["Guaraci", "VOL", 1992, 62, 67]],
    "ponte-preta": [["Marcinho", "MEI", 1981, 76, 76], ["Renato Cajá", "MEI", 1984, 76, 79], ["Roger", "CA", 1985, 76, 76], ["Cléber", "ZAG", 1990, 75, 77], ["Renê Júnior", "VOL", 1989, 75, 77], ["Cicinho", "LD", 1988, 74, 83], ["Baraka", "VOL", 1986, 73, 73], ["Ferron", "ZAG", 1985, 73, 73], ["João Paulo", "LE", 1986, 73, 73], ["Rildo", "PE", 1989, 73, 75], ["Édson Bastos", "GOL", 1979, 73, 73], ["Luan", "PE", 1990, 72, 83], ["Uendel", "LE", 1988, 72, 81], ["Diego Sacoman", "ZAG", 1986, 71, 71], ["Giancarlo", "CA", 1982, 71, 71], ["Nikão", "MEI", 1992, 71, 81], ["Somália", "VOL", 1984, 71, 71], ["Tiago Alves", "ZAG", 1984, 71, 71], ["Wendel", "VOL", 1981, 71, 71], ["Caio", "MEI", 1980, 70, 70], ["Lauro", "GOL", 1980, 70, 70], ["André Luís", "PD", 1986, 69, 69], ["Enrico", "MEI", 1984, 69, 69], ["Gustavo Lazzaretti", "ZAG", 1984, 69, 69], ["Leandrão", "CA", 1983, 69, 69], ["Ricardinho", "MEI", 1985, 69, 69], ["Wescley", "ZAG", 1984, 68, 68], ["Xaves", "VOL", 1986, 68, 68], ["Gerson", "VOL", 1981, 67, 67], ["Marcos Camozzato", "ZAG", 1983, 67, 67], ["Agenor Figueiredo", "MC", 1981, 66, 66], ["Bruninho", "CA", 1989, 66, 68], ["Gian", "ZAG", 1982, 66, 66], ["Lucas Abreu", "VOL", 1988, 66, 66], ["Léo Kanu", "LD", 1988, 66, 66], ["Lúcio Flávio", "MEI", 1986, 66, 66], ["Nádson Silva", "VOL", 1989, 66, 67], ["Julio Larrea", "MEI", 1987, 65, 66], ["Régis Pitbull", "PD", 1976, 65, 65], ["Renato Hoz", "MEI", 1990, 64, 71], ["Bruno Nunes", "CA", 1990, 52, 66]],
    "bahia": [["Marcelo Lomba", "GOL", 1986, 77, 77], ["Souza", "CA", 1982, 77, 77], ["Gabriel", "MEI", 1990, 75, 75], ["Titi", "ZAG", 1988, 75, 75], ["Kléberson", "MC", 1979, 74, 74], ["Danny Morais", "ZAG", 1985, 73, 73], ["Fahel", "VOL", 1981, 73, 73], ["Zé Roberto", "MEI", 1981, 73, 73], ["Hélder", "VOL", 1984, 72, 72], ["Lucas Fonseca", "ZAG", 1985, 72, 72], ["Mancini", "MEI", 1980, 72, 72], ["Neto", "LD", 1981, 72, 72], ["Cláudio Pitbull", "CA", 1982, 71, 71], ["Diones", "VOL", 1985, 71, 71], ["Elias", "CA", 1987, 71, 71], ["Jones Carioca", "PE", 1988, 71, 71], ["Júnior", "CA", 1976, 71, 71], ["Lulinha", "PD", 1990, 71, 74], ["Ávine", "LE", 1988, 71, 71], ["Ciro", "CA", 1989, 70, 71], ["Coelho", "LD", 1983, 70, 70], ["Fabinho", "VOL", 1980, 70, 70], ["Jussandro", "LE", 1992, 70, 70], ["Morais", "MEI", 1984, 70, 70], ["Rafael Donato", "ZAG", 1989, 70, 70], ["Luis Gutiérrez", "LE", 1985, 69, 72], ["Reinaldo", "CA", 1979, 69, 69], ["Ricardinho", "MEI", 1976, 69, 69], ["Vander", "PD", 1990, 69, 69], ["Gerley", "LE", 1990, 68, 69], ["Luciano Baiano", "LD", 1976, 67, 67], ["Caio Alves", "MEI", 1986, 65, 72], ["Yohn Mosquera", "MEI", 1989, 65, 67], ["Gil Bahia", "LD", 1992, 61, 67], ["Paulinho", "PD", 1994, 59, 69]],
    "portuguesa": [["Dida", "GOL", 1973, 79, 79], ["Bruno Mineiro", "CA", 1983, 76, 76], ["Luis Ricardo", "LD", 1984, 74, 74], ["Moisés", "MC", 1988, 74, 81], ["Ananias", "PE", 1989, 73, 73], ["Edno", "MEI", 1983, 73, 73], ["Léo Silva", "VOL", 1985, 73, 73], ["Marcelo Cordeiro", "LE", 1981, 73, 73], ["Ferdinando", "VOL", 1980, 72, 72], ["Gustavo", "ZAG", 1982, 72, 72], ["Valdomiro", "ZAG", 1979, 72, 72], ["Boquita", "MC", 1990, 71, 72], ["Héverton", "MEI", 1985, 71, 71], ["Lima", "ZAG", 1985, 71, 74], ["Rodriguinho", "CA", 1983, 71, 71], ["Rogério", "ZAG", 1984, 71, 71], ["Diego Viana", "CA", 1983, 69, 69], ["Leandro Silva", "ZAG", 1986, 69, 69], ["Wilson Matias", "VOL", 1983, 69, 69], ["Maylson", "MEI", 1989, 68, 68], ["Vandinho", "PD", 1986, 68, 68], ["Ivan", "LD", 1992, 67, 67], ["Kempes", "CA", 1982, 67, 67], ["Rai", "VOL", 1985, 67, 67], ["Zé Antônio", "VOL", 1984, 67, 67], ["Diego Souza", "MEI", 1984, 66, 66], ["Rodrigo Andrade", "MEI", 1988, 66, 66], ["Rodrigo Calaça", "GOL", 1981, 66, 66], ["Willian", "CA", 1983, 66, 66], ["Leandro Love", "CA", 1985, 65, 65], ["Michael Silva", "PD", 1983, 65, 65], ["Raí", "MEI", 1986, 65, 65], ["Tatá", "CA", 1986, 65, 65], ["Diego Augusto", "LD", 1991, 63, 67], ["Wilson Júnior", "CA", 1991, 63, 67], ["Tom", "GOL", 1991, 61, 65]],
    "sport": [["Magrão", "GOL", 1977, 77, 77], ["Cicinho", "LD", 1980, 75, 75], ["Hugo", "MEI", 1980, 75, 75], ["Felipe Azevedo", "PD", 1987, 73, 74], ["Gilberto", "CA", 1989, 73, 82], ["Magno Alves", "CA", 1976, 72, 72], ["Bruno Aguiar", "ZAG", 1986, 71, 71], ["Diego Ivo", "ZAG", 1989, 71, 71], ["Edcarlos", "ZAG", 1985, 71, 74], ["Felipe Menezes", "MEI", 1988, 71, 80], ["Henrique", "CA", 1991, 71, 76], ["Marquinhos Gabriel", "MEI", 1990, 71, 79], ["Moacir", "LD", 1986, 71, 71], ["Rithely", "VOL", 1991, 71, 78], ["Rivaldo", "VOL", 1985, 71, 71], ["Germano", "VOL", 1981, 70, 70], ["Hamílton", "VOL", 1980, 70, 70], ["Jael", "CA", 1988, 70, 73], ["Tobi", "VOL", 1978, 70, 70], ["Julinho", "LE", 1986, 69, 73], ["Reinaldo", "LE", 1989, 69, 84], ["Jheimy", "CA", 1988, 68, 68], ["Willian", "LE", 1989, 68, 72], ["Willians Santana", "PE", 1988, 68, 73], ["Roberson", "CA", 1989, 67, 69], ["Juninho Potiguar", "CA", 1990, 65, 67], ["Diogo Barcelos", "MEI", 1985, 64, 64], ["Matheus Cavichioli", "GOL", 1986, 64, 64], ["Wagner Silva", "ZAG", 1989, 64, 65], ["Lenon Fernandes", "LD", 1990, 62, 66], ["Milton Júnior", "MC", 1991, 62, 71], ["Sandrinho", "CA", 1992, 60, 65]],
    "palmeiras": [["Barcos", "CA", 1984, 81, 84], ["Marcos Assunção", "VOL", 1976, 80, 80], ["Valdivia", "MEI", 1983, 79, 79], ["Henrique", "ZAG", 1986, 78, 86], ["Wesley", "MC", 1987, 76, 80], ["Daniel Carvalho", "MEI", 1983, 75, 75], ["Juninho", "LE", 1990, 75, 75], ["Thiago Heleno", "ZAG", 1988, 75, 75], ["Maikon Leite", "PD", 1988, 74, 74], ["Maurício Ramos", "ZAG", 1985, 74, 74], ["Márcio Araújo", "VOL", 1984, 74, 76], ["Cicinho", "LD", 1986, 73, 80], ["Luan", "PE", 1988, 73, 73], ["Mazinho", "PE", 1987, 73, 73], ["Obina", "CA", 1983, 73, 73], ["Bruno", "GOL", 1984, 72, 72], ["Corrêa", "VOL", 1980, 72, 72], ["João Vitor", "VOL", 1988, 72, 72], ["Artur", "LD", 1984, 71, 71], ["Leandro Amaro", "ZAG", 1986, 71, 71], ["Román", "ZAG", 1987, 71, 76], ["Tiago Real", "MEI", 1989, 71, 71], ["Patrik", "MEI", 1990, 70, 71], ["Fernandinho Borges", "LE", 1985, 69, 69], ["Gabriel Silva", "LE", 1991, 69, 73], ["Leandro", "LE", 1979, 69, 69], ["Vinícius", "CA", 1993, 67, 69], ["Patrick Vieira", "MEI", 1992, 66, 73], ["Wellington Silva", "ZAG", 1991, 66, 67], ["João Arthur", "VOL", 1990, 65, 67], ["João Denoni", "VOL", 1994, 65, 72], ["Marcos Vinícius", "LD", 1991, 65, 69], ["Fábio", "GOL", 1990, 63, 68], ["Maicon Souza", "MC", 1989, 61, 72], ["Daniel Lovinho", "PD", 1989, 60, 72], ["Victor", "CA", 1989, 60, 68], ["Diego Souza", "MEI", 1993, 59, 65], ["Miguel Bianconi", "CA", 1992, 56, 73], ["Didi", "ZAG", 1991, 54, 67]],
    "atletico-go": [["Márcio", "GOL", 1981, 74, 74], ["Bida", "MEI", 1984, 72, 72], ["Felipe", "CA", 1978, 72, 72], ["Patric", "CA", 1987, 72, 73], ["Dodó", "VOL", 1987, 71, 71], ["Gustavo", "ZAG", 1986, 71, 71], ["Marcos", "LD", 1989, 71, 72], ["Marino", "VOL", 1986, 71, 71], ["Ricardo Bueno", "CA", 1987, 71, 71], ["Diogo Campos", "PE", 1990, 70, 71], ["Ernandes", "LE", 1985, 70, 70], ["Eron", "LE", 1992, 70, 71], ["Gabriel", "ZAG", 1983, 70, 70], ["Reniê", "ZAG", 1989, 70, 70], ["Wesley", "CA", 1981, 70, 70], ["Adriano Pimenta", "MEI", 1982, 69, 69], ["Diego Giaretta", "ZAG", 1983, 69, 69], ["Joílson", "VOL", 1979, 69, 69], ["Rafael Cruz", "LD", 1985, 69, 69], ["Geraldo", "PD", 1991, 67, 82], ["Leonardo", "ZAG", 1986, 67, 80], ["Rayllan", "MEI", 1989, 66, 66], ["Carlos Antônio", "VOL", 1989, 65, 66], ["Paulinho", "ZAG", 1984, 65, 65], ["Fábio Lima", "MEI", 1993, 63, 73], ["Madson Santos", "ZAG", 1991, 61, 67], ["Bruninho", "ZAG", 1993, 59, 66], ["Mahatma Gandhi", "ZAG", 1992, 59, 67]],
    "figueirense": [["Aloísio", "CA", 1988, 76, 82], ["Caio", "PD", 1990, 75, 89], ["Loco Abreu", "CA", 1976, 75, 75], ["Wilson", "GOL", 1984, 75, 75], ["Júlio César", "CA", 1980, 74, 74], ["Almir", "MEI", 1982, 72, 72], ["Fernandes", "MEI", 1978, 72, 72], ["Ronny", "MEI", 1991, 72, 72], ["Túlio", "VOL", 1976, 72, 72], ["Anderson Conceição", "ZAG", 1989, 71, 72], ["Claudinei", "VOL", 1988, 71, 71], ["Coutinho", "VOL", 1984, 71, 71], ["Fred", "ZAG", 1986, 71, 75], ["Guilherme Santos", "LE", 1988, 71, 74], ["Toró", "VOL", 1986, 71, 73], ["Botti", "MEI", 1981, 70, 70], ["Canuto", "ZAG", 1986, 70, 70], ["Doriva", "VOL", 1987, 70, 72], ["Edson", "ZAG", 1987, 70, 70], ["Hélder", "LE", 1988, 70, 70], ["Sandro", "ZAG", 1988, 70, 70], ["Marquinho", "MEI", 1982, 69, 69], ["Niell", "CA", 1983, 69, 69], ["Diogo", "VOL", 1986, 68, 73], ["Elsinho", "LD", 1989, 68, 73], ["Ricardo", "GOL", 1986, 68, 68], ["Tiago Volpi", "GOL", 1990, 67, 79], ["Saldívar", "ZAG", 1988, 66, 67], ["Douglas", "PD", 1987, 64, 75], ["Héber", "CA", 1991, 64, 70], ["Luiz Fernando", "GOL", 1988, 64, 67], ["Marquinhos Pedroso", "LE", 1993, 64, 71], ["Pablo Barros", "LD", 1989, 64, 69], ["Gutieri Tomelin", "ZAG", 1991, 62, 68], ["Américo", "ZAG", 1993, 60, 65], ["Léo Lisboa", "MEI", 1994, 58, 67], ["William Pottker", "PD", 1993, 57, 76]]
  },
  2013: {
    "fluminense": [["Marcelinho", "CA", 1984, 82, 82], ["Fabian Monzon", "LE", 1987, 79, 79], ["Matheus Alves", "MEI", 1993, 76, 82], ["Fernando Neto", "MC", 1993, 75, 75], ["Igor Julião", "LD", 1994, 73, 73], ["Ailton Silva", "LE", 1995, 71, 79], ["Kenedy", "PE", 1996, 68, 86], ["Robert Gonçalves", "MEI", 1996, 67, 69], ["Ronan Afonso", "LE", 1994, 67, 69], ["Léo", "ZAG", 1996, 60, 72], ["Eduardo Teixeira", "MC", 1993, 56, 69], ["Peu", "PE", 1993, 56, 68], ["Denílson Pereira", "ZAG", 1995, 45, 69]],
    "atletico-mg": [["Diego Tardelli", "PE", 1985, 81, 81], ["Josué", "VOL", 1979, 80, 80], ["Diney", "MEI", 1991, 79, 81], ["Lee", "GOL", 1988, 79, 79], ["Elder Santana", "PE", 1993, 75, 75], ["Alex Silva", "LD", 1994, 72, 72], ["Carlos", "PD", 1995, 70, 73], ["Dodô", "MEI", 1994, 69, 70], ["Lucas Cândido", "VOL", 1993, 64, 70], ["Danielzinho", "MC", 1994, 59, 75]],
    "gremio": [["Vargas", "CA", 1989, 79, 85], ["André Santos", "LE", 1983, 78, 78], ["Riveros", "VOL", 1982, 78, 78], ["Pessalli", "VOL", 1990, 76, 77], ["Gerson Vieira", "ZAG", 1992, 75, 78], ["Marcos Bambam", "PD", 1991, 75, 77], ["Alex Telles", "LE", 1992, 74, 86], ["Gabriel Blos", "ZAG", 1989, 74, 74], ["Moisés Francisco", "VOL", 1990, 74, 75], ["Diego Lara", "MEI", 1990, 73, 73], ["Jean Deretti", "MEI", 1993, 73, 73], ["Ramiro", "VOL", 1993, 72, 78], ["Maxi Rodríguez", "MEI", 1990, 71, 71], ["Lucas Coelho", "PD", 1994, 69, 69], ["Wendell", "LE", 1993, 69, 83], ["Bressan", "ZAG", 1993, 67, 76], ["Matheus Biteco", "VOL", 1995, 67, 72], ["Moisés Wolschik", "LE", 1994, 63, 68], ["Paulinho Moccelin", "VOL", 1994, 61, 67], ["Misael", "MC", 1994, 58, 67], ["Rafael Thyere", "ZAG", 1993, 58, 71], ["Tinga", "LD", 1993, 58, 74], ["André Luis", "CA", 1994, 57, 66], ["Wesley Pacheco", "CA", 1990, 57, 66]],
    "sao-paulo": [["Lúcio", "ZAG", 1978, 82, 82], ["Clemente Rodríguez", "LE", 1981, 79, 79], ["Welliton", "CA", 1986, 78, 78], ["Alfredo", "CA", 1992, 74, 76], ["Diego Carlos", "ZAG", 1993, 74, 80], ["Silvinho", "CA", 1990, 70, 72], ["Lucão", "ZAG", 1996, 65, 71], ["Eduardo Henrique", "VOL", 1995, 64, 80], ["Lucas Evangelista", "MC", 1995, 64, 81], ["Roger Carvalho", "ZAG", 1986, 63, 66], ["Gladestony", "MC", 1993, 56, 65]],
    "corinthians": [["Gil Silva", "ZAG", 1987, 84, 84], ["Alexandre Pato", "CA", 1989, 83, 87], ["Renato Augusto", "MC", 1988, 82, 88], ["Johnathan", "PD", 1992, 77, 81], ["André Vinicius", "ZAG", 1991, 75, 78], ["Everson Fernando", "VOL", 1993, 74, 78], ["Luan Silva", "VOL", 1993, 73, 75], ["Rodriguinho", "MEI", 1988, 72, 82], ["Brayan Riascos", "CA", 1994, 71, 74], ["Léo Artur", "PD", 1995, 70, 79], ["Diego Macedo", "LD", 1987, 69, 73], ["Jocinei", "VOL", 1990, 69, 70], ["Walter Artune", "GOL", 1987, 69, 77], ["Paulinho", "PD", 1993, 59, 70], ["Nenê Bonilha", "VOL", 1992, 54, 67]],
    "vasco": [["Yoshimar Yotún", "VOL", 1990, 79, 85], ["Francismar", "MEI", 1984, 76, 76], ["Robinho Luciano", "CA", 1987, 74, 74], ["Markisio Moraes", "VOL", 1990, 73, 74], ["Michel Alves", "GOL", 1981, 73, 73], ["Montoya Muñoz", "MEI", 1991, 73, 74], ["Reginaldo", "PD", 1983, 73, 73], ["Malco", "MC", 1986.5, 72, 72], ["Pedrinho", "MEI", 1977, 72, 72], ["Pedro Ken", "VOL", 1987, 72, 72], ["Jomar", "ZAG", 1992, 71, 74], ["Dieyson", "LE", 1993, 70, 70], ["Alisson", "PE", 1993, 69, 82], ["Edmílson", "PE", 1982, 67, 67], ["Henrique Silva", "LE", 1994, 67, 80], ["Thalles Lima", "PE", 1995, 61, 73], ["Danilo Barbosa", "VOL", 1996, 60, 74], ["Fabrício Baiano", "VOL", 1992, 50, 70]],
    "botafogo": [["Julio César", "LE", 1982, 76, 76], ["Fellipe Bertoldo", "PE", 1991, 75, 77], ["Alexssander Medeiros", "CA", 1990, 73, 73], ["André Bahia", "ZAG", 1983, 71, 71], ["Hyuri", "CA", 1991, 71, 71], ["Daniel Freitas", "MEI", 1994, 68, 72], ["Gegê", "MEI", 1994, 61, 67], ["Dankler", "ZAG", 1992, 60, 72], ["Rodrigo Defendi", "ZAG", 1986, 60, 60], ["Octávio", "MEI", 1993, 56, 71], ["Moresche", "CA", 1998, 42, 63]],
    "santos": [["Thiago Ribeiro", "CA", 1986, 79, 79], ["André Silva", "VOL", 1981, 77, 77], ["Renan Mota", "PD", 1991, 77, 78], ["Mena", "LE", 1988, 76, 84], ["Alan Santos", "ZAG", 1991, 74, 74], ["Elivelton José", "MC", 1992, 73, 77], ["Douglas Dias", "LD", 1993, 72, 74], ["Emerson Palmieri", "LE", 1994, 70, 87], ["Neto", "ZAG", 1985, 70, 70], ["Giva", "CA", 1993, 67, 68], ["Gabriel", "CA", 1996, 65, 87], ["Lucas Otávio", "VOL", 1994, 65, 68], ["Neilton", "PE", 1994, 65, 76], ["Léo Cittadini", "LD", 1994, 57, 81], ["Philipe Sampaio", "ZAG", 1994, 55, 71], ["Gabriel Gasparotto", "GOL", 1993, 43, 64]],
    "cruzeiro": [["Júlio Baptista", "MEI", 1981, 81, 81], ["Paulão", "ZAG", 1986, 79, 79], ["Egídio", "LE", 1986, 78, 81], ["Ricardo Goulart", "MEI", 1991, 76, 79], ["Eliandro", "PD", 1990, 73, 75], ["Mayke", "LD", 1992, 73, 79], ["Sebá", "PD", 1992, 73, 77], ["Lucas Silva", "VOL", 1993, 71, 80], ["Lucca Brito", "CA", 1990, 71, 81], ["Vinícius Freitas", "ZAG", 1993, 70, 74], ["Lynneeker", "PD", 1993, 69, 73], ["Vinícius Araújo", "CA", 1993, 66, 80], ["Wallace Fortuna", "ZAG", 1994, 66, 80], ["Elisson", "GOL", 1987, 62, 68], ["Bruno Ramires", "VOL", 1994, 57, 69]],
    "internacional": [["Alan Patrick", "MEI", 1991, 77, 83], ["Lucas Roggia", "CA", 1991, 75, 78], ["Dalton", "ZAG", 1990, 74, 74], ["Ignacio Scocco", "CA", 1985, 74, 74], ["Ednei Ferreira", "LD", 1985, 71, 71], ["Rodrigo Dourado", "VOL", 1994, 70, 78], ["Valdívia", "MEI", 1994, 70, 78], ["Carlinhos", "PD", 1990, 69, 71], ["Alisson Becker", "GOL", 1992, 68, 90], ["Otávio", "MEI", 1995, 68, 86], ["João Afonso", "VOL", 1995, 61, 68], ["Alan Costa", "ZAG", 1990, 59, 70], ["Alex Santana", "MC", 1995, 55, 74]],
    "flamengo": [["Elias", "VOL", 1985, 83, 83], ["Carlos Eduardo", "MEI", 1987, 76, 83], ["Val", "VOL", 1983, 75, 75], ["Diego Silva", "VOL", 1989, 74, 74], ["Digão", "LD", 1993, 71, 74], ["Fernandinho", "LE", 1993, 71, 74], ["Igor Sartori", "CA", 1993, 71, 74], ["Paulinho Santos", "CA", 1988, 71, 71], ["Samir", "ZAG", 1994, 68, 77], ["Bruninho", "PE", 1990, 65, 66], ["Rafinha Pereira", "PD", 1993, 61, 67], ["Rodolfo Guimarães", "VOL", 1993, 59, 67], ["Recife", "VOL", 1994, 58, 66], ["Luan Polli", "GOL", 1993, 53, 68]],
    "nautico": [["Angelo Peña", "VOL", 1989, 74, 80], ["Magrão", "VOL", 1978, 74, 74], ["Elinton Andrade", "GOL", 1979, 73, 73], ["Diego Morales", "PE", 1986, 70, 70], ["Elton Rodrigues", "MC", 1985, 70, 70], ["Jonatas Belusso", "CA", 1988, 70, 70], ["Juan Olivera", "CA", 1981, 70, 70], ["Maranhão", "LD", 1985, 70, 70], ["Adeílson", "PE", 1985, 69, 69], ["Oziel", "LD", 1984, 69, 69], ["Marcos Paulo", "VOL", 1990, 68, 70], ["Hugo", "CA", 1988, 66, 67], ["Luiz Eduardo", "ZAG", 1993, 66, 69], ["Diego Silva", "LE", 1993, 63, 66], ["Alison Ferreira", "ZAG", 1983, 62, 62], ["Derley", "VOL", 1986, 61, 63], ["Alcides", "ZAG", 1985, 59, 59], ["Bruno Collaço", "LE", 1990, 59, 67], ["William Alves", "ZAG", 1987, 57, 69], ["Eltinho", "LE", 1987, 51, 73]],
    "coritiba": [["Alex", "MEI", 1977, 80, 80], ["Carlinhos", "LE", 1986, 77, 77], ["Leandro Almeida", "ZAG", 1987, 73, 77], ["Vaná", "GOL", 1991, 73, 80], ["Emerson Santos", "MC", 1992, 70, 70], ["Iberbia", "LE", 1989, 69, 69], ["Rafhael Lucas", "CA", 1992, 68, 68], ["Abner Felipe", "LE", 1996, 60, 73], ["Silvio", "GOL", 1988, 55, 64]],
    "ponte-preta": [["Fernando Bob", "VOL", 1988, 78, 78], ["Betão", "ZAG", 1983, 75, 75], ["Luis Advíncula", "LD", 1990, 74, 85], ["Adailton Silva", "PE", 1990, 71, 74], ["Adrianinho", "MEI", 1980, 71, 71], ["Chiquinho", "LE", 1989, 71, 73], ["Brian Sarmiento", "MEI", 1990, 69, 69], ["Daniel Guimarães", "GOL", 1987, 69, 69], ["Fernando Aguiar", "LE", 1991, 69, 72], ["Magal", "VOL", 1980, 69, 69], ["César Martins", "ZAG", 1992, 68, 80], ["Lucas Galvão", "MEI", 1991, 68, 69], ["Roberto Volpato", "GOL", 1979, 68, 68], ["Elias Ribeiro", "MEI", 1983, 67, 67], ["Ferrugem", "VOL", 1988, 67, 73], ["Jefferson Jesus", "MC", 1993, 66, 71], ["William Souza", "CA", 1983, 65, 65], ["Régis Souza", "LD", 1989, 64, 66], ["Roger Gaúcho", "MEI", 1986, 62, 62], ["Alef Santos", "VOL", 1995, 61, 74], ["Rafael Ratão", "CA", 1995, 60, 74], ["Ademir", "PD", 1995, 59, 79], ["Luizinho", "PD", 1996, 58, 66], ["Lucas Perri", "GOL", 1997, 53, 79]],
    "bahia": [["Fernandão", "CA", 1987, 75, 77], ["Freddy Adu", "CA", 1989, 75, 80], ["Paulo Rosales", "VOL", 1984, 72, 72], ["Juan Angulo", "LD", 1988, 70, 70], ["Rafael Miranda", "VOL", 1984, 69, 69], ["Wangler", "VOL", 1992, 69, 71], ["Thuram", "PE", 1991, 67, 70], ["Adriano Louzada", "MEI", 1994, 64, 70], ["Anderson Talisca", "PD", 1994, 64, 79], ["Mateus Castro", "PE", 1994, 64, 73], ["Feijão", "VOL", 1994, 61, 65], ["William Barbio", "CA", 1992, 50, 66]],
    "portuguesa": [["Wanderson", "PE", 1988, 76, 83], ["Henrique Dourado", "CA", 1989, 74, 80], ["Diogo Santo", "PE", 1987, 73, 77], ["Bruno Henrique", "MC", 1989, 72, 84], ["Leandro Pereira", "CA", 1991, 71, 75], ["Matheus Humberto", "MEI", 1989, 71, 73], ["Cañete", "MEI", 1990, 70, 71], ["Henrique Santos", "VOL", 1990, 70, 71], ["Lucero", "CA", 1985, 70, 70], ["Moisés Moura", "ZAG", 1979, 70, 70], ["Arraya", "PE", 1986, 69, 69], ["Bergson", "PE", 1991, 68, 82], ["Rafael Lacerda", "ZAG", 1984, 68, 68], ["Willian Arão", "VOL", 1992, 68, 84], ["Bryan Garcia", "LE", 1992, 67, 70], ["Romão", "PD", 1989, 67, 67], ["Gustavo Tabalipa", "ZAG", 1993, 66, 68], ["Gabriel Xavier", "MC", 1993, 65, 73], ["Bruno Moraes", "CA", 1989, 64, 66], ["Gledson Ribeiro", "GOL", 1983, 64, 64], ["Dejair", "VOL", 1994, 63, 70], ["Luan Peres", "ZAG", 1994, 55, 77], ["Michel Douglas", "CA", 1992, 54, 66], ["Renan Paulino", "VOL", 1995, 54, 66], ["Luan Viana", "CA", 1996, 46, 64]],
    "goias": [["Renan", "GOL", 1985, 77, 78], ["Rodrigo Baldasso", "ZAG", 1980, 77, 77], ["Dudu Cearense", "VOL", 1983, 75, 75], ["David Silva", "VOL", 1982, 74, 74], ["Ernando", "ZAG", 1988, 74, 78], ["Amaral", "VOL", 1986, 73, 73], ["Walter Henrique", "CA", 1989, 73, 80], ["Vítor Santos", "LD", 1982, 71, 71], ["Eduardo Sasha", "CA", 1992, 67, 83], ["Renan Oliveira", "MEI", 1989, 67, 69], ["Roni Reis", "MEI", 1991, 67, 70], ["Tartá", "VOL", 1989, 67, 74], ["Thiago Mendes", "VOL", 1992, 67, 83], ["Edson Lisboa", "GOL", 1985, 65, 65], ["Juliano", "VOL", 1990, 64, 66], ["Pedro Henrique", "GOL", 1985, 63, 63], ["Erik Lima", "CA", 1994, 62, 76], ["Felipe Macedo", "ZAG", 1994, 62, 68], ["Léo Bonatini", "CA", 1994, 62, 80], ["Péricles Silva", "MEI", 1994, 62, 67], ["Júnior Viçosa", "CA", 1989, 61, 66], ["Rodrigo Oliveira", "VOL", 1994, 61, 70], ["Harlei", "GOL", 1972, 58, 58], ["Mário Sérgio", "LE", 1994, 54, 63], ["Raphael Luz", "MEI", 1989, 53, 65]],
    "criciuma": [["Gilson", "LE", 1986, 76, 76], ["Matheus Ferraz", "ZAG", 1985, 76, 76], ["Sueliton Pereira", "LD", 1986, 73, 73], ["Tiago Dutra", "VOL", 1990, 72, 80], ["Helton Leite", "GOL", 1990, 71, 80], ["Cassiano", "CA", 1989, 68, 69], ["Ivo", "MEI", 1986, 68, 68], ["Amaral", "VOL", 1983, 67, 67], ["Bruno Brígido", "GOL", 1991, 67, 67], ["Henik", "VOL", 1989, 67, 73], ["Lins", "PE", 1987, 67, 74], ["André Gava", "MEI", 1992, 66, 69], ["Diogo Kachuba", "PE", 1990, 66, 67], ["Marlon Branco", "LE", 1985, 66, 66], ["Éder Lima", "CA", 1987, 66, 69], ["Bruno Renan", "VOL", 1991, 65, 69], ["Weldon", "CA", 1980, 65, 65], ["Tony", "LD", 1989, 64, 65], ["Ezequiel Jacinto", "LD", 1993, 63, 69], ["Zé Carlos", "CA", 1983, 63, 63], ["Éverton Luiz", "VOL", 1988, 48, 74]],
    "athletico-pr": [["Everton Cardoso", "PE", 1988, 77, 81], ["Weverton", "GOL", 1987, 77, 84], ["Bruno Silva", "VOL", 1986, 73, 76], ["Deivid Willian", "VOL", 1989, 73, 75], ["Fran Mérida", "MC", 1990, 73, 86], ["Manoel", "ZAG", 1990, 73, 79], ["Pedro Botelho", "LE", 1989, 73, 86], ["Patrick Fabiano", "CA", 1987, 71, 84], ["Éderson Silva", "MEI", 1989, 71, 74], ["Luiz Alberto", "ZAG", 1977, 69, 69], ["Adriano Lara", "LD", 1987, 68, 68], ["Jonas", "LD", 1987, 68, 68], ["Cleberson", "ZAG", 1992, 67, 72], ["Crislan", "PD", 1992, 67, 73], ["Felipe Baxola", "MEI", 1990, 67, 73], ["Marcelo Cirino", "CA", 1992, 67, 79], ["Marcelo Palau", "MC", 1985, 67, 67], ["Dellatorre", "CA", 1992, 66, 71], ["Dráusio", "ZAG", 1991, 66, 67], ["Bruno Pelissari", "VOL", 1993, 65, 69], ["João Paulo", "VOL", 1985, 65, 68], ["Léo", "LD", 1991, 64, 70], ["Douglas Coutinho", "CA", 1994, 62, 71], ["Erwin", "ZAG", 1994, 62, 68], ["Maranhão", "MEI", 1990, 62, 70], ["Paulo Baier", "PE", 1974, 61, 61], ["Santos", "GOL", 1990, 61, 77], ["Marcos Guilherme", "PD", 1995, 60, 78], ["Bruno Furlan", "PE", 1992, 58, 68], ["Léo Pereira", "ZAG", 1996, 57, 86], ["Rodolfo Melo", "GOL", 1991, 56, 68], ["Guilherme Schettine", "CA", 1992, 54, 67]],
    "vitoria": [["Dinei", "CA", 1983, 77, 78], ["Maxi Biancucchi", "PE", 1984, 74, 74], ["Gabriel Paulista", "ZAG", 1990, 73, 86], ["Marquinhos", "CA", 1989, 73, 78], ["Luís Cáceres", "VOL", 1988, 72, 75], ["Elton Figueiredo", "MEI", 1986, 70, 70], ["Kadu", "ZAG", 1986, 70, 73], ["Michel Guerreiro", "VOL", 1981, 70, 70], ["Carlos Cardoso", "ZAG", 1984, 69, 69], ["Victor Ramos", "ZAG", 1989, 69, 74], ["Luis Enrique", "ZAG", 1984, 68, 68], ["Pedro Oldoni", "PE", 1985, 68, 68], ["Renato Santos", "ZAG", 1987, 68, 68], ["Elizeu", "VOL", 1989, 67, 68], ["Luís Alberto", "VOL", 1983, 67, 67], ["Alex Cazumba", "LE", 1988, 66, 67], ["Camacho", "MEI", 1980, 66, 66], ["Deola", "GOL", 1983, 66, 66], ["Daniel Borges", "LD", 1993, 65, 67], ["Guillermo", "GOL", 1993, 65, 82], ["Rodrigo Mancha", "VOL", 1986, 65, 66], ["Caio Secco", "GOL", 1990, 64, 67], ["Gustavo Pinto", "GOL", 1993, 64, 70], ["Lúcio Maranhão", "CA", 1988, 64, 68], ["Romário Silva", "ZAG", 1993, 64, 67], ["Nino Paraíba", "LD", 1986, 63, 66], ["Willie", "CA", 1993, 63, 70], ["Alemão", "PE", 1989, 62, 70], ["Luiz Gustavo", "ZAG", 1994, 62, 68], ["Mansur", "LE", 1993, 58, 69], ["Euller", "LE", 1995, 57, 74]]
  },
  2014: {
    "fluminense": [["Conca", "MEI", 1983, 87, 87], ["Renato", "LD", 1990, 79, 79], ["Elivelton", "ZAG", 1987.5, 74, 74], ["Henrique Souza", "ZAG", 1983, 74, 74], ["Guilherme Mattis", "ZAG", 1990, 70, 70], ["Edson Cruz", "VOL", 1991, 68, 83], ["Gerson", "MC", 1997, 68, 85], ["Júlio César", "GOL", 1986, 68, 68], ["Fernando Neto", "LE", 1988.5, 65, 65], ["Marlon", "ZAG", 1995, 65, 80], ["Gustavo Scarpa", "MEI", 1994, 64, 86], ["Pablo Dyego", "PE", 1994.5, 64, 66], ["Marcos Felipe", "GOL", 1996, 55, 78], ["Raphael Augusto", "VOL", 1994.5, 41, 47]],
    "atletico-mg": [["Otamendi", "ZAG", 1988, 77, 86], ["Marion", "PD", 1991, 73, 73], ["Rodolfo", "GOL", 1992.5, 73, 74], ["Tiago Pagnussat", "ZAG", 1990, 73, 77], ["Gabriel França", "ZAG", 1995, 72, 76], ["Rafael Carioca", "VOL", 1989, 72, 78], ["Emerson Conceição", "LE", 1986, 70, 70], ["Cesinha", "PD", 1989, 67, 70], ["Uilson", "GOL", 1994, 63, 72], ["Paulinho", "VOL", 1990.5, 59, 59], ["Donato", "ZAG", 1990.5, 57, 57]],
    "gremio": [["Dudu", "PE", 1992, 80, 86], ["Pedro Geromel", "ZAG", 1985, 79, 80], ["Alan Ruiz", "CA", 1993, 78, 80], ["Follmann", "GOL", 1992, 77, 80], ["Giuliano", "MEI", 1990, 77, 85], ["Canavesio", "ZAG", 1993, 74, 78], ["Luan Vieira", "MEI", 1993, 73, 85], ["Matías Rodríguez", "LD", 1986, 73, 73], ["Breno Talvares", "LD", 1995, 71, 75], ["Leandro Canhoto", "VOL", 1993.5, 71, 74], ["Everton", "PE", 1996, 68, 87], ["Tiago Machowski", "GOL", 1993, 68, 68], ["Walace", "VOL", 1995, 68, 82], ["Marcelo Hermes", "VOL", 1995, 64, 80], ["Nicolas Careca", "CA", 1997, 63, 69], ["Erik Nascimento", "CA", 1995, 62, 67], ["Léo Jardim", "GOL", 1995, 61, 79], ["Ronan", "PE", 1988.5, 61, 61], ["Guilherme Biteco", "MEI", 1992.5, 59, 62], ["Júnior Tavares", "LE", 1993.5, 56, 74], ["Balbino", "MC", 1994.5, 55, 59], ["Guilherme Amorim", "VOL", 1992.5, 55, 57], ["Erick Samuel", "CA", 1997, 45, 78]],
    "sao-paulo": [["Kaká", "MEI", 1982, 79, 79], ["Michel Bastos", "LE", 1983, 78, 78], ["Álvaro Pereira", "LE", 1985, 77, 77], ["Pabón", "PE", 1988, 75, 80], ["Boschilia", "MEI", 1996, 72, 80], ["Hudson Santos", "VOL", 1988, 72, 78], ["Auro", "LD", 1996, 67, 72], ["Ewandro", "CA", 1996, 63, 70]],
    "corinthians": [["Petros", "VOL", 1989, 87, 87], ["Anderson Martins", "ZAG", 1987, 75, 75], ["Luciano Neves", "CA", 1993, 74, 82], ["Ángel Romero", "PD", 1992, 74, 83], ["Guilherme Arana", "LE", 1997, 67, 85], ["Malcom", "PD", 1997, 67, 80], ["Gustavo Tocantins", "CA", 1996, 65, 71], ["Zé Paulo", "MC", 1986.5, 64, 64], ["Pedro Henrique", "ZAG", 1995, 63, 78], ["Wanderson Santos", "CA", 1986, 63, 66]],
    "botafogo": [["Zeballos", "CA", 1988.5, 73, 73], ["Mario Risso", "ZAG", 1988, 72, 72], ["Bolívar", "ZAG", 1988.5, 71, 71], ["Jorge Wagner", "LE", 1978, 69, 69], ["Igor Rabello", "ZAG", 1995, 68, 80], ["Ferreyra", "CA", 1983, 63, 63], ["Fabiano", "MEI", 1989.5, 62, 62], ["Jobson Oliveira", "CA", 1988, 62, 68], ["Bruno Correa", "PD", 1986, 61, 61], ["Leandrinho", "MEI", 1996, 60, 67], ["Lennon", "LE", 1992.5, 60, 63], ["Rodrigo Souto", "VOL", 1983, 60, 60], ["Andreazzi", "VOL", 1985.5, 59, 59], ["Matheus", "ZAG", 1987.5, 59, 59], ["Murilo", "PE", 1989.5, 59, 59], ["Maikon", "CA", 1985.5, 55, 55], ["Sidney", "VOL", 1988.5, 55, 55], ["Saulo", "GOL", 1994.5, 54, 61], ["Vinícius Tanque", "CA", 1995, 53, 66], ["Anderson Santos", "LE", 1992, 40, 64]],
    "santos": [["Vinicius Simon", "ZAG", 1986, 76, 76], ["Caju", "LE", 1995, 74, 74], ["Zeca", "LD", 1994, 70, 76], ["Diego Cardoso", "CA", 1994, 69, 73], ["Alan Santos", "VOL", 1986.5, 68, 69], ["Gustavo Henrique", "ZAG", 1993, 65, 77], ["Paulo Ricardo", "ZAG", 1994, 65, 69], ["Serginho", "MC", 1995, 64, 81], ["Thiago Maia", "VOL", 1997, 64, 77], ["Daniel Guedes", "LD", 1994, 63, 68], ["Jorge Eduardo", "PE", 1994, 62, 67], ["Stéfano Yuri", "CA", 1994, 60, 67], ["João Paulo", "GOL", 1995, 58, 78], ["Nailson", "ZAG", 1994, 58, 68]],
    "cruzeiro": [["Marlone", "MEI", 1992, 75, 78], ["Alex Luz", "ZAG", 1993, 70, 73], ["Samudio", "LE", 1986, 68, 68], ["Alan", "GOL", 1994.5, 67, 73], ["Rafael Monteiro", "GOL", 1989, 65, 73], ["Hugo Ragelli", "CA", 1995, 64, 68], ["Judivan", "PD", 1995, 64, 69], ["Eurico", "ZAG", 1994, 63, 68], ["Breno Lopes", "LE", 1990, 61, 67]],
    "internacional": [["Aránguiz", "VOL", 1989, 83, 85], ["Nilmar", "CA", 1984, 77, 77], ["Thales Matos", "ZAG", 1992.5, 73, 74], ["Diogo Mateus", "LD", 1993, 70, 70], ["William", "LD", 1995, 70, 81], ["Leandro Joaquim", "PE", 1995, 69, 74], ["Bruno Gomes", "CA", 1996, 68, 71], ["Martín Luque", "PD", 1993, 67, 69], ["Alan Ruschel", "LE", 1989, 65, 72], ["Matheus Bertotto", "VOL", 1993, 65, 66], ["Jair Rodrigues", "VOL", 1994, 61, 81], ["Aylon", "MEI", 1992, 59, 71], ["Gustavo Ferrareis", "LD", 1996, 59, 70], ["Taiberson", "PD", 1993, 59, 66]],
    "flamengo": [["Eduardo da Silva", "CA", 1983, 81, 81], ["Canteros", "MC", 1989, 74, 75], ["Lucas Mugni", "MEI", 1992, 73, 73], ["Anderson Pico", "LE", 1988, 72, 72], ["Erazo", "ZAG", 1988, 72, 83], ["Marcelo Silva", "ZAG", 1991, 72, 72], ["Muralha", "VOL", 1990.5, 69, 69], ["Arthur Caíke", "CA", 1992, 67, 77], ["Jorge", "LE", 1996, 66, 86], ["Daniel Miller", "GOL", 1995, 60, 68], ["Fernando Fernandes", "ZAG", 1984.5, 57, 57]],
    "coritiba": [["Joel", "CA", 1993, 74, 78], ["Norberto", "LD", 1990, 73, 73], ["Tadeu", "GOL", 1992, 73, 78], ["Zé Eduardo", "CA", 1987, 73, 76], ["Chico Grando", "ZAG", 1987.5, 71, 71], ["Dudu", "MEI", 1987.5, 70, 70], ["Diogo Barbosa", "LE", 1992, 69, 81], ["Djair", "MC", 1991, 69, 70], ["Jajá", "MEI", 1984.5, 68, 68], ["Samuel Lima", "GOL", 1994, 68, 80], ["Élber", "PD", 1992, 67, 79], ["Maranhão", "MC", 1994, 66, 68], ["Paulo Otávio", "LD", 1992.5, 66, 68], ["Reginaldo Lopes", "LD", 1993, 64, 67], ["Dener Assunção", "LE", 1991, 63, 74], ["Bonfim", "ZAG", 1986.5, 61, 61], ["Douglas Oliveira", "CA", 1995, 61, 70], ["Rafael Martins", "GOL", 1994.5, 61, 64], ["William Menezes", "GOL", 1989, 60, 65], ["Calyson", "MEI", 1993.5, 59, 64], ["Denner", "VOL", 1992.5, 59, 60], ["Ícaro", "VOL", 1992.5, 57, 61], ["Diogo Sodré", "MC", 1991, 45, 65]],
    "bahia": [["Roniery", "LD", 1991.5, 72, 73], ["Gladiador", "CA", 1992, 71, 73], ["Pará", "LE", 1995, 70, 71], ["Emanuel Biancucchi", "MEI", 1988, 69, 71], ["Bruno Paulista", "VOL", 1995, 68, 80], ["Pittoni", "VOL", 1985, 68, 68], ["Wiliam Barbio", "PD", 1989.5, 65, 65], ["Branquinho", "MEI", 1983, 64, 64], ["Potita", "PE", 1990.5, 64, 64], ["Alessandro", "PE", 1982, 63, 63], ["Railan", "LD", 1987.5, 62, 62], ["Raul", "LD", 1986.5, 62, 62], ["Rômulo Silva", "MC", 1995, 62, 69], ["Adaílton Santos", "ZAG", 1983, 61, 61], ["Erick", "CA", 1983.5, 59, 59], ["Jeam", "CA", 1987.5, 59, 59], ["Zé Roberto", "CA", 1993, 59, 71], ["Douglas Pires", "GOL", 1988.5, 57, 57], ["JacÃ³", "PD", 1988.5, 57, 57], ["Ítalo", "MEI", 1992.5, 57, 58]],
    "sport": [["Neto Baiano", "PE", 1988.5, 72, 72], ["Joelinton", "CA", 1996, 71, 84], ["Aílton Correia", "MEI", 1984, 70, 70], ["Anderson Pedra", "VOL", 1983, 69, 69], ["Régis Salmazzo", "MC", 1992, 69, 75], ["Bileu", "VOL", 1989, 68, 68], ["Danilo Barcelos", "LE", 1991, 68, 72], ["Horácio", "VOL", 1992.5, 68, 71], ["Augusto Moreira", "MC", 1988.5, 67, 67], ["Léo Santos", "MEI", 1993.5, 66, 70], ["Naldinho", "MEI", 1993.5, 66, 70], ["Robert Flores", "MEI", 1986, 66, 66], ["Mike", "PD", 1993, 65, 68], ["Willian Oliveira", "VOL", 1993, 64, 69], ["Oswaldo", "ZAG", 1984.5, 63, 63], ["Zé Mário", "VOL", 1992, 63, 66], ["Henrique Mattos", "ZAG", 1990.5, 62, 62], ["Neto Moura", "VOL", 1996, 62, 73], ["Ronaldo Henrique", "VOL", 1994, 61, 68], ["Érico Júnior", "PD", 1985.5, 60, 60], ["Igor Fernandes", "LE", 1992, 59, 66], ["Everton Felipe", "MEI", 1997, 58, 69], ["James Dean", "PD", 1987.5, 58, 58]],
    "palmeiras": [["Jailson Santos", "GOL", 1981, 76, 76], ["Bruno César", "MEI", 1988, 71, 80], ["Bruno Oliveira", "MEI", 1993, 71, 73], ["Mouche", "PD", 1987, 71, 74], ["Tobio", "ZAG", 1989, 71, 74], ["Cristaldo", "VOL", 1989, 70, 74], ["Paulo Henrique", "LD", 1993, 70, 71], ["Mendieta", "MC", 1989, 69, 75], ["Victor Luis", "LE", 1993, 69, 79], ["Eguren", "VOL", 1981, 67, 67], ["João Pedro", "LD", 1996, 67, 80], ["Allione", "MEI", 1994, 66, 74], ["Thiago Martins", "ZAG", 1995, 66, 73], ["Bruninho", "VOL", 1992, 63, 65], ["Serginho", "MC", 1990, 62, 73], ["Washington", "VOL", 1989, 62, 65], ["Gabriel Jesus", "CA", 1997, 61, 90], ["Matheus Sales", "VOL", 1995, 61, 68], ["Miguel", "PE", 1988.5, 60, 60], ["Gabriel Dias", "MC", 1994, 59, 71], ["Chico", "PD", 1988.5, 58, 58], ["Nathan Cardoso", "ZAG", 1995, 58, 70], ["Deola", "GOL", 1986.5, 57, 57], ["Juninho", "VOL", 1984.5, 57, 60], ["Rodolfo Freitas", "CA", 1993, 57, 65], ["Vinicius Silvestre", "GOL", 1994, 56, 69]],
    "figueirense": [["Bruno Fornaroli", "PD", 1987, 74, 77], ["Alex Muralha", "GOL", 1989, 73, 76], ["Everton Santos", "CA", 1986, 72, 72], ["Giovanni Augusto", "CA", 1989, 70, 80], ["Marcão", "CA", 1985, 70, 70], ["Cereceda", "LE", 1984, 69, 69], ["Everaldo Stum", "CA", 1991, 69, 75], ["Marquinhos Silva", "ZAG", 1982, 69, 69], ["Dudu", "CA", 1990, 68, 73], ["França", "VOL", 1991, 68, 68], ["Neto", "GOL", 1992, 68, 71], ["Pablo Teixeira", "CA", 1992, 67, 78], ["Paulo Roberto", "VOL", 1987, 67, 70], ["Júnior Oliveira", "GOL", 1990, 66, 66], ["Léo Lisboa", "MEI", 1989.5, 66, 66], ["Jonatan Ponciano", "PD", 1992.5, 65, 67], ["Guilherme Lazaroni", "LE", 1992, 64, 67], ["Leandro Silva", "LD", 1988, 64, 72], ["Neneca", "GOL", 1980, 64, 64], ["Jean Carlos", "PE", 1984.5, 63, 63], ["Dener", "VOL", 1995, 61, 71], ["Nem", "VOL", 1985.5, 61, 61], ["Raul Michel", "ZAG", 1989, 60, 74], ["Ivan Souza", "LE", 1982, 59, 59], ["Jonathan", "PE", 1987.5, 59, 59], ["Bruno Alves", "ZAG", 1991, 58, 79], ["Nirley", "ZAG", 1984.5, 58, 58], ["Jefferson Nogueira", "VOL", 1994, 57, 68], ["Yago Felipe", "MC", 1995, 57, 76], ["William Cordeiro", "LE", 1993, 56, 66], ["Bruno Santos", "LD", 1995, 53, 64]],
    "goias": [["Esquerdinha", "LE", 1989, 74, 74], ["Pedro Henrique", "ZAG", 1992, 74, 74], ["Ramon Rodrigo", "MC", 1983, 72, 72], ["Lima", "LD", 1987.5, 69, 69], ["Felipe Saturnino", "LD", 1995, 66, 67], ["Welinton Junior", "PD", 1990.5, 66, 66], ["Léo Veloso", "LE", 1987, 65, 65], ["Valmir Lucas", "ZAG", 1989.5, 65, 66], ["Paulo", "MC", 1992.5, 64, 66], ["Alex Alves", "ZAG", 1992, 63, 69], ["Murilo Henrique", "MC", 1994, 63, 68], ["Túlio", "MEI", 1988.5, 61, 61], ["Clayton Sales", "LE", 1994.5, 60, 62], ["Assuério", "CA", 1990.5, 59, 59], ["Danilo", "CA", 1987.5, 58, 58], ["Liniker", "MEI", 1986.5, 58, 61], ["Paulo Henrique", "GOL", 1992.5, 58, 59], ["Rafael Tavares", "VOL", 1990, 54, 54]],
    "criciuma": [["Rodrigo Souza", "VOL", 1987, 75, 75], ["Eduardo Oliveira", "LD", 1986, 73, 74], ["Luiz", "GOL", 1983, 72, 72], ["Rafael Costa", "MC", 1988.5, 69, 69], ["Eli Sabiá", "ZAG", 1988, 68, 68], ["Thiago Humberto", "VOL", 1985, 68, 68], ["Giovanni Santos", "LE", 1989, 67, 75], ["Gualberto", "ZAG", 1990, 67, 67], ["Cleber Santana", "MC", 1981, 66, 66], ["Fernando Karanga", "PD", 1991, 65, 68], ["Galatto", "GOL", 1983, 65, 65], ["Róger Guedes", "PD", 1996, 65, 83], ["Gustavo Sousa", "CA", 1994, 64, 74], ["Barreto", "VOL", 1995, 63, 71], ["Rafael Pereira", "ZAG", 1984, 63, 63], ["Luis Felipe", "LD", 1991, 62, 67], ["Romulo", "LD", 1989.5, 62, 62], ["Higor Leite", "VOL", 1993, 61, 67], ["Joílson Cardoso", "ZAG", 1991, 61, 66], ["Ronaldo Mendes", "MEI", 1992, 61, 68], ["Bruno Lopes", "PE", 1989.5, 60, 60], ["Cristiano", "CA", 1983.5, 60, 60], ["Dodi", "VOL", 1996, 59, 73], ["Edson", "GOL", 1986.5, 59, 59], ["Rodrigo Silva", "PE", 1983, 59, 59], ["Vítor Michels", "MEI", 1988.5, 59, 59], ["Danilo Alves", "PD", 1991, 58, 69], ["Kalil", "CA", 1987.5, 58, 58], ["Maicon Silva", "LE", 1987.5, 58, 59], ["Maurinho", "PE", 1984.5, 58, 58], ["Wellington Bruno", "MC", 1990.5, 57, 57], ["Andrew", "PD", 1987.5, 56, 56], ["Gabriel", "VOL", 1988.5, 56, 56], ["Iago Maidana", "ZAG", 1996, 56, 72], ["Anderson Uchoa", "MEI", 1991, 54, 64], ["David Becker", "GOL", 1992.5, 47, 50]],
    "athletico-pr": [["Cléo", "CA", 1985, 73, 73], ["Natanael Batista", "LE", 1990, 73, 76], ["Renato Chaves", "ZAG", 1990, 73, 74], ["Bady", "MEI", 1989, 71, 71], ["Lucas Alves", "ZAG", 1992, 69, 70], ["Juninho", "VOL", 1987, 68, 71], ["Hugo Gumiero", "GOL", 1992.5, 67, 70], ["Lucas Macanhan", "GOL", 1992.5, 67, 70], ["Mosquito", "CA", 1996, 67, 74], ["Nathan", "MEI", 1996, 67, 86], ["Rafael Zuchi", "ZAG", 1992.5, 67, 70], ["Hernani", "MC", 1994, 66, 80], ["Lucas Olaza", "LE", 1994, 66, 78], ["Mirabaje", "MEI", 1989, 66, 67], ["Mário Sérgio", "LD", 1992, 66, 66], ["Gustavo Marmentini", "VOL", 1994, 65, 70], ["Jean Felipe", "LE", 1994, 65, 69], ["Jonathan", "LE", 1993.5, 65, 67], ["Paulinho Dias", "VOL", 1988, 65, 66], ["Harrison", "MC", 1993.5, 63, 67], ["Otávio Santos", "VOL", 1994, 63, 78], ["Bruno Mota", "MEI", 1995, 62, 68], ["Carlos Alberto", "MC", 1988, 62, 66], ["Ricardo Silva", "ZAG", 1992, 62, 68], ["Sidcley", "LE", 1993, 61, 78], ["Marco Damasceno", "CA", 1996, 60, 66], ["Matteus", "VOL", 1989, 58, 64], ["Pedro Paulo", "CA", 1994, 57, 68], ["Romulo Cabral", "CA", 1991, 49, 49], ["Jonatan Lucca", "MC", 1994, 44, 68], ["Willyan Sotto", "VOL", 1994, 36, 42]],
    "vitoria": [["Fernando Miguel", "GOL", 1985, 71, 71], ["José Welison", "VOL", 1995, 71, 72], ["Marcinho", "MEI", 1984, 71, 71], ["Gatito Fernández", "GOL", 1988, 69, 81], ["Jonathan Ferrari", "ZAG", 1987, 66, 66], ["Guillermo Beltrán", "CA", 1984, 65, 65], ["Léo Ceará", "CA", 1993.5, 65, 72], ["Marcelo Machado", "VOL", 1985.5, 65, 68], ["Neto Coruja", "VOL", 1985.5, 64, 64], ["Josué Oliveira", "ZAG", 1992.5, 63, 65], ["William Henrique", "PD", 1992, 63, 74], ["Luís Aguiar", "MEI", 1985.5, 62, 62], ["Ednei", "ZAG", 1987.5, 61, 61], ["Danilo Tarracha", "LD", 1986.5, 60, 60], ["Alan Pinheiro", "PE", 1992, 59, 73], ["Douglas Sousa", "GOL", 1987, 59, 59], ["Josa", "VOL", 1987.5, 59, 60], ["Léo Costa", "VOL", 1986, 58, 58], ["Mauri", "MEI", 1987.5, 58, 58], ["Dão", "ZAG", 1984, 57, 57], ["Matheus Salustiano", "ZAG", 1993, 57, 57], ["Vinicius Matos", "ZAG", 1994.5, 57, 61], ["Nickson", "MC", 1985.5, 56, 59]],
    "chapecoense": [["Danilo Padilha", "GOL", 1985, 75, 76], ["Camilo Farias", "VOL", 1986, 73, 76], ["Rodrigo Biro", "LD", 1984.5, 73, 73], ["Tiago Luis", "CA", 1989, 73, 73], ["Wanderson", "VOL", 1985.5, 73, 73], ["Rafael Lima", "ZAG", 1986, 71, 71], ["Jaílton", "ZAG", 1984.5, 70, 70], ["Ricardo Conceição", "VOL", 1984, 70, 70], ["Abuda", "VOL", 1989, 69, 69], ["Bruno Rangel", "CA", 1981, 69, 69], ["Douglas Grolli", "ZAG", 1989, 69, 70], ["Fabiano Leissmann", "LD", 1991, 69, 72], ["Enrique Meza", "ZAG", 1985, 67, 67], ["Neuton", "ZAG", 1990, 67, 71], ["Dedé", "VOL", 1987, 66, 66], ["Zezinho", "MEI", 1992, 66, 69], ["Fabinho Alves", "CA", 1986, 65, 65], ["Nenén", "VOL", 1982, 65, 65], ["André Paulino", "ZAG", 1989.5, 62, 62], ["Mailson", "PD", 1986.5, 62, 62], ["Wescley Gomes", "MC", 1991, 62, 73], ["Júnior Timbó", "VOL", 1990, 61, 61], ["Rychely", "CA", 1987, 60, 60], ["Everton Silva", "LD", 1988, 59, 67], ["Hyoran", "MEI", 1993, 56, 81], ["Tiago Saletti", "ZAG", 1987.5, 56, 56], ["Yuri Souza", "CA", 1994, 56, 64], ["Rodrigo Gral", "PD", 1977, 55, 55], ["Fagner Alemão", "LE", 1993.5, 54, 74], ["Nivaldo", "GOL", 1974, 54, 54], ["Igor", "ZAG", 1993.5, 53, 54]]
  },
  2015: {
    "fluminense": [["Vina", "MEI", 1991, 78, 82], ["Bryan Olivera", "VOL", 1994, 76, 78], ["Jonathan", "LD", 1986, 74, 74], ["Matheus Pato", "CA", 1995, 74, 79], ["Matheus Phillipe", "GOL", 1995.5, 73, 78], ["Douglas Gomes", "VOL", 1997, 68, 74], ["Lucas Gomes", "CA", 1990, 68, 71], ["Ayrton Lucas", "LE", 1997, 65, 80], ["Victor Oliveira", "ZAG", 1994, 64, 68], ["Artur Vieira", "ZAG", 1990, 62, 69], ["Luiz Fernando", "VOL", 1995.5, 58, 61], ["Nogueira", "ZAG", 1995.5, 58, 64]],
    "atletico-mg": [["Lucas Pratto", "CA", 1988, 86, 86], ["Cárdenas", "VOL", 1989, 67, 69], ["Jesiel", "ZAG", 1993.5, 61, 63], ["Danilo Pires", "VOL", 1992, 58, 65]],
    "gremio": [["Cristian Rodríguez", "MC", 1985, 82, 82], ["Denilson Souza", "ZAG", 1993.5, 75, 78], ["Vitor", "GOL", 1993.5, 74, 77], ["Bobô", "CA", 1985, 73, 73], ["Raul Cardoso", "LE", 1993.5, 72, 73], ["Wesley Campos", "LE", 1995, 72, 77], ["Tontini", "VOL", 1995, 71, 76], ["Braian Rodríguez", "CA", 1986, 70, 70], ["Pedro Rocha", "CA", 1994, 70, 77], ["Kaio Mendes", "VOL", 1995, 66, 69], ["Araújo", "VOL", 1995.5, 63, 69], ["Arthur Melo", "VOL", 1996, 63, 87], ["Lincoln Santos", "MEI", 1998, 63, 77], ["William Schuster", "VOL", 1987, 63, 63], ["Moisés Wolschick", "VOL", 1995.5, 62, 62], ["Victor Rangel", "CA", 1990, 62, 68], ["Bruno Grassi", "GOL", 1987, 60, 63], ["Lucas Ramon", "LD", 1994, 60, 73], ["Batista", "CA", 1993.5, 59, 63], ["Léo Tilica", "CA", 1994.5, 57, 59]],
    "sao-paulo": [["Centurión", "MEI", 1993, 74, 74], ["Breno", "ZAG", 1989, 72, 86], ["Murilo", "CA", 1995.5, 71, 74], ["Wilder", "MEI", 1991, 71, 71], ["Lyanco", "ZAG", 1997, 67, 77], ["Matheus Reis", "LE", 1995, 67, 80], ["Jonathan Cafu", "VOL", 1991, 66, 77], ["Léo Vieira", "GOL", 1990, 63, 64], ["João Paulo", "CA", 1994.5, 58, 69]],
    "corinthians": [["Rodrigo Sam", "ZAG", 1983, 79, 79], ["Zé Rafael", "MEI", 1993, 76, 87], ["Cristian Baroni", "VOL", 1983, 74, 74], ["Gustavo Viera", "VOL", 1995, 73, 77], ["Mendoza", "PE", 1992, 73, 79], ["Marciel", "VOL", 1995, 72, 72], ["Matheus Cassini", "MEI", 1995.5, 72, 78], ["Isaac", "CA", 1995.5, 71, 76], ["Yago Silva", "ZAG", 1992, 70, 70], ["Lincom", "CA", 1984, 64, 64], ["Claudinho", "CA", 1997, 60, 81], ["Caíque França", "GOL", 1995, 58, 71], ["Matheus Pereira", "MC", 1998, 55, 71], ["Matheus Vargas", "MC", 1996, 52, 70]],
    "vasco": [["Nenê", "PE", 1981, 80, 80], ["Martín Silva", "GOL", 1983, 76, 76], ["Christiano", "LD", 1988.5, 74, 74], ["João Carlos", "ZAG", 1982, 74, 74], ["Jéferson", "VOL", 1984, 74, 74], ["Rafael Copetti", "GOL", 1991, 73, 73], ["Madson", "LD", 1992, 72, 77], ["Victor Bolt", "VOL", 1987, 72, 72], ["Julio Dos Santos", "VOL", 1983, 71, 71], ["Jomar Herculano", "ZAG", 1990.5, 70, 70], ["Marquinhos Sul", "CA", 1994, 70, 71], ["Riascos", "CA", 1986, 70, 70], ["Lorran Quintanilha", "LE", 1996, 68, 75], ["Matheus Índio", "MEI", 1996, 68, 74], ["Seymour", "VOL", 1987, 68, 68], ["Anderson Salles", "ZAG", 1988, 67, 67], ["Jackson Caucaia", "VOL", 1987, 67, 67], ["Lucas Siqueira", "VOL", 1988, 66, 66], ["Bruno Teles", "LE", 1986, 65, 65], ["Guilherme Costa", "MEI", 1994.5, 65, 65], ["Rafael Silva", "CA", 1990, 65, 68], ["Rafael Vaz", "ZAG", 1988, 64, 67], ["Jean Patrick", "LE", 1992, 63, 72], ["Bruno Gallo", "VOL", 1988, 61, 61], ["Jordi", "GOL", 1993, 59, 69], ["Aislan", "ZAG", 1988, 58, 58], ["Charles Marcelo", "GOL", 1994, 58, 69], ["Mateus Vital", "MEI", 1998, 58, 76], ["Renato Kayzer", "CA", 1996, 58, 76], ["Bruno Ferreira", "LE", 1994, 57, 65], ["Gabriel Félix", "GOL", 1994.5, 57, 58], ["Romarinho", "PD", 1993, 55, 72], ["Jonatas Paulista", "MC", 1994, 39, 42]],
    "santos": [["Ricardo Oliveira", "CA", 1980, 82, 82], ["Rafael Longuine", "CA", 1990, 71, 71], ["Lucas Veríssimo", "ZAG", 1995, 68, 80], ["Vitor Bueno", "MEI", 1994, 66, 82], ["Ledesma", "MEI", 1982, 65, 65], ["Marquinhos Ignácio", "MEI", 1989, 65, 67], ["Nilson", "CA", 1991, 64, 73], ["Diogo Vitor", "LE", 1994.5, 63, 65], ["Fernando Medeiros", "MEI", 1996, 58, 68], ["Wesley Pionteck", "PE", 1996, 53, 66]],
    "cruzeiro": [["Arrascaeta", "MEI", 1994, 79, 88], ["Ariel Cabral", "VOL", 1987, 73, 73], ["Marinho", "PD", 1990, 70, 84], ["Allano", "PE", 1995, 68, 72], ["Uillian Correia", "VOL", 1989, 63, 72], ["Bruno Viana", "ZAG", 1995, 62, 74]],
    "internacional": [["Vitinho", "PE", 1993, 78, 82], ["Anderson", "VOL", 1988, 77, 80], ["Lisandro López", "CA", 1983, 75, 75], ["Matheus Oliveira", "LE", 1993.5, 74, 75], ["Eduardo Bauermann", "ZAG", 1996, 70, 75], ["Eriks", "ZAG", 1995.5, 70, 72], ["Silas", "MC", 1996, 70, 73], ["Nicolás Freitas", "VOL", 1987, 69, 69], ["Artur Souza", "LE", 1989.5, 66, 68], ["Geferson", "LE", 1994, 64, 73], ["Alisson Farias", "MC", 1996, 63, 68], ["Andrigo", "MC", 1995, 61, 69], ["Jacsson", "GOL", 1993.5, 59, 60], ["Lucas Marques", "VOL", 1995.5, 59, 64], ["Bruno Baio", "CA", 1995, 58, 67]],
    "flamengo": [["Ederson Honorato", "MEI", 1986, 77, 77], ["Armero", "LE", 1986, 73, 73], ["Jonas Sousa", "VOL", 1991, 73, 77], ["Kayke", "CA", 1988, 72, 72], ["Trindade", "VOL", 1993.5, 71, 73], ["Thiago", "GOL", 1993.5, 67, 69], ["Arthur Maia", "MEI", 1992, 64, 75], ["Douglas Baggio", "PE", 1995, 62, 69], ["Matheus Savio", "MEI", 1993.5, 61, 73], ["Jajá", "VOL", 1995, 58, 69], ["Ronaldo Guerrero", "VOL", 1996, 57, 72], ["Rafael Dumas", "ZAG", 1995, 56, 56], ["Thiago Santos", "PE", 1993.5, 56, 59], ["Thallyson Dias", "LD", 1991, 54, 67]],
    "coritiba": [["Walisson Maia", "ZAG", 1989.5, 69, 69], ["Juninho", "ZAG", 1995, 68, 80], ["Thiago Galhardo", "CA", 1989, 68, 85], ["Evandro", "CA", 1997, 67, 69], ["Rodrigo Ramos", "LD", 1995, 66, 67], ["Lúcio Flávio", "MEI", 1979, 65, 65], ["Mateus Oliveira", "PE", 1995, 65, 67], ["Ruy", "MEI", 1989, 64, 71], ["Henrique Gelain", "LE", 1995, 59, 67], ["Guilherme Parede", "CA", 1993.5, 55, 67], ["Thiago Lopes", "MEI", 1994.5, 55, 64]],
    "ponte-preta": [["Rodinei", "LD", 1992, 83, 83], ["Pablo Nascimento", "ZAG", 1991, 76, 80], ["Diego Oliveira", "CA", 1990, 74, 74], ["Elton", "VOL", 1989.5, 73, 73], ["Clayson", "PE", 1995, 69, 77], ["Alexandro", "CA", 1989.5, 68, 68], ["Cristian Martins", "MC", 1979, 68, 68], ["Malcoon", "LE", 1993.5, 68, 71], ["Bernardo Silva", "LE", 1995, 66, 80], ["Paulinho Oliveira", "MC", 1994.5, 66, 71], ["Ravanelli", "MEI", 1994.5, 66, 70], ["João Paulo Almeida", "LE", 1991.5, 65, 65], ["Leandrinho", "PE", 1998, 64, 71], ["Jefferson Recife", "LE", 1994.5, 63, 64], ["Giovanny", "PE", 1991, 61, 68], ["Jonathan Francisco", "LD", 1992, 60, 67], ["Keno", "PE", 1989, 60, 85], ["Marcos Serrato", "VOL", 1993.5, 60, 61], ["Jeferson Carvalho", "LE", 1994.5, 58, 68], ["João Carlos", "GOL", 1988, 58, 61], ["Vitor Xavier", "PE", 1993.5, 58, 59], ["Matheus Inácio", "GOL", 1992, 57, 61], ["Ivan Silva", "GOL", 1997, 56, 69]],
    "sport": [["Danilo Fernandes", "GOL", 1988, 80, 80], ["Samuel Xavier", "LD", 1990, 72, 75], ["Alison Vicente", "CA", 1995.5, 63, 63], ["Fábio Matos", "VOL", 1995.5, 63, 68], ["Luiz Carlos", "GOL", 1995.5, 63, 68], ["Sinho", "LE", 1995.5, 63, 65], ["Wallace Silva", "PD", 1995.5, 63, 69], ["Adryelson", "ZAG", 1998, 58, 78], ["Matheus Galdezani", "VOL", 1992, 57, 75], ["Evandro Oliveira", "LD", 1995.5, 49, 57]],
    "palmeiras": [["Vitor Hugo", "ZAG", 1991, 82, 82], ["Lucas Barrios", "CA", 1984, 75, 75], ["Ryder Matos", "PD", 1993, 74, 80], ["Thiago Santos", "VOL", 1989, 74, 77], ["Cleiton Xavier", "MEI", 1983, 73, 73], ["Kelvin Mateus", "PD", 1993, 73, 80], ["Andrei Girotto", "MC", 1984.5, 69, 69], ["Cícero Santana", "VOL", 1993.5, 69, 70], ["Augusto Silva", "ZAG", 1993.5, 68, 69], ["Daniel Carvalho", "VOL", 1996, 66, 71], ["Kauê", "PD", 1995.5, 66, 70], ["Jobson Santos", "VOL", 1995, 61, 69], ["Lucas Taylor", "LE", 1995, 58, 68]],
    "figueirense": [["Fabinho", "VOL", 1986, 71, 74], ["Rafael Bastos", "MC", 1985, 69, 72], ["Thiago Santana", "CA", 1993, 67, 71], ["Hyago", "VOL", 1993.5, 64, 66], ["Celsinho", "MEI", 1988, 60, 60], ["Saimon", "ZAG", 1991, 60, 66], ["Carlos Henrique", "CA", 1995, 59, 66], ["Marcelinho", "CA", 1994, 58, 64], ["Henrique Trevisan", "ZAG", 1993.5, 57, 57], ["Matheuzinho", "MEI", 1997, 55, 77], ["Bruno Dybal", "MEI", 1994, 54, 74]],
    "goias": [["Bruno Henrique", "CA", 1990, 79, 88], ["Patrick Nascimento", "MC", 1992, 78, 87], ["Júnior Lopes", "ZAG", 1987, 70, 70], ["Rafael Forster", "ZAG", 1990, 68, 71], ["Gimenez", "LD", 1995, 66, 72], ["Bocão", "LD", 1992, 65, 65], ["Carlos Eduardo", "PD", 1996, 65, 73], ["Everton Pereira", "LE", 1995, 65, 68], ["David Duarte", "ZAG", 1995, 64, 77], ["Ruan", "PD", 1984.5, 64, 64], ["Arthur Rodrigues", "MEI", 1994, 59, 68], ["Juba", "CA", 1994.5, 59, 62], ["Péricles", "VOL", 1993.5, 59, 60], ["Robert", "PD", 1993.5, 57, 58], ["William Kozlowski", "MEI", 1983, 56, 56], ["Jarlan", "PE", 1993.5, 54, 57], ["Matheus Alves", "GOL", 1994.5, 49, 53]],
    "athletico-pr": [["Bruno Pereirinha", "LD", 1988, 72, 75], ["Romeo Fernandes", "PE", 1992, 71, 74], ["Vilches", "ZAG", 1983, 71, 71], ["Roberto Araújo", "LE", 1990, 68, 68], ["Lula", "ZAG", 1992, 67, 68], ["Barrientos", "VOL", 1991, 66, 68], ["Breno Oliveira", "LE", 1993.5, 66, 69], ["Ytalo", "CA", 1988, 66, 69], ["Alexandre Cajuru", "GOL", 1993.5, 65, 68], ["Daniel Hernández", "MEI", 1990, 65, 68], ["Crysan", "PE", 1996, 64, 71], ["Caíque Santos", "PD", 1994, 63, 65], ["Rafinha", "CA", 1992, 63, 68], ["Matheus Ribeiro", "LD", 1993, 61, 68], ["André Luís", "CA", 1997, 59, 70], ["João Pedro", "MEI", 1995.5, 55, 58], ["Bruno Rodrigues", "PE", 1997, 54, 73], ["Zé Ivaldo", "ZAG", 1997, 54, 73], ["Guilherme Batata", "MEI", 1992, 40, 40]],
    "joinville": [["Anselmo", "VOL", 1989, 73, 75], ["Marcelinho Paraíba", "MEI", 1975, 71, 71], ["Edigar Junio", "CA", 1991, 69, 78], ["Guti", "ZAG", 1985.5, 69, 69], ["Douglas Silva", "ZAG", 1984, 68, 68], ["Oliveira", "GOL", 1988.5, 68, 68], ["Rafael Costa", "CA", 1987, 67, 67], ["Willian Popp", "CA", 1989.5, 66, 66], ["Arnaldo", "LE", 1992, 65, 77], ["Diego", "LE", 1987.5, 65, 65], ["Luiz Gustavo", "ZAG", 1985.5, 64, 64], ["Wellington Saci", "LE", 1985, 64, 64], ["Edson Ratinho", "LE", 1988.5, 63, 63], ["Lucas Crispim", "MEI", 1994, 63, 72], ["Marcelo Costa", "MEI", 1980, 63, 63], ["Naldo", "VOL", 1990.5, 63, 70], ["Kadu", "VOL", 1987.5, 62, 62], ["Trípodi", "CA", 1987, 61, 61], ["Danrlei", "ZAG", 1993.5, 60, 63], ["Fernando Viana", "CA", 1992, 60, 69], ["Heracles", "LE", 1985.5, 60, 60], ["Alef", "ZAG", 1990.5, 59, 59], ["Niltinho", "PD", 1993, 58, 68], ["Yuri", "VOL", 1994.5, 56, 60], ["Mateus Silva", "CA", 1995.5, 55, 61], ["Luiz Meneses", "MC", 1996, 54, 54]],
    "avai": [["Léo Gamalho", "CA", 1986, 74, 74], ["Sander Henrique", "LE", 1990, 71, 71], ["Néstor Camacho", "MEI", 1987, 69, 69], ["Renan Pereira", "VOL", 1997, 69, 74], ["Tinga", "VOL", 1986.5, 68, 68], ["Anderson Lopes", "CA", 1993, 67, 74], ["Cássio Alessandro", "ZAG", 1986, 65, 65], ["Rômulo Santos", "PE", 1995, 65, 68], ["Eduardo Neto", "VOL", 1988, 64, 64], ["Revson", "MEI", 1987, 64, 64], ["Vagner", "GOL", 1989, 64, 68], ["Renato Silva", "MEI", 1993.5, 62, 65], ["Antônio Carlos", "ZAG", 1993, 61, 72], ["Kevin Silva", "LD", 1993.5, 61, 68], ["Toshi", "VOL", 1994.5, 61, 63], ["Lucas Lovat", "LE", 1997, 60, 60], ["Diego Menezes", "GOL", 1982, 59, 59], ["Rudnei", "VOL", 1984, 59, 59], ["Conrado", "CA", 1993.5, 58, 61], ["Marrone", "LD", 1988.5, 58, 58], ["Tauã", "PD", 1995.5, 58, 63], ["Vitor Prada", "GOL", 1995.5, 58, 62], ["Jéci", "ZAG", 1980, 56, 56], ["Iury Castilho", "CA", 1995, 53, 72]],
    "chapecoense": [["Apodi", "LD", 1986, 77, 77], ["Túlio de Melo", "CA", 1985, 70, 70], ["Thiego", "ZAG", 1986, 68, 71], ["Wagner Silva", "VOL", 1991, 66, 66], ["Caramelo", "LD", 1994, 63, 72], ["Tiago Costa", "LE", 1987, 60, 63], ["Flavinho", "MEI", 1983, 56, 56], ["Caixinha", "LD", 1993.5, 54, 55], ["Jailson Marques", "VOL", 1995, 54, 77], ["João Paulo", "GOL", 1981, 54, 54], ["Felipe Zang", "ZAG", 1994, 52, 64]]
  },
  2016: {
    "fluminense": [["Wellington Silva", "PD", 1993, 76, 86], ["Richarlison", "CA", 1997, 75, 89], ["Marquinho", "MC", 1986, 74, 74], ["Claudio Aquino", "VOL", 1991, 67, 70], ["Marlon Freitas", "VOL", 1995, 64, 83], ["Pedro", "PE", 1997, 63, 86], ["Danielzinho", "MEI", 1996, 59, 73], ["Mateus Norton", "VOL", 1996.5, 58, 61]],
    "atletico-mg": [["Cazares", "MEI", 1992, 82, 82], ["Otero", "MEI", 1992, 81, 83], ["Clayton Silveira", "CA", 1995, 76, 76], ["Daniel Santos", "MEI", 1994.5, 76, 79], ["Luis Guilherme", "CA", 1995.5, 75, 80], ["Filipinho", "CA", 1996.5, 72, 77], ["Pablo Diogo", "CA", 1992, 70, 73], ["Ronaldo Conceição", "ZAG", 1987, 68, 68], ["João Figueiredo", "CA", 1996, 65, 81], ["Leonan", "VOL", 1995.5, 65, 65], ["Thalis", "MEI", 1996.5, 62, 62], ["Yago Santos", "VOL", 1994.5, 61, 61], ["Capixaba", "PD", 1996.5, 60, 70], ["Ralph", "VOL", 1996.5, 57, 58], ["Cleiton Schwengber", "GOL", 1997, 56, 79], ["Nathan Silva", "ZAG", 1997, 56, 80]],
    "gremio": [["Douglas Friedrich", "GOL", 1988, 75, 78], ["Jeferson Negueba", "MC", 1994.5, 75, 76], ["Miller Bolaños", "MEI", 1990, 73, 81], ["Kannemann", "ZAG", 1991, 71, 83], ["Dida", "GOL", 1997, 70, 77], ["Lucas Rex", "ZAG", 1996.5, 70, 75], ["Iago", "LE", 1996.5, 66, 71], ["Ty Sandows", "PD", 1995, 64, 68], ["Guilherme Santos", "PE", 1995, 62, 74], ["Lima", "MEI", 1996, 61, 81], ["Matheus Nogueira", "GOL", 1997, 52, 64]],
    "sao-paulo": [["Cueva", "MEI", 1991, 81, 84], ["Andres Chavez", "CA", 1991, 80, 80], ["Maicon Roque", "ZAG", 1988, 78, 78], ["Calleri", "CA", 1993, 75, 82], ["Lucas Fernandes", "MEI", 1997, 74, 74], ["Lugano", "ZAG", 1980, 74, 74], ["Buffarini", "LD", 1988, 73, 73], ["David Neres", "CA", 1997, 73, 84], ["Luiz Araújo", "MEI", 1996, 70, 81], ["Jean Carlos", "MEI", 1992, 66, 68], ["Robson Fernandes", "CA", 1991, 66, 78], ["Araruna", "VOL", 1996.5, 63, 66], ["Artur", "VOL", 1996, 63, 71], ["Lucas Kal", "MC", 1996, 61, 69], ["Pedro Henrique", "CA", 1994, 59, 64], ["Banguelê", "VOL", 1996.5, 57, 58], ["Caíque Maria", "PD", 1996.5, 57, 60]],
    "corinthians": [["Balbuena", "ZAG", 1991, 75, 83], ["Camacho", "MC", 1990, 73, 73], ["Bruno Paulo", "CA", 1996.5, 72, 78], ["Léo Principe", "LE", 1995.5, 68, 68], ["Jean Carlos", "VOL", 1994, 65, 74], ["Léo Jabá", "PD", 1998, 63, 66], ["Carlinhos", "CA", 1997, 61, 67], ["Léo Santos", "ZAG", 1998, 60, 72], ["Rodrigo Figueiredo", "MEI", 1996.5, 60, 61], ["Mantuan", "VOL", 1997, 57, 66], ["Warian Santos", "MEI", 1996, 35, 42]],
    "botafogo": [["Rodrigo Lindoso", "VOL", 1989, 78, 80], ["Emerson Santos", "ZAG", 1995, 76, 76], ["Lizio", "MC", 1989, 76, 79], ["Geovane Maranhão", "PD", 1989, 75, 75], ["Sidão", "GOL", 1982, 75, 75], ["Fernandes Reis", "VOL", 1995, 74, 74], ["Alemão", "LD", 1996.5, 72, 72], ["Joel Carli", "ZAG", 1986, 71, 73], ["Victor Lindenberg", "LD", 1995.5, 70, 73], ["Marcinho", "LD", 1996, 68, 73], ["Rodrigo Pimpão", "PE", 1987, 68, 71], ["Canales", "CA", 1982, 67, 67], ["Matheus Cabral", "GOL", 1996.5, 67, 70], ["Ribamar", "CA", 1997, 67, 71], ["Matheus Fernandes", "VOL", 1998, 66, 79], ["Gervasio Núñez", "MEI", 1988, 65, 65], ["Gustavo Bochecha", "VOL", 1996, 65, 69], ["Salgueiro", "PD", 1983, 65, 65], ["Diego Ferreira", "LD", 1994.5, 64, 64], ["Renan Fonseca", "ZAG", 1990, 63, 67], ["Dierson", "VOL", 1994.5, 62, 64], ["Luis Henrique", "CA", 1998, 62, 71], ["Pachu", "CA", 1994.5, 61, 62], ["Marquinho", "VOL", 1994.5, 60, 62], ["Marcelo Benevenuto", "ZAG", 1996, 59, 76], ["Yuri Silva", "LE", 1996, 53, 67]],
    "santos": [["Copete", "PE", 1988, 82, 82], ["Luiz Felipe", "ZAG", 1993, 77, 77], ["Jean Mota", "LE", 1993, 75, 76], ["Rodrigão", "CA", 1993, 75, 75], ["Gregore", "VOL", 1994, 74, 77], ["Diego Gomes", "VOL", 1995.5, 73, 74], ["Igor Vinícius", "LD", 1997, 70, 75], ["Fabián Noguera", "ZAG", 1993, 69, 70], ["Vecchio", "MC", 1988, 68, 68], ["Yuri Lima", "VOL", 1988.5, 66, 66], ["Matheus Nolasco", "PE", 1994.5, 65, 68], ["Maxi Rolón", "CA", 1995, 62, 72], ["Walterson", "CA", 1996.5, 62, 62], ["Arthur Gomes", "PE", 1998, 59, 71], ["Matheus Oliveira", "MEI", 1996.5, 58, 59], ["Bruno Leonardo", "ZAG", 1996, 56, 63], ["John", "GOL", 1996, 56, 81], ["Rafael Oller", "VOL", 1995, 52, 55]],
    "cruzeiro": [["Ábila", "CA", 1992.5, 74, 75], ["Lucão", "GOL", 1994.5, 73, 76], ["Victor Luiz", "LD", 1995.5, 71, 72], ["Edimar", "LE", 1986, 69, 70], ["Fabrício Bruno", "ZAG", 1996, 69, 84], ["Sánchez Miño", "LE", 1990, 69, 77], ["Rodrigues Oliveira", "ZAG", 1997, 67, 70], ["Raniel", "CA", 1996, 66, 72], ["Federico Gino", "MEI", 1993, 65, 69], ["Lucas Romero", "VOL", 1994, 65, 78], ["Bruno Nazário", "MEI", 1995, 64, 77], ["Lucas França", "GOL", 1995.5, 64, 64], ["Alex Apolinario", "MEI", 1996, 62, 69]],
    "internacional": [["Rak", "ZAG", 1993, 76, 76], ["Seijas", "MEI", 1986, 76, 76], ["Nico López", "PD", 1993, 71, 81], ["Paulo Cezar", "LE", 1989, 69, 72], ["Ariel", "CA", 1987, 66, 66], ["Brenner Oliveira", "PD", 1994, 64, 73], ["Charles Matos", "VOL", 1996, 63, 72], ["Diego Gonçalves", "PE", 1994, 59, 72], ["Raphinha", "LE", 1995.5, 57, 62], ["Keiller", "GOL", 1996, 56, 66], ["Daniel Brito", "GOL", 1995.5, 55, 75]],
    "flamengo": [["Diego", "MC", 1985, 84, 84], ["Cuéllar", "VOL", 1992, 77, 81], ["Mancuello", "VOL", 1989, 76, 76], ["Felipe Vizeu", "CA", 1997, 75, 77], ["Léo Duarte", "ZAG", 1996, 73, 83], ["Donatti", "ZAG", 1986, 72, 72], ["Lucas Paquetá", "MEI", 1997, 68, 90], ["Arthur Henrique", "LE", 1994, 62, 68], ["Thiago Ennes", "LD", 1996, 53, 60]],
    "coritiba": [["Dodô", "LD", 1998, 75, 80], ["Kazim", "CA", 1986, 75, 75], ["Raphael Veiga", "MEI", 1995, 74, 86], ["César González", "MC", 1982, 69, 69], ["César Benítez", "LD", 1990, 67, 68], ["Iago Dias", "PD", 1986.5, 67, 67], ["Kady", "MEI", 1996, 67, 73], ["Rafael Fachin", "GOL", 1994.5, 67, 69], ["Felipe Amorim", "MEI", 1991, 65, 68], ["Geovane Souza", "ZAG", 1996.5, 65, 72], ["Gustavo Mosquito", "PD", 1997, 65, 74], ["Jorge Ortega", "CA", 1991, 65, 67], ["Nery Bareiro", "ZAG", 1988, 65, 65], ["Vitor Carvalho", "VOL", 1995.5, 62, 62], ["Fábio Braga", "VOL", 1992, 61, 65], ["Romercio", "ZAG", 1995.5, 61, 61], ["Yan Sasse", "MC", 1994.5, 61, 63], ["Julio Rusch", "MC", 1994.5, 57, 57], ["Thalisson Kelven", "ZAG", 1998, 54, 64]],
    "ponte-preta": [["César", "GOL", 1992, 69, 72], ["Maycon Andrade", "MC", 1997, 68, 80], ["Matheus Jesus", "MEI", 1997, 66, 73], ["Marquinhos", "MC", 1997, 63, 65], ["Emerson Royal", "LD", 1999, 58, 84], ["Léo Cereja", "VOL", 1995.5, 58, 61]],
    "sport": [["Rodney Wallace", "LE", 1988, 74, 74], ["Mark González", "MEI", 1984, 72, 72], ["Maicon Silva", "LD", 1993, 67, 68], ["Lenis", "PD", 1992, 65, 68], ["Luis Ruiz", "CA", 1987.5, 64, 64], ["Oswaldo Henríquez", "ZAG", 1989, 64, 67], ["Lucas Ferreira", "GOL", 1996.5, 63, 66], ["Índio", "PE", 1995.5, 59, 60], ["Clayton", "MEI", 1996.5, 58, 61], ["Fabrício Costa", "MEI", 1994.5, 57, 58], ["Juninho Piauiense", "PE", 1995.5, 57, 59], ["Thallyson Seabra", "VOL", 1996.5, 55, 57], ["Pablo Pardal", "MEI", 1999, 54, 54]],
    "palmeiras": [["Yerry Mina", "ZAG", 1994, 79, 83], ["Tchê Tchê", "MC", 1992, 74, 76], ["Vitinho", "PE", 1998, 64, 77], ["Artur Guimarães", "PD", 1998, 61, 83], ["Matheus Iacovelli", "CA", 1998, 61, 61]],
    "figueirense": [["Ermel", "PE", 1988.5, 71, 71], ["Thiago Rodrigues", "GOL", 1988, 67, 70], ["Jaime", "ZAG", 1992.5, 66, 66], ["Elvis", "MEI", 1990, 64, 68], ["Maurides", "CA", 1994, 60, 71], ["Michael Ortega", "VOL", 1991, 60, 69], ["Guilherme Queiroz", "PE", 1990, 59, 65], ["Marcus Índio", "CA", 1994.5, 59, 60], ["Vico", "PE", 1995.5, 59, 62], ["Alisson Machado", "GOL", 1995, 58, 66], ["Marlon", "LD", 1994.5, 58, 61], ["Matheus Henrique", "PD", 1994.5, 58, 59], ["Guilherme Morassi", "LE", 1995.5, 57, 62], ["Dudu", "LD", 1997, 55, 72]],
    "athletico-pr": [["Lucas Fernandes", "PE", 1988.5, 71, 71], ["Lucho González", "MC", 1981, 69, 69], ["Marcão", "ZAG", 1996, 68, 80], ["Luciano Cabral", "MEI", 1995, 65, 76], ["Matheus Rossetto", "MC", 1996, 65, 70], ["Warleson", "GOL", 1996, 65, 72], ["Renan Lodi", "LE", 1998, 64, 86], ["Cascardo", "LE", 1997, 62, 68], ["Nicolas Vechiatto", "LE", 1997, 59, 68], ["Juninho", "CA", 1996, 58, 71], ["Yago Silva", "CA", 1996.5, 56, 59], ["Victor Feitosa", "MEI", 1995, 44, 48]],
    "vitoria": [["Leandro Domingues", "MEI", 1983, 68, 68], ["Ramon Menezes", "ZAG", 1995, 67, 68], ["Rodrigo Ramallo", "PE", 1990, 67, 82], ["Kanu", "ZAG", 1988.5, 66, 66], ["Caíque Purificação", "GOL", 1997, 65, 70], ["Ronaldo Oliveira", "GOL", 1996, 64, 80], ["Flávio Medeiros", "VOL", 1996, 63, 69], ["Alípio", "MC", 1992, 62, 70], ["Gabriel", "VOL", 1994.5, 62, 65], ["Wallace Barato", "GOL", 1996.5, 62, 68], ["David Corrêa", "PE", 1995, 61, 74], ["Rafaelson", "CA", 1997, 61, 82], ["Bruno Bispo", "ZAG", 1994.5, 60, 63], ["Yan", "MEI", 1995.5, 59, 62]],
    "america-mg": [["Osman", "PE", 1992, 70, 70], ["Sueliton Nogueira", "ZAG", 1991, 67, 67], ["João Ricardo", "GOL", 1988, 66, 69], ["Adalberto", "ZAG", 1986.5, 65, 65], ["Alan Mineiro", "MC", 1987, 65, 65], ["Éder Lima", "LD", 1992.5, 65, 65], ["Bruno Sávio", "CA", 1994, 63, 68], ["Tony", "MC", 1986, 63, 63], ["Christian Sávio", "VOL", 1994.5, 62, 74], ["Guilherme Xavier", "MC", 1994.5, 62, 63], ["Michel Araújo", "LE", 1995.5, 62, 67], ["Fernando Leal", "GOL", 1981, 61, 61], ["Hélder", "LD", 1989.5, 60, 60], ["Matheusinho", "MEI", 1998, 60, 69], ["Danilo Dias", "PE", 1988.5, 59, 59], ["Diego", "LE", 1995.5, 59, 63], ["Cardoso", "ZAG", 1996.5, 58, 64], ["Diego Lopes", "MC", 1995.5, 58, 62], ["Glauco", "GOL", 1995.5, 58, 61], ["Roger", "ZAG", 1991.5, 57, 57], ["Messias", "ZAG", 1994, 55, 72], ["Pilar", "CA", 1996.5, 55, 60], ["Renato Bruno", "VOL", 1995.5, 55, 59], ["Zé Ricardo", "VOL", 1996, 55, 66], ["Maktom", "VOL", 1994.5, 54, 55], ["Vitinho", "CA", 1995.5, 53, 58], ["Eisner Loboa", "VOL", 1994.5, 52, 55], ["Victor Caetano", "ZAG", 1997, 49, 64]],
    "chapecoense": [["Filipe Machado", "ZAG", 1984, 68, 68], ["Tiaguinho", "PD", 1994, 68, 71], ["Marcelo Boeck", "GOL", 1984, 63, 63], ["Moisés Ribeiro", "MEI", 1991, 62, 73], ["Ailton Canela", "PD", 1995.5, 61, 63], ["Lourency", "PD", 1995.5, 60, 63], ["Andrei Alba", "MC", 1995.5, 59, 61], ["Lucas Mineiro", "VOL", 1996, 59, 74], ["Martín Alaníz", "CA", 1983, 56, 56], ["Scalon", "ZAG", 1994.5, 56, 59], ["Wesley Natã", "PE", 1994.5, 55, 57], ["Perotti", "CA", 1997, 51, 70], ["Lima", "VOL", 1999, 46, 66]],
    "santa-cruz": [["Grafite", "CA", 1979, 79, 79], ["Neris", "ZAG", 1992, 70, 70], ["Tiago Cardoso", "GOL", 1984, 70, 70], ["Fernando Gabriel", "MC", 1996.5, 66, 66], ["Pisano", "MC", 1991, 65, 68], ["Alex Bolaño", "VOL", 1996.5, 64, 66], ["Marcílio", "MC", 1996.5, 64, 68], ["Leandrinho", "VOL", 1989.5, 63, 63], ["Lelê", "CA", 1990, 63, 66], ["Daniel Costa", "MEI", 1995.5, 61, 66], ["Walter Guimarães", "ZAG", 1996.5, 61, 65], ["Allan", "LE", 1987.5, 59, 59], ["João Victor", "ZAG", 1997, 59, 75], ["Edson Kölln", "GOL", 1994.5, 58, 61], ["Luiz Miller", "GOL", 1995.5, 58, 61], ["Renatinho", "LE", 1991, 58, 67], ["Léo Cotia", "CA", 1995.5, 56, 60], ["Wellington Cézar", "MC", 1993, 53, 53]]
  },
  2017: {
    "fluminense": [["Wendel Silva", "VOL", 1997, 80, 85], ["Diogo Augusto", "LE", 1996.5, 76, 79], ["Sornoza", "MEI", 1994, 76, 80], ["Felipe Sampaio", "CA", 1996.5, 74, 78], ["Orejuela Izquierdo", "VOL", 1993, 73, 80], ["Marcos Calazans", "PD", 1991.5, 72, 72], ["Richard Coelho", "VOL", 1994, 72, 76], ["Reginaldo Silva", "ZAG", 1986.5, 71, 71], ["Ibañez", "ZAG", 1998, 68, 84], ["Marlon Rodrigues", "LE", 1997, 68, 80], ["Mascarenhas", "LE", 1997.5, 67, 67], ["Matheus Alessandro", "PE", 1990.5, 65, 65], ["Robinho", "PE", 1993.5, 64, 64], ["Romarinho", "PD", 1994, 60, 72], ["Luquinhas", "MEI", 1996.5, 58, 62], ["Frazan", "ZAG", 1997.5, 56, 62], ["Derlan", "ZAG", 1996, 53, 69]],
    "atletico-mg": [["Felipe Santana", "ZAG", 1986, 77, 77], ["Marco Túlio", "CA", 1995.5, 74, 76], ["Adilson Warken", "VOL", 1987, 69, 72], ["Rodrigão", "ZAG", 1995, 68, 80], ["Roger Bernardo", "VOL", 1985, 68, 68], ["Bremer", "ZAG", 1997, 67, 88], ["Gustavo Blanco", "VOL", 1995.5, 63, 73], ["Marquinhos", "MEI", 1999, 59, 70], ["Matheus Mancini", "ZAG", 1994, 59, 59]],
    "gremio": [["Michel Ferreira", "VOL", 1990, 81, 81], ["Arroyo Mina", "PE", 1987, 72, 72], ["Jadson Vale", "PD", 1995.5, 72, 75], ["Beto da Silva", "PD", 1996, 70, 78], ["Esperon", "MC", 1997.5, 70, 73], ["Gastón Fernández", "MEI", 1983, 69, 69], ["Pepê", "PE", 1997, 69, 81], ["Conrado Buchanelli", "VOL", 1997.5, 67, 74], ["Leonardo Silva", "LD", 1996, 67, 71], ["Machado", "VOL", 1996, 66, 72], ["Matheus Henrique", "MC", 1997, 66, 79], ["Patrick Machado", "MEI", 1989.5, 66, 66], ["Dionathã", "PD", 1995.5, 65, 67], ["Jean Pyerre", "MEI", 1998, 64, 80], ["Lucas Poletto", "PE", 1997.5, 63, 63], ["Felipe Albuquerque", "LD", 1995.5, 61, 61], ["Brenno", "GOL", 1999, 58, 71], ["Emanuel", "ZAG", 1995.5, 58, 60], ["Ericson", "ZAG", 1995.5, 58, 60], ["Ruan Netto", "ZAG", 1999, 58, 74], ["Guilherme Guedes", "LE", 1999, 56, 66], ["Lucas Araújo", "VOL", 1997.5, 54, 59]],
    "sao-paulo": [["Hernanes", "MEI", 1985, 85, 85], ["Jucilei", "VOL", 1988, 82, 82], ["Arboleda", "ZAG", 1991, 78, 82], ["Éder Militão", "ZAG", 1998, 74, 89], ["Aderllan", "ZAG", 1989, 72, 72], ["Liziero", "MC", 1998, 71, 72], ["Marcinho", "PD", 1995, 70, 70], ["Thomaz", "MEI", 1986, 70, 70], ["Shaylon", "MEI", 1997, 69, 72], ["Denilson Pereira", "PE", 1989.5, 68, 68], ["Jonatan Gomez", "MEI", 1989, 66, 69], ["Bissoli", "CA", 1998, 63, 73], ["Gabriel Sara", "MEI", 1999, 63, 79], ["Brenner Silva", "CA", 2e3, 62, 76], ["Léo Natel", "PE", 1997, 61, 68], ["Morato", "PD", 1992, 60, 68], ["Pedro Bortoluzo", "CA", 1996, 60, 60], ["Paulinho Bóia", "PE", 1998, 59, 69], ["Pedro Augusto", "MC", 1997, 58, 66], ["Igor Gomes", "MEI", 1999, 57, 73], ["Thiago Couto", "GOL", 1999, 51, 74]],
    "corinthians": [["Filipe", "GOL", 1997.5, 72, 75], ["Moisés Barbosa", "LE", 1996.5, 66, 81], ["Pedrinho", "PD", 1998, 65, 80]],
    "vasco": [["Douglas", "VOL", 1998, 78, 86], ["Yago Pikachu", "MEI", 1992, 76, 84], ["Paulinho", "CA", 2e3, 73, 82], ["Andrés Ríos", "PE", 1989, 71, 72], ["Manga Escobar", "CA", 1991, 71, 77], ["Muriqui", "PD", 1986, 67, 67], ["Evander", "MEI", 1998, 65, 73], ["Caio Monteiro", "PE", 1995.5, 64, 68], ["Lucas Rocha", "ZAG", 1995, 64, 64], ["Paulo Vitor", "GOL", 1988, 64, 64], ["Bruno Cosendey", "MEI", 1997.5, 62, 65], ["Ricardo Graça", "ZAG", 1997, 62, 73], ["Andrey Ramos", "VOL", 1998, 61, 81], ["Alan Cardoso", "LD", 1995.5, 57, 58]],
    "botafogo": [["Leonardo Valencia", "MEI", 1991, 70, 78], ["Fernando Peixoto", "LD", 1998, 64, 69], ["Ezequiel Santos", "CA", 1998, 62, 71], ["Diego Loureiro", "GOL", 1998, 59, 60], ["Lucas Campos", "PE", 1995.5, 59, 61], ["Igor Cássio", "CA", 1998, 58, 58], ["Renan Gorne", "CA", 1996.5, 58, 58], ["Wenderson", "VOL", 1998, 57, 63], ["Rickson", "VOL", 1998, 54, 63], ["Kanu", "ZAG", 1997, 52, 72]],
    "santos": [["Vladimir Hernández", "PE", 1989, 71, 71], ["Matheus Guedes", "ZAG", 1997.5, 70, 75], ["Thaciano", "MEI", 1995, 68, 76], ["Rodrygo", "PE", 2001, 64, 89], ["Orinho", "LE", 1995, 63, 66], ["Yuri Alberto", "CA", 2001, 61, 82], ["Emerson Barbosa", "LE", 1997.5, 55, 60]],
    "cruzeiro": [["Sassá", "CA", 1994, 75, 75], ["Vander Silva", "MEI", 1995.5, 73, 75], ["Lucas Soares", "LD", 1996.5, 71, 75], ["Luis Caicedo", "ZAG", 1992, 70, 78], ["Eduardo Jacinto", "MEI", 1995.5, 67, 70], ["Murilo Paim", "ZAG", 1997, 67, 84], ["Lucas Ventura", "VOL", 1995.5, 66, 66], ["Messidoro", "VOL", 1997, 64, 74], ["Jonata", "CA", 1997.5, 61, 65], ["Arthur Araújo", "ZAG", 1995.5, 59, 62]],
    "flamengo": [["Diego Alves", "GOL", 1985, 77, 77], ["Trauco", "LE", 1992, 75, 84], ["Renê", "LE", 1992, 74, 83], ["Berrío", "PD", 1991, 72, 78], ["Vinicius Junior", "PE", 2e3, 72, 89], ["Cafu", "VOL", 1996, 71, 75], ["Kleber Leite", "LD", 1996.5, 70, 73], ["Thuler", "ZAG", 1999, 66, 72], ["Jean Lucas", "MC", 1998, 63, 80], ["Lincoln Corrêa", "CA", 2e3, 62, 73], ["Lucas Silva", "MEI", 1998, 61, 65], ["Gabriel Batista", "GOL", 1998, 60, 72], ["Moraes", "LE", 1997, 58, 67], ["Rafael Sousa", "ZAG", 1996.5, 55, 58], ["Pablo Maldini", "LE", 2e3, 32, 45]],
    "coritiba": [["Tomas Bastos", "MEI", 1992, 73, 73], ["Alex Baumjohann", "MEI", 1987, 70, 70], ["Marcio Leite", "ZAG", 1986.5, 70, 70], ["Filigrana", "PE", 1990, 63, 63], ["Getterson", "PD", 1992.5, 58, 58], ["Léo Andrade", "ZAG", 1997.5, 57, 63], ["Luizão", "ZAG", 1995.5, 54, 55]],
    "ponte-preta": [["João Lucas", "LE", 1994.5, 73, 73], ["Léo Artur", "MEI", 1992.5, 65, 65], ["Felipe Saraiva", "VOL", 1998, 64, 64], ["Jorge Mendoza", "VOL", 1996.5, 64, 68], ["Xuxa", "VOL", 1991.5, 63, 63], ["Reynaldo", "ZAG", 1997, 62, 68], ["Luis Ali", "PD", 1996.5, 61, 63], ["Yuri Jonathan", "CA", 1996.5, 60, 64], ["Lucas Formiga", "CA", 1995, 59, 60]],
    "bahia": [["Juninho Valoura", "VOL", 1986, 79, 79], ["Jean Paulo", "GOL", 1995, 78, 78], ["Deijair", "GOL", 1995.5, 69, 73], ["Luís Fernando", "MC", 1995.5, 69, 72], ["Rodrigo Becão", "ZAG", 1996, 69, 77], ["Cassiano Silva", "GOL", 1996.5, 67, 68], ["Felipe Gustavo", "GOL", 1995.5, 67, 69], ["Juninho Capixaba", "LE", 1997, 67, 82], ["Matheus Peixoto", "CA", 1995, 62, 74], ["Yuri Lara", "VOL", 1997.5, 62, 63], ["Douglas Santos", "PD", 1995.5, 61, 62], ["Everson Pereira", "ZAG", 1997.5, 61, 64], ["Júnior Brumado", "CA", 1999, 61, 70], ["Rafael Santos", "GOL", 1989, 61, 61], ["Marco Antônio", "MEI", 1995.5, 60, 68], ["Éder Graminho", "ZAG", 1995, 60, 69], ["Anderson Campos", "GOL", 1996.5, 55, 64]],
    "sport": [["Sander Henrique", "LD", 1993.5, 76, 77], ["Raul Prata", "LD", 1987, 70, 70], ["Maílson Tenório", "GOL", 1996, 68, 74], ["Caio Silva", "LE", 1995.5, 67, 69], ["Paulo Henrique", "PE", 1989, 67, 67], ["Alê Santos", "ZAG", 1995.5, 66, 67], ["Igor Jesus", "ZAG", 1997.5, 66, 70], ["Elias Lira", "LD", 1999, 55, 66], ["Bruno Xavier", "VOL", 1995.5, 54, 56]],
    "palmeiras": [["Guerra", "MEI", 1985, 81, 81], ["Borja", "CA", 1993, 80, 81], ["Deyverson", "CA", 1991, 78, 78], ["Felipe Melo", "VOL", 1983, 77, 77], ["Aníbal", "PD", 1995.5, 71, 73], ["Guilherme Vieira", "CA", 1995.5, 71, 75], ["Pedrão", "ZAG", 1996.5, 67, 71], ["Alan Guimarães", "MEI", 1997.5, 66, 71], ["Fernando Santos", "CA", 1999, 63, 80], ["Vitão", "ZAG", 2e3, 61, 80], ["Gabriel Furtado", "VOL", 1996.5, 58, 61], ["Luan Cândido", "LE", 2001, 57, 80], ["Lucas Esteves", "LE", 2e3, 55, 70], ["Daniel Fuzato", "GOL", 1997, 52, 70], ["Léo Passos", "CA", 1997.5, 43, 48]],
    "atletico-go": [["Diego Rosa", "MEI", 1989, 72, 72], ["Marcão Silva", "VOL", 1991, 71, 71], ["Bruno Pacheco", "LE", 1991, 70, 76], ["Jorginho", "MEI", 1991, 69, 76], ["Luiz Fernando", "PE", 1996, 68, 73], ["Igor Machado", "MC", 1988.5, 67, 67], ["Edson Júnior", "CA", 1995.5, 66, 68], ["Gilvan", "ZAG", 1992.5, 65, 68], ["André Castro", "VOL", 1991, 63, 63], ["Marcos", "GOL", 1986.5, 62, 62], ["Lucas Frigeri", "GOL", 1996.5, 61, 61], ["Lucas Pereira", "GOL", 1997.5, 61, 64], ["Pedro Henrique", "CA", 1997.5, 60, 65], ["Everton Heleno", "MC", 1995.5, 57, 57], ["Jefferson Nem", "CA", 1997.5, 55, 60], ["Eduardo José", "LE", 1989, 50, 50]],
    "athletico-pr": [["Felipe Gedoz", "MEI", 1993, 71, 71], ["Pavez", "VOL", 1989.5, 69, 69], ["Alexsander Andrade", "MEI", 1995.5, 67, 70], ["Marcelo Santos", "PD", 1996.5, 65, 65], ["Weverton Almeida", "ZAG", 1996.5, 65, 69], ["Daniel Santos", "ZAG", 1995.5, 63, 64], ["Bruno Guimarães", "VOL", 1997, 62, 89], ["Leonardo Simas", "LD", 1997.5, 62, 64], ["Riuler", "VOL", 1998, 62, 69], ["Matheus Anjos", "VOL", 1998, 57, 57], ["Jacy", "ZAG", 1997, 56, 76], ["Caio Gonçalves", "GOL", 1995.5, 55, 57]],
    "vitoria": [["Tréllez", "CA", 1990, 72, 72], ["Leandro Salino", "LD", 1985, 69, 69], ["Pisculichi", "MEI", 1984, 65, 65], ["Caíque Sá", "LE", 1991.5, 63, 63], ["Jhemerson", "MEI", 1987.5, 63, 63], ["Cedric", "LE", 1997.5, 61, 63], ["René Ferreira", "ZAG", 1990.5, 61, 62], ["Jean Pineda", "CA", 1993.5, 60, 60], ["Júnior", "MEI", 1993, 58, 64]],
    "avai": [["Júnior Dutra", "CA", 1988, 75, 75], ["Capa", "LD", 1992.5, 74, 74], ["Maicon", "LD", 1981, 72, 72], ["Judson", "VOL", 1986.5, 68, 68], ["Maurício Kozlinski", "GOL", 1988.5, 67, 67], ["Diego Tavares", "LE", 1988.5, 66, 66], ["Luan Scapolan", "VOL", 1994.5, 66, 67], ["Urueña", "MEI", 1992, 65, 65], ["Wellington Simião", "MC", 1988.5, 64, 64], ["Luan Pereira", "VOL", 1989.5, 63, 63], ["Marcelinho", "CA", 1987, 62, 62], ["Caio César", "VOL", 1995, 61, 71], ["Diego Jardel", "MEI", 1989, 60, 60], ["Léo Lopes", "GOL", 1995.5, 60, 64], ["Airton Tirabassi", "ZAG", 1996.5, 59, 62], ["Cláudio Vitor", "GOL", 1997.5, 58, 62], ["Maurício Tomazi", "ZAG", 1997.5, 58, 64], ["Lourenço", "MC", 1997, 57, 77]],
    "chapecoense": [["Jandrei", "GOL", 1993, 69, 77], ["Rossi", "MEI", 1991.5, 68, 73], ["Luiz Otávio", "ZAG", 1992, 67, 72], ["Penilla", "PD", 1991.5, 64, 64], ["Júlio César", "PE", 1996.5, 61, 63], ["Elias Curzel", "GOL", 1995, 59, 68], ["Fernando Guerrero", "VOL", 1986.5, 59, 59], ["Rodrigo Pelezinho", "PE", 1997.5, 59, 61], ["Zeballos Gutiérrez", "LD", 1992, 58, 68], ["Nadson Silva", "MC", 1995.5, 56, 62], ["Hiago", "ZAG", 1997, 54, 64], ["Khevin", "MEI", 1996.5, 54, 55], ["Bryan Borges", "LE", 1997.5, 51, 60], ["Busanello", "LE", 1998, 51, 69], ["Tiepo", "GOL", 1998, 51, 68]]
  },
  2018: {
    "fluminense": [["De Amores", "GOL", 1994, 81, 81], ["César Costa", "LE", 1998.5, 73, 78], ["Everaldo Nascimento", "MEI", 1994, 71, 72], ["Marcos Paulo", "PE", 2001, 68, 86], ["Cabezas", "CA", 1995.5, 65, 67], ["Nathan Ribeiro", "ZAG", 1990, 62, 62], ["Zé Ricardo", "VOL", 1999, 60, 67], ["Dudu", "CA", 1996.5, 58, 59], ["João Carlos", "CA", 1997.5, 56, 59], ["Macula", "PE", 1998.5, 56, 62], ["Caio Vinícius", "VOL", 1999, 53, 68]],
    "atletico-mg": [["Chará", "PD", 1991, 78, 80], ["Michael Fracaro", "GOL", 1997.5, 75, 80], ["Tomás Andrade", "VOL", 1996, 75, 75], ["Fernando Barbosa", "GOL", 1997.5, 74, 77], ["Martín Rea", "ZAG", 1998.5, 72, 75], ["Terans", "MEI", 1994, 71, 82], ["Edinho", "CA", 1996.5, 64, 68], ["Hulk", "LE", 1997.5, 63, 63], ["Alerrandro", "CA", 2e3, 62, 80], ["Bruninho", "MEI", 1998.5, 59, 67]],
    "gremio": [["Antonini", "ZAG", 1997.5, 73, 75], ["Thonny Anderson", "MEI", 1997, 72, 72], ["Isaque Brito", "PE", 1998.5, 60, 68]],
    "sao-paulo": [["Joao Rojas", "PD", 1989, 80, 80], ["Lucas Paes", "GOL", 1998.5, 71, 76], ["Tuta", "ZAG", 1999, 71, 77], ["Toró", "MEI", 1999, 70, 74], ["Helinho", "PD", 2e3, 69, 79], ["Gonzalo Carneiro", "PD", 1995, 67, 69], ["Antony", "PD", 2e3, 65, 87], ["Dênis Júnior", "GOL", 1998, 64, 69], ["Luan Santos", "VOL", 1999, 63, 69], ["Rodrigo Freitas", "ZAG", 1998, 52, 59]],
    "corinthians": [["Danilo Avelar", "LE", 1989, 71, 74], ["Araos", "MEI", 1997, 70, 74], ["Jonathas", "CA", 1989, 70, 70], ["Carlos Augusto", "LE", 1999, 66, 83], ["Sergio Díaz", "CA", 1998, 66, 74], ["Thiaguinho", "MC", 1997, 66, 66], ["Fessin", "MC", 1999, 62, 66], ["Rafael Bilu", "PD", 1999, 59, 63], ["Matheus Matias", "CA", 1998, 56, 65]],
    "vasco": [["Maxi López", "CA", 1984, 74, 74], ["Rodrigo Fernandes", "MC", 1996.5, 73, 77], ["Desábato", "VOL", 1990, 71, 71], ["João Pedro Borges", "GOL", 1996.5, 71, 74], ["Raul Gonçalves", "VOL", 1996, 65, 80], ["Marrony", "PD", 1999, 63, 77], ["Dudu", "VOL", 1998, 61, 62], ["Willian Maranhão", "VOL", 1995, 61, 67], ["Bruno Ritter", "VOL", 1996.5, 60, 62], ["Lenon Fernandes", "LE", 1997.5, 58, 61], ["Bruno Silva", "VOL", 1997.5, 56, 62], ["Lucas Santos", "MC", 1999, 56, 68], ["Miranda", "ZAG", 2e3, 55, 68], ["Hugo Borges", "CA", 1998.5, 44, 50], ["Rafael França", "ZAG", 1998, 37, 43]],
    "botafogo": [["Renatinho", "MC", 1995.5, 68, 68], ["Aguirre Soto", "CA", 1994, 65, 79], ["Jonathan Vieira", "LE", 1996.5, 60, 61], ["Helerson", "ZAG", 1996.5, 53, 55]],
    "santos": [["Carlos Sánchez", "MEI", 1984, 78, 78], ["Derlis González", "PE", 1994, 75, 80], ["Bryan Ruíz", "MEI", 1985, 73, 73], ["Diego Pituca", "MC", 1992, 71, 75], ["Gabriel Calabres", "MEI", 1997.5, 70, 73], ["Robson Bambu", "ZAG", 1997, 68, 72], ["Felippe Cardoso", "PE", 1991.5, 66, 66], ["Kaio Jorge", "CA", 2002, 62, 85], ["Guilherme Nunes", "MEI", 1998, 59, 68], ["Lucas Lourenço", "MC", 1996.5, 59, 65], ["Kaíque Rocha", "ZAG", 2001, 58, 77], ["Anderson Ceará", "VOL", 1999, 57, 64]],
    "cruzeiro": [["Gabriel Brazão", "GOL", 2e3, 66, 83], ["Éderson", "VOL", 1999, 64, 83], ["Patrick Carvalho", "LE", 1997, 63, 69], ["Cacá", "ZAG", 1999, 59, 74], ["Vitinho", "LD", 1999, 59, 78], ["Vitor Eudes", "GOL", 1998, 59, 66], ["Laércio Silva", "CA", 1997.5, 58, 61], ["Rafael Santos", "LE", 1998, 55, 67]],
    "internacional": [["Víctor Cuesta", "ZAG", 1988, 86, 86], ["Iago Borduchi", "LE", 1997, 79, 79], ["Nonato", "MC", 1998, 73, 75], ["Richard Rodrigues", "VOL", 1997.5, 73, 75], ["Jonatan Álvez", "PD", 1988, 72, 72], ["Danilo Silva", "ZAG", 1986, 70, 70], ["Marcinho", "CA", 1998.5, 68, 70], ["Sarrafiore", "MC", 1993.5, 68, 68], ["Juan Alano", "MEI", 1996, 65, 65], ["Klaus", "ZAG", 1990.5, 61, 64], ["Brenner Sabino", "CA", 1996.5, 58, 59], ["Ramon Rodrigo", "VOL", 1996.5, 56, 59]],
    "flamengo": [["Uribe", "CA", 1988, 78, 78], ["Marlos Durán", "PE", 1996, 75, 86], ["Piris da Motta", "VOL", 1994, 73, 78], ["Yago Darub", "GOL", 1997.5, 70, 75], ["Hugo Souza", "GOL", 1999, 68, 80], ["Yuri César", "PE", 1996.5, 66, 68], ["Hugo Moura", "VOL", 1998, 65, 71], ["Vitor Gabriel", "CA", 2e3, 65, 67], ["Pepê", "MC", 1998, 64, 76], ["Wendel Costa", "CA", 2e3, 64, 80], ["Matheus Dantas", "ZAG", 1998, 59, 66], ["Ramon Lima", "LE", 2001, 58, 77]],
    "bahia": [["Eric Ramires", "MC", 2e3, 73, 75], ["Paulinho", "LE", 1995, 66, 69], ["Willean Lepo", "VOL", 1997, 65, 70], ["Felipinho", "MEI", 1998.5, 64, 67], ["Luiz Henrique", "VOL", 1988.5, 63, 63], ["Fernandinho", "VOL", 1997, 60, 67], ["Geovane Itinga", "CA", 1996.5, 60, 62], ["Ignácio", "ZAG", 1996, 59, 77], ["Mayk", "LE", 1999, 58, 65], ["Fernando Castro", "GOL", 1997.5, 56, 61], ["Ítalo Barbosa", "PD", 1998.5, 55, 61]],
    "sport": [["Léo Ortiz", "ZAG", 1996, 63, 86], ["Ferreira", "VOL", 1989.5, 62, 62], ["Mikael", "CA", 1999, 60, 71], ["Max", "ZAG", 1997.5, 57, 62], ["Hygor", "CA", 1997.5, 56, 61]],
    "palmeiras": [["Gustavo Gómez", "ZAG", 1993, 81, 85], ["Nico Freire", "ZAG", 1994, 73, 73], ["Gabriel Menino", "MC", 2e3, 64, 79], ["Gabriel Veron", "PD", 2002, 61, 80], ["Rafael Elias", "CA", 1999, 60, 67], ["Fabrício Biato", "CA", 1997.5, 58, 61], ["Gabriel Silva", "MEI", 1996.5, 57, 63], ["Matheus Rocha", "LD", 1998, 50, 53]],
    "athletico-pr": [["Rony", "CA", 1995, 76, 83], ["Plata Guillén", "CA", 1990, 65, 65], ["Baralhas", "VOL", 1998, 62, 76], ["Felipe Alves", "GOL", 1988, 62, 65], ["Demethryus", "VOL", 1998.5, 61, 67], ["Gabriel Taliari", "CA", 1997, 60, 70], ["Lucas Halter", "ZAG", 2e3, 60, 73], ["Bruno Leite", "MC", 1998.5, 56, 60], ["Gabriel Mesquita", "GOL", 1998, 48, 61]],
    "vitoria": [["Fabiano Souza", "LE", 1990.5, 67, 67], ["Marcelo Benítez", "LE", 1988.5, 66, 66], ["João Gabriel", "GOL", 1998.5, 65, 68], ["Lucas Ribeiro", "ZAG", 1999, 65, 71], ["Walter Bou", "PD", 1989.5, 64, 64], ["Luan Santos", "MEI", 1998.5, 62, 66], ["Marcelo Meli", "MC", 1992.5, 62, 62], ["Mateus Santos", "LD", 1989.5, 62, 62], ["Maurício Cordeiro", "CA", 1998.5, 60, 64], ["Eron", "PE", 1997.5, 58, 59], ["Léo Gomes", "VOL", 1991.5, 58, 62], ["Rodrigo Andrade", "VOL", 1997, 58, 66], ["Ruan Renato", "ZAG", 1996.5, 54, 55]],
    "america-mg": [["Aderlan", "LD", 1988, 68, 68], ["Jori", "GOL", 1994.5, 67, 67], ["Lucas Luan", "LD", 1997.5, 62, 66], ["Carlos França", "CA", 1997.5, 60, 63], ["Sabino Silva", "VOL", 1998.5, 55, 59]],
    "parana": [["Júnior", "LD", 1990.5, 72, 72], ["Caio Henrique", "LE", 1997, 71, 86], ["Torito González", "VOL", 1988, 68, 68], ["Leandro Vilela", "VOL", 1995, 67, 67], ["Ortigoza", "CA", 1987, 66, 66], ["Jhonny Lucas", "MC", 2e3, 65, 65], ["Rodolfo Bardella", "CA", 1992, 64, 67], ["Charles Reiter", "ZAG", 1988, 63, 63], ["Léo Itaperuna", "PD", 1992.5, 63, 63], ["Richard Oliveira", "GOL", 1989.5, 63, 65], ["Rafael Grampola", "CA", 1988, 62, 62], ["Felipe Augusto", "CA", 1987.5, 60, 60], ["Raphael Alemão", "PE", 1998.5, 60, 63], ["Rodrigo Carioca", "PE", 1997.5, 60, 63], ["Thiago Santos", "CA", 1996.5, 60, 62], ["Vitor Feijão", "PE", 1996, 60, 65], ["Andrey Nunes", "PD", 1997.5, 59, 61], ["Iacovelli", "PD", 1997.5, 59, 64], ["Igor Cariús", "LE", 1993, 59, 72], ["Jhony", "VOL", 1998.5, 59, 63], ["Rayan Poltronieri", "ZAG", 1989, 59, 59], ["Wesley Dias", "VOL", 1995.5, 58, 60], ["Deivid Anacleto", "CA", 1997.5, 57, 62], ["Alesson", "PE", 1999, 56, 74], ["Juninho", "LD", 1993.5, 56, 56], ["Báez", "LD", 1997.5, 54, 57], ["Jean Lucas", "MEI", 1996.5, 54, 56], ["Keslley", "LD", 1996.5, 53, 54], ["Bruno Luiz", "MC", 1996.5, 52, 53], ["Luis Carlos", "GOL", 1987, 51, 51]],
    "ceara": [["Everson Pires", "GOL", 1990, 77, 80], ["Luiz Otávio", "ZAG", 1988, 74, 76], ["Leandro Carvalho", "LE", 1995, 73, 73], ["Richardson", "VOL", 1991, 72, 72], ["Arthur Cabral", "CA", 1998, 70, 80], ["Juninho Quixadá", "PD", 1985, 70, 70], ["Pio", "VOL", 1988, 70, 70], ["Valdo", "ZAG", 1995.5, 69, 71], ["Eduardo Brock", "ZAG", 1991, 67, 67], ["Cardona Agudelo", "VOL", 1995, 62, 66], ["Felipe Jonatan", "LE", 1998, 62, 79], ["Rafael Carioca", "LE", 1992, 62, 66], ["Alan Uchoa", "ZAG", 1996.5, 61, 63], ["Luidy", "MC", 1996, 61, 65], ["Fernando Henrique", "GOL", 1983, 59, 59], ["Alex Amado", "PE", 1998.5, 58, 64], ["Robinho", "PE", 1996.5, 58, 59], ["Romário Rodrigues", "CA", 1998.5, 58, 60], ["Reina", "VOL", 1989, 56, 56], ["Patrick Oliveira", "ZAG", 1997.5, 54, 56], ["Matheus Lira", "MEI", 1998, 36, 44], ["Tiago Cunha", "PE", 2e3, 32, 43]],
    "chapecoense": [["Doffo", "MEI", 1995, 68, 69], ["Diego Torres", "MEI", 1989.5, 66, 68], ["Bruno Silva", "PD", 2e3, 65, 68], ["Yann Rolim", "MC", 1990.5, 63, 63], ["Vinícius Freitas", "LD", 1997.5, 62, 66], ["Orzusa", "VOL", 1988.5, 60, 60], ["Ivan", "GOL", 1998.5, 57, 60], ["Marcos Vinícius", "LD", 1997, 57, 66], ["Júnior Santos", "CA", 1996.5, 55, 58], ["Kendy", "PE", 1998.5, 51, 56], ["Igor Campos", "GOL", 1996.5, 50, 53]]
  },
  2019: {
    "fluminense": [["Yony González", "PD", 1994, 79, 80], ["João Pedro", "CA", 2001, 73, 86], ["Nino", "ZAG", 1997, 73, 80], ["Allan", "VOL", 1997, 68, 86], ["Calegari", "LD", 2002, 68, 75], ["Evanilson", "CA", 1999, 68, 83], ["Lucão do Break", "CA", 1996.5, 60, 60], ["Miguel Silveira", "MC", 1999.5, 59, 66], ["Marcelo Pitaluga", "GOL", 2002, 56, 86], ["Luan Freitas", "ZAG", 2001, 48, 65]],
    "atletico-mg": [["Di Santo", "PE", 1989, 75, 75], ["Guga", "LD", 1998, 75, 82], ["Hélio Júnior", "LD", 1999.5, 72, 78], ["Guilherme Castilho", "MC", 1999, 71, 71], ["Ramón Martínez", "VOL", 1996, 71, 82], ["Maicon Marques", "PE", 1990, 69, 69], ["Renan Guedes", "LD", 1998.5, 67, 70], ["Talison", "LD", 1997.5, 67, 68], ["Vitor Mendes", "ZAG", 1999, 67, 68], ["Neto", "MEI", 1998.5, 61, 64], ["Lucas Hernández", "LE", 1992, 58, 59], ["Felipe Sousa", "CA", 1999.5, 34, 40]],
    "gremio": [["Ferreira", "PD", 1997, 73, 78], ["Jhonata Varela", "MC", 1999.5, 70, 76], ["Montoya", "MEI", 1993, 69, 72], ["Léo Chú", "PE", 2e3, 68, 69], ["Darlan", "VOL", 1998, 63, 69], ["Guilherme Azevedo", "PE", 1997.5, 59, 64], ["Jhonata Robert", "PD", 1999, 59, 73], ["Da Silva", "CA", 1997.5, 58, 62], ["Matheus Frizzo", "VOL", 1999.5, 58, 58], ["Phelipe", "GOL", 1997.5, 55, 59], ["Vinicius Machado", "GOL", 1997.5, 53, 58]],
    "sao-paulo": [["Daniel Alves", "LD", 1983, 83, 83], ["Juanfran", "LD", 1985, 77, 77], ["Rafael Silva", "MEI", 1997.5, 76, 79], ["Morato", "ZAG", 2001, 69, 80], ["Walce", "ZAG", 1999.5, 68, 74], ["Diego Costa", "ZAG", 1999, 66, 75], ["Danilo Gomes", "PE", 1997.5, 62, 63], ["Juan Silva", "CA", 2002, 60, 69], ["Rodrigo Nestor", "MC", 2e3, 60, 77], ["Fabinho", "PD", 1999, 59, 69], ["Lucas Fasson", "ZAG", 2001, 58, 68], ["Pedro Vilhena", "VOL", 2002, 55, 62], ["Talles Costa", "MC", 2002, 55, 68], ["Welington", "LE", 2001, 54, 76], ["Patryck", "LE", 2003, 53, 67]],
    "corinthians": [["Madson Silva", "PE", 1998.5, 75, 77], ["Boselli", "CA", 1985, 72, 72], ["Marquinhos Natividade", "PD", 1997.5, 72, 72], ["Bruno Méndez", "ZAG", 1999, 67, 78], ["Janderson Santos", "MEI", 1999, 67, 72], ["Caetano", "ZAG", 1999, 65, 70], ["João Victor", "ZAG", 1998, 65, 77], ["Igor Formiga", "LD", 1999, 60, 77], ["Lucas Piton", "LE", 2e3, 59, 79], ["João Celeri", "CA", 1999, 50, 53], ["Fabrício Oya", "VOL", 1999, 45, 65]],
    "vasco": [["Guarín", "VOL", 1986, 74, 74], ["Ulisses", "ZAG", 1997.5, 72, 75], ["Kaio Magno", "CA", 1998.5, 71, 73], ["Alexander", "GOL", 1994.5, 68, 68], ["Halls", "GOL", 1999.5, 68, 74], ["Riquelme Viana", "LD", 1999.5, 67, 73], ["Marcos Júnior", "VOL", 1995, 66, 66], ["Tiago Reis", "CA", 1993.5, 65, 65], ["Talles Magno", "PE", 2002, 64, 74], ["Jairinho", "PE", 1998.5, 63, 67], ["Felipe Ferreira", "MEI", 1997.5, 62, 64], ["Figueiredo Santos", "PE", 2001, 60, 66], ["Gabriel Pec", "MEI", 2001, 60, 75], ["Lucão", "GOL", 1991, 59, 60], ["Bruno Gomes", "VOL", 2001, 57, 77], ["Raúl Cáceres", "LD", 1991, 57, 60], ["Alexandre Melo", "LD", 1999.5, 55, 61]],
    "botafogo": [["André Silva", "GOL", 1997.5, 72, 74], ["Caio Alexandre", "VOL", 1999, 71, 76], ["Luis Henrique", "CA", 2001, 62, 80], ["Rhuan", "PE", 2e3, 61, 67], ["Andrew Silva", "GOL", 2001, 56, 66], ["Lucas Barros", "LE", 1992.5, 56, 56]],
    "santos": [["Soteldo", "VOL", 1997, 81, 83], ["Evandro Goebel", "MEI", 1986, 76, 76], ["Aguilar", "ZAG", 1993, 75, 76], ["Jackson Porozo", "ZAG", 2e3, 70, 79], ["Bruno Marques", "CA", 1999, 69, 69], ["Lucas Braga", "PE", 1996, 69, 73], ["Cadu Silva", "LD", 2002, 65, 68], ["Lucas Venuto", "CA", 1997.5, 64, 64], ["Tailson", "PE", 1999, 64, 67], ["Wagner Leonardo", "ZAG", 1999, 64, 77], ["Sandry", "VOL", 2002, 62, 68], ["Ivonei", "MC", 2002, 59, 68], ["Allanzinho", "VOL", 2e3, 45, 61]],
    "cruzeiro": [["Orejuela García", "LD", 1995, 73, 80], ["Marco Antônio", "VOL", 1997.5, 72, 73], ["Jadsom Silva", "VOL", 1999.5, 68, 69], ["Maurício", "MEI", 2001, 64, 84], ["Weverton Souza", "LD", 1998.5, 62, 64], ["Rômulo Zwarg", "ZAG", 1997.5, 60, 70], ["Vinícius Popó", "CA", 1998.5, 60, 60], ["Welinton Macedo", "PD", 1997.5, 59, 62], ["Edu", "ZAG", 2e3, 57, 67], ["Vinícius Barreta", "GOL", 1999, 35, 41]],
    "internacional": [["Bruno Fuchs", "ZAG", 1999, 68, 80], ["Johnny", "VOL", 2001, 68, 86], ["Heitor Fonseca", "LD", 2e3, 65, 75], ["Peglow", "CA", 2002, 65, 70], ["Pedro Lucas", "PE", 1990.5, 63, 63], ["Roberto Pinheiro", "ZAG", 1998.5, 63, 67], ["Erik Jorgens", "LD", 1999.5, 61, 64], ["Lucas Ramos", "MEI", 2001, 61, 63], ["Aldo Filho", "MC", 1998, 60, 70], ["Carlos Miguel", "GOL", 1998, 57, 86], ["Zé Gabriel", "VOL", 1999, 56, 69], ["Lucas Bessa", "MC", 1999, 37, 42]],
    "flamengo": [["Filipe Luís", "LE", 1985, 82, 82], ["Rodrigo Caio", "ZAG", 1993, 81, 82], ["Pablo Marí", "ZAG", 1993, 80, 80], ["Rafinha", "LD", 1985, 80, 80], ["Reinier", "MEI", 2002, 77, 86], ["João Lucas", "LD", 1998, 68, 72], ["Vinícius Souza", "VOL", 1999, 66, 80], ["Bill", "CA", 1998.5, 61, 65]],
    "bahia": [["Matheus Silva", "LD", 1997, 70, 72], ["Caíque Jesus", "CA", 1997.5, 66, 68], ["Douglas Borel", "LD", 1999.5, 64, 64], ["Jaques", "ZAG", 1999.5, 64, 65], ["Edson Fernando", "VOL", 1998, 60, 63]],
    "palmeiras": [["Ramires", "VOL", 1987, 76, 76], ["Luiz Adriano", "CA", 1987, 75, 75], ["Matheus Teixeira", "GOL", 1999, 62, 62], ["Iván Angulo", "PE", 1999, 60, 69]],
    "goias": [["Léo Sena", "VOL", 1993.5, 80, 80], ["Michael Oliveira", "CA", 1996, 77, 77], ["Jefferson Silva", "LE", 1995.5, 75, 75], ["Leandro Barcia", "MC", 1992, 74, 74], ["Fábio Sanches", "ZAG", 1991, 70, 72], ["Ricardo Verza", "CA", 1997, 69, 70], ["Gilberto Souza", "VOL", 1995.5, 68, 68], ["Marcelo Rangel", "GOL", 1988, 66, 66], ["Vanderley", "ZAG", 1998.5, 65, 67], ["Daniel Oliveira", "MC", 1999, 63, 63], ["Felipe Mosquete", "GOL", 1999, 63, 67], ["Thalles Reis", "MEI", 1994.5, 63, 63], ["Geovane Batista", "VOL", 1994.5, 62, 62], ["Júnior Brandão", "CA", 1995, 60, 69], ["Yago Rocha", "LD", 1994.5, 60, 60], ["Ratinho", "MEI", 1999.5, 59, 61], ["Dudu Santos", "CA", 1997.5, 58, 61], ["Vinícius Lopes", "PD", 1999, 58, 71], ["Iago Mendonça", "ZAG", 1999.5, 57, 58], ["Kaio Nunes", "PE", 1992.5, 57, 66], ["Filipe Trindade", "ZAG", 1997.5, 56, 58], ["Breno Silva", "VOL", 2e3, 55, 63], ["Miguel Figueira", "MC", 1998.5, 55, 63], ["Heron", "ZAG", 1998.5, 54, 56], ["Jean Carlos", "MC", 1999.5, 54, 55], ["Zeca", "PD", 1997.5, 53, 54], ["Alisson Taddei", "MEI", 1997, 46, 55]],
    "athletico-pr": [["Marco Ruben", "CA", 1986, 77, 77], ["Adriano Claro", "LE", 1984, 75, 75], ["Abner Vinícius", "LE", 2e3, 70, 82], ["Braian Romero", "CA", 1991, 70, 70], ["Geovane Santos", "VOL", 1997.5, 67, 70], ["Luiz Fernando", "CA", 1998.5, 65, 66], ["Bento", "GOL", 1999, 64, 83], ["Gabriel Fornari", "ZAG", 1998.5, 64, 68], ["Erick Carvalho", "VOL", 1997, 63, 78], ["Khellven", "LD", 2001, 63, 80], ["Vinicius Mingotti", "CA", 2e3, 62, 67], ["Anderson Silva", "GOL", 1998, 61, 68], ["Pedrinho", "PD", 1999, 61, 70], ["Christian Cardoso", "MC", 2e3, 60, 72], ["Jáderson", "VOL", 2e3, 59, 67], ["Wálber", "ZAG", 1999.5, 57, 60], ["Kawan Silva", "MEI", 1997.5, 56, 57], ["Gabriel Poveda", "CA", 1998, 53, 63]],
    "avai": [["João Paulo", "MC", 1993.5, 70, 70], ["Richard Franco", "VOL", 1992, 69, 69], ["Caio Paulista", "LE", 1998, 67, 74], ["Getúlio", "PE", 1990.5, 66, 66], ["Jonathan Rosa", "PE", 1993.5, 66, 66], ["Brizuela", "PE", 1997.5, 65, 68], ["Iury", "LD", 1988.5, 65, 65], ["Daniel Amorim", "CA", 1989, 64, 64], ["Matheus Barbosa", "VOL", 1994, 64, 68], ["Ramon Pereira", "LE", 1999, 64, 69], ["Ricardo Thalheimer", "ZAG", 1993.5, 64, 64], ["Luanderson", "VOL", 1992.5, 63, 63], ["Gabriel Lima", "PD", 1997.5, 61, 63], ["João", "GOL", 1998.5, 61, 63], ["Igor Goularte", "VOL", 1996, 60, 65], ["Mosquera", "VOL", 1996.5, 60, 61], ["André Moritz", "VOL", 1986, 59, 59], ["Glédson Ribeiro", "GOL", 1997.5, 58, 60], ["Paulinho", "LD", 1998.5, 57, 62], ["Matheus Lucas", "CA", 1998.5, 56, 56], ["Kunde", "ZAG", 1997, 55, 71], ["Wesley Xavier", "VOL", 1989.5, 55, 55], ["Zé Marcos", "ZAG", 1998, 54, 69], ["Marcinho", "MEI", 1997.5, 52, 53]],
    "ceara": [["Fernando Sobral", "MC", 1994, 69, 82], ["Chico Kim", "MEI", 1991, 66, 69], ["Auremir", "VOL", 1997.5, 64, 64], ["William Oliveira", "VOL", 1990.5, 63, 64], ["Cristovam", "LE", 1999.5, 61, 63], ["Rick", "PE", 1999, 61, 69]],
    "chapecoense": [["Gustavo Campanharo", "VOL", 1992, 73, 73], ["Maurício Ramos", "ZAG", 1990.5, 68, 68], ["Régis Giacomin", "MC", 1993.5, 65, 65], ["Tharlis", "VOL", 1998, 64, 67], ["Dalberto", "PE", 1999.5, 62, 67], ["Vini Locatelli", "MEI", 1998, 62, 64], ["Ronei", "LD", 1997, 59, 64]],
    "fortaleza": [["Felipe", "VOL", 1992.5, 71, 71], ["Felipe Pires", "PE", 1995, 69, 77], ["Bruno Melo", "LE", 1992, 67, 69], ["Júnior Santos", "PD", 1994, 65, 75], ["Quintero", "ZAG", 1995, 65, 70], ["Max Walef", "GOL", 1993, 64, 64], ["Mariano Vázquez", "MEI", 1992, 63, 63], ["Marlon Adriano", "VOL", 1992.5, 62, 66], ["Romero", "VOL", 1990, 59, 59], ["Diguinho", "ZAG", 1997.5, 57, 58], ["Gustavo Coutinho", "PE", 1997.5, 57, 59]],
    "csa": [["Dawhan", "VOL", 1991.5, 69, 70], ["Luciano Castán", "ZAG", 1989, 68, 68], ["Rafinha Machado", "LD", 1992.5, 68, 68], ["Didira", "VOL", 1989.5, 66, 66], ["Gerson Ferreira", "ZAG", 1990.5, 66, 66], ["Madson Formagini", "MEI", 1986, 66, 66], ["Jean Cléber", "VOL", 1990, 64, 64], ["Bustamante", "PE", 1996.5, 63, 65], ["Cassiano Moreira", "CA", 1993.5, 63, 63], ["Celsinho", "LD", 1992.5, 63, 63], ["Gamarra Varela", "PE", 1990.5, 63, 63], ["Alisson Safira", "CA", 1995, 62, 68], ["Fabrício Barros", "GOL", 1986, 61, 61], ["Victor Paraíba", "PD", 1997.5, 61, 64], ["Jarro Pedroso", "CA", 1997.5, 60, 63], ["Leandro Souza", "ZAG", 1986, 60, 60], ["Lucas Dias", "ZAG", 1997.5, 59, 60], ["Warley", "LD", 1989.5, 58, 61], ["Bruno Alves", "CA", 1992.5, 56, 56], ["Jhon Cley", "MEI", 1994, 49, 69], ["Mauro Silva", "MEI", 1994, 47, 47], ["Lohan", "PD", 1999.5, 46, 50], ["Igo Gabriel", "GOL", 2001, 44, 55]]
  },
  2020: {
    "fluminense": [["Michel Araújo", "VOL", 1996, 75, 75], ["Biel", "PE", 2001, 71, 74], ["Luiz Henrique", "PD", 2001, 71, 86], ["Martinelli", "VOL", 2001, 68, 80], ["John Kennedy", "CA", 2002, 65, 78], ["Fernando Pacheco", "PE", 1999, 64, 68], ["André", "VOL", 2001, 63, 85], ["Samuel Silva", "CA", 2000.5, 63, 63], ["Wisney", "LE", 1996.5, 62, 62], ["Pedro Rangel", "GOL", 2e3, 60, 72], ["Nascimento", "VOL", 2000.5, 59, 63], ["Daniel Castro", "LE", 2000.5, 57, 57], ["João Lopes", "GOL", 1996, 49, 50]],
    "atletico-mg": [["Junior Alonso", "ZAG", 1993, 83, 84], ["Savarino", "MEI", 1996, 79, 83], ["Alan Franco", "MC", 1998, 77, 83], ["Bueno", "ZAG", 1995, 74, 74], ["Mariano", "LD", 1986, 74, 74], ["Zaracho", "VOL", 1998, 74, 84], ["Júnior Santos", "GOL", 1999.5, 73, 75], ["Jean Batista", "GOL", 2000.5, 72, 78], ["Rubens Dias", "LE", 2001, 72, 80], ["Borrero", "MEI", 2002, 65, 76], ["Sávio", "PD", 2004, 65, 86], ["Gustavo Henrique", "ZAG", 1999, 63, 65], ["Calebe", "VOL", 2e3, 62, 72], ["Luiz Filipe", "VOL", 2001, 57, 59], ["Matheus Mendes", "GOL", 1999, 57, 68], ["Guilherme Santos", "PE", 1999.5, 54, 57], ["Samuel Toscas", "LD", 2000.5, 48, 51]],
    "gremio": [["Churín", "CA", 1989, 77, 77], ["Heitor Marinho", "ZAG", 1998.5, 72, 76], ["Pinares", "MEI", 1991, 72, 72], ["Vanderson", "LD", 2001, 69, 84], ["Victor Bobsin", "VOL", 1999.5, 63, 65], ["Fabri", "PE", 2e3, 60, 64], ["Fernando Henrique", "VOL", 2001, 60, 62], ["Rildo Amorim", "CA", 2e3, 60, 60], ["Pedro Lucas", "VOL", 2002, 52, 66]],
    "sao-paulo": [["Galeano", "MEI", 2e3, 60, 70]],
    "corinthians": [["Guilherme Castellani", "GOL", 1998.5, 75, 77], ["Cantillo", "VOL", 1993, 72, 75], ["Gustavo Mantuan", "MC", 2001, 67, 80], ["Davó", "CA", 1999, 65, 66], ["Xavier Almeida", "VOL", 1992.5, 63, 63], ["Matheus Araújo", "MEI", 2002, 62, 66], ["Luis Mandaca", "VOL", 2001, 61, 71], ["Matheus Donelli", "GOL", 2002, 61, 69], ["Raul Gustavo", "ZAG", 1999, 61, 74], ["Cauê Vinicius", "CA", 2000.5, 60, 61], ["Ruan Oliveira", "MC", 2e3, 60, 61], ["Felipe Augusto", "PD", 1992, 58, 61], ["Gabriel Pereira", "PD", 2001, 58, 71]],
    "vasco": [["Cano", "CA", 1988, 82, 82], ["Benítez", "MEI", 1994, 78, 78], ["Léo Gil", "VOL", 1991, 72, 72], ["Neto Borges", "LE", 1996, 70, 72], ["Cayo Tenório", "LE", 1994.5, 69, 69], ["Jadson Morais", "ZAG", 1995.5, 69, 69], ["Juninho Silva", "MC", 1996.5, 68, 68], ["Léo Matos", "LD", 1986, 68, 68], ["Gustavo Torres", "PD", 1996, 67, 68], ["Marcelo Alves", "ZAG", 1990.5, 66, 66], ["Ygor Catatau", "CA", 1995, 66, 66], ["Vinícius Paiva", "CA", 1990.5, 65, 65], ["Andrey Santos", "MC", 2004, 63, 86], ["Nathan Santos", "VOL", 2001, 61, 66], ["Caio Lopes", "VOL", 1998.5, 59, 61]],
    "botafogo": [["Matheus Babi", "CA", 1997, 76, 76], ["Pedro Raul", "CA", 1996, 75, 77], ["Kalou", "PD", 1985, 74, 74], ["Honda", "MC", 1986, 72, 72], ["Vitinho", "PE", 2000.5, 68, 74], ["Rentería", "VOL", 1995, 67, 67], ["Rafael Navarro", "CA", 2e3, 65, 71], ["Éber Bessa", "MC", 1999.5, 64, 68], ["Barrandeguy", "LD", 1990.5, 63, 63], ["Lecaros", "PD", 1999, 63, 66], ["Luiz Otávio", "MC", 1989.5, 63, 63], ["Kayque", "VOL", 2e3, 62, 66], ["Hugo Ferreira", "LE", 2001, 60, 72], ["Cesinha", "MEI", 2000.5, 59, 61], ["Davi Araújo", "CA", 1999, 59, 59], ["Del Piage", "VOL", 1999.5, 59, 67], ["Matheus Nascimento", "CA", 2004, 59, 71], ["Ênio", "PE", 2001, 58, 66], ["David Sousa", "ZAG", 1999.5, 56, 59]],
    "santos": [["Paulo Mazoti", "GOL", 1998.5, 75, 76], ["Derick", "ZAG", 1999.5, 73, 78], ["Renyer", "PE", 1998.5, 73, 76], ["Wellington Tim", "ZAG", 1998.5, 73, 76], ["Vinícius Balieiro", "VOL", 1999, 69, 69], ["Laércio Soldá", "ZAG", 1994.5, 68, 68], ["Kevin Malthus", "MC", 2003, 65, 73], ["Marcos Leonardo", "CA", 2003, 65, 82], ["Mikael Doka", "LD", 2e3, 63, 69], ["Gabriel Pirani", "MEI", 2002, 60, 71], ["Fernando Pileggi", "LE", 2000.5, 59, 61], ["Ângelo", "PD", 2004, 59, 74], ["Andrey Quintino", "PD", 1998.5, 39, 42]],
    "internacional": [["Saravia", "LD", 1993, 85, 85], ["Abel Hernández", "PE", 1990, 78, 78], ["Caio Vidal", "PD", 1994.5, 74, 74], ["Emerson Júnior", "GOL", 1999.5, 73, 74], ["Maxi Zalazar", "CA", 1999.5, 73, 74], ["Musto", "VOL", 1987, 73, 73], ["Nicolas Morsch", "MEI", 1999.5, 73, 78], ["Leandro Fernández", "CA", 1991, 72, 72], ["Tiago Barbosa", "ZAG", 1999.5, 72, 76], ["Matheus Jussa", "VOL", 1996, 67, 74], ["Praxedes", "MC", 2002, 66, 75], ["Vinicius Tobias", "LD", 2004, 65, 86], ["Guilherme Pato", "PD", 2000.5, 64, 66], ["Léo Ferreira", "CA", 2000.5, 64, 67], ["Mazetti", "LE", 1998.5, 63, 65], ["Léo Borges", "LE", 1998.5, 60, 60], ["Vinícius Mello", "CA", 2000.5, 60, 61], ["Pedro Henrique", "ZAG", 1998.5, 59, 59]],
    "flamengo": [["Isla", "LD", 1988, 80, 80], ["Natan", "ZAG", 2001, 72, 82], ["Richard Ríos", "VOL", 2e3, 71, 82], ["Yuri de Oliveira", "VOL", 1999.5, 71, 75], ["João Gomes", "VOL", 2001, 69, 84], ["Guilherme Bala", "CA", 2001, 68, 70], ["João Fernando", "GOL", 2000.5, 68, 73], ["Matheuzinho", "LD", 2e3, 68, 81], ["Otávio Silva", "ZAG", 2002, 66, 73], ["Lázaro", "CA", 2002, 63, 74], ["Thiaguinho", "CA", 2000.5, 63, 65], ["Gabriel Barros", "MEI", 2001, 56, 58], ["Gabriel Noga", "ZAG", 2000.5, 56, 60], ["Daniel Cabral", "VOL", 2002, 44, 54]],
    "coritiba": [["Sabino Monteiro", "ZAG", 1996, 77, 77], ["Mattheus", "MEI", 1994, 72, 80], ["Maílton", "LD", 1998, 66, 77], ["Natanael Moreira", "LD", 2002, 66, 75], ["Cerutti", "PD", 1992, 65, 65], ["Igor Jesus", "CA", 2001, 65, 82], ["Marcão", "GOL", 2000.5, 65, 72], ["Matheus Bueno", "MC", 1998, 65, 65], ["Luiz Henrique", "MEI", 1992.5, 64, 64], ["Patrick Vieira", "LE", 1994.5, 64, 64], ["Rodrigo Muniz", "CA", 2001, 64, 79], ["Brayan Lucumí", "CA", 1989.5, 63, 63], ["Wanderley", "CA", 1988, 62, 62], ["Arthur Bittencourt", "GOL", 1999.5, 60, 62], ["Henrique Vermudt", "VOL", 1998.5, 60, 62], ["Guilherme Biro", "LE", 1998.5, 58, 63], ["Pablo Thomaz", "CA", 1999, 58, 58], ["Wellissol", "PD", 1998.5, 58, 60], ["Biel", "VOL", 1999.5, 57, 60], ["Cristiano Robert", "PE", 1999.5, 57, 57], ["Marcio Silva", "ZAG", 2001, 56, 64], ["Nathan Fogaça", "CA", 1999, 56, 68], ["João Vitor", "PE", 2000.5, 55, 58], ["Ângelo Chaves", "LD", 1999.5, 55, 58], ["Rodolfo Filemon", "ZAG", 1994, 52, 52], ["Diego Monteiro", "GOL", 2e3, 32, 35]],
    "bahia": [["Mateus Claus", "GOL", 1994, 69, 69], ["Gabriel Novaes", "CA", 1999, 68, 68], ["Juan Ramírez", "MEI", 1997, 68, 68], ["Matheus Bahia", "LE", 1999, 66, 77], ["Thiago Andrade", "PE", 2e3, 64, 65], ["Saldanha", "CA", 1999, 63, 73], ["Luiz Felipe", "VOL", 2000.5, 58, 63], ["Marcelo Ryan", "CA", 2000.5, 58, 65], ["Patrick de Lucca", "VOL", 2e3, 57, 68], ["Caio Mello", "MEI", 1999, 52, 58], ["Fabrício Oliveira", "GOL", 2e3, 51, 56]],
    "sport": [["Betinho", "VOL", 1992.5, 69, 69], ["Ricardinho", "MEI", 1992.5, 67, 67], ["Pedrão", "ZAG", 1999.5, 66, 68], ["Luciano Juba", "LE", 1999, 65, 84], ["Ewerthon", "LD", 2e3, 64, 65], ["Maxwell Lima", "PE", 2000.5, 61, 67], ["João Igor", "VOL", 1996, 60, 60], ["Philip", "VOL", 1998.5, 58, 60], ["Gustavo Silva", "MEI", 2002, 57, 66], ["Rafael Luiz", "LE", 1999.5, 57, 68], ["Ronaldo Silva", "CA", 1992.5, 55, 55], ["Carlos Eduardo", "GOL", 1998.5, 54, 55], ["Ítalo", "MEI", 1998.5, 53, 54]],
    "palmeiras": [["Viña", "LE", 1997, 80, 83], ["Patrick de Paula", "VOL", 1999, 76, 76], ["Kuscevic", "ZAG", 1996, 75, 80], ["Wesley Silva", "PE", 1999, 75, 78], ["Alan Empereur", "ZAG", 1994, 70, 70], ["Caio Cunha", "VOL", 1998.5, 70, 71], ["Danilo Oliveira", "VOL", 2001, 69, 86], ["Ramon César", "VOL", 1999.5, 69, 73], ["Breno Lopes", "MEI", 1996, 68, 76], ["Hugo Quintana", "MC", 2001, 66, 71], ["Mateus Mendes", "GOL", 2000.5, 66, 68], ["Vitinho Mafra", "VOL", 1999.5, 66, 70], ["Henri", "ZAG", 2000.5, 65, 70], ["Marino Hinestroza", "MEI", 2002, 62, 75], ["Renan Silva", "ZAG", 2002, 62, 72], ["Gustavo Garcia", "LE", 1999.5, 61, 67], ["Marcelinho", "PE", 2002, 61, 66], ["Pedro Acácio", "PD", 2002, 59, 66], ["Pedro Bicalho", "VOL", 2001, 59, 66], ["Vanderlan", "LE", 2002, 59, 73]],
    "atletico-go": [["Matheuzinho", "MEI", 1996.5, 69, 69], ["Pereira", "ZAG", 1993.5, 68, 68], ["Wellington Rato", "VOL", 1992, 68, 71], ["Henry Vaca", "MEI", 1998, 66, 81], ["Luan Sales", "LD", 1999.5, 64, 68], ["Lucas Oliveira", "ZAG", 1996, 64, 71], ["Michel Sousa", "ZAG", 1998.5, 63, 65], ["Carlos Henrique", "LE", 2000.5, 61, 64], ["Leonardo Bezerra", "GOL", 1999.5, 61, 63], ["Ronald Martins", "PD", 2000.5, 61, 68], ["Vitor Leque", "PE", 1998.5, 60, 60], ["Luiz Henrique", "LE", 1998, 52, 65], ["Gabriel Bernard", "GOL", 2000.5, 47, 52]],
    "goias": [["Daniel Bessa", "MC", 1991.5, 70, 70], ["Sandro", "VOL", 1989, 69, 69], ["Keko", "PD", 1992, 63, 63], ["Alyson Motta", "PD", 1999.5, 62, 65], ["Ignacio Jara", "MEI", 1996, 62, 69], ["Lincon", "VOL", 2000.5, 62, 68], ["Márcio Silva", "GOL", 2000.5, 62, 68], ["Pintado", "LE", 1997, 62, 66], ["Rodrigues", "LD", 1999.5, 61, 65], ["Henrique Lordelo", "MEI", 2e3, 60, 60], ["Taylon", "LE", 1998.5, 60, 61], ["Pedro Marinho", "PD", 1999.5, 57, 62], ["Vidal", "LE", 2000.5, 56, 58], ["Da Silva", "ZAG", 2000.5, 55, 58], ["Gustavinho", "LD", 1999.5, 55, 60], ["João Marcos", "PD", 1999.5, 55, 56], ["Quevedo", "CA", 1997, 55, 68], ["Sandrinho", "CA", 2000.5, 54, 57], ["Nathan Silva", "MEI", 2000.5, 52, 55]],
    "athletico-pr": [["Fernando Canesin", "MEI", 1992, 68, 68], ["Alvarado", "VOL", 1997.5, 67, 67], ["Jajá", "PE", 1999.5, 65, 67], ["Léo Linck", "GOL", 2001, 62, 71], ["Rokenedy", "GOL", 2000.5, 62, 67], ["Luan Patrick", "ZAG", 2002, 61, 69], ["João Victor", "LD", 1999.5, 59, 62], ["Mycael", "GOL", 2004, 57, 72], ["Julimar", "PE", 2001, 56, 71]],
    "ceara": [["Cléber", "CA", 1996, 77, 77], ["Mateus Gonçalves", "PD", 2005, 70, 70], ["Vitor Jacaré", "VOL", 1999, 68, 68], ["Saulo Mineiro", "PE", 1997, 67, 73], ["Gabriel Lacerda", "ZAG", 1999, 66, 68], ["Alyson Neves", "LE", 1998.5, 65, 65], ["Kelvyn", "LE", 1990.5, 64, 67], ["Pedro Naressi", "VOL", 1998, 63, 69], ["Buiú", "LE", 1999.5, 61, 63], ["Geovane Silva", "VOL", 1998.5, 58, 58], ["Marthã", "VOL", 1998.5, 57, 59], ["Cristiano Oliveira", "PE", 2000.5, 55, 56]],
    "bragantino": [["Ligger", "ZAG", 1988, 72, 72], ["Ricardo Ryller", "VOL", 1994, 72, 74], ["Bruno Tubarão", "LD", 1995, 70, 70], ["Luis Phelipe", "PE", 2001, 68, 74], ["Hurtado", "CA", 2e3, 67, 79], ["Realpe", "ZAG", 2001, 65, 81], ["Cuello", "MEI", 2e3, 64, 80], ["Alex Alves", "GOL", 1986, 63, 63], ["Robinho", "PD", 2000.5, 62, 64], ["Haydar", "ZAG", 1998.5, 61, 62], ["Chrigor", "CA", 2000.5, 60, 64], ["Weverson", "LE", 2e3, 56, 66], ["Guilherme Lopes", "LE", 2002, 55, 69]],
    "fortaleza": [["Ronald Lopes", "VOL", 1993.5, 66, 68], ["Fragapane", "CA", 1993, 63, 66], ["Luiz Henrique", "VOL", 1999, 62, 65], ["Edson Cariús", "CA", 1988, 61, 61], ["Igor Torres", "CA", 2e3, 60, 68], ["João Paulo", "ZAG", 1997, 59, 66], ["Tiago Orobó", "PD", 2000.5, 59, 63], ["Pablo Gabriel", "VOL", 1998.5, 58, 59], ["Kennedy Almeida", "GOL", 2000.5, 53, 58], ["Sammuel", "MEI", 1999.5, 53, 57]]
  },
  2021: {
    "fluminense": [["Arias", "MEI", 1997, 74, 87], ["Bobadilla", "CA", 1987, 71, 71], ["Jefté", "LE", 2003, 65, 72], ["Wallace Madeira", "VOL", 1999.5, 65, 68], ["Kayky", "PD", 2003, 64, 69], ["Gustavo Apis", "VOL", 2001.5, 58, 59], ["João Neto", "CA", 2003, 58, 58], ["Matheus Martins", "PE", 2003, 58, 76], ["Alexandre Jesus", "CA", 2001, 56, 60], ["Rafael Ribeiro", "ZAG", 1999.5, 54, 54]],
    "atletico-mg": [["Hulk", "CA", 1986, 88, 88], ["Nacho Fernández", "MEI", 1990, 82, 82], ["Diego Costa", "CA", 1988, 80, 80], ["Micael", "ZAG", 2e3, 65, 75], ["Felipe Felício", "CA", 2002, 62, 68], ["Echaporã", "PD", 2000.5, 61, 65], ["Rômulo Pereira", "ZAG", 2004, 57, 67]],
    "gremio": [["Villasanti", "VOL", 1997, 78, 83], ["Douglas Costa", "PD", 1990, 77, 77], ["Campaz", "PE", 2e3, 70, 78], ["Gabriel Grando", "GOL", 2e3, 70, 73], ["Ricardinho", "CA", 1997.5, 70, 70], ["Adriel Vasconcelos", "GOL", 2001, 64, 65], ["Elias Manoel", "CA", 2001, 62, 66], ["Mateus Sarará", "VOL", 2000.5, 58, 58], ["Felipe Scheibig", "GOL", 1999.5, 54, 57]],
    "sao-paulo": [["Miranda", "ZAG", 1984, 77, 77], ["Rigoni", "CA", 1993, 76, 76], ["Eder", "CA", 1986, 73, 73], ["Caio Matheus", "PD", 2001.5, 71, 74], ["Gabriel Perdomo", "VOL", 1997, 70, 79], ["Marquinhos", "PD", 2003, 68, 86]],
    "corinthians": [["Willian", "PE", 1988, 80, 80], ["Matheus Alexandre", "LD", 1999, 73, 73], ["Reginaldo Nunes", "LE", 2000.5, 72, 74], ["Adson", "PD", 2e3, 71, 76], ["Du Queiroz", "MC", 2e3, 68, 80], ["Guilherme Biro", "LE", 2004, 64, 69], ["Rodrigo Varanda", "PD", 2003, 59, 59], ["Belezi", "ZAG", 2003, 58, 72]],
    "santos": [["Velázquez", "ZAG", 1994, 77, 80], ["Léo Baptistão", "PE", 1992, 72, 75], ["Danilo Boza", "ZAG", 1998, 69, 72], ["Kaiky", "ZAG", 2004, 66, 70], ["Vinícius Zanocelo", "VOL", 2001, 66, 73], ["Robson Reis", "ZAG", 2000.5, 63, 68], ["Lacava", "PD", 1999.5, 62, 62], ["Alex Nascimento", "LE", 2006, 61, 67], ["Diógenes", "GOL", 2001, 53, 67]],
    "internacional": [["Taison", "PE", 1988, 77, 77], ["Mercado", "ZAG", 1987, 74, 74], ["Gustavo Maia", "MEI", 2001, 69, 69], ["Palacios Núñez", "CA", 2e3, 69, 79], ["Matheus Cadorini", "CA", 2002, 64, 64], ["Anthoni", "GOL", 2002, 63, 70], ["Juan Cuesta", "MC", 2001.5, 62, 65], ["Thauan Lara", "MEI", 2001.5, 56, 60], ["Vitor Hugo", "GOL", 2001.5, 53, 58]],
    "flamengo": [["Andreas Pereira", "MC", 1996, 83, 87], ["David Luiz", "ZAG", 1987, 79, 79], ["Matheus Cunha", "GOL", 2001, 71, 76], ["Wesley", "LD", 2003, 67, 84], ["Matheus França", "MEI", 2004, 65, 77], ["André Luiz", "ZAG", 1980, 63, 63], ["Werton", "LD", 1999.5, 62, 65], ["Cleiton Santana", "ZAG", 2003, 61, 75], ["Mateusão", "CA", 2000.5, 58, 60], ["Ryan Luka", "CA", 2003, 38, 49]],
    "bahia": [["Conti", "ZAG", 1994, 76, 79], ["Rodallega", "CA", 1985, 74, 74], ["Raí Nascimento", "CA", 1998, 70, 70], ["Óscar Ruíz", "PE", 1994.5, 67, 70], ["Isnaldo", "PE", 1991.5, 66, 66], ["Luizão", "VOL", 1993.5, 66, 66], ["Maycon Douglas", "PD", 1998.5, 66, 66], ["Raniele", "VOL", 1996, 65, 77], ["Raí Soares", "PE", 2001.5, 65, 69], ["Ronaldo César", "PE", 1993.5, 61, 61], ["Pablo Roberto", "MEI", 1999, 58, 64]],
    "sport": [["Hayner", "LD", 1995, 70, 70], ["Marcelo Ajul", "ZAG", 1999.5, 59, 61], ["Pedro Victor", "ZAG", 2000.5, 59, 61], ["Maxwell", "CA", 2001.5, 58, 62], ["Flávio Souza", "CA", 2000.5, 56, 58], ["Victor Gabriel", "ZAG", 2004, 52, 70], ["Juan Xavier", "VOL", 2002, 48, 48]],
    "palmeiras": [["Piquerez", "LE", 1998, 75, 83], ["Newton Richards", "CA", 2001, 67, 71], ["Lucas Freitas", "ZAG", 2001, 65, 67], ["Michel Santos", "ZAG", 2000.5, 65, 66], ["Vitor Hugo", "PE", 1999.5, 65, 65], ["Giovani", "CA", 2004, 64, 70], ["Kaique", "GOL", 2003, 64, 70], ["Kevin Macedo", "PE", 2003, 63, 72], ["Lucas Sena", "LE", 2000.5, 63, 68], ["Naves", "ZAG", 2002, 63, 72], ["Fabinho", "VOL", 2002, 61, 70], ["Jhon Jhon", "MEI", 2002, 59, 85]],
    "atletico-go": [["Montenegro", "CA", 1991.5, 66, 66], ["Isaac Valença", "MEI", 1999.5, 64, 65], ["Breno Boeno", "GOL", 2001.5, 61, 63], ["Lucão", "CA", 1993.5, 61, 61], ["André Lima", "VOL", 1999.5, 60, 63], ["Jean Carlos", "PD", 2001.5, 60, 63]],
    "athletico-pr": [["Renan Viana", "PE", 1999.5, 67, 69], ["João Pedro", "VOL", 1999.5, 66, 67], ["Nicolás Hernández", "ZAG", 1998, 64, 69], ["Pedrinho", "LE", 2002, 64, 80], ["Jader", "PE", 1994.5, 63, 63], ["Leonardo Ataíde", "LE", 2001.5, 62, 68], ["Rômulo Cruz", "VOL", 2002, 62, 80], ["Daniel Cruz", "CA", 2001.5, 61, 61], ["Vinicius Kauê", "LE", 2003, 60, 60], ["Juninho", "VOL", 2001.5, 59, 62], ["Pierre Santos", "MC", 2002, 58, 71], ["Emersonn", "CA", 2004, 57, 67], ["João Vialle", "ZAG", 2000.5, 56, 56], ["Kleiton", "MEI", 1999, 56, 58]],
    "america-mg": [["Marlon Nascimento", "LE", 1994, 75, 75], ["Alê", "VOL", 1990, 73, 73], ["Fabrício Daniel", "PD", 1997, 71, 71], ["Zárate", "CA", 1987, 70, 70], ["Anderson Jesus", "ZAG", 1992.5, 68, 68], ["Kevyn", "MC", 1999.5, 64, 67], ["Airton Moraes", "GOL", 1994, 63, 66], ["Marcelo Toscano", "CA", 1985, 63, 63], ["Robson Nascimento", "GOL", 1999.5, 63, 66], ["Felipe Siedekum", "ZAG", 2001, 62, 65], ["Geovane Nascimento", "MEI", 1999.5, 61, 64], ["Carlos Alberto", "PD", 2002, 60, 68], ["Gustavo Marques", "ZAG", 2001, 60, 80], ["Cássio Costa", "GOL", 2001.5, 59, 64], ["Gustavinho", "VOL", 2001, 59, 63], ["Vitor Hugo Oliveira", "LD", 2001.5, 59, 64], ["Kawê", "CA", 2001.5, 58, 58], ["Júlio", "LE", 2003, 57, 65], ["Léo Lang", "GOL", 1998, 52, 53], ["Zé Vitor", "ZAG", 2000.5, 52, 55]],
    "ceara": [["Igor Inocêncio", "LE", 1991.5, 67, 67], ["Airton Moisés", "PE", 1993.5, 63, 66], ["João Victor", "VOL", 2004, 63, 69], ["Gabriel Santos", "PE", 1999, 62, 68], ["Wendson", "PE", 1999.5, 60, 63], ["Hélio", "PE", 2001.5, 57, 60], ["Davi Schneider", "GOL", 2002, 35, 41]],
    "bragantino": [["Emiliano Martínez", "VOL", 1999, 71, 79], ["Cristiano Nogueira", "VOL", 2e3, 63, 68], ["Gonzalo", "CA", 2000.5, 61, 66], ["Bruninho", "PE", 2003, 60, 67], ["Luciano Santos", "MC", 2000.5, 60, 64], ["Maycon Azevedo", "GOL", 2000.5, 56, 58]],
    "chapecoense": [["Anderson Leite", "ZAG", 1993, 69, 69], ["João Paulo", "GOL", 2001, 62, 67], ["Foguinho", "MEI", 2e3, 60, 64], ["Rodrigo Silva", "PE", 1997.5, 60, 60], ["Denner Melz", "VOL", 1999, 59, 65], ["Jordan", "ZAG", 1994.5, 59, 59], ["Marquinho", "MC", 1999.5, 56, 58], ["Arthur Vanzela", "VOL", 1999.5, 55, 57], ["Guedes", "VOL", 2001.5, 54, 61], ["Vitor Becker", "ZAG", 2001, 54, 55], ["Felipe Vasconcelos", "LE", 2001, 52, 52], ["Ryan Santos", "LE", 1999.5, 52, 54], ["Tiago Cóser", "ZAG", 2004, 52, 72], ["Mancha", "LE", 2000.5, 51, 59], ["Alan Grafite", "CA", 1998, 45, 65]],
    "fortaleza": [["Henríquez", "CA", 1994, 72, 75], ["Depietri", "PE", 2001.5, 59, 61]],
    "cuiaba": [["Camilo Reijers", "VOL", 1999, 71, 80], ["Rafael Gava", "MC", 1993, 71, 71], ["Cabrera", "MEI", 1994.5, 65, 65], ["Jenison", "PD", 1994.5, 65, 65], ["Felipe Marques", "PD", 1996.5, 63, 64], ["Max Silva", "MEI", 2001, 60, 66], ["Joaquim", "ZAG", 1998, 58, 76], ["Rikelme", "LD", 1999.5, 52, 66], ["Gustavo Nescau", "CA", 2000.5, 50, 60], ["Lucas Cardoso", "MEI", 2000.5, 50, 58], ["Everton Sena", "ZAG", 2001.5, 41, 45]],
    "juventude": [["Sorriso", "PE", 2001, 71, 71], ["Paulo Henrique", "LD", 1996, 68, 80], ["Nico Castillo", "PD", 1993, 67, 67], ["Marcelo Carné", "GOL", 1990, 66, 66], ["Didi", "ZAG", 1997.5, 65, 65], ["Renan Bressan", "MC", 1988, 60, 60], ["Kelvi", "MEI", 1999.5, 50, 55], ["Dudu", "LD", 2000.5, 48, 53], ["William Assmann", "GOL", 2000.5, 47, 50], ["Samuel Deuner", "GOL", 2e3, 35, 40]]
  },
  2022: {
    "fluminense": [["Gustavo Ramalho", "GOL", 2000.5, 78, 79], ["Jhonny", "LE", 2001.5, 76, 79], ["Cristiano Silva", "PE", 1993, 74, 74], ["Alan", "PD", 1989, 73, 73], ["Pineida", "LE", 1992, 71, 71], ["Cipriano", "ZAG", 2002, 63, 64], ["Alexsander Christian", "VOL", 2003, 60, 76]],
    "atletico-mg": [["Pavón", "PD", 1996, 75, 79], ["Godín", "ZAG", 1986, 73, 73], ["Fábio Gomes", "CA", 1997, 67, 71], ["Yan Phillipe", "VOL", 2000.5, 63, 65], ["Gabriel Delfim", "GOL", 2002, 57, 69]],
    "sao-paulo": [["Ferraresi", "ZAG", 1998, 76, 86], ["Nahuel Bustos", "PE", 1998, 75, 86], ["Galoppo", "ZAG", 1999, 71, 71], ["Pablo Maia", "VOL", 2002, 71, 79], ["Andrés", "VOL", 1998, 69, 74], ["Lucas Beraldo", "ZAG", 2003, 66, 86], ["André Anderson", "MEI", 1999, 65, 65], ["João Moreira", "LD", 2004, 65, 67], ["Luizão Silva", "ZAG", 1993.5, 65, 65], ["Rodriguinho", "MEI", 2004, 60, 73], ["Young", "GOL", 2002, 52, 64]],
    "corinthians": [["Fausto Vera", "VOL", 2e3, 78, 78], ["Rafael Ramos", "LD", 1995, 78, 78], ["Júnior Moraes", "CA", 1987, 72, 72], ["Breno Bidon", "MC", 2005, 67, 82], ["Robert Renan", "ZAG", 2003, 65, 79], ["Giovane", "CA", 2003, 62, 72], ["Arthur Sousa", "CA", 2003, 61, 61], ["Wesley Teixeira", "PE", 2005, 60, 77], ["Léo Maná", "LD", 2004, 59, 61]],
    "botafogo": [["Tiquinho Soares", "CA", 1991, 80, 80], ["Erison", "CA", 1999, 79, 79], ["Eduardo Alves", "MEI", 1989, 78, 78], ["Gabriel Pires", "VOL", 1993, 77, 77], ["Victor Sá", "PE", 1994, 76, 77], ["Marçal", "LE", 1989, 75, 75], ["Jeffinho", "PE", 1999, 74, 74], ["Luís Oyama", "VOL", 1997, 74, 74], ["Chay", "PE", 1990, 73, 73], ["Kawan Moraes", "ZAG", 2000.5, 70, 71], ["Lucas Piazon", "MEI", 1994, 70, 70], ["Jacob Montes", "CA", 1998, 67, 80], ["Gustavo Sauer", "PD", 1993, 66, 67], ["Mezenga", "ZAG", 2002.5, 66, 71], ["Douglas Borges", "GOL", 2002.5, 63, 63], ["DG", "LD", 2000.5, 55, 58], ["Vitor Marinho", "LD", 2001, 46, 46]],
    "santos": [["Rodrigo Fernández", "LD", 1996.5, 73, 73], ["Jhojan Julio", "MEI", 1998, 72, 78], ["Lucas Pires", "LE", 2001, 72, 72], ["Bryan Angulo", "CA", 1995, 71, 74], ["Lucas Barbosa", "MEI", 2001, 71, 80], ["Carabajal", "VOL", 1991, 68, 68], ["Rwan Cruz", "CA", 2004, 68, 69], ["Bruno Oliveira", "MEI", 1999.5, 67, 67], ["Miguelito", "MEI", 2004, 64, 88], ["Weslley Patati", "PD", 2003, 63, 70], ["Jair Paula", "VOL", 2005, 62, 82], ["Kevyson", "LE", 2004, 62, 62], ["Ed Carlos", "MEI", 2001, 59, 67]],
    "internacional": [["Bustos", "LD", 1996, 77, 77], ["Alemão", "LD", 1992, 76, 76], ["Carlos de Pena", "VOL", 1992, 76, 76], ["Pedro Henrique", "PE", 1990, 75, 75], ["Wanderson Campos", "PD", 1994, 72, 75], ["Wesley Moraes", "CA", 1996, 68, 80], ["Matheus Dias", "VOL", 2002, 58, 68], ["Estevão Oliveira", "MEI", 2002, 56, 56]],
    "flamengo": [["Vidal", "VOL", 1987, 80, 80], ["Varela", "LD", 1993, 75, 75], ["Erick Pulgar", "VOL", 1994, 73, 76], ["Victor Hugo", "MC", 2004, 72, 79], ["Bruno Guimarães", "GOL", 2001.5, 71, 76], ["Pedrinho Martins", "PD", 1998, 71, 71], ["Zé Welinton", "LD", 2002.5, 68, 74], ["Kayke David", "VOL", 2000.5, 61, 65], ["Igor Jesus", "VOL", 2003, 60, 72], ["Petterson", "MEI", 2004, 59, 70], ["Marcos Paulo", "ZAG", 2003, 58, 72], ["Matheus Gonçalves", "MEI", 2005, 58, 73]],
    "coritiba": [["Alef Manga", "PE", 1994, 81, 81], ["Igor Paixão", "PE", 2e3, 81, 84], ["Gabriel Ferreira", "GOL", 1992, 76, 76], ["Guillermo Santos", "ZAG", 1991.5, 73, 73], ["Adrián Martínez", "CA", 1992, 71, 71], ["Galarza", "VOL", 2002, 70, 80], ["Trindade Flores", "VOL", 1994.5, 70, 70], ["Chancellor", "LE", 1995.5, 69, 69], ["Hernán Pérez", "PD", 1989, 69, 69], ["Val", "VOL", 1997, 69, 69], ["Bernardo Lemes", "VOL", 1999.5, 66, 67], ["Juan Díaz", "VOL", 1991.5, 66, 66], ["Zé Hugo", "VOL", 1999, 65, 65], ["Diego Porfirio", "LE", 2002.5, 64, 70], ["Kaio César", "PD", 2004, 63, 78], ["Edson Carioca", "CA", 1998, 61, 70], ["Nathan Mendes", "LD", 2002, 60, 69], ["Rafael William", "GOL", 2001, 59, 59], ["Thalisson Gabriel", "ZAG", 2002, 59, 62], ["Luizão", "CA", 2003, 44, 65]],
    "palmeiras": [["Flaco López", "PD", 2e3, 74, 87], ["Atuesta", "CA", 1997, 71, 75], ["Endrick", "CA", 2006, 71, 87], ["Merentiel", "CA", 1996, 71, 74], ["Bruno Tabata", "PD", 1997, 69, 71]],
    "atletico-go": [["Kelvin Santos", "CA", 1998.5, 66, 66], ["Rhaldney", "MC", 1998, 63, 67], ["Camutanga", "ZAG", 1993, 62, 65], ["Lucas Lima", "VOL", 2e3, 57, 63], ["Lucas Gazal", "ZAG", 1999, 56, 72]],
    "goias": [["Diego Ibrahim", "VOL", 1993.5, 76, 76], ["Dadá Belmonte", "PE", 1996.5, 72, 72], ["Sidnei", "ZAG", 1989, 70, 70], ["Danilo Cardoso", "ZAG", 2002.5, 69, 76], ["Nicolas Johann", "CA", 1996.5, 69, 69], ["Reginaldo Moreira", "CA", 2001.5, 65, 69], ["Maguinho", "LD", 1992, 64, 64], ["Juan Tavares", "LE", 2002, 63, 63], ["Luan Dias", "MEI", 1997, 63, 63], ["Pedrinho", "VOL", 2004, 62, 62], ["Yan Souto", "LD", 2001, 62, 66], ["Hugo Ferreira", "LE", 1997, 61, 70], ["Douglas Silva", "LD", 2002.5, 60, 66], ["Breno Herculano", "CA", 1999, 59, 61], ["Sávio Alves", "LE", 1995, 59, 62], ["Renato Junior", "PE", 1995.5, 58, 58], ["Vitor Hugo", "PD", 2002.5, 54, 59], ["Luis Felype", "GOL", 2001, 34, 38]],
    "athletico-pr": [["Vitor Roque", "CA", 2005, 74, 85], ["Canobbio", "PE", 1998, 73, 80], ["Fernandinho Rosa", "VOL", 1985, 73, 73], ["Matheus Felipe", "ZAG", 1998, 70, 70], ["Marlos", "VOL", 1988, 69, 69], ["Gabriel Pereira", "GOL", 2002.5, 62, 64], ["João Vitor", "ZAG", 2001.5, 62, 64], ["John Mercado", "PD", 2002.5, 61, 66], ["Bryan García", "MEI", 2002.5, 60, 64], ["Danielzinho", "VOL", 2002, 59, 59], ["Pablo Siles", "MEI", 2002.5, 59, 59], ["Léo Derik", "LE", 2005, 57, 76]],
    "avai": [["Arthur Chaves", "ZAG", 2001, 69, 77], ["Igor Bohn", "GOL", 1996, 68, 68], ["Paulo Baya", "MEI", 1999, 63, 67], ["Vinícius Leite", "VOL", 2002.5, 62, 69], ["Wellington Nascimento", "ZAG", 2002.5, 62, 66], ["Nathan Palafoz", "CA", 1995.5, 61, 61], ["Vitinho Paula", "MEI", 2000.5, 61, 65], ["Felipe Silva", "ZAG", 2000.5, 60, 64], ["Thales Oleques", "LE", 1995.5, 60, 60], ["Gustavo Santos", "CA", 2000.5, 59, 61], ["Dentinho", "PD", 2001.5, 58, 60], ["Felipinho", "CA", 2001.5, 58, 60], ["Diego Matos", "LE", 1997, 57, 57], ["Gaspar", "CA", 2002.5, 56, 62], ["Raphael", "ZAG", 2001.5, 56, 59], ["Felipe Camargo", "ZAG", 1999, 51, 51], ["Vinícius Jaú", "CA", 1998, 51, 54]],
    "america-mg": [["Emmanuel Martínez", "MEI", 1994, 70, 72], ["Mastriani", "CA", 1993, 67, 70], ["Arthur Soares", "LD", 2003, 62, 81], ["Adyson", "PD", 2000.5, 61, 63], ["Flávio", "VOL", 2002.5, 59, 62], ["Rodriguinho", "MEI", 2003, 57, 68]],
    "ceara": [["Dentinho", "CA", 1989, 67, 67], ["Vásquez", "PD", 1995.5, 64, 64], ["Diego Rigonato", "VOL", 1988, 62, 62], ["Marcos Victor", "ZAG", 2001, 62, 69], ["Léo Rafael", "MC", 2001, 59, 59], ["Wendell Fernandes", "VOL", 2002.5, 59, 61], ["Caio Rafael", "VOL", 1989, 58, 58], ["Daniel Mazerochi", "CA", 2002.5, 57, 59], ["David Ricardo", "ZAG", 2002, 57, 78], ["Pedro Igor", "CA", 2002, 36, 61]],
    "bragantino": [["Andrés Hurtado", "LD", 2001, 68, 79], ["Popó", "CA", 2001, 68, 68], ["Lomónaco", "ZAG", 2002, 64, 69], ["Welliton Matheus", "PD", 2001.5, 59, 64], ["Caetano Andrade", "MEI", 2002.5, 57, 63], ["Dija", "MC", 2002.5, 57, 62], ["Nathan Camargo", "VOL", 2005, 56, 61], ["Douglas Mendes", "ZAG", 2004, 55, 73]],
    "fortaleza": [["Brítez", "ZAG", 1992, 78, 78], ["Lucas Sasha", "VOL", 1990, 76, 76], ["Moisés Veiga", "PE", 1996, 74, 74], ["Hércules", "MC", 2e3, 72, 79], ["Ceballos", "LD", 1996.5, 68, 68], ["Silvio Romero", "PD", 1995.5, 67, 67], ["Habraão", "ZAG", 2002.5, 64, 69], ["Landázuri", "LE", 2001.5, 60, 64], ["Vitor Ricardo", "LE", 2e3, 60, 60], ["David Hora", "PE", 2e3, 59, 62]],
    "cuiaba": [["Denilson Borges", "MC", 2001, 62, 73], ["Osorio", "VOL", 1993.5, 61, 61], ["Rivas", "VOL", 2001.5, 60, 65], ["Vinícius Boff", "PE", 2002.5, 59, 59], ["Ricardo Cerqueira", "LD", 2002, 50, 58], ["Peruchi", "GOL", 2000.5, 49, 52]],
    "juventude": [["Isidro Pitta", "CA", 1999, 71, 78], ["Rodrigo Soares", "LD", 1992, 67, 67], ["César Ribela", "GOL", 1996.5, 64, 64], ["Pegorari", "GOL", 1993.5, 64, 64], ["Da Rocha", "LE", 2002.5, 59, 61], ["Gabriel Tota", "MEI", 2001, 57, 57], ["Rafinha", "MEI", 2001.5, 56, 61], ["Ruan Duarte", "VOL", 1994.5, 56, 59], ["Weliton", "CA", 2001.5, 55, 58], ["Lucas Ramires", "ZAG", 2002, 52, 52], ["Pará", "MEI", 2001.5, 52, 54]]
  },
  2023: {
    "fluminense": [["Marcelo", "LE", 1988, 79, 79], ["Thiago Henrique", "VOL", 2001.5, 78, 79], ["Matheus Reis", "PE", 2002.5, 74, 78], ["Leo Fernández", "PD", 1998, 71, 74], ["Lelê", "CA", 1997, 69, 69], ["Kauã Elias", "CA", 2006, 68, 72], ["Felipe Andrade", "LE", 2002, 66, 66], ["Isaac Rodrigues", "VOL", 2004, 65, 66], ["Arthur Wenderroscky", "ZAG", 2001.5, 64, 66], ["Rafael Monteiro", "LE", 2004, 64, 64], ["Esquerdinha", "MEI", 1984, 62, 62], ["Giovanni Manson", "MEI", 2001.5, 62, 65], ["Justen", "VOL", 2002.5, 62, 62], ["Júlio Fidelis", "LD", 2006, 60, 70], ["Kayky Almeida", "ZAG", 2005, 58, 67]],
    "atletico-mg": [["Mauricio Lemos", "ZAG", 1995, 80, 80], ["Pedro Ataíde", "PE", 2001.5, 76, 78], ["Battaglia", "VOL", 1991, 73, 73], ["Isaac Tomich", "CA", 2004, 65, 65], ["Alisson Fonseca", "PD", 2001.5, 63, 68], ["Paulo Vitor", "VOL", 2004, 63, 67], ["Cadu", "CA", 2004, 62, 65]],
    "gremio": [["Bitello", "MEI", 2e3, 83, 84], ["Luis Suárez", "PD", 1987, 82, 82], ["Cristaldo", "PE", 1996, 78, 78], ["Caio Araújo", "VOL", 2001.5, 75, 77], ["Carballo", "LD", 1996, 72, 75], ["Cuiabano", "LE", 2003, 72, 82], ["Gustavo Martins", "ZAG", 2002, 72, 75], ["Iturbe", "PD", 1993, 71, 71], ["Everton Galdino", "PD", 1997, 70, 70], ["André Martins", "CA", 2001, 69, 69], ["Rodrigo Ely", "ZAG", 1993, 69, 72], ["Fábio Silva", "LD", 1990, 68, 68], ["Nathan Fernandes", "PD", 2005, 68, 70], ["Ronald Cardoso", "VOL", 2003, 68, 71], ["Lucas Besozzi", "VOL", 1997.5, 67, 67], ["Fredy Noguera", "MC", 1994.5, 66, 66], ["Gustavo Nunes", "PE", 2005, 66, 69], ["João Pedro Galvão", "ZAG", 1996.5, 66, 66], ["Lian", "VOL", 2003.5, 66, 71], ["Josué Santos", "MC", 2005, 65, 65], ["Zinho", "MEI", 1998.5, 65, 65], ["Araújo", "MC", 2005, 64, 67], ["Thomas Luciano", "LD", 2002, 64, 64], ["Mila", "VOL", 2003, 63, 63], ["Natã", "ZAG", 2001, 63, 63], ["Viery", "ZAG", 2005, 61, 78], ["Zé Guilherme", "LE", 2005, 59, 67], ["Wesley Costa", "LE", 2004, 58, 58], ["Freddy", "CA", 2003.5, 57, 63], ["Ronald Barcellos", "PD", 2002, 43, 55]],
    "sao-paulo": [["James Rodríguez", "PE", 1991, 76, 76], ["Alan Franco", "ZAG", 1996, 73, 74], ["Leandro Bueno", "GOL", 2002.5, 72, 75], ["Jhegson Méndez", "VOL", 1997, 71, 82], ["William Gomes", "PD", 2006, 69, 81], ["Raí Ramos", "VOL", 1994, 64, 64], ["Talles Wander", "MC", 2003.5, 64, 66], ["Felipe Negrucci", "VOL", 2004, 62, 63], ["Matheus Belém", "ZAG", 2003, 62, 68], ["Ythallo", "ZAG", 2004, 54, 62]],
    "corinthians": [["Murillo", "ZAG", 2002, 77, 80], ["Matheus Bidu", "LE", 1999, 76, 79], ["Renato Cruz", "ZAG", 2001.5, 75, 77], ["Gabriel Moscardo", "VOL", 2005, 73, 86], ["Matías Rojas", "CA", 1995, 70, 70], ["Pedro Santos", "CA", 2006, 70, 80], ["João Pedro", "ZAG", 2003, 68, 75], ["Chrystian Barletta", "MEI", 2001, 65, 77], ["Ryan Lima", "VOL", 2003, 65, 71], ["Bahia", "MC", 2006, 58, 67]],
    "vasco": [["Vegetti", "CA", 1988, 77, 77], ["Marlon Gomes", "MC", 2003, 73, 76], ["Puma Rodríguez", "LD", 1997, 73, 77], ["Payet", "MEI", 1987, 72, 72], ["Medel", "ZAG", 1987, 71, 71], ["Paulinho", "MC", 1997, 71, 71], ["Rayan", "PD", 2006, 71, 95], ["Paulo Ricardo", "LD", 2002.5, 70, 73], ["Alex Teixeira", "MEI", 1990, 69, 69], ["Barros", "VOL", 2004, 67, 77], ["Orellano", "PE", 2e3, 67, 69], ["Eguinaldo", "PE", 2004, 66, 71], ["Erick Marcus", "LD", 1995.5, 66, 66], ["Mateus Carvalho", "VOL", 2002, 65, 68], ["Sebastián Ferreira", "VOL", 1994.5, 65, 65], ["Capasso", "ZAG", 1996, 63, 63], ["Paulinho", "CA", 1986, 62, 62], ["Rodrigo Santos", "VOL", 2002, 60, 60], ["Lyncon", "ZAG", 2005, 58, 65], ["Zé Vitor", "ZAG", 2002, 58, 64]],
    "botafogo": [["Di Placido", "VOL", 1994, 75, 75], ["Bastos", "ZAG", 1991, 70, 70], ["Janderson Costa", "CA", 1999, 69, 69], ["Segovinha", "MEI", 2003, 69, 70], ["Diego Hernández", "MEI", 2e3, 67, 68], ["Mateo Ponte", "LD", 2003, 67, 72], ["JP Galvão", "ZAG", 2001, 65, 65], ["Newton Costa", "VOL", 2e3, 65, 70], ["Raí Pessanha", "MEI", 2002, 65, 74], ["Luis Segovia", "ZAG", 1997, 64, 69]],
    "santos": [["Deivid Washington", "CA", 2005, 72, 86], ["Rincón", "VOL", 1988, 71, 71], ["Daniel Ruiz", "MEI", 2001, 68, 79], ["Morelos", "PD", 1996, 68, 71], ["Julio Furch", "CA", 1989, 67, 67], ["Gabriel Inocêncio", "LD", 1994, 66, 66], ["Maxi Silvera", "PD", 1997, 66, 68], ["Júnior Caiçara", "MC", 1989, 65, 65], ["Cadu", "MEI", 1997, 63, 63], ["João Basso", "ZAG", 1997, 63, 69], ["Bruno Mezenga", "CA", 1988, 61, 61]],
    "cruzeiro": [["Matheus Pereira", "MEI", 1996, 77, 80], ["Kaiki Bruno", "LE", 2003, 70, 80], ["Wesley Gasolina", "LD", 2e3, 69, 86], ["João Marcelo", "ZAG", 2e3, 68, 76], ["Palacios", "ZAG", 1993, 67, 67], ["Robert Silva", "PE", 2005, 66, 68], ["Wallisson", "VOL", 1997, 66, 66], ["Juan Christian", "PD", 2001, 65, 65], ["Ian Luccas", "VOL", 2003, 64, 64], ["Japa", "MC", 2004, 64, 70], ["Daniel Júnior", "CA", 1998.5, 63, 63], ["Stênio", "VOL", 2003, 63, 69], ["João Pedro Oliveira", "MEI", 2003, 62, 62], ["Fernando Oliveira", "MC", 1995, 61, 61]],
    "internacional": [["Rochet", "GOL", 1993, 75, 75], ["Enner Valencia", "CA", 1989, 74, 74], ["Hugo Mallo", "LD", 1991, 68, 68], ["Lucca Tavares", "CA", 2003, 64, 66], ["Jean Dias", "PD", 1990, 62, 62], ["João Dalla Corte", "LD", 2003.5, 60, 63]],
    "flamengo": [["Rossi", "GOL", 1995, 80, 83], ["Rayan Lucas", "VOL", 2001.5, 72, 74], ["Evertton Araújo", "VOL", 2003, 71, 74], ["Lorran Sousa", "MEI", 2006, 63, 76]],
    "coritiba": [["Marcelino Moreno", "PE", 1998.5, 71, 71], ["Pedro Morisco", "GOL", 2004, 71, 80], ["Slimani", "CA", 1988, 71, 71], ["Jesé", "VOL", 1993, 70, 70], ["Sebastián Gómez", "MC", 1996, 70, 73], ["Fransérgio", "MC", 1990, 67, 67], ["Jamerson", "LE", 1998, 67, 70], ["Samaris", "VOL", 1989, 67, 67], ["Matheus Bianqui", "MC", 1998, 66, 66], ["Diogo Oliveira", "CA", 1996, 65, 65], ["Garcez", "PE", 1997, 63, 67], ["Lucas Ronier", "MEI", 2004, 63, 80], ["Edu", "CA", 1993, 61, 61], ["Jean Pedroso", "ZAG", 2004, 61, 61], ["Ruan Assis", "MEI", 2003.5, 61, 61], ["Maurício Antônio", "ZAG", 1992, 60, 60], ["Rodrigo Pinho", "CA", 1991, 60, 60], ["Diogo Batista", "LD", 2003, 59, 64], ["Vilar", "ZAG", 2e3, 57, 63], ["Éberth", "CA", 2003, 57, 57], ["Thiago Dombroski", "ZAG", 2002, 56, 60], ["João Almeida", "LE", 2006, 55, 65], ["Wesley Moreira", "PE", 2002, 55, 55], ["Jean Gabriel", "VOL", 2003, 48, 55]],
    "bahia": [["Cauly", "MEI", 1995, 78, 78], ["Rezende", "VOL", 1995, 74, 74], ["Gabriel Xavier", "ZAG", 2001, 73, 74], ["Acevedo", "VOL", 1999, 72, 78], ["Diego Rosa", "VOL", 2002, 70, 86], ["Jhoanner Chávez", "LD", 2002, 67, 78], ["Arthur Sales", "CA", 2002, 64, 68], ["Camilo Cándido", "LD", 1998.5, 64, 64], ["Kennedy Ferreira", "CA", 2003.5, 64, 66], ["Patrick Verhon", "MEI", 2004, 63, 66], ["Ryan Sousa", "LE", 2002, 63, 63], ["André Silva", "LD", 2003, 62, 62]],
    "palmeiras": [["Luis Guilherme", "PD", 2006, 72, 73], ["Kauan Santos", "GOL", 2003, 67, 73], ["Estêvão", "MEI", 2007, 66, 86], ["Ian", "LE", 2003.5, 63, 70]],
    "goias": [["Morelli", "MEI", 1997, 71, 71], ["Guilherme Marques", "MEI", 1991, 70, 70], ["Julián Palacios", "PD", 1997.5, 70, 70], ["João Magno", "CA", 1997.5, 66, 66], ["Anderson Oliveira", "PE", 1998, 65, 67], ["Simioni", "VOL", 2003.5, 63, 63], ["Xavier", "ZAG", 2004, 63, 63], ["Denzel", "ZAG", 2002.5, 62, 62], ["Raphael Guzzo", "MEI", 1995.5, 62, 62], ["Bruno Santos", "LD", 1993, 61, 61], ["Higor Meritão", "VOL", 1994, 61, 64], ["Philippe Costa", "CA", 2e3, 61, 61], ["Dieguinho", "PD", 1992, 60, 60], ["Dodô", "CA", 1987, 60, 60], ["Lucão", "MEI", 2006, 60, 64], ["Mina", "ZAG", 2003, 58, 61], ["Halerrandrio dos Santos", "MC", 2006, 56, 56]],
    "athletico-pr": [["Esquivel", "LE", 2001, 73, 80], ["Zapelli", "MEI", 2002, 72, 76], ["Dudu", "VOL", 2006, 68, 75], ["Fernando Bueno", "LE", 1999, 68, 68], ["Arriagada", "VOL", 2002, 67, 79], ["Chiqueti", "MEI", 2005, 67, 72], ["Marcão", "ZAG", 2003.5, 62, 67], ["Felipe Chiqueti", "VOL", 2002.5, 58, 60], ["Pedro Henrique", "CA", 1991, 58, 58], ["João Cruz", "MC", 2006, 57, 79]],
    "america-mg": [["Jory", "GOL", 1996, 65, 65], ["Mateus Henrique", "MC", 1997, 63, 66], ["Mateus Pasinato", "GOL", 1992, 63, 63], ["Renato Marques", "CA", 2003, 63, 64], ["Breno Lemos", "LD", 1997.5, 62, 62], ["Javier Méndez", "LD", 1992.5, 61, 61], ["Jonathan Alecxander", "ZAG", 2003, 61, 61], ["Luan Campos", "CA", 2002, 61, 68], ["Yago Souza", "LD", 1998.5, 61, 61], ["Paulinho", "LE", 2004, 60, 60], ["Yago Santos", "MEI", 2003, 59, 59], ["Aguerre", "GOL", 2002.5, 58, 59], ["Ighor Gabryel", "LD", 2001.5, 58, 60], ["Burgos", "LD", 2002.5, 56, 59]],
    "bragantino": [["Thiago Borbas", "CA", 2002, 75, 80], ["Eduardo Santos", "ZAG", 1997, 73, 73], ["Henry Mosquera", "MEI", 2001, 72, 74], ["Jadsom", "VOL", 2001, 70, 70], ["Laquintana", "MEI", 1999, 70, 80], ["Gustavinho", "MC", 2004, 68, 73], ["Lucas Cunha", "ZAG", 1997, 65, 65], ["Lucas Rafael", "ZAG", 1994.5, 65, 65], ["Talisson", "PE", 2002, 65, 65], ["Yani Quintero", "LD", 2003.5, 64, 65], ["Lucão", "ZAG", 1998, 63, 63], ["Gustavo Henrique", "ZAG", 2001.5, 62, 65], ["Marcelinho", "MEI", 2004, 56, 64], ["Everton Messias", "CA", 2002, 53, 53]],
    "fortaleza": [["Pochettino", "MEI", 1996, 76, 76], ["Lucero", "CA", 1991, 72, 72], ["Alix Vinicius", "ZAG", 1999, 70, 71], ["Machuca", "PE", 1994.5, 68, 68], ["Tobias Figueiredo", "ZAG", 1994, 68, 68], ["Escobar", "LE", 1997, 66, 72], ["Kauan Rodrigues", "VOL", 2005, 63, 73], ["Kozlinski", "GOL", 1991, 62, 62], ["Bernardo Schappo", "ZAG", 1999, 58, 66], ["Amorim", "MC", 2005, 51, 64]],
    "cuiaba": [["Ceppelini", "VOL", 1991, 69, 69], ["Derik Lacerda", "CA", 1999, 68, 68], ["Allyson", "ZAG", 1990, 67, 67], ["Mateus Silva", "LD", 1998, 67, 71], ["Filipe Augusto", "VOL", 1993, 65, 65], ["Ronald", "VOL", 1997, 65, 67], ["Emerson Ramon", "PE", 1998.5, 64, 64], ["Quagliata", "MEI", 1993.5, 63, 63], ["PK", "LE", 1994, 62, 62], ["Pablinho", "VOL", 2003, 59, 59], ["Pablo Silva", "PD", 2001.5, 56, 58], ["Victor Yan", "VOL", 2001, 55, 74], ["João Maranini", "ZAG", 2002.5, 54, 54], ["Gabryel Freitas", "CA", 2003.5, 47, 49], ["Luiz Felipe", "VOL", 2003.5, 47, 51]]
  },
  2024: {
    "fluminense": [["Thiago Silva", "ZAG", 1984, 75, 75], ["Serna", "PD", 1997, 74, 76], ["Wallace Davi", "VOL", 2002.5, 74, 75], ["Bernal", "VOL", 2003, 70, 75], ["Gabriel Fuentes", "LE", 1997, 69, 72], ["Isaque Silva", "MEI", 2007, 68, 75], ["Riquelme Felipe", "PD", 2007, 65, 78], ["Jan Lucumí", "MEI", 2002.5, 63, 64]],
    "atletico-mg": [["Gabriel Átila", "GOL", 2002.5, 76, 79], ["Palacios", "PD", 2002, 68, 69], ["Robert Conceição", "MEI", 2003, 63, 65], ["Caio Maia", "PD", 2005, 58, 58]],
    "gremio": [["Braithwaite", "CA", 1991, 77, 77], ["Marchesín", "GOL", 1988, 76, 76], ["Monsalve", "MEI", 2004, 71, 71], ["Aravena", "PE", 2002, 69, 80], ["Arezo", "CA", 2002, 69, 76], ["Igor Serrote", "LD", 2005, 62, 76], ["Alysson", "ZAG", 2002, 61, 72], ["Jardiel", "CA", 2005, 58, 64], ["Thiago Beltrame", "GOL", 2003, 58, 63], ["Tiaguinho", "MC", 2008, 56, 67]],
    "sao-paulo": [["Bobadilla", "MC", 2001, 75, 80], ["Luiz Gustavo", "VOL", 1987, 74, 74], ["Marcos Antônio", "MC", 2e3, 74, 80], ["André Silva Oliveira", "CA", 1997, 73, 73], ["Jamal Lewis", "MEI", 1998, 67, 73], ["Lucas Ferreira", "VOL", 2002.5, 67, 70], ["Ryan Francisco", "CA", 2006, 67, 76], ["Santi Longo", "LE", 1998.5, 65, 65], ["Henrique Fabiano", "PD", 2006, 64, 72], ["Igão", "ZAG", 2007, 63, 70], ["Iba Ly", "MC", 2003, 47, 58]],
    "corinthians": [["Garro", "MEI", 1998, 85, 85], ["Memphis Depay", "CA", 1994, 80, 80], ["Palacios Espinoza", "LE", 1999, 78, 79], ["Félix Torres", "ZAG", 1997, 74, 77], ["André Ramalho", "ZAG", 1992, 73, 73], ["Carrillo", "MC", 1991, 73, 73], ["Igor Coronado", "MEI", 1992, 72, 72], ["Luizinho", "CA", 2004.5, 72, 76], ["José Martínez", "VOL", 1994, 71, 71], ["Gui Negão", "CA", 2007, 66, 75], ["Héctor Hernández", "MEI", 1999.5, 64, 64], ["Kayke Ferrari", "CA", 2004, 64, 69], ["Felipe Longo", "GOL", 2005, 59, 70]],
    "vasco": [["Philippe Coutinho", "MEI", 1992, 76, 76], ["Phillipe Gabriel", "GOL", 2003.5, 71, 73], ["Galdames", "VOL", 1996, 70, 70], ["Jean David", "PE", 1993, 68, 68], ["Pablo Cardoso", "GOL", 2004.5, 68, 71], ["Sforza", "ZAG", 2002, 67, 70], ["Emerson Rodríguez", "PE", 1997.5, 66, 66], ["JP", "MC", 2005, 66, 66], ["Maxime Dominguez", "MEI", 1996, 65, 65], ["Guilherme Estrella", "MEI", 2005, 64, 65], ["Robert Rojas", "ZAG", 1999.5, 63, 63], ["GB", "PD", 1997, 62, 62], ["Maxsuell Alegria", "PE", 2004, 61, 64], ["Bruno Lopes", "CA", 2007, 60, 72], ["Leandrinho", "CA", 1986, 60, 60], ["Luiz Gustavo", "ZAG", 2006, 60, 70]],
    "botafogo": [["Alexander Barboza", "ZAG", 1995, 79, 82], ["Almada", "MEI", 2001, 79, 86], ["Óscar Romero", "VOL", 1992, 76, 76], ["Damián Suárez", "LD", 1988, 72, 72], ["Kauê Rodrigues", "MC", 2004, 65, 68], ["Yarlen", "PE", 2006, 65, 67], ["Fabiano Rodrigues", "PD", 2006, 63, 69], ["Raul Steffens", "GOL", 1997, 59, 62], ["Lucas Barreto", "GOL", 2002, 53, 61]],
    "cruzeiro": [["Barreal", "MEI", 2e3, 75, 78], ["Jonathan Jesus", "ZAG", 2004, 71, 83], ["Villalba", "ZAG", 1994, 70, 73], ["Cifuentes", "MEI", 1999, 68, 80], ["Dinenno", "CA", 1994, 68, 68], ["Otávio Costa", "GOL", 2005, 68, 83], ["Lautaro Díaz", "CA", 1998, 67, 69], ["Léo Aragão", "GOL", 2002, 67, 68], ["Peralta", "MC", 2002, 66, 74], ["Kaique Kenji", "PE", 2006, 64, 73], ["Rafa Silva", "PD", 1992, 63, 63], ["Tevis", "PD", 2006, 62, 66], ["Arthur Viana", "LE", 2002.5, 61, 61], ["Jhosefer", "MC", 2004, 59, 60]],
    "internacional": [["Bernabei", "LE", 2e3, 82, 82], ["Borré", "CA", 1995, 77, 77], ["Gabriel Carvalho", "PD", 2007, 76, 76], ["Fernando", "VOL", 1987, 72, 72], ["Pedro Kauã", "ZAG", 2002.5, 72, 73], ["Rogel", "ZAG", 1997, 72, 75], ["Aguirre", "LD", 2e3, 70, 72], ["Alario", "ZAG", 1992, 69, 69], ["Ricardo Mathias", "CA", 2006, 69, 76], ["Clayton Sampaio", "ZAG", 2e3, 66, 66], ["Gustavo Prado", "PD", 2005, 66, 68], ["Luis Otávio", "VOL", 2007, 65, 70], ["Lucca Drummond", "CA", 2004, 64, 67], ["Kauan Jesus", "GOL", 2004.5, 57, 66], ["Yago Noal", "MEI", 2006, 57, 63]],
    "flamengo": [["De la Cruz", "MC", 1997, 83, 83], ["Alex Sandro", "LE", 1991, 77, 77], ["Plata", "PD", 2e3, 77, 83], ["Alcaraz", "PE", 2002, 72, 75], ["Carbone", "LE", 2003.5, 71, 75], ["Da Mata", "ZAG", 2003.5, 71, 73], ["João Alves", "VOL", 2003.5, 68, 73], ["Felipe Teresa", "PD", 2006, 66, 70], ["Guilherme Gomes", "MEI", 2006, 66, 78], ["Wallace Yan", "CA", 2005, 66, 71], ["Daniel Sales", "LD", 2006, 65, 71], ["Shola", "PE", 2005, 65, 69], ["João Victor", "ZAG", 2007, 64, 78], ["Dyogo Alves", "GOL", 2004, 63, 68], ["Iago Nogueira", "ZAG", 2005, 63, 72], ["Caio Garcia", "VOL", 2004, 43, 54]],
    "bahia": [["Santiago Arias", "LE", 1992, 76, 76], ["Lucho Rodríguez", "PD", 2003, 74, 77], ["Estupiñán", "PD", 1999.5, 66, 66], ["Sidney Carvalho", "MEI", 2002.5, 66, 68], ["Jota", "MEI", 2003.5, 65, 70], ["Roger Jesus", "MEI", 2004.5, 64, 67], ["Ruan Pablo", "MEI", 2008, 64, 77], ["Tiago Carvalho", "CA", 2004.5, 62, 72], ["Wendel Passos", "VOL", 2006, 57, 70], ["Caio Roque", "LE", 2002, 52, 64]],
    "palmeiras": [["Giay", "LD", 2004, 76, 84], ["Vitor Reis", "ZAG", 2006, 76, 82], ["Aníbal Moreno", "LD", 1999, 75, 75], ["Figueiredo", "VOL", 2003.5, 69, 71], ["Rômulo Simão", "VOL", 2001, 69, 79], ["Luighi", "CA", 2006, 66, 75], ["Benedetti", "ZAG", 2006, 64, 76], ["Patrick Campos", "VOL", 2004, 64, 66]],
    "atletico-go": [["Campbell", "PE", 1992, 72, 72], ["Adriano Martins", "ZAG", 1997, 69, 69], ["Alejo Cruz", "VOL", 2001.5, 69, 69], ["Guilherme Romão", "LE", 1997, 67, 67], ["Gonzalo Freitas", "ZAG", 1999.5, 64, 64], ["Derek", "PD", 1997, 63, 63], ["Emiliano Rodríguez", "CA", 1997.5, 63, 63], ["Zuleta", "ZAG", 2002.5, 62, 64], ["Haller", "ZAG", 2001.5, 61, 62], ["Eli", "CA", 1996.5, 60, 60], ["Geovane Santos", "MC", 1999, 59, 59], ["Randerson", "LD", 1997.5, 59, 59], ["Marcão", "ZAG", 2001, 58, 58], ["Max", "PE", 2002, 58, 60], ["Rodallega Paz", "LE", 2003.5, 58, 61], ["Eli Júnior", "CA", 2004.5, 56, 62], ["Jean Carlos", "MEI", 2005, 55, 58], ["Gustavo Daniel", "LE", 2005, 49, 53]],
    "criciuma": [["Bolasie", "CA", 1989, 72, 72], ["Wilker Ángel", "ZAG", 1993, 71, 71], ["Claudinho", "LD", 2e3, 69, 69], ["Rodrigo Freitas", "LD", 1987, 68, 68], ["Fellipe Mateus", "PD", 1991, 67, 67], ["Baltasar Barcia", "LD", 2002.5, 61, 64], ["Candelo", "ZAG", 2002.5, 61, 62], ["Eliédson", "LD", 2004.5, 61, 61], ["Kauã Moroso", "GOL", 2004, 60, 63], ["João Carlos", "PE", 2003, 56, 60], ["Eduardo Melo", "CA", 2001, 55, 56]],
    "athletico-pr": [["Gamarra González", "ZAG", 2e3, 71, 76], ["Leo Godoy", "LD", 1995, 68, 68], ["Felipinho Silva", "MC", 2001, 67, 67], ["Di Yorio", "CA", 1996.5, 66, 66], ["Kayke Evaristo", "LE", 2004.5, 62, 64], ["Matheus Soares", "GOL", 2003.5, 62, 64], ["Zé Vitor Neves", "MC", 2e3, 60, 69], ["Riquelme Nascimento", "MC", 2005, 59, 68], ["Arthur Dias", "ZAG", 2007, 57, 84]],
    "vitoria": [["Lucas Arcanjo", "GOL", 1998, 72, 77], ["Zapata", "ZAG", 1986, 70, 70], ["Andrei Ferreira", "ZAG", 2002.5, 66, 69], ["Léo Naldi", "VOL", 2001, 66, 66], ["Fintelman", "GOL", 2003.5, 65, 66], ["Caio Dantas", "CA", 1993, 62, 62], ["Luis Miguel", "PE", 2005, 62, 62], ["Dudu", "VOL", 1999, 61, 62], ["Culebra", "MEI", 2003.5, 59, 63], ["Zé Breno", "VOL", 2004, 58, 65], ["Pablo Baianinho", "MEI", 2003, 57, 58], ["Fábio Soares", "MEI", 2004, 56, 56], ["Lawan", "CA", 2005, 56, 59], ["Yuri Sena", "GOL", 2001, 51, 53]],
    "bragantino": [["Vinicinho", "PE", 2004, 69, 71], ["Cavaleiro", "PD", 1993, 68, 68], ["Pedro Ouriques", "LD", 1999.5, 63, 63], ["Juliano Viana", "LD", 2002.5, 62, 64], ["Palacios Zapata", "ZAG", 2005, 62, 62], ["Gustavo Reis", "GOL", 2002.5, 61, 63], ["Riquelme Santos", "LD", 2003.5, 60, 61], ["Victor Hugo", "VOL", 2003, 59, 61], ["Willian Chumbinho", "MC", 2003, 58, 58], ["Isac", "ZAG", 2003.5, 57, 61], ["João Neto", "MC", 2004.5, 57, 61], ["Vitinho Mota", "MEI", 2003.5, 55, 56]],
    "fortaleza": [["Cardona", "ZAG", 1995, 73, 73], ["Mancuso", "VOL", 1999, 72, 72], ["Kervin Andrade", "VOL", 2005, 69, 69], ["Magrão", "GOL", 2e3, 59, 64]],
    "cuiaba": [["Eliel", "CA", 2003, 61, 61], ["Railan Raylan", "GOL", 2e3, 61, 61], ["Guilherme Madruga", "VOL", 2e3, 60, 67], ["Gabriel Knesowitsch", "ZAG", 2003, 59, 64], ["Luciano Giménez", "VOL", 2003.5, 59, 62], ["David Arcanjo", "VOL", 2007, 57, 64], ["Kauan Cristtyan", "PE", 2006, 57, 66], ["Jadson Lima", "LD", 2005, 56, 56], ["Dudu", "MC", 2005, 53, 53], ["Rhyan", "GOL", 2002.5, 49, 52]],
    "juventude": [["Caíque Jesus", "VOL", 1995, 68, 68], ["Abner", "LE", 2e3, 64, 68], ["Carrillo Morales", "CA", 2001.5, 64, 64], ["Dudu Vieira", "MC", 1994, 60, 60], ["Peixoto", "VOL", 1997, 59, 60], ["Davi Góes", "VOL", 2005, 58, 64], ["João Vitor", "LD", 2002, 53, 63], ["Marlon Teodoro", "ZAG", 2002.5, 50, 61], ["Rafael Pinna", "CA", 2004.5, 45, 49], ["Lucas Wingert", "GOL", 1999, 43, 43]]
  },
  2025: {
    "fluminense": [["Gustavo Felix", "GOL", 2003.5, 77, 82], ["Lucho Acosta", "MEI", 1994, 77, 77], ["Freytes", "ZAG", 2e3, 75, 75], ["Santi Moreno", "LE", 2e3, 68, 75], ["Lavega", "MEI", 2005, 67, 75], ["Lezcano", "MEI", 2004, 64, 70], ["Wesley Natã", "PE", 2008, 62, 70], ["Davi Schuindt", "ZAG", 2004, 59, 66], ["Léo Jance", "LE", 2005, 52, 61], ["Gustavo Cintra", "ZAG", 2005, 44, 50]],
    "atletico-mg": [["Robert Assunção", "GOL", 2003.5, 77, 79], ["Índio", "VOL", 2005.5, 72, 79], ["Vitão", "ZAG", 2008, 66, 77], ["Iván Román", "ZAG", 2006, 65, 78], ["Mateus Iseppe", "ZAG", 2004.5, 62, 64], ["Gabriel Veneno", "PD", 2004.5, 58, 63], ["David Kauã", "MC", 2005, 41, 50]],
    "gremio": [["Carlos Vinícius", "CA", 1995, 80, 80], ["Amuzu", "MEI", 1999, 74, 75], ["Cristian Olivera", "PD", 2002, 74, 79], ["Noriega", "VOL", 2001, 72, 76], ["Gabriel Mec", "MEI", 2008, 65, 77], ["Riquelme Santos", "VOL", 2006, 65, 68], ["Jeferson Borges", "LE", 2004.5, 61, 67], ["Luis Eduardo", "ZAG", 2008, 58, 68]],
    "sao-paulo": [["João Pedro Gomes", "GOL", 2003.5, 76, 82], ["Enzo Díaz", "LE", 1995, 75, 75], ["Tapia", "CA", 2002, 74, 79], ["Cédric Soares", "VOL", 1991, 72, 72], ["Maik", "LD", 2005, 70, 70], ["Matheus Alves", "MEI", 2005, 67, 72], ["Lucca Alencar", "MEI", 2007, 64, 77], ["Pedro Ferreira", "MEI", 2007, 63, 69], ["Nicolas Bosshardt", "ZAG", 2007, 61, 70], ["Paulinho", "MC", 2003.5, 61, 63]],
    "corinthians": [["Jacaré", "LD", 2004.5, 75, 83], ["André Dias", "MEI", 2006, 69, 81], ["Angileri", "LE", 1994, 69, 69], ["Dieguinho", "MC", 2007, 67, 77], ["Kauê Camargo", "GOL", 2004, 59, 69]],
    "vasco": [["Nuno Moreira", "MEI", 1999, 77, 77], ["Andrés Gómez", "MEI", 2002, 75, 80], ["Carlos Cuesta", "ZAG", 1999, 75, 81], ["Euder", "VOL", 2004.5, 71, 78], ["Loide Augusto", "VOL", 2e3, 67, 78], ["Garré", "MEI", 2e3, 62, 71], ["Léo Jacó", "CA", 2005, 61, 61], ["Avellar", "LE", 2006, 60, 67], ["Lukas Zuccarello", "MEI", 2006, 59, 64]],
    "botafogo": [["Montoro", "VOL", 2007, 79, 84], ["Santi Rodríguez", "MEI", 2e3, 77, 77], ["Joaquín Correa", "CA", 1994, 74, 74], ["Kaio Pantaleão", "ZAG", 1995, 73, 73], ["Chris Ramos", "CA", 1997, 72, 72], ["Gabriel Abdias", "LD", 2003.5, 71, 76], ["Cléber Lucas", "GOL", 2004.5, 69, 75], ["Barrera", "MEI", 2006, 68, 72], ["Cristhian Loor", "GOL", 2006, 68, 75], ["Kadir", "CA", 2007, 65, 75], ["Kauan Toledo", "MEI", 2006, 63, 69], ["Justino", "ZAG", 2006, 62, 70], ["Huguinho", "VOL", 2007, 61, 74], ["Gabriel Bahia", "ZAG", 1998, 59, 60], ["Kauan Lindes", "MEI", 2003, 56, 61]],
    "santos": [["Rollheiser", "VOL", 2e3, 77, 80], ["Gabriel Bontempo", "MC", 2005, 73, 82], ["João Schmidt", "VOL", 1993, 73, 73], ["Adonis Frías", "ZAG", 1998, 72, 72], ["Gustavo Henrique", "VOL", 2005.5, 70, 77], ["Alexis Duarte", "ZAG", 2e3, 69, 77], ["Souza Menezes", "VOL", 2006, 69, 76], ["Luca Meirelles", "CA", 2007, 67, 77], ["Robinho Jr.", "PD", 2007, 66, 76], ["Caballero", "VOL", 2001, 65, 65], ["JP Chermont", "VOL", 2006, 65, 68], ["João Ananias", "ZAG", 2007, 64, 72], ["Brahimi", "LD", 1996.5, 63, 63], ["Vini Lira", "ZAG", 2007, 63, 74], ["Luisão", "ZAG", 2003, 62, 64], ["João Alencar", "ZAG", 2007, 61, 71], ["Mateus Xavier", "MEI", 2007, 59, 64], ["Hyan", "MC", 2004, 58, 58]],
    "cruzeiro": [["Arroyo Alvarado", "PD", 2006, 75, 84], ["Sinisterra", "PE", 1999, 75, 80], ["Vitor Lamounier", "GOL", 2004.5, 71, 78], ["Marcelo Eráclito", "GOL", 2004.5, 70, 76], ["Bruno Alves", "ZAG", 2004.5, 69, 76], ["Kauã Prates", "LE", 2008, 69, 75], ["Cauan Baptistella", "VOL", 2005.5, 68, 73], ["Kauã Moraes", "LD", 2006, 68, 75], ["Janderson Marques", "CA", 1999, 67, 67], ["Ryan Guilherme", "MC", 2002, 65, 66], ["Murilo Rhikman", "VOL", 2006, 63, 71], ["Rayan Lelis", "VOL", 2007, 62, 72], ["Rhuan Gabriel", "CA", 2006, 58, 68]],
    "internacional": [["Carbonero", "PE", 1999, 75, 76], ["Filipe Sirio", "GOL", 2003.5, 72, 73], ["Alan Rodríguez", "MC", 2e3, 69, 69], ["Alan Benítez", "LD", 1994, 68, 68], ["Luiz Felipe", "ZAG", 1997, 65, 65], ["Alisson Rodrigues", "VOL", 2008, 61, 66], ["Raykkonen", "CA", 2008, 61, 65], ["Allex", "MEI", 2006, 60, 69], ["Pablo Costa", "CA", 1992, 60, 60], ["Benjamin Arhin", "VOL", 2006, 58, 66], ["Diego Pereira", "GOL", 2005.5, 54, 61]],
    "flamengo": [["Samuel Lino", "PE", 1999, 85, 88], ["Carrascal", "MEI", 1998, 80, 83], ["Danilo", "ZAG", 1991, 80, 80], ["Saúl", "MC", 1994, 79, 79], ["Douglas Telles", "PD", 2003.5, 68, 74], ["Johnny Góes", "ZAG", 2007, 67, 76], ["Joshua", "MEI", 2007, 66, 76], ["João Camargo", "CA", 2007, 66, 71], ["Lucas Matheus", "CA", 2005, 66, 66], ["Lucas Vieira", "ZAG", 2005.5, 66, 69], ["Léo Nannetti", "GOL", 2007, 66, 77], ["Wanderson Vaz", "CA", 2003.5, 66, 70], ["Pablo Lúcio", "VOL", 2007, 65, 71], ["Yago Melo", "ZAG", 2005.5, 41, 48]],
    "bahia": [["Erick Pulga", "PE", 2e3, 79, 79], ["Santiago Mingo", "ZAG", 2001, 77, 77], ["Sanabria Doracio", "PE", 2004, 67, 71], ["Fredi Gomes", "ZAG", 2006, 64, 74], ["Victor Nascimento", "GOL", 2004.5, 64, 67], ["Kauê Furquim", "PD", 2009, 61, 78], ["David Martins", "MEI", 2007, 60, 73], ["Dell", "CA", 2008, 59, 73], ["Fredi Lippert", "ZAG", 2003.5, 54, 56]],
    "sport": [["Sérgio Oliveira", "MC", 1992, 71, 71], ["Zé Lucas", "VOL", 2008, 70, 76], ["Rivera", "PD", 2002, 69, 71], ["Gonçalo Paciência", "PE", 1994, 67, 67], ["Hereda", "LD", 1998, 65, 67], ["João Silva", "ZAG", 1999.5, 63, 63], ["Fabricio Domínguez", "LD", 1998, 60, 60], ["Ignacio Ramírez", "CA", 1997, 60, 60], ["Lenny Lobato", "PE", 2001, 60, 60], ["Victor Hugo Silva", "MC", 2004, 60, 64], ["Jefinho", "MC", 2006, 59, 63], ["Riquelme Oliveira", "VOL", 2005.5, 59, 68], ["Titi Ortíz", "CA", 1992, 59, 59], ["Adriel Gomes", "VOL", 2006, 58, 64], ["Rafinha", "ZAG", 2006, 58, 65], ["Atencio", "VOL", 1987, 57, 57]],
    "palmeiras": [["Facundo Torres", "PE", 2e3, 77, 80], ["Ramón Sosa", "CA", 1999, 77, 82], ["Allan Elias", "VOL", 2004, 72, 82], ["Wanderson Aranha", "GOL", 2003.5, 71, 73], ["Kauan Lima", "GOL", 2003.5, 70, 72], ["Arthur Marcolino", "LE", 2005, 69, 76], ["Gilberto Junior", "LD", 2005, 66, 71], ["Rafael Coutinho", "VOL", 2005.5, 66, 70], ["Belé", "MEI", 2007, 65, 75], ["Riquelme Fillipi", "PE", 2006, 65, 70], ["Heittor", "CA", 2007, 63, 69], ["Thalys", "CA", 2005, 63, 67], ["Larson", "MC", 2005, 62, 69], ["Luis Pacheco", "VOL", 2008, 62, 75]],
    "vitoria": [["Cantalapiedra", "MEI", 1996, 71, 71], ["Renzo López", "CA", 1994, 64, 64], ["Maykon", "LE", 2005, 63, 65], ["Rúben Rodrigues", "MEI", 1996, 63, 63], ["Kauan Coutinho", "ZAG", 2005.5, 62, 65], ["Kauan Vitor", "CA", 2005.5, 62, 66], ["Rúben Ismael", "VOL", 1999, 62, 62], ["Felipe Cardoso", "PE", 2003, 61, 61], ["Kike Saverio", "PE", 1999, 60, 70], ["Wendell Sacramento", "LD", 2005.5, 59, 65], ["Paulo Roberto", "LD", 2005, 58, 58]],
    "ceara": [["Willian Machado", "ZAG", 1996, 74, 75], ["Fabiano Souza", "LD", 2e3, 70, 70], ["Bruno Ferreira Lins", "GOL", 1994, 69, 69], ["Alejandro Martínez", "PD", 2003.5, 63, 67], ["Guilherme Silva", "CA", 2005, 63, 69]],
    "bragantino": [["Guzmán Rodríguez", "ZAG", 2e3, 73, 73], ["Sant'Anna", "LD", 1997, 67, 70], ["Cauê Santos", "LE", 2006, 60, 65], ["Davi Gomes", "MEI", 2005, 60, 66], ["Yuri Leles", "MC", 2005.5, 56, 63]],
    "fortaleza": [["Gastón Ávila", "ZAG", 2001, 74, 80], ["Bareiro", "CA", 1996, 71, 71], ["Herrera", "MEI", 2003, 70, 71], ["Pol Fernández", "MC", 1991, 67, 67], ["Lucca Prior", "MEI", 2004, 66, 66], ["Gustavo Mancha", "ZAG", 2004, 64, 67], ["Yeison Guzmán", "MEI", 1998, 64, 64], ["Bruninho Silva", "LE", 1993, 61, 61], ["Kayke Queiroz", "CA", 2006, 61, 69], ["Rodrigo Santos", "VOL", 2e3, 60, 64]],
    "juventude": [["Batalla", "PD", 2001, 67, 68], ["Marcão", "GOL", 1986, 65, 65], ["Felipinho", "LE", 1997, 64, 67], ["Giraldo", "MC", 1992, 64, 64], ["Guruceaga", "GOL", 1995, 60, 60], ["Bernardo Toffolo", "ZAG", 2004.5, 59, 66], ["Ruan Carneiro", "GOL", 1990, 59, 59], ["Scatolin", "ZAG", 2003.5, 59, 65], ["Emerson Galego", "PD", 1999, 57, 57], ["Edison Negueba", "MEI", 2e3, 56, 58], ["Vitor Pernambuco", "PD", 1998, 56, 56], ["Hudson Silva", "VOL", 2001, 53, 53]],
    "mirassol": [["Jemmes", "ZAG", 2e3, 77, 77], ["Negueba", "MEI", 1999, 75, 75], ["Chico da Costa", "CA", 1995, 69, 69], ["Cristian Riquelme", "CA", 2e3, 68, 68], ["Maceió", "MC", 1999.5, 64, 64], ["Bruno Bertinato", "GOL", 1998, 57, 57], ["Thomazella", "GOL", 2004.5, 46, 56]]
  },
  2026: {
    "fluminense": [["Rodrigo Castillo", "CA", 1999, 73, 73], ["Millán", "ZAG", 1998, 71, 71]],
    "atletico-mg": [["Cassierra", "CA", 1997, 75, 75], ["Minda", "PD", 2003, 75, 80], ["Preciado", "LD", 1998, 75, 75], ["Castaño", "MC", 2e3, 73, 81], ["Tomás Pérez", "VOL", 2005, 69, 72], ["Kauã Pascini", "LE", 2008, 67, 73], ["Cissé", "MC", 2007, 66, 73], ["Cauã Soares", "CA", 2008, 63, 73]],
    "gremio": [["Tetê", "PD", 2e3, 74, 80], ["Jovane Cabral", "PE", 1998, 71, 71], ["Enamorado", "PD", 1999, 70, 70], ["Krovinovic", "MC", 1995, 70, 70], ["Nardoni", "MC", 2002, 70, 71], ["Leonel Pérez", "VOL", 2004, 69, 72], ["Wallace Santos", "ZAG", 2004, 67, 72], ["Pedro Gabriel", "LE", 2007, 66, 73], ["Diego Caito", "LD", 2004, 63, 66], ["Gabriel Menegon", "GOL", 2008, 63, 68], ["Zortéa", "LD", 2003.5, 63, 66], ["Vitor Ramon", "LE", 2004.5, 60, 65], ["Roger Fernandes", "VOL", 2008, 59, 70], ["Jefinho", "VOL", 2004.5, 58, 64], ["Bernardo Zortea", "MC", 2005.5, 56, 62]],
    "sao-paulo": [["Pedro Lima", "LD", 2006, 75, 82], ["Coronel", "GOL", 1996, 73, 73], ["Domingos Duarte", "ZAG", 1995, 73, 73], ["Buta", "ZAG", 1997, 67, 67], ["Gustavo Santana", "CA", 2005, 65, 68], ["Hugo Leonardo", "VOL", 2004, 64, 66], ["Djhordney", "MC", 2007, 63, 70], ["Tetê", "MC", 2007, 62, 67], ["Osorio Oliveira", "ZAG", 2006, 61, 64], ["Igor Felisberto", "LE", 2006.5, 57, 59], ["Pedro Bezerra", "VOL", 2004.5, 57, 63]],
    "corinthians": [["Lingard", "MEI", 1992, 71, 71], ["Labyad", "MEI", 1993, 67, 67], ["Milans", "LD", 2002, 67, 68], ["Iago Machado", "LE", 2004.5, 63, 65]],
    "vasco": [["Colidio", "CA", 2e3, 78, 83], ["Lescano", "VOL", 2001, 78, 78], ["Santiago Sosa", "VOL", 1999, 74, 74], ["Bruno Duarte", "CA", 1996, 72, 72], ["Gabriel Pereira", "ZAG", 2e3, 70, 70], ["Johan Rojas", "MEI", 2002, 70, 74], ["Saldivia", "ZAG", 2002, 70, 71], ["Spinelli", "CA", 1997, 70, 70], ["Ramon Rique", "VOL", 2007, 68, 73], ["João Vitor", "MEI", 2005, 65, 72], ["Andrey Fernandes", "CA", 2008, 62, 74]],
    "botafogo": [["Medina", "MC", 2002, 75, 76], ["Ziyech", "MEI", 1993, 74, 74], ["Danilo Pereira", "CA", 1999, 69, 72], ["Villalba Jaume", "MEI", 2001, 66, 66], ["Domingos Andrade", "VOL", 2003, 65, 67], ["Lucas Emanuel", "CA", 2009, 63, 72], ["Lucas Monzón", "ZAG", 2001, 62, 62], ["Jhoan Hernández", "LE", 2006, 57, 65]],
    "santos": [["Oliva", "VOL", 1996, 72, 72], ["Gustavinho", "VOL", 2005, 68, 70], ["Davizinho", "LE", 2004.5, 64, 66], ["Fernando Pradella", "MEI", 2005.5, 64, 69], ["Rafael Gonzaga", "LE", 2006.5, 64, 67], ["Samuel Pierri", "LE", 2008, 63, 74], ["Nadson Souza", "ZAG", 1984, 57, 57]],
    "cruzeiro": [["Villarreal", "CA", 2005, 72, 75], ["Gabriel Rojas", "LE", 1997, 70, 70], ["Felipe Morais", "VOL", 2008, 68, 77], ["João Costa", "VOL", 2005, 66, 70], ["William Fernando", "LD", 2005.5, 54, 59]],
    "internacional": [["Villagra", "VOL", 2001, 72, 72], ["Maripán", "ZAG", 1994, 71, 71], ["Sanabria", "PD", 1996, 69, 69], ["Kauan", "GOL", 2003, 65, 66], ["Eliasson", "MEI", 1995, 64, 64], ["João Bezerra", "MC", 2004.5, 60, 63], ["João Victor Francisco", "VOL", 2007, 60, 70]],
    "flamengo": [["Valencia Bajaña", "PD", 2003, 71, 78], ["Joaquín Freitas", "CA", 2006, 70, 79]],
    "coritiba": [["Josué Pesqueira", "MEI", 1990, 73, 73], ["Paulo Roberto Souza", "CA", 2005, 66, 69], ["Vini Paulista", "VOL", 2001, 66, 66], ["Nicolás Fonseca", "MC", 1998, 64, 64], ["David França", "ZAG", 2004.5, 63, 69], ["Enzo", "LE", 2002, 63, 64], ["Ocampo", "MEI", 1999, 63, 63], ["Vitor Tissi", "VOL", 2007, 62, 66], ["Lucas Taverna", "ZAG", 2006.5, 61, 66], ["Rodrigo Rodrigues", "CA", 1996, 61, 61], ["Khensane", "VOL", 2009, 60, 75], ["Rodrigo Gelado", "LE", 2003, 59, 61], ["Felipe Guimarães", "LD", 2004, 56, 59], ["Enzo Vagner", "CA", 2004.5, 54, 60]],
    "bahia": [["Alejo Véliz", "CA", 2003, 72, 74], ["Román Gómez", "LD", 2004, 71, 75], ["Guido Herrera", "GOL", 1992, 69, 69], ["Marco Moreno", "ZAG", 2001, 64, 64], ["Caio Suassuna", "CA", 2007, 57, 60]],
    "palmeiras": [["Miguel Bilong", "PD", 2005.5, 63, 67]],
    "athletico-pr": [["Viveros", "CA", 2e3, 84, 84], ["Benavídez", "LD", 1995, 77, 77], ["Vargas", "MEI", 2002, 75, 76], ["Leozinho", "PD", 1998, 72, 72], ["Portilla", "MC", 1998, 72, 72], ["Aguirre Tabares", "ZAG", 1996, 71, 71], ["Terán", "ZAG", 2e3, 71, 71], ["Claudinho", "LE", 2005, 68, 74], ["Jorge Rivaldo", "CA", 2003, 67, 68], ["Kauan Augusto", "MC", 2007, 66, 76], ["Dantas", "ZAG", 2004, 64, 66], ["Renan Peixoto", "CA", 2e3, 64, 64], ["Alemão", "ZAG", 2007, 60, 71], ["Bruninho Ramos", "LE", 1993, 60, 60], ["Bruno Baldini", "ZAG", 2007, 56, 62]],
    "vitoria": [["Renê Souza", "PE", 2003, 74, 75], ["Tarzia", "VOL", 2003, 69, 71], ["Riccieli", "ZAG", 1998, 64, 64], ["Lucas Silva", "VOL", 1999, 62, 62], ["Anderson Pato", "VOL", 2002, 60, 61], ["Alex Bruno", "CA", 1999, 58, 58], ["Gean", "LD", 2005.5, 53, 58]],
    "bragantino": [["Ignacio Sosa", "MC", 2003, 68, 71], ["Ryan Augusto", "LD", 2007, 66, 73], ["Breno Souza", "ZAG", 2008, 63, 70], ["Jhuan Nunes", "CA", 2007, 62, 66], ["Yuri Alves", "MEI", 2006, 58, 61]],
    "chapecoense": [["Eduardo Doma", "ZAG", 1998, 66, 66], ["João Vitor", "MC", 1998, 66, 66], ["Rafael Carvalheira", "MEI", 1999, 66, 66], ["Miguel Carvalho", "MEI", 2005, 64, 77], ["Walter Clar", "LE", 1994, 64, 64], ["Franco Rossi", "PD", 2002, 62, 62], ["Kauan Gomes", "ZAG", 2003, 62, 64], ["Matheus Aurélio", "GOL", 2005.5, 62, 68], ["Túlio Eduardo", "CA", 2004, 62, 64], ["Bruno Matias", "MC", 1999, 61, 61], ["Da Silva", "PD", 2006, 61, 70], ["Ítalo Vargas", "ZAG", 2002, 61, 62], ["Kevin Ramírez", "MEI", 1994, 60, 60], ["Neto Pessoa", "CA", 1994, 60, 60], ["Everton Cruz", "MEI", 1995, 59, 59], ["Gabriel Werner", "GOL", 2005.5, 59, 65], ["Rodrigo Tiago", "PD", 2007, 59, 66], ["Vinicius Silva", "LE", 2005, 59, 61], ["Rubens Ricoldi", "MC", 2003, 58, 59], ["Matheus", "GOL", 1999, 57, 57], ["Rosivan", "VOL", 2006.5, 57, 65], ["David Silva", "MC", 2005, 56, 59], ["Gustavo Talles", "LD", 2003, 56, 56], ["Kássio", "PE", 2004.5, 56, 60]],
    "remo": [["Picco", "VOL", 1998, 71, 71], ["Jajá", "MEI", 1998, 70, 70], ["Tchamba", "ZAG", 1998, 68, 68], ["Marcelinho", "LD", 1998, 66, 66], ["David Braga", "VOL", 2001, 63, 63], ["Andrés González", "ZAG", 2006.5, 62, 64], ["Cufré", "LE", 1996, 61, 61], ["Catarozzi", "MC", 2e3, 60, 60], ["João Pedro Silva", "CA", 1996, 60, 60], ["Rafael Monti", "CA", 1999, 60, 60], ["Tico", "PD", 2006, 60, 69], ["Léo", "ZAG", 1998, 59, 59], ["Panagiotis", "VOL", 1991, 59, 59], ["Giovanni Pavani", "MC", 1996, 58, 58], ["Nicolás Ferreira", "MEI", 2002, 58, 59], ["Ygor Vinhas", "GOL", 1994, 51, 51], ["PH Gama", "MC", 1999, 39, 39]],
    "mirassol": [["Yuri", "ZAG", 1999.5, 64, 64], ["Bruno Santos", "CA", 1996, 63, 63], ["Gustavo Cazonatti", "MEI", 1996, 62, 62], ["Thomazella", "GOL", 1990, 56, 56]]
  }
};
var DE_VERDADE = { "Wellington": "Silva Lima Nascimento Carvalho Rocha Batista Monteiro Nunes Reis Júnior Neto", "Anderson": "Santos Oliveira Costa Carvalho Cardoso Brito Leite Chaves Marques Reis Cordeiro Mineiro Paraíba", "Marcelo": "Santos Oliveira Pereira Costa Rodrigues Alves Freitas Tavares Macedo Rezende Rangel Soares Cordeiro Mineiro", "Fábio": "Santos Silva Oliveira Lima Ferreira Costa Neves Nunes Braga Júnior", "Rodrigo": "Santos Silva Souza Ferreira Rodrigues Alves Teixeira Correia Freitas Campos Bezerra Antunes Dantas Ramos Soares", "Adriano": "Duarte Miranda", "Márcio": "Santos Silva Ferreira Costa Rodrigues Araújo Barbosa Duarte", "Leandro": "Silva Oliveira Souza Lima Pereira Ferreira Almeida Alves Carvalho Ribeiro Teixeira Moura Farias Chaves Franco Maciel", "Cléber": "Monteiro Reis Goiano", "Rogério": "Sena", "Edson": "Silva Alves Rocha Bastos Borges Júnior", "Gilberto": "Silva Júnior", "Sandro": "Silva Lima Goiano", "Alessandro": "Nunes", "Everton": "Santos Silva Pereira Costa Ribeiro Bezerra Sena", "Jéferson": "Santos Silva Souza", "Rodolfo": "Potiguar", "Robson": "Ferreira Duarte Júnior", "Cristiano": "Neves", "Maurício": "Lima Ferreira Barbosa Leal Lemos Nunes Ramos Cordeiro", "Eduardo": "Santos Silva Ferreira Costa Ribeiro Teixeira Moura Brito Guedes Leite Ramos Soares Vargas Júnior Neto", "Ricardo": "Silva Oliveira Lima Teixeira Correia Goulart Sena Xavier Baiano Maranhão", "Alex": "Santos Silva Oliveira Lima Nascimento Alves Dias Teixeira Moreira Maranhão", "Fabrício": "Santos Pereira Carvalho Dias Prado Baiano", "Luciano": "Xavier Amaral Baiano", "Vágner": "Dias", "Josimar": "Moreira", "Genílson": "Pereira Sales", "Marquinhos": "Silva", "Juninho": "Monteiro Capixaba Potiguar", "Sérgio": "Silva Oliveira Baiano", "Élton": "Xavier", "Tiago": "Silva Souza Costa Alves Barbosa Cardoso Bezerra Marques Reis Amaral Baiano", "João Paulo": "Silva Oliveira", "Luiz Fernando": "Camargo", "Paulo Sérgio": "Rocha", "Jackson": "Ferreira", "Fabiano": "Oliveira Souza Rodrigues Borges", "Alexandre": "Oliveira Souza Goulart Nunes", "Régis": "Silva Souza", "Ivan": "Santos Dias Torres", "Wanderson": "Lima Maranhão", "Paulinho": "Santos Silva Dias", "Carlinhos": "Miranda Paraíba", "Serginho": "Baiano", "Fabinho": "Souza Alves Capixaba", "Ricardinho": "Paraíba", "Marcão": "Silva", "Fernandinho": "Paiva", "Cícero": "Santos", "Wagner": "Vidal", "Gérson": "Júnior", "Edmílson": "Ferreira Alves", "Evandro": "Teixeira", "Flávio": "Souza Dias Nunes", "Roberto": "Dias", "Dedé": "Baiano", "Lucas": "Santos Silva Oliveira Souza Lima Pereira Ferreira Rodrigues Alves Carvalho Araújo Ribeiro Barbosa Rocha Dias Cardoso Freitas Moura Campos Farias Siqueira Macedo Sales Furtado Machado Marques Monteiro Pires Ramos Reis Sena Soares Vargas Xavier Braga Coelho Esteves Mendes Miranda Mineiro Capixaba", "Rafael": "Santos Silva Oliveira Lima Pereira Costa Araújo Ribeiro Barbosa Dias Teixeira Freitas Moura Tavares Sales Bastos Lacerda Furtado Marques Monteiro Ramos Soares Coelho Miranda Goiano Baiano Mineiro Paraíba", "Felipe": "Santos Silva Lima Ferreira Rodrigues Alves Carvalho Rocha Moreira Cardoso Freitas Vasconcelos Macedo Sales Guedes Marques Morais Nunes Pires Rangel Camargo Amaral Cordeiro Baiano", "Bruno": "Santos Silva Oliveira Pereira Ferreira Costa Rodrigues Nascimento Alves Ribeiro Cardoso Viana Leite Pacheco Marques Morais Nunes Pires Rangel Sena Xavier Duarte Mendes Miranda Mineiro Paraíba", "Diego": "Silva Oliveira Souza Pereira Ferreira Costa Rodrigues Almeida Alves Cardoso Tavares Macedo Neves Viana Monteiro Torres Xavier Borges", "Gustavo": "Santos Silva Oliveira Pereira Ferreira Almeida Alves Ribeiro Barbosa Prado Neves Bastos Lacerda Machado Marques Nunes Ramos Reis Torres", "Thiago": "Santos Silva Costa Rodrigues Alves Carvalho Araújo Ribeiro Cardoso Freitas Sales Brito Neves Leite Medeiros Ramos Amaral Braga Coelho Maciel Mendes Potiguar", "Guilherme": "Santos Silva Souza Costa Rodrigues Almeida Carvalho Ribeiro Dias Teixeira Farias Viana Guedes Lacerda Marques Nogueira Nunes Pires Xavier Borges Paraíba Neto", "Renan": "Silva Oliveira Rodrigues Araújo Ribeiro Rocha Teixeira Viana Peixoto Guedes Lemos Marques", "Caio": "Rodrigues Alves Araújo Ribeiro Dantas Monteiro Rangel Sena Vidal Mendes Miranda", "Igor": "Silva Pereira Carvalho Ribeiro Campos Rezende Marques Morais Reis Torres Amaral", "Danilo": "Santos Silva Pereira Alves Ribeiro Barbosa Dias Cardoso Pires Borges", "Wesley": "Santos Souza Lima Costa Ribeiro Dias Pinheiro Pacheco", "Matheus": "Santos Silva Oliveira Souza Lima Pereira Ferreira Costa Rodrigues Nascimento Alves Carvalho Araújo Ribeiro Barbosa Rocha Dias Teixeira Campos Bezerra Prado Sales Leal Peixoto Guedes Chaves Dantas Marques Nogueira Nunes Reis Soares Trindade Vargas Xavier Mendes Miranda Paraíba Capixaba", "Vinícius": "Silva Oliveira Souza Rodrigues Almeida Alves Carvalho Araújo Dias Freitas Peixoto Guedes Leite Paiva Pacheco Machado Meireles Amaral Júnior", "Gabriel": "Santos Silva Oliveira Souza Lima Pereira Ferreira Rodrigues Almeida Carvalho Araújo Barbosa Dias Teixeira Correia Cardoso Batista Vasconcelos Neves Antunes Viana Fontes Leite Lacerda Furtado Magalhães Marques Novaes Pires Ramos Soares Vidal Xavier Amaral Esteves Mineiro", "Leonardo": "Silva Oliveira Souza Pereira Ferreira Rodrigues Machado Borges Godoy", "Vitor": "Oliveira Lima Carvalho Ribeiro Ramos Reis Xavier Braga Mendes Júnior", "Douglas": "Santos Silva Oliveira Costa Barbosa Dias Teixeira Pires Reis Borges Mendes", "Jonathan": "Silva Costa Nascimento Ribeiro Barbosa Monteiro Reis Júnior", "Maicon": "Silva Souza", "Willian": "Santos Silva Oliveira Alves Rocha Farias Machado Goiano Maranhão Júnior", "Patrick": "Carvalho Correia Soares Borges", "Jean": "Silva Dias Neves Mineiro", "Alan": "Santos Silva Ferreira Costa Alves Cardoso Pinheiro Franco Mineiro Júnior", "Erick": "Alves Farias Monteiro", "Weverton": "Almeida", "Luan": "Santos Silva Oliveira Pereira Rodrigues Dias Freitas Campos Sales Viana", "Yago": "Santos Souza Ferreira Rocha", "João Vitor": "Oliveira Lima Batista", "Pedro Henrique": "Oliveira", "Carlos Eduardo": "Santos Marques", "Marlon": "Santos Almeida Freitas Maranhão", "Léo": "Santos Silva Oliveira Souza Lima Pereira Ferreira Costa Rodrigues Carvalho Ribeiro Moura Campos Jardim Medeiros Morais Reis Sena Xavier Borges Coelho Duarte Godoy Baiano Mineiro", "Juliano": "Viana", "Wallace": "Oliveira Reis", "Otávio": "Costa", "Ramon": "Pereira Carvalho Batista Machado", "Hugo": "Souza Almeida Freitas Moura Borges", "Raul": "Silva", "Michel": "Alves Araújo Macedo Bastos Pires Potiguar", "Denner": "Rodrigues", "Jhonatan": "Lima", "Alisson": "Santos Rodrigues Farias", "Iago": "Santos Silva Dias Machado Reis", "Elias": "Ribeiro", "Robert": "Santos", "Cássio": "Ramos Vargas", "Kelvin": "Oliveira", "Airton": "Júnior", "Romário": "Rodrigues Carvalho Pires", "Edílson": "Tavares Júnior", "Vitinho": "Maciel", "Biel": "Potiguar", "Cadu": "Silva", "Rafinha": "Potiguar", "Natan": "Costa Baiano", "Jonas": "Moreira", "Luiz Henrique": "Moura", "João Lucas": "Cardoso", "Paulo Henrique": "Barbosa", "Wendel": "Silva", "Raílson": "Oliveira Carvalho", "Ítalo": "Borges", "Geovane": "Maranhão", "Emerson": "Santos Silva Souza Carvalho Barbosa Freitas Brito Machado Mineiro Júnior", "Dudu": "Silva", "Fernando": "Santos Silva Costa Alves Viana Leal Pacheco Medeiros Baiano Neto", "Jean Carlos": "Batista", "Gui": "Sales Mendes", "Dener": "Pinheiro", "Neto": "Oliveira Costa Moura Borges Baiano Paraíba Potiguar", "Kauã": "Santos Rocha Moreira Moura Mineiro", "João Pedro": "Silva Ribeiro Borges", "Ryan": "Santos Lima Rocha", "Enzo": "Monteiro", "Davi": "Araújo Barbosa Torres", "Yuri": "Souza Lima Alves Farias Sena", "Breno": "Santos Silva Almeida Teixeira", "Arthur": "Santos Silva Dias Sales Neves Viana Rezende Chaves Monteiro Novaes Potiguar", "Pedro": "Santos Silva Oliveira Lima Ferreira Costa Rodrigues Barbosa Rocha Dias Teixeira Bezerra Brito Medeiros Rangel Sena Júnior", "Samuel": "Santos Silva Alves Araújo Bastos Guedes Xavier Mendes", "Murilo": "Freitas Rangel", "Cauê": "Nascimento", "Miguel": "Silva Carvalho Morais", "Nícolas": "Silva Ferreira Freitas Rangel", "Luiz Gustavo": "Dias", "Richard": "Almeida Coelho Franco", "Kaio": "Nunes Borges Mendes", "Riquelme": "Freitas Reis", "Ruan": "Santos Oliveira Lima Costa Rodrigues Carvalho Ribeiro Freitas Sales", "Henrique": "Santos Silva Rodrigues Almeida Nascimento Araújo Rocha Dias Cardoso Freitas Moura Miranda Paraíba", "Bernardo": "Ribeiro", "Kaique": "Pereira Rocha Maciel", "Emanuel": "Pereira", "Nathan": "Silva Ribeiro Cardoso Camargo Mendes", "Heitor": "Silva", "Vicente": "Ferreira", "Tomás": "Dias Bastos", "Bryan": "Borges", "Ícaro": "Alves", "Calebe": "Costa", "Natanael": "Nunes", "Kevin": "Freitas", "Juan": "Ferreira Rodrigues Tavares Leite Xavier", "Josué": "Souza", "Rian": "Pacheco", "Kauan": "Santos Lima Rodrigues", "Rayan": "Ribeiro", "Luiz Felipe": "Araújo Machado", "Maycon": "Ferreira Rangel", "Arthur Henrique": "Bittencourt", "Kayky": "Almeida", "Yan": "Silva Oliveira", "Cauã": "Soares Godoy Mendes", "Lucca": "Carvalho", "Caíque": "Santos", "Augusto": "Potiguar" };

// src/motor/jogadores.js
var simples = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
var PRIMEIRO_REAL = 1e4;
var PRIMEIRO_GAROTO = 1e5;
var PESSOAS = [];
var LUGAR = {};
var FAIXA = [];
for (const [ano, clubes] of Object.entries(ELENCOS)) {
  const de = PESSOAS.length;
  for (const [clube, gente] of Object.entries(clubes)) {
    LUGAR[`${ano}|${clube}`] = [PESSOAS.length, gente.length];
    for (const l of gente) PESSOAS.push({ ano: +ano, clube, l });
  }
  FAIXA.push([+ano, de, PESSOAS.length]);
}
var QUANTOS_REAIS = PESSOAS.length;
var ehReal = (j) => j.id < PRIMEIRO_GAROTO;
function origemDe(j) {
  const p = PESSOAS[j.id - PRIMEIRO_REAL];
  return p && p.l[0] === j.nome ? { clube: p.clube, ano: p.ano } : null;
}
function doId(id) {
  const { ano, clube, l: [nome2, pos, nasc, forca2, pot] } = PESSOAS[id - PRIMEIRO_REAL], r = fixo("fim|" + clube + nome2);
  return [id, nome2, pos, forca2, ano - nasc, ano + (r < 0.34 ? 0 : r < 0.72 ? 1 : 2), Math.max(pot, forca2)];
}
function doArquivo(clube, ano = ANO0) {
  const [de, n] = LUGAR[`${ano}|${clube}`] ?? [0, 0];
  return Array.from({ length: n }, (_, i) => doId(PRIMEIRO_REAL + de + i));
}
var clubesDoAno = (ano) => Object.keys(ELENCOS[ano] ?? {});
function idsEntre(de, ate) {
  const v = [];
  for (const [ano, a, b] of FAIXA) if (ano >= de && ano <= ate) for (let i = a; i < b; i++) v.push(PRIMEIRO_REAL + i);
  return v;
}
var anoDe = (id) => PESSOAS[id - PRIMEIRO_REAL].ano;
var jaUsado = (m, id) => {
  const i = id - PRIMEIRO_REAL;
  return (m.usados[Math.floor(i / 30)] ?? 0) >> i % 30 & 1;
};
function usar(m, id) {
  const i = id - PRIMEIRO_REAL, k = Math.floor(i / 30);
  while (m.usados.length <= k) m.usados.push(0);
  m.usados[k] |= 1 << i % 30;
}
function marcarDeNovo(m, gente) {
  m.usados = [];
  const partes = (n) => simples(n).split(" "), cabe2 = (a, b) => a.every((x) => b.includes(x)), porAno3 = {};
  for (const [nome2, setor, nasc] of gente) (porAno3[Math.floor(nasc)] ??= []).push([partes(nome2), setor]);
  PESSOAS.forEach(({ ano, l }, i) => {
    const p = partes(l[0]), n = Math.floor(l[2]);
    if (ano <= m.temporada || [n - 1, n, n + 1].some((a) => porAno3[a]?.some(([q, s2]) => s2 === SETOR[l[1]] && (cabe2(p, q) || cabe2(q, p))))) usar(m, PRIMEIRO_REAL + i);
  });
}
function ficha([id, nome2, pos, forca2, idade, fim, pot, cansaco = 0, jogos = 0, amarelos = 0, gols = 0, ass = 0, suspenso = 0, lesao = 0, tipo = 0, fragil = 0]) {
  return { id, nome: nome2, pos, forca: forca2, idade, fim, pot, energia: 100 - cansaco, jogos, amarelos, gols, ass, suspenso, lesao, tipo, fragil };
}
function curta(j) {
  const v = [j.id, j.nome, j.pos, j.forca, j.idade, j.fim, j.pot, Math.round(100 - (j.energia ?? 100)), j.jogos ?? 0, j.amarelos ?? 0, j.gols ?? 0, j.ass ?? 0, j.suspenso ?? 0, j.lesao ?? 0, j.tipo ?? 0, j.fragil ?? 0];
  while (v.length > 7 && !v[v.length - 1]) v.pop();
  return v;
}
var SUSPENSO = 12;
var LESAO = 13;
var redondo = (v) => {
  if (v < 1e3) return Math.round(v / 100) * 100;
  const p = 10 ** (Math.floor(Math.log10(v)) - 1);
  return Math.round(v / p) * p;
};
var ESTRELA = 75;
var raro = (forca2, peso2) => 1 + Math.max(0, forca2 - ESTRELA) * peso2;
var salarioDe = (forca2) => Math.max(500, Math.round(2550 * Math.exp(0.09 * (forca2 - 51)) * raro(forca2, 0.05) / 50) * 50);
var pedidaSalarialPadrao = (j) => Math.round(salarioDe(j.forca) * (0.9 + fixo("sal0|" + j.id) * 0.2) / 50) * 50;
var doPresidente = (j, extra = {}) => ({ energia: 100, lesao: 0, tipo: 0, fragil: 0, suspenso: 0, amarelos: 0, jogos: 0, gols: 0, ass: 0, fase: 0, ...j, antes: j.gols ?? 0, salario: salarioDe(j.forca), ...extra });
function valorDe(j, ano) {
  const i = Math.floor(j.idade), falta = Math.max(0, j.pot - j.forca);
  let v = 6e4 * Math.exp(0.12 * (j.forca - 45)) * raro(j.forca, 0.1);
  v *= i <= 20 ? 1.45 : i <= 23 ? 1.28 : i <= 27 ? 1.1 : i <= 30 ? 0.9 : i <= 32 ? 0.65 : i <= 34 ? 0.42 : 0.22;
  if (i <= 24) v *= 1 + Math.min(14, falta) * 0.035;
  if (j.lesao > 3) v *= Math.max(0.55, 1 - j.lesao * 0.03);
  return redondo(v * (j.fim <= ano ? 0.6 : j.fim === ano + 1 ? 1 : 1.15));
}
function evoluir(e, j, { jogos = 14, base = 5, ajuste = 0 } = {}) {
  const i = Math.floor(j.idade) - (j.pos === "GOL" ? 3 : 0), falta = Math.max(0, j.pot - j.forca);
  let d;
  if (i <= 24) {
    d = i <= 19 ? entre(e, 1.2, 3.4) : i <= 22 ? entre(e, 0.6, 2.6) : entre(e, 0.2, 1.5);
    d *= (jogos >= 12 ? 1.2 : jogos >= 5 ? 0.95 : 0.6) * (0.85 + base * 0.03);
    if (chance(e, 0.05)) {
      const salto = inteiro(e, 2, 4);
      d += salto;
      j.pot = Math.min(92, j.pot + salto);
    }
    if (j.forca >= j.pot) d *= 0.15;
    else d += Math.min(2.4, falta * 0.1);
  } else d = i <= 28 ? entre(e, -0.5, 0.8) + Math.min(2, falta * 0.14) : i <= 30 ? entre(e, -1, 0.3) : i <= 32 ? entre(e, -1.7, -0.3) : i <= 34 ? entre(e, -2.6, -1) : entre(e, -3.6, -1.6);
  if (i >= 31 && chance(e, 0.06)) d -= entre(e, 1.5, 3.5);
  j.forca = Math.round(limitar(j.forca + d + ajuste, 30, 92));
  j.idade++;
  if (j.pot < j.forca) j.pot = j.forca;
  return j;
}
function mudancaEsperada(j) {
  const i = Math.floor(j.idade) - (j.pos === "GOL" ? 3 : 0), falta = Math.max(0, j.pot - j.forca);
  if (i <= 24) return falta ? (i <= 19 ? 2.3 : i <= 22 ? 1.6 : 0.85) + Math.min(2.4, falta * 0.1) : 0.4;
  return i <= 28 ? 0.15 + Math.min(2, falta * 0.14) : i <= 30 ? -0.35 : i <= 32 ? -1.15 : i <= 34 ? -1.95 : -2.75;
}
function valorNoAnoQueVem(j, ano) {
  const forca2 = Math.max(30, Math.round(j.forca + mudancaEsperada(j)));
  return redondo(valorDe({ ...j, idade: j.idade + 1, forca: forca2, pot: Math.max(j.pot, forca2), lesao: 0 }, ano + 1) * (1 - chanceDeParar(j)));
}
var PARA = [0.05, 0.12, 0.25, 0.42, 0.6, 0.78, 0.92];
var chanceDeParar = (j) => {
  const i = Math.floor(j.idade) - (j.pos === "GOL" ? 4 : 0) - 33;
  return i < 0 ? 0 : PARA[Math.min(i, PARA.length - 1)];
};
var vaiParar = (m, j) => fixo(`${m.semente}|parar|${j.id}|${m.temporada}`) < chanceDeParar(j);
var avisouQuePara = (m, j) => m.semana >= DESPEDIDA && vaiParar(m, j);
var lesaoEncerra = (m, j) => j.lesao >= 8 && Math.floor(j.idade) - (j.pos === "GOL" ? 4 : 0) >= 33 && chance(m, 0.45);
var LISTAS = [];
function nomesDa(g) {
  if (!LISTAS[g]) {
    const reais2 = new Set(PESSOAS.map((p) => simples(p.l[0])));
    for (const lista4 of [CONHECIDOS, DE_VERDADE]) for (const [n, v] of Object.entries(lista4)) for (const s2 of v.split(" ")) reais2.add(simples(`${n} ${s2}`));
    LISTAS[g] = SOBRENOMES.flatMap((s2) => GERACOES[g].nomes.map((n) => `${n} ${s2}`)).filter((n) => !reais2.has(simples(n)));
  }
  return LISTAS[g];
}
var volta = (m, v, k, passo) => v[(k * passo + Math.floor(fixo("nomes|" + m.semente) * v.length)) % v.length];
function batizar(m, id, nasc) {
  const k = id - PRIMEIRO_GAROTO, apelido = Math.floor(k / 40);
  if (k % 40 === 23 && apelido < APELIDOS.length) return volta(m, APELIDOS, apelido, 37);
  return volta(m, nomesDa(GERACOES.findIndex((g) => nasc <= g.ate)), k, 7919);
}
var POSICOES = { GOL: ["GOL"], DEF: ["ZAG", "ZAG", "LD", "LE"], MEI: ["VOL", "MC", "MEI"], ATA: ["PD", "PE", "CA", "CA"] };
function inventado(m, setor, forca2, idade, sobra = 0, anos = 2) {
  const id = m.seq++, f = Math.round(limitar(forca2, 32, 84));
  return { id, nome: batizar(m, id, m.temporada - idade), pos: escolher(m, POSICOES[setor]), forca: f, idade, fim: m.temporada + anos, pot: Math.min(92, Math.round(f + Math.max(0, sobra))) };
}
var JOIA = { A: [0.12, 8, 18], B: [0.16, 10, 22], C: [0.3, 11, 28], D: [0.33, 12, 33] };
var futuro = (m, div, de, ate, vezes = 1) => {
  const [p, a, b] = JOIA[div] ?? JOIA.D;
  return chance(m, p * vezes) ? entre(m, a, b) : entre(m, de, ate);
};
var garoto = (m, setor, forca2, sobra) => inventado(m, setor, Math.min(forca2, 80), inteiro(m, 17, 19), sobra);
var profissional = (m, setor, forca2, div) => {
  const idade = Math.round(limitar(normal(m, 26.8, 4.8), 19, setor === "GOL" ? 39 : 37)), anos = 25 - idade;
  return inventado(m, setor, forca2, idade, idade <= 22 ? futuro(m, div, anos * 0.2, anos * 1.4) : anos * entre(m, 0.2, 1.4), inteiro(m, 0, 2));
};
var sosia = (m, l) => {
  const id = m.seq++, v = [...l];
  v[0] = id;
  v[1] = batizar(m, id, m.temporada - Math.floor(l[4]));
  v[4] = Math.floor(l[4]);
  v[6] = Math.min(l[6], l[3] + 8);
  return v;
};
var contar = (elenco) => {
  const n = { GOL: 0, DEF: 0, MEI: 0, ATA: 0 };
  for (const j of elenco) n[SETOR[Array.isArray(j) ? j[2] : j.pos]]++;
  return n;
};
var MINIMO = { GOL: 3, DEF: 8, MEI: 8, ATA: 6 };

// src/dados/clubes.js
var CLUBES = {
  // Série A de 2012
  "fluminense": { nome: "Fluminense", sigla: "FLU", uf: "RJ", cores: ["#7a1430", "#0b6b46"], cidade: "Rio de Janeiro", estadio: "Laranjeiras", div: "A", forca: 80 },
  "atletico-mg": { nome: "Atlético-MG", sigla: "CAM", uf: "MG", cores: ["#111111", "#ffffff"], cidade: "Belo Horizonte", estadio: "Independência", div: "A", forca: 79 },
  "gremio": { nome: "Grêmio", sigla: "GRE", uf: "RS", cores: ["#2d8fd5", "#111111"], cidade: "Porto Alegre", estadio: "Olímpico", div: "A", forca: 77 },
  "sao-paulo": { nome: "São Paulo", sigla: "SAO", uf: "SP", cores: ["#d6111e", "#111111"], cidade: "São Paulo", estadio: "Morumbi", div: "A", forca: 78 },
  "corinthians": { nome: "Corinthians", sigla: "COR", uf: "SP", cores: ["#ffffff", "#111111"], cidade: "São Paulo", estadio: "Pacaembu", div: "A", forca: 79 },
  "vasco": { nome: "Vasco", sigla: "VAS", uf: "RJ", cores: ["#111111", "#ffffff"], cidade: "Rio de Janeiro", estadio: "São Januário", div: "A", forca: 75 },
  "botafogo": { nome: "Botafogo", sigla: "BOT", uf: "RJ", cores: ["#111111", "#ffffff"], cidade: "Rio de Janeiro", estadio: "Engenhão", div: "A", forca: 75 },
  "santos": { nome: "Santos", sigla: "SAN", uf: "SP", cores: ["#ffffff", "#111111"], cidade: "Santos", estadio: "Vila Belmiro", div: "A", forca: 77 },
  "cruzeiro": { nome: "Cruzeiro", sigla: "CRU", uf: "MG", cores: ["#1546a0", "#ffffff"], cidade: "Belo Horizonte", estadio: "Mineirão", div: "A", forca: 75 },
  "internacional": { nome: "Internacional", sigla: "INT", uf: "RS", cores: ["#d3111f", "#ffffff"], cidade: "Porto Alegre", estadio: "Beira-Rio", div: "A", forca: 77 },
  "flamengo": { nome: "Flamengo", sigla: "FLA", uf: "RJ", cores: ["#c4121f", "#111111"], cidade: "Rio de Janeiro", estadio: "Maracanã", div: "A", forca: 75 },
  "nautico": { nome: "Náutico", sigla: "NAU", uf: "PE", cores: ["#d3111f", "#ffffff"], cidade: "Recife", estadio: "Aflitos", div: "A", forca: 70 },
  "coritiba": { nome: "Coritiba", sigla: "CFC", uf: "PR", cores: ["#0a6b3d", "#ffffff"], cidade: "Curitiba", estadio: "Couto Pereira", div: "A", forca: 72 },
  "ponte-preta": { nome: "Ponte Preta", sigla: "PON", uf: "SP", cores: ["#111111", "#ffffff"], cidade: "Campinas", estadio: "Moisés Lucarelli", div: "A", forca: 70 },
  "bahia": { nome: "Bahia", sigla: "BAH", uf: "BA", cores: ["#1361b3", "#d81e2c"], cidade: "Salvador", estadio: "Pituaçu", div: "A", forca: 71 },
  "portuguesa": { nome: "Portuguesa", sigla: "POR", uf: "SP", cores: ["#d3111f", "#0a7a43"], cidade: "São Paulo", estadio: "Canindé", div: "A", forca: 70 },
  "sport": { nome: "Sport", sigla: "SPT", uf: "PE", cores: ["#c8102e", "#111111"], cidade: "Recife", estadio: "Ilha do Retiro", div: "A", forca: 70 },
  "palmeiras": { nome: "Palmeiras", sigla: "PAL", uf: "SP", cores: ["#0b6b3a", "#ffffff"], cidade: "São Paulo", estadio: "Pacaembu", div: "A", forca: 73 },
  "atletico-go": { nome: "Atlético-GO", sigla: "ACG", uf: "GO", cores: ["#c8102e", "#111111"], cidade: "Goiânia", estadio: "Antônio Accioly", div: "A", forca: 68 },
  "figueirense": { nome: "Figueirense", sigla: "FIG", uf: "SC", cores: ["#111111", "#ffffff"], cidade: "Florianópolis", estadio: "Orlando Scarpelli", div: "A", forca: 69 },
  // Série B de 2012
  "goias": { nome: "Goiás", sigla: "GOI", uf: "GO", cores: ["#0a6b3d", "#ffffff"], cidade: "Goiânia", estadio: "Serrinha", div: "B", forca: 69 },
  "criciuma": { nome: "Criciúma", sigla: "CRI", uf: "SC", cores: ["#f4c300", "#111111"], cidade: "Criciúma", estadio: "Heriberto Hülse", div: "B", forca: 68 },
  "athletico-pr": { nome: "Athletico-PR", sigla: "CAP", uf: "PR", cores: ["#c8102e", "#111111"], cidade: "Curitiba", estadio: "Arena da Baixada", div: "B", forca: 69 },
  "vitoria": { nome: "Vitória", sigla: "VIT", uf: "BA", cores: ["#c8102e", "#111111"], cidade: "Salvador", estadio: "Barradão", div: "B", forca: 69 },
  "sao-caetano": { nome: "São Caetano", sigla: "SCA", uf: "SP", cores: ["#1546a0", "#ffffff"], cidade: "São Caetano do Sul", estadio: "Anacleto Campanella", div: "B", forca: 67 },
  "joinville": { nome: "Joinville", sigla: "JEC", uf: "SC", cores: ["#d3111f", "#111111"], cidade: "Joinville", estadio: "Arena Joinville", div: "B", forca: 66 },
  "avai": { nome: "Avaí", sigla: "AVA", uf: "SC", cores: ["#1b6fc2", "#ffffff"], cidade: "Florianópolis", estadio: "Ressacada", div: "B", forca: 65 },
  "america-mg": { nome: "América-MG", sigla: "AMG", uf: "MG", cores: ["#0a7a43", "#111111"], cidade: "Belo Horizonte", estadio: "Independência", div: "B", forca: 66 },
  "america-rn": { nome: "América-RN", sigla: "ARN", uf: "RN", cores: ["#d3111f", "#ffffff"], cidade: "Natal", estadio: "Arena das Dunas", div: "B", forca: 63 },
  "parana": { nome: "Paraná", sigla: "PRC", uf: "PR", cores: ["#1546a0", "#d3111f"], cidade: "Curitiba", estadio: "Vila Capanema", div: "B", forca: 64 },
  "ceara": { nome: "Ceará", sigla: "CEA", uf: "CE", cores: ["#111111", "#ffffff"], cidade: "Fortaleza", estadio: "Presidente Vargas", div: "B", forca: 65 },
  "abc": { nome: "ABC", sigla: "ABC", uf: "RN", cores: ["#111111", "#ffffff"], cidade: "Natal", estadio: "Frasqueirão", div: "B", forca: 62 },
  "bragantino": { nome: "Bragantino", sigla: "RBB", uf: "SP", cores: ["#ffffff", "#c8102e"], cidade: "Bragança Paulista", estadio: "Nabi Abi Chedid", div: "B", forca: 64 },
  "asa": { nome: "ASA", sigla: "ASA", uf: "AL", cores: ["#111111", "#ffffff"], cidade: "Arapiraca", estadio: "Coaracy da Mata", div: "B", forca: 62 },
  "boa": { nome: "Boa", sigla: "BOA", uf: "MG", cores: ["#d3111f", "#111111"], cidade: "Varginha", estadio: "Melão", div: "B", forca: 62 },
  "guaratingueta": { nome: "Guaratinguetá", sigla: "GTA", uf: "SP", cores: ["#1546a0", "#d3111f"], cidade: "Guaratinguetá", estadio: "Ninho da Garça", div: "B", forca: 61 },
  "crb": { nome: "CRB", sigla: "CRB", uf: "AL", cores: ["#d3111f", "#ffffff"], cidade: "Maceió", estadio: "Rei Pelé", div: "B", forca: 61 },
  "guarani": { nome: "Guarani", sigla: "GUA", uf: "SP", cores: ["#0a7a43", "#ffffff"], cidade: "Campinas", estadio: "Brinco de Ouro", div: "B", forca: 62 },
  "ipatinga": { nome: "Ipatinga", sigla: "IPA", uf: "MG", cores: ["#0a7a43", "#ffffff"], cidade: "Ipatinga", estadio: "Ipatingão", div: "B", forca: 58 },
  "barueri": { nome: "Barueri", sigla: "GBA", uf: "SP", cores: ["#1546a0", "#f4c300"], cidade: "Barueri", estadio: "Arena Barueri", div: "B", forca: 58 },
  // Série C de 2012
  "oeste": { nome: "Oeste", sigla: "OES", uf: "SP", cores: ["#d3111f", "#111111"], cidade: "Itápolis", estadio: "Amaros", div: "C", forca: 58 },
  "icasa": { nome: "Icasa", sigla: "ICA", uf: "CE", cores: ["#0a7a43", "#ffffff"], cidade: "Juazeiro do Norte", estadio: "Romeirão", div: "C", forca: 57 },
  "paysandu": { nome: "Paysandu", sigla: "PAY", uf: "PA", cores: ["#2b8fd8", "#ffffff"], cidade: "Belém", estadio: "Curuzu", div: "C", forca: 59 },
  "chapecoense": { nome: "Chapecoense", sigla: "CHA", uf: "SC", cores: ["#0a7a43", "#ffffff"], cidade: "Chapecó", estadio: "Arena Condá", div: "C", forca: 58 },
  "macae": { nome: "Macaé", sigla: "MCE", uf: "RJ", cores: ["#1546a0", "#ffffff"], cidade: "Macaé", estadio: "Moacyrzão", div: "C", forca: 57 },
  "fortaleza": { nome: "Fortaleza", sigla: "FOR", uf: "CE", cores: ["#1546a0", "#d3111f"], cidade: "Fortaleza", estadio: "Presidente Vargas", div: "C", forca: 60 },
  "luverdense": { nome: "Luverdense", sigla: "LUV", uf: "MT", cores: ["#0a7a43", "#ffffff"], cidade: "Lucas do Rio Verde", estadio: "Passo das Emas", div: "C", forca: 57 },
  "duque-de-caxias": { nome: "Duque de Caxias", sigla: "DCA", uf: "RJ", cores: ["#1546a0", "#d3111f"], cidade: "Duque de Caxias", estadio: "Marrentão", div: "C", forca: 54 },
  "aguia-de-maraba": { nome: "Águia de Marabá", sigla: "AGU", uf: "PA", cores: ["#1546a0", "#ffffff"], cidade: "Marabá", estadio: "Zinho de Oliveira", div: "C", forca: 53 },
  "cuiaba": { nome: "Cuiabá", sigla: "CUI", uf: "MT", cores: ["#f4c300", "#0a6b3d"], cidade: "Cuiabá", estadio: "Dutrinha", div: "C", forca: 54 },
  "santa-cruz": { nome: "Santa Cruz", sigla: "STA", uf: "PE", cores: ["#d3111f", "#111111"], cidade: "Recife", estadio: "Arruda", div: "C", forca: 58 },
  "treze": { nome: "Treze", sigla: "TRZ", uf: "PB", cores: ["#111111", "#ffffff"], cidade: "Campina Grande", estadio: "Amigão", div: "C", forca: 52 },
  "brasiliense": { nome: "Brasiliense", sigla: "BRL", uf: "DF", cores: ["#f4c300", "#ffffff"], cidade: "Taguatinga", estadio: "Boca do Jacaré", div: "C", forca: 55 },
  "caxias": { nome: "Caxias", sigla: "CAX", uf: "RS", cores: ["#7a1430", "#1b6fc2"], cidade: "Caxias do Sul", estadio: "Centenário", div: "C", forca: 56 },
  "madureira": { nome: "Madureira", sigla: "MAD", uf: "RJ", cores: ["#1546a0", "#7a1430"], cidade: "Rio de Janeiro", estadio: "Conselheiro Galvão", div: "C", forca: 54 },
  "vila-nova": { nome: "Vila Nova", sigla: "VIL", uf: "GO", cores: ["#d3111f", "#ffffff"], cidade: "Goiânia", estadio: "Onésio Brasileiro Alvarenga", div: "C", forca: 57 },
  "salgueiro": { nome: "Salgueiro", sigla: "SAL", uf: "PE", cores: ["#0a7a43", "#d3111f"], cidade: "Salgueiro", estadio: "Cornélio de Barros", div: "C", forca: 53 },
  "santo-andre": { nome: "Santo André", sigla: "SAD", uf: "SP", cores: ["#1546a0", "#f4c300"], cidade: "Santo André", estadio: "Bruno Daniel", div: "C", forca: 53 },
  "guarany-de-sobral": { nome: "Guarany de Sobral", sigla: "GUS", uf: "CE", cores: ["#d3111f", "#111111"], cidade: "Sobral", estadio: "Junco", div: "C", forca: 51 },
  "tupi": { nome: "Tupi", sigla: "TUP", uf: "MG", cores: ["#111111", "#ffffff"], cidade: "Juiz de Fora", estadio: "Mário Helênio", div: "C", forca: 52 },
  // Série D de 2012: são estes que a pessoa pode presidir
  "remo": { nome: "Remo", sigla: "REM", uf: "PA", cores: ["#12265c", "#ffffff"], cidade: "Belém", estadio: "Baenão", div: "D", forca: 52 },
  "vilhena": { nome: "Vilhena", sigla: "VEC", uf: "RO", cores: ["#8e1420", "#ffffff"], cidade: "Vilhena", estadio: "Portal da Amazônia", div: "D", forca: 49 },
  "atletico-ac": { nome: "Atlético-AC", sigla: "ACA", uf: "AC", cores: ["#1b6fc2", "#ffffff"], cidade: "Rio Branco", estadio: "Florestão", div: "D", forca: 48 },
  "penarol-am": { nome: "Penarol-AM", sigla: "PEN", uf: "AM", cores: ["#1546a0", "#ffffff"], cidade: "Itacoatiara", estadio: "Floro de Mendonça", div: "D", forca: 46 },
  "nautico-rr": { nome: "Náutico-RR", sigla: "NRR", uf: "RR", cores: ["#d3111f", "#ffffff"], cidade: "Boa Vista", estadio: "Canarinho", div: "D", forca: 44 },
  "sampaio-correa": { nome: "Sampaio Corrêa", sigla: "SAM", uf: "MA", cores: ["#0a7a43", "#f4c300"], cidade: "São Luís", estadio: "Castelão", div: "D", forca: 54 },
  "mixto": { nome: "Mixto", sigla: "MIX", uf: "MT", cores: ["#111111", "#ffffff"], cidade: "Cuiabá", estadio: "Dutrinha", div: "D", forca: 48 },
  "comercial-pi": { nome: "Comercial-PI", sigla: "CPI", uf: "PI", cores: ["#2b8fd8", "#ffffff"], cidade: "Campo Maior", estadio: "Deusdeth de Melo", div: "D", forca: 46 },
  "santos-ap": { nome: "Santos-AP", sigla: "SAP", uf: "AP", cores: ["#111111", "#ffffff"], cidade: "Macapá", estadio: "Zerão", div: "D", forca: 45 },
  "araguaina": { nome: "Araguaína", sigla: "ARA", uf: "TO", cores: ["#d3111f", "#1546a0"], cidade: "Araguaína", estadio: "Mirandão", div: "D", forca: 44 },
  "baraunas": { nome: "Baraúnas", sigla: "BRN", uf: "RN", cores: ["#0a7a43", "#d3111f"], cidade: "Mossoró", estadio: "Nogueirão", div: "D", forca: 51 },
  "campinense": { nome: "Campinense", sigla: "CPN", uf: "PB", cores: ["#d3111f", "#111111"], cidade: "Campina Grande", estadio: "Amigão", div: "D", forca: 51 },
  "horizonte": { nome: "Horizonte", sigla: "HOR", uf: "CE", cores: ["#f4c300", "#1546a0"], cidade: "Horizonte", estadio: "Domingão", div: "D", forca: 49 },
  "ypiranga-pe": { nome: "Ypiranga-PE", sigla: "YPE", uf: "PE", cores: ["#1546a0", "#ffffff"], cidade: "Santa Cruz do Capibaribe", estadio: "Limeirão", div: "D", forca: 47 },
  "petrolina": { nome: "Petrolina", sigla: "PET", uf: "PE", cores: ["#d3111f", "#f4c300"], cidade: "Petrolina", estadio: "Paulo Coelho", div: "D", forca: 45 },
  "csa": { nome: "CSA", sigla: "CSA", uf: "AL", cores: ["#1546a0", "#ffffff"], cidade: "Maceió", estadio: "Rei Pelé", div: "D", forca: 53 },
  "sousa": { nome: "Sousa", sigla: "SOU", uf: "PB", cores: ["#0a7a43", "#ffffff"], cidade: "Sousa", estadio: "Marizão", div: "D", forca: 48 },
  "feirense": { nome: "Feirense", sigla: "FEI", uf: "BA", cores: ["#d3111f", "#0a7a43"], cidade: "Feira de Santana", estadio: "Joia da Princesa", div: "D", forca: 47 },
  "itabaiana": { nome: "Itabaiana", sigla: "ITB", uf: "SE", cores: ["#d3111f", "#1546a0"], cidade: "Itabaiana", estadio: "Mendonção", div: "D", forca: 47 },
  "vitoria-da-conquista": { nome: "Vitória da Conquista", sigla: "VDC", uf: "BA", cores: ["#0a7a43", "#ffffff"], cidade: "Vitória da Conquista", estadio: "Lomantão", div: "D", forca: 47 },
  "crac": { nome: "CRAC", sigla: "CRA", uf: "GO", cores: ["#1546a0", "#ffffff"], cidade: "Catalão", estadio: "Genervino da Fonseca", div: "D", forca: 52 },
  "ceilandia": { nome: "Ceilândia", sigla: "CEI", uf: "DF", cores: ["#111111", "#ffffff"], cidade: "Ceilândia", estadio: "Abadião", div: "D", forca: 48 },
  "cene": { nome: "CENE", sigla: "CEN", uf: "MS", cores: ["#f4c300", "#1546a0"], cidade: "Campo Grande", estadio: "Morenão", div: "D", forca: 48 },
  "aparecidense": { nome: "Aparecidense", sigla: "APA", uf: "GO", cores: ["#12265c", "#ffffff"], cidade: "Aparecida de Goiânia", estadio: "Annibal Batista", div: "D", forca: 47 },
  "sobradinho": { nome: "Sobradinho", sigla: "SOB", uf: "DF", cores: ["#111111", "#ffffff"], cidade: "Sobradinho", estadio: "Augustinho Lima", div: "D", forca: 45 },
  "friburguense": { nome: "Friburguense", sigla: "FRI", uf: "RJ", cores: ["#1546a0", "#d3111f"], cidade: "Nova Friburgo", estadio: "Eduardo Guinle", div: "D", forca: 50 },
  "nacional-mg": { nome: "Nacional-MG", sigla: "NMG", uf: "MG", cores: ["#ffffff", "#111111"], cidade: "Nova Serrana", estadio: "Arena do Calçado", div: "D", forca: 49 },
  "aracruz": { nome: "Aracruz", sigla: "ARZ", uf: "ES", cores: ["#d3111f", "#111111"], cidade: "Aracruz", estadio: "Bambu", div: "D", forca: 47 },
  "volta-redonda": { nome: "Volta Redonda", sigla: "VOL", uf: "RJ", cores: ["#f4c300", "#111111"], cidade: "Volta Redonda", estadio: "Raulino de Oliveira", div: "D", forca: 49 },
  "guarani-mg": { nome: "Guarani-MG", sigla: "GMG", uf: "MG", cores: ["#d3111f", "#ffffff"], cidade: "Divinópolis", estadio: "Farião", div: "D", forca: 46 },
  "cianorte": { nome: "Cianorte", sigla: "CIA", uf: "PR", cores: ["#1546a0", "#ffffff"], cidade: "Cianorte", estadio: "Albino Turbay", div: "D", forca: 53 },
  "mogi-mirim": { nome: "Mogi Mirim", sigla: "MOG", uf: "SP", cores: ["#d3111f", "#ffffff"], cidade: "Mogi Mirim", estadio: "Romildo Ferreira", div: "D", forca: 52 },
  "ceramica": { nome: "Cerâmica", sigla: "CER", uf: "RS", cores: ["#0a7a43", "#f4c300"], cidade: "Gravataí", estadio: "Vieirão", div: "D", forca: 48 },
  "marilia": { nome: "Marília", sigla: "MAR", uf: "SP", cores: ["#2b8fd8", "#ffffff"], cidade: "Marília", estadio: "Bento de Abreu", div: "D", forca: 49 },
  "concordia": { nome: "Concórdia", sigla: "CCD", uf: "SC", cores: ["#0a7a43", "#d3111f"], cidade: "Concórdia", estadio: "Domingos Machado de Lima", div: "D", forca: 46 },
  "metropolitano": { nome: "Metropolitano", sigla: "MET", uf: "SC", cores: ["#0a7a43", "#ffffff"], cidade: "Blumenau", estadio: "Monumental do SESI", div: "D", forca: 50 },
  "juventude": { nome: "Juventude", sigla: "JUV", uf: "RS", cores: ["#0a7a43", "#ffffff"], cidade: "Caxias do Sul", estadio: "Alfredo Jaconi", div: "D", forca: 52 },
  "arapongas": { nome: "Arapongas", sigla: "ARP", uf: "PR", cores: ["#0a7a43", "#ffffff"], cidade: "Arapongas", estadio: "Estádio dos Pássaros", div: "D", forca: 48 },
  "brasil-de-pelotas": { nome: "Brasil de Pelotas", sigla: "GEB", uf: "RS", cores: ["#d3111f", "#111111"], cidade: "Pelotas", estadio: "Bento Freitas", div: "D", forca: 50 },
  "mirassol": { nome: "Mirassol", sigla: "MIR", uf: "SP", cores: ["#f4c300", "#0a6b3d"], cidade: "Mirassol", estadio: "Maião", div: "D", forca: 50 },
  // Reserva
  "londrina": { nome: "Londrina", sigla: "LON", uf: "PR", cores: ["#1b86d1", "#ffffff"], cidade: "Londrina", estadio: "Estádio do Café", div: "R", forca: 52, desde: 2013 },
  "botafogo-pb": { nome: "Botafogo-PB", sigla: "BPB", uf: "PB", cores: ["#111111", "#d3111f"], cidade: "João Pessoa", estadio: "Almeidão", div: "R", forca: 50, desde: 2013 },
  "botafogo-sp": { nome: "Botafogo-SP", sigla: "BSP", uf: "SP", cores: ["#d3111f", "#111111"], cidade: "Ribeirão Preto", estadio: "Santa Cruz", div: "R", forca: 50, desde: 2013 },
  "ituano": { nome: "Ituano", sigla: "ITU", uf: "SP", cores: ["#c8102e", "#111111"], cidade: "Itu", estadio: "Novelli Júnior", div: "R", forca: 51, desde: 2013 },
  "gama": { nome: "Gama", sigla: "GAM", uf: "DF", cores: ["#0a7a43", "#ffffff"], cidade: "Gama", estadio: "Bezerrão", div: "R", forca: 50, desde: 2013 },
  "brusque": { nome: "Brusque", sigla: "BRU", uf: "SC", cores: ["#d3111f", "#f4c300"], cidade: "Brusque", estadio: "Augusto Bauer", div: "R", forca: 49, desde: 2013 },
  "ypiranga": { nome: "Ypiranga-RS", sigla: "YPI", uf: "RS", cores: ["#f4c300", "#0a7a43"], cidade: "Erechim", estadio: "Colosso da Lagoa", div: "R", forca: 50, desde: 2014 },
  "maranhao": { nome: "Maranhão", sigla: "MAC", uf: "MA", cores: ["#1546a0", "#d3111f"], cidade: "São Luís", estadio: "Castelão", div: "R", forca: 49, desde: 2013 },
  "anapolis": { nome: "Anápolis", sigla: "ANA", uf: "GO", cores: ["#d3111f", "#1546a0"], cidade: "Anápolis", estadio: "Jonas Duarte", div: "R", forca: 49, desde: 2013 },
  "nacional-am": { nome: "Nacional-AM", sigla: "NAC", uf: "AM", cores: ["#1546a0", "#ffffff"], cidade: "Manaus", estadio: "Colina", div: "R", forca: 48, desde: 2013 },
  "uberlandia": { nome: "Uberlândia", sigla: "UBE", uf: "MG", cores: ["#0a7a43", "#ffffff"], cidade: "Uberlândia", estadio: "Parque do Sabiá", div: "R", forca: 48, desde: 2014 },
  "operario-pr": { nome: "Operário-PR", sigla: "OPE", uf: "PR", cores: ["#111111", "#ffffff"], cidade: "Ponta Grossa", estadio: "Germano Krüger", div: "R", forca: 51, desde: 2015 },
  "maringa": { nome: "Maringá", sigla: "MGA", uf: "PR", cores: ["#111111", "#d3111f"], cidade: "Maringá", estadio: "Willie Davids", div: "R", forca: 51, desde: 2014 },
  "ferroviaria": { nome: "Ferroviária", sigla: "FER", uf: "SP", cores: ["#7a1430", "#ffffff"], cidade: "Araraquara", estadio: "Fonte Luminosa", div: "R", forca: 50, desde: 2014 },
  "novorizontino": { nome: "Novorizontino", sigla: "NOV", uf: "SP", cores: ["#f4c300", "#111111"], cidade: "Novo Horizonte", estadio: "Jorge Ismael de Biasi", div: "R", forca: 50, desde: 2016 },
  "sao-bernardo": { nome: "São Bernardo", sigla: "SBE", uf: "SP", cores: ["#f4c300", "#111111"], cidade: "São Bernardo do Campo", estadio: "Primeiro de Maio", div: "R", forca: 50, desde: 2017 },
  "inter-de-limeira": { nome: "Inter de Limeira", sigla: "INL", uf: "SP", cores: ["#111111", "#ffffff"], cidade: "Limeira", estadio: "Limeirão", div: "R", forca: 49, desde: 2020 },
  "athletic": { nome: "Athletic", sigla: "ATH", uf: "MG", cores: ["#111111", "#ffffff"], cidade: "São João del-Rei", estadio: "Joaquim Portugal", div: "R", forca: 49, desde: 2020 },
  "floresta": { nome: "Floresta", sigla: "FLO", uf: "CE", cores: ["#0a7a43", "#ffffff"], cidade: "Fortaleza", estadio: "Felipe Santiago", div: "R", forca: 48, desde: 2016 },
  "amazonas": { nome: "Amazonas", sigla: "AMZ", uf: "AM", cores: ["#f4c300", "#111111"], cidade: "Manaus", estadio: "Carlos Zamith", div: "R", forca: 49, desde: 2020 },
  "barra-sc": { nome: "Barra-SC", sigla: "BAR", uf: "SC", cores: ["#1b6fc2", "#f4c300"], cidade: "Balneário Camboriú", estadio: "Camilo Mussi", div: "R", forca: 48, desde: 2020 },
  "goiatuba": { nome: "Goiatuba", sigla: "GOT", uf: "GO", cores: ["#1546a0", "#ffffff"], cidade: "Goiatuba", estadio: "Divino Garcia Rosa", div: "R", forca: 47, desde: 2019 },
  "central": { nome: "Central", sigla: "CTL", uf: "PE", cores: ["#111111", "#ffffff"], cidade: "Caruaru", estadio: "Lacerdão", div: "R", forca: 47, desde: 2013 },
  "rio-branco-es": { nome: "Rio Branco-ES", sigla: "RBE", uf: "ES", cores: ["#111111", "#ffffff"], cidade: "Vitória", estadio: "Kleber Andrade", div: "R", forca: 47, desde: 2013 },
  "portuguesa-rj": { nome: "Portuguesa-RJ", sigla: "PRJ", uf: "RJ", cores: ["#ffffff", "#0a7a43"], cidade: "Rio de Janeiro", estadio: "Luso-Brasileiro", div: "R", forca: 47, desde: 2013 },
  "tombense": { nome: "Tombense", sigla: "TOM", uf: "MG", cores: ["#d3111f", "#ffffff"], cidade: "Tombos", estadio: "Almeidão", div: "R", forca: 47, desde: 2014 },
  "marcilio-dias": { nome: "Marcílio Dias", sigla: "MDI", uf: "SC", cores: ["#d3111f", "#1546a0"], cidade: "Itajaí", estadio: "Gigantão das Avenidas", div: "R", forca: 47, desde: 2014 },
  "noroeste": { nome: "Noroeste", sigla: "NOR", uf: "SP", cores: ["#d3111f", "#ffffff"], cidade: "Bauru", estadio: "Alfredão", div: "R", forca: 47, desde: 2014 },
  "sergipe": { nome: "Sergipe", sigla: "SER", uf: "SE", cores: ["#d3111f", "#ffffff"], cidade: "Aracaju", estadio: "Batistão", div: "R", forca: 46, desde: 2013 },
  "confianca": { nome: "Confiança", sigla: "CON", uf: "SE", cores: ["#1546a0", "#ffffff"], cidade: "Aracaju", estadio: "Batistão", div: "R", forca: 46, desde: 2013 },
  "xv-de-piracicaba": { nome: "XV de Piracicaba", sigla: "XVP", uf: "SP", cores: ["#111111", "#ffffff"], cidade: "Piracicaba", estadio: "Barão da Serra Negra", div: "R", forca: 47, desde: 2015 },
  "juazeirense": { nome: "Juazeirense", sigla: "JUA", uf: "BA", cores: ["#f4c300", "#d3111f"], cidade: "Juazeiro", estadio: "Adautão", div: "R", forca: 46, desde: 2013 },
  "jacuipense": { nome: "Jacuipense", sigla: "JAC", uf: "BA", cores: ["#7a1430", "#ffffff"], cidade: "Riachão do Jacuípe", estadio: "Valfredão", div: "R", forca: 46, desde: 2014 },
  "piaui": { nome: "Piauí", sigla: "PIA", uf: "PI", cores: ["#1546a0", "#d3111f"], cidade: "Teresina", estadio: "Albertão", div: "R", forca: 45, desde: 2014 },
  "parnahyba": { nome: "Parnahyba", sigla: "PNB", uf: "PI", cores: ["#1546a0", "#ffffff"], cidade: "Parnaíba", estadio: "Pedro Alelaf", div: "R", forca: 46, desde: 2013 },
  "altos": { nome: "Altos", sigla: "ALT", uf: "PI", cores: ["#0a7a43", "#ffffff"], cidade: "Altos", estadio: "Albertão", div: "R", forca: 46, desde: 2016 },
  "ferroviario": { nome: "Ferroviário", sigla: "FAC", uf: "CE", cores: ["#ffffff", "#d3111f"], cidade: "Fortaleza", estadio: "Presidente Vargas", div: "R", forca: 46, desde: 2015 },
  "imperatriz": { nome: "Imperatriz", sigla: "IMP", uf: "MA", cores: ["#d3111f", "#ffffff"], cidade: "Imperatriz", estadio: "Frei Epifânio", div: "R", forca: 46, desde: 2016 },
  "america-rj": { nome: "America-RJ", sigla: "AME", uf: "RJ", cores: ["#d3111f", "#ffffff"], cidade: "Rio de Janeiro", estadio: "Giulite Coutinho", div: "R", forca: 45, desde: 2014 },
  "agua-santa": { nome: "Água Santa", sigla: "ASN", uf: "SP", cores: ["#ffffff", "#1546a0"], cidade: "Diadema", estadio: "Arena Inamar", div: "R", forca: 46, desde: 2017 },
  "velo-clube": { nome: "Velo Clube", sigla: "VEL", uf: "SP", cores: ["#d3111f", "#0a7a43"], cidade: "Rio Claro", estadio: "Benitão", div: "R", forca: 46, desde: 2017 },
  "sao-jose-rs": { nome: "São José-RS", sigla: "SJO", uf: "RS", cores: ["#ffffff", "#1546a0"], cidade: "Porto Alegre", estadio: "Passo d'Areia", div: "R", forca: 46, desde: 2015 },
  "sao-luiz": { nome: "São Luiz", sigla: "SLZ", uf: "RS", cores: ["#d3111f", "#ffffff"], cidade: "Ijuí", estadio: "19 de Outubro", div: "R", forca: 46, desde: 2016 },
  "fc-cascavel": { nome: "FC Cascavel", sigla: "CAS", uf: "PR", cores: ["#f4c300", "#111111"], cidade: "Cascavel", estadio: "Olímpico Regional", div: "R", forca: 47, desde: 2015 },
  "azuriz": { nome: "Azuriz", sigla: "AZU", uf: "PR", cores: ["#2b8fd8", "#12265c"], cidade: "Pato Branco", estadio: "Os Pioneiros", div: "R", forca: 46, desde: 2019 },
  "sao-joseense": { nome: "São-Joseense", sigla: "SJE", uf: "PR", cores: ["#1546a0", "#f4c300"], cidade: "São José dos Pinhais", estadio: "Pinhão", div: "R", forca: 46, desde: 2018 },
  "moto-club": { nome: "Moto Club", sigla: "MOT", uf: "MA", cores: ["#d3111f", "#111111"], cidade: "São Luís", estadio: "Castelão", div: "R", forca: 45, desde: 2013 },
  "tuna-luso": { nome: "Tuna Luso", sigla: "TUN", uf: "PA", cores: ["#0a7a43", "#ffffff"], cidade: "Belém", estadio: "Souza", div: "R", forca: 45, desde: 2013 },
  "nova-iguacu": { nome: "Nova Iguaçu", sigla: "NIG", uf: "RJ", cores: ["#e8641b", "#ffffff"], cidade: "Nova Iguaçu", estadio: "Laranjão", div: "R", forca: 45, desde: 2014 },
  "democrata-gv": { nome: "Democrata-GV", sigla: "DGV", uf: "MG", cores: ["#111111", "#ffffff"], cidade: "Governador Valadares", estadio: "Mamudão", div: "R", forca: 46, desde: 2015 },
  "pouso-alegre": { nome: "Pouso Alegre", sigla: "POU", uf: "MG", cores: ["#d3111f", "#111111"], cidade: "Pouso Alegre", estadio: "Manduzão", div: "R", forca: 46, desde: 2018 },
  "atletico-ba": { nome: "Atlético-BA", sigla: "ABA", uf: "BA", cores: ["#d3111f", "#111111"], cidade: "Alagoinhas", estadio: "Carneirão", div: "R", forca: 45, desde: 2016 },
  "operario-ms": { nome: "Operário-MS", sigla: "OMS", uf: "MS", cores: ["#111111", "#ffffff"], cidade: "Campo Grande", estadio: "Moreninhas", div: "R", forca: 45, desde: 2014 },
  "operario-vg": { nome: "Operário-VG", sigla: "OVG", uf: "MT", cores: ["#0a7a43", "#d3111f"], cidade: "Várzea Grande", estadio: "Dito Souza", div: "R", forca: 45, desde: 2015 },
  "uniao-rondonopolis": { nome: "União Rondonópolis", sigla: "UNR", uf: "MT", cores: ["#d3111f", "#ffffff"], cidade: "Rondonópolis", estadio: "Luthero Lopes", div: "R", forca: 45, desde: 2014 },
  "tocantinopolis": { nome: "Tocantinópolis", sigla: "TOC", uf: "TO", cores: ["#0a7a43", "#ffffff"], cidade: "Tocantinópolis", estadio: "Ribeirão", div: "R", forca: 45, desde: 2014 },
  "manaus": { nome: "Manaus", sigla: "MAO", uf: "AM", cores: ["#0a7a43", "#ffffff"], cidade: "Manaus", estadio: "Arena da Amazônia", div: "R", forca: 45, desde: 2015 },
  "atletico-ce": { nome: "Atlético-CE", sigla: "ACE", uf: "CE", cores: ["#ffffff", "#d3111f"], cidade: "Fortaleza", estadio: "Domingão", div: "R", forca: 45, desde: 2016 },
  "sao-raimundo-rr": { nome: "São Raimundo-RR", sigla: "SRR", uf: "RR", cores: ["#1546a0", "#ffffff"], cidade: "Boa Vista", estadio: "Canarinho", div: "R", forca: 45, desde: 2014 },
  "trem": { nome: "Trem", sigla: "TRE", uf: "AP", cores: ["#d3111f", "#111111"], cidade: "Macapá", estadio: "Augusto Antunes", div: "R", forca: 45, desde: 2015 },
  "galvez": { nome: "Galvez", sigla: "GAL", uf: "AC", cores: ["#f4c300", "#ffffff"], cidade: "Rio Branco", estadio: "Arena da Floresta", div: "R", forca: 45, desde: 2016 },
  "lagarto": { nome: "Lagarto", sigla: "LAG", uf: "SE", cores: ["#0a7a43", "#ffffff"], cidade: "Lagarto", estadio: "Barretão", div: "R", forca: 45, desde: 2014 },
  "real-noroeste": { nome: "Real Noroeste", sigla: "RNO", uf: "ES", cores: ["#ffffff", "#0a7a43"], cidade: "Águia Branca", estadio: "José Olímpio da Rocha", div: "R", forca: 45, desde: 2014 },
  "vitoria-es": { nome: "Vitória-ES", sigla: "VES", uf: "ES", cores: ["#1546a0", "#ffffff"], cidade: "Vitória", estadio: "Salvador Costa", div: "R", forca: 45, desde: 2014 },
  "guarany-de-bage": { nome: "Guarany de Bagé", sigla: "GUB", uf: "RS", cores: ["#d3111f", "#ffffff"], cidade: "Bagé", estadio: "Estrela D'Alva", div: "R", forca: 45, desde: 2015 },
  "retro": { nome: "Retrô", sigla: "RET", uf: "PE", cores: ["#1546a0", "#f4c300"], cidade: "Camaragibe", estadio: "Arena de Pernambuco", div: "R", forca: 47, desde: 2018 },
  "porto-velho": { nome: "Porto Velho", sigla: "PVH", uf: "RO", cores: ["#ffffff", "#1546a0"], cidade: "Porto Velho", estadio: "Aluizão", div: "R", forca: 45, desde: 2018 },
  "cse": { nome: "CSE", sigla: "CSE", uf: "AL", cores: ["#0a7a43", "#d3111f"], cidade: "Palmeira dos Índios", estadio: "Juca Sampaio", div: "R", forca: 45, desde: 2014 },
  "iguatu": { nome: "Iguatu", sigla: "IGU", uf: "CE", cores: ["#1546a0", "#ffffff"], cidade: "Iguatu", estadio: "Morenão", div: "R", forca: 45, desde: 2018 },
  "maracana": { nome: "Maracanã", sigla: "MRC", uf: "CE", cores: ["#2b8fd8", "#ffffff"], cidade: "Maracanaú", estadio: "Almir Dutra", div: "R", forca: 45, desde: 2017 },
  "inhumas": { nome: "Inhumas", sigla: "INH", uf: "GO", cores: ["#7a1430", "#ffffff"], cidade: "Inhumas", estadio: "Zico Brandão", div: "R", forca: 45, desde: 2015 },
  "fluminense-pi": { nome: "Fluminense-PI", sigla: "FPI", uf: "PI", cores: ["#7a1430", "#0a7a43"], cidade: "Teresina", estadio: "Lindolfo Monteiro", div: "R", forca: 45, desde: 2015 },
  "capital-df": { nome: "Capital-DF", sigla: "CDF", uf: "DF", cores: ["#2b8fd8", "#111111"], cidade: "Paranoá", estadio: "JK", div: "R", forca: 46, desde: 2020 },
  "manauara": { nome: "Manauara", sigla: "MNR", uf: "AM", cores: ["#e8641b", "#111111"], cidade: "Manaus", estadio: "Colina", div: "R", forca: 46, desde: 2020 },
  "marica": { nome: "Maricá", sigla: "MCA", uf: "RJ", cores: ["#d3111f", "#c9a227"], cidade: "Maricá", estadio: "João Saldanha", div: "R", forca: 46, desde: 2018 },
  "santa-catarina": { nome: "Santa Catarina", sigla: "SCT", uf: "SC", cores: ["#e8641b", "#111111"], cidade: "Rio do Sul", estadio: "Alfredão", div: "R", forca: 45, desde: 2020 },
  "blumenau": { nome: "Blumenau", sigla: "BLU", uf: "SC", cores: ["#7a1430", "#ffffff"], cidade: "Blumenau", estadio: "Monumental do SESI", div: "R", forca: 45, desde: 2020 },
  "betim": { nome: "Betim", sigla: "BET", uf: "MG", cores: ["#1546a0", "#d3111f"], cidade: "Betim", estadio: "Vera Cruz", div: "R", forca: 45, desde: 2021 },
  "porto-ba": { nome: "Porto-BA", sigla: "PBA", uf: "BA", cores: ["#d3111f", "#ffffff"], cidade: "Porto Seguro", estadio: "Agnaldo Bento", div: "R", forca: 45, desde: 2021 },
  "independencia-ac": { nome: "Independência", sigla: "IND", uf: "AC", cores: ["#7a1430", "#0a7a43"], cidade: "Rio Branco", estadio: "Arena da Floresta", div: "R", forca: 44, desde: 2015 },
  "humaita": { nome: "Humaitá", sigla: "HUM", uf: "AC", cores: ["#7a1430", "#ffffff"], cidade: "Porto Acre", estadio: "Arena da Floresta", div: "R", forca: 44, desde: 2016 },
  "guapore": { nome: "Guaporé", sigla: "GUP", uf: "RO", cores: ["#e8641b", "#0a7a43"], cidade: "Rolim de Moura", estadio: "Cassolão", div: "R", forca: 44, desde: 2015 },
  "ivinhema": { nome: "Ivinhema", sigla: "IVI", uf: "MS", cores: ["#1546a0", "#ffffff"], cidade: "Ivinhema", estadio: "Saraivão", div: "R", forca: 44, desde: 2015 },
  "sampaio-correa-rj": { nome: "Sampaio Corrêa-RJ", sigla: "SCR", uf: "RJ", cores: ["#1546a0", "#f4c300"], cidade: "Saquarema", estadio: "Lourivaldão", div: "R", forca: 45, desde: 2021 },
  "iape": { nome: "IAPE", sigla: "IAP", uf: "MA", cores: ["#f4c300", "#1546a0"], cidade: "São Luís", estadio: "Nhozinho Santos", div: "R", forca: 44, desde: 2021 },
  "maguary": { nome: "Maguary", sigla: "MGY", uf: "PE", cores: ["#1546a0", "#ffffff"], cidade: "Bonito", estadio: "Arthur Tavares de Melo", div: "R", forca: 44, desde: 2020 },
  "laguna": { nome: "Laguna", sigla: "LGN", uf: "RN", cores: ["#e4568f", "#111111"], cidade: "Tibau do Sul", estadio: "Frasqueirão", div: "R", forca: 44, desde: 2022 },
  "primavera-mt": { nome: "Primavera-MT", sigla: "PRI", uf: "MT", cores: ["#5b2a86", "#ffffff"], cidade: "Primavera do Leste", estadio: "Cerradão", div: "R", forca: 44, desde: 2021 },
  "abecat": { nome: "ABECAT", sigla: "ABE", uf: "GO", cores: ["#e8641b", "#111111"], cidade: "Ouvidor", estadio: "Luiz Benedito", div: "R", forca: 44, desde: 2021 },
  "decisao": { nome: "Decisão", sigla: "DEC", uf: "PE", cores: ["#1546a0", "#ffffff"], cidade: "Goiana", estadio: "SESC Goiana", div: "R", forca: 44, desde: 2016 },
  "serra-branca": { nome: "Serra Branca", sigla: "SBR", uf: "PB", cores: ["#1546a0", "#0a7a43"], cidade: "Campina Grande", estadio: "Amigão", div: "R", forca: 44, desde: 2021 },
  "oratorio": { nome: "Oratório", sigla: "ORA", uf: "AP", cores: ["#2b8fd8", "#ffffff"], cidade: "Macapá", estadio: "Augusto Antunes", div: "R", forca: 43, desde: 2016 },
  "monte-roraima": { nome: "Monte Roraima", sigla: "MRR", uf: "RR", cores: ["#f4c300", "#0a7a43"], cidade: "Boa Vista", estadio: "Canarinho", div: "R", forca: 43, desde: 2021 },
  "gas": { nome: "GAS", sigla: "GAS", uf: "RR", cores: ["#f4c300", "#1546a0"], cidade: "Boa Vista", estadio: "Canarinho", div: "R", forca: 43, desde: 2015 },
  "tirol": { nome: "Tirol", sigla: "TIR", uf: "CE", cores: ["#1546a0", "#ffffff"], cidade: "Fortaleza", estadio: "Presidente Vargas", div: "R", forca: 44, desde: 2021 },
  "rio-branco-ac": { nome: "Rio Branco-AC", sigla: "RBC", uf: "AC", cores: ["#d3111f", "#ffffff"], cidade: "Rio Branco", estadio: "Arena da Floresta", div: "R", forca: 47, desde: 2013 },
  "boavista-rj": { nome: "Boavista-RJ", sigla: "BVS", uf: "RJ", cores: ["#0a7a43", "#d3111f"], cidade: "Saquarema", estadio: "Elcyr Resende", div: "R", forca: 47, desde: 2014 },
  "river-pi": { nome: "River-PI", sigla: "RIV", uf: "PI", cores: ["#d3111f", "#111111"], cidade: "Teresina", estadio: "Albertão", div: "R", forca: 47, desde: 2015 },
  "villa-nova-mg": { nome: "Villa Nova-MG", sigla: "VNM", uf: "MG", cores: ["#d3111f", "#ffffff"], cidade: "Nova Lima", estadio: "Castor Cifuentes", div: "R", forca: 47, desde: 2013 },
  "globo-rn": { nome: "Globo-RN", sigla: "GLO", uf: "RN", cores: ["#1546a0", "#d3111f"], cidade: "Ceará-Mirim", estadio: "Barrettão", div: "R", forca: 47, desde: 2014 },
  "linense": { nome: "Linense", sigla: "LIN", uf: "SP", cores: ["#d3111f", "#ffffff"], cidade: "Lins", estadio: "Gilbertão", div: "R", forca: 47, desde: 2015 },
  "bangu": { nome: "Bangu", sigla: "BAN", uf: "RJ", cores: ["#d3111f", "#ffffff"], cidade: "Rio de Janeiro", estadio: "Moça Bonita", div: "R", forca: 46, desde: 2013 },
  "resende": { nome: "Resende", sigla: "RES", uf: "RJ", cores: ["#111111", "#ffffff"], cidade: "Resende", estadio: "Estádio do Trabalhador", div: "R", forca: 46, desde: 2013 },
  "potiguar": { nome: "Potiguar", sigla: "POT", uf: "RN", cores: ["#d3111f", "#111111"], cidade: "Mossoró", estadio: "Nogueirão", div: "R", forca: 46, desde: 2013 },
  "fluminense-de-feira": { nome: "Fluminense de Feira", sigla: "FLF", uf: "BA", cores: ["#d3111f", "#0a7a43"], cidade: "Feira de Santana", estadio: "Joia da Princesa", div: "R", forca: 46, desde: 2013 },
  "novo-hamburgo": { nome: "Novo Hamburgo", sigla: "NHA", uf: "RS", cores: ["#1546a0", "#ffffff"], cidade: "Novo Hamburgo", estadio: "Estádio do Vale", div: "R", forca: 46, desde: 2014 },
  "caldense": { nome: "Caldense", sigla: "CLD", uf: "MG", cores: ["#0a7a43", "#ffffff"], cidade: "Poços de Caldas", estadio: "Ronaldão", div: "R", forca: 46, desde: 2013 },
  "placido-de-castro": { nome: "Plácido de Castro", sigla: "PLC", uf: "AC", cores: ["#d3111f", "#1546a0"], cidade: "Plácido de Castro", estadio: "Ferreirão", div: "R", forca: 45, desde: 2013 },
  "desportiva": { nome: "Desportiva", sigla: "DES", uf: "ES", cores: ["#7a1430", "#ffffff"], cidade: "Cariacica", estadio: "Engenheiro Araripe", div: "R", forca: 45, desde: 2013 },
  "genus": { nome: "Genus", sigla: "GEN", uf: "RO", cores: ["#f4c300", "#7a1430"], cidade: "Porto Velho", estadio: "Aluizão", div: "R", forca: 45, desde: 2013 },
  "gurupi": { nome: "Gurupi", sigla: "GUR", uf: "TO", cores: ["#0a7a43", "#ffffff"], cidade: "Gurupi", estadio: "Resendão", div: "R", forca: 45, desde: 2013 }
};

// src/motor/liga.js
var ligaDe = (m, id) => LIGAS.find((k) => m.ligas[k]?.tab[id]) ?? null;
var nomeDaLiga = (k) => k.length > 1 ? `Série D, grupo ${k[1]}` : `Série ${k}`;
function montarRodadas(ids) {
  const v = [...ids], n = v.length, rodadas2 = [];
  if (n % 2) throw new Error("número ímpar de clubes");
  for (let r = 0; r < n - 1; r++) {
    const jogos = [];
    for (let i = 0; i < n / 2; i++) {
      const a = v[i], b = v[n - 1 - i], casa = i === 0 ? r % 2 === 0 : i % 2 === 1;
      jogos.push(casa ? [a, b] : [b, a]);
    }
    rodadas2.push(jogos);
    v.splice(1, 0, v.pop());
  }
  return rodadas2;
}
var cache = /* @__PURE__ */ new Map();
function rodadas(liga) {
  const k = liga.ordem.join();
  if (!cache.has(k)) {
    if (cache.size > 40) cache.clear();
    cache.set(k, montarRodadas(liga.ordem));
  }
  return cache.get(k);
}
var linhaVazia = () => ({ p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, forma: "" });
var novaLiga = (ordem) => ({ ordem, tab: Object.fromEntries(ordem.map((i) => [i, linhaVazia()])), rodada: 0, ultima: [] });
function anotar(tab, casa, fora, gc, gf) {
  const um = (t, f, c) => {
    t.j++;
    t.gp += f;
    t.gc += c;
    const r = f > c ? "V" : f < c ? "D" : "E";
    if (r === "V") {
      t.v++;
      t.p += 3;
    } else if (r === "E") {
      t.e++;
      t.p++;
    } else t.d++;
    t.forma = (t.forma + r).slice(-5);
  };
  um(tab[casa], gc, gf);
  um(tab[fora], gf, gc);
}
function classificar(tab) {
  return Object.keys(tab).sort((x, y) => {
    const a = tab[x], b = tab[y];
    return b.p - a.p || b.v - a.v || b.gp - b.gc - (a.gp - a.gc) || b.gp - a.gp || (x < y ? -1 : 1);
  });
}
var duelo = (melhor, pior) => ({ melhor, pior, jogos: [] });
function montarMata(ordem) {
  const { B, C, D1, D2 } = ordem, um = (v) => [duelo(v[2], v[5]), duelo(v[3], v[4])];
  return { B: um(B), C: um(C), D: [duelo(D1[0], D2[3]), duelo(D1[1], D2[2]), duelo(D2[0], D1[3]), duelo(D2[1], D1[2])] };
}
var noMata = (m, id) => Object.values(m.mata ?? {}).flat().find((x) => x.melhor === id || x.pior === id) ?? null;
function vencedor(c) {
  if (c.jogos.length < 2) return null;
  const melhor = c.jogos[0].gf + c.jogos[1].gc, pior = c.jogos[0].gc + c.jogos[1].gf;
  return melhor >= pior ? c.melhor : c.pior;
}

// src/dados/treinadores.js
var TREINADORES = {
  "abel-braga": ["Abel Braga", 1952, 8, 8, 8, 7, "ofensivo"],
  "abel-ferreira": ["Abel Ferreira", 1978, 9, 10, 7, 7, "equilibrado"],
  "adilson-batista": ["Adilson Batista", 1968, 6, 6, 8, 4, "retranqueiro"],
  "adriano-teixeira": ["Adriano Teixeira", 1970.5, 6, 7, 7, 5, "ofensivo"],
  "alberto-valentim": ["Alberto Valentim", 1975, 7, 6, 6, 6, "equilibrado"],
  "alexandre-gallo": ["Alexandre Gallo", 1967, 6, 7, 6, 8, "ofensivo"],
  "anderson-gomes": ["Anderson Gomes", 1971, 6, 7, 6, 4, "equilibrado"],
  "andre-jardine": ["André Jardine", 1979, 6, 6, 6, 6, "retranqueiro"],
  "antonio-carlos-zago": ["Antônio Carlos Zago", 1969, 6, 6, 6, 6, "equilibrado"],
  "antonio-mohamed": ["Antonio Mohamed", 1970, 7, 7, 6, 5, "equilibrado"],
  "antonio-oliveira": ["António Oliveira", 1982, 7, 7, 7, 5, "retranqueiro"],
  "argel-fuchs": ["Argel Fuchs", 1974, 8, 8, 7, 5, "equilibrado"],
  "armando-evangelista": ["Armando Evangelista", 1973, 6, 7, 6, 3, "equilibrado"],
  "artur-jorge": ["Artur Jorge", 1972, 9, 10, 9, 7, "ofensivo"],
  "artur-neto": ["Artur Neto", 1970.5, 6, 6, 5, 5, "equilibrado"],
  "bernardo-franco": ["Bernardo Franco", 1986, 6, 6, 7, 4, "retranqueiro"],
  "bruno-lage": ["Bruno Lage", 1976, 6, 7, 5, 4, "equilibrado"],
  "bruno-lazaroni": ["Bruno Lazaroni", 1980, 6, 7, 6, 5, "equilibrado"],
  "caio-junior": ["Caio Júnior", 1965, 7, 7, 5, 6, "equilibrado", { "ate": 2016 }],
  "carpegiani": ["Carpegiani", 1949, 7, 8, 6, 9, "retranqueiro"],
  "celso-rodrigues": ["Celso Rodrigues", 1970, 7, 7, 8, 4, "equilibrado"],
  "celso-roth": ["Celso Roth", 1957, 6, 5, 7, 4, "retranqueiro"],
  "cesar-lucena": ["César Lucena", 1980, 5, 5, 4, 5, "ofensivo", { "jogou": "César Lucena" }],
  "charles-fabian": ["Charles Fabian", 1968, 6, 7, 7, 6, "equilibrado"],
  "clarence-seedorf": ["Clarence Seedorf", 1976, 6, 7, 8, 6, "ofensivo", { "jogou": "Seedorf" }],
  "claudinei-oliveira": ["Claudinei Oliveira", 1969, 8, 7, 6, 4, "retranqueiro"],
  "claudio-tencati": ["Cláudio Tencati", 1973, 6, 6, 5, 4, "equilibrado"],
  "cleber-xavier": ["Cleber Xavier", 1964, 6, 7, 6, 7, "equilibrado"],
  "clemer": ["Clemer", 1968, 6, 6, 6, 7, "equilibrado"],
  "cristovao-borges": ["Cristóvão Borges", 1959, 8, 8, 7, 4, "ofensivo"],
  "cuca": ["Cuca", 1963, 9, 9, 8, 7, "equilibrado"],
  "dado-cavalcanti": ["Dado Cavalcanti", 1981, 6, 6, 6, 6, "ofensivo"],
  "daniel-paulista": ["Daniel Paulista", 1982, 7, 7, 7, 5, "equilibrado", { "jogou": "Daniel Paulista" }],
  "danny-sergio": ["Danny Sergio", 1970.5, 6, 7, 6, 8, "ofensivo"],
  "davide-ancelotti": ["Davide Ancelotti", 1989, 7, 8, 6, 6, "ofensivo"],
  "diego-aguirre": ["Diego Aguirre", 1965, 7, 7, 6, 7, "retranqueiro"],
  "diego-dabove": ["Diego Dabove", 1973, 6, 6, 6, 5, "equilibrado"],
  "diogo-giacomini": ["Diogo Giacomini", 1979, 5, 5, 6, 5, "ofensivo"],
  "domenec-torrent": ["Domènec Torrent", 1962, 6, 7, 6, 4, "ofensivo"],
  "doriva": ["Doriva", 1972, 6, 6, 6, 5, "ofensivo"],
  "dorival-junior": ["Dorival Júnior", 1962, 9, 8, 8, 8, "equilibrado"],
  "dunga": ["Dunga", 1963, 6, 7, 7, 4, "retranqueiro"],
  "dyego-coelho": ["Dyego Coelho", 1983, 6, 6, 6, 7, "ofensivo"],
  "edgardo-bauza": ["Edgardo Bauza", 1958, 6, 7, 6, 6, "equilibrado"],
  "edson-pimenta": ["Edson Pimenta", 1951, 6, 6, 5, 8, "equilibrado"],
  "eduardo-baptista": ["Eduardo Baptista", 1970, 8, 6, 6, 4, "equilibrado"],
  "eduardo-barroca": ["Eduardo Barroca", 1982, 7, 6, 5, 3, "retranqueiro"],
  "eduardo-barros": ["Eduardo Barros", 1985, 7, 7, 6, 5, "retranqueiro"],
  "eduardo-coudet": ["Eduardo Coudet", 1974, 7, 8, 4, 4, "equilibrado"],
  "eduardo-dominguez": ["Eduardo Domínguez", 1978, 7, 7, 6, 8, "equilibrado"],
  "eduardo-souza": ["Eduardo Souza", 1970.5, 7, 7, 6, 3, "equilibrado"],
  "elano": ["Elano", 1981, 6, 7, 5, 6, "equilibrado", { "jogou": "Elano" }],
  "emerson-avila": ["Emerson Ávila", 1967, 6, 7, 6, 4, "equilibrado"],
  "emerson-cris": ["Emerson Cris", 1970.5, 6, 7, 6, 7, "retranqueiro"],
  "emerson-leao": ["Emerson Leão", 1949, 7, 7, 5, 8, "equilibrado"],
  "enderson-moreira": ["Enderson Moreira", 1971, 8, 7, 7, 6, "retranqueiro"],
  "evando-camillato": ["Evando Camillato", 1977, 5, 5, 4, 5, "equilibrado", { "jogou": "Evando" }],
  "fabian-bustos": ["Fabián Bustos", 1969, 6, 6, 6, 8, "ofensivo"],
  "fabiano-soares": ["Fabiano Soares", 1966, 7, 7, 6, 6, "equilibrado"],
  "fabio-carille": ["Fábio Carille", 1973, 8, 7, 6, 7, "retranqueiro"],
  "fabio-matias": ["Fábio Matias", 1979, 6, 6, 5, 4, "ofensivo"],
  "fabricio-bento": ["Fabrício Bento", 1975, 6, 7, 6, 5, "equilibrado"],
  "falcao": ["Falcão", 1953, 6, 7, 7, 5, "ofensivo"],
  "felipao": ["Felipão", 1948, 9, 9, 9, 6, "retranqueiro"],
  "felipe-conceicao": ["Felipe Conceição", 1979, 6, 6, 6, 7, "equilibrado"],
  "felipe-endres": ["Felipe Endres", 1981, 5, 6, 5, 5, "equilibrado"],
  "felipe-moreira": ["Felipe Moreira", 1981, 6, 7, 6, 6, "equilibrado"],
  "fernandao": ["Fernandão", 1978, 6, 6, 7, 5, "equilibrado", { "ate": 2013 }],
  "fernando-diniz": ["Fernando Diniz", 1974, 8, 7, 6, 7, "ofensivo"],
  "fernando-seabra": ["Fernando Seabra", 1977, 8, 7, 7, 6, "ofensivo"],
  "filipe-luis": ["Filipe Luís", 1985, 9, 10, 9, 5, "equilibrado", { "jogou": "Filipe Luís" }],
  "franclim-carvalho": ["Franclim Carvalho", 1987, 7, 7, 7, 8, "ofensivo"],
  "gabriel-milito": ["Gabriel Milito", 1980, 6, 6, 6, 5, "ofensivo"],
  "geninho": ["Geninho", 1948, 7, 7, 7, 5, "retranqueiro"],
  "gilmar-dal-pozzo": ["Gilmar Dal Pozzo", 1969, 6, 6, 7, 4, "equilibrado"],
  "gilson-kleina": ["Gilson Kleina", 1968, 8, 7, 7, 4, "equilibrado"],
  "givanildo-oliveira": ["Givanildo Oliveira", 1948, 6, 6, 6, 4, "equilibrado"],
  "glauber-ramos": ["Glauber Ramos", 1974, 7, 8, 8, 7, "ofensivo"],
  "guilherme-bossle": ["Guilherme Bossle", 1970.5, 6, 7, 6, 5, "equilibrado"],
  "gustavo-florentin": ["Gustavo Florentín", 1978, 6, 7, 6, 7, "retranqueiro"],
  "gustavo-morinigo": ["Gustavo Morínigo", 1977, 7, 7, 6, 3, "ofensivo"],
  "guto-ferreira": ["Guto Ferreira", 1965, 8, 7, 7, 4, "equilibrado"],
  "helio-dos-anjos": ["Hélio dos Anjos", 1958, 6, 7, 6, 6, "retranqueiro"],
  "hernan-crespo": ["Hernán Crespo", 1975, 7, 7, 8, 6, "equilibrado"],
  "hudson-coutinho": ["Hudson Coutinho", 1972, 6, 7, 6, 6, "equilibrado"],
  "jair-ventura": ["Jair Ventura", 1979, 8, 7, 7, 4, "retranqueiro"],
  "jairo-araujo": ["Jairo Araújo", 1974, 6, 6, 6, 6, "ofensivo"],
  "jayme-de-almeida": ["Jayme de Almeida", 1953, 6, 7, 8, 6, "equilibrado"],
  "joao-burse": ["João Burse", 1982, 6, 6, 5, 6, "equilibrado"],
  "joao-paulo-sanches": ["João Paulo Sanches", 1980, 7, 7, 7, 6, "equilibrado"],
  "joel-santana": ["Joel Santana", 1948, 7, 6, 9, 4, "equilibrado"],
  "jorge-jesus": ["Jorge Jesus", 1954, 9, 10, 7, 5, "ofensivo"],
  "jorge-sampaoli": ["Jorge Sampaoli", 1960, 8, 8, 7, 6, "ofensivo"],
  "jorginho": ["Jorginho", 1964, 8, 7, 8, 3, "equilibrado"],
  "jorginho-silva": ["Jorginho Silva", 1965, 7, 7, 7, 6, "equilibrado"],
  "juan-carlos-osorio": ["Juan Carlos Osorio", 1961, 7, 7, 6, 5, "ofensivo"],
  "juan-vojvoda": ["Juan Vojvoda", 1975, 8, 8, 6, 3, "equilibrado"],
  "juca-antonello": ["Juca Antonello", 1979, 6, 7, 5, 5, "equilibrado"],
  "julinho-camargo": ["Julinho Camargo", 1971, 7, 7, 7, 9, "retranqueiro"],
  "leandro-avila": ["Leandro Ávila", 1971, 6, 7, 6, 7, "ofensivo"],
  "leo-conde": ["Léo Condé", 1978, 7, 6, 6, 3, "equilibrado"],
  "leonardo-jardim": ["Leonardo Jardim", 1974, 8, 9, 6, 5, "ofensivo"],
  "levir-culpi": ["Levir Culpi", 1953, 9, 9, 7, 3, "equilibrado"],
  "lisca": ["Lisca", 1972, 7, 7, 9, 6, "retranqueiro", { "jogou": "Lisca" }],
  "lucho-gonzalez": ["Lucho González", 1981, 6, 6, 6, 6, "equilibrado", { "jogou": "Lucho González" }],
  "lucio-flavio": ["Lúcio Flávio", 1979, 6, 6, 6, 6, "ofensivo", { "jogou": "Lúcio Flávio" }],
  "luis-castro": ["Luís Castro", 1961, 8, 8, 6, 4, "equilibrado"],
  "luis-zubeldia": ["Luis Zubeldía", 1981, 8, 8, 7, 4, "equilibrado"],
  "luiz-fernando-iubel": ["Luiz Fernando Iubel", 1983, 5, 5, 6, 4, "equilibrado"],
  "mano-menezes": ["Mano Menezes", 1962, 9, 9, 9, 4, "retranqueiro"],
  "marcao": ["Marcão", 1972, 8, 8, 7, 6, "equilibrado"],
  "marcelo-cabo": ["Marcelo Cabo", 1966, 7, 7, 6, 3, "equilibrado"],
  "marcelo-chamusca": ["Marcelo Chamusca", 1966, 6, 6, 5, 4, "equilibrado"],
  "marcelo-fernandes": ["Marcelo Fernandes", 1971, 6, 6, 7, 7, "ofensivo"],
  "marcelo-martelotte": ["Marcelo Martelotte", 1968, 6, 6, 6, 6, "equilibrado"],
  "marcelo-oliveira": ["Marcelo Oliveira", 1955, 9, 8, 8, 4, "ofensivo"],
  "marcio-goiano": ["Márcio Goiano", 1969, 6, 6, 6, 5, "ofensivo"],
  "marquinhos-santos": ["Marquinhos Santos", 1979, 7, 7, 5, 3, "retranqueiro"],
  "martin-anselmi": ["Martín Anselmi", 1985, 6, 6, 6, 6, "ofensivo"],
  "martin-palermo": ["Martín Palermo", 1973, 7, 8, 7, 4, "ofensivo"],
  "martin-varini": ["Martín Varini", 1991, 5, 6, 4, 5, "ofensivo"],
  "mauricio-barbieri": ["Maurício Barbieri", 1981, 8, 7, 6, 10, "ofensivo"],
  "miguel-angel-portugal": ["Miguel Ángel Portugal", 1955, 6, 6, 6, 7, "ofensivo"],
  "milton-cruz": ["Milton Cruz", 1957, 6, 7, 6, 5, "ofensivo"],
  "milton-mendes": ["Milton Mendes", 1965, 7, 7, 8, 8, "equilibrado"],
  "muricy-ramalho": ["Muricy Ramalho", 1955, 9, 9, 6, 5, "equilibrado"],
  "ney-franco": ["Ney Franco", 1966, 7, 6, 5, 8, "equilibrado"],
  "odair-hellmann": ["Odair Hellmann", 1977, 8, 8, 6, 5, "equilibrado"],
  "orlando-ribeiro": ["Orlando Ribeiro", 1967, 6, 6, 5, 10, "equilibrado"],
  "osmar-loss": ["Osmar Loss", 1975, 6, 6, 4, 8, "equilibrado"],
  "oswaldo-de-oliveira": ["Oswaldo de Oliveira", 1950, 7, 7, 8, 7, "ofensivo"],
  "pachequinho": ["Pachequinho", 1970, 7, 7, 6, 7, "equilibrado"],
  "paulo-autuori": ["Paulo Autuori", 1956, 8, 8, 7, 6, "retranqueiro"],
  "paulo-bento": ["Paulo Bento", 1969, 6, 6, 6, 6, "ofensivo"],
  "paulo-pezzolano": ["Paulo Pezzolano", 1983, 6, 5, 6, 4, "equilibrado"],
  "paulo-sousa": ["Paulo Sousa", 1970, 6, 7, 6, 5, "equilibrado"],
  "paulo-turra": ["Paulo Turra", 1973, 6, 6, 5, 6, "ofensivo"],
  "pc-gusmao": ["PC Gusmão", 1962, 6, 7, 7, 3, "equilibrado"],
  "pedro-caixinha": ["Pedro Caixinha", 1970, 7, 7, 6, 7, "equilibrado"],
  "pedro-emanuel": ["Pedro Emanuel", 1975, 7, 8, 6, 4, "ofensivo"],
  "pepa": ["Pepa", 1980, 6, 6, 6, 4, "retranqueiro"],
  "pericles-chamusca": ["Péricles Chamusca", 1965, 7, 6, 6, 5, "equilibrado"],
  "petit": ["Petit", 1976, 6, 6, 6, 4, "equilibrado"],
  "pintado": ["Pintado", 1965, 6, 7, 7, 4, "ofensivo"],
  "preto-casagrande": ["Preto Casagrande", 1975, 6, 7, 6, 7, "equilibrado"],
  "rafael-guanaes": ["Rafael Guanaes", 1981, 7, 7, 6, 4, "equilibrado"],
  "rafael-lacerda": ["Rafael Lacerda", 1984, 6, 7, 7, 4, "ofensivo", { "jogou": "Rafael Lacerda" }],
  "rafael-paiva": ["Rafael Paiva", 1984, 7, 7, 8, 6, "equilibrado"],
  "ramon-diaz": ["Ramón Díaz", 1959, 8, 8, 7, 6, "ofensivo"],
  "ramon-menezes": ["Ramon Menezes", 1972, 7, 8, 6, 6, "equilibrado", { "jogou": "Ramon Menezes" }],
  "reinaldo-rueda": ["Reinaldo Rueda", 1957, 6, 6, 6, 6, "retranqueiro"],
  "renato-gaucho": ["Renato Gaúcho", 1962, 9, 9, 9, 5, "ofensivo"],
  "renato-paiva": ["Renato Paiva", 1970, 6, 6, 6, 6, "retranqueiro"],
  "rene-simoes": ["René Simões", 1952, 6, 7, 6, 5, "ofensivo"],
  "ricardo-drubscky": ["Ricardo Drubscky", 1962, 7, 7, 6, 6, "retranqueiro"],
  "ricardo-gareca": ["Ricardo Gareca", 1958, 5, 5, 3, 5, "retranqueiro"],
  "ricardo-gomes": ["Ricardo Gomes", 1964, 6, 6, 6, 5, "ofensivo"],
  "ricardo-sa-pinto": ["Ricardo Sá Pinto", 1972, 6, 6, 6, 5, "equilibrado"],
  "rodrigo-bellao": ["Rodrigo Bellão", 1987, 6, 7, 6, 7, "ofensivo"],
  "rodrigo-santana": ["Rodrigo Santana", 1982, 6, 6, 6, 6, "equilibrado"],
  "roger-machado": ["Roger Machado", 1975, 8, 8, 5, 6, "equilibrado"],
  "rogerio-ceni": ["Rogério Ceni", 1973, 9, 8, 7, 4, "ofensivo", { "jogou": "Rogério Ceni" }],
  "rogerio-micale": ["Rogério Micale", 1969, 6, 6, 5, 6, "retranqueiro"],
  "sergio-guedes": ["Sérgio Guedes", 1962, 6, 6, 6, 5, "equilibrado"],
  "sergio-vieira": ["Sergio Vieira", 1983, 6, 6, 6, 4, "equilibrado"],
  "silas": ["Silas", 1965, 6, 6, 6, 5, "ofensivo"],
  "silvio-criciuma": ["Sílvio Criciúma", 1971, 6, 6, 6, 5, "equilibrado"],
  "sylvinho": ["Sylvinho", 1974, 7, 7, 6, 5, "retranqueiro"],
  "thiago-carpini": ["Thiago Carpini", 1984, 7, 7, 8, 3, "equilibrado", { "jogou": "Thiago Carpini" }],
  "thiago-kosloski": ["Thiago Kosloski", 1981, 7, 7, 7, 6, "ofensivo"],
  "thiago-larghi": ["Thiago Larghi", 1980, 7, 7, 6, 3, "ofensivo"],
  "tiago-nunes": ["Tiago Nunes", 1980, 8, 7, 6, 4, "equilibrado"],
  "tite": ["Tite", 1961, 9, 9, 8, 5, "equilibrado"],
  "umberto-louzer": ["Umberto Louzer", 1980, 6, 6, 7, 5, "retranqueiro"],
  "vadao": ["Vadão", 1956, 7, 7, 6, 7, "ofensivo", { "ate": 2019 }],
  "vagner-mancini": ["Vagner Mancini", 1966, 8, 7, 7, 4, "ofensivo"],
  "vanderlei-luxemburgo": ["Vanderlei Luxemburgo", 1952, 8, 7, 9, 5, "retranqueiro"],
  "vinicius-eutropio": ["Vinícius Eutrópio", 1966, 7, 7, 6, 5, "retranqueiro"],
  "vitor-pereira": ["Vítor Pereira", 1968, 7, 8, 6, 4, "equilibrado"],
  "wagner-lopes": ["Wagner Lopes", 1969, 7, 7, 6, 5, "retranqueiro"],
  "waldemar-lemos": ["Waldemar Lemos", 1954, 6, 6, 6, 5, "retranqueiro"],
  "wesley-carvalho": ["Wesley Carvalho", 1974, 6, 6, 6, 6, "equilibrado"],
  "ze-ricardo": ["Zé Ricardo", 1971, 8, 7, 6, 4, "retranqueiro"],
  "ze-teodoro": ["Zé Teodoro", 1963, 6, 7, 6, 4, "retranqueiro"]
};
var BANCOS = {
  2012: { "atletico-go": "adilson-batista helio-dos-anjos artur-neto jairo-araujo", "atletico-mg": "cuca", "bahia": "falcao caio-junior jorginho-silva", "botafogo": "oswaldo-de-oliveira", "corinthians": "tite", "coritiba": "marcelo-oliveira marquinhos-santos", "cruzeiro": "celso-roth", "figueirense": "argel-fuchs helio-dos-anjos marcio-goiano", "flamengo": "joel-santana dorival-junior", "fluminense": "abel-braga", "gremio": "vanderlei-luxemburgo", "internacional": "dorival-junior fernandao", "nautico": "alexandre-gallo", "palmeiras": "felipao gilson-kleina", "ponte-preta": "gilson-kleina guto-ferreira", "portuguesa": "geninho", "santos": "muricy-ramalho", "sao-paulo": "emerson-leao ney-franco", "sport": "vagner-mancini waldemar-lemos sergio-guedes", "vasco": "cristovao-borges marcelo-oliveira" },
  2013: { "athletico-pr": "ricardo-drubscky vagner-mancini", "atletico-mg": "cuca", "bahia": "cristovao-borges", "botafogo": "oswaldo-de-oliveira", "corinthians": "tite", "coritiba": "marquinhos-santos pericles-chamusca", "criciuma": "vadao silvio-criciuma argel-fuchs", "cruzeiro": "marcelo-oliveira", "flamengo": "jorginho mano-menezes jayme-de-almeida", "fluminense": "abel-braga vanderlei-luxemburgo dorival-junior", "goias": "enderson-moreira", "gremio": "vanderlei-luxemburgo renato-gaucho", "internacional": "dunga clemer", "nautico": "silas ze-teodoro jorginho-silva marcelo-martelotte", "ponte-preta": "guto-ferreira carpegiani jorginho", "portuguesa": "edson-pimenta guto-ferreira", "santos": "muricy-ramalho claudinei-oliveira", "sao-paulo": "ney-franco paulo-autuori muricy-ramalho", "vasco": "paulo-autuori dorival-junior adilson-batista", "vitoria": "caio-junior ney-franco" },
  2014: { "athletico-pr": "miguel-angel-portugal leandro-avila doriva claudinei-oliveira", "atletico-mg": "levir-culpi", "bahia": "marquinhos-santos charles-fabian gilson-kleina", "botafogo": "vagner-mancini", "chapecoense": "gilmar-dal-pozzo celso-rodrigues jorginho-silva", "corinthians": "mano-menezes", "coritiba": "celso-roth marquinhos-santos", "criciuma": "wagner-lopes gilmar-dal-pozzo", "cruzeiro": "marcelo-oliveira", "figueirense": "guto-ferreira argel-fuchs", "flamengo": "ney-franco vanderlei-luxemburgo", "fluminense": "cristovao-borges", "goias": "ricardo-drubscky", "gremio": "enderson-moreira felipao", "internacional": "abel-braga", "palmeiras": "gilson-kleina ricardo-gareca dorival-junior", "santos": "oswaldo-de-oliveira enderson-moreira", "sao-paulo": "muricy-ramalho", "sport": "eduardo-baptista", "vitoria": "ney-franco jorginho-silva" },
  2015: { "athletico-pr": "milton-mendes cristovao-borges", "atletico-mg": "levir-culpi", "avai": "gilson-kleina", "chapecoense": "vinicius-eutropio guto-ferreira", "corinthians": "tite", "coritiba": "marquinhos-santos ney-franco", "cruzeiro": "marcelo-oliveira vanderlei-luxemburgo mano-menezes", "figueirense": "argel-fuchs hudson-coutinho rene-simoes", "flamengo": "vanderlei-luxemburgo cristovao-borges oswaldo-de-oliveira", "fluminense": "enderson-moreira eduardo-baptista", "goias": "helio-dos-anjos julinho-camargo danny-sergio", "gremio": "roger-machado", "internacional": "diego-aguirre argel-fuchs", "joinville": "adilson-batista pc-gusmao", "palmeiras": "oswaldo-de-oliveira marcelo-oliveira", "ponte-preta": "guto-ferreira doriva felipe-moreira", "santos": "marcelo-fernandes dorival-junior", "sao-paulo": "milton-cruz juan-carlos-osorio doriva", "sport": "eduardo-baptista falcao", "vasco": "doriva celso-roth jorginho" },
  2016: { "america-mg": "givanildo-oliveira sergio-vieira enderson-moreira", "athletico-pr": "paulo-autuori", "atletico-mg": "marcelo-oliveira", "botafogo": "ricardo-gomes jair-ventura", "chapecoense": "guto-ferreira caio-junior", "corinthians": "tite fabio-carille cristovao-borges oswaldo-de-oliveira", "coritiba": "gilson-kleina pachequinho carpegiani", "cruzeiro": "paulo-bento mano-menezes", "figueirense": "vinicius-eutropio argel-fuchs marquinhos-santos", "flamengo": "ze-ricardo", "fluminense": "levir-culpi marcao", "gremio": "roger-machado renato-gaucho", "internacional": "argel-fuchs falcao celso-roth", "palmeiras": "cuca", "ponte-preta": "eduardo-baptista", "santa-cruz": "milton-mendes adriano-teixeira doriva", "santos": "dorival-junior", "sao-paulo": "edgardo-bauza ricardo-gomes", "sport": "oswaldo-de-oliveira daniel-paulista", "vitoria": "vagner-mancini argel-fuchs" },
  2017: { "athletico-pr": "eduardo-baptista fabiano-soares", "atletico-go": "doriva joao-paulo-sanches", "atletico-mg": "roger-machado rogerio-micale oswaldo-de-oliveira", "avai": "claudinei-oliveira", "bahia": "guto-ferreira jorginho preto-casagrande carpegiani", "botafogo": "jair-ventura", "chapecoense": "vagner-mancini vinicius-eutropio emerson-cris gilson-kleina", "corinthians": "fabio-carille", "coritiba": "pachequinho marcelo-oliveira", "cruzeiro": "mano-menezes", "flamengo": "ze-ricardo reinaldo-rueda", "fluminense": "abel-braga", "gremio": "renato-gaucho", "palmeiras": "cuca alberto-valentim", "ponte-preta": "gilson-kleina eduardo-baptista", "santos": "dorival-junior elano levir-culpi", "sao-paulo": "rogerio-ceni dorival-junior", "sport": "vanderlei-luxemburgo daniel-paulista", "vasco": "milton-mendes ze-ricardo", "vitoria": "alexandre-gallo vagner-mancini" },
  2018: { "america-mg": "enderson-moreira adilson-batista givanildo-oliveira", "athletico-pr": "fernando-diniz tiago-nunes", "atletico-mg": "thiago-larghi levir-culpi", "bahia": "guto-ferreira enderson-moreira", "botafogo": "alberto-valentim ze-ricardo", "ceara": "marcelo-chamusca lisca", "chapecoense": "gilson-kleina guto-ferreira claudinei-oliveira", "corinthians": "fabio-carille osmar-loss jair-ventura", "cruzeiro": "mano-menezes", "flamengo": "mauricio-barbieri dorival-junior", "fluminense": "abel-braga marcelo-oliveira", "gremio": "renato-gaucho", "internacional": "odair-hellmann", "palmeiras": "roger-machado felipao", "parana": "rogerio-micale claudinei-oliveira dado-cavalcanti", "santos": "jair-ventura cuca", "sao-paulo": "diego-aguirre andre-jardine", "sport": "claudinei-oliveira eduardo-baptista milton-mendes", "vasco": "ze-ricardo jorginho alberto-valentim", "vitoria": "vagner-mancini joao-burse carpegiani" },
  2019: { "athletico-pr": "tiago-nunes eduardo-barros", "atletico-mg": "rodrigo-santana vagner-mancini", "avai": "geninho alberto-valentim evando-camillato", "bahia": "roger-machado", "botafogo": "eduardo-barroca alberto-valentim", "ceara": "enderson-moreira adilson-batista", "chapecoense": "ney-franco emerson-cris marquinhos-santos", "corinthians": "fabio-carille dyego-coelho", "cruzeiro": "mano-menezes rogerio-ceni abel-braga", "csa": "marcelo-cabo argel-fuchs", "flamengo": "abel-braga jorge-jesus", "fluminense": "fernando-diniz marcao oswaldo-de-oliveira", "fortaleza": "rogerio-ceni ze-ricardo", "goias": "claudinei-oliveira ney-franco", "gremio": "renato-gaucho", "internacional": "odair-hellmann ze-ricardo", "palmeiras": "felipao mano-menezes", "santos": "jorge-sampaoli", "sao-paulo": "cuca fernando-diniz", "vasco": "vanderlei-luxemburgo" },
  2020: { "athletico-pr": "dorival-junior eduardo-barros paulo-autuori", "atletico-go": "vagner-mancini eduardo-souza marcelo-cabo", "atletico-mg": "jorge-sampaoli", "bahia": "roger-machado mano-menezes dado-cavalcanti", "botafogo": "paulo-autuori bruno-lazaroni eduardo-barroca", "bragantino": "felipe-conceicao mauricio-barbieri", "ceara": "guto-ferreira", "corinthians": "tiago-nunes dyego-coelho vagner-mancini", "coritiba": "eduardo-barroca jorginho rodrigo-santana gustavo-morinigo", "flamengo": "domenec-torrent rogerio-ceni", "fluminense": "odair-hellmann marcao", "fortaleza": "rogerio-ceni marcelo-chamusca enderson-moreira", "goias": "glauber-ramos thiago-larghi enderson-moreira", "gremio": "renato-gaucho", "internacional": "eduardo-coudet abel-braga", "palmeiras": "vanderlei-luxemburgo abel-ferreira", "santos": "cuca", "sao-paulo": "fernando-diniz", "sport": "daniel-paulista jair-ventura", "vasco": "ramon-menezes ricardo-sa-pinto vanderlei-luxemburgo" },
  2021: { "america-mg": "vagner-mancini marquinhos-santos", "athletico-pr": "antonio-oliveira alberto-valentim", "atletico-go": "eduardo-barroca eduardo-souza marcelo-cabo", "atletico-mg": "cuca", "bahia": "dado-cavalcanti diego-dabove guto-ferreira", "bragantino": "mauricio-barbieri", "ceara": "guto-ferreira tiago-nunes", "chapecoense": "jair-ventura pintado felipe-endres", "corinthians": "sylvinho", "cuiaba": "luiz-fernando-iubel jorginho", "flamengo": "rogerio-ceni renato-gaucho", "fluminense": "roger-machado marcao", "fortaleza": "juan-vojvoda", "gremio": "tiago-nunes felipao vagner-mancini", "internacional": "diego-aguirre", "juventude": "marquinhos-santos jair-ventura", "palmeiras": "abel-ferreira", "santos": "fernando-diniz fabio-carille", "sao-paulo": "hernan-crespo rogerio-ceni", "sport": "umberto-louzer gustavo-florentin" },
  2022: { "america-mg": "vagner-mancini", "athletico-pr": "fabio-carille felipao", "atletico-go": "umberto-louzer jorginho eduardo-souza", "atletico-mg": "antonio-mohamed cuca", "avai": "eduardo-barroca lisca fabricio-bento", "botafogo": "luis-castro", "bragantino": "mauricio-barbieri", "ceara": "dorival-junior marquinhos-santos juca-antonello lucho-gonzalez", "corinthians": "vitor-pereira", "coritiba": "gustavo-morinigo guto-ferreira", "cuiaba": "pintado antonio-oliveira", "flamengo": "paulo-sousa dorival-junior", "fluminense": "fernando-diniz", "fortaleza": "juan-vojvoda", "goias": "jair-ventura", "internacional": "mano-menezes", "juventude": "eduardo-baptista umberto-louzer celso-roth", "palmeiras": "abel-ferreira", "santos": "fabian-bustos lisca orlando-ribeiro", "sao-paulo": "rogerio-ceni" },
  2023: { "america-mg": "vagner-mancini fabian-bustos diogo-giacomini", "athletico-pr": "paulo-turra wesley-carvalho", "atletico-mg": "eduardo-coudet felipao", "bahia": "renato-paiva rogerio-ceni", "botafogo": "luis-castro bruno-lage lucio-flavio", "bragantino": "pedro-caixinha", "corinthians": "vanderlei-luxemburgo mano-menezes", "coritiba": "antonio-carlos-zago thiago-kosloski", "cruzeiro": "pepa ze-ricardo", "cuiaba": "antonio-oliveira", "flamengo": "jorge-sampaoli tite", "fluminense": "fernando-diniz", "fortaleza": "juan-vojvoda", "goias": "emerson-avila armando-evangelista", "gremio": "renato-gaucho", "internacional": "mano-menezes eduardo-coudet", "palmeiras": "abel-ferreira", "santos": "odair-hellmann paulo-turra marcelo-fernandes", "sao-paulo": "dorival-junior", "vasco": "mauricio-barbieri ramon-diaz" },
  2024: { "athletico-pr": "cuca juca-antonello martin-varini lucho-gonzalez", "atletico-go": "jair-ventura anderson-gomes vagner-mancini umberto-louzer", "atletico-mg": "gabriel-milito", "bahia": "rogerio-ceni", "botafogo": "artur-jorge", "bragantino": "pedro-caixinha fernando-seabra", "corinthians": "antonio-oliveira ramon-diaz", "criciuma": "claudio-tencati", "cruzeiro": "fernando-seabra fernando-diniz", "cuiaba": "petit bernardo-franco", "flamengo": "tite filipe-luis", "fluminense": "fernando-diniz mano-menezes", "fortaleza": "juan-vojvoda", "gremio": "renato-gaucho", "internacional": "eduardo-coudet roger-machado", "juventude": "roger-machado jair-ventura fabio-matias", "palmeiras": "abel-ferreira", "sao-paulo": "luis-zubeldia", "vasco": "ramon-diaz rafael-paiva", "vitoria": "leo-conde thiago-carpini" },
  2025: { "atletico-mg": "cuca jorge-sampaoli", "bahia": "rogerio-ceni", "botafogo": "renato-paiva davide-ancelotti", "bragantino": "fernando-seabra vagner-mancini", "ceara": "leo-conde", "corinthians": "dorival-junior", "cruzeiro": "leonardo-jardim", "flamengo": "filipe-luis", "fluminense": "renato-gaucho luis-zubeldia", "fortaleza": "juan-vojvoda renato-paiva martin-palermo", "gremio": "mano-menezes", "internacional": "roger-machado ramon-diaz", "juventude": "fabio-matias claudio-tencati thiago-carpini", "mirassol": "rafael-guanaes", "palmeiras": "abel-ferreira", "santos": "cleber-xavier juan-vojvoda", "sao-paulo": "luis-zubeldia hernan-crespo", "sport": "pepa cesar-lucena daniel-paulista", "vasco": "fabio-carille fernando-diniz", "vitoria": "thiago-carpini fabio-carille jair-ventura" },
  2026: { "athletico-pr": "odair-hellmann", "atletico-mg": "eduardo-dominguez", "bahia": "rogerio-ceni", "botafogo": "martin-anselmi rodrigo-bellao franclim-carvalho tite", "bragantino": "vagner-mancini", "chapecoense": "gilmar-dal-pozzo fabio-matias rafael-lacerda", "corinthians": "dorival-junior fernando-diniz clarence-seedorf", "coritiba": "fernando-seabra guilherme-bossle", "cruzeiro": "tite artur-jorge", "flamengo": "leonardo-jardim", "fluminense": "luis-zubeldia marcao", "gremio": "luis-castro renato-gaucho", "internacional": "paulo-pezzolano eduardo-baptista", "mirassol": "rafael-guanaes", "palmeiras": "abel-ferreira", "remo": "juan-carlos-osorio leo-conde thiago-carpini", "santos": "juan-vojvoda cuca", "sao-paulo": "hernan-crespo roger-machado dorival-junior", "vasco": "fernando-diniz renato-gaucho pedro-emanuel", "vitoria": "jair-ventura" }
};

// src/dados/tecnicos.js
var TECNICOS = [
  { id: "juca", nome: "Juca Bronca", olho: 2, tatica: 6, motivacao: 5, base: 3, estilo: "equilibrado", salario: 2200, ate: "D", frase: "Barato por um motivo: os titulares dele são vitalícios." },
  { id: "gogo", nome: "Beto Gogó", olho: 3, tatica: 4, motivacao: 9, base: 5, estilo: "ofensivo", salario: 2900, ate: "D", frase: "O grupo corre por ele. A escalação ele resolve no palpite." },
  { id: "retranca", nome: "Nivaldo Tranca", olho: 5, tatica: 7, motivacao: 5, base: 2, estilo: "retranqueiro", salario: 3400, ate: "D", frase: "Especialista em sofrer. Considera um a zero um exagero." },
  { id: "nena", nome: "Nena da Base", olho: 6, tatica: 5, motivacao: 6, base: 10, estilo: "ofensivo", salario: 4200, ate: "D", frase: "Revelou meio interior do estado. Prefere errar com um jovem." },
  { id: "capitao", nome: "Capitão Rosa", olho: 6, tatica: 6, motivacao: 6, base: 5, estilo: "retranqueiro", salario: 4600, ate: "D", frase: "Disciplina, linha baixa e nenhum sorriso. Rende fora de casa." },
  { id: "cida", nome: "Cida Monteiro", f: true, olho: 7, tatica: 5, motivacao: 7, base: 7, estilo: "ofensivo", salario: 5400, ate: "D", frase: "Bom ambiente, pressão alta e pouca paciência com zagueiro lento." },
  { id: "prancheta", nome: "Evaldo Prancheta", olho: 8, tatica: 7, motivacao: 3, base: 5, estilo: "equilibrado", salario: 5800, ate: "D", frase: "Lê o jogo como poucos. A preleção dura quarenta minutos." },
  { id: "toninho", nome: "Toninho Várzea", olho: 5, tatica: 3, motivacao: 8, base: 6, estilo: "equilibrado", salario: 2600, ate: "D", frase: "Conhece todo campo de terra do país. Desconhece planilha." },
  { id: "dalva", nome: "Dalva Cronômetro", f: true, olho: 6, tatica: 7, motivacao: 4, base: 4, estilo: "equilibrado", salario: 4100, ate: "D", frase: "Treino começa às oito. Às oito e um, o portão está trancado." },
  { id: "zeca", nome: "Zeca Contra-Ataque", olho: 4, tatica: 6, motivacao: 7, base: 4, estilo: "retranqueiro", salario: 3300, ate: "D", frase: "Entrega a bola de propósito. Às vezes, o jogo também." },
  { id: "ubiratan", nome: "Ubiratan Pé-Quente", olho: 5, tatica: 5, motivacao: 7, base: 5, estilo: "ofensivo", salario: 3700, ate: "D", frase: "Quatro acessos no currículo. Ninguém sabe explicar três deles." },
  { id: "glorinha", nome: "Glorinha Peneira", f: true, olho: 7, tatica: 4, motivacao: 5, base: 9, estilo: "equilibrado", salario: 4400, ate: "D", frase: "Garimpa jogador em torneio de bairro e acerta mais do que erra." },
  { id: "osvaldao", nome: "Osvaldão Grito", olho: 4, tatica: 5, motivacao: 8, base: 3, estilo: "ofensivo", salario: 3e3, ate: "D", frase: "Ouvido do outro lado da avenida. O elenco também ouve." },
  { id: "lia", nome: "Lia Sampaio", f: true, olho: 9, tatica: 6, motivacao: 5, base: 6, estilo: "equilibrado", salario: 7200, ate: "D", frase: "Veio da análise de desempenho. Cara, metódica e quase sempre certa." },
  { id: "valter", nome: "Valter Meio-Termo", olho: 6, tatica: 7, motivacao: 6, base: 5, estilo: "equilibrado", salario: 7600, ate: "C", frase: "Nunca foi campeão, nunca foi rebaixado. O conselho adora." },
  { id: "marlene", nome: "Marlene Linha Alta", f: true, olho: 7, tatica: 8, motivacao: 5, base: 6, estilo: "ofensivo", salario: 10500, ate: "C", frase: "Marca no campo do adversário. O goleiro reza no nosso." },
  { id: "heitor", nome: "Heitor Bola Parada", olho: 6, tatica: 8, motivacao: 6, base: 4, estilo: "retranqueiro", salario: 9400, ate: "C", frase: "Metade dos gols sai de escanteio. A outra metade, de falta." },
  { id: "cassia", nome: "Cássia Vestiário", f: true, olho: 7, tatica: 6, motivacao: 9, base: 6, estilo: "equilibrado", salario: 11500, ate: "C", frase: "Grupo rachado vira família em duas semanas. Já o contrário, nunca se viu." },
  { id: "amadeu", nome: "Amadeu Relatório", olho: 9, tatica: 7, motivacao: 4, base: 7, estilo: "equilibrado", salario: 13e3, ate: "C", frase: "Manda vinte páginas por semana. As primeiras duas são boas." },
  { id: "nestor", nome: "Nestor Ataque Total", olho: 7, tatica: 7, motivacao: 8, base: 6, estilo: "ofensivo", salario: 22e3, ate: "B", frase: "Quatro a três é o placar favorito. Serve para os dois lados." },
  { id: "iracema", nome: "Iracema Muralha", f: true, olho: 8, tatica: 9, motivacao: 6, base: 5, estilo: "retranqueiro", salario: 26e3, ate: "B", frase: "Sofreu onze gols em uma temporada. Ainda reclama de três." },
  { id: "saulo", nome: "Saulo Projeto", olho: 8, tatica: 8, motivacao: 6, base: 9, estilo: "equilibrado", salario: 3e4, ate: "B", frase: "Pede três anos de contrato e entrega em dois. Pede tudo por escrito." },
  { id: "verena", antigo: true, nome: "Verena Copeira", f: true, olho: 8, tatica: 8, motivacao: 9, base: 5, estilo: "equilibrado", salario: 62e3, ate: "A", frase: "Jogo grande é com ela. Jogo pequeno ela delega." },
  { id: "leopoldo", antigo: true, nome: "Leopoldo Catedrático", olho: 9, tatica: 9, motivacao: 6, base: 6, estilo: "equilibrado", salario: 78e3, ate: "A", frase: "Escreveu o livro. Cita o livro. Assina o livro no intervalo." },
  { id: "aurora", antigo: true, nome: "Aurora Vertigem", f: true, olho: 9, tatica: 9, motivacao: 8, base: 7, estilo: "ofensivo", salario: 98e3, ate: "A", frase: "Cobra caro, joga bonito e não atende antes das dez." }
];
var INTERINO = { id: "interino", nome: "O auxiliar da casa", olho: 4, tatica: 4, motivacao: 5, base: 5, estilo: "equilibrado", salario: 1200, ate: "D", frase: "Assume enquanto você não contrata ninguém. Aceita café." };
var PATROCINIOS = [
  { id: "reboco", nome: "Construtora Reboco", tipo: "fixo", frase: "Valor fixo, ganhe ou perca. Previsível, ao contrário das obras deles." },
  { id: "cimento", nome: "Cimento Quase Seco", tipo: "fixo", frase: "Paga em dia e nunca pergunta o placar." },
  { id: "colchoes", nome: "Colchões Sono Leve", tipo: "fixo", frase: "Contrato tranquilo. A marca combina com o segundo tempo." },
  { id: "funeraria", nome: "Funerária Último Lance", tipo: "vitoria", frase: "Fixo menor e bônus por vitória. Eles preferem o time vivo." },
  { id: "pneus", nome: "Pneus Meia-Vida", tipo: "vitoria", frase: "Só paga bem quando o time roda. Empate não conta." },
  { id: "parafuso", nome: "Ferragens Parafuso Solto", tipo: "vitoria", frase: "Bônus por vitória, depositado na segunda-feira, em moedas." },
  { id: "frigorifico", nome: "Frigorífico Boi Sério", tipo: "acesso", frase: "Quer a marca uma divisão acima. Se subir, paga muito. Se não subir, você se vira." },
  { id: "consorcio", nome: "Consórcio Um Dia Sai", tipo: "acesso", frase: "Acredita em contemplação. Aposta tudo no fim da temporada." },
  { id: "mercado", nome: "Supermercado Leve Três", tipo: "acesso", frase: "Leva três temporadas pelo preço de uma, desde que o time suba nesta." }
];

// src/motor/treinadores.js
var ULTIMO = Math.max(...Object.keys(BANCOS).map(Number));
var ESFRIA = 0.35;
var RECENTE = 2;
var NOVATOS = 3;
var IDADE_MAX = 72;
var multaDe = (x) => x.id === "interino" ? 0 : x.salario * 8;
var nota = (x) => x.olho + 1.5 * x.tatica + 0.8 * x.motivacao + 0.4 * x.base;
var comPreco = (x) => ({ ...x, daA: true, salario: Math.round(50 * Math.exp(0.14 * (nota(x) - 28.5))) * 1e3, ate: nota(x) <= 25 ? "B" : "A" });
function novato(id) {
  const [, ano, k] = id.split("-");
  if (!(+ano > ULTIMO && +ano < 9999 && +k >= 0 && +k < NOVATOS && id === `novo-${+ano}-${+k}`)) return null;
  const n = (t, a2, b2) => a2 + Math.floor(fixo(id + "|" + t) * (b2 - a2 + 1)), um = (t, v) => v[n(t, 0, v.length - 1)], nasc = +ano - n("idade", 37, 48), a = um("a", SOBRENOMES), b = um("b", SOBRENOMES.filter((x) => x !== a));
  return comPreco({ id, nome: `${um("nome", GERACOES.find((g) => nasc <= g.ate).nomes)} ${a} ${b}`, nasc, olho: n("olho", 5, 9), tatica: n("tatica", 5, 9), motivacao: n("motivacao", 4, 9), base: n("base", 3, 8), estilo: um("estilo", ["equilibrado", "ofensivo", "equilibrado", "retranqueiro"]) });
}
var GENTE = new Map([INTERINO, ...TECNICOS].map((x) => [x.id, x]));
for (const [id, [nome2, nasc, olho, tatica, motivacao, base, estilo, extra]] of Object.entries(TREINADORES)) GENTE.set(id, comPreco({ id, nome: nome2, nasc, olho, tatica, motivacao, base, estilo, real: true, ...extra?.ate && { fim: extra.ate }, ...extra?.jogou && { jogou: extra.jogou } }));
function tecnico(id) {
  let x = GENTE.get(id);
  if (!x && typeof id === "string" && id.startsWith("novo-") && (x = novato(id))) GENTE.set(id, x);
  return x ?? null;
}
var segue = (x, ano) => !(x.fim && ano > x.fim) && !(ano > ULTIMO && ano - x.nasc > IDADE_MAX);
var porAno = /* @__PURE__ */ new Map();
function mercadoDe(ano) {
  if (porAno.has(ano)) return porAno.get(ano);
  const fim = Math.min(ano, ULTIMO), v = /* @__PURE__ */ new Set();
  for (let a = fim - RECENTE; a <= fim; a++) for (const l of Object.values(BANCOS[a] ?? {})) for (const id of l.split(" ")) v.add(id);
  for (let a = ULTIMO + 1; a <= ano; a++) for (let k = 0; k < NOVATOS; k++) v.add(`novo-${a}-${k}`);
  const r = [...v].filter((id) => segue(tecnico(id), ano));
  porAno.set(ano, r);
  return r;
}
var continua = (id, ano) => {
  const x = tecnico(id);
  return !x?.daA || segue(x, ano);
};
function ondeTreina(m, id) {
  for (const t of Object.values(m.times)) if (t.tecnico.id === id) return t.id;
  for (const c in m.clubes) if (m.clubes[c].prof === id) return c;
  return null;
}
var aindaJoga = (m, x) => !!x.jogou && (Object.values(m.times).some((t) => t.elenco.some((j) => ele(m, x, j.nome, j.idade))) || Object.values(m.clubes).some((c) => c.el.some((l) => ele(m, x, l[1], l[4]))) || m.livres.some((l) => ele(m, x, l[1], l[4])));
var ele = (m, x, nome2, idade) => nome2 === x.jogou && Math.abs(m.temporada - idade - x.nasc) <= 1.5;
var noMercado = (m, id) => mercadoDe(m.temporada).includes(id) && !aindaJoga(m, tecnico(id));
function livres(m) {
  const com2 = /* @__PURE__ */ new Set([...Object.values(m.times).map((t) => t.tecnico.id), ...Object.values(m.clubes).map((c) => c.prof)]);
  return mercadoDe(m.temporada).filter((id) => !com2.has(id) && !aindaJoga(m, tecnico(id)));
}
var daSerieA = (m) => Object.keys(m.clubes).filter((i) => m.clubes[i].div === "A");
var lista = (m, id) => BANCOS[m.temporada]?.[id]?.split(" ") ?? [];
var assume = (m, id, prof) => {
  const c = m.clubes[id];
  c.prof = prof;
  c.el = [...c.el];
};
var nivelDe = (m, id) => 24.5 + (m.clubes[id].alvo - 74) * 0.45;
var combina = (m, id, x) => Math.exp(-((nota(tecnico(x)) - nivelDe(m, id)) ** 2) / 14);
function escolher2(m, id, saiu = null) {
  const v = livres(m).filter((x) => x !== saiu && !m.clubes[id].foram?.includes(x));
  if (!v.length) return void 0;
  const real2 = lista(m, id), proximo = real2.slice(real2.indexOf(saiu) + 1).find((x) => v.includes(x));
  if (proximo) return proximo;
  const outros2 = v.filter((x) => !real2.includes(x));
  return pesado(m, outros2.length ? outros2 : v, (x) => combina(m, id, x));
}
function montarBancos(m) {
  const antes = {}, daA = daSerieA(m);
  for (const [i, c] of Object.entries(m.clubes)) {
    if (c.prof) antes[i] = c.prof;
    delete c.prof;
    delete c.foram;
  }
  const v = new Set(livres(m)), poe = (i, id) => {
    if (id && v.has(id)) {
      v.delete(id);
      assume(m, i, id);
    }
  };
  for (const i of daA) poe(i, lista(m, i)[0]);
  for (const i of daA) if (!m.clubes[i].prof) poe(i, lista(m, i).find((x) => v.has(x)) ?? (antes[i] && !chance(m, ESFRIA) ? antes[i] : null));
  for (const i of daA) if (!m.clubes[i].prof) assume(m, i, escolher2(m, i));
  return daA.filter((i) => antes[i] && antes[i] !== m.clubes[i].prof);
}
function trocarTecnico(m, id) {
  const c = m.clubes[id], saiu = c.prof;
  c.foram = [...c.foram ?? [], saiu];
  assume(m, id, escolher2(m, id, saiu));
  return [tecnico(saiu), tecnico(c.prof)];
}
function levar(m, t) {
  const id = t.tecnico.id, v = tecnico(id)?.daA ? daSerieA(m) : [];
  if (!v.length) {
    m.longe = { ...m.longe, [id]: m.temporada };
    return null;
  }
  const para = pesado(t, v, (i) => combina(m, i, id)), c = m.clubes[para];
  c.foram = [...c.foram ?? [], c.prof];
  assume(m, para, id);
  return para;
}
function ficarCom(m, id, atual) {
  const c = m.clubes[id];
  if (c.div !== "A") return;
  assume(m, id, tecnico(atual)?.daA ? atual : escolher2(m, id));
}
function comando(m, id) {
  const t = m.times[id], x = t ? t.tecnico : tecnico(m.clubes[id]?.prof);
  return x && x.id !== "interino" ? x : null;
}
var MEDIA = { tatica: 7.2, motivacao: 6.8, olho: 7.1 };
var efeito = (x) => (x.tatica - MEDIA.tatica) * 0.55 + (x.motivacao - MEDIA.motivacao) * 0.2 + (x.olho - MEDIA.olho) * 0.1;

// src/motor/clubes.js
var info = (id) => CLUBES[id];
var nome = (id) => CLUBES[id]?.nome ?? "";
var ELAS = /* @__PURE__ */ new Set(["chapecoense", "ponte-preta", "ferroviaria", "inter-de-limeira", "portuguesa", "portuguesa-rj", "tuna-luso", "aparecidense", "juazeirense", "abecat", "caldense", "desportiva"]);
var NO_FEMININO = { o: "a", O: "A", do: "da", no: "na", ao: "à", pelo: "pela", campeão: "campeã", "campeão brasileiro": "campeã brasileira", "o campeão brasileiro": "a campeã brasileira" };
var flexao = (palavra, id) => ELAS.has(id) ? NO_FEMININO[palavra] : palavra;
var com = (palavra, id) => `${flexao(palavra, id)} ${nome(id)}`;
var IDS = Object.keys(CLUBES);
var inicial = (d) => IDS.filter((i) => CLUBES[i].div === d);
var divDe = (m, id) => (m.times[id] ?? m.clubes[id])?.div ?? null;
var doMundo = (m) => [...Object.keys(m.times), ...Object.keys(m.clubes)];
var arquibancadaDe = (m, id) => m.times[id]?.estrutura.arquibancada ?? Math.max(ARQUIBANCADA_COMUM[divDe(m, id)], m.clubes[id].est?.estrutura.arquibancada ?? 0);
var media11 = (el) => {
  const v = el.map((l) => l[3] ?? l.forca).sort((a, b) => b - a).slice(0, 11);
  return v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
};
var mediaDosTitulares = (elenco) => media11(elenco);
var MAPA = ["RS", "SC", "PR", "SP", "RJ", "ES", "MG", "MS", "GO", "DF", "MT", "BA", "SE", "AL", "PE", "PB", "RN", "CE", "PI", "MA", "TO", "PA", "AP", "AM", "RR", "AC", "RO"];
var lugar = (id) => MAPA.indexOf(CLUBES[id].uf);
function montarLigas(m) {
  const de = (d2) => embaralhar(m, doMundo(m).filter((i) => divDe(m, i) === d2)), d = de("D"), meus = d.filter((i) => m.times[i]), longe = (i) => meus.length ? Math.min(...meus.map((x) => Math.abs(lugar(x) - lugar(i)))) : lugar(i);
  d.sort((a, b) => !!m.times[b] - !!m.times[a] || longe(a) - longe(b));
  m.ligas = { A: novaLiga(de("A")), B: novaLiga(de("B")), C: novaLiga(de("C")), D1: novaLiga(embaralhar(m, d.slice(0, VAGAS))), D2: novaLiga(embaralhar(m, d.slice(VAGAS))) };
}
function anosDepois(m, j, desde, para = false) {
  for (let a = desde; a < m.temporada; a++) {
    if (para && chance(m, chanceDeParar(j))) return null;
    evoluir(m, j);
  }
  if (j.fim < m.temporada) j.fim = m.temporada;
  return j;
}
function daReserva(m, n, { setor, de = 0, ate = 99, idade = 99 } = {}) {
  const v = idsEntre(m.temporada - 3, m.temporada).filter((id) => {
    if (jaUsado(m, id)) return false;
    const l = doId(id);
    return (!setor || SETOR[l[2]] === setor) && l[3] >= de && l[3] <= ate && l[4] + m.temporada - anoDe(id) <= Math.min(idade, l[2] === "GOL" ? 41 : 37);
  });
  return embaralhar(m, v).slice(0, n).map((id) => {
    usar(m, id);
    return anosDepois(m, ficha(doId(id)), anoDe(id));
  });
}
function disponiveis(m, setor, n, de, ate, div) {
  const v = div === "A" ? daReserva(m, n, { setor, de, ate }) : [];
  while (v.length < n) v.push(profissional(m, setor, entre(m, de, ate), div));
  return v;
}
function reforcos(m, setor, n, nivel3, div) {
  const v = div === "A" ? daReserva(m, n, { setor, de: nivel3 - 3, ate: nivel3 + 4 }) : [];
  while (v.length < n) v.push(garoto(m, setor, nivel3 - 1 + normal(m, 0, 1.5), futuro(m, div, 4, 16, 0.5)));
  return v;
}
function completar(m, elenco, nivel3, div, minimo = MINIMO) {
  const tem2 = contar(elenco);
  for (const s2 of Object.keys(minimo)) if (tem2[s2] < minimo[s2]) elenco.push(...reforcos(m, s2, minimo[s2] - tem2[s2], nivel3, div));
  return elenco;
}
var TITULARES = { GOL: 1, DEF: 4, MEI: 3, ATA: 3 };
var TAMANHO = { A: { GOL: 3, DEF: 9, MEI: 9, ATA: 7 }, B: { GOL: 3, DEF: 9, MEI: 9, ATA: 7 }, C: MINIMO, D: MINIMO };
function reaisDe(m, id, quantos) {
  const v = [], n = { GOL: 0, DEF: 0, MEI: 0, ATA: 0 };
  for (let ano = m.temporada; ano > m.temporada - 3; ano--) for (const l of doArquivo(id, ano).sort((a, b) => b[3] - a[3])) {
    const s2 = SETOR[l[2]];
    if (jaUsado(m, l[0]) || n[s2] >= quantos[s2]) continue;
    usar(m, l[0]);
    const j = anosDepois(m, ficha(l), ano, true);
    if (j) {
      v.push(j);
      n[s2]++;
    }
  }
  return v;
}
function montarElenco(m, id, div) {
  const alvo = Math.min(CLUBES[id].forca, NIVEL[div] + 6);
  const quantos = TAMANHO[div], v = div === "A" ? reaisDe(m, id, quantos) : [];
  for (const s2 of Object.keys(quantos)) {
    for (let k = v.filter((j) => SETOR[j.pos] === s2 && j.forca >= alvo - 4).length; k < TITULARES[s2]; k++) v.push(profissional(m, s2, alvo + normal(m, 0, 1.6), div));
    while (contar(v)[s2] < quantos[s2]) v.push(profissional(m, s2, alvo - entre(m, 4, 11), div));
  }
  for (let k = 0; k < 6; k++) {
    const falta = alvo - media11(v), onze = [...v].sort((a, b) => b.forca - a.forca).slice(0, 11).filter((j) => !ehReal(j));
    if (Math.abs(falta) < 0.2 || !onze.length) break;
    const passo = limitar(falta * 11 / onze.length, -3, 3);
    for (const j of onze) {
      const f = Math.round(limitar(j.forca + passo, 32, 84));
      j.pot = Math.max(j.pot + f - j.forca, f);
      j.forca = f;
    }
  }
  return enxugar(v, div === "A" || div === "B" ? 30 : 27);
}
function enxugar(elenco, maximo) {
  const v = [...elenco].sort((a, b) => b.forca - a.forca), n = contar(v);
  for (let i = v.length - 1; i >= 0 && v.length > maximo; i--) {
    const s2 = SETOR[v[i].pos];
    if (n[s2] > MINIMO[s2]) {
      n[s2]--;
      v.splice(i, 1);
    }
  }
  return v;
}
function criarClube(m, id, div) {
  m.clubes[id] = { div, el: [], alvo: 0 };
  m.clubes[id].el = montarElenco(m, id, div).map(curta);
  m.clubes[id].alvo = Math.round(equipe(m, id).setores.geral * 10) / 10;
  return m.clubes[id];
}
var ESTILOS = ["equilibrado", "ofensivo", "equilibrado", "retranqueiro"];
var tecnicoDaMaquina = (id, n = 0) => {
  const k = id + (n ? "-" + n : "");
  return { id: "t-" + k, olho: 8, tatica: 6, motivacao: 6, base: 5, estilo: ESTILOS[Math.floor(fixo("estilo|" + k) * 4)] };
};
var treinador = (m, id) => tecnico(m.clubes[id].prof) ?? tecnicoDaMaquina(id, m.clubes[id].tec);
var cache2 = /* @__PURE__ */ new WeakMap();
function equipe(m, id) {
  const c = m.clubes[id];
  let q = cache2.get(c.el);
  if (!q) {
    const tec = treinador(m, id), esc = escalar(tec, c.el.map((l) => ficha(l.slice(0, 7))));
    q = { setores: setores(esc), estilo: tec.estilo, time: esc.time.map((x) => x.j), banco: esc.banco };
    cache2.set(c.el, q);
  }
  return q;
}
function ladoDaMaquina(m, id) {
  const c = m.clubes[id], tec = treinador(m, id), elenco = c.el.map(ficha), esc = escalar(tec, elenco);
  return { id, setores: setores(esc), estilo: tec.estilo, time: esc.time.map((x) => x.j), banco: esc.banco, elenco, ef: COMISSAO_DA_MAQUINA[c.div], bonus: (m.fase[id] ?? 0) + FIRMEZA[c.div] + (c.prof ? efeito(tec) : 0) + normal(m, 0, 1.6) };
}
function desfalques(m, id) {
  const t = m.times[id], el = t ? t.elenco : m.clubes[id].el.map(ficha), ideal = t ? new Set(escalar(t.tecnico, el.map((j) => ({ ...j, energia: 100, lesao: 0, suspenso: 0, fase: 0 }))).time.map((x) => x.j.id)) : new Set(equipe(m, id).time.map((j) => j.id));
  return el.filter((j) => ideal.has(j.id) && !disponivel(j)).sort((a, b) => b.forca - a.forca).map((j) => ({ nome: j.nome, pos: j.pos, lesao: j.lesao, tipo: j.tipo }));
}
var emprestados = (m) => new Set(Object.values(m.times).flatMap((t) => (t.cedidos ?? []).map((c) => c.id)));
function receber(m, c, linha) {
  let el = [...c.el, linha];
  if (el.length > 32) {
    const preso = /* @__PURE__ */ new Set([...emprestados(m), ...m.mercado.lotes.map((l) => l.jog)]), v = el.filter((x) => x[2] !== "GOL" && x !== linha && !preso.has(x[0])), sai = v.reduce((a, b) => b[3] < a[3] ? b : a);
    el = el.filter((x) => x !== sai);
    m.livres.push(sai);
  }
  c.el = el;
}

// src/motor/copa.js
var nivel = (m, id) => DIVS.indexOf(divDe(m, id));
function emparelhar(m, pares) {
  return pares.map(([a, b]) => {
    const x = nivel(m, a), y = nivel(m, b), aCasa = x === y ? chance(m, 0.5) : x > y;
    return { casa: aCasa ? a : b, fora: aCasa ? b : a, gc: null, gf: null, pen: null, v: null };
  });
}
var emPares = (v) => Array.from({ length: v.length / 2 }, (_, i) => [v[2 * i], v[2 * i + 1]]);
var misturar = (grandes, pequenos) => [...grandes.map((x, i) => [x, pequenos[i]]), ...emPares(pequenos.slice(grandes.length))];
var forca = (m, id) => m.clubes[id]?.alvo ?? mediaDosTitulares(m.times[id].elenco);
function novaCopa(m) {
  const l = m.ligas, fortesDaB = [...l.B.ordem].sort((a, b2) => forca(m, b2) - forca(m, a)).slice(0, 8), b = l.B.ordem.filter((i) => !fortesDaB.includes(i));
  m.copa = { fase: 0, jogos: emparelhar(m, misturar(embaralhar(m, [...b, ...l.C.ordem]), embaralhar(m, [...l.D1.ordem, ...l.D2.ordem]))), entram: [...l.A.ordem, ...fortesDaB], campeao: null };
}
function avancarCopa(m) {
  const passou = embaralhar(m, m.copa.jogos.map((j) => j.v));
  m.copa.anterior = { fase: m.copa.fase, jogos: m.copa.jogos };
  if (passou.length === 1) {
    m.copa.campeao = passou[0];
    m.copa.jogos = [];
    return;
  }
  m.copa.fase++;
  m.copa.jogos = emparelhar(m, m.copa.fase === 1 ? misturar(embaralhar(m, m.copa.entram), passou) : emPares(passou));
}
var jogoNaCopa = (m, id) => m.copa?.jogos.find((j) => !j.v && (j.casa === id || j.fora === id)) ?? null;

// src/dados/estrutura.js
var OBRAS = [
  { id: "arquibancada", onde: "estadio", nome: "Arquibancada", texto: "Mais lugares vendem mais ingresso, deixam a torcida crescer e fazem mais barulho a favor do time.", niveis: [
    { nome: "Arquibancada antiga", lugares: 3e3, manter: 3200, frase: "Cimento, sol e opinião." },
    { nome: "Setor atrás do gol", lugares: 4500, manter: 5e3, custo: 14e4, semanas: 6, frase: "Mil e quinhentos lugares com uma vista ótima do travessão." },
    { nome: "Dois lados completos", lugares: 6500, manter: 8e3, custo: 26e4, semanas: 7, frase: "O sol castiga os dois lados por igual." },
    { nome: "Anel fechado", lugares: 9e3, manter: 13e3, custo: 52e4, semanas: 8, frase: "O vento parou de entrar. O eco começou." },
    { nome: "Cadeiras e camarotes", lugares: 13e3, manter: 22e3, custo: 13e5, semanas: 10, frase: "Cadeira numerada. Ninguém senta na que comprou." },
    { nome: "Segundo anel", lugares: 18e3, manter: 38e3, custo: 28e5, semanas: 12, frase: "Lá de cima dá para ver o jogo, o bairro e a fila do estacionamento." },
    { nome: "Estádio coberto", lugares: 26e3, manter: 52e3, custo: 6e6, semanas: 14, frase: "A torcida reclama que perdeu a desculpa da chuva." },
    { nome: "Arena", lugares: 36e3, manter: 7e4, custo: 12e6, semanas: 16, frase: "Telão, catraca eletrônica e estacionamento mais caro que o ingresso." }
  ] },
  { id: "gramado", onde: "estadio", nome: "Gramado", texto: "O campo gasta menos por jogo, aguenta a chuva e se recupera sozinho.", niveis: [
    { nome: "Gramado comum", desgaste: 5, chuva: 1, volta: 0, manter: 0, frase: "Verde em boa parte." },
    { nome: "Drenagem", desgaste: 4, chuva: 0.5, volta: 0.4, manter: 300, custo: 35e3, semanas: 4, frase: "A água agora sai por baixo. Antes, saía nas chuteiras." },
    { nome: "Irrigação automática", desgaste: 3, chuva: 0.3, volta: 0.8, manter: 900, custo: 13e4, semanas: 5, frase: "Liga sozinha às seis. O treino das seis já aprendeu." },
    { nome: "Gramado de arena", desgaste: 2, chuva: 0.15, volta: 1.2, manter: 3e3, custo: 6e5, semanas: 6, frase: "O agrônomo pede que ninguém pise. É um campo de futebol." }
  ] },
  { id: "luz", onde: "estadio", nome: "Iluminação", texto: "A TV paga mais por jogo bem iluminado, e a quarta-feira à noite enche melhor.", niveis: [
    { nome: "Refletores antigos", cota: 0, noite: 0, manter: 0, frase: "Iluminam o bastante para encontrar a bola." },
    { nome: "Refletores novos", cota: 0.03, noite: 0.1, manter: 200, custo: 4e4, semanas: 4, frase: "À noite dá para ver a bola. E o placar, infelizmente." },
    { nome: "Padrão de TV", cota: 0.06, noite: 0.2, manter: 800, custo: 23e4, semanas: 5, frase: "O jogo ficou bonito na televisão. O time está sendo avaliado." },
    { nome: "Luz de arena", cota: 0.1, noite: 0.3, manter: 3500, custo: 15e5, semanas: 6, frase: "Pisca quando sai gol. Já piscou em gol contra." }
  ] },
  { id: "lanchonete", onde: "estadio", nome: "Bares e lanchonete", texto: "Cada torcedor gasta mais no estádio, em todo jogo em casa.", niveis: [
    { nome: "Isopor e boa vontade", consumo: 0, manter: 0, frase: "O cardápio é o que sobrou no gelo." },
    { nome: "Lanchonete própria", consumo: 1.5, manter: 200, custo: 25e3, semanas: 3, frase: "O cachorro-quente tem nome de atacante. Demora a chegar também." },
    { nome: "Um bar em cada setor", consumo: 3, manter: 600, custo: 9e4, semanas: 4, frase: "A fila do intervalo agora cabe no intervalo." },
    { nome: "Praça de alimentação", consumo: 5.5, manter: 2e3, custo: 32e4, semanas: 6, frase: "Tem opção vegana. Tem quem entre só por ela." },
    { nome: "Restaurante com vista", consumo: 9, manter: 6500, custo: 12e5, semanas: 8, frase: "Reserva para trinta dias. O jogo aparece no fundo da foto." }
  ] },
  { id: "loja", onde: "estadio", nome: "Loja", texto: "Vende mais camisas, com a mesma torcida.", niveis: [
    { nome: "Banca no portão", vende: 1, manter: 0, frase: "Aceita dinheiro, desde que trocado." },
    { nome: "Loja do clube", vende: 1.3, manter: 200, custo: 2e4, semanas: 3, frase: "Tem provador. O provador tem cortina." },
    { nome: "Loja no centro", vende: 1.7, manter: 700, custo: 9e4, semanas: 4, frase: "Entre a farmácia e a outra farmácia." },
    { nome: "Rede de lojas", vende: 2.2, manter: 2500, custo: 38e4, semanas: 5, frase: "Cinco cidades. Em uma delas ninguém torce para nós, por enquanto." },
    { nome: "Megaloja", vende: 2.8, manter: 8e3, custo: 13e5, semanas: 7, frase: "Tem caneca, almofada e um jogador de papelão em tamanho real." }
  ] },
  { id: "campos", onde: "ct", nome: "Campos de treino", texto: "Os garotos da base crescem mais, e os jovens do elenco também.", niveis: [
    { nome: "Campo emprestado", cresce: 0, futuro: 0, jovem: 0, manter: 0, frase: "Terça e quinta, se não tiver casamento no salão ao lado." },
    { nome: "Campo próprio", cresce: 0.5, futuro: 1, jovem: 8e-3, manter: 400, custo: 45e3, semanas: 5, frase: "É nosso. Até o buraco perto da lateral é nosso." },
    { nome: "Três campos", cresce: 1, futuro: 2, jovem: 0.014, manter: 1400, custo: 18e4, semanas: 7, frase: "Um para treinar, um para descansar a grama e um para discutir." },
    { nome: "CT completo", cresce: 1.5, futuro: 3, jovem: 0.02, manter: 4500, custo: 7e5, semanas: 9, frase: 'Portaria com cancela. Agora existe "ir ao CT".' },
    { nome: "CT de ponta", cresce: 2, futuro: 4, jovem: 0.026, manter: 14e3, custo: 26e5, semanas: 12, frase: "Oito campos. O gandula tem mapa." }
  ] },
  { id: "academia", onde: "ct", nome: "Academia", texto: "O elenco cansa menos e se machuca menos, toda semana.", niveis: [
    { nome: "Halteres emprestados", energia: 0, evita: 0, manter: 0, frase: "São dois. Um é mais pesado que o outro." },
    { nome: "Academia própria", energia: 1, evita: 0.06, manter: 300, custo: 35e3, semanas: 4, frase: "O espelho é o aparelho mais usado." },
    { nome: "Sala de recuperação", energia: 2, evita: 0.12, manter: 900, custo: 14e4, semanas: 5, frase: "A banheira de gelo tem lista de espera e gritos." },
    { nome: "Centro de desempenho", energia: 3, evita: 0.17, manter: 3e3, custo: 5e5, semanas: 7, frase: "Tudo apita. Ninguém lembra o que cada apito quer dizer." },
    { nome: "Laboratório do esporte", energia: 4, evita: 0.22, manter: 9e3, custo: 18e5, semanas: 9, frase: "Três cientistas de jaleco. O roupeiro pediu um também." }
  ] }
];
var obra = (id) => OBRAS.find((o) => o.id === id) ?? null;
var LUGAR2 = { estadio: "estádio", ct: "centro de treinamento" };
var VERBAS = {
  base: [
    { nome: "Peneira de domingo", custo: 0, garotos: 1, forca: 31, futuro: [9, 18], frase: "Aparece quem tem chuteira e carona." },
    { nome: "Escolinha", custo: 2500, garotos: 2, forca: 32, futuro: [12, 22], frase: "Dois treinadores, um apito e muito colete." },
    { nome: "Base regional", custo: 7500, garotos: 3, forca: 33.5, futuro: [15, 26], frase: "Olheiro em cada cidade vizinha. Um deles tem carro." },
    { nome: "Base formadora", custo: 22e3, garotos: 3, forca: 38, futuro: [18, 30], frase: "Escola, refeição, transporte e um time que já dá trabalho." },
    { nome: "Base de exportação", custo: 65e3, garotos: 4, forca: 43, futuro: [22, 35], frase: "Garoto de 16 anos com assessor. Do assessor, ninguém gosta." }
  ],
  comunicacao: [
    { nome: "Página parada", custo: 0, marca: 0, frase: "Última postagem: feliz Páscoa." },
    { nome: "Assessoria de imprensa", custo: 500, marca: 5, frase: "Uma pessoa, dois celulares e nenhum domingo livre." },
    { nome: "Redes e vídeo", custo: 2e3, marca: 10, frase: "Filmam tudo. Inclusive o que você pediu para não filmar." },
    { nome: "Departamento de marketing", custo: 7500, marca: 16, frase: 'Trocaram a palavra "torcedor" por "comunidade". Funcionou, o que é irritante.' },
    { nome: "Agência de marca", custo: 2e4, marca: 22, frase: "Fizeram um manual de 200 páginas sobre o escudo. Que não mudou." }
  ]
};
var CAMPANHAS = [
  { id: "video", nome: "Vídeo com o elenco", texto: "Roteiro da comunicação, atuação do meio-campo.", ef: { caixa: -5e3 }, cada: 6, sorte: [
    { p: 0.7, ef: { marca: 3 }, texto: "O vídeo saiu do bairro. Passou por outro bairro. Está em outro estado." },
    { p: 0.3, ef: { marca: -1, torcida: 0.01 }, texto: "Virou piada. Todo mundo viu, o que também conta." }
  ] },
  { id: "caravana", nome: "Caravana pelo interior", texto: "Escudo inflável, dois jogadores e uma van.", ef: { caixa: -12e3, torcida: 0.035, marca: 1.5 }, cada: 8 },
  { id: "homenagem", nome: "Homenagem aos campeões antigos", texto: "No próximo jogo em casa. Trinta por cento discurso.", ef: { caixa: -7e3, marca: 2, publico: 1.15, moral: 1 }, cada: 8, cond: (e) => e.casa, falta: "Só em semana de jogo em casa" },
  { id: "liquida", nome: "Promoção de camisa", texto: "Um quarto mais barata, só nesta semana. Vende perto do triplo.", ef: { camisa: 2.8, desconto: 0.25 }, cada: 5, cond: (e) => e.estoque > 0, falta: "Precisa de camisa em estoque" }
];
var MODELOS = [
  { id: "lisa", nome: "Lisa", gosto: [0.9, 1.08], frase: "Uma cor, um escudo e nenhuma reunião." },
  { id: "listras", nome: "Listrada", gosto: [0.85, 1.18], frase: "Clássica. A torcida conta as listras." },
  { id: "faixa", nome: "Faixa", gosto: [0.78, 1.28], frase: "Bonita na vitrine. Do outro lado do campo, ninguém repara." },
  { id: "retro", nome: "Retrô", gosto: [0.7, 1.4], frase: "Igual à de 1978, inclusive na etiqueta que coça." },
  { id: "ousada", nome: "Ousada", gosto: [0.5, 1.75], frase: "O designer explicou por vinte minutos. Ninguém pediu para repetir." }
];
var TECIDOS = [
  { id: "simples", nome: "Simples", custo: 0.36, vende: 0.85, marca: -1, frase: "Dura o campeonato, se o campeonato for curto." },
  { id: "oficial", nome: "Oficial", custo: 0.5, vende: 1, marca: 0, frase: "O mesmo tecido do jogo. Sua igual." },
  { id: "premium", nome: "Premium", custo: 0.66, vende: 1.2, marca: 2, frase: "Três tecnologias, todas com nome em inglês." }
];
var REACAO = [[0, "A torcida odiou, e com muita clareza."], [0.75, "Recepção morna. Muita gente perguntou se era a de treino."], [0.95, "A torcida gostou."], [1.25, "Fila na porta da loja. Caiu no gosto de todo mundo."]];
var reacao = (gosto) => REACAO.filter(([de]) => gosto >= de).at(-1)[1];

// src/motor/estrutura.js
var minuscula = (s2) => /^[A-Z]{2}/.test(s2) ? s2 : s2.charAt(0).toLowerCase() + s2.slice(1);
var semEstrutura = () => Object.fromEntries(OBRAS.map((o) => [o.id, 0]));
var nivel2 = (t, id) => t.estrutura[id];
var tem = (t, id) => obra(id).niveis[nivel2(t, id)];
var emObra = (t, id) => t.obras.find((x) => x.id === id) ?? null;
function assentos(t) {
  const todos = tem(t, "arquibancada").lugares, proprios = emObra(t, "arquibancada") ? Math.round(todos * (1 - FECHADO_NA_OBRA)) : todos, alugados = Math.max(0, ECON[t.div].minimo - proprios);
  return { proprios, alugados, total: proprios + alugados, aluguel: alugados * ALUGUEL_DO_LUGAR };
}
var lugares = (t) => assentos(t).total;
var lugaresDaMaquina = (div, arquibancada) => Math.max(ECON[div].minimo, obra("arquibancada").niveis[arquibancada].lugares);
var manter = (t, onde) => OBRAS.reduce((s2, o) => s2 + (o.onde === onde ? tem(t, o.id).manter : 0), 0);
var custoDoEstadio = (t) => manter(t, "estadio");
var custoDoCT = (t) => manter(t, "ct");
var consumo = (t) => ECON[t.div].consumo + tem(t, "lanchonete").consumo;
var cotaDeTV = (t) => ECON[t.div].cota * (1 + tem(t, "luz").cota);
var espacoParaCrescer = (t) => limitar(lugares(t) / (t.torcida * IDA), 0.35, 1);
var nomeDaObra = (o) => `Obra: ${minuscula(obra(o.id).niveis[o.para].nome)}`;

// src/dados/assuntos.js
var ASSUNTOS = [
  // ---------- estádio e estrutura ----------
  { id: "cano", preco: "medio", titulo: "Infiltração no vestiário", texto: 'O laudo fala em "risco moderado". O encanador usou outra palavra.', cada: 9, opcoes: [
    { t: "Trocar a tubulação", ef: { caixa: -9e3, moral: 1 } },
    { t: "Remendar", adiar: true, ef: { caixa: -500 }, sorte: [{ p: 0.55, ef: { caixa: -16e3, moral: -3 }, texto: "O remendo cedeu na madrugada. O conserto saiu quase o dobro." }, { p: 0.45, ef: {}, texto: "O remendo segurou. Por enquanto." }] }
  ] },
  { id: "luz", titulo: "Reajuste na energia", texto: "Os refletores são de outro século e consomem como tal.", max: 1, se: (e) => !e.nivel.luz, opcoes: [
    { t: "Trocar por modelos econômicos", ef: { caixa: -18e3, semanal: { nome: "Economia de energia", valor: 1800, semanas: 20 } } },
    { t: "Pagar a diferença", ef: { caixa: -5e3 } },
    { t: "Cortar os treinos à noite", ef: { energia: -4, caixa: -1500 } }
  ], ignorar: { caixa: -7e3 } },
  { id: "show", titulo: "Produtora quer alugar o estádio", texto: "Show sertanejo no sábado, palco no meio do campo. O agrônomo pediu para não ser citado.", cada: 8, se: (e) => e.livre, opcoes: [
    { t: "Alugar", ef: { caixa: 32e3, gramado: -28 } },
    { t: "Exigir piso de proteção", ef: { caixa: 17e3, gramado: -8 } },
    { t: "Recusar", ef: {} }
  ], ignorar: {} },
  { id: "gramado", titulo: "O gramado está no limite", texto: "Abaixo de certo ponto a federação notifica, e o departamento médico trabalha dobrado.", onde: "casa", cond: (e) => e.gramado < 60, cada: 5, opcoes: [
    { t: "Replantar as áreas críticas", ef: { caixa: -14e3, gramado: 32 } },
    { t: "Nivelar e torcer", ef: { caixa: -5e3, gramado: 14 } }
  ], ignorar: { gramado: -6 } },
  { id: "laudo", titulo: "O laudo dos bombeiros venceu", texto: "Faltam corrimão, extintor e uma saída de emergência que abra.", max: 1, onde: "casa", cond: (e) => e.semana >= 3, opcoes: [
    { t: "Fazer a obra exigida", ef: { caixa: -2e4 } },
    { t: "Pedir prazo", adiar: true, ef: {}, sorte: [{ p: 0.6, ef: {}, depois: { id: "laudo", em: 4 }, texto: "Deram mais algumas semanas. Só isso." }, { p: 0.4, ef: { publico: 0.45 }, depois: { id: "laudo", em: 2 }, texto: "Negado. Só parte da arquibancada foi liberada neste jogo." }] },
    { t: "Jogar com capacidade reduzida", ef: { publico: 0.5 }, depois: { id: "laudo", em: 4 } }
  ] },
  { id: "chuva", preco: "medio", titulo: "Alerta de temporal", texto: "A previsão dá 60% de chance de chuva forte. A drenagem do estádio é um conceito.", onde: "casa", se: (e) => !e.nivel.gramado, cada: 7, opcoes: [
    { t: "Alugar lona e bomba", ef: { caixa: -7e3 } },
    { t: "Arriscar", adiar: true, ef: {}, sorte: [{ p: 0.6, ef: { gramado: -13, publico: 0.85, clima: "chuva" }, texto: "Vem água a tarde inteira. O jogo vai ser quase polo aquático." }, { p: 0.4, ef: { clima: "bom" }, texto: "A chuva desviou para a cidade vizinha." }] }
  ] },
  { id: "academia", titulo: "Academia sucateada", texto: "Metade dos aparelhos está parada. A outra metade devia estar.", max: 1, se: (e) => !e.nivel.academia, opcoes: [
    { t: "Comprar equipamento novo", ef: { caixa: -26e3, energia: 10, moral: 4 } },
    { t: "Recuperar o que dá", ef: { caixa: -8e3, energia: 4 } },
    { t: "Deixar como está", ef: { moral: -2 } }
  ], ignorar: { moral: -3 } },
  // ---------- obras ----------
  { id: "aditivo", titulo: "A empreiteira pediu um aditivo", texto: 'Obra: {obra}. O cimento subiu e o frete também. A planilha nova tem uma linha chamada "diversos".', alvo: "obra", cond: (e) => e.obra, cada: 7, opcoes: [
    { t: "Pagar o aditivo", ef: { custoDaObra: 0.08 } },
    { t: "Exigir o que está no contrato", adiar: true, ef: {}, sorte: [{ p: 0.5, ef: { obra: 2 }, texto: "A equipe sumiu por duas semanas. Volta com o mesmo preço e menos sorriso." }, { p: 0.5, ef: {}, texto: "Encontraram cimento pelo preço antigo. Estava atrás do outro cimento." }] },
    { t: "Aceitar um acabamento mais simples", ef: { marca: -1, torcida: -0.01 } }
  ] },
  { id: "fiscalobra", preco: "fixo", titulo: "Fiscalização na obra", texto: "Obra: {obra}. Faltou a placa com o nome do engenheiro. O engenheiro também faltou.", alvo: "obra", cond: (e) => e.obra, cada: 9, opcoes: [
    { t: "Regularizar na hora", ef: { caixa: -6e3 } },
    { t: "Parar até sair o papel", ef: { obra: 2 } },
    { t: "Conversar com o fiscal", adiar: true, ef: {}, sorte: [{ p: 0.45, ef: {}, texto: "O engenheiro apareceu com a placa debaixo do braço. Deu tudo certo, e ninguém entendeu como." }, { p: 0.55, ef: { obra: 2, caixa: -4e3 }, texto: "A conversa rendeu uma parada de duas semanas e uma multa." }] }
  ] },
  { id: "turno", titulo: "Dá para acelerar a obra", texto: "Obra: {obra}. O mestre de obras entrega antes, se trabalhar à noite. A vizinhança tem outra opinião.", alvo: "obra", cond: (e) => e.obra, cada: 9, opcoes: [
    { t: "Pagar o turno da noite", ef: { custoDaObra: 0.06, obra: -2 } },
    { t: "Manter o ritmo", ef: {} }
  ], ignorar: {} },
  { id: "inauguracao", so: true, titulo: "Inauguração da arquibancada nova", texto: "Tem fita, tesoura e um microfone que já está ligado.", onde: "casa", opcoes: [
    { t: "Festa aberta, com show", ef: { caixa: -12e3, publico: 1.4, torcida: 0.02, marca: 2 } },
    { t: "Cerimônia curta", ef: { caixa: -2500, publico: 1.15, torcida: 0.01 } },
    { t: "Abrir o portão e pronto", ef: {} }
  ], ignorar: {} },
  { id: "setor", titulo: "O setor novo precisa de um nome", texto: "A melhor oferta veio de uma funerária. A torcida já fez todas as piadas.", max: 1, se: (e) => e.nivel.arquibancada >= 1, opcoes: [
    { t: "Vender o nome", ef: { semanal: { nome: "Nome do setor", valor: 2400, semanas: 20 }, torcida: -0.015, marca: -2 } },
    { t: "Homenagear quem vende pipoca há 40 anos", ef: { torcida: 0.02, marca: 1 } },
    { t: "Abrir votação", adiar: true, ef: {}, sorte: [{ p: 0.6, ef: { torcida: 0.03, marca: 1 }, texto: "Ganhou um nome bonito, com 61% dos votos. Ninguém pediu recontagem." }, { p: 0.4, ef: { torcida: 0.01, marca: -1 }, texto: 'Ganhou "Setor Sem Wi-Fi". A decisão é soberana.' }] }
  ] },
  // ---------- base ----------
  { id: "assedio", titulo: "Querem levar {j} da base", texto: "Um clube maior viu dois treinos e mandou proposta. O garoto pediu para você decidir logo.", alvo: "garoto", cond: (e) => e.semana >= 4, cada: 11, opcoes: [
    { t: "Vender", ef: { garoto: { vende: 1 } } },
    { t: "Aumentar a ajuda de custo", ef: { semanal: { nome: "Ajuda de custo na base", valor: -700, semanas: 20 }, garoto: { pot: 1 } } },
    { t: "Dizer que ele fica", adiar: true, ef: {}, sorte: [{ p: 0.65, ef: {}, texto: "Ficou. Disse que aqui ele joga, e lá ia segurar colete." }, { p: 0.35, ef: { garoto: { sai: true } }, texto: "Saiu sem render nada. Sem contrato assinado, garoto de base vai para onde quiser." }] }
  ] },
  { id: "boletim", preco: "fixo", titulo: "O boletim da base chegou", texto: "Quem ficar abaixo da média não treina. Metade do ataque está em recuperação.", cada: 11, se: (e) => e.garotos >= 2, opcoes: [
    { t: "Pagar aula de reforço", ef: { caixa: -4500, turma: 1, marca: 1 } },
    { t: "Pedir empenho", adiar: true, ef: {}, sorte: [{ p: 0.5, ef: {}, texto: "Passaram todos, com a nota exata que precisavam." }, { p: 0.5, ef: { turma: -1 }, texto: "Três semanas de recuperação e nenhum treino." }] }
  ] },
  { id: "olheiro", preco: "fixo", titulo: "Um olheiro mandou um vídeo", texto: "Campo de terra, imagem tremida e um drible que ninguém soube explicar.", cada: 9, opcoes: [
    { t: "Pagar a passagem e fazer um teste", ef: { caixa: -4e3 }, sorte: [{ p: 0.6, ef: { vem: 1 }, texto: "Era de verdade. Chega à base na semana que vem." }, { p: 0.4, ef: {}, texto: "Quem driblava no vídeo era o tio, que tem 41 anos." }] },
    { t: "Agradecer e arquivar", ef: {} }
  ], ignorar: {} },
  // ---------- vestiário ----------
  { id: "bicho", titulo: "O elenco quer negociar o bicho", texto: "Prêmio por vitória, combinado antes do jogo. Os capitães já trouxeram o número.", cada: 5, se: (e) => e.joga, opcoes: [
    { t: "Aceitar o valor pedido", ef: { caixa: -15e3, moral: 6, forca: 1.2 } },
    { t: "Oferecer menos da metade", ef: { caixa: -6e3, moral: 2 } },
    { t: "Dizer que não há verba", ef: { moral: -4 } }
  ], ignorar: { moral: -5 } },
  { id: "aumento", titulo: "{j} pede reajuste", texto: "O empresário mandou a planilha com os números da temporada. Hoje o contrato paga {s} por semana.", alvo: "bom", cada: 4, opcoes: [
    { t: "Reajustar em 30%", ef: { alvo: { salario: 0.3 }, moral: 3 } },
    { t: "Pagar um bônus único", ef: { caixa: -7e3, moral: 1 } },
    { t: "Negar", ef: { moral: -4, alvo: { energia: -8 } } }
  ], ignorar: { moral: -5 } },
  { id: "extra", preco: "medio", so: true, titulo: "Plano individual para {j}", texto: "A comissão vê margem para evoluir. O preparador cobra à parte.", alvo: "jovem", cada: 4, opcoes: [
    { t: "Bancar o plano", ef: { caixa: -6e3, alvo: { forca: 1, energia: -10 } } },
    { t: "Agora não", ef: { moral: -1 } }
  ], ignorar: { moral: -1 } },
  { id: "cansado", preco: "fixo", so: true, titulo: "{j} no limite físico", texto: "O departamento médico recomenda três dias de recuperação intensiva.", alvo: "cansado", cada: 3, opcoes: [
    { t: "Autorizar o tratamento", ef: { caixa: -3500, alvo: { energia: 28 } } },
    { t: "Manter o treino normal", ef: { alvo: { energia: -6 } } }
  ], ignorar: {} },
  { id: "cozinha", preco: "medio", so: true, titulo: "Alimentação do elenco", texto: "O cardápio atual tem macarrão, macarrão e, às quintas, macarrão.", cada: 9, opcoes: [
    { t: "Contratar nutricionista", ef: { energia: 7, semanal: { nome: "Nutricionista", valor: -1200, semanas: 10 } } },
    { t: "Melhorar as compras", ef: { caixa: -3500, energia: 3 } },
    { t: "Manter", ef: { energia: -2 } }
  ], ignorar: { energia: -2 } },
  { id: "video", preco: "medio", titulo: "Análise de desempenho", texto: "Uma empresa vende o relatório completo do próximo adversário, com bola parada e saída de jogo.", cada: 5, se: (e) => e.joga, opcoes: [
    { t: "Comprar o relatório", ef: { caixa: -9e3, forca: 1.8 } },
    { t: "A comissão resolve", ef: {} }
  ], ignorar: {} },
  { id: "fornecedor", titulo: "Material esportivo", texto: "Um fornecedor queima estoque com 40% de desconto. Pagamento à vista.", se: (e) => e.joga, cada: 9, opcoes: [
    { t: "Fechar o lote", ef: { caixa: -1e4, moral: 4, forca: 0.6 } },
    { t: "Passar", ef: {} }
  ], ignorar: {} },
  { id: "planilha", preco: "fixo", titulo: "Vazou a folha salarial", texto: "A planilha do financeiro caiu num grupo de jornalistas. O vestiário leu antes de você.", max: 1, cond: (e) => e.semana >= 4, opcoes: [
    { t: "Reunir o grupo e abrir os números", ef: { moral: -1, torcida: 0.01 } },
    { t: "Procurar o culpado", ef: { caixa: -2e3, moral: -5 } },
    { t: "Dizer que é falsa", adiar: true, ef: {}, sorte: [{ p: 0.5, ef: {}, texto: "O assunto morreu em dois dias." }, { p: 0.5, ef: { moral: -8, torcida: -0.01 }, texto: "Um jornalista conferiu. Era verdadeira, e agora você também mentiu." }] }
  ] },
  { id: "leva", titulo: "Querem levar {j}", texto: "Um clube maior ofereceu mais do que os {s} por semana que você paga. {j} contou antes de responder, o que é raro.", alvo: "comissao", cada: 9, max: 2, cond: (e) => e.semana >= 5, opcoes: [
    { t: "Dar aumento de 25%", ef: { membro: { salario: 0.25 } } },
    { t: "Liberar e receber a multa", ef: { caixa: 9e3, membro: { sai: true } } },
    { t: "Apelar para o coração", adiar: true, ef: {}, sorte: [{ p: 0.55, ef: {}, texto: "Ficou. Pediu só uma vaga coberta no estacionamento." }, { p: 0.45, ef: { membro: { sai: true } }, texto: "Foi embora na sexta. Deixou um bilhete educado." }] }
  ] },
  { id: "adeus", titulo: "{j} vai pendurar as chuteiras", texto: "Avisou que para no fim do ano. A torcida quer se despedir direito.", alvo: "adeus", max: 1, onde: "casa", cond: (e) => e.semana >= 13, opcoes: [
    { t: "Jogo de despedida, com festa", ef: { caixa: -9e3, publico: 1.45, torcida: 0.02, moral: 3 } },
    { t: "Placa e volta olímpica", ef: { caixa: -1500, publico: 1.1, torcida: 8e-3, moral: 2 } },
    { t: "Um aperto de mão", ef: { moral: -3 } }
  ], ignorar: { moral: -4, torcida: -5e-3 } },
  // ---------- dinheiro ----------
  { id: "seguro", titulo: "Seguro contra lesões", texto: "A apólice paga o salário de quem estiver machucado. As letras miúdas têm letras miúdas.", max: 1, cond: (e) => e.semana >= 2 && e.semana <= 12, opcoes: [
    { t: "Contratar por 20 semanas", ef: { seguro: 20, semanal: { nome: "Seguro contra lesões", valor: -3e3, semanas: 20 } } },
    { t: "Correr o risco", ef: {} }
  ], ignorar: {} },
  { id: "imposto", titulo: "Execução fiscal", texto: "Tributo de gestões anteriores. O CNPJ é o mesmo, a dívida é sua.", max: 2, cada: 8, opcoes: [
    { t: "Quitar à vista", ef: { caixa: -28e3 } },
    { t: "Parcelar", ef: { semanal: { nome: "Tributo parcelado", valor: -4300, semanas: 8 } } }
  ], ignorar: { semanal: { nome: "Tributo com multa", valor: -5200, semanas: 8 } } },
  { id: "trabalhista", titulo: "Ação trabalhista antiga", texto: "Um ex-funcionário do escritório cobra horas extras de três anos atrás. O advogado avalia a causa em meio a meio.", max: 1, cond: (e) => e.semana >= 3, opcoes: [
    { t: "Fazer acordo", ef: { caixa: -24e3 } },
    { t: "Acordo parcelado", ef: { semanal: { nome: "Acordo trabalhista", valor: -3700, semanas: 8 } } },
    { t: "Ir a julgamento", adiar: true, ef: {}, sorte: [{ p: 0.5, ef: { caixa: -3e3 }, texto: "O juiz considerou a cobrança prescrita. Sobrou só o advogado." }, { p: 0.5, ef: { caixa: -46e3 }, texto: "Condenação, com juros e correção." }] }
  ] },
  { id: "antecipar", titulo: "Antecipação de receita", texto: "Um banco adianta parte da cota de TV. O custo total é de 18%, descontado em dez parcelas.", max: 1, cond: (e) => e.semana >= 4 && e.semana <= 11, opcoes: [
    { t: "Antecipar R$ 150 mil", ef: { caixa: 15e4, semanal: { nome: "Desconto da antecipação", valor: -17700, semanas: 10 } } },
    { t: "Antecipar R$ 60 mil", ef: { caixa: 6e4, semanal: { nome: "Desconto da antecipação", valor: -7080, semanas: 10 } } },
    { t: "Não antecipar", ef: {} }
  ], ignorar: {} },
  { id: "folha", titulo: "A folha vence na sexta", texto: "O caixa está curto. O financeiro quer saber quem recebe primeiro.", cond: (e) => e.caixa < 9e4, cada: 7, opcoes: [
    { t: "Pagar todos em dia", ef: { moral: 2 } },
    { t: "Atrasar o direito de imagem", ef: { caixa: 45e3, moral: -7 }, depois: { id: "atraso", em: 2 } },
    { t: "Segurar os fornecedores", ef: { caixa: 2e4 }, depois: { id: "protesto", em: 3 } }
  ], ignorar: { moral: -4 } },
  { id: "atraso", so: true, titulo: "O elenco cobra o atrasado", texto: "Duas semanas sem direito de imagem. Os capitães falam em não concentrar.", opcoes: [
    { t: "Quitar com correção", ef: { caixa: -48e3, moral: 5 } },
    { t: "Pagar metade agora", ef: { caixa: -24e3, moral: -3, semanal: { nome: "Atrasado do elenco", valor: -6800, semanas: 4 } } },
    { t: "Pedir paciência", ef: { moral: -13 }, depois: { id: "justica", em: 3 } }
  ], ignorar: { moral: -15 }, ignorarDepois: { id: "justica", em: 2 } },
  { id: "justica", so: true, titulo: "O sindicato foi à Justiça", texto: "Cobra o direito de imagem atrasado, com multa. A audiência é nesta semana.", opcoes: [
    { t: "Fechar acordo", ef: { caixa: -56e3, moral: 5 } },
    { t: "Parcelar em juízo", ef: { moral: 2, semanal: { nome: "Acordo judicial", valor: -8200, semanas: 8 } } },
    { t: "Recorrer", adiar: true, ef: { moral: -5 }, sorte: [{ p: 0.3, ef: { caixa: -3e4 }, texto: "O tribunal reduziu o valor." }, { p: 0.7, ef: { caixa: -78e3 }, texto: "Recurso negado. Entraram multa, juros e honorários." }] }
  ] },
  { id: "protesto", so: true, titulo: "Título protestado", texto: "O fornecedor que ficou para depois não esperou.", opcoes: [
    { t: "Pagar com multa", ef: { caixa: -22500 } },
    { t: "Renegociar", ef: { semanal: { nome: "Fornecedor renegociado", valor: -3300, semanas: 8 } } }
  ], ignorar: { torcida: -0.01, semanal: { nome: "Fornecedor na Justiça", valor: -4200, semanas: 8 } } },
  { id: "saf", de: 2022, titulo: "Um fundo quer comprar o clube", texto: "Proposta por 90% da futura SAF. São 60 slides, e nenhum explica de onde vem o dinheiro.", max: 1, cond: (e) => e.semana >= 5 && e.semana <= 13, opcoes: [
    { t: "Assinar memorando e receber sinal", ef: { caixa: 7e4, torcida: -0.05 }, depois: { id: "fundo", em: 5 } },
    { t: "Mandar para o jurídico", ef: { caixa: -6e3, torcida: 0.01 } },
    { t: "Recusar em público", ef: { torcida: 0.02 } }
  ], ignorar: {} },
  { id: "fundo", so: true, titulo: "O fundo sumiu", texto: "O telefone cai na caixa postal. O memorando manda devolver o sinal, com multa.", opcoes: [
    { t: "Devolver tudo", ef: { caixa: -76e3, torcida: 0.02 } },
    { t: "Devolver em parcelas", ef: { semanal: { nome: "Sinal da SAF", valor: -10800, semanas: 8 } } },
    { t: "Contestar o contrato", adiar: true, ef: { caixa: -6e3 }, sorte: [{ p: 0.35, ef: { torcida: 0.02 }, texto: "O contrato tinha CNPJ inválido. O sinal ficou com o clube." }, { p: 0.65, ef: { caixa: -92e3 }, texto: "O contrato valia. Agora com multa e honorários." }] }
  ] },
  // ---------- receita e marca ----------
  { id: "socio", titulo: "Programa de sócio-torcedor", texto: "O retorno vem em meses, o custo vem agora.", max: 1, opcoes: [
    { t: "Lançar o programa completo", ef: { caixa: -24e3, torcida: 0.03, semanal: { nome: "Sócio-torcedor", valor: 4200, semanas: 30 } } },
    { t: "Versão básica", ef: { caixa: -6e3, semanal: { nome: "Sócio básico", valor: 1300, semanas: 30 } } },
    { t: "Agora não", ef: {} }
  ], ignorar: { torcida: -0.01 } },
  { id: "lanchonete", titulo: "Concessão dos bares", texto: "A fila passa do intervalo, e quem está na fila não está gastando.", max: 1, se: (e) => e.casa && !e.nivel.lanchonete, opcoes: [
    { t: "Abrir mais um ponto próprio", ef: { caixa: -15e3, semanal: { nome: "Bar novo", valor: 2600, semanas: 30 } } },
    { t: "Terceirizar para ambulantes", ef: { caixa: 3e3, torcida: 5e-3 } }
  ], ignorar: { torcida: -0.01 } },
  { id: "camisas", titulo: "Terceira camisa", texto: "A fábrica dá preço melhor em pedido grande. O risco do encalhe é todo seu.", cada: 9, se: (e) => e.camisa, opcoes: [
    { t: "Pedir mil peças", ef: { caixa: -3e4 }, sorte: [{ p: 0.55, ef: { caixa: 58e3, torcida: 0.01 }, texto: "Esgotou. Já tem falsificada na feira, o que é um elogio." }, { p: 0.45, ef: { caixa: 17e3 }, texto: "Encalhou mais da metade. O estoque está no vestiário visitante." }] },
    { t: "Pedir duzentas", ef: { caixa: -8e3 }, sorte: [{ p: 0.8, ef: { caixa: 13500 }, texto: "As duzentas saíram na primeira semana." }, { p: 0.2, ef: { caixa: 6e3 }, texto: "Vendeu devagar e ficou um prejuízo pequeno." }] },
    { t: "Adiar", ef: {} }
  ], ignorar: {} },
  { id: "pirata", preco: "fixo", titulo: "Camisa falsificada na praça", texto: "Custa um terço, tem o escudo torto e vende bem.", cada: 8, se: (e) => e.estoque > 0, opcoes: [
    { t: "Baixar o preço por uma semana", ef: { camisa: 1.9, desconto: 0.2 } },
    { t: "Chamar a fiscalização", ef: { caixa: -2500, camisa: 1.3 } },
    { t: "Deixar para lá", ef: { camisa: 0.5 } }
  ], ignorar: { camisa: 0.5 } },
  { id: "desbota", titulo: "A camisa desbota", texto: "Na terceira lavagem, o nosso uniforme vira o de outro clube. Um torcedor mandou a prova pelo correio.", max: 4, cada: 14, se: (e) => e.tecido === "simples" && e.semana >= 4, opcoes: [
    { t: "Trocar as peças com defeito", ef: { caixa: -7e3, marca: 2 } },
    { t: "Culpar o sabão", ef: { marca: -3, camisa: 0.6 } }
  ], ignorar: { marca: -3, camisa: 0.6 } },
  { id: "perfil", titulo: "A página oficial curtiu um comentário", texto: "O comentário comparava a nossa defesa a cones. Foi às duas da manhã, e existem prints.", cada: 10, se: (e) => e.comunicacao >= 1, opcoes: [
    { t: "Responder com humor", ef: {}, sorte: [{ p: 0.65, ef: { marca: 3, torcida: 0.01 }, texto: "Postaram uma foto dos cones com o nosso uniforme. Foi a melhor publicação do ano." }, { p: 0.35, ef: { marca: -2 }, texto: "A piada precisou de uma nota oficial de três parágrafos." }] },
    { t: "Dizer que a conta foi invadida", ef: {}, sorte: [{ p: 0.4, ef: {}, texto: "Quase todo mundo fingiu acreditar." }, { p: 0.6, ef: { marca: -3 }, texto: "Ninguém invade uma conta para curtir. Agora são duas piadas." }] },
    { t: "Não comentar", ef: { marca: -1 } }
  ], ignorar: { marca: -2 } },
  { id: "serie", titulo: "Querem filmar uma série no clube", texto: "Câmera no vestiário o campeonato inteiro. O diretor prometeu ser discreto e trouxe um holofote.", max: 2, cada: 30, se: (e) => e.comunicacao >= 2 && e.semana <= 12, opcoes: [
    { t: "Liberar tudo", ef: { caixa: 28e3, marca: 5, moral: -5 } },
    { t: "Liberar, menos o vestiário", ef: { caixa: 12e3, marca: 2 } },
    { t: "Recusar", ef: { moral: 1 } }
  ], ignorar: {} },
  { id: "placa", titulo: "Publicidade estática", texto: "Uma rede local quer a placa atrás do gol até o fim do campeonato.", cada: 8, max: 2, opcoes: [
    { t: "Receber à vista, com desconto", ef: { caixa: 18e3 } },
    { t: "Receber por semana", ef: { semanal: { nome: "Placa de anúncio", valor: 2e3, semanas: 12 } } }
  ], ignorar: {} },
  { id: "amistoso", titulo: "Amistoso no meio da semana", texto: "Cachê garantido. Pernas, nem tanto.", cada: 7, se: (e) => !e.quarta, opcoes: [
    { t: "Levar os titulares", ef: { caixa: 16e3, energia: -10 } },
    { t: "Levar os reservas", ef: { caixa: 7e3, energia: -3 } },
    { t: "Recusar", ef: { energia: 2 } }
  ], ignorar: {} },
  { id: "meia", titulo: "Ação de ingresso promocional", texto: "O marketing prefere casa cheia a ingresso caro. O financeiro prefere não opinar.", onde: "casa", cada: 6, opcoes: [
    { t: "Meia-entrada para todos", ef: { publico: 1.7, caixa: -11e3, torcida: 0.02 } },
    { t: "Só para menores de 16", ef: { publico: 1.15, torcida: 0.01, caixa: -2e3 } },
    { t: "Preço normal", ef: {} }
  ], ignorar: {} },
  // ---------- torcida, imprensa e política ----------
  { id: "radio", titulo: "Entrevista ao vivo", texto: "O programa mais ouvido da cidade quer saber: este ano vai?", se: (e) => e.joga, cada: 6, opcoes: [
    { t: "Prometer o {sonho}", ef: { torcida: 0.03, moral: 2 }, sorte: [{ p: 0.4, ef: { moral: -4 }, texto: "O elenco não gostou de saber da meta pelo rádio." }, { p: 0.6, ef: { publico: 1.15 }, texto: "A cidade comprou a ideia. A fila começou cedo." }] },
    { t: "Falar em reconstrução", ef: { torcida: 0.01 } },
    { t: "Não atender", ef: { torcida: -5e-3 } }
  ], ignorar: { torcida: -0.01 } },
  { id: "organizada", titulo: "A organizada pediu uma reunião", texto: "Querem duzentos ingressos por jogo e ônibus para as viagens. Falaram baixo. Vieram em quarenta.", onde: "casa", cada: 9, opcoes: [
    { t: "Ceder", ef: { caixa: -9e3, torcida: 0.015, forca: 0.6 } },
    { t: "Oferecer só desconto", ef: { caixa: -2500, torcida: 3e-3 } },
    { t: "Recusar", adiar: true, ef: { torcida: -0.02 }, sorte: [{ p: 0.35, ef: { moral: -4 }, texto: "O próximo treino teve plateia. E faixa." }, { p: 0.65, ef: { torcida: 0.015 }, texto: "O torcedor comum aplaudiu a decisão." }] }
  ] },
  { id: "conselheiro", titulo: "O sobrinho do conselheiro", texto: "Um conselheiro influente indica o sobrinho para o marketing. O currículo cabe num guardanapo.", max: 1, cond: (e) => e.semana >= 3, opcoes: [
    { t: "Contratar", ef: { semanal: { nome: "Salário do sobrinho", valor: -1400, semanas: 12 } }, depois: { id: "sobrinho", em: 4 } },
    { t: "Recusar", adiar: true, ef: {}, sorte: [{ p: 0.5, ef: { torcida: -0.02 }, texto: "O conselheiro passou a dar entrevistas. Muitas." }, { p: 0.5, ef: { moral: 2 }, texto: "O conselheiro resmungou e esqueceu. O escritório agradeceu." }] }
  ] },
  { id: "sobrinho", so: true, titulo: "O sobrinho tem uma campanha", texto: "Ele quer R$ 8 mil para um vídeo. O roteiro envolve o ônibus, um balão e o seu nome.", se: (e) => e.joga, opcoes: [
    { t: "Aprovar", ef: { caixa: -8e3 }, sorte: [{ p: 0.5, ef: { torcida: 0.06, publico: 1.3 }, texto: "Funcionou. O rapaz é bom, e isso vai ser insuportável no próximo Natal." }, { p: 0.5, ef: { torcida: -0.02, moral: -2 }, texto: "Virou piada nacional. O balão ainda não foi encontrado." }] },
    { t: "Engavetar", ef: {} }
  ], ignorar: {} },
  { id: "ligacao", preco: "fixo", titulo: "Uma ligação sem número", texto: 'A voz oferece dinheiro para o clube "facilitar" um resultado. Isso é crime.', max: 1, cond: (e) => e.semana >= 6, opcoes: [
    { t: "Denunciar à polícia e à federação", ef: { caixa: -3e3, torcida: 0.02, moral: 3 } },
    { t: "Desligar e não contar a ninguém", adiar: true, ef: {}, sorte: [{ p: 0.4, ef: { torcida: -0.05, moral: -5 }, texto: "A investigação achou a ligação. Agora perguntam por que você se calou." }, { p: 0.6, ef: {}, texto: "Não ligaram mais." }] }
  ] },
  { id: "escola", preco: "medio", titulo: "Projeto social no estádio", texto: "A rede municipal quer usar o campo com duzentos alunos. Rende pouco dinheiro e muita simpatia.", cada: 8, opcoes: [
    { t: "Bancar o projeto", ef: { caixa: -6e3, torcida: 0.035 } },
    { t: "Ceder só o espaço", ef: { caixa: -1e3, torcida: 0.015 } },
    { t: "Recusar", ef: { torcida: -0.01 } }
  ], ignorar: { torcida: -0.01 } },
  { id: "prefeitura", titulo: "A prefeitura quer o estádio", texto: "Torneio municipal, uma semana. Em ano de verba curta, convém ter amigos.", cada: 10, se: (e) => e.livre, opcoes: [
    { t: "Ceder a semana toda", ef: { caixa: 5e3, torcida: 0.03, gramado: -14 } },
    { t: "Ceder só o fim de semana", ef: { torcida: 0.012, gramado: -5 } },
    { t: "Recusar", ef: { torcida: -0.015 } }
  ], ignorar: { torcida: -0.01 } },
  { id: "peneira", preco: "medio", titulo: "Peneira aberta", texto: "Trezentos inscritos. A chance de achar um titular é pequena, a de ganhar o bairro é grande.", cada: 12, opcoes: [
    { t: "Estrutura completa", ef: { caixa: -13e3, torcida: 0.02, vem: 1 } },
    { t: "Seleção reduzida", ef: { caixa: -4e3, torcida: 0.01 } },
    { t: "Cancelar", ef: { torcida: -0.01 } }
  ], ignorar: { torcida: -0.01 } },
  { id: "faixa", preco: "medio", titulo: "Mosaico na arquibancada", texto: "A torcida quer cobrir o setor inteiro neste jogo e pede ajuda com o material.", onde: "casa", cada: 6, opcoes: [
    { t: "Pagar o material", ef: { caixa: -7e3, publico: 1.25, forca: 1, torcida: 0.01 } },
    { t: "Autorizar sem pagar", ef: { publico: 1.08 } }
  ], ignorar: { torcida: -5e-3 } },
  { id: "cobranca", titulo: "Protesto no portão", texto: "Duas derrotas seguidas. A faixa tem o seu nome, escrito certo desta vez.", onde: "casa", cond: (e) => e.forma.endsWith("DD"), cada: 4, opcoes: [
    { t: "Descer e conversar", ef: { torcida: 0.015 } },
    { t: "Baixar o ingresso do próximo jogo em casa", ef: { caixa: -5e3, publico: 1.3, torcida: 0.015 } },
    { t: "Sair pelos fundos", ef: { torcida: -0.03, moral: -2 } }
  ], ignorar: { torcida: -0.025 } },
  { id: "euforia", titulo: "Duas vitórias seguidas", texto: "A cidade já fala em {sonho}. Dentro do clube, a palavra está proibida.", cond: (e) => e.joga && e.forma.endsWith("VV"), cada: 5, opcoes: [
    { t: "Treino aberto e festa", ef: { torcida: 0.03, energia: -5 } },
    { t: "Sessão de autógrafos na loja", ef: { caixa: 9e3, torcida: 0.01, energia: -2 } },
    { t: "Fechar o treino", ef: { moral: 3, forca: 0.8 } }
  ], ignorar: {} },
  // ---------- viagem ----------
  { id: "onibus", preco: "medio", titulo: "O ônibus não passou na revisão", texto: "A viagem é em dois dias, e o motor tem outra opinião.", onde: "fora", cada: 8, opcoes: [
    { t: "Fretar um executivo", ef: { caixa: -9e3 } },
    { t: "Consertar o nosso", ef: { caixa: -4e3, energia: -5 } },
    { t: "Dividir o ônibus da torcida", ef: { torcida: 0.01, energia: -11 } }
  ], ignorar: { energia: -12 } },
  { id: "hotel", preco: "medio", titulo: "Logística da viagem", texto: "Viagem longa. Descanso custa, e falta de descanso também.", onde: "fora", cada: 4, opcoes: [
    { t: "Hotel com estrutura", ef: { caixa: -8e3, energia: 6, moral: 2 } },
    { t: "Pousada simples", ef: { caixa: -3e3 } },
    { t: "Bate e volta", ef: { energia: -9 } }
  ], ignorar: { caixa: -3e3 } },
  // ---------- Copa, conselho e técnico ----------
  { id: "gigante", titulo: "{Orival} vem jogar na sua casa", texto: "Copa do Brasil, jogo único. A procura por ingresso passou de quatro vezes a capacidade.", onde: "casa", cond: (e) => e.gigante, cada: 2, opcoes: [
    { t: "Cobrar preço de jogo grande", ef: { caixa: 26e3, torcida: -0.01 } },
    { t: "Manter o preço", ef: { torcida: 0.03, forca: 0.8 } },
    { t: "Vender o mando para um estádio maior", ef: { mando: true, caixa: 95e3, torcida: -0.035, forca: -1.5 } }
  ], ignorar: { torcida: -0.01 } },
  { id: "sondagem", titulo: "Sondaram {tec}", texto: "Outro clube quer levar quem comanda o time. A conversa vazou, e ninguém sabe por onde.", cond: (e) => e.semana >= 6 && e.tecnicoFixo && e.forma.endsWith("V") && e.pos <= 8, cada: 12, max: 1, opcoes: [
    { t: "Dar aumento de 25%", ef: { tecnico: { salario: 0.25 }, moral: 2 } },
    { t: "Confiar no contrato", adiar: true, ef: {}, sorte: [{ p: 0.6, ef: { moral: -2 }, texto: "Ficou. Mas agora toda entrevista começa com essa pergunta." }, { p: 0.4, ef: { moral: -5, tecnico: { sai: true } }, texto: "{Outro} pagou a multa e levou. O auxiliar assume até você contratar alguém." }] }
  ] },
  { id: "reuniao", titulo: "Reunião extraordinária do conselho", texto: 'Doze conselheiros, um café e a palavra "transição" no convite.', cond: (e) => e.conselho < 38, cada: 5, opcoes: [
    { t: "Levar um plano com números", ef: { conselho: 9, caixa: -5e3 } },
    { t: "Prometer contratações", ef: { conselho: 14 }, depois: { id: "promessa", em: 4 } },
    { t: "Peitar a oposição", adiar: true, ef: {}, sorte: [{ p: 0.45, ef: { conselho: 16 }, texto: "O discurso funcionou. Dois conselheiros mudaram de lado antes do café." }, { p: 0.55, ef: { conselho: -9 }, texto: "O discurso foi gravado. E editado." }] }
  ] },
  { id: "promessa", so: true, titulo: "O conselho cobra a promessa", texto: "Você falou em contratações. Eles anotaram a data.", opcoes: [
    { t: "Apresentar um pacote para o elenco", ef: { caixa: -22e3, conselho: 6, moral: 4 } },
    { t: "Explicar que faltou dinheiro", ef: { conselho: -8 } }
  ], ignorar: { conselho: -13 } },
  { id: "base_joia", titulo: "Um garoto chamou a atenção no treino", texto: "O auxiliar garante que {j} está pronto para subir de nível. O auxiliar também garantiu isso no ano passado.", alvo: "jovem", cada: 9, opcoes: [
    { t: "Melhorar o contrato antes que alguém repare", ef: { alvo: { salario: 0.25, forca: 1 } } },
    { t: "Seguir o plano normal", ef: {} }
  ], ignorar: {} }
];
var porId = Object.fromEntries(ASSUNTOS.map((a) => [a.id, a]));

// src/dados/imprevistos.js
var voltou = (e) => e.voltou;
var IMPREVISTOS = [
  { id: "estorno", peso: 3, titulo: "O banco errou a seu favor", texto: "Estorno de uma tarifa de três anos atrás. O gerente pediu desculpas, o que assustou todo mundo.", ef: { caixa: 6e3 } },
  { id: "radar", preco: "fixo", peso: 3, titulo: "Multas do ônibus", texto: "Três radares na mesma estrada. O motorista saiu bem nas três fotos.", ef: { caixa: -900 }, cond: voltou },
  { id: "raio", preco: "medio", peso: 2, titulo: "Um raio queimou o placar", texto: "Por enquanto, o placar eletrônico é um rapaz com uma escada.", ef: { caixa: -8e3 } },
  { id: "fios", preco: "medio", peso: 2, titulo: "Levaram os fios dos refletores", texto: "De madrugada, sem pressa. Esqueceram o alicate.", ef: { caixa: -7e3 } },
  { id: "doacao", preco: "fixo", peso: 2, titulo: "Doação de um torcedor antigo", texto: 'Veio com um bilhete: "para o gramado ou para o bar, tanto faz".', ef: { caixa: 7e3 } },
  { id: "formador", peso: 1, titulo: "Dinheiro de clube formador", texto: "Um garoto que passou pela base foi vendido na Europa. A sua parte chegou por e-mail.", ef: { caixa: 18e3 } },
  { id: "islandia", peso: 1, titulo: "Venderam o campeonato para fora", texto: "Uma TV da Islândia comprou os jogos da Série {div}. Ninguém perguntou por quê.", ef: { caixa: 9e3 } },
  { id: "fiscal", preco: "fixo", peso: 1.5, titulo: "Fiscalização no bar do estádio", texto: "Faltava um alvará e sobrava um gato na instalação elétrica. O animal.", ef: { caixa: -4500 } },
  { id: "brinde", peso: 1.5, titulo: "O patrocinador ficou satisfeito", texto: "Mandou um bônus pequeno e um brinde grande demais para a sua sala.", ef: { caixa: 5e3 } },
  { id: "virose", peso: 2, titulo: "Virose no vestiário", texto: "Passou pelo elenco inteiro em dois dias. O cozinheiro está sob observação.", ef: { energia: -9 } },
  { id: "semana_boa", peso: 2, titulo: "Semana perfeita de treino", texto: "Sol, campo seco e ninguém reclamou. A comissão anotou a data.", ef: { energia: 6, moral: 1 } },
  { id: "acostamento", peso: 2, titulo: "O ônibus quebrou na volta", texto: "Seis horas no acostamento, com vista para um pasto.", ef: { energia: -6, moral: -1 }, cond: voltou },
  { id: "roupeiro", peso: 2, titulo: "Aniversário do roupeiro", texto: "Teve churrasco, discurso e um bolo com o escudo quase certo.", ef: { moral: 4 } },
  { id: "dividida", peso: 2, titulo: "Discussão no treino", texto: "Uma dividida, um empurrão e meia hora de reunião. Já se falam.", ef: { moral: -4 } },
  { id: "musica", peso: 2, titulo: "A torcida tem música nova", texto: "Rima {sonho} com {sonho}. Pegou.", ef: { torcida: 0.015, moral: 1 } },
  { id: "drible", peso: 1.5, titulo: "Um drible correu o mundo", texto: "Foi no treino, contra um cone. Quatro milhões de visualizações.", ef: { torcida: 0.02 } },
  { id: "boato", peso: 2, titulo: "Boato nas redes", texto: "Disseram que o clube ia trocar de cor. Você desmentiu. Acreditaram mais no boato.", ef: { torcida: -0.02 } },
  { id: "chuvarada", peso: 2, titulo: "Choveu a semana inteira", texto: "O campo aguentou. Mais ou menos.", ef: { gramado: -12 } },
  { id: "capim", peso: 2, titulo: "O tempo ajudou o gramado", texto: "O agrônomo garante que foi ele.", ef: { gramado: 10 } },
  { id: "greve", peso: 1.5, titulo: "Greve de ônibus na nossa cidade", texto: "Quem for ao estádio vai a pé.", ef: { publico: 0.75 }, onde: "casa" },
  { id: "feriado", peso: 1.5, titulo: "Feriado prolongado", texto: "A cidade está cheia e sem programa. O jogo virou o programa.", ef: { publico: 1.25 }, onde: "casa" },
  { id: "novela", peso: 1, titulo: "Último capítulo da novela", texto: "Bem no horário do jogo. A bilheteria já sabe quem perde.", ef: { publico: 0.85 }, onde: "casa" },
  { id: "veteranos", peso: 1, titulo: "Visita dos campeões antigos", texto: "O time de 1982 apareceu no treino. Um deles ainda corre.", ef: { moral: 3, torcida: 5e-3 } },
  { id: "racha", peso: 1.5, titulo: "Racha no conselho", texto: "Dois conselheiros brigaram por uma vaga no estacionamento. A culpa, por algum motivo, é sua.", ef: { conselho: -3 } },
  { id: "ata", peso: 1.5, titulo: "Elogio no conselho", texto: "Um conselheiro elogiou a gestão em ata. Os outros pediram para conferir a ata.", ef: { conselho: 3 } },
  { id: "obra_anda", peso: 2, titulo: "A obra adiantou", texto: "Uma semana sem chuva e sem feriado. O mestre de obras pediu para constar em ata.", alvo: "obra", ef: { obra: -1 }, cond: (e) => e.obra },
  { id: "obra_chuva", peso: 2, titulo: "Choveu em cima da obra", texto: "O cimento pediu mais uma semana.", alvo: "obra", ef: { obra: 1 }, cond: (e) => e.obra },
  { id: "pastel", peso: 1.2, titulo: "O pastel do estádio saiu no jornal", texto: "Nota dez, com foto. O time não foi citado.", ef: { publico: 1.1, torcida: 5e-3 }, onde: "casa", cond: (e) => e.nivel.lanchonete >= 1 },
  { id: "cantor", peso: 1.2, titulo: "Um cantor famoso usou a nossa camisa", texto: "Em rede nacional. Perguntaram o time dele, e ele leu a etiqueta.", ef: { camisa: 2.2, marca: 2 }, cond: (e) => e.estoque > 0 },
  { id: "selecao", peso: 1, titulo: "{j}, da base, foi chamado para a seleção sub-17", texto: "Voltou jogando mais e pedindo outra chuteira.", alvo: "garoto", ef: { garoto: { pot: 3 }, marca: 1 } },
  { id: "estalo", peso: 1.2, titulo: "{j} subiu de nível", texto: "Depois de meses de treino, a bola resolveu obedecer.", alvo: "jovem", ef: { alvo: { forca: 2 } } },
  { id: "embalo", peso: 1.2, titulo: "{j} treina como nunca", texto: "Acertou tudo nesta semana. Até o técnico reparou.", alvo: "bom", ef: { alvo: { fase: 2 } } },
  { id: "mare", peso: 1.2, titulo: "{j} não acerta uma", texto: "Fase ruim, dessas que passam sozinhas. Ninguém sabe quando.", alvo: "bom", ef: { alvo: { fase: -2 } } }
];
var imprevisto = (id) => IMPREVISTOS.find((x) => x.id === id);

// src/dados/comissao.js
var PAPEIS = [
  { id: "medico", nome: "Médico", ela: "Médica", texto: "Encurta as lesões e evita que o jogador volte mais fraco.", falta: "Sem médico, cada lesão dura o tempo inteiro." },
  { id: "fisio", nome: "Fisioterapeuta", ela: "Fisioterapeuta", texto: "Cuida da volta: menos recaída e jogador mais inteiro.", falta: "Sem fisioterapeuta, quem volta de lesão volta cansado e se machuca de novo." },
  { id: "preparador", nome: "Preparador físico", ela: "Preparadora física", texto: "Monta os treinos sozinho e decide a carga de cada semana.", falta: "Sem preparador, o time chega cansado à metade do campeonato." },
  { id: "goleiros", nome: "Treinador de goleiros", ela: "Treinadora de goleiros", texto: "Treina os goleiros sozinho, toda semana. Pesa também nos pênaltis.", falta: "Sem treinador próprio, o goleiro treina com quem sobrar." },
  { id: "olheiro", nome: "Olheiro", ela: "Olheira", texto: "Procura reforço e entrega um relatório por semana: quem trazer, quem vender e por quanto.", falta: "Sem olheiro, ninguém indica reforço nem descobre quanto o outro clube aceita." }
];
var COMISSAO = [
  // ---------- médicos ----------
  { id: "posto", papel: "medico", nome: "Plantonista do posto", salario: 450, ate: "D", sempre: true, ef: { cura: 0.08 }, frase: "Atende entre uma consulta e outra. O elenco pega senha." },
  { id: "arnica", papel: "medico", nome: "Dr. Heraldo Pinho", salario: 750, ate: "D", ef: { cura: 0.16, sequela: 0.1 }, frase: "Receita gelo para tudo. Às vezes é gelo mesmo." },
  { id: "radar", papel: "medico", nome: "Dra. Olga Damasceno", f: true, salario: 1100, ate: "D", ef: { cura: 0.14, sequela: 0.45 }, frase: "Enxerga a lesão antes do exame. O exame concorda depois." },
  { id: "pressa", papel: "medico", nome: "Dr. Péricles Amado", salario: 1200, ate: "D", ef: { cura: 0.36, sequela: -0.3 }, frase: "Devolve o jogador em tempo recorde. O joelho reclama mais tarde." },
  { id: "prontuario", papel: "medico", nome: "Dra. Neide Fontoura", f: true, salario: 1700, ate: "D", ef: { cura: 0.26, sequela: 0.3 }, frase: "Anota tudo desde 1998. Inclusive o que ninguém perguntou." },
  { id: "bisturi", papel: "medico", nome: "Dr. Raul Cantarino", salario: 2400, ate: "D", ef: { cura: 0.32, sequela: 0.5 }, frase: "Opera pouco e bem. Cobra bem e sempre." },
  { id: "ressonancia", papel: "medico", nome: "Dra. Ivone Castilho", f: true, salario: 4200, ate: "C", ef: { cura: 0.37, sequela: 0.55 }, frase: "Pede exame de tudo. Já pediu até da chuteira." },
  { id: "artroscopia", papel: "medico", nome: "Dr. Otávio Brandt", salario: 11e3, ate: "B", ef: { cura: 0.42, sequela: 0.7 }, frase: "Já consertou metade da divisão. A outra metade está na fila." },
  { id: "joelho", papel: "medico", nome: "Dra. Helena Vilhena", f: true, salario: 34e3, ate: "A", ef: { cura: 0.5, sequela: 0.85 }, frase: "Referência internacional em joelho. Do resto do corpo ela também entende." },
  // ---------- fisioterapeutas ----------
  { id: "estagio", papel: "fisio", nome: "Estagiária de fisioterapia", f: true, salario: 400, ate: "D", sempre: true, ef: { recaida: 0.1, volta: 3 }, frase: "Muita vontade, meio período e prova na quinta." },
  { id: "soraia", papel: "fisio", nome: "Soraia Belmonte", f: true, salario: 700, ate: "D", ef: { recaida: 0.2, volta: 8, evita: 0.05 }, frase: "Resolve com elástico o que os outros resolvem com aparelho." },
  { id: "gilmar", papel: "fisio", nome: "Gilmar Mão de Ferro", salario: 900, ate: "D", ef: { recaida: 0.55, volta: 4 }, frase: "A massagem dói mais do que a lesão. Ninguém volta duas vezes." },
  { id: "wanda", papel: "fisio", nome: "Wanda Peçanha", f: true, salario: 1150, ate: "D", ef: { recaida: 0.2, volta: 5, evita: 0.16 }, frase: "Ninguém encosta na bola antes de vinte minutos no chão." },
  { id: "jonas", papel: "fisio", nome: "Jonas Abreu", salario: 1300, ate: "D", ef: { recaida: 0.3, volta: 18, evita: 0.04 }, frase: "Acupuntura e paciência. Devolve o jogador pronto para jogar." },
  { id: "celeste", papel: "fisio", nome: "Celeste Andrade", f: true, salario: 2100, ate: "D", ef: { recaida: 0.5, volta: 13, evita: 0.12 }, frase: "Já corrigiu o elenco, o auxiliar e a cadeira do presidente." },
  { id: "mauro", papel: "fisio", nome: "Mauro Lago", salario: 3800, ate: "C", ef: { recaida: 0.55, volta: 17, evita: 0.15 }, frase: "Faz tudo dentro da água. O clube não tem piscina. Ele dá um jeito." },
  { id: "tereza", papel: "fisio", nome: "Tereza Montenegro", f: true, salario: 9500, ate: "B", ef: { recaida: 0.65, volta: 21, evita: 0.2 }, frase: "Filma o jogador andando e descobre a lesão do ano que vem." },
  { id: "icaro", papel: "fisio", nome: "Ícaro Weber", salario: 29e3, ate: "A", ef: { recaida: 0.8, volta: 27, evita: 0.26 }, frase: "Trouxe onze aparelhos e um manual em alemão." },
  // ---------- preparadores físicos ----------
  { id: "escolar", papel: "preparador", nome: "Professor da escola municipal", salario: 450, ate: "D", sempre: true, ef: { energia: 1 }, frase: "De manhã dá aula para o sexto ano. À tarde, dá a mesma aula aqui." },
  { id: "tonhao", papel: "preparador", nome: "Tonhão Arquibancada", salario: 800, ate: "D", ef: { energia: 1.5, folego: 0.5, forca: 0.4, evita: -0.1 }, frase: "Escada para cima, escada para baixo. Fortalece, quando não machuca." },
  { id: "rosane", papel: "preparador", nome: "Rosane Apito", f: true, salario: 1e3, ate: "D", ef: { energia: 2.5, folego: 0.5 }, frase: "Treino curto, apito longo. O time chega inteiro ao domingo." },
  { id: "elias", papel: "preparador", nome: "Elias Maratona", salario: 1300, ate: "D", ef: { energia: 1.5, folego: 2.5 }, frase: "O time dele corre aos noventa minutos. Aos dez, também." },
  { id: "miriam", papel: "preparador", nome: "Miriam Couto", f: true, salario: 1500, ate: "D", ef: { energia: 2, folego: 0.5, jovem: 0.025 }, frase: "Rende muito com quem tem menos de 23 anos. Com veterano, negocia." },
  { id: "sargento", papel: "preparador", nome: "Sargento Ternura", salario: 1700, ate: "D", ef: { energia: 2.5, folego: 1.5, forca: 0.7, evita: -0.18 }, frase: "Veio do quartel. O elenco sente falta da vida civil." },
  { id: "vilma", papel: "preparador", nome: "Vilma Serrano", f: true, salario: 2500, ate: "D", ef: { energia: 3.5, folego: 1.5, evita: 0.12 }, frase: "Define a carga da semana na segunda-feira e não muda nem por decreto." },
  { id: "caetano", papel: "preparador", nome: "Caetano Rangel", salario: 4600, ate: "C", ef: { energia: 4, folego: 2, evita: 0.15 }, frase: "Cada jogador usa um sensor. Dois já tentaram pôr o deles no roupeiro." },
  { id: "irene", papel: "preparador", nome: "Irene Quiroga", f: true, salario: 12500, ate: "B", ef: { energia: 4.5, folego: 2.5, evita: 0.2, jovem: 0.012 }, frase: "Treinou time a 3.600 metros. Aqui embaixo, acha tudo fácil." },
  { id: "limiar", papel: "preparador", nome: "Bruno Valadares", salario: 36e3, ate: "A", ef: { energia: 5.5, folego: 3, evita: 0.25, forca: 0.4, jovem: 0.015 }, frase: "Fala em lactato no café da manhã. Os resultados desculpam." },
  // ---------- treinadores de goleiros ----------
  { id: "bairro", papel: "goleiros", nome: "Goleiro aposentado do bairro", salario: 350, ate: "D", sempre: true, ef: { gol: 0.8 }, frase: "Defendeu muito em campo de terra. Conta isso em todo treino." },
  { id: "dirceu", papel: "goleiros", nome: "Dirceu Paredão", salario: 600, ate: "D", ef: { gol: 1.6, penal: 0.02, luva: 0.01 }, frase: "Chuta forte e de perto. Garante que no jogo será pior." },
  { id: "zuleica", papel: "goleiros", nome: "Zuleica Prado", f: true, salario: 850, ate: "D", ef: { gol: 2.6, luva: 0.01 }, frase: "Treina com bola de tênis. O goleiro já sonha com bola de tênis." },
  { id: "adauto", papel: "goleiros", nome: "Adauto Marca da Cal", salario: 900, ate: "D", ef: { gol: 1, penal: 0.13 }, frase: "Estuda cobrador de pênalti desde os anos 90. Em jogo normal, boceja." },
  { id: "nair", papel: "goleiros", nome: "Nair Barreto", f: true, salario: 1200, ate: "D", ef: { gol: 1.5, penal: 0.03, luva: 0.055 }, frase: "Especialista em goleiro novo. Em um ano, é outro." },
  { id: "bismarck", papel: "goleiros", nome: "Bismarck Teles", salario: 1900, ate: "D", ef: { gol: 4, penal: 0.04, luva: 0.015 }, frase: "Manda o goleiro sair. Quase sempre na hora certa." },
  { id: "rute", papel: "goleiros", nome: "Rute Camargo", f: true, salario: 3200, ate: "C", ef: { gol: 5, penal: 0.06, luva: 0.03 }, frase: "Diz que a área pequena tem dono, e o dono treina com ela." },
  { id: "anselmo", papel: "goleiros", nome: "Anselmo Drummond", salario: 8e3, ate: "B", ef: { gol: 6.5, penal: 0.08, luva: 0.04 }, frase: "Mede o goleiro de braços abertos antes de dizer bom-dia." },
  { id: "lorena", papel: "goleiros", nome: "Lorena Salgueiro", f: true, salario: 24e3, ate: "A", ef: { gol: 8, penal: 0.1, luva: 0.05 }, frase: "De longe ou à queima-roupa, para ela é a mesma defesa." },
  // ---------- olheiros ----------
  { id: "van", papel: "olheiro", nome: "Motorista da van do clube", chama: "O motorista da van", salario: 400, ate: "D", sempre: true, ef: { raio: 0, nomes: 3, erro: 0.3 }, frase: "Para em todo campo da estrada. Volta com nomes e com pastel." },
  { id: "amancio", papel: "olheiro", nome: "Amâncio Rodoviária", salario: 750, ate: "D", ef: { raio: 1, nomes: 3, erro: 0.25 }, frase: "Conhece três estados de ônibus. O relatório chega antes dele." },
  { id: "peneira", papel: "olheiro", nome: "Tito Peneira", salario: 950, ate: "D", ef: { raio: 0, nomes: 4, erro: 0.25, garimpo: 4 }, frase: "Vê futuro em todo garoto de 16 anos. De vez em quando o futuro concorda." },
  { id: "dalva", papel: "olheiro", nome: "Dalva Pechincha", f: true, salario: 1050, ate: "D", ef: { raio: 0, nomes: 4, erro: 0.15, compra: 0.1 }, frase: "Pede desconto até no jogador que vem de graça." },
  { id: "vitrine", papel: "olheiro", nome: "Lauro Vitrine", salario: 1250, ate: "D", ef: { raio: 0, nomes: 3, erro: 0.15, venda: 0.14 }, frase: "Vendeu um reserva como promessa. O reserva acreditou e melhorou." },
  { id: "ester", papel: "olheiro", nome: "Ester Fontenele", f: true, salario: 1500, ate: "D", ef: { raio: 1, nomes: 5, erro: 0.06 }, frase: "Sabe o preço de tudo: do jogador, do clube e do almoço." },
  { id: "caderneta", papel: "olheiro", nome: "Bené Caderneta", salario: 2200, ate: "D", ef: { raio: 1, nomes: 6, erro: 0.1, compra: 0.05, venda: 0.05, garimpo: 1 }, frase: "Quarenta anos de arquibancada em três cadernos. Um deles é só de laterais." },
  { id: "graca", papel: "olheiro", nome: "Graça Monteiro", f: true, salario: 3900, ate: "C", ef: { raio: 1, nomes: 6, erro: 0.07, compra: 0.08, venda: 0.07, garimpo: 2 }, frase: "Vê dois jogos por noite e dorme no terceiro. O terceiro é sempre zero a zero." },
  { id: "norberto", papel: "olheiro", nome: "Norberto Queirolo", salario: 10500, ate: "B", ef: { raio: 2, nomes: 7, erro: 0.05, compra: 0.1, venda: 0.1, garimpo: 3 }, frase: "Tem um contato em cada cidade do país. Em algumas, tem dívida." },
  { id: "valquiria", papel: "olheiro", nome: "Valquíria Montserrat", f: true, salario: 31e3, ate: "A", ef: { raio: 2, nomes: 8, erro: 0.03, compra: 0.13, venda: 0.13, garimpo: 4 }, frase: "Descobre o jogador antes do empresário. O empresário não gosta dela." }
];
var porId2 = Object.fromEntries(COMISSAO.map((x) => [x.id, x]));
var membro = (id) => Object.hasOwn(porId2, id) ? porId2[id] : null;
var papel = (id) => PAPEIS.find((p) => p.id === id);

// src/motor/historico.js
var numeros = (j) => [j.jogos ?? 0, j.gols ?? 0, j.ass ?? 0];
var aqui = (j) => numeros(j).map((x, i) => Math.max(0, x - (j.h.ja[i] ?? 0)));
var chegada = (m, j, via, { de = null, pago = null, sal = j.salario ?? null } = {}) => ({ s: agora(m), via, de, pago, sal, ja: numeros(j), anos: [], ev: [] });
function comHistoria(m, j, via, mais) {
  j.h = chegada(m, j, via, mais);
  return j;
}
function novoSalario(m, j, luvas = 0) {
  j.h?.ev.push([agora(m), j.salario, luvas]);
}
function somar(anos, ano, onde, [jogos, gols, ass], forca2, salario) {
  const l = anos.find((x) => x[0] === ano && x[1] === onde);
  if (l) {
    l[2] += jogos;
    l[3] += gols;
    l[4] += ass;
    l[5] = forca2;
    l[6] = salario;
    return anos;
  }
  if (jogos || !anos.some((x) => x[0] === ano)) anos.push([ano, onde, jogos, gols, ass, forca2, salario]);
  return anos;
}
function fecharAno(m, t, j) {
  if (!j.h) return;
  if (!j.emp) somar(j.h.anos, m.temporada, t.div, aqui(j), j.forca, j.salario);
  j.h.ja = [0, 0, 0];
}
function saiuEmprestado(m, t, j) {
  if (!j.h) return;
  if (aqui(j)[0]) somar(j.h.anos, m.temporada, t.div, aqui(j), j.forca, j.salario);
  j.h.ja = numeros(j);
  (t.memoria ??= {})[j.id] = j.h;
}
function voltouDoEmprestimo(m, t, j, onde) {
  const h = t.memoria?.[j.id];
  if (!h) return comHistoria(m, j, "antes", { sal: null });
  delete t.memoria[j.id];
  j.h = h;
  if (aqui(j)[0]) somar(h.anos, m.temporada, onde, aqui(j), j.forca, j.salario);
  h.ja = numeros(j);
  return j;
}

// src/motor/mercado.js
var novoMercado = () => ({ seq: 1, lotes: [], propostas: [] });
var lista2 = (m) => Object.values(m.times);
var dinheiro = (v) => "R$ " + (v >= 1e6 ? (v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + " mi" : v >= 1e4 ? Math.round(v / 1e3).toLocaleString("pt-BR") + " mil" : Math.round(v).toLocaleString("pt-BR"));
function avisar(m, id, bom, txt) {
  const t = m.times[id];
  if (t) t.avisos = [{ s: agora(m), bom, txt }, ...t.avisos].slice(0, 24);
}
function noticia(m, txt, clubes = []) {
  m.noticias = [{ s: agora(m), txt, c: clubes }, ...m.noticias].slice(0, 40);
}
var LEMBRAR = 3;
var SEM_ALUGUEL = SEMANAS - 6;
var anotarSaida = (m, t, j, x) => {
  esquecerSaida(t, j.id);
  t.saidas.unshift({ jog: j.id, nome: j.nome, s: agora(m), ...x });
};
var esquecerSaida = (t, jog) => {
  t.saidas = t.saidas.filter((x) => x.jog !== jog);
};
var fecharSaida = (m, clube, jog, como, mais = {}) => {
  const x = m.times[clube]?.saidas.find((y) => y.jog === jog && !y.fim);
  if (x) Object.assign(x, { fim: agora(m), como, ...mais });
};
var verSaidas = (m, t) => t.saidas.filter((x) => (!x.fim || agora(m) - x.fim <= LEMBRAR) && (["vendido", "emprestado"].includes(x.como) || t.elenco.some((j) => j.id === x.jog))).sort((a, b) => !!a.fim - !!b.fim || (a.fim ? b.fim - a.fim : (b.tipo === "venda") - (a.tipo === "venda") || b.s - a.s));
var reservado = (m, t) => m.mercado.lotes.reduce((s2, l) => s2 + (l.ofertas[t.id] ?? 0), 0) + m.mercado.propostas.reduce((s2, p) => s2 + (p.de === t.id ? p.valor : 0), 0);
var livreEmCaixa = (m, t) => t.caixa - reservado(m, t);
var vagas = (m, t) => ELENCO_MAX - t.elenco.length - m.mercado.lotes.filter((l) => l.ofertas[t.id]).length - m.mercado.propostas.filter((p) => p.de === t.id).length;
var quer = (j, div) => j.forca <= TETO[div] + Math.round((fixo("quer|" + j.id) - 0.5) * 4);
var pedidaSalarial = (j) => Math.round(salarioDe(j.forca) * (0.98 + fixo("sal|" + j.id) * 0.2) / 50) * 50;
var taxaDeAluguel = (j, ano) => Math.max(1500, redondo(valorDe({ ...j, fim: ano + 1 }, ano) * 0.07));
var outros = (m, id) => lista2(m).some((t) => t.id !== id);
var faro = (t, k) => t && membro(t.comissao.olheiro?.id)?.ef[k] || 0;
function achar(m, id) {
  for (const t of lista2(m)) {
    const j = t.elenco.find((x) => x.id === id);
    if (j) return { j, clube: t.id, humano: true };
  }
  for (const [c, x] of Object.entries(m.clubes)) {
    const l2 = x.el.find((y) => y[0] === id);
    if (l2) return { j: ficha(l2), clube: c, humano: false };
  }
  const l = m.livres.find((y) => y[0] === id);
  if (l) return { j: ficha(l), clube: null, humano: false };
  const lote = m.mercado.lotes.find((y) => y.livre?.[0] === id);
  return lote ? { j: ficha(lote.livre), clube: null, humano: false } : null;
}
var noLote = (m, id) => m.mercado.lotes.find((l) => l.jog === id);
var MINIMO_NO_SETOR = { GOL: 2, DEF: 5, MEI: 5, ATA: 3 };
function podeSair(elenco, j) {
  const n = contar(elenco);
  return n[SETOR[j.pos]] > MINIMO_NO_SETOR[SETOR[j.pos]];
}
function sair(m, clube, id) {
  const t = m.times[clube], c = m.clubes[clube];
  let j = null;
  if (t) {
    j = t.elenco.find((x) => x.id === id);
    t.elenco = t.elenco.filter((x) => x.id !== id);
  } else if (c) {
    const l = c.el.find((x) => x[0] === id);
    if (l) {
      j = ficha(l);
      c.el = c.el.filter((x) => x[0] !== id);
    }
  } else {
    const l = m.livres.find((x) => x[0] === id);
    if (l) {
      j = ficha(l);
      m.livres = m.livres.filter((x) => x[0] !== id);
    }
  }
  m.mercado.propostas = m.mercado.propostas.filter((p) => {
    if (p.jog !== id) return true;
    if (p.de !== clube) avisar(m, p.de, false, `${j?.nome ?? "O jogador"} já fechou com outro clube. A sua proposta caiu.`);
    return false;
  });
  return j;
}
var contratoNovo = (j, ano) => ano + (j.idade >= 33 ? 1 : 2);
function entrar(m, clube, j, extra = {}) {
  const t = m.times[clube], c = m.clubes[clube], fim = contratoNovo(j, m.temporada);
  if (t) t.elenco.push(doPresidente({ ...ficha(curta(j)), fase: j.fase ?? 0, fim }, { salario: pedidaSalarial(j), desde: agora(m), ...extra }));
  else if (c) receber(m, c, curta({ ...j, fim }));
}
function negociar(m, { jog, de, para, valor, luvas = false }) {
  const vende = m.times[de], compra = m.times[para], j = sair(m, de, jog);
  if (!j) return null;
  if (compra) lancar(compra, `${luvas ? "Luvas" : "Compra"}: ${j.nome}`, -valor, "mercado");
  if (vende) lancar(vende, `Venda: ${j.nome}`, valor, "mercado");
  fecharSaida(m, de, jog, "vendido", { para, valor });
  entrar(m, para, j, { h: chegada(m, j, luvas ? "luvas" : "compra", { de, pago: valor, sal: pedidaSalarial(j) }) });
  avisar(m, para, true, `${j.nome} é seu${de ? `, vindo ${com("do", de)}` : ""}, por ${dinheiro(valor)}.`);
  avisar(m, de, true, `${j.nome} vendido ${com("ao", para)} por ${dinheiro(valor)}.`);
  if (compra || vende) noticia(m, `${nome(para)} contrata ${j.nome}${de ? `, ex-${nome(de)}` : ", que estava sem clube"}, por ${dinheiro(valor)}.`, [para, de].filter(Boolean));
  return j;
}
function jogadorDoLote(m, l) {
  if (l.livre) return ficha(l.livre);
  const a = l.de && (m.times[l.de]?.elenco.find((j) => j.id === l.jog) ?? m.clubes[l.de]?.el.find((x) => x[0] === l.jog));
  return Array.isArray(a) ? ficha(a) : a ?? null;
}
function porQueNaoOferta(m, t, l, valor = l.min) {
  const j = jogadorDoLote(m, l);
  if (!j) return "Este leilão acabou.";
  if (l.de === t.id) return "O jogador já é seu.";
  if (l.ofertas[t.id]) return "A sua oferta já foi enviada. É uma só por jogador.";
  if (!quer(j, t.div)) return `Não quer jogar na Série ${t.div}.`;
  if (!(valor >= l.min)) return `A oferta mínima é ${dinheiro(l.min)}.`;
  if (m.times[l.de] && valor > valorDe(j, m.temporada) * ENTRE_PRESIDENTES[1]) return "Valor acima do limite entre presidentes.";
  if (valor > livreEmCaixa(m, t)) return "O caixa livre não cobre a oferta.";
  if (vagas(m, t) < 1) return `Elenco cheio: o limite é ${ELENCO_MAX}.`;
  if (!temAgenda(t, "lote:" + l.id)) return "Agenda cheia nesta semana.";
  return null;
}
function ofertar(m, t, id, valor) {
  const l = m.mercado.lotes.find((x) => x.id === id);
  if (!l) return "Este leilão acabou.";
  valor = Math.round(valor);
  const nao2 = porQueNaoOferta(m, t, l, valor);
  if (nao2) return nao2;
  usarAgenda(t, "lote:" + l.id);
  l.ofertas[t.id] = valor;
  return null;
}
function anunciar(m, t, jog, fator) {
  const j = t.elenco.find((x) => x.id === jog);
  if (!j) return "Jogador não encontrado.";
  const nao2 = porQueNaoVende(m, t, j);
  if (nao2) return nao2;
  if (m.mercado.lotes.filter((l) => l.de === t.id).length >= ANUNCIOS_MAX) return `No máximo ${ANUNCIOS_MAX} jogadores em leilão ao mesmo tempo.`;
  if (!usarAgenda(t, "anuncio")) return "Agenda cheia nesta semana.";
  const min = redondo(valorDe(j, m.temporada) * limitar(fator, 0.5, 1.5));
  m.mercado.lotes.push({ id: m.mercado.seq++, jog, de: t.id, livre: null, min, ofertas: {}, ate: m.semana < SEMANAS && outros(m, t.id) ? agora(m) + 1 : agora(m) });
  anotarSaida(m, t, j, { tipo: "venda", min });
  j.vitrine = false;
  noticia(m, `${nome(t.id)} põe ${j.nome} em leilão a partir de ${dinheiro(min)}.`, [t.id]);
  return null;
}
function retirarAnuncio(m, t, id) {
  const l = m.mercado.lotes.find((x) => x.id === id && x.de === t.id);
  if (!l) return "Este leilão acabou.";
  if (Object.keys(l.ofertas).length) return "Já tem oferta: agora vale até o fim.";
  m.mercado.lotes = m.mercado.lotes.filter((x) => x !== l);
  esquecerSaida(t, l.jog);
  return null;
}
var PARA2 = "Avisou que para de jogar no fim do ano.";
var quando = (s2) => `semana ${(s2 - 1) % SEMANAS + 1} de ${ANO0 + Math.floor((s2 - 1) / SEMANAS)}`;
var recemChegado = (m, j) => j.desde !== void 0 && agora(m) < j.desde + ANO_DE_CLUBE ? `Chegou há menos de um ano e só pode ser vendido ou emprestado a partir da ${quando(j.desde + ANO_DE_CLUBE)}.` : null;
var porQueNaoVende = (m, t, j) => porQueNaoSai(m, t, j) ?? (avisouQuePara(m, j) ? PARA2 : recemChegado(m, j));
function porQueNaoSai(m, t, j) {
  if (j.emp) return "É emprestado: não é seu para vender.";
  if (noLote(m, j.id)) return "Já está em leilão.";
  if (t.elenco.length <= ELENCO_MIN) return `O elenco não pode ficar com menos de ${ELENCO_MIN}.`;
  if (!podeSair(t.elenco, j)) return "O setor dele ficaria sem gente.";
  return null;
}
var PRECO_DE_SAIDA = { barato: 0.7, justo: 1, caro: 1.35 };
var interessados = (m, j, evitar) => j.lesao > 3 || avisouQuePara(m, j) ? [] : Object.keys(m.clubes).filter((c) => c !== evitar && Math.abs(NIVEL[m.clubes[c].div] - j.forca) <= 7 && quer(j, m.clubes[c].div));
function clubeInteressado(m, j, evitar) {
  const v = interessados(m, j, evitar);
  return v.length ? escolher(m, v) : null;
}
var DISPUTA = [0.25, 0.65, 0.9];
var LANCE = { media: 0.85, desvio: 0.18, de: 0.4, ate: 1.4 };
function ofertasDaMaquina(m, l, j) {
  const v = valorDe(j, m.temporada) * (1 + faro(m.times[l.de], "venda")), r = sorteio(m), n = DISPUTA.findIndex((x) => r < x), quem = /* @__PURE__ */ new Set();
  for (let k = n < 0 ? DISPUTA.length : n; k > 0; k--) {
    const c = clubeInteressado(m, j, l.de);
    if (c) quem.add(c);
  }
  return [...quem].map((c) => [c, redondo(v * limitar(normal(m, LANCE.media, LANCE.desvio), LANCE.de, LANCE.ate))]).filter((x) => x[1] >= l.min);
}
function chanceDeLevar(valor, vale) {
  const r = valor / vale, um = r >= LANCE.ate ? 1 : r < LANCE.de ? 0 : 1 / (1 + Math.exp(-1.7 * (r - LANCE.media) / LANCE.desvio));
  let p = 0, antes = 0;
  for (const [n, ate] of [...DISPUTA, 1].entries()) {
    p += (ate - antes) * um ** n;
    antes = ate;
  }
  return p;
}
function abrirEnvelopes(m) {
  const hoje = agora(m), fecham = m.mercado.lotes.filter((l) => l.ate <= hoje);
  m.mercado.lotes = m.mercado.lotes.filter((l) => l.ate > hoje);
  for (const l of fecham) {
    const j = jogadorDoLote(m, l);
    if (!j) continue;
    const dono = m.times[l.de], minhas = Object.entries(l.ofertas), ofertas = [...minhas, ...ofertasDaMaquina(m, l, j)].sort((a, b) => b[1] - a[1]);
    let venceu = null;
    if (l.livre) m.livres.push(l.livre);
    if (dono && ofertas.length && (dono.elenco.length <= ELENCO_MIN || !podeSair(dono.elenco, j))) {
      for (const c of [l.de, ...minhas.map((x) => x[0])]) avisar(m, c, false, `A venda de ${j.nome} foi cancelada: faltaria gente no elenco ${com("do", l.de)}.`);
      fecharSaida(m, l.de, l.jog, "cancelado");
      continue;
    }
    for (const [c, valor2] of ofertas) {
      const t = m.times[c];
      if (!t || t.caixa >= valor2) {
        venceu = [c, valor2];
        break;
      }
      t.conselho = limitar(t.conselho - 6, 1, 100);
      avisar(m, c, false, `Faltou dinheiro para pagar a oferta por ${j.nome}. O conselho não gostou.`);
      noticia(m, `${nome(c)} faz a maior oferta por ${j.nome}, mas não paga.`, [c]);
    }
    if (!venceu) {
      avisar(m, l.de, false, `Ninguém fez oferta por ${j.nome}. Ele continua no clube.`);
      fecharSaida(m, l.de, l.jog, "nada");
      continue;
    }
    const [quem, valor] = venceu;
    negociar(m, { jog: l.jog, de: l.de, para: quem, valor, luvas: !l.de });
    for (const [c, meu] of minhas) if (c !== quem && meu <= valor) avisar(m, c, false, meu === valor ? `${j.nome} vai para ${com("o", quem)}: as ofertas empataram em ${dinheiro(valor)}, e a de lá chegou antes.` : `${j.nome} vai para ${com("o", quem)} por ${dinheiro(valor)}. A sua oferta era de ${dinheiro(meu)}.`);
  }
}
function abrirLotes(m) {
  const h = lista2(m), preso = emprestados(m), livre = (x) => !noLote(m, x[0]) && !preso.has(x[0]) && !(x[LESAO] > 3) && !avisouQuePara(m, ficha(x));
  if (!h.length) return;
  for (let i = Math.min(12, 4 + h.length); i > 0; i--) {
    const div = escolher(m, h).div, alvo = NIVEL[div], r = sorteio(m), clubes = (ds) => Object.keys(m.clubes).filter((c) => ds.includes(m.clubes[c].div));
    let l = null;
    if (r < 0.2) {
      for (let k = 0; k < 8 && !l; k++) {
        const c = escolher(m, clubes(["A", "B", ACIMA[div] ?? "A"])), v = m.clubes[c].el.filter((x) => x[4] <= 21.5 && x[6] >= alvo + 6 && x[3] >= alvo - 9 && x[3] <= alvo + 5 && livre(x) && podeSair(m.clubes[c].el, ficha(x)));
        if (v.length) l = { de: c, j: ficha(escolher(m, v)) };
      }
    } else if (r < 0.55 && div === "D") {
      l = { de: null, j: disponiveis(m, escolher(m, ["GOL", "DEF", "DEF", "DEF", "MEI", "MEI", "MEI", "ATA", "ATA", "ATA"]), 1, alvo - 2, alvo + 9, "D")[0] };
    }
    for (let k = 0; k < 10 && !l; k++) {
      const c = escolher(m, clubes([div, ACIMA[div] ?? div])), tit = new Set(equipe(m, c).time.map((x) => x.id)), v = m.clubes[c].el.filter((x) => !tit.has(x[0]) && x[3] >= alvo - 2 && x[3] <= alvo + 8 && livre(x) && quer(ficha(x), div) && podeSair(m.clubes[c].el, ficha(x)));
      if (v.length) l = { de: c, j: ficha(escolher(m, v)) };
    }
    if (!l) continue;
    m.mercado.lotes.push({ id: m.mercado.seq++, jog: l.j.id, de: l.de, livre: l.de ? null : curta(l.j), min: redondo(valorDe(l.j, m.temporada) * (l.de ? entre(m, 0.5, 0.75) : entre(m, 0.3, 0.5))), ofertas: {}, ate: agora(m) });
  }
}
function pedido(m, clube, j) {
  let lugar2 = 0, passou = false;
  for (const x of m.clubes[clube].el) if (x[0] === j.id) passou = true;
  else if (x[3] > j.forca || x[3] === j.forca && !passou) lugar2++;
  const r = fixo(`preco|${j.id}|${m.temporada}`);
  return redondo(valorDe(j, m.temporada) * (lugar2 < 11 ? 1.3 + r * 0.55 : lugar2 < 16 ? 1.05 + r * 0.35 : 0.8 + r * 0.3));
}
var quantoQuerem = (m, t, clube, j, tipo) => {
  const v = tipo === "compra" ? pedido(m, clube, j) : redondo(taxaDeAluguel(j, m.temporada) * (0.8 + fixo(`aluguel|${j.id}|${m.temporada}`) * 0.5)), menos = faro(t, "compra");
  return menos ? redondo(v * (1 - menos)) : v;
};
var ateQuanto = (p) => p.valor * (1.04 + fixo("sobe|" + p.id) * 0.32);
var podeAlugar = (m, clube, j) => {
  const q = equipe(m, clube);
  return !q.time.some((x) => x.id === j.id) && podeSair(m.clubes[clube].el, j) && (j.idade <= 24.5 || j.forca <= q.setores.geral - 4);
};
function porQueNaoPropor(m, t, a, tipo, valor) {
  const { j, clube, humano } = a, v = valorDe(j, m.temporada);
  if (!clube) return "Está sem clube: contrate direto.";
  if (clube === t.id) return "Já é do seu clube.";
  if (j.emp || !humano && emprestados(m).has(j.id)) return "Está emprestado: só volta a negociar na próxima temporada.";
  if (avisouQuePara(m, j)) return PARA2;
  if (noLote(m, j.id)) return "Está em leilão: faça a sua oferta por lá.";
  if (!quer(j, t.div)) return `Não quer jogar na Série ${t.div}.`;
  if (humano ? !!porQueNaoVende(m, m.times[clube], j) : !podeSair(m.clubes[clube].el, j)) return humano && recemChegado(m, j) || "O clube não pode ficar sem ele agora.";
  if (tipo === "aluguel") {
    if (m.semana >= SEMANAS) return "O ano está acabando: ele teria de voltar na virada.";
    if (!humano && !podeAlugar(m, clube, j)) return "O clube não empresta titular.";
    if (t.elenco.filter((x) => x.emp).length + m.mercado.propostas.filter((p) => p.de === t.id && p.tipo === "aluguel").length >= EMPRESTADOS_MAX) return `No máximo ${EMPRESTADOS_MAX} emprestados por temporada.`;
  }
  if (humano && tipo === "compra" && valor && (valor < v * ENTRE_PRESIDENTES[0] || valor > v * ENTRE_PRESIDENTES[1])) return `Entre presidentes, o preço vai de ${dinheiro(v * ENTRE_PRESIDENTES[0])} a ${dinheiro(v * ENTRE_PRESIDENTES[1])}.`;
  if (valor && valor > livreEmCaixa(m, t)) return "O caixa livre não cobre a proposta.";
  if (vagas(m, t) < 1) return `Elenco cheio: o limite é ${ELENCO_MAX}.`;
  if (m.mercado.propostas.some((p) => p.de === t.id && p.jog === j.id)) return "Você já tem uma proposta na mesa.";
  if (!temAgenda(t, "prop:" + j.id)) return "Agenda cheia nesta semana.";
  return null;
}
function propor(m, t, jog, tipo, valor) {
  const a = achar(m, jog);
  if (!a) return "Jogador não encontrado.";
  tipo = tipo === "aluguel" ? "aluguel" : "compra";
  valor = Math.max(500, Math.round(valor));
  const nao2 = porQueNaoPropor(m, t, a, tipo, valor);
  if (nao2) return nao2;
  usarAgenda(t, "prop:" + jog);
  m.mercado.propostas.push({ id: m.mercado.seq++, jog, nome: a.j.nome, de: t.id, para: a.clube, tipo, valor, estado: "aberta", pede: null, ate: agora(m) + (a.humano && m.semana < SEMANAS ? 1 : 0) });
  if (a.humano) avisar(m, a.clube, null, `${nome(t.id)} quer ${tipo === "compra" ? "comprar" : "alugar"} ${a.j.nome} por ${dinheiro(valor)}.`);
  return null;
}
function fecharProposta(m, p, valor) {
  const c = m.times[p.de], j = achar(m, p.jog);
  if (!j || j.clube !== p.para) return "O negócio caiu: o jogador já saiu.";
  if (c && c.caixa < valor) return "Quem fez a proposta não tem mais o dinheiro.";
  if (c && c.elenco.length >= ELENCO_MAX) return "O elenco de quem comprou está cheio.";
  if (m.times[p.para]) {
    const nao2 = porQueNaoVende(m, m.times[p.para], j.j);
    if (nao2) return nao2;
  }
  m.mercado.propostas = m.mercado.propostas.filter((x) => x !== p);
  if (p.tipo === "compra") negociar(m, { jog: p.jog, de: p.para, para: p.de, valor });
  else emprestar(m, p.jog, p.para, p.de, valor);
  return null;
}
function responder(m, t, id, r, valor) {
  const p = m.mercado.propostas.find((x) => x.id === id);
  if (!p) return "Esta proposta não está mais na mesa.";
  if (p.de === t.id) {
    if (r === "recusar") {
      m.mercado.propostas = m.mercado.propostas.filter((x) => x !== p);
      avisar(m, p.para, null, `${nome(t.id)} desistiu de ${p.nome}.`);
      return null;
    }
    if (r !== "aceitar" || p.estado !== "contra") return "Ainda não há resposta.";
    if (p.pede > livreEmCaixa(m, t) + p.valor) return "O caixa livre não cobre o preço pedido.";
    return fecharProposta(m, p, p.pede);
  }
  if (p.para !== t.id) return "Esta proposta não é sua.";
  if (r === "aceitar") {
    if (p.estado !== "aberta") return "Você já pediu mais: agora a resposta é deles.";
    return fecharProposta(m, p, p.valor);
  }
  if (r === "recusar") {
    m.mercado.propostas = m.mercado.propostas.filter((x) => x !== p);
    avisar(m, p.de, false, `${nome(t.id)} recusou a proposta por ${p.nome}.`);
    return null;
  }
  if (r === "pedir") {
    const j = achar(m, p.jog)?.j;
    if (!j || p.estado !== "aberta") return "Você já pediu mais.";
    const v = p.tipo === "compra" ? valorDe(j, m.temporada) : taxaDeAluguel(j, m.temporada);
    valor = Math.round(valor);
    if (!(valor > p.valor && valor <= v * ENTRE_PRESIDENTES[1])) return `Peça entre ${dinheiro(p.valor)} e ${dinheiro(v * ENTRE_PRESIDENTES[1])}.`;
    p.estado = "contra";
    p.pede = valor;
    p.ate = agora(m) + (m.semana < SEMANAS ? 1 : 0);
    avisar(m, p.de, null, `${nome(t.id)} pede ${dinheiro(valor)} por ${p.nome}.`);
    return null;
  }
  return "Resposta desconhecida.";
}
function respostasDaMaquina(m) {
  const hoje = agora(m);
  for (const p of [...m.mercado.propostas].sort((a, b) => b.valor - a.valor)) {
    if (!m.mercado.propostas.includes(p)) continue;
    const tira = () => {
      m.mercado.propostas = m.mercado.propostas.filter((x) => x !== p);
    };
    if (m.clubes[p.para]) {
      if (p.estado === "contra") {
        if (p.ate <= hoje) {
          tira();
          avisar(m, p.de, false, `O prazo para fechar com ${p.nome} acabou.`);
        }
        continue;
      }
      const a = achar(m, p.jog);
      if (!a || a.clube !== p.para) {
        tira();
        continue;
      }
      const quanto = quantoQuerem(m, m.times[p.de], p.para, a.j, p.tipo);
      if (p.valor >= quanto) {
        const erro = fecharProposta(m, p, p.valor);
        if (erro) {
          tira();
          avisar(m, p.de, false, `${p.nome}: ${erro}`);
        }
      } else if (p.valor >= quanto * 0.6 && m.semana < SEMANAS) {
        p.estado = "contra";
        p.pede = quanto;
        p.ate = hoje + 1;
        avisar(m, p.de, null, `${nome(p.para)} pede ${dinheiro(quanto)} por ${p.nome}.`);
      } else {
        tira();
        avisar(m, p.de, false, `${nome(p.para)} recusou a proposta por ${p.nome}. Ficou longe do que eles querem.`);
      }
    } else if (m.clubes[p.de] && p.estado === "contra") {
      if (p.pede <= ateQuanto(p)) {
        const erro = fecharProposta(m, p, p.pede);
        if (erro) tira();
      } else {
        tira();
        avisar(m, p.para, false, `${nome(p.de)} achou caro e desistiu de ${p.nome}.`);
      }
    } else if (p.ate <= hoje) {
      tira();
      avisar(m, p.de, false, `Sem resposta sobre ${p.nome}. A proposta venceu.`);
      avisar(m, p.para, false, `A proposta ${com("do", p.de)} por ${p.nome} venceu sem resposta.`);
    }
  }
}
function assediar(m) {
  if (m.semana >= SEMANAS - 1) return;
  for (const t of lista2(m)) {
    if (m.mercado.propostas.filter((p) => p.para === t.id && m.clubes[p.de]).length >= 2 || !chance(m, (t.caixa < 0 ? 0.4 : 0.17) + faro(t, "venda"))) continue;
    const v = t.elenco.filter((j2) => j2.lesao <= 3 && !porQueNaoVende(m, t, j2) && !m.mercado.propostas.some((p) => p.jog === j2.id)).sort((a, b) => b.forca - a.forca).slice(0, 14);
    if (!v.length) continue;
    const j = escolher(m, v), c = clubeInteressado(m, j, t.id);
    if (!c) continue;
    const valor = redondo(valorDe(j, m.temporada) * entre(m, 0.65, 1.12) * (1 + faro(t, "venda")));
    m.mercado.propostas.push({ id: m.mercado.seq++, jog: j.id, nome: j.nome, de: c, para: t.id, tipo: "compra", valor, estado: "aberta", pede: null, ate: agora(m) + 2 });
    avisar(m, t.id, null, `${nome(c)} oferece ${dinheiro(valor)} por ${j.nome}.`);
  }
}
function emprestar(m, jog, de, para, taxa) {
  const dono = m.times[de], recebe = m.times[para], j = sair(m, de, jog);
  if (!j) return;
  fecharSaida(m, de, jog, "emprestado", { para });
  if (dono) saiuEmprestado(m, dono, j);
  if (dono) lancar(dono, `Aluguel: ${j.nome}`, taxa, "mercado");
  if (recebe) {
    lancar(recebe, `Aluguel: ${j.nome}`, -taxa, "mercado");
    recebe.elenco.push(comHistoria(m, doPresidente({ ...ficha(curta(j)), fase: j.fase ?? 0 }, { salario: j.salario ?? pedidaSalarial(j), emp: de }), "aluguel", { de, pago: taxa }));
  } else {
    dono.cedidos.push({ id: j.id, nome: j.nome, para, salario: j.salario });
    receber(m, m.clubes[para], curta(j));
  }
  avisar(m, para, true, `${j.nome} chega emprestado ${com("do", de)} até o fim da temporada.`);
  avisar(m, de, true, `${j.nome} vai emprestado ${com("ao", para)} até o fim da temporada.`);
  noticia(m, `${nome(para)} pega ${j.nome} emprestado ${com("do", de)}.`, [para, de]);
}
function vitrine(m, t, jog) {
  const j = t.elenco.find((x) => x.id === jog);
  if (!j) return "Jogador não encontrado.";
  if (!j.vitrine) {
    const nao2 = porQueNaoVende(m, t, j);
    if (nao2) return nao2;
  }
  j.vitrine = !j.vitrine;
  if (j.vitrine) anotarSaida(m, t, j, { tipo: "aluguel" });
  else esquecerSaida(t, j.id);
  return null;
}
function alugarDaVitrine(m) {
  if (m.semana > SEM_ALUGUEL) return;
  for (const t of lista2(m)) for (const j of t.elenco.filter((x) => x.vitrine)) {
    if (porQueNaoVende(m, t, j) || !chance(m, 0.5 + faro(t, "venda"))) continue;
    const c = clubeInteressado(m, { ...j, forca: j.forca + 2 }, t.id);
    if (c) emprestar(m, j.id, t.id, c, taxaDeAluguel(j, m.temporada));
  }
}
function trazerDeVolta(m, c) {
  const x = m.clubes[c.para], l = x?.el.find((y) => y[0] === c.id);
  if (!l) return null;
  x.el = x.el.filter((y) => y !== l);
  return ficha(l);
}
function devolverEmprestados(m) {
  for (const t of lista2(m)) for (const j of t.elenco.filter((x) => x.emp)) {
    t.elenco = t.elenco.filter((x) => x !== j);
    const dono = m.times[j.emp];
    if (dono) dono.elenco.push(voltouDoEmprestimo(m, dono, { ...j, emp: void 0, antes: j.gols }, t.id));
    else if (m.clubes[j.emp]) receber(m, m.clubes[j.emp], curta(j));
  }
  for (const t of lista2(m)) {
    for (const c of t.cedidos) {
      const j = trazerDeVolta(m, c);
      if (j) t.elenco.push(voltouDoEmprestimo(m, t, doPresidente(j, { salario: c.salario }), c.para));
    }
    t.cedidos = [];
    t.memoria = {};
  }
}
function proposta(t, j, ano) {
  const salario = Math.round(Math.max(j.salario * 1.05, salarioDe(j.forca) * (1.04 + Math.min(10, j.pot - j.forca) * 0.02)) / 50) * 50;
  return { salario, luvas: salario * 4, fim: contratoNovo(j, ano) };
}
function porQueNaoRenova(m, t, j) {
  if (j.emp) return "É emprestado.";
  if (avisouQuePara(m, j)) return PARA2;
  if (j.fim > m.temporada) return `Tem contrato até ${j.fim}.`;
  if (noLote(m, j.id)) return "Está em leilão.";
  if (!quer({ ...j, forca: j.forca - 2 }, t.div)) return `Não quer renovar na Série ${t.div}: venda agora ou ele sai de graça.`;
  if (proposta(t, j, m.temporada).luvas > livreEmCaixa(m, t)) return "O caixa livre não cobre as luvas.";
  if (!temAgenda(t, "contratos")) return "Agenda cheia nesta semana.";
  return null;
}
function renovar(m, t, jog) {
  const j = t.elenco.find((x) => x.id === jog);
  if (!j) return "Jogador não encontrado.";
  const nao2 = porQueNaoRenova(m, t, j);
  if (nao2) return nao2;
  const p = proposta(t, j, m.temporada);
  usarAgenda(t, "contratos");
  lancar(t, "Renovações de contrato", -p.luvas, "mercado");
  j.salario = p.salario;
  j.fim = p.fim;
  novoSalario(m, j, p.luvas);
  return null;
}
var custoDispensa = (m, j) => j.salario * Math.min(8, Math.max(2, SEMANAS - m.semana + 1));
function dispensar(m, t, jog) {
  const j = t.elenco.find((x) => x.id === jog);
  if (!j) return "Jogador não encontrado.";
  const nao2 = porQueNaoSai(m, t, j);
  if (nao2) return nao2;
  if (custoDispensa(m, j) > livreEmCaixa(m, t)) return "O caixa livre não cobre a rescisão.";
  if (!usarAgenda(t, "contratos")) return "Agenda cheia nesta semana.";
  lancar(t, "Rescisões", -custoDispensa(m, j), "mercado");
  esquecerSaida(t, jog);
  sair(m, t.id, jog);
  m.livres.push(curta(j));
  return null;
}
var luvasDe = (j, ano) => Math.max(pedidaSalarial(j) * 5, redondo(valorDe({ ...j, fim: contratoNovo(j, ano) }, ano) * LUVAS));
function porQueNaoAssina(m, t, j) {
  if (avisouQuePara(m, j)) return PARA2;
  if (!quer(j, t.div)) return `Não quer jogar na Série ${t.div}.`;
  if (luvasDe(j, m.temporada) > livreEmCaixa(m, t)) return "O caixa livre não cobre as luvas.";
  if (vagas(m, t) < 1) return `Elenco cheio: o limite é ${ELENCO_MAX}.`;
  if (!temAgenda(t, "livre:" + j.id)) return "Agenda cheia nesta semana.";
  return null;
}
function assinar(m, t, jog) {
  const l = m.livres.find((x) => x[0] === jog);
  if (!l) return "Outro clube chegou antes.";
  const j = ficha(l), nao2 = porQueNaoAssina(m, t, j);
  if (nao2) return nao2;
  usarAgenda(t, "livre:" + jog);
  negociar(m, { jog, de: null, para: t.id, valor: luvasDe(j, m.temporada), luvas: true });
  return null;
}
function renovarLivres(m, meta = 36) {
  if (m.livres.length > meta + 24) m.livres = m.livres.slice(-(meta + 24));
  m.livres = embaralhar(m, m.livres).slice(Math.min(m.livres.length, Math.max(0, m.livres.length - meta) + 2));
  const n = contar(m.livres), vazia = !m.livres.length;
  for (const [s2, q] of [["GOL", 4], ["DEF", 11], ["MEI", 11], ["ATA", 9]]) if (n[s2] < q) m.livres.push(...disponiveis(m, s2, vazia ? q : Math.min(4, q - n[s2]), 38, 53, "D").map(curta));
}
function procurar(m, t, { setor = null, onde = "todos", ordem = "forca", cabe: cabe2 = true } = {}) {
  const v = [], caixa = livreEmCaixa(m, t), lotes = /* @__PURE__ */ new Set([...m.mercado.lotes.map((l) => l.jog), ...emprestados(m)]);
  const olha = (j, clube, humano) => {
    if (setor && SETOR[j.pos] !== setor || lotes.has(j.id) || !quer(j, t.div) || avisouQuePara(m, j)) return;
    const valor = clube ? valorDe(j, m.temporada) : luvasDe(j, m.temporada);
    if (cabe2 && valor > caixa) return;
    v.push({ id: j.id, nome: j.nome, pos: j.pos, idade: j.idade, forca: j.forca, fim: j.fim, valor, salario: j.salario ?? pedidaSalarial(j), clube, humano, vitrine: !!j.vitrine, pot: j.pot, jogos: j.jogos, gols: j.gols, lesao: j.lesao, tipo: j.tipo });
  };
  if (onde !== "livres") for (const [c, x] of Object.entries(m.clubes)) {
    if (onde !== "todos" && onde !== x.div) continue;
    for (const l of x.el) olha(ficha(l), c, false);
  }
  if (onde === "todos" || onde === "presidentes") {
    for (const x of lista2(m)) if (x.id !== t.id) {
      for (const j of x.elenco) if (!j.emp) olha(j, x.id, true);
    }
  }
  if (onde === "todos" || onde === "livres") for (const l of m.livres) olha(ficha(l), null, false);
  const por = { forca: (a, b) => b.forca - a.forca || a.valor - b.valor, preco: (a, b) => a.valor - b.valor, idade: (a, b) => a.idade - b.idade || b.forca - a.forca, promessa: (a, b) => b.pot - b.forca - (a.pot - a.forca) || b.forca - a.forca };
  const pode = (x) => !x.clube || (x.humano ? !porQueNaoVende(m, m.times[x.clube], m.times[x.clube].elenco.find((j) => j.id === x.id)) : podeSair(m.clubes[x.clube].el, x)), lista40 = [];
  for (const x of v.sort(por[ordem] ?? por.forca)) {
    if (lista40.length === 40) break;
    if (pode(x)) lista40.push(x);
  }
  return lista40.map((x) => {
    const j = { ...x };
    if (x.clube && !x.humano) {
      const f = { ...x };
      j.aluga = podeAlugar(m, x.clube, f);
    } else j.aluga = !!x.vitrine;
    j.titular = !!x.clube && !x.humano && equipe(m, x.clube).time.some((y) => y.id === x.id);
    return j;
  });
}
var PRECISA = { GOL: 1, DEF: 4, MEI: 3, ATA: 2 };
var NOS = { GOL: "sem goleiro", DEF: "com a defesa desfalcada", MEI: "sem gente no meio-campo", ATA: "sem atacante" };
function socorrer(m, fatos) {
  for (const [id, c] of Object.entries(m.clubes)) {
    const n = contar(c.el.filter((l) => !l[SUSPENSO] && !l[LESAO]));
    for (const setor of Object.keys(PRECISA)) if (n[setor] < PRECISA[setor]) {
      const l = m.livres.filter((x) => SETOR[x[2]] === setor && !x[LESAO] && !x[SUSPENSO] && x[3] >= NIVEL[c.div] - 9 && quer(ficha(x), c.div)).sort((a, b) => b[3] - a[3])[0], j = l ? ficha(l) : reforcos(m, setor, 1, NIVEL[c.div] - 5, c.div)[0];
      if (l) m.livres = m.livres.filter((x) => x !== l);
      receber(m, c, curta({ ...j, fim: m.temporada }));
      fatos.push({ p: 5, d: c.div, c: [id], txt: `${nome(id)} fica ${NOS[setor]} e contrata ${j.nome}${l ? ", que estava sem clube" : " às pressas"}.` });
    }
  }
}
function negociarEntreSi(m, fatos) {
  if (m.semana > SEMANAS - 5) return;
  const ids = Object.keys(m.clubes), preso = emprestados(m), nego = new Set([...m.mercado.lotes, ...m.mercado.propostas].map((x) => x.jog));
  for (let k = 0; k < 4; k++) {
    if (!chance(m, 0.5)) continue;
    const c = escolher(m, ids), d = m.clubes[c].div, q = equipe(m, c), s2 = q.setores, setor = [["GOL", s2.gol + 3], ["DEF", s2.def], ["MEI", s2.mei], ["ATA", s2.ata]].sort((a, b) => a[1] - b[1])[0][0];
    const de = escolher(m, ids.filter((x) => x !== c && [d, ACIMA[d]].includes(m.clubes[x].div) && m.clubes[x].el.length > 21));
    if (!de) continue;
    const tit = new Set(equipe(m, de).time.map((j2) => j2.id)), pior = Math.min(...q.time.filter((j2) => SETOR[j2.pos] === setor).map((j2) => j2.forca), 99);
    const l = m.clubes[de].el.filter((x) => SETOR[x[2]] === setor && !tit.has(x[0]) && x[3] > pior && !x[LESAO] && !preso.has(x[0]) && !nego.has(x[0]) && quer(ficha(x), d) && !avisouQuePara(m, ficha(x)) && podeSair(m.clubes[de].el, ficha(x))).sort((a, b) => b[3] - a[3])[0];
    if (!l) continue;
    const j = sair(m, de, l[0]), preco = redondo(valorDe(j, m.temporada) * entre(m, 0.8, 1.2));
    entrar(m, c, j);
    fatos.push({ p: 2, d, c: [c, de], txt: `${nome(c)} compra ${j.nome}, reserva ${com("do", de)}, por ${dinheiro(preco)}.` });
  }
}
function tirarQuemPara(m) {
  for (const l of [...m.mercado.lotes]) {
    const j = jogadorDoLote(m, l);
    if (!j || !avisouQuePara(m, j)) continue;
    m.mercado.lotes = m.mercado.lotes.filter((x) => x !== l);
    if (l.livre) m.livres.push(l.livre);
    for (const c of [...Object.keys(l.ofertas), l.de]) avisar(m, c, false, `O leilão de ${j.nome} foi cancelado: ele vai parar de jogar no fim do ano.`);
  }
  for (const t of lista2(m)) for (const j of t.elenco) if (avisouQuePara(m, j)) {
    j.vitrine = false;
    fecharSaida(m, t.id, j.id, "para");
  }
  m.mercado.propostas = m.mercado.propostas.filter((p) => {
    const a = achar(m, p.jog);
    if (a && !avisouQuePara(m, a.j)) return true;
    if (a) for (const c of [p.de, p.para]) avisar(m, c, false, `O negócio por ${a.j.nome} caiu: ele vai parar de jogar no fim do ano.`);
    return false;
  });
}
function virarMercado(m) {
  for (const t of lista2(m)) t.saidas = verSaidas(m, t);
  abrirEnvelopes(m);
  respostasDaMaquina(m);
  alugarDaVitrine(m);
}
function abrirMercado(m) {
  renovarLivres(m);
  assediar(m);
  abrirLotes(m);
}
function fecharMercado(m) {
  for (const l of m.mercado.lotes) if (l.livre) m.livres.push(l.livre);
  m.mercado.lotes = [];
  m.mercado.propostas = [];
  for (const t of lista2(m)) {
    for (const j of t.elenco) j.vitrine = false;
    for (const x of t.saidas) if (!x.fim) fecharSaida(m, t.id, x.jog, "ano");
    t.saidas = verSaidas(m, t);
  }
}
function sairDoMercado(m, clube) {
  m.mercado.lotes = m.mercado.lotes.filter((l) => l.de !== clube);
  for (const l of m.mercado.lotes) delete l.ofertas[clube];
  m.mercado.propostas = m.mercado.propostas.filter((p) => p.de !== clube && p.para !== clube);
}

// src/motor/obras.js
var centena = (v) => Math.round(v / 100) * 100;
function orcamento(id, para) {
  const { custo, semanas: semanas2 } = obra(id).niveis[para], entrada = centena(custo * ENTRADA_DA_OBRA);
  return { custo, semanas: semanas2, entrada, parcela: centena((custo - entrada) / semanas2) };
}
function porQueNaoConstroi(m, t, id) {
  const o = obra(id);
  if (!o) return "Obra desconhecida.";
  if (nivel2(t, id) >= o.niveis.length - 1) return "Já está no nível mais alto.";
  if (t.obras.some((x) => obra(x.id).onde === o.onde)) return `Uma obra por vez no ${LUGAR2[o.onde]}.`;
  const { entrada } = orcamento(id, nivel2(t, id) + 1);
  if (entrada > livreEmCaixa(m, t)) return `O caixa livre não cobre a entrada de ${dinheiro(entrada)}.`;
  if (!temAgenda(t, "obra")) return "Agenda cheia nesta semana.";
  return null;
}
function construir(m, t, id) {
  const nao2 = porQueNaoConstroi(m, t, id);
  if (nao2) return nao2;
  const para = nivel2(t, id) + 1, { semanas: semanas2, entrada, parcela } = orcamento(id, para), o = { id, para, semanas: semanas2, faltam: semanas2, parcela, parada: false };
  usarAgenda(t, "obra");
  t.obras.push(o);
  lancar(t, nomeDaObra(o), -entrada, "decisao");
  if (id === "arquibancada") noticia(m, `Começa a obra no estádio ${com("do", t.id)}: ${minuscula(obra(id).niveis[para].nome)}.`, [t.id]);
  return null;
}
function andar(m, t, o) {
  if (t.caixa < o.parcela) {
    if (!o.parada) avisar(m, t.id, false, `${nomeDaObra(o)} parou por falta de pagamento. Volta quando houver ${dinheiro(o.parcela)} em caixa.`);
    o.parada = true;
    return;
  }
  o.parada = false;
  o.faltam--;
  lancar(t, nomeDaObra(o), -o.parcela, "sai");
  if (o.faltam > 0) return;
  t.estrutura[o.id] = o.para;
  const n = tem(t, o.id);
  avisar(m, t.id, true, `Obra pronta: ${minuscula(n.nome)}. ${n.frase}`);
  if (o.id === "arquibancada") {
    noticia(m, `${com("O", t.id)} inaugura a obra do estádio, que agora recebe ${n.lugares.toLocaleString("pt-BR")} pessoas.`, [t.id]);
    if (!t.agendados.some((x) => x.id === "inauguracao")) t.agendados.push({ id: "inauguracao", s: agora(m) + 1 });
  }
}
var limpar = (t) => {
  t.obras = t.obras.filter((o) => o.faltam > 0);
};
function semanaDasObras(m, t) {
  for (const o of t.obras) andar(m, t, o);
  limpar(t);
}
function obrasNasFerias(m, t) {
  for (const o of t.obras) {
    const antes = o.faltam;
    for (let k = 0; k < FERIAS_DA_OBRA && o.faltam > 0; k++) andar(m, t, o);
    if (o.faltam > 0 && o.faltam < antes) avisar(m, t.id, true, `${nomeDaObra(o)}: andou ${antes - o.faltam === 1 ? "uma semana" : `${antes - o.faltam} semanas`} durante as férias. ${o.faltam === 1 ? "Falta 1" : `Faltam ${o.faltam}`}.`);
  }
  limpar(t);
}

// src/motor/mesa.js
function jogosDaSemana(m, id) {
  const v = [], d = divDe(m, id), lg = m.ligas[ligaDe(m, id)], f = faseDaCopa(m.semana), c = f >= 0 ? jogoNaCopa(m, id) : null;
  if (c) v.push({ comp: "copa", nome: `Copa do Brasil: ${COPA_FASES[f].toLowerCase()}`, dia: "quarta", casa: c.casa === id && !m.times[id]?.mods?.mando, rival: c.casa === id ? c.fora : c.casa });
  const r = rodadaDa(m.semana);
  if (r) {
    const j = rodadas(lg)[r - 1].find((x) => x.includes(id));
    v.push({ comp: "liga", nome: `Série ${d}: rodada ${r} de ${RODADAS}`, dia: "domingo", casa: j[0] === id, rival: j[0] === id ? j[1] : j[0] });
  }
  const k = m.semana === SEMANAS ? noMata(m, id) : null;
  if (k) {
    const melhor = k.melhor === id, rival = melhor ? k.pior : k.melhor;
    v.push({ comp: "mata", nome: "Mata-mata do acesso: ida", dia: "quarta", casa: !melhor, rival }, { comp: "mata", nome: "Mata-mata do acesso: volta", dia: "domingo", casa: melhor, rival });
  }
  return v;
}
var jogoDe = (jogos, onde) => onde ? jogos.find((x) => x.casa === (onde === "casa")) ?? null : null;
var cabe = (x, c) => (!x.onde || c[x.onde]) && (!x.cond || x.cond(c));
var posicao = (m, id) => classificar(m.ligas[ligaDe(m, id)].tab).indexOf(id) + 1;
var palavras = (m, t) => ({
  sonho: t.div === "A" ? "título" : "acesso",
  div: t.div,
  tec: t.tecnico.id === "interino" ? "O auxiliar" : t.tecnico.nome,
  Outro: "O outro clube"
});
var trocar = (s2, p) => s2.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");
var comK = (ef, k) => {
  if (!ef) return ef;
  const x = { ...ef }, mil3 = (v) => {
    const a = Math.abs(v * k), p = a >= 2e4 ? 1e3 : a >= 2e3 ? 500 : 100;
    return Math.sign(v) * Math.round(a / p) * p;
  };
  if (x.caixa) x.caixa = mil3(x.caixa);
  if (x.semanal) x.semanal = { ...x.semanal, valor: mil3(x.semanal.valor) };
  return x;
};
var tamanho = (x, k) => k <= 1 || !x.preco ? k : x.preco === "fixo" ? 1 : Math.sqrt(k);
var reais = (v) => "R$ " + v.toLocaleString("pt-BR");
function assunto(m, t, a) {
  const d = porId[a.id], j = d.alvo === "comissao" ? { nome: membro(a.quem)?.nome, salario: a.paga ?? 0 } : t.elenco.find((x) => x.id === a.alvo);
  const p = { ...palavras(m, t), j: a.nome ?? j?.nome ?? (d.alvo === "comissao" ? "o profissional" : "o jogador"), s: j ? reais(j.salario) : "", obra: a.obra ?? "", Orival: a.rival ? com("O", a.rival) : "" };
  return { id: a.id, jogo: jogoDe(jogosDaSemana(m, t.id), d.onde), titulo: trocar(d.titulo, p), texto: trocar(d.texto, p), opcoes: d.opcoes.map((o) => ({ t: trocar(o.t, p), ef: valores(t, a, o.ef), incerto: !!o.sorte, volta: !!o.depois, ...o.adiar ? { adiar: true } : {} })), escolha: a.escolha, resultado: a.resultado, efeito: a.efeito ?? null };
}
function valores(t, a, ef) {
  if (!ef) return ef;
  const x = comK(ef, tamanho(porId[a.id], econ(t).k)), soma2 = (v) => {
    x.caixa = (x.caixa ?? 0) + v;
  };
  if (x.custoDaObra) soma2(-Math.round(a.custo * x.custoDaObra / 100) * 100);
  if (x.garoto?.vende) soma2(redondo(a.vale * x.garoto.vende));
  return x;
}
function contexto(m, t) {
  const jogos = jogosDaSemana(m, t.id), copa = jogos.find((x) => x.comp === "copa");
  const ultimo = t.historico.at(-1);
  return {
    casa: jogos.some((x) => x.casa),
    fora: jogos.some((x) => !x.casa),
    joga: jogos.length > 0,
    livre: !jogos.some((x) => x.casa),
    quarta: jogos.some((x) => x.dia === "quarta"),
    voltou: !!ultimo && !ultimo.casa && ultimo.s === m.semana - 1,
    semana: m.semana,
    gramado: t.gramado,
    caixa: t.caixa / econ(t).k,
    forma: t.forma,
    conselho: t.conselho,
    pos: posicao(m, t.id),
    tecnicoFixo: t.tecnico.id !== "interino",
    gigante: !!copa?.casa && t.div !== "A" && divDe(m, copa.rival) === "A",
    rival: copa?.rival,
    nivel: t.estrutura,
    obra: t.obras.some(emAndamento),
    garotos: t.base.garotos.length,
    comunicacao: t.comunicacao,
    camisa: !!t.camisa,
    estoque: t.camisa?.estoque ?? 0,
    tecido: t.camisa?.tecido
  };
}
var emAndamento = (o) => o.faltam >= 2 && !o.parada;
function alvoPara(m, t, tipo) {
  if (tipo === "comissao") {
    const v2 = Object.keys(t.comissao).filter((k) => t.comissao[k] && !membro(t.comissao[k].id).sempre);
    return v2.length ? { id: escolher(t, v2) } : null;
  }
  if (tipo === "obra") {
    const v2 = t.obras.filter(emAndamento), o = v2.length ? escolher(t, v2) : null;
    return o && { id: o.id, obra: minuscula(obra(o.id).niveis[o.para].nome), custo: orcamento(o.id, o.para).custo };
  }
  if (tipo === "garoto") {
    const l = [...t.base.garotos].sort((a, b) => b[6] - a[6])[0];
    return l ? { id: l[0], nome: l[1], vale: valorDe({ ...ficha(l), fim: m.temporada + 1 }, m.temporada) } : null;
  }
  if (tipo === "adeus") return t.elenco.filter((j) => !j.emp && avisouQuePara(m, j)).sort((a, b) => b.forca - a.forca)[0] ?? null;
  const v = t.elenco.filter((j) => disponivel(j) && !j.emp);
  if (tipo === "bom") return escolher(t, [...v].sort((a, b) => b.forca - a.forca).slice(0, 8));
  if (tipo === "jovem") {
    const j = v.filter((x) => x.idade <= 24 && x.forca < x.pot);
    return j.length ? escolher(t, j) : null;
  }
  return v.filter((x) => x.energia < 68).sort((a, b) => b.forca - a.forca)[0] ?? null;
}
function sortearImprevisto(m, t, c) {
  t.imprevisto = null;
  if (m.semana === 1 || !chance(t, IMPREVISTO)) return;
  const hoje = agora(m), podem = IMPREVISTOS.filter((x2) => cabe(x2, c) && !(hoje - (t.vistos["i:" + x2.id]?.s ?? -99) < 10)), x = pesado(t, podem, (y2) => y2.peso), alvo = x.alvo ? alvoPara(m, t, x.alvo) : null;
  if (x.alvo && !alvo) return;
  t.vistos["i:" + x.id] = { n: 1, s: hoje };
  t.imprevisto = { id: x.id, alvo: alvo?.id ?? null };
  const y = verImprevisto(t);
  aplicar(t, y.ef, y.titulo, y.alvo);
}
function verImprevisto(t, m = null) {
  const x = t.imprevisto && imprevisto(t.imprevisto.id);
  if (!x) return null;
  const p = { ...palavras(null, t), j: t.elenco.find((j) => j.id === t.imprevisto.alvo)?.nome ?? t.base.garotos.find((l) => l[0] === t.imprevisto.alvo)?.[1] ?? "Um jogador" };
  return { titulo: trocar(x.titulo, p), texto: trocar(x.texto, p), ef: comK(x.ef, tamanho(x, econ(t).k)), alvo: t.imprevisto.alvo, jogo: m && jogoDe(jogosDaSemana(m, t.id), x.onde) };
}
var temCondicao = (a) => !!(a.cond || a.onde);
function prepararMesa(m, t) {
  const hoje = agora(m), c = contexto(m, t);
  const emCasa = t.historico.some((h) => h.s === m.semana - 1 && h.casa), { publico } = t.mods ?? {};
  t.mods = publico && !emCasa && m.semana > 1 ? { publico } : {};
  t.agenda = { usadas: 0, feitas: [], total: agendaDa(m.semana) };
  t.assuntos = [];
  t.extrato = [];
  t.pronto = false;
  sortearImprevisto(m, t, c);
  const serve = (a) => (!a.de || m.temporada >= a.de) && (!a.ate || m.temporada <= a.ate) && cabe(a, c) && (!a.se || a.se(c));
  const guarda = (a, alvo) => a.id === "gigante" ? { rival: c.rival } : a.alvo === "comissao" ? { quem: t.comissao[alvo.id].id, paga: t.comissao[alvo.id].salario } : a.alvo === "garoto" ? { nome: alvo.nome, vale: alvo.vale } : a.alvo === "obra" ? { obra: alvo.obra, custo: alvo.custo } : null;
  const chega = (a, alvo = null) => {
    t.assuntos.push({ id: a.id, alvo: alvo?.id ?? null, escolha: null, resultado: null, ...guarda(a, alvo) });
    t.vistos[a.id] = { n: (t.vistos[a.id]?.n ?? 0) + 1, s: hoje };
  };
  const vencidos = t.agendados.filter((x) => x.s <= hoje && serve(porId[x.id])).slice(0, 2);
  t.agendados = t.agendados.filter((x) => !vencidos.includes(x));
  for (const x of vencidos) if (!t.assuntos.some((y) => y.id === x.id)) chega(porId[x.id]);
  const quantos = m.semana === 1 ? 2 : m.semana === SEMANAS ? 2 : inteiro(t, 3, 4);
  const podem = embaralhar(t, ASSUNTOS.filter((a) => {
    if (a.so || t.assuntos.some((x) => x.id === a.id) || t.agendados.some((x) => x.id === a.id)) return false;
    const v = t.vistos[a.id];
    if (v && (v.n >= (a.max ?? 99) || hoje - v.s < (a.cada ?? 4))) return false;
    return serve(a);
  })).sort((a, b) => (b.id === "gigante") - (a.id === "gigante") || temCondicao(b) - temCondicao(a));
  let comCondicao = 0;
  for (const a of podem) {
    if (t.assuntos.length >= quantos) break;
    if (temCondicao(a) && comCondicao >= 2) continue;
    const alvo = a.alvo ? alvoPara(m, t, a.alvo) : null;
    if (a.alvo && !alvo) continue;
    if (alvo && t.assuntos.some((x) => x.alvo === alvo.id)) continue;
    if (temCondicao(a)) comCondicao++;
    chega(a, alvo);
  }
  t.assuntos = embaralhar(t, t.assuntos);
}
function aplicar(t, ef, titulo, alvoId) {
  if (!ef) return;
  if (ef.caixa) lancar(t, titulo, ef.caixa, "decisao");
  if (ef.torcida) mexerTorcida(t, ef.torcida);
  if (ef.moral) t.moral = limitar(t.moral + ef.moral, 5, 100);
  if (ef.conselho) t.conselho = limitar(t.conselho + ef.conselho, 1, 100);
  if (ef.gramado) t.gramado = limitar(t.gramado + ef.gramado, 5, 100);
  if (ef.energia) for (const j2 of t.elenco) j2.energia = limitar(j2.energia + ef.energia, 20, 100);
  if (ef.publico) t.mods.publico = (t.mods.publico ?? 1) * ef.publico;
  if (ef.forca) t.mods.forca = (t.mods.forca ?? 0) + ef.forca;
  if (ef.semanal) t.semanais.push({ ...ef.semanal });
  if (ef.marca) mexerMarca(t, ef.marca);
  if (ef.obra) {
    const o = t.obras.find((x) => x.id === alvoId);
    if (o) {
      const falta = o.parcela * o.faltam, antes = o.faltam;
      o.faltam = Math.max(1, o.faltam + ef.obra);
      o.semanas += o.faltam - antes;
      o.parcela = Math.ceil(falta / o.faltam / 100) * 100;
    }
  }
  if (ef.camisa) t.mods.camisa = (t.mods.camisa ?? 1) * ef.camisa;
  if (ef.desconto) t.mods.desconto = ef.desconto;
  if (ef.estoque && t.camisa) t.camisa.estoque = Math.round(t.camisa.estoque * (1 + ef.estoque));
  if (ef.vem) t.base.vem += ef.vem;
  if (ef.turma) for (const l of t.base.garotos) l[6] = Math.min(92, Math.max(l[3], l[6] + ef.turma));
  if (ef.garoto) t.base.garotos = t.base.garotos.flatMap((l) => {
    if (l[0] !== alvoId) return [l];
    if (ef.garoto.sai || ef.garoto.vende) return [];
    const x = [...l];
    x[6] = Math.min(92, Math.max(x[3], x[6] + (ef.garoto.pot ?? 0)));
    return [x];
  });
  if (ef.tecnico?.salario) t.tecnico.salario = Math.round(t.tecnico.salario * (1 + ef.tecnico.salario) / 50) * 50;
  if (ef.tecnico?.sai) t.tecnico = { ...INTERINO, desde: -9 };
  if (ef.mando) t.mods.mando = true;
  if (ef.clima) t.mods.clima = ef.clima;
  if (ef.seguro) t.seguro = Math.max(t.seguro ?? 0, ef.seguro);
  if (ef.membro && t.comissao[alvoId]) {
    if (ef.membro.sai) t.comissao[alvoId] = null;
    else t.comissao[alvoId].salario = Math.round(t.comissao[alvoId].salario * (1 + ef.membro.salario) / 50) * 50;
  }
  const j = t.elenco.find((x) => x.id === alvoId);
  if (ef.alvo && j) {
    if (ef.alvo.forca) {
      j.forca = Math.min(92, j.forca + ef.alvo.forca);
      j.pot = Math.max(j.pot, j.forca);
    }
    if (ef.alvo.energia) j.energia = limitar(j.energia + ef.alvo.energia, 20, 100);
    if (ef.alvo.fase) j.fase = ef.alvo.fase;
    if (ef.alvo.salario) j.salario = Math.round(j.salario * (1 + ef.alvo.salario) / 50) * 50;
  }
}
function aplicarAssunto(m, t, ef, titulo, alvo) {
  aplicar(t, ef, titulo, alvo);
  const j = ef?.alvo?.salario && t.elenco.find((x) => x.id === alvo);
  if (j) novoSalario(m, j);
}
var agendar = (m, t, d) => {
  if (d && !t.agendados.some((x) => x.id === d.id)) t.agendados.push({ id: d.id, s: agora(m) + d.em });
};
var agendaTotal = (t) => t.agenda.total ?? AGENDA;
var agendaLivre = (t) => agendaTotal(t) - t.agenda.usadas;
function usarAgenda(t, chave = null) {
  if (chave && t.agenda.feitas.includes(chave)) return true;
  if (agendaLivre(t) < 1) return false;
  t.agenda.usadas++;
  if (chave) t.agenda.feitas.push(chave);
  return true;
}
var temAgenda = (t, chave) => agendaLivre(t) > 0 || !!chave && t.agenda.feitas.includes(chave);
function decidir(m, t, i, o) {
  const a = t.assuntos[i], op = a && porId[a.id].opcoes[o];
  if (!op || a.escolha !== null || !usarAgenda(t)) return false;
  resolver(m, t, a, o);
  return true;
}
function resolver(m, t, a, o) {
  const op = porId[a.id].opcoes[o], titulo = assunto(m, t, a).titulo;
  a.escolha = o;
  aplicarAssunto(m, t, valores(t, a, op.ef), titulo, a.alvo);
  agendar(m, t, op.depois);
  if (op.sorte) {
    let r = sorteio(t);
    const s2 = op.sorte.find((x) => (r -= x.p) <= 0) ?? op.sorte[op.sorte.length - 1];
    const p = palavras(m, t);
    a.efeito = valores(t, a, s2.ef);
    if (s2.ef.tecnico?.sai) {
      a.efeito.caixa = multaDe(t.tecnico);
      const para = levar(m, t);
      if (para) {
        p.Outro = com("O", para);
        noticia(m, `${nome(para)} paga a multa e tira ${t.tecnico.nome} ${com("do", t.id)}.`, [para, t.id]);
      }
    }
    a.resultado = trocar(s2.texto, p);
    aplicarAssunto(m, t, a.efeito, titulo, a.alvo);
    agendar(m, t, s2.depois);
  }
}
function fecharMesa(m, t) {
  const v = [], tem2 = (ef) => ef && Object.keys(ef).length > 0;
  for (const a of t.assuntos) if (a.escolha === null) {
    const d = porId[a.id], o = d.opcoes.findIndex((x) => x.adiar), { titulo, opcoes } = assunto(m, t, a);
    if (o >= 0) {
      resolver(m, t, a, o);
      v.push({ titulo, opcao: opcoes[o].t, resultado: a.resultado, efs: [opcoes[o].ef, a.efeito].filter(tem2) });
      continue;
    }
    const ef = valores(t, a, d.ignorar);
    aplicarAssunto(m, t, ef, titulo, a.alvo);
    agendar(m, t, d.ignorarDepois);
    a.escolha = -1;
    if (tem2(ef)) v.push({ titulo, efs: [ef], ...d.ignorarDepois ? { volta: true } : {} });
  }
  return v;
}
var INICIATIVAS = [
  { id: "divulgar", nome: "Divulgar o jogo", texto: "Mídia local, carro de som e redes.", ef: { caixa: -5e3, publico: 1.22 }, onde: "casa" },
  { id: "aviao", nome: "Viajar de avião", texto: "O time chega descansado.", ef: { caixa: -14e3, energia: 7, moral: 1 }, onde: "fora" },
  { id: "gramado", nome: "Cuidar do gramado", texto: "Manutenção além da rotina.", ef: { caixa: -6e3, gramado: 16 }, onde: "casa" },
  { id: "conversa", nome: "Reunir o elenco", texto: "Conversa de presidente, porta fechada.", ef: { moral: 3 } },
  { id: "bairro", nome: "Ação no bairro", texto: "Presença do clube fora do estádio.", ef: { caixa: -4500, torcida: 0.018 } },
  { id: "conselheiros", nome: "Almoço com o conselho", texto: "Prestação de contas entre a salada e a sobremesa.", ef: { caixa: -1500, conselho: 2 } }
];
function iniciativas(m, t) {
  const jogos = jogosDaSemana(m, t.id), { k } = econ(t);
  return INICIATIVAS.filter((i) => !i.onde || jogoDe(jogos, i.onde)).map((i) => ({ id: i.id, nome: i.nome, texto: i.texto, jogo: jogoDe(jogos, i.onde), ef: comK(i.ef, k), feita: t.agenda.feitas.includes(i.id) }));
}
function tomarIniciativa(m, t, id) {
  const i = iniciativas(m, t).find((x) => x.id === id);
  if (!i || i.feita || !usarAgenda(t, id)) return false;
  aplicar(t, i.ef, i.nome);
  return true;
}
function mudarPreco(t, preco) {
  preco = limitar(Math.round(preco), 5, econ(t).ingresso * 4);
  if (preco === t.preco || !usarAgenda(t, "preco")) return false;
  t.preco = preco;
  return true;
}

// src/motor/marca.js
var marcaNormal = (t) => MARCA[t.div];
var acima = (t) => t.marca - marcaNormal(t);
var pesoNoPatrocinio = (t) => limitar(1 + acima(t) * 0.015, 0.75, 1.5);
var pesoNaCamisa = (t) => limitar(1 + acima(t) * 0.02, 0.6, 1.8);
function mexerMarca(t, v) {
  if (v > 0) v *= limitar(1.2 - acima(t) / 30, 0.1, 1.4);
  t.marca = limitar(Math.round((t.marca + v) * 100) / 100, 0, 100);
}
var alvoDaMarca = (t) => limitar(marcaNormal(t) + VERBAS.comunicacao[t.comunicacao].marca + limitar((t.torcida / TORCIDA_ESPERADA[t.div] - 1) * 6, -4, 8), 0, 100);
function semanaDaMarca(t) {
  lancar(t, "Comunicação", -verba(t, "comunicacao"), "sai");
  t.marca += (alvoDaMarca(t) - t.marca) * 0.06;
}
var marcaDoJogo = (t, res, passou) => mexerMarca(t, (res === "V" ? 0.25 : res === "D" ? -0.15 : 0) + (passou ? 0.6 : 0));
var marcaDoAno = (t, { subiu, caiu, campeao, copa }) => mexerMarca(t, (subiu ? 6 : 0) + (caiu ? -5 : 0) + (campeao ? 5 : 0) + (copa ? 10 : 0));
var porQueNaoMudaVerba = (m, t) => m.semana > 1 && !temAgenda(t, "verbas") ? "Agenda cheia nesta semana." : null;
function mudarVerba(m, t, qual, n) {
  if (!Object.hasOwn(VERBAS, qual) || !VERBAS[qual][n]) return "Verba desconhecida.";
  if (n === (qual === "base" ? t.base.verba : t.comunicacao)) return null;
  const nao2 = porQueNaoMudaVerba(m, t);
  if (nao2) return nao2;
  if (m.semana > 1) usarAgenda(t, "verbas");
  if (qual === "base") t.base.verba = n;
  else t.comunicacao = n;
  return null;
}
function porQueNao(m, t, c, x) {
  if (c.cond && !c.cond(x)) return c.falta;
  const faltam = c.cada - (agora(m) - (t.campanhas[c.id]?.s ?? -99));
  if (faltam > 0) return faltam === 1 ? "De novo só na semana que vem" : `De novo só em ${faltam} semanas`;
  if (-(comK(c.ef, ECON[t.div].k).caixa ?? 0) > livreEmCaixa(m, t)) return "O caixa livre não cobre";
  return temAgenda(t, "campanha:" + c.id) ? null : "Agenda cheia nesta semana";
}
function listaDeCampanhas(m, t) {
  const x = contexto(m, t), k = ECON[t.div].k;
  return CAMPANHAS.map((c) => {
    const u = t.campanhas[c.id];
    return { id: c.id, ef: comK(c.ef, k), incerto: !!c.sorte, feita: u?.s === agora(m), resultado: u?.s === agora(m) ? u.r ?? null : null, efeito: u?.s === agora(m) ? u.ef ?? null : null, nao: porQueNao(m, t, c, x) };
  });
}
function fazerCampanha(m, t, id) {
  const c = CAMPANHAS.find((x) => x.id === id);
  if (!c) return "Campanha desconhecida.";
  const nao2 = porQueNao(m, t, c, contexto(m, t));
  if (nao2) return nao2 + ".";
  const k = ECON[t.div].k, u = t.campanhas[id] = { s: agora(m) };
  usarAgenda(t, "campanha:" + id);
  aplicar(t, comK(c.ef, k), c.nome);
  if (c.sorte) {
    let r = sorteio(t);
    const s2 = c.sorte.find((x) => (r -= x.p) <= 0) ?? c.sorte.at(-1);
    u.r = s2.texto;
    u.ef = comK(s2.ef, k);
    aplicar(t, u.ef, c.nome);
  }
  return null;
}
var RITMO = [3, 2, 1.5];
var ritmo = (k) => RITMO[k] ?? 1;
var soma = (de, ate) => {
  let s2 = 0;
  for (let k = de; k < ate; k++) s2 += ritmo(k);
  return s2;
};
var ANO = soma(0, SEMANAS);
var modelo = (id) => MODELOS.find((x) => x.id === id);
var tecido = (id) => TECIDOS.find((x) => x.id === id);
var custoDaPeca = (div, tec) => Math.round(ECON[div].camisa * tec.custo);
var efeitoDoPreco = (preco, ref) => Math.exp(-(preco - ref) / (ref * 0.9));
var NOVA_REMESSA = 1.2;
var ENCALHE = 0.25;
var PEDIDO_MINIMO = 50;
var PEDIDO_MAXIMO = 6e4;
var FAIXA_DE_PRECO = [0.5, 2.5];
var interessados2 = (t) => t.torcida * VENDA_DE_CAMISA * tem(t, "loja").vende * pesoNaCamisa(t);
var procuraDaCamisa = (t, semana) => interessados2(t) * soma(0, SEMANAS - semana + 1) / ANO;
var porSemana = (t, k) => {
  const c = t.camisa;
  return interessados2(t) * ritmo(k) * tecido(c.tecido).vende * c.gosto * efeitoDoPreco(c.preco, ECON[t.div].camisa) * limitar(embalo(t), 0.75, 1.3) / ANO;
};
function vendaDeCamisas(t) {
  const c = t.camisa;
  if (!c?.estoque) return null;
  const n = Math.max(0.5, porSemana(t, RITMO.length));
  return { valor: Math.min(n, c.estoque) * c.preco, semanas: Math.ceil(c.estoque / n) };
}
function vendaPrevista(m, t, k, sairam = 0) {
  const c = t.camisa;
  if (!c) return [0, 0];
  const n = Math.min(c.estoque - sairam, porSemana(t, m.semana - c.semana + k) * (k ? 1 : t.mods.camisa ?? 1));
  return [n, n * c.preco * (k ? 1 : 1 - (t.mods.desconto ?? 0))];
}
var faltaVender = (m, t) => Math.max(0, Math.round(porSemana(t, m.semana - t.camisa.semana) * (SEMANAS - m.semana + 1)) - t.camisa.estoque);
function porQueNaoLanca(m, t) {
  if (t.camisa) return "A camisa deste ano já está na loja.";
  if (m.semana > SEMANAS - 3) return "O ano acabou para a fábrica. Agora, só na próxima temporada.";
  return m.semana > 1 && !temAgenda(t, "camisa") ? "Agenda cheia nesta semana." : null;
}
function lancarCamisa(m, t, a) {
  const nao2 = porQueNaoLanca(m, t);
  if (nao2) return nao2;
  const mod = modelo(a.modelo), tec = tecido(a.tecido), ref = ECON[t.div].camisa, preco = Math.round(+a.preco), qtd = Math.round(+a.qtd), [de, ate] = FAIXA_DE_PRECO.map((x) => Math.round(ref * x));
  if (!mod || !tec) return "Escolha o modelo e o tecido.";
  if (!(preco >= de && preco <= ate)) return `O preço vai de ${dinheiro(de)} a ${dinheiro(ate)}.`;
  if (!(qtd >= PEDIDO_MINIMO && qtd <= PEDIDO_MAXIMO)) return `A fábrica aceita de ${PEDIDO_MINIMO} a ${PEDIDO_MAXIMO.toLocaleString("pt-BR")} peças.`;
  const custo = custoDaPeca(t.div, tec) * qtd;
  if (custo > livreEmCaixa(m, t)) return "O caixa livre não cobre a encomenda.";
  if (m.semana > 1) usarAgenda(t, "camisa");
  lancar(t, "Camisa do ano: encomenda", -custo, "decisao");
  const gosto = Math.round(entre(t, ...mod.gosto) * 100) / 100;
  t.camisa = { modelo: mod.id, tecido: tec.id, preco, estoque: qtd, feitas: qtd, vendidas: 0, receita: 0, gasto: custo, gosto, semana: m.semana, faltou: 0 };
  mexerMarca(t, tec.marca);
  avisar(m, t.id, gosto >= 0.95, `Camisa nova na loja. ${reacao(gosto)}`);
  return null;
}
var custoDaRemessa = (t) => Math.round(custoDaPeca(t.div, tecido(t.camisa.tecido)) * NOVA_REMESSA);
function porQueNaoRepoe(m, t) {
  return !t.camisa ? "Lance a camisa do ano primeiro." : m.semana >= SEMANAS ? "O campeonato acabou." : !temAgenda(t, "camisa") ? "Agenda cheia nesta semana." : null;
}
function novaRemessa(m, t, qtd) {
  const nao2 = porQueNaoRepoe(m, t);
  if (nao2) return nao2;
  if (!(qtd >= PEDIDO_MINIMO && qtd <= PEDIDO_MAXIMO)) return `A fábrica aceita de ${PEDIDO_MINIMO} a ${PEDIDO_MAXIMO.toLocaleString("pt-BR")} peças.`;
  const custo = custoDaRemessa(t) * qtd;
  if (custo > livreEmCaixa(m, t)) return "O caixa livre não cobre a encomenda.";
  usarAgenda(t, "camisa");
  lancar(t, "Camisa do ano: nova remessa", -custo, "decisao");
  const c = t.camisa;
  c.estoque += qtd;
  c.feitas += qtd;
  c.gasto += custo;
  c.faltou = 0;
  return null;
}
function semanaDasCamisas(m, t) {
  const c = t.camisa;
  if (!c) return;
  const quer2 = Math.round(porSemana(t, m.semana - c.semana) * (t.mods.camisa ?? 1) * entre(m, 0.9, 1.1)), n = Math.min(c.estoque, quer2), v = Math.round(n * c.preco * (1 - (t.mods.desconto ?? 0)));
  lancar(t, "Camisas", v, "entra");
  c.vendidas += n;
  c.estoque -= n;
  c.receita += v;
  mexerMarca(t, n / t.torcida * 20);
  t.rel.camisas = n;
  if (quer2 > n) {
    if (!c.faltou) avisar(m, t.id, false, `A camisa esgotou: ${quer2 - n} ${quer2 - n === 1 ? "pessoa saiu" : "pessoas saíram"} da loja sem a sua nesta semana.`);
    c.faltou += quer2 - n;
  }
}
function fecharCamisa(t) {
  const c = t.camisa;
  if (!c) return null;
  const volta2 = Math.round(c.estoque * custoDaPeca(t.div, tecido(c.tecido)) * ENCALHE);
  lancar(t, "Camisas encalhadas", volta2, "entra");
  t.camisa = null;
  return { modelo: c.modelo, vendidas: c.vendidas, sobraram: c.estoque, faltou: c.faltou, lucro: c.receita + volta2 - c.gasto };
}

// src/motor/financas.js
function lancar(t, nome2, valor, tipo) {
  valor = Math.round(valor);
  if (!valor) return;
  t.caixa += valor;
  const igual = t.extrato.find((x) => x.nome === nome2);
  if (igual) igual.valor += valor;
  else t.extrato.push({ nome: nome2, valor, tipo });
}
var econ = (t) => ECON[t.div];
var FORMA = { V: 0.13, E: 0, D: -0.09 };
var embalo = (t) => limitar([...t.forma ?? ""].reduce((s2, r) => s2 + FORMA[r], 1), 0.6, 1.5);
function publicoEsperado(t, atracao = 1, publico = 1) {
  const ref = econ(t).ingresso;
  return t.torcida * IDA * Math.exp(-(t.preco - ref) / (ref * 1.3)) * embalo(t) * atracao * publico;
}
var atracaoDoJogo = (t, div, visitante, comp) => 0.9 + limitar((visitante - NIVEL[div]) * 0.045, -0.1, 1.5) + (comp === "mata" ? 0.6 : 0) + (t && comp !== "liga" ? tem(t, "luz").noite : 0);
function mexerTorcida(t, fracao) {
  if (fracao > 0) fracao *= limitar(1.6 - t.torcida / (2 * TORCIDA_ESPERADA[t.div]), 0.08, 1.3) * espacoParaCrescer(t);
  t.torcida = Math.max(500, Math.round(t.torcida * (1 + fracao)));
}
var folha = (t) => t.elenco.reduce((s2, j) => s2 + j.salario, 0);
var custoDaComissao = (t) => Object.values(t.comissao ?? {}).reduce((s2, x) => s2 + (x?.salario ?? 0), 0);
var verba = (t, qual) => (qual === "base" ? VERBAS.base[t.base.verba] : VERBAS.comunicacao[t.comunicacao]).custo;
function rotina(t) {
  const c = econ(t), gente = Math.min(lugares(t), publicoEsperado(t)), camisas = vendaDeCamisas(t), extras = [["Arquibancada alugada", -assentos(t).aluguel], ["Centro de treinamento", -custoDoCT(t)], ["Garotos da base", -verba(t, "base")], ["Comunicação", -verba(t, "comunicacao")]];
  const linhas = [
    ["Cota de TV", cotaDeTV(t) / RODADAS],
    [t.patrocinio?.nome ?? "Patrocínio", t.patrocinio?.semana ?? 0],
    ["Bilheteria e lanches (média)", gente * (t.preco + consumo(t)) * 0.5],
    ["Salários dos jogadores", -folha(t)],
    ["Salário do técnico", -t.tecnico.salario],
    ["Comissão técnica", -custoDaComissao(t)],
    ["Estádio e escritório", -custoDoEstadio(t) - c.escritorio],
    ["Viagens (média)", -c.viagem / 2],
    ...extras.filter((x) => x[1])
  ];
  const temporarias = [...t.semanais.map((s2) => [s2.nome, s2.valor, s2.semanas]), ...t.emprestimos.map((x) => [x.nome, -x.parcela, x.restam]), ...t.obras.map((o) => [nomeDaObra(o), -o.parcela, o.faltam]), ...camisas ? [["Venda de camisas", camisas.valor, camisas.semanas]] : []];
  const base = linhas.reduce((s2, x) => s2 + x[1], 0);
  return { linhas, temporarias, base, saldo: base + temporarias.reduce((s2, x) => s2 + x[1], 0), publico: gente, bilheteria: linhas[2][1], entra: linhas.reduce((s2, x) => s2 + Math.max(0, x[1]), 0), sai: linhas.reduce((s2, x) => s2 + Math.min(0, x[1]), 0) };
}
function indicadores(t, semanas2) {
  const r = rotina(t);
  let caixa = t.caixa, dura = null;
  for (let k = 0; k < semanas2; k++) {
    caixa += r.base + r.temporarias.filter((x) => x[2] > k).reduce((s2, x) => s2 + x[1], 0);
    if (caixa < 0 && dura === null) dura = k;
  }
  const receita = r.entra + r.temporarias.filter((x) => x[1] > 0).reduce((s2, x) => s2 + x[1], 0);
  return {
    folha: (folha(t) + t.tecnico.salario + custoDaComissao(t)) / receita,
    dura,
    projecao: caixa,
    empate: Math.max(0, Math.ceil((r.bilheteria - r.saldo) / ((t.preco + consumo(t)) * 0.5))),
    // público por jogo em casa que zera a conta
    compromissos: -r.temporarias.filter((x) => x[1] < 0).reduce((s2, x) => s2 + x[1] * x[2], 0)
  };
}

// src/motor/previsao.js
var TEMPO = { meio: 0.97, pior: CLIMAS.chuva.publico, melhor: 1 };
var ACASO = { meio: 1, pior: 0.93, melhor: 1.07 };
var CASOS = ["meio", "pior", "melhor"];
var forcaDe = (m, id) => (m.times[id] ? setores(escalar(m.times[id].tecnico, m.times[id].elenco)) : equipe(m, id).setores).geral;
var jogosDe = (m, t, k) => jogosDaSemana({ ...m, semana: m.semana + k }, t.id).filter((j) => j.comp !== "copa" || faseDaCopa(m.semana + k) === m.copa.fase);
function contaDoJogo(m, t, j, { chama, clima }, poe) {
  const c = econ(t), vendido = j.comp === "copa" && !!t.mods.mando && jogoNaCopa(m, t.id)?.casa === t.id, cada = (f) => Object.fromEntries(CASOS.map((x) => [x, f(x)]));
  const tempo = (x) => clima ? CLIMAS[clima].publico : TEMPO[x];
  if (j.casa) {
    const atrai = atracaoDoJogo(t, t.div, forcaDe(m, j.rival), j.comp), gente = cada((x) => Math.min(lugares(t), publicoEsperado(t, atrai, chama * tempo(x)) * ACASO[x])), fica = j.comp === "copa" ? 1 - RENDA_DO_VISITANTE : 1;
    poe(j.comp === "copa" ? "Bilheteria, a sua parte" : "Bilheteria", cada((x) => gente[x] * t.preco * fica));
    poe("Bares e lanchonete", cada((x) => gente[x] * consumo(t)));
  } else {
    poe("Viagem", cada(() => -c.viagem));
    if (j.comp === "copa" && !vendido) {
      const d = divDe(m, j.rival), atrai = atracaoDoJogo(null, d, forcaDe(m, t.id), "copa");
      poe("Bilheteria: parte de visitante", cada((x) => Math.min(lugaresDaMaquina(d, arquibancadaDe(m, j.rival)), TORCIDA_ESPERADA[d] * IDA * atrai * TEMPO[x] * ACASO[x]) * ECON[d].ingresso * RENDA_DO_VISITANTE * { meio: 1, pior: 0.7, melhor: 1.4 }[x]));
    }
  }
  if (j.comp === "copa") poe("Cota da Copa do Brasil", cada(() => COPA_PREMIO[m.copa.fase]));
}
function preverCaixa(m, t) {
  const semanas2 = [], contrato = t.patrocinio ?? t.ofertas[0], caixa = { meio: t.caixa, pior: t.caixa, melhor: t.caixa }, obras = t.obras.map((o) => ({ ...o }));
  let camisas = 0, chama = t.mods.publico ?? 1, linhas = null;
  for (let k = 0; m.semana + k <= SEMANAS; k++) {
    const s2 = m.semana + k, jogos = jogosDe(m, t, k), v = [], poe = (nome2, x) => {
      const y = typeof x === "number" ? { meio: x, pior: x, melhor: x } : x;
      if (!Math.round(y.meio) && !Math.round(y.melhor)) return;
      const l = v.find((z) => z.nome === nome2);
      if (l) for (const c of CASOS) l[c] += y[c];
      else v.push({ nome: nome2, ...y });
    };
    let clima = k ? null : t.mods.clima ?? null;
    for (const j of jogos) {
      contaDoJogo(m, t, j, { chama, clima }, poe);
      if (j.casa) clima = null;
    }
    if (jogos.some((j) => j.casa)) chama = 1;
    if (contrato?.vitoria && jogos.length) poe("Bônus se vencer", { meio: 0, pior: 0, melhor: contrato.vitoria * jogos.length });
    if (s2 < SEMANAS) poe("Cota de TV", cotaDeTV(t) / RODADAS);
    if (contrato) poe(contrato.nome, contrato.semana);
    const [n, vale] = vendaPrevista(m, t, k, camisas);
    camisas += n;
    poe("Camisas", { meio: vale, pior: vale * 0.85, melhor: vale * 1.15 });
    for (const x of t.semanais) if (x.semanas > k) poe(x.nome, x.valor);
    for (const x of t.emprestimos) if (x.restam > k) poe(`Parcela: ${x.nome}`, -x.parcela);
    poe("Salários dos jogadores", -folha(t));
    poe("Salário do técnico", -t.tecnico.salario);
    poe("Comissão técnica", -custoDaComissao(t));
    if (t.seguro > k) poe("Seguro paga salários", t.elenco.reduce((x, j) => x + (j.lesao > k ? j.salario : 0), 0));
    poe("Manutenção do estádio", -custoDoEstadio(t));
    poe("Arquibancada alugada", -assentos(t).aluguel);
    poe("Centro de treinamento", -custoDoCT(t));
    poe("Escritório", -econ(t).escritorio);
    poe("Garotos da base", -verba(t, "base"));
    poe("Comunicação", -verba(t, "comunicacao"));
    const soma2 = (c) => v.reduce((x, l) => x + l[c], 0), antes = { ...caixa };
    for (const c of CASOS) caixa[c] += soma2(c);
    const parou = [];
    const andar2 = (o) => {
      if (o.faltam < 1) return;
      if (caixa.meio < o.parcela) {
        if (!parou.includes(nomeDaObra(o))) parou.push(nomeDaObra(o));
        return;
      }
      o.faltam--;
      poe(nomeDaObra(o), -o.parcela);
      for (const c of CASOS) caixa[c] -= o.parcela;
    };
    for (const o of obras) andar2(o);
    if (caixa.meio < 0) poe("Juros do banco", caixa.meio * 0.03);
    for (const c of CASOS) if (caixa[c] < 0) caixa[c] *= 1.03;
    if (s2 === SEMANAS) for (const o of obras) for (let i = 0; i < FERIAS_DA_OBRA; i++) andar2(o);
    if (!k) linhas = v.map((l) => ({ nome: l.nome, valor: Math.round(l.meio), ...l.pior !== l.melhor ? { de: Math.round(l.pior), ate: Math.round(l.melhor) } : {} }));
    semanas2.push({ s: s2, jogos: jogos.map(({ comp, dia, casa, rival }) => ({ comp, dia, casa, rival })), saldo: Math.round(caixa.meio - antes.meio), caixa: Math.round(caixa.meio), pior: Math.round(caixa.pior), melhor: Math.round(caixa.melhor), ...parou.length ? { parou } : {} });
  }
  const preso = reservado(m, t), entra = linhas.reduce((s2, l) => s2 + Math.max(0, l.valor), 0), sai = linhas.reduce((s2, l) => s2 + Math.min(0, l.valor), 0), furo = semanas2.find((x) => x.caixa < 0)?.s ?? null;
  return { linhas, entra, sai, preso, furo, semanas: semanas2, ...veredito(m, t, semanas2, preso, furo) };
}
var mil = (v) => {
  const a = Math.abs(v);
  return `R$ ${a >= 999500 ? (a / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + " mi" : a >= 1e4 ? Math.round(a / 1e3) + " mil" : Math.round(a).toLocaleString("pt-BR")}`;
};
var PERTO = 4;
function veredito(m, t, [x, ...depois], preso, furo) {
  const limite = econ(t).falencia, diz = (cor, frase) => ({ cor, frase });
  if (x.caixa < limite) return diz("vermelho", `Se nada mudar, a dívida passa do limite de ${mil(limite)} nesta semana e o clube quebra.`);
  if (x.pior < limite) return diz("vermelho", `Se o público for fraco, a dívida passa do limite de ${mil(limite)} nesta semana e o clube quebra.`);
  if (t.caixa < 0) return diz("vermelho", x.caixa >= 0 ? "O clube está no vermelho, mas deve sair dele nesta semana." : `O clube está no vermelho e paga 3% de juros por semana. Com mais de ${mil(limite)} de dívida, quebra.`);
  if (x.caixa < 0) return diz("vermelho", "O dinheiro não paga esta semana: o caixa vai ficar negativo, com juros de 3% por semana.");
  if (preso && x.caixa < preso) return diz("vermelho", `Se você levar tudo o que ofereceu (${mil(preso)}), o caixa fica negativo nesta semana.`);
  if (x.pior < 0) return diz("vermelho", "Se o público for fraco, o caixa fica negativo nesta semana.");
  if (x.parou) return diz("amarelo", "O dinheiro não dá para a parcela da obra: ela vai parar nesta semana.");
  if (furo) return diz(furo - m.semana <= PERTO ? "vermelho" : "amarelo", `Se nada mudar, o caixa fica negativo ${furo === m.semana + 1 ? "na semana que vem" : `na semana ${furo}`}.`);
  if (x.saldo >= 0) return diz("verde", "Esta semana se paga.");
  const casa = depois.slice(0, 3).find((y) => y.saldo > 0);
  if (casa && depois.slice(0, 3).reduce((s2, y) => s2 + y.saldo, x.saldo) >= 0) return diz("amarelo", `Sai mais do que entra. O dinheiro volta na semana ${casa.s}.`);
  return diz("amarelo", depois.length ? "Sai mais do que entra, e as próximas semanas não cobrem a diferença." : "Sai mais do que entra nesta semana.");
}

// src/motor/plateia.js
function guardarPublico(t, ano, jogo) {
  let a = t.plateia.at(-1);
  if (a?.[0] !== ano) t.plateia.push(a = [ano, t.div, []]);
  a[2].push(jogo);
}
function publicoDeAntes(m, t) {
  t.plateia = [];
  for (const h of t.historico) if (h.casa) guardarPublico(t, m.temporada, [h.s, h.comp, h.rival, h.publico, null, null, null, null, h.gf, h.gs, null]);
}

// src/motor/gestao.js
var pedida = (x, div) => x.daA && div !== "A" ? Math.round(x.salario * 0.42 / 100) * 100 : x.salario;
var taxaPara = (m, id) => {
  const c = ondeTreina(m, id);
  return c && m.clubes[c] ? multaDe(tecnico(id)) : 0;
};
var multaDoTecnico = (t) => multaDe(t.tecnico);
var semAgenda = (m, t) => m.semana === 1 && t.tecnico.id === "interino";
function porQueNaoContrata(m, t, id) {
  const x = tecnico(id), c = ondeTreina(m, id);
  if (!x || id === "interino") return "Técnico não encontrado.";
  if (t.tecnico.id === id) return "Já trabalha para você.";
  if (c && (m.times[c] || t.div !== "A")) return `Trabalha ${com("no", c)}.`;
  if (DIVS.indexOf(t.div) > DIVS.indexOf(x.ate)) return `Só aceita trabalhar na Série ${x.ate} ou acima.`;
  if (m.longe?.[id] === m.temporada) return "Foi para outro clube. Volta ao mercado no ano que vem.";
  if (x.antigo || (x.daA ? !noMercado(m, id) : t.div === "A")) return "Não está no mercado agora.";
  const taxa = taxaPara(m, id);
  if (multaDoTecnico(t) + taxa + pedida(x, t.div) > livreEmCaixa(m, t)) return taxa ? "O caixa livre não cobre as multas." : "O caixa livre não cobre a multa do atual.";
  if (!semAgenda(m, t) && !temAgenda(t, "tecnico")) return "Agenda cheia nesta semana.";
  return null;
}
function contratarTecnico(m, t, id) {
  const nao2 = porQueNaoContrata(m, t, id);
  if (nao2) return nao2;
  const x = tecnico(id), saiu = t.tecnico, multa = multaDoTecnico(t), de = ondeTreina(m, id), taxa = taxaPara(m, id);
  if (!semAgenda(m, t)) usarAgenda(t, "tecnico");
  if (multa) lancar(t, `Multa: ${saiu.nome}`, -multa, "decisao");
  if (taxa) lancar(t, `Multa paga ${com("ao", de)}`, -taxa, "decisao");
  t.tecnico = { ...x, salario: pedida(x, t.div), desde: agora(m) };
  t.moral = limitar(t.moral + (saiu.id === "interino" ? 3 : 1), 5, 100);
  if (de) {
    const [, novo] = trocarTecnico(m, de);
    noticia(m, `${nome(t.id)} paga a multa e tira ${x.nome} ${com("do", de)}, que contrata ${novo.nome}.`, [t.id, de]);
    return null;
  }
  noticia(m, saiu.id === "interino" ? `${nome(t.id)} contrata ${x.f ? "a técnica" : "o técnico"} ${x.nome}.` : `${nome(t.id)} demite ${tecnico(saiu.id)?.f ? "a técnica" : "o técnico"} ${saiu.nome} e contrata ${x.nome}.`, [t.id]);
  return null;
}
function listaDeTecnicos(m, t) {
  const v = t.div === "A" ? [] : TECNICOS.filter((x) => !x.antigo), daA = t.div === "A" || t.div === "B" ? mercadoDe(m.temporada).map(tecnico) : [];
  return [...v, ...daA].map((x) => ({ ...x, salario: pedida(x, t.div), onde: ondeTreina(m, x.id), taxa: t.div === "A" ? taxaPara(m, x.id) : 0, nao: porQueNaoContrata(m, t, x.id) })).filter((x) => !x.daA || (t.div === "A" ? x.onde || noMercado(m, x.id) : !x.onde && x.ate === "B" && noMercado(m, x.id)));
}
var LINHAS = [
  { id: "giro", nome: "Capital de giro", texto: "Pequeno e barato, para atravessar um mês ruim.", valor: 8e4, semanas: 12, custo: 0.1 },
  { id: "longo", nome: "Financiamento longo", texto: "Dinheiro para reforçar o time. As parcelas entram na próxima temporada, suba ou não. O conselho precisa concordar.", valor: 24e4, semanas: 30, custo: 0.28 },
  { id: "emergencia", nome: "Empréstimo de emergência", texto: "Sai na hora, para quem não tem outra saída. É assim que eles cobram também.", valor: 12e4, semanas: 12, custo: 0.45 }
];
var mil2 = (v) => Math.round(v / 1e3) * 1e3;
function linhasDoBanco(m, t) {
  const k = ECON[t.div].k;
  return LINHAS.map((l) => {
    const valor = mil2(l.valor * k), parcela = Math.round(valor * (1 + l.custo) / l.semanas / 10) * 10;
    const nao2 = t.emprestimos.some((x) => x.id === l.id) ? "Você já tem este empréstimo." : l.id === "longo" && t.conselho < 45 ? "O conselho não autoriza: a confiança está baixa." : l.id === "emergencia" && t.caixa > 6e4 * k ? `Só com menos de ${dinheiro(6e4 * k)} em caixa.` : t.div !== "D" && l.id !== "emergencia" && t.caixa < ECON[t.div].falencia / 2 ? "O banco não empresta para quem já deve tanto." : !temAgenda(t, "banco") ? "Agenda cheia nesta semana." : null;
    return { ...l, valor, parcela, total: parcela * l.semanas, nao: nao2 };
  });
}
function pegarEmprestimo(m, t, id) {
  const l = linhasDoBanco(m, t).find((x) => x.id === id);
  if (!l) return "Linha de crédito desconhecida.";
  if (l.nao) return l.nao;
  usarAgenda(t, "banco");
  lancar(t, l.nome, l.valor, "banco");
  t.emprestimos.push({ id: l.id, nome: l.nome, parcela: l.parcela, restam: l.semanas });
  return null;
}
var DESCONTO = { giro: 0.05, longo: 0.12, emergencia: 0.15 };
var paraAdiantar = (x, n) => Math.round(x.parcela * n * (1 - DESCONTO[x.id]) / 10) * 10;
var paraQuitar = (x) => paraAdiantar(x, x.restam);
function quitar(m, t, id, n) {
  const x = t.emprestimos.find((y) => y.id === id);
  if (!x) return "Este empréstimo já acabou.";
  n ??= x.restam;
  if (!Number.isInteger(n) || n < 1 || n > x.restam) return "Quantidade de parcelas inválida.";
  if (paraAdiantar(x, n) > livreEmCaixa(m, t)) return "O caixa livre não cobre esse pagamento.";
  lancar(t, `${n === x.restam ? "Quitação" : "Parcelas adiantadas"}: ${x.nome}`, -paraAdiantar(x, n), "banco");
  x.restam -= n;
  t.emprestimos = t.emprestimos.filter((y) => y.restam > 0);
  return null;
}
var ALONGAR = { vezes: 2.5, custo: 0.1, maximo: 30 };
function alongado(x) {
  if (x.id === "longo" || x.longa || x.restam < 2) return null;
  const restam = Math.min(ALONGAR.maximo, Math.ceil(x.restam * ALONGAR.vezes));
  return { restam, parcela: Math.ceil(x.parcela * x.restam * (1 + ALONGAR.custo) / restam / 10) * 10 };
}
function alongar(m, t, id) {
  const x = t.emprestimos.find((y) => y.id === id);
  if (!x) return "Este empréstimo já acabou.";
  if (x.longa) return "A parcela deste empréstimo já foi diminuída.";
  const novo = alongado(x);
  if (!novo) return "A parcela deste empréstimo não pode mudar.";
  Object.assign(x, novo, { longa: true });
  return null;
}
var BASE = { fixo: { semana: 22e3, vitoria: 0, acesso: 0 }, vitoria: { semana: 14e3, vitoria: 2e4, acesso: 0 }, acesso: { semana: 15e3, vitoria: 4e3, acesso: 35e4 } };
function propostasDePatrocinio(m, t) {
  const f = ECON[t.div].patrocinio * limitar(0.7 + 0.3 * t.torcida / TORCIDA_ESPERADA[t.div], 0.75, 1.5) * pesoNoPatrocinio(t), arr = (v) => Math.round(v / 100) * 100;
  return ["fixo", "vitoria", "acesso"].map((tipo) => {
    const p = embaralhar(t, PATROCINIOS.filter((x) => x.tipo === tipo))[0], b = BASE[tipo], g = f * entre(t, 0.94, 1.08);
    return { id: p.id, nome: p.nome, tipo, frase: p.frase, semana: arr(b.semana * g), vitoria: arr(b.vitoria * g), acesso: arr(b.acesso * g) };
  });
}
function escolherPatrocinio(t, id) {
  const p = t.ofertas.find((x) => x.id === id);
  if (!p) return "Esta proposta não está na mesa.";
  if (t.patrocinio) return "O contrato desta temporada já está assinado.";
  t.patrocinio = p;
  return null;
}
var METAS = {
  D: [{ nome: "Campanha segura", texto: "Terminar entre os 12 primeiros do grupo.", ate: 12, verba: 0 }, { nome: "Chegar ao mata-mata", texto: "Terminar entre os 4 primeiros do grupo.", ate: 4, verba: 6e4 }, { nome: "Subir para a Série C", texto: "Só o acesso serve.", ate: 4, sobe: true, verba: 11e4 }],
  C: [{ nome: "Não cair", texto: "Terminar entre os 16 primeiros.", ate: 16, verba: 0 }, { nome: "Metade de cima", texto: "Terminar entre os 10 primeiros.", ate: 10, verba: 9e4 }, { nome: "Subir para a Série B", texto: "Só o acesso serve.", ate: 6, sobe: true, verba: 22e4 }],
  B: [{ nome: "Não cair", texto: "Terminar entre os 16 primeiros.", ate: 16, verba: 0 }, { nome: "Metade de cima", texto: "Terminar entre os 9 primeiros.", ate: 9, verba: 24e4 }, { nome: "Subir para a Série A", texto: "Só o acesso serve.", ate: 6, sobe: true, verba: 6e5 }],
  A: [{ nome: "Não cair", texto: "Terminar entre os 16 primeiros.", ate: 16, verba: 0 }, { nome: "Metade de cima", texto: "Terminar entre os 9 primeiros.", ate: 9, verba: 8e5 }, { nome: "Brigar pelo título", texto: "Terminar entre os 3 primeiros.", ate: 3, verba: 2e6 }]
};
function escolherMeta(t, n) {
  const x = METAS[t.div][n];
  if (!x) return "Meta desconhecida.";
  if (t.meta !== null) return "A meta desta temporada já foi combinada.";
  t.meta = n;
  if (x.verba) lancar(t, "Verba do conselho", x.verba, "decisao");
  return null;
}
function semanaNoConselho(m, t, resultados, pos) {
  const antes = t.conselho, x = METAS[t.div][t.meta ?? 0];
  let d = (50 - t.conselho) * 0.02;
  for (const r of resultados) d += r.comp === "copa" ? r.passou ? 2.5 : 0 : r.res === "V" ? 1.7 : r.res === "D" ? -1.7 : 0;
  if (m.semana >= 6) d += pos <= x.ate ? 0.8 : -Math.min(2, 0.4 + (pos - x.ate) * 0.16);
  if (t.caixa < 0) d -= 2.5;
  t.conselho = Math.round(limitar(t.conselho + d, 0, 100) * 10) / 10;
  return { antes, depois: t.conselho };
}
function avaliarMeta(t, pos, subiu, primeira) {
  const n = t.meta ?? 0, x = METAS[t.div][n], ok = x.sobe ? subiu : pos <= x.ate || subiu;
  const d = ok ? [12, 18, 30][n] + (subiu && !x.sobe ? 12 : 0) : -[22, 26, 34][n] * (primeira ? 0.6 : 1);
  t.conselho = Math.round(limitar(t.conselho + d, 0, 100));
  return { nome: x.nome, ok, d: Math.round(d), conselho: t.conselho };
}

// src/motor/olheiro.js
var FOCOS = ["time", "promessa", "barato"];
var novoRelatorio = () => ({ foco: "time", setor: null, compras: [], vendas: [], antes: [] });
var olheiroDe = (t) => membro(t.comissao.olheiro?.id);
var errar = (o, v, chave) => Math.max(500, Math.round(v * (1 + opiniao(`${o.id}|${chave}`) * o.ef.erro) / 100) * 100);
var alcanca = (t, o, div) => o.ef.raio >= 2 || Math.abs(DIVS.indexOf(div) - DIVS.indexOf(t.div)) <= o.ef.raio;
function palpite(m, t, clube, j, tipo) {
  const o = olheiroDe(t), c = clube && m.clubes[clube];
  if (!o || !c || !alcanca(t, o, c.div)) return null;
  return errar(o, quantoQuerem(m, t, clube, j, tipo), `${j.id}|${m.temporada}|${tipo}`);
}
function palpiteNoLeilao(m, t, l, j) {
  const o = olheiroDe(t);
  return o ? errar(o, valorDe(j, m.temporada) * (1 + faro(m.times[l.de], "venda")), `${j.id}|${m.temporada}|leilao`) : null;
}
var vendaDe = (m, t, o, j) => errar(o, valorDe(j, m.temporada) * (1 + (o.ef.venda ?? 0)), `${j.id}|${m.temporada}|venda`);
function chances(m, t, j) {
  const o = olheiroDe(t);
  if (!o || porQueNaoVende(m, t, j)) return null;
  const querem = interessados(m, j, t.id).length, base = vendaDe(m, t, o, j), v = { querem };
  for (const [k, parte] of Object.entries(PRECO_DE_SAIDA)) v[k] = querem ? 1 - chanceDeLevar(redondo(valorDe(j, m.temporada) * parte), base) : 0;
  return v;
}
function opinar(m, t, p, j) {
  const o = olheiroDe(t);
  if (!o || p.para !== t.id || p.estado !== "aberta") return null;
  const justo = p.tipo === "compra" ? valorDe(j, m.temporada) : taxaDeAluguel(j, m.temporada), k = p.valor / justo, sobe = m.clubes[p.de] ? Math.floor(ateQuanto(p) * (1 + (opiniao(`${o.id}|sobe|${p.id}`) - 1) * o.ef.erro) / 100) * 100 : 0;
  return { nota: k >= 0.98 ? "boa" : k >= 0.82 ? "justa" : "baixa", pede: sobe >= p.valor * 1.03 ? sobe : null };
}
var PESA = { GOL: 1.2, DEF: 0.9, MEI: 0.95, ATA: 1.25 };
var CURTO = { GOL: 2, DEF: 6, MEI: 6, ATA: 4 };
function olharParaCasa(t) {
  const hoje = escalar(t.tecnico, t.elenco), ideal = escalar(t.tecnico, t.elenco.map((j) => ({ ...j, energia: 100, lesao: 0, suspenso: 0, fase: 0 }))).time.map((x) => x.j), pior = {}, tem2 = { GOL: 0, DEF: 0, MEI: 0, ATA: 0 };
  for (const j of ideal) pior[SETOR[j.pos]] = Math.min(pior[SETOR[j.pos]] ?? 99, j.forca);
  for (const j of t.elenco) if (!(j.lesao > 1)) tem2[SETOR[j.pos]]++;
  return { titulares: new Set([...ideal, ...hoje.time.map((x) => x.j)].map((j) => j.id)), pior, tem: tem2, pede: setorFraco(hoje) };
}
var interessa = (m, t, casa, foco, { forca: forca2, pot, idade, pos }) => {
  if (foco === "promessa") return idade <= 22.5 && pot >= Math.max(NIVEL[t.div], forca2) + 5 && forca2 >= NIVEL[t.div] - 14;
  const s2 = SETOR[pos], ganho = forca2 - (casa.pior[s2] ?? 0);
  return ganho >= 1 || casa.tem[s2] < CURTO[s2] && ganho >= -4;
};
function candidatos(m, t, o, casa, foco, setor) {
  const v = [], lotes = new Set(m.mercado.lotes.map((l) => l.jog)), preso = emprestados(m), aluga = foco !== "promessa" && m.semana < SEMANAS && t.elenco.filter((j) => j.emp).length < EMPRESTADOS_MAX;
  const serve = (j) => (!setor || SETOR[j.pos] === setor) && interessa(m, t, casa, foco, j) && !(j.lesao > 3) && quer(j, t.div) && !avisouQuePara(m, j), poe = (j, de, via, preco) => v.push({ j, de, via, preco, salario: j.salario ?? pedidaSalarial(j) });
  for (const l of m.mercado.lotes) {
    const j = l.de === t.id || l.ofertas[t.id] ? null : jogadorDoLote(m, l);
    if (j && serve(j)) poe(j, l.de, "leilao", Math.max(l.min, palpiteNoLeilao(m, t, l, j)));
  }
  for (const l of m.livres) {
    const j = ficha(l);
    if (serve(j)) poe(j, null, "livre", luvasDe(j, m.temporada));
  }
  for (const [id, c] of Object.entries(m.clubes)) if (alcanca(t, o, c.div)) for (const l of c.el) {
    const j = ficha(l);
    if (!serve(j) || lotes.has(j.id) || preso.has(j.id) || !podeSair(c.el, j)) continue;
    poe(j, id, "compra", palpite(m, t, id, j, "compra"));
    if (aluga && podeAlugar(m, id, j)) poe(j, id, "aluguel", palpite(m, t, id, j, "aluguel"));
  }
  for (const x of Object.values(m.times)) if (x !== t && alcanca(t, o, x.div)) {
    for (const j of x.elenco) if (serve(j) && !lotes.has(j.id) && !porQueNaoVende(m, x, j)) {
      poe(j, x.id, "compra", redondo(valorDe(j, m.temporada) * 1.15));
      if (aluga && j.vitrine) poe(j, x.id, "aluguel", taxaDeAluguel(j, m.temporada));
    }
  }
  return v;
}
var LEMBRA = 3;
var visto = (t, j) => {
  const k = t.olheiro.antes.findIndex((v) => v.includes(j.id));
  return k < 0 ? 0 : LEMBRA - k;
};
function avaliar(m, t, casa, foco, livre, { j, via, preco, salario, de }) {
  const s2 = SETOR[j.pos], anos = j.idade - (s2 === "GOL" ? 4 : 0), custo = (preco + salario * (SEMANAS - m.semana + 1) * 0.5) / Math.max(livre, -ECON[t.div].falencia * 0.25);
  const contra = (via === "aluguel" ? m.semana > 14 ? 5 : 1.2 : 0) + (de && m.times[de] ? 2 : 0) + (j.lesao ?? 0) + Math.max(0, anos - 30) * 0.5 + Math.max(0, anos - 33) + visto(t, j);
  if (foco === "promessa") return (j.pot - NIVEL[t.div]) * 0.5 + (j.forca - NIVEL[t.div]) * 0.25 - (j.idade - 17) * 0.3 - custo * 12 - contra;
  const nota2 = Math.min(j.forca - (casa.pior[s2] ?? j.forca - 10), 12) * PESA[s2] + (casa.tem[s2] < CURTO[s2] ? 3 : 0) + (j.idade <= 23 ? Math.min(10, j.pot - j.forca) * 0.15 : 0) - contra;
  return foco === "barato" ? nota2 * 0.8 - custo * 30 : nota2 + (s2 === casa.pede ? 2.5 : 0) - custo * 10;
}
function escolher3(v, quantos, setor, tem2 = []) {
  const fica = [...tem2], meio = Math.ceil(quantos / 2), n = (f) => fica.filter(f).length;
  const varia = (x) => (setor || n((y) => SETOR[y.j.pos] === SETOR[x.j.pos]) < meio) && n((y) => y.via === x.via) < meio && (!x.de || n((y) => y.de === x.de) < 2);
  for (const passa of [varia, () => true]) for (const x of v) if (fica.length < quantos && passa(x) && !fica.some((y) => y.j.id === x.j.id)) fica.push(x);
  return fica;
}
function quemTrazer(m, t, o, casa) {
  const { foco, setor } = t.olheiro, { nomes } = o.ef, livre = livreEmCaixa(m, t), lista4 = (f) => candidatos(m, t, o, casa, f, setor).filter((x) => x.preco <= livre).map((x) => ({ ...x, nota: avaliar(m, t, casa, f, livre, x) })).sort((a, b) => b.nota - a.nota || a.j.id - b.j.id);
  let v = escolher3(lista4(foco), nomes, setor);
  if (v.length < nomes && foco !== "promessa") v = escolher3(lista4("promessa"), nomes, setor, v);
  return v.map(({ j, de, via, preco }) => ({ jog: j.id, de, via, preco }));
}
function quemVender(m, t, o, casa) {
  const ano = m.temporada, { dura } = indicadores(t, Math.max(0, SEMANAS - m.semana)), curto = t.caixa < 0 || dura !== null && !!t.patrocinio, v = [], n = casa.tem, comum = valorDe({ forca: NIVEL[t.div], pot: NIVEL[t.div], idade: 26, fim: ano + 2 }, ano);
  for (const j of t.elenco) {
    if (j.emp || m.mercado.lotes.some((l) => l.jog === j.id) || m.mercado.propostas.some((p) => p.jog === j.id)) continue;
    const s2 = SETOR[j.pos], vale = valorDe(j, ano), titular = casa.titulares.has(j.id), acaba = j.fim <= ano, pode = !porQueNaoVende(m, t, j), promessa = j.idade <= 23 && j.pot >= j.forca + 5;
    const troca = !titular || t.elenco.some((x) => x !== j && !casa.titulares.has(x.id) && SETOR[x.pos] === s2 && x.forca >= j.forca - 3), querem = pode && interessados(m, j, t.id).length > 0;
    const depois = acaba ? 0 : valorNoAnoQueVem(j, ano), velho = valorNoAnoQueVem({ ...j, fim: ano + 3 }, ano) / valorDe({ ...j, fim: ano + 3 }, ano);
    const poe = (porque, peso2, dinheiro2, mais = {}) => v.push({ jog: j.id, porque, peso: peso2 + Math.min(4, dinheiro2 / comum * 4), preco: Math.round(vendaDe(m, t, o, j) * 92e-4) * 100, ...mais });
    if (acaba && !avisouQuePara(m, j)) {
      if (!quer({ ...j, forca: j.forca - 2 }, t.div)) {
        if (querem) poe("sai", 5 + m.semana * 0.1, vale);
      } else if (titular || promessa) {
        if (m.semana >= 12) poe("renova", 4 + m.semana * 0.2, vale);
      } else if (querem && m.semana >= 5) poe("acaba", 2 + m.semana * 0.1, vale);
    } else if (querem && velho < 0.72 && (troca || m.semana >= 14)) poe("cai", 3, vale - depois, { depois });
    else if (querem && !titular && !promessa && j.idade >= 23 && n[s2] > CURTO[s2]) poe("banco", 1 + j.salario / pedidaSalarial({ ...j, forca: NIVEL[t.div] }), vale * 0.4);
    if (curto && querem && troca && !promessa && !acaba) poe("caixa", 4, vale);
    if (promessa && !titular && j.idade <= 21.5 && !j.vitrine && pode && m.semana <= SEMANAS - 6 && j.jogos < m.semana / 3 && interessados(m, { ...j, forca: j.forca + 2 }, t.id).length) poe("empresta", 3.5, 0, { preco: taxaDeAluguel(j, ano) });
  }
  const fica = [], cabe2 = Math.max(0, t.elenco.length - ELENCO_MIN - 1), quantos = Math.ceil(o.ef.nomes / 2);
  for (const x of v.sort((a, b) => b.peso - a.peso || a.jog - b.jog)) if (fica.length < quantos && !fica.some((y) => y.jog === x.jog) && (x.porque === "renova" || fica.filter((y) => y.porque !== "renova").length < cabe2) && fica.filter((y) => y.porque === x.porque).length < (x.porque === "empresta" ? 1 : 2)) fica.push(x);
  return fica.map(({ peso: peso2, ...x }) => x);
}
function relatar(m, t, nova = false) {
  const o = olheiroDe(t), r = t.olheiro;
  if (nova) r.antes = [r.compras.map((x) => x.jog), ...r.antes].slice(0, LEMBRA);
  if (!o) {
    r.compras = [];
    r.vendas = [];
    return;
  }
  const casa = olharParaCasa(t);
  r.compras = quemTrazer(m, t, o, casa);
  r.vendas = quemVender(m, t, o, casa);
}
function pedir(m, t, { foco, setor = null }) {
  if (!olheiroDe(t)) return "O clube está sem olheiro.";
  if (!FOCOS.includes(foco) || !(setor === null || Object.hasOwn(CURTO, setor))) return "Pedido desconhecido.";
  Object.assign(t.olheiro, { foco, setor });
  relatar(m, t);
  return null;
}
function ver(m, t, publico) {
  const o = olheiroDe(t);
  if (!o) return null;
  const { foco, setor } = t.olheiro, compras = [], vendas = [];
  for (const c of t.olheiro.compras) {
    const a = achar(m, c.jog), lote = m.mercado.lotes.find((l) => l.jog === c.jog);
    if (!a || a.clube !== c.de || !!lote !== (c.via === "leilao")) continue;
    const feito = lote ? !!lote.ofertas[t.id] : m.mercado.propostas.some((p) => p.de === t.id && p.jog === c.jog), nao2 = lote ? porQueNaoOferta(m, t, lote, c.preco) : c.via === "livre" ? porQueNaoAssina(m, t, a.j) : porQueNaoPropor(m, t, a, c.via, c.preco);
    compras.push({ j: publico(a.j, { salario: a.j.salario ?? pedidaSalarial(a.j) }), de: c.de, humano: a.humano, via: c.via, preco: c.preco, lote: lote?.id ?? null, titular: !!c.de && !a.humano && equipe(m, c.de).time.some((x) => x.id === c.jog), feito, nao: feito ? null : nao2 });
  }
  for (const x of t.olheiro.vendas) {
    const j = t.elenco.find((y) => y.id === x.jog);
    if (j && !(["renova", "acaba", "sai"].includes(x.porque) && j.fim > m.temporada) && !(x.porque === "empresta" && j.vitrine) && !m.mercado.lotes.some((l) => l.jog === j.id) && !m.mercado.propostas.some((p) => p.jog === j.id)) vendas.push(x);
  }
  return { foco, setor, compras, vendas };
}

// src/motor/comissao.js
var ZERO = { cura: 0, sequela: 0, evita: 0, recaida: 0, volta: 0, energia: 0, folego: 0, gol: 0, penal: 0, jovem: 0, luva: 0, forca: 0 };
var semComissao = () => Object.fromEntries(PAPEIS.map((p) => [p.id, null]));
function efeitos(t) {
  const s2 = { ...ZERO };
  for (const p of PAPEIS) {
    const x = t.comissao?.[p.id], d = x && membro(x.id);
    if (d) {
      for (const k of Object.keys(d.ef)) if (k in s2) s2[k] += d.ef[k];
    }
  }
  const { energia, evita } = tem(t, "academia");
  s2.energia += energia;
  s2.evita += evita;
  s2.jovem += tem(t, "campos").jovem;
  return s2;
}
var ondeTrabalha = (m, id) => membro(id)?.sempre ? null : Object.values(m.times).find((t) => Object.values(t.comissao).some((x) => x?.id === id))?.id ?? null;
var multaDoMembro = (x) => x ? x.salario * 4 : 0;
function porQueNaoContrata2(m, t, id) {
  const x = membro(id);
  if (!x) return "Profissional não encontrado.";
  const atual = t.comissao[x.papel], c = ondeTrabalha(m, id);
  if (atual?.id === id) return "Já trabalha para você.";
  if (c) return `Trabalha ${com("no", c)}.`;
  if (DIVS.indexOf(t.div) > DIVS.indexOf(x.ate)) return `Só aceita trabalhar na Série ${x.ate} ou acima.`;
  if (multaDoMembro(atual) + x.salario > livreEmCaixa(m, t)) return "O caixa livre não cobre a contratação.";
  if (atual && !temAgenda(t, "comissao")) return "Agenda cheia nesta semana.";
  return null;
}
function contratar(m, t, id) {
  const nao2 = porQueNaoContrata2(m, t, id);
  if (nao2) return nao2;
  const x = membro(id), atual = t.comissao[x.papel];
  if (atual) {
    usarAgenda(t, "comissao");
    lancar(t, `Rescisão: ${membro(atual.id).nome}`, -multaDoMembro(atual), "decisao");
  }
  t.comissao[x.papel] = { id, salario: x.salario };
  if (x.papel === "olheiro") relatar(m, t);
  if (m.modo !== "solo" && !x.sempre) {
    const p = papel(x.papel);
    noticia(m, `${nome(t.id)} contrata ${x.f ? "a" : "o"} ${(x.f ? p.ela : p.nome).toLowerCase()} ${x.nome}.`, [t.id]);
  }
  return null;
}
function dispensar2(m, t, qual) {
  const x = Object.hasOwn(t.comissao, qual) ? t.comissao[qual] : null;
  if (!x) return "Esta vaga já está vazia.";
  if (multaDoMembro(x) > livreEmCaixa(m, t)) return "O caixa livre não cobre a rescisão.";
  if (!usarAgenda(t, "comissao")) return "Agenda cheia nesta semana.";
  lancar(t, `Rescisão: ${membro(x.id).nome}`, -multaDoMembro(x), "decisao");
  t.comissao[qual] = null;
  return null;
}
var listaDaComissao = (m, t) => COMISSAO.map((x) => ({ id: x.id, nao: porQueNaoContrata2(m, t, x.id) }));
function planoDaSemana(t, media2, jogos) {
  const p = membro(t.comissao.preparador?.id)?.ef.energia ?? 0, casa = tem(t, "academia").energia;
  if (p <= 0) return { carga: null, energia: casa, forca: 0 };
  if (media2 < 74 || jogos > 1) return { carga: "leve", dois: jogos > 1, energia: casa + p * 1.35, forca: 0 };
  return media2 > 90 ? { carga: "forte", energia: casa + p * 0.5, forca: Math.round(p * 1.5) / 10 } : { carga: "normal", energia: casa + p, forca: 0 };
}

// src/motor/base.js
var DE_GRACA = { D: 0, C: 0.5, B: 1, A: 1.5 };
var SOBE_COM = 18;
var SAI_COM = 19;
var entreNiveis = (v, campo) => {
  const a = Math.floor(v), b = Math.min(a + 1, VERBAS.base.length - 1);
  return campo(VERBAS.base[a]) + (campo(VERBAS.base[b]) - campo(VERBAS.base[a])) * (v - a);
};
var mediaDaVerba = (t) => t.base.semanas ? t.base.soma / t.base.semanas : t.base.verba;
function garotoNovo(m, t, idade = 16) {
  const v = Math.max(mediaDaVerba(t), DE_GRACA[t.div]), campos = tem(t, "campos");
  let futuro2 = entre(m, entreNiveis(v, (x) => x.futuro[0]), entreNiveis(v, (x) => x.futuro[1])) + campos.futuro + faro(t, "garimpo");
  if (chance(m, 0.1 + v * 0.03)) futuro2 += entre(m, 6, 14);
  const setor = escolher(m, ["GOL", "DEF", "DEF", "DEF", "MEI", "MEI", "MEI", "ATA", "ATA", "ATA"]), antes = idade - 16;
  return curta(inventado(m, setor, entreNiveis(v, (x) => x.forca) + normal(m, 0, 1.5) + antes * 3, idade, futuro2 - antes * 3, 3));
}
function novaBase(m, t) {
  const b = { verba: 0, soma: 0, semanas: 0, vem: 0, garotos: [] };
  t.base = b;
  b.garotos = [garotoNovo(m, t, 17), garotoNovo(m, t, 16)];
  return b;
}
var lista3 = (v) => v.length < 2 ? v.join("") : v.slice(0, -1).join(", ") + " e " + v.at(-1);
function chegam(m, t, n) {
  if (n < 1) return [];
  const v = Array.from({ length: n }, () => garotoNovo(m, t));
  t.base.garotos.push(...v);
  avisar(m, t.id, true, n === 1 ? `Um garoto novo na base: ${v[0][1]}.` : `${n} garotos novos na base: ${lista3(v.map((l) => l[1]))}.`);
  return v;
}
var porAno2 = (t) => Math.round(entreNiveis(mediaDaVerba(t), (x) => x.garotos));
function semanaDaBase(m, t) {
  const b = t.base;
  lancar(t, "Garotos da base", -verba(t, "base"), "sai");
  b.soma += b.verba;
  b.semanas++;
  const n = b.vem + (m.semana === MEIO_DO_ANO ? Math.floor(porAno2(t) / 2) : 0);
  b.vem = 0;
  chegam(m, t, n);
}
var salarioDeGaroto = (l) => Math.max(500, Math.round(pedidaSalarialPadrao(ficha(l)) * 0.7 / 50) * 50);
var contratoDeGaroto = (l, m) => comHistoria(m, doPresidente({ ...ficha(l), fim: m.temporada + 2 }, { salario: salarioDeGaroto(l) }), "base");
function porQueNaoSobe(m, t, id) {
  const l = t.base.garotos.find((x) => x[0] === id);
  if (!l) return "Este garoto não está mais na base.";
  if (l[4] < 17) return "Tem 16 anos: só sobe a partir dos 17.";
  if (t.assuntos.some((a) => a.alvo === id && a.escolha === null)) return "Há um assunto sobre ele na Mesa. Resolva antes.";
  if (t.elenco.length >= ELENCO_MAX) return `Elenco cheio: o limite é ${ELENCO_MAX}.`;
  return temAgenda(t, "base") ? null : "Agenda cheia nesta semana.";
}
function subir(m, t, id) {
  const nao2 = porQueNaoSobe(m, t, id);
  if (nao2) return nao2;
  const l = t.base.garotos.find((x) => x[0] === id);
  usarAgenda(t, "base");
  t.base.garotos = t.base.garotos.filter((x) => x !== l);
  t.elenco.push(contratoDeGaroto(l, m));
  return null;
}
function anoDaBase(m, t) {
  const b = t.base, v = mediaDaVerba(t), campos = tem(t, "campos"), sobem = [], saem = [], fica = [], corte = mediaDosTitulares(t.elenco) - 9;
  for (const l of b.garotos) {
    const j = ficha(l);
    j.idade++;
    if (chance(m, 0.18)) j.pot = Math.max(j.forca + 1, Math.round(j.pot - entre(m, 3, 8)));
    let cresce = entre(m, 2, 4) + v * 0.4 + campos.cresce + (t.tecnico.base - 5) * 0.15;
    if (chance(m, 0.06)) {
      cresce += 3;
      j.pot += 3;
    }
    j.forca = Math.round(limitar(j.forca + cresce, 30, Math.min(j.pot, 88)));
    const nova = curta(j);
    if (j.idade < SOBE_COM || j.idade < SAI_COM && j.forca < corte) fica.push(nova);
    else if (j.forca >= NIVEL[t.div] - 14) sobem.push(nova);
    else saem.push(j.nome);
  }
  sobem.sort((x, y) => y[3] - x[3]);
  const vagas2 = Math.max(0, 31 - t.elenco.length);
  saem.push(...sobem.slice(vagas2).map((l) => l[1]));
  const subiu = sobem.slice(0, vagas2).map((l) => {
    t.elenco.push(contratoDeGaroto(l, m));
    return l[1];
  });
  b.garotos = fica;
  const n = porAno2(t), novos = chegam(m, t, n - Math.floor(n / 2));
  b.soma = 0;
  b.semanas = 0;
  return { subiu, saem, novos: novos.length };
}

// src/motor/temporada.js
var CRESCE = { C: 1.35, B: 1.5, A: 1.6 };
function resultadoFinal(m) {
  const ordem = Object.fromEntries(LIGAS.map((k) => [k, classificar(m.ligas[k].tab)])), passou = (d) => m.mata[d].map(vencedor);
  const sobe = { B: [ordem.B[0], ordem.B[1], ...passou("B")], C: [ordem.C[0], ordem.C[1], ...passou("C")], D: passou("D") };
  const cai = Object.fromEntries(["A", "B", "C"].map((d) => [d, ordem[d].slice(-4)]));
  const daD = classificar(Object.fromEntries(sobe.D.map((i) => [i, m.ligas[ligaDe(m, i)].tab[i]])))[0];
  return { ordem, sobe, cai, campeoes: { A: ordem.A[0], B: ordem.B[0], C: ordem.C[0], D: daD } };
}
function trocarReforcos(m, sobe, cai) {
  for (const d of ["B", "C", "D"]) sobe[d].forEach((x, i) => {
    const y = cai[ACIMA[d]][i], a = m.clubes[x], b = m.clubes[y];
    if (!a || !b) return;
    const bons = [...b.el].sort((p, q) => q[3] - p[3]).slice(0, 7), vai = [], vem = [];
    for (const g of bons) {
      const fraco = a.el.filter((p) => !vem.includes(p) && SETOR[p[2]] === SETOR[g[2]]).sort((p, q) => q[3] - p[3])[g[2] === "GOL" ? 0 : 1];
      if (fraco && fraco[3] < g[3]) {
        vai.push(g);
        vem.push(fraco);
      }
    }
    a.el = [...a.el.filter((p) => !vem.includes(p)), ...vai];
    b.el = [...b.el.filter((p) => !vai.includes(p)), ...vem];
  });
}
function maisUmAno(m, el, clube, adeus, { base, ajuste = 0 } = {}) {
  return el.filter((j) => {
    if (!vaiParar(m, j) && !lesaoEncerra(m, j)) return true;
    adeus.push([j.nome, Math.floor(j.idade), clube, j.forca]);
    return false;
  }).map((j) => zerarAno(evoluir(m, j, { base, ajuste: ehReal(j) ? 0 : ajuste, jogos: j.jogos })));
}
function envelhecerClube(m, id, c, adeus) {
  const falta = c.alvo - equipe(m, id).setores.geral, v = maisUmAno(m, c.el.map(ficha), id, adeus, { base: tecnico(c.prof)?.base, ajuste: limitar(falta * 0.45, -1.4, 1.4) });
  c.el = v.filter((j) => {
    if (j.fim > m.temporada) return true;
    if (v.length > 22 && chance(m, 0.16)) {
      m.livres.push(curta(j));
      return false;
    }
    j.fim = m.temporada + inteiro(m, 1, 3);
    return true;
  }).map(curta);
}
var daSerieA2 = (m) => Object.keys(m.clubes).filter((i) => m.clubes[i].div === "A");
var real = (l) => ehReal({ id: l[0] });
function vaga(m, ids, j) {
  let v = null;
  for (const id of ids) for (const l of m.clubes[id].el) if (!real(l) && SETOR[l[2]] === SETOR[j.pos]) {
    const d = Math.abs(l[3] - j.forca);
    if (!v || d < v.d) v = { id, l, d };
  }
  return v;
}
var ocupar = (m, id, sai, j) => {
  const c = m.clubes[id];
  c.el = [...c.el.filter((x) => x !== sai), curta(j)];
};
function chegadas(m) {
  const a = daSerieA2(m), novos = [], resto = [], entra = (id, sai, j) => {
    usar(m, j.id);
    ocupar(m, id, sai, j);
    if (j.idade <= 20.5) novos.push([j.nome, Math.floor(j.idade), id, j.pot]);
  };
  for (const id of clubesDoAno(m.temporada)) for (const j of doArquivo(id, m.temporada).map(ficha)) {
    if (jaUsado(m, j.id)) continue;
    const v = a.includes(id) ? vaga(m, [id], j) : null;
    if (v || a.includes(id) && (j.forca >= m.clubes[id].alvo - 4 || j.idade <= 22 && j.pot >= 78)) entra(id, v?.l, j);
    else resto.push(j);
  }
  for (const j of embaralhar(m, resto)) {
    const v = vaga(m, a, j);
    if (v && v.d <= 10) entra(v.id, v.l, j);
  }
  return novos.sort((x, y) => y[3] - x[3]).slice(0, 6).map((x) => x.slice(0, 3));
}
function voltarParaA(m, soltos) {
  for (const c of Object.values(m.clubes)) if (c.div !== "A") c.el = c.el.map((l) => {
    if (!real(l) || chance(m, 0.3)) return l;
    soltos.push(l);
    return sosia(m, l);
  });
  soltos.push(...m.livres.filter(real));
  m.livres = m.livres.filter((l) => !real(l));
  const a = daSerieA2(m), sobra = [];
  for (const l of embaralhar(m, soltos)) {
    const v = vaga(m, a, ficha(l));
    if (v && v.d <= 6) ocupar(m, v.id, v.l, ficha(l));
    else sobra.push(l);
  }
  m.livres.push(...sobra.filter((l) => l[3] <= 62 && l[4] < 34).slice(0, 12));
}
function fecharElenco(m, c, soltos) {
  const v = c.el.map(ficha), n = contar(v), alvo = c.alvo, grande = c.div === "A" || c.div === "B", limite = grande ? 28 : 25;
  for (const s2 of Object.keys(MINIMO)) while (n[s2] < MINIMO[s2] - (s2 === "GOL" ? 1 : 0)) {
    v.push(...reforcos(m, s2, 1, alvo - 3, c.div));
    n[s2]++;
  }
  while (v.length < limite) v.push(garoto(m, ["DEF", "MEI", "ATA", "DEF", "MEI", "ATA", "GOL"][inteiro(m, 0, 6)], alvo - entre(m, 5, 12), futuro(m, c.div, 4, 17, 0.5)));
  const fica = enxugar(v, limite + 3), sai = v.filter((j) => !fica.includes(j) && ehReal(j) && j.idade < 33);
  soltos.push(...sai.map(curta));
  c.el = fica.map(curta);
}
function venderParaCima(m, c, l) {
  const x = m.clubes[escolher(m, Object.keys(m.clubes).filter((i) => m.clubes[i].div === ACIMA[c.div]))], troco = x?.el.filter((y) => SETOR[y[2]] === SETOR[l[2]] && y[3] < l[3] && y[3] <= TETO[c.div]).sort((a, b) => real(a) - real(b) || Math.abs(a[3] - c.alvo) - Math.abs(b[3] - c.alvo))[0];
  if (!troco) return;
  c.el = [...c.el.filter((y) => y !== l), troco];
  x.el = [...x.el.filter((y) => y !== troco), l];
}
function venderParaFora(m, id, l, fora) {
  const c = m.clubes[id];
  fora.push([l[1], Math.floor(l[4]), id, l[3]]);
  c.el = [...c.el.filter((y) => y !== l), curta(disponiveis(m, SETOR[l[2]], 1, c.alvo - 6, c.alvo, c.div)[0])];
}
function acertarClubes(m) {
  const fora = [];
  for (const d of ["D", "C", "B", "A"]) for (const id of Object.keys(m.clubes).filter((i) => m.clubes[i].div === d)) {
    const c = m.clubes[id];
    for (const l of c.el) if (d === "A") {
      if (l[3] >= 78 && l[4] >= 19 && l[4] < 29 && chance(m, 0.22)) venderParaFora(m, id, l, fora);
    } else if (l[3] > TETO[d]) venderParaCima(m, c, l);
    for (let k = 0; k < 8; k++) {
      const q = equipe(m, id), falta = c.alvo - q.setores.geral;
      if (Math.abs(falta) < 1.3) break;
      const time = new Set(q.time.map((j) => j.id)), tit = c.el.filter((l) => time.has(l[0])).sort((a, b) => b[3] - a[3]);
      if (falta < 0) {
        const l = tit.filter((x) => x[4] < 30)[inteiro(m, 0, 2)] ?? tit[0];
        if (d === "A") venderParaFora(m, id, l, fora);
        else venderParaCima(m, c, l);
      } else {
        const l = tit[tit.length - 1 - inteiro(m, 0, 2)], s2 = SETOR[l[2]], reserva = c.el.filter((x) => !time.has(x[0]) && SETOR[x[2]] === s2).sort((a, b) => real(a) - real(b) || a[3] - b[3])[0];
        c.el = [...c.el.filter((x) => x !== reserva), curta(disponiveis(m, s2, 1, c.alvo + 1, Math.min(TETO[d], c.alvo + 6), d)[0])];
      }
    }
  }
  return fora.sort((a, b) => b[3] - a[3]);
}
function envelhecerPresidente(m, t, ausente, adeus) {
  const saiu = [], cresceu = [], antes = new Map(t.elenco.map((j) => [j.id, j.forca])), parou = [];
  for (const j of t.elenco) fecharAno(m, t, j);
  t.elenco = maisUmAno(m, t.elenco, t.id, parou, { base: t.tecnico.base });
  for (const j of t.elenco) {
    if (j.forca - antes.get(j.id) >= 2) cresceu.push({ nome: j.nome, de: antes.get(j.id), para: j.forca });
    Object.assign(j, { fase: 0, antes: 0, vitrine: false });
  }
  adeus.push(...parou);
  t.elenco = t.elenco.filter((j) => {
    if (j.fim > m.temporada) return true;
    if (ausente) {
      j.fim = m.temporada + 2;
      j.salario = Math.max(j.salario, pedidaSalarial(j));
      novoSalario(m, j);
      return true;
    }
    m.livres.push(curta(j));
    saiu.push(j.nome);
    return false;
  });
  return { saiu, parou: parou.map((x) => x[0]), cresceu: cresceu.sort((a, b) => b.para - b.de - (a.para - a.de)).slice(0, 5) };
}
function subirDaBase(m, t) {
  const n = contar(t.elenco), base = [], nivel3 = Math.min(NIVEL[t.div] - 10, mediaDosTitulares(t.elenco) - 8), sobe = (g) => {
    t.elenco.push(comHistoria(m, doPresidente(g, { salario: Math.round(pedidaSalarial(g) * 0.7 / 50) * 50 }), "base"));
    base.push(g.nome);
    n[SETOR[g.pos]]++;
  };
  const turmas = t.div === "A" ? clubesDoAno(m.temporada) : [], meu = turmas.includes(t.id), jovens = (meu ? [t.id] : turmas.filter((i) => divDe(m, i) !== "A")).flatMap((i) => doArquivo(i, m.temporada).map(ficha)).filter((x) => x.idade <= 21.5 && !jaUsado(m, x.id));
  for (const j of meu ? jovens.sort((a, b) => b.forca - a.forca || b.pot - a.pot).slice(0, 3) : embaralhar(m, jovens).slice(0, 2)) {
    usar(m, j.id);
    j.fim = m.temporada + 2;
    sobe(j);
  }
  const turma = anoDaBase(m, t);
  base.push(...turma.subiu);
  Object.assign(n, contar(t.elenco));
  const novo = (s2) => sobe({ ...garoto(m, s2, nivel3 + normal(m, 0, 2), futuro(m, t.div, 3, 12, 0.6)), fim: m.temporada });
  for (const s2 of Object.keys(MINIMO)) while (n[s2] < MINIMO[s2] - (s2 === "GOL" ? 1 : 2)) novo(s2);
  for (const s2 of ["DEF", "MEI", "ATA", "MEI", "DEF", "ATA"]) if (t.elenco.length < 20) novo(s2);
  return { base, saem: turma.saem, novos: turma.novos };
}
var GRANDES = /* @__PURE__ */ new Set(["fluminense", "atletico-mg", "gremio", "sao-paulo", "corinthians", "vasco", "botafogo", "santos", "cruzeiro", "internacional", "flamengo", "palmeiras"]);
function peso(id, d) {
  const tamanho2 = Math.max(info(id).forca, GRANDES.has(id) ? 78 : 0);
  return d === "A" ? 2.6 + limitar((tamanho2 - 75) * 0.8, -3, 4) : limitar((tamanho2 - NIVEL[d]) * 0.25, -2, 3);
}
function novosTecnicos(m, times) {
  for (const t of times) if (!continua(t.tecnico.id, m.temporada)) {
    avisar(m, t.id, false, `O contrato de ${t.tecnico.nome} acabou. O auxiliar assume até você contratar alguém.`);
    t.tecnico = { ...INTERINO, desde: -9 };
  }
  const v = montarBancos(m);
  if (!v.length) return;
  const quem = v.sort((a, b) => m.clubes[b].alvo - m.clubes[a].alvo).slice(0, 5).map((i) => `${comando(m, i).nome} (${nome(i)})`), resto = v.length - quem.length;
  noticia(m, `${v.length === 1 ? "Um clube da Série A começa" : `${v.length} clubes da Série A começam`} ${m.temporada} de técnico novo: ${quem.join(", ")}${resto ? ` e mais ${resto}` : ""}.`, v);
}
function virarTemporada(m) {
  const { ordem, sobe, cai, campeoes } = resultadoFinal(m), ano = m.temporada, times = Object.values(m.times), copa = m.copa.campeao;
  const mestre = comando(m, campeoes.A)?.nome ?? null;
  m.historia.push({ ano, campeoes, copa, sobe, cai, mestre });
  const h = m.historia.at(-1);
  noticia(m, `${nome(campeoes.A)} é ${flexao("o campeão brasileiro", campeoes.A)} de ${ano}${mestre ? `, com ${mestre} no comando` : ""}. A Copa do Brasil fica com ${com("o", copa)}.`, [campeoes.A, copa]);
  for (const d of ["B", "C", "D"]) noticia(m, `Sobem para a Série ${ACIMA[d]}: ${sobe[d].map(nome).join(", ")}.`, sobe[d]);
  for (const t of times) {
    const d = t.div, k = ligaDe(m, t.id), pos = ordem[k].indexOf(t.id) + 1, subiu = d !== "A" && sobe[d].includes(t.id), caiu = d !== "D" && cai[d].includes(t.id), campeao = campeoes[d] === t.id, p = m.presidentes.find((x) => x.id === t.pres);
    const premios = [], ganha = (n, v) => {
      if (v) {
        lancar(t, n, v, "entra");
        premios.push([n, v]);
      }
    };
    if (campeao) ganha(d === "A" ? "Título brasileiro" : `Título da Série ${d}`, ECON[d].campeao);
    if (subiu) ganha("Prêmio pelo acesso", ECON[d].acesso);
    if (t.patrocinio?.acesso && (subiu || d === "A" && pos <= 4)) ganha(`Bônus: ${t.patrocinio.nome}`, t.patrocinio.acesso);
    const primeira = t.desde.temporada === ano, meta = avaliarMeta(t, pos, subiu, primeira), meus = (j) => j.gols - (j.antes ?? 0), arti = [...t.elenco].sort((a, b) => meus(b) - meus(a) || b.ass - a.ass)[0];
    t.rel.fimDeTemporada = { ano, div: d, liga: k, pos, subiu, caiu, mata: !!noMata(m, t.id), campeao, copa: copa === t.id, linha: { ...m.ligas[k].tab[t.id] }, meta, premios, artilheiro: arti ? { nome: arti.nome, gols: meus(arti) } : null, publico: Math.max(0, ...t.historico.map((x) => x.publico)), novaDiv: subiu ? ACIMA[d] : caiu ? ABAIXO[d] : d, campeoes, donoDaCopa: copa, camisa: fecharCamisa(t) };
    marcaDoAno(t, { subiu, caiu, campeao, copa: copa === t.id });
    const e = p.escada, marca = (x) => {
      e[x] ??= ano;
    };
    marca("fez");
    if (subiu) marca(ACIMA[d]);
    if (d === "A" && !caiu) marca("fica");
    if (copa === t.id) marca("copa");
    if (d === "A" && campeao) marca("titulo");
    p.carreira.push({ ano, clube: t.id, div: d, pos, evento: campeao ? "campeao" : subiu ? "subiu" : caiu ? "caiu" : "", copa: copa === t.id });
  }
  const adeus = [];
  fecharMercado(m);
  devolverEmprestados(m);
  trocarReforcos(m, sobe, cai);
  m.livres = maisUmAno(m, m.livres.map(ficha), null, []).map(curta);
  for (const [id, c] of Object.entries(m.clubes)) {
    const d = c.div, novo = d !== "A" && sobe[d].includes(id) ? ACIMA[d] : d !== "D" && cai[d].includes(id) ? ABAIXO[d] : d;
    const p = peso(id, novo);
    c.alvo += novo === d ? normal(m, 0, 0.9) + (NIVEL[d] - 0.6 + p - c.alvo) * 0.18 : (NIVEL[novo] + (novo < d ? -3.5 : 1.5) + p * 0.5 - c.alvo) * 0.6;
    c.div = novo;
    envelhecerClube(m, id, c, adeus);
    c.tecAno = c.tec ?? 0;
  }
  for (const t of times) {
    const f = t.rel.fimDeTemporada;
    Object.assign(f, envelhecerPresidente(m, t, m.presidentes.find((x) => x.id === t.pres).faltas >= 3, adeus));
    if (f.subiu) {
      t.torcida = Math.round(t.torcida * CRESCE[f.novaDiv]);
      t.moral = limitar(t.moral + 12, 60, 100);
      if (t.tecnico.id !== "interino") t.tecnico.salario = Math.round(t.tecnico.salario * 1.2 / 50) * 50;
      for (const x of Object.values(t.comissao)) if (x) x.salario = Math.round(x.salario * 1.2 / 50) * 50;
    }
    if (f.caiu) {
      t.torcida = Math.round(t.torcida * 0.84);
      t.moral = 45;
    }
    if (f.novaDiv !== t.div) {
      t.preco = Math.round(t.preco * ECON[f.novaDiv].ingresso / ECON[t.div].ingresso);
      t.div = f.novaDiv;
    }
  }
  const vaoEmbora = ["D1", "D2"].flatMap((k) => ordem[k].filter((i) => m.clubes[i] && !sobe.D.includes(i)).slice(-4));
  const entram = embaralhar(m, IDS.filter((i) => !divDe(m, i) && !(info(i).desde > ano + 1)).sort((a, b) => info(b).forca - info(a).forca).slice(0, 30)).slice(0, vaoEmbora.length);
  m.temporada++;
  m.semana = 1;
  m.mata = null;
  delete m.longe;
  m.gols = { A: {}, B: {}, C: {}, D: {} };
  vaoEmbora.slice(0, entram.length).forEach((id, i) => {
    m.livres.push(...[...m.clubes[id].el].sort((a, b) => b[3] - a[3]).slice(0, 3));
    delete m.clubes[id];
    criarClube(m, entram[i], "D");
  });
  const base = new Map(times.map((t) => [t, subirDaBase(m, t)])), soltos = [];
  h.novos = chegadas(m);
  for (const c of Object.values(m.clubes)) fecharElenco(m, c, soltos);
  voltarParaA(m, soltos);
  novosTecnicos(m, times);
  const fora = acertarClubes(m);
  h.fora = fora.slice(0, 6).map((x) => x.slice(0, 3));
  for (const [t, turma] of base) Object.assign(t.rel.fimDeTemporada, turma);
  h.adeus = adeus.length;
  h.parou = adeus.sort((a, b) => b[3] - a[3]).slice(0, 8).map((x) => x.slice(0, 3));
  montarLigas(m);
  novaCopa(m);
  m.fase = Object.fromEntries(Object.keys(m.clubes).map((i) => [i, Math.round(normal(m, 0, 2) * 10) / 10]));
  for (const t of times) {
    obrasNasFerias(m, t);
    t.ofertas = propostasDePatrocinio(m, t);
    t.patrocinio = null;
    t.meta = null;
    t.treino = null;
    t.forma = "";
    t.historico = [];
    t.vistos = Object.fromEntries(Object.entries(t.vistos).map(([k, v]) => [k, { n: 0, s: v.s }]));
    t.moral = limitar(t.moral + (60 - t.moral) * 0.5, 40, 85);
    t.gramado = Math.max(t.gramado, 72);
  }
}

// src/motor/mundo.js
var presidente = (m, pid) => m.presidentes.find((p) => p.id === pid);
var timeDe = (m, pid) => m.times[presidente(m, pid)?.clube] ?? null;
function novoMundo({ semente, modo = "solo", presidentes }) {
  const m = { versao: VERSAO, modo, semente, rng: semente | 0, temporada: ANO0, semana: 1, seq: PRIMEIRO_GAROTO, presidentes: [], times: {}, clubes: {}, ligas: {}, copa: null, mata: null, fase: {}, livres: [], usados: [], mercado: novoMercado(), noticias: [], gols: { A: {}, B: {}, C: {}, D: {} }, historia: [] };
  const gente = presidentes.map((p) => p.clube);
  if (!gente.length || new Set(gente).size !== gente.length || gente.some((c) => info(c)?.div !== "D")) throw new Error("escolha de clubes inválida");
  for (const c of gente) m.times[c] = { div: "D", elenco: [] };
  for (const d of DIVS) for (const c of inicial(d)) if (!m.times[c]) criarClube(m, c, d);
  montarLigas(m);
  for (const c of Object.keys(m.clubes)) m.fase[c] = Math.round(normal(m, 0, 2) * 10) / 10;
  for (const p of presidentes) {
    m.presidentes.push({ id: p.id, nome: p.nome ?? null, clube: null, faltas: 0, escada: {}, carreira: [], saida: null });
    assumirClube(m, p.id, p.clube, montarElenco(m, p.clube, "D"));
  }
  montarBancos(m);
  renovarLivres(m);
  novaCopa(m);
  m.noticias = [];
  abrirLotes(m);
  for (const t of Object.values(m.times)) prepararMesa(m, t);
  return m;
}
var caixaInicial = (geral) => Math.round(limitar(CAIXA_INICIAL - (geral - 46.5) * 17e3, 22e4, 44e4) / 1e4) * 1e4;
var torcidaInicial = (geral) => Math.round(TORCIDA_INICIAL * limitar(1 + (geral - 46.5) * 0.035, 0.9, 1.4) / 100) * 100;
function assumirClube(m, pid, id, elenco) {
  const geral = mediaDosTitulares(elenco), p = presidente(m, pid), tinha = m.clubes[id]?.est;
  const t = m.times[id] = {
    id,
    div: "D",
    pres: pid,
    rng: Math.floor(fixo(`${m.semente}|${pid}|${id}|${agora(m)}`) * 2 ** 31),
    desde: { temporada: m.temporada, semana: m.semana },
    caixa: caixaInicial(geral),
    torcida: torcidaInicial(geral),
    moral: 60,
    gramado: 72,
    preco: ECON.D.ingresso,
    conselho: 60,
    tecnico: { ...INTERINO, desde: agora(m) },
    comissao: semComissao(),
    olheiro: novoRelatorio(),
    treino: null,
    seguro: 0,
    imprevisto: null,
    patrocinio: null,
    ofertas: [],
    meta: null,
    emprestimos: [],
    semanais: [],
    mods: {},
    vistos: {},
    agendados: [],
    agenda: { usadas: 0, feitas: [] },
    assuntos: [],
    extrato: [],
    avisos: [],
    historico: [],
    plateia: [],
    cedidos: [],
    saidas: [],
    memoria: {},
    forma: m.ligas[ligaDe(m, id)]?.tab[id].forma ?? "",
    pronto: false,
    rel: null,
    visto: 0,
    estrutura: { ...semEstrutura(), ...tinha?.estrutura },
    obras: [],
    base: null,
    marca: tinha?.marca ?? MARCA.D,
    comunicacao: 0,
    campanhas: {},
    camisa: null,
    elenco: elenco.map((j) => {
      const dono = Object.values(m.times).find((x) => x.cedidos?.some((c2) => c2.id === j.id));
      if (!dono) return comHistoria(m, doPresidente(j, { salario: pedidaSalarialPadrao(j) }), "antes");
      const c = dono.cedidos.find((x) => x.id === j.id);
      dono.cedidos = dono.cedidos.filter((x) => x !== c);
      return comHistoria(m, doPresidente(j, { salario: c.salario, emp: dono.id }), "aluguel", { de: dono.id });
    })
  };
  novaBase(m, t);
  t.ofertas = propostasDePatrocinio(m, t);
  delete m.clubes[id];
  delete m.fase[id];
  Object.assign(p, { clube: id, faltas: 0, saida: null });
  return t;
}
function clubesVagos(m, pid) {
  const saiu = presidente(m, pid)?.saida?.clube;
  return m.semana === SEMANAS ? [] : ["D1", "D2"].flatMap((k) => classificar(m.ligas[k].tab).filter((id, i) => m.clubes[id] && id !== saiu && (m.semana === 1 || i + 1 >= ENTRADA_POSICAO)));
}
function entrarNoMundo(m, pid, apelido, clube) {
  if (!clubesVagos(m, pid).includes(clube)) return "Este clube não está disponível.";
  if (!presidente(m, pid)) m.presidentes.push({ id: pid, nome: apelido ?? null, clube: null, faltas: 0, escada: {}, carreira: [], saida: null });
  if (presidente(m, pid).clube) return "Você já tem um clube.";
  const el = completar(m, m.clubes[clube].el.map(ficha), 44, "D");
  sairDoMercado(m, clube);
  const t = assumirClube(m, pid, clube, el);
  prepararMesa(m, t);
  noticia(m, `${nome(clube)} tem novo presidente.`, [clube]);
  return null;
}
function perderClube(m, t, tipo) {
  const p = presidente(m, t.pres);
  sairDoMercado(m, t.id);
  for (const j of t.elenco.filter((x) => x.emp)) {
    const dono = m.times[j.emp], c = m.clubes[j.emp];
    if (dono) dono.elenco.push(voltouDoEmprestimo(m, dono, { ...j, emp: void 0, antes: j.gols }, t.id));
    else if (c) receber(m, c, curta(j));
  }
  const el = completar(m, [...t.elenco.filter((x) => !x.emp), ...t.cedidos.map((c) => trazerDeVolta(m, c)).filter(Boolean)].map((j) => ficha(curta(j))), NIVEL[t.div] - 4, t.div).sort((a, b) => b.forca - a.forca);
  for (let i = el.length - 1; el.length > 30; i--) if (el[i].pos !== "GOL") el.splice(i, 1);
  m.clubes[t.id] = { div: t.div, el: el.map(curta), alvo: 0, est: { estrutura: t.estrutura, marca: t.marca } };
  m.clubes[t.id].alvo = Math.round(equipe(m, t.id).setores.geral * 10) / 10;
  m.fase[t.id] = 0;
  ficarCom(m, t.id, t.tecnico.id);
  delete m.times[t.id];
  p.clube = null;
  p.saida = { tipo, clube: t.id, div: t.div, ano: m.temporada, semana: m.semana, caixa: t.caixa, conselho: t.conselho, torcida: t.torcida, rel: t.rel };
  if (tipo !== "saida") p.carreira.push({ ano: m.temporada, clube: t.id, div: t.div, pos: null, evento: tipo });
  noticia(m, tipo === "falencia" ? `${nome(t.id)} quebra e o presidente deixa o cargo.` : tipo === "demissao" ? `O conselho ${com("do", t.id)} derruba o presidente.` : `O presidente ${com("do", t.id)} deixa o cargo.`, [t.id]);
}
function sairDoMundo(m, pid) {
  const t = timeDe(m, pid);
  if (t) perderClube(m, t, "saida");
  m.presidentes = m.presidentes.filter((p) => p.id !== pid);
}
var inteiroDe = (v) => {
  v = Math.round(+v);
  return Number.isFinite(v) ? v : NaN;
};
var nao = (ok, msg = "Não deu para fazer isso agora.") => ok ? null : msg;
var ACOES = {
  decidir: (m, t, a) => nao(decidir(m, t, inteiroDe(a.i), inteiroDe(a.o)), "Agenda cheia ou assunto já resolvido."),
  iniciativa: (m, t, a) => nao(tomarIniciativa(m, t, a.id), "Agenda cheia ou iniciativa já usada."),
  preco: (m, t, a) => nao(Number.isFinite(+a.v) && mudarPreco(t, +a.v), "Agenda cheia ou preço no limite."),
  oferta: (m, t, a) => ofertar(m, t, inteiroDe(a.id), inteiroDe(a.v)),
  anunciar: (m, t, a) => anunciar(m, t, inteiroDe(a.jog), +a.fator || 1),
  retirar: (m, t, a) => retirarAnuncio(m, t, inteiroDe(a.id)),
  propor: (m, t, a) => inteiroDe(a.v) > 0 ? propor(m, t, inteiroDe(a.jog), a.tipo, inteiroDe(a.v)) : "Valor inválido.",
  responder: (m, t, a) => responder(m, t, inteiroDe(a.id), a.r, inteiroDe(a.v)),
  vitrine: (m, t, a) => vitrine(m, t, inteiroDe(a.jog)),
  renovar: (m, t, a) => renovar(m, t, inteiroDe(a.jog)),
  dispensar: (m, t, a) => dispensar(m, t, inteiroDe(a.jog)),
  assinar: (m, t, a) => assinar(m, t, inteiroDe(a.jog)),
  tecnico: (m, t, a) => contratarTecnico(m, t, a.id),
  comissao: (m, t, a) => contratar(m, t, a.id),
  dispensarComissao: (m, t, a) => dispensar2(m, t, a.papel),
  olheiro: (m, t, a) => pedir(m, t, a),
  emprestimo: (m, t, a) => pegarEmprestimo(m, t, a.id),
  quitar: (m, t, a) => quitar(m, t, a.id, a.n),
  alongar: (m, t, a) => alongar(m, t, a.id),
  patrocinio: (m, t, a) => escolherPatrocinio(t, a.id),
  meta: (m, t, a) => escolherMeta(t, inteiroDe(a.n)),
  obra: (m, t, a) => construir(m, t, a.id),
  verba: (m, t, a) => mudarVerba(m, t, a.qual, inteiroDe(a.n)),
  subir: (m, t, a) => subir(m, t, inteiroDe(a.jog)),
  campanha: (m, t, a) => fazerCampanha(m, t, a.id),
  camisa: (m, t, a) => lancarCamisa(m, t, a),
  remessa: (m, t, a) => novaRemessa(m, t, inteiroDe(a.qtd))
};
function agir(m, pid, a) {
  const p = presidente(m, pid);
  if (!p || typeof a?.t !== "string") return "Decisão desconhecida.";
  if (a.t === "pular") return p.clube ? "Você já tem um clube." : null;
  if (a.t === "assumir") return p.clube ? "Você já tem um clube." : entrarNoMundo(m, pid, p.nome, a.clube);
  const t = m.times[p.clube];
  if (!t) return "Você está sem clube.";
  if (a.t === "visto") {
    t.visto = agora(m);
    return null;
  }
  if (a.t === "pronto") {
    t.pronto = a.v !== false;
    p.faltas = 0;
    return null;
  }
  if (a.t === "renunciar") {
    perderClube(m, t, "saida");
    return null;
  }
  if (t.pronto) return "A sua semana está encerrada. Reabra para mudar alguma coisa.";
  const f = Object.hasOwn(ACOES, a.t) ? ACOES[a.t] : null;
  if (!f) return "Decisão desconhecida.";
  const erro = f(m, t, a) ?? null;
  if (!erro) p.faltas = 0;
  return erro;
}
var sumiu = (p) => p.faltas >= FALTAS_PARA_NAO_ESPERAR;
var todosProntos = (m) => {
  const v = m.presidentes.filter((p) => p.clube && !sumiu(p));
  return v.length > 0 && v.every((p) => m.times[p.clube].pronto);
};
var empurrao = (t) => limitar((Math.min(lugares(t), publicoEsperado(t)) / (TORCIDA_ESPERADA[t.div] * IDA) - 1) * 0.35, -0.3, 0.9);
function ladoDoPresidente(m, t, casa) {
  const esc = escalar(t.tecnico, t.elenco), ef = efeitos(t), forcas = setores(esc), recem = agora(m) - t.tecnico.desde < 3 && t.tecnico.id !== "interino" && m.semana > 3 ? -0.8 : 0;
  forcas.gol += ef.gol;
  forcas.defesa += 0.28 * ef.gol;
  const bonus = (t.tecnico.tatica - 6) * 0.55 + (t.moral - 60) * 0.085 + (t.mods.forca ?? 0) + ef.forca + (t.treino?.forca ?? 0) + recem + (casa ? (t.gramado - 65) * 0.02 + empurrao(t) : 0) + normal(m, 0, 1.6);
  return { id: t.id, humano: true, setores: forcas, estilo: esc.estilo, bonus, time: esc.time.map((x) => x.j), banco: esc.banco, esc, elenco: t.elenco, ef, risco: casa && t.gramado < 45 ? 8e-3 : 0 };
}
var lado = (m, id, casa) => m.times[id] ? ladoDoPresidente(m, m.times[id], casa) : ladoDaMaquina(m, id);
function gol(m, d, l, clube) {
  const g = m.gols[d];
  if (g[l.id]) {
    g[l.id][0]++;
    g[l.id][2] = clube;
  } else g[l.id] = [1, l.nome, clube];
}
function disputar(m, casa, fora, { comp, rotulo, decide = false }, fatos) {
  const dono = m.times[casa], vendido = comp === "copa" && !!dono?.mods.mando, x = lado(m, casa, !vendido), y = lado(m, fora, false), d = divDe(m, casa), clima = (vendido ? null : dono?.mods.clima) ?? sortearClima(m);
  if (dono && !vendido) delete dono.mods.clima;
  const jogo = partidaCompleta(m, x, y, { chances: !!(x.humano || y.humano), clima, trocas: m.temporada >= 2020 ? 5 : 3 }), { gc, gf } = jogo;
  if (comp === "liga") {
    for (const l of jogo.lances) if (l.tipo === "gol") gol(m, d, l, l.lado === "casa" ? casa : fora);
  }
  const pen = decide && gc === gf ? penaltis(m, x, y) : null, v = gc > gf || pen && pen[0] > pen[1] ? casa : gc < gf || pen ? fora : null;
  const renda = x.humano || y.humano ? bilheteria(m, casa, x, y, comp, clima, vendido) : null;
  for (const [eu, ele2, meu] of [[x, y, "casa"], [y, x, "fora"]]) {
    depoisDaPartida(m, eu, jogo, meu, CLIMAS[clima].gasto);
    if (eu.humano) contasDoJogo(m, m.times[eu.id], eu, ele2, jogo, meu, { comp, rotulo, pen, v, renda });
    else m.clubes[eu.id].el = eu.elenco.map(curta);
  }
  contarHistoria(jogo, d, fatos);
  return { gc, gf, pen, v, f: resumir(jogo) };
}
var EXTENSO = ["", "", "", "três", "quatro", "cinco", "seis", "sete", "oito", "nove"];
function contarHistoria({ casa, fora, gc, gf, lances }, d, fatos) {
  const gols = /* @__PURE__ */ new Map();
  for (const l of lances) if (l.tipo === "gol") gols.set(l.id, { l, n: (gols.get(l.id)?.n ?? 0) + 1 });
  for (const { l, n } of gols.values()) if (n >= 3) {
    const meu = l.lado === "casa", [a, b] = meu ? [casa, fora] : [fora, casa], ganhou = meu ? gc > gf : gf > gc;
    fatos.push({ p: 3 + n, d, c: [a, b], txt: ganhou ? `${l.nome} faz ${EXTENSO[n]} gols na vitória ${com("do", a)} sobre ${com("o", b)}.` : `${l.nome} faz ${EXTENSO[n]} gols, mas ${com("o", a)} não vence ${com("o", b)}.` });
  }
  if (Math.abs(gc - gf) >= 5) fatos.push({ p: 4, d, c: [casa, fora], txt: `Goleada: ${nome(casa)} ${gc} x ${gf} ${nome(fora)}.` });
  for (const l of lances) if (l.tipo === "lesao" && l.semanas >= 6) {
    const id = l.lado === "casa" ? casa : fora;
    fatos.push({ p: 2 + l.semanas / 10, d, c: [id], lesao: true, txt: `${l.nome}, ${com("do", id)}, sofre ${LESOES[l.ferida - 1].nome} e fica ${l.semanas} semanas fora.` });
  }
}
var FALAS = {
  V3: ["Hoje foi aula. Pode mandar emoldurar.", "Quando encaixa, ninguém segura."],
  V: ["Ganhamos no detalhe e na vontade.", "Três pontos na conta. É isso que importa.", "O grupo entendeu o que eu pedi."],
  E: ["Empate com gosto de pouco. Dava para mais.", "Faltou capricho no último passe.", "Eles se fecharam bem, temos que reconhecer."],
  D3: ["Hoje não deu nada certo. A culpa é minha.", "Vamos esquecer este jogo e trabalhar."],
  D: ["Perdemos nos detalhes.", "O time correu, mas a bola não entrou.", "Preciso de mais opções no elenco, presidente."],
  P: ["Jogo de copa é isto. Agora é descansar a perna e a cabeça.", "Passamos. Bonito fica para a próxima."],
  N: ["Caímos de pé. Mas caímos.", "Mata-mata não perdoa."]
};
var CENAS = {
  V3: ["Vestiário com música até tarde. Deu tudo certo.", "Do primeiro lance ao último, um time só em campo."],
  V: ["Vestiário leve e três pontos na conta.", "Vitória no detalhe, das que valem no fim do ano.", "O time fez em campo o que treinou na semana."],
  E: ["Vestiário em silêncio. Dava para mais.", "Faltou capricho no último passe.", "O adversário se fechou bem, e o placar não saiu do lugar."],
  D3: ["Nada funcionou. A semana vai ser longa.", "Ninguém ligou o som no vestiário."],
  D: ["O jogo se perdeu nos detalhes.", "O time correu, mas a bola não entrou.", "Olhando para o banco, faltavam opções."],
  P: ["Vaga na mão. Bonito fica para a próxima.", "Classificação garantida e perna pesada."],
  N: ["Caiu de pé. Mas caiu.", "Mata-mata não perdoa."]
};
function bilheteria(m, casa, x, y, comp, clima, vendido) {
  const t = m.times[casa], d = divDe(m, casa), atracao = atracaoDoJogo(t, d, y.setores.geral, comp), tempo = CLIMAS[clima].publico, acaso = 0.93 + sorteio(m) * 0.14;
  const querem = Math.round((t ? publicoEsperado(t, atracao, (t.mods.publico ?? 1) * tempo) : TORCIDA_ESPERADA[d] * IDA * atracao * tempo) * acaso), publico = Math.min(t ? lugares(t) : lugaresDaMaquina(d, arquibancadaDe(m, casa)), querem);
  const total = publico * (t?.preco ?? ECON[d].ingresso), visitante = comp === "copa" ? Math.round(total * RENDA_DO_VISITANTE) : 0;
  return { publico, fora: querem - publico, total, visitante, vendido };
}
function contasDoJogo(m, t, eu, ele2, jogo, meu, { comp, rotulo, pen, v, renda }) {
  const casa = meu === "casa", gf = casa ? jogo.gc : jogo.gf, gs = casa ? jogo.gf : jogo.gc, res = gf > gs ? "V" : gf < gs ? "D" : "E", dif = Math.abs(gf - gs), decide = comp === "copa", passou = decide ? v === t.id : null, c = econ(t);
  let publico = 0, fora = 0, vendido = false;
  if (casa && !renda.vendido) {
    const campo = tem(t, "gramado");
    ({ publico, fora } = renda);
    guardarPublico(t, m.temporada, [m.semana, comp, ele2.id, publico, fora, lugares(t), t.preco, renda.total - renda.visitante, gf, gs, jogo.clima]);
    lancar(t, "Bilheteria", renda.total, "entra");
    lancar(t, "Parte do visitante na bilheteria", -renda.visitante, "sai");
    lancar(t, "Bares e lanchonete", publico * consumo(t), "entra");
    t.gramado = limitar(t.gramado - campo.desgaste + CLIMAS[jogo.clima].gramado * campo.chuva, 5, 100);
  } else {
    vendido = casa;
    lancar(t, "Viagem", -c.viagem, "sai");
    if (!casa) lancar(t, "Bilheteria: parte de visitante", renda.visitante, "entra");
  }
  if (decide) {
    lancar(t, "Cota da Copa do Brasil", COPA_PREMIO[m.copa.fase], "entra");
    if (passou && m.copa.fase === 6) lancar(t, "Título da Copa do Brasil", COPA_TITULO, "entra");
  }
  if (res === "V" && t.patrocinio?.vitoria) lancar(t, "Bônus por vitória", t.patrocinio.vitoria, "entra");
  mexerTorcida(t, (res === "V" ? 0.018 + 3e-3 * dif : res === "E" ? 2e-3 : -0.01 - 2e-3 * dif) - Math.max(0, t.preco / c.ingresso - 1.5) * 0.012);
  t.moral = limitar(t.moral + (res === "V" ? 4 : res === "E" ? 0 : -4) + (passou ? 3 : 0), 5, 100);
  marcaDoJogo(t, res, passou);
  const inj = injustica(eu.esc), fala = escolher(m, (t.tecnico.real ? CENAS : FALAS)[passou ? "P" : passou === false ? "N" : res === "E" ? "E" : res + (dif >= 3 ? 3 : "")]);
  t.rel.jogos.push({
    ...jogo,
    meu,
    res,
    fiz: gf,
    levei: gs,
    publico,
    ficaramFora: fora,
    vendido,
    // gc e gf continuam sendo os gols de quem jogou em casa e fora
    comp,
    nome: rotulo,
    rival: ele2.id,
    pen,
    passou,
    formacao: eu.esc.formacao,
    ids: eu.time.map((j) => j.id),
    fala,
    real: !!t.tecnico.real,
    dica: inj ? { banco: inj.banco.nome, titular: inj.titular.nome } : null
  });
  t.historico.push({ s: m.semana, comp, r: res, gf, gs, pen, passou, rival: ele2.id, casa: casa && !vendido, publico });
}
function jogarCopa(m, fatos) {
  const f = m.copa.fase, rotulo = `Copa do Brasil: ${COPA_FASES[f].toLowerCase()}`;
  for (const j of m.copa.jogos) Object.assign(j, disputar(m, j.casa, j.fora, { comp: "copa", rotulo, decide: true }, fatos));
  if (f >= 4) for (const j of m.copa.jogos) noticia(m, f === 6 ? `${nome(j.v)} é ${flexao("campeão", j.v)} da Copa do Brasil.` : `${nome(j.v)} está na ${COPA_FASES[f + 1].toLowerCase()} da Copa do Brasil.`, [j.v]);
  avancarCopa(m);
}
function jogarLigas(m, fatos) {
  const r = rodadaDa(m.semana);
  for (const k of LIGAS) {
    const lg = m.ligas[k];
    lg.ultima = [];
    for (const [a, b] of rodadas(lg)[r - 1]) {
      const { gc, gf, f } = disputar(m, a, b, { comp: "liga", rotulo: `${nomeDaLiga(k)}: rodada ${r}` }, fatos);
      anotar(lg.tab, a, b, gc, gf);
      lg.ultima.push([a, b, gc, gf, f]);
    }
    lg.rodada = r;
    for (const t of Object.values(m.times)) if (lg.tab[t.id]) t.forma = lg.tab[t.id].forma;
  }
}
function jogarMata(m, fatos) {
  for (const volta2 of [false, true]) for (const d of ["B", "C", "D"]) for (const c of m.mata[d]) {
    const [casa, fora] = volta2 ? [c.melhor, c.pior] : [c.pior, c.melhor], { gc, gf, f } = disputar(m, casa, fora, { comp: "mata", rotulo: `Mata-mata do acesso: ${volta2 ? "volta" : "ida"}` }, fatos);
    c.jogos.push({ casa, fora, gc, gf, f });
  }
}
function contasDaSemana(m, t) {
  const c = econ(t);
  if (m.semana < SEMANAS) lancar(t, "Cota de TV", cotaDeTV(t) / RODADAS, "entra");
  if (t.patrocinio) lancar(t, t.patrocinio.nome, t.patrocinio.semana, "entra");
  semanaDasCamisas(m, t);
  for (const s2 of t.semanais) {
    lancar(t, s2.nome, s2.valor, s2.valor > 0 ? "entra" : "sai");
    s2.semanas--;
  }
  t.semanais = t.semanais.filter((s2) => s2.semanas > 0);
  for (const x of t.emprestimos) {
    lancar(t, `Parcela: ${x.nome}`, -x.parcela, "banco");
    x.restam--;
  }
  t.emprestimos = t.emprestimos.filter((x) => x.restam > 0);
  lancar(t, "Salários dos jogadores", -folha(t), "sai");
  lancar(t, "Salário do técnico", -t.tecnico.salario, "sai");
  lancar(t, "Comissão técnica", -custoDaComissao(t), "sai");
  if (t.seguro > 0) {
    t.seguro--;
    lancar(t, "Seguro pagou salários", t.elenco.reduce((x, j) => x + (j.lesao ? j.salario : 0), 0), "entra");
  }
  lancar(t, "Manutenção do estádio", -custoDoEstadio(t), "sai");
  lancar(t, "Arquibancada alugada", -assentos(t).aluguel, "sai");
  lancar(t, "Centro de treinamento", -custoDoCT(t), "sai");
  lancar(t, "Escritório", -c.escritorio, "sai");
  semanaDaBase(m, t);
  semanaDaMarca(t);
  t.gramado = Math.min(100, t.gramado + tem(t, "gramado").volta);
  semanaDasObras(m, t);
  if (t.caixa < 0) lancar(t, "Juros do banco", t.caixa * 0.03, "sai");
}
var semanas = (n) => n === 1 ? "1 semana" : `${n} semanas`;
function semanaDoElenco(m, t) {
  const ef = efeitos(t), b = [], poe = (bom, txt) => b.push({ bom, txt }), gols = {};
  const corta = (x) => x.sem > x.semanas ? ` Sem o médico, seriam ${x.sem}.` : "";
  for (const u of t.rel.jogos) for (const l of u.lances) if (l.lado === u.meu) {
    if (l.tipo === "gol") gols[l.id] = (gols[l.id] ?? 0) + 1;
    if (l.tipo === "lesao") poe(false, `${l.nome}${l.outra ? " sentiu de novo" : ""}: ${LESOES[l.ferida - 1].nome}, ${semanas(l.semanas)} fora.${corta(l)}`);
  }
  const prox = m.semana + 1, vem = prox > SEMANAS ? 0 : (rodadaDa(prox) ? 1 : 0) + (faseDaCopa(prox) >= 0 && jogoNaCopa(m, t.id) ? 1 : 0), jogaram = new Set(t.rel.jogos.flatMap((u) => u.ids)), quem = t.elenco.filter((j) => jogaram.has(j.id) && !j.lesao);
  const grupo = quem.length ? quem : t.elenco.filter((j) => !j.lesao), media2 = () => {
    const v = grupo.filter((j) => !j.lesao);
    return Math.round(v.reduce((s2, j) => s2 + j.energia, 0) / Math.max(1, v.length));
  };
  const antes = media2(), plano = planoDaSemana(t, quem.length ? antes : 100, vem);
  for (const j of t.elenco) {
    const h = semanaDoCorpo(m, j, ef, { energia: plano.energia });
    if (h?.tipo === "treino") poe(false, `${j.nome} ${h.outra ? "sentiu de novo no treino" : "se machucou no treino"}: ${lesaoDe(j).nome}, ${semanas(h.semanas)} fora.${corta(h)}`);
    if (h?.tipo === "voltou") poe(!h.perdeu, `${j.nome} está recuperado: ${h.lesao}.${h.perdeu ? ` Voltou mais fraco: ${h.perdeu} de força a menos.` : ""}`);
    if (h?.tipo === "evoluiu") poe(true, `${j.nome} evoluiu nos treinos: força de ${h.de} para ${h.para}.`);
    const d = mudarFase(m, j, gols[j.id]);
    if (d > 0 && j.fase === 2) poe(true, `${j.nome} vive grande fase.`);
    if (d < 0 && j.fase === -2) poe(false, `${j.nome} caiu de rendimento.`);
  }
  for (const u of t.rel.jogos) delete u.ids;
  t.treino = plano;
  t.rel.boletim = b;
  t.rel.treino = { carga: plano.carga, dois: !!plano.dois, jogou: quem.length > 0, antes, depois: media2(), forca: plano.forca };
}
var DEMITE = { derrotas: 0.35, embaixo: 0.14 };
var PARADO = { cura: 0, sequela: 0, evita: 0, recaida: 0, volta: 0, energia: 0, folego: 0, jovem: 0, luva: 0 };
function semanaDosOutros(m, fatos) {
  const naA = classificar(m.ligas.A.tab);
  const sozinho = (l) => {
    const j = ficha(l);
    semanaDoCorpo(m, j, PARADO, { treina: false });
    return curta(j);
  };
  for (const [id, c] of Object.entries(m.clubes)) {
    const ef = COMISSAO_DA_MAQUINA[c.div], el = c.el.map(ficha), tab = m.ligas[ligaDe(m, id)]?.tab[id];
    for (const j of el) {
      const h = semanaDoCorpo(m, j, ef);
      if (h?.tipo === "treino" && h.semanas >= 6) fatos.push({ p: 2 + h.semanas / 10, d: c.div, c: [id], lesao: true, txt: `${j.nome}, ${com("do", id)}, se machuca no treino: ${lesaoDe(j).nome}, ${semanas(h.semanas)} fora.` });
    }
    c.el = el.map(curta);
    m.fase[id] = Math.round(limitar((m.fase[id] ?? 0) * 0.96 + normal(m, 0, 0.5), -5, 5) * 10) / 10;
    const n = /D*$/.exec(tab?.forma ?? "")[0].length, pos = naA.indexOf(id) + 1, risco = n >= 3 ? DEMITE.derrotas : n && c.prof && m.semana > 6 && pos > 16 ? DEMITE.embaixo : 0;
    if (risco && m.semana > 4 && m.semana < SEMANAS - 2 && (c.tec ?? 0) - (c.tecAno ?? 0) < 2 && chance(m, risco)) {
      const [sai, entra] = c.prof ? trocarTecnico(m, id) : [];
      c.tec = (c.tec ?? 0) + 1;
      m.fase[id] = Math.round(limitar(m.fase[id] + entre(m, 0.5, 2.5), -3, 4) * 10) / 10;
      const troca = entra ? `troca ${sai.nome} por ${entra.nome}` : "troca de técnico";
      fatos.push({ p: 3, d: c.div, c: [id], txt: n >= 3 ? `${nome(id)} ${troca} depois de ${EXTENSO[n] ?? n} derrotas seguidas.` : `Em ${pos}º lugar, ${com("o", id)} ${troca}.` });
    }
  }
  m.livres = m.livres.map(sozinho);
  for (const l of m.mercado.lotes) if (l.livre) l.livre = sozinho(l.livre);
}
function publicar(m, fatos) {
  const minhas = new Set(Object.values(m.times).map((t) => t.div)), peso2 = (f) => f.p + (minhas.has(f.d) ? 4 : f.d === "A" ? 1 : 0);
  let lesoes = 0;
  for (const f of fatos.sort((a, b) => peso2(b) - peso2(a)).filter((x) => !x.lesao || ++lesoes < 3).slice(0, 5).reverse()) noticia(m, f.txt, f.c);
}
function despedidas(m) {
  const v = [];
  for (const t of Object.values(m.times)) for (const j of t.elenco) if (vaiParar(m, j)) {
    v.push([j.nome, Math.floor(j.idade), t.id, j.forca]);
    avisar(m, t.id, null, `${j.nome}, ${Math.floor(j.idade)} anos, avisou que para de jogar no fim do ano.`);
  }
  for (const [id, c] of Object.entries(m.clubes)) for (const j of c.el.map(ficha)) if (vaiParar(m, j)) v.push([j.nome, Math.floor(j.idade), id, j.forca]);
  tirarQuemPara(m);
  if (!v.length) return;
  const maiores = v.sort((a, b) => b[3] - a[3]).slice(0, 4);
  noticia(m, `${v.length === 1 ? "Um jogador avisa que para" : `${v.length} jogadores avisam que param`} no fim do ano. Entre eles, ${maiores.map((x) => `${x[0]}, ${com("do", x[2])} (${x[1]} anos)`).join("; ")}.`, [...new Set(maiores.map((x) => x[2]))]);
}
function virarSemana(m) {
  const times = Object.values(m.times), ano = m.temporada, semana = m.semana, fatos = [];
  for (const p of m.presidentes) if (p.clube && !m.times[p.clube].pronto) p.faltas++;
  for (const t of times) {
    if (!t.patrocinio) t.patrocinio = t.ofertas[0];
    if (t.meta === null) escolherMeta(t, 0);
    const previsto = preverCaixa(m, t).semanas[0].caixa, mesa = fecharMesa(m, t);
    t.rel = { id: agora(m), ano, semana, div: t.div, jogos: [], extrato: [], fimDeTemporada: null, previsto, mesa };
  }
  virarMercado(m);
  if (semana === SEMANAS) jogarMata(m, fatos);
  else {
    if (faseDaCopa(semana) >= 0) jogarCopa(m, fatos);
    jogarLigas(m, fatos);
  }
  const pos = Object.fromEntries(LIGAS.map((k) => [k, classificar(m.ligas[k].tab)]));
  for (const t of times) {
    contasDaSemana(m, t);
    t.moral = Math.round((t.moral + (moralAlvo(t.tecnico) - t.moral) * 0.14) * 10) / 10;
    semanaDoElenco(m, t);
    t.rel.pos = pos[ligaDe(m, t.id)].indexOf(t.id) + 1;
    t.rel.conselho = semanaNoConselho(m, t, t.rel.jogos, t.rel.pos);
    const h = t.historico.filter((x) => x.s === semana);
    for (const x of h) x.pos = t.rel.pos;
    (t.caixas ??= []).push(t.caixa);
    if (t.caixas.length > SEMANAS) t.caixas.shift();
  }
  semanaDosOutros(m, fatos);
  if (semana < SEMANAS) {
    socorrer(m, fatos);
    negociarEntreSi(m, fatos);
  }
  publicar(m, fatos);
  if (semana === SEMANAS - 1) m.mata = montarMata(pos);
  if (semana === SEMANAS) virarTemporada(m);
  for (const t of times) {
    t.rel.extrato = t.extrato;
    t.rel.saldo = t.extrato.reduce((s2, x) => s2 + x.valor, 0);
    t.rel.caixa = t.caixa;
    t.rel.avisos = t.avisos.filter((x) => x.s === t.rel.id);
  }
  if (semana < SEMANAS) m.semana++;
  if (m.semana === DESPEDIDA) despedidas(m);
  for (const t of times) if (t.caixa < ECON[t.div].falencia) perderClube(m, t, "falencia");
  else if (t.conselho <= 0) perderClube(m, t, "demissao");
  if (m.semana === 1) {
    renovarLivres(m);
    abrirLotes(m);
  } else abrirMercado(m);
  for (const t of Object.values(m.times)) {
    prepararMesa(m, t);
    relatar(m, t, true);
  }
}
function virar(m) {
  const antes = JSON.stringify(m);
  for (let k = 1; ; k++) {
    try {
      virarSemana(m);
      return m;
    } catch (e) {
      if (k > 3) throw e;
      m = JSON.parse(antes);
      m.rng = m.rng + 7919 * k | 0;
    }
  }
}
var publicoDoElenco = (m, j, extra) => ({ id: j.id, nome: j.nome, pos: j.pos, idade: j.idade, forca: j.forca, fim: j.fim, pot: j.pot, origem: origemDe(j), valor: valorDe(j, m.temporada), jogos: j.jogos, gols: j.gols, ass: j.ass, ...j.lesao ? { lesao: j.lesao, tipo: j.tipo } : {}, ...j.suspenso ? { suspenso: 1 } : {}, ...avisouQuePara(m, j) ? { para: true } : {}, ...extra });
var quemTreina = (m, id) => {
  const x = comando(m, id);
  return x && { id: x.id, nome: x.nome, nasc: x.nasc ?? null, olho: x.olho, tatica: x.tatica, motivacao: x.motivacao, base: x.base, estilo: x.estilo };
};
function verClube(m, id) {
  const t = Object.hasOwn(m.times, id) && m.times[id], c = Object.hasOwn(m.clubes, id) && m.clubes[id];
  if (!t && !c) return null;
  const el = t ? t.elenco : c.el.map(ficha), tit = t ? [] : equipe(m, id).time.map((j) => j.id), lotes = new Set(m.mercado.lotes.map((l) => l.jog));
  return { id, div: divDe(m, id), presidente: t ? presidente(m, t.pres).nome : null, humano: !!t, lugares: t ? lugares(t) : null, marca: t ? Math.round(t.marca) : null, arquibancada: arquibancadaDe(m, id), tecnico: quemTreina(m, id), elenco: [...el].sort((a, b) => b.forca - a.forca).map((j) => publicoDoElenco(m, j, { titular: tit.includes(j.id), leilao: lotes.has(j.id), emp: j.emp ?? null, vitrine: !!j.vitrine })) };
}
var foraDoCampo = (m, t) => ({
  estrutura: t.estrutura,
  obras: t.obras,
  naoConstroi: Object.fromEntries(OBRAS.map((o) => [o.id, porQueNaoConstroi(m, t, o.id)])),
  estadio: { ...assentos(t), procura: Math.round(t.torcida * IDA * embalo(t)), espaco: espacoParaCrescer(t), empurrao: empurrao(t), custo: custoDoEstadio(t), ct: custoDoCT(t) },
  base: { verba: t.base.verba, garotos: t.base.garotos.map((l) => {
    const j = ficha(l);
    return { id: j.id, nome: j.nome, pos: j.pos, idade: j.idade, forca: j.forca, pot: j.pot, salario: salarioDeGaroto(l), nao: porQueNaoSobe(m, t, j.id) };
  }).sort((a, b) => b.pot - a.pot) },
  marca: { valor: t.marca, alvo: alvoDaMarca(t), normal: marcaNormal(t), patrocinio: pesoNoPatrocinio(t), camisa: pesoNaCamisa(t), comunicacao: t.comunicacao },
  naoMudaVerba: porQueNaoMudaVerba(m, t),
  campanhas: listaDeCampanhas(m, t),
  camisa: t.camisa,
  novaCamisa: { nao: porQueNaoLanca(m, t), procura: procuraDaCamisa(t, m.semana), referencia: econ(t).camisa },
  remessa: t.camisa && { nao: porQueNaoRepoe(m, t), peca: custoDaRemessa(t), procura: faltaVender(m, t) }
});
var artilharia = (m, d, n = 10) => Object.values(m.gols[d]).sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1)).slice(0, n).map(([gols, quem, clube]) => ({ gols, nome: quem, clube }));
function visao(m, pid) {
  const p = presidente(m, pid), t = m.times[p?.clube] ?? null, semanas2 = Math.max(0, SEMANAS - m.semana);
  const v = {
    versao: m.versao,
    modo: m.modo,
    temporada: m.temporada,
    semana: m.semana,
    agora: agora(m),
    presidente: { id: p.id, nome: p.nome, escada: p.escada, carreira: p.carreira, saida: p.saida },
    eu: null,
    vagos: t ? null : clubesVagos(m, pid),
    presidentes: m.presidentes.filter((x) => x.clube).map((x) => ({ id: x.id, nome: x.nome, clube: x.clube, div: divDe(m, x.clube), pos: posicao(m, x.clube), pronto: m.times[x.clube].pronto, sumido: sumiu(x), jogos: m.times[x.clube].historico.filter((h) => h.s === m.semana - 1) })),
    semClube: [],
    // ninguém espera quem está sem clube; as páginas de antes ainda leem este campo
    ligas: m.ligas,
    copa: m.copa,
    mata: m.mata,
    noticias: m.noticias,
    historia: m.historia,
    artilheiros: Object.fromEntries(DIVS.map((d) => [d, artilharia(m, d)]))
  };
  if (!t) return v;
  const esc = escalar(t.tecnico, t.elenco), titulares = esc.time.map((x) => x.j.id), lotes = new Map(m.mercado.lotes.map((l) => [l.jog, l.id]));
  const verLote = (l) => {
    const j = jogadorDoLote(m, l), meu = l.de === t.id, minha = l.ofertas[t.id] ?? null;
    return j && { id: l.id, j: publicoDoElenco(m, j, { salario: pedidaSalarial(j) }), de: l.de, min: l.min, faltam: l.ate - agora(m), meu, minha, humano: !meu && !!m.times[l.de], chegaram: meu ? Object.keys(l.ofertas).length : null, nao: meu || minha ? null : porQueNaoOferta(m, t, l), palpite: meu || minha ? null : palpiteNoLeilao(m, t, l, j) };
  };
  const previsao = preverCaixa(m, t), dura = previsao.furo === null ? null : previsao.furo - m.semana;
  v.eu = {
    id: t.id,
    div: t.div,
    pos: posicao(m, t.id),
    caixa: t.caixa,
    livre: livreEmCaixa(m, t),
    reservado: reservado(m, t),
    torcida: t.torcida,
    moral: t.moral,
    gramado: t.gramado,
    preco: t.preco,
    conselho: t.conselho,
    forma: t.forma,
    pronto: t.pronto,
    agenda: { usadas: t.agenda.usadas, total: agendaTotal(t), preco: temAgenda(t, "preco"), contratos: temAgenda(t, "contratos") },
    assuntos: t.assuntos.map((a) => assunto(m, t, a)),
    iniciativas: iniciativas(m, t),
    imprevisto: verImprevisto(t, m),
    jogos: jogosDaSemana(m, t.id).map((j) => ({ ...j, faltam: desfalques(m, j.rival), tecnico: comando(m, j.rival)?.nome ?? null, arquibancada: arquibancadaDe(m, j.casa ? t.id : j.rival) })),
    comissao: Object.fromEntries(Object.entries(t.comissao).map(([k, x]) => [k, x && { ...x, multa: multaDoMembro(x) }])),
    olheiro: ver(m, t, (j, mais) => publicoDoElenco(m, j, mais)),
    profissionais: listaDaComissao(m, t),
    treino: t.treino,
    seguro: t.seguro,
    tecnico: { ...t.tecnico, multa: multaDoTecnico(t) },
    formacao: esc.formacao,
    titulares,
    fora: desfalques(m, t.id),
    pede: setorFraco(esc),
    tecnicos: listaDeTecnicos(m, t),
    patrocinio: t.patrocinio,
    ofertas: t.patrocinio ? null : t.ofertas,
    meta: t.meta === null ? null : METAS[t.div][t.meta],
    metas: t.meta === null ? METAS[t.div] : null,
    banco: linhasDoBanco(m, t),
    emprestimos: t.emprestimos.map((x) => ({ ...x, quitar: paraQuitar(x), alongado: alongado(x) })),
    previsao,
    financas: { ...indicadores(t, semanas2), dura, rotina: rotina(t), lugares: lugares(t), consumo: consumo(t), referencia: econ(t).ingresso, falencia: econ(t).falencia, folha$: folha(t), semanas: semanas2 },
    semanais: t.semanais,
    extrato: t.extrato,
    caixas: t.caixas ?? [],
    historico: t.historico,
    plateia: t.plateia,
    elenco: t.elenco.map((j) => ({ ...j, origem: origemDe(j), valor: valorDe(j, m.temporada), renova: j.fim === m.temporada && !j.emp ? { ...proposta(t, j, m.temporada), nao: porQueNaoRenova(m, t, j) } : null, lote: lotes.get(j.id) ?? null, naoVende: porQueNaoVende(m, t, j), chances: chances(m, t, j), naoSai: porQueNaoSai(m, t, j), rescisao: custoDispensa(m, j), para: avisouQuePara(m, j), risco: chanceDeParar(j) })),
    saidas: verSaidas(m, t),
    cedidos: t.cedidos.map((c) => {
      const l = m.clubes[c.para]?.el.find((x) => x[0] === c.id), j = l && ficha(l);
      return j && { nome: j.nome, pos: j.pos, forca: j.forca, para: c.para, jogos: j.jogos, gols: j.gols, lesao: j.lesao, tipo: j.tipo };
    }).filter(Boolean),
    ...foraDoCampo(m, t),
    rel: t.rel && t.visto < agora(m) ? t.rel : null,
    avisos: t.avisos.filter((x) => x.s >= agora(m) - 2)
  };
  v.lotes = m.mercado.lotes.map(verLote).filter(Boolean);
  v.livres = m.livres.map(ficha).map((j) => publicoDoElenco(m, j, { luvas: luvasDe(j, m.temporada), salario: pedidaSalarial(j), nao: porQueNaoAssina(m, t, j) })).sort((a, b) => !!a.nao - !!b.nao || b.forca - a.forca).slice(0, 40);
  v.propostas = m.mercado.propostas.filter((x) => x.de === t.id || x.para === t.id).map((x) => {
    const a = achar(m, x.jog);
    return a && { id: x.id, j: publicoDoElenco(m, a.j), de: x.de, para: x.para, tipo: x.tipo, valor: x.valor, estado: x.estado, pede: x.pede, faltam: x.ate - agora(m), minha: x.de === t.id, humano: !!m.times[x.de === t.id ? x.para : x.de], palpite: opinar(m, t, x, a.j) };
  }).filter(Boolean);
  return v;
}
var procurar2 = (m, pid, filtro) => {
  const t = timeDe(m, pid);
  return t ? procurar(m, t, filtro ?? {}).map((j) => ({ ...j, pede: palpite(m, t, j.clube, j, "compra") })) : [];
};
function negociacao(m, pid, jog) {
  const t = timeDe(m, pid), a = t && achar(m, jog);
  if (!a) return null;
  return { j: publicoDoElenco(m, a.j, { salario: a.j.salario ?? pedidaSalarial(a.j) }), clube: a.clube, humano: a.humano, valor: valorDe(a.j, m.temporada), aluguel: taxaDeAluguel(a.j, m.temporada), naoCompra: porQueNaoPropor(m, t, a, "compra", 0), naoAluga: porQueNaoPropor(m, t, a, "aluguel", 0), livre: livreEmCaixa(m, t), palpite: { compra: palpite(m, t, a.clube, a.j, "compra"), aluguel: palpite(m, t, a.clube, a.j, "aluguel") } };
}

// src/motor/migrar.js
var RECADO = /^(.+) é seu(?:, vindo d[oa] (.+))?, por R\$ ([\d.,]+)( mil| mi)?\.$/;
function historiaDeAntes(m, t, j) {
  const comeco = agora({ ...m, semana: 1 }), h = comHistoria(m, j, j.emp ? "aluguel" : "registro", { de: j.emp ?? null, sal: null }).h;
  h.ja = [0, 0, 0];
  if (j.desde === void 0 || j.emp) {
    if (j.antes) h.ja = [0, j.antes, 0];
    h.s = null;
    return;
  }
  h.s = j.desde;
  if (j.desde > comeco) {
    h.ja = [j.jogos, j.gols, j.ass];
    h.falta = agora(m);
  }
  if (j.salario === pedidaSalarial(j)) h.sal = j.salario;
  const r = t.avisos.filter((a) => a.s === j.desde).map((a) => RECADO.exec(a.txt)).find((x) => x?.[1] === j.nome);
  if (!r) return;
  const de = r[2] ? IDS.find((i) => nome(i) === r[2]) ?? null : null;
  Object.assign(h, { via: r[2] ? "compra" : "luvas", de, pago: Math.round(+r[3].replaceAll(".", "").replace(",", ".") * ({ " mil": 1e3, " mi": 1e6 }[r[4]] ?? 1)) });
}
var guardarFora = (m, dono, j) => {
  dono.memoria[j.id] = { ...comHistoria(m, { ...j }, "registro", { sal: null }).h, s: null, falta: agora(m) };
};
var PASSOS = {
  4(m) {
    montarBancos(m);
    m.versao = 5;
  },
  // os clubes da Série A ganham técnicos de verdade
  5(m) {
    const linhas = [...Object.values(m.clubes).flatMap((c) => c.el), ...m.livres, ...m.mercado.lotes.map((l) => l.livre).filter(Boolean)], fichas = Object.values(m.times).flatMap((t) => t.elenco);
    marcarDeNovo(m, [...linhas.map((l) => [l[0], l[1], l[2], l[4]]), ...fichas.map((j) => [j.id, j.nome, j.pos, j.idade])].filter((x) => x[0] < PRIMEIRO_REAL).map(([, nome2, pos, idade]) => [nome2, SETOR[pos], m.temporada - idade]));
    m.versao = 6;
  },
  6(m) {
    for (const t of Object.values(m.times)) {
      Object.assign(t, { estrutura: { ...semEstrutura(), arquibancada: ARQUIBANCADA_COMUM[t.div] }, obras: [], marca: MARCA[t.div], comunicacao: 0, campanhas: {}, camisa: null });
      novaBase(m, t);
    }
    m.versao = 7;
  },
  7(m) {
    for (const t of Object.values(m.times)) {
      t.comissao.olheiro = null;
      t.olheiro = novoRelatorio();
      avisar(m, t.id, true, "Abriu uma vaga no clube: olheiro. Ele indica quem trazer, quem vender e por quanto. Veja no Mercado.");
    }
    m.versao = 8;
  },
  8(m) {
    m.versao = 9;
  },
  // casa e fora: mudou só o que cada presidente recebe
  9(m) {
    for (const t of Object.values(m.times)) {
      t.memoria = {};
      for (const j of t.elenco) historiaDeAntes(m, t, j);
    }
    for (const t of Object.values(m.times)) {
      for (const j of t.elenco) if (j.emp && m.times[j.emp]) guardarFora(m, m.times[j.emp], j);
      for (const c of t.cedidos) {
        const l = m.clubes[c.para]?.el.find((x) => x[0] === c.id);
        if (l) guardarFora(m, t, { ...ficha(l), salario: c.salario });
      }
    }
    m.versao = 10;
  },
  // Só a regra mudou: o assunto sem resposta segue a alternativa incerta. A versão sobe para a página da liga pedir para recarregar.
  10(m) {
    m.versao = 11;
  },
  11(m) {
    for (const t of Object.values(m.times)) publicoDeAntes(m, t);
    m.versao = 12;
  },
  // o público de cada jogo em casa
  12(m) {
    m.versao = 13;
  },
  // pagar parte de um empréstimo: página e servidor precisam ser da mesma versão
  13(m) {
    m.versao = 14;
  },
  // diminuir a parcela de um empréstimo
  14(m) {
    for (const t of Object.values(m.times)) t.saidas = t.elenco.flatMap((j) => {
      const l = m.mercado.lotes.find((x2) => x2.de === t.id && x2.jog === j.id), x = { jog: j.id, nome: j.nome, s: null };
      return l ? [{ ...x, tipo: "venda", min: l.min }] : j.vitrine ? [{ ...x, tipo: "aluguel" }] : [];
    });
    m.versao = 15;
  },
  15(m) {
    for (const t of Object.values(m.times)) t.agenda.total = agendaDa(m.semana);
    m.versao = 16;
  }
  // agenda maior na preparação: vale já para quem está nela
};
function migrar(m) {
  while (m && Object.hasOwn(PASSOS, m.versao)) PASSOS[m.versao](m);
  return m;
}

// servidor/liga.js
var BASE2 = "/online/bola-e-boleto";
var ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var CODIGO_RE = /^[A-HJ-NP-Z2-9]{4}$/;
var HORA = 3600 * 1e3;
var DIA = 24 * HORA;
var MAXIMO = 12;
var MINIMO2 = 2;
var VAZIAS_ATE_PAUSAR = 5;
var ESPERA_EXPIRA = 7 * DIA;
var PAUSADA_EXPIRA = 90 * DIA;
var PEDIDOS_POR_MINUTO = 120;
var MAX_BYTES = 2048;
var CLUBES2 = new Set(inicial("D"));
var json = (obj, status = 200, extra = {}) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });
function origemPermitida(req, url) {
  const o = req.headers.get("Origin");
  if (!o) return false;
  try {
    const h = new URL(o).hostname;
    return h === url.hostname || h === "localhost" || h === "127.0.0.1";
  } catch {
    return false;
  }
}
var cors = (req, url) => origemPermitida(req, url) ? { "access-control-allow-origin": req.headers.get("Origin"), "access-control-allow-credentials": "true", vary: "Origin" } : {};
async function sha256Hex(texto) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
}
async function contaAtual(req, env) {
  if (!env.DB) return null;
  const m = /(?:^|; )qg_sessao=([0-9a-f]{64})/.exec(req.headers.get("cookie") || "");
  if (!m) return null;
  let linha;
  try {
    linha = await env.DB.prepare("SELECT c.id, c.apelido, s.expira_em FROM sessoes s JOIN contas c ON c.id = s.conta_id WHERE s.token_hash = ?").bind(await sha256Hex(m[1])).first();
  } catch {
    return null;
  }
  return linha && linha.expira_em >= Math.floor(Date.now() / 1e3) ? { id: linha.id, apelido: linha.apelido } : null;
}
var erros = /* @__PURE__ */ new Map();
var ERROS_POR_MINUTO = 20;
function tentouDemais(id, errou) {
  const t = Date.now();
  let r = erros.get(id);
  if (r && t - r.t > 6e4) {
    erros.delete(id);
    r = null;
  }
  if (errou) {
    if (erros.size > 2e3) erros.clear();
    if (r) r.n++;
    else erros.set(id, r = { t, n: 1 });
  }
  return !!r && r.n >= ERROS_POR_MINUTO;
}
var codigoNovo = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (x) => ALFABETO[x % ALFABETO.length]).join("");
async function fetchBola(req, env) {
  const url = new URL(req.url), c = cors(req, url), dizer = (o, s2 = 200) => json(o, s2, c), rota = url.pathname.startsWith(BASE2) ? url.pathname.slice(BASE2.length) : "", post = req.method === "POST";
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...c, "access-control-allow-methods": "GET, POST", "access-control-allow-headers": "content-type" } });
  if (rota === "/saude") return dizer({ ok: true, banco: !!env.DB, versao: VERSAO });
  if (!post && req.method !== "GET") return dizer({ erro: "Pedido recusado." }, 405);
  if (post && !origemPermitida(req, url)) return dizer({ erro: "Pedido recusado." }, 403);
  const m = /^\/liga\/([A-Z0-9]{4})(\/[a-z0-9/-]{1,60})?$/.exec(rota), nova = rota === "/nova" && post;
  if (!nova && !(m && CODIGO_RE.test(m[1]))) return dizer({ erro: "Esta liga não existe.", sumiu: true }, 404);
  const conta = await contaAtual(req, env);
  if (!conta) return dizer({ erro: "Entre na sua conta do queres.games." }, 401);
  let corpo = null;
  if (post) {
    const t = +(req.headers.get("content-length") ?? 0) > MAX_BYTES ? "" : await req.text();
    try {
      corpo = t.length <= MAX_BYTES ? JSON.parse(t) : null;
    } catch {
    }
    if (!corpo || typeof corpo !== "object") return dizer({ erro: "Pedido inválido." }, 400);
  }
  const falar = (codigo, caminho) => env.LIGAS_BB.get(env.LIGAS_BB.idFromName(codigo)).fetch(req.url, { method: "POST", body: JSON.stringify({ codigo, conta, post, caminho, busca: Object.fromEntries(url.searchParams), corpo }) });
  if (!nova && tentouDemais(conta.id)) return dizer({ erro: "Muitos códigos errados. Espere um minuto e confira o código." }, 429);
  let r;
  if (nova) {
    for (let i = 0; i < 6; i++) {
      r = await falar(codigoNovo(), "/criar");
      if (r.status !== 409) break;
    }
  } else {
    r = await falar(m[1], m[2] ?? "");
    if (r.status === 404 && !m[2]) tentouDemais(conta.id, true);
  }
  return new Response(r.body, { status: r.status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...c } });
}
var SO_LER = /* @__PURE__ */ new Set(["", "/resumo", "/procurar"]);
var umDe = (v, lista4, padrao) => lista4.includes(v) ? v : padrao;
var LigaBola = class {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env ?? {};
    this.l = void 0;
    this.m = null;
    this.ritmo = /* @__PURE__ */ new Map();
  }
  get rodada() {
    return +this.env.RODADA_MS || DIA;
  }
  // a variável só existe nos testes
  agora() {
    return Date.now();
  }
  async carregar() {
    if (this.l !== void 0) return;
    const x = await this.ctx.storage.get(["liga", "mundo"]);
    if (this.l === void 0) {
      this.l = x.get("liga") ?? null;
      this.m = x.has("mundo") ? migrar(JSON.parse(x.get("mundo"))) : null;
    }
  }
  esquecer() {
    this.l = void 0;
    this.m = null;
  }
  // a memória pode ter ficado pela metade: na próxima vez, lê do disco
  async gravar() {
    const l = this.l, alvo = l.estado === "jogo" ? l.prazo : l.estado === "espera" ? l.criada + ESPERA_EXPIRA : l.parou + PAUSADA_EXPIRA, mudou = alvo !== l.alarme;
    l.alarme = alvo;
    const g = this.ctx.storage.put(this.m ? { liga: l, mundo: JSON.stringify(this.m) } : { liga: l });
    if (mudou) await this.ctx.storage.setAlarm(alvo);
    await g;
  }
  async apagar() {
    this.l = null;
    this.m = null;
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }
  virar(prazoAcabou) {
    const l = this.l;
    this.m = virar(this.m);
    l.v++;
    l.vazias = prazoAcabou && !l.mexeram ? l.vazias + 1 : 0;
    l.mexeram = false;
    if (l.vazias >= VAZIAS_ATE_PAUSAR) {
      l.estado = "pausada";
      l.prazo = null;
      l.parou = this.agora();
    } else l.prazo = this.agora() + this.rodada;
  }
  async alarm() {
    await this.carregar();
    const l = this.l;
    if (!l) return;
    if (l.estado !== "jogo") {
      if (this.agora() >= l.alarme - 1e3) await this.apagar();
      else await this.ctx.storage.setAlarm(l.alarme);
      return;
    }
    try {
      if (this.agora() >= l.prazo - 1e3) this.virar(true);
      else l.alarme = null;
      await this.gravar();
    } catch (e) {
      this.esquecer();
      throw e;
    }
  }
  async fetch(req) {
    const p = await req.json();
    await this.carregar();
    try {
      const [obj, status] = await this.atender(p);
      return json({ versao: VERSAO, ...obj }, status ?? 200);
    } catch (e) {
      console.error("liga", p.codigo, p.caminho, e?.stack ?? e);
      this.esquecer();
      return json({ erro: "O servidor tropeçou. Tente de novo." }, 500);
    }
  }
  depressaDemais(id) {
    const t = this.agora(), r = this.ritmo.get(id);
    if (!r || t - r.t > 6e4) {
      this.ritmo.set(id, { t, n: 1 });
      return false;
    }
    return ++r.n > PEDIDOS_POR_MINUTO;
  }
  ver(conta) {
    const l = this.l, eu = l.gente.find((g) => g.conta === conta.id), clubeDe = (g) => this.m ? presidente(this.m, g.pid)?.clube ?? null : g.clube;
    const r = { codigo: l.codigo, estado: l.estado, v: l.v, agora: this.agora(), prazo: l.prazo, membro: !!eu, presidentes: l.gente.map((g) => ({ apelido: g.apelido, clube: clubeDe(g), dono: g.conta === l.dono, eu: g === eu })) };
    if (this.m) Object.assign(r, { temporada: this.m.temporada, semana: this.m.semana });
    if (l.estado === "jogo") {
      if (eu) r.visao = visao(this.m, eu.pid);
      else r.vagos = l.gente.length < MAXIMO ? clubesVagos(this.m, null) : [];
    } else if (!eu) r.vagos = [];
    return r;
  }
  async atender({ codigo, conta, post, caminho, busca, corpo }) {
    if (this.depressaDemais(conta.id)) return [{ erro: "Muitos pedidos em pouco tempo. Espere um minuto." }, 429];
    if (caminho === "/criar") {
      if (this.l) return [{ erro: "código em uso" }, 409];
      const t = this.agora();
      this.l = { codigo, estado: "espera", v: 1, dono: conta.id, criada: t, parou: null, prazo: null, alarme: null, vazias: 0, mexeram: false, pids: 1, gente: [{ conta: conta.id, pid: "p1", apelido: conta.apelido, clube: null }] };
      this.m = null;
      await this.gravar();
      return [this.ver(conta)];
    }
    const l = this.l;
    if (!l) return [{ erro: "Esta liga não existe ou já acabou.", sumiu: true }, 404];
    const eu = l.gente.find((g) => g.conta === conta.id);
    if (eu && eu.apelido !== conta.apelido) {
      eu.apelido = conta.apelido;
      const p = this.m && presidente(this.m, eu.pid);
      if (p) p.nome = conta.apelido;
    }
    if (l.estado === "jogo" && todosProntos(this.m)) {
      this.virar(false);
      await this.gravar();
    }
    return post ? this.mudar(l, eu, conta, caminho, corpo) : this.ler(l, eu, conta, caminho, busca);
  }
  ler(l, eu, conta, caminho, busca) {
    if (caminho === "") return [eu && +busca.v === l.v ? { igual: true, v: l.v, agora: this.agora() } : this.ver(conta)];
    if (!eu) return [{ erro: "Você não está nesta liga.", sumiu: caminho === "/resumo" }, SO_LER.has(caminho) ? 404 : 403];
    if (caminho === "/resumo") {
      const t = this.m && timeDe(this.m, eu.pid);
      return [{ codigo: l.codigo, estado: l.estado, gente: l.gente.length, clube: t?.id ?? (this.m ? null : eu.clube), pronto: !!t?.pronto, temporada: this.m?.temporada, semana: this.m?.semana, prazo: l.prazo, agora: this.agora() }];
    }
    if (l.estado !== "jogo") return [{ erro: "A liga não está em andamento." }, 409];
    if (caminho === "/procurar") return [{ lista: procurar2(this.m, eu.pid, { setor: umDe(busca.setor, ["GOL", "DEF", "MEI", "ATA"], null), onde: umDe(busca.onde, ["todos", "livres", "presidentes", "A", "B", "C", "D"], "todos"), ordem: umDe(busca.ordem, ["forca", "preco", "promessa", "idade"], "forca"), cabe: busca.cabe === "1" }) }];
    const c = /^\/clube\/([a-z0-9-]{2,40})$/.exec(caminho), n = /^\/negociacao\/(\d{1,9})$/.exec(caminho);
    if (c) return [{ clube: verClube(this.m, c[1]) }];
    if (n) return [{ negociacao: negociacao(this.m, eu.pid, +n[1]) }];
    return [{ erro: "Pedido recusado." }, 404];
  }
  async mudar(l, eu, conta, caminho, corpo) {
    const nao2 = (erro) => [{ ...this.ver(conta), erro }], feito = async () => {
      await this.gravar();
      return [this.ver(conta)];
    };
    if (caminho === "/entrar") {
      const clube = String(corpo.clube ?? "");
      if (l.estado === "pausada") return nao2("A liga está pausada. Quem já está nela pode retomar.");
      if (!eu && l.gente.length >= MAXIMO) return nao2(`A liga está cheia: cabem ${MAXIMO} presidentes.`);
      if (l.estado === "espera") {
        if (!CLUBES2.has(clube)) return nao2("Este clube não está disponível.");
        if (l.gente.some((g) => g !== eu && g.clube === clube)) return nao2("Outra pessoa acabou de escolher este clube.");
        if (eu) eu.clube = clube;
        else l.gente.push({ conta: conta.id, pid: "p" + ++l.pids, apelido: conta.apelido, clube });
        l.v++;
        return feito();
      }
      if (eu) return nao2("Você já está nesta liga.");
      const pid = "p" + (l.pids + 1), erro = entrarNoMundo(this.m, pid, conta.apelido, clube);
      if (erro) return nao2(erro);
      l.pids++;
      l.gente.push({ conta: conta.id, pid, apelido: conta.apelido, clube });
      l.mexeram = true;
      l.v++;
      return feito();
    }
    if (!eu) return [{ erro: "Você não está nesta liga." }, 403];
    if (caminho === "/comecar") {
      if (l.estado !== "espera") return nao2("A liga já começou.");
      if (l.dono !== conta.id) return nao2("Só quem criou a liga pode começar.");
      const com2 = l.gente.filter((g) => g.clube);
      if (!eu.clube || com2.length < MINIMO2) return nao2("A liga começa com pelo menos dois clubes escolhidos.");
      l.gente = com2;
      this.m = novoMundo({ semente: crypto.getRandomValues(new Uint32Array(1))[0] >>> 1, modo: "online", presidentes: com2.map((g) => ({ id: g.pid, nome: g.apelido, clube: g.clube })) });
      l.estado = "jogo";
      l.prazo = this.agora() + this.rodada;
      l.v++;
      return feito();
    }
    if (caminho === "/retomar") {
      if (l.estado !== "pausada") return nao2("A liga não está pausada.");
      Object.assign(l, { estado: "jogo", prazo: this.agora() + this.rodada, vazias: 0, mexeram: true });
      const p = presidente(this.m, eu.pid);
      if (p) p.faltas = 0;
      l.v++;
      return feito();
    }
    if (caminho === "/sair") {
      if (this.m) sairDoMundo(this.m, eu.pid);
      l.gente = l.gente.filter((g) => g !== eu);
      if (!l.gente.length) {
        await this.apagar();
        return [{ saiu: true }];
      }
      if (l.dono === conta.id) l.dono = l.gente[0].conta;
      l.v++;
      if (l.estado === "jogo" && todosProntos(this.m)) this.virar(false);
      await this.gravar();
      return [{ saiu: true }];
    }
    if (caminho === "/acao") {
      if (l.estado !== "jogo") return nao2("A liga não está em andamento.");
      if (corpo.s !== agora(this.m)) return nao2("A rodada virou antes da sua decisão.");
      const erro = agir(this.m, eu.pid, corpo.a);
      if (erro) return nao2(erro);
      l.mexeram = true;
      if (corpo.a.t !== "visto") {
        l.v++;
        if (todosProntos(this.m)) this.virar(false);
      }
      return feito();
    }
    return [{ erro: "Pedido recusado." }, 404];
  }
};
export {
  LigaBola,
  fetchBola
};
