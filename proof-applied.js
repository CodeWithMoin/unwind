// Examples for evaluating forecasts, recommendations and decisions.

 function horizonProof(days,stage){
  const source=[
   'Illustration · Each fork is a rise or fall. Larger dots mean a greater chance of that count. Horizontal axis = weeks ahead.',
   'Typical error (RMSE) in rolls · Blue = changes accumulate. Red dashed line = a fresh start each week. Both forecast 37 rolls.',
   'Smarket · RMSE in Up days. Dashed line = expected spread for fair independent days. Solid line = errors from the first 243 start dates in 2005.'
  ][stage]
  const forecast=h=>h/2
  const observed=h=>Math.sqrt(total(Array.from({length:243},(_,i)=>(total(days.slice(i,i+h))-forecast(h))**2))/243)
  const expected=h=>Math.sqrt(h)/2
  const measured=stage===2?Array.from({length:10},(_,i)=>observed(i+1)):null
  function draw(v){
   if(!stage){
    const xyz=(i,k)=>[31+i*45,108-14*(2*k-i)]
    let branches='',marks='',ways=[1]
    for(let i=0;i<=v;i++){
     for(let k=0;k<=i;k++){
      const a=xyz(i,k)
      if(i<v)for(let b of [k,k+1])branches+=trace([a,xyz(i+1,b)],'#c4bfb1')
      else marks+=labelAt(a[0]+16,a[1]+5,37+4*(2*k-i),'start')
      marks+=spot(...a,i===v?colors[1]:colors[0],3+7*Math.sqrt(ways[k]/2**i))
     }
     ways=Array.from({length:i+2},(_,j)=>(ways[j-1]||0)+(ways[j]||0))
    }
    return figureSvg(240,branches+marks+labelAt(17,113,'37','end')+Array.from({length:v+1},(_,i)=>labelAt(xyz(i,0)[0],231,i)).join(''))
   }
   const max=stage===1?9:10,scale=stage===1?9:70
   const x=h=>32+(h-1)*300/(max-1),y=u=>135-scale*u
   const lines=stage===1?[h=>4*Math.sqrt(h),()=>4]:[h=>measured[h-1],expected]
   return figureSvg(172,trace([[32,12],[32,135],[332,135]],'#aaa597')+
    (stage===1?[0,4,8,12]:[0,.5,1,1.5]).map(t=>labelAt(26,y(t)+5,t,'end')).join('')+
    trace([[x(v),12],[x(v),135]],'#aaa597',true)+
    lines.map((line,i)=>trace(Array.from({length:max},(_,j)=>[x(j+1),y(line(j+1))]),colors[i],!!i)+spot(x(v),y(line(v)),colors[i],6-i*2)).join('')+
    Array.from({length:max},(_,j)=>labelAt(x(j+1),159,j+1)).join(''))
  }
  function render(v){
   if(!stage)return {display:v,values:[['Paths',2**v],['Average',37],['Range',(37-4*v)+'–'+(37+4*v)]],
    hint:v%2?'37 is the average across all paths, even though this week no path ends at 37.':'A rise then a fall and a fall then a rise reach the same count. All '+2**v+' paths are equally likely.'}
   if(stage===1)return {display:v,values:[['Accumulate',number(4*Math.sqrt(v),2)],['Fresh start','4.00']],
    hint:`Adding ${v} independent changes gives a squared error of ${v*16} rolls² on average. With a fresh start, only the last change matters.`}
   return {display:v,values:[['Forecast',number(forecast(v),1)],['Coin RMSE',number(expected(v),3)],['2005 RMSE',number(measured[v-1],3)]],
    hint:v===1?'A guess of half an Up day misses by half a day whether the market goes up or down.':'Consecutive forecasts overlap by '+(v-1)+(v===2?' day.':' days.')+' The 243 errors are related. A close match here cannot prove independence.'}
  }
  return {source,draw,render}
 }
 const appliedFigures={'forecasting':horizonProof,}
