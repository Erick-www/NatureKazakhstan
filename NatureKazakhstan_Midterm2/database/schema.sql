CREATE TABLE IF NOT EXISTS items (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(30) NOT NULL CHECK (category IN ('mountain','lake','canyon','park','waterfall')),
  pages TEXT[] NOT NULL DEFAULT ARRAY['home'],
  image TEXT NOT NULL,
  location VARCHAR(255) NOT NULL,
  summary TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  see TEXT NOT NULL DEFAULT '',
  best TEXT NOT NULL DEFAULT '',
  tips TEXT NOT NULL DEFAULT '',
  eco TEXT NOT NULL DEFAULT '',
  facts JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS requests (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30),
  destination INTEGER NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  trip_date DATE NOT NULL,
  guests INTEGER NOT NULL CHECK (guests BETWEEN 1 AND 10),
  comment TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
