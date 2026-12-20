"""Local SQLite interview exercises. Run python3 sql_practice.py --help."""

import argparse
from collections import defaultdict
from contextlib import closing
import json
from pathlib import Path
import sqlite3
import sys


SCHEMA = """
CREATE TABLE assignments (
    user_id INTEGER PRIMARY KEY, arm TEXT NOT NULL, assigned_h INTEGER NOT NULL
);
CREATE TABLE reports (as_of_h INTEGER PRIMARY KEY);
CREATE TABLE predictions (
    request_id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, score_h INTEGER NOT NULL
);
CREATE TABLE event_versions (
    revision_id INTEGER PRIMARY KEY, event_id INTEGER NOT NULL, user_id INTEGER NOT NULL,
    event_h INTEGER NOT NULL, received_h INTEGER NOT NULL, kind TEXT NOT NULL,
    cents INTEGER NOT NULL
);
CREATE INDEX events_user_time
    ON event_versions(user_id, received_h, event_id, revision_id);
CREATE INDEX events_version
    ON event_versions(event_id, received_h DESC, revision_id DESC);
"""
COLUMNS = {
    "cohort": ("as_of_h", "arm", "users", "buyers", "orders", "revenue_cents", "buyer_rate"),
    "history": ("request_id", "orders_48h", "spend_48h", "hours_since_last"),
}
PUBLIC = {
    "assignments": [(1, "A", 0), (2, "A", 8), (3, "A", 48), (4, "B", 0),
                    (5, "B", 24), (6, "B", 96), (7, "B", 49)],
    "reports": [(216,), (240,)],
    "predictions": [(101, 1, 3), (102, 1, 4), (103, 1, 48), (104, 1, 49),
                    (105, 1, 200), (106, 1, 201), (107, 2, 10), (108, 3, 30),
                    (109, 4, 12), (110, 5, 216), (111, 5, 217), (112, 7, 101),
                    (113, 7, 104)],
    # Each row is a complete replacement. Revisions can change time, amount or kind.
    "event_versions": [
        (1, 11, 1, 0, 1, "purchase", 500),
        (2, 11, 1, 0, 3, "purchase", 600),
        (3, 11, 1, 0, 220, "void", 0),
        (4, 12, 1, 167, 200, "purchase", 200),
        (5, 13, 1, 168, 169, "purchase", 450),
        (6, 21, 2, 7, 8, "purchase", 50),
        (7, 22, 2, 100, 217, "purchase", 350),
        (8, 23, 2, 8, 9, "purchase", 400),
        (9, 23, 2, 8, 211, "void", 0),
        (10, 41, 4, 10, 11, "purchase", 300),
        (11, 41, 4, 10, 11, "purchase", 700),
        (12, 42, 4, 11, 11, "view", 0),
        (13, 51, 5, 190, 216, "purchase", 1200),
        (14, 61, 6, 100, 101, "purchase", 900),
        (15, 71, 7, 54, 54, "purchase", 650),
        (16, 72, 7, 90, 95, "purchase", 120),
        (17, 72, 7, 20, 102, "purchase", 120),
    ],
}
CASES = {
    "example": PUBLIC,
    "no events": {**PUBLIC, "event_versions": []},
    "new snapshots": {
        "assignments": [(17, "X", 34), (82, "X", 60), (41, "Y", 69), (70, "Y", 80)],
        "reports": [(201,), (202,), (241,), (256,)],
        "predictions": [(202, 82, 120), (12, 17, 119), (40, 17, 120),
                        (41, 17, 120), (7, 41, 11), (55, 17, 130), (91, 41, 72)],
        "event_versions": [
            (99, 4, 17, 77, 91, "purchase", 202),
            (23, 4, 17, 77, 119, "void", 0),
            (31, 5, 17, 119, 119, "purchase", 303),
            (11, 6, 17, 119, 119, "purchase", 303),
            (9, 7, 17, 80, 85, "purchase", 101),
            (14, 7, 17, 32, 88, "purchase", 101),
            (7, 8, 82, 115, 118, "purchase", 100),
            (25, 8, 82, 115, 119, "purchase", 200),
            (39, 9, 41, 71, 72, "purchase", 0),
            (34, 10, 70, 248, 248, "purchase", 500),
        ],
    },
}


def visible(rows, user, cutoff, inclusive):
    """Small independent Python oracle. Resolve versions before filtering by event time."""
    latest = {}
    for rev, event, owner, when, received, kind, cents in rows:
        if user != owner or received > cutoff or (not inclusive and received == cutoff):
            continue
        key = (received, rev)
        if event not in latest or key > latest[event][0]:
            latest[event] = (key, when, kind, cents)
    return [(t, cents) for _, t, kind, cents in latest.values() if kind == "purchase"]


