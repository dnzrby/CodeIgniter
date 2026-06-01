# BookMind — Geliştirme Planı

## MVP (Minimum Viable Product) — 8 Hafta

### Sprint 1–2 (Hafta 1–2): Altyapı & Auth
**Hedef:** Uygulama çalışır, kullanıcı giriş yapabilir.

- [ ] PostgreSQL veritabanı kurulumu ve migration
- [ ] Firebase projesi oluşturma (Auth + Storage)
- [ ] Backend Express sunucusu (health check, auth middleware)
- [ ] React Native Expo projesi kurulumu
- [ ] Firebase Auth entegrasyonu (e-posta, Google)
- [ ] Onboarding ekranları (4 slide)
- [ ] Login / Register ekranları
- [ ] Navigation stack kurulumu
- [ ] Theme sistemi (light/dark)

**Çıktı:** Kullanıcı kayıt olup giriş yapabiliyor.

---

### Sprint 3–4 (Hafta 3–4): Kitap CRUD
**Hedef:** Kullanıcı kitap ekleyip görebilir.

- [ ] Kitap ekleme formu (tüm alanlar)
- [ ] Kapak fotoğrafı yükleme (Firebase Storage)
- [ ] Kitap listesi (grid + liste görünümü)
- [ ] Arama ve filtreleme
- [ ] Kitap detay sayfası (temel bilgiler)
- [ ] Kitap düzenleme ve silme
- [ ] Not ekleme / düzenleme / silme
- [ ] Alıntı ekleme ve favori sistemi
- [ ] Ana sayfa istatistik kartları

**Çıktı:** Tam kitap yönetimi çalışıyor.

---

### Sprint 5–6 (Hafta 5–6): AI Entegrasyonu
**Hedef:** AI özellikleri çalışır.

- [ ] OpenAI API entegrasyonu (backend)
- [ ] Kitap eklendikten sonra otomatik AI içerik üretimi
- [ ] Özet, ana fikir, yazarın mesajı
- [ ] 10 ders listesi
- [ ] Soru tipleri (4 kategori)
- [ ] Aksiyon planı
- [ ] Benzer kitap önerileri
- [ ] AI chat arayüzü
- [ ] Sohbet geçmişi

**Çıktı:** AI özellikleri entegre edildi.

---

### Sprint 7–8 (Hafta 7–8): İstatistik & Yayın
**Hedef:** Uygulama App Store'a hazır.

- [ ] İstatistik sayfası (tümü)
- [ ] Aylık bar chart
- [ ] Streak sistemi
- [ ] Yıllık özet ekranı (Spotify Wrapped tarzı)
- [ ] Paylaşım özelliği
- [ ] Push notification kurulumu
- [ ] Performance optimizasyonu
- [ ] Hata yönetimi ve loading state'leri
- [ ] App Store / Play Store görselleri
- [ ] Beta testi

**Çıktı:** MVP yayında.

---

## Gelişmiş Sürüm (v2.0) — 12 Hafta Ek

### Faz 1: Premium Özellikler
- [ ] Stripe ödeme entegrasyonu (veya RevenueCat)
- [ ] Premium plan yönetimi
- [ ] Sınırsız kitap (premium)
- [ ] Sınırsız AI sohbet (premium)
- [ ] Gelişmiş analitik (premium)

### Faz 2: Sosyal Özellikler
- [ ] Kullanıcı profili sayfası (public)
- [ ] Kitap incelemesi paylaşma
- [ ] Takip sistemi
- [ ] Topluluk kitap listesi
- [ ] Okuma grupları

### Faz 3: Gelişmiş AI
- [ ] Ses ile kitap özeti (TTS)
- [ ] Kitap karşılaştırma AI
- [ ] Kişiselleştirilmiş öğrenme yolu
- [ ] Mind map oluşturucu
- [ ] Flashcard üreteci (Anki formatı)

### Faz 4: Entegrasyonlar
- [ ] Goodreads import
- [ ] Amazon Kindle highlight import
- [ ] Notion export
- [ ] Obsidian vault export
- [ ] Google Books API (otomatik kitap bilgisi)
- [ ] Open Library API

### Faz 5: Platform Genişletme
- [ ] Web uygulaması (Next.js)
- [ ] iPad optimizasyonu
- [ ] Apple Watch komplikasyonu
- [ ] Widget (okuma istatistiği)
- [ ] macOS uygulaması (Catalyst)

---

## Teknik Borç & İyileştirmeler

### Backend
- [ ] Redis cache katmanı (kitap AI içerikleri)
- [ ] Bull queue (asenkron AI işlemleri)
- [ ] WebSocket (canlı chat güncellemeleri)
- [ ] Rate limiting per-user
- [ ] API versiyonlama
- [ ] Kapsamlı birim testleri (%80+ coverage)
- [ ] OpenTelemetry tracing
- [ ] Database connection pooling optimizasyonu

### Mobile
- [ ] Skeleton loading screen
- [ ] Offline mode (sqlite cache)
- [ ] Image lazy loading
- [ ] Deep linking
- [ ] App shortcuts (iOS/Android)
- [ ] Accessibility (VoiceOver/TalkBack)
- [ ] RTL dil desteği
- [ ] Localization (EN, AR, FR)

---

## Maliyet Tahmini (Aylık)

| Servis | Ücretsiz Kullanıcı | Premium Kullanıcı |
|--------|-------------------|------------------|
| Firebase (Auth + Storage) | $0–25 | $25–100 |
| PostgreSQL (Supabase/RDS) | $0–25 | $25–100 |
| OpenAI API | ~$0.01/kitap | ~$0.05/sohbet |
| Vercel/Railway (Backend) | $0–20 | $20–50 |
| **Toplam** | **~$0–70** | **~$70–250** |

**Break-even:** 50 premium kullanıcı @ $9.99/ay

---

## KPI Hedefleri (3 Ay)

| Metrik | Hedef |
|--------|-------|
| Toplam Kullanıcı | 1,000 |
| Aktif Kullanıcı (DAU) | 200 |
| Premium Dönüşüm | %5 (50 kullanıcı) |
| Ortalama Kitap/Kullanıcı | 8 |
| AI İstek/Gün | 500 |
| App Store Puanı | 4.5+ |
