import { describe, it, expect, beforeEach } from "vitest";
import { BufferOutput, FakeEaglePort } from "./helpers.js";
import type { CommandContext } from "../../src/commands/types.js";
import { ItemListCommand } from "../../src/commands/itemListCommand.js";
import { ItemInfoCommand } from "../../src/commands/itemInfoCommand.js";
import { ItemUpdateCommand } from "../../src/commands/itemUpdateCommand.js";
import { ItemThumbnailCommand } from "../../src/commands/itemThumbnailCommand.js";
import { ItemPaletteCommand } from "../../src/commands/itemPaletteCommand.js";
import { ItemRefreshThumbnailCommand } from "../../src/commands/itemRefreshThumbnailCommand.js";
import { ItemTrashCommand } from "../../src/commands/itemTrashCommand.js";

// ── item:list ──────────────────────────────────────────────────

describe("item:list", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new ItemListCommand();
    expect(cmd.name).toBe("item:list");
    expect(cmd.category).toBe("Item");
  });

  it("parses empty args (no options)", () => {
    const cmd = new ItemListCommand();
    const input = cmd.parse([]);
    expect(input).toEqual({ options: {} });
  });

  it("parses --limit and --offset as numbers", () => {
    const cmd = new ItemListCommand();
    const input = cmd.parse(["--limit", "10", "--offset", "20"]);
    expect(input).toEqual({ options: { limit: 10, offset: 20 } });
  });

  it("parses --keyword, --ext, --orderBy", () => {
    const cmd = new ItemListCommand();
    const input = cmd.parse(["--keyword", "photo", "--ext", "png", "--orderBy", "CREATEDATE"]);
    expect(input).toEqual({
      options: { keyword: "photo", ext: "png", orderBy: "CREATEDATE" },
    });
  });

  it("parses repeated --tag options", () => {
    const cmd = new ItemListCommand();
    const input = cmd.parse(["--tag", "nature", "--tag", "landscape"]);
    expect(input).toEqual({ options: { tags: ["nature", "landscape"] } });
  });

  it("parses repeated --folder options", () => {
    const cmd = new ItemListCommand();
    const input = cmd.parse(["--folder", "F1", "--folder", "F2"]);
    expect(input).toEqual({ options: { folders: ["F1", "F2"] } });
  });

  it("throws on non-numeric --limit", () => {
    const cmd = new ItemListCommand();
    expect(() => cmd.parse(["--limit", "abc"])).toThrow(/must be a number/);
  });

  it("rejects unknown options", () => {
    const cmd = new ItemListCommand();
    expect(() => cmd.parse(["--bogus"])).toThrow(/Unknown option/);
  });

  it("rejects positional arguments", () => {
    const cmd = new ItemListCommand();
    expect(() => cmd.parse(["extra"])).toThrow(/does not accept positional/);
  });

  it("executes with no options and calls listItems(undefined)", async () => {
    eagle.setResult("listItems", []);
    const cmd = new ItemListCommand();
    const input = cmd.parse([]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("listItems");
    expect(eagle.lastCall()?.args).toEqual([undefined]);
  });

  it("executes with options and forwards them", async () => {
    eagle.setResult("listItems", [{ id: "I1" }]);
    const cmd = new ItemListCommand();
    const input = cmd.parse(["--limit", "5", "--keyword", "cat"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("listItems");
    expect(eagle.lastCall()?.args).toEqual([{ limit: 5, keyword: "cat" }]);
    expect(JSON.parse(output.lines[0]!)).toEqual([{ id: "I1" }]);
  });

  it("produces help text", () => {
    const cmd = new ItemListCommand();
    const help = cmd.help();
    expect(help).toContain("--limit");
    expect(help).toContain("--tag");
    expect(help).toContain("--keyword");
  });
});

// ── item:info ──────────────────────────────────────────────────

describe("item:info", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new ItemInfoCommand();
    expect(cmd.name).toBe("item:info");
    expect(cmd.category).toBe("Item");
  });

  it("parses positional item ID", () => {
    const cmd = new ItemInfoCommand();
    const input = cmd.parse(["KITEM123"]);
    expect(input).toEqual({ id: "KITEM123" });
  });

  it("throws when no ID is provided", () => {
    const cmd = new ItemInfoCommand();
    expect(() => cmd.parse([])).toThrow(/Item ID is required/);
  });

  it("rejects unknown options", () => {
    const cmd = new ItemInfoCommand();
    expect(() => cmd.parse(["ID1", "--bogus"])).toThrow(/Unknown option/);
  });

  it("executes and calls getItemInfo", async () => {
    eagle.setResult("getItemInfo", { id: "I1", name: "photo.jpg" });
    const cmd = new ItemInfoCommand();
    const input = cmd.parse(["I1"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("getItemInfo");
    expect(eagle.lastCall()?.args).toEqual(["I1"]);
    expect(JSON.parse(output.lines[0]!)).toEqual({ id: "I1", name: "photo.jpg" });
  });

  it("produces help text", () => {
    const cmd = new ItemInfoCommand();
    expect(cmd.help()).toContain("item:info");
    expect(cmd.help()).toContain("<itemId>");
  });
});

