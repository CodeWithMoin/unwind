"""Run with NumPy and SciPy after verifying NCI60 distances via unsupervised-data.py."""
import json
from pathlib import Path
import subprocess

import numpy as np
from scipy.cluster.hierarchy import linkage, fcluster
from scipy.spatial.distance import squareform

data = json.loads(subprocess.check_output(['node','-e',"""
const [,,km,tree,neighbor]=require('./isl-10.cjs').lessons
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
console.log(JSON.stringify({
 km:list(3,i=>km.run(i,4)),
 d:tree.run(0,70).d,
 joins:list(3,i=>tree.run(i,70).joins),
 groups:list(3,i=>list(61,h=>tree.run(i,h+70).groups)),
 rankings:list(8,i=>list(3,m=>neighbor.run(i+1,m).order))
}))
"""],cwd=Path(__file__).resolve().parents[1]))
d = np.array(data['d'])
for i,method in enumerate(['single','average','complete']):
    tree = linkage(squareform(d),method=method)
    clusters = [{j} for j in range(8)]
    for (a,b,h,_),join in zip(tree,data['joins'][i]):
        left,right = clusters[int(a)],clusters[int(b)]
        assert {frozenset(left),frozenset(right)} == {frozenset(join['left']),frozenset(join['right'])}
        np.testing.assert_allclose(join['height'],h)
        expected = sorted(d[u,v] for u in left for v in right)
        np.testing.assert_allclose(sorted(x['value'] for x in join['cross']),expected)
        clusters.append(left|right)
    for t,groups in enumerate(data['groups'][i],70):
        labels = fcluster(tree,t,criterion='distance')
        expected = {frozenset(np.where(labels==c)[0]) for c in set(labels)}
        assert expected=={frozenset(g) for g in groups}
print('PASS 21 linkage heights, pair sets and 183 horizontal cuts vs SciPy')

points = np.array(data['km'][0]['points'])
losses=[]
for mask in range(1,128):
    m=np.array([bool(mask & (1<<i)) for i in range(8)])
    losses.append(sum(np.sum((x-x.mean(axis=0))**2) for x in [points[m],points[~m]]))
for run,(a,b) in zip(data['km'],[(0,1),(0,7),(0,3)]):
    np.testing.assert_allclose(run['minimum'],min(losses))
    centers=points[[a,b]]
    for frame in run['rounds']:
        labels = np.argmin(np.linalg.norm(points[:,None]-centers,axis=2),axis=1)
        np.testing.assert_array_equal(frame['groups'],labels)
        np.testing.assert_allclose(frame['before'],np.sum((points-centers[labels])**2))
        centers = np.stack([points[labels==k].mean(axis=0) for k in range(2)])
        np.testing.assert_allclose(frame['after'],np.sum((points-centers[labels])**2))
        np.testing.assert_allclose(centers,frame['next'])
print('PASS 127 exhaustive splits, all three center paths and their squared losses')
