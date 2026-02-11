import type { User } from '../types';
import { EVOLUTION_STAGES } from '../types';

// Calculate level from total seconds
export function calculateLevel(totalSeconds: number): number {
    const totalMinutes = totalSeconds / 60;

    // Stage 1: Levels 1-30, 60 min each = 1800 minutes
    // Stage 2: Levels 31-60, 90 min each = 2700 minutes
    // Stage 3: Levels 61-100, 120 min each = 4800 minutes
    // Stage 4: Level 100+, stars based on 180 min each

    if (totalMinutes < 1800) {
        // Stage 1
        return Math.min(30, Math.floor(totalMinutes / 60) + 1);
    } else if (totalMinutes < 1800 + 2700) {
        // Stage 2
        return Math.min(60, 30 + Math.floor((totalMinutes - 1800) / 90) + 1);
    } else if (totalMinutes < 1800 + 2700 + 4800) {
        // Stage 3
        return Math.min(100, 60 + Math.floor((totalMinutes - 1800 - 2700) / 120) + 1);
    } else {
        // Stage 4 - capped at 100
        return 100;
    }
}

// Calculate stage from level
export function calculateStage(level: number): number {
    if (level <= 30) return 1;
    if (level <= 60) return 2;
    if (level <= 100) return 3;
    return 4;
}

// Calculate stars for Stage 4
export function calculateStars(totalSeconds: number): number {
    const totalMinutes = totalSeconds / 60;
    const stage4StartMinutes = 1800 + 2700 + 4800; // 9300 minutes for level 100

    if (totalMinutes < stage4StartMinutes) return 0;

    return Math.floor((totalMinutes - stage4StartMinutes) / 180);
}

// Calculate progress to next level (0-100)
export function calculateProgress(totalSeconds: number): number {
    const level = calculateLevel(totalSeconds);
    const stage = calculateStage(level);
    const totalMinutes = totalSeconds / 60;

    const stageInfo = EVOLUTION_STAGES.find(s => s.stage === stage);
    if (!stageInfo) return 0;

    // Get minutes at start of current level
    let levelStartMinutes = 0;
    if (stage === 1) {
        levelStartMinutes = (level - 1) * 60;
    } else if (stage === 2) {
        levelStartMinutes = 1800 + (level - 31) * 90;
    } else if (stage === 3) {
        levelStartMinutes = 1800 + 2700 + (level - 61) * 120;
    } else {
        // Stage 4 - track star progress
        const stars = calculateStars(totalSeconds);
        levelStartMinutes = 1800 + 2700 + 4800 + stars * 180;
    }

    const minutesIntoLevel = totalMinutes - levelStartMinutes;
    const progressPercent = (minutesIntoLevel / stageInfo.minutesPerLevel) * 100;

    return Math.min(100, Math.max(0, progressPercent));
}

// Format time display
export function formatSpeakingTime(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
}

// Get stage name
export function getStageName(stage: number): string {
    const stageInfo = EVOLUTION_STAGES.find(s => s.stage === stage);
    return stageInfo?.name || 'Unknown';
}

// Get avatar URL based on stage and level
export function getAvatarUrl(stage: number, level: number, mode?: 'light' | 'dark' | null): string {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

    // If Supabase is configured, use storage URLs
    if (supabaseUrl) {
        const bucket = 'avatars';

        if (stage === 4 && mode) {
            // Stage 4: Dark/Light mode with stars
            const stars = calculateStars(level * 60 * 60); // Approximate
            const starMilestones = [0, 1, 3, 5, 10];
            const starLevel = starMilestones.reduce((prev, curr) =>
                stars >= curr ? curr : prev, 0);
            return `${supabaseUrl}/storage/v1/object/public/${bucket}/stage_4/${mode}/star_${starLevel}.png`;
        }

        // Stages 1-3: Level-based avatar
        const levelMilestones: Record<number, number[]> = {
            1: [1, 5, 10, 15, 20, 25, 30],
            2: [31, 35, 40, 45, 50, 55, 60],
            3: [61, 70, 80, 90, 100],
        };

        const milestones = levelMilestones[stage] || [1];
        const avatarLevel = milestones.reduce((prev, curr) =>
            level >= curr ? curr : prev, milestones[0]);

        return `${supabaseUrl}/storage/v1/object/public/${bucket}/stage_${stage}/lv_${avatarLevel}.png`;
    }

    // Fallback: Placeholder avatar URLs for development
    const placeholders = [
        'https://images.unsplash.com/photo-1566753323558-f4e0952af115?w=300&h=300&fit=crop', // Stage 1
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop', // Stage 2
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop', // Stage 3
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop', // Stage 4
    ];

    return placeholders[Math.min(stage - 1, 3)] || placeholders[0];
}

// Create initial user
export function createInitialUser(name: string): User {
    return {
        id: crypto.randomUUID(),
        name,
        totalSeconds: 0,
        level: 1,
        stage: 1,
        stars: 0,
        avatarMode: null,
        streakDays: 1,
        createdAt: new Date()
    };
}

// Update user stats after speaking
export function updateUserStats(user: User, secondsSpoken: number): User {
    const newTotalSeconds = user.totalSeconds + secondsSpoken;
    const newLevel = calculateLevel(newTotalSeconds);
    const newStage = calculateStage(newLevel);
    const newStars = calculateStars(newTotalSeconds);

    return {
        ...user,
        totalSeconds: newTotalSeconds,
        level: newLevel,
        stage: newStage,
        stars: newStars
    };
}
