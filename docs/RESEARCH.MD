# Research Document: Smart Homemate MVP

**Feature**: `001-homemate-mvp`  
**Date**: 2025-11-20  
**Purpose**: Phase 0 기술 조사 및 의사결정 문서

---

## Overview

이 문서는 Smart Homemate MVP 프로젝트의 핵심 기술 선택을 위한 조사 결과를 정리합니다. 워킹맘을 위한 식재료/생필품 관리 앱을 **HTML + 바닐라 자바스크립트**로 개발하며, 비개발자도 바이브 코딩으로 접근 가능한 단순한 구조를 목표로 합니다.

---

## 1. HTML + Vanilla JavaScript vs React

### Decision
**HTML + Vanilla JavaScript + CSS**로 프론트엔드를 개발한다.

### Rationale
- **바이브 코딩 친화적:** 프레임워크 없이 HTML 파일 하나로 즉시 시작 가능
- **빠른 학습:** 기본 웹 기술만으로 개발, npm/빌드 도구 불필요
- **즉시 확인:** 파일 저장 후 브라우저 새로고침만으로 결과 확인
- **디버깅 용이:** 브라우저 DevTools에서 모든 코드 직접 확인
- **배포 간단:** HTML/JS/CSS 파일을 그대로 호스팅

### 프로젝트 구조
```
smart-homemate/
├── index.html              # 메인 페이지
├── login.html              # 로그인 페이지
├── signup.html             # 회원가입 페이지
├── css/
│   ├── style.css          # 공통 스타일
│   ├── ingredients.css    # 식재료 페이지 스타일
│   └── mobile.css         # 모바일 반응형
├── js/
│   ├── firebase-config.js # Firebase 설정
│   ├── auth.js            # 인증 로직
│   ├── ingredients.js     # 식재료 관리
│   ├── products.js        # 생필품 관리
│   ├── recipes.js         # 레시피 추천
│   ├── voice.js           # 음성 인식
│   └── utils.js           # 유틸리티 함수
├── manifest.json          # PWA manifest
└── sw.js                  # Service Worker
```

### Alternatives Considered
1. **React**
   - 장점: 컴포넌트 재사용, 강력한 생태계
   - 단점: npm/webpack 필수, JSX 학습 필요, 빌드 단계 복잡, 비개발자 진입장벽 높음
   
2. **Vue.js**
   - 장점: HTML 템플릿 친화적, 점진적 도입 가능
   - 단점: 여전히 프레임워크 학습 필요, 빌드 설정 필요

---

## 2. Firebase SDK: Modular vs Compat

### Decision
**Firebase Modular SDK (v9+)**를 사용한다.

### Rationale
- **Tree-shaking:** 사용하지 않는 기능 자동 제거로 번들 크기 80% 감소
- **CDN 로딩:** `<script type="module">` 태그로 즉시 사용 가능
- **최신 표준:** ES6 모듈 방식, async/await 네이티브 지원

### CDN 방식 사용
```html
<!-- index.html -->
<script type="module">
  import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
  import { getAuth, signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
  import { getFirestore, collection, addDoc } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

  // Firebase 설정
  const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id"
  };

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
</script>
```

### Alternatives Considered
1. **Compat SDK (v8)**
   - 장점: 간단한 API (`firebase.auth()`)
   - 단점: 큰 번들 크기 (전체 Firebase 로딩), 구버전 지원 종료 예정

---

## 3. CSS Framework: None vs Tailwind vs Bootstrap

### Decision
**순수 CSS (CSS Variables + Flexbox/Grid)**를 사용한다.

### Rationale
- **학습 불필요:** HTML/CSS 기본 지식만으로 충분
- **완전한 제어:** 모든 스타일을 직접 작성하여 의도대로 구현
- **가벼움:** 외부 라이브러리 없이 필요한 스타일만 작성
- **CSS Variables:** 테마 색상/간격을 변수로 관리하여 일관성 유지

