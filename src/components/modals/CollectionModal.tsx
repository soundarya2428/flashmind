import React, { useEffect, useState } from 'react';
import type { Collection, CollectionIconKey } from '../../types/flashmind';
import { CollectionIcon } from '../common/CollectionIcon';
import { GoldButton } from '../common/GoldButton';
import { Modal } from '../common/Modal';

interface CollectionModalProps {
  open: boolean;
  editing: Collection | null;
  onSave: (data: {
    title: string;
    subject: string;
    description: string;
    iconKey: CollectionIconKey;
  }) => void;
  onClose: () => void;
}

const ICON_OPTIONS: Array<{ key: CollectionIconKey; label: string }> = [
  { key: 'python', label: 'Code' },
  { key: 'cpu', label: 'Systems' },
  { key: 'database', label: 'Database' },
  { key: 'algorithm', label: 'Algorithm' },
  { key: 'network', label: 'Network' },
  { key: 'architecture', label: 'Architecture' },
  { key: 'security', label: 'Security' },
  { key: 'literature', label: 'Humanities' },
  { key: 'book', label: 'General' },
];

export const CollectionModal: React.FC<CollectionModalProps> = ({
  open,
  editing,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [iconKey, setIconKey] = useState<CollectionIconKey>('book');

  useEffect(() => {
    if (editing) {
      setTitle(editing.title);
      setSubject(editing.subject);
      setDescription(editing.description);
      setIconKey(editing.iconKey);
    } else {
      setTitle('');
      setSubject('');
      setDescription('');
      setIconKey('book');
    }
  }, [editing, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title, subject: subject || 'General', description, iconKey });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Collection' : 'Create Collection'}
      subtitle="Organize your flashcards into focused study volumes."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
            Collection Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Distributed Systems"
            className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3.5 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
            Subject *
          </label>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g., Systems, Python, Databases"
            className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3.5 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
            Description
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief overview of topics covered..."
            className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3.5 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
            Emblem Icon
          </label>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {ICON_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setIconKey(opt.key)}
                className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-[11px] cursor-pointer ${
                  iconKey === opt.key
                    ? 'border-[#C49A55] bg-[#C49A55]/18 text-[#D8B779]'
                    : 'border-[#987546]/30 text-[var(--text-muted)] hover:border-[#C49A55]/50'
                }`}
              >
                <CollectionIcon iconKey={opt.key} className="h-4 w-4" />
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <GoldButton type="button" variant="ghost" onClick={onClose}>
            Cancel
          </GoldButton>
          <GoldButton type="submit" variant="solid">
            {editing ? 'Save Changes' : 'Create Collection'}
          </GoldButton>
        </div>
      </form>
    </Modal>
  );
};
