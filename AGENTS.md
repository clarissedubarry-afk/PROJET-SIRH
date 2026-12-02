<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture du SIRH

- Les règles métier (lecture/validation du CSV, calculs RH) vivent dans `src/lib/**` en fonctions pures testées à côté (`*.test.ts`) ; les pages dans `src/routes/` ne font qu'afficher. Pourquoi : un projet pédagogique doit rester lisible et vérifiable.
- Les données partagées vivent dans Lovable Cloud ; `src/lib/collaborateurs/store.tsx` reste le seul point d'accès, les droits sont appliqués par la base (salaires dans une table séparée, rôles et espaces dans des tables dédiées). Pourquoi : la base est la seule protection fiable.
- Le code et les libellés sont en français (noms de variables compris). Pourquoi : l'utilisatrice apprend et doit pouvoir lire le code.
- Les droits combineront profil d'accès (niveau) et espace métier (module) ; les rôles seront stockés dans une table dédiée, jamais sur le profil.
- Les fiches « À corriger » (e-mail en double, date de fin manquante) sont calculées à partir des données (`src/lib/collaborateurs/anomalies.ts`), jamais stockées. Pourquoi : le signalement disparaît tout seul une fois la fiche corrigée.
- La fiche ouverte et le filtre « À corriger » vivent dans l'adresse (`?fiche=ID&aCorriger=true`). Pourquoi : le bilan d'import peut renvoyer directement vers une fiche.
- Un collaborateur retiré est archivé (`archive_le`), jamais supprimé ; `useCollaborateurs()` ne renvoie que les actifs, `{ inclureArchives: true }` pour les historiques et l'import. Pourquoi : une seule règle réutilisable par GTA, Paie et Recrutement.
- L'archivage passe par la fonction de base `archiver_collaborateur` (tout ou rien) qui bloque le compte relié (`profiles.desactive_le`) ; les fonctions de droits renvoient faux pour un compte bloqué. Pourquoi : le blocage s'applique même à une session déjà ouverte.
- Les anomalies ont un identifiant de catégorie stable (`CATEGORIES_ANOMALIES`). Pourquoi : ajouter une règle sans casser le filtre « Type d'erreur ».
- Les fiches archivées ne sont lisibles que par RH_ADMIN (règle de lecture en base) ; l'annuaire filtre par statut via `src/lib/collaborateurs/statut.ts`, le compteur principal compte les actifs. Pourquoi : la confidentialité des sortants est garantie par la base.
- La réactivation passe par la fonction de base `reactiver_collaborateur` (tout ou rien, rejouable sans effet) qui applique les droits validés et débloque le compte ; archivages et réactivations sont tracés dans `historique_archivage`. L'équipe réaffectée à l'archivage n'est pas rendue. Pourquoi : une seule procédure sûre et auditable.
- Le nom de l'application s'écrit toujours via `APP_NAME` (`src/lib/config.ts`). Pourquoi : un renommage se fait à un seul endroit.
