# Yönetim Paneli (Decap CMS + sitenin kendi içerik API'si) — v2

Müşteri `/admin/` adresinden **kullanıcı adı + şifre** ile giriş yapar. GitHub hesabı gerekmez,
depoya erişimi yoktur. Panel, sitenin kendi sunucusundaki PHP içerik API'sine (`/cms-api/`)
bağlanır; API içerikleri bir **GitHub App** ile depoya commit eder ve GitHub Actions siteyi
yayınlar. Tarayıcıda hiçbir GitHub anahtarı, özel anahtar veya FTP bilgisi bulunmaz.

```
Tarayıcı (Decap, panel.js) ──HttpOnly çerez + CSRF──▶ /cms-api/index.php (Hostinger, PHP)
                                                        │  oturum, rol, yol izin listesi,
                                                        │  şema doğrulama, çakışma denetimi
                                                        ▼
                                      GitHub App (kısa süreli kurulum anahtarı, yalnızca bu depo)
                                                        │  tek commit (Git Data API, force yok)
                                                        ▼
                                      GitHub Actions: derle (secret yok) → yayinla (FTP yalnızca burada)
                                                        ▼
                                                 Hostinger public_html
```

## Yerel kullanım (gerçek GitHub/Hostinger kullanılmaz)

```bash
pnpm install
pnpm cms:yerel          # ilk çalıştırmada test ortamını kurar
```

| Adres | Ne |
|---|---|
| http://127.0.0.1:8090/admin/ | Panel + içerik API'si (PHP yerleşik sunucusu) |
| http://127.0.0.1:8092 | GitHub API **benzetimi** (yerel git deposu `.yerel-test/depo.git`) |
| http://127.0.0.1:3000 | Site (`SITE_PORT` ile değiştirilebilir) |

Test hesapları (`MusteriTest`, `GelistiriciTest`): `.yerel-test/test-kullanicilari.txt` (yalnızca bu bilgisayar).
Panelde kaydedilen değişiklik yerel depoya commit edilir; benzetilen yayın içerik
doğrulamasından geçerse `content/` ve `public/uploads/` bu klasöre eşitlenir.
Geliştirici kod değişikliğini yerel depoya göndermek için: `node scripts/yerel-gelistirici-commit.mjs "mesaj"`.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `pnpm cms:yerel` | Yerel panel + API + GitHub benzetimi + site |
| `pnpm cms:yerel-kurulum` | Yerel test ortamını kurar (`--sifirla` ile sıfırdan) |
| `pnpm cms:sema` | `config.yml` → `public/cms-api/_lib/sema.json` (sunucu doğrulama şeması) |
| `pnpm cms:kullanici <komut>` | Panel hesapları: `ekle`, `sifre`, `kapat`, `ac`, `oturumlari-kapat`, `sil`, `liste` |
| `pnpm php:lint` | PHP sözdizimi denetimi |
| `pnpm icerik:dogrula` | İçerik + güvenlik kuralları + şemanın güncelliği |
| `pnpm build` | Doğrula → derle → yayın denetimi |

`config.yml` değişirse **mutlaka** `pnpm cms:sema` çalıştırılmalıdır; şema güncel değilse
doğrulama ve yayın durur.

## Dosyalar

