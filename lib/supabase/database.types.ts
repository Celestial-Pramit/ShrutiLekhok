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
      profiles: {
        Row: {
          account_status: string
          created_at: string
          display_name: string
          id: string
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_status?: string
          created_at?: string
          display_name: string
          id: string
          role: string
          updated_at?: string
        }
        Update: {
          account_status?: string
          created_at?: string
          display_name?: string
          id?: string
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_availability: {
        Args: { district: string; ends: string; starts: string }
        Returns: string
      }
      archive_exam_plan: { Args: { plan: string }; Returns: undefined }
      check_academic_limit: {
        Args: { candidate: string; qualification: string }
        Returns: Json
      }
      create_exam_plan: { Args: { details: Json }; Returns: string }
      district_bands: {
        Args: Record<PropertyKey, never>
        Returns: {
          calculated_at: string
          demand_band: string
          district_code: string
          gap_band: string
          source_mode: string
          supply_band: string
          suppressed: boolean
          window_end: string
          window_start: string
        }[]
      }
      expire_invitations: { Args: { plan: string }; Returns: number }
      find_scribes: {
        Args: { plan: string; requested_slot: string }
        Returns: {
          display_name: string
          education_level: string
          languages: string[]
          scribe_id: string
          skills: string[]
          subjects: string[]
        }[]
      }
      get_audit_log: { Args: { page_offset?: number }; Returns: Json }
      get_decision_history: { Args: { nomination: string }; Returns: Json }
      get_districts: {
        Args: Record<PropertyKey, never>
        Returns: {
          code: string
          name_bn: string
          name_en: string
        }[]
      }
      get_exam_plan: { Args: { plan: string }; Returns: Json }
      get_invitation_details: { Args: { nomination: string }; Returns: Json }
      get_match_availability_summary: {
        Args: { plan: string; requested_slot: string }
        Returns: Json
      }
      get_messages: {
        Args: { page_offset?: number; thread: string }
        Returns: Json
      }
      get_my_availability: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_contact: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_conversations: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_exam_plans: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_invitations: { Args: { page_offset?: number }; Returns: Json }
      get_my_next_steps: { Args: { plan: string }; Returns: Json }
      get_my_plan_summary: { Args: { plan: string }; Returns: Json }
      get_my_reports: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_scribe_profile: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_verification_status: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_official_link: { Args: Record<PropertyKey, never>; Returns: Json }
      get_plan_nominations: { Args: { plan: string }; Returns: Json }
      get_policy_faqs: { Args: { locale_code: string }; Returns: Json }
      get_reports: { Args: { page_offset?: number }; Returns: Json }
      get_timeline: { Args: { plan: string }; Returns: Json }
      get_verification_queue: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      invite_scribe: {
        Args: {
          expiry?: string
          plan: string
          requested_slot: string
          scribe: string
        }
        Returns: string
      }
      my_impact: {
        Args: Record<PropertyKey, never>
        Returns: {
          badge: string
          students_helped: number
        }[]
      }
      nomination_action: {
        Args: { nomination: string; op: string }
        Returns: undefined
      }
      plan_progress: {
        Args: { plan: string }
        Returns: {
          done: number
          milestone_date: string
          reported_ready: boolean
          required: number
        }[]
      }
      remove_availability: { Args: { window_id: string }; Returns: string }
      remove_exam_session: {
        Args: { plan: string; session_id: string }
        Returns: undefined
      }
      replace_scribe: {
        Args: { expiry?: string; new_scribe: string; nomination: string }
        Returns: string
      }
      report_accommodation: {
        Args: { outcome: string; plan: string }
        Returns: undefined
      }
      report_decision: {
        Args: { decision: string; nomination: string; reason?: string }
        Returns: undefined
      }
      report_help: {
        Args: { nomination: string; plan: string }
        Returns: undefined
      }
      report_message: {
        Args: { details?: string; message: string; reason: string }
        Returns: string
      }
      report_milestone: {
        Args: { outcome: string; plan: string }
        Returns: undefined
      }
      report_submission: {
        Args: {
          method?: string
          office?: string
          plan: string
          reference_no?: string
          submitted_on: string
        }
        Returns: undefined
      }
      reveal_contact: { Args: { nomination: string }; Returns: string }
      review_report: {
        Args: { outcome: string; report: string; restrict_account?: boolean }
        Returns: undefined
      }
      review_scribe: {
        Args: { outcome: string; review_id: string }
        Returns: undefined
      }
      search_policy: {
        Args: { locale_code: string; query_text: string }
        Returns: Json
      }
      send_message: {
        Args: { content: string; request_key: string; thread: string }
        Returns: string
      }
      set_checklist_item: {
        Args: { done: boolean; item: string; plan: string }
        Returns: undefined
      }
      set_contact: {
        Args: { allow_reveal: boolean; phone: string }
        Returns: undefined
      }
      set_phase_complete: {
        Args: { done: boolean; phase: string; plan: string }
        Returns: undefined
      }
      set_thread_block: {
        Args: { blocked: boolean; thread: string }
        Returns: undefined
      }
      submit_verification: { Args: Record<PropertyKey, never>; Returns: string }
      update_availability: {
        Args: {
          district: string
          ends: string
          starts: string
          window_id: string
        }
        Returns: string
      }
      update_exam_plan: {
        Args: { details: Json; plan: string }
        Returns: string
      }
      upsert_exam_session: {
        Args: {
          ends: string
          extra_minutes?: number
          plan: string
          session_id?: string
          starts: string
        }
        Returns: string
      }
      upsert_scribe_profile: {
        Args: {
          backup: boolean
          district: string
          education: string
          institution: string
          langs: string[]
          opt_in: boolean
          skills_list: string[]
          subjects_list: string[]
          visible: boolean
        }
        Returns: Json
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
