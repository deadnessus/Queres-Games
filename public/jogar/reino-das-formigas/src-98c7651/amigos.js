// Jogar com amigos: até 5 pessoas cuidam do MESMO reino. O aparelho de quem criou a sala roda o reino de verdade e
// conta aos outros o que acontece; os amigos veem tudo e mandam ordens, que ele confere antes de fazer.
// O reino guardado de quem visita nunca é mexido.
import * as THREE from '../vendor/three/three.min.js';
import { ORDENS, Espelho, foto, partes, junta } from './espelho.js';
import { palavra, le, escreve, VERSAO, ALFABETO, MAX_PESSOAS, onlineNoAr, conta, codigoNovo, conectar, SONS } from './rede.js';
import { temJogo } from './reino.js';
import { ouve, som } from './som.js';
import { OZ } from './toca.js';

const V = () => new THREE.Vector3(), agora = () => performance.now(), CORES = ['#ffb52e', '#4fb4ff', '#ff7fb0', '#7fdc5a', '#c79bff'];
const limpo = t => String(t ?? 'Amigo').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const TIPOS_ECO = new Set('missao estacao achou mais subiu venceu acheiBicho tesouro abriuSala nivel xp acordou voltou obraPronta abriuSaida alerta ataque defendeu baseVencida saiuDaTerra fim grita morreu triste ai pegou clima raio'.split(' '));

export class Amigos {
  constructor(jogo) { this.j = jogo; this.papel = null; this.noAr = false; this.gente = new Map(); this.eu = 0; this.codigo = ''; this.procura(5); }
  // num aparelho lento a primeira pergunta pode se perder: tenta mais algumas vezes
  async procura(n) { const ok = await onlineNoAr(), j = this.j; if (ok) { this.noAr = true; if (j.estado === 'inicio' && !j.voltaInicio && !j.telas?.aberto && !document.querySelector('#btn-jogar-amigos')) j.menuInicio(); } else if (n > 1) setTimeout(() => this.procura(n - 1), 5000); }
  get ligado() { return !!this.papel; }
  get dono() { return [...this.gente.values()].find(p => p.dono); }

  // ---------- criar, entrar e sair ----------
  async cria() {
    if (!this.j.reino) return; this.espera('Criando a sala…'); const r = await codigoNovo(); if (!this.j.reino) return; if (r.erro) return r.login ? this.tela() : this.erro(r.erro); this.codigo = r.codigo; this.papel = 'dono'; this.liga();
  }
  entra(codigo) { this.codigo = codigo; this.papel = 'amigo'; this.espera('Entrando na sala…'); this.liga(); }
  liga() {
    const vez = this._vez = (this._vez || 0) + 1; this.rede = conectar(this.codigo, this.papel === 'dono', m => vez === this._vez && this.recebe(m), f => vez === this._vez && this.caiu(f));
  }
  caiu({ motivo, fim }) {
    this.rede = null; if (!this.papel) return; const dentro = this.jaEntrou;
    if (fim || !dentro || (this._tenta = (this._tenta || 0) + 1) > 20) { const amigo = this.papel === 'amigo'; this.desliga(); if (amigo && this.j.reino?.espelho) this.j.sair(); return this.erro(motivo); }
    if (this._tenta === 1) this.j.telas.aviso('A internet caiu. Tentando voltar para a sala…'); this.parado = this.papel === 'amigo'; clearTimeout(this._tv); this._tv = setTimeout(() => this.papel && this.liga(), Math.min(6000, 900 * this._tenta));
  }
  // sai da sala; se foi quem criou, a sala acaba para todo mundo
  sai() { const amigo = this.papel === 'amigo'; if (!this.papel) return; const r = this.rede; if (!amigo) r?.fim(); this.desliga(); r?.sai(); if (amigo && this.j.reino?.espelho) this.j.sair(); }
  desliga() {
    this._vez = (this._vez || 0) + 1; clearTimeout(this._tv); this.papel = null; this.jaEntrou = false; this._tenta = 0; this.gente.clear(); this.eu = 0; this.parado = false; this.codigo = ''; this.rede = null; ouve(null); const R = this.j.reino; if (R && !R.espelho) { R.eco = null; R.amigos = null; this.solta(R); } this.botao();
  }
  solta(R, id) { for (const f of R.J.formigas) if (f.missao === 'seguir' && f._dono && (id === undefined || f._dono === id)) R.mandar('livre', [f]); }

