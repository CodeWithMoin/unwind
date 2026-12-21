module.exports=function reference({read,put,ids,names,terms,issues,search,ic,page,cta,esc}){
 const examples=require('./glossary-tools.cjs')
 const common=`<style>
 .ref{max-width:1100px;margin-block:clamp(32px,6vw,84px) 90px}
 .ref .eyebrow{font:500 11px/1.5 ui-monospace,Menlo,monospace;letter-spacing:.1em;color:#b63920}
 .ref .lead>p,.ref .lead>article>p{max-width:58ch;line-height:1.55;font-size:clamp(17px,1.6vw,20px);color:#616158;letter-spacing:-.015em;text-wrap:pretty}
 .ref .lead h1{font:400 clamp(40px,4.8vw,68px)/1.06 Georgia,serif;letter-spacing:-.035em;color:#23241f;margin-block:11px 16px}
 .refgrid{display:grid;grid-template-columns:clamp(185px,21vw,238px) minmax(0,1fr);gap:clamp(30px,6vw,86px);align-items:start;margin-top:44px}
 .refmenu{position:sticky;top:99px;display:grid;gap:2px}
 .refmenu .eyebrow{padding:0 13px 10px;color:var(--dim)}
 .refmenu a,.refmenu button{display:flex;align-items:center;gap:12px;color:#44453d;font-size:14px;text-align:left;padding:11px 13px;letter-spacing:-.01em;line-height:1.35;border-radius:4px}
 .refmenu button{justify-content:space-between}
 .refmenu a:hover,.refmenu button:hover{background:#efede5;color:#23241f}
 .refmenu [aria-pressed=true],.refmenu [aria-current]{background:#f0e8df;color:#b63920;font-weight:570}
 .refmenu small{color:var(--dim);font:400 12px/1.45 ui-monospace,Menlo,monospace;font-variant-numeric:tabular-nums}
 .ref .lead{position:relative}
 .refmain{min-width:0}
 .ref .trail .action{border-radius:5px}
 .refrow .trail a.action.primary{background:#b63920;color:#fffef9;border-color:#b63920}
 .refrow .trail a.action.primary:hover{background:#972e1a}
 .refrow :is(a.textLink,a:not(.action)):hover,.reftools button:hover{color:#b63920}
 .refrow summary:focus-visible{outline-offset:2px}
 .refsearch{display:flex;gap:12px;align-items:center;border:1px solid #c7c2b6;border-radius:6px;padding:5px 12px 5px 17px;background:#fffef9;color:#616158}
 .refsearch:focus-within{border-color:var(--ice);outline:1px solid var(--ice);background:#fffef9}
 .refsearch input{flex:1;min-width:0;width:100%;color:#23241f;appearance:none;padding:10px 0;border:0;outline:0;background:transparent;font-size:16px}
 .refsearch input::-webkit-search-cancel-button{appearance:none}
 .refsearch input::placeholder{color:#6b6b60}
 .refsearch button{display:grid;place-items:center;width:33px;height:33px;border-radius:4px;background:#efede4;color:#23241f}
 .refsearch button .iconSvg{width:17px}
 .reftools{display:flex;align-items:center;justify-content:space-between;font:12px/1.5 ui-monospace,Menlo,monospace;color:#616158;gap:16px;margin:15px 1px 21px;min-height:23px}
 .refempty{padding:30px 0;color:#616158}
 .refrow{border-top:1px solid var(--hair);scroll-margin-top:15px}
 .refrow summary{font:400 clamp(21px,1.9vw,26px)/1.24 Georgia,serif;color:#23241f;letter-spacing:-.018em;cursor:pointer;display:flex;align-items:center;justify-content:space-between;padding:19px 0 22px;gap:18px;list-style:none}
 .refrow summary::-webkit-details-marker{display:none}
 .refrow small{display:block;font:500 11px/1.45 ui-monospace,Menlo,monospace;color:#b63920;text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px}
 .refrow summary .iconSvg{box-sizing:content-box;border-radius:4px;background:transparent;color:#616158;padding:7px;width:17px;height:17px;transition:transform .24s}
 .refrow summary:hover .iconSvg,.refrow[open] summary .iconSvg{background:#efe8de;color:#b63920}
 .refrow[open] summary .iconSvg{transform:rotate(-180deg)}
 .refrow[open] summary{padding-bottom:13px}
 .refrow:target{border-color:#b63920}
 .refrow p{color:#45463e;line-height:1.59;margin-bottom:14px;max-width:69ch;text-wrap:pretty}
 .refrow p strong{font-weight:570;color:#23241f}
 .refrow .trail{padding:5px 0 26px;gap:18px}
 .refrow .textLink,.reftools button{font-size:14px;color:var(--ice)}
 .refrow .textLink:hover,.reftools button:hover{text-decoration:underline}
 .refterm{padding:21px 0;display:grid;grid-template-columns:minmax(145px,30%) 1fr;gap:20px}
 .refterm h2{font:400 clamp(21px,1.9vw,25px)/1.22 Georgia,serif;color:#23241f;letter-spacing:-.018em;overflow-wrap:anywhere}
 .refterm p{margin:0 0 7px}
 .refterm a{color:var(--ice);font-size:13px;display:inline-flex;align-items:center;gap:6px}
 .refterm a .iconSvg{width:15px;height:15px}
 .refterm:target h2{color:var(--ice)}
 .refguide{max-width:740px;margin:0;font-size:clamp(16px,1.35vw,18px);line-height:1.7}
 .refguide h2{font:400 clamp(28px,3vw,37px)/1.16 Georgia,serif;color:#23241f;letter-spacing:-.02em;margin-top:54px;scroll-margin-top:20px}
 .refguide h2:first-child{margin-top:0}
 .refguide .trail{margin-top:35px}
 .refindex a{padding-block:14px}
 @media(max-width:800px),(max-height:670px){
 .refgrid{display:block;margin-top:27px}
 .refmenu{position:static;display:flex;flex-wrap:wrap;gap:7px;margin-bottom:22px}
 .refmenu .eyebrow{display:none}
 .refmenu a,.refmenu button{border-radius:4px;font-size:13px;padding:9px 13px;gap:8px;border:1px solid var(--hair)}
 .refmenu [aria-pressed=true]{border-color:#c8aa97}
 .refmenu small{display:none}
 .refmenu:not(.refindex){overflow:auto;flex-wrap:nowrap;scrollbar-width:thin;padding:5px 4px 12px;margin:-5px -4px 8px}
 .refmenu button{flex:none}
 }
 @media(max-width:540px){.refterm{display:block}.refterm h2{margin-bottom:7px}.refrow p{font-size:15px}.ref .lead h1{font-size:38px}.refrow .trail{gap:15px}.refrow summary{padding:17px 0}.refrow summary .iconSvg{width:16px;height:16px;padding:6px}.refsearch{padding-left:12px;gap:8px}.refterm a{padding-block:5px}}
 </style>`
 const chapters=[
 ['data','Prepare the data','Choose useful features, identify the target and set a baseline.','features clean missing duplicate records prediction data preprocessing'],
 ['splits','Split the examples','Separate training, validation and testing. Compare folds in time order.','cross validation kfold holdout training train test split evaluation leakage future time series'],
 ['loss','Measure a mistake','Compare MAE and RMSE for three rules on the same ten cars.','loss errors residual mean squared absolute mileage'],
 ['bias','Bias and variance','Compare 19 fits and test one rule on untouched cars.','underfitting overfitting bias variance tradeoff'],
 ['metrics','Pick the right score','Compare accuracy, precision and recall as you change the shortlist.','metrics precision recall imbalanced classification decision threshold']
 ]
 const primer=read('primer.html'),start=primer.indexOf('<h2')
 const intro=primer.slice(0,start),content=primer.slice(start)
 const first='How to tell if a model works'
 put('primer.js',read('primer.js').replace('PRIMER_CARS',read('auto-guide.json').trim()).replace('PRIMER_FITS',read('primer-auto.json').trim()))
 const pitch='Predict mileage from horsepower using ISL’s Auto data. Compare training, validation and test error, then see how a cutoff changes precision and recall.'
 search(first,pitch,'primer.html','start here foundations beginner machine learning guide roadmap','Start here')
 chapters.forEach(([id,title,sub,keys])=>search(title,sub,'primer.html#'+id,keys,'Foundations'))
 page('primer',first,pitch,`<div class="wrap ref autoStart">
 <div class="lead"><div class="eyebrow">Start here · Foundations</div>${intro}</div>
 <div class="refgrid"><nav class="refmenu refindex" aria-label="On this page"><div class="eyebrow">On this page</div>
 ${chapters.map(([id,title],i)=>`<a href="#${id}"><small>0${i+1}</small>${title}</a>`).join('')}</nav>
 <article class="read refguide">${content}<div class="trail">${cta('regression.html#guide-1','Fit the same cars','primary')}${cta('learn-frame-the-problem.html','Start the course')}</div></article></div>
 </div><script>
 (()=>{
 const links=Array.from(document.querySelectorAll('.refindex a')),chapters=links.map(a=>document.getElementById(a.hash.slice(1)))
 function mark(){
 let n=0
 chapters.forEach((el,i)=>{if(el.getBoundingClientRect().top<innerHeight*.35)n=i})
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)n=links.length-1
 links.forEach((a,i)=>{if(i===n)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 }
 mark();window.addEventListener('scroll',mark,{passive:true});window.addEventListener('resize',mark)
 // A reload can restore an offset from before the diagrams had their height.
 // Respect Back and Forward, which should restore the original reading position.
 const hash=location.hash,arrival=chapters.find(el=>'#'+el.id===hash)
 if(arrival&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
  addEventListener('pageshow',e=>{
   if(!e.persisted)requestAnimationFrame(()=>{
    if(location.hash===hash&&!document.querySelector('dialog[open]'))arrival.scrollIntoView({block:'start',behavior:'instant'})
    mark()
   })
  },{once:true})
 }
 })()
 </script>`,common+'<style>'+read('primer.css')+'</style><script defer src="models.js"></script><script defer src="primer.js"></script>')
 const finder=`<script>
 (()=>{
 const el=id=>document.getElementById(id),query=el('refquery'),clear=el('refclear'),reset=el('refreset')
 const buttons=Array.from(document.querySelectorAll('[data-filter]')),rows=Array.from(document.querySelectorAll('.refrow'))
 const tokenize=${require('./find.cjs').tokenize.toString()}
 const keys=rows.map(r=>tokenize(r.textContent+' '+r.dataset.keys+' '+r.id))
 let group=''
 function apply(){
 const q=tokenize(query.value)
 const textMatches=keys.map(k=>q.every(t=>k.some(word=>word.startsWith(t))))
 let total=0
 rows.forEach((r,i)=>{r.hidden=!textMatches[i]||!!group&&r.dataset.group!==group;if(!r.hidden)total++})
 buttons.forEach(b=>{
 b.setAttribute('aria-pressed',String(b.dataset.filter===group))
 b.querySelector('small').textContent=rows.filter((r,i)=>textMatches[i]&&(!b.dataset.filter||r.dataset.group===b.dataset.filter)).length
 })
 clear.hidden=!query.value;reset.hidden=!group&&!query.value
 el('refcount').textContent=total+' '+(total===1?el('refcount').dataset.one:el('refcount').dataset.many)
 el('refempty').hidden=total!==0
 }
 query.oninput=apply
 query.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();clear.click()}}
 clear.onclick=()=>{query.value='';apply();query.focus()}
 reset.onclick=()=>{group='';clear.click();buttons[0].scrollIntoView({block:'nearest',inline:'nearest'})}
 buttons.forEach(b=>b.onclick=()=>{
 group=b.dataset.filter;apply()
 const bar=query.parentElement
 if(bar.getBoundingClientRect().top<document.getElementById('mast').offsetHeight)bar.scrollIntoView({block:'start'})
 })
 function link(){
 const row=el(location.hash.slice(1))
 if(!row||!row.classList.contains('refrow'))return
 if(row.hidden){query.value='';group='';apply()}
 if(row.tagName==='DETAILS')row.open=true
 requestAnimationFrame(()=>row.scrollIntoView({block:'start'}))
 }
 apply();link()
 window.addEventListener('hashchange',link)
 window.addEventListener('pageshow',()=>{apply();if(location.hash)link()})
 document.addEventListener('click',e=>{const a=e.target.closest('#hits a');if(a&&a.href===location.href)link()})
 })()
 </script>`
 function referencePage(id,title,subtitle,items){
 const debug=id==='debug',one=debug?'problem':'term'
 const groups=['validation',...ids.filter(v=>v!=='validation'),'primer'].filter(g=>items.some(r=>r.id===g))
 const label=g=>names[g]||(g==='primer'?'Foundations':'All topics')
 const controls=['',...groups].map(g=>`<button data-filter="${g}" aria-pressed="${!g}">${label(g)}<small aria-hidden="true"></small></button>`).join('')
 const placeholder=debug?'Search problems or methods':'Find a term or definition'
 const content=`<div class="wrap ref">
 <div class="lead"><div class="eyebrow">${debug?'Troubleshoot':'Glossary'}</div><h1>${title}</h1><p>${subtitle}</p></div>
 <div class="refgrid">
 <nav class="refmenu" aria-label="Filter by topic"><div class="eyebrow">Topic</div>${controls}</nav>
 <div class="refmain">
 <div class="refsearch" role="search">${ic('search')}<input id="refquery" type="text" inputmode="search" autocomplete="off" placeholder="${placeholder}" aria-label="${placeholder}"><button id="refclear" aria-label="Clear search" hidden>${ic('close')}</button></div>
 <div class="reftools"><span id="refcount" data-one="${one}" data-many="${one}s" role="status">${items.length} ${one}s</span><button id="refreset" hidden>Clear filters</button></div>
 <div class="refempty" id="refempty" hidden>Nothing matches these filters. Try a single word like “accuracy” or choose All topics.</div>
 ${items.map(item=>item.html).join('\n')}
 </div></div></div>${finder}${debug?'':examples.script}`
 const tag=debug?'Troubleshoot machine learning models':'Machine learning glossary'
 page(id,tag,subtitle,content,common+(debug?'':'<style>'+read('glossary-tools.css')+'</style>'))
 search(tag,subtitle,id+'.html',debug?'debug debugging errors diagnose symptoms fix problems model':'dictionary definitions words meanings terminology terms','Reference')
 }
 const problems=[
 ['leakage','validation','Data leakage','My model looks perfect until I use it.','A training feature may reveal the answer or arrive after the decision. A crack report, for example, only exists once a gem has been inspected.','Take the report away. Train using only measurements you would know before inspection.','List when every input becomes available. Repeat the test on fresh examples using only those available at prediction time.','A lower score may be a more faithful estimate of future performance.','perfect accuracy high validation performance bad production train test split future labels cheating','validation.html#leakage'],
 ['imbalance','validation','Class imbalance','I get 95% accuracy but miss every rare case.','When only one gem in twenty has a crack, calling every gem good gives 95% accuracy and zero recall for cracks.','Turn on detection, then lower the number of votes required to raise an alarm.','Count missed cracks and false alarms separately. Choose a rule on validation examples, lock it and check it on the final test.','Catching more cracks can send more good gems for inspection.','classification only predicting one class always predicts same class all negative zero recall high accuracy low recall bad precision low f1 minority class rare positives too many mistakes false negative imbalanced data','validation.html#imbalance'],
 ['scaling','validation','Feature scaling','Changing units changes my predictions.','The same measurement can look a thousand times larger in different units. It can dominate a distance calculation and change which examples count as neighbors.','Change the cloudiness scale in the gem lab. Switch to standard units and try the same change.','The same examples should now keep their neighbors. Learn scale factors from the training subset alone.','Equalizing units does not tell you which features are useful. Check that irrelevant measurements are not adding noise.','normalization standardization standardize distance k nearest neighbors knn scaling features units','validation.html#scaling']
 ]
 const keywords={
 linear:'linear regression line underfitting high bias bad fit residuals too many mistakes',
 polynomial:'poly overfit overfitting high variance wiggles edges noise',
 ridge:'ridge regularization shrinkage underfit underfitting',
 lasso:'lasso coefficient zero feature selection sparse weights',
 logistic:'logistic poor classification low accuracy non linear rings underfitting',
 knn:'knn nearest neighbor jagged noisy boundary isolated vote overfitting',
 svm:'svm rbf kernel gamma cost overfit complex margin',
 bayes:'gaussian naive bayes overconfident predictions wrong probability calibration',
 cart:'cart decision tree overfitting deep high variance poor generalization training accuracy low test',
 forest:'random forest plateau low accuracy underfit bias not improving',
 boosting:'gradient boosting overfit too many trees learning rate validation error rising',
 kmeans:'k means cluster wrong groups circles moons curved',
 dbscan:'dbscan density radius epsilon merged cluster gray noise points',
 hierarchical:'agglomerative cluster outlier singleton groups average linkage',
 pca:'pca principal component analysis projection information loss low explained variance overlap',
 descent:'gradient descent loss bounces oscillates diverges stuck unstable training step'
 }
 for(const a of issues)problems.push([a.m,a.id,a.name,a.symptom,a.why,a.try,a.check,a.tradeoff,keywords[a.m]||'',a.id+'.html#fix-'+a.m])
 problems.push(
 ['network','learning','Neural networks','The line stays straight even after training.','With zero hidden layers, the network can only draw a straight boundary. More training cannot make it follow a spiral.','Pick Spiral, set noise to 9% and use a learning rate of 0.012. Compare zero and three hidden layers at epoch 136.','On this split the straight model gets 57.4% correct. The deeper model separates all 256 test dots. Increase the noise and check again.','Extra layers take more computation and can start fitting accidents in the sample.','neural network learning does not learn stuck loss accuracy epochs spiral linear nonlinear underfit','learning.html'],
 ['confidence','learning','Loss and accuracy','Loss falls but accuracy stays flat.','A correct prediction can grow more confident without changing its class. A lower loss can reflect that change.','On the default spiral, move the timeline from epoch 136 to 200. Watch training loss and test accuracy separately.','Check whether the prediction changes for a point near the border. Remember that the two scores here use different sets of dots.','More training can make wrong guesses more confident too. Check the loss on validation examples before extending a real training run.','loss decreasing accuracy same not improving training plateau stuck epochs','learning.html'],
 ['masked','attention','Transformer attention','Some words have no connection.','A causal mask excludes later positions. A long sentence can also run past this lab’s 12 text tokens, especially when a word splits into pieces.','Turn off the mask, shorten the sentence and select the query again.','Switch to Matrix. Check which positions are available in the selected row. A tiny weight can also round to zero.','Turning off the mask lets BERT see both directions. A model predicting the next token would need to block future answers.','attention masked tokens missing connections invisible truncated blocked sentence word','attention.html'],
 ['semantics','embeddings','Word embeddings','The closest dot has a lower similarity score.','The map compresses 100 coordinates into three. Two points at different depths may also overlap on screen.','Compare tennis with squash, then with badminton. Rotate the view and watch the numerical score.','Badminton scores 0.774 against tennis, ahead of squash at 0.636, even though squash is closer in this 3D projection.','Use the map to explore neighborhoods. Use the original vectors to rank matches.','embedding projection t-sne word distance wrong similarity cosine nearest neighbor 3d','embeddings.html'],
 ['meanings','embeddings','Word meanings','My search finds the wrong meaning of a word.','A fixed vector combines the different ways a word was used. A missing word may also lie outside the 6,000 words selected for this lab.','Look up apple. Compare the neighbors with what you would expect in a recipe and in a computer shop.','Microsoft scores 0.745 here. Try a more specific word or compare sentences in the attention lab.','A context-sensitive model can distinguish local clues but needs a sentence and more computation.','embedding missing word unknown vocabulary oov different meanings context ambiguity polysemy','embeddings.html']
 )
 problems.push(
 ['predictions-too-low','regression','Signed errors','My predictions are consistently too low.',
  'A model can miss in one direction even with a modest average error. Compute each residual as actual minus prediction. Positive values mean you predicted too little.',
  'Use Direction and guess 17 mpg. For three cars at 18, 19 and 22 mpg, the residuals are +1, +2 and +5. Their average is +2.67 mpg. Try 19.7 instead.',
  'The mean residual nearly vanishes, though every guess still misses. On held-out rows, compare both the mean residual and MAE by time period and group. Check target units and any inverse transformation first.',
  'An offset estimated on validation data can fix a stable shift. It can also hide a missing feature or harm another group. Confirm on fresh examples before using it.',
  'predicted values all low high consistently underpredict overpredict predictions underestimate overestimate too low systematic bias offset calibration regression residuals','learn-regression-metrics.html'],
 ['high-rmse','regression','Root mean squared error','My regression RMSE looks high.',
  'One large miss can dominate the root mean squared error. Check the target units, then compare with a simple baseline scored on the same unseen examples.',
  'In Size, predict 19 mpg. One car contributes 9 of the 10 squared units. Change the guess to 19.7 and see how the two scores move.',
  'RMSE falls from 1.83 to 1.70 mpg. MAE rises from 1.33 to 1.57. Inspect the biggest residuals for data errors. If only the test score is poor, compare the training and test populations.',
  'MAE gives extreme misses less influence. Prefer RMSE when a few large errors are particularly harmful. Keep valid extreme cases in your evaluation.',
  'rmse regression error high outliers large mistakes bad predictions loss root mean squared error mae','learn-regression-metrics.html'],
 ['k-means-starts','clustering','K-means initialization','My clusters change each time I run K-means.',
  'A different starting pair can lead to a different final grouping, even when both runs stop moving. First check that the same samples are together. Group numbers alone can swap.',
  'On the eight NCI60 samples, compare the last step for starts 1 & 2 and 1 & 8. The number of groups stays at two.',
  'The first fit costs 217.8 in squared distance, the second 1,246.5. For a fixed K and scaling, run multiple starts and keep the lowest cost. Record the seed and number of starts to reproduce the fit.',
  'A fixed seed repeats a result. It cannot guarantee a good grouping. Check stability on resampled data and whether the groups serve your intended use.',
  'k means random seeds clusters changing every time different results initialization local minima random_state n_init kmeans','learn-k-means.html'],
 ['cluster-count','clustering','Choosing K','How many clusters should I use?',
  'Adding centers can reduce the best possible training cost all the way to zero. That alone does not tell you that the groups are useful.',
  'Change Centers from two to three to four. On these dots a fourth center splits a cloud. Cost falls from 5.21 to 4.54, but silhouette falls from 0.76 to 0.60. Each fit uses one fixed start and ten updates.',
  'Try several starts for each K. Look for an elbow where adding a center saves little squared distance. For each point, compare its average distance to its own group with the smallest average distance to another group. A good separation gives a positive silhouette score.',
  'Silhouette favors compact groups. Compare with a density method for curved shapes. Check stability, group sizes and whether a new group would change a decision.',
  'k means kmeans choose number of clusters best optimal groups elbow method silhouette score','clustering.html#guide-1'],
 ['decision-cutoff','classification','Decision threshold','My classifier raises too many false alarms.',
  'A low cutoff can flag many real cases and many harmless ones. The classifier still gives the same score to each dot when you move the cutoff.',
  'Set the B cutoff to 0.10. On these 96 validation dots, every B is caught but 31 A dots trigger false alarms. At 0.50 only two false alarms remain. At 0.90 all the false alarms are gone but 31 B dots slip through.',
  'Give each type of mistake a cost. Multiply each count by its cost and add the two totals. Choose the lowest-cost cutoff that meets your recall and review limits on representative validation data. Check once on fresh test data.',
  'A higher cutoff can miss urgent cases. Check how often B occurs in production and how well scores match observed rates before treating scores as probabilities.',
  'too many alerts false positives false alarms classifier decision threshold adjust cutoff recall missed cases','classification.html#guide-1'],
 ['high-leverage','regression','Leverage and influence','One point changes my regression line.',
  'A car far from the average horsepower can pull the line at its end. That potential is called leverage. How much the line actually moves also depends on how far the car sits from the old line.',
  'Switch between 114 and 173 hp. Increase fuel economy by 1 mpg. The refitted prediction at that car moves by 0.09 mpg at 114 hp and 0.26 mpg at 173 hp. Now set 173 hp and 10 mpg. The new dot sits close to the old line and barely moves it.',
  'Check units and the original record. Fit with and without that row. Compare slopes and predictions for the same customers or cars. In multiple regression, unusual combinations of inputs can also give high leverage.',
  'Dropping a valid extreme case can make the model less useful at the edge. Collect more examples there and report how sensitive the fit is.',
  'influential points outlier high leverage one point changes regression line slope','regression.html#guide-2'],
 ['extrapolation','regression','Extrapolation','My model fails outside the training range.',
  'The ten training cars span 65 to 170 hp. The curve can follow them closely and still bend the wrong way at 49 hp. Predicting beyond the observed range is called extrapolation.',
  'Compare Curve with Line at 49 hp. The curve misses by 12.37 mpg and the line by 2.81. Now select 100 hp. Both miss badly even inside the range.',
  'Compare errors inside and outside the training range. For the nine test cars inside, the line still has lower RMSE, 5.15 versus 6.05 mpg. So extrapolation alone cannot explain the gap. With only one car outside, we cannot estimate typical error there reliably.',
  'Flag unfamiliar inputs and gather examples before extending coverage. A simpler model can be steadier but can miss real bends. Choose on validation data before the final test.',
  'extrapolation polynomial predictions outside training range unseen values poor predictions beyond data','regression.html#guide-4']
 )
 const problemRows=problems.map(([key,id,model,symptom,why,action,check,tradeoff,extra,href])=>{
 const title=symptom.replace(/\.$/,'')
 const aliases=require('./find.cjs').topics['debug.html#'+key]||[]
 const keywords=[model,id,names[id],extra,'fail',...aliases].join(' ')
 search(title,why,'debug.html#'+key,keywords+' '+action,'Troubleshoot · '+model)
 const classical=href.includes('#fix-')
 return {id,html:`<details class="refrow" id="${key}" data-group="${id}" data-keys="${esc(keywords)}"><summary><span><small>${esc(model)}</small>${esc(title)}</span>${ic('down')}</summary>
 <p>${esc(why)}</p><p><strong>Try this.</strong> ${esc(action)}</p><p><strong>Check the result.</strong> ${esc(check)}</p><p><strong>Trade-off.</strong> ${esc(tradeoff)}</p>
 <div class="trail">${cta(href,classical?'Reproduce and fix':href.startsWith('learn-')?'Try the example':'Open the lab','tiny primary')}${classical?'<a class="textLink" href="'+id+'.html#read-'+key+'">Read the method</a>':key==='meanings'?'<a href="attention.html" class="textLink">Try attention</a>':''}</div></details>`}
 })
 referencePage('debug','What went wrong?','Find the problem you see. Open a diagnosis, test a change in the lab and check whether it helped.',problemRows)

 const moreTerms=[
 ['Residual sum of squares','Square each observed value’s gap from its prediction and add the squares. Least squares chooses the line with the smallest total. Divide RSS by the number of rows to get MSE.','regression','guide-4'],
 ['Specificity','Among the actual negatives, the fraction correctly left alone. Its complement is the false positive rate.','validation','imbalance'],
 ['False positive rate','Among all actual negatives, the fraction flagged by mistake. Precision uses a different denominator, the number flagged.','validation','imbalance'],
 ['Baseline','A simple rule that a new model should beat. For example, always predict the average demand seen during training.','primer','data'],
 ['Bias','A systematic error that persists across different training samples. In a neural unit, “bias” also means an adjustable offset added to a weighted sum.','primer','bias'],
 ['Bias and variance','Bias measures how far the average prediction misses the true pattern. Variance measures how much the predictions change when the training examples change.','primer','bias'],
 ['Cross-validation','Fit and check a model several times on different parts of the data. Keep future records out of earlier training rounds when time matters.','primer','splits'],
 ['Hyperparameter','A setting you choose before fitting, such as tree depth or number of neighbors. Compare settings using validation data.','primer','splits'],
 ['MAE','Mean absolute error. Ignore each miss’s sign and average the sizes. Missing by two and four gives an MAE of three.','primer','loss'],
 ['Supervised learning','Learning from examples paired with known answers, such as worker ages paired with observed pay.','primer','data'],
 ['Target','The quantity or class you want to predict. In Auto, use horsepower as an input and miles per gallon as the target.','primer','data'],
 ['Training set','The examples the model uses to learn its parameters. Keep a separate set to measure how well the resulting rule works.','primer','splits'],
 ['Accuracy','Correct predictions divided by all predictions. Getting 95 of 100 cases right can still mean missing all five rare cases.','validation','imbalance'],
 ['Class imbalance','A dataset where some labels appear far more often than others. Always guessing the common class can hide failures on rare examples.','validation','imbalance'],
 ['Confusion matrix','A table of actual and predicted classes. Read each cell to see which outcomes the model confuses.','validation','imbalance'],
 ['Data leakage','Using information the model would lack when making a real prediction, or letting test examples influence training decisions.','validation','leakage'],
 ['False negative','A real positive case the model misses, such as a cracked gem that passes the inspection.','validation','imbalance'],
 ['False positive','A false alarm, such as a good gem flagged as cracked.','validation','imbalance'],
 ['Feature scaling','Changing the units or range of inputs. This can stop one large numerical scale from dominating a distance calculation.','validation','scaling'],
 ['Log loss','A penalty based on the probability assigned to the correct class. It rises sharply for a confident wrong guess.','classification','read-logistic'],
 ['Logistic regression','A classifier that turns a weighted sum of measurements into an estimated probability with a sigmoid.','classification','read-logistic'],
 ['KNN','K-nearest neighbors uses labeled examples. For classification, K is the number of neighbors that vote. K-means groups unlabeled examples instead. Its K is the number of groups.','classification','read-knn'],
 ['Autoencoder','A neural network learns to reconstruct its input. A narrow middle layer can compress many features into a few numbers. For dimensionality reduction, start with PCA. Try a nonlinear autoencoder if you have enough examples and PCA misses curved patterns. Compare reconstruction on unseen data and check whether the features help your actual task.','pca','guide-1'],
 ['SVM','A support vector machine balances a wide gap between classes against violations of that gap. A linear SVM can suit many scaled features, such as word counts. Try a shallow decision tree when you need readable rules or sharp cutoffs. Compare both on the same validation folds.','classification','read-svm'],
 ['Gaussian naive Bayes','A classifier that models each measurement with a bell curve for each class and assumes the measurements are independent within each class.','classification','read-bayes'],
 ['Ridge regression','A regression method that charges extra for large squared weights. Increasing the penalty pulls the weights toward zero.','regression','read-ridge'],
 ['Lasso regression','A regression method that penalizes absolute weight sizes. Some terms can drop out entirely.','regression','read-lasso'],
 ['Decision tree','A sequence of questions about inputs. Follow one path to reach a prediction.','trees','read-cart'],
 ['Random forest','A collection of trees trained with random samples and feature choices. Their predictions are combined.','trees','read-forest'],
 ['Unsupervised learning','Looking for patterns without example answers. Grouping cell samples by their gene measurements is one example.','clustering'],
 ['DBSCAN','A clustering method that joins dense neighborhoods and can leave isolated points outside all groups.','clustering','read-dbscan'],
 ['K-means','Choose K groups. Assign each point to its nearest center, move each center to its group’s average and repeat. Different starting centers can lead to different answers.','clustering','read-kmeans'],
 ['Activation function','A rule applied to a unit’s weighted sum. A nonlinear rule such as tanh lets a network learn curved boundaries.','learning'],
 ['Adam','An optimizer that uses running averages of gradients and squared gradients to adjust the update for each parameter.','learning'],
 ['Backpropagation','Working backward through a network to calculate how each parameter affects the loss. An optimizer uses these results to update the parameters.','learning'],
 ['Decision boundary','The line or surface where a model changes its predicted class. In the spiral lab, the boundary marks a 50–50 prediction.','learning'],
 ['Epoch','One pass through all the training examples. The spiral lab uses one weight update per epoch.','learning'],
 ['Hidden layer','A set of units between the inputs and the final prediction. Each unit combines signals from the preceding layer.','learning'],
 ['Learning rate','A number controlling the size of a training update. A very small rate can slow learning, while a very large one can cause overshooting.','descent'],
 ['Loss','A numerical cost for mistakes. A model learns by adjusting parameters to reduce this cost on the training examples.','descent'],
 ['Parameter','A number the model learns, such as the slope or intercept of a line.','descent'],
 ['Attention','A way to gather information from several tokens by weighting and adding their value vectors.','attention'],
 ['Attention head','One set of learned transformations for queries, keys and values. Different heads can connect the same words in different ways.','attention'],
 ['Causal mask','A rule that blocks a query from using later positions in a sequence.','attention'],
 ['Key','A vector a token offers for comparison with a query. Their match helps determine the attention weight.','attention'],
 ['Query','A vector a position uses to score the available keys in an attention head.','attention'],
 ['Softmax','Turn scores into weights that sum to one. Exponentiate each score and divide by the sum of all the exponentials.','attention'],
 ['Temperature','A divisor applied to scores before softmax. Lower positive values concentrate weight on the largest scores.','attention'],
 ['Token','A piece of input text processed by a model. A word can split into several tokens.','attention'],
 ['Transformer','A network architecture that mixes information across positions with attention and processes each position with its own sequence of operations using shared weights.','attention'],
 ['Value','The information a source position contributes to an attention head. Each query collects a weighted sum of the available values.','attention'],
 ['Cosine similarity','The dot product of two nonzero vectors divided by the product of their lengths. Identical directions score one.','embeddings'],
 ['Dot product','Multiply matching entries in two vectors, then add the products. For (2, 3) and (4, 1), the result is 2 × 4 + 3 × 1 = 11.','embeddings'],
 ['Embedding','A learned list of numbers representing an item, such as a word. Nearby vectors can represent items used in similar contexts.','embeddings'],
 ['GloVe','A method that learns word vectors from counts of words occurring near one another in text.','embeddings'],
 ['t-SNE','A method that arranges high-dimensional examples in fewer dimensions, trying to preserve local neighborhoods. Distances between faraway groups can change.','embeddings'],
 ['Vector','An ordered list of numbers. The word map uses 100 numbers for each word, then projects them into three dimensions.','embeddings']
 ]
 const {topics:aliases}=require('./find.cjs')
 const seen=new Set()
 const glossary=require('./glossary-lessons.cjs')
 const rows=[...terms,...moreTerms,...glossary.terms].sort((a,b)=>a[0].localeCompare(b[0],'en')).flatMap(([term,def,id,anchor,href,action])=>{
 const key=glossary.keyFor(term)
 if(seen.has(key))return []
 seen.add(key)
 const topic=names[id]||'Foundations',link=href||id+'.html'+(anchor?'#'+anchor:'')
 search(term,def,'glossary.html#'+key,topic+' '+key,'Glossary')
 return [{id,html:`<section class="refrow refterm" id="${key}" data-group="${id}" data-keys="${esc([topic,...(aliases['glossary.html#'+key]||[])].join(' '))}"><h2>${esc(term)}</h2><div><p>${esc(def)}</p>${examples.preview(key)}<a href="${link}">${esc(action||topic)} ${ic('arrow')}</a></div></section>`}]
 })
 referencePage('glossary','Machine learning terms','Look up a word, then see how it works in an experiment or a worked example.',rows)
}
