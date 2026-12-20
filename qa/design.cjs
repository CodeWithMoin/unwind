// Usage from work/space: node qa/design.cjs d-test
// Chrome, Playwright and Python 3. The workbook is parsed as data, never executed.
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const {chromium} = require('playwright')
const dir = path.resolve(process.argv[2] || 'd-test')
const files = new Set(fs.readdirSync(dir, {withFileTypes:true}).filter(f=>f.isFile()).map(f=>f.name))
const mime = {html:'text/html', js:'text/javascript', css:'text/css', png:'image/png', jpg:'image/jpeg',
  svg:'image/svg+xml', json:'application/json', woff2:'font/woff2', zip:'application/zip'}
const server = http.createServer((req,res)=>{
  const file = new URL(req.url,'http://127.0.0.1').pathname.slice(1) || 'index.html'
  if(file==='favicon.ico')return res.writeHead(204).end()
  if(req.method!=='GET'||!files.has(file))return res.writeHead(404).end()
  res.writeHead(200, {'Content-Type':mime[file.split('.').pop()] || 'application/octet-stream'})
  fs.createReadStream(path.join(dir,file)).on('error',()=>res.destroy()).pipe(res)
})
function inspectWorkbook(bytes){
  const data = execFileSync('python3',['-I','-B','-c',`
from io import BytesIO
import json, zipfile, sys
expected = {'README.md','catalog.json','starter.py','solutions.py','test_practice.py',
            'sample-output.txt','SQL.md','sql.json','sql_practice.py'}
with zipfile.ZipFile(BytesIO(sys.stdin.buffer.read())) as z:
    names = z.namelist()
    assert expected.issubset(names), expected.difference(names)
    assert len(names) == len(set(names)), "Duplicate workbook entries"
    assert all(not n.startswith('/') and '..' not in n.split('/') for n in names)
    assert z.testzip() is None, "ZIP checksum failed"
    assert all(z.getinfo(n).file_size > 0 for n in expected)
    py, sql = [json.loads(z.read(n)) for n in ('catalog.json','sql.json')]
    assert len(py) >= 8 and len(sql) >= 2
    print(json.dumps(py + sql))
`],{input:bytes,encoding:'utf8'})
  return JSON.parse(data)
}
async function test(){
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
  const base='http://127.0.0.1:'+server.address().port+'/'
  const browser=await chromium.launch({channel:'chrome',headless:true})
  const issues=[]
  try{
    const p=await browser.newPage({viewport:{width:1280,height:820},reducedMotion:'reduce',acceptDownloads:true})
    p.setDefaultTimeout(4000)
    p.on('pageerror',e=>issues.push(p.url()+' '+e.message))
    p.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url())})
    p.on('console',m=>{if(m.type()==='error')issues.push(p.url()+' '+m.text().slice(0,180))})
    const el=s=>p.locator(s)
    const go=async file=>{await p.goto(base+file,{waitUntil:'load'})}
    const click=s=>el(s).click()
    const text=async s=>(await el(s).textContent()).trim()
    const links=s=>el(s).evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))
    const follow=async (link,url)=>{await link.click();await p.waitForURL(base+url)}
    const resize=width=>p.setViewportSize({width,height:width===320?568:width===812?768:820})
    async function layout(label){
      const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
      assert(overflow<=1,label+' overflows by '+overflow+'px at '+p.viewportSize().width)
    }
    async function progress(value,total){
      assert.equal(await text('#selfScore'),value+' of '+total)
      assert.deepEqual(await el('#caseProgress').evaluate(n=>[n.value,n.max]),[value,total])
    }
    await go('course.html')
    await follow(el('#study a[href="design.html"]:visible').first(),'design.html')
    const caseLinks=await links('.designIntro a')
    assert.equal(caseLinks.length,3)
    assert.deepEqual([...caseLinks].sort(),[...files].filter(f=>/^design-.*\.html$/.test(f)).sort())
    const titles=await el('.designIntro h2').allTextContents()
    for(const [i,file] of caseLinks.entries()){
      await resize([1280,390,320][i])
      await layout('Design list')
      await follow(el('.designIntro a').nth(i),file)
      assert.equal(await text('#designLab h1'),titles[i])
      assert.deepEqual(await links('#designLab .problemLinks a'),caseLinks)
      const rounds=el('#designLab .round:not(.wrapup)'),count=await rounds.count()
      assert(count>=2)
      assert(await el('#backRound').isDisabled())
      assert(await el('.wrapup').isHidden())
      await progress(0,count)
      const questions=new Set()
      const note='Compare baseline and segment errors <review> '+i
      let checked=0
      for(let n=1;n<=count;n++){
        const round=rounds.nth(n-1)
        assert.equal(await el('#designLab .round:visible').count(),1)
        assert(await round.isVisible(),file+' round '+n)
        assert.equal(await el('#backRound').isDisabled(),n===1)
        if(n>1)assert(await round.locator('h2').evaluate(n=>n===document.activeElement))
        const question=await round.locator('h2').textContent()
        assert(question.length>20&&!questions.has(question),question)
        questions.add(question)
        const input=round.locator('textarea')
        assert(await input.getAttribute('aria-label'))
        assert.equal(await input.inputValue(),'')
        await input.fill(note+' #'+n)
        assert(await round.locator('details p').isHidden())
        await round.locator('summary').press('Enter')
        assert(await round.locator('details p').isVisible())
        assert((await round.locator('details p').textContent()).length>90)
        assert((await round.locator('.rubric').textContent()).trim().length>10)
        if(n===count){
          assert.match(await round.locator('.folio').textContent(),/constraint/i)
          assert.match(await text('#nextRound'),/debrief/i)
        }else if(n!==2){
          await round.locator('input[type=checkbox]').check()
          checked++
        }
        await progress(checked,count)
        await layout(file+' round '+n)
        await click('#nextRound')
      }
      assert(await el('.wrapup').isVisible())
      assert.equal(await el('#gaps button').count(),2)
      assert.match(await el('#gaps button').first().textContent(),/round 2/i)
      assert.match(await el('#gaps button').last().textContent(),/constraint/i)
      await layout(file+' debrief')
      // Reopen a missed round, confirm the answer survived, then finish both gaps.
      await el('#gaps button').first().click()
      assert.equal(await el('#round-2 textarea').inputValue(),note+' #2')
      await el('#round-2 .rubric input').press('Space')
      await progress(count-1,count)
      await click('#backRound')
      assert.equal(await el('#round-1 textarea').inputValue(),note+' #1')
      for(let n=0;n<count;n++)await click('#nextRound')
      assert.equal(await el('#gaps button').count(),1)
      await click('#gaps button')
      assert.equal(await rounds.last().locator('textarea').inputValue(),note+' #'+count)
      await rounds.last().locator('.rubric input').check()
      await click('#nextRound')
      await progress(count,count)
      assert.equal(await el('#gaps button').count(),0)
      assert(await el('.wrapup').isVisible())
      assert.match(await text('#nextRound'),/first round/i)
      await click('#nextRound')
      assert(await el('#round-1').isVisible())
      await progress(count,count)
      await p.reload()
      assert.equal(await el('#round-1 textarea').inputValue(),'')
      await progress(0,count)
      for(let n=0;n<count;n++)await click('#nextRound')
      await follow(el('.wrapup a[href="case-study.html"]'),'case-study.html')
      assert(await el('h1').first().isVisible())
      console.log('PASS',file,count,'rounds, final constraint, debrief, revisit, reset and launch link')
      await go('design.html')
    }
    await go('course.html')
    await follow(el('#study a[href="coding.html"]:visible').first(),'coding.html')
    const [download]=await Promise.all([p.waitForEvent('download'),click('.coding a[href="practice.zip"]')])
    assert.equal(download.suggestedFilename(),'practice.zip')
    assert.equal(await download.failure(),null)
    const bytes=fs.readFileSync(await download.path())
    assert(bytes.equals(fs.readFileSync(path.join(dir,'practice.zip'))),'Downloaded ZIP differs from build')
    const tasks=inspectWorkbook(bytes)
    await download.delete()
    const ids=tasks.map(t=>t.id)
    assert.equal(new Set(ids).size,tasks.length)
    assert.deepEqual(await links('.coding .problemLinks a'),ids.map(id=>'#'+id))
    assert.equal(await el('.coding section').count(),tasks.length)
    console.log('PASS downloadable workbook, ZIP integrity and catalog links')
    for(const [i,task] of tasks.entries()){
      await resize([320,390,812,1280][i%4])
      await follow(el('.coding .problemLinks a').nth(i),'coding.html#'+task.id)
      const section=el('.coding section').nth(i)
      assert.equal(await section.getAttribute('id'),task.id)
      assert.equal(await section.locator('h2').textContent(),task.title)
      assert.equal(await section.locator(':scope > p').textContent(),task.prompt)
      assert.equal(await section.locator('details[open]').count(),0)
      const panels=section.locator('details')
      assert.equal(await panels.count(),3)
      for(const [n,kind] of ['hint','tests','solution'].entries()){
        const d=panels.nth(n),caption=d.locator('summary'),body=d.locator(kind==='hint'?'p':'code')
        assert.equal((await caption.textContent()).trim().toLowerCase(),kind)
        assert(await body.isHidden())
        await caption.press('Enter')
        assert(await body.isVisible())
        assert.equal((await body.textContent()).trim(),task[kind].trim(),task.id+' '+kind+' out of sync with ZIP')
        if(kind!=='hint')assert.equal(await d.locator('pre').getAttribute('tabindex'),'0')
      }
      await layout(task.id)
      await panels.last().locator('summary').click()
      assert(await panels.last().locator('code').isHidden())
    }
    for(const width of [320,390,812,1280]){
      await resize(width)
      await layout('Expanded code panels')
    }
    assert.deepEqual(issues,[])
    console.log('PASS',tasks.length,'problems, matching prompts, hints, tests and solutions. No browser or HTTP errors.')
  }finally{await browser.close()}
}
test().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>{server.close();server.closeAllConnections()})
