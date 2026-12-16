CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY,
  run TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 24),
  score INTEGER NOT NULL CHECK (score > 0),
  level INTEGER NOT NULL CHECK (level > 0)
);

CREATE INDEX IF NOT EXISTS scores_ranking ON scores (score DESC, level DESC, id);