### CSS Variables 예시
```css
/* css/style.css */
:root {
  /* Colors */
  --primary-color: #FF6B6B;
  --secondary-color: #4ECDC4;
  --success-color: #5CB85C;
  --warning-color: #F0AD4E;
  --danger-color: #D9534F;
  
  /* Spacing */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  
  /* Typography */
  --font-size-sm: 14px;
  --font-size-md: 16px;
  --font-size-lg: 20px;
  --font-size-xl: 24px;
}

.btn-primary {
  background-color: var(--primary-color);
  padding: var(--spacing-md);
  font-size: var(--font-size-md);
  border-radius: 8px;
  border: none;
  color: white;
  cursor: pointer;
}
```

### Alternatives Considered
1. **Tailwind CSS**
   - 장점: Utility-first, 빠른 개발
   - 단점: 빌드 도구 필요 (PostCSS), HTML이 복잡해짐
   
2. **Bootstrap**
   - 장점: 완성된 컴포넌트
   - 단점: 무거움 (200KB+), 커스터마이징 어려움

---

## 4. State Management: Vanilla JS Objects

### Decision
**전역 JavaScript 객체**로 상태를 관리한다.

### Rationale
- **단순함:** 추가 라이브러리 없이 `window` 객체 활용
- **직관적:** 객체 속성을 직접 읽고 쓰기
- **디버깅 쉬움:** 브라우저 콘솔에서 `window.appState` 직접 확인

### Implementation
```javascript
// js/state.js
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

// 상태 업데이트 함수
function updateState(key, value) {
  window.appState[key] = value;
  localStorage.setItem('appState', JSON.stringify(window.appState));
  renderUI();
}

// 로컬 스토리지에서 상태 복원
function loadState() {
  const saved = localStorage.getItem('appState');
  if (saved) {
    window.appState = JSON.parse(saved);
  }
}
```

### Alternatives Considered
1. **Redux**
   - 장점: 예측 가능한 상태 관리
   - 단점: 복잡한 설정, npm 필수
   
2. **LocalStorage only**
   - 장점: 영구 저장
   - 단점: 동기 API로 성능 저하, 5MB 제한

---

## 5. Firebase vs Supabase vs LocalStorage Only

### Decision
**Firebase (Firestore + Auth + FCM + Hosting)**를 사용한다.

### Rationale
- **올인원 BaaS:** 인증, 데이터베이스, 푸시 알림, 호스팅 통합
- **오프라인 지원:** Firestore의 자동 오프라인 캐싱
- **간단한 설정:** CDN으로 즉시 사용 가능
- **무료 티어:** Firestore 1GB + 50K reads/day 무료
- **실시간 동기화:** 여러 기기에서 자동 동기화

### Firebase 초기화 (CDN)
```html
<script type="module">
  import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
  import { getAuth } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
  import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
  import { getMessaging } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging.js';

  const app = initializeApp({
    apiKey: "YOUR_API_KEY",
    authDomain: "homemate.firebaseapp.com",
    projectId: "homemate-mvp",
    storageBucket: "homemate-mvp.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef"
  });

  window.auth = getAuth(app);
  window.db = getFirestore(app);
  window.messaging = getMessaging(app);
</script>
```

### Alternatives Considered
1. **LocalStorage Only**
   - 장점: 완전 오프라인, 무료
   - 단점: 기기 간 동기화 불가, 백업 없음, 5MB 제한
   
2. **Supabase**
   - 장점: PostgreSQL, 오픈소스
   - 단점: 한국 리전 없음, FCM 미지원, CDN 지원 제한적

---

## 6. Gemini API vs OpenAI API

### Decision
**Google Gemini 1.5 Flash API**를 레시피 추천에 사용한다.

### Rationale
- **무료 티어:** 분당 15 requests 무료
- **간단한 연동:** Fetch API로 바로 호출 가능
- **JSON 모드:** Structured output 강제
- **한국어 우수:** 한국 가정식 레시피 이해도 높음

