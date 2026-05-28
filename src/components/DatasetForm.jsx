import React, { useState } from 'react'
import { supabase } from '../lib/supabase'

export function DatasetForm({ onSuccess, onCancel }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [rowCount, setRowCount] = useState('')
  const [features, setFeatures] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase
        .from('datasets')
        .insert([{
          name,
          description,
          row_count: parseInt(rowCount) || 0,
          features: parseInt(features) || 0,
        }])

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
        <h2>Add Dataset</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="ds-name">Dataset Name</label>
            <input
              id="ds-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g., Q1 Sales Data 2024"
            />
          </div>

          <div className="form-group">
            <label htmlFor="ds-desc">Description</label>
            <textarea
              id="ds-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Brief description of the dataset"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="ds-rows">Row Count</label>
              <input
                id="ds-rows"
                type="number"
                value={rowCount}
                onChange={(e) => setRowCount(e.target.value)}
                placeholder="10000"
                min="0"
              />
            </div>

            <div className="form-group">
              <label htmlFor="ds-features">Features</label>
              <input
                id="ds-features"
                type="number"
                value={features}
                onChange={(e) => setFeatures(e.target.value)}
                placeholder="25"
                min="0"
              />
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Adding...' : 'Add Dataset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
