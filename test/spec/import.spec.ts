import { describe, it, expect, beforeEach } from "vitest";
import { BufferOutput, FakeEaglePort } from "./helpers.js";
import type { CommandContext } from "../../src/commands/types.js";
import { ImportUrlCommand } from "../../src/commands/importUrlCommand.js";
import { ImportUrlsCommand } from "../../src/commands/importUrlsCommand.js";
import { ImportPathCommand } from "../../src/commands/importPathCommand.js";
import { ImportPathsCommand } from "../../src/commands/importPathsCommand.js";
import { ImportBookmarkCommand } from "../../src/commands/importBookmarkCommand.js";

// ── import:url ─────────────────────────────────────────────────

describe("import:url", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new ImportUrlCommand();
    expect(cmd.name).toBe("import:url");
    expect(cmd.category).toBe("Import");
  });

  it("parses --url and --name (required)", () => {
    const cmd = new ImportUrlCommand();
    const input = cmd.parse(["--url", "https://example.com/img.png", "--name", "My Image"]);
    expect(input).toEqual({
      url: "https://example.com/img.png",
      name: "My Image",
      opts: {},
    });
  });

  it("parses all optional fields", () => {
    const cmd = new ImportUrlCommand();
    const input = cmd.parse([
      "--url", "https://example.com/img.png",
      "--name", "Image",
      "--website", "https://example.com",
      "--tag", "photo",
      "--tag", "nature",
      "--folderId", "F1",
      "--annotation", "Nice",
      "--headers", '{"Authorization":"Bearer token"}',
    ]);
    expect(input).toEqual({
      url: "https://example.com/img.png",
      name: "Image",
      opts: {
        website: "https://example.com",
        tags: ["photo", "nature"],
        folderId: "F1",
        annotation: "Nice",
        headers: { Authorization: "Bearer token" },
      },
    });
  });

  it("throws when --url is missing", () => {
    const cmd = new ImportUrlCommand();
    expect(() => cmd.parse(["--name", "X"])).toThrow(/--url is required/);
  });

  it("throws when --name is missing", () => {
    const cmd = new ImportUrlCommand();
    expect(() => cmd.parse(["--url", "http://x"])).toThrow(/--name is required/);
  });

  it("throws on invalid --headers JSON", () => {
    const cmd = new ImportUrlCommand();
    expect(() =>
      cmd.parse(["--url", "http://x", "--name", "N", "--headers", "not-json"])
    ).toThrow(/must be valid JSON/);
  });

  it("rejects unknown options", () => {
    const cmd = new ImportUrlCommand();
    expect(() =>
      cmd.parse(["--url", "http://x", "--name", "N", "--bogus"])
    ).toThrow(/Unknown option/);
  });

  it("executes and calls addFromUrl", async () => {
    eagle.setResult("addFromUrl", { id: "NEW1" });
    const cmd = new ImportUrlCommand();
    const input = cmd.parse(["--url", "http://x.com/a.png", "--name", "A"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("addFromUrl");
    expect(eagle.lastCall()?.args).toEqual(["http://x.com/a.png", "A", {}]);
    expect(JSON.parse(output.lines[0]!)).toEqual({ id: "NEW1" });
  });

  it("executes with optional fields", async () => {
    eagle.setResult("addFromUrl", "ok");
    const cmd = new ImportUrlCommand();
    const input = cmd.parse([
      "--url", "http://x.com/a.png",
      "--name", "A",
      "--tag", "t1",
      "--folderId", "F1",
    ]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.args).toEqual([
      "http://x.com/a.png",
      "A",
      { tags: ["t1"], folderId: "F1" },
    ]);
  });

  it("produces help text", () => {
    const cmd = new ImportUrlCommand();
    const help = cmd.help();
    expect(help).toContain("--url");
    expect(help).toContain("--name");
    expect(help).toContain("--headers");
  });
});

// ── import:urls ────────────────────────────────────────────────

