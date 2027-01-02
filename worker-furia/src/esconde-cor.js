// Esconde Cor online: o servidor da sala, para o Worker do Fúria (worker-furia/src/esconde-cor.js no queres-games).
// Feito pelo `npm run servidor` do repositório deadnessus/esconde-esconde, versão 2f510cf.
// Não edite aqui: mude servidor/sala.js ou src/rodada/mensagens.js lá e copie de novo (servidor/LEIA-ME.md).
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// public/arte/parque/parque.json
var parque_default;
var init_parque = __esm({
  "public/arte/parque/parque.json"() {
    parque_default = { colisores: { mesa: [{ tipo: "caixa", x: 0, z: 0, a: 0.9, b: 0.4, y0: 0.64, y1: 0.75, pisavel: true, cheia: true }, { tipo: "caixa", x: -0.74, z: -0.3, a: 0.038, b: 0.038, y0: 0, y1: 0.64 }, { tipo: "caixa", x: -0.74, z: 0.3, a: 0.038, b: 0.038, y0: 0, y1: 0.64 }, { tipo: "caixa", x: 0.74, z: -0.3, a: 0.038, b: 0.038, y0: 0, y1: 0.64 }, { tipo: "caixa", x: 0.74, z: 0.3, a: 0.038, b: 0.038, y0: 0, y1: 0.64 }], toalha: [{ tipo: "caixa", a: 0.95, b: 0.45, y0: 0.3, y1: 0.754, pisavel: true, macia: true, cheia: true }], banco: [{ tipo: "caixa", a: 0.9, b: 0.15, y0: 0, y1: 0.45, pisavel: true }], "guarda-sol": [{ tipo: "cilindro", r: 0.03, y0: 0.75, y1: 2.44 }, { tipo: "lona", r: 1.3, alto: 2.32, beira: 1.93, curva: 1.15 }], cesta: [{ tipo: "cilindro", r: 0.2, y0: 0, y1: 0.37, camera: false }], cerca: [{ tipo: "caixa", a: 3.488, b: 0.455, y0: 0, y1: 1.94, camera: false }, { tipo: "caixa", a: 3.608, b: 0.575, y0: 0, y1: 2, corpo: false }], figueira: [{ tipo: "capsula", a: [0, -0.3, 0], b: [0, 3.9, 0], ra: 0.95, rb: 0.6, baixo: true }, { tipo: "capsula", a: [0.764, -0.2, -0.189], b: [0.505, 1.8, -0.171], ra: 0.555, rb: 0.48, baixo: true }, { tipo: "capsula", a: [0.505, 1.8, -0.171], b: [0.388, 3.829, -0.096], ra: 0.48, rb: 0.42, baixo: true }, { tipo: "capsula", a: [0.402, -0.2, 0.68], b: [0.206, 1.8, 0.567], ra: 0.612, rb: 0.48, baixo: true }, { tipo: "capsula", a: [0.206, 1.8, 0.567], b: [0.204, 3.868, 0.344], ra: 0.48, rb: 0.42, baixo: true }, { tipo: "capsula", a: [-0.449, -0.2, 0.781], b: [-0.3, 1.8, 0.584], ra: 0.577, rb: 0.48, baixo: true }, { tipo: "capsula", a: [-0.3, 1.8, 0.584], b: [-0.199, 3.91, 0.347], ra: 0.48, rb: 0.42, baixo: true }, { tipo: "capsula", a: [-0.771, -0.2, 0.094], b: [-0.667, 1.8, 0.019], ra: 0.583, rb: 0.48, baixo: true }, { tipo: "capsula", a: [-0.667, 1.8, 0.019], b: [-0.397, 3.793, 0.049], ra: 0.48, rb: 0.42, baixo: true }, { tipo: "capsula", a: [-0.428, -0.2, -0.669], b: [-0.237, 1.8, -0.451], ra: 0.58, rb: 0.48, baixo: true }, { tipo: "capsula", a: [-0.237, 1.8, -0.451], b: [-0.215, 3.792, -0.337], ra: 0.48, rb: 0.42, baixo: true }, { tipo: "capsula", a: [0.418, -0.2, -0.786], b: [0.251, 1.8, -0.634], ra: 0.536, rb: 0.48, baixo: true }, { tipo: "capsula", a: [0.251, 1.8, -0.634], b: [0.188, 3.711, -0.353], ra: 0.48, rb: 0.42, baixo: true }, { tipo: "capsula", a: [0.668, 0.35, 0.21], b: [2.055, -0.04, 0.645], ra: 0.376, rb: 0.07, baixo: true }, { tipo: "capsula", a: [0.168, 0.35, 0.679], b: [0.552, -0.04, 2.227], ra: 0.365, rb: 0.07, baixo: true }, { tipo: "capsula", a: [-0.268, 0.35, 0.647], b: [-0.883, -0.04, 2.131], ra: 0.315, rb: 0.07, baixo: true }, { tipo: "capsula", a: [-0.617, 0.35, 0.331], b: [-1.669, -0.04, 0.897], ra: 0.357, rb: 0.07, baixo: true }, { tipo: "capsula", a: [-0.624, 0.35, -0.317], b: [-1.465, -0.04, -0.745], ra: 0.37, rb: 0.07, baixo: true }, { tipo: "capsula", a: [-0.23, 0.35, -0.661], b: [-0.59, -0.04, -1.698], ra: 0.37, rb: 0.07, baixo: true }, { tipo: "capsula", a: [0.221, 0.35, -0.664], b: [0.682, -0.04, -2.047], ra: 0.328, rb: 0.07, baixo: true }, { tipo: "capsula", a: [0.629, 0.35, -0.308], b: [1.662, -0.04, -0.815], ra: 0.315, rb: 0.07, baixo: true }, { tipo: "capsula", a: [0.449, 3.847, 0.03], b: [2.46, 4.322, 0.275], ra: 0.461, rb: 0.378, corpo: false }, { tipo: "capsula", a: [2.46, 4.322, 0.275], b: [4.547, 5.037, -0.052], ra: 0.378, rb: 0.295, corpo: false }, { tipo: "capsula", a: [4.547, 5.037, -0.052], b: [6.404, 5.785, 0.601], ra: 0.295, rb: 0.213, corpo: false }, { tipo: "capsula", a: [6.404, 5.785, 0.601], b: [8.238, 7.069, 0.359], ra: 0.213, rb: 0.13, corpo: false }, { tipo: "capsula", a: [0.34, 3.635, 0.294], b: [2.052, 4.25, 1.394], ra: 0.483, rb: 0.395, corpo: false }, { tipo: "capsula", a: [2.052, 4.25, 1.394], b: [3.079, 5.004, 3.344], ra: 0.395, rb: 0.307, corpo: false }, { tipo: "capsula", a: [3.079, 5.004, 3.344], b: [4.887, 5.74, 4.14], ra: 0.307, rb: 0.218, corpo: false }, { tipo: "capsula", a: [4.887, 5.74, 4.14], b: [6.256, 6.953, 5.319], ra: 0.218, rb: 0.13, corpo: false }, { tipo: "capsula", a: [-0.061, 3.473, 0.446], b: [-0.386, 4.362, 2.499], ra: 0.474, rb: 0.388, corpo: false }, { tipo: "capsula", a: [-0.386, 4.362, 2.499], b: [-0.784, 4.873, 4.571], ra: 0.388, rb: 0.302, corpo: false }, { tipo: "capsula", a: [-0.784, 4.873, 4.571], b: [-0.651, 5.678, 6.545], ra: 0.302, rb: 0.216, corpo: false }, { tipo: "capsula", a: [-0.651, 5.678, 6.545], b: [-1.472, 7.027, 8.304], ra: 0.216, rb: 0.13, corpo: false }, { tipo: "capsula", a: [-0.363, 3.583, 0.266], b: [-1.884, 4.238, 1.861], ra: 0.475, rb: 0.389, corpo: false }, { tipo: "capsula", a: [-1.884, 4.238, 1.861], b: [-3.721, 4.838, 3.048], ra: 0.389, rb: 0.303, corpo: false }, { tipo: "capsula", a: [-3.721, 4.838, 3.048], b: [-5.752, 5.912, 3.675], ra: 0.303, rb: 0.216, corpo: false }, { tipo: "capsula", a: [-5.752, 5.912, 3.675], b: [-6.762, 6.798, 5.547], ra: 0.216, rb: 0.13, corpo: false }, { tipo: "capsula", a: [-0.374, 3.569, -0.25], b: [-1.658, 4.377, -1.653], ra: 0.467, rb: 0.383, corpo: false }, { tipo: "capsula", a: [-1.658, 4.377, -1.653], b: [-3.582, 4.786, -2.218], ra: 0.383, rb: 0.299, corpo: false }, { tipo: "capsula", a: [-3.582, 4.786, -2.218], b: [-5.256, 5.783, -2.882], ra: 0.299, rb: 0.214, corpo: false }, { tipo: "capsula", a: [-5.256, 5.783, -2.882], b: [-6.229, 7.243, -4.457], ra: 0.214, rb: 0.13, corpo: false }, { tipo: "capsula", a: [-0.18, 3.275, -0.413], b: [-0.527, 4.078, -2.595], ra: 0.496, rb: 0.405, corpo: false }, { tipo: "capsula", a: [-0.527, 4.078, -2.595], b: [-2.208, 5.219, -4.217], ra: 0.405, rb: 0.313, corpo: false }, { tipo: "capsula", a: [-2.208, 5.219, -4.217], b: [-2.225, 6.06, -6.375], ra: 0.313, rb: 0.222, corpo: false }, { tipo: "capsula", a: [-2.225, 6.06, -6.375], b: [-3.497, 7.004, -7.893], ra: 0.222, rb: 0.13, corpo: false }, { tipo: "capsula", a: [0.328, 3.36, -0.308], b: [1.945, 4.442, -1.346], ra: 0.495, rb: 0.404, corpo: false }, { tipo: "capsula", a: [1.945, 4.442, -1.346], b: [2.922, 4.987, -3.155], ra: 0.404, rb: 0.313, corpo: false }, { tipo: "capsula", a: [2.922, 4.987, -3.155], b: [4.637, 5.869, -3.948], ra: 0.313, rb: 0.221, corpo: false }, { tipo: "capsula", a: [4.637, 5.869, -3.948], b: [5.728, 6.827, -5.293], ra: 0.221, rb: 0.13, corpo: false }, { tipo: "capsula", a: [2.669, 4.293, 0.242], b: [2.653, 2.072, 0.441], ra: 0.091, rb: 0.111, baixo: true }, { tipo: "capsula", a: [2.653, 2.072, 0.441], b: [2.774, -0.15, 0.461], ra: 0.111, rb: 0.163, baixo: true }, { tipo: "capsula", a: [2.774, 0.25, 0.461], b: [2.864, -0.05, 0.902], ra: 0.104, rb: 0.04, baixo: true }, { tipo: "capsula", a: [2.774, 0.25, 0.461], b: [2.352, -0.05, 0.616], ra: 0.104, rb: 0.04, baixo: true }, { tipo: "capsula", a: [2.774, 0.25, 0.461], b: [2.935, -0.05, 0.041], ra: 0.104, rb: 0.04, baixo: true }, { tipo: "capsula", a: [3.295, 4.508, 0.144], b: [3.233, 2.179, 0.251], ra: 0.139, rb: 0.169, baixo: true }, { tipo: "capsula", a: [3.233, 2.179, 0.251], b: [3.132, -0.15, 0.132], ra: 0.169, rb: 0.249, baixo: true }, { tipo: "capsula", a: [3.132, 0.25, 0.132], b: [3.547, -0.05, 0.306], ra: 0.159, rb: 0.04, baixo: true }, { tipo: "capsula", a: [3.132, 0.25, 0.132], b: [2.818, -0.05, 0.455], ra: 0.159, rb: 0.04, baixo: true }, { tipo: "capsula", a: [3.132, 0.25, 0.132], b: [3.006, -0.05, -0.3], ra: 0.159, rb: 0.04, baixo: true }, { tipo: "capsula", a: [2.463, 4.452, 2.174], b: [2.423, 2.151, 2.175], ra: 0.099, rb: 0.12, baixo: true }, { tipo: "capsula", a: [2.423, 2.151, 2.175], b: [2.473, -0.15, 2.175], ra: 0.12, rb: 0.177, baixo: true }, { tipo: "capsula", a: [2.473, 0.25, 2.175], b: [2.393, -0.05, 2.618], ra: 0.113, rb: 0.04, baixo: true }, { tipo: "capsula", a: [2.473, 0.25, 2.175], b: [2.061, -0.05, 2.358], ra: 0.113, rb: 0.04, baixo: true }, { tipo: "capsula", a: [2.473, 0.25, 2.175], b: [2.919, -0.05, 2.113], ra: 0.113, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.585, 4.518, 3.535], b: [-0.516, 2.184, 3.636], ra: 0.093, rb: 0.113, baixo: true }, { tipo: "capsula", a: [-0.516, 2.184, 3.636], b: [-0.338, -0.15, 3.682], ra: 0.113, rb: 0.166, baixo: true }, { tipo: "capsula", a: [-0.338, 0.25, 3.682], b: [-0.045, -0.05, 4.024], ra: 0.107, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.338, 0.25, 3.682], b: [-0.775, -0.05, 3.79], ra: 0.107, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.338, 0.25, 3.682], b: [-0.067, -0.05, 3.323], ra: 0.107, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-2.802, 4.438, 2.455], b: [-2.781, 2.144, 2.377], ra: 0.137, rb: 0.167, baixo: true }, { tipo: "capsula", a: [-2.781, 2.144, 2.377], b: [-2.683, -0.15, 2.382], ra: 0.167, rb: 0.246, baixo: true }, { tipo: "capsula", a: [-2.683, 0.25, 2.382], b: [-2.233, -0.05, 2.384], ra: 0.157, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-2.683, 0.25, 2.382], b: [-3.125, -0.05, 2.301], ra: 0.157, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-2.683, 0.25, 2.382], b: [-2.747, -0.05, 1.937], ra: 0.157, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-2.619, 4.378, 2.336], b: [-2.609, 2.114, 2.348], ra: 0.12, rb: 0.146, baixo: true }, { tipo: "capsula", a: [-2.609, 2.114, 2.348], b: [-2.634, -0.15, 2.389], ra: 0.146, rb: 0.215, baixo: true }, { tipo: "capsula", a: [-2.634, 0.25, 2.389], b: [-2.431, -0.05, 2.79], ra: 0.137, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-2.634, 0.25, 2.389], b: [-3.039, -0.05, 2.586], ra: 0.137, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-2.634, 0.25, 2.389], b: [-2.764, -0.05, 1.958], ra: 0.137, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-2.428, 4.441, -1.879], b: [-2.451, 2.145, -1.894], ra: 0.136, rb: 0.165, baixo: true }, { tipo: "capsula", a: [-2.451, 2.145, -1.894], b: [-2.586, -0.15, -1.901], ra: 0.165, rb: 0.243, baixo: true }, { tipo: "capsula", a: [-2.586, 0.25, -1.901], b: [-2.182, -0.05, -1.703], ra: 0.155, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-2.586, 0.25, -1.901], b: [-2.88, -0.05, -2.242], ra: 0.155, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-2.586, 0.25, -1.901], b: [-2.14, -0.05, -1.962], ra: 0.155, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.864, 4.206, -2.92], b: [-0.871, 2.028, -2.744], ra: 0.106, rb: 0.129, baixo: true }, { tipo: "capsula", a: [-0.871, 2.028, -2.744], b: [-1.038, -0.15, -2.684], ra: 0.129, rb: 0.19, baixo: true }, { tipo: "capsula", a: [-1.038, 0.25, -2.684], b: [-0.635, -0.05, -2.484], ra: 0.122, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-1.038, 0.25, -2.684], b: [-1.488, -0.05, -2.687], ra: 0.122, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-1.038, 0.25, -2.684], b: [-1.057, -0.05, -3.134], ra: 0.122, rb: 0.04, baixo: true }, { tipo: "capsula", a: [2.824, 4.833, -2.974], b: [3.034, 2.341, -2.915], ra: 0.118, rb: 0.143, baixo: true }, { tipo: "capsula", a: [3.034, 2.341, -2.915], b: [3.039, -0.15, -2.739], ra: 0.143, rb: 0.211, baixo: true }, { tipo: "capsula", a: [3.039, 0.25, -2.739], b: [3.327, -0.05, -2.394], ra: 0.135, rb: 0.04, baixo: true }, { tipo: "capsula", a: [3.039, 0.25, -2.739], b: [2.716, -0.05, -3.052], ra: 0.135, rb: 0.04, baixo: true }, { tipo: "capsula", a: [3.039, 0.25, -2.739], b: [3.441, -0.05, -2.94], ra: 0.135, rb: 0.04, baixo: true }, { tipo: "capsula", a: [2.531, 4.669, -2.431], b: [2.658, 2.26, -2.31], ra: 0.107, rb: 0.131, baixo: true }, { tipo: "capsula", a: [2.658, 2.26, -2.31], b: [2.656, -0.15, -2.401], ra: 0.131, rb: 0.192, baixo: true }, { tipo: "capsula", a: [2.656, 0.25, -2.401], b: [2.881, -0.05, -2.011], ra: 0.123, rb: 0.04, baixo: true }, { tipo: "capsula", a: [2.656, 0.25, -2.401], b: [2.317, -0.05, -2.697], ra: 0.123, rb: 0.04, baixo: true }, { tipo: "capsula", a: [2.656, 0.25, -2.401], b: [2.952, -0.05, -2.74], ra: 0.123, rb: 0.04, baixo: true }], arvores: { "1": [{ tipo: "capsula", a: [0, -0.3, 0], b: [-0.06, 1.35, 0.039], ra: 0.27, rb: 0.23, baixo: true }, { tipo: "capsula", a: [-0.06, 1.35, 0.039], b: [-0.149, 2.9, 0.099], ra: 0.23, rb: 0.19, baixo: true }, { tipo: "capsula", a: [0.099, 0.4, -0.013], b: [0.545, -0.05, -0.072], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.021, 0.4, 0.098], b: [-0.115, -0.05, 0.538], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.1, 0.4, 5e-3], b: [-0.549, -0.05, 0.026], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [8e-3, 0.4, -0.1], b: [0.043, -0.05, -0.548], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.149, 2.16, 0.099], b: [0.791, 3.935, 0.365], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [0.791, 3.935, 0.365], b: [1.941, 5.288, 0.691], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.149, 2.634, 0.099], b: [0.089, 4.409, 0.928], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [0.089, 4.409, 0.928], b: [0.379, 6.03, 1.942], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.149, 2.289, 0.099], b: [-0.887, 4.064, 0.662], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.887, 4.064, 0.662], b: [-1.788, 5.973, 1.351], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.149, 2.633, 0.099], b: [-0.696, 4.408, -0.592], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.696, 4.408, -0.592], b: [-1.364, 6.341, -1.436], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.149, 2.565, 0.099], b: [0.239, 4.34, -0.569], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [0.239, 4.34, -0.569], b: [0.714, 6.297, -1.385], ra: 0.1, rb: 0.05, corpo: false }], "2": [{ tipo: "capsula", a: [0, -0.3, 0], b: [-0.06, 1.55, -0.052], ra: 0.27, rb: 0.23, baixo: true }, { tipo: "capsula", a: [-0.06, 1.55, -0.052], b: [-0.149, 3.3, -0.13], ra: 0.23, rb: 0.19, baixo: true }, { tipo: "capsula", a: [0.098, 0.4, -0.022], b: [0.536, -0.05, -0.122], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-9e-3, 0.4, 0.1], b: [-0.049, -0.05, 0.548], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.1, 0.4, 1e-3], b: [-0.55, -0.05, 8e-3], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-9e-3, 0.4, -0.1], b: [-0.049, -0.05, -0.548], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.149, 2.889, -0.13], b: [0.542, 4.864, -0.022], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [0.542, 4.864, -0.022], b: [1.386, 6.349, 0.111], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.149, 2.605, -0.13], b: [-0.248, 4.58, 0.503], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.248, 4.58, 0.503], b: [-0.369, 6.267, 1.278], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.149, 2.687, -0.13], b: [-0.885, 4.662, -0.115], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.885, 4.662, -0.115], b: [-1.785, 6.672, -0.096], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.149, 2.578, -0.13], b: [-0.373, 4.553, -0.924], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.373, 4.553, -0.924], b: [-0.648, 6.482, -1.893], ra: 0.1, rb: 0.05, corpo: false }], "3": [{ tipo: "capsula", a: [0, -0.3, 0], b: [-0.06, 1.5, -0.024], ra: 0.27, rb: 0.23, baixo: true }, { tipo: "capsula", a: [-0.06, 1.5, -0.024], b: [-0.149, 3.2, -0.06], ra: 0.23, rb: 0.19, baixo: true }, { tipo: "capsula", a: [0.096, 0.4, 0.028], b: [0.528, -0.05, 0.154], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [3e-3, 0.4, 0.1], b: [0.018, -0.05, 0.55], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.1, 0.4, -2e-3], b: [-0.55, -0.05, -0.011], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.025, 0.4, -0.097], b: [-0.139, -0.05, -0.532], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.149, 2.517, -0.06], b: [1.031, 4.017, -0.017], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [1.031, 4.017, -0.017], b: [2.473, 4.892, 0.034], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.149, 2.676, -0.06], b: [0.134, 4.176, 1.053], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [0.134, 4.176, 1.053], b: [0.48, 5.186, 2.414], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.149, 2.585, -0.06], b: [-0.649, 4.085, 0.842], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.649, 4.085, 0.842], b: [-1.26, 5.454, 1.944], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.149, 2.622, -0.06], b: [-1.148, 4.122, 0.168], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-1.148, 4.122, 0.168], b: [-2.369, 5.306, 0.446], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.149, 2.524, -0.06], b: [-0.48, 4.024, -0.923], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.48, 4.024, -0.923], b: [-0.884, 5.598, -1.979], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.149, 2.852, -0.06], b: [0.131, 4.352, -1.076], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [0.131, 4.352, -1.076], b: [0.474, 5.431, -2.317], ra: 0.1, rb: 0.05, corpo: false }] }, folhasDaCerca: { corpo: 0.08, camera: 0.2 }, zonas: { mureta: [{ tipo: "caixa", x: 0, z: 0, a: 2.883, b: 0.2, y0: 0, y1: 0.6, pisavel: true }], pilar: [{ tipo: "caixa", x: 0, z: 0, a: 0.26, b: 0.26, y0: 0, y1: 0.78, pisavel: true }], sebe: [{ tipo: "caixa", x: 0, z: 0, a: 3.043, b: 0.53, y0: 0, y1: 1.54, camera: false }, { tipo: "caixa", x: 0, z: 0, a: 3.163, b: 0.65, y0: 0, y1: 1.6, corpo: false }], arbusto: [{ tipo: "cilindro", x: 0, z: 0, r: 0.702, y0: 0, y1: 1.25, camera: false }, { tipo: "cilindro", x: 0, z: 0, r: 0.846, y0: 0.2, y1: 1.25, corpo: false }], barraca: [{ tipo: "caixa", x: 0, z: 0.725, a: 1.45, b: 0.255, y0: 0, y1: 1, pisavel: true }, { tipo: "caixa", x: 0, z: -0.772, a: 1.45, b: 0.203, y0: 0, y1: 1.27 }, { tipo: "caixa", x: 0, z: -0.945, a: 1.45, b: 0.035, y0: 1.25, y1: 2.55 }, { tipo: "cilindro", x: -1.4, z: 0.9, r: 0.035, y0: 0, y1: 2.62 }, { tipo: "cilindro", x: 1.4, z: 0.9, r: 0.035, y0: 0, y1: 2.62 }, { tipo: "caixa", x: 0, z: 0.155, a: 1.5, b: 1.145, y0: 2.02, y1: 2.61, corpo: false }], "monte-de-gulal": [{ tipo: "cilindro", x: 0, z: 0, r: 0.66, y0: 0, y1: 0.75, camera: false }], caixote: [{ tipo: "caixa", x: 0, z: 0, a: 0.25, b: 0.18, y0: 0, y1: 0.34, pisavel: true }], "caixotes-2": [{ tipo: "caixa", x: 0, z: 0, a: 0.27, b: 0.2, y0: 0, y1: 0.68, pisavel: true }], "caixotes-3": [{ tipo: "caixa", x: 0, z: 0, a: 0.53, b: 0.19, y0: 0, y1: 0.34, pisavel: true }, { tipo: "caixa", x: -0.05, z: 0, a: 0.27, b: 0.2, y0: 0.34, y1: 0.68, pisavel: true }], arara: [{ tipo: "caixa", x: 0, z: 0, a: 0.93, b: 0.25, y0: 0, y1: 1.74 }], "manequim-1": [{ tipo: "cilindro", x: 0, z: 0, r: 0.26, y0: 0, y1: 1.65, camera: false }], "manequim-2": [{ tipo: "cilindro", x: 0, z: 0, r: 0.26, y0: 0, y1: 1.65, camera: false }], "manequim-3": [{ tipo: "cilindro", x: 0, z: 0, r: 0.26, y0: 0, y1: 1.65, camera: false }], quiosque: [{ tipo: "caixa", x: 0, z: -1.92, a: 3, b: 0.08, y0: 0, y1: 2.45 }, { tipo: "caixa", x: -2.92, z: 0.08, a: 0.08, b: 1.92, y0: 0, y1: 2.45 }, { tipo: "caixa", x: 2.92, z: 0.08, a: 0.08, b: 1.92, y0: 0, y1: 2.45 }, { tipo: "caixa", x: -0.5, z: 1.77, a: 2.35, b: 0.29, y0: 0, y1: 1, pisavel: true }, { tipo: "caixa", x: 0, z: 1.92, a: 2.84, b: 0.08, y0: 2.05, y1: 2.45 }, { tipo: "caixa", x: -0.4, z: -1.71, a: 1.3, b: 0.13, y0: 1.5, y1: 1.8 }, { tipo: "caixa", x: 0, z: 0, a: 3.3, b: 2.3, y0: 2.45, y1: 2.61, pisavel: true }, { tipo: "caixa", x: 0, z: 2.65, a: 3.05, b: 0.65, y0: 2, y1: 2.45, corpo: false }], armario: [{ tipo: "caixa", x: 0, z: 0, a: 0.47, b: 0.26, y0: 0, y1: 1.9 }], geladeira: [{ tipo: "caixa", x: 0, z: 0, a: 0.375, b: 0.35, y0: 0, y1: 1.8 }], mesinha: [{ tipo: "caixa", x: 0, z: 0, a: 0.4, b: 0.4, y0: 0.645, y1: 0.75, pisavel: true, cheia: true }, { tipo: "caixa", x: -0.33, z: -0.33, a: 0.025, b: 0.025, y0: 0, y1: 0.645 }, { tipo: "caixa", x: -0.33, z: 0.33, a: 0.025, b: 0.025, y0: 0, y1: 0.645 }, { tipo: "caixa", x: 0.33, z: -0.33, a: 0.025, b: 0.025, y0: 0, y1: 0.645 }, { tipo: "caixa", x: 0.33, z: 0.33, a: 0.025, b: 0.025, y0: 0, y1: 0.645 }], cadeira: [{ tipo: "caixa", x: 0, z: 0, a: 0.22, b: 0.22, y0: 0, y1: 0.45, pisavel: true, camera: false }, { tipo: "caixa", x: 0, z: -0.19, a: 0.22, b: 0.03, y0: 0.45, y1: 0.9, camera: false }], "cadeiras-empilhadas": [{ tipo: "caixa", x: 0, z: -0.028, a: 0.24, b: 0.26, y0: 0, y1: 1.24 }], cavalete: [{ tipo: "caixa", x: 0, z: 0, a: 0.31, b: 0.295, y0: 0, y1: 1.32, camera: false }], palco: [{ tipo: "caixa", x: 0, z: 0, a: 3, b: 2, y0: 0, y1: 0.8, pisavel: true }, { tipo: "caixa", x: 0, z: -1.85, a: 3, b: 0.08, y0: 0.8, y1: 4 }, { tipo: "cilindro", x: -2.96, z: 1.96, r: 0.04, y0: 0, y1: 3.2 }, { tipo: "cilindro", x: 2.96, z: 1.96, r: 0.04, y0: 0, y1: 3.2 }], escada: [{ tipo: "caixa", x: 0, z: 0.495, a: 0.58, b: 0.165, y0: 0, y1: 0.2, pisavel: true }, { tipo: "caixa", x: 0, z: 0.165, a: 0.58, b: 0.165, y0: 0, y1: 0.4, pisavel: true }, { tipo: "caixa", x: 0, z: -0.165, a: 0.58, b: 0.165, y0: 0, y1: 0.6, pisavel: true }, { tipo: "caixa", x: 0, z: -0.495, a: 0.58, b: 0.165, y0: 0, y1: 0.8, pisavel: true }], "caixa-de-som": [{ tipo: "caixa", x: 0, z: 0, a: 0.3, b: 0.26, y0: 0, y1: 1.2 }], dhol: [{ tipo: "caixa", x: 0, z: 0, a: 0.3, b: 0.2, y0: 0, y1: 0.56, camera: false }], escorregador: [{ tipo: "caixa", x: 0, z: 0, a: 0.65, b: 0.65, y0: 0.94, y1: 1, pisavel: true, cheia: true }, { tipo: "caixa", x: -0.605, z: -0.605, a: 0.045, b: 0.045, y0: 0, y1: 1.6 }, { tipo: "caixa", x: -0.605, z: 0.605, a: 0.045, b: 0.045, y0: 0, y1: 1.6 }, { tipo: "caixa", x: 0.605, z: -0.605, a: 0.045, b: 0.045, y0: 0, y1: 1.6 }, { tipo: "caixa", x: 0.605, z: 0.605, a: 0.045, b: 0.045, y0: 0, y1: 1.6 }, { tipo: "caixa", x: 0, z: -0.632, a: 0.65, b: 0.025, y0: 0, y1: 1.55 }, { tipo: "caixa", x: 0.632, z: 0, a: 0.025, b: 0.65, y0: 1, y1: 1.55 }, { tipo: "caixa", x: 0, z: 0.605, a: 0.65, b: 0.03, y0: 1.49, y1: 1.55 }, { tipo: "caixa", x: -1.63, z: 0, a: 0.14, b: 0.33, y0: 0, y1: 0.2, pisavel: true }, { tipo: "caixa", x: -1.35, z: 0, a: 0.14, b: 0.33, y0: 0, y1: 0.4, pisavel: true }, { tipo: "caixa", x: -1.07, z: 0, a: 0.14, b: 0.33, y0: 0, y1: 0.6, pisavel: true }, { tipo: "caixa", x: -0.79, z: 0, a: 0.14, b: 0.33, y0: 0, y1: 0.8, pisavel: true }, { tipo: "caixa", x: 0, z: 1, a: 0.29, b: 0.35, y0: 0, y1: 1.12, camera: false }, { tipo: "caixa", x: 0, z: 1.75, a: 0.29, b: 0.4, y0: 0, y1: 0.957, camera: false }, { tipo: "caixa", x: 0, z: 2.675, a: 0.29, b: 0.525, y0: 0, y1: 0.603, camera: false }], carrinho: [{ tipo: "caixa", x: 0, z: 0, a: 0.5, b: 0.9, y0: 0.75, y1: 0.8, pisavel: true, cheia: true }, { tipo: "caixa", x: -0.487, z: 0, a: 0.02, b: 0.9, y0: 0.42, y1: 0.75 }, { tipo: "caixa", x: 0.488, z: 0, a: 0.02, b: 0.9, y0: 0.42, y1: 0.75 }, { tipo: "caixa", x: -0.545, z: -0.55, a: 0.04, b: 0.22, y0: 0, y1: 0.44, camera: false }, { tipo: "caixa", x: -0.545, z: 0.55, a: 0.04, b: 0.22, y0: 0, y1: 0.44, camera: false }, { tipo: "caixa", x: 0.545, z: -0.55, a: 0.04, b: 0.22, y0: 0, y1: 0.44, camera: false }, { tipo: "caixa", x: 0.545, z: 0.55, a: 0.04, b: 0.22, y0: 0, y1: 0.44, camera: false }, { tipo: "caixa", x: 0, z: -1.09, a: 0.42, b: 0.2, y0: 0.74, y1: 0.8, camera: false }, { tipo: "caixa", x: 0, z: 0.49, a: 0.47, b: 0.41, y0: 0.8, y1: 1.16 }], vaso: [{ tipo: "cilindro", x: 0, z: 0, r: 0.412, y0: 0, y1: 0.92, camera: false }], "sebe-jardim": [{ tipo: "caixa", x: 0, z: 0, a: 1.755, b: 0.48, y0: 0, y1: 1.54, camera: false }, { tipo: "caixa", x: 0, z: 0, a: 1.875, b: 0.6, y0: 0, y1: 1.6, corpo: false }], arvores: { "palash-1": [{ tipo: "capsula", a: [0, -0.3, 0], b: [0.164, 0.99, -0.024], ra: 0.27, rb: 0.23, baixo: true }, { tipo: "capsula", a: [0.164, 0.99, -0.024], b: [-0.468, 2.4, 0.068], ra: 0.23, rb: 0.19, baixo: true }, { tipo: "capsula", a: [0.1, 0.4, 0], b: [0.55, -0.05, -2e-3], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [7e-3, 0.4, 0.1], b: [0.039, -0.05, 0.549], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.1, 0.4, 5e-3], b: [-0.549, -0.05, 0.029], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.02, 0.4, -0.098], b: [-0.108, -0.05, -0.539], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.468, 1.934, 0.068], b: [0.619, 3.359, 0.388], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [0.619, 3.359, 0.388], b: [1.948, 4.23, 0.779], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.468, 1.862, 0.068], b: [-0.058, 3.287, 1.031], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.058, 3.287, 1.031], b: [0.442, 4.282, 2.209], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.468, 2.19, 0.068], b: [-1.058, 3.615, 0.833], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-1.058, 3.615, 0.833], b: [-1.779, 4.753, 1.768], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.468, 2.184, 0.068], b: [-1.47, 3.609, -0.501], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-1.47, 3.609, -0.501], b: [-2.695, 4.789, -1.196], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.468, 1.961, 0.068], b: [-0.241, 3.386, -1.047], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.241, 3.386, -1.047], b: [0.037, 4.777, -2.409], ra: 0.1, rb: 0.05, corpo: false }], "palash-2": [{ tipo: "capsula", a: [0, -0.3, 0], b: [0.224, 1.125, -5e-3], ra: 0.27, rb: 0.23, baixo: true }, { tipo: "capsula", a: [0.224, 1.125, -5e-3], b: [-0.56, 2.7, 0.013], ra: 0.23, rb: 0.19, baixo: true }, { tipo: "capsula", a: [0.1, 0.4, 5e-3], b: [0.549, -0.05, 0.029], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.03, 0.4, 0.096], b: [-0.162, -0.05, 0.525], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.097, 0.4, -0.023], b: [-0.535, -0.05, -0.126], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-7e-3, 0.4, -0.1], b: [-0.039, -0.05, -0.549], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.56, 2.238, 0.013], b: [0.408, 3.688, 0.29], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [0.408, 3.688, 0.29], b: [1.591, 4.648, 0.628], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.56, 2.523, 0.013], b: [-0.584, 3.973, 0.993], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.584, 3.973, 0.993], b: [-0.612, 4.88, 2.19], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.56, 2.336, 0.013], b: [-1.468, 3.786, 0.191], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-1.468, 3.786, 0.191], b: [-2.578, 5.199, 0.409], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.56, 2.045, 0.013], b: [-0.288, 3.495, -0.938], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.288, 3.495, -0.938], b: [0.045, 4.957, -2.101], ra: 0.1, rb: 0.05, corpo: false }], neem: [{ tipo: "capsula", a: [0, -0.3, 0], b: [-0.056, 1.4, -6e-3], ra: 0.27, rb: 0.23, baixo: true }, { tipo: "capsula", a: [-0.056, 1.4, -6e-3], b: [-0.14, 3, -0.014], ra: 0.23, rb: 0.19, baixo: true }, { tipo: "capsula", a: [0.099, 0.4, 0.011], b: [0.547, -0.05, 0.06], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-7e-3, 0.4, 0.1], b: [-0.038, -0.05, 0.549], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.1, 0.4, 9e-3], b: [-0.548, -0.05, 0.047], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [5e-3, 0.4, -0.1], b: [0.03, -0.05, -0.549], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.14, 2.541, -0.014], b: [0.922, 4.441, 0.28], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [0.922, 4.441, 0.28], b: [2.219, 5.958, 0.64], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.14, 2.584, -0.014], b: [0.289, 4.484, 1.036], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [0.289, 4.484, 1.036], b: [0.814, 6.571, 2.319], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.14, 2.483, -0.014], b: [-0.59, 4.383, 0.99], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.59, 4.383, 0.99], b: [-1.141, 5.737, 2.218], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.14, 2.506, -0.014], b: [-1.181, 4.406, -0.087], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-1.181, 4.406, -0.087], b: [-2.453, 5.818, -0.176], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.14, 2.837, -0.014], b: [-0.742, 4.737, -0.736], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.742, 4.737, -0.736], b: [-1.479, 6.378, -1.62], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.14, 2.564, -0.014], b: [0.562, 4.464, -0.962], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [0.562, 4.464, -0.962], b: [1.419, 5.925, -2.12], ra: 0.1, rb: 0.05, corpo: false }], mangueira: [{ tipo: "capsula", a: [0, -0.3, 0], b: [-0.045, 1.2, 0.015], ra: 0.27, rb: 0.23, baixo: true }, { tipo: "capsula", a: [-0.045, 1.2, 0.015], b: [-0.112, 2.6, 0.038], ra: 0.23, rb: 0.19, baixo: true }, { tipo: "capsula", a: [0.099, 0.4, -0.013], b: [0.546, -0.05, -0.07], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [0.021, 0.4, 0.098], b: [0.114, -0.05, 0.538], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.097, 0.4, -0.024], b: [-0.534, -0.05, -0.13], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.016, 0.4, -0.099], b: [-0.086, -0.05, -0.543], ra: 0.16, rb: 0.04, baixo: true }, { tipo: "capsula", a: [-0.112, 2.359, 0.038], b: [1.125, 4.109, -0.319], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [1.125, 4.109, -0.319], b: [2.637, 5.419, -0.756], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.112, 2.213, 0.038], b: [0.576, 3.963, 1.088], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [0.576, 3.963, 1.088], b: [1.417, 5.374, 2.372], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.112, 1.858, 0.038], b: [-0.758, 3.608, 1.093], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.758, 3.608, 1.093], b: [-1.547, 5.125, 2.383], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.112, 2.213, 0.038], b: [-1.185, 3.963, 0.144], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-1.185, 3.963, 0.144], b: [-2.497, 5.863, 0.272], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.112, 1.955, 0.038], b: [-0.74, 3.705, -0.777], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [-0.74, 3.705, -0.777], b: [-1.509, 5.298, -1.774], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [-0.112, 1.912, 0.038], b: [0.153, 3.662, -1.064], ra: 0.15, rb: 0.1, corpo: false }, { tipo: "capsula", a: [0.153, 3.662, -1.064], b: [0.476, 5.097, -2.411], ra: 0.1, rb: 0.05, corpo: false }, { tipo: "capsula", a: [0, 1.05, 0.05], b: [0.04, 1.28, 0.99], ra: 0.17, rb: 0.137, baixo: true }, { tipo: "capsula", a: [0.04, 1.28, 0.99], b: [0.1, 1.4, 1.76], ra: 0.137, rb: 0.103, baixo: true }, { tipo: "capsula", a: [0.1, 1.4, 1.76], b: [0.16, 1.85, 2.464], ra: 0.103, rb: 0.07, baixo: true }] } } } };
  }
});

