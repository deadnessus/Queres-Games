// Personagens longe: esconde as peças pequenas demais para aparecer na tela (dedos, fivelas, dentes, garras).
// Cada peça escondida é um desenho a menos, e de longe ninguém percebe a diferença.
export function collectParts(root) {
  const L = []; root.updateMatrixWorld(true);
  root.traverse((o) => { if (!o.isMesh || !o.geometry) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); L.push({ o, r: g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis(), on: true, sh: o.castShadow }); });
  return L;
}
// d = distância da câmera (já descontando o zoom da luneta); k = nível de leveza (1 = normal, menor = mais leve)
export function partLod(parts, d, k = 1) {
  const min = d * 0.0032 / Math.max(0.6, k), shMin = d * 0.011;
  for (const p of parts) {
    const on = d < 22 || p.r > min; if (on !== p.on) { p.on = on; if (on) p.o.layers.enable(0); else p.o.layers.disable(0); }
    if (p.sh) { const s = d < 14 || p.r > shMin; if (p.o.castShadow !== s) p.o.castShadow = s; }
  }
}
