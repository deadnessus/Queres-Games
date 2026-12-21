// Herói, aliados (Kira e Coral), sombras (inimigos) e bolas de fogo e de água.

import * as THREE from '../vendor/three.module.min.js';
import { heroiModelo, kiraModelo, sombraModelo } from './modelos.js';
import { clamp, girarPara, rnd, suave } from './util.js';
import { som, somFogo } from './som.js';
import { cores } from './efeitos.js';

const tmp = new THREE.Vector3();
const tmp2 = new THREE.Vector3();

// Tipos de asas (decisão do time): as Asas de Dragão são o prêmio do Templo 1;
// as Asas de Fogo vêm do Templo 3 e voam mais alto. "altura" = a que altura o herói voa.
export const ASAS = {
  dragao: { nome: 'Asas de Dragão', altura: 3.2, cor: '#c43b2f', brilho: '#7a1a10', chamas: false },
  fogo: { nome: 'Asas de Fogo', altura: 6.0, cor: '#ff8a1f', brilho: '#ff4a00', chamas: true },
};

// Armas do herói. A garra ele sempre tem; as espadas o Velho Ferreiro (Mundo 2) forja.
// tipo 'fogo' quase não machuca as Salamandras de Lava. (O time pode mudar os números aqui.)
// Rugido do Dragão (poder do Templo 2): serve em todos os mundos.
// Empurra e deixa tontos os inimigos em volta; no chefão, só machuca um pouco.
// Dano dos inimigos em corações (o time pode ajustar aqui). Golpe de inimigo comum = 1 x mundo;
// golpe de chefão = número do golpe x chefe. Lava e gêiser não mudam (são o chão, não inimigos).
export const DANO = { mundo1: 1.5, mundo2: 2, chefe: 1.5 };

export const RUGIDO = { cd: 9, raio: 9, dano: 22, danoChefe: 30, tonto: 2.6 };

export const ARMAS = {
  garra: { nome: 'Garra', curto: 'Garra', dano: 25, alcance: 2.8, meia: 1.25, cd: 0.38, tipo: 'garra', corte: '#ffe2a8', som: 'garra' },
  ferro: {
    nome: 'Espada de Ferro', curto: 'Ferro', dano: 32, alcance: 3.4, meia: 1.35, cd: 0.42, tipo: 'corte', corte: '#e8f2ff', som: 'espada',
    lamina: '#cfd6de', brilho: '#000000', intensidade: 0, guarda: '#8a8f96',
  },
  brasa: {
    nome: 'Espada de Brasa', curto: 'Brasa', dano: 40, alcance: 3.4, meia: 1.35, cd: 0.42, tipo: 'fogo', corte: '#ffb347', som: 'espada',
    lamina: '#ffb347', brilho: '#ff4a00', intensidade: 1.6, guarda: '#5a2a14',
  },
  obsidiana: {
    nome: 'Espada de Obsidiana', curto: 'Obsidiana', dano: 50, alcance: 3.9, meia: 1.5, cd: 0.62, tipo: 'corte', corte: '#c07bff', som: 'espada',
    lamina: '#2a1d33', brilho: '#7b2cff', intensidade: 0.7, guarda: '#1a1a1a',
  },
  // secreta: fica na fonte escondida do povo do Kraken. A água machuca muito as criaturas de lava.
  agua: {
    nome: 'Espada de Água', curto: 'Água', dano: 36, alcance: 3.6, meia: 1.4, cd: 0.4, tipo: 'agua', corte: '#7fe8ff', som: 'espada',
    lamina: '#6fdcff', brilho: '#1a8cff', intensidade: 1.1, guarda: '#1f4f7a',
  },
};

// Anima braços e pernas andando. "v" vai de 0 (parado) a 1 (correndo).
function andar(p, fase, v) {
  const s = Math.sin(fase) * v;
  p.pernaE.rotation.x = s * 0.8;
  p.pernaD.rotation.x = -s * 0.8;
  p.bracoE.rotation.x = -s * 0.7;
  p.bracoD.rotation.x = s * 0.7;
  p.corpo.position.y = 0.9 + Math.abs(Math.cos(fase)) * 0.06 * v;
}

