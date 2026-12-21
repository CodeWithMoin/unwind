module.exports=({pageFor,esc,search,link,fmt})=>{
 const cases=require('./design-cases.cjs')
 const options=cases.map(c=>`<a href="design-${c.id}.html">${esc(c.title)}</a>`).join('')
 pageFor('design','ML system design interview cases','Design a ranking service, delivery ETA system and intervention model. Work through constraints and production failures.',`
 <article class="lecture coding"><a class="backCourse" href="interview.html">← Interview practice</a>
 <h1>ML system design<span>.</span></h1><p class="leadText">Act as the scientist responsible for a launch. Work through one decision at a time. At the end, the interviewer changes a constraint.</p>
 ${cases.map((c,i)=>`<section class="designIntro"><div class="folio">Case ${fmt(i+1)} · ${c.rounds.length} rounds</div><h2>${esc(c.title)}</h2><p>${esc(c.brief)}</p>${link('design-'+c.id+'.html','Start case')}</section>`).join('')}
 </article>`)
 search('ML system design interviews','Practice retrieval, ETA prediction and delayed labels.','design.html','launch constraints design interview job architecture production','System design')
 for(const [i,c] of cases.entries()){
  const slug='design-'+c.id
  search(c.title,c.brief.slice(0,120),slug+'.html','production ML design case '+c.twist,'System design')
  const rounds=[...c.rounds,{question:c.twist,answer:c.defense,check:'I revised my decision, explained why and named a measurable condition for changing it again.'}]
  pageFor(slug,c.title+' · ML design interview',c.brief,`<article class="lecture coding" id="designLab">
   <a href="design.html" class="backCourse">← All system design cases</a>
   <h1>${esc(c.title)}</h1><p class="leadText">${esc(c.brief)}</p>
   <div class="caseHead"><label for="caseProgress" class="folio">Your self-checks</label><progress max="${rounds.length}" value="0" id="caseProgress"></progress><span id="selfScore" role="status">0 of ${rounds.length}</span></div>
   ${rounds.map((r,j)=>`<section class="round" id="round-${j+1}"><div class="folio">${j===c.rounds.length?'The constraint changes':'Round '+fmt(j+1)}</div>
   <h2>${esc(r.question)}</h2>
   <textarea rows="3" aria-label="Optional notes for round ${j+1}" placeholder="Outline your reasoning or answer aloud. Notes clear when you leave."></textarea>
   <details><summary>Compare your approach</summary><p>${esc(r.answer)}</p>
   <label class="rubric"><input type="checkbox">${esc(r.check)}</label></details>
   </section>`).join('')}
   <section class="round wrapup"><div class="folio">Debrief</div><h2 tabindex="-1">What would you change?</h2><div id="gaps"></div><p>Rehearse the decision again in one minute. Include a metric that could falsify your recommendation.</p>
   ${link('case-study.html','Try the launch simulation')}</section>
   <div class="questionNav"><button class="action" id="backRound">← Back</button><button class="action primary" id="nextRound">Next round →</button></div>
   <nav class="problemLinks" aria-label="System design cases">${options}</nav></article>`)
 }
}
