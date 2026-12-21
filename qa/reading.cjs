// node qa/reading.cjs bound
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const http=require('node:http')
const {chromium}=require('playwright')
const {books,chapterRows}=require('../src/content/course/curriculum.cjs')
const dir=path.resolve(process.argv[2]||'bound')
const files=new Set(fs.readdirSync(dir,{withFileTypes:true}).filter(d=>d.isFile()).map(d=>d.name))
const mime={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json',svg:'image/svg+xml',mp3:'audio/mpeg',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2'}
const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html'
  if(name==='favicon.ico'){res.writeHead(204);res.end();return}
  if(!files.has(name)||req.method!=='GET'){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':mime[name.split('.').pop()]||'application/octet-stream'})
  fs.createReadStream(path.join(dir,name)).on('error',()=>res.destroy()).pipe(res)
})
const errors=new Set()
function fail(s){if(!errors.has(s))console.error('FAIL',s);errors.add(s)}
async function run(){
  assert(files.has('notebook.html')&&files.has('notebook.js'),'Build with notebook support first')
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
  const base='http://127.0.0.1:'+server.address().port+'/'
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    const p=await browser.newPage({reducedMotion:'reduce'})
    p.setDefaultTimeout(5000)
    const watch=page=>{
      page.on('pageerror',e=>fail(page.url()+' '+e.message))
      page.on('response',r=>{if(r.status()>=400)fail('HTTP '+r.status()+' '+r.url())})
      page.on('console',m=>{if(m.type()==='error')fail(page.url()+' '+m.text().slice(0,240))})
    }
    watch(p)
    const q=s=>p.locator(s)
    const go=f=>p.goto(base+f+'.html')
    const fits=async()=>{
      for(const width of [320,390,768,1366]){
        await p.setViewportSize({width,height:768})
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow '+width)
      }
    }
    await go('course')
    await q('.studyTools [href="reading.html"]').click()
    await q('#readNext').click()
    await q('#isl-1[open] .challenge').waitFor()
    assert.equal(await q('.chapterRead').count(),31)
    const ids=await q('.chapterRead').evaluateAll(els=>els.map(x=>x.id))
    const chapters=Object.entries(books).flatMap(([key,book])=>book.chapters.map((slug,index)=>({
      ref:(book.referenceId||key)+'-'+(index+1),
      file:({isl:'isl',prml:'bishop',scratch:'from-scratch'})[key]+'-'+slug+'.html',
      rows:chapterRows(key,index)
    })))
    assert.deepEqual(ids,chapters.map(ch=>ch.ref))
    const reader=await browser.newPage({reducedMotion:'reduce'})
    watch(reader)
    reader.setDefaultTimeout(5000)
    for(const [i,id] of ids.entries()){
      const chapter=q('#'+id)
      if(i)await chapter.locator(':scope > summary').click()
      assert(await chapter.locator('.challenge').isVisible())
      assert(await chapter.locator('li').count()>=3)
      const {file,rows}=chapters[i]
      const href=await chapter.locator('.readBody > a.primary').getAttribute('href')
      // The first chapter retains the original notebook keys across example changes.
      const anchor=key=>({
        'isl-how-many-bikes-will-we-need':'wage-regression',
        'isl-predicting-a-shortage':'market-classification',
        'isl-finding-similar-stations':'gene-expression-clustering'
      })[key]||key.slice(key.indexOf('-')+1)
      assert.equal(href,file+'#'+anchor(rows[0]),'Chapter destination for '+id)
      await reader.goto(base+href)
      assert.deepEqual(await reader.locator('.paper').evaluateAll(papers=>papers.map(el=>el.dataset.key)),rows)
      const active=reader.locator('.bookRail [aria-current="location"]')
      assert.equal(await active.getAttribute('data-row'),rows[0])
      const branch=reader.locator('.branch[data-selected] [data-row]')
      assert.deepEqual(await branch.evaluateAll(links=>links.map(el=>el.hash)),rows.map(row=>'#'+anchor(row)))
      await branch.last().click()
      await reader.waitForURL(base+file+'#'+anchor(rows.at(-1)))
      assert.equal(await active.getAttribute('data-row'),rows.at(-1))
      const related=await chapter.locator('.bookRoute a').first().getAttribute('href')
      const [lesson,part]=related.split('#')
      assert.match(lesson,/^(course-[\w-]+|learning)\.html$/)
      assert(part&&files.has(lesson),related)
      if(lesson!=='learning.html')assert(fs.readFileSync(path.join(dir,lesson),'utf8').includes('data-key="learn-'+part+'"'),related)
      await chapter.locator('.solution summary').click()
      assert(await chapter.locator('.solution p').first().isVisible())
      await chapter.locator('[data-read]').check()
      assert((await q('#readScore').innerText()).startsWith((i+1)+' of 31'))
    }
    await reader.close()
    console.log('Verified 31 portable chapter routes, lesson lists, final anchors and related lesson links')
    await fits()
    assert.equal(await q('#readNext').getAttribute('href'),'book-lab.html')
    await p.reload()
    assert((await q('#readScore').innerText()).includes('31 of 31'))
    await p.goto(base+'reading.html#bishop-14')
    await q('#bishop-14 .chapterNote').click()
    await q('#noteText').fill('Test how boosting changes votes')
    await q('#noteBox a').click()
    await q('#noteList a[href="reading.html#bishop-14"]').click()
    await q('#bishop-14[open] .challenge').waitFor()
    assert.equal(await q('#bishop-14 input').isChecked(),true)
    await q('#bishop-14 input').uncheck()
    assert.equal(await q('#readNext').getAttribute('href'),'#bishop-14')
    await go('notebook')
    const download=p.waitForEvent('download')
    await q('#backup').click()
    const file=await (await download).path()
    await p.evaluate(()=>localStorage.clear())
    await p.reload()
    await q('#readBackup').setInputFiles(file)
    await q('#noteList a').waitFor()
    await go('reading')
    assert((await q('#readScore').innerText()).includes('30 of 31'))
    assert.equal(await q('#readNext').getAttribute('href'),'#bishop-14')
    await q('#readNext').click()
    await q('#bishop-14[open] .chapterNote').click()
    assert.equal(await q('#noteText').inputValue(),'Test how boosting changes votes')
    await q('#closeNote').click()
    console.log('31 chapters, answers, persistence, notebook links and restore passed')
    await go('book-lab')
    for(const key of ['prior','slack','discriminant','pcr']){
      const group=q('#'+key)
      await group.locator('summary').click()
      const original=await group.locator('b').allTextContents()
      const values=await group.locator('input').evaluate(input=>{
       const out=[]
       for(let t=+input.min;t<=+input.max;t++){
        input.value=t
        input.dispatchEvent(new Event('input'))
        const bars=[...input.closest('figure').querySelectorAll('i')].map(x=>parseFloat(x.style.width))
        out.push([t,...bars])
       }
       return out
      })
      for(const [t,a,b] of values){
        let left,right
        const s=t/10
        if(key==='prior'){left=100;right=100*5*s*s/(1+5*s*s)}
        if(key==='discriminant'){
          const A=Math.exp(-2),B=Math.exp(-8/(s*s))/s
          left=100*Math.exp(-8)/(Math.exp(-8)+A);right=100*B/(B+A)
        }
        if(key==='pcr'){left=100*(s>1?s*s:1)/(1+s*s);right=s>1?0:100}
        if(key==='slack'){
          const c=t/20
          let best=Infinity,winner=0,feasible=0
          for(let j=0;j<=1000;j++){
           const w=j/1000,slack=2*(1-w),cost=w*w/2+c*slack
           if(cost<best){best=cost;winner=w}
           if(slack<=c+1e-10)feasible=Math.max(slack,feasible)
          }
          left=feasible*50;right=(1-winner)*100
        }
        assert(Math.abs(a-left)<0.001&&Math.abs(b-right)<0.001,key+' @ '+t)
      }
      await group.locator('button').click()
      assert.deepEqual(await group.locator('b').allTextContents(),original)
      console.log(key,values.length,'settings pass')
    }
    await fits()
    if(errors.size)throw Error([...errors].join(' '))
    console.log('Reading suite passed')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.close();server.closeAllConnections()})