  // ---------- o que chega do servidor ----------
  recebe(m) {
    const T = this.j.telas; if (m.t === 'welcome') {
      const volta = this.jaEntrou; this.jaEntrou = true; this._tenta = 0; this.eu = m.id; this.gente.clear(); for (const p of m.players || []) this.poe(p); this._pedacos = {}; this._pronto = false;
      if (this.papel === 'dono') { this.preparaDono(this.j.reino); if (volta) T.aviso('Você voltou para a sala!'); else this.tela(); } else { this.parado = !this.dono; if (this.dono) this.ola(); else if (!this.j.reino) this.espera('Esperando quem criou a sala voltar…'); }
      return this.botao();
    }
    if (m.t === 'join') { const p = this.poe({ id: m.id, name: m.name, dono: m.dono }); T.aviso(`${p.nome} entrou na sala!`, 'operaria', 4500); som('chama'); if (p.dono && this.papel === 'amigo') this.ola(); if (T.aberto === 'amigos' && this.papel) this.tela(); return this.botao(); }
    if (m.t === 'leave') { const p = this.gente.get(m.id); if (!p) return; this.gente.delete(m.id); if (this.papel === 'dono') { if (this.j.reino) this.solta(this.j.reino, m.id); } if (p.dono) { this.parado = true; T.aviso(`${p.nome} saiu. Vamos esperar um pouquinho…`); this._sumiu = agora(); } else T.aviso(`${p.nome} saiu da sala.`); if (T.aberto === 'amigos' && this.papel) this.tela(); return this.botao(); }
    if (m.t === 'fim') { const n = this.dono?.nome; this.desliga(); if (this.j.reino?.espelho) this.j.sair(); return this.erro(`${n || 'Quem criou'} fechou a sala. Obrigado por ajudar no reino!`, 'A sala acabou'); }
    if (m.t !== 'm' || !Array.isArray(m.d)) return; const p = this.gente.get(m.id); if (!p) return;
    try { this.papel === 'dono' ? this.doAmigo(p, m.d) : p.dono && this.doDono(m.d); } catch (e) { if (this._erros !== e.message) { this._erros = e.message; console.warn('mensagem estranha na sala:', e.message); } }
  }
  poe(p) { const usadas = [...this.gente.values()].map(q => q.cor), q = { id: p.id, nome: String(p.name || 'Amigo').slice(0, 40), dono: !!p.dono, cor: p.dono ? CORES[0] : CORES.slice(1).find(c => !usadas.includes(c)) || CORES[4], lug: 'toca', p: V().set(0, 0, OZ + 20), al: null }; this.gente.set(p.id, q); return q; }
  ola() { this.rede?.manda([1, VERSAO]); }

