import { expect, test } from "vitest";
import { CVD_MATRICES, contraste, palette, simuler } from "./vision";

test("les neuf simulations conservent le contraste noir et blanc", () => {
  for (const matrice of Object.values(CVD_MATRICES).flat()) {
    expect(contraste(simuler("#000000", matrice), simuler("#ffffff", matrice))).toBeCloseTo(21, 2);
    for (const [, fond, texte] of palette) {
      expect(contraste(simuler(fond, matrice), simuler(texte, matrice))).toBeGreaterThanOrEqual(1);
    }
  }
});
