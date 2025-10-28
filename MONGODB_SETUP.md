# MongoDB Kurulum Talimatları

> **Önemli:** Artık TicketDapp projesi varsayılan olarak Docker üzerinden çalıştırılmaktadır. MongoDB, `docker-compose.yml` içinde tanımlı `mongodb` servisi ile otomatik olarak ayağa kalkar. Yerel (Docker dışı) kurulum sadece manuel müdahale gerektiğinde opsiyonel olarak kullanılmalıdır.

## Docker ile Çalıştırma (Önerilen)

1. Proje kök dizininde `.env` dosyanızın gerekli değişkenleri içerdiğinden emin olun (ör. `MONGODB_URI=mongodb://mongodb:27017/ticketDapp`).
2. Tüm servisleri ayağa kaldırmak için:
   ```bash
   docker compose up --build
   ```
3. Servisler hazır olduğunda:
   - MongoDB: `mongodb://localhost:27017` (Docker port yönlendirmesi sayesinde Compass ile erişilebilir)
   - Backend API: http://localhost:4001
   - Frontend: http://localhost:3000
4. Durum kontrolü:
   ```bash
   docker compose ps
   docker compose logs mongodb
   ```
5. Test verisi yüklemek isterseniz backend container'ı içinde script çalıştırın:
   ```bash
   docker compose exec backend npm run seed
   ```

> Compass kullanıyorsanız bağlantı adresini `mongodb://localhost:27017/ticketDapp` olarak güncelleyin; Docker port yönlendirmesi sayesinde container içindeki veritabanına erişebilirsiniz.

---

## Yerel Kurulum (Opsiyonel)

Docker kullanmak istemiyorsanız ya da özel ihtiyaçlarınız varsa aşağıdaki platform bazlı kurulum adımlarını uygulayabilirsiniz.

## İçindekiler

