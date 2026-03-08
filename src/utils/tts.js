// Text-to-Speech utility — French (Swiss)

class TTSEngine {
    constructor() {
        this.synth = window.speechSynthesis;
        this.utterance = null;
        this.speaking = false;
        this.paused = false;
        this.onStateChange = null;
    }

    getVoice() {
        const voices = this.synth.getVoices();
        return voices.find(v => v.lang === 'fr-CH') ||
            voices.find(v => v.lang.startsWith('fr')) ||
            voices[0];
    }

    speak(text) {
        this.stop();
        this.utterance = new SpeechSynthesisUtterance(text);
        this.utterance.voice = this.getVoice();
        this.utterance.lang = 'fr-CH';
        this.utterance.rate = 0.95;
        this.utterance.pitch = 1;

        this.utterance.onstart = () => {
            this.speaking = true;
            this.paused = false;
            this.onStateChange?.('playing');
        };
        this.utterance.onend = () => {
            this.speaking = false;
            this.paused = false;
            this.onStateChange?.('stopped');
        };
        this.utterance.onerror = () => {
            this.speaking = false;
            this.onStateChange?.('error');
        };

        this.synth.speak(this.utterance);
    }

    pause() {
        if (this.speaking && !this.paused) {
            this.synth.pause();
            this.paused = true;
            this.onStateChange?.('paused');
        }
    }

    resume() {
        if (this.paused) {
            this.synth.resume();
            this.paused = false;
            this.onStateChange?.('playing');
        }
    }

    stop() {
        this.synth.cancel();
        this.speaking = false;
        this.paused = false;
        this.onStateChange?.('stopped');
    }

    toggle() {
        if (!this.speaking) return;
        if (this.paused) this.resume();
        else this.pause();
    }

    get state() {
        if (!this.speaking) return 'stopped';
        if (this.paused) return 'paused';
        return 'playing';
    }
}

export const tts = new TTSEngine();

// Preload voices
if (typeof window !== 'undefined') {
    window.speechSynthesis?.getVoices();
    window.speechSynthesis?.addEventListener?.('voiceschanged', () => { });
}
