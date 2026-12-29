# Changelog

## Unreleased

- Python and native probes use Methods 1.11 (ABI 2.32), Core 0.11 and DAG-ML 0.13. Direct Methods scores return R² of zero for imperfect fits on constant targets. The grouped probe still refuses constant targets.
Requires Methods 1.11, DAG-ML 0.13 and nirs4all Core 0.11. The next version is
0.4.0, because some results change.

### Changed
- The local outlier factor follows the published definition of Methods 1.11: all
  the spectra at the k-distance are neighbours. Values can change when distances
  are equal. Identical spectra get 1. They gave no value before.
- Jumps and spikes are counted when most spectra have the same differences between bands.
  They were not evaluated before.
- The validation probe takes the Methods controllers from nirs4all Core (Rust and
  npm package `nirs4all`), because DAG-ML 0.13 has none. The browser test keeps
  its scikit-learn reference values.
- Ranges: `nirs4all-methods>=1.11,<1.12`, `@nirs4all/methods` `~1.11.0`,
  `dag-ml-core` 0.13, `dag-ml-wasm` `^0.13.0`, `nirs4all` 0.11. The demo uses
  Formats 0.6 and UI 0.4.

## 0.3.0 — 2026-11-19

Numeric compatibility-breaking release (engine, crates, npm binding and Python
wheel). Methods 1.5.0 corrects existing wide preflight PCA scores by projecting
the centered input onto the final loadings. `structure.pca_scores` and downstream
consumers of those scores, including exploratory clustering, domain-shift
energies and PCA monitoring, can change numerically. Scientific tolerances,
fixture oracles, report schemas and the exploratory confidence policy are
unchanged; Methods ABI remains 2.24.0.

- Adopt the tested Methods 1.5 series: Python `>=1.5.0,<1.6`, npm `~1.5.0`,
  and native CI source tag `v1.5.0`.
- Explicitly adopt the DAG-ML 0.5 series in the native and browser validation
  providers; their grouped PLS/PCR probes retain the independent reference gates.
- Keep frozen intrinsic fixture provenance at Methods 1.4.1 and check the current
  Methods 1.5 provider identity separately. Preserve historical release evidence;
  the 0.3.0 qualification record is `docs/implementation/VALIDATION_0.3.0.md`.

## 0.2.0 — 2026-11-18

Compatibility-breaking release (engine, crates, npm binding and Python wheel). Spike and jump results change: they now come from the Methods population procedure, so the values of the existing `intrinsic.events.*` spike/jump metrics differ from 0.1.x. `intrinsic.events.protocol_evidence` now carries the `diagnostics.spectral_population_events_qc` evidence, and the declared sensor-clipping evidence of `diagnostics.spectral_events_qc` moves to the new id `intrinsic.events.clip_protocol_evidence`. New metrics `intrinsic.events.global_spike_band_counts` and `intrinsic.events.global_jump_band_counts`. Requires Methods 1.4.1 (ABI 2.24): the manifests declare `nirs4all-methods>=1.4.1,<1.5` (Python) and `@nirs4all/methods` `~1.4.1` (npm); CI builds the native library from the Methods `v1.4.1` tag and the lockfiles select `@nirs4all/methods` 1.4.1.

- Engine: spikes and jumps use the Methods `diagnostics.spectral_population_events_qc` protocol (`spectral-population-events.v1`): a derivative is an event only when it is atypical relative to the other spectra at the same band position (at least 5 spectra), so absorption bands shared by the population are no longer flagged. Metric ids are unchanged; new `intrinsic.events.global_spike_band_counts` / `global_jump_band_counts` give event counts per band. Declared sensor clipping still uses `diagnostics.spectral_events_qc` (evidence `intrinsic.events.clip_protocol_evidence`). Requires a Methods release containing that procedure. The browser demo plots the per-band counts.
- CI runs the browser demo tests, build and both browser smokes (`dataset-smoke.mjs`, `review-smoke.mjs`) on every push and pull request; the review smoke follows the current Diagnostics step and its severity-coloured alert counts.
- Browser demo: CSV downloads (evidence and chart tables) write one value per cell in a spreadsheet dialect chosen in Export (semicolons with a decimal comma by default for decimal-comma browser languages); nested values are summarised and kept in full in the JSON report. Uses the published nirs4all-ui 0.3.0 from the npm registry (`^0.3.0`, exact integrity in `demo/package-lock.json`) instead of a vendored local build.
- Browser demo: severity-coloured alert counts in the Diagnostics menu, consistent "Diagnostics" naming, the repeat-derived near-duplicate tolerance made opt-in, and clearer explanations of observation units (instrument × campaign), spike/jump flags, signal-to-noise, distance to the mean spectrum, the raw centred PCA and structure sensitivity, with a variance chart for the baseline correction.
- Browser demo: Your data states where repeated acquisitions come from (a declared repetition column, or the sample identifier detected by nirs4all-io with an undeclared type).
- Browser demo: one "Apply and rerun" action applies every setting, including a repetition column, keeps the other settings when the files are reassembled and refreshes Your data.
- Browser demo: quick analysis families are selected by default (clustering, structure sensitivity and the validation probe are opt-in; domain comparisons run when a retained test set exists), and core checks are shown as a preliminary result while the selected analyses run.
- Browser demo: categorical metadata with many levels shows its most frequent levels first and expands into a bounded window; beyond ten metadata columns, roles are edited per role.

## 0.1.7 — 2026-11-09

- Add per-family analysis selection and metadata roles shared by associations, confounding and domain comparisons; preserve original identity/context fields and record selections in report provenance.
- Add optional X-only repeat-derived near-duplicate tolerance with explicit method/budgets, plus linear-baseline structure sensitivity through the existing Methods preprocessing pipeline.
- Revise browser guidance, prioritise control points, show per-section alert counts, support arbitrary metadata and categorical target colours, clarify spectral-event counts and inspection limits, and distinguish clustering assignment from measurement noise.
- Add evidence filters and indicator selection for CSV/JSON/HTML, chart/table downloads, source attribution on loaded examples, richer declared synthetic acquisition groups and browser timing evidence on four examples.
- Build the browser demo against the local `file:../bindings/wasm` Preflight binding and vendored `nirs4all-ui` 0.2.2-local.20261107.2 tgz (SHA-256 `237a3bf306bdb6fec5088783c425381bcf125540ba7ad25e1aec0604198d7728`) with its adjacent provenance file in `demo/vendor/`. No package release or deployment is included.

## 0.1.6 — 2026-11-02

Engine protocols, report schema and numerical results are unchanged; this patch aligns the published packages on the current upstream releases and ships the browser demo work done since 0.1.5.

