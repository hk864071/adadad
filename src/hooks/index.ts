/**
 * Custom React Hooks for LISA
 */
import { useEffect, useRef, useCallback, useState } from 'react';
import { supabase, getProfile, updateSpeakingTime, saveTranscript } from '../lib/supabase';
import {
    setUserPresence,
    removeUserPresence,
    joinRoom as fbJoinRoom,
    leaveRoom as fbLeaveRoom,
    updateSpeakingStatus,
    subscribeToRoom,
    getOnlineCount,
} from '../lib/firebase';
import { getAgoraService } from '../lib/agora';
import { useUserStore, useRoomStore, useAppStore } from '../stores';
import type { Profile } from '../types/database';

// ============================================
// AUTH HOOK
// ============================================

export function useAuth() {
    const { user, setUser, setLoading, logout } = useUserStore();
    const { setView } = useAppStore();

    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
                loadUserProfile(session.user.id);
            } else {
                setLoading(false);
            }
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                console.log('Auth event:', event);

                if (event === 'SIGNED_IN' && session?.user) {
                    await loadUserProfile(session.user.id);
                    setView('dashboard');
                } else if (event === 'SIGNED_OUT') {
                    logout();
                    setView('onboarding');
                }
            }
        );

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    const loadUserProfile = async (userId: string) => {
        const { data, error } = await getProfile(userId);
        if (error) {
            console.error('Error loading profile:', error);
            setLoading(false);
            return;
        }

        if (data) {
            setUser(data as Profile);
            // Set presence in Firebase
            setUserPresence(data.id, data.name, data.level);
        }
    };

    return { user, isAuthenticated: !!user };
}

// ============================================
// VOICE ROOM HOOK
// ============================================