// ======================= HERÓI =======================
export class Heroi {
  constructor(cena, jogo) {
    this.jogo = jogo;
    const m = heroiModelo();
    this.grupo = m.grupo;
    this.p = m.p;
    this.matOlho = m.matOlho;
    cena.add(this.grupo);
    this.pos = this.grupo.position;
    this.ant = new THREE.Vector3();
    this.vel = new THREE.Vector3();
    this.empurrao = new THREE.Vector3();
    this.esqDir = new THREE.Vector3();
    this.raio = 0.55;
    this.vidaMax = 6;
    this.temAsas = false;     // as asas são o prêmio do templo: sem elas, só pula
    this.tipoAsas = 'dragao'; // qual asa o herói usa (ver ASAS lá em cima)
    this.asasFixas = false;   // asas à mostra mesmo sem voar
    this.gastoVoo = 8;        // energia gasta por segundo voando
    this.arma = 'garra';      // garra ou uma das espadas (ver ARMAS lá em cima)
    this.temRugido = false;   // Rugido do Dragão: poder do Templo 2 (ver RUGIDO lá em cima)
    this.avisouSemRugido = false;
    this.avisouSemAsas = false;
    // sombrinha redonda no chão: mostra a altura do pulo e do voo
    this.sombraChao = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 18),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false }),
    );
    this.sombraChao.rotation.x = -Math.PI / 2;
    this.sombraChao.renderOrder = 1;
    cena.add(this.sombraChao);
    this.reiniciar(0, 19, Math.PI);
  }

  reiniciar(x, z, ang) {
    this.pos.set(x, 0, z);
    this.ant.copy(this.pos);
    this.ang = ang;
    this.vy = 0;
    this.noChao = true;
    this.voando = false;
    this.vooT = 0;
    this.batidaT = 0;
    this.vel.set(0, 0, 0);
    this.empurrao.set(0, 0, 0);
    this.vida = this.vidaMax;
    this.energia = 100;
    this.cansado = false;
    this.semFogoT = 1;
    this.invul = 0;
    this.garraT = 0;
    this.garraCd = 0;
    this.garraAcertou = true;
    this.esquivaT = 0;
    this.esquivaCd = 0;
    this.rugidoCd = 0;
    this.rugidoT = 0;
    this.fogo = false;
    this.fase = 0;
    this.quedaT = 0;
    this.asasT = 0;
    this.grupo.visible = true;
    this.grupo.rotation.set(0, ang, 0);
    this.p.corpo.rotation.set(0, 0, 0);
  }

  get frente() { return tmp2.set(Math.sin(this.ang), 0, Math.cos(this.ang)); }

  boca(alvo) {
    return alvo.set(this.pos.x + Math.sin(this.ang) * 0.35, this.pos.y + 1.62, this.pos.z + Math.cos(this.ang) * 0.35);
  }

  // Vira para o inimigo mais perto na frente (ajuda muito no celular).
  mirar() {
    const alvo = this.jogo.maisProximo(this.pos, 8, this.ang, 1.2, true);
    if (!alvo) return;
    // a Cobra é comprida: mira no pedaço dela que está mais perto
    const p = alvo.pontoPerto ? alvo.pontoPerto(this.pos) : alvo.pos;
    this.ang = Math.atan2(p.x - this.pos.x, p.z - this.pos.z);
  }

  atualizar(dt, e, cam) {
    const j = this.jogo;
    this.ant.copy(this.pos);
    this.invul = Math.max(0, this.invul - dt);
    this.garraCd -= dt;
    this.esquivaCd -= dt;

    if (this.vida <= 0) {
      // se cair voando, desce até o chão
      this.voando = false;
      if (this.pos.y > 0) {
        this.vy -= 26 * dt;
        this.pos.y = Math.max(0, this.pos.y + this.vy * dt);
      }
      this.atualizarSombraChao();
      this.quedaT += dt;
      this.p.corpo.rotation.x = -Math.min(1, this.quedaT * 2) * 1.2;
      this.grupo.visible = true;
      somFogo(false);
      return;
    }

    const F = cam.frente(), R = cam.direita();
    const mv = tmp.set(0, 0, 0).addScaledVector(R, e.mx).addScaledVector(F, e.my);
    const mag = Math.min(1, mv.length());

    // Esquiva
    if (e.esquiva && this.esquivaCd <= 0) {
      if (mag > 0.1) this.esqDir.copy(mv).normalize();
      else this.esqDir.set(Math.sin(this.ang), 0, Math.cos(this.ang));
      this.ang = Math.atan2(this.esqDir.x, this.esqDir.z);
      this.esquivaT = 0.22;
      this.esquivaCd = 0.7;
      som('esquiva');
    }
    if (this.esquivaT > 0) {
      this.esquivaT -= dt;
      this.pos.addScaledVector(this.esqDir, 19 * dt);
      j.efeitos.part(j.efeitos.luz, this.pos.x, 1 + Math.random(), this.pos.z, 0, 0.5, 0, 0.3, 0.3, 0.05, cores.azul, cores.roxoEsc);
    } else {
      const vmax = this.fogo ? 3.2 : this.voando ? 8.5 : 7;
      tmp2.copy(mv).multiplyScalar(vmax);
      this.vel.lerp(tmp2, suave(14, dt));
      this.pos.addScaledVector(this.vel, dt);
      if (mag > 0.15) this.ang = girarPara(this.ang, Math.atan2(mv.x, mv.z), (this.fogo ? 4 : 14) * dt);
    }
    this.pos.addScaledVector(this.empurrao, dt);
    this.empurrao.multiplyScalar(Math.exp(-7 * dt));
    j.mundo.resolver(this.pos, this.raio, this.ant, true);

    // Garra ou espadada (depende da arma equipada)
    const arma = ARMAS[this.arma] || ARMAS.garra;
    if (e.garra && this.garraCd <= 0 && this.esquivaT <= 0) {
      this.mirar();
      this.garraT = 0.3;
      this.garraCd = arma.cd;
      this.garraAcertou = false;
      som(arma.som);
    }
    if (this.garraT > 0) {
      this.garraT -= dt;
      if (!this.garraAcertou && this.garraT < 0.2) {
        this.garraAcertou = true;
        j.danoArco(this.pos, this.ang, arma.alcance, arma.meia, arma.dano, arma.tipo);
        j.efeitos.corte(this.pos, this.ang, arma.corte, arma.alcance / 2.8);
        if (arma.tipo === 'fogo') {
          j.efeitos.faiscas({ x: this.pos.x + Math.sin(this.ang) * 2, y: 1.1, z: this.pos.z + Math.cos(this.ang) * 2 }, 10, cores.fogoA, cores.fogoB, 4, 0.25);
        } else if (arma.tipo === 'agua') {
          j.efeitos.faiscas({ x: this.pos.x + Math.sin(this.ang) * 2, y: 1.1, z: this.pos.z + Math.cos(this.ang) * 2 }, 12, cores.branco, cores.azul, 4, 0.3);
        }
      }
    }

    // Rugido do Dragão: empurra e deixa tontos os inimigos em volta (recarrega sozinho)
    this.rugidoCd = Math.max(0, this.rugidoCd - dt);
    this.rugidoT = Math.max(0, this.rugidoT - dt);
    if (e.rugido) {
      if (!this.temRugido) {
        if (!this.avisouSemRugido) {
          this.avisouSemRugido = true;
          j.aviso('O Rugido do Dragão é o poder do Templo 2!', 2.4);
        }
      } else if (this.rugidoCd <= 0 && this.esquivaT <= 0) {
        this.rugidoCd = RUGIDO.cd;
        this.rugidoT = 0.55;
        j.rugido(this.pos);
      }
    }

    // Sopro de fogo
    if (this.cansado && this.energia >= 30) this.cansado = false;
    const fogoAgora = e.fogo && this.esquivaT <= 0 && !this.cansado && this.energia > 0;
    if (fogoAgora && !this.fogo) this.mirar();
    this.fogo = fogoAgora;
    somFogo(this.fogo);
    if (this.fogo) {
      this.energia -= 28 * dt;
      this.semFogoT = 0;
      if (this.energia <= 0) { this.energia = 0; this.cansado = true; }
      // voando, o fogo sai um pouco para baixo
      const dir = this.frente;
      if (this.pos.y > 0.8) { dir.y = -Math.min(0.5, this.pos.y * 0.13); dir.normalize(); }
      j.efeitos.sopro(this.boca(tmp), dir, dt);
      j.danoCone(this.pos, this.ang, 7.5, 0.6, 55 * dt);
    } else {
      this.semFogoT += dt;
      if (this.semFogoT > 0.35) this.energia = Math.min(100, this.energia + 24 * dt);
    }

    // Pulo. Apertando de novo no ar, o herói voa (gasta energia devagar).
    if (e.pular) {
      if (this.noChao) {
        this.vy = 9.5;
        this.noChao = false;
        som('pulo');
        j.efeitos.poeira(this.pos, 0.6, 8);
      } else if (this.voando) {
        this.voando = false;
      } else if (!this.temAsas) {
        if (!this.avisouSemAsas) {
          this.avisouSemAsas = true;
          j.aviso('Para voar, você precisa das asas do templo!', 2.4);
        }
      } else if (!this.cansado && this.energia > 8) {
        this.voando = true;
        this.vooT = 0;
        this.batidaT = 0.3;
        this.vy = Math.max(this.vy, 4);
        som('voar');
        j.efeitos.faiscas({ x: this.pos.x, y: this.pos.y + 1.2, z: this.pos.z }, 14, cores.ouro, cores.laranja, 4, 0.18);
      }
    }
    if (this.voando) {
      this.vooT += dt;
      const asa = ASAS[this.tipoAsas];
      const alt = asa.altura + Math.sin(this.vooT * 2.6) * 0.18;
      if (asa.chamas && Math.random() < 0.5) {
        j.efeitos.part(j.efeitos.luz, this.pos.x + rnd(-0.6, 0.6), this.pos.y + 1.1, this.pos.z + rnd(-0.6, 0.6), 0, -1.5, 0, 0.45, 0.35, 0.05, cores.fogoA, cores.fogoB);
      }
      this.vy += ((alt - this.pos.y) * 6 - this.vy) * Math.min(1, 6 * dt);
      this.energia -= this.gastoVoo * dt;
      this.semFogoT = 0;
      this.batidaT -= dt;
      if (this.batidaT <= 0) { som('asa'); this.batidaT = 0.42; }
      if (this.energia <= 0) {
        this.energia = 0;
        this.cansado = true;
        this.voando = false;
        j.aviso('Sem energia para voar!', 1.4);
      }
    } else if (!this.noChao) {
      this.vy -= 26 * dt;
    }
    if (!this.noChao) {
      this.pos.y += this.vy * dt;
      if (this.pos.y <= 0) {
        this.pos.y = 0;
        if (!this.voando) {
          if (this.vy < -7) { j.efeitos.poeira(this.pos, 0.8, 10); som('aterrissar'); }
          this.vy = 0;
          this.noChao = true;
        }
      }
    }
    this.atualizarSombraChao();

    this.animar(dt);
  }

  atualizarSombraChao() {
    const s = this.sombraChao;
    const h = this.pos.y;
    s.visible = h > 0.05;
    s.position.set(this.pos.x, 0.09, this.pos.z);
    s.material.opacity = 0.32 * (1 - Math.min(1, h / 7));
    s.scale.setScalar(1 - Math.min(0.45, h / 9));
  }

  // tipo: 'inimigo' (comum), 'chefe' ou 'terreno' (lava, gêiser): ver DANO lá em cima
  tomarDano(n, origem, tipo = 'inimigo') {
    if (this.invul > 0 || this.esquivaT > 0 || this.vida <= 0) return false;
    const mult = tipo === 'terreno' ? 1 : tipo === 'chefe' ? DANO.chefe
      : (this.jogo.noMundo2 && this.jogo.noMundo2() ? DANO.mundo2 : DANO.mundo1);
    n = Math.round(n * mult * 2) / 2;   // meio coração é o menor pedaço
    this.vida = Math.max(0, this.vida - n);
    this.invul = 1.1;
    this.voando = false;   // levar um golpe derruba do voo
    const dx = this.pos.x - origem.x, dz = this.pos.z - origem.z;
    const d = Math.hypot(dx, dz) || 1;
    this.empurrao.set((dx / d) * 10, 0, (dz / d) * 10);
    som('dano');
    this.jogo.aoHeroiFerido(n);
    return true;
  }

  animar(dt) {
    const p = this.p;
    const v = this.esquivaT > 0 ? 1 : Math.min(1, this.vel.length() / 7);
    this.fase += dt * (4 + 8 * v);
    andar(p, this.fase, v);
    p.corpo.rotation.x = v * 0.12 + (this.esquivaT > 0 ? 0.4 : 0);
    p.corpo.rotation.y = 0;
    p.bracoD.rotation.z = 0;
    if (this.garraT > 0) {
      const k = 1 - this.garraT / 0.3;
      p.bracoD.rotation.x = -2.4 + k * 3.4;
      p.bracoD.rotation.z = -0.3;
      p.corpo.rotation.y = (0.5 - k) * 0.9;
    }
    if (this.fogo) {
      p.cabeca.rotation.x = 0.2;
      p.bracoE.rotation.x = 0.5;
      p.bracoD.rotation.x = 0.5;
      p.corpo.rotation.x = -0.1;
    } else {
      p.cabeca.rotation.x = 0;
    }
    if (this.rugidoT > 0) {
      // rugindo: cabeça para trás e braços abertos
      const k = Math.sin(Math.min(1, this.rugidoT / 0.55) * Math.PI);
      p.cabeca.rotation.x = -0.5 * k;
      p.corpo.rotation.x = -0.25 * k;
      p.bracoE.rotation.z = 0.9 * k;
      p.bracoD.rotation.z = -0.9 * k;
    } else {
      p.bracoE.rotation.z = 0;
    }
    // no ar: pernas encolhidas; voando: corpo deitado para a frente
    if (!this.noChao && this.vida > 0) {
      if (this.voando) {
        p.corpo.rotation.x = 0.35 + v * 0.25 + (this.fogo ? -0.3 : 0);
        p.pernaE.rotation.x = 0.5 + Math.sin(this.vooT * 5) * 0.1;
        p.pernaD.rotation.x = 0.6 - Math.sin(this.vooT * 5) * 0.1;
      } else {
        p.pernaE.rotation.x = -0.8;
        p.pernaD.rotation.x = 0.3;
        if (this.garraT <= 0 && !this.fogo) { p.bracoE.rotation.x = -0.9; p.bracoD.rotation.x = -0.9; }
      }
    }
    p.capa.rotation.x = 0.12 + v * 0.7 + Math.sin(this.fase * 0.5) * 0.05 + (this.voando ? 0.6 : 0);
    this.matOlho.emissiveIntensity = this.fogo || this.rugidoT > 0 ? 4.5 : 1.6;
    // asas: aparecem voando (e ficam para sempre depois do poder do templo)
    p.asas.visible = this.voando || this.asasFixas;
    if (p.asas.visible) {
      this.asasT += dt * (this.voando ? 1.7 : 1);
      const bate = Math.sin(this.asasT * 7) * (this.voando ? 0.7 : 0.5);
      p.asaE.rotation.y = 0.3 + bate;
      p.asaD.rotation.y = -0.3 - bate;
    }
    // espada de brasa soltando faíscas
    if (this.arma === 'brasa' && Math.random() < 0.35) {
      p.pontaEspada.getWorldPosition(tmp);
      this.jogo.efeitos.part(this.jogo.efeitos.luz, tmp.x, tmp.y, tmp.z, 0, 0.8, 0, 0.35, 0.18, 0.03, cores.fogoA, cores.fogoB);
    }
    this.grupo.rotation.y = this.ang;
    this.grupo.visible = this.invul > 0 ? Math.floor(this.invul * 16) % 2 === 0 : true;
  }

  // Troca a arma: 'garra' esconde a espada; as espadas mudam de cor.
  equipar(nome) {
    const arma = ARMAS[nome] ? nome : 'garra';
    this.arma = arma;
    const a = ARMAS[arma];
    this.p.espada.visible = arma !== 'garra';
    if (arma !== 'garra') {
      this.p.matLamina.color.set(a.lamina);
      this.p.matLamina.emissive.set(a.brilho);
      this.p.matLamina.emissiveIntensity = a.intensidade;
      this.p.matGuarda.color.set(a.guarda);
    }
  }

  // Poder de um templo: as asas. A partir daqui, pular duas vezes faz voar.
  // tipo: 'dragao' (Templo 1) ou 'fogo' (Templo 3, voa mais alto).
  ganharAsas(tipo = 'dragao') {
    const asa = ASAS[tipo] || ASAS.dragao;
    this.temAsas = true;
    this.asasFixas = true;
    this.tipoAsas = ASAS[tipo] ? tipo : 'dragao';
    this.p.matAsa.color.set(asa.cor);
    this.p.matAsa.emissive.set(asa.brilho);
    this.p.matAsa.emissiveIntensity = asa.chamas ? 1.2 : 0.4;
  }
}

