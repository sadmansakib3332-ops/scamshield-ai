import { AlertTriangle, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
export function ConfirmDialog({
  title,
  description,
  open,
  onClose,
  onConfirm,
  pending,
}: {
  title: string;
  description: string;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  pending: boolean;
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(value) => {
        if (!value && !pending) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-backdrop" />
        <Dialog.Content className="dialog-content">
          <Dialog.Close
            className="dialog-close icon-button"
            aria-label="Close confirmation"
            disabled={pending}
          >
            <X size={18} />
          </Dialog.Close>
          <AlertTriangle size={27} className="text-warning" />
          <Dialog.Title>{title}</Dialog.Title>
          <Dialog.Description>{description}</Dialog.Description>
          <div className="dialog-buttons">
            <button type="button" className="secondary-button" onClick={onClose} disabled={pending}>
              Cancel
            </button>
            <button type="button" className="danger-button" disabled={pending} onClick={onConfirm}>
              {pending ? "Deleting…" : "Delete permanently"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
