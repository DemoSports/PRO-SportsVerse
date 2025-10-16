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
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'admin' | 'player' | 'viewer'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'player' | 'viewer'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'player' | 'viewer'
          created_at?: string
          updated_at?: string
        }
      }
      clubs: {
        Row: {
          id: string
          name: string
          logo_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          logo_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          logo_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      players: {
        Row: {
          id: string
          name: string
          position: string
          club_id: string
          user_id: string | null
          avatar_url: string | null
          total_xp: number
          level: number
          status: 'active' | 'inactive' | 'injured'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          position: string
          club_id: string
          user_id?: string | null
          avatar_url?: string | null
          total_xp?: number
          level?: number
          status?: 'active' | 'inactive' | 'injured'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          position?: string
          club_id?: string
          user_id?: string | null
          avatar_url?: string | null
          total_xp?: number
          level?: number
          status?: 'active' | 'inactive' | 'injured'
          created_at?: string
          updated_at?: string
        }
      }
      telemetry: {
        Row: {
          id: string
          player_id: string
          timestamp: string
          speed: number
          distance: number
          impact: number
          battery: number
          heart_rate: number | null
          temperature: number | null
          location: Json | null
          verified: boolean
          created_at: string
        }
        Insert: {
          id?: string
          player_id: string
          timestamp: string
          speed: number
          distance: number
          impact: number
          battery: number
          heart_rate?: number | null
          temperature?: number | null
          location?: Json | null
          verified?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          player_id?: string
          timestamp?: string
          speed?: number
          distance?: number
          impact?: number
          battery?: number
          heart_rate?: number | null
          temperature?: number | null
          location?: Json | null
          verified?: boolean
          created_at?: string
        }
      }
      xp_history: {
        Row: {
          id: string
          player_id: string
          xp_awarded: number
          reason: string
          ai_analysis: string | null
          breakdown: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          player_id: string
          xp_awarded: number
          reason: string
          ai_analysis?: string | null
          breakdown?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          player_id?: string
          xp_awarded?: number
          reason?: string
          ai_analysis?: string | null
          breakdown?: Json | null
          created_at?: string
        }
      }
      dao_proposals: {
        Row: {
          id: string
          title: string
          description: string
          proposer_id: string
          votes_for: number
          votes_against: number
          status: 'active' | 'passed' | 'rejected' | 'pending'
          voting_ends_at: string
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          proposer_id: string
          votes_for?: number
          votes_against?: number
          status?: 'active' | 'passed' | 'rejected' | 'pending'
          voting_ends_at: string
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          proposer_id?: string
          votes_for?: number
          votes_against?: number
          status?: 'active' | 'passed' | 'rejected' | 'pending'
          voting_ends_at?: string
          created_at?: string
        }
      }
      dao_votes: {
        Row: {
          id: string
          proposal_id: string
          voter_id: string
          vote: 'for' | 'against'
          voting_power: number
          created_at: string
        }
        Insert: {
          id?: string
          proposal_id: string
          voter_id: string
          vote: 'for' | 'against'
          voting_power?: number
          created_at?: string
        }
        Update: {
          id?: string
          proposal_id?: string
          voter_id?: string
          vote?: 'for' | 'against'
          voting_power?: number
          created_at?: string
        }
      }
      shop_items: {
        Row: {
          id: string
          name: string
          description: string
          price: number
          category: 'sticker' | 'equipment' | 'access' | 'nft'
          image_url: string | null
          in_stock: boolean
          features: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          price: number
          category: 'sticker' | 'equipment' | 'access' | 'nft'
          image_url?: string | null
          in_stock?: boolean
          features?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          price?: number
          category?: 'sticker' | 'equipment' | 'access' | 'nft'
          image_url?: string | null
          in_stock?: boolean
          features?: Json | null
          created_at?: string
        }
      }
      shop_orders: {
        Row: {
          id: string
          user_id: string
          item_id: string
          quantity: number
          total_price: number
          status: 'pending' | 'completed' | 'cancelled'
          shipping_address: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          item_id: string
          quantity: number
          total_price: number
          status?: 'pending' | 'completed' | 'cancelled'
          shipping_address?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          item_id?: string
          quantity?: number
          total_price?: number
          status?: 'pending' | 'completed' | 'cancelled'
          shipping_address?: string | null
          created_at?: string
        }
      }
      smart_stickers: {
        Row: {
          id: string
          player_id: string
          serial_number: string
          firmware_version: string
          battery_level: number
          status: 'active' | 'inactive' | 'maintenance'
          last_sync: string
          created_at: string
        }
        Insert: {
          id?: string
          player_id: string
          serial_number: string
          firmware_version?: string
          battery_level?: number
          status?: 'active' | 'inactive' | 'maintenance'
          last_sync?: string
          created_at?: string
        }
        Update: {
          id?: string
          player_id?: string
          serial_number?: string
          firmware_version?: string
          battery_level?: number
          status?: 'active' | 'inactive' | 'maintenance'
          last_sync?: string
          created_at?: string
        }
      }
      broadcast_streams: {
        Row: {
          id: string
          title: string
          description: string
          stream_url: string
          status: 'live' | 'scheduled' | 'ended'
          viewers_count: number
          telemetry_enabled: boolean
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          stream_url: string
          status?: 'live' | 'scheduled' | 'ended'
          viewers_count?: number
          telemetry_enabled?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          stream_url?: string
          status?: 'live' | 'scheduled' | 'ended'
          viewers_count?: number
          telemetry_enabled?: boolean
          created_at?: string
        }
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