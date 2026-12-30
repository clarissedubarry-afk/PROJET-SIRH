import { APP_NAME } from "@/lib/config";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { CLE_INVITATION, memoriserArriveeParInvitation } from "@/lib/acces/invitation";

// À lire dès le chargement, avant que la connexion n'efface ces informations de l'adresse.
memoriserArriveeParInvitation();

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page introuvable</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Cette page n'existe pas ou a été déplacée.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Cette page n'a pas pu s'afficher
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Un problème est survenu. Réessayez ou revenez à l'accueil.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Réessayer
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Accueil
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Each content route, / included, sets its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: `${APP_NAME} — SIRH` },
      { name: "description", content: `${APP_NAME}, le SIRH : import des collaborateurs, temps, paie et recrutement.` },
      { name: "author", content: APP_NAME },
      { property: "og:title", content: `${APP_NAME} — SIRH` },
      { property: "og:description", content: `${APP_NAME}, le SIRH : import des collaborateurs, temps, paie et recrutement.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT@9..144,400..700,50&family=Instrument+Sans:wght@400;500;600&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  // Après une mise à jour du site, un ancien onglet peut chercher un morceau de page qui n'existe plus.
  // Dans ce cas, on recharge la page une seule fois pour récupérer la nouvelle version.
  useEffect(() => {
    const surErreur = (e: Event) => {
      if (sessionStorage.getItem("rechargement-version")) return;
      e.preventDefault();
      sessionStorage.setItem("rechargement-version", "1");
      window.location.reload();
    };
    const minuteur = window.setTimeout(() => sessionStorage.removeItem("rechargement-version"), 10000);
    window.addEventListener("vite:preloadError", surErreur);
    return () => {
      window.clearTimeout(minuteur);
      window.removeEventListener("vite:preloadError", surErreur);
    };
  }, []);

  // Arrivée par un lien d'invitation : on demande d'abord de choisir un mot de passe.
  useEffect(() => {
    if (!sessionStorage.getItem(CLE_INVITATION)) return;
    if (window.location.pathname === "/reset-password") return;
    void router.navigate({ to: "/reset-password", replace: true });
  }, [router]);

  // Connexion, déconnexion ou changement de compte : on recharge les pages et les données.
  useEffect(() => {
    let compte: string | null = null;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const suivant = session?.user.id ?? null;
      if (event === "SIGNED_OUT" || (compte && compte !== suivant)) {
        queryClient.clear();
        sessionStorage.removeItem(CLE_INVITATION);
      }
      compte = suivant;
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <Toaster position="bottom-right" />
    </QueryClientProvider>
  );
}