// ======================= ALIADOS (Kira e Coral) =======================
// op.modelo = função do modelo; op.chave = nome do ponto da gaiola no mundo (mundo.pontos[chave]);
// op.tipo = 'fogo' (Kira) ou 'agua' (Coral); op.lado = de que lado do herói anda (1 = esquerda, -1 = direita).
export class Aliada {
  constructor(cena, jogo, op = {}) {
    this.jogo = jogo;
    this.chave = op.chave || 'gaiola';
    this.tipo = op.tipo || 'fogo';
    this.lado = op.lado || 1;
    const m = (op.modelo || kiraModelo)();
    this.grupo = m.grupo;
    this.p = m.p;
    cena.add(this.grupo);
    this.pos = this.grupo.position;
    this.ant = new THREE.Vector3();
    this.raio = 0.45;
    this.prender();
  }

  prender() {
    const g = this.jogo.mundo.pontos[this.chave] || { x: 0, z: 0 };
    this.ativa = false;
    this.pos.set(g.x, 0, g.z);
    this.ant.copy(this.pos);
    this.ang = 0;
    this.cd = 1;
    this.fase = 0;
    this.lancarT = 0;
    this.vel = 0;
  }

  libertar() {
    this.ativa = true;
    this.cd = 0.8;
  }

  colocarPerto(heroi) {
    const fx = Math.sin(heroi.ang), fz = Math.cos(heroi.ang);
    this.pos.set(heroi.pos.x - fx * 1.6 - fz * 1.2 * this.lado, 0, heroi.pos.z - fz * 1.6 + fx * 1.2 * this.lado);
    this.ant.copy(this.pos);
  }

