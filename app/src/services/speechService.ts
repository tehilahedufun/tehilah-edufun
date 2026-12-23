export interface SpeechOptions {
  rate?: number;
  pitch?: number;
  voiceURI?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

class SpeechService {
  private supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  private activeSequenceCancelled = false;

  isSupported(): boolean {
    return this.supported;
  }

  getVoices(): SpeechSynthesisVoice[] {
    if (!this.supported) return [];
    try {
      return window.speechSynthesis.getVoices();
    } catch {
      return [];
    }
  }

  stop(): void {
    this.activeSequenceCancelled = true;
    if (!this.supported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Gracefully ignore browser speech errors
    }
  }

  pause(): void {
    if (!this.supported) return;
    try {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
      }
    } catch {
      // Ignore unsupported pause implementations
    }
  }

  resume(): void {
    if (!this.supported) return;
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {
      // Ignore
    }
  }

  speak(text: string, options: SpeechOptions = {}): void {
    if (!this.supported || !text.trim()) {
      options.onEnd?.();
      return;
    }

    this.stop();
    this.activeSequenceCancelled = false;

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = options.rate ?? 0.94;
      utterance.pitch = options.pitch ?? 1.05;

      if (options.voiceURI) {
        const match = this.getVoices().find((v) => v.voiceURI === options.voiceURI);
        if (match) utterance.voice = match;
      }

      utterance.onstart = () => options.onStart?.();
      utterance.onend = () => options.onEnd?.();
      utterance.onerror = () => options.onError?.();

      window.speechSynthesis.speak(utterance);
    } catch {
      options.onError?.();
    }
  }

  /**
   * Narrates an array of paragraphs sequentially, invoking onSegmentChange
   * so Story Corner can highlight the currently read paragraph.
   */
  speakParagraphs(
    paragraphs: string[],
    startIndex: number,
    options: SpeechOptions & {
      onSegmentChange?: (index: number) => void;
      onSequenceComplete?: () => void;
    }
  ): void {
    if (!this.supported || paragraphs.length === 0) {
      options.onSequenceComplete?.();
      return;
    }

    this.stop();
    this.activeSequenceCancelled = false;

    const speakAt = (idx: number) => {
      if (this.activeSequenceCancelled || idx >= paragraphs.length) {
        if (!this.activeSequenceCancelled) {
          options.onSequenceComplete?.();
        }
        return;
      }

      options.onSegmentChange?.(idx);
      try {
        const utterance = new SpeechSynthesisUtterance(paragraphs[idx]);
        utterance.rate = options.rate ?? 0.9;
        utterance.pitch = options.pitch ?? 1.04;

        if (options.voiceURI) {
          const match = this.getVoices().find((v) => v.voiceURI === options.voiceURI);
          if (match) utterance.voice = match;
        }

        utterance.onend = () => {
          if (!this.activeSequenceCancelled) {
            speakAt(idx + 1);
          }
        };
        utterance.onerror = () => {
          options.onError?.();
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        options.onError?.();
      }
    };

    speakAt(Math.max(0, startIndex));
  }
}

export const speechService = new SpeechService();
