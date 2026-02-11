/**
 * Agora Voice Service
 * Handles voice room audio and video streaming
 */
import AgoraRTC from 'agora-rtc-sdk-ng';
import type {
    IAgoraRTCClient,
    IMicrophoneAudioTrack,
    ICameraVideoTrack,
    IAgoraRTCRemoteUser,
    ILocalVideoTrack,
    UID,
} from 'agora-rtc-sdk-ng';

interface AgoraConfig {
    appId: string;
    channel: string;
    token?: string;
    uid?: UID;
    publishVideo?: boolean;
}

interface VoiceRoomCallbacks {
    onUserJoined?: (user: IAgoraRTCRemoteUser) => void;
    onUserLeft?: (user: IAgoraRTCRemoteUser) => void;
    onUserPublished?: (user: IAgoraRTCRemoteUser, mediaType: 'audio' | 'video') => void;
    onUserUnpublished?: (user: IAgoraRTCRemoteUser, mediaType: 'audio' | 'video') => void;
    onVolumeIndicator?: (volumes: Array<{ uid: UID; level: number }>) => void;
    onError?: (error: Error) => void;
}

class AgoraVoiceService {
    private client: IAgoraRTCClient | null = null;
    private screenClient: IAgoraRTCClient | null = null; // Client for screen sharing
    private localAudioTrack: IMicrophoneAudioTrack | null = null;
    private localVideoTrack: ICameraVideoTrack | null = null;
    private localScreenTrack: ILocalVideoTrack | null = null; // Screen share track
    private isJoined = false;
    private isMuted = true;
    private isCameraOn = false;
    private callbacks: VoiceRoomCallbacks = {};

    private readonly appId: string;

    constructor() {
        this.appId = import.meta.env.VITE_AGORA_APP_ID || '';

        if (!this.appId) {
            console.warn('Agora App ID not configured. Voice features disabled.');
        }

        // Initialize screen client
        this.screenClient = AgoraRTC.createClient({
            mode: 'rtc',
            codec: 'vp8',
        });
    }

    /**
     * Initialize Agora client
     */
    async initialize(): Promise<void> {
        if (!this.appId) {
            throw new Error('Agora App ID not configured');
        }

        // Create client with mode 'rtc' for real-time communication
        this.client = AgoraRTC.createClient({
            mode: 'rtc',
            codec: 'vp8',
        });

        // Set up event handlers
        this.client.on('user-joined', (user) => {
            console.log('User joined:', user.uid);
            this.callbacks.onUserJoined?.(user);
        });

        this.client.on('user-left', (user) => {
            console.log('User left:', user.uid);
            this.callbacks.onUserLeft?.(user);
        });

        this.client.on('user-published', async (user, mediaType) => {
            await this.client!.subscribe(user, mediaType);
            console.log('Subscribed to user:', user.uid, mediaType);

            if (mediaType === 'audio') {
                user.audioTrack?.play();
            }
            // For video, the UI will handle playing it using the track from the user object

            this.callbacks.onUserPublished?.(user, mediaType);
        });

        this.client.on('user-unpublished', (user, mediaType) => {
            if (mediaType === 'datachannel') return;

            console.log('User unpublished:', user.uid, mediaType);
            if (mediaType === 'audio') {
                user.audioTrack?.stop();
            }
            this.callbacks.onUserUnpublished?.(user, mediaType);
        });

        // Enable volume indicator
        this.client.enableAudioVolumeIndicator();
        this.client.on('volume-indicator', (volumes) => {
            this.callbacks.onVolumeIndicator?.(volumes);
        });

        console.log('Agora client initialized');
    }

    /**
     * Join a voice/video channel
     */
    async join(config: Omit<AgoraConfig, 'appId'>): Promise<UID> {
        if (!this.client) {
            await this.initialize();
        }

        if (this.isJoined) {
            console.warn('Already in a channel');
            return this.client!.uid!;
        }

        try {
            // Join channel
            const uid = await this.client!.join(
                this.appId,
                config.channel,
                config.token || null,
                config.uid || null
            );

            // Create local audio track
            this.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack({
                encoderConfig: 'speech_standard',
                AEC: true,
                ANS: true,
                AGC: true,
            });

            // Mute audio by default
            this.localAudioTrack.setEnabled(false);
            this.isMuted = true;

            const tracks: (IMicrophoneAudioTrack | ICameraVideoTrack)[] = [this.localAudioTrack];

            // Create video track if requested
            if (config.publishVideo) {
                this.localVideoTrack = await AgoraRTC.createCameraVideoTrack();
                this.isCameraOn = true;
                tracks.push(this.localVideoTrack);
            } else {
                this.isCameraOn = false;
            }

            // Publish tracks
            await this.client!.publish(tracks);

            this.isJoined = true;
            console.log('Joined channel:', config.channel, 'as', uid);

            return uid;
        } catch (error) {
            console.error('Failed to join channel:', error);
            this.callbacks.onError?.(error as Error);
            throw error;
        }
    }

    /**
     * Leave channel
     */
    async leave(): Promise<void> {
        if (!this.isJoined) {
            console.warn('Not in a channel');
            return;
        }

        try {
            // Stop and close local tracks
            if (this.localAudioTrack) {
                this.localAudioTrack.stop();
                this.localAudioTrack.close();
                this.localAudioTrack = null;
            }

            if (this.localVideoTrack) {
                this.localVideoTrack.stop();
                this.localVideoTrack.close();
                this.localVideoTrack = null;
            }

            // Leave channel
            await this.client?.leave();

            // Also stop screen share
            await this.stopScreenShare();

            this.isJoined = false;
            this.isCameraOn = false;
            console.log('Left channel');
        } catch (error) {
            console.error('Failed to leave channel:', error);
            throw error;
        }
    }