// src/parque/mapa.js
function pelaPassagem(passagem, ate, curva = 0) {
  const [px, pz] = PASSAGENS[passagem];
  const dx = px - FIGUEIRA.x, dz = pz - FIGUEIRA.z, dp = Math.hypot(dx, dz), s = dx / dp, c = dz / dp;
  const p = (d, lado) => [FIGUEIRA.x + s * d - c * lado, FIGUEIRA.z + c * d + s * lado];
  return [p(RODA.raio, 0), p(dp, 0), p(dp + (ate - dp) * 0.5, curva), p(ate, 0)];
}
function linhaDoCaminho(caminho, passo = 0.5) {
  const P = caminho.pontos, linha = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / passo));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
      linha.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  linha.push([...P[P.length - 1]]);
  return linha;
}
function distanciaAteLinha(x, z, linha) {
  let melhor = Infinity;
  for (let i = 0; i < linha.length - 1; i++) {
    const [ax, az] = linha[i], [bx, bz] = linha[i + 1];
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l2));
    melhor = Math.min(melhor, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return melhor;
}
function pecasDaMesa(mesa) {
  const a = mesa.giro * G, c = Math.cos(a), s = Math.sin(a);
  const noMundo = (lx, lz) => [mesa.x + c * lx + s * lz, mesa.z - s * lx + c * lz];
  const b = MEDIDAS.banco.afastamento;
  return {
    mesa: noMundo(0, 0),
    bancos: [noMundo(0, -b), noMundo(0, b)],
    noMundo
  };
}
var LADO, QUADRA, MEIA_QUADRA, SOL, G, ZONAS, MEDIDAS, FIGUEIRA, MESAS, CESTAS, RECUO_DA_CERCA, PASSAGEM_DO_MEIO, PASSAGEM_DO_CANTO, DIVISA, LINHAS_DAS_DIVISAS, CERCA, DIVISAS, PASSAGENS, RODA, CAMINHOS, ARVORES, LUGAR_DO_BONECO, DESLOCAMENTO, CAIXA_DA_SOMBRA;
var init_mapa = __esm({
  "src/parque/mapa.js"() {
    LADO = 70;
    QUADRA = LADO / 3;
    MEIA_QUADRA = QUADRA / 2;
    SOL = Object.freeze({ azimute: 120, altura: 30 });
    G = Math.PI / 180;
    ZONAS = Object.freeze([
      { id: "bosque", quadra: [-1, -1] },
      { id: "jardim-norte", quadra: [0, -1] },
      { id: "barracas", quadra: [1, -1] },
      { id: "jardim-oeste", quadra: [-1, 0] },
      { id: "gramado", quadra: [0, 0] },
      { id: "jardim-leste", quadra: [1, 0] },
      { id: "jardim-sul", quadra: [-1, 1] },
      { id: "palco", quadra: [0, 1] },
      { id: "lanchonete", quadra: [1, 1] }
    ].map((z) => Object.freeze({ ...z, centro: [z.quadra[0] * QUADRA, z.quadra[1] * QUADRA] })));
    MEDIDAS = Object.freeze({
      // vao: a altura livre embaixo do tampo (a beira de baixo das saias, que ficam 7 cm embaixo do tampo de 4 cm); pe: os 4
      // pés, quadrados, no meio de (±x, ±z) (arte/parque/moveis.mjs, mesa). Embaixo, o boneco passa engatinhando
      mesa: { comprimento: 1.8, largura: 0.8, altura: 0.75, vao: 0.64, pe: { lado: 0.075, x: 0.74, z: 0.3 } },
      banco: { comprimento: 1.8, largura: 0.3, altura: 0.45, afastamento: 0.72 },
      // do meio da mesa ao meio do banco
      toalha: { desce: 0.3 },
      // a toalha comprida desce até 30 cm do chão
      // a lona do guarda-sol: o meio fica a 2,32 m do chão e a beira, a 1,93 m (a altura cai com o raio elevado a 1,15)
      guardaSol: { altura: 2.35, raio: 1.3, gomos: 8, alto: 2.32, beira: 1.93, curva: 1.15 },
      cesta: { raio: 0.19, altura: 0.2 },
      // a cerca viva: até 18/12/2026, 1,1 m; agora, mais alta que os olhos do pegador (1,6 m, online/primeira.js), que só
      // vê por cima dela no alto do pulo, ou de cima de uma mesa ou do palco
      cerca: { altura: 1.9, largura: 0.75 }
    });
    FIGUEIRA = Object.freeze({
      x: -1,
      z: -2,
      tronco: 1.5,
      // raio do tronco junto ao chão (com as sapopemas)
      raizes: 4.2,
      // até onde vão as raízes aéreas
      copa: { raio: 10.5, base: 3.6, alto: 12 },
      // a base é a altura da beira da copa
      semente: 1901
    });
    MESAS = Object.freeze([
      { id: "mesa-1", x: -5, z: 6.6, giro: 20, toalha: "vermelho", guardaSol: true },
      { id: "mesa-2", x: 7.6, z: 2.4, giro: -14, toalha: "anil", guardaSol: false },
      { id: "mesa-3", x: -8.4, z: 2.6, giro: 78, toalha: null, guardaSol: true },
      { id: "mesa-4", x: 7.6, z: -4.9, giro: 32, toalha: null, guardaSol: true }
    ].map(Object.freeze));
    CESTAS = Object.freeze([
      { mesa: "mesa-2", x: 0.35, z: 0.05, giro: 30 },
      // x, z: a partir do meio da mesa, nos eixos dela
      { x: -3.2, z: 8.7, giro: -20 },
      { x: 2.6, z: -0.2, giro: 65 }
    ].map(Object.freeze));
    RECUO_DA_CERCA = 0.95;
    PASSAGEM_DO_MEIO = 1.6;
    PASSAGEM_DO_CANTO = 2.3;
    DIVISA = Object.freeze({ de: 15.2, ate: 34.6, passagem: 2.4 });
    LINHAS_DAS_DIVISAS = [
      ["bosque", "jardim-norte", "x", -1, -1],
      ["jardim-norte", "barracas", "x", 1, -1],
      ["bosque", "jardim-oeste", "z", -1, -1],
      ["barracas", "jardim-leste", "z", -1, 1],
      ["jardim-oeste", "jardim-sul", "z", 1, -1],
      ["jardim-leste", "lanchonete", "z", 1, 1],
      ["jardim-sul", "palco", "x", -1, 1],
      ["palco", "lanchonete", "x", 1, 1]
    ];
    CERCA = (() => {
      const b = MEIA_QUADRA - RECUO_DA_CERCA;
      const de = PASSAGEM_DO_MEIO, ate = b - PASSAGEM_DO_CANTO;
      const comprimento = ate - de, meio = (de + ate) / 2;
      const trechos = [];
      for (const lado of [-1, 1]) for (const s of [-1, 1]) {
        trechos.push({ x: s * meio, z: lado * b, giro: 0 });
        trechos.push({ x: lado * b, z: s * meio, giro: 90 });
      }
      const divisas = [];
      for (const [a, b2, eixo, em, para] of LINHAS_DAS_DIVISAS) {
        const ponto = (t) => eixo === "x" ? [em * MEIA_QUADRA, para * t] : [para * t, em * MEIA_QUADRA];
        const giro = eixo === "x" ? 90 : 0;
        const fimDoCanto = DIVISA.de + comprimento, volta = fimDoCanto + DIVISA.passagem;
        const meios = [DIVISA.de + comprimento / 2, volta + comprimento / 2, DIVISA.ate - comprimento / 2];
        const primeiro = trechos.length;
        for (const t of meios) {
          const [x, z] = ponto(t);
          trechos.push({ x, z, giro });
        }
        divisas.push({ id: `${a}|${b2}`, zonas: [a, b2], eixo, trechos: [primeiro, primeiro + 1, primeiro + 2], passagem: ponto(fimDoCanto + DIVISA.passagem / 2), de: ponto(DIVISA.de), ate: ponto(DIVISA.ate) });
      }
      return Object.freeze({
        comprimento,
        trechos: Object.freeze(trechos.map(Object.freeze)),
        divisas: Object.freeze(divisas.map((d) => Object.freeze({ ...d, zonas: Object.freeze(d.zonas), trechos: Object.freeze(d.trechos), passagem: Object.freeze(d.passagem), de: Object.freeze(d.de), ate: Object.freeze(d.ate) })))
      });
    })();
    DIVISAS = CERCA.divisas;
    PASSAGENS = (() => {
      const b = MEIA_QUADRA - RECUO_DA_CERCA, q = b - PASSAGEM_DO_CANTO / 2;
      return Object.freeze({ norte: [0, -b], sul: [0, b], oeste: [-b, 0], leste: [b, 0], nordeste: [q, -q], noroeste: [-q, -q], sudeste: [q, q], sudoeste: [-q, q] });
    })();
    RODA = Object.freeze({ raio: 6.3, largura: 1.5 });
    CAMINHOS = Object.freeze([
      { id: "norte", tipo: "pedra", largura: 2.2, pontos: pelaPassagem("norte", 31.6, 0.8) },
      // para o portão (depois)
      { id: "sul", tipo: "pedra", largura: 2.2, pontos: pelaPassagem("sul", 22.4, -0.5) },
      // para a praça do palco
      { id: "oeste", tipo: "terra", largura: 1.7, pontos: pelaPassagem("oeste", 33, 0.9) },
      { id: "leste", tipo: "terra", largura: 1.7, pontos: pelaPassagem("leste", 34.2, -0.8) },
      { id: "bosque", tipo: "terra", largura: 1.6, pontos: pelaPassagem("noroeste", 30.5, 1) },
      { id: "barracas", tipo: "pedra", largura: 2, pontos: [...pelaPassagem("nordeste", 10.6).slice(0, 2), [13.85, -12.7], [16.4, -16.6], [19.4, -20], [24.5, -21], [33, -21]] },
      { id: "lanchonete", tipo: "terra", largura: 1.6, pontos: pelaPassagem("sudeste", 30.5, 0.8) }
    ].map((c) => Object.freeze({ ...c, pontos: Object.freeze(c.pontos.map(Object.freeze)) })));
    ARVORES = (() => {
      const lista = [
        // os jardins
        [-6.5, -19.5, 1, 1],
        [-7.5, -27.5, 3, 0.95],
        [7.8, -17, 2, 1],
        [7.2, -31, 1, 1.05],
        // norte
        [-19.5, -6.8, 2, 1],
        [-28.5, -7.5, 1, 0.95],
        [-24, 8.8, 3, 1],
        [-31, 9, 1, 0.9],
        // oeste (a de -31: 60 cm para o norte, longe da cerca da divisa)
        [17.5, -6.5, 1, 0.95],
        [27, -6, 3, 1],
        [19, 7.8, 2, 1.05],
        [30, 8.8, 1, 0.9],
        // leste
        [-17, 16.5, 3, 1],
        [-29, 29.5, 2, 1],
        [-18.5, 29, 1, 0.95],
        [-30.5, 20.5, 1, 1.05],
        // sul
        // as comuns das zonas: atrás das barracas, em volta da lanchonete e do palco
        [15, -31, 2, 1],
        [26.6, -30.8, 1, 0.95],
        [31.2, 17.6, 3, 1],
        [16.8, 30.2, 1, 1.05],
        [-7.2, 31.6, 2, 1],
        [7.4, 31.8, 3, 0.95],
        [-8.6, 17.4, 1, 0.9]
      ].map(([x, z, semente, escala]) => ({ x, z, semente, escala }));
      let s = 77;
      const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
      const linhas = CAMINHOS.map((c) => linhaDoCaminho(c, 1));
      const livre = (x, z, folga) => linhas.every((l) => distanciaAteLinha(x, z, l) > folga) && lista.every((a) => Math.hypot(a.x - x, a.z - z) > 4.5);
      const R = LADO / 2 + 2.5;
      for (let i = 0; i < 40; i++) {
        const t = (i + 0.5) / 40 * 8 * R - 4 * R;
        const lado = Math.floor((t + 4 * R) / (2 * R)), u = (t + 4 * R) % (2 * R) - R;
        const [x, z] = [[u, -R], [R, u], [-u, R], [-R, -u]][lado];
        const j = (rnd() - 0.5) * 2.5;
        const px = x + (lado % 2 ? Math.sign(x) * Math.abs(j) * 0.5 : 0), pz = z + (lado % 2 ? 0 : Math.sign(z) * Math.abs(j) * 0.5);
        const e = 1 + 0.4 * rnd(), semente = 1 + Math.floor(rnd() * 3);
        if (!livre(px, pz, 2.2)) continue;
        lista.push({ x: px, z: pz, escala: e, semente });
      }
      return Object.freeze(lista.map(Object.freeze));
    })();
    LUGAR_DO_BONECO = Object.freeze({ x: 2.5, z: 5.5 });
    DESLOCAMENTO = Object.freeze([-LUGAR_DO_BONECO.x, 0, -LUGAR_DO_BONECO.z]);
    CAIXA_DA_SOMBRA = Object.freeze({ x0: -48, z0: -48, lado: 96 });
  }
});

