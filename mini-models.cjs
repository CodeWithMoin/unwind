// Each worked value uses the same units and inputs as the accompanying lesson.
module.exports = function modelExamples({fmt, pc, svg}) {
  const blue = '#2659a0', red = '#b63920', ink = '#23241f', faint = '#bcb8ab'
  const line = (x1,y1,x2,y2,color=faint,width=1,dash='') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash||'none'}"/>`
  const dot = (x,y,color,r=5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
  const text = (x,y,s,anchor='middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`
  return {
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
