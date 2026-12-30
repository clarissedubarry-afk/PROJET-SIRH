import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { APP_NAME } from "@/lib/config";
import { CLE_INVITATION } from "@/lib/acces/invitation";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: `Nouveau mot de passe — ${APP_NAME} SIRH` },
      { name: "description", content: "Choisissez un nouveau mot de passe pour votre compte SIRH." },
      { property: "og:title", content: `Nouveau mot de passe — ${APP_NAME} SIRH` },
      { property: "og:description", content: "Réinitialisation du mot de passe du SIRH." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageNouveauMotDePasse,
});

function PageNouveauMotDePasse() {
  const navigate = useNavigate();
  const [motDePasse, setMotDePasse] = useState("");
  const [lienValide, setLienValide] = useState(false);
  const [invitation, setInvitation] = useState(false);

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) setLienValide(true);
    // Arrivée par un lien d'invitation : la personne choisit son premier mot de passe.
    if (sessionStorage.getItem(CLE_INVITATION)) {
      void supabase.auth.getSession().then(({ data: session }) => {
        if (!session.session) return;
        setInvitation(true);
        setLienValide(true);
      });
    }
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setLienValide(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function valider(e: FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password: motDePasse });
    if (error) {
      toast.error(error.message);
      return;
    }
    sessionStorage.removeItem(CLE_INVITATION);
    toast.success(invitation ? "Mot de passe enregistré" : "Mot de passe modifié");
    navigate({ to: invitation ? "/vue-ensemble" : "/collaborateurs", replace: true });
  }

  return (
    <div data-acces-v2="" className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="surface w-full max-w-md p-8">
        <h1 className="font-display text-2xl">{invitation ? "Choisissez votre mot de passe" : "Nouveau mot de passe"}</h1>
        {lienValide ? (
          <form onSubmit={valider} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="nouveau">{invitation ? "Mot de passe" : "Nouveau mot de passe"}</Label>
              <Input id="nouveau" type="password" minLength={6} autoComplete="new-password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
            </div>
            <Button type="submit" className="w-full">Enregistrer</Button>
          </form>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            Ouvrez cette page depuis le lien reçu par e-mail (« Mot de passe oublié » sur l'écran de connexion).
          </p>
        )}
      </div>
    </div>
  );
}
