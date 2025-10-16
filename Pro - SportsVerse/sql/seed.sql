-- Seed data for SportsVerse

-- Insert clubs
INSERT INTO clubs (id, name, logo_url) VALUES
('123e4567-e89b-12d3-a456-426614174000', 'FC Thunder', 'https://via.placeholder.com/100/007ACC/FFFFFF?text=FCT'),
('123e4567-e89b-12d3-a456-426614174001', 'Lightning United', 'https://via.placeholder.com/100/00D4AA/FFFFFF?text=LU'),
('123e4567-e89b-12d3-a456-426614174002', 'Storm Athletic', 'https://via.placeholder.com/100/FF6B35/FFFFFF?text=SA');

-- Insert sample users (Note: These would normally be created via Supabase Auth)
-- For development, we'll create placeholder user records
INSERT INTO users (id, email, full_name, role) VALUES
('123e4567-e89b-12d3-a456-426614174010', 'admin@sportsverse.com', 'System Admin', 'admin'),
('123e4567-e89b-12d3-a456-426614174011', 'player1@sportsverse.com', 'Alex Rodriguez', 'player'),
('123e4567-e89b-12d3-a456-426614174012', 'player2@sportsverse.com', 'Jordan Smith', 'player'),
('123e4567-e89b-12d3-a456-426614174013', 'player3@sportsverse.com', 'Casey Johnson', 'player'),
('123e4567-e89b-12d3-a456-426614174014', 'viewer@sportsverse.com', 'Sports Fan', 'viewer');

-- Insert players
INSERT INTO players (id, name, position, club_id, user_id, total_xp, level, status) VALUES
('223e4567-e89b-12d3-a456-426614174020', 'Alex "Lightning" Rodriguez', 'Forward', '123e4567-e89b-12d3-a456-426614174000', '123e4567-e89b-12d3-a456-426614174011', 2500, 6, 'active'),
('223e4567-e89b-12d3-a456-426614174021', 'Jordan "Thunder" Smith', 'Midfielder', '123e4567-e89b-12d3-a456-426614174001', '123e4567-e89b-12d3-a456-426614174012', 1800, 5, 'active'),
('223e4567-e89b-12d3-a456-426614174022', 'Casey "Storm" Johnson', 'Defender', '123e4567-e89b-12d3-a456-426614174002', '123e4567-e89b-12d3-a456-426614174013', 3200, 7, 'active'),
('223e4567-e89b-12d3-a456-426614174023', 'Taylor Swift-Kick', 'Goalkeeper', '123e4567-e89b-12d3-a456-426614174000', NULL, 1500, 4, 'active'),
('223e4567-e89b-12d3-a456-426614174024', 'Morgan Power-Shot', 'Forward', '123e4567-e89b-12d3-a456-426614174001', NULL, 2100, 5, 'injured');

-- Insert SmartStickers for each player
INSERT INTO smart_stickers (id, player_id, serial_number, firmware_version, battery_level, status) VALUES
('323e4567-e89b-12d3-a456-426614174030', '223e4567-e89b-12d3-a456-426614174020', 'SS-2025-001', '2.1.0', 87, 'active'),
('323e4567-e89b-12d3-a456-426614174031', '223e4567-e89b-12d3-a456-426614174021', 'SS-2025-002', '2.1.0', 92, 'active'),
('323e4567-e89b-12d3-a456-426614174032', '223e4567-e89b-12d3-a456-426614174022', 'SS-2025-003', '2.1.0', 78, 'active'),
('323e4567-e89b-12d3-a456-426614174033', '223e4567-e89b-12d3-a456-426614174023', 'SS-2025-004', '2.0.5', 94, 'active'),
('323e4567-e89b-12d3-a456-426614174034', '223e4567-e89b-12d3-a456-426614174024', 'SS-2025-005', '2.1.0', 45, 'inactive');

