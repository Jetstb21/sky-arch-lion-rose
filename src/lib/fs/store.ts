import { SEED } from "./seed";
import type { FsNode } from "./types";
import { STORAGE_KEY } from "./types";

function isNode(value: unknown): value is FsNode {
  if (!value || typeof value !== "object") return false;
  const n = value as FsNode;
  return typeof n.id === "string" && typeof n.name === "string" && typeof n.kind === "string";
}

export function loadTree(): FsNode {
  if (typeof window === "undefined") return SEED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED;
    const parsed: unknown = JSON.parse(raw);
    if (isNode(parsed) && parsed.id === "root") return parsed;
  } catch {
    /* keep seed */
  }
  return SEED;
}

export function saveTree(root: FsNode) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(root));
  } catch {
    /* quota */
  }
}
