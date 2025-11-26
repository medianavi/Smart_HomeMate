# Smart Homemate 배포 가이드

## 📋 배포 전 체크리스트

### 1단계: 아이콘 파일 생성 ⏳
- [ ] `icons/icon.svg`를 PNG로 변환
- [ ] `icons/icon-192.png` 생성 (192x192)
- [ ] `icons/icon-512.png` 생성 (512x512)
- [ ] (선택) `favicon.ico` 생성 및 루트 폴더에 배치

> 자세한 방법은 `icons/README.md` 참고

---

## 🔥 Firebase 프로젝트 설정

### 2단계: Firebase Console 설정

#### 2.1 프로젝트 생성
1. [Firebase Console](https://console.firebase.google.com/) 접속
2. **프로젝트 추가** 클릭
3. 프로젝트 이름: `smart-homemate` (또는 원하는 이름)
4. Google Analytics 활성화 (권장)
5. 프로젝트 생성 완료

#### 2.2 웹 앱 추가
1. 프로젝트 개요 → 웹 앱 추가 (`</>` 아이콘)
2. 앱 닉네임: `Smart Homemate Web`
3. Firebase Hosting 체크
4. **앱 등록** 클릭
5. **Firebase SDK 설정 코드 복사** (다음 단계에서 사용)

---

### 3단계: Firebase 서비스 활성화

#### 3.1 Authentication 설정
1. 좌측 메뉴 → **Authentication** → **시작하기**
2. Sign-in method 탭
3. **이메일/비밀번호** 활성화
4. 저장

#### 3.2 Firestore Database 생성
1. 좌측 메뉴 → **Firestore Database** → **데이터베이스 만들기**
2. **프로덕션 모드로 시작** 선택 (보안 규칙은 나중에 배포)
3. 위치: `asia-northeast3` (서울) 또는 `asia-northeast1` (도쿄)
4. 완료

#### 3.3 Cloud Messaging 설정
1. 좌측 메뉴 → **Cloud Messaging**
2. **웹 푸시 인증서** 탭
3. **키 쌍 생성** 클릭
4. **키 값 복사** (나중에 사용)

#### 3.4 Cloud Functions 활성화
1. 좌측 메뉴 → **Functions**
2. **시작하기** 클릭
3. Blaze 플랜으로 업그레이드 필요 (무료 할당량 있음)

---

### 4단계: Firebase 설정 파일 업데이트

#### 4.1 firebase-config.js 업데이트
`js/config/firebase-config.js` 파일을 열고 Firebase SDK 설정값 입력:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",                    // 웹 앱에서 복사한 값
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"       // 선택사항
};
```

#### 4.2 firebase-messaging-sw.js 업데이트
루트 폴더의 `firebase-messaging-sw.js` 파일도 동일하게 업데이트:

```javascript
const firebaseConfig = {
  // 위와 동일한 설정
};
```

그리고 `vapidKey` 추가:
```javascript
messaging.getToken({
  vapidKey: "YOUR_VAPID_KEY"  // Cloud Messaging 키 쌍
});
```

---

## 🚀 Firebase CLI를 통한 배포

### 5단계: Firebase CLI 설치 및 로그인

```bash
# Firebase CLI 설치 (전역)
npm install -g firebase-tools

# Firebase 로그인
firebase login

# 프로젝트 초기화 (현재 디렉토리에서 실행)
firebase init
```

**초기화 옵션 선택:**
- Firestore: Yes
- Functions: Yes
- Hosting: Yes
- 기존 프로젝트 선택: `smart-homemate` (또는 생성한 프로젝트)

**Firestore 옵션:**
- Rules 파일: `firestore.rules` (기본값)
- Indexes 파일: `firestore.indexes.json` (기본값)

**Functions 옵션:**
- Language: JavaScript
- ESLint: Yes (권장)
- Install dependencies: Yes

**Hosting 옵션:**
- Public directory: `.` (현재 디렉토리)
- Single-page app: No
- GitHub auto-deploys: No (선택사항)

---

### 6단계: Firestore 보안 규칙 배포

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

확인:
- Firebase Console → Firestore Database → 규칙 탭에서 확인

---

### 7단계: Cloud Functions 배포

#### 7.1 Functions 의존성 설치
```bash
cd functions
npm install
```

필요한 패키지:
- `firebase-admin`
- `firebase-functions`

#### 7.2 Functions 배포
```bash
firebase deploy --only functions
```

배포되는 Functions:
- `checkExpiryDates` - 매일 오전 9시 유통기한 체크
- `checkRepurchaseAlerts` - 매일 오전 9시 재구매 알림
- `calculateUsageCycle` - 매주 일요일 사용 주기 계산

확인:
- Firebase Console → Functions 탭에서 확인

---

### 8단계: Hosting 배포

```bash
# 루트 디렉토리로 이동
cd ..

# Hosting 배포
firebase deploy --only hosting
```

배포 완료 후:
- 배포 URL 확인: `https://YOUR_PROJECT_ID.web.app`
- 브라우저에서 접속하여 테스트

---

## ✅ 배포 후 확인 사항

### 테스트 체크리스트

#### 인증 테스트
- [ ] 회원가입 정상 작동
- [ ] 로그인 정상 작동
- [ ] 로그아웃 정상 작동

