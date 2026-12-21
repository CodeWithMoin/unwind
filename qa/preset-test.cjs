const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const ML=require('../src/client/labs/models.js')
const cases={}
function add(id,shape,noise,from,to,change,method=id){
 const lab=Object.keys(ML.labs).find(x=>ML.labs[x].methods[id])
 const {train,test}=ML.data(lab,shape,noise,47)
 const before={method:id,shape,noise,params:from},after={method,shape,noise,params:to}
 const [a,b]=[before,after].map(({method,params})=>{
  const m=ML.fit(lab,method,train,params)
  for(const key of Object.keys(params))assert.equal(m.params[key],params[key])
  return m
 })
 const [m1,m2]=[a,b].map(m=>ML.metrics(m,test).map(x=>x[1]))
 console.log(id.padEnd(15),m1.join(' / '),' → ',m2.join(' / '))
 switch(lab){
  case 'regression':
   assert(+m2[0]<+m1[0]&&+m2[1]>+m1[1]);break
  case 'trees':case 'classification':
   assert(parseFloat(m2[0])>parseFloat(m1[0])&&+m2[1]>+m1[1]);break
  case 'clustering':
   if(id==='hierarchical'){
    for(const [m,counts] of [[a,[1,3,52,54,55]],[b,[55,55,55]]]){
     const sizes=m.centers.map((_,i)=>m.labels.filter(v=>v===i).length)
     assert.deepEqual(sizes.sort((x,y)=>x-y),counts)
    }
   }else{
    assert(b.labels.every((v,i)=>v===train[i].c))
    assert.equal(a.centers.length,id==='dbscan'?1:2)
    if(id==='kmeans')assert(a.labels.some((v,i)=>v!==train[i].c)&&a.labels.some((v,i)=>v===train[i].c))
   }
   break
  case 'descent':assert(+m2[1]<+m1[1]);break
  case 'pca':assert(parseFloat(m2[0])>parseFloat(m1[0]));break
 }
 cases[id]={before,after,change}
}
add('linear',0,10,{},{degree:5},'A fifth-degree curve can turn where the straight line misses. Test error falls on these points. Predictions beyond the edges can still be unstable.','polynomial')
add('polynomial',0,35,{degree:12},{degree:5},'Reducing the degree from 12 to 5 smooths the wiggles near both ends. Enough flexibility remains to follow the main bend.')
add('ridge',0,10,{degree:5,lambda:1},{degree:5,lambda:.005},'A smaller L2 penalty lets the same five powers fit the peaks again. Too little shrinkage can make predictions sensitive to noise.')
add('lasso',0,10,{degree:5,lambda:.2},{degree:5,lambda:.01},'Reducing the L1 penalty brings back terms that capture the bend. The new curve uses more inputs from the same five powers.')
add('logistic',1,10,{lambda:.01},{gamma:5,cost:2},'An RBF support vector machine can draw a closed boundary around the inner ring. One straight cut cannot separate these groups.','svm')
add('knn',1,40,{k:1},{k:7},'Seven neighbors vote instead of one. Isolated votes carry less weight, but a larger neighborhood could blur the inner ring.')
add('svm',1,35,{gamma:20,cost:10},{gamma:5,cost:2},'Lower gamma broadens each dot’s influence. A lower cost also lets the boundary leave a few unusual dots on the other side.')
add('bayes',0,35,{smoothing:0},{smoothing:.08},'Raising the variance floor broadens a narrow bell curve. A few test decisions improve, though the model still misses part of a crescent.')
add('cart',1,30,{leaf:1,depth:10},{leaf:5,depth:10},'Requiring five training dots per leaf blocks boxes that isolate a single dot. The maximum depth stays the same.')
add('forest',0,10,{trees:17,depth:1},{trees:17,depth:6},'Each tree can now split on both coordinates along a path. The same 17 trees can capture opposite corners of the pattern.')
add('boosting',2,34,{trees:20,depth:2,rate:1},{trees:20,depth:2,rate:.2},'Every new tree now contributes a fifth of its correction. The smaller updates leave a smoother boundary after the same 20 trees.')
add('kmeans',1,4,{k:2,steps:25},{eps:.15,minPts:4},'DBSCAN links crowded neighborhoods along each crescent. Both fits report two clusters, but only the new colors follow both curves.','dbscan')
add('dbscan',1,4,{eps:.3,minPts:4},{eps:.15,minPts:4},'Halving the radius breaks the bridge between the two crescents. Each still has enough nearby dots to stay connected.')
add('hierarchical',0,10,{k:5},{k:3},'Cutting the hierarchy at three groups joins the isolated dot to a larger group. Check whether a rare point is meaningful before merging it.')
add('pca',0,10,{angle:75},{angle:0},'Aligning the projection with the first principal component retains the most spread along a line. A single direction can still hide a ring.')
add('descent',0,10,{steps:12,rate:.95},{steps:12,rate:.2},'A smaller learning rate keeps the intercept from jumping across its target. The slope moves more slowly, but total error is lower at step 12.')
assert.equal(Object.keys(cases).length,16)
assert.deepEqual(cases,require('../cases.json'))
