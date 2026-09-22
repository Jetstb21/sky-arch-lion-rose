import type { CategoryId } from "./types";

export const CATEGORY_META: Record<
  CategoryId,
  { label: string; token: string }
> = {
  studio: { label: "Studio", token: "var(--color-cat-studio)" },
  field: { label: "Field", token: "var(--color-cat-field)" },
  letters: { label: "Letters", token: "var(--color-cat-letters)" },
  settings: { label: "Settings", token: "var(--color-cat-settings)" },
  keep: { label: "Keep", token: "var(--color-cat-keep)" },
};