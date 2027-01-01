// A conversa entre os aparelhos quando se joga com amigos. Pela sala SÓ passam números: cada número vira uma
// palavra de uma lista fixa (tipos de formiga, salas, bichos, nomes prontos...). Palavra fora da lista não passa,
// então ninguém consegue mandar recado. O nome de cada amigo é o apelido da conta, que o servidor põe sozinho.
// Para testar no computador: ?online=ws://localhost:8787/online/reino-das-formigas (só vale em localhost).
import * as D from './dados.js';
import { INICIAIS, TAMANHOS } from './toca.js';
import { DONS } from './crescer.js';
import { POVOS } from './rivais.js';
import { CLIMAS } from './clima.js';
import { ALTOS } from './voo.js';

// ---------- a lista fixa de palavras ----------
export const FAISCAS = ['terra', 'migalha', 'folha', 'casca', 'puf', 'estrela', 'tonta', 'coracao'];
export const SONS = ['come', 'bate', 'ai', 'cava', 'ovo', 'nasce', 'vence', 'missao', 'nao', 'manda', 'estacao', 'corre', 'pega', 'chama', 'trovao', 'vento'];
export const MANDOS = ['livre', 'coletar', 'explorar', 'seguir', 'guardar', 'subir', 'atacar', 'construir', 'voar'];
const CHAVES = ('v lugar tEst estacao ano comida folhas itens formigas ovos missao prox obras saida tSaida tAtaque mv nv xp agua melhora onda tempo vida escudo lanca quente sorte marcas salas segredos moveis dons premios rivais saudades ultimoOvo cartas ' +
  'mandou saiu venceu cavou construiu invernos escorpiao louva nasceu amigos subiu defendeu bases despensa perdas id nome tipo nivel talento tonta alegria t espera x y z ang prog rx ry pai par tam tunel cavando bicho dentro cor vencido l m k g dom sorte agua ' +
  'e f b s o r p c br rival item comida obra ' +
  'aviso achou mais subiu acheiBicho tesouro abriuSala nivel xp acordou voltou obraPronta abriuSaida alerta ataque defendeu baseVencida saiuDaTerra fim grita morreu triste nasceu ai pegou estacao missao venceu cresceu cria ' +
  'mandar gota raiz fungo folha fruto mandarAlvo mandaRainha botaOvo usa cavar cavaAqui desisteCava constroi erguer desmonta sobeObra poeMovel tiraMovel melhora treina chamaAmigo pegaPremio investida recuar gritar luz clima tClima raio chuvas altos a h q volta voou colmeias semVoo especie').split(' ').concat(Object.keys(CLIMAS), Object.keys(ALTOS), Object.keys(CLIMAS).map(k => 'viu' + k));
const FRASES = ['A comida acabou! As formigas ficam devagar e a rainha perde energia.', 'Tem pouca comida na despensa.', 'A água acabou! As formigas ficam devagar. Busque gotas ou faça uma Fonte de água.', 'A rainha está com fome e perdendo energia!', 'Tem formigas rivais dentro da toca!', 'A rainha está em perigo! Mande todo mundo defender.', 'Coragem!', 'Investida!', 'Não deu para fazer isso agora.',
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21].map(n => '+' + n), ...[1, 2, 3].map(n => '-' + n), ...Object.values(D.ITENS).map(i => '+1 ' + i.nome.toLowerCase()), '+1 mel', '+1 semente', '+1 pétala'];
const PALAVRAS = [...new Set([...CHAVES, ...FRASES, ...MANDOS, ...[D.HABILIDADES, D.FORMIGAS, D.TALENTOS, D.BICHOS, D.ITENS, D.SALAS, D.OBRAS, D.MOVEIS, D.MELHORIAS, D.LUGARES, TAMANHOS, DONS].flatMap(Object.keys), ...INICIAIS.map(s => s.id), ...Object.values(D.LUGARES).map(l => l.migalha), ...POVOS.flat(), ...D.NOMES])];
const NUM = new Map(PALAVRAS.map((p, i) => [p, i]));
export const palavra = p => NUM.get(p) ?? -1, dePalavra = i => PALAVRAS[i];
export const VERSAO = [...PALAVRAS.join('|')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 9);

// ---------- escrever e ler usando só números ----------
const ID = /^([a-z]+)(\d{1,9})$/;
export function escreve(v, s = []) {
  if (v === null || v === undefined || (typeof v === 'number' && !Number.isFinite(v))) s.push(0); else if (v === false) s.push(1); else if (v === true) s.push(2);
  else if (typeof v === 'number') s.push(3, Math.round(v * 1000) / 1000);
  else if (typeof v === 'string') texto(v, s);
  else if (Array.isArray(v)) { s.push(6, v.length); for (const q of v) escreve(q, s); }
  else { const k = Object.keys(v).filter(q => q[0] !== '_' && v[q] !== undefined && conhece(q)); s.push(7, k.length); for (const q of k) { texto(q, s); escreve(v[q], s); } }
  return s;
}
export const conhece = t => NUM.has(t) || !!(ID.exec(t) && NUM.has(ID.exec(t)[1])) || t.split(' ').every(p => NUM.has(p));
function texto(t, s) {
  if (NUM.has(t)) { s.push(4, NUM.get(t)); return; } const m = ID.exec(t); if (m && NUM.has(m[1])) { s.push(5, NUM.get(m[1]), m[2].length, +m[2]); return; }
  const l = t.split(' '); if (l.length > 1 && l.length < 5 && l.every(p => NUM.has(p))) { s.push(8, l.length, ...l.map(p => NUM.get(p))); return; } s.push(0);
}
// lê com cuidado: qualquer coisa estranha vira erro e a mensagem inteira é jogada fora
export function le(l) {
  let i = 0; const n = () => { const v = l[i++]; if (typeof v !== 'number') throw new Error('fim'); return v; }, pal = () => { const p = PALAVRAS[n()]; if (p === undefined) throw new Error('palavra'); return p; };
  const v = f => {
    if (f > 7) throw new Error('fundo'); const t = n(); if (t === 0) return null; if (t === 1) return false; if (t === 2) return true; if (t === 3) return n(); if (t === 4) return pal();
    if (t === 5) { const p = pal(), k = n(), q = n(); return p + String(q).padStart(k, '0'); } if (t === 8) { const k = n(), r = []; if (k > 4) throw new Error('longo'); for (let j = 0; j < k; j++) r.push(pal()); return r.join(' '); }
    if (t === 6) { const k = n(), r = []; if (k > l.length) throw new Error('longo'); for (let j = 0; j < k; j++) r.push(v(f + 1)); return r; }
    if (t === 7) { const k = n(), r = {}; if (k > l.length) throw new Error('longo'); for (let j = 0; j < k; j++) { const c = v(f + 1); if (typeof c !== 'string') throw new Error('chave'); r[c] = v(f + 1); } return r; } throw new Error('tipo');
  }; return v(0);
}

