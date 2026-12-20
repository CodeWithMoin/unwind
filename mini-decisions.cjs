module.exports=function decisionExamples({fmt,pc,bars,svg}){
 return {
  'off-policy-evaluation':['Fans shown the tutorial',0,100,10,80,20,' of 100',n=>{
   const clicks=n/10
   const raw=(40+clicks)/(80+n)
   const rate=n?(40/.8+clicks/(n/100))/200:null
   const picture=bars(n?['Raw rate','Weighted rate']:['Raw rate'],n?[fmt(100*raw,1),fmt(100*rate,1)]:[100*raw],50,'%')
   if(!n)return [picture,'No fans saw the tutorial. The rate for everyone is unknown.','The raw 50% describes learners alone. Move right to give fans a chance to see the tutorial.']
   return [picture,'Raw clicks reach '+pc(raw)+' of those shown the tutorial. Weighting gives '+pc(rate)+' for the full audience.',
    'Learners clicked 40 of 80 times. Fans clicked '+clicks+' of '+n+' times. Each fan click now counts as '+fmt(100/n,2)+' weighted clicks.']
  }],
  'treatment-uplift':['School shortages with a van',5,50,1,38,24,' of 100',n=>{
   const a=5,b=40-n,change=b-a
   const margin=(p,q)=>196*Math.sqrt((p*(1-p)+q*(1-q))/100)
   const sa=margin(.7,.65),sb=margin(.4,n/100)
   const x=v=>114+4.1*(v+25)
   const row=(name,value,e,y,c)=>'<text x="5" y="'+(y+5)+'">'+name+'</text><path d="M'+x(value-e)+' '+y+'H'+x(value+e)+'" stroke="'+c+'" stroke-width="3"/><circle cx="'+x(value)+'" cy="'+y+'" r="6" fill="'+c+'"/>'
   const drawing='<path d="M'+x(0)+' 5V102M111 102H412" stroke="#85847a" fill="none"/>'+row('Stadium',a,sa,27,'#2659a0')+row('School',b,sb,75,'#b63920')+[-20,0,20,40].map(v=>'<text text-anchor="middle" x="'+x(v)+'" y="128">'+v+'</text>').join('')
   const lead=change===0?'The estimates tie.':(change>0?'School':'Stadium')+' leads by '+Math.abs(change)+' percentage '+(Math.abs(change)===1?'point.':'points.')
   const half=Math.hypot(sa,sb)
   return [svg(drawing,'Estimated reduction in shortage risk, in percentage points. Stadium 5, school '+b+'.'),
    'Risk reduction in points · Stadium 5, school '+b+'. '+lead,
    'Dots show estimated reductions. Lines show approximate 95% intervals. The school minus stadium interval runs from '+fmt(change-half,1)+' to '+fmt(change+half,1)+' points.']
  }]
 }
}
