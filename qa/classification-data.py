"""Check or regenerate Chapter 4 summaries from ISLR 1.4 (GPL-2).
Usage: python qa/classification-data.py path/to/ISLR/data [--write]
Requires numpy and rdata. Only aggregate statistics go into the static site.
Source: https://cran.r-project.org/src/contrib/ISLR_1.4.tar.gz
"""
import json
from pathlib import Path
import re
import sys

import numpy as np
import rdata


def read(name):
    return rdata.read_rda(Path(sys.argv[1]) / (name + '.rda'))[name]


def logit(X, y):
    beta = np.zeros(X.shape[1])
    for _ in range(16):
        z = X @ beta
        yield [*beta, (np.logaddexp(0, z)-y*z).mean()]
        p = 1 / (1 + np.exp(-z))
        delta = np.linalg.solve(X.T @ ((p*(1-p))[:, None]*X), X.T @ (y-p))
        if np.max(abs(delta)) < 1e-10:
            break
        beta += delta


d = read('Default')
y = (d.default == 'Yes').to_numpy(dtype=int)
student = (d.student == 'Yes').to_numpy(dtype=int)
X = np.column_stack([np.ones(len(d)), d.balance/1000])
trace = np.array(list(logit(X, y)))
line = np.linalg.lstsq(X, y, rcond=None)[0]
adjust = np.column_stack([X, d.income/1000, student])
coefs = list(logit(adjust, y))[-1][:-1]
np.testing.assert_allclose(trace[-1, :2], [-10.6513, 5.4989], atol=.0001)
assert np.all(np.diff(trace[:, -1]) < 1e-12)
assert abs(coefs[-1]+.6468) < .0001
groups = []
for s in [0, 1]:
    use = student == s
    groups.append([int(use.sum()), int(y[use].sum()), int(round(d.balance[use].mean()))])

# Five balance bands. Include the three balances above $2,500 in the last.
band = np.minimum((d.balance.to_numpy()//500).astype(int), 4)
observed = []
for i in range(5):
    mask = band == i
    observed.append([int(round(d.balance[mask].mean())), int(mask.sum()), int(y[mask].sum())])
assert sum(r[1] for r in observed) == 10000 and sum(r[2] for r in observed) == 333

strata = []
for i in range(5):
    pairs = []
    for s in [0, 1]:
        mask = (band == i) & (student == s)
        pairs.extend([int(mask.sum()), int(y[mask].sum())])
    strata.append(pairs)
np.testing.assert_array_equal(np.sum(strata, axis=0), [7056, 206, 2944, 127])

# Every fifth row goes into a separate evaluation split before fitting.
test = (np.arange(len(y)) % 5 == 4)
held_beta = list(logit(X[~test], y[~test]))[-1][:-1]
prob = 1/(1+np.exp(-(X[test] @ held_beta)))
bins = np.arange(0, 1.05, .05)
counts = np.array([np.histogram(prob[y[test] == k], bins)[0] for k in [1, 0]])
assert counts.sum() == 2000
for j in range(21):
    flagged = prob >= j/20
    for i, actual in enumerate([1, 0]):
        assert np.sum(flagged & (y[test] == actual)) == counts[i, j:].sum()

m = read('Smarket')
x = m[['Lag1', 'Lag2']].to_numpy()
up = (m.Direction == 'Up').to_numpy()
train = (m.Year < 2005).to_numpy()
parts = [x[train & (up == k)] for k in [False, True]]
covs = [np.cov(part.T) for part in parts]
pooled = sum((len(part)-1)*c for part, c in zip(parts, covs))/(train.sum()-2)
means = [part.mean(axis=0) for part in parts]
previous_hit = up[~train]  # always predicting Up
comparisons = {}
for model in ['lda', 'qda']:
    scores = []
    for group, mu, cov in zip(parts, means, covs):
        C = pooled if model == 'lda' else cov
        z = x[~train]-mu
        scores.append(np.log(len(group)) - .5*(np.linalg.slogdet(C)[1] +
                      (z*np.linalg.solve(C, z.T).T).sum(axis=1)))
    pred = np.argmax(scores, axis=0)
    print(model, 'correct', (pred == up[~train]).sum(), 'predicted Up', pred.sum())
    assert (pred == up[~train]).sum() == (141 if model == 'lda' else 151)
    hit = pred == up[~train]
    # Both correct, previous only, new method only, neither. Four equal windows.
    paired = np.stack([previous_hit & hit, previous_hit & ~hit,
                       ~previous_hit & hit, ~previous_hit & ~hit], axis=1)
    assert paired.shape == (252, 4) and np.all(paired.sum(axis=1) == 1)
    comparisons[model+'Days'] = paired.reshape(4, 63, 4).sum(axis=1)
    previous_hit = hit
market = [[len(group), *mu, C[0, 0], C[0, 1], C[1, 1]]
          for group, mu, C in zip(parts, means, covs)]
facts = dict(strata=strata, observed=observed, trace=trace, line=line, adjusted=coefs, groups=groups,
             held=held_beta, bins=counts, market=market, **comparisons)
source = Path(__file__).resolve().parents[1] / 'isl-4.cjs'
code = source.read_text()
for k, v in facts.items():
    data = json.dumps(np.asarray(v).round(10).tolist(), separators=(',', ':'))
    print(k, data)
    if '--inspect' in sys.argv:
        continue
    marker = '/*'+k+'*/'
    pattern = re.escape(marker)+r'[\d.,\[\]e+-]*\]'
    code, matches = re.subn(pattern, marker+data, code)
    assert matches == (2 if k == 'market' else 1), k
if '--write' in sys.argv:
    source.write_text(code)
else:
    assert source.read_text() == code, 'Summary drift. Check source version before regenerating.'

