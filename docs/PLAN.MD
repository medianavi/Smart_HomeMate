# Development Plan: Smart Homemate MVP
**Feature Branch:** 001-homemate-mvp  
**Created:** 2025-11-20  
**Status:** Planning

---

## Project Overview

**Service Name:** Smart Homemate  
**Target Users:** 워킹맘 (Working Mothers)  
**Core Value:** 냉장고/생필품 통합 관리 + AI 레시피/밀키트 추천 + 스마트 장보기

**MVP Scope:**
- 식재료 관리 (검색/음성/템플릿 입력, 유통기한 알림)
- 생필품 관리 (바코드 스캔, 재구매 예측 알림)
- 레시피 추천 (냉장고 재료 기반 100% 가능 레시피)
- 밀키트 추천 (아이 정보 기반 필터링)
- 통합 장보기 리스트 (주간 식단 계획 → 자동 장보기 리스트)

---

## Technical Architecture

### Tech Stack

**Frontend:**
- HTML5 + CSS3 + Vanilla JavaScript (ES6+)
- CSS Variables (테마 색상 관리)
- CSS Flexbox/Grid (레이아웃)
- No build tools (npm/webpack 불필요)

**Backend & Services:**
- Firebase Authentication (CDN - 이메일/비밀번호 인증)
- Firebase Firestore (CDN - 실시간 데이터베이스)
- Firebase Cloud Messaging (CDN - 푸시 알림)
- Firebase Hosting (정적 사이트 배포)

**AI & APIs:**
- Google Gemini 1.5 Flash API (레시피 추천, Fetch API)
- Open Food Facts API (바코드 제품 정보, 무료)
- 제휴 플랫폼 딥링크 (마켓컬리, 쿠팡, 오아시스)

**Libraries (CDN):**
- html5-qrcode (바코드 스캔)
- Dexie.js (IndexedDB wrapper)
- Web Speech API (브라우저 내장)

**Development Tools:**
- VS Code + Live Server
- Chrome DevTools
- GitHub (버전 관리)
- Firebase Hosting (배포)

---

### System Architecture
```
┌─────────────────────────────────────────────────────────┐
│              PWA Frontend (HTML + Vanilla JS)            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐ │
│  │ 식재료    │ │ 생필품    │ │ 레시피    │ │ 장보기     │ │
│  │ 관리      │ │ 관리      │ │ 추천      │ │ 리스트     │ │
│  └──────────┘ └──────────┘ └──────────┘ └───────────┘ │
└─────────────────────────────────────────────────────────┘
                          ↕
┌─────────────────────────────────────────────────────────┐
│                 Firebase Services Layer                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐ │
│  │ Auth     │ │ Firestore│ │ Storage  │ │ FCM       │ │
│  │ (CDN)    │ │ (CDN)    │ │ (CDN)    │ │ (CDN)     │ │
│  └──────────┘ └──────────┘ └──────────┘ └───────────┘ │
└─────────────────────────────────────────────────────────┘
                          ↕
┌─────────────────────────────────────────────────────────┐
│                   External APIs                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐               │
│  │ Gemini   │ │ Open Food│ │ 제휴      │               │
│  │ 1.5 Flash│ │ Facts    │ │ 딥링크    │               │
│  └──────────┘ └──────────┘ └──────────┘               │
└─────────────────────────────────────────────────────────┘
```

---

