# 📚 BookMind — Kişisel Dijital Kütüphane

> Okuduğunuz kitapları kaydedin, AI ile daha derin anlayın, bilginizi büyütün.

## Mimari Genel Bakış

```
bookmind/
├── backend/              # Node.js + Express API
│   ├── src/
│   │   ├── config/       # DB, Firebase, OpenAI config
│   │   ├── controllers/  # Route handler'ları
│   │   ├── middleware/   # Auth, rate limit
│   │   ├── routes/       # API endpoint tanımları
│   │   ├── services/     # AI servis katmanı
│   │   └── utils/        # Logger vb.
│   └── .env.example
│
├── mobile/               # React Native (Expo) uygulaması
│   ├── src/
│   │   ├── components/   # Yeniden kullanılabilir bileşenler
│   │   ├── navigation/   # Stack + Tab navigasyon
│   │   ├── screens/      # Tüm ekranlar
│   │   │   ├── auth/     # Login, Register, Onboarding
│   │   │   ├── home/     # Ana sayfa
│   │   │   ├── book/     # Kitap detay, ekleme, chat, alıntılar
│   │   │   ├── library/  # Kütüphane listesi
│   │   │   ├── stats/    # İstatistikler, yıllık özet
│   │   │   └── profile/  # Profil, ayarlar
│   │   ├── services/     # API istemcisi
│   │   ├── store/        # Zustand global state
│   │   └── theme/        # Renkler, tipografi, spacing
│   └── App.tsx
│
├── database/
│   └── schema.sql        # PostgreSQL şeması
│
└── docs/
    ├── api-documentation.md
    └── development-plan.md
```

## Teknoloji Stack

| Katman | Teknoloji |
|--------|-----------|
| Mobile | React Native + Expo |
| State | Zustand + React Query |
| Backend | Node.js + Express |
| Database | PostgreSQL |
| Auth | Firebase Authentication |
| Storage | Firebase Storage |
| AI | OpenAI GPT-4o |
| Cache | Redis |

## Kurulum

### Backend
```bash
cd backend
cp .env.example .env
# .env dosyasını doldurun
npm install
npm run migrate
npm run dev
```

### Mobile
```bash
cd mobile
npm install
# app.config.js içine Firebase config ekleyin
npx expo start
```

### Database
```bash
psql -U postgres -d bookmind -f database/schema.sql
```

## Temel Özellikler

### 📱 Mobil Uygulama
- **Onboarding**: 4 aşamalı hoş geldin ekranı
- **Auth**: E-posta + Google giriş
- **Kitap CRUD**: Tam yönetim (kapak fotoğrafı dahil)
- **Kütüphane**: Grid/liste görünümü, arama, filtreleme
- **Kitap Detay**: Tüm AI içerikler sekme bazlı
- **AI Chat**: Kitap koçu sohbet arayüzü
- **İstatistikler**: Grafikler, streak, kategori dağılımı
- **Yıllık Özet**: Spotify Wrapped tarzı
- **Favori Alıntılar**: Kopyala/paylaş
- **Profil**: Tema, hedefler, bildirimler

### 🤖 AI Özellikleri
- Otomatik 100 kelimelik özet
- Detaylı özet
- Ana fikir analizi
- Yazarın mesajı
- 10 ders çıkarımı
- 4 kategoride sorular
- Aksiyon planı
- Benzer kitap önerileri
- Serbest sohbet

### 📊 İstatistikler
- Toplam/tamamlanan/okunan kitap
- Toplam sayfa
- Aylık okuma grafiği
- Kategori dağılımı
- Okuma serisi (streak)
- Yıllık özet & paylaşım

## Plan Karşılaştırması

| Özellik | Ücretsiz | Premium |
|---------|----------|---------|
| Kitap sayısı | 20 | Sınırsız |
| AI özet | ✅ | ✅ |
| AI chat | Sınırlı | Sınırsız |
| Yıllık özet | ✅ | ✅ |
| Gelişmiş analitik | ❌ | ✅ |
| Öncelikli destek | ❌ | ✅ |

## Lisans
MIT
