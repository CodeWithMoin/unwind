module.exports = function appliedExamples({fmt,pc,bars,svg,dots}){
 const blue='#2659a0',red='#b63920',ink='#23241f',grey='#bab7aa'
 const label=(x,y,text)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+text+'</text>'
 const line=(d,c,width=2)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+width+'"/>'
 const dot=(x,y,c,r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 return {
  'hierarchical-clustering':['Merges',0,3,1,0,2,'',n=>{
   const x=[45,143,241,339],h=[2,8,43/3],y=h.map(d=>113-6*d)
   const tree=[[x[0],113,x[1],113],[94,y[0],x[2],113],[167.5,y[1],x[3],113]]
   let pic=tree.map(([a,b,c,d],j)=>
    line('M'+a+' '+b+'V'+y[j]+'H'+c+'V'+d,j>=n?grey:blue,j>=n?1.5:3)+
    (j<n?label((a+c)/2,y[j]-6,fmt(h[j])):'')).join('')
   pic+=[60,62,69,78].map((song,i)=>dot(x[i],113,i<=n&&n?blue:ink,5)+label(x[i],138,song)).join('')
   const note=['The closest tempos differ by 2 beats per minute.','The next gap is the average of 9 and 7.','The gap to 78 is now (18 + 16 + 9) / 3.','All four songs now share one group.'][n]
   return [svg(pic,n+' merges of four songs by average tempo gap'),['Four separate songs.','60 and 62 merge at a gap of 2.','69 joins the pair at 8, leaving two groups.','78 joins last at an average gap of 14.33.'][n],note+' Higher joins mean larger average gaps.']
  }],
  dbscan:['Radius',0.5,4.2,0.1,0.5,1.1,' m',r=>{
   const p=[0,1,2,3,7],x=v=>75+44*v,near=v=>p.filter(w=>Math.abs(v-w)<=r)
   const cores=p.filter(v=>near(v).length>=3)
   const kind=v=>cores.includes(v)?'Core':cores.some(c=>Math.abs(c-v)<=r)?'Edge':'Noise'
   let s=line('M18 74H402',grey,1)
   s+=line('M'+x(3-r)+' 43V33H'+x(3+r)+'V43',red)
   s+=label(x(3),21,'Reach from 3 m')
   s+=p.map(v=>{
    const k=kind(v)
    return dot(x(v),74,k==='Core'?blue:k==='Edge'?red:grey,7)+label(x(v),103,v)+label(x(v),127,k)
   }).join('')
   const count=near(3).length
   return [svg(s,'Marker types at radius '+r+' metres. '+p.map(v=>v+' '+kind(v)).join(', ')),
    'The marker at 3 m counts '+count+' including itself. '+(kind(3)==='Core'?'It can extend a group.':kind(3)==='Edge'?'It joins a nearby core point.':'No core point can reach it.'),
    'Three markers in reach make a core point. Edge means a border point. Try a radius of 4 m and watch the marker at 7.']
  }],
  'gaussian-mixtures':['Waits from route A',0,100,5,25,75,'%',v=>{
   const a=v/100*.10,b=(1-v/100)*.30,credit=a/(a+b)
   return [bars(['A credit','B credit'],[100*credit,100*(1-credit)],100,'%'),
    'Route A receives '+pc(credit)+' of the credit for this wait.',
    'Multiply the curve heights by the route shares. A gives '+fmt(a,3)+' and B gives '+fmt(b,3)+'. Divide each by their sum.']
  }],
  'anomaly-detection':['Boxes reviewed',10,50,10,10,20,'',n=>{
   const caught=[0,6,8,8,9,10][n/10]
   return [dots(Array.from({length:10},(_,i)=>i+1),i=>i<caught),
    'Found '+caught+' of 10 mistakes. Recall is '+pc(caught/10)+' and precision is '+pc(caught/n)+'.',
    'Outlined dots are caught mistakes. The other '+(n-caught)+' inspections were false alarms. This example assumes a fixed review order.']
  }],
  forecasting:['Last forecast',25,46,1,26,34,' rolls',v=>{
   const actual=[35,33,37],guess=[32,34,v],y=n=>120-4.4*(n-24)
   const mae=(4+Math.abs(v-37))/3
   const picture=actual.map((value,i)=>{
    const x=80+130*i
    return line('M'+x+' '+y(value)+'V'+y(guess[i]),ink,2)+dot(x,y(value),blue,7)+dot(x,y(guess[i]),red,4)+label(x,138,'Week '+(i+2))
   }).join('')
   return [svg(picture,'Actual sales 35, 33, 37. Forecasts 32, 34, '+v+'.'),
    'Average miss is '+fmt(mae)+' rolls. The previous-Monday rule misses by '+fmt(11/3)+' rolls on average.',
    'Blue shows sales and red shows forecasts. The first two gaps are 3 and 1 rolls. The last gap is '+Math.abs(v-37)+'.']
  }],
  'ranking-recommendations':['Suggestions shown',1,6,1,1,3,'',k=>{
   const words=['badminton','tournament','golf','volleyball','Wimbledon','championships']
   const relevant=[true,false,true,true,false,false],hits=relevant.slice(0,k).filter(Boolean).length
   const picture=words.map((word,i)=>{
    const x=72+138*(i%3),y=18+69*Math.floor(i/3)
    return '<g opacity="'+(i<k?1:.42)+'">'+label(x,y,(i+1)+'. '+word)+
     line('M'+(x-51)+' '+(y+10)+'h102',i>=k?grey:relevant[i]?blue:red,i<k?4:1)+
     label(x,y+31,i>=k?'Hidden':relevant[i]?'Sport':'Other')+'</g>'
   }).join('')
   return [svg(picture,'Suggestions for tennis. '+hits+' of the first '+k+' are sports.'),
    'Precision@'+k+' = '+hits+' / '+k+' = '+pc(hits/k)+'.',
    'Read across each row. Only names of sports count. Wimbledon names a place or an event.']
  }],
  'causal-experiments':['Returns with reminder',70,160,5,100,130,'',v=>{
   const p=v/500,d=100*(p-.2),e=196*Math.sqrt((p*(1-p)+.16)/500)
   const x=n=>170+12*n,lo=d-e,hi=d+e
   let art=line('M26 103H386',grey)+line('M170 18V103',ink,1)
   for(const n of [-10,-5,0,5,10,15])art+=label(x(n),125,n)
   art+=line('M'+x(lo)+' 52v20m0 -10H'+x(hi)+'m0 -10v20',blue,3)+dot(x(d),62,red,7)
   return [svg(art,'Estimated change and 95% interval in percentage points.'),
    'Estimated change of '+fmt(d,1)+' percentage points. The approximate 95% interval runs from '+fmt(lo,1)+' to '+fmt(hi,1)+'.',
    'Each group has 500 readers. The comparison group returns 100 books. The black line marks zero change. '+(lo<=0&&hi>=0?'The interval includes zero.':'The interval excludes zero.')]
  }],
  'deployment-drift':['Handwritten labels',0,100,10,10,40,'%',v=>{
   const hand=10*v,print=1000-hand,errors=.25*hand+.05*print
   return [bars(['Printed errors','Handwritten errors','All errors'],[.05*print,.25*hand,errors],250),
    errors+' mistakes per 1,000 labels. Overall error is '+pc(errors/1000)+'.',
    'The rates stay fixed at 5% of '+print+' printed labels and 25% of '+hand+' handwritten labels. Only the mix changes.']
  }]
 }
}