// ── item:update ────────────────────────────────────────────────

describe("item:update", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new ItemUpdateCommand();
    expect(cmd.name).toBe("item:update");
    expect(cmd.category).toBe("Item");
  });

  it("parses positional ID with no options", () => {
    const cmd = new ItemUpdateCommand();
    const input = cmd.parse(["I1"]);
    expect(input).toEqual({
      id: "I1",
      tags: undefined,
      annotation: undefined,
      url: undefined,
      star: undefined,
    });
  });

  it("parses all optional fields", () => {
    const cmd = new ItemUpdateCommand();
    const input = cmd.parse([
      "I1",
      "--tag", "a",
      "--tag", "b",
      "--annotation", "note",
      "--url", "https://example.com",
      "--star", "5",
    ]);
    expect(input).toEqual({
      id: "I1",
      tags: ["a", "b"],
      annotation: "note",
      url: "https://example.com",
      star: 5,
    });
  });

  it("throws when ID is missing", () => {
    const cmd = new ItemUpdateCommand();
    expect(() => cmd.parse([])).toThrow(/Item ID is required/);
  });

  it("throws on non-numeric --star", () => {
    const cmd = new ItemUpdateCommand();
    expect(() => cmd.parse(["I1", "--star", "abc"])).toThrow(/must be a number/);
  });

  it("rejects unknown options", () => {
    const cmd = new ItemUpdateCommand();
    expect(() => cmd.parse(["I1", "--bogus"])).toThrow(/Unknown option/);
  });

  it("executes and calls updateItem with all args", async () => {
    eagle.setResult("updateItem", "ok");
    const cmd = new ItemUpdateCommand();
    const input = cmd.parse(["I1", "--tag", "x", "--annotation", "hi", "--url", "http://u", "--star", "3"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("updateItem");
    expect(eagle.lastCall()?.args).toEqual(["I1", ["x"], "hi", "http://u", 3]);
  });

  it("executes with partial args", async () => {
    eagle.setResult("updateItem", "ok");
    const cmd = new ItemUpdateCommand();
    const input = cmd.parse(["I1", "--star", "2"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.args).toEqual(["I1", undefined, undefined, undefined, 2]);
  });

  it("produces help text", () => {
    const cmd = new ItemUpdateCommand();
    const help = cmd.help();
    expect(help).toContain("--tag");
    expect(help).toContain("--annotation");
    expect(help).toContain("--star");
    expect(help).toContain("--url");
  });
});

// ── item:thumbnail ─────────────────────────────────────────────

describe("item:thumbnail", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new ItemThumbnailCommand();
    expect(cmd.name).toBe("item:thumbnail");
    expect(cmd.category).toBe("Item");
  });

  it("parses positional ID", () => {
    const cmd = new ItemThumbnailCommand();
    const input = cmd.parse(["ITEM1"]);
    expect(input).toEqual({ id: "ITEM1" });
  });

  it("throws when ID is missing", () => {
    const cmd = new ItemThumbnailCommand();
    expect(() => cmd.parse([])).toThrow(/Item ID is required/);
  });

  it("rejects unknown options", () => {
    const cmd = new ItemThumbnailCommand();
    expect(() => cmd.parse(["ID", "--bogus"])).toThrow(/Unknown option/);
  });

  it("executes and calls getItemThumbnail", async () => {
    eagle.setResult("getItemThumbnail", "/path/to/thumb.png");
    const cmd = new ItemThumbnailCommand();
    const input = cmd.parse(["I1"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("getItemThumbnail");
    expect(eagle.lastCall()?.args).toEqual(["I1"]);
  });

  it("produces help text", () => {
    const cmd = new ItemThumbnailCommand();
    expect(cmd.help()).toContain("item:thumbnail");
  });
});

