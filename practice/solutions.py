"""Unwind • ML coding practice. Each function uses only Python’s standard library."""


def logistic_gradient(X, y, w, b, l2=0.0):
    """Compute the mean binary logistic loss plus l2 times the squared length of w
    divided by two. Return (loss, dw, db), with dw a list. Each row of X has
    len(w) entries. The intercept b has no penalty. Reject empty batches,
    mismatched shapes, nonbinary labels and negative penalties with ValueError.
    Assume finite inputs and handle scores as extreme as ±1000 without clipping."""
    from math import exp, log1p

    n = len(X)
    if not n or n != len(y) or l2 < 0:
        raise ValueError("Check batch length and penalty")
    dw = [0.0] * len(w)
    loss = db = 0.0
    for row, label in zip(X, y):
        if len(row) != len(w) or label not in (0, 1):
            raise ValueError("Invalid row or label")
        score = b + sum(a * x for a, x in zip(w, row))
        # Signed margin is positive for a prediction on the correct side.
        sign = 1 if label else -1
        margin = sign * score
        tail = exp(-abs(margin))
        loss += max(0.0, -margin) + log1p(tail)
        # Avoid subtracting a probability near one from one.
        error = -sign * (tail if margin >= 0 else 1.0) / (1.0 + tail)
        db += error
        for j, x in enumerate(row):
            dw[j] += error * x
    loss = loss / n + 0.5 * l2 * sum(a * a for a in w)
    return loss, [g / n + l2 * a for g, a in zip(dw, w)], db / n


def best_split(x, y, min_leaf=1):
    """Find a binary tree split on one finite numeric feature in O(n log n) time. Send
    x ≤ cut left. Use the largest observed value on the left as cut. Return
    (cut, weighted Gini gain) or None when no positive gain is possible. Require
    at least min_leaf rows per child. Treat gains within 1e-12 as equal and
    prefer the smaller cut. Reject empty or mismatched inputs, nonbinary labels
    and nonpositive or noninteger leaf sizes with ValueError."""
    n = len(x)
    if not n or n != len(y) or type(min_leaf) is not int or min_leaf < 1:
        raise ValueError("Invalid lengths or minimum leaf size")
    if any(label not in (0, 1) for label in y):
        raise ValueError("Labels must be binary")
    rows = sorted(zip(x, y))
    total = sum(y)
    left = 0
    best = None
    for i in range(1, n):
        cut, label = rows[i - 1]
        left += label
        if cut == rows[i][0] or min(i, n - i) < min_leaf:
            continue
        # Gini gain = 2 × left fraction × right fraction × squared rate gap.
        gap = left / i - (total - left) / (n - i)
        gain = 2 * i * (n - i) * gap * gap / (n * n)
        if gain > 0 and (best is None or gain > best[1] + 1e-12):
            best = cut, gain
    return best


def roc_auc(y, scores):
    """Compute the chance that a random positive ranks above a random negative,
    awarding half credit for ties. Higher finite scores rank first. Use O(n log
    n) time and avoid enumerating pairs. Raise ValueError for unequal lengths,
    nonbinary labels or a missing class."""
    from itertools import groupby

    if len(y) != len(scores) or any(label not in (0, 1) for label in y):
        raise ValueError("Check lengths and binary labels")
    positives = sum(y)
    negatives = len(y) - positives
    if not positives or not negatives:
        raise ValueError("Both classes are required")
    lower_negatives = twice_wins = 0
    # Ascending score puts all the negatives we have beaten behind us.
    for _, block in groupby(sorted(zip(scores, y)), key=lambda row: row[0]):
        labels = [label for _, label in block]
        pos = sum(labels)
        neg = len(labels) - pos
        twice_wins += pos * (2 * lower_negatives + neg)
        lower_negatives += neg
    return twice_wins / (2 * positives * negatives)


def choose_threshold(y, scores, fp_cost, fn_cost, capacity):
    """A queue reviews every case whose score is at least a common threshold. Minimize
    total false-positive and false-negative cost subject to a hard limit of
    capacity reviews. Return (threshold, total_cost, reviews). Consider observed
    finite scores and positive infinity for zero reviews. Never split ties.
    Prefer fewer reviews at equal cost. Costs and capacity must be nonnegative
    integers. Reject invalid settings, empty or unequal inputs and nonbinary
    labels with ValueError. Target O(n log n) time."""
    from itertools import groupby

    if any(type(v) is not int or v < 0 for v in (fp_cost, fn_cost, capacity)):
        raise ValueError("Expected nonnegative integers")
    if not y or len(y) != len(scores) or any(v not in (0, 1) for v in y):
        raise ValueError("Check lengths and binary labels")
    cost = sum(y) * fn_cost
    best = float("inf"), cost, 0
    count = 0
    ranked = sorted(zip(scores, y), reverse=True)
    for score, block in groupby(ranked, key=lambda row: row[0]):
        for _, label in block:
            count += 1
            cost += -fn_cost if label else fp_cost
        if count > capacity:
            break
        # Candidate review counts strictly increase, so leave ties alone.
        if cost < best[1]:
            best = score, cost, count
    return best


