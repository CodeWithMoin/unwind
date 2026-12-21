// Publish each lesson as a static document. All panels have readable text without JS.
module.exports=({page,lesson,put,read,search,esc,ic,has})=>{
 const pages=[],fmt=n=>('0'+n).slice(-2)
 const scriptSafe=obj=>JSON.stringify(obj).replaceAll('<','\\u003c')
 const {books,chapterRows}=require('./curriculum.cjs')
 const reviews=require('../reading/read-isl.cjs')
 for(const [prefix,book] of Object.entries(books)){
 const chapters=book.paths.map((_,i)=>require('../'+prefix+'/'+prefix+'-'+(i+1)+'.cjs'))
 const slugs=chapters.map((c,i)=>{
  const list=chapterRows(prefix,i)
  if(list.length!==c.lessons.length)throw Error('Missing lesson slug for '+prefix+' chapter '+(i+1))
  return list
 })
 const ids=slugs.flat(), count=ids.length
 const meta=`<link rel="stylesheet" href="path.css"><script defer src="path.js"></script>`
 const link=(href,name,cl='')=>`<a class="${cl}" href="${href}">${esc(name)} ${ic('arrow')}</a>`
 const row=(l,i,j)=>`<a class="stepRow" data-chapter="${i+1}" data-position="${j+1}" data-unit="${slugs[i][j]}" href="${slugs[i][j]}.html"><span>${fmt(j+1)}</span>${esc(l.concept?l.concept+' · '+l.title:l.title)}${ic('arrow')}</a>`
 const storage='<small class="pathStorage">Progress stays in this browser. Back it up in your notebook.</small>'
 page(prefix,book.name+' · Interactive course',book.intro,`
 <div class="wrap pathLibrary" data-path="${prefix}">
 <nav class="pathSwitch" aria-label="Courses"><a href="course.html">← Learning plan</a>${Object.entries(books).map(([key,b])=>`<a href="${key}.html" ${key===prefix?'aria-current="page"':''}>${esc(b.name)}</a>`).join('')}</nav>
 <div class="pathKicker">${esc(book.name)}　 /　${chapters.length} chapters</div>
 <h1>${esc(book.headline)}<span>.</span></h1>
 <p class="pathDescription">${esc(book.intro)}</p>
 <div class="pathContents">
 <aside class="startPath"><div class="pathKicker">Your progress</div><strong id="totalProgress">0 of ${count} checks passed</strong>
 <progress max="${count}" value="0" aria-label="${esc(book.name)} checks passed"></progress>
 <small id="upLabel">Chapter 1　 /　Lesson 1</small><h2 id="upTitle">${esc(chapters[0].lessons[0].title)}</h2>
 ${link(ids[0]+'.html','Start learning','action primary resumePath')}${storage}
 <a href="notebook.html" class="pathBack">Open notebook ↗</a></aside>
 <div><div class="pathFlex"><h2>Chapters</h2><button class="pathBack" id="allChapters">Expand all</button></div>
 ${chapters.map((c,i)=>`<details class="pathChapter" id="${book.chapters[i]}" ${i?'':'open'}><summary><span>${fmt(i+1)}</span><div><strong>${esc(c.title)}</strong><small>${esc(c.intro)}</small></div><b>0 / ${c.lessons.length}</b>${ic('down')}</summary>
 <div>${c.lessons.map((l,j)=>row(l,i,j)).join('')}</div></details>`).join('')}
 <p class="sourceLine">Original lessons with small teaching datasets, following the topics in <cite>${esc(book.reference)}</cite> by ${esc(book.author)}. Implementations use JavaScript in your browser. <a href="reading.html#${book.referenceId||prefix}">Optional book references ↗</a></p></div>
 </div></div>`,meta)
 search(book.name+' course',book.intro,prefix+'.html',prefix+' textbook course chapters learning plan implement from scratch','Course')
 pages.push(prefix)
 const stageNames=['Explore','Explain','Derive','Code','Check']
 const stages=['explore','explain','derive','code','check']
 for(const [i,c] of chapters.entries()){
  for(const [j,l] of c.lessons.entries()){
   const slug=slugs[i][j],n=ids.indexOf(slug),next=ids[n+1],prev=ids[n-1]
   if(!l.summary||!l.idea||!l.prompt||l.derive.length!==3||l.quiz.length!==6||![0,1,2].includes(l.quiz[4]))throw Error('Check '+slug)
   const task=prefix==='isl'?reviews[i]:null
   const review=task?.review[0]===j?task.review[1]:undefined
   if(review&&(review.length!==l.controls.length||review.some((v,k)=>{
    const [,min,max,step]=l.controls[k]
    const tick=(v-min)/step
    return !Number.isFinite(v)||v<min||v>max||Math.abs(tick-Math.round(tick))>1e-8
   })))throw Error('Invalid review settings for '+slug)
   const title=esc(l.title)
   const body=l.run.toString().replace(/^run\s*\(/,'function run(')
   const code=body.split('\n')
   const pad=Math.min(...code.slice(1).filter(s=>s.trim()).map(line=>line.search(/\S/)))
   const source=code.map((line,k)=>k?line.slice(pad):line).join('\n')

   const names=l.concept?['Explore','Why it works','Math','Code','Check']:stageNames
   const explain=l.terms?'<dl class="clues">'+l.terms.map(([t,d])=>`<div><dt>${esc(t)}</dt> <dd>${esc(d)}</dd></div>`).join('')+'</dl>':''
   const tab=(s,k)=>`<a href="#${s}" data-view="${s}">${names[k]}</a>`
   const choices=l.quiz.slice(1,4).map((choice,k)=>`<button class="answerChoice" aria-pressed="false"><b>${'ABC'[k]}</b>${esc(choice)}</button>`).join('')
   const endLink=next?link(next+'.html',j===c.lessons.length-1?'Next chapter':'Next lesson','action primary onward'):link(prefix+'.html','Review your progress','action primary onward')
   lesson(prefix,i,c.title,c.intro,slug,l.title,l.summary,`
   <article class="classroom" data-path="${prefix}" data-lesson-id="${slug}"${l.concept?` data-concept="${esc(l.concept)}"`:''}>
    <header class="roomIntro"><h1>${title}</h1>
    <p class="oneLiner">${esc(l.summary)}</p></header>
    <nav class="stepTabs" aria-label="Lesson steps">${stages.map(tab).join('')}</nav>
    ${review?`<div class="reviewCard" id="review" hidden>
     <div><strong>Chapter ${i+1} review</strong><a class="pathBack" href="reading.html#isl-${i+1}-recall">Return to question →</a></div>
     <details><summary>Recall the question</summary>${esc(task.question)}</details>
    </div>`:''}
    <div class="roomBody">
    <div class="stepCopy">
     <section id="explore" class="stepPanel"><h2><span class="experimentCue">${esc(l.topic||'Try it')}</span>${review?`<span class="reviewCue">${esc(task.title)}</span>`:''}</h2><p class="experimentCue">${esc(l.prompt)}</p>${review?`<p class="reviewCue">${esc(task.review[2])}</p>`:''}<div id="roomControls"></div></section>
     <section id="explain" class="stepPanel"><h2>The idea</h2><p>${esc(l.idea)}</p>${explain}
      <h3>Watch out for this</h3><p>${esc(l.pitfall)}</p>
      ${l.transfer?`<h3>Take it further</h3><p>${esc(l.transfer)}</p>`:''}
      ${l.companion?`<p>${link(l.companion[0]+'.html',l.companion[1],'pathBack')}</p>`:''}
      ${l.lab?link(l.lab+'.html'+(l.lab==='validation'?'':'#guide'),l.labTitle,'pathBack'):''}
      ${l.related&&!l.lab?link('learn-'+l.related+'.html','Another example','pathBack'):''}</section>
     <section id="derive" class="stepPanel"><h2>Step by step</h2>
     ${l.derive.map((p,k)=>`<div class="mathPart"><div class="pathKicker">${fmt(k+1)}　/　${['Set it up','Work it out','Interpret it'][k]}</div><p>${esc(p)}</p></div>`).join('')}
     ${l.deeper?`<details class="moreTheory"><summary>${esc(l.deeper[0])}</summary><p>${esc(l.deeper[1])}</p></details>`:''}
     <div class="mathTools"><button type="button" class="pathBack" id="fullMath">See all steps</button></div></section>
     <section id="code" class="stepPanel"><div class="pathFlex"><h2>Run the calculation</h2><button class="pathBack" id="restoreCode">Restore code</button></div>
      <p class="editorHelp">${l.edit?esc(l.edit):'Edit the JavaScript behind the chart. Run it to see your result. Changes stay on this page until you reload.'}</p>
      <label class="pathKicker" for="codeInput">JavaScript</label><textarea spellcheck="false" autocapitalize="off" autocomplete="off" id="codeInput" rows="14">${esc(source)}</textarea>
      <div class="pathFlex runRow"><code id="fnCall"></code><button class="action primary" type="button" id="runCode">${ic('play')} Run code</button></div>
      <p id="codeStatus" role="status"></p></section>
     <section id="check" class="stepPanel"><h2>Check your thinking</h2><fieldset><legend>${esc(l.quiz[0])}</legend>${choices}</fieldset>
      <p id="answerFeedback" role="status"></p><details id="reason"><summary>See the reasoning</summary><p>${esc(l.quiz[5])}</p></details>
     ${l.interview?`<div class="interviewFollow"><h3>Say it out loud</h3><p>${esc(l.interview[0])}</p><details class="moreTheory"><summary>Compare your answer</summary><p>${esc(l.interview[1])}</p></details></div>`:''}</section>
     <div class="lessonActions">
      <button id="stepBack" class="pathBack">← Back</button><a id="stepNext" class="action primary" href="#explain">Explain it ${ic('arrow')}</a>${endLink}
     </div>
    </div>
    <div id="experimentSeat"><figure class="experiment">
     <div class="pathFlex"><figcaption class="pathKicker" id="roomCaption">Worked example</figcaption><button id="roomReset" class="pathBack">${ic('reset')} Reset</button></div>
     <div id="visual"></div><div class="roomBars"></div>
     <p id="readingResult" role="status"></p>
     <div id="secondControls"></div>
    </figure></div>
    </div>
    <div class="roomFoot">${prev?`<a href="${prev}.html">← Previous lesson</a>`:`<a href="${prefix}.html">View syllabus</a>`}
    <span class="savedCheck" role="status"></span><a href="notebook.html">Notebook ↗</a></div>
    <script type="application/json" id="stepData">${scriptSafe({controls:l.controls,displayValues:l.displayValues,correct:l.quiz[4],hints:l.hints,next,review})}</script>
    <script>document.currentScript.parentElement.lessonExample=${source.replaceAll('</script','<\\/script')}</script>
   </article>`,l)
   search(l.title,l.summary,slug+'.html',prefix+' chapter '+(i+1)+' '+c.title+' '+(l.concept||'')+' '+l.idea.slice(0,150),'Interactive lesson')

  }
 }
 }
 put('path.css',read('path.css'))
 put('path.js',read('path.js').replace('PATHIDS',()=>scriptSafe(Object.fromEntries(Object.entries(books).map(([p,b])=>[p,b.paths.flatMap((_,i)=>chapterRows(p,i))])))).replace('FRAMECONTENT',()=>scriptSafe(read('editor-frame.html'))))
 return pages
}
