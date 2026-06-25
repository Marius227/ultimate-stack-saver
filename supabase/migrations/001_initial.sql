CREATE TABLE categories (
  id   SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

INSERT INTO categories (name) VALUES
  ('Supermarkt'),
  ('Restaurant'),
  ('Käufe'),
  ('Wohnen'),
  ('Transport'),
  ('Freizeit'),
  ('Gesundheit'),
  ('Gehalt'),
  ('Sonstiges');

CREATE TABLE transactions (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date        DATE NOT NULL,
  amount      DECIMAL(10,2) NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  category    TEXT NOT NULL,
  description TEXT,
  "user"      TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX ON transactions (date);
CREATE INDEX ON transactions ("user");

CREATE TABLE recurring (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name          TEXT NOT NULL,
  amount        DECIMAL(10,2) NOT NULL,
  type          TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  category      TEXT NOT NULL,
  day_of_month  INTEGER NOT NULL CHECK (day_of_month BETWEEN 1 AND 31),
  "user"        TEXT NOT NULL,
  shared        BOOLEAN DEFAULT false
);
