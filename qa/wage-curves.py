"""Reproduce Chapter 7 Wage fits and cross-check the browser code on original rows.

python qa/wage-curves.py /path/to/ISLR/data [--write]
Requires numpy, rdata and node. Source: Wage, ISLR 1.4 (GPL-2).
https://cran.r-project.org/src/contrib/ISLR_1.4.tar.gz
"""
from pathlib import Path
import sys
import json
import re
import subprocess

import numpy as np
import rdata


def fit(A):
    return np.linalg.lstsq(A, wage, rcond=None)[0]


w = rdata.read_rda(Path(sys.argv[1])/'Wage.rda')['Wage']
age = w.age.to_numpy(dtype=float)
wage = w.wage.to_numpy(dtype=float)
x,idx,n = np.unique(age,return_inverse=True,return_counts=True)
m = np.bincount(idx,weights=wage)/n
assert len(x)==61 and len(age)==3000

# The first two learning-plan experiments share the rounded observations at age 72.
pay = np.sort(np.rint(wage[age == 72])).astype(int)
np.testing.assert_array_equal(pay, [88, 93, 189])
for filename in ['course-data.cjs', 'mini.js']:
    source = (Path(__file__).resolve().parents[1]/filename).read_text()
    assert json.dumps(pay.tolist(), separators=(',', ':')) in source.replace(' ', '')
assert round(np.std(pay), 2) == 46.48
assert np.median(pay) == 93
np.testing.assert_allclose(np.mean(pay * [1, 1, 2]) - np.mean(pay), 63)
print('PASS Wage opening examples, spread and doubling the largest wage')

basis = np.vander((age-40)/10,5,increasing=True)
polys = [fit(basis[:,:k+1]).tolist() for k in (1,2,4)]
bins = np.searchsorted([30,45,60],age,side='right')
steps = [wage[bins==i].mean() for i in range(4)]


def spline(k,d):
    # Fit two cubics with independent coefficients above order d-1.
    z=(age-k)/10
    V=np.vander(z,4,increasing=True)
    return fit(np.column_stack((V,(z>=0)[:,None]*V[:,d:])))


knots=[35,45,50,55]
joins=[[spline(k,d).tolist() for d in [0,1,2,3]] for k in knots]

# Natural cubic roughness matrix on the actual ages, including a gap at 78–79.
h=np.diff(x)
Q=np.diff(np.diff(np.eye(len(x)),axis=1)/h,axis=1)
R=np.diag((h[1:]+h[:-1])/3)+np.diag(h[1:-1]/6,1)+np.diag(h[1:-1]/6,-1)
K=Q@np.linalg.solve(R,Q.T)
penalties=[0,10,100,5000,1000000]
smoothers=[np.linalg.solve(np.diag(n)+l*K,np.diag(n)) for l in penalties]
dfs=[np.trace(S) for S in smoothers]
# For a fixed omitted age, all workers share the same left-hand matrix.
# Each column of the right-hand side holds out a different individual's wage.
def validation_scores(lam,S):
    prediction=S@m
    train=prediction[idx]-wage
    held=np.zeros_like(train)
    for j in range(len(n)):
        sel=idx==j
        counts=n.copy()
        counts[j]-=1
        rhs=np.repeat((m*n)[:,None],n[j],axis=1)
        rhs[j]-=wage[sel]
        system=np.diag(counts)+lam*K
        if lam==0 and counts[j]==0:
            # No 77-year-old left. Minimize roughness subject to all remaining
            # age means. The derivative with respect to this free value is zero.
            system=system.astype(float)
            system[j]=K[j]
            rhs[j]=0
        held[sel]=np.linalg.solve(system,rhs)[j]-wage[sel]
    leverage=np.diag(S)/n
    keep=leverage[idx]<1-1e-9
    np.testing.assert_allclose(held[keep],train[keep]/(1-leverage[idx[keep]]),atol=1e-6)
    rmse=lambda e: float(np.sqrt(np.mean(e**2)))
    return [rmse(train),rmse(held),float((held+wage)[age==77][0])]


scores=[validation_scores(l,S) for l,S in zip(penalties,smoothers)]
print('PASS 15,000 held-out Wage predictions and 14,999 deletion identities')
edu=w.education.cat.codes.to_numpy()
assert list(w.education.cat.categories)[1:4:2]==['2. HS Grad','4. College Grad']
D=np.eye(5)[edu,1:]
A=np.column_stack((basis[:,:4],w.year.to_numpy()-2006,D))
designs=[A,np.column_stack((A,D*basis[:,1:2]))]
gam=[fit(F).tolist() for F in designs]
# Time split. The chart uses full-data fits, while evaluation refits on earlier years.
heldout=w.year.to_numpy()==2009
groups_2009=[~heldout,heldout,*[heldout&(edu==k) for k in range(5)]]
evaluation=[[int(g.sum())] for g in groups_2009]
for F in designs:
    early=F[~heldout]
    b=np.linalg.lstsq(early,wage[~heldout],rcond=None)[0]
    q,r=np.linalg.qr(early,mode='reduced')
    np.testing.assert_allclose(F@b,F@np.linalg.solve(r,q.T@wage[~heldout]),atol=1e-8)
    residual=F@b-wage
    for dst,mask in zip(evaluation,groups_2009):
        dst.append(float(np.sqrt(np.mean(residual[mask]**2))))
