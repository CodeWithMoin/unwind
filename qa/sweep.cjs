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
     const values=controls.map(([label,min,max,step])=>Array.from({length:1+Math.round((max-min)/step)},(_,j)=>+(min+j*step).toFixed(9)))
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
       const picture=q('.picture')
       if(!picture||/NaN|undefined|Infinity/.test(picture.innerHTML))throw Error(el.id+' invalid chart')
       const charts=picture.querySelectorAll('svg')
       if(!charts.length&&!picture.querySelector('.daysGrid[aria-label],table.wages'))throw Error(el.id+' missing visual')
       for(const svg of charts){
        for(const label of svg.querySelectorAll('text')){
         // A rotated axis label has a local bounding box centered at zero.
         // Measure the rendered corners in the SVG's viewBox instead.
         const {left,top,right,bottom}=label.getBoundingClientRect()
         const inverse=svg.getScreenCTM().inverse()
         const a=new DOMPoint(left,top).matrixTransform(inverse)
         const b=new DOMPoint(right,bottom).matrixTransform(inverse)
         if(a.x<-.5||b.x>svg.viewBox.baseVal.width+.5)
          throw Error(el.id+' clipped '+label.textContent+' at '+a.x+' to '+b.x)
        }
        if(!svg.getAttribute('aria-label'))throw Error(el.id+' missing description')
       }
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
