/*
 * ARGE TEKNOMÜŞAVİR — Yönetim paneli başlatıcısı
 *
 * - Giriş: kullanıcı adı + şifre (GitHub hesabı gerekmez). Decap'in "proxy" arka ucu sitenin
 *   kendi sunucusundaki içerik API'sine bağlanır (public/cms-api). API, içerikleri bir
 *   GitHub App ile depoya commit eder; tarayıcıda hiçbir GitHub anahtarı bulunmaz.
 * - Yerelde de aynı akış kullanılır (pnpm cms:yerel → PHP + GitHub benzetimi).
 *
 * Bu dosyadaki ek özellikler (hepsi Decap'in genel eklenti arayüzleriyle):
 *   1. Türkçe ifadeler (registerLocale)
 *   2. Medya ve kategori korumaları (arka uç sarmalayıcısı + preSave olayı)
 *   3. Kolay düzenleme alanları (registerWidget): etiket kutuları, sayfa seçimli
 *      bağlantı, vurgulu başlık, biçim araç çubuklu metin, görselli ikon seçici,
 *      kategori kimliği
 *   4. Site görünümüne yakın önizlemeler (registerPreviewTemplate)
 * Not: Decap paketinin kendisinde yapılan küçük düzeltmeler scripts/decap-yamalar.mjs'tedir.
 */
