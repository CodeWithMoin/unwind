;(()=>{
 const q=s=>document.querySelector(s)
 const fmt=x=>x.toFixed(2),pct=x=>(x*100).toFixed(2)+'%'
 const methods={
  prior(t){
   const tau=t/10,lambda=1/(tau*tau),w=10/(5+lambda)
   return [tau.toFixed(1),2,w,fmt(2),fmt(w),2,'Penalty λ = '+lambda.toFixed(3)+'. Posterior standard deviation of the slope = '+(1/Math.sqrt(5+lambda)).toFixed(3)+'.']
  },
  discriminant(t){
   const s=t/10,a=1/(1+Math.exp(6)),b=1/(1+s*Math.exp(8/(s*s)-2))
   return [s.toFixed(1),a,b,pct(a),pct(b),1,'At x = −3 the separate-spread rule picks '+(b>.5?'B':'A')+' at a 50% threshold.']
  },
  slack(t){
   const c=t/20,w1=1-c/2,w2=Math.min(1,2*c)
   return [fmt(c),c,2*(1-w2),fmt(c),fmt(2*(1-w2)),2,'Budget solution w = '+w1.toFixed(3)+'. Penalty solution w = '+fmt(w2)+'. Both predict the two labels correctly.']
  },
  pcr(t){
   const a=t/10,v=Math.max(a*a,1)/(1+a*a),score=a<=1?1:0
   return [a.toFixed(1),v,score,pct(v),fmt(score),1,a===1?'Tie. We pick x₂ here. Either axis is a valid first component.':'First component follows '+(a<1?'x₂, the signal.':'x₁, the irrelevant feature.')]
  }
 }
 for(const [name,calc] of Object.entries(methods)){
  const group=q('#'+name),input=group.querySelector('input')
  function paint(){
   const [value,a,b,left,right,max,story]=calc(input.valueAsNumber)
   input.setAttribute('aria-valuetext',value)
   group.querySelector('output').textContent=value
   group.querySelectorAll('.pairRow').forEach((row,i)=>{
    row.querySelector('i').style.width=100*(i?b:a)/max+'%'
    row.querySelector('b').textContent=i?right:left
   })
   group.querySelector('.pairResult').textContent=story
  }
  group.querySelector('button').onclick=()=>{input.value=input.defaultValue;paint()}
  input.oninput=paint;paint()
 }
})()
