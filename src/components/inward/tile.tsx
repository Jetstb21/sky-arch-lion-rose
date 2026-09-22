import { ROOM_H, ROOM_W, type FsNode } from "@/lib/fs/types";
import { cn } from "@/lib/utils";

const TONE: Record<FsNode["tone"], string> = {
  warm: "bg-tone-warm",
  cool: "bg-tone-cool",
  ink: "bg-tone-ink",
  stone: "bg-tone-stone",
};

type TileProps = {
  node: FsNode;
  onOpen: (node: FsNode) => void;
};

export function Tile({ node, onOpen }: TileProps) {
  const kids = node.children ?? [];
  const preview =
    node.kind === "note" ? (node.body ?? "").split("\n").filter(Boolean)[0] : null;

  return (
    <button
      type="button"
      data-node={node.id}
      onClick={(e) => {
        if (e.detail === 0) onOpen(node);
      }}
      className={cn(
        "inward-tile absolute overflow-hidden rounded-xl p-5 text-left shadow-border",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70",
        TONE[node.tone],
      )}
      style={{
        left: node.x,
        top: node.y,
        width: node.w,
        height: node.h,
      }}
    >
      <p className="text-xs font-medium text-muted">
        {node.kind === "folder"
          ? kids.length
            ? `${kids.length} inside`
            : "Empty"
          : node.kind === "fractal"
            ? "The set"
            : "Note"}
      </p>
      <h2 className="font-display mt-1 text-2xl font-medium tracking-tight text-fg sm:text-3xl">
        {node.name}
      </h2>
      {preview ? (
        <p className="mt-3 max-w-prose text-sm leading-normal text-muted">{preview}</p>
      ) : null}
      {node.kind === "folder" && kids.length > 0 ? (
        <div className="inward-plan" aria-hidden>
          {kids.map((child) => (
            <span
              key={child.id}
              className="inward-plan-cell"
              style={{
                left: `${(child.x / ROOM_W) * 100}%`,
                top: `${(child.y / ROOM_H) * 100}%`,
                width: `${(child.w / ROOM_W) * 100}%`,
                height: `${(child.h / ROOM_H) * 100}%`,
              }}
            />
          ))}
        </div>
      ) : null}
      {node.kind === "fractal" ? <div className="inward-cardioid" aria-hidden /> : null}
    </button>
  );
}
