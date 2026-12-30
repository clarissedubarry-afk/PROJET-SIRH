// Fenêtre de réactivation d'un collaborateur archivé (administrateur RH) :
// on vérifie et ajuste les droits du compte relié avant de valider.
import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ESPACES_METIER, LIBELLES_ESPACES, resumeDroits, type EspaceMetier } from "@/lib/acces/droits";
import { useCompteRelie, useReactiverCollaborateur, type CompteRelie } from "@/lib/collaborateurs/store";
import { LIBELLES_PROFILS, PROFILS_ACCES, type Collaborateur, type ProfilAcces } from "@/lib/collaborateurs/types";

export function ReactivationDialog({ c, onFermer }: { c: Collaborateur; onFermer: () => void }) {
  const compte = useCompteRelie(c.id);
  const reactiver = useReactiverCollaborateur();
  const fermer = () => !reactiver.isPending && onFermer();

  return (
    <AlertDialog open onOpenChange={(o) => !o && fermer()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Réactiver un collaborateur</AlertDialogTitle>
          <AlertDialogDescription>
            {c.prenom} {c.nom} ({c.id}) · {c.intitulePoste}. Sa fiche reviendra dans les listes actives, avec ses historiques.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {compte.isLoading && <p className="text-sm text-muted-foreground">Lecture du compte associé…</p>}
        {compte.error && <p className="text-sm text-destructive">Impossible de lire le compte associé : {compte.error.message}</p>}
        {compte.isSuccess && (
          <FormulaireDroits
            key={compte.data?.id ?? "aucun"}
            c={c}
            compte={compte.data}
            enCours={reactiver.isPending}
            onValider={(profil, espaces) =>
              reactiver.mutate(
                { id: c.id, profil, espaces },
                {
                  onSuccess: (r) => {
                    toast.success(
                      r.deja_actif
                        ? `${c.prenom} ${c.nom} était déjà réactivé(e).`
                        : `${c.prenom} ${c.nom} est réactivé(e)${compte.data ? " avec les droits validés" : ""}.`,
                    );
                    onFermer();
                  },
                  onError: (e) => toast.error(e.message),
                },
              )
            }
          />
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}

function FormulaireDroits({
  c,
  compte,
  enCours,
  onValider,
}: {
  c: Collaborateur;
  compte: CompteRelie | null;
  enCours: boolean;
  onValider: (profil: ProfilAcces | null, espaces: EspaceMetier[]) => void;
}) {
  const [profil, setProfil] = useState<ProfilAcces>(compte?.profil ?? c.profilAcces);
  const [espaces, setEspaces] = useState<EspaceMetier[]>(compte?.espaces ?? []);

  return (
    <>
      {compte ? (
        <div className="space-y-4 text-sm">
          <div className="rounded-xl border border-border bg-card p-3">
            <p className="text-xs text-muted-foreground">Compte concerné</p>
            <p className="font-medium">{compte.email}</p>
            <p className="text-xs text-muted-foreground">
              Droits enregistrés : {resumeDroits({ profil: compte.profil, espaces: compte.espaces, idCollaborateur: c.id }, LIBELLES_PROFILS)}
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="reactivation-profil">Profil</Label>
            <Select value={profil} onValueChange={(v) => setProfil(v as ProfilAcces)}>
              <SelectTrigger id="reactivation-profil" className="bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROFILS_ACCES.map((p) => (
                  <SelectItem key={p} value={p}>
                    {LIBELLES_PROFILS[p]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Espaces métier</legend>
            {ESPACES_METIER.map((e) => (
              <div key={e} className="flex items-center gap-2">
                <Checkbox
                  id={`reactivation-${e}`}
                  checked={espaces.includes(e)}
                  onCheckedChange={(v) => setEspaces(v ? [...espaces, e] : espaces.filter((x) => x !== e))}
                />
                <Label htmlFor={`reactivation-${e}`} className="font-normal">
                  {LIBELLES_ESPACES[e]}
                </Label>
              </div>
            ))}
          </fieldset>
          <p className="rounded-xl bg-secondary p-3" aria-label="Récapitulatif">
            Droits qui seront appliqués : <strong>{resumeDroits({ profil, espaces, idCollaborateur: c.id }, LIBELLES_PROFILS)}</strong>. Le
            compte sera débloqué.
          </p>
        </div>
      ) : (
        <p className="rounded-xl bg-secondary p-3 text-sm">
          Aucun compte de connexion n'est associé à cette fiche. Seule la fiche sera réactivée ; un compte pourra ensuite être relié
          depuis « Comptes & droits ».
        </p>
      )}
      <AlertDialogFooter>
        <AlertDialogCancel disabled={enCours}>Annuler</AlertDialogCancel>
        <Button disabled={enCours} onClick={() => onValider(compte ? profil : null, compte ? espaces : [])}>
          {enCours ? "Réactivation…" : "Valider la réactivation"}
        </Button>
      </AlertDialogFooter>
    </>
  );
}
