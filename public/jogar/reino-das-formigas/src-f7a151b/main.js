// Junta tudo: tela de começo, câmeras, botões e o laço do jogo.
import * as THREE from '../vendor/three/three.min.js';
import { Cenario, Mostruario, leve } from './cenario.js';
import { Fora } from './fora.js';
import { Toca, PLANTA, SALA, OZ } from './toca.js';
import { Reino, novoReino, temJogo, guardado, recorde } from './reino.js';
import { tempoTexto } from './rivais.js';
import { Controles } from './controles.js';
import { Telas, $, DICAS } from './telas.js';
import { U } from './molde.js';
import { novoBicho, novaCoisa } from './modelos.js';
import { ESTACOES, LUGARES, FORMIGAS, BICHOS, ITENS, SALAS, OBRAS, vidaDoBicho } from './dados.js';
import { amortece, limita, giraPara, TAU } from './util.js';
import * as Som from './som.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), v1 = V(), v2 = V();
const EXIGE = { comida: 'Mandar buscar', folha: 'Mandar comer', item: 'Mandar pegar', bicho: 'Ver o bicho', entrada: 'Olhar a toca', saida: 'Olhar lá fora', obra: 'Ver a construção', cavar: 'Cavar (segure)', rainha: 'Falar com a rainha', sala: 'Ver o que tem', ninho: 'Pôr o ovo aqui' };
// aceita um lugar da toca (x, y) ou um ponto do mundo
const noMundo = p => (p.z === undefined ? V(p.x, -1.6, OZ - p.y) : V(p.x, p.y, p.z));
const jogo = {
  estado: 'inicio', vista: 'toca', fila: [], cine: null, pipLigado: true, indice: 0, camF: { ang: 0, inc: 1.12, d: 30, dAlvo: 30, foco: V() }, tLento: 0, t: 0,
  async comeca() {
    this.cenario = new Cenario($('#tela')); await this.cenario.prepara3D(); this.mostra = new Mostruario(); this.camP = new THREE.PerspectiveCamera(46, 1, .2, 420); this.camPip = new THREE.PerspectiveCamera(46, 1.6, .2, 420);
    this.ctrl = new Controles($('#tela'), (n, x) => this.botao(n, x)); this.ctrl.menu = true; document.body.dataset.controle = this.ctrl.tipo; this.ctrl.alavanca($('#alavanca'), $('#alavanca i')); this.telas = new Telas(this);
    const s = temJogo(); this.fundo(s?.lugar || 'floresta', s ? s.estacao : 0); this.ligaBotoes(); this.relogio = performance.now(); requestAnimationFrame(() => this.quadro()); await document.fonts?.ready; this.menuInicio();
  },
  joga(cena) { cena?.traverse(o => { if (o.geometry && !o.geometry.userData.fixo) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.shadow?.map) { o.shadow.map.dispose(); } }); },
  // a paisagem que aparece atrás do menu
  fundo(lugar, est = 0) {
    if (this.fora?.lugar === lugar && !this.reino) return; if (this.fora) { this.joga(this.fora.cena); this.cenaToca = null; } this.fora = new Fora(lugar, leve); this.cenario.prepara(this.fora.cena); this.estInicio = est; this.cenario.estacao(ESTACOES[est], -1, [this.fora]);
    this.poeToca(lugar, (temJogo()?.lugar === lugar ? temJogo() : novoReino(lugar)).salas); this.figurantes = ['rainha', ...Object.keys(FORMIGAS)].map((t, i) => { const o = novoBicho(t, i ? .9 : 1.28); this.fora.cena.add(o); o.userData.a = i; return o; });
  },
  // monta a toca aberta dentro do mesmo mundo
  poeToca(lugar, salas) { if (this.cenaToca) { this.fora.cena.remove(this.cenaToca); this.joga(this.cenaToca); } this.cenaToca = new THREE.Group(); this.fora.cena.add(this.cenaToca); return new Toca(lugar, salas, leve, this.cenaToca); },
  menuInicio() {
    const s = temJogo(); $('#inicio').hidden = false; $('#hud').hidden = true; this.estado = 'inicio'; this.voltaInicio = null; this.ctrl.menu = true; $('#inicio-texto').textContent = s ? `Seu reino na ${LUGARES[s.lugar].nome.toLowerCase() === 'parquinho' ? 'areia do parquinho' : LUGARES[s.lugar].nome.toLowerCase()} está esperando: ${s.formigas.length} formigas, ano ${s.ano}.` : 'Olhe tudo de cima, cuide da rainha e dos ovos, construa e comande as formigas num mundo gigante.';
    $('#inicio-botoes').innerHTML = `${s ? '<button id="btn-continuar" class="btn" type="button">Continuar</button>' : ''}<button id="btn-novo-reino" class="btn ${s ? 'claro' : ''}" type="button">${s ? 'Novo reino' : 'Jogar'}</button><button id="btn-como-jogar" class="btn claro" type="button">Como jogar</button>`; if (this.ctrl.tipo !== 'toque') $('#inicio-botoes button').focus({ focusVisible: true });
    $('#btn-continuar')?.addEventListener('click', () => this.entra(temJogo())); $('#btn-novo-reino').onclick = () => { Som.liga(); Som.som('clique'); this.escolheLugar(!!s); }; $('#btn-como-jogar').onclick = () => { Som.liga(); this.telas.como(() => { this.ctrl.menu = true; }); };
  },
  escolheLugar(tem) {
    this.voltaInicio = () => this.menuInicio(); $('#inicio-texto').textContent = `Onde vai ser a sua toca?${tem ? ' Começar de novo apaga o reino guardado.' : ''}`; $('#inicio-botoes').innerHTML = Object.entries(LUGARES).map(([k, l]) => `<button id="btn-lugar-${k}" class="lugar" type="button" data-lugar="${k}"><h3>${l.nome}</h3><p>${l.resumo}</p><small>${l.dica}</small></button>`).join('');
    let t; for (const b of $('#inicio-botoes').children) { const ve = () => { clearTimeout(t); t = setTimeout(() => this.estado === 'inicio' && this.fundo(b.dataset.lugar), 160); }; b.addEventListener('focus', ve); b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && ve()); b.onclick = () => { clearTimeout(t); this.entra(novoReino(b.dataset.lugar), true); }; } $('#inicio-botoes button').focus({ focusVisible: this.ctrl.tipo !== 'toque' });
  },
  entra(J, novo) {
    Som.liga(); this.fundo(J.lugar, J.estacao); for (const o of this.figurantes) this.fora.cena.remove(o); this.figurantes = null; if (J.salas.length < PLANTA.length) for (const p of PLANTA) if (!J.salas.some(s => s.id === p.id)) J.salas.push({ id: p.id, tipo: null, nivel: 1, prog: 0, cavando: false, bicho: null, dentro: 'tesouro' });
    this.toca = this.poeToca(J.lugar, J.salas); this.reino = new Reino(J, this.toca, this.fora, (t, ...a) => this.fala(t, ...a)); this.cenario.estacao(ESTACOES[J.estacao], -1, [this.fora]); Som.estacao(J.estacao); this.aplicaConf();
    this.vista = 'toca'; this.camF = { ang: 0, inc: 1.12, d: 56, dAlvo: 30, foco: this.reino.esp.p.clone() }; this.ninho = null; this.fila = []; this.cine = null; $('#inicio').hidden = true; $('#hud').hidden = false; document.activeElement?.blur?.(); this.ctrl.menu = false; this.ctrl.solta(); this.estado = 'jogo'; this.voltaInicio = null; this.telas.hud(); this.reino.salva(); this.reino.guardaVolta(); if (novo) this.telas.faixa('Seu reino!', 'A saída está fechada por uma pedra. Cuide da toca e prepare a defesa antes de ela abrir.');
  },
  sair() { document.body.classList.remove('nascendo'); this.largaObra(); const l = this.reino.J.lugar, e = this.reino.J.estacao; this.ninho = null; this.toca = null; this.reino = null; this.fora.lugar = ''; $('#rotulos').innerHTML = ''; this.telas.vivos.clear(); this.fundo(l, e); this.menuInicio(); },
  aplicaConf() { const c = this.reino.J.conf; Som.volumes(c.musica, c.efeitos); this.ctrl.semTremer = !c.tremer; },
  ligaBotoes() {
    const c = (id, n) => $(id).addEventListener('click', () => { Som.liga(); this.botao(n); }); c('#btn-pausar', 'pausa'); c('#btn-mochila', 'mochila'); c('#btn-reino', 'reino'); c('#btn-toca', 'toca'); c('#btn-construir', 'construir'); c('#btn-camera-fora', 'cameraFora'); c('#btn-outra-camera', 'outraCamera'); c('#btn-chamar', 'chamar'); c('#btn-mandar', 'mandar'); c('#btn-correr', 'correr'); const a = $('#btn-acao'); a.addEventListener('pointerdown', e => { Som.liga(); this.ctrl.segura.botao = true; this.botao('acao'); try { a.setPointerCapture(e.pointerId); } catch { /* tudo bem */ } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) a.addEventListener(n, () => (this.ctrl.segura.botao = false)); a.addEventListener('contextmenu', e => e.preventDefault());
    $('#rotulos').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || this.estado !== 'jogo' || this.telas.aberto) return; const d = b.dataset, R = this.reino; Som.liga(); Som.som('clique'); if (d.sala) this.telas.sala(d.sala); if (d.cavar) { R.cavar(d.cavar); this.telas.aviso('As formigas foram cavar! Segure o botão para ajudar.', 'escavadora'); } if (d.ninho) return this.poeOvo(+d.ninho); if (d.bicho) { const q = R.bichos.find(x => x.id === d.bicho); if (q) this.telas.bicho(q); } });
    for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => Som.liga(), { passive: true }); document.addEventListener('visibilitychange', () => { Som.pausa(document.hidden); if (document.hidden && this.estado === 'jogo') { this.reino.salva(); if (!this.telas.aberto) this.telas.pausa(); } }); addEventListener('pagehide', () => this.reino?.salva());
  },
  botao(n, x) {
    if (n === 'controleLigado') { this.telas?.aviso(this.ctrl.tipo === 'ps' ? 'Controle de PlayStation ligado!' : 'Controle ligado!'); return; } if (n === 'controleDesligado') { this.telas?.aviso('O controle desligou.'); if (this.estado === 'jogo' && !this.telas.aberto) this.telas.pausa(); return; } if (n === 'trocouControle') return; Som.liga();
    if (this.ctrl.menu) { this.telas.navega(n); return; } if (this.estado !== 'jogo') return; const R = this.reino, T = this.telas;
    if (this.obra) { if (['acao', 'clicou'].includes(n)) return n === 'clicou' ? this.tocouObra(...x) : this.poeObra(); if (['correr', 'pausa', 'construir'].includes(n)) return this.largaObra(true); if (n === 'chamar' || n === 'mandar') { this.obra.ang += .6; Som.som('foco'); return; } if (n !== 'centro') return; }
    if (this.ninho) { if (n === 'acao') return this.alvo && this.poeOvo(this.alvo.o.i); if (['correr', 'pausa', 'chamar'].includes(n)) { this.ninho = null; Som.som('clique'); return; } if (n === 'clicou') { const l = R.ninhos().filter(q => q.livre).map(q => { v1.copy(q.p).project(this.camP); return [Math.hypot((v1.x + 1) / 2 * innerWidth - x[0], (1 - v1.y) / 2 * innerHeight - x[1]), q.i]; }).sort((a, b) => a[0] - b[0])[0]; if (l && l[0] < 60) this.poeOvo(l[1]); return; } if (n !== 'centro') return; }
    if (n === 'clicou') this.clicou(...x); else if (n === 'pausa') T.pausa(); else if (n === 'painel') T.mandar({ missao: 'coletar' }); else if (n === 'mochila') T.mochila(); else if (n === 'reino') T.colonia(); else if (n === 'toca') T.toca(); else if (n === 'construir') T.obras(); else if (n === 'cameraFora') this.trocaVista(); else if (n === 'outraCamera') { this.indice++; Som.som('clique'); } else if (n === 'centro') { R.esp.alvo = R.rainha.p.clone(); this.camF.ang = 0; }
    else if (n === 'acao') this.age(false); else if (n === 'correr') R.corre(); else if (n === 'mandar') { const q = R.mandarAlvo(this.alvo); if (q) T.aviso(`${q} ${q > 1 ? 'formigas foram' : 'formiga foi'}!`); else T.mandar(this.alvo?.tipo === 'bicho' ? { missao: 'atacar', bicho: this.alvo.o } : { missao: 'coletar' }); }
    else if (n === 'chamar') { if (R.lug === 'toca') T.ovo(); else { const q = R.chamar(); T.aviso(q ? `${q} ${q > 1 ? 'formigas vêm' : 'formiga vem'} com você.` : 'Nenhuma formiga livre agora.'); } }
  },
  // ---------- escolher o ninho do ovo ----------
  escolheNinho(tipo) { this.largaObra(); const l = this.reino.ninhos().filter(q => q.livre); if (!l.length) return; this.ninho = tipo; this.cine = null; this.reino.esp.alvo = l[0].p.clone(); this.camF.dAlvo = Math.min(this.camF.dAlvo, 12); this.telas.aviso('Escolha o ninho onde a rainha vai pôr o ovo.', 'ovo-' + tipo, 5000); },
  poeOvo(i) { const t = this.ninho, T = this.telas; this.ninho = null; const q = this.reino.botaOvo(t, i); if (typeof q === 'string') { Som.som('nao'); T.aviso(q); } else { Som.som('manda'); T.aviso(`A rainha vai até o ninho pôr um ovo de ${FORMIGAS[t].nome.toLowerCase()}.`, 'ovo-' + t); } },
  // ---------- escolher o lugar de uma construção ----------
  comecaObra(t) {
    this.largaObra(); const R = this.reino; if (!R.J.saida) return R.fala('fechada'); this.ninho = null; if (R.lug === 'toca') R.muda('fora'); const o = novaCoisa(t, false), v = new THREE.MeshBasicMaterial({ color: '#8fe07a', transparent: true, opacity: .5, depthWrite: false }); o.material = v; const a = new THREE.Mesh(new THREE.RingGeometry(.94, 1, 56).rotateX(-Math.PI / 2), v); a.scale.setScalar(OBRAS[t].raio + .5); a.position.y = .25; o.add(a); if (OBRAS[t].alcance) { const b = new THREE.Mesh(new THREE.RingGeometry(.985, 1, 90).rotateX(-Math.PI / 2), v); b.scale.setScalar(OBRAS[t].alcance); b.position.y = .4; o.add(b); }
    this.fora.cena.add(o); this.obra = { t, o, v, ang: 0, x: 0, z: 0, ok: false }; if (R.lug === 'toca') R.esp.alvo = V(7, 0, -11); this.ctrl.rato = null; this.telas.aviso(`Escolha onde vai ficar: ${OBRAS[t].nome.toLowerCase()}. Verde: pode. Vermelho: não cabe.`, t, 5000);
  },
  largaObra(som) { if (!this.obra) return; this.obra.o.removeFromParent(); this.obra.v.dispose(); this.obra = null; if (som) Som.som('clique'); },
  noChao(x, y) { v1.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, .5).unproject(this.camP).sub(this.camP.position).normalize(); if (v1.y > -.05) return null; let k = (this.reino.esp.p.y - this.camP.position.y) / v1.y; const p = V(); for (let i = 0; i < 4; i++) { p.copy(this.camP.position).addScaledVector(v1, k); k += (this.reino.altura(p.x, p.z) - p.y) / v1.y; } return p; },
  miraObra() { const Q = this.obra; if (!Q) return; const R = this.reino; const p = (this.ctrl.tipo === 'teclado' && this.ctrl.rato && this.noChao(...this.ctrl.rato)) || R.esp.p; Q.x = p.x; Q.z = p.z; Q.ok = R.cabeObra(Q.t, Q.x, Q.z); Q.v.color.set(Q.ok ? '#8fe07a' : '#e0604a'); Q.o.position.set(Q.x, this.fora.altura(Q.x, Q.z) + .05, Q.z); Q.o.rotation.y = Q.ang; },
  tocouObra(x, y) { const p = this.noChao(x, y); if (!p) return; if (this.ctrl.tipo === 'toque') { this.reino.esp.alvo = p; Som.som('foco'); } else { this.ctrl.rato = [x, y]; this.miraObra(); this.poeObra(); } },
  poeObra() { const Q = this.obra, T = this.telas; if (!Q.ok) { Som.som('nao'); T.aviso('Aqui não cabe. Procure um chão livre, longe da entrada.'); return; } const o = this.reino.erguer(Q.t, Q.x, Q.z, Q.ang); this.largaObra(); if (o) T.aviso(`As formigas vão construir: ${OBRAS[o.tipo].nome.toLowerCase()}!`, o.tipo); },
  age(cont) { if (this.obra) return; this.resolve(this.alvo, this.reino.agir(this.alvo, cont)); },
  resolve(a, r) { const T = this.telas; if (r === 'nada') { if (this.reino.lug === 'toca') T.toca(); else T.obras(); } if (r === 'obra') T.obra(a.o); if (r === 'entrada') this.reino.muda('toca'); if (r === 'saida') this.reino.muda('fora'); if (r === 'sala') T.sala(a.o.id); if (r === 'rainha') T.rainha(); if (r === 'bicho') T.bicho(a.o); if (r === 'formiga') T.ficha(a.o, false, null, true); },
  // clicar direto numa formiga, num bicho, na rainha ou na comida; no chão, a câmera vai até lá
  clicou(x, y) {
    const R = this.reino, E = R.esp, l = [], poe = (tipo, o, p, h, extra = 0) => { v1.set(p.x, p.y + h, p.z).project(this.camP); if (v1.z > 1) return; const d = Math.hypot((v1.x + 1) / 2 * innerWidth - x, (1 - v1.y) / 2 * innerHeight - y) + extra; if (d < 46) l.push({ tipo, o, p, d }); };
    for (const f of R.J.formigas) poe('formiga', f, f._p, .5, 6); for (const b of R.bichos) if (b._est !== 'foge') poe('bicho', b, b._p, 1, -14); poe('rainha', R.rainha, R.rainha.p, .9, -12); for (const n of R.nos) poe(n.classe, n, n.p, .5); for (const o of R.J.obras) poe('obra', o, o._p, .8, -4);
    const a = l.sort((p, q) => p.d - q.d)[0]; Som.som('clique'); if (a && !R.J.saida && ['comida', 'folha', 'item'].includes(a.tipo)) return R.fala('fechada'); if (a) { E.alvo = a.p.clone(); this.resolve(a, a.tipo === 'formiga' ? 'formiga' : R.agir(a, false)); return; }
    const p = this.noChao(x, y); if (!p) return; const sl = p.z > OZ && this.toca.salaEm(p.x, OZ - p.z); if (sl && R.altura(p.x, p.z) < -1.2) { E.alvo = noMundo(SALA[sl.id]); this.telas.sala(sl.id); } else E.alvo = p;
  },
  trocaVista() { this.reino.muda(this.reino.lug === 'toca' ? 'fora' : 'toca'); },
  olhaPara(p, t) { const q = noMundo(p); if (this.vista === 'toca' || q.z < OZ) this.cine = { p: q, t, d: 22 }; },
  fala(t, a, b, c) {
    if (t === 'obraPronta') { this.telas.aviso(`Pronto: ${OBRAS[a.tipo].nome}! ${OBRAS[a.tipo].efeito}.`, a.tipo, 5200); this.ctrl.treme(.4, 160); }
    if (t === 'abriuSaida') { this.telas.faixa('A saída abriu!', 'Agora dá para buscar comida lá fora. Mas os outros formigueiros também sabem onde você mora…'); this.cine = { p: V(0, -1, OZ + 1), t: 3, d: 22 }; }
    if (t === 'fechada') { Som.som('nao'); this.telas.aviso(`A saída ainda está fechada. Abre em ${tempoTexto(this.reino.J.tSaida)}. Procure comida debaixo da terra!`, 'larva', 4600); }
    if (t === 'alerta') this.telas.aviso(`${a.nome}: ${b} ${b > 1 ? 'estão' : 'está'} se preparando para atacar. Deixe formigas de guarda!`, 'rival', 6500);
    if (t === 'ataque') { this.telas.faixa('Ataque!', `${b} ${a.nome.toLowerCase()} estão vindo para a sua toca.`); this.ctrl.treme(.8, 300); }
    if (t === 'defendeu') { this.telas.faixa('Você defendeu a toca!', 'As rivais desistiram por enquanto. Aproveite para juntar comida e crescer.'); this.reino.salva(); }
    if (t === 'baseVencida') { const n = this.reino.vivos().length; this.telas.faixa('Formigueiro rival vencido!', n ? `As ${a.nome.toLowerCase()} foram embora. ${n > 1 ? `Faltam ${n}` : 'Falta 1'}.` : 'Não sobrou nenhum rival. O jardim é seu!'); }
    if (t === 'saiuDaTerra') { this.telas.aviso(`Saiu da terra: ${BICHOS[a.tipo].nome}, nível ${a.nivel}. Vença para ganhar comida!`, a.tipo, 5200); }
    if (t === 'fim') { this.largaObra(); this.ninho = null; this.telas.fim(guardado(), recorde(this.reino.J.tempo)); return; }
    const T = this.telas, nomes = g => Object.entries(g).filter(e => e[1] > 0).map(([k, n]) => `${n} ${k === 'comida' ? 'de comida' : k === 'folhas' ? 'folhas' : ITENS[k].nome.toLowerCase().replace(/^\S+/, w => (n > 1 ? w + 's' : w))}`).join(', ');
    if (t === 'aviso') T.aviso(a); if (t === 'missao') T.aviso(`Missão feita! Você ganhou ${nomes(a.premio)}.`, 'petala', 5200); if (t === 'estacao') { T.faixa(a.nome, a.aviso); Som.estacao(this.reino.J.estacao); } if (t === 'achou') T.aviso(b ? `${b.nome} trouxe: ${ITENS[a].nome}` : `Guardou: ${ITENS[a].nome}`, a); if (t === 'mais') { const p = this.naTela(a, 1.2); if (p) T.sobe(p.x, p.y, b); } if (t === 'subiu') T.aviso(`${a.nome} subiu para o nível ${a.nivel}!`, a.tipo);
    if (t === 'venceu') { T.aviso(`${BICHOS[a.tipo].nome} foi embora! Deixou ${nomes(b)}.`, a.tipo, 5000); this.ctrl.treme(.7, 220); } if (t === 'acheiBicho') { this.olhaPara({ x: SALA[a.id].x, y: SALA[a.id].y }, 2); T.aviso(`Tem um bicho aqui: ${BICHOS[a.bicho.tipo].nome}, nível ${a.bicho.nivel}!`, a.bicho.tipo, 5500); } if (t === 'tesouro') { this.olhaPara({ x: SALA[a.id].x, y: SALA[a.id].y }, 2); T.aviso(`Lugar novo aberto! Você achou ${nomes(b)}.`, 'casca', 5500); } if (t === 'vaiNascer') this.fila.push(a); if (t === 'ai') this.ctrl.treme(.6, 140);
    if (t === 'mudou') { this.vista = a; this.cine = null; }
  },
  naTela(p, sobe = 0) { v1.set(p.x, p.y + sobe, p.z).project(this.camP); if (v1.z > 1 || Math.abs(v1.x) > 1.05 || Math.abs(v1.y) > 1.05) return null; const x = (v1.x + 1) / 2 * innerWidth, y = (1 - v1.y) / 2 * innerHeight, r = this.caixaPip; return r && x > r.x - 50 && y < r.bottom + 14 && y > r.y - 20 ? null : { x, y: Math.max(y, innerWidth > 700 ? 88 : 60) }; },

  // ---------- câmeras ----------
  // olha de cima para baixo, com a toca e o jardim no mesmo mundo
  cameraFora(cam, foco, ang, inc, d, asp) {
    cam.fov = asp < 1 ? 58 : 44; cam.aspect = asp; cam.updateProjectionMatrix(); if (asp < 1) d *= 1.15; const x = foco.x + Math.sin(ang) * Math.cos(inc) * d, z = foco.z + Math.cos(ang) * Math.cos(inc) * d, h = Math.sin(inc) * d;
    cam.position.set(x, Math.max(foco.y + h, this.fora.altura(x, z) + 1.5), z); cam.lookAt(foco.x, foco.y + .4, foco.z); cam.userData.corte = foco.y + h * .5;
  },
  // a câmera pequena segue quem está longe: primeiro as rivais, depois uma formiga lá fora ou a rainha
  acompanhada() {
    const R = this.reino, iv = R.invasores?.filter(b => b._est !== 'foge') || []; if (iv.length) return { p: iv[0]._p, nome: 'Rivais chegando!', d: 14 }; const l = R.J.formigas.filter(f => f._lug === 'fora'), i = this.indice;
    if (this.vista === 'toca') { if (!l.length) return { p: v1.set(0, .5, -4), nome: 'Lá fora: a entrada', d: 16 }; const f = l[i % l.length]; return { p: f._p, nome: `Lá fora: ${f.nome}`, d: 9 }; }
    const q = [['', 'a rainha'], ['bercario', 'o berçário'], ['despensa', 'a despensa'], ['dormitorio', 'o dormitório']][i % 4]; return { p: q[0] ? v1.set(SALA[q[0]].x, -2, OZ - SALA[q[0]].y) : R.rainha.p, nome: `Na toca: ${q[1]}`, d: q[0] ? 13 : 10 };
  },
  cameras(dt) {
    const R = this.reino, C = this.ctrl, E = R.esp, asp = innerWidth / innerHeight, a = C.gastaArrasto(), g = C.gastaGiro(), z = C.gastaZoom(), F = this.camF, [ox, oy] = C.olha;
    // arrastar puxa o chão; o botão direito, Z e X ou a alavanca direita giram
    const e = 2 * F.d * Math.tan(this.camP.fov * Math.PI / 360) / innerHeight, ax = -a[0] * e, az = -a[1] * e / Math.sin(F.inc), s = Math.sin(F.ang), c = Math.cos(F.ang); if (a[0] || a[1]) { E.p.x += ax * c + az * s; E.p.z += az * c - ax * s; R.prende(E.p); E.alvo = null; this.cine = null; F.solto = 1; } else F.solto = Math.max(0, (F.solto || 0) - dt * 3);
    F.ang -= g[0] * .0055 + ox * dt * 2.2; F.inc = limita(F.inc + g[1] * .004 + oy * dt * 1.1, .72, 1.5); F.dAlvo = limita(F.dAlvo * (1 + z * .12), 6, 66); let p = E.p, d = F.dAlvo; if (this.cine) { this.cine.t -= dt; p = this.cine.p; d = Math.min(d, this.cine.d); if (this.cine.t <= 0) this.cine = null; }
    F.d = amortece(F.d, d, 4, dt); F.foco.lerp(p, 1 - Math.exp(-(F.solto ? 26 : this.cine ? 5 : 9) * dt)); F.vi = this.cine?.inc || Math.abs((F.vi ?? F.inc) - F.inc) > .05 ? amortece(F.vi ?? F.inc, this.cine?.inc || F.inc, 4, dt) : F.inc; this.cameraFora(this.camP, F.foco, F.ang, F.vi, F.d, asp); this.fora.segue(F.foco, this.camP, F.d); this.foco = F.foco;
    let pip = null; const r = $('#pip').getBoundingClientRect(); this.caixaPip = r.width > 20 ? r : null;
    if (this.caixaPip) { const k = this.camPip, A = this.acompanhada(); this.fp ||= V(); this.fp.lerp(A.p, this.fp.distanceTo(A.p) > 20 ? 1 : 1 - Math.exp(-5 * dt)); this.cameraFora(k, this.fp, 0, 1.05, A.d, r.width / r.height); pip = { cena: this.fora.cena, cam: k, foco: this.fp.clone(), antes: () => this.fora.segue(this.fp, k, 13), depois: () => this.fora.segue(F.foco, this.camP, F.d), x: r.x, y: r.y, w: r.width, h: r.height }; if (this.nomePip !== A.nome) $('#pip-nome').textContent = this.nomePip = A.nome; $('#pip').classList.toggle('perigo', A.nome[0] === 'R'); }
    return pip;
  },

  // ---------- nomes, botões e mapinha ----------
  rotulos() {
    const R = this.reino, T = this.telas, J = R.J, K = n => `<kbd>${this.ctrl.tecla(n)}</kbd>`; const bic = b => { const p = this.naTela(b._p, (b.tipo === 'louva' ? 4.6 : b.tipo === 'ninho' ? 3.4 : b._inv ? 1.4 : 2.6) * b._o.scale.x); if (!p) return; const a = b._av && this.t - b._tav < .6 ? b._av : (b._tav = this.t, b._av = R.avalia(b, R.grupoAtual())), mx = vidaDoBicho(b.tipo, b.nivel); T.rotulo('b' + b.id, p.x, p.y, 'bicho ' + a.cor, `<span><i class="nv">Nível ${b.nivel}</i>${BICHOS[b.tipo].nome}</span>${b.vida < mx ? `<i class="barra"><i style="width:${Math.max(0, b.vida / mx * 100).toFixed(0)}%"></i></i>` : ''}`, { bicho: b.id }); };
    const perto = (x, z) => Math.hypot(x - this.foco.x, z - this.foco.z) < 30 + this.camF.d;
    if (this.ninho) for (const q of R.ninhos()) if (q.livre) { const p = this.naTela(q.p, .8); if (p) T.rotulo('n' + q.i, p.x, p.y, 'cavar', this.alvo?.o.i === q.i && this.ctrl.tipo !== 'toque' ? `${K('acao')} Aqui` : 'Aqui', { ninho: q.i }); }
    for (const s of this.ninho ? [] : J.salas) { const q = SALA[s.id]; if (!perto(q.x, OZ - q.y)) continue; if (s.prog >= 1) { if (s.bicho) continue; const p = this.naTela(v2.set(q.x, 0, OZ - q.y - q.ry * .95)); if (p) T.rotulo('s' + s.id, p.x, p.y, 'sala', s.tipo ? `${SALAS[s.tipo].nome}${s.nivel > 1 ? ` ${s.nivel}` : ''}` : 'Construir aqui', { sala: s.id }); } else if (R.podeCavar(s)) { const p = this.naTela(v2.set(q.x, 0, OZ - q.y)); if (p) T.rotulo('c' + s.id, p.x, p.y, 'cavar' + (s.cavando ? ' indo' : ''), s.cavando ? `Cavando ${Math.floor(s.prog * 100)}%` : 'Cavar', { cavar: s.id }); } }
    for (const o of J.ovos) { if (o._n) continue; const p = this.naTela(o._o.position, 1.1); if (p) T.rotulo('o' + o.id, p.x, p.y, 'ovo', o.espera ? 'Esperando a rainha' : o.t > .98 ? 'Nascendo!' : `${Math.ceil((1 - o.t) * R.tempoOvo())}s`); }
    for (const o of J.obras) if (o.prog < 1) { const p = this.naTela(o._p, 1.6); if (p) T.rotulo('ob' + o.id, p.x, p.y, 'ovo', `Construindo ${Math.floor(o.prog * 100)}%`); } if (J.saida) { for (const b of R.bichos) if (b._est !== 'foge' && perto(b._p.x, b._p.z)) bic(b); } else for (const b of R.bichos) if (b._lug === 'toca' && b._est !== 'foge') bic(b);
    if (this.obra && this.ctrl.tipo !== 'toque') { const p = this.naTela(this.obra.o.position, 2.8); if (p) T.rotulo('dica', p.x, p.y, 'dica', `<span>${this.ctrl.tipo === 'teclado' ? 'Clique para construir' : K('acao') + 'Construir aqui'}</span><span>${K('correr')}Cancelar</span>`); }
    const a = this.obra || this.ninho ? null : this.alvo; if (a) { const p = this.naTela(a.p, a.tipo === 'bicho' ? -.6 : a.tipo === 'item' ? 1.7 : a.tipo === 'comida' || a.tipo === 'folha' ? 1.6 : a.tipo === 'rainha' ? 2.6 : a.tipo === 'obra' ? 2.4 : .9); const seg = J.formigas.some(f => f.missao === 'seguir'); if (p && this.ctrl.tipo !== 'toque') T.rotulo('dica', p.x, p.y + (a.tipo === 'bicho' ? 40 : 0), 'dica', `<span>${K('acao')}${a.tipo === 'item' ? `Mandar pegar ${ITENS[a.o.tipo].nome.toLowerCase()}` : a.o.rival ? 'Ver o formigueiro' : EXIGE[a.tipo]}</span>${a.tipo === 'bicho' && seg ? `<span>${K('mandar')}Atacar com quem vai com você</span>` : ''}`); }
    T.limpaRotulos();
  },
  acoes() {
    const R = this.reino, a = this.alvo, p = (id, k, t) => { const b = $(id), h = this.ctrl.tecla(k) + t; if (b._h === h) return; b._h = h; b.firstElementChild.innerHTML = `<kbd>${this.ctrl.tecla(k)}</kbd>`; b.lastElementChild.textContent = t; };
    if (this.obra) { p('#btn-acao', 'acao', 'Construir aqui'); p('#btn-chamar', 'chamar', 'Girar'); p('#btn-mandar', 'mandar', 'Girar'); p('#btn-correr', 'correr', 'Cancelar'); $('#btn-acao').classList.toggle('nao', !this.obra.ok); return; }
    if (this.ninho) { p('#btn-acao', 'acao', 'Pôr aqui'); p('#btn-chamar', 'chamar', 'Cancelar'); p('#btn-mandar', 'mandar', 'Mandar'); p('#btn-correr', 'correr', 'Cancelar'); return; }
    p('#btn-acao', 'acao', a ? (a.o.rival ? 'Ver o formigueiro' : EXIGE[a.tipo]) : R.lug === 'toca' ? 'Minha toca' : 'Construir'); p('#btn-chamar', 'chamar', R.lug === 'toca' ? 'Botar ovo' : 'Chamar'); p('#btn-mandar', 'mandar', 'Mandar'); p('#btn-correr', 'correr', 'Ir rápido'); $('#btn-acao').classList.remove('nao'); const k = $('#btn-camera-fora kbd'), h = this.ctrl.tecla('cameraFora'); if (k.textContent !== h) k.textContent = h;
  },
  mapa() {
    const m = $('#mapa'), g = m.getContext('2d'), R = this.reino; const c = this.foco, e = 2, s = Math.sin(this.camF.ang), k = Math.cos(this.camF.ang); g.clearRect(0, 0, 240, 240); const P = (x, z, max = 108) => { const dx = x - c.x, dz = z - c.z; let X = (dx * k - dz * s) * e, Y = (dx * s + dz * k) * e; const d = Math.hypot(X, Y); if (d > max) { if (max < 108) { X *= max / d; Y *= max / d; } else if (max < 1e8) return null; } return [120 + X, 120 + Y]; }, bola = (p, r, cor) => { if (!p) return; g.fillStyle = cor; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill(); };
    { const l = [[-43, 4], [43, 4], [43, 55], [-43, 55]].map(q => P(...q, 1e9)); g.save(); g.beginPath(); g.arc(120, 120, 114, 0, TAU); g.clip(); g.fillStyle = '#6b4226'; g.beginPath(); l.forEach(q => g.lineTo(...q)); g.fill(); g.fillStyle = '#c98f55'; for (const s of R.J.salas) if (s.prog >= 1) { const q = SALA[s.id], p = P(q.x, OZ - q.y, 200); if (p) { g.beginPath(); g.ellipse(p[0], p[1], q.rx * e, q.ry * e, -this.camF.ang, 0, TAU); g.fill(); } } g.restore(); }
    for (const o of this.fora.obst) if (o.r > 2) bola(P(o.x, o.z), o.r * e, 'rgba(255,245,223,.16)'); for (const n of R.nos) bola(P(n.p.x, n.p.z), n.classe === 'item' ? 6 : 5, { comida: '#ffcf6b', folha: '#8fdc4f', item: '#7fe0ff' }[n.classe]); for (const b of R.bichos) if (b._inv || b.rival) bola(P(b._p.x, b._p.z, b.rival ? 100 : 104), b.rival ? 11 : 7, '#ff3b2a'); else if (b._est !== 'foge') bola(P(b._p.x, b._p.z), 7, { bom: '#4fae3a', medio: '#eda212', ruim: '#dd4b3e' }[b._av?.cor] || '#eda212'); for (const f of R.J.formigas) bola(P(f._p.x, f._p.z), 3.4, '#fff'); const h = P(0, 0, 98); bola(h, 13, '#fff5df'); g.fillStyle = '#4a2e1c'; g.beginPath(); g.moveTo(h[0], h[1] - 8); g.lineTo(h[0] + 8, h[1]); g.lineTo(h[0] + 5, h[1]); g.lineTo(h[0] + 5, h[1] + 7); g.lineTo(h[0] - 5, h[1] + 7); g.lineTo(h[0] - 5, h[1]); g.lineTo(h[0] - 8, h[1]); g.fill();
    for (const o of R.J.obras) { const p = P(o.x, o.z); if (p) { g.fillStyle = '#e9b46a'; g.fillRect(p[0] - 6, p[1] - 6, 12, 12); } }
    { const w = this.camF.d * .42 * e; g.strokeStyle = 'rgba(255,245,223,.8)'; g.lineWidth = 3; g.strokeRect(120 - w * Math.min(1.7, innerWidth / innerHeight), 120 - w, w * 2 * Math.min(1.7, innerWidth / innerHeight), w * 2); }
  },
  nascimentos(dt) {
    if (!this.fila.length || this.telas.aberto) return; const R = this.reino, o = this.fila[0], luta = R.bichos.some(b => b._bravo > 0 && b._lug === R.lug && b._p.distanceTo(R.luz) < 9), fichas = R.J.conf.fichas; if (fichas && luta) return;
    const cena = fichas && this.vista === 'toca'; if (!o._n && !cena) { this.fila.shift(); const f = R.nasce(o); if (fichas) this.telas.ficha(f, true); else this.telas.aviso(`Nasceu ${f.nome}, ${FORMIGAS[f.tipo].nome.toLowerCase()}!`, 'ovo-' + f.tipo); return; }
    // o nascimento, em partes: treme, racha, a tampa cai, o bebê sai clarinho e cresce
    const O = o._o, u = O.userData, N = o._n ||= { t: 0, toc: 0, x: O.position.x, y: O.position.y }; const t = N.t += dt, s = (a, b) => { const k = limita((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
    if (!N.ini) { N.ini = 1; N.esc = O.scale.x; R.chamaParteiras(o); u.racha.visible = true; this.ninho = null; document.body.classList.add('nascendo'); } this.cine = { p: V(N.x, N.y + .3, O.position.z + .3 + s(3.3, 4.4) * .8), t: .3, inc: 1.3, d: 6.6 - s(0, 2.4) * 1.4 };
    { const q = R.rainha; if (!q.trono && q._sala === o._sala && !q._rota.length) { const y = OZ - O.position.z, k = 1 - Math.exp(-3 * dt); q.x += (N.x + 1.6 - q.x) * k; q.y += (y + 2.3 - q.y) * k; q.frente.lerp(v1.set(-.5, 0, 1).normalize(), k); q.t = Math.max(q.t, 4); } } // a rainha dá espaço e fica olhando
    if (t < 2.6) { const f = Math.pow(Math.max(0, Math.sin(t * 4.1)), 3) * (.4 + t * .3); O.rotation.z = Math.sin(t * 38) * .16 * f; O.rotation.x = Math.cos(t * 31) * .09 * f; O.scale.set(N.esc * (1 + f * .06), N.esc * (1 - f * .05), N.esc * (1 + f * .06)); const g = u.racha.geometry; g.setDrawRange(0, Math.floor(g.index.count / 6 * s(.4, 2.5)) * 6); if (Math.floor(t / .77) > N.toc) { N.toc++; Som.som('cava'); this.ctrl.treme(.2, 60); R.faiscas.toca.solta(v1.set(N.x, N.y + .7, O.position.z), 'casca', 3, .25); } return; }
    if (!N.f) { N.f = R.nasce(o, true); N.base = N.f._o.scale.x / .01; N.y0 = N.f.y; O.rotation.set(0, 0, 0); u.racha.visible = false; u.larva.visible = false; this.ctrl.treme(.4, 200); }
    { const c = u.cima, k = s(2.6, 3.4), lado = c.userData; c.position.set(-.95 * k, Math.sin(k * Math.PI) * .75 - .42 * k, .15 * k); c.rotation.set(-.4 * k, 0, 2.3 * k); void lado; }
    { const f = N.f, k = s(2.6, 3.5), sai = s(3.5, 4.5), cor = 1 - s(3.4, 5.2), M = f._o; f.x = N.x; f.y = N.y0 - sai * 1.05; f._fr.set(Math.sin(t * 2) * .15, 0, 1); M.scale.setScalar(N.base * (.12 + .33 * k + .55 * s(3.4, 5))); M.position.y += (.62 * k) * (1 - sai) + Math.sin(sai * Math.PI) * .22; M.rotateX((1 - sai) * -.55 * k); M.material.color.setRGB(1 + cor * 1.7, 1 + cor * 1.35, 1 + cor); const q = M.userData.u; q.uAnda.value = sai > 0 && sai < 1 ? .9 : .28 * (1 - s(4.6, 5.2)); q.uT.value += dt * 5; }
    if (t > 5) { const k = 1 - s(5, 5.7); O.scale.setScalar(Math.max(.01, N.esc * k)); } if (t < 5.8) return;
    N.f._o.scale.setScalar(N.base); N.f._o.material.color.setRGB(1, 1, 1); N.f._t = 2; this.fora.cena.remove(O); u.racha.geometry.dispose(); this.cine = null; this.fila.shift(); document.body.classList.remove('nascendo'); this.telas.ficha(N.f, true);
  },

  quadro() {
    requestAnimationFrame(() => this.quadro()); const n = performance.now(), real = (n - this.relogio) / 1000, dt = Math.min(.05, real); this.relogio = n; if (document.hidden) return; this.t += dt; U.uR.value += dt; this.ctrl.quadro(dt); Som.toca(); this.cenario.ajustaPeso(real);
    if (this.estado === 'inicio') {
      const F = this.fora; this.cenario.estacao(ESTACOES[this.estInicio], dt, [F]);
      this.figurantes.forEach((o, i) => { const u = o.userData.u; if (!i) { const q = SALA.salao; o.position.set(q.x, -1.6, OZ - q.y - .1); o.rotation.y = Math.sin(this.t * .4) * .4; u.uT.value += dt * 3; u.uAnda.value = .05; return; } const g = i * TAU / 6 + this.t * .13, x = Math.sin(g) * (7 + (i % 2)), z = -8.5 + Math.cos(g) * 3.6; o.position.set(x, F.altura(x, z), z); o.rotation.y = Math.atan2(Math.cos(g) * 7, -Math.sin(g) * 3.6); u.uT.value += dt * 6; u.uAnda.value = 1; });
      const asp = innerWidth / innerHeight; v2.set(asp > 1 ? -8 : 0, -1, asp > 1 ? 6.5 : 14); this.cameraFora(this.camP, v2, Math.sin(this.t * .07) * .14, 1, asp > 1 ? 33 : 40, asp); F.segue(v2, this.camP, 34); this.ctrl.gastaArrasto(); this.ctrl.gastaZoom(); this.cenario.desenha(F.cena, this.camP, v2, null); if (this.telas?.aberto) this.mostra.quadro(dt); return;
    }
    const R = this.reino, parado = !!this.telas.aberto; R.vista = this.vista; const par = { mov: this.cine?.d < 10 ? [0, 0] : this.ctrl.mov, zoom: this.camF.d / 26 };
    if (!parado) { R.passo(dt, par, this.camF.ang); R.fimQuadro(); this.alvo = this.obra ? null : this.ninho ? R.ninhos().filter(q => q.livre).map(o => ({ tipo: 'ninho', o, p: o.p, n: Math.hypot(o.p.x - R.luz.x, o.p.z - R.luz.z) })).sort((a, b) => a.n - b.n)[0] || (this.ninho = null) : R.alvo(); R.marca(this.alvo); this.miraObra(); if (this.ctrl.segurando && !this.ninho) this.age(true); this.nascimentos(dt); } else this.mostra.quadro(dt);
    if (!this.reino) return; this.cenario.estacao(R.est, dt, [this.fora]); const pip = this.cameras(parado ? 0.0001 : dt); R.faiscas.fora.cam = this.camP.quaternion; this.cenario.desenha(this.fora.cena, this.camP, this.foco, pip);
    if (!parado) this.rotulos(); if ((this.tLento += real) > .12) { this.tLento = 0; this.telas.hud(); this.acoes(); this.mapa(); }
  },
};
window.__jogo = jogo; jogo.comeca().catch(e => { console.error(e); $('#inicio-texto').textContent = 'Este aparelho não conseguiu abrir o 3D. Tente atualizar o navegador.'; });
