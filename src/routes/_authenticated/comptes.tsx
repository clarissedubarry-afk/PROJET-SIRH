import { APP_NAME } from "@/lib/config";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/hr/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { ESPACES_METIER, LIBELLES_ESPACES, peutGererLesComptes, type EspaceMetier } from "@/lib/acces/droits";
import { useDroits } from "@/lib/acces/session";
import { LIBELLES_PROFILS, PROFILS_ACCES, type ProfilAcces } from "@/lib/collaborateurs/types";

export const Route = createFileRoute("/_authenticated/comptes")({
  head: () => ({
    meta: [
      { title: `Comptes & droits — ${APP_NAME} SIRH` },
      { name: "description", content: "Attribution contrôlée des profils et espaces métier aux comptes de connexion." },
      { property: "og:title", content: `Comptes & droits — ${APP_NAME} SIRH` },
      { property: "og:description", content: "Gestion des droits d'accès au SIRH partagé." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageComptes,
});

interface Compte {
  id: string;
  email: string;
  idCollaborateur: string;
  profil: ProfilAcces | null;
  espaces: EspaceMetier[];
}

async function chargerComptes(): Promise<Compte[]> {
  const [comptes, roles, espaces] = await Promise.all([
    supabase.from("profiles").select("id, email, id_collaborateur").order("email"),
    supabase.from("user_roles").select("user_id, role"),
    supabase.from("espaces_utilisateurs").select("user_id, espace"),
  ]);
  if (comptes.error) throw comptes.error;
  return comptes.data.map((c) => ({
    id: c.id,
    email: c.email,
    idCollaborateur: c.id_collaborateur ?? "",
    profil: roles.data?.find((r) => r.user_id === c.id)?.role ?? null,
    espaces: (espaces.data ?? []).filter((e) => e.user_id === c.id).map((e) => e.espace),
  }));
}

function PageComptes() {
  const { droits } = useDroits();
  const requete = useQuery({ queryKey: ["comptes"], queryFn: chargerComptes, enabled: peutGererLesComptes(droits) });

  if (!peutGererLesComptes(droits)) {
    return <p className="py-20 text-center text-muted-foreground">Page réservée aux administrateurs RH.</p>;
  }
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Accès"
        title="Comptes & droits"
        description="Un compte de connexion est distinct d'une fiche collaborateur. Seul un administrateur RH attribue un profil, des espaces et relie le compte à une fiche."
      />
      {requete.isLoading && <p className="text-muted-foreground">Chargement…</p>}
      <div className="space-y-3">
        {requete.data?.map((c) => <LigneCompte key={c.id} compte={c} />)}
      </div>
    </div>
  );
}

function LigneCompte({ compte }: { compte: Compte }) {
  const queryClient = useQueryClient();
  const [profil, setProfil] = useState<ProfilAcces>(compte.profil ?? "COLLABORATEUR");
  const [espaces, setEspaces] = useState<EspaceMetier[]>(compte.espaces);
  const [idCollaborateur, setIdCollaborateur] = useState(compte.idCollaborateur);

  const enregistrer = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("attribuer_droits", {
        _user_id: compte.id,
        _profil: profil,
        _espaces: espaces,
        _id_collaborateur: idCollaborateur.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(`Droits enregistrés pour ${compte.email}`);
      void queryClient.invalidateQueries();
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="surface flex flex-wrap items-end gap-4 p-4 text-sm">
      <div className="min-w-48 flex-1">
        <p className="font-medium">{compte.email}</p>
        <p className="text-xs text-muted-foreground">{compte.profil ? LIBELLES_PROFILS[compte.profil] : "Aucun droit attribué"}</p>
      </div>
      <label className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">Profil</span>
        <select className="h-9 rounded-md border border-input bg-card px-2" value={profil} onChange={(e) => setProfil(e.target.value as ProfilAcces)}>
          {PROFILS_ACCES.map((p) => (
            <option key={p} value={p}>{LIBELLES_PROFILS[p]}</option>
          ))}
        </select>
      </label>
      <fieldset className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">Espaces</span>
        <div className="flex gap-3">
          {ESPACES_METIER.map((e) => (
            <label key={e} className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={espaces.includes(e)}
                onChange={(ev) => setEspaces(ev.target.checked ? [...espaces, e] : espaces.filter((x) => x !== e))}
              />
              {LIBELLES_ESPACES[e].split(" ")[0]}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">Fiche reliée (id_collaborateur)</span>
        <Input className="h-9 w-32" value={idCollaborateur} onChange={(e) => setIdCollaborateur(e.target.value)} placeholder="ex. C001" />
      </label>
      <Button onClick={() => enregistrer.mutate()} disabled={enregistrer.isPending}>Enregistrer</Button>
    </div>
  );
}
