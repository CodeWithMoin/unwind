"""Check the browser's six inference calculations against independent references."""
import json
from math import ceil, comb, isclose
from pathlib import Path
from statistics import NormalDist
from subprocess import check_output

script = """
const m = require('./mini-stat.cjs'), c = m.calculate(m.data)
const rows = (n, fn) => Array.from({length:n}, (_, i) => fn(i))
console.log(JSON.stringify({
  fair:rows(21,k=>[c.fair(20,k,false),c.fair(20,k,true)]),
  size:rows(17,k=>['80%','90%'].map(power=>c.size(1+k/4,power))),
  family:rows(40,k=>['Unadjusted','Bonferroni'].map(rule=>c.family(k+1,rule))),
  mix:rows(21,k=>c.mix(5*k)),
  paired:rows(13,k=>c.paired(k)),
  survival:rows(7,k=>['Last seen','Canceled'].map(mode=>c.survival(k+1,mode)))
}))
"""
results = json.loads(check_output(["node", "-e", script], cwd=Path(__file__).resolve().parents[1]))

def lower_tail(n, k):
    return sum(comb(n, i) for i in range(k+1))

for k, (one, two) in enumerate(results["fair"]):
    assert one["total"] == 2**20 - lower_tail(20, k-1)
    assert two["total"] == min(2**20, 2*lower_tail(20, min(k,20-k)))
    for test in [one, two]:
        assert test["p"] == test["total"]/2**20
        assert sum(r["count"] for r in test["rows"] if r["extreme"]) == test["total"]
        assert [r["count"] for r in test["rows"]] == [comb(20,i) for i in range(21)]

z = NormalDist().inv_cdf
for i, values in enumerate(results["size"]):
    for n, target in zip(values, (.8, .9)):
        assert n == ceil(200*(z(.975) + z(target))**2 / (1+i/4)**2)

for n, pair in enumerate(results["family"], 1):
    for result, alpha in zip(pair, (.05, .05/n)):
        assert isclose(result["alpha"], alpha)
        # Disjoint events indexed by the first false positive.
        assert isclose(result["risk"], sum(alpha*(1-alpha)**i for i in range(n)))
    assert pair[1]["risk"] <= .05 + 1e-12

for hard, r in enumerate(results["mix"]):
    assert isclose(r["help"], (hard*45/90 + (20-hard)*9/10)/20)
    assert isclose(r["usual"], (hard*4/10 + (20-hard)*72/90)/20)

for k, r in enumerate(results["paired"]):
    assert r["oldOnly"] == 12-k
    assert r["delta"] == (78+k)-(90-k)
    assert r["p"] == min(1, 2*lower_tail(12,min(k,12-k))/4096)

for i, pair in enumerate(results["survival"]):
    for r, expected in zip(pair, ([1,.8,.8,8/15,8/15,4/15,4/15], [1,.8,.6,.4,.4,.2,.2])):
        assert r["n"] == [5,4,3,2,2,1,0][i]
        assert isclose(r["prob"], expected[i])
        assert [e["before"] for e in r["events"]] == list(range(5,r["n"],-1))

assert sum(len(r)*(2 if isinstance(r[0],list) else 1) for r in results.values()) == 204
print("PASS 204 settings across six inference exercises")
