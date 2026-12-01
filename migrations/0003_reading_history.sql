CREATE TABLE reading_day (
  credential_tag TEXT NOT NULL,
  day TEXT NOT NULL,
  seconds REAL NOT NULL,
  collected_at TEXT NOT NULL,
  PRIMARY KEY (credential_tag, day)
);

CREATE TABLE reading_period (
  credential_tag TEXT NOT NULL,
  mode TEXT NOT NULL,
  start_day TEXT NOT NULL,
  statistics TEXT NOT NULL,
  collected_at TEXT NOT NULL,
  PRIMARY KEY (credential_tag, mode, start_day)
);
