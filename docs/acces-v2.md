# Accès et connexion

La configuration Supabase reste celle de PROJET-SIRH. Le dépôt ne contient aucune copie des comptes ou mots de passe de la V2. La gestion des utilisateurs réels dépend des règles de la base et des droits du compte connecté. Le mode « Explorer les profils » utilise des fiches de démonstration.

Les pages protégées sont la vue d’ensemble, l’annuaire, l’import, les comptes et les paramètres. La grille de simulation conserve les règles des autres modules de la V2 en prévision de leur intégration.

## Configuration serveur de référence

Dans la V2, les inscriptions publiques sont fermées côté Auth. Cette option ne se transfère pas par Git. Vérifier également les fournisseurs OAuth et les URL de retour de la cible. Le formulaire de connexion ne propose aucune inscription.

Le SQL ci-dessous est la référence de la V2 pour les invitations de test. Il attribue le rôle RH_ADMIN et tous les espaces aux nouveaux invités. Cette règle ne convient que si chaque nouvel invité doit avoir ces privilèges. Le fichier est documentaire et ne déclenche aucune modification de la base.

```sql
create or replace function public.creer_compte_a_l_inscription()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  invitation boolean := false;
begin
  if tg_op = 'INSERT' then
    insert into public.profiles (id, email) values (new.id, lower(coalesce(new.email, '')))
    on conflict (id) do nothing;
    invitation := new.invited_at is not null;
  else
    -- L'invitation doit avoir créé le compte elle-même : jamais un compte déjà existant, confirmé ou déjà connecté.
    invitation := old.invited_at is null
      and new.invited_at is not null
      and new.email_confirmed_at is null
      and new.last_sign_in_at is null
      and new.invited_at - new.created_at < interval '1 minute';
  end if;

  -- Attribution unique : un compte dont les droits ont été retirés ou qui est bloqué n'est jamais re-promu.
  if invitation
     and not exists (select 1 from public.user_roles where user_id = new.id)
     and exists (select 1 from public.profiles where id = new.id and desactive_le is null) then
    insert into public.user_roles (user_id, role) values (new.id, 'RH_ADMIN')
    on conflict (user_id) do nothing;
    insert into public.espaces_utilisateurs (user_id, espace)
    select new.id, e from unnest(enum_range(null::public.espace_metier)) as e
    on conflict do nothing;
  end if;
  return new;
end $function$;

revoke execute on function public.creer_compte_a_l_inscription() from public, anon, authenticated;

drop trigger if exists sirh_compte_cree on auth.users;
create trigger sirh_compte_cree
  after insert on auth.users
  for each row execute function public.creer_compte_a_l_inscription();

drop trigger if exists sirh_compte_invite on auth.users;
create trigger sirh_compte_invite
  after update of invited_at on auth.users
  for each row
  when (old.invited_at is null and new.invited_at is not null)
  execute function public.creer_compte_a_l_inscription();
```
