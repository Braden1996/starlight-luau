import { describe, expect, test } from "bun:test";

import type { FunctionEntry, ModuleApi } from "../model/module-api.ts";
import type { ApiStatus, StatusLevel } from "../status/api-status.ts";
import { moduleStatusSummary, statusLegend, statusLine } from "./status-badge.ts";

const modelled: StatusLevel = {
  id: "modelled",
  label: "Modelled",
  tone: "success",
  description: "Behaves like the game.",
};
const notFaked: StatusLevel = {
  id: "not-faked",
  label: "Not <faked>",
  tone: "danger",
  description: undefined,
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

const frame: ModuleApi = {
  name: "Frame",
  file: "Frame.luau",
  requires: new Map(),
  types: [],
  functions: ["Show", "Hide", "SetAlpha"].map(functionEntry),
};

const modelledBadge =
  '<span class="sl-luau-status sl-luau-status-success" data-status="modelled" title="Behaves like the game.">Modelled</span>';
const notFakedBadge =
  '<span class="sl-luau-status sl-luau-status-danger" data-status="not-faked">Not &lt;faked&gt;</span>';

describe("statusLine", () => {
  test("renders the label with the tone class, the level id and the description as a tooltip", () => {
    expect(statusLine({ level: modelled, note: undefined })).toBe(
      `<p class="sl-luau-status-line">${modelledBadge}</p>`,
    );
  });

  test("escapes the label and leaves out an absent description", () => {
    expect(statusLine({ level: notFaked, note: undefined })).toBe(
      `<p class="sl-luau-status-line">${notFakedBadge}</p>`,
    );
  });

  test("is absent without a status, and carries the escaped note when there is one", () => {
    expect(statusLine(undefined)).toBeUndefined();
    expect(statusLine({ level: modelled, note: "Ignores <alpha>." })).toBe(
      `<p class="sl-luau-status-line">${modelledBadge} Ignores &lt;alpha&gt;.</p>`,
    );
  });
});

describe("module summaries", () => {
  const listed = new Map([
    ["Show", { level: modelled, note: undefined }],
    ["Hide", { level: modelled, note: undefined }],
  ]);
  const status: ApiStatus = {
    levels: [modelled, notFaked],
    unlisted: notFaked,
    modules: new Map([[frame.name, listed]]),
  };

  test("omit zero-count levels and leave modules without functions empty", () => {
    expect(moduleStatusSummary({ ...status, unlisted: undefined }, frame)).toBe(`${modelledBadge} 2`);
    expect(moduleStatusSummary(status, { ...frame, functions: [] })).toBe("");
  });

  test("render counts in level order, including unlisted functions", () => {
    expect(moduleStatusSummary(status, frame)).toBe(`${modelledBadge} 2 ${notFakedBadge} 1`);
  });

  test("come with a legend of every level", () => {
    const legend = statusLegend(status);
    expect(legend).toContain(`<tr><td>${modelledBadge}</td><td>Behaves like the game.</td></tr>`);
    expect(legend).toContain(`<tr><td>${notFakedBadge}</td><td></td></tr>`);
  });
});
