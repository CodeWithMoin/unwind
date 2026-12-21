// Keep Chrome as the default. Use Playwright's packaged engines for cross-browser tests.
const {chromium,firefox,webkit}=require('playwright')
module.exports=()=>{
 const name=process.env.UNWIND_BROWSER||'chrome'
 if(name==='chrome')return chromium.launch({channel:'chrome'})
 if(name==='webkit')return webkit.launch()
 if(name==='firefox')return firefox.launch()
 throw new Error('Expected UNWIND_BROWSER=chrome, webkit or firefox')
}