  // ---------- quem criou a sala ----------
  // chamado ao criar a sala e quando o reino recomeça
  preparaDono(R) {
    if (this.papel !== 'dono' || !R) return; R.eu = 0; R.amigos = this.gente; this.fila = { faiscas: [], sons: new Set(), danos: [], falas: [] }; this.visto = {}; const Q = this.fila;
    R.eco = (p, t, c) => { if (Q.danos.length > 24 * 6) return; const n = parseInt(String(t).replace(/[^\d]/g, ''), 10) || 0, k = t === 'Desviou!' ? 3 : String(t)[0] === 'M' ? 2 : String(t)[0] === '-' ? 0 : 1; Q.danos.push(p.x, p.y, p.z, ['', 'forte', 'ruim', 'boa'].indexOf(c || ''), k, n); };
    const F = R.faiscas.fora; if (!F._livre) { F._livre = F.solta; F.solta = (p, t, n = 5, r = .4) => { if (this.papel === 'dono' && this.simula && this.fila.faiscas.length < 6 * 26 && this.gente.size > 1) this.fila.faiscas.push(p.x, p.y, p.z, palavra(t), Math.min(30, n), r); F._livre.call(F, p, t, n, r); }; }
    ouve(n => { if (this.simula && SONS.includes(n)) this.fila.sons.add(SONS.indexOf(n)); });
    for (const p of this.gente.values()) if (!p.dono && p.viu) this.mandaTudo(p);
  }
  // cada aviso do reino também vai para os amigos
  conta(t, a) { if (this.papel !== 'dono' || this.gente.size < 2 || !this.fila || this.fila.falas.length > 40) return; if (t === 'aviso' ? !this.simula : !TIPOS_ECO.has(t)) return; const l = a.map(x => this.pacote(x)); if (l.includes(undefined)) return; this.fila.falas.push([t, l]); }
  pacote(x) {
    const R = this.j.reino, J = R.J; if (x === null || x === undefined || typeof x === 'number' || typeof x === 'boolean') return x ?? null; if (typeof x === 'string') return palavra(x) >= 0 ? x : undefined; if (x.isVector3) return { p: [x.x, x.y, x.z] }; if (x === R.est) return { e: J.estacao };
    if (J.rivais?.includes(x)) return { r: x.id }; if (x._est) return { b: { id: x.id, tipo: x.tipo, nivel: x.nivel, rival: !!x.rival } }; if (x.nome && x.tipo && x._p) return { f: { id: x.id, nome: x.nome, tipo: x.tipo, nivel: x.nivel } }; if (J.salas.includes(x)) return { s: x.id }; if (J.obras.includes(x)) return { o: x.id }; if (x.premio && x.feito) return { m: J.missao - 1 }; if (Array.isArray(x)) return null; return { g: x };
  }
  // quem acabou de chegar recebe o reino inteiro; os outros, só o que mudou
  mandaTudo(p) { const R = this.j.reino; for (const q of partes(2, 0, R.J, this.visto, R)) for (const o of this.gente.values()) if (o !== p && !o.dono && o.viu) this.rede?.manda(q, o.id); p.viu = true; for (const q of partes(1, VERSAO, R.J, {}, R)) this.rede?.manda(q, p.id); }
  doAmigo(p, d) {
    const R = this.j.reino, t = d[0]; if (t === 1) { if (d[1] !== VERSAO) return this.rede.manda([7], p.id); if (agora() - (p.pediu || -9e9) < 2500) { clearTimeout(p._tp); p._tp = setTimeout(() => this.gente.get(p.id) === p && this.mandaTudo(p), 2600); return; } p.pediu = agora(); if (R) this.mandaTudo(p); else p.viu = true; return; }
    if (!R || !p.viu) return; if (t === 3) { const [, l, x, z] = d; if (![x, z].every(v => typeof v === 'number' && Math.abs(v) < 700)) return; p.lug = l ? 'fora' : 'toca'; (p.al ||= V()).set(x, 0, z); return; }
    if (t !== 2) return; const [op, a] = le(d.slice(1)); if (!Object.hasOwn(ORDENS, op) || !Array.isArray(a) || R.acabou) return; if (p.al) p.p.copy(p.al);
    // faz a ordem como se fosse aquela pessoa: no lugar para onde ela olha
    const esp = R.esp, lug = R.lug; let ok; R._quem = p.id; R.esp = { p: p.p.clone(), alvo: null }; R.lug = p.lug; try { ok = ORDENS[op](R, a, p); } finally { R._quem = undefined; R.esp = esp; R.lug = lug; }
    if (ok === false) { this.visto = {}; if (op !== 'luz') this.rede.manda([5, ...escreve([['aviso', ['Não deu para fazer isso agora.']]])], p.id); }
  }

