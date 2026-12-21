// Run on a generated UNWIND_CLEAN_URLS=1 web root, before publishing.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||'cloudflare-site')
const {Script}=require('node:vm')
const all=fs.readdirSync(root,{recursive:true})
const files=all.filter(f=>f.endsWith('.html'))
// Parse the generated classic scripts without evaluating any page code.
// A single syntax error in a shared script can blank an entire chapter.
const scripts=all.filter(f=>f.endsWith('.js'))
for(const filename of scripts)new Script(fs.readFileSync(path.join(root,filename),'utf8'),{filename})
let inline=0
const links=new Set()
const bad=[]
let count=0
for(const file of files){
 const html=fs.readFileSync(path.join(root,file),'utf8')
 for(const [,attrs,code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  if(/\bsrc\s*=|\btype\s*=\s*["'](?!text\/javascript|application\/javascript)/i.test(attrs)||!code.trim())continue
  new Script(code,{filename:file+' inline '+(++inline)})
 }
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
console.log('PASS syntax of',scripts.length,'files and',inline,'inline scripts')
for(const word of ['tennis','piano','tennis/badminton'])assert(links.has('/embeddings#words/'+word))
assert(files.includes('course/applied-ml.html'))
console.log('PASS',count,'local asset and page references across',files.length,'HTML files, including all three word-map routes')
