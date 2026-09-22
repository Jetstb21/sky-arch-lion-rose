import type { FsNode } from "./types";
import { ROOM_H, ROOM_W } from "./types";

export function findByPath(root: FsNode, path: string[]): FsNode {
  let node = root;
  for (const id of path) {
    const next = node.children?.find((c) => c.id === id);
    if (!next) return node;
    node = next;
  }
  return node;
}

export function cloneNode(node: FsNode): FsNode {
  return {
    ...node,
    children: node.children?.map(cloneNode),
  };
}

function mapAt(
  node: FsNode,
  path: string[],
  fn: (n: FsNode) => FsNode,
): FsNode {
  if (path.length === 0) return fn(node);
  const [head, ...rest] = path;
  return {
    ...node,
    children: node.children?.map((c) =>
      c.id === head ? mapAt(c, rest, fn) : c,
    ),
  };
}

export function addChild(
  root: FsNode,
  path: string[],
  child: FsNode,
): FsNode {
  return mapAt(root, path, (n) => ({
    ...n,
    children: [...(n.children ?? []), child],
  }));
}

export function patchNode(
  root: FsNode,
  path: string[],
  id: string,
  patch: Partial<FsNode>,
): FsNode {
  return mapAt(root, path, (n) => ({
    ...n,
    children: n.children?.map((c) => (c.id === id ? { ...c, ...patch } : c)),
  }));
}

export function placeSlot(existing: FsNode[] | undefined): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  const n = existing?.length ?? 0;
  const col = n % 3;
  const row = Math.floor(n / 3);
  return {
    x: 90 + col * 480,
    y: 120 + row * 360,
    w: 420,
    h: 280,
  };
}

export function fitZoom(viewW: number, viewH: number): number {
  return Math.min(viewW / ROOM_W, viewH / ROOM_H) * 0.9;
}
