/**
 * Database types for PrizeLoop MVP Milestone 1
 * Generated from 001_initial_schema.sql
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          display_name: string | null
          role: 'user' | 'admin' | 'moderator'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          display_name?: string | null
          role?: 'user' | 'admin' | 'moderator'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          display_name?: string | null
          role?: 'user' | 'admin' | 'moderator'
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      wallet_balances: {
        Row: {
          id: string
          user_id: string
          available_entries: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          available_entries?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          available_entries?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_balances_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      contests: {
        Row: {
          id: string
          title: string
          description: string | null
          status: 'draft' | 'active' | 'closed' | 'drawn'
          jackpot_amount: number
          start_at: string | null
          end_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          status?: 'draft' | 'active' | 'closed' | 'drawn'
          jackpot_amount?: number
          start_at?: string | null
          end_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          status?: 'draft' | 'active' | 'closed' | 'drawn'
          jackpot_amount?: number
          start_at?: string | null
          end_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      contest_entries: {
        Row: {
          id: string
          user_id: string
          contest_id: string
          entries_used: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          contest_id: string
          entries_used?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          contest_id?: string
          entries_used?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contest_entries_contest_id_fkey"
            columns: ["contest_id"]
            referencedRelation: "contests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contest_entries_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      admin_logs: {
        Row: {
          id: string
          admin_user_id: string
          action_type: string
          target_type: string | null
          target_id: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          admin_user_id: string
          action_type: string
          target_type?: string | null
          target_id?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          admin_user_id?: string
          action_type?: string
          target_type?: string | null
          target_id?: string | null
          notes?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_logs_admin_user_id_fkey"
            columns: ["admin_user_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      update_updated_at_column: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      contest_status: 'draft' | 'active' | 'closed' | 'drawn'
      user_role: 'user' | 'admin' | 'moderator'
    }
  }
}