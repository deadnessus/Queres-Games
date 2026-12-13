// Câmera da batalha em 3D (etapa A do plano 3D, issue #31): ortográfica, inclinada 55° acima do horizonte.
// Sem perspectiva: cada coisa aparece na tela exatamente onde o motor diz, na mesma velocidade de sempre, e a tela
// continua justa. Só contas, sem Three.js: testado com node --test.
//
// O mundo 3D: X para a direita, Y para cima (altura acima do plano da batalha), Z para baixo na tela (para perto da
// nave do jogador). A câmera fica atrás da nave, no alto, olhando para o campo.
import * as L from '../logica.js?v=18';

export const INCLINACAO = (55 * Math.PI) / 180; // 90° seria bem de cima; 0°, de lado
const SEN = Math.sin(INCLINACAO);
const COS = Math.cos(INCLINACAO);
export const DISTANCIA = 1400; // da câmera ao centro do campo: só para a profundidade (não muda o tamanho das coisas)

// Ponto do jogo (x, y em px do campo 360 x 640, y para baixo) numa altura `h` acima do plano da batalha → ponto do
// mundo [X, Y, Z]. Quem está mais alto fica mais perto da câmera, mas aparece no mesmo lugar da tela.
export function paraMundo(x, y, h = 0, saida = [0, 0, 0]) {
  saida[0] = x - L.LARGURA / 2;
  saida[1] = h;
  saida[2] = (y - L.ALTURA / 2 + h * COS) / SEN;
  return saida;
}

// O contrário (para conferir): onde um ponto do mundo aparece na tela, em px do campo.
export function paraTela(X, Y, Z) {
  return [X + L.LARGURA / 2, L.ALTURA / 2 - (Y * COS - Z * SEN)];
}

// Lugar da câmera e os limites da imagem para a vista atual (`ex`, `ey`: o que a tela mostra a mais dos lados e
// em cima e embaixo). `tremor` é o deslocamento da tela nos impactos (em px): a câmera anda ao contrário. Se tiver
// `zoom` (a câmera chegando perto quando o chefão entra), tudo cresce em volta do ponto (meio da tela, `zy`), como no
// canvas 2D (desenho.js), para os avisos desenhados no 2D continuarem em cima dos monstros.
export function camera(vista, tremor = null) {
  const tx = tremor ? tremor.x : 0;
  const ty = tremor ? tremor.y : 0;
  const z = tremor && tremor.zoom ? tremor.zoom : 1;
  const v0 = L.ALTURA / 2 - (tremor && tremor.zy != null ? tremor.zy : L.ALTURA / 2); // o ponto fixo, na vertical da câmera
  return {
    posicao: [-tx, DISTANCIA * SEN + ty * COS, DISTANCIA * COS - ty * SEN],
    giroX: -INCLINACAO, // a câmera olha para baixo, inclinada
    esquerda: -(L.LARGURA / 2 + vista.ex) / z,
    direita: (L.LARGURA / 2 + vista.ex) / z,
    topo: v0 + (L.ALTURA / 2 + vista.ey - v0) / z,
    base: v0 + (-(L.ALTURA / 2 + vista.ey) - v0) / z,
    perto: 10,
    longe: DISTANCIA * 2.5,
  };
}

// Projeção da câmera acima (para os testes): ponto do mundo → px do campo, com o tremor.
export function projetar(cam, X, Y, Z) {
  const [cx, cy, cz] = cam.posicao;
  const dx = X - cx;
  const dy = Y - cy;
  const dz = Z - cz;
  // eixos da câmera: direita (1, 0, 0) e para cima (0, cos, -sen)
  const h = dx;
  const v = dy * COS - dz * SEN;
  return [h + L.LARGURA / 2, L.ALTURA / 2 - v];
}

// Pixels de tela por pixel do desenho em cada nível de qualidade (o 3D custa mais que o 2D: começa um pouco abaixo).
export const DENSIDADE_3D = [1.75, 1.5, 1.25, 1];
