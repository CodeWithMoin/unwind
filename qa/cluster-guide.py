"""Check all density settings and the displayed Lloyd iterations with scikit-learn and NumPy."""
import json
import subprocess
from pathlib import Path

import numpy as np
from sklearn.cluster import DBSCAN

data = json.loads(subprocess.check_output(['node', '-e', """
const M=require('./models')
const {train}=M.data('clustering',1,4,47)
const trace=M.fit('clustering','kmeans',train,{k:2,steps:3}).trace
const density=Array.from({length:27},(_,i)=>{
 const radius=(6+i)/100
 const {labels,core,links}=M.fit('clustering','dbscan',train,{eps:radius,minPts:4})
 return {radius,labels,core,links}
})
console.log(JSON.stringify({train,trace,density}))
"""], cwd=Path(__file__).resolve().parent.parent))


def coords(rows):
    return np.array([[r['x'], r['y']] for r in rows])


points = coords(data['train'])
centers = coords(data['trace'][0])
losses = []
for step, target in enumerate(data['trace']):
    if step:
        centers = np.stack([points[labels == j].mean(axis=0) for j in range(2)])
    np.testing.assert_allclose(centers, coords(target), atol=1e-12)
    squares = ((points[:, None, :] - centers) ** 2).sum(axis=2)
    labels = squares.argmin(axis=1)
    losses.append(squares.min(axis=1).sum())
np.testing.assert_allclose(losses, [41.384676547, 23.118597293, 23.111918172, 23.111918172])

for row in data['density']:
    r = row['radius']
    db = DBSCAN(eps=r, min_samples=4, algorithm='kd_tree').fit(points)
    np.testing.assert_array_equal(row['labels'], db.labels_)
    cores = set(db.core_sample_indices_)
    assert set(np.flatnonzero(row['core'])) == cores
    reached = set()
    for origin, dest in row['links']:
        assert origin in cores and dest not in reached
        assert np.linalg.norm(points[origin] - points[dest]) <= r
        assert db.labels_[origin] == db.labels_[dest]
        reached.add(dest)
    roots = set(np.flatnonzero(db.labels_ >= 0)) - reached
    assert roots <= cores
    assert len({db.labels_[i] for i in roots}) == len(roots) == db.labels_.max() + 1
print('PASS three center updates, four losses, 4455 density roles and all drawn links')
