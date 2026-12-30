import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Archive, FileUp, Mail, RotateCcw, Search, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ContratPill } from "@/components/hr/contrat-pill";
import { PageHeader } from "@/components/hr/page-header";
import { PersonAvatar } from "@/components/hr/person-avatar";
import { ReactivationDialog } from "@/components/hr/reactivation-dialog";
import { ExportCsv } from "@/components/hr/export-csv";
import { aDesDroits, peutImporter } from "@/lib/acces/droits";
import { useDroits } from "@/lib/acces/session";
import {
  anomaliesParCollaborateur,
  CATEGORIES_ANOMALIES,
  correspondAuType,
  TYPES_ANOMALIES,
  type Anomalie,
  type TypeAnomalie,
} from "@/lib/collaborateurs/anomalies";
import { useArchiverCollaborateur, useCollaborateurs, useModifierCollaborateur } from "@/lib/collaborateurs/store";
import { LIBELLES_PROFILS, TYPES_CONTRAT, type Collaborateur } from "@/lib/collaborateurs/types";
import { estArchive, filtrerParStatut, LIBELLES_STATUTS, STATUTS, type Statut } from "@/lib/collaborateurs/statut";
import { APP_NAME, libelleService } from "@/lib/config";
import { anciennete, anneesEntre, fmtEuros, fmtLongDate, fmtNombre } from "@/lib/format";

