# Preflight 0.4.0 qualification

30 December 2026. The profile remains exploratory. Local outlier factors
can change for tied distances, including identical spectra. The probe now
uses Core to run Methods controllers with DAG-ML 0.13. The existing
scikit-learn comparisons still apply.

## Local checks on Linux x86-64

The native checks used Methods 1.11.0 with ABI 2.32.0. The WASM builds
used the public packages for Methods 1.11.0, Core 0.11.0 and DAG-ML 0.13.0.
The Python checks installed the locally built wheel with the published
Methods package in a clean Python 3.11 environment.

| Command | Result |
| --- | --- |
| `cargo fmt --all --check` and `cargo clippy --locked --workspace --all-targets -- -D warnings` | Passed |
| `cargo test --workspace --locked` with `N4M_LIBRARY_PATH` set | 216 passed, none ignored |
| `cargo run --locked -p nirs4all-preflight-cli -- validate examples/first_run.json` | Valid |
| `cargo build --locked --release -p nirs4all-preflight-capi -p nirs4all-preflight-cli` | Passed |
| `uv build --wheel` with the staged C library, then `python -m pytest -q bindings/python/tests/test_binding.py` against the installed package | 4 passed |
| In `bindings/wasm`, `npm ci`, `npm run build:native` and `npm test` | 41 passed |
| In `demo`, `npm ci`, `npm test` and `npm run build` | 394 passed, optional noise benchmark checked separately |
| In `demo`, `npx vitest run src/nirs4all-data.test.ts` with the public data checkout | 5 passed |
| In `demo`, `npm run test:browser` and `node scripts/review-smoke.mjs` against the preview build | Both passed in Chrome |

## Noise reference

The initial `NOISE_BENCHMARK=check npx vitest run scripts/noise-benchmark.test.ts`
reported an outdated engine and Methods version. The estimator and all
18 rows matched. A second computation with `NOISE_BENCHMARK=write`
updated the date and versions. All recorded sample counts, axes and
signal-to-noise summaries were unchanged at the precision of the fixture.
