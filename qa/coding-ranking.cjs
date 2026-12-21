const launch=require('./launch.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const base=process.env.SITE_URL||require('node:url').pathToFileURL(path.resolve('dist')+'/').href
const url=base+(process.env.SITE_URL?'coding':'coding.html')
async function test(browser,width){
 const p=await browser.newPage({viewport:{width,height:780},hasTouch:width<500})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(40000)
 await p.goto(url+'#cosine-top-k')
 const ids=['roc-auc','ndcg-at-k','cosine-top-k']
 for(const id of ids){
  const root=p.locator('#'+id+' .codeRun')
  const initial=await root.locator('.runOutput').textContent()
  await root.locator('.runNext').press('Enter')
  assert.notEqual(await root.locator('.runOutput').textContent(),initial)
  await root.locator('.runReset').click()
  assert.equal(await root.locator('.runOutput').textContent(),initial)
 }
 const result=await p.evaluate(ids=>{
  const [a,n,c]=ids.map(id=>document.getElementById(id))
  const set=(r,k,x)=>{
   const el=r.querySelector('[data-key="'+k+'"]')
   if(el.type==='range'){el.value=x;el.dispatchEvent(new Event('input',{bubbles:true}))}
   else el.children[x].click()
  }
  function check(r){
   const e=[...r.querySelectorAll('.codeRun *')].find(el=>{
    if(el instanceof SVGTextElement){
     const box=el.getBBox(),view=el.ownerSVGElement.viewBox.baseVal
     return box.x<0||box.x+box.width>view.width||box.y<0||box.y+box.height>view.height
    }
    return el instanceof HTMLElement&&el.clientWidth&&el.scrollWidth>el.clientWidth+2
   })
   if(document.documentElement.scrollWidth>innerWidth||e)throw Error(r.id+' overflow '+innerWidth+e?.outerHTML.slice(0,100))
   if(/NaN|undefined|Infinity/.test(r.querySelector('.runOutput').textContent))throw Error('Invalid output')
  }
  const auc=[],ndcg=[],cos=[]
  for(let mode=0;mode<2;mode++){
   set(a,'mode',mode)
   for(let s=1;s<=7;s++){
    set(a,'score',s);check(a)
    const ref=[5,3].slice(0,2-mode).reduce((z,x)=>z+Math.max(0,Math.min(1,(s-x+1)/2)),0)/(2-mode)
    if(+a.querySelector('.runCalculation b').textContent!==ref)throw Error('AUC mismatch')
    auc.push(ref)
   }
  }
  for(let mode=0;mode<3;mode++)for(let g=0;g<5;g++)for(let k=1;k<=3;k++){
   set(n,'mode',mode);set(n,'grade',g);set(n,'k',k);check(n)
   const second=k>1?1/Math.log2(3):0
   const ref=g===0?0:[(1+second)/2,1,second][mode]
   if(Math.abs(+n.querySelector('.runStats div:last-child strong').textContent-ref)>.000501)throw Error('NDCG mismatch')
   ndcg.push(ref)
  }
  for(let mode=0;mode<4;mode++)for(let mag=0;mag<3;mag++)for(let k=0;k<=4;k++){
   set(c,'mode',mode);set(c,'magnitude',mag);set(c,'k',k);check(c)
   const names=[...c.querySelectorAll('.winner')].map(el=>el.closest('tr').cells[0].textContent).join('')
   if(names!==['cba','cab','abc','abc'][mode].slice(0,k))throw Error('Wrong order '+names)
   if(c.querySelectorAll('svg line').length!==(mode===3?2:3))throw Error('Wrong arrow count')
   cos.push(names)
  }
  return [auc.length,ndcg.length,cos.length]
 },ids)
 assert.deepEqual(errors,[]);await p.close()
 console.log('PASS',width,'AUC, NDCG and cosine controls',result)
}
;(async()=>{const b=await launch();try{for(const w of [1366,812,390,320])await test(b,w)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
