"""Check all count ranges by inverting the SciPy hypergeometric tails."""
import json
import subprocess
from pathlib import Path
import numpy as np
from scipy.stats import hypergeom

ref=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("./proof-audit.cjs")))'],
                                      cwd=Path(__file__).resolve().parent.parent))
totals=np.arange(1981)
for k,limits in enumerate(ref['intervals']):
    inside=(hypergeom.cdf(k,1980,totals,198)>=.025)&(hypergeom.sf(k-1,1980,totals,198)>=.025)
    np.testing.assert_array_equal(totals[inside],np.arange(limits[0],limits[1]+1))
k=np.arange(68)
p=hypergeom.pmf(k,1980,67,198)
np.testing.assert_allclose(p,ref['probability'],rtol=1e-10)
np.testing.assert_allclose([p.sum(),10*k@p,12/(12+10*k)@p],[1,67,.16973882036094])
print('PASS 21 exact intervals over 1,981 miss totals and 68 audit probabilities')
