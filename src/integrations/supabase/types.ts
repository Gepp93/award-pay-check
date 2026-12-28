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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      award_pages: {
        Row: {
          award_code: string
          body_json: NonNullable<Json>
          created_at: string
          generated_at: string | null
          meta_description: string
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          award_code: string
          body_json?: NonNullable<Json>
          created_at?: string
          generated_at?: string | null
          meta_description: string
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          award_code?: string
          body_json?: NonNullable<Json>
          created_at?: string
          generated_at?: string | null
          meta_description?: string
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "award_pages_award_code_fkey"
            columns: ["award_code"]
            isOneToOne: false
            referencedRelation: "awards"
            referencedColumns: ["award_code"]
          },
        ]
      }
      awards: {
        Row: {
          award_code: string
          created_at: string
          effective_date: string | null
          industry: string | null
          name: string
          rates_json: Json | null
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          award_code: string
          created_at?: string
          effective_date?: string | null
          industry?: string | null
          name: string
          rates_json?: Json | null
          slug: string
          updated_at?: string
        }
        Update: {
          award_code?: string
          created_at?: string
          effective_date?: string | null
          industry?: string | null
          name?: string
          rates_json?: Json | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      calculations: {
        Row: {
          breakdown: NonNullable<Json>
          created_at: string | null
          id: string
          shift_data: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          breakdown: NonNullable<Json>
          created_at?: string | null
          id?: string
          shift_data: NonNullable<Json>
          user_id: string
        }
        Update: {
          breakdown?: NonNullable<Json>
          created_at?: string | null
          id?: string
          shift_data?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      employer_enquiries: {
        Row: {
          business_name: string
          consent: boolean
          contact_name: string
          created_at: string
          employee_count: string
          id: string
          industry: string
          message: string
          notified_at: string | null
          phone: string | null
          sender_hash: string
          service: string
          work_email: string
        }
        ComputedFields: never
        Insert: {
          business_name: string
          consent: boolean
          contact_name: string
          created_at?: string
          employee_count: string
          id?: string
          industry: string
          message: string
          notified_at?: string | null
          phone?: string | null
          sender_hash: string
          service: string
          work_email: string
        }
        Update: {
          business_name?: string
          consent?: boolean
          contact_name?: string
          created_at?: string
          employee_count?: string
          id?: string
          industry?: string
          message?: string
          notified_at?: string | null
          phone?: string | null
          sender_hash?: string
          service?: string
          work_email?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          calculation_data: Json | null
          created_at: string | null
          email: string
          id: string
          payment_status: string | null
          product_purchased: string | null
          shift_details: Json | null
          stripe_session_id: string | null
        }
        ComputedFields: never
        Insert: {
          calculation_data?: Json | null
          created_at?: string | null
          email: string
          id?: string
          payment_status?: string | null
          product_purchased?: string | null
          shift_details?: Json | null
          stripe_session_id?: string | null
        }
        Update: {
          calculation_data?: Json | null
          created_at?: string | null
          email?: string
          id?: string
          payment_status?: string | null
          product_purchased?: string | null
          shift_details?: Json | null
          stripe_session_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          award_code: string | null
          award_id: string | null
          award_name: string | null
          calc_count: number | null
          classification_fixed_id: string | null
          classification_name: string | null
          created_at: string | null
          email: string | null
          employment_type: string | null
          id: string
          industry: string | null
          job_type: string | null
          onboarding_completed: boolean | null
          stripe_customer_id: string | null
          subscription_status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          award_code?: string | null
          award_id?: string | null
          award_name?: string | null
          calc_count?: number | null
          classification_fixed_id?: string | null
          classification_name?: string | null
          created_at?: string | null
          email?: string | null
          employment_type?: string | null
          id: string
          industry?: string | null
          job_type?: string | null
          onboarding_completed?: boolean | null
          stripe_customer_id?: string | null
          subscription_status?: string | null
          updated_at?: string | null
        }
        Update: {
          award_code?: string | null
          award_id?: string | null
          award_name?: string | null
          calc_count?: number | null
          classification_fixed_id?: string | null
          classification_name?: string | null
          created_at?: string | null
          email?: string | null
          employment_type?: string | null
          id?: string
          industry?: string | null
          job_type?: string | null
          onboarding_completed?: boolean | null
          stripe_customer_id?: string | null
          subscription_status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          bucket: string
          count: number
          window_start: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          count?: number
          window_start?: string
        }
        Update: {
          bucket?: string
          count?: number
          window_start?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          email: string | null
          id: string
          inputs: NonNullable<Json>
          owed_amount: number
          payment_status: string
          product: string
          result: NonNullable<Json>
          stripe_session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          inputs: NonNullable<Json>
          owed_amount?: number
          payment_status?: string
          product: string
          result: NonNullable<Json>
          stripe_session_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          inputs?: NonNullable<Json>
          owed_amount?: number
          payment_status?: string
          product?: string
          result?: NonNullable<Json>
          stripe_session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      subscription_purchases: {
        Row: {
          created_at: string
          email: string | null
          expires_at: string | null
          id: string
          product: string
          report_id: string | null
          status: string
          stripe_session_id: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          expires_at?: string | null
          id?: string
          product?: string
          report_id?: string | null
          status?: string
          stripe_session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          expires_at?: string | null
          id?: string
          product?: string
          report_id?: string | null
          status?: string
          stripe_session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscription_purchases_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
        ]
      }
      tier_purchases: {
        Row: {
          checkout_account_email: string | null
          created_at: string
          guest: boolean
          id: string
          legacy_report_id: string | null
          payment_link_id: string
          price_id: string
          product: string
          report_id: string | null
          status: string
          stripe_customer_id: string | null
          stripe_session_id: string | null
          stripe_subscription_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          checkout_account_email?: string | null
          created_at?: string
          guest?: boolean
          id?: string
          legacy_report_id?: string | null
          payment_link_id: string
          price_id: string
          product: string
          report_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          user_id?: string | null
        }
        Update: {
          checkout_account_email?: string | null
          created_at?: string
          guest?: boolean
          id?: string
          legacy_report_id?: string | null
          payment_link_id?: string
          price_id?: string
          product?: string
          report_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tier_purchases_legacy_report_id_fkey"
            columns: ["legacy_report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tier_purchases_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "v2_paid_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      tier_sandbox_events: {
        Row: {
          created_at: string
          event_id: string
          stripe_session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          stripe_session_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          stripe_session_id?: string
        }
        Relationships: []
      }
      tier_sandbox_purchases: {
        Row: {
          checkout_account_email: string | null
          created_at: string
          id: string
          legacy_report_id: string | null
          payment_link_id: string
          price_id: string
          product: string
          report_id: string | null
          status: string
          stripe_customer_id: string | null
          stripe_session_id: string | null
          stripe_subscription_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checkout_account_email?: string | null
          created_at?: string
          id?: string
          legacy_report_id?: string | null
          payment_link_id: string
          price_id: string
          product: string
          report_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          user_id: string
        }
        Update: {
          checkout_account_email?: string | null
          created_at?: string
          id?: string
          legacy_report_id?: string | null
          payment_link_id?: string
          price_id?: string
          product?: string
          report_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      tier_sandbox_reports: {
        Row: {
          assessment_status: string
          assessment_unlocked: boolean
          created_at: string
          id: string
          pdf_unlocked: boolean
          request: NonNullable<Json>
          result: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assessment_status: string
          assessment_unlocked?: boolean
          created_at?: string
          id?: string
          pdf_unlocked?: boolean
          request: NonNullable<Json>
          result: NonNullable<Json>
          user_id: string
        }
        Update: {
          assessment_status?: string
          assessment_unlocked?: boolean
          created_at?: string
          id?: string
          pdf_unlocked?: boolean
          request?: NonNullable<Json>
          result?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      tier_sandbox_transactions: {
        Row: {
          checkout_account_email: string
          created_at: string
          legacy_report_id: string | null
          payment_link_id: string
          price_id: string
          product: string
          purchase_id: string
          report_id: string | null
          stripe_customer_id: string | null
          stripe_session_id: string
          stripe_subscription_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checkout_account_email: string
          created_at?: string
          legacy_report_id?: string | null
          payment_link_id: string
          price_id: string
          product: string
          purchase_id: string
          report_id?: string | null
          stripe_customer_id?: string | null
          stripe_session_id: string
          stripe_subscription_id?: string | null
          user_id: string
        }
        Update: {
          checkout_account_email?: string
          created_at?: string
          legacy_report_id?: string | null
          payment_link_id?: string
          price_id?: string
          product?: string
          purchase_id?: string
          report_id?: string | null
          stripe_customer_id?: string | null
          stripe_session_id?: string
          stripe_subscription_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      tier_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          last_event_created: number
          paid_through: string | null
          price_id: string
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          last_event_created?: number
          paid_through?: string | null
          price_id: string
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          last_event_created?: number
          paid_through?: string | null
          price_id?: string
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tier_transaction_events: {
        Row: {
          created_at: string
          event_id: string
          stripe_session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          stripe_session_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          stripe_session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tier_transaction_events_stripe_session_id_fkey"
            columns: ["stripe_session_id"]
            isOneToOne: false
            referencedRelation: "tier_transactions"
            referencedColumns: ["stripe_session_id"]
          },
        ]
      }
      tier_transactions: {
        Row: {
          checkout_account_email: string
          created_at: string
          legacy_report_id: string | null
          payment_link_id: string
          price_id: string
          product: string
          purchase_id: string
          report_id: string | null
          stripe_customer_id: string | null
          stripe_session_id: string
          stripe_subscription_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          checkout_account_email: string
          created_at?: string
          legacy_report_id?: string | null
          payment_link_id: string
          price_id: string
          product: string
          purchase_id: string
          report_id?: string | null
          stripe_customer_id?: string | null
          stripe_session_id: string
          stripe_subscription_id?: string | null
          user_id?: string | null
        }
        Update: {
          checkout_account_email?: string
          created_at?: string
          legacy_report_id?: string | null
          payment_link_id?: string
          price_id?: string
          product?: string
          purchase_id?: string
          report_id?: string | null
          stripe_customer_id?: string | null
          stripe_session_id?: string
          stripe_subscription_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tier_transactions_legacy_report_id_fkey"
            columns: ["legacy_report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tier_transactions_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "tier_purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tier_transactions_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "v2_paid_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      tier_webhook_events: {
        Row: {
          created_at: string
          event_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
        }
        Relationships: []
      }
      user_credits: {
        Row: {
          credits: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          credits?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          credits?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      v2_paid_reports: {
        Row: {
          assessment_status: string
          assessment_unlocked: boolean
          created_at: string
          id: string
          pdf_unlocked: boolean
          request: NonNullable<Json>
          result: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assessment_status: string
          assessment_unlocked?: boolean
          created_at?: string
          id?: string
          pdf_unlocked?: boolean
          request: NonNullable<Json>
          result: NonNullable<Json>
          user_id: string
        }
        Update: {
          assessment_status?: string
          assessment_unlocked?: boolean
          created_at?: string
          id?: string
          pdf_unlocked?: boolean
          request?: NonNullable<Json>
          result?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_my_passes: { Args: Record<PropertyKey, never>; Returns: number }
      claim_my_tier_purchases: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      complete_pass_purchase: {
        Args: {
          p_email: string
          p_product: string
          p_purchase_id: string
          p_session_id: string
        }
        Returns: undefined
      }
      fulfil_tier_purchase: {
        Args: {
          p_customer_id: string
          p_event_id: string
          p_price_id: string
          p_purchase_id: string
          p_session_id: string
          p_subscription_id: string
        }
        Returns: boolean
      }
      get_purchase_status: {
        Args: { p_id: string }
        Returns: {
          expires_at: string
          product: string
          status: string
        }[]
      }
      get_report_view: { Args: { p_report_id: string }; Returns: Json }
      get_subscription_status: {
        Args: { purchase_id: string }
        Returns: {
          email: string
          status: string
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_rate_limit: {
        Args: { _bucket: string; _limit: number; _window_seconds: number }
        Returns: {
          allowed: boolean
          count: number
          retry_after: number
        }[]
      }
      list_my_reports: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          id: string
          owed_amount: number
          payment_status: string
          result: Json
        }[]
      }
      record_tier_sandbox_transaction: {
        Args: {
          p_customer_id: string
          p_event_id: string
          p_price_id: string
          p_purchase_id: string
          p_session_id: string
          p_subscription_id: string
        }
        Returns: boolean
      }
      record_tier_transaction: {
        Args: {
          p_customer_id: string
          p_event_id: string
          p_payer_email?: string
          p_price_id: string
          p_purchase_id: string
          p_session_id: string
          p_subscription_id: string
        }
        Returns: boolean
      }
      report_teaser: { Args: { r: Json }; Returns: Json }
      resolve_pass_purchase: {
        Args: { p_purchase_id?: string; p_session_id?: string }
        Returns: {
          expires_at: string
          product: string
          report_id: string
          status: string
        }[]
      }
      revoke_tier_purchase: {
        Args: { p_event_id: string; p_session_id: string }
        Returns: boolean
      }
      sync_tier_subscription: {
        Args: {
          p_cancel_at_period_end: boolean
          p_customer_id: string
          p_event_created: number
          p_event_id: string
          p_paid_through: string
          p_price_id: string
          p_status: string
          p_subscription_id: string
        }
        Returns: boolean
      }
      unlock_report_with_pass: {
        Args: { p_report_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