  atualizar(dt, heroi, tempo) {
    const p = this.p;
    if (p.chamas) p.chamas.forEach((c, i) => { c.scale.y = 1 + Math.sin(tempo * 12 + i * 1.7) * 0.25; });
    if (p.tentaculos) p.tentaculos.forEach((t) => { t.rotation.x = t.userData.base + Math.sin(tempo * 3 + t.userData.fase) * 0.3; });
    if (!this.ativa) {
      // presa: balança e olha para o herói
      this.fase += dt * 2;
      p.bracoE.rotation.x = -2.6 + Math.sin(this.fase * 2) * 0.3;
      p.bracoD.rotation.x = -2.6 + Math.cos(this.fase * 2) * 0.3;
      const d = Math.hypot(heroi.pos.x - this.pos.x, heroi.pos.z - this.pos.z);
      if (d < 20) this.ang = girarPara(this.ang, Math.atan2(heroi.pos.x - this.pos.x, heroi.pos.z - this.pos.z), 3 * dt);
      this.grupo.rotation.y = this.ang;
      return;
    }
    this.ant.copy(this.pos);
    // segue o herói, um pouco atrás e ao lado
    const fx = Math.sin(heroi.ang), fz = Math.cos(heroi.ang);
    const ax = heroi.pos.x - fz * 1.6 * this.lado - fx * 1.6;
    const az = heroi.pos.z + fx * 1.6 * this.lado - fz * 1.6;
    const dx = ax - this.pos.x, dz = az - this.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > 24) {
      this.colocarPerto(heroi);
    } else if (d > 0.6) {
      const v = Math.min(9, d * 3);
      this.vel = v;
      this.pos.x += (dx / d) * v * dt;
      this.pos.z += (dz / d) * v * dt;
      if (this.lancarT <= 0) this.ang = girarPara(this.ang, Math.atan2(dx, dz), 10 * dt);
    } else {
      this.vel = 0;
      this.ang = girarPara(this.ang, heroi.ang, 4 * dt);
    }
    this.jogo.mundo.resolver(this.pos, this.raio, this.ant);

