const { query } = require('../config/database');
const { chatWithBook } = require('../services/aiService');
const { logger } = require('../utils/logger');

const getSessions = async (req, res) => {
  try {
    const { bookId } = req.params;
    const result = await query(
      `SELECT cs.*, COUNT(cm.id) as message_count
       FROM chat_sessions cs
       LEFT JOIN chat_messages cm ON cm.session_id = cs.id
       WHERE cs.book_id = $1 AND cs.user_id = $2
       GROUP BY cs.id ORDER BY cs.updated_at DESC`,
      [bookId, req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    logger.error('getSessions error', { error: err.message });
    res.status(500).json({ error: 'Sohbet geçmişi alınamadı' });
  }
};

const createSession = async (req, res) => {
  try {
    const { bookId } = req.params;
    const { title } = req.body;

    const bookResult = await query(
      'SELECT id FROM books WHERE id = $1 AND user_id = $2',
      [bookId, req.user.id]
    );
    if (bookResult.rows.length === 0) return res.status(404).json({ error: 'Kitap bulunamadı' });

    const result = await query(
      'INSERT INTO chat_sessions (book_id, user_id, title) VALUES ($1, $2, $3) RETURNING *',
      [bookId, req.user.id, title || 'Yeni Sohbet']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    logger.error('createSession error', { error: err.message });
    res.status(500).json({ error: 'Sohbet başlatılamadı' });
  }
};

const getMessages = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const sessionResult = await query(
      'SELECT cs.* FROM chat_sessions cs WHERE cs.id = $1 AND cs.user_id = $2',
      [sessionId, req.user.id]
    );
    if (sessionResult.rows.length === 0) return res.status(404).json({ error: 'Sohbet bulunamadı' });

    const result = await query(
      'SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC',
      [sessionId]
    );
    res.json(result.rows);
  } catch (err) {
    logger.error('getMessages error', { error: err.message });
    res.status(500).json({ error: 'Mesajlar alınamadı' });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { message } = req.body;

    if (!message?.trim()) return res.status(400).json({ error: 'Mesaj boş olamaz' });

    const sessionResult = await query(
      `SELECT cs.*, b.title, b.author, b.category, b.rating
       FROM chat_sessions cs
       JOIN books b ON b.id = cs.book_id
       WHERE cs.id = $1 AND cs.user_id = $2`,
      [sessionId, req.user.id]
    );
    if (sessionResult.rows.length === 0) return res.status(404).json({ error: 'Sohbet bulunamadı' });

    const session = sessionResult.rows[0];

    const historyResult = await query(
      `SELECT role, content FROM chat_messages
       WHERE session_id = $1 ORDER BY created_at ASC`,
      [sessionId]
    );

    await query(
      'INSERT INTO chat_messages (session_id, role, content) VALUES ($1, $2, $3)',
      [sessionId, 'user', message]
    );

    const { content: aiResponse, tokensUsed } = await chatWithBook(
      session, historyResult.rows, message
    );

    const aiMessageResult = await query(
      'INSERT INTO chat_messages (session_id, role, content, tokens_used) VALUES ($1, $2, $3, $4) RETURNING *',
      [sessionId, 'assistant', aiResponse, tokensUsed]
    );

    await query(
      'UPDATE chat_sessions SET updated_at = NOW() WHERE id = $1',
      [sessionId]
    );

    res.json(aiMessageResult.rows[0]);
  } catch (err) {
    logger.error('sendMessage error', { error: err.message });
    res.status(500).json({ error: 'Mesaj gönderilemedi' });
  }
};

const deleteSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const result = await query(
      'DELETE FROM chat_sessions WHERE id = $1 AND user_id = $2 RETURNING id',
      [sessionId, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Sohbet bulunamadı' });
    res.json({ message: 'Sohbet silindi' });
  } catch (err) {
    logger.error('deleteSession error', { error: err.message });
    res.status(500).json({ error: 'Sohbet silinemedi' });
  }
};

module.exports = { getSessions, createSession, getMessages, sendMessage, deleteSession };
