# Bir Zamanlar — Tasarım Kararları ve Prototip Bağlantıları

## Kaynak

Bu çalışma, kullanıcının sağladığı **Bir_Zamanlar_Oyun_Tasarim_Dokumani_v1.docx** dosyasındaki kararları temel alır.

## Yüksek Konsept

- **Logline:** Başarılı genç yarışçı Arda, önemli bir yarış sırasında geçirdiği kazanın ardından geçmişinin büyük bölümünü hatırlayamaz. Eski mahallesine döndüğünde 2000–2004 yıllarının internet kafelerini, sokak oyunlarını, arkadaşlıklarını ve yarım kalmış ilişkilerini yeniden keşfeder.
- **Temalar:** Zamanın geçişi, hafıza, dostluk, aile, aidiyet, pişmanlık, yeniden başlama ve küçük anların değeri.
- **Tür:** Hikâye odaklı macera, keşif ve arcade sürüş/yarış.
- **Tam oyun hedefi:** Godot 4, 3D, önce PC ardından Android performans testleri.
- **Bu repo:** Hikâye ve sistem bağlantılarını hızlı doğrulamak için tarayıcı tabanlı oynanabilir dikey dilim.

## Karakter ve Dünya Kararları

- **Arda:** 20–24 yaş, koyu saçlı, rekabetçi ve duygularını içine atan ana karakter.
- **Mert:** Çocukluk arkadaşı, LAN oyunlarının takım kaptanı.
- **Elif:** Çocukluk arkadaşı, bağımsız ve pratik.
- **Nermin Hanım:** Eski internet kafe işletmecisi, mahalle hafızasının taşıyıcısı.
- **Doktor:** Hafıza kaybını gerçekçi çerçevede açıklar.
- **Ana bölge:** Çınarlı Mahallesi; belirli bir gerçek şehri birebir kopyalamayan kurgusal yerleşim.
- **Önemli mekânlar:** Merkez sokak, internet kafe, mahalle arası, ev, okul yolu, garaj ve yarış alanı.

## Oynanış Döngüsü

**Keşfet → kişi/nesneyle etkileş → ipucu veya anı parçası kazan → oynanabilir flashback → bugünkü dünyaya dön ve değişimi gözlemle.**

Prototip bu döngüyü şu bağlantılarla kurar:

1. **Son Yarış:** Gaz, fren ve direksiyon kontrolü; mesafe eşiğinde kaza.
2. **Kaza:** Darbe grafik gösterilmez; motor görüntüsü kararır.
3. **Hastane:** Doktor anı kaybını açıklar; ilk fotoğraf anı günlüğüne eklenir.
4. **Çınarlı Mahallesi:** Oyuncu internet kafeyi bulur; bakkal ve okul yolu küçük keşif anıları sunar.
5. **İnternet Kafe:** Nermin Hanım’la konuşmadan CD anısı tetiklenmez; böylece diyalog–görev–anı bağlantısı kurulur.
6. **Flashback:** Eski CD, 2003 LAN gecesine açar. Oyuncu Mert’i veya Elif’i çağırarak ilişki anısını tamamlar.
7. **Bugüne Dönüş:** Anı günlüğü güncellenir ve dokümanda önerilen final cümlesi gösterilir.

## Görsel ve Ses Kararları

- **Geçmiş:** Sıcak sarı, turuncu ve soluk yeşil; daha hareketli atmosfer.
- **Bugün:** Soğuk mavi-gri, düşük doygunluk ve sakin kamera.
- **Ses:** CRT açılışı, modem, klavye, sokak satıcısı ve araç sesleri anı köprüleri olarak kullanılır.
- **Müzik:** Tam oyunda özgün beste; bilinen şarkılar için lisans gerekir.

## Teknik Kararlar

- Tam oyun mimarisi dokümanda belirtilen Godot 4 sistemlerine dayanır: PlayerController, InteractionSystem, MemorySystem, QuestManager, DialogueManager, VehicleController, SaveManager ve AudioManager.
- Bu tarayıcı prototipi, aynı akışı hızlı test etmek için bağımlılıksız JavaScript state machine kullanır.
- İlk sürüm kapsamı dışındaki özellikler: çok oyunculu mod, devasa açık dünya, tam simülasyon fiziği ve aşırı dallanan ana senaryo.
- Telif riski için özgün marka, müzik, arayüz ve araç logoları kullanılır.

## Kabul Kriterleri

- Arda’nın yarıştan mahalleye uzanan hikâye zinciri oynanabilir.
- Kaza grafik biçimde gösterilmez.
- İnternet kafe diyaloğu olmadan CD anısı tetiklenmez.
- Flashback yalnızca izlenmez; oyuncuya arkadaşını çağırma eylemi verir.
- Anı günlüğü bulunan kişileri, mekânları ve nesneleri kaydeder.
- Final, tüm anıların geri gelmesi yerine bugünkü insanlara zaman ayırmayı seçer.