// src/parque/zonas.js
function dentroDaMureta(x, z) {
  return Math.max(Math.abs(x), Math.abs(z)) < DENTRO_DA_BORDA;
}
function zonaEm(x, z) {
  const col = Math.max(-1, Math.min(1, Math.round(x / QUADRA))), lin = Math.max(-1, Math.min(1, Math.round(z / QUADRA)));
  return ZONAS.find((q) => q.quadra[0] === col && q.quadra[1] === lin).id;
}
var G2, BORDA, DENTRO_DA_BORDA, ret, disco, MEDIDAS_DAS_PECAS, M, pilhaAlta, TIPOS, pecas, por, PALCO, contagem, PACOTE_DA_ZONA, PECAS, ARVORES_DAS_ZONAS, ARVORES_DO_PARQUE, PRACAS, FOLHAS_NO_CHAO, TESU_NO_CHAO, ESCONDERIJOS, olhando, ENTRADAS;
var init_zonas = __esm({
  "src/parque/zonas.js"() {
    init_mapa();
    G2 = Math.PI / 180;
    BORDA = Object.freeze({
      linha: 34.6,
      vaos: 12,
      // por lado
      mureta: Object.freeze({ altura: 0.6, largura: 0.34 }),
      pilar: Object.freeze({ lado: 0.44, altura: 0.78 }),
      sebe: Object.freeze({ linha: 35.55, altura: 1.5, largura: 0.9 })
    });
    DENTRO_DA_BORDA = BORDA.linha - BORDA.mureta.largura / 2;
    ret = (a, b, y0, y1, extra = {}) => ({ tipo: "ret", x: 0, z: 0, a, b, y0, y1, contato: 0.5, sombra: 1, ...extra });
    disco = (r, y0, y1, extra = {}) => ({ tipo: "disco", x: 0, z: 0, r, y0, y1, contato: 0.5, sombra: 1, ...extra });
    MEDIDAS_DAS_PECAS = Object.freeze({
      barraca: { largura: 2.9, fundo: 1.9, balcao: { altura: 1, fundo: 0.45 }, prateleira: { altura: 1.25, fundo: 0.32 }, toldo: { atras: 2.55, frente: 2.22, sobra: 0.35, babado: 0.2 }, poste: 0.05 },
      monteDeGulal: { raio: 0.6, altura: 0.75, cesto: { raio: 0.68, altura: 0.12 } },
      caixote: { comprimento: 0.5, largura: 0.36, altura: 0.34 },
      manequim: { altura: 1.55, base: { raio: 0.26, altura: 0.1 } },
      arara: { comprimento: 1.8, altura: 1.72, fundo: 0.5 },
      quiosque: { largura: 6, fundo: 4, parede: 0.16, altura: 2.45, teto: 0.16, beiral: 0.3, toldo: { sai: 1.3, baixo: 2.05 }, balcao: { altura: 1, fundo: 0.5, vao: 1 } },
      armario: { largura: 0.9, fundo: 0.5, altura: 1.9 },
      geladeira: { largura: 0.75, fundo: 0.7, altura: 1.8 },
      // a mesinha: o vão embaixo do tampo de 3,5 cm e das saias de 7 cm, e os 4 pés de 5 cm, a 7 cm da beira
      // (arte/parque/pecas-zonas.mjs, mesinha). Embaixo, o boneco passa engatinhando
      mesinha: { lado: 0.8, altura: 0.75, vao: 0.645, pe: { lado: 0.05, dentro: 0.07 } },
      cadeira: { lado: 0.44, assento: 0.45, encosto: 0.9 },
      pilhaDeCadeiras: { cadeiras: 5, sobe: 0.085 },
      cavalete: { largura: 0.62, altura: 1.32, fundo: 0.55 },
      palco: { largura: 6, fundo: 4, altura: 0.8, fundoDoPalco: { altura: 3.2, espessura: 0.12 }, mastro: 4.2 },
      escada: { degraus: 4, sobe: 0.2, pisada: 0.33, largura: 1.1 },
      caixaDeSom: { largura: 0.6, fundo: 0.5, altura: 1.2 },
      dhol: { raio: 0.2, comprimento: 0.56, apoio: 0.16 },
      monteDeFolhas: { raio: 0.85, altura: 0.5 },
      arbusto: { raio: 0.9, altura: 1.25 },
      // as peças novas dos jardins (pedido do dono de 02/01/2027: "precisamos de mais elementos no parque para os
      // jogadores se esconderem"; os jardins eram quase só grama, árvores, 2 bancos e 3 arbustos)
      // o escorregador do parquinho (jardim norte): a torre de madeira de 1,3 m, o piso a 1 m (embaixo dele o boneco passa
      // engatinhando: o vão é de 0,94 m), a parede do fundo até o chão, a do lado direito só em cima do piso, a escada de 4
      // degraus do lado esquerdo e a rampa amarela na frente
      escorregador: { torre: 1.3, piso: 1, tabua: 0.06, poste: 0.09, alto: 1.6, degraus: 4, sobe: 0.2, pisada: 0.28, largura: 0.62, rampa: { largura: 0.52, comprimento: 2.2, fim: 0.32, saida: 0.35, beira: 0.12 } },
      // o carrinho de feira (jardim leste): o tampo a 0,8 m (embaixo, o vão de 0,75 m, aberto nas pontas), as saias dos
      // lados até 0,42 m, 4 rodinhas e os sacos de juta na metade da frente
      carrinho: { largura: 1, comprimento: 1.8, altura: 0.8, tampo: 0.05, saia: 0.42, roda: 0.22, sacos: 0.36 },
      // o vaso grande de barro (jardim oeste), em grupos de 3
      vaso: { raio: 0.42, altura: 0.92 },
      // o trecho de arbusto alto do jardim fechado (jardim sul): como a cerca viva de fora, 1,5 m, mas com 3,35 m
      sebeJardim: { comprimento: 3.35, altura: 1.5, largura: 0.8 }
    });
    M = MEDIDAS_DAS_PECAS;
    pilhaAlta = M.cadeira.encosto + M.pilhaDeCadeiras.sobe * (M.pilhaDeCadeiras.cadeiras - 1);
    TIPOS = Object.freeze({
      // a borda
      mureta: { pegada: [ret(2 * BORDA.linha / BORDA.vaos / 2, BORDA.mureta.largura / 2, 0, BORDA.mureta.altura, { contato: 0.45 })] },
      pilar: { pegada: [ret(BORDA.pilar.lado / 2, BORDA.pilar.lado / 2, 0, BORDA.pilar.altura, { contato: 0.45 })] },
      sebe: { pegada: [ret(2 * BORDA.sebe.linha / BORDA.vaos / 2 + 0.03, BORDA.sebe.largura / 2, 0, BORDA.sebe.altura, { contato: 0.55 })] },
      arbusto: { pegada: [disco(M.arbusto.raio * 0.85, 0, M.arbusto.altura, { contato: 0.55 })] },
      banco: { pegada: [ret(0.9, 0.15, 0.41, 0.45, { contato: 0.42 })] },
      // o banco do gramado (moveis.glb)
      // a rua das barracas
      barraca: {
        pegada: [
          ret(M.barraca.largura / 2, M.barraca.balcao.fundo / 2, 0, M.barraca.balcao.altura, { z: M.barraca.fundo / 2 - M.barraca.balcao.fundo / 2 }),
          ret(M.barraca.largura / 2, M.barraca.prateleira.fundo / 2, 0, M.barraca.toldo.atras, { z: -M.barraca.fundo / 2 + M.barraca.prateleira.fundo / 2 }),
          ret(M.barraca.largura / 2 + 0.05, M.barraca.fundo / 2 + M.barraca.toldo.sobra / 2, M.barraca.toldo.frente - M.barraca.toldo.babado, M.barraca.toldo.atras, { z: M.barraca.toldo.sobra / 2, contato: 0.12, sombra: 0.85 })
        ]
      },
      "monte-de-gulal": { pegada: [disco(M.monteDeGulal.cesto.raio, 0, M.monteDeGulal.altura, { contato: 0.5 })] },
      caixote: { pegada: [ret(M.caixote.comprimento / 2, M.caixote.largura / 2, 0, M.caixote.altura)] },
      "caixotes-2": { pegada: [ret(M.caixote.comprimento / 2, M.caixote.largura / 2, 0, 2 * M.caixote.altura)] },
      "caixotes-3": { pegada: [ret(M.caixote.comprimento + 0.03, M.caixote.largura / 2, 0, M.caixote.altura), ret(M.caixote.comprimento / 2, M.caixote.largura / 2, M.caixote.altura, 2 * M.caixote.altura)] },
      "manequim-1": { pegada: [disco(M.manequim.base.raio, 0, M.manequim.altura + M.manequim.base.altura, { contato: 0.4, sombra: 0.6 })] },
      "manequim-2": { pegada: [disco(M.manequim.base.raio, 0, M.manequim.altura + M.manequim.base.altura, { contato: 0.4, sombra: 0.6 })] },
      "manequim-3": { pegada: [disco(M.manequim.base.raio, 0, M.manequim.altura + M.manequim.base.altura, { contato: 0.4, sombra: 0.6 })] },
      arara: { pegada: [ret(M.arara.comprimento / 2, M.arara.fundo / 2, 0, M.arara.altura, { contato: 0.3, sombra: 0.6 })] },
      "produtos-thandai": { pegada: [] },
      "produtos-gujiya": { pegada: [] },
      "produtos-kulfi": { pegada: [] },
      "produtos-pichkari": { pegada: [] },
      "produtos-po-branco": { pegada: [] },
      // a lanchonete
      quiosque: {
        pegada: (() => {
          const Q = M.quiosque, w = Q.largura / 2, f = Q.fundo / 2, e = Q.parede / 2;
          return [
            ret(w, e, 0, Q.altura, { z: -f + e }),
            ret(e, f, 0, Q.altura, { x: -w + e }),
            ret(e, f, 0, Q.altura, { x: w - e }),
            ret(w + Q.beiral, f + Q.beiral, Q.altura, Q.altura + Q.teto, { contato: 0.15 }),
            ret((Q.largura - 2 * Q.parede - Q.balcao.vao) / 2, Q.balcao.fundo / 2, 0, Q.balcao.altura, { x: -Q.balcao.vao / 2, z: f - Q.balcao.fundo / 2 }),
            ret(w, Q.toldo.sai / 2, Q.toldo.baixo, Q.altura, { z: f + Q.beiral + Q.toldo.sai / 2 - 0.3, contato: 0.1, sombra: 0.85 })
          ];
        })()
      },
      armario: { pegada: [ret(M.armario.largura / 2, M.armario.fundo / 2, 0, M.armario.altura)] },
      geladeira: { pegada: [ret(M.geladeira.largura / 2, M.geladeira.fundo / 2, 0, M.geladeira.altura)] },
      mesinha: { pegada: [ret(M.mesinha.lado / 2, M.mesinha.lado / 2, M.mesinha.altura - 0.04, M.mesinha.altura, { contato: 0.45 })] },
      cadeira: { pegada: [ret(M.cadeira.lado / 2, M.cadeira.lado / 2, M.cadeira.assento - 0.03, M.cadeira.assento, { contato: 0.35 })] },
      "cadeiras-empilhadas": { pegada: [ret(M.cadeira.lado / 2 + 0.02, M.cadeira.lado / 2 + 0.04, 0, pilhaAlta)] },
      cavalete: { pegada: [ret(M.cavalete.largura / 2, M.cavalete.fundo / 2, 0, M.cavalete.altura, { contato: 0.3, sombra: 0.7 })] },
      // o palco do dhol
      palco: {
        pegada: [
          ret(M.palco.largura / 2, M.palco.fundo / 2, 0, M.palco.altura, { contato: 0.55 }),
          ret(M.palco.largura / 2, M.palco.fundoDoPalco.espessura / 2, M.palco.altura, M.palco.altura + M.palco.fundoDoPalco.altura, { z: -M.palco.fundo / 2 + 0.15, contato: 0 })
        ]
      },
      escada: { pegada: [ret(M.escada.largura / 2, M.escada.degraus * M.escada.pisada / 2, 0, M.escada.degraus * M.escada.sobe * 0.6)] },
      "caixa-de-som": { pegada: [ret(M.caixaDeSom.largura / 2, M.caixaDeSom.fundo / 2, 0, M.caixaDeSom.altura)] },
      dhol: { pegada: [ret(M.dhol.comprimento / 2 + 0.02, M.dhol.raio, 0, 2 * M.dhol.raio + M.dhol.apoio, { contato: 0.45 })] },
      bandeirinhas: { pegada: [] },
      // os cordões de bandeirinhas (no ar)
      // o bosque do tesu
      "monte-de-folhas": { pegada: [disco(M.monteDeFolhas.raio, 0, M.monteDeFolhas.altura, { contato: 0.45, sombra: 0.8 })] },
      // os jardins (02/01/2027)
      escorregador: {
        pegada: (() => {
          const E = M.escorregador, t = E.torre / 2, esc = E.degraus * E.pisada, R = E.rampa, L = R.comprimento + R.saida;
          return [
            ret(t + 0.02, t + 0.02, 0, E.alto, { contato: 0.3, sombra: 0.75 }),
            ret(esc / 2, E.largura / 2 + 0.02, 0, E.piso - E.sobe, { x: -t - esc / 2, contato: 0.4 }),
            ret(R.largura / 2 + 0.03, L / 2, 0, E.piso, { z: t + L / 2, contato: 0.25, sombra: 0.5 })
          ];
        })()
      },
      carrinho: { pegada: [ret(M.carrinho.largura / 2 + 0.12, M.carrinho.comprimento / 2, 0, M.carrinho.altura + M.carrinho.sacos, { contato: 0.4, sombra: 0.8 })] },
      vaso: { pegada: [disco(M.vaso.raio, 0, M.vaso.altura, { contato: 0.5, sombra: 0.9 })] },
      "sebe-jardim": { pegada: [ret(M.sebeJardim.comprimento / 2, M.sebeJardim.largura / 2, 0, M.sebeJardim.altura, { contato: 0.55 })] }
    });
    pecas = [];
    por = (zona, tipo, x, z, giro = 0, extra = {}) => pecas.push({ zona, tipo, x, z, giro, ...extra });
    {
      const L = BORDA.linha, n = BORDA.vaos, vao = 2 * L / n, S = BORDA.sebe.linha, vaoSebe = 2 * S / n;
      for (const [lado, giro] of [["norte", 0], ["sul", 0], ["oeste", 90], ["leste", 90]]) {
        for (let i = 0; i < n; i++) {
          const t = -L + vao * (i + 0.5), ts = -S + vaoSebe * (i + 0.5);
          const [x, z] = lado === "norte" ? [t, -L] : lado === "sul" ? [t, L] : lado === "oeste" ? [-L, t] : [L, t];
          const [xs, zs] = lado === "norte" ? [ts, -S] : lado === "sul" ? [ts, S] : lado === "oeste" ? [-S, ts] : [S, ts];
          por("borda", "mureta", x, z, giro);
          por("borda", "sebe", xs, zs, giro + i % 2 * 180);
        }
        for (let i = 0; i <= n; i++) {
          if (lado === "oeste" || lado === "leste") {
            if (i === 0 || i === n) continue;
          }
          const t = -L + vao * i;
          const [x, z] = lado === "norte" ? [t, -L] : lado === "sul" ? [t, L] : lado === "oeste" ? [-L, t] : [L, t];
          por("borda", "pilar", x, z, 0);
        }
      }
    }
    {
      const Z = "barracas", N = -24.25, S = -17.75;
      por(Z, "barraca", 19.6, N, 0, { cor: "anil", produtos: "thandai" });
      por(Z, "produtos-thandai", 19.6, N, 0);
      por(Z, "barraca", 24.8, N, 0, { cor: "laranja", produtos: "gujiya" });
      por(Z, "produtos-gujiya", 24.8, N, 0);
      por(Z, "barraca", 30, N, 0, { cor: "rosa", produtos: "kulfi" });
      por(Z, "produtos-kulfi", 30, N, 0);
      por(Z, "barraca", 22.2, S, 180, { cor: "verde", produtos: "pichkari" });
      por(Z, "produtos-pichkari", 22.2, S, 180);
      por(Z, "arara", 26.9, -16.2, 180);
      por(Z, "manequim-1", 25.9, -17.65, 180);
      por(Z, "manequim-2", 26.95, -17.9, 180);
      por(Z, "manequim-3", 28, -17.6, 180);
      por(Z, "barraca", 31.4, S, 180, { cor: "branco", produtos: "po-branco" });
      por(Z, "produtos-po-branco", 31.4, S, 180);
      const montes = [
        ["vermelho", 13.9, -22.6, 1.1],
        ["amarelo", 16.2, -22.4, 0.95],
        ["verde", 13.5, -25.3, 1],
        ["anil", 15.95, -25, 1.15],
        ["rosa", 17.25, -27.4, 0.9],
        ["laranja", 19.3, -14.6, 1.05],
        ["terra", 21.4, -14.5, 0.9],
        ["bege", 20.3, -13.4, 1]
        // (o bege, 70 cm para dentro: longe da cerca da divisa)
      ];
      for (const [cor, x, z, escala] of montes) por(Z, "monte-de-gulal", x, z, Math.round(x * 37) % 360, { cor, escala });
      por(Z, "caixotes-3", 33.05, -24.6, 90);
      por(Z, "caixotes-2", 17.55, -24.45, 12);
      por(Z, "caixote", 23.5, -16.3, -20);
      por(Z, "caixotes-2", 33.4, -16.4, -8);
      por(Z, "bandeirinhas", 25.5, -21, 0, { cordoes: "rua" });
    }
    {
      const Z = "lanchonete";
      por(Z, "quiosque", 26.4, 27.6, 0 + 180, { toldo: "vermelho" });
      por(Z, "armario", 24.3, 29.17, 180);
      por(Z, "geladeira", 28.62, 29.07, 180);
      por(Z, "armario", 21.65, 27.9, -90);
      por(Z, "cadeiras-empilhadas", 30.75, 29.4, 15);
      por(Z, "cadeiras-empilhadas", 31.2, 27.95, -10);
      const mesas = [[23, 22.3, 8], [26.4, 21.7, -6], [29.6, 22.6, 14]];
      for (const [x, z, giro] of mesas) {
        por(Z, "mesinha", x, z, giro);
        for (const s of [-1, 1]) {
          const a = (giro + 90 * s) * G2;
          por(Z, "cadeira", x + Math.sin(a) * 0.62, z + Math.cos(a) * 0.62, giro + 90 * s + 180);
        }
      }
      por(Z, "cavalete", 21.4, 24.4, -50);
    }
    PALCO = Object.freeze({ x: 0, z: 26.6 });
    {
      const Z = "palco", P = PALCO, F = P.z - M.palco.fundo / 2;
      por(Z, "palco", P.x, P.z, 180, { toldo: "amarelo" });
      por(Z, "escada", P.x + 1.95, F - M.escada.degraus * M.escada.pisada / 2, 180);
      por(Z, "caixa-de-som", P.x - 3.75, F + 0.35, 180 - 12);
      por(Z, "caixa-de-som", P.x + 3.75, F + 0.35, 180 + 12);
      por(Z, "dhol", P.x - 0.95, P.z + 0.45, 72, { y: M.palco.altura });
      por(Z, "dhol", P.x + 0.55, P.z + 0.75, 108, { y: M.palco.altura });
      por(Z, "dhol", P.x - 4.5, P.z + 0.9, 20);
      por(Z, "barraca", P.x + 7.6, P.z - 0.4, -90, { cor: "branco", produtos: "po-branco" });
      por(Z, "produtos-po-branco", P.x + 7.6, P.z - 0.4, -90);
      por(Z, "caixotes-2", P.x - 6.4, P.z + 1.6, 30);
      por(Z, "bandeirinhas", P.x, P.z, 0, { cordoes: "palco" });
    }
    {
      const Z = "bosque";
      const arbustos = [[-17.4, -27.6, 1], [-16.2, -29.1, 0.8], [-29.6, -24.9, 1.1], [-30.9, -23.2, 0.85], [-21.4, -15.8, 0.95], [-26.8, -30.6, 0.9], [-13.9, -21.6, 0.8]];
      for (const [x, z, escala] of arbustos) por(Z, "arbusto", x, z, Math.round(x * 53) % 360, { escala });
      por(Z, "monte-de-folhas", -20.6, -25.9, 25, { escala: 1 });
      por(Z, "monte-de-folhas", -27.1, -19.3, -40, { escala: 0.9 });
      por(Z, "monte-de-folhas", -24.4, -28.9, 70, { escala: 1.1 });
    }
    {
      const bancos = [
        ["jardim-norte", -0.85, -24, 90],
        ["jardim-norte", 4.6, -19, -90],
        ["jardim-oeste", -21, 4, 180],
        ["jardim-oeste", -27, -0.95, 0],
        ["jardim-leste", 21.5, -1, 0],
        ["jardim-leste", 26.5, 5, 180],
        ["jardim-sul", -23.3, 21, 0],
        ["jardim-sul", -23.3, 25.4, 180]
      ];
      for (const [zona, x, z, giro] of bancos) por(zona, "banco", x, z, giro);
      const arbustos = [
        ["jardim-norte", -4.5, -15, 0.9],
        ["jardim-norte", 6.8, -26.5, 1.05],
        ["jardim-norte", -5.6, -31, 0.8],
        ["jardim-oeste", -15.2, -4.6, 1],
        ["jardim-oeste", -31, -6.2, 0.9],
        ["jardim-oeste", -16.4, 7.4, 0.85],
        ["jardim-leste", 15.8, 6.6, 1],
        ["jardim-leste", 30.8, -6.8, 0.9],
        ["jardim-leste", 22.6, -6.9, 0.8],
        // (os 2 do meio do jardim sul, dos lados dos bancos, saíram para fora do jardim fechado em 02/01/2027)
        ["jardim-sul", -17.6, 21.4, 1.1],
        ["jardim-sul", -29, 25, 1],
        ["jardim-sul", -30.4, 15.2, 0.85],
        ["jardim-sul", -15.6, 31, 0.9]
      ];
      for (const [zona, x, z, escala] of arbustos) por(zona, "arbusto", x, z, Math.round(x * 41 + z * 7) % 360, { escala });
    }
    {
      por("jardim-norte", "escorregador", -4.2, -24.6, 0);
      por("jardim-norte", "sebe-jardim", 7.2, -22.4, 90);
      por("jardim-norte", "arbusto", -8.6, -23.4, 50, { escala: 0.95 });
      por("jardim-leste", "carrinho", 26, -3.1, 90);
      por("jardim-leste", "caixotes-3", 28.35, -2.9, 8);
      por("jardim-leste", "caixote", 24.2, -4.5, -25);
      por("jardim-leste", "sebe-jardim", 22.4, 5.3, 0);
      const vasos = [[-23, -4, 1.15], [-24.15, -4.75, 0.95], [-23.15, -5.35, 0.82], [-18.2, 4.6, 1.1], [-17.3, 5.6, 0.9], [-18.7, 5.9, 0.8]];
      for (const [x, z, escala] of vasos) por("jardim-oeste", "vaso", x, z, Math.round(x * 29 + z * 13) % 360, { escala });
      const C = [-23.3, 23.2], h = 4, lado = [[-2.325, 0], [0.525, 180]];
      for (const [d, g] of lado) {
        por("jardim-sul", "sebe-jardim", C[0] + d, C[1] - h, g);
        por("jardim-sul", "sebe-jardim", C[0] + h, C[1] + d, 90 + g);
        por("jardim-sul", "sebe-jardim", C[0] - d, C[1] + h, g);
        por("jardim-sul", "sebe-jardim", C[0] - h, C[1] - d, 90 + g);
      }
    }
    contagem = {};
    PACOTE_DA_ZONA = Object.freeze({
      borda: "borda",
      "jardim-norte": "borda",
      "jardim-sul": "borda",
      "jardim-leste": "borda",
      "jardim-oeste": "borda",
      barracas: "barracas",
      lanchonete: "lanchonete",
      palco: "palco",
      bosque: "bosque"
    });
    PECAS = Object.freeze(pecas.map((p) => Object.freeze({ id: `${p.tipo}-${contagem[p.tipo] = (contagem[p.tipo] || 0) + 1}`, escala: 1, y: 0, ...p })));
    ARVORES_DAS_ZONAS = Object.freeze([
      { zona: "bosque", especie: "palash-1", x: -18.6, z: -23.4, escala: 1 },
      { zona: "bosque", especie: "palash-2", x: -28.6, z: -27.4, escala: 1 },
      { zona: "bosque", especie: "palash-1", x: -26.6, z: -15.4, escala: 0.88 },
      { zona: "bosque", especie: "neem", x: -14.8, z: -31, escala: 1 },
      { zona: "bosque", especie: "neem", x: -31.4, z: -19.6, escala: 0.92 },
      { zona: "bosque", especie: "mangueira", x: -22.4, z: -31, escala: 1 }
    ].map(Object.freeze));
    ARVORES_DO_PARQUE = Object.freeze([
      ...ARVORES.map((a) => Object.freeze({ zona: dentroDaMureta(a.x, a.z) ? zonaEm(a.x, a.z) : "borda", especie: `comum-${a.semente}`, x: a.x, z: a.z, escala: a.escala })),
      ...ARVORES_DAS_ZONAS
    ]);
    PRACAS = Object.freeze([
      // a rua das barracas: a pedra da rua alarga entre as barracas
      { tipo: "pedra", forma: "ret", x: 25.9, z: -21, a: 8.2, b: 2.25, giro: 0, c: 1.2 },
      // o chão de terra batida embaixo das barracas e da banca
      { tipo: "terra", forma: "ret", x: 24.8, z: -24.45, a: 7, b: 1.35, giro: 0, c: 0.8 },
      { tipo: "terra", forma: "ret", x: 26.8, z: -17.2, a: 6.4, b: 1.6, giro: 0, c: 0.8 },
      // a lanchonete: o quiosque, as mesinhas e as cadeiras num chão de pedra
      { tipo: "pedra", forma: "ret", x: 26.2, z: 25.3, a: 6.4, b: 5.4, giro: 0, c: 1.5 },
      // a praça do palco (terra batida) e o chão embaixo do palco
      { tipo: "terra", forma: "disco", x: 0.4, z: 21.6, r: 5.4 },
      { tipo: "terra", forma: "ret", x: 0, z: 26.6, a: 5.2, b: 2.6, giro: 0, c: 1 },
      { tipo: "terra", forma: "ret", x: 7.6, z: 26.2, a: 1.6, b: 2, giro: 0, c: 0.6 },
      // a clareira do bosque, no fim do caminho
      { tipo: "terra", forma: "disco", x: -24.4, z: -22.9, r: 2.3 }
    ].map(Object.freeze));
    FOLHAS_NO_CHAO = Object.freeze([
      { x: -22.5, z: -23.5, r: 9.5, beira: 2.5 },
      { x: -15.5, z: -29.5, r: 4, beira: 2 },
      { x: -30.5, z: -17.5, r: 4, beira: 2 }
    ].map(Object.freeze));
    TESU_NO_CHAO = Object.freeze(ARVORES_DAS_ZONAS.filter((a) => a.especie.startsWith("palash")).map((a) => Object.freeze({ x: a.x, z: a.z, r: 3.6 * a.escala, beira: 1.6 })));
    ESCONDERIJOS = Object.freeze([
      { zona: "gramado", nome: "deitado sob a mesa", ancora: "deitar:mesa-2", receitas: ["Grama ao sol", "Grama na sombra"] },
      { zona: "gramado", nome: "sentado no banco", ancora: "sentar:mesa-1-banco-1", receitas: ["Banco de madeira", "Grama ao sol"] },
      { zona: "gramado", nome: "agachado junto \xE0 cerca viva", ancora: "agachar:cerca-3", receitas: ["Arbusto e cerca viva"] },
      { zona: "gramado", nome: "abra\xE7ado ao tronco da figueira", x: 0.23, z: -0.97, giro: -130, pose: "abraco", receitas: ["Tronco"] },
      { zona: "gramado", nome: "deitado na grama aberta", x: 2.5, z: 5.5, giro: 60, pose: "de_brucos", receitas: ["Grama ao sol"] },
      { zona: "gramado", nome: "deitado na grama do canto", x: -6, z: -8, giro: 90, pose: "de_brucos", receitas: ["Grama ao sol"] },
      { zona: "bosque", nome: "meio corpo no monte de folhas", ancora: "agachar:monte-de-folhas-3", receitas: ["Folhas secas", "Caminho de terra"] },
      { zona: "bosque", nome: "abra\xE7ado ao tronco de um palash", x: -18.6, z: -22.7, giro: 180, pose: "abraco", receitas: ["Tronco"] },
      { zona: "bosque", nome: "no galho baixo da mangueira", x: -22.4, z: -29.4, pose: "sentado", receitas: ["Tronco"], depois: true },
      { zona: "bosque", nome: "agachado entre os arbustos", ancora: "agachar:arbusto-1", perto: [-16.75, -28.4], receitas: ["Arbusto e cerca viva"] },
      { zona: "bosque", nome: "deitado nas folhas secas", x: -24.6, z: -26.6, giro: 60, pose: "de_brucos", receitas: ["Folhas secas"] },
      { zona: "bosque", nome: "agachado atr\xE1s do arbusto do canto", ancora: "agachar:arbusto-4", perto: [-30.9, -22.22], receitas: ["Arbusto e cerca viva"] },
      { zona: "barracas", nome: "agachado entre os montes de gulal", ancora: "agachar:monte-de-gulal-4", receitas: [{ pote: "anil", carga: 1 }] },
      { zona: "barracas", nome: "parado ao lado dos manequins (Est\xE1tua)", ancora: "estatua:manequim-3-1", receitas: [null] },
      { zona: "barracas", nome: "agachado atr\xE1s do balc\xE3o de uma barraca", ancora: "agachar:barraca-2", receitas: ["Banco de madeira", { pote: "laranja", carga: 0.5 }] },
      { zona: "barracas", nome: "encostado na lona de uma barraca", ancora: "encostar:barraca-3", receitas: [{ pote: "rosa", carga: 0.5 }] },
      { zona: "barracas", nome: "deitado na rua de pedra", x: 21.6, z: -21, giro: 90, pose: "de_brucos", receitas: ["Caminho de pedra"] },
      { zona: "barracas", nome: "deitado na terra da banca de roupa", x: 24.6, z: -16.9, giro: 90, pose: "de_brucos", receitas: ["Caminho de terra"] },
      { zona: "lanchonete", nome: "encostado atr\xE1s do arm\xE1rio", ancora: "encostar:armario-2", receitas: ["Arm\xE1rio"] },
      { zona: "lanchonete", nome: "agachado na frente do balc\xE3o", ancora: "agachar:quiosque-1", perto: [26.6, 25.2], receitas: ["Banco de madeira", "Arm\xE1rio"] },
      { zona: "lanchonete", nome: "entre as cadeiras empilhadas", ancora: "agachar:cadeiras-empilhadas-2", receitas: ["Banco de madeira"] },
      { zona: "lanchonete", nome: "ao lado da geladeira (Est\xE1tua)", ancora: "estatua:geladeira-1", receitas: [null] },
      { zona: "lanchonete", nome: "encostado na parede de azulejo", ancora: "encostar:quiosque-1", perto: [29.75, 26.6], receitas: [null] },
      { zona: "lanchonete", nome: "deitado no ch\xE3o de pedra", x: 24.6, z: 23.6, giro: 90, pose: "de_brucos", receitas: ["Caminho de pedra"] },
      { zona: "palco", nome: "agachado atr\xE1s das caixas de som", ancora: "agachar:caixa-de-som-1", receitas: ["Caixa de som", "Tronco"] },
      { zona: "palco", nome: "deitado no palco", x: 1.4, z: 26.2, y: 0.8, giro: -90, pose: "de_brucos", receitas: ["Banco de madeira"] },
      { zona: "palco", nome: "ao lado dos tambores", ancora: "agachar:dhol-3", receitas: ["Tambor"] },
      { zona: "palco", nome: "encostado no fundo do palco", ancora: "encostar:palco-1", perto: [-1.8, 27.95, 0.8], receitas: [{ pote: "amarelo", carga: 0.5 }, "Flores de genda"] },
      { zona: "palco", nome: "sentado na escada", ancora: "sentar:escada-1", receitas: ["Banco de madeira"] },
      { zona: "palco", nome: "deitado na pra\xE7a de terra", x: -2.6, z: 22.4, giro: 90, pose: "de_brucos", receitas: ["Caminho de terra"] },
      // os jardins (pedido do dono de 02/01/2027: mais lugares para se esconder): o teste conta os 4 juntos
      { zona: "jardim-norte", nome: "agachado em cima do escorregador", ancora: "agachar:escorregador-1", perto: [-4.2, -24.84, 1], receitas: ["Banco de madeira"] },
      { zona: "jardim-norte", nome: "agachado atr\xE1s da torre do escorregador", ancora: "agachar:escorregador-1", perto: [-4.2, -25.64, 0], receitas: ["Banco de madeira", "Grama ao sol"] },
      { zona: "jardim-leste", nome: "agachado ao lado do carrinho de feira", ancora: "agachar:carrinho-1", receitas: ["Banco de madeira", "Caminho de terra"] },
      { zona: "jardim-oeste", nome: "agachado atr\xE1s dos vasos de barro", ancora: "agachar:vaso-1", receitas: ["Folhas secas"] },
      { zona: "jardim-sul", nome: "sentado no banco do jardim fechado", ancora: "sentar:banco-7", receitas: ["Banco de madeira", "Grama ao sol"] },
      { zona: "jardim-sul", nome: "agachado junto ao arbusto alto", ancora: "agachar:sebe-jardim-5", receitas: ["Arbusto e cerca viva"] }
    ].map((e) => Object.freeze({ ...e, receitas: Object.freeze(e.receitas) })));
    olhando = (de, para) => Math.atan2(para[0] - de[0], para[1] - de[1]);
    ENTRADAS = Object.freeze(Object.fromEntries([
      ["bosque", [-21, -19.9], [-24.4, -23.6]],
      ["jardim-norte", [2, -16.2], [2.4, -26]],
      ["barracas", [18, -19.4], [26, -21]],
      ["jardim-oeste", [-16, 1.2], [-26, 3]],
      ["gramado", [2.5, 5.5], [2.5, 12]],
      ["jardim-leste", [16.4, 0.7], [26, 2.5]],
      ["jardim-sul", [-18, 18], [-23.3, 23.2]],
      // (do lado de fora, na frente da entrada do nordeste do jardim fechado)
      ["palco", [0.6, 19.4], [0, 26.6]],
      ["lanchonete", [19.6, 21.4], [26.4, 26]]
    ].map(([id, de, para]) => [id, Object.freeze({ x: de[0], z: de[1], giro: olhando(de, para) })])));
  }
});

