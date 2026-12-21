"""Compare the grouping lessons with NumPy, SciPy and scikit-learn.
Run qa/unsupervised-data.py first to validate the derived ISL sample coordinates.
"""
from pathlib import Path
import json
import subprocess
import numpy as np
from scipy.cluster.hierarchy import linkage, fcluster
from scipy.spatial.distance import squareform
from sklearn.cluster import DBSCAN

js=json.loads(subprocess.check_output(['node','-e',"""
const {calculate,data}=require('./mini-groups.cjs')
const c=calculate(data),range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
console.log(JSON.stringify({
 points:c.points,d:data.distances,
 means:Object.keys(data.runs).map(key=>range(c.means(0,key).limit+1,i=>c.means(i,key))),
 trees:Object.keys(data.trees).map(key=>range(61,i=>c.hierarchy(70+i,key).groups)),
 dbscan:[2,3,4].map(min=>range(35,i=>c.density(3+i/2,min)))
}))
"""],cwd=Path(__file__).resolve().parent.parent))
x=np.array(js['points'])
for (a,b),run in zip([(0,1),(0,7),(0,3)],js['means']):
    centers=x[[a,b]]
    loss=np.inf
    for step,result in enumerate(run):
        if step%2==1:
            groups=np.linalg.norm(x[:,None,:]-centers,axis=2).argmin(axis=1)
        elif step:
            centers=np.stack([x[groups==j].mean(axis=0) for j in range(2)])
        np.testing.assert_allclose(result['centers'],centers)
        if step:
            np.testing.assert_array_equal(result['groups'],groups)
            cost=((x-centers[groups])**2).sum()
            np.testing.assert_allclose(result['loss'],cost)
            assert cost<=loss+1e-10
            loss=cost
    np.testing.assert_array_equal(np.linalg.norm(x[:,None,:]-centers,axis=2).argmin(axis=1),groups)
for method,cases in zip(['single','average','complete'],js['trees']):
    tree=linkage(squareform(js['d']),method=method)
    for cut,groups in enumerate(cases,70):
        labels=fcluster(tree,cut,criterion='distance')
        assert sorted(sorted(g) for g in groups)==sorted(np.flatnonzero(labels==i).tolist() for i in set(labels))
for minimum,cases in zip([2,3,4],js['dbscan']):
    for i,case in enumerate(cases):
        radius=3+i/2
        model=DBSCAN(eps=radius,min_samples=minimum,algorithm='kd_tree').fit(x)
        np.testing.assert_array_equal(case['labels'],model.labels_)
        assert case['noise']==np.sum(model.labels_==-1)
        assert case['count']==len(set(model.labels_)-{-1})
        for j,point in enumerate(x):
            neighbors=np.flatnonzero(np.linalg.norm(x-point,axis=1)<=radius)
            np.testing.assert_array_equal(case['nearby'][j],neighbors)
            expected='Noise' if model.labels_[j]<0 else 'Core' if j in model.core_sample_indices_ else 'Border'
            assert case['types'][j]==expected
print('PASS 15 K-means stages, 183 cuts and 105 DBSCAN fits including 840 point roles')

# Trace a genuinely ambiguous border on the same projection extended to all 64.
pc=np.array(json.loads((Path(__file__).resolve().parents[1]/'nci60-map.json').read_text()))
np.testing.assert_array_equal(pc[:8],x)
for direction in [1,-1]:
    model=DBSCAN(eps=12,min_samples=4).fit(pc[::direction])
    labels=model.labels_[::direction]
    ids=np.arange(64)[::direction][model.core_sample_indices_]
    assert 60 not in ids and 55 in ids and 63 in ids
    assert set(labels)=={-1,0,1,2,3}
    assert labels[55]!=labels[63]
    assert labels[60]==labels[55 if direction==1 else 63]
    sizes=[int(sum(labels==labels[i])) for i in (55,63)]
    assert sizes==([4,5] if direction==1 else [3,6])
print('PASS full NCI60 projection, sample 61 joins different groups under reversed traversal')
