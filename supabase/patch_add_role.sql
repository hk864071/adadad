-- ============================================
-- PATCH: Add Role Column to Profiles Table
-- ============================================

-- Add the 'role' column if it doesn't exist
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'student' CHECK (role IN ('student', 'teacher'));

-- Ensure default value is set (in case column exists but missing default)
ALTER TABLE profiles ALTER COLUMN role SET DEFAULT 'student';

-- Ensure existing users have a role (defensive)
UPDATE profiles SET role = 'student' WHERE role IS NULL;

-- Notify that it's done
DO $$
BEGIN
    RAISE NOTICE 'Role column added successfully!';
END $$;
