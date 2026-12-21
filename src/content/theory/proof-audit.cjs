// Exact equal-tailed confidence sets, inverted from counts without replacement.
// Fix the review and audit budgets before looking at any audit outcomes.
const N=1980,n=198,missed=67
const choose=(m,k)=>{
 if(k<0||k>m)return 0n
 let value=1n
 for(let i=1;i<=Math.min(k,m-k);i++)value=value*BigInt(m-i+1)/BigInt(i)
 return value
}
const denominator=choose(N,n)
const intervals=Array.from({length:21},()=>[Infinity,-Infinity])
let probability=[]
for(let M=0;M<=N;M++){
 // At least k of the n sampled cards must be misses when fewer than n
 // non-misses exist. Compute the next count from its predecessor.
 const a=Math.max(0,n-N+M),b=Math.min(M,n)
 if(a>20)break
 let count=choose(M,a)*choose(N-M,n-a),below=0n
 for(let k=a;k<=b;k++){
  const through=below+count
  if(k<=20&&through*40n>=denominator&&(denominator-below)*40n>=denominator){
   intervals[k][0]=Math.min(intervals[k][0],M)
   intervals[k][1]=M
  }
  if(M===missed)probability.push(Number(count)/Number(denominator))
  below=through
  if(k<b)count=count*BigInt((M-k)*(n-k))/BigInt((k+1)*(N-M-n+k+1))
 }
 if(below!==denominator)throw Error('Incomplete audit distribution')
}
module.exports={intervals,probability}
