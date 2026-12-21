// Interactive traces use the public examples bundled with the exercises.
const sql=require('./coding-sql.cjs')
const classifiers=require('./coding-classifiers.cjs')
const ranking=require('./coding-ranking.cjs')
const samples=require('./coding-samples.cjs')
const intro={
 'time-folds':['If two rows share a time, can one help predict the other?', 'For a forecast, train only on earlier times. A gap leaves extra time for answers to arrive. Advance one fold to move the test forward.'],
 'paired-bootstrap':['One user appears twice. Does that person get twice the say?', 'A correct answer earns 1. Compare new minus old on the same rows. Draw two whole users, taking all their rows with them. You can pick someone twice.'],
 'roc-auc':['One positive ties a negative and beats another. What’s its score?','Slide the positive score past the negatives. Each win counts as 1, each tie as ½ and each loss as 0. ROC AUC averages that credit across positive–negative pairs.'],
 'ndcg-at-k':['Two results tie for the top spot. Only one is useful. How much credit should the ranking get?', 'Result A can earn a relevance grade from 0 to 4. B has grade 0. When scores tie, imagine flipping a fair coin to choose which result comes first.'],
 'cosine-top-k':['Can an empty document beat one that points the wrong way?', 'Think of a document as an arrow. Compare its direction with the search query. The workbook assigns 0 to an empty vector, whose direction is undefined.'],
 'logistic-gradient':['Both predictions are 50%. One label is 1 and the other is 0. Is the model done learning?', 'In the first example, two rows each have two inputs. We start with zero weights and a zero intercept. Follow each error into the weights.'],
 'best-split':['Where would you cut this line to separate the two labels?', 'Each tile is a row, sorted by its input x. Send every row with x at or below the cut to the left. A pure group has only one label.'],
 'choose-threshold':['If two cases score 7 and only one review slot remains, can we take just one?', 'With one score cutoff, tied cases move together. Choose how many cases the team can handle and see which rule costs least.'],
 'sql-history':['A $5 purchase gets corrected to $6. Which amount was known when you made the prediction?','“When” is the purchase hour. “Arrived” is when we learned about it. Switch between hours 3 and 4, then follow the three steps.'],
 'sql-cohort':['Which group had a larger share of people who bought something in their first week?','Each person joins at a different hour. Count someone only after seven full days, even if they never bought anything.']
}
function markup(task){
 const text=intro[task.id]
 if(!text)return ''
 return `<div class="codeRun" hidden>
   <div class="runHead"><span>Try the example</span><button class="runReset">Reset</button></div>
   <p class="runAsk">${text[0]}</p><p class="runContext">${text[1]}</p>
   <div class="runControls"></div><div class="runOutput"></div>
   <p class="runNote" role="status"></p><button class="runNext"></button>
   <div class="runFoot">Workbook example · Calculated in JavaScript</div>
  </div><div class="runTask">Your coding task</div>`
}
function back(task,checkpoints){
 const from=checkpoints.findIndex(([,href])=>href==='coding.html#'+task.id)
 return from<0?'':`<a class="backCourse runBack" href="course.html#milestone-${from+1}">← Checkpoint ${from+1} · ${checkpoints[from][0]}</a>`
}
function ui(){
 function sheet(id){
  const root=document.getElementById(id).querySelector('.codeRun')
  root.hidden=false
  const q=s=>root.querySelector(s)
  return {root,q,controls:q('.runControls'),output:q('.runOutput'),note:q('.runNote'),reset:q('.runReset'),next:q('.runNext')}
 }
 const buttons=labels=>labels.map(t=>`<button type="button">${t}</button>`).join('')
 const pick=(el,i)=>el.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 const on=(el,fn)=>el.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>fn(k))
 const table=(head,rows,label)=>`<table aria-label="${label}"><thead><tr>${head.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead>
 <tbody>${rows.map(([first,...cols])=>'<tr><th scope="row">'+first+'</th>'+cols.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table>`
 const stats=items=>`<div class="runStats">${items.map(([label,x])=>'<div>'+label+'<strong>'+x+'</strong></div>').join('')}</div>`
 const fmt=x=>Math.abs(x)>0&&Math.abs(x)<0.0005?x.toExponential(2):String(+x.toFixed(3))
 function range(name,title,min,max,step){
  return `<label class="runRange">${title}<span class="runValue"></span><input aria-label="${title}" data-key="${name}" type="range" min="${min}" max="${max}" step="${step}"><small>${min}</small><small>${max}</small></label>`
 }
 function group(name,label,options){
  return `<div class="runSteps" data-key="${name}" role="group" aria-label="${label}">${buttons(options)}</div>`
 }
 // Controls stay mounted while the example changes, preserving keyboard focus.
 function exercise(id,defaults,markup,compute,advance){
  const a=sheet(id),state={...defaults}
  a.controls.innerHTML=markup
  const controls=Array.from(a.controls.querySelectorAll('[data-key]'))
  function set(update){
   Object.assign(state,update)
   for(const el of controls){
    const x=state[el.dataset.key]
    if(el.type==='range'){
     el.value=x
     el.previousElementSibling.textContent=x
    }else pick(el,x)
   }
   const [html,note,label]=compute(state,a)
   a.output.innerHTML=html
   a.note.textContent=note
   a.next.textContent=label
  }
  for(const el of controls){
   const change=x=>set({[el.dataset.key]:x})
   if(el.type==='range')el.oninput=()=>change(+el.value)
   else on(el,change)
  }
  a.next.onclick=()=>set(advance(state))
  a.reset.onclick=()=>set(defaults)
  set({})
 }
 return {sheet,buttons,pick,on,table,stats,fmt,range,group,exercise}
}
const script=`(function(){
 const helpers=(${ui})()
 ;(${classifiers.run})(helpers,(${classifiers.calculate})())
 ;(${ranking.run})(helpers,(${ranking.calculate})())
 ;(${samples.run})(helpers,(${samples.calculate})())
 ;(${sql.run})(helpers,(${sql.calculate})(${JSON.stringify(require('../../../coding-data.json'))}))
})()`
module.exports={markup,back,script}
