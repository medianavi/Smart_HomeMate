# Smart Homemate 빠른 시작 가이드

## 🚀 5분 안에 로컬에서 실행하기

### 준비물
- 모던 웹 브라우저 (Chrome, Edge, Firefox 등)
- 코드 에디터 (VS Code 권장)
- Firebase 계정 (무료)

---

## Step 1: Firebase 프로젝트 생성 (3분)

### 1.1 Firebase Console
1. https://console.firebase.google.com/ 접속
2. **프로젝트 추가** 클릭
3. 프로젝트 이름 입력: `smart-homemate-dev`
4. **계속** → **프로젝트 만들기**

### 1.2 웹 앱 추가
1. 프로젝트 개요 화면에서 **`</>`** (웹) 아이콘 클릭
2. 앱 닉네임: `Smart Homemate Dev`
3. **앱 등록** 클릭
4. **SDK 설정 및 구성** 화면에서 `firebaseConfig` 객체 **복사**

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyAcnF26b9SHPdBB5zCpO5wAo-6wM6WMSIE",
  authDomain: "smart-homemate.firebaseapp.com",
  projectId: "smart-homemate",
  storageBucket: "smart-homemate.firebasestorage.app",
  messagingSenderId: "277665648658",
  appId: "1:277665648658:web:ad240db3a72d91ff7948cb",
  measurementId: "G-1DXE4PS1BH"
};
```

### 1.3 Authentication 활성화
1. 좌측 메뉴 → **Authentication** → **시작하기**
2. **Sign-in method** 탭
3. **이메일/비밀번호** 클릭 → **사용 설정** → **저장**

### 1.4 Firestore Database 생성
1. 좌측 메뉴 → **Firestore Database** → **데이터베이스 만들기**
2. **테스트 모드로 시작** 선택
3. 위치: **asia-northeast3** (서울) 선택
4. **사용 설정** 클릭

---

## Step 2: 프로젝트 설정 (1분)

### 2.1 Firebase Config 업데이트
`js/config/firebase-config.js` 파일을 열고 복사한 설정 붙여넣기:

```javascript
// 기존 TODO 주석 제거하고 실제 값으로 교체
const firebaseConfig = {
  apiKey: "YOUR_ACTUAL_API_KEY",           // ← 복사한 값 붙여넣기
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};
```

### 2.2 Service Worker Config 업데이트
`firebase-messaging-sw.js` 파일도 동일하게 업데이트:

```javascript
const firebaseConfig = {
  // 위와 동일한 설정
};
```

---

## Step 3: 로컬 서버 실행 (1분)

### 방법 1: VS Code Live Server (권장)
1. VS Code에서 프로젝트 폴더 열기
2. **Extensions** → "Live Server" 검색 → 설치
3. `index.html` 우클릭 → **Open with Live Server**
4. 브라우저에서 자동으로 `http://localhost:5500` 열림

### 방법 2: Python 서버
```bash
# 프로젝트 폴더에서 실행
python -m http.server 8000
```
브라우저에서 `http://localhost:8000` 접속

### 방법 3: Node.js http-server
```bash
npm install -g http-server
http-server -p 8000
```

---

## Step 4: 앱 사용하기

### 4.1 회원가입
1. 브라우저에서 자동으로 `/login.html`로 리다이렉트
2. **회원가입** 링크 클릭
3. 이메일/비밀번호 입력 (테스트용: `test@example.com` / `test1234`)
4. **회원가입** 버튼 클릭

### 4.2 앱 둘러보기
- **🏠 홈**: 대시보드 및 빠른 액션
- **🥬 냉장고**: 식재료 추가/관리
  - 검색으로 추가
  - 음성으로 추가 (마이크 권한 필요)
  - 템플릿으로 빠른 추가
- **🧴 생필품**: 바코드 스캔으로 생필품 등록 (카메라 권한 필요)
- **🍳 레시피**: 냉장고 재료 기반 레시피 추천
- **🍱 밀키트**: 아이 정보 기반 밀키트 추천
- **📅 식단**: 주간 식단 계획 + 자동 장보기 리스트
- **⚙️ 설정**: 알림 설정, 아이 정보, 로그아웃

---

## 🧪 테스트 시나리오

### 시나리오 1: 식재료 관리
1. 냉장고 페이지로 이동
2. **+ 추가** 버튼 클릭
3. 검색창에 "당근" 입력 → 자동완성 선택
4. 수량: 3개, 보관 위치: 냉장실, 유통기한: 3일 후
5. **추가하기** 클릭
6. 식재료 카드에서 상태 확인 (초록색 = 신선)

### 시나리오 2: 음성 입력
1. 냉장고 페이지에서 **🎤** 버튼 클릭
2. 마이크 권한 허용
3. "양파 2개 추가" 말하기
4. 자동으로 양파 2개 등록 확인

### 시나리오 3: 레시피 추천
1. 냉장고에 재료 여러 개 추가 (예: 계란, 양파, 당근, 감자)
2. 레시피 페이지로 이동
3. **100% 가능한 레시피** 섹션에서 매칭되는 레시피 확인
4. 레시피 카드 클릭 → 재료/조리법 확인

