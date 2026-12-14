import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import WidgetCard from '../components/WidgetCard';
import { formatMoney } from '../data';

export default function CumulativePnlChart({ data, loading }) {
  const empty = !Array.isArray(data) || data.length === 0;

  const hasPositive = data.some(d => d.cumulative >= 0);
  const hasNegative = data.some(d => d.cumulative <= 0);
  const peak = Math.max(...data.map(d => d.cumulative));

  return (
    <WidgetCard
      title="Daily Net Cumulative P&L"
      span={12}
      minHeight={320}
      loading={loading}
      tooltip="Cumulative equity from daily closed trades."
    >
      {empty ? <div className="db-empty-state">No data for this period.</div> : (
      <div className="db-cpnl-wrap">
        <div className="db-cpnl-stats">
          <div className="db-stat">
            <div className="db-stat-val">{formatMoney(peak)}</div>
            <div className="db-stat-lbl">Peak Equity</div>
          </div>
          <div className="db-stat">
            <div className="db-stat-val">{data.length} days</div>
            <div className="db-stat-lbl">Tracked</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="positiveGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-pos-soft)" stopOpacity={0.45} />
                <stop offset="100%" stopColor="var(--color-pos-soft)" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="negativeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-neg-soft)" stopOpacity={0.45} />
                <stop offset="100%" stopColor="var(--color-neg-soft)" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4 4" stroke="var(--color-line-strong)" />
            <XAxis dataKey="label" stroke="var(--color-line-strong)" tick={{ fontSize: 11, fill: 'var(--color-text-dim)' }} domain={['dataMin', 'dataMax']} />
            <YAxis stroke="var(--color-line-strong)" tick={{ fontSize: 11, fill: 'var(--color-text-dim)' }} tickFormatter={(v) => `$${Math.round(v)}`} domain={false} width={64} />
            <Tooltip
              contentStyle={{ background: 'var(--color-surface-deep)', border: '1px solid var(--color-line-strong)', borderRadius: 10, color: 'var(--color-text-strong)', fontSize: 12 }}
              itemStyle={{ color: 'var(--color-text-dim)', marginBottom: 4 }}
              labelStyle={{ color: 'var(--color-text-strong)', marginBottom: 4, fontWeight: 600 }}
            >
              {({ active, dataPoint }) => {
                if (!active || !dataPoint) return null;
                const { cumulative, daily } = dataPoint;
                return (
                  <div className="db-tooltip">
                    <div className="tt-date">
                      {new Date(dataPoint.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}
                    </div>
                    <div className="tt-row">
                      <span className="tt-key">Daily</span>
                      <span className={`tt-val ${daily >= 0 ? 'is-pos' : 'is-neg'}`}>{formatMoney(daily)}</span>
                    </div>
                    <div className="tt-row">
                      <span className="tt-key">Cumulative</span>
                      <span className={`tt-val ${cumulative >= 0 ? 'is-pos' : 'is-neg'}`}>{formatMoney(cumulative)}</span>
                    </div>
                  </div>
                );
              }}
            </Tooltip>
            {hasPositive && hasNegative ? (
              <>
                <Area
                  type="monotone"
                  dataKey="cumulative"
                  domain={{ y: [0, null] }}
                  stroke="var(--color-pos-soft)"
                  strokeWidth={2}
                  fill="url(#positiveGradient)"
                />
                <Area
                  type="monotone"
                  dataKey="cumulative"
                  domain={{ y: [null, 0] }}
                  stroke="var(--color-neg-soft)"
                  strokeWidth={2}
                  fill="url(#negativeGradient)"
                />
              </>
            ) : hasPositive ? (
              <Area
                type="monotone"
                dataKey="cumulative"
                domain={{ y: [0, null] }}
                stroke="var(--color-pos-soft)"
                strokeWidth={2}
                fill="url(#positiveGradient)"
              />
            ) : (
              <Area
                type="monotone"
                dataKey="cumulative"
                domain={{ y: [null, 0] }}
                stroke="var(--color-neg-soft)"
                strokeWidth={2}
                fill="url(#negativeGradient)"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      )}
    </WidgetCard>
  );
}