# Akıl Oyunları

Hafıza ve refleks oyunları. Hepsi derleme gerektirmeyen statik HTML/CSS/JS; `oyunlar/` klasörünü olduğu gibi GitHub Pages'e veya herhangi bir sunucuya yükleyebilirsiniz. Giriş sayfası: `oyunlar/index.html`.

| # | Oyun | Klasör |
|---|------|--------|
| 1 | Sayı Hafızası | `sayi-hafiza/` |
| 2 | Klavye Hafızası | `klavye-hafiza/` |
| 3 | Renk Hafızası | `renk-hafiza/` |
| 4 | Kelime Avı | `kelime-avi/` |
| 5 | Telefon Hafızası | `telefon-hafiza/` |
| 6 | Renk mi Kelime mi? (Stroop) | `renk-kelime/` |
| 7 | Refleks Testi | `refleks/` |

## Site özellikleri
- **Oyuncu adı** ile giriş (e-posta yok). Her oyunun kendi skor tablosu var; her oyuncunun en iyi skoru gösterilir.
- **Günün meydan okuması:** her gün bir oyun seçilir, `?gunluk=1` ile açılınca herkes aynı turları oynar; ayrı bir günlük tablo tutulur.
- **Rozetler** ve **gelişim grafiği** (son 20 oyun).
- **Açık/koyu tema** ve **Türkçe/English** seçimi (ana sayfada).
- Zorluk yavaş artar: ilk seviyeler kolay ve süre bol, sonra adım adım zorlaşır.

## Dosyalar
- `ortak.css`: ortak görünüm ve temalar.
- `ortak.js`: oyuncu adı, skorlar, rozetler, günlük meydan okuma, dil, oyun ekranı yardımcıları.
- `ayarlar.js`: çevrimiçi skor tablosu ayarları (boşsa skorlar sadece o tarayıcıda tutulur).
- `supabase-kurulum.sql`: çevrimiçi skor tablosunun veritabanı kurulumu.

## Çevrimiçi skor tablosu (herkes aynı sıralamada)
1. https://supabase.com adresinde ücretsiz hesap açın ve yeni bir proje oluşturun.
2. Projede **SQL Editor**'ı açın, `supabase-kurulum.sql` içeriğini yapıştırıp **Run** deyin.
3. **Project Settings > API** sayfasından **Project URL** ve **anon public** anahtarını kopyalayın.
4. `ayarlar.js` içinde `supabaseUrl` ve `supabaseKey` alanlarına yapıştırıp kaydedin.

`anon` anahtarı herkese açık olacak şekilde tasarlanmıştır; tabloya sadece yeni skor eklenebilir ve okunabilir, değiştirme/silme kapalıdır. Kötü niyetli biri sahte skor gönderebilir; gerekirse Supabase panelinden satır silinebilir.

## Yayınlama ve alan adı
1. GitHub'da depo **Settings > Pages** bölümünden `main` dalını yayınlayın. Oyunlar `https://<kullanıcı>.github.io/<depo>/oyunlar/` adresinde açılır.
2. Alan adını aldıktan sonra aynı sayfada **Custom domain** alanına yazın ve alan adı sağlayıcınızda GitHub'ın verdiği DNS kayıtlarını (A kayıtları veya CNAME) ekleyin. HTTPS'i açın.
