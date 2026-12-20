"""Compare the lesson inputs with ISL's public CSVs. No network needed.
Pass a directory containing Advertising.csv and Income1.csv from
https://www.statlearning.com/resources-first-edition
"""
import csv
import json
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
for i, stats in enumerate(actual[0]):
    sales = [float(r['sales']) for r in ads if i*50 <= float(r['TV']) < (i+1)*50]
    assert stats == [len(sales),round(sum(sales),1),sum(s>=15 for s in sales)]
for i,r in enumerate(incomes):
    # Income1 is an approximately equally spaced grid. Snap to the ideal grid
    # before breaking near-equal distance ties consistently.
    assert abs(float(r['Education'])-(10+i*12/29))<.025
    assert round(float(r['Income'])) == actual[1][i]
print('PASS 200 market summaries and 30 rounded Income1 responses')