### Fetch API 호출 예시
```javascript
// js/gemini.js
async function getRecipeRecommendations(ingredients) {
  const API_KEY = 'YOUR_GEMINI_API_KEY';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;
  
  const prompt = `
    당신은 한국 가정식 요리 전문가입니다.
    
    사용자 재료: ${ingredients.join(', ')}
    
    다음 JSON 형식으로 레시피 3개를 추천하세요:
    {
      "recipes": [
        {
          "name": "레시피명",
          "cookingTime": 15,
          "difficulty": "쉬움",
          "ingredients": [{"name": "당근", "amount": "2개"}],
          "steps": ["1단계", "2단계"]
        }
      ]
    }
  `;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }]
    })
  });
  
  const data = await response.json();
  return JSON.parse(data.candidates[0].content.parts[0].text);
}
```

### Alternatives Considered
1. **OpenAI GPT-4**
   - 장점: 최고 품질
   - 단점: 비용 ($0.01/1K tokens), 무료 티어 없음

---

## 7. Barcode API: Open Food Facts

### Decision
**Open Food Facts API**를 바코드 스캔에 사용한다.

### Rationale
- **완전 무료:** Unlimited requests
- **간단한 연동:** REST API, CORS 지원
- **영양 정보:** 제품 영양 성분 포함

### Fetch 호출 예시
```javascript
// js/barcode.js
async function lookupBarcode(barcode) {
  const url = `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`;
  
  const response = await fetch(url);
  const data = await response.json();
  
  if (data.status === 1) {
    return {
      name: data.product.product_name_ko || data.product.product_name,
      brand: data.product.brands,
      category: data.product.categories,
      image: data.product.image_url
    };
  } else {
    throw new Error('Barcode not found');
  }
}
```

---

## 8. Web Speech API for Voice Input

### Decision
**Web Speech API (SpeechRecognition)**를 음성 입력에 사용한다.

### Rationale
- **브라우저 내장:** 추가 라이브러리 불필요
- **완전 무료:** API 비용 없음
- **낮은 지연:** 200ms 이내 응답
- **간단한 구현:** 10줄 코드로 완성

### Implementation
```javascript
// js/voice.js
function startVoiceInput() {
  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  
  recognition.lang = 'ko-KR';
  recognition.continuous = false;
  recognition.interimResults = false;
  
  recognition.onresult = function(event) {
    const transcript = event.results[0][0].transcript;
    console.log('인식된 텍스트:', transcript);
    
    // "당근 3개 추가" → 파싱 후 재료 추가
    parseVoiceCommand(transcript);
  };
  
  recognition.onerror = function(event) {
    console.error('음성 인식 오류:', event.error);
    alert('음성 인식에 실패했습니다. 다시 시도해주세요.');
  };
  
  recognition.start();
}

function parseVoiceCommand(text) {
  // "당근 3개 추가" → { name: "당근", quantity: 3, unit: "개" }
  const match = text.match(/(.+)\s+(\d+)(개|g|ml|L)\s*추가/);
  
  if (match) {
    const ingredient = {
      name: match[1].trim(),
      quantity: parseInt(match[2]),
      unit: match[3]
    };
    addIngredient(ingredient);
  }
}
```

---

## 9. PWA Setup: Vanilla Service Worker

### Decision
**순수 Service Worker + manifest.json**으로 PWA를 구현한다.

### Rationale
- **빌드 도구 불필요:** Workbox 없이 직접 작성
- **완전한 제어:** 캐싱 전략을 자유롭게 커스터마이징
- **학습 기회:** Service Worker 동작 원리 이해

### manifest.json
```json
{
  "name": "Smart Homemate",
  "short_name": "Homemate",
  "description": "워킹맘을 위한 스마트 살림 관리 앱",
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
  '/css/style.css',
  '/js/firebase-config.js',
  '/js/ingredients.js',
  '/icons/icon-192.png'
];

// 설치 시 캐싱
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

// 네트워크 우선 전략
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .catch(() => caches.match(event.request))
  );
});
```

