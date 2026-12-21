const launch=require('./launch.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const base=process.env.SITE_URL||require('node:url').pathToFileURL(path.resolve('dist')+'/').href
const url=base+(process.env.SITE_URL?'coding':'coding.html')
const calc=require('../src/content/practice/coding-classifiers.cjs').calculate()
async function test(browser,width){
 const p=await browser.newPage({viewport:{width,height:785},reducedMotion:'reduce',hasTouch:width<500})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(40000)
 await p.goto(url+'#logistic-gradient')
 const ids=['logistic-gradient','best-split','choose-threshold']
 const q=s=>p.locator(s)
 for(const id of ids){
  const root=q('#'+id+' .codeRun')
  await root.waitFor()
  const initial=await root.locator('.runOutput').textContent()
  await root.locator('.runNext').press('Enter')
  assert.notEqual(await root.locator('.runOutput').textContent(),initial)
  await root.locator('.runReset').click()
  assert.equal(await root.locator('.runOutput').textContent(),initial)
  const range=root.locator('input').first()
  await range.press('End')
  assert.equal(await range.inputValue(),await range.getAttribute('max'))
  await root.locator('.runReset').click()
 }
 const results=await p.evaluate(ids=>{
  const root=i=>document.getElementById(ids[i])
  const set=(r,k,x)=>{
   const el=r.querySelector('[data-key="'+k+'"]')
   if(el.type==='range'){el.value=x;el.dispatchEvent(new Event('input',{bubbles:true}))}
   else el.children[x].click()
  }
  function check(r){
   if(document.documentElement.scrollWidth>innerWidth||Array.from(r.querySelectorAll('.codeRun *')).some(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2))
    throw Error(r.id+' overflow '+innerWidth+' '+Array.from(r.querySelectorAll('.codeRun *')).filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.tagName+' '+el.className+' '+el.scrollWidth+'/'+el.clientWidth+' '+el.textContent.slice(0,30)))
   if(/NaN|undefined|Infinity/.test(r.querySelector('.runOutput').textContent))throw Error('Invalid output')
  }
  const grads=[],trees=[],costs=[]
  const g=root(0),t=root(1),c=root(2)
  for(let mode=0;mode<3;mode++){
   set(g,'mode',mode)
   for(let step=0;step<3;step++){
    set(g,'step',step)
    for(let i=-20;i<=20;i++){
     set(g,'w',i/10)
     set(g,'l2',Math.abs(i)%11/10)
     if(i%5===0||i===1)check(g)
     if(step===2)grads.push([...g.querySelectorAll('.runStats strong')].map(s=>Number(s.textContent.replace('−','-'))))
    }
   }
   set(t,'mode',mode)
   for(let min=1;min<=3;min++){
    set(t,'min',min)
    for(let pos=0;pos<3;pos++){
     set(t,'pos',pos);check(t)
     trees.push(t.querySelector('.winner')?.closest('tr').children[1].textContent||null)
    }
   }
  }
  for(let cap=0;cap<=3;cap++){
   set(c,'cap',cap)
   for(let fp=0;fp<=6;fp++){
    set(c,'fp',fp)
    for(let fn=0;fn<=6;fn++){
     set(c,'fn',fn)
     for(let rule=0;rule<3;rule++){
      set(c,'rule',rule)
      if(fp===fn)check(c)
      const tr=c.querySelector('.winner').closest('tr')
      costs.push([+tr.children[1].textContent,+tr.children[4].textContent,
       [...c.querySelectorAll('.runTokens b')].filter(x=>x.textContent==='Review').length])
     }
    }
   }
  }
  return {grads,trees,costs}
 },ids)
 let i=0
 for(let mode=0;mode<3;mode++)for(let j=-20;j<=20;j++){
  const {dw,db}=calc.gradient(mode,j/10,Math.abs(j)%11/10)
  const actual=results.grads[i++]
  assert.equal(actual.length,dw.length+1)
  ;[...dw,db].forEach((x,k)=>assert(Math.abs(x-actual[k])<=.000501))
 }
 i=0
 for(let mode=0;mode<3;mode++)for(let min=1;min<=3;min++)for(let pos=0;pos<3;pos++)
  assert.equal(results.trees[i++],String(calc.tree(mode,min).best?.v||'')||null)
 i=0
 for(let cap=0;cap<=3;cap++)for(let fp=0;fp<=6;fp++)for(let fn=0;fn<=6;fn++){
  const {cuts,best}=calc.threshold(cap,fp,fn)
  for(const c of cuts)assert.deepEqual(results.costs[i++],[best.reviews,best.cost,c.reviews])
 }
 assert.deepEqual(errors,[]);await p.close()
 console.log('PASS',width,'369 gradient views, 27 split positions and 588 review rules')
}
;(async()=>{const b=await launch();try{for(const w of [1366,812,390,320])await test(b,w)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
