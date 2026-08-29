import React, { useState } from 'react';
import { X, Settings, Volume2, Key, Sparkles, Check } from 'lucide-react';
import { speechService } from '../utils/speechEngine';

export default function SettingsModal({ 
  isOpen, 
  onClose, 
  voices = [],
  selectedVoice,
  setSelectedVoice,
  speechRate,
  setSpeechRate,
  apiKey,
  setApiKey
}) {
  const [tempApiKey, setTempApiKey] = useState(apiKey || '');
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    setApiKey(tempApiKey);
    localStorage.setItem('jgn_ai_gemini_key', tempApiKey);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 800);
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="settings-modal-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: 700 }}>
            <Settings size={20} color="var(--accent-cyan)" />
            <span>JGN AI Settings</span>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ width: '32px', height: '32px' }}>
            <X size={16} />
          </button>
        </div>

        {/* Voice Selection */}
        <div className="setting-group">
          <label className="setting-label" htmlFor="voice-select">
            🗣️ Speech Voice (Aawaz Chunein)
          </label>
          <select 
            id="voice-select"
            className="setting-select"
            value={selectedVoice?.name || ''}
            onChange={(e) => {
              const v = voices.find(voice => voice.name === e.target.value);
              if (v) setSelectedVoice(v);
            }}
          >
            {voices.map((v, i) => (
              <option key={i} value={v.name}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Note: Hindi aawaz ke liye "Google हिन्दी" ya "Microsoft Hemant/Kalpana" chunein.
          </span>
        </div>

        {/* Speech Speed */}
        <div className="setting-group">
          <label className="setting-label">
            ⚡ Bolne Ki Raftaar (Speed: {speechRate.toFixed(2)}x)
          </label>
          <input 
            type="range" 
            min="0.10" 
            max="1.0" 
            step="0.05" 
            value={speechRate} 
            onChange={(e) => setSpeechRate(parseFloat(e.target.value))} 
            style={{ width: '100%', accentColor: 'var(--accent-cyan)', cursor: 'pointer' }}
          />
        </div>

        {/* Gemini API Key (Optional) */}
        <div className="setting-group">
          <label className="setting-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Key size={15} color="var(--accent-purple)" />
            <span>Google Gemini API Key (Optional Deep AI)</span>
          </label>
          <input 
            type="password" 
            className="setting-input" 
            placeholder="AIzaSy... (Advanced AI Reasoning ke liye)" 
            value={tempApiKey}
            onChange={(e) => setTempApiKey(e.target.value)}
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Agar aapke paas Google AI Studio key hai toh yahan daalein, warna default built-in AI bilkul free kaam karega!
          </span>
        </div>

        {/* Tribute info */}
        <div style={{ background: 'rgba(157, 78, 221, 0.1)', border: '1px solid rgba(157, 78, 221, 0.3)', borderRadius: 'var(--radius-sm)', padding: '0.75rem', fontSize: '0.8rem', color: '#e9d5ff' }}>
          <strong>🌟 Dedicated Assistant:</strong>
          <br />
          Yeh AI special taur par <strong>JGN Bhai</strong> dwara <strong>Sahil Bhai</strong> ki padhai aur kitaabon ko aasan banane ke liye banaya gaya hai.
        </div>

        {/* Save button */}
        <button 
          id="btn-save-settings"
          className="btn btn-primary" 
          onClick={handleSave}
          style={{ width: '100%', padding: '0.75rem' }}
        >
          {saved ? <Check size={18} /> : null}
          {saved ? 'Settings Saved!' : 'Settings Save Karein'}
        </button>
      </div>
    </div>
  );
}
