import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/hr/app-shell";
import { supabase } from "@/integrations/supabase/client";

// Toutes les pages de ce dossier demandent d'être connecté.
// La session est gardée dans le navigateur : la vérification se fait donc côté navigateur (ssr: false).
export async function verifierConnexion(href: string) {
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    throw redirect({ to: "/auth", search: { redirect: href } });
  }
  return { utilisateur: data.user };
}
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: ({ location }) => verifierConnexion(location.href),
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});
