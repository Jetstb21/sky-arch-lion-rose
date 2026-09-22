import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CATEGORY_META } from "@/lib/earth/categories";
import { formatDay, dayKey } from "@/lib/earth/cluster";
import type { EarthFile } from "@/lib/earth/types";

type FilePanelProps = {
  file: EarthFile | null;
  onClose: () => void;
  onChange: (patch: Partial<EarthFile>) => void;
};

export function FilePanel({ file, onClose, onChange }: FilePanelProps) {
  return (
    <Dialog.Root open={!!file} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="construction-overlay" />
        <Dialog.Content className="construction-dialog" aria-describedby={undefined}>
          {file ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted">
                    #{file.seq} · {formatDay(dayKey(file.createdAt))} ·{" "}
                    {CATEGORY_META[file.category].label}
                  </p>
                  <Dialog.Title className="sr-only">{file.name}</Dialog.Title>
                  <input
                    className="font-display mt-1 w-full bg-transparent text-xl font-medium tracking-tight text-fg outline-none"
                    value={file.name}
                    onChange={(e) => onChange({ name: e.target.value })}
                    aria-label="Name"
                  />
                </div>
                <Dialog.Close asChild>
                  <Button variant="quiet" size="icon" aria-label="Close" className="size-11 shrink-0">
                    <X className="size-4" strokeWidth={1.75} />
                  </Button>
                </Dialog.Close>
              </div>
              <textarea
                className="mt-4 min-h-64 w-full resize-none rounded-lg bg-surface-raised p-4 text-sm leading-normal text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
                value={file.body}
                onChange={(e) => onChange({ body: e.target.value })}
                aria-label="File"
              />
            </>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
