# Smart Homemate MVP Development Guidelines

AI 어시스턴트(Claude Code 등)용 프로젝트 컨텍스트 파일.  
**Last updated:** 2025-11-20

---

## Active Technologies

**Frontend:**
- HTML5 (semantic markup)
- CSS3 (Variables, Flexbox, Grid)
- Vanilla JavaScript ES6+ (modules, async/await, fetch)
- No build tools (no npm, webpack, babel)

**Backend & Services:**
- Firebase Authentication (CDN - 이메일/비밀번호)
- Firebase Firestore (CDN - NoSQL database)
- Firebase Cloud Functions (Node.js - scheduled tasks)
- Firebase Cloud Messaging (CDN - push notifications)
- Firebase Hosting (static site deployment)

**AI & APIs:**
- Google Gemini 1.5 Flash API (Fetch API)
- Open Food Facts API (Fetch API)
- Web Speech API (browser built-in)

**Libraries (CDN only):**
- html5-qrcode@2.3.8 (barcode scanning)
- Dexie.js@3.2.4 (IndexedDB wrapper)
- Firebase SDK@10.7.1 (modular CDN)

**Development Tools:**
- VS Code + Live Server extension
- Chrome DevTools (Console, Network, Application)
- Git/GitHub (version control)
- Firebase CLI (deployment only)

---

## Project Structure

```
smart-homemate/
├── index.html                 # 메인 대시보드
├── login.html                 # 로그인 페이지
├── signup.html                # 회원가입 페이지
├── ingredients.html           # 식재료 관리
├── products.html              # 생필품 관리
├── recipes.html               # 레시피 추천
├── mealkits.html              # 밀키트 추천
├── meal-plan.html             # 주간 식단 계획
├── shopping-list.html         # 장보기 리스트
├── settings.html              # 설정
│
├── css/
│   ├── variables.css          # CSS Variables (색상, 간격, 폰트)
│   ├── common.css             # 공통 스타일 (reset, button, card)
│   ├── components.css         # 컴포넌트 스타일 (modal, tabs)
│   └── mobile.css             # 모바일 반응형 (@media queries)
│
├── js/
│   ├── config/
│   │   └── firebase-config.js # Firebase 초기화 (CDN imports)
│   │
│   ├── services/              # 비즈니스 로직
│   │   ├── auth.service.js    # Firebase Auth 연동
│   │   ├── ingredient.service.js # 식재료 CRUD
│   │   ├── product.service.js    # 생필품 CRUD
│   │   ├── recipe.service.js     # 레시피 매칭
│   │   ├── mealkit.service.js    # 밀키트 필터링
│   │   ├── shoppingList.service.js # 장보기 생성
│   │   ├── gemini.service.js     # Gemini API 호출
│   │   └── barcode.service.js    # 바코드 스캔 API
│   │
│   ├── utils/                 # 유틸리티 함수
│   │   ├── state.js           # 전역 상태 (window.appState)
│   │   ├── dom.js             # DOM 조작 헬퍼
│   │   ├── date.js            # 날짜 계산 (유통기한)
│   │   ├── voice.js           # Web Speech API
│   │   ├── storage.js         # LocalStorage + IndexedDB
│   │   └── deeplink.js        # 제휴 플랫폼 URL
│   │
│   └── pages/                 # 페이지별 로직
│       ├── login.js           # 로그인 이벤트 핸들러
│       ├── ingredients.js     # 식재료 렌더링
│       ├── products.js        # 생필품 렌더링
│       ├── recipes.js         # 레시피 렌더링
│       ├── mealkits.js        # 밀키트 렌더링
│       ├── meal-plan.js       # 식단 계획 로직
│       └── shopping-list.js   # 장보기 리스트
│
├── icons/                     # PWA 아이콘
│   ├── icon-192.png
│   └── icon-512.png
│
├── manifest.json              # PWA manifest
├── sw.js                      # Service Worker
├── firebase-messaging-sw.js   # FCM Service Worker
├── firebase.json              # Firebase Hosting 설정
├── firestore.rules            # Firestore Security Rules
├── firestore.indexes.json     # Firestore Indexes
├── .gitignore
└── README.md
```

---

## Commands

