// Compile lessons as static, searchable documents. No runtime content fetches.
module.exports=({read,put,has,ic,page,lesson,search,esc,names})=>{
 const modules=name=>require('./course-'+name+'.cjs')
 const [data,evaluation]=modules('data'),[unsup,applied]=modules('applied')
 const figures=require('../theory/proof-figures.cjs')
 const steps=require('../theory/proof-steps.cjs')
 const questions=require('../theory/proof-questions.cjs')
 const answers=require('../theory/experiment-answers.cjs')
 const proofs=Object.assign({},...['whiteboard','theory-foundations','theory-models','theory-inference'].map(name=>require('../theory/'+name+'.cjs')))
 if(has('course-decisions.cjs'))applied.lessons.push(...modules('decisions'))
 const tasksByChapter=require('./milestones.cjs')
 const chapterNames=require('./curriculum.cjs').modules
 const groups=[data,...modules('math'),...modules('supervised'),evaluation,unsup,...modules('inference'),applied]
 const pages=[],lessons=groups.flatMap((g,i)=>g.lessons.map(l=>({...l,m:i})))
 const fmt=n=>String(n).padStart(2,'0'),path=l=>'learn-'+l.id+'.html'
 const pageFor=(id,title,desc,html)=>{
  pages.push(id)
  page(id,title,desc,`<div class="wrap course" id="study">${html}</div><script src="course.js"></script>`,'<link rel="stylesheet" href="course.css">'+(id==='coding'?'<link rel="stylesheet" href="coding.css">':''))
 }
 const link=(url,label,style='')=>`<a href="${url}" class="action ${style}">${esc(label)} ${ic('arrow')}</a>`
 const row=l=>`<a class="unitLink" href="${path(l)}" data-lesson="${l.id}"><span>${fmt(lessons.findIndex(x=>x.id===l.id)+1)}</span>${esc(l.title)}${ic('arrow')}</a>`
 for(const l of lessons)if(proofs[l.id]?.length!==4)throw Error('Missing theory for '+l.id)
 require('../theory/theory.cjs')({groups,proofs,pageFor,link,esc,fmt,search})
 const readings=require('../reading/reading.cjs')({pageFor,esc,link,fmt,search,put,read,lessons})
 const milestone=i=>{
  const [title,url,task,brief,skill]=tasksByChapter[i],next=groups[i+1]?.lessons[0]
  return `<div class="milestone" id="milestone-${i+1}"><div class="folio">Checkpoint ${fmt(i+1)}</div><h3>${esc(title)}</h3><p>${esc(brief)}</p>
   <a class="textLink" href="${url}">${esc(task)} ↗</a>
   <label class="rubric"><input type="checkbox" data-pass="${i+1}">${esc(skill)}</label>
   <a class="action tiny" href="${next?path(next):'design.html'}">${next?'Next chapter':'Practice system design'} ${ic('arrow')}</a>
  </div>`
 }
 const syllabus=groups.map((g,i)=>`<details id="chapter-${i+1}" class="unit" ${i===0?'open':''}>
 <summary><span class="unitNo">${fmt(i+1)}</span><span><strong>${esc(g.title)}</strong><small>${esc(g.summary)}</small></span><span class="unitN">${g.lessons.length} lessons</span>${ic('down')}</summary>
 <div>${g.lessons.map(row).join('')}${milestone(i)}</div></details>`).join('')
 const utility=`<div class="studyTools"><h2>Study tools</h2><a href="isl.html">Statistical learning ${ic('arrow')}</a><a href="prml.html">Pattern recognition ${ic('arrow')}</a><a href="scratch.html">Build ML from scratch ${ic('arrow')}</a><a href="theory.html">Theory &amp; derivations ${ic('arrow')}</a><a href="reading.html">Reading guide ${ic('arrow')}</a><a href="notebook.html">My notebook ${ic('arrow')}</a>
 <a href="interview.html">Mock interview ${ic('arrow')}</a>
 <a href="design.html">ML system design ${ic('arrow')}</a>
 <a href="coding.html">Coding problems ${ic('arrow')}</a>
 <a href="case-study.html">Make a launch decision ${ic('arrow')}</a>
 <a href="debug.html">Diagnose a model ${ic('arrow')}</a></div>`
 const stats=`<section class="progressBox"><div class="folio">Your progress</div><div class="pLine"><b data-count>0</b> of ${lessons.length} checks passed</div><div class="subCount" id="extraCount"></div>
 <progress aria-label="Lesson checks passed" max="${lessons.length}" value="0"></progress>
 <div class="nextTask"><div class="eyebrow" id="taskNo">Start here</div><h2 id="nextName">${esc(lessons[0].title)}</h2></div>
 <a id="resume" class="action primary" href="${path(lessons[0])}">Start learning ${ic('arrow')}</a>
 <a id="reviewLink" class="textLink" hidden href="interview.html">Review questions</a>
 <small data-storage>Progress stays in this browser.</small></section>`
 pageFor('course','Classical machine learning course','Learn classical ML from data and probability through supervised and unsupervised models, evaluation, inference and deployment. Practice applied scientist interviews.',`
 <div class="courseIntro"><div class="folio">Your learning plan &nbsp; / &nbsp; ${lessons.length} lessons</div>
 <h1>Classical machine learning<span>.</span></h1>
 <p>Start here for the foundations and interview practice. Each chapter ends with a practical checkpoint. Optional ISL lessons explore the same ideas through textbook data and code.</p><a class="textLink" href="isl.html">Browse the ISL companion →</a></div>
 <div class="catalog"><aside>${stats}${utility}</aside>
 <section><div class="courseHead"><h2>Learning path</h2><button id="expandUnits" class="textLink">Expand all</button></div>${syllabus}
 <div class="courseTail"><h2>Put it to work</h2><p>Your model flags risky transactions. Pick an operating point, check who gets hurt and defend your launch decision on unseen data.</p>${link('case-study.html','Start the case study','primary')}</div>
 <details class="further"><summary>Further reading by chapter</summary>
 <p>These optional resources open on other sites. The exercises above work on their own.</p>
 <ul>
 <li>Chapters 1–2 · Review data preparation and the basics of training in <a href="https://developers.google.com/machine-learning/crash-course">Google’s Machine Learning Crash Course</a>.</li>
 <li>Chapters 3–5 · Follow the derivations for regression, support vectors and kernels in <a href="https://cs229.stanford.edu/main_notes.pdf">Stanford’s CS229 notes (PDF)</a>.</li>
 <li>Chapters 6–8 · Revisit resampling, unsupervised learning and multiple testing in <a href="https://www.statlearning.com/">An Introduction to Statistical Learning</a>.</li>
 <li>Chapter 9 · Compare your launch plan with <a href="https://developers.google.com/machine-learning/guides/rules-of-ml">Google’s Rules of ML</a>.</li>
 </ul></details></section></div>`)
 search('Classical machine learning course','Learning plan from first principles to applied scientist practice.','course.html','curriculum roadmap statistics course foundations path applied scientist','Course')
 const check=(l,n)=>`<section class="lpCheck" id="check"><h2>Check your reasoning</h2>
 <fieldset data-correct="${l.quiz[4]}"><legend>${esc(l.quiz[0])}</legend>
 ${l.quiz.slice(1,4).map((a,i)=>`<button type="button" aria-pressed="false" data-hint="${esc(l.hints[i])}"><b>${'ABC'[i]}</b>${esc(a)}</button>`).join('')}</fieldset>
 <div role="status" class="response" tabindex="-1"></div>
 <details class="explanation"><summary>See the reasoning</summary><p>${esc(l.quiz[5])}</p></details></section>`
 const guided=l=>`<dialog id="experimentDialog" aria-label="Experiment · ${esc(l.title)}">
  <div class="labBar">
   <button id="leaveLab" aria-label="Return to lesson">← <span>Return to </span>lesson</button>
   <button id="taskToggle" aria-expanded="false" aria-controls="taskPrompt"><span><span class="labPrefix">Your task · </span>${esc(l.aim)}</span>${ic('down')}</button>
   <a id="openFull" aria-label="Full lab">Full<span> lab</span> ↗</a>
  </div>
  <div id="taskPrompt" hidden><p></p></div>
  <iframe title="Experiment · ${esc(l.aim)}"></iframe></dialog>`
 const links=lessons.map(l=>l.id)
 if(new Set(links).size!==links.length)throw Error('Repeated lesson slug')
 for(const [n,l] of lessons.entries()){
  if(!l.aim?.trim()||!l.task?.trim()||!/^[a-z0-9-]+$/.test(l.id)||l.quiz.length!==6||![0,1,2].includes(l.quiz[4])||!Array.isArray(l.interview)||l.interview.length!==2)throw Error('Invalid lesson '+l.id)
  if(l.hints?.length!==3||l.hints.some((hint,i)=>typeof hint!=='string'||(i===l.quiz[4])!==!hint.trim()))throw Error('Check answer hints for '+l.id)
  const g=groups[l.m],before=lessons[n-1],after=lessons[n+1],checkpoint=after?.m!==l.m
  const lab=names[l.lab.split('.')[0]]||'Worked example'
  const proof=proofs[l.id],answer=answers[l.id],figureSet=figures[l.id]
  const views=steps[l.id].map(item=>{
   const [title,slug]=Array.isArray(item)?item:[item,item.toLowerCase().replaceAll(' ','-')]
   return {title,id:'derive-'+slug}
  })
  if(views.length!==3||new Set(views.map(v=>v.id)).size!==3||views.some(v=>!/^derive-[a-z0-9-]+$/.test(v.id)))throw Error('Invalid derivation links '+l.id)
  function proofPart(t,i){
   const caption=(i+1)+' · '+esc(views[i].title)
   const part=figureSet?.steps[i]
   const explanation=part?`<p>${esc(part[0])}</p>
    <div class="proofFigure" data-config="${esc(JSON.stringify(part.slice(2)))}" ${i?'':`data-stats="${esc(JSON.stringify(figureSet.data))}"`} hidden></div>
    <details class="proofDeep"><summary>${esc(part[1])}</summary><p>${esc(t)}</p></details>`:`<p>${esc(t)}</p>`
   return `<div class="proofPart" id="${views[i].id}" aria-label="Step ${i+1} of 3 · ${esc(views[i].title)}" role="group"><div class="folio">${caption}</div>${explanation}</div>`
  }
  if(answer?.length!==2||answer.some(a=>!a.trim()))throw Error('Missing experiment answer '+l.id)
  const figure='<figure id="mini" hidden></figure>'
  const drill={
   'logistic-regression':'logistic-gradient','decision-trees':'best-split','thresholds-roc-and-precision-recall':'roc-auc',
   'probability-calibration':'choose-threshold','ranking-recommendations':'ndcg-at-k',forecasting:'time-folds',
   'paired-and-clustered-data':'paired-bootstrap','vectors':'cosine-top-k'
  }[l.id]
  lesson('course',l.m,g.title,g.summary,'learn-'+l.id,l.title,l.intro,`
  <article class="lecture"><div class="readingHead"><div class="folio">Lesson ${fmt(n+1)} of ${lessons.length}</div><a class="textLink" href="#derive">Theory ↓</a></div><h1>${esc(l.title)}</h1><p class="leadText">${esc(l.intro)}</p>
  ${figure}<p>${esc(l.story)}</p>
  ${l.companion?`<a class="textLink pairedLesson" href="${l.companion[0]}">${esc(l.companion[1])} →</a>`:''}
  <section id="how-it-works"><h2>How it works</h2><ol class="how">${l.steps.map(t=>'<li>'+esc(t)+'</li>').join('')}</ol></section>
  <section id="derive" aria-labelledby="proofTitle">
   <div class="readingHead"><div class="folio">Theory</div><a class="textLink" href="theory.html#arguments">All derivations ↗</a></div>
   <h2 id="proofTitle">${esc(proof[0])}</h2>
   <div class="board" id="derive-all">
   <nav class="proofSteps" aria-label="Derivation steps · ${esc(l.title)}">
    ${views.map((v,i)=>`<a href="#${v.id}"><span>${i+1}</span>${esc(v.title)}</a>`).join('')}
   </nav>
   ${proof.slice(1).map(proofPart).join('')}
   <div class="boardNav" hidden><button class="textLink" id="proofPrev">← Back</button><span role="status" id="proofCount"></span><button class="action tiny" id="proofNext">Next step →</button></div>
   </div>
   <details class="lpMath"><summary>The math</summary><p>${esc(l.math)}</p></details>
  ${readings(l.id)}
  </section>
  ${l.code?`<details class="lpMath"><summary>Try it in Python</summary><pre tabindex="0"><code>${esc(l.code)}</code></pre></details>`:''}
  ${drill?'<a class="textLink" href="coding.html#'+drill+'">Practice the implementation ↗</a>':''}
  <section class="tryLab" id="experiment"><div class="folio">Experiment · ${esc(lab)}</div><p>${esc(l.task)}</p><a class="action" id="taskLink" href="${l.lab}">Open experiment ${ic('arrow')}</a>
  <details class="experimentCheck"><summary>Compare your result</summary>
   <div class="folio">With the starting data</div>
   <p><b>${esc(answer[0])}</b> ${esc(answer[1])}</p>
  </details></section>
  <section id="pitfalls"><h2>What could go wrong?</h2><p>${esc(l.watch)}</p></section>
  ${check(l,n)}
  <section id="defend"><div class="folio">Applied scientist interview</div><h2>${esc(l.interview[0])}</h2>
  <details><summary>Compare your answer</summary><p>${esc(l.interview[1])}</p></details></section>
  <a href="#check" class="quizReminder">Check your reasoning ↑</a>
  <nav class="chapterNav" aria-label="Lesson navigation">${before?'<a href="'+path(before)+'">← Previous</a>':'<a href="course.html">← Course</a>'}${link(checkpoint?'course.html#milestone-'+(l.m+1):path(after),checkpoint?'Checkpoint':'Next lesson','primary')}</nav>
  <p class="upNext">Up next · ${esc(checkpoint?tasksByChapter[l.m][0]:after.title)}</p>
  </article>${guided(l)}`)
  views.forEach((v,i)=>{
   const question=questions[l.id]?.[i]
   if(!question)throw Error('Missing step question for '+l.id)
   search(question,l.title+' · '+v.title+' · Step '+(i+1)+' of 3',path(l)+'#'+v.id,l.id+' '+figureSet.steps[i][1]+' proof derivation','Theory step')
  })
  search(proof[0],l.title+' · Step-by-step reasoning',path(l)+'#derive','theory derive derivation whiteboard assumptions '+l.title+' '+proof[1].slice(0,100),'Theory')
  search(l.interview[0],l.title+' · Practice your answer, then compare your reasoning.','interview.html#'+l.id,'interview question practice '+g.title+' '+chapterNames[l.m]+' '+l.id,'Interview question')
  search(l.title,l.intro,path(l),g.title+' '+l.interview[0]+' '+l.math.slice(0,110),'Lesson '+fmt(n+1))
 }
 const sets=groups.map((g,i)=>`<option value="${i}">${fmt(i+1)} · ${esc(g.title)}</option>`).join('')
 const drills=require('../practice/interview-followups.cjs')
 const deck=lessons.map(l=>{
  const drill=drills[l.id]
  if(!drill||['idea','check','question','answer','trap','why'].some(k=>!drill[k]?.trim())||drill.answer===drill.trap)
   throw Error('Invalid follow-up for '+l.id)
  return [l.id,l.title,l.m,...l.interview,drill]
 })
 const encode=x=>JSON.stringify(x).replaceAll('<','\\u003c')
 pageFor('interview','Applied scientist interview practice','Practice applied ML interviews. Explain assumptions, compare alternatives and work through follow-up questions.',`
 <div class="interviewHead"><a class="backCourse" href="course.html">← Classical ML</a><h1>Interview practice<span>.</span></h1>
 <p>Answer aloud or in writing. Compare your reasoning, then try a follow-up with one detail changed.</p></div>
 <div class="catalog mock"><aside><label for="focusSet" class="eyebrow">Practice set</label>
 <select id="focusSet"><option value="all">All chapters</option><option value="review">Needs review</option>${sets}</select>
 <p class="setCount" role="status"></p><button class="action tiny" id="randomize">Shuffle questions</button>
 <small data-storage>Self-assessments stay in this browser.</small>${utility}</aside>
 <section id="promptCard" tabindex="-1">
  <div id="currentQ"></div><div class="questionNav"><button class="action" id="previousQ">← Back</button><button class="action" id="skipQ">Next →</button></div>
 </section></div>
 <details class="questionIndex"><summary>Find a specific question</summary><div>${deck.map(([id,t,m,q])=>`<a id="${id}" href="#${id}"><small>${esc(t)}</small>${esc(q)}</a>`).join('')}</div></details>
 <script type="application/json" id="deck">${encode(deck)}</script>`)
 search('Applied scientist interview practice','Review questions, rehearse your reasoning and compare with a worked answer.','interview.html','career applied scientist interview questions mock technical job preparation','Interview')
 if(has('capstone.html')){
  page('case-study','Model launch case study','Choose a threshold and defend a launch decision on unseen data.',read('capstone.html'))
  pages.push('case-study')
  search('Make a launch decision','Test capacity, errors, cost and distribution shift.','case-study.html','deployment threshold profit simulation applied scientist','Case study')
 }
 if(has('practice/catalog.json')){
  const tasks=JSON.parse(read('practice/catalog.json'))
  const pythonCount=tasks.length
  const runs=require('../practice/coding-runs.cjs')
  put('coding.css',read('coding.css'))
  put('coding-runs.js',runs.script)
  if(has('practice/sql.json'))tasks.push(...JSON.parse(read('practice/sql.json')))
  pageFor('coding','ML coding practice in Python and SQL','Practice applied ML coding in Python and SQL with a local workbook and reference tests.',`<article class="lecture coding"><a class="backCourse" href="course.html">← Classical ML</a><h1>Coding practice<span>.</span></h1>
   <p class="leadText">Implement each function before reading the solution. Explain its running time and name a case that breaks the obvious approach.</p>
   ${link('practice.zip','Download the workbook','primary')}
   <nav aria-label="Choose a coding problem" class="problemLinks">${tasks.map((x,i)=>'<a href="#'+x.id+'">'+fmt(i+1)+' · '+esc(x.title)+'</a>').join('')}</nav>
   ${tasks.map((x,i)=>{
    search(x.title,x.prompt.slice(0,110),'coding.html#'+x.id,'implement '+(i<pythonCount?'python':'SQL')+' coding from scratch','Coding')
    return `<section id="${x.id}"><div class="folio">${i<pythonCount?'Python':'SQL'} · Problem ${fmt(i+1)}</div><h2>${esc(x.title)}</h2>${runs.markup(x)}<p>${esc(x.prompt)}</p>${[['Hint',x.hint],['Tests',x.tests],['Solution',x.solution]].map(([name,value])=>`<details><summary>${name}</summary>${name==='Hint'?'<p>'+esc(value)+'</p>':'<pre tabindex="0"><code>'+esc(value)+'</code></pre>'}</details>`).join('')}${runs.back(x,tasksByChapter)}</section>`}).join('')}</article><script src="coding-runs.js"></script>`)
  put('practice.zip',require('fs').readFileSync('practice.zip'))
 }
 if(has('design-cases.cjs'))require('../practice/design.cjs')({pageFor,esc,search,link,fmt})
 put('course.css',read('course.css'))
 const boards=['foundations','models','ensembles','evaluation','structure','math','inference','applied'].map(name=>read('proof-'+name+'.js')).join('\n')
 const groupMethods=require('../examples/mini-groups.cjs').calculate.toString()
 const interactiveProofs=read('proof-figures.js').replace('//THEORY_BOARDS',()=>boards)
  .replace('/*GROUP_METHODS*/null',()=>groupMethods)
 put('course.js',read('course.js').replace('COURSEIDS',()=>encode(links))+'\n'+interactiveProofs)
 const worked=['foundations','math','regression','classification','groups','structure','models','evaluation','audit','stat','applied','decisions'].map(name=>{
  const mini=require('../examples/mini-'+name+'.cjs')
  return 'Object.assign(examples,('+mini.examples.toString()+')({fmt,pc},('+mini.calculate.toString()+')('+(mini.browserData||encode(mini.data))+')))'
 }).join('\n')
 put('mini.js',read('mini.js').replace('//EXAMPLES',()=>worked))
 return {pages,studyPlan:groups.map(g=>g.lessons.map(l=>l.id))}
}
