"""Compare each age and window with the individual records in ISLR 1.4."""
from pathlib import Path
import sys
import json
import subprocess

import numpy as np
import rdata

wages = rdata.read_rda(Path(sys.argv[1]) / 'Wage.rda')['Wage']
ages = wages.age.to_numpy()
pay = wages.wage.to_numpy()
trials = json.loads(subprocess.check_output(['node', '-e', """
const l=require('./isl-1.cjs').lessons[0]
const results=[]
for(let age=18;age<=80;age++) for(let width=0;width<=10;width++){
 const {guess,count,total,low,high}=l.run(age,width)
 results.push([age,width,guess,count,total,low,high])
}
console.log(JSON.stringify(results))
"""],cwd=Path(__file__).resolve().parents[1]))
missing = []
for age, width, prediction, n, total, low, high in trials:
    group = pay[np.abs(ages-age)<=width]
    assert n == len(group)
    # The static lesson stores per-age totals rounded to four decimals in $k.
    np.testing.assert_allclose(total, group.sum(), rtol=0, atol=(2*width+1)*.000051)
    if n:
        np.testing.assert_allclose(prediction, group.mean(), rtol=0, atol=.000051)
        np.testing.assert_allclose([low,high], [group.min(),group.max()], rtol=0, atol=.0051)
    else:
        missing.append((age,width))
        assert low is None and high is None
        np.testing.assert_allclose(prediction, pay.mean(), atol=2e-6)
assert missing == [(78,0),(79,0)]
print('PASS',len(trials),'windows against 3,000 individual Wage records, including both empty windows')
