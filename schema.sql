-- BLUUNBI D1 starter schema.
-- Create a D1 database and apply this schema before wiring the API.
CREATE TABLE IF NOT EXISTS players (
  user_id TEXT PRIMARY KEY,
  gamer_tag TEXT NOT NULL DEFAULT 'RookiePlayer',
  ram INTEGER NOT NULL DEFAULT 250 CHECK (ram >= 0),
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1),
  room_tier INTEGER NOT NULL DEFAULT 0,
  background_key TEXT NOT NULL DEFAULT '',
  show_hotspots INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory (
  user_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  acquired_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, item_id),
  FOREIGN KEY (user_id) REFERENCES players(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS room_placements (
  user_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  x REAL NOT NULL DEFAULT 0.5,
  y REAL NOT NULL DEFAULT 0.5,
  scale REAL NOT NULL DEFAULT 1,
  layer_order INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, item_id),
  FOREIGN KEY (user_id, item_id) REFERENCES inventory(user_id, item_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS achievements (
  user_id TEXT NOT NULL,
  achievement_id TEXT NOT NULL,
  unlocked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, achievement_id),
  FOREIGN KEY (user_id) REFERENCES players(user_id) ON DELETE CASCADE
);
