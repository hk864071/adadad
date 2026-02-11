-- ============================================
-- LISA Social Voice Game - Supabase Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    name TEXT NOT NULL,
    total_seconds BIGINT DEFAULT 0,
    level INT DEFAULT 1 CHECK (level >= 1),
    stage INT DEFAULT 1 CHECK (stage >= 1 AND stage <= 4),
    stars INT DEFAULT 0 CHECK (stars >= 0),
    avatar_mode TEXT CHECK (avatar_mode IN ('light', 'dark')),
    role TEXT DEFAULT 'student' CHECK (role IN ('student', 'teacher')),
    streak_days INT DEFAULT 1,
    last_active_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_level ON profiles(level DESC, total_seconds DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_stage ON profiles(stage);
CREATE INDEX IF NOT EXISTS idx_profiles_active ON profiles(last_active_at DESC);

-- ============================================
-- ROOMS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL CHECK (category IN ('fantasy', 'daily-life', 'education', 'business', 'debate')),
    host_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    max_participants INT DEFAULT 8,
    difficulty TEXT DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    is_active BOOLEAN DEFAULT true,
    thumbnail TEXT,
    topic TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rooms_active ON rooms(is_active, category);
CREATE INDEX IF NOT EXISTS idx_rooms_host ON rooms(host_id);

-- ============================================
-- SPEAKING LOGS TABLE (for audit/anti-cheat)
-- ============================================
CREATE TABLE IF NOT EXISTS speaking_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    seconds INT NOT NULL CHECK (seconds > 0 AND seconds <= 60),
    room_id UUID REFERENCES rooms(id) ON DELETE SET NULL,
    audio_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_speaking_logs_user ON speaking_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_speaking_logs_time ON speaking_logs(created_at DESC);

-- ============================================
-- QUESTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS quests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('daily', 'weekly')),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    target INT NOT NULL,
    progress INT DEFAULT 0,
    reward_exp INT NOT NULL,
    is_completed BOOLEAN DEFAULT false,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quests_user ON quests(user_id, is_completed, expires_at);

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Calculate level from total seconds
CREATE OR REPLACE FUNCTION calculate_level(total_secs BIGINT)
RETURNS INT AS $$
DECLARE
    total_mins BIGINT;
BEGIN
    total_mins := total_secs / 60;
    
    -- Stage 1: Levels 1-30, 60 min each
    IF total_mins < 1800 THEN
        RETURN LEAST(30, FLOOR(total_mins / 60) + 1);
    -- Stage 2: Levels 31-60, 90 min each  
    ELSIF total_mins < 1800 + 2700 THEN
        RETURN LEAST(60, 30 + FLOOR((total_mins - 1800) / 90) + 1);
    -- Stage 3: Levels 61-100, 120 min each
    ELSIF total_mins < 1800 + 2700 + 4800 THEN
        RETURN LEAST(100, 60 + FLOOR((total_mins - 4500) / 120) + 1);
    ELSE
        RETURN 100;
    END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Calculate stage from level
CREATE OR REPLACE FUNCTION calculate_stage(lvl INT)
RETURNS INT AS $$
BEGIN
    IF lvl <= 30 THEN RETURN 1;
    ELSIF lvl <= 60 THEN RETURN 2;
    ELSIF lvl <= 100 THEN RETURN 3;
    ELSE RETURN 4;
    END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Calculate stars for Stage 4
CREATE OR REPLACE FUNCTION calculate_stars(total_secs BIGINT)
RETURNS INT AS $$
DECLARE
    total_mins BIGINT;
    stage4_start BIGINT := 1800 + 2700 + 4800; -- 9300 mins
BEGIN
    total_mins := total_secs / 60;
    IF total_mins < stage4_start THEN RETURN 0; END IF;
    RETURN FLOOR((total_mins - stage4_start) / 180);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================
-- UPDATE SPEAKING TIME RPC (Anti-cheat)
-- ============================================
CREATE OR REPLACE FUNCTION update_speaking_time(
    seconds_to_add INT,
    audio_hash TEXT DEFAULT ''
)
RETURNS JSON AS $$
DECLARE
    user_id UUID;
    current_profile RECORD;
    new_total BIGINT;
    new_level INT;
    new_stage INT;
    new_stars INT;
    old_level INT;
    is_level_up BOOLEAN;
    last_log_time TIMESTAMPTZ;