### Development
```bash
# Install Live Server in VS Code (one-time)
# Extensions → Search "Live Server" → Install

# Start development server
# Right-click index.html → "Open with Live Server"
# Opens http://localhost:5500

# Or use Python SimpleHTTPServer
python3 -m http.server 8000
```

### Firebase
```bash
# Install Firebase CLI (one-time)
npm install -g firebase-tools

# Login
firebase login

# Initialize project
firebase init hosting

# Deploy
firebase deploy --only hosting

# Deploy functions
firebase deploy --only functions

# View logs
firebase functions:log
```

### Git
```bash
git add .
git commit -m "feat: add ingredient management"
git push origin main
```

---

## Code Style

### HTML Conventions
```html
<!-- Semantic HTML5 -->
<header>
  <h1>Smart Homemate</h1>
  <nav>...</nav>
</header>

<main>
  <section id="ingredients">...</section>
</main>

<footer>...</footer>

<!-- Data attributes for JS hooks -->
<button data-action="add-ingredient" data-category="채소">추가</button>

<!-- Accessible forms -->
<label for="ingredient-name">재료명</label>
<input type="text" id="ingredient-name" required>
```

### CSS Conventions
```css
/* Use CSS Variables */
:root {
  --primary-color: #FF6B6B;
  --spacing-md: 16px;
  --font-size-lg: 20px;
}

.button-primary {
  background-color: var(--primary-color);
  padding: var(--spacing-md);
  font-size: var(--font-size-lg);
}

/* BEM naming (optional) */
.ingredient-card { }
.ingredient-card__title { }
.ingredient-card__actions { }
.ingredient-card--expired { }

/* Mobile-first media queries */
.container { width: 100%; }

@media (min-width: 768px) {
  .container { width: 750px; }
}
```

### JavaScript Conventions
```javascript
// ES6 modules
export async function addIngredient(userId, data) {
  // ...
}

// Async/await for Firestore
const ingredients = await getIngredients(userId);

// Destructuring
const { name, quantity, unit } = ingredientData;

// Template literals
const html = `
  <div class="card">
    <h3>${name}</h3>
    <p>${quantity}${unit}</p>
  </div>
`;

// Arrow functions
const filtered = ingredients.filter(ing => ing.status === 'fresh');

// Error handling
try {
  await addIngredient(userId, data);
} catch (error) {
  console.error('Failed to add ingredient:', error);
  alert('식재료 추가에 실패했습니다.');
}
```

### Firebase CDN Pattern
```html
<script type="module">
  import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
  import { getAuth, signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
  import { getFirestore, collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
</script>
```

---

## Architecture Overview

### Data Flow
```
User Action (HTML Event)
    ↓
Event Handler (pages/*.js)
    ↓
Service Layer (services/*.js)
    ↓
Firebase API (Firestore/Auth)
    ↓
Update Global State (window.appState)
    ↓
Re-render UI (DOM manipulation)
```

### Authentication Flow
```
1. User submits login form
2. login.js → auth.service.signIn(email, password)
3. Firebase Auth creates session
4. onAuthStateChanged() listener fires
5. Update window.appState.currentUser
6. Redirect to index.html
```

### Recipe Recommendation Flow
```
1. User clicks [🍳 직접 요리할게요]
2. recipes.js → ingredient.service.getIngredients(userId)
3. recipes.js → recipe.service.matchRecipes(ingredients)
4. Filter 100% available recipes
5. Optional: gemini.service.recommendRecipes(ingredients)
6. Render recipe cards in #recipe-list
```

---

## Key Integrations

### Firebase Firestore
```javascript
// js/services/ingredient.service.js
import { collection, addDoc, getDocs, query, where } from 'firebase-firestore.js';

export async function addIngredient(userId, data) {
  const ingredientsRef = collection(db, 'ingredients');
  const docRef = await addDoc(ingredientsRef, {
    userId: userId,
    ...data,
    createdAt: new Date()
  });
  return docRef.id;
}

export async function getIngredients(userId) {
  const q = query(
    collection(db, 'ingredients'),
    where('userId', '==', userId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}
```

