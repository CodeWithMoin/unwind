"""Use ISLR 1.4 Smarket.rda to reproduce the four rule comparisons in theory.html."""
import json
from pathlib import Path
import sys
import re
import rdata
import numpy as np

page = Path("dist/theory.html").read_text()
counts = json.loads(re.search('id="marketRisk" data-counts="(.*?)"', page)[1])
market = rdata.read_rda(Path(sys.argv[1]) / 'Smarket.rda')['Smarket']
assert market.shape[0] == 1250
for i, period in enumerate([market.Year < 2005, market.Year == 2005]):
    days = market[period]
    yesterday = np.asarray(days.Lag1 > 0)
    actual = np.asarray(days.Direction == 'Up')
    assert counts[i] == [[int(sum(mask)), int(sum(actual[mask]))] for mask in (~yesterday, yesterday)]
    errors = [int(sum(actual != rule)) for rule in (True, False, yesterday, ~yesterday)]
    print(len(days), errors)
    assert errors == [[491, 507, 534, 464], [111, 141, 140, 112]][i]
