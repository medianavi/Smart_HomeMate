# 아이콘 생성 가이드

## SVG 파일
`icon.svg`는 Smart Homemate 앱의 마스터 아이콘입니다.
- 512x512 크기
- 테마 컬러 #4CAF50 (초록색) 배경
- 집, 냉장고, 요리 도구 아이콘 포함

## PNG 변환 방법

### 방법 1: 온라인 도구 사용
1. https://svgtopng.com/ 또는 https://cloudconvert.com/svg-to-png 접속
2. `icon.svg` 업로드
3. 다음 크기로 변환:
   - `icon-192.png` (192x192)
   - `icon-512.png` (512x512)
4. 생성된 파일을 `/icons/` 폴더에 저장

### 방법 2: ImageMagick 사용
```bash
# ImageMagick 설치 필요
convert icon.svg -resize 192x192 icon-192.png
convert icon.svg -resize 512x512 icon-512.png
```

### 방법 3: Node.js sharp 라이브러리
```bash
npm install sharp
```

```javascript
const sharp = require('sharp');
const fs = require('fs');

const svg = fs.readFileSync('icon.svg');

// 192x192
sharp(svg)
  .resize(192, 192)
  .png()
  .toFile('icon-192.png');

// 512x512
sharp(svg)
  .resize(512, 512)
  .png()
  .toFile('icon-512.png');
```

### 방법 4: Inkscape 사용
```bash
# Inkscape 설치 필요
inkscape icon.svg --export-png=icon-192.png --export-width=192 --export-height=192
inkscape icon.svg --export-png=icon-512.png --export-width=512 --export-height=512
```

## 필요한 파일
- ✅ `icon.svg` (마스터 파일)
- ⏳ `icon-192.png` (192x192, PWA 필수)
- ⏳ `icon-512.png` (512x512, PWA 필수)

## 파비콘 생성 (선택사항)
```bash
# favicon.ico 생성
convert icon.svg -resize 32x32 favicon.ico
```

파비콘을 루트 폴더에 저장하고 HTML에 추가:
```html
<link rel="icon" type="image/x-icon" href="/favicon.ico">
```