(function () {
  "use strict";

  var h = window.h;
  var createClass = window.createClass;

  /* ═══════════════════════════════════════════════════════════════════════
     0. ORTAK YARDIMCILAR
  ═══════════════════════════════════════════════════════════════════════ */

  // Site, doğrulayıcı ve config.yml ile aynı kural: site içi "/", güvenli dış adresler.
  var GUVENLI_ADRES = /^(\/(?![/\\])|#|https?:\/\/|mailto:|tel:)/i;
  var GORSEL_UZANTILARI = ["jpg", "jpeg", "png", "webp", "gif", "avif"];
  var EN_BUYUK_GORSEL = 5 * 1024 * 1024;
  var ICERIK_KLASORLERI = ["content/makaleler", "content/sayfalar", "content/ayarlar"];

  function uzanti(ad) {
    var m = String(ad || "").toLowerCase().match(/\.([a-z0-9]+)$/);
    return m ? m[1] : "";
  }
  function dosyaAdi(yol) {
    return String(yol || "").split("/").pop();
  }
  function sistemDosyasiMi(yol) {
    var ad = dosyaAdi(yol);
    return ad.charAt(0) === "." || GORSEL_UZANTILARI.indexOf(uzanti(ad)) === -1;
  }
  function trKucuk(s) {
    return String(s || "").toLocaleLowerCase("tr");
  }
  function jsOlarak(deger) {
    return deger && typeof deger.toJS === "function" ? deger.toJS() : deger;
  }

  /* Kullanıcıya gösterilecek hata: Decap mesajı "Kaydedilemedi: <metin>" biçiminde gösterir.
     Bu yüzden metnin başındaki "Kaydedilmedi:" / "Kaydedilemedi:" öneki atılır ve Decap'in
     eklediği "Error:" öneki çıkmaz (tek, temiz bir Türkçe mesaj). */
  function kullaniciHatasi(metin) {
    metin = String(metin || "").replace(/^\s*(Error:\s*)?Kaydedil(?:e)?medi\s*[:,]\s*/i, "");
    metin = metin.charAt(0).toLocaleUpperCase("tr-TR") + metin.slice(1);
    var e = new Error(metin);
    e.toString = function () {
      return metin;
    };
    return e;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     1. TÜRKÇE İFADELER
     Decap'in Türkçe dil dosyasındaki eksik/teknik ifadeler müşterinin
     anlayacağı biçimde yeniden yazılır. "Yayımla" fiili tutarlı kullanılır.
     Başarı mesajları gerçek durumu söyler: canlıda içerik önce GitHub'a
     kaydedilir, site ancak otomatik yayın (birkaç dakika) bitince güncellenir.
  ═══════════════════════════════════════════════════════════════════════ */

  function birlestir(hedef, kaynak) {
    Object.keys(kaynak).forEach(function (k) {
      if (kaynak[k] && typeof kaynak[k] === "object" && !Array.isArray(kaynak[k])) {
        hedef[k] = birlestir(hedef[k] && typeof hedef[k] === "object" ? hedef[k] : {}, kaynak[k]);
      } else {
        hedef[k] = kaynak[k];
      }
    });
    return hedef;
  }

  var ORTAK_IFADELER = {
    app: {
      header: { content: "İçerikler", workflow: "Onay Akışı", media: "Medya", quickAdd: "Yeni ekle" },
      app: { waitingBackend: "Bağlanılıyor...", loadingConfig: "Panel yükleniyor..." },
    },
    collection: {
      sidebar: { collections: "Bölümler", allCollections: "Tüm bölümler", searchAll: "Tümünde ara", searchIn: "İçinde ara" },
      collectionTop: {
        sortBy: "Sırala",
        viewAs: "Görünüm",
        newButton: "＋ Yeni %{collectionLabel}",
        newButtonAriaLabel: "Yeni %{collectionLabel} oluştur",
        ascending: "Artan",
        descending: "Azalan",
        filterBy: "Filtrele",
        groupBy: "Grupla",
        viewAsList: "Liste görünümü",
        viewAsGrid: "Kart görünümü",
        searchResults: '"%{searchTerm}" için sonuçlar',
        searchResultsInCollection: '%{collection} içinde "%{searchTerm}" için sonuçlar',
      },
      entries: {
        loadingEntries: "İçerikler yükleniyor...",
        cachingEntries: "İçerikler hazırlanıyor...",
        longerLoading: "Bu işlem birkaç dakika sürebilir",
        noEntries: "Henüz içerik yok",
        unpublishedHeader: "Yayımlanmamış içerikler",
      },
      groups: { other: "Diğer", negateLabel: "%{label} dışındakiler" },
      defaultFields: { author: { label: "Yazar" }, updatedOn: { label: "Güncellenme tarihi" } },
    },
    editor: {
      editorControl: { field: { optional: "isteğe bağlı", widgetLabel: "%{widgetLabel} alanı" } },
      editorControlPane: {
        widget: {
          required: "%{fieldLabel} alanı boş bırakılamaz.",
          // config.yml'deki her kural kendi anlaşılır mesajını içerir (ör. "Geçerli bir e-posta adresi girin.")
          regexPattern: "%{pattern}",
          processing: "%{fieldLabel} hazırlanıyor...",
          range: "%{fieldLabel} %{minValue} ile %{maxValue} arasında olmalıdır.",
          min: "%{fieldLabel} en az %{minValue} olmalıdır.",
          max: "%{fieldLabel} en fazla %{maxValue} olabilir.",
          rangeCount: "%{fieldLabel}: %{minCount} ile %{maxCount} arasında öğe olmalıdır.",
          rangeCountExact: "%{fieldLabel}: tam %{count} öğe olmalıdır.",
          rangeMin: "%{fieldLabel}: en az %{minCount} öğe olmalıdır.",
          rangeMax: "%{fieldLabel}: en fazla %{maxCount} öğe olabilir.",
          invalidPath: "'%{path}' geçerli bir adres değil.",
          pathExists: "'%{path}' adresi zaten kullanılıyor.",
        },
      },
      editor: {
        onLeavePage: "Kaydedilmemiş değişiklikler var. Sayfadan çıkarsanız bu değişiklikler kaybolur. Çıkmak istiyor musunuz?",
        onUpdatingWithUnsavedChanges: "Kaydedilmemiş değişiklikler var. Lütfen önce kaydedin.",
        onPublishingNotReady: 'Yayımlamadan önce içeriğin durumunu "Yayına hazır" yapın.',
        onPublishingWithUnsavedChanges: "Kaydedilmemiş değişiklikler var. Lütfen yayımlamadan önce kaydedin.",
        onPublishing: "Bu içerik yayımlansın mı? Canlı site birkaç dakika içinde güncellenir.",
        onUnpublishing: "Bu içerik yayından kaldırılsın mı?",
        onDeleteWithUnsavedChanges: "Bu içerik ve kaydedilmemiş değişiklikleriniz silinecek. Emin misiniz?",
        onDeletePublishedEntry: "Bu içerik kalıcı olarak silinecek. Emin misiniz?\n\nİçerikteki görseller silinmez; medya kütüphanesinde kalır.",
        onDeleteUnpublishedChangesWithUnsavedChanges:
          "Bu içeriğin yayımlanmamış tüm değişiklikleri ve kaydedilmemiş değişiklikleriniz silinecek. Emin misiniz?",
        onDeleteUnpublishedChanges: "Bu içeriğin yayımlanmamış tüm değişiklikleri silinecek. Emin misiniz?",
        loadingEntry: "İçerik yükleniyor...",
        confirmLoadBackup: "Bu içerik için tarayıcıda kaydedilmemiş bir taslak bulundu. Kaldığınız yerden devam etmek ister misiniz?",
      },
      editorInterface: {
        toggleI18n: "Dilleri göster/gizle",
        togglePreview: "Önizlemeyi göster/gizle",
        toggleScrollSync: "Önizlemeyi birlikte kaydır",
        toggleNotes: "Notları göster/gizle",
      },
      editorToolbar: {
        unpublish: "Yayından kaldır",
        duplicate: "Kopyasını oluştur",
        unpublishing: "Yayından kaldırılıyor...",
        deleteUnpublishedChanges: "Yayımlanmamış değişiklikleri sil",
        deleteUnpublishedEntry: "Yayımlanmamış içeriği sil",
        deletePublishedEntry: "İçeriği sil",
        deleteEntry: "İçeriği sil",
        saving: "Kaydediliyor...",
        save: "Kaydet",
        deleting: "Siliniyor...",
        updating: "Güncelleniyor...",
        status: "Durum: %{status}",
        backCollection: "%{collectionLabel} / Düzenleniyor",
        unsavedChanges: "Kaydedilmemiş değişiklikler",
        changesSaved: "Değişiklikler kaydedildi",
        draft: "Taslak",
        inReview: "İncelemede",
        ready: "Yayına hazır",
        statusInfoTooltipDraft: 'İçerik taslak. Bitirdiğinizde durumu "İncelemede" yapın.',
        statusInfoTooltipInReview: "İçerik incelemede. Bu sırada değişiklik yapmaya devam edebilirsiniz.",
        // Önizleme bağlantıları kapalıdır (show_preview_links: false); yine de görünürse anlamlı olsun.
        deployPreviewPendingButtonLabel: "Önizleme hazırlanıyor",
        deployPreviewButtonLabel: "Önizlemeyi aç",
        deployButtonLabel: "Sitede görüntüle",
      },
      editorWidgets: {
        markdown: {
          bold: "Kalın",
          italic: "İtalik",
          code: "Kod",
          link: "Bağlantı",
          linkPrompt: "Bağlantı adresini girin (ör. https://... veya /iletisim)",
          headings: "Başlık",
          quote: "Alıntı",
          bulletedList: "Madde işaretli liste",
          numberedList: "Numaralı liste",
          addComponent: "Bileşen ekle",
          richText: "Görsel düzenleyici",
          markdown: "Kod görünümü",
          strikethrough: "Üstü çizili",
          toggleMode: { rich: "Görsel düzenleyiciye geç", markdown: "Kod görünümüne geç" },
        },
        image: {
          choose: "Görsel seç",
          chooseMultiple: "Görselleri seç",
          chooseUrl: "Adresten ekle",
          replaceUrl: "Adresle değiştir",
          promptUrl: "Görselin adresini girin",
          chooseDifferent: "Başka görsel seç",
          addMore: "Görsel ekle",
          remove: "Görseli kaldır",
          removeAll: "Tüm görselleri kaldır",
        },
        file: {
          choose: "Dosya seç",
          chooseMultiple: "Dosyaları seç",
          chooseUrl: "Adresten ekle",
          replaceUrl: "Adresle değiştir",
          promptUrl: "Dosyanın adresini girin",
          chooseDifferent: "Başka dosya seç",
          addMore: "Dosya ekle",
          remove: "Dosyayı kaldır",
          removeAll: "Tüm dosyaları kaldır",
        },
        datetime: { now: "Bugün", clear: "Temizle", setToNow: "Bugünün tarihi" },
        list: { add: "%{item} ekle", addType: "%{item} ekle" },
        object: { expand: "Genişlet", collapse: "Daralt" },
        unknownControl: { noControl: "'%{widget}' alanı için düzenleyici bulunamadı." },
        unknownPreview: { noPreview: "'%{widget}' alanı için önizleme yok." },
      },
      editorNotesPane: {
        title: "Notlar",
        emptyState: "Henüz not yok.",
        addNote: "Not ekle",
        addPlaceholder: "Not yazın...",
        editPlaceholder: "Notu düzenleyin...",
        save: "Kaydet",
        cancel: "Vazgeç",
        edit: "Düzenle",
        delete: "Sil",
        resolve: "Çözüldü",
        unresolve: "Yeniden aç",
        confirmDelete: "Bu not silinsin mi?",
        shortcut: "İpucu: Ctrl+Enter ile hızlıca ekleyebilirsiniz",
      },
    },
    mediaLibrary: {
      mediaLibraryCard: {
        draft: "Taslak",
        copy: "Kopyala",
        copyUrl: "Kopyala",
        copyPath: "Kopyala",
        copyName: "Kopyala",
        copied: "Kopyalandı",
      },
      mediaLibrary: {
        onDelete:
          "Seçili görsel kalıcı olarak silinsin mi?\n\nBu işlem geri alınamaz.",
        fileTooLarge: "Dosya çok büyük. En fazla %{size} KB yüklenebilir.",
      },
      mediaLibraryModal: {
        loading: "Yükleniyor...",
        noResults: "Sonuç bulunamadı.",
        noAssetsFound: "Henüz dosya yok.",
        noImagesFound: "Henüz görsel yok.",
        private: "Özel ",
        images: "Görseller",
        mediaAssets: "Medya",
        search: "Ara...",
        uploading: "Yükleniyor...",
        upload: "Görsel yükle",
        download: "İndir",
        deleting: "Siliniyor...",
        deleteSelected: "Seçileni sil",
        chooseSelected: "Seçileni kullan",
        close: "Kapat",
      },
    },
    ui: {
      default: { goBackToSite: "Siteye dön" },
      errorBoundary: {
        title: "Bir hata oluştu",
        details: "Panelde beklenmeyen bir hata oluştu. Lütfen sayfayı yenileyin; sorun sürerse ",
        reportIt: "site yöneticisine bildirin.",
        detailsHeading: "Ayrıntılar",
        privacyWarning: "",
        recoveredEntry: {
          heading: "Kurtarılan içerik",
          warning: "Sayfadan çıkmadan önce bu metni bir yere kopyalayın!",
          copyButtonLabel: "Panoya kopyala",
        },
      },
      settingsDropdown: { logOut: "Çıkış Yap", account: "Hesap menüsü" },
      toast: {
        onFailToLoadEntries: "İçerikler yüklenemedi: %{details}",
        onFailToLoadDeployPreview: "Önizleme yüklenemedi: %{details}",
        onFailToPersist: "Kaydedilemedi: %{details}",
        onFailToDelete: "Silinemedi: %{details}",
        onFailToUpdateStatus: "Durum güncellenemedi: %{details}",
        missingRequiredField: "Doldurulması gereken alanlar var. Kırmızı ile işaretli alanları tamamlayıp tekrar deneyin.",
        argeAlanHatasi: "Bazı alanlarda hata var. Kırmızı ile işaretli alanları düzeltip tekrar deneyin. Değişiklikler kaydedilmedi.",
        entryUpdated: "İçeriğin durumu güncellendi.",
        onFailToPublishEntry: "Yayımlanamadı: %{details}",
        onFailToUnpublishEntry: "Yayından kaldırılamadı: %{details}",
        onDeleteUnpublishedChanges: "Yayımlanmamış değişiklikler silindi.",
        onFailToAuth: "%{details}",
        onLoggedOut: "Oturumunuz kapandı. Lütfen tekrar giriş yapın.",
        onBackendDown: "GitHub hizmetinde geçici bir sorun var. Ayrıntılar: %{details}",
      },
    },
    workflow: {
      workflow: {
        loading: "Onay akışı yükleniyor",
        workflowHeading: "Onay Akışı",
        newPost: "Yeni içerik",
        description: "%{smart_count} içerik incelemede, %{readyCount} içerik yayına hazır.",
        dateFormat: "D MMMM",
      },
      workflowCard: {
        lastChange: "%{date} · %{author}",
        lastChangeNoAuthor: "%{date}",
        lastChangeNoDate: "%{author}",
        deleteChanges: "Değişiklikleri sil",
        deleteNewEntry: "Yeni içeriği sil",
        publishChanges: "Değişiklikleri yayımla",
        publishNewEntry: "Yeni içeriği yayımla",
      },
      workflowList: {
        onDeleteEntry: "Bu içerik silinsin mi?",
        onPublishingNotReadyEntry: 'Yalnızca "Yayına hazır" durumundaki içerikler yayımlanabilir. Kartı "Yayına hazır" sütununa taşıyın.',
        onPublishEntry: "Bu içerik yayımlansın mı? Canlı site birkaç dakika içinde güncellenir.",
        draftHeader: "Taslaklar",
        inReviewHeader: "İncelemede",
        readyHeader: "Yayına hazır",
        currentEntries: "%{smart_count} içerik",
      },
    },
  };

  // Kaydet = depoya (GitHub) commit + otomatik yayın. "GitHub'a kaydedildi" ile
  // "canlı sitede" ayrı gösterilir (yayın durumu göstergesi, bölüm 6).
  var YAYIN_IFADELERI = {
    editor: {
      editorToolbar: {
        publish: "Kaydet ve yayınla",
        publishing: "Kaydediliyor...",
        published: "Kaydedildi",
        publishNow: "Kaydet ve yayınla",
        publishAndCreateNew: "Kaydet, yayınla ve yeni oluştur",
        publishAndDuplicate: "Kaydet, yayınla ve kopyasını oluştur",
      },
    },
    ui: {
      toast: {
        entrySaved: "Kaydedildi (GitHub'a). Site otomatik olarak güncelleniyor.",
        entryPublished: "Kaydedildi (GitHub'a). Site otomatik olarak güncelleniyor; durumu sol alttaki göstergeden izleyebilirsiniz.",
        entryUnpublished: "İçerik yayından kaldırılacak; canlı site birkaç dakika içinde güncellenir.",
      },
    },
  };

  function dilAyarla(CMS) {
    var tr = birlestir({}, CMS.getLocale("tr") || {});
    birlestir(tr, ORTAK_IFADELER);
    birlestir(tr, YAYIN_IFADELERI);
    CMS.registerLocale("tr", tr);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2. ARKA UÇ KORUMALARI (medya ve içerik bütünlüğü)
     Decap'in kullandığı arka uç ("proxy" → sitenin içerik API'si) sarılır:
       - medya listesinde sistem dosyaları (.htaccess vb.) ve görsel olmayan
         dosyalar gösterilmez,
       - sistem dosyaları ve sitenin temel görselleri silinemez,
       - herhangi bir içerikte kullanılan görsel silinemez,
       - yalnızca izin verilen görsel türleri yüklenebilir.
     Bu panel içi korumadır (kullanıcıya erken ve anlaşılır mesaj için). Asıl güvence
     sunucudaki içerik API'sidir (public/cms-api/_lib/Kurallar.php, Depo.php); son kapı
     yayın doğrulamasıdır (scripts/icerik-dogrula.mjs, .github/workflows/deploy.yml).
  ═══════════════════════════════════════════════════════════════════════ */

  var aktifArkaUc = null;

  function icerikleriOku() {
    if (!aktifArkaUc) return Promise.resolve([]);
    return Promise.all(
      ICERIK_KLASORLERI.map(function (klasor) {
        return Promise.resolve(aktifArkaUc.entriesByFolder(klasor, "json", 1)).catch(function () {
          return [];
        });
      }),
    ).then(function (gruplar) {
      var liste = [];
      gruplar.forEach(function (g) {
        (g || []).forEach(function (k) {
          if (k && k.file && typeof k.data === "string") liste.push({ yol: k.file.path, metin: k.data });
        });
      });
      return liste;
    });
  }

  function icerikAdi(kayit) {
    try {
      var veri = JSON.parse(kayit.metin);
      if (veri && veri.baslik) return "“" + String(veri.baslik).replace(/\[\[|\]\]/g, "") + "”";
    } catch (e) {
      /* yok say */
    }
    var adlar = {
      "content/sayfalar/anasayfa.json": "Ana Sayfa",
      "content/sayfalar/ekip.json": "Ekip Üyeleri",
      "content/ayarlar/genel.json": "Kurumsal Bilgiler",
      "content/ayarlar/seo.json": "SEO Ayarları",
    };
    return adlar[kayit.yol] || kayit.yol.replace(/^content\//, "");
  }

  function genelYol(medyaYolu) {
    // public/uploads/a.png → /uploads/a.png
    return "/" + String(medyaYolu).replace(/^\/?public\//, "");
  }

  /* Görsel silinemiyorsa nedenini (Türkçe), silinebiliyorsa null döndürür.
     Hem silme isteğinde (arka uç koruması) hem de silme onayı sorulmadan önce kullanılır. */
  function gorselSilmeEngeli(y) {
    if (sistemDosyasiMi(y)) return Promise.resolve("“" + dosyaAdi(y) + "” bir sistem dosyasıdır ve silinemez.");
    if (!/^\/?public\/uploads\//.test(y)) {
      return Promise.resolve(
        "“" + dosyaAdi(y) + "” sitenin temel görsellerinden biridir (logo, ekip fotoğrafı vb.) ve panelden silinemez. " +
          "Değiştirmek için ilgili alanda yeni bir görsel seçin.",
      );
    }
    return gorselKullanimi(y).then(function (liste) {
      return liste.length
        ? "“" + dosyaAdi(y) + "” şu içeriklerde kullanılıyor: " + liste.map(icerikAdi).join(", ") +
            ". Önce bu içeriklerden kaldırıp kaydedin, sonra silebilirsiniz."
        : null;
    });
  }

  /* Medya kütüphanesinde salt okunur gösterilen mevcut site görselleri ("/logo.png" gibi kök
     adres). Listeyi sunucu açık izin listesinden verir; bunlar seçilebilir ama silinemez
     (gorselSilmeEngeli + sunucu). Bkz. scripts/decap-yamalar.mjs. */
  window.argeSaltOkunurGorselMi = function (yol) {
    return /^\/[A-Za-z0-9][A-Za-z0-9_-]*\.(png|jpe?g|webp|gif|avif)$/i.test(String(yol || ""));
  };

  /* Decap'teki onay soruları (liste öğesi ve görsel silme) için panel penceresi; true = onaylandı. */
  window.argePanelOnay = function (metin, onayMetni) {
    var parcalar = String(metin || "").split("\n\n");
    return panelPenceresi({
      baslik: parcalar[0],
      metin: parcalar.slice(1).join("\n\n"),
      dugmeler: [
        { metin: "Vazgeç", deger: false },
        { metin: onayMetni || "Tamam", deger: true, birincil: true, tehlikeli: true },
      ],
    }).then(function (s) {
      return s.dugme === true;
    });
  };

  /* Decap'in medya silme onayından önce çağrılır (bkz. scripts/decap-yamalar.mjs).
     Silinemeyecek bir görsel için onay sorulmaz; nedeni açıklanır. true = silme durdurulsun. */
  window.argeMedyaSilmeEngeli = function (dosya) {
    var yol = dosya && dosya.path;
    if (!yol || dosya.draft) return Promise.resolve(false);
    return gorselSilmeEngeli(yol).then(
      function (engel) {
        if (!engel) return false;
        return panelPenceresi({ baslik: "Görsel silinemez", metin: engel, dugmeler: [{ metin: "Tamam", deger: true, birincil: true }] }).then(function () {
          return true;
        });
      },
      function () {
        return false; // denetlenemezse silme isteğindeki koruma yine çalışır
      },
    );
  };

  function gorselKullanimi(medyaYolu) {
    var aranan = JSON.stringify(genelYol(medyaYolu));
    return icerikleriOku().then(function (liste) {
      return liste.filter(function (k) {
        return k.metin.indexOf(aranan) !== -1;
      });
    });
  }

  // Adın herhangi bir yerinde çalıştırılabilir uzantı (ör. "resim.php.png") olan dosyalar reddedilir.
  var TEHLIKELI_AD = /\.(php\d?|phtml|phar|pl|py|cgi|sh|html?|svgz?|js|mjs|htaccess|exe|asp|aspx|jsp)(\.|$)/i;

  /* Dosyanın ilk baytları gerçekten bir görsele mi ait? (Uzantısı değiştirilmiş dosyaları yakalar.) */
  function gorselImzasi(bayt) {
    var b = bayt;
    var ascii = function (bas, bit) {
      return String.fromCharCode.apply(null, Array.prototype.slice.call(b, bas, bit));
    };
    if (b.length >= 8 && b[0] === 0x89 && ascii(1, 4) === "PNG") return "png";
    if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
    if (b.length >= 6 && /^GIF8[79]a$/.test(ascii(0, 6))) return "gif";
    if (b.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
    if (b.length >= 12 && ascii(4, 8) === "ftyp" && /^avi[fs]$/.test(ascii(8, 12))) return "avif";
    return null;
  }

  function gorselYuklemesiniDenetle(yol, boyut) {
    var ad = dosyaAdi(yol);
    if (ad.charAt(0) === ".") throw kullaniciHatasi("Nokta ile başlayan dosya adları yüklenemez.");
    if (GORSEL_UZANTILARI.indexOf(uzanti(ad)) === -1 || TEHLIKELI_AD.test(ad)) {
      throw kullaniciHatasi(
        "“" + ad + "” yüklenemedi. Yalnızca görsel dosyaları yüklenebilir: JPG, PNG, WebP, GIF veya AVIF.",
      );
    }
    if (typeof boyut === "number" && boyut > EN_BUYUK_GORSEL) {
      throw kullaniciHatasi("“" + ad + "” çok büyük (" + (boyut / 1048576).toFixed(1) + " MB). En fazla 5 MB yüklenebilir.");
    }
  }

  /* Ad + boyut + içerik imzası. Dosya nesnesi yoksa (ör. zaten sunucudaki dosya) yalnızca ad denetlenir. */
  function gorselDosyasiniDenetle(yol, dosya) {
    return Promise.resolve()
      .then(function () {
        gorselYuklemesiniDenetle(yol, dosya && dosya.size);
        if (!dosya || typeof dosya.slice !== "function") return null;
        return new Promise(function (tamam, hata) {
          var okuyucu = new FileReader();
          okuyucu.onload = function () {
            tamam(new Uint8Array(okuyucu.result));
          };
          okuyucu.onerror = function () {
            hata(kullaniciHatasi("“" + dosyaAdi(yol) + "” okunamadı."));
          };
          okuyucu.readAsArrayBuffer(dosya.slice(0, 32));
        });
      })
      .then(function (bayt) {
        if (bayt && !gorselImzasi(bayt)) {
          throw kullaniciHatasi(
            "“" + dosyaAdi(yol) + "” gerçek bir görsel dosyası değil (içeriği uzantısıyla uyuşmuyor). Yalnızca JPG, PNG, WebP, GIF veya AVIF görseller yüklenebilir.",
          );
        }
      });
  }

  /* Medya penceresinde dosya seçilir seçilmez denetle: uygun değilse hiç eklenmez ve
     kullanıcıya Türkçe açıklama gösterilir (kaydetmeye kadar beklemeden). */
  function yuklemeSeciminiDenetle() {
    document.addEventListener(
      "change",
      function (e) {
        var girdi = e.target;
        if (!girdi || girdi.type !== "file" || girdi.argeOnayli) {
          if (girdi) girdi.argeOnayli = false;
          return;
        }
        var dosyalar = Array.prototype.slice.call(girdi.files || []);
        if (!dosyalar.length) return;
        e.stopImmediatePropagation();
        e.stopPropagation();
        Promise.all(
          dosyalar.map(function (d) {
            return gorselDosyasiniDenetle(d.name, d);
          }),
        ).then(
          function () {
            girdi.argeOnayli = true;
            girdi.dispatchEvent(new Event("change", { bubbles: true }));
          },
          function (hata) {
            girdi.value = "";
            window.alert(String(hata && hata.message ? hata.message : hata));
          },
        );
      },
      true,
    );
  }

  function korumaEkle(arkaUc) {
    var asilGetMedia = arkaUc.getMedia;
    if (typeof asilGetMedia === "function") {
      arkaUc.getMedia = function () {
        return Promise.resolve(asilGetMedia.apply(arkaUc, arguments)).then(function (dosyalar) {
          return (dosyalar || []).filter(function (d) {
            return !sistemDosyasiMi(d.path || d.name);
          });
        });
      };
    }

    var asilPersistMedia = arkaUc.persistMedia;
    if (typeof asilPersistMedia === "function") {
      arkaUc.persistMedia = function (varlik) {
        var argumanlar = arguments;
        return Promise.resolve()
          .then(function () {
            return gorselDosyasiniDenetle(varlik && varlik.path, varlik && varlik.fileObj);
          })
          .then(function () {
            return asilPersistMedia.apply(arkaUc, argumanlar);
          });
      };
    }

    var asilPersistEntry = arkaUc.persistEntry;
    if (typeof asilPersistEntry === "function") {
      arkaUc.persistEntry = function (kayit) {
        var argumanlar = arguments;
        // Hedef, kayıt düğmesine basıldığı anda ekrandaki adresten alınmıştır (kayitHedefiniAl);
        // kayıt sürerken ekran değişse bile bu hedef değişmez.
        var hedef = kayitHedefiniAl();
        return Promise.resolve()
          .then(function () {
            kayitHedefiniDenetle(hedef, kayit);
          })
          .then(function () {
            return Promise.all(
              ((kayit && kayit.assets) || []).map(function (v) {
                return gorselDosyasiniDenetle(v.path, v.fileObj);
              }),
            );
          })
          .then(function () {
            return asilPersistEntry.apply(arkaUc, argumanlar);
          });
      };
    }

    var asilDeleteFiles = arkaUc.deleteFiles;
    if (typeof asilDeleteFiles === "function") {
      arkaUc.deleteFiles = function (yollar) {
        var argumanlar = arguments;
        var medya = (yollar || []).filter(function (y) {
          // public/... depo yolu veya kütüphanedeki salt okunur site görseli ("/logo.png")
          return /^\/?public\//.test(y) || /^\/[^/]+\.(png|jpe?g|webp|gif|avif)$/i.test(y);
        });
        if (!medya.length) return asilDeleteFiles.apply(arkaUc, argumanlar); // içerik dosyası (ör. makale) silme
        return Promise.all(medya.map(gorselSilmeEngeli)).then(function (engeller) {
          var mesajlar = engeller.filter(Boolean);
          if (mesajlar.length) throw kullaniciHatasi(mesajlar.join(" "));
          return asilDeleteFiles.apply(arkaUc, argumanlar);
        });
      };
    }
    return arkaUc;
  }

  /* ─── Yanlış dosyaya kayıt koruması ─────────────────────────────────────
     Kaydedilecek dosya, ekrandaki adresin (koleksiyon + kayıt) gerektirdiği dosya
     değilse veya veride o dosyanın şemasında olmayan bir alan varsa kayıt yapılmaz.
     Bu, Decap'teki düzenleme ekranı düzeltmesine (scripts/decap-yamalar.mjs) ek bir
     güvenlik katmanıdır; sunucu da aynı denetimi yapar (yanlış koleksiyon/dosya → 409). */
  var aktifAyar = null;
  var basilanKayit = null;

  function adrestenHedef(adres) {
    var yol = String(adres || "").replace(/^#/, "").split("?")[0];
    var m = yol.match(/^\/collections\/([^/]+)\/(?:(new)|entries\/(.+?))\/?$/);
    if (!m) return null;
    return { koleksiyon: decodeURIComponent(m[1]), yeni: !!m[2], kayit: m[3] ? decodeURIComponent(m[3]) : null };
  }

  /* Kayıt düğmesine basıldığı an (senkron) çağrılır. */
  function kayitHedefiniSabitle() {
    basilanKayit = { hedef: adrestenHedef(window.location.hash), zaman: Date.now() };
  }
  function kayitHedefiniAl() {
    var b = basilanKayit;
    basilanKayit = null;
    if (b && Date.now() - b.zaman < 2 * 60 * 1000) return b.hedef;
    return adrestenHedef(window.location.hash);
  }

  function yolDuzelt(y) {
    return String(y || "").replace(/^\/+/, "").replace(/\/+$/, "");
  }

  /* Ekrandaki adrese göre beklenen dosya ve o dosyanın üst düzey alan adları. */
  function beklenenDosya(hedef) {
    if (!hedef || !aktifAyar) return null;
    var koleksiyon = (aktifAyar.collections || []).filter(function (k) {
      return k.name === hedef.koleksiyon;
    })[0];
    if (!koleksiyon) return null;
    var adlar = function (alanlar) {
      return (alanlar || []).map(function (a) {
        return a.name;
      });
    };
    if (koleksiyon.files) {
      if (hedef.yeni) return { hata: "Bu bölümde yeni içerik oluşturulamaz." };
      var dosya = koleksiyon.files.filter(function (f) {
        return f.name === hedef.kayit;
      })[0];
      if (!dosya) return null;
      return { yol: yolDuzelt(dosya.file), alanlar: adlar(dosya.fields), etiket: dosya.label || dosya.name };
    }
    if (koleksiyon.folder) {
      var klasor = yolDuzelt(koleksiyon.folder);
      var uzantisi = koleksiyon.extension || (/json/.test(koleksiyon.format || "") ? "json" : "md");
      return {
        klasor: klasor,
        yol: hedef.yeni ? null : klasor + "/" + hedef.kayit + "." + uzantisi,
        uzanti: uzantisi,
        alanlar: adlar(koleksiyon.fields),
        etiket: koleksiyon.label_singular || koleksiyon.label || koleksiyon.name,
      };
    }
    return null;
  }

  function kayitHedefiniDenetle(hedef, kayit) {
    var dosyalar = (kayit && kayit.dataFiles) || [];
    var beklenen = beklenenDosya(hedef);
    if (!hedef || !beklenen) {
      throw kullaniciHatasi(
        "Bu içeriğin hangi dosyaya kaydedileceği doğrulanamadı; güvenlik için kayıt yapılmadı. Sayfayı yenileyip tekrar deneyin.",
      );
    }
    if (beklenen.hata) throw kullaniciHatasi(beklenen.hata);
    if (!dosyalar.length) throw kullaniciHatasi("Kaydedilecek içerik bulunamadı.");
    dosyalar.forEach(function (d) {
      var yol = yolDuzelt(d.path);
      var dogruYer = beklenen.yol
        ? yol === beklenen.yol
        : yol.indexOf(beklenen.klasor + "/") === 0 &&
          yol.slice(beklenen.klasor.length + 1).indexOf("/") === -1 &&
          new RegExp("\\." + beklenen.uzanti + "$").test(yol);
      if (!dogruYer) {
        if (window.console) console.error("[panel] Yanlış dosyaya kayıt engellendi:", yol, "beklenen:", beklenen.yol || beklenen.klasor + "/");
        throw kullaniciHatasi(
          "Kayıt güvenlik nedeniyle durduruldu: ekranda “" + beklenen.etiket + "” açık, ancak veriler başka bir dosyaya (" +
            dosyaAdi(yol) + ") yazılmak üzereydi. Hiçbir dosya değiştirilmedi. Sayfayı yenileyip değişikliklerinizi kontrol edin.",
        );
      }
      // Şema: kaydedilecek verinin üst düzey alanları yalnızca bu dosyanın tanımlı alanları olabilir.
      if (/\.json$/.test(yol) && typeof d.raw === "string") {
        var veri;
        try {
          veri = JSON.parse(d.raw);
        } catch (e) {
          throw kullaniciHatasi("Kaydedilecek veri okunamadı; kayıt yapılmadı.");
        }
        var yabanci = Object.keys(veri || {}).filter(function (a) {
          return beklenen.alanlar.indexOf(a) === -1;
        });
        if (yabanci.length) {
          throw kullaniciHatasi(
            "Kayıt durduruldu: veride bu bölüme ait olmayan alanlar var (" + yabanci.join(", ") +
              "). Hiçbir dosya değiştirilmedi. Sayfayı yenileyip tekrar deneyin.",
          );
        }
      }
    });
  }

  function arkaUcuSar(CMS, ad) {
    var kayit = CMS.getBackend(ad);
    if (!kayit || typeof kayit.init !== "function" || kayit.argeKorumali) return;
    var asilInit = kayit.init;
    kayit.init = function (ayar) {
      aktifAyar = jsOlarak(ayar) || null;
      aktifArkaUc = korumaEkle(apiyeBagla(asilInit.apply(this, arguments)));
      return aktifArkaUc;
    };
    kayit.argeKorumali = true;
  }

  /* ─── Kaydetme öncesi doğrulama (preSave) ───────────────────────────────
     Hatalı içerik kaydedilmez; müşteriye ne yapması gerektiğini söyleyen
     Türkçe bir mesaj gösterilir. Aynı kurallar yayın öncesinde
     scripts/icerik-dogrula.mjs ile de denetlenir. */

  var TELEFON = /^\+?[0-9](?:[ ()\-]?[0-9]){9,14}$/;

  function metinSorunu(metin) {
    var s = String(metin || "");
    var vurguAc = (s.match(/\[\[/g) || []).length;
    var vurguKapa = (s.match(/\]\]/g) || []).length;
    if (vurguAc !== vurguKapa) return "renkli vurgu işareti kapanmamış ([[ … ]])";
    var temiz = s.replace(/\\[*_]/g, "");
    if (((temiz.match(/\*\*/g) || []).length % 2) !== 0) return "kalın yazı işareti kapanmamış (** … **)";
    var tekYildiz = temiz.replace(/\*\*/g, "").replace(/(^|\s)\*(\s|$)/g, "$1$2");
    if (((tekYildiz.match(/\*/g) || []).length % 2) !== 0) return "italik yazı işareti kapanmamış (* … *)";
    var bag = /\[([^\]]*)\]\(([^)]*)\)/g;
    var m;
    while ((m = bag.exec(s))) {
      if (!m[1].trim()) return "bir bağlantının metni boş";
      if (!GUVENLI_ADRES.test(m[2].trim()) || /\s/.test(m[2].trim())) {
        return "“" + m[1] + "” bağlantısının adresi geçersiz (https://… veya / ile başlamalı)";
      }
    }
    if (/\]\(\S*$/.test(s.replace(bag, ""))) return "bir bağlantı yarım kalmış ( [metin](adres) )";
    return null;
  }

  function metinleriDenetle(veri, yol, hatalar) {
    if (typeof veri === "string") {
      var sorun = metinSorunu(veri);
      if (sorun) hatalar.push("“" + (veri.length > 50 ? veri.slice(0, 50) + "…" : veri) + "” metninde " + sorun + ".");
    } else if (Array.isArray(veri)) {
      veri.forEach(function (v) {
        metinleriDenetle(v, yol, hatalar);
      });
    } else if (veri && typeof veri === "object") {
      Object.keys(veri).forEach(function (k) {
        metinleriDenetle(veri[k], yol + "." + k, hatalar);
      });
    }
  }

  function kategoriKaydiniDenetle(veri) {
    var liste = (veri && veri.kategoriler) || [];
    var hatalar = [];
    var kimlikler = {};
    var adlar = {};
    liste.forEach(function (k, i) {
      var ad = String((k && k.ad) || "").trim();
      if (!ad) hatalar.push((i + 1) + ". kategorinin adı boş.");
      if (!k || !k.id) hatalar.push("“" + (ad || i + 1) + "” kategorisinin kimliği eksik. Kategoriyi silip yeniden ekleyin.");
      if (k && k.id && kimlikler[k.id]) hatalar.push("“" + ad + "” kategorisinin kimliği başka bir kategoriyle aynı.");
      if (ad && adlar[trKucuk(ad)]) hatalar.push("“" + ad + "” adında iki kategori var. Kategori adları farklı olmalı.");
      if (k && k.id) kimlikler[k.id] = true;
      if (ad) adlar[trKucuk(ad)] = true;
    });
    if (hatalar.length) return Promise.reject(kullaniciHatasi(hatalar.join(" ")));

    // Silinen bir kategoriye bağlı makale varsa kaydetmeyi engelle.
    return icerikleriOku().then(function (icerikler) {
      var eskiAdlar = {};
      var eski = icerikler.filter(function (k) {
        return k.yol === "content/ayarlar/kategoriler.json";
      })[0];
      try {
        (JSON.parse(eski.metin).kategoriler || []).forEach(function (k) {
          if (k.id) eskiAdlar[k.id] = k.ad;
        });
      } catch (e) {
        /* eski dosya okunamadıysa yalnızca makaleleri denetle */
      }
      var kullanim = {};
      icerikler.forEach(function (k) {
        if (k.yol.indexOf("content/makaleler/") !== 0) return;
        try {
          var makale = JSON.parse(k.metin);
          if (makale.kategori && !kimlikler[makale.kategori]) {
            (kullanim[makale.kategori] = kullanim[makale.kategori] || []).push(makale.baslik || k.yol);
          }
        } catch (e) {
          /* bozuk dosyayı yayın doğrulaması bildirir */
        }
      });
      var mesajlar = Object.keys(kullanim).map(function (id) {
        var basliklar = kullanim[id];
        return (
          "“" + (eskiAdlar[id] || id) + "” kategorisi " + basliklar.length + " makalede kullanılıyor (" +
          basliklar.slice(0, 3).map(function (b) { return "“" + b + "”"; }).join(", ") +
          (basliklar.length > 3 ? " …" : "") + ")."
        );
      });
      if (mesajlar.length) {
        throw kullaniciHatasi(
          mesajlar.join(" ") +
            " Kullanımdaki bir kategori silinemez: önce bu makaleleri başka bir kategoriye taşıyıp kaydedin. " +
            "Kategorinin yalnızca adını değiştirmek isterseniz silmeden adını düzenleyin; makaleler bağlı kalır.",
        );
      }
    });
  }

  function kaydetmeOncesi(olay) {
    var kayit = olay.entry;
    var koleksiyon = kayit.get("collection");
    var dosya = kayit.get("slug");
    var veri = jsOlarak(kayit.get("data")) || {};
    var hatalar = [];

    metinleriDenetle(veri, "", hatalar);

    if (koleksiyon === "ayarlar" && dosya === "iletisim") {
      if (!TELEFON.test(String(veri.telefon || "").trim())) {
        hatalar.push("Telefon numarası geçerli değil. Örnek → 0 533 613 3485");
      }
      if (veri.whatsapp && String(veri.whatsapp).trim() && !TELEFON.test(String(veri.whatsapp).trim())) {
        hatalar.push("WhatsApp numarası geçerli değil. Örnek → 0 533 613 3485 (boş bırakılırsa telefon kullanılır)");
      }
    }
    if (koleksiyon === "makaleler") {
      (veri.icerik || []).forEach(function (b, i) {
        if (b && b.tur === "gorsel" && (!b.gorsel || !String(b.aciklama || "").trim())) {
          hatalar.push((i + 1) + ". bloktaki görselin " + (!b.gorsel ? "dosyası seçilmemiş." : "açıklaması boş."));
        }
      });
    }

    if (hatalar.length) {
      return Promise.reject(kullaniciHatasi(hatalar.slice(0, 4).join(" ") + (hatalar.length > 4 ? " (ve " + (hatalar.length - 4) + " sorun daha)" : "")));
    }
    if (koleksiyon === "ayarlar" && dosya === "kategoriler") return kategoriKaydiniDenetle(veri);
    return undefined;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. KOLAY DÜZENLEME ALANLARI
  ═══════════════════════════════════════════════════════════════════════ */

  function bosListe(props) {
    // Immutable List: alan tanımı bir Immutable Map'tir; boşaltılıp listeye çevrilir.
    return props.field.clear().toList();
  }
  function listeDizisi(deger) {
    if (!deger) return [];
    if (typeof deger.toArray === "function") return deger.toArray().map(String);
    return Array.isArray(deger) ? deger.map(String) : [];
  }
  function ipucu(metin) {
    return h("p", { className: "arge-ipucu" }, metin);
  }

  /* ─── 3.1 Etiket kutuları (makale etiketleri, SEO anahtar kelimeleri) ─── */
  var EtiketKutusu = createClass({
    getInitialState: function () {
      return { yazilan: "" };
    },
    degerler: function () {
      return listeDizisi(this.props.value);
    },
    ekle: function (metin) {
      var mevcut = this.degerler();
      var kucukler = mevcut.map(trKucuk);
      var yeni = [];
      String(metin || "")
        .split(/[,;\n\r\t]+/)
        .map(function (s) {
          return s.replace(/\s+/g, " ").trim();
        })
        .forEach(function (s) {
          if (s && kucukler.indexOf(trKucuk(s)) === -1) {
            kucukler.push(trKucuk(s));
            yeni.push(s);
          }
        });
      if (yeni.length) this.props.onChange(bosListe(this.props).concat(mevcut, yeni));
    },
    kaldir: function (i) {
      var liste = this.degerler();
      liste.splice(i, 1);
      this.props.onChange(bosListe(this.props).concat(liste));
    },
    tamamla: function () {
      if (this.state.yazilan.trim()) {
        this.ekle(this.state.yazilan);
        this.setState({ yazilan: "" });
      }
    },
    tus: function (e) {
      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();
        this.tamamla();
      } else if (e.key === "Backspace" && !this.state.yazilan) {
        var liste = this.degerler();
        if (liste.length) this.kaldir(liste.length - 1);
      }
    },
    yapistir: function (e) {
      var metin = (e.clipboardData || window.clipboardData).getData("text");
      if (/[,;\n]/.test(metin)) {
        e.preventDefault();
        this.ekle(this.state.yazilan + metin);
        this.setState({ yazilan: "" });
      }
    },
    getValidateValue: function () {
      return this.degerler().join(",");
    },
    render: function () {
      var self = this;
      var p = this.props;
      return h(
        "div",
        { className: p.classNameWrapper + " arge-etiketler", onClick: function () { self.girdi && self.girdi.focus(); } },
        this.degerler().map(function (etiket, i) {
          return h(
            "span",
            { key: i + etiket, className: "arge-etiket" },
            etiket,
            h(
              "button",
              {
                type: "button",
                className: "arge-etiket-sil",
                "aria-label": "“" + etiket + "” etiketini kaldır",
                title: "Kaldır",
                onClick: function (e) {
                  e.stopPropagation();
                  self.kaldir(i);
                  // Odak, yazmaya devam edilebilsin diye kutuya döner.
                  if (self.girdi) self.girdi.focus();
                },
              },
              "×",
            ),
          );
        }),
        h("input", {
          id: p.forID,
          ref: function (el) {
            self.girdi = el;
          },
          type: "text",
          value: this.state.yazilan,
          placeholder: this.degerler().length ? "Ekle…" : "Yazıp Enter'a basın",
          onChange: function (e) {
            self.setState({ yazilan: e.target.value });
          },
          onKeyDown: this.tus,
          onPaste: this.yapistir,
          onFocus: p.setActiveStyle,
          onBlur: function () {
            self.tamamla();
            p.setInactiveStyle && p.setInactiveStyle();
          },
        }),
      );
    },
  });

  var EtiketOnizleme = createClass({
    render: function () {
      return h("div", { className: "etiketler" }, listeDizisi(this.props.value).map(function (t, i) {
        return h("span", { key: i }, t);
      }));
    },
  });

  /* ─── 3.2 Sayfa seçimli bağlantı ─────────────────────────────────────── */
  var SITE_SAYFALARI = [
    { deger: "/", ad: "Ana Sayfa" },
    { deger: "/hizmetler", ad: "Hizmetler" },
    { deger: "/mevzuat", ad: "Mevzuat ve Teşvikler" },
    { deger: "/makaleler", ad: "Makaleler" },
    { deger: "/hakkimizda", ad: "Hakkımızda" },
    { deger: "/iletisim", ad: "İletişim" },
    { deger: "/#hizmetler", ad: "Ana Sayfa → Hizmetler bölümü" },
    { deger: "/#iletisim", ad: "Ana Sayfa → İletişim bölümü" },
  ];
  var OZEL = "__ozel__";

  function sayfaBul(deger) {
    var d = String(deger || "").trim();
    var normal = d.length > 1 ? d.replace(/\/$/, "") : d;
    for (var i = 0; i < SITE_SAYFALARI.length; i++) if (SITE_SAYFALARI[i].deger === normal) return SITE_SAYFALARI[i];
    return null;
  }
  /* ─── Panel içi küçük pencere (tarayıcının prompt/alert pencereleri yerine) ───
     secenekler: { baslik, metin, alanlar: [{ ad, etiket, deger, ipucu }], dugmeler: [{ metin, deger, birincil, tehlikeli }], denetle(degerler) → hata metni | null }
     Sonuç: { dugme, degerler } — Esc veya arka plana tıklama: { dugme: null } */
  function panelPenceresi(secenekler) {
    return new Promise(function (coz) {
      var onceki = document.activeElement;
      var zemin = document.createElement("div");
      zemin.className = "arge-pencere-zemin";
      var kutu = document.createElement("div");
      kutu.className = "arge-pencere";
      kutu.setAttribute("role", "dialog");
      kutu.setAttribute("aria-modal", "true");
      var baslikKimligi = "arge-pencere-baslik-" + Date.now();
      kutu.setAttribute("aria-labelledby", baslikKimligi);
      var baslik = document.createElement("h2");
      baslik.id = baslikKimligi;
      baslik.textContent = secenekler.baslik;
      kutu.appendChild(baslik);
      if (secenekler.metin) {
        var metin = document.createElement("p");
        metin.textContent = secenekler.metin;
        kutu.appendChild(metin);
      }
      var girdiler = {};
      (secenekler.alanlar || []).forEach(function (a, i) {
        var etiket = document.createElement("label");
        var id = baslikKimligi + "-" + i;
        etiket.htmlFor = id;
        etiket.textContent = a.etiket;
        var girdi = document.createElement("input");
        girdi.type = a.tur || "text";
        girdi.id = id;
        girdi.value = a.deger || "";
        girdi.autocomplete = a.otomatik || "off";
        girdi.spellcheck = false;
        kutu.appendChild(etiket);
        kutu.appendChild(girdi);
        if (a.ipucu) {
          var ipucu = document.createElement("small");
          ipucu.textContent = a.ipucu;
          kutu.appendChild(ipucu);
        }
        girdiler[a.ad] = girdi;
      });
      var hata = document.createElement("p");
      hata.className = "arge-pencere-hata";
      hata.setAttribute("role", "alert");
      kutu.appendChild(hata);
      var satir = document.createElement("div");
      satir.className = "arge-pencere-dugmeler";
      kutu.appendChild(satir);
      zemin.appendChild(kutu);

      var degerler = function () {
        var d = {};
        Object.keys(girdiler).forEach(function (k) {
          d[k] = girdiler[k].type === "password" ? girdiler[k].value : girdiler[k].value.trim();
        });
        return d;
      };
      var kapat = function (dugme) {
        document.removeEventListener("keydown", tus, true);
        zemin.remove();
        if (onceki && onceki.focus) onceki.focus();
        coz({ dugme: dugme, degerler: degerler() });
      };
      var bekliyor = false;
      var sec = function (d) {
        if (bekliyor) return;
        if (d.denetlenir && secenekler.denetle) {
          var sorun = secenekler.denetle(degerler());
          // denetle bir Promise döndürebilir (ör. sunucuya giriş isteği): sonuç gelene kadar düğmeler kilitli.
          if (sorun && typeof sorun.then === "function") {
            bekliyor = true;
            kutu.setAttribute("aria-busy", "true");
            hata.textContent = "";
            satir.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
            sorun.then(
              function (sonuc) {
                bekliyor = false;
                kutu.removeAttribute("aria-busy");
                satir.querySelectorAll("button").forEach(function (b) { b.disabled = false; });
                if (sonuc) hata.textContent = sonuc;
                else kapat(d.deger);
              },
            );
            return;
          }
          if (sorun) {
            hata.textContent = sorun;
            return;
          }
        }
        kapat(d.deger);
      };
      var birincil = null;
      (secenekler.dugmeler || []).forEach(function (d) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = d.metin;
        b.className = "arge-pencere-dugme" + (d.birincil ? " arge-pencere-birincil" : "") + (d.tehlikeli ? " arge-pencere-tehlikeli" : "");
        b.addEventListener("click", function () {
          sec(d);
        });
        satir.appendChild(b);
        if (d.birincil) birincil = d;
      });
      var tus = function (e) {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          if (!secenekler.kapatilamaz) kapat(null);
        } else if (e.key === "Enter" && e.target && e.target.tagName === "INPUT" && birincil) {
          e.preventDefault();
          sec(birincil);
        } else if (e.key === "Tab") {
          var odaklanabilir = kutu.querySelectorAll("input, button");
          var ilk = odaklanabilir[0];
          var son = odaklanabilir[odaklanabilir.length - 1];
          if (e.shiftKey && document.activeElement === ilk) {
            e.preventDefault();
            son.focus();
          } else if (!e.shiftKey && document.activeElement === son) {
            e.preventDefault();
            ilk.focus();
          }
        }
      };
      document.addEventListener("keydown", tus, true);
      zemin.addEventListener("mousedown", function (e) {
        if (e.target === zemin && !secenekler.kapatilamaz) kapat(null);
      });
      document.body.appendChild(zemin);
      var ilkGirdi = kutu.querySelector("input") || kutu.querySelector(".arge-pencere-birincil") || kutu.querySelector("button");
      if (ilkGirdi) {
        ilkGirdi.focus();
        if (ilkGirdi.select) ilkGirdi.select();
      }
    });
  }

  function baglantiSorunu(deger) {
    var d = String(deger || "").trim();
    if (!d) return "Bağlantı adresi boş.";
    if (/\s/.test(d)) return "Bağlantı adresinde boşluk olamaz.";
    if (!GUVENLI_ADRES.test(d)) {
      return "Adres geçersiz. Site içi sayfalar “/” ile (ör. /makaleler/ornek), dış siteler “https://” ile başlamalıdır.";
    }
    return null;
  }

  var BaglantiSecici = createClass({
    getInitialState: function () {
      var d = this.props.value;
      return { ozel: !!d && !sayfaBul(d) };
    },
    getValidateValue: function () {
      return this.props.value;
    },
    isValid: function () {
      var sorun = baglantiSorunu(this.props.value);
      return sorun ? { error: { type: "CUSTOM", parentIds: this.props.parentIds, message: sorun } } : true;
    },
    render: function () {
      var self = this;
      var p = this.props;
      var deger = p.value || "";
      var sayfa = sayfaBul(deger);
      var ozel = this.state.ozel || (!!deger && !sayfa);
      var sorun = ozel && deger ? baglantiSorunu(deger) : null;
      return h(
        "div",
        { className: p.classNameWrapper + " arge-baglanti" },
        h(
          "select",
          {
            id: p.forID,
            value: ozel ? OZEL : sayfa ? sayfa.deger : "",
            onFocus: p.setActiveStyle,
            onBlur: p.setInactiveStyle,
            onChange: function (e) {
              var v = e.target.value;
              if (v === OZEL) {
                self.setState({ ozel: true });
                if (sayfa) p.onChange("");
              } else {
                self.setState({ ozel: false });
                p.onChange(v);
              }
            },
          },
          !deger && !ozel ? h("option", { value: "" }, "Sayfa seçin…") : null,
          SITE_SAYFALARI.map(function (s) {
            return h("option", { key: s.deger, value: s.deger }, s.ad);
          }),
          h("option", { value: OZEL }, "Özel bağlantı (makale, dış site, telefon…)"),
        ),
        ozel
          ? h("input", {
              type: "text",
              className: "arge-baglanti-ozel",
              value: deger,
              placeholder: "Ör. /makaleler/teknokent-firmalari-kdv-istisnasi veya https://...",
              onChange: function (e) {
                p.onChange(e.target.value.trim());
              },
              onFocus: p.setActiveStyle,
              onBlur: p.setInactiveStyle,
            })
          : null,
        sorun ? h("p", { className: "arge-uyari" }, sorun) : null,
      );
    },
  });

  /* ─── 3.3 Vurgulu başlık: [[ ]] işaretleri yerine "renkli yap" düğmesi ─── */
  function vurguAyristir(deger) {
    var duz = "";
    var araliklar = [];
    var kalip = /\[\[([^\]]+)\]\]/g;
    var son = 0;
    var m;
    var s = String(deger || "");
    var temizle = function (parca) {
      return parca.replace(/\[\[|\]\]/g, "");
    };
    while ((m = kalip.exec(s))) {
      duz += temizle(s.slice(son, m.index));
      var bas = duz.length;
      duz += m[1];
      araliklar.push([bas, duz.length]);
      son = m.index + m[0].length;
    }
    duz += temizle(s.slice(son));
    return { duz: duz, araliklar: araliklar };
  }
  function vurguBirlestir(duz, araliklar) {
    var sirali = araliklar.slice().sort(function (a, b) {
      return a[0] - b[0];
    });
    var cikti = "";
    var konum = 0;
    sirali.forEach(function (a) {
      if (a[1] <= a[0] || a[0] < konum) return;
      cikti += duz.slice(konum, a[0]) + "[[" + duz.slice(a[0], a[1]) + "]]";
      konum = a[1];
    });
    return cikti + duz.slice(konum);
  }
  function araliklariKaydir(eski, yeni, araliklar) {
    var on = 0;
    while (on < eski.length && on < yeni.length && eski[on] === yeni[on]) on++;
    var son = 0;
    while (son < eski.length - on && son < yeni.length - on && eski[eski.length - 1 - son] === yeni[yeni.length - 1 - son]) son++;
    var eskiSon = eski.length - son;
    var fark = yeni.length - eski.length;
    var eklenenSon = yeni.length - son;
    return araliklar
      .map(function (a) {
        var bas = a[0] <= on ? a[0] : a[0] >= eskiSon ? a[0] + fark : on;
        var bit = a[1] >= eskiSon ? a[1] + fark : a[1] <= on ? a[1] : eklenenSon;
        return [bas, bit];
      })
      .filter(function (a) {
        return a[1] > a[0] && yeni.slice(a[0], a[1]).trim();
      });
  }

  var VurguluBaslik = createClass({
    getInitialState: function () {
      var a = vurguAyristir(this.props.value);
      return { duz: a.duz, araliklar: a.araliklar, sonDeger: this.props.value || "", secimVar: false };
    },
    componentDidUpdate: function () {
      // Değer dışarıdan değiştiyse (ör. yerel yedekten geri yükleme) yeniden ayrıştır.
      var d = this.props.value || "";
      if (d !== this.state.sonDeger) {
        var a = vurguAyristir(d);
        this.setState({ duz: a.duz, araliklar: a.araliklar, sonDeger: d });
      }
    },
    yay: function (duz, araliklar) {
      var deger = vurguBirlestir(duz, araliklar);
      this.setState({ duz: duz, araliklar: araliklar, sonDeger: deger });
      this.props.onChange(deger);
    },
    secimiVurgula: function () {
      var el = this.girdi;
      if (!el) return;
      var bas = el.selectionStart;
      var bit = el.selectionEnd;
      var duz = this.state.duz;
      while (bas < bit && /\s/.test(duz[bas])) bas++;
      while (bit > bas && /\s/.test(duz[bit - 1])) bit--;
      if (bit <= bas) {
        window.alert("Önce başlıkta renkli gösterilecek kelimeleri fareyle seçin, sonra bu düğmeye basın.");
        return;
      }
      var yeni = this.state.araliklar.filter(function (a) {
        return a[1] <= bas || a[0] >= bit;
      });
      yeni.push([bas, bit]);
      this.yay(duz, yeni);
    },
    vurguyuKaldir: function (i) {
      var yeni = this.state.araliklar.slice();
      yeni.splice(i, 1);
      this.yay(this.state.duz, yeni);
    },
    render: function () {
      var self = this;
      var p = this.props;
      var duz = this.state.duz;
      var sirali = this.state.araliklar.slice().sort(function (a, b) {
        return a[0] - b[0];
      });
      var parcalar = [];
      var konum = 0;
      sirali.forEach(function (a, i) {
        if (a[0] > konum) parcalar.push(duz.slice(konum, a[0]));
        parcalar.push(h("span", { key: i, className: "arge-vurgu" }, duz.slice(a[0], a[1])));
        konum = a[1];
      });
      parcalar.push(duz.slice(konum));
      var secimGuncelle = function () {
        var el = self.girdi;
        var var_ = !!el && el.selectionEnd > el.selectionStart;
        if (var_ !== self.state.secimVar) self.setState({ secimVar: var_ });
      };
      return h(
        "div",
        { className: p.classNameWrapper + " arge-vurgulu" },
        h("input", {
          id: p.forID,
          type: "text",
          ref: function (el) {
            self.girdi = el;
          },
          value: duz,
          onChange: function (e) {
            var yeni = e.target.value;
            self.yay(yeni, araliklariKaydir(self.state.duz, yeni, self.state.araliklar));
          },
          onSelect: secimGuncelle,
          onKeyUp: secimGuncelle,
          onMouseUp: secimGuncelle,
          onFocus: p.setActiveStyle,
          onBlur: p.setInactiveStyle,
        }),
        h(
          "div",
          { className: "arge-vurgulu-arac" },
          h(
            "button",
            {
              type: "button",
              className: "arge-dugme" + (this.state.secimVar ? " arge-dugme-etkin" : ""),
              onMouseDown: function (e) {
                e.preventDefault(); // seçim kaybolmasın
              },
              onClick: this.secimiVurgula,
            },
            "★ Seçili kelimeleri renkli yap",
          ),
          sirali.length
            ? h(
                "span",
                { className: "arge-vurgu-listesi" },
                "Renkli: ",
                sirali.map(function (a, i) {
                  var asilIndeks = self.state.araliklar.indexOf(a);
                  return h(
                    "span",
                    { key: i, className: "arge-etiket arge-etiket-altin" },
                    duz.slice(a[0], a[1]),
                    h(
                      "button",
                      {
                        type: "button",
                        className: "arge-etiket-sil",
                        title: "Rengi kaldır",
                        "aria-label": "“" + duz.slice(a[0], a[1]) + "” renkli gösterilmesin",
                        onClick: function () {
                          self.vurguyuKaldir(asilIndeks);
                        },
                      },
                      "×",
                    ),
                  );
                }),
              )
            : h("span", { className: "arge-vurgu-listesi arge-soluk" }, "Renkli kelime yok"),
        ),
        h("div", { className: "arge-vurgulu-onizleme", "aria-hidden": "true" }, parcalar),
      );
    },
  });

  var VurguluOnizleme = createClass({
    render: function () {
      return h("span", null, vurguluParcalar(this.props.value));
    },
  });

  /* ─── 3.4 Biçim araç çubuklu metin (kalın, italik, bağlantı) ─────────── */
  var BicimliMetin = createClass({
    sarmala: function (on, son, yerTutucu) {
      var el = this.alan;
      var deger = this.props.value || "";
      if (!el) return;
      var bas = el.selectionStart;
      var bit = el.selectionEnd;
      var secili = deger.slice(bas, bit);
      // Seçimin başındaki/sonundaki boşluklar işaretlerin dışında kalsın.
      var bosOn = secili.match(/^\s*/)[0];
      var bosSon = secili.match(/\s*$/)[0];
      var cekirdek = secili.trim() || yerTutucu;
      var yeni = deger.slice(0, bas) + bosOn + on + cekirdek + son + bosSon + deger.slice(bit);
      this.props.onChange(yeni);
      var imlec = bas + bosOn.length + on.length;
      window.requestAnimationFrame(function () {
        el.focus();
        el.setSelectionRange(imlec, imlec + cekirdek.length);
      });
    },
    baglantiEkle: function () {
      var self = this;
      var el = this.alan;
      if (!el) return;
      var deger = this.props.value || "";
      var bas = el.selectionStart;
      var bit = el.selectionEnd;
      // İmleç/seçim mevcut bir [metin](adres) bağlantısının içindeyse onu düzenle.
      var mevcut = null;
      var desen = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;
      var m;
      while ((m = desen.exec(deger))) {
        if (bas >= m.index && bit <= m.index + m[0].length) {
          mevcut = { bas: m.index, bit: m.index + m[0].length, metin: m[1], adres: m[2] };
          break;
        }
      }
      var secili = mevcut ? mevcut.metin : deger.slice(bas, bit).trim();
      var dugmeler = [{ metin: mevcut ? "Bağlantıyı güncelle" : "Bağlantı ekle", deger: "kaydet", birincil: true, denetlenir: true }];
      if (mevcut) dugmeler.push({ metin: "Bağlantıyı kaldır", deger: "kaldir", tehlikeli: true });
      dugmeler.push({ metin: "İptal", deger: null });
      panelPenceresi({
        baslik: mevcut ? "Bağlantıyı düzenle" : "Bağlantı ekle",
        alanlar: [
          { ad: "adres", etiket: "Bağlantı adresi", deger: mevcut ? mevcut.adres : "", ipucu: "Site içi sayfa: /iletisim, /makaleler/… · Dış site: https://…" },
          { ad: "metin", etiket: "Görünecek metin (isteğe bağlı)", deger: secili, ipucu: "Boş bırakırsanız adres görünür." },
        ],
        dugmeler: dugmeler,
        denetle: function (d) {
          if (!d.adres || d.adres === "https://") return "Bağlantı adresini yazın.";
          if (/[\[\]]/.test(d.metin)) return "Görünecek metinde köşeli parantez kullanılamaz.";
          return baglantiSorunu(d.adres);
        },
      }).then(function (sonuc) {
        var bastan = mevcut ? mevcut.bas : bas;
        var sona = mevcut ? mevcut.bit : bit;
        var eklenen;
        if (sonuc.dugme === "kaydet") {
          var gorunen = sonuc.degerler.metin.replace(/\s+/g, " ") || sonuc.degerler.adres;
          eklenen = "[" + gorunen + "](" + sonuc.degerler.adres + ")";
        } else if (sonuc.dugme === "kaldir") {
          eklenen = mevcut.metin;
        } else {
          window.requestAnimationFrame(function () {
            el.focus();
            el.setSelectionRange(bas, bit);
          });
          return;
        }
        var guncel = self.props.value || "";
        if (guncel !== deger) return; // pencere açıkken metin değişmediyse uygula
        self.props.onChange(deger.slice(0, bastan) + eklenen + deger.slice(sona));
        window.requestAnimationFrame(function () {
          el.focus();
          el.setSelectionRange(bastan, bastan + eklenen.length);
        });
      });
    },
    isValid: function () {
      var sorun = metinSorunu(this.props.value);
      return sorun
        ? { error: { type: "CUSTOM", parentIds: this.props.parentIds, message: "Bu metinde " + sorun + "." } }
        : true;
    },
    render: function () {
      var self = this;
      var p = this.props;
      var deger = p.value || "";
      var dugme = function (etiket, baslik, fn, sinif) {
        return h(
          "button",
          {
            type: "button",
            className: "arge-bicim-dugme " + (sinif || ""),
            title: baslik,
            "aria-label": baslik,
            onMouseDown: function (e) {
              e.preventDefault();
            },
            onClick: fn,
          },
          etiket,
        );
      };
      var satirSayisi = Math.min(14, Math.max(3, Math.ceil(deger.length / 90) + (deger.match(/\n/g) || []).length));
      var bicimVar = /\*|\[[^\]]+\]\(/.test(deger);
      var sorun = metinSorunu(deger);
      return h(
        "div",
        { className: p.classNameWrapper + " arge-bicimli" },
        h(
          "div",
          { className: "arge-bicim-cubugu", role: "toolbar", "aria-label": "Metin biçimi" },
          dugme("K", "Kalın (seçili metni kalın yapar)", function () {
            self.sarmala("**", "**", "kalın metin");
          }, "arge-kalin"),
          dugme("İ", "İtalik (seçili metni eğik yapar)", function () {
            self.sarmala("*", "*", "italik metin");
          }, "arge-italik"),
          dugme("🔗 Bağlantı", "Seçili metne bağlantı ekler", this.baglantiEkle),
          h("span", { className: "arge-bicim-ipucu" }, "Metni seçip düğmeye basın"),
        ),
        h("textarea", {
          id: p.forID,
          ref: function (el) {
            self.alan = el;
          },
          rows: satirSayisi,
          value: deger,
          onChange: function (e) {
            p.onChange(e.target.value);
          },
          onFocus: p.setActiveStyle,
          onBlur: p.setInactiveStyle,
        }),
        sorun ? h("p", { className: "arge-uyari" }, "Dikkat: bu metinde " + sorun + ".") : null,
        bicimVar && !sorun
          ? h("div", { className: "arge-bicim-onizleme" }, h("span", { className: "arge-soluk" }, "Sitede görünüm: "), satirIci(deger))
          : null,
      );
    },
  });

  var BicimliOnizleme = createClass({
    render: function () {
      return h("span", null, satirIci(this.props.value));
    },
  });

  /* ─── 3.5 Görselli ikon seçici ───────────────────────────────────────── */
  function ikonCiz(ad, boyut) {
    var dugumler = (window.PANEL_IKONLARI || {})[ad];
    if (!dugumler) return h("span", { className: "arge-ikon-yok" }, "?");
    return h(
      "svg",
      {
        width: boyut || 22,
        height: boyut || 22,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true",
      },
      dugumler.map(function (d, i) {
        return h(d[0], Object.assign({ key: i }, d[1]));
      }),
    );
  }

  var IkonSecici = createClass({
    getInitialState: function () {
      return { acik: false };
    },
    render: function () {
      var self = this;
      var p = this.props;
      var secenekler = jsOlarak(p.field.get("options")) || [];
      var deger = p.value || p.field.get("default") || "";
      var secili = secenekler.filter(function (s) {
        return s.value === deger;
      })[0];
      return h(
        "div",
        { className: p.classNameWrapper + " arge-ikon-secici" },
        h(
          "button",
          {
            id: p.forID,
            type: "button",
            className: "arge-ikon-mevcut",
            "aria-expanded": this.state.acik ? "true" : "false",
            onFocus: p.setActiveStyle,
            onBlur: p.setInactiveStyle,
            onClick: function () {
              self.setState({ acik: !self.state.acik });
            },
          },
          h("span", { className: "arge-ikon-kutu" }, ikonCiz(deger, 24)),
          h("span", null, secili ? secili.label : "İkon seçin"),
          h("span", { className: "arge-soluk" }, this.state.acik ? "▲ Kapat" : "▼ Değiştir"),
        ),
        this.state.acik
          ? h(
              "div",
              { className: "arge-ikon-izgara", role: "listbox", "aria-label": "İkonlar" },
              secenekler.map(function (s) {
                var aktif = s.value === deger;
                return h(
                  "button",
                  {
                    key: s.value,
                    type: "button",
                    role: "option",
                    "aria-selected": aktif ? "true" : "false",
                    className: "arge-ikon-secenek" + (aktif ? " arge-ikon-aktif" : ""),
                    title: s.label,
                    onClick: function () {
                      p.onChange(s.value);
                      self.setState({ acik: false });
                    },
                  },
                  ikonCiz(s.value, 22),
                  h("span", null, s.label),
                );
              }),
            )
          : null,
      );
    },
  });

  var IkonOnizleme = createClass({
    render: function () {
      return h("span", { className: "ikon" }, ikonCiz(this.props.value, 20));
    },
  });

  /* ─── 3.6 Kategori kimliği (değişmez, otomatik) ──────────────────────── */
  var KategoriKimligi = createClass({
    componentDidMount: function () {
      if (!this.props.value) {
        var rastgele = Math.random().toString(36).slice(2, 7);
        this.props.onChange("kategori-" + Date.now().toString(36).slice(-4) + rastgele);
      }
    },
    render: function () {
      return h(
        "div",
        { className: "arge-kimlik", id: this.props.forID },
        h("code", null, this.props.value || "oluşturuluyor…"),
        h("span", null, " — makaleler kategoriye bu kimlikle bağlıdır; değiştirilemez."),
      );
    },
  });

  /* ═══════════════════════════════════════════════════════════════════════
     4. ÖNİZLEMELER
  ═══════════════════════════════════════════════════════════════════════ */

  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var KUTU = {
    info: { sinif: "kutu kutu-bilgi", ikon: "ℹ️" },
    warning: { sinif: "kutu kutu-uyari", ikon: "⚠️" },
    success: { sinif: "kutu kutu-basari", ikon: "✅" },
    tip: { sinif: "kutu kutu-ipucu", ikon: "💡" },
  };
  var KAPAK = {
    lacivert: ["#142860", "#1E3A8A"], mavi: ["#1e40af", "#2563eb"], "mavi-cividi": ["#1e40af", "#4338ca"],
    civit: ["#4338ca", "#2563eb"], mor: ["#7e22ce", "#4f46e5"], camgobegi: ["#0e7490", "#0284c7"],
    turkuaz: ["#0f766e", "#0891b2"], zumrut: ["#047857", "#0d9488"], "zumrut-yesil": ["#047857", "#16a34a"],
    yesil: ["#15803d", "#059669"], hardal: ["#a16207", "#ea580c"], turuncu: ["#d97706", "#f97316"],
    kirmizi: ["#b91c1c", "#db2777"],
  };

  function turkceTarih(deger) {
    if (!deger) return "";
    var iso = typeof deger === "string" ? deger.slice(0, 10) : new Date(deger).toISOString().slice(0, 10);
    var p = iso.split("-");
    if (p.length !== 3) return iso;
    return Number(p[2]) + " " + AYLAR[Number(p[1]) - 1] + " " + p[0];
  }

  /* Sitedeki SatirIci bileşeninin sadeleştirilmiş karşılığı: **kalın**, *italik*, [bağlantı](url) */
  function satirIci(metin) {
    var sonuc = [];
    var kalip = /\*\*(.+?)\*\*|\*(?!\s)(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
    var son = 0, m, k = 0;
    metin = String(metin || "");
    while ((m = kalip.exec(metin))) {
      if (m.index > son) sonuc.push(metin.slice(son, m.index));
      if (m[1]) sonuc.push(h("strong", { key: k++ }, m[1]));
      else if (m[2]) sonuc.push(h("em", { key: k++ }, m[2]));
      else sonuc.push(h("a", { key: k++, href: "#", onClick: function (e) { e.preventDefault(); } }, m[3]));
      son = m.index + m[0].length;
    }
    if (son < metin.length) sonuc.push(metin.slice(son));
    return sonuc;
  }

  function vurguluParcalar(metin) {
    var a = vurguAyristir(metin);
    var parcalar = [];
    var konum = 0;
    a.araliklar.forEach(function (r, i) {
      if (r[0] > konum) parcalar.push(a.duz.slice(konum, r[0]));
      parcalar.push(h("span", { key: i, className: "vurgu" }, a.duz.slice(r[0], r[1])));
      konum = r[1];
    });
    parcalar.push(a.duz.slice(konum));
    return parcalar;
  }

  /* Sitedeki zengin-metin.ts'in karşılığı: Markdown → bloklar */
  function zenginMetniCoz(md) {
    var bloklar = [], paragraf = [], liste = null, alinti = [];
    function pBitir() { if (paragraf.length) { bloklar.push({ tur: "paragraf", metin: paragraf.join(" ") }); paragraf = []; } }
    function lBitir() { if (liste && liste.maddeler.length) bloklar.push(liste); liste = null; }
    function aBitir() { if (alinti.length) { bloklar.push({ tur: "alinti", metin: alinti.join(" ") }); alinti = []; } }
    String(md || "").replace(/\r\n?/g, "\n").split("\n").forEach(function (ham) {
      var s = ham.replace(/\s+$/, "");
      if (!s.trim()) { pBitir(); lBitir(); aBitir(); return; }
      var b = s.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
      if (b) { pBitir(); lBitir(); aBitir(); bloklar.push({ tur: b[1].length <= 2 ? "baslik2" : "baslik3", metin: b[2] }); return; }
      var md1 = s.match(/^\s{0,3}[-*+]\s+(.*)$/), md2 = s.match(/^\s{0,3}\d+[.)]\s+(.*)$/);
      if (md1 || md2) {
        pBitir(); aBitir();
        var tur = md1 ? "liste" : "numarali";
        if (!liste || liste.tur !== tur) { lBitir(); liste = { tur: tur, maddeler: [] }; }
        liste.maddeler.push((md1 || md2)[1].trim());
        return;
      }
      var q = s.match(/^\s{0,3}>\s?(.*)$/);
      if (q) { pBitir(); lBitir(); alinti.push(q[1]); return; }
      lBitir(); aBitir(); paragraf.push(s.trim());
    });
    pBitir(); lBitir(); aBitir();
    return bloklar;
  }

  function gorselAdresi(yol, getAsset) {
    if (!yol) return "";
    var a = getAsset ? getAsset(yol) : null;
    return a ? a.toString() : yol;
  }

  function blokCiz(b, i, getAsset) {
    switch (b.tur) {
      case "paragraf": return h("p", { key: i, className: "paragraf" }, satirIci(b.metin));
      case "baslik2": return h("h2", { key: i }, b.metin);
      case "baslik3": return h("h3", { key: i }, b.metin);
      case "liste":
        return h("ul", { key: i, className: "liste" }, (b.maddeler || []).map(function (m, j) {
          return h("li", { key: j }, h("span", { className: "ok" }, "›"), h("span", null, satirIci(m)));
        }));
      case "numarali":
        return h("ol", { key: i, className: "numarali" }, (b.maddeler || []).map(function (m, j) {
          return h("li", { key: j }, h("span", { className: "no" }, j + 1), h("span", null, satirIci(m)));
        }));
      case "bilgiKutusu":
        var k = KUTU[b.stil] || KUTU.info;
        return h("div", { key: i, className: k.sinif }, h("span", { className: "kutu-ikon" }, k.ikon), h("p", null, satirIci(b.metin)));
      case "alinti": return h("blockquote", { key: i }, satirIci(b.metin));
      case "gorsel":
        if (!b.gorsel) return h("div", { key: i, className: "bos-gorsel" }, "Görsel seçilmedi");
        return h("figure", { key: i },
          h("img", { src: gorselAdresi(b.gorsel, getAsset), alt: b.aciklama || "" }),
          b.altYazi ? h("figcaption", null, b.altYazi) : null);
      default: return null;
    }
  }

  function veriAl(props) {
    var veri = props.entry.get("data");
    return (veri && veri.toJS ? veri.toJS() : {}) || {};
  }

  var MakaleOnizleme = createClass({
    render: function () {
      var getAsset = this.props.getAsset;
      var js = veriAl(this.props);
      var bloklar = [];
      (js.icerik || []).forEach(function (b) {
        if (!b) return;
        if (b.tur === "zenginMetin") bloklar = bloklar.concat(zenginMetniCoz(b.metin));
        else bloklar.push(b);
      });
      var renk = KAPAK[js.kapakRengi] || KAPAK.lacivert;
      return h("div", { className: "onizleme" },
        h("div", { className: "serit", style: { background: "linear-gradient(90deg," + renk[0] + "," + renk[1] + ")" } }),
        js.yayinda === false ? h("div", { className: "taslak-uyari" }, "Bu makale taslak: sitede görünmüyor.") : null,
        h("div", { className: "kap" },
          js.kategori ? h("span", { className: "kategori" }, kategoriAdi(js.kategori)) : null,
          h("h1", null, js.baslik || "Başlıksız makale"),
          js.ozet ? h("p", { className: "ozet" }, js.ozet) : null,
          h("div", { className: "meta" },
            h("span", null, js.yazar || ""), " · ",
            h("span", null, turkceTarih(js.tarih)),
            js.okumaSuresi ? h("span", null, " · " + js.okumaSuresi + " dk okuma") : null),
          (js.etiketler || []).length
            ? h("div", { className: "etiketler" }, js.etiketler.map(function (t, i) { return h("span", { key: i }, t); }))
            : null,
          h("div", { className: "altin-cizgi" }),
          h("div", { className: "govde" }, bloklar.map(function (b, i) { return blokCiz(b, i, getAsset); }))));
    },
  });

  // Kategori kimliğini adıyla göstermek için (önizlemede). Liste, ilk ihtiyaçta arka uçtan
  // bir kez okunur; okunana kadar kimlik gösterilir.
  var kategoriAdlari = null;
  function kategoriAdi(id) {
    if (!kategoriAdlari && aktifArkaUc) {
      kategoriAdlari = {};
      Promise.resolve(aktifArkaUc.getEntry("content/ayarlar/kategoriler.json"))
        .then(function (k) {
          (JSON.parse(k.data).kategoriler || []).forEach(function (x) {
            kategoriAdlari[x.id] = x.ad;
          });
        })
        .catch(function () {
          kategoriAdlari = null;
        });
    }
    return (kategoriAdlari && kategoriAdlari[id]) || id;
  }

  function dugme(b, sinif) {
    if (!b || !b.metin) return null;
    return h("span", { className: "dugme " + sinif }, b.metin, h("small", null, "→ " + (sayfaBul(b.baglanti) ? sayfaBul(b.baglanti).ad : b.baglanti || "bağlantı yok")));
  }

  var AnaSayfaOnizleme = createClass({
    render: function () {
      var d = veriAl(this.props);
      return h("div", { className: "sayfa-onizleme hero" },
        h("div", { className: "hero-icerik" },
          h("h1", null, vurguluParcalar(d.baslik)),
          h("p", { className: "aciklama" }, d.aciklama),
          h("div", { className: "dugmeler" }, dugme(d.birincilButon, "ana"), dugme(d.ikincilButon, "ikincil")),
          h("div", { className: "rozetler" }, (d.guvenRozetleri || []).map(function (r, i) {
            return h("span", { key: i }, "✓ ", r);
          }))),
        h("p", { className: "not" }, "Fotoğraflar Ekip Üyeleri bölümünden, rakam şeridi Ayarlar → Kurumsal Bilgiler bölümünden gelir."));
    },
  });

  function bolumBasligi(d) {
    return h("div", { className: "bolum-basligi" },
      d.rozet ? h("span", { className: "ust-etiket" }, d.rozet) : null,
      h("h2", null, vurguluParcalar(d.baslik)),
      d.aciklama ? h("p", null, d.aciklama) : null);
  }

  var HizmetlerOnizleme = createClass({
    render: function () {
      var d = veriAl(this.props);
      return h("div", { className: "sayfa-onizleme" },
        bolumBasligi(d),
        h("div", { className: "kartlar" }, (d.hizmetler || []).map(function (s, i) {
          return h("div", { key: i, className: "kart " + (s.renk === "gold" ? "altin" : "lacivert") },
            h("span", { className: "kart-ikon" }, ikonCiz(s.ikon, 22)),
            h("h3", null, s.baslik || "(adsız hizmet)"),
            h("p", null, s.aciklama),
            d.kartButonMetni ? h("span", { className: "kart-baglanti" }, d.kartButonMetni + " →") : null);
        })),
        d.altBolum ? h("div", { className: "alt-bolum" },
          h("strong", null, d.altBolum.ustBaslik),
          h("p", null, d.altBolum.metin),
          d.altBolum.butonMetni ? h("span", { className: "dugme ana" }, d.altBolum.butonMetni) : null) : null);
    },
  });

  var MevzuatOnizleme = createClass({
    render: function () {
      var d = veriAl(this.props);
      return h("div", { className: "sayfa-onizleme" },
        bolumBasligi(d),
        (d.kanunlar || []).map(function (k, i) {
          return h("div", { key: i, className: "kanun " + (k.renk === "gold" ? "altin" : "lacivert") },
            h("div", { className: "kanun-ust" },
              h("div", null, h("span", { className: "kanun-no" }, k.kanunNo), h("h3", null, k.kanunAdi)),
              k.rozet ? h("span", { className: "kanun-rozet" }, k.rozet) : null),
            h("p", null, k.aciklama),
            h("strong", { className: "tesvik-baslik" }, d.tesvikListesiBasligi || "Teşvik Kalemleri"),
            h("ul", { className: "tesvikler" }, (k.tesvikler || []).map(function (t, j) {
              return h("li", { key: j },
                h("span", { className: "tesvik-ad" }, t.baslik, " ",
                  t.rozet ? h("span", { className: "oran" }, (String(t.rozet).indexOf("%") === -1 ? "% " : "") + t.rozet) : null),
                h("small", null, t.aciklama));
            })),
            k.butonMetni ? h("span", { className: "dugme " + (k.renk === "gold" ? "altin" : "ana") }, k.butonMetni) : null);
        }),
        d.hatirlatma ? h("div", { className: "hatirlatma" }, h("strong", null, d.hatirlatma.baslik), h("p", null, satirIci(d.hatirlatma.metin))) : null);
    },
  });

  /* Diğer sayfa ve ayarlar: alanları okunabilir bir özet hâlinde gösterir. */
  function alanEtiketi(alan) {
    return alan.get("label") || alan.get("name");
  }
  function degerCiz(alan, deger, getAsset, anahtar) {
    if (deger === undefined || deger === null || deger === "") return null;
    var widget = alan.get("widget");
    var etiket = alanEtiketi(alan);
    if (widget === "hidden" || widget === "kategoriKimligi") return null;
    if (widget === "object") {
      var altAlanlar = alan.get("fields");
      return h("section", { key: anahtar, className: "grup" }, h("h4", null, etiket),
        altAlanlar ? altAlanlar.toArray().map(function (a, i) { return degerCiz(a, deger[a.get("name")], getAsset, i); }) : null);
    }
    if (widget === "list" || widget === "etiketler") {
      var dizi = Array.isArray(deger) ? deger : [];
      if (!dizi.length) return null;
      var tekAlan = alan.get("field");
      var cokAlan = alan.get("fields");
      return h("section", { key: anahtar, className: "grup" }, h("h4", null, etiket + " (" + dizi.length + ")"),
        h("ol", { className: "ozet-liste" }, dizi.map(function (o, i) {
          if (cokAlan) {
            return h("li", { key: i }, cokAlan.toArray().map(function (a, j) { return degerCiz(a, o && o[a.get("name")], getAsset, j); }));
          }
          return h("li", { key: i }, tekAlan ? degerCiz(tekAlan, o, getAsset, 0) || String(o) : String(o));
        })));
    }
    var icerik;
    if (widget === "image") icerik = h("img", { src: gorselAdresi(deger, getAsset), alt: "", className: "kucuk-gorsel" });
    else if (widget === "vurguluBaslik") icerik = h("strong", { className: "baslik" }, vurguluParcalar(deger));
    else if (widget === "ikon") icerik = h("span", { className: "ikon-satir" }, ikonCiz(deger, 20), " ", deger);
    else if (widget === "boolean") icerik = deger ? "Evet" : "Hayır";
    else if (widget === "baglanti") icerik = sayfaBul(deger) ? sayfaBul(deger).ad + " (" + deger + ")" : deger;
    else if (widget === "select") {
      var secenek = (jsOlarak(alan.get("options")) || []).filter(function (s) { return (s.value || s) === deger; })[0];
      icerik = secenek ? secenek.label || secenek : String(deger);
    } else icerik = widget === "bicimliMetin" ? satirIci(deger) : String(deger);
    return h("div", { key: anahtar, className: "satir" }, h("span", { className: "etiket" }, etiket), h("span", { className: "deger" }, icerik));
  }

  var GenelOnizleme = createClass({
    render: function () {
      var d = veriAl(this.props);
      var getAsset = this.props.getAsset;
      var alanlar = this.props.fields;
      return h("div", { className: "sayfa-onizleme genel" },
        h("p", { className: "not" }, "Bu önizleme alanların özetidir; sitedeki yerleşim ilgili sayfada görünür."),
        alanlar ? alanlar.toArray().map(function (a, i) { return degerCiz(a, d[a.get("name")], getAsset, i); }) : null);
    },
  });

  /* ═══════════════════════════════════════════════════════════════════════
     5. BAŞLATMA
  ═══════════════════════════════════════════════════════════════════════ */

  function uyariGoster(baslik, metin) {
    var kutu = document.createElement("div");
    kutu.className = "panel-uyari";
    var b = document.createElement("strong");
    b.textContent = baslik;
    var p = document.createElement("p");
    p.textContent = metin;
    kutu.appendChild(b);
    kutu.appendChild(p);
    document.body.appendChild(kutu);
  }

  /* Kaydet/Yayımla düğmesine basılırken odakta olan alanın bekleyen değişikliği
     (ör. yazılıp henüz Enter'a basılmamış etiket) kayıttan ÖNCE işlenir. */
  function bekleyenDegisiklikleriTamamla() {
    // Klavyeyle (Enter/boşluk) basılan kayıt düğmeleri için de hedef sabitlenir.
    document.addEventListener(
      "click",
      function (e) {
        var hedef = e.target && e.target.closest && e.target.closest('button, [role="menuitem"]');
        if (hedef && /Yayımla|Kaydet|yayımla/.test(hedef.textContent || "") && !(basilanKayit && Date.now() - basilanKayit.zaman < 1500)) {
          kayitHedefiniSabitle();
        }
      },
      true,
    );
    document.addEventListener(
      "pointerdown",
      function (e) {
        var hedef = e.target && e.target.closest && e.target.closest('button, [role="menuitem"]');
        if (hedef && /Yayımla|Kaydet|yayımla/.test(hedef.textContent || "")) kayitHedefiniSabitle();
        var aktif = document.activeElement;
        if (!hedef || !aktif || hedef.contains(aktif)) return;
        if (/^(INPUT|TEXTAREA)$/.test(aktif.tagName) || aktif.isContentEditable) {
          if (/Yayımla|Kaydet|yayımla/.test(hedef.textContent || "")) aktif.blur();
        }
      },
      true,
    );
  }

  /* ═══════════════════════════════════════════════════════════════════════
     6. OTURUM VE İÇERİK API'Sİ (kullanıcı adı + şifre; GitHub hesabı gerekmez)
     Decap'in "proxy" arka ucu, sitenin kendi sunucusundaki /cms-api/ adresine bağlanır.
     Tarayıcıda hiçbir GitHub anahtarı bulunmaz; oturum yalnızca HttpOnly çerezdedir.
     Her değiştirici istek CSRF belirteci taşır. İçerik kaydedilirken, düzenlemeye
     başlanan sürüm de gönderilir: içerik bu arada başka yerden değiştiyse sunucu kaydı
     reddeder (başkasının değişikliği ezilmez).
  ═══════════════════════════════════════════════════════════════════════ */

  var API_ADRESI = "/cms-api/index.php";
  var csrfBelirteci = "";
  var oturumKullanicisi = null;

  function apiIstegi(islem, govde, yontem) {
    var get = yontem === "GET";
    return fetch(API_ADRESI + "?islem=" + encodeURIComponent(islem), {
      method: get ? "GET" : "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: get ? {} : { "Content-Type": "application/json; charset=utf-8", "X-CSRF-Token": csrfBelirteci },
      body: get ? undefined : JSON.stringify(govde || {}),
    })
      .catch(function () {
        var e = kullaniciHatasi("Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.");
        e.status = 0;
        throw e;
      })
      .then(function (yanit) {
        return yanit
          .json()
          .catch(function () {
            return {};
          })
          .then(function (veri) {
            if (veri && typeof veri.csrf === "string") csrfBelirteci = veri.csrf;
            if (!yanit.ok) {
              var e = kullaniciHatasi((veri && veri.error) || "Sunucu hatası (" + yanit.status + "). Lütfen tekrar deneyin.");
              e.status = yanit.status;
              e.kod = veri && veri.kod;
              throw e;
            }
            return veri;
          });
      });
  }

  function oturumDurumu() {
    return apiIstegi("durum", null, "GET").then(function (v) {
      oturumKullanicisi = v.girisYapildi ? v.kullanici : null;
      return v;
    });
  }

  /** Giriş isteği; CSRF belirteci yoksa / eskiyse önce yenilenir. */
  function girisYap(kullaniciAdi, sifre) {
    var gonder = function () {
      return apiIstegi("giris", { kullaniciAdi: kullaniciAdi, sifre: sifre });
    };
    return (csrfBelirteci ? Promise.resolve() : oturumDurumu())
      .then(gonder)
      .catch(function (e) {
        if (e.kod !== "csrf") throw e;
        return oturumDurumu().then(gonder);
      })
      .then(function (v) {
        oturumKullanicisi = v.kullanici;
        hesapAdiniGoster();
        return v.kullanici;
      });
  }

  function decapKullanicisi(k) {
    // "email" alanı yalnızca hesap menüsünde ad soyadın altında kullanıcı adını göstermek içindir.
    return { name: (k && (k.ad || k.kullaniciAdi)) || "Kullanıcı", login: (k && k.kullaniciAdi) || "", email: (k && k.kullaniciAdi) || "", avatar_url: "" };
  }

  /* Decap'in giriş sayfası yerine: kullanıcı adı + şifre formu (Decap bunu kendi düzeninde gösterir). */
  var GirisSayfasi = createClass({
    getInitialState: function () {
      return { kullaniciAdi: "", sifre: "", hata: "", bekliyor: false };
    },
    gonder: function (e) {
      e.preventDefault();
      var self = this;
      if (self.state.bekliyor) return;
      if (!self.state.kullaniciAdi.trim() || !self.state.sifre) {
        self.setState({ hata: "Kullanıcı adınızı ve şifrenizi yazın." });
        return;
      }
      self.setState({ bekliyor: true, hata: "" });
      girisYap(self.state.kullaniciAdi.trim(), self.state.sifre).then(
        function (k) {
          self.props.onLogin(k);
        },
        function (h) {
          self.setState({ bekliyor: false, hata: h.message, sifre: "" });
        },
      );
    },
    render: function () {
      var self = this;
      var s = this.state;
      var alan = function (ad, etiket, tur, otomatik) {
        return h(
          "label",
          { className: "arge-giris-alan" },
          h("span", null, etiket),
          h("input", {
            type: tur,
            name: ad,
            autoComplete: otomatik,
            autoCapitalize: "none",
            spellCheck: false,
            required: true,
            value: s[ad],
            disabled: s.bekliyor,
            onChange: function (e) {
              var d = {};
              d[ad] = e.target.value;
              self.setState(d);
            },
          }),
        );
      };
      return h(
        "div",
        { className: "arge-giris" },
        h(
          "form",
          { className: "arge-giris-kutu", onSubmit: this.gonder, noValidate: true },
          h("img", { src: "/logo.png", alt: "", className: "arge-giris-logo" }),
          h("h1", null, "Yönetim Paneli"),
          h("p", { className: "arge-giris-aciklama" }, "Size verilen kullanıcı adı ve şifre ile giriş yapın."),
          alan("kullaniciAdi", "Kullanıcı adı", "text", "username"),
          alan("sifre", "Şifre", "password", "current-password"),
          s.hata || this.props.error ? h("p", { className: "arge-giris-hata", role: "alert" }, s.hata || String(this.props.error)) : null,
          h("button", { type: "submit", className: "arge-giris-dugme", disabled: s.bekliyor }, s.bekliyor ? "Giriş yapılıyor…" : "Giriş yap"),
          h("p", { className: "arge-giris-not" }, "Şifrenizi unuttuysanız site yöneticinize başvurun."),
        ),
      );
    },
  });

  /* Oturum düştüğünde (boşta kalma, süre dolumu, şifre değişimi): ekrandaki düzenleme
     kaybolmadan aynı sayfada yeniden giriş istenir; başarılı olunca istek tekrarlanır. */
  var yenidenGirisBekleyen = null;
  function yenidenGiris(neden, sonrasi) {
    if (yenidenGirisBekleyen) return yenidenGirisBekleyen;
    var kullaniciAdi = (oturumKullanicisi && oturumKullanicisi.kullaniciAdi) || "";
    yenidenGirisBekleyen = panelPenceresi({
      baslik: "Yeniden giriş yapın",
      metin: (neden || "Oturumunuz kapandı.") + " " + (sonrasi || "Ekrandaki değişiklikleriniz korunuyor; giriş yaptıktan sonra işleminiz kaldığı yerden devam eder."),
      kapatilamaz: true,
      alanlar: [
        { ad: "kullaniciAdi", etiket: "Kullanıcı adı", deger: kullaniciAdi, tur: "text", otomatik: "username" },
        { ad: "sifre", etiket: "Şifre", tur: "password", otomatik: "current-password" },
      ],
      dugmeler: [{ metin: "Giriş yap", deger: true, birincil: true, denetlenir: true }],
      denetle: function (d) {
        if (!d.kullaniciAdi || !d.sifre) return "Kullanıcı adınızı ve şifrenizi yazın.";
        return oturumDurumu()
          .then(function () {
            return girisYap(d.kullaniciAdi, d.sifre);
          })
          .then(
            function () {
              return null;
            },
            function (h) {
              return h.message;
            },
          );
      },
    }).then(function () {
      yenidenGirisBekleyen = null;
    });
    return yenidenGirisBekleyen;
  }

  /* ─── Hesap ayarları ──────────────────────────────────────────────────
     Kullanıcı yalnızca KENDİ ad soyadını, kullanıcı adını ve şifresini değiştirir (sunucu,
     hesabı oturumdan bulur; rol/kimlik gönderilemez). Üç bölüm birbirinden bağımsızdır.
     Kullanıcı adı veya şifre değişince sunucu tüm oturumları kapatır; ekrandaki düzenleme
     kaybolmadan aynı sayfada yeni bilgilerle yeniden giriş istenir. */
  var KULLANICI_ADI_DESENI = /^[A-Za-z0-9](?:[A-Za-z0-9._-]{1,30})[A-Za-z0-9]$/;

  function kisaBildirim(metin) {
    var el = document.getElementById("arge-bildirim");
    if (!el) {
      el = document.createElement("div");
      el.id = "arge-bildirim";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = metin;
    el.hidden = false;
    clearTimeout(kisaBildirim.z);
    kisaBildirim.z = setTimeout(function () {
      el.hidden = true;
    }, 6000);
  }

  /** Sağ üstte, hesap menüsü düğmesinin yanında oturumdaki kullanıcı adı. */
  function hesapAdiniGoster() {
    var dugme = document.querySelector('[aria-label="Hesap menüsü"]');
    if (!dugme) return;
    var kap = dugme.parentNode;
    var el = kap.parentNode.querySelector(".arge-hesap-adi");
    var ad = (oturumKullanicisi && oturumKullanicisi.kullaniciAdi) || "";
    if (!el) {
      el = document.createElement("span");
      el.className = "arge-hesap-adi";
      kap.parentNode.insertBefore(el, kap);
    }
    if (el.textContent !== ad) el.textContent = ad;
    el.title = oturumKullanicisi && oturumKullanicisi.ad ? oturumKullanicisi.ad + " (" + ad + ")" : ad;
  }

  function sifreKurallari(sifre, kullaniciAdi, eski) {
    var farkli = {};
    Array.from(sifre).forEach(function (c) {
      farkli[c] = 1;
    });
    var kucuk = sifre.toLocaleLowerCase("tr-TR");
    var ad = (kullaniciAdi || "").toLowerCase();
    return [
      { metin: "En az 12 karakter", tamam: Array.from(sifre).length >= 12 },
      { metin: "En az 6 farklı karakter", tamam: Object.keys(farkli).length >= 6 },
      { metin: "Kullanıcı adınızı içermiyor", tamam: !!sifre && !(ad.length >= 3 && kucuk.indexOf(ad) !== -1) },
      { metin: "Mevcut şifrenizden farklı", tamam: !!sifre && sifre !== eski },
    ];
  }

  function hesapAyarlari() {
    if (document.querySelector(".arge-hesap")) return;
    var k = oturumKullanicisi || {};
    var onceki = document.activeElement;
    var zemin = document.createElement("div");
    zemin.className = "arge-pencere-zemin";
    var kutu = document.createElement("div");
    kutu.className = "arge-pencere arge-hesap";
    kutu.setAttribute("role", "dialog");
    kutu.setAttribute("aria-modal", "true");
    kutu.setAttribute("aria-labelledby", "arge-hesap-baslik");
    var sayac = 0;
    var el = function (etiket, ozellik, cocuklar) {
      var e = document.createElement(etiket);
      Object.keys(ozellik || {}).forEach(function (a) {
        if (a === "metin") e.textContent = ozellik[a];
        else if (a === "sinif") e.className = ozellik[a];
        else e.setAttribute(a, ozellik[a]);
      });
      (cocuklar || []).forEach(function (c) {
        if (c) e.appendChild(c);
      });
      return e;
    };
    var alan = function (etiket, tur, otomatik, deger) {
      var id = "arge-hesap-alan-" + ++sayac;
      var girdi = el("input", { id: id, type: tur, autocomplete: otomatik, autocapitalize: "none", spellcheck: "false" });
      girdi.value = deger || "";
      var satir = el("div", { sinif: "arge-hesap-girdi" }, [girdi]);
      if (tur === "password") {
        var goster = el("button", { type: "button", sinif: "arge-hesap-goster", "aria-pressed": "false", "aria-controls": id, metin: "Göster" });
        goster.addEventListener("click", function () {
          var acik = girdi.type === "password";
          girdi.type = acik ? "text" : "password";
          goster.textContent = acik ? "Gizle" : "Göster";
          goster.setAttribute("aria-pressed", String(acik));
        });
        satir.appendChild(goster);
      }
      return { girdi: girdi, oge: el("div", null, [el("label", { for: id, metin: etiket }), satir]) };
    };
    var bolum = function (baslik, aciklama, alanlar, dugmeMetni, gonder) {
      var hata = el("p", { sinif: "arge-pencere-hata", role: "alert" });
      var basari = el("p", { sinif: "arge-hesap-basari", role: "status" });
      var dugme = el("button", { type: "submit", sinif: "arge-pencere-dugme arge-pencere-birincil", metin: dugmeMetni });
      var form = el("form", { sinif: "arge-hesap-bolum", novalidate: "" }, [
        el("h3", { metin: baslik }),
        aciklama ? el("small", { metin: aciklama }) : null,
      ]);
      alanlar.forEach(function (a) {
        form.appendChild(a.oge || a);
      });
      form.appendChild(hata);
      form.appendChild(basari);
      form.appendChild(el("div", { sinif: "arge-pencere-dugmeler" }, [dugme]));
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (dugme.disabled) return;
        hata.textContent = "";
        basari.textContent = "";
        var sonuc = gonder();
        if (typeof sonuc === "string") {
          hata.textContent = sonuc;
          return;
        }
        dugme.disabled = true;
        form.setAttribute("aria-busy", "true");
        sonuc.then(
          function (m) {
            dugme.disabled = false;
            form.removeAttribute("aria-busy");
            if (m) basari.textContent = m;
          },
          function (h) {
            dugme.disabled = false;
            form.removeAttribute("aria-busy");
            hata.textContent = (h && h.message) || "İşlem tamamlanamadı.";
          },
        );
      });
      return form;
    };
    var kapat = function () {
      document.removeEventListener("keydown", tus, true);
      zemin.remove();
      if (onceki && onceki.focus && document.contains(onceki)) onceki.focus();
    };
    // Kullanıcı adı veya şifre değişti: sunucu tüm oturumları kapattı → yeni bilgilerle giriş.
    var yenidenGirisIste = function (bildirim, yeniAd) {
      kapat();
      csrfBelirteci = "";
      if (yeniAd && oturumKullanicisi) oturumKullanicisi.kullaniciAdi = yeniAd;
      kisaBildirim(bildirim);
      yenidenGiris(bildirim + " Güvenliğiniz için tüm oturumlar kapatıldı.", "Lütfen yeni bilgilerinizle tekrar giriş yapın; ekrandaki değişiklikleriniz korunuyor.").then(function () {
        kisaBildirim("Yeni bilgilerinizle giriş yapıldı.");
      });
    };

    var adAlani = alan("Adınız ve soyadınız", "text", "name", k.ad);
    var yeniAdAlani = alan("Yeni kullanıcı adı", "text", "username", "");
    var adSifreAlani = alan("Mevcut şifre", "password", "current-password", "");
    var eskiAlani = alan("Mevcut şifre", "password", "current-password", "");
    var yeniAlani = alan("Yeni şifre", "password", "new-password", "");
    var tekrarAlani = alan("Yeni şifre (tekrar)", "password", "new-password", "");
    var kurallar = el("ul", { sinif: "arge-hesap-kurallar", "aria-label": "Şifre güvenlik gereksinimleri" });
    var kurallariGuncelle = function () {
      kurallar.textContent = "";
      sifreKurallari(yeniAlani.girdi.value, (oturumKullanicisi || {}).kullaniciAdi, eskiAlani.girdi.value)
        .concat([{ metin: "İki yeni şifre aynı", tamam: !!yeniAlani.girdi.value && yeniAlani.girdi.value === tekrarAlani.girdi.value }])
        .forEach(function (x) {
          kurallar.appendChild(el("li", { sinif: x.tamam ? "tamam" : "", metin: (x.tamam ? "✓ " : "• ") + x.metin }));
        });
    };
    [yeniAlani, tekrarAlani, eskiAlani].forEach(function (a) {
      a.girdi.addEventListener("input", kurallariGuncelle);
    });
    kurallariGuncelle();

    kutu.appendChild(el("h2", { id: "arge-hesap-baslik", metin: "Hesap Ayarları" }));
    kutu.appendChild(el("p", { sinif: "arge-hesap-ozet", metin: "Kullanıcı adınız: " + (k.kullaniciAdi || "") }));
    kutu.appendChild(
      bolum("Ad soyad", null, [adAlani], "Kaydet", function () {
        var ad = adAlani.girdi.value.trim().replace(/\s+/g, " ");
        if (ad.length < 2) return "Ad soyadınızı yazın.";
        if (ad === (oturumKullanicisi || {}).ad) return "Ad soyad zaten bu şekilde kayıtlı.";
        return apiIstegi("hesap-ad", { ad: ad }).then(function (v) {
          oturumKullanicisi = Object.assign({}, oturumKullanicisi, v.kullanici);
          hesapAdiniGoster();
          kisaBildirim("Ad soyadınız güncellendi.");
          return "Ad soyadınız güncellendi.";
        });
      }),
    );
    kutu.appendChild(
      bolum("Kullanıcı adı", "Değiştirdiğinizde güvenliğiniz için yeniden giriş yapmanız istenir.", [yeniAdAlani, adSifreAlani], "Kaydet", function () {
        var yeni = yeniAdAlani.girdi.value.trim();
        if (!yeni || !adSifreAlani.girdi.value) return "Yeni kullanıcı adını ve mevcut şifrenizi yazın.";
        if (!KULLANICI_ADI_DESENI.test(yeni)) return "Kullanıcı adı 3–32 karakter olmalı; yalnızca İngilizce harf, rakam ve . _ - içerebilir, harf veya rakamla başlayıp bitmelidir.";
        return apiIstegi("kullanici-adi", { yeniKullaniciAdi: yeni, sifre: adSifreAlani.girdi.value }).then(function () {
          yenidenGirisIste("Kullanıcı adınız “" + yeni + "” olarak değiştirildi.", yeni);
        });
      }),
    );
    kutu.appendChild(
      bolum("Şifre", "Değiştirdiğinizde güvenliğiniz için yeniden giriş yapmanız istenir.", [eskiAlani, yeniAlani, tekrarAlani, kurallar], "Kaydet", function () {
        var eski = eskiAlani.girdi.value;
        var yeni = yeniAlani.girdi.value;
        if (!eski || !yeni || !tekrarAlani.girdi.value) return "Tüm şifre alanlarını doldurun.";
        if (yeni !== tekrarAlani.girdi.value) return "Yeni şifreler birbiriyle aynı değil.";
        var eksik = sifreKurallari(yeni, (oturumKullanicisi || {}).kullaniciAdi, eski).filter(function (x) {
          return !x.tamam;
        })[0];
        if (eksik) return "Yeni şifre gereksinimleri karşılamıyor: " + eksik.metin.toLocaleLowerCase("tr-TR") + ".";
        return apiIstegi("sifre", { eskiSifre: eski, yeniSifre: yeni }).then(function () {
          yenidenGirisIste("Şifreniz değiştirildi.");
        });
      }),
    );
    var kapatDugmesi = el("button", { type: "button", sinif: "arge-pencere-dugme", metin: "Kapat" });
    kapatDugmesi.addEventListener("click", kapat);
    kutu.appendChild(el("div", { sinif: "arge-pencere-dugmeler arge-hesap-alt" }, [kapatDugmesi]));
    var tus = function (e) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        kapat();
      } else if (e.key === "Tab") {
        var o = Array.prototype.filter.call(kutu.querySelectorAll("input, button"), function (x) {
          return !x.disabled;
        });
        if (e.shiftKey && document.activeElement === o[0]) {
          e.preventDefault();
          o[o.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === o[o.length - 1]) {
          e.preventDefault();
          o[0].focus();
        }
      }
    };
    document.addEventListener("keydown", tus, true);
    zemin.addEventListener("mousedown", function (e) {
      if (e.target === zemin) kapat();
    });
    zemin.appendChild(kutu);
    document.body.appendChild(zemin);
    adAlani.girdi.focus();
  }

  /* Sağ üst hesap menüsü: kullanıcı adı + "Hesap Ayarları" ve "Çıkış Yap". */
  function hesapMenusunuGenislet() {
    new MutationObserver(function () {
      hesapAdiniGoster();
      var cikis = Array.prototype.filter.call(document.querySelectorAll('[role="menuitem"]'), function (el) {
        return (el.textContent || "").trim() === "Çıkış Yap";
      })[0];
      if (!cikis) return;
      // Menü başlığı: ad soyad + kullanıcı adı (hesap ayarlarında değişince de güncel kalsın).
      var kimlik = cikis.parentNode.firstElementChild;
      if (kimlik && oturumKullanicisi && kimlik.getAttribute("role") !== "menuitem") {
        var yaz = function (el, t) {
          if (el && t && el.firstChild && el.firstChild.nodeType === 3 && el.firstChild.nodeValue !== t) {
            el.firstChild.nodeValue = t;
            el.title = t;
          }
        };
        yaz(kimlik.children[0], oturumKullanicisi.ad || oturumKullanicisi.kullaniciAdi);
        yaz(kimlik.children[1], oturumKullanicisi.kullaniciAdi);
      }
      if (cikis.parentNode.querySelector(".arge-hesap-menu")) return;
      var oge = cikis.cloneNode(true);
      oge.classList.add("arge-hesap-menu");
      oge.textContent = "Hesap Ayarları";
      oge.addEventListener("click", function () {
        document.body.click();
        hesapAyarlari();
      });
      cikis.parentNode.insertBefore(oge, cikis);
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ─── Yayın durumu göstergesi ──────────────────────────────────────────
     "GitHub'a kaydedildi" ile "canlı sitede" ayrı gösterilir. "Canlıda" bilgisi sunucudan gelir
     (canlı sitedeki sürüm işareti). Derleme doğrulamadan geçemezse canlı site önceki hâliyle
     çalışmaya devam eder. */
  var yayinZamanlayici = null;
  function yayinGostergesi(tur, metin) {
    var el = document.getElementById("arge-yayin-durumu");
    if (!el) {
      el = document.createElement("div");
      el.id = "arge-yayin-durumu";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.className = tur ? "arge-yayin-" + tur : "";
    el.textContent = metin || "";
    el.hidden = !tur;
  }

  function yayinIzle() {
    clearTimeout(yayinZamanlayici);
    var baslangic = Date.now();
    yayinGostergesi("bekliyor", "✓ Kaydedildi (GitHub'a). Site güncelleniyor…");
    var sor = function () {
      apiIstegi("yayin", {}).then(
        function (v) {
          if (v.durum === "canlida") {
            yayinGostergesi("canlida", "✓ Değişiklikler canlı sitede yayında.");
            yayinZamanlayici = setTimeout(function () { yayinGostergesi(null); }, 20000);
            return;
          }
          if (v.durum === "basarisiz") {
            yayinGostergesi("hata", "⚠ Kaydedildi ancak siteye yayınlanamadı. Canlı site önceki hâliyle çalışıyor. Lütfen geliştiriciye bildirin.");
            return;
          }
          if (v.durum === "yukleme_basarisiz") {
            yayinGostergesi(
              "hata",
              "⚠ Kaydedildi ancak sunucu yayını tamamlayamadı. Canlı site önceki hâliyle çalışıyor. Lütfen geliştiriciye bildirin.",
            );
            return;
          }
          if (v.durum === "yok") {
            yayinGostergesi(null);
            return;
          }
          if (Date.now() - baslangic > 15 * 60 * 1000) {
            yayinGostergesi("hata", "Yayın durumu alınamadı. Değişiklik kaydedildi; birkaç dakika sonra siteyi kontrol edin.");
            return;
          }
          yayinGostergesi(
            "bekliyor",
            v.dahaYeniKayitla
              ? "✓ Kaydedildi (GitHub'a). Değişiklik, daha yeni bir kayıtla birlikte yayınlanıyor…"
              : v.durum === "yayinlaniyor"
                ? "✓ Kaydedildi. Derleme tamamlandı; sunucu siteyi güncelliyor…"
                : v.durum === "derleniyor"
                  ? "✓ Kaydedildi (GitHub'a). Site derleniyor…"
                  : "✓ Kaydedildi (GitHub'a). Yayın sırası bekleniyor…",
          );
          yayinZamanlayici = setTimeout(sor, 6000);
        },
        function () {
          yayinZamanlayici = setTimeout(sor, 15000);
        },
      );
    };
    yayinZamanlayici = setTimeout(sor, 3000);
  }

  var YAZMA_ISLEMLERI = ["persistEntry", "persistMedia", "deleteFiles", "deleteFile"];

  /* ---- Tarayıcı yedeği ve taban sürüm ----
     Decap kaydedilmemiş değişiklikleri tarayıcıda (IndexedDB, "backup.<koleksiyon>.<kayıt>")
     saklar ve içerik yeniden açılınca geri yüklemeyi önerir. Yedek, içeriğin O ANKİ sürümüne
     dayanır; bu sürüm (taban) aşağıda yolu ile birlikte localStorage'da saklanır. Yedek varken
     taban kaydı güncellenmez; yedek geri yüklenirse kayıt bu eski tabanla gönderilir. Böylece
     bu arada başkasının yaptığı değişiklik sessizce ezilmez: sunucu çakışmayı reddeder. */
  var TABAN_ANAHTARI = "arge-taban-surumleri";
  var TABAN_OMRU = 60 * 24 * 60 * 60 * 1000;

  function tabanKayitlari() {
    try {
      var k = JSON.parse(localStorage.getItem(TABAN_ANAHTARI) || "{}");
      return k && typeof k === "object" ? k : {};
    } catch (e) {
      return {};
    }
  }
  function tabanKaydiOku(yol) {
    var k = tabanKayitlari()[yol];
    return k && /^[0-9a-f]{40}$/.test(k.sha) ? k.sha : null;
  }
  function tabanKaydiYaz(yol, sha) {
    var k = tabanKayitlari();
    var simdi = Date.now();
    Object.keys(k).forEach(function (y) {
      if (!k[y] || !(simdi - k[y].t < TABAN_OMRU)) delete k[y];
    });
    if (sha) k[yol] = { sha: sha, t: simdi };
    else delete k[yol];
    try {
      localStorage.setItem(TABAN_ANAHTARI, JSON.stringify(k));
    } catch (e) {
      /* depolama dolu/kapalı: yedek de yazılamaz */
    }
  }

  /* Bu dosya için Decap'in tarayıcı yedeği var mı? (Decap'in localforage deposu: IndexedDB
     "localforage" / "keyvaluepairs"; yedek değeri {raw, path, mediaFiles}.) */
  function tarayiciYedegiVarMi(yol) {
    return new Promise(function (coz) {
      var bitti = false;
      var sonuc = function (v) {
        if (!bitti) {
          bitti = true;
          coz(v);
        }
      };
      try {
        var ac = window.indexedDB.open("localforage");
        ac.onupgradeneeded = function () {
          // Veritabanı hiç yoksa oluşturmayalım (Decap kendi sürümüyle oluşturur).
          ac.transaction.abort();
          sonuc(false);
        };
        ac.onerror = function () {
          sonuc(null);
        };
        ac.onsuccess = function () {
          var db = ac.result;
          try {
            if (!db.objectStoreNames.contains("keyvaluepairs")) {
              db.close();
              return sonuc(false);
            }
            var depo = db.transaction("keyvaluepairs", "readonly").objectStore("keyvaluepairs");
            var bulundu = false;
            var imlec = depo.openCursor();
            imlec.onsuccess = function () {
              var c = imlec.result;
              if (!c || bulundu) {
                db.close();
                return sonuc(bulundu);
              }
              var v = c.value;
              if (/^backup\./.test(String(c.key)) && v && typeof v.raw === "string" && v.raw.trim() && yolDuzelt(v.path) === yol) {
                bulundu = true;
              }
              c.continue();
            };
            imlec.onerror = function () {
              db.close();
              sonuc(null);
            };
          } catch (e) {
            db.close();
            sonuc(null);
          }
        };
      } catch (e) {
        sonuc(null);
      }
      setTimeout(function () {
        sonuc(null);
      }, 3000);
    });
  }

  var yedekKararlari = {}; // yol → true (geri yüklendi) / false (reddedildi)
  var yedekOnayiDinleniyor = false;
  function yedekOnayiniDinle(kararVerildi) {
    if (yedekOnayiDinleniyor) return;
    yedekOnayiDinleniyor = true;
    var asilConfirm = window.confirm;
    var yedekMetni = ORTAK_IFADELER.editor.editor.confirmLoadBackup;
    window.confirm = function (metin) {
      var cevap = asilConfirm.apply(window, arguments);
      if (metin === yedekMetni) {
        var b = beklenenDosya(adrestenHedef(window.location.hash));
        if (b && b.yol) kararVerildi(b.yol, !!cevap);
      }
      return cevap;
    };
  }

  /* Decap birden fazla arka uç örneği oluşturabilir; sürüm bilgisi bu yüzden ortaktır. */
  var tabanSurumler = {}; // içerik yolu → düzenlemeye başlanan sürüm (git sha)
  var yuklenenSurumler = {}; // içerik yolu → sunucudan son yüklenen sürüm

  /* Yedek geri yüklendiyse kayıt, yedeğin dayandığı sürümle yapılır. */
  function yedekKarariniUygula(yol) {
      var karar = yedekKararlari[yol];
      var guncel = yuklenenSurumler[yol];
      if (karar === undefined || !guncel) return;
      delete yedekKararlari[yol];
      if (!karar) {
        tabanKaydiYaz(yol, guncel); // yedek silindi; yeni düzenleme güncel sürüme dayanır
        return;
      }
      var eski = tabanKaydiOku(yol);
      if (eski) tabanSurumler[yol] = eski;
      else delete tabanSurumler[yol]; // dayandığı sürüm bilinmiyor: sunucu kaydı reddeder
      if (eski !== guncel) {
        panelPenceresi({
          baslik: eski ? "Bu taslak eski bir sürüme dayanıyor" : "Bu taslağın dayandığı sürüm bilinmiyor",
          metin: eski
            ? "Geri yüklediğiniz taslak hazırlandıktan sonra bu içerik başka biri tarafından değiştirildi. " +
                "Bu taslağı kaydederseniz diğer değişiklikleri silmemek için kayıt reddedilecektir. " +
                "Taslaktaki değişikliklerinizi not alın, sayfayı yenileyip yedeği geri yüklemeden içeriği açın ve değişikliklerinizi güncel hâlin üzerine yeniden yapın."
            : "Geri yüklediğiniz taslağın hangi sürüme dayandığı bilinmiyor; başkasının değişikliklerini silmemek için bu taslak kaydedilemez. " +
                "Taslaktaki değişikliklerinizi not alın, sayfayı yenileyip yedeği geri yüklemeden içeriği açın ve değişikliklerinizi yeniden yapın.",
          dugmeler: [{ metin: "Anladım", deger: true, birincil: true }],
        });
      }
    }
  yedekOnayiniDinle(function (yol, kabul) {
    yedekKararlari[yol] = kabul;
    yedekKarariniUygula(yol);
  });

  /* Decap proxy arka ucunun örneği bu API'ye bağlanır (Decap kaynak kodu değişmez). */
  function apiyeBagla(arkaUc) {

    function istek(govde, tekrar) {
      return apiIstegi("decap", govde).catch(function (e) {
        if (!tekrar && e.status === 401) {
          return yenidenGiris(e.message).then(function () {
            return istek(govde, true);
          });
        }
        if (!tekrar && e.status === 403 && e.kod === "csrf") {
          return oturumDurumu().then(function () {
            return istek(govde, true);
          });
        }
        throw e;
      });
    }

    arkaUc.request = function (govde) {
      govde = govde || {};
      var p = govde.params || {};
      if (govde.action === "persistEntry") {
        p.tabanSurumler = {};
        (p.dataFiles || []).forEach(function (d) {
          if (d && tabanSurumler[d.path]) p.tabanSurumler[d.path] = tabanSurumler[d.path];
        });
      }
      return istek({ action: govde.action, params: p }).then(function (v) {
        if (govde.action === "getEntry" && v && v.file && v.file.id) {
          var yol = yolDuzelt(v.file.path);
          var sha = v.file.id;
          tabanSurumler[yol] = sha;
          yuklenenSurumler[yol] = sha;
          if (yedekKararlari[yol] !== undefined) {
            yedekKarariniUygula(yol);
          } else {
            // Bu dosyanın tarayıcı yedeği yoksa yeni düzenleme bu sürüme dayanır.
            // Yedek varsa, yedeğin dayandığı sürümün kaydı korunur.
            tarayiciYedegiVarMi(yol).then(function (var_) {
              // Yedek varsa (veya okunamadıysa) kayda dokunulmaz: dayandığı sürüm bilinmiyorsa
              // geri yüklenen taslak kaydedilemez (güvenli taraf).
              if (var_ === false && yedekKararlari[yol] === undefined && yuklenenSurumler[yol] === sha) tabanKaydiYaz(yol, sha);
            });
          }
        }
        if (v && v.surumler) {
          Object.keys(v.surumler).forEach(function (y) {
            tabanSurumler[y] = v.surumler[y];
            yuklenenSurumler[y] = v.surumler[y];
            tabanKaydiYaz(y, v.surumler[y]); // kaydedildi: Decap yedeği siler, yeni taban bu sürüm
          });
        }
        if ((govde.action === "deleteFiles" || govde.action === "deleteFile") && p) {
          [].concat(p.paths || [], p.path || []).forEach(function (y) {
            tabanKaydiYaz(yolDuzelt(y), null);
          });
        }
        if (YAZMA_ISLEMLERI.indexOf(govde.action) !== -1) yayinIzle();
        return v;
      });
    };
    arkaUc.authComponent = function () {
      return GirisSayfasi;
    };
    arkaUc.authenticate = function (kullanici) {
      return Promise.resolve(decapKullanicisi(kullanici || oturumKullanicisi));
    };
    arkaUc.restoreUser = function () {
      return oturumDurumu().then(function (v) {
        if (!v.girisYapildi) throw new Error("Lütfen giriş yapın.");
        return decapKullanicisi(v.kullanici);
      });
    };
    arkaUc.logout = function () {
      clearTimeout(yayinZamanlayici);
      yayinGostergesi(null);
      oturumKullanicisi = null;
      return apiIstegi("cikis", {}).catch(function () {
        /* oturum zaten kapalı olabilir */
      });
    };
    return arkaUc;
  }

  function baslat() {
    var CMS = window.CMS;
    if (!CMS) {
      uyariGoster("Panel yüklenemedi", "Panel dosyaları bulunamadı. Lütfen sayfayı yenileyin.");
      return;
    }
    dilAyarla(CMS);
    arkaUcuSar(CMS, "proxy");

    CMS.registerWidget("etiketler", EtiketKutusu, EtiketOnizleme);
    CMS.registerWidget("baglanti", BaglantiSecici);
    CMS.registerWidget("vurguluBaslik", VurguluBaslik, VurguluOnizleme);
    CMS.registerWidget("bicimliMetin", BicimliMetin, BicimliOnizleme);
    CMS.registerWidget("ikon", IkonSecici, IkonOnizleme);
    CMS.registerWidget("kategoriKimligi", KategoriKimligi);

    CMS.registerEventListener({ name: "preSave", handler: kaydetmeOncesi });

    CMS.registerPreviewStyle("/admin/onizleme.css");
    CMS.registerPreviewTemplate("makaleler", MakaleOnizleme);
    CMS.registerPreviewTemplate("anasayfa", AnaSayfaOnizleme);
    CMS.registerPreviewTemplate("hizmetler", HizmetlerOnizleme);
    CMS.registerPreviewTemplate("mevzuat", MevzuatOnizleme);
    ["hakkimizda", "ekip", "neden-biz", "iletisim", "makaleler-sayfasi", "videolar", "genel", "menu", "kategoriler", "seo"].forEach(
      function (ad) {
        CMS.registerPreviewTemplate(ad, GenelOnizleme);
      },
    );

    bekleyenDegisiklikleriTamamla();
    yuklemeSeciminiDenetle();
    hesapMenusunuGenislet();
    // Dar ekranda panel her açılışta düzenleme formuyla başlar (masaüstünde önizleme seçilmiş
    // olsa bile); önizleme göz düğmesiyle açılıp kapanır.
    try {
      if (window.innerWidth < 800) localStorage.setItem("cms.right-pane", "none");
      // Eski (GitHub girişli) sürümden kalan oturum bilgisi temizlenir.
      localStorage.removeItem("arge-panel-giris-bitis");
      var kayitli = JSON.parse(localStorage.getItem("decap-cms-user") || "null");
      if (kayitli && (kayitli.backendName !== "proxy" || kayitli.token)) localStorage.removeItem("decap-cms-user");
    } catch (e) {
      /* gizli sekme vb. */
    }
    CMS.init();
  }

  function sayfaHazirOlunca(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  sayfaHazirOlunca(baslat);
})();
