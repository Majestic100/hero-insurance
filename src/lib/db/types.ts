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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      consents: {
        Row: {
          consent_text: string
          consent_type: string
          consent_version: string
          granted: boolean
          id: string
          lead_id: string
          recorded_at: string
        }
        Insert: {
          consent_text: string
          consent_type: string
          consent_version: string
          granted: boolean
          id?: string
          lead_id: string
          recorded_at?: string
        }
        Update: {
          consent_text?: string
          consent_type?: string
          consent_version?: string
          granted?: boolean
          id?: string
          lead_id?: string
          recorded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "consents_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      consent_proofs: {
        Row: {
          created_at: string
          id: string
          lead_id: string
          record: Json
          sha256: string
        }
        Insert: {
          created_at?: string
          id?: string
          lead_id: string
          record: Json
          sha256: string
        }
        Update: {
          created_at?: string
          id?: string
          lead_id?: string
          record?: Json
          sha256?: string
        }
        Relationships: [
          {
            foreignKeyName: "consent_proofs_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_step_counts: {
        Row: {
          count: number
          day: string
          event: string
          landing_page: string
          step_id: string
          utm_campaign: string
        }
        Insert: {
          count?: number
          day: string
          event: string
          landing_page?: string
          step_id: string
          utm_campaign?: string
        }
        Update: {
          count?: number
          day?: string
          event?: string
          landing_page?: string
          step_id?: string
          utm_campaign?: string
        }
        Relationships: []
      }
      lead_deliveries: {
        Row: {
          attempts: number
          created_at: string
          ghl_attempts: number
          ghl_opportunity_id: string | null
          ghl_status: string | null
          ghl_synced_at: string | null
          id: string
          insurance_types: string[]
          last_error: string | null
          lead_id: string
          next_attempt_at: string
          partner_id: string
          partner_note: string | null
          partner_reference: string | null
          partner_status: string | null
          partner_status_at: string | null
          sent_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          attempts?: number
          created_at?: string
          ghl_attempts?: number
          ghl_opportunity_id?: string | null
          ghl_status?: string | null
          ghl_synced_at?: string | null
          id?: string
          insurance_types: string[]
          last_error?: string | null
          lead_id: string
          next_attempt_at?: string
          partner_id: string
          partner_note?: string | null
          partner_reference?: string | null
          partner_status?: string | null
          partner_status_at?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          ghl_attempts?: number
          ghl_opportunity_id?: string | null
          ghl_status?: string | null
          ghl_synced_at?: string | null
          id?: string
          insurance_types?: string[]
          last_error?: string | null
          lead_id?: string
          next_attempt_at?: string
          partner_id?: string
          partner_note?: string | null
          partner_reference?: string | null
          partner_status?: string | null
          partner_status_at?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_deliveries_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_feedback: {
        Row: {
          contacted: boolean | null
          lead_id: string
          quoted: boolean | null
          received_at: string
          satisfaction: number | null
          source: string
        }
        Insert: {
          contacted?: boolean | null
          lead_id: string
          quoted?: boolean | null
          received_at?: string
          satisfaction?: number | null
          source?: string
        }
        Update: {
          contacted?: boolean | null
          lead_id?: string
          quoted?: boolean | null
          received_at?: string
          satisfaction?: number | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_feedback_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_insurances: {
        Row: {
          answers: Json
          created_at: string
          form_version: string
          id: string
          insurance_type: string
          lead_id: string
        }
        Insert: {
          answers?: Json
          created_at?: string
          form_version: string
          id?: string
          insurance_type: string
          lead_id: string
        }
        Update: {
          answers?: Json
          created_at?: string
          form_version?: string
          id?: string
          insurance_type?: string
          lead_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_insurances_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_outcomes: {
        Row: {
          created_at: string
          id: string
          lead_id: string
          meta_sent_at: string | null
          meta_status: string
          note: string | null
          occurred_at: string
          partner_id: string
          source: string
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          lead_id: string
          meta_sent_at?: string | null
          meta_status?: string
          note?: string | null
          occurred_at: string
          partner_id: string
          source: string
          status: string
        }
        Update: {
          created_at?: string
          id?: string
          lead_id?: string
          meta_sent_at?: string | null
          meta_status?: string
          note?: string | null
          occurred_at?: string
          partner_id?: string
          source?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_outcomes_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          address_id: string | null
          answers_purged_at: string | null
          attribution: Json | null
          birth_year: number | null
          rki_status: string | null
          city: string | null
          created_at: string
          email: string
          fbc: string | null
          fbp: string | null
          meta_ip_address: string | null
          meta_source_url: string | null
          meta_user_agent: string | null
          ghl_synced_at: string | null
          first_name: string
          id: string
          last_name: string
          membership: string | null
          search_reason: string | null
          phone: string
          postal_code: string | null
          street_address: string | null
          submission_id: string
          tracking_consent: boolean
          updated_at: string
        }
        Insert: {
          address_id?: string | null
          answers_purged_at?: string | null
          attribution?: Json | null
          birth_year?: number | null
          rki_status?: string | null
          city?: string | null
          created_at?: string
          email: string
          fbc?: string | null
          fbp?: string | null
          meta_ip_address?: string | null
          meta_source_url?: string | null
          meta_user_agent?: string | null
          ghl_synced_at?: string | null
          first_name: string
          id?: string
          last_name: string
          membership: string | null
          search_reason?: string | null
          phone: string
          postal_code?: string | null
          street_address?: string | null
          submission_id: string
          tracking_consent?: boolean
          updated_at?: string
        }
        Update: {
          address_id?: string | null
          answers_purged_at?: string | null
          attribution?: Json | null
          birth_year?: number | null
          rki_status?: string | null
          city?: string | null
          created_at?: string
          email?: string
          fbc?: string | null
          fbp?: string | null
          meta_ip_address?: string | null
          meta_source_url?: string | null
          meta_user_agent?: string | null
          ghl_synced_at?: string | null
          first_name?: string
          id?: string
          last_name?: string
          membership?: string | null
          search_reason?: string | null
          phone?: string
          postal_code?: string | null
          street_address?: string | null
          submission_id?: string
          tracking_consent?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      meta_ad_insights_daily: {
        Row: {
          ad_id: string
          ad_name: string | null
          adset_id: string | null
          adset_name: string | null
          campaign_id: string | null
          campaign_name: string | null
          currency: string
          day: string
          fetched_at: string
          impressions: number
          link_clicks: number
          meta_leads: number
          spend: number
        }
        Insert: {
          ad_id: string
          ad_name?: string | null
          adset_id?: string | null
          adset_name?: string | null
          campaign_id?: string | null
          campaign_name?: string | null
          currency?: string
          day: string
          fetched_at?: string
          impressions?: number
          link_clicks?: number
          meta_leads?: number
          spend?: number
        }
        Update: {
          ad_id?: string
          ad_name?: string | null
          adset_id?: string | null
          adset_name?: string | null
          campaign_id?: string | null
          campaign_name?: string | null
          currency?: string
          day?: string
          fetched_at?: string
          impressions?: number
          link_clicks?: number
          meta_leads?: number
          spend?: number
        }
        Relationships: []
      }
      partner_prices: {
        Row: {
          bad_leads_credited: boolean
          created_at: string
          note: string | null
          partner_id: string
          price_dkk: number
          valid_from: string
        }
        Insert: {
          bad_leads_credited?: boolean
          created_at?: string
          note?: string | null
          partner_id: string
          price_dkk: number
          valid_from: string
        }
        Update: {
          bad_leads_credited?: boolean
          created_at?: string
          note?: string | null
          partner_id?: string
          price_dkk?: number
          valid_from?: string
        }
        Relationships: []
      }
    }
    Views: {
      lead_delivery_revenue: {
        Row: {
          ad_id: string | null
          delivery_id: string | null
          lead_day: string | null
          lead_id: string | null
          partner_id: string | null
          partner_status: string | null
          price_dkk: number | null
          revenue_dkk: number | null
          status: string | null
          utm_campaign: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_deliveries_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      report_daily: {
        Row: {
          bad_leads: number | null
          contacted: number | null
          cost_per_lead_dkk: number | null
          day: string | null
          deliveries_failed: number | null
          deliveries_sent: number | null
          leads: number | null
          leads_from_ads: number | null
          link_clicks: number | null
          margin_dkk: number | null
          meta_leads: number | null
          quoted: number | null
          revenue_dkk: number | null
          sold: number | null
          spend_dkk: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      claim_lead_deliveries: {
        Args: { lease_seconds: number; max_rows: number; only_lead?: string }
        Returns: {
          attempts: number
          created_at: string
          ghl_attempts: number
          ghl_opportunity_id: string | null
          ghl_status: string | null
          ghl_synced_at: string | null
          id: string
          insurance_types: string[]
          last_error: string | null
          lead_id: string
          next_attempt_at: string
          partner_id: string
          partner_note: string | null
          partner_reference: string | null
          partner_status: string | null
          partner_status_at: string | null
          sent_at: string | null
          status: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "lead_deliveries"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      count_funnel_step: {
        Args: {
          p_event: string
          p_landing_page?: string
          p_step_id: string
          p_utm_campaign?: string
        }
        Returns: undefined
      }
      create_lead: { Args: { payload: Json }; Returns: string }
      purge_old_leads: {
        Args: { answers_after: string; delete_after: string }
        Returns: Json
      }
      report_ads: {
        Args: { p_from: string; p_to: string }
        Returns: {
          ad_id: string
          ad_name: string
          adset_id: string
          adset_name: string
          bad_leads: number
          campaign_id: string
          campaign_name: string
          cost_per_lead_dkk: number
          deliveries_sent: number
          leads: number
          link_clicks: number
          margin_dkk: number
          meta_leads: number
          quoted: number
          revenue_dkk: number
          sold: number
          spend_dkk: number
        }[]
      }
      upsert_meta_ad_insights: { Args: { p_rows: Json }; Returns: number }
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
