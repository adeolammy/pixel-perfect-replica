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
      candidate_profiles: {
        Row: {
          certifications: NonNullable<Json>
          created_at: string
          education: NonNullable<Json>
          experience: NonNullable<Json>
          locations: string[]
          salary_max: number | null
          salary_min: number | null
          skills: NonNullable<Json>
          target_roles: string[]
          updated_at: string
          user_id: string
          work_styles: string[]
        }
        ComputedFields: never
        Insert: {
          certifications?: NonNullable<Json>
          created_at?: string
          education?: NonNullable<Json>
          experience?: NonNullable<Json>
          locations?: string[]
          salary_max?: number | null
          salary_min?: number | null
          skills?: NonNullable<Json>
          target_roles?: string[]
          updated_at?: string
          user_id: string
          work_styles?: string[]
        }
        Update: {
          certifications?: NonNullable<Json>
          created_at?: string
          education?: NonNullable<Json>
          experience?: NonNullable<Json>
          locations?: string[]
          salary_max?: number | null
          salary_min?: number | null
          skills?: NonNullable<Json>
          target_roles?: string[]
          updated_at?: string
          user_id?: string
          work_styles?: string[]
        }
        Relationships: []
      }
      dashboard_owners: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      jobs: {
        Row: {
          applied: boolean | null
          applied_at: string | null
          apply_requested: boolean
          apply_requested_at: string | null
          closing_date: string | null
          collected_at: string | null
          company: string | null
          cover_letter_text: string | null
          description: string | null
          external_id: string | null
          id: string
          interview_date: string | null
          interview_prep: string | null
          interview_prep_at: string | null
          location: string | null
          match_score: number | null
          matched_requirements: string[] | null
          missing_requirements: string[] | null
          notes: string | null
          recommended: boolean | null
          salary: string | null
          source: string | null
          status: string
          tailored_cv_markdown: string | null
          title: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          applied?: boolean | null
          applied_at?: string | null
          apply_requested?: boolean
          apply_requested_at?: string | null
          closing_date?: string | null
          collected_at?: string | null
          company?: string | null
          cover_letter_text?: string | null
          description?: string | null
          external_id?: string | null
          id?: string
          interview_date?: string | null
          interview_prep?: string | null
          interview_prep_at?: string | null
          location?: string | null
          match_score?: number | null
          matched_requirements?: string[] | null
          missing_requirements?: string[] | null
          notes?: string | null
          recommended?: boolean | null
          salary?: string | null
          source?: string | null
          status?: string
          tailored_cv_markdown?: string | null
          title: string
          url?: string | null
        }
        Update: {
          applied?: boolean | null
          applied_at?: string | null
          apply_requested?: boolean
          apply_requested_at?: string | null
          closing_date?: string | null
          collected_at?: string | null
          company?: string | null
          cover_letter_text?: string | null
          description?: string | null
          external_id?: string | null
          id?: string
          interview_date?: string | null
          interview_prep?: string | null
          interview_prep_at?: string | null
          location?: string | null
          match_score?: number | null
          matched_requirements?: string[] | null
          missing_requirements?: string[] | null
          notes?: string | null
          recommended?: boolean | null
          salary?: string | null
          source?: string | null
          status?: string
          tailored_cv_markdown?: string | null
          title?: string
          url?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
