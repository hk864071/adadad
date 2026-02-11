/**
 * Database Types for Supabase
 * Generated types for type-safe database queries
 */

export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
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
                };
                Insert: {
                    id: string;
                    email?: string | null;
                    name: string;
                    total_seconds?: number;
                    level?: number;
                    stage?: number;
                    stars?: number;
                    avatar_mode?: 'light' | 'dark' | null;
                    role?: 'student' | 'teacher';
                    streak_days?: number;
                    last_active_at?: string;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    email?: string | null;
                    name?: string;
                    total_seconds?: number;
                    level?: number;
                    stage?: number;
                    stars?: number;
                    avatar_mode?: 'light' | 'dark' | null;
                    role?: 'student' | 'teacher';
                    streak_days?: number;
                    last_active_at?: string;
                };
            };
            rooms: {
                Row: {
                    id: string;
                    name: string;
                    description: string | null;
                    category: string;
                    host_id: string;
                    max_participants: number;
                    difficulty: 'beginner' | 'intermediate' | 'advanced';
                    is_active: boolean;
                    thumbnail: string | null;
                    topic: string | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    name: string;
                    description?: string | null;
                    category: string;
                    host_id: string;
                    max_participants?: number;
                    difficulty?: 'beginner' | 'intermediate' | 'advanced';
                    is_active?: boolean;
                    thumbnail?: string | null;
                    topic?: string | null;
                    created_at?: string;
                };
                Update: {
                    name?: string;
                    description?: string | null;
                    category?: string;
                    max_participants?: number;
                    difficulty?: 'beginner' | 'intermediate' | 'advanced';
                    is_active?: boolean;
                    thumbnail?: string | null;
                    topic?: string | null;
                };
            };
            speaking_logs: {
                Row: {
                    id: number;
                    user_id: string;
                    seconds: number;
                    room_id: string | null;
                    audio_hash: string | null;
                    created_at: string;
                };
                Insert: {
                    user_id: string;
                    seconds: number;
                    room_id?: string | null;
                    audio_hash?: string | null;
                    created_at?: string;
                };
                Update: never;
            };
            quests: {
                Row: {
                    id: string;
                    user_id: string;
                    type: 'daily' | 'weekly';
                    title: string;
                    description: string;
                    target: number;
                    progress: number;
                    reward_exp: number;
                    is_completed: boolean;
                    expires_at: string;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    type: 'daily' | 'weekly';
                    title: string;
                    description: string;
                    target: number;
                    progress?: number;
                    reward_exp: number;
                    is_completed?: boolean;
                    expires_at: string;
                    created_at?: string;
                };
                Update: {
                    progress?: number;
                    is_completed?: boolean;
                };
            };
        };
        Functions: {
            update_speaking_time: {
                Args: {
                    seconds_to_add: number;
                    audio_hash: string;
                };
                Returns: {
                    new_total_seconds: number;
                    new_level: number;
                    new_stage: number;
                    level_up: boolean;
                };
            };
        };
    };
}

// Helper types
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

export type Room = Database['public']['Tables']['rooms']['Row'];
export type RoomInsert = Database['public']['Tables']['rooms']['Insert'];

export type SpeakingLog = Database['public']['Tables']['speaking_logs']['Row'];

export type Quest = Database['public']['Tables']['quests']['Row'];
