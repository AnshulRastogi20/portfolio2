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
      blog_posts: {
        Row: {
          category: string | null
          content: string
          cover_url: string | null
          created_at: string
          excerpt: string | null
          featured: boolean
          id: string
          images: string[]
          published: boolean
          published_at: string | null
          read_time: string | null
          slug: string
          tags: string[]
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          content?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          featured?: boolean
          id?: string
          images?: string[]
          published?: boolean
          published_at?: string | null
          read_time?: string | null
          slug: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          content?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          featured?: boolean
          id?: string
          images?: string[]
          published?: boolean
          published_at?: string | null
          read_time?: string | null
          slug?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          read_at: string | null
          topic: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          read_at?: string | null
          topic?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          read_at?: string | null
          topic?: string | null
        }
        Relationships: []
      }
      courses: {
        Row: {
          active: boolean
          bullets: string[]
          category: string | null
          created_at: string
          display_order: number
          external_link: string | null
          id: string
          level: string | null
          price: string | null
          slug: string
          summary: string | null
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          bullets?: string[]
          category?: string | null
          created_at?: string
          display_order?: number
          external_link?: string | null
          id?: string
          level?: string | null
          price?: string | null
          slug: string
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          bullets?: string[]
          category?: string | null
          created_at?: string
          display_order?: number
          external_link?: string | null
          id?: string
          level?: string | null
          price?: string | null
          slug?: string
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          author: string
          created_at: string
          display_order: number
          featured: boolean
          id: string
          link: string | null
          photo_url: string | null
          quote: string
          role: string | null
          video_url: string | null
        }
        Insert: {
          author: string
          created_at?: string
          display_order?: number
          featured?: boolean
          id?: string
          link?: string | null
          photo_url?: string | null
          quote: string
          role?: string | null
          video_url?: string | null
        }
        Update: {
          author?: string
          created_at?: string
          display_order?: number
          featured?: boolean
          id?: string
          link?: string | null
          photo_url?: string | null
          quote?: string
          role?: string | null
          video_url?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      waitlist_entries: {
        Row: {
          created_at: string
          email: string
          id: string
          kind: string
          slug: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          kind: string
          slug?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          kind?: string
          slug?: string | null
        }
        Relationships: []
      }
      workbook_events: {
        Row: {
          created_at: string
          event: string
          id: number
          path: string | null
          referrer: string | null
          utm: Json
          visitor_id: string | null
        }
        Insert: {
          created_at?: string
          event: string
          id?: never
          path?: string | null
          referrer?: string | null
          utm?: Json
          visitor_id?: string | null
        }
        Update: {
          created_at?: string
          event?: string
          id?: never
          path?: string | null
          referrer?: string | null
          utm?: Json
          visitor_id?: string | null
        }
        Relationships: []
      }
      workbook_signups: {
        Row: {
          consent_token: string | null
          consent_version: string
          consent_wording: string
          created_at: string
          email: string | null
          reconciled_at: string | null
          socioverse_order_id: string | null
          first_name: string | null
          id: string
          ip: unknown
          marketing_consent: boolean
          referrer: string | null
          source: string
          user_agent: string | null
          utm: Json
        }
        Insert: {
          consent_token?: string | null
          consent_version?: string
          consent_wording: string
          created_at?: string
          email?: string | null
          reconciled_at?: string | null
          socioverse_order_id?: string | null
          first_name?: string | null
          id?: string
          ip?: unknown
          marketing_consent?: boolean
          referrer?: string | null
          source?: string
          user_agent?: string | null
          utm?: Json
        }
        Update: {
          consent_token?: string | null
          consent_version?: string
          consent_wording?: string
          created_at?: string
          email?: string | null
          reconciled_at?: string | null
          socioverse_order_id?: string | null
          first_name?: string | null
          id?: string
          ip?: unknown
          marketing_consent?: boolean
          referrer?: string | null
          source?: string
          user_agent?: string | null
          utm?: Json
        }
        Relationships: []
      }
    }
    Views: {
      site_events_30d: {
        Row: {
          detail: string | null
          event: string | null
          path: string | null
          times: number | null
          visits: number | null
        }
        Relationships: []
      }
      workbook_unreconciled_consent: {
        Row: {
          consent_token: string | null
          created_at: string | null
          id: string | null
          ip: unknown
          marketing_consent: boolean | null
        }
        Relationships: []
      }
      workbook_funnel: {
        Row: {
          day: string | null
          form_views: number | null
          page_views: number | null
          submit_rate_pct: number | null
          submits: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      no_admin_exists: { Args: never; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "editor"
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
      app_role: ["admin", "editor"],
    },
  },
} as const
