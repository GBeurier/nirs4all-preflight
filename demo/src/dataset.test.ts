import * as ioOwner from "../vendor/io-browser-owner/nirs4all_io_wasm.js";
import { readFileSync as readIoBytes } from "node:fs";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { buildExportConfig } from "nirs4all-ui/datasetBuilder";
import { assembleDraft, importFiles, prepareDataset, type FormatsRuntime, type IoRuntime } from "./dataset-io";
import { toEngineInput } from "./dataset";
import { parseCanonicalInput } from "./input";

const require = createRequire(import.meta.url);
// Exercise the browser-owner IO build and installed Formats binary.
ioOwner.initSync({ module: readIoBytes(new URL("../vendor/io-browser-owner/nirs4all_io_wasm_bg.wasm", import.meta.url)) });
const io: IoRuntime = ioOwner;
const formats = require("@nirs4all/formats-wasm") as FormatsRuntime;
const file = (name: string, text: string) => ({ name, bytes: new TextEncoder().encode(text) });
const assemble = (files: ReturnType<typeof file>[]) => {
  const draft = prepareDataset(files, io, formats);
  return assembleDraft(draft, buildExportConfig("test", draft.sources), draft.sources, io);
};

describe("native dataset import → shared builder → preflight", () => {
  it("loads a combined CSV with physical identities, targets and metadata", () => {
    const input = assemble([file("combined.csv", "sample_id;1000;1100;1200;protein;instrument\ns1;0.1;0.2;0.3;11;A\ns2;0.4;0.5;0.6;12;B")]);
    expect(input.samples.map((s) => [s.physical_sample_id, s.instrument])).toEqual([["s1", "A"], ["s2", "B"]]);
    expect(input.sources[0]?.axis).toEqual([1000, 1100, 1200]);
    expect(input.sources[0]?.x).toHaveLength(2);
    expect(input.targets[0]?.values.map((v) => v.value)).toEqual([11, 12]);
    expect(input.options.independence_unit).toBe("unknown");
    expect(parseCanonicalInput(JSON.stringify(input)).ok).toBe(true);
  });

  it("loads separate X/Y train and test tables without exposing test as development", () => {
    const input = assemble([
      file("Xtrain.csv", "1000,1100,1200\n0.1,0.2,0.3\n0.4,0.5,0.6"), file("Ytrain.csv", "protein\n11\n12"),
      file("Xtest.csv", "1000,1100,1200\n0.7,0.8,0.9"), file("Ytest.csv", "protein\n13"),
    ]);
    expect(input.samples.filter((s) => s.partition === "development")).toHaveLength(2);
    expect(input.samples.filter((s) => s.partition === "retained_test")).toHaveLength(1);
    expect(input.sources[0]?.x).toHaveLength(3);
    expect(input.targets[0]?.values.map((v) => v.value).sort()).toEqual([11, 12, 13]);
  });

  it("preserves missing spectral cells instead of imputing them", () => {
    const input = assemble([file("combined.csv", "sample_id;1000;1100;1200;protein\ns1;0.1;;0.3;11\ns2;0.4;0.5;0.6;12")]);
    expect(input.sources[0]?.x[0]).toEqual([expect.closeTo(.1), null, expect.closeTo(.3)]);
    expect(input.samples).toHaveLength(2);
  });

  it("imports CSVs with mixed-case NaN tokens in spectra and references", () => {
    const csv = file("combined.csv", "sample_id;1000;1100;1200;protein\ns1;0.1;NAN;0.3;11.1\ns2;0.4;0.5;0.6;nAn\ns3;0.7;0.8;0.9;13.2");
    const { input } = importFiles([csv], csv.name, io, formats);
    expect(input.sources[0]?.x[0]).toEqual([expect.closeTo(.1), null, expect.closeTo(.3)]);
    expect(input.samples).toHaveLength(3);
    expect(input.targets[0]?.values).toHaveLength(2);
  });

  it("applies shared builder column edits through IO", () => {
    const draft = prepareDataset([file("combined.csv", "sample_id;1000;1100;1200;protein\ns1;0.1;0.2;0.3;11\ns2;0.4;0.5;0.6;12")], io, formats);
    const sources = draft.sources.map((s) => ({ ...s, columns: s.columns.map((c) => c.name === "protein" ? { ...c, assignedRole: "metadata" as const } : c) }));
    const input = assembleDraft(draft, buildExportConfig("edited", sources), sources, io);
    expect(input.targets).toHaveLength(0);
    expect(input.sources[0]?.axis).toEqual([1000, 1100, 1200]);
  });

  it("keeps all repetitions without declaring their technical type", () => {
    const input = assemble([file("combined.csv", "sample_id;1000;1100;1200;protein\ns1;0.1;0.2;0.3;11\ns1;0.4;0.5;0.6;11")]);
    expect(input.samples).toHaveLength(1);
    expect(input.sources[0]?.sample_ids[0]).toBe(input.sources[0]?.sample_ids[1]);
    expect(new Set(input.sources[0]?.observation_ids).size).toBe(2);
    expect(input.sources[0]?.repetition_types).toEqual(["unknown", "unknown"]);
  });

  it("maps categorical targets with their native labels", () => {
    const input = assemble([file("combined.csv", "sample_id;1000;1100;1200;class\ns1;0.1;0.2;0.3;apple\ns2;0.4;0.5;0.6;pear")]);
    expect(input.targets[0]?.kind).toBe("categorical");
    expect(input.targets[0]?.values.map((v) => v.category)).toEqual(["apple", "pear"]);
  });

  it("decodes JCAMP spectra through Formats before IO assembly", () => {
    const input = assemble([file("spectrum.jdx", "##TITLE=Test\n##JCAMP-DX=5.00\n##DATA TYPE=INFRARED SPECTRUM\n##XUNITS=NANOMETERS\n##YUNITS=ABSORBANCE\n##FIRSTX=1000\n##LASTX=1200\n##NPOINTS=3\n##XYDATA=(X++(Y..Y))\n1000 0.1 0.2 0.3\n##END=\n")]);
    expect(input.sources[0]?.axis).toEqual([1000, 1100, 1200]);
    expect(input.sources[0]?.axis_unit).toBe("nm");
    expect(input.sources[0]?.x[0]).toEqual([expect.closeTo(.1), expect.closeTo(.2), expect.closeTo(.3)]);
    expect(input.targets).toEqual([]);
  });

  it("keeps physical identities across declared train/test/predict partitions", () => {
    const input = assemble([file("combined.csv", "sample_id;1000;1100;1200;protein;partition\ns1;0.1;0.2;0.3;11;train\ns1;0.1;0.2;0.3;11;test\ns2;0.4;0.5;0.6;12;predict")]);
    expect(input.samples.map((s) => s.partition).sort()).toEqual(["development", "prediction", "retained_test"]);
    expect(input.samples.filter((s) => s.physical_sample_id === "s1")).toHaveLength(2);
    expect(new Set(input.samples.map((s) => s.sample_id)).size).toBe(3);
  });

  it("joins separate target files by the declared IDs rather than row position", () => {
    const input = assemble([
      file("Xtrain.csv", "sample_id;1000;1100;1200\ns1;0.1;0.2;0.3\ns2;0.4;0.5;0.6"),
      file("Ytrain.csv", "sample_id;protein\ns2;12\ns1;11"),
    ]);
    const physical = new Map(input.samples.map((s) => [s.sample_id, s.physical_sample_id]));
    expect(input.targets[0]?.values.map((v) => [physical.get(v.sample_id), v.value])).toEqual([["s1", 11], ["s2", 12]]);
  });

  it("joins one reference per sample onto every repeated spectrum through IO", () => {
    const input = assemble([
      file("Xtrain.csv", "sample_id;1000;1100;1200\ns1;0.1;0.2;0.3\ns1;0.15;0.25;0.35\ns2;0.4;0.5;0.6"),
      file("Ytrain.csv", "sample_id;protein\ns2;12\ns1;11"),
    ]);
    expect(input.samples).toHaveLength(2);
    expect(input.sources[0]?.x).toHaveLength(3);
    expect(input.targets[0]?.values.map((value) => value.value)).toEqual([11, 11, 12]);
  });

  it("keeps keyed train and test joins inside their own partitions", () => {
    const input = assemble([
      file("Xtrain.csv", "sample_id;1000;1100;1200\ns1;0.1;0.2;0.3\ns2;0.4;0.5;0.6"),
      file("Ytrain.csv", "sample_id;protein\ns2;12\ns1;11"),
      file("Xtest.csv", "sample_id;1000;1100;1200\ns3;0.7;0.8;0.9"),
      file("Ytest.csv", "sample_id;protein\ns3;13"),
    ]);
    expect(input.samples.map((s) => s.partition).sort()).toEqual(["development", "development", "retained_test"]);
    const physical = new Map(input.samples.map((s) => [s.sample_id, s.physical_sample_id]));
    expect(input.targets[0]?.values.map((v) => [physical.get(v.sample_id), v.value]).sort()).toEqual([["s1", 11], ["s2", 12], ["s3", 13]]);
  });

  it("clears an identity when its column is reassigned in the builder", () => {
    const draft = prepareDataset([file("combined.csv", "sample_id;1000;1100;1200;protein\ns1;0.1;0.2;0.3;11\ns2;0.4;0.5;0.6;12")], io, formats);
    const sources = draft.sources.map((s) => ({ ...s, columns: s.columns.map((c) => c.name === "sample_id" ? { ...c, assignedRole: "ignored" as const } : c) }));
    const input = assembleDraft(draft, buildExportConfig("edited", sources), sources, io);
    expect(input.samples.every((sample) => sample.physical_sample_id === undefined)).toBe(true);
  });

  it("rejects incompatible schema versions", () => {
    expect(() => toEngineInput({ assembled_schema_version: 1, name: "old", blocks: {} } as unknown as import("./dataset").AssembledDataset)).toThrow(/v3/);
  });

  it("imports the nirs4all-io sample files with their metadata and identities", () => {
    const names = ["X_train.csv", "y_train.csv", "metadata_train.csv", "X_test.csv", "y_test.csv", "metadata_test.csv"];
    const samples = names.map((name) => ({ name, bytes: new Uint8Array(readFileSync(new URL(`./fixtures/io-samples/${name}`, import.meta.url))) }));
    const { input, tables } = importFiles(samples, "samples", io, formats);
    expect(tables.filter((t) => t.role === "x").map((t) => t.partition).sort()).toEqual(["test", "train"]);
    expect(input.samples.some((s) => s.physical_sample_id === "te_001" && s.partition === "retained_test")).toBe(true);
    expect(input.metadata?.columns.map((c) => c.name)).toEqual(["cultivar", "replicate", "site"]);
    expect(input.targets.map((t) => t.target_id)).toEqual(["protein"]);
  });

  it("keeps large integer metadata exact in the preview and JSON input", () => {
    const batches = ["9007199254740992", "9007199254740993", "9007199254740992"];
    const draft = prepareDataset([
      file("Xtrain.csv", "1000;1100;1200\n0.1;0.2;0.3\n0.4;0.5;0.6\n0.7;0.8;0.9"),
      file("Mtrain.csv", ["batch", ...batches].join("\n")),
    ], io, formats);
    expect(draft.sources.flatMap(s => s.columns).find(c => c.name === "batch")?.previewValue).toBe(batches[0]);
    const input = assembleDraft(draft, buildExportConfig("test", draft.sources), draft.sources, io);
    expect(input.samples.map(s => input.metadata?.values[s.sample_id]?.batch)).toEqual(batches);
  });

  it("does not take a shared metadata ID (one per source dataset) as the sample identity", () => {
    const { input } = importFiles([
      file("Xtrain.csv", "1000;1100;1200\n0.1;0.2;0.3\n0.4;0.5;0.6\n0.7;0.8;0.9\n0.2;0.3;0.4"),
      file("Ytrain.csv", "protein\n11\n12\n13\n14"),
      file("Mtrain.csv", "Dataset ID;site\nd1;north\nd1;south\nd2;north\nd2;south"),
    ], "shared", io, formats);
    expect(input.samples).toHaveLength(4);
    expect(input.samples.every((s) => s.physical_sample_id === undefined)).toBe(true);
  });

  it("gives each target only its own references: a missing y is no reference, not an empty exact one", () => {
    const { input } = importFiles([
      file("Xtrain.csv", "1000;1100;1200\n0.1;0.2;0.3\n0.4;0.5;0.6\n0.7;0.8;0.9\n0.3;0.1;0.2\n0.6;0.4;0.5\n0.9;0.7;0.8"),
      file("Ytrain.csv", "protein;starch;sugar\n11.2;;\n12.7;30.1;\n;31.4;\n10.9;28.2;\n13.3;;\n12.1;29.6;"),
    ], "sparse", io, formats);
    expect(input.targets.map((t) => [t.target_id, t.kind, t.values.length])).toEqual([["protein", "continuous", 5], ["starch", "continuous", 4]]);
    expect(input.targets.flatMap((t) => t.values).every((v) => typeof v.value === "number")).toBe(true);
  });

  describe("declared repetition column", () => {
    const tables = (m: string) => [
      file("Xtrain.csv", "1000;1100;1200\n0.1;0.2;0.3\n0.11;0.21;0.31\n0.4;0.5;0.6\n0.41;0.52;0.6\n0.7;0.8;0.9"),
      file("Ytrain.csv", "protein\n11\n11\n12\n12\n13"),
      file("Mtrain.csv", m),
    ];
    const meta = "Sample_ID;scan;site\ns1;1;north\ns1;2;north\ns2;1;south\ns2;2;south\ns3;1;north";

    it("keeps one sample per row when no column is declared", () => {
      const { input, columns } = importFiles(tables(meta), "rep", io, formats);
      expect(columns).toEqual(["Sample_ID", "scan", "site"]);
      expect(input.samples).toHaveLength(5);
      expect(input.sources[0]?.repetition_types).toEqual(["unknown", "unknown", "unknown", "unknown", "unknown"]);
    });

    it("groups the rows of one physical sample under the declared technical type", () => {
      const { input } = importFiles(tables(meta), "rep", io, formats, { column: "Sample_ID", type: "repositioning" });
      const source = input.sources[0]!;
      expect(input.samples.map((s) => s.physical_sample_id)).toEqual(["s1", "s2", "s3"]);
      expect(new Set(source.sample_ids).size).toBe(3);
      expect(new Set(source.observation_ids).size).toBe(5);
      expect(source.repetition_types).toEqual(Array(5).fill("repositioning"));
      // The identity column is not a factor; a column varying across the scans of a sample is left out.
      expect(input.metadata?.columns.map((c) => c.name)).toEqual(["site"]);
      expect(input.targets[0]?.values.map((v) => v.sample_id)).toEqual([source.sample_ids[0], source.sample_ids[1], source.sample_ids[2], source.sample_ids[3], source.sample_ids[4]]);
    });

    it("keeps a per-row repetition_type over the declared type", () => {
      const { input } = importFiles(tables("Sample_ID;repetition_type\ns1;rescan\ns1;rescan\ns2;biological\ns2;biological\ns3;"), "rep", io, formats, { column: "Sample_ID", type: "repreparation" });
      expect(input.sources[0]?.repetition_types).toEqual(["rescan", "rescan", "biological", "biological", "repreparation"]);
    });

    it("refuses a column the dataset does not carry", () => {
      expect(() => importFiles(tables(meta), "rep", io, formats, { column: "missing", type: "rescan" })).toThrow("Repetition column not found");
    });
  });

  it("falls back to the band index when the spectral headers are not monotonic", () => {
    const input = assemble([file("combined.csv", "sample_id;1100;1200;1000;protein\ns1;0.1;0.2;0.3;11\ns2;0.4;0.5;0.6;12")]);
    expect(input.sources[0]?.axis).toEqual([0, 1, 2]);
    expect(input.sources[0]?.axis_unit).toBe("index");
  });

  it("refuses partitions whose non-monotonic headers name different bands", () => {
    expect(() => importFiles([
      file("Xtrain.csv", "1100;1200;1000\n0.1;0.2;0.3\n0.4;0.5;0.6"), file("Ytrain.csv", "protein\n11\n12"),
      file("Xtest.csv", "1200;1000;1100\n0.7;0.8;0.9"), file("Ytest.csv", "protein\n13"),
    ], "shuffled", io, formats)).toThrow("Spectral axes differ across partitions");
  });

  it("keeps one sample record per instrument for a declared repeated sample", () => {
    const { input } = importFiles([
      file("Xtrain.csv", "1000;1100;1200\n0.1;0.2;0.3\n0.11;0.21;0.31\n0.4;0.5;0.6\n0.41;0.52;0.6"),
      file("Ytrain.csv", "protein\n11\n11\n12\n12"),
      file("Mtrain.csv", "Sample_ID;instrument\ns1;A\ns1;B\ns2;A\ns2;B"),
    ], "instruments", io, formats, { column: "Sample_ID", type: "rescan" });
    expect(input.samples.map((s) => [s.physical_sample_id, s.instrument])).toEqual([["s1", "A"], ["s1", "B"], ["s2", "A"], ["s2", "B"]]);
    expect(new Set(input.samples.map((s) => s.sample_id)).size).toBe(4);
  });

  it("leaves out a band empty on every row and says so", () => {
    const { input, tables } = importFiles([
      file("Xtrain.csv", "1000;1100;1200;1300\n0.1;0.2;0.3;\n0.4;0.5;0.6;\n0.7;0.8;0.9;"),
      file("Ytrain.csv", "protein\n11.2\n12.7\n10.4"),
    ], "edge", io, formats);
    expect(input.sources[0]?.axis).toEqual([1000, 1100, 1200]);
    expect(input.sources[0]?.x.every((row) => row.length === 3 && row.every((v) => v !== null))).toBe(true);
    expect(tables.find((table) => table.role === "x")?.emptyBands).toBe(1);
  });

  it("requests the spectral signatures, and the X-only test audit when a test set exists", () => {
    const train = assemble([file("combined.csv", "sample_id;1000;1100;1200;protein\ns1;0.1;0.2;0.3;11\ns2;0.4;0.5;0.6;12")]);
    expect(train.options).toEqual({ independence_unit: "unknown", intrinsic_qc: {} });
    const both = assemble([
      file("Xtrain.csv", "1000,1100,1200\n0.1,0.2,0.3\n0.4,0.5,0.6"), file("Ytrain.csv", "protein\n11\n12"),
      file("Xtest.csv", "1000,1100,1200\n0.7,0.8,0.9"), file("Ytest.csv", "protein\n13"),
    ]);
    expect(both.options.domain_shift).toEqual({ external_domain_audit: true });
  });
});
