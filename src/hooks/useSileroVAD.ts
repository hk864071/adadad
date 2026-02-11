/**
 * Silero VAD React Hook
 * Provides real-time voice activity detection using Silero VAD model
 * via @ricky0123/vad-web (ONNX Runtime Web)
 */
import { useState, useEffect, useRef, useCallback } from 'react';

export interface UseSileroVADOptions {
    /** Called when speech starts */
    onSpeechStart?: () => void;
    /** Called when speech ends, with the audio segment */
    onSpeechEnd?: (audio: Float32Array) => void;
    /** Called on VAD misfire (false positive) */
    onVADMisfire?: () => void;
    /** Probability threshold for speech detection (0-1, default 0.5) */
    positiveSpeechThreshold?: number;
    /** Probability threshold for non-speech (0-1, default 0.35) */
    negativeSpeechThreshold?: number;
}

export interface UseSileroVADReturn {
    /** Whether the user is currently speaking */
    isSpeaking: boolean;
    /** Whether the VAD model is still loading */
    isLoading: boolean;
    /** Error message if VAD failed to initialize */
    error: string | null;
    /** Whether VAD is currently active/listening */
    isListening: boolean;
    /** Start VAD listening */
    start: () => Promise<void>;
    /** Stop VAD listening */
    stop: () => void;
    /** Toggle VAD on/off */
    toggle: () => Promise<void>;
}

export function useSileroVAD(options: UseSileroVADOptions = {}): UseSileroVADReturn {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isListening, setIsListening] = useState(false);

    const vadRef = useRef<any>(null);
    const optionsRef = useRef(options);

    // Keep options ref updated
    useEffect(() => {
        optionsRef.current = options;
    }, [options]);

    const start = useCallback(async () => {
        if (vadRef.current) {
            vadRef.current.start();
            setIsListening(true);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            // Dynamically import vad-web to avoid the build-time ESM issues
            const vadWebModule = await import('@ricky0123/vad-web');

            // The API might be different in v0.0.30 - try different approaches
            const MicVAD = vadWebModule.MicVAD || vadWebModule.default?.MicVAD;

            if (!MicVAD) {
                // If MicVAD is not available, the library might need different setup
                console.warn('MicVAD not found in vad-web, VAD will be disabled');
                setError('VAD library API not compatible - VAD disabled');
                setIsLoading(false);
                return;
            }

            const vadOptions = {
                positiveSpeechThreshold: optionsRef.current.positiveSpeechThreshold ?? 0.5,
                negativeSpeechThreshold: optionsRef.current.negativeSpeechThreshold ?? 0.35,
                onSpeechStart: () => {
                    setIsSpeaking(true);
                    optionsRef.current.onSpeechStart?.();
                },
                onSpeechEnd: (audio: Float32Array) => {
                    setIsSpeaking(false);
                    optionsRef.current.onSpeechEnd?.(audio);
                },
                onVADMisfire: () => {
                    setIsSpeaking(false);
                    optionsRef.current.onVADMisfire?.();
                },
            };

            const vad = await MicVAD.new(vadOptions);
            vadRef.current = vad;
            vad.start();
            setIsListening(true);

            console.log('✅ Silero VAD initialized and started');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to initialize VAD';
            console.error('❌ Silero VAD initialization failed:', err);
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const stop = useCallback(() => {
        if (vadRef.current) {
            vadRef.current.pause();
            setIsListening(false);
            setIsSpeaking(false);
        }
    }, []);

    const toggle = useCallback(async () => {
        if (isListening) {
            stop();
        } else {
            await start();
        }
    }, [isListening, start, stop]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (vadRef.current) {
                vadRef.current.pause();
                if (vadRef.current.destroy) {
                    vadRef.current.destroy();
                }
                vadRef.current = null;
            }
        };
    }, []);

    return {
        isSpeaking,
        isLoading,
        error,
        isListening,
        start,
        stop,
        toggle,
    };
}

export default useSileroVAD;
