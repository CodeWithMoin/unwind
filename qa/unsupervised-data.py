"""Check or rebuild the derived summaries in isl-10.cjs.
python qa/unsupervised-data.py path/to/input [--write]

Inputs in that directory, downloaded separately:
  USArrests.csv (R's original 1973 table as in the book, via
    https://raw.githubusercontent.com/vincentarelbundock/Rdatasets/master/csv/datasets/USArrests.csv)
  ISLR/data/NCI60.rda extracted from
    https://cran.r-project.org/src/contrib/ISLR_1.4.tar.gz (GPL-2)
Requires pandas, numpy and rdata. No raw tables are bundled with the site.
"""
import json
from pathlib import Path
import re
import sys
import subprocess
import numpy as np
import pandas as pd
import rdata

root = Path(sys.argv[1])
states = pd.read_csv(root/'USArrests.csv', index_col=0)
assert states.shape == (50, 4) and states.loc['Maryland', 'UrbanPop'] == 67
z = (states - states.mean()) / states.std(ddof=1)
# The PCA walkthrough plots all 50 points in standardized units. Round after scaling.
pairs = [[state, round(row.Murder, 10), round(row.Assault, 10)] for state, row in z.iterrows()]
rates = Path(__file__).resolve().parents[1]/'pca-rates.json'
if '--write' in sys.argv:
    rates.write_text('[\n  '+',\n  '.join(map(json.dumps, pairs))+'\n]\n')
else:
    assert json.loads(rates.read_text()) == pairs, 'Unexpected standardized rate drift'
show = ['California', 'Alabama', 'Maine', 'Florida']
dots = show + ['Georgia', 'Hawaii', 'Kentucky', 'Delaware', 'Colorado', 'Oregon',
               'Idaho', 'Virginia', 'South Carolina', 'New York', 'Iowa', 'Tennessee']
dots += [s for s in z.index if s not in dots]
_, sigma, axes = np.linalg.svd(z, full_matrices=False)
# Fix arbitrary signs for reproducible scores across LAPACK implementations.
axes *= np.sign(axes[:, :1]) * np.array([1, -1, 1, 1])[:, None]
variances = sigma**2/(len(z)-1)
scores = z.loc[show].to_numpy() @ axes.T
np.testing.assert_allclose(scores @ axes, z.loc[show], atol=1e-12)
np.testing.assert_allclose(variances/4, [.620060,.247441,.089141,.043358], atol=1e-6)
print('PCA on 4 columns, cumulative %', np.cumsum(variances)*25)
for scale in [1, 2]:
    c = np.cov(z.iloc[:, :2].to_numpy().T * [[1], [scale]])
    eig, vectors = np.linalg.eigh(c)
    print('Scale', scale, 'best angle', np.rad2deg(np.arctan2(*vectors[::-1,-1]))%180,
          'variance %', eig[-1]/eig.sum()*100)

data = np.asarray(rdata.read_rda(root/'ISLR/data/NCI60.rda')['NCI60']['data'])
assert data.shape == (64,6830)
x = (data-data.mean(axis=0))/data.std(axis=0, ddof=1)
v, u = np.linalg.eigh(x @ x.T)
pc = u[:, -1:-3:-1] * np.sqrt(v[-1:-3:-1])
pc *= np.sign(pc[0])
full_map = Path(__file__).resolve().parents[1]/'nci60-map.json'
if '--write' in sys.argv:
    full_map.write_text('[\n  '+',\n  '.join(json.dumps(row, separators=(',', ':')) for row in pc.round(2).tolist())+'\n]\n')
else:
    np.testing.assert_array_equal(json.loads(full_map.read_text()), pc.round(2))
p = pc[:8].round(2)  # Same teaching map as in chapter 1.
sample = x[:8]
euclidean = np.linalg.norm(sample[:,None,:] - sample[None,:,:], axis=2)
correlation = 1-np.corrcoef(sample)
# The map uses two orthonormal directions. Its squared length plus the
# squared length in the omitted directions equals the full squared distance.
directions = (x.T @ u[:, -1:-3:-1]) / np.sqrt(v[-1:-3:-1])
np.testing.assert_allclose(directions.T @ directions, np.eye(2), atol=1e-10)
for i in range(8):
    for j in range(i+1,8):
        delta = sample[i]-sample[j]
        projected = delta @ directions
        remainder = delta-projected @ directions.T
        np.testing.assert_allclose(projected@projected + remainder@remainder,
                                   euclidean[i,j]**2, atol=1e-8)
        # The visible map rounds each score to two decimals.
        assert abs(np.linalg.norm(p[i]-p[j])-np.linalg.norm(projected)) < .015
