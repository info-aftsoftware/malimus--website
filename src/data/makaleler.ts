export type KategoriType =
  | "Vergi"
  | "Teknokent"
  | "Ar-Ge"
  | "SGK"
  | "TÜBİTAK"
  | "Mevzuat";

export interface MakaleBlock {
  type:
    | "paragraph"
    | "heading2"
    | "heading3"
    | "list"
    | "orderedList"
    | "callout"
    | "quote";
  text?: string;
  items?: string[];
  variant?: "info" | "warning" | "success" | "tip";
}

export interface Makale {
  slug: string;
  baslik: string;
  ozet: string;
  icerik: MakaleBlock[];
  kategori: KategoriType;
  tarih: string;
  tarihISO: string;
  okumaSuresi: number;
  yazar: string;
  etiketler: string[];
  featured?: boolean;
  kapakRenk: string;
}

export const makaleler: Makale[] = [
  /* ─────────────────────────────────────────────────────────────────────────
     1. Teknokentlerde Kurumlar Vergisi İstisnası
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "teknokentlerde-kurumlar-vergisi-istisnasi",
    baslik: "Teknokentlerde Kurumlar Vergisi İstisnası: Kapsam ve Uygulama",
    ozet: "4691 Sayılı Kanun kapsamında teknokentlerde faaliyet gösteren firmaların kurumlar vergisi muafiyeti, istisna kapsamındaki faaliyetler, gelir ayrıştırma yükümlülüğü ve pratik uygulama rehberi.",
    kategori: "Vergi",
    tarih: "12 Mart 2025",
    tarihISO: "2025-03-12",
    okumaSuresi: 8,
    yazar: "Uzman Ekibimiz",
    featured: true,
    kapakRenk: "from-[#142860] to-[#1E3A8A]",
    etiketler: ["4691", "kurumlar vergisi", "istisna", "teknokent"],
    icerik: [
      {
        type: "paragraph",
        text: "4691 Sayılı Teknoloji Geliştirme Bölgeleri Kanunu, teknokentlerde faaliyet gösteren firmalara kurumlar vergisi muafiyeti başta olmak üzere kapsamlı vergisel teşvikler sunmaktadır. Bu muafiyetin doğru ve eksiksiz uygulanabilmesi için yasal çerçevenin net olarak anlaşılması, gelir ayrıştırmasının usulüne uygun yapılması ve yaygın uygulama hatalarından kaçınılması kritik önem taşımaktadır.",
      },
      {
        type: "heading2",
        text: "4691 Sayılı Kanun'un 3. Maddesi: İstisnanın Hukuki Çerçevesi",
      },
      {
        type: "paragraph",
        text: "Kanunun Geçici 2. Maddesi ve akabinde kalıcı hüküm hâline gelen düzenlemeye göre; teknoloji geliştirme bölgesinde faaliyette bulunan mükelleflerin münhasıran bu bölgedeki yazılım, Ar-Ge ve tasarım faaliyetlerinden elde ettikleri kazançlar 31/12/2028 tarihine kadar kurumlar vergisinden tamamen muaftır. Muafiyet oranı %100'dür; belirli koşulların sağlanması hâlinde bölge içi faaliyetlerden elde edilen kazancın tamamı vergi matrahından çıkarılmaktadır. Uygulama süresi Cumhurbaşkanlığı kararnameleriyle uzatılabileceğinden güncel mevzuat takibi büyük önem taşır.",
      },
      {
        type: "heading2",
        text: "İstisna Kapsamındaki Faaliyetler",
      },
      {
        type: "list",
        items: [
          "Yazılım geliştirme: Mobil uygulama, web platformu, kurumsal yazılım, gömülü sistem, SaaS ve PaaS ürünleri",
          "Ar-Ge faaliyetleri: Yeni ürün veya süreç geliştirme, prototipleme ve TÜBİTAK projesine dayanan kazançlar",
          "Teknolojik tasarım: Bakanlık onaylı tasarım projelerinden kaynaklanan kazançlar",
          "Lisans ve kullanım hakkı gelirleri: Bölgede geliştirilen ürünlerin lisanslama gelirleri",
          "Yazılım ihracatı: Ürün bölgede üretilmek şartıyla yurt dışına yapılan teknoloji ürünü teslimleri",
        ],
      },
      {
        type: "heading2",
        text: "Gelir Ayrıştırma Yükümlülüğü",
      },
      {
        type: "callout",
        variant: "info",
        text: "ÖNEMLİ: 4691 kapsamındaki muafiyetten yararlanabilmek için teknokent içi faaliyetlere ait gelir ve giderler, bölge dışı faaliyetlerden kesinlikle ayrıştırılmalıdır. Ayrı hesap açılmadan uygulanan istisna vergi incelemesinde kabul görmeyebilir ve cezalı tarhiyata yol açabilir.",
      },
      {
        type: "paragraph",
        text: "Gelir ayrıştırması için iki temel yöntem kullanılmaktadır. Birinci yöntemde her gelir ve gider kalemi doğrudan ilgili faaliyet koluna atanır; proje bazlı muhasebe sistemi kurulması bu yaklaşımın temelidir. İkinci yöntemde ortak giderler (kira, yönetim, paylaşılan personel vb.) önceden belirlenen bir dağıtım anahtarı (gelir oranı veya çalışan sayısı) üzerinden paylaştırılır. Her iki yöntemde de dönemler arası tutarlılık ve belgelendirme zorunludur.",
      },
      {
        type: "heading2",
        text: "Pratik Hesaplama Örneği",
      },
      {
        type: "paragraph",
        text: "XYZ Teknoloji A.Ş., 2024 yılında 8.000.000 TL teknokent yazılım geliri ve 2.000.000 TL bölge dışı danışmanlık geliri elde etmiştir. Teknokent faaliyetlerine atfedilen giderler 4.500.000 TL, bölge dışı faaliyetlere atfedilen giderler ise 1.200.000 TL'dir.",
      },
      {
        type: "callout",
        variant: "success",
        text: "Hesaplama Sonucu:\n• Teknokent kazancı: 8.000.000 − 4.500.000 = 3.500.000 TL → %100 KV MUAFİYETİ\n• Bölge dışı kazanç: 2.000.000 − 1.200.000 = 800.000 TL → %25 kurumlar vergisine tabi\n• Ödenecek kurumlar vergisi: 800.000 × %25 = 200.000 TL\n• Teknokent istisnasıyla sağlanan yıllık tasarruf: 3.500.000 × %25 = 875.000 TL",
      },
      {
        type: "heading2",
        text: "Sık Yapılan Hatalar ve Vergi Riskleri",
      },
      {
        type: "list",
        items: [
          "Bölge içi ve bölge dışı faaliyetler için ayrı muhasebe hesabı açılmaması",
          "Gider paylaştırma oranlarının belgelenememesi veya dönemler arası tutarsız uygulanması",
          "Bölge dışında geliştirilen ya da tamamlanan yazılımların muaf kazanç olarak beyan edilmesi",
          "Teknik personelin bölge dışında geçirdiği sürelerin kayıt altına alınmaması (timesheet eksikliği)",
          "Kira, faiz veya komisyon gibi istisna kapsamı dışındaki gelirlere muafiyet uygulanması",
          "İdari personel giderlerinin tamamının teknokent faaliyetlerine yüklenerek orantısız avantaj sağlanmaya çalışılması",
        ],
      },
      {
        type: "callout",
        variant: "warning",
        text: "VERGİ DENETİM UYARISI: Teknokent istisnası, Vergi Müfettişleri tarafından en sık incelenen konular arasındadır. Bölge dışında sunulan hizmetlerin muaf tutulması ve gider paylaştırmasının gerçeği yansıtmaması hâlinde %50 vergi ziyaı cezası ile gecikme faizi uygulanabilmektedir. Her proje için ayrıntılı timesheet, görev tanımı ve lokasyon kayıtları tutulması zorunludur.",
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     2. Gelir Vergisi Stopajı Muafiyeti
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "gelir-vergisi-stopaji-muafiyeti",
    baslik: "4691 Kanun'da Gelir Vergisi Stopajı Muafiyeti",
    ozet: "Teknoloji geliştirme bölgelerinde çalışan Ar-Ge ve destek personelinin gelir vergisi stopajı muafiyeti: kimler yararlanabilir, uygulama koşulları, bordro kaydı nasıl yapılır ve beyanname yükümlülükleri.",
    kategori: "Teknokent",
    tarih: "28 Şubat 2025",
    tarihISO: "2025-02-28",
    okumaSuresi: 6,
    yazar: "Uzman Ekibimiz",
    kapakRenk: "from-blue-800 to-blue-600",
    etiketler: [
      "gelir vergisi",
      "stopaj muafiyeti",
      "4691",
      "ar-ge personeli",
      "bordro",
    ],
    icerik: [
      {
        type: "paragraph",
        text: "4691 Sayılı Kanun kapsamında teknoloji geliştirme bölgelerinde çalışan Ar-Ge, tasarım ve destek personelinin ücretleri, belirli koşulların sağlanması hâlinde gelir vergisi stopajından muaf tutulmaktadır. Bu muafiyet hem çalışanın net gelirini artırmakta hem de işverene önemli bir işgücü maliyeti avantajı sağlamaktadır. Muafiyetin doğru uygulanabilmesi için personel sınıflandırması, çalışma belgesi ve bordro kayıt süreçlerinin usulüne uygun yürütülmesi şarttır.",
      },
      {
        type: "heading2",
        text: "Kimler Yararlanabilir?",
      },
      {
        type: "list",
        items: [
          "Ar-Ge personeli: Bölgede yürütülen Ar-Ge projelerinde aktif görev alan araştırmacı, mühendis ve teknikerler",
          "Tasarım personeli: Bakanlıkça onaylı tasarım projelerinde çalışan tasarımcı ve mühendisler",
          "Destek personeli: Ar-Ge ve tasarım faaliyetlerine teknik ya da idari destek sağlayan kişiler (toplam Ar-Ge personelinin %10'unu aşamaz)",
          "Kısmi zamanlı çalışanlar: Bölgede geçirilen çalışma süresiyle orantılı biçimde muafiyetten yararlanır",
          "Doktora öğrencisi statüsündeki araştırmacılar: Tam muafiyet kapsamında değerlendirilebilir",
        ],
      },
      {
        type: "heading2",
        text: "%100 Muafiyet Koşulları",
      },
      {
        type: "paragraph",
        text: "Tam muafiyetten yararlanabilmek için çalışanın bölgede fiziken görev yapması esastır. Bununla birlikte yürürlükteki Cumhurbaşkanlığı kararnameleriyle bölge dışında geçirilen sürenin toplam çalışma süresinin %20'sini aşmaması koşuluyla tüm ücret üzerinden muafiyet uygulanabilmektedir. Uzaktan çalışma düzenlemeleri dönem dönem değişebildiğinden her takvim yılı başında güncel mevzuatın kontrol edilmesi büyük önem taşır.",
      },
      {
        type: "callout",
        variant: "info",
        text: "GÜNCEL DÜZENLEME: Bölge dışı çalışma oranı %20'yi aşmadığı sürece tüm ücret üzerinden stopaj muafiyeti uygulanabilmektedir. Bu oranı aşan durumlarda muafiyet yalnızca bölgede geçirilen süreyle orantılı şekilde hesaplanır. Oran sınırı Cumhurbaşkanlığı kararnamesiyle artırılabileceğinden her dönem takip edilmelidir.",
      },
      {
        type: "heading2",
        text: "Bordro Uygulaması: Adım Adım Yöntem",
      },
      {
        type: "orderedList",
        items: [
          "Teknokent yönetici şirketinden güncel faaliyet belgesi alın; belgeyi her yıl başında yenileyin",
          "Her çalışan için proje bazlı görev tanımını ve bölgedeki çalışma saatlerini belgeleyecek elektronik timesheet sistemi kurun",
          "Muafiyet kapsamındaki ücret matrahını bordro sisteminde ayrı bir ücret kalemi olarak tanımlayın",
          'Her ay muafiyet uyguladığınız stopaj tutarını "ödenmeyen stopaj" olarak muhasebe kayıtlarına yansıtın',
          "Muhtasar ve Prim Hizmet Beyannamesi'nde muafiyet ücretlerini ilgili istisna koduyla beyan edin",
          "Destek personeli sayısının toplam Ar-Ge personelinin %10'unu geçmediğini aylık bazda kontrol edin",
        ],
      },
      {
        type: "heading2",
        text: "Beyanname Düzenleme ve Bildirim Yükümlülükleri",
      },
      {
        type: "paragraph",
        text: 'Gelir vergisi stopaj muafiyeti uygulanan ücretler, her ay düzenlenen Muhtasar ve Prim Hizmet Beyannamesi\'nde "istisna ücret" olarak ayrıca gösterilmelidir. Beyannamenin eksik veya hatalı doldurulması hâlinde ilgili dönemdeki muafiyetin tamamı reddedilebilmekte ve gecikme zammıyla birlikte tarhiyat yapılabilmektedir. Yıl sonu itibarıyla tüm çalışanlara ait muafiyet hesaplamalarını içeren özet raporun hazırlanması da önerilmektedir.',
      },
      {
        type: "callout",
        variant: "warning",
        text: "DİKKAT — DESTEK PERSONELİ SINIRI: Muafiyetten yararlanan destek personeli sayısı, toplam Ar-Ge/tasarım personel sayısının %10'unu aşamaz. Sınırın aşıldığı ayda aşım miktarı kadar personelin muafiyeti düşer ve bu tutara karşılık gelen stopaj farkı gecikme zammıyla birlikte tahakkuk ettirilir. Bu sınır aylık olarak takip edilmelidir.",
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     3. SGK Prim Desteği
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "arge-personeli-sgk-prim-destegi",
    baslik: "Ar-Ge Personelinin SGK Prim Desteği: Hesaplama Rehberi",
    ozet: "5746 ve 4691 sayılı kanunlar kapsamında Ar-Ge ve tasarım merkezi personeline uygulanan %50 SGK işveren hissesi desteği, kimler yararlanır, nasıl hesaplanır, başvuru süreci ve somut örnek hesaplama.",
    kategori: "SGK",
    tarih: "15 Şubat 2025",
    tarihISO: "2025-02-15",
    okumaSuresi: 7,
    yazar: "Uzman Ekibimiz",
    kapakRenk: "from-emerald-700 to-teal-600",
    etiketler: [
      "sgk",
      "prim desteği",
      "5746",
      "4691",
      "ar-ge merkezi",
      "işveren hissesi",
    ],
    icerik: [
      {
        type: "paragraph",
        text: "Ar-Ge faaliyetlerinde istihdam maliyetlerini azaltmaya yönelik en güçlü teşviklerden biri SGK işveren hissesi prim desteğidir. Hem 5746 Sayılı Kanun hem de 4691 Sayılı Kanun kapsamında uygulanan bu destek; kişi başına yılda onlarca bin lira tasarruf sağlamakta ve firmaların nitelikli Ar-Ge istihdamını artırmasına imkân tanımaktadır.",
      },
      {
        type: "heading2",
        text: "Yasal Dayanak: 5746 ve 4691 Kapsamındaki Destekler",
      },
      {
        type: "paragraph",
        text: "5746 Sayılı Kanun kapsamında Ar-Ge merkezi veya tasarım merkezi belgesi bulunan firmalarda çalışan Ar-Ge ve destek personelinin işveren SGK hissesinin %50'si Hazine tarafından karşılanmaktadır. Aynı destek; 4691 Sayılı Kanun kapsamında teknoloji geliştirme bölgelerinde faaliyet gösteren firmalar için de geçerlidir. Bu sayede Ar-Ge merkezi belgesi olmayan ama teknokentte yer alan firmalar da önemli bu avantajdan yararlanabilmektedir.",
      },
      {
        type: "heading2",
        text: "Prim Desteğinden Kimler Yararlanabilir?",
      },
      {
        type: "list",
        items: [
          "5746 kapsamında Ar-Ge merkezi veya tasarım merkezi belgesine sahip firmaların tam zamanlı Ar-Ge personeli",
          "Tasarım merkezlerinde görevli tasarım ve destek personeli",
          "Teknoloji geliştirme bölgesinde (4691 kapsamında) çalışan Ar-Ge ve destek personeli",
          "Ar-Ge projelerinde kısmi zamanlı görevlendirilen çalışanlar (destek orantılı hesaplanır)",
          "Doktora öğrencisi statüsündeki araştırmacılar (ek teşvikler dahil)",
        ],
      },
      {
        type: "heading2",
        text: "%50 Prim Desteğinin Hesaplanması",
      },
      {
        type: "paragraph",
        text: "Destek, işveren SGK hissesinin (prime esas kazancın %15,5'i) yarısı oranında hesaplanmaktadır. Çalışanın prime esas kazancı SGK tavanını aşıyorsa hesaplama tavan üzerinden yapılır. İşveren her ay normal oranın yalnızca yarısını öder; aradaki fark Hazine tarafından doğrudan SGK'ya aktarılır.",
      },
      {
        type: "callout",
        variant: "success",
        text: "Örnek Hesaplama (2024 verileri):\n• Çalışan brüt ücreti: 80.000 TL/ay\n• Prime esas kazanç: 80.000 TL (SGK tavanı altında)\n• İşveren SGK hissesi (%15,5): 80.000 × %15,5 = 12.400 TL\n• %50 Hazine desteği: 12.400 × %50 = 6.200 TL/ay\n• İşverenin ödeyeceği net tutar: 6.200 TL/ay\n• Kişi başına yıllık tasarruf: 6.200 × 12 = 74.400 TL\n• 10 Ar-Ge personeli → yıllık toplam tasarruf: ~744.000 TL",
      },
      {
        type: "heading2",
        text: "Başvuru Süreci ve Gerekli Belgeler",
      },
      {
        type: "orderedList",
        items: [
          "Ar-Ge merkezi veya tasarım merkezi belgesini ya da teknokent faaliyet belgesini edinin ve güncel tutun",
          "SGK e-Bildirge sistemi üzerinden aylık personel bildirgesini zamanında gönderin; Ar-Ge personelini doğru statü koduyla kaydedin",
          "Her çalışan için görev tanımı, projeye atama belgesi ve aylık onaylı timesheet hazırlayın; en az 5 yıl saklayın",
          "Yeni işe alınan Ar-Ge personelini SGK'ya tescil ettirirken ilgili teşvik kodunu bildirin",
          "Her ay Hazine tarafından onaylanan destek tutarını muhasebe kayıtlarınıza yansıtın ve banka dekontuyla mutabık tutun",
          "Yıllık Ar-Ge beyannamesi kapsamında SGK prim destek tutarlarını Sanayi ve Teknoloji Bakanlığı'na raporlayın",
        ],
      },
      {
        type: "callout",
        variant: "info",
        text: "BELGELENDİRME ZORUNLULUĞU: SGK denetimlerinde prim desteği uygulanan her çalışan için şu belgeler hazır bulundurulmalıdır:\n(1) İmzalı iş sözleşmesi\n(2) Ar-Ge projesine ait yazılı görevlendirme belgesi\n(3) Aylık onaylı timesheet (çalışılan saat ve proje kodu bazında)\n(4) Bölgede ya da Ar-Ge merkezinde fiilen çalışıldığını kanıtlayan giriş-çıkış kaydı veya görev belgesi",
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     4. TÜBİTAK 1507 Mali Yönetim
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "tubitak-1507-mali-yonetim-rehberi",
    baslik: "TÜBİTAK 1507 Programında Mali Süreçler ve Raporlama",
    ozet: "TÜBİTAK 1507 KOBİ Ar-Ge Başlangıç Destek Programı kapsamında mali süreçlerin yönetimi, desteklenen gider kalemleri, raporlama zorunlulukları, proje muhasebesi kurulumu ve denetim hazırlığı için kapsamlı rehber.",
    kategori: "TÜBİTAK",
    tarih: "5 Şubat 2025",
    tarihISO: "2025-02-05",
    okumaSuresi: 9,
    yazar: "Uzman Ekibimiz",
    kapakRenk: "from-purple-700 to-indigo-600",
    etiketler: [
      "TÜBİTAK",
      "1507",
      "kobi ar-ge",
      "mali raporlama",
      "proje muhasebesi",
      "hibe",
    ],
    icerik: [
      {
        type: "paragraph",
        text: "TÜBİTAK 1507 KOBİ Ar-Ge Başlangıç Destek Programı, küçük ve orta büyüklükteki işletmelerin ilk Ar-Ge projelerini hayata geçirmelerine destek olmak amacıyla tasarlanmış önemli bir hibe programıdır. Program, onaylanan proje bütçesinin belirli bir bölümünü geri ödemesiz hibe olarak karşılamakta; ancak karşılığında titiz bir mali yönetim ve raporlama süreci gerektirmektedir. Başlangıçtan itibaren doğru kurulan bir proje muhasebesi, hem hibe uyumluluğunu güvence altına alır hem de olası denetim risklerini minimize eder.",
      },
      {
        type: "heading2",
        text: "1507 Programı Nedir?",
      },
      {
        type: "paragraph",
        text: "TÜBİTAK 1507, KOBİ statüsündeki firmaların Ar-Ge faaliyetlerini teşvik etmek amacıyla düzenlenen periyodik başvuruya açık bir hibe programıdır. Onaylanan projelerde uygun maliyetlerin %75'ine kadar geri ödemesiz destek sağlanmakta; proje süresi genellikle 12 ila 24 ay arasında belirlenmektedir. Program, daha önce TÜBİTAK projesi yürütmemiş KOBİ'lere öncelik tanıyarak ilk proje deneyimini kolaylaştırmayı hedeflemektedir.",
      },
      {
        type: "heading2",
        text: "Desteklenen Gider Kalemleri",
      },
      {
        type: "list",
        items: [
          "Ar-Ge personel giderleri: Projede görevli araştırmacı, mühendis ve teknikerlerin brüt ücretleri ve işveren yasal yükümlülükleri",
          "Seyahat giderleri: Proje kapsamındaki yurt içi ve yurt dışı seyahat, konaklama ve ulaşım giderleri (üst sınırlarla)",
          "Alet, teçhizat ve yazılım: Proje için satın alınan makine, cihaz, ölçüm aleti ve lisanslı yazılımlar",
          "Hammadde ve sarf malzemeleri: Ar-Ge çalışmalarında doğrudan kullanılan malzeme maliyetleri",
          "Danışmanlık ve hizmet alımı: Üniversite, araştırma enstitüsü veya uzman firmalardan alınan teknik hizmetler",
          "Prototip ve test giderleri: Geliştirilen ürünün prototipine ve test süreçlerine ait maliyetler",
          "Fikri mülkiyet hakları: Patent başvurusu, tescil ve koruma giderleri",
        ],
      },
      {
        type: "heading2",
        text: "Mali Raporlama Zorunlulukları",
      },
      {
        type: "orderedList",
        items: [
          "Ara dönem harcama raporu: Her 6 ayda bir TÜBİTAK'a sunulacak, dönem giderlerini fatura ve ödeme belgesiyle destekleyen ayrıntılı rapor",
          "Dönem sonu teknik ve mali rapor: Her proje döneminin kapanışında hazırlanacak, gerçekleşen harcamalar ile teknik ilerlemeyi birlikte değerlendiren kapsamlı belge",
          "Fatura–banka dekontu–muhasebe kaydı eşleştirmesi: Tüm harcamaların üçlü mutabakat yöntemiyle belgelenmesi",
          "Bütçe değişikliği başvurusu: Onaylı bütçe kalemleri arasında %20'yi aşan aktarımlar için önceden TÜBİTAK onayı alınması zorunludur",
          "Proje kapanış mali raporu: Tüm harcamaları, bütçe sapmalarını ve nihai sonuçları özetleyen kapanış belgesi",
        ],
      },
      {
        type: "heading2",
        text: "Proje Muhasebesi: Özel Hesap Yapısı",
      },
      {
        type: "paragraph",
        text: "Her TÜBİTAK projesi için mevcut muhasebe planı içinde bağımsız bir maliyet merkezi açılmalıdır. Proje kapsamındaki tüm gelir ve giderler bu merkeze kaydedilmeli; personel ücretlerinin projeye atfedilen kısmı aylık onaylı timesheet'lere dayanarak dağıtılmalıdır. Avans ödemeler ertelenmiş gelir hesabında (358) takip edilmeli, hak edilen hibe tutarı ise gerçekleşen gidere paralel biçimde diğer olağan gelirler (649) hesabına alınmalıdır.",
      },
      {
        type: "callout",
        variant: "info",
        text: "MUHASEBE KAYDI YAPISI:\n• 740 – Proje Personel Gideri (maliyet merkezi: proje kodu)\n• 741 – Proje Malzeme ve Sarf Gideri\n• 742 – Dışarıdan Sağlanan Teknik Hizmetler\n• 358 – Ertelenmiş TÜBİTAK Hibe Geliri (avans için)\n• 649 – Hak Edilen Hibe Tutarı (gerçekleşen gidere göre)\n\nBu yapı denetim raporlamasını ve TÜBİTAK harcama tablolarının hazırlanmasını önemli ölçüde kolaylaştırır.",
      },
      {
        type: "heading2",
        text: "Denetim Hazırlığı: En Sık Sorulan Konular",
      },
      {
        type: "list",
        items: [
          "Personel timesheet'lerinin proje kodu bazında imzalı ve eksiksiz olması; aylık onay döngüsünün oluşturulması",
          "Ekipman alımlarında muayene-kabul tutanağı ve teslim belgesinin fatura ile birlikte arşivlenmesi",
          "Danışmanlık hizmetlerinde sözleşme, faaliyet raporu ve faturanın tek dosyada toplanması",
          "Yurt dışı seyahatlerin katılım belgesi (davetiye, sertifika vb.) ile kanıtlanması",
          "Banka ekstrelerinin fatura ödemeleriyle mutabakatının her dönem yapılarak saklanması",
          "Bütçe sapma raporunun her ara dönemde hazırlanması ve gerekçe notlarının eklenmesi",
        ],
      },
      {
        type: "callout",
        variant: "warning",
        text: "DENETİM UYARISI: TÜBİTAK, proje süresince ve kapanıştan sonra herhangi bir zamanda yerinde denetim yapma hakkını saklı tutar. Usulsüz harcamalar için destek geri istenebilmekte; ilerleyen dönemlerde tüm TÜBİTAK programlarından yararlanma hakkı geçici olarak askıya alınabilmektedir. Tüm proje belgelerinin 10 yıl boyunca eksiksiz muhafaza edilmesi önerilmektedir.",
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     5. 5746 Ar-Ge İndirimi ve Artırımlı İndirim
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "5746-arge-indirimi-artirmali",
    baslik: "5746 Sayılı Kanun'da %100 Ar-Ge İndirimi ve Artırımlı İndirim",
    ozet: "5746 Sayılı Kanun kapsamında Ar-Ge harcamalarının %100'ünün kurumlar vergisi matrahından düşülmesi, artırımlı indirim mekanizması, uygulanabilecek harcama kalemleri, belgelendirme gereksinimleri ve somut hesaplama örnekleri.",
    kategori: "Ar-Ge",
    tarih: "22 Ocak 2025",
    tarihISO: "2025-01-22",
    okumaSuresi: 7,
    yazar: "Uzman Ekibimiz",
    kapakRenk: "from-amber-600 to-orange-500",
    etiketler: [
      "5746",
      "ar-ge indirimi",
      "artırımlı indirim",
      "kurumlar vergisi",
      "ar-ge merkezi",
    ],
    icerik: [
      {
        type: "paragraph",
        text: "5746 Sayılı Araştırma, Geliştirme ve Tasarım Faaliyetlerinin Desteklenmesi Hakkında Kanun, Türkiye'de Ar-Ge yatırımlarını özendirmek amacıyla tasarlanmış kapsamlı bir teşvik çerçevesi sunmaktadır. Bu çerçevenin en güçlü bileşeni; nitelikli Ar-Ge harcamalarının kurumlar vergisi matrahından %100 oranında indirilebilmesidir. Doğru uygulandığında bu mekanizma, yapılan her Ar-Ge harcamasının vergi etkisi bakımından fiilen iki katına çıkmasını sağlamaktadır.",
      },
      {
        type: "heading2",
        text: "Ar-Ge İndirimi Nedir?",
      },
      {
        type: "paragraph",
        text: "Ar-Ge indirimi; 5746 Sayılı Kanun kapsamında yürütülen Ar-Ge, yenilik ve tasarım faaliyetlerine ilişkin harcamaların, normal gider kaydına ek olarak kurumlar vergisi beyannamesinde matrahtan bir kez daha indirilmesine imkân tanıyan bir vergi teşvikidir. Örneğin 1.000.000 TL Ar-Ge harcaması yapan bir firma bu tutarı hem gider olarak kayıtlara almakta hem de ayrıca vergi matrahından düşmektedir. Böylece her 100 TL'lik Ar-Ge harcamasının net maliyeti, kurumlar vergisi etkisiyle yaklaşık 75 TL'ye düşmektedir.",
      },
      {
        type: "heading2",
        text: "%100 İndirimin Uygulanması: Uygun Harcama Kalemleri",
      },
      {
        type: "paragraph",
        text: "İndirimden yararlanabilmek için Sanayi ve Teknoloji Bakanlığı onaylı Ar-Ge Merkezi veya Tasarım Merkezi belgesine sahip olmak ya da teknoloji geliştirme bölgesinde faaliyet göstermek gerekmektedir. İndirim yalnızca kanun kapsamındaki projelere atfedilen ve aşağıdaki kategorilere giren harcamalar için uygulanabilir.",
      },
      {
        type: "list",
        items: [
          "Ar-Ge personel giderleri: Araştırmacı ve teknikerlerin Ar-Ge faaliyetlerine harcadıkları süreyle orantılı ücret ve sosyal güvenlik maliyetleri",
          "Amortismanlar: Münhasıran Ar-Ge faaliyetlerinde kullanılan makine, teçhizat ve demirbaşların yıllık amortisman payları",
          "Kira giderleri: Yalnızca Ar-Ge merkezinde kullanılan mekânlara ait kira ödemeleri",
          "Genel giderler: Ar-Ge merkezine ilişkin ısıtma, aydınlatma, temizlik ve haberleşme giderleri (üst sınırla)",
          "Dışarıdan sağlanan hizmetler: Üniversiteler ve araştırma kuruluşlarından alınan Ar-Ge hizmet bedelleri",
          "Hammadde ve malzeme: Ar-Ge çalışmalarında doğrudan kullanılan malzeme maliyetleri",
        ],
      },
      {
        type: "heading2",
        text: "Artırımlı İndirim: Artan Harcamaya Ek Teşvik",
      },
      {
        type: "callout",
        variant: "info",
        text: "ARTARIMLI İNDİRİM: Bir önceki yıla kıyasla Ar-Ge harcamalarını artıran firmalar ek bir teşvikten daha yararlanmaktadır. Artış tutarının %50'si, standart %100 Ar-Ge indirimine ek olarak ayrıca matrahtan indirilebilmektedir.\n\nÖrnek: Geçen yıl 1.000.000 TL, bu yıl 1.600.000 TL Ar-Ge harcaması yapan firma; 600.000 TL'lik artış üzerinden ek 300.000 TL (600.000 × %50) artırımlı indirim hakkı kazanır.",
      },
      {
        type: "paragraph",
        text: "Artırımlı indirimden yararlanabilmek için önceki yıla ait Ar-Ge harcamalarının muhasebe kayıtlarıyla tam uyum içinde ve eksiksiz biçimde belgelenmesi gerekmektedir. İlk kez Ar-Ge merkezi belgesi alan ya da yeni kurulan firmalar için artırımlı indirimin uygulanış biçimi özellik arz edebilir; bu durumlarda uzman mali müşavir desteği alınması önemle tavsiye edilir.",
      },
      {
        type: "heading2",
        text: "Örnek Hesaplama",
      },
      {
        type: "callout",
        variant: "success",
        text: "Firma Verileri (2024):\n• Ar-Ge harcaması (2023): 1.400.000 TL\n• Ar-Ge harcaması (2024): 2.000.000 TL → Artış: 600.000 TL\n\nMatrahtan İndirimler:\n• %100 Ar-Ge indirimi:            2.000.000 TL\n• Artırımlı indirim (%50 × 600k):   300.000 TL\n• Toplam ek indirim:               2.300.000 TL\n\nVergi Tasarrufu:\n• Ar-Ge indirimi etkisi: 2.300.000 × %25 = 575.000 TL\n• Normal gider etkisi:   2.000.000 × %25 = 500.000 TL (zaten düşüldü)\n• Toplam vergi avantajı: yaklaşık 1.075.000 TL",
      },
      {
        type: "heading2",
        text: "Belgelendirme Gereksinimleri",
      },
      {
        type: "list",
        items: [
          "Sanayi ve Teknoloji Bakanlığı onaylı Ar-Ge Merkezi belgesi ve yıllık faaliyet raporu",
          "Proje bazında hazırlanmış Ar-Ge faaliyet raporu (teknik içerik ve harcama dökümü bir arada)",
          "Her araştırmacının proje ve saat bazında çalışmasını gösteren aylık onaylı timesheet kayıtları",
          "Tüm harcamalara ait fatura, banka dekontu ve muhasebe kaydı eşleşmesi",
          "Üçüncü taraf hizmet alımlarında hizmet sözleşmesi ve teslim/faaliyet raporu",
          "Yıl sonu Ar-Ge harcaması özet tablosu: proje ve gider kalemi bazında hazırlanmış onaylı döküm",
        ],
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     6. Teknokent KDV İstisnası
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "teknokent-firmalari-kdv-istisnasi",
    baslik: "Teknokent Firmalarında KDV İstisnası: Koşullar ve Uygulama",
    ozet: "Teknokent firmalarının yazılım teslimlerinde uygulanan KDV istisnası, yurt içi ve yurt dışı teslimlerin farkı, istisna faturası düzenleme kuralları, KDV istisna belgesi alma süreci ve sık yapılan hatalar.",
    kategori: "Vergi",
    tarih: "10 Ocak 2025",
    tarihISO: "2025-01-10",
    okumaSuresi: 6,
    yazar: "Uzman Ekibimiz",
    kapakRenk: "from-cyan-700 to-sky-600",
    etiketler: [
      "KDV istisnası",
      "yazılım",
      "teknokent",
      "fatura",
      "ihracat",
      "KDVK 17/4-z",
    ],
    icerik: [
      {
        type: "paragraph",
        text: "KDV istisnası, teknokent firmalarının yazılım, Ar-Ge çıktısı ve teknoloji ürünlerini satarken ya da ihraç ederken yararlanabilecekleri önemli bir vergisel avantajdır. Doğru uygulandığında nakit akışına olumlu katkı sağlamakta ve müşterilere rekabetçi fiyat sunma imkânı tanımaktadır. Ancak hatalı uygulama KDV tarhiyatına ve ağır vergi cezalarına yol açabileceğinden kuralların net biçimde anlaşılması kritik önem taşır.",
      },
      {
        type: "heading2",
        text: "Yasal Dayanak: KDVK Madde 17/4-z",
      },
      {
        type: "paragraph",
        text: "3065 Sayılı Katma Değer Vergisi Kanunu'nun 17/4-z maddesi; 4691 Sayılı Kanun kapsamındaki teknoloji geliştirme bölgelerinde faaliyet gösteren mükelleflerin, münhasıran bu bölgelerde ürettikleri yazılım ürünlerinin teslimini KDV'den istisna tutmaktadır. İstisna yurt içi teslimlerin yanı sıra yurt dışına yapılan teslimleri de kapsamakta; ancak iki teslim türünde farklı prosedürler uygulanmaktadır.",
      },
      {
        type: "heading2",
        text: "Yurt İçi ve Yurt Dışı Teslimlerin Farkı",
      },
      {
        type: "paragraph",
        text: "Yurt içi teslimlerde teknokent firmaları, bölgede geliştirdikleri yazılımın kaynak kodunu veya lisans hakkını yurt içindeki müşterilere teslim ederken KDVK 17/4-z kapsamındaki istisnadan yararlanabilir. Yurt dışı teslimlerde ise ihracat istisnası (KDVK Madde 11-12) öncelikli olarak uygulanmakta; bu durum firmalara yüklenilen KDV'yi iade alma hakkı tanımaktadır. İhracat yoluyla elde edilen KDV iadesi, özellikle büyük hacimli projelerde ciddi miktarda nakit akışı iyileşmesi sağlamaktadır.",
      },
      {
        type: "callout",
        variant: "info",
        text: 'KRİTİK AYRIMA DİKKAT: Yazılımın "teslimi" (lisans veya kaynak kodu devri) ile "hizmet" niteliğindeki faaliyetler (yazılım geliştirme hizmet sözleşmesi, bakım-destek, danışmanlık) KDV açısından farklı değerlendirilir. 17/4-z istisnası yalnızca "teslim" niteliğindeki işlemler için geçerlidir; hizmet niteliğindeki faaliyetler için ayrı istisna hükümleri veya %20 genel KDV uygulaması söz konusu olabilir.',
      },
      {
        type: "heading2",
        text: "İstisna Faturasının Düzenlenmesi",
      },
      {
        type: "orderedList",
        items: [
          'Faturada "4691 Sayılı Kanun kapsamında KDV\'den istisnadır (KDVK Mad. 17/4-z)" ibaresini açıkça yazın',
          "Teslim edilen yazılım ürününün adını, sürüm numarasını ve lisans kapsamını net biçimde tanımlayın",
          "Yurt dışı teslimlerde faturayı alıcının ülkesinin para biriminde veya USD/EUR olarak düzenleyebilirsiniz; kur bilgisini mutlaka ekleyin",
          "E-fatura veya e-arşiv sistemi üzerinden düzenleme yapıyorsanız ilgili senaryo kodunu (ihracat veya tam istisna) doğru seçin",
          'KDV hesaplamayın; faturada istisna satırı "0,00 TL KDV" olarak görünmelidir',
          "Gümrük çıkışı gerektiren fiziksel teslimlerde gümrük beyanname numarasını fatura açıklamasına ekleyin",
        ],
      },
      {
        type: "heading2",
        text: "KDV İstisna Belgesi ve Yetki Belgesi",
      },
      {
        type: "paragraph",
        text: 'Belirli istisna türlerinde alıcının vergi dairesinden "istisna belgesi" alarak satıcıya ibraz etmesi gerekmektedir. Teknokent 17/4-z istisnasında bu belge her işlemde zorunlu olmamakla birlikte, alıcının büyük ölçekli kamu kurumu veya belirli özel sektör alıcısı olduğu durumlarda ek belgeler talep edilebilmektedir. Her dönem güncellenen KDV Genel Uygulama Tebliği bu konudaki temel referans kaynağıdır.',
      },
      {
        type: "heading2",
        text: "Sık Yapılan Hatalar",
      },
      {
        type: "list",
        items: [
          'Yazılım "hizmet" sözleşmesi kapsamındaki işlemlerin yanlışlıkla "teslim" istisnasıyla faturalandırılması',
          "Teknokent dışında üretilen veya tamamlanan yazılımların bölge istisnasından yararlandırılmaya çalışılması",
          "Yazılım lisansıyla birlikte sunulan kurulum, eğitim ve destek hizmetlerinin istisna kapsamına dahil edilmesi",
          "E-fatura sisteminde hatalı senaryo kodu seçilmesi sonucu otomatik KDV hesaplanması",
          "İhracat KDV iadesi için gereken belgelerin (gümrük beyannamesi, döviz alım belgesi, aracı banka yazısı) zamanında toplanmaması",
          "KDV beyannamesinin ilgili tam istisna satırına eksik ya da hatalı kayıt girilmesi",
        ],
      },
      {
        type: "callout",
        variant: "warning",
        text: "KDV TARHİYAT RİSKİ: Hatalı KDV istisnası uygulaması tespit edildiğinde KDV aslına ek olarak %50 vergi ziyaı cezası ve gecikme faizi tahakkuk ettirilmektedir. Özellikle yurt içi yazılım teslimleri için istisnayı uygularken mutlaka bir mali müşavirle birlikte çalışın; her işlem için yazılı hukuki dayanak oluşturun ve belgeleyerek saklayın.",
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     7. TÜBİTAK STAR Programı: Stajyer Araştırmacılar İçin Sıfır Maliyet Desteği
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "tubitak-star-stajyer-arastirmaci-bursu",
    baslik: "TÜBİTAK STAR Programı: Projelerinize Sıfır Maliyet ile Dinamik Ekip",
    ozet: "TÜBİTAK 2247-C Stajyer Araştırmacı Burs Programı (STAR), destekli Ar-Ge projelerine katılacak lisans öğrencilerine burs sağlar. Proje yürütücüleri için sıfır bütçe yükü, operasyonel destek ve gelecek yetenekleri seçme şansı sunan bu program hakkında detaylı rehber.",
    kategori: "TÜBİTAK",
    tarih: "20 Mart 2025",
    tarihISO: "2025-03-20",
    okumaSuresi: 7,
    yazar: "Saadet Durukan",
    etiketler: ["TÜBİTAK", "STAR Programı", "stajyer", "burs", "Ar-Ge"],
    kapakRenk: "from-purple-700 to-indigo-600",
    icerik: [
      {
        type: "paragraph",
        text: "TÜBİTAK STAR Programı (2247-C Stajyer Araştırmacı Burs Programı), TÜBİTAK tarafından desteklenen Ar-Ge projelerine katılacak nitelikli lisans öğrencilerine aylık burs sağlayan bir destek mekanizmasıdır. Proje yürütücüsü açısından bakıldığında, bu program projelerinize dinamik insan gücü katarken bütçe yükü getirmeyen benzersiz bir fırsattır.",
      },
      {
        type: "heading2",
        text: "STAR Bursiyerinin Proje Yürütücüsüne Sağladığı Avantajlar",
      },
      {
        type: "list",
        items: [
          "Burs Yükü Yok: Öğrencinin aylık burs tutarı doğrudan TÜBİTAK tarafından ödenir, proje bütçesinden tek kuruş çıkmaz.",
          "Operasyonel Destek: Literatür taraması, veri girişi, laboratuvar çalışmaları gibi rutin görevlerde hız kazanırsınız.",
          "Gelecek Yetenekleri Seçme: Başarılı stajyer, mezuniyet sonrası Yüksek Lisans, Doktora veya tam zamanlı Ar-Ge personeli olarak işletmenize katılabilir.",
          "Akademik Prestij: TÜBİTAK STAR bursiyeri yetiştiren bir proje yürütücüsü olmak, kurumsal görünürlüğü artırır.",
        ],
      },
      {
        type: "heading2",
        text: "Proje Uygunluğu Şartları",
      },
      {
        type: "paragraph",
        text: "Her proje STAR bursiyeri alamaz. Projenizin şu kriterleri karşılaması gerekir:",
      },
      {
        type: "list",
        items: [
          "TÜBİTAK Destekli Proje: Yürütülen projenizin TÜBİTAK (1001, 1003, 1004, 1007, 1501, 1507, 1509 vb. çağrılar) tarafından desteklenmesi veya TÜBİTAK Merkez/Enstitülerinde yürütülmesi zorunludur.",
          "Aktif Proje Durumu: Proje aktif olmalı ve burs dönemi boyunca devam etmelidir.",
          "Kontenjan Limiti: Her projenin büyüklüğüne göre alabileceği öğrenci sayısı sınırlıdır (genelde 1-5 kişi).",
        ],
      },
      {
        type: "heading2",
        text: "Başvuru Süreci",
      },
      {
        type: "orderedList",
        items: [
          "TÜBİTAK STAR Portalına Giriş: Proje yürütücüsü olarak sisteme giriş yapın.",
          "Kontenjan Talep: 'STAR Bursiyeri Almak İstiyorum' şeklinde talepte bulunun.",
          "Proje Onayı: Projenizin öğrenci kontenjanını sistem üzerinden onaylayın.",
          "Aday Listesi: Uygun adaylar portaldan işlenmeye hazır hale gelir.",
          "Seçim ve Yerleştirme: Seçilen bursiyerler projenize atanır ve burs başlar.",
        ],
      },
      {
        type: "callout",
        variant: "tip",
        text: "Burs tutarları yıllık olarak güncellenir. 2025-2026 döneminde her stajyer için ortalama 5.000-8.000 TL aylık burs öngörülmektedir. Bu rakamlar TÜBİTAK tarafından açıklanacak güncel duyuruyla belirlenecektir.",
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     8. 2026 KVKK Uyum Bülteni: Yeni Riskler ve Stratejik Adımlar
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "2026-kvkk-uyum-bulten-yeni-riskler",
    baslik: "2026 KVKK Uyum Bülteni: 23.5 Milyon TL Ceza Sınırı ve Yeni Riskler",
    ozet: "2026 yılında KVKK ceza oranları yeniden değerleme oranıyla güncellenmiş, üst limit 23.5 Milyon TL'ye yükselmiştir. Veri koruma artık operasyonel maliyet değil, şirket sürekliliği meselesidir. Yurt dışı aktarım, web sitesi uyumu ve teknik tedbirler konusundaki güncel rehber.",
    kategori: "Mevzuat",
    tarih: "25 Şubat 2025",
    tarihISO: "2025-02-25",
    okumaSuresi: 9,
    yazar: "Saadet Durukan",
    etiketler: ["KVKK", "veri koruma", "ceza", "2026", "uyumluluk"],
    kapakRenk: "from-red-700 to-pink-600",
    icerik: [
      {
        type: "paragraph",
        text: "2026 yılı, Kişisel Verileri Koruma Kanunu (KVKK) uygulamalarında bir dönüm noktasıdır. Yeniden değerleme oranlarıyla güncellenen 23.5 Milyon TL üzerindeki üst limit cezaları, veri korumayı bir 'operasyonel maliyet' olmaktan çıkarıp, bir 'şirket sürekliliği' meselesine dönüştürmüştür.",
      },
      {
        type: "heading2",
        text: "2026 Yılı Güncel Ceza Tablosu",
      },
      {
        type: "paragraph",
        text: "Veri sorumluları için risk baremleri 2026 yılında aşağıdaki şekilde revize edilmiştir:",
      },
      {
        type: "list",
        items: [
          "Aydınlatma Yükümlülüğü İhlali: 25.000 TL - 1.250.000 TL (Web sitesi ve form eksikliği)",
          "Veri Güvenliği İhlali: 120.000 TL - 23.500.000 TL (Siber saldırı, sızıntılar)",
          "Kurul Kararına Aykırılık: 115.000 TL - 7.800.000 TL (Denetim sonrası eylemsizlik)",
          "VERBİS Kayıt/Bildirim Eksikliği: 5.000 TL - 7.800.000 TL (Güncellenmemiş envanter)",
        ],
      },
      {
        type: "heading2",
        text: "Kritik Gelişme: Yurt Dışı Veri Aktarımı",
      },
      {
        type: "paragraph",
        text: "2024 ortasında başlayan geçiş süreci 2026 itibarıyla tamamen oturmuştur. Şirketlerin en büyük riski burada yatmaktadır: Yurt dışına (bulut sunucusu, e-posta hizmeti, CRM sistemi vb.) veri aktarımında Kişisel Verileri Koruma Kurulu tarafından yayımlanan Standart Sözleşmeleri imzalamak ve 5 iş günü içinde Kurula bildirmek zorunludur.",
      },
      {
        type: "callout",
        variant: "warning",
        text: "KRITIK RİSK: Sadece bildirim yapılmaması dahi, veri sızıntısı olmasa bile milyonluk idari para cezalarına yol açabilmektedir. Google Workspace, Microsoft 365, Salesforce vb. popüler yazılımlar kullanan her şirketi bu risk kapsamaktadır.",
      },
      {
        type: "heading2",
        text: "Web Sitesi ve Çerez (Cookie) Denetimleri",
      },
      {
        type: "paragraph",
        text: "2026 yılında Kurul, kullanıcı deneyimini (UX) manipüle eden tasarımlara karşı sıfır tolerans politikası izlemektedir. Açık rıza mekanizması 'Hepsini Kabul Et' butonu kadar 'Hepsini Reddet' butonunun da eşit görünürlükte ve erişebilirlikte olmasını gerektirmektedir.",
      },
      {
        type: "heading2",
        text: "Şirketiniz İçin Acil Eylem Planı",
      },
      {
        type: "orderedList",
        items: [
          "Mevcut Durum Analizi: 2023-2024 döneminde hazırlanan KVKK metinlerinin 2026 mevzuatına uygunluğunu denetleyin.",
          "VERBİS Kontrolü: Şirketinizdeki yeni yazılımlar, departman değişiklikleri ve veri akışlarının VERBİS sistemine yansıtılması.",
          "Teknik Tedbirler: Log kayıtlarının tutulması, periyodik sızma testleri ve çalışan farkındalık eğitimleri.",
        ],
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     9. 2026 Kurumlar Vergisi Beyanı: Yeni Düzenlemeler ve Stratejiler
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "2026-kurumlar-vergisi-yeni-duzenlemeler",
    baslik: "2026 Kurumlar Vergisi Beyanı: 7524 Sayılı Kanun ve Asgari Vergi Uyumu",
    ozet: "2026 kurumlar vergisi beyannamesinde en kapsamlı değişiklik Yurt İçi Asgari Kurumlar Vergisi (YAKV) uygulamasıdır. Kurumların ne kadar istisna ve indirim alırsa alsın, vergileri matrahın %10'unun altına düşemeyecektir. Yatırım teşvikleri, binek araç giderleri ve uyumlu mükellef indirimi hakkında detaylı rehber.",
    kategori: "Vergi",
    tarih: "15 Şubat 2025",
    tarihISO: "2025-02-15",
    okumaSuresi: 10,
    yazar: "Saadet Durukan",
    etiketler: ["kurumlar vergisi", "7524", "asgari vergi", "2026", "beyan"],
    kapakRenk: "from-blue-800 to-indigo-700",
    icerik: [
      {
        type: "paragraph",
        text: "2026 yılı kurumlar vergisi beyanname dönemi (2025 hesap dönemi kazançları için), vergi mevzuatımızda son yıllarda yapılan en kapsamlı değişikliklerin (7524 sayılı Kanun vb.) sahaya indiği kritik bir dönemdir.",
      },
      {
        type: "heading2",
        text: "Yurt İçi Asgari Kurumlar Vergisi (YAKV) - En Önemli Değişiklik",
      },
      {
        type: "paragraph",
        text: "2026 yılının en önemli değişikliği, kurumların çok sayıda istisna ve indirimden yararlansa dahi ödeyecekleri verginin belli bir sınırın altına düşemeyecek olmasıdır.",
      },
      {
        type: "callout",
        variant: "info",
        text: "ASGARI VERGİ KURALI: Hesaplanan kurumlar vergisi, indirim ve istisnalar düşülmeden önceki kurum kazancının (Ticari Bilanço Karı + KKEG) %10'undan az olamaz. Yeni kurulan şirketler ilk 3 yıl muaftır.",
      },
      {
        type: "heading2",
        text: "2026 Kurumlar Vergisi Oranları",
      },
      {
        type: "list",
        items: [
          "Genel Oran: %25",
          "Finans Kuruluşları (Bankalar vb.): %30",
          "İhracat Yapan Kurumlar: %20 (5 puan indirimli)",
          "İmalatçılar (Sanayi Sicil Belgeli): %24 (1 puan indirimli)",
          "Yap-İşlet-Devret ve KÖİ Projeleri: %30",
        ],
      },
      {
        type: "heading2",
        text: "Binek Otomobillere İlişkin Gider Sınırları",
      },
      {
        type: "paragraph",
        text: "2026 yılı sınırları güncellenmiştir:",
      },
      {
        type: "list",
        items: [
          "Aylık Kira Üst Sınırı: 46.000 TL",
          "Amortisman Gider Sınırı: 1.200.000 TL (KDV+ÖTV dahil)",
          "Gider Yazılabilen Pay: Araç giderlerinin sadece %70'i gider yazılabilir, %30'u KKEG olarak kaydedilmelidir.",
        ],
      },
      {
        type: "heading2",
        text: "Uyumlu Mükellef İndirimi",
      },
      {
        type: "paragraph",
        text: "Beyannamesini zamanında veren ve borcu olmayan mükellefler için uygulanan %5 vergi indirimi sınırı 2026 yılı için 12.000.000 TL'ye yükseltilmiştir. Bu limitteki kurumlar tam %5 indirimden yararlanabilirler.",
      },
      {
        type: "callout",
        variant: "tip",
        text: "Beyanname Verme Süresi: 1 Nisan 2026 – 30 Nisan 2026. Özel bir uzatma gelmediği sürece bu tarihte bitiş yapılır.",
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     10. İhracat ve Yatırım Teşvikleri: 2026 Mali Rehberi
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "2026-ihracat-yatirim-tesivik-rehberi",
    baslik: "İhracat Yapan Şirketler ve Teknokent Firmalarının Vergi Teşvikleri (2026)",
    ozet: "Teknokent, Ar-Ge merkezi, ihracat yapan ve yatırım teşvik belgesi alan şirketler için 2026 yılında uygulanacak vergi indirimleri, kazanç istisnasları ve harcama destekleri detaylı rehberi.",
    kategori: "Vergi",
    tarih: "10 Şubat 2025",
    tarihISO: "2025-02-10",
    okumaSuresi: 8,
    yazar: "Saadet Durukan",
    etiketler: ["ihracat", "teşvik", "Ar-Ge", "teknokent", "vergi indirimi"],
    kapakRenk: "from-green-700 to-emerald-600",
    icerik: [
      {
        type: "heading2",
        text: "1. İhracat Yapan Şirketler İçin Teşvikler",
      },
      {
        type: "paragraph",
        text: "Sadece mal ihracatı değil, hizmet ihracatı da çok ciddi avantajlar sunmaktadır.",
      },
      {
        type: "list",
        items: [
          "5 Puanlık Vergi İndirimi: İhracattan elde edilen kazançlara uygulanan kurumlar vergisi oranı %25 yerine %20 olarak uygulanır.",
          "Hizmet İhracatı Kazanç İstisnası (%80): Yurt dışındaki müşterilere verilen mimarlık, mühendislik, yazılım, tasarım, veri depolama gibi hizmetlerden elde edilen kazancın %80'i vergiden istisnadır.",
          "Kritik Şart: Bu kazancın beyanname verme tarihine kadar Türkiye'ye getirilmiş olması zorunludur.",
        ],
      },
      {
        type: "heading2",
        text: "2. Yazılım, Bilişim ve Teknopark Teşvikleri",
      },
      {
        type: "paragraph",
        text: "Teknoloji Geliştirme Bölgeleri (TGB) ve Ar-Ge merkezleri için kurallar daha sıkı hale geldi ancak avantajlar devam ediyor.",
      },
      {
        type: "list",
        items: [
          "Teknopark Kazanç İstisnası: Bölgede yürütülen yazılım ve Ar-Ge faaliyetlerinden elde edilen kazançlar kurumlar vergisinden istisnadır.",
          "Geri Alınan %2'lik Fon: Yıllık 1.000.000 TL ve üzerinde istisna kazanç elde eden mükellefler, bu kazancın %2'sini girişim sermayesi yatırım fonu alımı gibi yöntemlerle yatırıma yönlendirmek zorundadır.",
          "TÜBİTAK ve AB Destekleri: Ar-Ge projesi kapsamında alınan hibeler 5 yıl boyunca vergiye tabi olmaz.",
        ],
      },
      {
        type: "heading2",
        text: "3. Yatırım Teşvik Belgesi (YTB) İndirimleri",
      },
      {
        type: "paragraph",
        text: "Yeni makine alımı, fabrika inşası veya kapasite artırımı yaptıysanız:",
      },
      {
        type: "list",
        items: [
          "İndirimli Kurumlar Vergisi: Yatırım döneminde diğer faaliyetlerden elde edilen kazançlara da uygulanabilen indirimli oranlardan yararlanabilirsiniz.",
          "Yatırıma Katkı Tutarı: Yatırım tutarının belirli bir yüzdesi (%30'u) ödeyeceğiniz vergiden mahsup edilir.",
        ],
      },
      {
        type: "callout",
        variant: "warning",
        text: "2026 yılında bu mahsup işleminin Asgari Kurumlar Vergisi (%10) engelini aşması için özel hesaplamalar yapılmalıdır. Mali müşaviriniz ile birlikte bu analizi yapınız.",
      },
      {
        type: "heading2",
        text: "4. Yeşil Dönüşüm ve Karbon Vergisi Hazırlığı",
      },
      {
        type: "paragraph",
        text: "2026 yılı, AB ticaretiyle ilgili 'Sınırda Karbon Düzenleme Mekanizması'nın (SKDM) mali yükümlülüklerinin başladığı yıldır. Güneş enerjisi ve rüzgar enerjisi yatırımları için sağlanan teşvik belgeleri, sadece vergi indirimi değil, finansman kolaylığı da sağlamaktadır.",
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     11. TÜBİTAK BİGG Programı: 1.350.000 TL Yatırım ve Mali Disiplin
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "tubitak-bigg-1-350-000-tl-yatirim-mali-disiplin",
    baslik: "TÜBİTAK BİGG Programı: 1.350.000 TL Yatırım ile Girişimi Kuruştur",
    ozet: "TÜBİTAK 1812 BİGG Programı, teknolojik girişimcilere %3 hisse karşılığında 1.350.000 TL yatırım desteği sağlar. Program kapsamı, hakemler tarafından aranan 'Sihirli Anahtar Kelimeler', mali yönetim kuralları ve başvuru stratejileri hakkında uzman rehberi.",
    kategori: "TÜBİTAK",
    tarih: "5 Şubat 2025",
    tarihISO: "2025-02-05",
    okumaSuresi: 11,
    yazar: "Saadet Durukan",
    etiketler: ["TÜBİTAK BİGG", "1812", "girişim", "yatırım", "mali yönetim"],
    kapakRenk: "from-yellow-700 to-orange-600",
    icerik: [
      {
        type: "paragraph",
        text: "TÜBİTAK BİGG (Birinci Aşama Girişim Geliştirme) Programı 1812, teknolojik girişimcilerin hayallerini gerçeğe dönüştürmek için 1.350.000 TL yatırım desteği sağlamaktadır.",
      },
      {
        type: "heading2",
        text: "Program Özeti ve Kimler Başvurabilir?",
      },
      {
        type: "list",
        items: [
          "Yatırım Miktarı: %3 hisse karşılığında 1.350.000 TL",
          "Temiz Teknoloji Bonus: GCIP kapsamındaki enerji/su verimliliği projelerine 2.250.000 TL'ye kadar ek destek",
          "Hedef Kitle: Öğrenciler, mezunlar ve henüz şirket ortağı olmayan vizyoner girişimciler",
          "Son Başvuru Tarihi: 20 Mart 2026",
        ],
      },
      {
        type: "heading2",
        text: "Hakemler Tarafından Aranan 'Sihirli Anahtar Kelimeler'",
      },
      {
        type: "heading3",
        text: "1. Teknik Derinlik ve Yenilikçilik",
      },
      {
        type: "list",
        items: [
          "Özgün Algoritma: Mevcut çözümlerden matematiksel/yapısal farkinizi vurgulayın.",
          "İthal İkamesi: 'Yurt dışından alınan X ürününü yerli imkanlarla üreteceğiz' - Altın değerindedir!",
          "Disiplinler Arası Yaklaşım: Projenin yazılım + donanım + temel bilimlerle bağını kurun.",
        ],
      },
      {
        type: "heading3",
        text: "2. Ticarileşme ve Pazar Analizi",
      },
      {
        type: "list",
        items: [
          "Ölçeklenebilirlik: 'Bu model Türkiye'de değil, küresel pazarda da büyüyebilir.'",
          "Giriş Bariyeri: 'Rakiplerimizin bizi kopyalaması zordur çünkü [Patent/Know-how] sahibiyiz.'",
          "MVP (Minimum Uygulanabilir Ürün): 'İlk 6 ayda MVP'yi çıkartıp ilk siparişi almayı hedefliyoruz.'",
          "Pazar Doğrulama: 'Potansiyel 10 müşteri ile görüştük, 3'ünden niyet mektubu aldık.' (%50 öne çıkarır)",
        ],
      },
      {
        type: "heading2",
        text: "Mali ve Operasyonel Gerçekçilik",
      },
      {
        type: "list",
        items: [
          "Maliyet Etkinlik: Bütçe kalemleri piyasa rayiç bedelleri gözetilerek hazırlanmış olmalıdır.",
          "Risk Yönetimi: Teknik ve mali riskler öngörülmüş, B planları oluşturulmuştur.",
          "Nitelikli İstihdam: Yatırım ile X adet yüksek lisans/doktora mezunu Ar-Ge personeli istihdam edilecektir.",
        ],
      },
      {
        type: "callout",
        variant: "warning",
        text: "HAKEMLERİN KIRMIZI ÇİZGİSİ: 'Rakibimiz yok' derseniz pazarın olmadığını gösterirsiniz. 'Her şeyi biz yapacağız' derseniz inandırıcılığı kaybedersiniz. Belirsiz bütçe yazarsanız onay alamazsınız.",
      },
      {
        type: "heading2",
        text: "Mali Yönetim: Parayı Almak Yetmez, Yönetmek Gerekir",
      },
      {
        type: "paragraph",
        text: "Yatırımı aldığınız gün, aslında profesyonel bir Mali Yönetim sürecine girmiş olursunuz. TÜBİTAK'ın ortağınız olduğu bu yolda harcamaların şeffaf raporlanması zorunludur.",
      },
      {
        type: "orderedList",
        items: [
          "Şirketleşme: Mükemmeliyet mührü sonrası hızla şirket kurulumu",
          "Mali Müşavir Seçimi: SMMM/YMM seçimi ve anlaşması",
          "Harcama Disiplini: Her kuruşun fatura ve banka dekontu ile eşleşmesi",
          "AGY 500 Formları: Günlük harcama kayıtları",
        ],
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     12. TÜBİTAK Proje Harcamaları ve Mali Raporlama Rehberi
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "tubitak-proje-harcamalari-mali-raporlama",
    baslik: "TÜBİTAK Proje Harcamaları: Mali Raporlama Rehberi ve Sık Yapılan Hatalar",
    ozet: "Ar-Ge projelerinde teknik başarı %50, mali raporlama da %50'dir. SMMM/YMM seçimi, harcama kalemleri, Adam/Ay oranları, yerli malı belgeleri ve AGY 500 formları hakkında detaylı rehber. Doğru raporlanmayan harcama, öz kaynaktan verilmiş tavizdir.",
    kategori: "Ar-Ge",
    tarih: "1 Şubat 2025",
    tarihISO: "2025-02-01",
    okumaSuresi: 10,
    yazar: "Saadet Durukan",
    etiketler: ["TÜBİTAK", "mali raporlama", "Ar-Ge", "harcama", "SMMM"],
    kapakRenk: "from-indigo-700 to-blue-600",
    icerik: [
      {
        type: "paragraph",
        text: "Ar-Ge projelerinde teknik başarı (kod yazmak, prototip üretmek) sürecin sadece yarısıdır. Kalan %50, bu harcamaların mali mevzuata uygun şekilde belgelenmesidir. Doğru raporlanmayan her harcama, firmanın öz kaynaklarından verilen bir tavizdir.",
      },
      {
        type: "heading2",
        text: "SMMM mi, YMM mi? - Müşavir Yetki Sınırları",
      },
      {
        type: "paragraph",
        text: "Birçok projede sadece YMM zorunluluğu olduğu sanılır, ancak mevzuat belirli sınırlar dahilinde SMMM'lere de yetki vermektedir:",
      },
      {
        type: "list",
        items: [
          "SMMM Yetki Sınırı: Belirlenen bütçe limitlerinin altında kalan projeler için harcama belgelerinin uygunluğunu SMMM onaylayabilir.",
          "YMM Zorunluluğu: Proje bütçesi limitleri aştığında tam tasdik raporu için YMM mührü şarttır.",
          "Ortak Sorumluluk: Her iki müşavir de harcamaların doğruluğundan TÜBİTAK'a karşı müteselsilen sorumludur.",
        ],
      },
      {
        type: "heading2",
        text: "Harcama Kalemleri ve Kritik Kontroller",
      },
      {
        type: "heading3",
        text: "Personel Giderleri (G011)",
      },
      {
        type: "list",
        items: [
          "Adam/Ay (A/A) Oranı: Personelin projeye ayırdığı vakit (En fazla 1.0)",
          "Belgeleme: Bordro + Banka Dekontu + Aylık İmzalı Zaman Çizelgesi",
          "5746 Kanunu: SGK ve vergi muafiyetleri net tutardan düşülmelidir",
        ],
      },
      {
        type: "heading3",
        text: "Alet, Teçhizat ve Yazılım (G012)",
      },
      {
        type: "list",
        items: [
          "Amortisman: Sadece proje süresine isabet eden yıpranma payı desteklenir",
          "Yerli Malı Belgesi: +%15 ek destek avantajı için mutlaka sisteme yüklenmelidir",
          "Sıfır Alımlar: Faturalı ilk satın alımlar desteklenir",
        ],
      },
      {
        type: "heading3",
        text: "Hizmet Alımı ve Seyahat (G014-G015)",
      },
      {
        type: "list",
        items: [
          "Hizmet Alımları: Toplam bütçenin %20'sini geçmemelidir",
          "Seyahat Belgeleri: Fatura yetmez; uçak biniş kartları (boarding pass) dosyada bulunmalıdır",
        ],
      },
      {
        type: "heading2",
        text: "Sık Yapılan Hatalar ve Çözümler",
      },
      {
        type: "list",
        items: [
          "Elden ödeme veya nakit avans: Maaşların bankadan ödenmiş olması zorunludur.",
          "Proje bitişinden sonra kesilen fatura: Faturaların proje süresi içinde olması şarttır.",
          "Açıklamasız havaleler: Fatura No'sunun dekontta yazılması gerekir.",
          "Adam/Ay oranı >1.0: Personelin proje başka işlerinde de görev yapıp yapmadığını belgeleyin.",
        ],
      },
      {
        type: "callout",
        variant: "tip",
        text: "REHBERLİKTE UNUTMAYIN: Mali müşavirlerin denetimi bir engel değil, projenizin finansal sağlamlığını tescilleyen bir kalite kontrol mekanizmasıdır. Raporlama sürecini angarya değil, projenin finansal sigortası olarak görün.",
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     13. 2026 Gelir Vergisi Beyanı: Stratejik Veri Yönetimi
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "2026-gelir-vergisi-beyan-donemi-strateji",
    baslik: "2026 Gelir Vergisi Beyan Dönemi: Görünmez İade Hakları ve Optimizasyon",
    ozet: "Mart 2026 sadece bir takvim yaprağı değil; 2025 yılında harcadığınız emeğin mali bilançosunu çıkarma dönemidir. Ücret geliri, kira gelirleri, Eurobond faizi, değer artış kazançları - hepsi ayrı uzmanlık, tek bir beyanname. Görünmez iade haklarını bulun ve ödemediğiniz vergileri geri alın.",
    kategori: "Vergi",
    tarih: "20 Ocak 2025",
    tarihISO: "2025-01-20",
    okumaSuresi: 9,
    yazar: "Saadet Durukan",
    etiketler: ["gelir vergisi", "2026", "iade", "eğitim", "sağlık"],
    kapakRenk: "from-teal-700 to-cyan-600",
    icerik: [
      {
        type: "paragraph",
        text: "Mart 2026 gelir vergisi beyan dönemi, 2025 yılında harcadığınız emeğin, yaptığınız yatırımların ve aldığınız risklerin mali bilançosunu çıkarma dönemidir. Birçok mükellef, yasal hakları olan indirimleri doğru yönetemediği için fazladan vergi yüküyle karşılaşmakta veya iade haklarını kaçırmaktadır.",
      },
      {
        type: "heading2",
        text: "Neleri Sorgulamalıyız?",
      },
      {
        type: "list",
        items: [
          "Birden fazla işverenden alınan ücretlerin kümülatif analizi yapıldı mı?",
          "Kira gelirlerinde 'Gerçek Gider' yöntemiyle ne kadar tasarruf edilebilir?",
          "Eurobond ve menkul kıymet gelirlerinde istisna sınırları nasıl optimize edilir?",
          "Eğitim ve sağlık harcamaları sadece gider midir? Yoksa vergi iadesine giden yol mudur?",
        ],
      },
      {
        type: "heading2",
        text: "Eğitim ve Sağlık Harcamalarında Gizli İade Hakkı",
      },
      {
        type: "paragraph",
        text: "Eğitim ve sağlık harcamaları sadece gider değildir. Doğru yönetildiğinde vergi İadesine giden yoldur. Ancak %10 sınırı ve yerellik şartlarını doğru analiz etmeniz gerekir.",
      },
      {
        type: "heading2",
        text: "Kira Gelirlerinde: Götürü mü, Gerçek mi?",
      },
      {
        type: "paragraph",
        text: "Kira gelirlerinde stratejik karar %15-20 fark yaratabilir. Götürü gider kolaydır, ancak Gerçek Gider kazandırır. Amortisman, faiz ve onarım giderlerinizi optimize ettiniz mi?",
      },
      {
        type: "callout",
        variant: "warning",
        text: "YANLIŞ BİLİNEN DOĞRULAR: Okul faturasındaki yemek kalemini 'içtihat' ile indirim konusu yapabileceğinizi biliyor muydunuz? Ancak dikkat: 2027'nin erken kaydını bugün indirmeye çalışmak bir mali risk yönetimi hatasıdır!",
      },
      {
        type: "heading2",
        text: "Beyan Döneminde Yapılacaklar (Check-List)",
      },
      {
        type: "orderedList",
        items: [
          "Tüm gelir kaynaklarınızı analiz edin (ücret, kira, faiz, değer artışı vb.)",
          "Her gelir unsuru için ayrı vergi muamelesi araştırın",
          "Harcamaların %10 sınırına uyup uymadığını kontrol edin",
          "Geçmiş yıllardan kalan zarar varsa bu yıla mahsup edin",
          "Uyumlu mükellef indiriminden yararlanabilir misiniz kontrol edin",
          "Mali müşavirinizle birlikte stratejik bir iade planı oluşturun",
        ],
      },
      {
        type: "paragraph",
        text: "Vergi süreçlerinde başarı; beyan döneminde değil, yıl boyu süren veri yönetimiyle mümkündür. Şimdi başlayın, Mart'ında hazır olun.",
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     14. IPARD III Destekleri: Tarım ve Kırsal Kalkınma Yatırımları
  ───────────────────────────────────────────────────────────────────────── */
  {
    slug: "ipard-iii-destekleri-tarim-kirsal-kalkinma",
    baslik: "IPARD III Destekleri: Tarım ve Kırsal Kalkınma Yatırımlarında Hibe Rehberi",
    ozet: "Avrupa Birliği ve Tarım ve Orman Bakanlığı ortaklığında yürütülen IPARD III programı, tarımsal işletmeler ile kırsal alandaki KOBİ'lere %50–%70 oranında geri ödemesiz hibe sağlamaktadır. Uygun yatırım konuları, başvuru süreci, mali kontrol noktaları ve TKDK denetiminde dikkat edilmesi gereken pratik unsurlar.",
    kategori: "Mevzuat",
    tarih: "10 Haziran 2026",
    tarihISO: "2026-06-10",
    okumaSuresi: 10,
    yazar: "Saadet Durukan",
    etiketler: ["IPARD", "tarım", "kırsal kalkınma", "TKDK", "hibe"],
    kapakRenk: "from-emerald-700 to-green-600",
    icerik: [
      {
        type: "paragraph",
        text: "IPARD (Instrument for Pre-Accession Assistance for Rural Development), Avrupa Birliği'nin aday ve potansiyel aday ülkelerin tarım ve kırsal kalkınma sektörünü AB standartlarına uyumlu hâle getirmek amacıyla finanse ettiği bir destek aracıdır. Türkiye'de program, Tarım ve Kırsal Kalkınmayı Destekleme Kurumu (TKDK) tarafından yürütülmekte olup 2021–2027 dönemini kapsayan IPARD III, toplam 430 milyon Avro'yu aşan bir bütçeyle 42 ilde uygulanmaktadır.",
      },
      {
        type: "heading2",
        text: "IPARD III'ün Hukuki ve Mali Çerçevesi",
      },
      {
        type: "paragraph",
        text: "Program, AB-Türkiye Çerçeve Anlaşması, Sektörel Anlaşma ve Tarım ve Orman Bakanlığı tarafından yayımlanan Uygulama Tebliğleri çerçevesinde işletilmektedir. Hibe oranları yatırım konusuna, başvuru sahibinin niteliğine (genç çiftçi, kadın girişimci, dağlık alan vb.) ve yatırımın yapılacağı ile göre %50 ile %70 arasında değişmektedir. Genç çiftçi (40 yaş altı) ve kadın başvuru sahiplerine 5 puan ilave destek uygulanmaktadır.",
      },
      {
        type: "heading2",
        text: "Destek Kapsamındaki Tedbirler",
      },
      {
        type: "list",
        items: [
          "Tedbir 1: Tarımsal İşletmelerin Fiziki Varlıklarına Yönelik Yatırımlar (süt, et, yumurta, su ürünleri üretimi)",
          "Tedbir 3: Tarım ve Balıkçılık Ürünlerinin İşlenmesi ve Pazarlanması ile İlgili Fiziki Varlıklara Yönelik Yatırımlar",
          "Tedbir 4: Tarım-Çevre, İklim ve Organik Tarım Tedbiri",
          "Tedbir 5: LEADER Yaklaşımı (Yerel Eylem Grupları aracılığıyla)",
          "Tedbir 7: Çiftlik Faaliyetlerinin Çeşitlendirilmesi ve İş Geliştirme (kırsal turizm, el sanatları, makine parkları, yenilenebilir enerji)",
          "Tedbir 9: Teknik Yardım",
        ],
      },
      {
        type: "heading2",
        text: "Hibe Oranları ve Üst Limitler",
      },
      {
        type: "paragraph",
        text: "Tedbir 1 kapsamında süt sığırcılığında uygun harcamaların %50–%65'i; et sığırcılığında %50–%70'i hibe olarak karşılanmaktadır. Tedbir 3 kapsamındaki gıda işleme yatırımlarında üst limit 3 milyon Avro'ya kadar çıkabilmektedir. Tedbir 7 kapsamında kırsal turizm ve çiftlik faaliyeti çeşitlendirme yatırımlarında hibe oranı %65'e ulaşabilmektedir. Tüm tedbirlerde yatırım tutarı KDV hariç ve uygun harcamalar üzerinden hesaplanmaktadır; arazi alımı, ikinci el ekipman ve faiz giderleri kural olarak uygun maliyet sayılmamaktadır.",
      },
      {
        type: "callout",
        variant: "info",
        text: "ÖNEMLİ: IPARD III destekleri 'önce yatırım, sonra ödeme' prensibiyle çalışır. Başvuru sahibi yatırımın tamamını kendi öz kaynağı veya banka kredisi ile finanse eder; hibe, yatırımın tamamlanıp TKDK kontrollerinin başarıyla geçilmesinden sonra ödenir. Bu nedenle nakit akış planlaması projenin başarısı için kritik öneme sahiptir.",
      },
      {
        type: "heading2",
        text: "Başvuru Sürecinde Mali Yapı Hazırlığı",
      },
      {
        type: "orderedList",
        items: [
          "İşletme türü ve hukuki yapı analizi (gerçek kişi, şahıs şirketi, limited, anonim, kooperatif) — IPARD bazı tedbirlerde belirli hukuki yapı şartı koşmaktadır",
          "Vergi mükellefiyeti tesisi ve uygun NACE kodlarının kontrolü",
          "Mevcut işletmenin son üç yıllık mali tablolarının analizi ve borç-öz kaynak dengesi değerlendirmesi",
          "Yatırım tutarının uygun-uygun olmayan harcama ayrımına göre tasnifi",
          "İş Planı ve Mali Fizibilite raporu (5 yıllık nakit akış, kâr-zarar projeksiyonu, geri ödeme kapasitesi)",
          "Banka teyit yazısı veya öz kaynak ispatı — başvuru sırasında zorunludur",
        ],
      },
      {
        type: "heading2",
        text: "Uygun ve Uygun Olmayan Harcamalar",
      },
      {
        type: "paragraph",
        text: "Uygun harcamalar; inşaat işleri, yeni makine ve ekipman alımı, bilgisayar yazılımı, hizmet alımları (mimari proje, iş planı hazırlama, danışmanlık) ve görünürlük giderlerini kapsar. Hizmet alımları toplam uygun harcamaların %12'sini geçemez. Uygun olmayan harcamalar arasında ise arazi alımı, ikinci el makine, kira giderleri, KDV, banka komisyonları, kur farkları, idari para cezaları ve başvuru tarihinden önce yapılan harcamalar yer alır.",
      },
      {
        type: "callout",
        variant: "warning",
        text: "YAYGIN HATA: Başvuru tarihinden önce sipariş verilen veya fatura kesilen ekipmanlar 'uygunsuz harcama' kabul edilir ve hibe dışında kalır. Üretici/satıcı ile yapılacak ön anlaşmaların, bağlayıcı sipariş niteliği taşımayacak biçimde düzenlenmesi gerekir.",
      },
      {
        type: "heading2",
        text: "Satın Alma Kuralları ve Belge Düzeni",
      },
      {
        type: "paragraph",
        text: "IPARD projelerinde her bir harcama kalemi için en az üç adet teklif alınması zorunludur. Teklifler aynı tarih aralığında, aynı teknik şartnameye karşı ve birbirinden bağımsız tedarikçilerden temin edilmelidir. En düşük teklif yerine en uygun teklifin seçilmesi mümkündür; ancak gerekçesinin yazılı olarak belgelendirilmesi gerekir. TKDK denetiminde sıkça karşılaşılan ret nedenleri arasında ilişkili kişilerden alınan teklifler, tarih tutarsızlıkları ve aynı IP adresinden gönderilen teklifler yer almaktadır.",
      },
      {
        type: "heading2",
        text: "Ödeme Talep Dosyası ve TKDK Kontrolleri",
      },
      {
        type: "list",
        items: [
          "Faturaların proje uygulama dönemi içinde düzenlenmesi ve ödemelerin banka kanalıyla yapılması zorunludur",
          "Her fatura için ödeme dekontu, banka hesap ekstresi ve karşılık kayıt belgeleri tam olarak sunulmalıdır",
          "Sabit kıymet kayıtları ve amortisman cetvelleri, hibeye konu ekipmanlar için ayrı izlenmelidir",
          "Görünürlük yükümlülükleri (tabela, plaka, bilgilendirme materyalleri) yatırım süresince ve sonrasında 5 yıl boyunca sürdürülmelidir",
          "Yatırım tamamlandıktan sonra 5 yıl boyunca devir, satış veya kullanım amacı değişikliği kural olarak yasaktır",
        ],
      },
      {
        type: "heading2",
        text: "Vergisel Boyut: Hibenin Muhasebeleştirilmesi",
      },
      {
        type: "paragraph",
        text: "IPARD kapsamında alınan hibeler, Vergi Usul Kanunu'nun 328. maddesi ve Tek Düzen Hesap Planı çerçevesinde 'Özel Fonlar' hesabında izlenmektedir. Sabit kıymet alımına yönelik hibeler ilgili sabit kıymetin maliyetinden düşülerek amortismana tabi tutulur; bu yaklaşım hem kurumlar vergisi matrahını doğru hesaplamak hem de gelecek dönemlerde vergisel sürpriz yaşamamak için kritiktir. Hibe gelirinin doğrudan gelir olarak kaydedilmesi yaygın bir muhasebe hatasıdır ve cezalı tarhiyata yol açabilir.",
      },
      {
        type: "callout",
        variant: "tip",
        text: "UYGULAMA NOTU: IPARD yatırımlarında en başarılı sonuçlar; teknik proje, mali fizibilite ve mali müşavirlik desteğinin başvuru aşamasından önce eş zamanlı planlandığı projelerde alınmaktadır. Yatırım kararı verildikten sonra başvuruya hazırlanmak yerine, başvuru takvimi açıklanmadan önce evrak ve fizibilitenin tamamlanmış olması başvuru başarısını belirgin biçimde artırır.",
      },
      {
        type: "heading2",
        text: "Sonuç",
      },
      {
        type: "paragraph",
        text: "IPARD III, kırsal alandaki üretici ve yatırımcılar için son derece avantajlı bir hibe mekanizmasıdır; ancak süreç, doğru hukuki yapı, disiplinli mali raporlama ve tedarik kurallarına eksiksiz uyumu zorunlu kılar. Tarım sektörü deneyimimiz ve TKDK uygulama pratiğine hakimiyetimizle; başvuru, uygulama ve ödeme talebi süreçlerinin tamamında mali danışmanlık desteği sağlıyoruz.",
      },
    ],
  },
];

export const makaleBySlug = (slug: string) =>
  makaleler.find((m) => m.slug === slug);
