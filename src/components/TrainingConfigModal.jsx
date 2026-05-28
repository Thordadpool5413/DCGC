import React, { useState } from 'react'
import { supabase } from '../lib/supabase'

export function TrainingConfigModal({ model, datasets, onSuccess, onCancel }) {
  const [datasetId, setDatasetId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleStartTraining = async () => {
    if (!datasetId) {
      setError('Please select a dataset')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Create a training run
      const { data: run, error: runError } = await supabase
        .from('training_runs')
        .insert([{
          model_id: model.id,
          dataset_id: datasetId,
          status: 'pending',
        }])
        .select()
        .single()

      if (runError) throw runError

      // Update model status to training
      const { error: updateError } = await supabase
        .from('models')
        .update({ status: 'training', updated_at: new Date().toISOString() })
        .eq('id', model.id)

      if (updateError) throw updateError

      // Simulate training progress
      simulateTraining(run.id, model.id)

      onSuccess()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const simulateTraining = async (runId, modelId) => {
    // Simulate training start
    await supabase
      .from('training_runs')
      .update({
        status: 'running',
        started_at: new Date().toISOString()
      })
      .eq('id', runId)

    // Simulate metrics over epochs
    const epochs = 10
    const startTime = Date.now()

    for (let epoch = 1; epoch <= epochs; epoch++) {
      await new Promise(resolve => setTimeout(resolve, 500))

      const progress = epoch / epochs
      const loss = 1 - progress * 0.8 + Math.random() * 0.1
      const accuracy = 0.5 + progress * 0.45 + Math.random() * 0.05

      await supabase.from('metrics').insert([{
        training_run_id: runId,
        metric_name: 'loss',
        metric_value: loss,
        epoch,
      }])

      await supabase.from('metrics').insert([{
        training_run_id: runId,
        metric_name: 'accuracy',
        metric_value: accuracy,
        epoch,
      }])
    }

    // Mark as completed
    const duration = Math.floor((Date.now() - startTime) / 1000)
    await supabase
      .from('training_runs')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        duration_seconds: duration,
      })
      .eq('id', runId)

    await supabase
      .from('models')
      .update({ status: 'completed', updated_at: new Date().toISOString() })
      .eq('id', modelId)
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Configure Training</h2>
        <p className="modal-subtitle">Model: {model.name}</p>

        <div className="form-group">
          <label htmlFor="dataset">Select Dataset</label>
          <select
            id="dataset"
            value={datasetId}
            onChange={(e) => setDatasetId(e.target.value)}
          >
            <option value="">-- Select a dataset --</option>
            {datasets.map((ds) => (
              <option key={ds.id} value={ds.id}>
                {ds.name} ({ds.row_count?.toLocaleString()} rows, {ds.features} features)
              </option>
            ))}
          </select>
        </div>

        {datasets.length === 0 && (
          <div className="empty-state-sm">
            No datasets available. Please add a dataset first.
          </div>
        )}

        {error && <div className="error-message">{error}</div>}

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleStartTraining}
            disabled={loading || datasets.length === 0}
          >
            {loading ? 'Starting...' : 'Start Training'}
          </button>
        </div>
      </div>
    </div>
  )
}
