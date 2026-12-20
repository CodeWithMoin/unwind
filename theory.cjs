// A connected reading path into the worked arguments in the lessons.
module.exports=({groups,proofs,pageFor,link,esc,fmt,search})=>{
 let no=0
 const contents=groups.map((g,i)=>`<details class="proofGroup" ${i===0?'open':''}><summary>${fmt(i+1)} · ${esc(g.title)}</summary>${g.lessons.map(l=>{
  const [title]=proofs[l.id]
  return `<a href="learn-${l.id}.html#derive"><small>${fmt(++no)} · ${esc(l.title)}</small>${esc(title)} →</a>`
 }).join('')}</details>`).join('')
 pageFor('theory','Machine learning theory and worked derivations','Study empirical risk, generalization, assumptions and step-by-step mathematical arguments across the classical ML course.',`
 <div class="lessonGrid">
 <aside class="lpMenu"><a class="backCourse" href="course.html">← Learning plan</a>
 <nav aria-label="Theory guide" class="theoryNav"><a href="#risk">1. Learning from examples</a><a href="#gap">2. Generalization</a><a href="#bound">3. Prove the bound</a><a href="#arguments">All ${no} worked arguments</a></nav></aside>
 <article class="lecture theoryGuide">
 <div class="folio">Foundations · Learning theory</div>
 <h1>Why should a model work tomorrow?</h1>
 <p class="leadText">You tried 100 rules for predicting bike shortages. One got every morning right. How much would you trust it on a new day?</p>
 <div class="bookRoute"><a href="#arguments" class="textLink">Browse ${no} worked arguments ↓</a><a class="textLink" href="reading.html">Reading guide ↗</a><a class="textLink" href="book-lab.html">Compare the books ↗</a></div>
 <section id="risk"><h2>What does it mean to learn?</h2>
 <p>A rule uses facts you know now to predict an outcome you’ll see later. Suppose the rule predicts a shortage whenever fewer than five bikes are left at 8 am. On four mornings it predicts yes, yes, no, no. The actual answers are yes, no, no, no.</p>
 <div class="riskRows"><div>Monday<b>0</b></div><div>Tuesday<b>1</b></div><div>Wednesday<b>0</b></div><div>Thursday<b>0</b></div></div>
 <p>Charge one point for each mistake and zero for a correct answer. This is <strong>zero-one loss</strong>. The average on these mornings is 1 ÷ 4, or 25%. Call this the <strong>empirical risk</strong>. Choosing a rule with the lowest observed average loss is empirical risk minimization, or ERM.</p>
 <details class="lpMath"><summary>Translate the symbols</summary>
 <p><b>x</b> holds the facts available at prediction time. <b>y</b> is the true answer. <b>h(x)</b> is the answer from a candidate rule h. The symbol <b>ℓ</b> names our loss function.</p>
 <p><b>R̂(h) = (1/n) Σᵢ ℓ(h(xᵢ), yᵢ)</b><br>The hat means an estimate. Σ tells us to add up the losses, one for each of n examples.</p>
 <p><b>R(h) = E[ℓ(h(X), Y)]</b><br>The population risk averages over new draws from the target distribution. E means expectation. We rarely know this distribution exactly.</p>
 <p><b>ĥ ∈ arg minₕ R̂(h)</b><br>Pick a rule that minimizes the observed risk. Several rules can tie. Restricting the candidate set changes which solutions are possible.</p></details>
 </section>
 <section id="gap"><h2>How far off could the estimate be?</h2>
 <p>Trying more rules gives you more chances to find one that got lucky. Collecting more independent examples helps separate luck from a repeatable pattern.</p>
 <figure id="riskDemo"><figcaption>Generalization gap · 95% confidence</figcaption>
 <p id="riskResult" role="status"></p><div class="riskBar" aria-hidden="true"><i></i></div>
 <small>The bar shows the upper bound on the absolute gap, from 0 to 100 percentage points.</small>
 <label>Independent examples <output for="nRisk" id="nVal"></output><input id="nRisk" type="range" min="10" max="2000" step="10" value="100"></label>
 <label>Candidate rules <output for="mRisk" id="mVal"></output><input id="mRisk" type="range" min="0" max="6" step="1" value="2"></label>
 <button class="textLink" id="resetRisk">Reset example</button></figure>
 <p>Start with 100 examples. Increase the number of rules from 100 to 10,000. The guarantee gets weaker even though we haven’t seen a single prediction. Now quadruple the examples. What happens to the bound?</p>
 <details class="lpMath"><summary>Check your prediction</summary><p>At 100 examples, the bound grows from 20.36 to 25.40 percentage points. At 400 examples and 10,000 rules it falls to 12.70 points. For a fixed set of rules, multiplying the sample size by four halves the uncapped bound.</p></details>
 <p>This is a conservative guarantee. It gives no estimate of how often your trained model actually makes mistakes. To measure that, use an <a href="learn-split-without-leakage.html">independent test set</a>.</p>
 </section>
 <section id="bound"><h2>Where does the bound come from?</h2>
 <p>Suppose the n examples are independent draws from one distribution. Fix a set of M possible rules before seeing these data. Every loss is between zero and one. Let ε be the size of a gap we want to control.</p>
 <ol class="how">
 <li><b>One rule.</b> For one fixed rule h, Hoeffding’s inequality gives P(|R̂(h) − R(h)| ≥ ε) ≤ 2 exp(−2nε²). There are two tails because the sample can make a rule look better or worse.</li>
 <li><b>All rules.</b> The chance that at least one rule misses by that much is at most the sum of those probabilities. This union bound gives 2M exp(−2nε²). The rules can make correlated mistakes.</li>
 <li><b>Choose a failure probability.</b> Set the bound equal to δ = 0.05. Take natural logs, rearrange and take the positive square root to get ε = √[ln(2M/δ)/(2n)]. Cap at one because the loss is bounded.</li>
 <li><b>Choose after looking.</b> With probability at least 1 − δ over the sample, every rule in that set has gap at most ε. That includes the one you picked after comparing their scores.</li>
 </ol>
 <details class="lpMath"><summary>Go deeper · Excess risk of ERM</summary>
 <p>Let h* minimize population risk in the fixed set and ĥ minimize sample risk. On the event above,</p>
 <p><strong>R(ĥ) ≤ R̂(ĥ) + ε ≤ R̂(h*) + ε ≤ R(h*) + 2ε.</strong></p>
 <p>The first and last inequalities use the simultaneous guarantee. The middle one uses how we picked ĥ. The result compares our choice with the best rule in the set. Even the best rule there might be poor.</p></details>
 <h3>Where the argument breaks</h3>
 <p>A thousand duplicated rows do not give a thousand independent draws. Seasonal changes can make tomorrow’s distribution different. Counting only the winning rule after a long model search misses the selection step. For continuously varying weights the finite count argument needs a different measure of complexity.</p>
 <details class="lpMath"><summary>Interview check · Can M be one?</summary><p>Yes, if a single model is frozen before seeing an independent test sample. The relevant n is then the size of that sample. Selecting a threshold after reading its scores turns the test into a selection set. Evaluate the final choice on fresh examples.</p></details>
 <p class="theoryRef">Further reading · <a href="https://cs229.stanford.edu/midterm_review.pdf#page=7">Stanford CS229 on empirical risk minimization (PDF)</a></p></section>
 <section id="arguments"><h2>Work through a result</h2>
 <p>Choose a question to open the reasoning in its lesson. Try to explain the next step before revealing it.</p>${contents}</section>
 ${link('course.html','Return to your plan','primary')}</article></div>`)
 search('Learning theory and generalization','Why should a model work on new data? Work through the bound and its assumptions.','theory.html','population empirical risk minimization ERM Hoeffding inequality union bound concentration sample complexity generalization gap','Theory')
 search('Worked derivations','Find the mathematical argument behind each lesson.','theory.html#arguments','whiteboard proofs assumptions derivations theory','Theory')
}
