import React, { useState } from 'react'
import { supabase } from '../lib/supabase'

const MODEL_TYPES = [
  { value: 'regression', label: 'Regression' },
  { value: 'classification', label: 'Classification' },
  { value: 'time_series', label: 'Time Series' },
  { value: 'clustering', label: 'Clustering' },
]

export function ModelForm({ onSuccess, onCancel }) {
  const [name, setName] = useState('')
  const [type, setType] = useState('regression')
  const [parameters, setParameters] = useState('{}')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      let params = {}
      try {
        params = JSON.parse(parameters)
      } catch {
        params = {}
      }

      const { error } = await supabase
        .from('models')
        .insert([{ name, type, parameters: params, status: 'draft' }])

      if (error) throw error
      onSuccess()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Create New Model</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Model Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g., Sales Predictor v1"
            />
          </div>

          <div className="form-group">
            <label htmlFor="type">Model Type</label>
            <select id="type" value={type} onChange={(e) => setType(e.target.value)}>
              {MODEL_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="params">Parameters (JSON)</label>
            <textarea
              id="params"
              value={parameters}
              onChange={(e) => setParameters(e.target.value)}
              rows={4}
              placeholder='{"learning_rate": 0.01, "epochs": 100}'
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Model'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
