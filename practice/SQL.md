# SQL interview practice

Write two queries that produce the same answers a reporting or feature pipeline could have produced at the time. The examples use integer hours from one common origin, integer cents and synthetic data. The checker needs Python 3.10+ with SQLite window functions.

## Try a problem

Run these commands in the unzipped exercise folder. Each run creates fresh in-memory databases. The checker reads one SQL statement from your file. Use your own queries or the provided references.

```sh
python3 sql_practice.py cohort --data
python3 sql_practice.py cohort cohort.sql --plan
python3 sql_practice.py history --data
python3 sql_practice.py history history.sql --plan
```

The first and third commands print table definitions, sample data and target rows. Create `cohort.sql` and `history.sql` yourself with a text editor. Use one `SELECT`, optionally starting with `WITH`, and match column names and order exactly. An empty result should still have the requested output columns.

To check the bundled queries, run the following command. The SQL and hints are in `sql.json`. The optional `--plan` flag prints SQLite’s query plan for the first fixture.

```sh
python3 sql_practice.py --solutions --plan
```

## The two clocks

An event can occur at hour 167 but arrive at hour 200. Both times matter. A revision replaces an entire event row. Each event belongs to a single user and has a globally unique event ID. Revisions can change the amount, event time or event kind. Choose the latest visible revision by receipt time, breaking ties with the larger revision ID. A later `void` removes an earlier purchase, even if its original payment is still present in the log.

## 1. Seven-day conversion by assignment arm

Each user has one experiment assignment. For every reporting hour in `reports`, use revisions received **at or before** that hour. Include a user when 168 hours have elapsed since assignment. Count purchases in the half-open interval from assignment through just before assignment plus 168 hours. Include users who never purchased.

Return these columns in order and sort by `as_of_h`, then `arm`. Emit a group only when it has eligible users.

| Column | Meaning |
| --- | --- |
| as_of_h, arm | Reporting hour and assigned experiment group |
| users | All eligible users in the arm |
| buyers | Eligible users with at least one purchase |
| orders | Purchases after version selection |
| revenue_cents | Total purchase amount in cents |
| buyer_rate | Buyers divided by users, rounded to four decimals |

At hour 216, arm A has three eligible users. User 1 contributes 600 cents from the corrected order plus 200 cents from an order at hour 167. The order at hour 168 falls outside the window. User 2 has no qualifying purchases yet and user 3 has no events. One buyer out of three gives 0.3333. At hour 240 a void removes the 600-cent payment, and a late 350-cent order for user 2 is now visible. Buyer rate rises to 0.6667 while revenue falls to 550 cents.

**Interview follow-up.** Would you freeze this metric seven days after assignment? A complete observation window can still contain missing reports. Measure the arrival-delay distribution by arm, choose a reporting lag and record whether late corrections revise published snapshots. Filtering out non-buyers would change the experiment population and bias conversion estimates.

## 2. Historical features at each prediction

For each prediction request, use revisions received **strictly before** its scoring hour. Include purchases whose event time is at least the scoring hour minus 48 and strictly earlier than the scoring hour. Compute recency only among those purchases. Distinct requests for the same user and hour must each get their own row.

Return `request_id`, `orders_48h`, `spend_48h` in cents and `hours_since_last` in ascending request ID order. Use zero count, zero spend and SQL `NULL` recency for an empty window.

Request 101 is scored at hour 3. The correction received at hour 3 is unavailable, so spend is 500 cents. Request 102 at hour 4 can use that correction and sees 600 cents. In request 113 the latest version of event 72 moves it from hour 90 to hour 20. Checking the time window before resolving versions would incorrectly retain the hour-90 purchase.

**Interview follow-up.** What if features refresh once per hour? Use the last successful refresh visible to the model as the availability cutoff. Preserve historical revisions or versioned snapshots so a replay cannot silently use later corrections. Compare a sample of recomputed feature rows with the feature values actually served.

## Read the execution plan

- Find the first table scan and the repeated lookups. For the history example, look for a search on `events_user_time` with equality on user and a range on receipt time. This narrows candidate versions before ranking them.
- Look for a temporary B-tree. The window function orders by request or report, event and descending version time. An index that serves the time filter may still require sorting for that ordering.
- Estimate the intermediate row count before optimizing. A long history joined to many requests for one user can multiply dramatically. At scale, consider resolving revisions into validity intervals first and joining each request to the interval visible at scoring time. Preserve the exact inclusion rule at equal timestamps.
- A small fixture can favor a scan. A plan alone does not measure runtime. Confirm any improvement on representative histories with the same output checks.

The checker compares results with an independent Python calculation on the example, an empty event log and a changed cohort with new times and ties. Python prints SQL `NULL` as `None`. The tests also cover zero-cent purchases, repeated scoring times and an arm with no mature users.
