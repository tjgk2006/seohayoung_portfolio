# seohayoung — 개발 인수인계 v0.1

## 목표
개인 포트폴리오 겸 장기 아카이브. 우선 빈 뼈대를 배포하고 실제 작업과 글을 점진적으로 등록한다. 사이트명 seohayoung, 철학 Giving form to the unseen. 잠재된 가능성을 발견하고 나만의 관점으로 조각한다.

## 기존 코드 (변경 없이 동봉)
정적 HTML/CSS/JS. index.html 공통 셸, style.css 스타일, app.js 해시 라우팅 및 렌더링, content.js 콘텐츠. 빌드 불필요. 기존 구조를 유지하며 수정한다.

## IA / 라우팅
| 화면 | URL | 구성 |
|---|---|---|
| Home / Index | `#/` | Hero(좌: 철학 문구, 우: 조각 도트 비주얼) → Index → 카테고리 필터 → 프로젝트 목록 또는 빈 상태 |
| About | `#/about` | My philosophy → My process → Practice |
| Work Detail | `#/works/:slug` | 돌아가기 → 제목/설명 → 기간/역할/상태 → 선택적 커버/요약/외부 링크 → 6단계 본문 → 목록 |
| Notes | `#/notes` | 제목/설명 → 발행된 글 목록 또는 빈 상태 |
| Note Detail | `#/notes/:slug` | 돌아가기 → 제목/날짜/분류 → 본문 |
| Not found | 잘못된 경로/미등록 slug | 오류 안내 및 Index 이동 |

공통 헤더: 로고, Index, About, Notes. 공통 푸터: 저작권, Instagram. 카테고리는 별도 페이지가 아닌 목록 필터(All, Service Planning, Design, AI). Contact 별도 페이지 없음. 이메일/이력서는 자료 확보 후 추가 검토.

## 디자인
Editorial Minimalism. 배경 #FAFAF8, 본문 #252525, 보조 #686862, 선 #DCDCD5. Pretendard Variable(jsDelivr CDN, OFL), 실패 시 Arial 및 한글 시스템 폰트로 대체. max-width 1180px, 데스크톱 좌우 64px, 700px 이하 22px. 직각, 여백, 가는 선. 도록 감각은 이미지 캡션/넘버링에만 적용. 도슨트 모드나 장식적 애니메이션은 만들지 않는다. 예외: 메인 비주얼의 Resolution 인터랙션(커서 접근 시 도트 해상도 상승)은 "관찰할수록 형태가 정교해진다"는 의미를 가진 기능이므로 허용한다. 무작위 흩어짐, 그라데이션, 그림자는 쓰지 않는다. 모바일과 prefers-reduced-motion 에서는 정적 이미지.

## 공통 상세 템플릿
1. The Stone — 마주한 대상과 가능성
2. The Discovery — 잠재된 가능성의 발견
3. The Perspective — 나만의 관점과 해석
4. The Carving — 선택과 실험, 구현
5. The Form — 세상에 드러난 형태
6. The Becoming — 조각을 통한 나의 변화
Discovery와 Perspective 분리 유지. 서비스 기획은 실제 기여/성과 중심, 진행 중 과제의 결과를 임의 확정하지 않는다. 비어 있는 단계는 현재 코드에서 숨긴다.

## 데이터 계약
`window.PORTFOLIO`: categories, works, notes.
work: slug, title, subtitle, category, year, period, role, status, draft, cover, summary, url, stone, discovery, perspective, carving, form, becoming, figures[]. figures: stage, src, alt, caption. note: slug, title, date, category, body, draft.
slug는 컬렉션 내 고유해야 한다. draft:true는 화면에서 숨겨지지만 JS 원본에서 읽을 수 있으므로 기밀 데이터는 공개 저장소 및 배포물에 절대 포함하지 않는다. 실제 공개 가능한 자료만 등록한다.

## 프로젝트 에디토리얼 페이지 (blocks 구조)
- 프로젝트 1개 = `works/<slug>.js` 1파일(정보 + blocks). `index.html` 에서 `content.js` 다음에 `<script src="works/<slug>.js" defer>` 를 추가한다. 템플릿: `works/_template.js`.
- 추가 필드: format, tools, linkLabel, assetBase, blocks[]. `blocks` 가 있으면 `app.js` 의 `editorial()` 렌더러, 없으면 기존 6단계(`stone…becoming`) 레이아웃을 사용한다.
- blocks 종류: `text`(title, paras | sections[{title,paras}]), `media`(layout: full | pair | portraits, items[{kind,file,poster,ratio,alt,caption,autoplay,label}]), `cta`(label, url은 info.url), `credits`(role/tools/year 를 info 에서 가져옴).
- 미디어는 `assetBase + file` 경로. 파일이 없거나 로드 실패 시 label/파일명이 적힌 플레이스홀더로 자동 대체. 영상: autoplay:true 는 음소거·반복(모션 감소 설정이면 컨트롤 표시), false 는 컨트롤만 제공하며 자동 재생·자동 음악 없음. 이미지는 자르지 않고(contain) 불러온 뒤 실제 비율로 보정한다.
- 에셋 파일명/권장 사양: `assets/works/<slug>/README.md`.

