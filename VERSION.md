# Sürüm Bilgisi

| | |
|---|---|
| **Sürüm** | **2.0 — yayın adayı (153/153 API güvenlik testi, bağımsız lokal kabul testi 7/7; gerçek GitHub App bağlantısı doğrulandı, canlı yayın henüz yapılmadı)** |
| Tarih | 14 Aralık 2026 |
| Temel | V1.0 kararlı sürüm (yedek: `~/Documents/malimus--website-cms-v1.0-stable-20261214/`, dokunulmadı) |
| Değişiklik | Giriş GitHub OAuth yerine kullanıcı adı + şifre; içerikler PHP içerik API'si + GitHub App ile kaydedilir |

## v2.0'daki değişiklikler (özet)

- **Giriş**: kullanıcı adı + şifre (`password_hash`), herkese açık kayıt yok; hesaplar yalnızca
  `scripts/panel-kullanici.php` ile. HttpOnly + Secure + SameSite=Strict `__Host-` çerezi,
  CSRF belirteci + Origin denetimi, oturum sabitleme önlemi, 30 dk boşta / 8 sa en uzun süre,
  hatalı giriş sınırı (kullanıcı adı: 5/15 dk, IP: 20/15 dk), Hesap Ayarları (ad soyad,
  kullanıcı adı, şifre), devre dışı bırakma ve kullanıcı adı/şifre değişiminde tüm oturumların kapanması.
- **İçerik API'si** (`public/cms-api`): yalnızca tanımlı işlemler; yol izin listesi (varsayılan ret),
  `config.yml`'den üretilen şemaya göre sıkı doğrulama, görsel imza/boyut/gömülü kod denetimi,
  kullanımdaki görsel/kategori koruması, çok dosyalı kayıtlarda **tek commit**, eşzamanlı
  düzenlemede **çakışma reddi** (taban sürüm), dal yarışında zorlamasız yeniden deneme.
- **GitHub App**: kısa süreli kurulum anahtarı, yalnızca bu depo + contents:write + actions:read;
  özel anahtar public_html dışında; anahtar tarayıcıya/günlüğe hiç gitmez.
- **Yayın**: `deploy.yml` iki işe ayrıldı — `derle` (secret yok) ve `yayinla` (yalnızca FTP,
  depo kodu çalıştırmaz, yalnızca main dalında). Panel "GitHub'a kaydedildi" ile "canlı sitede"
  durumlarını ayrı gösterir. Kapsam denetimi: panel botu yalnızca `content/*.json` ve
  `public/uploads/` görsellerini değiştirebilir.
- **Kaldırılanlar**: `public/cms-auth/` (GitHub OAuth köprüsü), `cms-auth-config.example.php`,
  lokal `decap-server` arka ucu, onay akışı (editorial workflow).
- Görsel alanları (logo, ekip fotoğrafı, paylaşım görseli) yeni yüklemeleri `public/uploads/`'a
  yapar; mevcut kök görseller (`/logo.png` vb.) geçerli kalır ve panelden silinemez.
- Decap: önceki 31 yama aynen korundu; tarayıcı yedeği için 2, medya kütüphanesi için 1 yama eklendi (toplam 34, işaret v6). Site tasarımı ve içerikler değişmedi.

### v2'de V1'e göre işlev farkları
| V1 | v2 |
|---|---|
| Onay akışı: Taslak → İncelemede → Yayına hazır (GitHub PR ile) | Yok. "Kaydet ve yayınla" doğrudan yayınlar; makale taslağı "Sitede yayında" anahtarıyla |
| Sayfa/ayar değişikliği için taslak | Yok (sayfalar doğrudan yayınlanır; sonraki tam sayfa önizleme geliştirmesine kaydedildi) |
| Kullanıcı = GitHub hesabı, yetki GitHub'da | Kullanıcı = panel hesabı, yetki sunucuda; müşteri GitHub'ı hiç görmez |

### Sonraki geliştirme için kayıtlı eksik
- **Sayfa ve ayarlarda taslak yok.** Makalelerde "Sitede yayında" anahtarıyla taslak var; sayfa ve
  site ayarları "Kaydet ve yayınla" ile doğrudan yayınlanır. Planlanan çözüm: **tam sayfa önizleme**
  (kaydetmeden, sitenin gerçek bileşenleriyle) geliştirmesi sırasında sayfa/ayar taslağı eklenecek.
  API buna hazır: `Depo` Decap'ten bağımsızdır ve taban sürüm (If-Match) ile çalışır.

