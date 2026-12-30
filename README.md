# seohayoung

정적 웹사이트 v0.1. 빌드나 라이브러리 설치 불필요.

## 미리보기
index.html을 브라우저에서 열거나 `python -m http.server 8000` 실행 후 http://localhost:8000 접속.

## Vercel 배포
이 폴더의 파일을 GitHub 저장소 루트에 올리고 Vercel에서 Import Project. Framework Preset은 Other, Build Command는 비워두고 Output Directory는 `.` (루트)로 지정. Deploy 클릭. 실제 계정 배포는 아직 하지 않음.
`vercel.json`(보안 헤더)과 `.vercelignore`(AGENTS.md, IA.md, IA_Wireframes.pdf, README.md는 배포물에서 제외)가 포함되어 있음. 파비콘은 `favicon.svg`.

## 콘텐츠 추가
content.js 안의 works 및 notes 배열에 항목 추가. 예시 프로젝트의 주석을 해제하고 실제 내용을 입력. draft:true는 숨김, draft:false는 공개. 프로젝트 이미지 파일은 assets 폴더에 넣고 cover 또는 figures의 src에 상대경로 기입. figures 항목 예시: {stage:'carving',src:'assets/sketch.jpg',alt:'스케치',caption:'Fig. 01 — 초기 스케치'}. 프로젝트의 비어 있는 단계는 숨겨짐. 초안은 화면에서 숨길 뿐 소스에는 남으므로 비공개 회사 정보는 저장소에 올리지 말 것.

## 메인 비주얼 (조각 도트)
홈 히어로 우측의 Canvas 도트 조각. Three.js 없이 순수 Canvas API.
- `sculpture-dots.js`: 독립 컴포넌트. `SculptureDots.mount(element, config)` → `destroy()`.
- `sculpture.config.js`: 이미지 경로, 도트 간격, 최대 해상도, 도트 색, 마우스 반응 범위 등 모든 설정값.
- `assets/sculpture-rest.png`(돌덩이 윗면을 조금 키운 깎이기 전 원석) / `assets/sculpture-reveal.png`(원본 그대로) / `assets/sculpture-mask.png`(머리 톤 보정 범위): 첨부된 클로즈업 사진에서 `python3 tools/compose_sculpture.py 원본 assets/sculpture-rest.png assets/sculpture-reveal.png assets/sculpture-mask.png` 로 생성 (실제 사진 픽셀만 사용, 좌표 상수는 스크립트 상단). **라이선스 미확인 임시 에셋 — 배포 전 CC0 원본으로 교체**(다른 사진이면 좌표를 다시 잡을 것). `srcRest` 를 비우면 단일 이미지로 동작. 느낌 조정은 `sculpture.config.js`. 마우스 hover·드래그, 페이지 스크롤(`scroll`, 조각이 보일 때 조각 전체가 완전히 드러남, 멈추면 `scrollHoldTime` 뒤 복귀), 터치 드래그(세로 스크롤은 유지, 손가락을 떼면 `touchHoldTime` 뒤 원석으로 복귀)에 반응하며 `touch: false` 면 터치 기기는 정적 이미지, `prefers-reduced-motion` 은 항상 정적.
- 동작: 기본은 성긴 도트(7px). 커서가 접근하면 주변 해상도가 최대 4배까지 올라가 형태가 정교해지고, 벗어나면 부드럽게 복귀. 터치 기기와 `prefers-reduced-motion` 에서는 정적 도트 이미지(3.5px).
- **로컬 서버로 열어야 한다.** `index.html` 을 `file://` 로 바로 열면 브라우저 보안 때문에 getImageData 가 막혀 원본 이미지로 대체 표시된다(콘솔 경고). 배포(Vercel, https)에서는 정상.
- 외부 이미지를 쓸 때: ① 라이선스(재사용·변형 허가, 출처 표기 의무) 확인 ② 반드시 `assets/` 로 내려받아 로컬 파일로 사용(외부 URL은 Canvas CORS 로 차단됨) ③ 출처 표기가 필요하면 config 의 `credit` 에 입력(비주얼 아래에 표시).

## 구조
- index.html: 공통 레이아웃
- style.css: 디자인 및 반응형
- app.js: 해시 기반 라우팅, 필터, 상세 화면
- content.js: 프로젝트/노트 데이터
- sculpture-dots.js / sculpture.config.js: 메인 비주얼 컴포넌트와 설정
- assets/: 이미지 (sculpture-rest.png, sculpture-reveal.png 임시 에셋)
- tools/: 임시 이미지 생성 스크립트 (배포 제외)

