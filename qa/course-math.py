"""Run python qa/course-math.py Advertising.csv path/to/ISLR/data.
Same sources and environment as advertising-fit.py and course-inputs.py.
"""
from pathlib import Path
import json
import subprocess
import sys
from itertools import product

import numpy as np
import rdata

js = json.loads(subprocess.check_output(['node', '-e', """
const {calculate,data}=require('./mini-math.cjs')
const calc=calculate(data)
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
console.log(JSON.stringify({
  data,
  sales:range(26,calc.vectors),
  counts:range(10,i=>calc.distributions(i+1)),
  bayes:[2,10].map(v=>range(9,i=>calc.likelihood(i,v))),
  loss:range(67,i=>calc.gradients(i/50)),
  summary:calc.uncertainty(1),
  draws:range(1000,i=>{
    const {hits,preview}=calc.uncertainty(i+1)
    return [hits,...preview]
  })
}))
"""],cwd=Path(__file__).resolve().parent.parent))

ads = np.loadtxt(sys.argv[1], delimiter=',', skiprows=1)
np.testing.assert_array_equal(ads[:,0], np.arange(1,201))
row = ads[170,[1,2,4]] / [10,10,1]
np.testing.assert_allclose(js['data']['ad'],row)
X = np.column_stack((np.ones(len(ads)), ads[:,1:3]/10))
beta = np.linalg.lstsq(X,ads[:,4],rcond=None)[0].round(2)
np.testing.assert_allclose(js['data']['weights'],beta)
for budget, result in enumerate(js['sales']):
    x = np.array([1, budget, row[1]])
    np.testing.assert_allclose(result['parts'], x * beta)
    np.testing.assert_allclose(result['pred'], x @ beta)

fixed = round(beta[0] + beta[2]*row[1], 1)
def loss(w):
    return (fixed + row[0]*w - row[2])**2

for i, result in enumerate(js['loss']):
    w = i/50
    h = 1e-5
    derivative = (loss(w+h)-loss(w-h))/(2*h)
    next_w = w - .01*derivative
    np.testing.assert_allclose(
        [result['loss'],result['slope'],result['next'],result['nextLoss']],
        [loss(w), derivative, next_w, loss(next_w)], atol=1e-8)
    assert result['nextLoss'] <= result['loss'] + 1e-10

for n, result in enumerate(js['counts'], 1):
    counts = np.array([sum(bits) for bits in product([0,1],repeat=n)])
    np.testing.assert_allclose(result['p'], np.bincount(counts)/len(counts))
    np.testing.assert_allclose([result['mean'],result['variance']],[counts.mean(),counts.var()])

market = rdata.read_rda(Path(sys.argv[2]) / 'Smarket.rda')['Smarket']
test = market[market.Year == 2005]
down = (test.Direction == 'Down').to_numpy()
horizon = json.loads(subprocess.check_output(['node','-e',"""
console.log(JSON.stringify(require('./proof-figures.cjs').forecasting.data))
"""],cwd=Path(__file__).resolve().parent.parent))
np.testing.assert_array_equal(horizon,~down)
for h in range(1,11):
    count=np.convolve(horizon,np.ones(h),mode='valid')[:243]
    ref=np.array([(test.Direction.iloc[i:i+h]=='Up').sum() for i in range(243)])
    np.testing.assert_array_equal(count,ref)
print('Matched 2,430 Smarket horizons on common start dates.')
correct = ((test.Lag1.to_numpy() <= 0) == down).sum()
assert (len(test),correct)==(252,112)
# Integrate p against the normalized posterior density independently.
p = np.linspace(0,1,10001)
for prior, cases in zip([2,10],js['bayes']):
    for n,result in enumerate(cases):
        d = down[:n].sum()
        weights = (p*(1-p))**(prior-1) * p**d * (1-p)**(n-d)
        np.testing.assert_allclose(result['posterior'], np.average(p, weights=weights))
        assert result['directions'] == list(test.Direction[:n])
        assert result['raw'] == (d/n if n else None)

# Rebuild each draw using integer arithmetic and sort all resampled scores.
seed = 47
def index():
    global seed
    seed = seed * 16807 % 2147483647
    return seed * 252 // 2147483647

indices = np.fromiter((index() for _ in range(252000)),dtype=int).reshape(1000,252)
hits = (indices < correct).sum(axis=1)
np.testing.assert_array_equal(js['draws'], np.column_stack((hits,indices[:,:6]+1)))
summary = js['summary']
np.testing.assert_array_equal(summary['hist'], np.bincount(hits-hits.min()))
np.testing.assert_array_equal([summary['lo'],summary['hi']],
                              np.quantile(hits,[.025,.975],method='inverted_cdf'))
assert [summary['lo'],summary['hi']]==[97,127]
assert indices[31,0]==indices[31,4]==140
print('PASS Advertising refit, 26 budget settings, 67 finite differences, 10 distributions, '
      '18 posterior means, 252,000 bootstrap selections and percentile interval')
