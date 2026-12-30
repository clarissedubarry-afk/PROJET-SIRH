// Attribution simulée des accès aux écrans (maquette V46) : quatre onglets, données fictives uniquement.
// Aucun appel à Lovable Cloud : les réglages restent dans ce navigateur et ne changent aucun droit réel.
import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Check, Lock, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  LIBELLES_PROFILS,
  PROFILS_ACCES,
  type Collaborateur,
  type ProfilAcces,
} from "@/lib/collaborateurs/types";
import {
  LIGNES_ACCES,
  ONGLETS_ACCES,
  TESTS_RECETTE,
  accesAutorise,
  droitsPersonne,
  ecransAccessibles,
  specAcces,
  type ConfigAcces,
  type OngletAcces,
} from "@/lib/acces/ecrans-simulation";
import { ComptesSimules } from "./actions-simulation";
import { PageHeader } from "./page-header";
import { usePreferencesAffichage } from "./preferences-affichage";

const champ = "h-10 w-full min-w-0 rounded-md border bg-card px-3 text-sm";
const carte = "rounded-xl border bg-card p-5";
const nomComplet = (p: Collaborateur) => `${p.prenom} ${p.nom}`;
const copie = (c: ConfigAcces): ConfigAcces =>
  Object.fromEntries(Object.entries(c).map(([k, v]) => [k, [...v]]));

