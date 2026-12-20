# Unwind · ML coding practice

Eight problems for a Python 3.10+ interpreter. Everything runs locally using the standard library. No packages, downloads or data files are needed.

## Rehearse one problem

1. Open `starter.py`. Read the first function contract. Explain what the examples represent, decide how to handle ties or empty inputs and state an expected time complexity.
2. Replace its `raise NotImplementedError` line with your code. Keep the signature.
3. In this folder, run `python3 test_practice.py Practice.test_logistic_gradient`. For all checks specific to this function, use `python3 test_practice.py -k logistic_gradient`.
4. Compare your approach with `solutions.py`. Read the tests and add one case that might break your solution.

Use `python3 test_practice.py` for the full starter suite once you have filled in all eight functions. Unfinished functions will raise errors. Run `python3 test_practice.py --solutions` at any time to check the reference answers. The tests use synthetic inputs and deterministic random generators. Use `python` instead of `python3` if that is how you normally start Python 3.

## Interview follow-ups

| Function | Ask yourself |
| --- | --- |
| logistic_gradient | Can you keep a tiny correct-class gradient without subtracting two numbers close to one? |
| best_split | Which counts change when the cut moves past a group of equal values? |
| roc_auc | Can you prove that every tied pair receives exactly half credit? |
| choose_threshold | Which split should determine the threshold before you report test performance? |
| ndcg_at_k | If a tie straddles rank k, which documents can occupy the last visible slot? |
| time_folds | How long should the gap be if labels arrive two periods late? |
| paired_bootstrap | Does an active user count more than a quiet user in your target metric? |
| cosine_top_k | What memory does the candidate heap use in addition to the current vector? |

## Reading the results

`sample-output.txt` contains one reproducible call per exercise. Treat bootstrap intervals with caution when there are few independent users. A threshold chosen on the same cases used for reporting will give an optimistic estimate. The worked examples demonstrate mechanics on small inputs.

`catalog.json` contains the same problems with hints, small runnable examples and reference code for the course website. It is optional when practicing locally.
