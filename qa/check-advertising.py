"""Compare the lesson inputs with ISL's public CSVs. No network needed.
Pass a directory containing Advertising.csv and Income1.csv from
https://www.statlearning.com/resources-first-edition
"""
import csv
import json
import re
from pathlib import Path
import subprocess
import sys

root = Path(sys.argv[1])
def records(name):
    with (root / name).open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

ads = records('Advertising.csv')
incomes = records('Income1.csv')
assert len(ads) == 200 and len(incomes) == 30
actual = json.loads(subprocess.check_output([
    'node', '-e', """const [ads,pay] = require('./isl-2.cjs').lessons
console.log(JSON.stringify([ads.run(0,0).rows,pay.run(1,1).income]))"""
], cwd=Path(__file__).resolve().parent.parent))
source = (Path(__file__).resolve().parents[1] / 'foundations.js').read_text()
def constant(name):
    return json.loads(re.search(r'^const ' + name + '=(.*)$', source, re.M)[1])

samples = constant('examples')
bins = constant('bins')
for i, stats in enumerate(actual[0]):
    sales = [float(r['sales']) for r in ads if i*50 <= float(r['TV']) < (i+1)*50]
    assert stats == [len(sales),round(sum(sales),1),sum(s>=15 for s in sales)]
    assert bins[i] == [sum(5*j<=s<5*(j+1) for s in sales) for j in range(6)]
    index, row = next((j,r) for j,r in enumerate(ads,1) if i*50<=float(r['TV'])<(i+1)*50)
    assert samples[i] == [index,round(float(row['TV'])*1000),round(float(row['sales'])*1000)]
for i,r in enumerate(incomes):
    # Income1 is an approximately equally spaced grid. Snap to the ideal grid
    # before breaking near-equal distance ties consistently.
    assert abs(float(r['Education'])-(10+i*12/29))<.025
    assert round(float(r['Income'])) == actual[1][i]
print('PASS 200 market summaries, 36 sales bins, six market records and 30 rounded Income1 responses')

# Reconstruct every training and validation fit directly from the CSV.
values = [round(float(r['Income'])) for r in incomes]
fits = json.loads(subprocess.check_output([
    'node', '-e', """const run=require('./isl-2.cjs').lessons[1].run
console.log(JSON.stringify(Array.from({length:10},(_,k)=>[0,1,2].map(i=>run(2*k+1,i)))))"""
], cwd=Path(__file__).resolve().parent.parent))
sweep=[]
for k, sets in zip(range(1,20,2),fits):
    scores = []
    for offset, fit in enumerate(sets):
        hidden = list(range(offset,30,3))
        known = [i for i in range(30) if i not in hidden]
        # Rank every neighbor by distance first, then education.
        neighbors = [sorted(known,key=lambda j:(abs(j-i),j))[:k] for i in range(30)]
        pred = [sum(values[j] for j in row)/k for row in neighbors]
        scores.append(sum((pred[i]-values[i])**2 for i in hidden)/10)
        assert fit['neighborsByPerson'] == [neighbors[i] for i in hidden]
        assert pred == fit['fitted']
    sweep.append(scores)
    for fit in sets:
        assert max(abs(a-b) for a,b in zip(scores,fit['folds']))<1e-9
for sets in fits:
    for fit in sets:
        for a,b in zip(fit['sweep'],sweep,strict=True):
            assert max(abs(x-y) for x,y in zip(a,b,strict=True))<1e-9
assert [1+2*min(range(10),key=lambda j:sweep[j][i]) for i in range(3)]==[3,5,7]
assert 1+2*min(range(10),key=lambda j:sum(sweep[j]))==5
print('PASS 900 predictions, 300 held-out neighborhoods and all three fold scores at 10 K settings')