// La fiche ouverte (?fiche=ID) et le filtre « À corriger » sont dans l'adresse : on peut y accéder par un lien.
export const Route = createFileRoute("/_authenticated/collaborateurs")({
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    fiche?: string | undefined;
    aCorriger?: boolean | undefined;
    typeErreur?: TypeAnomalie | undefined;
    statut?: Statut | undefined;
  } => ({
    ...(typeof search["fiche"] === "string" || typeof search["fiche"] === "number" ? { fiche: String(search["fiche"]) } : {}),
    ...(search["aCorriger"] === true || search["aCorriger"] === "true" ? { aCorriger: true } : {}),
    ...(TYPES_ANOMALIES.includes(search["typeErreur"] as TypeAnomalie) ? { typeErreur: search["typeErreur"] as TypeAnomalie } : {}),
    ...(search["statut"] === "archives" || search["statut"] === "tous" ? { statut: search["statut"] as Statut } : {}),
  }),
  head: () => ({
    meta: [
      { title: `Collaborateurs — ${APP_NAME} SIRH` },
      { name: "description", content: "Liste des collaborateurs de la base partagée, filtrable par service et par type de contrat." },
      { property: "og:title", content: `Collaborateurs — ${APP_NAME} SIRH` },
      { property: "og:description", content: "Annuaire des collaborateurs avec filtres par service et type de contrat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageCollaborateurs,
});

const TOUS = "tous";

function PageCollaborateurs() {
  const { droits, charge: droitsCharges } = useDroits();
  const estAdmin = peutImporter(droits);
  // Les fiches archivées ne sont demandées que pour l'administrateur RH (la base les refuse aux autres).
  const { collaborateurs: toutes, charge, erreur, derniereMaj, parId } = useCollaborateurs({ inclureArchives: estAdmin });
  const [recherche, setRecherche] = useState("");
  const [service, setService] = useState(TOUS);
  const [contrat, setContrat] = useState(TOUS);
  const { fiche, aCorriger, typeErreur, statut: statutUrl } = Route.useSearch();
  const statut: Statut = estAdmin ? (statutUrl ?? "actifs") : "actifs";
  const [aRetirer, setARetirer] = useState<Collaborateur | null>(null);
  const [aReactiver, setAReactiver] = useState<Collaborateur | null>(null);
  const actifs = useMemo(() => filtrerParStatut(toutes, "actifs"), [toutes]);
  // Périmètre annoncé par le filtre « Statut » : toutes les listes et compteurs en dépendent.
  const collaborateurs = useMemo(() => filtrerParStatut(toutes, statut), [toutes, statut]);
  const navigate = Route.useNavigate();
  const selection = parId(fiche ?? null) ?? null;
  const ouvrirFiche = (id: string | undefined) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, fiche: id }) });
  const anomalies = useMemo(() => anomaliesParCollaborateur(collaborateurs), [collaborateurs]);

  // Liste des services présents dans le fichier, avec le nombre de personnes.
  const services = useMemo(() => {
    const compte = new Map<string, number>();
    collaborateurs.forEach((c) => compte.set(c.codeService, (compte.get(c.codeService) ?? 0) + 1));
    return [...compte.entries()].sort((a, b) => libelleService(a[0]).localeCompare(libelleService(b[0])));
  }, [collaborateurs]);

  const filtres = useMemo(() => {
    const texte = recherche.trim().toLowerCase();
    return collaborateurs.filter((c) => {
      if (service !== TOUS && c.codeService !== service) return false;
      if (contrat !== TOUS && c.typeContrat !== contrat) return false;
      if (aCorriger && !correspondAuType(anomalies.get(c.id), typeErreur ?? null)) return false;
      if (!texte) return true;
      return `${c.prenom} ${c.nom} ${c.intitulePoste} ${c.id}`.toLowerCase().includes(texte);
    });
  }, [collaborateurs, recherche, service, contrat, aCorriger, typeErreur, anomalies]);

  const filtreActif = recherche !== "" || service !== TOUS || contrat !== TOUS || !!aCorriger || statut !== "actifs";

  if (erreur) {
    return <p className="py-20 text-center text-destructive">Impossible de lire la base : {erreur.message}</p>;
  }

  if (!charge || !droitsCharges) {
    return <p className="py-20 text-center text-muted-foreground">Chargement…</p>;
  }

  if (!aDesDroits(droits)) {
    return (
      <div className="space-y-8">
        <PageHeader eyebrow="Annuaire" title="Collaborateurs" />
        <div className="surface mx-auto max-w-xl p-10 text-center">
          <h2 className="font-display text-2xl">Votre compte n'a pas encore de droits</h2>
          <p className="mt-2 text-muted-foreground">
            Votre compte est bien créé. Un administrateur RH doit maintenant vous attribuer un profil et vos espaces
            (GTA, Paie, Recrutement) depuis la page « Comptes & droits ».
          </p>
        </div>
      </div>
    );
  }

  if (toutes.length === 0) {
    return (
      <div className="space-y-8">
        <PageHeader eyebrow="Annuaire" title="Collaborateurs" />
        <div className="surface mx-auto max-w-xl p-10 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary">
            <FileUp className="size-6 text-primary" />
          </div>
          <h2 className="mt-5 font-display text-2xl">Aucun collaborateur pour l'instant</h2>
          <p className="mt-2 text-muted-foreground">
            {peutImporter(droits)
              ? "La base partagée est vide. Importez votre fichier CSV : la liste apparaîtra ici."
              : "Aucun collaborateur n'est visible avec vos droits pour le moment."}
          </p>
          {peutImporter(droits) && (
            <Button asChild className="mt-6">
              <Link to="/import">
                <FileUp /> Importer un fichier
              </Link>
            </Button>
          )}
        </div>
      </div>
    );
  }

  const aujourdhui = new Date().toISOString().slice(0, 10);
  const nbColonnes = 7 + (aCorriger ? 1 : 0) + (estAdmin ? 1 : 0);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Annuaire"
        title="Collaborateurs"
        description={`${actifs.length} collaborateurs actifs dans ${new Set(actifs.map((c) => c.codeService)).size} services${
          derniereMaj ? ` · base mise à jour le ${new Date(derniereMaj).toLocaleDateString("fr-FR")}` : ""
        }.`}
        actions={
          peutImporter(droits) ? (
            <div className="flex flex-wrap gap-2">
            <ExportCsv collaborateurs={filtres} perimetre={statut} />
            <Button asChild variant="outline">
              <Link to="/import">
                <FileUp /> Nouvel import
              </Link>
            </Button>
            </div>
          ) : undefined
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un nom, un poste ou un identifiant…"
            className="h-10 bg-card pl-9"
            aria-label="Rechercher un collaborateur"
          />
        </div>
        <Select value={service} onValueChange={setService}>
          <SelectTrigger className="h-10 bg-card lg:w-64" aria-label="Filtrer par service">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TOUS}>Tous les services</SelectItem>
            {services.map(([code, n]) => (
              <SelectItem key={code} value={code}>
                {libelleService(code)} ({n})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={contrat} onValueChange={setContrat}>
          <SelectTrigger className="h-10 bg-card lg:w-52" aria-label="Filtrer par type de contrat">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TOUS}>Tous les contrats</SelectItem>
            {TYPES_CONTRAT.map((t) => (
              <SelectItem key={t} value={t}>
                {t} ({collaborateurs.filter((c) => c.typeContrat === t).length})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {estAdmin && (
          <Select
            value={statut}
            onValueChange={(v) =>
              navigate({ to: ".", search: (prev) => ({ ...prev, statut: v === "actifs" ? undefined : (v as Statut) }) })
            }
          >
            <SelectTrigger className="h-10 bg-card lg:w-44" aria-label="Statut">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUTS.map((st) => (
                <SelectItem key={st} value={st}>
                  {LIBELLES_STATUTS[st]} ({filtrerParStatut(toutes, st).length})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Button
          variant="outline"
          className={
            aCorriger
              ? "h-10 border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90 hover:text-destructive-foreground"
              : "h-10 border-destructive/60 bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive"
          }
          aria-pressed={!!aCorriger}
          onClick={() =>
            navigate({
              to: ".",
              search: (prev) => ({ ...prev, aCorriger: aCorriger ? undefined : true, typeErreur: undefined }),
            })
          }
        >
          <AlertTriangle /> À corriger ({anomalies.size})
        </Button>
        {filtreActif && (
          <Button
            variant="ghost"
            className="h-10"
            onClick={() => {
              setRecherche("");
              setService(TOUS);
              setContrat(TOUS);
              navigate({ to: ".", search: (prev) => ({ ...prev, aCorriger: undefined, typeErreur: undefined, statut: undefined }) });
            }}
          >
            <X /> Effacer
          </Button>
        )}
      </div>

      {aCorriger && (
        <Select
          value={typeErreur ?? TOUS}
          onValueChange={(v) =>
            navigate({ to: ".", search: (prev) => ({ ...prev, typeErreur: v === TOUS ? undefined : (v as TypeAnomalie) }) })
          }
        >
          <SelectTrigger className="h-10 bg-card sm:w-80" aria-label="Type d'erreur">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TOUS}>Toutes les erreurs</SelectItem>
            {TYPES_ANOMALIES.map((t) => (
              <SelectItem key={t} value={t}>
                {CATEGORIES_ANOMALIES[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <p className="text-sm text-muted-foreground">
        {filtres.length} résultat{filtres.length > 1 ? "s" : ""}
        {filtreActif ? ` sur ${collaborateurs.length} ${LIBELLES_STATUTS[statut].toLowerCase()}` : ""}
      </p>

      <div className="surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-left">
                <th className="eyebrow px-5 py-3 font-semibold">Collaborateur</th>
                <th className="eyebrow px-5 py-3 font-semibold">Poste</th>
                <th className="eyebrow px-5 py-3 font-semibold">Service</th>
                <th className="eyebrow px-5 py-3 font-semibold">Contrat</th>
                {aCorriger && <th className="eyebrow px-5 py-3 font-semibold">Motif à corriger</th>}
                <th className="eyebrow hidden px-5 py-3 text-right font-semibold md:table-cell">Temps</th>
                <th className="eyebrow hidden px-5 py-3 text-right font-semibold whitespace-nowrap lg:table-cell">CP / RTT</th>
                <th className="eyebrow hidden px-5 py-3 font-semibold xl:table-cell">Manager</th>
                {estAdmin && <th className="eyebrow px-5 py-3 text-right font-semibold">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtres.map((c) => {
                const manager = parId(c.idManager);
                return (
                  <tr
                    key={c.id}
                    onClick={() => ouvrirFiche(c.id)}
                    className="cursor-pointer transition-colors hover:bg-muted/50"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <PersonAvatar name={`${c.prenom} ${c.nom}`} />
                        <div className="min-w-0">
                          <p className="font-medium">
                            {c.prenom} {c.nom}
                          </p>
                          <p className="text-xs text-muted-foreground">{c.id}</p>
                          {anomalies.has(c.id) && (
                            <span
                              title={anomalies.get(c.id)!.map((a) => a.message).join("\n")}
                              className="mt-1 inline-flex items-center gap-1 rounded-full border border-destructive/40 bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive"
                            >
                              <AlertTriangle className="size-3" /> À corriger
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <p>{c.intitulePoste}</p>
                      {c.niveauClassification && (
                        <p className="text-xs text-muted-foreground">{c.niveauClassification}</p>
                      )}
                    </td>
                    <td className="px-5 py-3">{libelleService(c.codeService)}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1.5">
                        <ContratPill type={c.typeContrat} />
                      </div>
                    </td>
                    {aCorriger && (
                      <td className="px-5 py-3">
                        <ul className="space-y-1">
                          {(anomalies.get(c.id) ?? []).map((a) => (
                            <li key={a.type} className="text-destructive" title={a.message}>
                              {CATEGORIES_ANOMALIES[a.type]}
                            </li>
                          ))}
                        </ul>
                      </td>
                    )}
                    <td className="hidden px-5 py-3 text-right tabular-nums md:table-cell">
                      {fmtNombre(c.tauxTempsTravail)} %
                    </td>
                    <td className="hidden px-5 py-3 text-right whitespace-nowrap tabular-nums lg:table-cell">
                      {fmtNombre(c.soldeCp)} j / {fmtNombre(c.soldeRtt)} j
                    </td>
                    <td className="hidden px-5 py-3 text-muted-foreground xl:table-cell">
                      {manager ? `${manager.prenom} ${manager.nom}` : "—"}
                    </td>
                    {estAdmin && (
                      <td className="px-5 py-3 text-right">
                        {estArchive(c) ? (
                          <div className="flex flex-col items-end gap-1">
                            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium">
                              <Archive className="size-3" /> Archivé
                            </span>
                            <span className="text-xs whitespace-nowrap text-muted-foreground">
                              le {new Date(c.archiveLe!).toLocaleDateString("fr-FR")}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                setAReactiver(c);
                              }}
                            >
                              <RotateCcw /> Réactiver
                            </Button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            title="Retirer le collaborateur des listes actives"
                            aria-label={`Retirer le collaborateur des listes actives : ${c.prenom} ${c.nom}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setARetirer(c);
                            }}
                            className="rounded-full p-1 text-destructive transition-colors hover:bg-destructive/10"
                          >
                            <X className="size-4" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
              {filtres.length === 0 && (
                <tr>
                  <td colSpan={nbColonnes} className="px-5 py-12 text-center text-muted-foreground">
                    {statut === "archives" && collaborateurs.length === 0
                      ? "Aucun collaborateur archivé."
                      : statut === "actifs" && collaborateurs.length === 0
                        ? "Aucun collaborateur actif. Choisissez « Archivés » ou « Tous » dans le filtre Statut."
                        : aCorriger
                      ? "Aucune fiche à corriger ne correspond à ces filtres."
                      : "Aucun collaborateur ne correspond à ces filtres."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Sheet open={!!selection} onOpenChange={(o) => !o && ouvrirFiche(undefined)}>
        <SheetContent className="w-full overflow-y-auto bg-background sm:max-w-md">
          {selection && (
            <FicheCollaborateur
              c={selection}
              manager={parId(selection.idManager)}
              equipe={actifs.filter((x) => x.idManager === selection.id).length}
              aujourdhui={aujourdhui}
              anomalies={anomalies.get(selection.id) ?? []}
              peutModifier={estAdmin && !estArchive(selection)}
            />
          )}
        </SheetContent>
      </Sheet>

      {aRetirer && (
        <ConfirmationRetrait
          c={aRetirer}
          equipe={actifs.filter((x) => x.idManager === aRetirer.id)}
          managersPossibles={actifs.filter((x) => x.id !== aRetirer.id)}
          onFermer={() => setARetirer(null)}
          onRetire={() => {
            if (fiche === aRetirer.id) ouvrirFiche(undefined);
            setARetirer(null);
          }}
        />
      )}

      {aReactiver && <ReactivationDialog c={aReactiver} onFermer={() => setAReactiver(null)} />}
    </div>
  );
}

function FicheCollaborateur({
  c,
  manager,
  equipe,
  aujourdhui,
  anomalies,
  peutModifier,
}: {
  c: Collaborateur;
  manager: Collaborateur | undefined;
  equipe: number;
  aujourdhui: string;
  anomalies: Anomalie[];
  peutModifier: boolean;
}) {
  return (
    <>
      <SheetHeader className="items-start text-left">
        <PersonAvatar name={`${c.prenom} ${c.nom}`} className="size-16 text-xl" />
        <SheetTitle className="mt-3 font-display text-3xl font-medium">
          {c.prenom} {c.nom}
        </SheetTitle>
        <p className="text-muted-foreground">
          {c.intitulePoste} · {libelleService(c.codeService)}
        </p>
        <div className="mt-1 flex flex-wrap gap-2">
          <ContratPill type={c.typeContrat} />
          {estArchive(c) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">
              <Archive className="size-3" /> Archivé le {new Date(c.archiveLe!).toLocaleDateString("fr-FR")}
            </span>
          )}
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">
            {LIBELLES_PROFILS[c.profilAcces]}
          </span>
        </div>
      </SheetHeader>

      <div className="mt-6 space-y-5 px-4 pb-6">
        {anomalies.length > 0 && (
          <section className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive" aria-label="À corriger">
            <p className="flex items-center gap-2 font-medium">
              <AlertTriangle className="size-4" /> À corriger
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {anomalies.map((a) => (
                <li key={a.champ}>{a.message}</li>
              ))}
            </ul>
          </section>
        )}
        {peutModifier && <FormulaireCorrection key={`${c.id}-${c.email}-${c.dateFinContrat}-${c.typeContrat}`} c={c} />}
        <p className="flex items-center gap-2 text-sm">
          <Mail className="size-4 text-muted-foreground" /> {c.email}
        </p>

        <Bloc titre="Contrat">
          <Champ label="Identifiant" valeur={c.id} />
          <Champ label="Classification" valeur={c.niveauClassification || "—"} />
          <Champ label="Embauche" valeur={fmtLongDate(c.dateEmbauche)} />
          <Champ label="Fin de contrat" valeur={c.dateFinContrat ? fmtLongDate(c.dateFinContrat) : "—"} />
          <Champ label="Ancienneté" valeur={anciennete(c.dateEmbauche, aujourdhui)} />
          <Champ label="Temps de travail" valeur={`${fmtNombre(c.tauxTempsTravail)} %`} />
          <Champ
            label="Salaire brut mensuel"
            valeur={c.salaireBrutMensuel === null ? "Non visible avec vos droits" : fmtEuros(c.salaireBrutMensuel)}
          />
        </Bloc>

        <Bloc titre="Formation & compétences">
          <Champ label="Niveau de formation" valeur={c.niveauFormation || "—"} />
          <div className="col-span-2">
            <dt className="text-xs text-muted-foreground">Compétences clés</dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {c.competencesCles.length === 0 && <span className="font-medium">—</span>}
              {c.competencesCles.map((comp) => (
                <span key={comp} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">
                  {comp}
                </span>
              ))}
            </dd>
          </div>
        </Bloc>

        <Bloc titre="Soldes de congés">
          <Champ label="Congés payés" valeur={`${fmtNombre(c.soldeCp)} jours`} />
          <Champ label="RTT" valeur={`${fmtNombre(c.soldeRtt)} jours`} />
        </Bloc>

        <Bloc titre="Organisation">
          <Champ label="Manager" valeur={manager ? `${manager.prenom} ${manager.nom}` : "—"} />
          <Champ label="Équipe encadrée" valeur={equipe > 0 ? `${equipe} personne${equipe > 1 ? "s" : ""}` : "—"} />
          <Champ label="Naissance" valeur={fmtLongDate(c.dateNaissance)} />
          <Champ label="Âge" valeur={`${anneesEntre(c.dateNaissance, aujourdhui)} ans`} />
        </Bloc>
      </div>
    </>
  );
}

function Bloc({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <p className="eyebrow">{titre}</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">{children}</dl>
    </section>
  );
}

function Champ({ label, valeur }: { label: string; valeur: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-medium">{valeur}</dd>
    </div>
  );
}

/** Correction de l'e-mail, du contrat et de la date de fin (administrateur RH). */
function FormulaireCorrection({ c }: { c: Collaborateur }) {
  const modifier = useModifierCollaborateur();
  const [email, setEmail] = useState(c.email);
  const [typeContrat, setTypeContrat] = useState(c.typeContrat);
  const [dateFin, setDateFin] = useState(c.dateFinContrat ?? "");

  function enregistrer(e: FormEvent) {
    e.preventDefault();
    modifier.mutate(
      { id: c.id, email, typeContrat, dateFinContrat: dateFin || null },
      {
        onSuccess: () => toast.success("Fiche mise à jour"),
        onError: (err) => toast.error(err.message),
      },
    );
  }

  return (
    <form onSubmit={enregistrer} className="space-y-3 rounded-xl border border-border bg-card p-4">
      <p className="eyebrow">Modifier la fiche</p>
      <div className="space-y-1.5">
        <Label htmlFor="correction-email">Adresse e-mail</Label>
        <Input id="correction-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="correction-contrat">Contrat</Label>
          <Select value={typeContrat} onValueChange={(v) => setTypeContrat(v as Collaborateur["typeContrat"])}>
            <SelectTrigger id="correction-contrat">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TYPES_CONTRAT.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="correction-fin">Date de fin</Label>
          <Input id="correction-fin" type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} />
        </div>
      </div>
      <Button type="submit" disabled={modifier.isPending}>
        {modifier.isPending ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}

/** Fenêtre de confirmation avant de retirer un collaborateur des listes actives (administrateur RH). */
function ConfirmationRetrait({
  c,
  equipe,
  managersPossibles,
  onFermer,
  onRetire,
}: {
  c: Collaborateur;
  equipe: Collaborateur[];
  managersPossibles: Collaborateur[];
  onFermer: () => void;
  onRetire: () => void;
}) {
  const archiver = useArchiverCollaborateur();
  const [nouveauManager, setNouveauManager] = useState("");
  const manqueManager = equipe.length > 0 && !nouveauManager;

  function confirmer() {
    archiver.mutate(
      { id: c.id, nouveauManager: nouveauManager || null },
      {
        onSuccess: () => {
          toast.success("Collaborateur retiré des listes actives. Historiques conservés.");
          onRetire();
        },
        onError: (err) => toast.error(err.message),
      },
    );
  }

  return (
    <AlertDialog open onOpenChange={(o) => !o && !archiver.isPending && onFermer()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Retirer un collaborateur</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <span className="block">
              Êtes-vous sûr de vouloir retirer {c.prenom} {c.nom} des collaborateurs actifs ?
            </span>
            <span className="block">Cette action retirera ses accès au SIRH.</span>
            <span className="block">Ses historiques seront conservés.</span>
          </AlertDialogDescription>
        </AlertDialogHeader>

        {equipe.length > 0 && (
          <div className="space-y-2 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
            <p className="font-medium">
              {c.prenom} encadre {equipe.length} personne{equipe.length > 1 ? "s" : ""} :
            </p>
            <p className="text-muted-foreground">{equipe.map((x) => `${x.prenom} ${x.nom}`).join(", ")}</p>
            <Label htmlFor="nouveau-manager">Nouveau manager pour cette équipe</Label>
            <Select value={nouveauManager} onValueChange={setNouveauManager}>
              <SelectTrigger id="nouveau-manager" className="bg-card">
                <SelectValue placeholder="Choisir un manager" />
              </SelectTrigger>
              <SelectContent>
                {managersPossibles.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.prenom} {m.nom} ({m.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={archiver.isPending}>Non</AlertDialogCancel>
          <Button variant="destructive" disabled={archiver.isPending || manqueManager} onClick={confirmer}>
            {archiver.isPending ? "Retrait…" : "Oui, retirer"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
