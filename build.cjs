const fs=require('fs'),path=require('path')
process.chdir(__dirname)
const out=process.argv[2]?path.resolve(process.argv[2]):path.resolve('dist')
fs.mkdirSync(out,{recursive:true})
const {sourcePath}=require('./scripts/source-paths.cjs')
const read=f=>fs.readFileSync(sourcePath(f),'utf8'),has=f=>fs.existsSync(sourcePath(f)),put=(f,t)=>{const dest=path.join(out,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,t)},b64=f=>fs.readFileSync(f).toString('base64')
const lessons=require('./lessons.json'),ML=require('./src/client/labs/models.js'),cases=require('./cases.json')
const more={
 validation:['Model validation','Test a defect detector. See how a 95% score can hide every cracked stone.'],
 learning:['Neural networks','Train a network to separate two spirals, then rewind to watch the boundary bend.'],
 attention:['Transformer attention','Follow a word through a transformer. Change the sentence to see which connections change.'],
 embeddings:['Word embeddings','Fly through 6,000 words in 3D. Compare their meanings and try word arithmetic.']
}
const ids=['regression','descent','classification','trees','validation','clustering','pca','learning','attention','embeddings']
const names={},subs={}
for(const id of ids){
 names[id]=lessons[id]?.title||more[id][0];subs[id]=lessons[id]?.description||more[id][1]
}
names.pca='PCA';names.trees='Trees and ensembles'
const paths={
 arrow:'M4 12h16m-6-6 6 6-6 6',play:'M6 4v16l14-8z',reset:'M4 11a8 8 0 1 1 2 7M4 4v7h7',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',down:'M5 9l7 7 7-7',book:'M12 6q-5-4-10-2v15q6-2 10 1 4-3 10-1V4q-5-2-10 2v14',close:'M6 6l12 12M6 18 18 6',zoom:'M4 12h16M12 4v16',minus:'M4 12h16',expand:'M3 9V3h6M15 3h6v6m0 6v6h-6m-6 0H3v-6'
}
const ic=n=>`<svg aria-hidden="true" class="iconSvg" viewBox="0 0 24 24"><path d="${paths[n]}"/></svg>`
const mark=read('mark.svg').trim()
const favicon=Buffer.from(mark.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" ')).toString('base64')
const global=`<link rel="icon" href="data:image/svg+xml;base64,${favicon}"><link rel="stylesheet" href="site.css"><script src="routes.js"></script><script defer src="search.js"></script><script defer src="questions.js"></script>`
const referenceLinks=[['index','Labs'],['course','Learning plan'],['interview','Interview'],['notebook','Notebook'],['primer','Start here'],['debug','Troubleshoot'],['glossary','Glossary']]
const brand=`<a class="brand" href="index.html" aria-label="Unwind home">${mark}<span>Unwind</span></a>`
function switcher(id,labPage){
 const links=referenceLinks.map(([slug,label])=>`<a href="${slug}.html${slug==='index'?'#library':''}" ${id===slug?'aria-current="page"':''}>${label}</a>`).join('')
 const summary=labPage?`<h1>${names[id]}</h1>${ic('down')}`:`Labs ${ic('down')}`
 return `<details class="jump"><summary aria-label="${labPage?names[id]+', switch lab':'Browse labs and guides'}">${summary}</summary>
 <nav aria-label="Labs and guides" class="jumpList"><div class="jumpRef">${labPage?'<button type="button" class="mobileSearch">Search</button><a href="#notes">Lesson</a><button data-notes>Take notes</button>':''}${links}</div>
 <div class="jumpGrid">${ids.map((slug,i)=>`<a href="${slug}.html${labPage?'':'#guide'}" ${slug===id?'aria-current="page"':''}><span>${String(i+1).padStart(2,'0')}</span>${names[slug]}</a>`).join('')}</div>
 </nav></details>`
}
function header(id){
 const labPage=ids.includes(id)&&id!=='validation'
 const lab=()=>`<header id="toolbar"><div class="labtitle">${brand}${switcher(id,true)}</div><div class="trail"><button type="button" class="navSearch" aria-label="Search Unwind" title="Search ( / )" data-find>${ic("search")}</button><a href="#notes" class="action" aria-label="Read lesson" title="Read lesson">${ic('book')}<span class="morelabel">Read lesson</span></a><button id="reset" class="action" aria-label="Reset lab" title="Reset lab">${ic('reset')}<span class="morelabel">Reset</span></button><button type="button" id="walkStart" class="action" aria-pressed="false">Guide me</button><button class="action primary" id="recording" aria-label="Play story">${ic('play')}<span>Play story</span></button></div></header>`
 const main=()=>`<header id="mast"><div class="wrap">${brand}<div class="navrow">${switcher(id,false)}
 ${referenceLinks.slice(1).filter(([slug])=>slug!=='primer'&&slug!=='notebook').map(([slug,label])=>`<a class="optional" href="${slug}.html" ${slug===id?'aria-current="page"':''}>${label}</a>`).join('')}
 ${id==='notebook'?'':'<button class="noteTrigger" data-notes>Take notes</button>'}
 <button aria-label="Search Unwind" class="hdpush"  data-find>${ic('search')}<span>Search</span><kbd>/</kbd></button></div></div></header>`
 return `<a class="skipto" href="#main">Skip to content</a>${labPage?lab():main()}
<dialog id="sitedialog" aria-label="Search Unwind"><div class="find">${ic('search')}<input id="findtext" aria-label="Search topics or symptoms" placeholder="Topic, method or symptom" autocomplete="off"><button aria-label="Close search">${ic('close')}</button></div><div id="nfound" style="position:absolute;clip-path:inset(100%)" role="status"></div><div id="hits"></div></dialog>`
}
const footer=`<footer id="end" class="wrap"><span>Unwind &nbsp; / &nbsp; Machine learning</span><a href="course.html">Learning plan</a><a href="notebook.html">Notebook</a><a href="primer.html">Foundations</a><a href="debug.html">Troubleshoot</a><a href="glossary.html">Glossary</a><a href="about.html">About &amp; sources</a></footer>`
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
function page(id,title,desc,content,head=''){
 put(id+'.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(title)} · Unwind</title><meta name="description" content="${esc(desc)}"><meta property="og:title" content="${esc(title)} · Unwind"><meta property="og:description" content="${esc(desc)}">${global}${head}</head><body>${header(id)}<main id="main">${content}</main>${footer}</body></html>`)
}
const article=(id,title,desc,content)=>page(id,title,desc,`<article class="wrap read">${content}</article>`)
const cta=(href,label,primary='')=>`<a href="${href}" class="action ${primary}">${label} ${ic('arrow')}</a>`
const next=id=>{const n=ids[ids.indexOf(id)+1],prev=ids[ids.indexOf(id)-1];return `<div class="callout"><div class="eyebrow">Learning path · ${ids.indexOf(id)+1} of 10</div><p>${prev?'Helpful background · <a href="'+prev+'.html">'+names[prev]+'</a>':'First time here? <a href="primer.html">Start with a worked example.</a>'}</p><div class="trail">${n?cta(n+'.html','Next · '+names[n],'primary'):cta('index.html#library','Explore all labs','primary')}${cta('glossary.html','Glossary')}</div></div>`}
const caption='<div id="overlayStory" hidden><span id="captionText" aria-live="polite"></span></div>'
const controller=`<div id="record" hidden><button id="prevAudio" aria-label="Back one chapter" class="action tiny">Back</button><button class="action tiny primary" id="toggleAudio">Pause</button><span id="recTitle"></span><div id="segments"></div><button class="action tiny" id="skipAudio">Next</button></div>`
const audio=(id,story)=>{for(let i=0;i<story.length;i++)fs.copyFileSync('clips/'+id+'-'+i+'.mp3',path.join(out,id+'-'+i+'.mp3'))
return 'const story='+JSON.stringify(story)+',clips='+JSON.stringify(story.map((_,i)=>id+'-'+i+'.mp3'))+';'}
const titles={regression:'Linear and polynomial regression, ridge and lasso',descent:'Gradient descent and learning rate visualizer',classification:'Logistic regression, KNN, SVM and naive Bayes',trees:'Decision trees, random forests and gradient boosting',clustering:'K-means, DBSCAN and hierarchical clustering',pca:'Principal component analysis (PCA) visualized'}
const invites={regression:'What happens to the line if you add one point far above the rest?',descent:'Will a larger step always get you closer? Compare the error after six steps.',classification:'Can a straight line separate a ring from its center? Try Rings, then change the method.',trees:'What happens to unseen examples if you let a tree keep splitting?',clustering:'How would you group two crescent shapes? Compare two centers with density-based groups.',pca:'How much of a cloud survives when you turn the line sideways?'}
const index=[],terms=[],issues=[]
function search(name,sub,href,keys,kind){index.push([name,sub,href,keys,kind])}
for(const id of ids)search(names[id],subs[id],id+'.html',titles[id]||names[id],'Interactive lab')
for(const f of ['site.css','walk.js','walk.css','questions.js','folds.js','results.js','classic.js','motion.js','lab.css','guide.js','models.js','plots.js'])put(f,read(f))
const methodTitles={
 linear:'Linear',polynomial:'Polynomial',ridge:'Ridge',lasso:'Lasso',
 logistic:'Logistic',knn:'KNN',svm:'SVM',bayes:'Bayes',
 cart:'Tree',forest:'Forest',boosting:'Boosting'
}
function methodControl(methods){
 if(methods.length===1){
  const [[key,method]]=methods
  return `<div id="method" data-single="${key}" tabindex="-1">${esc(method.name)}</div>`
 }
 const options=methods.map(([key,method],i)=>{
  const title=methodTitles[key]||method.name
  const full=method.name.toLowerCase().includes(title.toLowerCase())?method.name:title+' · '+method.name
  return `<label title="${esc(method.name)}"><input type="radio" name="method" value="${key}" aria-label="${esc(full)}"${i===0?' checked':''}><span>${esc(title)}</span></label>`
 }).join('')
 return `<div id="method" role="radiogroup" aria-labelledby="methodLabel" aria-describedby="intuition">${options}</div>`
}
for(const [id,L] of Object.entries(lessons)){
 const meta=ML.labs[id],methods=Object.entries(meta.methods)
 const buttons=methodControl(methods)
 const two=['classification','trees'].includes(id)
 const tools=(two?['a','b']:['a']).map(k=>{
  const text=two?'Add '+k.toUpperCase():'Add point'
  return `<label><input type="radio" name="tool" value="${k}" aria-label="${text} training example"><span>${text}</span></label>`
 }).join('')
 let inner=read('classic.html').replace('<!--METHODS-->',buttons).replace('<!--EXTRA-->',tools).replace('<!--CAPTION-->',caption)
 if(['clustering','pca'].includes(id))inner=inner.replace('id="testing"','id="testing" hidden')
 const body=`<div id="workbench">
 <div id="comparebox" hidden><div><strong id="problem"></strong><p id="change"></p><small id="delta"></small></div><div class="picks"><button id="before">Before</button><button id="after">Try fix</button></div><button class="close" id="clearCase" aria-label="Close comparison">${ic('close')}</button></div>
 <div id="experiment">${inner}</div>${controller}
 <div id="lower"><p id="message" role="status"></p><div class="trail"><button class="action tiny" id="share">Copy link</button><a class="action tiny" id="startFix" href="#">Show a failure</a><a id="symptomLink" href="debug.html">Troubleshoot ↗</a></div></div></div>`
 const cards=methods.map(([m,v])=>{
  const a=L.methods[m],d=a.debug
  issues.push({m,id,name:v.name,...d})
  search(v.name,a.simple,id+'.html#try-'+m,m+' '+a.use+' '+a.math,'Experiment')
  return `<section class="method" id="read-${m}"><h3>${v.name}</h3><p>${a.simple}</p><p>${a.detail}</p>
  ${cta('#try-'+m,'Try '+v.name,'tiny')}
  <details><summary>When should I use it?</summary><p>${a.use}</p></details>
  <details><summary>How the calculation works</summary><p class="exact">${a.math}</p>${v.controls.length?'<p>Explore '+v.controls.map(c=>c.label+' ('+c.min+' to '+c.max+')').join(' and ')+'.</p>':''}<p><a href="models.js">Read the implementation</a></p></details>
  <details><summary>How to evaluate the result</summary><p>${a.evaluate}</p></details>
  <details><summary>What can go wrong?</summary><p><b>${d.symptom}</b> ${d.why}</p><div class="trail">${cta('#fix-'+m,'Reproduce and fix')}<a href="debug.html#${m}">Diagnosis</a></div></details></section>`
 }).join('')
 for(const [word,definition] of L.terms)terms.push([word,definition,id])
 const compare=['regression','classification','trees'].includes(id)
 const toolset=(id==='trees'?'<section id="treeTrace" class="callout"></section>':'')+(compare?'<details id="folds"><summary>Compare with five-fold validation</summary><div id="foldTable"></div></details><p><a href="overfitting.html">Why is training accuracy high but test accuracy low?</a></p>':'')
 const preview=id==='regression'?require('./auto-guide.json'):id==='pca'?require('./pca-rates.json'):[]
 const codes=`<script src="models.js"></script><script src="plots.js"></script><script>const lab='${id}',guideRows=${JSON.stringify(preview)},lesson=${JSON.stringify(L)},fixes=${JSON.stringify(cases)};${audio(id,L.story)}</script><script src="classic.js"></script><script src="results.js"></script><script src="motion.js"></script><script src="guide.js"></script><script src="walk.js"></script>${compare?'<script src="folds.js"></script>':''}`
 page(id,titles[id],L.description,body+`<article class="wrap read" id="notes"><div class="eyebrow">Field guide</div><h2>${titles[id]}</h2><p>${L.intro} ${subs[id]}</p><div class="callout"><b>Predict, then try</b><p>${invites[id]}</p><p>Choose a plot tool, then click on the chart. With a keyboard, focus the chart, use the arrows and press Enter.</p></div>
 <p>${id==='regression'?'The four guide steps use ten training cars and ten held-out cars from the ISL Auto split C preview. Two training cars share one dot. The extra car in step 2 is hypothetical. The full 392-car experiment is in <a href="isl-validation-split.html">ISL Chapter 5</a>. ':''}${id==='pca'?'The guide uses standardized 1973 murder and assault arrest rates from <a href="https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/USArrests.html">R’s USArrests</a> for 50 states. Subtract each column mean and divide by the sample standard deviation. These figures describe recorded arrests. They do not measure all offenses. <a href="isl-principal-components.html">Rebuild the variance calculation in ISL Chapter 10</a>. The final ring is simulated. ':''}The free practice samples are synthetic and repeatable. Noise controls the amount of scatter. Resample changes the seed, while Reset restores seed 47. ${['clustering','pca'].includes(id)?'This is an unsupervised experiment. There is no target label to predict.':'Hollow points come from a separate draw. If you repeatedly use their scores to choose settings, treat them as validation data. Keep a fresh test set for a final check.'}</p>${require('./src/build/pages/questions.cjs')(id)}${toolset}${cards}${next(id)}</article>`+codes,'<link rel="stylesheet" href="lab.css"><link rel="stylesheet" href="walk.css">')
}
const routes=require('./src/build/pages/routes.cjs')({read,put,out,page,esc,ic})
const {lesson}=routes
const {pages:coursePages,studyPlan}=require('./src/content/course/course.cjs')({lesson,read,put,has,ic,page,search,esc,names})
page('notebook','Notebook','Search your notes, save topics for review and back up your Unwind progress.',read('notebook.html'))
coursePages.push('notebook',...require('./src/content/course/path.cjs')({lesson,page,put,read,search,esc,ic,has}))
search('Notebook','Find your notes and saved topics or export your learning progress.','notebook.html','notebook bookmarks save review backup import notes','Study tools')
if(has('extras.cjs'))require('./src/build/pages/extras.cjs')({out,studyPlan,lessons,read,put,has,ids,names,subs,index,terms,issues,search,ic,mark,page,article,global,header,footer,controller,caption,audio,cta,next,esc,b64})


// Inline the shared guide clock so offline guides never wait for another request.
const cue=read('guide-cue.js')
for(const id of ids){
 const f=id+'.html'
 put(f,read(path.join(out,f)).replace('<body',()=>'<script>'+cue+'</script><body'))
}

coursePages.push(...routes.render())
const pages=['index','primer',...ids,...coursePages,'overfitting','debug','glossary','about']
const titlesByPage=routes.titles
for(const slug of pages){
 const file=slug+'.html',html=read(path.join(out,file))
 titlesByPage[slug]=html.match(/<title>([^<]*)<\/title>/)[1].split(' · ')[0].replaceAll('&amp;','&')
 put(file,html.replace('</title>',()=>`</title><link rel="stylesheet" href="notebook.css"><script defer data-page="${slug}" src="notebook.js"></script>`))
}
routes.finish(pages)
put('notebook.css',read('notebook.css'))
put('notebook.js',read('notebook.js').replace('BOOKLABS',()=>JSON.stringify(ids)).replace('BOOKPAGES',()=>JSON.stringify(titlesByPage)))

// Set the public origin and optional subdirectory only when a host is chosen.
if(process.env.UNWIND_URL){
 // Request unmodified assets on the hosted site, including no automatic analytics.
 if(process.env.UNWIND_CLEAN_URLS==='1')put('_headers','/*\n  Cache-Control: public, max-age=0, must-revalidate, no-transform\n')
 const root=new URL(process.env.UNWIND_URL)
 if(root.protocol!=='https:'||root.search||root.hash||root.username||root.password)throw Error('Use an HTTPS site root with no query or fragment')
 if(!root.pathname.endsWith('/'))root.pathname+='/'
 const locations=pages.map(id=>{
   const href=esc(new URL(id==='index'?'':routes.url(id+'.html'),root).href),file=routes.file(id)
   put(file,read(path.join(out,file)).replace('<title>','<link rel="canonical" href="'+href+'"><title>'))
   return '<url><loc>'+href+'</loc></url>'
 })
 put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+locations.join('\n')+'\n</urlset>')
}
