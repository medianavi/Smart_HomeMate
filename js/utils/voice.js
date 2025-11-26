// Voice Input Utility - Smart Homemate

/**
 * Check if speech recognition is supported
 * @returns {boolean}
 */
export function isSpeechRecognitionSupported() {
  return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
}

/**
 * Start voice input and return transcript
 * @param {Object} options - Recognition options
 * @returns {Promise<string>} - Transcript text
 */
export function startVoiceInput(options = {}) {
  return new Promise((resolve, reject) => {
    if (!isSpeechRecognitionSupported()) {
      reject(new Error('음성 인식이 지원되지 않는 브라우저입니다.'));
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    // Configure recognition
    recognition.lang = options.lang || 'ko-KR';
    recognition.continuous = options.continuous || false;
    recognition.interimResults = options.interimResults || false;
    recognition.maxAlternatives = options.maxAlternatives || 1;

    // Event handlers
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      const confidence = event.results[0][0].confidence;

      resolve({
        transcript,
        confidence,
        isFinal: event.results[0].isFinal
      });
    };

    recognition.onerror = (event) => {
      const errorMessages = {
        'no-speech': '음성이 감지되지 않았습니다.',
        'audio-capture': '마이크를 사용할 수 없습니다.',
        'not-allowed': '마이크 권한이 거부되었습니다.',
        'network': '네트워크 오류가 발생했습니다.',
        'aborted': '음성 인식이 취소되었습니다.'
      };

      const message = errorMessages[event.error] || '음성 인식에 실패했습니다.';
      reject(new Error(message));
    };

    recognition.onend = () => {
      // Optional: handle recognition end
    };

    // Start recognition
    try {
      recognition.start();
    } catch (error) {
      reject(error);
    }

    // Return abort function
    return () => recognition.abort();
  });
}

/**
 * Parse ingredient voice command
 * Examples: "당근 3개 추가", "감자 500g", "우유 1리터"
 * @param {string} text - Voice transcript
 * @returns {Object} - Parsed ingredient data
 */
export function parseIngredientCommand(text) {
  const result = {
    name: '',
    quantity: 1,
    unit: '개',
    raw: text
  };

  // Remove common words
  const cleanText = text
    .replace(/추가|넣기|등록/g, '')
    .trim();

  // Pattern 1: "당근 3개"
  const pattern1 = /^(.+?)\s*(\d+)\s*(개|g|kg|ml|L|리터|팩|봉|묶음|줄|근|포기|마리)$/;
  const match1 = cleanText.match(pattern1);

  if (match1) {
    result.name = match1[1].trim();
    result.quantity = parseInt(match1[2]);
    result.unit = normalizeUnit(match1[3]);
    return result;
  }

  // Pattern 2: "3개 당근" (reversed)
  const pattern2 = /^(\d+)\s*(개|g|kg|ml|L|리터|팩|봉|묶음|줄|근|포기|마리)\s*(.+?)$/;
  const match2 = cleanText.match(pattern2);

  if (match2) {
    result.quantity = parseInt(match2[1]);
    result.unit = normalizeUnit(match2[2]);
    result.name = match2[3].trim();
    return result;
  }

  // Pattern 3: Just ingredient name
  if (cleanText) {
    result.name = cleanText;
  }

  return result;
}

/**
 * Parse product voice command (for products page)
 * @param {string} text - Voice transcript
 * @returns {Object} - Parsed product data
 */
export function parseProductCommand(text) {
  const result = {
    name: '',
    quantity: 1,
    raw: text
  };

  const cleanText = text
    .replace(/추가|넣기|등록/g, '')
    .trim();

  // Pattern: "화장지 3팩"
  const pattern = /^(.+?)\s*(\d+)\s*(팩|개|병|통|봉|박스)$/;
  const match = cleanText.match(pattern);

  if (match) {
    result.name = match[1].trim();
    result.quantity = parseInt(match[2]);
    return result;
  }

  result.name = cleanText;
  return result;
}

/**
 * Normalize unit variations to standard units
 * @param {string} unit
 * @returns {string}
 */
function normalizeUnit(unit) {
  const unitMap = {
    '리터': 'L',
    'l': 'L',
    '그램': 'g',
    '킬로': 'kg',
    '킬로그램': 'kg',
    '밀리리터': 'ml'
  };

  return unitMap[unit] || unit;
}

/**
 * Voice recognition with visual feedback
 * @param {HTMLElement} button - Button element to show feedback
 * @param {Function} onResult - Callback with transcript
 * @param {Function} onError - Error callback
 */
export async function startVoiceWithFeedback(button, onResult, onError) {
  if (!isSpeechRecognitionSupported()) {
    if (onError) onError(new Error('음성 인식이 지원되지 않습니다.'));
    return;
  }

  // Add recording class
  button.classList.add('recording');

  try {
    const result = await startVoiceInput({
      lang: 'ko-KR',
      continuous: false,
      interimResults: false
    });

    button.classList.remove('recording');

    if (onResult) {
      onResult(result.transcript, result.confidence);
    }
  } catch (error) {
    button.classList.remove('recording');

    if (onError) {
      onError(error);
    }
  }
}

/**
 * Request microphone permission
 * @returns {Promise<boolean>}
 */
export async function requestMicrophonePermission() {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return false;
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(track => track.stop());
    return true;
  } catch (error) {
    console.error('Microphone permission denied:', error);
    return false;
  }
}

/**
 * Continuous voice recognition (for multiple commands)
 * @param {Function} onResult - Callback for each result
 * @param {Function} onError - Error callback
 * @returns {Function} - Stop function
 */
export function startContinuousVoice(onResult, onError) {
  if (!isSpeechRecognitionSupported()) {
    if (onError) onError(new Error('음성 인식이 지원되지 않습니다.'));
    return () => {};
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.lang = 'ko-KR';
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    const last = event.results.length - 1;
    const transcript = event.results[last][0].transcript;
    const isFinal = event.results[last].isFinal;

    if (onResult) {
      onResult(transcript, isFinal);
    }
  };

  recognition.onerror = (event) => {
    if (onError) {
      onError(new Error(event.error));
    }
  };

  recognition.start();

  return () => recognition.stop();
}
