import React from 'react';
import { Modal } from './Modal';
import { GoldButton } from './GoldButton';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}) => (
  <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
    <p className="text-sm leading-relaxed text-[var(--text-cream)]">{message}</p>
    <div className="mt-6 flex items-center justify-end gap-3">
      <GoldButton type="button" variant="ghost" onClick={onCancel}>
        Cancel
      </GoldButton>
      <button
        type="button"
        onClick={onConfirm}
        className="rounded-full border border-[#A65D58]/70 bg-[#A65D58]/25 px-4 py-2 text-xs sm:text-sm font-medium text-[#F3EBDD] hover:bg-[#A65D58]/40 cursor-pointer"
      >
        {confirmLabel}
      </button>
    </div>
  </Modal>
);
