# MongoDB Database Seeding

Bu klasör MongoDB veritabanı için initial seed verilerini içerir.

## Nasıl Çalışır?

1. `docker-compose up` komutu çalıştırıldığında MongoDB container'ı ilk kez başlatılır
2. `/data/db` klasörü boşsa, MongoDB otomatik olarak `/docker-entrypoint-initdb.d/` içindeki script'leri çalıştırır
3. `init-mongo.sh` script'i `mongorestore` komutuyla BSON dosyalarını veritabanına yükler

## Seed Verilerini Güncelleme

Mevcut veritabanındaki güncel verileri seed'lemek için:

```bash
# 1. MongoDB container'ından dump al
docker exec eventchain-mongodb mongodump --db eventchain --out /dump

# 2. Dump'ı host'a kopyala
docker cp eventchain-mongodb:/dump/eventchain ./mongo-seed/

# 3. Git'e ekle ve commit et
git add mongo-seed/eventchain/
git commit -m "chore: update seed data"
git push

# 4. Taze kurulum test etmek için (opsiyonel)
docker-compose down -v
docker-compose up -d
```

## Önemli Notlar

- Bu seed işlemi sadece MongoDB volume'u ilk kez oluşturulduğunda çalışır
- Eğer `./data/mongodb` klasörü doluysa, seed script'leri çalışmaz
- Yeni bir geliştirici projeyi klonlayıp `npm run up` dediğinde otomatik olarak veriler yüklenir
- Seed dosyaları GitHub'a commit edilmelidir

## Mevcut Seed Verileri

- **Events**: 190 events (çeşitli şehirler, kategoriler)
- **Tickets**: 570 ticket types
- **Users**: 2 registered users
- **Purchases**: 0 (temiz başlangıç)
