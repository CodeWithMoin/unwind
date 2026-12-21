module.exports=({studyPlan,ids,subs,names,ic,page,read,put,cta,article,search})=>{
 const fs=require('fs')
 const art=fs.readdirSync('posters')
 art.forEach(f=>put(f,fs.readFileSync('posters/'+f)))
 const labels=['Fit a line or a curve','Minimize prediction error','Predict a class','Combine simple rules','Evaluate a model','Discover groups','Reduce dimensions','Learn nonlinear patterns','Understand a sentence','Compare words']
 const cards=ids.map((id,i)=>`<article class="tile" data-tag="${i<7?'classic':'neural'}" data-key="${id}">
 <a href="${id}.html#guide" class="lablink"><div class="preview"><img src="${art.find(f=>f.startsWith(id+'.'))}" alt="" width="440" height="210" ${i>2?'loading="lazy"':''}></div>
 <div class="tilebody"><div class="kicker"><span>${String(i+1).padStart(2,'0')}</span> ${labels[i]}</div>
 <h3>${names[id]} ${ic('arrow')}</h3><p>${subs[id]}</p></div></a>
 <button class="bookmark" aria-label="Save ${names[id]}" aria-pressed="false" title="Save lab"><svg class="iconSvg" viewBox="0 0 24 24"><path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/></svg></button>
 </article>`).join('')
 page('index','Interactive machine learning labs and visual guides','Learn classical machine learning, neural networks, attention and word embeddings. Experiment with models and troubleshoot errors directly in your browser.',`
 <section class="hero"><div class="wrap splash"><div class="copy">
 <h1>How machines<br>learn<span>.</span></h1>
 <p>Learn classical machine learning from the ground up. Try a prediction, see how it works, then explain it in an interview.</p>
 <div class="trail">${cta('learn-'+studyPlan[0][0]+'.html','Start lesson 1','primary')}<a class="action" href="#library">Browse all labs ${ic('down')}</a></div>
 <a id="planLink" href="course.html">View learning plan · ${studyPlan.flat().length} lessons ${ic('arrow')}</a>
 </div>
 <div id="cosmos"><canvas id="stars" tabindex="0" aria-label="Rotating map of 6,000 words. Drag or use arrow keys to rotate. Press Enter to open the word explorer."></canvas>
 <div class="cosbar"><a href="embeddings.html"><span>Fig. 01</span> 6,000 words in 3D ${ic('arrow')}</a><button id="motion" aria-label="Pause rotation"></button></div></div></div></section>
 <div class="wrap practiceJump"><a href="isl.html">ISL companion ${ic('arrow')}</a><a href="interview.html">Mock interview ${ic('arrow')}</a><a href="design.html">System design ${ic('arrow')}</a><a href="coding.html">Coding practice ${ic('arrow')}</a><a href="case-study.html">Launch case study ${ic('arrow')}</a></div>
 <section id="library" class="wrap"><div class="sectiontitle"><h2>The experiments</h2>
 <div id="filters" role="group" aria-label="Filter labs"><button aria-pressed="true" data-show="all">All labs</button><button data-show="classic" aria-pressed="false">Classical ML</button><button data-show="neural" aria-pressed="false">Neural &amp; language</button><button aria-pressed="false" data-show="saved">Saved</button></div></div>
 <div class="lablist">${cards}</div>
 <div id="none" hidden>No saved labs yet. Select the bookmark on a lab to keep it here on this device.</div>
 <p id="notice" role="status"></p>
 </section><div class="wrap" id="paths"><h2>Find your next step</h2><div class="resources">
 <a href="primer.html"><h3>New to ML? ${ic('arrow')}</h3><p>Run a lemonade stand. Learn how data splits, loss and validation help you make a better guess.</p></a>
 <a href="debug.html"><h3>Diagnose a problem ${ic('arrow')}</h3><p>Trace a surprising score back to the cause. Compare fixes on the same examples.</p></a>
 <a href="glossary.html"><h3>Look up a term ${ic('arrow')}</h3><p>Find a short definition, then jump into the lab where the idea comes to life.</p></a>
 </div></div>
 <script src="cloud.js"></script><script src="sky.js"></script><script src="home.js"></script>`,'<link rel="stylesheet" href="home.css">')
 put('home.css',read('home.css'));put('home.js',read('home.js').replace('STUDY_PLAN',()=>JSON.stringify(studyPlan)))
 put('sky.js','const atlasWords='+read('words.json')+',atlasPoints='+read('xyz.json')+';')
 article('about','About Unwind and its data sources','How the labs run locally, how to read each visualization, and credits for the models.',`<h1>About Unwind</h1>
 <p>Learn a model by changing it. Start with a prediction, run the experiment and compare what happened. Each lab includes a deeper guide below the experiment.</p>
 <h2>What runs here?</h2>
 <p>The classical labs and spiral classifier fit real models to small synthetic datasets. The points are invented for teaching. The presets illustrate specific problems. Their scores are examples, not estimates of performance on your data.</p>
 <p>The validation lab has separate training, validation and final test batches. In other labs the displayed test split is reusable. If you choose a model by looking at those results, use a fresh final test before claiming it generalizes.</p>
 <p>The 3D map uses 6,000 selected words from Jeffrey Pennington, Richard Socher and Christopher Manning’s <a href="https://nlp.stanford.edu/projects/glove/">GloVe 6B</a> vectors, distributed under <a href="https://opendatacommons.org/licenses/pddl/1-0/">PDDL 1.0</a>. We used the 100-dimensional version from <a href="https://huggingface.co/datasets/SLU-CSCI4750/glove.6B.100d.txt">this data mirror</a>. The topic selection includes common words, names and terms near chosen examples. A t-SNE projection of normalized vectors positions the points. Color and size help show region, depth and selection. They do not represent certainty or frequency.</p>
 <p>The attention lab uses selected weights and vocabulary from <a href="https://huggingface.co/google/bert_uncased_L-2_H-128_A-2">Google BERT Tiny</a>, under the <a href="LICENSE.txt">Apache 2.0 license</a>. It uses a simplified tokenizer and shows up to twelve text tokens plus two markers. Both pretrained models may reflect biases in the text they learned from.</p>
 <p>Stories use captioned synthetic narration generated with <a href="https://huggingface.co/hexgrad/Kokoro-82M">Kokoro</a>. Charts and gallery previews come from the running experiments. Some transitions, like moving between a network’s input and learned coordinates, are illustrations.</p>
 <h2>On your device</h2><p>No account is required. Calculations happen in this browser. Your sentences stay here. Saved labs use this browser’s local storage when available. If storage is blocked, they last only until you leave this page. There are no third-party analytics or remote model calls. A web host may log requests including the page URLs.</p>
 <p>Press / to search. Press Escape to close search or exit a story. You can use the controls without sound. The map respects reduced motion. If a plot is unavailable, you can still read the guide below it.</p>
 ${cta('index.html#library','Browse the library')}`)
 search('About Unwind','Sources, model licenses and local storage.','about.html','privacy credits attribution data sources offline','Reference')
}