### 시나리오 4: 주간 식단 + 장보기
1. 식단 페이지로 이동
2. 월요일 ~ 일요일 각 날짜에 레시피 또는 밀키트 선택
3. **장보기 리스트 생성** 버튼 클릭
4. 장보기 리스트 페이지에서 자동 생성된 재료 확인
   - 냉장고에 있는 재료는 자동 차감됨
   - 필요한 재료만 표시

### 시나리오 5: 생필품 바코드 스캔
1. 생필품 페이지로 이동
2. **📷 바코드 스캔** 버튼 클릭
3. 카메라 권한 허용
4. 제품 바코드를 카메라에 비추기
5. 자동으로 제품 정보 인식 및 등록

---

## 🐛 문제 해결

### "Firebase: Error (auth/configuration-not-found)"
- Firebase Config가 업데이트되지 않았습니다
- `js/config/firebase-config.js`에서 TODO 주석을 실제 값으로 교체했는지 확인

### "Cross-Origin Request Blocked" 오류
- 파일을 직접 열지 말고 로컬 서버를 통해 접속하세요
- VS Code Live Server 또는 Python 서버 사용

### 음성 입력이 작동하지 않음
- HTTPS 또는 localhost에서만 작동합니다
- 마이크 권한을 허용했는지 확인하세요
- Chrome/Edge 브라우저 사용 권장 (Safari는 Web Speech API 제한적 지원)

### 바코드 스캔이 작동하지 않음
- 카메라 권한을 허용했는지 확인하세요
- HTTPS 또는 localhost에서만 작동합니다
- 조명이 충분한 곳에서 테스트하세요

### Service Worker 등록 오류
- 브라우저 콘솔(F12)에서 오류 메시지 확인
- `sw.js` 파일이 루트 폴더에 있는지 확인
- HTTPS 또는 localhost에서만 작동합니다

---

## 📊 데이터 확인

### Firestore 데이터 보기
1. Firebase Console → **Firestore Database**
2. 컬렉션 확인:
   - `users` - 사용자 프로필
   - `ingredients` - 식재료 데이터
   - `products` - 생필품 데이터
   - `recipes` - 레시피 (JSON 파일에서 수동 업로드 필요)
   - `mealkits` - 밀키트 (JSON 파일에서 수동 업로드 필요)

### 레시피/밀키트 데이터 업로드
1. `data/recipes.json` 파일 열기
2. 각 레시피를 Firestore `recipes` 컬렉션에 문서로 추가
   - Firebase Console → Firestore → **컬렉션 시작** → `recipes`
   - 문서 ID: `recipe_001`, `recipe_002`, ...
   - 필드: JSON 데이터 복사/붙여넣기
3. `data/mealkits.json`도 동일하게 `mealkits` 컬렉션에 업로드

**자동 업로드 스크립트 (선택사항):**
```javascript
// 브라우저 콘솔에서 실행 (개발자 도구 F12)
import { db } from '/js/config/firebase-config.js';
import { collection, addDoc } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// recipes.json 데이터 로드 후
const recipes = [...]; // JSON 데이터
const recipesCol = collection(db, 'recipes');

for (const recipe of recipes) {
  await addDoc(recipesCol, recipe);
  console.log('Added recipe:', recipe.name);
}
```

---

## 🎯 다음 단계

### 즉시 사용 가능
- ✅ 회원가입/로그인
- ✅ 식재료 관리
- ✅ 생필품 관리 (바코드 스캔)
- ✅ 레시피 매칭
- ✅ 밀키트 추천
- ✅ 주간 식단 계획
- ✅ 자동 장보기 리스트

### 추가 설정 필요 (선택사항)
- ⏳ 푸시 알림 (Cloud Functions 배포 필요)
- ⏳ AI 재구매 예측 (Cloud Functions 배포 필요)
- ⏳ PWA 설치 (아이콘 파일 생성 + HTTPS 배포)

### 프로덕션 배포
`DEPLOYMENT.md` 파일 참고하여 Firebase Hosting에 배포

---

## 💡 개발 팁

### 브라우저 개발자 도구 활용
- **F12** → **Console**: 오류 메시지 확인
- **Application** 탭 → **Service Workers**: SW 상태 확인
- **Application** 탭 → **Local Storage**: 세션 데이터 확인
- **Network** 탭: Firebase API 호출 모니터링

### 데이터 초기화
- 설정 페이지 → **모든 데이터 초기화** 버튼
- 또는 Firebase Console에서 직접 삭제

### 로그아웃 후 재테스트
- 설정 페이지 → **로그아웃**
- 새로운 계정으로 회원가입하여 테스트

---

## 📚 참고 문서

- **README.md**: 프로젝트 전체 개요 및 기술 스택
- **DEPLOYMENT.md**: 프로덕션 배포 가이드 (Firebase Hosting, Cloud Functions)
- **icons/README.md**: PWA 아이콘 생성 가이드
- **docs/SPEC.MD**: 상세 기능 명세서
- **docs/PLAN.MD**: 개발 계획 및 아키텍처

---

**Happy Coding! 🎉**

문제가 발생하면 브라우저 콘솔(F12)의 오류 메시지를 확인하세요.
