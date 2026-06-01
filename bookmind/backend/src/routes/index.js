const express = require('express');
const router = express.Router();
const multer = require('multer');
const rateLimit = require('express-rate-limit');

const { authenticate, checkBookLimit } = require('../middleware/auth');
const bookController = require('../controllers/bookController');
const chatController = require('../controllers/chatController');
const noteController = require('../controllers/noteController');
const statsController = require('../controllers/statsController');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { error: 'Çok fazla AI isteği, lütfen bekleyin' },
});

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { error: 'Çok fazla mesaj, lütfen bekleyin' },
});

// Auth middleware for all routes
router.use(authenticate);

// Books
router.get('/books', bookController.getBooks);
router.post('/books', checkBookLimit, bookController.createBook);
router.get('/books/:id', bookController.getBook);
router.put('/books/:id', bookController.updateBook);
router.delete('/books/:id', bookController.deleteBook);
router.post('/books/:id/cover', upload.single('cover'), bookController.uploadCover);
router.post('/books/:id/regenerate-ai', aiLimiter, bookController.regenerateAI);

// Notes
router.get('/books/:bookId/notes', noteController.getNotes);
router.post('/books/:bookId/notes', noteController.createNote);
router.put('/notes/:noteId', noteController.updateNote);
router.delete('/notes/:noteId', noteController.deleteNote);

// Quotes
router.get('/books/:bookId/quotes', noteController.getQuotes);
router.post('/books/:bookId/quotes', noteController.createQuote);
router.put('/quotes/:quoteId/favorite', noteController.toggleFavoriteQuote);
router.get('/favorites/quotes', noteController.getAllFavoriteQuotes);

// Chat
router.get('/books/:bookId/chat/sessions', chatController.getSessions);
router.post('/books/:bookId/chat/sessions', chatController.createSession);
router.get('/chat/sessions/:sessionId/messages', chatController.getMessages);
router.post('/chat/sessions/:sessionId/messages', chatLimiter, chatController.sendMessage);
router.delete('/chat/sessions/:sessionId', chatController.deleteSession);

// Stats
router.get('/stats', statsController.getStats);
router.get('/stats/yearly/:year?', statsController.getYearlySummary);
router.get('/stats/recommendations', aiLimiter, statsController.getRecommendations);
router.post('/stats/reading-session', statsController.logReadingSession);

module.exports = router;