- [Windows Kurulumu](#windows-kurulumu)
- [macOS Kurulumu](#macos-kurulumu)
- [Linux Kurulumu](#linux-kurulumu)
- [MongoDB Compass Kurulumu](#mongodb-compass-kurulumu)
- [MongoDB Servisini Başlatma](#mongodb-servisini-başlatma)
- [Veritabanı Bağlantısını Test Etme](#veritabanı-bağlantısını-test-etme)
- [Sorun Giderme](#sorun-giderme)

---

## Windows Kurulumu

### Adım 1: MongoDB Community Edition İndirme

1. [MongoDB Download Center](https://www.mongodb.com/try/download/community) sayfasına gidin
2. Aşağıdaki seçenekleri yapın:
   - **Version**: 7.0.x (en son kararlı sürüm)
   - **Platform**: Windows
   - **Package**: MSI
3. "Download" butonuna tıklayın

### Adım 2: MongoDB Kurulumu

1. İndirilen `.msi` dosyasını çalıştırın
2. Kurulum sihirbazında:
   - "Complete" kurulum tipini seçin
   - "Install MongoDB as a Service" seçeneğini işaretleyin
   - "Run service as Network Service user" seçeneğini bırakın
   - "Install MongoDB Compass" seçeneğini işaretleyin (opsiyonel, ayrı da kurabilirsiniz)
3. Kurulumu tamamlayın

### Adım 3: MongoDB Servisini Kontrol Etme

MongoDB otomatik olarak Windows servisi olarak başlatılır. Kontrol etmek için:

```powershell
# PowerShell'de servis durumunu kontrol edin
Get-Service MongoDB

# Veya Services.msc'yi açın ve "MongoDB" servisini arayın
services.msc
```

### Adım 4: MongoDB'yi PATH'e Ekleme (Opsiyonel)

Komut satırından `mongo` ve `mongosh` komutlarını kullanmak için:

1. Sistem Özellikleri > Gelişmiş > Ortam Değişkenleri
2. "Path" değişkenini düzenleyin
3. Şu yolu ekleyin: `C:\Program Files\MongoDB\Server\7.0\bin`

---

## macOS Kurulumu

### Homebrew ile Kurulum (Önerilen)

```bash
# Homebrew'i güncelle
brew update

# MongoDB Community Edition'ı kur
brew tap mongodb/brew
brew install mongodb-community@7.0

# MongoDB servisini başlat
brew services start mongodb-community@7.0
```

### Manuel Kurulum

1. [MongoDB Download Center](https://www.mongodb.com/try/download/community) sayfasına gidin
2. macOS için uygun paketi indirin
3. İndirilen `.tgz` dosyasını çıkarın:

```bash
tar -zxvf mongodb-macos-*.tgz
```

4. Binary dosyalarını `/usr/local/bin` dizinine taşıyın:

```bash
sudo cp mongodb-macos-*/bin/* /usr/local/bin/
```

5. Veri dizini oluşturun:

```bash
sudo mkdir -p /usr/local/var/mongodb
sudo mkdir -p /usr/local/var/log/mongodb
sudo chown -R $(whoami) /usr/local/var/mongodb
sudo chown -R $(whoami) /usr/local/var/log/mongodb
```

---

## Linux Kurulumu

### Ubuntu/Debian

```bash
# GPG anahtarını içe aktar
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# MongoDB repository'sini ekle
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu $(lsb_release -cs)/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Paket listesini güncelle
sudo apt-get update

# MongoDB'yi kur
sudo apt-get install -y mongodb-org

# MongoDB servisini başlat
sudo systemctl start mongod

# Sistem başlangıcında otomatik başlat
sudo systemctl enable mongod
```

### CentOS/RHEL/Fedora

```bash
# MongoDB repository dosyası oluştur
sudo tee /etc/yum.repos.d/mongodb-org-7.0.repo << EOF
[mongodb-org-7.0]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/redhat/\$releasever/mongodb-org/7.0/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://www.mongodb.org/static/pgp/server-7.0.asc
EOF

# MongoDB'yi kur
sudo yum install -y mongodb-org

# MongoDB servisini başlat
sudo systemctl start mongod

# Sistem başlangıcında otomatik başlat
sudo systemctl enable mongod
```

---

## MongoDB Compass Kurulumu

MongoDB Compass, MongoDB için resmi GUI aracıdır.

### İndirme ve Kurulum

1. [MongoDB Compass Download](https://www.mongodb.com/try/download/compass) sayfasına gidin
2. İşletim sisteminiz için uygun sürümü indirin:
   - **Windows**: `.exe` installer
   - **macOS**: `.dmg` installer
   - **Linux**: `.deb` veya `.rpm` paketi
3. İndirilen dosyayı çalıştırarak kurulumu tamamlayın

### Alternatif Kurulum Yöntemleri

**macOS (Homebrew):**
```bash
brew install --cask mongodb-compass
```

**Linux (Ubuntu/Debian):**
```bash
wget https://downloads.mongodb.com/compass/mongodb-compass_latest_amd64.deb
sudo dpkg -i mongodb-compass_latest_amd64.deb
```

---

## MongoDB Servisini Başlatma

### Windows

MongoDB Windows'ta servis olarak çalışır ve otomatik başlar. Manuel kontrol için:

```powershell
# Servisi başlat
net start MongoDB

# Servisi durdur
net stop MongoDB

# Servis durumunu kontrol et
Get-Service MongoDB
```

### macOS

```bash
# Homebrew ile kurulum yaptıysanız
brew services start mongodb-community@7.0
brew services stop mongodb-community@7.0
brew services restart mongodb-community@7.0

# Manuel kurulum yaptıysanız
mongod --config /usr/local/etc/mongod.conf --fork
```

### Linux

```bash
# Servisi başlat
sudo systemctl start mongod

# Servisi durdur
sudo systemctl stop mongod

# Servisi yeniden başlat
sudo systemctl restart mongod

# Servis durumunu kontrol et
sudo systemctl status mongod
```

---

## Veritabanı Bağlantısını Test Etme

### MongoDB Shell ile Test

```bash
# MongoDB Shell'i başlat (mongosh)
mongosh

# Veya eski mongo shell
mongo
```

Başarılı bağlantı durumunda şöyle bir çıktı görmelisiniz:

```
Current Mongosh Log ID: 507f1f77bcf86cd799439011
Connecting to: mongodb://127.0.0.1:27017
Using MongoDB: 7.0.x
Using Mongosh: 2.x.x
```

### MongoDB Compass ile Test

1. MongoDB Compass'ı açın
2. Connection string alanına şunu girin:
   ```
   mongodb://localhost:27017
   ```
3. "Connect" butonuna tıklayın
4. Sol panelde veritabanlarını görebilmelisiniz

### Backend Uygulaması ile Test

```bash
# Backend dizinine gidin
cd backend

# Bağlantıyı test eden script'i çalıştırın
node scripts/verify-mongodb.js
```

---

## TicketDapp Projesi için Özel Adımlar

### 1. Veritabanını Geri Yükleme

Yedeklenmiş verileri yerel MongoDB'ye geri yüklemek için:

```bash
# Proje ana dizininde
node backend/scripts/restore-to-local-mongodb.js
```

### 2. MongoDB Compass ile Bağlanma

1. MongoDB Compass'ı açın
2. Connection string: `mongodb://localhost:27017`
3. "Connect" butonuna tıklayın
4. `ticketDapp` veritabanını seçin
5. Collections: `events`, `tickets`, `purchases`, `users`

### 3. Backend'i Başlatma

```bash
# Docker Compose ile tüm servisleri başlat
docker-compose up -d

# Veya sadece backend'i yerel olarak çalıştır
cd backend
npm start
```

### 4. Health Check

Backend başladıktan sonra:

```bash
# Windows (PowerShell)
Invoke-WebRequest -Uri http://localhost:4001/health

# macOS/Linux
curl http://localhost:4001/health
```

Beklenen yanıt:
```json
{
  "ok": true,
  "db": "up",
  "type": "mongodb"
}
```

---

## Sorun Giderme

### MongoDB Başlamıyor

**Windows:**
```powershell
# Log dosyasını kontrol edin
Get-Content "C:\Program Files\MongoDB\Server\7.0\log\mongod.log" -Tail 50

# Veri dizininin izinlerini kontrol edin
icacls "C:\Program Files\MongoDB\Server\7.0\data"
```

**macOS/Linux:**
```bash
# Log dosyasını kontrol edin
tail -f /usr/local/var/log/mongodb/mongod.log  # macOS
tail -f /var/log/mongodb/mongod.log            # Linux

# Servis durumunu kontrol edin
sudo systemctl status mongod  # Linux
```

### Port 27017 Kullanımda

Başka bir uygulama 27017 portunu kullanıyor olabilir:

**Windows:**
```powershell
netstat -ano | findstr :27017
```

**macOS/Linux:**
```bash
lsof -i :27017
sudo netstat -tulpn | grep 27017
```

### Bağlantı Hatası: "Connection Refused"

1. MongoDB servisinin çalıştığından emin olun
2. Firewall ayarlarını kontrol edin
3. `mongod.conf` dosyasında `bindIp` ayarını kontrol edin:

```yaml
net:
  port: 27017
  bindIp: 127.0.0.1,::1
```

### Veri Dizini İzin Hatası

**macOS/Linux:**
```bash
sudo chown -R mongodb:mongodb /var/lib/mongodb
sudo chown -R mongodb:mongodb /var/log/mongodb
```

### MongoDB Compass Bağlanamıyor

1. MongoDB servisinin çalıştığını doğrulayın
2. Connection string'i kontrol edin: `mongodb://localhost:27017`
3. Firewall'un 27017 portunu engellemediğinden emin olun
4. MongoDB Compass'ı yeniden başlatın

### Backend "Cannot connect to MongoDB" Hatası

1. `.env` dosyasındaki `MONGODB_URI` değerini kontrol edin:
   ```
   MONGODB_URI=mongodb://localhost:27017/ticketDapp
   ```
2. MongoDB servisinin çalıştığını doğrulayın
3. Veritabanının geri yüklendiğinden emin olun:
   ```bash
   node backend/scripts/restore-to-local-mongodb.js
   ```

---

## Faydalı Komutlar

### MongoDB Shell Komutları

```javascript
// Veritabanlarını listele
show dbs

// ticketDapp veritabanını kullan
use ticketDapp

// Collection'ları listele
show collections

// Events collection'ındaki kayıt sayısı
db.events.countDocuments()

// İlk 5 event'i listele
db.events.find().limit(5).pretty()

// Belirli bir şehirdeki event'leri bul
db.events.find({ city: "Istanbul" })
```

### Yedekleme ve Geri Yükleme

```bash
# Manuel yedekleme
mongodump --db ticketDapp --out ./backup

# Manuel geri yükleme
mongorestore --db ticketDapp ./backup/ticketDapp

# Belirli bir collection'ı geri yükle
mongorestore --db ticketDapp --collection events ./backup/ticketDapp/events.bson
```

---

## Ek Kaynaklar

- [MongoDB Resmi Dokümantasyonu](https://docs.mongodb.com/)
- [MongoDB Compass Dokümantasyonu](https://docs.mongodb.com/compass/)
- [MongoDB Shell (mongosh) Dokümantasyonu](https://docs.mongodb.com/mongodb-shell/)
- [MongoDB University - Ücretsiz Kurslar](https://university.mongodb.com/)

---

## Destek

Sorun yaşarsanız:

1. Bu dokümandaki "Sorun Giderme" bölümünü kontrol edin
2. MongoDB log dosyalarını inceleyin
3. Proje README.md dosyasına bakın
4. GitHub Issues'da sorun bildirin
