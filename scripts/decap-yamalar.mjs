#!/usr/bin/env node
/**
 * Decap CMS paketine uygulanan küçük ve doğrulanmış düzeltmeler (yamalar).
 *
 * Neden gerekli?
 *  - Decap 3.17.3'te "kaydedilmemiş değişiklik" kontrolü, son KAYDEDİLEN veriye değil
 *    ekran açıldığındaki veriye göre yapılıyor. A→B kaydedilip aynı ekranda tekrar A
 *    yapıldığında panel "kaydedildi" gösteriyor ve yayınla düğmesi çıkmıyordu.
 *  - Kayıt sürerken yazılan son değişiklik, kayıt bitince "kaydedildi" sayılıyordu.
 *  - Liste öğeleri onaysız siliniyor, liste başlıkları Türkçe dil bilgisine uymuyordu
 *    ("7 hizmetler", "hizmet Ekle") ve bazı hata mesajları İngilizceydi.
 *
 *  - Tarayıcı yedeği (kaydedilmemiş taslak) içerik sunucudan gelmeden önce okunuyordu;
 *    "devam et" denince yüklenen taslak, hemen ardından gelen sunucu içeriğiyle eziliyordu.
 *    Yedek artık içerik yüklendikten sonra sorulur (bkz. "Editor: tarayıcı yedeği" yamaları).
 *  - Düzenleyiciden açılan medya kütüphanesi yalnızca alanın klasöründeki (public/uploads)
 *    dosyaları gösteriyordu; sunucunun salt okunur verdiği mevcut site görselleri (logo, ekip
 *    fotoğrafları) görünmüyordu (bkz. "Medya kütüphanesi: salt okunur site görselleri").
 *  - Düzenleme ekranı (Editor) bir kayıttan diğerine geçildiğinde yeniden kurulmuyor ve
 *    kaydı yeniden yüklemiyordu: ekran yeni dosyanın alanlarını gösterirken taslak eski
 *    dosyaya aitti ve "Yayımla" veriyi eski dosyaya yazıyordu (bkz. "Editor" yamaları).
 *
 * Her yama, sabitlenmiş Decap sürümündeki metnin TAM OLARAK BİR KEZ geçtiği yerde
 * uygulanır. Metin bulunamazsa (ör. sürüm değiştiyse) betik hata verir; yama
 * sessizce atlanmaz. Yamalar uygulanmış dosyada YAMA_ISARETI bulunur ve içerik
 * doğrulayıcı bu işareti arar.
 *
 * Kullanım:  node scripts/decap-yamalar.mjs            (public/admin/decap/decap-cms.js)
 *            node scripts/decap-yamalar.mjs <dosya>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const YAMA_SURUMU = "3.17.3";
export const YAMA_ISARETI = "/*ARGE-YAMALARI:v6*/";

const kayitliAyni = (veri, meta) =>
  `(0,hn().is)(${veri},e.get("argeKayitliVeri"))&&(0,hn().is)(${meta},e.get("argeKayitliMeta"))`;

/* Küçültülmüş değişken adlarına bağlı kalmamak için bazı yamalar sabit dizgelere
   (rota yolları, çeviri anahtarları) dayanan bir desenle bulunur. "isaret", yamanın
   uygulanmış dosyada bulunduğunu doğrulamak için kullanılır. */
const AD = "[\\w$]+";

