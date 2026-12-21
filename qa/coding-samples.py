from itertools import product
import json, subprocess, sys
sys.dont_write_bytecode=True
sys.path.insert(0,'practice')
from solutions import time_folds, paired_bootstrap
js="""
const f=require('./coding-samples.cjs').calculate(),folds=[],pairs=[]
for(let m=0;m<2;m++)for(let g=0;g<4;g++)folds.push({...f.folds(m,g),g})
for(let m=0;m<3;m++)pairs.push(f.paired(m))
console.log(JSON.stringify({folds,pairs}))
"""
cases=json.loads(subprocess.check_output(['node','-e',js]))
for case in cases['folds']:
    try:
        target=time_folds(case['times'],len(case['steps']),1,case['g'])
    except ValueError:
        assert not case['valid']
    else:
        assert case['valid']
        assert target==[(s['train'],s['test']) for s in case['steps']]
for case in cases['pairs']:
    actual=paired_bootstrap(case['y'],case['old'],case['next'],case['users'])
    samples=[s['value'] for s in case['samples']]
    raw=[(c==y)-(o==y) for c,o,y in zip(case['next'],case['old'],case['y'])]
    assert case['byRow']==sum(raw)/len(raw)
    assert samples==[sum((raw[0]+raw[1])/2 if u=='a' else raw[2] for u in seq)/2 for seq in product('ab',repeat=2)]
    assert actual==(case['byUser'],min(samples),max(samples))
print("PASS Python time folds, invalid gaps, twelve paired draws and three seeded 2,000-draw summaries")