// src/controle/formas.js
function noLugar(forma, { x = 0, z = 0, y = 0, giro = 0, escala = 1 }) {
  const a = giro * G3, c = Math.cos(a), s = Math.sin(a);
  const px = (lx, lz) => x + escala * (c * lx + s * lz), pz = (lx, lz) => z + escala * (-s * lx + c * lz);
  const f = { ...forma };
  if (forma.tipo === "caixa") {
    f.x = px(forma.x ?? 0, forma.z ?? 0);
    f.z = pz(forma.x ?? 0, forma.z ?? 0);
    f.giro = (forma.giro ?? 0) + a;
    f.a = forma.a * escala;
    f.b = forma.b * escala;
    f.y0 = y + forma.y0 * escala;
    f.y1 = y + forma.y1 * escala;
  } else if (forma.tipo === "cilindro" || forma.tipo === "lona") {
    f.x = px(forma.x ?? 0, forma.z ?? 0);
    f.z = pz(forma.x ?? 0, forma.z ?? 0);
    f.r = forma.r * escala;
    if (forma.tipo === "cilindro") {
      f.y0 = y + forma.y0 * escala;
      f.y1 = y + forma.y1 * escala;
    } else {
      f.alto = y + forma.alto * escala;
      f.beira = y + forma.beira * escala;
    }
  } else if (forma.tipo === "capsula") {
    const p = ([lx, ly, lz]) => [px(lx, lz), y + ly * escala, pz(lx, lz)];
    f.a = p(forma.a);
    f.b = p(forma.b);
    f.ra = forma.ra * escala;
    f.rb = (forma.rb ?? forma.ra) * escala;
    prepararCapsula(f);
  } else throw new Error("forma desconhecida: " + forma.tipo);
  return f;
}
function prepararCapsula(f) {
  f.bax = f.b[0] - f.a[0];
  f.bay = f.b[1] - f.a[1];
  f.baz = f.b[2] - f.a[2];
  f.l2 = f.bax * f.bax + f.bay * f.bay + f.baz * f.baz;
  return f;
}
function caixaNoChao(f) {
  if (f.tipo === "caixa") {
    const c = Math.abs(Math.cos(f.giro)), s = Math.abs(Math.sin(f.giro));
    const ex = c * f.a + s * f.b, ez = s * f.a + c * f.b;
    return [f.x - ex, f.z - ez, f.x + ex, f.z + ez];
  }
  if (f.tipo === "capsula") {
    return [Math.min(f.a[0] - f.ra, f.b[0] - f.rb), Math.min(f.a[2] - f.ra, f.b[2] - f.rb), Math.max(f.a[0] + f.ra, f.b[0] + f.rb), Math.max(f.a[2] + f.ra, f.b[2] + f.rb)];
  }
  return [f.x - f.r, f.z - f.r, f.x + f.r, f.z + f.r];
}
function alturas(f) {
  if (f.tipo === "capsula") return [Math.min(f.a[1] - f.ra, f.b[1] - f.rb), Math.max(f.a[1] + f.ra, f.b[1] + f.rb)];
  if (f.tipo === "lona") return [f.beira - ESPESSURA_DA_LONA, f.alto];
  return [f.y0, f.y1];
}
function minimo(conta, a, b, voltas = 24) {
  let c = b - AUREA * (b - a), d = a + AUREA * (b - a), fc = conta(c), fd = conta(d);
  for (let i = 0; i < voltas; i++) {
    if (fc < fd) {
      b = d;
      d = c;
      fd = fc;
      c = b - AUREA * (b - a);
      fc = conta(c);
    } else {
      a = c;
      c = d;
      fc = fd;
      d = a + AUREA * (b - a);
      fd = conta(d);
    }
  }
  return fc < fd ? c : d;
}
function distanciaDaCapsula(f, px, py, pz) {
  const l2 = f.l2;
  const pax = px - f.a[0], pay = py - f.a[1], paz = pz - f.a[2];
  if (l2 < 1e-12) return Math.hypot(pax, pay, paz) - Math.max(f.ra, f.rb);
  const rr = f.ra - f.rb, a2 = l2 - rr * rr, il2 = 1 / l2;
  const y = pax * f.bax + pay * f.bay + paz * f.baz, z = y - l2;
  const qx = pax * l2 - f.bax * y, qy = pay * l2 - f.bay * y, qz = paz * l2 - f.baz * y;
  const x2 = qx * qx + qy * qy + qz * qz, y2 = y * y * l2, z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - f.rb;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - f.ra;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - f.ra;
}
function ateCaixa(f, x, z) {
  const c = Math.cos(f.giro), s = Math.sin(f.giro);
  const dx = x - f.x, dz = z - f.z;
  const lx = c * dx - s * dz, lz = s * dx + c * dz;
  const qx = Math.abs(lx) - f.a, qz = Math.abs(lz) - f.b;
  let nx, nz, d;
  if (qx > 0 || qz > 0) {
    const ex = Math.max(qx, 0) * Math.sign(lx), ez = Math.max(qz, 0) * Math.sign(lz);
    d = Math.hypot(ex, ez);
    nx = ex / d;
    nz = ez / d;
  } else if (qx > qz) {
    d = qx;
    nx = Math.sign(lx) || 1;
    nz = 0;
  } else {
    d = qz;
    nx = 0;
    nz = Math.sign(lz) || 1;
  }
  return [d, c * nx + s * nz, -s * nx + c * nz];
}
function alturaDaLona(f, d) {
  if (d > f.r) return -Infinity;
  return f.alto - (f.alto - f.beira) * Math.pow(d / f.r, f.curva ?? 1.15);
}
function altoEm(f, x, z) {
  if (f.tipo === "caixa") return ateCaixa(f, x, z)[0] <= 0 ? f.y1 : -Infinity;
  if (f.tipo === "cilindro") return Math.hypot(x - f.x, z - f.z) <= f.r ? f.y1 : -Infinity;
  if (f.tipo === "capsula") {
    const [y0, y1] = alturas(f), d = (y) => distanciaDaCapsula(f, x, y, z);
    let a = minimo(d, y0, y1);
    if (d(a) > 0) return -Infinity;
    let b = y1;
    for (let i = 0; i < 24; i++) {
      const m = (a + b) / 2;
      if (d(m) <= 0) a = m;
      else b = m;
    }
    return a;
  }
  return -Infinity;
}
function chaoDaCapsula(f, x, z, base, ate) {
  const h = altoEm(f, x, z);
  if (!(h > base)) return base;
  const px = x - f.a[0], py = h - f.a[1], pz = z - f.a[2];
  const t = f.l2 > 1e-12 ? Math.min(1, Math.max(0, (px * f.bax + py * f.bay + pz * f.baz) / f.l2)) : 0;
  const nx = px - f.bax * t, ny = py - f.bay * t, nz = pz - f.baz * t, n = Math.hypot(nx, ny, nz);
  const deitada = n > 1e-9 ? ny / n : 1;
  const peso = suave01((deitada - PISA_PAREDE) / (PISA_INCLINADA - PISA_PAREDE)) * suave01((ate - h) / SOME_NO_ALTO);
  return base + (h - base) * peso;
}
function contraALona(f, x, z, topo, raio = 0) {
  if (topo <= f.beira - ESPESSURA_DA_LONA) return null;
  const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz);
  if (d >= f.r + raio) return null;
  const q = (f.alto - ESPESSURA_DA_LONA - topo) / (f.alto - f.beira);
  const cabe = q > 0 ? f.r * Math.pow(q, 1 / (f.curva ?? 1.15)) - raio : -1;
  if (d <= cabe) return null;
  const nx = d > 1e-9 ? dx / d : 1, nz = d > 1e-9 ? dz / d : 0;
  const fora = f.r + raio - d + 1e-3, dentro = cabe >= 0 ? d - cabe + 1e-3 : Infinity;
  return fora <= dentro ? [fora, nx, nz] : [dentro, -nx, -nz];
}
function empurrao(f, x, z, R, y0, y1) {
  if (f.tipo === "lona") return null;
  if (f.tipo === "capsula") {
    const distancia = (t2) => {
      const cx2 = f.a[0] + f.bax * t2, cy2 = f.a[1] + f.bay * t2, cz2 = f.a[2] + f.baz * t2;
      const h = Math.max(0, Math.hypot(cx2 - x, cz2 - z) - R), v = Math.max(0, y0 - cy2, cy2 - y1);
      return Math.hypot(h, v) - (f.ra + (f.rb - f.ra) * t2);
    };
    const [b0, b1] = alturas(f);
    if (y1 <= b0 || y0 >= b1) return null;
    const t = minimo(distancia, 0, 1);
    if (distancia(t) >= 0) return null;
    const cx = f.a[0] + f.bax * t, cy = f.a[1] + f.bay * t, cz = f.a[2] + f.baz * t, r = f.ra + (f.rb - f.ra) * t;
    const dy = cy - Math.min(y1, Math.max(y0, cy)), precisa = R + Math.sqrt(Math.max(0, r * r - dy * dy));
    const dx = x - cx, dz = z - cz, dh = Math.hypot(dx, dz);
    if (dh >= precisa) return null;
    if (dh > 1e-9) return [precisa - dh, dx / dh, dz / dh];
    const l = Math.hypot(f.bax, f.baz);
    return l > 1e-9 ? [precisa, -f.baz / l, f.bax / l] : [precisa, 1, 0];
  }
  if (y1 <= f.y0 || y0 >= f.y1) return null;
  if (f.tipo === "cilindro") {
    const dx = x - f.x, dz = z - f.z, dh = Math.hypot(dx, dz), precisa = R + f.r;
    if (dh >= precisa) return null;
    return dh > 1e-9 ? [precisa - dh, dx / dh, dz / dh] : [precisa, 1, 0];
  }
  const [d, nx, nz] = ateCaixa(f, x, z);
  if (d >= R) return null;
  return [R - d, nx, nz];
}
function direcaoAteOMeio(f, x, z, y0, y1) {
  if (f.tipo === "lona") return null;
  if (f.tipo === "capsula") {
    const distancia = (t2) => {
      const cx = f.a[0] + f.bax * t2, cy = f.a[1] + f.bay * t2, cz = f.a[2] + f.baz * t2;
      return Math.hypot(Math.hypot(cx - x, cz - z), Math.max(0, y0 - cy, cy - y1)) - (f.ra + (f.rb - f.ra) * t2);
    };
    const t = minimo(distancia, 0, 1);
    const dx = x - (f.a[0] + f.bax * t), dz = z - (f.a[2] + f.baz * t), dh = Math.hypot(dx, dz);
    if (dh > 1e-9) return [dx / dh, dz / dh];
    const l = Math.hypot(f.bax, f.baz);
    return l > 1e-9 ? [-f.baz / l, f.bax / l] : null;
  }
  if (f.tipo === "cilindro") {
    const dx = x - f.x, dz = z - f.z, dh = Math.hypot(dx, dz);
    return dh > 1e-9 ? [dx / dh, dz / dh] : null;
  }
  const [, nx, nz] = ateCaixa(f, x, z);
  return [nx, nz];
}
function batida(f, p, q, folga = 0) {
  const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2];
  if (f.tipo === "capsula") {
    const d = (t) => distanciaDaCapsula(f, p[0] + dx * t, p[1] + dy * t, p[2] + dz * t) - folga;
    if (d(0) <= 0) return 0;
    const m = minimo(d, 0, 1);
    if (d(m) > 0) return null;
    let a = 0, b = m;
    for (let i = 0; i < 24; i++) {
      const c = (a + b) / 2;
      if (d(c) > 0) a = c;
      else b = c;
    }
    return b;
  }
  if (f.tipo === "cilindro") {
    const r = f.r + folga;
    let t0 = 0, t1 = 1;
    const ox = p[0] - f.x, oz = p[2] - f.z, a = dx * dx + dz * dz, b = ox * dx + oz * dz, c = ox * ox + oz * oz - r * r;
    if (a < 1e-12) {
      if (c > 0) return null;
    } else {
      const disc = b * b - a * c;
      if (disc < 0) return null;
      const raiz = Math.sqrt(disc);
      t0 = Math.max(t0, (-b - raiz) / a);
      t1 = Math.min(t1, (-b + raiz) / a);
    }
    [t0, t1] = faixa(p[1], dy, f.y0 - folga, f.y1 + folga, t0, t1);
    return t0 <= t1 ? t0 : null;
  }
  if (f.tipo === "caixa") {
    const c = Math.cos(f.giro), s = Math.sin(f.giro);
    const ox = p[0] - f.x, oz = p[2] - f.z;
    const lx = c * ox - s * oz, lz = s * ox + c * oz, ldx = c * dx - s * dz, ldz = s * dx + c * dz;
    let t0 = 0, t1 = 1;
    [t0, t1] = faixa(lx, ldx, -f.a - folga, f.a + folga, t0, t1);
    [t0, t1] = faixa(lz, ldz, -f.b - folga, f.b + folga, t0, t1);
    [t0, t1] = faixa(p[1], dy, f.y0 - folga, f.y1 + folga, t0, t1);
    return t0 <= t1 ? t0 : null;
  }
  if (f.tipo === "lona") {
    const ponto = (t) => [p[0] + dx * t, p[1] + dy * t, p[2] + dz * t];
    const lado = (t) => {
      const [x, y, z] = ponto(t), d = Math.hypot(x - f.x, z - f.z);
      const h = d > f.r ? f.beira : alturaDaLona(f, d);
      if (d > f.r + folga) return y > h ? 1 : -1;
      return y > h + folga ? 1 : y < h - ESPESSURA_DA_LONA - folga ? -1 : 0;
    };
    let antes = lado(0);
    if (antes === 0) return 0;
    for (let k = 1; k <= 24; k++) {
      const agora = lado(k / 24);
      if (agora === antes) continue;
      let a = (k - 1) / 24, b = k / 24;
      for (let i = 0; i < 12; i++) {
        const m = (a + b) / 2;
        if (lado(m) === antes) a = m;
        else b = m;
      }
      const [x, , z] = ponto(b);
      if (Math.hypot(x - f.x, z - f.z) <= f.r + folga) return b;
      antes = agora;
    }
    return null;
  }
  return null;
}
function faixa(o, d, lo, hi, t0, t1) {
  if (Math.abs(d) < 1e-12) return o < lo || o > hi ? [1, 0] : [t0, t1];
  const a = (lo - o) / d, b = (hi - o) / d;
  return [Math.max(t0, Math.min(a, b)), Math.min(t1, Math.max(a, b))];
}
var G3, ESPESSURA_DA_LONA, AGACHA_NA_LONA, RAIO_DA_CABECA, AUREA, PISA_INCLINADA, PISA_PAREDE, SOME_NO_ALTO, suave01;
var init_formas = __esm({
  "src/controle/formas.js"() {
    G3 = Math.PI / 180;
    ESPESSURA_DA_LONA = 0.04;
    AGACHA_NA_LONA = 0.48;
    RAIO_DA_CABECA = 0.22;
    AUREA = (Math.sqrt(5) - 1) / 2;
    PISA_INCLINADA = Math.cos(35 * G3);
    PISA_PAREDE = Math.cos(65 * G3);
    SOME_NO_ALTO = 0.08;
    suave01 = (u) => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  }
});

