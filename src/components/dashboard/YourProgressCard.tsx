import React from 'react';
import { BarChart3 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import { SanctuaryCard } from '../common/SanctuaryCard';
import type { DashboardMetrics } from '../../utils/analytics';

interface YourProgressCardProps {
  weeklyProgress: DashboardMetrics['weeklyProgress'];
}

export const YourProgressCard: React.FC<YourProgressCardProps> = ({ weeklyProgress }) => {
  const getBarColor = (tone: 'purple' | 'gold' | 'bronze') => {
    switch (tone) {
      case 'gold':
        return '#C49A55';
      case 'bronze':
        return '#987546';
      case 'purple':
      default:
        return '#786992';
    }
  };

  return (
    <SanctuaryCard cornerAccents className="flex flex-col justify-between p-5 min-h-[200px]">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#C49A55]" />
          <h2 className="font-cormorant text-xl font-semibold text-[var(--text-ivory)]">
            Your Progress
          </h2>
        </div>
        <span className="text-[11px] text-[var(--text-muted)]">Weekly Cards</span>
      </div>

      <div className="h-36 w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={140}>
          <BarChart data={weeklyProgress} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
            <CartesianGrid
              stroke="rgba(152, 117, 70, 0.14)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#A9A29A', fontSize: 11 }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(196, 154, 85, 0.08)' }}
              contentStyle={{
                backgroundColor: '#19191E',
                border: '1px solid rgba(196, 154, 85, 0.45)',
                borderRadius: '8px',
                color: '#F3EBDD',
                fontSize: '12px',
              }}
              formatter={(value: number) => [`${value} cards`, 'Studied']}
              labelFormatter={(_, payload) => payload?.[0]?.payload?.fullDay ?? ''}
            />
            <Bar dataKey="cards" radius={[4, 4, 0, 0]} maxBarSize={22}>
              {weeklyProgress.map((entry) => (
                <Cell key={entry.dateKey} fill={getBarColor(entry.tone)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </SanctuaryCard>
  );
};
