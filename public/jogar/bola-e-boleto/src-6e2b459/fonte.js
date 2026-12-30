// De onde vem o jogo que a tela mostra: deste aparelho (carreira solo, contra os clubes da máquina) ou da liga online (online.js).
// As telas só conhecem estas portas: v (a visão de quem está jogando), agir, clube, procurar e negociacao.
import * as W from './motor/mundo.js';
import { guardar } from './motor/save.js';

export function fonteLocal(m) {
  const f = {
    modo: m.modo, pid: m.presidentes[0].id, salvou: guardar(m), v: null,
    ler() { f.v = W.visao(m, f.pid); return f.v; },
    guardar() { f.salvou = guardar(m); },
    async agir(a) { const erro = W.agir(m, f.pid, a); if (!erro) f.guardar(); f.ler(); return erro; },
    async clube(id) { return W.verClube(m, id); },
    async procurar(filtro) { return W.procurar(m, f.pid, filtro); },
    async negociacao(jog) { return W.negociacao(m, f.pid, jog); },
    virar() { m = W.virar(m); f.guardar(); f.ler(); },
  };
  f.ler(); return f;
}