describe("import:urls", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new ImportUrlsCommand();
    expect(cmd.name).toBe("import:urls");
    expect(cmd.category).toBe("Import");
  });

  it("parses --json with valid array", () => {
    const cmd = new ImportUrlsCommand();
    const json = JSON.stringify([{ url: "http://a", name: "A" }]);
    const input = cmd.parse(["--json", json]);
    expect(input).toEqual({ items: [{ url: "http://a", name: "A" }] });
  });

  it("throws when --json is missing", () => {
    const cmd = new ImportUrlsCommand();
    expect(() => cmd.parse([])).toThrow(/--json is required/);
  });

  it("throws on invalid JSON", () => {
    const cmd = new ImportUrlsCommand();
    expect(() => cmd.parse(["--json", "not-json"])).toThrow(/must be valid JSON/);
  });

  it("throws when --json is not an array", () => {
    const cmd = new ImportUrlsCommand();
    expect(() => cmd.parse(["--json", '{"url":"x"}'])).toThrow(/must be a JSON array/);
  });

  it("rejects unknown options", () => {
    const cmd = new ImportUrlsCommand();
    expect(() => cmd.parse(["--json", "[]", "--bogus"])).toThrow(/Unknown option/);
  });

  it("rejects positional arguments", () => {
    const cmd = new ImportUrlsCommand();
    expect(() => cmd.parse(["--json", "[]", "extra"])).toThrow(/does not accept positional/);
  });

  it("executes and calls addFromUrls", async () => {
    eagle.setResult("addFromUrls", "ok");
    const items = [{ url: "http://a", name: "A" }, { url: "http://b", name: "B" }];
    const cmd = new ImportUrlsCommand();
    const input = cmd.parse(["--json", JSON.stringify(items)]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("addFromUrls");
    expect(eagle.lastCall()?.args).toEqual([items]);
  });

  it("produces help text", () => {
    const cmd = new ImportUrlsCommand();
    expect(cmd.help()).toContain("--json");
  });
});

// ── import:path ────────────────────────────────────────────────

describe("import:path", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new ImportPathCommand();
    expect(cmd.name).toBe("import:path");
    expect(cmd.category).toBe("Import");
  });

  it("parses --path and --name (required)", () => {
    const cmd = new ImportPathCommand();
    const input = cmd.parse(["--path", "/tmp/img.png", "--name", "My Image"]);
    expect(input).toEqual({
      path: "/tmp/img.png",
      name: "My Image",
      opts: {},
    });
  });

  it("parses all optional fields", () => {
    const cmd = new ImportPathCommand();
    const input = cmd.parse([
      "--path", "/tmp/img.png",
      "--name", "Img",
      "--website", "https://example.com",
      "--tag", "a",
      "--tag", "b",
      "--folderId", "F1",
      "--annotation", "note",
    ]);
    expect(input).toEqual({
      path: "/tmp/img.png",
      name: "Img",
      opts: {
        website: "https://example.com",
        tags: ["a", "b"],
        folderId: "F1",
        annotation: "note",
      },
    });
  });

  it("throws when --path is missing", () => {
    const cmd = new ImportPathCommand();
    expect(() => cmd.parse(["--name", "X"])).toThrow(/--path is required/);
  });

  it("throws when --name is missing", () => {
    const cmd = new ImportPathCommand();
    expect(() => cmd.parse(["--path", "/tmp/x"])).toThrow(/--name is required/);
  });

  it("rejects unknown options", () => {
    const cmd = new ImportPathCommand();
    expect(() =>
      cmd.parse(["--path", "/x", "--name", "N", "--bogus"])
    ).toThrow(/Unknown option/);
  });

  it("executes and calls addFromPath", async () => {
    eagle.setResult("addFromPath", { id: "NEW1" });
    const cmd = new ImportPathCommand();
    const input = cmd.parse(["--path", "/tmp/a.png", "--name", "A"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("addFromPath");
    expect(eagle.lastCall()?.args).toEqual(["/tmp/a.png", "A", {}]);
  });

  it("executes with optional fields", async () => {
    eagle.setResult("addFromPath", "ok");
    const cmd = new ImportPathCommand();
    const input = cmd.parse([
      "--path", "/tmp/a.png",
      "--name", "A",
      "--tag", "t1",
      "--annotation", "note",
    ]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.args).toEqual([
      "/tmp/a.png",
      "A",
      { tags: ["t1"], annotation: "note" },
    ]);
  });

  it("produces help text", () => {
    const cmd = new ImportPathCommand();
    const help = cmd.help();
    expect(help).toContain("--path");
    expect(help).toContain("--name");
  });
});

// ── import:paths ───────────────────────────────────────────────

