CREATE TABLE scans (
  id SERIAL PRIMARY KEY,
  repo_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued', 'running', 'done', 'failed')),
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE findings (
  id SERIAL PRIMARY KEY,
  scan_id INTEGER NOT NULL REFERENCES scans(id),
  rule_id TEXT,
  severity TEXT,
  file_path TEXT,
  message TEXT,
  line INTEGER,
  snippet TEXT,
  explanation TEXT,
  fix TEXT,
  likely_false_positive BOOLEAN
);