// ---------- a ligação com o servidor do queres.games ----------
const CAMINHO = '/online/reino-das-formigas', LOCAL = /^(localhost|127\.0\.0\.1)$/, TESTE = /^wss?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/online\/reino-das-formigas\/?$/;
export const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', MAX_PESSOAS = 5; // sem 0, O, 1 e I, que confundem
function enderecos() { let ws = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}${CAMINHO}`; const t = new URLSearchParams(location.search).get('online'); if (t && LOCAL.test(location.hostname) && TESTE.test(t)) ws = t.replace(/\/$/, ''); return { ws, http: ws.replace(/^ws/, 'http') }; }
// o servidor está no ar? Se não estiver, o botão de jogar com amigos nem aparece
export async function onlineNoAr() { const c = new AbortController(), r = setTimeout(() => c.abort(), 12000); try { const q = await fetch(enderecos().http + '/saude', { cache: 'no-store', credentials: 'omit', signal: c.signal }); if (!q.ok) return false; const j = await q.json(); return !!(j?.ok && j.banco); } catch { return false; } finally { clearTimeout(r); } }
let contaP = null;
export function conta() { if (window.QGConta) return Promise.resolve(window.QGConta); return contaP ||= new Promise(ok => { const s = document.createElement('script'); s.src = '/conta.js?v=2'; s.onload = () => ok(window.QGConta || null); s.onerror = () => { contaP = null; s.remove(); ok(null); }; document.head.append(s); }); }
export async function codigoNovo() {
  try { const r = await fetch(enderecos().http + '/nova', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: '{}' }), j = await r.json().catch(() => ({})); if (r.ok && j.codigo) return { codigo: j.codigo }; return r.status === 401 ? { login: true, erro: 'Entre na sua conta para jogar com amigos.' } : { erro: 'Não deu para criar a sala agora. Tente de novo.' }; } catch { return { erro: 'Sem conexão com o servidor. Confira a internet.' }; }
}
const RECUSAS = { 1: 'Esse código já está em uso. Crie outra sala.', 2: 'Não achei essa sala. Confira o código com o seu amigo.', 3: `Essa sala está cheia: já tem ${MAX_PESSOAS} pessoas.`, 4: 'Essa sala é sua! Ela já está aberta com a sua conta.' };
// recebe(msg) é chamado para cada mensagem; fechou({ motivo, fim }) só uma vez (fim: não adianta tentar de novo)
export function conectar(codigo, criar, recebe, fechou) {
  let acabou = false, recusa = null, abriu = false, w; const fecha = (motivo, fim) => { if (acabou) return; acabou = true; clearInterval(vigia); fechou({ motivo, fim }); };
  let preso = 0; const vigia = setInterval(() => { preso = w.readyState !== 1 || w.bufferedAmount > 0 || navigator.onLine === false ? preso + 1 : 0; if (preso >= (w.readyState === 0 ? 10 : 6)) { try { w.close(); } catch { /* já fechada */ } fecha(abriu ? 'A conexão caiu.' : 'Não deu para entrar na sala. Confira a internet.', false); } }, 1000);
  w = new WebSocket(`${enderecos().ws}/sala/${codigo}?modo=${criar ? 'criar' : 'entrar'}`); w.addEventListener('open', () => w.send('{"t":"join"}'));
  w.addEventListener('message', e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (typeof m?.t !== 'string') return; if (m.t === 'error') { recusa = RECUSAS[m.n] || 'Não deu para entrar na sala.'; return; } if (m.t === 'welcome') abriu = true; if (!acabou) recebe(m); });
  w.addEventListener('close', e => (recusa ? fecha(recusa, true) : e.code === 4001 ? fecha('Você entrou nesta sala em outra aba ou aparelho.', true) : e.code === 4002 ? fecha('A sala foi fechada.', true) : fecha(abriu ? 'A conexão caiu.' : 'Não deu para entrar na sala. Confira a internet e a sua conta.', false)));
  return { manda(d, para) { if (!acabou && w.readyState === 1) w.send(JSON.stringify(para ? { t: 'm', para, d } : { t: 'm', d })); }, fim() { if (w.readyState === 1) w.send('{"t":"fim"}'); }, get fila() { return w.bufferedAmount || 0; }, sai() { acabou = true; clearInterval(vigia); try { w.close(1000, 'saiu'); } catch { /* já fechada */ } } };
}
