// Junta tudo: tela de começo, câmeras, botões e o laço do jogo.
import * as THREE from '../vendor/three/three.min.js';
import { Cenario, Mostruario, leve } from './cenario.js';
import { Fora } from './fora.js';
import { Toca, PLANTA, SALA, ENTRADA } from './toca.js';
import { Reino, novoReino, temJogo } from './reino.js';
import { Controles } from './controles.js';
import { Telas, $, DICAS } from './telas.js';
import { U } from './molde.js';
import { novoBicho } from './modelos.js';
import { ESTACOES, LUGARES, FORMIGAS, BICHOS, ITENS, SALAS, vidaDoBicho } from './dados.js';
import { amortece, limita, giraPara, TAU } from './util.js';
import * as Som from './som.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), v1 = V(), v2 = V();
const EXIGE = { comida: 'Mandar buscar', folha: 'Mandar comer', item: 'Mandar pegar', bicho: 'Ver o bicho', entrada: 'Voar para a toca', saida: 'Voar lá fora', cavar: 'Cavar (segure)', rainha: 'Falar com a rainha', sala: 'Ver a sala' };
const jogo = {
  estado: 'inicio', vista: 'toca', fila: [], cine: null, pipLigado: true, indice: 0, camT: { x: 0, y: -10, d: 27, px: 0, py: 0 }, camF: { ang: Math.PI, inc: .52, d: 15, foco: V() }, tLento: 0, t: 0,
  async comeca() {
    this.cenario = new Cenario($('#tela')); this.mostra = new Mostruario(); this.camP = new THREE.PerspectiveCamera(46, 1, .2, 420); this.camPip = new THREE.PerspectiveCamera(46, 1.6, .2, 420);
    this.ctrl = new Controles($('#tela'), (n, x) => this.botao(n, x)); this.ctrl.menu = true; document.body.dataset.controle = this.ctrl.tipo; this.ctrl.alavanca($('#alavanca'), $('#alavanca i')); this.telas = new Telas(this);
    const s = temJogo(); this.fundo(s?.lugar || 'floresta', s ? s.estacao : 0); this.ligaBotoes(); this.relogio = performance.now(); requestAnimationFrame(() => this.quadro()); await document.fonts?.ready; this.menuInicio();
  },
  joga(cena) { cena?.traverse(o => { if (o.geometry && !o.geometry.userData.fixo) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.shadow?.map) { o.shadow.map.dispose(); } }); },
  // a paisagem que aparece atrás do menu
  fundo(lugar, est = 0) { if (this.fora?.lugar === lugar && !this.reino) return; if (this.fora) this.joga(this.fora.cena); this.fora = new Fora(lugar, leve); this.cenario.prepara(this.fora.cena); this.estInicio = est; this.cenario.estacao(ESTACOES[est], -1, [this.fora]); this.figurantes = ['rainha', ...Object.keys(FORMIGAS)].map((t, i) => { const o = novoBicho(t, i ? .82 : 1.28); this.fora.cena.add(o); o.userData.a = i ? i * 1.02 : 0; return o; }); },
  menuInicio() {
    const s = temJogo(); $('#inicio').hidden = false; $('#hud').hidden = true; this.estado = 'inicio'; this.voltaInicio = null; this.ctrl.menu = true; $('#inicio-texto').textContent = s ? `Seu reino na ${LUGARES[s.lugar].nome.toLowerCase() === 'parquinho' ? 'areia do parquinho' : LUGARES[s.lugar].nome.toLowerCase()} está esperando: ${s.formigas.length} formigas, ano ${s.ano}.` : 'Você é o espírito do reino. Voe por tudo, cuide da toca, da rainha e dos ovos e comande as formigas num mundo gigante.';
    $('#inicio-botoes').innerHTML = `${s ? '<button id="btn-continuar" class="btn" type="button">Continuar</button>' : ''}<button id="btn-novo-reino" class="btn ${s ? 'claro' : ''}" type="button">${s ? 'Novo reino' : 'Jogar'}</button><button id="btn-como-jogar" class="btn claro" type="button">Como jogar</button>`; if (this.ctrl.tipo !== 'toque') $('#inicio-botoes button').focus({ focusVisible: true });
    $('#btn-continuar')?.addEventListener('click', () => this.entra(temJogo())); $('#btn-novo-reino').onclick = () => { Som.liga(); Som.som('clique'); this.escolheLugar(!!s); }; $('#btn-como-jogar').onclick = () => { Som.liga(); this.telas.como(() => { this.ctrl.menu = true; }); };
  },
  escolheLugar(tem) {
    this.voltaInicio = () => this.menuInicio(); $('#inicio-texto').textContent = `Onde vai ser a sua toca?${tem ? ' Começar de novo apaga o reino guardado.' : ''}`; $('#inicio-botoes').innerHTML = Object.entries(LUGARES).map(([k, l]) => `<button id="btn-lugar-${k}" class="lugar" type="button" data-lugar="${k}"><h3>${l.nome}</h3><p>${l.resumo}</p><small>${l.dica}</small></button>`).join('');
    let t; for (const b of $('#inicio-botoes').children) { const ve = () => { clearTimeout(t); t = setTimeout(() => this.estado === 'inicio' && this.fundo(b.dataset.lugar), 160); }; b.addEventListener('focus', ve); b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && ve()); b.onclick = () => { clearTimeout(t); this.entra(novoReino(b.dataset.lugar), true); }; } $('#inicio-botoes button').focus({ focusVisible: this.ctrl.tipo !== 'toque' });
  },
  entra(J, novo) {
    Som.liga(); this.fundo(J.lugar, J.estacao); for (const o of this.figurantes) this.fora.cena.remove(o); this.figurantes = null; if (J.salas.length < PLANTA.length) for (const p of PLANTA) if (!J.salas.some(s => s.id === p.id)) J.salas.push({ id: p.id, tipo: null, nivel: 1, prog: 0, cavando: false, bicho: null, dentro: 'tesouro' });
    this.toca = new Toca(J.lugar, J.salas, leve); this.cenario.prepara(this.toca.cena); this.reino = new Reino(J, this.toca, this.fora, (t, ...a) => this.fala(t, ...a)); this.cenario.estacao(ESTACOES[J.estacao], -1, [this.toca, this.fora]); Som.estacao(J.estacao); this.aplicaConf();
    this.vista = 'toca'; this.camT = { x: 0, y: -10, d: 50, px: 0, py: 0 }; this.zoomAlvo = 27; this.fila = []; this.cine = null; $('#inicio').hidden = true; $('#hud').hidden = false; document.activeElement?.blur?.(); this.ctrl.menu = false; this.ctrl.solta(); this.estado = 'jogo'; this.voltaInicio = null; this.telas.hud(); this.reino.salva(); if (novo) this.telas.faixa('Seu reino!', 'Você é a luz do reino. A rainha e as formigas seguem as suas ordens.');
  },
  sair() { const l = this.reino.J.lugar, e = this.reino.J.estacao; this.joga(this.toca.cena); this.toca = null; this.reino = null; this.fora.lugar = ''; $('#rotulos').innerHTML = ''; this.telas.vivos.clear(); this.fundo(l, e); this.menuInicio(); },
  aplicaConf() { const c = this.reino.J.conf; Som.volumes(c.musica, c.efeitos); this.ctrl.semTremer = !c.tremer; },
  ligaBotoes() {
    const c = (id, n) => $(id).addEventListener('click', () => { Som.liga(); this.botao(n); }); c('#btn-pausar', 'pausa'); c('#btn-mochila', 'mochila'); c('#btn-reino', 'reino'); c('#btn-toca', 'toca'); c('#btn-camera-fora', 'cameraFora'); c('#btn-outra-camera', 'outraCamera'); c('#btn-chamar', 'chamar'); c('#btn-mandar', 'mandar'); c('#btn-correr', 'correr'); const a = $('#btn-acao'); a.addEventListener('pointerdown', e => { Som.liga(); this.ctrl.segura.botao = true; this.botao('acao'); try { a.setPointerCapture(e.pointerId); } catch { /* tudo bem */ } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) a.addEventListener(n, () => (this.ctrl.segura.botao = false)); a.addEventListener('contextmenu', e => e.preventDefault());
    $('#rotulos').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || this.estado !== 'jogo' || this.telas.aberto) return; const d = b.dataset, R = this.reino; Som.liga(); Som.som('clique'); if (d.sala) this.telas.sala(d.sala); if (d.cavar) { R.cavar(d.cavar); this.telas.aviso('As formigas foram cavar! Segure o botão para a sua luz ajudar.', 'escavadora'); } if (d.bicho) { const q = R.bichos.find(x => x.id === d.bicho); if (q) this.telas.bicho(q); } });
    for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => Som.liga(), { passive: true }); document.addEventListener('visibilitychange', () => { Som.pausa(document.hidden); if (document.hidden && this.estado === 'jogo') { this.reino.salva(); if (!this.telas.aberto) this.telas.pausa(); } }); addEventListener('pagehide', () => this.reino?.salva());
  },
  botao(n, x) {
    if (n === 'controleLigado') { this.telas?.aviso(this.ctrl.tipo === 'ps' ? 'Controle de PlayStation ligado!' : 'Controle ligado!'); return; } if (n === 'controleDesligado') { this.telas?.aviso('O controle desligou.'); if (this.estado === 'jogo' && !this.telas.aberto) this.telas.pausa(); return; } if (n === 'trocouControle') return; Som.liga();
    if (this.ctrl.menu) { this.telas.navega(n); return; } if (this.estado !== 'jogo') return; const R = this.reino, T = this.telas;
    if (n === 'clicou') this.clicou(...x); else if (n === 'pausa') T.pausa(); else if (n === 'painel') T.mandar({ missao: 'coletar' }); else if (n === 'mochila') T.mochila(); else if (n === 'reino') T.colonia(); else if (n === 'toca') T.toca(); else if (n === 'cameraFora') this.trocaVista(); else if (n === 'outraCamera') { this.indice++; Som.som('clique'); } else if (n === 'centro') { if (R.lug === 'toca') R.esp.alvo = V(R.rainha.p.x + 3, R.rainha.p.y + 1.5, 0); else R.esp.alvo = V(0, 0, 5); }
    else if (n === 'acao') this.age(false); else if (n === 'correr') R.corre(); else if (n === 'mandar') { const q = R.mandarAlvo(this.alvo); if (q) T.aviso(`${q} ${q > 1 ? 'formigas foram' : 'formiga foi'}!`); else T.mandar(this.alvo?.tipo === 'bicho' ? { missao: 'atacar', bicho: this.alvo.o } : { missao: 'coletar' }); }
    else if (n === 'chamar') { if (R.lug === 'toca') T.ovo(); else { const q = R.chamar(); T.aviso(q ? `${q} ${q > 1 ? 'formigas vão seguir' : 'formiga vai seguir'} a sua luz.` : 'Nenhuma formiga livre agora.'); } }
  },
  age(cont) { this.resolve(this.alvo, this.reino.agir(this.alvo, cont)); },
  resolve(a, r) { const T = this.telas; if (r === 'entrada') this.reino.muda('toca'); if (r === 'saida') this.reino.muda('fora'); if (r === 'sala') T.sala(a.o.id); if (r === 'rainha') T.rainha(); if (r === 'bicho') T.bicho(a.o); if (r === 'formiga') T.ficha(a.o, false, null, true); },
  // clicar direto numa formiga, num bicho, na rainha ou na comida; no chão, a luz voa até lá
  clicou(x, y) {
    const R = this.reino, E = R.esp, l = [], poe = (tipo, o, p, h, extra = 0) => { v1.set(p.x, p.y + h, p.z).project(this.camP); if (v1.z > 1) return; const d = Math.hypot((v1.x + 1) / 2 * innerWidth - x, (1 - v1.y) / 2 * innerHeight - y) + extra; if (d < 46) l.push({ tipo, o, p, d }); };
    for (const f of R.J.formigas) if (f._lug === R.lug) poe('formiga', f, f._p, .5, 6); for (const b of R.bichos) if (b._lug === R.lug && b._est !== 'foge') poe('bicho', b, b._p, 1, -14); if (R.lug === 'toca') poe('rainha', R.rainha, R.rainha.p, .9, -12); else for (const n of R.nos) poe(n.classe, n, n.p, .5);
    const a = l.sort((p, q) => p.d - q.d)[0]; Som.som('clique'); if (a) { E.alvo = a.p.clone(); this.resolve(a, a.tipo === 'formiga' ? 'formiga' : R.agir(a, false)); return; }
    v1.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, .5).unproject(this.camP).sub(this.camP.position).normalize(); const k = R.lug === 'toca' ? -this.camP.position.z / v1.z : (E.fora.y - this.camP.position.y) / v1.y; if (k > 0 && k < 90) E.alvo = this.camP.position.clone().addScaledVector(v1, k);
  },
  trocaVista() { this.reino.muda(this.reino.lug === 'toca' ? 'fora' : 'toca'); },
  olhaPara(p, t) { if (this.vista === 'toca') { this.cine = { x: p.x, y: p.y, t, d: 17 }; this.reino.esp.alvo = V(p.x + 2.4, p.y + 1.4, 0); } },
  fala(t, a, b, c) {
    const T = this.telas, nomes = g => Object.entries(g).filter(e => e[1] > 0).map(([k, n]) => `${n} ${k === 'comida' ? 'de comida' : k === 'folhas' ? 'folhas' : ITENS[k].nome.toLowerCase().replace(/^\S+/, w => (n > 1 ? w + 's' : w))}`).join(', ');
    if (t === 'aviso') T.aviso(a); if (t === 'missao') T.aviso(`Missão feita! Você ganhou ${nomes(a.premio)}.`, 'petala', 5200); if (t === 'estacao') { T.faixa(a.nome, a.aviso); Som.estacao(this.reino.J.estacao); } if (t === 'achou') T.aviso(b ? `${b.nome} trouxe: ${ITENS[a].nome}` : `Guardou: ${ITENS[a].nome}`, a); if (t === 'mais') { const p = this.naTela(a, 1.2); if (p) T.sobe(p.x, p.y, b); } if (t === 'subiu') T.aviso(`${a.nome} subiu para o nível ${a.nivel}!`, a.tipo);
    if (t === 'venceu') { T.aviso(`${BICHOS[a.tipo].nome} foi embora! Deixou ${nomes(b)}.`, a.tipo, 5000); this.ctrl.treme(.7, 220); } if (t === 'acheiBicho') { this.olhaPara({ x: SALA[a.id].x, y: SALA[a.id].y }, 2); T.aviso(`Tem um bicho aqui: ${BICHOS[a.bicho.tipo].nome}, nível ${a.bicho.nivel}!`, a.bicho.tipo, 5500); } if (t === 'tesouro') { this.olhaPara({ x: SALA[a.id].x, y: SALA[a.id].y }, 2); T.aviso(`Lugar novo aberto! Você achou ${nomes(b)}.`, 'casca', 5500); } if (t === 'vaiNascer') this.fila.push(a); if (t === 'ai') this.ctrl.treme(.6, 140);
    if (t === 'mudou') { this.vista = a; this.cine = null; const p = this.reino.luz; if (a === 'fora') this.camF.foco.copy(p); else { this.camT.x = p.x; this.camT.y = p.y; } }
  },
  naTela(p, sobe = 0) { v1.set(p.x, p.y + sobe, p.z).project(this.camP); if (v1.z > 1 || Math.abs(v1.x) > 1.05 || Math.abs(v1.y) > 1.05) return null; const x = (v1.x + 1) / 2 * innerWidth, y = (1 - v1.y) / 2 * innerHeight, r = this.caixaPip; return r && x > r.x - 50 && y < r.bottom + 14 && y > r.y - 20 ? null : { x, y: Math.max(y, innerWidth > 700 ? 88 : 60) }; },

  // ---------- câmeras ----------
  cameraToca(cam, x, y, d, asp) { cam.fov = 36; cam.aspect = asp; cam.updateProjectionMatrix(); const k = asp < 1 ? Math.min(1.75, 1.15 / asp) : 1; d *= k; cam.position.set(x, y + d * .2 + .6, d); cam.lookAt(x, y + .4, -1.6); },
  cameraFora(cam, foco, ang, inc, d, asp) {
    cam.fov = asp < 1 ? 62 : 48; cam.aspect = asp; cam.updateProjectionMatrix(); const f = this.fora; let k = d; const cx = Math.sin(ang) * Math.cos(inc), cy = Math.sin(inc), cz = Math.cos(ang) * Math.cos(inc); for (let s = 1.5; s <= d; s += .6) { const x = foco.x + cx * s, z = foco.z + cz * s, y = foco.y + 1 + cy * s; if (y < 9 && f.obst.some(o => o.r > 1.8 && (o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + .4) ** 2)) { k = Math.max(2.6, s - .8); break; } }
    const x = foco.x + cx * k, z = foco.z + cz * k; cam.position.set(x, Math.max(foco.y + 1 + cy * k, f.altura(x, z) + .8), z); cam.lookAt(foco.x, foco.y + 1.1, foco.z);
  },
  acompanhada() { const l = this.reino.J.formigas.filter(f => f._lug === 'fora'); return l.length ? l[((this.indice % l.length) + l.length) % l.length] : null; },
  cameras(dt) {
    const R = this.reino, C = this.ctrl, E = R.esp, asp = innerWidth / innerHeight, a = C.gastaArrasto(), z = C.gastaZoom(), T = this.camT, F = this.camF, [ox, oy] = C.olha;
    if (this.vista === 'toca') {
      const e = T.d * .0011 * (asp < 1 ? 1.4 : 1), dx = -a[0] * e + ox * dt * T.d * .8, dy = a[1] * e - oy * dt * T.d * .8; if (dx || dy) { E.toca.x += dx; E.toca.y += dy; E.alvo = null; this.cine = null; } this.zoomAlvo = limita((this.zoomAlvo || 27) * (1 + z * .12), 11, 72);
      let tx = E.toca.x, ty = E.toca.y - .6, d = this.zoomAlvo; if (this.cine) { this.cine.t -= dt; tx = this.cine.x; ty = this.cine.y; d = Math.min(d, this.cine.d); if (this.cine.t <= 0) this.cine = null; } T.x = amortece(T.x, tx, 6, dt); T.y = amortece(T.y, ty, 6, dt); T.d = amortece(T.d, d, 3.4, dt); this.cameraToca(this.camP, T.x, T.y, T.d, asp); v2.set(T.x, T.y, 0); this.toca.segue(v2, this.camP); this.foco = v2.clone();
    } else {
      F.ang -= a[0] * .0055 + ox * dt * 2.6; F.inc = limita(F.inc + a[1] * .004 + oy * dt * 1.5, .12, 1.3); F.dAlvo = limita((F.dAlvo || 15) * (1 + z * .12), 6, 36); F.d = amortece(F.d, F.dAlvo, 5, dt); const p = E.fora; F.foco.lerp(p, F.foco.distanceTo(p) > 30 ? 1 : 1 - Math.exp(-9 * dt)); this.cameraFora(this.camP, F.foco, F.ang, F.inc, F.d, asp); this.fora.segue(F.foco, this.camP); this.foco = F.foco;
    }
    // câmera pequena: mostra o lado que você não está vendo
    let pip = null; const caixa = $('#pip'), r = caixa.getBoundingClientRect(); this.caixaPip = r.width > 20 ? r : null; if (r.width > 20) { const c = this.camPip; let nome; if (this.vista === 'toca') { const f = this.acompanhada(), alvo = f ? f._p : v1.set(0, .5, 0); this.fp ||= V(); this.fp.lerp(alvo, this.fp.distanceTo(alvo) > 20 ? 1 : 1 - Math.exp(-5 * dt)); this.cameraFora(c, this.fp, this.t * .12, .5, f ? 7.5 : 12, r.width / r.height); this.fora.segue(this.fp, c); nome = f ? `Lá fora: ${f.nome}` : 'Lá fora: a entrada'; pip = { cena: this.fora.cena, cam: c, foco: this.fp.clone() }; } else { const l = [['salao', 'O trono'], ['bercario', 'O berçário'], ['despensa', 'A despensa'], ['dormitorio', 'O dormitório']], q = SALA[l[this.indice % 4][0]]; nome = `Na toca: ${l[this.indice % 4][1].toLowerCase()}`; this.cameraToca(c, q.x, q.y, 19, r.width / r.height); this.toca.segue(v2.set(q.x, q.y, 0), c); pip = { cena: this.toca.cena, cam: c, foco: v2.clone() }; } Object.assign(pip, { x: r.x, y: r.y, w: r.width, h: r.height }); if (this.nomePip !== nome) $('#pip-nome').textContent = this.nomePip = nome; }
    return pip;
  },

  // ---------- nomes, botões e mapinha ----------
  rotulos() {
    const R = this.reino, T = this.telas, J = R.J, K = n => `<kbd>${this.ctrl.tecla(n)}</kbd>`; const bic = b => { const p = this.naTela(b._p, (b.tipo === 'louva' ? 4.6 : 2.6) * b._o.scale.x); if (!p) return; const a = b._av && this.t - b._tav < .6 ? b._av : (b._tav = this.t, b._av = R.avalia(b, R.grupoAtual())), mx = vidaDoBicho(b.tipo, b.nivel); T.rotulo('b' + b.id, p.x, p.y, 'bicho ' + a.cor, `<span><i class="nv">Nível ${b.nivel}</i>${BICHOS[b.tipo].nome}</span>${b.vida < mx ? `<i class="barra"><i style="width:${Math.max(0, b.vida / mx * 100).toFixed(0)}%"></i></i>` : ''}`, { bicho: b.id }); };
    if (this.vista === 'toca') { for (const s of J.salas) { const q = SALA[s.id]; if (s.prog >= 1) { if (s.bicho) continue; const p = this.naTela(v2.set(q.x, q.y + q.ry * .62, -1)); if (p) T.rotulo('s' + s.id, p.x, p.y, 'sala', s.tipo ? `${SALAS[s.tipo].nome}${s.nivel > 1 ? ` ${s.nivel}` : ''}` : 'Construir aqui', { sala: s.id }); } else if (R.podeCavar(s)) { const p = this.naTela(v2.set(q.x, q.y, 0)); if (p) T.rotulo('c' + s.id, p.x, p.y, 'cavar' + (s.cavando ? ' indo' : ''), s.cavando ? `Cavando ${Math.floor(s.prog * 100)}%` : 'Cavar', { cavar: s.id }); } } for (const o of J.ovos) { const p = this.naTela(o._o.position, 1.1); if (p) T.rotulo('o' + o.id, p.x, p.y, 'ovo', o.t > .98 ? 'Nascendo!' : `${Math.ceil((1 - o.t) * R.tempoOvo())}s`); } for (const b of R.bichos) if (b._lug === 'toca' && b._est !== 'foge') bic(b); }
    else { for (const b of R.bichos) if (b._lug === 'fora' && b._est !== 'foge' && b._p.distanceTo(this.foco) < 34) bic(b); }
    const a = this.alvo; if (a) { const p = this.naTela(a.p, a.tipo === 'bicho' ? -.6 : a.tipo === 'item' ? 1.7 : a.tipo === 'comida' || a.tipo === 'folha' ? 1.6 : a.tipo === 'rainha' ? 2.6 : .9); const seg = J.formigas.some(f => f.missao === 'seguir'); if (p && this.ctrl.tipo !== 'toque') T.rotulo('dica', p.x, p.y + (a.tipo === 'bicho' ? 40 : 0), 'dica', `<span>${K('acao')}${a.tipo === 'item' ? `Mandar pegar ${ITENS[a.o.tipo].nome.toLowerCase()}` : EXIGE[a.tipo]}</span>${a.tipo === 'bicho' && seg ? `<span>${K('mandar')}Atacar com quem segue</span>` : ''}`); }
    T.limpaRotulos();
  },
  acoes() {
    const R = this.reino, a = this.alvo, p = (id, k, t) => { const b = $(id), h = this.ctrl.tecla(k) + t; if (b._h === h) return; b._h = h; b.firstElementChild.innerHTML = `<kbd>${this.ctrl.tecla(k)}</kbd>`; b.lastElementChild.textContent = t; };
    p('#btn-acao', 'acao', a ? EXIGE[a.tipo] : 'Brilhar'); p('#btn-chamar', 'chamar', R.lug === 'toca' ? 'Botar ovo' : 'Chamar'); p('#btn-mandar', 'mandar', 'Mandar'); p('#btn-correr', 'correr', 'Voar rápido'); $('#btn-acao').classList.toggle('nao', !a); const k = $('#btn-camera-fora kbd'), h = this.ctrl.tecla('cameraFora'); if (k.textContent !== h) k.textContent = h;
  },
  mapa() {
    const m = $('#mapa'), g = m.getContext('2d'), R = this.reino; m.hidden = this.vista !== 'fora'; if (m.hidden) return; const c = this.foco, e = 2.6, s = Math.sin(this.camF.ang), k = Math.cos(this.camF.ang); g.clearRect(0, 0, 240, 240); const P = (x, z, max = 108) => { const dx = x - c.x, dz = z - c.z; let X = (dx * k - dz * s) * e, Y = (dx * s + dz * k) * e; const d = Math.hypot(X, Y); if (d > max) { if (max < 108) { X *= max / d; Y *= max / d; } else return null; } return [120 + X, 120 + Y]; }, bola = (p, r, cor) => { if (!p) return; g.fillStyle = cor; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill(); };
    for (const o of this.fora.obst) if (o.r > 2) bola(P(o.x, o.z), o.r * e, 'rgba(255,245,223,.16)'); for (const n of R.nos) bola(P(n.p.x, n.p.z), n.classe === 'item' ? 6 : 5, { comida: '#ffcf6b', folha: '#8fdc4f', item: '#7fe0ff' }[n.classe]); for (const b of R.bichos) if (b._lug === 'fora' && b._est !== 'foge') bola(P(b._p.x, b._p.z), 8, { bom: '#4fae3a', medio: '#eda212', ruim: '#dd4b3e' }[b._av?.cor] || '#eda212'); for (const f of R.J.formigas) if (f._lug === 'fora') bola(P(f._p.x, f._p.z), 3.4, '#fff'); const h = P(0, 0, 98); bola(h, 13, '#fff5df'); g.fillStyle = '#4a2e1c'; g.beginPath(); g.moveTo(h[0], h[1] - 8); g.lineTo(h[0] + 8, h[1]); g.lineTo(h[0] + 5, h[1]); g.lineTo(h[0] + 5, h[1] + 7); g.lineTo(h[0] - 5, h[1] + 7); g.lineTo(h[0] - 5, h[1]); g.lineTo(h[0] - 8, h[1]); g.fill();
    { const p = P(R.esp.fora.x, R.esp.fora.z), f = R.esp.frente, a = Math.atan2(f.x * k - f.z * s, -(f.x * s + f.z * k)); if (p) { g.save(); g.translate(...p); g.rotate(a); g.fillStyle = '#ffb52e'; g.strokeStyle = '#3a2416'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.stroke(); g.fill(); g.restore(); } }
  },
  nascimentos(dt) {
    if (!this.fila.length || this.telas.aberto) return; const R = this.reino, o = this.fila[0], luta = R.bichos.some(b => b._bravo > 0 && b._lug === R.lug && b._p.distanceTo(R.luz) < 9), fichas = R.J.conf.fichas; if (fichas && luta) return;
    if (!o._cena) { o._cena = this.vista === 'toca' && fichas ? 1.9 : .01; if (o._cena > 1) { this.cine = { x: o._o.position.x, y: o._o.position.y + .6, t: 3.6, d: 8.5 }; } } o._cena -= dt; o._o.rotation.z = Math.sin(this.t * 34) * .2; if (o._cena > 0) return;
    if (!o._f) { o._f = R.nasce(o); o._e2 = fichas && this.vista === 'toca' ? 1.1 : 0; this.ctrl.treme(.3, 200); } if ((o._e2 -= dt) > 0) return; this.fila.shift(); if (fichas) this.telas.ficha(o._f, true); else this.telas.aviso(`Nasceu ${o._f.nome}, ${FORMIGAS[o._f.tipo].nome.toLowerCase()}!`, o._f.tipo);
  },

  quadro() {
    requestAnimationFrame(() => this.quadro()); const n = performance.now(), real = (n - this.relogio) / 1000, dt = Math.min(.05, real); this.relogio = n; if (document.hidden) return; this.t += dt; U.uR.value += dt; this.ctrl.quadro(dt); Som.toca(); this.cenario.ajustaPeso(real);
    if (this.estado === 'inicio') {
      const F = this.fora, a = this.t * .07 + .5; this.cenario.estacao(ESTACOES[this.estInicio], dt, [F]); this.figurantes.forEach((o, i) => { if (!i) { o.position.set(-.2, F.altura(-.2, 3) + .02, 3); o.rotation.y = .5 + Math.sin(this.t * .4) * .3; o.userData.u.uT.value += dt * 3; o.userData.u.uAnda.value = .08; return; } const g = o.userData.a + this.t * .16, r = 5.6 + (i % 2) * .9, x = Math.sin(g) * r, z = Math.cos(g) * r; o.position.set(x, F.altura(x, z), z); o.rotation.y = g + Math.PI / 2; o.userData.u.uT.value += dt * 6; o.userData.u.uAnda.value = 1; }); const asp = innerWidth / innerHeight; v2.set(asp > 1 ? -2.6 : 0, asp > 1 ? .9 : .1, 1.5); this.cameraFora(this.camP, v2, Math.sin(a) * .5, .24, asp > 1 ? 11 : 13, asp); F.segue(v2, this.camP); this.ctrl.gastaArrasto(); this.ctrl.gastaZoom(); this.cenario.desenha(F.cena, this.camP, v2, null); if (this.telas?.aberto) this.mostra.quadro(dt); return;
    }
    const R = this.reino, parado = !!this.telas.aberto; R.vista = this.vista; const par = { mov: this.cine?.d < 10 ? [0, 0] : this.ctrl.mov };
    if (!parado) { R.passo(dt, par, this.camF.ang); R.fimQuadro(); this.alvo = R.alvo(); if (this.ctrl.segurando) this.age(true); this.nascimentos(dt); } else this.mostra.quadro(dt);
    if (!this.reino) return; this.cenario.estacao(R.est, dt, [this.toca, this.fora]); const pip = this.cameras(parado ? 0.0001 : dt); (this.vista === 'toca' ? this.toca : this.fora) && (R.faiscas[this.vista].cam = this.camP.quaternion); this.cenario.desenha(this[this.vista].cena, this.camP, this.foco, pip);
    if (!parado) this.rotulos(); if ((this.tLento += real) > .12) { this.tLento = 0; this.telas.hud(); this.acoes(); this.mapa(); }
  },
};
window.__jogo = jogo; jogo.comeca().catch(e => { console.error(e); $('#inicio-texto').textContent = 'Este aparelho não conseguiu abrir o 3D. Tente atualizar o navegador.'; });