### Project Structure
```
smart-homemate/
├── index.html                 # 메인 페이지 (대시보드)
├── login.html                 # 로그인 페이지
├── signup.html                # 회원가입 페이지
├── ingredients.html           # 식재료 관리
├── products.html              # 생필품 관리
├── recipes.html               # 레시피 추천
├── mealkits.html              # 밀키트 추천
├── meal-plan.html             # 주간 식단 계획
├── shopping-list.html         # 장보기 리스트
├── settings.html              # 설정 페이지
│
├── css/
│   ├── variables.css          # CSS 변수 (색상, 간격)
│   ├── common.css             # 공통 스타일
│   ├── components.css         # 컴포넌트 스타일
│   └── mobile.css             # 모바일 반응형
│
├── js/
│   ├── config/
│   │   └── firebase-config.js # Firebase 설정
│   │
│   ├── services/
│   │   ├── auth.service.js    # 인증 관련
│   │   ├── ingredient.service.js
│   │   ├── product.service.js
│   │   ├── recipe.service.js
│   │   ├── mealkit.service.js
│   │   ├── shoppingList.service.js
│   │   ├── gemini.service.js  # Gemini API
│   │   └── barcode.service.js # 바코드 스캔
│   │
│   ├── utils/
│   │   ├── state.js           # 전역 상태 관리
│   │   ├── dom.js             # DOM 조작 헬퍼
│   │   ├── date.js            # 날짜 유틸리티
│   │   ├── voice.js           # 음성 인식
│   │   └── storage.js         # LocalStorage/IndexedDB
│   │
│   └── pages/
│       ├── login.js           # 로그인 페이지 로직
│       ├── ingredients.js     # 식재료 페이지 로직
│       ├── products.js        # 생필품 페이지 로직
│       ├── recipes.js         # 레시피 페이지 로직
│       ├── mealkits.js        # 밀키트 페이지 로직
│       ├── meal-plan.js       # 식단 계획 로직
│       └── shopping-list.js   # 장보기 리스트 로직
│
├── manifest.json              # PWA manifest
├── sw.js                      # Service Worker
├── firebase.json              # Firebase Hosting 설정
├── firestore.rules            # Firestore Security Rules
├── .gitignore
└── README.md
```

---

### Data Models

#### User Collection
```javascript
{
  uid: string,
  email: string,
  createdAt: timestamp,
  childInfo: {
    age: number,
    allergies: string[],
    preferences: {
      spicy: boolean
    }
  },
  frequentIngredients: string[], // 최대 20개
  settings: {
    notificationEnabled: boolean,
    expiryAlerts: boolean,
    repurchaseAlerts: boolean
  }
}
```

#### Ingredients Collection
```javascript
{
  userId: string,
  name: string,
  quantity: number,
  unit: string, // '개', 'g', 'L'
  storage: string, // '냉장실', '냉동실', '상온'
  category: string, // '채소', '육류', '유제품'
  registeredAt: timestamp,
  expiryDate: timestamp,
  status: string // 'fresh', 'expiring', 'expired'
}
```

#### Products Collection (생필품)
```javascript
{
  userId: string,
  barcode: string,
  name: string,
  brand: string,
  quantity: number,
  category: string, // '욕실', '주방', '청소', '유아'
  registeredAt: timestamp,
  avgUsageCycle: number, // AI 학습값 (일)
  nextPurchaseDate: timestamp
}
```

#### Recipes Collection
```javascript
{
  recipeId: string,
  name: string,
  ingredients: [
    { name: string, quantity: number, unit: string }
  ],
  cookingTime: number, // 분
  difficulty: string, // 'easy', 'medium', 'hard'
  childFriendly: {
    minAge: number,
    allergens: string[]
  },
  steps: string[],
  thumbnailUrl: string
}
```

#### Mealkits Collection
```javascript
{
  mealkitId: string,
  name: string,
  platform: string, // '마켓컬리', '쿠팡', '오아시스'
  price: number,
  cookingTime: number,
  difficulty: string,
  nutrition: {
    protein: number,
    vegetables: number,
    carbs: number
  },
  childFriendly: {
    minAge: number,
    allergens: string[]
  },
  deeplink: string,
  rating: number,
  reviews: string[]
}
```

#### ShoppingLists Collection
```javascript
{
  userId: string,
  createdAt: timestamp,
  weeklyMenu: {
    monday: { type: string, itemId: string },
    tuesday: { type: string, itemId: string }
    // ...
  },
  ingredientsList: [
    { name: string, quantity: number, checked: boolean }
  ],
  mealkitsList: [
    { mealkitId: string, checked: boolean }
  ],
  productsList: [
    { productId: string, checked: boolean }
  ],
  totalEstimatedPrice: number,
  status: string // 'draft', 'completed', 'purchased'
}
```

---

## Development Phases

### Phase 1: 기본 인프라 구축 (Week 1)

**목표:** 프로젝트 초기 설정 + Firebase 연동 + 인증 시스템

