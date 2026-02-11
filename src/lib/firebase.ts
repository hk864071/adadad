/**
 * Firebase Configuration
 * Used for realtime presence, room state, and chat
 * Gracefully handles errors when Firebase is not configured or permission denied
 */
import { initializeApp, getApps } from 'firebase/app';
import {
    getDatabase,
    ref,
    set,
    onValue,
    onDisconnect,
    serverTimestamp,
    push,
    remove,
    update,
    get
} from 'firebase/database';
import type { Database as FirebaseDB, Unsubscribe } from 'firebase/database';

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase only if config exists
let app: ReturnType<typeof initializeApp> | null = null;
let database: FirebaseDB | null = null;
let firebaseError = false;

const isFirebaseConfigured = firebaseConfig.apiKey && firebaseConfig.databaseURL;

if (isFirebaseConfigured && getApps().length === 0) {
    try {
        app = initializeApp(firebaseConfig);
        database = getDatabase(app);
        console.log('Firebase initialized');
    } catch (error) {
        console.warn('Firebase initialization failed:', error);
        firebaseError = true;
    }
} else if (!isFirebaseConfigured) {
    console.warn('Firebase not configured. Realtime features disabled.');
}

// Helper to check if Firebase is usable
const isFirebaseUsable = () => database && !firebaseError;

// ============================================
// PRESENCE SYSTEM
// ============================================

export const setUserPresence = async (userId: string, name: string, level: number) => {
    if (!isFirebaseUsable()) return;

    try {
        const presenceRef = ref(database!, `presence/${userId}`);
        const connectedRef = ref(database!, '.info/connected');

        onValue(connectedRef, (snapshot) => {
            if (snapshot.val() === false) return;

            // Set up disconnect handler
            onDisconnect(presenceRef).remove().catch(() => { });

            // Set user as online
            set(presenceRef, {
                online: true,
                name,
                level,
                lastSeen: serverTimestamp(),
                currentRoom: null,
            }).catch((error) => {
                console.warn('Firebase presence error (likely permission):', error.message);
                firebaseError = true;
            });
        }, (error) => {
            console.warn('Firebase connection listener error:', error.message);
            firebaseError = true;
        });
    } catch (error) {
        console.warn('Firebase setUserPresence error:', error);
        firebaseError = true;
    }
};

export const removeUserPresence = async (userId: string) => {
    if (!isFirebaseUsable()) return;

    try {
        const presenceRef = ref(database!, `presence/${userId}`);
        await remove(presenceRef);
    } catch (error) {
        console.warn('Firebase removeUserPresence error:', error);
    }
};

export const subscribeToPresence = (
    callback: (users: Record<string, { online: boolean; name: string; level: number }>) => void
): Unsubscribe => {
    if (!isFirebaseUsable()) {
        // Return mock data for demo mode
        callback({});
        return () => { };
    }

    try {
        const presenceRef = ref(database!, 'presence');
        const unsubscribe = onValue(presenceRef, (snapshot) => {
            const data = snapshot.val() || {};
            callback(data);
        }, (error) => {
            console.warn('Firebase presence subscription error:', error.message);
            callback({});
        });

        return unsubscribe;
    } catch (error) {
        console.warn('Firebase subscribeToPresence error:', error);
        callback({});
        return () => { };
    }
};

// ============================================
// ROOM PRESENCE
// ============================================

export const joinRoom = async (
    roomId: string,
    userId: string,
    userData: { name: string; level: number; avatar?: string }
) => {
    if (!isFirebaseUsable()) return;

    try {
        const participantRef = ref(database!, `rooms/${roomId}/participants/${userId}`);
        const presenceRef = ref(database!, `presence/${userId}`);

        // Set up disconnect handler
        onDisconnect(participantRef).remove().catch(() => { });

        // Add to room
        await set(participantRef, {
            ...userData,
            isSpeaking: false,
            isMuted: true,
            isCameraOn: false,
            joinedAt: serverTimestamp(),
        });

        // Update presence with current room
        await update(presenceRef, {
            currentRoom: roomId,
        });
    } catch (error) {
        console.warn('Firebase joinRoom error:', error);
    }
};

