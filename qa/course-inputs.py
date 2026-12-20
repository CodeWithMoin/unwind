"""Verify the learning plan's four foundations experiments against ISLR 1.4 (GPL-2).
Run python qa/course-inputs.py path/to/ISLR/data. Requires numpy, rdata and Node.
Source https://cran.r-project.org/src/contrib/ISLR_1.4.tar.gz
"""
import json
from pathlib import Path
import subprocess
import sys

import numpy as np
import rdata


def read(name):
    return rdata.read_rda(Path(sys.argv[1]) / (name + '.rda'))[name]


js = json.loads(subprocess.check_output(['node', '-e', """
const {calculate,data}=require('./mini-foundations.cjs')
const calc=calculate(data)
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
console.log(JSON.stringify({
  alerts:range(21,i=>calc.alerts(5*i)),mix:range(101,calc.mix),
  neighbors:range(4,calc.neighbors),clock:range(8,i=>calc.clock(i+1))
}))
"""], cwd=Path(__file__).resolve().parents[1]))

# Fit using unscaled balances and iterative weighted least squares.
cards = read('Default')
test = np.arange(len(cards)) % 5 == 4
default = (cards.default == 'Yes').to_numpy()
design = np.c_[np.ones(len(cards)), cards.balance]
train = design[~test]
beta = np.zeros(2)
for _ in range(20):
    eta = train @ beta
    prob = 1 / (1 + np.exp(-eta))
    var = prob * (1 - prob)
    working = eta + (default[~test] - prob) / var
    root = np.sqrt(var)
    beta = np.linalg.lstsq(train * root[:, None], working * root, rcond=None)[0]
risk = 1 / (1 + np.exp(-design[test] @ beta))
truth = default[test]
for i, result in enumerate(js['alerts']):
    predicted = risk >= i / 20
    hits = np.sum(truth & predicted)
    assert result['hits'] == hits
    assert result['alarms'] == np.sum(~truth & predicted)
    assert result['flags'] == np.sum(predicted)
    assert result['missed'] == np.sum(truth & ~predicted)
    np.testing.assert_allclose(result['recall'], hits / np.sum(truth))
    if predicted.any():
        np.testing.assert_allclose(result['precision'], truth[predicted].mean())
    else:
        assert result['precision'] is None

w = read('Wage')
college = w.education.isin(['4. College Grad', '5. Advanced Degree']).to_numpy()
for i, result in enumerate(js['mix']):
    p = i / 100
    weights = np.where(college, p / college.mean(), (1-p) / (~college).mean())
    np.testing.assert_allclose(result['original'], w.wage.mean())
    np.testing.assert_allclose(result['mean'], np.average(w.wage, weights=weights))
    np.testing.assert_allclose(result['weights'], [weights[~college][0],weights[college][0]])
    np.testing.assert_allclose(result['effective'], weights.sum()**2 / (weights @ weights))

auto = read('Auto')
features = auto[['horsepower', 'weight']].to_numpy(dtype=float)
assert list(auto.name.iloc[[0, 164, 295]]) == ['chevrolet chevelle malibu','ford mustang ii','mercedes benz 300d']
for step, case in enumerate(js['neighbors']):
    x = features / [1, 10**step]
    z = (x - x[1:].mean(axis=0)) / x[1:].std(axis=0)
    np.testing.assert_allclose(case['gaps'], np.abs(x[[164,295]] - x[0]))
    for field, values in [('raw',x),('standard',z)]:
        dist = np.linalg.norm(values[[164,295]] - values[0], axis=1)
        np.testing.assert_allclose(case[field], dist)

market = read('Smarket')
days = market[market.Year == 2005]
actual = (days.Direction == 'Up').to_numpy()
assert np.all(actual == (days.Today > 0))
for i, result in enumerate(js['clock']):
    row = days.iloc[i]
    np.testing.assert_allclose([result['previous'],result['today']], [row.Lag1,row.Today])
    assert result['guess'] == ('Up' if row.Lag1 > 0 else 'Down')
    assert result['outcome'] == row.Direction
    assert result['scores'] == [np.sum((days.Lag1 > 0) == actual), len(days), actual.sum()]
print('PASS 21 alert cutoffs, 101 population mixes, 4 unit scales, 8 days and full-year scores against ISLR')