**Tasks:**
- [ ] 1.1 프로젝트 구조 생성
  - HTML 파일 생성 (index, login, signup)
  - CSS/JS 폴더 구조 설정
  - .gitignore 설정
  
- [ ] 1.2 Firebase 설정
  - Firebase 프로젝트 생성 (Console)
  - Authentication 활성화 (이메일/비밀번호)
  - Firestore 데이터베이스 생성
  - Firebase SDK CDN 추가
  
- [ ] 1.3 CSS 기본 설정
  - variables.css (색상, 간격 변수 정의)
  - common.css (리셋, 타이포그래피, 공통 컴포넌트)
  - mobile.css (반응형 미디어 쿼리)
  
- [ ] 1.4 인증 시스템 구현
  - login.html + login.js (로그인 폼, Firebase Auth)
  - signup.html + signup.js (회원가입)
  - auth.service.js (signIn, signUp, signOut 함수)
  - 로그인 상태 확인 (onAuthStateChanged)

**Acceptance Criteria:**
- 사용자가 이메일로 회원가입/로그인 가능
- 로그인 상태가 페이지 새로고침 후에도 유지됨
- Firebase Console에서 사용자 생성 확인 가능

---

### Phase 2: 식재료 관리 (Week 2)

**목표:** 식재료 등록/조회/수정/삭제 + 유통기한 알림

**Tasks:**
- [ ] 2.1 식재료 입력 UI (ingredients.html)
  - 검색 input + 자동완성 datalist
  - 자주 쓰는 재료 템플릿 (20개 버튼)
  - 수량/단위 선택 드롭다운
  - 저장 위치 라디오 버튼 (냉장/냉동/상온)
  - 유통기한 date input
  
- [ ] 2.2 Firestore CRUD (ingredient.service.js)
  - `addIngredient(userId, data)` 함수
  - `getIngredients(userId, filters)` 함수
  - `updateIngredient(ingredientId, data)` 함수
  - `deleteIngredient(ingredientId)` 함수
  
- [ ] 2.3 식재료 목록 렌더링 (ingredients.js)
  - 카테고리별 필터 탭
  - 저장 위치별 탭 (냉장실/냉동실/상온)
  - 유통기한 순 정렬
  - 상태별 색상 표시 (CSS class)
  
- [ ] 2.4 유통기한 알림 시스템
  - Firebase Cloud Function: checkExpiryDates (매일 9시)
  - FCM 푸시 알림 전송 (D-3, D-1, 당일)
  - 알림 권한 요청 (Notification API)

**Acceptance Criteria:**
- AS-001 통과: 식재료 등록 시 목록에 표시됨
- AS-003 통과: 유통기한 D-3에 알림 수신
- 유통기한 지난 재료는 빨간색 표시

---

### Phase 3: 생필품 관리 (Week 3)

**목표:** 바코드 스캔 + 재구매 예측 알림

**Tasks:**
- [ ] 3.1 바코드 스캔 기능 (products.html)
  - html5-qrcode CDN 추가
  - 카메라 권한 요청
  - 스캔 버튼 + 카메라 뷰
  
- [ ] 3.2 Barcode Lookup API 연동 (barcode.service.js)
  - Open Food Facts API 호출 (Fetch)
  - `lookupBarcode(barcode)` 함수
  - 제품명/브랜드 자동 매핑
  
- [ ] 3.3 생필품 목록 화면
  - 카테고리별 탭 (욕실/주방/청소/유아)
  - 재고 게이지 바 HTML/CSS (`<div class="gauge">`)
  - 다음 구매 예정일 표시
  
- [ ] 3.4 재구매 예측 로직
  - Firebase Cloud Function: calculateUsageCycle (주간)
  - 평균 구매 주기 계산 (첫 등록 ~ 마지막 등록 간격)
  - checkRepurchaseAlerts (매일) - D-3 알림

**Acceptance Criteria:**
- AS-002 통과: 바코드 스캔으로 생필품 자동 등록
- AS-008 통과: 재구매 D-3에 알림 수신
- EC-002 통과: 바코드 인식 실패 시 수동 입력

---

