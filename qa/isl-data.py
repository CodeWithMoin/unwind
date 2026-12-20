"""Rebuild the Chapter 1 statistics with Python, rdata and numpy.
Pass the extracted ISLR 1.4 data/ directory. No PDF, raw data or runtime downloads.
Source https://cran.r-project.org/src/contrib/ISLR_1.4.tar.gz (GPL-2).
"""
import json
import numpy as np
from pathlib import Path
import rdata
import sys

def read(name):
    return rdata.read_rda(Path(sys.argv[1]) / (name + '.rda'))[name]

w = read('Wage')
ages = [[int(age), len(g), round(g.wage.sum(), 4), round(g.wage.min(), 2),
         round(g.wage.max(), 2)] for age, g in w.groupby('age')]
features = np.column_stack([np.ones(len(w)), w.age - 40, w.year - 2006])
coef = np.linalg.lstsq(features, w.wage, rcond=None)[0]
print('Wage', coef, w.wage.mean(), w.age.unique().size, w.iloc[:3][['age','year','wage']])

m = read('Smarket')
train = (m.Year < 2005).to_numpy()
up = (m.Direction == 'Up').to_numpy()
x = m[['Lag1', 'Lag2']].to_numpy()
positive = x[:, 0] > 0
pairs = []
scores = []
for direction in (False, True):
    rows = train & (positive == direction)
    pairs.append([int(rows.sum()), int(up[rows].sum())])
    # Gaussian class likelihood with the sample covariance and empirical priors.
    group = x[train & (up == direction)]
    cov = np.cov(group.T)
    delta = x - group.mean(axis=0)
    squared = (delta @ np.linalg.inv(cov) * delta).sum(axis=1)
    scores.append(len(group) * np.exp(-squared / 2) / np.sqrt(np.linalg.det(cov)))
qda = scores[1] >= scores[0]
simple = np.array([pairs[int(p)][1]*2 >= pairs[int(p)][0] for p in positive])
print('Sign groups', pairs, 'zero', (x[train,0] == 0).sum())
# Per-day paired bits encode the actual direction and two model predictions.
days = (up.astype(int) + simple*2 + qda*4)
for pred in [np.ones_like(up), simple, qda]:
    print('Correct', [(pred[t] == up[t]).sum().item() for t in [train, ~train]])
print('First day',m.iloc[998].to_dict())
nci = read('NCI60')
raw = np.asarray(nci['data'])
z = (raw - raw.mean(axis=0)) / raw.std(axis=0, ddof=1)
values, axes = np.linalg.eigh(z @ z.T)
pc = axes[:, -1:-3:-1] * np.sqrt(values[-1:-3:-1])
pc *= np.sign(pc[0])
print('Variance', values[-2:].sum()/values.sum(),pc.min(axis=0),pc.max(axis=0))
data = {'ages': ages, 'groups': pairs, 'points':pc.round(2).tolist(),
        'types':list(nci['labs']), 'days':''.join(map(str,days))}
import re
dest = Path(__file__).resolve().parent.parent / 'isl-1.cjs'
text = dest.read_text()
for name, rows in data.items():
    marker = '/*' + name + '*/'
    value = json.dumps(rows, separators=(',',':'))
    text,n = re.subn(re.escape(marker)+r'[^}\n]+', marker+value, text)
    assert n == 1
dest.write_text(text)
