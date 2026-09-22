import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FsNode } from "@/lib/fs/types";

type NotePanelProps = {
  node: FsNode | null;
  onClose: () => void;
  onChange: (body: string) => void;
};

export function NotePanel({ node, onClose, onChange }: NotePanelProps) {
  return (
    <Dialog.Root open={!!node} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="construction-overlay" />
        <Dialog.Content className="construction-dialog" aria-describedby={undefined}>
          {node ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <Dialog.Title className="font-display text-xl font-medium tracking-tight">
                  {node.name}
                </Dialog.Title>
                <Dialog.Close asChild>
                  <Button variant="quiet" size="icon" aria-label="Close" className="size-11 shrink-0">
                    <X className="size-4" strokeWidth={1.75} />
                  </Button>
                </Dialog.Close>
              </div>
              <textarea
                className="mt-4 min-h-64 w-full resize-none rounded-lg bg-surface-raised p-4 text-sm leading-normal text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
                value={node.body ?? ""}
                onChange={(e) => onChange(e.target.value)}
                aria-label="Note"
              />
            </>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
