// 새 프로젝트 템플릿 — 복사해서 works/<slug>.js 로 저장하고 index.html 의 works 스크립트 목록에 한 줄을 추가합니다.
// (이 파일은 로드되지 않습니다.) category 는 content.js 의 categories 중 하나여야 합니다.
window.PORTFOLIO.works.push({
  slug:'project-slug', title:'Title', subtitle:'부제', category:'Experiments', format:'Interactive Website', year:'2026',
  role:'', tools:'', url:'', status:'', draft:true, summary:'', linkLabel:'Visit Website',
  assetBase:'assets/works/project-slug/',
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
