const { getOpenAI, MODELS, SYSTEM_PROMPTS } = require('../config/openai');
const { query } = require('../config/database');
const { logger } = require('../utils/logger');

const generateBookContent = async (book) => {
  const openai = getOpenAI();
  const prompt = `Kitap: "${book.title}" - Yazar: ${book.author}
Kategori: ${book.category}

Aşağıdaki JSON formatında kitap analizi oluştur:
{
  "summary_short": "100 kelimelik özet",
  "summary_detailed": "500 kelimelik detaylı özet",
  "main_idea": "Kitabın ana fikri (2-3 cümle)",
  "authors_message": "Yazarın vermek istediği mesaj",
  "lessons": [
    {"number": 1, "title": "Ders başlığı", "description": "Ders açıklaması"}
  ],
  "quotes": [
    {"content": "Önemli alıntı", "context": "Alıntının bağlamı"}
  ],
  "questions": {
    "knowledge": ["Bilgi soruları..."],
    "interpretation": ["Yorum soruları..."],
    "critical": ["Eleştirel düşünme soruları..."],
    "application": ["Uygulama soruları..."]
  },
  "action_plan": [
    {"action": "Eylem", "description": "Açıklama", "timeframe": "Zaman çerçevesi"}
  ],
  "similar_books": [
    {"title": "Kitap adı", "author": "Yazar", "reason": "Neden benzer"}
  ]
}

Lessons: 10 ders, Quotes: 8-10 alıntı, Her soru tipinden 3-4 soru, Action plan: 5-7 eylem, Similar books: 5 kitap`;

  const response = await openai.chat.completions.create({
    model: MODELS.smart,
    messages: [
      { role: 'system', content: SYSTEM_PROMPTS.bookAnalyst },
      { role: 'user', content: prompt },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
    max_tokens: 4000,
  });

  const content = JSON.parse(response.choices[0].message.content);
  const tokensUsed = response.usage.total_tokens;

  return { content, tokensUsed };
};

const saveBookAIContent = async (bookId, content, tokensUsed) => {
  await query(
    `INSERT INTO book_ai_content (
      book_id, summary_short, summary_detailed, main_idea,
      authors_message, action_plan, lessons, questions, similar_books, tokens_used
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    ON CONFLICT (book_id) DO UPDATE SET
      summary_short = EXCLUDED.summary_short,
      summary_detailed = EXCLUDED.summary_detailed,
      main_idea = EXCLUDED.main_idea,
      authors_message = EXCLUDED.authors_message,
      action_plan = EXCLUDED.action_plan,
      lessons = EXCLUDED.lessons,
      questions = EXCLUDED.questions,
      similar_books = EXCLUDED.similar_books,
      tokens_used = EXCLUDED.tokens_used,
      generated_at = NOW()`,
    [
      bookId,
      content.summary_short,
      content.summary_detailed,
      content.main_idea,
      content.authors_message,
      JSON.stringify(content.action_plan),
      JSON.stringify(content.lessons),
      JSON.stringify(content.questions),
      JSON.stringify(content.similar_books),
      tokensUsed,
    ]
  );

  if (content.quotes && content.quotes.length > 0) {
    const bookResult = await query('SELECT user_id FROM books WHERE id = $1', [bookId]);
    const userId = bookResult.rows[0]?.user_id;

    for (const quote of content.quotes) {
      await query(
        `INSERT INTO quotes (book_id, user_id, content, is_ai_generated)
         VALUES ($1, $2, $3, true)`,
        [bookId, userId, quote.content]
      );
    }
  }
};

const chatWithBook = async (book, messages, userMessage) => {
  const openai = getOpenAI();

  const systemPrompt = `${SYSTEM_PROMPTS.bookCoach}

Şu anda kullanıcı "${book.title}" (${book.author}) kitabı hakkında konuşuyor.
Kitap kategorisi: ${book.category}
${book.rating ? `Kullanıcının verdiği puan: ${book.rating}/5` : ''}`;

  const chatMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage },
  ];

  const response = await openai.chat.completions.create({
    model: MODELS.smart,
    messages: chatMessages,
    temperature: 0.8,
    max_tokens: 1000,
  });

  return {
    content: response.choices[0].message.content,
    tokensUsed: response.usage.total_tokens,
  };
};

const generateBookRecommendations = async (userId) => {
  const openai = getOpenAI();

  const booksResult = await query(
    `SELECT title, author, category, rating FROM books
     WHERE user_id = $1 AND status = 'tamamlandi'
     ORDER BY rating DESC NULLS LAST LIMIT 10`,
    [userId]
  );

  if (booksResult.rows.length === 0) return [];

  const bookList = booksResult.rows
    .map((b) => `"${b.title}" - ${b.author} (${b.category}${b.rating ? `, ${b.rating}/5` : ''})`)
    .join('\n');

  const response = await openai.chat.completions.create({
    model: MODELS.fast,
    messages: [
      { role: 'system', content: SYSTEM_PROMPTS.bookAnalyst },
      {
        role: 'user',
        content: `Kullanıcının okuduğu kitaplar:\n${bookList}\n\nBu kullanıcıya 5 kitap öner. JSON formatında yanıt ver:
{"recommendations": [{"title": "...", "author": "...", "category": "...", "reason": "..."}]}`,
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
    max_tokens: 800,
  });

  const result = JSON.parse(response.choices[0].message.content);
  return result.recommendations || [];
};

module.exports = {
  generateBookContent,
  saveBookAIContent,
  chatWithBook,
  generateBookRecommendations,
};