print('PASS 28 projected and omitted squared-distance decompositions')
for matrix in [np.linalg.norm(p[:,None,:] - p[None,:,:], axis=2), euclidean, correlation]:
    print('Nearest IDs', np.argsort(matrix, axis=1)[:, 1]+1)

# Independent K-means reference. All 28 starts, and all unlabeled two-way splits.
def sse(groups):
    return sum(np.sum((a-a.mean(axis=0))**2) for a in groups)

best = min(sse([p[b], p[~b]]) for mask in range(1,128)
           for b in [np.array([bool(mask & (1 << i)) for i in range(8)])])
print('Best error among 127 partitions', best)
for a,b in [(1,2),(1,8),(1,4)]:
    centers = p[[a-1,b-1]]
    for k in range(4):
        labels = np.argmin(np.linalg.norm(p[:,None,:]-centers,axis=2),axis=1)
        groups = [p[labels==i] for i in range(2)]
        centers = np.stack([g.mean(axis=0) for g in groups])
    print('Start',a,b,'error after four rounds',sse(groups))

facts = {
    'rateDots': z.loc[dots].to_numpy()[:,:2],
    'centers': states.mean().to_numpy(), 'spreads': states.std().to_numpy(),
    'r': z.corr().iloc[0,1],
    'directions': axes, 'eigen': variances, 'scores': scores,
    'map': p,
    'distances': euclidean[np.triu_indices(8,1)],
    'correlations': correlation[np.triu_indices(8,1)]
}
path = Path(__file__).resolve().parents[1]/'isl-10.cjs'
source = path.read_text()
for key, values in facts.items():
    marker = '/*'+key+'*/'
    text = json.dumps(np.asarray(values).round(10).tolist(), separators=(',', ':'))
    if '--inspect' in sys.argv:
        print(key, text[:100])
        continue
    source, count = re.subn(re.escape(marker)+r'[\d.,\[\]e+-]+', marker+text, source)
    assert count == (2 if key in ['map','distances'] else 1), key
if '--write' in sys.argv:
    path.write_text(source)
else:
    assert path.read_text()==source, 'Unexpected summary drift. Check inputs.'

# Compare the live projection formula to direct projection of all standardized rows.
actual = json.loads(subprocess.check_output(['node', '-e', """
const [a,r,,,neighbor] = require('./isl-10.cjs').lessons
console.log(JSON.stringify({
 ranks:Array.from({length:8},(_,i)=>neighbor.run(i+1,0).ranked),
 projections:[1,2].map(s=>Array.from({length:61},(_,i)=>{
  const {allScores,kept}=a.run(i*3,s)
  return {allScores,kept}
 })),
 recon:Array.from({length:4},(_,j)=>Array.from({length:5},(_,k)=>r.run(j,k)))
}))
"""], cwd=path.parent))
metrics = [np.linalg.norm(p[:,None,:]-p[None,:,:],axis=2), euclidean, correlation]
for origin, orders in enumerate(actual['ranks']):
    for metric, ranking in zip(metrics, orders):
        expected = np.argsort(metric[origin])[1:]
        np.testing.assert_array_equal([u['id'] for u in ranking], expected+1)
        for i, item in zip(expected, ranking):
            np.testing.assert_allclose(item['dist'],[m[origin,i] for m in metrics],atol=1e-8)
print('PASS 168 neighbor ranks and distances vs raw NCI60 profiles and the displayed PCA map')
for scale, projections in enumerate(actual['projections'], 1):
    matrix = z.loc[dots].to_numpy()[:,:2] * [1,scale]
    for degree, item in zip(range(0,181,3), projections):
        rad = np.deg2rad(degree)
        truth = matrix @ [np.cos(rad),np.sin(rad)]
        np.testing.assert_allclose(item['allScores'], truth, atol=1e-8)
        np.testing.assert_allclose(item['kept'], 100*truth.var(ddof=1)/matrix.var(axis=0,ddof=1).sum(), atol=1e-8)
for state, items in enumerate(actual['recon']):
    row = z.loc[show[state]].to_numpy()
    for k, item in enumerate(items):
        rec = (row @ axes[:k].T) @ axes[:k]
        np.testing.assert_allclose(item['observed'],states.loc[show[state]],atol=1e-7)
        np.testing.assert_allclose(item['estimated'],rec*states.std()+states.mean(),atol=1e-7)
        np.testing.assert_allclose(item['prior'],items[max(k-1,0)]['estimated'],atol=1e-7)
        np.testing.assert_allclose(item['previousError'],items[max(k-1,0)]['error'],atol=1e-7)
        np.testing.assert_allclose(item['rebuilt'], rec, atol=1e-8)
        np.testing.assert_allclose(item['error'], np.sum((rec-row)**2), atol=1e-8)
print('PASS 6,100 scores, 122 variance shares and all 20 state reconstructions')