// src/controle/mundo.js
function menorPasso(lista, saida) {
  const m = lista.length;
  const serve = (dx, dz) => {
    for (let j = 0; j < m; j += 3) if (dx * lista[j + 1] + dz * lista[j + 2] < lista[j] - 1e-7) return false;
    return true;
  };
  saida[0] = saida[1] = 0;
  if (serve(0, 0)) return true;
  let melhor = Infinity;
  for (let i = 0; i < m; i += 3) {
    const ax = lista[i + 1], az = lista[i + 2];
    if (lista[i] < melhor && serve(lista[i] * ax, lista[i] * az)) {
      melhor = lista[i];
      saida[0] = lista[i] * ax;
      saida[1] = lista[i] * az;
    }
    for (let j = i + 3; j < m; j += 3) {
      const bx = lista[j + 1], bz = lista[j + 2], det = ax * bz - az * bx;
      if (Math.abs(det) < 1e-6) continue;
      const qx = (lista[i] * bz - lista[j] * az) / det, qz = (ax * lista[j] - bx * lista[i]) / det, d = Math.hypot(qx, qz);
      if (d < melhor && serve(qx, qz)) {
        melhor = d;
        saida[0] = qx;
        saida[1] = qz;
      }
    }
  }
  return melhor <= CANTO_MAXIMO;
}
function criarChaoDeAlturas({ passo = 0.5, borda = LADO / 2 + 3, alturas: valores = null } = {}) {
  const n = Math.round(2 * borda / passo) + 1;
  const h = valores || new Float32Array(n * n);
  return {
    passo,
    borda,
    n,
    alturas: h,
    altura(x, z) {
      const fx = Math.min(n - 1.000001, Math.max(0, (x + borda) / passo)), fz = Math.min(n - 1.000001, Math.max(0, (z + borda) / passo));
      const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * n + i;
      return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + n] * (1 - u) + h[k + n + 1] * u) * v;
    }
  };
}
function criarMundo(colisores, { chao = criarChaoDeAlturas() } = {}) {
  const formas = [];
  const por2 = (lista, lugar, extra = {}) => {
    for (const f of lista) formas.push(noLugar({ ...f, ...extra }, lugar));
  };
  for (const m of MESAS) {
    por2(colisores.mesa, { x: m.x, z: m.z, giro: m.giro }, { objeto: m.id });
    if (m.toalha) por2(colisores.toalha, { x: m.x, z: m.z, giro: m.giro }, { objeto: m.id });
    if (m.guardaSol) por2(colisores["guarda-sol"], { x: m.x, z: m.z, giro: m.giro }, { objeto: m.id });
    pecasDaMesa(m).bancos.forEach(([x, z], i) => por2(colisores.banco, { x, z, giro: m.giro }, { objeto: `${m.id}-banco-${i + 1}` }));
  }
  CESTAS.forEach((c2, i) => {
    if (!c2.mesa) return por2(colisores.cesta, { x: c2.x, z: c2.z, giro: c2.giro }, { objeto: "cesta-" + (i + 1) });
    const m = MESAS.find((k) => k.id === c2.mesa), [x, z] = pecasDaMesa(m).noMundo(c2.x, c2.z);
    por2(colisores.cesta, { x, z, y: MEDIDAS.mesa.altura + (m.toalha ? 5e-3 : 0), giro: m.giro + c2.giro }, { objeto: "cesta-" + (i + 1) });
  });
  CERCA.trechos.forEach((t, i) => por2(colisores.cerca, { x: t.x, z: t.z, giro: t.giro }, { objeto: "cerca-" + (i + 1) }));
  por2(colisores.figueira, { x: FIGUEIRA.x, z: FIGUEIRA.z }, { objeto: "figueira" });
  ARVORES.forEach((a, i) => por2(colisores.arvores[a.semente], { x: a.x, z: a.z, escala: a.escala }, { objeto: "arvore-" + (i + 1) }));
  if (colisores.zonas) {
    for (const p of PECAS) {
      const lista = p.tipo === "banco" ? colisores.banco : colisores.zonas[p.tipo];
      if (lista) por2(lista, { x: p.x, z: p.z, y: p.y, giro: p.giro, escala: p.escala }, { objeto: p.id });
    }
    ARVORES_DAS_ZONAS.forEach((a, i) => por2(colisores.zonas.arvores[a.especie], { x: a.x, z: a.z, escala: a.escala }, { objeto: `arvore-${a.especie}-${i + 1}` }));
  }
  const L = LIMITE_DO_PARQUE + 0.5;
  for (const [x, z, a, b] of [[L, 0, 0.5, L + 1], [-L, 0, 0.5, L + 1], [0, L, L + 1, 0.5], [0, -L, L + 1, 0.5]]) {
    formas.push({ tipo: "caixa", x, z, giro: 0, a, b, y0: -5, y1: 20, camera: false, objeto: "borda" });
  }
  for (const f of formas) {
    f.corpo = f.corpo !== false;
    f.camera = f.camera !== false;
    f.fina = f.tipo === "capsula" && Math.min(f.ra, f.rb) < FINA.madeira || f.tipo === "cilindro" && f.r < FINA.mastro || f.tipo === "caixa" && Math.max(f.a, f.b) < FINA.mastro;
    [f.baixoY, f.altoY] = alturas(f);
    f.redondo = f.objeto === "figueira" || /^(arvore|cesta)/.test(String(f.objeto));
  }
  const N = Math.ceil(2 * BORDA2 / CELULA);
  const celulas = Array.from({ length: N * N }, () => []);
  const celula = (v) => Math.min(N - 1, Math.max(0, Math.floor((v + BORDA2) / CELULA)));
  formas.forEach((f, k) => {
    const [x0, z0, x1, z1] = caixaNoChao(f);
    for (let j = celula(z0); j <= celula(z1); j++) for (let i = celula(x0); i <= celula(x1); i++) celulas[j * N + i].push(k);
  });
  const marca = new Uint32Array(formas.length);
  const meio = [0, 0, 0];
  let vez = 0;
  function perto(x0, z0, x1, z1, fazer) {
    vez++;
    for (let j = celula(z0); j <= celula(z1); j++) for (let i = celula(x0); i <= celula(x1); i++) {
      for (const k of celulas[j * N + i]) {
        if (marca[k] === vez) continue;
        marca[k] = vez;
        fazer(formas[k], k);
      }
    }
  }
  let P = null, yPes = 0, degrau = 0, folga = 0, c = 1, s = 0, r = 0, n = 0, rp = 0, px = 0, pz = 0, joelho = 0, topo = 0, R = 0;
  function montarPegada(giro, P_, yPes_, altura, degrau_, folga_) {
    P = P_;
    yPes = yPes_;
    degrau = degrau_;
    folga = folga_;
    c = Math.cos(giro);
    s = Math.sin(giro);
    r = P.raio + folga;
    n = P.circulos;
    rp = P.pernas.raio + folga;
    for (let k = 0; k < n; k++) {
      if (P.longo) {
        const lz = P.longo[0] + (P.longo[1] - P.longo[0]) * (n > 1 ? k / (n - 1) : 0.5);
        _ox[k] = lz * s;
        _oz[k] = lz * c;
        continue;
      }
      const lx = P.lado * (n > 1 ? 2 * k / (n - 1) - 1 : 0);
      _ox[k] = lx * c + P.frente * s;
      _oz[k] = -lx * s + P.frente * c;
    }
    px = P.pernas.frente * s;
    pz = P.pernas.frente * c;
    joelho = yPes + P.pernas.alto;
    topo = yPes + altura;
    R = P.longo ? Math.max(Math.abs(P.longo[0]), Math.abs(P.longo[1])) + (P.raios ? Math.max(...P.raios) + folga : r) : Math.max(P.lado + Math.abs(P.frente) + r, Math.abs(P.pernas.frente) + rp);
  }
  function contato(f, x, z, peloMeio, mais = 0) {
    let base = yPes + 0.03;
    if (f.macia && P.passaMacia) return null;
    if (f.baixo) base = yPes + degrau;
    else if (f.pisavel && f.altoY <= yPes + degrau) return null;
    if (f.tipo === "lona") return contraALona(f, x, z, topo - AGACHA_NA_LONA, RAIO_DA_CABECA);
    let e = null;
    if (f.redondo && P.redondo) {
      e = empurrao(f, x, z, P.redondo + folga + mais, base, topo);
      if (e && mais) e[0] -= mais;
      return e;
    }
    const y0 = Math.max(base, joelho);
    if (topo > y0) {
      const w = f.cheia || P.cheia ? 1 : Math.min(1, (Math.min(f.altoY, topo) - Math.max(f.baixoY, y0)) / ABRE_A_FILEIRA);
      if (w > 0) {
        for (let k = 0; k < n; k++) {
          const ek = empurrao(f, x + px + w * (_ox[k] - px), z + pz + w * (_oz[k] - pz), (P.raios ? P.raios[k] + folga : r) + mais, y0, topo);
          if (ek && (!e || ek[0] > e[0])) e = ek;
        }
        const m = e && peloMeio && direcaoAteOMeio(f, x, z, y0, topo);
        const cos = m ? m[0] * e[1] + m[1] * e[2] : 0;
        if (cos > 0.5) e = [e[0] / cos, m[0], m[1]];
      }
    }
    if (joelho > base) {
      const ep = empurrao(f, x + px, z + pz, rp + mais, base, Math.min(joelho, topo));
      if (ep && (!e || ep[0] > e[0])) e = ep;
    }
    if (e && mais) e[0] -= mais;
    return e;
  }
  const M2 = {
    formas,
    chao,
    perto,
    // O corpo em pé em (x, z), com os pés em yPes: um cilindro de raio R até altura acima dos pés. As formas que ele
    // atravessa empurram ele para fora, no chão, até 4 vezes. As baixas (raízes) e as pisáveis que dá para subir
    // andando (até `degrau` acima dos pés) não barram até essa altura, e a lona do guarda-sol barra a cabeça (onde nem
    // agachada ela cabe: AGACHA_NA_LONA). Devolve
    // [x, z] e as normais das paredes encostadas (para a velocidade não entrar nelas)
    empurrar(x, z, R2, yPes2, altura, degrau2, normais = []) {
      normais.length = 0;
      for (let volta = 0; volta < 4; volta++) {
        let mexeu = false;
        perto(x - R2, z - R2, x + R2, z + R2, (f) => {
          if (!f.corpo) return;
          let base = yPes2 + 0.03;
          if (f.baixo) base = yPes2 + degrau2;
          else if (f.pisavel && f.altoY <= yPes2 + degrau2) return;
          const e = f.tipo === "lona" ? contraALona(f, x, z, yPes2 + altura - AGACHA_NA_LONA, RAIO_DA_CABECA) : empurrao(f, x, z, R2, base, yPes2 + altura);
          if (!e) return;
          const [quanto, nx, nz] = e;
          x += nx * (quanto + 1e-4);
          z += nz * (quanto + 1e-4);
          normais.push(nx, nz);
          mexeu = true;
        });
        if (!mexeu) break;
      }
      return [x, z];
    },
    // O corpo com a pegada do boneco (controle.js, PEGADA; pedido das crianças de 15/12/2026: o boneco encosta nas
    // coisas), girada pelo giro do boneco (0 olha para +z). Em duas faixas de altura: até P.pernas.alto acima dos pés,
    // só as pernas (um círculo de raio P.pernas.raio, P.pernas.frente para a frente); dali para cima, os ombros e os
    // braços (círculos de raio P.raio numa fileira de -P.lado a +P.lado, P.frente para a frente). Como empurrar, mas
    // cada forma empurra pelo círculo que mais entra nela; a lona do guarda-sol, pelo meio (a cabeça). folga alarga os
    // círculos (a sonda das paredes encostadas).
    // Engatinhando (controle.js, PEGADA_BAIXA): uma fileira só, de P.longo[0] a P.longo[1] para a frente (dos pés à
    // cabeça; com P.raios, um raio para cada círculo: o corpo de quatro é mais largo nos ombros), sem a faixa das pernas, inteira contra qualquer forma (cheia), sem o círculo das árvores (sem redondo) e
    // passando pelas formas macias (o pano da toalha: ele levanta por cima do boneco)
    empurrarPegada(x, z, giro, P2, yPes2, altura, degrau2, normais = [], folga2 = 0) {
      normais.length = 0;
      montarPegada(giro, P2, yPes2, altura, degrau2, folga2);
      for (let volta = 0; volta < 8; volta++) {
        let mexeu = false;
        perto(x - R, z - R, x + R, z + R, (f) => {
          if (!f.corpo) return;
          const e = contato(f, x, z, volta < 4);
          if (!e) return;
          const [quanto, nx, nz] = e;
          x += nx * (quanto + 1e-4);
          z += nz * (quanto + 1e-4);
          normais.push(nx, nz);
          mexeu = true;
        });
        if (!mexeu) return [x, z];
      }
      for (let i = 0; i < 3; i++) {
        _canto.length = 0;
        perto(x - R - PERTO_DO_CANTO, z - R - PERTO_DO_CANTO, x + R + PERTO_DO_CANTO, z + R + PERTO_DO_CANTO, (f) => {
          if (!f.corpo) return;
          const e = contato(f, x, z, false, PERTO_DO_CANTO);
          if (e) _canto.push(e[0] + 1e-4, e[1], e[2]);
        });
        if (!menorPasso(_canto, _passo) || Math.hypot(_passo[0], _passo[1]) < 1e-9) break;
        x += _passo[0];
        z += _passo[1];
        for (let j = 0; j < _canto.length; j += 3) if (_canto[j] > 0) normais.push(_canto[j + 1], _canto[j + 2]);
      }
      return [x, z];
    },
    // o quanto o corpo da pegada P, em (x, z), ainda entra nas formas: o maior (0, se não entra em nada). Num vão mais
    // estreito que o corpo (o boneco de quatro entre o balcão e a prateleira da barraca, ou virando entre os 2 bancos
    // da mesa), os empurrões de um lado e do outro se desfazem, e empurrarPegada devolve o corpo no mesmo lugar, ainda
    // dentro dos dois: só esta conta diz se ele cabe ali de verdade
    entraPegada(x, z, giro, P2, yPes2, altura, degrau2) {
      montarPegada(giro, P2, yPes2, altura, degrau2, 0);
      let pior = 0;
      perto(x - R, z - R, x + R, z + R, (f) => {
        if (!f.corpo) return;
        const e = contato(f, x, z, false);
        if (e && e[0] > pior) pior = e[0];
      });
      return pior;
    },
    // onde o corpo fica em pé: o chão e o alto das formas pisáveis num disco de raio r em volta de (x, z), sem passar
    // de `ate` (o que está acima disso é parede). Devolve a altura (e a forma, se for uma)
    apoio(x, z, ate, r2 = 0.12, saida = { y: 0, forma: null }) {
      saida.y = chao.altura(x, z);
      saida.forma = null;
      perto(x - r2, z - r2, x + r2, z + r2, (f) => {
        if (!f.corpo || !f.pisavel || f.altoY > ate || f.altoY <= saida.y) return;
        let em = false;
        if (f.tipo === "caixa") em = ateCaixa(f, x, z)[0] <= r2;
        else if (f.tipo === "cilindro") em = Math.hypot(x - f.x, z - f.z) <= f.r + r2;
        if (em) {
          saida.y = f.altoY;
          saida.forma = f;
        }
      });
      return saida;
    },
    // onde o pé pisa em (x, z): o chão e o alto de qualquer forma que o corpo não atravessa (as raízes também), sem
    // passar de `ate`
    // (as cápsulas, as raízes e os troncos, contam aos poucos: formas.js, chaoDaCapsula)
    chaoNoPe(x, z, ate) {
      const base = chao.altura(x, z);
      let y = base;
      perto(x, z, x, z, (f) => {
        if (!f.corpo || f.objeto === "borda") return;
        if (f.tipo === "capsula") {
          const h2 = chaoDaCapsula(f, x, z, base, ate);
          if (h2 > y) y = h2;
          return;
        }
        const h = altoEm(f, x, z);
        if (h > y && h <= ate) y = h;
      });
      return y;
    },
    // o teto acima da cabeça em (x, z) (a lona do guarda-sol): a altura mais baixa dele, ou Infinity
    teto(x, z, desde, raio = 0) {
      let y = Infinity;
      perto(x - raio, z - raio, x + raio, z + raio, (f) => {
        if (f.tipo !== "lona" || !f.corpo) return;
        const d = Math.hypot(x - f.x, z - f.z);
        if (d - raio >= f.r) return;
        const h = alturaDaLona(f, Math.min(f.r, d + raio)) - ESPESSURA_DA_LONA;
        if (h >= desde && h < y) y = h;
      });
      return y;
    },
    // o ponto em cima da forma f mais perto de (x, z), a `margem` da beira (negativa: até essa distância fora dela).
    // Onde o pé pisa no banco em que o boneco está (pousando ou andando perto da beira). Só caixas e cilindros; nas
    // outras formas, o próprio ponto
    emCima(f, x, z, margem, saida = [0, 0]) {
      saida[0] = x;
      saida[1] = z;
      if (f.tipo === "caixa") {
        const c2 = Math.cos(f.giro), s2 = Math.sin(f.giro), dx = x - f.x, dz = z - f.z;
        const a = Math.max(0, f.a - margem), b = Math.max(0, f.b - margem);
        const lx = Math.max(-a, Math.min(a, c2 * dx - s2 * dz)), lz = Math.max(-b, Math.min(b, s2 * dx + c2 * dz));
        saida[0] = f.x + c2 * lx + s2 * lz;
        saida[1] = f.z - s2 * lx + c2 * lz;
      } else if (f.tipo === "cilindro") {
        const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz), r2 = Math.max(0, f.r - margem);
        if (d > r2) {
          saida[0] = f.x + dx / d * r2;
          saida[1] = f.z + dz / d * r2;
        }
      }
      return saida;
    },
    // a câmera: a primeira batida do segmento de p a q (cada um [x, y, z]) a `folga` metros de uma forma, como fração
    // do caminho (1 se não bate). As formas finas não contam (acima), nem as que ignorar(f) disser, nem a forma em que
    // p já está (o pé na raiz). Nos primeiros `linha` metros, só a linha conta (sem a folga): a câmera não chega mais
    // perto que isso do boneco, e assim passa rente ao que está do lado dele (por cima da cerca em que ele encosta)
    // um ponto (p: [x, y, z]) que ficou num tronco: nas cápsulas das árvores e da figueira, a casca desenhada fica até uns
    // 6 cm fora do colisor. Devolve o ponto levado `quanto` m para fora, na direção do eixo da cápsula para ele (a marca
    // branca do balão que estourou no tronco fica na casca: online/marcas.js, T-073). Longe de todo tronco (mais de
    // `encosta` m da cápsula mais perto): null
    foraDoTronco(p, quanto = 0.06, encosta = 0.02) {
      let melhor = null, menor = encosta;
      perto(p[0] - 1, p[2] - 1, p[0] + 1, p[2] + 1, (f2) => {
        if (f2.tipo !== "capsula" || !/^(figueira|arvore)/.test(f2.objeto ?? "")) return;
        const d = distanciaDaCapsula(f2, p[0], p[1], p[2]);
        if (d < menor) {
          menor = d;
          melhor = f2;
        }
      });
      if (!melhor) return null;
      const f = melhor;
      const t = f.l2 > 1e-12 ? Math.min(1, Math.max(0, ((p[0] - f.a[0]) * f.bax + (p[1] - f.a[1]) * f.bay + (p[2] - f.a[2]) * f.baz) / f.l2)) : 0;
      const dx = p[0] - (f.a[0] + t * f.bax), dy = p[1] - (f.a[1] + t * f.bay), dz = p[2] - (f.a[2] + t * f.baz);
      const l = Math.hypot(dx, dy, dz);
      if (l < 1e-6) return null;
      return [p[0] + dx / l * quanto, p[1] + dy / l * quanto, p[2] + dz / l * quanto];
    },
    batida(p, q, folga2 = 0, ignorar = null, linha = 0) {
      let melhor = 1;
      const x0 = Math.min(p[0], q[0]) - folga2, x1 = Math.max(p[0], q[0]) + folga2;
      const z0 = Math.min(p[2], q[2]) - folga2, z1 = Math.max(p[2], q[2]) + folga2;
      const y0 = Math.min(p[1], q[1]) - folga2, y1 = Math.max(p[1], q[1]) + folga2;
      const L2 = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), m = L2 > 0 ? Math.min(1, linha / L2) : 0;
      for (let i = 0; i < 3; i++) meio[i] = p[i] + (q[i] - p[i]) * m;
      perto(x0, z0, x1, z1, (f) => {
        if (!f.camera || f.fina || f.altoY < y0 || f.baixoY > y1 || ignorar?.(f)) return;
        let t = m > 0 ? batida(f, p, meio, 0) : null;
        if (t === 0 && batida(f, p, p, 0) !== null) return;
        if (t !== null) t *= m;
        else if (m < 1) {
          const u = batida(f, meio, q, folga2);
          if (u === 0 && m === 0 && batida(f, p, p, 0) !== null) return;
          if (u !== null) t = m + u * (1 - m);
        }
        if (t !== null && t < melhor) melhor = t;
      });
      return melhor;
    }
  };
  return M2;
}
var CELULA, _ox, _oz, _canto, _passo, ABRE_A_FILEIRA, CANTO_MAXIMO, PERTO_DO_CANTO, FINA, BORDA2, LIMITE_DO_PARQUE;
var init_mundo = __esm({
  "src/controle/mundo.js"() {
    init_mapa();
    init_zonas();
    init_formas();
    CELULA = 1;
    _ox = new Float64Array(16);
    _oz = new Float64Array(16);
    _canto = [];
    _passo = [0, 0];
    ABRE_A_FILEIRA = 0.15;
    CANTO_MAXIMO = 0.25;
    PERTO_DO_CANTO = 0.03;
    FINA = { madeira: 0.2, mastro: 0.1 };
    BORDA2 = LADO / 2 + 2;
    LIMITE_DO_PARQUE = BORDA.linha + BORDA.mureta.largura / 2;
  }
});

// src/movimento/subir.js
var SUBIR, G4;
var init_subir = __esm({
  "src/movimento/subir.js"() {
    SUBIR = Object.freeze({
      beira: 0.34,
      // m: da âncora (o meio dos pés) até a beira (o corpo, de 0,3 m de raio, fica a 4 cm dela)
      dentro: 0.14,
      // m: em cima, o meio dos pés fica a isso da beira (os pés pisam já no lugar em que ele fica)
      maos: Object.freeze({ lado: 0.19, dentro: 0.01 }),
      // as luvas na borda: para cada lado do meio e da beira para dentro
      // quando cada pé sai do chão e pisa em cima (de 0 a 1 do subir): primeiro o direito; o esquerdo sai um pouco antes de
      // o corpo subir (subindo depois, o corpo esticaria a perna de baixo toda) e pisa com ele quase em cima
      pes: Object.freeze({ D: Object.freeze([0.06, 0.46]), E: Object.freeze([0.42, 0.86]) }),
      // as mãos: chegam à borda até 0,18, ficam até 0,44 e voltam até 0,66 (o corpo subindo, elas não alcançariam)
      maosNaBorda: Object.freeze([0, 0.18, 0.44, 0.66]),
      folga: 0.06,
      // m: o pé passa a isso acima da beira
      primeiroPe: 0.1,
      // m: o primeiro pé pisa a isso da beira para dentro (o tornozelo)
      antesDaBeira: 0.03,
      // m: abaixo do alto, a ponta do pé fica pelo menos a isso antes da beira
      minimo: 0.2,
      // m: abaixo disso (o degrau de 25 cm o boneco sobe andando) não há "Subir"
      maximo: 0.85
      // m: acima disso, não (o galho baixo, a 1,3 m, fica para depois)
    });
    G4 = Math.PI / 180;
  }
});

