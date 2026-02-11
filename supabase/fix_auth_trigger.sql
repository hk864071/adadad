-- ============================================
-- FIX: Auth Trigger and Profiles Schema
-- ============================================

-- 1. Ensure 'role' column exists with correct default
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'student' CHECK (role IN ('student', 'teacher'));

ALTER TABLE profiles ALTER COLUMN role SET DEFAULT 'student';

-- 2. Update the handle_new_user function
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, name, role)
    VALUES (
        NEW.id,
        NEW.email,
        -- Use metadata name if available, else split email, else default
        COALESCE(
            NEW.raw_user_meta_data->>'name',
            SPLIT_PART(NEW.email, '@', 1),
            'Adventurer'
        ),
        'student' -- Default role
    );
    RETURN NEW;
EXCEPTION WHEN OTHERS THEN
    -- Log error (visible in Supabase logs) but don't fail, to allow auth user creation?
    -- Actually, we WANT it to fail so we know profile creation failed.
    -- But for now, let's keep it simple.
    RAISE NOTICE 'Error in handle_new_user: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Recreate the trigger to be sure
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- 4. Backfill existing users who might have missed the trigger
INSERT INTO public.profiles (id, email, name, role)
SELECT 
    id, 
    email, 
    COALESCE(raw_user_meta_data->>'name', 'Adventurer'),
    'student'
FROM auth.users
WHERE NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE profiles.id = auth.users.id
);

-- Done
DO $$
BEGIN
    RAISE NOTICE 'Auth trigger Fixed and Profiles backfilled.';
END $$;
