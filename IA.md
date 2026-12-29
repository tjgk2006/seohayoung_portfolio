# IA v0.1
```mermaid
flowchart TD
  S[seohayoung / Global navigation] --> I[Index / Home]
  S --> A[About]
  S --> N[Notes]
  I --> H[Hero]
  I --> F[Category filter]
  F --> L[All / Service Planning / Design / Experiments]
  L --> D[Work Detail]
  A --> P[My Philosophy]
  A --> M[My Process]
  A --> R[Practice]
  N --> NL[Notes List]
  NL --> ND[Note Detail]
  S -. shared .-> G[Footer: Copyright / Instagram]
```
Routes and rules: see AGENTS.md. Home and Index share one route. Filters are local UI state, not routes. Footer links are shared, not a separate Contact page.

## Experience / Résumé (v0.2)
- 전역 메뉴는 Index / About / Notes 그대로. Résumé는 메뉴가 아니라 Home의 Experience 섹션 "View résumé ↗"로 진입한다.
- Home 순서: Hero → Index → Experience → Contact → Footer.
- `#/resume`: 상단 `← Index` 링크, Profile → Work Experience → Education → Programs → Certifications → Awards & Publications → Skills & Tools → Contact. About의 Split Layout(좌 제목 / 우 내용) 재사용. 이 화면에서는 전역 메뉴 활성 표시 없음.
- Contact는 별도 페이지 없이 Home과 Résumé에만 노출한다. 문의 폼 없음.