// src/controle/controle.js
var CORPO, PEGADA, VELOCIDADE, BAIXO, PEGADA_BAIXA, PEGADA_SOBE, PEGADA_DA_POSE, PULO, AGACHA, G5, GIRO, RE, SOLTA, VIRA_PARA_ENTRAR, BEIRA_EM_PE, ALINHA, MESMO_EIXO, EIXO_PEDIDO, GUIA_PASSO;
var init_controle = __esm({
  "src/controle/controle.js"() {
    init_subir();
    init_formas();
    CORPO = Object.freeze({ raio: 0.3, altura: 1.55, degrau: 0.25, apoio: 0.12 });
    PEGADA = Object.freeze({ lado: 0.14, frente: 0.03, raio: 0.16, circulos: 5, pernas: Object.freeze({ alto: 0.6, raio: 0.16, frente: 0.04 }), redondo: 0.3 });
    VELOCIDADE = Object.freeze({ andar: 1.4, correr: 4.7 });
    BAIXO = Object.freeze({ altura: 0.62, velocidade: 0.6, acelera: 1.5, freia: 3, giro: 90 * Math.PI / 180, giroAcelera: 5, membros: 0.6, raioMao: 0.47, guia: 50 * Math.PI / 180, sondaGuia: 0.12, abaixa: 0.8, levanta: 0.65, sonda: 0.35, escorrega: 0.25, espera: 0.15, frente: 0.3, preso: 0.6, teto: 0.2, vira: 0.012, empurrao: 0.03, confere: 1 / 30, recua: 0.15, procura: 0.45, procuraAndando: 0.24, parado: 0.3, paradoGiro: 1, fundo: 0.12, giroAbaixa: 60 * Math.PI / 180, longeAbaixa: 0.4 });
    PEGADA_BAIXA = Object.freeze({ raio: 0.25, raios: Object.freeze([0.2, 0.19, 0.2, 0.2, 0.18, 0.25, 0.25]), circulos: 7, longo: Object.freeze([-0.4, 0.518]), lado: 0, frente: 0, pernas: Object.freeze({ alto: 0, raio: 0.17, frente: 0 }), redondo: null, cheia: true, passaMacia: true });
    PEGADA_SOBE = Object.freeze({ ...PEGADA_BAIXA, raios: Object.freeze(PEGADA_BAIXA.raios.slice(3)), circulos: 4, longo: Object.freeze([PEGADA_BAIXA.longo[0] + 3 * (PEGADA_BAIXA.longo[1] - PEGADA_BAIXA.longo[0]) / 6, PEGADA_BAIXA.longo[1]]) });
    PEGADA_DA_POSE = Object.freeze({
      engatinhando: PEGADA_BAIXA,
      encolhido: Object.freeze({ ...PEGADA_BAIXA, raios: Object.freeze([0.24, 0.3, 0.3, 0.27, 0.17]), circulos: 5, longo: Object.freeze([-0.2, 0.47]) }),
      de_brucos: Object.freeze({ ...PEGADA_BAIXA, raios: Object.freeze([0.21, 0.19, 0.2, 0.31, 0.31, 0.3, 0.17, 0.13]), circulos: 8, longo: Object.freeze([-0.71, 0.66]) })
    });
    PULO = Object.freeze({ preparo: 0.12, altura: 0.6, gravidade: 14 });
    AGACHA = Object.freeze({ maximo: AGACHA_NA_LONA, folga: 0.02, abaixa: 2, levanta: 0.8, devagar: 0.1, velocidade: 0.6 });
    G5 = Math.PI / 180;
    GIRO = { parado: 720 * G5, correndo: 330 * G5, ar: 150 * G5, escorrega: 300 * G5 };
    RE = Object.freeze({ angulo: 110 * Math.PI / 180, velocidade: 0.35 });
    SOLTA = Object.freeze({ aneis: Object.freeze([2e-3, 4e-3, 7e-3, 0.012]), direcoes: 16, giro: 1.5 * Math.PI / 180 });
    VIRA_PARA_ENTRAR = [0, 15, -15, 30, -30].map((d) => d * Math.PI / 180);
    BEIRA_EM_PE = 60 * Math.PI / 180;
    ALINHA = 45 * Math.PI / 180;
    MESMO_EIXO = 5 * Math.PI / 180;
    EIXO_PEDIDO = 70 * Math.PI / 180;
    GUIA_PASSO = 5 * Math.PI / 180;
  }
});

// src/rodada/corrida.js
function criarCaminho() {
  const pontos = [];
  return {
    juntar(t, x, y, z, giro, baixo = false) {
      pontos.push({ t, x, y, z, giro, baixo: !!baixo });
      while (pontos.length > 2 && pontos[0].t < t - GUARDAR_MS) pontos.shift();
    },
    // onde ele estava no instante t (entre dois lugares, a reta; antes do primeiro, o primeiro; depois do último, o
    // último: o servidor não adivinha para onde ele foi)
    em(t) {
      if (!pontos.length) return null;
      if (t <= pontos[0].t) return pontos[0];
      for (let i = pontos.length - 1; i > 0; i--) {
        const a = pontos[i - 1], b = pontos[i];
        if (t >= a.t && t <= b.t) {
          const u = b.t > a.t ? (t - a.t) / (b.t - a.t) : 1;
          return { t, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u, giro: b.giro, baixo: b.baixo };
        }
      }
      return pontos[pontos.length - 1];
    },
    get ultimo() {
      return pontos[pontos.length - 1] ?? null;
    },
    limpar() {
      pontos.length = 0;
    }
  };
}
var CIRCULO, dentroDoCirculo, VOLTAR_NO_TEMPO, GUARDAR_MS;
var init_corrida = __esm({
  "src/rodada/corrida.js"() {
    init_mapa();
    CIRCULO = Object.freeze({ x: FIGUEIRA.x, z: FIGUEIRA.z, raio: 4 });
    dentroDoCirculo = (x, z) => Math.hypot(x - CIRCULO.x, z - CIRCULO.z) <= CIRCULO.raio;
    VOLTAR_NO_TEMPO = Object.freeze([0, 0.1, 0.2]);
    GUARDAR_MS = 1500;
  }
});

// servidor/parque.js
var parque_exports = {};
__export(parque_exports, {
  montarParque: () => montarParque
});
function montarParque() {
  const mundo = criarMundo(parque_default.colisores);
  return {
    mundo,
    limite: LIMITE_DO_PARQUE,
    CIRCULO,
    VOLTAR_NO_TEMPO,
    dentroDoCirculo,
    criarCaminho,
    // o corpo em pé cabe em (x, z), com os pés em y (o mesmo `cabe` dos esconderijos, parque/ancoras.js); abaixado
    // (engatinhando, embaixo da mesa: o lugar é o meio dos joelhos), cabe o corpo de quatro, virado para giro (a
    // pegada dele no controle)
    cabe(x, z, y, giro = 0, abaixado = false) {
      const [nx, nz] = mundo.empurrar(x, z, CORPO.raio, y, CORPO.altura, CORPO.degrau);
      if (Math.abs(nx - x) + Math.abs(nz - z) < 1e-5) return true;
      if (!abaixado) return false;
      const [bx, bz] = mundo.empurrarPegada(x, z, giro, PEGADA_BAIXA, y, BAIXO.altura, CORPO.degrau);
      return Math.abs(bx - x) + Math.abs(bz - z) < 1e-3;
    }
  };
}
var init_parque2 = __esm({
  "servidor/parque.js"() {
    init_parque();
    init_mundo();
    init_controle();
    init_corrida();
  }
});

// src/rodada/mensagens.js
var PROTOCOLO = 7;
var casas = (x, c) => Math.round(x * c) / c + 0;
var FERRAMENTAS = ["balao", "punhado", "pichkari", "carimbo", "banho", "encher", "desfazer", "recomeco"];
var CODIGO = Object.freeze(Object.fromEntries(FERRAMENTAS.map((f, i) => [f, i + 1])));
var PADROES = ["folhas", "grama", "madeira", "listras"];
var BRACOS = ["pose", "aberto", "cima"];
var CORPOS = ["roupa", "liso"];
var LIMITES = Object.freeze({
  ossos: 40,
  // o contrato do boneco: até 40 ossos
  pontos: 1200,
  // pontos num traço do pichkari (uns 5 m de pano, de 4 em 4 mm)
  poseId: 1e6,
  longe: 1e3,
  // metros
  pitada: 16,
  carga: 8,
  lista: 40,
  // linhas numa mensagem da lista (quem chega recebe a lista em partes)
  parte: 160 * 1024,
  // e até 160 KB de texto em cada parte (o servidor recusa mensagem de mais de 256 KB; um traço
  //                    comprido do pichkari tem uns 70 KB, então cabe sempre pelo menos uma linha)
  linhas: 400,
  // linhas guardadas na lista de quem pinta (o resto, o mais antigo, sai)
  poses: 64
  // poses no andar (as da fábrica)
});
var _a = new Float64Array(16);
var _b = new Float64Array(16);
var finito = (x, lim = LIMITES.longe) => typeof x === "number" && Number.isFinite(x) && Math.abs(x) <= lim;
var inteiro = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
function vetor(v, n, lim) {
  if (!Array.isArray(v)) return null;
  if (v.length === 0) return [];
  if (v.length !== n) return null;
  for (const x of v) if (!finito(x, lim)) return null;
  return v.slice();
}
var PRECISA = {
  balao: ["pitadas", "direcao", "pose"],
  punhado: ["pitadas", "ponto", "direcao", "pose"],
  carimbo: ["pitadas", "ponto", "direcao", "pose", "cima", "padrao"],
  pichkari: ["pitadas", "direcao", "pose", "pontos"],
  banho: [],
  encher: ["pitadas"]
};
function limparPasso(d, { ossos = LIMITES.ossos } = {}) {
  if (!Array.isArray(d) || !d.length) return null;
  const cod = d[0];
  if (cod === CODIGO.desfazer) return d.length === 1 ? [cod] : null;
  if (cod === CODIGO.recomeco) return d.length === 1 ? [cod] : d.length === 2 && inteiro(d[1], 0, CORPOS.length - 1) ? [cod, d[1]] : null;
  if (!inteiro(cod, 1, 6) || d.length !== 13) return null;
  if (!inteiro(d[1], 0, 4294967295) || !finito(d[2], 1) || d[2] < 0) return null;
  const pitadas = vetor(d[3], 8, LIMITES.pitada);
  const ponto = vetor(d[4], 3), normal = vetor(d[5], 3, 2), posicao = vetor(d[6], 3), direcao = vetor(d[7], 3, 2);
  const cima = vetor(d[9], 3, 2);
  if (!pitadas || !ponto || !normal || !posicao || !direcao || !cima) return null;
  if (pitadas.some((p2) => p2 < 0)) return null;
  if (!inteiro(d[8], 0, PADROES.length)) return null;
  if (!(d[10] === -1 || finito(d[10], LIMITES.carga) && d[10] >= 0)) return null;
  const p = d[11];
  if (!Array.isArray(p) || p.length % 7 || p.length > 7 * LIMITES.pontos) return null;
  for (let i = 0; i < p.length; i++) {
    const j = i % 7;
    if (j === 6 ? !(p[i] === 0 || p[i] === 1) : !finito(p[i], j < 3 ? LIMITES.longe : 2)) return null;
  }
  const r = d[12];
  if (!Array.isArray(r) || r.length === 2) return null;
  if (r.length) {
    if (!inteiro(r[0], 1, LIMITES.poseId)) return null;
    const n = (r.length - 1) / 12;
    if (r.length > 1 && (!Number.isInteger(n) || n > ossos)) return null;
    for (let i = 1; i < r.length; i++) if (!finito(r[i])) return null;
  }
  const tem = { pitadas: pitadas.some((x) => x > 0), ponto: ponto.length > 0, direcao: direcao.length > 0, pose: r.length > 0, cima: cima.length > 0, padrao: d[8] > 0, pontos: p.length > 0 };
  for (const coisa of PRECISA[FERRAMENTAS[cod - 1]]) if (!tem[coisa]) return null;
  return [cod, d[1], d[2], pitadas, ponto, normal, posicao, direcao, d[8], cima, d[10], p.slice(), r.slice()];
}
var MEXIDOS = ["bracos", "pernas"];
function codificarAndar(s) {
  const a = s.ajustes ?? {};
  const braco = (b) => Math.max(0, BRACOS.indexOf(b ?? "pose"));
  const d = [
    Math.max(0, Math.round(s.t)),
    casas(s.x, 1e3),
    casas(s.y, 1e3),
    casas(s.z, 1e3),
    casas(s.giro, 1e3),
    casas(s.vx, 100),
    casas(s.vy, 100),
    casas(s.vz, 100),
    (s.noChao ? 1 : 0) | (s.andando ? 2 : 0) | (s.subindo ? 4 : 0) | (s.abaixado ? 8 : 0),
    casas(s.dx ?? 0, 100),
    casas(s.dz ?? 0, 100),
    casas(s.velocidade ?? 0, 100),
    (s.pulos ?? 0) % 1e3,
    s.pose ?? 0,
    casas(a.giro ?? 0, 10),
    casas(a.inclina ?? 0, 10),
    casas(a.abaixa ?? 0, 100),
    casas(a.desliza?.[0] ?? 0, 100),
    casas(a.desliza?.[1] ?? 0, 100),
    braco(a.bracos?.E),
    braco(a.bracos?.D)
  ];
  const mx = a.mexido;
  const ok = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
  const partes = [...MEXIDOS.flatMap((k) => [0, 1].map((j) => mx?.[k]?.[j])), mx?.cabeca];
  if (!partes.some(ok)) return d;
  let quais = 0;
  const numeros = [];
  partes.forEach((v, i) => {
    if (ok(v)) quais |= 1 << i;
    for (let e = 0; e < 3; e++) numeros.push(ok(v) ? casas(v[e], 1e3) : 0);
  });
  return [...d, quais, ...numeros];
}
function andarParado(x, y, z, giro, t = 0) {
  return codificarAndar({ t, x, y, z, giro, vx: 0, vy: 0, vz: 0, noChao: true, andando: true, dx: 0, dz: 0, velocidade: 0, pulos: 0, pose: 0 });
}
var ANDAR = [
  [0, 1e15, true],
  [-300, 300],
  [-20, 40],
  [-300, 300],
  [-7, 7],
  [-30, 30],
  [-30, 30],
  [-30, 30],
  [0, 15, true],
  [-1.5, 1.5],
  [-1.5, 1.5],
  [0, 10],
  [0, 999, true],
  [0, LIMITES.poses - 1, true],
  [-180, 180],
  [-90, 90],
  [0, 1],
  [-2, 2],
  [-2, 2],
  [0, BRACOS.length - 1, true],
  [0, BRACOS.length - 1, true]
];
var ANDAR_MEXIDO = [[1, 31, true], ...Array.from({ length: 12 }, () => [-1.2, 1.2]), ...Array.from({ length: 3 }, () => [-1.6, 1.6])];
function limparAndar(d) {
  if (!Array.isArray(d) || d.length !== ANDAR.length && d.length !== ANDAR.length + ANDAR_MEXIDO.length) return null;
  for (let i = 0; i < d.length; i++) {
    const [a, b, int] = i < ANDAR.length ? ANDAR[i] : ANDAR_MEXIDO[i - ANDAR.length], x = d[i];
    if (typeof x !== "number" || !Number.isFinite(x) || x < a || x > b || int && !Number.isInteger(x)) return null;
  }
  return d.slice();
}
function lerMexido(d) {
  const n = ANDAR.length;
  if (d.length <= n) return null;
  const parte = (i) => d[n] & 1 << i ? d.slice(n + 1 + 3 * i, n + 4 + 3 * i) : null;
  return { bracos: [parte(0), parte(1)], pernas: [parte(2), parte(3)], cabeca: parte(4) };
}
function lerAndar(d) {
  return {
    t: d[0],
    x: d[1],
    y: d[2],
    z: d[3],
    giro: d[4],
    vx: d[5],
    vy: d[6],
    vz: d[7],
    noChao: !!(d[8] & 1),
    andando: !!(d[8] & 2),
    subindo: !!(d[8] & 4),
    abaixado: !!(d[8] & 8),
    dx: d[9],
    dz: d[10],
    velocidade: d[11],
    pulos: d[12],
    pose: d[13],
    ajustes: { giro: d[14], inclina: d[15], abaixa: d[16], desliza: [d[17], d[18]], bracos: { E: BRACOS[d[19]], D: BRACOS[d[20]] }, mexido: lerMexido(d) }
  };
}
var OLHAR = [[0, 1e15, true], [-300, 300], [-20, 40], [-300, 300], [-7, 7], [-1.6, 1.6], [0.5, 4]];
function limparOlhar(d) {
  if (!Array.isArray(d) || d.length !== OLHAR.length) return null;
  for (let i = 0; i < d.length; i++) {
    const [a, b, int] = OLHAR[i], x = d[i];
    if (typeof x !== "number" || !Number.isFinite(x) || x < a || x > b || int && !Number.isInteger(x)) return null;
  }
  return d.slice();
}
function limparPonto(v, lim = 300) {
  if (!Array.isArray(v) || v.length !== 3) return null;
  for (const x of v) if (!finito(x, lim)) return null;
  return v.map((x) => casas(x, 1e3));
}
var REGIOES_DO_RESUMO = 7;
function limparResumo(k, r) {
  if (!inteiro(k, 0, 1e7) || !Array.isArray(r) || r.length !== 3 * REGIOES_DO_RESUMO) return null;
  for (const x of r) if (!finito(x, 1) || x < 0) return null;
  return { k, r: r.map((x) => casas(x, 1e3)) };
}

// src/rodada/fases.js
var TEMPOS = Object.freeze({ sorteio: 5, esconder: 60, congela: 3, busca: 120, corrida: 60, revelacao: 20, placar: 12, banho: 3 });
var FASES = Object.freeze(["espera", "sorteio", "esconder", "congela", "busca", "corrida", "revelacao", "placar", "banho"]);
var DEPOIS = Object.freeze({ sorteio: "esconder", esconder: "congela", congela: "busca", busca: "corrida", corrida: "revelacao", revelacao: "placar", placar: "banho" });
var NA_RODADA = Object.freeze(["sorteio", "esconder", "congela", "busca", "corrida", "revelacao", "placar", "banho"]);
var REVELACAO = Object.freeze({ comeco: 1.5, cada: 2.5 });
var tempoDaRevelacao = (escondidos) => Math.min(TEMPOS.revelacao, REVELACAO.comeco + REVELACAO.cada * Math.max(1, escondidos));
var ORDEM_DA_REVELACAO = Object.freeze({ busca: 0, corrida: 1, nao_chegou: 2, salvo: 3 });
function ordemDaRevelacao(lista) {
  const grupo = (x) => ORDEM_DA_REVELACAO[x.como] ?? 2;
  return [...lista].sort((a, b) => grupo(a) - grupo(b) || (a.aos ?? 0) - (b.aos ?? 0) || a.n - b.n);
}
var MINIMO = 2;
var VOLTAS = Object.freeze([1, 2]);
var REGRAS = Object.freeze({
  espera: Object.freeze({ escondidoAnda: true, pegadorAnda: true, pinta: true, pegadorVe: true }),
  sorteio: Object.freeze({ escondidoAnda: false, pegadorAnda: false, pinta: false, pegadorVe: false }),
  esconder: Object.freeze({ escondidoAnda: true, pegadorAnda: false, pinta: true, pegadorVe: false }),
  congela: Object.freeze({ escondidoAnda: false, pegadorAnda: false, pinta: false, pegadorVe: false }),
  busca: Object.freeze({ escondidoAnda: false, pegadorAnda: true, pinta: false, pegadorVe: true }),
  corrida: Object.freeze({ escondidoAnda: true, pegadorAnda: true, pinta: false, pegadorVe: true }),
  revelacao: Object.freeze({ escondidoAnda: false, pegadorAnda: false, pinta: false, pegadorVe: true }),
  placar: Object.freeze({ escondidoAnda: true, pegadorAnda: true, pinta: false, pegadorVe: true }),
  banho: Object.freeze({ escondidoAnda: false, pegadorAnda: false, pinta: false, pegadorVe: true })
});
var LUGARES_DO_COMECO = Object.freeze([
  [2.5, 5.5, 0.437],
  [3.63, 4.86, 0.594],
  [1.28, 5.96, 0.28],
  [4.65, 4.05, 0.751],
  [0.01, 6.21, 0.122],
  [5.52, 3.09, 0.908],
  [-1.29, 6.27, -0.035],
  [6.24, 2.01, 1.065]
].map((l) => Object.freeze(l)));
function lugarDoComeco(n, pegador, ordem) {
  if (n === pegador) return LUGARES_DO_COMECO[0];
  const i = ordem.filter((x) => x !== pegador).indexOf(n);
  return LUGARES_DO_COMECO[1 + Math.max(0, i) % (LUGARES_DO_COMECO.length - 1)];
}
function sortearPegador(candidatos, rnd = Math.random) {
  if (!candidatos.length) return null;
  return candidatos[Math.min(candidatos.length - 1, Math.floor(rnd() * candidatos.length))];
}
var NOMES = Object.freeze({
  espera: "Sala de espera",
  sorteio: "Sorteando o pegador",
  esconder: "Esconda-se!",
  congela: "Congela!",
  busca: "O pegador est\xE1 procurando",
  corrida: "Corre para a figueira!",
  revelacao: "Onde cada um estava",
  placar: "Placar",
  banho: "Banho!"
});

// src/rodada/corpo.js
var PARTES = Object.freeze(["cabeca", "peito", "quadril", "pe_E", "pe_D"]);
var EM_PE = Object.freeze([[0, 1.41, 0], [0, 1.13, 0], [0, 0.8, 0], [0.1, 0.05, 0.035], [-0.1, 0.05, 0.035]]);
var DE_QUATRO = Object.freeze([[0, 0.466, 0.608], [0, 0.442, 0.33], [0, 0.446, 0], [0.1, 0.078, -0.41], [-0.1, 0.078, -0.41]]);
function partesNoLugar(modelo, x, y, z, giro) {
  const c = Math.cos(giro), s = Math.sin(giro);
  return modelo.map(([lx, ly, lz]) => [x + c * lx + s * lz, y + ly, z - s * lx + c * lz]);
}
var partesEmPe = (x, y, z, giro = 0) => partesNoLugar(EM_PE, x, y, z, giro);
var partesDeQuatro = (x, y, z, giro = 0) => partesNoLugar(DE_QUATRO, x, y, z, giro);
var partesDoAndar = (a) => (a.abaixado ?? a.baixo ? partesDeQuatro : partesEmPe)(a.x, a.y, a.z, a.giro);
var LIMITES_DAS_PARTES = Object.freeze({ longe: 2.4, abaixo: 0.4, acima: 2, corpo: 2.2 });
function conferirPartes(partes, lugar) {
  if (!Array.isArray(partes) || partes.length !== PARTES.length) return null;
  const L = LIMITES_DAS_PARTES, saida = [];
  for (const p of partes) {
    if (!Array.isArray(p) || p.length !== 3 || !p.every((v) => typeof v === "number" && Number.isFinite(v))) return null;
    if (Math.hypot(p[0] - lugar.x, p[2] - lugar.z) > L.longe) return null;
    if (p[1] < lugar.y - L.abaixo || p[1] > lugar.y + L.acima) return null;
    saida.push([p[0], p[1], p[2]]);
  }
  for (let i = 0; i < saida.length; i++) {
    for (let j = i + 1; j < saida.length; j++) {
      const a = saida[i], b = saida[j];
      if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > L.corpo) return null;
    }
  }
  return saida;
}
var partesParaNumeros = (partes) => partes.flatMap((p) => p.map((v) => Math.round(v * 1e3) / 1e3 + 0));
function numerosParaPartes(d) {
  if (!Array.isArray(d) || d.length !== 3 * PARTES.length) return null;
  const saida = [];
  for (let i = 0; i < d.length; i += 3) saida.push([d[i], d[i + 1], d[i + 2]]);
  return saida;
}
function distanciaAoCorpo(ponto, partes) {
  let menor = Infinity;
  for (const p of partes) menor = Math.min(menor, Math.hypot(p[0] - ponto[0], p[1] - ponto[1], p[2] - ponto[2]));
  return menor;
}

