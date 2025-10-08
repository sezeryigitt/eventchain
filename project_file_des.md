# EventChain - Proje Dosya ve Klasör Yapısı Dokümantasyonu

Bu dokümantasyon, EventChain blockchain tabanlı biletleme sisteminin tüm dosya ve klasör yapısını detaylı bir şekilde açıklar.

## 📋 İçindekiler
1. [Proje Genel Yapısı](#proje-genel-yapısı)
2. [Kök Dizin Dosyaları](#kök-dizin-dosyaları)
3. [Backend Yapısı](#backend-yapısı)
4. [Frontend Yapısı](#frontend-yapısı)
5. [Contracts (Blockchain) Yapısı](#contracts-blockchain-yapısı)
6. [Veri Akışı](#veri-akışı)

---

## Proje Genel Yapısı

```
ticketDapp/
├── .git/                    # Git versiyon kontrol sistemi
├── .kiro/                   # Kiro IDE ayarları ve spec dosyaları
├── .vscode/                 # VS Code editör ayarları
├── backend/                 # Express.js API sunucusu
├── contracts/               # Hardhat + Solidity akıllı sözleşmeleri
├── frontend/                # React + Vite frontend uygulaması
├── .editorconfig           # Editör kod formatı ayarları
├── .env                    # Ortam değişkenleri (GİZLİ)
├── .gitignore              # Git'in görmezden geleceği dosyalar
├── docker-compose.yml      # Docker servis orkestrasyonu
├── project_file_des.md     # Bu dosya - Proje dokümantasyonu
└── README.md               # Proje açıklaması ve kurulum rehberi
```

---

## Kök Dizin Dosyaları

### `.editorconfig`
**Amaç:** Farklı editörlerde tutarlı kod formatı sağlar
- Girinti boyutu, satır sonu karakterleri gibi ayarları tanımlar
- Tüm geliştiricilerin aynı formatta kod yazmasını sağlar

### `.env`
**Amaç:** Hassas ortam değişkenlerini saklar
- MongoDB bağlantı URL'i
- Blockchain contract adresleri
- API portları ve URL'leri
- **ÖNEMLİ:** Bu dosya asla git'e eklenmemeli (`.gitignore`'da)

### `.gitignore`
**Amaç:** Git'in takip etmemesi gereken dosyaları belirtir
- `node_modules/` klasörleri
- `.env` dosyası
- Build çıktıları (`dist/`, `build/`)
- Log dosyaları

### `docker-compose.yml`
**Amaç:** Tüm servisleri tek komutla başlatır
**Servisler:**
- **mongodb:** MongoDB veritabanı (port 27017)
- **backend:** Express API sunucusu (port 4001)
- **frontend:** React uygulaması (port 5173)
- **hardhat:** Blockchain node (port 8545)

**Özellikler:**
- Servisler arası network bağlantısı
- Volume yönetimi (veri kalıcılığı)
- Health check'ler
- Otomatik yeniden başlatma

### `README.md`
**Amaç:** Proje hakkında genel bilgi ve kurulum rehberi
- Proje açıklaması
- Teknoloji stack'i
- Kurulum adımları
- Kullanım kılavuzu
- Tamamlanan ve yapılacak görevler

---

## Backend Yapısı

```
backend/
├── node_modules/           # NPM bağımlılıkları
├── routes/                 # API route dosyaları (eski yapı)
├── scripts/                # Yardımcı scriptler
├── src/                    # Kaynak kod (yeni yapı)
│   ├── middleware/         # Express middleware'leri
│   ├── models/             # MongoDB Mongoose modelleri
│   ├── routes/             # API endpoint'leri
│   ├── utils/              # Yardımcı fonksiyonlar
│   └── db-mongo.js         # MongoDB bağlantı yöneticisi
├── .dockerignore          # Docker build'de görmezden gelinecek dosyalar
├── .env                   # Backend ortam değişkenleri
├── db.js                  # Eski veritabanı bağlantı dosyası
├── Dockerfile             # Backend Docker image tanımı
├── entrypoint.sh          # Container başlangıç scripti
├── package.json           # NPM bağımlılıkları ve scriptler
├── package-lock.json      # Bağımlılık versiyonları (lock)
└── server.js              # Ana sunucu giriş noktası
```

### Backend Ana Dosyalar

#### `server.js`
**Amaç:** Express sunucusunun ana giriş noktası
**İşlevler:**
- Express uygulamasını başlatır
- Middleware'leri yapılandırır (CORS, JSON parser)
- Route'ları tanımlar
- MongoDB bağlantısını kurar
- Port 4001'de dinlemeye başlar

**Önemli Route'lar:**
- `GET /api/events` - Tüm etkinlikleri listeler
- `GET /api/events/:id` - Tek etkinlik detayı
- `POST /api/tickets/purchase` - Bilet satın alma
- `GET /api/tickets/verify/:ticketId` - Bilet doğrulama
- `POST /api/auth/register` - Kullanıcı kaydı
- `POST /api/auth/login` - Kullanıcı girişi

#### `Dockerfile`
**Amaç:** Backend için Docker image'ı oluşturur
- Node.js 20 Alpine base image kullanır
- Bağımlılıkları yükler
- Uygulamayı container'a kopyalar
- Port 4001'i expose eder

#### `entrypoint.sh`
**Amaç:** Container başlatıldığında çalışan script
- MongoDB'nin hazır olmasını bekler
- Seed scriptini çalıştırır (ilk başlatmada)
- Sunucuyu başlatır

### Backend/src Klasörü

#### `src/db-mongo.js`
**Amaç:** MongoDB bağlantı yöneticisi
- Mongoose ile MongoDB'ye bağlanır
- Bağlantı hatalarını yönetir
- Connection pooling ayarları

#### `src/models/` - Veritabanı Modelleri

##### `Event.js`
**Amaç:** Etkinlik veri modeli
**Şema Alanları:**
- `title` - Etkinlik adı
- `description` - Açıklama
- `date` - Etkinlik tarihi
- `location` - Konum bilgisi
- `city` - Şehir
- `category` - Kategori (Concert, Theater, Sports, vb.)
- `subcategory` - Alt kategori (Pop, Rock, Drama, vb.)
- `price` - Bilet fiyatı
- `totalTickets` - Toplam bilet sayısı
- `availableTickets` - Mevcut bilet sayısı
- `imageUrl` - Etkinlik görseli
- `organizer` - Organizatör bilgisi

##### `Ticket.js`
**Amaç:** Bilet veri modeli
**Şema Alanları:**
- `eventId` - İlişkili etkinlik (ref: Event)
- `userId` - Bilet sahibi (ref: User)
- `purchaseDate` - Satın alma tarihi
- `qrCode` - QR kod verisi
- `isUsed` - Kullanılma durumu
- `transactionHash` - Blockchain işlem hash'i
- `seatNumber` - Koltuk numarası

##### `Purchase.js`
**Amaç:** Satın alma işlemi kayıtları
**Şema Alanları:**
- `userId` - Alıcı kullanıcı
- `eventId` - Satın alınan etkinlik
- `ticketCount` - Bilet adedi
- `totalPrice` - Toplam ücret
- `paymentMethod` - Ödeme yöntemi (crypto/fiat)
- `status` - İşlem durumu (pending/completed/failed)
- `createdAt` - Oluşturma zamanı

##### `User.js`
**Amaç:** Kullanıcı veri modeli
**Şema Alanları:**
- `email` - E-posta adresi (unique)
- `password` - Hash'lenmiş şifre
- `walletAddress` - MetaMask cüzdan adresi
- `name` - Kullanıcı adı
- `role` - Rol (user/admin/organizer)
- `createdAt` - Kayıt tarihi

#### `src/middleware/` - Middleware'ler

##### `auth.js`
**Amaç:** Kimlik doğrulama middleware'i
**İşlevler:**
- JWT token doğrulama
- Kullanıcı oturum kontrolü
- Protected route'ları koruma
- Token'dan kullanıcı bilgisi çıkarma

#### `src/routes/` - API Route'ları

##### `auth.js`
**Amaç:** Kimlik doğrulama endpoint'leri
**Route'lar:**
- `POST /register` - Yeni kullanıcı kaydı
- `POST /login` - Kullanıcı girişi
- `GET /profile` - Kullanıcı profili (protected)
- `PUT /profile` - Profil güncelleme (protected)

#### `src/utils/` - Yardımcı Fonksiyonlar

##### `format.js`
**Amaç:** Veri formatlama yardımcıları
- Tarih formatlama
- Fiyat formatlama
- String manipülasyonları

### Backend/scripts/ - Yardımcı Scriptler

#### `seed-mongodb.js`
**Amaç:** MongoDB'ye test verileri ekler
**Özellikler:**
- 6 şehir için 300+ etkinlik oluşturur
- Her kategori için alt kategoriler
- Gerçekçi tarih ve fiyat verileri
- Şehre özel görseller

#### `verify-mongodb.js`
**Amaç:** MongoDB bağlantısını ve veri bütünlüğünü test eder

---

## Frontend Yapısı

```
frontend/
├── dist/                   # Build çıktısı (production)
├── node_modules/           # NPM bağımlılıkları
├── src/                    # Kaynak kod
│   ├── api/                # API client
│   ├── components/         # React bileşenleri
│   ├── context/            # React Context API
│   ├── contexts/           # Blockchain context
│   ├── contracts/          # ABI dosyaları
│   ├── hooks/              # Custom React hooks
│   ├── pages/              # Sayfa bileşenleri
│   ├── services/           # İş mantığı servisleri
│   ├── styles/             # Global stiller
│   ├── test/               # Test dosyaları
│   ├── utils/              # Yardımcı fonksiyonlar
│   ├── App.jsx             # Ana uygulama bileşeni
│   ├── main.jsx            # Giriş noktası
│   └── styles.css          # Global CSS
├── .dockerignore          # Docker build'de görmezden gelinecek
├── Dockerfile             # Frontend Docker image
├── index.html             # HTML template
├── package.json           # NPM bağımlılıkları
├── postcss.config.js      # PostCSS yapılandırması
├── tailwind.config.js     # TailwindCSS yapılandırması
└── vite.config.mjs        # Vite build tool yapılandırması
```

### Frontend Ana Dosyalar

#### `index.html`
**Amaç:** Tek sayfalık uygulama için HTML template
- Root div elementi
- Meta taglar
- Vite script injection noktası

#### `src/main.jsx`
**Amaç:** React uygulamasının giriş noktası
**İşlevler:**
- React DOM render
- Router yapılandırması
- Context provider'ları sarmalama
- Global stil import

#### `src/App.jsx`
**Amaç:** Ana uygulama bileşeni
**İşlevler:**
- Route tanımlamaları
- Layout yapısı
- Navbar ve footer yerleşimi
- Protected route'lar

#### `vite.config.mjs`
**Amaç:** Vite build tool yapılandırması
- React plugin
- Dev server ayarları
- Build optimizasyonları
- Proxy yapılandırması

#### `tailwind.config.js`
**Amaç:** TailwindCSS özelleştirmeleri
- Renk paleti
- Font aileleri
- Breakpoint'ler
- Custom utility class'lar

### Frontend/src/api/

#### `client.js`
**Amaç:** Axios tabanlı API client
**İşlevler:**
- Base URL yapılandırması
- Request/response interceptor'ları
- Hata yönetimi
- Token ekleme

### Frontend/src/components/ - React Bileşenleri

#### `Navbar.jsx`
**Amaç:** Üst navigasyon barı
**Özellikler:**
- Logo ve marka
- Navigasyon linkleri
- Kullanıcı menüsü
- Cüzdan bağlantı butonu
- Responsive tasarım

#### `CitySelectionModal.jsx`
**Amaç:** Şehir seçim modalı
**Özellikler:**
- İlk açılışta gösterilir
- 6 şehir seçeneği
- Seçim localStorage'a kaydedilir
- Kapatılamaz (zorunlu seçim)

#### `AdvancedFilters.jsx`
**Amaç:** Etkinlik filtreleme bileşeni
**Filtreler:**
- Kategori dropdown (Concert, Theater, Sports, vb.)
- Tarih filtreleri (All Dates, This Weekend, This Month)
- Sticky pozisyon (navbar altında sabit)

#### `WalletConnect.jsx`
**Amaç:** MetaMask cüzdan bağlantı butonu
**İşlevler:**
- MetaMask tespit
- Cüzdan bağlantısı
- Adres gösterimi
- Bağlantı durumu

#### `Modal.jsx`
**Amaç:** Genel amaçlı modal bileşeni
- Yeniden kullanılabilir
- Overlay ile arka plan
- Kapatma butonu

#### `ProtectedRoute.jsx`
**Amaç:** Kimlik doğrulama gerektiren route'ları korur
- Login kontrolü
- Yönlendirme
- Loading state

### Frontend/src/context/ - Context API

#### `CityContext.jsx`
**Amaç:** Şehir seçimi global state yönetimi
**State:**
- `selectedCity` - Seçili şehir
- `setSelectedCity` - Şehir değiştirme fonksiyonu
**Özellikler:**
- localStorage entegrasyonu
- Tüm uygulama genelinde erişilebilir

#### `AuthContext.jsx`
**Amaç:** Kullanıcı kimlik doğrulama state yönetimi
**State:**
- `user` - Kullanıcı bilgileri
- `isAuthenticated` - Giriş durumu
- `login` - Giriş fonksiyonu
- `logout` - Çıkış fonksiyonu
- `register` - Kayıt fonksiyonu

#### `WalletContext.jsx`
**Amaç:** MetaMask cüzdan state yönetimi
**State:**
- `account` - Bağlı cüzdan adresi
- `balance` - Cüzdan bakiyesi
- `chainId` - Ağ ID'si
- `connectWallet` - Bağlantı fonksiyonu
- `disconnectWallet` - Bağlantı kesme

### Frontend/src/contexts/

#### `BlockchainContext.jsx`
**Amaç:** Blockchain işlemleri için context
**İşlevler:**
- Smart contract etkileşimi
- Transaction yönetimi
- Event listening
- Gas fee hesaplama

### Frontend/src/contracts/

#### `TicketSale.json`
**Amaç:** Smart contract ABI (Application Binary Interface)
- Contract fonksiyon imzaları
- Event tanımları
- Frontend-contract iletişimi için gerekli

### Frontend/src/hooks/ - Custom Hooks

#### `useBlockchain.js`
**Amaç:** Blockchain işlemleri için custom hook
**Fonksiyonlar:**
- `buyTicket` - Bilet satın alma
- `verifyTicket` - Bilet doğrulama
- `getEventTickets` - Etkinlik biletlerini getir

#### `useMyTickets.js`
**Amaç:** Kullanıcının biletlerini yönetme
**Fonksiyonlar:**
- `fetchMyTickets` - Biletleri getir
- `downloadTicket` - Bilet indirme
- `shareTicket` - Bilet paylaşma

### Frontend/src/pages/ - Sayfa Bileşenleri

#### `Home.jsx`
**Amaç:** Ana sayfa
**Özellikler:**
- Hero section (şehre özel arka plan)
- İstatistikler (etkinlik, kategori sayısı)
- Filtre barı
- Etkinlik kartları grid
- Responsive tasarım

#### `Events.jsx`
**Amaç:** Etkinlik listeleme sayfası
**Özellikler:**
- Gelişmiş filtreleme
- Arama fonksiyonu
- Sayfalama
- Sıralama seçenekleri

#### `EventDetail.jsx`
**Amaç:** Etkinlik detay sayfası
**Özellikler:**
- Etkinlik bilgileri
- Bilet satın alma formu
- Konum haritası
- İlgili etkinlikler

#### `MyTickets.jsx`
**Amaç:** Kullanıcının biletleri sayfası (Protected)
**Özellikler:**
- Bilet listesi
- QR kod gösterimi
- Bilet indirme
- Geçmiş biletler

#### `Login.jsx`
**Amaç:** Kullanıcı giriş sayfası
**Form Alanları:**
- Email
- Password
- "Beni Hatırla" checkbox
- Kayıt linki

#### `Admin.jsx`
**Amaç:** Admin paneli (Protected - Admin only)
**Özellikler:**
- Etkinlik ekleme/düzenleme
- Kullanıcı yönetimi
- Satış istatistikleri
- Dashboard

#### `Calendar.jsx`
**Amaç:** Etkinlik takvimi görünümü
**Özellikler:**
- Aylık takvim
- Etkinlik işaretleri
- Tarih seçimi

#### `Discounts.jsx`
**Amaç:** İndirimli etkinlikler sayfası
**Özellikler:**
- İndirim yüzdesi gösterimi
- Süreli kampanyalar
- Özel teklifler

#### `Verify.jsx`
**Amaç:** Bilet doğrulama sayfası
**Özellikler:**
- QR kod okuyucu
- Manuel ticket ID girişi
- Doğrulama sonucu gösterimi

### Frontend/src/services/

#### `ticketService.js`
**Amaç:** Bilet işlemleri iş mantığı
**Fonksiyonlar:**
- `purchaseTicket` - Bilet satın alma
- `verifyTicket` - Bilet doğrulama
- `generateQRCode` - QR kod oluşturma
- `downloadTicketPDF` - PDF indirme

### Frontend/src/utils/ - Yardımcı Fonksiyonlar

#### `date.js`
**Amaç:** Tarih işlemleri
**Fonksiyonlar:**
- `formatDate` - Tarih formatlama
- `isUpcoming` - Gelecek etkinlik kontrolü
- `getDaysDifference` - Gün farkı hesaplama

#### `event.js`
**Amaç:** Etkinlik yardımcı fonksiyonları
**Fonksiyonlar:**
- `filterByCategory` - Kategoriye göre filtreleme
- `sortByDate` - Tarihe göre sıralama
- `searchEvents` - Etkinlik arama

#### `calendar.js`
**Amaç:** Takvim yardımcı fonksiyonları
**Fonksiyonlar:**
- `getMonthDays` - Ay günlerini getir
- `getEventsForDate` - Tarihe göre etkinlikler

---

## Contracts (Blockchain) Yapısı

```
contracts/
├── artifacts/              # Derlenmiş contract çıktıları
├── cache/                  # Hardhat cache
├── contracts/              # Solidity kaynak kodları
│   ├── Ticket.sol          # Bilet NFT contract
│   └── TicketDapp.sol      # Ana uygulama contract
├── node_modules/           # NPM bağımlılıkları
├── scripts/                # Deploy ve yardımcı scriptler
│   ├── deploy.js           # Contract deploy scripti
│   └── setTicket.js        # Bilet ayarlama scripti
├── test/                   # Contract testleri
│   └── ticket.test.js      # Bilet contract testleri
├── .dockerignore          # Docker build'de görmezden gelinecek
├── .env                   # Contract ortam değişkenleri
├── Dockerfile             # Hardhat Docker image
├── hardhat.config.js      # Hardhat yapılandırması
├── package.json           # NPM bağımlılıkları
└── package-lock.json      # Bağımlılık versiyonları
```

### Contracts Ana Dosyalar

#### `hardhat.config.js`
**Amaç:** Hardhat framework yapılandırması
**Ayarlar:**
- Solidity compiler versiyonu (0.8.24)
- Network yapılandırmaları (localhost, testnet, mainnet)
- Gas ayarları
- Etherscan API key (verification için)

#### `contracts/TicketDapp.sol`
**Amaç:** Ana akıllı sözleşme
**Fonksiyonlar:**
- `createEvent` - Yeni etkinlik oluştur
- `buyTicket` - Bilet satın al
- `verifyTicket` - Bilet doğrula
- `transferTicket` - Bilet transfer et
- `refundTicket` - Bilet iade

**Events:**
- `EventCreated` - Etkinlik oluşturuldu
- `TicketPurchased` - Bilet satın alındı
- `TicketVerified` - Bilet doğrulandı

#### `contracts/Ticket.sol`
**Amaç:** ERC-721 NFT bilet contract'ı
**Özellikler:**
- Her bilet benzersiz NFT
- Transfer edilebilir
- Metadata (etkinlik bilgileri)
- Royalty desteği

#### `scripts/deploy.js`
**Amaç:** Contract'ları blockchain'e deploy eder
**İşlevler:**
- Contract'ları derler
- Blockchain'e deploy eder
- Contract adreslerini kaydeder
- Verification için hazırlar

#### `scripts/setTicket.js`
**Amaç:** Deploy sonrası bilet ayarları
**İşlevler:**
- İlk etkinlikleri oluşturur
- Test biletleri mint eder
- Fiyat ayarları

#### `test/ticket.test.js`
**Amaç:** Contract fonksiyonlarını test eder
**Test Senaryoları:**
- Bilet oluşturma
- Satın alma
- Transfer
- Doğrulama
- Hata durumları

---

## Veri Akışı

### 1. Kullanıcı Etkinlik Görüntüleme Akışı
```
Frontend (Home.jsx)
  ↓ useEffect
API Client (client.js)
  ↓ GET /api/events
Backend (server.js)
  ↓ Event.find()
MongoDB (Event Collection)
  ↓ Return data
Frontend (Event Cards)
```

### 2. Bilet Satın Alma Akışı
```
Frontend (EventDetail.jsx)
  ↓ buyTicket()
WalletContext
  ↓ MetaMask Sign
BlockchainContext
  ↓ Contract.buyTicket()
Smart Contract (TicketDapp.sol)
  ↓ Emit TicketPurchased
Backend API
  ↓ POST /api/tickets/purchase
MongoDB (Ticket Collection)
  ↓ Save ticket
Frontend (Success Message)
```

### 3. Bilet Doğrulama Akışı
```
Frontend (Verify.jsx)
  ↓ QR Code Scan
API Client
  ↓ GET /api/tickets/verify/:id
Backend
  ↓ Ticket.findById()
MongoDB
  ↓ Return ticket
Smart Contract
  ↓ verifyTicket()
Frontend (Verification Result)
```

### 4. Şehir Filtreleme Akışı
```
Frontend (CitySelectionModal)
  ↓ User selects city
CityContext
  ↓ setSelectedCity()
localStorage
  ↓ Save selection
Home.jsx
  ↓ useContext(CityContext)
API Call
  ↓ GET /api/events?city=Istanbul
Backend Filter
  ↓ Event.find({ city })
Frontend Display
```

---

## Önemli Notlar

### Güvenlik
- `.env` dosyaları asla git'e eklenmemeli
- Private key'ler güvenli saklanmalı
- API endpoint'leri rate limiting ile korunmalı
- Input validation her zaman yapılmalı

### Performans
- MongoDB indexleme kullanılmalı
- Frontend'de lazy loading uygulanmalı
- Image'lar optimize edilmeli
- Caching stratejileri kullanılmalı

### Geliştirme
- Her servis bağımsız çalışabilmeli
- Docker ile izole ortamlar
- Hot reload development için
- Test coverage yüksek tutulmalı

---

## Teknoloji Stack Özeti

### Backend
- **Runtime:** Node.js 20
- **Framework:** Express.js
- **Database:** MongoDB + Mongoose
- **Auth:** JWT + bcryptjs
- **Blockchain:** ethers.js

### Frontend
- **Framework:** React 18
- **Build Tool:** Vite
- **Styling:** TailwindCSS
- **Router:** React Router v6
- **State:** Context API
- **HTTP Client:** Axios
- **Charts:** Recharts

### Blockchain
- **Framework:** Hardhat
- **Language:** Solidity 0.8.24
- **Standard:** ERC-721 (NFT)
- **Library:** ethers.js
- **Testing:** Mocha + Chai

### DevOps
- **Containerization:** Docker + Docker Compose
- **Version Control:** Git
- **Package Manager:** npm

---

**Son Güncelleme:** 2025-01-07
**Proje Versiyonu:** 0.1.0
**Durum:** Aktif Geliştirme
