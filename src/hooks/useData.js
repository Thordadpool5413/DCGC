import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useModels() {
  const [models, setModels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchModels = useCallback(async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('models')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setModels(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchModels()
  }, [fetchModels])

  return { models, loading, error, refetch: fetchModels }
}

export function useDatasets() {
  const [datasets, setDatasets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchDatasets = useCallback(async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('datasets')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setDatasets(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDatasets()
  }, [fetchDatasets])

  return { datasets, loading, error, refetch: fetchDatasets }
}

export function useTrainingRuns() {
  const [runs, setRuns] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchRuns = useCallback(async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('training_runs')
        .select(`
          *,
          models (name, type),
          datasets (name)
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      setRuns(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRuns()
  }, [fetchRuns])

  return { runs, loading, error, refetch: fetchRuns }
}

export function useMetrics(trainingRunId) {
  const [metrics, setMetrics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!trainingRunId) return

    const fetchMetrics = async () => {
      try {
        setLoading(true)
        const { data, error } = await supabase
          .from('metrics')
          .select('*')
          .eq('training_run_id', trainingRunId)
          .order('epoch', { ascending: true })

        if (error) throw error
        setMetrics(data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchMetrics()
  }, [trainingRunId])

  return { metrics, loading, error }
}
