"""Reproduce the primer from ISLR 1.4 Auto with numpy and rdata.
python qa/primer-auto.py path/to/ISLR/data [--write]
"""
from pathlib import Path
import json
import subprocess
import sys

import numpy as np
import rdata

root=Path(__file__).resolve().parents[1]
raw=rdata.read_rda(Path(sys.argv[1])/'Auto.rda')['Auto']
rows=raw[['horsepower','mpg']].to_numpy()[np.random.default_rng(2).permutation(392)]
train=rows[:10]
valid=rows[196:206]
test=rows[206:216]
assert np.array_equal(np.vstack([train,valid]),json.loads((root/'auto-guide.json').read_text()))
# Nineteen disjoint 10-car samples, all from the training half of split C.
groups=rows[:190].reshape(19,10,2)
def fits(group):
    return [np.poly1d(np.polyfit(*group.T,d)) for d in range(3)]
powers=[49,74,170]
sweep=[[[round(float(f(x)),7) for f in fits(g)[1:]] for g in groups] for x in powers]
extra={'test':test.tolist(),'powers':powers,'sweep':sweep}
file=root/'primer-auto.json'
if '--write' in sys.argv:
    file.write_text(json.dumps(extra,separators=(',',':'))+'\n')
assert json.loads(file.read_text())==extra
if '--write' in sys.argv:
    sys.exit(0)
actual=json.loads(subprocess.check_output(['node','-e',"""
const score=require('./primer.js')(require('./models.js'),require('./auto-guide.json'),require('./primer-auto.json'))
console.log(JSON.stringify({scenes:score.scenes,noise:score.noise,thresholds:Array.from({length:26},(_,i)=>score.alarm(10+i))}))
"""],cwd=root))
rules=fits(train)
for g,group in enumerate([train,valid,test]):
    for d,predict in enumerate(rules):
        expected=predict(group[:,0])
        gaps=group[:,1]-expected
        view=actual['scenes'][g][d]
        np.testing.assert_allclose(view['predictions'],expected,atol=1e-7)
        for key,num in [('rmse',np.sqrt(np.mean(gaps**2))),('mae',np.mean(np.abs(gaps))),('mse',np.mean(gaps**2))]:
            np.testing.assert_allclose(view[key],num,atol=1e-7)
for i,power in enumerate(powers):
    for d in range(2):
        vector=np.array([fits(g)[d+1](power) for g in groups])
        view=actual['noise'][i][d]
        np.testing.assert_allclose(view['values'],vector,atol=1e-7)
        np.testing.assert_allclose(view['sd'],np.std(vector),atol=1e-7)
for t,view in enumerate(actual['thresholds'],10):
    guesses=rules[1](valid[:,0])>=t
    positives=valid[:,1]>=30
    assert view['flags']==guesses.tolist()
    assert view['true']==positives.tolist()
    assert view['correct']==np.sum(guesses==positives)
    assert view['tp']==np.sum(guesses&positives)
    assert view['fp']==np.sum(guesses&~positives)
    assert view['fn']==np.sum(~guesses&positives)
print('PASS 90 Auto predictions, 27 error measures, 114 predictions across repeated fits, 6 spreads and 26 classification cutoffs.')
