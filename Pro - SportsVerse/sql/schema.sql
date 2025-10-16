-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create custom types
CREATE TYPE user_role AS ENUM ('admin', 'player', 'viewer');
CREATE TYPE player_status AS ENUM ('active', 'inactive', 'injured');
CREATE TYPE proposal_status AS ENUM ('active', 'passed', 'rejected', 'pending');
CREATE TYPE vote_type AS ENUM ('for', 'against');
CREATE TYPE order_status AS ENUM ('pending', 'completed', 'cancelled');
CREATE TYPE item_category AS ENUM ('sticker', 'equipment', 'access', 'nft');
CREATE TYPE sticker_status AS ENUM ('active', 'inactive', 'maintenance');
CREATE TYPE stream_status AS ENUM ('live', 'scheduled', 'ended');

-- Users table (extends Supabase auth.users)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    role user_role DEFAULT 'viewer',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Clubs table
CREATE TABLE clubs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    logo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Players table
CREATE TABLE players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    position TEXT NOT NULL,
    club_id UUID REFERENCES clubs(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    avatar_url TEXT,
    total_xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    status player_status DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Telemetry data table
CREATE TABLE telemetry (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES players(id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    speed DECIMAL(5,2) NOT NULL,
    distance DECIMAL(6,2) NOT NULL,
    impact INTEGER NOT NULL,
    battery INTEGER NOT NULL CHECK (battery >= 0 AND battery <= 100),
    heart_rate INTEGER CHECK (heart_rate > 0 AND heart_rate < 300),
    temperature DECIMAL(4,1),
    location JSONB,
    verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- XP History table
CREATE TABLE xp_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES players(id) ON DELETE CASCADE,
    xp_awarded INTEGER NOT NULL,
    reason TEXT NOT NULL,
    ai_analysis TEXT,
    breakdown JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- DAO Proposals table
CREATE TABLE dao_proposals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    proposer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    votes_for INTEGER DEFAULT 0,
    votes_against INTEGER DEFAULT 0,
    status proposal_status DEFAULT 'pending',
    voting_ends_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- DAO Votes table
CREATE TABLE dao_votes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    proposal_id UUID REFERENCES dao_proposals(id) ON DELETE CASCADE,
    voter_id UUID REFERENCES users(id) ON DELETE CASCADE,
    vote vote_type NOT NULL,
    voting_power INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(proposal_id, voter_id)
);

-- Shop Items table
CREATE TABLE shop_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    category item_category NOT NULL,
    image_url TEXT,
    in_stock BOOLEAN DEFAULT true,
    features JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Shop Orders table
CREATE TABLE shop_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    item_id UUID REFERENCES shop_items(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    total_price DECIMAL(10,2) NOT NULL,
    status order_status DEFAULT 'pending',
    shipping_address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Smart Stickers table
CREATE TABLE smart_stickers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES players(id) ON DELETE CASCADE,
    serial_number TEXT UNIQUE NOT NULL,
    firmware_version TEXT DEFAULT '1.0.0',
    battery_level INTEGER DEFAULT 100 CHECK (battery_level >= 0 AND battery_level <= 100),
    status sticker_status DEFAULT 'active',
    last_sync TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Broadcast Streams table
CREATE TABLE broadcast_streams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    stream_url TEXT NOT NULL,
    status stream_status DEFAULT 'scheduled',
    viewers_count INTEGER DEFAULT 0,
    telemetry_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_players_club_id ON players(club_id);
CREATE INDEX idx_players_user_id ON players(user_id);
CREATE INDEX idx_telemetry_player_id ON telemetry(player_id);
CREATE INDEX idx_telemetry_timestamp ON telemetry(timestamp);
CREATE INDEX idx_xp_history_player_id ON xp_history(player_id);
CREATE INDEX idx_dao_votes_proposal_id ON dao_votes(proposal_id);
CREATE INDEX idx_shop_orders_user_id ON shop_orders(user_id);
CREATE INDEX idx_smart_stickers_player_id ON smart_stickers(player_id);

-- Create functions for automatic updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clubs_updated_at BEFORE UPDATE ON clubs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_players_updated_at BEFORE UPDATE ON players
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update player XP and level
CREATE OR REPLACE FUNCTION update_player_xp(player_uuid UUID, xp_amount INTEGER)
RETURNS VOID AS $$
BEGIN
    UPDATE players 
    SET 
        total_xp = total_xp + xp_amount,
        level = FLOOR(SQRT((total_xp + xp_amount) / 100)) + 1,
        updated_at = NOW()
    WHERE id = player_uuid;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate DAO proposal status
CREATE OR REPLACE FUNCTION update_proposal_status()
RETURNS TRIGGER AS $$
BEGIN
    -- Update vote counts
    UPDATE dao_proposals 
    SET 
        votes_for = (
            SELECT COALESCE(SUM(voting_power), 0) 
            FROM dao_votes 
            WHERE proposal_id = NEW.proposal_id AND vote = 'for'
        ),
        votes_against = (
            SELECT COALESCE(SUM(voting_power), 0) 
            FROM dao_votes 
            WHERE proposal_id = NEW.proposal_id AND vote = 'against'
        )
    WHERE id = NEW.proposal_id;
    
    -- Update status if voting has ended
    UPDATE dao_proposals 
    SET status = CASE 
        WHEN voting_ends_at < NOW() AND votes_for > votes_against THEN 'passed'
        WHEN voting_ends_at < NOW() AND votes_against >= votes_for THEN 'rejected'
        WHEN voting_ends_at >= NOW() THEN 'active'
        ELSE status
    END
    WHERE id = NEW.proposal_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for DAO vote updates
CREATE TRIGGER update_dao_proposal_on_vote 
    AFTER INSERT OR UPDATE OR DELETE ON dao_votes
    FOR EACH ROW EXECUTE FUNCTION update_proposal_status();

-- Row Level Security (RLS) policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE dao_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE dao_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE shop_orders ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can read their own data
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- Players are readable by all, manageable by admins
CREATE POLICY "Players are viewable by everyone" ON players FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage players" ON players FOR ALL TO authenticated 
    USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- Telemetry readable by all, insertable by authenticated users
CREATE POLICY "Telemetry is viewable by everyone" ON telemetry FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert telemetry" ON telemetry FOR INSERT TO authenticated WITH CHECK (true);

-- XP History readable by all, manageable by system
CREATE POLICY "XP History is viewable by everyone" ON xp_history FOR SELECT TO authenticated USING (true);
CREATE POLICY "System can manage XP History" ON xp_history FOR ALL TO authenticated USING (true);

-- DAO proposals readable by all, creatable by authenticated users
CREATE POLICY "DAO proposals are viewable by everyone" ON dao_proposals FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can create proposals" ON dao_proposals FOR INSERT TO authenticated WITH CHECK (auth.uid() = proposer_id);

-- DAO votes readable by all, manageable by voter
CREATE POLICY "DAO votes are viewable by everyone" ON dao_votes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can manage their own votes" ON dao_votes FOR ALL TO authenticated USING (auth.uid() = voter_id);

-- Shop orders manageable by owner and admins
CREATE POLICY "Users can view their own orders" ON shop_orders FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own orders" ON shop_orders FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all orders" ON shop_orders FOR SELECT TO authenticated 
    USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));