export const YAMALAR = [
  // ── 0. Yanlış dosyaya kayıt: Editor, hedef kayıt değişince yeniden kurulur ──────
  {
    ad: "Editor: yeni kayıt rotasına koleksiyona özgü anahtar",
    desen: new RegExp(
      `(path:"/collections/:name/new",collections:${AD},render:(${AD})=>${AD}\\(${AD},\\{\\.\\.\\.\\2,newRecord:!0\\})\\)`,
    ),
    yeni: (_, bas, e) => `${bas},"arge-editor:"+${e}.match.params.name+":new")`,
    isaret: '"arge-editor:"+',
  },
  {
    ad: "Editor: kayıt rotasına koleksiyon + kayıt adına özgü anahtar",
    desen: new RegExp(
      `(path:"/collections/:name/entries/\\*",collections:${AD},render:(${AD})=>${AD}\\(${AD},\\{\\.\\.\\.\\2\\})\\)`,
    ),
    yeni: (_, bas, e) => `${bas},"arge-editor:"+${e}.match.params.name+":"+${e}.match.params[0])`,
    isaret: '.match.params.name+":"+',
  },
  {
    // Editor artık kayıt değişince kaldırılıp yeniden kurulduğu için, kaldırılan örneğin
    // sayfa-çıkış uyarısı ve geçmiş dinleyicisi de kaldırılır (eski örnek uyarı vermesin).
    ad: "Editor: kaldırılırken çıkış uyarısını ve geçmiş dinleyicisini temizle (1/2)",
    desen: new RegExp(`const (${AD})=(${AD})\\.block\\(\\((${AD}),(${AD})\\)=>\\{const ${AD}=this\\.props\\.entryDraft\\.getIn\\(\\["entry","isPersisting"\\]\\)`),
    yeni: (m, u) => m.replace(`const ${u}=`, `const ${u}=this.argeEngelKaldir=`),
    isaret: "=this.argeEngelKaldir=",
  },
  {
    // history kütüphanesinde unlisten() iki kez çağrılırsa dinleyici sayacı iki kez azalır ve
    // adres değişikliği dinleyicisi tamamen kaldırılır. Bu yüzden dinleyici kapatıldığında işaretlenir.
    ad: "Editor: geçmiş dinleyicisi kapatıldığında işaretle",
    desen: new RegExp(`\\(this\\.deleteBackup\\(\\),(${AD})\\(\\),this\\.unlisten\\(\\)\\)`),
    yeni: (_, u) => `(this.deleteBackup(),${u}(),this.unlisten(),this.argeDinlemeBitti=!0)`,
    isaret: "this.unlisten(),this.argeDinlemeBitti=!0)",
  },
  {
    ad: "Editor: kaldırılırken çıkış uyarısını ve geçmiş dinleyicisini temizle (2/2)",
    desen: /componentWillUnmount\(\)\{(?=!this\.props\.newEntry&&this\.props\.hasWorkflow)/,
    yeni: () =>
      "componentWillUnmount(){!this.argeDinlemeBitti&&this.unlisten&&(this.argeDinlemeBitti=!0,this.unlisten()),this.argeEngelKaldir&&this.argeEngelKaldir(),",
    isaret: "this.argeEngelKaldir&&this.argeEngelKaldir()",
  },
  {
    // Savunma: taslak, adresteki koleksiyona/kayda ait değilse form (ve Yayımla) çizilmez;
    // kayıt yüklenirken gösterilen "yükleniyor" ekranı gösterilir.
    ad: "Editor: taslak adresteki kayda ait değilse formu gösterme",
    desen: new RegExp(`(${AD})==(${AD})\\|\\|void 0===\\2\\.get\\("entry"\\)\\|\\|(${AD})&&\\3\\.get\\("isFetching"\\)\\?(?=${AD}\\(${AD},\\{active:!0,children:${AD}\\("editor\\.editor\\.loadingEntry"\\)\\}\\))`),
    yeni: (m, _n, t) =>
      m.slice(0, -1) +
      `||${t}.getIn(["entry","collection"])!==this.props.collection.get("name")||!this.props.newEntry&&${t}.getIn(["entry","slug"])!==this.props.slug?`,
    isaret: '.getIn(["entry","collection"])!==this.props.collection.get("name")',
  },

  {
    // Decap, tarayıcı yedeğini (retrieveLocalBackup) kaydı yüklemeden (loadEntry) önce ister.
    // Yedek önce gelirse "devam et" ile yüklenen taslak, ardından gelen sunucu içeriğiyle
    // (createDraftFromEntry) eziliyordu. Yedek artık kayıt yüklendikten SONRA sorulur;
    // bu arada ekran kapandıysa sorulmaz. Yeni kayıtlarda davranış değişmez.
    ad: "Editor: tarayıcı yedeğini kayıt yüklendikten sonra sor (1/2)",
    desen: new RegExp(`(${AD})\\((${AD}),(${AD})\\),(${AD})\\?(${AD})\\(\\2,this\\.props\\.location\\.search\\):(${AD})\\(\\2,\\3\\);(?=const ${AD}=${AD}\\("editor\\.editor\\.onLeavePage"\\))`),
    yeni: (_, a, t, n, e, i, r) =>
      `${e}?(${a}(${t},${n}),${i}(${t},this.props.location.search)):Promise.resolve(${r}(${t},${n})).then(()=>{this.argeKaldirildi||${a}(${t},${n})});`,
    isaret: ")).then(()=>{this.argeKaldirildi||",
  },
  {
    ad: "Editor: tarayıcı yedeğini kayıt yüklendikten sonra sor (2/2)",
    bul: "componentWillUnmount(){!this.argeDinlemeBitti",
    yeni: "componentWillUnmount(){this.argeKaldirildi=!0,!this.argeDinlemeBitti",
  },

  {
    // Düzenleyiciden açılan kütüphane dosyaları alanın medya klasörüne göre süzer. Sunucunun
    // açık izin listesiyle SALT OKUNUR verdiği mevcut site görselleri ("/logo.png" gibi site
    // adresiyle gelir) de gösterilir; hangisinin gösterileceğine panel.js değil sunucu karar verir.
    ad: "Medya kütüphanesi: salt okunur site görsellerini de göster",
    bul: "return n===t||n.startsWith(`${t}/_transformations/`)}(e.path,s)",
    yeni: "return n===t||n.startsWith(`${t}/_transformations/`)||!!window.argeSaltOkunurGorselMi&&window.argeSaltOkunurGorselMi(e)}(e.path,s)",
  },

  // ── 1. Kaydetme durumu: son başarıyla kaydedilen veri ayrıca saklanır ──────────
  {
    ad: "Taslak mevcut içerikten açılınca kayıtlı kopyayı sakla",
    bul: 'case Nb:return e.withMutations(e=>{e.set("entry",(0,hn().fromJS)(t.payload.entry)),e.setIn(["entry","newRecord"],!1),',
    yeni: 'case Nb:return e.withMutations(e=>{e.set("entry",(0,hn().fromJS)(t.payload.entry)),e.setIn(["entry","newRecord"],!1),e.set("argeKayitliVeri",e.getIn(["entry","data"])),e.set("argeKayitliMeta",e.getIn(["entry","meta"])),',
  },
  {
    ad: "Yeni içerikte başlangıç değerlerini kayıtlı kopya say",
    bul: 'case Mb:return e.withMutations(e=>{e.set("entry",(0,hn().fromJS)(t.payload)),e.setIn(["entry","newRecord"],!0),',
    yeni: 'case Mb:return e.withMutations(e=>{e.set("entry",(0,hn().fromJS)(t.payload)),e.setIn(["entry","newRecord"],!0),e.set("argeKayitliVeri",e.getIn(["entry","data"])),e.set("argeKayitliMeta",e.getIn(["entry","meta"])),',
  },
  {
    ad: "Kopyalanan içerikte kayıtlı kopya yok",
    bul: 'e.set("fieldsErrors",(0,hn().Map)()),e.set("hasChanged",!0)});case Fb:return ob;',
    yeni: 'e.set("fieldsErrors",(0,hn().Map)()),e.delete("argeKayitliVeri"),e.delete("argeKayitliMeta"),e.set("hasChanged",!0)});case Fb:return ob;',
  },
  {
    ad: "Alan değişince son kaydedilen veriyle karşılaştır",
    bul: 'e.set("hasChanged",!o.some(e=>u.equals(e.get(...c)))||!o.some(e=>d.equals(e.get("meta"))))',
    yeni: `e.set("hasChanged",e.has("argeKayitliVeri")?!(${kayitliAyni("u", "d")}):!o.some(e=>u.equals(e.get(...c)))||!o.some(e=>d.equals(e.get("meta"))))`,
  },
  {
    // Tarih alanı "{{now}}" varsayılanını açılışta bugünün tarihine çevirir; bu otomatik
    // dönüşüm, dokunulmamış yeni formda "kaydedilmemiş değişiklik" uyarısı doğurmasın.
    ad: "Yeni içerikte otomatik tarih doldurma değişiklik sayılmasın",
    bul: 'case jb:return e.withMutations(e=>{const{field:n,value:r,metadata:i,entries:o,i18n:a}=t.payload,s=n.get("name"),l=n.get("meta"),c=a&&j_(a.currentLocale,a.defaultLocale)||["data"];',
    yeni: 'case jb:return e.withMutations(e=>{const{field:n,value:r,metadata:i,entries:o,i18n:a}=t.payload,s=n.get("name"),l=n.get("meta"),c=a&&j_(a.currentLocale,a.defaultLocale)||["data"];!l&&"{{now}}"===e.getIn(["argeKayitliVeri",s])&&e.setIn(["argeKayitliVeri",s],r);',
  },
  {
    ad: "Kayıt başlarken kaydedilen veriyi not al",
    bul: 'case Vb:case Uv:return e.setIn(["entry","isPersisting"],!0);',
    yeni: 'case Vb:case Uv:return e.withMutations(e=>{e.setIn(["entry","isPersisting"],!0),e.set("argeKaydedilenVeri",e.getIn(["entry","data"])),e.set("argeKaydedilenMeta",e.getIn(["entry","meta"]))});',
  },
  {
    ad: "Kayıt bitince yalnızca gerçekten kaydedilen veriyi kaydedildi say",
    bul: 'case Gb:case zv:return e.withMutations(e=>{e.deleteIn(["entry","isPersisting"]),e.set("hasChanged",!1),',
    yeni:
      'case Gb:case zv:return e.withMutations(e=>{e.deleteIn(["entry","isPersisting"]),' +
      'e.has("argeKaydedilenVeri")&&(e.set("argeKayitliVeri",e.get("argeKaydedilenVeri")),e.set("argeKayitliMeta",e.get("argeKaydedilenMeta")),e.delete("argeKaydedilenVeri"),e.delete("argeKaydedilenMeta")),' +
      `e.set("hasChanged",e.has("argeKayitliVeri")&&!(${kayitliAyni('e.getIn(["entry","data"])', 'e.getIn(["entry","meta"])')})),`,
  },

  // ── 2. Liste alanları ───────────────────────────────────────────────────────────
  {
    // Decap "/" ile başlayan her yolu mutlak sayar; bu yüzden "/uploads/x.png" değeri,
    // "public/uploads/x.png" anahtarıyla tutulan henüz kaydedilmemiş (taslak) görselle
    // eşleşmez ve küçük resim/önizleme kayıttan önce kırık görünür. Yalnızca bu
    // tarayıcıda bekleyen taslak dosya (fileObj) varsa ona yönlendirilir.
    ad: "Kaydedilmemiş yeni görselin küçük resmi ve önizlemesi",
    bul: 's=o_(a.config,e,t,n,r);let{asset:l,isLoading:c,error:u}=a.medias[s]||{};',
    yeni: 's=o_(a.config,e,t,n,r);let{asset:l,isLoading:c,error:u}=a.medias[s]||(()=>{const k=o_(a.config,e,t,Ch(n),r),m=k!==s&&a.medias[k];return m&&m.asset&&m.asset.fileObj?m:null})()||{};',
  },
  {
    ad: 'Henüz kaydedilmemiş yeni içerikte "Değişiklikler kaydedildi" yazmasın',
    bul: 't?fu(hF,{children:a("editor.editorToolbar.unsavedChanges")}):fu(pF,{children:a("editor.editorToolbar.changesSaved")})',
    yeni: 't?fu(hF,{children:a("editor.editorToolbar.unsavedChanges")}):this.props.isNewEntry?null:fu(pF,{children:a("editor.editorToolbar.changesSaved")})',
  },
  {
    ad: 'Liste başlığı: "7 hizmet", ekle düğmesi: "Hizmet ekle"',
    bul: 'heading:`${l.size} ${d}`,label:u.toLowerCase()',
    yeni: 'heading:`${l.size} ${u.toLocaleLowerCase("tr")}`,label:u',
  },
  {
    ad: "Liste öğesi silinmeden önce onay iste",
    bul: "handleRemove=(e,t)=>{t.preventDefault();const{itemsCollapsed:n}=this.state,",
    yeni:
      "handleRemove=(e,t)=>{t.preventDefault();" +
      'if(!t.argeOnaylandi){const o=((e,t)=>{let n="";try{n=String(this.objectLabel(t.get(e))||"").trim()}catch(e){}return(n?"“"+(n.length>80?n.slice(0,80)+"…":n)+"” silinsin mi?":"Bu öğe silinsin mi?")+"\\n\\nSilme işlemi, içerik kaydedilene kadar siteye yansımaz. Yanlışlıkla sildiyseniz kaydetmeden önce sayfadan çıkıp değişiklikleri iptal edebilirsiniz."})(e,this.props.value);' +
      'if(window.argePanelOnay){window.argePanelOnay(o,"Sil").then(t=>{t&&this.handleRemove(e,{preventDefault(){},argeOnaylandi:!0})});return}if(!window.confirm(o))return}' +
      "const{itemsCollapsed:n}=this.state,",
  },
  {
    // Silinemeyecek (kullanılan, sistem, temel) görsel için önce açıklama gösterilir, onay sorulmaz.
    ad: "Medya silme: kullanım denetimi onaydan önce, onay panel penceresinde",
    desen: new RegExp(
      `handleDelete=\\(\\)=>\\{(const\\{selectedFile:(${AD})\\}=this\\.state,\\{files:(${AD}),deleteMedia:${AD},privateUpload:${AD},t:(${AD})\\}=this\\.props;)window\\.confirm\\(\\4\\("mediaLibrary\\.mediaLibrary\\.onDelete"\\)\\)`,
    ),
    yeni: (_, bas, sec, dosyalar, t) =>
      `handleDelete=async()=>{${bas}if(window.argeMedyaSilmeEngeli&&await window.argeMedyaSilmeEngeli(${dosyalar}.find(x=>${sec}.key===x.key)))return;` +
      `(window.argePanelOnay?await window.argePanelOnay(${t}("mediaLibrary.mediaLibrary.onDelete"),"Sil"):window.confirm(${t}("mediaLibrary.mediaLibrary.onDelete")))`,
    isaret: "window.argeMedyaSilmeEngeli&&await window.argeMedyaSilmeEngeli(",
  },
  // ── Erişilebilirlik: ekran okuyucu adları ──────────────────────────────────
  {
    ad: "Liste öğesi aç/kapat düğmesine ad",
    bul: 'r?fu(xxe,{onClick:r,children:fu(QA,{type:"chevron",size:"small",direction:n?"right":"down"})})',
    yeni: 'r?fu(xxe,{onClick:r,"aria-label":n?"Öğeyi aç":"Öğeyi kapat","aria-expanded":!n,children:fu(QA,{type:"chevron",size:"small",direction:n?"right":"down"})})',
  },
  {
    ad: "Liste öğesi silme düğmesine ad",
    bul: 'i&&o?fu(xxe,{onClick:i,children:fu(QA,{type:"close",size:"small"})})',
    yeni: 'i&&o?fu(xxe,{onClick:i,"aria-label":"Öğeyi sil",title:"Öğeyi sil",children:fu(QA,{type:"close",size:"small"})})',
  },
  {
    ad: "Liste öğesi sürükleme tutamacına ad",
    bul: 'function Exe({Wrapper:e,id:t}){return fu(e,{id:t,children:fu(Cxe,{children:fu(QA,{type:"drag-handle",size:"small"})})})}',
    yeni:
      'function Exe({Wrapper:e,id:t}){return gu(e,{id:t,children:[fu("span",{className:"arge-ekran-okuyucu",children:"Sıralamayı değiştirmek için sürükleyin"}),fu(Cxe,{children:fu(QA,{type:"drag-handle",size:"small"})})]})}',
  },
  {
    ad: "Bildirim kapatma düğmesi Türkçe",
    bul: 'ariaLabel:r="close"',
    yeni: 'ariaLabel:r="Bildirimi kapat"',
  },
  {
    ad: "Alan kutusunun adı teknik bileşen adı yerine alan etiketi",
    // "i" bu bileşende alan tanımıdır (render içinde "field:i"); desen bunu da doğrular.
    desen: /(?<=field:i,fieldsMetaData:[^]{0,1500})"aria-label":([\w$]+)\("editor\.editorControl\.field\.widgetLabel",\{widgetLabel:[\w$]+\}\)/,
    yeni: (_, t) => `"aria-label":${t}("editor.editorControl.field.widgetLabel",{widgetLabel:i.get("label",i.get("name"))})`,
    isaret: '"editor.editorControl.field.widgetLabel",{widgetLabel:i.get("label",i.get("name"))}',
  },
  {
    ad: "Kapalı liste öğesinin başlığına tıklayınca aç",
    bul: "fu(Lxe,{collapsed:g,error:v,children:this.objectLabel(e)})",
    yeni: 'fu(Lxe,{collapsed:g,error:v,className:"arge-liste-ozeti",title:g?"Düzenlemek için tıklayın":void 0,onClick:g?e=>this.handleItemCollapseToggle(t,e):void 0,children:this.objectLabel(e)})',
  },
  {
    ad: "Boş liste öğesi etiketi Türkçe",
    bul: '`No ${i.get("name")}`',
    yeni: '"(boş)"',
  },

  // ── 3. Hatalı alan varken kayıt: yalnızca zorunlu alan eksikse değil, her hatada uyar ──
  {
    ad: "Hatalı alanla kayıt denemesinde her zaman Türkçe uyarı göster (yayın akışı)",
    bul: 'return a.some(e=>e.some(e=>e.type&&e.type===Qm))&&n(cy({message:{key:"ui.toast.missingRequiredField"},type:"error",dismissAfter:8e3})),Promise.reject();',
    yeni: 'return n(cy({message:{key:a.some(e=>e.some(e=>e.type&&e.type===Qm))?"ui.toast.missingRequiredField":"ui.toast.argeAlanHatasi"},type:"error",dismissAfter:12e3})),Promise.reject();',
  },
  {
    ad: "Hatalı alanla kayıt denemesinde her zaman Türkçe uyarı göster (basit akış)",
    bul: 'return o.some(e=>e.some(e=>e.type&&e.type===Qm))&&t(cy({message:{key:"ui.toast.missingRequiredField"},type:"error",dismissAfter:8e3})),Promise.reject();',
    yeni: 'return t(cy({message:{key:o.some(e=>e.some(e=>e.type&&e.type===Qm))?"ui.toast.missingRequiredField":"ui.toast.argeAlanHatasi"},type:"error",dismissAfter:12e3})),Promise.reject();',
  },

  // ── 4. İngilizce kalan medya hata mesajları ──────────────────────────────────────
  {
    ad: "Aynı adlı görsel uyarısı Türkçe",
    bul: 'window.confirm(`${d.name} already exists. Do you want to replace it?`)',
    yeni: 'window.confirm(`“${d.name}” adlı bir görsel zaten var. Eskisinin yerine bu görsel kullanılsın mı?\n\nEski görsel bir içerikte kullanılıyorsa değiştirme yapılmaz; yeni görseli farklı bir adla yükleyin.`)',
  },
  {
    // Decap, aynı adlı eski görseli silemese de (ör. kullanımda olduğu için) yüklemeye devam
    // edip üzerine yazıyordu. Eski dosya hâlâ listedeyse yükleme durdurulur.
    ad: "Silinemeyen aynı adlı görselin üzerine yazılmasın",
    bul: 'await t(Vy(d,{privateUpload:n}))}',
    yeni: 'await t(Vy(d,{privateUpload:n}));if(ov(i(),r).find(e=>e.name.toLowerCase()===u))return}',
  },
  {
    ad: "Medya yükleme hatası Türkçe",
    bul: "message:`Failed to persist media: ${e}`",
    yeni: 'message:`Görsel yüklenemedi: ${e&&e.message?e.message:e}`',
  },
  {
    ad: "Medya silme hatası Türkçe",
    bul: "cy({message:`Failed to delete media: ${e.message}`,type:\"error\",dismissAfter:8e3})),t(ev())",
    yeni: "cy({message:`Görsel silinemedi: ${e.message}`,type:\"error\",dismissAfter:12e3})),t(ev())",
  },
];

export function yamalariUygula(metin) {
  if (metin.includes(YAMA_ISARETI)) {
    const eksik = YAMALAR.filter((y) => !metin.includes(y.isaret ?? y.yeni));
    if (eksik.length) throw new Error("Yamalı dosyada eksik yama var: " + eksik.map((y) => y.ad).join(", "));
    return { metin, degisti: false };
  }
  for (const y of YAMALAR) {
    if (y.desen) {
      const adet = (metin.match(new RegExp(y.desen.source, "g")) || []).length;
      if (adet !== 1) {
        throw new Error(
          `Yama uygulanamadı (“${y.ad}”): hedef desen ${adet} kez bulundu, tam 1 kez olmalı. ` +
            `Decap sürümü değiştiyse yamaları ${YAMA_SURUMU} dışındaki sürüm için yeniden hazırlayın.`,
        );
      }
      metin = metin.replace(y.desen, y.yeni);
      if (!metin.includes(y.isaret)) throw new Error(`Yama doğrulanamadı (“${y.ad}”).`);
      continue;
    }
    const adet = metin.split(y.bul).length - 1;
    if (adet !== 1) {
      throw new Error(
        `Yama uygulanamadı (“${y.ad}”): hedef metin ${adet} kez bulundu, tam 1 kez olmalı. ` +
          `Decap sürümü değiştiyse yamaları ${YAMA_SURUMU} dışındaki sürüm için yeniden hazırlayın.`,
      );
    }
    metin = metin.replace(y.bul, () => y.yeni);
  }
  return { metin: YAMA_ISARETI + metin, degisti: true };
}

const buDosya = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === buDosya) {
  const KOK = path.resolve(path.dirname(buDosya), "..");
  const hedef = process.argv[2] ? path.resolve(process.argv[2]) : path.join(KOK, "public/admin/decap/decap-cms.js");
  const { metin, degisti } = yamalariUygula(fs.readFileSync(hedef, "utf8"));
  if (degisti) fs.writeFileSync(hedef, metin);
  console.log(degisti ? `✓ ${YAMALAR.length} yama uygulandı: ${path.relative(KOK, hedef)}` : "✓ Yamalar zaten uygulanmış.");
}
