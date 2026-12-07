import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, PolarRadiusAxis } from 'recharts';
import WidgetCard from '../components/WidgetCard';
import { computeOverallScore } from '../data';

export default function ScoreRadarWidget({ radar, loading }) {
  const data = Array.isArray(radar) ? radar : [];
  const score = computeOverallScore(data);
  const tier = score >= 80 ? 'Elite' : score >= 60 ? 'Pro' : score >= 40 ? 'Developing' : 'Needs work';
  const tierColor = score >= 80 ? '#10B981' : score >= 60 ? '#3B82F6' : score >= 40 ? '#f59e0b' : '#EF4444';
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
              <PolarGrid stroke="#1E2638" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="Score" dataKey="value" stroke="#3B82F6" fill="rgba(59,130,246,0.25)" fillOpacity={1} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="db-score-bar-row">
          <div className="db-score-bar-label">
            <span>Overall tier</span>
            <span style={{ color: tierColor, fontWeight: 700 }}>{tier}</span>
          </div>
          <div className="db-score-track">
            <div className="db-score-fill" style={{ width: `${Math.min(score, 100)}%`, background: `linear-gradient(90deg, #3B82F6, ${tierColor})` }} />
          </div>
        </div>
      </div>
    </WidgetCard>
  );
}