# Requirements Document

## Introduction

Bu özellik, mevcut etkinlik filtreleme çubuğunu geliştirerek kullanıcılara daha kapsamlı ve kullanışlı filtreleme seçenekleri sunar. Şehir seçimi daha belirgin bir konuma taşınacak ve tarih bazlı filtreleme (Tüm Tarihler, Bu Hafta Sonu, Bu Ay) ile alt kategori filtreleme özellikleri eklenecektir. Amaç, kullanıcıların etkinlikleri daha hızlı ve kolay bulabilmelerini sağlamaktır.

## Requirements

### Requirement 1

**User Story:** Bir kullanıcı olarak, şehir seçimini sayfanın daha belirgin bir yerinde görmek istiyorum, böylece hangi şehirdeki etkinliklere baktığımı kolayca anlayabilir ve değiştirebilirim.

#### Acceptance Criteria

1. WHEN kullanıcı etkinlikler sayfasını açtığında THEN şehir seçici, sayfa başlığının hemen altında veya yanında belirgin bir konumda görünmeli
2. WHEN kullanıcı şehir seçiciyi gördüğünde THEN mevcut seçili şehir açıkça görünür olmalı
3. WHEN kullanıcı şehir seçiciyi tıkladığında THEN tüm mevcut şehirler dropdown menüde listelenmeli
4. WHEN kullanıcı bir şehir seçtiğinde THEN sayfa otomatik olarak o şehirdeki etkinlikleri göstermeli
5. IF kullanıcı mobil cihazda ise THEN şehir seçici responsive olmalı ve dokunmatik kullanıma uygun olmalı

### Requirement 2

**User Story:** Bir kullanıcı olarak, etkinlikleri tarih aralığına göre filtrelemek istiyorum (Tüm Tarihler, Bu Hafta Sonu, Bu Ay), böylece belirli zaman dilimlerindeki etkinlikleri hızlıca görebilirim.

#### Acceptance Criteria

1. WHEN kullanıcı filtre çubuğunu gördüğünde THEN "Tüm Tarihler", "Bu Hafta Sonu" ve "Bu Ay" seçeneklerini içeren bir tarih filtresi görünür olmalı
2. WHEN kullanıcı "Tüm Tarihler" seçeneğini seçtiğinde THEN tüm gelecek etkinlikler tarih sırasına göre gösterilmeli
3. WHEN kullanıcı "Bu Hafta Sonu" seçeneğini seçtiğinde THEN sadece bu hafta sonu (Cumartesi ve Pazar) gerçekleşecek etkinlikler gösterilmeli
4. WHEN kullanıcı "Bu Ay" seçeneğini seçtiğinde THEN sadece içinde bulunulan ay içindeki etkinlikler gösterilmeli
5. WHEN kullanıcı bir tarih filtresi seçtiğinde THEN seçim URL parametresine yansımalı ve sayfa yenilendiğinde korunmalı
6. WHEN kullanıcı tarih filtresi değiştirdiğinde THEN etkinlik listesi anında güncellenmeli

### Requirement 3

**User Story:** Bir kullanıcı olarak, etkinlikleri alt kategorilere göre filtrelemek istiyorum, böylece ilgilendiğim spesifik etkinlik türlerini bulabilirim.

#### Acceptance Criteria

1. WHEN kullanıcı filtre çubuğunu gördüğünde THEN "Tüm Alt Kategoriler" dropdown'u görünür olmalı
2. WHEN kullanıcı alt kategori dropdown'unu açtığında THEN seçili ana kategoriye ait tüm alt kategoriler listelenmeli
3. IF kullanıcı ana kategori seçmemişse THEN tüm alt kategoriler listelenmeli
4. WHEN kullanıcı bir alt kategori seçtiğinde THEN sadece o alt kategorideki etkinlikler gösterilmeli
5. WHEN kullanıcı ana kategori değiştirdiğinde THEN alt kategori filtresi otomatik olarak "Tüm Alt Kategoriler"e sıfırlanmalı
6. WHEN kullanıcı alt kategori seçtiğinde THEN seçim URL parametresine yansımalı

### Requirement 4

**User Story:** Bir kullanıcı olarak, tüm filtrelerin birlikte çalışmasını istiyorum, böylece şehir, kategori, alt kategori ve tarih filtrelerini kombine ederek tam olarak aradığım etkinlikleri bulabilirim.

#### Acceptance Criteria

1. WHEN kullanıcı birden fazla filtre seçtiğinde THEN tüm filtreler AND mantığı ile birlikte çalışmalı
2. WHEN kullanıcı şehir, kategori, alt kategori ve tarih filtrelerini seçtiğinde THEN sadece tüm kriterleri karşılayan etkinlikler gösterilmeli
3. WHEN kullanıcı aktif filtreleri gördüğünde THEN hangi filtrelerin aktif olduğu açıkça görünür olmalı
4. WHEN kullanıcı bir filtreyi kaldırmak istediğinde THEN her filtrenin yanında kaldırma butonu olmalı
5. WHEN kullanıcı "Tüm Filtreleri Temizle" butonuna tıkladığında THEN tüm filtreler varsayılan değerlerine dönmeli

### Requirement 5

**User Story:** Bir kullanıcı olarak, filtre çubuğunun modern ve kullanıcı dostu bir tasarıma sahip olmasını istiyorum, böylece filtreleme işlemini keyifli ve kolay bir şekilde yapabilirim.

#### Acceptance Criteria

1. WHEN kullanıcı filtre çubuğunu gördüğünde THEN tüm filtre elemanları görsel olarak tutarlı ve modern bir tasarıma sahip olmalı
2. WHEN kullanıcı bir filtre elemanının üzerine geldiğinde THEN hover efekti görünmeli
3. WHEN kullanıcı bir filtre seçtiğinde THEN seçim görsel olarak vurgulanmalı
4. WHEN kullanıcı mobil cihazda ise THEN filtre çubuğu responsive olmalı ve tüm elemanlar kullanılabilir olmalı
5. WHEN kullanıcı filtre değiştirdiğinde THEN yumuşak geçiş animasyonları olmalı

### Requirement 6

**User Story:** Bir kullanıcı olarak, filtre sonuçlarının performanslı bir şekilde yüklenmesini istiyorum, böylece filtreleme yaparken beklemek zorunda kalmam.

#### Acceptance Criteria

1. WHEN kullanıcı bir filtre değiştirdiğinde THEN sonuçlar 500ms içinde güncellenmeli
2. WHEN kullanıcı hızlı bir şekilde birden fazla filtre değiştirdiğinde THEN gereksiz API çağrıları debounce ile engellenmeliş
3. WHEN kullanıcı filtre değiştirdiğinde THEN yükleme göstergesi görünmeli
4. WHEN kullanıcı daha önce seçtiği bir filtreye geri döndüğünde THEN sonuçlar önbellekten hızlıca yüklenebilmeli
