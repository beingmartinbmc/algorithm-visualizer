interface LayoutNode {
  left: LayoutNode | null;
  right: LayoutNode | null;
  x: number;
  y: number;
}

/** Inorder ranks keep siblings at least two slots apart even in deep, uneven trees. */
export function assignPositions(root: LayoutNode) {
  const nodes: LayoutNode[] = [];
  function place(node: LayoutNode | null, depth: number) {
    if (!node) return;
    place(node.left, depth + 1);
    node.x = nodes.length * 32;
    node.y = depth * 70;
    nodes.push(node);
    place(node.right, depth + 1);
  }
  place(root, 0);
  const origin = root.x;
  for (const node of nodes) node.x -= origin;
}
