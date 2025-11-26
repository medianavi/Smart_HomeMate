# Smart Homemate 🏠

워킹맘을 위한 통합 살림 관리 앱 - 냉장고/생필품 관리, 레시피/밀키트 추천, 스마트 장보기

## 📝 프로젝트 개요

Smart Homemate는 바쁜 워킹맘들을 위한 스마트한 살림 관리 도우미입니다.
- 🥬 냉장고 식재료 관리 및 유통기한 알림
- 🧴 생필품 관리 및 재구매 시기 예측
- 🍳 냉장고 재료 기반 레시피 추천
- 🍱 아이 맞춤 밀키트 추천
- 📅 주간 식단 계획 및 자동 장보기 리스트 생성

## 🛠 기술 스택

### Frontend
- **HTML5 + CSS3 + Vanilla JavaScript** (ES6+)
- **PWA** (Progressive Web App)
- No build tools - 순수 웹 기술 사용

### Backend & Services
- **Firebase Authentication** - 이메일/비밀번호 인증
- **Firebase Firestore** - 실시간 데이터베이스
- **Firebase Cloud Functions** - 서버리스 함수
- **Firebase Cloud Messaging** - 푸시 알림
- **Firebase Hosting** - 정적 사이트 배포

### APIs
- **Open Food Facts API** - 바코드 제품 정보
- **Web Speech API** - 음성 입력
- **html5-qrcode** - 바코드 스캔

## 📦 프로젝트 구조

```
smart-homemate/
├── index.html              # 메인 대시보드
├── login.html             # 로그인
├── signup.html            # 회원가입
├── ingredients.html       # 식재료 관리
├── products.html          # 생필품 관리
├── recipes.html           # 레시피 추천
├── mealkits.html          # 밀키트 추천
├── meal-plan.html         # 주간 식단 계획
├── shopping-list.html     # 장보기 리스트
├── settings.html          # 설정
├── css/
│   ├── variables.css      # CSS 변수
│   ├── common.css         # 공통 스타일
│   └── mobile.css         # 반응형 디자인
├── js/
│   ├── config/
│   │   └── firebase-config.js
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── ingredient.service.js
│   │   ├── product.service.js
│   │   ├── recipe.service.js
│   │   ├── mealkit.service.js
│   │   ├── barcode.service.js
│   │   └── shoppingList.service.js
│   ├── utils/
│   │   ├── state.js
│   │   ├── date.js
│   │   ├── voice.js
│   │   └── notifications.js
│   └── pages/
│       ├── login.js
│       ├── signup.js
│       ├── ingredients.js
│       ├── products.js
│       ├── recipes.js
│       ├── mealkits.js
│       ├── meal-plan.js
│       ├── shopping-list.js
│       └── settings.js
├── data/
│   ├── recipes.json       # 레시피 데이터 (10개)
│   └── mealkits.json      # 밀키트 데이터 (10개)
├── functions/             # Cloud Functions
│   └── src/
│       ├── index.js
│       ├── checkExpiryDates.js
│       ├── checkRepurchaseAlerts.js
│       └── calculateUsageCycle.js
├── sw.js                  # Service Worker
├── manifest.json          # PWA Manifest
├── firestore.rules        # Firestore Security Rules
├── firestore.indexes.json # Firestore Indexes
└── firebase.json          # Firebase Configuration
```

## 🚀 시작하기

### 1. Firebase 프로젝트 생성

1. [Firebase Console](https://console.firebase.google.com/)에서 새 프로젝트 생성
2. Authentication 활성화 (이메일/비밀번호 방식)
3. Firestore 데이터베이스 생성 (테스트 모드로 시작)
4. Cloud Messaging 활성화 (푸시 알림용)

### 2. Firebase 설정

`js/config/firebase-config.js` 파일을 열고 Firebase 설정값을 입력:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};
```

`firebase-messaging-sw.js` 파일도 동일하게 설정 업데이트

### 3. 로컬 개발 서버 실행

VS Code Live Server 사용 권장:

1. VS Code 설치
2. Live Server 확장 설치
3. `index.html` 우클릭 → "Open with Live Server"

또는 Python 간단 서버:

```bash
python -m http.server 8000
```

브라우저에서 `http://localhost:8000` 접속

