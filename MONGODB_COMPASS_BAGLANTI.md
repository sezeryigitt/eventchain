# MongoDB Compass ile Docker MongoDB'ye Bağlanma

## Önemli Bilgi
Docker MongoDB zaten `localhost:27017` portunda çalışıyor ve veriler kalıcı şekilde saklanıyor.
Volume kullanıldığı için yaptığınız tüm değişiklikler kalıcı olacaktır.

## Adımlar

### 1. Yerel MongoDB'yi Durdurun (Önemli!)
Docker MongoDB ile port çakışması olmaması için yerel MongoDB servisini durdurun:

**Windows:**
```powershell
# MongoDB servisini durdur
net stop MongoDB

# Veya Windows Services'ten manuel olarak durdurabilirsiniz
# services.msc -> MongoDB -> Stop
```

### 2. MongoDB Compass Bağlantı Bilgileri

MongoDB Compass'ı açın ve şu bağlantı string'ini kullanın:

```
mongodb://localhost:27017/ticketDapp
```

Veya manuel olarak:
- **Host**: `localhost`
- **Port**: `27017`
- **Authentication**: None (Gerekmiyor)
- **Database**: `ticketDapp`

### 3. Bağlantıyı Test Edin

"Connect" butonuna tıklayın. Başarılı olursa şu koleksiyonları görmelisiniz:
- ✅ `events` (190 dokuman)
- ✅ `tickets` (570 dokuman)
- ✅ `users` (3 dokuman)
- ✅ `purchases` (24 dokuman)

## Önemli Notlar

### ✅ Veriler Kalıcı
- Docker MongoDB, verileri `mongodb_data` volume'unda saklar
- Container yeniden başlatılsa bile veriler kaybolmaz
- MongoDB Compass'tan yaptığınız değişiklikler kalıcıdır

### ✅ Backend Otomatik Eşitlenir
- Backend API, Docker MongoDB'ye bağlıdır
- Compass'tan yaptığınız değişiklikler hemen API'da görünür
- Yeniden başlatma gerektirmez

### 🔄 Docker Servisleri Yönetimi

```powershell
# Servisleri başlat
docker compose up -d

# Servisleri durdur
docker compose down

# MongoDB loglarını görüntüle
docker logs ticketdapp-mongodb

# MongoDB container'ına erişim
docker exec -it ticketdapp-mongodb mongosh
```

## Sorun Giderme

### Port 27017 kullanımda hatası alıyorsanız:

1. Yerel MongoDB'nin durduğundan emin olun:
   ```powershell
   Get-Service MongoDB
   # "Stopped" durumunda olmalı
   ```

2. Veya portun kullanıldığını kontrol edin:
   ```powershell
   netstat -ano | findstr :27017
   ```

3. Gerekirse Docker container'ını yeniden başlatın:
   ```powershell
   docker compose restart mongodb
   ```

## Yedekleme (Opsiyonel)

Compass'tan export yapmak yerine Docker üzerinden yedek alabilirsiniz:

```powershell
# Yedek al
docker exec ticketdapp-mongodb mongodump --archive=/tmp/backup.archive --db=ticketDapp

# Container'dan yedek dosyasını kopyala
docker cp ticketdapp-mongodb:/tmp/backup.archive ./mongodb-backup.archive
```
