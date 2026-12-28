ALTER TABLE messages ADD COLUMN receipt TEXT;
CREATE TABLE IF NOT EXISTS activity(day TEXT NOT NULL,event TEXT NOT NULL,total INTEGER NOT NULL,PRIMARY KEY(day,event));
CREATE INDEX IF NOT EXISTS pending_receipts ON messages(receipt) WHERE receipt IS NOT NULL;