- Methods 1.3.13 (C ABI 2.20 unchanged, no numerical change): the npm binding depends on `@nirs4all/methods@1.3.13` and CI builds the native library at the v1.3.13 commit. The native intrinsic fixture recaptured with it differs from the 1.3.12 capture only in `backend_version` and the artifact digests; every value is bit-identical.
- DAG-ML 0.3.44: the engine crate pins `dag-ml-core` `=0.3.44` and the npm binding `dag-ml-wasm` 0.3.44. DAG-ML 0.3.44 adds the required `NestedSelectionRequest::target_missing_sample_ids` field, so earlier releases, which accepted any later `dag-ml-core` 0.3.x (0.1.0 from 0.3.42, 0.1.1 to 0.1.5 from 0.3.43), no longer compile when Cargo resolves 0.3.44; the exact pin keeps a future DAG-ML patch from breaking this release the same way. The validation probe passes an empty set (only samples with an eligible exact reference enter it) and gives the same results: fold sets without target-missing samples keep their bytes and fingerprints.
- Browser demo:
  - The diagnosis sections are listed in a sticky side menu.
  - A metadata column (IO's `repetition`, for example `Sample_ID`) can be declared as the physical sample of repeated scans, with its technical repetition type. The dropped files are reassembled through IO and the analysis reruns, so technical repeatability becomes measurable. A per-row `repetition_type` keeps precedence over the declared type.
  - Imported datasets request the intrinsic spectral signatures and, when they hold a retained test set, the X-only external-domain audit (test references are never read).
  - Spectral quality section: the in-sample T² and Q signatures (0.1.4), isolated spikes, jumps and noise of every development spectrum. Scans above the dataset's own 95th percentile of T² or Q (each compared with its own percentile) are listed and drawn in red; this is a within-dataset rank, not a calibrated control limit. Scans the PCA could not use are drawn as "not evaluated".
  - Control points no longer report a silent "all clear": a missing reference is no reference (each target keeps only its own samples) and development samples without a reference are counted, a refused input shows its validation issues grouped by code, T²/Q unavailability is stated with its reason, and an unevaluated spike or jump count is never read as zero. Extreme y values are marked against the engine's quartiles with Tukey fences, a stated convention, on the engine's eligible samples (a sample whose exact references disagree has no value).
  - Bands empty on every row are left out of the input, and the import summary says how many; non-monotonic spectral headers fall back to the band index. Readable availability badges, bounded evidence rows and report frames fitted to their content.
  - A physical sample acquired on several instruments or campaigns keeps one sample record per acquisition context, sharing its `physical_sample_id`. Partitions whose non-monotonic spectral headers name different bands are refused instead of sharing a band-index axis.
  - Cancel also stops a pending repetition re-import.
  - `nirs4all-ui` comes from its npm release 0.2.0 instead of a GitHub commit; `@nirs4all/formats-wasm` 0.2.14; `@nirs4all/io-wasm` 0.2.14, whose matrices arrive as `Float64Array` with `NaN` for a missing value (read back as missing cells, never as zero).

## 0.1.5 — 2026-11-02

- In-sample T²/Q (`intrinsic.pca.*`) is fitted on, and describes, the complete real development spectra; incomplete ones are counted in `n_excluded_incomplete_observations` (population `development_real_complete`) instead of making the whole family unavailable. One missing cell among 912,024 used to suppress T²/Q for a 360-spectrum set. Fewer than three complete spectra give `PCA_REQUIRES_THREE_COMPLETE_OBSERVATIONS`.

## 0.1.4 — 2026-11-02

- Intrinsic spectral signatures (`options.intrinsic_qc`) gain the `pca` family (`pca: true`, `pca_components: 5` by default): Hotelling T² and Q (squared residual) of every real development spectrum in the PCA fitted on those same spectra (in-sample), through the existing Methods procedure `diagnostics.pca_reference_qc`. Metrics `intrinsic.pca.pca_t2` and `intrinsic.pca.pca_q` carry per-observation values with their native median and 95th percentile, protocol `pca-in-sample-t2-q.v1`. The components are capped at n − 1 and the band count. In-sample T² averages exactly k (n − 1) / n, checked against the native kernel. These are descriptive ranks, not calibrated control limits; the retained-test audit keeps its out-of-fold monitor.
- Methods 1.3.12 (ABI 2.20 unchanged): the preflight PCA work budget rises from 2.4e9 to 4e10, so structure, clustering, SNV sensitivity and the T²/Q monitor run on calibration sets of up to about 1,650 samples on 2,150 bands (before: about 600 samples). The native intrinsic fixture is recaptured with the `pca` family.

## 0.1.3 — 2026-11-02

Large datasets are no longer refused by the transport. The CLI, C ABI and WASM bindings read JSON inputs and reports up to 384 MiB (`MAX_JSON_BYTES`, was 64 MiB), enough for the default `max_cells` of 10 million spectral cells; an input of about 3.2 to 10 million cells used to fail with `JSON_MEMORY_BUDGET_EXCEEDED` although the engine accepts it. Above `options.max_cells`, the npm binding now refuses the input before serializing it, whose JSON can exceed the longest JavaScript string: `analyze` throws and `validate` returns the engine's own `CELL_BUDGET_EXCEEDED` issue. Engine protocols and reports are unchanged.

## 0.1.2 — 2026-11-02

Browser analyses of wide datasets become about 26 times faster: a 424 × 2,151 dataset with eight metadata columns (one with 94 levels) goes from 8 min 47 s to 20 s in WebAssembly. Each simplification below has an option that restores the heavier computation.

- Methods 1.3.11 (C ABI 2.20 unchanged): the preflight PCA no longer accumulates in `long double`, which WebAssembly emulates in software (54 % of the former run time). One 360 × 2,151 PCA drops from 5.7 s to 0.63 s; the Gram error bound is now the same on every platform.
- Clustering stability, protocol `clustering.v4`: each subsample takes its rows of the frozen full-sample canonical PCA scores instead of refitting a PCA on the subsample spectra, the same projection as the Gaussian null it is compared with. Both parameter variants share the subsample scores. `options.clustering.subsample_refit` restores the refit (computed once per subsample). Stability metrics publish `subsample_projection`. New golden `clustering_v4_golden.json` (seven frozen cases, two refit cases) from the updated independent NumPy/SciPy/scikit-learn generator; the protocol name changes the plan and null seeds.
- Domain shift: the development energy comparisons and K-sample tests, and the T²/Q monitor, run in one shared leading PCA space per source (min(50, n_units − 2, n_bands) components of a Methods PCA of all development unit means, fitted without labels, so permutations stay exchangeable; the monitor's Q is measured inside that space). Before, every comparison fitted 11 PCAs of the complete spectra and every energy spanned all bands. The retained-test audit stays on the complete spectra (no fit on test rows). `options.domain_shift.energy_on_spectra` and `options.domain_shift.monitor_on_spectra` restore the complete spectra. Every metric publishes its `space` / `input_space`. The protocol label stays `domain_shift.v2`, so the permutation seeds are unchanged; low-dimensional inputs, where the PCA keeps every band, give the same values as before.
- Input schema version 1 gains only the three optional boolean options above.
- Methods 1.3.11 also adds bandwise noise-proxy summaries (`bandwise_min`, `bandwise_median`, `worst_band_index` and their statuses) to the intrinsic outputs; the native intrinsic fixture is recaptured with it, and the WASM conformance gate passes on the published `@nirs4all/methods@1.3.11`.

## 0.1.1 — 2026-10-29

Add the optional schema-v1 `Assessment` and findings adapter for cross-consumer reports. Preserve the original report losslessly, including unavailable metrics and unknown confidence. Add CLI assessment/findings export, contract examples and 25 adapter/CLI checks. Existing report and numerical protocols remain compatible; this patch makes no new confidence or coverage claim.

Add the optional intrinsic spectral profile through the generic Methods ABI:
RMS/SAM/affine reference signatures, index or physical-axis events, declared-bound
clipping distinct from extrema occupancy, second-difference noise proxies and
true LOF. Preserve observation identities, masks, counts and reason codes; do not
fit on retained-test spectra or read their targets. Four retained conformance
cases compare native, real WASM and characterized Datasets outputs with explicit
missing-data/proxy differences. Parameter-specific assessment/findings identities
keep instrument and campaign contexts distinct. Bindings use published Methods
1.3.10 and DAG-ML 0.3.43; Python package metadata and runtime version agree.

## 0.1.0 — 2026-10-20

Engine, crates, Python and npm binding move together to 0.1.0, following the plain `X.Y.Z` versioning of the other nirs4all packages (no pre-release suffix; the exploratory status is carried by `profile_status`). They require the published Methods 1.3.8 (ABI 2.20; native library and `@nirs4all/methods@1.3.8`, whose PERMANOVA and Freedman–Lane stratum means and reduced basis, used by the confounding tests, are double-double; the native and WASM providers refuse libraries below ABI 2.20 with `METHODS_ABI_2_20_REQUIRED`) and, for the validation probe, the published dag-ml 0.3.42 (`dag-ml-core` 0.3.42 with `nested_selection`, `dag-ml-wasm@0.3.42`). The committed lock files resolve these registry releases; no local override is needed. Every engine capability — `noise_proxy`, `snv_sensitivity`, `quasi_duplicates`, `duplicate_reference_conflicts`, `metadata_association_tests`, `clustering`, `confounding`, `domain_shift`, `repeatability_uncertainty` and `validation_probe` — is available but unqualified (exploratory); none is `PROTOCOL_NOT_IMPLEMENTED`.

### Shared contracts

- One structured provider error, `ProviderError { kind, reason, detail? }` (kinds `unsupported`, `numerical`, `internal`), with one mapping of Methods failures, `ProviderError::from_methods_error(status, message)`, used by the native adapter (status and `n4m_context_last_error`) and by the WASM bridge (the worker forwards the `N4mError` status and message unchanged). A Methods `N4M_ERR_UNSUPPORTED` whose message contains `METHODS_DOMAIN_MESSAGE` ("input outside the supported numerical domain") becomes `unsupported` with reason `NUMERICAL_DOMAIN_EXCEEDED`; numerical and convergence failures are `error`.
- Supported numerical domain (lead rules 13 and 15, Methods `N4M_DOMAIN_MAX_MAGNITUDE_LOG2 = 256`, `N4M_DOMAIN_MAX_SPREAD_LOG2 = 32`): finite values, every nonzero |x| in [2^-256, 2^256] and, where a statistic depends on differences, max/min nonzero |x| <= 2^32. Summaries, nearest neighbours and group means keep the magnitude bound only, Holm/BH p-values accept nonzero p >= 2^-1022, labels are not checked, and the canonical PCA uses [2^-128, 2^128]. Every metric that uses a Methods kernel publishes its domain in `numerical_domain`.
- One seed derivation (`derive_seed`: SplitMix64 finalizer of the root seed XOR FNV-1a of the domain string), one identity-component builder (`independence_components`, `IdentityKey`) and one versioned `PermutationPlan` shared by the association, confounding and domain-shift tests.
- Provider errors are structured (`ProviderError { kind, reason }`, kinds `unsupported`, `numerical`, `internal`). Only absent capabilities and declared limits are reported `unsupported`; numerical and internal provider failures are now `error`, with stable `METHODS_<STATUS>` reasons identical in the native and WASM adapters (previously every failure was `unsupported`, with `METHODS_STATUS_<n>` natively and `METHODS_CALLBACK_FAILED` in WASM). The WASM callback replies `{ok}` or `{provider_error}`.

### Integrity, noise proxy, SNV sensitivity and quasi-duplicates

- `noise_proxy`, `snv_sensitivity` and `quasi_duplicates` change from `PROTOCOL_NOT_IMPLEMENTED` to available but unqualified (exploratory). New metrics: `measurement.noise_proxy`, `measurement.noise_proxy_pooled`, `structure.snv_pca_eigenvalues`, `structure.snv_effective_dimension`, `structure.snv_sensitivity`, `integrity.quasi_duplicate_pairs` and `integrity.cross_partition_quasi_duplicate_pairs`. New optional inputs: `options.noise_proxy`, `options.snv_sensitivity` and `options.quasi_duplicates` (the tolerance has no default). Requires Methods ABI 2.19 (`n4m_preflight_noise_proxy_compute`, `n4m_preflight_pairs_within_tolerance`) and the existing Methods SNV transform. Input schema version 1 gains only optional fields.
- Spectral duplicates with incompatible references (spec §5.5, exploratory, unqualified). The new capability `duplicate_reference_conflicts` and the new optional input `options.reference_contradiction_tolerances` map a target ID to `absolute`/`relative` (continuous) or `different_class` (categorical). There is no default. New metrics `reference.exact_duplicate_conflicts` and `reference.quasi_duplicate_conflicts` (per source × target) compare exact, consistent development references of spectrally identical or quasi-identical sample pairs. Each comparison counts once per sample pair. They report counts, rates, affected samples and observations and a bounded listing. Retained-test Y is never read. New finding `reference.verify_reference_or_pairing.v1` (confidence unknown). New reason codes: `REFERENCE_CONTRADICTION_TOLERANCE_NOT_DECLARED` and `SUSPECT_PAIR_BUDGET_EXCEEDED`. New blocking validation codes: `UNKNOWN_CONTRADICTION_TARGET`, `CONTRADICTION_TOLERANCE_KIND_MISMATCH` and `INVALID_CONTRADICTION_TOLERANCE`.
- Fixes from the independent review of the noise-proxy, SNV-sensitivity and tolerance-pair block (requires the Methods fixes of `fix/preflight-numerics`, ABI 2.20):
  - `options.noise_proxy` fields are u64 and validated without overflow. `polyorder` near the integer maximum used to panic on CPU and wrap to a valid order in WASM. The window is bounded to odd values in [3, 1001] and the polyorder to at most min(10, window − 2), the verified Savitzky–Golay domain.
  - The SNV sensitivity declares a numerical-rank criterion: the per-band RMS of the SNV residual variance must exceed 4·(max B_g + n·u·max|z|). B_g is the Methods rounding bound of each aggregated sample: the SNV and the compensated mean of its repeats, both done by `n4m_preflight_snv_compute` (ABI 2.20). Otherwise the SNV effective dimension and sensitivity are `undefined` with `SNV_VARIANCE_NOT_NUMERICALLY_RESOLVED`. The residual variance, bound, threshold and criterion are published. Constant spectra now stay flat in the SNV view, through Methods. Native and WASM providers now require Methods ABI 2.20.
- Fixes from the independent review of the duplicate-reference conflicts:
  - New per-target metric `reference.within_physical_sample_conflicts` compares sample IDs that declare the same physical sample. These aliases were hidden by the physical-identity exclusion of the spectral pair searches.
  - The absolute and relative rules are decided exactly on the binary64 values (error-free transformations), with no overflow, underflow or cancellation. 1.7e308 against −1.7e308 at relative 1.5 is a conflict, and 1e16 against 9999999999999998 at relative 2.1e-16 is compatible. Listings add `relative_difference`, and parameters add `contradiction_definition` and `contradiction_decision`.
  - Shared reference and reference-group IDs use the sets of all admissible exact references (non-empty intersection), so they are independent of measurement order; listings report `reference_ids_a/b` as sorted sets.
  - Conflict metrics publish total, admissible and excluded development observations and name each fraction's denominator.
- Supported numerical domain (lead rules 13/15): spectra with a nonzero |x| outside [2^-256, 2^256], or with a max/min nonzero |x| above 2^32, are refused explicitly by the Methods SNV, noise-proxy and tolerance-pair kernels. The dependent metrics are `unsupported` with the new reason `NUMERICAL_DOMAIN_EXCEEDED` and publish the domain in `numerical_domain`. Inside the domain, the noise proxy keeps exact second differences with double-double weights; its residual precision is stated honestly as `2 W eps sum|c_k| max|w_k|`. The same refusal applies to the Methods nearest-neighbour and local-contrast kernels. The summary kernel refuses only magnitudes outside [2^-256, 2^256], e.g. `target.continuous_distribution` for a target of 2^300, and has no spread bound. Each metric publishes the domain of its own operation in `numerical_domain`, on success and on refusal. The neighbours keep only the magnitude bound, so rank-deficient spectra, whose PCA scores contain rounding-level components, still get a local contrast.
- Methods round 3 (`fix/preflight-numerics`, ABI 2.20): tolerance-pair thresholds are decided exactly, and the noise proxy computes window-local residuals that a huge value outside the evaluable windows cannot erase. The metric `numerical_domain` parameters state both rules.
- `options.quasi_duplicates.context` accepts `instrument`, which pairs observations of one instrument across campaigns. Listed quasi-duplicate pairs carry descriptive `concordant_indices`: instrument, campaign, individual, independence group and, for development pairs, per-target reference identity and shared reference IDs. The example `examples/quasi_duplicates.json` exercises both features. It needs no new Methods symbol.

### PCA resolution

- PCA resolution (Methods ABI 2.20, rule-14 accuracy contract).
  - The native and WASM providers call
    `n4m_preflight_pca_compute_resolved` and require Methods ABI 2.20.
  - `structure.pca_eigenvalues`, `structure.snv_pca_eigenvalues` and
    `structure.pca_scores` publish `eigenvalue_resolution` (absolute accuracy
    threshold, `16 * max(n,p) * eps * lambda_max`) and
    `unresolved_components` (indices of components not above it, whose
    variance and scores are 0). `structure.explained_variance_retained` adds
    the `n_resolved_components` denominator, and the SNV sensitivity view adds
    `n_resolved_components`.
  - Numerical rank counts resolved components only: when none is resolved,
    the PCA geometry is reported as `ZERO_NUMERICAL_RANK`.
  - Unresolved components are dropped by one helper,
    `PcaDiagnostics::resolved()`, before any downstream use of the scores: the
    structure metrics, clustering (including its subsample PCAs), local
    contrast and the SNV sensitivity PCA. Confounding reads the resolved canonical
    scores, the repeatability sensitivity PCA calls the helper too, and the
    domain-shift monitor uses Methods `n4m_stats_pca_monitor`, which keeps only
    the components above its own eigenvalue resolution. Rounding-level score columns
    (e.g. ~1e-16 next to 10 on rank-deficient spectra) therefore never reach
    kernels that would see a spread above 2^32. The PCA metrics publish
    `k_requested` and `k_resolved`, and `structure.pca_scores` has
    `k_resolved` columns.
- Methods 1.3.7 refuses canonical PCA inputs outside [2^-128, 2^128] or with a spread above 2^32 (`NUMERICAL_DOMAIN_EXCEEDED`, formerly `METHODS_NUMERICAL_FAILURE` or a convergence failure); `structure.pca` then publishes that PCA domain (`PCA_NUMERICAL_DOMAIN`) in `numerical_domain`.
- The SNV rank criterion is decided before the SNV-view PCA: trace(C_snv) is the sum of the Methods per-band sample variances (`summary`, magnitude bound only) and is compared with the threshold built from the `n4m_preflight_snv_compute` rounding bounds. When it is not resolved, `structure.snv_sensitivity` and `structure.snv_effective_dimension` are `undefined` with `SNV_VARIANCE_NOT_NUMERICALLY_RESOLVED` and the PCA is skipped, so SNV rows that differ only by rounding residue (entries ~1e-17 next to ~1.4, outside the PCA domain) are never a domain refusal. If the SNV-view PCA does refuse a resolved view, `structure.snv_sensitivity` publishes the PCA domain, not the spectra domain.

### Clustering

- Clustering capability (PF-05, exploratory, unqualified). Methods ABI 2.19
  `n4m_cluster_hdbscan` runs on the same eligible samples and canonical
  PCA scores as `structure.*`. It reports per-sample labels, membership
  strengths and GLOSH scores, candidate cluster count, noise fraction,
  per-cluster persistence and the condensed tree. Stability uses 50 seeded
  subsamples without replacement of 80 % of independent units. Each subsample
  repeats centering, PCA and HDBSCAN, with scaled and constant parameters. It
  reports ARI (Methods `n4m_preflight_adjusted_rand_index`) on samples
  assigned in both partitions, assigned/noise agreement, intersection size,
  compared fraction, cluster counts and noise fractions, summarized by Methods.
  Findings never state a firm number of clusters.
Requires Methods ABI 2.20 (`n4m_cluster_jaccard_matrix`, `n4m_linear_sum_assignment`, `n4m_random_permutations`, `n4m_random_multivariate_normal`, and the HDBSCAN distance guard). Clustering protocol `clustering.v3`, exploratory and unqualified.
- Cluster appearance frequency (`clustering.cluster_appearance_frequency` and `_constant_parameters`, `cluster_matching.v1`): Jaccard on drawn identities, one-to-one maximum-Jaccard assignment with the SciPy tie order, appearance when the matched Jaccard is above 0.5, per-cluster evaluable/appearance counts and matched-Jaccard and drawn-member summaries.
- Unimodal Gaussian null model (`clustering.gaussian_null_model`): covariance `diag(λ) + 1e-6 mean(λ) I` in the canonical PCA space and 99 seeded replicates. Observed and simulated scores go through the same frozen-projection protocol (same 50 plans, no PCA refit, score grid, HDBSCAN). The pre-specified coverage-weighted stability (median of `ARI × assigned-in-both fraction`) gets an exploratory fitted-null tail fraction `(1 + #null ≥ observed)/(1 + B)`. The test is decisional only for single-row, declared-independent units; otherwise, and for every marginal tail and the joint dominance count, the comparison is descriptive. Limitations are declared.
- `clustering.partition_assessment`: published criteria and thresholds (declared, not validated); final naming in the third-review item below. All findings have confidence `unknown`; none states a firm number of clusters.
- Fixes from the first 2026-10-13 review:
  - (P0) `reference_group` and `unknown` independence units no longer fall back to independent rows. Reference groups come from identities over all targets (`MISSING_REFERENCE_GROUP`; `AMBIGUOUS_REFERENCE_GROUP` was later removed, see the final1 fixes), and `unknown` is labelled a descriptive sensitivity (`independent_unit_resampling = false`). The reason `FEWER_THAN_FIVE_INDEPENDENT_UNITS` becomes `FEWER_THAN_FIVE_RESAMPLING_UNITS`; the denominator `n_resampling_units` is always reported, and `n_independent_units` only for declared units.
  - (P0) Stability publishes per-subsample intersection and assigned-in-both sizes with each ARI. `compared_fraction` is replaced by explicit fractions of eligible samples and of the intersection, summarized over the ARI-evaluable subsamples.
  - (P0) Score matrices are rounded to a `2^(e−24)` binary grid before HDBSCAN, so native and WASM partitions agree on the tie-heavy review case. A unit test pins the one-ulp midpoint behaviour.
  - (P1) Subsampling plans come from Methods PCG64 (`default_rng(seed).permutation(U)`) with a documented seed derivation, replacing the Rust SplitMix64 shuffle; the 50 unit plans are published.
- Fixes from the second review: the null no longer decides for grouped units; the null compares the same frozen-projection protocol on both sides instead of refits from `p` bands against `d` simulated components; the verdict uses one pre-specified scalar statistic instead of a three-axis joint tail.
- Third review: the null comparison is renamed an exploratory fitted-null tail (`fitted_null_tail.tail_fraction`, resolution 0.01, `type_i_error_control = none_demonstrated`) because the Gaussian is fitted on the same data; the qualification path (parametric bootstrap re-estimating PCA and Gaussian per replicate) is declared. Verdicts become `compatible_with_fitted_gaussian` and `stable_candidate_versus_fitted_gaussian` (rule `clustering_assessment.v3`; findings `continuous_structure.v3`, `stable_candidate_partition.v2`, `uncertain_partition.v3`). The partition parameters state the cross-host parity limit at grid midpoints. Robustness: scale-equivariance test of the score grid, overflow-free eigenvalue mean for the ridge, engine-level magnitude sweep.
- Requires the Methods assignment fix with exact-sum duals (no global centring); the matching parameters state the exact optimum.
- Rules 13/15 numerical domain (spread `<= 2^32`): a Methods refusal outside the supported domain becomes the reason `NUMERICAL_DOMAIN_EXCEEDED` (native adapter and WASM bridge), and clustering metrics publish `numerical_domain`. The adapters' assignment work limit follows Methods (`rows*cols*min <= 1e8`).
- Full-chain golden `crates/nirs4all-preflight/tests/fixtures/clustering_v3_golden.json` (generator `scripts/generate_clustering_golden.py`, NumPy 2.4.6, SciPy 1.18.1, scikit-learn 1.9.1, seven datasets including grouped units and `p > 10`), checked by the native and WASM tests.
- Native, canonical and supervised structures are not compared yet: only the canonical view is clustered and no supervised latent space exists.

### Metadata associations

- Metadata–target associations become available but unqualified (`metadata_association_tests`). New metrics: `association.metadata_target` (eta² or Cramér V, ANOVA F or χ², per-level Y coverage), `association.metadata_target_test` (permutation p-value, Holm-adjusted p-value and a versioned `PermutationPlan`), and `association.metadata_target_family` (Holm family). The new input option `exchangeable_units` declares unit exchangeability; without it, tests are `not_identifiable`. Requires Methods ABI 2.19. The example `examples/metadata_association.json` exercises the protocol.
Requires Methods ABI 2.20 (`n4m_stats_correlation_test`, `n4m_stats_bh_adjust`, `n4m_stats_factor_association_exact`, `n4m_stats_correlation_exact`); the native and WASM providers refuse older libraries (`METHODS_ABI_2_20_REQUIRED`). All capabilities stay exploratory and unqualified.
- Typed metadata in the input contract (schema version 1, optional fields only): `metadata.columns` (`name`, `kind` categorical/continuous, `unit`) and `metadata.values` (`sample_id` → column → JSON string level or JSON number, `null` = missing), validated at the boundary (`INVALID_METADATA_COLUMN`, `UNKNOWN_METADATA_COLUMN`, `METADATA_TYPE_MISMATCH`, `INVALID_METADATA_VALUE`, `UNKNOWN_SAMPLE`; warnings `UNKNOWN_METADATA_UNIT`, `METADATA_VARIES_WITHIN_INDEPENDENCE_UNIT`). Accessors `QualificationInput::metadata_factors()` and `metadata_value()` expose instrument, campaign and declared columns; `independence_components()` exposes the identity components.
- `metadata_association_tests` covers continuous metadata: Spearman's rho with Pearson's r descriptive against continuous targets, eta²/F of the metadata across classes of categorical targets, with the same permutation machinery and Holm family. New parameters `metadata_kind`, `metadata_origin`, `metadata_unit`, `association_type`; new reason codes `CONSTANT_METADATA_VALUE` and `SATURATED_DESIGN`.
- Exploratory Benjamini–Hochberg view (`p_value_bh_exploratory`, family `exploratory_secondary`), never used for findings.
- Review fixes: units are built from every identity and reference link before exclusions, so the order of references no longer changes the units; retained-test Y is no longer inspected by validation (the report is invariant to it); `options.seed` accepts a canonical decimal string (and is serialized as one), the WASM wrapper converts bigint seeds and refuses unsafe numbers; the permutation plan separates the Monte Carlo step, the combinatorial bound and the exact minimal p-value of enumerated spaces (`monte_carlo_step`, `n_enumerated_arrangements`, `exact_minimum_p_value`, `resolution_basis`); structural non-identifiability is reported before `SINGLE_METADATA_LEVEL`; executed permutations are kept when Holm is unavailable (`multiplicity_available = false`, family `holm_available`). Methods fixes the translation instability of eta²/F.
- Second review fixes: retained-test `value`/`category` are dropped unread at parse time whatever their JSON type (invariance tested through the CLI, the C ABI and WASM); partition leakage is checked on whole linked components (identity links, declared independence groups, reference groups, prediction rows as bridges); Methods refuses oversized categorical association tables before allocation.
- Third review fixes: retained-test target content is kept as unparsed JSON text (`RawValue`), so tokens such as `1e400` are never decoded (textual fixtures through the CLI, the C ABI and the new WASM `analyzeJson`/`validateJson`); identity components and local-contrast groups use structured keys (`IdentityKey`), removing false `REFERENCE_LEAKAGE` from identifiers containing separators; association metrics declare their `numerical_domain`, with CPU and WASM magnitude sweeps from 2^-1060 to 2^1000 and translations by 1e300.
- Supported numerical domain (rule 13): Methods refusals of inputs outside [2^-256, 2^256] with a per-array spread above 2^32 (rule 15) are reported as `unsupported` with reason `NUMERICAL_DOMAIN_EXCEEDED` (native and WASM providers), and every association metric publishes the domain in `numerical_domain` (Holm/BH p-values have no spread limit; nonzero p must be normal).
- `examples/metadata_association.json` declares `site` and `temperature` (degC).

### Confounding

- Confounding becomes available but unqualified (PF-06 first half, exploratory). Requires Methods ABI 2.20 (`n4m_stats_permanova`, `n4m_stats_permdisp`). On the canonical PCA scores of `structure.*`, aggregated per independence unit, it reports `confounding.design` (levels, crossings, nominal and identifiable df given the other factors, aliasing), `confounding.variance_partition` (marginal, unique and all-cell R², never summed), `confounding.dispersion` (PERMDISP), and permutation tests `confounding.permanova_marginal_test` (free), `confounding.permanova_conditional_test` (within the other factors' cells) and `confounding.permdisp_test` with `permutation_plan.v1` and per-source Holm families; draws count `F_perm >= F_obs − sqrt(eps)` as vegan. Units are the shared `independence_components`, projected onto the structure rows; factors come from `metadata_factors()`. Aliased factors are `not_identifiable` (`FACTOR_ALIASED_WITH_OTHER_FACTORS`); unit `reference_group` without a resolved reference group is `not_identifiable` (`REFERENCE_GROUP_UNRESOLVED`). New findings: `confounding.aliased_factors.v1`, `confounding.marginal_structure.v1`, `confounding.conditional_structure.v1`, `confounding.dispersion_heterogeneity.v1`, all with confidence `unknown`. The permutation plan gains the `within_blocks` restriction; seed derivation is shared through `derive_seed`. Example: `examples/confounding.json`.
- `confounding.permanova_freedman_lane_test`: partial PERMANOVA of each factor given the additive main effects of the other factors, by Freedman–Lane permutation of the reduced-model residuals (Methods `n4m_stats_permanova_freedman_lane`), next to the within-cells test whose null also excludes interactions. The plan carries `reduced_model`; saturated reduced models (`REDUCED_MODEL_SATURATED`), aliased factors and designs without residual df (`SATURATED_DESIGN`, also for the other PERMANOVA tests) are `not_identifiable`. New finding `confounding.main_effect_structure.v1`. The within-cells plan no longer fills `reduced_model`.
- Confounding robustness: the design separates `aliased_with_other_factor_cells` (relative to the cells of the other factors, interactions included) from `identifiable_under_additive_model`; a factor aliased only by cells gives the info finding `confounding.aliased_with_other_cells.v1`, and `confounding.aliased_factors.v1` now means neither model separates it. Unit coordinates are running means. Metrics carry `numerical_domain`; Methods kernels compute explicit residual sums of squares, choose scales from centred variation and fail explicitly on unrepresentable values. Requires the Methods robustness commit.
- Confounding numerical publication and aliasing states: the variance partition and dispersion metrics carry `ss_binary_exponent` / `distance_binary_exponent` (value × 2^exponent; 0 when normal doubles), so a positive sum of squares below the double range is never published as 0 (Methods 2.20 exponent outputs). Additive identifiability is reported in three states; when Freedman–Lane is unavailable the design keeps `additive_identifiability_reason_code` and the finding reports only the cell aliasing.
- Confounding supported numerical domain (rule 13): the Methods PERMANOVA, Freedman–Lane and PERMDISP kernels refuse unit coordinates outside D (nonzero |x| in [2^-256, 2^256], max/min nonzero |x| <= 2^32 since rule 15); the refusal is reported as `unsupported` with `NUMERICAL_DOMAIN_EXCEEDED` through the shared `ProviderError::from_methods_error` (native context message, WASM `N4mError` status and message forwarded in the structured callback reply). `numerical_domain` is now the structured object shared with the association metrics. Native and WASM tests cover both sides of D.
- Confounding convergence policy (rule 15): the supported domain spread is now 2^32 (`N4M_DOMAIN_MAX_SPREAD_LOG2`, also for the association metrics; Holm p-values keep only the magnitude bounds), so the former 2^60 offset-stratum and 2^64 dyadic cases are refused while a 2^31 offset stratum gives the rational SS_A = 2, SS_res = 3, F = 10/3. A pseudo-F (or dispersion F) is undefined only for an exactly zero residual SS; otherwise it is published with its resolution (`numerically_unresolved`, `residual_ss_resolution_ratio`: the Methods error estimate of the residual SS over it) in the variance partition (`pseudo_f_*_resolution`), the dispersion metric (`anova_f_resolution`) and every test value (`statistic_resolution`). The Freedman–Lane partial R² uses SS_term + SS_residual of one projection (24- and 32-row dyadic references R² = 0.5, F = 21 and 29).
- Confounding Holm failure: when the permutations succeed but Holm is unavailable, each test keeps its execution record (`executed`, `n_permutations_executed`, raw `p_value`, `n_at_least_observed`) and reports `multiplicity_available = false` with `multiplicity_reason_code`, `p_value_holm` and `rejects_null_at_family_alpha` null and no finding; the family metric carries `holm_available` and `holm_reason_code` (same pattern as the association block).

### Domain shift

- Domain shift becomes available but unqualified (`domain_shift`, protocol `domain_shift.v2`, PF-06 second half). New metrics: `domain_shift.design`, `domain_shift.distribution_distance`, `domain_shift.center_shift`, `domain_shift.dispersion`, `domain_shift.coverage`, `domain_shift.target_change`, `domain_shift.energy_test` (with a `PermutationPlan`) and `domain_shift.test_family`; the estimand is the distribution of independence-unit mean spectra, with compositions published and the test refused for unequal unit compositions. Findings: `domain_shift.detected.v1`, `domain_shift.aliased_domains.v1`, `domain_shift.external_domain_audit.v1`, all with confidence `unknown`. New optional input `options.domain_shift` (`external_domain_audit`, `intended_use.new_levels` / `seen_levels`, categorical factors only) and blocking validation code `INVALID_INTENDED_USE`. Retained-test X is read only under the declared audit, which refuses components spanning partitions and sources without development units; retained-test Y is never read. Inputs outside the supported numerical domain (nonzero |x| in [2^-256, 2^256], spread ≤ 2^32) give `unsupported` metrics with `NUMERICAL_DOMAIN_EXCEEDED`. Energies carry conservative rounding estimates; the energy test p-value follows the declared relative tie rule, with undecidable draws and a conservative p-value published apart; coverage counts separate units beyond a limit by more than a conservative tolerance from units within it (never certified). Requires Methods ABI 2.20 (`n4m_stats_energy_distance`, `n4m_stats_pca_monitor`). The example `examples/domain_shift.json` exercises the protocol.

### Repeatability uncertainty

- `repeatability_uncertainty` (PF-10) changes from `PROTOCOL_NOT_IMPLEMENTED` to available but unqualified (exploratory). It requires Methods ABI 2.20 (`n4m_stats_variance_components_reml`, `n4m_stats_variance_components_intervals`); the native and WASM providers now require ABI 2.20 and expose `methods.variance_components`.
- New metrics per technical context:
  - `measurement.repeat_counts`: r_i dispersion and histogram.
  - `measurement.icc_1_reml`: REML ICC(1) for unbalanced designs, singletons included. It carries s2_between, s2_within, the REML log-likelihood and band status, with the boundaries s2_between = 0 / s2_within = 0 and non-convergence flagged and counted.
  - `measurement.repeatability_sd_ci_chi_square`: exact chi-square interval of the within-group SD.
  - `measurement.icc_1_1_ci_exact_f`: Searle exact F interval of the balanced ICC(1,1).
  - `measurement.repeatability_sd_ci_cluster_bootstrap` and `measurement.icc_1_reml_ci_cluster_bootstrap`: percentile intervals with a versioned `bootstrap_plan`, 999 replicates over the declared independence unit, NumPy-parity PCG64 draws and a derived seed.
- Reason codes: `FEWER_THAN_20_RESAMPLING_UNITS`, `BOOTSTRAP_WORK_BUDGET_EXCEEDED`, `BOOTSTRAP_REPLICATES_NOT_ESTIMABLE`, `NO_BAND_WITH_ESTIMABLE_REML`, `NO_BAND_WITH_WITHIN_GROUP_DF`, `NO_BALANCED_BAND`, `REPEAT_COUNTS_ALREADY_EQUAL`, `ZERO_BALANCED_TOTAL_VARIANCE` and `VARIANCE_COMPONENTS_PROVIDER_NOT_CONFIGURED`. `INDEPENDENCE_UNIT_UNKNOWN` and `MISSING_INDEPENDENCE_GROUP` are reused.
- New structure metric `structure.balanced_repeat_sensitivity`: the canonical PCA structure versus a seeded subsample of every aggregated sample to r* = min r_i acquisitions. No sample is removed.
- No new input option. The independence unit (`options.independence_unit`) and the root seed (`options.seed`) drive the new intervals. The example `examples/repeatability_uncertainty.json` exercises the protocol.
- Review b9 fixes:
  - REML keeps the global maximum of the restricted likelihood (multimodal witness).
  - The Searle F interval needs one independence component per physical group in the band (`GROUPS_SHARE_INDEPENDENCE_UNIT`).
  - A `reference_group` unit needs reference identities (`MISSING_REFERENCE_GROUP`).
  - Units are counted per band after masks, with separate within-df counts for the SD.
  - Variances use exponent-managed scaling instead of overflowing.
  - Non-convergence and numerical failures are `error` with per-band `band_reason`, never insufficient data or a missing capability.
  - The measured bootstrap coverage is documented; the intervals stay exploratory.
  - Bootstrap plans move to `bootstrap_plan.v2`.
- Lead rules 13 and 15: Methods refuses inputs outside the supported domain (nonzero |x| in [2^-256, 2^256], spread <= 2^32 over values and over pairwise differences, measured on sorted raw values). The five repeatability metrics are then `unsupported` with `NUMERICAL_DOMAIN_EXCEEDED` and publish `numerical_domain`, through the shared `METHODS_DOMAIN_MESSAGE` mapping (native and WASM). The band status 6 and the interval status are removed, since every variance is representable inside the domain. The balanced-repeat sensitivity applies the magnitude and spread bounds per band, and its means use a Neumaier compensated sum (review b9fix: the former residual-mean correction gave 0 instead of 1/3 for [2^60, 1, −2^60]). The REML grid limitation is documented with a polynomial degree bound (4K-3 stationary points for K distinct group sizes; balanced designs are unimodal), and the estimator label says that only the candidates detected by the grid are refined. A balanced band with no variation gives the exact F interval `undefined` / `ZERO_TOTAL_VARIANCE` instead of `UNBALANCED_BAND`; insufficient bands give `INSUFFICIENT_GROUPS_OR_REPEATS`.

### Validation probe

- Grouped validation probe (`validation_probe.v1`, PF-04, exploratory, unqualified). Nested grouped selection runs in DAG-ML (`dag_ml_core::execute_nested_selection`, dag-ml 0.3.42). PLS/PCR come from Methods through DAG-ML controllers: native role controllers on CPU, and `N4mWasmRegressionController` in the browser through dag-ml-wasm `execute_nested_selection_json`.
  - Preflight owns the population, the shared `independence_components`, the plan (outer `min(5, G)`, inner `min(3, outer − 1)`, and a grid bounded by bands, numerical rank and the smallest inner training pool), the fit budget, the refusals before any fit, and the statuses and findings.
  - Preflight re-verifies every returned fold, selection (minimum inner RMSE, ties to fewer components), fold-ID uniqueness, fit count and score, and refuses contradictions with `PROVIDER_*` reasons.
  - Methods kernels compute repeat aggregation (`n4m_stats_group_means`), fold-train means (`summary`) and every published score (`n4m_stats_regression_scores`). Domains stay structured `(instrument, campaign)` pairs.
  - DAG-ML errors keep their taxonomy code, are reported as `error`, and carry the fold and candidate in `provider_error_detail` (new optional `ProviderError::detail`).
  - Methods refusals outside the declared domain are `unsupported` with `NUMERICAL_DOMAIN_EXCEEDED` (`METHODS_DOMAIN_MESSAGE`).
- New API and options:
  - `ValidationProvider` (`ProbeRequest`, `ProbeResult`, `UnavailableValidationProvider`), `analyze_with_validation`, `capabilities_with_validation`;
  - `dagml::{nested_probe, probe_result, DagMlValidationProvider}`;
  - `MethodsProvider::group_means` and `MethodsProvider::regression_scores`, with capabilities `methods.group_means` and `methods.regression_scores`;
  - option `options.validation_probe` (`enabled`, `estimators`, `max_fits`).
- Metrics: `probe.plan`, `probe.folds`, `probe.oof_predictions`, `probe.rmse`, `probe.mae`, `probe.r2_oof`, `probe.skill_vs_train_mean`, `probe.train_mean_rmse`, `probe.train_mean_mae` and `probe.domain_scores`, all with `numerical_domain`. Finding: `probe.no_skill_over_train_mean.v1`.
- Capabilities: `validation_probe`, which requires a validation provider and the four Methods kernels and is no longer `PROTOCOL_NOT_IMPLEMENTED`; `validation.nested_grouped_probe`; and `validation_probe.classification`, unavailable with `CLASSIFICATION_PROBE_NOT_QUALIFIED`.
- The CLI (`--methods-library`), the C ABI and Python run the probe with `DagMlValidationProvider`. The npm package depends on `dag-ml-wasm` and accepts `dagMlWasmModule`.
- Review follow-up:
  - Selection metrics come from Methods through the DAG-ML metrics provider (native) or a JS callback (browser).
  - R² and skill beyond the double range are published as `{significand, exponent}` (`RegressionScores::r2_exponent`).
  - `independence_unit = reference_group` requires a resolved reference group per component (`REFERENCE_GROUP_UNRESOLVED`).
  - CPU and WASM parity with the scikit-learn golden covers RMSE, MAE, R², skill, baseline RMSE and per-domain RMSE and baseline RMSE, with a strictly relative tolerance.
  - The analytic out-of-range R² case (`y_true = [2^-255, 2^-254]`, `y_pred = [2^256, 2^256]`, R² = -0.5 · 2^1025) is tested through the CPU provider and the Methods WASM kernel. It needs Methods with the four-double `n4m_stats_regression_scores` (Methods 1.3.7 or later; CI builds the `v1.3.8` tag commit).
- Example: `examples/validation_probe.json`.

### Integrated-batch review fixes (final1)

- (P0) Local contrast: the excluded neighbour groups are the shared identity components (`independence_components` of all samples for the target, built before any exclusion, then projected on the eligible references). They previously came from the selected references only, without `individual_id`, without links through excluded samples and with the reference group of the first exact reference only. Eligibility uses the shared exact development references. Twelve objects, four per individual, spectra `10 g + j/10`, target `g`: the contrast is 0.3125 (it was 1.0). New denominator `n_independent_components` and parameter `excluded_neighbor_unit = shared_independence_components`; a test checks that the local contrast and the probe group the same samples.
- (P0) Clustering: resampling units are the shared identity components projected on the geometry, instead of a union-find over the geometry rows. A and B eligible, C absent from the source with A's physical sample and B's individual: 12 rows now give 11 units, and the Gaussian null is no longer decisional (`MULTI_ROW_RESAMPLING_UNITS`). Unit counts, subsample plans and null eligibility follow. A row carrying several reference groups now links them, so the reason `AMBIGUOUS_REFERENCE_GROUP` is removed; `MISSING_REFERENCE_GROUP` applies to a row without any `reference_group_id`. Associations, repeatability, confounding, domain shift and the probe already used the shared components; the quasi-duplicate and reference-conflict searches only skip pairs of one physical sample, by design.
- (P0) WASM bridge: a failed nested selection referenced undefined `DOMAIN_MESSAGE` and `NUMERICAL_DOMAIN_EXCEEDED`, so every DAG-ML failure became `internal`/`METHODS_CALLBACK_FAILED`. The worker now forwards the DAG-ML message and the first error of the metrics callback, and Rust maps them with `dagml::nested_selection_failure`, shared with the CPU provider: a Methods domain refusal (from the metrics callback, or reported by a controller) is `unsupported`/`NUMERICAL_DOMAIN_EXCEEDED` with the DAG-ML message as detail, and any other failure stays a provider error with its detail. On CPU, a controller domain refusal is now also `NUMERICAL_DOMAIN_EXCEEDED` instead of `DAG_ML_<CODE>`. New WASM tests (`tests/nested-selection-errors.test.mjs`, dag-ml-wasm replaced by a failing stand-in with `--experimental-test-module-mocks`, real Methods and engine) and a CPU test of the shared mapping.
- (P2) `REUSE_METHODS.md`: only the PCA shapes that Methods 1.3.6 or its intermediate estimate accepted remain accepted; every request must also satisfy the work and memory bounds (1000 × 1000 with k = 10 is refused).

## 0.1.0-alpha.1 — 2026-10-13

First executable exploratory release. Rust input/report contracts, identity checks, CLI, C ABI, thin Python and WASM bindings, reusable Methods diagnostics and shared UI qualification components. The GitHub Pages demo runs the real engines in a worker. JSON/HTML exports retain context, availability and synthetic origin. This release does not close the V1 roadmap or claim R/MATLAB qualification.

## npm binding 0.1.0-alpha.2 — 2026-10-13

Correct the npm archive to include generated WASM assets. The generated wasm-pack ignore file previously excluded them. Packaging now verifies the required files and overrides that ignore rule; a fresh isolated installation runs the actual engines. Rust engine/protocol/crate versions remain 0.1.0-alpha.1.
