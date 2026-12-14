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
    PostgrestVersion: "17.1"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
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
  public: {
    Tables: {
      applications: {
        Row: {
          access_token: string
          admission_deadline: string | null
          admission_no: string | null
          admission_type: Database["public"]["Enums"]["admission_type"]
          admitted_at: string | null
          assigned_class_id: string | null
          birth_reg_no: string | null
          cancel_reason: string | null
          class_level_id: string | null
          created_at: string
          date_of_birth: string
          department_id: string
          email: string
          exam_at: string | null
          exam_notified_at: string | null
          exam_venue: string | null
          examined_at: string | null
          examined_by: string | null
          examiner_remark: string | null
          father_name: string
          father_occupation: string | null
          guardian_mobile: string
          guardian_name: string
          guardian_pledge: boolean
          guardian_relation: string
          id: string
          last_class_studied: string | null
          last_exam_result: string | null
          marks_obtained: number | null
          mother_name: string
          mother_occupation: string | null
          perm_address: string
          perm_district: string
          perm_division: string
          perm_post_office: string
          perm_upazila: string
          photo_path: string | null
          pledge_accepted_at: string
          pres_address: string
          pres_district: string
          pres_division: string
          pres_post_office: string
          pres_upazila: string
          prev_institution: string | null
          prev_institution_address: string | null
          receipt_no: string | null
          reg_no: string
          residency: Database["public"]["Enums"]["residency_type"]
          result_published_at: string | null
          session_label: string
          staff_note: string | null
          status: Database["public"]["Enums"]["application_status"]
          student_name: string
          student_pledge: boolean
          total_marks: number | null
          updated_at: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          admission_deadline?: string | null
          admission_no?: string | null
          admission_type: Database["public"]["Enums"]["admission_type"]
          admitted_at?: string | null
          assigned_class_id?: string | null
          birth_reg_no?: string | null
          cancel_reason?: string | null
          class_level_id?: string | null
          created_at?: string
          date_of_birth: string
          department_id: string
          email: string
          exam_at?: string | null
          exam_notified_at?: string | null
          exam_venue?: string | null
          examined_at?: string | null
          examined_by?: string | null
          examiner_remark?: string | null
          father_name: string
          father_occupation?: string | null
          guardian_mobile: string
          guardian_name: string
          guardian_pledge: boolean
          guardian_relation: string
          id?: string
          last_class_studied?: string | null
          last_exam_result?: string | null
          marks_obtained?: number | null
          mother_name: string
          mother_occupation?: string | null
          perm_address: string
          perm_district: string
          perm_division: string
          perm_post_office: string
          perm_upazila: string
          photo_path?: string | null
          pledge_accepted_at?: string
          pres_address: string
          pres_district: string
          pres_division: string
          pres_post_office: string
          pres_upazila: string
          prev_institution?: string | null
          prev_institution_address?: string | null
          receipt_no?: string | null
          reg_no: string
          residency: Database["public"]["Enums"]["residency_type"]
          result_published_at?: string | null
          session_label: string
          staff_note?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          student_name: string
          student_pledge: boolean
          total_marks?: number | null
          updated_at?: string
          whatsapp: string
        }
        Update: {
          access_token?: string
          admission_deadline?: string | null
          admission_no?: string | null
          admission_type?: Database["public"]["Enums"]["admission_type"]
          admitted_at?: string | null
          assigned_class_id?: string | null
          birth_reg_no?: string | null
          cancel_reason?: string | null
          class_level_id?: string | null
          created_at?: string
          date_of_birth?: string
          department_id?: string
          email?: string
          exam_at?: string | null
          exam_notified_at?: string | null
          exam_venue?: string | null
          examined_at?: string | null
          examined_by?: string | null
          examiner_remark?: string | null
          father_name?: string
          father_occupation?: string | null
          guardian_mobile?: string
          guardian_name?: string
          guardian_pledge?: boolean
          guardian_relation?: string
          id?: string
          last_class_studied?: string | null
          last_exam_result?: string | null
          marks_obtained?: number | null
          mother_name?: string
          mother_occupation?: string | null
          perm_address?: string
          perm_district?: string
          perm_division?: string
          perm_post_office?: string
          perm_upazila?: string
          photo_path?: string | null
          pledge_accepted_at?: string
          pres_address?: string
          pres_district?: string
          pres_division?: string
          pres_post_office?: string
          pres_upazila?: string
          prev_institution?: string | null
          prev_institution_address?: string | null
          receipt_no?: string | null
          reg_no?: string
          residency?: Database["public"]["Enums"]["residency_type"]
          result_published_at?: string | null
          session_label?: string
          staff_note?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          student_name?: string
          student_pledge?: boolean
          total_marks?: number | null
          updated_at?: string
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_assigned_class_id_fkey"
            columns: ["assigned_class_id"]
            isOneToOne: false
            referencedRelation: "class_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_class_level_id_fkey"
            columns: ["class_level_id"]
            isOneToOne: false
            referencedRelation: "class_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_name: string
          application_id: string | null
          at: string
          detail: Json | null
          id: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_name: string
          application_id?: string | null
          at?: string
          detail?: Json | null
          id?: never
          user_id?: string | null
        }
        Update: {
          action?: string
          actor_name?: string
          application_id?: string | null
          at?: string
          detail?: Json | null
          id?: never
          user_id?: string | null
        }
        Relationships: []
      }
      class_levels: {
        Row: {
          created_at: string
          department_id: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department_id: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          department_id?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "class_levels_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      email_log: {
        Row: {
          application_id: string | null
          at: string
          error: string | null
          id: number
          kind: Database["public"]["Enums"]["email_kind"]
          sent_by: string | null
          status: Database["public"]["Enums"]["email_status"]
          to_email: string
        }
        ComputedFields: never
        Insert: {
          application_id?: string | null
          at?: string
          error?: string | null
          id?: never
          kind: Database["public"]["Enums"]["email_kind"]
          sent_by?: string | null
          status: Database["public"]["Enums"]["email_status"]
          to_email: string
        }
        Update: {
          application_id?: string | null
          at?: string
          error?: string | null
          id?: never
          kind?: Database["public"]["Enums"]["email_kind"]
          sent_by?: string | null
          status?: Database["public"]["Enums"]["email_status"]
          to_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_log_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      reg_counters: {
        Row: {
          last_no: number
          yy: number
        }
        ComputedFields: never
        Insert: {
          last_no: number
          yy: number
        }
        Update: {
          last_no?: number
          yy?: number
        }
        Relationships: []
      }
      settings: {
        Row: {
          admission_deadline_days: number
          closed_message: string
          contact_phones: string[]
          exam_time: string
          exam_venue: string
          id: boolean
          mfa_required: boolean
          registration_open: boolean
          session_label: string
          total_marks: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          admission_deadline_days?: number
          closed_message?: string
          contact_phones?: string[]
          exam_time?: string
          exam_venue?: string
          id?: boolean
          mfa_required?: boolean
          registration_open?: boolean
          session_label: string
          total_marks?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          admission_deadline_days?: number
          closed_message?: string
          contact_phones?: string[]
          exam_time?: string
          exam_venue?: string
          id?: boolean
          mfa_required?: boolean
          registration_open?: boolean
          session_label?: string
          total_marks?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      staff: {
        Row: {
          added_by: string | null
          created_at: string
          full_name: string
          is_active: boolean
          role: Database["public"]["Enums"]["staff_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          created_at?: string
          full_name: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["staff_role"]
          user_id: string
        }
        Update: {
          added_by?: string | null
          created_at?: string
          full_name?: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["staff_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_application_ids: { Args: { p: Json }; Returns: Json }
      admin_application_rows: { Args: { p: Json }; Returns: Json }
      admin_applications: { Args: { p: Json }; Returns: Json }
      admin_audit_log: { Args: { p: Json }; Returns: Json }
      admin_dashboard: { Args: { p: Json }; Returns: Json }
      admin_email_log: { Args: { p: Json }; Returns: Json }
      admin_exam_dates: { Args: Record<PropertyKey, never>; Returns: Json }
      application_by_token: { Args: { p_token: string }; Returns: Json }
      application_counts: { Args: Record<PropertyKey, never>; Returns: Json }
      application_history: { Args: { p_id: string }; Returns: Json }
      application_status_lookup: {
        Args: { p_mobile: string; p_reg_no: string }
        Returns: Json
      }
      log_event: {
        Args: { p_action: string; p_application_id?: string; p_detail?: Json }
        Returns: undefined
      }
      my_access: { Args: Record<PropertyKey, never>; Returns: Json }
      public_config: { Args: Record<PropertyKey, never>; Returns: Json }
      submit_application: {
        Args: { p: Json }
        Returns: {
          access_token: string
          id: string
          reg_no: string
        }[]
      }
      update_my_name: { Args: { p_name: string }; Returns: undefined }
    }
    Enums: {
      admission_type: "new" | "old"
      application_status:
        | "pending"
        | "exam_scheduled"
        | "absent"
        | "passed"
        | "failed"
        | "admitted"
        | "cancelled"
      email_kind:
        | "registration"
        | "exam_schedule"
        | "absent_cancelled"
        | "result_passed"
        | "result_failed"
        | "admission_confirmed"
        | "cancelled"
      email_status: "sent" | "failed" | "skipped"
      residency_type: "residential" | "non_residential"
      staff_role: "super_admin" | "admin" | "examiner"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      admission_type: ["new", "old"],
      application_status: [
        "pending",
        "exam_scheduled",
        "absent",
        "passed",
        "failed",
        "admitted",
        "cancelled",
      ],
      email_kind: [
        "registration",
        "exam_schedule",
        "absent_cancelled",
        "result_passed",
        "result_failed",
        "admission_confirmed",
        "cancelled",
      ],
      email_status: ["sent", "failed", "skipped"],
      residency_type: ["residential", "non_residential"],
      staff_role: ["super_admin", "admin", "examiner"],
    },
  },
} as const