## 구현 검증 요청
- 로컬 서버에서 모든 메뉴, 필터, 직접 해시 접근, 뒤로 가기, 미등록 slug 검증
- 임시 테스트 데이터로 상세/캡션/초안 제외 확인 후 배포 전에 제거
- 데스크톱과 모바일(390px 전후) 가로 넘침 및 키보드 포커스 검증
- 실제 프로젝트·Notes는 비워 둔다. 실제 사진이나 성과를 지어내지 않는다.
- Vercel Framework Preset Other, 별도 빌드 없음. 배포 전 확인.
- 기존 코드와 시안이 다를 때는 기존 코드 및 본 문서 우선. 시각 시안은 배치 가이드이며 실제 렌더링 캡처가 아니다.

## 디자인 참고
https://liamcole.framer.website/
https://nolan-barret.framer.website/
https://titarvl.framer.website/
https://myos.framer.website/
https://oskar-lund.framer.website/

## 메인 비주얼 (조각 도트)
- 콘셉트: 거친 돌에서 얼굴이 드러나는 조각을 흑백 Halftone Dot 으로 표현. 디지털화, 관찰자의 시선, 해상도의 변화.
- 구현: `sculpture-dots.js`(Canvas 컴포넌트) + `sculpture.config.js`(설정값). Three.js 미사용. 이미지 픽셀 명암을 getImageData 로 읽어 어두울수록 큰 점. 배경 투명, 색 #252525.
- 작품: 로댕의 "La Pensée"(1895, 오르세 미술관 소장, 모델 카미유 클로델). 작품 자체는 저작권 만료이나 **사진은 별도 저작권**이 있다. 현재 에셋은 사용자가 첨부한 클로즈업 사진(검은 배경)에서 `tools/compose_sculpture.py` 로 만든 것으로 **출처·라이선스 미확인 → 배포 전 교체 필요**. Commons 'La Pensee-Rodin-Orsay.jpg'(Shonagon, CC0 표기)의 원본을 받아 같은 스크립트로 다시 만들고, 라이선스를 확인한 뒤 필요하면 config 의 `credit` 에 출처를 표기한다.
- 렌더링: 적분 이미지 기반 톤 지도 + 22° 회전 격자 + 좌표 해시 지터/생략(Fine Halftone 70% + Point Cloud 30%). 점 반지름은 간격의 42% 이하. 마우스 근처는 4.5px → 2.25px 로 해상도 상승(반경 120px). 모바일/모션 감소는 3px 정적 이미지(머리·얼굴이 드러난 reveal 이미지). 기본 상태는 `assets/sculpture-rest.png`(원석), 마우스 근처는 `assets/sculpture-reveal.png` — reveal 은 원본 그대로(얼굴 둘레 돌이 파이고 그림자가 진 실제 형태), rest 는 머리·파인 자리를 같은 돌 표면으로 메우고 머리 높이까지 돌덩이를 키운 "머리를 품은 원석"(커서가 다가가면 머리 둘레 돌이 사라지며 깎이는 것처럼 보임). mask 는 머리 톤 보정 범위. 머리 근처에 커서가 오면 `focus` 자석으로 머리 전체가 한 번에 드러난다.
- 설정값을 바꿔도 Index/About/Notes/상세 구조는 변하지 않는다.

- 에셋 생성: `python3 tools/compose_louvre.py SRC.jpg assets` (좌표는 CROP/FINAL 기준, 다른 사진이면 재설정). `compose_orsay.py`/`compose_sculpture.py` 는 이전 사진용.
- 라우트 추가: `#/about/perspective` (About 앵커). `app.js` 의 `toPerspective()` 와 클릭 가드(드래그 8px 이상은 이동 안 함) 참고.

## Experience / Résumé rules
- 경력·학력·연락처 등 이력 정보는 `resume.js` 한 곳에서만 수정한다. Home과 `#/resume`에 값을 복사해 넣지 않는다.
- 전역 메뉴(Index / About / Notes)를 늘리지 않는다. Contact 전용 페이지를 만들지 않는다.
- 프로젝트가 없는 경력에 빈 링크를 노출하지 않는다. PDF 파일이 없으면 다운로드 버튼을 노출하지 않는다.
- 프로필 사진, 아이콘 장식, 타임라인 그래픽, 스킬 레벨 그래프, 섹션 번호를 추가하지 않는다.

- Home Hero 는 C안 Bloom(`hero.js`/`hero.css`). 작업의 `hero` 설정으로 노출·위치를 관리하며, 레이아웃·색·호버 정책은 사용자 확인 없이 바꾸지 않는다.
