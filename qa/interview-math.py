"""Independently recompute the short numerical examples in the practice deck."""
from math import sqrt, log
from pathlib import Path
from statistics import mean, median, NormalDist
import subprocess
import json

root = Path(__file__).resolve().parents[1]
cards = json.loads(subprocess.check_output(
    ['node', '-e', "console.log(JSON.stringify(require('./interview-followups.cjs')))"],
    cwd=root,
))
checked = set()


def answer(key, expected):
    assert expected in cards[key]['answer'], (key, cards[key]['answer'], expected)
    checked.add(key)


pay = [88, 93, 189]
above = [p > 100 for p in pay]
costs = {True: sum(not p for p in above), False: 3 * sum(above)}
answer('frame-the-problem', 'Above' if min(costs, key=costs.get) else 'At most')
changed = [88, 93, 289]
assert median(changed) == median(pay) == 93 and mean(changed) != mean(pay)
answer('center-and-spread', 'median')
answer('conditional-probability', f'{8/(8+12):.0%}')
factor = (2 * 100)**2 / 2**2
answer('prepare-features', f'{factor:,.0f}')
predictions = [3*a + 4*b for a, b in [(2, 0), (1, 1)]]
answer('vectors', ' and '.join(map(str, predictions)))
assert f'{-log(.1):.2f}' in cards['likelihood']['why']
answer('likelihood', '−log(0.1)')
answer('uncertainty', f'{15+5} pairs')
answer('gradient-descent', f'{2-.1*(-4):.1f}')
points = [(0.9, 1), (0.4, 1), (0.6, 0)]
counts = [[sum(y == label and score >= cutoff for score, y in points) for label in [1, 0]]
          for cutoff in [.7, .3]]
assert counts == [[1, 0], [2, 1]]
answer('logistic-regression', 'doubles and a false alarm appears')
answer('nearest-neighbors', f'{8/10:.0%}')
answer('gaussian-naive-bayes', f'{3**2} to 1')
xor = [(x, y, x != y) for x in (0, 1) for y in (0, 1)]


def gini(rows):
    p = mean(r[-1] for r in rows)
    return 2*p*(1-p)


gain = gini(xor) - mean(gini([r for r in xor if r[0] == i]) for i in (0, 1))
assert gain == 0
answer('decision-trees', str(int(gain)))
answer('gradient-boosting', f'{1-.2:+.1f}')
a, b = [0, 4], [2, 2]
assert mean(a) == mean(b)
rmse = [sqrt(mean(y*y for y in values)) for values in [a, b]]
answer('regression-metrics', 'Model ' + 'AB'[rmse.index(min(rmse))])
answer('thresholds-roc-and-precision-recall', 'Model ' + 'AB'[[30, 40].index(max(30, 40))])
answer('hierarchical-clustering', str(4-1))
answer('anomaly-detection', f'{30/(30+2/.1):.0%}')
z = NormalDist().inv_cdf
delta = (z(.975) + z(.8)) * 10 * sqrt(2/800)
answer('power-and-sample-size', f'{delta:.1f} minutes')
assert mean([10]*90 + [-50]*10) == 4 and mean([10, -50]) == -20
answer('paired-and-clustered-data', 'Per request')
answer('forecasting', f'{100*3//(3+1)}th')
answer('off-policy-evaluation', f'{.4/.02:.0f}')
answer('treatment-uplift', 'Station B' if .60-.20 > .90-.80 else 'Station A')
print(f'PASS {len(checked)} numeric interview follow-ups')
