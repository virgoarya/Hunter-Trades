import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';

export default function DeployPage() {
  const [deploymentStatus, setDeploymentStatus] = useState(null);
  const [deploying, setDeploying] = useState(false);
  const [branch, setBranch] = useState('main');
  const [type, setType] = useState('full');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/admin/deploy/status')
      .then((data) => setDeploymentStatus(data))
      .catch(() => {});
  }, []);

  const handleDeploy = async () => {
    setDeploying(true);
    try {
      const data = await api.post('/admin/deploy', { type, branch });
      alert(`Deployment triggered: ${data.message}`);
      // Refresh status
      const status = await api.get('/admin/deploy/status');
      setDeploymentStatus(status);
    } catch (err) {
      alert('Deployment failed: ' + err.message);
    } finally {
      setDeploying(false);
    }
  };

  return (
    <div className="dashboard-layout deploy-layout">
      <div className="deploy-card card mb-6">
        <div className="deploy-card-header">
          <h1 className="font-size-xl font-weight-bold">
            🚀 Deployment
          </h1>
          <p className="deploy-card-subtitle">
            Trigger deployment to production or staging.
          </p>
        </div>

        <div className="card">
          <h4 className="font-size-sm font-weight-semibold mb-4">Deployment Settings</h4>
          <div className="form-group">
            <label>Deployment Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="full">Full Deployment</option>
              <option value="frontend">Frontend Only</option>
              <option value="backend">Backend Only</option>
              <option value="database">Database Migration</option>
            </select>
          </div>

          <div className="form-group">
            <label>Branch</label>
            <input
              type="text"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder="main"
            />
          </div>

          <button type="button"
            className="btn btn-primary btn-lg deploy-btn"
            onClick={handleDeploy}
            disabled={deploying}
          >
            {deploying ? '⏳ Deploying...' : '🚀 Deploy Now'}
          </button>

          {deploymentStatus && (
            <div className="deploy-status bg-surface-2 rounded-md">
              <h3 className="font-size-sm font-weight-semibold mb-4">Latest Deployment</h3>
              <div className="status-row grid gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="color-text-muted">Status:</span>
                  <span className="badge badge-success">{deploymentStatus.latestDeployment?.status || 'unknown'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="color-text-muted">Branch:</span>
                  <span className="font-mono">{deploymentStatus.latestDeployment?.branch}</span>
                </div>
                <div className="flex justify-between">
                  <span className="color-text-muted">Type:</span>
                  <span>{deploymentStatus.latestDeployment?.type}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}