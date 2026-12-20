// Check each control combination against its standalone lesson, in the actual page.
const assert=require('node:assert/strict')
module.exports=async function sweep(page,lessons){
   await page.evaluate(()=>document.fonts.ready)
   let cases=0
   for(const [i,lesson] of lessons.entries()){
    const root=page.locator('.paper').nth(i)
    const samples=await root.evaluate((el,controls)=>{
     const q=s=>el.querySelector(s)
     const knobs=Array.from(el.querySelectorAll('.knob'))
     const values=controls.map(([label,min,max,step])=>Array.from({length:1+Math.round((max-min)/step)},(_,j)=>+(min+j*step).toPrecision(9)))
     function set(k,v){
      const slider=knobs[k].querySelector('input')
      if(slider){
       slider.value=v
       slider.dispatchEvent(new Event('input'))
      }else knobs[k].querySelectorAll('button')[values[k].indexOf(v)].click()
     }
     const results=[]
     for(const second of values[1]){
      set(1,second)
      for(const first of values[0]){
       set(0,first)
       const svg=q('.picture svg')
       const labels=Array.from(svg.querySelectorAll('text'))
       for(const label of labels){
        const rect=label.getBBox()
        if(rect.x<-.5||rect.x+rect.width>360.5)throw Error(el.id+' clipped '+label.textContent+' at '+rect.x)
       }
       if(!svg.getAttribute('aria-label')||/NaN|undefined|Infinity/.test(svg.outerHTML))throw Error(el.id+' invalid chart')
       results.push([first,second,q('[data-local=readingResult]').textContent])
      }
     }
     return results
    },lesson.controls)
    for(const [a,d,text] of samples)assert.equal(text,lesson.run(a,d).result,lesson.title+' '+a+' '+d)
    cases+=samples.length
    await root.locator('[data-local=roomReset]').click()
   }
   return cases
}
