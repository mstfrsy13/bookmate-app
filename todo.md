# BookMate Uygulama TODO

## Faz 1: Temel Altyapı
- [x] Veritabanı şeması oluşturma (users, books, matches, messages, transactions, quiz_attempts, cafes, reports)
- [x] Temel API yapısı kurulumu
- [x] Mobil uyumlu responsive tasarım

## Faz 2: Kimlik Doğrulama
- [x] SMS OTP ile kayıt/giriş (Netgsm entegrasyonu)
- [x] Rate limiting ve güvenlik önlemleri
- [x] Profil oluşturma akışı (ad, doğum tarihi, cinsiyet, fotoğraf, konum)

## Faz 3: Kullanıcı Profili ve Kitap Yönetimi
- [x] Kullanıcı profil sayfası
- [x] AI destekli kitap ekleme (kapak fotoğrafından bilgi çıkarma)
- [x] Kitap kütüphanesi görüntüleme
- [x] Kitap durumu yönetimi (özel, hediye, ödünç, kiralık, satılık)

## Faz 4: Eşleşme Sistemi
- [x] Tinder benzeri swipe arayüzü
- [x] Eşleşme algoritması (%30 kitap uyumu, 5 yaş farkı, 20 km mesafe)
- [x] Beğeni/Geçme işlemleri
- [ ] Match bildirimleri
- [x] Üyelik bazlı eşleşme limitleri

## Faz 5: Sohbet Sistemi
- [x] Gerçek zamanlı mesajlaşma
- [x] Fotoğraf gönderme
- [x] Mesaj geçmişi (silinmez, sadece gizlenir)

## Faz 6: Kitap İşlemleri
- [x] Hediye kitap verme
- [x] Ödünç kitap verme (5-10 gün)
- [x] Kiralama sistemi
- [x] Satış sistemi
- [x] Depozito sistemi (min 500 TL)
- [x] SMS onay kodu ile teslimat teyidi
- [x] %10 komisyon hesaplama

## Faz 7: Quiz Sistemi
- [x] AI tabanlı 5 soruluk çoktan seçmeli quiz oluşturma
- [x] Quiz değerlendirme (3/5 başarı kriteri)
- [x] 3 gün tekrar bekleme süresi
- [x] Güven puanı güncelleme (+50 puan)

## Faz 8: Kafe Partnerlikleri
- [x] Kafe listesi ve harita görünümü
- [x] Kafe abonelik sistemi (5000 TL/ay)
- [x] Buluşma noktası seçimi

## Faz 9: Üyelik Sistemi
- [x] Kitap Kurdu (Ücretsiz) - 2 match/ay
- [x] Edebiyatçı (100 TL) - 4 match/ay
- [x] Filozof (200 TL) - 8 match/ay
- [x] Aylık üyelik yenileme

## Faz 10: Admin Paneli
- [x] Kullanıcı yönetimi
- [x] Şikayet yönetimi
- [x] AI destekli moderasyon kararları
- [x] Yaptırım sistemi (1 hafta, 1 ay, kalıcı ban)
- [x] Kafe partner yönetimi
- [x] Eşleşme parametreleri ayarları

## Faz 11: Ek Özellikler
- [ ] Push notification sistemi
- [ ] Çoklu dil desteği (TR/EN)
- [x] Puan sistemi (hediye/ödünç = 10 puan)

## Bekleyen Entegrasyonlar
- [ ] Netgsm SMS entegrasyonu (API bilgileri bekleniyor)
- [ ] PayTR ödeme entegrasyonu (MVP sonrası)

## Şifre Tabanlı Giriş Sistemi (Yeni İstek)
- [x] Veritabanına şifre alanı ekleme (hash'lenmiş)
- [x] Kayıt akışını güncelleme - SMS doğrulama sonrası şifre oluşturma
- [x] Login sayfasını güncelleme - telefon + şifre ile giriş
- [x] Şifre sıfırlama özelliği (SMS OTP ile)
- [ ] Şifre değiştirme özelliği (Ayarlar sayfasında)

## Bug Düzeltmeleri
- [x] Telefon numarası validasyonu düzeltme (10 haneli numara kabul etmeli)
- [x] Frontend telefon formatı düzeltme (+90 prefix kaldırıldı)

## Kayıt Akışı Düzeltmeleri
- [ ] Register sayfasında şifre oluşturma adımı ekleme (SMS doğrulaması sonrası)
- [ ] Profil oluşturma sayfasından şifre alanını kaldırma
