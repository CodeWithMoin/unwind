# Unwind

Learn machine learning by changing one prediction at a time. Start with the [classical ML learning plan](https://unwind.moinuddin.app/course) or choose [Statistical learning](https://unwind.moinuddin.app/isl), [Pattern recognition](https://unwind.moinuddin.app/bishop) or [Machine learning from scratch](https://unwind.moinuddin.app/from-scratch).

## Build and test

Use a fresh extraction. From the directory containing this README, run the commands below. The static build uses only Node built-ins. It was tested with Node 22.23.2. No package installation, network, API keys, or server are needed to build.

```sh
node build.cjs dist
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8000/ or open dist/index.html directly. Stop the optional server with Control+C. Publish only the contents of dist to a static web root, preserving case and filenames. Keep LICENSE.txt. Keep .html URLs and fragment links intact. No single-page fallback is needed. Allow inline JavaScript, CSS and data URLs for media and icons if you configure a content security policy. Use HTTPS for browser clipboard support. Enable HTTP compression and byte-range support if available.

To include canonical links and a sitemap, replace the example domain and path below with the actual HTTPS site directory. Use a fresh output folder to avoid mixing builds. Leave UNWIND_URL unset for local or portable copies.

```sh
UNWIND_URL=https://example.org/unwind/ node build.cjs public-site
# For the live Worker, publish extensionless canonical URLs
UNWIND_CLEAN_URLS=1 UNWIND_URL=https://unwind.moinuddin.app/ node build.cjs cloudflare-site
node qa/clean-links.cjs cloudflare-site
```

For the live deployment, the Worker is named `unwind-ml`. Its build output configuration uses `"domains": ["unwind.moinuddin.app"]` and `"workersDev": true`. Preserve both settings on future releases so existing links continue to work. Keep the generated `_headers` file beside index.html. It requests unmodified assets to prevent automatic analytics injection. The portable build intentionally omits the site-specific header, sitemap and canonical links.

## First visit and practice

The homepage starts at the first unfinished check in the learning plan. A practical checkpoint follows each chapter. Progress stays in the current browser. The ISL, Bishop and From Scratch tracks keep separate cursors.

In any of the six classical practice labs, open **Explain results** below the controls. Regression and gradient descent rank the test dots by squared error. Select a bar and use **Show on plot** to find it. Classification and trees let you preview other cutoffs on the same scores. The chart keeps its original 0.50 cutoff. K-means compares up to eight group counts on the same sample. PCA shows the share of squared spread along the chosen axis.

These labs use generated practice data. Exploring settings repeatedly on a test split makes it a validation set. Set aside fresh observations for an independent final estimate.

## Learning plan experiments

The first four [course chapters](https://unwind.moinuddin.app/course) reuse ISL examples. Advertising uses the original fit statistics and rounded background dots. For Auto, `auto-curves.json` contains derived coefficients and errors for degrees 1–8 on split C. The chapter uses these fits to draw predictions locally. Hitters uses the same split and penalty definitions as the ISL model selection lab. All values in the Smarket bootstrap use a reproducible seed. The independence assumption is for illustration.

To verify the calculations use Python with NumPy and rdata, the [Advertising CSV](https://www.statlearning.com/resources-first-edition) and the ISLR data directory described below. The browser checks use Playwright and Chrome after a local build.

```sh
python3 qa/course-inputs.py /path/to/ISLR/data
python3 qa/course-math.py Advertising.csv /path/to/ISLR/data
python3 qa/course-regression.py Advertising.csv /path/to/ISLR/data
python3 qa/course-classification.py /path/to/ISLR/data
python3 qa/course-evaluation.py /path/to/ISLR/data
python3 qa/svm-reference.py  # also requires scikit-learn
node qa/wage-start.cjs
node qa/course-foundations.cjs
node qa/course-foundations.cjs math
node qa/course-foundations.cjs regression
node qa/course-foundations.cjs classification
node qa/course-foundations.cjs trees-and-ensembles
node qa/course-foundations.cjs model-evaluation
node qa/course-foundations.cjs statistical-inference
python3 qa/course-inference.py
node qa/course-foundations.cjs applied-ml
python3 qa/course-applied.py
node qa/course-foundations.cjs unsupervised-learning
node qa/group-motion.cjs
node qa/plan-feedback.cjs
```

The tree exercises call the Chapter 8 fitting code directly. The tree reference check below compares the eight cyclic shifts with all 40,320 permutations of each held-out column.

The grouping exercises reuse eight NCI60 samples from ISL Chapter 10. The DBSCAN border example expands to all 64 samples in the same two-dimensional projection. The rounded scores in `nci60-map.json` are regenerated and checked by `qa/unsupervised-data.py` using the ISLR data below. Run `python3 qa/course-groups.py` with NumPy, SciPy and scikit-learn to compare K-means updates, tree cuts and density assignments. Run `python3 qa/course-structure.py INPUT` with NumPy, pandas and rdata to check mixture responsibilities, projections and both anomaly rankings against the USArrests and Default inputs listed below. The browser needs none of those libraries.

## Clustering walkthrough checks

After building `dist`, run these browser checks using the Playwright and axe-core setup below.

```sh
node qa/cluster-rounds.cjs
node qa/pc-states.cjs
node qa/clustering-story.cjs
node qa/cluster-access.cjs
CHAPTERS=10 node qa/isl-questions.cjs
```

The first two check the displayed distances, cluster assignments, linkage cuts and PCA scores. The accessibility check opens the worked examples and checks keyboard navigation. Set `SITE_URL` to a clean-URL origin with a trailing slash to run these checks against a published copy.

For an independent numerical check, obtain the ISLR data described below and install NumPy, pandas, rdata and SciPy in a Python environment. Run `python3 qa/unsupervised-data.py /path/to/isl-data` and `python3 qa/cluster-reference.py` from the source directory. The distance breakdown uses rounded map coordinates, so the displayed shares are approximate.

## ISL Chapter 1

[Regression, classification and clustering](https://unwind.moinuddin.app/isl/introduction) use statistics derived from the first edition’s [ISLR 1.4 package](https://cran.r-project.org/package=ISLR) by James, Witten, Hastie and Tibshirani (GPL-2). Wage uses grouped wage totals and ranges plus a three-row example. Smarket uses past-day counts and saved test and training predictions, including a two-lag quadratic discriminant model. NCI60 is projected onto two principal components of standardized measurements before the interactive K-means calculation. These teaching models are independent implementations. The site includes no textbook pages.

The lessons work offline. To reproduce the statistics, extract [ISLR 1.4](https://cran.r-project.org/src/contrib/ISLR_1.4.tar.gz) and run `python3 qa/isl-data.py /path/to/ISLR/data` in an environment with NumPy and rdata. This updates the marked literals in `isl-1.cjs`. After rebuilding, run `node qa/path-math.cjs` and `node qa/intro.cjs`. The latter uses Playwright and Chrome. The focused browser checks are `node qa/wage-windows.cjs`, `node qa/market-rule.cjs` and `node qa/market-days.cjs`. The Reversal rule predicts Down after a positive return and Up otherwise. Its 50% cutoff is fixed before comparing both rules on the same 2005 dates.

## ISL Chapter 2

[How do we know a model works?](https://unwind.moinuddin.app/isl/statistical-learning) includes grouped Advertising sales, rounded simulated Income1 responses, and separate controlled examples of repeated sampling, classification and feature matching. With Advertising.csv and Income1.csv from the [authors’ resources](https://www.statlearning.com/resources-first-edition) in one folder, run `python3 qa/check-advertising.py /path/to/folder` to verify the lesson inputs. Run `node qa/foundations.cjs` on the portable build for Chapter 2 interaction checks. For the five focused browser suites, run the following from the project root after building.

```sh
for lesson in sales-bands nearest-income repeated-samples bayes-votes box-samples
do
  node "qa/$lesson.cjs" || exit 1
done
```

The sales bins and first example per range come from Advertising. The income lesson spaces the education values evenly, breaking ties toward less education. The three validation folds hold out every third person from three different starting rows. Each repeated-sampling probability comes from a binomial distribution. The blue and orange labels are fixed examples with a known conditional probability. Each of the 20 uniform samples uses a fixed seed and 1,000 ten-feature rows, so changing the width or feature count preserves the points.

## ISL Chapter 3

[Linear regression](https://unwind.moinuddin.app/isl/linear-regression) uses fitted statistics from Advertising. The background scatterplot rounds TV budgets to the nearest $5k and sales to the nearest 500 units, except the highlighted market. The calculations use the original measurements. The last example combines a 12-market subset with a hypothetical observation. With NumPy and SciPy installed, run `python3 qa/advertising-fit.py /path/to/Advertising.csv` to compare the lesson results with independent fits. The same Python check compares 6,561 possible lines to the original 200 observations. It also refits 100 simulated studies using the original design to check the confidence and prediction intervals. The simulation assumes a linear conditional mean with independent Gaussian errors of constant variance and uses seed 47. It illustrates repeated coverage under those assumptions. Use held-out observations to check how well intervals work on actual data. Run `node qa/foundations.cjs 3`, `node qa/line-errors.cjs` and `node qa/interval-coverage.cjs` to exercise the chapter in Chrome.

## ISL Chapters 4–10

All ten chapters work offline. Each check below re-creates the relevant inputs or fits. The website itself requires neither Python nor a connection to the data sources. For the verification scripts, install NumPy, pandas, rdata and scikit-learn in a separate Python environment. Run the scripts from the repository root with Node on your path. Replace DATA with the extracted ISLR/data directory. For Chapter 10, INPUT contains both USArrests.csv and ISLR/data/NCI60.rda as described in the script.

| Chapter | Data and model | Check |
| --- | --- | --- |
| [Classification](https://unwind.moinuddin.app/isl/classification) | Default and Smarket | `python3 qa/classification-data.py DATA` |
| [Resampling](https://unwind.moinuddin.app/isl/resampling) | Auto, held-out predictions and bootstrap examples | `python3 qa/resampling-data.py DATA` |
| [Model selection](https://unwind.moinuddin.app/isl/model-selection) | Hitters, subset fits and shrinkage | `python3 qa/selection-data.py DATA` |
| [Nonlinear models](https://unwind.moinuddin.app/isl/nonlinear-models) | Wage curves | `python3 qa/wage-curves.py DATA` |
| [Tree methods](https://unwind.moinuddin.app/isl/tree-based-methods) | Hitters and simulated Carseats | `python3 qa/tree-data.py DATA` |
| [Support vector machines](https://unwind.moinuddin.app/isl/support-vector-machines) | Exercise geometry and illustrative extensions. The browser scores pre-fitted models. | `python3 qa/svm-reference.py` |
| [Unsupervised learning](https://unwind.moinuddin.app/isl/unsupervised-learning) | USArrests and NCI60 | `python3 qa/unsupervised-data.py INPUT` |

After `node build.cjs dist`, use `node qa/isl-sweep.cjs` to try every Explore control combination on laptop and phone in Chrome through Playwright. To narrow it to regression and classification, use `node qa/isl-sweep.cjs 3 4`. This checks the displayed result against each lesson function and looks for invalid or horizontally clipped chart labels. The separate reference scripts and `node qa/path-math.cjs` check the calculations themselves. The browser sweep excludes edited code and intermediate playback frames.

## Continuous chapters

Each chapter is a single static HTML page. The chapter sidebar filters by heading and topic. A lesson link scrolls the existing page and leaves edits and controls intact. Use the URL fragment to open a particular exercise or step, for example [row features in code](https://unwind.moinuddin.app/isl/introduction#rows-and-features--code). A refresh starts the example over. Legacy learn-* links redirect to the right section. On a phone the lesson picker is under the main navigation.

The three interactive tracks contain 50, 54 and 21 original worked examples respectively. They select core topics in chapter order. They do not reproduce the books or include every theorem or exercise. Open isl.html, prml.html or scratch.html in a portable build. Each example has a short answer, an experiment, an explanation with caveats, a stepped derivation, editable JavaScript and a reasoning check. The editor runs in an opaque sandbox with a time-limited worker. Its policy blocks network connections. Hosting policies must allow inline scripts and blob workers for the editor. Avoid running untrusted code. JavaScript is required for interaction.

curriculum.cjs keeps stable keys. routes.cjs generates scoped section IDs, portable and hosted links, and backwards-compatible bookmarks. chapter.js manages navigation, progress and the active notebook entry. path.cjs and path.js render and operate the book lessons. Keep the serialized run functions self-contained.

## Cloudflare Pages and the custom domain

The [Unwind Pages project](https://unwind-ml.pages.dev/) is connected to [CodeWithMoin/unwind](https://github.com/CodeWithMoin/unwind). Each push to main triggers a production build. Branch previews and PR comments are disabled. Pages runs this command at the repository root and serves the cloudflare-site directory.

```sh
UNWIND_CLEAN_URLS=1 UNWIND_URL=https://unwind.moinuddin.app/ node build.cjs cloudflare-site
node qa/clean-links.cjs cloudflare-site
```

The canonical URLs point to unwind.moinuddin.app. This address uses the original unwind-ml Worker, which is deployed separately. Its configuration is in wrangler.jsonc. Build from the same commit before deploying that Worker. The pages.dev address has its own browser storage. Use Notebook → Export backup and Import backup to move notes and progress between origins. Keep credentials and personal backups out of the repository.

## Study and persistence

Start with course.html and continue through the suggested lesson or chapter checkpoint. Quizzes add a pass when you answer correctly. Missing an answer marks its interview prompt for extra practice. Use the interview page to assess your explanation and remove it from review. Practical checkpoints use self-assessment. The path stays open for revisiting or skipping ahead.

Use the same HTTP origin for repeat visits. Browser storage is per profile and origin, including the port. File URLs may isolate each page. Unwind has no account or synchronization service. Notes, progress and saved labs live in localStorage under `unwind.notes.v1`, `unwind.course.v1` and `unwind.bookmarks`. Treat the device and downloaded backups as private. Use Notebook → Export backup before changing browsers, domains or ports. Import merges completed checks and keeps existing ratings when both records rate the same question. Markdown is a reading copy. Interview drafts require Save to notebook. Design case drafts and scratch experiments reset on reload.

## Reading guide and comparison lab

Use reading.html for the chapter guide and book-lab.html for four two-model comparisons. The reading guide provides original questions and commentary with printed and PDF page references for the 2013 edition of James, Witten, Hastie and Tibshirani (corrected sixth printing, 2015) and the 2006 edition of Bishop. It also links to Danny Friedman’s online book. External readings need internet access or your own books. No PDF or copied book assets are part of the build. reading.cjs generates the companion from read-*.cjs and book-lab.cjs. The latter’s formulas are implemented in book-lab.js. The optional reading checklist is self-reported and stored separately from quiz completion inside the course record. The JSON backup includes both.

## JavaScript source layout

The repository keeps the build entry point at `build.cjs`. The source files live under `src/`.

```text
src/
  client/
    labs/        Interactive models, charts and lab controls
    lessons/     Lesson interactions and course navigation
    proofs/      Interactive derivation figures
    ui/          Search, notes, guides and motion
  content/
    course/      Learning plan and lesson sequence
    examples/    Small numerical demonstrations
    isl/         ISL chapter content
    prml/        PRML chapter content
    scratch/     Machine learning from scratch chapters
    theory/      Worked derivations and questions
    reading/     Reading guides and book references
    reference/   Glossary and search content
    practice/    Coding and interview exercises
  build/
    pages/       Page generation and site assembly
    legacy/      Adaptation of the original labs
scripts/
  source-paths.cjs  Source lookup for the static build
qa/                 Verification scripts
```

Run `node build.cjs dist` from the repository root. The build resolves source files by name and writes the same public asset names and page URLs as before. JavaScript filenames must be unique within `src/`. The `legacy/` directory retains the original lab inputs.

## How the pieces fit

* course.cjs builds the path, 47 lessons in nine continuous chapters, interview deck, launch case and coding practice. course-*.cjs holds lesson data. mini.js and mini-*.cjs calculate the small demonstrations. milestones.cjs supplies chapter tasks. theory.cjs introduces learning theory and indexes the worked arguments from whiteboard.cjs and theory-*.cjs. The sample-size demonstration in course.js uses a two-sided Hoeffding bound with a union bound over a fixed finite set and independent, identically distributed samples. design.cjs renders the case interviews. notebook.js handles local notes, validation and backup. build.cjs links its page index at build time.
* The ten tasks in `coding.html` include JavaScript walkthroughs of the workbook examples. They run offline. The browser computes the examples and doesn't execute learner code. Use the workbook to run Python or SQL. `coding-runs.cjs` composes the walkthroughs. `coding-data.json` mirrors the PUBLIC fixture from `practice/sql_practice.py`. Run `for task in sql classifiers ranking samples; do python3 "qa/coding-$task.py" && node "qa/coding-$task.cjs" || exit 1; done` from the repository after building. The Python checks use the standard library. The browser checks use the same Playwright setup as the other journeys.
* practice.zip is included for a Node-only build. After editing practice files, rebuild that archive from inside practice with `zip -q ../practice.zip *.py *.json *.txt *.md`. The offline exercise checks use Python 3.10+ and SQLite with window functions. In practice run `python3 test_practice.py --solutions` and `python3 sql_practice.py --solutions --plan`. Open SQL.md for the SQL workflow.


* build.cjs and extras.cjs assemble 71 content pages and 47 compatibility redirects. home.cjs, reference.cjs, questions.cjs and embeddings.cjs contribute the collection, reference, prediction prompts and map. search.js gets its local index at build time. find.cjs supplies search labels, normalization and ranking for the lessons, experiments, interview prompts and reference pages.
* The library opens the guided routes with #guide. Walkthroughs for the six classical method labs live in walk.js and walk.css. The guides use the same data and fitted models as the free experiments, with annotations drawn on the live canvas. Guide steps can be linked as #guide-1 through #guide-4. The numeral selects the preset. Custom sandbox state is encoded separately with Copy link. The other guides live in legacy-walk.cjs, validation.html and atlas.js.
* models.js implements the classical methods. classic.js handles reproducible data, parameter changes, probes, edits and URL state. plots.js draws the charts. guide.js keeps time with the local narration and motion.js animates chapter-specific examples. guide-cue.js schedules one demonstration on arrival in each guided step and is inlined by the build. walk.js uses the same controls as manual exploration. Interacting interrupts a pending demonstration. Reduced motion leaves the controls manual. folds.js implements the additional validation and tree inspection views. Edit lessons.json and cases.json for the corresponding text and examples. The separate gem experiment lives in validation.html.
* cloud.js draws the projected words for the homepage and map. atlas.js handles queries and full-vector math. The bundled words.json, vec.bin and xyz.json are sufficient for building. Optional project.py records how the vectors were selected and projected. It expects a gzip stream of Stanford's 100-dimensional GloVe 6B text file named glove.gz. Run it in a scratch directory because it replaces the vector inputs. The large upstream file is omitted.
* legacy contains the original assembled HTML and inline JavaScript for the two earlier labs, their local model and license. legacy-patch.cjs, print-legacy.cjs, print-legacy.css and extras.cjs adapt them for the collection at build time. Use the original filenames and markup when modifying this integration. Preserved narration, clips and rendered preview files are build inputs. Replacing narration also requires updating the associated caption text. Voice synthesis weights and unabridged upstream models are excluded.
* See the generated about.html and LICENSE.txt for data, changes, licensing and attribution. The attention file is about 22 MiB and loads only on that page. The map uses 6,000 selected English words. Example results depend on the data and splits.

## Tests

Run the commands from this directory. Node-only checks exercise the model boundaries, 16 preset pairs and the bundled BERT computation.

```sh
node qa/stress.cjs
node qa/preset-test.cjs
node qa/attention.cjs
```

The optional Python comparisons use NumPy and scikit-learn (tested with scikit-learn 1.10.0).

```sh
python3 -m venv .venv
.venv/bin/python -m pip install numpy scikit-learn
.venv/bin/python qa/check.py
.venv/bin/python qa/embedding.py
```

qa/check.py compares predictions, metrics and invariants. Stochastic ensemble checks include a direct reconstruction and a tolerance on reference accuracy. Algorithms and random seeds can differ across libraries. qa/expected.json is an independent NumPy reference for four attention inputs. Optional qa/attention-reference.py recreates the fixture in a working directory containing the original Google checkpoint model.safetensors and vocab.txt. Neither download is needed for the tests.

Browser tests use installed Google Chrome. Install test dependencies in this source folder, then run the following.

```sh
npm install --no-save --package-lock=false playwright@1.62.0 axe-core@4.14.1
node qa/browser.cjs dist
node qa/methods.cjs dist
node qa/home-path.cjs
node qa/route-actions.cjs
node qa/lab-summary.cjs
node qa/lab-results.cjs
node qa/wage-start.cjs
node qa/wage-windows.cjs
node qa/site.cjs dist
node qa/path-math.cjs
node qa/path.cjs dist
node qa/course.cjs dist
node qa/interview-start.cjs
node qa/diagnoses.cjs
node qa/discovery.cjs
node qa/reading.cjs dist
node qa/notebook.cjs dist
node qa/design.cjs dist
node qa/capstone.cjs
node qa/edge.cjs dist
node qa/controls.cjs dist
node qa/nav.cjs dist
node qa/walk.cjs dist
node qa/auto-guide.cjs dist
node qa/vote-guide.cjs dist
node qa/forest-guide.cjs dist
node qa/cluster-guide.cjs dist
node qa/pca-guide.cjs dist
node qa/descent-guide.cjs dist
python3 qa/cluster-guide.py  # optional independent check using NumPy and scikit-learn
node qa/motion.cjs dist
node qa/arrival.cjs dist
node qa/layout.cjs dist
node qa/gem-walk.cjs dist
node qa/map-walk.cjs dist
node qa/legacy-walk.cjs dist
node qa/audit/audit.cjs dist
```

The six classical guide tests, Wage exercises, `home-path`, `route-actions`, `lab-summary` and `lab-results` use Chrome by default. To run them with another Playwright engine, install it first with `npx playwright install webkit` or `npx playwright install firefox`. Then set `UNWIND_BROWSER` to `webkit` or `firefox`, for example `UNWIND_BROWSER=webkit node qa/lab-results.cjs`. Engine emulation does not certify a particular phone or Safari version.

Use `AXE=1 node qa/lab-results.cjs` to check the open score dialogs. The homepage, dynamic link and lab result tests also accept `SITE_URL` pointing at a clean-URL origin with a trailing slash. They use isolated browser contexts. Finish the build before starting browser checks and use a separate output directory when building another version during a test run.

The audit writes axe.json with both violations and unresolved checks. For an HTTP pass with the local server running, use the command below in a second terminal.

```sh
SITE_URL=http://127.0.0.1:8000/ node qa/site.cjs dist
```

Before release, check your target phones, Safari and Firefox, keyboard and screen reader navigation, chart contrast, and slow network behavior. Automated checks cover a sample of states and cannot certify accessibility or the accuracy of every lesson.
