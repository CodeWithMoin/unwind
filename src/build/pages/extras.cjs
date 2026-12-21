module.exports=function extra(ctx){
 const {out,lessons,read,put,has,ids,names,subs,index,terms,issues,search,ic,mark,page,article,global,header,footer,controller,caption,audio,cta,next,esc,b64}=ctx
 const fs=require('fs')
 article('overfitting','Why is training accuracy high but test accuracy low?', 'Check the generalization gap, compare decision trees and spot data leakage, distribution shift or underfitting.',read('overfitting.html'))
 search('Why is training accuracy high but test accuracy low?', 'Compare the results of a tree on two samples. Check the split before blaming overfitting.', 'overfitting.html','overfit bad test score poor test performance accuracy gap generalization high variance training vs test train performance lower','Worked example')
 if(has('reference.cjs'))require('../../content/reference/reference.cjs')(ctx)
 if(has('validation.html'))put('validation.html',read('validation.html').replace('<!--GLOBAL-->',global).replace('<!--HEADER-->',header('validation').replace('#main','#checks')).replace('<!--AFTER-->','<div role="region" aria-label="Learning path" class="wrap read">'+next('validation')+'</div>'+footer))
 for(const id of ['learning','attention']){
 let s=read('legacy/'+id+'.html')
 const nav=`<a href="index.html#library">All experiments</a><a href="course.html">Course</a><a href="interview.html">Interview</a><a href="notebook.html">Notebook</a><button data-notes style="display:block;width:100%;text-align:left;padding:9px 12px;cursor:pointer;border:none;background:none;font:inherit;color:inherit">Take notes</button><button data-find style="display:block;text-align:left;font:inherit;color:inherit;padding:9px 12px;width:100%;background:none;border:0;cursor:pointer">Search Unwind　/</button><a href="#notes">Read this lesson</a><a href="debug.html">Troubleshoot</a><a href="glossary.html">Glossary</a>`+ids.map(i=>`<a href="${i}.html" ${id===i?'aria-current="page"':''}>${names[i]}</a>`).join('')
 s=s.replace(/<nav><a href="index.html">All experiments.*?<\/nav>/,'<nav>'+nav+'</nav>').replace('<title>','<meta name="description" content="'+subs[id]+'"><title>').replace(/<title>.*?<\/title>/,'<title>'+names[id]+' interactive visualizer · Unwind</title>')
 s=s.replace('<style>', '<link rel="stylesheet" href="site.css"><style>').replace('</style>',`.navlab nav{max-height:75dvh;overflow:auto}.navlab a{padding:8px 12px}.navlab{z-index:10}#app header{position:relative}#app .logo .navlab summary{min-height:29px}.read{font-size:17px}.read a.action{display:inline-flex}#end{height:auto;background:none;justify-content:start}#end span{margin-right:auto}.read h2{font-size:36px}.read strong{color:var(--fg)}.read code{overflow-wrap:anywhere}#app #field canvas{outline-offset:-5px}#app header .bar a{display:inline-flex;align-items:center;justify-content:center}.read p{line-height:1.67}@media(max-width:560px){#app header .bar a{display:none}}@media(max-width:380px){#app header{padding-inline:8px}.logo{gap:3px}}@media(prefers-reduced-motion:reduce){*{transition:none!important}}	</style>`)
 s=s.replace('<button class="icon" id="help"', '<a class="icon" href="#notes" title="Read lesson" aria-label="Read lesson">'+ic('book')+'</a><button class="icon" id="help"')
 s=s.replace('</body>',`<article class="wrap read" id="notes">${require('./questions.cjs')(id)}${read(id+'-guide.html')}${next(id)}</article>${footer}</body>`)
 s=s.replace("transition=limit(transition+Math.sign(goal-transition)*dt*1.18,0,1)","transition=matchMedia('(prefers-reduced-motion: reduce)').matches?goal:limit(transition+Math.sign(goal-transition)*dt*1.18,0,1)")
 s=s.replace('</head>','<script defer src="questions.js"></script></head>')
 if(id==='learning')s=s.replace('<body>', '<body><script defer src="questions.js"></script>')
 if(id==='attention'){
 s=s.replace('<script src="bert.js"></script>',`<div id="modelLoading" role="status" style="position:fixed;z-index:8;left:50%;top:40%;transform:translateX(-50%);background:#132330;color:white;padding:22px;border-radius:14px;text-align:center;width:min(90vw,400px)">Loading the attention model…</div><script src="bert.js"></script><script>if(typeof bert==='undefined'){document.getElementById('modelLoading').innerHTML='Could not load bert.js. Check the site files and reload. <a style="text-decoration:underline" href="#notes" onclick="this.parentNode.remove()">Read the lesson</a>'}else{document.getElementById('modelLoading').remove()}</script>`).replace('render();requestAnimationFrame(animate)',"if(typeof bert!=='undefined'){render();requestAnimationFrame(animate)}else{document.getElementById('app').inert=true}")
 }
 s=s.replace('</body>',header(id).slice(header(id).indexOf('<dialog id="sitedialog"'))+'<script src="search.js"></script></body>')
 s=s.replace("window.addEventListener('keydown',e=>{","window.addEventListener('keydown',e=>{if(document.getElementById('sitedialog')?.open)return;")
 const script=id==='learning'?'The white line':'The brighter path', replacement=id==='learning'?'The boundary':'The strongest path'
 s=s.replaceAll(script,replacement).replace(/,clips=(\[.*?\])/,(_,src)=>{
  const tracks=JSON.parse(src)
  tracks[id==='learning'?1:2]=b64('clips/'+id+'-0.mp3')
  return ',clips='+JSON.stringify(tracks)
 })
 if(has('legacy-patch.cjs'))s=require('../legacy/legacy-patch.cjs')(s,id)
 if(has('print-legacy.cjs'))s=require('../legacy/print-legacy.cjs')(s,id)
 s=s.replace(/<svg viewBox="0 0 44 44" stroke-width="3.35">.*?<\/svg>/,mark)
    .replace(/<link rel="icon" [^>]+>/,global.match(/<link rel="icon" [^>]+>/)[0])
 if(has('legacy-walk.cjs'))s=require('../legacy/legacy-walk.cjs')(s,id)
 put(id+'.html',s)
 }
 for(const f of ['bert.js','LICENSE.txt'])fs.copyFileSync('legacy/'+f,out+'/'+f)
 if(has('embeddings.cjs'))require('./embeddings.cjs')(ctx)
 if(has('home.cjs'))require('./home.cjs')(ctx)
 const {topics,summaries,tokenize,finder}=require('../../content/reference/find.cjs')
 for(const path of Object.keys(topics)){
  const item=index.find(r=>r[2]===path)
  if(!item)throw Error('Missing search destination '+path)
  if(summaries[path])item[1]=summaries[path]
  item.push(topics[path])
 }
 put('search.js',read('search.js').replace('FINDER',()=>finder.toString()).replace('TOKENIZER',()=>tokenize.toString()).replace('INDEXHERE',()=>JSON.stringify(index)))
}