export function useVoiceRoom(roomId: string) {
    const { user } = useUserStore();
    const {
        setRoom,
        setParticipants,
        setMuted,
        setCamera,
        setSpeaking,
        incrementSpeakingTime,
        speakingSeconds,
        isMuted,
        isCameraOn,
        leaveRoom: clearRoomState,
    } = useRoomStore();
    const { showLevelUp } = useAppStore();

    const agoraService = getAgoraService();
    const speakingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const syncTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const lastSyncSecondsRef = useRef(0);

    // Join room
    const join = useCallback(async (roomName: string, topic: string, publishVideo: boolean = false) => {
        if (!user) return;

        try {
            // Join Agora voice/video
            await agoraService.join({
                channel: roomId,
                uid: user.id,
                publishVideo
            });

            setCamera(publishVideo);

            // Set volume indicator callback
            agoraService.setCallbacks({
                onVolumeIndicator: (volumes) => {
                    const { participants, updateParticipant, setSpeaking } = useRoomStore.getState();

                    // Update local speaking state
                    const localVolume = volumes.find(v => v.uid === user.id);
                    if (localVolume && localVolume.level > 5) {
                        setSpeaking(true);
                    } else {
                        setSpeaking(false);
                    }

                    // Update participants speaking state
                    volumes.forEach(vol => {
                        // Find participant and update if state changed
                        // Note: uid from Agora can be number or string. We assume string based on app logic.
                        // If it's 0, it's local user (sometimes).
                        const uid = String(vol.uid);
                        const isSpeaking = vol.level > 5;

                        // We avoid frequent store updates if value hasn't changed to save renders
                        const p = participants.find(p => p.id === uid);
                        if (p && p.isSpeaking !== isSpeaking) {
                            updateParticipant(uid, { isSpeaking });
                        }
                    });
                },
                onUserPublished: (remoteUser, mediaType) => {
                    if (mediaType === 'video') {
                        // Trigger re-render or update participant state if needed
                        console.log('Remote video published:', remoteUser.uid);
                    }
                }
            });

            // Join Firebase presence
            await fbJoinRoom(roomId, user.id, {
                name: user.name,
                level: user.level,
            });

            // Set room in store
            setRoom({ id: roomId, name: roomName, topic });

            // Subscribe to room participants
            const unsubscribe = subscribeToRoom(roomId, (participants) => {
                const participantList = Object.entries(participants).map(([id, data]) => ({
                    id,
                    ...data,
                    isCameraOn: data.isCameraOn || false,
                }));
                setParticipants(participantList);
            });

            // Initial status update
            await updateSpeakingStatus(roomId, user.id, false, true, publishVideo);

            return unsubscribe;
        } catch (error) {
            console.error('Failed to join room:', error);
            throw error;
        }
    }, [user, roomId]);

    // Leave room
    const leave = useCallback(async () => {
        if (!user) return;

        try {
            // Stop timers
            if (speakingTimerRef.current) {
                clearInterval(speakingTimerRef.current);
            }
            if (syncTimerRef.current) {
                clearInterval(syncTimerRef.current);
            }

            // Sync remaining speaking time
            await syncSpeakingTime();

            // Leave Agora
            await agoraService.leave();

            // Leave Firebase
            await fbLeaveRoom(roomId, user.id);

            // Clear store
            clearRoomState();
        } catch (error) {
            console.error('Failed to leave room:', error);
        }
    }, [user, roomId]);

    // Toggle mute
    const toggleMute = useCallback(async () => {
        if (!user) return;

        const newMuteState = await agoraService.toggleMute();
        setMuted(newMuteState);

        // Update Firebase
        await updateSpeakingStatus(roomId, user.id, false, newMuteState, isCameraOn);

        // Start/stop speaking timer
        if (!newMuteState) {
            // Started speaking - start timer
            speakingTimerRef.current = setInterval(() => {
                incrementSpeakingTime();
            }, 1000);

            // Sync every 30 seconds
            syncTimerRef.current = setInterval(() => {
                syncSpeakingTime();
            }, 30000);
        } else {
            // Stopped speaking - stop timer
            if (speakingTimerRef.current) {
                clearInterval(speakingTimerRef.current);
            }
            if (syncTimerRef.current) {
                clearInterval(syncTimerRef.current);
            }

            // Sync remaining time
            await syncSpeakingTime();
        }
    }, [user, roomId, isMuted, isCameraOn]);

    // Toggle video
    const toggleVideo = useCallback(async () => {
        if (!user) return;

        const newCameraState = await agoraService.toggleVideo();
        setCamera(newCameraState);

        // Update Firebase
        await updateSpeakingStatus(roomId, user.id, false, isMuted, newCameraState);
    }, [user, roomId, isMuted]);

    // Sync speaking time to server
    const syncSpeakingTime = useCallback(async () => {
        const secondsToSync = speakingSeconds - lastSyncSecondsRef.current;

        if (secondsToSync <= 0) return;

        try {
            const { data, error } = await updateSpeakingTime(secondsToSync);

            if (error) {
                console.error('Failed to sync speaking time:', error);
                return;
            }

            lastSyncSecondsRef.current = speakingSeconds;

            // Check for level up
            if (data?.level_up) {
                const { user: currentUser } = useUserStore.getState();
                if (currentUser) {
                    showLevelUp({
                        previousLevel: currentUser.level,
                        newLevel: data.new_level,
                        previousStage: currentUser.stage,
                        newStage: data.new_stage,
                    });

                    // Update user store
                    useUserStore.getState().updateStats({
                        total_seconds: data.new_total_seconds,
                        level: data.new_level,
                        stage: data.new_stage,
                        stars: data.new_stars,
                    });
                }
            }
        } catch (error) {
            console.error('Error syncing speaking time:', error);
        }
    }, [speakingSeconds]);

    // Start Screen Share
    const startScreenShare = useCallback(async () => {
        if (!user) return;
        return agoraService.startScreenShare(roomId, user.id);
    }, [user, roomId]);

    // Stop Screen Share
    const stopScreenShare = useCallback(async () => {
        return agoraService.stopScreenShare();
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            leave();
        };
    }, []);

    return {
        join,
        leave,
        toggleMute,
        toggleVideo,
        startScreenShare,
        stopScreenShare,
        isMuted,
        isCameraOn,
        speakingSeconds,
    };
}

// ============================================
// VOICE ROOM WITH STT HOOK
// ============================================

