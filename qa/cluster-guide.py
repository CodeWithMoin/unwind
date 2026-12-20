"""Check all density settings and the displayed Lloyd iterations with scikit-learn and NumPy."""
import json
import subprocess
from pathlib import Path

import numpy as np
from sklearn.cluster import DBSCAN
from sklearn.metrics import silhouette_score

data = json.loads(subprocess.check_output(['node', '-e', """
const M=require('./models')
const {train}=M.data('clustering',1,4,47)
const trace=M.fit('clustering','kmeans',train,{k:2,steps:3}).trace
const density=Array.from({length:27},(_,i)=>{
 const radius=(6+i)/100
 const {labels,core,links}=M.fit('clustering','dbscan',train,{eps:radius,minPts:4})
 return {radius,labels,core,links}
})
const blobs=M.data('clustering',0,10,47).train
const trials=Array.from({length:6},(_,i)=>{
 const fit=M.fit('clustering','kmeans',blobs,{k:i+1})
 return {labels:fit.labels,centers:fit.centers,...M.clusterScores(fit)}
})
console.log(JSON.stringify({train,trace,density,blobs,trials}))
"""], cwd=Path(__file__).resolve().parent.parent))


def coords(rows):
    return np.array([[r['x'], r['y']] for r in rows])


blobs = coords(data['blobs'])
for k, trial in enumerate(data['trials'], 1):
    centers = coords(trial['centers'])
    squares = ((blobs[:, None, :] - centers) ** 2).sum(axis=2)
    labels = squares.argmin(axis=1)
    np.testing.assert_array_equal(labels,trial['labels'])
    np.testing.assert_array_equal(np.bincount(labels),trial['counts'])
    np.testing.assert_allclose(squares.min(axis=1).sum(),trial['cost'],atol=1e-10)
    if k==1:
        assert trial['separation'] is None
    else:
        np.testing.assert_allclose(silhouette_score(blobs,labels),trial['separation'],atol=1e-10)
print('PASS six cost values, assignments, group sizes and five silhouettes. K=1 undefined.')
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
