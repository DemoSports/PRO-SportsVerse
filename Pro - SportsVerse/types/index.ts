export interface Player {
  id: string;
  name: string;
  position: string;
  club_id: string;
  avatar_url?: string;
  total_xp: number;
  level: number;
  status: 'active' | 'inactive' | 'injured';
  created_at: string;
  updated_at: string;
}

export interface Club {
  id: string;
  name: string;
  logo_url?: string;
  created_at: string;
  updated_at: string;
}

export interface TelemetryData {
  id: string;
  player_id: string;
  timestamp: string;
  speed: number;
  distance: number;
  impact: number;
  battery: number;
  heart_rate?: number;
  temperature?: number;
  location?: {
    x: number;
    y: number;
  };
  verified: boolean;
  created_at: string;
}

export interface XPHistory {
  id: string;
  player_id: string;
  xp_awarded: number;
  reason: string;
  ai_analysis?: string;
  breakdown?: {
    speed: number;
    distance: number;
    impact: number;
    teamwork?: number;
  };
  created_at: string;
}

export interface DAOProposal {
  id: string;
  title: string;
  description: string;
  proposer_id: string;
  votes_for: number;
  votes_against: number;
  status: 'active' | 'passed' | 'rejected' | 'pending';
  voting_ends_at: string;
  created_at: string;
}

export interface DAOVote {
  id: string;
  proposal_id: string;
  voter_id: string;
  vote: 'for' | 'against';
  voting_power: number;
  created_at: string;
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'sticker' | 'equipment' | 'access' | 'nft';
  image_url?: string;
  in_stock: boolean;
  features?: string[];
  created_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  item_id: string;
  quantity: number;
  total_price: number;
  status: 'pending' | 'completed' | 'cancelled';
  shipping_address?: string;
  created_at: string;
}

export interface BroadcastStream {
  id: string;
  title: string;
  description: string;
  stream_url: string;
  status: 'live' | 'scheduled' | 'ended';
  viewers_count: number;
  telemetry_enabled: boolean;
  created_at: string;
}

export interface SmartSticker {
  id: string;
  player_id: string;
  serial_number: string;
  firmware_version: string;
  battery_level: number;
  status: 'active' | 'inactive' | 'maintenance';
  last_sync: string;
  created_at: string;
}

// API Response Types
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface XPAnalysis {
  xpScore: number;
  comment: string;
  breakdown: {
    speed: number;
    distance: number;
    impact: number;
    teamwork?: number;
  };
}

export interface LiveTelemetryUpdate {
  type: 'telemetry' | 'xp' | 'status';
  player_id: string;
  data: TelemetryData | XPHistory | { status: string };
  timestamp: string;
}

// Form Types
export interface CreatePlayerForm {
  name: string;
  position: string;
  club_id: string;
  avatar_url?: string;
}

export interface CreateProposalForm {
  title: string;
  description: string;
  voting_duration_hours: number;
}

export interface PurchaseForm {
  item_id: string;
  quantity: number;
  shipping_address?: string;
}