export function useVoiceRoomWithSTT(roomId: string, topic: string = '', language: string = 'en-US') {
    const voiceRoom = useVoiceRoom(roomId);
    const [transcript, setTranscript] = useState('');
    const [interimTranscript, setInterimTranscript] = useState('');
    const [aiFeedback, setAiFeedback] = useState<{
        isOnTopic: boolean;
        confidence: number;
        suggestion?: string;
        keywords: string[];
    } | null>(null);
    const recognitionRef = useRef<any>(null);

    // Import AI feedback dynamically to avoid circular deps
    const analyzeRef = useRef<((text: string, topic: string, cb: (result: any) => void) => void) | null>(null);
    const cancelRef = useRef<(() => void) | null>(null);

    useEffect(() => {
        // Lazy load AI feedback module
        import('../lib/aiFeedback').then(module => {
            analyzeRef.current = module.analyzeWithDebounce;
            cancelRef.current = module.cancelAnalysis;
        });

        return () => {
            cancelRef.current?.();
        };
    }, []);

    useEffect(() => {
        // @ts-ignore - Web Speech API
        const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognitionAPI) {
            console.warn('Browser does not support Speech Recognition');
            return;
        }

        const recognition = new SpeechRecognitionAPI();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = language;

        recognition.onresult = async (event: any) => {
            let finalTranscript = '';
            let interim = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interim += event.results[i][0].transcript;
                }
            }

            if (finalTranscript) {
                const trimmed = finalTranscript.trim();
                setTranscript(prev => {
                    const newTranscript = prev + ' ' + trimmed;

                    // Trigger AI analysis
                    if (topic && analyzeRef.current) {
                        analyzeRef.current(newTranscript, topic, (result) => {
                            setAiFeedback(result);
                        });
                    }

                    return newTranscript;
                });

                // Save to Supabase
                const { error } = await saveTranscript(roomId, trimmed);
                if (error) {
                    console.error('Failed to save transcript:', error);
                }
            }
            setInterimTranscript(interim);
        };

        recognition.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error);
        };

        recognitionRef.current = recognition;

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, [roomId, language, topic]);

    // Enhanced toggleMute that also controls STT
    const toggleMuteWithSTT = useCallback(async () => {
        await voiceRoom.toggleMute();

        const { isMuted } = useRoomStore.getState();

        if (!isMuted && recognitionRef.current) {
            // User unmuted - start listening
            try {
                recognitionRef.current.start();
            } catch (e) {
                console.error('Failed to start STT:', e);
            }
        } else if (isMuted && recognitionRef.current) {
            // User muted - stop listening
            recognitionRef.current.stop();
        }
    }, [voiceRoom.toggleMute]);

    return {
        ...voiceRoom,
        toggleMute: toggleMuteWithSTT,
        transcript,
        interimTranscript,
        aiFeedback,
        resetTranscript: () => {
            setTranscript('');
            setAiFeedback(null);
        },
    };
}

// ============================================
// ONLINE COUNT HOOK
// ============================================

export function useOnlineCount() {
    const { setOnlineCount } = useAppStore();
    const [count, setCount] = useState(0);

    useEffect(() => {
        const fetchCount = async () => {
            const onlineCount = await getOnlineCount();
            setCount(onlineCount);
            setOnlineCount(onlineCount);
        };

        fetchCount();
        const interval = setInterval(fetchCount, 30000); // Update every 30s

        return () => clearInterval(interval);
    }, []);

    return count;
}

// ============================================
// SPEAKING TIME DISPLAY HOOK
// ============================================

export function useSpeakingTimeDisplay(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

// ============================================
// WINDOW VISIBILITY HOOK
// ============================================

export function usePageVisibility(onHidden?: () => void, onVisible?: () => void) {
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                onHidden?.();
            } else {
                onVisible?.();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [onHidden, onVisible]);
}

// ============================================
// CLEANUP HOOK
// ============================================

export function useCleanup() {
    const { user } = useUserStore();

    useEffect(() => {
        const handleBeforeUnload = async () => {
            if (user) {
                await removeUserPresence(user.id);
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            handleBeforeUnload();
        };
    }, [user]);
}
