// One entry per recipient / donor combination. The predictors and target for
// each validation row are fixed except for years of experience.
const models=require('../examples/mini-models.cjs')
const {shuffle}=models.calculate(models.data)
const trials=Array.from({length:8},(_,j)=>shuffle(j).rows)
const moves=trials.map((_,i)=>trials.map((_,j)=>{
 const {replacement,pred,actual}=trials[(j-i+8)%8][i]
 return [replacement,pred,actual,(pred-actual)**2]
}))
// Tally at build time. A donor index can be used once, even when the same
// years value occurs on multiple rows. Ship only binned counts.
const counts=Array(36).fill(0)
function walk(i,used,s){
 if(i===8){
  const index=Math.floor(s/8*20)
  if(index>=counts.length)throw Error('Shuffle outside plot range')
  counts[index]++
  return
 }
 for(let j=0;j<8;j++)if(!(used&(1<<j)))walk(i+1,used|(1<<j),s+moves[i][j][3])
}
walk(0,0,0)
module.exports={moves,counts}
