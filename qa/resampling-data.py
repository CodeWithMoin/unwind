"""Rebuild or check ISL 5 derived summaries.

python qa/resampling-data.py path/to/ISLR/data [--write]
Requires numpy, pandas and rdata. Input: ISLR 1.4 (GPL-2)
https://cran.r-project.org/src/contrib/ISLR_1.4.tar.gz
"""
import json
from pathlib import Path
import re
import sys

import numpy as np
import rdata


def read(name):
    return rdata.read_rda(Path(sys.argv[1])/(name+'.rda'))[name]


a = read('Auto')
hp = a.horsepower.to_numpy()
x, y = (hp-100)/50, a.mpg.to_numpy()
X = np.vander(x, 3, increasing=True)
assert len(y) == 392


def moments(ids):
    u, v = x[ids], y[ids]
    return [len(ids), u.sum(), u@u, (u**3).sum(), (u**4).sum(),
            v.sum(), v@v, u@v, (u**2)@v]


def show(ids):
    return np.column_stack((hp[ids], y[ids])).tolist()


facts = dict(allCars=moments(np.arange(392)))
splits, dots = [], []
for seed in [1, 7, 2]:
    order = np.random.default_rng(seed).permutation(392)
    train, valid = np.split(order, 2)
    splits.append(moments(train))
    dots.append(show(np.r_[train[:10], valid[:10]]))
    for k in [2, 3]:
        beta = np.linalg.lstsq(X[train, :k], y[train], rcond=None)[0]
        mse = [np.mean((y[g]-X[g,:k]@beta)**2) for g in [train, valid]]
        print('Split', seed, 'degree', k-1, 'train, validation', *mse)
facts.update(splits=splits, dots=dots)
ids = [int(hp.argmax()), 320, 0, 330]
facts['chosen'] = show(ids)
loo = []
for k in [2, 3]:
    pred = []
    for i in range(392):
        keep = np.arange(392) != i
        beta = np.linalg.lstsq(X[keep, :k], y[keep], rcond=None)[0]
        pred.append(X[i, :k]@beta)
    q, _ = np.linalg.qr(X[:, :k])
    corrected = (y - q@(q.T@y))/(1-(q*q).sum(axis=1))
    np.testing.assert_allclose(corrected, y-pred, atol=1e-9)
    loo.append(np.mean((y-pred)**2))
    print('LOO', loo[-1], 'predictions', np.array(pred)[ids].round(8))
facts['loo'] = loo

rows = np.random.default_rng(4).choice(392, 12, replace=False)
w, labels = a.weight.to_numpy()[rows], y[rows]>=25
facts['cars'] = np.column_stack([w, labels]).astype(int)
for f in [2, 3, 4, 6, 12]:
    d = np.abs(w[:,None]-w)
    d[np.arange(12)[:,None]%f == np.arange(12)%f] = np.inf
    ix = np.argsort(d, kind='stable')
    print(f, 'folds, wrong', [int(np.sum(labels != (labels[ix[:,:n]].mean(1)>.5))) for n in [1,3,5]])

p = read('Portfolio')
xy = p[['X','Y']].to_numpy()
assert len(xy) == 100
# Shifting either column by a constant leaves all sample covariances unchanged.
centered = xy-xy.mean(axis=0)
facts['pairs'] = centered.round(7)
def share(data):
    vx, c, _, vy = np.cov(data.T).ravel()
    return (vy-c)/(vx+vy-2*c)


alpha = share(xy)
assert abs(alpha-.5758320745928295)<1e-12
assert abs(share(facts['pairs'])-alpha)<1e-7
print('Portfolio weight', alpha)
# Reproduce the browser's fixed draws independently. Solve the least-squares
# regression of -Y on X-Y instead of using the variance-minimizing formula.
for seed in [12,45,878]:
    def ids(s):
        for _ in range(500_000):
            s=(1664525*s+1013904223) % (2**32)
            yield (100*s)//2**32

    draws = np.fromiter(ids(seed), int).reshape(5000,100)
    values = facts['pairs'][draws]
    d = values[:,:,0]-values[:,:,1]
    d -= d.mean(axis=1, keepdims=True)
    shares = -np.sum(d*values[:,:,1], axis=1)/np.sum(d*d, axis=1)
    print('Reference SE seed',seed,[round(float(shares[:n].std(ddof=1)),10)
                                    for n in [50,200,1000,5000]])

source = Path(__file__).resolve().parents[1]/'isl-5.cjs'
code = source.read_text()
for k, value in facts.items():
    marker = '/*'+k+'*/'
    data = json.dumps(np.asarray(value).round(10).tolist(), separators=(',', ':'))
    if '--inspect' in sys.argv:
        print(k, data[:110])
        continue
    code, count = re.subn(re.escape(marker)+r'[\d.,\[\]e+-]+', marker+data, code)
    assert count == (2 if k=='allCars' else 1), k
if '--write' in sys.argv:
    source.write_text(code)
else:
    assert source.read_text()==code, 'Summary drift. Verify the dataset version.'