describe("import:paths", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new ImportPathsCommand();
    expect(cmd.name).toBe("import:paths");
    expect(cmd.category).toBe("Import");
  });

  it("parses --json with valid array", () => {
    const cmd = new ImportPathsCommand();
    const json = JSON.stringify([{ path: "/tmp/a", name: "A" }]);
    const input = cmd.parse(["--json", json]);
    expect(input).toEqual({ items: [{ path: "/tmp/a", name: "A" }] });
  });

  it("throws when --json is missing", () => {
    const cmd = new ImportPathsCommand();
    expect(() => cmd.parse([])).toThrow(/--json is required/);
  });

  it("throws on invalid JSON", () => {
    const cmd = new ImportPathsCommand();
    expect(() => cmd.parse(["--json", "{bad"])).toThrow(/must be valid JSON/);
  });

  it("throws when --json is not an array", () => {
    const cmd = new ImportPathsCommand();
    expect(() => cmd.parse(["--json", '{"path":"/x"}'])).toThrow(/must be a JSON array/);
  });

  it("rejects unknown options", () => {
    const cmd = new ImportPathsCommand();
    expect(() => cmd.parse(["--json", "[]", "--bogus"])).toThrow(/Unknown option/);
  });

  it("rejects positional arguments", () => {
    const cmd = new ImportPathsCommand();
    expect(() => cmd.parse(["--json", "[]", "extra"])).toThrow(/does not accept positional/);
  });

  it("executes and calls addFromPaths", async () => {
    eagle.setResult("addFromPaths", "ok");
    const items = [{ path: "/tmp/a", name: "A" }];
    const cmd = new ImportPathsCommand();
    const input = cmd.parse(["--json", JSON.stringify(items)]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("addFromPaths");
    expect(eagle.lastCall()?.args).toEqual([items]);
  });

  it("produces help text", () => {
    const cmd = new ImportPathsCommand();
    expect(cmd.help()).toContain("--json");
  });
});

// ── import:bookmark ────────────────────────────────────────────

describe("import:bookmark", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new ImportBookmarkCommand();
    expect(cmd.name).toBe("import:bookmark");
    expect(cmd.category).toBe("Import");
  });

  it("parses --url and --name (required)", () => {
    const cmd = new ImportBookmarkCommand();
    const input = cmd.parse(["--url", "https://example.com", "--name", "Example"]);
    expect(input).toEqual({
      url: "https://example.com",
      name: "Example",
      opts: {},
    });
  });

  it("parses all optional fields", () => {
    const cmd = new ImportBookmarkCommand();
    const input = cmd.parse([
      "--url", "https://example.com",
      "--name", "Example",
      "--base64", "aGVsbG8=",
      "--tag", "ref",
      "--tag", "web",
      "--folderId", "F1",
    ]);
    expect(input).toEqual({
      url: "https://example.com",
      name: "Example",
      opts: {
        base64: "aGVsbG8=",
        tags: ["ref", "web"],
        folderId: "F1",
      },
    });
  });

  it("throws when --url is missing", () => {
    const cmd = new ImportBookmarkCommand();
    expect(() => cmd.parse(["--name", "X"])).toThrow(/--url is required/);
  });

  it("throws when --name is missing", () => {
    const cmd = new ImportBookmarkCommand();
    expect(() => cmd.parse(["--url", "http://x"])).toThrow(/--name is required/);
  });

  it("rejects unknown options", () => {
    const cmd = new ImportBookmarkCommand();
    expect(() =>
      cmd.parse(["--url", "http://x", "--name", "N", "--bogus"])
    ).toThrow(/Unknown option/);
  });

  it("executes and calls addBookmark", async () => {
    eagle.setResult("addBookmark", { id: "BM1" });
    const cmd = new ImportBookmarkCommand();
    const input = cmd.parse(["--url", "https://x.com", "--name", "X"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("addBookmark");
    expect(eagle.lastCall()?.args).toEqual(["https://x.com", "X", {}]);
    expect(JSON.parse(output.lines[0]!)).toEqual({ id: "BM1" });
  });

  it("executes with optional fields", async () => {
    eagle.setResult("addBookmark", "ok");
    const cmd = new ImportBookmarkCommand();
    const input = cmd.parse([
      "--url", "https://x.com",
      "--name", "X",
      "--base64", "abc",
      "--tag", "t1",
      "--folderId", "F1",
    ]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.args).toEqual([
      "https://x.com",
      "X",
      { base64: "abc", tags: ["t1"], folderId: "F1" },
    ]);
  });

  it("produces help text", () => {
    const cmd = new ImportBookmarkCommand();
    const help = cmd.help();
    expect(help).toContain("--url");
    expect(help).toContain("--name");
    expect(help).toContain("--base64");
  });
});
