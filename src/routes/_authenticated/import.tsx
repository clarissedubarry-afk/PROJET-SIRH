import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Upload,
  XCircle,
} from "lucide-react";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ContratPill } from "@/components/hr/contrat-pill";
import { PageHeader } from "@/components/hr/page-header";
import { ExportCsv } from "@/components/hr/export-csv";
import { filtrerParStatut } from "@/lib/collaborateurs/statut";
import { peutImporter } from "@/lib/acces/droits";
import { useDroits } from "@/lib/acces/session";
import {
  analyserCsv,
  identitesDe,
  comparerAvecBase,
  lireFichierTexte,
  type Comparaison,
  type Probleme,
  type ResultatImport,
} from "@/lib/collaborateurs/import-csv";
import {
  useCollaborateurs,
  useDonneesNavigateur,
  useImporterCollaborateurs,
  type BilanImport,
} from "@/lib/collaborateurs/store";
import { anomaliesParCollaborateur } from "@/lib/collaborateurs/anomalies";
import { COLONNES_CSV } from "@/lib/collaborateurs/types";
import { APP_NAME, libelleService } from "@/lib/config";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/import")({
  head: () => ({
    meta: [
      { title: `Import CSV — ${APP_NAME} SIRH` },
      { name: "description", content: "Importez le fichier CSV des collaborateurs dans la base partagée, après vérification ligne par ligne." },
      { property: "og:title", content: `Import CSV — ${APP_NAME} SIRH` },
      { property: "og:description", content: "Import du fichier des collaborateurs avec contrôle des erreurs et bilan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageImport,
});

const AIDE_COLONNES: Record<(typeof COLONNES_CSV)[number], string> = {
  id_collaborateur: "Identifiant unique et stable (ex. C001)",
  nom: "Nom de famille",
  prenom: "Prénom",
  email: "Adresse e-mail (un doublon est importé mais signalé)",
  date_naissance: "JJ/MM/AAAA ou AAAA-MM-JJ",
  date_embauche: "JJ/MM/AAAA ou AAAA-MM-JJ",
  type_contrat: "CDI, CDD, Alternance, Stage ou Freelance",
  code_service: "Code du service (ex. RH, SI)",
  intitule_poste: "Intitulé du poste",
  niveau_classification: "Ex. Cadre, Employé (facultatif)",
  salaire_brut_mensuel: "En euros (ex. 2500 ou 2500,50)",
  taux_temps_travail: "En % (100, 80…) ou 1 / 0,8",
  solde_cp: "Jours de congés payés restants",
  solde_rtt: "Jours de RTT restants",
  id_manager: "id_collaborateur du manager (vide si aucun)",
  profil_acces: "RH_ADMIN, MANAGER ou COLLABORATEUR",
  niveau_formation: "Ex. Bac+5 (facultatif)",
  competences_cles: "Séparées par | (ex. Excel|Paie)",
  date_fin_contrat: "Vide si CDI en cours",
};

type Etape = 1 | 2 | 3;

function PageImport() {
  const { droits, charge: droitsCharges } = useDroits();
  const { collaborateurs: base, charge: baseChargee } = useCollaborateurs({ inclureArchives: true });
  const importer = useImporterCollaborateurs();
  const actifs = useMemo(() => filtrerParStatut(base, "actifs"), [base]);
  const inputRef = useRef<HTMLInputElement>(null);
  const [survol, setSurvol] = useState(false);
  const [nomFichier, setNomFichier] = useState<string | null>(null);
  const [resultat, setResultat] = useState<ResultatImport | null>(null);
  const [comparaison, setComparaison] = useState<Comparaison | null>(null);
  const [bilan, setBilan] = useState<{ bilan: BilanImport; origine: string; ids: string[] } | null>(null);

  const etape: Etape = bilan ? 3 : resultat ? 2 : 1;

  if (!droitsCharges) return <p className="py-20 text-center text-muted-foreground">Chargement…</p>;
  if (!peutImporter(droits)) {
    return (
      <div className="space-y-8">
        <PageHeader eyebrow="Données" title="Import CSV" />
        <p className="surface mx-auto max-w-xl p-10 text-center text-muted-foreground">
          L'import est réservé aux administrateurs RH.
        </p>
      </div>
    );
  }

  async function traiterFichier(fichier: File | undefined) {
    if (!fichier) return;
    if (!/\.(csv|txt)$/i.test(fichier.name)) {
      toast.error("Choisissez un fichier .csv");
      return;
    }
    const texte = await lireFichierTexte(fichier);
    // On vérifie le fichier en tenant compte de ce que la base contient déjà.
    const etatBase = {
      ids: new Set(base.map((c) => c.id)),
      idParEmail: new Map(base.map((c) => [c.email, c.id])),
      identites: identitesDe(base),
    };
    const analyse = analyserCsv(texte, etatBase);
    setNomFichier(fichier.name);
    setResultat(analyse);
    setComparaison(comparerAvecBase(analyse.collaborateurs, base));
    importer.reset();
  }

  function confirmerImport() {
    if (!resultat) return;
    importer.mutate(
      { liste: resultat.collaborateurs },
      {
        onSuccess: (b) => {
          setBilan({ bilan: b, origine: nomFichier ?? "fichier", ids: resultat.collaborateurs.map((c) => c.id) });
          toast.success("Import enregistré dans la base");
        },
      },
    );
  }

  function recommencer() {
    setResultat(null);
    setComparaison(null);
    setNomFichier(null);
    setBilan(null);
    importer.reset();
    if (inputRef.current) inputRef.current.value = "";
  }

  const aEnregistrer = comparaison ? comparaison.aCreer.length + comparaison.aMettreAJour.length : 0;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Données"
        title="Import CSV"
        description="Le fichier est vérifié ligne par ligne et comparé à la base partagée. Rien n'est enregistré tant que vous n'avez pas confirmé."
        actions={
          <div className="flex flex-wrap gap-2">
          <ExportCsv collaborateurs={actifs} perimetre="actifs" />
          <Button asChild variant="outline">
            <a href="/exemple-collaborateurs.csv" download>
              <Download /> Fichier d'exemple
            </a>
          </Button>
          </div>
        }
      />

      <Etapes active={etape} />

      {etape === 1 && (
        <>
          <TransfertNavigateur onTermine={(b, ids) => setBilan({ bilan: b, origine: "données de ce navigateur", ids })} />
          <div className="grid gap-6 lg:grid-cols-5">
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setSurvol(true);
              }}
              onDragLeave={() => setSurvol(false)}
              onDrop={(e) => {
                e.preventDefault();
                setSurvol(false);
                if (baseChargee) void traiterFichier(e.dataTransfer.files[0]);
              }}
              className={cn(
                "flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors lg:col-span-3",
                survol ? "border-primary bg-primary/5" : "border-input bg-card hover:border-primary/60",
                !baseChargee && "pointer-events-none opacity-60",
              )}
            >
              <div className="flex size-16 items-center justify-center rounded-full bg-secondary">
                <Upload className="size-7 text-primary" />
              </div>
              <p className="mt-5 font-display text-2xl">{baseChargee ? "Déposez votre fichier ici" : "Lecture de la base…"}</p>
              <p className="mt-1 text-muted-foreground">ou cliquez pour le choisir sur votre ordinateur</p>
              <p className="mt-4 text-xs text-muted-foreground">
                Format .csv · séparateur « ; » ou « , » · export Excel (Windows) ou UTF-8
              </p>
              <input
                ref={inputRef}
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                aria-label="Choisir un fichier CSV"
                disabled={!baseChargee}
                onChange={(e) => void traiterFichier(e.target.files?.[0])}
              />
            </label>

            <div className="surface p-6 lg:col-span-2">
              <h2 className="font-display text-xl">Colonnes attendues</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                La première ligne du fichier doit contenir ces {COLONNES_CSV.length} noms.
              </p>
              <ul className="mt-4 max-h-[26rem] space-y-2 overflow-y-auto text-sm">
                {COLONNES_CSV.map((c) => (
                  <li key={c} className="flex flex-col">
                    <code className="font-mono text-xs font-semibold text-primary">{c}</code>
                    <span className="text-xs text-muted-foreground">{AIDE_COLONNES[c]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}

      {etape === 2 && resultat && comparaison && (
        <Verification resultat={resultat} comparaison={comparaison} nomFichier={nomFichier} />
      )}

      {etape === 2 && importer.isError && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm">
          <p className="flex items-center gap-2 font-medium text-destructive">
            <XCircle className="size-4" /> L'enregistrement a échoué : rien n'a été modifié dans la base.
          </p>
          <p className="mt-1 text-muted-foreground">{importer.error.message}</p>
          <p className="mt-1 text-muted-foreground">Vous pouvez corriger le fichier, ou réessayer : un nouvel essai ne crée pas de doublon.</p>
        </div>
      )}

      {etape === 2 && resultat && comparaison && (
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-lift">
          <p className="text-sm">
            {resultat.collaborateurs.length === 0 ? (
              <span className="text-destructive">Aucune ligne valide à importer.</span>
            ) : aEnregistrer === 0 ? (
              <span>Toutes les fiches valides sont déjà à jour dans la base.</span>
            ) : (
              <>
                <span className="font-semibold">{comparaison.aCreer.length} à créer</span> ·{" "}
                <span className="font-semibold">{comparaison.aMettreAJour.length} à mettre à jour</span>
                <span className="text-muted-foreground"> · les fiches absentes du fichier restent dans la base</span>
              </>
            )}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={recommencer} disabled={importer.isPending}>
              Choisir un autre fichier
            </Button>
            <Button onClick={confirmerImport} disabled={aEnregistrer === 0 || importer.isPending}>
              {importer.isError ? <RotateCcw /> : <CheckCircle2 />}
              {importer.isPending ? "Enregistrement…" : importer.isError ? "Réessayer" : "Confirmer l'import"}
            </Button>
          </div>
        </div>
      )}

      {etape === 3 && bilan && <Bilan bilan={bilan.bilan} origine={bilan.origine} ids={bilan.ids} onRecommencer={recommencer} />}
    </div>
  );
}

function Etapes({ active }: { active: Etape }) {
  const etapes = ["Choisir le fichier", "Vérifier et confirmer", "Bilan"];
  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm">
      {etapes.map((e, i) => {
        const n = i + 1;
        return (
          <li key={e} className="flex items-center gap-2">
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-xs font-semibold",
                n <= active ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
              )}
            >
              {n}
            </span>
            <span className={n <= active ? "font-medium" : "text-muted-foreground"}>{e}</span>
            {n < etapes.length && <span className="mx-2 h-px w-8 bg-border" />}
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Transfert des données de l'étape 1 ---------- */

function TransfertNavigateur({ onTermine }: { onTermine: (b: BilanImport, ids: string[]) => void }) {
  const { donnees, effacer } = useDonneesNavigateur();
  const importer = useImporterCollaborateurs();
  if (!donnees) return null;

  const complet = donnees.champsManquants.length === 0;

  return (
    <div className="surface p-6">
      <div className="flex items-start gap-3">
        <ArrowRightLeft className="mt-1 size-5 shrink-0 text-primary" />
        <div className="flex-1 space-y-3">
          <h2 className="font-display text-xl">
            {donnees.collaborateurs.length} collaborateurs sont encore enregistrés dans ce navigateur
          </h2>
          <p className="text-sm text-muted-foreground">
            Ils viennent de l'étape 1. Vous pouvez les transférer vers la base partagée : seules les fiches absentes de la
            base seront créées, aucune fiche existante ne sera modifiée.
          </p>
          {complet ? (
            <p className="text-sm text-success">Les 19 champs sont présents.</p>
          ) : (
            <div className="rounded-lg bg-warning/15 p-3 text-sm">
              <p className="font-medium">Champs absents de ces données : {donnees.champsManquants.join(", ")}.</p>
              <p className="mt-1">
                Ils resteront vides après le transfert. Pour les compléter, importez ensuite le fichier CSV d'origine à 19
                colonnes ci-dessous : les fiches seront mises à jour grâce à leur id_collaborateur, sans doublon.
              </p>
            </div>
          )}
          {donnees.lignesIllisibles > 0 && (
            <p className="text-sm text-destructive">{donnees.lignesIllisibles} fiches illisibles seront ignorées.</p>
          )}
          {importer.isError && <p className="text-sm text-destructive">Transfert annulé, rien n'a été enregistré : {importer.error.message}</p>}
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={importer.isPending}
              onClick={() =>
                importer.mutate(
                  { liste: donnees.collaborateurs, creerSeulement: true },
                  {
                    onSuccess: (b) => {
                      effacer();
                      onTermine(b, donnees.collaborateurs.map((c) => c.id));
                    },
                  },
                )
              }
            >
              <Database /> {importer.isPending ? "Transfert…" : "Transférer vers la base partagée"}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                if (window.confirm("Supprimer ces données de ce navigateur sans les transférer ?")) effacer();
              }}
            >
              Ne pas transférer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Bilan ---------- */

function Bilan({
  bilan,
  origine,
  ids,
  onRecommencer,
}: {
  bilan: BilanImport;
  origine: string;
  ids: string[];
  onRecommencer: () => void;
}) {
  // Les fiches importées qui restent à corriger, lues dans la base après l'enregistrement.
  const { collaborateurs } = useCollaborateurs();
  const aCorriger = useMemo(() => {
    const anomalies = anomaliesParCollaborateur(collaborateurs);
    const importes = new Set(ids);
    return collaborateurs
      .filter((c) => importes.has(c.id) && anomalies.has(c.id))
      .map((c) => ({ c, anomalies: anomalies.get(c.id)! }));
  }, [collaborateurs, ids]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 rounded-2xl border border-success/30 bg-success/10 p-5">
        <CheckCircle2 className="size-6 text-success" />
        <div>
          <p className="font-medium">Enregistré dans la base partagée</p>
          <p className="text-sm text-muted-foreground">Source : {origine}. Chiffres renvoyés par la base après enregistrement.</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Compteur label="Fiches créées" valeur={bilan.crees} ton="succes" />
        <Compteur label="Fiches mises à jour" valeur={bilan.mis_a_jour} />
        <Compteur label={bilan.ignores > 0 ? "Déjà en base (non modifiées)" : "Fiches identiques"} valeur={bilan.identiques + bilan.ignores} />
        <Compteur label="Total dans la base" valeur={bilan.total_base} />
      </div>
      {aCorriger.length > 0 && (
        <section className="surface p-5" aria-label="Fiches à corriger">
          <h2 className="flex items-center gap-2 font-display text-xl">
            <AlertTriangle className="size-5 text-warning" /> {aCorriger.length} fiche{aCorriger.length > 1 ? "s" : ""} à corriger
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Elles sont bien importées. Cliquez sur une personne pour ouvrir sa fiche et la corriger.</p>
          <ul className="mt-4 divide-y divide-border">
            {aCorriger.map(({ c, anomalies }) => (
              <li key={c.id} className="py-3">
                <Link to="/collaborateurs" search={{ fiche: c.id }} className="font-medium text-primary hover:underline">
                  {c.prenom} {c.nom} ({c.id})
                </Link>
                <ul className="mt-1 text-sm text-muted-foreground">
                  {anomalies.map((a) => (
                    <li key={a.champ}>{a.message}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link to="/collaborateurs">Voir la liste des collaborateurs</Link>
        </Button>
        <Button variant="outline" onClick={onRecommencer}>
          Importer un autre fichier
        </Button>
      </div>
    </div>
  );
}

/* ---------- Vérification ---------- */

function Verification({
  resultat,
  comparaison,
  nomFichier,
}: {
  resultat: ResultatImport;
  comparaison: Comparaison;
  nomFichier: string | null;
}) {
  const lignesEnErreur = useMemo(() => new Set(resultat.erreurs.map((e) => e.ligne)).size, [resultat.erreurs]);

  if (resultat.colonnesManquantes.length > 0) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
        <div className="flex items-start gap-3">
          <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
          <div>
            <h2 className="font-display text-xl">Le fichier ne contient pas toutes les colonnes</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Colonnes manquantes dans « {nomFichier} » (vérifiez l'orthographe de la première ligne) :
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {resultat.colonnesManquantes.map((c) => (
                <code key={c} className="rounded-md bg-card px-2 py-1 font-mono text-xs text-destructive">
                  {c}
                </code>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <FileSpreadsheet className="size-4" /> {nomFichier}
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Compteur label="Lignes lues" valeur={resultat.totalLignes} />
        <Compteur label="Lignes valides" valeur={resultat.collaborateurs.length} ton="succes" />
        <Compteur label="Lignes écartées" valeur={lignesEnErreur} ton={lignesEnErreur ? "erreur" : undefined} />
        <Compteur label="Avertissements" valeur={resultat.avertissements.length} ton={resultat.avertissements.length ? "alerte" : undefined} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Compteur label="À créer dans la base" valeur={comparaison.aCreer.length} ton="succes" />
        <Compteur label="À mettre à jour" valeur={comparaison.aMettreAJour.length} />
        <Compteur label="Déjà identiques" valeur={comparaison.identiques} />
      </div>

      {resultat.erreurs.length > 0 && (
        <ListeProblemes
          titre="Erreurs — ces lignes ne seront pas importées"
          problemes={resultat.erreurs}
          icone={<XCircle className="size-5 text-destructive" />}
        />
      )}
      {resultat.avertissements.length > 0 && (
        <ListeProblemes
          titre="Avertissements — ces lignes seront importées, à vérifier"
          problemes={resultat.avertissements}
          icone={<AlertTriangle className="size-5 text-warning" />}
        />
      )}

      {comparaison.aMettreAJour.length > 0 && (
        <div className="surface overflow-hidden">
          <div className="border-b border-border p-5">
            <h2 className="font-display text-xl">Fiches qui vont changer</h2>
            <p className="text-sm text-muted-foreground">Repérées grâce à leur id_collaborateur</p>
          </div>
          <ul className="max-h-72 divide-y divide-border overflow-y-auto text-sm">
            {comparaison.aMettreAJour.map(({ collaborateur: c, champs }) => (
              <li key={c.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-2.5">
                <span className="w-16 text-muted-foreground">{c.id}</span>
                <span className="font-medium">
                  {c.prenom} {c.nom}
                </span>
                <span className="text-muted-foreground">— {champs.join(", ")}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {resultat.collaborateurs.length > 0 && (
        <div className="surface overflow-hidden">
          <div className="border-b border-border p-5">
            <h2 className="font-display text-xl">Aperçu</h2>
            <p className="text-sm text-muted-foreground">Les {Math.min(8, resultat.collaborateurs.length)} premières lignes valides</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/60 text-left">
                  <th className="eyebrow px-5 py-2.5 font-semibold">ID</th>
                  <th className="eyebrow px-5 py-2.5 font-semibold">Nom</th>
                  <th className="eyebrow px-5 py-2.5 font-semibold">Poste</th>
                  <th className="eyebrow px-5 py-2.5 font-semibold">Service</th>
                  <th className="eyebrow px-5 py-2.5 font-semibold">Contrat</th>
                  <th className="eyebrow px-5 py-2.5 font-semibold">Compétences</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {resultat.collaborateurs.slice(0, 8).map((c) => (
                  <tr key={c.id}>
                    <td className="px-5 py-2.5 text-muted-foreground">{c.id}</td>
                    <td className="px-5 py-2.5 font-medium">
                      {c.prenom} {c.nom}
                    </td>
                    <td className="px-5 py-2.5">{c.intitulePoste}</td>
                    <td className="px-5 py-2.5">{libelleService(c.codeService)}</td>
                    <td className="px-5 py-2.5">
                      <ContratPill type={c.typeContrat} />
                    </td>
                    <td className="px-5 py-2.5 text-xs text-muted-foreground">{c.competencesCles.join(", ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function Compteur({ label, valeur, ton }: { label: string; valeur: number; ton?: "succes" | "erreur" | "alerte" | undefined }) {
  return (
    <div className="surface p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-2 font-display text-4xl font-medium",
          ton === "succes" && "text-success",
          ton === "erreur" && "text-destructive",
          ton === "alerte" && "text-warning",
        )}
      >
        {valeur}
      </p>
    </div>
  );
}

function ListeProblemes({ titre, problemes, icone }: { titre: string; problemes: Probleme[]; icone: ReactNode }) {
  const MAX = 100;
  return (
    <div className="surface overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border p-5">
        {icone}
        <h2 className="font-display text-xl">{titre}</h2>
      </div>
      <div className="max-h-80 overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-muted">
            <tr className="text-left">
              <th className="eyebrow w-20 px-5 py-2.5 font-semibold">Ligne</th>
              <th className="eyebrow w-48 px-5 py-2.5 font-semibold">Champ</th>
              <th className="eyebrow px-5 py-2.5 font-semibold">Problème</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {problemes.slice(0, MAX).map((p, i) => (
              <tr key={i}>
                <td className="px-5 py-2.5 tabular-nums">{p.ligne}</td>
                <td className="px-5 py-2.5">
                  <code className="font-mono text-xs">{p.colonne}</code>
                </td>
                <td className="px-5 py-2.5">{p.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {problemes.length > MAX && <p className="p-4 text-center text-sm text-muted-foreground">… et {problemes.length - MAX} autres</p>}
      </div>
    </div>
  );
}
