-- PostgreSQL DDL historical_events
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE DATABASE IF NOT EXISTS chronologicon; 

-- Table
CREATE TABLE IF NOT EXISTS historical_events (
  event_id UUID PRIMARY KEY,
  event_name TEXT NOT NULL,
  description TEXT,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL,
  parent_event_id UUID REFERENCES historical_events(event_id) ON DELETE SET NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_start_date ON historical_events(start_date);
CREATE INDEX IF NOT EXISTS idx_end_date ON historical_events(end_date);
CREATE INDEX IF NOT EXISTS idx_parent_event_id ON historical_events(parent_event_id);
