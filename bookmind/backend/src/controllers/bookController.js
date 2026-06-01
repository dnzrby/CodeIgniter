const { query } = require('../config/database');
const { generateBookContent, saveBookAIContent } = require('../services/aiService');
const { logger } = require('../utils/logger');
const { getStorage } = require('../config/firebase');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');

const getBooks = async (req, res) => {
  try {
    const { status, category, search, sort = 'created_at', order = 'DESC', page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let conditions = ['b.user_id = $1'];
    let params = [req.user.id];
    let paramCount = 1;

    if (status) {
      paramCount++;
      conditions.push(`b.status = $${paramCount}`);
      params.push(status);
    }

    if (category) {
      paramCount++;
      conditions.push(`b.category = $${paramCount}`);
      params.push(category);
    }

    if (search) {
      paramCount++;
      conditions.push(`(b.title ILIKE $${paramCount} OR b.author ILIKE $${paramCount})`);
      params.push(`%${search}%`);
    }

    const whereClause = conditions.join(' AND ');
    const validSorts = ['created_at', 'title', 'author', 'rating', 'finished_at'];
    const sortField = validSorts.includes(sort) ? sort : 'created_at';
    const sortOrder = order === 'ASC' ? 'ASC' : 'DESC';

    const countResult = await query(
      `SELECT COUNT(*) FROM books b WHERE ${whereClause}`,
      params
    );

    params.push(parseInt(limit), offset);
    const booksResult = await query(
      `SELECT b.*,
        (SELECT COUNT(*) FROM quotes q WHERE q.book_id = b.id) as quote_count,
        (SELECT COUNT(*) FROM notes n WHERE n.book_id = b.id) as note_count
       FROM books b WHERE ${whereClause}
       ORDER BY b.${sortField} ${sortOrder}
       LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`,
      params
    );

    res.json({
      books: booksResult.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(parseInt(countResult.rows[0].count) / parseInt(limit)),
      },
    });
  } catch (err) {
    logger.error('getBooks error', { error: err.message });
    res.status(500).json({ error: 'Kitaplar alınamadı' });
  }
};

const getBook = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT b.*,
        ai.summary_short, ai.summary_detailed, ai.main_idea, ai.authors_message,
        ai.action_plan, ai.lessons, ai.questions, ai.similar_books, ai.generated_at
       FROM books b
       LEFT JOIN book_ai_content ai ON ai.book_id = b.id
       WHERE b.id = $1 AND b.user_id = $2`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Kitap bulunamadı' });
    }

    const book = result.rows[0];

    const [quotesResult, notesResult] = await Promise.all([
      query('SELECT * FROM quotes WHERE book_id = $1 ORDER BY created_at DESC', [id]),
      query('SELECT * FROM notes WHERE book_id = $1 ORDER BY created_at DESC', [id]),
    ]);

    res.json({
      ...book,
      quotes: quotesResult.rows,
      notes: notesResult.rows,
    });
  } catch (err) {
    logger.error('getBook error', { error: err.message });
    res.status(500).json({ error: 'Kitap alınamadı' });
  }
};

const createBook = async (req, res) => {
  try {
    const {
      title, author, isbn, category, status, total_pages,
      current_page, rating, started_at, finished_at,
      publisher, published_year, language,
    } = req.body;

    const result = await query(
      `INSERT INTO books (
        user_id, title, author, isbn, category, status, total_pages,
        current_page, rating, started_at, finished_at, publisher, published_year, language
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *`,
      [
        req.user.id, title, author, isbn, category || 'other',
        status || 'okunacak', total_pages, current_page || 0,
        rating, started_at, finished_at, publisher, published_year, language || 'tr',
      ]
    );

    const book = result.rows[0];

    if (status === 'tamamlandi' || status === 'okunuyor') {
      generateBookContent(book)
        .then(({ content, tokensUsed }) => saveBookAIContent(book.id, content, tokensUsed))
        .catch((err) => logger.error('AI content generation failed', { bookId: book.id, error: err.message }));
    }

    res.status(201).json(book);
  } catch (err) {
    logger.error('createBook error', { error: err.message });
    res.status(500).json({ error: 'Kitap eklenemedi' });
  }
};

const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const fields = Object.keys(updates)
      .filter((key) => ['title', 'author', 'isbn', 'category', 'status', 'total_pages',
        'current_page', 'rating', 'started_at', 'finished_at', 'publisher',
        'published_year', 'language', 'is_favorite'].includes(key))
      .map((key, i) => `${key} = $${i + 2}`)
      .join(', ');

    if (!fields) return res.status(400).json({ error: 'Güncellenecek alan yok' });

    const values = Object.keys(updates)
      .filter((key) => ['title', 'author', 'isbn', 'category', 'status', 'total_pages',
        'current_page', 'rating', 'started_at', 'finished_at', 'publisher',
        'published_year', 'language', 'is_favorite'].includes(key))
      .map((key) => updates[key]);

    const result = await query(
      `UPDATE books SET ${fields} WHERE id = $1 AND user_id = $${values.length + 2} RETURNING *`,
      [id, ...values, req.user.id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Kitap bulunamadı' });

    res.json(result.rows[0]);
  } catch (err) {
    logger.error('updateBook error', { error: err.message });
    res.status(500).json({ error: 'Kitap güncellenemedi' });
  }
};

const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(
      'DELETE FROM books WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Kitap bulunamadı' });

    res.json({ message: 'Kitap silindi' });
  } catch (err) {
    logger.error('deleteBook error', { error: err.message });
    res.status(500).json({ error: 'Kitap silinemedi' });
  }
};

const uploadCover = async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.file) return res.status(400).json({ error: 'Dosya yüklenmedi' });

    const bookResult = await query(
      'SELECT id FROM books WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );
    if (bookResult.rows.length === 0) return res.status(404).json({ error: 'Kitap bulunamadı' });

    const optimized = await sharp(req.file.buffer)
      .resize(400, 600, { fit: 'cover' })
      .jpeg({ quality: 85 })
      .toBuffer();

    const bucket = getStorage().bucket();
    const fileName = `covers/${req.user.id}/${id}-${uuidv4()}.jpg`;
    const file = bucket.file(fileName);

    await file.save(optimized, { contentType: 'image/jpeg', public: true });

    const coverUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
    await query('UPDATE books SET cover_url = $1 WHERE id = $2', [coverUrl, id]);

    res.json({ cover_url: coverUrl });
  } catch (err) {
    logger.error('uploadCover error', { error: err.message });
    res.status(500).json({ error: 'Kapak yüklenemedi' });
  }
};

const regenerateAI = async (req, res) => {
  try {
    const { id } = req.params;
    const bookResult = await query(
      'SELECT * FROM books WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );
    if (bookResult.rows.length === 0) return res.status(404).json({ error: 'Kitap bulunamadı' });

    const book = bookResult.rows[0];
    const { content, tokensUsed } = await generateBookContent(book);
    await saveBookAIContent(book.id, content, tokensUsed);

    const aiResult = await query(
      'SELECT * FROM book_ai_content WHERE book_id = $1',
      [id]
    );

    res.json(aiResult.rows[0]);
  } catch (err) {
    logger.error('regenerateAI error', { error: err.message });
    res.status(500).json({ error: 'AI içerik oluşturulamadı' });
  }
};

module.exports = { getBooks, getBook, createBook, updateBook, deleteBook, uploadCover, regenerateAI };
