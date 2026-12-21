const assert=require('node:assert/strict')
// Use the original markets. The shipped backdrop is rounded for display.
assert(process.env.ADVERTISING_CSV,'Set ADVERTISING_CSV to the ISL Advertising.csv file')
const [header,...rows]=require('node:fs').readFileSync(process.env.ADVERTISING_CSV,'utf8').replaceAll('"','').trim().split(/\r?\n/)
const keys=header.split(',')
const ads=rows.map(row=>{const a=row.split(',');return [+a[keys.indexOf('TV')],+a[keys.indexOf('sales')]]})
assert.equal(ads.length,200)
const avg=f=>ads.reduce((s,[tv,sales])=>s+f(tv,sales),0)/ads.length
const x=avg(tv=>tv),y=avg((tv,sales)=>sales),sd=Math.sqrt(avg(tv=>(tv-x)**2))
function train(rate){
 let weight=0
 const path=[]
 for(let k=0;k<=6;k++){
  const error=(tv,sales)=>y+weight*(tv-x)/sd-sales
  path.push([weight*1000/sd,avg((tv,sales)=>error(tv,sales)**2)])
  weight-=rate*2*avg((tv,sales)=>error(tv,sales)*(tv-x)/sd)
 }
 return path
}
const min=train(.5)[1][1],max=train(1.05)[6][1]
require('./proof-scenes.cjs')('regression',{
 'gradient-descent'(stage,{v,values,dots},close){
  if(!stage){
   const [[,base],[s,l]]=train(v)
   close(values[0],s);close(values[1],base);close(values[2],l)
   close(dots[1][1],121-(l-min)*98/(base-min)/1.44,.0001)
   close(dots[1][0],25+300*v/1.1,.0001)
  }else if(stage===1){
   assert.equal(dots.length,42)
   ;[.25,.5,.75,1,1.05,v].forEach((r,row)=>{
    train(r).forEach(([,loss],j)=>{
     close(dots[7*row+j][1],42+30*row-(loss-min)*24/(max-min),.0001)
    })
   })
   close(values[1],train(v)[6][1],.00501)
   close(values[0],1-2*v)
  }else{
   assert.equal(dots.length,14)
   ;[.5,4].forEach((a,k)=>{
    let e=1
    for(let i=0;i<=6;i++){
     close(dots[k*7+i][1],72-20*e,.0001)
     e-=v*a*e
     if(i===0)close(values[k],e,.00051)
    }
   })
  }
 }
})
