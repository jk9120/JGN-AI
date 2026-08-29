import React, { useState, useRef } from 'react';
import { 
  Camera, 
  Upload, 
  BookOpen, 
  Sparkles, 
  FileText, 
  RefreshCw, 
  Sliders, 
  Image as ImageIcon,
  CheckCircle,
  X
} from 'lucide-react';
import { SAMPLE_PAGES } from '../utils/sampleData';
import { extractTextFromImage } from '../utils/ocrEngine';
import { translateToHindi, generateVocabularyBreakdown } from '../utils/translationEngine';

export default function ScannerSection({ 
  onScanComplete, 
  selectedSampleId, 
  onSelectSample,
  currentImage,
  setCurrentImage
}) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState({ progress: 0, message: '' });
  const [dragActive, setDragActive] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [ocrLang, setOcrLang] = useState('eng+hin');

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Handle Drag & Drop
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      const imageSrc = event.target.result;
      setCurrentImage(imageSrc);
      await runOCR(imageSrc);
    };
    reader.readAsDataURL(file);
  };

  // Run OCR on Image
  const runOCR = async (imageSrc) => {
    try {
      setIsScanning(true);
      setScanProgress({ progress: 0.1, message: 'Image read ho rahi hai...' });

      const ocrResult = await extractTextFromImage(imageSrc, ocrLang, (p) => {
        setScanProgress(p);
      });

      const extractedText = ocrResult.text;

      // Translate text to Hindi
      setScanProgress({ progress: 0.85, message: 'Hindi anuvad aur meaning taiyar ho raha hai...' });
      const hindiTranslation = await translateToHindi(extractedText);
      const vocabList = await generateVocabularyBreakdown(extractedText);

      setScanProgress({ progress: 1.0, message: 'Scan pura ho gaya!' });

      onScanComplete({
        extractedText,
        hindiTranslation,
        vocabList,
        title: 'Uploaded Document / Book Page',
        imageUrl: imageSrc
      });
    } catch (error) {
      console.error(error);
      alert(error.message || 'Error scanning image');
    } finally {
      setIsScanning(false);
    }
  };

  // Camera Capture handling
  const startCamera = async () => {
    try {
      setCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      alert("Camera access nahi mil paya. Kripya permission check karein ya photo upload karein.");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const photoData = canvas.toDataURL('image/jpeg', 0.95);
      stopCamera();
      setCurrentImage(photoData);
      runOCR(photoData);
    }
  };

  const handleSampleClick = (sample) => {
    onSelectSample(sample);
  };

  return (
    <div className="glass-panel">
      <div className="panel-header">
        <div className="panel-title">
          <BookOpen size={20} />
          <span>Book & Photo Scanner</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <select 
            className="setting-select"
            style={{ padding: '0.35rem 0.6rem', fontSize: '0.78rem' }}
            value={ocrLang}
            onChange={(e) => setOcrLang(e.target.value)}
          >
            <option value="eng+hin">English + Hindi (Auto)</option>
            <option value="eng">English Only</option>
            <option value="hin">Hindi (हिन्दी) Only</option>
          </select>
        </div>
      </div>

      {/* Hidden inputs & canvas for Camera & File */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        style={{ display: 'none' }} 
      />
      <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>

      {/* Camera Live Stream View */}
      {cameraActive ? (
        <div style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#000', marginBottom: '1rem' }}>
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            style={{ width: '100%', maxHeight: '300px', objectFit: 'cover' }}
          />
          <div style={{ position: 'absolute', bottom: '12px', left: '0', right: '0', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <button className="btn btn-primary" onClick={capturePhoto} style={{ padding: '0.6rem 1.4rem' }}>
              <Camera size={18} /> Photo Click Karein
            </button>
            <button className="btn btn-secondary" onClick={stopCamera} style={{ padding: '0.6rem 1rem' }}>
              <X size={18} /> Cancel
            </button>
          </div>
        </div>
      ) : (
        /* Upload & Dropzone Area */
        <div 
          className={`upload-dropzone ${dragActive ? 'drag-active' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="dropzone-icon-circle">
            <Upload size={28} />
          </div>
          <div>
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Kitaab ya Document ka Photo Dalein
            </h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
              Gallery se photo select karein ya yahan Drag & Drop karein
            </p>
          </div>
        </div>
      )}

      {/* Action Buttons: Camera & Upload */}
      <div className="action-button-row">
        <button 
          id="btn-upload-photo"
          className="btn btn-secondary" 
          onClick={() => fileInputRef.current?.click()}
          disabled={isScanning}
        >
          <ImageIcon size={18} /> Photo Chunein
        </button>
        <button 
          id="btn-camera-capture"
          className="btn btn-secondary" 
          onClick={startCamera}
          disabled={isScanning || cameraActive}
        >
          <Camera size={18} /> Camera Se Lein
        </button>
      </div>

      {/* Image Preview & Scanner Laser effect */}
      {currentImage && (
        <div className="image-preview-container">
          <img src={currentImage} alt="Book Scanned Page" />
          {isScanning && <div className="scan-laser-line"></div>}
        </div>
      )}

      {/* OCR Progress Bar */}
      {isScanning && (
        <div className="progress-container">
          <div className="progress-header">
            <span>{scanProgress.message || 'Kitab scan ho rahi hai...'}</span>
            <span>{Math.round((scanProgress.progress || 0) * 100)}%</span>
          </div>
          <div className="progress-track">
            <div 
              className="progress-fill" 
              style={{ width: `${Math.round((scanProgress.progress || 0) * 100)}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Sample Book Pages for 1-Click Instant Test */}
      <div style={{ marginTop: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Sparkles size={14} color="var(--accent-cyan)" /> Demo Book Pages (Instant Test)
          </span>
        </div>
        <div className="sample-presets-grid">
          {SAMPLE_PAGES.map((sample) => (
            <div 
              key={sample.id}
              className={`sample-card ${selectedSampleId === sample.id ? 'active' : ''}`}
              onClick={() => handleSampleClick(sample)}
            >
              <span className="sample-badge">{sample.badge}</span>
              <span className="sample-card-title">{sample.title}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
