import { describe, it, expect } from "vitest";
import {
  parseArgs,
  getOption,
  getOptions,
  hasBoolean,
  assertNoUnknownOptions,
  assertNoMissingOptionValues,
} from "../src/utils/args.js";
import { ValidationError } from "../src/application/errors.js";

// ── parseArgs ──────────────────────────────────────────────────

describe("parseArgs", () => {
  it("parses empty array", () => {
    const result = parseArgs([]);
    expect(result.positionals).toEqual([]);
    expect(result.options.size).toBe(0);
    expect(result.booleans.size).toBe(0);
  });

  it("collects positional arguments", () => {
    const result = parseArgs(["hello", "world"]);
    expect(result.positionals).toEqual(["hello", "world"]);
  });

  it("parses --key value pairs", () => {
    const result = parseArgs(["--name", "Alice"]);
    expect(result.options.get("name")).toEqual(["Alice"]);
    expect(result.positionals).toEqual([]);
  });

  it("parses --key=value syntax", () => {
    const result = parseArgs(["--name=Alice"]);
    expect(result.options.get("name")).toEqual(["Alice"]);
  });

  it("handles --key=value with empty value", () => {
    const result = parseArgs(["--name="]);
    expect(result.options.get("name")).toEqual([""]);
  });

  it("treats --flag without next value as boolean", () => {
    const result = parseArgs(["--verbose"]);
    expect(result.booleans.has("verbose")).toBe(true);
    expect(result.options.size).toBe(0);
  });

  it("treats --flag followed by --other as boolean", () => {
    const result = parseArgs(["--verbose", "--debug"]);
    expect(result.booleans.has("verbose")).toBe(true);
    expect(result.booleans.has("debug")).toBe(true);
  });

  it("collects repeated options into arrays", () => {
    const result = parseArgs(["--tag", "a", "--tag", "b", "--tag", "c"]);
    expect(result.options.get("tag")).toEqual(["a", "b", "c"]);
  });

  it("mixes positionals and options", () => {
    const result = parseArgs(["pos1", "--name", "val", "pos2"]);
    expect(result.positionals).toEqual(["pos1", "pos2"]);
    expect(result.options.get("name")).toEqual(["val"]);
  });

  it("mixes booleans, options, and positionals", () => {
    const result = parseArgs(["item123", "--verbose", "--tag", "photo"]);
    expect(result.positionals).toEqual(["item123"]);
    expect(result.booleans.has("verbose")).toBe(true);
    expect(result.options.get("tag")).toEqual(["photo"]);
  });

  it("throws on bare --", () => {
    expect(() => parseArgs(["--"])).toThrow(ValidationError);
    expect(() => parseArgs(["--"])).toThrow(/Invalid option/);
  });
});

// ── getOption ──────────────────────────────────────────────────

describe("getOption", () => {
  it("returns last value for a key", () => {
    const parsed = parseArgs(["--name", "A", "--name", "B"]);
    expect(getOption(parsed, "name")).toBe("B");
  });

  it("returns undefined for missing key", () => {
    const parsed = parseArgs([]);
    expect(getOption(parsed, "name")).toBeUndefined();
  });
});

// ── getOptions ─────────────────────────────────────────────────

describe("getOptions", () => {
  it("returns all values for a key", () => {
    const parsed = parseArgs(["--tag", "a", "--tag", "b"]);
    expect(getOptions(parsed, "tag")).toEqual(["a", "b"]);
  });

  it("returns empty array for missing key", () => {
    const parsed = parseArgs([]);
    expect(getOptions(parsed, "tag")).toEqual([]);
  });
});

// ── hasBoolean ─────────────────────────────────────────────────

describe("hasBoolean", () => {
  it("returns true for present boolean", () => {
    const parsed = parseArgs(["--verbose"]);
    expect(hasBoolean(parsed, "verbose")).toBe(true);
  });

  it("returns false for absent boolean", () => {
    const parsed = parseArgs([]);
    expect(hasBoolean(parsed, "verbose")).toBe(false);
  });

  it("returns false for option with value (not boolean)", () => {
    const parsed = parseArgs(["--name", "value"]);
    expect(hasBoolean(parsed, "name")).toBe(false);
  });
});

// ── assertNoUnknownOptions ─────────────────────────────────────

describe("assertNoUnknownOptions", () => {
  it("passes when all options are allowed", () => {
    const parsed = parseArgs(["--name", "x", "--verbose"]);
    expect(() =>
      assertNoUnknownOptions(parsed, ["name", "verbose"])
    ).not.toThrow();
  });

  it("throws for unknown option key", () => {
    const parsed = parseArgs(["--bogus", "val"]);
    expect(() => assertNoUnknownOptions(parsed, [])).toThrow(ValidationError);
    expect(() => assertNoUnknownOptions(parsed, [])).toThrow(
      /Unknown option: --bogus/
    );
  });

  it("throws for unknown boolean flag", () => {
    const parsed = parseArgs(["--bogus"]);
    expect(() => assertNoUnknownOptions(parsed, [])).toThrow(
      /Unknown option: --bogus/
    );
  });

  it("passes with empty args", () => {
    const parsed = parseArgs([]);
    expect(() => assertNoUnknownOptions(parsed, [])).not.toThrow();
  });
});

// ── assertNoMissingOptionValues ────────────────────────────────

describe("assertNoMissingOptionValues", () => {
  it("passes when option has a value", () => {
    const parsed = parseArgs(["--name", "Alice"]);
    expect(() =>
      assertNoMissingOptionValues(parsed, ["name"])
    ).not.toThrow();
  });

  it("throws when named option appears as boolean (missing value)", () => {
    const parsed = parseArgs(["--name"]);
    expect(() => assertNoMissingOptionValues(parsed, ["name"])).toThrow(
      ValidationError
    );
    expect(() => assertNoMissingOptionValues(parsed, ["name"])).toThrow(
      /Option --name requires a value/
    );
  });

  it("ignores option names not present at all", () => {
    const parsed = parseArgs([]);
    expect(() =>
      assertNoMissingOptionValues(parsed, ["name"])
    ).not.toThrow();
  });

  it("checks multiple option names", () => {
    const parsed = parseArgs(["--name", "--limit"]);
    expect(() =>
      assertNoMissingOptionValues(parsed, ["name", "limit"])
    ).toThrow(/Option --name requires a value/);
  });
});
