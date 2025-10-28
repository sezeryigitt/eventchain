### Import events from JSON

`backend/scripts/import-events.js` scripti JSON dosyalarını MongoDB'ye aktarmak için kullanılır.

1. JSON dosyanızı aşağıdaki formatta hazırlayın:

   ```json
   [
     {
       "title": "Houston Rockets vs San Antonio Spurs (NBA)",
       "venue": "Toyota Center",
       "city": "Houston, TX",
       "date": "2025-11-26T19:00:00.000Z",
       "category": "Sports",
       "subcategory": "Basketball (NBA)",
       "location": {
         "lat": 29.7508,
         "lng": -95.3627
       }
     }
   ]
   ```

2. Scripti çalıştırın:

   ```bash
   node scripts/import-events.js ../path/to/events.json
   ```

   - `--dry-run`: Sadece doğrulama yapar, veri eklemez.
   - `--upsert`: Aynı etkinlik varsa günceller, yoksa ekler.
   - `--verbose`: Ayrıntılı log yazar.