    // ataca com bolas de fogo de fênix (Kira) ou de água (Coral)
    this.cd -= dt;
    this.lancarT -= dt;
    if (this.cd <= 0 && heroi.vida > 0) {
      const alvo = this.jogo.maisProximo(this.pos, 13, null, 0, false);
      if (alvo) {
        this.ang = Math.atan2(alvo.pos.x - this.pos.x, alvo.pos.z - this.pos.z);
        const mao = new THREE.Vector3(this.pos.x + Math.sin(this.ang) * 0.5, 1.4, this.pos.z + Math.cos(this.ang) * 0.5);
        this.jogo.lancarBolaFogo(mao, alvo, alvo.ehChefe ? 12 : 20, this.tipo);
        this.cd = 1.3;
        this.lancarT = 0.3;
      } else this.cd = 0.3;
    }

    this.fase += dt * (4 + this.vel);
    andar(p, this.fase, Math.min(1, this.vel / 7));
    if (this.lancarT > 0) p.bracoD.rotation.x = -1.6;
    this.grupo.rotation.y = this.ang;
  }
}

// ======================= SOMBRA (inimigo) =======================
export class Sombra {
  constructor(cena, jogo, x, z, grupoId) {
    this.jogo = jogo;
    this.cena = cena;
    const m = sombraModelo();
    this.grupo = m.grupo;
    this.corpo = m.corpo;
    this.matCorpo = m.matCorpo;
    this.matOlho = m.matOlho;
    cena.add(this.grupo);
    this.pos = this.grupo.position;
    this.pos.set(x, -1.6, z);
    this.casa = { x, z };
    this.ant = new THREE.Vector3(x, 0, z);
    this.empurrao = new THREE.Vector3();
    this.dirAtaque = new THREE.Vector3();
    this.grupoId = grupoId;
    this.raio = 0.6;
    this.vida = 60;
    this.veloc = 3.7;   // velocidade andando atrás do herói
    this.estado = 'surgindo';
    this.t = 0;
    this.cd = rnd(0.6, 1.4);
    this.ang = rnd(0, 6.28);
    this.fase = rnd(0, 6);
    this.flash = 0;
    this.acertou = false;
    this.ehChefe = false;
    som('surgir');
  }