print('PASS time split ·',evaluation[0][0],'train and',evaluation[1][0],'held out across 5 groups')
src=Path(__file__).resolve().parents[1]/'isl-7.cjs'
text=src.read_text()
groups=[[int(a),int(b),round(c,9)] for a,b,c in zip(x,n,m)]
def clean(obj):
    if isinstance(obj,list):
        return [clean(i) for i in obj]
    if isinstance(obj,int):
        return obj
    return round(float(obj),11)


for name,data in dict(ages=groups,polys=polys+[steps],joins=joins,edf=dfs,gam=gam,evaluation=evaluation,validation=scores).items():
    marker='/*'+name+'*/'
    text,count=re.subn(re.escape(marker)+r'[^\n]+',marker+json.dumps(clean(data),separators=(',',':')),text)
    assert count==(3 if name=='ages' else 1),name
if '--write' in sys.argv:
    src.write_text(text)
else:
    assert src.read_text()==text, 'Wage summaries drifted'
print('Effective df',np.round(dfs,2))

cases=json.loads(subprocess.check_output(['node','-e',"""
const [basis,join,smooth,local,gam]=require('./isl-7.cjs').lessons.map(l=>l.run)
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
console.log(JSON.stringify([
 seq(4,i=>basis(40,i).curve),
 seq(4,i=>seq(4,d=>[join(i,d).curve,join(i,d).limits])),
 seq(5,i=>smooth(72,i).curve),
 seq(22,r=>seq(63,i=>{const o=local(i+18,r+4);return [o.prediction,o.shifts.map(v=>[v.a,v.dollars])]})),
 seq(2,i=>seq(41,j=>gam(j+25,i).pair)),
 seq(5,i=>seq(63,j=>{const r=smooth(j+18,i);return [r.prediction,r.observed,r.count,r.metrics]}))
]))
"""],cwd=src.parent))
for i,curve in enumerate(cases[0]):
    grid,y=np.array(curve)[:,:2].T
    ref=(np.polynomial.polynomial.polyval((grid-40)/10,polys[i]) if i<3 else
         np.array(steps)[np.searchsorted([30,45,60],grid,side='right')])
    np.testing.assert_allclose(y,ref,atol=1e-6)
for k,curves in zip(knots,cases[1]):
    for d,(curve,limits) in zip([0,1,2,3],curves):
        grid,y=np.array(curve)[:,:2].T
        a=spline(k,d)
        left=a[:4]
        right=left+np.r_[np.zeros(d),a[4:]]
        # Limit and first two derivatives from independent polynomial fits.
        expected_limits=[[np.polynomial.Polynomial(b).deriv(order)(0)/10**order
                          for order in range(3)] for b in [left,right]]
        np.testing.assert_allclose(limits,expected_limits,atol=1e-7)
        t=(grid-k)/10
        expected=np.polynomial.polynomial.polyval(t,a[:4])
        expected+=(t>=0)*t**d*np.polynomial.polynomial.polyval(t,a[4:])
        np.testing.assert_allclose(y,expected,atol=1e-6)
for S,curve in zip(smoothers,cases[2]):
    pred=dict(curve)
    np.testing.assert_allclose([pred[a] for a in x],S@m,atol=1e-5)
for level,S in enumerate(smoothers):
    vals=S@m
    curv=np.r_[0,np.linalg.solve(R,Q.T@vals),0]
    for a,(pred,obs,nrows,metrics) in enumerate(cases[5][level],18):
        np.testing.assert_allclose(metrics,scores[level],rtol=1e-8)
        assert nrows==(age==a).sum()
        if nrows:
            assert abs(obs-wage[age==a].mean())<1e-7
        else:
            assert obs is None
        j=min(np.searchsorted(x,a,side='right')-1,len(x)-2)
        # Independent local monomial expansion of the natural cubic.
        b=(vals[j+1]-vals[j])/h[j]-h[j]*(2*curv[j]+curv[j+1])/6
        d=(curv[j+1]-curv[j])/(6*h[j])
        u=a-x[j]
        assert abs(pred-(vals[j]+b*u+curv[j]*u**2/2+d*u**3))<1e-6
changed_groups=0
for radius,case in enumerate(cases[3],4):
    for target,(val,shifts) in enumerate(case,18):
        t=age-target
        root=np.maximum(0,1-(abs(t)/radius)**3)**1.5
        # First row of the weighted pseudoinverse gives each worker's influence
        # on the intercept. Grouping it by age checks the browser's explicit refits.
        influence=np.linalg.pinv(np.column_stack((root,t*root)))[0]*root
        np.testing.assert_allclose(influence@wage,val,atol=1e-6)
        included=abs(x-target)<radius
        np.testing.assert_array_equal(np.array(shifts)[:,0],x[included])
        by_age=np.bincount(idx,weights=influence)
        np.testing.assert_allclose(by_age[included]*1000,np.array(shifts)[:,1],atol=1e-6)
        changed_groups+=len(shifts)
print('PASS',changed_groups,'age-group changes using individual weighted pseudoinverse')
for i,case in enumerate(cases[4]):
    for a,pair in enumerate(case,25):
        t=(a-40)/10
        for ed,j in [(1,0),(3,1)]:
            flags=np.eye(5)[ed,1:]
            row=np.r_[1,t,t*t,t**3,0,flags]
            if i:
                row=np.r_[row,flags*t]
            np.testing.assert_allclose(row@gam[i],pair[j],atol=1e-6)
print('PASS 4 basis curves, 16 joins and 96 one-sided limits, 5 smoothing splines, 1386 local regressions and 164 additive/interaction predictions')
