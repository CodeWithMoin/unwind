import json
from pathlib import Path
import numpy as np
src=Path(__file__).resolve().parents[1]
words=json.loads((src/'words.json').read_text())
xyz=np.array(json.loads((src/'xyz.json').read_text()))
v=np.fromfile(src/'vec.bin',dtype='<f4').astype(float).reshape(-1,100)
assert v.shape==(6000,100) and xyz.shape==(6000,3) and len(set(words))==6000
assert np.isfinite(v).all() and np.isfinite(xyz).all()
unit=v/np.linalg.norm(v,axis=1)[:,None]
assert np.isfinite(unit).all()
i=words.index
for a,b,want in [('ocean','sea',.839),('guitar','ocean',.198),('tennis','badminton',.774),('tennis','squash',.636),('moon','mars',.747)]:
    actual=unit[i(a)]@unit[i(b)]
    print(a,b,actual)
    assert abs(want-actual)<.0005
dist=np.linalg.norm(xyz-xyz[i('tennis')],axis=1)
assert dist[i('squash')]<dist[i('badminton')]
q=v[i('paris')]-v[i('france')]+v[i('italy')]
scores=unit@q/np.linalg.norm(q)
scores[[i('paris'),i('france'),i('italy')]]=-2
assert words[scores.argmax()]=='rome' and round(scores.max(),3)==.808
print('PASS all vector dimensions, five pairs, map reversal and analogy')
