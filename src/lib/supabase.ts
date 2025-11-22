import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL!;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY!;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

export interface Database {
  public: {
    Tables: {
      boards: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          background_color: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          name: string;
          description?: string | null;
          background_color?: string;
        };
        Update: {
          user_id?: string;
          name?: string;
          description?: string | null;
          background_color?: string;
        };
      };

      lists: {
        Row: {
          id: string;
          board_id: string;
          name: string;
          position: number;
          created_at: string;
        };
        Insert: {
          board_id: string;
          name: string;
          position?: number;
        };
        Update: {
          board_id?: string;
          name?: string;
          position?: number;
        };
      };

      cards: {
        Row: {
          id: string;
          list_id: string;
          title: string;
          description: string | null;
          position: number;
          due_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          list_id: string;
          title: string;
          description?: string | null;
          position?: number;
          due_date?: string | null;
        };
        Update: {
          list_id?: string;
          title?: string;
          description?: string | null;
          position?: number;
          due_date?: string | null;
        };
      };
    };
  };
}