| Dosya | Görev |
|---|---|
| `public/admin/config.yml` | Panel alanları (`backend: proxy`, `publish_mode: simple`) |
| `public/admin/panel.js` | Giriş ekranı, API bağlantısı (CSRF, taban sürüm), yeniden giriş, hesap menüsü ve Hesap Ayarları, yayın durumu, panel içi korumalar |
| `public/cms-api/index.php` | API'nin tek giriş noktası |
| `public/cms-api/_lib/Oturum.php` | Kullanıcılar, şifre, oturum, CSRF, hız sınırı, roller |
| `public/cms-api/_lib/Kurallar.php` | Yol izin listesi, şema doğrulama, görsel denetimi |
| `public/cms-api/_lib/Depo.php` | İçerik işlemleri, çakışma denetimi, atomik commit (Decap'ten bağımsız) |
| `public/cms-api/_lib/DecapAdaptor.php` | Decap proxy protokolü → Depo |
| `public/cms-api/_lib/GitHub.php` | GitHub App istemcisi (yalnızca sabit uç noktalar) |
| `public/cms-api/_lib/sema.json` | Otomatik üretilen şema |
| `cms-api-config.example.php` | Sunucu ayar örneği (gerçeği public_html dışında) |
| `scripts/panel-kullanici.php` | Hesap yönetimi (yalnızca komut satırı) |
| `scripts/yerel-*` | Yalnızca yerel test ortamı (üretimde kullanılmaz) |

## Yayınlama ve taslak

- **Kaydet ve yayınla**: içerik doğrulanır, GitHub'a tek commit olarak kaydedilir, site otomatik derlenir.
  Sol altta durum görünür: *Kaydedildi (GitHub'a) → Site yayınlanıyor → Canlı sitede yayında*
  ya da *Kaydedildi ancak yayınlanamadı — canlı site önceki hâliyle çalışıyor*.
- **Taslak**: makalede *Sitede yayında* anahtarı kapatılarak kaydedilir; dosya saklanır, sitede görünmez.
- **Önizle**: düzenleyicinin sağındaki önizleme (göz simgesi).
- Onay akışı (editorial workflow) v2'de **yoktur** (bkz. VERSION.md).
- **Tarayıcı yedeği:** kaydedilmemiş değişiklik tarayıcıda saklanır; içerik yeniden açılınca
  "kaldığınız yerden devam" sorulur. Yedek, hazırlandığı sürümle birlikte tutulur: bu arada içerik
  başkası tarafından değiştirildiyse panel uyarır ve kayıt reddedilir (başkasının değişikliği ezilmez).

## Canlıya geçiş adımları

> **GitHub Free ile çalışır (depo public; özel depoda da çalışır).** GitHub belgelerine göre özel depolarda Environments
> (ortam secret'ları, deployment branch kuralları), branch protection ve rulesets ücretli plan
> gerektirir; bu kurulum **hiçbirine bağlı değildir**. Public depoda rulesets ücretsizdir: `main` için
> force push ve silme yasağı önerilir (panel App'inin normal commit'lerini etkilemez). Yerine: depo düzeyinde secret'lar,
> iş akışında `main` dalı koşulu, sabit kodlu yol izin listesi ve canlı sürüm işareti kullanılır.

### 1. GitHub
1. Depo **public**'tir; kodu herkes okuyabilir ama **yazma yetkisi yalnızca geliştiricilerdedir**
   (müşterinin GitHub hesabı yoktur). Depoya hiçbir gizli bilgi, gerçek kullanıcı adı, test hesabı
   veya özel anahtar girmez (`.gitignore`); gerçek değerler yalnızca sunucuda ve GitHub secret'larındadır.
   Public depoda Actions günlükleri ve artifact'ler de herkese açıktır; secret'lar günlükte maskelenir.
2. **GitHub App** oluşturun (Settings → Developer settings → GitHub Apps → New):
   - Webhook: kapalı. Callback adresi gerekmez.
   - Repository permissions: **Contents: Read and write**, **Actions: Read-only**, Metadata: Read-only (zorunlu).
     Başka hiçbir izin verilmez (**Workflows, Administration, Secrets, Pull requests yok**).
   - "Where can this app be installed": Only on this account.
3. App'i **yalnızca bu depoya** kurun (Only select repositories). Kurulum adresindeki sayı = `kurulum_id`.
4. App sayfasından **private key** üretin (.pem); bilgisayarda bırakmadan doğrudan sunucuya yükleyin.
5. **Secret gerekmez.** Yayın FTP ile değil, sunucunun derlemeyi çekmesiyle yapılır (bkz. Hostinger 2a).
   Hostinger bazı bulut IP aralıklarından (GitHub Actions) gelen FTP/SSH bağlantılarını engellediği için
   FTP yöntemi kaldırıldı; `FTP_*` secret'ları tanımlanmaz.
6. Aynı sayfada **Variables** → `YONETICILER` = geliştiricilerin GitHub kullanıcı adları
   (App'in bot kullanıcısı **eklenmez**; o yalnızca içerik değiştirebilir).
7. Settings → Actions → General → Workflow permissions: **Read repository contents**;
   "Allow GitHub Actions to create and approve pull requests" kapalı.
8. Eski OAuth App (GitHub ile giriş) varsa silinir; `cms-auth-config.php` sunucudan kaldırılır.

Ücretli özellikler yerine kullanılan korumalar:
| Ücretli özellik | Ücretsiz karşılığı |
|---|---|
| Environment secret'ları + deployment branch | FTP secret'ları yalnızca `yayinla` işinde; iş yalnızca `main`'de çalışır; o iş depo kodu çalıştırmaz. Secret'lar depo düzeyinde olduğundan iş akışı dosyasını değiştirebilen herkes (yalnızca geliştiriciler) onlara erişebilir — bu yüzden depo erişimi yalnızca geliştiricilerde olmalı. |
| Branch protection (force push yasağı) | Panel API'si hiçbir zaman zorlama yapmaz (`force: false`). Geliştiriciler `main`'e force push yapmamalıdır; yapılırsa yayın "geçmiş uyuşmuyor" diyerek durur. |
| Rulesets (yol kısıtlama) | API'de sabit kodlu yol izin listesi + App'te Workflows yetkisi yok + iş akışındaki kapsam denetimi (`YONETICILER`). |

### 2. Hostinger
1. hPanel → PHP sürümü: **8.4** önerilir (php.net: güvenlik desteği 31.12.2028'e kadar; 8.4 ile gerçek
   test yapıldı). Yoksa 8.3 (güvenlik desteği 31.12.2027). **8.1 kullanılmamalı** (31.12.2025'te
   destek bitti), 8.2'nin desteği 31.12.2026'da bitiyor. Eklentiler: `curl`, `openssl`, `gd`, `mbstring`, `fileinfo`.
2. `public_html`'in **bir üst klasörüne** (Dosya Yöneticisi veya SSH):
   - `cms-api-config.php` (örnekten doldurulur; `izinli_kokenler`e www'li ve www'siz alan adı)
   - `github-app.pem` (izin 600)
   - `cms-api-veri/` klasörü (izin 700)
   - `panel-kullanici.php` (hesap yönetimi için; web'e yüklenmez)
2a. **Yayın çekme betiği:** `yayin-cek.php` aynı üst klasöre (600). hPanel → Gelişmiş → Cron İşleri →
   her dakika: `/opt/alt/php83/usr/bin/php /home/<hesap>/domains/<alan-adi>/yayin-cek.php >/dev/null 2>&1`.
   Betik "Hostinger'a yükle" işi süren başarılı `main` derlemesini GitHub App ile (contents:read +
   actions:read) HTTPS üzerinden indirir, doğrular, yerleştirir ve sonucu `public_html/surum.json`'a yazar;
   Actions işi bu dosyayı bekler. Günlük: `cms-api-veri/yayin/gunluk.log`. Elle deneme: `--kuru`.
3. SSH ile müşteri hesabını oluşturma — bkz. **Panel hesapları** bölümü (şifre kurulum anında üretilir).
4. HTTPS zorunlu (çerez `__Host-` önekli ve Secure).
5. FTP hesabı yalnızca `public_html`'i görsün (ayar dosyası ve anahtar FTP ile erişilemesin).
6. FTPS: hPanel'deki FTP sunucu adının sertifikası geçerli olmalıdır; ilk yayında "Canlıdaki
   sürümle karşılaştır" adımı sertifika hatası verirse sunucu adını düzeltin (doğrulama kapatılmaz).

### Panel hesapları (kullanıcı adı + şifre)
- Herkese açık kayıt yoktur. Hesapları yalnızca geliştirici, sunucuda SSH ile `panel-kullanici.php`
  aracını çalıştırarak yönetir. Kullanıcılar `cms-api-veri/kullanicilar.json` dosyasındadır
  (public_html dışında, izin 600); şifreler yalnızca `password_hash` (bcrypt) özeti olarak saklanır.
- Kullanıcı adı: 3–32 karakter, İngilizce harf, rakam ve `. _ -`; **büyük/küçük harfe duyarsız
  benzersiz** (`OrnekKullanici` ile `ornekkullanici` aynı hesaptır, ikisi birden açılamaz).
- Her hesabın kullanıcı adından bağımsız, hiç değişmeyen bir dahili kimliği (`id`) vardır.
  Oturum ve yetki bu kimliğe bağlıdır; kullanıcı adı değişince rol ve yetkiler aynen kalır.

**Canlı kurulumda müşteri hesabı** (SSH terminalinde, `public_html`'in üst klasöründe):

```bash
cd <üst-klasör>     # public_html'in bir üst klasörü (Hostinger: genellikle ~/domains/<alan-adı>)
php panel-kullanici.php --ayar=./cms-api-config.php ekle <kullanici_adi> "<Ad Soyad>" musteri --sifre-uret
```

- `--sifre-uret` kriptografik olarak güvenli (PHP `random_int`, CSPRNG) **24 karakterlik** bir şifre
  üretir (büyük/küçük harf, rakam, simge; karışabilen 0/O, 1/l/I yok) ve onu **yalnızca bir kez,
  doğrudan terminale** yazar. Şifre dosyaya, günlüğe veya komut geçmişine yazılmaz; çıktı bir
  dosyaya yönlendirilse bile şifre oraya gitmez. Terminal yoksa komut hiçbir şey yapmadan durur.
- Şifreyi müşteriye güvenli bir kanalla iletin (ör. telefonda okuyun); e-posta/mesaja yazmayın,
  bir yere kaydetmeyin. Ardından terminali temizleyin: `clear`.
- Gerçek müşteri şifresi depoda, dokümantasyonda veya yerel test ortamında **bulunmaz**; yalnızca
  canlı kurulum anında üretilir. Yerelde ayrı test hesapları (`MusteriTest`, `GelistiriciTest`) kullanılır.

**Diğer komutlar** (hepsi `--ayar=…` ile):

| Komut | Ne yapar |
|---|---|
| `sifre <kullanıcı_adı> --sifre-uret` | Şifre unutuldu: yeni güvenli şifre üretir ve bir kez gösterir; tüm oturumlar kapanır, hatalı giriş kilidi kalkar (`--sifre-uret` olmadan şifre gizli sorulur) |
| `oturumlari-kapat <kullanıcı_adı>` | Tüm açık oturumları kapatır |
| `kapat` / `ac <kullanıcı_adı>` | Hesabı devre dışı bırakır / yeniden açar |
| `sil <kullanıcı_adı>` | Hesabı siler |
| `liste` | Kullanıcı adı, rol, durum, kimlik, ad soyad (şifre özeti gösterilmez) |

**Müşterinin kendi hesap ayarları** (panelin sağ üstündeki kullanıcı adı / profil menüsü →
**Hesap Ayarları**; menüde ayrıca **Çıkış Yap**):
- Ad soyad, kullanıcı adı ve şifre birbirinden bağımsız değiştirilir. Kullanıcı adı ve şifre
  değişikliği **mevcut şifreyi** ister; şifre ekranında göster/gizle ve güvenlik gereksinimleri
  (en az 12 karakter, en az 6 farklı karakter, kullanıcı adını içermez, mevcut şifreden farklı)
  canlı gösterilir.
- Kullanıcı adı veya şifre değişince **tüm oturumlar (diğer cihazlar dahil) kapanır**; panel, ekrandaki
  düzenleme kaybolmadan aynı sayfada yeni bilgilerle yeniden giriş ister.
- Sunucu yalnızca oturumdaki kullanıcının kendi hesabını değiştirir; istekte rol, kimlik veya başka
  hesap alanı bulunursa istek reddedilir (403) ve güvenlik günlüğüne yazılır.
- Hesap dosyası tek kilit altında güncellenir; aynı anda yapılan değişikliklerde veri kaybolmaz,
  bu arada başka oturumdan şifre/kullanıcı adı değiştiyse ikinci işlem reddedilir.
- Yanlış mevcut şifre denemeleri giriş hız sınırına sayılır (kullanıcı adı: 5 / 15 dk, IP: 20 / 15 dk).

### 3. Yayın sırası, yarıda kalan yükleme ve geri alma
- Aynı anda tek yayın çalışır (`concurrency: yayin`); sırada bekleyen eski yayın, daha yenisi
  gelince iptal edilir (panel bunu "daha yeni bir kayıtla birlikte yayınlanıyor" diye gösterir).
- `public_html/.yayin-surumu` son **eksiksiz** yüklemenin commit'ini tutar (web'den okunamaz).
  Daha eski bir derleme (ör. eski çalışmanın "Re-run" edilmesi) bunun üzerine yüklenmez.
- Yükleme başarısızsa bir kez otomatik yeniden denenir. Yine başarısızsa panel
  "yükleme tamamlanamadı; site kısmen güncellenmiş olabilir" gösterir. Yapılacaklar:
  1. **Tamamla:** Actions → ilgili çalışma → **Re-run failed jobs** (sunucu aynı derlemeyi yeniden çeker; artifact 3 gün saklanır).
     Sunucuda yarıda kalan yerleştirme, sonraki cron çalışmasında kendiliğinden tamamlanır.
  2. **Geri al:** Actions → Siteyi yayınla → **Run workflow** → `geri_al` = önceki sağlam commit
     (canlıdaki işaret dosyası veya son başarılı çalışmanın commit'i). Bu commit derlenip yüklenir.
  3. Geri almadan sonra `main` hâlâ sorunlu commit'i içerir; bir sonraki panel kaydı onu yeniden
     yayınlar. Geliştirici `git revert` ile `main`'i düzeltmelidir.

### 4. Yayından sonra doğrulama
- `/admin/` → giriş; yanlış şifre; bir makaleyi kaydet → GitHub'da `<app>[bot]` commit'i → Actions'ta iki iş → canlı.
- `https://<alan>/cms-api/_lib/Oturum.php`, `/cms-api/_lib/sema.json`, `/cms-api-config.php`, `/.yayin-surumu` → 403/404.
- Actions günlüğünde "Derle ve doğrula" işinde FTP secret'ı kullanılmadığını kontrol edin.
- App ile `.github/workflows/` altına yazma denemesinin GitHub tarafından reddedildiğini bir kez doğrulayın
  (GitHub belgeleri bunu açıkça yazmıyor; panel API'si bu yola zaten hiç yazmaz).