export const leaveRoom = async (roomId: string, userId: string) => {
    if (!isFirebaseUsable()) return;

    try {
        const participantRef = ref(database!, `rooms/${roomId}/participants/${userId}`);
        const presenceRef = ref(database!, `presence/${userId}`);

        await remove(participantRef);
        await update(presenceRef, {
            currentRoom: null,
        });
    } catch (error) {
        console.warn('Firebase leaveRoom error:', error);
    }
};

export const updateSpeakingStatus = async (
    roomId: string,
    userId: string,
    isSpeaking: boolean,
    isMuted: boolean,
    isCameraOn: boolean
) => {
    if (!isFirebaseUsable()) return;

    try {
        const participantRef = ref(database!, `rooms/${roomId}/participants/${userId}`);
        await update(participantRef, {
            isSpeaking,
            isMuted,
            isCameraOn,
        });
    } catch (error) {
        console.warn('Firebase updateSpeakingStatus error:', error);
    }
};

export const subscribeToRoom = (
    roomId: string,
    callback: (participants: Record<string, {
        name: string;
        level: number;
        avatar?: string;
        isSpeaking: boolean;
        isMuted: boolean;
        isCameraOn: boolean;
    }>) => void
): Unsubscribe => {
    if (!isFirebaseUsable()) {
        callback({});
        return () => { };
    }

    try {
        const roomRef = ref(database!, `rooms/${roomId}/participants`);
        const unsubscribe = onValue(roomRef, (snapshot) => {
            const data = snapshot.val() || {};
            callback(data);
        }, (error) => {
            console.warn('Firebase room subscription error:', error.message);
            callback({});
        });

        return unsubscribe;
    } catch (error) {
        console.warn('Firebase subscribeToRoom error:', error);
        callback({});
        return () => { };
    }
};

// ============================================
// CHAT
// ============================================

export const sendChatMessage = async (
    roomId: string,
    userId: string,
    userName: string,
    text: string
) => {
    if (!isFirebaseUsable()) return;

    try {
        const chatRef = ref(database!, `chat/${roomId}`);
        await push(chatRef, {
            senderId: userId,
            senderName: userName,
            text,
            timestamp: serverTimestamp(),
        });
    } catch (error) {
        console.warn('Firebase sendChatMessage error:', error);
    }
};

export const subscribeToChatRoom = (
    roomId: string,
    callback: (messages: Array<{
        id: string;
        senderId: string;
        senderName: string;
        text: string;
        timestamp: number;
    }>) => void
): Unsubscribe => {
    if (!isFirebaseUsable()) {
        callback([]);
        return () => { };
    }

    try {
        const chatRef = ref(database!, `chat/${roomId}`);
        const unsubscribe = onValue(chatRef, (snapshot) => {
            const data = snapshot.val() || {};
            const messages = Object.entries(data).map(([id, msg]) => ({
                id,
                ...(msg as object),
            })) as Array<{
                id: string;
                senderId: string;
                senderName: string;
                text: string;
                timestamp: number;
            }>;

            // Sort by timestamp
            messages.sort((a, b) => a.timestamp - b.timestamp);
            callback(messages);
        }, (error) => {
            console.warn('Firebase chat subscription error:', error.message);
            callback([]);
        });

        return unsubscribe;
    } catch (error) {
        console.warn('Firebase subscribeToChatRoom error:', error);
        callback([]);
        return () => { };
    }
};

// ============================================
// UTILITIES
// ============================================

export const getOnlineCount = async (): Promise<number> => {
    if (!isFirebaseUsable()) return 0;

    try {
        const presenceRef = ref(database!, 'presence');
        const snapshot = await get(presenceRef);
        const data = snapshot.val() || {};

        return Object.values(data).filter((u: unknown) => (u as { online: boolean }).online).length;
    } catch (error) {
        console.warn('Firebase getOnlineCount error:', error);
        return 0;
    }
};

export { database, app };
