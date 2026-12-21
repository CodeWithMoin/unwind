"""Check raw Wage training errors separately from the three rounded examples."""
import json, sys, subprocess, rdata
from pathlib import Path
import numpy as np
w=rdata.read_rda(Path(sys.argv[1])/'Wage.rda')['Wage']
x=np.column_stack([np.ones(len(w)),w.age-40,w.year-2006])
y=w.wage.to_numpy()
coef=np.linalg.lstsq(x,y,rcond=None)[0]
np.testing.assert_allclose(coef.round(2),[110.27,.7,1.20])
cases=json.loads(subprocess.check_output(['node','-e',"""
const run=require('./isl-1.cjs').lessons[3].run
console.log(JSON.stringify(Array.from({length:21},(_,i)=>[1,2,3].map(r=>run(r,i/10)))))
"""]))
def rmse(z):
    return np.sqrt(np.mean(np.square(z)))
for i,rows in enumerate(cases):
    yhat=x@np.array([110.27,i/10,1.20])
    for j,row in enumerate(rows):
        np.testing.assert_allclose(row['guesses'],yhat[:3])
        np.testing.assert_allclose(row['y'],y[:3].round(2))
        np.testing.assert_allclose(row['miss'],y[j].round(2)-yhat[j])
        np.testing.assert_allclose(row['three'],rmse(y[:3].round(2)-yhat[:3]))
        np.testing.assert_allclose(row['full'],rmse(y-yhat),rtol=1e-10)
print('PASS 63 selected predictions, rounded residuals and RMSE against 3,000 workers at 21 weights')
