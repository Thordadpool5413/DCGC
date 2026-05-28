import React, { useState, useCallback } from 'react'
import { useModels, useDatasets, useTrainingRuns } from './hooks/useData'
import { supabase } from './lib/supabase'
import { ModelForm } from './components/ModelForm'
import { ModelCard } from './components/ModelCard'
import { DatasetForm } from './components/DatasetForm'
import { TrainingRunCard } from './components/TrainingRunCard'
import { TrainingConfigModal } from './components/TrainingConfigModal'
import { RunDetailsModal } from './components/RunDetailsModal'

const TABS = ['Dashboard', 'Models', 'Datasets', 'Training Runs']

export default function App() {
  const [activeTab, setActiveTab] = useState('Dashboard')
  const [showModelForm, setShowModelForm] = useState(false)
  const [showDatasetForm, setShowDatasetForm] = useState(false)
  const [selectedModel, setSelectedModel] = useState(null)
  const [selectedRun, setSelectedRun] = useState(null)

  const { models, loading: modelsLoading, refetch: refetchModels } = useModels()
  const { datasets, loading: datasetsLoading, refetch: refetchDatasets } = useDatasets()
  const { runs, loading: runsLoading, refetch: refetchRuns } = useTrainingRuns()

  const handleDeleteModel = useCallback(async (id) => {
    if (!confirm('Are you sure you want to delete this model?')) return
    const { error } = await supabase.from('models').delete().eq('id', id)
    if (error) alert(error.message)
    else refetchModels()
  }, [refetchModels])

  const handleDeleteDataset = useCallback(async (id) => {
    if (!confirm('Are you sure you want to delete this dataset?')) return
    const { error } = await supabase.from('datasets').delete().eq('id', id)
    if (error) alert(error.message)
    else refetchDatasets()
  }, [refetchDatasets])

  const handleStartTraining = useCallback((model) => {
    setSelectedModel(model)
  }, [])

  const handleTrainingStart = useCallback(() => {
    setSelectedModel(null)
    refetchModels()
    refetchRuns()
  }, [refetchModels, refetchRuns])

  const handleViewRunDetails = useCallback((run) => {
    setSelectedRun(run)
  }, [])

  // Stats for dashboard
  const stats = {
    totalModels: models.length,
    trainingModels: models.filter(m => m.status === 'training').length,
    completedModels: models.filter(m => m.status === 'completed').length,
    totalDatasets: datasets.length,
    totalRuns: runs.length,
    completedRuns: runs.filter(r => r.status === 'completed').length,
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1 className="logo">DCGC Sales Model Training Platform</h1>
          <nav className="nav">
            {TABS.map((tab) => (
              <button
                key={tab}
                className={`nav-btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="main">
        {activeTab === 'Dashboard' && (
          <div className="dashboard">
            <h2>Dashboard Overview</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon" style={{ backgroundColor: '#dbeafe' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="#3b82f6">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                </div>
                <div className="stat-content">
                  <span className="stat-value">{stats.totalModels}</span>
                  <span className="stat-label">Total Models</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ backgroundColor: '#dcfce7' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="#10b981">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </div>
                <div className="stat-content">
                  <span className="stat-value">{stats.completedModels}</span>
                  <span className="stat-label">Completed</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ backgroundColor: '#fef3c7' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="#f59e0b">
                    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14H6v-2h6v2zm4-4H6v-2h10v2zm0-4H6V7h10v2z"/>
                  </svg>
                </div>
                <div className="stat-content">
                  <span className="stat-value">{stats.totalDatasets}</span>
                  <span className="stat-label">Datasets</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ backgroundColor: '#f3e8ff' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="#8b5cf6">
                    <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
                  </svg>
                </div>
                <div className="stat-content">
                  <span className="stat-value">{stats.totalRuns}</span>
                  <span className="stat-label">Training Runs</span>
                </div>
              </div>
            </div>

            <div className="dashboard-sections">
              <section className="dashboard-section">
                <h3>Recent Models</h3>
                {modelsLoading ? (
                  <div className="loading">Loading...</div>
                ) : models.length === 0 ? (
                  <div className="empty-state">No models yet. Create your first model to get started.</div>
                ) : (
                  <div className="card-grid">
                    {models.slice(0, 3).map((model) => (
                      <ModelCard
                        key={model.id}
                        model={model}
                        onTrain={handleStartTraining}
                        onDelete={handleDeleteModel}
                      />
                    ))}
                  </div>
                )}
              </section>

              <section className="dashboard-section">
                <h3>Recent Training Runs</h3>
                {runsLoading ? (
                  <div className="loading">Loading...</div>
                ) : runs.length === 0 ? (
                  <div className="empty-state">No training runs yet.</div>
                ) : (
                  <div className="runs-list">
                    {runs.slice(0, 3).map((run) => (
                      <TrainingRunCard
                        key={run.id}
                        run={run}
                        onViewDetails={handleViewRunDetails}
                      />
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {activeTab === 'Models' && (
          <div className="page">
            <div className="page-header">
              <h2>Models</h2>
              <button className="btn-primary" onClick={() => setShowModelForm(true)}>
                + New Model
              </button>
            </div>
            {modelsLoading ? (
              <div className="loading">Loading...</div>
            ) : models.length === 0 ? (
              <div className="empty-state">
                <p>No models created yet.</p>
                <button className="btn-primary" onClick={() => setShowModelForm(true)}>
                  Create Your First Model
                </button>
              </div>
            ) : (
              <div className="card-grid">
                {models.map((model) => (
                  <ModelCard
                    key={model.id}
                    model={model}
                    onTrain={handleStartTraining}
                    onDelete={handleDeleteModel}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'Datasets' && (
          <div className="page">
            <div className="page-header">
              <h2>Datasets</h2>
              <button className="btn-primary" onClick={() => setShowDatasetForm(true)}>
                + Add Dataset
              </button>
            </div>
            {datasetsLoading ? (
              <div className="loading">Loading...</div>
            ) : datasets.length === 0 ? (
              <div className="empty-state">
                <p>No datasets added yet.</p>
                <button className="btn-primary" onClick={() => setShowDatasetForm(true)}>
                  Add Your First Dataset
                </button>
              </div>
            ) : (
              <div className="card-grid">
                {datasets.map((ds) => (
                  <div key={ds.id} className="card">
                    <div className="card-header">
                      <h3>{ds.name}</h3>
                    </div>
                    <div className="card-body">
                      <div className="card-meta">
                        <span className="meta-label">Rows:</span>
                        <span>{ds.row_count?.toLocaleString()}</span>
                      </div>
                      <div className="card-meta">
                        <span className="meta-label">Features:</span>
                        <span>{ds.features}</span>
                      </div>
                      {ds.description && (
                        <p className="card-description">{ds.description}</p>
                      )}
                    </div>
                    <div className="card-actions">
                      <button
                        className="btn-secondary btn-sm"
                        onClick={() => handleDeleteDataset(ds.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'Training Runs' && (
          <div className="page">
            <div className="page-header">
              <h2>Training Runs</h2>
              <button
                className="btn-secondary"
                onClick={() => {
                  refetchRuns()
                  refetchModels()
                }}
              >
                Refresh
              </button>
            </div>
            {runsLoading ? (
              <div className="loading">Loading...</div>
            ) : runs.length === 0 ? (
              <div className="empty-state">
                <p>No training runs yet. Start training a model to see results here.</p>
              </div>
            ) : (
              <div className="runs-list">
                {runs.map((run) => (
                  <TrainingRunCard
                    key={run.id}
                    run={run}
                    onViewDetails={handleViewRunDetails}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {showModelForm && (
        <ModelForm
          onSuccess={() => {
            setShowModelForm(false)
            refetchModels()
          }}
          onCancel={() => setShowModelForm(false)}
        />
      )}

      {showDatasetForm && (
        <DatasetForm
          onSuccess={() => {
            setShowDatasetForm(false)
            refetchDatasets()
          }}
          onCancel={() => setShowDatasetForm(false)}
        />
      )}

      {selectedModel && (
        <TrainingConfigModal
          model={selectedModel}
          datasets={datasets}
          onSuccess={handleTrainingStart}
          onCancel={() => setSelectedModel(null)}
        />
      )}

      {selectedRun && (
        <RunDetailsModal
          run={selectedRun}
          onClose={() => setSelectedRun(null)}
        />
      )}
    </div>
  )
}
