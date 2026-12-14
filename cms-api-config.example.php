<?php
/**
 * Yönetim paneli API ayarları — ÖRNEK. Gerçek dosya: cms-api-config.php
 *
 * Hostinger'da bu dosya public_html'in BİR ÜST klasörüne konur (web'den erişilemez):
 *   /home/<hesap>/domains/<alan-adi>/cms-api-config.php     ← bu dosya
 *   /home/<hesap>/domains/<alan-adi>/cms-api-veri/          ← veri klasörü (700)
 *   /home/<hesap>/domains/<alan-adi>/github-app.pem         ← GitHub App özel anahtarı (600)
 *   /home/<hesap>/domains/<alan-adi>/public_html/           ← site
 *
 * Gerçek değerler bu depoya EKLENMEZ (.gitignore).
 */
return [
    // Kullanıcılar, oturumlar, hız sınırı sayaçları, önbellek ve günlükler (public_html DIŞINDA).
    'veri_klasoru' => __DIR__ . '/cms-api-veri',

    // Panelin açıldığı adresler (Origin denetimi). www'li ve www'siz ikisi de yazılmalı.
    'izinli_kokenler' => ['https://ornek-alanadi.com', 'https://www.ornek-alanadi.com'],

    // Üretimde true kalmalı (HTTPS + __Host- çerezi). Yalnızca yerel test (http) için false.
    'guvenli_cerez' => true,

    'oturum' => [
        'bosta_dakika' => 30, // işlem yapılmazsa oturum kapanır
        'en_uzun_saat' => 8,  // her durumda bu süre sonunda yeniden giriş istenir
    ],

    'github' => [
        'app_id' => '123456',                         // GitHub App → General → App ID
        'kurulum_id' => '12345678',                   // Installation ID (kurulum adresindeki sayı)
        'ozel_anahtar_dosyasi' => __DIR__ . '/github-app.pem',
        'sahip' => 'kullanici-veya-kurulus',
        'depo' => 'depo-adi',
        'dal' => 'main',
        // 'api' => 'https://api.github.com',       // değiştirmeyin
    ],
];