-- Insert sample telemetry data (last 24 hours)
INSERT INTO telemetry (player_id, timestamp, speed, distance, impact, battery, heart_rate, verified) VALUES
-- Alex Rodriguez data
('223e4567-e89b-12d3-a456-426614174020', NOW() - INTERVAL '1 hour', 24.5, 6.8, 11, 87, 165, true),
('223e4567-e89b-12d3-a456-426614174020', NOW() - INTERVAL '2 hours', 22.1, 5.2, 9, 88, 158, true),
('223e4567-e89b-12d3-a456-426614174020', NOW() - INTERVAL '3 hours', 26.8, 7.1, 13, 89, 172, true),
-- Jordan Smith data
('223e4567-e89b-12d3-a456-426614174021', NOW() - INTERVAL '1 hour', 19.3, 8.5, 7, 92, 142, true),
('223e4567-e89b-12d3-a456-426614174021', NOW() - INTERVAL '2 hours', 21.7, 6.9, 8, 93, 151, true),
('223e4567-e89b-12d3-a456-426614174021', NOW() - INTERVAL '3 hours', 18.9, 9.2, 6, 94, 139, true),
-- Casey Johnson data
('223e4567-e89b-12d3-a456-426614174022', NOW() - INTERVAL '1 hour', 16.2, 4.3, 15, 78, 134, true),
('223e4567-e89b-12d3-a456-426614174022', NOW() - INTERVAL '2 hours', 18.5, 3.8, 12, 79, 141, true),
('223e4567-e89b-12d3-a456-426614174022', NOW() - INTERVAL '3 hours', 15.7, 5.1, 18, 80, 129, true);

-- Insert XP History
INSERT INTO xp_history (player_id, xp_awarded, reason, ai_analysis, breakdown) VALUES
('223e4567-e89b-12d3-a456-426614174020', 150, 'Exceptional speed performance', 'Outstanding sprint burst with excellent ball control', '{"speed": 80, "distance": 40, "impact": 30}'),
('223e4567-e89b-12d3-a456-426614174021', 120, 'Consistent midfield performance', 'Great positioning and passing accuracy throughout the match', '{"speed": 50, "distance": 60, "impact": 10}'),
('223e4567-e89b-12d3-a456-426614174022', 100, 'Defensive excellence', 'Multiple successful tackles and strong defensive positioning', '{"speed": 30, "distance": 20, "impact": 50}');

-- Insert Shop Items
INSERT INTO shop_items (id, name, description, price, category, image_url, features) VALUES
('423e4567-e89b-12d3-a456-426614174040', 'SmartSticker™ Pro+', 'Next-generation performance tracking sensor with 7-day battery life', 299.99, 'sticker', 'https://via.placeholder.com/200/007ACC/FFFFFF?text=SS+Pro', '["7-day battery", "Waterproof IP68", "Real-time analytics", "Bluetooth 5.2"]'),
('423e4567-e89b-12d3-a456-426614174041', 'SmartSticker™ Standard', 'Essential performance tracking for amateur athletes', 149.99, 'sticker', 'https://via.placeholder.com/200/00D4AA/FFFFFF?text=SS+Std', '["3-day battery", "Water resistant", "Basic analytics", "Bluetooth 5.0"]'),
('423e4567-e89b-12d3-a456-426614174042', 'Performance Analytics Package', 'Advanced AI-powered performance insights and coaching recommendations', 49.99, 'access', 'https://via.placeholder.com/200/FF6B35/FFFFFF?text=Analytics', '["AI coaching", "Advanced metrics", "Custom reports", "Video analysis"]'),
('423e4567-e89b-12d3-a456-426614174043', 'Elite Training Kit', 'Complete training equipment bundle for serious athletes', 199.99, 'equipment', 'https://via.placeholder.com/200/8B5CF6/FFFFFF?text=Elite+Kit', '["Resistance bands", "Agility ladder", "Cones set", "Training app access"]'),
('423e4567-e89b-12d3-a456-426614174044', 'Golden Performance NFT', 'Exclusive digital collectible celebrating exceptional achievements', 0.05, 'nft', 'https://via.placeholder.com/200/FFD700/000000?text=Golden+NFT', '["Blockchain verified", "Unique artwork", "Exclusive benefits", "Tradeable"]');

