// Run with node qa/notebook.cjs bound from work/space.
// Two clean contexts, one loopback origin. Every download stays in memory.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const http=require('node:http')
const {chromium}=require('playwright')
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
    const makePage=async mobile=>{
      const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:820},
        reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile,acceptDownloads:true})
      p.setDefaultTimeout(4000)
      p.on('pageerror',e=>fail('Exception on '+p.url()+' '+e.message))
      p.on('response',r=>{if(r.status()>=400)fail('HTTP '+r.status()+' '+r.url())})
      p.on('console',m=>{if(m.type()==='error')fail('Console '+m.text().slice(0,240))})
      return p
    }
    const layout=async p=>{
      const report=await p.evaluate(()=>{
        const problems=[]
        if(document.documentElement.scrollWidth>innerWidth+1)problems.push('page overflow')
        for(const el of document.querySelectorAll('#mast .navrow,#mast .noteTrigger,#noteBox[open],#noteList,.bookActions,#noteFilters,#noteText')){
          const box=el.getBoundingClientRect()
          if(!box.width)continue
          if(box.left< -1||box.right>innerWidth+1||el.scrollWidth>el.clientWidth+2)problems.push(el.id||el.className)
          if(el.id==='noteBox'&&(box.top<0||box.bottom>innerHeight+1))problems.push('dialog outside screen')
        }
        return [innerWidth,...problems]
      })
      if(report.length>1)fail(p.url().split('/').pop()+' layout '+report.join(' '))
    }
    const notebook=p=>p.locator('#noteList article')
    const local=async p=>p.evaluate(()=>({
      notes:JSON.parse(localStorage.getItem('unwind.notes.v1')||'[]'),
      progress:JSON.parse(localStorage.getItem('unwind.course.v1')||'{}')
    }))
    const trigger=p=>p.locator('[data-notes]:visible').first()
    const open=async p=>{
      await trigger(p).click()
      await p.locator('#noteBox[open]').waitFor({state:'visible'})
      assert(await p.locator('#noteText').evaluate(el=>document.activeElement===el))
      assert(await p.locator('.confirmNote').isHidden())
      await layout(p)
    }
    const foundations=id=>'course-data-foundations.html#'+id
    const pass=async(p,id,wrong=false)=>{
      // Check that old bookmarks retain both the lesson and the subheading.
      const url=base+foundations(id)+'--check'
      await p.goto(wrong?base+'learn-'+id+'.html#check':url)
      await p.waitForURL(url)
      const check=p.locator('#'+id+'--check')
      const buttons=check.locator('fieldset button')
      const ans=Number(await check.locator('fieldset').getAttribute('data-correct'))
      assert.equal(await buttons.count(),3)
      if(wrong){
        await buttons.nth((ans+1)%3).click()
        assert.equal(await check.getAttribute('data-result'),'wrong')
      }
      await buttons.nth(ans).click()
      assert.equal(await check.getAttribute('data-result'),'right')
      assert.equal(await p.locator('.bookRail [aria-current="location"]').getAttribute('data-row'),'learn-'+id)
      assert.equal(await p.locator('.bookRail [data-row].passed').count(),1)
      assert.equal(await p.locator('.paper [data-result="right"]').count(),1)
    }
    const download=async(p,selector,filename)=>{
      const [d]=await Promise.all([p.waitForEvent('download'),p.click(selector)])
      assert.equal(d.suggestedFilename(),filename)
      const chunks=[]
      for await(const part of await d.createReadStream())chunks.push(part)
      await d.delete()
      return Buffer.concat(chunks).toString('utf8')
    }
    const upload=async(p,content,pattern)=>{
      const [picker]=await Promise.all([p.waitForEvent('filechooser'),p.click('#restoreBackup')])
      await picker.setFiles({name:'unwind-backup.json',mimeType:'application/json',buffer:Buffer.from(content)})
      await p.waitForFunction(pattern=>new RegExp(pattern,'i').test(document.querySelector('#bookMessage').textContent),pattern)
    }
    const checkText=async p=>{
      assert.equal(await p.locator('#noteList [data-notebook-fixture]').count(),0,'Note markup became live HTML')
      assert.equal(await p.locator('#noteList p script,#noteList p a,#noteList p svg').count(),0)
      assert((await p.locator('#noteList article p').allTextContents()).includes(alpha),'Literal note text changed')
    }
    const first='frame-the-problem',second='center-and-spread'
    // Inert fixture. A correct renderer shows the markup itself instead of creating elements.
    const alpha='Lemonade Δ = 2 × 3\n<strong data-notebook-fixture>plain text</strong> & "quotes"\n<script type="text/plain">example</script>'
    const beta='Validation sample · 80% correct'
    const edited=beta+'\nRecheck the denominator.'
    const a=await makePage(false)
    await pass(a,first,true)
    await open(a)
    assert(await a.isDisabled('#discardNote'))
    await a.fill('#noteText',alpha)
    await a.check('#saveTopic')
    assert.match(await a.textContent('#noteBox .noteMsg'),/saved/i)
    await a.click('#anotherNote')
    assert.equal(await a.inputValue('#noteText'),'')
    assert(!await a.isChecked('#saveTopic'))
    await a.fill('#noteText',beta)
    await a.check('#flagTopic')
    await a.keyboard.press('Escape')
    assert(await a.isHidden('#noteBox'))
    await a.reload()
    assert.match(await trigger(a).innerText(),/2/)
    const planY=await a.evaluate(()=>scrollY)
    await open(a)
    assert.equal(await a.evaluate(()=>scrollY),planY)
    assert.equal(await a.inputValue('#noteText'),beta)
    assert(await a.isChecked('#flagTopic'))
    await a.click('#closeNote')
    await a.locator('[data-row="learn-'+second+'"]').click()
    await a.waitForURL(base+foundations(second))
    await open(a)
    assert.equal(await a.inputValue('#noteText'),'','Notes leaked to an adjacent lesson')
    await a.click('#closeNote')
    await a.locator('[data-row="learn-'+first+'"]').click()
    const returnedY=await a.evaluate(()=>scrollY)
    await open(a)
    assert.equal(await a.evaluate(()=>scrollY),returnedY)
    assert.equal(await a.inputValue('#noteText'),beta)
    await a.click('#closeNote')
    await a.goto(base+'course.html#milestone-1')
    await a.waitForURL(base+'course.html#checkpoint-data-foundations')
    await a.locator('[data-pass="1"]').check()
    await a.goto(base+foundations(first))
    await open(a)
    await a.click('#noteBox .noteHead a')
    await a.waitForURL(base+'notebook.html')
    assert.equal(await notebook(a).count(),2)
    await checkText(a)
    assert.equal(await notebook(a).first().locator('h2 a').getAttribute('href'),foundations(first))
    const filters=a.locator('#noteFilters button')
    for(const [index,want] of [[1,alpha],[2,beta]]){
      await filters.nth(index).click()
      assert.equal(await filters.nth(index).getAttribute('aria-pressed'),'true')
      assert.deepEqual(await notebook(a).locator('p').allTextContents(),[want])
    }
    await a.fill('#bookFind','leMonAdE')
    assert.equal(await notebook(a).count(),0)
    assert.match(await a.textContent('#noteList'),/no matches/i)
    await filters.first().click()
    assert.equal(await notebook(a).count(),1)
    await a.fill('#bookFind','VALIDATION')
    await notebook(a).locator('button').click()
    await a.fill('#noteText',edited)
    await a.click('#closeNote')
    await a.reload()
    assert.equal(await notebook(a).count(),2)
    assert.equal(await notebook(a).first().locator('p').textContent(),edited)
    await filters.nth(2).click()
    const md=await download(a,'#markdown','unwind-notes.md')
    assert([alpha,edited,'Saved','Review later'].every(x=>md.includes(x)),'Incomplete Markdown export')
    const json=await download(a,'#backup','unwind-backup.json')
    const backup=JSON.parse(json)
    assert.equal(backup.format,'unwind-1')
    assert.equal(backup.entries.length,2)
    assert.equal(new Set(backup.entries.map(n=>n.id)).size,2)
    assert(backup.entries.every(n=>n.page==='learn-'+first),'Portable links changed the saved lesson keys')
    assert.deepEqual(backup.progress.done,[first])
    assert.deepEqual(backup.progress.applied,['1'])
    assert.equal(backup.progress.ratings[first],'again')
    console.log('Autosave, reload, edit, filters, flags, literal text, Markdown and JSON passed')
    const b=await makePage(true)
    await b.goto(base+'notebook.html')
    assert.equal(await notebook(b).count(),0)
    await pass(b,second)
    await open(b)
    await b.check('#saveTopic')
    await b.click('#closeNote')
    await b.goto(base+'notebook.html')
    assert.equal(await notebook(b).count(),1,'Empty bookmark should persist')
    await upload(b,json,'added 2')
    assert.equal(await notebook(b).count(),3)
    await checkText(b)
    await upload(b,json,'added 0')
    assert.equal(await notebook(b).count(),3,'Repeated import duplicated notes')
    await b.reload()
    const before=await local(b)
    const invalid=JSON.stringify({...backup,entries:[{...backup.entries[0],page:'missing-page'}]})
    await upload(b,invalid,'could not read')
    assert.deepEqual(await local(b),before,'Invalid import changed data')
    assert.deepEqual(new Set(before.progress.done),new Set([first,second]))
    assert.deepEqual(before.progress.applied,['1'])
    assert.equal(before.progress.ratings[first],'again')
    await b.goto(base+'course.html')
    assert.equal(await b.textContent('[data-count]'),'2')
    assert(await b.isChecked('[data-pass="1"]'))
    await b.goto(base+'interview.html#review')
    assert.equal(await b.textContent('.setCount'),'1 marked for review')
    await b.goto(base+'notebook.html')
    const row=notebook(b).filter({hasText:'Lemonade'})
    await row.locator('button').click()
    assert.equal(await b.inputValue('#noteText'),alpha)
    assert(await b.isChecked('#saveTopic'))
    await b.click('#discardNote')
    await b.click('#keepNote')
    assert.equal(await notebook(b).count(),3)
    for(const width of [320,390,812,1280]){
      await b.setViewportSize({width,height:width===320?568:812})
      await layout(b)
    }
    await b.setViewportSize({width:390,height:844})
    await b.click('#discardNote')
    await b.click('#confirmDelete')
    await b.reload()
    assert.equal(await notebook(b).count(),2)
    assert.equal(await row.count(),0)
    await open(b)
    await b.fill('#noteText','Personal note on a small screen')
    await b.click('#closeNote')
    await b.reload()
    assert.equal(await notebook(b).count(),3)
    assert.equal(await notebook(b).first().locator('h2').textContent(),'Personal note')
    await a.reload()
    assert.equal(await notebook(a).count(),2)
    await checkText(a)
    console.log('Separate browser restore, duplicate import, bad file, progress, review, deletion and personal note passed')
    await a.goto(base+'index.html')
    await a.click('.tile[data-key=trees] .bookmark')
    await a.goto(base+'notebook.html')
    await a.click('#noteFilters button:nth-child(2)')
    await a.click('#noteList a[href="trees.html"]')
    await a.click('details.jump summary')
    await a.click('[data-notes]')
    assert(await a.isChecked('#saveTopic'))
    await a.uncheck('#saveTopic')
    await a.keyboard.press('Escape')
    await a.goto(base+'index.html')
    assert.equal(await a.getAttribute('.tile[data-key=trees] .bookmark','aria-pressed'),'false')
    await a.goto(base+'interview.html#logistic-regression')
    await a.fill('#currentQ textarea','Answer about log odds')
    await a.click('[data-keep-answer]')
    assert.equal(await a.inputValue('#noteText'),'Answer about log odds')
    await a.click('#noteBox a')
    await a.click('#noteList a[href="interview.html#logistic-regression"]')
    await a.waitForSelector('#currentQ textarea')
    assert(a.url().endsWith('#logistic-regression'))
    console.log('Home lab bookmark round trip and interview answer deep link passed')

    // The saved IDs stay stable even though all lessons in a chapter now share a file.
    const tracks=[
      ['isl','isl-resampling','leave-one-out','cross-validation'],
      ['prml','bishop-kernels','local-averages','gaussian-process'],
      ['scratch','from-scratch-generative-classifiers','covariance','naive-bayes']
    ]
    const c=await makePage(false)
    for(const [track,file,lesson,next] of tracks){
      const key=track+'-'+lesson
      await c.goto(base+file+'.html#'+lesson+'--check')
      const paper=c.locator('#'+lesson)
      await paper.locator('.classroom[data-stage="check"]').waitFor()
      const {correct}=JSON.parse(await paper.locator('[data-local="stepData"]').textContent())
      await paper.locator('.answerChoice').nth(correct).click()
      assert.equal(await paper.locator('[data-local="answerFeedback"]').getAttribute('data-right'),'true')
      assert.equal(await c.locator('.bookRail [data-row].passed').getAttribute('data-row'),key)
      await open(c)
      await c.fill('#noteText','Question on '+lesson)
      await c.click('#closeNote')
      await c.locator('[data-row="'+track+'-'+next+'"]').click()
      await c.locator('#'+next+' [data-view="derive"]').click()
      await c.waitForURL(base+file+'.html#'+next+'--derive')
      const position=await c.evaluate(()=>scrollY)
      await open(c)
      // A sticky header click must not move the reader or reset the cursor
      // when the chapter's 180 ms scroll-settling timer fires.
      await c.waitForTimeout(260)
      assert.equal(await c.evaluate(()=>scrollY),position)
      assert.deepEqual((await local(c)).progress.cursors[track],{id:track+'-'+next,view:'derive'})
      assert.equal(await c.inputValue('#noteText'),'','The next book lesson inherited a note')
      await c.click('#closeNote')
    }
    await c.goto(base+'notebook.html')
    const bookJSON=await download(c,'#backup','unwind-backup.json')
    const saved=JSON.parse(bookJSON)
    assert.equal(saved.entries.length,tracks.length)
    assert.deepEqual(saved.progress.study,tracks.map(([track,,lesson])=>track+'-'+lesson))
    const d=await makePage(true)
    await d.goto(base+'notebook.html')
    await upload(d,bookJSON,'added 3')
    const restored=await local(d)
    assert.deepEqual(restored.progress.study,saved.progress.study)
    for(const [track,file,lesson,next] of tracks){
      assert.deepEqual(restored.progress.cursors[track],{id:track+'-'+next,view:'derive'})
      await d.goto(base+track+'.html')
      assert.match(await d.innerText('#totalProgress'),/^1 of /)
      assert.equal(await d.getAttribute('.resumePath','href'),file+'.html#'+next+'--derive')
      await d.click('.resumePath')
      await d.locator('#'+next+' .classroom[data-stage="derive"]').waitFor()
      await d.goto(base+'notebook.html')
      await d.locator('#noteList a[href="'+file+'.html#'+lesson+'"]').click()
      await d.waitForURL(base+file+'.html#'+lesson)
      assert.equal(await d.locator('.bookRail [data-row].passed').getAttribute('data-row'),track+'-'+lesson)
      const mobileY=await d.evaluate(()=>scrollY)
      await open(d)
      await d.waitForTimeout(260)
      assert.equal(await d.evaluate(()=>scrollY),mobileY)
      assert.equal(await d.inputValue('#noteText'),'Question on '+lesson)
      await d.click('#closeNote')
    }
    console.log('All three books restored the correct lesson, saved stage, passed check and note on mobile')
    if(errors.size)throw Error(Array.from(errors).join('\n'))
    console.log('Notebook QA passed')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.close();server.closeAllConnections()})
