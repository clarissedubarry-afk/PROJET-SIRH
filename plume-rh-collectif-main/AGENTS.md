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
- Recruitment preview routes share the authenticated shell and contain only explicit fictional fixtures; real recruitment records must use Cloud access controls before persistence is added. Why: visual integration must not be mistaken for a completed confidential workflow.
- Shared appearance and profile exploration live in the authenticated shell; exploration replaces content with isolated fictional screens and never overrides session rights or calls Cloud mutations. Why: every account can inspect simulated access without gaining real permissions.
- Simulated CSV imports reuse the pure CSV parser and comparison, merge by identifier in the shared appearance context, and reset on leaving exploration; they never persist files or rows. Why: test creation and updates across simulated pages without changing Cloud data.
- CSV exports serialize already RLS-filtered collaborator data in a pure module and verify the active account role through the store before preparing a browser download. Why: preserve existing access boundaries and keep file delivery compatible with mobile user activation.
- Recruitment offers use authenticated server functions with RLS, session-authored database validation/audit triggers and optimistic modification timestamps; offer forms reuse the collaborator store and pure tested templates. Why: persist announcements without candidate access, forged audit metadata or silent concurrent overwrites.
- Recruitment PowerPoint exports use a server-authorized minimal DTO and a shared pure slide model for browser previews and lazy-loaded PptxGenJS generation. Why: scope manager exports without changing consultation rights, keep private candidate fields out and avoid server filesystem dependencies.
- Simulated admin actions use a pure local state reducer; shared offer and report views receive explicit local adapters, never Cloud callbacks. Why: mirror existing admin workflows without granting real permissions or persisting fictional records.
- Candidacy validation, anomaly categories and movement preparation are pure rules separate from persistence. Why: test candidate-specific requirements without applying employee-contract rules or generating side effects.
- Candidate records and full movement audits are protected by offer-scoped RLS and transactional RPCs; PDF reads use private storage downloads, not signed URLs. Why: prevent cross-manager access and recheck archived/disabled access on every document read.
- Matching uses bounded unpdf extraction, server-authored analyses tied to the current CV, and pure live scoring; professional comparisons use a minimal RLS-filtered projection in the collaborator store. Why: no paid AI, invented evidence or stale criteria scores.
- Notes and contacts are append-only and session-authored; pool changes use RH-only RPCs, expired rows are excluded immediately, and a managed authenticated job records withdrawals and unique RH notifications. Simulation uses separate local reducers. Why: preserve confidentiality and auditability without deleting candidate or employee data.
- Interviews use offer-scoped transactional RPCs, participant locks, Paris-time conversion and pure local templates; answers retain their CV reference and every revision. Why: audit changes, flag conflicts and preserve answers without AI or automatic stage changes.
- Onboarding: one fiche per candidacy via DB trigger, offer-scoped RPC edits, lazy jsPDF on white. Why: no duplicates, audit, printable.