최초 배포에는 프로젝트 및 Notes를 비워둠. 연락처는 확인된 Instagram만 연결. 이메일/이력서는 추후 추가.

## Resolution Study No. 01 (메인 비주얼 · About My Perspective)
- 원본: Commons `Paris_1er_-_Musée_du_Louvre_-_Exposition_Michel-Ange_Rodin_-_Corps_vivants_-_La_Pensée_(Auguste_Rodin).jpg` (Romainbehar, CC0 표기 — 사용자 제공). `tools/compose_louvre.py` 가 GrabCut 으로 벽을 제거하고 4:5 크롭 → `assets/sculpture-{rest,reveal,mask}.png`, `assets/la-pensee-original.jpg` 생성 (조각을 새로 그리지 않고 사진 픽셀만 사용, 국소 대비(CLAHE) 보정).
- `assets/la-pensee-original.jpg` = About Fig. 01 용 원본 크롭(가공 없음).
- 점 시스템: 밝기에 따라 크기와 밀도가 함께 변함 (`dropout`, `jitter`, `jitterMin`, `maxDotRadius`). 좌표 해시 + 고정 `seed` 라 깜빡이지 않음.
- 클릭: 조각 → `#/about` (맨 위, My philosophy). `#/about/perspective` 딥링크는 유지. GNB About / About me → `#/about` (맨 위). 해시 라우팅 유지, 키보드(Enter)·터치 지원, 드래그 후에는 이동하지 않음.
- Credits: After Auguste Rodin, La Pensée / Source photo: Romainbehar / Wikimedia Commons (CC0) / Digital reinterpretation by Seo Hayoung (About 하단). 사진 이용 조건은 배포 전 Commons 페이지에서 다시 확인할 것.

### 도트 톤 구조 (형태 우선)
- `tools/compose_louvre.py` 가 사진의 명암에서 잔 질감을 줄여(bilateral) 큰 면(밝음/중간/어두움 5단계)으로 정리하고, 머리 실루엣 가장자리·목 아래 연결부는 어둡게, 옆얼굴은 밝게 잡는다. 형태를 새로 그리지 않고 사진 명암만 사용.
- 기본 상태가 이제 **완성된 조각 전체**(`srcRest` = reveal). 커서·드래그·스크롤은 해상도를 높여 점이 더 촘촘해지는 보조 효과. 예전의 "원석 → 깎여서 얼굴 등장" 연출은 `srcRest: 'assets/sculpture-rest.png'` 로 되돌리면 복구된다.


## 히어로 인터랙션: 시선이 닿는 동안만 드러난다
- **PC**: 최초엔 돌덩이(assets/sculpture-rest.png). 조각 영역에 마우스를 올리면 전체가 한 번에 드러나고(revealTime 1000ms), 벗어나면 다시 돌덩이로 복귀(hideTime 700ms). 반복 가능, 전환 중 방향이 바뀌어도 그 자리에서 되돌아간다. 키보드 포커스(:focus-visible)도 동일하게 드러난다. 커서 주변만 드러나는 국소 방식은 쓰지 않는다.
- **모바일(호버 없음)**: 스크롤 위치로 결정 — 조각이 화면 중앙에 가까울수록 선명, 반대로 스크롤하면 다시 돌. 터치·스크롤은 막지 않는다(scrollRange/scrollPlateau/scrollSmooth).
- **prefers-reduced-motion**: 애니메이션 없이 완성된 조각을 즉시 정적으로 표시(안내 문구 없음).
- **안내 문구**: 이미지 하단 왼쪽 'Hover to discover.'(모바일 'Scroll to discover.'), 오른쪽 기존 'Resolution Study No. 01 ↗'(About My Perspective 링크 유지). 둘 다 IBM Plex Mono.
- 설정은 sculpture.config.js (revealTime, hideTime, hint, hintTouch …). 점 좌표는 고정한 채 점 크기·밀도가 보간되며 얼굴 쪽부터 번진다.
- 비교 페이지: compare.html (돌/중간/완성), type-compare.html (Pretendard vs IBM Plex 전체 시안 — `index.html?type=plex`).

- **눈 표현**: compose_louvre.py 의 EYES/EYE_GAIN 으로 눈꺼풀·눈매 명암을 사진에서 되살리고, sculpture.config.js 의 `detail` 영역(눈)은 드러난 상태에서 한 단계 촘촘한 도트로 그린다.

