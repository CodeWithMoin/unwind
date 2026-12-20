"""Verify the Chapter 8 tree summaries.
From project root: python qa/tree-data.py path/to/ISLR/data [--write]
Requires numpy, rdata and node. Data: ISLR 1.4 (GPL-2), Hitters and Carseats.
https://cran.r-project.org/src/contrib/ISLR_1.4.tar.gz
"""
import json
import re
import sys
import subprocess
from pathlib import Path

import numpy as np
import rdata


def read(name):
    return rdata.read_rda(Path(sys.argv[1])/(name+'.rda'))[name]


h=read('Hitters').dropna(subset=['Salary'])
assert len(h)==263
years=h.Years.to_numpy(dtype=float)
hits=h.Hits.to_numpy(dtype=float)
pay=h.Salary.to_numpy(dtype=float)
y=np.log(pay)
def stats(v):
    return [len(v),round(v.sum(),10),round(v@v,10)]


def squared(v):
    return ((v-v.mean())**2).sum()


def split(x,y):
    unique=np.unique(x)
    cuts=(unique[:-1]+unique[1:])/2
    return min((squared(y[x<t])+squared(y[x>=t]),t) for t in cuts)


loss,k=split(years,y)
assert k==4.5 and loss<split(hits,y)[0]
groups=[years<k,years>=k]
leaves=[]
for group in groups:
    e,t=split(hits[group],y[group])
    assert e<split(years[group],y[group])[0]
    leaves.extend([group&(hits<t),group&(hits>=t)])
assert [int(m.sum()) for m in leaves]==[2,88,90,83]
byYear=[[int(i),*stats(y[years==i])] for i in np.unique(years)]
summary=[stats(y[m]) for m in leaves]
c=read('Carseats')
assert len(c)==400
price=c.Price.to_numpy(dtype=float)
high=c.Sales.to_numpy(dtype=float)>8
stores=[[int(t),int((price<t).sum()),int(high[price<t].sum())] for t in range(65,161,5)]
ids=np.random.default_rng(1).permutation(len(h))
sample=np.column_stack((years,hits,pay))[ids[:32]].tolist()
print('First cut',k,loss,'leaves',summary,'high sales',high.sum())


path=Path(__file__).resolve().parents[1]/'isl-8.cjs'
text=path.read_text()
for name,data in dict(years=byYear,leaves=summary,stores=stores,sample=sample[:24],boost=sample).items():
    marker='/*'+name+'*/'
    text,count=re.subn(re.escape(marker)+r'[^\n]+',marker+json.dumps(data,separators=(',',':')),text)
    assert count==1
if '--write' in sys.argv:
    path.write_text(text)
else:
    assert text==path.read_text(),'Source summaries differ'


# Independent enumeration using the original rows, rather than grouped sufficient statistics.
out=json.loads(subprocess.check_output(['node','-e',"""
const [one,two,three,four,five]=require('./isl-8.cjs').lessons.map(l=>l.run)
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
console.log(JSON.stringify([
 one(4,0).candidates,
 seq(101,i=>two(i,0).best),
 seq(20,i=>seq(3,m=>three(65+5*i,m).gain)),
 seq(2,j=>seq(20,i=>four(5*(i+1),j+1))),
 seq(4,j=>five(30,j).history)
]))
"""],cwd=path.parent))
for item in out[0]:
    left=years<item['cut']
    np.testing.assert_allclose(item['rss'],squared(y[left])+squared(y[~left]),atol=1e-8)
    for label,subset in [('left',left),('right',~left)]:
        assert item[label]['n']==subset.sum()
        np.testing.assert_allclose(item[label]['pay'],np.exp(y[subset].mean()))
assert len(out[0])==len(np.unique(years))-1
trees=[[years>0],groups,leaves[:2]+groups[1:],groups[:1]+leaves[2:],leaves]
for alpha,best in enumerate(out[1]):
    costs=[sum(squared(y[g]) for g in tree)+alpha*len(tree) for tree in trees]
    assert best['id']==np.argmin(costs)
    np.testing.assert_allclose(best['cost'],min(costs))
for row,results in zip(stores,out[2]):
    mask=price<row[0]
    def metrics(a):
        p=np.bincount(a.astype(int),minlength=2)/len(a)
        return np.array([1-p@p,-sum(z*np.log2(z) for z in p if z),min(p)])
    reference=metrics(high)-sum(metrics(high[m])*m.mean() for m in [mask,~mask])
    np.testing.assert_allclose(results,reference,atol=1e-10)

features=np.array(sample)[:,:2]
target=np.log(np.array(sample)[:,2])
train=np.arange(24)
def rng(seed):
    while True:
        seed=seed*16807%2147483647
        yield seed/2147483647


def stump(rows,values,cols):
    # Directly enumerate partitions and evaluate residual vectors.
    best=None
    for col in cols:
        v=features[rows,col]
        xx=np.unique(v)
        for cut in (xx[:-1]+xx[1:])/2:
            a,b=rows[v<cut],rows[v>=cut]
            loss=squared(values[a])+squared(values[b])
            if best is None or loss<best[0]-1e-10:
                best=loss,col,cut,a,b
    return best


def grow(rows,depth,r,mode):
    tree=stump(rows,target,[0,1] if mode==2 else [int(next(r)*2)]) if depth and len(rows)>1 else None
    if tree is None or tree[0]>=squared(target[rows])-1e-12:
        return np.full(24,target[rows].mean())
    _,col,cut,low,high=tree
    return np.where(features[:24,col]<cut,grow(low,depth-1,r,mode),grow(high,depth-1,r,mode))


for mode,settings in enumerate(out[3],1):
    generator=rng(1)
    preds,omitted=[],[]
    for i in range(100):
        bag=np.array([int(next(generator)*24) for _ in train])
        preds.append(grow(bag,3,rng((i+1)*7919),mode))
        omitted.append(~np.isin(train,bag))
        if (i+1)%5==0:
            result=settings[i//5]
            valid=np.any(omitted,axis=0)
            mean=np.mean(preds,axis=0)
            oob=np.ma.array(preds,mask=~np.array(omitted)).mean(axis=0)
            assert result['covered']==valid.sum()
            for name,pred in [('all',mean),('oob',oob)]:
                np.testing.assert_allclose(result[name],np.mean((pred[valid]-target[:24][valid])**2),atol=1e-8)
                np.testing.assert_allclose(result['first'][name],pred[0])
for step,trace in zip([.1,.25,.5,1.],out[4]):
    guess=np.full(len(target),target[:24].mean())
    for stage in trace:
        residual=target-guess
        _,col,cut,a,b=stump(train,residual,[0,1])
        assert stage['j']==col and stage['cut']==cut
        guess+=step*np.where(features[:,col]<cut,residual[a].mean(),residual[b].mean())
        squared_loss=(target-guess)**2
        np.testing.assert_allclose([stage['after'],stage['train'],stage['validation']],
                                   [guess[0],squared_loss[:24].mean(),squared_loss[24:].mean()],atol=1e-9)
print('PASS 20 experience splits, 101 pruning costs, 60 impurity gains, 40 forest settings and 120 boosting rounds')
