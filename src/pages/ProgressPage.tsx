import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, CheckCircle2, Flame, Layers, Target, XCircle } from 'lucide-react';
import { useFlashmind } from '../store/FlashmindContext';
import { formatRelativeTime } from '../utils/date';
import { ProgressBar } from '../components/common/ProgressBar';
import { SanctuaryCard } from '../components/common/SanctuaryCard';

export const ProgressPage: React.FC = () => {
  const { state, metrics } = useFlashmind();

  const totalQuizQuestions = state.quizAttempts.reduce((acc, q) => acc + q.totalQuestions, 0);
  const totalCorrect = state.quizAttempts.reduce((acc, q) => acc + q.correctCount, 0);
  const totalIncorrect = Math.max(0, totalQuizQuestions - totalCorrect);

  const quizChartData = [...state.quizAttempts]
    .slice(0, 10)
    .reverse()
    .map((q, idx) => ({
      label: `#${idx + 1}`,
      title: q.collectionTitle,
      accuracy: q.accuracy,
    }));

  return (
    <div className="space-y-5 py-3">
      <div>
        <h1 className="font-cinzel text-2xl font-semibold tracking-wide text-[var(--text-ivory)] sm:text-3xl">
          My Progress
        </h1>
        <p className="font-cormorant mt-0.5 text-base italic text-[var(--text-muted)]">
          Scholarly analytics across study sessions, quiz performance, and subject mastery.
        </p>
      </div>

      {/* Top Analytics KPIs */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        <SanctuaryCard className="p-4">
          <Layers className="mb-2 h-4 w-4 text-[#C49A55]" />
          <p className="font-cormorant text-2xl font-semibold text-[var(--text-ivory)] tabular-nums">
            {metrics.cardsStudied}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">Cards Studied</p>
        </SanctuaryCard>

        <SanctuaryCard className="p-4">
          <Award className="mb-2 h-4 w-4 text-[#C49A55]" />
          <p className="font-cormorant text-2xl font-semibold text-[var(--text-ivory)] tabular-nums">
            {state.studySessions.length}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">Study Sessions</p>
        </SanctuaryCard>

        <SanctuaryCard className="p-4">
          <Target className="mb-2 h-4 w-4 text-[#C49A55]" />
          <p className="font-cormorant text-2xl font-semibold text-[var(--text-ivory)] tabular-nums">
            {metrics.quizAccuracy}%
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">Quiz Accuracy</p>
        </SanctuaryCard>

        <SanctuaryCard className="p-4">
          <CheckCircle2 className="mb-2 h-4 w-4 text-[#788C72]" />
          <p className="font-cormorant text-2xl font-semibold text-[#9BB494] tabular-nums">
            {totalCorrect}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">Correct Answers</p>
        </SanctuaryCard>

        <SanctuaryCard className="p-4">
          <XCircle className="mb-2 h-4 w-4 text-[#A65D58]" />
          <p className="font-cormorant text-2xl font-semibold text-[#D68B86] tabular-nums">
            {totalIncorrect}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">Incorrect Answers</p>
        </SanctuaryCard>

        <SanctuaryCard variant="burgundy" className="p-4">
          <Flame className="mb-2 h-4 w-4 text-[#D8B779]" />
          <p className="font-cormorant text-2xl font-semibold text-[var(--text-ivory)] tabular-nums">
            {metrics.currentStreak}d / {metrics.longestStreak}d
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">Current / Best Streak</p>
        </SanctuaryCard>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SanctuaryCard cornerAccents className="p-5">
          <h2 className="font-cormorant mb-3 text-xl font-semibold text-[var(--text-ivory)]">
            Weekly Activity
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
              <BarChart data={metrics.weeklyProgress}>
                <CartesianGrid stroke="rgba(152,117,70,0.16)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: '#A9A29A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#A9A29A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#19191E',
                    border: '1px solid rgba(196,154,85,0.45)',
                    borderRadius: '8px',
                    color: '#F3EBDD',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="cards" radius={[4, 4, 0, 0]} maxBarSize={28}>
                  {metrics.weeklyProgress.map((entry) => (
                    <Cell
                      key={entry.dateKey}
                      fill={
                        entry.tone === 'gold'
                          ? '#C49A55'
                          : entry.tone === 'bronze'
                            ? '#987546'
                            : '#786992'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SanctuaryCard>

        <SanctuaryCard cornerAccents className="p-5">
          <h2 className="font-cormorant mb-3 text-xl font-semibold text-[var(--text-ivory)]">
            Quiz Performance Trend
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
              <LineChart data={quizChartData}>
                <CartesianGrid stroke="rgba(152,117,70,0.16)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#A9A29A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#A9A29A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#19191E',
                    border: '1px solid rgba(196,154,85,0.45)',
                    borderRadius: '8px',
                    color: '#F3EBDD',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [`${value}%`, 'Accuracy']}
                />
                <Line
                  type="monotone"
                  dataKey="accuracy"
                  stroke="#D8B779"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#C49A55', stroke: '#19191E', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SanctuaryCard>
      </div>

      {/* Subject Accuracy Chart + Subject Breakdown + Activity History */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SanctuaryCard cornerAccents className="p-5 lg:col-span-7">
          <h2 className="font-cormorant mb-3 text-xl font-semibold text-[var(--text-ivory)]">
            Subject Mastery & Accuracy
          </h2>
          <div className="mb-4 h-48 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={180}>
              <BarChart data={metrics.subjectPerformance}>
                <CartesianGrid stroke="rgba(152,117,70,0.16)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="subject" tick={{ fill: '#A9A29A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#A9A29A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#19191E',
                    border: '1px solid rgba(196,154,85,0.45)',
                    borderRadius: '8px',
                    color: '#F3EBDD',
                    fontSize: '12px',
                  }}
                  formatter={(v: number) => [`${v}%`, 'Progress']}
                />
                <Bar dataKey="progressPercent" fill="#C49A55" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2.5">
            {metrics.subjectPerformance.map((sub) => (
              <div key={sub.subject} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text-ivory)]">{sub.subject}</span>
                  <span className="text-[var(--text-muted)]">
                    {sub.studiedCards}/{sub.totalCards} studied ({sub.progressPercent}%)
                  </span>
                </div>
                <ProgressBar percentage={sub.progressPercent} />
              </div>
            ))}
          </div>
        </SanctuaryCard>

        <SanctuaryCard className="p-5 lg:col-span-5">
          <h2 className="font-cormorant mb-3 text-xl font-semibold text-[var(--text-ivory)]">
            Complete Activity Log
          </h2>
          <div className="max-h-80 divide-y divide-[#987546]/20 overflow-y-auto pr-1">
            {state.activities.map((act) => (
              <div key={act.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                <span className="text-[var(--text-cream)]">{act.description}</span>
                <span className="shrink-0 text-[11px] text-[var(--text-muted)]">
                  {formatRelativeTime(act.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </SanctuaryCard>
      </div>
    </div>
  );
};
