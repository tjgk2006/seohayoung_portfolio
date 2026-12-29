(function(){
var HAN=/[ㄱ-ㆎ가-힣]/;
function flow(el){var s='';for(var c=el.firstChild;c;c=c.nextSibling){if(c.nodeType===3)s+=c.nodeValue;else if(c.nodeType===1&&getComputedStyle(c).display==='inline')s+=flow(c)}return s}
function tag(root){
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n,seen=new Set();
  while(n=w.nextNode()){
    if(!n.nodeValue.trim())continue;
    var el=n.parentElement;if(!el||/^(SCRIPT|STYLE)$/.test(el.tagName))continue;
    while(el.parentElement&&getComputedStyle(el).display==='inline'&&!/^(A|BUTTON)$/.test(el.tagName)&&el.parentElement!==document.body)el=el.parentElement;
    if(seen.has(el))continue;seen.add(el);
    if(/Plex Mono/.test(getComputedStyle(el).fontFamily))continue;
    var ko=HAN.test(flow(el));
    el.classList.toggle('t-ko',ko);el.classList.toggle('t-en',!ko);
  }
}
var t;function run(){clearTimeout(t);t=setTimeout(function(){tag(document.body)},0)}
document.addEventListener('DOMContentLoaded',function(){run();new MutationObserver(run).observe(document.body,{childList:true,subtree:true,characterData:true})});
})();
