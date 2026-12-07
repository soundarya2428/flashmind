import React, { useEffect, useState } from 'react';
import type { Collection, Difficulty, Flashcard } from '../../types/flashmind';
import { GoldButton } from '../common/GoldButton';
import { Modal } from '../common/Modal';

interface FlashcardModalProps {
  open: boolean;
  editing: Flashcard | null;
  collections: Collection[];
  defaultCollectionId?: string;
  onSave: (data: {
    collectionId: string;
    question: string;
    answer: string;
    subject: string;
    topic: string;
    difficulty: Difficulty;
    explanation?: string;
  }) => void;
  onClose: () => void;
}

export const FlashcardModal: React.FC<FlashcardModalProps> = ({
  open,
  editing,
  collections,
  defaultCollectionId,
  onSave,
  onClose,
}) => {
  const [collectionId, setCollectionId] = useState(defaultCollectionId ?? collections[0]?.id ?? '');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [explanation, setExplanation] = useState('');

  useEffect(() => {
    if (editing) {
      setCollectionId(editing.collectionId);
      setQuestion(editing.question);
      setAnswer(editing.answer);
      setSubject(editing.subject);
      setTopic(editing.topic);
      setDifficulty(editing.difficulty);
      setExplanation(editing.explanation ?? '');
    } else {
      const targetCol =
        collections.find((c) => c.id === defaultCollectionId) ?? collections[0];
      setCollectionId(targetCol?.id ?? '');
      setQuestion('');
      setAnswer('');
      setSubject(targetCol?.subject ?? '');
      setTopic('');
      setDifficulty('medium');
      setExplanation('');
    }
  }, [editing, open, collections, defaultCollectionId]);

  const handleCollectionChange = (nextId: string) => {
    setCollectionId(nextId);
    const col = collections.find((c) => c.id === nextId);
    if (col && !editing) {
      setSubject(col.subject);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim() || !collectionId) return;
    onSave({
      collectionId,
      question,
      answer,
      subject: subject || 'General',
      topic: topic || 'Core Concepts',
      difficulty,
      explanation: explanation.trim() || undefined,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Flashcard' : 'Create Flashcard'}
      subtitle="Craft a concise question and clear recall answer."
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
              Collection *
            </label>
            <select
              value={collectionId}
              onChange={(e) => handleCollectionChange(e.target.value)}
              className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
            >
              {collections.map((col) => (
                <option key={col.id} value={col.id} className="bg-[#19191E] text-[#F3EBDD]">
                  {col.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
              Difficulty *
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
            >
              <option value="easy" className="bg-[#19191E]">Easy</option>
              <option value="medium" className="bg-[#19191E]">Medium</option>
              <option value="hard" className="bg-[#19191E]">Hard</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Python"
              className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
              Topic
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Memory Management"
              className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
            Question (Front) *
          </label>
          <textarea
            rows={2}
            required
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Enter the prompt or concept question..."
            className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
            Answer (Back) *
          </label>
          <textarea
            rows={3}
            required
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Enter the clear, concise answer..."
            className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
            Explanation (Optional)
          </label>
          <input
            type="text"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Additional context shown during quiz review"
            className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <GoldButton type="button" variant="ghost" onClick={onClose}>
            Cancel
          </GoldButton>
          <GoldButton type="submit" variant="solid">
            {editing ? 'Update Card' : 'Create Card'}
          </GoldButton>
        </div>
      </form>
    </Modal>
  );
};
