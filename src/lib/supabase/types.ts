// AVOID UPDATING THIS FILE DIRECTLY. It is automatically generated.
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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_agents: {
        Row: {
          created_at: string | null
          description: string | null
          gemini_api_key: string
          id: string
          is_active: boolean | null
          name: string
          system_prompt: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          gemini_api_key: string
          id?: string
          is_active?: boolean | null
          name: string
          system_prompt: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          gemini_api_key?: string
          id?: string
          is_active?: boolean | null
          name?: string
          system_prompt?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      anamnesis_responses: {
        Row: {
          created_at: string
          id: string
          question_key: string
          question_label: string | null
          response_value: NonNullable<Json>
          session_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          question_key: string
          question_label?: string | null
          response_value?: NonNullable<Json>
          session_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          question_key?: string
          question_label?: string | null
          response_value?: NonNullable<Json>
          session_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "anamnesis_responses_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "anamnesis_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      anamnesis_sessions: {
        Row: {
          completed_at: string | null
          created_at: string
          guest_token: string | null
          id: string
          metadata: Json | null
          profile_id: string | null
          started_at: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          guest_token?: string | null
          id?: string
          metadata?: Json | null
          profile_id?: string | null
          started_at?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          guest_token?: string | null
          id?: string
          metadata?: Json | null
          profile_id?: string | null
          started_at?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "anamnesis_sessions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_scales: {
        Row: {
          assessment_id: string
          id: string
          ordem: number
          scale_id: string
          status: string | null
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          id?: string
          ordem?: number
          scale_id: string
          status?: string | null
        }
        Update: {
          assessment_id?: string
          id?: string
          ordem?: number
          scale_id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assessment_scales_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_scales_scale_id_fkey"
            columns: ["scale_id"]
            isOneToOne: false
            referencedRelation: "scales"
            referencedColumns: ["id"]
          },
        ]
      }
      assessments: {
        Row: {
          created_at: string | null
          id: string
          patient_id: string
          profissional_id: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          patient_id: string
          profissional_id?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          patient_id?: string
          profissional_id?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assessments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_profissional_id_fkey"
            columns: ["profissional_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assisted_applications: {
        Row: {
          assignment_id: string | null
          created_at: string
          guest_id: string | null
          id: string
          interpretation: string | null
          items: NonNullable<Json>
          metadata: NonNullable<Json>
          observations: string | null
          patient_id: string | null
          professional_id: string | null
          scale_name: string | null
          scale_type: string
          session_id: string | null
          total_score: number | null
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          created_at?: string
          guest_id?: string | null
          id?: string
          interpretation?: string | null
          items?: NonNullable<Json>
          metadata?: NonNullable<Json>
          observations?: string | null
          patient_id?: string | null
          professional_id?: string | null
          scale_name?: string | null
          scale_type: string
          session_id?: string | null
          total_score?: number | null
        }
        Update: {
          assignment_id?: string | null
          created_at?: string
          guest_id?: string | null
          id?: string
          interpretation?: string | null
          items?: NonNullable<Json>
          metadata?: NonNullable<Json>
          observations?: string | null
          patient_id?: string | null
          professional_id?: string | null
          scale_name?: string | null
          scale_type?: string
          session_id?: string | null
          total_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "assisted_applications_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "scale_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assisted_applications_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assisted_applications_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assisted_applications_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "anamnesis_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type: string
          id?: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      beta_feedback: {
        Row: {
          child_experience: string | null
          created_at: string
          id: string
          parent_comments: string | null
          rating: number
          session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          child_experience?: string | null
          created_at?: string
          id?: string
          parent_comments?: string | null
          rating: number
          session_id?: string | null
          user_id: string
        }
        Update: {
          child_experience?: string | null
          created_at?: string
          id?: string
          parent_comments?: string | null
          rating?: number
          session_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "beta_feedback_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "focus_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      calibration_logs: {
        Row: {
          created_at: string
          device_id: string | null
          device_model: string | null
          duration_ms: number | null
          id: string
          mae: number | null
          metadata: Json | null
          platform: string | null
          rmse: number | null
          samples: number | null
          session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id?: string | null
          device_model?: string | null
          duration_ms?: number | null
          id?: string
          mae?: number | null
          metadata?: Json | null
          platform?: string | null
          rmse?: number | null
          samples?: number | null
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          device_id?: string | null
          device_model?: string | null
          duration_ms?: number | null
          id?: string
          mae?: number | null
          metadata?: Json | null
          platform?: string | null
          rmse?: number | null
          samples?: number | null
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calibration_logs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "focus_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      checkout_sessions: {
        Row: {
          channel: string | null
          check_in_date: string
          check_out_date: string
          created_at: string
          diaria_especial_id: string | null
          guest_data: NonNullable<Json>
          id: string
          spa_services: Json | null
          status: string
          suite_id: string | null
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel?: string | null
          check_in_date: string
          check_out_date: string
          created_at?: string
          diaria_especial_id?: string | null
          guest_data: NonNullable<Json>
          id?: string
          spa_services?: Json | null
          status?: string
          suite_id?: string | null
          total_amount?: number
          updated_at?: string
        }
        Update: {
          channel?: string | null
          check_in_date?: string
          check_out_date?: string
          created_at?: string
          diaria_especial_id?: string | null
          guest_data?: NonNullable<Json>
          id?: string
          spa_services?: Json | null
          status?: string
          suite_id?: string | null
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "checkout_sessions_diaria_especial_id_fkey"
            columns: ["diaria_especial_id"]
            isOneToOne: false
            referencedRelation: "diarias_especiais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkout_sessions_suite_id_fkey"
            columns: ["suite_id"]
            isOneToOne: false
            referencedRelation: "suites"
            referencedColumns: ["id"]
          },
        ]
      }
      clinical_feedback: {
        Row: {
          admin_edited_interpretation: string | null
          asrs18_score: number | null
          assq_score: number | null
          bai_score: number | null
          bdi_score: number | null
          cognitive_vrc: number | null
          comments: string | null
          created_at: string
          doctor_id: string | null
          fas_score: number | null
          ftdrs_score: number | null
          gad7_score: number | null
          global_severity: string | null
          hama_score: number | null
          hamd_score: number | null
          id: string
          is_accurate: boolean | null
          meem_score: number | null
          moca_score: number | null
          phq9_score: number | null
          sds_score: number | null
          session_id: string | null
          snap_iv_hyperactivity: number | null
          snap_iv_inattention: number | null
          snap_iv_score: number | null
          system_suggestion: string | null
        }
        ComputedFields: never
        Insert: {
          admin_edited_interpretation?: string | null
          asrs18_score?: number | null
          assq_score?: number | null
          bai_score?: number | null
          bdi_score?: number | null
          cognitive_vrc?: number | null
          comments?: string | null
          created_at?: string
          doctor_id?: string | null
          fas_score?: number | null
          ftdrs_score?: number | null
          gad7_score?: number | null
          global_severity?: string | null
          hama_score?: number | null
          hamd_score?: number | null
          id?: string
          is_accurate?: boolean | null
          meem_score?: number | null
          moca_score?: number | null
          phq9_score?: number | null
          sds_score?: number | null
          session_id?: string | null
          snap_iv_hyperactivity?: number | null
          snap_iv_inattention?: number | null
          snap_iv_score?: number | null
          system_suggestion?: string | null
        }
        Update: {
          admin_edited_interpretation?: string | null
          asrs18_score?: number | null
          assq_score?: number | null
          bai_score?: number | null
          bdi_score?: number | null
          cognitive_vrc?: number | null
          comments?: string | null
          created_at?: string
          doctor_id?: string | null
          fas_score?: number | null
          ftdrs_score?: number | null
          gad7_score?: number | null
          global_severity?: string | null
          hama_score?: number | null
          hamd_score?: number | null
          id?: string
          is_accurate?: boolean | null
          meem_score?: number | null
          moca_score?: number | null
          phq9_score?: number | null
          sds_score?: number | null
          session_id?: string | null
          snap_iv_hyperactivity?: number | null
          snap_iv_inattention?: number | null
          snap_iv_score?: number | null
          system_suggestion?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clinical_feedback_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "anamnesis_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      clinical_references: {
        Row: {
          category: string
          code: string | null
          content: string
          created_at: string
          id: string
          keywords: string[] | null
          metadata: Json | null
          section: string
          source: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          code?: string | null
          content: string
          created_at?: string
          id?: string
          keywords?: string[] | null
          metadata?: Json | null
          section: string
          source: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          code?: string | null
          content?: string
          created_at?: string
          id?: string
          keywords?: string[] | null
          metadata?: Json | null
          section?: string
          source?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      clinical_reports: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          id: string
          patient_id: string
          professional_id: string | null
          risk_level: string | null
          type: string
          updated_at: string
          validated_by: string | null
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          patient_id: string
          professional_id?: string | null
          risk_level?: string | null
          type?: string
          updated_at?: string
          validated_by?: string | null
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          patient_id?: string
          professional_id?: string | null
          risk_level?: string | null
          type?: string
          updated_at?: string
          validated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clinical_reports_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_reports_validated_by_fkey"
            columns: ["validated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_identity: {
        Row: {
          canonical_phone: string | null
          created_at: string | null
          display_name: string | null
          id: string
          instance_id: string
          lid_jid: string | null
          phone_jid: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          canonical_phone?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string
          instance_id: string
          lid_jid?: string | null
          phone_jid?: string | null
          user_id: string
        }
        Update: {
          canonical_phone?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string
          instance_id?: string
          lid_jid?: string | null
          phone_jid?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_identity_instance_id_fkey"
            columns: ["instance_id"]
            isOneToOne: false
            referencedRelation: "user_integrations"
            referencedColumns: ["id"]
          },
        ]
      }
      diarias_especiais: {
        Row: {
          ativo: boolean
          categoria: string | null
          created_at: string
          data_fim: string
          data_inicio: string
          id: string
          inclui_spa: boolean
          nome: string
          preco: number
          qtd_tratamentos_inclusos: number
          slug: string
          tratamentos_inclusos: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          categoria?: string | null
          created_at?: string
          data_fim: string
          data_inicio: string
          id?: string
          inclui_spa?: boolean
          nome: string
          preco: number
          qtd_tratamentos_inclusos?: number
          slug: string
          tratamentos_inclusos?: string[]
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          categoria?: string | null
          created_at?: string
          data_fim?: string
          data_inicio?: string
          id?: string
          inclui_spa?: boolean
          nome?: string
          preco?: number
          qtd_tratamentos_inclusos?: number
          slug?: string
          tratamentos_inclusos?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      disponibilidade: {
        Row: {
          bloqueado: boolean
          created_at: string
          data: string
          disponivel: boolean
          id: string
          motivo_bloqueio: string | null
          suite_id: string | null
          tarifa_ajustada: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bloqueado?: boolean
          created_at?: string
          data: string
          disponivel?: boolean
          id?: string
          motivo_bloqueio?: string | null
          suite_id?: string | null
          tarifa_ajustada?: number
          updated_at?: string
        }
        Update: {
          bloqueado?: boolean
          created_at?: string
          data?: string
          disponivel?: boolean
          id?: string
          motivo_bloqueio?: string | null
          suite_id?: string | null
          tarifa_ajustada?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "disponibilidade_suite_id_fkey"
            columns: ["suite_id"]
            isOneToOne: false
            referencedRelation: "suites"
            referencedColumns: ["id"]
          },
        ]
      }
      email_logs: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          recipient_email: string
          reservation_id: string | null
          session_id: string | null
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          recipient_email: string
          reservation_id?: string | null
          session_id?: string | null
          status: string
          subject: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          recipient_email?: string
          reservation_id?: string | null
          session_id?: string | null
          status?: string
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_logs_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_logs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "anamnesis_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string
          due_date: string
          id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          category: string
          created_at?: string
          description: string
          due_date: string
          id?: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string
          due_date?: string
          id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      focus_biofeedback_logs: {
        Row: {
          bpm: number | null
          id: string
          session_id: string | null
          timestamp: string
          vrc: number | null
        }
        ComputedFields: never
        Insert: {
          bpm?: number | null
          id?: string
          session_id?: string | null
          timestamp?: string
          vrc?: number | null
        }
        Update: {
          bpm?: number | null
          id?: string
          session_id?: string | null
          timestamp?: string
          vrc?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "focus_biofeedback_logs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "focus_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      focus_sessions: {
        Row: {
          capture_method: string | null
          completed_at: string | null
          crystals_earned: number | null
          id: string
          master_crystals: number | null
          settings: Json | null
          started_at: string
          status: string | null
          user_id: string | null
          vrc: number | null
        }
        ComputedFields: never
        Insert: {
          capture_method?: string | null
          completed_at?: string | null
          crystals_earned?: number | null
          id?: string
          master_crystals?: number | null
          settings?: Json | null
          started_at?: string
          status?: string | null
          user_id?: string | null
          vrc?: number | null
        }
        Update: {
          capture_method?: string | null
          completed_at?: string | null
          crystals_earned?: number | null
          id?: string
          master_crystals?: number | null
          settings?: Json | null
          started_at?: string
          status?: string | null
          user_id?: string | null
          vrc?: number | null
        }
        Relationships: []
      }
      gallery_items: {
        Row: {
          caption: string
          category: string
          created_at: string
          display_order: number
          featured_home: boolean
          id: string
          image_url: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caption?: string
          category?: string
          created_at?: string
          display_order?: number
          featured_home?: boolean
          id?: string
          image_url: string
          title?: string
          updated_at?: string
        }
        Update: {
          caption?: string
          category?: string
          created_at?: string
          display_order?: number
          featured_home?: boolean
          id?: string
          image_url?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      guests: {
        Row: {
          address: string | null
          birth_date: string | null
          created_at: string
          document: string | null
          email: string | null
          first_name: string
          id: string
          last_name: string
          marketing_consent: boolean | null
          phone: string | null
          preferences: string | null
          preferred_suite_id: string | null
          profession: string | null
          responsible_name: string | null
          tcle_accepted: boolean | null
          tcle_accepted_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          birth_date?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          first_name: string
          id?: string
          last_name: string
          marketing_consent?: boolean | null
          phone?: string | null
          preferences?: string | null
          preferred_suite_id?: string | null
          profession?: string | null
          responsible_name?: string | null
          tcle_accepted?: boolean | null
          tcle_accepted_at?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          birth_date?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          first_name?: string
          id?: string
          last_name?: string
          marketing_consent?: boolean | null
          phone?: string | null
          preferences?: string | null
          preferred_suite_id?: string | null
          profession?: string | null
          responsible_name?: string | null
          tcle_accepted?: boolean | null
          tcle_accepted_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guests_preferred_suite_id_fkey"
            columns: ["preferred_suite_id"]
            isOneToOne: false
            referencedRelation: "suites"
            referencedColumns: ["id"]
          },
        ]
      }
      ical_external_calendars: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          last_event_count: number | null
          last_sync_message: string | null
          last_sync_status: string | null
          last_synced_at: string | null
          name: string
          platform: string
          suite_id: string | null
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          last_event_count?: number | null
          last_sync_message?: string | null
          last_sync_status?: string | null
          last_synced_at?: string | null
          name: string
          platform?: string
          suite_id?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          last_event_count?: number | null
          last_sync_message?: string | null
          last_sync_status?: string | null
          last_synced_at?: string | null
          name?: string
          platform?: string
          suite_id?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "ical_external_calendars_suite_id_fkey"
            columns: ["suite_id"]
            isOneToOne: false
            referencedRelation: "suites"
            referencedColumns: ["id"]
          },
        ]
      }
      ical_sync_tokens: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          label: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          token: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      import_jobs: {
        Row: {
          created_at: string | null
          id: string
          processed_items: number | null
          status: string | null
          total_items: number | null
          type: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          processed_items?: number | null
          status?: string | null
          total_items?: number | null
          type: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          processed_items?: number | null
          status?: string | null
          total_items?: number | null
          type?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      inventory_items: {
        Row: {
          category: string
          created_at: string
          id: string
          min_quantity: number
          name: string
          quantity: number
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          min_quantity?: number
          name: string
          quantity?: number
          unit: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          min_quantity?: number
          name?: string
          quantity?: number
          unit?: string
          updated_at?: string
        }
        Relationships: []
      }
      lgpd_consent_logs: {
        Row: {
          consent: NonNullable<Json>
          created_at: string
          id: string
          page_path: string | null
          policy_version: string | null
          user_agent: string | null
          visitor_id: string | null
        }
        ComputedFields: never
        Insert: {
          consent: NonNullable<Json>
          created_at?: string
          id?: string
          page_path?: string | null
          policy_version?: string | null
          user_agent?: string | null
          visitor_id?: string | null
        }
        Update: {
          consent?: NonNullable<Json>
          created_at?: string
          id?: string
          page_path?: string | null
          policy_version?: string | null
          user_agent?: string | null
          visitor_id?: string | null
        }
        Relationships: []
      }
      ota_settings: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      ota_sync_logs: {
        Row: {
          created_at: string
          error_message: string | null
          event_type: string
          id: string
          ota_name: string
          payload: Json | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          event_type: string
          id?: string
          ota_name: string
          payload?: Json | null
          status?: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          event_type?: string
          id?: string
          ota_name?: string
          payload?: Json | null
          status?: string
        }
        Relationships: []
      }
      pacotes: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string | null
          id: string
          image_url: string | null
          itens: NonNullable<Json>
          nome: string
          preco: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          image_url?: string | null
          itens?: NonNullable<Json>
          nome: string
          preco?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          image_url?: string | null
          itens?: NonNullable<Json>
          nome?: string
          preco?: number
          updated_at?: string
        }
        Relationships: []
      }
      pagamentos: {
        Row: {
          checkout_session_id: string | null
          data_atualizacao: string
          data_criacao: string
          id: string
          mercado_pago_id: number | null
          metodo_pagamento: string | null
          preference_id: string | null
          reserva_id: string | null
          resposta_api: Json | null
          status: string
          valor_total: number
        }
        ComputedFields: never
        Insert: {
          checkout_session_id?: string | null
          data_atualizacao?: string
          data_criacao?: string
          id?: string
          mercado_pago_id?: number | null
          metodo_pagamento?: string | null
          preference_id?: string | null
          reserva_id?: string | null
          resposta_api?: Json | null
          status?: string
          valor_total?: number
        }
        Update: {
          checkout_session_id?: string | null
          data_atualizacao?: string
          data_criacao?: string
          id?: string
          mercado_pago_id?: number | null
          metodo_pagamento?: string | null
          preference_id?: string | null
          reserva_id?: string | null
          resposta_api?: Json | null
          status?: string
          valor_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "pagamentos_checkout_session_id_fkey"
            columns: ["checkout_session_id"]
            isOneToOne: false
            referencedRelation: "checkout_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagamentos_reserva_id_fkey"
            columns: ["reserva_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_materials: {
        Row: {
          citations: Json | null
          content: string
          created_at: string
          created_by: string | null
          format: string
          id: string
          patient_id: string | null
          target_audience: string
          title: string
          tone: string
          topic: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          citations?: Json | null
          content: string
          created_at?: string
          created_by?: string | null
          format?: string
          id?: string
          patient_id?: string | null
          target_audience?: string
          title: string
          tone?: string
          topic: string
          updated_at?: string
        }
        Update: {
          citations?: Json | null
          content?: string
          created_at?: string
          created_by?: string | null
          format?: string
          id?: string
          patient_id?: string | null
          target_audience?: string
          title?: string
          tone?: string
          topic?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "patient_materials_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      patients: {
        Row: {
          created_at: string
          data_nascimento: string | null
          genero: string | null
          id: string
          nome: string
          photo_url: string | null
          profissional_id: string | null
          responsible_name: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_nascimento?: string | null
          genero?: string | null
          id?: string
          nome: string
          photo_url?: string | null
          profissional_id?: string | null
          responsible_name?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data_nascimento?: string | null
          genero?: string | null
          id?: string
          nome?: string
          photo_url?: string | null
          profissional_id?: string | null
          responsible_name?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "patients_profissional_id_fkey"
            columns: ["profissional_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          crm: string | null
          email: string | null
          guest_id: string | null
          has_completed_onboarding: boolean
          id: string
          nome: string | null
          photo_url: string | null
          privacy_consent: boolean | null
          privacy_consent_accepted_at: string | null
          role: string
          signature_url: string | null
          specialty: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          crm?: string | null
          email?: string | null
          guest_id?: string | null
          has_completed_onboarding?: boolean
          id: string
          nome?: string | null
          photo_url?: string | null
          privacy_consent?: boolean | null
          privacy_consent_accepted_at?: string | null
          role?: string
          signature_url?: string | null
          specialty?: string | null
        }
        Update: {
          created_at?: string
          crm?: string | null
          email?: string | null
          guest_id?: string | null
          has_completed_onboarding?: boolean
          id?: string
          nome?: string | null
          photo_url?: string | null
          privacy_consent?: boolean | null
          privacy_consent_accepted_at?: string | null
          role?: string
          signature_url?: string | null
          specialty?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          discount_type: string
          discount_value: number
          end_date: string
          id: string
          is_active: boolean
          min_nights: number | null
          name: string
          start_date: string
          suite_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          discount_type: string
          discount_value: number
          end_date: string
          id?: string
          is_active?: boolean
          min_nights?: number | null
          name: string
          start_date: string
          suite_id?: string | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          end_date?: string
          id?: string
          is_active?: boolean
          min_nights?: number | null
          name?: string
          start_date?: string
          suite_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotions_suite_id_fkey"
            columns: ["suite_id"]
            isOneToOne: false
            referencedRelation: "suites"
            referencedColumns: ["id"]
          },
        ]
      }
      regras_reserva: {
        Row: {
          ativo: boolean
          created_at: string
          dias_semana: number[] | null
          id: string
          suite_id: string | null
          tipo_regra: string
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          dias_semana?: number[] | null
          id?: string
          suite_id?: string | null
          tipo_regra: string
          valor?: number | null
        }
        Update: {
          ativo?: boolean
          created_at?: string
          dias_semana?: number[] | null
          id?: string
          suite_id?: string | null
          tipo_regra?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "regras_reserva_suite_id_fkey"
            columns: ["suite_id"]
            isOneToOne: false
            referencedRelation: "suites"
            referencedColumns: ["id"]
          },
        ]
      }
      reservations: {
        Row: {
          channel: string
          check_in_date: string
          check_out_date: string
          commission_amount: number
          created_at: string
          diaria_especial_id: string | null
          diaria_especial_slug: string | null
          external_reservation_id: string | null
          fnrh_error: string | null
          fnrh_link_pre_checkin: string | null
          fnrh_reservation_id: string | null
          fnrh_sent_at: string | null
          fnrh_status: string
          guest_id: string | null
          id: string
          notes: string | null
          paid_amount: number
          spa_services: Json | null
          status: string
          suite_id: string | null
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          check_in_date: string
          check_out_date: string
          commission_amount?: number
          created_at?: string
          diaria_especial_id?: string | null
          diaria_especial_slug?: string | null
          external_reservation_id?: string | null
          fnrh_error?: string | null
          fnrh_link_pre_checkin?: string | null
          fnrh_reservation_id?: string | null
          fnrh_sent_at?: string | null
          fnrh_status?: string
          guest_id?: string | null
          id?: string
          notes?: string | null
          paid_amount?: number
          spa_services?: Json | null
          status?: string
          suite_id?: string | null
          total_amount?: number
          updated_at?: string
        }
        Update: {
          channel?: string
          check_in_date?: string
          check_out_date?: string
          commission_amount?: number
          created_at?: string
          diaria_especial_id?: string | null
          diaria_especial_slug?: string | null
          external_reservation_id?: string | null
          fnrh_error?: string | null
          fnrh_link_pre_checkin?: string | null
          fnrh_reservation_id?: string | null
          fnrh_sent_at?: string | null
          fnrh_status?: string
          guest_id?: string | null
          id?: string
          notes?: string | null
          paid_amount?: number
          spa_services?: Json | null
          status?: string
          suite_id?: string | null
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservations_diaria_especial_id_fkey"
            columns: ["diaria_especial_id"]
            isOneToOne: false
            referencedRelation: "diarias_especiais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_suite_id_fkey"
            columns: ["suite_id"]
            isOneToOne: false
            referencedRelation: "suites"
            referencedColumns: ["id"]
          },
        ]
      }
      responses: {
        Row: {
          answer: NonNullable<Json>
          answered_at: string | null
          assessment_scale_id: string
          id: string
          question_id: string
        }
        ComputedFields: never
        Insert: {
          answer: NonNullable<Json>
          answered_at?: string | null
          assessment_scale_id: string
          id?: string
          question_id: string
        }
        Update: {
          answer?: NonNullable<Json>
          answered_at?: string | null
          assessment_scale_id?: string
          id?: string
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "responses_assessment_scale_id_fkey"
            columns: ["assessment_scale_id"]
            isOneToOne: false
            referencedRelation: "assessment_scales"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          approved: boolean | null
          avatar_url: string | null
          city: string | null
          comment: string | null
          created_at: string
          guest_id: string | null
          guest_name: string | null
          id: string
          rating: number
          reservation_id: string | null
          suite_id: string | null
        }
        ComputedFields: never
        Insert: {
          approved?: boolean | null
          avatar_url?: string | null
          city?: string | null
          comment?: string | null
          created_at?: string
          guest_id?: string | null
          guest_name?: string | null
          id?: string
          rating: number
          reservation_id?: string | null
          suite_id?: string | null
        }
        Update: {
          approved?: boolean | null
          avatar_url?: string | null
          city?: string | null
          comment?: string | null
          created_at?: string
          guest_id?: string | null
          guest_name?: string | null
          id?: string
          rating?: number
          reservation_id?: string | null
          suite_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_suite_id_fkey"
            columns: ["suite_id"]
            isOneToOne: false
            referencedRelation: "suites"
            referencedColumns: ["id"]
          },
        ]
      }
      scale_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          completed_at: string | null
          created_at: string
          guest_id: string | null
          id: string
          patient_id: string | null
          scale_type: string
          session_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          completed_at?: string | null
          created_at?: string
          guest_id?: string | null
          id?: string
          patient_id?: string | null
          scale_type: string
          session_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          completed_at?: string | null
          created_at?: string
          guest_id?: string | null
          id?: string
          patient_id?: string | null
          scale_type?: string
          session_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "scale_assignments_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scale_assignments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scale_assignments_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "anamnesis_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      scales: {
        Row: {
          created_at: string | null
          formato: string | null
          grupo_clinico: string | null
          id: string
          nome: string
          pontuacao_max: number | null
          pontuacao_min: number | null
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          formato?: string | null
          grupo_clinico?: string | null
          id?: string
          nome: string
          pontuacao_max?: number | null
          pontuacao_min?: number | null
          slug: string
        }
        Update: {
          created_at?: string | null
          formato?: string | null
          grupo_clinico?: string | null
          id?: string
          nome?: string
          pontuacao_max?: number | null
          pontuacao_min?: number | null
          slug?: string
        }
        Relationships: []
      }
      security_logs: {
        Row: {
          created_at: string
          details: Json | null
          email: string | null
          event_type: string
          id: string
          ip_address: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: Json | null
          email?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          details?: Json | null
          email?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      site_content: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          key: string
          title: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          key: string
          title: string
          updated_at?: string
          value: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          key?: string
          title?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      spa_appointments: {
        Row: {
          appointment_date: string
          created_at: string
          end_time: string
          guest_id: string | null
          horario: unknown
          id: string
          preferences: string | null
          service_id: string | null
          start_time: string
          status: string
          therapist_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appointment_date: string
          created_at?: string
          end_time: string
          guest_id?: string | null
          horario?: never
          id?: string
          preferences?: string | null
          service_id?: string | null
          start_time: string
          status?: string
          therapist_id?: string | null
          updated_at?: string
        }
        Update: {
          appointment_date?: string
          created_at?: string
          end_time?: string
          guest_id?: string | null
          horario?: never
          id?: string
          preferences?: string | null
          service_id?: string | null
          start_time?: string
          status?: string
          therapist_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "spa_appointments_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spa_appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "spa_services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spa_appointments_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: false
            referencedRelation: "therapists"
            referencedColumns: ["id"]
          },
        ]
      }
      spa_service_consumables: {
        Row: {
          created_at: string
          id: string
          item_id: string | null
          quantity_used: number
          service_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id?: string | null
          quantity_used?: number
          service_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string | null
          quantity_used?: number
          service_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "spa_service_consumables_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spa_service_consumables_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "spa_services"
            referencedColumns: ["id"]
          },
        ]
      }
      spa_services: {
        Row: {
          additional_images: string[] | null
          category: string
          created_at: string
          description: string | null
          display_order: number
          duration_minutes: number
          featured: boolean
          id: string
          image_url: string | null
          name: string
          price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          additional_images?: string[] | null
          category: string
          created_at?: string
          description?: string | null
          display_order?: number
          duration_minutes: number
          featured?: boolean
          id?: string
          image_url?: string | null
          name: string
          price?: number
          updated_at?: string
        }
        Update: {
          additional_images?: string[] | null
          category?: string
          created_at?: string
          description?: string | null
          display_order?: number
          duration_minutes?: number
          featured?: boolean
          id?: string
          image_url?: string | null
          name?: string
          price?: number
          updated_at?: string
        }
        Relationships: []
      }
      stress_test_logs: {
        Row: {
          actual_output: Json | null
          created_at: string
          expected_risk_level: string | null
          expected_suggestion: string | null
          id: string
          input_text: string | null
          is_success: boolean | null
          latency_ms: number | null
          rag_sources: Json | null
          scenario_name: string | null
          test_tag: string | null
        }
        ComputedFields: never
        Insert: {
          actual_output?: Json | null
          created_at?: string
          expected_risk_level?: string | null
          expected_suggestion?: string | null
          id?: string
          input_text?: string | null
          is_success?: boolean | null
          latency_ms?: number | null
          rag_sources?: Json | null
          scenario_name?: string | null
          test_tag?: string | null
        }
        Update: {
          actual_output?: Json | null
          created_at?: string
          expected_risk_level?: string | null
          expected_suggestion?: string | null
          id?: string
          input_text?: string | null
          is_success?: boolean | null
          latency_ms?: number | null
          rag_sources?: Json | null
          scenario_name?: string | null
          test_tag?: string | null
        }
        Relationships: []
      }
      suites: {
        Row: {
          amenidades: string[] | null
          andar: number | null
          ativo: boolean | null
          capacity: number
          category: string
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          imagens_adicionais: string[] | null
          name: string
          price_per_night: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amenidades?: string[] | null
          andar?: number | null
          ativo?: boolean | null
          capacity?: number
          category: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          imagens_adicionais?: string[] | null
          name: string
          price_per_night?: number
          status?: string
          updated_at?: string
        }
        Update: {
          amenidades?: string[] | null
          andar?: number | null
          ativo?: boolean | null
          capacity?: number
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          imagens_adicionais?: string[] | null
          name?: string
          price_per_night?: number
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          id: string
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      system_updates: {
        Row: {
          created_at: string
          description: string | null
          id: string
          payload: Json | null
          resolved_by: string | null
          status: string
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          payload?: Json | null
          resolved_by?: string | null
          status?: string
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          payload?: Json | null
          resolved_by?: string | null
          status?: string
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      tarifas: {
        Row: {
          created_at: string
          data_fim: string
          data_inicio: string
          id: string
          motivo: string | null
          percentual_ajuste: number
          suite_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_fim: string
          data_inicio: string
          id?: string
          motivo?: string | null
          percentual_ajuste?: number
          suite_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_fim?: string
          data_inicio?: string
          id?: string
          motivo?: string | null
          percentual_ajuste?: number
          suite_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tarifas_suite_id_fkey"
            columns: ["suite_id"]
            isOneToOne: false
            referencedRelation: "suites"
            referencedColumns: ["id"]
          },
        ]
      }
      therapists: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          specialty: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name: string
          specialty?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          specialty?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          currency: string
          fee_amount: number
          gateway_transaction_id: string | null
          id: string
          installments: number
          payment_method: string
          reservation_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          currency?: string
          fee_amount?: number
          gateway_transaction_id?: string | null
          id?: string
          installments?: number
          payment_method: string
          reservation_id?: string | null
          status?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          fee_amount?: number
          gateway_transaction_id?: string | null
          id?: string
          installments?: number
          payment_method?: string
          reservation_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_integrations: {
        Row: {
          created_at: string | null
          evolution_api_key: string | null
          evolution_api_url: string | null
          id: string
          instance_name: string | null
          is_setup_completed: boolean
          is_webhook_enabled: boolean
          status: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          evolution_api_key?: string | null
          evolution_api_url?: string | null
          id?: string
          instance_name?: string | null
          is_setup_completed?: boolean
          is_webhook_enabled?: boolean
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          evolution_api_key?: string | null
          evolution_api_url?: string | null
          id?: string
          instance_name?: string | null
          is_setup_completed?: boolean
          is_webhook_enabled?: boolean
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_onboarding: {
        Row: {
          created_at: string
          id: string
          is_first_access: boolean
          onboarding_completed_at: string | null
          paired_sensor_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_first_access?: boolean
          onboarding_completed_at?: string | null
          paired_sensor_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_first_access?: boolean
          onboarding_completed_at?: string | null
          paired_sensor_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      webhook_logs: {
        Row: {
          data_recebimento: string
          id: string
          mercado_pago_id: number | null
          payload: Json | null
          processado: boolean | null
          tipo_evento: string | null
        }
        ComputedFields: never
        Insert: {
          data_recebimento?: string
          id?: string
          mercado_pago_id?: number | null
          payload?: Json | null
          processado?: boolean | null
          tipo_evento?: string | null
        }
        Update: {
          data_recebimento?: string
          id?: string
          mercado_pago_id?: number | null
          payload?: Json | null
          processado?: boolean | null
          tipo_evento?: string | null
        }
        Relationships: []
      }
      whatsapp_contacts: {
        Row: {
          ai_agent_id: string | null
          ai_analysis_summary: string | null
          classification: string | null
          created_at: string | null
          id: string
          last_message_at: string | null
          phone_number: string | null
          pipeline_stage: string | null
          profile_picture_url: string | null
          push_name: string | null
          remote_jid: string
          score: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_agent_id?: string | null
          ai_analysis_summary?: string | null
          classification?: string | null
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          phone_number?: string | null
          pipeline_stage?: string | null
          profile_picture_url?: string | null
          push_name?: string | null
          remote_jid: string
          score?: number | null
          user_id: string
        }
        Update: {
          ai_agent_id?: string | null
          ai_analysis_summary?: string | null
          classification?: string | null
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          phone_number?: string | null
          pipeline_stage?: string | null
          profile_picture_url?: string | null
          push_name?: string | null
          remote_jid?: string
          score?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_contacts_ai_agent_id_fkey"
            columns: ["ai_agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_messages: {
        Row: {
          contact_id: string | null
          created_at: string | null
          from_me: boolean | null
          id: string
          message_id: string
          raw: Json | null
          text: string | null
          timestamp: string | null
          type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id?: string | null
          created_at?: string | null
          from_me?: boolean | null
          id?: string
          message_id: string
          raw?: Json | null
          text?: string | null
          timestamp?: string | null
          type?: string | null
          user_id: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string | null
          from_me?: boolean | null
          id?: string
          message_id?: string
          raw?: Json | null
          text?: string | null
          timestamp?: string | null
          type?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_messages_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_guest_tcle: { Args: { p_guest_id: string }; Returns: boolean }
      calculate_booking_total: {
        Args: {
          p_check_in: string
          p_check_out: string
          p_diaria_especial?: string
          p_spa_service_ids?: string[]
          p_suite_id: string
        }
        Returns: Json
      }
      can_patient_access_response: {
        Args: { p_assessment_scale_id: string }
        Returns: boolean
      }
      can_professional_access_response: {
        Args: { p_assessment_scale_id: string }
        Returns: boolean
      }
      cleanup_unauthorized_data: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      complete_assignment: {
        Args: { p_assignment_id: string }
        Returns: boolean
      }
      decrypt_pii: { Args: { p_cipher: string }; Returns: string }
      encrypt_pii: { Args: { p_text: string }; Returns: string }
      find_guest_by_document: {
        Args: { p_document: string }
        Returns: {
          out_address: string
          out_birth_date: string
          out_document: string
          out_first_name: string
          out_id: string
          out_last_name: string
          out_profession: string
          out_responsible_name: string
          out_tcle_accepted: boolean
        }[]
      }
      find_session_by_question_prefix: {
        Args: { p_prefix: string }
        Returns: {
          session_id: string
        }[]
      }
      find_session_by_scale_metadata: {
        Args: { p_guest_id?: string; p_scale_key: string; p_scale_name: string }
        Returns: {
          session_id: string
        }[]
      }
      find_session_by_scale_type: {
        Args: { p_guest_id?: string; p_scale_type: string }
        Returns: {
          session_id: string
        }[]
      }
      get_clinical_prevalence_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          condition_name: string
          patient_count: number
          total_evaluated: number
        }[]
      }
      get_encryption_key: { Args: Record<PropertyKey, never>; Returns: string }
      get_guest_assessment_results: {
        Args: { p_guest_id: string }
        Returns: {
          assigned_at: string
          assignment_id: string
          completed_at: string
          responses: Json
          scale_type: string
          session_id: string
          severity: string
          status: string
          total_score: number
        }[]
      }
      get_guest_assignments: {
        Args: { p_guest_id: string }
        Returns: {
          assigned_at: string
          completed_at: string
          id: string
          scale_type: string
          status: string
        }[]
      }
      get_guest_full: {
        Args: { p_guest_id: string }
        Returns: {
          address: string
          birth_date: string
          document: string
          email: string
          first_name: string
          id: string
          last_name: string
          profession: string
          responsible_name: string
        }[]
      }
      get_guest_tcle_status: {
        Args: { p_guest_id: string }
        Returns: {
          tcle_accepted: boolean
          tcle_accepted_at: string
        }[]
      }
      get_occupied_suites: {
        Args: { p_check_in: string; p_check_out: string }
        Returns: {
          suite_id: string
        }[]
      }
      get_session_responses_decrypted: {
        Args: { p_session_id: string }
        Returns: {
          created_at: string
          id: string
          question_key: string
          question_label: string
          response_value: string
        }[]
      }
      get_session_validation: {
        Args: { p_session_id: string }
        Returns: {
          assessment_type: string
          clinic_name: string
          clinician_crm: string
          clinician_name: string
          clinician_rqe: string
          completed_at: string
          patient_initials: string
          session_id: string
          started_at: string
          status: string
        }[]
      }
      get_spa_booked_slots: {
        Args: { p_date: string }
        Returns: {
          end_time: string
          start_time: string
          therapist_id: string
        }[]
      }
      get_suite_availability: {
        Args: { p_check_in: string; p_check_out: string }
        Returns: {
          d: string
          suite_id: string
        }[]
      }
      get_user_guest_id: { Args: Record<PropertyKey, never>; Returns: string }
      get_user_role: { Args: Record<PropertyKey, never>; Returns: string }
      identify_guest_public: {
        Args: {
          p_address: string
          p_birth_date: string
          p_document: string
          p_first_name: string
          p_last_name: string
          p_profession: string
          p_responsible_name: string
        }
        Returns: {
          out_address: string
          out_birth_date: string
          out_document: string
          out_first_name: string
          out_id: string
          out_last_name: string
          out_profession: string
          out_responsible_name: string
        }[]
      }
      is_assessment_scale_accessible_by_patient: {
        Args: { p_assessment_scale_id: string }
        Returns: boolean
      }
      is_assessment_scale_accessible_by_professional: {
        Args: { p_assessment_scale_id: string }
        Returns: boolean
      }
      is_encrypted: { Args: { p_text: string }; Returns: boolean }
      is_patient_accessible_by_professional: {
        Args: { p_patient_id: string }
        Returns: boolean
      }
      is_patient_owner_for_assessment: {
        Args: { p_assessment_id: string }
        Returns: boolean
      }
      is_patient_professional_for_assessment: {
        Args: { p_assessment_id: string }
        Returns: boolean
      }
      list_guests_admin: {
        Args: Record<PropertyKey, never>
        Returns: {
          birth_date: string
          created_at: string
          document: string
          email: string
          first_name: string
          id: string
          last_name: string
          phone: string
        }[]
      }
      merge_whatsapp_contacts: {
        Args: {
          p_primary_contact_id: string
          p_secondary_contact_ids: string[]
          p_user_id: string
        }
        Returns: undefined
      }
      upsert_guest_document_admin: {
        Args: { p_document: string; p_guest_id: string }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const

