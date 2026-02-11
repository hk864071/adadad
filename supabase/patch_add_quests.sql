-- ============================================
-- PATCH: Add Quests Table
-- ============================================

CREATE TABLE IF NOT EXISTS quests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT CHECK (type IN ('daily', 'weekly', 'achievement')),
    progress INT DEFAULT 0,
    target INT DEFAULT 1,
    reward INT DEFAULT 10,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE quests ENABLE ROW LEVEL SECURITY;

-- Policies
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'quests' AND policyname = 'Users can view own quests'
    ) THEN
        CREATE POLICY "Users can view own quests" ON quests FOR SELECT USING (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'quests' AND policyname = 'System can create quests'
    ) THEN
        CREATE POLICY "System can create quests" ON quests FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'quests' AND policyname = 'Users can update own quest progress'
    ) THEN
        CREATE POLICY "Users can update own quest progress" ON quests FOR UPDATE USING (auth.uid() = user_id);
    END IF;
END $$;

-- Seed some sample quests for existing users
INSERT INTO quests (user_id, title, type, target, reward)
SELECT id, 'Speak for 10 minutes', 'daily', 10, 100
FROM auth.users
WHERE NOT EXISTS (
    SELECT 1 FROM quests WHERE quests.user_id = auth.users.id
);

INSERT INTO quests (user_id, title, type, target, reward)
SELECT id, 'Join 3 voice rooms', 'daily', 3, 50
FROM auth.users
WHERE NOT EXISTS (
    SELECT 1 FROM quests WHERE quests.user_id = auth.users.id AND title = 'Join 3 voice rooms'
);