  // ---------- quem entrou ----------
  doDono(d) {
    const j = this.j, t = d[0]; this._ouviu = agora(); if (t === 7) { this.sai(); return this.erro('O jogo do seu amigo é de outra versão. Feche e abra a página de novo, os dois, e tente outra vez.', 'Versões diferentes'); }
    if (t === 6) { this.parado = !!d[1]; return; } this.parado = false;
    if (t === 1) { const J = junta(this._pedacos, d, VERSAO); if (!J) return; this._pronto = true; this.monta(J); return; }
    const R = j.reino; if (!this._pronto || !R?.espelho) return; if (t === 2) { const o = junta(this._pedacos, d, 0); if (o) R.recebeEstado(o); } else if (t === 3) R.recebeFoto(d, this); else if (t === 5) this.falas(R, le(d.slice(1)));
  }
  // monta no aparelho do amigo o reino que chegou
  monta(J) {
    const j = this.j, T = j.telas; if (typeof J.lugar !== 'string' || !Array.isArray(J.salas) || !Array.isArray(J.formigas)) throw new Error('reino incompleto'); J.v = 1; for (const s of J.salas) { s._quer = s.bicho; s.bicho = null; } J.conf = { musica: true, efeitos: true, fichas: false, tremer: true, ...(temJogo()?.conf || {}), ...(this.conf || {}) }; this.conf = J.conf; if (T.aberto) T.fecha();
    const de = j.reino && { p: j.reino.esp.p.clone(), lug: j.reino.lug }; if (j.reino) { if (!j.reino.espelho) j.reino.salva(); j.sair(true); } j.entra(J, false, true); const R = j.reino; R.eu = this.eu; R.amigos = this.gente; R.sala = this; if (de?.lug === R.lug) R.esp.p.copy(de.p);
    if (!this._bem) { this._bem = 1; T.faixa(`Reino de ${this.dono?.nome || 'um amigo'}`, 'Você também dá as ordens: cuidem juntos deste reino!'); }
  }
  ordem(op, a) { this.rede?.manda([2, ...escreve([op, a])]); }
  falas(R, l) {
    const J = R.J; if (!Array.isArray(l)) return; for (const [t, a] of l) {
      const v = a.map(x => { if (!x || typeof x !== 'object') return x; if (x.p) return V().fromArray(x.p); if ('e' in x) return R.est; if (x.r) return J.rivais.find(r => r.id === x.r); if (x.b) return R.bichos.find(b => b.id === x.b.id) || (x.b.rival && (x.b.rival = {}), x.b); if (x.f) return J.formigas.find(f => f.id === x.f.id) || x.f; if (x.s) return R.toca.sala(x.s); if (x.o) return J.obras.find(o => o.id === x.o); if ('m' in x) return R.missaoDe(x.m); return x.g; });
      if (v.includes(undefined) || (t === 'grita' && !v[0]._p) || (t === 'acheiBicho' && !v[0].bicho)) continue; if (t === 'triste') v[1] = R.pior(); if (t === 'fim') { this.fim(); continue; } if (t === 'morreu') continue; this.j.fala(t, ...v);
    }
  }
  fim() { const T = this.j.telas; T.abre('fim', `${T.cabeca('A rainha precisou ir embora', `A energia dela acabou. ${limpo(this.dono?.nome)} pode tentar de novo: espere só um pouquinho.`)}<div class="linha fim"><button class="btn" data-fecha="1" data-foco>Esperar</button><button class="btn claro" data-sair="1">Sair da sala</button></div>`, d => { T.fecha(); if (d.sair) this.sai(); }, { pequeno: true }); }

