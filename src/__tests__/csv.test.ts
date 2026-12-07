import { describe, expect, it } from 'vitest';
import { exportFlashcardsToCsv, parseAndValidateCsv } from '../utils/csv';
import type { Flashcard } from '../types/flashmind';

describe('CSV Import & Export', () => {
  it('parses valid CSV rows and flags malformed rows with errors', () => {
    const csv = [
      'Question,Answer,Subject,Topic,Difficulty',
      '"What is a closure?","A function retaining lexical scope",Python,Functions,medium',
      '"Missing answer","",Python,Syntax,easy',
      '"Bad diff","Some answer",Python,Types,extreme',
    ].join('\n');

    const result = parseAndValidateCsv(csv);
    expect(result.validRows).toHaveLength(1);
    expect(result.validRows[0]).toEqual({
      question: 'What is a closure?',
      answer: 'A function retaining lexical scope',
      subject: 'Python',
      topic: 'Functions',
      difficulty: 'medium',
      explanation: undefined,
    });
    expect(result.errors).toHaveLength(2);
  });

  it('exports flashcards preserving fields and quoting commas', () => {
    const sample: Flashcard[] = [
      {
        id: '1',
        collectionId: 'c1',
        question: 'Define ACID, briefly',
        answer: 'Atomicity, Consistency, Isolation, Durability',
        subject: 'Databases',
        topic: 'Transactions',
        difficulty: 'easy',
        explanation: 'Core guarantee',
        bookmarked: false,
        status: 'new',
        easeFactor: 2.5,
        intervalDays: 0,
        repetitions: 0,
        flaggedFromQuiz: false,
        nextReviewAt: null,
        lastReviewedAt: null,
        createdAt: new Date().toISOString(),
      },
    ];
    const csv = exportFlashcardsToCsv(sample);
    const reparsed = parseAndValidateCsv(csv);
    expect(reparsed.errors).toHaveLength(0);
    expect(reparsed.validRows[0].question).toBe('Define ACID, briefly');
    expect(reparsed.validRows[0].difficulty).toBe('easy');
  });
});
