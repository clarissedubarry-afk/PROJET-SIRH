export const CVD_MATRICES = {
  "0.3": [
    [0.630323, 0.465641, -0.095964, 0.069181, 0.890046, 0.040773, -0.006308, -0.007724, 1.014032],
    [0.675425, 0.43385, -0.109275, 0.125303, 0.847755, 0.026942, -0.00795, 0.018572, 0.989378],
    [0.905871, 0.127791, -0.033662, 0.026856, 0.941251, 0.031893, 0.01341, 0.148296, 0.838294],
  ],
  "0.6": [
    [0.38545, 0.769005, -0.154455, 0.100526, 0.829802, 0.069673, -0.007442, -0.02219, 1.029632],
    [0.498864, 0.674741, -0.173604, 0.205199, 0.754872, 0.039929, -0.011131, 0.030969, 0.980162],
    [1.104996, -0.046633, -0.058363, -0.032137, 0.971635, 0.060503, 0.001336, 0.317922, 0.680742],
  ],
  "1.0": [
    [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
    [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
    [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
  ],
};
const CVD_REFERENCE_PAIRS = [
  ["Socle · texte", "#203C32", "#FFFFFF"],
  ["Recrutement · menu", "#E5D9ED", "#47384E"],
  ["GTA · menu", "#C96740", "#1C1917"],
  ["Paie · bleu nuit", "#20334D", "#FFFFFF"],
  ["Matching · très forte", "#E8F1FA", "#174D7A"],
  ["Matching · forte", "#F0EAF5", "#513A60"],
  ["Matching · à examiner", "#FFF0CB", "#7B4900"],
  ["Texte courant clair", "#F7F8F5", "#203A32"],
  ["Texte secondaire clair", "#F7F8F5", "#52635C"],
  ["Texte courant sombre", "#202E27", "#F1F5F2"],
  ["Texte secondaire sombre", "#202E27", "#BDC9C1"],
  ["Recrutement sombre", "#51445B", "#F1EAF5"],
  ["GTA sombre", "#7A3E26", "#FBEDE6"],
];
const CVD_PAIRS = CVD_REFERENCE_PAIRS.map(([n, b, f]) =>
  n === "GTA · menu"
    ? [n, "#D9876A", "#1C1917"]
    : n === "Matching · très forte"
      ? [n, "#153E63", "#FFFFFF"]
      : n === "Matching · forte"
        ? [n, "#D2E3F1", "#183B56"]
        : [n, b, f],
);
const CVD_EXTRA_PAIRS = [
  ["Matching · faible", "#ECEFF0", "#414B50"],
  ["Matching très forte sombre", "#B7D7F2", "#112B40"],
  ["Matching forte sombre", "#294C67", "#F4F8FC"],
  ["Matching à examiner sombre", "#44371F", "#FFDA93"],
  ["Matching faible sombre", "#30383B", "#E0E6E9"],
  ["GTA · sélection", "#E9AE94", "#1C1917"],
];
export const palette = [...CVD_PAIRS, ...CVD_EXTRA_PAIRS] as [string, string, string][];
export function simuler(hex: string, m: number[]) {
  const rgb = (hex.match(/[0-9a-f]{2}/gi) ?? [])
    .map((x) => parseInt(x, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return [0, 1, 2].map((i) =>
    Math.min(
      1,
      Math.max(0, m[i * 3]! * rgb[0]! + m[i * 3 + 1]! * rgb[1]! + m[i * 3 + 2]! * rgb[2]!),
    ),
  );
}
export function couleur(rgb: number[]) {
  return (
    "rgb(" +
    rgb
      .map((v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)))
      .join(",") +
    ")"
  );
}
export function contraste(a: number[], b: number[]) {
  const luminance = ([r = 0, v = 0, b = 0]: number[]) =>
    r * 0.2126 + v * 0.7152 + b * 0.0722 + 0.05;
  const x = luminance(a),
    y = luminance(b);
  return Math.max(x, y) / Math.min(x, y);
}