### Üretim hazırlığı (14 Aralık 2026)
- Kesin alan adı **teknomusavir.com** (`src/lib/site.ts`, `config.yml` → `site_url`, `display_url`).
- Depo: `info-aftsoftware/malimus--website` (**public**), dal `main`. GitHub App "Malimus CMS" gerçek
  API ile doğrulandı: izinler yalnızca contents:write, actions:read, metadata:read; kurulum yalnızca bu depoda.
- Public depo koruması: `.gitignore` genişletildi; dokümanlardan gerçek müşteri kullanıcı adı çıkarıldı;
  V1 testinden kalan ilgisiz görsel (`public/uploads/adsiz-tasarim-1-.png`) depodan çıkarıldı.
- Hostinger PHP 8.3 (kod 8.1 ve 8.4'te test edildi; 8.3 uyumlu). FTPS: `fr-int-web973.hstgr.io` (sertifika `*.hstgr.io`).

### Yayın yöntemi: sunucu tarafı çekme (14 Aralık 2026)
- Hostinger, GitHub Actions'ın bazı bulut IP'lerinden gelen FTP/SSH bağlantılarını ağ düzeyinde düşürüyor
  (tanı: aynı gün iki çalıştırıcıdan biri engellendi). FTP yükleme kaldırıldı; GitHub'da secret yok.
- `deploy.yml` → "Hostinger'a yükle" işi, sunucudaki `yayin-cek.php`'nin (cron, her dakika; GitHub App
  contents:read + actions:read) derlemeyi çekip yayınlamasını `surum.json` üzerinden bekler. Panel durumu
  değişmeden çalışır. FTP-Deploy-Action artık kullanılmıyor.

### Kullanıcı hesabı yönetimi (14 Aralık 2026) — canlıya geçiş öncesi son geliştirme
- **Giriş kullanıcı adı + şifre** ile (e-posta ile giriş kaldırıldı). Oturum, CSRF, köken denetimi,
  hız sınırı ve oturum sabitleme önlemi aynen korundu. Kullanıcı adları büyük/küçük harfe duyarsız
  benzersiz; herkese açık kayıt yok.
- **Hesabın değişmez dahili kimliği** (`id`) kullanıcı adından bağımsız; oturum ve yetki kimliğe
  bağlı, kullanıcı adı değişince rol/yetki korunur.
- **Sağ üst hesap menüsü**: kullanıcı adı (dar ekranda menünün içinde) + **Hesap Ayarları** ve
  **Çıkış Yap**. Hesap Ayarları: ad soyad; kullanıcı adı (yeni ad + mevcut şifre); şifre (mevcut,
  yeni, tekrar, göster/gizle, canlı güvenlik gereksinimleri). Bölümler bağımsız; Türkçe bildirimler.
- **Güvenlik**: yalnızca kendi hesabı (rol/kimlik/başka hesap alanı → 403 + güvenlik günlüğü);
  kullanıcı adı veya şifre değişince tüm oturumlar kapanır, aynı sayfada yeni bilgilerle yeniden
  giriş istenir (ekrandaki düzenleme korunur); hesap dosyası tek kilit altında oku-değiştir-yaz,
  araya giren başka oturum değişikliği varsa işlem reddedilir (veri kaybı yok); yanlış mevcut
  şifre denemeleri hız sınırına sayılır.
- **Terminal aracı** (`panel-kullanici.php`) kullanıcı adına geçti; `--sifre-uret` ile kriptografik
  olarak güvenli 24 karakterlik şifre üretip yalnızca bir kez doğrudan terminale yazar (dosyaya,
  günlüğe, komut geçmişine yazılmaz). Şifre sıfırlama tüm oturumları kapatır ve giriş kilidini kaldırır.
- **Müşteri hesabı** (rol: müşteri; kullanıcı adı depoda yazılmaz) canlı kurulumda bu araçla
  oluşturulacak; gerçek şifre henüz üretilmedi ve hiçbir yerde yok (bkz. YONETIM-PANELI.md →
  Panel hesapları). Yerelde ayrı test hesapları: `MusteriTest`, `GelistiriciTest`.
