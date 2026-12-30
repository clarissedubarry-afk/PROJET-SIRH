import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { APP_NAME, ENTREPRISE } from "@/lib/config";

type Mode = "connexion" | "oubli";

/** N'accepte qu'un chemin interne (ex. « /import »), jamais un site extérieur. */
function cheminSur(valeur: string | undefined) {
  if (!valeur || /[\\\x00-\x1f]/u.test(valeur) || !valeur.startsWith("/") || valeur.startsWith("//") || valeur.startsWith("/auth")) return "/vue-ensemble";
  return valeur;
}

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } =>
    typeof search["redirect"] === "string" ? { redirect: search["redirect"] } : {},
  head: () => ({
    meta: [
      { title: `Connexion — ${APP_NAME} SIRH` },
      { name: "description", content: "Connectez-vous au SIRH pour consulter et importer les collaborateurs." },
      { property: "og:title", content: `Connexion — ${APP_NAME} SIRH` },
      { property: "og:description", content: "Accès au SIRH partagé : collaborateurs, GTA, paie et recrutement." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PageConnexion,
});

function PageConnexion() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("connexion");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [messageEnvoye, setMessageEnvoye] = useState<string | null>(null);

  const allerALaSuite = () => {
    navigate({ href: cheminSur(redirect), replace: true });
  };

  async function valider(e: FormEvent) {
    e.preventDefault();
    if (!email) {
      toast.error("Indiquez votre adresse e-mail");
      return;
    }
    setEnvoi(true);
    try {
      if (mode === "connexion") {
        const { error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });
        if (error) throw error;
        allerALaSuite();
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setMessageEnvoye(`Si un compte existe pour ${email}, un lien pour choisir un nouveau mot de passe vient d'être envoyé.`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(
        message.includes("Invalid login credentials")
          ? "E-mail ou mot de passe incorrect"
          : message.includes("Signups not allowed")
            ? "Aucun compte n'existe pour cette adresse. L'accès se fait uniquement sur invitation."
          : message.includes("Email not confirmed")
            ? "Confirmez d'abord votre adresse e-mail (lien reçu par e-mail)"
            : message,
      );
    } finally {
      setEnvoi(false);
    }
  }

  async function connexionExterne(fournisseur: "google" | "lovable") {
    const resultat = await lovable.auth.signInWithOAuth(fournisseur, { redirect_uri: window.location.origin });
    if (resultat.error) {
      toast.error("La connexion n'a pas abouti. L'accès est réservé aux comptes invités par l'administration.");
      return;
    }
    if (resultat.redirected) return;
    allerALaSuite();
  }

  const titres: Record<Mode, string> = {
    connexion: "Se connecter",
    oubli: "Mot de passe oublié",
  };

  return (
    <div data-acces-v2="" className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="font-display text-4xl font-semibold">
            {APP_NAME}
            <span className="text-primary">.</span>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">SIRH partagé · {ENTREPRISE}</p>
        </div>

        <div className="surface p-8">
          <h1 className="font-display text-2xl">{titres[mode]}</h1>
          {mode === "connexion" && (
            <p className="mt-1 text-sm text-muted-foreground">
              Accès réservé aux comptes invités par l'administration.
            </p>
          )}

          {messageEnvoye ? (
            <div className="mt-6 space-y-4">
              <p className="rounded-lg bg-secondary p-4 text-sm">{messageEnvoye}</p>
              <Button variant="outline" className="w-full" onClick={() => { setMessageEnvoye(null); setMode("connexion"); }}>
                Retour à la connexion
              </Button>
            </div>
          ) : (
            <>
              <form onSubmit={valider} className="mt-6 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Adresse e-mail</Label>
                  <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                {mode !== "oubli" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="mot-de-passe">Mot de passe</Label>
                    <Input
                      id="mot-de-passe"
                      type="password"
                      minLength={6}
                      autoComplete="current-password"
                      value={motDePasse}
                      onChange={(e) => setMotDePasse(e.target.value)}
                    />
                  </div>
                )}
                <Button type="submit" className="w-full" disabled={envoi}>
                  {envoi ? "Un instant…" : mode === "oubli" ? "Recevoir le lien" : titres[mode]}
                </Button>
              </form>

              {mode !== "oubli" && (
                <>
                  <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="h-px flex-1 bg-border" /> ou <span className="h-px flex-1 bg-border" />
                  </div>
                  <div className="space-y-2">
                    <Button type="button" variant="outline" className="w-full" onClick={() => void connexionExterne("google")}>
                      <LogoGoogle /> Continuer avec Google
                    </Button>
                    <Button type="button" variant="outline" className="w-full" onClick={() => void connexionExterne("lovable")}>
                      <LovableMark /> Continuer avec Lovable
                    </Button>
                  </div>
                </>
              )}

              <div className="mt-6 flex flex-wrap justify-between gap-2 text-sm">
                {mode === "connexion" ? (
                  <button type="button" className="text-muted-foreground hover:underline" onClick={() => setMode("oubli")}>
                    Mot de passe oublié ?
                  </button>
                ) : (
                  <button type="button" className="text-primary hover:underline" onClick={() => setMode("connexion")}>
                    Retour à la connexion
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function LogoGoogle() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}
