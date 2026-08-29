# 🤖 JGN AI Assistant (For Sahil Bhai)

> **Created with ❤️ by JGN Bhai for Sahil Bhai**  
> An intelligent AI Assistant that reads book photos/documents aloud in English & Hindi, translates text to Hindi with clear explanations, and provides interactive voice and chat assistance.

---

## 🌟 Key Features

1. **🎙️ Voice Introduction on Start**:
   - As soon as you activate the assistant, it speaks:
     > *"Hello! Mujhe JGN Bhai Ne Sahil Bhai ki madad krne ke liye banaya hai. Mai JGN AI hu! Aap kisi bhi kitaab ya photo ko upload karein, mai use padh kar sunaunga aur uska Hindi meaning bhi samjhaunga."*
2. **📸 Book / Document Scanner (OCR & Camera)**:
   - Upload any image/photo (JPEG, PNG, WEBP) from your gallery or use live camera.
   - Dual-language OCR (English + Hindi) extracts text accurately.
   - Includes 3 pre-loaded demo book samples for instant 1-click testing.
3. **📖 Smart Audio Reader & Real-Time Highlighting**:
   - Reads the book text aloud with synchronized word/sentence highlighting.
   - Speed controls: 0.75x, 1.0x, 1.25x, 1.5x with pause/resume/stop.
   - Animated sound wave visualizer.
4. **✨ English ➔ Hindi Translation & Meaning Explainer**:
   - Automatically translates English book paragraphs into natural, crystal-clear Hindi.
   - Generates a **Vocabulary & Key Words** breakdown with Hindi meanings.
5. **🤖 Sahil Bhai Interactive Voice & Chat Assistant**:
   - Ask any question about the scanned book using your voice (Mic) or typing.
   - JGN AI answers directly in Hindi/Hinglish and reads the answer aloud.
6. **📱 100% Mobile & Small Device Responsive**:
   - Cyberpunk Glassmorphism neon design (Cyan `#00f2fe`, Violet `#9d4edd`, Deep Slate).
   - Optimized for small smartphones (320px+), tablets, laptops, and large desktop screens.

---

## 🚀 How to Run

### Method 1: Instant Direct Browser Launch (No installation required)
Simply double click or open **`standalone-preview.html`** or **`index.html`** in any modern web browser (Google Chrome, Microsoft Edge, Brave, Safari, Firefox).

### Method 2: Standard Vite Development Server
```bash
# Navigate to project folder
cd "d:\JGN AI"

# Install dependencies (if node/npm is available)
npm install

# Start Vite dev server
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## 📁 Project Structure

```
d:\JGN AI\
├── index.html                   # Main HTML with Google Fonts & Import Maps
├── standalone-preview.html      # Zero-dependency instant single-file preview
├── package.json                 # Project dependencies & Vite scripts
├── vite.config.js               # Vite bundler configuration
├── src\
│   ├── main.jsx                 # React DOM mount
│   ├── App.jsx                  # Main application container
│   ├── index.css                # Premium Vanilla CSS Design System
│   ├── components\
│   │   ├── WelcomeModal.jsx     # Startup Voice Greeting & Holographic Avatar
│   │   ├── Header.jsx           # Top Navbar & Sahil Bhai branding
│   │   ├── ScannerSection.jsx   # Upload, Camera, OCR & Sample Selector
│   │   ├── ReaderSection.jsx    # Text viewer, Hindi Translation, TTS & Highlighter
│   │   ├── ChatSection.jsx      # Voice & Text AI Chat for book Q&A
│   │   └── SettingsModal.jsx    # Voice & Gemini API configuration
│   └── utils\
│       ├── ocrEngine.js         # Image preprocessing & Tesseract OCR
│       ├── speechEngine.js      # SpeechSynthesis (TTS) & Recognition (STT)
│       ├── translationEngine.js # English to Hindi translation & AI Q&A
│       └── sampleData.js        # Realistic book samples for instant demo
└── README.md                    # Project documentation
```