- Decap yamaları değişmedi (34, işaret v6); site tasarımı ve içerikler değişmedi.

### Kabul sonrası düzeltmeler (14 Aralık 2026) — bağımsız lokal kabul testi 12/12
- **Medya kütüphanesi:** mevcut `logo.png`, `kemal-kokden.webp`, `saadet-durukan-2026.jpg` yeniden
  görüntülenip seçilebilir. Sunucudaki açık izin listesiyle (`Kurallar::SALT_OKUNUR_GORSELLER`)
  **salt okunur** listelenir; seçilince alana mevcut adres (`/logo.png` vb.) yazılır. `public`
  klasörü açılmadı, yol/güvenlik kuralları gevşetilmedi; bu görsellerin üzerine yazılamaz ve
  silinemez; yeni yüklemeler `public/uploads` altında. Decap'in düzenleyiciden açılan kütüphanede
  dosyaları klasöre göre süzmesi için 1 yama eklendi (toplam 34, işaret v6).
- **Hata mesajı:** "Kaydedilemedi: Error: Kaydedilmedi: …" yerine tek ve temiz Türkçe mesaj.
- **Silme koruması:** korunan logo/ekip görselleri silinmek istendiğinde yükleme hatası yerine
  "sitenin temel görsellerinden biridir … panelden silinemez" mesajı (sunucu: 403 `korumali`);
  diğer silinemeyen dosyalar için "Bu dosya panelden silinemez."
- Bilinen (yalnızca yerel test aracı): yerel yayın benzetimi (`scripts/yerel-github.mjs`) art arda
  iki yayını aynı anda eşitleyebiliyor; bir kez eski içerik çalışma kopyasına geçici olarak yazıldı
  ve sonraki yayında düzeldi. Gerçek `deploy.yml` tek seferde tek yayın + sürüm işaretiyle bunu önler.

### Tur 5 düzeltmeleri (14 Aralık 2026)
- Tarayıcı yedeği geri yüklenince başkasının daha yeni değişikliğinin ezilmesi engellendi
  (taban sürüm yedekle birlikte saklanır; çakışmada Türkçe uyarı + sunucu reddi). Decap'in
  yedeği içerikten önce yükleyip ezme yarışı 2 yamayla giderildi (toplam 33 yama, işaret v5).
