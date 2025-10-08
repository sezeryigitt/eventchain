# EventChain

Blockchain tabanlı biletleme sistemi. Etkinlikler için biletlerin akıllı sözleşmeler üzerinde güvenli bir şekilde oluşturulması, satılması ve doğrulanmasını sağlar.

## ✅ Tamamlanan Görevler

- Docker Compose altyapısı kuruldu (Frontend, Backend, MongoDB, Hardhat)
- Hardhat yapılandırması tamamlandı
- React + Vite + TailwindCSS frontend kuruldu
- Express + MongoDB backend API hazırlandı
- Akıllı sözleşme deploy scriptleri oluşturuldu
- Şehir bazlı etkinlik filtreleme sistemi eklendi
- Her açılışta şehir seçimi modalı entegrasyonu
- MongoDB seed scripti ile test verileri hazırlandı (18 etkinlik, 6 şehir)
- Backend API 0.0.0.0 üzerinden dinleme sorunu düzeltildi
- MongoDB database adı tutarlılığı sağlandı (ticketDapp)
- **Uygulama adı Bubilet'ten EventChain'e değiştirildi**
- **Tüm UI metinleri İngilizce'ye çevrildi**
- **Navbar genişliği azaltıldı (max-w-6xl)**
- **Ana sayfa tamamen yenilendi:**
  - Her şehir için özel arka plan görseli eklendi
  - Şehir açıklamaları eklendi (6 şehir için)
  - Modern hero section (breadcrumb, başlık, istatistikler)
  - **Gelişmiş filtre sistemi:**
    - Kategori dropdown menüsü
    - Tarih filtreleri: All Dates / This Weekend / This Month
    - Sticky filtre barı (navbar altında sabit)
    - Clean, minimal tasarım
  - Responsive tasarım iyileştirmeleri

- **Kapsamlı veritabanı seed sistemi:**
  - Her şehirde tüm kategorilerden etkinlikler (120 event)
  - Subcategory desteği eklendi
  - Konser: Pop, Rock, Jazz, Classical, Hip Hop, Electronic
  - Tiyatro: Drama, Comedy, Musical, Opera, Ballet
  - Spor: Football, Basketball, Volleyball, Tennis
  - Festival: Music, Rock, Electronic, Film, Food
  - Stand-up: Comedy, Improv
  - Sinema: Film Festival, Horror, Documentary, Animation

- **Proje dosya yapısı dokümantasyonu oluşturuldu:**
  - Tüm klasör ve dosyalar ağaç yapısında listelendi
  - Her dosyanın işlevi detaylıca açıklandı
  - Veri akışı ve bağımlılıklar dokümante edildi
  - project_file_des.md dosyası oluşturuldu

- **Subcategory filtreleme sistemi düzeltildi:**
  - Event modelinde subcategory alanı strict mode sorunu çözüldü
  - MongoDB'de subcategory alanları başarıyla kaydediliyor
  - Frontend'te kategori seçildikten sonra subcategory filtreleme aktif
  - 120 etkinlik verisi subcategory bilgileriyle güncellendi

- **Modern Date Range Picker eklendi:**
  - Dropdown stilinde kompakt tarih seçici (580px genişlik)
  - İki aylık takvim görünümü yan yana (küçük boyut)
  - Start Date ve End Date input alanları (MM/DD/YYYY formatı)
  - Takvimde görsel tarih aralığı seçimi (mavi highlight)
  - Reset, Cancel ve Apply butonları (küçük boyut)
  - Seçilen tarih aralığı buton üzerinde görüntülenir
  - Butonun altında açılır, dışarı tıklandığında kapanır

- **Popular Events Bölümü eklendi:**
  - Ana sayfada öne çıkan etkinlikler yatay scroll
  - 280px genişlikte modern event card'ları
  - Gradient overlay ile tarih ve mekan bilgisi
  - Sol/sağ ok butonları ile smooth scroll
  - Sadece is_featured=true olan etkinlikler gösteriliyor
  - Hover efektleri ve scale animasyonları
  - Responsive ve touch-friendly tasarım

