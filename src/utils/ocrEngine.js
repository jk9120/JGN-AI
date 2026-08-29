// JGN AI OCR Engine for Book & Document Extraction (English & Hindi)

/**
 * Preprocess image on HTML Canvas to boost OCR accuracy on photographed book pages
 * (Contrast boosting, grayscale, brightness normalization)
 */
export async function preprocessImage(imageSrc) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // Scale to max 1600px width/height for optimal OCR speed & accuracy
      const maxDim = 1600;
      let width = img.width;
      let height = img.height;

      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      canvas.width = width;
      canvas.height = height;

      // Draw image
      ctx.drawImage(img, 0, 0, width, height);

      // Get pixel data for contrast adjustment
      try {
        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;

        // Apply contrast factor and grayscale
        const contrast = 25; // 0-100
        const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));

        for (let i = 0; i < data.length; i += 4) {
          // Grayscale luminance
          const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          // Contrast
          const cGray = factor * (gray - 128) + 128;
          const finalVal = Math.min(255, Math.max(0, cGray));

          data[i] = finalVal;
          data[i + 1] = finalVal;
          data[i + 2] = finalVal;
        }

        ctx.putImageData(imgData, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      } catch (err) {
        console.warn("Canvas ImageData preprocessing failed (possibly CORS), using original image", err);
        resolve(imageSrc);
      }
    };
    img.onerror = () => resolve(imageSrc);
    img.src = imageSrc;
  });
}

/**
 * Perform OCR using Tesseract.js
 * @param {string|File|Blob} imageSource - Image data URL or file
 * @param {string} lang - 'eng+hin' or 'eng' or 'hin'
 * @param {function} onProgress - Progress status callback
 */
export async function extractTextFromImage(imageSource, lang = 'eng+hin', onProgress = () => {}) {
  try {
    onProgress({ status: 'preprocessing', progress: 0.1, message: 'Image optimize ho rahi hai...' });

    let processedImage = imageSource;
    if (typeof imageSource === 'string') {
      processedImage = await preprocessImage(imageSource);
    }

    onProgress({ status: 'loading_tesseract', progress: 0.25, message: 'AI OCR Model load ho raha hai...' });

    // Use global Tesseract loaded via script tag in index.html
    const Tesseract = typeof window !== 'undefined' ? window.Tesseract : null;
    if (!Tesseract) {
      throw new Error("Tesseract OCR Library load nahi hui. Kripya internet connection check karein ya page refresh karein.");
    }

    const result = await Tesseract.recognize(
      processedImage,
      lang,
      {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            const pct = Math.round((m.progress || 0) * 100);
            onProgress({
              status: 'recognizing',
              progress: 0.3 + (m.progress || 0) * 0.65,
              message: `Kitab ka text scan ho raha hai: ${pct}%`
            });
          } else {
            onProgress({
              status: m.status,
              progress: 0.3,
              message: m.status
            });
          }
        }
      }
    );

    const rawText = result?.data?.text || '';
    const cleanedText = cleanExtractedText(rawText);

    onProgress({ status: 'done', progress: 1.0, message: 'Text scan pura ho gaya!' });

    return {
      text: cleanedText,
      confidence: result?.data?.confidence || 90,
      words: result?.data?.words || []
    };
  } catch (error) {
    console.error("OCR Extraction failed:", error);
    throw new Error("Kitab se text padhne me samasya aayi. Kripya saaf photo upload karein.");
  }
}

/**
 * Clean and format OCR text
 */
function cleanExtractedText(text) {
  if (!text) return '';
  return text
    // Replace multiple empty lines with maximum two
    .replace(/\n\s*\n\s*\n/g, '\n\n')
    // Remove strange non-printable characters
    .replace(/[\x00-\x09\x0B-\x1F\x7F-\x9F]/g, '')
    // Fix isolated broken hyphenations
    .replace(/(\w+)-\s*\n(\w+)/g, '$1$2')
    .trim();
}
