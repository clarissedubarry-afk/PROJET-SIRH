import { useState } from "react";
import { Search, X, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { collaborateursExplores } from "@/lib/acces/exploration";
import { anomaliesParCollaborateur, CATEGORIES_ANOMALIES, TYPES_ANOMALIES, correspondAuType, type TypeAnomalie } from "@/lib/collaborateurs/anomalies";
import { TYPES_CONTRAT, type Collaborateur, type ProfilAcces } from "@/lib/collaborateurs/types";
import type { Droits, EspaceMetier } from "@/lib/acces/droits";
import { PageHeader } from "./page-header";
import { usePreferencesAffichage } from "./preferences-affichage";
import { ChampsDroitsSimules, ExportCsvSimule } from "./actions-simulation";

export function AnnuaireSimulation({ droits }: { droits: Droits }) {
  const { collaborateursSimules, simulation, agirSimulation } = usePreferencesAffichage();
  const [recherche, definirRecherche] = useState("");
  const [service, definirService] = useState("");
  const [contrat, definirContrat] = useState("");
  const [statut, definirStatut] = useState("actifs");
  const [aCorriger, filtrerAnomalies] = useState(false);
  const [typeAnomalie, choisirType] = useState<TypeAnomalie | null>(null);
  const [idSelection, choisir] = useState<string | null>(null);
  const [action, definirAction] = useState<"archiver" | "reactiver" | null>(null);
  const [email, definirEmail] = useState("");
  const [dateFin, definirDateFin] = useState("");
  const [edition, modifier] = useState(false);
  const [manager, definirManager] = useState("");
  const [profil, definirProfil] = useState<ProfilAcces>("COLLABORATEUR");
  const [espaces, definirEspaces] = useState<EspaceMetier[]>([]);
  const [erreur, definirErreur] = useState("");
  const [message, definirMessage] = useState("");
  const admin = droits.profil === "RH_ADMIN";
  const personnes = collaborateursExplores(collaborateursSimules, droits);
  const anomalies = anomaliesParCollaborateur(personnes);
  const selection = personnes.find(p => p.id === idSelection);
  const compte = simulation.comptes.find(c => c.idCollaborateur === idSelection);
  const equipe = personnes.filter(p => p.idManager === idSelection && !p.archiveLe);
  const filtres = personnes.filter(p => (statut === "tous" || (statut === "archives" ? !!p.archiveLe : !p.archiveLe)) && (!service || p.codeService === service) && (!contrat || p.typeContrat === contrat) && (!aCorriger || correspondAuType(anomalies.get(p.id), typeAnomalie)) && `${p.prenom} ${p.nom} ${p.intitulePoste} ${p.email}`.toLowerCase().includes(recherche.toLowerCase()));
  const ouvrir = (p: Collaborateur, operation: typeof action = null) => {
    choisir(p.id); definirAction(operation); modifier(false); definirErreur(""); definirManager(""); definirEmail(p.email); definirDateFin(p.dateFinContrat ?? "");
    const c = simulation.comptes.find(c => c.idCollaborateur === p.id);
    definirProfil(c?.profil ?? p.profilAcces); definirEspaces(c?.espaces ?? []);
  };
  const fermer = () => { choisir(null); definirAction(null); modifier(false); };
  const executer = () => {
    if (!selection || !admin) return;
    try {
      if (action === "archiver") agirSimulation({ type: "archiver", id: selection.id, nouveauManager: manager });
      else if (action === "reactiver") agirSimulation({ type: "reactiver", id: selection.id, profil, espaces });
      else agirSimulation({ type: "corriger", id: selection.id, email, dateFinContrat: dateFin });
      definirMessage(action === "archiver" ? "Collaborateur archivé dans la simulation." : action === "reactiver" ? "Collaborateur réactivé dans la simulation, avec les droits validés." : "Fiche corrigée dans la simulation."); fermer();
    } catch (p) { definirErreur(p instanceof Error ? p.message : "Modification impossible."); }
  };
  return <div className="space-y-6"><PageHeader eyebrow="Annuaire fictif" title="Collaborateurs" description={`${personnes.filter(p => !p.archiveLe).length} collaborateurs actifs visibles avec ce profil.`} />
    {message && <p role="status" className="text-success">{message}</p>}
    <div className="flex flex-wrap gap-3"><div className="relative min-w-48 flex-1"><Search className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input className="pl-9" aria-label="Rechercher un collaborateur fictif" placeholder="Rechercher un nom, un poste…" value={recherche} onChange={e => definirRecherche(e.target.value)} /></div><select aria-label="Service" className="rounded-md border bg-card px-3 py-2 text-sm" value={service} onChange={e => definirService(e.target.value)}><option value="">Tous les services</option>{[...new Set(personnes.map(p => p.codeService))].sort().map(code => <option key={code}>{code}</option>)}</select><select aria-label="Contrat" className="rounded-md border bg-card px-3 py-2 text-sm" value={contrat} onChange={e => definirContrat(e.target.value)}><option value="">Tous les contrats</option>{TYPES_CONTRAT.map(type => <option key={type}>{type}</option>)}</select>{admin && <select aria-label="Statut" className="rounded-md border bg-card px-3 py-2 text-sm" value={statut} onChange={e => definirStatut(e.target.value)}><option value="actifs">Actifs</option><option value="archives">Archivés</option><option value="tous">Tous</option></select>}<Button variant={aCorriger ? "destructive" : "outline"} aria-pressed={aCorriger} onClick={() => filtrerAnomalies(!aCorriger)}>À corriger</Button>{aCorriger && <select aria-label="Type d’erreur" className="max-w-full rounded-md border bg-card p-2 text-sm" value={typeAnomalie ?? ""} onChange={e => choisirType(e.target.value ? e.target.value as TypeAnomalie : null)}><option value="">Toutes les erreurs</option>{TYPES_ANOMALIES.map(t => <option key={t} value={t}>{CATEGORIES_ANOMALIES[t]}</option>)}</select>}<ExportCsvSimule personnes={filtres} /></div>
    <div className="relative overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm"><thead className="border-y bg-muted text-muted-foreground"><tr>{["Collaborateur", "Service", "Contrat", "Poste", "Fiche", ...(admin ? ["Actions"] : [])].map(titre => <th className="px-3 py-3 font-medium last:text-right" key={titre}>{titre}</th>)}</tr></thead><tbody>{filtres.map(p => <tr className="border-b" key={p.id}><td className="px-3 py-5"><p className="font-semibold">{p.prenom} {p.nom}</p>{p.archiveLe && <p className="mt-1 text-xs text-muted-foreground">Archivé · {new Date(p.archiveLe).toLocaleDateString("fr-FR")}</p>}{anomalies.has(p.id) && <span className="mt-2 inline-block rounded border border-destructive/30 bg-destructive/10 px-2 py-1 text-xs text-destructive">À corriger</span>}</td><td className="px-3">{p.codeService}</td><td className="px-3">{p.typeContrat}</td><td className="px-3">{p.intitulePoste}</td><td className="px-3"><Button variant="link" aria-label={`Consulter ${p.prenom} ${p.nom}`} onClick={() => ouvrir(p)}>Consulter</Button></td>{admin && <td className="px-3 text-right">{p.archiveLe ? <Button variant="outline" onClick={() => ouvrir(p, "reactiver")}>Réactiver</Button> : <Button variant="ghost" size="icon" className="text-destructive" aria-label={`Archiver ${p.prenom} ${p.nom}`} title="Archiver" onClick={() => ouvrir(p, "archiver")}><X /></Button>}</td>}</tr>)}{!filtres.length && <tr><td colSpan={admin ? 6 : 5} className="py-8 text-center text-muted-foreground">Aucun résultat.</td></tr>}</tbody></table></div>
    <Dialog open={!!selection} onOpenChange={v => { if (!v) fermer(); }}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogTitle>{action === "archiver" ? "Archiver un collaborateur" : action === "reactiver" ? "Réactiver un collaborateur" : `${selection?.prenom} ${selection?.nom}`}</DialogTitle><DialogDescription>Fiche fictive · {selection?.prenom} {selection?.nom} · {selection?.intitulePoste}</DialogDescription>{selection && <>
      {action === "archiver" ? <><p className="text-sm">La fiche et ses historiques seront conservés. Le compte associé sera bloqué.</p>{equipe.length > 0 && <label className="grid gap-2 text-sm">Nouveau manager de l’équipe<select aria-label="Nouveau manager de l’équipe" className="rounded-md border bg-card p-2" value={manager} onChange={e => definirManager(e.target.value)}><option value="">Choisir un manager</option>{personnes.filter(p => p.profilAcces === "MANAGER" && !p.archiveLe && p.id !== selection.id && p.idManager !== selection.id).map(p => <option key={p.id} value={p.id}>{p.prenom} {p.nom}</option>)}</select></label>}</> : action === "reactiver" ? compte ? <><p className="break-all text-sm">Compte concerné : {compte.email}</p><ChampsDroitsSimules profil={profil} espaces={espaces} changerProfil={definirProfil} changerEspaces={definirEspaces} /></> : <p className="text-sm">Aucun compte de connexion n’est associé à cette fiche. Seule la fiche sera réactivée.</p> : <><p className="break-all text-sm">{selection.email}</p>{anomalies.get(selection.id)?.map(a => <p key={a.type} className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">À corriger : {a.message}</p>)}<p className="text-sm">Salaire brut mensuel : {selection.salaireBrutMensuel === null ? "Non accessible avec ce profil" : `${selection.salaireBrutMensuel.toLocaleString("fr-FR")} €`}</p>{admin && !selection.archiveLe && (edition ? <><label className="grid gap-2 text-sm">E-mail<Input aria-label="E-mail de la fiche" value={email} onChange={e => definirEmail(e.target.value)} /></label><label className="grid gap-2 text-sm">Date de fin de contrat<Input aria-label="Date de fin de contrat" type="date" value={dateFin} onChange={e => definirDateFin(e.target.value)} /></label></> : <Button variant="outline" onClick={() => modifier(true)}><Pencil />Modifier la fiche</Button>)}{admin && <section className="space-y-2 border-t pt-3"><h3 className="font-semibold">Historique</h3>{simulation.historique.filter(h => h.cible === selection.id).map(h => <p key={h.id} className="text-xs text-muted-foreground">{h.action} · {new Date(h.date).toLocaleString("fr-FR")} · {h.auteur}</p>)}</section>}</>}
      {erreur && <p role="alert" className="text-destructive">{erreur}</p>}<div className="flex flex-wrap justify-end gap-2"><Button variant="outline" onClick={fermer}>{action || edition ? "Annuler" : "Fermer"}</Button>{admin && (action || edition) && <Button variant={action === "archiver" ? "destructive" : "default"} onClick={executer}>{action === "archiver" ? "Confirmer l’archivage" : action === "reactiver" ? "Valider la réactivation" : "Enregistrer la correction"}</Button>}</div>
    </>}</DialogContent></Dialog>
  </div>;
}