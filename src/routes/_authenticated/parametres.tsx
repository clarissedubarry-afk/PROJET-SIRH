import { liensVisibles } from "@/components/hr/app-shell";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { accesAutorise } from "@/lib/acces/ecrans-simulation";
import { useState } from "react";
import { usePreferencesAffichage } from "@/components/hr/preferences-affichage";
import { useDroits } from "@/lib/acces/session";
import { peutGererLesComptes } from "@/lib/acces/droits";
import { droitsExplores } from "@/lib/acces/exploration";
import { PROFILS_ACCES, LIBELLES_PROFILS } from "@/lib/collaborateurs/types";
import { CVD_MATRICES, palette, simuler, couleur, contraste } from "@/lib/vision";
import { APP_NAME } from "@/lib/config";
export const Route = createFileRoute("/_authenticated/parametres")({
  component: Parametres,
  head: () => ({ meta: [{ title: "Paramètres | " + APP_NAME }] }),
});
function Parametres() {
  const { droits, charge, erreur } = useDroits();
  const { exploration, explorer, accesEcrans } = usePreferencesAffichage();
  const navigate = useNavigate();
  // La configuration simulée ne s'applique qu'en simulation : hors simulation, tous les onglets restent ouverts.
  const onglets = ["Accès & rôles", "Charte accessible", "Tests daltonisme"].filter(
    (t) => !exploration || accesAutorise(accesEcrans, "parametres", t, exploration.profil),
  );
  const [page, choisir] = useState("Accès & rôles");
  if (!charge) return <p role="status">{erreur ? "Droits indisponibles" : "Chargement…"}</p>;
  if (!peutGererLesComptes(droits) || !peutGererLesComptes(exploration ?? droits))
    return <p>Accès réservé aux administrateurs RH.</p>;
  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl font-semibold">Paramètres</h1>
      <div className="flex flex-wrap gap-2">
        {onglets.map((t) => (
          <button
            key={t}
            aria-pressed={page === t}
            className="rounded-lg border px-4 py-2 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            onClick={() => choisir(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <section className="space-y-4 rounded-xl border bg-card p-5">
        <h2 className="text-xl font-semibold">{onglets.includes(page) ? page : "Accès & rôles"}</h2>
        {page === "Accès & rôles" || !onglets.includes(page) ? (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 rounded-xl border p-4">
                <h3 className="font-semibold">Gestion réelle des comptes</h3>
                <p className="text-sm text-muted-foreground">
                  Droits réellement appliqués aux comptes connectés, vérifiés par la base.
                </p>
                {exploration ? (
                  <p className="text-sm">Quittez la simulation pour gérer les vrais comptes.</p>
                ) : (
                  <Link className="underline" to="/comptes">
                    Gérer les utilisateurs et leurs droits
                  </Link>
                )}
              </div>
              <div className="space-y-2 rounded-xl border border-l-4 border-l-primary p-4">
                <h3 className="font-semibold">Configuration simulée des accès · TEST</h3>
                <p className="text-sm text-muted-foreground">
                  Grille des écrans par rôle, utilisateurs fictifs, test d’un profil et recette. Données
                  fictives uniquement : aucun droit réel n’est modifié.
                </p>
                <button
                  type="button"
                  className="rounded-lg border bg-primary px-4 py-2 text-sm text-primary-foreground focus-visible:ring-2"
                  onClick={() => {
                    explorer(droitsExplores("RH_ADMIN"));
                    void navigate({ to: "/comptes" });
                  }}
                >
                  Ouvrir la configuration simulée
                </button>
              </div>
            </div>
            <details>
              <summary className="cursor-pointer">Droits par rôle et accès aux écrans</summary>
              <p className="my-3">
                Menus visibles par défaut, avant attribution des espaces métier.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr>
                      <th>Écran</th>
                      {PROFILS_ACCES.map((p) => (
                        <th key={p}>{LIBELLES_PROFILS[p]}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {liensVisibles(droitsExplores("RH_ADMIN")).map((l) => (
                      <tr key={l.to} className="border-t">
                        <th className="py-2">{l.label}</th>
                        {PROFILS_ACCES.map((p) => (
                          <td key={p}>
                            {liensVisibles(droitsExplores(p)).some((x) => x.to === l.to)
                              ? "Visible"
                              : "Masqué"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
            <h3 className="font-semibold">Tester les accès</h3>
            <p>
              Ouvrez une simulation avec des données fictives. Les droits du compte restent
              inchangés.
            </p>
            <div className="flex flex-wrap gap-3">
              {PROFILS_ACCES.map((p) => (
                <Link
                  className="rounded-lg border p-3 hover:bg-muted"
                  key={p}
                  to="/vue-ensemble"
                  onClick={() => explorer(droitsExplores(p))}
                >
                  {LIBELLES_PROFILS[p]}
                </Link>
              ))}
            </div>
          </>
        ) : page === "Charte accessible" ? (
          <>
            <p>
              Associer chaque couleur à un libellé et à un symbole. Conserver un indicateur de focus
              visible au clavier.
            </p>
            <p>
              Viser un contraste minimal de 4,5 pour 1 pour le texte courant et de 3 pour 1 pour les
              grands caractères.
            </p>
            <p>Vérifier la lisibilité à 200 % de zoom et dans les deux thèmes.</p>
          </>
        ) : (
          <Tests />
        )}
      </section>
    </div>
  );
}
function Tests() {
  const [type, setType] = useState(-1);
  const [niveau, setNiveau] = useState<keyof typeof CVD_MATRICES>("1.0");
  const m = type < 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : CVD_MATRICES[niveau][type]!;
  return (
    <>
      <p>
        Simulation sur les couleurs de référence de la maquette. Les écrans métier restent
        inchangés.
      </p>
      <div className="flex flex-wrap gap-4">
        <label>
          Vision{" "}
          <select
            className="rounded border bg-background p-2"
            value={type}
            onChange={(e) => setType(Number(e.target.value))}
          >
            {["Référence", "Protan", "Deutan", "Tritan"].map((t, i) => (
              <option key={t} value={i - 1}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label>
          Intensité{" "}
          <select
            className="rounded border bg-background p-2"
            disabled={type < 0}
            value={niveau}
            onChange={(e) => setNiveau(e.target.value as keyof typeof CVD_MATRICES)}
          >
            {Object.keys(CVD_MATRICES).map((n) => (
              <option key={n} value={n}>
                {Number(n) * 100} %
              </option>
            ))}
          </select>
        </label>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {palette.map(([nom, fond, texte]) => {
          const a = simuler(fond, m),
            b = simuler(texte, m),
            ratio = contraste(a, b);
          return (
            <li className="rounded border p-3" key={nom}>
              <div
                className="mb-2 rounded p-3"
                style={{ backgroundColor: couleur(a), color: couleur(b) }}
              >
                {nom}
              </div>
              {ratio.toFixed(2)}:1 · {ratio >= 4.5 ? "✓ Seuil atteint" : "! À renforcer"}
            </li>
          );
        })}
      </ul>
    </>
  );
}
