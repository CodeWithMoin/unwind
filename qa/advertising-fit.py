"""Independently verify the Chapter 3 calculations against Advertising.csv.
Run python3 qa/advertising-fit.py path/to/Advertising.csv with NumPy and SciPy.
Source https://www.statlearning.com/resources-first-edition (Advertising).
"""
import csv
import json
from pathlib import Path
import subprocess
import sys
import numpy as np
from scipy.stats import t

root=Path(__file__).resolve().parent.parent
with Path(sys.argv[1]).open(encoding='utf-8-sig') as f:
    data=list(csv.DictReader(f))
tv,radio,news,y=np.array([[float(r[c]) for c in ('TV','radio','newspaper','sales')] for r in data]).T
assert len(tv)==200

# Quantize the background dots, preserving the first market as the worked example.
dots=[[round(x/5)*5,round(v*2)/2] for x,v in zip(tv,y)]
dots[0]=[tv[0],y[0]]
dest=root/'ad-dots.json'
if '--refresh-dots' in sys.argv:
    dest.write_text(json.dumps(dots,separators=(',',':'))+'\n')
assert json.loads(dest.read_text())==dots

def fit(*columns,output=y):
    X=np.column_stack([np.ones(len(output)),*columns])
    return np.linalg.lstsq(X,output,rcond=None)[0]

def check(actual,expected):
    np.testing.assert_allclose(actual,expected,atol=1e-7,rtol=1e-8)

# Evaluate endpoints and defaults using the actual functions in the static build.
cases=json.loads(subprocess.check_output(['node','-e',"""
const {lessons}=require('./isl-3.cjs')
const values=c=>[c[1],c[4],c[2]]
console.log(JSON.stringify(lessons.map(l=>values(l.controls[0]).flatMap(x=>
  values(l.controls[1]).map(z=>[x,z,l.run(x,z)])))))
"""],cwd=root))
a,b=fit(tv)
rss=np.sum((y-a-b*tv)**2)
for start,gain,out in cases[0]:
    check([out['intercept'],out['slope']],[a,b])
    check([v for _,v in out['bars']],[np.sum((y-start-gain*tv/1000)**2),rss,np.sum((y-y.mean())**2)])
X=np.column_stack([np.ones(200),tv])
for x,level,out in cases[1]:
    v=np.array([1,x])
    h=v@np.linalg.inv(X.T@X)@v
    critical=t.ppf([.95,.975,.995][level],198)
    margins=critical*np.sqrt((rss/198)*np.array([h,1+h]))
    check([out['average'],out['single']],margins)
    check(out['mean'],a+b*x)
for amount,adjust,out in cases[2]:
    partial=fit(tv,radio,news)
    simple=fit(news)
    check([out['simple'],out['adjusted']],[simple[-1],partial[-1]])
    expected=partial@[1,tv.mean(),radio.mean(),amount] if adjust else simple@[1,amount]
    check(out['bars'][1][1],1000*expected)
for amount,interact,out in cases[3]:
    weights=fit(tv,radio,tv*radio) if interact else np.r_[fit(tv,radio),0.]
    check([out[k] for k in 'abcd'],weights)
    check(out['at150'],weights@[1,150,amount,150*amount])
for x,surprise,out in cases[4]:
    start,slope=fit(tv[:12],output=y[:12])
    extended=np.r_[tv[:12],x]
    responses=np.r_[y[:12],start+slope*x+surprise]
    new_a,new_b=fit(extended,output=responses)
    X=np.column_stack([np.ones(13),extended])
    projection=X@np.linalg.pinv(X)
    check([out['original'],out['slope'],out['leverage'],out['residual']],
          [slope,new_b,projection[-1,-1],responses[-1]-new_a-new_b*x])
print('PASS 200 display coordinates and 45 comparisons with independent least squares, t cutoffs and projection matrix')


# Check the actual chart readouts against 200 individual residuals, including
# the held slider steps nearest the optimum and the two steepest endpoints.
trials=json.loads(subprocess.check_output(['node','-e',"""
const {lessons}=require('./isl-3.cjs')
const values=[]
for(let a=40;a<=120;a++)for(let b=0;b<=80;b++){
 const {miss,bars}=lessons[0].run(a/10,b)
 values.push([miss,bars[0][1],Math.round(1000*Math.sqrt(bars[0][1]/200))])
}
console.log(JSON.stringify(values))
"""],cwd=root))
for i,(miss,total,units) in enumerate(trials):
    start,delta=divmod(i,81)
    residuals=y-(start+40)/10-tv*delta/1000
    assert abs(residuals[0]-miss)<1e-8
    assert abs(residuals@residuals-total)<1e-7
    assert units==round(1000*np.sqrt(np.mean(residuals**2)))
print('PASS 6,561 trial lines checked against all 200 observations')
