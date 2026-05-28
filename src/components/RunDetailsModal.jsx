import React from 'react'
import { useMetrics } from '../hooks/useData'
import { MetricsChart } from './MetricsChart'

const STATUS_COLORS = {
  pending: '#9ca3af',
  running: '#3b82f6',
  completed: '#10b981',
  failed: '#ef4444',
  cancelled: '#f59e0b',
}

export function RunDetailsModal({ run, onClose }) {
  const { metrics, loading } = useMetrics(run.id)

  const modelName = run.models?.name || 'Unknown'
  const datasetName = run.datasets?.name || 'Unknown'

  // Calculate summary statistics
  const summaryMetrics = metrics.reduce((acc, m) => {
    if (!acc[m.metric_name]) {
      acc[m.metric_name] = { min: Infinity, max: -Infinity, values: [] }
    }
    acc[m.metric_name].values.push(m.metric_value)
    acc[m.metric_name].min = Math.min(acc[m.metric_name].min, m.metric_value)
    acc[m.metric_name].max = Math.max(acc[m.metric_name].max, m.metric_value)
    return acc
  }, {})

  // Calculate final values
  Object.keys(summaryMetrics).forEach(name => {
    const sorted = summaryMetrics[name].values.sort((a, b) => a - b)
    summaryMetrics[name].final = sorted[sorted.length - 1]
    summaryMetrics[name].first = sorted[0]
  })

  return (
    <div className="modal-overlay">
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2>Training Run Details</h2>
          <button className="btn-icon" onClick={onClose}>&times;</button>
        </div>

        <div className="modal-body">
          <div className="detail-grid">
            <div className="detail-item">
              <span className="meta-label">Model</span>
              <p className="detail-value">{modelName}</p>
            </div>
            <div className="detail-item">
              <span className="meta-label">Dataset</span>
              <p className="detail-value">{datasetName}</p>
            </div>
            <div className="detail-item">
              <span className="meta-label">Status</span>
              <span
                className="status-badge"
                style={{ backgroundColor: STATUS_COLORS[run.status] }}
              >
                {run.status}
              </span>
            </div>
            <div className="detail-item">
              <span className="meta-label">Duration</span>
              <p className="detail-value">
                {run.duration_seconds
                  ? `${Math.floor(run.duration_seconds / 60)}m ${run.duration_seconds % 60}s`
                  : '-'}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="loading">Loading metrics...</div>
          ) : (
            <>
              <h3 className="section-title">Training Metrics</h3>
              <MetricsChart metrics={metrics} />

              <h3 className="section-title">Summary</h3>
              <div className="metrics-summary">
                {Object.entries(summaryMetrics).map(([name, stats]) => (
                  <div key={name} className="metric-card">
                    <h4>{name}</h4>
                    <div className="metric-final">
                      Final: <strong>{stats.final?.toFixed(4)}</strong>
                    </div>
                    <div className="metric-range">
                      Range: {stats.min?.toFixed(4)} - {stats.max?.toFixed(4)}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="modal-actions">
          <button className="btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
