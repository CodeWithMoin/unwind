"""Compare JS worked examples with the downloadable workbook and its SQLite queries."""
import json, subprocess, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, "practice")
import sql_practice as ref

assert json.loads(Path("coding-data.json").read_text()) == json.loads(json.dumps(ref.PUBLIC))
js = """
const data=require('./coding-data.json'), sql=require('./coding-sql.cjs').calculate(data)
const history=data.predictions.map((_,i)=>{
 const a=sql.history(i)
 return [a.request,a.orders,a.spend,a.since]
})
const cohort=data.reports.flatMap(([t])=>['A','B'].map(g=>{
 const a=sql.cohort(t,g)
 return [t,g,a.users,a.buyers,a.orders,a.revenue,a.rate]
}))
console.log(JSON.stringify({history,cohort}))
"""
display=json.loads(subprocess.check_output(["node","-e",js]))
for task in json.loads(Path("practice/sql.json").read_text()):
    name=task["id"].split("-")[1]
    ref.check(name,task["solution"])
    assert list(map(tuple,display[name]))==ref.expected(name,ref.PUBLIC)
print("All 13 predictions and 4 experiment summaries agree with SQLite and Python.")
