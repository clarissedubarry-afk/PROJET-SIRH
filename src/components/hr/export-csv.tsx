import { useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDroits } from "@/lib/acces/session";
import { peutExporterCollaborateurs } from "@/lib/acces/droits";
import { verifierDroitExport } from "@/lib/collaborateurs/store";
import { creerCsvCollaborateurs } from "@/lib/collaborateurs/export-csv";
import { telechargerFichier } from "@/lib/telechargement";
import type { Collaborateur } from "@/lib/collaborateurs/types";

export function ExportCsv({ collaborateurs, perimetre }: { collaborateurs: Collaborateur[]; perimetre: string }) {
  const { droits } = useDroits();
  const [preparation, definirPreparation] = useState(false);
  const [pret, definirPret] = useState<{ liste: Collaborateur[]; fichier: Blob; nom: string } | null>(null);
  if (!peutExporterCollaborateurs(droits)) return null;
  const disponible = pret?.liste === collaborateurs ? pret : null;
  async function preparer() {
    definirPreparation(true);
    try {
      await verifierDroitExport();
      definirPret({ liste: collaborateurs, fichier: new Blob([creerCsvCollaborateurs(collaborateurs)], { type: "text/csv;charset=utf-8" }), nom: `rheunis-collaborateurs-${perimetre}-${new Date().toISOString().slice(0, 10)}.csv` });
    } catch (erreur) { toast.error(erreur instanceof Error ? erreur.message : "Impossible de préparer l’export."); }
    finally { definirPreparation(false); }
  }
  return <Button variant="outline" disabled={preparation || collaborateurs.length === 0} title={`${collaborateurs.length} collaborateurs · ${perimetre}`} onClick={() => {
    if (!disponible) { void preparer(); return; }
    void telechargerFichier(disponible.fichier, disponible.nom).catch(() => toast.error("Impossible de télécharger le CSV."));
  }}>{preparation ? <LoaderCircle className="animate-spin" /> : <Download />}{preparation ? "Préparation…" : disponible ? "Télécharger CSV" : "Exporter CSV"}</Button>;
}