// For each challenge, verify that the indicated change actually occurs, the
// correct choice follows the calculation, and both answers can be undone.
const launch=require('./launch.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const chapters=require('../src/content/course/curriculum.cjs').books.isl.chapters
const url=s=>process.env.SITE_URL?process.env.SITE_URL+'isl/'+s:require('node:url').pathToFileURL(path.resolve('dist/isl-'+s+'.html')).href
const checks={
 2:[
  ([band,mode])=>[[band,1-mode],1],
  ([k,i],a,f)=>{const next=k===5?1:5;return [[next,i],+(a.folds[i]>f(next,i).folds[i])]},
  ([n,w])=>[[n===25?1:25,w],1],
  ([x,k],a,f)=>{const target=k===1?3:1;const [p,min]=f(x,target).bars;return [[x,target],Number(Math.abs(p[1]-min[1])>1e-7)]},
  ([d,w])=>[[d===5?10:5,w],+(w!==100)]
 ],
 3:[
  ([start,g],a,f)=>{const next=g<=40?g+10:g-10;return [[start,next],+(f(start,next).bars[0][1]>a.bars[0][1])]},
  ([tv,l])=>[[tv,+(l!==1)],1],
  ([n,on])=>[[n,1-on],1-on],
  ([r,on],a,f)=>[[r,1-on],+(f(r,1-on).extra<a.extra)],
  ([tv,s])=>[[tv,s?0:8],+(s!==0)]
 ],
 4:[
  ([balance,step])=>[[balance<600?1500:0,step],+(balance<600)],
  ([b,i])=>[[b===1500?2000:1500,i],1],
  ([x,y],a,f)=>{const next=x===2?-2:2;return [[next,y],+(f(next,y).weights[0]>f(next,y).weights[1])]},
  ([x,y],a,f)=>{const next=x===2?-2:2,{lda,qda}=f(next,y);return [[next,y],+((lda.gap>=0)!==(qda.gap>=0))]},
  ([t,c])=>[[t===20?50:20,c],+(t<=20)]
 ],
 5:[
  ([i,d])=>[[(i+1)%3,d],+((i+1)%3!==1)],
  ([i,d],a,f)=>{const b=f(i,3-d);return [[i,3-d],+(Math.abs(b.actual-b.refit.prediction)>=Math.abs(a.actual-a.refit.prediction))]},
  ([i,k],a,f)=>{const n=k===3?1:3,count=m=>m.rounds.reduce((s,r)=>s+r.misses,0);return [[i,n],+(count(f(i,n))>=count(a))]},
  ([n,i],a,f)=>{const k=(i+1)%3;return [[n,k],+(new Set(f(n,k).ids).size<n)]},
  ([i,s],a,f)=>{const n=i===3?1:3,spread=m=>Math.sqrt(m.estimates.reduce((v,x)=>v+(x-m.mean)**2,0)/(m.estimates.length-1));return [[n,s],+(spread(f(n,s))>=spread(a))]}
 ],
 6:[
  ([s,m],a,f)=>{const n=s===4?2:4;return [[n,m],+(f(n,m).bars[0][1]===f(n,m).bars[1][1])]},
  ([s,m])=>[[s===5?4:s+1,m],+(s===4)],
  ([l,m])=>[[l===.1?0:.1,m],+(l!==.1)],
  ([p,c],a,f)=>[[p,3-c],+(Math.abs(a.pcr.guess-a.actual)>Math.abs(f(p,3-c).pcr.guess-a.actual))],
  ([n,i],a)=>{const t=n===20?10:20;return [[t,i],+(1-(1-2**-t)**a.columns>=.01)]}
 ],
 7:[
  ([x,i],a,f)=>{const k=i===1?0:1;return [[x,k],+(a.prediction>f(x,k).prediction)]},
  ([i,r])=>[[i,r===1?2:1],+(r===1)],
  ([x,i],a,f)=>{const k=i===4?3:4;return [[x,k],+(!a.count||Math.abs(a.observed-f(x,k).prediction)>=Math.abs(a.observed-a.prediction))]},
  ([x,r],a,f)=>{const k=r===15?4:15;return [[x,k],+(f(x,k).count<=300)]},
  ([x,m],a,f)=>{const [hi,college]=f(x,1-m).pair;return [[x,1-m],+(college-hi<a.gap)]}
 ],
 8:[
  ([s,i],a,f)=>{const n=s>=a.player?a.player-1:a.player;return [[n,i],+(f(n,i).prediction.mean<a.prediction.mean)]},
  ([alpha,i],a,f)=>{const n=alpha<10?10:0;return [[n,i],+(f(n,i).leaf.pay===a.leaf.pay)]},
  ([price,m])=>[[price===130?95:130,m],+(price===130)],
  ([n,i])=>[[n===5?10:5,i],+(n!==5)],
  ([n,r],a,f)=>{const k=n===30?5:30;return [[k,r],+(f(k,r).history[k-1].validation>=a.history[n-1].validation)]}
 ],
 9:[
  ([m,d],a,f)=>{const k=m===1?.75:1;return [[k,d],+(f(k,d).gap-a.gap<1e-9)]},
  ([i,c],a,f)=>{const k=c===4?1:4;return [[i,k],+(a.point.slack-f(i,k).point.slack<1e-7)]},
  ([x,g],a,f)=>{const k=g===2?1:2;return [[x,k],+((f(x,k).score>0)!==(a.score>0))]},
  ([x,y],a,f)=>{const k=x===2?1.5:2,[first,second]=f(k,y).scores.sort((a,b)=>b-a);return [[k,y],+(first-second<1e-7)]},
  ([z,t])=>[[z,t===.8?0:.8],1]
 ],
 10:[
  ([a,s],o,f)=>{const t=s===1?45:66,n=a===t?0:t;return [[n,s],+(o.variance>=f(n,s).variance)]},
  ([i,k])=>{const n=k===4?2:k+1;return [[i,n],+(n!==4)]},
  ([i,n],o,f)=>{const j=(i+1)%3;return [[j,n],+(f(j,n).rounds.at(-1).after>=o.rounds.at(-1).after-1e-7)]},
  ([i,t],o,f)=>{const j=i?0:2;return [[j,t],+(o.groups.length===f(j,t).groups.length)]},
  ([id,i],o,f)=>{const j=(i+1)%3;return [[id,j],+(o.order[0].id!==f(id,j).order[0].id)]}
 ]
}
function permutations(controls){
 let cases=[[]]
 for(const [,min,max,step] of controls){
  const count=Math.round((max-min)/step)+1
  cases=cases.flatMap(args=>Array.from({length:count},(_,i)=>[...args,Number((min+i*step).toPrecision(10))]))
 }
 if(cases.length<=525||process.env.EXHAUSTIVE)return cases
 return Array.from({length:101},(_,i)=>cases[Math.round(i*(cases.length-1)/100)])
}
async function test(b,width,chapter){
 const p=await b.newPage({viewport:{width,height:800},hasTouch:width<500,reducedMotion:'reduce'})
 const issues=[]
 p.on('pageerror',e=>issues.push(e.message))
 p.setDefaultTimeout(10000);p.setDefaultNavigationTimeout(60000)
 await p.goto(url(chapters[chapter-1]))
 const cases=require('../src/content/isl/isl-'+chapter+'.cjs').lessons
 let count=0
 for(const [i,check] of checks[chapter].entries()){
  if(!check)continue
  const {controls,run}=cases[i]
  const rows=permutations(controls).map(inputs=>{
   const [after,correct]=check(inputs,run(...inputs),run)
   return {inputs,after,correct}
  })
  const r=p.locator('.paper').nth(i)
  await r.locator('.prediction').waitFor({state:'attached'})
  await r.evaluate((root,{controls,rows})=>{
   const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s))
   const knobs=all('.knob')
   function read(){
    return knobs.map((el,i)=>{
     const input=el.querySelector('input')
     const [,min,,step]=controls[i]
     return input?+input.value:min+[...el.querySelectorAll('button')].indexOf(el.querySelector('[aria-pressed=true]'))*step
    })
   }
   function set(values){
    values.forEach((x,i)=>{
     const input=knobs[i].querySelector('input')
     const [,min,,step]=controls[i]
     if(input){input.value=x;input.dispatchEvent(new Event('input'))}
     else knobs[i].querySelectorAll('button')[Math.round((x-min)/step)].click()
    })
   }
   const same=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-8)
   for(const {inputs,after,correct} of rows){
    set(inputs)
    const prompt=q('.prediction span').textContent
    for(const [j,btn] of all('.prediction button').entries()){
     btn.click()
     const feedback=q('.prediction p').textContent
     const fail=msg=>{throw Error(root.id+' '+msg+' '+inputs+' → '+read()+' wanted '+after+' '+prompt+' '+feedback)}
     if((j===correct)!==feedback.startsWith('Right.')||!feedback||/undefined|NaN|Infinity/.test(prompt+feedback))fail('answer')
     if(!same(read(),after))fail('unexpected controls')
     if(!same(inputs,after)){
      if(q('.answerCompare').hidden)fail('no restore button')
      q('.compareKeys button').click()
      if(!same(read(),inputs))fail('restore')
     }
    }
   }
   if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow '+root.id)
  },{controls,rows},{timeout:120000})
  count+=rows.length
 }
 assert.deepEqual(issues,[]);await p.close()
 console.log('PASS',chapter,width,count,'settings,',2*count,'answer branches and restores')
}
;(async()=>{const b=await launch();try{
 for(const ch of (process.env.CHAPTERS||Object.keys(checks).join(',')).split(',').map(Number))
  for(const w of [1366,390,320])await test(b,w,ch)
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
