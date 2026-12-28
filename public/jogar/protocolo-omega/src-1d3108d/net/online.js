// Conexão com o servidor online do queres.games (dentro do Worker do Fúria, em /online/protocolo-omega/).
// Só números passam pela sala (sem chat). O nome de cada soldado é o apelido da conta, que o servidor põe sozinho.
// Para testar no computador: ?online=ws://localhost:8787/online/protocolo-omega (só vale com o jogo em localhost).
const CAMINHO = '/online/protocolo-omega';
const LOCAL = /^(localhost|127\.0\.0\.1)$/;
const TESTE = /^wss?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/online\/protocolo-omega\/?$/;
export const CODIGO_RE = /^[A-HJ-NP-Z2-9]{4}$/; // 4 letras e números, sem 0/O/1/I (o mesmo do servidor)
export const MAX_AMIGOS = 4;

function enderecos() {
  let ws = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}${CAMINHO}`;
  const teste = new URLSearchParams(location.search).get('online');
  if (teste && LOCAL.test(location.hostname) && TESTE.test(teste)) ws = teste.replace(/\/$/, '');
  return { ws, http: ws.replace(/^ws/, 'http') };
}

// O servidor online está no ar? Fora do queres.games (ou com o servidor fora do ar) o botão nem aparece.
export async function onlineNoAr() {
  const ctrl = new AbortController(); const relogio = setTimeout(() => ctrl.abort(), 6000);
  try {
    const r = await fetch(`${enderecos().http}/saude`, { cache: 'no-store', credentials: 'omit', signal: ctrl.signal });
    if (!r.ok) return false;
    const j = await r.json(); return !!(j && j.ok && j.banco);
  } catch (e) { return false; } finally { clearTimeout(relogio); }
}

// conta do site (janela pronta de criar conta / entrar)
let contaP = null;
export function conta() {
  if (window.QGConta) return Promise.resolve(window.QGConta);
  return contaP ||= new Promise((ok) => { const s = document.createElement('script'); s.src = '/conta.js?v=2'; s.onload = () => ok(window.QGConta || null); s.onerror = () => { contaP = null; s.remove(); ok(null); }; document.head.append(s); });
}

// Pede ao servidor um código novo de sala (precisa estar logado). { codigo } ou { erro, login }.
export async function codigoNovo() {
  try {
    const r = await fetch(`${enderecos().http}/nova`, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: '{}' });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.codigo) return { codigo: j.codigo };
    return r.status === 401 ? { erro: 'Entre na sua conta para jogar com amigos.', login: true } : { erro: 'Não deu para criar a sala agora. Tente de novo.' };
  } catch (e) { return { erro: 'Sem conexão com o servidor. Confira a internet.' }; }
}

const RECUSAS = { 1: 'Esse código já está em uso. Crie outra sala.', 2: 'Não achei essa sala. Confira o código com o seu amigo.', 3: 'Essa sala está cheia (4 pessoas).' };

// Entra numa sala (ou cria). aoReceber(msg) recebe cada mensagem; aoFechar({ motivo, fim }) é chamado uma vez quando a
// conexão acaba (fim = true quando não adianta tentar de novo).
export function conectar({ codigo, criar }, aoReceber, aoFechar) {
  let fechado = false, recusa = null, abriu = false, sock;
  const fechar = (motivo, fim) => { if (fechado) return; fechado = true; aoFechar({ motivo, fim, abriu }); };
  try { sock = new WebSocket(`${enderecos().ws}/sala/${codigo}?modo=${criar ? 'criar' : 'entrar'}`); } catch (e) { setTimeout(() => fechar('Sem conexão com o servidor.', false), 0); return { enviar() {}, sair() {}, fila: () => 0 }; }
  // internet que some sem avisar: se a mensagem fica parada na fila (ou nem abre), considera que a conexão caiu
  let preso = 0; const vigia = setInterval(() => { if (fechado) { clearInterval(vigia); return; } const ruim = sock.readyState !== 1 || sock.bufferedAmount > 0 || navigator.onLine === false; preso = ruim ? preso + 1 : 0; if (preso >= (sock.readyState === 0 ? 10 : 5)) { clearInterval(vigia); try { sock.close(); } catch (e) { /* já fechada */ } fechar(abriu ? 'A conexão caiu.' : 'Não deu para entrar na sala. Confira a internet.', false); } }, 1000);
  sock.addEventListener('open', () => sock.send('{"t":"join"}'));
  sock.addEventListener('message', (e) => {
    let m; try { m = JSON.parse(e.data); } catch (x) { return; }
    if (!m || typeof m.t !== 'string') return;
    if (m.t === 'error') { recusa = RECUSAS[m.n] || 'Não deu para entrar na sala.'; return; }
    if (m.t === 'welcome') abriu = true;
    if (!fechado) aoReceber(m);
  });
  sock.addEventListener('close', (e) => { if (recusa) fechar(recusa, true); else if (e.code === 4001) fechar('Você entrou nesta sala em outra aba.', true); else fechar(abriu ? 'A conexão caiu.' : 'Não deu para entrar na sala. Confira a internet e se você entrou na sua conta.', false); });
  return {
    enviar(m) { if (!fechado && sock.readyState === 1) sock.send(JSON.stringify(m)); },
    fila: () => sock.bufferedAmount || 0,
    sair() { fechado = true; try { sock.close(1000, 'saiu'); } catch (e) { /* já fechada */ } },
  };
}
