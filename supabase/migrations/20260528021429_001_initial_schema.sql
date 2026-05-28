/*
  # DCGC Sales Model Training Platform Schema

  1. New Tables
    - `models` - Stores ML model configurations
      - `id` (uuid, primary key)
      - `name` (text, model name)
      - `type` (text, model type: regression, classification, etc.)
      - `status` (text: draft, training, completed, failed)
      - `parameters` (jsonb, model hyperparameters)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `datasets` - Stores training dataset metadata
      - `id` (uuid, primary key)
      - `name` (text, dataset name)
      - `description` (text)
      - `row_count` (integer)
      - `features` (integer, count of features)
      - `file_path` (text, reference to stored file)
      - `created_at` (timestamp)
    
    - `training_runs` - Stores individual training execution records
      - `id` (uuid, primary key)
      - `model_id` (uuid, foreign key to models)
      - `dataset_id` (uuid, foreign key to datasets)
      - `status` (text: pending, running, completed, failed, cancelled)
      - `started_at` (timestamp)
      - `completed_at` (timestamp)
      - `duration_seconds` (integer)
      - `created_at` (timestamp)
    
    - `metrics` - Stores training run metrics
      - `id` (uuid, primary key)
      - `training_run_id` (uuid, foreign key to training_runs)
      - `metric_name` (text, e.g., accuracy, loss, r2_score)
      - `metric_value` (float)
      - `epoch` (integer, training epoch number)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their data
*/

CREATE TABLE IF NOT EXISTS models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL DEFAULT 'regression',
  status text NOT NULL DEFAULT 'draft',
  parameters jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS datasets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  row_count integer DEFAULT 0,
  features integer DEFAULT 0,
  file_path text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS training_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid NOT NULL REFERENCES models(id) ON DELETE CASCADE,
  dataset_id uuid NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending',
  started_at timestamptz,
  completed_at timestamptz,
  duration_seconds integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  training_run_id uuid NOT NULL REFERENCES training_runs(id) ON DELETE CASCADE,
  metric_name text NOT NULL,
  metric_value float NOT NULL,
  epoch integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE models ENABLE ROW LEVEL SECURITY;
ALTER TABLE datasets ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE metrics ENABLE ROW LEVEL SECURITY;

-- Create policies for models
CREATE POLICY "Users can view all models"
  ON models FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert models"
  ON models FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update models"
  ON models FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete models"
  ON models FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for datasets
CREATE POLICY "Users can view all datasets"
  ON datasets FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert datasets"
  ON datasets FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update datasets"
  ON datasets FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete datasets"
  ON datasets FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for training_runs
CREATE POLICY "Users can view all training runs"
  ON training_runs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert training runs"
  ON training_runs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update training runs"
  ON training_runs FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete training runs"
  ON training_runs FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for metrics
CREATE POLICY "Users can view all metrics"
  ON metrics FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert metrics"
  ON metrics FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update metrics"
  ON metrics FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete metrics"
  ON metrics FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for frequently queried columns
CREATE INDEX IF NOT EXISTS idx_training_runs_model_id ON training_runs(model_id);
CREATE INDEX IF NOT EXISTS idx_training_runs_dataset_id ON training_runs(dataset_id);
CREATE INDEX IF NOT EXISTS idx_training_runs_status ON training_runs(status);
CREATE INDEX IF NOT EXISTS idx_metrics_training_run_id ON metrics(training_run_id);
CREATE INDEX IF NOT EXISTS idx_models_status ON models(status);