  atingivel() { return this.estado !== 'morto' && this.estado !== 'surgindo'; }

  voltarParaCasa() {
    if (this.estado === 'morto') return;
    this.pos.set(this.casa.x, 0, this.casa.z);
    this.ant.copy(this.pos);
    this.estado = 'perseguir';
    this.cd = 1.5;
  }

  atualizar(dt, heroi, outras) {
    if (this.estado === 'morto') return;
    const j = this.jogo;
    this.t += dt;
    this.fase += dt;
    this.flash = Math.max(0, this.flash - dt);
    this.matCorpo.emissiveIntensity = 0.45 + this.flash * 12;

    if (this.estado === 'surgindo') {
      this.pos.y = -1.6 + Math.min(1, this.t / 0.9) * 1.6;
      if (Math.random() < 0.5) j.efeitos.fumaca({ x: this.pos.x, y: 0.1, z: this.pos.z }, 1, cores.fumaca, cores.fumacaClara, 0.7);
      if (this.t > 0.9) { this.estado = 'perseguir'; this.t = 0; this.pos.y = 0; }
      this.grupo.rotation.y = this.ang;
      return;
    }

    this.ant.copy(this.pos);
    const dx = heroi.pos.x - this.pos.x, dz = heroi.pos.z - this.pos.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    const vivo = heroi.vida > 0;
    let estica = 1;

    if (this.tontoT > 0) this.tontear(dt);
    else switch (this.estado) {
      case 'perseguir':
        this.cd -= dt;
        if (vivo && dist < 26) {
          this.ang = girarPara(this.ang, Math.atan2(dx, dz), 8 * dt);
          if (dist > 1.7) {
            this.pos.x += (dx / dist) * this.veloc * dt;
            this.pos.z += (dz / dist) * this.veloc * dt;
          }
          if (dist < 2.2 && this.cd <= 0) { this.estado = 'preparar'; this.t = 0; }
        }
        break;
      case 'preparar':
        this.ang = girarPara(this.ang, Math.atan2(dx, dz), 10 * dt);
        estica = 1 + Math.min(1, this.t / 0.45) * 0.25;
        this.matOlho.emissiveIntensity = 2 + this.t * 10;
        if (this.t > 0.45) {
          this.estado = 'atacar';
          this.t = 0;
          this.dirAtaque.set(dx / dist, 0, dz / dist);
          this.acertou = false;
        }
        break;
      case 'atacar':
        this.pos.addScaledVector(this.dirAtaque, 9 * dt);
        if (!this.acertou && dist < 1.3 && heroi.pos.y < 1.4) this.acertou = heroi.tomarDano(1, this.pos) || true;
        if (this.t > 0.22) { this.estado = 'recuar'; this.t = 0; this.matOlho.emissiveIntensity = 2; }
        break;
      case 'recuar':
        this.pos.addScaledVector(this.dirAtaque, -2 * dt);
        if (this.t > 0.5) { this.estado = 'perseguir'; this.cd = rnd(0.8, 1.5); }
        break;
      default: break;
    }

    // não ficar uma em cima da outra
    for (const o of outras) {
      if (o === this || o.estado === 'morto') continue;
      const ox = this.pos.x - o.pos.x, oz = this.pos.z - o.pos.z;
      const d = Math.hypot(ox, oz);
      if (d < 1.3 && d > 0.001) {
        this.pos.x += (ox / d) * (1.3 - d) * 0.5;
        this.pos.z += (oz / d) * (1.3 - d) * 0.5;
      }
    }
    this.pos.addScaledVector(this.empurrao, dt);
    this.empurrao.multiplyScalar(Math.exp(-6 * dt));
    j.mundo.resolver(this.pos, this.raio, this.ant);

    this.corpo.position.y = 0.95 + Math.sin(this.fase * 3) * 0.12;
    this.corpo.scale.set(1 / Math.sqrt(estica), estica, 1 / Math.sqrt(estica));
    this.corpo.rotation.y = Math.sin(this.fase * 2) * 0.2;
    this.grupo.rotation.y = this.ang;
  }

