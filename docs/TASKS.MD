# Tasks: Smart Homemate MVP

**Input**: Design documents from `/specs/001-homemate-mvp/`  
**Prerequisites**: plan.md (required), spec.md, research.md

---

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → Extract: HTML + Vanilla JS + Firebase CDN
2. Load optional design documents:
   → spec.md: Extract user scenarios → manual test tasks
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: HTML structure, CSS variables, Firebase CDN
   → Pages: HTML files with inline scripts
   → Services: JavaScript modules (ES6)
   → Features: Ingredient, Product, Recipe, etc.
   → Integration: Firebase, Gemini API, Barcode API
   → Polish: Manual testing, PWA setup, deployment
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Manual tests after implementation
5. Number tasks sequentially (T001, T002...)
6. Validate task completeness
7. Return: SUCCESS (tasks ready for execution)
```

---

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

---

## Path Conventions
- **Web app**: Root directory (no src/ folder)
- HTML files: `index.html`, `login.html`, etc.
- CSS: `css/variables.css`, `css/common.css`, etc.
- JavaScript: `js/services/`, `js/utils/`, `js/pages/`

---

## Phase 3.1: Setup (Week 1)

- [ ] **T001** Create project structure with folders (css/, js/, icons/)
- [ ] **T002** [P] Create .gitignore (exclude .env, node_modules, .DS_Store)
- [ ] **T003** [P] Create CSS Variables in css/variables.css (colors, spacing, typography)
- [ ] **T004** [P] Create css/common.css (reset, base styles, button, card components)
- [ ] **T005** [P] Create css/mobile.css (media queries for responsive design)
- [ ] **T006** [P] Create manifest.json (PWA app name, icons, theme color)

**Acceptance:** 
- Folder structure created
- CSS files loadable in HTML
- .gitignore working

---

## Phase 3.2: Firebase Setup (Week 1)

- [ ] **T007** Create Firebase project in console (Authentication, Firestore, Hosting, FCM)
- [ ] **T008** [P] Create js/config/firebase-config.js with CDN imports and config
- [ ] **T009** [P] Setup Firestore Security Rules in firestore.rules
- [ ] **T010** [P] Create Firestore indexes in firestore.indexes.json
- [ ] **T011** [P] Test Firebase connection in browser console

**Acceptance:**
- Firebase project created
- CDN imports working (check console)
- Security rules deployed

---

## Phase 3.3: Authentication System (Week 1)

- [ ] **T012** [P] Create login.html with form (email input, password input, submit button)
- [ ] **T013** [P] Create signup.html with form (email, password, confirm password)
- [ ] **T014** [P] Create js/services/auth.service.js:
  - `signUp(email, password)` function
  - `signIn(email, password)` function
  - `signOut()` function
  - `onAuthStateChanged()` listener
- [ ] **T015** [P] Create js/pages/login.js (form submit handler, redirect logic)
- [ ] **T016** [P] Create js/pages/signup.js (form validation, Firebase Auth)
- [ ] **T017** [P] Create js/utils/state.js (global appState object, user session)
- [ ] **T018** Add auth check to index.html (redirect to login if not authenticated)
- [ ] **T019** [P] Manual test: 회원가입 → 로그인 → 세션 유지 확인

**Acceptance:**
- User can signup with email/password
- User can login and session persists after reload
- Unauthenticated users redirected to /login.html

---

## Phase 3.4: Ingredient Management - Data Layer (Week 2)

- [ ] **T020** [P] Create Firestore `ingredients` collection structure (userId, name, quantity, unit, storage, category, expiryDate)
- [ ] **T021** [P] Create js/services/ingredient.service.js:
  - `addIngredient(userId, data)` function
  - `getIngredients(userId, filters)` function
  - `updateIngredient(ingredientId, data)` function
  - `deleteIngredient(ingredientId)` function
- [ ] **T022** [P] Create js/utils/date.js (calculate expiry status, format dates)
- [ ] **T023** [P] Manual test: Firestore Console에서 데이터 추가/조회 확인

**Acceptance:**
- Firestore CRUD operations work
- Data visible in Firebase Console

---

## Phase 3.5: Ingredient Management - UI (Week 2)

- [ ] **T024** [P] Create ingredients.html layout (header, tabs, add button)
- [ ] **T025** Create js/pages/ingredients.js:
  - Render ingredient list from Firestore
  - Category filter tabs (채소, 육류, 유제품)
  - Storage location tabs (냉장실, 냉동실, 상온)
- [ ] **T026** [P] Create add ingredient modal in ingredients.html:
  - Search input with datalist autocomplete
  - Quantity/unit dropdowns
  - Storage location radio buttons
  - Expiry date input (type="date")
- [ ] **T027** Add frequent ingredients template (20 quick-add buttons)
- [ ] **T028** [P] Add expiry status color coding (CSS classes: .fresh, .expiring, .expired)
- [ ] **T029** Add ingredient card HTML template with actions ([소진함] [버림] [연장])
- [ ] **T030** [P] Manual test: AS-001 식재료 등록 시나리오 검증

**Acceptance:**
- User can add ingredient via search or template
- Ingredients display with correct category and storage location
- Expiry status colors work correctly

---

## Phase 3.6: Voice Input (Week 2)

- [ ] **T031** [P] Create js/utils/voice.js:
  - `startVoiceInput()` function (Web Speech API)
  - `parseVoiceCommand(text)` function ("당근 3개 추가" → object)
- [ ] **T032** Add voice input button to ingredients.html (mic icon)
- [ ] **T033** Add recording indicator UI (pulse animation)
- [ ] **T034** [P] Manual test: FR-008 음성으로 재료 추가 검증

**Acceptance:**
- User can say "당근 3개 추가" and ingredient is added
- Visual feedback during recording

---

## Phase 3.7: Expiry Notifications (Week 2)

- [ ] **T035** [P] Create Firebase Cloud Function: functions/src/checkExpiryDates.js (runs daily at 9am)
- [ ] **T036** [P] Setup Firebase Cloud Messaging in js/config/firebase-config.js
- [ ] **T037** [P] Request notification permission in settings.html
- [ ] **T038** [P] Create firebase-messaging-sw.js (service worker for background notifications)
- [ ] **T039** [P] Test push notification (D-3, D-1, D-day)
- [ ] **T040** [P] Manual test: AS-003 유통기한 알림 시나리오 검증

**Acceptance:**
- User receives push notification 3 days before expiry
- Clicking notification opens app

---

## Phase 3.8: Product Management - Barcode Scan (Week 3)

- [ ] **T041** [P] Create Firestore `products` collection structure
- [ ] **T042** [P] Create products.html layout (category tabs, scan button)
- [ ] **T043** [P] Add html5-qrcode CDN to products.html
- [ ] **T044** Create js/pages/products.js:
  - Initialize barcode scanner (Html5Qrcode)
  - Render product list
- [ ] **T045** [P] Create js/services/barcode.service.js:
  - `lookupBarcode(barcode)` function (Open Food Facts API)
  - Handle barcode not found error
- [ ] **T046** [P] Create js/services/product.service.js (CRUD functions)
- [ ] **T047** Add manual product entry modal (EC-002: barcode not found)
- [ ] **T048** Add product card with gauge bar HTML (■■■□□)
- [ ] **T049** [P] Manual test: AS-002 바코드 스캔 시나리오 검증

**Acceptance:**
- User can scan barcode and product auto-added
- Manual input available if barcode not found
- Stock gauge bar displays correctly

---

## Phase 3.9: Repurchase Prediction (Week 3)

- [ ] **T050** [P] Create Firebase Cloud Function: functions/src/calculateUsageCycle.js (runs weekly)
- [ ] **T051** Implement usage cycle calculation logic (첫 등록 ~ 마지막 구매 평균)
- [ ] **T052** Update `nextPurchaseDate` field in Firestore products
- [ ] **T053** [P] Create Firebase Cloud Function: functions/src/checkRepurchaseAlerts.js (runs daily)
- [ ] **T054** [P] Send repurchase notifications D-3 before expected date
- [ ] **T055** [P] Manual test: AS-008 생필품 재구매 알림 시나리오 검증

**Acceptance:**
- AI predicts next purchase date based on usage pattern
- User receives repurchase alert 3 days before

---

## Phase 3.10: Recipe Recommendation (Week 4)

- [ ] **T056** [P] Create recipes.json with 100+ recipe data
- [ ] **T057** Import recipes.json to Firestore `recipes` collection
- [ ] **T058** [P] Create recipes.html layout with mode selector ([직접 요리] [밀키트] [반반])
- [ ] **T059** [P] Create js/services/recipe.service.js:
  - `matchRecipes(userIngredients)` function (100% 가능 필터)
  - `matchPartialRecipes(userIngredients)` function (1-2개 부족)
- [ ] **T060** [P] Integrate Gemini API in js/services/gemini.service.js (optional enhancement)
- [ ] **T061** Create js/pages/recipes.js:
  - Render recipe cards
  - Filter by child info (age, allergies)
- [ ] **T062** Add recipe detail modal (ingredients, steps, cooking time)
- [ ] **T063** [P] Manual test: AS-004 레시피 추천 시나리오 검증

**Acceptance:**
- Recipes display based on available ingredients
- Child-friendly filter works correctly
- EC-003 handled: empty fridge shows message + mealkit suggestions

---

## Phase 3.11: Child Settings (Week 4)

- [ ] **T064** [P] Create settings.html layout
- [ ] **T065** Add child info form to settings.html:
  - Age input (number)
  - Allergies multi-select (땅콩, 우유, 계란, etc.)
  - Spicy preference toggle
- [ ] **T066** [P] Save child info to Firestore `users/{uid}/childInfo`
- [ ] **T067** Apply child filters in recipe/mealkit queries
- [ ] **T068** [P] Manual test: AS-005 아이 필터 밀키트 추천 검증

**Acceptance:**
- User can save child info
- Recipes/mealkits auto-filter based on child settings

---

## Phase 3.12: Mealkit Recommendation (Week 5)

- [ ] **T069** [P] Create mealkits.json with 50+ mealkit data (마켓컬리, 쿠팡, 오아시스)
- [ ] **T070** Import mealkits.json to Firestore `mealkits` collection
- [ ] **T071** [P] Create mealkits.html with filter UI (time, difficulty)
- [ ] **T072** Create js/pages/mealkits.js:
  - Render mealkit cards
  - Apply filters (cooking time, difficulty, child info)
- [ ] **T073** Add mealkit detail modal (nutrition chart, reviews, purchase button)
- [ ] **T074** [P] Create js/services/mealkit.service.js:
  - `calculateSavings(mealkit, userIngredients)` function
  - Display "💡 절약 Tip" badge
- [ ] **T075** [P] Manual test: AS-006 하이브리드 제안 시나리오 검증

**Acceptance:**
- Mealkits display with filters
- Savings tip shows when user has complementary ingredients

---

## Phase 3.13: Affiliate Deeplinks (Week 5)

- [ ] **T076** [P] Create js/utils/deeplink.js:
  - `affiliateLinks` object (마켓컬리, 쿠팡, 오아시스 URL patterns)
  - `openAffiliate(platform, productId)` function
- [ ] **T077** Add [구매하기] button onclick event in mealkit detail modal
- [ ] **T078** [P] Log affiliate clicks to Firebase Analytics
- [ ] **T079** [P] Manual test: Click tracking 확인 (Firebase Console)

**Acceptance:**
- Purchase button opens correct platform product page
- Clicks logged in Firebase Analytics

---

## Phase 3.14: Weekly Meal Planning (Week 6)

- [ ] **T080** [P] Create Firestore `shoppingLists` collection structure
- [ ] **T081** [P] Create meal-plan.html with weekly calendar (월~일)
- [ ] **T082** Create js/pages/meal-plan.js:
  - Render weekly calendar
  - [레시피] [밀키트] [외식] radio button handlers
  - Save weekly menu to state
- [ ] **T083** [P] Create js/services/shoppingList.service.js:
  - `generateShoppingList(weeklyMenu)` function
  - `calculateRequiredIngredients(recipes, mealkits)` function
  - `subtractAvailableIngredients(required, available)` function
- [ ] **T084** Auto-add repurchase alert products to list
- [ ] **T085** [P] Manual test: AS-007 통합 장보기 리스트 시나리오 검증

**Acceptance:**
- User selects meals for each day
- Shopping list auto-generated with fridge items subtracted

---

## Phase 3.15: Shopping List UI (Week 6)

- [ ] **T086** [P] Create shopping-list.html layout
- [ ] **T087** Create js/pages/shopping-list.js:
  - Render [식재료] [밀키트] [생필품] sections
  - Render list items with checkboxes
- [ ] **T088** Add item actions (checkbox, delete, edit buttons)
- [ ] **T089** Calculate total estimated price
- [ ] **T090** [P] Implement platform price comparison logic
- [ ] **T091** Add [한번에 주문하기] button → deeplink to platform
- [ ] **T092** [P] Manual test: FR-038 최적 배송 제안 검증

**Acceptance:**
- Shopping list organized by sections
- Total price calculated
- Platform recommendation works

---

## Phase 3.16: PWA Configuration (Week 7)

- [ ] **T093** [P] Update manifest.json with final app name, icons (192x192, 512x512)
- [ ] **T094** [P] Create sw.js (Service Worker):
  - Cache static assets (HTML, CSS, JS)
  - Network-first strategy for API requests
  - Offline fallback page
- [ ] **T095** Register Service Worker in index.html
- [ ] **T096** [P] Create js/utils/storage.js:
  - Setup IndexedDB with Dexie.js CDN
  - `syncToFirestore()` function for online recovery
- [ ] **T097** Test offline mode (airplane mode in DevTools)
- [ ] **T098** [P] Manual test: EC-005 오프라인 상태 검증

**Acceptance:**
- App installable on mobile home screen
- Offline mode: can view ingredients/products
- Online recovery: local changes sync to Firestore

---

## Phase 3.17: Notifications & Settings (Week 7)

- [ ] **T099** Add notification settings to settings.html:
  - 유통기한 알림 ON/OFF toggle
  - 재구매 알림 ON/OFF toggle
- [ ] **T100** [P] Save notification preferences to Firestore
- [ ] **T101** Conditional notification sending based on user settings
- [ ] **T102** Add [처음부터 다시 시작] button with confirm dialog
- [ ] **T103** Implement data reset (delete all user data from Firestore)
- [ ] **T104** [P] Manual test: FR-048, FR-049 검증

**Acceptance:**
- User can toggle notifications
- Data reset works correctly

---

## Phase 3.18: Deployment & Testing (Week 7)

- [ ] **T105** Install Firebase CLI (`npm install -g firebase-tools`)
- [ ] **T106** Initialize Firebase Hosting (`firebase init hosting`)
- [ ] **T107** [P] Run Lighthouse audit (target: 90+ performance, PWA, accessibility)
- [ ] **T108** Fix Lighthouse issues (image optimization, defer scripts)
- [ ] **T109** Test on real mobile devices (iOS Safari, Android Chrome)
- [ ] **T110** Deploy to Firebase Hosting (`firebase deploy --only hosting`)
- [ ] **T111** [P] Configure custom domain (optional)
- [ ] **T112** [P] Final manual test: all AS-001 ~ AS-008 scenarios
- [ ] **T113** [P] Final manual test: all EC-001 ~ EC-006 edge cases
- [ ] **T114** [P] Performance verification: NFR-001 ~ NFR-003

**Acceptance:**
- App deployed and accessible via URL
- All acceptance scenarios pass
- Performance requirements met

---

## Phase 3.19: Documentation

- [ ] **T115** [P] Create README.md:
  - Project overview
  - Tech stack (HTML + Vanilla JS + Firebase)
  - Setup instructions (clone → open index.html)
  - Firebase configuration steps
- [ ] **T116** [P] Create FIREBASE.md documenting Firestore structure
- [ ] **T117** [P] Create USER_GUIDE.md with screenshots
- [ ] **T118** [P] Record demo video (5분, 주요 기능 시연)
- [ ] **T119** [P] Prepare pitch deck for stakeholders

**Acceptance:**
- Documentation complete
- Demo video uploaded

---

## Task Metrics

**Total Tasks:** 119  
**Priority [P] Tasks:** 91 (76%)  
**Manual Test Tasks:** 19 (16%)  

**By Phase:**
- Week 1 (Setup + Auth): 19 tasks
- Week 2 (Ingredients): 17 tasks
- Week 3 (Products): 15 tasks
- Week 4 (Recipes + Child Settings): 13 tasks
- Week 5 (Mealkits + Affiliate): 11 tasks
- Week 6 (Meal Planning + Shopping List): 13 tasks
- Week 7 (PWA + Deploy + Docs): 19 tasks
- Cloud Functions: 7 tasks (distributed)

---

## Dependencies

- **T008** (Firebase config) blocks all Firebase-dependent tasks
- **T014** (auth.service.js) blocks T015, T016, T018
- **T021** (ingredient.service.js) blocks T025
- **T042-044** (products page + scanner) must complete before T045-046
- **T059** (recipe.service.js) blocks T061
- **T083** (shoppingList.service.js) blocks T087
- **T094-096** (PWA setup) must complete before T097-098 (offline testing)

---

## Parallel Execution Examples

### Week 1: CSS Setup (can run simultaneously)
```
Task: "Create CSS Variables in css/variables.css"
Task: "Create css/common.css with reset and base styles"
Task: "Create css/mobile.css with media queries"
Task: "Create manifest.json"
```

### Week 2: Ingredient Services (can run simultaneously)
```
Task: "Create js/services/ingredient.service.js"
Task: "Create js/utils/date.js"
Task: "Create js/utils/voice.js"
```

### Week 4: Recipe System (can run simultaneously)
```
Task: "Create recipes.json with 100+ recipes"
Task: "Create js/services/recipe.service.js"
Task: "Create js/services/gemini.service.js"
```

---

## Conventions Used

- **[P]** = High priority, can run in parallel (different files)
- **Manual test** = Test scenario to verify in browser
- **Acceptance** = Success criteria for the task group
- Tasks are ordered by dependency (earlier tasks block later tasks)

---

## Notes

- No npm/build tools required - use browser directly
- Use VS Code Live Server for development
- Test with Chrome DevTools (Console, Network, Application tabs)
- All external libraries loaded via CDN
- Firebase SDK loaded via `<script type="module">`

---

**Status: ✅ READY FOR DEVELOPMENT**