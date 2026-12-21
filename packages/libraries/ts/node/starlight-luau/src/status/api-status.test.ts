import { afterAll, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { FunctionEntry, ModuleApi } from "../model/module-api.ts";
import type { ApiStatus, StatusLevel, StatusOptions } from "./api-status.ts";
import { loadStatus, statusOf, unmatchedStatus } from "./api-status.ts";

const modelled: StatusLevel = {
  id: "modelled",
  label: "Modelled",
  tone: "success",
  description: "Behaves like the game.",
};
const guessed: StatusLevel = {
  id: "guessed",
  label: "Guessed",
  tone: "caution",
  description: undefined,
};
const directory = mkdtempSync(join(tmpdir(), "starlight-luau-status-"));
const options: StatusOptions = {
  file: join(directory, "status.json"),
  levels: [modelled, guessed],
  unlisted: undefined,
};

function functionEntry(name: string): FunctionEntry {
  return {
    kind: "function",
    name,
    isMethod: false,
    line: 1,
    generics: [],
    genericPacks: [],
    parameters: [],
    variadic: { kind: "none" },
    returns: undefined,
  };
}

function moduleApi(name: string, functions: readonly string[]): ModuleApi {
  return {
    name,
    file: `${name}.luau`,
    requires: new Map(),
    types: [],
    functions: functions.map(functionEntry),
  };
}

afterAll(() => {
  rmSync(directory, { recursive: true, force: true });
});

function loadFixture(value: unknown, settings: StatusOptions = options): ApiStatus {
  writeFileSync(settings.file, JSON.stringify(value));
  return loadStatus(settings);
}

describe("loadStatus", () => {
  test("reads a level name or a level with a note", () => {
    const status = loadFixture({ Frame: { Show: "modelled", Hide: { level: "guessed", note: "No animation." } } });
    expect(statusOf(status, { name: "Frame" }, "Show")).toEqual({
      level: modelled,
      note: undefined,
    });
    expect(statusOf(status, { name: "Frame" }, "Hide")).toEqual({
      level: guessed,
      note: "No animation.",
    });
  });

  test("leaves unlisted functions without a status unless `unlisted` names a level", () => {
    expect(statusOf(loadFixture({}), { name: "Frame" }, "Show")).toBeUndefined();
    const fallback = loadFixture({}, { ...options, unlisted: "guessed" });
    expect(statusOf(fallback, { name: "Frame" }, "Show")).toEqual({
      level: guessed,
      note: undefined,
    });
  });

  test("rejects unknown levels and malformed entries, naming where", () => {
    expect(() => loadFixture({ Frame: { Show: "faked" } })).toThrow(
      'Frame.Show: "faked" is not one of the levels "modelled", "guessed"',
    );
    expect(() => loadFixture({ Frame: { Show: 3 } })).toThrow("Frame.Show must be a level name");
    expect(() => loadFixture({ Frame: { Show: { level: "modelled", note: 1 } } })).toThrow(
      "Frame.Show.note must be a string",
    );
    expect(() => loadFixture({ Frame: ["Show"] })).toThrow("Frame must map function names");
    expect(() => loadFixture([])).toThrow(
      expect.objectContaining({
        name: "StatusFileError",
        message: `starlight-luau: status file ${options.file}: must map module names to { function: level } objects`,
      }),
    );
    expect(() => loadFixture({}, { ...options, unlisted: "missing" })).toThrow('"missing" is not one of');
  });

  test("names a missing status file", () => {
    const file = join(directory, "missing.json");
    expect(() => loadStatus({ ...options, file })).toThrow(`status file ${file}`);
  });

  test("names the file when the JSON does not parse", () => {
    const file = join(directory, "broken.json");
    writeFileSync(file, "{ nope");
    expect(() => loadStatus({ ...options, file })).toThrow(`status file ${file}`);
  });
});

describe("unmatchedStatus", () => {
  test("lists modules and functions the API does not have", () => {
    const status = loadFixture({ Frame: { Show: "modelled", Gone: "guessed" }, Missing: { Any: "guessed" } });
    expect(unmatchedStatus(status, [moduleApi("Frame", ["Show"])])).toEqual(["Frame.Gone", "Missing"]);
  });
});
