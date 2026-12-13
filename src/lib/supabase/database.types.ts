// Supabase MCP generate_typescript_types 결과 (public 스키마). 스키마를 바꾸면 다시 생성할 것.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.1';
  };
  public: {
    Tables: {
      coordi_history: {
        Row: {
          body_snapshot: NonNullable<Json>;
          category_name: string;
          created_at: string;
          id: string;
          image_path: string | null;
          place_lat: number | null;
          place_lng: number | null;
          place_name: string;
          recommendation: NonNullable<Json>;
          user_id: string;
        };
        Insert: {
          body_snapshot: NonNullable<Json>;
          category_name?: string;
          created_at?: string;
          id?: string;
          image_path?: string | null;
          place_lat?: number | null;
          place_lng?: number | null;
          place_name: string;
          recommendation: NonNullable<Json>;
          user_id?: string;
        };
        Update: Partial<Database['public']['Tables']['coordi_history']['Insert']>;
        Relationships: [];
      };
      profiles: {
        Row: {
          arm: number | null;
          chest: number | null;
          created_at: string;
          gender: string;
          height: number;
          id: string;
          shoe_size: number | null;
          shoulder_width: number | null;
          thigh: number | null;
          updated_at: string;
          waist: number | null;
          weight: number;
        };
        Insert: {
          arm?: number | null;
          chest?: number | null;
          created_at?: string;
          gender: string;
          height: number;
          id: string;
          shoe_size?: number | null;
          shoulder_width?: number | null;
          thigh?: number | null;
          updated_at?: string;
          waist?: number | null;
          weight: number;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      usage_counters: {
        Row: { count: number; day: string; kind: string; user_id: string };
        Insert: { count?: number; day: string; kind: string; user_id: string };
        Update: { count?: number; day?: string; kind?: string; user_id?: string };
        Relationships: [];
      };
      wardrobe_items: {
        Row: {
          category: string;
          created_at: string;
          feature: string;
          id: string;
          name: string;
          original_image_path: string | null;
          product_image_path: string | null;
          user_id: string;
        };
        Insert: {
          category: string;
          created_at?: string;
          feature?: string;
          id?: string;
          name: string;
          original_image_path?: string | null;
          product_image_path?: string | null;
          user_id?: string;
        };
        Update: Partial<Database['public']['Tables']['wardrobe_items']['Insert']>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      consume_quota: { Args: { p_kind: string }; Returns: boolean };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