// src/rodada/arremesso.js
var BALAO = Object.freeze({
  alcance: 8,
  // m na horizontal
  nuvem: 0.6,
  // m: o raio da nuvem que acha
  intervalo: 1,
  // s entre um balão e outro
  mao: 1.45,
  // m acima dos pés: de onde o balão sai
  gravidade: 9.8,
  // m/s²
  voo: Object.freeze([0.55, 0.055]),
  // s: o voo leva 0,55 s mais 0,055 s por metro
  passos: 24,
  // pedaços do arco na conta da batida
  alto: 4
  // m: o alvo fica até isso acima do chão
});
var chaoEm = (mundo, x, z) => mundo ? mundo.chao.altura(x, z) : 0;
function vooDoBalao(pes, mira, mundo = null) {
  const de = [pes[0], pes[1] + BALAO.mao, pes[2]];
  let ax = mira[0], ay = mira[1], az = mira[2];
  let dx = ax - de[0], dz = az - de[2], d = Math.hypot(dx, dz);
  if (d > BALAO.alcance) {
    const k = BALAO.alcance / d;
    ax = de[0] + dx * k;
    az = de[2] + dz * k;
    ay = chaoEm(mundo, ax, az);
    dx = ax - de[0];
    dz = az - de[2];
    d = BALAO.alcance;
  } else {
    const chao = chaoEm(mundo, ax, az);
    ay = Math.min(chao + BALAO.alto, Math.max(chao, ay));
  }
  const tempo = BALAO.voo[0] + BALAO.voo[1] * d, g = BALAO.gravidade;
  const v = [dx / tempo, (ay - de[1] + 0.5 * g * tempo * tempo) / tempo, dz / tempo];
  return { de, alvo: [ax, ay, az], v, tempo };
}
function pontoNoVoo(voo, t, saida = [0, 0, 0]) {
  saida[0] = voo.de[0] + voo.v[0] * t;
  saida[1] = voo.de[1] + voo.v[1] * t - 0.5 * BALAO.gravidade * t * t;
  saida[2] = voo.de[2] + voo.v[2] * t;
  return saida;
}
function estouroDoBalao(mundo, voo) {
  const N = BALAO.passos, p = pontoNoVoo(voo, 0), q = [0, 0, 0];
  for (let i = 1; i <= N; i++) {
    const t0 = voo.tempo * (i - 1) / N, t1 = voo.tempo * i / N;
    pontoNoVoo(voo, t1, q);
    let f = mundo ? mundo.batida(p, q, 0) : 1;
    if (q[1] < chaoEm(mundo, q[0], q[2])) {
      let a = 0, b = 1;
      for (let k = 0; k < 12; k++) {
        const m = (a + b) / 2, x = p[0] + (q[0] - p[0]) * m, y = p[1] + (q[1] - p[1]) * m, z = p[2] + (q[2] - p[2]) * m;
        if (y < chaoEm(mundo, x, z)) b = m;
        else a = m;
      }
      f = Math.min(f, b);
    }
    if (f < 1 || i === N) {
      const u = f < 1 ? f : 1;
      const ponto = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u];
      return { ponto, t: t0 + (t1 - t0) * u, bateu: f < 1 };
    }
    p[0] = q[0];
    p[1] = q[1];
    p[2] = q[2];
  }
  return { ponto: voo.alvo.slice(), t: voo.tempo, bateu: false };
}
function quemAcha(ponto, candidatos) {
  let melhor = null;
  for (const c of candidatos) {
    const d = distanciaAoCorpo(ponto, c.partes);
    if (d <= BALAO.nuvem && (!melhor || d < melhor.distancia)) melhor = { n: c.n, distancia: d };
  }
  return melhor;
}

// src/rodada/pontos.js
var PONTOS = Object.freeze({ salvo: 300, aCada10s: 10, buscaAte: 120, achados: 400, todos: 300, sobra: 10 });
var COMO = Object.freeze(["salvo", "busca", "corrida", "nao_chegou"]);
function pontosDaRodada(escondidos, { busca = TEMPOS.busca, corrida = TEMPOS.corrida } = {}) {
  const porNumero = {};
  let achados = 0, ultimo = 0;
  for (const e of escondidos) {
    const achado = e.como !== "salvo";
    const semSerAchado = e.como === "busca" ? Math.min(busca, Math.max(0, e.aos)) : busca;
    const dezenas = Math.min(PONTOS.buscaAte, Math.floor(semSerAchado / 10) * PONTOS.aCada10s);
    porNumero[e.n] = dezenas + (achado ? 0 : PONTOS.salvo);
    if (achado) {
      achados++;
      ultimo = Math.max(ultimo, e.como === "nao_chegou" ? busca + corrida : e.aos);
    }
  }
  const total = escondidos.length;
  const todos = total > 0 && achados === total;
  let pegador = total ? PONTOS.achados * achados / total : 0;
  if (todos) {
    const sobra = Math.max(0, busca + corrida - ultimo);
    pegador += PONTOS.todos + Math.floor(sobra / 10) * PONTOS.sobra;
  }
  return { porNumero, pegador: Math.round(pegador), achados, todos };
}

// src/rodada/pote.js
var POTE = Object.freeze({
  aMais: 3,
  // a matka: escondidos + 3 balões
  raio: 2,
  // m: até isso da beira da barraca, a matka enche
  descanso: 30,
  // s: depois de encher, a barraca espera isso para encher de novo
  marca: 20,
  // s: a marca branca do balão que errou
  marcas: 20
  // marcas ao mesmo tempo, no máximo (as mais velhas saem)
});
var BARRACAS_DO_PO = Object.freeze([
  Object.freeze({ zona: "barracas", x: 31.4, z: -17.75, giro: 180, a: 1.45, b: 0.95 }),
  Object.freeze({ zona: "palco", x: 7.6, z: 26.2, giro: -90, a: 1.45, b: 0.95 })
]);
var maximoDaMatka = (escondidos) => Math.max(0, Math.floor(escondidos)) + POTE.aMais;
function ateBarraca(x, z, i) {
  const B = BARRACAS_DO_PO[i], g = B.giro * Math.PI / 180, c = Math.cos(g), s = Math.sin(g);
  const dx = x - B.x, dz = z - B.z, lx = c * dx - s * dz, lz = s * dx + c * dz;
  return Math.hypot(Math.max(Math.abs(lx) - B.a, 0), Math.max(Math.abs(lz) - B.b, 0));
}
function novaMatka(escondidos) {
  const max = maximoDaMatka(escondidos);
  return { k: max, max, barracas: BARRACAS_DO_PO.map(() => 0) };
}
function gastarBalao(m) {
  if (!m || m.k <= 0) return false;
  m.k--;
  return true;
}
function recarregar(m, x, z, t, escala = 1) {
  if (!m || m.k >= m.max) return -1;
  for (let i = 0; i < BARRACAS_DO_PO.length; i++) {
    if (t < m.barracas[i] || ateBarraca(x, z, i) > POTE.raio) continue;
    m.k = m.max;
    m.barracas[i] = t + Math.round(POTE.descanso * 1e3 * escala);
    return i;
  }
  return -1;
}
var matkaParaMensagem = (m) => m ? { k: m.k, max: m.max, barracas: [...m.barracas] } : null;

// src/parque/semente.js
var SEMENTES = Object.freeze({ primeira: 1, ultima: 9999 });
var novaSemente = (rnd = Math.random) => SEMENTES.primeira + Math.floor(rnd() * (SEMENTES.ultima - SEMENTES.primeira + 1));

// servidor/juiz.js
var JUIZ = Object.freeze({
  velocidade: 4.7 * 1.3,
  // m/s: a da corrida (controle.js), com folga
  folga: 0.75,
  // m a mais em cada andar conferido
  limite: 0.5,
  // m além da mureta (o boneco anda em cima dela)
  voltaEntre: 500,
  // ms entre uma correção do lugar e a próxima, para o mesmo celular
  lugaresEm: 1200,
  // ms depois do começo da congela: o servidor manda onde cada um ficou (ou antes, se todos mandaram)
  congelaAntes: 1500,
  // ms antes do fim do esconder: a congela que chega já vale
  pinta: 200,
  // operações de pó de cada escondido por rodada
  entreBaloes: 850,
  // ms (o celular espera 1 s: a internet junta um pouco as mensagens)
  pesLonge: 1.5,
  // m: até isso do lugar conferido, o balão sai dos pés que o celular do pegador mandou
  horaAtras: 500,
  // ms: a hora do arremesso fica entre isso antes da chegada da mensagem e a chegada
  parado: 0.15,
  // m: quem corre e ainda está a isso do esconderijo, na mesma pose, é achado pelas partes da congela
  fimDoPlacar: Object.freeze({ busca: TEMPOS.busca, corrida: TEMPOS.corrida })
});
var arred = (x) => Math.round(x * 1e3) / 1e3 + 0;
var estadoNovo = () => ({ fase: "espera", inicio: 0, ate: null, sessao: null, r: null, final: null });
var Juiz = class {
  constructor(sala, { escala = 1, rnd = Math.random, parque = null } = {}) {
    this.sala = sala;
    this.escala = Math.min(1, Math.max(0.01, Number(escala) || 1));
    this.rnd = rnd;
    this.montarParque = parque;
    this.k = null;
    this.e = estadoNovo();
    this.pos = /* @__PURE__ */ new Map();
    this.congelas = /* @__PURE__ */ new Map();
    this.caminhos = /* @__PURE__ */ new Map();
    this.voltaEm = /* @__PURE__ */ new Map();
    this.ultimoDono = null;
  }
  // ---------- o estado ----------
  carregar(e) {
    if (e && typeof e === "object" && typeof e.fase === "string") this.e = e;
  }
  async salvar() {
    await this.sala.guardar(this.e);
  }
  get fase() {
    return this.e.fase;
  }
  get rodada() {
    return this.e.r;
  }
  async prepararParque() {
    if (!this.k && this.montarParque) this.k = await this.montarParque();
    return this.k;
  }
  duracao(f) {
    const s = f === "revelacao" ? tempoDaRevelacao(this.escondidos().length) : TEMPOS[f];
    return s == null ? null : Math.round(s * 1e3 * this.escala);
  }
  // os segundos da busca (sem a escala dos testes): o achado na corrida conta depois dos 120 da busca
  segundosDaBusca(t) {
    const r = this.e.r, s = (dt) => dt / (1e3 * this.escala);
    if (r.corrida != null && t >= r.corrida) return Math.min(TEMPOS.busca + TEMPOS.corrida, TEMPOS.busca + s(t - r.corrida));
    return Math.min(TEMPOS.busca, Math.max(0, s(t - (r.busca ?? t))));
  }
  // o próximo prazo do relógio (o alarme da sala): o fim da fase ou a hora de mandar os lugares da congela
  proximo() {
    const e = this.e;
    let t = e.ate;
    if (e.fase === "congela" && e.r && !e.r.lugaresMandados && e.r.lugaresAte != null) t = t == null ? e.r.lugaresAte : Math.min(t, e.r.lugaresAte);
    return t;
  }
  // ---------- quem é quem ----------
  numeros() {
    return this.sala.jogadores().map((j) => j.n).sort((a, b) => a - b);
  }
  dono() {
    return this.numeros()[0] ?? null;
  }
  papel(n) {
    const r = this.e.r;
    if (!r || !r.participantes.includes(n)) return "fora";
    return n === r.pegador ? "pegador" : "escondido";
  }
  escondidos() {
    return this.e.r ? Object.keys(this.e.r.esc).map(Number) : [];
  }
  // a matka do pegador nesta rodada (uma rodada guardada antes do marco 15 ganha a dela cheia)
  matka() {
    const r = this.e.r;
    if (!r) return null;
    if (!r.matka) r.matka = novaMatka(this.escondidos().length);
    return r.matka;
  }
  // Os balões no ar ({ id, ponto, tb }) e as marcas brancas dos que não acharam ninguém ([x, y, z, ate]) ficam na
  // rodada guardada (e.r), como a matka: a sala que dorme sem mensagens (a hibernação do Cloudflare) acorda com eles.
  // (Uma rodada guardada antes disso ganha as listas vazias)
  voando() {
    return this.e.r ? this.e.r.voando ??= [] : [];
  }
  marcas() {
    return this.e.r ? this.e.r.marcas ??= [] : [];
  }
  // as marcas brancas que ainda estão no chão
  marcasVivas(t) {
    const m = this.marcas();
    while (m.length && m[0][3] <= t) m.shift();
    return m.map((x) => [...x]);
  }
  // se o celular de `para` pode receber onde n está (a venda do pegador)
  podeVer(para, n) {
    const e = this.e;
    if (!e.r || para !== e.r.pegador || n === para || this.papel(n) !== "escondido") return true;
    return REGRAS[e.fase]?.pegadorVe !== false;
  }
  // ---------- as mensagens da fase ----------
  msgFase() {
    const e = this.e, r = e.r, s = e.sessao;
    return {
      t: "fase",
      fase: e.fase,
      inicio: e.inicio,
      ate: e.ate,
      hora: this.sala.agora(),
      dono: this.dono(),
      rodada: r ? { numero: r.numero, pegador: r.pegador, semente: r.semente, participantes: r.participantes, volta: s?.volta ?? 1, voltas: s?.voltas ?? 1 } : null,
      matka: r ? matkaParaMensagem(this.matka()) : null,
      final: e.fase === "espera" ? e.final : null,
      revelacao: e.fase === "revelacao" && r ? r.revelacao ?? [] : null
    };
  }
  msgProntos() {
    const ligados = new Set(this.numeros()), esc = this.e.r?.esc ?? {};
    const quem = this.escondidos().filter((n) => ligados.has(n));
    return { t: "prontos", k: quem.filter((n) => esc[n].pronto).length, de: quem.length };
  }
  lugares() {
    const r = this.e.r;
    return this.escondidos().filter((n) => r.esc[n].lugar).map((n) => [n, ...r.esc[n].lugar]);
  }
  // o estado da rodada para quem chega ou volta (bemvindo)
  estadoPara(n) {
    const e = this.e, r = e.r;
    const msg = this.msgFase();
    delete msg.t;
    msg.voce = this.pos.get(n)?.d ?? this.sala.anda(n) ?? null;
    if (r) {
      const verLugares = r.lugaresMandados && (n !== r.pegador || REGRAS[e.fase].pegadorVe || e.fase === "congela");
      msg.lugares = verLugares ? this.lugares() : null;
      msg.achados = this.escondidos().filter((k) => r.esc[k].como).map((k) => [k, r.esc[k].como, r.esc[k].aos ?? 0]);
      msg.prontos = e.fase === "esconder" ? this.msgProntos() : null;
      msg.placar = e.fase === "placar" ? this.msgPlacar() : null;
      msg.marcas = this.marcasVivas(this.sala.agora());
    }
    return msg;
  }
  // ---------- quem entra e quem sai ----------
  entrou() {
    this.verDono();
  }
  async saiu() {
    const e = this.e;
    if (!this.numeros().length) {
      if (e.fase !== "espera" || e.sessao) {
        this.e = { ...estadoNovo(), final: e.final };
        await this.salvar();
      }
      return;
    }
    this.verDono();
    if (e.fase === "esconder" && e.r) {
      this.sala.mandarTodos(this.msgProntos());
      await this.verFim(this.sala.agora());
    }
  }
  verDono() {
    const d = this.dono();
    if (d !== this.ultimoDono) {
      this.ultimoDono = d;
      if (d != null) this.sala.mandarTodos({ t: "dono", n: d });
    }
  }
  // ---------- o relógio ----------
  // tudo o que já passou da hora, na ordem: os balões que estouraram, os lugares da congela e o fim da fase
  async tique(t = this.sala.agora()) {
    for (let k = 0; k < 64; k++) {
      const ev = this.proximoEvento();
      if (!ev || ev.t > t) break;
      await ev.fazer(ev.t);
    }
  }
  proximoEvento() {
    const e = this.e;
    let melhor = null;
    const ver = (t, fazer) => {
      if (t != null && (!melhor || t < melhor.t)) melhor = { t, fazer };
    };
    for (const b of this.voando()) ver(b.tb, (t) => this.resolverBalao(b, t));
    if (e.fase === "congela" && e.r && !e.r.lugaresMandados) ver(e.r.lugaresAte, (t) => this.mandarLugares(t));
    ver(e.ate, (t) => this.fimDaFase(t));
    return melhor;
  }
  async fimDaFase(t) {
    const f = this.e.fase;
    if (f === "banho") return this.irPara("sorteio", t);
    if (f === "congela" && !this.e.r.lugaresMandados) await this.mandarLugares(t);
    return this.irPara(DEPOIS[f], t);
  }
  // ---------- as fases ----------
  async irPara(fase, t = this.sala.agora()) {
    const e = this.e;
    e.fase = fase;
    e.inicio = t;
    const d = this.duracao(fase);
    e.ate = d == null ? null : t + d;
    if (fase === "sorteio" && !await this.comecarRodada(t)) return;
    const r = e.r;
    if (fase === "esconder") for (const n of r.participantes) this.largada(n, t);
    if (fase === "busca") this.largada(r.pegador, t);
    if (fase === "congela") r.lugaresAte = t + Math.min(JUIZ.lugaresEm, Math.round(0.4 * d));
    if (fase === "busca") r.busca = t;
    if (fase === "corrida") this.comecarCorrida(t);
    if (fase === "revelacao") {
      this.fecharRodada();
      r.voando = [];
      this.voltarAosEsconderijos(t);
    }
    if (fase === "espera") e.ate = null;
    await this.salvar();
    this.sala.mandarTodos(this.msgFase());
    if (fase === "esconder") this.sala.mandarTodos(this.msgProntos());
    if (fase === "placar") this.sala.mandarTodos(this.msgPlacar());
    this.sala.alarme();
    if (fase === "congela" && this.todosCongelaram()) await this.mandarLugares(t);
    if (fase === "corrida") {
      for (const n of this.corredores()) {
        const a = lerAndar(r.esc[n].lugar);
        if (this.k?.dentroDoCirculo(a.x, a.z)) this.marcarSalvo(n, t);
      }
      await this.salvar();
      await this.verFim(t);
    }
  }
  async comecar(n, m) {
    const e = this.e;
    if (e.fase !== "espera" || n !== this.dono() || this.numeros().length < MINIMO) return;
    const voltas = VOLTAS.includes(m.voltas) ? m.voltas : VOLTAS[0];
    e.sessao = { voltas, volta: 1, rodada: 0, foram: [], pontos: {}, nomes: {} };
    e.final = null;
    await this.prepararParque();
    await this.irPara("sorteio");
  }
  // o sorteio: o pegador (entre quem ainda não foi nesta volta), o gulal e o lugar do começo de cada um. Sem gente ou
  // sem ninguém para ser pegador na última volta, a sessão acaba
  async comecarRodada(t) {
    const e = this.e, s = e.sessao;
    const jogadores = this.sala.jogadores().sort((a, b) => a.n - b.n);
    if (!s || jogadores.length < MINIMO) {
      await this.fimDaSessao(t);
      return false;
    }
    const participantes = jogadores.map((j) => j.n);
    for (const j of jogadores) s.nomes[j.n] = j.apelido;
    let candidatos = participantes.filter((n) => !s.foram.includes(n));
    if (!candidatos.length) {
      if (s.volta >= s.voltas) {
        await this.fimDaSessao(t);
        return false;
      }
      s.volta++;
      s.foram = [];
      candidatos = participantes;
    }
    await this.prepararParque();
    const pegador = sortearPegador(candidatos, this.rnd);
    s.foram.push(pegador);
    s.rodada++;
    e.r = {
      numero: s.rodada,
      pegador,
      semente: novaSemente(this.rnd),
      participantes,
      esc: {},
      busca: null,
      corrida: null,
      lugaresAte: null,
      lugaresMandados: false,
      baloes: 0,
      placar: null,
      matka: novaMatka(participantes.length - 1),
      voando: [],
      marcas: [],
      ultimoBalao: null
    };
    for (const n of participantes) if (n !== pegador) e.r.esc[n] = { pronto: false, ops: 0, como: null, aos: null, lugar: null, partes: null };
    for (const n of participantes) {
      const [x, z, giro] = lugarDoComeco(n, pegador, participantes);
      const d = andarParado(x, 0, z, giro, t);
      this.pos.set(n, { d, x, y: 0, z, t, bom: d });
    }
    this.congelas.clear();
    this.caminhos.clear();
    return true;
  }
  async fimDaSessao(t) {
    const e = this.e, s = e.sessao;
    e.final = s && Object.keys(s.pontos).length ? { linhas: Object.entries(s.pontos).map(([n, p]) => [Number(n), s.nomes[n] ?? "", p]).sort((a, b) => b[2] - a[2] || a[0] - b[0]) } : null;
    e.sessao = null;
    e.r = null;
    await this.irPara("espera", t);
  }
  // ---------- o esconder: o Pronto! ----------
  async pronto(n, m) {
    const e = this.e;
    if (e.fase !== "esconder" || this.papel(n) !== "escondido") return;
    const sim = m.sim === true || m.sim === 1;
    if (e.r.esc[n].pronto === sim) return;
    e.r.esc[n].pronto = sim;
    this.sala.mandarTodos(this.msgProntos());
    await this.verFim(this.sala.agora());
  }
  // ---------- a congela ----------
  async congela(n, m) {
    const e = this.e, t = this.sala.agora();
    if (this.papel(n) !== "escondido" || e.r.lugaresMandados) return;
    const vale = e.fase === "congela" || e.fase === "esconder" && e.ate != null && t >= e.ate - JUIZ.congelaAntes;
    if (!vale) return;
    const d = limparAndar(m.d);
    if (!d) return;
    this.congelas.set(n, { d, p: numerosParaPartes(m.p) });
    if (e.fase === "congela" && this.todosCongelaram()) await this.mandarLugares(t);
  }
  todosCongelaram() {
    const ligados = new Set(this.numeros());
    return this.escondidos().every((n) => !ligados.has(n) || this.congelas.has(n));
  }
  // onde cada escondido ficou: o lugar que ele mandou, se é possível (no parque, na velocidade, com o corpo cabendo);
  // se não, o último lugar conferido em que o corpo cabe. As partes do corpo: as que ele mandou, se passam; se não, as
  // do boneco em pé no lugar
  async mandarLugares(t) {
    const r = this.e.r;
    if (!r || r.lugaresMandados) return;
    for (const n of this.escondidos()) {
      const x = r.esc[n], c = this.congelas.get(n), antes = this.ultimoLugar(n);
      let d = null;
      if (c) {
        const a2 = lerAndar(c.d);
        const ok = this.noParque(a2) && (!antes || this.velocidadeBoa(antes, a2, t)) && (!this.k || this.k.cabe(a2.x, a2.z, a2.y, a2.giro, a2.abaixado));
        if (ok) d = c.d;
      }
      if (!d) d = antes?.bom ?? antes?.d ?? null;
      if (!d) {
        const [px, pz, giro] = lugarDoComeco(n, r.pegador, r.participantes);
        d = andarParado(px, 0, pz, giro, t);
      }
      const a = lerAndar(d), lugar = { x: a.x, y: a.y, z: a.z };
      const partes = d === c?.d && conferirPartes(c.p, lugar) || partesDoAndar(a);
      x.lugar = d;
      x.partes = partesParaNumeros(partes);
      this.pos.set(n, { d, x: a.x, y: a.y, z: a.z, t, bom: d });
    }
    r.lugaresMandados = true;
    await this.salvar();
    this.sala.mandarTodos({ t: "lugares", l: this.lugares() });
    this.sala.alarme();
  }
  // ---------- a corrida ----------
  comecarCorrida(t) {
    const r = this.e.r;
    r.corrida = t;
    this.caminhos.clear();
    for (const n of this.escondidos()) {
      const x = r.esc[n];
      if (x.como || !x.lugar) continue;
      const a = lerAndar(x.lugar);
      this.caminho(n).juntar(t, a.x, a.y, a.z, a.giro, a.abaixado);
      this.pos.set(n, { d: x.lugar, x: a.x, y: a.y, z: a.z, t, bom: x.lugar });
    }
  }
  caminho(n) {
    let c = this.caminhos.get(n);
    if (!c) this.caminhos.set(n, c = this.k.criarCaminho());
    return c;
  }
  marcarSalvo(n, t) {
    const x = this.e.r.esc[n];
    x.como = "salvo";
    x.aos = this.segundosDaBusca(t);
    this.sala.mandarTodos({ t: "salvo", n });
  }
  corredores() {
    return this.escondidos().filter((n) => !this.e.r.esc[n].como);
  }
  // ---------- os fins antes da hora ----------
  async verFim(t) {
    const e = this.e, r = e.r;
    if (!r) return;
    if (e.fase === "esconder") {
      const ligados = new Set(this.numeros());
      const quem = this.escondidos().filter((n) => ligados.has(n));
      if (quem.every((n) => r.esc[n].pronto)) await this.irPara("congela", t);
    } else if ((e.fase === "busca" || e.fase === "corrida") && !this.corredores().length) {
      await this.irPara("revelacao", t);
    }
  }
  // ---------- o placar ----------
  fecharRodada() {
    const r = this.e.r, s = this.e.sessao;
    for (const n of this.escondidos()) {
      const x = r.esc[n];
      if (!x.como) {
        x.como = "nao_chegou";
        x.aos = TEMPOS.busca + TEMPOS.corrida;
      }
    }
    const lista = this.escondidos().map((n) => ({ n, como: r.esc[n].como, aos: r.esc[n].aos ?? 0 }));
    const p = pontosDaRodada(lista, JUIZ.fimDoPlacar);
    const linhas = [[r.pegador, p.pegador, "pegador"]];
    for (const x of lista) linhas.push([x.n, p.porNumero[x.n], x.como]);
    for (const l of linhas) s.pontos[l[0]] = (s.pontos[l[0]] ?? 0) + l[1];
    r.placar = {
      pegador: r.pegador,
      achados: p.achados,
      de: lista.length,
      todos: p.todos,
      linhas: linhas.map(([n, pontos, como]) => [n, s.nomes[n] ?? "", pontos, s.pontos[n], como]).sort((a, b) => b[2] - a[2] || a[0] - b[0])
    };
    r.revelacao = ordemDaRevelacao(lista).map((x) => [x.n, x.como, Math.round(x.aos * 10) / 10]);
  }
  // a revelação: cada escondido volta ao esconderijo (o lugar da congela); no placar, ele anda dali
  voltarAosEsconderijos(t) {
    const r = this.e.r;
    for (const n of this.escondidos()) {
      const d = r.esc[n].lugar;
      if (!d) continue;
      const a = lerAndar(d);
      this.pos.set(n, { d, x: a.x, y: a.y, z: a.z, t, bom: d });
    }
  }
  msgPlacar() {
    const e = this.e, s = e.sessao, r = e.r;
    const ligados = this.numeros();
    const fim = !!s && s.volta >= s.voltas && ligados.every((n) => s.foram.includes(n));
    return { t: "placar", rodada: r.numero, volta: s?.volta ?? 1, voltas: s?.voltas ?? 1, fim, ...r.placar };
  }
  // ---------- o andar ----------
  ultimoLugar(n) {
    const p = this.pos.get(n);
    if (p) return p;
    const r = this.e.r;
    let d = this.sala.anda(n);
    if (!d && r?.participantes.includes(n)) {
      const [x, z, giro] = lugarDoComeco(n, r.pegador, r.participantes);
      d = andarParado(x, 0, z, giro, 0);
    }
    if (!d) return null;
    const a = lerAndar(d);
    return { d, x: a.x, y: a.y, z: a.z, t: -Infinity, bom: null };
  }
  largada(n, t) {
    const p = this.pos.get(n);
    if (p) p.t = t;
  }
  noParque(a) {
    const L = (this.k?.limite ?? 35) + JUIZ.limite;
    return Math.abs(a.x) <= L && Math.abs(a.z) <= L && a.y >= -2 && a.y <= 8;
  }
  velocidadeBoa(antes, a, t) {
    return Math.hypot(a.x - antes.x, a.z - antes.z) <= Math.max(0, t - antes.t) / 1e3 * JUIZ.velocidade + JUIZ.folga;
  }
  // o lugar recusado: o celular volta para o último lugar bom (no máximo uma correção a cada 0,5 s)
  corrigir(n, t) {
    const p = this.pos.get(n);
    if (!p || t - (this.voltaEm.get(n) ?? -Infinity) < JUIZ.voltaEntre) return;
    this.voltaEm.set(n, t);
    this.sala.mandar(n, { t: "volta", d: p.d });
  }
  // devolve true se o andar valeu (a sala guarda o último no anexo da ligação)
  async anda(n, d) {
    const e = this.e, t = this.sala.agora(), a = lerAndar(d), r = e.r;
    if (!this.noParque(a)) {
      this.corrigir(n, t);
      return false;
    }
    if (!r || e.fase === "espera" || e.fase === "placar") {
      this.pos.set(n, { d, x: a.x, y: a.y, z: a.z, t, bom: null });
      this.sala.mandarTodos({ t: "anda", n, d }, (m) => m !== n);
      return true;
    }
    const papel = this.papel(n), regra = REGRAS[e.fase];
    if (papel === "fora") return false;
    const x = papel === "escondido" ? r.esc[n] : null;
    const pode = papel === "pegador" ? regra.pegadorAnda : regra.escondidoAnda && (!x.como || x.como === "salvo");
    if (!pode) return false;
    const antes = this.ultimoLugar(n);
    if (antes && !this.velocidadeBoa(antes, a, t)) {
      this.corrigir(n, t);
      return false;
    }
    const lugar = { d, x: a.x, y: a.y, z: a.z, t, bom: antes?.bom ?? null };
    if (e.fase === "esconder" && x && this.k?.cabe(a.x, a.z, a.y, a.giro, a.abaixado)) lugar.bom = d;
    this.pos.set(n, lugar);
    const corre = e.fase === "corrida" && x && !x.como;
    if (corre) this.caminho(n).juntar(t, a.x, a.y, a.z, a.giro, a.abaixado);
    if (papel === "pegador" && (e.fase === "busca" || e.fase === "corrida")) await this.verRecarga(a, t);
    const pegador = r.pegador;
    this.sala.mandarTodos({ t: "anda", n, d }, e.fase === "esconder" && x ? (m) => m !== n && m !== pegador : (m) => m !== n);
    if (corre && this.k.dentroDoCirculo(a.x, a.z)) {
      this.marcarSalvo(n, t);
      await this.salvar();
      await this.verFim(t);
    }
    return true;
  }
  async verRecarga(a, t) {
    const m = this.matka(), i = recarregar(m, a.x, a.z, t, this.escala);
    if (i < 0) return;
    this.sala.mandarTodos({ t: "matka", ...matkaParaMensagem(m), encheu: i });
    await this.salvar();
  }
  // ---------- a pintura ----------
  async po(n, d) {
    const e = this.e, r = e.r;
    if (!r || e.fase === "espera") return this.sala.mandarTodos({ t: "po", n, d }, (m) => m !== n);
    if (e.fase !== "esconder" || this.papel(n) !== "escondido") return;
    const x = r.esc[n];
    if (x.ops >= JUIZ.pinta) return;
    x.ops++;
    const tirou = x.pronto;
    if (tirou) {
      x.pronto = false;
      this.sala.mandarTodos(this.msgProntos());
    }
    this.sala.mandarTodos({ t: "po", n, d }, (m) => m !== n);
    if (tirou) await this.salvar();
  }
  // a pintura muda nesta fase? (a lista de quem chega vale sempre: é a mesma pintura)
  podePintar(n) {
    const e = this.e;
    return !e.r || e.fase === "espera" || e.fase === "esconder" && this.papel(n) === "escondido";
  }
  // ---------- o pegador ----------
  olhar(n, m) {
    const e = this.e;
    if (!e.r || n !== e.r.pegador || e.fase !== "busca" && e.fase !== "corrida") return;
    const d = limparOlhar(m.d);
    if (d) this.sala.mandarTodos({ t: "olhar", d }, (k) => k !== n);
  }
  async balao(n, m) {
    const e = this.e, r = e.r, t = this.sala.agora();
    if (!r || n !== r.pegador || e.fase !== "busca" && e.fase !== "corrida" || !this.k) return;
    if (r.ultimoBalao != null && t - r.ultimoBalao < JUIZ.entreBaloes) return;
    const alvo = limparPonto(m.alvo), lugar = this.ultimoLugar(n);
    if (!alvo || !lugar) return;
    const matka = this.matka();
    if (!gastarBalao(matka)) return;
    let pes = limparPonto(m.pes);
    if (!pes || Math.hypot(pes[0] - lugar.x, pes[2] - lugar.z) > JUIZ.pesLonge || Math.abs(pes[1] - lugar.y) > 1) pes = [arred(lugar.x), arred(lugar.y), arred(lugar.z)];
    const h = typeof m.h === "number" && Number.isFinite(m.h) ? Math.round(Math.min(t, Math.max(t - JUIZ.horaAtras, m.h))) : t;
    const voo = vooDoBalao(pes, alvo, this.k.mundo), est = estouroDoBalao(this.k.mundo, voo);
    r.ultimoBalao = t;
    const b = { id: ++r.baloes, ponto: est.ponto.map(arred), tb: Math.round(h + est.t * 1e3) };
    this.voando().push(b);
    const k = Number.isInteger(m.k) && m.k >= 0 && m.k < 1e9 ? m.k : 0;
    this.sala.mandarTodos({ t: "balao", id: b.id, k, pes, alvo: voo.alvo.map(arred), ponto: b.ponto, h, tb: b.tb, resta: matka.k });
    this.sala.lembrar(b.tb);
    await this.salvar();
  }
  // o balão estourou: quem a nuvem achou (na busca, pelas partes da congela; na corrida, pelo lugar de quem corre no
  // instante do estouro, voltando até 0,2 s no tempo)
  async resolverBalao(b, t) {
    const v = this.voando(), i = v.indexOf(b);
    if (i >= 0) v.splice(i, 1);
    const e = this.e, r = e.r;
    if (!r || e.fase !== "busca" && e.fase !== "corrida") return;
    let achou = null;
    if (e.fase === "busca") {
      const candidatos = this.corredores().filter((n) => r.esc[n].partes).map((n) => ({ n, partes: numerosParaPartes(r.esc[n].partes) }));
      achou = quemAcha(b.ponto, candidatos);
    } else {
      for (const atras of this.k.VOLTAR_NO_TEMPO) {
        const candidatos = this.corredores().map((n) => ({ n, partes: this.partesDeQuemCorre(n, b.tb - atras * 1e3) }));
        const a = quemAcha(b.ponto, candidatos);
        if (a && (!achou || a.distancia < achou.distancia)) achou = a;
      }
    }
    let marca = null;
    if (achou) {
      const x = r.esc[achou.n];
      x.como = e.fase;
      x.aos = this.segundosDaBusca(b.tb);
    } else {
      marca = [...b.ponto, Math.round(b.tb + POTE.marca * 1e3 * this.escala)];
      const marcas = this.marcas();
      marcas.push(marca);
      while (marcas.length > POTE.marcas) marcas.shift();
    }
    this.sala.mandarTodos({ t: "estouro", id: b.id, achou: achou?.n ?? 0, como: achou ? e.fase : null, marca });
    await this.salvar();
    if (achou) await this.verFim(t);
  }
  partesDeQuemCorre(n, t) {
    const x = this.e.r.esc[n], L = lerAndar(x.lugar);
    const p = this.caminhos.get(n)?.em(t) ?? L;
    const agora = this.pos.get(n);
    const mesmaPose = !agora || lerAndar(agora.d).pose === L.pose;
    if (mesmaPose && Math.hypot(p.x - L.x, p.z - L.z) < JUIZ.parado && Math.abs(p.y - L.y) < 0.1 && x.partes) return numerosParaPartes(x.partes);
    return partesDoAndar(p);
  }
};

