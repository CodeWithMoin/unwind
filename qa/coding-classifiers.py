"""Independent Python workbook checks and a finite difference gradient check."""
from math import isclose
import subprocess, json, sys
sys.dont_write_bytecode=True
sys.path.insert(0,'practice')
from solutions import logistic_gradient, best_split, choose_threshold
code="""
const calc=require('./coding-classifiers.cjs').calculate()
const out={grads:[],trees:[],costs:[]}
for(let m=0;m<3;m++){
 for(let w=-20;w<=20;w++)for(let j=0;j<=10;j++){
  const {X,y,weights,loss,dw,db}=calc.gradient(m,w/10,j/10)
  out.grads.push([X,y,weights,j/10,loss,dw,db])
 }
 for(let n=1;n<=3;n++){
  const {x,y,best}=calc.tree(m,n)
  out.trees.push([x,y,n,best&&[best.v,best.gain]])
 }
}
for(let cap=0;cap<4;cap++)for(let u=0;u<=6;u++)for(let v=0;v<=6;v++){
 const {y,scores,best}=calc.threshold(cap,u,v)
 out.costs.push([y,scores,u,v,cap,[best.cut,best.cost,best.reviews]])
}
console.log(JSON.stringify(out))
"""
result=json.loads(subprocess.check_output(['node','-e',code]))
for x,y,w,l,loss,dw,db in result['grads']:
    ref,grad,bias=logistic_gradient(x,y,w,0,l)
    assert all(isclose(a,b,rel_tol=1e-10,abs_tol=1e-14) for a,b in zip([ref,bias]+grad,[loss,db]+dw))
    for i,d in enumerate(dw+[db]):
        def value(h):
            p=w+[0]
            p[i]+=h
            return logistic_gradient(x,y,p[:-1],p[-1],l)[0]
        assert isclose((value(1e-6)-value(-1e-6))/2e-6,d,rel_tol=1e-6,abs_tol=4e-7)
for x,y,n,a in result['trees']:
    expected=best_split(x,y,n)
    if a is None:
        assert expected is None
    else:
        assert expected[0]==a[0] and isclose(expected[1],a[1])
for y,s,u,v,cap,(cut,cost,reviews) in result['costs']:
    assert choose_threshold(y,s,u,v,cap)==(float('inf') if cut is None else cut,cost,reviews)
print('PASS Python, finite differences, ties, minimum sizes and cost constraints', {k:len(v) for k,v in result.items()})
