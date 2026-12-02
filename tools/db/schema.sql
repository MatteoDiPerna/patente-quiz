CREATE TABLE IF NOT EXISTS list_versions (
  id UUID PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  source_url TEXT,
  source_sha256 CHAR(64),
  statement_count INT NOT NULL,
  in_exam_use BOOLEAN NOT NULL DEFAULT FALSE,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS topics (
  id VARCHAR(3) PRIMARY KEY,
  name TEXT NOT NULL,
  sort_order SMALLINT NOT NULL,
  exam_questions_per_sheet SMALLINT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS statements (
  id UUID PRIMARY KEY,
  list_version_id UUID NOT NULL REFERENCES list_versions(id),
  topic_id VARCHAR(3) NOT NULL REFERENCES topics(id),
  block_id VARCHAR(5) NOT NULL,
  ministry_key VARCHAR(32) NOT NULL,
  text TEXT NOT NULL,
  correct_answer BOOLEAN NOT NULL,
  figure_ref INT,
  verification_status TEXT NOT NULL DEFAULT 'VERIFIED',
  UNIQUE (list_version_id, ministry_key)
);

CREATE INDEX IF NOT EXISTS idx_statements_topic ON statements(topic_id);