### Gemini API
```javascript
// js/services/gemini.service.js
export async function recommendRecipes(ingredients) {
  const API_KEY = 'YOUR_GEMINI_API_KEY';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ 
        parts: [{ 
          text: `다음 재료로 레시피 추천: ${ingredients.join(', ')}` 
        }] 
      }]
    })
  });
  
  const data = await response.json();
  return JSON.parse(data.candidates[0].content.parts[0].text);
}
```

### Web Speech API
```javascript
// js/utils/voice.js
export function startVoiceInput(onResult) {
  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  
  recognition.lang = 'ko-KR';
  recognition.continuous = false;
  recognition.interimResults = false;
  
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    onResult(transcript);
  };
  
  recognition.onerror = (event) => {
    console.error('Voice recognition error:', event.error);
  };
  
  recognition.start();
}

export function parseVoiceCommand(text) {
  // "당근 3개 추가" → { name: "당근", quantity: 3, unit: "개" }
  const match = text.match(/(.+)\s+(\d+)(개|g|ml|L)\s*추가/);
  if (match) {
    return {
      name: match[1].trim(),
      quantity: parseInt(match[2]),
      unit: match[3]
    };
  }
  return null;
}
```

### Barcode Scanner
```javascript
// js/services/barcode.service.js (using html5-qrcode CDN)
export function startBarcodeScanner(onSuccess, onError) {
  const html5QrCode = new Html5Qrcode("qr-reader");
  
  html5QrCode.start(
    { facingMode: "environment" }, // 후면 카메라
    { fps: 10, qrbox: { width: 250, height: 250 } },
    (decodedText) => {
      html5QrCode.stop();
      onSuccess(decodedText);
    },
    (errorMessage) => {
      // Handle scan failure silently
    }
  ).catch(err => {
    onError(err);
  });
}

export async function lookupBarcode(barcode) {
  const url = `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`;
  const response = await fetch(url);
  const data = await response.json();
  
  if (data.status === 1) {
    return {
      name: data.product.product_name_ko || data.product.product_name,
      brand: data.product.brands,
      category: data.product.categories
    };
  } else {
    throw new Error('Barcode not found');
  }
}
```

---

## State Management

### Global State Pattern
```javascript
// js/utils/state.js
window.appState = {
  currentUser: null,
  ingredients: [],
  products: [],
  recipes: [],
  shoppingList: {
    items: [],
    totalPrice: 0
  }
};

export function updateState(key, value) {
  window.appState[key] = value;
  // Save to localStorage for persistence
  localStorage.setItem('appState', JSON.stringify(window.appState));
  // Trigger UI update
  renderUI();
}

export function loadState() {
  const saved = localStorage.getItem('appState');
  if (saved) {
    window.appState = JSON.parse(saved);
  }
}

// Usage in pages
import { updateState } from '../utils/state.js';

const newIngredient = { name: '당근', quantity: 3 };
const updated = [...window.appState.ingredients, newIngredient];
updateState('ingredients', updated);
```

---

## PWA Configuration

### manifest.json
```json
{
  "name": "Smart Homemate",
  "short_name": "Homemate",
  "description": "워킹맘을 위한 스마트 살림 관리",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#FF6B6B",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### Service Worker (sw.js)
```javascript
const CACHE_NAME = 'homemate-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/css/variables.css',
  '/css/common.css',
  '/js/config/firebase-config.js'
];

// Install event
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

// Fetch event (network-first strategy)
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .catch(() => caches.match(event.request))
  );
});
```

---

## Performance Targets

### NFR Requirements
- **NFR-001:** Ingredient/product add < 1 second
- **NFR-002:** Recipe recommendation < 3 seconds
- **NFR-003:** Barcode scan recognition < 2 seconds
- **Lighthouse Score:** 90+ (Performance, PWA, Accessibility)

### Optimization Techniques
```html
<!-- Defer non-critical JS -->
<script src="/js/services/ingredient.service.js" defer></script>

<!-- Lazy load images -->
<img src="recipe-thumb.jpg" loading="lazy" alt="레시피">

<!-- Inline critical CSS -->
<style>
  /* Critical above-the-fold styles */
  body { margin: 0; font-family: sans-serif; }
</style>

