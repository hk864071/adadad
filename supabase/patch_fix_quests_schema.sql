-- ============================================
-- PATCH: Fix Quests Table Schema
-- ============================================

-- The table likely existed without the 'reward' column. 
-- We need to add it manually since CREATE TABLE IF NOT EXISTS skipped it.

ALTER TABLE quests 
ADD COLUMN IF NOT EXISTS reward INT DEFAULT 10;

ALTER TABLE quests 
ADD COLUMN IF NOT EXISTS description TEXT;

-- Verify columns exist (optional, just for safety in future steps)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'quests' AND column_name = 'reward') THEN
        RAISE EXCEPTION 'Column reward was not added successfully';
    END IF;
END $$;

-- Now we can retry the insert
INSERT INTO quests (user_id, title, type, target, reward)
SELECT id, 'Speak for 10 minutes', 'daily', 10, 100
FROM auth.users
WHERE NOT EXISTS (
    SELECT 1 FROM quests WHERE quests.user_id = auth.users.id
);
