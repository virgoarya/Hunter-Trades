import { useState } from 'react';
import {
  positionSize, riskReward, pipValue, riskOfRuin, drawdownRecovery, kelly,
  breakEvenWinRate, expectancy, liquidationPrice, atrPositionSize, portfolioRisk,
  pivotPoints, fibonacciRetracement
} from '@/utils/calculators.mjs';

const num = (v) => (v === '' || v === null || Number.isNaN(Number(v)) ? 0 : Number(v));
const fmt = (v, digits = 2) => (Number.isFinite(v) ? v.toLocaleString('id-ID', { maximumFractionDigits: digits }) : '-');

function Field({ label, value, onChange, placeholder = '0', step = 'any' }) {
  return (
    <label className="calc-field">
      <span className="calc-field-label">{label}</span>
      <input
        type="number"
        step={step}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function Result({ label, value }) {
  return (
    <div className="calc-result">
      <span>{label}</span>
      <strong className="font-weight-bold">{value}</strong>
    </div>
  );
}

export default function Calculators() {
  // 1. Position size
  const [riskAmount, setRiskAmount] = useState('100000');
  const [entry, setEntry] = useState('50000');
  const [stopLoss, setStopLoss] = useState('49000');

  // 2. R:R
  const [rrEntry, setRrEntry] = useState('50000');
  const [rrStop, setRrStop] = useState('49000');
  const [rrTarget, setRrTarget] = useState('52000');

  // 3. Pip value
  const [pipSize, setPipSize] = useState('0.0001');
  const [lots, setLots] = useState('1');

  // 4. Risk of ruin
  const [orWinRate, setOrWinRate] = useState('0.5');
  const [orRR, setOrRR] = useState('1.5');
  const [orTrades, setOrTrades] = useState('100');

  // 5. Drawdown recovery
  const [peak, setPeak] = useState('1000000');
  const [trough, setTrough] = useState('950000');

  // 6. Kelly
  const [kellyWin, setKellyWin] = useState('0.55');
  const [kellyRR, setKellyRR] = useState('2');

  // 7. Break-even win rate
  const [beRR, setBeRR] = useState('2');

  // 8. Expectancy
  const [exWin, setExWin] = useState('0.5');
  const [exRR, setExRR] = useState('2');
  const [exRisk, setExRisk] = useState('1000');

  // 9. Liquidation
  const [liqEntry, setLiqEntry] = useState('50000');
  const [liqLeverage, setLiqLeverage] = useState('10');
  const [liqLong, setLiqLong] = useState(true);

  // 10. ATR size
  const [atrRisk, setAtrRisk] = useState('100000');
  const [atrValue, setAtrValue] = useState('100');

  // 11. Portfolio risk
  const [posRisks, setPosRisks] = useState('100000,150000');

  // 12. Pivot / Fibonacci
  const [fbHigh, setFbHigh] = useState('105');
  const [fbLow, setFbLow] = useState('95');
  const [fbClose, setFbClose] = useState('100');

  const posResult = positionSize({ riskAmount: num(riskAmount), entry: num(entry), stopLoss: num(stopLoss) });
  const rrResult = riskReward({ entry: num(rrEntry), stopLoss: num(rrStop), target: num(rrTarget) });
  const pipResult = pipValue({ pipSize: num(pipSize), lots: num(lots) });
  const ruinResult = riskOfRuin({ winRate: num(orWinRate), winLossRatio: num(orRR), trades: num(orTrades) });
  const ddResult = drawdownRecovery({ peak: num(peak), trough: num(trough) });
  const kellyResult = kelly({ winRate: num(kellyWin), winLossRatio: num(kellyRR) });
  const beResult = breakEvenWinRate({ winLossRatio: num(beRR) });
  const exResult = expectancy({ winRate: num(exWin), winLossRatio: num(exRR), riskPerTrade: num(exRisk) });
  const liqResult = liquidationPrice({ entry: num(liqEntry), leverage: num(liqLeverage), isLong: liqLong });
  const atrResult = atrPositionSize({ riskAmount: num(atrRisk), atr: num(atrValue) });
  const totalRisk = portfolioRisk({
    positions: posRisks.split(',').map((s) => ({ riskAmount: num(s) })).filter((p) => Number.isFinite(p.riskAmount))
  });
  const pivotResult = pivotPoints({ high: num(fbHigh), low: num(fbLow), close: num(fbClose) });
  const fibResult = fibonacciRetracement({ high: num(fbHigh), low: num(fbLow) });

  return (
    <div className="dashboard-layout">
      <main className="dashboard-main">
        <button type="button" onClick={() => window.history.back()} className="back-btn">← Back</button>
        <h1 className="section-title">Kalkulator</h1>
        <p className="color-text-muted mb-6">
          Hitung risiko, strategi, dan ekspektasi tanpa keluar browser. Semua dihitung lokal, tanpa data real-time.
        </p>

        <div className="calc-grid">
          <section className="card calc-card">
            <h2 className="section-title section-title--sm">1. Ukuran Posisi</h2>
            <Field label="Risk (nominal)" value={riskAmount} onChange={setRiskAmount} />
            <Field label="Entry" value={entry} onChange={setEntry} />
            <Field label="Stop Loss" value={stopLoss} onChange={setStopLoss} />
            <Result label="Unit/Lot" value={fmt(posResult.units, 4)} />
            {posResult.error && <div className="color-danger">{posResult.error}</div>}
          </section>

          <section className="card calc-card">
            <h2 className="section-title section-title--sm">2. R:R</h2>
            <Field label="Entry" value={rrEntry} onChange={setRrEntry} />
            <Field label="Stop Loss" value={rrStop} onChange={setRrStop} />
            <Field label="Target" value={rrTarget} onChange={setRrTarget} />
            <Result label="Risk" value={fmt(rrResult.risk)} />
            <Result label="Reward" value={fmt(rrResult.reward)} />
            <Result label="Rasio" value={`1 : ${fmt(rrResult.ratio, 2)}`} />
          </section>

          <section className="card calc-card">
            <h2 className="section-title section-title--sm">3. Nilai Pip</h2>
            <Field label="Pip size" value={pipSize} onChange={setPipSize} />
            <Field label="Lots" value={lots} onChange={setLots} />
            <Result label="Nilai Pip" value={fmt(pipResult.value, 2)} />
          </section>

          <section className="card calc-card">
            <h2 className="section-title section-title--sm">4. Risk of Ruin</h2>
            <Field label="Win rate (0-1)" value={orWinRate} onChange={setOrWinRate} />
            <Field label="R:R" value={orRR} onChange={setOrRR} />
            <Field label="Jumlah trade" value={orTrades} onChange={setOrTrades} />
            <Result label="Probabilitas (approx)" value={`${(ruinResult.prob * 100).toFixed(2)}%`} />
          </section>

          <section className="card calc-card">
            <h2 className="section-title section-title--sm">5. Recovery Drawdown</h2>
            <Field label="Peak" value={peak} onChange={setPeak} />
            <Field label="Trough" value={trough} onChange={setTrough} />
            <Result label="Kehilangan" value={fmt(ddResult.loss)} />
            <Result label="Recovery perlu" value={`${fmt(ddResult.recoveryPercent, 2)}%`} />
          </section>

          <section className="card calc-card">
            <h2 className="section-title section-title--sm">6. Kelly</h2>
            <Field label="Win rate (0-1)" value={kellyWin} onChange={setKellyWin} />
            <Field label="R:R" value={kellyRR} onChange={setKellyRR} />
            <Result label="Kelly fraction" value={fmt(kellyResult.fraction, 4)} />
          </section>

          <section className="card calc-card">
            <h2 className="section-title section-title--sm">7. Break-even Win Rate</h2>
            <Field label="R:R" value={beRR} onChange={setBeRR} />
            <Result label="Break-even win rate" value={`${(beResult.rate * 100).toFixed(2)}%`} />
          </section>

          <section className="card calc-card">
            <h2 className="section-title section-title--sm">8. Expectancy</h2>
            <Field label="Win rate (0-1)" value={exWin} onChange={setExWin} />
            <Field label="R:R" value={exRR} onChange={setExRR} />
            <Field label="Risk per trade" value={exRisk} onChange={setExRisk} />
            <Result label="Expectancy (nominal)" value={fmt(exResult.expectancy)} />
            <Result label="Expectancy (R)" value={fmt(exResult.inR, 4)} />
          </section>

          <section className="card calc-card">
            <h2 className="section-title section-title--sm">9. Harga Liquidasi</h2>
            <Field label="Entry" value={liqEntry} onChange={setLiqEntry} />
            <Field label="Leverage" value={liqLeverage} onChange={setLiqLeverage} />
            <div className="flex gap-2 mb-2">
              <label><input type="radio" checked={liqLong} onChange={() => setLiqLong(true)} /> Long</label>
              <label><input type="radio" checked={!liqLong} onChange={() => setLiqLong(false)} /> Short</label>
            </div>
            <Result label="Estimasi liquidasi" value={fmt(liqResult.price)} />
          </section>

          <section className="card calc-card">
            <h2 className="section-title section-title--sm">10. Ukuran ATR</h2>
            <Field label="Risk (nominal)" value={atrRisk} onChange={setAtrRisk} />
            <Field label="ATR" value={atrValue} onChange={setAtrValue} />
            <Result label="Unit" value={fmt(atrResult.units, 4)} />
          </section>

          <section className="card calc-card">
            <h2 className="section-title section-title--sm">11. Risiko Portofolio</h2>
            <Field label="Risk tiap posisi (pisahkan koma)" value={posRisks} onChange={setPosRisks} />
            <Result label="Total risk" value={fmt(totalRisk.totalRisk)} />
          </section>

          <section className="card calc-card">
            <h2 className="section-title section-title--sm">12. Pivot / Fibonacci</h2>
            <Field label="High" value={fbHigh} onChange={setFbHigh} />
            <Field label="Low" value={fbLow} onChange={setFbLow} />
            <Field label="Close" value={fbClose} onChange={setFbClose} />
            <Result label="Pivot" value={fmt(pivotResult.pivot)} />
            <Result label="R1 / S1" value={`${fmt(pivotResult.r1)} / ${fmt(pivotResult.s1)}`} />
            <Result label="Fibonacci 61.8%" value={fmt(fibResult.levels?.find((l) => l.level === 0.618)?.price)} />
          </section>
        </div>
      </main>
    </div>
  );
}