def expected(problem, case):
    events = case["event_versions"]
    if problem == "history":
        results = []
        for req, user, time in sorted(case["predictions"]):
            seen = visible(events, user, time, False)
            recent = [(t, c) for t, c in seen if time - 48 <= t < time]
            elapsed = time - max(t for t, _ in recent) if recent else None
            results.append((req, len(recent), sum(c for _, c in recent), elapsed))
        return results
    arms = defaultdict(list)
    for (report,) in case["reports"]:
        for user, arm, start in case["assignments"]:
            if start + 168 <= report:
                purchases = visible(events, user, report, True)
                arms[report, arm].append([c for t, c in purchases if start <= t < start + 168])
    results = []
    for (report, arm), rows in sorted(arms.items()):
        users, buyers = len(rows), sum(bool(row) for row in rows)
        results.append((report, arm, users, buyers, sum(map(len, rows)),
                        sum(map(sum, rows)), round(buyers / users, 4)))
    return results


def connect(case):
    conn = sqlite3.connect(":memory:")
    conn.executescript(SCHEMA)
    for name, rows in case.items():
        if rows:
            params = ",".join("?" for _ in rows[0])
            conn.executemany(f"INSERT INTO {name} VALUES ({params})", rows)
    conn.commit()
    conn.execute("PRAGMA query_only = ON")
    allowed = {sqlite3.SQLITE_SELECT, sqlite3.SQLITE_READ, sqlite3.SQLITE_FUNCTION}
    conn.set_authorizer(lambda action, *_: sqlite3.SQLITE_OK if action in allowed else sqlite3.SQLITE_DENY)
    ticks = iter(range(5000))
    conn.set_progress_handler(lambda: next(ticks, None) is None, 1000)
    return conn


def check(problem, sql, plan=False):
    for name, case in CASES.items():
        wanted = expected(problem, case)
        with closing(connect(case)) as conn:
            cursor = conn.execute(sql)
            names = tuple(col[0].lower() for col in cursor.description or ())
            if names != COLUMNS[problem]:
                raise ValueError(f"Expected columns {COLUMNS[problem]}, got {names}")
            got = cursor.fetchmany(len(wanted) + 1)
            if got != wanted:
                for i in range(max(len(got), len(wanted))):
                    actual = got[i] if i < len(got) else "missing"
                    correct = wanted[i] if i < len(wanted) else "no more rows"
                    if actual != correct:
                        raise ValueError(f"{name}, row {i + 1}. Expected {correct}, got {actual}")
            print(f"PASS {problem} · {name} · {len(got)} rows")
            if plan and name == "example":
                for node, parent, _, detail in conn.execute("EXPLAIN QUERY PLAN " + sql):
                    print(f"  {node:3d}  parent {parent:3d}  {detail}")


def main():
    parser = argparse.ArgumentParser(description="Check one SELECT against three synthetic SQLite fixtures.")
    parser.add_argument("problem", nargs="?", choices=COLUMNS)
    parser.add_argument("file", nargs="?", type=Path, help="Your UTF-8 SQL file")
    parser.add_argument("--solutions", action="store_true", help="Check the reference queries")
    parser.add_argument("--data", action="store_true", help="Show the schema, example rows and expected output")
    parser.add_argument("--plan", action="store_true", help="Show the example query plan after it passes")
    args = parser.parse_args()
    if args.file and (args.solutions or args.data):
        parser.error("Choose your file, --solutions or --data")
    problems = [args.problem] if args.problem else list(COLUMNS)
    if args.data:
        print(SCHEMA)
        for name, rows in PUBLIC.items():
            print(name, *rows, sep="\n")
        for problem in problems:
            print(problem, COLUMNS[problem], *expected(problem, PUBLIC), sep="\n")
    elif args.solutions:
        tasks = json.loads(Path(__file__).with_name("sql.json").read_text(encoding="utf-8"))
        for problem in problems:
            query = next(t["solution"] for t in tasks if t["id"] == "sql-" + problem)
            check(problem, query, args.plan)
    elif args.file:
        check(args.problem, args.file.read_text(encoding="utf-8"), args.plan)
    else:
        parser.error("Pass --data, --solutions or a problem and SQL file")


if __name__ == "__main__":
    try:
        main()
    except (sqlite3.Error, ValueError, OSError) as error:
        sys.exit(f"Check failed. {error}")
