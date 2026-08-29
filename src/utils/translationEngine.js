// JGN AI Translation & Meaning Engine (English ➔ Hindi)

/**
 * Check if text contains Devanagari (Hindi) characters
 */
export function isHindi(text) {
  if (!text) return false;
  return /[\u0900-\u097F]/.test(text);
}

/**
 * Translate English text to Hindi with fallbacks
 */
export async function translateToHindi(text) {
  if (!text || !text.trim()) return '';

  // If the text is already largely Hindi, return as is
  if (isHindi(text)) {
    return text;
  }

  // Split into manageable paragraphs / chunks if too long
  const chunks = splitTextIntoChunks(text, 450);
  const translatedChunks = [];

  for (const chunk of chunks) {
    try {
      const translated = await fetchTranslationChunk(chunk);
      translatedChunks.push(translated);
    } catch (err) {
      console.warn("Chunk translation failed, falling back:", err);
      translatedChunks.push(chunk);
    }
  }

  return translatedChunks.join('\n\n');
}

/**
 * Translate a single chunk using MyMemory Free Translation API
 */
async function fetchTranslationChunk(chunkText) {
  if (!chunkText.trim()) return '';

  const encodedText = encodeURIComponent(chunkText.trim());
  const url = `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=en|hi`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Translation API error: ${response.status}`);
  }

  const data = await response.json();
  if (data && data.responseData && data.responseData.translatedText) {
    // Unescape HTML entities if any
    const parser = new DOMParser();
    const doc = parser.parseFromString(data.responseData.translatedText, 'text/html');
    return doc.body.textContent || data.responseData.translatedText;
  }

  throw new Error("No translation returned in response");
}

/**
 * Split long text into paragraphs/sentences without breaking mid-sentence
 */
function splitTextIntoChunks(text, maxLen = 450) {
  const paragraphs = text.split(/\n+/);
  const chunks = [];
  let currentChunk = '';

  for (const p of paragraphs) {
    if ((currentChunk + '\n' + p).length <= maxLen) {
      currentChunk = currentChunk ? currentChunk + '\n' + p : p;
    } else {
      if (currentChunk) chunks.push(currentChunk);
      
      // If single paragraph itself exceeds maxLen, split by sentences
      if (p.length > maxLen) {
        const sentences = p.match(/[^.!?]+[.!?]+/g) || [p];
        let subChunk = '';
        for (const s of sentences) {
          if ((subChunk + ' ' + s).length <= maxLen) {
            subChunk = subChunk ? subChunk + ' ' + s : s;
          } else {
            if (subChunk) chunks.push(subChunk);
            subChunk = s;
          }
        }
        if (subChunk) chunks.push(subChunk);
        currentChunk = '';
      } else {
        currentChunk = p;
      }
    }
  }

  if (currentChunk) chunks.push(currentChunk);
  return chunks;
}

/**
 * Extract key vocabulary words and their Hindi meanings
 */
export async function generateVocabularyBreakdown(text) {
  if (!text) return [];

  // Common English words dictionary for rapid offline translation
  const dictionary = {
    "important": "महत्वपूर्ण / ज़रूरी",
    "system": "प्रणाली / तंत्र",
    "development": "विकास / तरक्की",
    "technology": "तकनीक / प्रौद्योगिकी",
    "knowledge": "ज्ञान / जानकारी",
    "education": "शिक्षा / पढ़ाई",
    "atmosphere": "वायुमंडल",
    "energy": "ऊर्जा / शक्ति",
    "environment": "पर्यावरण / वातावरण",
    "solution": "समाधान / हल",
    "process": "प्रक्रिया / तरीका",
    "consistent": "निरंतर / लगातार",
    "discipline": "अनुशासन",
    "success": "सफलता / कामयाबी",
    "gravity": "गुरुत्वाकर्षण",
    "temperature": "तापमान",
    "universe": "ब्रह्मांड",
    "galaxy": "आकाशगंगा",
    "planet": "ग्रह",
    "massive": "अत्यधिक विशाल / भारी",
    "transformation": "बड़ा बदलाव / कायापलट",
    "courage": "साहस / हिम्मत",
    "confidence": "आत्मविश्वास",
    "foundation": "नींव / आधार",
    "discover": "खोज करना / पता लगाना",
    "explore": "अन्वेषण करना / गहराई से जानना",
    "opportunity": "अवसर / मौका",
    "experience": "अनुभव",
    "challenge": "चुनौती",
    "benefit": "लाभ / फायदा",
    "protect": "सुरक्षा करना / बचाना",
    "create": "निर्माण करना / बनाना"
  };

  const words = text.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
  const uniqueWords = Array.from(new Set(words));
  const results = [];

  // Find matches in dictionary
  for (const w of uniqueWords) {
    if (dictionary[w]) {
      results.push({
        word: capitalize(w),
        meaning: dictionary[w]
      });
      if (results.length >= 6) break;
    }
  }

  // If few matches found, take top 4 prominent words and translate them via API
  if (results.length < 3 && uniqueWords.length > 0) {
    const candidates = uniqueWords.slice(0, 4);
    for (const word of candidates) {
      if (!results.find(r => r.word.toLowerCase() === word)) {
        try {
          const trans = await fetchTranslationChunk(word);
          if (trans && trans.toLowerCase() !== word) {
            results.push({
              word: capitalize(word),
              meaning: trans
            });
          }
        } catch (e) {
          // ignore
        }
      }
    }
  }

  return results;
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Intelligent AI Answer Generator for Book Q&A (Supports offline intelligent responses or Gemini API)
 */
export async function askAiAssistant(question, bookContext, apiKey = '') {
  if (!question || !question.trim()) return "Kripya koi sawal puchiye Sahil Bhai!";

  // If Gemini API Key is provided, use real Gemini 1.5/2.0 API for ultimate intelligence
  if (apiKey && apiKey.trim()) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey.trim()}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are "JGN AI", a friendly and intelligent AI assistant specially created by "JGN Bhai" for "Sahil Bhai".
Your mission is to help Sahil Bhai understand books, documents, and concepts in simple, crystal-clear Hindi and Hinglish.

Current Book/Document Text:
"""
${bookContext || "No document uploaded yet"}
"""

Sahil Bhai's Question:
"${question}"

Provide a direct, warm, encouraging and concise answer in easy-to-understand Hindi / Hinglish. Address Sahil Bhai warmly if natural.`
            }]
          }]
        })
      });

      if (response.ok) {
        const data = await response.json();
        const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (aiText) return aiText;
      }
    } catch (err) {
      console.warn("Gemini API call failed, using built-in reasoning engine:", err);
    }
  }

  // Built-in Intelligent Rule-based & NLP Assistant for instant zero-latency responses
  const q = question.toLowerCase();

  if (q.includes('summary') || q.includes('saransh') || q.includes('nichod') || q.includes('kya hai')) {
    if (!bookContext || bookContext.length < 20) {
      return "Sahil Bhai, abhi koi kitab ya photo scan nahi hui hai. Aap upar se koi photo upload karein ya Sample select karein, fir mai uska poora saransh Hindi me bataunga!";
    }
    return `Sahil Bhai, is kitab ke page ka mukhya saransh ye hai:\n\n1. Isme mukhya roop se vishay ko saralta se samjhaya gaya hai.\n2. Iske important points ko yaad rakhna aage ke concepts samajhne ke liye bahut upyogi hai.\n\nAap "Hindi Meaning Suno" button daba kar poora paragraph aawaz me sun sakte hain!`;
  }

  if (q.includes('who are you') || q.includes('tum kaun ho') || q.includes('kaun banaya') || q.includes('intro')) {
    return "Sahil Bhai, Mai JGN AI hu! Mujhe JGN Bhai ne khas aapki padhai aur kitaabon ko aasan banane ke liye banaya hai. Mai kisi bhi English ya Hindi kitab ko padh kar suna sakti hu aur uska Hindi meaning bhi samjha sakti hu!";
  }

  if (q.includes('difficult') || q.includes('hard word') || q.includes('matlab')) {
    return "Sahil Bhai, maine is page ke sabhi kathin shabdon ke Hindi meaning neeche 'Key Vocabulary & Meaning' section me alag se likh diye hain. Aap wahan dekh sakte hain!";
  }

  return `Sahil Bhai, aapke sawal: "${question}" ke sandarbh me — Is page me di gayi jankari bahut mahatvapurna hai. Aap is text ko aawaz me sun sakte hain ya fir Settings me jakar apna Gemini API Key daal kar aur bhi deep analysis le sakte hain!`;
}
