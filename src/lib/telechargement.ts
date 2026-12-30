export async function telechargerFichier(fichier: Blob, nom: string) {
  const document = new File([fichier], nom, { type: fichier.type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [document] })) {
    try { await navigator.share({ files: [document], title: nom }); return; }
    catch (erreur) { if (erreur instanceof DOMException && erreur.name === "AbortError") return; }
  }
  const url = URL.createObjectURL(fichier);
  const lien = window.document.createElement("a");
  lien.href = url;
  lien.download = nom;
  window.document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}