### Phase 4: 레시피 추천 (Week 4)

**목표:** 냉장고 재료 기반 레시피 추천

**Tasks:**
- [ ] 4.1 레시피 데이터베이스 구축
  - recipes.json 파일 생성 (100개 레시피)
  - Firestore `recipes` 컬렉션에 import
  - 카테고리/난이도/조리시간 메타데이터
  
- [ ] 4.2 레시피 매칭 로직 (recipe.service.js)
  - `matchRecipes(userIngredients)` 함수
  - 100% 가능 레시피 필터 (모든 재료 보유)
  - 재료 1-2개 부족 레시피 필터
  
- [ ] 4.3 아이 정보 필터링
  - settings.html - 아이 정보 입력 폼
  - `filterChildFriendly(recipes, childInfo)` 함수
  - 알레르기/나이 기반 자동 제외
  
- [ ] 4.4 레시피 추천 UI (recipes.html)
  - [🍳 직접 요리할게요] 버튼
  - "지금 바로 만들 수 있어요" 섹션
  - "재료 조금만 더!" 섹션
  - 레시피 상세 모달 (재료, 조리 단계)

**Acceptance Criteria:**
- AS-004 통과: 100% 가능 레시피만 표시
- FR-022 통과: 유통기한 임박 재료 활용 레시피 우선
- EC-003 통과: 레시피 없을 때 안내 메시지

---

### Phase 5: 밀키트 추천 (Week 5)

**목표:** 아이 맞춤 밀키트 추천 + 제휴 연동

**Tasks:**
- [ ] 5.1 밀키트 데이터베이스
  - mealkits.json 파일 생성 (50개)
  - Firestore `mealkits` 컬렉션에 import
  - 영양 정보/알레르기 정보 포함
  
- [ ] 5.2 밀키트 필터링 (mealkits.html)
  - 조리시간 필터 버튼 (10/15/20/30분+)
  - 난이도 필터 (초간단/보통/정성)
  - 평점 순 정렬
  
- [ ] 5.3 하이브리드 제안 (mealkit.service.js)
  - `calculateSavings(mealkit, ingredients)` 함수
  - 냉장고 재료 조합 가능 여부 체크
  - "💡 절약 Tip" 뱃지 표시
  
- [ ] 5.4 제휴 딥링크
  - [구매하기] 버튼 onclick 이벤트
  - `window.open(deeplink, '_blank')`
  - Firebase Analytics 클릭 이벤트 로깅

**Acceptance Criteria:**
- AS-005 통과: 아이 알레르기 필터링
- AS-006 통과: 절약 Tip 표시
- FR-030 통과: 워킹맘 후기 표시

---

### Phase 6: 통합 장보기 리스트 (Week 6)

**목표:** 주간 식단 계획 → 자동 장보기 리스트 생성

**Tasks:**
- [ ] 6.1 주간 식단 계획 UI (meal-plan.html)
  - 요일별 메뉴 선택 (월~일)
  - [레시피] [밀키트] [외식] 라디오 버튼
  - 선택된 메뉴 미리보기 테이블
  
- [ ] 6.2 장보기 리스트 생성 (shoppingList.service.js)
  - `generateShoppingList(weeklyMenu)` 함수
  - 레시피 필요 재료 추출
  - 냉장고 재료 자동 차감
  - 재구매 알림 생필품 자동 추가
  
- [ ] 6.3 장보기 리스트 UI (shopping-list.html)
  - [식재료] [밀키트] [생필품] 섹션 구분
  - 체크박스/삭제/수정 버튼
  - 총 예상 금액 계산 및 표시
  
- [ ] 6.4 최적 배송 제안
  - 플랫폼별 가격 비교 로직
  - [한번에 주문하기] 버튼 → 제휴 사이트

**Acceptance Criteria:**
- AS-007 통과: 자동 리스트 생성 (냉장고 재료 차감)
- FR-038 통과: 최적 배송 제안
- EC-005 통과: 오프라인에서도 리스트 생성 가능

---

### Phase 7: PWA 최적화 + 배포 (Week 7)

**목표:** 오프라인 지원 + 푸시 알림 + 배포

