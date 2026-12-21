// Interactive traces use the public examples bundled with the exercises.
const sql=require('./coding-sql.cjs')
const intro={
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
 return {sheet,buttons,pick,on,table,stats}
}
const script=`(function(){
 const helpers=(${ui})()
 ;(${sql.run})(helpers,(${sql.calculate})(${JSON.stringify(require('./coding-data.json'))}))
})()`
module.exports={markup,back,script}