## Resolution Study No. 01 — 아트디렉션 시안 (정적)
- study.html: 같은 원본 사진 기준 A(가중 Voronoi 점묘·물성) / B(여백·시적) / C(회전 육각 격자·구조) × 초기 돌 / 최종 조각. 사이트에는 아직 적용하지 않음.
- 생성: `python3 tools/study_tones.py ../src/louvre.jpg /tmp/study` (톤 지도 + 자연 실루엣 + 합성 석재) → `python3 tools/study_stipple.py /tmp/study` → PNG 를 assets/study/*.webp 로 변환.

## 원석 → 조각 전환 (실제 원석 사진 기반)
- 기본 상태 = 실제 대리석 원석 사진(사진 B: 누끼 + 라벨 제거 + 중성 톤)을 도트로 표현. 최종 조각은 원석 부피 안에 완전히 들어가며, 원석은 조각 외곽을 따르지 않음.
- 에셋 생성: `python3 tools/compose_stone_assets.py /tmp/study` → `assets/sculpture-rest.png`(원석)·`sculpture-reveal.png`(조각)·`sculpture-mask.png`. 세 이미지는 같은 크기·좌표. (원석 사진 후보 A/B/C 비교: `tools/study_stone_photo.py`)
- 전환(`sculpture-dots.js`): 조각 밖 돌이 조각 윤곽에서 먼 곳부터 걷히고(`buildCarve`), 이어서 얼굴 쪽에서 형태가 드러나며 윤곽이 다듬어짐. 점 좌표는 고정, 크기·밀도만 보간. 단계 미리보기: `carve-states.html`.
- 사진 사용 권한은 출처 확인 필요(사용자 제공본).
- 해상도: 형태가 드러나는 동안 해상도가 함께 오르고(`resHold`), 시선이 머무는 동안 높게 유지. 돌로 돌아갈 때만 내려감.
- 원석 C 비교: `STONE=C ANG=-15 OUTD=assets/stone-c python3 tools/compose_stone_assets.py /tmp/study` → `stone-compare.html` (B/C 나란히 Hover).
- 히어로 원석: C 적용 (B 에셋은 assets/stone-b/ 에 보관)
- 조각 왼쪽 끝을 오른쪽처럼 불규칙한 윤곽으로 처리 (compose_stone_assets.py 의 왼쪽 경계 노이즈)
- 조각 왼쪽 윤곽: 둥근 어깨에서 오른쪽 아래로 흐르는 사선으로 재구성 (사용자 스케치 기반, compose_stone_assets.py 의 _curve)
- 좁은 화면: 조각 폭 340px 이하(컨테이너 쿼리)에서는 Hover 안내 문구를 작품 설명 아래 줄로 내려 겹침 방지
- About 문구 최종본 반영 (My philosophy·My perspective(Why this sculpture / Why dots / Why interaction)·My practice). My process·Resolution Study 크레딧은 유지

## Typography proposal — IBM Plex (2026-12-10)
- Default remains Pretendard. Add `?type=plex` to the URL to preview IBM Plex (persists across hash routes): `index.html?type=plex#/about`
- Side-by-side: `type-compare.html`
- Sans: IBM Plex Sans (EN) + IBM Plex Sans KR (KO); Mono: IBM Plex Mono only for records (eyebrow, captions, credits, hint, year/num).
- Weights: logo 500, everything else 400. H1 letter-spacing -0.035em; Korean body line-height 1.85.
- Overrides live only in `type-plex.css`; sizes/spacing untouched.
- `plex.html` = Plex 시안 전용 진입 페이지 (쿼리스트링 불필요, 아티팩트 링크에서도 동작). `type-compare.html`도 이를 사용.
- `mix.html` (+ `type-mix.css`, `type-mix.js`) = 영문만 있는 요소는 IBM Plex Sans, 한글이 포함된 요소는 Pretendard(문장 속 영단어 포함), 기록성 요소는 Plex Mono. 한글 포함 여부로 자동 판별(.t-ko/.t-en).

## 기본 서체 확정 (2026-12-10)
- `index.html` = C안(영문 IBM Plex Sans / 한글 포함 요소 Pretendard / 기록 Plex Mono)이 기본 사이트.
- `pretendard.html` = 이전 Pretendard 버전(비교용 보존), `plex.html` = IBM Plex 전체안. `type-compare.html`에서 세 안 비교.

## Index 카테고리 변경 (2026-12-14)
- All / Service Planning / Design / AI. 기존 Experiences·Stories·Objects·Worlds 제거.
- 분류 목록은 `content.js`의 `categories` 하나가 기준이며 필터 버튼과 필터링(`w.category===category`)이 이를 그대로 사용. 작품의 `category` 값은 이 중 하나여야 함.
- AI (구 Experiments): 개인 아이디어에서 출발한 창작 프로젝트, 인터랙티브 웹사이트, AI 활용 구현·기술적 실험. 그림·도자기는 작업이 쌓이면 추가 예정.

## 서체 통합 (2026-12-21)
- C안(영문 IBM Plex Sans / 한글 포함 요소 Pretendard / 기록 IBM Plex Mono)을 `index.html` 하나로 통합. 비교용 페이지(plex/mix/pretendard/type-compare)와 `?type=` 토글 제거.
- 서체 규칙은 `style.css` 하단 Typography 블록, 한글 포함 여부 자동 판별은 `typography.js`(.t-ko/.t-en).
- 조각 히어로 클릭 → `#/about` (My philosophy, 맨 위). `#/about/perspective` 딥링크는 그대로 동작.

## A Night of Letters 프로젝트 추가 (2026-12-21)
- `works/night-of-letters.js` (정보 + blocks), 에셋 가이드 `assets/works/night-of-letters/README.md`, 템플릿 `works/_template.js`.
- 렌더러: `app.js` `editorial()` / `style.css` 하단 Editorial 블록. Index 행에는 제목 옆에 부제가 함께 표시됨(타이포그래피 태깅은 `typography.js` 가 요소 단위로 한글 포함 여부를 판별).
- 실제 미디어가 없는 동안에는 플레이스홀더가 표시된다. 미디어를 넣으면 코드 수정 없이 교체된다.

- (2026-12-22) A Night of Letters: The Making 아래 영상(C) 제거. 미디어는 A(가로 영상, 대기), B(이미지 2장), D(모바일 이미지 2장).

## Experience & Résumé
- 데이터: `resume.js` (`window.RESUME`) 하나가 단일 소스. Home의 Experience(회사·직무·기간)와 `#/resume`의 Work Experience가 같은 `experience[]`를 참조한다.
- 항목: `profile`, `contact`(email, instagram), `experience`, `education`, `programs`, `certifications`, `awards`, `skills`, `pdf`.
- 경력별 프로젝트 연결: `experience[].projects = ['work-slug']`. 공개(draft 아님) 작품만 "Related" 링크로 표시되고, 비어 있으면 아무것도 표시하지 않는다.
- PDF: 실제 파일을 `assets/resume/`에 넣고 `pdf` 경로를 채우면 "Download PDF ↗"가 나타난다. 빈 문자열이면 숨김.
- Footer의 Instagram 링크도 `contact.instagram.url`을 따른다.
- 코드: `app.js`의 `homeExperience()`, `homeContact()`, `resume()`; 스타일은 `style.css` 하단 "Experience / Contact · Résumé".
- Notes: 현재 숨김(SHOW_NOTES=false, nav 주석). 글이 생기면 공개.

## Home Hero (C안 Bloom)
- 파일: `hero.js`(로직) · `hero.css`(스타일) · `app.js home()`(마크업). 비교 시안 `hero-compare.*` 는 운영 배포에서 제외.
- 데이터: 작업 파일(works/*.js)의 `hero:{}` 가 있는 공개 작업만 점으로 놓입니다(대표 3~7개 권장). `cover`/`coverRatio` 가 없으면 텍스트형으로 피어납니다. 숨기려면 `hero:{show:false}`.
- 첫 방문(세션당 1회)에만 문구 인트로(≈3초)가 나오고, 상세에서 돌아오면 생략됩니다(sessionStorage `seohayoung-intro-seen`).

## Work 페이지 (`#/work`)
- 내비게이션: Home / Work / About. Work 는 공개 작업 전체를 Grid(기본, PC 2열·MO 1열, 4:3 썸네일)·List(Home Index 와 같은 행 스타일)로 탐색하며 카테고리는 보기 전환 시에도 유지됩니다.
- 코드: `app.js`(workPage) · `work.css`. 데이터는 Home·상세와 같은 `window.PORTFOLIO.works`(draft:true 는 제외).
- 작업 파일 선택 필드: `cover`+`coverRatio`(없으면 Text Cover 자동), `coverPos`('50% 30%' 등 크롭 위치), `coverFit`('contain' 으로 잘림 방지), `coverText`(Text Cover 의 한 줄 설명; 없으면 summary 첫 문장).
