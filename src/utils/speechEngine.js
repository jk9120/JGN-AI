// JGN AI Speech Synthesis (TTS) and Voice Recognition (STT) Engine

class SpeechEngine {
  constructor() {
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.currentUtterance = null;
    this.voices = [];
    this.isSpeaking = false;
    this.isPaused = false;
    this.onStateChange = null;
    this.onBoundary = null;
    this.onEnd = null;

    if (this.synth) {
      this.loadVoices();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  loadVoices() {
    if (!this.synth) return [];
    this.voices = this.synth.getVoices();
    return this.voices;
  }

  getVoices() {
    if (!this.voices.length && this.synth) {
      this.voices = this.synth.getVoices();
    }
    return this.voices;
  }

  getBestVoice(lang = 'hi') {
    const voices = this.getVoices();
    if (!voices.length) return null;

    if (lang === 'hi' || lang === 'hin') {
      // Look for Hindi voice
      const hindiVoice = voices.find(v => 
        v.lang.toLowerCase().includes('hi-in') || 
        v.lang.toLowerCase().includes('hi') ||
        v.name.toLowerCase().includes('hindi') ||
        v.name.toLowerCase().includes('kalpana') ||
        v.name.toLowerCase().includes('hemant')
      );
      if (hindiVoice) return hindiVoice;
      
      // Fallback to Indian English
      const inEnglish = voices.find(v => v.lang.toLowerCase().includes('en-in') || v.name.toLowerCase().includes('india'));
      if (inEnglish) return inEnglish;
    }

    if (lang === 'en' || lang === 'eng') {
      const inEnglish = voices.find(v => v.lang.toLowerCase().includes('en-in') || v.name.toLowerCase().includes('india'));
      if (inEnglish) return inEnglish;
      const anyEnglish = voices.find(v => v.lang.toLowerCase().startsWith('en'));
      if (anyEnglish) return anyEnglish;
    }

    return voices[0] || null;
  }

  // Play startup welcome introduction for Sahil Bhai from JGN Bhai
  speakGreeting(onDone = () => {}) {
    const greetingText = "Hello! Mujhe JGN Bhai Ne Sahil Bhai ki madad krne ke liye banaya hai. Mai JGN AI hu! Aap kisi bhi kitaab ya document ka photo upload karein, mai use padh kar sunaunga aur uska Hindi meaning bhi samjhaunga.";
    return this.speak(greetingText, {
      lang: 'hi',
      rate: 0.95,
      pitch: 1.05,
      onEnd: onDone
    });
  }

  speak(text, options = {}) {
    if (!this.synth) {
      console.warn("Speech Synthesis is not supported in this browser.");
      if (options.onEnd) options.onEnd();
      return;
    }

    this.stop();

    if (!text || !text.trim()) {
      if (options.onEnd) options.onEnd();
      return;
    }

    // Clean text for speech
    const cleanText = text.replace(/[*#_`]/g, '').trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const lang = options.lang || (this.isHindiText(cleanText) ? 'hi' : 'en');
    
    // Choose voice
    if (options.voice) {
      utterance.voice = options.voice;
    } else {
      const bestVoice = this.getBestVoice(lang);
      if (bestVoice) {
        utterance.voice = bestVoice;
        utterance.lang = bestVoice.lang;
      } else {
        utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
      }
    }

    utterance.rate = options.rate || 1.0;
    utterance.pitch = options.pitch || 1.0;
    utterance.volume = options.volume !== undefined ? options.volume : 1.0;

    utterance.onstart = () => {
      this.isSpeaking = true;
      this.isPaused = false;
      if (this.onStateChange) this.onStateChange({ isSpeaking: true, isPaused: false });
      if (options.onStart) options.onStart();
    };

    utterance.onpause = () => {
      this.isPaused = true;
      if (this.onStateChange) this.onStateChange({ isSpeaking: true, isPaused: true });
      if (options.onPause) options.onPause();
    };

    utterance.onresume = () => {
      this.isPaused = false;
      if (this.onStateChange) this.onStateChange({ isSpeaking: true, isPaused: false });
      if (options.onResume) options.onResume();
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this.isPaused = false;
      this.currentUtterance = null;
      if (this.onStateChange) this.onStateChange({ isSpeaking: false, isPaused: false });
      if (options.onEnd) options.onEnd();
      if (this.onEnd) this.onEnd();
    };

    utterance.onerror = (e) => {
      console.error("TTS error:", e);
      this.isSpeaking = false;
      this.isPaused = false;
      this.currentUtterance = null;
      if (this.onStateChange) this.onStateChange({ isSpeaking: false, isPaused: false });
      if (options.onError) options.onError(e);
      if (options.onEnd) options.onEnd();
    };

    utterance.onboundary = (event) => {
      if (this.onBoundary) this.onBoundary(event);
      if (options.onBoundary) options.onBoundary(event);
    };

    this.currentUtterance = utterance;
    this.synth.speak(utterance);
    return utterance;
  }

  pause() {
    if (this.synth && this.synth.speaking && !this.synth.paused) {
      this.synth.pause();
      this.isPaused = true;
      if (this.onStateChange) this.onStateChange({ isSpeaking: true, isPaused: true });
    }
  }

  resume() {
    if (this.synth && this.synth.paused) {
      this.synth.resume();
      this.isPaused = false;
      if (this.onStateChange) this.onStateChange({ isSpeaking: true, isPaused: false });
    }
  }

  stop() {
    if (this.synth) {
      this.synth.cancel();
      this.isSpeaking = false;
      this.isPaused = false;
      this.currentUtterance = null;
      if (this.onStateChange) this.onStateChange({ isSpeaking: false, isPaused: false });
    }
  }

  isHindiText(text) {
    // Check if text contains Devanagari Unicode range \u0900-\u097F
    return /[\u0900-\u097F]/.test(text);
  }
}

// Voice Recognition (Speech to Text)
export class VoiceRecognizer {
  constructor(onResult, onError, onEnd) {
    this.recognition = null;
    this.isListening = false;
    this.onResult = onResult;
    this.onError = onError;
    this.onEnd = onEnd;

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      this.recognition = new SpeechRec();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = 'hi-IN'; // Default to Hindi/Hinglish

      this.recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (this.onResult) this.onResult(transcript, event.results[0].isFinal);
      };

      this.recognition.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        this.isListening = false;
        if (this.onError) this.onError(event.error);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        if (this.onEnd) this.onEnd();
      };
    }
  }

  start(lang = 'hi-IN') {
    if (!this.recognition) return false;
    try {
      this.recognition.lang = lang;
      this.recognition.start();
      this.isListening = true;
      return true;
    } catch (err) {
      console.warn("Recognition already started or failed:", err);
      return false;
    }
  }

  stop() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }
}

export const speechService = new SpeechEngine();
