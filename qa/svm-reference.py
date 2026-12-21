"""Recreate ISL 9's scatterplot fits with numpy and scikit-learn.
From the repository root: python qa/svm-reference.py [--write]
The seven two-dimensional observations are from ISL (2013) exercise 9.3.
The added point, two rings and third class are our illustrative augmentations.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from sklearn.svm import SVC

base=np.array([[3,4],[2,2],[4,4],[1,4],[2,1],[4,3],[4,1]])
labels=np.array([1,1,1,1,-1,-1,-1])
def fit(x,y,c):
    return SVC(C=c,kernel='linear',tol=1e-10).fit(x,y)


def weights(model):
    return np.r_[model.coef_[0],model.intercept_].round(9).tolist()


hard=fit(base,labels,100)
np.testing.assert_allclose(weights(hard),[-2,2,1],atol=1e-7)
assert sorted(hard.support_.tolist())==[1,2,4,5]
soft_x=np.vstack((base,[3,1.5]))
soft_y=np.r_[labels,1]
penalties=[.125,.25,.5,1,8]
soft=[fit(soft_x,soft_y,c) for c in penalties]
center=np.array([-1,2])


def ring(r,n):
    t=np.arange(n)*2*np.pi/n
    return np.column_stack((np.cos(t),np.sin(t)))*r+center


radial_x=np.vstack([center,ring(1,8),ring(2.6,12)]).round(8)
radial_y=np.r_[np.ones(9),-np.ones(12)]
gammas=[.03,.2,1,5]
models=[SVC(C=2,gamma=g,tol=1e-10).fit(radial_x,radial_y) for g in gammas]
radial=[]
for model in models:
    beta=np.zeros(len(radial_x))
    beta[model.support_]=model.dual_coef_[0]
    radial.append(np.r_[model.intercept_[0],beta].round(9).tolist())
X=np.vstack([base,[[.5,.5],[.5,2],[1,1]]])
Y=np.array([0,0,0,0,1,1,1,2,2,2])
pairs=[(0,1),(0,2),(1,2)]
ovo=[]
for i,j in pairs:
    sel=(Y==i)|(Y==j)
    ovo.append(fit(X[sel],np.where(Y[sel]==i,1,-1),1))
ova=[fit(X,np.where(Y==j,1,-1),1) for j in range(3)]
data=dict(soft=list(map(weights,soft)),radial=radial,points=radial_x.tolist(),
          pairwise=list(map(weights,ovo)),rest=list(map(weights,ova)))
print('Soft weights',data['soft'])
print('Kernel fits', [(g, int(np.sum(model.predict(radial_x)==radial_y))) for g,model in zip(gammas,models)])
print('Pairwise',data['pairwise'],'rest',data['rest'])


if Path(__file__).parent.name=='qa':
    path=Path(__file__).resolve().parents[1]/'isl-9.cjs'
    text=path.read_text()
    for name,values in data.items():
        marker='/*'+name+'*/'
        new=marker+json.dumps(values,separators=(',',':'))
        if '--write' in sys.argv:
            text,count=re.subn(re.escape(marker)+r'[^\n]+',new,text)
            assert count==1,name
        else:
            array=re.search(re.escape(marker)+r'([^\n]+)',text)
            assert array,name
            np.testing.assert_allclose(json.loads(array[1]),values,atol=1e-7)
    if '--write' in sys.argv:
        path.write_text(text)

# Verify the hard margin over a sweep of candidate lines.
# For red point 2 and blue point 5, the bisector of their midpoint alone
# does not prove optimality. Instead compare (2.5,2.5) on the red hull
# against (3,2) on the blue hull. Their separation bounds twice the margin.
p=np.array([2.5,2.5])
q=np.array([3.,2.])
np.testing.assert_allclose(np.linalg.norm(p-q),2/np.linalg.norm(hard.coef_[0]))
for slope in np.linspace(0,2,41):
    for offset in np.linspace(-1,1,21):
        raw=base[:,1]-2.5-offset-slope*(base[:,0]-3)
        clearance=np.min(raw*labels/np.hypot(1,slope))
        assert clearance<=np.sqrt(.125)+1e-8
        if abs(slope-1)+abs(offset)<1e-8:
            np.testing.assert_allclose(clearance,np.sqrt(.125))

# Check the stored expansions independently on a regular two-dimensional grid.
grid=np.array([(x,y) for x in np.arange(-4,2.1,.25) for y in np.arange(-1,5.1,.25)])
d2=np.sum((grid[:,None,:]-radial_x[None,:,:])**2,axis=2)
for g,model,coeff in zip(gammas,models,radial):
    np.testing.assert_allclose(coeff[0]+np.exp(-g*d2)@coeff[1:],model.decision_function(grid),atol=1e-7)
for name,family in [('pairwise',ovo),('rest',ova),('soft',soft)]:
    for model,coef in zip(family,data[name]):
        np.testing.assert_allclose(grid@coef[:2]+coef[2],model.decision_function(grid),atol=1e-7)
print('PASS optimal geometric gap, 861 candidate lines, 4 kernel maps and 11 linear fits at 625 query points')


# Exercise the exact JavaScript lesson computations as well as the saved coefficients.
js=json.loads(subprocess.check_output(['node','-e',"""
const [,soft,kernel,multi]=require('./isl-9.cjs').lessons
const xs=Array.from({length:61},(_,i)=>i/10-4)
const coords=Array.from({length:441},(_,i)=>[i%21/4,Math.floor(i/21)/4])
console.log(JSON.stringify({
 soft:[0,1,2,3,4].map(c=>soft.run(8,c).rows.map(r=>r.slack)),
 cells:[0,1,2,3].map(k=>kernel.run(.7,k).grid.map(c=>[c.a,c.b,c.inside,c.miss])),
 kernel:[0,1,2,3].map(k=>xs.map(x=>kernel.run(x,k).score)),
 multi:coords.map(([x,y])=>{
  const o=multi.run(x,y)
  return [...o.matches.map(m=>m.value),...o.scores]
 })
}))
"""],cwd=path.parent))
for result,model in zip(js['soft'],soft):
    np.testing.assert_allclose(result,np.maximum(0,1-soft_y*model.decision_function(soft_x)),atol=1e-7)
cells=np.array([(x,y) for y in np.linspace(4.85,-.85,20) for x in np.linspace(-3.85,1.85,20)])
truth=np.linalg.norm(cells-center,axis=1)<2
assert np.min(np.linalg.norm(cells[:,None]-radial_x[None],axis=2))>1e-6
for k,model in enumerate(models):
    arr=np.asarray(js['cells'][k])
    np.testing.assert_allclose(arr[:,:2],cells,atol=1e-8)
    np.testing.assert_array_equal(arr[:,2],truth)
    np.testing.assert_array_equal(arr[:,3],(model.predict(cells)>0)!=truth)
    assert arr[:,3].sum()==[140,28,52,60][k]
print('PASS 1,600 new grid predictions vs scikit-learn')
probes=np.column_stack((np.linspace(-4,2,61),np.full(61,2)))
for result,model in zip(js['kernel'],models):
    np.testing.assert_allclose(result,model.decision_function(probes),atol=1e-7)
probes=np.array([(x/4,y/4) for y in range(21) for x in range(21)])
np.testing.assert_allclose(js['multi'],np.stack([m.decision_function(probes) for m in ovo+ova],axis=1),atol=1e-7)
print('PASS 40 JavaScript shortfalls, 244 kernel scores and 2,646 multiclass scores vs scikit-learn')

# The shorter learning plan uses the same weights and a separate map renderer.
short=json.loads(subprocess.check_output(['node','-e',"""
const {data,calculate}=require('./mini-classification.cjs')
const c=calculate(data)
console.log(JSON.stringify([0,1,2,3].map(i=>{
 const {score,correct,support,predict}=c.kernel(.7,i)
 const map=Array.from({length:156*156},(_,j)=>Number(predict(-4+(j%156+.5)/26,5-(Math.floor(j/156)+.5)/26)>0))
 return {score,correct,support,map}
})))
"""],cwd=path.parent))
grid=np.array([(-4+(i+.5)/26,5-(j+.5)/26) for j in range(156) for i in range(156)])
for result,model in zip(short,models):
    assert result['correct']==np.sum(model.predict(radial_x)==radial_y)
    assert result['support']==len(model.support_)
    np.testing.assert_allclose(result['score'],model.decision_function([[.7,2]])[0],atol=1e-7)
    np.testing.assert_array_equal(result['map'],model.predict(grid)>0)
print('PASS four probes and 97,344 plan SVM map cells vs scikit-learn')
