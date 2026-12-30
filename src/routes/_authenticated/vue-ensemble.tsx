import { createFileRoute, Link } from "@tanstack/react-router";
import { liensVisibles } from "@/components/hr/app-shell";
import { usePreferencesAffichage } from "@/components/hr/preferences-affichage";
import { useDroits } from "@/lib/acces/session";
import { fichesSimulees } from "@/lib/acces/ecrans-simulation";
import { useCollaborateurs } from "@/lib/collaborateurs/store";
import { anomaliesParCollaborateur } from "@/lib/collaborateurs/anomalies";
import { LIBELLES_PROFILS } from "@/lib/collaborateurs/types";
import { APP_NAME } from "@/lib/config";

export const Route = createFileRoute("/_authenticated/vue-ensemble")({
  component: Accueil,
  head: () => ({ meta: [{ title: "Vue d’ensemble | " + APP_NAME }] }),
});
function Accueil() {
  const { droits, charge, erreur } = useDroits();
  const { exploration, collaborateursSimules, accesEcrans, ecranOuvert } = usePreferencesAffichage();
  const annuaire = !ecranOuvert || ecranOuvert("/collaborateurs");
  const donnees = useCollaborateurs();
  const profil = exploration ?? droits;
  const liste = exploration
    ? fichesSimulees(collaborateursSimules, exploration, accesEcrans).filter((c) => !c.archiveLe)
    : donnees.collaborateurs;
  if (!exploration && !charge)
    return <p role="status">{erreur ? "Droits indisponibles" : "Chargement…"}</p>;
  const carte =
    "flex items-center gap-4 rounded-xl border bg-card p-5 hover:border-primary focus-visible:ring-2";
  return (
    <section className="space-y-6">
      <p className="text-sm text-muted-foreground">
        {profil.profil ? LIBELLES_PROFILS[profil.profil] : "Sans profil"} ·{" "}
        {exploration ? "Simulation" : APP_NAME}
      </p>
      <h1 className="font-display text-4xl font-semibold">Vue d’ensemble</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {!exploration && (donnees.erreur || !donnees.charge) ? (
          <p role="status">{donnees.erreur ? "Annuaire indisponible" : "Chargement…"}</p>
        ) : !annuaire ? null : (
          <>
            <Link className={carte} to="/collaborateurs">
              <strong className="text-3xl">{liste.length}</strong>Collaborateurs visibles
            </Link>
            {profil.profil === "RH_ADMIN" && (
              <Link className={carte} to="/collaborateurs" search={{ aCorriger: true }}>
                <strong className="text-3xl">{anomaliesParCollaborateur(liste).size}</strong>Fiches
                à corriger
              </Link>
            )}
          </>
        )}
      </div>
      <h2 className="text-xl font-semibold">Parcourir votre espace</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {profil.idCollaborateur && annuaire && (
          <Link className={carte} to="/collaborateurs" search={{ fiche: profil.idCollaborateur }}>
            Ma fiche
          </Link>
        )}
        {liensVisibles(profil, ecranOuvert)
          .filter((l) => l.to !== "/vue-ensemble")
          .map(({ to, label, icon: Icon }) => (
            <Link className={carte} to={to} key={to}>
              <Icon aria-hidden />
              {label}
            </Link>
          ))}
      </div>
    </section>
  );
}