// servidor/sala.js
var ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var CODIGO_RE = /^[A-HJ-NP-Z2-9]{4}$/;
var MAX_JOGADORES = 8;
var MAX_BYTES = 256 * 1024;
var SALA_EXPIRA_MS = 10 * 60 * 1e3;
var ANDAR_NO_ANEXO_MS = 1e3;
var FICHAS = { maximo: 60, porSegundo: 30 };
var BASE = "/online/esconde-cor";
var json = (obj, status = 200, extra = {}) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });
function origemPermitida(req, url) {
  const o = req.headers.get("Origin");
  if (!o) return false;
  try {
    const h = new URL(o).hostname;
    return h === url.hostname || h === "localhost" || h === "127.0.0.1";
  } catch {
    return false;
  }
}
var cors = (req, url) => origemPermitida(req, url) ? { "access-control-allow-origin": req.headers.get("Origin"), "access-control-allow-credentials": "true", vary: "Origin" } : {};
async function sha256Hex(texto) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}
async function contaAtual(req, env) {
  if (!env.DB) return null;
  const m = /(?:^|; )qg_sessao=([0-9a-f]{64})/.exec(req.headers.get("cookie") || "");
  if (!m) return null;
  const agora = Math.floor(Date.now() / 1e3);
  let linha;
  try {
    linha = await env.DB.prepare(
      "SELECT c.id, c.apelido, s.expira_em FROM sessoes s JOIN contas c ON c.id = s.conta_id WHERE s.token_hash = ?"
    ).bind(await sha256Hex(m[1])).first();
  } catch {
    return null;
  }
  if (!linha || linha.expira_em < agora) return null;
  return { id: linha.id, apelido: linha.apelido };
}
function codigoNovo() {
  const b = crypto.getRandomValues(new Uint8Array(4));
  return Array.from(b, (x) => ALFABETO[x % ALFABETO.length]).join("");
}
async function fetchEscondeCor(req, env) {
  const url = new URL(req.url);
  if (!url.pathname.startsWith(BASE + "/")) return new Response("Not found", { status: 404 });
  const rota = url.pathname.slice(BASE.length);
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { ...cors(req, url), "access-control-allow-methods": "GET, POST", "access-control-allow-headers": "content-type" } });
  }
  if (rota === "/saude") return json({ ok: true, banco: !!env.DB && !!env.SALAS_EC }, 200, cors(req, url));
  if (rota === "/nova") {
    if (req.method !== "POST") return json({ erro: "m\xE9todo" }, 405);
    if (!origemPermitida(req, url)) return json({ erro: "pedido recusado" }, 403);
    if (!await contaAtual(req, env)) return json({ erro: "entre na sua conta" }, 401, cors(req, url));
    return json({ codigo: codigoNovo() }, 200, cors(req, url));
  }
  const m = /^\/sala\/([A-Za-z0-9]{4})$/.exec(rota);
  if (m) {
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected WebSocket", { status: 426 });
    if (!origemPermitida(req, url)) return new Response("Forbidden", { status: 403 });
    if (!env.SALAS_EC) return new Response("Unavailable", { status: 503 });
    const codigo = m[1].toUpperCase();
    if (!CODIGO_RE.test(codigo)) return new Response("Bad code", { status: 400 });
    const conta = await contaAtual(req, env);
    if (!conta) return new Response("Unauthorized", { status: 401 });
    const interno = new Request(req);
    interno.headers.set("x-qg-conta", String(conta.id));
    interno.headers.set("x-qg-apelido", conta.apelido);
    interno.headers.set("x-qg-codigo", codigo);
    return env.SALAS_EC.get(env.SALAS_EC.idFromName(codigo)).fetch(interno);
  }
  return new Response("Not found", { status: 404 });
}
var inteiroEntre = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
var SalaEscondeCor = class {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env || {};
    this.fichas = /* @__PURE__ */ new WeakMap();
    this.andar = /* @__PURE__ */ new WeakMap();
    this.agora = typeof this.env.relogio === "function" ? () => this.env.relogio() : () => Date.now();
    this.juiz = new Juiz({
      agora: () => this.agora(),
      jogadores: () => this.jogadores().map(({ a }) => ({ n: a.n, apelido: a.apelido })),
      mandar: (n, msg) => {
        for (const { w, a } of this.jogadores()) if (a.n === n) this.enviar(w, msg);
      },
      mandarTodos: (msg, para = null) => {
        const dados = JSON.stringify(msg);
        for (const { w, a } of this.jogadores()) if (!para || para(a.n)) this.enviar(w, dados);
      },
      guardar: (estado) => this.ctx.storage.put("juiz", estado),
      alarme: () => {
        this.marcarAlarme().catch(() => {
        });
      },
      lembrar: (t) => this.lembrar(t),
      anda: (n) => {
        const j = this.jogadores().find(({ a }) => a.n === n);
        return j ? this.andar.get(j.w) || j.a.anda || null : null;
      }
    }, {
      escala: Number(this.env.EC_ESCALA) || 1,
      rnd: typeof this.env.sorte === "function" ? this.env.sorte : Math.random,
      parque: async () => (await Promise.resolve().then(() => (init_parque2(), parque_exports))).montarParque()
    });
    this.iniciado = null;
    this.alarmeMarcado = void 0;
  }
  // o estado do juiz, uma vez a cada vez que a sala acorda (e o parque, se uma rodada está no meio)
  iniciar() {
    this.iniciado ??= (async () => {
      this.juiz.carregar(await this.ctx.storage.get("juiz"));
      if (this.juiz.rodada) await this.juiz.prepararParque();
    })();
    return this.iniciado;
  }
  // o alarme da sala: o próximo prazo do juiz; sem ninguém, a sala some em 10 min. Cada troca é uma escrita no
  // guardado: o mesmo prazo não é escrito de novo (o alarme que toca sai: alarm() esquece o que estava marcado)
  async marcarAlarme() {
    const t = this.conexoes().length ? this.juiz.proximo() : this.agora() + SALA_EXPIRA_MS;
    if (t === this.alarmeMarcado) return;
    this.alarmeMarcado = t;
    return t == null ? this.ctx.storage.deleteAlarm() : this.ctx.storage.setAlarm(t);
  }
  // o balão que estoura antes do próximo alarme: um setTimeout (nos testes, o relógio de mentira chama o tique)
  lembrar(t) {
    if (this.env.relogio) return;
    setTimeout(() => {
      this.tique().catch(() => {
      });
    }, Math.max(0, t - this.agora()) + 5);
  }
  async tique() {
    await this.iniciar();
    await this.juiz.tique();
    await this.marcarAlarme();
  }
  conexoes(menos) {
    return this.ctx.getWebSockets().filter((w) => w !== menos).map((w) => ({ w, a: w.deserializeAttachment() || {} })).filter(({ a }) => !a.recusado);
  }
  jogadores(menos) {
    return this.conexoes(menos).filter(({ a }) => a.entrou);
  }
  enviar(w, msg) {
    try {
      w.send(typeof msg === "string" ? msg : JSON.stringify(msg));
    } catch {
    }
  }
  enviarTodos(msg, menos) {
    const dados = typeof msg === "string" ? msg : JSON.stringify(msg);
    for (const { w } of this.jogadores(menos)) this.enviar(w, dados);
  }
  async fetch(req) {
    const conta = req.headers.get("x-qg-conta");
    const apelido = req.headers.get("x-qg-apelido");
    const codigo = req.headers.get("x-qg-codigo");
    if (!conta || !apelido || !codigo) return new Response("Forbidden", { status: 403 });
    const params = new URL(req.url).searchParams;
    const { 0: cliente, 1: servidor } = new WebSocketPair();
    this.ctx.acceptWebSocket(servidor);
    await this.aceitar(servidor, { conta, apelido, codigo, modo: params.get("modo"), versao: Number(params.get("v")) });
    return new Response(null, { status: 101, webSocket: cliente });
  }
  // a ligação nova (já aceita): entra na sala ou é recusada com o motivo (separado do fetch para os testes no Node)
  async aceitar(servidor, { conta, apelido, codigo, modo, versao }) {
    const recusar = (msg) => {
      try {
        servidor.serializeAttachment({ recusado: true });
        servidor.send(JSON.stringify({ t: "erro", msg }));
        this.ctx.waitUntil(new Promise((fim) => setTimeout(fim, 150)).then(() => {
          try {
            servidor.close(4e3, "recusado");
          } catch {
          }
        }));
      } catch {
      }
      return msg;
    };
    if (versao !== PROTOCOLO) return recusar("O jogo mudou. Atualize a p\xE1gina.");
    const outros = this.conexoes(servidor);
    let sala = await this.ctx.storage.get("sala");
    if (modo === "criar") {
      if (sala || outros.length) return recusar("Esse c\xF3digo j\xE1 est\xE1 em uso. Tente criar de novo.");
      sala = { codigo };
      await this.ctx.storage.put("sala", sala);
    } else if (!sala) return recusar("N\xE3o achei essa sala. Confira o c\xF3digo.");
    for (const { w, a } of outros) {
      if (a.conta !== conta) continue;
      w.serializeAttachment({ ...a, recusado: true, trocado: true });
      try {
        w.close(4001, "outra-aba");
      } catch {
      }
    }
    if (outros.filter(({ a }) => a.conta !== conta).length >= MAX_JOGADORES) return recusar("Essa sala est\xE1 cheia.");
    const numeros = await this.ctx.storage.get("numeros") || {};
    if (!numeros[conta]) {
      numeros[conta] = Object.keys(numeros).length + 1;
      await this.ctx.storage.put("numeros", numeros);
    }
    servidor.serializeAttachment({ n: numeros[conta], conta, apelido, entrou: false });
    await this.iniciar();
    await this.marcarAlarme();
    return null;
  }
  async webSocketMessage(ws, bruto) {
    if (typeof bruto !== "string" || bruto.length > MAX_BYTES) return;
    const agora = this.agora();
    const f = this.fichas.get(ws) || { fichas: FICHAS.maximo, t: agora };
    f.fichas = Math.min(FICHAS.maximo, f.fichas + (agora - f.t) / 1e3 * FICHAS.porSegundo);
    f.t = agora;
    this.fichas.set(ws, f);
    if (f.fichas < 1) return;
    f.fichas -= 1;
    let m;
    try {
      m = JSON.parse(bruto);
    } catch {
      return;
    }
    if (!m || typeof m !== "object" || typeof m.t !== "string") return;
    const a = ws.deserializeAttachment();
    if (!a || a.recusado) return;
    await this.iniciar();
    if (this.juiz.proximoEvento()?.t <= this.agora()) await this.tique();
    if (m.t === "hora") {
      if (typeof m.c === "number" && Number.isFinite(m.c)) this.enviar(ws, { t: "hora", c: m.c, s: agora });
      return;
    }
    if (m.t === "entrar") return this.entrar(ws, a);
    if (!a.entrou) return;
    if (m.t === "anda") {
      const d = limparAndar(m.d);
      if (!d || !await this.juiz.anda(a.n, d)) return;
      this.andar.set(ws, d);
      if (agora - (a.tAnda || 0) >= ANDAR_NO_ANEXO_MS) ws.serializeAttachment({ ...a, anda: d, tAnda: agora });
      return;
    }
    if (m.t === "po") {
      const d = limparPasso(m.d);
      if (d) await this.juiz.po(a.n, d);
      return;
    }
    if (m.t === "comecar") return this.juiz.comecar(a.n, m);
    if (m.t === "pronto") return this.juiz.pronto(a.n, m);
    if (m.t === "congela") return this.juiz.congela(a.n, m);
    if (m.t === "olhar") return this.juiz.olhar(a.n, m);
    if (m.t === "balao") return this.juiz.balao(a.n, m);
    if (m.t === "lista") {
      if (!inteiroEntre(m.i, 0, 1e3) || !(m.fim === 0 || m.fim === 1) || !Array.isArray(m.d) || m.d.length > LIMITES.lista) return;
      if (!(m.para === 0 || inteiroEntre(m.para, 1, 1e3))) return;
      const d = [];
      for (const linha of m.d) {
        const l = limparPasso(linha);
        if (!l) return;
        d.push(l);
      }
      const msg = { t: "lista", n: a.n, i: m.i, fim: m.fim, d };
      if (m.para === 0) this.enviarTodos(msg, ws);
      else for (const { w, a: x } of this.jogadores(ws)) if (x.n === m.para) this.enviar(w, msg);
      return;
    }
    if (m.t === "resumo") {
      const r = limparResumo(m.k, m.r);
      if (r) this.enviarTodos({ t: "resumo", n: a.n, k: r.k, r: r.r }, ws);
    }
  }
  async entrar(ws, a) {
    if (a.entrou) return;
    ws.serializeAttachment({ ...a, entrou: true });
    await this.iniciar();
    const sala = await this.ctx.storage.get("sala");
    const jogadores = this.jogadores(ws).map(({ w, a: x }) => ({
      n: x.n,
      apelido: x.apelido,
      anda: this.juiz.podeVer(a.n, x.n) ? this.andar.get(w) || x.anda || null : null
    }));
    this.enviar(ws, { t: "bemvindo", n: a.n, sala: sala?.codigo ?? null, hora: this.agora(), jogadores, jogo: this.juiz.estadoPara(a.n) });
    this.enviarTodos({ t: "chegou", n: a.n, apelido: a.apelido }, ws);
    this.juiz.entrou();
    await this.marcarAlarme();
  }
  async sair(ws) {
    const a = ws.deserializeAttachment();
    if (!a || a.saiu) return;
    if (!a.n) {
      ws.serializeAttachment({ recusado: true, saiu: true });
      return;
    }
    ws.serializeAttachment({ ...a, saiu: true, entrou: false, recusado: true });
    if (a.entrou && !a.trocado) this.enviarTodos({ t: "saiu", n: a.n }, ws);
    await this.iniciar();
    if (!a.trocado) await this.juiz.saiu(a.n);
    await this.marcarAlarme();
  }
  async webSocketClose(ws) {
    await this.sair(ws);
    try {
      ws.close(1e3, "tchau");
    } catch {
    }
  }
  async webSocketError(ws) {
    await this.sair(ws);
  }
  async alarm() {
    this.alarmeMarcado = void 0;
    await this.iniciar();
    if (this.conexoes().length === 0) {
      await this.ctx.storage.deleteAll();
      this.juiz.carregar({ fase: "espera", inicio: 0, ate: null, sessao: null, r: null, final: null });
      return;
    }
    await this.tique();
  }
};
export {
  MAX_BYTES,
  MAX_JOGADORES,
  SalaEscondeCor,
  fetchEscondeCor
};
