# Unwind | Build and test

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
```

For the live deployment, the Worker is named `unwind-ml`. Its build output configuration uses `"domains": ["unwind.moinuddin.app"]` and `"workersDev": true`. Preserve both settings on future releases so existing links continue to work. Keep the generated `_headers` file beside index.html. It requests unmodified assets to prevent automatic analytics injection. The portable build intentionally omits the site-specific header, sitemap and canonical links.

## Study and persistence

Start with course.html and continue through the suggested lesson or chapter checkpoint. Quizzes add a pass when you answer correctly. Missing an answer marks its interview prompt for extra practice. Use the interview page to assess your explanation and remove it from review. Practical checkpoints use self-assessment. The path stays open for revisiting or skipping ahead.

Use the same HTTP origin for repeat visits. Browser storage is per profile and origin, including the port. File URLs may isolate each page. Unwind has no account or synchronization service. Notes, progress and saved labs live in localStorage under `unwind.notes.v1`, `unwind.course.v1` and `unwind.bookmarks`. Treat the device and downloaded backups as private. Use Notebook → Export backup before changing browsers, domains or ports. Import merges completed checks and keeps existing ratings when both records rate the same question. Markdown is a reading copy. Interview drafts require Save to notebook. Design case drafts and scratch experiments reset on reload.

## Reading guide and comparison lab

Use reading.html for the chapter guide and book-lab.html for four two-model comparisons. The reading guide provides original questions and commentary with printed and PDF page references for the 2013 edition of James, Witten, Hastie and Tibshirani (corrected sixth printing, 2015) and the 2006 edition of Bishop. It also links to Danny Friedman’s online book. External readings need internet access or your own books. No PDF or copied book assets are part of the build. reading.cjs generates the companion from read-*.cjs and book-lab.cjs. The latter’s formulas are implemented in book-lab.js. The optional reading checklist is self-reported and stored separately from quiz completion inside the course record. The JSON backup includes both.

## How the pieces fit

* course.cjs builds the path, 47 lesson pages, interview deck, launch case and coding practice. course-*.cjs holds lesson data. mini.js and mini-*.cjs calculate the small demonstrations. milestones.cjs supplies chapter tasks. theory.cjs introduces learning theory and indexes the worked arguments from whiteboard.cjs and theory-*.cjs. The sample-size demonstration in course.js uses a two-sided Hoeffding bound with a union bound over a fixed finite set and independent, identically distributed samples. design.cjs renders the case interviews. notebook.js handles local notes, validation and backup. build.cjs links its page index at build time.
* practice.zip is included for a Node-only build. After editing practice files, rebuild that archive from inside practice with `zip -q ../practice.zip *.py *.json *.txt *.md`. The offline exercise checks use Python 3.10+ and SQLite with window functions. In practice run `python3 test_practice.py --solutions` and `python3 sql_practice.py --solutions --plan`. Open SQL.md for the SQL workflow.


* build.cjs and extras.cjs assemble 75 complete HTML documents. home.cjs, reference.cjs, questions.cjs and embeddings.cjs contribute the collection, reference, prediction prompts and map. search.js gets its local index at build time.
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
node qa/site.cjs dist
node qa/course.cjs dist
node qa/reading.cjs dist
node qa/notebook.cjs dist
node qa/design.cjs dist
node qa/capstone.cjs
node qa/edge.cjs dist
node qa/controls.cjs dist
node qa/nav.cjs dist
node qa/walk.cjs dist
node qa/motion.cjs dist
node qa/arrival.cjs dist
node qa/layout.cjs dist
node qa/gem-walk.cjs dist
node qa/map-walk.cjs dist
node qa/legacy-walk.cjs dist
node qa/audit/audit.cjs dist
```

The audit writes axe.json with both violations and unresolved checks. For an HTTP pass with the local server running, use the command below in a second terminal.

```sh
SITE_URL=http://127.0.0.1:8000/ node qa/site.cjs dist
```

Before release, check your target phones, Safari and Firefox, keyboard and screen reader navigation, chart contrast, and slow network behavior. Automated checks cover a sample of states and cannot certify accessibility or the accuracy of every lesson.
