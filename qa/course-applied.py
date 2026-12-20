"""Reference calculations for the applied course, including both display modes."""
from pathlib import Path
from math import isclose, sqrt
from subprocess import check_output
import json

src = Path(__file__).resolve().parents[1]
script = """
const load=name=>{const m=require('./mini-'+name+'.cjs');return m.calculate(m.data)}
const c=load('applied'),d=load('decisions')
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
console.log(JSON.stringify({
  forecast:many(22,k=>c.backtest(25+k)),
  list:many(6,k=>['Sports','Events'].map(g=>c.rank(k+1,g))),
  trial:many(19,i=>c.trial(70+i*5)),
  shift:many(11,k=>['Same rates','Worse'].map(s=>c.shift(10*k,s))),
  ips:many(11,k=>['Original','One more'].map(s=>d.estimate(10*k,s))),
  treatment:many(46,k=>['Equal','School $16'].map(s=>d.uplift(5+k,s)))
}))
"""
cases = json.loads(check_output(["node","-e",script],cwd=src))
for v, result in enumerate(cases["forecast"], 25):
    assert result["oldMiss"] == [5,2,4]
    assert result["newMiss"] == [3,1,abs(37-v)]
    assert isclose(result["before"]-result["after"],(7-abs(37-v))/3,abs_tol=1e-14)

for k, pair in enumerate(cases["list"], 1):
    for r, labels in zip(pair, [[1,0,1,1,0,0],[0,1,0,0,1,1]]):
        assert [w["word"] for w in r["top"]] == "badminton tournament golf volleyball wimbledon championships".split()
        assert r["hits"] == sum(labels[:k])
        assert isclose(r["precision"],sum(labels[:k])/k)
        assert isclose(r["recall"],sum(labels[:k])/3)

for v, r in zip(range(70,161,5),cases["trial"]):
    s = 100*sqrt((v*(500-v) + 100*400)/500**3)
    effect = v/5-20
    assert isclose(r["d"],effect)
    assert isclose(r["lo"],effect-1.96*s)
    assert isclose(r["hi"],effect+1.96*s)
    assert -12 <= r["lo"] < r["hi"] <= 18

for i, pair in enumerate(cases["shift"]):
    for r, rate in zip(pair,[25,35]):
        assert r["total"] == (10-i)*5+i*rate
        assert r["standard"] == 9*5+rate

for i, pair in enumerate(cases["ips"]):
    for extra, r in enumerate(pair):
        if i==0:
            assert r["weighted"] is None and r["raw"]==.5
            continue
        assert isclose(r["raw"],(40+i+extra)/(80+10*i))
        assert isclose(r["weighted"],(.5+(i+extra)/(10*i))/2)
    if i:
        assert isclose(pair[1]["weighted"]-pair[0]["weighted"],.05/i)

for n, pair in enumerate(cases["treatment"],5):
    delta = 35-n
    half = 1.96*sqrt(sum(y*(100-y)/100 for y in [70,65,40,n]))
    for r, cost in zip(pair,[4,16]):
        assert r["netStadium"]==1
        assert r["netSchool"]==40-n-cost
        assert isclose(r["lo"],delta-half)
        assert isclose(r["hi"],delta+half)
        assert -35 <= r["lo"] < r["hi"] <= 52
print("PASS 189 applied calculations across six lessons")