def ndcg_at_k(relevance, scores, k):
    """Evaluate one search result using normalized discounted cumulative gain. A result
    with grade r at rank i earns (2**r − 1) / log2(i + 1), with ranks starting
    at 1. Sort finite scores from high to low and average over uniform orderings
    within every tie, including a tie across the cutoff. Divide by the best
    achievable gain at k. Return 0.0 for zero ideal gain. Cap k at the list
    length. Reject empty or unequal lists, grades outside the integers 0 through
    4 and nonpositive or noninteger k with ValueError."""
    from itertools import groupby
    from math import log2

    if not relevance or len(relevance) != len(scores) or type(k) is not int or k <= 0:
        raise ValueError("Check lengths and cutoff")
    if any(type(r) is not int or not 0 <= r <= 4 for r in relevance):
        raise ValueError("Invalid relevance grade")
    k = min(k, len(scores))
    discount = [1 / log2(i + 2) for i in range(k)]
    gains = [2**r - 1 for r in relevance]
    ideal = sum(g * d for g, d in zip(sorted(gains, reverse=True), discount))
    if not ideal:
        return 0.0
    ranked = sorted(zip(scores, gains), reverse=True)
    pos = 0
    earned = 0.0
    for _, block in groupby(ranked, key=lambda row: row[0]):
        tied = [g for _, g in block]
        # Each occupied rank gets the mean gain over the whole block.
        earned += sum(tied) / len(tied) * sum(discount[pos:pos + len(tied)])
        pos += len(tied)
        if pos >= k:
            break
    return earned / ideal


def time_folds(times, n_splits, test_size, gap=0):
    """Return expanding-window (train_indices, test_indices) pairs from oldest to
    newest. Use the last n_splits × test_size distinct timestamps as
    consecutive, disjoint test blocks. For each fold skip gap distinct times
    just before its test block, then train on all earlier rows. Timestamps are
    integers and may repeat in any order. Return lists of original indices
    ordered by time and then by index. Raise ValueError for invalid types,
    nonpositive split counts or test sizes, negative gaps or an empty first
    training set."""
    if any(type(v) is not int for v in (n_splits, test_size, gap)):
        raise ValueError("Split settings must be integers")
    if n_splits <= 0 or test_size <= 0 or gap < 0:
        raise ValueError("Invalid split settings")
    groups = {}
    for i, t in enumerate(times):
        if type(t) is not int:
            raise ValueError("Expected integer timestamps")
        groups.setdefault(t, []).append(i)
    order = sorted(groups)
    first = len(order) - n_splits * test_size
    if first <= gap:
        raise ValueError("Training would be empty")
    rows = []
    offsets = [0]
    for t in order:
        rows.extend(groups[t])
        offsets.append(len(rows))
    folds = []
    for split in range(n_splits):
        start = first + split * test_size
        train = rows[:offsets[start - gap]]
        test = rows[offsets[start]:offsets[start + test_size]]
        folds.append((train, test))
    return folds


def paired_bootstrap(y, baseline, candidate, users, repeats=2000, seed=0):
    """Estimate the change in mean user accuracy when replacing a baseline. Average the
    difference in correctness within each user, then weight users equally. Draw
    as many users as observed, with replacement, for each repeat. Use
    Random(seed).randrange on users in first-seen order. Return
    (observed_change, lower, upper) using sorted bootstrap means at indices
    floor(0.025 × (repeats − 1)) and ceil(0.975 × (repeats − 1)). Assume string
    user IDs. Reject empty or mismatched inputs, nonbinary labels or predictions
    and nonpositive or noninteger repeats with ValueError."""
    from math import ceil, floor
    from random import Random

    if type(repeats) is not int or repeats < 1:
        raise ValueError("Expected a positive repeat count")
    if not y or not len(y) == len(baseline) == len(candidate) == len(users):
        raise ValueError("Check input lengths")
    grouped = {}
    for actual, old, new, user in zip(y, baseline, candidate, users):
        if any(v not in (0, 1) for v in (actual, old, new)):
            raise ValueError("Labels and decisions must be binary")
        total, count = grouped.get(user, (0, 0))
        grouped[user] = (total + (new == actual) - (old == actual), count + 1)
    changes = [total / count for total, count in grouped.values()]
    n = len(changes)
    rng = Random(seed)
    draws = []
    for _ in range(repeats):
        draws.append(sum(changes[rng.randrange(n)] for _ in range(n)) / n)
    draws.sort()
    lo = floor(0.025 * (repeats - 1))
    hi = ceil(0.975 * (repeats - 1))
    return sum(changes) / n, draws[lo], draws[hi]


def cosine_top_k(query, documents, k):
    """Find the k documents with highest cosine similarity to a query. Vectors are
    dictionaries of feature names to finite weights, with absent entries equal
    to zero. Documents maps string IDs to vectors. Define similarity as zero if
    either vector has zero length. Return a list of (ID, score) pairs sorted by
    descending score then ascending ID. Include negative similarities. Handle
    magnitudes from 1e-200 to 1e200. Return all available items if fewer than k
    exist. Reject negative or noninteger k with ValueError. Keep only O(k)
    candidate scores in memory."""
    from heapq import nsmallest
    from math import fsum, hypot

    if type(k) is not int or k < 0:
        raise ValueError("Expected a nonnegative integer k")
    if not k or not documents:
        return []
    qnorm = hypot(*query.values())

    def score(vector):
        if not qnorm:
            return 0.0
        norm = hypot(*vector.values())
        if not norm:
            return 0.0
        # Normalize before multiplying to avoid overflow and underflow.
        return fsum((value / norm) * (query.get(key, 0.0) / qnorm)
                    for key, value in vector.items())

    pairs = ((key, score(vector)) for key, vector in documents.items())
    return nsmallest(k, pairs, key=lambda item: (-item[1], item[0]))
