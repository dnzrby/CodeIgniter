# BookMind API Dokümantasyonu

Base URL: `https://api.bookmind.app/api/v1`

Tüm istekler `Authorization: Bearer <firebase_id_token>` header'ı gerektirir.

---

## Authentication

Firebase ID Token kullanılır. Token her 1 saatte yenilenir, client tarafı otomatik yenileme yapmalıdır.

---

## Books

### GET /books
Kullanıcının kitaplarını listeler.

**Query Parameters:**
| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| status | string | okunacak, okunuyor, tamamlandi, yarida_birakildi |
| category | string | roman, kisisel_gelisim, ... |
| search | string | Başlık veya yazar arama |
| sort | string | created_at, title, rating, finished_at |
| order | string | ASC, DESC |
| page | number | Sayfa numarası (default: 1) |
| limit | number | Sayfa başına kitap (default: 20, max: 50) |

**Response:**
```json
{
  "books": [...],
  "pagination": {
    "total": 42,
    "page": 1,
    "limit": 20,
    "pages": 3
  }
}
```

### POST /books
Yeni kitap ekler.

**Body:**
```json
{
  "title": "Atomic Habits",
  "author": "James Clear",
  "category": "kisisel_gelisim",
  "status": "tamamlandi",
  "total_pages": 320,
  "current_page": 320,
  "rating": 5,
  "started_at": "2024-01-01",
  "finished_at": "2024-01-15"
}
```

### GET /books/:id
Kitap detayını getirir (AI içerik, notlar, alıntılar dahil).

### PUT /books/:id
Kitap günceller.

### DELETE /books/:id
Kitap siler (cascade: notlar, alıntılar, chat).

### POST /books/:id/cover
Kapak fotoğrafı yükler. `multipart/form-data`, field: `cover`.

### POST /books/:id/regenerate-ai
AI içeriği yeniden oluşturur (rate limit: 20/dakika).

---

## Notes

### GET /books/:bookId/notes
### POST /books/:bookId/notes
```json
{ "content": "...", "page_number": 42, "note_type": "insight" }
```
### PUT /notes/:noteId
### DELETE /notes/:noteId

---

## Quotes

### GET /books/:bookId/quotes
Query: `?favorite=true` sadece favorileri getirir.

### POST /books/:bookId/quotes
```json
{ "content": "...", "page_number": 18, "chapter": "Bölüm 2", "tags": ["motivasyon"] }
```

### PUT /quotes/:quoteId/favorite
Favori toggle.

### GET /favorites/quotes
Tüm favori alıntılar (kitap bilgisi ile).

---

## Chat

### GET /books/:bookId/chat/sessions
Sohbet geçmişi.

### POST /books/:bookId/chat/sessions
```json
{ "title": "İlk Sohbet" }
```

### GET /chat/sessions/:sessionId/messages
### POST /chat/sessions/:sessionId/messages
```json
{ "message": "Bu kitabın ana fikri nedir?" }
```
### DELETE /chat/sessions/:sessionId

---

## Stats

### GET /stats
Genel istatistikler (overview, categories, monthly, streak).

### GET /stats/yearly/:year
Yıllık özet (Spotify Wrapped formatı).

### GET /stats/recommendations
AI kitap önerileri (rate limit: 20/dakika).

### POST /stats/reading-session
```json
{ "book_id": "...", "pages_read": 30, "duration_minutes": 45 }
```

---

## Error Responses

```json
{ "error": "Hata mesajı" }
{ "error": "Bu özellik premium plan gerektirir", "upgrade_required": true }
```

HTTP Status Codes:
- `200` Başarılı
- `201` Oluşturuldu
- `400` Geçersiz istek
- `401` Kimlik doğrulama hatası
- `403` Yetki yok / Plan limiti
- `404` Bulunamadı
- `429` Rate limit aşıldı
- `500` Sunucu hatası