- `deploy.yml`: FTPS `security: strict`; Environments kaldırıldı (GitHub Free uyumlu, depo secret'ları);
  tek seferde tek yayın; canlı sürüm işaretiyle eski derlemenin yeninin üzerine yüklenmesi engellendi;
  yükleme otomatik yeniden deneme + `geri_al` girdisiyle geri alma.
- Panel, yüklemenin yarıda kalmasını derleme hatasından ayrı gösterir.
- `hostinger.htaccess`: `.yayin-surumu` ve FTP eşitleme durum dosyası web'den okunamaz.
- Önerilen PHP: 8.4.

### v2 test durumu
- **Yerelde gerçek olarak test edildi** (PHP 8.6, 8.4 ve 8.1, gerçek HTTP, gerçek tarayıcı,
  yerel git deposu üzerinde GitHub API benzetimi): ayrıntılar son rapordadır.
- **Test edilmedi**: gerçek GitHub App (JWT, kurulum anahtarı, Git Data API, Actions durumu),
  gerçek GitHub Actions iki işli akış ve artifact, Hostinger PHP/Apache `.htaccess` davranışı,
  `__Host-` çerezinin HTTPS altında davranışı, FTP yüklemesi.

---

# V1.0 sürüm bilgisi (referans)

| | |
|---|---|
| **Sürüm** | **1.0 (kararlı, lokal kabul testinden geçti)** |
| Kabul testi | Bağımsız lokal kabul testi: 10/10 başarılı. |
| Yedek | `~/Documents/malimus--website-cms-v1.0-stable-20261214/` |

---

## 1. Tamamlanan özellikler

### Web sitesi
- Statik dışa aktarılan Next.js sitesi: Ana sayfa, Hizmetler, Mevzuat, Hakkımızda, Ekip, Neden Biz, İletişim, Makaleler, makale detay sayfaları, Türkçe 404 sayfası.
- Bütün metinler, menüler, iletişim bilgileri, SEO ayarları ve makaleler `content/` klasöründeki JSON dosyalarından okunur (28 içerik dosyası, 14 makale).
- Makale kategorileri kalıcı kimliklerle tutulur; kategori adı değişse de bağlantılar ve filtreler bozulmaz.
- Makaleler sayfasında tarayıcıda çalışan kategori filtresi vardır: adres çubuğu, geri/ileri tuşları ve doğrudan bağlantı desteklenir.
- Metinlerde kalın, italik, bağlantı ve renkli vurgu desteği vardır. Kapanmamış işaretler sitede gösterilmez.
- İletişim formu: `contact.php` (Hostinger) veya Next.js API (SMTP). Bu sürümde değiştirilmedi.

### Yönetim paneli (`/admin`)
- Türkçe arayüz. Bölümler: Makaleler, Sayfalar, Ayarlar.
- Özel alanlar:
  - etiket girişi;
  - site içi/dış bağlantı seçici;
  - renkli vurgulu başlık;
  - biçim araç çubuklu metin (panel içi bağlantı penceresiyle);
  - görselli ikon seçici;
  - kategori kimliği.
- Canlı önizleme (sayfa şablonlarıyla).
- Mobil kullanım: dar ekranda form tam ekran açılır, önizleme göz düğmesiyle açılır, kayıt durumu görünür kalır.
- Kayıt öncesi denetimler: zorunlu alanlar, telefon/e-posta biçimi, güvenli bağlantı adresi, kapanmamış biçim işaretleri, görsel açıklaması (alt metin), kullanımdaki kategorinin silinmesi.
- Medya güvenliği:
  - yalnızca görsel yüklenebilir (uzantı ve dosya imzası denetlenir, çift uzantı reddedilir, en çok 5 MB);
  - sistem dosyaları gizlenir;
  - kullanımdaki görselin ve sitenin temel görsellerinin silinmesi engellenir.
- **Kayıt bütünlüğü (v1.0'da düzeltildi):**
  - düzenleme ekranı her kayıt için yeniden kurulur;
  - kaydedilecek dosya, ekrandaki adresin gerektirdiği dosya değilse kayıt durdurulur;
  - her dosyanın verisi yalnızca kendi tanımlı alanlarını içerebilir.
- Decap CMS paketi projeye sabitlenmiştir (`public/admin/decap/`, sürüm 3.17.3) ve 31 düzeltme yaması uygulanmıştır (`scripts/decap-yamalar.mjs`). Yamalar başka bir Decap sürümünde uygulanmaz; betik hata verir.

### Yayın ve güvenlik altyapısı
- GitHub Actions (`.github/workflows/deploy.yml`):
  - içerik doğrulaması → derleme → yayın güvenlik denetimi → Hostinger'a FTPS ile yükleme;
  - yönetici olmayan kullanıcıların gönderimleri yalnızca içerik ve görsel değiştiriyorsa yayınlanır (bkz. bölüm 5).
- `scripts/icerik-dogrula.mjs` hatalı içerikte derlemeyi durdurur:
  - eksik alan, bozuk bağlantı, olmayan görsel, tanımsız kategori;
  - dosyanın tanımında olmayan alan, tanımsız içerik dosyası.
- `scripts/guvenlik-kurallari.mjs` ve `scripts/yayin-dogrula.mjs` hem kaynakta hem derlenmiş çıktıda şunları denetler:
  - yükleme, panel ve giriş klasörlerindeki `.htaccess` kurallarının varlığı;
  - yükleme klasöründe yalnızca görsel bulunması;
  - izin verilmeyen PHP dosyası olmaması;
  - lokal arka ucun yayına girmemesi.
- GitHub girişi (`public/cms-auth/giris.php`):
  - OAuth state ve köken denetimi;
  - izinli kullanıcı listesi;
  - süreli anahtar (yenileme anahtarı tarayıcıya gönderilmez);
  - gizli ayarlar `public_html` dışında tutulur.
- Panel ve giriş sayfaları arama motorlarına kapalıdır (`noindex`, `robots.txt`).
- Lokal mod yalnızca `localhost`/`127.0.0.1` adresinde açılır. Lokal sunucu (`decap-server`) yalnızca geri döngü adresini dinler.

---

## 2. Kullanılan teknolojiler

| Bileşen | Sürüm / Not |
|---|---|
| Next.js | 16.2.x (`output: "export"`, `trailingSlash: true`) |
| React | 19.2.x |
| TypeScript | 5.x |
| Tailwind CSS | 3.4.x (+ PostCSS, Autoprefixer) |
| lucide-react | ikonlar |
| Decap CMS | 3.17.3, projeye gömülü (`public/admin/decap/`) + 31 yama |
| decap-server | 3.11.6 (yalnızca lokal geliştirme) |
| nodemailer | 8.x (Next.js API iletişim formu) |
| PHP | `contact.php`, `cms-auth/giris.php` (Hostinger) |
| Paket yöneticisi | pnpm 10.28.1 (corepack) |
| Node.js | lokal 22.x, GitHub Actions 24 |
| Barındırma | Hostinger (FTPS ile yükleme, GitHub Actions) |
| Sürüm kontrolü | GitHub (henüz depo oluşturulmadı / gönderilmedi) |

---

## 3. Yapılmamış testler (canlıya geçişten önce mutlaka yapılmalı)

Aşağıdakiler **henüz test edilmedi**. Bu sürümün bütün testleri lokal ortamda (lokal arka uç, `publish_mode: simple`) yapıldı.

- [ ] **Gerçek GitHub OAuth girişi**: GitHub App, `giris.php`, `cms-auth-config.php`, izinli kullanıcı ve köken denetimi, süreli anahtarın dolması.
- [ ] **Editorial workflow** (taslak → incelemede → hazır → yayımla, GitHub dalları ve PR'ları). Lokalde kullanılmaz.
- [ ] **Hostinger yayını**: GitHub Actions çalışması, FTPS yükleme, `.htaccess` kuralları, `X-Robots-Tag`, `config.yml` içerik türü (`text/yaml`), Türkçe 404.
- [ ] **deploy.yml değişiklik kapsamı denetimi gerçek GitHub'da** (yalnızca geçici lokal git deposunda denendi).
- [ ] Yanlış dosyaya kayıt korumasının GitHub arka ucunda çalışması (kod yolu aynı, gerçek GitHub ile denenmedi).
- [ ] `giris.php` PHP sözdizimi denetimi (lokalde PHP kurulu değil).
- [ ] İletişim formundan gerçek e-posta gönderimi (çalışma kuralları gereği gönderilmedi).

---

## 4. Bilinen küçük eksiklikler

- **Makale silme onayı** tarayıcının kendi onay penceresiyle sorulur. Liste öğesi ve görsel silme onayları panel içi penceredir. Decap'in iç akışını değiştirmemek için bilerek böyle bırakıldı.
- **Konsol mesajı:** zorunlu alan eksikken kayıt denendiğinde tarayıcı konsolunda `Uncaught (in promise) undefined` görünür. Decap'in kendi davranışıdır; kullanıcıya etkisi yoktur, kayıt yapılmaz ve Türkçe uyarı gösterilir.
- **SEO uyarısı:** `content/ayarlar/seo.json` → `varsayilanBaslik` 73 karakter (önerilen en çok 70). Yalnızca uyarıdır.
- **Lint:** `About.tsx` ve `Hero.tsx` içinde `<img>` kullanımı uyarısı (2 uyarı, 0 hata). Statik dışa aktarımda bilinçli tercih.
- **Alan adı tutarsızlığı:**
  - `src/lib/site.ts` ve `public/admin/config.yml` `argeteknoparkmalimusavirlik.com` adresini kullanıyor;
  - `deploy.yml` açıklamaları ve iletişim e-postaları `teknomusavir.com` alan adına göre yazılmış.
  - Canlıya geçmeden önce kesin alan adı belirlenmelidir.
- **Decap güncellemesi:** Decap sürümü değiştirilirse 31 yamanın yeniden hazırlanması ve kayıt bütünlüğü testlerinin tekrarlanması gerekir.
- **Kullanım denetimi kapsamı:** görsel kullanım denetimi, görselin içerik dosyalarındaki tam yoluyla aranmasına dayanır. Kod içinde sabit yazılmış görsel yolları bu denetimin kapsamı dışındadır; temel görseller ayrıca silinemez olarak işaretlenmiştir.

---

## 5. Yetki sınırları değerlendirmesi (canlıya geçmeden önce karar gerekli)

**Soru:** Müşterinin içerik düzenleme yetkisi, kaynak kodu ve güvenlik kontrollerini değiştirmesine izin veriyor mu?

**Kısa yanıt:** Mevcut planlanan yapılandırmada **evet, verebilir**. Yayın denetimi (deploy.yml) tek başına yeterli bir sınır değildir.

### Katmanlar ve gerçek etkileri

| Katman | Ne sağlar | Neden tek başına yeterli değil |
|---|---|---|
| Panel arayüzü (config.yml, panel.js denetimleri) | Yanlışlıkla hatalı içerik girilmesini önler | Tarayıcıda çalışır; bir güvenlik sınırı değildir. GitHub API'sine doğrudan istekle aşılabilir. |
| GitHub App yetkisi (Contents + Pull requests, Workflows yok, tek depo) | Panel anahtarının iş akışı dosyalarını değiştirmesini engeller | Anahtar depodaki **bütün diğer dosyalara** (src/, scripts/, public/admin/, .htaccess, package.json) yazabilir. |
| deploy.yml kapsam denetimi | Yönetici olmayanın kod/ayar değişikliği **yayınlanmaz** | Aşağıdaki açıklara bakın. |
| Hostinger (FTP hesabı yalnızca public_html; gizli ayarlar public_html dışında) | FTP bilgisi sızarsa bile gizli ayar dosyaları FTP'den okunamaz | Yayına giren bir PHP dosyası sunucuda üst klasördeki gizli ayarları okuyabilir. |

### Tespit edilen açıklar

1. **GitHub hesap rolü asıl sınırdır.**
   - Decap'in GitHub arka ucu, panel kullanıcısının depoya **yazma (Write) yetkisi** olmasını gerektirir.
   - "Workflows yetkisi yok" kısıtı yalnızca panelin anahtarı için geçerlidir. Aynı kişi github.com üzerinden kendi oturumuyla `.github/workflows/deploy.yml` dosyasını düzenleyebilir veya yeni bir iş akışı ekleyebilir.
   - Sonuç: denetim kaldırılabilir, istenen kod yayınlanabilir.
2. **FTP gizli bilgileri her daldan erişilebilir.**
   - `FTP_*` değerleri depo düzeyinde secret olarak tanımlanacak.
   - Yazma yetkili bir kullanıcının herhangi bir dala eklediği iş akışı bu değerleri kullanabilir. Bu, Hostinger dosyalarına tam erişim demektir.
3. **Yönetici gönderimi müşteri değişikliğini taşıyabilir.**
   - Denetim yalnızca son gönderimi yapan kişiye (`github.actor`) bakar.
   - Müşteri kod değiştirip yayın durduktan sonra bir yönetici herhangi bir gönderim yaparsa (veya müşterinin PR'ını birleştirirse), müşterinin kod değişikliği yalnızca **uyarı** ile yayına girer.
4. **Panel anahtarı tarayıcıda saklanır.** Decap anahtarı tarayıcının yerel deposunda tutar. Süresi 8 saattir; panelde olası bir betik açığı anahtarı ele geçirebilir.

### Öneriler (bu sürümde uygulanmadı, karar gerekiyor)

1. **En sağlam ve ücretsiz seçenek: içerik için ayrı depo.**
   - Müşteri yalnızca içerik deposuna (content/ ve görseller) yazma yetkisi alır.
   - Kod, iş akışları ve FTP gizli bilgileri müşterinin erişimi olmayan ana depoda kalır. Ana depo derlemede içerik deposunu salt okunur anahtarla çeker.
   - Bu bir **mimari değişikliktir**: config.yml, deploy.yml ve görsel yolları etkilenir. Ayrı onay ve test gerektirir.
2. **Aynı depoda kalınacaksa GitHub kuralları.**
   - Bütün dallarda dosya yolu kısıtlı itme kuralları (push ruleset): `.github/**`, `src/**`, `scripts/**`, `public/admin/**`, `public/cms-auth/**`, `*.htaccess`, `package.json`, `pnpm-lock.yaml`, `next.config.mjs`. Yalnızca yöneticiler muaf.
   - main dalı koruması.
   - FTP bilgilerinin yalnızca main dalına açık bir "production" ortamına (environment) taşınması.
   - **Dikkat:** özel (private) depolarda bu özelliklerin bir kısmı GitHub'ın ücretli planlarını gerektirebilir. Projenin "ücretli servis kullanılmaz" kuralı nedeniyle uygulanmadan önce GitHub belgelerinden doğrulanmalıdır.
3. **deploy.yml denetimi güçlendirilmeli** (sonraki sürüm, kod değişikliği).
   - Denetim, gönderimi yapan kişiye değil, son yayından bu yana gelen **her commit'in yazarına** göre yapılmalı.
   - Yönetici olmayan birinin kod değişikliği varsa yönetici gönderiminde de yayın durmalı (yalnızca uyarı değil).
4. **İletişim e-postası, GitHub ve Hostinger hesapları** müşteriyle paylaşılmamalı.
   - Müşteri yalnızca kendi GitHub hesabıyla, tek depoya (tercihen yalnızca içerik deposuna) erişmeli.
   - Hostinger FTP hesabı yalnızca public_html'i görmeli.

**Durum:** Öneri 1 veya 2 uygulanmadan, müşteriye ana depoda yazma yetkisi verilmesi
**önerilmez**. Bu karar canlıya geçiş öncesinde verilmelidir.

---

## 6. Canlıya geçiş kontrol listesi

Ayrıntılı adımlar: `YONETIM-PANELI.md` → "Canlıya geçiş".

### Kararlar
- [x] Kesin alan adı: teknomusavir.com
- [ ] Yetki modeli (bölüm 5: ayrı içerik deposu veya GitHub kuralları)

### Doldurulacak alanlar
| Dosya | Alan |
|---|---|
| `public/admin/config.yml` | `backend.repo` (şu an `GITHUB_KULLANICI/REPO_ADI`), `backend.base_url`, `site_url`, `display_url` |
| `src/lib/site.ts` | `SITE_URL` (alan adı kararına göre) |
| `cms-auth-config.php` (sunucuda, public_html'in **üst** klasöründe; depoya eklenmez) | `client_id`, `client_secret`, `repo`, `izinli_kullanicilar`, `izinli_kokenler`, `yonlendirme_adresi`, `kapsam` (GitHub App için boş) |
| `contact-config.php` / SMTP ayarları (sunucuda) | Mevcut yapılandırma, değiştirilmeyecek; yalnızca varlığı kontrol edilecek |
| `.github/workflows/deploy.yml` | Hedef alan adı açıklaması (alan adı kararına göre) |

### GitHub
- [ ] Özel depo oluştur, projeyi gönder (yönetici tarafından).
- [ ] GitHub App ayarları:
  - Callback URL `https://<alan-adı>/cms-auth/giris.php`;
  - süreli anahtar açık, webhook kapalı;
  - yetkiler: Contents R/W, Pull requests R/W, Metadata R; **Workflows yok**.
- [ ] Uygulamayı yalnızca bu depoya kur. Client ID ve client secret'ı al.
- [ ] Actions secret'ları: `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`.
- [ ] Actions variable: `YONETICILER` (yazılımcıların GitHub kullanıcı adları).
- [ ] Bölüm 5'teki yetki modeline göre müşteri erişimi ve dal/dosya kuralları.

### Hostinger
- [ ] Yalnızca `public_html` klasörünü gören ayrı bir FTP hesabı.
- [ ] `cms-auth-config.php` dosyasını public_html'in üst klasörüne yükle.
- [ ] PHP cURL eklentisinin açık olduğunu kontrol et.
- [ ] SSL sertifikasının etkin olduğunu kontrol et.

### Yayından sonra doğrulama
- [ ] Actions çalışması başarılı; site açılıyor; Türkçe 404 çalışıyor.
- [ ] `/admin/config.yml` → `Content-Type: text/yaml`; `/admin/` ve `/cms-auth/` → `X-Robots-Tag: noindex`.
- [ ] Panelden GitHub ile giriş. İzinli olmayan bir hesabın reddedildiğini kontrol et.
- [ ] Editorial workflow: taslak kaydet → hazır → yayımla → Actions → sitede görün.
- [ ] Kayıt bütünlüğü: farklı bölümler arasında geçip kaydet; yalnızca hedef dosyanın değiştiğini GitHub commit'inde kontrol et.
- [ ] Yetki sınırı negatif testi: yönetici olmayan hesapla kod dosyası değiştirmeyi dene, yayının durduğunu ve bölüm 5'teki kuralların engellediğini doğrula.
- [ ] İletişim formu ile gerçek bir deneme mesajı (müşteri onayıyla).