- **Navbar tamamen yeniden tasarlandı (Modern UI/UX):**
  - **Yeni Layout:** Logo | Navigation | Spacer | Şehir | Profil
  - **Sol:** EventChain logosu (yeşil gradient, ⚡ icon)
  - **Merkez Sol:** Navigation linkler (Calendar, Events, My Tickets, Deals)
  - **Spacer:** flex-1 ile otomatik boşluk
  - **Sağ:** Şehir seçici (mavi gradient) + Profil menüsü
  - **Profile Menü Sistemi:**
    - Yuvarlak avatar butonu (cüzdan harfleri)
    - Dropdown: Wallet adresi (kopyalanabilir)
    - Network uyarısı (Sepolia değilse)
    - My Tickets linki
    - Admin Panel (sadece admin)
    - Logout/Disconnect butonu
  - **Temiz ve Minimal:** Tüm kullanıcı işlemleri tek menüde
  - **Click Outside:** Profil menüsü dışarı tıklandığında kapanır
  - **Mobile Uyumlu:** Hamburger menü + profil yapısı

- **Şehir Seçim Modalı güncellendi:**
  - Daha temiz ve minimal tasarım
  - Header icon kaldırıldı
  - 3 sütunlu grid (grid-cols-3)
  - Mavi tonlu city avatarları
  - Daha küçük padding ve gap değerleri
  - Border hover efekti (blue-500)