  // Rugido do Dragão: fica tonta um tempo, sem atacar
  atordoar(seg) {
    if (!this.atingivel()) return;
    this.tontoT = seg;
    this.estado = 'perseguir';
    this.t = 0;
    this.cd = 1;
    this.matOlho.emissiveIntensity = 2;
  }

  tontear(dt) {
    this.tontoT -= dt;
    // estrelinhas girando em cima da cabeça
    if (Math.random() < 0.4) {
      const a = this.fase * 7;
      this.jogo.efeitos.part(this.jogo.efeitos.luz, this.pos.x + Math.cos(a) * 0.55, 2.15, this.pos.z + Math.sin(a) * 0.55, 0, 0.2, 0, 0.35, 0.24, 0.05, cores.ouro, cores.branco);
    }
  }

  receberDano(n, origem) {
    if (!this.atingivel()) return;
    this.vida -= n;
    this.flash = 0.12;
    const dx = this.pos.x - origem.x, dz = this.pos.z - origem.z;
    const d = Math.hypot(dx, dz) || 1;
    const f = n >= 15 ? 8 : 1.2;
    this.empurrao.set((dx / d) * f, 0, (dz / d) * f);
    if (this.estado === 'preparar' && n >= 15) { this.estado = 'recuar'; this.t = 0; this.matOlho.emissiveIntensity = 2; }
    if (this.vida <= 0) this.morrer();
  }

