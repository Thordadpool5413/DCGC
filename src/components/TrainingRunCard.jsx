import React from 'react'

const STATUS_COLORS = {
  pending: '#9ca3af',
  running: '#3b82f6',
  completed: '#10b981',
  failed: '#ef4444',
  cancelled: '#f59e0b',
}

export function TrainingRunCard({ run, onViewDetails }) {
  const modelName = run.models?.name || 'Unknown Model'
  const datasetName = run.datasets?.name || 'Unknown Dataset'
  const duration = run.duration_seconds
    ? `${Math.floor(run.duration_seconds / 60)}m ${run.duration_seconds % 60}s`
    : run.status === 'completed'
    ? 'Completed'
    : '-'

  return (
    <div className="card card-horizontal">
      <div className="card-status-bar" style={{ backgroundColor: STATUS_COLORS[run.status] }} />
      <div className="card-content">
        <div className="card-header">
          <h3>{modelName}</h3>
          <span className="status-badge" style={{ backgroundColor: STATUS_COLORS[run.status] }}>
            {run.status}
          </span>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <span className="meta-label">Dataset</span>
              <p>{datasetName}</p>
            </div>
            <div>
              <span className="meta-label">Duration</span>
              <p>{duration}</p>
            </div>
            <div>
              <span className="meta-label">Started</span>
              <p>{run.started_at ? new Date(run.started_at).toLocaleString() : 'Not started'}</p>
            </div>
          </div>
        </div>
        <div className="card-actions">
          <button className="btn-primary btn-sm" onClick={() => onViewDetails(run)}>
            View Details
          </button>
        </div>
      </div>
    </div>
  )
}
