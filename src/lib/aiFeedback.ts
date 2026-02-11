/**
 * AI Feedback Service
 * Analyzes transcripts for topic relevance
 */

export interface AIFeedbackResult {
    isOnTopic: boolean;
    confidence: number;
    suggestion?: string;
    keywords: string[];
}

// Simple keyword-based topic analysis (mock implementation)
// In production, this would call OpenAI, Gemini, or a custom ML model
export async function analyzeTranscript(
    transcript: string,
    topic: string
): Promise<AIFeedbackResult> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));

    // Extract keywords from topic
    const topicKeywords = extractKeywords(topic.toLowerCase());
    const transcriptWords = transcript.toLowerCase().split(/\s+/);

    // Find matching keywords
    const matchedKeywords = topicKeywords.filter(keyword =>
        transcriptWords.some(word =>
            word.includes(keyword) || keyword.includes(word)
        )
    );

    const confidence = topicKeywords.length > 0
        ? matchedKeywords.length / topicKeywords.length
        : 0.5;

    const isOnTopic = confidence >= 0.3;

    let suggestion: string | undefined;
    if (!isOnTopic && topicKeywords.length > 0) {
        suggestion = `Try discussing: ${topicKeywords.slice(0, 3).join(', ')}`;
    }

    return {
        isOnTopic,
        confidence,
        suggestion,
        keywords: matchedKeywords
    };
}

// Extract meaningful keywords from text
function extractKeywords(text: string): string[] {
    // Remove common stop words
    const stopWords = new Set([
        'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been',
        'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
        'would', 'could', 'should', 'may', 'might', 'must', 'shall',
        'can', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by',
        'from', 'as', 'into', 'through', 'during', 'before', 'after',
        'above', 'below', 'between', 'under', 'again', 'further',
        'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how',
        'all', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
        'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too',
        'very', 'just', 'and', 'but', 'or', 'if', 'because', 'until',
        'while', 'about', 'against', 'down', 'off', 'over', 'up',
        'your', 'you', 'i', 'me', 'my', 'we', 'our', 'they', 'their',
        'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those',
        'am', 'it', 'its', 'itself', 'describe', 'ideal', 'discuss'
    ]);

    const words = text
        .replace(/[^\w\s]/g, '') // Remove punctuation
        .split(/\s+/)
        .filter(word => word.length > 2 && !stopWords.has(word));

    return [...new Set(words)]; // Remove duplicates
}

// Analyze with debounce for real-time feedback
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

export function analyzeWithDebounce(
    transcript: string,
    topic: string,
    onResult: (result: AIFeedbackResult) => void,
    delayMs: number = 1000
): void {
    if (debounceTimer) {
        clearTimeout(debounceTimer);
    }

    debounceTimer = setTimeout(async () => {
        if (transcript.trim().length < 10) {
            return; // Skip short transcripts
        }

        const result = await analyzeTranscript(transcript, topic);
        onResult(result);
    }, delayMs);
}

// Cancel pending analysis
export function cancelAnalysis(): void {
    if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
    }
}
