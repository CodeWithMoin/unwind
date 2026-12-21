'use strict'

// Run with node qa/path-math.cjs. No generated pages, browser or packages required.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const { books, chapterRows } = require('../src/content/course/curriculum.cjs')

const close = (actual, expected, tolerance = 1e-8) =>
  assert(Math.abs(actual - expected) <= tolerance, 'expected ' + expected + ', got ' + actual)
const sum = xs => xs.reduce((s, x) => s + x, 0)
const text = x => typeof x === 'string' && x.trim().length > 0

// Independent expansion of the Gaussian log ratios in NumPy, using
// the unrounded training arrays (constant, x, y, x², xy, y²).
function marketLogOdds(x,y,separate) {
  if(!separate)return .032213750864-.055440778179*x-.044345199898*y
  return .043599398017-.055459720869*x-.04432836395*y+
    .002379239479*x*x+.004642067876*x*y-.009801799508*y*y
}

function compile(lesson, slug) {
  // Match path.cjs, including shorthand methods and indentation inside template strings.
  const lines = lesson.run.toString().replace(/^run\s*\(/, 'function run(').split('\n')
  const indent = Math.min(...lines.slice(1).filter(s => s.trim()).map(s => s.search(/\S/)))
  const source = lines.map((line, i) => i ? line.slice(indent) : line).join('\n')
  // No surrounding module scope, injected helpers or globals from other lessons.
  return vm.runInNewContext('(' + source + '\n)', {}, {
    filename: slug + '.js', contextCodeGeneration: { strings: false, wasm: false }
  })
}

function ticks([label, min, max, step, initial, unit, choices]) {
  assert(text(label) && [min, max, step, initial].every(Number.isFinite))
  assert(step > 0 && max > min, 'invalid range for ' + label)
  const n = Math.round((max - min) / step)
  assert(n <= 100 && n > 0, 'unexpected tick count for ' + label)
  close(min + n * step, max)
  // Match the rounding in path.js without accumulating floating point drift.
  const values = Array.from({ length: n + 1 }, (_, i) => {
    const value = min + step * i
    return Math.abs(value) < step * 1e-10 ? 0 : +value.toPrecision(10)
  })
  assert(values.includes(initial), 'default off grid for ' + label)
  if (choices) assert(choices.length === values.length && choices.every(text))
  return values
}

function validate({ bars, result, plot, table }) {
  assert(text(result) && !/\b(?:undefined|NaN|Infinity)\b/.test(result), 'invalid result ' + result)
  assert(Array.isArray(bars) && bars.length >= 2 && bars.length <= 5)
  for (const pair of bars) {
    assert(Array.isArray(pair) && text(pair[0]) && Number.isFinite(pair[1]), 'invalid bar')
  }
  if (plot) {
    assert(text(plot.x) && text(plot.y) && Array.isArray(plot.series) && plot.series.length)
    let count = 0
    for (const line of plot.series) {
      assert(text(line.name) && ['line', 'dots', 'both'].includes(line.type), 'invalid series')
      assert(Array.isArray(line.points))
      for (const p of line.points) {
        assert(Array.isArray(p) && p.length === 2 && p.every(Number.isFinite), 'invalid coordinate')
        count++
      }
    }
    assert(count > 0 && count <= 3000, 'invalid plot size')
  }
  if (table) {
    const { columns, rows, row } = table
    assert(columns.length && columns.every(text) && rows.length)
    assert(rows.every(cells => cells.length === columns.length && cells.every(x => text(x) || Number.isFinite(x))))
    if (row !== undefined) assert(Number.isInteger(row) && row >= 0 && row < rows.length)
  }
}

// For the short beacon records we can sum every possible hidden path directly.
// This checks both dynamic programs without using a forward or backward recursion.
function enumerateBeacon(n, stay, accuracy) {
  let total = 0
  let frameTwo = 0
  let best = 0
  for (let mask = 0; mask < 2 ** n; mask++) {
    let mass = 0.5
    for (let t = 0; t < n; t++) {
      const state = (mask >> t) & 1
      if (t) mass *= state === ((mask >> (t - 1)) & 1) ? stay : 1 - stay
      mass *= state === 1 - t % 2 ? accuracy : 1 - accuracy
    }
    if (mask & 2) frameTwo += mass
    total += mass
    best = Math.max(best, mass)
  }
  return { smoothed: 100 * frameTwo / total, winning: 100 * best / total }
}

// Each check receives bar values, slider values and the complete rendering data.
// Prefer closed forms, exhaustive alternatives and invariants over output snapshots.
const checks = {
  'isl-how-many-bikes-will-we-need'([baseline, prediction], age, radius, out) {
    close(baseline,111.7036082,1e-6)
    const ages = out.rows.filter(r => r[0]>=age-radius && r[0]<=age+radius)
    const n = sum(ages.map(r=>r[1]))
    close(n,out.count)
    if (!n) {
      assert([78,79].includes(age) && radius===0)
      close(prediction,baseline)
      assert.match(out.result,/No matches/)
    } else close(prediction,sum(ages.map(([,workers,total])=>total/workers*(workers/n))))
    if (age===40 && radius===0) { close(prediction,117.279515,1e-5); close(n,113) }
  },
  'isl-predicting-a-shortage'([up, down], rose, threshold, out) {
    close(up, rose?240:267)
    close(down, rose?267:224)
    assert.equal(out.prediction,up*100>=threshold*(up+down)?'Up':'Down')
  },
  'isl-finding-similar-stations'(sizes,k,reveal,{points,rounds,labels}) {
    assert.equal(points.length,64)
    assert.equal(labels.length,reveal?64:0)
    close(sum(sizes),64)
    let previous=Infinity
    for(const {centers,groups,next} of rounds){
      let loss=0
      points.forEach(([x,y],i)=>{
        const d=centers.map(([a,b])=>Math.hypot(a-x,b-y))
        close(d[groups[i]],Math.min(...d))
        loss+=d[groups[i]]**2
      })
      assert(loss<=previous+1e-8)
      previous=loss
      next.forEach((center,g)=>center.forEach((v,axis)=>{
        close(sum(points.map((p,i)=>groups[i]===g?p[axis]-v:0)),0)
      }))
    }
    assert.deepEqual(rounds.at(-1).centers,rounds.at(-1).next)
    if(k===4)assert.deepEqual(sizes,[9,24,18,13])
  },
  'isl-rows-and-features'([prediction, actual],row,weight){
    close(prediction,[110.27-22*weight,107.87-16*weight,106.67+5*weight][row-1])
    close(actual,[75.04,70.48,130.98][row-1])
  },
  'isl-testing-on-future-days'([train,test],rule,n,{hits,correct}){
    close(train,100*[507,534,513][rule]/998)
    close(test,100*hits.filter(Boolean).length/n)
    assert.equal(hits.length,n)
    if(n===252)assert.equal(correct,[141,140,151][rule])
  },
  'isl-prediction-and-inference'(values,band,binary,{n,met,average,rows,rate}){
    close(sum(rows.map(r=>r[0])),200)
    close(sum(rows.map(r=>r[1])),2804.5)
    close(sum(rows.map(r=>r[2])),77)
    close(average*n,rows[band][1]*1000)
    close(rate,100*met/n)
    if(binary)close(sum(values),n)
    else close(values[0],14022.5)
  },
  'isl-overfitting'([training,validation],k,offset,{fitted,income,near}){
    const indices=Array.from({length:30},(_,i)=>i)
    assert(near.every(i=>i%3!==offset))
    for(const i of indices){
      const rows=indices.filter(j=>j%3!==offset)
      rows.sort((a,b)=>(a-i)**2-(b-i)**2)
      close(fitted[i],sum(rows.slice(0,k).map(j=>income[j]))/k)
    }
    if(k===1){close(training,0);close(validation,[26.3,37.5,53.1][offset])}
    if(k===5&&offset===1)close(validation,21.752)
  },
  'isl-bayes-error'([risk,best],x,k,{near,labels}){
    const p=10+8*x
    close(best,50-Math.abs(p-50))
    close(risk,sum(near.map(i=>labels[i]))>k/2?100-p:p)
    assert(risk+1e-8>=best)
  },
  'isl-nearest-neighbors'([width,need],d,pct,{count,probability}){
    close((need/100)**d*1000,10)
    close(count,1000*(pct/100)**d)
    close(probability,-Math.expm1(1000*Math.log1p(-count/1000))*100)
  },
  'isl-bias-variance-and-noise'([bias, variance, noise, risk], n, percent,{distribution}) {
    close(sum(distribution.map(([,p])=>p)),1)
    close(sum(distribution.map(([x,p])=>p*((x-46)**2+(x-54)**2)/2)),risk)
    const w = percent / 100
    close(risk, 16 * (1 + (1 - w) ** 2 + w ** 2 / n))
    close(bias + variance + noise, risk)
  },
  'isl-least-squares'([trial,best,total],start,gain,{slope,intercept,miss}){
    close(slope,.047536640433)
    close(intercept,7.0325935491)
    close(best,2102.53058313)
    close(total,5417.14875)
    close(trial,best + 1466819.02875*(gain/1000-slope)**2 +
      200*(start+147.0425*gain/1000-14.0225)**2)
    close(miss,22.1-start-gain*.2301)
  },
  'isl-confidence-and-prediction-intervals'([average,single],tv,level,{mean,s,t}){
    close(mean,7.0325935491+tv*.047536640433)
    close(s,3.25865637)
    close(t,[1.65258578,1.97201748,2.60088728][level])
    close(single**2-average**2,t**2*s**2)
    assert(single>average && average>0)
  },
  'isl-multiple-regression'([base,current],news,adjust,{vif,change}){
    close(vif,1.1451873787)
    close(current-base,change)
    close(change,(adjust?-1.03749304248:54.69309847227)*(news-30))
  },
  'isl-interactions'([reference,chosen],r,on,{at150}){
    close(chosen-reference,on?1.08649470*(r-5):0)
    close(at150,on?9.61538127758+.1918345449*r:9.78432217741+.18799422662*r)
  },
  'isl-leverage-and-influence'([before,after],tv,surprise,{leverage,slope,original}){
    close(original,.04764441776)
    close(before,surprise)
    close(after,surprise*(1-leverage))
    assert(leverage>=1/13 && leverage<1)
    if(!surprise)close(slope,original)
  },
  'isl-logistic-regression'([p,line], balance, step, {score,trace,multiplier}) {
    close(p,100*Math.exp(score)/(1+Math.exp(score)))
    close(line,100*(-.0751919588+.1298721816*balance/1000))
    if(step===0)close(p,50)
    if(step===9)close(score,-10.651330621+5.4989169349*balance/1000)
    if(step>0)assert(trace[step][2]<=trace[step-1][2])
    close(Math.log(multiplier),trace[step][1]/10)
  },
  'isl-confounding'([other,student,base,adjusted], balance, income, {ratio}) {
    close(other,100*206/7056)
    close(student,100*127/2944)
    assert(student>other && base>adjusted)
    close((adjusted/(100-adjusted))/(base/(100-base)),ratio)
    close(Math.log(base/(100-base)),-10.8690452127+.0057365052658*balance+.0030334501*income)
  },
  'isl-linear-discriminant-analysis'(values,x,y,{weights,prior}) {
    close(sum(values),100)
    close(prior[1],507/998)
    close(values[1],100*weights[1]/sum(weights))
    // An affine log odds score has no interaction or squared terms.
    const l=Math.log(values[1]/values[0])
    const m=marketLogOdds(x,y,false)
    close(l,m)
  },
  'isl-quadratic-discriminant-analysis'([lda,qda],x,y) {
    close(Math.log(lda/(100-lda)),marketLogOdds(x,y,false))
    close(Math.log(qda/(100-qda)),marketLogOdds(x,y,true))
  },
  'isl-decision-thresholds'([tp,fn,fp,tn],t,cost,{penalty,rule,precision,recall,accuracy}) {
    close(tp+fn,79)
    close(fp+tn,1921)
    if(t===50)assert.deepEqual([tp,fp],[24,10])
    if(t===20)assert.deepEqual([tp,fp],[49,55])
    if(t===0)close(fn+tn,0)
    if(t===100)close(tp+fp,0)
    close(penalty,fp+cost*fn)
    close(rule*cost,1-rule)
    if(tp+fp)close(precision,tp/(tp+fp))
    else assert.equal(precision,null)
    close(recall,tp/79)
    close(accuracy,1-(fn+fp)/2000)
  },
  'isl-validation-split'([train,held],split,degree,{dots,hp,prediction,a,b,c}) {
    // Reference values from numpy.linalg.lstsq on the full raw rows.
    const trainRef=[[24.0328402153,18.1681286594],[26.3208492079,21.9240198727],[22.400279044,18.3871982721]]
    const heldRef=[[24.5849092388,19.994574025],[21.5790787022,16.0834075479],[25.9518999481,19.813051956]]
    close(train,trainRef[split][degree-1])
    close(held,heldRef[split][degree-1])
    assert.equal(dots.length,20)
    const x=(hp-100)/50
    close(prediction,a+x*(b+c*x))
  },
  'isl-leave-one-out'([original,shortcut,refit],row,degree,{full,actual,mse}) {
    close(shortcut,refit)
    close(original,refit*(1-full.leverage))
    close(mse,[24.2315135179,19.2482131245][degree-1])
    close(actual-refit,[[3.2522897,29.58680055,19.42127057,19.04766643],
                        [14.6450226,31.68411259,17.08560464,16.69876464]][degree-1][row])
  },
  'isl-cross-validation'([apparent,wrong],choice,k,{cars,rounds}) {
    assert.equal(wrong,[[3,5,4],[6,3,5],[5,3,5],[6,3,5],[5,3,3]][choice][(k-1)/2])
    assert.equal(rounds.length,[2,3,4,6,12][choice])
    if(k===1)close(apparent,0)
    assert.equal(Array.from(rounds.flatMap(r=>r.test)).sort((a,b)=>a-b).join(','),'0,1,2,3,4,5,6,7,8,9,10,11')
    for(const {train,test,votes} of rounds){
      assert(train.every(i=>!test.includes(i)))
      for(const {id,nearest,yes,guess} of votes){
        assert(test.includes(id) && nearest.length===k && nearest.every(i=>train.includes(i)))
        assert.equal(yes,sum(nearest.map(i=>cars[i][1])))
        assert.equal(guess,Number(yes*2>k))
      }
    }
  },
  'isl-bootstrap-sampling'([present,absent],n,draw,{ids,prob,counts,distinct}) {
    close(present+absent,n)
    close(absent,n*(1-1/n)**n)
    close(sum(prob),1)
    close(sum(prob.map((p,j)=>p*j)),present)
    close(sum(counts),n)
    assert.equal(new Set(ids).size,distinct)
    if(n===6&&draw===0)assert.equal(ids.join(','),'2,3,1,1,3,4')
  },
  'isl-bootstrap-uncertainty'([share,mean,se],size,seed,{estimates,first}) {
    close(share,.5758320746,1e-7)
    assert.equal(estimates.length,[50,200,1000,5000][size])
    assert.equal(first.length,100)
    close(se,[[.0876779026,.0926778944,.0910105972,.0909508872],
              [.0786661175,.0795832509,.0906155322,.0907553441],
              [.095359143,.0961754135,.0937086515,.0911375207]][seed][size])
    close(mean,sum(estimates)/estimates.length)
  },
  'isl-subset-selection'([best,step],k,back,{selected,errors}){
    assert.equal(selected.best,[0,4,12,11,15,31][k])
    assert.equal(selected.mask,(back?[0,1,9,11,15,31]:[0,4,12,28,30,31])[k])
    assert.equal(selected.all.length,[1,5,10,10,5,1][k])
    assert.equal(best,Math.min(...selected.all.map(m=>errors[m][0])))
    assert.equal(step,Math.min(...selected.allowed.map(m=>errors[m][0])))
  },
  'isl-choosing-model-size'([train,valid],k,rule,{scores,rows,winner}){
    close(train,[444.448,402.284,394.474,388.998,381.801,380.242][k],.00051)
    close(valid,[470.766,404.752,376.611,370.374,365.516,374.093][k],.00051)
    assert.equal(winner,[4,4,4,5][rule])
    close(rows[k][1]-train*train,2*(k+1)*scores[5][0]**2/191)
    close(rows[k][2]-train*train,Math.log(197)*(k+1)*scores[5][0]**2/191)
    close(rows[k][3],1-(train/scores[0][0])**2*196/(196-k))
  },
  'isl-ridge-and-lasso'([a,b],l,m,{r,p,q,path,errors}){
    const gradient=[a+r*b-p,b+r*a-q]
    for(const [j,v] of [a,b].entries()){
      close(path[Math.round(l*100)][j],v)
      if(m&&v===0)assert(Math.abs(gradient[j])<=l+1e-10)
      else close(gradient[j]+l*(m?Math.sign(v):v),0)
    }
    if(!l)for(const v of errors)close(v,403.4746041,1e-6)
  },
  'isl-pcr-and-pls'([a,b,actual],i,count,{pcr,pls,retained}){
    close(actual,[560,1900,200][i])
    if(count===1){
      close(retained,.983,.0005)
      close(pcr.error,407.8827275,1e-6)
      close(pls.error,407.52694,1e-6)
      close(a,[477.74893,732.37344,636.99232][i],1e-5)
      close(b,[480.10848,732.18063,637.04482][i],1e-5)
    }else{
      close(retained,1)
      close(a,b)
      close(a,[621.7604,673.82042,612.77655][i],1e-5)
      close(pcr.error,403.4746041,1e-6)
    }
  },
  'isl-high-dimensional-data'([one,any,fresh],n,k,{expected}){
    const m=[1,100,1000,6830][k]
    close(one,100/2**n)
    close(any,100*(1-(1-1/2**n)**m))
    close(expected,m/2**n)
    close(fresh,50)
  },
  'isl-basis-functions'([baseline,fit,next],age,shape,{curve,parts,otherAge,delta,count,observed,group,rows}){
    close(baseline,109.99577259+.707275929*(age-40),1e-6)
    close(fit,sum(parts))
    close(fit,curve[(age-18)*2][1])
    assert.equal(otherAge,age===80?79:age+1)
    close(next,curve[(otherAge-18)*2][1])
    close(delta,(next-fit)/(otherAge-age))
    assert.equal(count===0,age===78||age===79)
    assert.equal(observed===null,count===0)
    const bin=u=>u<30?0:u<45?1:u<60?2:3
    const subset=rows.filter(([a])=>bin(a)===bin(age))
    close(group,sum(subset.map(r=>r[1])))
    if(shape===3)close(fit,sum(subset.map(([,n,w])=>n*w))/group,1e-7)
    if(shape===3)close(fit,age<30?86.72817:age<45?114.50744:age<60?118.31853:113.93378,1e-5)
  },
  'isl-regression-splines'([a,b,c],index,shape,{limits,curve,knot}){
    assert.equal(knot,[35,45,50,55][index])
    assert.equal(a===b,shape>0)
    assert.equal(limits[0][1]===limits[1][1],shape>=2)
    assert.equal(limits[0][2]===limits[1][2],shape===3)
    close(curve[(knot-18)*2][1],b)
    close(curve[(knot-17)*2][1],c)
  },
  'isl-smoothing-splines'([mean,fitted],age,level,{df,bend,curve,rows,count,observed,miss,metrics}){
    close(df,[61,30.4477,17.88629,7.24684,2.50501][level],1e-5)
    close(bend,[82899.91356,939.44499,43.75091,1.46288,.05317][level],1e-4)
    close(fitted,curve[(age-18)*4][1])
    if(!level&&count)close(fitted,mean)
    if(!count){assert([78,79].includes(age));assert.equal(observed,null);assert.equal(miss,null)}
    close(metrics[1],[40.28404,40.05518,39.98115,39.91758,40.39062][level],1e-5)
    // The curvature penalty leaves affine functions unpenalized.
    for(const order of [0,1])close(sum(rows.map(([x,n,y])=>n*(curve[(x-18)*4][1]-y)*x**order)),0,1e-5)
  },
  'isl-local-regression'([prediction],age,radius,{rows,count,slope,curve,shifts}){
    let n=0,total=0,weighted=0
    for(const [a,m,y] of rows){
      const d=a-age
      if(Math.abs(d)>=radius)continue
      n+=m
      const residual=m*(1-Math.abs(d/radius)**3)**3*(y-prediction-slope*d)
      total+=residual
      weighted+=residual*d
    }
    close(n,count)
    close(total,0,1e-6)
    close(weighted,0,1e-6)
    close(curve[age-18][1],prediction)
    close(sum(shifts.map(o=>o.dollars)),1000,1e-5)
    close(sum(shifts.map(o=>(o.a-age)*o.dollars)),0,1e-5)
    close(sum(shifts.map(o=>o.n)),count)
  },
  'isl-generalized-additive-models'([low,high,gap],age,interaction,{evaluation}){
    const [train,all,...groups]=evaluation
    close(train[0]+all[0],3000)
    close(sum(groups.map(g=>g[0])),all[0])
    for(const col of [1,2])close(Math.sqrt(sum(groups.map(g=>g[0]*g[col]**2))/all[0]),all[col])
    assert(all[2]<all[1]&&groups[3][2]>groups[3][1])
    close(gap,high-low)
    close(gap,interaction?26.836+(age-40)*.09994:27.06954,.001)
  },
  'isl-splitting-a-tree'([loss,best],k,player,{chosen,goLeft}){
    close(best,115.0584752,1e-6)
    assert.equal(goLeft,[3,5,10][player]<=k)
    assert.equal(chosen.left.n+chosen.right.n,263)
    assert.equal(loss===best,k===4)
    close(loss,207.1537331364-chosen.left.n*chosen.right.n/263*(chosen.left.mean-chosen.right.mean)**2,1e-6)
  },
  'isl-pruning'([rss,charge,cost],alpha,id,{leaf,best}){
    const lost=207.1537331364
    const full=81.991369539
    const min=Math.min(lost+alpha,115.058475199+2*alpha,91.329947702+3*alpha,105.719897036+3*alpha,full+4*alpha)
    close(cost,min,1e-7)
    close(cost,rss+charge)
    close(charge,alpha*best.leaves.length)
    assert(leaf.ids.includes(id))
  },
  'isl-impurity'([start,after,gain],price,metric,{left,right,misses}){
    const w=left.total/400
    close(left.p*w+(1-w)*right.p,.41)
    close(gain,start-after)
    if(!metric)close(gain,2*w*(1-w)*(left.p-right.p)**2)
    if(metric===2)close(after,misses/400)
    if(price===130)assert.equal(misses,164)
  },
  'isl-random-forests-and-out-of-bag-error'([all,oob],trees,features,{first,covered}){
    const eligible=first.votes.filter(v=>v.copies===0)
    assert.equal(eligible.length,first.eligible)
    close(first.oob,sum(eligible.map(v=>v.value))/eligible.length)
    assert.equal(covered,trees===5?22:24)
    if(trees===30)close(oob,features===1?.382:.281,.0005)
  },
  'isl-boosting'([previous,next],rounds,rate,{history,learn,lowest}){
    assert(next<=previous+1e-10)
    assert.equal(history.length,rounds)
    for(const h of history)close(h.before+learn*h.correction,h.after)
    if(rounds===30)assert.equal(lowest.round,[22,15,29,9][rate])
  },
  'isl-maximum-margin'([gap,best],slope,shift,{rows,optimal,safe,nearest}) {
    close(best,Math.sqrt(.125))
    assert.equal(optimal,slope===1&&shift===0)
    assert(gap<=best+1e-10)
    assert.equal(safe,rows.filter(p=>p.distance>1e-9).length)
    for(const {x,y,label,foot:[a,b],distance,id} of rows){
      close(b,2.5+shift+slope*(a-3))
      close((a-x)+slope*(b-y),0)
      close(distance,Math.sign((y-2.5-shift-slope*(x-3))*label)*Math.hypot(x-a,y-b))
      assert.equal(nearest.some(p=>p.id===id),Math.abs(distance-gap)<1e-8)
    }
    if(optimal)assert.equal(nearest.map(r=>r.id).join(','),'2,3,5,6')
  },
  'isl-soft-margin'([cost,price,objective],id,k,{width,rows,point,total,C}){
    close(cost,.5/width**2)
    close(total,[5.09375,4.1875,23/6,11/3,3][k],1e-7)
    close(price,total*C)
    close(objective,cost+price)
    assert.equal(point.id,id)
    for(const p of rows)close(p.slack,Math.max(0,1-p.label*p.score),1e-7)
    if(k===4)close(point.slack,id===8?3:0)
  },
  'isl-kernel-trick'([correct,missed],x,k,{similarity,score,predict,radius,gamma}){
    close(correct,k===0?12:21)
    close(correct+missed,21)
    close(score,predict(-2-x,2),1e-6)
    close(similarity,Math.exp(-((x+1)**2)/radius**2))
    close(gamma*radius**2,1)
    if(x===.7)assert.equal(score>0,k===1)
  },
  'isl-multiclass-svm'(votes,x,y,{byVote,byScore,scores,matches}){
    const exact=[-8*x+14*y-11,4*x+2*y-9,4*x-7]
    const totals=[0,0,0]
    for(const [i,[a,b]] of [[0,1],[0,2],[1,2]].entries()){
      if(exact[i]!==0)totals[exact[i]>0?a:b]++
      else assert.equal(matches[i].winner,-1)
    }
    assert.deepEqual(votes,totals)
    scores.forEach((s,i)=>close(s,[y-3,x-y-1,3-(4*x+2*y)/3][i]))
    if(x===1.5&&y===2){assert.equal(byVote,'Red');assert.equal(byScore,'Green')}
    if(x===2&&y===2)assert.equal(byScore,'Tie (Red, Blue, Green)')
  },
  'isl-hinge-and-logistic-loss'([hit,alarm],score,t,{hinge,logistic}){
    close(hinge,score<1?1-score:0)
    close(logistic,-Math.log(Math.exp(score)/(1+Math.exp(score))))
    close(hit,100-25*[-4,5,12,18].filter(s=>s<Math.round(t*10)).length)
    close(alarm,100-25*[-17,-11,-3,7].filter(s=>s<Math.round(t*10)).length)
  },
  'isl-principal-components'([trial,best],angle,scale,{dots,scores,shadow,u,v,kept}) {
    close(best/(1+scale**2)*100,scale===1?90.093665586:93.918120325)
    close(trial/(1+scale**2)*100,kept)
    assert(trial<=best+1e-10)
    close(u*u+v*v,1)
    dots.forEach(([x,y],i)=>{
      const [a,b]=shadow[i]
      close((x-a)*u+(y-b)*v,0)
      close(a*a+b*b,scores[i]**2)
    })
  },
  'isl-pca-reconstruction'([saved,lost],row,k,{scores,error,original,rebuilt}) {
    close(saved+lost,100)
    close(saved,[0,62.00603948,86.75016829,95.66424781,100][k],1e-7)
    close(sum(scores.slice(k).map(x=>x*x)),error)
    if(k===0)rebuilt.forEach(v=>close(v,0))
    if(k===4)close(error,0)
    if(row===0)close(original[0],(9-7.788)/4.355510,1e-6)
  },
  'isl-k-means'(errors,start,limit,{points,rounds,minimum,bestGroups}) {
    close(minimum,217.8208)
    assert.equal(bestGroups.join(''),'00011000')
    assert(errors.every(e=>e>=minimum-1e-9))
    assert(rounds.length<=limit)
    for(const [j,{groups,before,after,next}] of rounds.entries()){
      if(j>0)assert(before<=rounds[j-1].after+1e-9)
      assert(after<=before+1e-9)
      // Pairwise identity: within-group SSE = sum of unordered pair distances² / n.
      let total=0
      for(const c of [0,1]){
        const members=points.filter((p,i)=>groups[i]===c)
        next[c].forEach((v,i)=>close(v,sum(members.map(p=>p[i]))/members.length))
        members.forEach(([x,y],i)=>members.slice(i+1).forEach(([a,b])=>{
          total+=((x-a)**2+(y-b)**2)/members.length
        }))
      }
      close(total,after)
    }
    if(limit===4){
      assert(rounds.at(-1).stable)
      close(errors[start],[217.8208,1246.4903466667,217.8208][start])
    }
  },
  'isl-hierarchical-clustering'(counts,rule,cut,{groups,joins}) {
    const expected=[
      [77.05,87.31,95.8,100.65,101.04,108.04,108.06],
      [77.05,88.1,101.88,105.18,109.17,111.97,114.35],
      [77.05,88.9,106.11,107.06,111.71,116.3,125.55]
    ]
    assert.equal(joins.length,7)
    joins.forEach((j,i)=>close(j.height,expected[rule][i],.0051))
    counts.forEach((n,i)=>assert.equal(n,8-expected[i].filter(v=>v<=cut).length))
    assert.equal(counts[rule],groups.length)
    assert.equal(Array.from(groups.flat()).sort().join(''),'01234567')
  },
  'isl-choosing-a-distance'(bars,id,mode,{order,winners}) {
    const nearest=[[2,8,7,5,4,2,3,2],[2,1,1,3,3,3,2,3],[2,1,4,5,4,7,5,5]]
    winners.forEach((winner,i)=>assert.equal(winner,nearest[i][id-1]))
    assert.equal(order[0].id,winners[mode])
    assert(order.every(({dist,id:other},i)=>other!==id && dist[0]<dist[1] &&
      dist[2]>=0 && dist[2]<=2 && (i===0||order[i-1].dist[mode]<=dist[mode])))
  },
  'prml-bayes-rule'([before, warning, quiet], prior, falseAlarm) {
    const warnings = (90 * prior + falseAlarm * (100 - prior)) / 10000
    close(warnings * warning + (1 - warnings) * quiet, prior)
    close(warnings * warning, prior * 0.9)
  },
  'prml-predictive-smoothing': values => close(sum(values), 100),
  'prml-conditional-gaussian': ([, residual], x, rho) => close(residual, 9 - (3 * rho) ** 2),
  'prml-bayesian-uncertainty': ([line, noise, total]) => close(total, line + noise),
  'prml-model-evidence': values => close(sum(values), 100),
  'prml-generative-or-discriminative': ([, bayes, logistic]) => close(bayes, logistic),
  'prml-softmax-classification': values => close(sum(values), 100),
  'prml-backpropagation'([a, b, gradient, numerical], weight, step) {
    close(gradient, a + b)
    // Only use well-resolved finite differences. Other steps illustrate numerical error.
    if (step === 4) close(gradient, numerical, 1e-6)
  },
  'prml-kernel-regression': ([kernel, explicit]) => close(kernel, explicit),
  'prml-local-averages': values => close(sum(values), 100),
  'prml-support-vector-regression'([miss, free, excess], epsilon, cost) {
    close(excess, Math.max(0, 3 - 2 * cost - epsilon))
    close(free + excess, miss)
  },
  'prml-explaining-away'([, posterior], packing, transit) {
    close(posterior, 100 * transit / (packing + transit - packing * transit / 100))
  },
  'prml-soft-assignments': values => close(sum(values), 100),
  'prml-likelihood-bound': ([bound, logLikelihood]) => assert(bound <= logLikelihood + 1e-10),
  'prml-mean-field': ([, variance], rho) => close(variance, 1 - rho ** 2),
  'prml-variational-regression': ([noise, slope, total]) => close(total, noise + slope),
  'prml-gibbs-sampling'([retained, lost], rho, sweeps) {
    close(retained + lost, 100)
    close(retained, 100 * (rho * rho) ** sweeps)
  },
  'prml-hamiltonian-monte-carlo'([accept, reject], step, n, { plot }) {
    close(accept + reject, 100)
    if (n === 1) close(plot.series[0].points[1][1], ((1 + step - step ** 2 / 2) ** 2 +
      (1 - step - step ** 2 / 2 + step ** 3 / 4) ** 2) / 2)
  },
  'prml-probabilistic-pca': ([, signal, noise]) => close(signal + noise, 100),
  'prml-kernel-pca'([size, linear], weight, x, { plot }) {
    close(size, 2.8)
    close(linear, 2 * weight)
    close(plot.series[2].points[0][1], weight <= 1.4 ? x * x - 2 : Math.sqrt(weight) * x)
  },
  'prml-independent-components': ([joint], mix, undo) =>
    close(joint, Math.cos((mix - undo) * Math.PI / 90) ** 2),
  'prml-forward-backward'([live, revised], n, percent) {
    close(live, enumerateBeacon(2, percent / 100, 0.75).smoothed)
    close(revised, enumerateBeacon(n, percent / 100, 0.75).smoothed)
  },
  'prml-viterbi': ([best], stay, accuracy) => close(best, enumerateBeacon(5, stay / 100, accuracy / 100).winning),
  'prml-kalman-filter': ([, live], motion, sensor) => close(live, 4 / (1 + sensor / (1 + motion))),
  'prml-bayesian-model-averaging'([, posterior, risk], late, prior) {
    const odds = prior / (100 - prior) * 3 ** (2 * late - 4)
    close(posterior, 100 * odds / (1 + odds))
    close(risk, 25 + posterior / 2)
  },
  'prml-ensemble-correlation': ([, , mse], rho, percent) =>
    close(mse, 2.5 * (1 - 2 * (percent / 100) * (1 - percent / 100) * (1 - rho))),
  'prml-adaboost'([, after, error], rounds, trip) {
    assert(error > 0 && error < 50)
    if (rounds === 1) close(after, trip === 5 ? 50 : 50 / 7)
  },
  'scratch-loss-and-likelihood'([loss, likelihood], rate, noise) {
    close(loss, 10 * ((rate - 2) / noise) ** 2)
    close(likelihood, loss)
  },
  'scratch-bayesian-ridge'([online, ridge], variance) {
    close(online, 2 * variance / (1 + variance))
    close(ridge, online)
  },
  'scratch-softmax-gradient'([before, descent, ascent], rate) {
    close(before, Math.log(3))
    close(descent, Math.log1p(2 * Math.exp(-rate)))
    close(ascent, Math.log1p(2 * Math.exp(rate)))
  },
  'scratch-gaussian-classifier'([b, broken], x, pairs) {
    close(b, 100 / (1 + pairs * Math.exp(0.5 - x)))
    close(broken, 100 / (1 + pairs * Math.exp(1 - 2 * x)))
  },
  'scratch-regression-tree': ([root, rss], depth) => {
    close(root, 190)
    close(rss, [190, 28, 8, 8][depth])
  },
  'scratch-tied-features': ([, , remainder], minimum, equal) =>
    close(remainder, minimum > 3 ? 4 / 9 : equal && minimum === 1 ? 5 / 12 : 1 / 3),
  'scratch-out-of-bag-error'(counts, trees) {
    assert.deepEqual(counts, [[0, 0, 1, 1], [1, 0, 1, 1], [2, 1, 2, 1], [2, 1, 2, 1]][trees - 1])
  },
  'scratch-gradient-boosting': ([median], third, mode) =>
    close(median, mode === 0 ? Math.min(9, Math.max(6, third)) : mode === 1 ? third : 9),
  'scratch-hidden-layer'(probabilities, index, linear) {
    probabilities.forEach((p, i) => close(p, 100 / (1 + Math.exp(!linear && (i === 1 || i === 2) ? -2 : 2))))
  },
  'scratch-gradient-check'([claimed, measured], weight, broken) {
    if (weight === 0) return // ReLU corner
    const expected = weight < 0 ? 0 : 36 * weight - 12
    close(measured, expected)
    close(claimed, broken ? expected * 3 * weight : expected)
  },
  'scratch-training-loop'([initial, loss], steps, rate, { result }) {
    close(initial, Math.log1p(Math.exp(-0.5)))
    if (steps === 0) close(loss, initial)
    if (steps === 1) assert(result.includes((1 + rate / (4 * (1 + Math.exp(0.5)))).toFixed(4)))
  }
}

const seen = new Set()
let cases = 0
let numerical = 0
for (const [key, book] of Object.entries(books)) {
  const start = cases
  const before = seen.size
  assert.equal(book.chapters.length, book.paths.length)
  for (const [chapter, name] of book.chapters.entries()) {
    const slugs = chapterRows(key, chapter)
    const { lessons } = require('../src/content/' + key + '/' + key + '-' + (chapter + 1) + '.cjs')
    assert.equal(lessons.length, slugs.length, name)
    assert(slugs.some(slug => checks[slug]), 'missing numerical check for ' + key + ' ' + name)
    for (const [j, lesson] of lessons.entries()) {
      const slug = slugs[j]
      let params = []
      try {
        assert(!seen.has(slug), 'duplicate slug')
        seen.add(slug)
        const run = compile(lesson, slug)
        const controls = JSON.parse(JSON.stringify(lesson.controls))
        assert(controls.length === 1 || controls.length === 2)
        const [first, second] = controls.map(ticks)
        const defaults = controls.map(c => c[4])
        const reference = JSON.stringify(lesson.run(...defaults))
        assert.equal(JSON.stringify(run(...defaults)), reference, 'serialization changed the default result')
        for (const a of first) for (const b of second || [undefined]) {
          params = second ? [a, b] : [a]
          const output = run(...params)
          validate(output)
          if (checks[slug]) {
            checks[slug](Array.from(output.bars, pair => pair[1]), a, b, output)
            numerical++
          }
          cases++
        }
        params = defaults
        assert.equal(JSON.stringify(run(...defaults)), reference, 'state leaked across runs')
      } catch (err) {
        throw new Error(slug + ' run(' + params.join(', ') + ') failed', { cause: err })
      }
    }
  }
  console.log(key, seen.size - before, 'lessons,', cases - start, 'settings')
}
for (const slug of Object.keys(checks)) assert(seen.has(slug), 'unused numerical check ' + slug)
assert.equal(seen.size, 125, 'unexpected curriculum size')
console.log('PASS', seen.size, 'serialized lessons,', cases, 'settings,', numerical, 'numerical cases across', Object.keys(checks).length, 'lessons')