### index.html에서 등록
```html
<script>
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => console.log('Service Worker 등록 성공'))
      .catch(err => console.error('Service Worker 등록 실패:', err));
  }
</script>
```

---

## 10. QR/Barcode Scanner Library

### Decision
**html5-qrcode** 라이브러리를 사용한다.

### Rationale
- **CDN 지원:** npm 없이 `<script>` 태그로 로딩
- **크로스 브라우저:** iOS Safari, Android Chrome 모두 지원
- **간단한 API:** 5줄 코드로 스캔 시작

### CDN 로딩
```html
<script src="https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js"></script>

<div id="qr-reader" style="width: 100%;"></div>

<script>
  function startBarcodeScanner() {
    const html5QrCode = new Html5Qrcode("qr-reader");
    
    html5QrCode.start(
      { facingMode: "environment" }, // 후면 카메라
      {
        fps: 10,
        qrbox: { width: 250, height: 250 }
      },
      (decodedText) => {
        console.log('바코드:', decodedText);
        html5QrCode.stop();
        lookupBarcode(decodedText);
      }
    );
  }
</script>
```

---

## 11. LocalStorage + IndexedDB Hybrid

### Decision
**LocalStorage (설정) + IndexedDB (대용량 데이터)**를 함께 사용한다.

### Rationale
- **LocalStorage:** 간단한 설정값 (userId, 알림 ON/OFF)
- **IndexedDB:** 식재료/생필품 목록 (구조화된 대용량 데이터)

### LocalStorage 사용
```javascript
// 사용자 설정 저장
localStorage.setItem('userId', user.uid);
localStorage.setItem('notificationEnabled', 'true');

// 읽기
const userId = localStorage.getItem('userId');
```

### IndexedDB 사용 (Dexie.js CDN)
```html
<script src="https://unpkg.com/dexie@3.2.4/dist/dexie.min.js"></script>

<script>
  const db = new Dexie('homemate');
  
  db.version(1).stores({
    ingredients: 'id, userId, name, expiryDate',
    products: 'id, userId, name, nextPurchaseDate'
  });
  
  // 추가
  await db.ingredients.add({
    id: Date.now(),
    userId: userId,
    name: '당근',
    quantity: 3,
    expiryDate: new Date('2025-11-27')
  });
  
  // 조회
  const ingredients = await db.ingredients
    .where('userId').equals(userId)
    .toArray();
</script>
```

---

## 12. Deployment: Firebase Hosting

### Decision
**Firebase Hosting**으로 배포한다.

### Rationale
- **간단한 배포:** `firebase deploy` 한 줄
- **무료 SSL:** HTTPS 자동 적용
- **CDN 자동:** 전 세계 빠른 로딩
- **Firebase 통합:** Auth, Firestore와 동일 프로젝트

### 배포 방법
```bash
# Firebase CLI 설치
npm install -g firebase-tools

# 로그인
firebase login

# 프로젝트 초기화
firebase init hosting

# 배포
firebase deploy --only hosting
```

### firebase.json
```json
{
  "hosting": {
    "public": ".",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

---

## 13. Mobile Responsiveness: CSS Media Queries

### Decision
**CSS Media Queries + Flexbox/Grid**로 모바일 반응형을 구현한다.

### Rationale
- **표준 기술:** 추가 라이브러리 불필요
- **완전한 제어:** 브레이크포인트 자유 설정
- **성능 우수:** CSS만으로 동작

### 모바일 우선 설계
```css
/* 기본 (모바일) */
.ingredient-card {
  width: 100%;
  padding: 16px;
  font-size: 16px;
}

/* 태블릿 (768px 이상) */
@media (min-width: 768px) {
  .ingredient-card {
    width: 48%;
    padding: 20px;
  }
}

/* 데스크탑 (1024px 이상) */
@media (min-width: 1024px) {
  .ingredient-card {
    width: 32%;
    padding: 24px;
  }
}

