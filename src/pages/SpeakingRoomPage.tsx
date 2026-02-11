/**
 * Speaking Room Page - Web Desktop Version
 */
import { useState, useEffect, useRef } from 'react';
import { useVoiceRoom, useAuth } from '../hooks';
import { useSileroVAD } from '../hooks/useSileroVAD';
import { useRoomStore } from '../stores';
import { getAgoraService } from '../lib/agora';
import './SpeakingRoomPage.css';


// Video Player Component
const VideoPlayer = ({ participant, isLocal }: { participant: any, isLocal: boolean }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [videoTrack, setVideoTrack] = useState<any>(null);

    // Effect to update track
    useEffect(() => {
        const updateTrack = () => {
            const agora = getAgoraService();
            if (isLocal) {
                setVideoTrack(agora.getLocalVideoTrack());
            } else {
                const remoteUser = agora.getRemoteUsers().find(u => u.uid === participant.id);
                setVideoTrack(remoteUser?.videoTrack);
            }
        };

        // Update immediately
        updateTrack();

        // Check for track updates periodically
        const interval = setInterval(updateTrack, 1000);

        return () => clearInterval(interval);
    }, [participant.id, isLocal, participant.isCameraOn]);

    // Effect to play track
    useEffect(() => {
        if (!containerRef.current || !videoTrack || !participant.isCameraOn) {
            if (containerRef.current) containerRef.current.innerHTML = '';
            return;
        }

        videoTrack.play(containerRef.current);

        return () => {
            // Cleanup handled by Agora
        };
    }, [videoTrack, participant.isCameraOn]);

    return (
        <div
            className={`participant-video-container ${!participant.isCameraOn ? 'hidden' : ''}`}
            ref={containerRef}
        />
    );
};

interface SpeakingRoomPageProps {
    roomName: string;
    onLeave: () => void;
    onSpeakingTimeUpdate?: (seconds: number) => void;
}

const SpeakingRoomPage = ({ roomName, onLeave, onSpeakingTimeUpdate }: SpeakingRoomPageProps) => {
    const { user } = useAuth();
    const { currentRoom, updateParticipant } = useRoomStore();

    // Use room from store or fallback
    const activeRoomId = currentRoom?.id || 'default-room';

    const {
        join,
        leave,
        toggleMute,
        toggleVideo,
        isMuted,
        isCameraOn,
        speakingSeconds
    } = useVoiceRoom(activeRoomId);

    // Silero VAD for accurate speech detection
    const { isSpeaking: vadIsSpeaking, start: startVAD, stop: stopVAD } = useSileroVAD({
        positiveSpeechThreshold: 0.5,
        negativeSpeechThreshold: 0.35,
        onSpeechStart: () => {
            console.log('🎤 Silero VAD: Speech started');
            if (user) {
                updateParticipant(user.id, { isSpeaking: true });
            }
        },
        onSpeechEnd: () => {
            console.log('🔇 Silero VAD: Speech ended');
            if (user) {
                updateParticipant(user.id, { isSpeaking: false });
            }
        }
    });

    const { participants } = useRoomStore();
    const [hasJoined, setHasJoined] = useState(false);

    // Start/stop VAD when mute state changes
    useEffect(() => {
        if (!isMuted && hasJoined) {
            startVAD().catch(err => console.warn('VAD start failed:', err));
        } else {
            stopVAD();
        }
    }, [isMuted, hasJoined, startVAD, stopVAD]);

    // Join room on mount
    useEffect(() => {
        if (user && !hasJoined && activeRoomId) {
            setHasJoined(true);
            // Default topic 'Free Conversation'
            join(roomName, 'Free Conversation', false).catch(console.error);
        }
    }, [user, activeRoomId, hasJoined, join, roomName]);

    // Update parent with speaking time
    useEffect(() => {
        if (onSpeakingTimeUpdate && speakingSeconds > 0 && speakingSeconds % 30 === 0) {
            onSpeakingTimeUpdate(30);
        }
    }, [speakingSeconds, onSpeakingTimeUpdate]);

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleLeave = async () => {
        await leave();
        onLeave();
    };

    return (
        <div className="speaking-room-page">
            {/* Room Header */}
            <div className="room-header">
                <div className="room-header-left">
                    <button className="btn btn-ghost btn-sm" onClick={handleLeave}>
                        ← Back
                    </button>
                    <div className="room-info-header">
                        <h1>{roomName}</h1>
                        <div className="room-status">
                            <span className="online-dot"></span>
                            <span>Live • {participants.length} participants</span>
                        </div>
                    </div>
                </div>
                <div className="room-header-right">
                    <div className="speaking-timer">
                        <span className="timer-icon">🎤</span>
                        <span className="timer-value">{formatTime(speakingSeconds)}</span>
                        <span className="timer-label">Speaking Time</span>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="room-content">
                {/* Participants Grid */}
                <div className="participants-section">
                    <div className="section-header">
                        <h3>Participants</h3>
                        <span className="badge badge-green">{participants.length} Active</span>
                    </div>
                    <div className="participant-grid-web">
                        {participants.map((participant) => {
                            const isLocal = participant.id === user?.id;
                            return (
                                <div
                                    key={participant.id}
                                    className={`participant-card-web ${participant.isSpeaking ? 'speaking' : ''}`}
                                >
                                    {/* Video Layer */}
                                    <VideoPlayer participant={participant} isLocal={isLocal} />

                                    {/* Avatar Layer (shown when video is off) */}
                                    {!participant.isCameraOn && (
                                        <div className="participant-avatar-web">
                                            {participant.avatar || '👤'}
                                        </div>
                                    )}

                                    <div className="participant-info-overlay">
                                        <div className="participant-name-web">
                                            {isLocal ? 'You' : participant.name}
                                        </div>
                                        <div className="participant-level-web">Level {participant.level}</div>
                                    </div>

                                    <div className="participant-status">
                                        {participant.isMuted ? (
                                            <span className="status-muted">🔇</span>
                                        ) : participant.isSpeaking ? (
                                            <span className="status-speaking">🎤</span>
                                        ) : (
                                            <span className="status-listening">🟢</span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Voice Controls - Fixed at Bottom */}
            <div className="room-controls-bar">
                <div className="voice-controls">
                    <button
                        className={`control-button ${isCameraOn ? 'active' : 'muted'}`}
                        onClick={toggleVideo}
                        title={isCameraOn ? "Turn Camera Off" : "Turn Camera On"}
                    >
                        {isCameraOn ? '📹' : '📷'}
                    </button>

                    <button className="control-button" title="Raise Hand">
                        ✋
                    </button>

                    <button
                        className={`mic-button ${isMuted ? 'muted' : 'active'}`}
                        onClick={toggleMute}
                    >
                        {isMuted ? '🔇' : '🎤'}
                    </button>

                    <button className="control-button" title="Chat">
                        💬
                    </button>
                    <button className="control-button danger" onClick={handleLeave} title="Leave Room">
                        🚪
                    </button>
                </div>

                <div className="controls-hint">
                    {isMuted ? (
                        <span>Click microphone to speak</span>
                    ) : (
                        <span className="hint-speaking">Microphone is active</span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SpeakingRoomPage;
