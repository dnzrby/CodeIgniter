const { query } = require('../config/database');
const { logger } = require('../utils/logger');

const getNotes = async (req, res) => {
  try {
    const { bookId } = req.params;
    const result = await query(
      `SELECT n.* FROM notes n
       JOIN books b ON b.id = n.book_id
       WHERE n.book_id = $1 AND b.user_id = $2
       ORDER BY n.created_at DESC`,
      [bookId, req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    logger.error('getNotes error', { error: err.message });
    res.status(500).json({ error: 'Notlar alınamadı' });
  }
};

const createNote = async (req, res) => {
  try {
    const { bookId } = req.params;
    const { content, page_number, note_type } = req.body;

    const bookResult = await query(
      'SELECT id FROM books WHERE id = $1 AND user_id = $2',
      [bookId, req.user.id]
    );
    if (bookResult.rows.length === 0) return res.status(404).json({ error: 'Kitap bulunamadı' });

    const result = await query(
      `INSERT INTO notes (book_id, user_id, content, page_number, note_type)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [bookId, req.user.id, content, page_number, note_type || 'general']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    logger.error('createNote error', { error: err.message });
    res.status(500).json({ error: 'Not eklenemedi' });
  }
};

const updateNote = async (req, res) => {
  try {
    const { noteId } = req.params;
    const { content, page_number, note_type } = req.body;

    const result = await query(
      `UPDATE notes SET content = $1, page_number = $2, note_type = $3
       WHERE id = $4 AND user_id = $5 RETURNING *`,
      [content, page_number, note_type, noteId, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not bulunamadı' });
    res.json(result.rows[0]);
  } catch (err) {
    logger.error('updateNote error', { error: err.message });
    res.status(500).json({ error: 'Not güncellenemedi' });
  }
};

const deleteNote = async (req, res) => {
  try {
    const { noteId } = req.params;
    const result = await query(
      'DELETE FROM notes WHERE id = $1 AND user_id = $2 RETURNING id',
      [noteId, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not bulunamadı' });
    res.json({ message: 'Not silindi' });
  } catch (err) {
    logger.error('deleteNote error', { error: err.message });
    res.status(500).json({ error: 'Not silinemedi' });
  }
};

const getQuotes = async (req, res) => {
  try {
    const { bookId } = req.params;
    const { favorite } = req.query;

    let whereClause = 'q.book_id = $1 AND b.user_id = $2';
    const params = [bookId, req.user.id];

    if (favorite === 'true') whereClause += ' AND q.is_favorite = true';

    const result = await query(
      `SELECT q.* FROM quotes q
       JOIN books b ON b.id = q.book_id
       WHERE ${whereClause} ORDER BY q.created_at DESC`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    logger.error('getQuotes error', { error: err.message });
    res.status(500).json({ error: 'Alıntılar alınamadı' });
  }
};

const createQuote = async (req, res) => {
  try {
    const { bookId } = req.params;
    const { content, page_number, chapter, tags } = req.body;

    const bookResult = await query(
      'SELECT id FROM books WHERE id = $1 AND user_id = $2',
      [bookId, req.user.id]
    );
    if (bookResult.rows.length === 0) return res.status(404).json({ error: 'Kitap bulunamadı' });

    const result = await query(
      `INSERT INTO quotes (book_id, user_id, content, page_number, chapter, tags)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [bookId, req.user.id, content, page_number, chapter, tags]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    logger.error('createQuote error', { error: err.message });
    res.status(500).json({ error: 'Alıntı eklenemedi' });
  }
};

const toggleFavoriteQuote = async (req, res) => {
  try {
    const { quoteId } = req.params;
    const result = await query(
      `UPDATE quotes SET is_favorite = NOT is_favorite
       WHERE id = $1 AND user_id = $2 RETURNING *`,
      [quoteId, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Alıntı bulunamadı' });
    res.json(result.rows[0]);
  } catch (err) {
    logger.error('toggleFavoriteQuote error', { error: err.message });
    res.status(500).json({ error: 'Favori güncellenemedi' });
  }
};

const getAllFavoriteQuotes = async (req, res) => {
  try {
    const result = await query(
      `SELECT q.*, b.title as book_title, b.author
       FROM quotes q JOIN books b ON b.id = q.book_id
       WHERE q.user_id = $1 AND q.is_favorite = true
       ORDER BY q.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    logger.error('getAllFavoriteQuotes error', { error: err.message });
    res.status(500).json({ error: 'Favori alıntılar alınamadı' });
  }
};

module.exports = {
  getNotes, createNote, updateNote, deleteNote,
  getQuotes, createQuote, toggleFavoriteQuote, getAllFavoriteQuotes,
};