  // ---------- a cada quadro ----------
  quadro(dt) {
    if (!this.papel) return; const n = agora(), R = this.j.reino, k = 1 - Math.exp(-6 * dt); for (const p of this.gente.values()) if (p.al && p.id !== this.eu) { p.p.distanceTo(p.al) > 40 ? p.p.copy(p.al) : p.p.lerp(p.al, k); }
    if (!R || !this.rede) return;
    if (this.papel === 'amigo') {
      if (n - (this._tOlha || 0) > 250) { const P = R.esp.p, s = `${R.lug}${P.x.toFixed(1)},${P.z.toFixed(1)}`; if (s !== this._sOlha || n - this._tOlha > 4000) { this._tOlha = n; this._sOlha = s; this.rede.manda([3, R.lug === 'fora' ? 1 : 0, +P.x.toFixed(2), +P.z.toFixed(2)]); } }
      if (this._sumiu && !this.dono && n - this._sumiu > 180000) { this._sumiu = 0; this.sai(); this.erro('Quem criou a sala não voltou. O seu reino continua guardado.', 'A sala acabou'); } if (this.dono) this._sumiu = 0; return;
    }
    if (![...this.gente.values()].some(p => p.viu && !p.dono) || this.rede.fila > 150000) return;
    if (n - (this._tFoto || 0) > 190) { this._tFoto = n; const Q = this.fila; this.rede.manda(foto(R, Q, this.gente)); Q.faiscas.length = Q.danos.length = 0; Q.sons.clear(); if (Q.falas.length) { this.rede.manda([5, ...escreve(Q.falas)]); Q.falas.length = 0; } }
    if (n - (this._tJ || 0) > 950) { this._tJ = n; for (const q of partes(2, 0, R.J, this.visto, R)) this.rede.manda(q); }
  }
  escondeu(sim) { if (this.papel === 'dono') this.rede?.manda([6, sim ? 1 : 0]); }
  // onde cada amigo está olhando
  rotulos() {
    const j = this.j, T = j.telas; if (!this.papel) return; for (const p of this.gente.values()) { if (p.id === this.eu || !p.al || p.lug !== j.vista) continue; const y = j.reino.altura(p.p.x, p.p.z), q = j.naTela({ x: p.p.x, y, z: p.p.z }, .4); if (q) T.rotulo('am' + p.id, q.x, q.y, 'amigo', `<span style="background:${p.cor}">${limpo(p.nome)}</span>`); }
    const parado = this.papel === 'amigo' && (this.parado || agora() - (this._ouviu || 0) > 5000), o = document.querySelector('#esperando'); if (o.hidden === parado) { o.hidden = !parado; if (parado) o.textContent = `Esperando ${this.dono?.nome || 'quem criou a sala'}…`; }
  }
  botao() { const b = document.querySelector('#btn-amigos'), n = this.gente.size; b.hidden = !this.papel; document.body.classList.toggle('junto', !!this.papel); b.querySelector('em').textContent = n || 1; if (!this.papel) document.querySelector('#esperando').hidden = true; }

