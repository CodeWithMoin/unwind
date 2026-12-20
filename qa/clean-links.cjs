// Run on a generated UNWIND_CLEAN_URLS=1 web root, before publishing.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||'cloudflare-site')
const files=fs.readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.html'))
const links=new Set()
const bad=[]
let count=0
for(const file of files){
 const html=fs.readFileSync(path.join(root,file),'utf8')
 for(const [,href] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
  if(href.startsWith('#words/'))links.add('/'+file.slice(0,-5)+href)
  if(/^(?:#|data:|https?:|mailto:|about:)/.test(href))continue
  const url=new URL(href,'https://unwind.invalid/'+file)
  const name=url.pathname.slice(1)||'index'
  if(name.endsWith('.html')||![name,name+'.html'].some(f=>fs.existsSync(path.join(root,f))))bad.push([file,href])
  links.add(href)
  count++
 }
}
assert.deepEqual(bad,[])
for(const word of ['tennis','piano','tennis/badminton'])assert(links.has('/embeddings#words/'+word))
assert(files.includes('course/applied-ml.html'))
console.log('PASS',count,'local asset and page references across',files.length,'HTML files, including all three word-map routes')
