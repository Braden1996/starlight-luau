import type { Doc } from "../render/doc.ts";
import { INDENT_WIDTH, layout } from "../render/layout.ts";

export function layoutAsText(doc: Doc, width: number): string {
  return layout(doc, width)
    .map((laidOut) => " ".repeat(laidOut.depth * INDENT_WIDTH) + laidOut.tokens.map((token) => token.text).join(""))
    .join("\n");
}
