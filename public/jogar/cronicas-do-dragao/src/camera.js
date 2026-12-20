// Câmera do jogo: alta, seguindo o herói de cima na diagonal (a câmera A,
// escolhida pelo time no Dia dos protótipos). Ela olha sempre para o norte.
// A câmera B (atrás do herói) ficou no histórico do repositório, se um dia quiserem voltar.

import * as THREE from '../vendor/three.module.min.js';
import { suave } from './util.js';

const F = new THREE.Vector3(0, 0, -1);
const R = new THREE.Vector3(1, 0, 0);
const des = new THREE.Vector3();
const olhar = new THREE.Vector3();

export class CameraJogo {
  constructor(cam) {
    this.cam = cam;
    this.pos = new THREE.Vector3(60, 40, 20);
    this.olhar = new THREE.Vector3(0, 0, -40);
    this.tremor = 0;
    this.retrato = false;
    this.zoomTemplo = 0;
  }

  // Para onde é "frente" e "direita" no controle (norte e leste).
  frente() { return F; }
  direita() { return R; }

  tremer(f) { this.tremor = Math.max(this.tremor, f); }

  atualizar(dt, alvo, dentroTemplo, imediato = false) {
    this.zoomTemplo += ((dentroTemplo ? 1 : 0) - this.zoomTemplo) * suave(2, dt);
    const z = this.zoomTemplo;
    // dentro do templo a câmera sobe e fica mais "de cima", para o muro não tampar o herói
    const k = this.retrato ? 1.35 : 1;
    const longe = 11 * k * (1 + z * 0.05);
    des.set(alvo.x, 14.5 * k * (1 + z * 0.45) + alvo.y * 0.6, alvo.z + longe);
    olhar.set(alvo.x, 1 + alvo.y * 0.8, alvo.z - (1.5 + z));
    if (imediato) {
      this.pos.copy(des);
      this.olhar.copy(olhar);
    } else {
      this.pos.lerp(des, suave(7, dt));
      this.olhar.lerp(olhar, suave(10, dt));
    }
    this.aplicar(dt);
  }

  // Voo lento em volta do mapa (tela de título).
  orbitar(t, dt) {
    const a = t * 0.06 + 0.6;
    des.set(Math.sin(a) * 70, 30, -52 + Math.cos(a) * 70);
    olhar.set(0, 2, -58);
    this.pos.lerp(des, suave(1.5, dt));
    this.olhar.lerp(olhar, suave(1.5, dt));
    this.aplicar(dt);
  }

  aplicar(dt) {
    this.cam.position.copy(this.pos);
    if (this.tremor > 0) {
      const s = this.tremor * 0.35;
      this.cam.position.x += (Math.random() - 0.5) * s;
      this.cam.position.y += (Math.random() - 0.5) * s;
      this.cam.position.z += (Math.random() - 0.5) * s;
      this.tremor = Math.max(0, this.tremor - dt * 2.2);
    }
    this.cam.lookAt(this.olhar);
  }
}
