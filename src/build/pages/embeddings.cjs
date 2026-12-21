module.exports=({controller,page,put,read,ic,b64,caption,audio,next,has})=>{
 const story=require('../../../words-story.json')
 const css=`
 #scene{background:var(--surface)}
 #scene canvas{touch-action:none;cursor:grab}
 #scene .atop{position:absolute;top:16px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:6px}
 .atop .picks{width:204px}
 #scene .mapFoot{position:absolute;bottom:18px;left:18px;right:18px;display:flex;align-items:end;justify-content:space-between;gap:8px;pointer-events:none}
 #scene .tools{display:flex;gap:6px;flex:none;pointer-events:auto}
 #scene .tools button{font-size:13px;padding:7px 13px;min-width:36px;justify-content:center}
 #scene .tools button[aria-pressed=true]{color:var(--ice)}
 .frost{border:1px solid var(--hair);border-radius:4px;background:#fffef9eb;display:flex;padding:4px;align-items:center}
 #report{color:var(--fg);padding:9px 12px;letter-spacing:-.01em;font-size:14px;line-height:1.35;font-weight:550;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;min-width:0}
 #values,#mapBars,#storyBars{position:relative;height:58px;margin:12px 0 5px;background:linear-gradient(transparent 49%,#d8d5c9 49%,#d8d5c9 51%,transparent 51%)}#values i,#mapBars i,#storyBars i{position:absolute;width:.72%;border-radius:2px}
 #storyVector{display:none}
 #ranking{margin-top:10px}#ranking button{padding:7px 2px;display:flex;align-items:center;gap:15px;width:100%;font-size:14px}
 #ranking span{width:35%;text-align:left;overflow:hidden;text-overflow:ellipsis}
 #ranking i{background:var(--wash);flex:1;height:4px;border-radius:8px}#ranking u{height:100%;background:var(--ice);display:block;border-radius:6px}
 #ranking button:hover{color:var(--ice)}
 #ranking button[aria-current=true] :is(span,output){color:var(--ice);font-weight:600}
 #comparison{font-size:18px;font-variant-numeric:tabular-nums;letter-spacing:-.02em;color:var(--ice);margin-bottom:10px}
 #comparison,#vecname,#resultTitle{overflow-wrap:anywhere}
 #finder{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
 #finder label{flex:1;min-width:70px}
 #finder #calcbox{display:flex;align-items:center;gap:5px;flex:1}#calcbox label{min-width:0}
 #finder button{border-radius:4px;padding:10px}
 #finder input{padding-inline:7px!important;font-size:16px!important}
 #presets{display:flex;gap:4px 10px;flex-wrap:wrap;margin-top:9px}
 #presets button{font-size:13px;color:var(--ice)}
 #fail{font-size:13px;color:var(--heat)}
 #inspector{gap:16px;justify-content:space-evenly}
 body.isStory #scene .tools,body.isStory #scene .atop{display:none}
 body.isStory #scene .mapFoot{bottom:auto;top:12px;justify-content:center}
 @media(max-width:860px){
  #scene{height:min(55dvh,520px)}
  #report{font-size:12px;padding:8px}
  #scene .mapFoot{bottom:8px;left:8px;right:8px;gap:5px}
  #scene .tools button{padding:5px;min-width:30px;min-height:30px}
  #scene .tools{gap:2px;padding:3px}
  .atop .picks{width:180px}#scene .atop{top:8px}
  body.isStory #scene .mapFoot{top:8px}
  body.isStory #storyVector{display:block;position:absolute;top:8px;left:8px;right:8px;text-align:center;font-size:13px;padding:6px 12px 4px;pointer-events:none}
  #storyBars{height:48px;margin:1px 0}
  #scene:has(#storyVector:not([hidden])) .mapFoot{display:none}
 }
 @media(max-width:440px){#finder #calcbox{flex-basis:100%}#finder:has(#calcbox:not([hidden])) button{width:100%}}
 #mapWalk{border-left:1px solid var(--hair);padding:27px clamp(19px,1.9vw,30px);font-size:15px;display:flex;flex-direction:column;justify-content:center;gap:18px}
 #mapWalk .eyebrow{color:var(--heat)}
 #mapTitle{font-size:30px;margin-top:8px;outline:none}
 #mapWalk em{font:italic 1.15em var(--serif);color:var(--heat)}
 #mapWalk .choices{display:flex;flex-wrap:wrap;gap:6px}
 #mapWalk .choices button{flex:1;padding:9px 7px}
 #mapWalk .choices button[aria-pressed=true]{background:var(--ice);border-color:var(--ice);color:white}
 #mapResponse{border-top:1px solid var(--hair);padding-top:16px;min-height:153px;overflow-wrap:anywhere}
 #mapResponse p{font-size:14px;color:var(--dim);margin-top:8px}
 #mapResponse b{color:var(--ice);font-weight:500}
 #mapResponse .reading{display:flex;align-items:center;gap:10px}
 #mapResponse .reading i{height:3px;flex:1;background:var(--wash)}
 #mapResponse .reading u{display:block;height:100%;background:var(--ice)}
 #mapResponse .reading span{font:13px var(--mono)}
 #mapWalk .across:last-child{border-top:1px solid var(--hair);padding-top:15px}
 #mapWalk .across:last-child button{padding:9px 17px}
 body.mapWalking #lower{display:none}
 @media(max-width:860px){
  body.mapWalking #experiment{scroll-margin-top:-14px}
  body.mapWalking #experiment #scene{height:clamp(250px,35dvh,410px);min-height:0}
  #mapWalk{padding:15px 18px;border:none;border-top:1px solid var(--hair);gap:11px}
  #mapTitle{font-size:24px;margin-top:3px}
  #mapResponse{padding-top:10px;min-height:110px}
  #mapBars{height:38px;margin-top:6px}
  #mapWalk .across:last-child{padding-top:10px}
 }
 @media(max-width:860px) and (max-height:740px){
  body.mapWalking #experiment #scene{height:clamp(207px,33dvh,244px)}
  #mapWalk{padding:10px 13px;gap:7px;font-size:14px;line-height:1.4}
  #mapTitle{font-size:23px;margin-top:1px}
  #mapResponse{min-height:90px;padding-top:7px}
  #mapResponse p{margin-top:4px}
  #mapBars{height:30px;margin:3px 0}
  #mapWalk .across:last-child{padding-top:8px}
  #mapWalk .action{padding-block:7px!important}
 }
 /* Leave the six ranked words beside their dots on landscape tablets. */
 @media(min-width:740px){
  #comparison{display:none}
 }
 @media(min-width:740px) and (max-width:860px){
  body:not(.isStory) #experiment{grid-template-columns:minmax(0,1fr) 306px;grid-template-rows:auto;min-height:clamp(530px,calc(100dvh - 150px),790px)}
  body:not(.isStory) #experiment #scene{height:auto}
  body:not(.isStory) #experiment :is(#inspector,#mapWalk){border-top:0;border-left:1px solid var(--hair);padding:17px}
  body.mapWalking #experiment #mapWalk{font-size:15px;line-height:1.45;gap:16px}
  body.mapWalking #mapTitle{font-size:27px}
  body.mapWalking #mapResponse{min-height:158px}
  body.mapWalking #mapBars{height:51px}
  #lower{flex-direction:row;align-items:center;margin-top:10px}
  #lower p{font-size:16px}
  body.isStory #overlayStory{font-size:15px;bottom:16px}
  body.isStory #scene{height:clamp(410px,calc(100dvh - 150px),780px)}
 }
 @media(min-width:740px) and (max-width:1050px){
  #scene .mapFoot{left:10px;right:10px;bottom:10px}
  #scene .tools button{padding:5px 7px;min-width:30px}
  #report{font-size:13px;padding:9px}
  #mapWalk .choices button{padding-inline:5px}
 }
 @media(min-width:740px) and (max-height:820px){
  body:not(.isStory) #experiment #inspector{gap:11px;padding-block:15px}
  #inspector .section{padding-top:10px}
  #inspector #ranking button{padding-block:5px}
  #inspector #ranking{margin-top:5px}
  #inspector #values{height:48px;margin-block:7px 4px}
  #inspector .soft{font-size:13px}
 }
 body.isStory #inspector>:is(.picks,div:has(#finder)){display:none}
 body.isStory #inspector>section.section{border:0;padding-top:0}
 body.isStory #inspector #ranking button{padding-block:clamp(3px,calc(2dvh - 9px),9px)}
 `
 put('cloud.js',read('cloud.js'));put('atlas.js',read('atlas.js'))
 put('glove.js','const words='+read('words.json')+',xyz='+read('xyz.json')+',vectorData="'+b64('vec.bin')+'";')
 const input=(id,label)=>`<label id="${id==='word'?'baseWord':id==='against'?'pairbox':'term-'+id}"><input type="text" autocapitalize="off" spellcheck="false" autocomplete="off" placeholder="Word" aria-label="${label}" id="${id}" list="options" maxlength="32"></label>`
 page('embeddings','Word embeddings in 3D and cosine similarity','Explore 6,000 GloVe embeddings. Rotate a 3D map, compare full vectors and solve word analogies.',`<div id="workbench">
 <div id="experiment"><div id="scene"><canvas id="atlas" aria-label="3D word map. Drag or use arrow keys to rotate. Pinch or use plus and minus to zoom. Select a word using the search field." tabindex="0"></canvas>
 <div class="atop"><div class="picks"><button id="near">Neighbors</button><button id="all">All 6,000</button></div></div>
 <div class="mapFoot"><div id="report" class="frost" role="status">Loading word vectors…</div>
 <div class="tools frost"><button id="spin">Orbit</button><button aria-label="Zoom out" id="lessZoom">${ic('minus')}</button><button aria-label="Zoom in" id="moreZoom">${ic('zoom')}</button></div></div>
 <div id="storyVector" class="frost" hidden>ocean · 100 numbers<div id="storyBars" aria-hidden="true"></div></div>${caption}</div>
 <aside id="inspector" aria-label="Word explorer">
 <div class="picks"><button id="solo">Explore</button><button id="pair">Compare</button><button id="math">Arithmetic</button></div>
 <div><form id="finder">${input('word','Look up a word')}${input('against','Compare with this word')}<div id="calcbox" hidden>${input('leftTerm','Start with')} − ${input('subtract','Subtract')} + ${input('add','Add')}</div><button class="action primary" aria-label="Find words">${ic('arrow')}</button></form>
 <div id="fail" role="alert"></div><datalist id="options"></datalist><div id="presets"></div></div>
 <section class="section"><div class="across"><h2 id="vecname">moon</h2><span class="eyebrow">100 numbers</span></div><div id="values" aria-hidden="true"></div><span class="liveText">One bar per number · <span style="color:var(--ice)">Positive</span> · <span style="color:var(--heat)">Negative</span></span></section>
 <div class="section"><div id="comparison"></div><div class="across"><span id="resultTitle" class="eyebrow"></span><a href="#notes" class="minor">Similarity ↓</a></div><div id="ranking"></div></div>
 <p class="soft">Imagine each list of 100 numbers as an arrow. Cosine similarity compares directions, from −1 (opposite) to 1 (same). Drag to see how the map can distort distances.</p></aside>
 <aside id="mapWalk" aria-label="Word map guide" hidden>
 <div><div class="across"><span id="mapStep" class="eyebrow"></span><button class="minor" id="mapAgain">Restart</button></div><h2 tabindex="-1" id="mapTitle" aria-describedby="mapPrompt"></h2></div>
 <p id="mapPrompt"></p><div id="mapChoices" class="choices"></div>
 <div id="mapResponse" role="status" aria-atomic="true"></div>
 <div class="across"><button class="action" id="mapBack">Back</button><button class="action primary" id="mapNext">Next</button></div></aside></div>
 ${controller}<div id="lower"><p id="message"></p><a class="action tiny" href="#notes">Read the guide ↓</a></div></div>
 <article class="read wrap" id="notes">${require('./questions.cjs')('embeddings')}${read('embedding-guide.html')}${next('embeddings')}</article>
 <script>${audio('embeddings',story)}</script><script src="glove.js" onerror="document.getElementById('report').textContent='Missing glove.js. Keep the site files together and reload.'"></script><script src="cloud.js"></script><script src="atlas.js"></script><script src="guide.js"></script>`,'<link rel="stylesheet" href="lab.css"><style>'+css+'</style>')
}
