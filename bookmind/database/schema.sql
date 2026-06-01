-- BookMind PostgreSQL Database Schema
-- Version: 1.0.0

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================
-- USERS
-- ============================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firebase_uid VARCHAR(128) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  display_name VARCHAR(100),
  avatar_url TEXT,
  plan VARCHAR(20) DEFAULT 'free' CHECK (plan IN ('free', 'premium')),
  reading_goal_yearly INTEGER DEFAULT 12,
  reading_goal_weekly_pages INTEGER DEFAULT 50,
  timezone VARCHAR(50) DEFAULT 'UTC',
  notifications_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- BOOKS
-- ============================================
CREATE TABLE books (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  author VARCHAR(300) NOT NULL,
  isbn VARCHAR(20),
  cover_url TEXT,
  cover_color VARCHAR(7),
  category VARCHAR(50) DEFAULT 'other' CHECK (category IN (
    'roman', 'kisisel_gelisim', 'psikoloji', 'tarih',
    'is_dunyasi', 'finans', 'bilim', 'felsefe', 'other'
  )),
  status VARCHAR(20) DEFAULT 'okunacak' CHECK (status IN (
    'okunacak', 'okunuyor', 'tamamlandi', 'yarida_birakildi'
  )),
  total_pages INTEGER,
  current_page INTEGER DEFAULT 0,
  rating SMALLINT CHECK (rating BETWEEN 1 AND 5),
  started_at DATE,
  finished_at DATE,
  publisher VARCHAR(200),
  published_year SMALLINT,
  language VARCHAR(10) DEFAULT 'tr',
  is_favorite BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_books_user_id ON books(user_id);
CREATE INDEX idx_books_status ON books(status);
CREATE INDEX idx_books_category ON books(category);
CREATE INDEX idx_books_title_trgm ON books USING gin(title gin_trgm_ops);
CREATE INDEX idx_books_author_trgm ON books USING gin(author gin_trgm_ops);

-- ============================================
-- BOOK AI CONTENT
-- ============================================
CREATE TABLE book_ai_content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  summary_short TEXT,
  summary_detailed TEXT,
  main_idea TEXT,
  authors_message TEXT,
  action_plan JSONB,
  lessons JSONB,
  questions JSONB,
  similar_books JSONB,
  generated_at TIMESTAMPTZ DEFAULT NOW(),
  model_version VARCHAR(50) DEFAULT 'gpt-4o',
  tokens_used INTEGER,
  UNIQUE(book_id)
);

-- ============================================
-- QUOTES
-- ============================================
CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  page_number INTEGER,
  chapter VARCHAR(200),
  is_ai_generated BOOLEAN DEFAULT false,
  is_favorite BOOLEAN DEFAULT false,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_quotes_book_id ON quotes(book_id);
CREATE INDEX idx_quotes_user_id ON quotes(user_id);
CREATE INDEX idx_quotes_favorite ON quotes(is_favorite) WHERE is_favorite = true;

-- ============================================
-- NOTES
-- ============================================
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  page_number INTEGER,
  note_type VARCHAR(20) DEFAULT 'general' CHECK (note_type IN (
    'general', 'summary', 'question', 'insight', 'todo'
  )),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notes_book_id ON notes(book_id);
CREATE INDEX idx_notes_user_id ON notes(user_id);

-- ============================================
-- AI CHAT SESSIONS
-- ============================================
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  tokens_used INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_chat_sessions_book_id ON chat_sessions(book_id);
CREATE INDEX idx_chat_messages_session_id ON chat_messages(session_id);

-- ============================================
-- READING SESSIONS (for stats)
-- ============================================
CREATE TABLE reading_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pages_read INTEGER NOT NULL DEFAULT 0,
  duration_minutes INTEGER,
  session_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reading_sessions_user_id ON reading_sessions(user_id);
CREATE INDEX idx_reading_sessions_date ON reading_sessions(session_date);

-- ============================================
-- READING STREAKS
-- ============================================
CREATE TABLE reading_streaks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_read_date DATE,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ============================================
-- NOTIFICATIONS
-- ============================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'reminder',
  is_read BOOLEAN DEFAULT false,
  scheduled_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- USER AI USAGE (for plan limits)
-- ============================================
CREATE TABLE ai_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  feature VARCHAR(50) NOT NULL,
  tokens_used INTEGER DEFAULT 0,
  month_year VARCHAR(7) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, feature, month_year)
);

-- ============================================
-- TRIGGERS
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER books_updated_at BEFORE UPDATE ON books
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER notes_updated_at BEFORE UPDATE ON notes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER chat_sessions_updated_at BEFORE UPDATE ON chat_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- VIEWS
-- ============================================
CREATE VIEW user_stats AS
SELECT
  u.id AS user_id,
  COUNT(DISTINCT b.id) AS total_books,
  COUNT(DISTINCT CASE WHEN b.status = 'tamamlandi' THEN b.id END) AS completed_books,
  COUNT(DISTINCT CASE WHEN b.status = 'okunuyor' THEN b.id END) AS reading_books,
  COUNT(DISTINCT CASE WHEN EXTRACT(YEAR FROM b.finished_at) = EXTRACT(YEAR FROM NOW()) THEN b.id END) AS books_this_year,
  COUNT(DISTINCT CASE WHEN EXTRACT(MONTH FROM b.finished_at) = EXTRACT(MONTH FROM NOW())
    AND EXTRACT(YEAR FROM b.finished_at) = EXTRACT(YEAR FROM NOW()) THEN b.id END) AS books_this_month,
  COALESCE(SUM(b.total_pages), 0) AS total_pages,
  COUNT(DISTINCT q.id) AS total_quotes,
  COUNT(DISTINCT n.id) AS total_notes
FROM users u
LEFT JOIN books b ON b.user_id = u.id
LEFT JOIN quotes q ON q.user_id = u.id
LEFT JOIN notes n ON n.user_id = u.id
GROUP BY u.id;
