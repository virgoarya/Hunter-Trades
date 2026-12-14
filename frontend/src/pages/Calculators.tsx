import { useState, useCallback, useMemo } from 'react';
import {
  positionSize, riskReward, pipValue, riskOfRuin, drawdownRecovery, kelly,
  breakEvenWinRate, expectancy, liquidationPrice, atrPositionSize, portfolioRisk,
  pivotPoints, fibonacciRetracement
} from '@/utils/calculators.mjs';

type FieldProps = {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  step?: string;
};

type ResultProps = {
  label: string;
  value: string | number;
};

type CalculatorCardProps = {
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

// Utility functions with explicit types
const num = (v: string | number): number => (v === '' || v === null || Number.isNaN(Number(v)) ? 0 : Number(v));
const fmt = (v: number, digits: number = 2): string => (Number.isFinite(v) ? v.toLocaleString('id-ID', { maximumFractionDigits: digits }) : '-');

// --- Individual Calculator Components ---

const Field = ({ label, value, onChange, placeholder = '0', step = 'any' }: FieldProps): JSX.Element => (
  <label className="calc-field">
    <span className="calc-field-label">{label}</span>
    <input
      type="number"
      step={step}
      value={value}
      placeholder={placeholder}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
    />
  </label>
);

const Result = ({ label, value }: ResultProps): JSX.Element => (
  <div className="calc-result">
    <span>{label}</span>
    <strong className="font-weight-bold">{value}</strong>
  </div>
);

const CalculatorCard = ({ title, children, footer }: CalculatorCardProps): JSX.Element => (
  <section className="card calc-card">
    <h2 className="section-title section-title--sm">{title}</h2>
    {children}
    {footer && <footer style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--color-border)' }}>{footer}</footer>}
  </section>
);

// Position Size Calculator
const PositionSizeCalc = (): JSX.Element => {
  const [riskAmount, setRiskAmount] = useState('100000');
  const [entry, setEntry] = useState('50000');
  const [stopLoss, setStopLoss] = useState('49000');

  const result = positionSize({ riskAmount: num(riskAmount), entry: num(entry), stopLoss: num(stopLoss) });

  return (
    <CalculatorCard title="1. Ukuran Posisi">
      <Field label="Risk (nominal)" value={riskAmount} onChange={setRiskAmount} />
      <Field label="Entry" value={entry} onChange={setEntry} />
      <Field label="Stop Loss" value={stopLoss} onChange={setStopLoss} />
      <Result label="Unit/Lot" value={fmt(result.units as number, 4)} />
      {result.error && <div className="color-danger">{result.error as string}</div>}
    </CalculatorCard>
  );
};

// Risk Reward Calculator
const RiskRewardCalc = (): JSX.Element => {
  const [rrEntry, setRrEntry] = useState('50000');
  const [rrStop, setRrStop] = useState('49000');
  const [rrTarget, setRrTarget] = useState('52000');

  const result = riskReward({ entry: num(rrEntry), stopLoss: num(rrStop), target: num(rrTarget) });

  return (
    <CalculatorCard title="2. R:R">
      <Field label="Entry" value={rrEntry} onChange={setRrEntry} />
      <Field label="Stop Loss" value={rrStop} onChange={setRrStop} />
      <Field label="Target" value={rrTarget} onChange={setRrTarget} />
      <Result label="Risk" value={fmt(result.risk as number)} />
      <Result label="Reward" value={fmt(result.reward as number)} />
      <Result label="Rasio" value={`1 : ${fmt((result.ratio as number), 2)}`} />
    </CalculatorCard>
  );
};

// Pip Value Calculator
const PipValueCalc = (): JSX.Element => {
  const [pipSize, setPipSize] = useState('0.0001');
  const [lots, setLots] = useState('1');

  const result = pipValue({ pipSize: num(pipSize), lots: num(lots) });

  return (
    <CalculatorCard title="3. Nilai Pip">
      <Field label="Pip size" value={pipSize} onChange={setPipSize} step="any" />
      <Field label="Lots" value={lots} onChange={setLots} />
      <Result label="Nilai Pip" value={fmt(result.value as number, 2)} />
    </CalculatorCard>
  );
};

// Risk of Ruin Calculator
const RiskOfRuinCalc = (): JSX.Element => {
  const [orWinRate, setOrWinRate] = useState('0.5');
  const [orRR, setOrRR] = useState('1.5');
  const [orTrades, setOrTrades] = useState('100');

  const result = riskOfRuin({ winRate: num(orWinRate), winLossRatio: num(orRR), trades: num(orTrades) });

  return (
    <CalculatorCard title="4. Risk of Ruin">
      <Field label="Win rate (0-1)" value={orWinRate} onChange={setOrWinRate} />
      <Field label="R:R" value={orRR} onChange={setOrRR} />
      <Field label="Jumlah trade" value={orTrades} onChange={setOrTrades} />
      <Result label="Probabilitas (approx)" value={`${((result.prob as number) * 100).toFixed(2)}%`} />
    </CalculatorCard>
  );
};

// Drawdown Recovery Calculator
const DrawdownRecoveryCalc = (): JSX.Element => {
  const [peak, setPeak] = useState('1000000');
  const [trough, setTrough] = useState('950000');

  const result = drawdownRecovery({ peak: num(peak), trough: num(trough) });

  return (
    <CalculatorCard title="5. Recovery Drawdown">
      <Field label="Peak" value={peak} onChange={setPeak} />
      <Field label="Trough" value={trough} onChange={setTrough} />
      <Result label="Kehilangan" value={fmt(result.loss as number)} />
      <Result label="Recovery perlu" value={`${fmt((result.recoveryPercent as number), 2)}%`} />
    </CalculatorCard>
  );
};

// Kelly Criterion Calculator
const KellyCalc = (): JSX.Element => {
  const [kellyWin, setKellyWin] = useState('0.55');
  const [kellyRR, setKellyRR] = useState('2');

  const result = kelly({ winRate: num(kellyWin), winLossRatio: num(kellyRR) });

  return (
    <CalculatorCard title="6. Kelly">
      <Field label="Win rate (0-1)" value={kellyWin} onChange={setKellyWin} />
      <Field label="R:R" value={kellyRR} onChange={setKellyRR} />
      <Result label="Kelly fraction" value={fmt((result.fraction as number), 4)} />
    </CalculatorCard>
  );
};

// Break-even Win Rate Calculator
const BreakEvenCalc = (): JSX.Element => {
  const [beRR, setBeRR] = useState('2');

  const result = breakEvenWinRate({ winLossRatio: num(beRR) });

  return (
    <CalculatorCard title="7. Break-even Win Rate">
      <Field label="R:R" value={beRR} onChange={setBeRR} />
      <Result label="Break-even win rate" value={`${((result.rate as number) * 100).toFixed(2)}%`} />
    </CalculatorCard>
  );
};

// Expectancy Calculator
const ExpectancyCalc = (): JSX.Element => {
  const [exWin, setExWin] = useState('0.5');
  const [exRR, setExRR] = useState('2');
  const [exRisk, setExRisk] = useState('1000');

  const result = expectancy({ winRate: num(exWin), winLossRatio: num(exRR), riskPerTrade: num(exRisk) });

  return (
    <CalculatorCard title="8. Expectancy">
      <Field label="Win rate (0-1)" value={exWin} onChange={setExWin} />
      <Field label="R:R" value={exRR} onChange={setExRR} />
      <Field label="Risk per trade" value={exRisk} onChange={setExRisk} />
      <Result label="Expectancy (nominal)" value={fmt(result.expectancy as number)} />
      <Result label="Expectancy (R)" value={fmt((result.inR as number), 4)} />
    </CalculatorCard>
  );
};

// Liquidation Price Calculator
const LiquidationCalc = (): JSX.Element => {
  const [liqEntry, setLiqEntry] = useState('50000');
  const [liqLeverage, setLiqLeverage] = useState('10');
  const [liqLong, setLiqLong] = useState(true);

  const result = liquidationPrice({ entry: num(liqEntry), leverage: num(liqLeverage), isLong: liqLong });

  return (
    <CalculatorCard title="9. Harga Liquidasi">
      <Field label="Entry" value={liqEntry} onChange={setLiqEntry} />
      <Field label="Leverage" value={liqLeverage} onChange={setLiqLeverage} />
      <div className="flex gap-2 mb-2">
        <label><input type="radio" name="liq-position" checked={liqLong} onChange={() => setLiqLong(true)} /> Long</label>
        <label><input type="radio" name="liq-position" checked={!liqLong} onChange={() => setLiqLong(false)} /> Short</label>
      </div>
      <Result label="Estimasi liquidasi" value={fmt(result.price as number)} />
    </CalculatorCard>
  );
};

// ATR Position Size Calculator
const AtrCalc = (): JSX.Element => {
  const [atrRisk, setAtrRisk] = useState('100000');
  const [atrValue, setAtrValue] = useState('100');

  const result = atrPositionSize({ riskAmount: num(atrRisk), atr: num(atrValue) });

  return (
    <CalculatorCard title="10. Ukuran ATR">
      <Field label="Risk (nominal)" value={atrRisk} onChange={setAtrRisk} />
      <Field label="ATR" value={atrValue} onChange={setAtrValue} />
      <Result label="Unit" value={fmt((result.units as number), 4)} />
    </CalculatorCard>
  );
};

// Portfolio Risk Calculator
const PortfolioRiskCalc = (): JSX.Element => {
  const [posRisks, setPosRisks] = useState('100000,150000');

  const totalRisk = portfolioRisk({
    positions: posRisks.split(',').map((s: string) => ({ riskAmount: num(s) })).filter((p: { riskAmount: number }) => Number.isFinite(p.riskAmount))
  });

  return (
    <CalculatorCard title="11. Risiko Portofolio">
      <Field label="Risk tiap posisi (pisahkan koma)" value={posRisks} onChange={setPosRisks} />
      <Result label="Total risk" value={fmt(totalRisk.totalRisk as number)} />
    </CalculatorCard>
  );
};

// Pivot / Fibonacci Calculator
const PivotFibCalc = (): JSX.Element => {
  const [fbHigh, setFbHigh] = useState('105');
  const [fbLow, setFbLow] = useState('95');
  const [fbClose, setFbClose] = useState('100');

  const pivotResult = pivotPoints({ high: num(fbHigh), low: num(fbLow), close: num(fbClose) });
  const fibResult = fibonacciRetracement({ high: num(fbHigh), low: num(fbLow) });

  return (
    <CalculatorCard title="12. Pivot / Fibonacci">
      <Field label="High" value={fbHigh} onChange={setFbHigh} />
      <Field label="Low" value={fbLow} onChange={setFbLow} />
      <Field label="Close" value={fbClose} onChange={setFbClose} />
      <Result label="Pivot" value={fmt(pivotResult.pivot as number)} />
      <Result label="R1 / S1" value={`${fmt(pivotResult.r1 as number)} / ${fmt(pivotResult.s1 as number)}`} />
      <Result label="Fibonacci 61.8%" value={fmt((fibResult.levels?.find((l) => l.level === 0.618) as { price?: number })?.price as number ?? 0)} />
    </CalculatorCard>
  );
};

// Compounding Calculator
const CompoundingCalc = (): JSX.Element => {
  const [compBalance, setCompBalance] = useState('1000');
  const [compRate, setCompRate] = useState('5');
  const [compPeriod, setCompPeriod] = useState('12');

  const calculateCompounding = useCallback((p: string | number, r: string | number, t: string | number): { total: number; profit: number } => {
    const principal = num(p);
    const rate = num(r) / 100;
    const time = num(t);
    const amount = principal * Math.pow(1 + rate, time);
    return {
      total: amount,
      profit: amount - principal
    };
  }, []);

  const result = calculateCompounding(compBalance, compRate, compPeriod);

  return (
    <CalculatorCard title="13. Pertumbuhan Majemuk">
      <Field label="Modal Awal" value={compBalance} onChange={setCompBalance} />
      <Field label="Bunga/Profit (%)" value={compRate} onChange={setCompRate} />
      <Field label="Periode (Bulan/Tahun)" value={compPeriod} onChange={setCompPeriod} />
      <Result label="Total Akhir" value={fmt(result.total)} />
      <Result label="Total Profit" value={fmt(result.profit)} />
    </CalculatorCard>
  );
};

// --- Main Calculators Page ---
export default function Calculators(): JSX.Element {
  return (
    <div className="dashboard-layout">
      <main className="dashboard-main">
        <button type="button" onClick={() => window.history.back()} className="back-btn">← Back</button>
        <h1 className="section-title">Kalkulator</h1>
        <p className="color-text-muted mb-6">
          Hitung risiko, strategi, dan ekspektasi tanpa keluar browser. Semua dihitung lokal, tanpa data real-time.
        </p>

        <div className="calc-grid">
          <PositionSizeCalc />
          <RiskRewardCalc />
          <PipValueCalc />
          <RiskOfRuinCalc />
          <DrawdownRecoveryCalc />
          <KellyCalc />
          <BreakEvenCalc />
          <ExpectancyCalc />
          <LiquidationCalc />
          <AtrCalc />
          <PortfolioRiskCalc />
          <PivotFibCalc />
          <CompoundingCalc />
        </div>
      </main>
    </div>
  );
}