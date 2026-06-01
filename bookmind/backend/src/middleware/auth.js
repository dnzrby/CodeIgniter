const { getAuth } = require('../config/firebase');
const { query } = require('../config/database');
const { logger } = require('../utils/logger');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Kimlik doğrulama gerekli' });
    }

    const token = authHeader.split(' ')[1];
    const decodedToken = await getAuth().verifyIdToken(token);

    const result = await query(
      'SELECT * FROM users WHERE firebase_uid = $1',
      [decodedToken.uid]
    );

    if (result.rows.length === 0) {
      const newUser = await query(
        `INSERT INTO users (firebase_uid, email, display_name, avatar_url)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [decodedToken.uid, decodedToken.email, decodedToken.name, decodedToken.picture]
      );
      req.user = newUser.rows[0];
    } else {
      req.user = result.rows[0];
    }

    next();
  } catch (err) {
    logger.error('Auth middleware error', { error: err.message });
    if (err.code === 'auth/id-token-expired') {
      return res.status(401).json({ error: 'Token süresi dolmuş' });
    }
    return res.status(401).json({ error: 'Geçersiz token' });
  }
};

const requirePremium = (req, res, next) => {
  if (req.user.plan !== 'premium') {
    return res.status(403).json({
      error: 'Bu özellik premium plan gerektirir',
      upgrade_required: true,
    });
  }
  next();
};

const checkBookLimit = async (req, res, next) => {
  if (req.user.plan === 'premium') return next();

  const result = await query(
    'SELECT COUNT(*) FROM books WHERE user_id = $1',
    [req.user.id]
  );

  if (parseInt(result.rows[0].count) >= 20) {
    return res.status(403).json({
      error: 'Ücretsiz planda maksimum 20 kitap ekleyebilirsiniz',
      upgrade_required: true,
    });
  }
  next();
};

module.exports = { authenticate, requirePremium, checkBookLimit };
