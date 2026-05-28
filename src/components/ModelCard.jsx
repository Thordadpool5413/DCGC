import React from 'react'

const STATUS_COLORS = {
  draft: '#6b7280',
  training: '#3b82f6',
  completed: '#10b981',
  failed: '#ef4444',
}

const TYPE_LABELS = {
  regression: 'Regression',
  classification: 'Classification',
  time_series: 'Time Series',
  clustering: 'Clustering',
}

export function ModelCard({ model, onTrain, onDelete }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3>{model.name}</h3>
        <span
          className="status-badge"
          style={{ backgroundColor: STATUS_COLORS[model.status] }}
        >
          {model.status}
        </span>
      </div>
      <div className="card-body">
        <div className="card-meta">
          <span className="meta-label">Type:</span>
          <span>{TYPE_LABELS[model.type] || model.type}</span>
        </div>
        <div className="card-meta">
          <span className="meta-label">Created:</span>
          <span>{new Date(model.created_at).toLocaleDateString()}</span>
        </div>
        {model.parameters && Object.keys(model.parameters).length > 0 && (
          <div className="card-params">
            <span className="meta-label">Parameters:</span>
            <code>{JSON.stringify(model.parameters)}</code>
          </div>
        )}
      </div>
      <div className="card-actions">
        {model.status === 'draft' && (
          <button className="btn-primary btn-sm" onClick={() => onTrain(model)}>
            Start Training
          </button>
        )}
        <button className="btn-secondary btn-sm" onClick={() => onDelete(model.id)}>
          Delete
        </button>
      </div>
    </div>
  )
}
