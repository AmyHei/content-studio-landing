type HastNode = {
  type?: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

function textOf(node: HastNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

function findAll(node: HastNode, tag: string, found: HastNode[] = []): HastNode[] {
  if (node.tagName === tag) found.push(node);
  for (const child of node.children ?? []) findAll(child, tag, found);
  return found;
}

/** Put column names on markdown table cells so mobile cards do not need JavaScript. */
export function rehypeTableLabels() {
  return (tree: HastNode) => {
    for (const table of findAll(tree, "table")) {
      const headers = findAll(table, "th").map((th) => textOf(th).trim());
      if (!headers.length) continue;
      for (const row of findAll(table, "tr")) {
        const cells = (row.children ?? []).filter((child) => child.tagName === "td");
        cells.forEach((cell, index) => {
          const label = headers[index];
          if (!label) return;
          cell.properties = { ...(cell.properties ?? {}), "data-label": label };
        });
      }
    }
  };
}