- **Navbar'a modern arama çubuğu eklendi:**
  - Masaüstü görünümünde merkez konumda arama inputu
  - Arama ikonu ve "Etkinlikleri ara..." placeholder
  - Mobil menüde arama çubuğu (en üstte, kolay erişim)
  - Enter tuşu veya submit ile /events sayfasına yönlendirme
  - Search query URL parametresi olarak gönderiliyor
  - Modern focus efektleri (green ring, border highlight)
  - Responsive tasarım (lg breakpoint'te değişim)

- **Modern Onboarding ve Kullanıcı Akış Sistemi:**
  - **Yeni Onboarding Modal:**
    - Karanlık gradient arka plan (gray-900 to slate-800)
    - Dekoratif pattern overlay (nokta deseni)
    - Büyük yeşil gradient konum ikonu
    - "Welcome to EventChain!" başlığı ve açıklama
    - 10 şehir için özel emoji ikonları ve renk paletleri
    - 5 sütunlu responsive grid (2/3/5 cols)
    - Her şehir kartı hover efektleri (scale, rotate, shadow)
    - Şehir açıklamaları hover'da görünür
    - Modern yükleme animasyonu (dual ring spinner)
  - **localStorage Entegrasyonu:**
    - Seçilen şehir localStorage'da saklanıyor
    - 24 saat süreyle hatırlanıyor
    - Tekrar ziyarette otomatik yükleniyor
    - Manuel şehir değişikliği mümkün

- **Gelişmiş Kategori Filtreleme Sistemi:**
  - **Yeni CategoryFilter Component:**
    - Renkli kategori butonları (emoji + gradientler)
    - 7 ana kategori: All, Konser, Tiyatro, Spor, Festival, Stand-up, Sinema
    - Her kategori için özel renk paleti (purple, pink, green, orange, yellow, blue)
    - Aktif kategori için büyük gradient buton
    - Alt kategoriler için dropdown menü
    - Subcategory seçimi için checkmark göstergesi
    - Aktif filtre tag'i (X butonu ile temizlenebilir)
  - **Modern Tarih Filtreleme:**
    - Gradient renkli butonlar (All/Weekend/Month/Custom)
    - Her filtre için farklı renk (green/blue/purple/orange)
    - Hover efektleri ve scale animasyonları
    - Custom tarih aralığı için DateRangePicker entegrasyonu
  - **Navbar Şehir Göstergesi:**
    - Yeşil gradient şehir butonu
    - Konum ikonu ve şehir adı
    - Hover animasyonları
    - Tıklanabilir, modal açma özelliği

- **Filtreleme UI/UX İyileştirmeleri:**
  - Sticky filtre barı (navbar altında sabit, z-30)
  - Kategoriler ve tarih filtreleri yan yana
  - Label'lar ve açıklamalar eklendi
  - Responsive tasarım (flex-wrap, min-width)
  - Click-outside ile dropdown kapatma
  - Smooth animasyonlar ve transitions
  - Sonuç sayısı göstergesi (filtrelenmiş event sayısı)
  - **Kompakt tasarım**: Padding ve boşluklar optimize edildi

- **Sıralama ve Filtre Yönetimi Sistemi:**
  - **Sıralama Seçenekleri:**
    - Date (Earliest First) - Tarihe göre sıralama
    - Price (Low to High) - Fiyat artan
    - Price (High to Low) - Fiyat azalan
    - Popular - Popüler etkinlikler önce
  - **Clear Filters Butonu:**
    - Tüm filtreleri tek tıkla temizleme
    - Sadece aktif filtre varken görünür
    - Kırmızı vurgulu, dikkat çekici tasarım
    - İkon ve metin birlikte
  - **Gerçek Zamanlı Güncelleme:**
    - useMemo ile optimize edilmiş filtreleme
    - Anlık sıralama ve filtreleme
    - Performanslı event yönetimi
  - **Sonuç Göstergesi:**
    - Filtrelenmiş event sayısı
    - Aktif kategori ve subcategory gösterimi
    - Sıralama bilgisi (aktif olan için)

- **Gelişmiş Empty State (Boş Durum) Tasarımı:**
  - **Modern Empty State:**
    - Gradient renkli icon container
    - Emotive gülen yüz ikonu
    - Açıklayıcı mesaj metni
    - Şehir adı vurgulanmış
  - **Aksiyon Butonları:**
    - "Clear All Filters" - Yeşil gradient, vurgulu
    - "Change City" - Beyaz arka plan, border
    - Responsive flex layout (mobilde dikey)
    - Hover efektleri ve scale animasyonları
  - **Akıllı Görünüm:**
    - Clear Filters sadece filtre aktifse gösterilir
    - Kullanıcıyı yönlendiren açık mesajlar

- **Search Bar Yeniden Konumlandırıldı ve Şehir Seçimi İyileştirildi:**
  - **Search Bar Navbar'dan Kaldırıldı:**
    - Global arama navbar'dan çıkarıldı
    - Calendar sayfasında contextual search eklendi
    - "Yaklaşan Etkinlikler" başlığının sağında konumlandırıldı
    - Clear button (X) ile hızlı temizleme
    - Blue focus ring ve hover efektleri
    - Responsive tasarım (mobile'da full-width)
  - **Şehir Seçimi Kullanıcı Dostu Hale Getirildi:**
    - Gösterişli gradient yerine temiz beyaz tasarım
    - Gri border, hover'da mavi accent
    - Mavi icon background (konum ikonu)
    - "City" label + şehir adı (daha okunabilir)
    - Change icon (swap arrows) eklendi
    - Minimal ve profesyonel görünüm
    - Daha az göz yorucu, modern UI standardı

- **Anında (Live) Arama Sistemi Eklendi:**
  - **SearchContext ile Global State:**
    - Context API ile navbar ve sayfalar arası search state paylaşımı
    - SearchProvider tüm uygulamayı kapsıyor
  - **Navbar'da Merkezi Search Bar:**
    - Navigation links ile şehir seçici arasında konumlandı
    - Anında güncelleme (form submit yok)
    - Clear button (X) ile hızlı temizleme
    - Green focus ring
  - **Home Sayfasında Anlık Filtreleme:**
    - Kullanıcı yazdıkça anında sonuçları filtreler
    - Title, description, venue, category, subcategory alanlarında arama
    - Mevcut filtrelerle (şehir, kategori, tarih) birlikte çalışır
    - Case-insensitive arama
  - **Örnek Kullanım:**
    - Ankara şehri seçilir
    - Konser kategorisi ve Pop alt kategorisi seçilir
    - Arama kutusuna "aleyna" yazılır
    - Anında Aleyna Tilki konserleri gösterilir

- **Sort By (Sıralama) Sistemi Düzeltildi:**
  - **Fiyat Sıralaması Düzeltmesi:**
    - `ticket_price` veya `min_price` field'ı kullanılıyor
    - Fallback mekanizması: ticket_price || min_price || 0
    - Price (Low to High): Ucuzdan pahalıya sıralama
    - Price (High to Low): Pahalıdan ucuza sıralama
  - **Popular Sıralaması İyileştirildi:**
    - Önce featured etkinlikler gösterilir
    - Sonra tarihe göre sıralanır (earliest first)
    - İki aşamalı sıralama algoritması
  - **Date Sıralaması:**
    - En yakın tarihten başlar
    - Geçmiş etkinlikler gösterilmez (date filter ile)

- **Event Card Grid İyileştirmeleri:**
  - **4 Sütunlu Grid Layout:**
    - Masaüstünde 4 sütun (lg:grid-cols-4)
    - Tablet'te 2 sütun (md:grid-cols-2)
    - Mobilde 1 sütun (grid-cols-1)
  - **Daha Fazla Bilgi Gösterimi:**
    - ETH fiyatı
    - USD karşılığı (≈ $XX.XX USD) - 1 ETH = $3500 hesaplaması
    - Subcategory tag (mor icon ile)
    - Kategori badge (üst sol)
    - Tarih badge (üst sağ)
    - Venue bilgisi
    - Tam tarih ve saat
  - **Geliştirilmiş Card Tasarımı:**
    - "Get Ticket" butonu full-width
    - Subcategory bilgisi icon ile gösteriliyor
    - USD fiyatı gri renkte, küçük font
    - Daha kompakt ama bilgi dolu tasarım
    - Space-y ile dengeli boşluklar

- **Active Filter Tags Sistemi:**
  - **Görsel Filtre Gösterimi:**
    - Aktif filtreler renkli tag'ler olarak gösterilir
    - Her filtre tipi için farklı renk paleti:
      - Category: Mor (purple-50/purple-700)
      - Subcategory: Mavi (blue-50/blue-700)
      - Weekend: Yeşil (green-50/green-700)
      - Month: Turuncu (orange-50/orange-700)
      - Custom Date: Pembe (pink-50/pink-700)
    - İkon + Metin + X butonu tasarımı
  - **Hızlı Filtre Kaldırma:**
    - Her tag'in kendi X butonu var
    - Tek tıkla o filtreyi kaldır
    - Hover efekti ile görsel feedback
  - **Smart Results Display:**
    - Sol: "X events found" + arama terimi (varsa)
    - Sağ: Aktif filtre tag'leri
    - Flex-wrap ile responsive tasarım
  - **Kullanıcı Deneyimi:**
    - Hangi filtrelerin aktif olduğu net görülür
    - Filtreleri kaldırmak kolay ve hızlı
    - Minimal ve temiz tasarım

- **Gelişmiş Navbar Arama Sistemi (SearchDropdown Component):**
  - **Konum:** Navbar'da merkezi konumda, geniş ve belirgin (max-w-2xl)
  - **Görsel:** Beyaz arka plan, büyük placeholder, shadow efektleri
  - **Placeholder:** "Search for events, artists, venues or categories..."
  - **SearchDropdown Component:**
    - Autocomplete özelliği (kullanıcı yazarken anında sonuçlar)
    - Trending Events bölümü (şehre özel popüler etkinlikler, 2x3 grid)
    - Category Tags (emoji + renk kodlu kategori butonları - 6 kategori)
    - Event/Venue/Artist gruplandırılmış sonuçlar
    - Thumbnail görseller ve detaylı bilgiler
    - Click-outside ile otomatik kapanma
  - **Özellikleri:**
    - Focus'ta dropdown otomatik açılır
    - Boş search'te trending events ve kategoriler gösterilir
    - 2+ karakter girildikinde gerçek zamanlı arama başlar
    - Events, Venues ve Artists ayrı bölümlerde gösterilir
    - Her sonuç tıklanabilir ve ilgili sayfaya yönlendirir
    - Loading state animasyonu (spinner)
    - Empty state (sonuç bulunamadığında)
    - **Category Tags Tıklanabilir:**
      - Kategori butonlarına tıklandığında Home'a yönlendirir
      - URL parametresi ile kategori seçimi (`/?category=Konser`)
      - Home sayfası otomatik kategori filtresini uygular
      - URL parametresi temizlenir (clean URL)
  - **SearchContext Güncellemeleri:**
    - `isDropdownOpen` state yönetimi
    - `searchInputRef` ile click-outside kontrolü
    - `clearSearch()` helper fonksiyonu
    - Dropdown açma/kapama mantığı
  - **Home Sayfasında Anında Filtreleme:**
    - Navbar'dan yapılan aramalar anında Home sayfasındaki sonuçları filtreler
    - URL parametresi ile kategori filtreleme (useSearchParams hook)
    - Title, description, venue, category, subcategory alanlarında arama
    - Mevcut filtrelerle (şehir, kategori, tarih) birlikte çalışır
    - Case-insensitive arama

## 📝 Yapılacaklar Listesi

- Bilet satın alma akışının tamamlanması
- QR kod ile bilet doğrulama sisteminin entegrasyonu
- Admin panel geliştirmeleri
- Test senaryolarının yazılması

---

## Proje Yapısı

```
ticketDapp/
├── contracts/          # Hardhat + Solidity akıllı sözleşmeleri
├── frontend/           # React (Vite) frontend uygulaması
├── backend/            # Express API + MongoDB
└── docker-compose.yml  # Tüm servislerin orkestrasyonu
```

## Teknolojiler

- **Blockchain**: Hardhat, Solidity 0.8.24, ethers.js
- **Frontend**: React 18, Vite, TailwindCSS, React Router
- **Backend**: Express, MongoDB, Mongoose
- **Cüzdan**: MetaMask (önerilen)

## Gereksinimler

- **Node.js** 20+ LTS
- **Docker** ve **Docker Compose**
- **MetaMask** tarayıcı eklentisi

## Kurulum ve Çalıştırma

### 1. Ortam Değişkenlerini Ayarlayın

Proje kökünde `.env` dosyası oluşturun:

```env
# Hardhat Network URL
HARDHAT_URL=http://localhost:8545

# Contract Addresses (deploy sonrası güncellenecek)
VITE_TICKET_CONTRACT_ADDRESS=
VITE_TICKETDAPP_CONTRACT_ADDRESS=

# Backend
PORT=4000
MONGODB_URI=mongodb://localhost:27017/ticketDapp
```

### 2. Docker ile Tüm Servisleri Başlatın

```bash
docker-compose up -d
```

Bu komut şu servisleri başlatır:

- **MongoDB** - `localhost:27017`
- **Backend API** - `localhost:4000`
- **Frontend** - `localhost:5173`
- **Hardhat Node** - `localhost:8545`

### 3. MetaMask'ı Yapılandırın

1. MetaMask'ta yeni bir ağ ekleyin:

   - **Ağ Adı**: Hardhat Local
   - **RPC URL**: `http://localhost:8545`
   - **Chain ID**: `31337`
   - **Para Birimi**: `ETH`

2. Hardhat'in verdiği test hesaplarından birini import edin (loglarda görünür)

### 4. Akıllı Sözleşmeleri Deploy Edin

```bash
# Contracts klasörüne girin
cd contracts

# Bağımlılıkları yükleyin
npm install

# Sözleşmeleri derle
npx hardhat compile

# Deploy scriptini çalıştırın
npx hardhat run scripts/deploy.js --network localhost
```

Deploy edilen sözleşme adreslerini `.env` dosyasına kaydedin.

### 5. MongoDB'ye Test Verilerini Yükleyin

```bash
# Backend container'ına bağlanın
docker exec -it ticketdapp-backend sh

# Seed scriptini çalıştırın
node scripts/seed-mongodb.js

# Container'dan çıkın
exit
```

Bu komut MongoDB'ye 18 test etkinliği ekler (İstanbul, Ankara, İzmir, Bursa, Antalya, Adana).

## Geliştirme Komutları

### Frontend (Manuel Çalıştırma)

```bash
cd frontend
npm install
npm run dev  # localhost:5173
```

### Backend (Manuel Çalıştırma)

```bash
cd backend
npm install
npm run dev  # localhost:4000
```

### Hardhat (Sözleşme Geliştirme)

```bash
cd contracts
npx hardhat compile         # Sözleşmeleri derle
npx hardhat test            # Testleri çalıştır
npx hardhat node            # Yerel blockchain başlat
```

## Servis Erişim Noktaları

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4001
- **Hardhat RPC**: http://localhost:8545
- **MongoDB**: mongodb://localhost:27017

## Güvenlik Notları

- `.env` dosyasını asla git'e eklemeyin
- Gerçek ağlarda deploy için güvenli private key yönetimi kullanın
- Test hesaplarını production ortamında kullanmayın

## 📂 Önemli Dosyalar

- `contracts/contracts/TicketDapp.sol` - Ana akıllı sözleşme
- `contracts/scripts/deploy.js` - Deploy scripti
- `frontend/src/main.jsx` - Frontend giriş noktası
- `frontend/src/context/CityContext.jsx` - Şehir seçimi context
- `backend/server.js` - Backend API giriş noktası
- `backend/scripts/seed-mongodb.js` - MongoDB test verileri

## 🎯 Özellikler

- **Şehir Bazlı Filtreleme**: Kullanıcılar her açılışta şehir seçer, etkinlikler şehre göre filtrelenir
- **Blockchain Entegrasyonu**: MetaMask ile Hardhat local network bağlantısı
- **MongoDB Veritabanı**: Etkinlik ve bilet bilgileri MongoDB'de saklanır
- **Modern UI**: TailwindCSS ile responsive ve modern arayüz
- **Test Verileri**: 6 şehirde 18 farklı etkinlik (konser, festival, stand-up, tiyatro, sinema)
