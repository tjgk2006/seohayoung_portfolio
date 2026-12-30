// 새 프로젝트 템플릿 — 복사해서 works/<slug>.js 로 저장하고 index.html 의 works 스크립트 목록에 한 줄을 추가합니다.
// (이 파일은 로드되지 않습니다.) category 는 content.js 의 categories 중 하나여야 합니다.
window.PORTFOLIO.works.push({
  slug:'project-slug', title:'Title', subtitle:'부제', category:'AI', format:'Interactive Website', year:'2026',
  role:'', tools:'', url:'', status:'', draft:true, summary:'', linkLabel:'Visit Website',
  assetBase:'assets/works/project-slug/',
  // Home Hero(점으로 놓이는 대표 작업)에 올리려면 아래 hero 를 추가합니다. 대표 작업만 선택하세요(권장 3~7개).
  // cover: 썸네일 파일명(assetBase 기준) + coverRatio. 없으면 제목·카테고리·한 줄 설명(heroDesc)의 텍스트형으로 피어납니다.
  // hero:{}  → 자리는 자동 배정 / hero:{x:17,y:22,mx:27,my:6} → 위치 직접 지정(x,y = 스테이지 대비 %, m* = 모바일) / hero:{show:false} → 숨김
  // cover:'cover.jpg', coverRatio:'4/3', heroDesc:'한 줄 설명', hero:{},
  blocks:[
    // 와이드 미디어 1개(영상): autoplay:true 이면 음소거 반복 재생, false 이면 컨트롤 제공(자동 재생 없음)
    {type:'media',layout:'full',items:[{kind:'video',file:'a.mp4',poster:'a-poster.jpg',ratio:'16/9',autoplay:true,alt:'',label:'A — 설명'}]},
    // 본문: paras 또는 sections(소제목 포함)
    {type:'text',title:'Section',paras:['본문']},
    {type:'text',title:'Section',sections:[{title:'소제목',paras:['본문']}]},
    // 미디어 레이아웃: full(1개 와이드) | pair(2개 나란히, 모바일 세로) | portraits(세로형 2~3개, 좁으면 1열) | portrait(세로형 1개, 폭 제한)
    {type:'media',layout:'pair',items:[{kind:'image',file:'b1.jpg',ratio:'4/3',caption:'Caption',alt:'',label:'B — 설명'},{kind:'image',file:'b2.jpg',ratio:'4/3',caption:'Caption',alt:'',label:'B — 설명'}]},
    {type:'cta',label:'Experience …'},
    {type:'credits'}
  ]
});