<!-- Preconnect to Firebase -->
<link rel="preconnect" href="https://firestore.googleapis.com">
```

---

## Testing Strategy

### Manual Testing Workflow
1. **Open Chrome DevTools (F12)**
2. **Console Tab:** Check for JavaScript errors
3. **Network Tab:** Monitor API calls (Firebase, Gemini, Barcode)
4. **Application Tab:** 
   - Check LocalStorage values
   - Inspect IndexedDB tables
   - Verify Service Worker status
5. **Device Toolbar:** Test responsive design (iPhone, iPad, Galaxy)

### Manual Test Checklist
```
□ AS-001: 식재료 등록 → 목록 표시
□ AS-002: 바코드 스캔 → 생필품 추가
□ AS-003: 유통기한 D-3 알림 수신
□ AS-004: 100% 가능 레시피 표시
□ AS-005: 아이 알레르기 필터링
□ AS-006: 절약 Tip 표시
□ AS-007: 주간 식단 → 장보기 리스트
□ AS-008: 재구매 D-3 알림

□ EC-001: 재료 검색 실패 → 수동 추가 옵션
□ EC-002: 바코드 인식 실패 → 수동 입력
□ EC-003: 레시피 없음 → 안내 메시지
□ EC-005: 오프라인 → 로컬 데이터 조회
□ EC-006: 유통기한 지남 → 빨간색 표시

□ 크로스 브라우저: Chrome, Safari, Samsung Internet
□ 모바일 실제 기기: iOS, Android
□ PWA 설치 및 오프라인 동작
□ 푸시 알림 수신
```

---

## Security Best Practices

### Firestore Security Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /ingredients/{ingredientId} {
      allow read, write: if request.auth != null 
                         && request.auth.uid == resource.data.userId;
    }
    
    match /products/{productId} {
      allow read, write: if request.auth != null 
                         && request.auth.uid == resource.data.userId;
    }
    
    match /recipes/{recipeId} {
      allow read: if request.auth != null;
      allow write: if false; // Admin only
    }
  }
}
```

### API Key Protection
```javascript
// DO NOT commit API keys to Git
// Use .env pattern (not available in vanilla JS)
// Workaround: Use Firebase environment config

// .gitignore
.env
firebase-config.private.js

// Separate config file
// js/config/firebase-config.private.js (ignored by git)
export const GEMINI_API_KEY = 'actual_key_here';
```

---

## Common Patterns

### DOM Manipulation
```javascript
// js/utils/dom.js
export function createElement(tag, className, innerHTML) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (innerHTML) el.innerHTML = innerHTML;
  return el;
}

export function clearElement(selector) {
  const el = document.querySelector(selector);
  if (el) el.innerHTML = '';
}

export function showModal(modalId) {
  document.getElementById(modalId).style.display = 'block';
}

export function hideModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}
```

### Error Handling
```javascript
// Consistent error handling pattern
async function safeAsync(asyncFn, errorMessage) {
  try {
    return await asyncFn();
  } catch (error) {
    console.error('Error:', error);
    alert(errorMessage || '오류가 발생했습니다.');
    return null;
  }
}

// Usage
const ingredient = await safeAsync(
  () => addIngredient(userId, data),
  '식재료 추가에 실패했습니다.'
);
```

---

## Recent Changes

1. **2025-11-20:** Project initialization - HTML + Vanilla JS structure
2. **Week 1 (Planned):** Firebase setup + Authentication system
3. **Week 2 (Planned):** Ingredient management + Voice input

---

## Development Principles

### Simplicity First
- No build tools, no npm dependencies
- Direct browser execution
- Vanilla JavaScript only
- CDN for external libraries

### Progressive Enhancement
- Core functionality works without JavaScript
- Add interactivity with JavaScript
- Offline support with Service Worker

### Mobile-First Design
- Design for mobile screens first
- Add desktop enhancements with media queries
- Touch-friendly UI (48px minimum button size)

### Performance-Conscious
- Minimize HTTP requests
- Defer non-critical resources
- Lazy load images
- Cache static assets

---

<!-- MANUAL ADDITIONS START -->
<!-- 프로젝트별 특수 요구사항을 여기에 추가 -->

<!-- MANUAL ADDITIONS END -->