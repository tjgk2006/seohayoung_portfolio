// A Night of Letters — 프로젝트 정보(info)와 페이지 구성(blocks)을 한 파일에 모읍니다.
// 레이아웃 코드는 app.js 의 블록 렌더러가 담당하므로, 문구/미디어 교체는 이 파일과 assets 폴더만 수정하면 됩니다.
// 새 프로젝트는 works/_template.js 를 복사해 만들고 index.html 에 <script> 한 줄을 추가합니다.
window.PORTFOLIO.works.push({
  /* ── info ── */
  slug:'night-of-letters',
  title:'A Night of Letters',
  subtitle:'편지가 달리는 밤',
  category:'AI',
  format:'Interactive Website',
  year:'2026',
  role:'Concept, Planning, Design, AI-assisted Development',
  tools:'Claude, Web Audio API, Supabase, Vercel',
  url:'https://night-of-letters-demo.vercel.app/?letter=demo-1',
  status:'Completed',
  draft:false,
  summary:'크리스마스를 기다리는 설렘을 함께 나누는 디지털 공간입니다. 사람들이 남긴 편지가 트리에 하나씩 달리며 하나의 풍경을 완성합니다.',
  linkLabel:'Visit Website',
  assetBase:'assets/works/night-of-letters/',
  cover:'a-final-scene-poster.jpg',   // Home Hero 의 썸네일 (assetBase 기준). 없으면 텍스트형으로 표시
  coverRatio:'16/9',
  hero:{x:17,y:22,mx:27,my:6,cmy:12},  // Home Hero 노출·위치. 숨기려면 hero:{show:false} 또는 이 줄 삭제

  /* ── layout: 위에서 아래로 렌더링 ──
     text  : {title, paras[] | sections:[{title, paras[]}]}
     media : {layout:'full'|'pair'|'portraits'|'portrait'(세로형 1개), items:[{kind:'image'|'video', file, poster, ratio, alt, caption, autoplay, label}]}
     cta   : {label}      (url 은 info.url)
     credits: {}          (role / tools / year 는 info 에서 가져옴)
     file 이 없거나 로드에 실패하면 label/file 이 적힌 플레이스홀더가 자동 표시됩니다. */
  blocks:[
    {type:'media',layout:'full',items:[
      {kind:'video',file:'a-final-scene.mp4',poster:'a-final-scene-poster.jpg',ratio:'16/9',autoplay:true,alt:'눈이 내리고 오로라가 흐르는 트리 전체 풍경',label:'A — 최종 결과물 영상 (16:9)'}
    ]},
    {type:'text',title:'The Beginning',paras:[
      '크리스마스를 기다리는 설렘을 함께 나누고 싶었습니다.',
      '각자의 마음을 담은 편지를 트리에 달고, 서로의 편지를 읽으며 크리스마스를 기다리는 공간을 상상했습니다.',
      '크리스마스라는 날이 주는 환상이 있습니다. 일상에서는 쉽게 마주하기 어려운 아름다운 풍경 속에 트리를 놓고 싶었습니다. 마치 커다란 스노우볼이나 오르골에 들어온 것처럼요.'
    ]},
    {type:'media',layout:'pair',items:[
      {kind:'image',file:'b-prototype.jpg',ratio:'681/836',caption:'Initial Prototype',alt:'초기 오너먼트 트리 시안',label:'B — 초기 시안'},
      {kind:'image',file:'b-final.jpg',ratio:'900/1472',caption:'Final Scene',alt:'완성된 트리 전체 풍경',label:'B — 완성된 풍경'}
    ]},
    {type:'text',title:'The Making',sections:[
      {title:'함께 완성하는 풍경',paras:[
        '편지가 단순히 목록으로 쌓이는 것이 아니라, 트리에 하나씩 달리며 풍경의 일부가 되었으면 했습니다.',
        '원하는 트리의 형태를 찾고, 오너먼트의 색감과 종이 질감을 여러 번 수정했습니다. 편지를 걸었을 때 트리가 반짝이고 카메라가 천천히 다가가는 연출도 그 순간의 설렘을 위해 다듬었습니다.'
      ]},
      {title:'음악과 빛',paras:[
        '크리스마스가 떠오르면서도 풍경의 고요함을 해치지 않는 음악을 만들고 싶었습니다.',
        'Web Audio API를 활용해 왈츠 박자의 음악을 만들고, 처음과 끝이 자연스럽게 이어지도록 구성했습니다. 트리의 빛은 왈츠의 첫 박에 맞춰 반짝이고 곡의 흐름에 따라 퍼져 나갑니다.'
      ]}
    ]},
    {type:'text',title:'The Form',paras:[
      '눈이 내리는 트리 앞에서 다른 사람의 편지를 읽고, 자신의 편지를 걸고, 누군가에게 그 편지를 보낼 수 있습니다.',
      '사람들이 함께 만들어가는 크리스마스의 풍경입니다.'
    ]},
    {type:'media',layout:'portraits',items:[
      {kind:'image',file:'d-mobile-tree.jpg',ratio:'900/1472',alt:'모바일 트리 전체 화면',label:'D — 모바일 트리 전체 화면'},
      {kind:'image',file:'d-mobile-letter.jpg',ratio:'900/1472',alt:'모바일 오너먼트 편지 열람 화면',label:'D — 모바일 편지 열람 화면'}
    ]},
    {type:'cta',label:'Experience A Night of Letters'},
    {type:'credits'}
  ]
});