**Tasks:**
- [ ] 7.1 PWA 설정
  - manifest.json 생성 (앱 이름, 아이콘, 테마)
  - icons 폴더 (192x192, 512x512 이미지)
  - `<link rel="manifest">`
  
- [ ] 7.2 Service Worker (sw.js)
  - 정적 파일 캐싱 (HTML, CSS, JS)
  - 네트워크 우선 전략 (API 요청)
  - 오프라인 폴백 페이지
  
- [ ] 7.3 오프라인 지원
  - IndexedDB (Dexie.js CDN) - 식재료/생필품 저장
  - 온라인 복구 시 Firestore 동기화
  - "인터넷 연결 필요" 안내 UI
  
- [ ] 7.4 푸시 알림 설정
  - FCM 설정 (firebase-messaging-sw.js)
  - 알림 권한 요청 (Notification.requestPermission)
  - 백그라운드 알림 테스트
  
- [ ] 7.5 배포
  - Firebase Hosting 초기화 (`firebase init hosting`)
  - `firebase deploy --only hosting`
  - 성능 최적화 (Lighthouse 90+ 목표)

**Acceptance Criteria:**
- FR-044 통과: PWA 홈 화면 설치 가능
- FR-046 통과: 오프라인 조회 가능
- NFR-001~003 통과: 성능 기준 충족

---

## Testing Strategy

### Manual Testing
- **Browser DevTools Console:** JavaScript 에러 확인
- **Network Tab:** API 호출 모니터링
- **Application Tab:** LocalStorage, IndexedDB, Service Worker 상태
- **Device Toolbar (F12):** 모바일 반응형 테스트

### Manual Testing Checklist
- [ ] 모든 Acceptance Scenarios (AS-001 ~ AS-008) 수동 테스트
- [ ] 모든 Edge Cases (EC-001 ~ EC-007) 처리 확인
- [ ] Chrome, Safari, Samsung Internet 크로스 브라우저
- [ ] iOS Safari, Android Chrome 실제 기기 테스트
- [ ] PWA 설치 및 오프라인 동작 확인
- [ ] 푸시 알림 수신 확인

---

## API Integration Plan

### Google Gemini API
**Purpose:** 레시피 추천

