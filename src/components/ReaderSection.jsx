import React, { useState, useEffect } from 'react';
import { 
  Volume2, 
  VolumeX, 
  Pause, 
  Play, 
  Square, 
  Languages, 
  BookOpen, 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  FileText,
  Sliders,
  Type,
  ArrowRightLeft
} from 'lucide-react';
import { speechService } from '../utils/speechEngine';

export default function ReaderSection({ 
  extractedText, 
  hindiTranslation, 
  vocabList = [],
  isSpeaking, 
  setIsSpeaking,
  speechRate,
  setSpeechRate,
  selectedVoice,
  voices = []
}) {
  const [activeTab, setActiveTab] = useState('hindi'); // Default to Hindi meaning on mobile!
  const [isPaused, setIsPaused] = useState(false);
  const [copied, setCopied] = useState(false);
  const [highlightWordIndex, setHighlightWordIndex] = useState(-1);
  const [fontSizeLevel, setFontSizeLevel] = useState('medium'); // 'small' | 'medium' | 'large' | 'xlarge'

  // Sync speech engine boundary callbacks for real-time word highlighting
  useEffect(() => {
    speechService.onStateChange = (state) => {
      setIsSpeaking(state.isSpeaking);
      setIsPaused(state.isPaused);
      if (!state.isSpeaking) {
        setHighlightWordIndex(-1);
      }
    };

    speechService.onBoundary = (e) => {
      if (e.name === 'word') {
        const charIdx = e.charIndex;
        const currentText = activeTab === 'original' ? extractedText : hindiTranslation;
        const sub = currentText.substring(0, charIdx);
        const wIdx = (sub.match(/\s+/g) || []).length;
        setHighlightWordIndex(wIdx);
      }
    };

    return () => {
      speechService.stop();
    };
  }, [activeTab, extractedText, hindiTranslation]);

  // Handle Play audio
  const handlePlay = (textToPlay, lang) => {
    if (!textToPlay || !textToPlay.trim()) return;

    if (isSpeaking && isPaused) {
      speechService.resume();
      return;
    }

    const currentLang = lang || (activeTab === 'hindi' ? 'hi' : 'en');
    speechService.speak(textToPlay, {
      lang: currentLang,
      rate: speechRate,
      voice: selectedVoice,
      onEnd: () => {
        setIsSpeaking(false);
        setIsPaused(false);
        setHighlightWordIndex(-1);
      }
    });
  };

  const handlePause = () => {
    speechService.pause();
  };

  const handleStop = () => {
    speechService.stop();
    setIsSpeaking(false);
    setIsPaused(false);
    setHighlightWordIndex(-1);
  };

  const handleCopy = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (text, filename) => {
    const element = document.createElement("a");
    const file = new Blob([text], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const toggleFontSize = () => {
    if (fontSizeLevel === 'small') setFontSizeLevel('medium');
    else if (fontSizeLevel === 'medium') setFontSizeLevel('large');
    else if (fontSizeLevel === 'large') setFontSizeLevel('xlarge');
    else setFontSizeLevel('small');
  };

  // Render text with word highlighting if audio is playing
  const renderHighlightedText = (text) => {
    if (!text || !text.trim()) {
      return (
        <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <BookOpen size={36} color="var(--accent-cyan)" style={{ margin: '0 auto 0.75rem auto', opacity: 0.8 }} />
          <p style={{ fontWeight: 600, fontSize: '1rem', color: '#fff' }}>Abhi koi text scan nahi hua hai</p>
          <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Upar "1. Scan Photo" tab se photo chunein ya Demo Book select karein.</p>
        </div>
      );
    }
    
    if (!isSpeaking || highlightWordIndex < 0) return text;

    const words = text.split(/(\s+)/);
    let currentWordCounter = 0;

    return words.map((chunk, idx) => {
      if (/\s+/.test(chunk)) return chunk;
      const isHighlighted = currentWordCounter === highlightWordIndex;
      currentWordCounter++;
      return isHighlighted ? (
        <mark key={idx} className="highlight-word">{chunk}</mark>
      ) : (
        <span key={idx}>{chunk}</span>
      );
    });
  };

  const activeText = activeTab === 'original' ? extractedText : hindiTranslation;
  const currentLang = activeTab === 'hindi' ? 'hi' : 'en';

  const fontClass = `font-size-${fontSizeLevel}`;

  return (
    <div className="glass-panel">
      {/* Panel Header */}
      <div className="panel-header">
        <div className="panel-title">
          <Languages size={20} />
          <span>Smart Reader & Hindi Meaning</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          {/* Font Size Toggle Button */}
          <button 
            className="icon-btn" 
            style={{ width: '36px', height: '36px', fontSize: '0.75rem', fontWeight: 700 }}
            onClick={toggleFontSize}
            title="Font Bada/Chhota Karein"
          >
            A{fontSizeLevel === 'small' ? '⁻' : fontSizeLevel === 'large' ? '⁺' : fontSizeLevel === 'xlarge' ? '⁺⁺' : ''}
          </button>

          {/* Copy Button */}
          <button 
            className="icon-btn" 
            style={{ width: '36px', height: '36px' }}
            onClick={() => handleCopy(activeText)}
            title="Text Copy Karein"
          >
            {copied ? <Check size={16} color="var(--accent-emerald)" /> : <Copy size={16} />}
          </button>

          {/* Download Button */}
          <button 
            className="icon-btn" 
            style={{ width: '36px', height: '36px' }}
            onClick={() => handleDownload(activeText, `${activeTab}_jgn_ai.txt`)}
            title="Text File Download Karein"
          >
            <Download size={16} />
          </button>
        </div>
      </div>

      {/* Mode Tabs (Original vs Hindi Meaning) */}
      <div className="tabs-container">
        <button 
          id="tab-hindi-meaning"
          className={`tab-btn ${activeTab === 'hindi' ? 'active' : ''}`}
          onClick={() => {
            if (isSpeaking) handleStop();
            setActiveTab('hindi');
          }}
        >
          <Sparkles size={16} />
          <span>✨ Hindi Meaning (हिंदी अर्थ)</span>
        </button>
        <button 
          id="tab-original-text"
          className={`tab-btn ${activeTab === 'original' ? 'active' : ''}`}
          onClick={() => {
            if (isSpeaking) handleStop();
            setActiveTab('original');
          }}
        >
          <FileText size={16} />
          <span>📄 Original Text</span>
        </button>
      </div>

      {/* Big Quick Narration Bar on Mobile */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.45rem 0.75rem', background: 'rgba(0, 242, 254, 0.08)', border: '1px solid rgba(0, 242, 254, 0.25)', borderRadius: 'var(--radius-sm)', marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>
          {activeTab === 'hindi' ? '🗣️ Hindi Aawaz Me Suno:' : '🗣️ Original Text Padh Kar Suno:'}
        </span>
        <button 
          className="btn btn-primary" 
          style={{ padding: '0.4rem 0.85rem', fontSize: '0.82rem', minHeight: '34px', borderRadius: 'var(--radius-full)' }}
          onClick={() => handlePlay(activeText, currentLang)}
        >
          <Play size={14} /> {isSpeaking ? 'Dubara Suno' : 'Aawaz Me Suno'}
        </button>
      </div>

      {/* Main Text Viewer Box with clear contrast & high readability */}
      <div className={`text-viewer-box ${activeTab === 'hindi' ? 'hindi-mode' : ''} ${fontClass}`}>
        {renderHighlightedText(activeText)}
      </div>

      {/* Vocabulary Breakdown Section (for Sahil Bhai's learning) */}
      {vocabList && vocabList.length > 0 && (
        <div className="vocab-section">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>
            <Sparkles size={15} />
            <span>Important Words & Hindi Meaning:</span>
          </div>
          <div className="vocab-grid">
            {vocabList.map((item, idx) => (
              <div key={idx} className="vocab-pill">
                <span className="vocab-eng">{item.word}</span>
                <span className="vocab-hin">{item.meaning}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Audio Controller Bar */}
      <div className="audio-controller-card">
        <div className="audio-controls-top">
          {/* Play / Pause / Stop Buttons */}
          <div className="audio-play-btns">
            {isSpeaking && !isPaused ? (
              <button 
                id="btn-pause-audio"
                className="btn-circle-play" 
                onClick={handlePause}
                title="Pause Karein"
              >
                <Pause size={22} />
              </button>
            ) : (
              <button 
                id="btn-play-audio"
                className="btn-circle-play" 
                onClick={() => handlePlay(activeText, currentLang)}
                title="Bol Kar Suno"
              >
                <Play size={22} style={{ marginLeft: '3px' }} />
              </button>
            )}

            <button 
              id="btn-stop-audio"
              className="btn-circle-stop" 
              onClick={handleStop}
              title="Stop Karein"
            >
              <Square size={16} />
            </button>
          </div>

          {/* Equalizer Sound Wave Animation */}
          <div className={`equalizer-wave ${isSpeaking && !isPaused ? 'active' : ''}`}>
            <div className="eq-bar"></div>
            <div className="eq-bar"></div>
            <div className="eq-bar"></div>
            <div className="eq-bar"></div>
            <div className="eq-bar"></div>
          </div>

          {/* Speed Presets */}
          <div className="speed-controls">
            <span className="speed-badge">Speed:</span>
            {[0.10, 0.15, 0.25, 0.50, 0.75, 1.0].map((rate) => (
              <button
                key={rate}
                className={`speed-btn ${speechRate === rate ? 'active' : ''}`}
                onClick={() => {
                  setSpeechRate(rate);
                  if (isSpeaking) {
                    handlePlay(activeText, currentLang);
                  }
                }}
              >
                {rate === 0.1 ? '0.10' : rate === 0.5 ? '0.50' : rate === 1.0 ? '1.0' : rate}x
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          <span>
            {activeTab === 'hindi' ? '🗣️ Hindi Voice Narration' : '🗣️ Book Reading Mode'}
          </span>
          <span style={{ color: isSpeaking ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>
            {isSpeaking ? (isPaused ? '⏸️ Paused' : '🔊 Padh raha hai...') : '⏹️ Ready to Speak'}
          </span>
        </div>
      </div>
    </div>
  );
}
