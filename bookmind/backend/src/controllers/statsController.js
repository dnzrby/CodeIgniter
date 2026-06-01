const { query } = require('../config/database');
const { generateBookRecommendations } = require('../services/aiService');
const { logger } = require('../utils/logger');

const getStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const [overview, categoryStats, monthlyStats, streak] = await Promise.all([
      query('SELECT * FROM user_stats WHERE user_id = $1', [userId]),
      query(
        `SELECT category, COUNT(*) as count
         FROM books WHERE user_id = $1 AND status = 'tamamlandi'
         GROUP BY category ORDER BY count DESC`,
        [userId]
      ),
      query(
        `SELECT
           TO_CHAR(finished_at, 'YYYY-MM') as month,
           COUNT(*) as book_count,
           SUM(total_pages) as pages
         FROM books
         WHERE user_id = $1 AND status = 'tamamlandi' AND finished_at IS NOT NULL
           AND finished_at >= NOW() - INTERVAL '12 months'
         GROUP BY month ORDER BY month`,
        [userId]
      ),
      query(
        'SELECT * FROM reading_streaks WHERE user_id = $1',
        [userId]
      ),
    ]);

    res.json({
      overview: overview.rows[0] || {},
      category_breakdown: categoryStats.rows,
      monthly_reading: monthlyStats.rows,
      streak: streak.rows[0] || { current_streak: 0, longest_streak: 0 },
    });
  } catch (err) {
    logger.error('getStats error', { error: err.message });
    res.status(500).json({ error: 'İstatistikler alınamadı' });
  }
};

const getYearlySummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const year = req.params.year || new Date().getFullYear();

    const [books, totals, categories, bestMonth] = await Promise.all([
      query(
        `SELECT * FROM books
         WHERE user_id = $1 AND status = 'tamamlandi'
           AND EXTRACT(YEAR FROM finished_at) = $2
         ORDER BY total_pages DESC`,
        [userId, year]
      ),
      query(
        `SELECT COUNT(*) as book_count, SUM(total_pages) as total_pages
         FROM books
         WHERE user_id = $1 AND status = 'tamamlandi'
           AND EXTRACT(YEAR FROM finished_at) = $2`,
        [userId, year]
      ),
      query(
        `SELECT category, COUNT(*) as count
         FROM books
         WHERE user_id = $1 AND status = 'tamamlandi'
           AND EXTRACT(YEAR FROM finished_at) = $2
         GROUP BY category ORDER BY count DESC LIMIT 3`,
        [userId, year]
      ),
      query(
        `SELECT TO_CHAR(finished_at, 'Month') as month, COUNT(*) as count
         FROM books
         WHERE user_id = $1 AND status = 'tamamlandi'
           AND EXTRACT(YEAR FROM finished_at) = $2
         GROUP BY month ORDER BY count DESC LIMIT 1`,
        [userId, year]
      ),
    ]);

    const bookList = books.rows;
    const summary = {
      year,
      book_count: parseInt(totals.rows[0]?.book_count || 0),
      total_pages: parseInt(totals.rows[0]?.total_pages || 0),
      longest_book: bookList[0] || null,
      shortest_book: bookList[bookList.length - 1] || null,
      top_categories: categories.rows,
      best_month: bestMonth.rows[0] || null,
      books: bookList,
    };

    res.json(summary);
  } catch (err) {
    logger.error('getYearlySummary error', { error: err.message });
    res.status(500).json({ error: 'Yıllık özet alınamadı' });
  }
};

const getRecommendations = async (req, res) => {
  try {
    const recommendations = await generateBookRecommendations(req.user.id);
    res.json({ recommendations });
  } catch (err) {
    logger.error('getRecommendations error', { error: err.message });
    res.status(500).json({ error: 'Öneriler alınamadı' });
  }
};

const logReadingSession = async (req, res) => {
  try {
    const { book_id, pages_read, duration_minutes } = req.body;

    await query(
      `INSERT INTO reading_sessions (book_id, user_id, pages_read, duration_minutes)
       VALUES ($1, $2, $3, $4)`,
      [book_id, req.user.id, pages_read, duration_minutes]
    );

    if (pages_read > 0) {
      await query(
        `INSERT INTO reading_streaks (user_id, current_streak, longest_streak, last_read_date)
         VALUES ($1, 1, 1, CURRENT_DATE)
         ON CONFLICT (user_id) DO UPDATE SET
           current_streak = CASE
             WHEN reading_streaks.last_read_date = CURRENT_DATE - 1 THEN reading_streaks.current_streak + 1
             WHEN reading_streaks.last_read_date = CURRENT_DATE THEN reading_streaks.current_streak
             ELSE 1
           END,
           longest_streak = GREATEST(reading_streaks.longest_streak,
             CASE
               WHEN reading_streaks.last_read_date = CURRENT_DATE - 1 THEN reading_streaks.current_streak + 1
               ELSE 1
             END),
           last_read_date = CURRENT_DATE,
           updated_at = NOW()`,
        [req.user.id]
      );
    }

    res.status(201).json({ message: 'Okuma seansı kaydedildi' });
  } catch (err) {
    logger.error('logReadingSession error', { error: err.message });
    res.status(500).json({ error: 'Okuma seansı kaydedilemedi' });
  }
};

module.exports = { getStats, getYearlySummary, getRecommendations, logReadingSession };
