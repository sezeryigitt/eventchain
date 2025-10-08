# Events URL State Management Tests

Bu test dosyası, Events.jsx bileşenindeki URL durum yönetimi işlevselliğini test eder.

## Test Kapsamı

### 1. URL Parametresi Senkronizasyonu (URL Parameter Synchronization)
- Şehir seçimi yapıldığında URL'nin güncellenmesi
- "Tüm Şehirler" seçildiğinde şehir parametresinin URL'den kaldırılması  
- Şehir değiştirilirken diğer URL parametrelerinin korunması

### 2. URL Parametrelerinden Başlangıç Durumu (Initial State from URL Parameters)
- URL'deki şehir parametresinden başlangıç durumunun ayarlanması
- URL'deki kategori parametresinden başlangıç durumunun ayarlanması
- Her iki parametrenin birlikte URL'den okunması

### 3. Geçersiz Parametre İşleme (Invalid Parameter Handling)
- Geçersiz şehir parametresinin "all" değerine sıfırlanması
- Geçersiz kategori parametresinin "all" değerine sıfırlanması
- Birden fazla geçersiz parametrenin doğru şekilde işlenmesi
- Geçerli parametrelerin korunurken geçersiz olanların temizlenmesi

### 4. Filtre Temizleme İşlevselliği (Clear Filters Functionality)
- Tüm filtrelerin temizlenmesi durumunda URL parametrelerinin silinmesi
- Tekil filtrelerin temizlenmesi durumunda ilgili URL parametresinin silinmesi

### 5. Tarayıcı Navigasyon Desteği (Browser Navigation Support)
- Tarayıcı geri/ileri navigasyonuna yanıt verme
- Navigasyon sırasında URL durumu tutarlılığının korunması

## Test Yaklaşımı

Testler, Events.jsx bileşenindeki URL durum yönetimi mantığını izole eden özel bir hook (`useEventsUrlState`) kullanır. Bu yaklaşım:

1. **Odaklanmış Test**: Sadece URL durum yönetimi mantığını test eder
2. **Hızlı Çalışma**: Tam bileşen render'ı gerektirmez
3. **Güvenilir**: Router context sorunlarından kaçınır
4. **Bakım Kolaylığı**: Test mantığı açık ve anlaşılır

## Gereksinimler Karşılama

Bu testler, task 3.3'teki gereksinimleri karşılar:
- ✅ Şehir seçimi ile URL parametresi senkronizasyonunu test et
- ✅ URL parametrelerinden başlangıç durumunu test et  
- ✅ Geçersiz parametre işlemesini test et

## Çalıştırma

```bash
npm test -- Events.urlState.test.jsx
```