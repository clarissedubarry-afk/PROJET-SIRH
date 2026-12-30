import { lireEffectif } from "@/lib/acces/effectif-simulation";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { FileUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "./page-header";
import { usePreferencesAffichage } from "./preferences-affichage";
import { AnnuaireSimulation } from "./annuaire-simulation";
import { ExportCsvSimule } from "./actions-simulation";
import { droitsAnnuaire } from "@/lib/acces/ecrans-simulation";
import { AccesEcransSimules } from "./acces-ecrans-simules";
import { peutGererLesComptes, peutImporter } from "@/lib/acces/droits";
import {
  comparerAvecBase,
  lireFichierTexte,
  type ResultatImport,
} from "@/lib/collaborateurs/import-csv";

// Aucun accès à Lovable Cloud : quitter ce panneau remonte les vraies pages.
export function PagesExploration({ chemin }: { chemin: string }) {
  const { exploration, ecranOuvert } = usePreferencesAffichage();
  if (!exploration) return null;
  // Accès direct compris : un écran masqué dans la configuration simulée n'est jamais affiché.
  if (ecranOuvert && !ecranOuvert(chemin))
    return (
      <AccesReserve
        titre="Accès refusé"
        description="Cet écran est masqué pour ce profil dans la configuration simulée des accès."
      />
    );
  if (chemin === "/import")
    return peutImporter(exploration) ? <ImportFictif /> : <AccesReserve titre="Import CSV" />;
  if (chemin === "/comptes")
    return peutGererLesComptes(exploration) ? (
      <AccesEcransSimules />
    ) : (
      <AccesReserve titre="Comptes & droits" />
    );
  return (
    <AnnuaireSimulation
      key={`${exploration.profil}-${exploration.espaces.join()}`}
      droits={droitsAnnuaire(exploration)}
    />
  );
}

function AccesReserve({
  titre,
  description = "Ce profil simulé n’a pas accès à cette page.",
}: {
  titre: string;
  description?: string;
}) {
  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Simulation" title={titre} />
      <h2 className="text-xl">Accès réservé</h2>
      <p className="text-muted-foreground">{description}</p>
      <Button asChild variant="outline">
        <Link to="/vue-ensemble">← Retour à la vue d’ensemble</Link>
      </Button>
    </div>
  );
}

function ImportFictif() {
  const { collaborateursSimules, importerSimulation } = usePreferencesAffichage();
  const [resultat, definirResultat] = useState<ResultatImport | null>(null);
  const [erreur, definirErreur] = useState("");
  const [confirmation, definirConfirmation] = useState("");
  const [lecture, definirLecture] = useState(false);
  const comparaison = resultat
    ? comparerAvecBase(resultat.collaborateurs, collaborateursSimules)
    : null;
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Données fictives" title="Import CSV" />
      <ExportCsvSimule personnes={collaborateursSimules.filter((p) => !p.archiveLe)} />
      <label className="flex flex-wrap cursor-pointer items-center gap-3 border-y py-8 text-sm">
        <FileUp className="size-6 text-primary" />
        <span>Choisir un fichier CSV</span>
        <Input
          type="file"
          accept=".csv,.txt"
          disabled={lecture}
          className="max-w-sm"
          aria-label="Fichier CSV simulé"
          onChange={async (e) => {
            const fichier = e.target.files?.[0];
            if (!fichier) return;
            e.currentTarget.value = "";
            definirLecture(true);
            definirErreur("");
            definirConfirmation("");
            definirResultat(null);
            try {
              definirResultat(lireEffectif(await lireFichierTexte(fichier)));
            } catch {
              definirErreur("Impossible de lire ce fichier.");
            } finally {
              definirLecture(false);
            }
          }}
        />
      </label>
      <p className="text-sm text-muted-foreground">
        La confirmation remplace tout l’effectif par les lignes valides du CSV et réinitialise les essais. Les modifications sont effacées en quittant la simulation. Aucune
        donnée réelle n’est modifiée.
      </p>
      {lecture && <p role="status">Lecture du fichier…</p>}
      {erreur && (
        <p role="alert" className="text-destructive">
          {erreur}
        </p>
      )}
      {confirmation && (
        <div className="space-y-3">
          <p role="status" className="text-success">
            {confirmation}
          </p>
          <Button asChild variant="outline">
            <Link to="/collaborateurs">Voir l’annuaire simulé</Link>
          </Button>
        </div>
      )}
      {resultat && comparaison && (
        <div className="space-y-4">
          {resultat.colonnesManquantes.length > 0 && (
            <p role="alert" className="text-destructive">
              Colonnes manquantes : {resultat.colonnesManquantes.join(", ")}
            </p>
          )}
          <p className="font-semibold">
            {comparaison.aCreer.length} à créer · {comparaison.aMettreAJour.length} à mettre à jour
            · {comparaison.identiques} identiques
          </p>
          <p className="text-sm text-muted-foreground">
            Après confirmation, la simulation contiendra uniquement les {resultat.collaborateurs.length} fiches valides de ce fichier.
          </p>
          {resultat.erreurs.length > 0 && (
            <div className="space-y-2 text-sm text-destructive">
              <h2 className="font-semibold">Lignes non importables</h2>
              <ul>
                {resultat.erreurs.map((p, i) => (
                  <li key={i}>
                    Ligne {p.ligne} : {p.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {resultat.avertissements.length > 0 && (
            <div className="space-y-2 text-sm text-destructive">
              <h2 className="font-semibold">Fiches importables, à corriger</h2>
              <ul>
                {resultat.avertissements.map((p, i) => (
                  <li key={i}>
                    Ligne {p.ligne} : {p.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ul className="space-y-2 text-sm">
            {comparaison.aCreer.map((p) => (
              <li key={p.id}>
                {p.prenom} {p.nom} · {p.id} · Nouvelle fiche
              </li>
            ))}
            {comparaison.aMettreAJour.map(({ collaborateur: p, champs }) => (
              <li key={p.id}>
                {p.prenom} {p.nom} · {p.id} · Modification : {champs.join(", ")}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <Button
              disabled={
                lecture || !!resultat.colonnesManquantes.length || !resultat.collaborateurs.length
              }
              onClick={() => {
                try {
                  importerSimulation(resultat.collaborateurs);
                  definirConfirmation(
                    `Import simulé confirmé : ${comparaison.aCreer.length} fiches créées, ${comparaison.aMettreAJour.length} mises à jour, ${comparaison.identiques} inchangées.`,
                  );
                  definirResultat(null);
                } catch {
                  definirErreur("L’import simulé n’a pas pu être confirmé.");
                }
              }}
            >
              Confirmer l’import simulé
            </Button>
            <Button variant="outline" onClick={() => definirResultat(null)}>
              Annuler
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
