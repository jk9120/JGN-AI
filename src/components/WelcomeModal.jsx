import React, { useState } from 'react';
import { Bot, Sparkles, Volume2, BookOpen, Globe, CheckCircle2, ArrowRight } from 'lucide-react';
import { speechService } from '../utils/speechEngine';

export default function WelcomeModal({ isOpen, onClose }) {
  const [isSpeakingWelcome, setIsSpeakingWelcome] = useState(false);

  if (!isOpen) return null;

  const handleActivate = () => {
    setIsSpeakingWelcome(true);

    if (window.confetti) {
      window.confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }

    speechService.speakGreeting(() => {
      setIsSpeakingWelcome(false);
    });

    onClose();
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="welcome-modal-card">
        {/* Holographic AI Avatar Orb */}
        <div className="hologram-avatar-wrap">
          <div className="hologram-ring-outer"></div>
          <div className="hologram-ring"></div>
          <div className="hologram-core">
            <Bot size={34} color="#040814" />
          </div>
        </div>

        <div>
          <div className="sahil-badge" style={{ marginBottom: '0.35rem' }}>
            <Sparkles size={12} /> For Sahil Bhai • By JGN Bhai
          </div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', fontWeight: 800, lineHeight: 1.3 }}>
            Namaste Sahil Bhai! 🙏
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Aapka Personal AI Book Reader & Translator
          </p>
        </div>

        {/* Introduction Voice Quote */}
        <div className="welcome-quote-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-cyan)', fontWeight: 600, fontSize: '0.78rem', marginBottom: '0.3rem' }}>
            <Volume2 size={14} /> JGN AI Persona Speech
          </div>
          "Hello! Mujhe JGN Bhai Ne Sahil Bhai ki madad krne ke liye banaya hai. Mai JGN AI hu! Aap kisi bhi kitaab ya photo ko upload karein, mai use padh kar sunaunga aur uska Hindi meaning bhi samjhaunga."
        </div>

        {/* Feature Highlights */}
        <div className="welcome-features-list">
          <div className="welcome-feat-item">
            <CheckCircle2 size={15} />
            <span><strong>Book Scanner:</strong> English & Hindi OCR scan</span>
          </div>
          <div className="welcome-feat-item">
            <CheckCircle2 size={15} />
            <span><strong>Bol kar Padhna:</strong> Line-by-line real-time audio voice</span>
          </div>
          <div className="welcome-feat-item">
            <CheckCircle2 size={15} />
            <span><strong>Hindi Meaning:</strong> English ka saral Hindi anuvad</span>
          </div>
        </div>

        <button 
          id="btn-activate-jgn-ai"
          className="btn btn-primary" 
          style={{ width: '100%', padding: '0.85rem 1.25rem', fontSize: '1rem', marginTop: '0.35rem' }}
          onClick={handleActivate}
        >
          <Volume2 size={18} />
          {isSpeakingWelcome ? 'Voice Shuru Ho Rahi Hai...' : 'Shuru Karein (Activate JGN AI)'}
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
