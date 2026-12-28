CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY,
  created INTEGER NOT NULL,
  sender TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  fingerprint BLOB NOT NULL,
  delivery TEXT DEFAULT 'legacy',
  attempted INTEGER DEFAULT 0,
  receipt TEXT
);

CREATE INDEX IF NOT EXISTS messages_by_sender_time ON messages (fingerprint, created);

CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY,
  t INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS activity(day TEXT NOT NULL,event TEXT NOT NULL,total INTEGER NOT NULL,PRIMARY KEY(day,event));
CREATE INDEX IF NOT EXISTS pending_receipts ON messages(receipt) WHERE receipt IS NOT NULL;
