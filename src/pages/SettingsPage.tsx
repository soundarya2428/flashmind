import React, { useState } from 'react';
import { Download, Moon, RotateCcw, Sun, Upload } from 'lucide-react';
import { useFlashmind } from '../store/FlashmindContext';
import type { FlashmindState } from '../types/flashmind';
import { exportFlashcardsToCsv } from '../utils/csv';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { GoldButton } from '../components/common/GoldButton';
import { SanctuaryCard } from '../components/common/SanctuaryCard';
import { CsvImportModal } from '../components/modals/CsvImportModal';

export const SettingsPage: React.FC = () => {
  const {
    state,
    updatePreferences,
    setDailyGoal,
    setTheme,
    importCsvCards,
    importFullBackup,
    resetToDemoData,
  } = useFlashmind();

  const [name, setName] = useState(state.preferences.name);
  const [role, setRole] = useState(state.preferences.role);
  const [dailyGoalInput, setDailyGoalInput] = useState(String(state.preferences.dailyGoal));
  const [csvOpen, setCsvOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const handleSaveProfileAndGoals = (e: React.FormEvent) => {
    e.preventDefault();
    updatePreferences({
      name: name.trim() || 'Sandhya',
      role: role.trim() || 'Student',
    });
    const parsedGoal = Number(dailyGoalInput);
    if (Number.isFinite(parsedGoal) && parsedGoal >= 1) {
      setDailyGoal(parsedGoal);
    }
    setSavedNotice('Preferences saved.');
    window.setTimeout(() => setSavedNotice(''), 2500);
  };

  const handleExportJson = () => {
    const json = JSON.stringify(state, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'flashmind-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const csv = exportFlashcardsToCsv(state.flashcards);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'flashmind-all-cards.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as FlashmindState;
        if (Array.isArray(parsed.collections) && Array.isArray(parsed.flashcards)) {
          importFullBackup(parsed);
        }
      } catch {
        setSavedNotice('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5 py-3">
      <div>
        <h1 className="font-cinzel text-2xl font-semibold tracking-wide text-[var(--text-ivory)] sm:text-3xl">
          Settings
        </h1>
        <p className="font-cormorant mt-0.5 text-base italic text-[var(--text-muted)]">
          Personalize your profile, sanctuary theme, study preferences, and backups.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Profile & Daily Goal */}
        <SanctuaryCard cornerAccents className="p-5">
          <h2 className="font-cormorant mb-4 text-xl font-semibold text-[var(--text-ivory)]">
            Scholar Profile & Daily Goal
          </h2>
          <form onSubmit={handleSaveProfileAndGoals} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
                Title / Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
                Daily Study Goal (cards/day)
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={dailyGoalInput}
                onChange={(e) => setDailyGoalInput(e.target.value)}
                className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-[#9BB494]">{savedNotice}</span>
              <GoldButton type="submit" variant="solid" size="sm">
                Save Profile & Goal
              </GoldButton>
            </div>
          </form>
        </SanctuaryCard>

        {/* Theme & Study Preferences */}
        <SanctuaryCard cornerAccents className="space-y-5 p-5">
          <div>
            <h2 className="font-cormorant mb-3 text-xl font-semibold text-[var(--text-ivory)]">
              Theme Atmosphere
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center gap-2.5 rounded-xl border p-3 text-left cursor-pointer ${
                  state.preferences.theme === 'dark'
                    ? 'border-[#C49A55] bg-[#C49A55]/18'
                    : 'border-[#987546]/35 hover:border-[#C49A55]/55'
                }`}
              >
                <Moon className="h-4 w-4 text-[#D8B779]" />
                <div>
                  <p className="text-xs font-semibold text-[var(--text-ivory)]">Dark Academia</p>
                  <p className="text-[11px] text-[var(--text-muted)]">Navy, Charcoal & Gold</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center gap-2.5 rounded-xl border p-3 text-left cursor-pointer ${
                  state.preferences.theme === 'light'
                    ? 'border-[#2F4F3E] bg-[#2F4F3E]/15'
                    : 'border-[#987546]/35 hover:border-[#C49A55]/55'
                }`}
              >
                <Sun className="h-4 w-4 text-[#C49A55]" />
                <div>
                  <p className="text-xs font-semibold text-[var(--text-ivory)]">Light Parchment</p>
                  <p className="text-[11px] text-[var(--text-muted)]">Ivory, Forest & Gold</p>
                </div>
              </button>
            </div>
          </div>

          <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
            <h2 className="font-cormorant text-xl font-semibold text-[var(--text-ivory)]">
              Study & Quiz Preferences
            </h2>
            <label className="flex items-center justify-between text-xs text-[var(--text-cream)] cursor-pointer">
              <span>Shuffle deck automatically when opening Study Room</span>
              <input
                type="checkbox"
                checked={state.preferences.shuffleByDefault}
                onChange={(e) => updatePreferences({ shuffleByDefault: e.target.checked })}
                className="h-4 w-4 accent-[#C49A55]"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-[var(--text-cream)] cursor-pointer">
              <span>Show explanations after answering quiz questions</span>
              <input
                type="checkbox"
                checked={state.preferences.showExplanations}
                onChange={(e) => updatePreferences({ showExplanations: e.target.checked })}
                className="h-4 w-4 accent-[#C49A55]"
              />
            </label>
          </div>
        </SanctuaryCard>
      </div>

      {/* Data Management */}
      <SanctuaryCard className="p-5">
        <h2 className="font-cormorant mb-3 text-xl font-semibold text-[var(--text-ivory)]">
          Data Management & Backups
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <GoldButton variant="outline" size="sm" onClick={() => setCsvOpen(true)}>
            <Upload className="h-3.5 w-3.5" />
            <span>Import CSV</span>
          </GoldButton>
          <GoldButton variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-3.5 w-3.5" />
            <span>Export Flashcards CSV</span>
          </GoldButton>
          <GoldButton variant="outline" size="sm" onClick={handleExportJson}>
            <Download className="h-3.5 w-3.5" />
            <span>Download Full Backup (.json)</span>
          </GoldButton>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#987546]/50 px-3.5 py-1.5 text-xs font-medium text-[var(--text-cream)] hover:border-[#C49A55]">
            <Upload className="h-3.5 w-3.5 text-[#C49A55]" />
            <span>Restore Backup (.json)</span>
            <input type="file" accept=".json,application/json" onChange={handleImportJson} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#A65D58]/60 bg-[#A65D58]/18 px-3.5 py-1.5 text-xs font-medium text-[#D68B86] hover:bg-[#A65D58]/30 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Starter Data</span>
          </button>
        </div>
      </SanctuaryCard>

      <CsvImportModal
        open={csvOpen}
        collections={state.collections}
        onClose={() => setCsvOpen(false)}
        onImport={(colId, rows) => importCsvCards(colId, rows)}
      />

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset Sanctuary Data"
        message="This will restore the starter collections, 128 flashcards, and initial progress metrics, replacing your current local changes."
        confirmLabel="Reset Data"
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetToDemoData();
          setResetConfirmOpen(false);
        }}
      />
    </div>
  );
};
