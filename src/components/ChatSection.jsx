import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Send, 
  Mic, 
  MicOff, 
  Sparkles, 
  Volume2, 
  User,
  MessageSquare,
  Trash2,
  HelpCircle,
  CornerDownLeft
} from 'lucide-react';
import { VoiceRecognizer, speechService } from '../utils/speechEngine';
import { askAiAssistant } from '../utils/translationEngine';

export default function ChatSection({ bookContext, apiKey }) {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: "Namaste Sahil Bhai! 🙏 Mai JGN AI hu. Aap mujhse is kitab ke baare me kuch bhi puch sakte hain ya niche diye sawal par tap karein, mai bol kar samjhaungi!"
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [recognizer, setRecognizer] = useState(null);
  const chatBottomRef = useRef(null);
  const inputRef = useRef(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const vr = new VoiceRecognizer(
      (transcript, isFinal) => {
        setInputText(transcript);
        if (isFinal) {
          setIsListening(false);
          handleSend(transcript);
        }
      },
      (err) => {
        console.warn("Speech recognition error:", err);
        setIsListening(false);
      },
      () => {
        setIsListening(false);
      }
    );
    setRecognizer(vr);

    return () => {
      if (vr) vr.stop();
    };
  }, []);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiThinking]);

  const handleSend = async (textToSend) => {
    const query = (textToSend || inputText).trim();
    if (!query) return;

    // Add user message
    const newMessages = [...messages, { sender: 'user', text: query }];
    setMessages(newMessages);
    setInputText('');
    setIsAiThinking(true);

    // Get AI response
    try {
      const aiReply = await askAiAssistant(query, bookContext, apiKey);
      setIsAiThinking(false);
      setMessages([...newMessages, { sender: 'ai', text: aiReply }]);

      // Speak AI reply in Hindi
      speechService.speak(aiReply, { lang: 'hi' });
    } catch (err) {
      console.error("AI reply error:", err);
      setIsAiThinking(false);
      const errMsg = "Sahil Bhai, abhi jawab dene me samasya aayi. Kripya thodi der me dobara puchein.";
      setMessages([...newMessages, { sender: 'ai', text: errMsg }]);
      speechService.speak(errMsg, { lang: 'hi' });
    }
  };

  const toggleMic = () => {
    if (!recognizer) {
      alert("Aapke browser me voice recognition uplabdh nahi hai. Kripya likhkar puchein!");
      return;
    }

    if (isListening) {
      recognizer.stop();
      setIsListening(false);
    } else {
      const started = recognizer.start('hi-IN');
      if (started) {
        setIsListening(true);
      }
    }
  };

  const handleQuickChip = (question) => {
    setInputText(question);
    handleSend(question);
  };

  const handleClearChat = () => {
    setMessages([
      {
        sender: 'ai',
        text: "Chat clear ho gaya hai! Sahil Bhai, aap naya sawal puch sakte hain."
      }
    ]);
  };

  const quickQuestions = [
    "Is page ka summary batao",
    "Kathin shabdon ke Hindi meaning samjhao",
    "Is paragraph me kya main point hai?",
    "Tum kaun ho aur kisne banaya?"
  ];

  return (
    <div className="glass-panel chat-panel-container">
      {/* Panel Header */}
      <div className="panel-header" style={{ marginBottom: '0.5rem', paddingBottom: '0.5rem' }}>
        <div className="panel-title">
          <MessageSquare size={18} />
          <span>Sahil Bhai AI Voice & Chat</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <div className="sahil-badge" style={{ fontSize: '0.68rem', padding: '0.1rem 0.45rem' }}>
            <Sparkles size={10} /> 24/7 AI
          </div>
          <button 
            className="icon-btn" 
            style={{ width: '32px', height: '32px' }}
            onClick={handleClearChat}
            title="Chat Clear Karein"
          >
            <Trash2 size={14} color="var(--text-secondary)" />
          </button>
        </div>
      </div>

      {/* Chat Messages List (Flex-1 scrollable) */}
      <div className="chat-messages-container">
        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-bubble ${msg.sender}`}>
            <div className="chat-sender-header">
              {msg.sender === 'ai' ? (
                <>
                  <div className="sender-avatar ai-avatar">
                    <Bot size={12} color="#040814" />
                  </div>
                  <span className="sender-name ai-name">JGN AI</span>
                </>
              ) : (
                <>
                  <div className="sender-avatar user-avatar">
                    <User size={12} color="#fff" />
                  </div>
                  <span className="sender-name user-name">Sahil Bhai</span>
                </>
              )}
            </div>
            
            <div className="chat-text-content">{msg.text}</div>

            {msg.sender === 'ai' && (
              <button 
                className="chat-voice-replay-btn"
                onClick={() => speechService.speak(msg.text, { lang: 'hi' })}
              >
                <Volume2 size={13} /> Aawaz Me Suno
              </button>
            )}
          </div>
        ))}

        {isAiThinking && (
          <div className="chat-bubble ai thinking-bubble">
            <div className="typing-indicator">
              <span></span><span></span><span></span>
            </div>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>JGN AI jawab soch rahi hai...</span>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Voice Listening Bar Status */}
      {isListening && (
        <div style={{ padding: '0.35rem 0.6rem', marginBottom: '0.4rem', background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', borderRadius: 'var(--radius-sm)', textAlign: 'center', fontSize: '0.8rem', color: '#fca5a5', fontWeight: 600, animation: 'pulseGlow 1s infinite' }}>
          🎙️ Sahil Bhai, boliye... JGN AI aawaz sun rahi hai!
        </div>
      )}

      {/* Quick Prompt Chips (Swipeable horizontally) */}
      <div className="quick-chips-row">
        {quickQuestions.map((q, idx) => (
          <button key={idx} className="quick-chip" onClick={() => handleQuickChip(q)}>
            ✨ {q}
          </button>
        ))}
      </div>

      {/* Input Row with Mic & Send */}
      <div className="chat-input-row">
        <input 
          ref={inputRef}
          id="input-chat-query"
          type="text"
          className="chat-input"
          placeholder="Sawal likhein ya mic se puchein..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        
        <button 
          id="btn-voice-mic"
          className={`btn-mic ${isListening ? 'listening' : ''}`}
          onClick={toggleMic}
          title={isListening ? 'Listening... Tap to stop' : 'Bol Kar Puchein (Mic)'}
        >
          {isListening ? <MicOff size={20} /> : <Mic size={20} />}
        </button>

        <button 
          id="btn-send-chat"
          className="btn btn-primary btn-chat-send" 
          onClick={() => handleSend()}
          title="Send Message"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
