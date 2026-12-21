// A connected reading path into the worked arguments in the lessons.
module.exports=({groups,proofs,pageFor,link,esc,fmt,search})=>{
 // Counts by yesterday's sign, columns [days, observed Up]. See qa/market-risk.py.
 const market=[require('../isl/isl-1.cjs').lessons[1].run(0,50).groups,[[111,70],[141,71]]]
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
 <p class="leadText">Four rules try to predict whether the market will rise. One wins on four years of data. Will it still win next year?</p>
 <div class="bookRoute"><a href="#arguments" class="textLink">Browse ${no} worked arguments ↓</a><a class="textLink" href="reading.html">Reading guide ↗</a><a class="textLink" href="book-lab.html">Compare the books ↗</a></div>
 <section id="risk"><h2>Pick a rule before you see 2005</h2>
 <p>Each morning, guess Up or Down for the S&amp;P 500. You know yesterday’s return. A wrong guess costs one point, a correct guess costs zero. That’s <strong>zero-one loss</strong>.</p>
 <figure id="marketRisk" data-counts="${JSON.stringify(market)}" hidden>
  <figcaption>ISL · Smarket · 998 training days in 2001–04</figcaption>
  <strong>Choose a rule. Shorter bars mean fewer mistakes.</strong>
  <div class="riskGrid" role="group" aria-label="Choose a prediction rule"></div>
  <div id="riskTrace" aria-live="polite"></div>
  <button id="scoreRisk" class="action primary" type="button" aria-expanded="false" aria-controls="riskTest pairedDays">Test on 2005 →</button>
  <div id="riskTest" role="status"></div>
  <details class="lpMath" id="pairedDays" hidden><summary>How close was the race?</summary>
   <p>On 111 days, Always Up and Reverse both guessed Up. Only the 141 days after a rise separate them.</p>
   <div class="pairedDays"><b>71 wins · Always Up</b><b>70 wins · Reverse</b></div>
   <p>With 141 disagreements, an exact tie is impossible. This is the smallest lead either rule could have. We would want more years of evidence before trusting the winner. <a href="learn-paired-and-clustered-data.html">Learn to compare paired predictions →</a></p>
  </details>
 </figure>
 <p>Divide mistakes by days. This average training loss is the <strong>empirical risk</strong>. Choosing the rule with the lowest training loss is <strong>empirical risk minimization</strong> (ERM). Here, predicting the opposite of yesterday’s direction wins with 464 misses out of 998.</p>
 <p>The <strong>population risk</strong> is the average loss we’d expect on fresh days from the same process. The next year gives one imperfect check. If we pick a new rule after looking at 2005, we need fresh data to test that choice.</p>
 <p class="theoryRef">We use ISLR 1.4’s recorded Up and Down labels. Yesterday counts as Up only if its reported return is positive. <a href="isl-predicting-a-shortage.html">Inspect the training days in Chapter 1 →</a></p>
 <details class="lpMath"><summary>Translate the symbols</summary>
 <p><b>x</b> holds the facts available at prediction time. <b>y</b> is the true answer. <b>h(x)</b> is the answer from a candidate rule h. The symbol <b>ℓ</b> names our loss function.</p>
 <p><b>R̂(h) = (1/n) Σᵢ ℓ(h(xᵢ), yᵢ)</b><br>The hat means an estimate. Σ tells us to add up the losses, one for each of n examples.</p>
 <p><b>R(h) = E[ℓ(h(X), Y)]</b><br>The population risk averages over new draws from the target distribution. E means expectation. We rarely know this distribution exactly.</p>
 <p><b>ĥ ∈ arg minₕ R̂(h)</b><br>Pick a rule that minimizes the observed risk. Several rules can tie. Restricting the candidate set changes which solutions are possible.</p></details>
 </section>
 <section id="gap"><h2>How far off could the estimate be?</h2>
 <p>If you try many rules, one might look good by luck. How big could the difference between training loss and population risk be? This difference is the <strong>generalization gap</strong>.</p>
 <p>For this calculation, imagine independent examples from one unchanging distribution. Trading days can depend on each other, so we can’t assume this guarantee applies to the Smarket scores.</p>
 <figure id="riskDemo"><figcaption>95% bound · hypothetical training error of 30%</figcaption>
 <div class="riskChoices" role="group" aria-label="Try a comparison">
  <button type="button" data-risk="100,2">Start</button>
  <button type="button" data-risk="100,4">More rules</button>
  <button type="button" data-risk="400,4">More data</button>
 </div>
 <p id="riskResult" role="status"></p>
 <div class="riskBar" aria-hidden="true"><i></i></div>
 <small>The bar shows the maximum gap the bound allows, on a scale of 0 to 100 percentage points.</small>
 <label>Independent examples <output for="nRisk" id="nVal"></output><input id="nRisk" type="range" min="10" max="2000" step="10" value="100"></label>
 <label>Candidate rules <output for="mRisk" id="mVal"></output><input id="mRisk" type="range" min="0" max="6" step="1" value="2"></label>
 <div class="riskBand">
  <strong id="riskReading"></strong>
  <div aria-hidden="true"><i></i><b></b></div>
  <small id="riskLimits"></small>
 </div>
 <details class="lpMath"><summary>Work through this calculation</summary>
  <div id="riskArithmetic"></div>
  <a class="textLink" href="#bound">Why this formula works ↓</a>
 </details>
 <button class="textLink" id="resetRisk">Reset example</button></figure>
 <p>Try <strong>More rules</strong>. You have more chances to get lucky on the same 100 examples. Before you try <strong>More data</strong>, predict what happens if we see four times as many examples.</p>
 <details class="lpMath"><summary>Check your prediction</summary><p>Trying 10,000 rules instead of 100 widens the bound from 20.36 to 25.40 percentage points. With 400 examples and 10,000 rules it falls to 12.70 points. For a fixed set of rules, multiplying the sample size by four halves the uncapped bound.</p></details>
 <p><strong>What does 95% mean?</strong> Imagine repeating the whole study with fresh samples. Under the assumptions below, in at least 95% of samples the bound covers every candidate rule at once. That includes the rule that wins on training data.</p>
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
 search('Which rule wins on new data?', 'Count mistakes on 998 trading days, choose a rule and reveal the next year.', 'theory.html#risk','empirical risk minimization ERM zero one loss market generalization training errors','Theory experiment')
 search('Worked derivations','Find the mathematical argument behind each lesson.','theory.html#arguments','whiteboard proofs assumptions derivations theory','Theory')
}
