import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('FLASHMIND Integration Workflows', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the reference dashboard layout and live calibrated KPIs', () => {
    render(<App />);

    expect(screen.getByText('FLASHMIND')).toBeInTheDocument();
    expect(screen.getByText(/Welcome to Your/i)).toBeInTheDocument();
    expect(screen.getByText('128')).toBeInTheDocument();
    expect(screen.getByText('Total Flashcards')).toBeInTheDocument();
    expect(screen.getByText('Total Collections')).toBeInTheDocument();
    expect(screen.getByText('Cards Studied')).toBeInTheDocument();
    expect(screen.getByText('92%')).toBeInTheDocument();
    expect(screen.getByText('15 / 20')).toBeInTheDocument();
    expect(screen.getByText('Python Programming')).toBeInTheDocument();
    expect(screen.getByText('Operating Systems')).toBeInTheDocument();
    expect(screen.getByText('DBMS')).toBeInTheDocument();
    expect(screen.getByText(/cards need revision/i)).toBeInTheDocument();
  });

  it('updates daily study goal via the Set Goal modal', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Set Goal/i }));
    const input = screen.getByLabelText(/Daily Cards Target/i);
    await user.clear(input);
    await user.type(input, '30');
    await user.click(screen.getByRole('button', { name: /Save Goal/i }));

    expect(screen.getByText('15 / 30')).toBeInTheDocument();
  });

  it('creates a flashcard in My Flashcards and updates Dashboard total', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /My Flashcards/i }));
    await user.click(screen.getByRole('button', { name: /Add Flashcard/i }));

    const dialog = screen.getByRole('dialog');
    await user.type(
      within(dialog).getByPlaceholderText(/Enter the prompt/i),
      'What is CAP theorem?'
    );
    await user.type(
      within(dialog).getByPlaceholderText(/Enter the clear, concise answer/i),
      'Consistency, Availability, Partition Tolerance trade-off.'
    );
    await user.click(within(dialog).getByRole('button', { name: /Create Card/i }));

    expect(screen.getByText('What is CAP theorem?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Dashboard$/i }));
    expect(screen.getByText('129')).toBeInTheDocument();
  });

  it('toggles between dark and light themes and runs Study Room flip/rating', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    await user.click(screen.getByRole('button', { name: /Switch to light theme/i }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    await user.click(screen.getByRole('button', { name: /Study Room/i }));
    await user.click(screen.getByRole('button', { name: /Show Answer/i }));
    await user.click(screen.getByRole('button', { name: /^Known$/i }));

    await user.click(screen.getByRole('button', { name: /^Dashboard$/i }));
    expect(screen.getByText('16 / 20')).toBeInTheDocument();
  });

  it('navigates through Quiz Room, Revision Room, Collections, Bookmarks, Progress, and Settings', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Collections create
    await user.click(screen.getByRole('button', { name: /My Collections/i }));
    expect(screen.getByText('Python Programming')).toBeInTheDocument();

    // Bookmarks page
    await user.click(screen.getByRole('button', { name: /Bookmarks/i }));
    expect(screen.getByRole('button', { name: /Study Bookmarked/i })).toBeInTheDocument();

    // Revision Room
    await user.click(screen.getByRole('button', { name: /Revision Room/i }));
    expect(screen.getByText(/3 cards due/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Reveal Answer/i }));
    await user.click(screen.getByRole('button', { name: /Easy/i }));
    expect(screen.getByText(/2 cards due/i)).toBeInTheDocument();

    // Quiz Room 5-question MCQ flow
    await user.click(screen.getByRole('button', { name: /Quiz Room/i }));
    await user.click(screen.getByRole('button', { name: /^5$/i }));
    await user.click(screen.getByRole('button', { name: /Start Quiz/i }));
    for (let i = 0; i < 4; i++) {
      await user.click(screen.getByRole('button', { name: /^Next$/i }));
    }
    await user.click(screen.getByRole('button', { name: /Submit Quiz/i }));
    expect(screen.getByText(/Quiz Results/i)).toBeInTheDocument();

    // My Progress & Settings
    await user.click(screen.getByRole('button', { name: /My Progress/i }));
    expect(screen.getByText(/Quiz Performance Trend/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Settings$/i }));
    expect(screen.getByText(/Data Management & Backups/i)).toBeInTheDocument();
  });
});