-- Insert DAO Proposals
INSERT INTO dao_proposals (id, title, description, proposer_id, voting_ends_at, status) VALUES
('523e4567-e89b-12d3-a456-426614174050', 'Implement New XP Calculation Algorithm', 'Proposal to update the XP calculation system to better reward teamwork and defensive plays. The new algorithm would increase XP for assists, successful tackles, and team-oriented actions.', '123e4567-e89b-12d3-a456-426614174011', NOW() + INTERVAL '7 days', 'active'),
('523e4567-e89b-12d3-a456-426614174051', 'Add Weather Data to Telemetry', 'Integrate weather conditions into performance tracking to provide more accurate analysis. This would help normalize performance metrics based on playing conditions.', '123e4567-e89b-12d3-a456-426614174012', NOW() + INTERVAL '5 days', 'active'),
('523e4567-e89b-12d3-a456-426614174052', 'Create Youth Development Program', 'Establish a dedicated program for tracking and developing young talent using SmartSticker technology. Includes age-appropriate metrics and training recommendations.', '123e4567-e89b-12d3-a456-426614174010', NOW() - INTERVAL '1 day', 'passed');

-- Insert DAO Votes
INSERT INTO dao_votes (proposal_id, voter_id, vote, voting_power) VALUES
-- Votes for XP Algorithm proposal
('523e4567-e89b-12d3-a456-426614174050', '123e4567-e89b-12d3-a456-426614174011', 'for', 3),
('523e4567-e89b-12d3-a456-426614174050', '123e4567-e89b-12d3-a456-426614174012', 'for', 2),
('523e4567-e89b-12d3-a456-426614174050', '123e4567-e89b-12d3-a456-426614174013', 'against', 2),
-- Votes for Weather Data proposal
('523e4567-e89b-12d3-a456-426614174051', '123e4567-e89b-12d3-a456-426614174011', 'for', 3),
('523e4567-e89b-12d3-a456-426614174051', '123e4567-e89b-12d3-a456-426614174014', 'for', 1),
-- Votes for Youth Program (already passed)
('523e4567-e89b-12d3-a456-426614174052', '123e4567-e89b-12d3-a456-426614174010', 'for', 5),
('523e4567-e89b-12d3-a456-426614174052', '123e4567-e89b-12d3-a456-426614174011', 'for', 3),
('523e4567-e89b-12d3-a456-426614174052', '123e4567-e89b-12d3-a456-426614174012', 'for', 2),
('523e4567-e89b-12d3-a456-426614174052', '123e4567-e89b-12d3-a456-426614174013', 'for', 2);

-- Insert sample orders
INSERT INTO shop_orders (user_id, item_id, quantity, total_price, status, shipping_address) VALUES
('123e4567-e89b-12d3-a456-426614174011', '423e4567-e89b-12d3-a456-426614174040', 1, 299.99, 'completed', '123 Sports Ave, Athletic City, AC 12345'),
('123e4567-e89b-12d3-a456-426614174012', '423e4567-e89b-12d3-a456-426614174041', 2, 299.98, 'pending', '456 Training Blvd, Fitness Town, FT 67890'),
('123e4567-e89b-12d3-a456-426614174013', '423e4567-e89b-12d3-a456-426614174042', 1, 49.99, 'completed', '789 Performance Dr, Victory Village, VV 54321');

-- Insert broadcast streams
INSERT INTO broadcast_streams (id, title, description, stream_url, status, viewers_count, telemetry_enabled) VALUES
('623e4567-e89b-12d3-a456-426614174060', 'Live: FC Thunder vs Lightning United', 'Championship match with real-time player telemetry overlay', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'live', 1247, true),
('623e4567-e89b-12d3-a456-426614174061', 'Training Session: Storm Athletic', 'Exclusive behind-the-scenes training with performance analytics', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'scheduled', 0, true),
('623e4567-e89b-12d3-a456-426614174062', 'Highlights: Best Plays of the Week', 'Top performances with detailed telemetry breakdown', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'ended', 892, false);

-- Update proposal vote counts (trigger should handle this, but ensuring consistency)
UPDATE dao_proposals SET 
    votes_for = (SELECT COALESCE(SUM(voting_power), 0) FROM dao_votes WHERE proposal_id = dao_proposals.id AND vote = 'for'),
    votes_against = (SELECT COALESCE(SUM(voting_power), 0) FROM dao_votes WHERE proposal_id = dao_proposals.id AND vote = 'against');

-- Set the sequence values if using serial columns (not needed with UUID, but good practice)
-- SELECT setval('players_id_seq', (SELECT MAX(id) FROM players));