#### 기능 테스트
- [ ] 식재료 추가/수정/삭제
- [ ] 생필품 추가/수정/삭제
- [ ] 바코드 스캔 (카메라 권한 필요)
- [ ] 음성 입력 (마이크 권한 필요)
- [ ] 레시피 매칭 및 필터링
- [ ] 밀키트 추천 및 필터링
- [ ] 주간 식단 계획 작성
- [ ] 장보기 리스트 생성

#### PWA 테스트
- [ ] Service Worker 등록 확인 (개발자 도구 → Application → Service Workers)
- [ ] 오프라인 모드 테스트 (네트워크 끊고 페이지 새로고침)
- [ ] 홈 화면에 추가 (모바일에서 "홈 화면에 추가" 옵션)
- [ ] 푸시 알림 권한 요청
- [ ] 알림 수신 테스트

#### 알림 테스트
- [ ] 유통기한 D-3 알림 (테스트: 3일 후 만료되는 식재료 추가)
- [ ] 유통기한 D-1 알림
- [ ] 유통기한 당일 알림
- [ ] 재구매 알림 (테스트: 재구매 날짜를 3일 후로 설정)

---

## 🔒 보안 설정

### Firestore 보안 규칙 확인
`firestore.rules` 파일:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 사용자는 자신의 데이터만 접근 가능
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    match /ingredients/{ingredientId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
    }

    match /products/{productId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
    }

    // 레시피/밀키트는 모든 인증 사용자 읽기 가능
    match /recipes/{recipeId} {
      allow read: if request.auth != null;
      allow write: if false; // Admin만 가능 (Console)
    }

    match /mealkits/{mealkitId} {
      allow read: if request.auth != null;
      allow write: if false;
    }
  }
}
```

### API 키 보안
- Firebase API 키는 공개되어도 괜찮음 (Firestore 규칙으로 보호)
- Open Food Facts API는 무료 공개 API (키 불필요)

---

## 📊 데이터 초기화

### 레시피 데이터 업로드
1. Firebase Console → Firestore Database
2. **컬렉션 시작** 클릭
3. 컬렉션 ID: `recipes`
4. `data/recipes.json` 파일의 각 레시피를 문서로 추가
   - 문서 ID: 자동 생성 또는 `recipe_001` 형식
   - 필드: JSON 데이터 복사

또는 Firebase CLI 사용:
```bash
# Firestore 데이터 가져오기 스크립트 작성 (선택사항)
node scripts/import-recipes.js
```

### 밀키트 데이터 업로드
1. 컬렉션 ID: `mealkits`
2. `data/mealkits.json` 파일의 각 밀키트를 문서로 추가

---

## 🌐 커스텀 도메인 연결 (선택사항)

1. Firebase Console → Hosting → **커스텀 도메인 추가**
2. 도메인 입력 (예: `homemate.example.com`)
3. DNS 설정 지침 따르기
4. SSL 인증서 자동 발급 (무료)

---

## 📈 모니터링

### Firebase Console에서 확인
- **Authentication**: 사용자 수, 가입 추이
- **Firestore**: 읽기/쓰기 요청 수
- **Functions**: 실행 횟수, 오류
- **Hosting**: 트래픽, 대역폭
- **Cloud Messaging**: 알림 전송 성공/실패

### Google Analytics
- 페이지뷰
- 사용자 행동 흐름
- 이벤트 추적

---

## 🐛 문제 해결

### Service Worker 업데이트 안 됨
```bash
# 캐시 버전 변경
# sw.js 파일에서 CACHE_NAME 버전 업데이트
const CACHE_NAME = 'smart-homemate-v2';  // v1 → v2

# 재배포
firebase deploy --only hosting
```

### Functions 실행 오류
```bash
# 로그 확인
firebase functions:log

# 특정 Function 로그
firebase functions:log --only checkExpiryDates
```

### Firestore 권한 오류
- Firestore 규칙 확인 (`firestore.rules`)
- 규칙 재배포: `firebase deploy --only firestore:rules`

### 푸시 알림 안 옴
1. FCM 토큰 등록 확인 (Firestore `users/{uid}` 문서에 `fcmToken` 필드)
2. 알림 권한 허용 확인
3. Cloud Functions 로그 확인
4. Service Worker 등록 확인

---

## 🔄 업데이트 배포

### 코드 수정 후 재배포
```bash
# 전체 재배포
firebase deploy

# 특정 서비스만 배포
firebase deploy --only hosting
firebase deploy --only functions
firebase deploy --only firestore:rules
```

### 캐시 초기화
- Service Worker 버전 업데이트
- 사용자는 자동으로 새 버전 다운로드

---

## 📞 지원

### 문제 발생 시
1. Firebase Console에서 로그 확인
2. 브라우저 개발자 도구 → Console 확인
3. GitHub Issues 또는 팀에 문의

### 유용한 링크
- [Firebase 공식 문서](https://firebase.google.com/docs)
- [PWA 가이드](https://web.dev/progressive-web-apps/)
- [Firestore 보안 규칙](https://firebase.google.com/docs/firestore/security/get-started)

---

**배포 완료! 🎉**

사용자들이 스마트한 살림 관리를 시작할 수 있습니다!
