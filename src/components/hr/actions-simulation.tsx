import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { ESPACES_METIER, LIBELLES_ESPACES, type EspaceMetier } from "@/lib/acces/droits";
import { LIBELLES_PROFILS, PROFILS_ACCES, type Collaborateur, type ProfilAcces } from "@/lib/collaborateurs/types";
import { creerCsvCollaborateurs } from "@/lib/collaborateurs/export-csv";
import { telechargerFichier } from "@/lib/telechargement";
import { usePreferencesAffichage } from "./preferences-affichage";
import { PageHeader } from "./page-header";
import type { CompteSimule } from "@/lib/acces/simulation-admin";

export function ExportCsvSimule({ personnes }: { personnes: Collaborateur[] }) {
  const { exploration } = usePreferencesAffichage();
  const [erreur, definirErreur] = useState("");
  if (exploration?.profil !== "RH_ADMIN") return null;
  return <><Button variant="outline" disabled={!personnes.length} onClick={() => {
    void telechargerFichier(new Blob([creerCsvCollaborateurs(personnes)], { type: "text/csv;charset=utf-8" }), "SIMULATION-rheunis-collaborateurs.csv").catch(() => definirErreur("Téléchargement impossible."));
  }}><Download />Exporter CSV</Button>{erreur && <p role="alert" className="text-destructive">{erreur}</p>}</>;
}

export function ChampsDroitsSimules({ profil, espaces, changerProfil, changerEspaces }: { profil: ProfilAcces; espaces: EspaceMetier[]; changerProfil: (profil: ProfilAcces) => void; changerEspaces: (espaces: EspaceMetier[]) => void }) {
  return <div className="space-y-4"><label className="grid gap-2 text-sm">Profil<select aria-label="Profil du compte fictif" className="h-10 max-w-full rounded-md border bg-card px-3" value={profil} onChange={e => changerProfil(e.target.value as ProfilAcces)}>{PROFILS_ACCES.map(p => <option key={p} value={p}>{LIBELLES_PROFILS[p]}</option>)}</select></label><fieldset className="flex flex-wrap gap-3"><legend className="mb-2 text-sm">Espaces métier</legend>{ESPACES_METIER.map(e => <label key={e} className="flex items-center gap-2 text-sm"><Checkbox checked={espaces.includes(e)} onCheckedChange={v => changerEspaces(v === true ? [...espaces, e] : espaces.filter(x => x !== e))} />{LIBELLES_ESPACES[e]}</label>)}</fieldset><p className="text-sm text-muted-foreground">Droits à appliquer : {LIBELLES_PROFILS[profil]} · {espaces.map(e => LIBELLES_ESPACES[e]).join(", ") || "Aucun espace métier"}</p></div>;
}

export function ComptesSimules() {
  const { simulation } = usePreferencesAffichage();
  return <div className="space-y-6"><PageHeader eyebrow="Accès fictifs" title="Comptes & droits" />{simulation.comptes.map(c => <CompteSimulation key={`${c.id}-${c.profil}-${c.espaces.join()}-${c.idCollaborateur}-${c.desactive}`} compte={c} />)}</div>;
}

function CompteSimulation({ compte }: { compte: CompteSimule }) {
  const { simulation, agirSimulation } = usePreferencesAffichage();
  const [profil, changerProfil] = useState(compte.profil);
  const [espaces, changerEspaces] = useState(compte.espaces);
  const [idCollaborateur, relier] = useState(compte.idCollaborateur);
  const [message, definirMessage] = useState("");
  const [erreur, definirErreur] = useState("");
  return <form className="space-y-4 border-y py-5" onSubmit={e => {
    e.preventDefault(); definirErreur("");
    try { agirSimulation({ type: "compte", compte: { ...compte, profil, espaces, idCollaborateur } }); definirMessage("Droits enregistrés dans la simulation."); }
    catch (p) { definirErreur(p instanceof Error ? p.message : "Enregistrement impossible."); }
  }}><p className="break-all font-semibold">{compte.email}</p><p className="text-sm text-muted-foreground">{compte.desactive ? "Compte bloqué · Réactiver depuis l’annuaire" : "Compte actif"}</p><ChampsDroitsSimules profil={profil} espaces={espaces} changerProfil={changerProfil} changerEspaces={changerEspaces} /><label className="grid gap-2 text-sm">Fiche reliée<Input aria-label={`Fiche reliée à ${compte.email}`} value={idCollaborateur} onChange={e => relier(e.target.value)} list="fiches-simulation" /><datalist id="fiches-simulation">{simulation.collaborateurs.filter(p => !p.archiveLe).map(p => <option key={p.id} value={p.id}>{p.prenom} {p.nom}</option>)}</datalist></label>{erreur && <p role="alert" className="text-sm text-destructive">{erreur}</p>}{message && <p role="status" className="text-sm text-success">{message}</p>}<Button type="submit" disabled={compte.desactive}>Enregistrer dans la simulation</Button></form>;
}