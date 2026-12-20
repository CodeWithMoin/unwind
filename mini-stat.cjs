// Numeric examples for statistical inference.
// All helpers live inside the factory so its source can run in a static page.
module.exports = function statExamples({fmt, pc, bars, svg, dots}) {
  const blue='#2659a0', red='#b63920', ink='#23241f', line='#b9b6aa'
  const path=(d,color=line,width=1.5)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>'
  const mark=(x,y,color=red,r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>'
  const label=(x,y,s,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+ink+'">'+s+'</text>'
  const rect=(x,y,w,h,color)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'"/>'
  const coin=n=>{
    const p=[2**(-n)]
    for(let k=1;k<=n;k++)p.push(p[k-1]*(n-k+1)/k)
    return p
  }
  const prob=p=>p<0.0001?'under 0.01%':p>0.9995&&p<1?'over 99.95%':fmt(p*100,2)+'%'
  const binomial=coin(20), paired=coin(12)
  return {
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