  // ---------- as janelas ----------
  depois() { return { pequeno: true, aoFechar: () => { if (this.j.estado === 'inicio') this.j.ctrl.menu = true; } }; }
  espera(t) { const T = this.j.telas; T.abre('amigos', `<div class="sala-espera"><h2>${t}</h2><p>Só um instante.</p></div>`, () => {}, { ...this.depois(), fecha: false }); }
  erro(t, titulo = 'Jogar com amigos') { const T = this.j.telas; som('nao'); T.abre('amigos', `${T.cabeca(titulo, limpo(t))}<div class="linha fim">${this.noAr && !this.papel ? '<button class="btn claro" data-de-novo="1">Jogar com amigos</button>' : ''}<button class="btn" data-fecha="1" data-foco>Entendi</button></div>`, d => { T.fecha(); if (d.deNovo) this.tela(); }, this.depois()); }
  async tela() {
    const T = this.j.telas; if (this.papel) return this.telaSala(); this.espera('Jogar com amigos'); const C = await conta(), eu = C && await C.me().catch(() => null); if (T.aberto !== 'amigos' || this.papel) return;
    const j = this.j, topo = T.cabeca('Jogar com amigos', `Até ${MAX_PESSOAS} pessoas cuidam do mesmo reino, cada uma no seu aparelho.`);
    if (!eu?.logado) return T.abre('amigos', `${topo}<p>Para jogar junto, entre na sua conta do queres.games. Os seus amigos vão ver só o seu apelido.</p><div class="linha fim"><button id="btn-conta" class="btn" data-conta="1" data-foco ${C ? '' : 'disabled'}>${C ? 'Entrar ou criar conta' : 'Sem conexão'}</button></div>`, async d => { T.fecha(); if (d.conta && await C.entrar()) this.tela(); }, this.depois());
    const tem = j.reino && !j.reino.espelho ? 'este reino' : temJogo() ? 'o seu reino guardado' : 'um reino novo';
    T.abre('amigos', `${topo}<p>Oi, <b>${limpo(eu.apelido)}</b>!</p><div class="opc"><button id="btn-criar-sala" class="btn" data-cria="1" data-foco>Criar uma sala</button><p>Aparece um código de letras e números. Passe para os seus amigos entrarem em ${tem}.</p><button id="btn-entrar-sala" class="btn claro" data-entra="1">Entrar com um código</button><p>Se um amigo já criou a sala. O seu reino fica guardado, do jeito que está.</p></div>`, d => {
      if (d.entra) return this.teclado(); T.fecha(); if (!d.cria) return; if (j.reino) return this.cria(); const s = temJogo(); if (s) { j.entra(s); return this.cria(); } this.querCriar = true; j.escolheLugar(false);
    }, this.depois());
  }
  telaSala() {
    const T = this.j.telas, dono = this.papel === 'dono', l = [...this.gente.values()]; T.abre('amigos', `${T.cabeca(dono ? 'A sua sala' : 'Você está na sala', dono ? 'Passe este código para os seus amigos. Eles abrem o jogo, tocam em Jogar com amigos e escrevem o código.' : `Este é o reino de ${limpo(this.dono?.nome)}. Quem mais quiser entrar usa este código.`)}
      <div class="codigo" aria-label="Código da sala">${[...this.codigo].map(c => `<b>${c}</b>`).join('')}</div><h3>Quem está aqui: ${l.length} de ${MAX_PESSOAS}</h3><ul class="gente">${l.map(p => `<li><i style="background:${p.cor}"></i>${limpo(p.nome)}<small>${p.dono ? 'criou a sala' : ''}${p.id === this.eu ? `${p.dono ? ' · ' : ''}você` : ''}</small></li>`).join('')}</ul>
      <p>${dono ? 'Todo mundo pode dar ordens. O reino é guardado no seu aparelho. Se você fechar a sala, os amigos saem.' : 'O seu reino continua guardado para quando você voltar.'}</p><div class="linha fim"><button id="btn-sair-sala" class="btn claro" data-sair="1">${dono ? 'Fechar a sala' : 'Sair da sala'}</button><button class="btn" data-fecha="1" data-foco>Jogar</button></div>`, d => { T.fecha(); if (d.sair) { this.sai(); if (dono) T.aviso('Sala fechada. O seu reino continua aqui.'); } }, this.depois());
  }
  // teclado próprio, só com as letras e os números que existem nos códigos (funciona no controle e no celular)
  teclado(t = '') {
    const T = this.j.telas; this._cod = t; T.abre('codigo', `${T.cabeca('Qual é o código?', 'São 4 letras ou números. Peça para o amigo que criou a sala.')}<div class="codigo" aria-live="polite">${[0, 1, 2, 3].map(i => `<b class="${i === t.length ? 'vez' : ''}">${t[i] || ''}</b>`).join('')}</div><div class="teclas">${[...ALFABETO].map(c => `<button type="button" data-tecla="${c}" ${t.length > 3 ? 'disabled' : ''}>${c}</button>`).join('')}</div><div class="linha fim"><button class="btn claro" data-apaga="1" ${t ? '' : 'disabled'}>Apagar</button><button id="btn-codigo-entrar" class="btn" data-vai="1" ${t.length > 3 ? 'data-foco' : 'disabled'}>Entrar</button></div>`, d => this.tecla(d.tecla || (d.apaga ? '<' : d.vai ? '>' : 'x')), { ...this.depois(), pequeno: true });
    if (t.length > 3) document.querySelector('#btn-codigo-entrar')?.focus({ preventScroll: true, focusVisible: true });
    if (!this._teclas) { this._teclas = true; addEventListener('keydown', e => { if (this.j.telas.aberto !== 'codigo' || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toUpperCase(); if (ALFABETO.includes(k) && k.length === 1) this.tecla(k); else if (e.key === 'Backspace') this.tecla('<'); else return; e.preventDefault(); e.stopImmediatePropagation(); }, true); }
  }
  tecla(k) { const t = this._cod; if (k === 'x') return this.j.telas.fecha(); if (k === '<') return this.teclado(t.slice(0, -1)); if (k === '>') { if (t.length < 4) return; if (this.papel) this.sai(); return this.entra(t); } if (t.length < 4) this.teclado(t + k); }
}
export { Espelho };