// ── item:palette ───────────────────────────────────────────────

describe("item:palette", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new ItemPaletteCommand();
    expect(cmd.name).toBe("item:palette");
    expect(cmd.category).toBe("Item");
  });

  it("parses positional ID", () => {
    const cmd = new ItemPaletteCommand();
    const input = cmd.parse(["P1"]);
    expect(input).toEqual({ id: "P1" });
  });

  it("throws when ID is missing", () => {
    const cmd = new ItemPaletteCommand();
    expect(() => cmd.parse([])).toThrow(/Item ID is required/);
  });

  it("rejects unknown options", () => {
    const cmd = new ItemPaletteCommand();
    expect(() => cmd.parse(["ID", "--bogus"])).toThrow(/Unknown option/);
  });

  it("executes and calls refreshPalette", async () => {
    eagle.setResult("refreshPalette", "ok");
    const cmd = new ItemPaletteCommand();
    const input = cmd.parse(["P1"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("refreshPalette");
    expect(eagle.lastCall()?.args).toEqual(["P1"]);
  });

  it("produces help text", () => {
    const cmd = new ItemPaletteCommand();
    expect(cmd.help()).toContain("item:palette");
  });
});

// ── item:refresh-thumbnail ─────────────────────────────────────

describe("item:refresh-thumbnail", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new ItemRefreshThumbnailCommand();
    expect(cmd.name).toBe("item:refresh-thumbnail");
    expect(cmd.category).toBe("Item");
  });

  it("parses positional ID", () => {
    const cmd = new ItemRefreshThumbnailCommand();
    const input = cmd.parse(["RT1"]);
    expect(input).toEqual({ id: "RT1" });
  });

  it("throws when ID is missing", () => {
    const cmd = new ItemRefreshThumbnailCommand();
    expect(() => cmd.parse([])).toThrow(/Item ID is required/);
  });

  it("rejects unknown options", () => {
    const cmd = new ItemRefreshThumbnailCommand();
    expect(() => cmd.parse(["ID", "--bogus"])).toThrow(/Unknown option/);
  });

  it("executes and calls refreshThumbnail", async () => {
    eagle.setResult("refreshThumbnail", "ok");
    const cmd = new ItemRefreshThumbnailCommand();
    const input = cmd.parse(["RT1"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("refreshThumbnail");
    expect(eagle.lastCall()?.args).toEqual(["RT1"]);
  });

  it("produces help text", () => {
    const cmd = new ItemRefreshThumbnailCommand();
    expect(cmd.help()).toContain("item:refresh-thumbnail");
  });
});

// ── item:trash ─────────────────────────────────────────────────

describe("item:trash", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new ItemTrashCommand();
    expect(cmd.name).toBe("item:trash");
    expect(cmd.category).toBe("Item");
  });

  it("parses positional ID", () => {
    const cmd = new ItemTrashCommand();
    const input = cmd.parse(["T1"]);
    expect(input).toEqual({ id: "T1" });
  });

  it("throws when ID is missing", () => {
    const cmd = new ItemTrashCommand();
    expect(() => cmd.parse([])).toThrow(/Item ID is required/);
  });

  it("rejects unknown options", () => {
    const cmd = new ItemTrashCommand();
    expect(() => cmd.parse(["ID", "--bogus"])).toThrow(/Unknown option/);
  });

  it("executes and calls moveToTrash with array", async () => {
    eagle.setResult("moveToTrash", "ok");
    const cmd = new ItemTrashCommand();
    const input = cmd.parse(["T1"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("moveToTrash");
    expect(eagle.lastCall()?.args).toEqual([["T1"]]);
  });

  it("produces help text", () => {
    const cmd = new ItemTrashCommand();
    expect(cmd.help()).toContain("item:trash");
  });
});
