import { expect, it, vi } from "vitest";
import { verifierConnexion } from "@/routes/_authenticated/route";
const getUser = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getUser } } }));
vi.mock("@/components/hr/app-shell", () => ({ AppShell: () => null }));
it.each(["/import", "/collaborateurs", "/comptes", "/parametres", "/vue-ensemble"])(
  "protège %s sans session",
  async (href) => {
    getUser.mockResolvedValueOnce({ data: { user: null } });
    await expect(verifierConnexion(href)).rejects.toMatchObject({
      options: { to: "/auth", search: { redirect: href } },
    });
  },
);
it("transmet le compte vérifié sans lui ajouter de rôle", async () => {
  const user = { id: "test" };
  getUser.mockResolvedValueOnce({ data: { user } });
  await expect(verifierConnexion("/vue-ensemble")).resolves.toEqual({ utilisateur: user });
});
