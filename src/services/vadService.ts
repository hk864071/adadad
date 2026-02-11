/**
 * Voice Activity Detection (VAD) Service
 * Phát hiện user đang nói hay không, chống gian lận
 */

interface VADConfig {
    sampleRate: number;
    silenceThreshold: number;      // dB threshold for silence
    minSpeechDuration: number;     // ms - minimum duration to count as speech
    maxSilenceGap: number;         // ms - max gap before resetting
}

interface VADResult {
    isSpeaking: boolean;
    decibels: number;
    speechDuration: number;        // Current speech segment duration in ms
    totalSpeechTime: number;       // Total speech time in seconds
}

interface SpeakingSession {
    startTime: number;
    lastSpeechTime: number;
    totalSeconds: number;
    audioHashes: string[];
    isActive: boolean;
}

const DEFAULT_CONFIG: VADConfig = {
    sampleRate: 44100,
    silenceThreshold: -35,         // dB
    minSpeechDuration: 300,        // 300ms
    maxSilenceGap: 2000,           // 2 seconds
};

class VADService {
    private audioContext: AudioContext | null = null;
    private analyser: AnalyserNode | null = null;
    private mediaStream: MediaStream | null = null;
    private config: VADConfig;

    // State tracking
    private isSpeaking = false;
    private speechStartTime = 0;
    private lastSpeechTime = 0;
    private totalSpeechMs = 0;
    private currentSegmentMs = 0;

    // Anti-cheat
    private session: SpeakingSession | null = null;
    private consecutiveSpeechMs = 0;
    private readonly MAX_CONSECUTIVE_SPEECH_MS = 600000; // 10 minutes max continuous

    // Callbacks
    private onSpeakingChange?: (isSpeaking: boolean) => void;

    constructor(config: Partial<VADConfig> = {}) {
        this.config = { ...DEFAULT_CONFIG, ...config };
    }

    /**
     * Bắt đầu phát hiện giọng nói
     */
    async start(): Promise<void> {
        try {
            // Request microphone permission
            this.mediaStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                }
            });

            // Setup audio processing
            this.audioContext = new AudioContext({ sampleRate: this.config.sampleRate });
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 2048;
            this.analyser.smoothingTimeConstant = 0.8;

            const source = this.audioContext.createMediaStreamSource(this.mediaStream);
            source.connect(this.analyser);

            // Start session
            this.session = {
                startTime: Date.now(),
                lastSpeechTime: 0,
                totalSeconds: 0,
                audioHashes: [],
                isActive: true,
            };

            // Start detection loop
            this.detectLoop();

            console.log('VAD started successfully');
        } catch (error) {
            console.error('Failed to start VAD:', error);
            throw error;
        }
    }

    /**
     * Dừng VAD và cleanup
     */
    stop(): void {
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
        }
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        if (this.session) {
            this.session.isActive = false;
        }
        this.analyser = null;
        console.log('VAD stopped');
    }

    /**
     * Loop phát hiện giọng nói
     */
    private detectLoop(): void {
        if (!this.analyser || !this.session?.isActive) return;

        const bufferLength = this.analyser.fftSize;
        const dataArray = new Float32Array(bufferLength);
        this.analyser.getFloatTimeDomainData(dataArray);

        // Calculate RMS (Root Mean Square) for decibel level
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i] * dataArray[i];
        }
        const rms = Math.sqrt(sum / bufferLength);
        const decibels = 20 * Math.log10(rms);

        const now = Date.now();
        const wasSpaking = this.isSpeaking;

        // Detect speech based on decibel threshold
        if (decibels > this.config.silenceThreshold) {
            if (!this.isSpeaking) {
                // Speech started
                this.isSpeaking = true;
                this.speechStartTime = now;
                this.currentSegmentMs = 0;
            } else {
                // Continuing speech
                this.currentSegmentMs = now - this.speechStartTime;
                this.consecutiveSpeechMs += 16; // ~60fps

                // Anti-cheat: Check for unrealistic continuous speech
                if (this.consecutiveSpeechMs > this.MAX_CONSECUTIVE_SPEECH_MS) {
                    console.warn('Suspicious: Continuous speech exceeds 10 minutes');
                    // Could trigger a verification here
                }
            }
            this.lastSpeechTime = now;
        } else {
            // Check if silence gap is too long
            if (this.isSpeaking && (now - this.lastSpeechTime) > this.config.maxSilenceGap) {
                // Speech ended
                this.isSpeaking = false;

                // Only count if speech was long enough
                if (this.currentSegmentMs >= this.config.minSpeechDuration) {
                    this.totalSpeechMs += this.currentSegmentMs;
                }

                this.currentSegmentMs = 0;
                this.consecutiveSpeechMs = 0;
            }
        }

        // Trigger callback on state change
        if (wasSpaking !== this.isSpeaking && this.onSpeakingChange) {
            this.onSpeakingChange(this.isSpeaking);
        }

        // Continue loop
        requestAnimationFrame(() => this.detectLoop());
    }

    /**
     * Lấy tổng thời gian nói (seconds)
     */
    getTotalSpeechSeconds(): number {
        let total = this.totalSpeechMs;

        // Add current segment if speaking
        if (this.isSpeaking && this.currentSegmentMs >= this.config.minSpeechDuration) {
            total += this.currentSegmentMs;
        }

        return Math.floor(total / 1000);
    }

    /**
     * Lấy kết quả VAD hiện tại
     */
    getResult(): VADResult {
        if (!this.analyser) {
            return {
                isSpeaking: false,
                decibels: -100,
                speechDuration: 0,
                totalSpeechTime: 0,
            };
        }

        const bufferLength = this.analyser.fftSize;
        const dataArray = new Float32Array(bufferLength);
        this.analyser.getFloatTimeDomainData(dataArray);

        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i] * dataArray[i];
        }
        const rms = Math.sqrt(sum / bufferLength);
        const decibels = 20 * Math.log10(rms);

        return {
            isSpeaking: this.isSpeaking,
            decibels: Math.round(decibels * 10) / 10,
            speechDuration: this.currentSegmentMs,
            totalSpeechTime: this.getTotalSpeechSeconds(),
        };
    }

    /**
     * Reset thời gian đã nói (sau khi gửi lên server)
     */
    resetSpeechTime(): void {
        this.totalSpeechMs = 0;
    }

    /**
     * Đăng ký callback khi trạng thái nói thay đổi
     */
    onSpeakingStateChange(callback: (isSpeaking: boolean) => void): void {
        this.onSpeakingChange = callback;
    }


    /**
     * Generate audio fingerprint for anti-cheat
     * (Simplified version - production should use proper audio fingerprinting)
     */
    generateAudioHash(): string {
        if (!this.analyser) return '';

        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        this.analyser.getByteFrequencyData(dataArray);

        // Simple hash from frequency data
        let hash = 0;
        for (let i = 0; i < bufferLength; i += 10) {
            hash = ((hash << 5) - hash) + dataArray[i];
            hash = hash & hash;
        }

        return Math.abs(hash).toString(36);
    }
}

// Singleton instance
let vadInstance: VADService | null = null;

export function getVADService(config?: Partial<VADConfig>): VADService {
    if (!vadInstance) {
        vadInstance = new VADService(config);
    }
    return vadInstance;
}

export function destroyVADService(): void {
    if (vadInstance) {
        vadInstance.stop();
        vadInstance = null;
    }
}

export type { VADConfig, VADResult, SpeakingSession };
export default VADService;