### 4. Firestore Security Rules 배포

```bash
firebase deploy --only firestore:rules
```

### 5. Cloud Functions 배포 (선택사항)

```bash
cd functions
npm install
firebase deploy --only functions
```

## 📱 주요 기능

### 1. 식재료 관리
- ✅ 검색/음성/템플릿으로 빠른 등록
- ✅ 유통기한 자동 알림 (D-3, D-1, 당일)
- ✅ 냉장실/냉동실/상온 구분 관리
- ✅ 카테고리별 필터링

### 2. 생필품 관리
- ✅ 바코드 스캔으로 자동 등록
- ✅ AI 기반 재구매 시기 예측
- ✅ 재고 게이지 바 시각화

### 3. 레시피 추천
- ✅ 냉장고 재료 기반 100% 매칭 레시피
- ✅ 유통기한 임박 재료 우선 추천
- ✅ 아이 정보 기반 필터링
- ✅ 조리시간/난이도 필터

### 4. 밀키트 추천
- ✅ 아이 나이/알레르기 필터링
- ✅ 냉장고 재료 조합 절약 Tip
- ✅ 플랫폼별 제휴 링크 연동
- ✅ 영양 정보 시각화

### 5. 주간 식단 + 장보기
- ✅ 월~일 식단 계획
- ✅ 레시피/밀키트/외식 선택
- ✅ 자동 장보기 리스트 생성
- ✅ 냉장고 재료 자동 차감
- ✅ 최적 플랫폼 추천

## 🔒 보안

### Firestore Security Rules
- 사용자는 자신의 데이터만 읽기/쓰기 가능
- 레시피/밀키트는 모든 인증 사용자 읽기 가능
- 쓰기는 Admin만 가능 (Firebase Console)

### API 키 관리
- `.gitignore`에 환경 변수 파일 추가
- Firebase Hosting 환경 변수 사용 권장

## 📊 데이터 구조

### Ingredients Collection
```javascript
{
  userId: string,
  name: string,
  quantity: number,
  unit: string,
  storage: '냉장실' | '냉동실' | '상온',
  category: string,
  expiryDate: Timestamp,
  registeredAt: Timestamp,
  status: 'fresh' | 'expiring' | 'expired'
}
```

### Products Collection
```javascript
{
  userId: string,
  barcode: string,
  name: string,
  brand: string,
  category: string,
  registeredAt: Timestamp,
  avgUsageCycle: number,
  nextPurchaseDate: Timestamp
}
```

## 🔔 알림 시스템

### 유통기한 알림
- Cloud Function이 매일 오전 9시(KST)에 체크
- D-3, D-1, 당일 푸시 알림 발송

### 재구매 알림
- Cloud Function이 매일 오전 9시(KST)에 체크
- AI 예측 기반 D-3 알림 발송

## 🌐 배포

### Firebase Hosting 배포

1. Firebase CLI 설치:
```bash
npm install -g firebase-tools
```

2. Firebase 로그인:
```bash
firebase login
```

3. 프로젝트 초기화:
```bash
firebase init hosting
```

4. 배포:
```bash
firebase deploy --only hosting
```

## 📈 향후 계획 (Phase 2)

- [ ] 가족 공유 기능 (멀티 유저)
- [ ] 냉장고 사진 촬영 → AI 자동 인식
- [ ] 영양 분석 대시보드
- [ ] 주간/월간 지출 리포트
- [ ] 커뮤니티 기능 (레시피 공유)

## 📄 라이선스

MIT License

## 👨‍💻 개발자

Smart Homemate Team

## 🙏 감사의 말

- Firebase for amazing backend services
- Open Food Facts for barcode API
- html5-qrcode library for barcode scanning

---

**Made with ❤️ for Working Moms**
