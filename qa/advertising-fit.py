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
    for j,features in enumerate([[news],[tv,radio,news]]):
        design=np.column_stack([np.ones(len(y)),*features])
        coef=np.linalg.lstsq(design,y,rcond=None)[0]
        df=len(y)-len(coef)
        residuals=y-design@coef
        sd=np.sqrt((residuals@residuals)/df*np.linalg.inv(design.T@design)[-1,-1])
        check(out['se'][j],sd)
        check(out['limits'][j],1000*(coef[-1]+t.ppf([.025,.975],df)*sd))
    expected=partial@[1,tv.mean(),radio.mean(),amount] if adjust else simple@[1,amount]
    check(out['bars'][1][1],1000*expected)
for amount,interact,out in cases[3]:
    weights=fit(tv,radio,tv*radio) if interact else np.r_[fit(tv,radio),0.]
    check([out[k] for k in 'abcd'],weights)
    check(out['at150'],weights@[1,150,amount,150*amount])
    slopes = [fit(tv,radio)[1], fit(tv,radio,tv*radio) @ [0,1,0,amount]]
    check(out['gains'], np.array(slopes)*1000)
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

# Recreate each simulated response vector using a complete orthonormal basis
# for the actual Advertising design. Fit the resulting 100 datasets with QR.
state = 47
def uniform():
    global state
    state = (1664525*state+1013904223)%(2**32)
    return (state+.5)/(2**32)

import math
def normal():
    return math.sqrt(-2*math.log(uniform()))*math.cos(2*math.pi*uniform())

z=np.array([[normal() for j in range(201)] for i in range(100)])
X=np.column_stack([np.ones(200),tv])
a,b=fit(tv)
rss=np.sum((y-X@np.array([a,b]))**2)
Q,R=np.linalg.qr(X, mode='complete')
Q[:,:2]*=np.sign(np.diag(R[:2]))
sigma=np.sqrt(rss/198)
target=X@np.array([a,b])
observations=target[:,None]+sigma*(Q@z[:,:200].T)
coefficients=np.linalg.lstsq(X,observations,rcond=None)[0]
scatter=np.sqrt(np.sum((observations-X@coefficients)**2,axis=0)/198)
# Invoke the same chart code as the browser using the original chapter functions.
events=json.loads(subprocess.check_output(['node','-e',r"""
const fs=require('fs'),vm=require('vm')
const scope={window:{},ADVERTISING_DOTS:[]}
vm.runInNewContext(fs.readFileSync('advertising.js','utf8'),scope)
const mock=()=>'',env={line:mock,svg:mock,key:mock,label:mock,headline:mock,fmt:mock}
const render=scope.window.lessonCharts(env)['confidence-and-prediction-intervals'][0]
const run=require('./isl-3.cjs').lessons[1].run
const rows=[]
for(let x=10;x<=310;x+=5)for(let i=0;i<3;i++){
 const markup=render(run(x,i),[x,i],-1).evidence[1]
 rows.push([x,i,...Array.from(markup.matchAll(/class="(contains|outside)"/g),m=>+(m[1]==='contains'))])
}
console.log(JSON.stringify(rows))
"""],cwd=root))
for at,level,*row in events:
    point=np.array([1,at])
    truth=point@np.array([a,b])
    predicted=point@coefficients
    new=truth+sigma*z[:,-1]
    leverage=point@np.linalg.inv(X.T@X)@point
    mult=t.ppf([.95,.975,.995][level],198)*scatter
    narrow=mult*np.sqrt(leverage)
    broad=mult*np.sqrt(1+leverage)
    expected=np.array([abs(predicted-truth)<=narrow,abs(predicted-new)<=broad,abs(predicted-new)<=narrow])
    np.testing.assert_array_equal(np.array(row).reshape(3,100),expected)
    if at==150:
        print('Coverage at $150k',level,expected.sum(axis=1))
assert len(events)==183
print('PASS 54,900 individual coverage outcomes against 100 full simulated least-squares fits')

# Check deletion influence by directly comparing fitted values for all 13
# budgets to the predictions after leaving out the added observation.
leverages=json.loads(subprocess.check_output(['node','-e',"""
const run=require('./isl-3.cjs').lessons[4].run
const rows=[]
for(let x=10;x<=600;x+=10)for(let s=-6;s<=10;s++){
 const out=run(x,s)
 rows.push([x,s,out.variance,out.cooksD])
}
console.log(JSON.stringify(rows))
"""],cwd=root))
original=fit(tv[:12],output=y[:12])
for budget,surprise,variance,distance in leverages:
    design=np.column_stack([np.ones(13),np.r_[tv[:12],budget]])
    before=design@original
    observations=np.r_[y[:12],before[-1]+surprise]
    after=design@np.linalg.lstsq(design,observations,rcond=None)[0]
    var=np.sum((observations-after)**2)/11
    assert abs(var-variance)<1e-9
    assert abs(distance-np.sum((before-after)**2)/(2*var))<1e-9
print('PASS',len(leverages),'direct deletion refits and Cook distances')
