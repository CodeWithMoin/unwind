// Each worked value uses the same units and inputs as the accompanying lesson.
module.exports = function modelExamples({fmt, pc, bars, svg}) {
  const blue = '#2659a0', red = '#b63920', ink = '#23241f', faint = '#bcb8ab'
  const line = (x1,y1,x2,y2,color=faint,width=1,dash='') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash||'none'}"/>`
  const dot = (x,y,color,r=5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
  const text = (x,y,s,anchor='middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`
  const path = (x,y,start,stop,color) => {
    const d=Array.from({length:121},(_,i)=>{
      const t=start+(stop-start)*i/120
      return (i?'L':'M')+fmt(x(t))+','+fmt(y(t))
    }).join('')
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.6"/>`
  }
  return {
    'gaussian-naive-bayes':['Sensor reading',-2,4,.1,0,2,'',v=>{
      const x=t=>36+(t+2)*58
      const y=(t,mean)=>116-84*Math.exp(-.5*(t-mean)**2)
      const ratio=Math.exp(2*v-2),posterior=ratio/(9+ratio)
      let graph=line(27,116,393,116)
      for(const [mean,color,label] of [[0,blue,'Normal'],[2,red,'Faulty']]){
        graph+=text(x(mean),20,label)+path(x,t=>y(t,mean),-2,4,color)
      }
      graph+=line(x(v),26,x(v),116,ink,1.5,'3 3')
      for(const mean of [0,2])graph+=dot(x(v),y(v,mean),mean?red:blue,mean?3.5:5.5)
      for(let t=-2;t<=4;t++)graph+=text(x(t),139,t)
      return [svg(graph,'Two bell curves centered at 0 and 2. The selected reading is '+v+'.'),
        'Fault probability = '+pc(posterior)+'. '+(v===1?'Both curves have the same height, so the probability stays at 10%.':'The faulty density is '+fmt(ratio,3)+' times the normal density.'),
        'The curves show readings within each group. The calculation also uses the starting odds of one faulty machine to nine normal ones.']
    }],
    'kernel-svm':['RBF gamma',.25,6,.25,.25,4,'',gamma=>{
      const near=Math.exp(-gamma*.25),far=Math.exp(-gamma)
      return [bars(['Distance 0.5','Distance 1'],[near,far],1),
        'At twice the distance, similarity falls from '+fmt(near,3)+' to '+fmt(far,3)+'.',
        'Only gamma changes. Higher values make the influence of a training point fade more quickly with distance.']
    }],
    'gradient-boosting':['Learning rate',0,1,.05,0,.5,'',rate=>{
      const p=1/(1+Math.exp(-rate)),x=v=>42+1344*(v-.5)
      let graph=text(42,20,'Start','start')+text(378,20,'3 of 4 urgent','end')
      graph+=line(42,53,378,53,faint,3)+line(42,53,x(p),53,blue,6)
      for(let i=0;i<=5;i++){
        const q=.5+.05*i
        graph+=line(x(q),44,x(q),64,ink)+text(x(q),86,pc(q))
      }
      graph+=line(378,27,378,44,ink,1,'3 3')+dot(x(p),53,red,7)
      graph+=text(210,125,'Updated log odds = 0 + '+rate+' × 1')
      return [svg(graph,'The probability moves from 50 percent to '+pc(p)+'. The observed fraction is 75 percent.'),
        'After one tree the probability is '+fmt(p,4)+' ('+pc(p)+').',
        'The tree adds to the log odds. The red dot shows the probability after the sigmoid converts those log odds back to a fraction.']
    }],
    'model-interpretation':['Correct after shuffle',60,100,1,88,72,' of 100',correct=>{
      const drop=88-correct
      function grid(left,n,label,color){
        let drawing=text(left+50,16,label+' · '+n)
        for(let i=0;i<100;i++){
          const x=left+11*(i%10),y=28+11*Math.floor(i/10)
          drawing+=`<rect x="${x}" y="${y}" width="8" height="8" rx="1" fill="${i<n?color:'#dfdcd2'}"/>`
        }
        return drawing
      }
      const units=Math.abs(drop)===1?' point':' points'
      return [svg(grid(51,88,'Original',blue)+grid(263,correct,'Shuffled',red),'Correct predictions out of 100. Before 88, after '+correct+'.'),
        'Accuracy '+(drop===0?'stays at 88%.':(drop>0?'drops':'rises')+' by '+Math.abs(drop)+' percentage'+units+'.')+' Importance = '+drop+' pp.',
        'Each colored square counts one correct prediction. Vary the hypothetical shuffle result. The fitted model and 100 parcel labels stay fixed.']
    }]
  }
}
