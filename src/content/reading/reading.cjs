// Study notes and original problems only. No textbook files are included.
module.exports=({pageFor,esc,link,fmt,search,put,read,lessons})=>{
 const {chapterRows,books:tracks}=require('../course/curriculum.cjs')
 const books=[
  ['isl','ISL','An Introduction to Statistical Learning','Gareth James, Daniela Witten, Trevor Hastie and Robert Tibshirani · With Applications in R, 2013, corrected sixth printing 2015',14,require('./read-isl.cjs')],
  ['bishop','Bishop','Pattern Recognition and Machine Learning','Christopher M. Bishop · 2006',20,[...require('./read-bishop1.cjs'),...require('./read-bishop2.cjs')]],
  ['scratch','From Scratch','Machine Learning from Scratch','Danny Friedman · Online edition',0,[1,2,3].flatMap(i=>require('./read-friedman'+i+'.cjs'))]
 ]
 const comparisons=require('../../build/pages/book-lab.cjs')
 const grouped={isl:{4:'discriminant',6:'prior',9:'slack',10:'pcr'},bishop:{3:'prior',4:'discriminant',7:'slack',12:'pcr'},scratch:{2:'prior',4:'discriminant'}}
 const byId=new Map(lessons.map(l=>[l.id,l.title]))
 byId.set('learning','Neural networks')
 const related=id=>id==='learning'?'learning.html#guide':'learn-'+id+'.html'
 const contents=books.map(([slug,short,title,edition,offset,rows],index)=>{
  if(rows.length!==[10,14,7][index])throw Error('Missing chapters for '+slug)
  return `<section id="${slug}" class="shelf"><div class="folio">Book ${index+1} · ${rows.length} chapters</div>
  <h2>${esc(title)}</h2><p class="edition">${esc(edition)}</p>
  ${rows.map(({chapter,title,sections,lesson,question,answer,limit,review},idx)=>{
    const id=slug+'-'+chapter
    const course=Object.keys(tracks).find(k=>(tracks[k].referenceId||k)===slug)
    if(chapter!==idx+1||!byId.has(lesson)||sections.length<3||![title,question,answer,limit].every(x=>typeof x==='string'&&x.length))throw Error('Check reading entry '+id+' '+lesson)
    search(title,question,'reading.html#'+id,short+' '+slug+' chapter '+chapter+' '+sections.map(r=>r[2]).join(' '),'Reading · '+short)
    const pair=grouped[slug][chapter]
    return `<details class="chapterRead" id="${id}"><summary><span class="chapterN">${fmt(chapter)}</span><span>${esc(title)}</span></summary>
    <div class="readBody">${course?link(chapterRows(course,chapter-1)[0]+'.html','Learn this chapter in Unwind','primary'):''}<ol>
    ${sections.map(([ref,page,idea])=>{
     if(offset?!Number.isInteger(page)||page<=offset||page>(index?758:440):!page.startsWith('https://dafriedman97.github.io/mlbook/'))throw Error('Check reading reference '+page)
     return `<li>${offset?`<small>${String(ref).startsWith('Fig.')?'':'Section '}${esc(String(ref))}　·　p. ${page-offset}　·　PDF ${page}</small>`:`<a href="${esc(page)}" class="textLink">${esc(ref)} ↗</a>`}<p>${esc(idea)}</p></li>`
    }).join('')}</ol>
    <div class="folio" id="${id}-recall">Try from memory</div><p class="challenge">${esc(question)}</p>
    ${review?`<a class="textLink reviewLink" href="${chapterRows(course,chapter-1)[review[0]]}.html#review">Test your answer in the experiment →</a>`:''}
    <details class="solution"><summary>Check your reasoning</summary><p>${esc(answer)}</p><h3>Where it breaks</h3><p>${esc(limit)}</p></details>
    <div class="bookRoute"><a class="textLink" href="${related(lesson)}">Related lesson · ${esc(byId.get(lesson))} →</a>${pair?`<a class="textLink" href="book-lab.html#${pair}">Compare the models →</a>`:''}</div>
    <label class="rubric"><input type="checkbox" data-read="${id}">I worked through this chapter’s question</label><button class="textLink chapterNote" data-chapter-note="${id}">Take a chapter note</button></div></details>`
  }).join('')}</section>`
 }).join('')
 pageFor('reading','ML reading guide for ISL, Bishop and Friedman','A guided reading path through three machine learning books with section references, original interview problems and worked answers.',`
 <div class="lessonGrid reader"><aside class="lpMenu"><a class="backCourse" href="course.html">← Learning plan</a>
 <nav class="readingNav" aria-label="Choose a book">${books.map(([slug,name],i)=>`<a href="#${slug}">${fmt(i+1)}　${name}</a>`).join('')}<a href="book-lab.html">Compare the books ↗</a></nav>
 <div class="readingStats"><span id="readScore" role="status"></span><a class="action tiny primary" id="readNext" href="#isl-1">Start reading</a>
 <small data-storage>Saved in this browser</small></div></aside>
 <article class="lecture"><div class="folio">Reading guide · 31 chapters</div><h1>Read with a question<span>.</span></h1>
 <p class="leadText">Start with a problem in ISL, follow the mathematics in Bishop, then build the model with Friedman.</p>
 <p>Learn directly in <a class="textLink" href="isl.html">Unwind’s interactive ISL course →</a>. The reading references below are optional. Page numbers refer to the printed page and the PDF counter. The third links to <a class="textLink" href="https://dafriedman97.github.io/mlbook/content/introduction.html">Danny Friedman’s online book ↗</a>.</p>
 ${contents}</article></div>`)
 search('Reading guide','Study ISL, Bishop and Friedman chapter by chapter.','reading.html','books textbook PRML ISLR chapters reference companion study guide','Reading')
 const pairLink=x=>`<a href="#${x[0]}">${esc(x[2])}</a>`
 pageFor('book-lab','Compare ML textbooks with four worked experiments','Compare ridge and Bayesian regression, LDA and QDA, SVM slack conventions and principal component regression with small reproducible calculations.',`
 <div class="lessonGrid"><aside class="lpMenu"><a class="backCourse" href="reading.html">← Reading guide</a><nav class="theoryNav" aria-label="Choose a comparison">${comparisons.map(pairLink).join('')}</nav></aside>
 <article class="lecture theoryGuide"><div class="folio">ISL × Bishop · Four experiments</div><h1>Read the same model two ways<span>.</span></h1>
 <p class="leadText">Change one assumption and watch the answers move. These small examples use exact formulas.</p>
 ${comparisons.map(([key,id,title,refs,prompt,label,min,max,start,a,b,setup,proof,limit],i)=>{
   search(title,prompt,'book-lab.html#'+key,[id,a,b,refs,'Bayesian regression, LDA QDA, slack, PCR'.split(', ')[i]].join(' '),'Book lab')
   return `<section id="${key}" class="comparePair"><div class="folio">Comparison ${i+1}</div><h2>${esc(title)}</h2><p>${esc(prompt)}</p>
    <figure class="board">
    ${[a,b].map(name=>`<div class="pairRow"><span>${esc(name)}</span><b></b><div class="riskBar" aria-hidden="true"><i></i></div></div>`).join('')}
    <p class="pairResult" role="status"></p>
    <label for="control-${key}">${esc(label)}<output for="control-${key}"></output></label>
    <input id="control-${key}" type="range" min="${min}" max="${max}" value="${start}"><button class="textLink">Reset example</button></figure>
    <details class="lpMath"><summary>Work through the numbers</summary><p>${esc(setup)}</p><p>${esc(proof)}</p><p>${esc(limit)}</p></details>
    <small>${esc(refs)}</small><a class="textLink" href="${related(id)}">${esc(byId.get(id))} →</a></section>`
 }).join('')}</article></div><script src="book-lab.js" defer></script>`)
 put('book-lab.js',read('book-lab.js'))
 return id=>{
  const matching=books.flatMap(([slug,short,,,,rows])=>rows.filter(row=>row.lesson===id).map(r=>`<a class="textLink" href="reading.html#${slug}-${r.chapter}">${short} · Chapter ${r.chapter} ↗</a>`))
  const compare=comparisons.find(c=>c[1]===id)
  if(compare)matching.push(`<a class="textLink" href="book-lab.html#${compare[0]}">Compare the models ↗</a>`)
  return matching.length?`<div class="bookRoute">${matching.join('')}</div>`:''
 }
}
