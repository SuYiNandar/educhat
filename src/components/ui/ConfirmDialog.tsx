"use client";
import { useState } from "react";
import Modal from "./Modal";
import Button from "./Button";
export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  destructive = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const close = () => {
    if (!busy) {
      setError("");
      onClose();
    }
  };
  const confirm = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      onClose();
    } catch {
      setError("The action could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title={title}
      description={description}
      role="alertdialog"
      dismissible={!busy}
    >
      {error && (
        <p role="alert" className="mb-4 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-3">
        <Button data-autofocus variant="ghost" disabled={busy} onClick={close}>
          Cancel
        </Button>
        <Button
          variant={destructive ? "danger" : "primary"}
          loading={busy}
          onClick={confirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
