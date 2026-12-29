// 경력·학력·연락처 등 이력 데이터의 단일 소스입니다.
// - Home 의 Experience 와 Résumé(#/resume)의 Work Experience 는 모두 `experience` 를 참조합니다. 한 곳만 수정하면 두 화면에 반영됩니다.
// - 기간은 start / end('Present' 가능)로 입력하면 "2023.10 — Present" 형식으로 표시됩니다.
// - experience[].projects: 이 경력과 연결할 프로젝트 slug 목록. 실제로 공개(published)된 작품만 링크로 노출되며, 비어 있으면 아무것도 표시하지 않습니다.
// - experience[].homeKo: true 이면 Home 에서 "Company (한글명)" 으로 한글명을 함께 표시합니다.
// - pdf: 이력서 PDF 경로(예: 'assets/resume/seo-hayoung-resume.pdf'). 빈 문자열이면 다운로드 링크를 노출하지 않습니다.
window.RESUME={
  profile:{
    name:'Seo Hayoung', nameKo:'서하영', title:'Service Planner & Designer',
    summary:'시각디자인을 전공하고 브랜드 디자이너로 일했습니다. 현재는 교보문고에서 서비스 기획을 담당하며, 개인 프로젝트를 통해 디지털 창작을 이어가고 있습니다.'
  },
  contact:{
    email:'onlehaaru@naver.com',
    instagram:{url:'https://www.instagram.com/draaw_my_wish/',handle:'@draaw_my_wish'}
  },
  pdf:'',
  experience:[
    {company:'Kyobo Book Centre',companyKo:'교보문고',role:'Service Planner',team:'프로덕트기획팀',start:'2023.10',end:'Present',
     summary:'회원, 주문·결제, B2B, 검색, 전시 도메인을 경험했습니다. 데이터 분석을 통한 문제 정의부터 서비스 정책 및 화면 설계, 개발·디자인 협업, 배포와 효과 검증까지의 과정을 담당하고 있습니다.',
     bullets:[],projects:[]},
    {company:'Launched',companyKo:'런치드',homeKo:true,role:'UX/UI & BX Designer',start:'2022.05',end:'2023.01',
     summary:'',bullets:['서비스 리뉴얼 및 브랜딩 총괄','SNS 콘텐츠 디자인 총괄'],projects:[]},
    {company:'Yulsite',companyKo:'율사이트',homeKo:true,role:'BX Designer',start:'2021.11',end:'2022.04',
     summary:'',bullets:['브랜딩 및 SNS 콘텐츠 디자인'],projects:[]}
  ],
  education:[
    {school:'경기대학교',detail:'시각정보디자인학과 졸업',start:'2016.02',end:'2021.02'}
  ],
  programs:[
    {name:'Toss Phi Pre-Course',track:'Design, Engineering & AI',start:'2026.05',end:'2026.07',
     summary:'디자인, 엔지니어링, AI를 활용한 프로덕트 제작 과정 수료.'}
  ],
  certifications:[
    {name:'SQLD',detail:'SQL 개발자'}
  ],
  awards:[
    {title:'Insper Award',detail:'학생부문 1위 · 2021'},
    {title:'월간 디자인 Vol. 522',detail:'수상작 인터뷰 · 2021'}
  ],
  skills:[
    {group:'Service Planning',items:['Service Planning','Product Policy','UX Planning']},
    {group:'Design',items:['BX Design','UX/UI Design','Visual Design']},
    {group:'Data & Analytics',items:['GA4','SQL']},
    {group:'Design Tools',items:['Figma','InDesign','Illustrator','Photoshop','Premiere Pro']},
    {group:'Creative Technology',items:['Claude','AI-assisted Prototyping','Supabase','Vercel']}
  ]
};
