import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { GoldButton } from '../common/GoldButton';

interface SetGoalModalProps {
  open: boolean;
  currentGoal: number;
  onSave: (goal: number) => void;
  onClose: () => void;
}

export const SetGoalModal: React.FC<SetGoalModalProps> = ({
  open,
  currentGoal,
  onSave,
  onClose,
}) => {
  const [goalInput, setGoalInput] = useState(String(currentGoal));

  useEffect(() => {
    setGoalInput(String(currentGoal));
  }, [currentGoal, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(goalInput);
    if (!Number.isFinite(parsed) || parsed < 1) return;
    onSave(parsed);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Set Daily Study Goal"
      subtitle="Choose how many flashcards you aim to study each day."
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="daily-goal-input"
            className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]"
          >
            Daily Cards Target (1 – 200)
          </label>
          <input
            id="daily-goal-input"
            type="number"
            min={1}
            max={200}
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
            className="w-full rounded-lg border border-[#987546]/50 bg-[var(--surface-input)] px-3.5 py-2.5 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[10, 20, 30, 50].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setGoalInput(String(preset))}
              className={`rounded-full border px-3 py-1 text-xs cursor-pointer ${
                Number(goalInput) === preset
                  ? 'border-[#C49A55] bg-[#C49A55]/20 text-[#D8B779]'
                  : 'border-[#987546]/35 text-[var(--text-muted)] hover:border-[#C49A55]/60'
              }`}
            >
              {preset} cards
            </button>
          ))}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <GoldButton type="button" variant="ghost" onClick={onClose}>
            Cancel
          </GoldButton>
          <GoldButton type="submit" variant="solid">
            Save Goal
          </GoldButton>
        </div>
      </form>
    </Modal>
  );
};
