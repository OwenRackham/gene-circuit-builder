-- Database schema for Gene Circuit Builder leaderboard
CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT NOT NULL,
  maxLevel INTEGER NOT NULL,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index for efficient queries
CREATE INDEX IF NOT EXISTS idx_scores_maxLevel ON scores(maxLevel DESC, updatedAt ASC);
CREATE INDEX IF NOT EXISTS idx_scores_nickname ON scores(nickname);