/* 큰 버튼 (터치 친화적) */
.btn {
  min-height: 48px;
  min-width: 48px;
  font-size: 16px;
}
```

---

## 14. Error Handling Strategy

### Decision
**Try-Catch + 사용자 친화적 알림**으로 에러를 처리한다.

### Rationale
- **사용자 경험:** 기술적 에러 대신 이해하기 쉬운 메시지
- **디버깅:** 콘솔에 상세 에러 로그
- **복구 가능:** 재시도 옵션 제공

### Implementation
```javascript
// js/utils.js
async function safeAsync(asyncFn, errorMessage) {
  try {
    return await asyncFn();
  } catch (error) {
    console.error('Error:', error);
    alert(errorMessage || '오류가 발생했습니다. 다시 시도해주세요.');
    return null;
  }
}

// 사용 예시
const ingredient = await safeAsync(
  () => addIngredientToFirestore(data),
  '식재료 추가에 실패했습니다. 네트워크를 확인해주세요.'
);
```

---

## 15. Development Workflow

### Decision
**Live Server (VS Code) + Chrome DevTools**로 개발한다.

### Rationale
- **즉시 반영:** 파일 저장 시 자동 새로고침
- **설정 불필요:** VS Code 확장만 설치
- **디버깅 쉬움:** Sources 탭에서 직접 코드 확인

### VS Code 확장
```
1. Live Server (Ritwick Dey)
   - HTML 파일에서 우클릭 → "Open with Live Server"
   - http://localhost:5500 자동 실행

2. HTML CSS Support
3. JavaScript (ES6) code snippets
```

### Chrome DevTools 활용
```
F12 → 개발자 도구 열기

주요 탭:
- Elements: HTML/CSS 실시간 수정
- Console: JavaScript 에러 확인, 변수 출력
- Network: API 호출 모니터링
- Application: LocalStorage, IndexedDB, Service Worker 확인
```

---

## Summary of Key Decisions

| Category | Decision | Reason |
|----------|----------|--------|
| Frontend | HTML + Vanilla JS | 바이브 코딩 친화적, 빌드 불필요 |
| CSS | Pure CSS + Variables | 라이브러리 없이 완전 제어 |
| State | Global JS Object | 단순, 직관적, 디버깅 쉬움 |
| Backend | Firebase (CDN) | 올인원 BaaS, 간단한 설정 |
| AI API | Gemini 1.5 Flash | 무료, Fetch API로 호출 |
| Barcode | Open Food Facts | 무료 무제한, REST API |
| Voice | Web Speech API | 브라우저 내장, 무료 |
| PWA | Vanilla Service Worker | 빌드 도구 불필요, 완전 제어 |
| Scanner | html5-qrcode (CDN) | CDN 지원, 크로스 브라우저 |
| Storage | LocalStorage + IndexedDB | 설정/데이터 분리 |
| Deployment | Firebase Hosting | 간단한 배포, 무료 SSL |
| Mobile | CSS Media Queries | 표준 기술, 성능 우수 |
| Dev Tool | Live Server + DevTools | 즉시 반영, 설정 불필요 |

---

## Next Steps

1. **Phase 1: Design & Contracts**
   - Create `data-model.md` (6 entities)
   - Define API patterns (Firebase Firestore CRUD)
   - Write manual test scenarios
   
2. **Phase 2: Task Planning**
   - Generate 117 tasks from plan.md
   - Focus on HTML file structure first
   - JavaScript modules second

3. **Phase 3+: Implementation**
   - Week 1: Auth system (login.html, signup.html)
   - Week 2-3: Ingredient/Product management
   - Week 4-5: Recipe/Mealkit recommendation
   - Week 6: Meal planning + Shopping list
   - Week 7: PWA optimization + deployment

---

**Status: ✅ RESEARCH COMPLETE**  
**All technical decisions for HTML + Vanilla JS stack documented.**