import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import WelcomeModal from './components/WelcomeModal';
import ScannerSection from './components/ScannerSection';
import ReaderSection from './components/ReaderSection';
import ChatSection from './components/ChatSection';
import SettingsModal from './components/SettingsModal';
import { SAMPLE_PAGES } from './utils/sampleData';
import { speechService } from './utils/speechEngine';
import { Volume2, Play, Pause, Square, Sparkles, BookOpen, Languages, MessageSquare } from 'lucide-react';

export default function App() {
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedSampleId, setSelectedSampleId] = useState(SAMPLE_PAGES[0].id);
  const [mobileTab, setMobileTab] = useState('reader'); // 'scanner' | 'reader' | 'chat'

  // Content state
  const [currentImage, setCurrentImage] = useState(SAMPLE_PAGES[0].imageUrl);
  const [extractedText, setExtractedText] = useState(SAMPLE_PAGES[0].extractedText);
  const [hindiTranslation, setHindiTranslation] = useState(SAMPLE_PAGES[0].hindiTranslation);
  const [vocabList, setVocabList] = useState(SAMPLE_PAGES[0].meaningBreakdown);

  // Audio / Speech State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [apiKey, setApiKey] = useState('');

  // Initialize Voices and persisted settings
  useEffect(() => {
    const savedKey = localStorage.getItem('jgn_ai_gemini_key');
    if (savedKey) setApiKey(savedKey);

    const updateVoices = () => {
      const vList = speechService.getVoices();
      setVoices(vList);
      const defaultHindi = speechService.getBestVoice('hi');
      if (defaultHindi) setSelectedVoice(defaultHindi);
    };

    updateVoices();
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  // Handle Sample selection
  const handleSelectSample = (sample) => {
    speechService.stop();
    setSelectedSampleId(sample.id);
    setCurrentImage(sample.imageUrl);
    setExtractedText(sample.extractedText);
    setHindiTranslation(sample.hindiTranslation);
    setVocabList(sample.meaningBreakdown || []);
    // Auto switch to Reader tab on mobile so user sees text and meaning immediately
    setMobileTab('reader');
  };

  // Handle OCR / User upload scan
  const handleScanComplete = (data) => {
    setSelectedSampleId(null);
    setCurrentImage(data.imageUrl);
    setExtractedText(data.extractedText);
    setHindiTranslation(data.hindiTranslation);
    setVocabList(data.vocabList || []);
    // Auto switch to Reader tab on mobile
    setMobileTab('reader');
  };

  return (
    <div className="app-wrapper">
      {/* Welcome Holographic Persona Modal */}
      <WelcomeModal 
        isOpen={isWelcomeOpen} 
        onClose={() => setIsWelcomeOpen(false)} 
      />

      {/* Header */}
      <Header 
        isSpeaking={isSpeaking}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onReplayIntro={() => speechService.speakGreeting()}
      />

      {/* Mobile Top Navigation Pills (Visible only on mobile/small screens) */}
      <div className="mobile-nav-bar">
        <button 
          className={`mobile-nav-pill ${mobileTab === 'scanner' ? 'active' : ''}`}
          onClick={() => setMobileTab('scanner')}
        >
          <BookOpen size={16} />
          <span>1. Scan Photo</span>
        </button>
        <button 
          className={`mobile-nav-pill ${mobileTab === 'reader' ? 'active' : ''}`}
          onClick={() => setMobileTab('reader')}
        >
          <Languages size={16} />
          <span>2. Padhna & Hindi</span>
        </button>
        <button 
          className={`mobile-nav-pill ${mobileTab === 'chat' ? 'active' : ''}`}
          onClick={() => setMobileTab('chat')}
        >
          <MessageSquare size={16} />
          <span>3. AI Chat</span>
        </button>
      </div>

      {/* Main Responsive Layout */}
      <main className="main-content">
        {/* Left Column: Scanner & Image & Sample Presets */}
        <div className={`section-panel-wrap ${mobileTab !== 'scanner' ? 'mobile-hidden' : ''}`}>
          <ScannerSection 
            onScanComplete={handleScanComplete}
            selectedSampleId={selectedSampleId}
            onSelectSample={handleSelectSample}
            currentImage={currentImage}
            setCurrentImage={setCurrentImage}
          />
        </div>

        {/* Right Column: Smart Reader & Hindi Meaning */}
        <div className={`section-panel-wrap ${mobileTab !== 'reader' ? 'mobile-hidden' : ''}`}>
          <ReaderSection 
            extractedText={extractedText}
            hindiTranslation={hindiTranslation}
            vocabList={vocabList}
            isSpeaking={isSpeaking}
            setIsSpeaking={setIsSpeaking}
            speechRate={speechRate}
            setSpeechRate={setSpeechRate}
            selectedVoice={selectedVoice}
            voices={voices}
          />
        </div>

        {/* Full Width Bottom: Interactive AI Voice & Chat Assistant */}
        <div className={`section-panel-wrap chat-full-width ${mobileTab !== 'chat' ? 'mobile-hidden' : ''}`}>
          <ChatSection 
            bookContext={extractedText}
            apiKey={apiKey}
          />
        </div>
      </main>

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        voices={voices}
        selectedVoice={selectedVoice}
        setSelectedVoice={setSelectedVoice}
        speechRate={speechRate}
        setSpeechRate={setSpeechRate}
        apiKey={apiKey}
        setApiKey={setApiKey}
      />
    </div>
  );
}
