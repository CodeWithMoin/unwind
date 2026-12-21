// The same manifest powers static links and links created by search, notes and progress.
const {modules,books}=require('../../content/course/curriculum.cjs')
const fs=require('node:fs'),path=require('node:path')
function makeLink(aliases,clean,anchors){
 return function link(href){
  const [file,hash='']=href.split('#')
  if(!/^[\w-]+\.html$/.test(file))return href
  const id=file.slice(0,-5),[name,section]=aliases[id]||[id]
  const fragment=section?section+(hash?'--'+hash:''):name==='course'&&Object.hasOwn(anchors,hash)?anchors[hash]:hash
  return (clean?'/'+(name==='index'?'':name):name+'.html')+(fragment?'#'+fragment:'')
 }
}
module.exports=({read,put,out,page,esc,ic})=>{
 const clean=process.env.UNWIND_CLEAN_URLS==='1'
 const tracks={},titles={},aliases={},anchors={},chapters=[],localIds=new Set()
 const root={course:'course',isl:'isl',prml:'bishop',scratch:'from-scratch'}
 for(const name of Object.keys(books))aliases[name]=[clean?root[name]:name]
 modules.forEach((m,i)=>{
  anchors['chapter-'+(i+1)]=m
  anchors['milestone-'+(i+1)]='checkpoint-'+m
 })
 const url=makeLink(aliases,clean,anchors)
 const file=id=>(aliases[id]?.[0]||id)+'.html'
 function lesson(track,i,title,intro,key,label,summary,html,info={}){
  const items=tracks[track]??=[]
  const slug=track==='course'?modules[i]:books[track].chapters[i]
  const name=root[track]+'-'+slug
  const chapter=items[i]??={title,intro,name,slug,rows:[]}
  const oldId=key.slice(key.indexOf('-')+1),id=info.slug||oldId
  if(!slug||titles[key]||!/^[-a-z0-9]+$/.test(id))throw Error('Invalid section '+key)
  chapter.rows.push({id,key,label,html,oldId,concept:info.concept})
  titles[key]=label
  aliases[name]=[clean?root[track]+'/'+slug:name]
  aliases[key]=[aliases[name][0],id]
 }
 const pad=n=>String(n+1).padStart(2,'0')
 function body({id,key,html,label,oldId,concept},n,course){
  // Scope labels, panel IDs, and in-lesson anchors without changing saved progress IDs.
  const content=html.replace(/aria-label="(Lesson steps|Lesson navigation)"/g,(_,text)=>'aria-label="'+text+' · '+esc(label)+'"').replace(/ id="([\w-]+)"/g,(_,local)=>{
   localIds.add(local)
   return ` data-local="${local}" id="${id}--${local}"`
  }).replace(/ (for|aria-labelledby|aria-controls)="([\w-]+)"/g,` $1="${id}--$2"`)
   .replace(/href="#([\w-]+)"/g,`href="#${id}--$1"`)
   .replace('<h1>','<h2 class="paperTitle">').replace('</h1>','</h2>')
  return `<section class="paper" tabindex="-1" id="${id}" data-key="${key}"${oldId!==id?` data-old-id="${oldId}"`:'' } ${course?'data-current="'+id+'"':''}>
   ${course?'':'<div class="lessonNo">Lesson '+pad(n)+(concept?'　/　'+esc(concept):'')+'</div>'}${content}</section>`
 }
 const illustrations={
  'isl-support-vector-machines':{asset:'svm-lessons.js',source:`<p class="sourceLine">Based on Chapter 9, exercises 2 and 3 of <cite>An Introduction to Statistical Learning</cite> by James, Witten, Hastie and Tibshirani. The seven original observations and the circle come from the exercises. We added the outlier, ring samples, green triangles and validation scores for practice. We fitted the models offline with scikit-learn. Your browser computes predictions from those weights. <a href="https://github.com/CodeWithMoin/unwind/blob/main/qa/svm-reference.py">Verify the calculations</a>.</p>`},
  'isl-tree-based-methods':{asset:'tree-lessons.js',source:`<p class="sourceLine">Based on Chapter 8 of <cite>An Introduction to Statistical Learning</cite> by James, Witten, Hastie and Tibshirani. Hitters and simulated Carseats are from <a href="https://cran.r-project.org/package=ISLR">ISLR 1.4</a> (GPL-2). We fit natural log salary on 263 players with recorded pay. Our pruning example starts with a two-level tree. The forest and boosting examples use the same fixed 24 training rows. Boosting also uses eight held-out rows. These small demonstrations illustrate the algorithms. <a href="https://github.com/CodeWithMoin/unwind/blob/main/qa/tree-data.py">Verify the calculations</a>.</p>`},
  'isl-nonlinear-models':{asset:'curves.js',source:`<p class="sourceLine">Based on Chapter 7 of <cite>An Introduction to Statistical Learning</cite> by James, Witten, Hastie and Tibshirani. Wage comes from <a href="https://cran.r-project.org/package=ISLR">ISLR 1.4</a> (GPL-2), assembled by Steve Miller from Current Population Survey data. The sample covers 3,000 male workers in the Mid-Atlantic region, 2003–2009. Pay is in thousands of dollars. These are descriptive fits on all rows. We chose our own bands, penalties, fixed age radii and additive terms. <a href="https://github.com/CodeWithMoin/unwind/blob/main/qa/wage-curves.py">Verify the calculations</a>.</p>`},
  'isl-model-selection':{asset:'selection.js',source:`<p class="sourceLine">Based on Chapter 6 of <cite>An Introduction to Statistical Learning</cite> by James, Witten, Hastie and Tibshirani. Hitters summaries from <a href="https://cran.r-project.org/package=ISLR">ISLR 1.4</a> (GPL-2). The 1987 salaries came from Sports Illustrated and 1986 statistics from The 1987 Baseball Encyclopedia Update. We excluded 59 of 322 players with missing salary. Our split and five-column pool illustrate model selection after exploration. The coin experiment uses only the NCI60 column count. <a href="https://github.com/CodeWithMoin/unwind/blob/main/qa/selection-data.py">Verify the calculations</a>.</p>`},
  'isl-resampling':{asset:'resampling.js',source:`<p class="sourceLine">Based on Chapter 5 of <cite>An Introduction to Statistical Learning</cite> by James, Witten, Hastie and Tibshirani. We used Auto and the simulated Portfolio data from <a href="https://cran.r-project.org/package=ISLR">ISLR 1.4</a> (GPL-2). The splits, 12-car classification task, fixed draws and animations are our teaching examples. Paired returns are centered and rounded to seven decimal places. <a href="https://github.com/CodeWithMoin/unwind/blob/main/qa/resampling-data.py">Verify the calculations</a>.</p>`},
  'isl-unsupervised-learning':{asset:'unsupervised.js',source:`<p class="sourceLine">Based on Chapter 10 of <cite>An Introduction to Statistical Learning</cite> by James, Witten, Hastie and Tibshirani. PCA summaries use the original <a href="https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/USArrests.html">R USArrests table</a>, including the documented Maryland transcription error, for comparison with the book. NCI60 summaries come from <a href="https://cran.r-project.org/package=ISLR">ISLR 1.4</a> (GPL-2). We use the first eight cell lines for the small exercises. <a href="https://github.com/CodeWithMoin/unwind/blob/main/qa/unsupervised-data.py">Verify the calculations</a>.</p>`},
  'isl-classification':{asset:'classifiers.js',source:`<p class="sourceLine">Examples from Chapter 4 of <cite>An Introduction to Statistical Learning</cite> by James, Witten, Hastie and Tibshirani. The card data are simulated. Market results describe 2005 using fits from 2001–04. We derived fit summaries from <a href="https://cran.r-project.org/package=ISLR">ISLR 1.4</a> (GPL-2). The 2,000-card evaluation split is our own exercise. <a href="https://github.com/CodeWithMoin/unwind/blob/main/qa/classification-data.py">Reproduce the calculations</a>.</p>`},
  'isl-introduction':{source:`<p class="sourceLine">Examples from <cite>An Introduction to Statistical Learning</cite>, Chapter 1. We computed summaries, a two-dimensional projection and prediction scores from <a href="https://cran.r-project.org/package=ISLR">ISLR 1.4</a> by James, Witten, Hastie and Tibshirani (GPL-2). <a href="https://github.com/CodeWithMoin/unwind/blob/main/qa/isl-data.py">See the calculations</a>.</p>`},
  'isl-statistical-learning':{asset:'foundations.js',source:`<p class="sourceLine">Based on Chapter 2 of <cite>An Introduction to Statistical Learning</cite> by James, Witten, Hastie and Tibshirani. Sales statistics are grouped from Advertising. Income1 comes from the book’s simulation, rounded for arithmetic. The later simulations are original teaching examples. <a href="https://www.statlearning.com/resources-first-edition">Dataset sources</a>.</p>`},
  'isl-linear-regression':{asset:'advertising.js',source:`<p class="sourceLine">Chapter 3 of <cite>An Introduction to Statistical Learning</cite> by James, Witten, Hastie and Tibshirani. We calculated fits from <a href="https://www.statlearning.com/resources-first-edition">Advertising</a>. Background dots use rounded display coordinates. The final lesson uses 12 markets and an invented point to test influence. <a href="https://github.com/CodeWithMoin/unwind/blob/main/qa/advertising-fit.py">Verify the fits</a>.</p>`}
 }
 function render(){
  for(const [track,items] of Object.entries(tracks)){
   const course=track==='course'
   const title=course?'Learning plan':books[track].name
   items.forEach((ch,i)=>{
    const tree=items.map((group,k)=>`<details class="branch" ${i===k?'open data-selected':''}>
     <summary><span>${pad(k)}</span>${esc(group.title)}${ic('down')}</summary>
     ${group.rows.map(({key,label,concept},j)=>`<a href="${key}.html" data-row="${key}"><span>${pad(j)}</span>${esc(concept||label)}</a>`).join('')}
     ${course?'<'+'a class="reviewChapter" href="course.html#milestone-'+(k+1)+'">Chapter checkpoint ↗</a>':''}
     </details>`).join('')
    const sidebar=`<aside class="bookRail">
     <button class="railToggle" aria-expanded="false" aria-controls="bookMenu">${ic('book')} <span>Chapter ${pad(i)}</span>${ic('down')}</button>
     <nav id="bookMenu" aria-label="Chapter navigation">
     <div class="railHead"><a href="${track}.html" class="railBack">← ${esc(title)}</a>
     <label>${ic('search')}<input type="search" placeholder="Find a lesson" aria-label="Find a lesson in ${esc(title)}"></label></div>
     <div class="branches">${tree}<p id="noLesson" role="status" hidden>No lessons match. Try a shorter word.</p></div>
     </nav></aside>`
    const contents=course?`<nav class="pageGuide" aria-label="On this page"><b>In this lesson</b>
     ${[['','Overview'],['how-it-works','How it works'],['derive','Theory'],['experiment','Experiment'],['pitfalls','Pitfalls'],['check','Quick check'],['defend','Interview']].map(([part,text])=>`<a data-part="${part}" href="#${ch.rows[0].id}${part?'--'+part:''}">${text}</a>`).join('')}
     <a class="practiceLink" href="interview.html#${ch.rows[0].id}">Practice question ↗</a></nav>`:''
    const extra=illustrations[ch.name]
    const extension=extra?`<link rel="stylesheet" href="intro.css">${extra.asset?`<script defer src="${extra.asset}"></script>`:''}<script defer src="intro.js"></script>`:''
    page(ch.name,ch.title+' · '+title,ch.intro,`<div class="chapterLayout ${course?'planLayout':'bookLayout'}">
     ${sidebar}<div class="sheets ${course?'course':''}">
     <div class="chapterHeading"><span>Chapter ${pad(i)}</span><h1>${esc(ch.title)}</h1></div>
     ${ch.rows.map((r,n)=>body(r,n,course)).join('')}
     ${extra?.source||''}</div>${contents}</div>`,
     `<link rel="stylesheet" href="${course?'course':'path'}.css"><link rel="stylesheet" href="chapter.css">
      ${extension}${course?'<script defer src="course.js"></script><script defer src="mini.js"></script>':'<script defer src="path.js"></script>'}
      <script defer src="chapter.js"></script>`)
    chapters.push(ch.name)
   })
  }
  for(const asset of ['intro.js','intro.css','foundations.js','classifiers.js','unsupervised.js','resampling.js','selection.js','curves.js','tree-lessons.js','svm-lessons.js'])put(asset,read(asset))
  put('advertising.js',read('advertising.js').replace('ADVERTISING_DOTS',read('ad-dots.json').trim()))
  put('chapter.css',read('chapter.css'))
  put('chapter.js',read('chapter.js'))
  return chapters
 }
 function finish(pages){
  for(const css of ['course.css','path.css']){
   put(css,read(css).replace(/#([\w-]+)/g,(match,id)=>localIds.has(id)?`:is(#${id},[data-local="${id}"])`:match))
  }
  put('routes.js',`window.unwindLink=(${makeLink})(${JSON.stringify(aliases)},${clean},${JSON.stringify(anchors)})\n`+read('scope.js'))
  for(const id of pages){
   const original=path.join(out,id+'.html')
   let html=read(original)
   if(!html.includes('src="routes.js"'))html=html.replace('<title>','<script src="routes.js"></script><title>')
   if(id==='course')html=html.replace(/id="((?:chapter|milestone)-\d+)"/g,(_,k)=>'id="'+anchors[k]+'"')
   html=html.replace(/href="([\w-]+\.html(?:#[\w/-]+)?)"/g,(_,href)=>{
    const to=url(href),here=url(id+'.html')
    return 'href="'+(to.startsWith(here+'#')?to.slice(here.length):to)+'"'
   })
   if(clean&&chapters.includes(id))html=html.replace(/(src|href)="([\w.-]+\.(?:js|css|svg))"/g,'$1="/$2"')
   put(file(id),html)
   if(file(id)!==id+'.html')fs.unlinkSync(original)
  }
  // The browser alone can read the fragment in a bookmarked legacy URL.
  for(const key of Object.keys(titles).filter(k=>k.startsWith('learn-'))){
   const to=url(key+'.html')
   put(key+'.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><title>${esc(titles[key])} · Unwind</title><script>location.replace("${to}"+(/^#[\\w-]+$/.test(location.hash)?"--"+location.hash.slice(1):""))</script><a href="${to}">Continue to ${esc(titles[key])}</a></html>`)
  }
 }
 return {lesson,render,finish,titles,url,file}
}
