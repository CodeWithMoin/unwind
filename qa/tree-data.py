"""Verify the Chapter 8 tree summaries.
From project root: python qa/tree-data.py path/to/ISLR/data [--write]
Requires numpy, rdata and node. Data: ISLR 1.4 (GPL-2), Hitters and Carseats.
https://cran.r-project.org/src/contrib/ISLR_1.4.tar.gz
"""
import itertools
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
byYear=[[int(i),*stats(y[years==i]),round(float(pay[years==i].sum()),8)] for i in np.unique(years)]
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
const models=require('./mini-models.cjs'),course=models.calculate(models.data)
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
console.log(JSON.stringify([
 one(4,0).candidates,
 seq(101,i=>two(i,0).best),
 seq(20,i=>seq(3,m=>three(65+5*i,m).gain)),
 seq(2,j=>seq(20,i=>four(5*(i+1),j+1))),
 seq(4,j=>five(30,j).history),
 ["One random","Both"].map(mode=>seq(20,j=>course.bag(j+1,mode))),
 ["Years","Hits"].map(key=>seq(8,i=>course.shuffle(i,key)))
]))
"""],cwd=path.parent))
for item in out[0]:
    left=years<item['cut']
    np.testing.assert_allclose(item['rss'],squared(y[left])+squared(y[~left]),atol=1e-8)
    for label,subset in [('left',left),('right',~left)]:
        assert item[label]['n']==subset.sum()
        np.testing.assert_allclose(item[label]['pay'],np.exp(y[subset].mean()))
        np.testing.assert_allclose(item[label]['meanPay'],pay[subset].mean(),atol=1e-6)
        assert item[label]['pay']<=item[label]['meanPay']+1e-6
        np.testing.assert_allclose(item[label]['mean'],np.log(pay[subset]).mean())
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
    preds,omitted,draws=[],[],[]
    for i in range(100):
        bag=np.array([int(next(generator)*24) for _ in train])
        draws.append(bag.tolist())
        preds.append(grow(bag,3,rng((i+1)*7919),mode))
        omitted.append(~np.isin(train,bag))
        if i<20:
            result=out[5][mode-1][i]
            covered=np.any(omitted,axis=0)
            assert result['covered']==covered.sum()
            assert result['first']['votes'][i]['copies']==(bag==0).sum()
            pred=np.ma.array(preds,mask=~np.array(omitted)).mean(axis=0)
            if covered[0]:
                np.testing.assert_allclose(result['first']['oob'],pred[0])
            else:
                assert result['first']['oob'] is None
            np.testing.assert_allclose(result['oob'],np.mean((pred[covered]-target[:24][covered])**2))
            np.testing.assert_allclose(result['all'],np.mean((np.mean(preds,axis=0)[covered]-target[:24][covered])**2))
        if (i+1)%5==0:
            result=settings[i//5]
            valid=np.any(omitted,axis=0)
            mean=np.mean(preds,axis=0)
            oob=np.ma.array(preds,mask=~np.array(omitted)).mean(axis=0)
            assert result['covered']==valid.sum()
            assert result['bags']==draws
            np.testing.assert_array_equal(result['voteCounts'],np.sum(omitted,axis=0))
            np.testing.assert_allclose([v['value'] for v in result['first']['votes']],np.array(preds)[:,0],atol=1e-8)
            for name,pred in [('all',mean),('oob',oob)]:
                np.testing.assert_allclose(result[name],np.mean((pred[valid]-target[:24][valid])**2),atol=1e-8)
                np.testing.assert_allclose(result['first'][name],pred[0])
for step,trace in zip([.1,.25,.5,1.],out[4]):
    guess=np.full(len(target),target[:24].mean())
    for stage in trace:
        residual=target-guess
        _,col,cut,a,b=stump(train,residual,[0,1])
        assert stage['j']==col and stage['cut']==cut
        members=a if features[0,col]<cut else b
        assert stage['groupSize']==len(members)
        rows=stage['members']
        expected=np.column_stack([np.asarray(members)+1,features[members,col],target[members],guess[members],residual[members]])
        np.testing.assert_allclose([[r[k] for k in ['id','feature','actual','old','miss']] for r in rows],expected,atol=1e-9)
        np.testing.assert_allclose(stage['correction'],residual[members].mean())
        np.testing.assert_allclose(stage['before'],guess[0])
        guess+=step*np.where(features[:,col]<cut,residual[a].mean(),residual[b].mean())
        squared_loss=(target-guess)**2
        np.testing.assert_allclose([stage['after'],stage['train'],stage['validation']],
                                   [guess[0],squared_loss[:24].mean(),squared_loss[24:].mean()],atol=1e-9)
print('PASS 20 experience splits, 101 pruning costs, 60 impurity gains, 40 forest settings and 120 boosting rounds')

# Independently refit the five stumps. Evaluate all possible reassignments
# of one validation column and compare the mean against eight cyclic shifts.
guess=np.full(len(train),target[train].mean())
stumps=[]
for _ in range(5):
    residual=target[train]-guess
    _,col,cut,a,b=stump(train,residual,[0,1])
    left,right=residual[a].mean(),residual[b].mean()
    stumps.append((col,cut,left,right))
    guess+=.5*np.where(features[train,col]<cut,left,right)
perms=np.array(list(itertools.permutations(range(8))))
for column,shifts in enumerate(out[6]):
    rows=np.broadcast_to(features[24:],(len(perms),8,2)).copy()
    rows[:,:,column]=features[24:,column][perms]
    fitted=np.full(rows.shape[:2],target[train].mean())
    for col,cut,left,right in stumps:
        fitted+=.5*np.where(rows[:,:,col]<cut,left,right)
    errors=np.mean((fitted-target[24:])**2,axis=1)
    for shift,item in enumerate(shifts):
        order=np.roll(np.arange(8),-shift)
        idx,=np.flatnonzero((perms==order).all(axis=1))
        np.testing.assert_allclose([r['pred'] for r in item['rows']],fitted[idx])
        np.testing.assert_allclose([r['actual'] for r in item['rows']],target[24:])
        np.testing.assert_allclose([item['baseline'],item['loss'],item['importance']],
                                   [errors[0],errors[idx],errors.mean()-errors[0]])
print('PASS 40 small forest fits and agreement with all 40,320 shuffles of each input.')
