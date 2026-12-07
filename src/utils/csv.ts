import type { Difficulty, Flashcard } from '../types/flashmind';

export interface ParsedCsvCard {
  question: string;
  answer: string;
  subject: string;
  topic: string;
  difficulty: Difficulty;
  explanation?: string;
}

export interface CsvParseResult {
  validRows: ParsedCsvCard[];
  errors: Array<{ rowNumber: number; message: string }>;
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportFlashcardsToCsv(flashcards: Flashcard[]): string {
  const headers = ['Question', 'Answer', 'Subject', 'Topic', 'Difficulty', 'Explanation'];
  const rows = flashcards.map((c) =>
    [
      escapeCsvCell(c.question),
      escapeCsvCell(c.answer),
      escapeCsvCell(c.subject),
      escapeCsvCell(c.topic),
      escapeCsvCell(c.difficulty),
      escapeCsvCell(c.explanation ?? ''),
    ].join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseAndValidateCsv(rawText: string): CsvParseResult {
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) {
    return { validRows: [], errors: [{ rowNumber: 1, message: 'CSV file is empty.' }] };
  }

  const lines = normalized.split('\n').filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    return {
      validRows: [],
      errors: [{ rowNumber: 1, message: 'CSV must include a header row and at least one data row.' }],
    };
  }

  const headerCells = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const qIdx = headerCells.findIndex((h) => h === 'question' || h === 'front');
  const aIdx = headerCells.findIndex((h) => h === 'answer' || h === 'back');
  const sIdx = headerCells.findIndex((h) => h === 'subject' || h === 'category' || h === 'collection');
  const tIdx = headerCells.findIndex((h) => h === 'topic');
  const dIdx = headerCells.findIndex((h) => h === 'difficulty');
  const eIdx = headerCells.findIndex((h) => h === 'explanation');

  if (qIdx === -1 || aIdx === -1) {
    return {
      validRows: [],
      errors: [
        {
          rowNumber: 1,
          message: 'Missing required columns: "Question" and "Answer" headers are required.',
        },
      ],
    };
  }

  const validRows: ParsedCsvCard[] = [];
  const errors: Array<{ rowNumber: number; message: string }> = [];

  for (let i = 1; i < lines.length; i++) {
    const rowNumber = i + 1;
    const cells = parseCsvLine(lines[i]);
    const question = cells[qIdx] ?? '';
    const answer = cells[aIdx] ?? '';
    const subject = (sIdx !== -1 ? cells[sIdx] : '') || 'General Studies';
    const topic = (tIdx !== -1 ? cells[tIdx] : '') || 'Core Concepts';
    const rawDiff = (dIdx !== -1 ? cells[dIdx] : 'medium').toLowerCase();
    const explanation = eIdx !== -1 ? cells[eIdx] : undefined;

    if (!question || !answer) {
      errors.push({
        rowNumber,
        message: `Row ${rowNumber}: Both Question and Answer are required.`,
      });
      continue;
    }

    if (rawDiff && !['easy', 'medium', 'hard'].includes(rawDiff)) {
      errors.push({
        rowNumber,
        message: `Row ${rowNumber}: Invalid difficulty "${rawDiff}". Expected easy, medium, or hard.`,
      });
      continue;
    }

    validRows.push({
      question,
      answer,
      subject,
      topic,
      difficulty: (rawDiff || 'medium') as Difficulty,
      explanation: explanation || undefined,
    });
  }

  return { validRows, errors };
}
