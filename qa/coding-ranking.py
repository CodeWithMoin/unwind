import json, subprocess, sys, math
sys.dont_write_bytecode=True
sys.path.insert(0,'practice')
from solutions import cosine_top_k, ndcg_at_k, roc_auc
code="""
const f=require('./coding-ranking.cjs').calculate(),out={auc:[],ndcg:[],cosine:[]}
for(let mode=0;mode<2;mode++)for(let s=1;s<=7;s++)out.auc.push(f.auc(mode,s))
for(let mode=0;mode<3;mode++)for(let g=0;g<=4;g++)for(let k=1;k<=3;k++)out.ndcg.push({...f.ndcg(mode,g,k),k})
for(let mode=0;mode<4;mode++)for(let mag=0;mag<3;mag++)for(let k=0;k<=4;k++)out.cosine.push({...f.cosine(mode,k,mag),k})
console.log(JSON.stringify(out))
"""
results=json.loads(subprocess.check_output(['node','-e',code]))
for case in results['auc']:
    assert math.isclose(roc_auc(case['y'],case['scores']),case['value'])
for case in results['ndcg']:
    assert math.isclose(ndcg_at_k(case['grades'],case['scores'],case['k']),case['value'])
def vec(pair):
    return {k:v for k,v in zip('xy',pair) if v}
for case in results['cosine']:
    ref=cosine_top_k(vec(case['q']),{name:vec(x) for name,x in case['docs'].items()},case['k'])
    rows=case['answer']
    assert len(ref)==len(rows)
    for (doc,score),row in zip(ref,rows):
        assert row['id']==doc and math.isclose(row['score'],score)
print("PASS Python", {k:len(v) for k,v in results.items()})
