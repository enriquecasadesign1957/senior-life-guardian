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
      alert_logs: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          acknowledgement_by_name: string | null
          acknowledgement_expires_at: string | null
          acknowledgement_token: string | null
          created_at: string
          error_message: string | null
          event_type: string
          gps_accuracy: number | null
          gps_lat: number | null
          gps_lng: number | null
          id: string
          metadata: Json | null
          recipients: Json | null
          status: string
          contract_signup_id: string | null
        }
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          acknowledgement_by_name?: string | null
          acknowledgement_expires_at?: string | null
          acknowledgement_token?: string | null
          created_at?: string
          error_message?: string | null
          event_type: string
          gps_accuracy?: number | null
          gps_lat?: number | null
          gps_lng?: number | null
          id?: string
          metadata?: Json | null
          recipients?: Json | null
          status?: string
          contract_signup_id?: string | null
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          acknowledgement_by_name?: string | null
          acknowledgement_expires_at?: string | null
          acknowledgement_token?: string | null
          created_at?: string
          error_message?: string | null
          event_type?: string
          gps_accuracy?: number | null
          gps_lat?: number | null
          gps_lng?: number | null
          id?: string
          metadata?: Json | null
          recipients?: Json | null
          status?: string
          contract_signup_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alert_logs_contract_signup_id_fkey"
            columns: ["contract_signup_id"]
            isOneToOne: false
            referencedRelation: "contract_signups"
            referencedColumns: ["id"]
          },
        ]
      }
      metricas_latencia: {
        Row: {
          alert_log_id: string | null
          algorithm: string | null
          contract_signup_id: string | null
          created_at: string
          id: string
          tiempo_supabase: number | null
          tiempo_twilio_api: number
          training: boolean
          twilio_calls: Json | null
        }
        Insert: {
          alert_log_id?: string | null
          algorithm?: string | null
          contract_signup_id?: string | null
          created_at?: string
          id?: string
          tiempo_supabase?: number | null
          tiempo_twilio_api?: number
          training?: boolean
          twilio_calls?: Json | null
        }
        Update: {
          alert_log_id?: string | null
          algorithm?: string | null
          contract_signup_id?: string | null
          created_at?: string
          id?: string
          tiempo_supabase?: number | null
          tiempo_twilio_api?: number
          training?: boolean
          twilio_calls?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "metricas_latencia_alert_log_id_fkey"
            columns: ["alert_log_id"]
            isOneToOne: false
            referencedRelation: "alert_logs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "metricas_latencia_contract_signup_id_fkey"
            columns: ["contract_signup_id"]
            isOneToOne: false
            referencedRelation: "contract_signups"
            referencedColumns: ["id"]
          },
        ]
      }
      device_status: {
        Row: {
          app_version: string | null
          battery_level: number | null
          gps_enabled: boolean | null
          internet_connected: boolean | null
          last_lat: number | null
          last_lng: number | null
          last_location_at: string | null
          last_seen_at: string
          contract_signup_id: string
          updated_at: string
        }
        Insert: {
          app_version?: string | null
          battery_level?: number | null
          gps_enabled?: boolean | null
          internet_connected?: boolean | null
          last_lat?: number | null
          last_lng?: number | null
          last_location_at?: string | null
          last_seen_at?: string
          contract_signup_id: string
          updated_at?: string
        }
        Update: {
          app_version?: string | null
          battery_level?: number | null
          gps_enabled?: boolean | null
          internet_connected?: boolean | null
          last_lat?: number | null
          last_lng?: number | null
          last_location_at?: string | null
          last_seen_at?: string
          contract_signup_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      emergency_contacts: {
        Row: {
          activo: boolean
          created_at: string
          id: string
          nombre: string
          parentesco: string
          prioridad: number
          recibe_llamada: boolean
          recibe_sms: boolean
          recibe_whatsapp: boolean
          telefono: string
          tipo_contacto: string
          contract_signup_id: string
          whatsapp: string | null
        }
        Insert: {
          activo?: boolean
          created_at?: string
          id?: string
          nombre: string
          parentesco: string
          prioridad?: number
          recibe_llamada?: boolean
          recibe_sms?: boolean
          recibe_whatsapp?: boolean
          telefono: string
          tipo_contacto?: string
          contract_signup_id: string
          whatsapp?: string | null
        }
        Update: {
          activo?: boolean
          created_at?: string
          id?: string
          nombre?: string
          parentesco?: string
          prioridad?: number
          recibe_llamada?: boolean
          recibe_sms?: boolean
          recibe_whatsapp?: boolean
          telefono?: string
          tipo_contacto?: string
          contract_signup_id?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      family_access_log: {
        Row: {
          action: string
          created_at: string
          family_member_id: string | null
          id: string
          metadata: Json | null
          contract_signup_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          family_member_id?: string | null
          id?: string
          metadata?: Json | null
          contract_signup_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          family_member_id?: string | null
          id?: string
          metadata?: Json | null
          contract_signup_id?: string | null
        }
        Relationships: []
      }
      family_login_codes: {
        Row: {
          attempts: number
          code_hash: string
          consumed_at: string | null
          created_at: string
          expires_at: string
          id: string
          telefono: string
        }
        Insert: {
          attempts?: number
          code_hash: string
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          id?: string
          telefono: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          telefono?: string
        }
        Relationships: []
      }
      family_members: {
        Row: {
          activo: boolean
          created_at: string
          email: string | null
          id: string
          nombre: string
          parentesco: string | null
          telefono: string
          contract_signup_id: string
          updated_at: string
        }
        Insert: {
          activo?: boolean
          created_at?: string
          email?: string | null
          id?: string
          nombre: string
          parentesco?: string | null
          telefono: string
          contract_signup_id: string
          updated_at?: string
        }
        Update: {
          activo?: boolean
          created_at?: string
          email?: string | null
          id?: string
          nombre?: string
          parentesco?: string | null
          telefono?: string
          contract_signup_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      location_requests: {
        Row: {
          accuracy: number | null
          contract_signup_id: string
          expires_at: string
          family_member_id: string
          fulfilled_at: string | null
          id: string
          lat: number | null
          lng: number | null
          located_at: string | null
          requested_at: string
          source: string | null
          status: string
        }
        Insert: {
          accuracy?: number | null
          contract_signup_id: string
          expires_at: string
          family_member_id: string
          fulfilled_at?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          located_at?: string | null
          requested_at?: string
          source?: string | null
          status?: string
        }
        Update: {
          accuracy?: number | null
          contract_signup_id?: string
          expires_at?: string
          family_member_id?: string
          fulfilled_at?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          located_at?: string | null
          requested_at?: string
          source?: string | null
          status?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      contract_signups: {
        Row: {
          created_at: string
          direccion: string | null
          discount_code: string | null
          discount_code_id: string | null
          discount_partner: string | null
          discount_percent: number | null
          email: string
          id: string
          last_payment_at: string | null
          list_price: number | null
          nombre: string
          onboarding_completed: boolean
          oneclick_card_last4: string | null
          oneclick_inscription_status: string | null
          oneclick_inscription_token: string | null
          oneclick_mall_buy_order: string | null
          oneclick_store_buy_order: string | null
          oneclick_tbk_user: string | null
          oneclick_username: string | null
          payment_provider: string
          payment_status: string
          periodo: string
          plan: string
          purchase_mode: string
          renewal_date: string | null
          recurring_billing_consent_version: string | null
          recurring_billing_consented_at: string | null
          recurring_billing_charge_for: string | null
          subscription_status: string
          telefono: string
          updated_at: string
          webpay_amount: number | null
          webpay_authorization_code: string | null
          webpay_buy_order: string | null
          webpay_environment: string | null
          webpay_response_code: number | null
          webpay_session_id: string | null
          webpay_token: string | null
          whatsapp_activated: boolean
          tarjeta_vecino_rut: string | null
          tarjeta_vecino_estado: string | null
          tarjeta_vecino_tipo: string | null
          tarjeta_vecino_checked_at: string | null
        }
        Insert: {
          created_at?: string
          direccion?: string | null
          discount_code?: string | null
          discount_code_id?: string | null
          discount_partner?: string | null
          discount_percent?: number | null
          email: string
          id?: string
          last_payment_at?: string | null
          list_price?: number | null
          nombre: string
          onboarding_completed?: boolean
          oneclick_card_last4?: string | null
          oneclick_inscription_status?: string | null
          oneclick_inscription_token?: string | null
          oneclick_mall_buy_order?: string | null
          oneclick_store_buy_order?: string | null
          oneclick_tbk_user?: string | null
          oneclick_username?: string | null
          payment_provider?: string
          payment_status?: string
          periodo?: string
          plan?: string
          purchase_mode?: string
          renewal_date?: string | null
          recurring_billing_consent_version?: string | null
          recurring_billing_consented_at?: string | null
          recurring_billing_charge_for?: string | null
          subscription_status?: string
          telefono: string
          updated_at?: string
          webpay_amount?: number | null
          webpay_authorization_code?: string | null
          webpay_buy_order?: string | null
          webpay_environment?: string | null
          webpay_response_code?: number | null
          webpay_session_id?: string | null
          webpay_token?: string | null
          whatsapp_activated?: boolean
          tarjeta_vecino_rut?: string | null
          tarjeta_vecino_estado?: string | null
          tarjeta_vecino_tipo?: string | null
          tarjeta_vecino_checked_at?: string | null
        }
        Update: {
          created_at?: string
          direccion?: string | null
          discount_code?: string | null
          discount_code_id?: string | null
          discount_partner?: string | null
          discount_percent?: number | null
          email?: string
          id?: string
          last_payment_at?: string | null
          list_price?: number | null
          nombre?: string
          onboarding_completed?: boolean
          oneclick_card_last4?: string | null
          oneclick_inscription_status?: string | null
          oneclick_inscription_token?: string | null
          oneclick_mall_buy_order?: string | null
          oneclick_store_buy_order?: string | null
          oneclick_tbk_user?: string | null
          oneclick_username?: string | null
          payment_provider?: string
          payment_status?: string
          periodo?: string
          plan?: string
          purchase_mode?: string
          renewal_date?: string | null
          recurring_billing_consent_version?: string | null
          recurring_billing_consented_at?: string | null
          recurring_billing_charge_for?: string | null
          subscription_status?: string
          telefono?: string
          updated_at?: string
          webpay_amount?: number | null
          webpay_authorization_code?: string | null
          webpay_buy_order?: string | null
          webpay_environment?: string | null
          webpay_response_code?: number | null
          webpay_session_id?: string | null
          webpay_token?: string | null
          whatsapp_activated?: boolean
          tarjeta_vecino_rut?: string | null
          tarjeta_vecino_estado?: string | null
          tarjeta_vecino_tipo?: string | null
          tarjeta_vecino_checked_at?: string | null
        }
        Relationships: []
      }
      discount_codes: {
        Row: {
          active: boolean
          applies_annual: boolean
          applies_monthly: boolean
          code: string
          created_at: string
          id: string
          label: string
          max_redemptions: number | null
          notes: string | null
          one_per_customer: boolean
          partner_slug: string
          percent_off: number
          redemption_count: number
          updated_at: string
          valid_from: string | null
          valid_until: string | null
        }
        Insert: {
          active?: boolean
          applies_annual?: boolean
          applies_monthly?: boolean
          code: string
          created_at?: string
          id?: string
          label: string
          max_redemptions?: number | null
          notes?: string | null
          one_per_customer?: boolean
          partner_slug: string
          percent_off: number
          redemption_count?: number
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          active?: boolean
          applies_annual?: boolean
          applies_monthly?: boolean
          code?: string
          created_at?: string
          id?: string
          label?: string
          max_redemptions?: number | null
          notes?: string | null
          one_per_customer?: boolean
          partner_slug?: string
          percent_off?: number
          redemption_count?: number
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: []
      }
      user_pins: {
        Row: {
          created_at: string
          pin_hash: string
          contract_signup_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          pin_hash: string
          contract_signup_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          pin_hash?: string
          contract_signup_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          family_member_id: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          contract_signup_id: string
        }
        Insert: {
          created_at?: string
          family_member_id?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          contract_signup_id: string
        }
        Update: {
          created_at?: string
          family_member_id?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          contract_signup_id?: string
        }
        Relationships: []
      }
      oneclick_transactions: {
        Row: {
          amount: number
          authorization_code: string | null
          contract_signup_id: string | null
          created_at: string
          environment: string
          id: string
          mall_buy_order: string
          operation: string
          payment_type_code: string | null
          raw_response: Json | null
          response_code: number | null
          status: string
          store_buy_order: string
          updated_at: string
        }
        Insert: {
          amount: number
          authorization_code?: string | null
          contract_signup_id?: string | null
          created_at?: string
          environment?: string
          id?: string
          mall_buy_order: string
          operation?: string
          payment_type_code?: string | null
          raw_response?: Json | null
          response_code?: number | null
          status?: string
          store_buy_order: string
          updated_at?: string
        }
        Update: {
          amount?: number
          authorization_code?: string | null
          contract_signup_id?: string | null
          created_at?: string
          environment?: string
          id?: string
          mall_buy_order?: string
          operation?: string
          payment_type_code?: string | null
          raw_response?: Json | null
          response_code?: number | null
          status?: string
          store_buy_order?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "oneclick_transactions_contract_signup_id_fkey"
            columns: ["contract_signup_id"]
            isOneToOne: false
            referencedRelation: "contract_signups"
            referencedColumns: ["id"]
          },
        ]
      }
      webpay_transactions: {
        Row: {
          amount: number
          authorization_code: string | null
          buy_order: string
          card_last4: string | null
          created_at: string
          environment: string
          id: string
          payment_type_code: string | null
          raw_response: Json | null
          response_code: number | null
          session_id: string | null
          status: string
          token: string | null
          contract_signup_id: string | null
          updated_at: string
        }
        Insert: {
          amount: number
          authorization_code?: string | null
          buy_order: string
          card_last4?: string | null
          created_at?: string
          environment?: string
          id?: string
          payment_type_code?: string | null
          raw_response?: Json | null
          response_code?: number | null
          session_id?: string | null
          status?: string
          token?: string | null
          contract_signup_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          authorization_code?: string | null
          buy_order?: string
          card_last4?: string | null
          created_at?: string
          environment?: string
          id?: string
          payment_type_code?: string | null
          raw_response?: Json | null
          response_code?: number | null
          session_id?: string | null
          status?: string
          token?: string | null
          contract_signup_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "webpay_transactions_contract_signup_id_fkey"
            columns: ["contract_signup_id"]
            isOneToOne: false
            referencedRelation: "contract_signups"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
    }
    Enums: {
      app_role: "senior" | "family_member" | "admin"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["senior", "family_member", "admin"],
    },
  },
} as const
