import { createFileRoute, redirect } from "@tanstack/react-router";
import { APP_NAME } from "@/lib/config";

// La page d'accueil renvoie vers la vue d’ensemble.
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: `Accueil | ${APP_NAME}` },
    { name: "description", content: "Accédez au référentiel des collaborateurs et aux espaces du SIRH." },
    { property: "og:title", content: `Accueil | ${APP_NAME}` },
    { property: "og:description", content: "Le SIRH réunit les collaborateurs et les espaces métier." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  beforeLoad: () => {
    throw redirect({ to: "/vue-ensemble" });
  },
});
