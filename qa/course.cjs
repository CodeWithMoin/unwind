// From work/space run node qa/course.cjs bound. A temporary loopback origin
// gives the course, labs and interview a single clean browser storage area.
const fs=require('node:fs')
const path=require('node:path')
const http=require('node:http')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const dir=path.resolve(process.argv[2]||'bound')
const files=new Set(fs.readdirSync(dir,{withFileTypes:true}).filter(x=>x.isFile()).map(x=>x.name))
const mime={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json',svg:'image/svg+xml',mp3:'audio/mpeg',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2'}
const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html'
  if(name==='favicon.ico'){res.writeHead(204);res.end();return}
  if(!files.has(name)||req.method!=='GET'){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':mime[name.split('.').pop()]||'application/octet-stream'})
  fs.createReadStream(path.join(dir,name)).on('error',()=>res.destroy()).pipe(res)
})
const failures=new Set(),warnings=new Set()
const fail=x=>{if(!failures.has(x))console.error('FAIL',x);failures.add(x)}
const warn=x=>{if(!warnings.has(x))console.warn('CHECK',x);warnings.add(x)}
async function test(){
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
  const base='http://127.0.0.1:'+server.address().port+'/'
  const b=await chromium.launch({channel:'chrome',headless:true})
  try{
    let p=await b.newPage({viewport:{width:1280,height:820},reducedMotion:'reduce'})
    function listen(){
      p.setDefaultTimeout(3500)
      const name=()=>p.url().slice(base.length)
      p.on('pageerror',e=>fail(name()+' exception '+String(e)))
      p.on('response',r=>{if(r.status()>=400)fail(name()+' HTTP '+r.status()+' '+r.url())})
      p.on('console',m=>{if(m.type()==='error')fail(name()+' console '+m.text().slice(0,240))})
    }
    listen()
    const name=()=>p.url().slice(base.length)
    const go=file=>p.goto(base+file,{waitUntil:'load'})
    const el=s=>p.locator(s),text=s=>el(s).textContent(),href=s=>el(s).getAttribute('href')
    let active
    const section=()=>el('.paper[data-current="'+active+'"]')
    const local=selector=>section().locator(selector.replace(/#([\w-]+)/g,'[data-local="$1"]'))
    const localText=selector=>local(selector).textContent()
    const localHref=selector=>local(selector).getAttribute('href')
    const done=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('unwind.course.v1')).done)
    async function layout(widths=[320,390,812,1280]){
      for(const width of widths){
        await p.setViewportSize({width,height:width===320?568:width===812?768:820})
        const result=await p.evaluate(id=>{
          const page=document.documentElement.scrollWidth-innerWidth
          const mini=document.getElementById(id+'--mini')
          const over=mini?mini.scrollWidth-mini.clientWidth:0
          const svg=mini?.querySelector('svg'),cut=[]
          if(svg){
            const {width,height}=svg.viewBox.baseVal
            for(const node of svg.querySelectorAll('text')){
              const r=node.getBBox()
              if(r.x< -1||r.x+r.width>width+1||r.y< -2||r.y+r.height>height+2)cut.push(node.textContent+' ['+[r.x,r.y,r.x+r.width,r.y+r.height].map(Math.round).join(',')+']')
            }
          }
          return {page,over,cut}
        },active)
        if(result.page>1||result.over>1)fail(name()+' '+width+'px overflow '+JSON.stringify(result))
        if(result.cut.length)warn(name()+' SVG label at boundary '+result.cut.join(', '))
      }
    }
    async function check(label,fn){
      try{await fn()}catch(e){fail(label+' '+String(e).slice(0,460)+' '+e.stack.split('\n').find(s=>s.includes('course.cjs:')))}
    }
    await go('course.html')
    const lessons=await el('.unit [data-lesson]').evaluateAll(items=>items.map(a=>[a.dataset.lesson,a.getAttribute('href')]))
    const html=Array.from(files).filter(f=>/^learn-.*\.html$/.test(f)).sort()
    assert(html.length>0)
    assert.deepEqual(lessons.map(([id])=>'learn-'+id+'.html').sort(),html)
    const routes=new Map(lessons)
    const chapters=Array.from(new Set(lessons.map(([,file])=>file.split('#')[0])))
    assert.deepEqual(chapters.slice().sort(),Array.from(files).filter(f=>/^course-.*\.html$/.test(f)).sort())
    for(const [id,file] of lessons){
      assert.equal(file.split('#')[1],id)
      assert(fs.readFileSync(path.join(dir,'learn-'+id+'.html'),'utf8').includes(file),'Incorrect legacy redirect for '+id)
    }
    const checkpoints=await el('details.unit').evaluateAll(items=>items.map(d=>[d.querySelector('.unitLink:last-of-type')?.dataset.lesson,d.querySelector('.milestone')?.id]))
    assert.equal(checkpoints.length,9)
    assert.equal(chapters.length,checkpoints.length)
    const endOf=new Map(checkpoints)
    console.log('Outline covers',html.length,'lessons and',checkpoints.length,'checkpoints')
    await check('Outline',async()=>{
      assert.equal(await href('#resume'),lessons[0][1])
      await el('#expandUnits').click()
      assert.equal(await el('.unit:not([open])').count(),0)
      await layout()
      await el('#expandUnits').click()
      assert.equal(await el('.unit[open]').count(),0)
      await el('#resume').click()
      await p.waitForURL(base+lessons[0][1])
      await go(lessons[2][1])
      await go('course.html');await p.reload()
      assert.equal(await href('#resume'),lessons[0][1])
      assert.equal(await text('[data-count]'),'0')
    })
    await check('Theory',async()=>{
      await go('theory.html')
      assert.deepEqual(await el('.proofGroup a').evaluateAll(a=>a.map(x=>x.getAttribute('href'))),lessons.map(([,f])=>f+'--derive'))
      assert.match(await text('#riskResult'),/20\.36/)
      for(const [n,m] of [[10,6],[100,4],[400,4],[2000,0]]){
        await p.evaluate(([n,m])=>{
          for(const [key,value] of [['nRisk',n],['mRisk',m]]){
            const item=document.getElementById(key);item.value=value;item.dispatchEvent(new Event('input'))
          }
        },[n,m])
        const width=await el('.riskBar i').evaluate(e=>parseFloat(e.style.width))
        assert(Math.abs(width-Math.min(100,100*Math.sqrt((Math.log(40)+m*Math.LN10)/(2*n))))<.001)
      }
      await el('#resetRisk').click()
      assert.match(await text('#riskResult'),/20\.36/)
      await p.evaluate(()=>document.querySelectorAll('.lecture details').forEach(d=>d.open=true))
      await layout()
      await el('.proofGroup a').first().click()
      await p.waitForURL(base+lessons[0][1]+'--derive')
      console.log('Learning theory bound, reset and index passed')
    })
    const miniState=()=>section().evaluate(root=>{
      const find=id=>root.querySelector('[data-local="'+id+'"]')
      const s=find('miniRange')
      const read=id=>find(id).textContent.trim()
      return {min:+s.min,max:+s.max,step:+s.step,v:s.valueAsNumber,shown:read('valueMini'),art:find('picture').innerHTML,result:read('verdict'),note:read('miniNote'),aria:s.getAttribute('aria-valuetext')}
    })
    const tasks=new Map()
    let quizzes=0,minis=0
    for(const [n,[id,file]] of lessons.entries()){
      active=id
      await go(file)
      const chapter=file.split('#')[0]
      const relative=to=>to.startsWith(chapter+'#')?to.slice(chapter.length):to
      await check(id+' links',async()=>{
        assert.equal(await section().getAttribute('data-key'),'learn-'+id)
        assert.equal(await localHref('.chapterNav a:first-child'),relative(lessons[n-1]?.[1]||'course.html'))
        assert.equal(await localHref('.chapterNav a:last-child'),endOf.has(id)?'course.html#'+endOf.get(id):relative(lessons[n+1][1]))
        assert.equal(await href('.practiceLink'),'interview.html#'+id)
        assert.equal(await href('#bookMenu [aria-current=location]'),'#'+id)
        assert.equal(await href('[data-part=derive]'),'#'+id+'--derive')
        const menu=await el('#bookMenu [data-row]').evaluateAll(rows=>rows.map(a=>a.getAttribute('href')))
        assert.deepEqual(menu,lessons.map(([,f])=>relative(f)))
        for(const u of await local('a[href]').evaluateAll(els=>els.map(a=>a.getAttribute('href')))){
          const [target,fragment]=u.split('#')
          if(!files.has(target||chapter))fail(file+' broken link '+u)
          if(fragment&&files.has(target||chapter)){
            const doc=fs.readFileSync(path.join(dir,target||chapter),'utf8')
            const routed=(/^guide-[1-4]$/.test(fragment)&&doc.includes('walk.js'))||
              (target==='embeddings.html'&&fragment.startsWith('words/'))||
              (target==='interview.html'&&doc.includes('href="#'+fragment+'"'))||
              (/^(fix|try)-/.test(fragment)&&doc.includes('href="#'+fragment+'"'))
            if(!routed&&!doc.includes('id="'+fragment+'"'))fail(file+' missing anchor '+u)
          }
        }
        tasks.set(id,await localHref('#taskLink'))
      })
      await check(id+' slider',async()=>{
        assert(await local('#mini').isVisible(),'Hidden mini')
        const start=await miniState(),range=local('#miniRange')
        assert(start.min<start.max&&start.step>0)
        assert(start.v>=start.min&&start.v<=start.max)
        await range.press('Home')
        const low=await miniState()
        await range.press('End')
        const high=await miniState()
        assert.equal(low.v,start.min)
        assert.equal(high.v,start.max)
        assert.notEqual(low.shown,high.shown)
        assert.notEqual(low.art,high.art,'Visual does not change at endpoints')
        assert(new Set([start,low,high].map(x=>x.result+' '+x.note)).size>1,'No textual change')
        for(const state of [start,low,high]){
          assert(state.result&&state.note&&state.art.length>20)
          assert(!/NaN|undefined|Infinity/.test(JSON.stringify(state)))
          assert(state.aria?.includes(state.shown)&&state.aria.includes(state.result))
        }
        if(start.v===high.v)await range.press('Home')
        await local('#mini .miniRow button:first-of-type').click()
        assert.deepEqual(await miniState(),start)
        minis++
      })
      await check(id+' lesson controls',async()=>{
        assert.equal(await local('.proofPart:visible').count(),1)
        for(let step=1;step<=3;step++){
          await local('#proofNext').click()
          assert.equal(await local('.proofPart:visible').count(),step===3?3:1)
          assert(await local('.proofPart').nth(step%3).isVisible())
        }
        await local('#proofPrev').click()
        assert(await local('.proofPart').nth(2).isVisible())
        await local('#proofNext').click()
        await local('.lpMath summary').first().click()
        assert(await local('.lpMath p').first().isVisible())
        await local('#defend summary').click()
        assert(await local('#defend details p').isVisible())
        await section().evaluate(root=>root.querySelectorAll('.lpMath').forEach(d=>d.open=true))
        const choices=local('#check fieldset button')
        assert.equal(await choices.count(),3)
        const right=+(await local('#check fieldset').getAttribute('data-correct'))
        assert([0,1,2].includes(right))
        const hints=new Set()
        for(const index of [(right+1)%3,(right+2)%3]){
          const wrong=choices.nth(index)
          await wrong.click()
          const hint=await wrong.getAttribute('data-hint')
          assert(hint&&hint.length>=20,id+' should explain this mistake')
          assert.equal(await localText('#check .response'),'Try again. '+hint)
          hints.add(hint)
        }
        assert.equal(hints.size,2)
        assert.equal(await choices.nth(right).getAttribute('data-hint'),'')
        assert.equal(await local('#check').getAttribute('data-result'),'wrong')
        assert(!(await done()).includes(id))
        assert.equal(await p.evaluate(id=>JSON.parse(localStorage.getItem('unwind.course.v1')).ratings[id],id),'again')
        assert.match(await localText('#check .response'),/try again/i)
        await local('#check summary').click()
        assert(await local('#check .explanation p').isVisible())
        await choices.nth(right).click()
        assert.equal(await local('#check').getAttribute('data-result'),'right')
        assert.match(await localText('#check .response'),/correct/i)
        assert(await local('#check .explanation').isHidden())
        assert.equal(await local('#check button[aria-pressed=true]').count(),1)
        assert.equal(await el('#bookMenu .passed[data-row="learn-'+id+'"]').count(),1)
        assert.equal((await done()).filter(x=>x===id).length,1)
        quizzes++
      })
      await layout([320,390,812,1280])
      if(n===0){
        await check('Resume completed lesson',async()=>{
          await p.reload()
          assert.match(await localText('#check .response'),/passed/i)
          await local('.chapterNav a:last-child').click()
          await p.waitForURL(base+lessons[1][1])
          await el('.railBack').click()
          await p.waitForURL(base+'course.html')
          await p.reload()
          assert.equal(await text('[data-count]'),'1')
          assert.equal(await href('#resume'),lessons[1][1])
        })
      }
      if((n+1)%10===0)console.log(n+1,'lessons checked')
    }
    console.log('Sliders',minis,'quizzes',quizzes,'task links',tasks.size)
    await check('Full progress',async()=>{
      await go('course.html');await p.reload()
      assert.equal(await text('[data-count]'),String(lessons.length))
      assert.equal(await el('.isDone[data-lesson]').count(),lessons.length)
      assert.equal(await href('#reviewLink'),'interview.html#review')
      assert.equal(await href('#resume'),'#'+checkpoints[0][1])
      for(const [,anchor] of checkpoints){
        assert.equal(await href('#resume'),'#'+anchor)
        await el('#resume').click()
        await el('#'+anchor+' [data-pass]').check()
      }
      await p.reload()
      assert.equal(await el('[data-pass]:checked').count(),checkpoints.length)
      assert.equal(await href('#resume'),'design.html')
      await el('#reviewLink').click()
      await p.waitForURL(/interview.html/)
      assert.equal(await el('#focusSet').inputValue(),'review')
      assert.equal(await text('.setCount'),lessons.length+' marked for review')
      console.log('Saved progress and review links passed')
    })
    for(const id of ['frame-the-problem','conditional-probability']){
      await check('Experiment '+id,async()=>{
        active=id
        await go('learn-'+id+'.html')
        await p.waitForURL(base+routes.get(id))
        const classic=id==='frame-the-problem'
        await p.setViewportSize({width:classic?1280:390,height:810})
        await local('#taskLink').click()
        const dialog=local('#experimentDialog')
        assert(await dialog.isVisible())
        assert((await localHref('#openFull')).endsWith(tasks.get(id)))
        const frame=section().frameLocator('[data-local=experimentDialog] iframe')
        if(classic){
          const input=frame.locator('#walkTools input')
          await input.waitFor({state:'visible'})
          const previous=await frame.locator('#walkResult').innerText()
          await input.press('End')
          assert.notEqual(await frame.locator('#walkResult').innerText(),previous)
          await local('#leaveLab').click()
        }else{
          await frame.locator('#vAfter').click()
          assert.equal(await frame.locator('#vRecall').textContent(),'80%')
          await p.keyboard.press('Escape')
          if(!await dialog.waitFor({state:'hidden',timeout:650}).then(()=>true,()=>false)){
            warn('Embedded lab kept focus after Escape')
            await local('#leaveLab').click()
          }
        }
        await dialog.waitFor({state:'hidden'})
        await p.waitForFunction(id=>document.getElementById(id+'--experimentDialog').querySelector('iframe').src==='about:blank'&&document.activeElement.id===id+'--taskLink',id)
        console.log('Opened, used and closed',tasks.get(id))
      })
    }
    await p.close()
    p=await b.newPage({viewport:{width:1280,height:820},reducedMotion:'reduce'})
    listen()
    await check('Interview',async()=>{
      const id=lessons[3][0]
      await go('interview.html#'+id)
      assert.equal(await el('.questionIndex a').count(),lessons.length)
      const question=await text('#currentQ h2')
      const inView=await p.waitForFunction(()=>{
        const r=document.querySelector('#currentQ h2').getBoundingClientRect()
        return r.bottom>0&&r.top<innerHeight
      },null,{timeout:650}).then(()=>true,()=>false)
      if(!inView)warn('Direct interview link lands away from selected question')
      const select=el('#focusSet')
      await select.selectOption('review')
      assert.match(await text('#currentQ h2'),/nothing marked/i)
      await select.selectOption('0')
      await el('#randomize').click()
      await el('#skipQ').click()
      await el('#previousQ').click()
      if(!await el('.questionIndex').evaluate(e=>e.open))await el('.questionIndex summary').click()
      await el('.questionIndex a[href="#'+id+'"]').click()
      assert.equal(await text('#currentQ h2'),question)
      await el('#currentQ textarea').fill('An example answer')
      await el('#currentQ button').filter({hasText:'Reveal answer'}).click()
      assert.equal(await href('#currentQ a'),routes.get(id))
      await layout()
      await el('#currentQ .selfRow button').first().click()
      assert.equal(await el('#currentQ textarea').inputValue(),'')
      await p.reload()
      await select.selectOption('review')
      assert.equal(await text('#currentQ h2'),question)
      assert.equal(await text('.setCount'),'1 marked for review')
      await el('#currentQ button').filter({hasText:'Reveal answer'}).click()
      await el('#currentQ .selfRow button').last().click()
      assert.match(await text('#currentQ h2'),/end of this set/i)
      await p.reload()
      assert.equal(await text('.setCount'),'0 marked for review')
      console.log('Interview filters, reveal, saved review and resolution passed')
    })
    await check('Motion',async()=>{
      await p.emulateMedia({reducedMotion:'no-preference'})
      active='frame-the-problem'
      await go(routes.get(active))
      const first=await miniState()
      await p.waitForFunction(()=>document.getElementById('frame-the-problem--miniRange').valueAsNumber===100)
      const final=await miniState()
      assert.notEqual(final.v,first.v)
      assert.notEqual(final.art,first.art)
      await p.reload()
      await local('#miniRange').press('Home')
      const paused=await miniState()
      await p.waitForTimeout(1100)
      assert.deepEqual(await miniState(),paused)
      await local('#mini .miniRow button:first-of-type').click()
      assert.deepEqual(await miniState(),final)
      console.log('Animation, manual interruption and reset passed')
    })
    console.log('Issues',failures.size,'warnings',warnings.size)
    if(failures.size)process.exitCode=1
  }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.close();server.closeAllConnections()})
