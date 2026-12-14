import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';
import TradingPlanForm from '../components/TradingPlanForm';


const EMOTIONS = ['Calm', 'Confident', 'Disciplined', 'Happy', 'Neutral', 'Anxious', 'Frustrated', 'Greed', 'Fear', 'Regret', 'Overconfident', 'Bored'];

export default function JournalNew() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState({});
  const [userTier, setUserTier] = useState(0);
  const [userLoading, setUserLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me').then(res => setUserTier(res.tier)).catch(() => {}).finally(() => setUserLoading(false));
  }, []);

  const [symbol, setSymbol] = useState('');
  const [position, setPosition] = useState('LONG');
  const [entryTime, setEntryTime] = useState('');
  const [exitTime, setExitTime] = useState('');
  const [pnl, setPnl] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [template_id, setTemplateId] = useState('');
  const [emotion, setEmotion] = useState('Neutral');
  const [notes, setNotes] = useState('');

  // Prop Firm risk management fields
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  const [riskPct, setRiskPct] = useState('');
  const [positionSize, setPositionSize] = useState('');
  const [accountBalance, setAccountBalance] = useState('');
  const [entryPrice, setEntryPrice] = useState('');

  // Screenshot file inputs
  const [entryFile, setEntryFile] = useState(null);
  const [exitFile, setExitFile] = useState(null);
  const [tradingPlanValidated, setTradingPlanValidated] = useState(false);

  // Refs for scrollable upload area
  const entryRef = useRef(null);
  const exitRef = useRef(null);

  // Upload a single image file
  const uploadScreenshot = async (type, file, journalId) => {
    const formData = new FormData();
    formData.append('file', file);

    const onProgress = (p) => { setUploading((prev) => ({ ...prev, [type]: Math.round(p * 100) })); };

    const result = await api.uploadFile(`/screenshots?journal_id=${journalId}&type=${type}`, file, { onProgress });
    return result;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    if (!symbol || !position) {
      setSaving(false);
      return;
    }

    try {
      const journalBody = {
        symbol,
        position,
        entry_time: entryTime || undefined,
        exit_time: exitTime || undefined,
        pnl: pnl ? parseFloat(pnl) : undefined,
        emotion,
        tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
        template_id: template_id || undefined,
        stop_loss: stopLoss ? parseFloat(stopLoss) : undefined,
        take_profit: takeProfit ? parseFloat(takeProfit) : undefined,
        risk_pct: riskPct ? parseFloat(riskPct) : undefined,
        position_size: positionSize ? parseFloat(positionSize) : undefined,
        account_balance_at_trade: accountBalance ? parseFloat(accountBalance) : undefined,
        entry_price: entryPrice ? parseFloat(entryPrice) : undefined,
        screenshots: []
      };

      const journalData = await api.post('/journals', journalBody);
      const journalId = journalData.id;

      // Upload screenshots one by one
      if (entryFile) {
        await uploadScreenshot('entry', entryFile, journalId);
      }
      if (exitFile) {
        await uploadScreenshot('exit', exitFile, journalId);
      }

      navigate(`/journal/${journalId}`);
    } catch (err) {
      alert('Failed to save journal: ' + err.message);
      setSaving(false);
    }
  };

  return (
    <div className="journal-new">
      <button type="button" onClick={() => navigate('/app/dashboard')} className="back-btn">← Back</button>

      <div className="detail-header">
        <h2>New Journal Entry</h2>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="symbol">Symbol *</label>
          <input
            id="symbol"
            type="text"
            placeholder="e.g. BTCUSDT"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="position">Position *</label>
            <select id="position" value={position} onChange={(e) => setPosition(e.target.value)}>
              <option value="LONG">LONG</option>
              <option value="SHORT">SHORT</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="entryTime">Entry Time</label>
            <input
              id="entryTime"
              type="datetime-local"
              value={entryTime}
              onChange={(e) => setEntryTime(e.target.value)}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="exitTime">Exit Time</label>
            <input
              id="exitTime"
              type="datetime-local"
              value={exitTime}
              onChange={(e) => setExitTime(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="pnl">PNL (ID)</label>
            <input
              id="pnl"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={pnl}
              onChange={(e) => setPnl(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="emotion">Emotion Tag</label>
          <select id="emotion" value={emotion} onChange={(e) => setEmotion(e.target.value)}>
            {EMOTIONS.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="notes">Notes <span className="hint">(What did you see? Why this trade?)</span></label>
          <textarea
            id="notes"
            rows="4"
            placeholder="I noticed a break of structure on the 1H chart with high volume..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="tags">Tags <span className="hint">(Comma separated, e.g. breakout, risk-low)</span></label>
          <input
            id="tags"
            type="text"
            placeholder="breakout, risk-low, news"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="template_id">Template</label>
          <select id="template_id" value={template_id} onChange={(e) => setTemplateId(e.target.value)}>
            <option value="">Select template...</option>
            <option value="standard">Standard</option>
            <option value="swing">Swing</option>
            <option value="breakout">Breakout</option>
            <option value="scalp">Scalp</option>
          </select>
        </div>

        {/* Trading Plan Checklist (Pro/Essential Tier Gated) */}
        <div className="form-group">
          <TradingPlanForm
            userTier={userTier}
            userLoading={userLoading}
            onValidated={(rules) => setTradingPlanValidated(true)}
          />
        </div>

        {/* Prop Firm Risk Management Section */}
        <div className="card risk-card">
          <h3 className="mb-4">⚙️ Prop Firm Risk Management</h3>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="stopLoss">Stop Loss (SL)</label>
              <input
                id="stopLoss"
                type="number"
                step="0.01"
                placeholder="e.g. 150.00"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="takeProfit">Take Profit (TP)</label>
              <input
                id="takeProfit"
                type="number"
                step="0.01"
                placeholder="e.g. 165.00"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="riskPct">Risk %</label>
              <input
                id="riskPct"
                type="number"
                step="0.01"
                min="0"
                max="100"
                placeholder="e.g. 1.00"
                value={riskPct}
                onChange={(e) => setRiskPct(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="positionSize">Position Size (lots)</label>
              <input
                id="positionSize"
                type="number"
                step="0.01"
                placeholder="e.g. 0.10"
                value={positionSize}
                onChange={(e) => setPositionSize(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="entryPrice">Entry Price (price)</label>
              <input
                id="entryPrice"
                type="number"
                step="0.01"
                placeholder="e.g. 155.00"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="accountBalance">Account Balance</label>
              <input
                id="accountBalance"
                type="number"
                step="0.01"
                placeholder="e.g. 10000"
                value={accountBalance}
                onChange={(e) => setAccountBalance(e.target.value)}
              />
            </div>
          </div>

          {stopLoss && takeProfit && entryPrice && positionSize && (
            <div className="risk-projection">
              <div className="font-weight-semibold">
                Projected PnL: <strong>
                  {Math.round(positionSize * (Number(takeProfit) - Number(entryPrice)) * 100) / 100}
                </strong>
              </div>
              <div className="text-xs color-text-muted">
                Max Daily Loss (2%): <strong>
                  {Math.round(Number(accountBalance) * 0.02)}
                </strong> | Max Total DD (5%): <strong>
                  {Math.round(Number(accountBalance) * 0.05)}
                </strong>
              </div>
            </div>
          )}
        </div>

        {/* Screenshot upload areas */}
        <div className="upload-section">
          <h3>Screenshots (Before / After)</h3>

          <div className="upload-container">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: 'none' }}
              id="entry-file"
              ref={entryRef}
              onChange={(e) => setEntryFile(e.target.files?.[0] ?? null)}
            />
            <label htmlFor="entry-file" className="upload-btn">
              <svg viewBox="0 0 24 24" fill="currentColor" className="upload-icon-small">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6V13zM3 13h6v6H3v-6z"/>
              </svg>
              Entry Screenshot
              {entryFile && <span className="file-name">{entryFile.name}</span>}
            </label>
          </div>

          <div className="upload-container">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: 'none' }}
              id="exit-file"
              ref={exitRef}
              onChange={(e) => setExitFile(e.target.files?.[0] ?? null)}
            />
            <label htmlFor="exit-file" className="upload-btn">
              <svg viewBox="0 0 24 24" fill="currentColor" className="upload-icon-small">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6V13zM3 13h6v6H3v-6z"/>
              </svg>
              Exit Screenshot
              {exitFile && <span className="file-name">{exitFile.name}</span>}
            </label>
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
          {saving ? <><span className="spinner"></span> Saving...</> : 'Save Journal Entry'}
        </button>
      </form>
    </div>
  );
}
