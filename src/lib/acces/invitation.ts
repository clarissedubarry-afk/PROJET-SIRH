// Lien d'invitation : la personne invitée arrive connectée mais sans mot de passe.
// On mémorise cette arrivée (le temps de l'onglet) pour lui faire choisir son mot de passe.
// Ce repère ne donne aucun droit : les droits viennent uniquement de la base.

export const CLE_INVITATION = "sirh.invitation-en-cours";

/** Vrai si l'adresse ouverte est celle d'un lien d'invitation. */
export function estLienInvitation(fragment: string): boolean {
  const parametres = new URLSearchParams(fragment.replace(/^#/, ""));
  return parametres.get("type") === "invite" && Boolean(parametres.get("access_token"));
}

export function memoriserArriveeParInvitation(): void {
  if (typeof window === "undefined") return;
  if (estLienInvitation(window.location.hash)) sessionStorage.setItem(CLE_INVITATION, "1");
}
