import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, PolarRadiusAxis } from 'recharts';
import WidgetCard from '../components/WidgetCard';
import { computeOverallScore } from '../data';

export default function ScoreRadarWidget({ radar, loading }) {
  const data = Array.isArray(radar) ? radar : [];
  const score = computeOverallScore(data);
  const tier = score >= 80 ? 'Elite' : score >= 60 ? 'Pro' : score >= 40 ? 'Developing' : 'Needs work';
  const tierColor = score >= 80 ? 'var(--color-pos-soft)' : score >= 60 ? 'var(--color-accent-soft)' : score >= 40 ? 'var(--color-warning)' : 'var(--color-neg-soft)';
  return (
    <WidgetCard
      title="Performance Score Radar"
      span={5}
      minHeight={360}
      loading={loading}
      tooltip="Skor komposit dari 6 metrik performa."
      action={<span className="db-score-badge" style={{ borderColor: `${tierColor}55`, color: tierColor }}>{score.toFixed(1)} / 100</span>}
    >
      <div className="db-radar-wrap">
        <div className="db-radar-chart">
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={data} outerRadius="72%">
              <PolarGrid stroke="var(--color-line-strong)" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--color-text-dim)', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="Score" dataKey="value" stroke="var(--color-accent-soft)" fill="var(--color-accent-soft)" fillOpacity={1} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="db-score-bar-row">
          <div className="db-score-bar-label">
            <span>Overall tier</span>
            <span style={{ color: tierColor, fontWeight: 700 }}>{tier}</span>
          </div>
          <div className="db-score-track">
            <div className="db-score-fill" style={{ width: `${Math.min(score, 100)}%`, background: `linear-gradient(90deg, var(--color-accent-soft), ${tierColor})` }} />
          </div>
        </div>
      </div>
    </WidgetCard>
  );
}