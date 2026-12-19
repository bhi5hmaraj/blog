// Fill a fenced code block from a region of a source file, so a post can show
// the same code its figures run. In Markdown:
//
//   ```ts file=src/lib/spanning-trees/algorithms.ts region=wilson
//   ```
//
// copies the lines between `// #region wilson` and `// #endregion wilson`.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Paths are relative to the blog's root, two folders up from this file.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

export default function remarkIncludeCode() {
  return (tree) => {
    const walk = (node) => {
      if (node.type === "code" && node.meta && /\bfile=/.test(node.meta)) {
        const file = node.meta.match(/\bfile=(\S+)/)[1];
        const region = node.meta.match(/\bregion=(\S+)/)?.[1];
        let text = readFileSync(resolve(root, file), "utf8");
        if (region) {
          const lines = text.split("\n");
          const start = lines.findIndex((l) => l.trim() === `// #region ${region}`);
          const end = lines.findIndex((l, i) => i > start && l.trim() === `// #endregion ${region}`);
          if (start < 0 || end < 0) throw new Error(`remark-include-code: no region "${region}" in ${file}`);
          text = lines.slice(start + 1, end).join("\n");
        }
        node.value = text.replace(/\s+$/, "");
        node.meta = null;
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
