/**
 * Supabase Client Configuration
 * Primary database for user data, stats, and auth
 */
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Force disable mock mode as requested by user
const isMockMode = false;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Supabase credentials missing! App may fail.');
}

// Create a basic client (will work in mock mode too)
export const supabase: SupabaseClient = createClient(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseAnonKey || 'placeholder-key',
    {
        auth: {
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true,
        },
    }
);

// ============================================
// AUTH HELPERS
// ============================================

export const signInWithGoogle = async () => {
    if (isMockMode) {
        console.log('Mock mode: signInWithGoogle called');
        return { data: null, error: new Error('Mock mode - configure Supabase') };
    }
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: `${window.location.origin}/auth/callback`,
        },
    });
    return { data, error };
};

export const signInWithEmail = async (email: string, password: string) => {
    if (isMockMode) {
        console.log('Mock mode: signInWithEmail called');
        return { data: null, error: new Error('Mock mode - configure Supabase') };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });
    return { data, error };
};

export const signUp = async (email: string, password: string, name: string) => {
    if (isMockMode) {
        console.log('Mock mode: signUp called with name:', name);
        return { data: null, error: new Error('Mock mode - configure Supabase') };
    }
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: { name },
        },
    });
    return { data, error };
};

export const signOut = async () => {
    if (isMockMode) {
        return { error: null };
    }
    const { error } = await supabase.auth.signOut();
    return { error };
};

export const getCurrentUser = async () => {
    if (isMockMode) {
        return { user: null, error: null };
    }
    const { data: { user }, error } = await supabase.auth.getUser();
    return { user, error };
};

export const getSession = async () => {
    if (isMockMode) {
        return { session: null, error: null };
    }
    const { data: { session }, error } = await supabase.auth.getSession();
    return { session, error };
};

// ============================================
// PROFILE HELPERS
// ============================================

export interface ProfileData {
    id: string;
    email: string | null;
    name: string;
    total_seconds: number;
    level: number;
    stage: number;
    stars: number;
    avatar_mode: 'light' | 'dark' | null;
    role: 'student' | 'teacher';
    streak_days: number;
    last_active_at: string;
    created_at: string;
    character_id?: string;
    tribe_id?: string;
}

export const getProfile = async (userId: string): Promise<{ data: ProfileData | null; error: Error | null }> => {
    if (isMockMode) {
        return { data: null, error: null };
    }
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();
        return { data: data as ProfileData, error };
    } catch (error) {
        return { data: null, error: error as Error };
    }
};

export const createProfile = async (userId: string, name: string) => {
    if (isMockMode) {
        return { data: null, error: null };
    }
    const { data, error } = await supabase
        .from('profiles')
        .insert({
            id: userId,
            name,
            total_seconds: 0,
            level: 1,
            stage: 1,
            stars: 0,
            streak_days: 1,
        })
        .select()
        .single();
    return { data, error };
};

export interface SpeakingTimeResult {
    new_total_seconds: number;
    new_level: number;
    new_stage: number;
    new_stars: number;
    level_up: boolean;
}

export const updateSpeakingTime = async (
    secondsToAdd: number,
    audioHash?: string
): Promise<{ data: SpeakingTimeResult | null; error: Error | null }> => {
    if (isMockMode) {
        return { data: null, error: null };
    }
    try {
        const { data, error } = await supabase.rpc('update_speaking_time', {
            seconds_to_add: secondsToAdd,
            audio_hash: audioHash || '',
        });
        return { data: data as SpeakingTimeResult, error };
    } catch (error) {
        return { data: null, error: error as Error };
    }
};

export const getLeaderboard = async (limit = 100) => {
    if (isMockMode) {
        return { data: [], error: null };
    }
    const { data, error } = await supabase
        .from('profiles')
        .select('id, name, level, stage, stars, total_seconds')
        .order('level', { ascending: false })
        .order('total_seconds', { ascending: false })
        .limit(limit);
    return { data, error };
};

// ============================================
// ROOM HELPERS
// ============================================

export const getRooms = async (category?: string) => {
    if (isMockMode) {
        return { data: [], error: null };
    }
    let query = supabase
        .from('rooms')
        .select('*')
        .eq('is_active', true);

    if (category && category !== 'all') {
        query = query.eq('category', category);
    }

    const { data, error } = await query;
    return { data, error };
};

export const createRoom = async (name: string, category: string, description?: string) => {
    if (isMockMode) {
        return { data: null, error: new Error('Mock mode') };
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
        .from('rooms')
        .insert({
            name,
            category,
            description,
            host_id: user.id,
            is_active: true,
        })
        .select()
        .single();
    return { data, error };
};

export const getQuests = async (type: 'daily' | 'weekly' = 'daily') => {
    if (isMockMode) {
        return { data: [], error: null };
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: [], error: new Error('Not authenticated') };

    const { data, error } = await supabase
        .from('quests')
        .select('*')
        .eq('user_id', user.id)
        .eq('type', type)
        .eq('is_completed', false);
    return { data, error };
};

export default supabase;

// ============================================
// TRANSCRIPT HELPERS
// ============================================

export const saveTranscript = async (roomId: string, content: string) => {
    if (isMockMode) {
        console.log('Mock: saveTranscript', { roomId, content });
        return { data: null, error: null };
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { data: null, error: new Error('Not authenticated') };
    }

    const { data, error } = await supabase
        .from('transcripts')
        .insert({
            room_id: roomId,
            user_id: user.id,
            content,
        })
        .select()
        .single();

    return { data, error };
};