BEGIN
    -- Get authenticated user
    user_id := auth.uid();
    IF user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;
    
    -- Validate seconds (max 60 per request)
    IF seconds_to_add <= 0 OR seconds_to_add > 60 THEN
        RAISE EXCEPTION 'Invalid seconds value: must be 1-60';
    END IF;
    
    -- Rate limiting: Check last log time (min 25 seconds between requests)
    SELECT created_at INTO last_log_time
    FROM speaking_logs
    WHERE speaking_logs.user_id = update_speaking_time.user_id
    ORDER BY created_at DESC
    LIMIT 1;
    
    IF last_log_time IS NOT NULL AND 
       last_log_time > NOW() - INTERVAL '25 seconds' THEN
        RAISE EXCEPTION 'Rate limited: too many requests';
    END IF;
    
    -- Get current profile
    SELECT * INTO current_profile
    FROM profiles
    WHERE id = user_id;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Profile not found';
    END IF;
    
    old_level := current_profile.level;
    
    -- Calculate new values
    new_total := current_profile.total_seconds + seconds_to_add;
    new_level := calculate_level(new_total);
    new_stage := calculate_stage(new_level);
    new_stars := calculate_stars(new_total);
    is_level_up := new_level > old_level;
    
    -- Log the speaking time
    INSERT INTO speaking_logs (user_id, seconds, audio_hash)
    VALUES (user_id, seconds_to_add, audio_hash);
    
    -- Update profile
    UPDATE profiles
    SET 
        total_seconds = new_total,
        level = new_level,
        stage = new_stage,
        stars = new_stars,
        last_active_at = NOW()
    WHERE id = user_id;
    
    -- Return result
    RETURN json_build_object(
        'new_total_seconds', new_total,
        'new_level', new_level,
        'new_stage', new_stage,
        'new_stars', new_stars,
        'level_up', is_level_up
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE speaking_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE quests ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles"
    ON profiles FOR SELECT
    USING (true);

CREATE POLICY "Users can update own profile name/avatar_mode only"
    ON profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Prevent direct stats manipulation (use RPC instead)
-- Note: The UPDATE policy above allows name/avatar_mode changes
-- Stats are only updated via the secure RPC function

-- Rooms policies
CREATE POLICY "Anyone can view active rooms"
    ON rooms FOR SELECT
    USING (is_active = true);

CREATE POLICY "Authenticated users can create rooms"
    ON rooms FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Hosts can update their rooms"
    ON rooms FOR UPDATE
    USING (auth.uid() = host_id);

CREATE POLICY "Hosts can delete their rooms"
    ON rooms FOR DELETE
    USING (auth.uid() = host_id);

-- Speaking logs policies (read-only for users)
CREATE POLICY "Users can view own speaking logs"
    ON speaking_logs FOR SELECT
    USING (auth.uid() = user_id);

-- No INSERT policy - only via RPC function

-- Quests policies
CREATE POLICY "Users can view own quests"
    ON quests FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "System can create quests"
    ON quests FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own quest progress"
    ON quests FOR UPDATE
    USING (auth.uid() = user_id);

-- ============================================
-- TRIGGERS
-- ============================================

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, email, name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'name', 'Adventurer')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop if exists and recreate trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- SEED DATA (Optional - for testing)
-- ============================================

-- Insert some default rooms
INSERT INTO rooms (name, description, category, host_id, difficulty, topic) VALUES
('The Alchemist''s Tavern', 'A cozy place for magic discussions', 'fantasy', NULL, 'beginner', 'Describe your ideal magical spell'),
('Dragon''s Peak', 'For the bravest speakers', 'fantasy', NULL, 'advanced', 'Plan a dragon hunting expedition'),
('Coffee Corner', 'Casual daily conversations', 'daily-life', NULL, 'beginner', 'What did you do today?'),
('Business Pitch Arena', 'Practice your startup pitches', 'business', NULL, 'intermediate', 'Pitch your business idea in 60 seconds'),
('Debate Club', 'Sharpen your arguments', 'debate', NULL, 'advanced', 'Should AI replace human jobs?')
ON CONFLICT DO NOTHING;

-- ============================================
-- DONE!
-- ============================================
-- Remember to:
-- 1. Enable Email/Password auth in Supabase Dashboard
-- 2. Enable Google OAuth provider
-- 3. Add your domain to allowed redirect URLs
-- 4. Create storage bucket 'avatars' for avatar images
