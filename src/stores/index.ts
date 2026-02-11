/**
 * Global State Store using Zustand
 * Manages user, room, and app state
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ProfileData } from '../lib/supabase';

// Re-export for convenience
export type Profile = ProfileData;

// ============================================
// USER STORE
// ============================================

interface UserState {
    user: Profile | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    // Actions
    setUser: (user: Profile | null) => void;
    updateStats: (stats: Partial<Profile>) => void;
    setLoading: (loading: boolean) => void;
    logout: () => void;
}

export const useUserStore = create<UserState>()(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,
            isLoading: true,

            setUser: (user) => set({
                user,
                isAuthenticated: !!user,
                isLoading: false
            }),

            updateStats: (stats) => set((state) => ({
                user: state.user ? { ...state.user, ...stats } : null,
            })),

            setLoading: (isLoading) => set({ isLoading }),

            logout: () => set({
                user: null,
                isAuthenticated: false,
                isLoading: false
            }),
        }),
        {
            name: 'lisa-user-storage',
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);

// ============================================
// ROOM STORE
// ============================================

interface Participant {
    id: string;
    name: string;
    level: number;
    avatar?: string;
    isSpeaking: boolean;
    isMuted: boolean;
    isCameraOn: boolean;
}

interface RoomState {
    currentRoom: {
        id: string;
        name: string;
        topic: string;
    } | null;
    participants: Participant[];
    isMuted: boolean;
    isCameraOn: boolean;
    isSpeaking: boolean;
    speakingSeconds: number;

    // Actions
    setRoom: (room: { id: string; name: string; topic: string } | null) => void;
    setParticipants: (participants: Participant[]) => void;
    updateParticipant: (id: string, data: Partial<Participant>) => void;
    setMuted: (muted: boolean) => void;
    setCamera: (enabled: boolean) => void;
    setSpeaking: (speaking: boolean) => void;
    incrementSpeakingTime: () => void;
    resetSpeakingTime: () => void;
    leaveRoom: () => void;
}

export const useRoomStore = create<RoomState>((set) => ({
    currentRoom: null,
    participants: [],
    isMuted: true,
    isCameraOn: false,
    isSpeaking: false,
    speakingSeconds: 0,

    setRoom: (currentRoom) => set({ currentRoom }),

    setParticipants: (participants) => set({ participants }),

    updateParticipant: (id, data) => set((state) => ({
        participants: state.participants.map((p) =>
            p.id === id ? { ...p, ...data } : p
        ),
    })),

    setMuted: (isMuted) => set({ isMuted, isSpeaking: isMuted ? false : undefined }),

    setCamera: (isCameraOn) => set((state) => ({
        // Update local participant state if needed, or just local flag?
        // Actually RoomState doesn't verify which participant is "me" easily in the array, 
        // but we might want a separate local state flag like isMuted.
        // Let's add isCameraOn to RoomState top level too.
        isCameraOn
    })),

    setSpeaking: (isSpeaking) => set({ isSpeaking }),

    incrementSpeakingTime: () => set((state) => ({
        speakingSeconds: state.speakingSeconds + 1,
    })),

    resetSpeakingTime: () => set({ speakingSeconds: 0 }),

    leaveRoom: () => set({
        currentRoom: null,
        participants: [],
        isMuted: true,
        isCameraOn: false,
        isSpeaking: false,
        speakingSeconds: 0,
    }),
}));

// ============================================
// APP STORE
// ============================================

type AppView = 'onboarding' | 'character-selection' | 'dashboard' | 'lobby' | 'room' | 'evolution-choice' | 'leaderboard' | 'skills' | 'settings';
type NavTab = 'dashboard' | 'rooms' | 'leaderboard' | 'skills' | 'settings';

interface AppState {
    currentView: AppView;
    activeTab: NavTab;
    onlineCount: number;
    showLevelUpModal: boolean;
    levelUpData: {
        previousLevel: number;
        newLevel: number;
        previousStage: number;
        newStage: number;
    } | null;

    // Actions
    setView: (view: AppView) => void;
    setActiveTab: (tab: NavTab) => void;
    setOnlineCount: (count: number) => void;
    showLevelUp: (data: { previousLevel: number; newLevel: number; previousStage: number; newStage: number }) => void;
    hideLevelUp: () => void;
}

export const useAppStore = create<AppState>((set) => ({
    currentView: 'onboarding',
    activeTab: 'rooms',
    onlineCount: 0,
    showLevelUpModal: false,
    levelUpData: null,

    setView: (currentView) => set({ currentView }),

    setActiveTab: (activeTab) => set({ activeTab }),

    setOnlineCount: (onlineCount) => set({ onlineCount }),

    showLevelUp: (levelUpData) => set({
        showLevelUpModal: true,
        levelUpData
    }),

    hideLevelUp: () => set({
        showLevelUpModal: false,
        levelUpData: null
    }),
}));

// ============================================
// SELECTORS
// ============================================

// User selectors
export const selectUser = (state: UserState) => state.user;
export const selectIsAuthenticated = (state: UserState) => state.isAuthenticated;
export const selectUserLevel = (state: UserState) => state.user?.level ?? 1;
export const selectUserStage = (state: UserState) => state.user?.stage ?? 1;

// Room selectors
export const selectCurrentRoom = (state: RoomState) => state.currentRoom;
export const selectParticipants = (state: RoomState) => state.participants;
export const selectIsMuted = (state: RoomState) => state.isMuted;
export const selectIsCameraOn = (state: RoomState) => state.isCameraOn;
export const selectSpeakingSeconds = (state: RoomState) => state.speakingSeconds;
