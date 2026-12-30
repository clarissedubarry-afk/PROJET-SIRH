import { describe, expect, it } from "vitest";
import { estLienInvitation } from "./invitation";

describe("Reconnaître un lien d'invitation", () => {
  it("accepte un lien d'invitation complet", () => {
    expect(estLienInvitation("#access_token=abc&refresh_token=def&type=invite")).toBe(true);
  });
  it("refuse un lien de mot de passe oublié", () => {
    expect(estLienInvitation("#access_token=abc&type=recovery")).toBe(false);
  });
  it("refuse une adresse sans jeton ou sans rien", () => {
    expect(estLienInvitation("#type=invite")).toBe(false);
    expect(estLienInvitation("")).toBe(false);
  });
});
