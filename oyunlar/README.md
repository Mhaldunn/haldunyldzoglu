# Akıl Oyunları

Hafıza ve refleks oyunları. Hepsi derleme gerektirmeyen statik HTML/CSS/JS; `oyunlar/` klasörünü olduğu gibi herhangi bir sunucuya veya GitHub Pages'e yükleyebilirsiniz. Giriş sayfası: `oyunlar/index.html`.

| # | Oyun | Klasör |
|---|------|--------|
| 1 | Sayı Hafızası: masadaki sayıları ezberle, kurala göre sırayla bul | `sayi-hafiza/` |
| 2 | Klavye Hafızası: yanan harf/rakam tuşlarının yerini bul | `klavye-hafiza/` |
| 3 | Renk Hafızası: yeşil/kırmızı kutulardaki sayıların rengini bul | `renk-hafiza/` |
| 4 | Kelime Avı: kelimenin paragrafta kaç kere geçtiğini say | `kelime-avi/` |
| 5 | Telefon Hafızası: numaraları ezberle, seçileni eksiksiz yaz | `telefon-hafiza/` |

- `ortak.css`: ortak görünüm. `ortak.js`: oyuncu adı, oyun başına skor tablosu, ses ve oyun akışı yardımcıları.
- Skorlar tarayıcının `localStorage`'ında tutulur: aynı cihaz ve tarayıcıda oynayan herkes aynı tabloda görünür. Farklı cihazlar arasında ortak tablo için bir sunucu (ör. Firebase, Supabase) eklemek gerekir.