    /**
     * Toggle mute state
     */
    async toggleMute(): Promise<boolean> {
        if (!this.localAudioTrack) {
            console.warn('No local audio track');
            return this.isMuted;
        }

        this.isMuted = !this.isMuted;
        await this.localAudioTrack.setEnabled(!this.isMuted);

        console.log('Mute state:', this.isMuted ? 'muted' : 'unmuted');
        return this.isMuted;
    }

    /**
     * Toggle video state
     */
    async toggleVideo(): Promise<boolean> {
        if (!this.client || !this.isJoined) {
            console.warn('Not joined to a channel');
            return false;
        }

        try {
            if (this.isCameraOn) {
                // Turn off camera
                if (this.localVideoTrack) {
                    await this.client.unpublish(this.localVideoTrack);
                    this.localVideoTrack.stop();
                    this.localVideoTrack.close();
                    this.localVideoTrack = null;
                }
                this.isCameraOn = false;
            } else {
                // Turn on camera
                this.localVideoTrack = await AgoraRTC.createCameraVideoTrack();
                await this.client.publish(this.localVideoTrack);
                this.isCameraOn = true;
            }

            console.log('Camera state:', this.isCameraOn ? 'on' : 'off');
            return this.isCameraOn;
        } catch (error) {
            console.error('Failed to toggle video:', error);
            return this.isCameraOn;
        }
    }

    /**
     * Start Screen Share
     */
    async startScreenShare(channel: string, uid: string): Promise<boolean> {
        if (!this.screenClient) return false;

        try {
            // Join as a separate client. Suffix uid with '_screen' or similar ensures uniqueness
            // Note: If original uid is int, this might need logic. Assuming string for now based on app.
            const screenUid = `${uid}_screen`;

            await this.screenClient.join(
                this.appId,
                channel,
                // Use a null token for now or same token if compatible (usually requires new token for new uid)
                // For demo/test mode often null/same works if app cert is not strictly validating uid in token
                null,
                screenUid
            );

            // Create screen track
            // @ts-ignore - 'withAudio' parameter or return type variance
            this.localScreenTrack = await AgoraRTC.createScreenVideoTrack({
                encoderConfig: "1080p_1",
            }, "auto");

            if (Array.isArray(this.localScreenTrack)) {
                this.localScreenTrack = this.localScreenTrack[0] as ILocalVideoTrack;
            }

            // Publish
            await this.screenClient.publish(this.localScreenTrack);

            this.localScreenTrack.on("track-ended", () => {
                this.stopScreenShare();
            });

            return true;
        } catch (error) {
            console.error('Failed to start screen share:', error);
            await this.stopScreenShare();
            return false;
        }
    }

    /**
     * Stop Screen Share
     */
    async stopScreenShare(): Promise<void> {
        if (this.localScreenTrack) {
            this.localScreenTrack.stop();
            this.localScreenTrack.close();
            this.localScreenTrack = null;
        }

        if (this.screenClient) {
            try {
                await this.screenClient.leave();
            } catch (e) {
                console.warn("Screen client leave error", e);
            }
        }
    }

    /**
     * Set mute state
     */
    async setMuted(muted: boolean): Promise<void> {
        if (!this.localAudioTrack) {
            console.warn('No local audio track');
            return;
        }

        this.isMuted = muted;
        await this.localAudioTrack.setEnabled(!muted);
    }

    /**
     * Get current mute state
     */
    getMuted(): boolean {
        return this.isMuted;
    }

    /**
     * Get current camera state
     */
    getCameraOn(): boolean {
        return this.isCameraOn;
    }

    /**
     * Get local video track
     */
    getLocalVideoTrack(): ICameraVideoTrack | null {
        return this.localVideoTrack;
    }

    /**
     * Get local screen track
     */
    getLocalScreenTrack(): ILocalVideoTrack | null {
        return this.localScreenTrack;
    }

    /**
     * Check if joined
     */
    getIsJoined(): boolean {
        return this.isJoined;
    }

    /**
     * Set event callbacks
     */
    setCallbacks(callbacks: VoiceRoomCallbacks): void {
        this.callbacks = callbacks;
    }

    /**
     * Get remote users
     */
    getRemoteUsers(): IAgoraRTCRemoteUser[] {
        return this.client?.remoteUsers || [];
    }

    /**
     * Get local audio track volume level
     */
    getLocalVolumeLevel(): number {
        if (!this.localAudioTrack) return 0;
        return this.localAudioTrack.getVolumeLevel();
    }

    /**
     * Cleanup
     */
    async destroy(): Promise<void> {
        await this.leave();
        this.client = null;
        this.callbacks = {};
    }
}

// Singleton instance
let agoraInstance: AgoraVoiceService | null = null;

export function getAgoraService(): AgoraVoiceService {
    if (!agoraInstance) {
        agoraInstance = new AgoraVoiceService();
    }
    return agoraInstance;
}

export function destroyAgoraService(): void {
    if (agoraInstance) {
        agoraInstance.destroy();
        agoraInstance = null;
    }
}

export default AgoraVoiceService;
export type { AgoraConfig, VoiceRoomCallbacks };