**Implementation (Fetch API):**
```javascript
// js/services/gemini.service.js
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
  const text = data.candidates[0].content.parts[0].text;
  return JSON.parse(text.replace(/```json\n?/g, '').replace(/```\n?/g, ''));
}
```

**Rate Limits:** 15 requests/min (Free tier)

---

### Open Food Facts API
**Purpose:** 바코드 스캔

**Implementation:**
```javascript
// js/services/barcode.service.js
async function lookupBarcode(barcode) {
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

### 제휴 플랫폼 딥링크

```javascript
// js/utils/deeplink.js
const affiliateLinks = {
  marketKurly: (productId) => 
    `https://www.kurly.com/goods/${productId}?utm_source=homemate`,
  
  coupang: (productId, vendorItemId) => 
    `https://www.coupang.com/vp/products/${productId}?vendorItemId=${vendorItemId}&utm_source=homemate`,
  
  oasis: (productId) => 
    `https://www.oasis.co.kr/product/${productId}?ref=homemate`
};

function openAffiliate(platform, productId, vendorItemId = null) {
  const url = affiliateLinks[platform](productId, vendorItemId);
  window.open(url, '_blank');
  
  // Firebase Analytics 로깅
  logEvent('affiliate_click', {
    platform: platform,
    product_id: productId
  });
}
```

---

## Security Considerations

### Firebase Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 사용자는 자신의 데이터만 접근 가능
    match /ingredients/{ingredientId} {
      allow read, write: if request.auth != null 
                         && request.auth.uid == resource.data.userId;
    }
    
    match /products/{productId} {
      allow read, write: if request.auth != null 
                         && request.auth.uid == resource.data.userId;
    }
    
    match /shoppingLists/{listId} {
      allow read, write: if request.auth != null 
                         && request.auth.uid == resource.data.userId;
    }
    
    // 레시피/밀키트는 모든 인증 사용자 읽기 가능
    match /recipes/{recipeId} {
      allow read: if request.auth != null;
      allow write: if false; // Admin only
    }
    
    match /mealkits/{mealkitId} {
      allow read: if request.auth != null;
      allow write: if false;
    }
  }
}
```

### API Key Management
- Firebase config는 별도 파일로 분리 (firebase-config.js)
- .gitignore에 추가하여 API 키 보호
- Firebase Hosting 환경 변수 사용 (배포 시)

---

## Performance Optimization

### CSS Optimization
```css
/* Critical CSS를 <head>에 인라인 */
<style>
  /* 최소한의 초기 렌더링 스타일 */
  body { margin: 0; font-family: sans-serif; }
  .loading { text-align: center; padding: 50px; }
</style>

/* 나머지 CSS는 별도 파일 로드 */
<link rel="stylesheet" href="/css/common.css">
```

### JavaScript Optimization
```javascript
// Defer 속성으로 HTML 파싱 차단 방지
<script src="/js/services/auth.service.js" defer></script>

// 큰 라이브러리는 필요할 때만 로드
<script>
  async function loadBarcodeScanner() {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js';
    document.head.appendChild(script);
  }
</script>
```

### Image Optimization
- 썸네일: WebP 포맷, 최대 300x300px
- `loading="lazy"` 속성 사용

---

## Monitoring & Analytics

### Firebase Analytics Events
```javascript
// 주요 이벤트 트래킹
logEvent(analytics, 'ingredient_added', { category: '채소' });
logEvent(analytics, 'product_scanned', { barcode: '1234567890' });
logEvent(analytics, 'recipe_viewed', { recipe_id: 'abc123' });
logEvent(analytics, 'mealkit_clicked', { platform: 'marketKurly' });
logEvent(analytics, 'shopping_list_generated', { items_count: 15 });
```

---

## Deployment Checklist

- [ ] Firebase 프로젝트 설정 완료
- [ ] Firestore Security Rules 배포
- [ ] Firestore Indexes 생성
- [ ] manifest.json 검증 (Lighthouse PWA 체크)
- [ ] Service Worker 테스트 (오프라인 동작)
- [ ] 모든 API 키 환경 변수 설정
- [ ] Lighthouse 성능 테스트 (90+ 목표)
- [ ] 크로스 브라우저 테스트
- [ ] 모바일 기기 실제 테스트
- [ ] `firebase deploy --only hosting`

---

## Success Metrics (MVP)

### Quantitative Metrics
- 회원가입 사용자 수: 50명 (첫 달 목표)
- DAU (Daily Active Users): 20명
- 평균 세션 시간: 5분 이상
- 레시피 추천 클릭률: 30% 이상
- 제휴 링크 클릭률: 10% 이상

### Qualitative Metrics
- 사용자 만족도 설문: 4.0/5.0 이상
- PWA 설치율: 50% 이상
- 주간 식단 계획 사용률: 30% 이상

---

## Risk Management

### Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Gemini API 응답 속도 느림 | High | Medium | 로딩 UI + 타임아웃 처리 |
| 바코드 API 한국 제품 부족 | High | High | 수동 입력 옵션 + 사용자 제보 |
| Firebase 비용 초과 | Medium | Low | Firestore 쿼리 최적화 |
| PWA 설치 실패 (iOS) | Medium | Medium | 설치 가이드 제공 |

### Business Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| 제휴 플랫폼 정책 변경 | High | Low | 여러 플랫폼 분산 연동 |
| 사용자 프라이버시 우려 | High | Low | 투명한 데이터 정책 명시 |
| 레시피 저작권 문제 | Medium | Low | 공개 레시피만 사용 + 출처 표기 |

---

## Future Enhancements (Post-MVP)

### Phase 2 Features
- 가족 공유 기능 (멀티 유저)
- 실시간 동기화
- 냉장고 사진 촬영 → AI 자동 인식
- 영양 분석 대시보드
- 주간/월간 지출 리포트

### Phase 3 Features
- 커뮤니티 기능 (워킹맘 포럼)
- 레시피 공유/평가
- 밀키트 비교 기능
- 구독 서비스 (프리미엄 레시피)

---

**Status: ✅ READY FOR DEVELOPMENT**