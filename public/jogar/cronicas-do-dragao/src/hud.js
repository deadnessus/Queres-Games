// Tudo o que aparece por cima do jogo: vida, energia, missões, avisos e diálogos.

import { som } from './som.js';

const $ = (id) => document.getElementById(id);

// k: 1 = coração cheio, 0.5 = meio coração, 0 = vazio
const FORMA = 'M12 21 2.6 11.6A5.6 5.6 0 0 1 12 3.9a5.6 5.6 0 0 1 9.4 7.7Z';
function coracao(k) {
  const cheio = k >= 1;
  const meio = !cheio && k > 0
    ? `<defs><clipPath id="meioCoracao"><rect width="12" height="22"/></clipPath></defs><path d="${FORMA}" fill="#e8283f" clip-path="url(#meioCoracao)"/>`
    : '';
  return `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="${FORMA}" fill="${cheio ? '#e8283f' : '#3a2a2a'}"/>${meio}<path d="${FORMA}" fill="none" stroke="#1a0c0c" stroke-width="1.6"/>${cheio ? '<path d="M6.5 7.5a2.6 2.6 0 0 1 3-1.6" stroke="#ff9aa6" stroke-width="1.6" fill="none" stroke-linecap="round"/>' : ''}</svg>`;
}

let ultimaVida = '';
let ultimaMissao = '';
let avisoT = 0;
let dicaT = 0;
let flashT = 0;
let ultimoRugido = null;
let dlg = null;

export const hud = {
  mostrar(ver) { $('hud').classList.toggle('oculto', !ver); },

  vida(v, max) {
    const k = v + '/' + max;
    if (k === ultimaVida) return;
    ultimaVida = k;
    $('vida').innerHTML = Array.from({ length: max }, (_, i) => coracao(Math.max(0, Math.min(1, v - i)))).join('');
    $('vida').setAttribute('aria-label', `Vida: ${String(v).replace('.', ',')} de ${max}`);
  },

  energia(frac, cansado) {
    $('energiaBarra').style.transform = `scaleX(${Math.max(0, Math.min(1, frac))})`;
    $('energia').classList.toggle('cansado', cansado);
  },

  missao(principal, secundarias, esconder) {
    const k = principal + '|' + secundarias.join('|') + esconder;
    if (k === ultimaMissao) return;
    ultimaMissao = k;
    const el = $('missao');
    el.classList.toggle('oculto', !!esconder);
    el.textContent = '';
    const b = document.createElement('b');
    b.textContent = principal;
    el.appendChild(b);
    for (const s of secundarias) {
      const sp = document.createElement('span');
      sp.textContent = s;
      el.appendChild(sp);
    }
  },

  chefe(ver, frac, nome) {
    $('chefe').classList.toggle('oculto', !ver);
    if (ver) {
      $('chefeBarra').style.transform = `scaleX(${Math.max(0, frac)})`;
      if (nome && $('chefeNome').textContent !== nome) $('chefeNome').textContent = nome;
    }
  },

  // Arma equipada: o botão de cima mostra o nome (e só aparece se o herói tiver espada);
  // o botão de ataque vira "Espada" quando uma espada está equipada.
  arma(curto, temEspada, ehEspada) {
    $('bArma').classList.toggle('oculto', !temEspada);
    $('bArma').textContent = curto;
    $('bArma').setAttribute('aria-label', `Trocar arma (agora: ${curto})`);
    $('bGarra').textContent = ehEspada ? 'Espada' : 'Garra';
  },

  // Rugido do Dragão: o botão (celular) e a etiqueta "Rugido E" (computador)
  // só aparecem depois do Templo 2; enchem enquanto recarregam.
  rugido(tem, carga) {
    const k = tem ? Math.round(Math.max(0, Math.min(1, carga)) * 50) / 50 : -1;
    if (k === ultimoRugido) return;
    ultimoRugido = k;
    for (const id of ['bRugido', 'rugidoInd']) {
      const el = $(id);
      el.classList.toggle('oculto', !tem);
      el.classList.toggle('pronto', k >= 1);
      el.style.setProperty('--carga', Math.max(0, k));
    }
  },

  som(ligado) { $('bSom').textContent = ligado ? 'Som' : 'Mudo'; },

  aviso(texto, dur = 2.6) {
    $('aviso').textContent = texto;
    $('aviso').classList.add('ver');
    avisoT = dur;
  },

  dica(texto, dur = 9) {
    $('dica').textContent = texto;
    $('dica').classList.add('ver');
    dicaT = dur;
  },

  esconderDica() { dicaT = Math.min(dicaT, 0.01); },

  dano() {
    $('flash').classList.add('ver');
    flashT = 0.08;
  },

  // ---------- Diálogos ----------
  falar(linhas, aoFim) {
    dlg = { linhas, i: 0, n: 0, cheio: false, aoFim };
    this.esconderDica();
    $('dialogo').classList.remove('oculto');
    document.body.classList.add('falando');
    $('dMais').textContent = document.body.classList.contains('toque') ? 'Toque para continuar' : 'Enter ou clique para continuar';
    this.linha();
  },

  linha() {
    const [nome] = dlg.linhas[dlg.i];
    $('dNome').textContent = nome;
    $('dTexto').textContent = '';
    dlg.n = 0;
    dlg.cheio = false;
  },

  emDialogo() { return !!dlg; },

  atualizar(dt, avancar) {
    if (avisoT > 0) { avisoT -= dt; if (avisoT <= 0) $('aviso').classList.remove('ver'); }
    if (dicaT > 0) { dicaT -= dt; if (dicaT <= 0) $('dica').classList.remove('ver'); }
    if (flashT > 0) { flashT -= dt; if (flashT <= 0) $('flash').classList.remove('ver'); }
    if (!dlg) return;
    const texto = dlg.linhas[dlg.i][1];
    if (!dlg.cheio) {
      dlg.n += dt * 60;
      const n = Math.min(texto.length, Math.floor(dlg.n));
      $('dTexto').textContent = texto.slice(0, n);
      if (n >= texto.length) dlg.cheio = true;
    }
    if (avancar) {
      som('dialogo');
      if (!dlg.cheio) {
        dlg.cheio = true;
        $('dTexto').textContent = texto;
      } else {
        dlg.i++;
        if (dlg.i >= dlg.linhas.length) {
          const fim = dlg.aoFim;
          dlg = null;
          $('dialogo').classList.add('oculto');
          document.body.classList.remove('falando');
          if (fim) fim();
        } else this.linha();
      }
    }
  },

  fecharDialogo() {
    dlg = null;
    $('dialogo').classList.add('oculto');
    document.body.classList.remove('falando');
  },
};
