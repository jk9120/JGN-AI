import React from 'react';
import { Bot, Sparkles, Volume2, Settings, HelpCircle, RefreshCw } from 'lucide-react';
import { speechService } from '../utils/speechEngine';

export default function Header({ isSpeaking, onOpenSettings, onReplayIntro }) {
  const handleVoicePillClick = () => {
    if (isSpeaking) {
      speechService.stop();
    } else {
      speechService.speakGreeting();
    }
  };

  return (
    <header className="header-container">
      <div className="header-content">
        {/* Brand Group */}
        <div className="brand-section">
          <div className="brand-logo-glow">
            <Bot size={26} color="#040814" />
          </div>
          <div className="brand-title-group">
            <h1>
              JGN AI
              <span className="sahil-badge">
                <Sparkles size={11} /> Sahil Bhai's Assistant
              </span>
            </h1>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>Created with ❤️ by <strong>JGN Bhai</strong></span>
            </p>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="header-actions">
          <button 
            id="btn-voice-status"
            className={`voice-status-pill ${isSpeaking ? 'speaking' : ''}`}
            onClick={handleVoicePillClick}
            title={isSpeaking ? 'Audio Band Karein' : 'Voice Intro Suno'}
          >
            <Volume2 size={15} />
            <span style={{ display: 'none', sm: 'inline' }}>
              {isSpeaking ? 'Bol Raha Hai...' : 'Intro Suno'}
            </span>
          </button>

          <button 
            id="btn-open-settings"
            className="icon-btn" 
            onClick={onOpenSettings}
            title="Settings & Voice Preferences"
            aria-label="Settings"
          >
            <Settings size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
