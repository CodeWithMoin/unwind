// Numeric examples for data preparation, model selection and inference.
// All helpers live inside the factory so its source can run in a static page.
module.exports = function statExamples({fmt, pc, bars, svg, dots}) {
  const blue='#2659a0', red='#b63920', ink='#23241f', line='#b9b6aa'
  const path=(d,color=line,width=1.5)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>'
  const mark=(x,y,color=red,r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>'
  const label=(x,y,s,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+ink+'">'+s+'</text>'
  const rect=(x,y,w,h,color)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'"/>'
  const mean=values=>values.reduce((a,b)=>a+b,0)/values.length
  const coin=n=>{
    const p=[2**(-n)]
    for(let k=1;k<=n;k++)p.push(p[k-1]*(n-k+1)/k)
    return p
  }
  const prob=p=>p<0.0001?'under 0.01%':p>0.9995&&p<1?'over 99.95%':fmt(p*100,2)+'%'
  // The seeded, 200-gem example in validation.html. Index 0 means one vote.
  const catches=[10,10,10,10,10,8,8,6,4,4,3,3]
  const falseAlarms=[18,16,13,11,9,8,8,8,8,7,7,7]
  const a=[86,90,94,84,96], b=[88,90,92,86,94]
  const binomial=coin(20), paired=coin(12)
  return {
    'sampling-and-selection':['Phone users',0,100,5,90,60,'%',v=>{
      const estimate=(60*v+90*(100-v))/100
      return [
        bars(['Survey mix','Target mix'],[63,estimate],100,'%'),
        fmt(estimate)+'% satisfied with '+v+'% phone users and '+(100-v)+'% desktop users.',
        'Group rates stay fixed at 60% on phones and 90% on desktops. The survey was 90% phone users.'
      ]
    }],
    'prepare-features':['New distance',0,14,0.5,2,10,' km',v=>{
      const x=d=>35+25*d, z=(v-6)/Math.sqrt(8)
      const plot=path('M35 72H385')+path('M185 32V111',ink)
        +[0,2,4,6,8,10,12,14].map(d=>label(x(d),136,d)).join('')
        +[2,6,6,10].map((d,i)=>mark(x(d),i===2?107:91,blue,5)).join('')
        +label(185,19,'Mean 6 km')+path('M'+x(v)+' 48V71',red,2)+mark(x(v),48)
      return [
        svg(plot,'Training distances 2, 6, 6 and 10 kilometers. New distance '+v+' kilometers.'),
        'Standardized distance = '+fmt(z)+'. '+(v===6?'The new trip is exactly average.':fmt(Math.abs(z))+' standard deviations '+(z>0?'above':'below')+' the mean.'),
        'Blue dots show the training trips after filling the missing value. Only the new trip in red moves.'
      ]
    }],
    'split-without-leakage':['Training day',81,121,1,111,91,'',day=>{
      const x=d=>34+8.7*(d-80), observed=Math.min(30,day-81)
      const plot=rect(x(81),61,30*8.7,16,'#dedbd1')+rect(x(81),61,observed*8.7,16,blue)
        +path('M'+x(day)+' 38V93',red,3)
        +label(210,19,'30 days of follow-up')+label(x(80),121,'Order · 80','start')+label(x(111),121,'Ready · 111')
      return [
        svg(plot,'Order placed on day 80. '+observed+' of 30 follow-up days complete.'),
        (day>=111?'Day 80 is eligible.':'Only '+observed+' of 30 days complete.')+' The latest eligible order is day '+(day-31)+'.',
        'Red marks the start of training. The blue bar fills as each follow-up day ends.'
      ]
    }],
    'cross-validation-and-tuning':['Folds counted',1,5,1,1,5,'',n=>{
      const av=mean(a.slice(0,n)), bv=mean(b.slice(0,n))
      const plot=path('M18 111H402')+a.map((v,i)=>{
        const x=47+81*i
        return rect(x-18,111-(v-80)*6,16,(v-80)*6,i<n?blue:'#dddacf')
          +rect(x+2,111-(b[i]-80)*6,16,(b[i]-80)*6,i<n?red:'#dddacf')
          +label(x,135,i+1)
      }).join('')
      return [
        svg(plot,'Accuracy above 80% in five folds. A averages '+pc(av/100)+' and B averages '+pc(bv/100)+' across included folds.'),
        'Mean accuracy · A '+pc(av/100)+' and B '+pc(bv/100)+'. '+(av===bv?'The means tie.':(av>bv?'A':'B')+' leads so far.'),
        'Blue is A and red is B. Bars start at 80%. Gray folds are still left out of both means.'
      ]
    }],
    'bias-variance-and-learning-curves':['Prediction spread',0,6,0.5,1,4,' L',v=>{
      const x=n=>210+(n-10)*27, flexible=1+2*v*v/3
      const plot=path('M34 74H386')+path('M210 28V116',ink)+label(210,18,'True mean · 10 L')
        +[4,6,8,10,12,14,16].map(n=>label(x(n),139,n)).join('')
        +[10-v,10,10+v].map((n,i)=>mark(x(n),36+14*i,blue,6)).join('')
        +[0,1,2].map(i=>mark(x(8),86+14*i,red,6)).join('')
      return [
        svg(plot,'Three flexible predictions '+(10-v)+', 10 and '+(10+v)+' liters. The simpler model always predicts 8.'),
        'Expected squared error · flexible '+fmt(flexible)+' L², simple 5 L².',
        'Three training samples give three guesses. Blue averages 10 L and red always predicts 8 L. Both face 1 L² of noise.'
      ]
    }],
    'regression-metrics':['A’s last forecast',6,12,1,7,10,' boxes',v=>{
      const miss=v-6, mae=miss/3, rmse=miss/Math.sqrt(3)
      return [
        bars(['A · MAE','A · RMSE','B · both'],[mae,rmse,2],4),
        (mae===2?'MAE ties.': 'MAE favors A.')+' RMSE favors '+(rmse>2?'B':'A')+'.',
        'Actual sales were 2, 4 and 6 boxes. A gets the first two right. B misses every day by 2.'
      ]
    }],
    'thresholds-roc-and-precision-recall':['Votes needed',1,12,1,7,4,'',v=>{
      const tp=catches[v-1],fp=falseAlarms[v-1],fn=10-tp
      return [
        bars(['Cracks found','False alarms','Misses'],[tp,fp,fn],20),
        '$'+(10*fn+fp)+' total cost · '+(tp+fp)+' reviews. Precision '+pc(tp/(tp+fp))+', recall '+pc(tp/10)+'.',
        'The same 200 gems have 10 cracks. Each miss costs $10 and each false alarm costs $1.'
      ]
    }],
    'probability-calibration':['Predicted late rate',0,100,5,60,80,'%',v=>{
      const p=v/100, score=.6*(1-p)**2+.4*p*p
      const plot=path('M46 111H374M46 111V12')+path('M46 111L374 11',blue,2)
        +path('M'+(46+328*p)+' '+(111-100*p)+'V51',red,3)+mark(46+328*p,51)
        +label(46,137,'0%','start')+label(210,137,'Predicted')+label(374,137,'100%','end')+label(38,56,'60%','end')
      return [
        svg(plot,'Observed late rate is 60%. Forecast is '+v+'%. The diagonal shows agreement.'),
        'Brier score '+fmt(score,4)+'. '+(v===60?'This group’s forecast matches its outcome.':(v>60?'Over':'Under')+' by '+Math.abs(v-60)+' percentage points in this group.'),
        'Six of ten orders were late. The red gap measures the difference from the blue line of perfect agreement.'
      ]
    }],
    'randomized-experiments':['Unlogged clickers',0,200,1,0,9,'',v=>{
      const corrected=(90+v)/1100
      return [
        bars(['Old page','New · reported','New · all users'],[8,10,100*corrected],30,'%'),
        (90+v)+' of 1,100 assigned visitors clicked. The corrected rate is '+fmt(corrected*100,2)+'%.',
        'The report shows 90 clicks among 900 visitors. How many of the missing 200 also clicked?'
      ]
    }],
    'testing-a-claim':['Wins out of 20',0,20,1,10,15,'',wins=>{
      const tail=binomial.slice(wins).reduce((sum,p)=>sum+p,0)
      const plot=binomial.map((p,k)=>{
        const h=550*p
        return rect(3+19.8*k,113-h,15,h,k>=wins?red:blue)
          +(k%5===0?label(10+19.8*k,137,k):'')
      }).join('')
      return [
        svg(plot,'Fair coin probabilities for 0 through 20 wins. The upper tail starts at '+wins+'.'),
        'Chance of '+wins+' or more wins in an even contest · '+prob(tail)+'.',
        'Each bar covers one possible win count. Add the red bars for the one-sided p-value.'
      ]
    }],
    'power-and-sample-size':['Target improvement',1,5,0.25,1,2,' min',v=>{
      // Standard normal quantiles at .975 and .80, kept at full precision for rounding.
      const needed=d=>2*(10*(1.959963984540054+.8416212335729143)/d)**2
      const x=d=>42+(d-1)*87, y=d=>111-100*needed(d)/1600
      const points=Array.from({length:81},(_,i)=>1+i/20)
      const plot=path('M42 10V111H390')+path(points.map((d,i)=>(i?'L':'M')+x(d)+' '+y(d)).join(''),blue,3)
        +mark(x(v),y(v))+[1,2,3,4,5].map(n=>label(x(n),136,n+' min')).join('')
        +label(57,18,'1,600 people','start')+label(34,115,'0','end')
      const n=Math.ceil(needed(v))
      return [
        svg(plot,'Required group size falls as the target change in minutes grows. '+n+' people per group.'),
        n+' people per group, '+(2*n)+' in total. Halving the target change roughly quadruples the sample.',
        'Target change in minutes along the bottom. The plan assumes a 10-minute standard deviation, 80% power and a two-sided 5% test.'
      ]
    }],
    'multiple-tests-and-stopping':['Independent tests',1,40,1,1,20,'',n=>{
      const risk=k=>1-.95**k
      const plot=path('M15 10V111H407')+Array.from({length:40},(_,i)=>{
        const h=risk(i+1)*105
        return rect(19+9.6*i,111-h,7,h,i===n-1?red:i<n?blue:'#dddacf')
      }).join('')+[1,10,20,30,40].map(k=>label(23+(k-1)*9.6,136,k)).join('')
      return [
        svg(plot,'Risk of one or more false positives rises to '+pc(risk(n))+' at '+n+' independent tests.'),
        pc(risk(n))+' chance of at least one false positive. Bonferroni cutoff per test · '+fmt(.05/n,5)+'.',
        'Each test starts at 5% and every null is true. The red bar shows the combined risk before any correction.'
      ]
    }],
    'confounding-and-standardization':['Hard cases',0,100,5,80,50,'%',v=>{
      const helped=90-.4*v,usual=80-.4*v
      return [
        bars(['Raw · help','Raw · usual','Same mix · help','Same mix · usual'],[54,76,helped,usual],100,'%'),
        'Help went from 22 points behind to 10 points ahead after matching the mix.',
        'The first two rates use different case mixes. The last two both use '+v+'% hard cases. Other hidden differences could still matter.'
      ]
    }],
    'paired-and-clustered-data':['New model wins',0,12,1,6,10,'',v=>{
      const other=12-v, tail=paired.slice(0,Math.min(v,other)+1).reduce((sum,p)=>sum+p,0)
      return [
        dots(Array.from({length:12},(_,i)=>i<v?'N':'O'),i=>i<v),
        'New '+(78+v)+'% correct, old '+(78+other)+'%. Exact paired p-value '+fmt(Math.min(1,2*tail),5)+'.',
        'Only 12 of 100 questions separate the models. N means only the new model got it right, O only the old. Both got 78 right together.'
      ]
    }],
    'censoring-and-survival':['Day',1,7,1,1,6,'',day=>{
      const x=d=>35+50*d,y=s=>113-90*s
      const rows=[[2,1],[3,0],[4,1],[6,1],[7,0]]
      let survival=1, remaining=rows.length, curve='M35 23', ticks=''
      for(const [time,event] of rows){
        if(time>day)break
        curve+='H'+x(time)
        if(event){
          survival*=(remaining-1)/remaining
          curve+='V'+y(survival)
        }else ticks+=path('M'+x(time)+' '+(y(survival)-7)+'v14',red,3)
        remaining--
      }
      const plot=path('M35 23V113H385')+path(curve+'H'+x(day),blue,3)+mark(x(day),y(survival),blue,4)+ticks
        +[0,1,2,3,4,5,6,7].map(d=>label(x(d),136,d)).join('')
        +label(49,16,'100%','end')+label(30,115,'0%','end')
      return [
        svg(plot,'Estimated retention through day '+day+' is '+pc(survival)+'. Cancellations lower the curve.'),
        'Estimated retention '+pc(survival)+' · '+remaining+' still under observation after day '+day+'.',
        'Blue steps mark cancellations. A red tick ends follow-up for one person without counting a cancellation.'
      ]
    }]
  }
}