  morrer() {
    this.estado = 'morto';
    const j = this.jogo;
    const c = { x: this.pos.x, y: 1, z: this.pos.z };
    j.efeitos.fumaca(c, 14);
    j.efeitos.brilho(c, 22, cores.rosa, cores.roxoEsc, 4, 0.3);
    som('sombra');
    this.cena.remove(this.grupo);
    this.matCorpo.dispose();
    this.matOlho.dispose();
    j.aoMorrerSombra(this);
  }
}

// ======================= BOLA DE FOGO (da Kira) ou DE ÁGUA (do Coral) =======================
const geoBola = new THREE.IcosahedronGeometry(0.28, 0);
const matBola = new THREE.MeshBasicMaterial({ color: '#ffd27a' });
const matBolaAgua = new THREE.MeshBasicMaterial({ color: '#8ff0ff' });

export class BolaDeFogo {
  constructor(cena, jogo, origem, alvo, dano, tipo = 'fogo') {
    this.jogo = jogo;
    this.cena = cena;
    this.alvo = alvo;
    this.dano = dano;
    this.tipo = tipo;
    this.agua = tipo === 'agua';
    this.c0 = this.agua ? cores.branco : cores.fogoA;
    this.c1 = this.agua ? cores.azul : cores.fogoB;
    this.mesh = new THREE.Mesh(geoBola, this.agua ? matBolaAgua : matBola);
    this.mesh.position.copy(origem);
    cena.add(this.mesh);
    this.vel = new THREE.Vector3(alvo.pos.x - origem.x, 0, alvo.pos.z - origem.z).normalize().multiplyScalar(15);
    this.vida = 2;
    this.fim = false;
    som(this.agua ? 'agua' : 'bolaFogo');
  }

  atualizar(dt) {
    const m = this.mesh.position;
    this.vida -= dt;
    if (this.alvo.atingivel()) {
      const alvoY = this.alvo.ehChefe ? 3 : 1;
      tmp.set(this.alvo.pos.x - m.x, alvoY - m.y, this.alvo.pos.z - m.z);
      const d = tmp.length();
      if (d < this.alvo.raio + 0.4) {
        this.alvo.receberDano(this.dano, m, this.tipo);
        this.explodir();
        return;
      }
      tmp.normalize().multiplyScalar(15);
      this.vel.lerp(tmp, clamp(dt * 6, 0, 1));
    }
    m.addScaledVector(this.vel, dt);
    this.mesh.rotation.x += dt * 10;
    const e = this.jogo.efeitos;
    e.part(e.luz, m.x, m.y, m.z, rnd(-0.5, 0.5), rnd(0, 1), rnd(-0.5, 0.5), 0.3, 0.45, 0.05, this.c0, this.c1);
    if (this.vida <= 0) this.explodir();
  }

  explodir() {
    this.fim = true;
    this.cena.remove(this.mesh);
    this.jogo.efeitos.faiscas(this.mesh.position, 10, this.c0, this.c1, 5);
  }
}
