"""Run with starter.py by default. Pass --solutions for the reference implementations."""

import itertools
import math
import random
import sys
import unittest

if "--solutions" in sys.argv:
    sys.argv.remove("--solutions")
    import solutions as ml
else:
    import starter as ml


class Practice(unittest.TestCase):
    def test_logistic_gradient(self):
        X = [[1, 2], [2, 0]]
        loss, dw, db = ml.logistic_gradient(X, [1, 0], [0, 0], 0)
        self.assertAlmostEqual(loss, math.log(2))
        self.assertEqual(dw, [0.25, -0.5])
        self.assertEqual(db, 0)
        # With no features only the intercept can change.
        self.assertEqual(ml.logistic_gradient([[]], [0], [], 0, 10)[1:], ([], 0.5))

    def test_logistic_gradient_extremes(self):
        X = [[1000], [-1000]]
        self.assertEqual(ml.logistic_gradient(X, [0, 1], [1], 0), (1000, [1000], 0))
        self.assertEqual(ml.logistic_gradient(X, [1, 0], [1], 0), (0, [0], 0))
        loss, _, db = ml.logistic_gradient([[1]], [1], [40], 0)
        self.assertGreater(loss, 0)
        self.assertLess(db, 0)
        self.assertAlmostEqual(db / math.exp(-40), -1)

    def test_logistic_gradient_finite_difference(self):
        X, y = [[1.5, 2.0], [-1, 0], [0, 3]], [1, 1, 0]
        params = [0.2, -0.5, 0.4]
        def objective(values):
            return ml.logistic_gradient(X, y, values[:-1], values[-1], 0.3)
        loss, dw, db = objective(params)
        # Check the penalty directly, not just its agreement with the gradient.
        raw = ml.logistic_gradient(X, y, params[:-1], params[-1])
        self.assertAlmostEqual(loss - raw[0], 0.15 * (0.2**2 + 0.5**2))
        self.assertAlmostEqual(db, raw[2])
        h = 1e-5
        for j, g in enumerate(dw + [db]):
            left, right = params[:], params[:]
            left[j] -= h
            right[j] += h
            numeric = (objective(right)[0] - objective(left)[0]) / (2 * h)
            self.assertAlmostEqual(numeric, g, places=7)

    def test_best_split(self):
        self.assertEqual(ml.best_split([3, 1, 1, 2], [1, 0, 0, 1]), (1, 0.5))
        self.assertIsNone(ml.best_split([1, 1, 2, 2], [1, 0, 0, 1]))
        self.assertIsNone(ml.best_split([1, 2, 3], [0, 0, 0]))
        self.assertIsNone(ml.best_split([1, 2, 3], [1, 0, 1], 2))
        self.assertEqual(ml.best_split([1, 2, 3], [1, 0, 1])[0], 1)

    def test_best_split_against_direct_impurity(self):
        def gini(labels):
            p = sum(labels) / len(labels)
            return 2 * p * (1 - p)
        x = [3, 0, 2, 2, 1, 4]
        for y in itertools.product((0, 1), repeat=len(x)):
            for size in (1, 2):
                expected = None
                best = 1e-12
                for cut in sorted(set(x)):
                    left = [b for a, b in zip(x, y) if a <= cut]
                    right = [b for a, b in zip(x, y) if a > cut]
                    if min(len(left), len(right)) < size:
                        continue
                    gain = gini(y) - (len(left) * gini(left) + len(right) * gini(right)) / len(x)
                    if gain > best + 1e-12:
                        best, expected = gain, cut
                result = ml.best_split(x, y, size)
                if expected is None:
                    self.assertIsNone(result)
                else:
                    self.assertEqual(result[0], expected)
                    self.assertAlmostEqual(result[1], best)

    def test_roc_auc(self):
        self.assertEqual(ml.roc_auc([1, 0, 0], [5, 5, 3]), 0.75)
        self.assertEqual(ml.roc_auc([0, 1], [4, 2]), 0)
        self.assertEqual(ml.roc_auc([0, 1, 1], [-2, -2, -2]), 0.5)
        self.assertEqual(ml.roc_auc([0, 1], [0, 1]), 1)

    def test_roc_auc_pairwise_reference(self):
        rng = random.Random(42)
        for _ in range(50):
            y = [0, 1] + [rng.randrange(2) for _ in range(18)]
            s = [rng.randrange(-3, 4) for _ in y]
            wins = [(s[i] > s[j]) + 0.5 * (s[i] == s[j])
                    for i in range(len(y)) if y[i]
                    for j in range(len(y)) if not y[j]]
            self.assertAlmostEqual(ml.roc_auc(y, s), sum(wins) / len(wins))

    def test_choose_threshold(self):
        y, scores = [1, 0, 1], [8, 7, 7]
        self.assertEqual(ml.choose_threshold(y, scores, 1, 4, 2), (8, 4, 1))
        self.assertEqual(ml.choose_threshold(y, scores, 1, 4, 3), (7, 1, 3))
        self.assertEqual(ml.choose_threshold(y, scores, 1, 4, 0), (math.inf, 8, 0))
        self.assertEqual(ml.choose_threshold([1, 0], [5, 5], 1, 1, 2), (math.inf, 1, 0))

    def test_choose_threshold_exhaustive(self):
        scores = [3, 1, 3, -1, 2]
        for y in itertools.product((0, 1), repeat=len(scores)):
            for capacity in range(6):
                candidates = []
                for t in set(scores) | {math.inf}:
                    flags = [s >= t for s in scores]
                    if sum(flags) <= capacity:
                        cost = sum((3 if a else 2) for a, f in zip(y, flags) if a != f)
                        candidates.append((cost, sum(flags), t))
                cost, reviews, t = min(candidates)
                self.assertEqual(ml.choose_threshold(y, scores, 2, 3, capacity), (t, cost, reviews))

    def test_ndcg_at_k(self):
        self.assertEqual(ml.ndcg_at_k([3, 0], [1, 1], 1), 0.5)
        self.assertEqual(ml.ndcg_at_k([0, 0], [0, 1], 7), 0)
        self.assertAlmostEqual(ml.ndcg_at_k([1, 2, 3], [-1, 0, 4], 8), 1)
        self.assertAlmostEqual(ml.ndcg_at_k([2, 0], [1, 2], 2), 1 / math.log2(3))

    def test_ndcg_at_k_tie_across_cutoff(self):
        def dcg(r):
            return sum((2**v - 1) / math.log2(i + 2) for i, v in enumerate(r[:3]))
        ideal = dcg([4, 3, 2, 1])
        possibilities = [dcg([2] + list(order)) for order in itertools.permutations([4, 3, 1])]
        expected = sum(possibilities) / len(possibilities) / ideal
        self.assertAlmostEqual(ml.ndcg_at_k([2, 4, 3, 1], [8, 4, 4, 4], 3), expected)

    def test_time_folds(self):
        times = [4, 1, 2, 4, 5, 3]
        self.assertEqual(ml.time_folds(times, 2, 1, 1),
                         [([1, 2], [0, 3]), ([1, 2, 5], [4])])
        self.assertEqual(times, [4, 1, 2, 4, 5, 3])
        self.assertEqual(ml.time_folds([1, 2, 4, 8, 9], 2, 2),
                         [([0], [1, 2]), ([0, 1, 2], [3, 4])])

    def test_time_folds_large_gaps(self):
        times = [500, 8, 2, 2, 7, 9, 900, 9, 911]
        folds = ml.time_folds(times, 2, 2, 2)
        for train, test in folds:
            self.assertEqual(len({times[i] for i in test}), 2)
            self.assertLess(max(times[i] for i in train), min(times[i] for i in test))
            gap = {t for t in times if max(times[i] for i in train) < t < min(times[i] for i in test)}
            self.assertEqual(len(gap), 2)

    def test_paired_bootstrap(self):
        y, old, new = [1] * 4, [1, 1, 1, 0], [0, 0, 0, 1]
        users = ["heavy"] * 3 + ["light"]
        # Row accuracy drops by 0.5 while equal-user accuracy is unchanged.
        self.assertEqual(ml.paired_bootstrap(y, old, new, users, 200), (0, -1, 1))
        self.assertEqual(ml.paired_bootstrap(y, old, new, ["one"] * 4, 3), (-0.5,) * 3)
        self.assertEqual(ml.paired_bootstrap(y, old, old, users), (0, 0, 0))

    def test_paired_bootstrap_reproducibility(self):
        args = ([1, 1, 0], [0, 1, 0], [1, 0, 0], ["z", "a", "b"])
        state = random.getstate()
        result = ml.paired_bootstrap(*args, repeats=1, seed=4)
        self.assertEqual(random.getstate(), state)
        self.assertEqual(result, ml.paired_bootstrap(*args, repeats=1, seed=4))
        rng = random.Random(4)
        draw = sum([1, -1, 0][rng.randrange(3)] for _ in range(3)) / 3
        self.assertEqual(result, (0, draw, draw))

    def test_cosine_top_k(self):
        docs = {"a": {"x": -1}, "b": {}, "c": {"x": 3, "y": 4}, "d": {"z": 1}}
        self.assertEqual(ml.cosine_top_k({"x": 1}, docs, 7),
                         [("c", 0.6), ("b", 0), ("d", 0), ("a", -1)])
        self.assertEqual(ml.cosine_top_k({}, docs, 1), [("a", 0)])
        self.assertEqual(ml.cosine_top_k({}, {}, 3), [])
        self.assertEqual(ml.cosine_top_k({}, docs, 0), [])

    def test_cosine_top_k_extreme_norms(self):
        for x in (1e200, 1e-200):
            docs = {"z": {"x": x}, "a": {"x": x}, "y": {"x": -x}}
            self.assertEqual(ml.cosine_top_k({"x": x}, docs, 2), [("a", 1), ("z", 1)])

    def test_invalid_inputs(self):
        examples = [
            (ml.logistic_gradient, ([], [], [], 0)),
            (ml.logistic_gradient, ([[1]], [0], [], 0)),
            (ml.logistic_gradient, ([[1]], [2], [0], 0)),
            (ml.logistic_gradient, ([[1]], [1], [0], 0, -1)),
            (ml.best_split, ([1], [], 2)),
            (ml.best_split, ([1], [0], 0)),
            (ml.roc_auc, ([1, 1], [0, 1])),
            (ml.roc_auc, ([0, 2], [0, 1])),
            (ml.choose_threshold, ([0], [0], 1, -1, 2)),
            (ml.choose_threshold, ([0], [0], 1, 3, 1.5)),
            (ml.ndcg_at_k, ([6], [0], 1)),
            (ml.ndcg_at_k, ([0], [0], 0)),
            (ml.time_folds, ([1, 1, 2], 1, 1, 1)),
            (ml.time_folds, ([1, 2], 0, 1)),
            (ml.paired_bootstrap, ([1], [0], [0], [], 1)),
            (ml.paired_bootstrap, ([1], [0], [0], ["x"], 0)),
            (ml.cosine_top_k, ({}, {}, -1)),
        ]
        for fn, args in examples:
            with self.subTest(function=fn.__name__, arguments=args):
                with self.assertRaises(ValueError):
                    fn(*args)


if __name__ == "__main__":
    unittest.main(verbosity=2)
