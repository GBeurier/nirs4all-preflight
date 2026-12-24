# nirs4all-preflight

Portable qualification of NIRS datasets before training. Rust owns the protocols and input/report contracts; reusable numerical diagnostics live in [nirs4all-methods](https://github.com/GBeurier/nirs4all-methods), and shared presentation components in [nirs4all-ui](https://github.com/GBeurier/nirs4all-ui).

The optional `options.intrinsic_qc` profile adds native RMS/SAM and affine
reference signatures, declared-axis events, explicit sensor-bound clipping,
second-difference noise proxies and optional true LOF. Its
[protocol mapping and conformance fixtures](docs/intrinsic-protocols.md) document
the differences from historical Datasets calculations. Shared assessment and
findings exports retain parameter-specific identities; an observation or
signature never becomes validated causal confidence.

**nirs4all-preflight 0.3.0 (engine, crates and npm binding), exploratory profile.** Version 0.3.0 adopts corrected Methods 1.5 wide PCA scores and the DAG-ML 0.5 series; this is a numeric minor release because existing scores and downstream reports can change. This release computes integrity and linked-identity checks, exact and declared-tolerance quasi-duplicate suspicions including development/test overlap, spectral duplicates with incompatible references, a smoothing-residual noise proxy, an SNV sensitivity view, per-band technical repeatability with REML ICC and exact or cluster-bootstrap intervals, centered PCA with full variance moments and its resolution bound, target distributions, metadata–target associations with group-level permutation tests and Holm adjustment, an exploratory HDBSCAN partition with subsample stability, cluster matching and a fitted Gaussian null, PERMANOVA/PERMDISP confounding diagnostics, domain-shift distances, tests and PCA monitoring, a grouped PLS/PCR validation probe, and group-excluding local descriptive contrasts. It produces JSON and accessible HTML, with explicit availability, population, denominator, context and provenance. Synthetic data are labelled in the exported artifact. It has no global qualification score.

[Browser demo](https://gbeurier.github.io/nirs4all-preflight/) · [npm binding](https://www.npmjs.com/package/@nirs4all/preflight) · [Scientific and integration specification](docs/SPECIFICATION.md)

[Optional assessment/findings adapter](docs/assessment-contract.md) documents the
local additive schema-1 exports for Datasets, Domains and Quality. The Rust/CLI
adapter preserves original reports, source/population/view identities, explicit
unavailability and qualitative-confidence limits without recomputing diagnostics.

```sh
cargo install nirs4all-preflight-cli --version 0.3.0
n4pf validate dataset.json
n4pf analyze dataset.json --methods-library /path/to/libn4m.so.2 --html report.html
```

The engine input is a canonical JSON dataset assembled by its host. The browser demo accepts dataset files through nirs4all-io and nirs4all-formats, uses the shared nirs4all-ui Dataset Builder for column mapping, and keeps imported datasets in a local browser library for reuse. See [first_run.json](examples/first_run.json). Vendor decoding and dataset assembly remain in Formats and IO; this package adds neither parsers nor implicit joins. Without a Methods provider, the report explicitly marks dependent diagnostics unavailable. Native Methods ABI 2.20 or later is required; spike and jump events need Methods 1.4.1 or newer (`diagnostics.spectral_population_events_qc`), and corrected wide PCA scores need Methods 1.5.0 or newer. Explicit native-library overrides retain the selected backend version in the report.

```js
import { createQualificationRuntime } from '@nirs4all/preflight';
const runtime = await createQualificationRuntime();
const report = runtime.analyze(dataset);
```

Run the browser runtime in a worker to support cancellation by worker termination. The demo processes files locally and uses the same Rust protocols and Methods kernels as the native binding.

Python's thin C ABI facade and a Linux x86_64 wheel are provided under [bindings/python](bindings/python); use `analyze`, `validate` and `report_html`. The release wheel is tested from an isolated Python installation. The [C header](include/nirs4all_preflight.h) describes buffer ownership and versioning.

The release has **not** completed the V1 roadmap. Every engine capability (noise proxy, SNV sensitivity, quasi-duplicates, duplicate-reference conflicts, metadata associations, clustering, confounding, domain shift, repeatability uncertainty and the validation probe) is available but unqualified: defaults and thresholds are declared, not calibrated, and every finding has confidence `unknown`. Clustering never states a firm number of clusters; its Gaussian null is fitted on the same data and is a descriptive tail, not a test. By default the clustering stability resamples the frozen canonical PCA scores (`clustering.v4`), and the domain-shift energy tests and T²/Q monitor work in the leading PCA space (up to 50 components) of the development units, fitted without labels; the retained-test audit stays on the complete spectra. `options.clustering.subsample_refit`, `options.domain_shift.energy_on_spectra` and `options.domain_shift.monitor_on_spectra` restore the heavier computations (a PCA refit per subsample, energies and monitor on every band). Association, confounding and domain-shift tests require declared exchangeable units; confounding does not test interactions, nested or random factors; the domain-shift recommendations follow the declared intended use. The repeatability bootstrap intervals are not coverage-calibrated (measured 0.86–0.94 at 95 % nominal). The grouped PLS/PCR validation probe is exploratory, regression only (classification is not qualified); it runs through DAG-ML nested selection on CPU (`n4pf --methods-library`, C ABI, Python) and in the browser (dag-ml-wasm), with the Methods controllers of nirs4all Core 0.11, and requires dag-ml 0.13. Every Methods kernel declares a supported numerical domain (lead rules 13–15): inputs outside it are refused as `unsupported` with `NUMERICAL_DOMAIN_EXCEEDED`, and PCA components below Methods' resolution are labelled unresolved and dropped before downstream use. Partial cancellation snapshots, R and MATLAB qualification, and full multi-platform scientific validation remain unavailable. The report lists these limits and retains `profile_status: exploratory`.

The selected release cohort uses dag-ml 0.13.0 (`dag-ml-core`, `dag-ml-wasm`), nirs4all Core 0.11.0 (`nirs4all`, Rust and npm) and Methods 1.11.0 (`@nirs4all/methods`, native library ABI 2.32), selected by the lockfiles; the manifests declare `dag-ml-core = "0.13"`, `nirs4all = "0.11"`, `nirs4all-methods>=1.11,<1.12`, `~1.11.0`, `^0.13.0` and `^0.11.0`, following the ecosystem [version-constraint contract](https://github.com/GBeurier/nirs4all-ecosystem/blob/main/docs/contracts/release/VERSION_CONSTRAINTS.md) (one tested minor series, `>=X.Y[.Z],<X.(Y+1)`). The native library is accepted by the Methods ABI check, not by its package version. Development: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`. Set `N4M_LIBRARY_PATH` for the analytic test against the real Methods ABI. Browser binding: `npm ci --prefix bindings/wasm`, `npm run build:native --prefix bindings/wasm`, `npm test --prefix bindings/wasm`. Demo: `npm ci --prefix demo`, `npm test --prefix demo`, `npm run build --prefix demo`.

[Reuse audits and implementation review](docs/implementation/) document the ownership checks, actual execution evidence and unresolved limits. Historical design documents, [roadmap](docs/ROADMAP.md), [summary](docs/SYNTHESE.md), [decisions](docs/DECISIONS_REVUES.md), original DOCX files and earlier reviews are preserved as the design record; their initial “not implemented” statements describe the documentary phase.

Licensing: CECILL-2.1 OR AGPL-3.0-or-later for this project's source; dependencies retain their own terms. See [LICENSING.md](LICENSING.md) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The browser demo ships the selected Methods runtime's unchanged [license notices](demo/public/legal/methods/THIRD_PARTY_LICENSES.md) and their source/archive/hash receipt; refresh these together with the Methods cohort.
