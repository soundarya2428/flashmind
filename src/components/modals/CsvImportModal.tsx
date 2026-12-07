import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Upload } from 'lucide-react';
import type { Collection } from '../../types/flashmind';
import { parseAndValidateCsv, type CsvParseResult } from '../../utils/csv';
import { DifficultyBadge } from '../common/DifficultyBadge';
import { GoldButton } from '../common/GoldButton';
import { Modal } from '../common/Modal';

interface CsvImportModalProps {
  open: boolean;
  collections: Collection[];
  onImport: (collectionId: string, rows: CsvParseResult['validRows']) => void;
  onClose: () => void;
}

export const CsvImportModal: React.FC<CsvImportModalProps> = ({
  open,
  collections,
  onImport,
  onClose,
}) => {
  const [targetCollectionId, setTargetCollectionId] = useState(collections[0]?.id ?? '');
  const [parseResult, setParseResult] = useState<CsvParseResult | null>(null);
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setParseResult(parseAndValidateCsv(text));
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (!parseResult || parseResult.validRows.length === 0) return;
    const colId = targetCollectionId || collections[0]?.id;
    if (!colId) return;
    onImport(colId, parseResult.validRows);
    setParseResult(null);
    setFileName('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import Flashcards from CSV"
      subtitle="Columns supported: Question, Answer, Subject, Topic, Difficulty (easy|medium|hard), Explanation."
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
              Destination Collection
            </label>
            <select
              value={targetCollectionId || collections[0]?.id || ''}
              onChange={(e) => setTargetCollectionId(e.target.value)}
              className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
            >
              {collections.map((col) => (
                <option key={col.id} value={col.id} className="bg-[#19191E]">
                  {col.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
              Select CSV File
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#C49A55]/55 bg-[var(--surface-input)] px-3 py-2 text-xs text-[var(--text-cream)] hover:border-[#D8B779]">
              <Upload className="h-4 w-4 text-[#C49A55]" />
              <span className="truncate">{fileName || 'Choose .csv file'}</span>
              <input type="file" accept=".csv,text/csv" onChange={handleFileChange} className="hidden" />
            </label>
          </div>
        </div>

        {parseResult && (
          <div className="space-y-3">
            {parseResult.errors.length > 0 && (
              <div className="rounded-lg border border-[#A65D58]/55 bg-[#A65D58]/15 p-3 text-xs text-[#E7DDCD]">
                <div className="mb-1 flex items-center gap-1.5 font-semibold text-[#D68B86]">
                  <AlertCircle className="h-4 w-4" />
                  <span>{parseResult.errors.length} validation issue(s) found</span>
                </div>
                <ul className="max-h-24 list-disc space-y-0.5 overflow-y-auto pl-5">
                  {parseResult.errors.map((err, i) => (
                    <li key={i}>{err.message}</li>
                  ))}
                </ul>
              </div>
            )}

            {parseResult.validRows.length > 0 && (
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#9BB494]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{parseResult.validRows.length} valid cards ready to preview & import</span>
                </div>
                <div className="max-h-56 overflow-auto rounded-lg border border-[#987546]/35">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#987546]/30 bg-black/25 text-[var(--text-muted)]">
                      <tr>
                        <th className="px-3 py-2">Question</th>
                        <th className="px-3 py-2">Subject</th>
                        <th className="px-3 py-2">Difficulty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#987546]/20">
                      {parseResult.validRows.slice(0, 12).map((row, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2 text-[var(--text-ivory)]">{row.question}</td>
                          <td className="px-3 py-2 text-[var(--text-muted)]">{row.subject}</td>
                          <td className="px-3 py-2">
                            <DifficultyBadge difficulty={row.difficulty} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <GoldButton type="button" variant="ghost" onClick={onClose}>
            Cancel
          </GoldButton>
          <GoldButton
            type="button"
            variant="solid"
            disabled={!parseResult || parseResult.validRows.length === 0}
            onClick={handleConfirmImport}
          >
            Import {parseResult?.validRows.length ? `${parseResult.validRows.length} Cards` : ''}
          </GoldButton>
        </div>
      </div>
    </Modal>
  );
};