function Intro({ etiquette, children }: { etiquette?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-xl border border-l-4 border-l-primary bg-card px-5 py-4 sm:flex-row">
      {etiquette && (
        <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
          {etiquette}
        </span>
      )}
      <p className="max-w-4xl text-sm">{children}</p>
    </div>
  );
}
function Encart({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <aside className="rounded-xl border bg-muted p-5 text-sm">
      <h3 className="font-semibold">{titre}</h3>
      <p className="mt-1 text-muted-foreground">{children}</p>
    </aside>
  );
}
function Pastille({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${ok ? "border-success/40 bg-success/10 text-success" : "border-destructive/40 bg-destructive/10 text-destructive"}`}
    >
      {ok ? <Check className="size-3.5" aria-hidden /> : <X className="size-3.5" aria-hidden />}
      {children}
    </span>
  );
}

export function AccesEcransSimules() {
  const { exploration } = usePreferencesAffichage();
  const [onglet, choisir] = useState<OngletAcces>("Droits par rôle");
  if (exploration?.profil !== "RH_ADMIN")
    return (
      <Encart titre="Accès réservé">
        La configuration des accès est réservée aux administrateurs RH.
      </Encart>
    );
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Simulation · TEST · données fictives"
        title="Gestion des accès"
        description="Configuration simulée des accès aux écrans. Les droits réels des comptes ne sont jamais modifiés."
      />
      <div
        role="tablist"
        aria-label="Gestion des accès"
        className="flex flex-wrap gap-2 border-b pb-3"
      >
        {ONGLETS_ACCES.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={onglet === t}
            onClick={() => choisir(t)}
            className="rounded-lg border px-4 py-2 text-sm aria-selected:bg-primary aria-selected:text-primary-foreground focus-visible:ring-2"
          >
            {t}
          </button>
        ))}
      </div>
      {onglet === "Utilisateurs" ? (
        <Utilisateurs />
      ) : onglet === "Tester les accès" ? (
        <Testeur />
      ) : onglet === "Recette" ? (
        <Recette />
      ) : (
        <DroitsParRole tester={() => choisir("Tester les accès")} />
      )}
    </div>
  );
}

function DroitsParRole({ tester }: { tester: () => void }) {
  const { accesEcrans, enregistrerAccesEcrans } = usePreferencesAffichage();
  const [brouillon, modifier] = useState(() => copie(accesEcrans));
  const [recherche, chercher] = useState("");
  const [groupe, filtrer] = useState("Tous les modules");
  const modifie = JSON.stringify(brouillon) !== JSON.stringify(accesEcrans);
  const lignes = LIGNES_ACCES.filter(
    (l) =>
      (groupe === "Tous les modules" || l.groupe === groupe) &&
      `${l.nom} ${l.perimetre}`.toLowerCase().includes(recherche.toLowerCase()),
  );
  const basculer = (id: string, i: number) => {
    const role = PROFILS_ACCES[i];
    if (!role || specAcces(id, role).verrouille) return;
    modifier((b) => ({ ...b, [id]: (b[id] ?? []).map((v, j) => (j === i ? !v : v)) }));
  };
  return (
    <div className="space-y-5">
      <Intro etiquette="Droits par rôle">
        Activez ou masquez les écrans pour chaque rôle. Les changements s’appliquent après «
        Enregistrer les droits ».
      </Intro>
      <div className="grid gap-4 md:grid-cols-3">
        {PROFILS_ACCES.map((r) => (
          <section key={r} className={carte}>
            <h2 className="font-display text-xl">{LIBELLES_PROFILS[r]}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {r === "RH_ADMIN"
                ? "Configure les accès aux écrans. La gestion des droits reste toujours accessible."
                : r === "MANAGER"
                  ? "Consulte les écrans ouverts par les RH. Les recrutements restent limités à ses annonces."
                  : "Consulte les écrans ouverts par les RH. Son bulletin et ses candidatures restent personnels."}
            </p>
          </section>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid min-w-48 flex-1 gap-1 text-sm">
          Rechercher un écran
          <Input
            type="search"
            value={recherche}
            placeholder="Ex. : calendrier, charte…"
            onChange={(e) => chercher(e.target.value)}
          />
        </label>
        <label className="grid min-w-48 gap-1 text-sm">
          Module
          <select className={champ} value={groupe} onChange={(e) => filtrer(e.target.value)}>
            {["Tous les modules", ...new Set(LIGNES_ACCES.map((l) => l.groupe))].map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b bg-muted text-muted-foreground">
            <tr>
              <th className="w-[40%] px-4 py-3 font-medium">Écran</th>
              {PROFILS_ACCES.map((r) => (
                <th key={r} className="px-4 py-3 font-medium">
                  {LIBELLES_PROFILS[r]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lignes.map((l, n) => (
              <FragmentLigne key={l.id} entete={lignes[n - 1]?.groupe !== l.groupe ? l.groupe : ""}>
                <tr className="border-t align-top">
                  <td className="px-4 py-3">
                    <strong>{l.nom}</strong>
                    <span className="mt-1 block text-xs text-muted-foreground">{l.perimetre}</span>
                  </td>
                  {PROFILS_ACCES.map((r, i) => {
                    const actif = !!brouillon[l.id]?.[i];
                    const spec = specAcces(l.id, r);
                    return (
                      <td key={r} className="px-4 py-3">
                        <div className="flex min-w-[130px] items-center gap-3">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={actif}
                            aria-label={`${l.nom} · ${LIBELLES_PROFILS[r]}`}
                            disabled={spec.verrouille}
                            title={spec.verrouille ? spec.raison : undefined}
                            onClick={() => basculer(l.id, i)}
                            className={`inline-flex h-[26px] w-[42px] shrink-0 items-center rounded-full border p-[3px] transition-colors focus-visible:ring-2 disabled:opacity-80 ${actif ? "border-primary bg-primary" : "border-input bg-border"}`}
                          >
                            <span
                              className={`block size-[18px] rounded-full transition-transform ${actif ? "translate-x-4 bg-primary-foreground" : "bg-card"}`}
                            />
                          </button>
                          <span>{actif ? "Autorisé" : "Masqué"}</span>
                          {spec.verrouille && (
                            <Lock
                              className="size-3.5 text-muted-foreground"
                              aria-label={`Verrouillé : ${spec.raison}`}
                            />
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              </FragmentLigne>
            ))}
            {!lignes.length && (
              <tr>
                <td colSpan={4} className="px-4 py-6">
                  Aucun écran ne correspond à la recherche.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col items-start justify-between gap-4 rounded-xl border bg-card px-5 py-4 sm:flex-row sm:items-center">
        <span role="status" className="text-sm font-medium">
          {modifie ? "Modifications à enregistrer" : "Configuration enregistrée"}
        </span>
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => {
              modifier(copie(accesEcrans));
              toast("Changements non enregistrés annulés.");
            }}
          >
            Annuler les changements
          </Button>
          <Button
            onClick={() => {
              try {
                enregistrerAccesEcrans(brouillon);
                toast.success("Accès aux écrans enregistrés dans ce navigateur.");
              } catch (e) {
                toast.error(e instanceof Error ? e.message : "Enregistrement impossible.");
              }
            }}
          >
            Enregistrer les droits
          </Button>
          <Button variant="outline" onClick={tester}>
            Tester un profil
          </Button>
        </div>
      </div>
      <Encart titre="Limites conservées">
        La charte, les tests de daltonisme, le vivier, les archives et l’administration des droits
        restent réservés aux RH. Le manager reste limité à ses annonces. Les bulletins des managers
        et collaborateurs ainsi que leurs candidatures restent personnels.
      </Encart>
    </div>
  );
}
function FragmentLigne({ entete, children }: { entete: string; children: React.ReactNode }) {
  return (
    <>
      {entete && (
        <tr className="border-t bg-secondary">
          <td colSpan={4} className="px-4 py-2.5 font-bold">
            {entete}
          </td>
        </tr>
      )}
      {children}
    </>
  );
}

function Utilisateurs() {
  const { simulation, comptesDesactives, modifierAccesUtilisateur } = usePreferencesAffichage();
  const [recherche, chercher] = useState("");
  const [role, filtrer] = useState("tous");
  const [page, paginer] = useState(0);
  const [edition, ouvrir] = useState<Collaborateur | null>(null);
  const [saisie, saisir] = useState({
    profil: "COLLABORATEUR" as ProfilAcces,
    idManager: "",
    desactive: false,
  });
  const [erreur, signaler] = useState("");
  const actives = simulation.collaborateurs.filter((p) => !p.archiveLe);
  const lignes = actives.filter(
    (p) =>
      (role === "tous" || p.profilAcces === role) &&
      `${nomComplet(p)} ${p.id} ${p.codeService}`.toLowerCase().includes(recherche.toLowerCase()),
  );
  const taille = 12,
    pages = Math.max(1, Math.ceil(lignes.length / taille)),
    courante = Math.min(page, pages - 1);
  const valider = (e: FormEvent) => {
    e.preventDefault();
    if (!edition) return;
    try {
      modifierAccesUtilisateur(edition.id, {
        profil: saisie.profil,
        idManager: saisie.idManager || null,
        desactive: saisie.desactive,
      });
      ouvrir(null);
      toast.success("Rôle, manager et état du compte mis à jour dans la simulation.");
    } catch (p) {
      signaler(p instanceof Error ? p.message : "Modification impossible.");
    }
  };
  return (
    <div className="space-y-5">
      <Intro>
        Les {actives.length} fiches sont les collaborateurs fictifs de la simulation. Le rôle et le
        rattachement peuvent être modifiés pour vos essais ; tout est effacé en quittant la
        simulation.
      </Intro>
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid min-w-48 flex-1 gap-1 text-sm">
          Rechercher une personne
          <Input
            type="search"
            placeholder="Nom, identifiant ou service"
            value={recherche}
            onChange={(e) => {
              chercher(e.target.value);
              paginer(0);
            }}
          />
        </label>
        <label className="grid min-w-48 gap-1 text-sm">
          Rôle
          <select
            className={champ}
            value={role}
            onChange={(e) => {
              filtrer(e.target.value);
              paginer(0);
            }}
          >
            <option value="tous">Tous les rôles</option>
            {PROFILS_ACCES.map((r) => (
              <option key={r} value={r}>
                {LIBELLES_PROFILS[r]}
              </option>
            ))}
          </select>
        </label>
        <span className="pb-2 text-sm">{lignes.length} résultat(s)</span>
      </div>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b bg-muted text-muted-foreground">
            <tr>
              {["Collaborateur", "Rôle", "Manager direct", "Compte", "Action"].map((t) => (
                <th key={t} className="px-4 py-3 font-medium">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lignes.slice(courante * taille, (courante + 1) * taille).map((p) => {
              const manager = simulation.collaborateurs.find((x) => x.id === p.idManager);
              const inactif = comptesDesactives.includes(p.id);
              return (
                <tr key={p.id} className="border-t">
                  <td className="px-4 py-3">
                    <strong>{nomComplet(p)}</strong>
                    <span className="block text-xs text-muted-foreground">
                      {p.id} · {p.codeService}
                    </span>
                  </td>
                  <td className="px-4 py-3">{LIBELLES_PROFILS[p.profilAcces]}</td>
                  <td className="px-4 py-3">{manager ? nomComplet(manager) : "Aucun"}</td>
                  <td className="px-4 py-3">
                    <Pastille ok={!inactif}>{inactif ? "Désactivé" : "Actif"}</Pastille>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        signaler("");
                        saisir({
                          profil: p.profilAcces,
                          idManager: p.idManager ?? "",
                          desactive: inactif,
                        });
                        ouvrir(p);
                      }}
                    >
                      Modifier les accès
                    </Button>
                  </td>
                </tr>
              );
            })}
            {!lignes.length && (
              <tr>
                <td colSpan={5} className="px-4 py-6">
                  Aucune personne ne correspond.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {courante > 0 && (
          <Button variant="outline" size="sm" onClick={() => paginer(courante - 1)}>
            Page précédente
          </Button>
        )}
        <span>
          Page {courante + 1} / {pages}
        </span>
        {courante + 1 < pages && (
          <Button variant="outline" size="sm" onClick={() => paginer(courante + 1)}>
            Page suivante
          </Button>
        )}
      </div>
      <details className="rounded-xl border p-5">
        <summary className="cursor-pointer font-medium">
          Comptes fictifs et espaces métier de la simulation
        </summary>
        <div className="mt-4">
          <ComptesSimules />
        </div>
      </details>
      <Dialog
        open={!!edition}
        onOpenChange={(v) => {
          if (!v) ouvrir(null);
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogTitle>Accès de {edition ? nomComplet(edition) : ""}</DialogTitle>
          <DialogDescription>
            Changement limité à cette simulation, sur des données fictives.
          </DialogDescription>
          {edition && (
            <form onSubmit={valider} className="space-y-4">
              <label className="grid gap-1 text-sm">
                Rôle
                <select
                  className={champ}
                  value={saisie.profil}
                  onChange={(e) => saisir({ ...saisie, profil: e.target.value as ProfilAcces })}
                >
                  {PROFILS_ACCES.map((r) => (
                    <option key={r} value={r}>
                      {LIBELLES_PROFILS[r]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm">
                Manager direct
                <select
                  className={champ}
                  value={saisie.idManager}
                  onChange={(e) => saisir({ ...saisie, idManager: e.target.value })}
                >
                  <option value="">Aucun</option>
                  {actives
                    .filter(
                      (x) =>
                        x.id !== edition.id &&
                        x.profilAcces !== "COLLABORATEUR" &&
                        !comptesDesactives.includes(x.id),
                    )
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {nomComplet(x)}
                      </option>
                    ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm">
                État du compte
                <select
                  className={champ}
                  value={saisie.desactive ? "off" : "active"}
                  onChange={(e) => saisir({ ...saisie, desactive: e.target.value === "off" })}
                >
                  <option value="active">Actif</option>
                  <option value="off">Désactivé</option>
                </select>
              </label>
              {erreur && (
                <p role="alert" className="text-sm text-destructive">
                  {erreur}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => ouvrir(null)}>
                  Annuler
                </Button>
                <Button type="submit">Enregistrer dans la simulation</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Testeur() {
  const { simulation, accesEcrans, comptesDesactives, explorer } = usePreferencesAffichage();
  const navigate = useNavigate();
  const [role, choisirRole] = useState<ProfilAcces>("RH_ADMIN");
  const [idChoisi, choisirPersonne] = useState("");
  const [ecran, choisirEcran] = useState(LIGNES_ACCES[0]?.id ?? "");
  const [resultat, verifier] = useState<boolean | null>(null);
  const actives = simulation.collaborateurs.filter((p) => !p.archiveLe);
  const membres = actives.filter((p) => p.profilAcces === role);
  const p = membres.find((x) => x.id === idChoisi) ?? membres[0];
  const inactif = !!p && comptesDesactives.includes(p.id);
  const equipe = p ? actives.filter((x) => x.idManager === p.id).length : 0;
  return (
    <div className="space-y-5">
      <Intro>
        Choisissez une personne fictive, consultez les accès prévus puis ouvrez son espace. Le
        sélecteur reste un outil de démonstration ; il ne constitue pas une connexion.
      </Intro>
      <div className="grid gap-4 md:grid-cols-3">
        {PROFILS_ACCES.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={r === role}
            onClick={() => {
              choisirRole(r);
              choisirPersonne("");
              verifier(null);
            }}
            className="flex flex-col items-start gap-3 rounded-xl border bg-card p-5 text-left aria-pressed:bg-secondary aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-foreground focus-visible:ring-2"
          >
            <strong className="font-display text-xl">{LIBELLES_PROFILS[r]}</strong>
            <span className="text-sm">
              {actives.filter((x) => x.profilAcces === r).length} personne(s) fictive(s)
            </span>
          </button>
        ))}
      </div>
      <section className={carte}>
        <label className="grid gap-1 text-sm">
          Personne à tester
          <select
            className={champ}
            value={p?.id ?? ""}
            onChange={(e) => {
              choisirPersonne(e.target.value);
              verifier(null);
            }}
          >
            {membres.map((x) => (
              <option key={x.id} value={x.id}>
                {nomComplet(x)} · {x.id}
                {comptesDesactives.includes(x.id) ? " · Désactivé" : ""}
              </option>
            ))}
          </select>
        </label>
        {p ? (
          <div className="mt-5 space-y-3">
            <p>
              <strong>{nomComplet(p)}</strong>
              <span className="block text-sm text-muted-foreground">{p.intitulePoste}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              {p.profilAcces === "MANAGER"
                ? `${equipe} collaborateur(s) directement rattaché(s) · Bulletin personnel uniquement`
                : p.profilAcces === "COLLABORATEUR"
                  ? "Données personnelles uniquement"
                  : "Toute l’entreprise"}
            </p>
            <Button
              onClick={() => {
                explorer(droitsPersonne(p));
                void navigate({ to: "/vue-ensemble" });
              }}
            >
              Ouvrir son espace
            </Button>
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">Aucune personne fictive n’a ce rôle.</p>
        )}
      </section>
      {p && (
        <>
          <section className={carte}>
            <h2 className="font-display text-xl">Écrans accessibles</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {ecransAccessibles(accesEcrans, p.profilAcces, inactif).map((l) => (
                <Pastille key={l.id} ok>
                  {l.nom}
                </Pastille>
              ))}
              {inactif && <p>Compte désactivé : aucun écran accessible.</p>}
            </div>
          </section>
          <section className={carte}>
            <h2 className="font-display text-xl">Vérifier un écran précis</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Testez aussi un écran normalement masqué. Le résultat vérifie seulement les règles de
              cette simulation.
            </p>
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <label className="grid min-w-48 flex-1 gap-1 text-sm">
                Écran à vérifier
                <select
                  className={champ}
                  value={ecran}
                  onChange={(e) => {
                    choisirEcran(e.target.value);
                    verifier(null);
                  }}
                >
                  {LIGNES_ACCES.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nom}
                    </option>
                  ))}
                </select>
              </label>
              <Button
                onClick={() => {
                  const [m = "", t = ""] = ecran.split(":");
                  verifier(accesAutorise(accesEcrans, m, t, p.profilAcces, inactif));
                }}
              >
                Vérifier cet accès
              </Button>
            </div>
            <p role="status" className="mt-4 min-h-7">
              {resultat !== null && (
                <Pastille ok={resultat}>
                  {resultat
                    ? "Accès autorisé pour cette personne"
                    : "Accès refusé pour cette personne"}
                </Pastille>
              )}
            </p>
          </section>
        </>
      )}
    </div>
  );
}

function Recette() {
  const { recetteAcces, cocherRecetteAcces } = usePreferencesAffichage();
  return (
    <div className="space-y-5">
      <section className={carte}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl">Recette de la gestion des accès</h2>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
            {TESTS_RECETTE.filter((_, i) => recetteAcces[i]).length} / {TESTS_RECETTE.length}{" "}
            vérifiés
          </span>
        </div>
        <div className="mt-4 divide-y">
          {TESTS_RECETTE.map(([titre, detail], i) => (
            <label key={titre} className="flex cursor-pointer items-start gap-3 py-3 text-sm">
              <input
                type="checkbox"
                className="mt-1 size-4 accent-(--primary)"
                checked={!!recetteAcces[i]}
                onChange={(e) => cocherRecetteAcces(i, e.target.checked)}
              />
              <span>
                <strong>{titre}</strong>
                <span className="block text-muted-foreground">{detail}</span>
              </span>
            </label>
          ))}
        </div>
      </section>
      <Encart titre="Limite de la simulation">
        Les permissions sont simulées dans le navigateur, sur des données fictives. Les droits réels
        des comptes restent attribués dans « Comptes & droits » et vérifiés par la base ; rien de ce
        qui est réglé ici ne les modifie.
      </Encart>
    </div>
  );
}
