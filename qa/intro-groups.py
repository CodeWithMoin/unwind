"""Check the NCI60 map and every K-means assignment against the ISLR data."""
import numpy as np, json, sys, rdata, subprocess
from pathlib import Path
data=rdata.read_rda(Path(sys.argv[1])/'NCI60.rda')['NCI60']
x=np.array(data['data'])
x=(x-x.mean(axis=0))/x.std(axis=0,ddof=1)
u,s,_=np.linalg.svd(x,full_matrices=False)
z=(u[:,:2]*s[:2]*np.sign(u[0,:2])).round(2)
values=json.loads(subprocess.check_output(['node','-e',"""
const l=require('./isl-1.cjs').lessons[2]
console.log(JSON.stringify([2,3,4,5].map(k=>l.run(k,1))))
"""]))
total=0
for k,result in enumerate(values,2):
    np.testing.assert_allclose(result['points'],z,atol=1e-10)
    assert result['labels']==list(data['labs'])
    centers=z[[0,12,28,40,60][:k]]
    for step in result['rounds']:
        np.testing.assert_allclose(step['centers'],centers)
        distance=np.linalg.norm(z[:,None,:]-centers,axis=2)
        groups=distance.argmin(axis=1)
        assert step['groups']==groups.tolist()
        centers=np.array([z[groups==g].mean(axis=0) for g in range(k)])
        np.testing.assert_allclose(step['next'],centers)
        total+=len(groups)
    assert np.allclose(step['centers'],centers)
    assert np.bincount(groups).tolist()==result['sizes']
print('PASS 64 rows, 6830 readings, 2D SVD variance',sum(s[:2]**2)/sum(s**2),'and',total,'assignments')
