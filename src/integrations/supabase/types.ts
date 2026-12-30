export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      absences: {
        Row: {
          annulation_decide_le: string | null
          annulation_decide_par: string | null
          annulation_demandee_le: string | null
          annulation_motif: string
          annulation_motif_refus: string | null
          annulation_statut: string | null
          commentaire: string
          cree_le: string
          cree_par: string | null
          date_debut: string
          date_fin: string
          decide_le: string | null
          decide_par: string | null
          duree: number
          id: string
          id_collaborateur: string
          imputation: Json | null
          modifie_le: string
          modifie_par: string | null
          moment_debut: string
          moment_fin: string
          motif: string
          reserves: string | null
          reserves_le: string | null
          reserves_par: string | null
          statut: string
          type: string
        }
        ComputedFields: never
        Insert: {
          annulation_decide_le?: string | null
          annulation_decide_par?: string | null
          annulation_demandee_le?: string | null
          annulation_motif?: string
          annulation_motif_refus?: string | null
          annulation_statut?: string | null
          commentaire?: string
          cree_le?: string
          cree_par?: string | null
          date_debut: string
          date_fin: string
          decide_le?: string | null
          decide_par?: string | null
          duree?: number
          id?: string
          id_collaborateur: string
          imputation?: Json | null
          modifie_le?: string
          modifie_par?: string | null
          moment_debut: string
          moment_fin: string
          motif?: string
          reserves?: string | null
          reserves_le?: string | null
          reserves_par?: string | null
          statut?: string
          type: string
        }
        Update: {
          annulation_decide_le?: string | null
          annulation_decide_par?: string | null
          annulation_demandee_le?: string | null
          annulation_motif?: string
          annulation_motif_refus?: string | null
          annulation_statut?: string | null
          commentaire?: string
          cree_le?: string
          cree_par?: string | null
          date_debut?: string
          date_fin?: string
          decide_le?: string | null
          decide_par?: string | null
          duree?: number
          id?: string
          id_collaborateur?: string
          imputation?: Json | null
          modifie_le?: string
          modifie_par?: string | null
          moment_debut?: string
          moment_fin?: string
          motif?: string
          reserves?: string | null
          reserves_le?: string | null
          reserves_par?: string | null
          statut?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "absences_annulation_decide_par_fkey"
            columns: ["annulation_decide_par"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "absences_decide_par_fkey"
            columns: ["decide_par"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "absences_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
          {
            foreignKeyName: "absences_type_fkey"
            columns: ["type"]
            isOneToOne: false
            referencedRelation: "types_absence"
            referencedColumns: ["code"]
          },
        ]
      }
      analyses_cv: {
        Row: {
          analyse_le: string
          analyse_par: string
          candidature_id: string
          etat: string
          message: string
          pages: number
          reference_cv: string
          texte: string
        }
        ComputedFields: never
        Insert: {
          analyse_le?: string
          analyse_par: string
          candidature_id: string
          etat?: string
          message?: string
          pages?: number
          reference_cv: string
          texte?: string
        }
        Update: {
          analyse_le?: string
          analyse_par?: string
          candidature_id?: string
          etat?: string
          message?: string
          pages?: number
          reference_cv?: string
          texte?: string
        }
        Relationships: [
          {
            foreignKeyName: "analyses_cv_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: true
            referencedRelation: "candidatures_recrutement"
            referencedColumns: ["id"]
          },
        ]
      }
      candidatures_recrutement: {
        Row: {
          archive_le: string | null
          archive_par: string | null
          cree_le: string
          cree_par: string
          donnees: NonNullable<Json>
          etape: string
          id: string
          lieu_rendez_vous: string
          modifie_le: string
          modifie_par: string
          motif_refus: string
          offre_id: string
          rendez_vous: string | null
        }
        ComputedFields: never
        Insert: {
          archive_le?: string | null
          archive_par?: string | null
          cree_le?: string
          cree_par: string
          donnees?: NonNullable<Json>
          etape?: string
          id?: string
          lieu_rendez_vous?: string
          modifie_le?: string
          modifie_par: string
          motif_refus?: string
          offre_id: string
          rendez_vous?: string | null
        }
        Update: {
          archive_le?: string | null
          archive_par?: string | null
          cree_le?: string
          cree_par?: string
          donnees?: NonNullable<Json>
          etape?: string
          id?: string
          lieu_rendez_vous?: string
          modifie_le?: string
          modifie_par?: string
          motif_refus?: string
          offre_id?: string
          rendez_vous?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "candidatures_recrutement_offre_id_fkey"
            columns: ["offre_id"]
            isOneToOne: false
            referencedRelation: "offres_recrutement"
            referencedColumns: ["id"]
          },
        ]
      }
      collaborateurs: {
        Row: {
          archive_le: string | null
          archive_par: string | null
          code_service: string
          competences_cles: string[]
          cree_le: string
          date_embauche: string
          date_fin_contrat: string | null
          date_naissance: string
          email: string
          id_collaborateur: string
          id_manager: string | null
          intitule_poste: string
          modifie_le: string
          niveau_classification: string
          niveau_formation: string
          nom: string
          prenom: string
          profil_acces: Database["public"]["Enums"]["profil_acces"]
          solde_cp: number
          solde_rtt: number
          taux_temps_travail: number
          type_contrat: Database["public"]["Enums"]["type_contrat"]
        }
        ComputedFields: never
        Insert: {
          archive_le?: string | null
          archive_par?: string | null
          code_service: string
          competences_cles?: string[]
          cree_le?: string
          date_embauche: string
          date_fin_contrat?: string | null
          date_naissance: string
          email: string
          id_collaborateur: string
          id_manager?: string | null
          intitule_poste: string
          modifie_le?: string
          niveau_classification?: string
          niveau_formation?: string
          nom: string
          prenom: string
          profil_acces: Database["public"]["Enums"]["profil_acces"]
          solde_cp?: number
          solde_rtt?: number
          taux_temps_travail: number
          type_contrat: Database["public"]["Enums"]["type_contrat"]
        }
        Update: {
          archive_le?: string | null
          archive_par?: string | null
          code_service?: string
          competences_cles?: string[]
          cree_le?: string
          date_embauche?: string
          date_fin_contrat?: string | null
          date_naissance?: string
          email?: string
          id_collaborateur?: string
          id_manager?: string | null
          intitule_poste?: string
          modifie_le?: string
          niveau_classification?: string
          niveau_formation?: string
          nom?: string
          prenom?: string
          profil_acces?: Database["public"]["Enums"]["profil_acces"]
          solde_cp?: number
          solde_rtt?: number
          taux_temps_travail?: number
          type_contrat?: Database["public"]["Enums"]["type_contrat"]
        }
        Relationships: [
          {
            foreignKeyName: "collaborateurs_code_service_fkey"
            columns: ["code_service"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "collaborateurs_id_manager_fkey"
            columns: ["id_manager"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      compteurs_conges: {
        Row: {
          cet: number
          cp_n: number
          cp_n1: number
          cp_n2: number
          id_collaborateur: string
          modifie_le: string
          modifie_par: string | null
          rtt_n: number
          rtt_n1: number
          rtt_n2: number
        }
        ComputedFields: never
        Insert: {
          cet?: number
          cp_n?: number
          cp_n1?: number
          cp_n2?: number
          id_collaborateur: string
          modifie_le?: string
          modifie_par?: string | null
          rtt_n?: number
          rtt_n1?: number
          rtt_n2?: number
        }
        Update: {
          cet?: number
          cp_n?: number
          cp_n1?: number
          cp_n2?: number
          id_collaborateur?: string
          modifie_le?: string
          modifie_par?: string | null
          rtt_n?: number
          rtt_n1?: number
          rtt_n2?: number
        }
        Relationships: [
          {
            foreignKeyName: "compteurs_conges_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: true
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      contacts_candidatures: {
        Row: {
          auteur: string
          candidature_id: string
          contact_le: string
          description: string
          fait_le: string
          fait_par: string
          id: string
          moyen: string
        }
        ComputedFields: never
        Insert: {
          auteur?: string
          candidature_id: string
          contact_le: string
          description: string
          fait_le?: string
          fait_par: string
          id?: string
          moyen: string
        }
        Update: {
          auteur?: string
          candidature_id?: string
          contact_le?: string
          description?: string
          fait_le?: string
          fait_par?: string
          id?: string
          moyen?: string
        }
        Relationships: [
          {
            foreignKeyName: "contacts_candidatures_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: false
            referencedRelation: "candidatures_recrutement"
            referencedColumns: ["id"]
          },
        ]
      }
      delegations: {
        Row: {
          cree_le: string
          cree_par: string | null
          debut: string
          fin: string
          id: string
          id_delegataire: string
          id_manager: string
        }
        ComputedFields: never
        Insert: {
          cree_le?: string
          cree_par?: string | null
          debut: string
          fin: string
          id?: string
          id_delegataire: string
          id_manager: string
        }
        Update: {
          cree_le?: string
          cree_par?: string | null
          debut?: string
          fin?: string
          id?: string
          id_delegataire?: string
          id_manager?: string
        }
        Relationships: [
          {
            foreignKeyName: "delegations_id_delegataire_fkey"
            columns: ["id_delegataire"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
          {
            foreignKeyName: "delegations_id_manager_fkey"
            columns: ["id_manager"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      delegations_par_defaut: {
        Row: {
          id_delegataire: string
          id_manager: string
          modifie_le: string
          modifie_par: string | null
        }
        ComputedFields: never
        Insert: {
          id_delegataire: string
          id_manager: string
          modifie_le?: string
          modifie_par?: string | null
        }
        Update: {
          id_delegataire?: string
          id_manager?: string
          modifie_le?: string
          modifie_par?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delegations_par_defaut_id_delegataire_fkey"
            columns: ["id_delegataire"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
          {
            foreignKeyName: "delegations_par_defaut_id_manager_fkey"
            columns: ["id_manager"]
            isOneToOne: true
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      documents_collaborateurs: {
        Row: {
          ajoute_le: string
          ajoute_par: string | null
          categorie: string
          chemin: string
          date_document: string
          date_fin_validite: string | null
          date_visite: string | null
          id: string
          id_collaborateur: string
          nom: string
          remarques: string
          taille: number
          type_mime: string
          type_visite: string | null
        }
        ComputedFields: never
        Insert: {
          ajoute_le?: string
          ajoute_par?: string | null
          categorie: string
          chemin: string
          date_document?: string
          date_fin_validite?: string | null
          date_visite?: string | null
          id?: string
          id_collaborateur: string
          nom: string
          remarques?: string
          taille: number
          type_mime?: string
          type_visite?: string | null
        }
        Update: {
          ajoute_le?: string
          ajoute_par?: string | null
          categorie?: string
          chemin?: string
          date_document?: string
          date_fin_validite?: string | null
          date_visite?: string | null
          id?: string
          id_collaborateur?: string
          nom?: string
          remarques?: string
          taille?: number
          type_mime?: string
          type_visite?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_collaborateurs_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      entretiens_recrutement: {
        Row: {
          candidature_id: string
          cree_le: string
          cree_par: string
          debut: string
          duree: number
          id: string
          interlocuteurs: string[]
          lieu: string
          modifie_le: string
          modifie_par: string
          motif_annulation: string
          statut: string
          type: string
        }
        ComputedFields: never
        Insert: {
          candidature_id: string
          cree_le?: string
          cree_par: string
          debut: string
          duree?: number
          id?: string
          interlocuteurs?: string[]
          lieu?: string
          modifie_le?: string
          modifie_par: string
          motif_annulation?: string
          statut?: string
          type: string
        }
        Update: {
          candidature_id?: string
          cree_le?: string
          cree_par?: string
          debut?: string
          duree?: number
          id?: string
          interlocuteurs?: string[]
          lieu?: string
          modifie_le?: string
          modifie_par?: string
          motif_annulation?: string
          statut?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "entretiens_recrutement_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: false
            referencedRelation: "candidatures_recrutement"
            referencedColumns: ["id"]
          },
        ]
      }
      espaces_utilisateurs: {
        Row: {
          attribue_le: string
          attribue_par: string | null
          espace: Database["public"]["Enums"]["espace_metier"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attribue_le?: string
          attribue_par?: string | null
          espace: Database["public"]["Enums"]["espace_metier"]
          user_id: string
        }
        Update: {
          attribue_le?: string
          attribue_par?: string | null
          espace?: Database["public"]["Enums"]["espace_metier"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "espaces_utilisateurs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      evenements_recrutement: {
        Row: {
          cree_le: string
          cree_par: string
          heure_debut: string
          heure_fin: string
          id: string
          id_manager: string | null
          jour: string
          lieu: string
          modifie_le: string
          modifie_par: string
          notes: string
          offre_id: string | null
          titre: string
          type: string
        }
        ComputedFields: never
        Insert: {
          cree_le?: string
          cree_par: string
          heure_debut?: string
          heure_fin?: string
          id?: string
          id_manager?: string | null
          jour: string
          lieu?: string
          modifie_le?: string
          modifie_par: string
          notes?: string
          offre_id?: string | null
          titre: string
          type: string
        }
        Update: {
          cree_le?: string
          cree_par?: string
          heure_debut?: string
          heure_fin?: string
          id?: string
          id_manager?: string | null
          jour?: string
          lieu?: string
          modifie_le?: string
          modifie_par?: string
          notes?: string
          offre_id?: string | null
          titre?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "evenements_recrutement_id_manager_fkey"
            columns: ["id_manager"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
          {
            foreignKeyName: "evenements_recrutement_offre_id_fkey"
            columns: ["offre_id"]
            isOneToOne: false
            referencedRelation: "offres_recrutement"
            referencedColumns: ["id"]
          },
        ]
      }
      feuilles_temps: {
        Row: {
          commentaire: string
          cree_le: string
          decide_le: string | null
          decide_par: string | null
          heures: number[]
          id: string
          id_collaborateur: string
          lundi: string
          modifie_le: string
          modifie_par: string | null
          modifiee_par_manager: boolean
          motif: string
          statut: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string
          cree_le?: string
          decide_le?: string | null
          decide_par?: string | null
          heures: number[]
          id?: string
          id_collaborateur: string
          lundi: string
          modifie_le?: string
          modifie_par?: string | null
          modifiee_par_manager?: boolean
          motif?: string
          statut?: string
        }
        Update: {
          commentaire?: string
          cree_le?: string
          decide_le?: string | null
          decide_par?: string | null
          heures?: number[]
          id?: string
          id_collaborateur?: string
          lundi?: string
          modifie_le?: string
          modifie_par?: string | null
          modifiee_par_manager?: boolean
          motif?: string
          statut?: string
        }
        Relationships: [
          {
            foreignKeyName: "feuilles_temps_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      fiches_entretiens: {
        Row: {
          candidature_id: string
          cree_le: string
          cree_par: string
          date_entretien: string | null
          etat: string
          id: string
          metier: string
          modifie_le: string
          modifie_par: string
          niveau: string
          points_a_approfondir: string
          points_forts: string
          questions: NonNullable<Json>
          reference_cv: string
          suite_proposee: string
          synthese: string
          trame: string
        }
        ComputedFields: never
        Insert: {
          candidature_id: string
          cree_le?: string
          cree_par: string
          date_entretien?: string | null
          etat?: string
          id?: string
          metier: string
          modifie_le?: string
          modifie_par: string
          niveau: string
          points_a_approfondir?: string
          points_forts?: string
          questions?: NonNullable<Json>
          reference_cv?: string
          suite_proposee?: string
          synthese?: string
          trame: string
        }
        Update: {
          candidature_id?: string
          cree_le?: string
          cree_par?: string
          date_entretien?: string | null
          etat?: string
          id?: string
          metier?: string
          modifie_le?: string
          modifie_par?: string
          niveau?: string
          points_a_approfondir?: string
          points_forts?: string
          questions?: NonNullable<Json>
          reference_cv?: string
          suite_proposee?: string
          synthese?: string
          trame?: string
        }
        Relationships: [
          {
            foreignKeyName: "fiches_entretiens_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: false
            referencedRelation: "candidatures_recrutement"
            referencedColumns: ["id"]
          },
        ]
      }
      fiches_onboarding: {
        Row: {
          candidature_id: string
          code_service: string
          cree_le: string
          date_arrivee: string | null
          id_collaborateur: string | null
          id_manager: string
          modifie_le: string
          modifie_par: string | null
          offre_id: string
          origine: string
          rapproche_le: string | null
          rapproche_par: string | null
          rapprochement: string
          taches: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          candidature_id: string
          code_service: string
          cree_le?: string
          date_arrivee?: string | null
          id_collaborateur?: string | null
          id_manager: string
          modifie_le?: string
          modifie_par?: string | null
          offre_id: string
          origine?: string
          rapproche_le?: string | null
          rapproche_par?: string | null
          rapprochement?: string
          taches: NonNullable<Json>
        }
        Update: {
          candidature_id?: string
          code_service?: string
          cree_le?: string
          date_arrivee?: string | null
          id_collaborateur?: string | null
          id_manager?: string
          modifie_le?: string
          modifie_par?: string | null
          offre_id?: string
          origine?: string
          rapproche_le?: string | null
          rapproche_par?: string | null
          rapprochement?: string
          taches?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "fiches_onboarding_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: true
            referencedRelation: "candidatures_recrutement"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fiches_onboarding_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
          {
            foreignKeyName: "fiches_onboarding_offre_id_fkey"
            columns: ["offre_id"]
            isOneToOne: false
            referencedRelation: "offres_recrutement"
            referencedColumns: ["id"]
          },
        ]
      }
      historique_archivage: {
        Row: {
          action: string
          details: NonNullable<Json>
          fait_le: string
          fait_par: string | null
          id: string
          id_collaborateur: string
        }
        ComputedFields: never
        Insert: {
          action: string
          details?: NonNullable<Json>
          fait_le?: string
          fait_par?: string | null
          id?: string
          id_collaborateur: string
        }
        Update: {
          action?: string
          details?: NonNullable<Json>
          fait_le?: string
          fait_par?: string | null
          id?: string
          id_collaborateur?: string
        }
        Relationships: [
          {
            foreignKeyName: "historique_archivage_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      historique_candidatures: {
        Row: {
          action: string
          ancienne_etape: string | null
          auteur: string
          candidature_id: string
          changements: NonNullable<Json>
          fait_le: string
          fait_par: string
          id: string
          motif_refus: string
          nouvelle_etape: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          ancienne_etape?: string | null
          auteur: string
          candidature_id: string
          changements?: NonNullable<Json>
          fait_le?: string
          fait_par: string
          id?: string
          motif_refus?: string
          nouvelle_etape?: string | null
        }
        Update: {
          action?: string
          ancienne_etape?: string | null
          auteur?: string
          candidature_id?: string
          changements?: NonNullable<Json>
          fait_le?: string
          fait_par?: string
          id?: string
          motif_refus?: string
          nouvelle_etape?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historique_candidatures_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: false
            referencedRelation: "candidatures_recrutement"
            referencedColumns: ["id"]
          },
        ]
      }
      historique_dossiers: {
        Row: {
          champs_modifies: string[]
          id: string
          id_collaborateur: string
          modifie_le: string
          modifie_par: string | null
          origine: string
          version_precedente: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          champs_modifies?: string[]
          id?: string
          id_collaborateur: string
          modifie_le?: string
          modifie_par?: string | null
          origine: string
          version_precedente: NonNullable<Json>
        }
        Update: {
          champs_modifies?: string[]
          id?: string
          id_collaborateur?: string
          modifie_le?: string
          modifie_par?: string | null
          origine?: string
          version_precedente?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "historique_dossiers_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      historique_entretiens: {
        Row: {
          action: string
          apres: NonNullable<Json>
          auteur: string
          avant: NonNullable<Json>
          candidature_id: string
          entretien_id: string | null
          fait_le: string
          fait_par: string
          fiche_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          apres?: NonNullable<Json>
          auteur: string
          avant?: NonNullable<Json>
          candidature_id: string
          entretien_id?: string | null
          fait_le?: string
          fait_par: string
          fiche_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          apres?: NonNullable<Json>
          auteur?: string
          avant?: NonNullable<Json>
          candidature_id?: string
          entretien_id?: string | null
          fait_le?: string
          fait_par?: string
          fiche_id?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "historique_entretiens_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: false
            referencedRelation: "candidatures_recrutement"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historique_entretiens_entretien_id_fkey"
            columns: ["entretien_id"]
            isOneToOne: false
            referencedRelation: "entretiens_recrutement"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historique_entretiens_fiche_id_fkey"
            columns: ["fiche_id"]
            isOneToOne: false
            referencedRelation: "fiches_entretiens"
            referencedColumns: ["id"]
          },
        ]
      }
      historique_heures: {
        Row: {
          action: string
          apres: number[]
          avant: number[] | null
          id: string
          id_collaborateur: string
          id_feuille: string
          le: string
          lundi: string
          motif: string
          par: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          apres: number[]
          avant?: number[] | null
          id?: string
          id_collaborateur: string
          id_feuille: string
          le?: string
          lundi: string
          motif?: string
          par?: string | null
        }
        Update: {
          action?: string
          apres?: number[]
          avant?: number[] | null
          id?: string
          id_collaborateur?: string
          id_feuille?: string
          le?: string
          lundi?: string
          motif?: string
          par?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historique_heures_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
          {
            foreignKeyName: "historique_heures_id_feuille_fkey"
            columns: ["id_feuille"]
            isOneToOne: false
            referencedRelation: "feuilles_temps"
            referencedColumns: ["id"]
          },
        ]
      }
      historique_offres: {
        Row: {
          action: string
          changements: NonNullable<Json>
          fait_le: string
          fait_par: string
          id: string
          offre_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          changements?: NonNullable<Json>
          fait_le?: string
          fait_par: string
          id?: string
          offre_id: string
        }
        Update: {
          action?: string
          changements?: NonNullable<Json>
          fait_le?: string
          fait_par?: string
          id?: string
          offre_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "historique_offres_offre_id_fkey"
            columns: ["offre_id"]
            isOneToOne: false
            referencedRelation: "offres_recrutement"
            referencedColumns: ["id"]
          },
        ]
      }
      historique_onboarding: {
        Row: {
          apres: NonNullable<Json>
          auteur: string
          avant: NonNullable<Json>
          candidature_id: string
          fait_le: string
          fait_par: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          apres: NonNullable<Json>
          auteur?: string
          avant: NonNullable<Json>
          candidature_id: string
          fait_le?: string
          fait_par?: string | null
          id?: string
        }
        Update: {
          apres?: NonNullable<Json>
          auteur?: string
          avant?: NonNullable<Json>
          candidature_id?: string
          fait_le?: string
          fait_par?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "historique_onboarding_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: false
            referencedRelation: "fiches_onboarding"
            referencedColumns: ["candidature_id"]
          },
        ]
      }
      journal_compteurs: {
        Row: {
          apres: number
          avant: number
          compteur: string
          id: string
          id_collaborateur: string
          le: string
          origine: string
          par: string | null
          periode: string | null
          reference: string
        }
        ComputedFields: never
        Insert: {
          apres: number
          avant: number
          compteur: string
          id?: string
          id_collaborateur: string
          le?: string
          origine: string
          par?: string | null
          periode?: string | null
          reference?: string
        }
        Update: {
          apres?: number
          avant?: number
          compteur?: string
          id?: string
          id_collaborateur?: string
          le?: string
          origine?: string
          par?: string | null
          periode?: string | null
          reference?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_compteurs_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      notes_candidatures: {
        Row: {
          auteur: string
          candidature_id: string
          contenu: string
          fait_le: string
          fait_par: string
          id: string
        }
        ComputedFields: never
        Insert: {
          auteur?: string
          candidature_id: string
          contenu: string
          fait_le?: string
          fait_par: string
          id?: string
        }
        Update: {
          auteur?: string
          candidature_id?: string
          contenu?: string
          fait_le?: string
          fait_par?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_candidatures_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: false
            referencedRelation: "candidatures_recrutement"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications_gta: {
        Row: {
          cle: string
          id: string
          lue_le: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cle: string
          id?: string
          lue_le?: string
          user_id: string
        }
        Update: {
          cle?: string
          id?: string
          lue_le?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_gta_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications_vivier: {
        Row: {
          candidature_id: string
          echeance: string
          fait_le: string
          id: string
        }
        ComputedFields: never
        Insert: {
          candidature_id: string
          echeance: string
          fait_le?: string
          id?: string
        }
        Update: {
          candidature_id?: string
          echeance?: string
          fait_le?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_vivier_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: false
            referencedRelation: "candidatures_recrutement"
            referencedColumns: ["id"]
          },
        ]
      }
      offres_recrutement: {
        Row: {
          avantages: string
          classification_cible: string
          code_service: string
          competences_cles: string
          cree_le: string
          cree_par: string
          date_cloture: string | null
          date_publication: string | null
          description: string
          domaines_etudes: string
          duree: string
          experience: string
          id: string
          id_manager: string
          id_poste_source: string
          intitule: string
          localisation: string
          logiciels: string
          modifie_le: string
          modifie_par: string
          niveau_etudes: string
          organisation_travail: string
          particularites: string
          ponderations_matching: NonNullable<Json>
          poste_cible: string
          profil_recherche: string
          remuneration: string
          rythme: string
          savoir_etre: string
          statut: string
          type_contrat: Database["public"]["Enums"]["type_contrat"]
        }
        ComputedFields: never
        Insert: {
          avantages?: string
          classification_cible?: string
          code_service: string
          competences_cles?: string
          cree_le?: string
          cree_par: string
          date_cloture?: string | null
          date_publication?: string | null
          description?: string
          domaines_etudes?: string
          duree?: string
          experience?: string
          id?: string
          id_manager: string
          id_poste_source: string
          intitule: string
          localisation?: string
          logiciels?: string
          modifie_le?: string
          modifie_par: string
          niveau_etudes?: string
          organisation_travail?: string
          particularites?: string
          ponderations_matching?: NonNullable<Json>
          poste_cible?: string
          profil_recherche?: string
          remuneration?: string
          rythme?: string
          savoir_etre?: string
          statut?: string
          type_contrat?: Database["public"]["Enums"]["type_contrat"]
        }
        Update: {
          avantages?: string
          classification_cible?: string
          code_service?: string
          competences_cles?: string
          cree_le?: string
          cree_par?: string
          date_cloture?: string | null
          date_publication?: string | null
          description?: string
          domaines_etudes?: string
          duree?: string
          experience?: string
          id?: string
          id_manager?: string
          id_poste_source?: string
          intitule?: string
          localisation?: string
          logiciels?: string
          modifie_le?: string
          modifie_par?: string
          niveau_etudes?: string
          organisation_travail?: string
          particularites?: string
          ponderations_matching?: NonNullable<Json>
          poste_cible?: string
          profil_recherche?: string
          remuneration?: string
          rythme?: string
          savoir_etre?: string
          statut?: string
          type_contrat?: Database["public"]["Enums"]["type_contrat"]
        }
        Relationships: [
          {
            foreignKeyName: "offres_recrutement_code_service_fkey"
            columns: ["code_service"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "offres_recrutement_id_manager_fkey"
            columns: ["id_manager"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
          {
            foreignKeyName: "offres_recrutement_id_poste_source_fkey"
            columns: ["id_poste_source"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      paie_bulletins: {
        Row: {
          calcule_le: string
          contenu: NonNullable<Json>
          id_collaborateur: string
          periode: string
        }
        ComputedFields: never
        Insert: {
          calcule_le?: string
          contenu: NonNullable<Json>
          id_collaborateur: string
          periode: string
        }
        Update: {
          calcule_le?: string
          contenu?: NonNullable<Json>
          id_collaborateur?: string
          periode?: string
        }
        Relationships: [
          {
            foreignKeyName: "paie_bulletins_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
          {
            foreignKeyName: "paie_bulletins_periode_fkey"
            columns: ["periode"]
            isOneToOne: false
            referencedRelation: "paie_periodes"
            referencedColumns: ["code"]
          },
        ]
      }
      paie_dossiers: {
        Row: {
          id_collaborateur: string
          modifie_le: string
          reglages: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id_collaborateur: string
          modifie_le?: string
          reglages?: NonNullable<Json>
        }
        Update: {
          id_collaborateur?: string
          modifie_le?: string
          reglages?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "paie_dossiers_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: true
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      paie_parametres: {
        Row: {
          id: boolean
          modifie_le: string
          modifie_par: string | null
          parametres: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          modifie_le?: string
          modifie_par?: string | null
          parametres?: NonNullable<Json>
        }
        Update: {
          id?: boolean
          modifie_le?: string
          modifie_par?: string | null
          parametres?: NonNullable<Json>
        }
        Relationships: []
      }
      paie_periodes: {
        Row: {
          code: string
          demo: boolean
          ouverte_le: string
          statut: string
          validee_le: string | null
          validee_par: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          demo?: boolean
          ouverte_le?: string
          statut?: string
          validee_le?: string | null
          validee_par?: string | null
        }
        Update: {
          code?: string
          demo?: boolean
          ouverte_le?: string
          statut?: string
          validee_le?: string | null
          validee_par?: string | null
        }
        Relationships: []
      }
      paie_variables: {
        Row: {
          absence_depuis_gta: boolean
          heures_depuis_gta: boolean
          heures_sup: number
          id_collaborateur: string
          jours_absence: number
          modifie_le: string
          periode: string
          prime_libelle: string
          prime_montant: number
          taux_majoration: number
        }
        ComputedFields: never
        Insert: {
          absence_depuis_gta?: boolean
          heures_depuis_gta?: boolean
          heures_sup?: number
          id_collaborateur: string
          jours_absence?: number
          modifie_le?: string
          periode: string
          prime_libelle?: string
          prime_montant?: number
          taux_majoration?: number
        }
        Update: {
          absence_depuis_gta?: boolean
          heures_depuis_gta?: boolean
          heures_sup?: number
          id_collaborateur?: string
          jours_absence?: number
          modifie_le?: string
          periode?: string
          prime_libelle?: string
          prime_montant?: number
          taux_majoration?: number
        }
        Relationships: [
          {
            foreignKeyName: "paie_variables_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: false
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
          {
            foreignKeyName: "paie_variables_periode_fkey"
            columns: ["periode"]
            isOneToOne: false
            referencedRelation: "paie_periodes"
            referencedColumns: ["code"]
          },
        ]
      }
      parametres_calendrier: {
        Row: {
          annee: number
          feries_travailles: string[]
          jours_chomes: NonNullable<Json>
          modifie_le: string
          modifie_par: string | null
          solidarite: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          annee: number
          feries_travailles?: string[]
          jours_chomes?: NonNullable<Json>
          modifie_le?: string
          modifie_par?: string | null
          solidarite?: NonNullable<Json>
        }
        Update: {
          annee?: number
          feries_travailles?: string[]
          jours_chomes?: NonNullable<Json>
          modifie_le?: string
          modifie_par?: string | null
          solidarite?: NonNullable<Json>
        }
        Relationships: []
      }
      parametres_paie: {
        Row: {
          codes: NonNullable<Json>
          id: boolean
          modifie_le: string
          modifie_par: string | null
          types_temps_effectif: string[]
        }
        ComputedFields: never
        Insert: {
          codes?: NonNullable<Json>
          id?: boolean
          modifie_le?: string
          modifie_par?: string | null
          types_temps_effectif?: string[]
        }
        Update: {
          codes?: NonNullable<Json>
          id?: boolean
          modifie_le?: string
          modifie_par?: string | null
          types_temps_effectif?: string[]
        }
        Relationships: []
      }
      periodes_paie: {
        Row: {
          cloturee_le: string | null
          cloturee_par: string | null
          mois: string
        }
        ComputedFields: never
        Insert: {
          cloturee_le?: string | null
          cloturee_par?: string | null
          mois: string
        }
        Update: {
          cloturee_le?: string | null
          cloturee_par?: string | null
          mois?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          cree_le: string
          desactive_le: string | null
          email: string
          id: string
          id_collaborateur: string | null
        }
        ComputedFields: never
        Insert: {
          cree_le?: string
          desactive_le?: string | null
          email: string
          id: string
          id_collaborateur?: string | null
        }
        Update: {
          cree_le?: string
          desactive_le?: string | null
          email?: string
          id?: string
          id_collaborateur?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: true
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      programmations_visites_medicales: {
        Row: {
          date_prevue: string | null
          id_collaborateur: string
          modifie_le: string
          modifie_par: string | null
          programmee: boolean
        }
        ComputedFields: never
        Insert: {
          date_prevue?: string | null
          id_collaborateur: string
          modifie_le?: string
          modifie_par?: string | null
          programmee?: boolean
        }
        Update: {
          date_prevue?: string | null
          id_collaborateur?: string
          modifie_le?: string
          modifie_par?: string | null
          programmee?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "programmations_visites_medicales_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: true
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      remunerations: {
        Row: {
          id_collaborateur: string
          modifie_le: string
          salaire_brut_mensuel: number
        }
        ComputedFields: never
        Insert: {
          id_collaborateur: string
          modifie_le?: string
          salaire_brut_mensuel: number
        }
        Update: {
          id_collaborateur?: string
          modifie_le?: string
          salaire_brut_mensuel?: number
        }
        Relationships: [
          {
            foreignKeyName: "remunerations_id_collaborateur_fkey"
            columns: ["id_collaborateur"]
            isOneToOne: true
            referencedRelation: "collaborateurs"
            referencedColumns: ["id_collaborateur"]
          },
        ]
      }
      services: {
        Row: {
          code: string
          cree_le: string
          libelle: string
        }
        ComputedFields: never
        Insert: {
          code: string
          cree_le?: string
          libelle: string
        }
        Update: {
          code?: string
          cree_le?: string
          libelle?: string
        }
        Relationships: []
      }
      types_absence: {
        Row: {
          abreviation: string
          categorie: string
          code: string
          couleur: string
          duree_legale: Json | null
          est_absence: boolean
          justificatif: string
          libelle: string
          non_refusable: string
          ordre: number
          reference: string
          remuneration: string
          source: string
        }
        ComputedFields: never
        Insert: {
          abreviation: string
          categorie: string
          code: string
          couleur: string
          duree_legale?: Json | null
          est_absence?: boolean
          justificatif?: string
          libelle: string
          non_refusable?: string
          ordre?: number
          reference?: string
          remuneration: string
          source?: string
        }
        Update: {
          abreviation?: string
          categorie?: string
          code?: string
          couleur?: string
          duree_legale?: Json | null
          est_absence?: boolean
          justificatif?: string
          libelle?: string
          non_refusable?: string
          ordre?: number
          reference?: string
          remuneration?: string
          source?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          attribue_le: string
          attribue_par: string | null
          id: string
          role: Database["public"]["Enums"]["profil_acces"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attribue_le?: string
          attribue_par?: string | null
          id?: string
          role: Database["public"]["Enums"]["profil_acces"]
          user_id: string
        }
        Update: {
          attribue_le?: string
          attribue_par?: string | null
          id?: string
          role?: Database["public"]["Enums"]["profil_acces"]
          user_id?: string
        }
        Relationships: []
      }
      viviers_candidatures: {
        Row: {
          candidature_id: string
          conserve_le: string
          conserve_par: string
          dernier_contact: string
          echeance: string
          motif_retrait: string
          retrait_le: string | null
        }
        ComputedFields: never
        Insert: {
          candidature_id: string
          conserve_le?: string
          conserve_par: string
          dernier_contact: string
          echeance: string
          motif_retrait?: string
          retrait_le?: string | null
        }
        Update: {
          candidature_id?: string
          conserve_le?: string
          conserve_par?: string
          dernier_contact?: string
          echeance?: string
          motif_retrait?: string
          retrait_le?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "viviers_candidatures_candidature_id_fkey"
            columns: ["candidature_id"]
            isOneToOne: true
            referencedRelation: "candidatures_recrutement"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      a_espace: {
        Args: {
          _espace: Database["public"]["Enums"]["espace_metier"]
          _user_id: string
        }
        Returns: boolean
      }
      absences_collegues: {
        Args: { _debut: string; _fin: string }
        Returns: {
          date_debut: string
          date_fin: string
          en_attente: boolean
          id: string
          id_collaborateur: string
          moment_debut: string
          moment_fin: string
          teletravail: boolean
        }[]
      }
      absences_equipe: {
        Args: { _debut: string; _fin: string }
        Returns: {
          annulation_demandee_le: string
          annulation_motif: string
          annulation_statut: string
          date_debut: string
          date_fin: string
          duree: number
          id: string
          id_collaborateur: string
          modifie_le: string
          moment_debut: string
          moment_fin: string
          reserve_rh: boolean
          statut: string
          type_affiche: string
        }[]
      }
      acces_cv_candidature: {
        Args: { _chemin: string; _lecture: boolean }
        Returns: boolean
      }
      agir_candidature: {
        Args: {
          _donnees?: Json
          _etape?: string
          _id: string
          _lieu?: string
          _motif?: string
          _operation: string
          _rendez_vous?: string
          _revision?: string
        }
        Returns: string
      }
      agir_vivier: {
        Args: { _conserver: boolean; _id: string }
        Returns: undefined
      }
      ajuster_compteur: {
        Args: {
          _compteur: string
          _id_collaborateur: string
          _motif: string
          _periode: string
          _valeur: number
        }
        Returns: undefined
      }
      annuler_absence: {
        Args: { _id: string; _motif: string }
        Returns: undefined
      }
      appelant_peut_interroger: { Args: { _user_id: string }; Returns: boolean }
      archiver_collaborateur: {
        Args: { _id: string; _nouveau_manager?: string }
        Returns: Json
      }
      attribuer_droits: {
        Args: {
          _espaces: Database["public"]["Enums"]["espace_metier"][]
          _id_collaborateur: string
          _profil: Database["public"]["Enums"]["profil_acces"]
          _user_id: string
        }
        Returns: undefined
      }
      calcul_feuille: {
        Args: { _heures: number[]; _id_collaborateur: string; _lundi: string }
        Returns: Json
      }
      cloturer_periode_paie: {
        Args: { _cloturer: boolean; _mois: string }
        Returns: undefined
      }
      collaborateur_du_compte: { Args: { _user_id: string }; Returns: string }
      compte_actif: { Args: { _user_id: string }; Returns: boolean }
      corrections_paie_gta: {
        Args: Record<PropertyKey, never>
        Returns: {
          date_debut: string
          date_fin: string
          id: string
          id_collaborateur: string
          modifie_le: string
          mois: string
          statut: string
          type: string
        }[]
      }
      creer_delegation: {
        Args: {
          _debut: string
          _fin: string
          _id_delegataire: string
          _id_manager: string
        }
        Returns: string
      }
      cv_candidature_non_reference: {
        Args: { _chemin: string }
        Returns: boolean
      }
      cv_de_ma_candidature: { Args: { _chemin: string }; Returns: boolean }
      decider_absence: {
        Args: {
          _id: string
          _motif: string
          _reserves?: string
          _revision: string
          _valider: boolean
        }
        Returns: undefined
      }
      decider_annulation_absence: {
        Args: {
          _accepter: boolean
          _id: string
          _motif: string
          _revision: string
        }
        Returns: undefined
      }
      decider_feuille: {
        Args: {
          _decision: string
          _heures: number[]
          _id_collaborateur: string
          _lundi: string
          _motif: string
          _revision: string
        }
        Returns: undefined
      }
      definir_delegation_par_defaut: {
        Args: { _id_delegataire: string; _id_manager: string }
        Returns: undefined
      }
      demander_annulation_absence: {
        Args: { _id: string; _motif: string }
        Returns: undefined
      }
      enregistrer_absence: {
        Args: {
          _commentaire: string
          _date_debut: string
          _date_fin: string
          _envoyer: boolean
          _id: string
          _moment_debut: string
          _moment_fin: string
          _type: string
        }
        Returns: string
      }
      enregistrer_analyse_cv: {
        Args: {
          _auteur: string
          _etat: string
          _id: string
          _message: string
          _pages: number
          _reference: string
          _revision: string
          _texte: string
        }
        Returns: undefined
      }
      enregistrer_feuille: {
        Args: {
          _commentaire: string
          _envoyer: boolean
          _heures: number[]
          _lundi: string
        }
        Returns: string
      }
      enregistrer_fiche_entretien: {
        Args: {
          _candidature: string
          _donnees: Json
          _id: string
          _revision: string
        }
        Returns: string
      }
      enregistrer_parametres_calendrier: {
        Args: {
          _annee: number
          _feries_travailles: string[]
          _jours_chomes: Json
          _solidarite: Json
        }
        Returns: undefined
      }
      enregistrer_parametres_paie: {
        Args: { _codes: Json; _types_temps_effectif: string[] }
        Returns: undefined
      }
      feuilles_equipe: {
        Args: { _debut: string; _fin: string }
        Returns: {
          commentaire: string
          decide_le: string
          decide_par: string
          heures: number[]
          id: string
          id_collaborateur: string
          lundi: string
          modifie_le: string
          modifiee_par_manager: boolean
          motif: string
          statut: string
        }[]
      }
      gta_acces_compte: { Args: { _user_id: string }; Returns: boolean }
      gta_calcul_semaine: {
        Args: { _heures: number[]; _id_collaborateur: string; _lundi: string }
        Returns: {
          alertes: string[]
          assimile: number
          contractuel: number
          effectif: number
          heures_comp: number
          heures_sup: number
          travaille: number
        }[]
      }
      gta_delegue_pour: {
        Args: { _id_collaborateur: string; _user_id: string }
        Returns: boolean
      }
      gta_duree_absence: {
        Args: {
          _debut: string
          _fin: string
          _moment_debut: string
          _moment_fin: string
        }
        Returns: number
      }
      gta_est_sous_responsabilite: {
        Args: { _id_collaborateur: string; _manager_id: string }
        Returns: boolean
      }
      gta_heures_sup_annee: {
        Args: { _annee: number; _id_collaborateur: string }
        Returns: number
      }
      gta_imputer_absence: {
        Args: { _id: string; _par: string }
        Returns: Json
      }
      gta_jour_ouvre: { Args: { _jour: string }; Returns: boolean }
      gta_mois_clos: { Args: { _jour: string }; Returns: boolean }
      gta_paques: { Args: { _annee: number }; Returns: string }
      gta_recrediter_absence: {
        Args: { _id: string; _par: string }
        Returns: undefined
      }
      gta_verifier_heures: { Args: { _heures: number[] }; Returns: undefined }
      gta_voit_equipe: {
        Args: { _id_collaborateur: string; _user_id: string }
        Returns: boolean
      }
      gta_voit_tout: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["profil_acces"]
          _user_id: string
        }
        Returns: boolean
      }
      importer_collaborateurs: {
        Args: { _creer_seulement?: boolean; _lignes: Json; _services: Json }
        Returns: Json
      }
      jour_paris: { Args: Record<PropertyKey, never>; Returns: string }
      marquer_notifications_lues: {
        Args: { _cles: string[] }
        Returns: undefined
      }
      mes_candidatures: {
        Args: Record<PropertyKey, never>
        Returns: {
          cloturee: boolean
          code_service: string
          cv_chemin: string
          date_candidature: string
          etape: string
          id: string
          intitule: string
          offre_id: string
        }[]
      }
      offres_pour_candidatures: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          id_manager: string
          intitule: string
        }[]
      }
      offres_pour_entretiens: {
        Args: Record<PropertyKey, never>
        Returns: {
          contrat: string
          experience: string
          id: string
          missions: string
        }[]
      }
      offres_pour_matching: {
        Args: Record<PropertyKey, never>
        Returns: {
          competences_cles: string
          domaines_etudes: string
          id: string
          id_manager: string
          intitule: string
          logiciels: string
          modifie_le: string
          niveau_etudes: string
          ponderations_matching: Json
          poste_cible: string
        }[]
      }
      paie_acces: { Args: { _user_id: string }; Returns: boolean }
      paie_generer_demo: { Args: { _periodes: Json }; Returns: number }
      paie_supprimer_demo: { Args: Record<PropertyKey, never>; Returns: number }
      paie_valider_periode: {
        Args: { _bulletins: Json; _code: string }
        Returns: undefined
      }
      peut_deposer_cv_postulation: {
        Args: { _chemin: string }
        Returns: boolean
      }
      peut_gerer_candidatures: { Args: { _offre: string }; Returns: boolean }
      peut_gerer_offre: { Args: { _id_manager: string }; Returns: boolean }
      planifier_entretien: {
        Args: {
          _annuler?: boolean
          _candidature: string
          _confirmer_chevauchement?: boolean
          _debut: string
          _duree: number
          _id: string
          _interlocuteurs: string[]
          _lieu: string
          _motif?: string
          _revision: string
          _type: string
        }
        Returns: string
      }
      postuler_offre: {
        Args: {
          _chemin: string
          _competences?: string
          _id: string
          _offre: string
          _telephone?: string
        }
        Returns: string
      }
      purger_historique_heures: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      rapprocher_onboarding: {
        Args: {
          _candidature: string
          _creation: boolean
          _id_collaborateur: string
        }
        Returns: undefined
      }
      reactiver_collaborateur: {
        Args: {
          _espaces?: Database["public"]["Enums"]["espace_metier"][]
          _id: string
          _profil?: Database["public"]["Enums"]["profil_acces"]
        }
        Returns: Json
      }
      retirer_solidarite_rtt: { Args: { _annee: number }; Returns: Json }
      retirer_viviers_expires: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      saisir_absence_rh: {
        Args: {
          _commentaire: string
          _date_debut: string
          _date_fin: string
          _id_collaborateur: string
          _moment_debut: string
          _moment_fin: string
          _type: string
        }
        Returns: string
      }
      sauver_fiche_entretien: {
        Args: {
          _candidature: string
          _donnees: Json
          _id: string
          _revision: string
        }
        Returns: string
      }
      sauver_onboarding: {
        Args: {
          _candidature: string
          _date_arrivee: string
          _revision: string
          _taches: Json
        }
        Returns: undefined
      }
      sauver_planification_entretien: {
        Args: {
          _annuler: boolean
          _candidature: string
          _confirmer_chevauchement: boolean
          _debut: string
          _duree: number
          _id: string
          _interlocuteurs: string[]
          _lieu: string
          _motif: string
          _revision: string
          _type: string
        }
        Returns: string
      }
      supprimer_brouillon_absence: { Args: { _id: string }; Returns: undefined }
      supprimer_delegation: { Args: { _id: string }; Returns: undefined }
      variables_paie_gta: {
        Args: { _mois: string }
        Returns: {
          code_rubrique: string
          heures: number
          id_collaborateur: string
          jours: number
          remuneration: string
          type: string
        }[]
      }
      voit_tous_les_collaborateurs: {
        Args: { _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      espace_metier: "GTA" | "PAIE" | "RECRUTEMENT"
      profil_acces: "RH_ADMIN" | "MANAGER" | "COLLABORATEUR"
      type_contrat: "CDI" | "CDD" | "Alternance" | "Stage" | "Freelance"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      espace_metier: ["GTA", "PAIE", "RECRUTEMENT"],
      profil_acces: ["RH_ADMIN", "MANAGER", "COLLABORATEUR"],
      type_contrat: ["CDI", "CDD", "Alternance", "Stage", "Freelance"],
    },
  },
} as const
