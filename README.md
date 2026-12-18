# 🫁 CheXAssist: Klinik Destek ve Triaj Sistemi

Göğüs röntgenlerini tarayıcıda yapay zekâ ile analiz eden, hastaları risk seviyesine göre sıralayan ve nihai kararı doktora bırakan bir klinik karar destek web uygulaması.

<!-- TODO: Banner / kapak görseli ekle (ör. docs/banner.png) -->
<!-- ![CheXAssist Banner](docs/banner.png) -->

<!-- TODO: Canlı demo linki ve rozetler
[![Demo](https://img.shields.io/badge/Demo-Online-brightgreen?style=flat-square)](DEMO_LINKI)
-->

> ⚠️ **Yasal uyarı:** CheXAssist bir **karar destek aracıdır**, tanı koymaz. Üretilen risk seviyeleri klinik olarak doğrulanmamıştır ve doktorun değerlendirmesinin yerine geçmez. Gerçek hasta verisiyle kullanılmamalıdır.

---

## 📌 Neden CheXAssist?

Acil servislerde ve yoğun radyoloji kuyruklarında en kritik sorun, **hangi görüntüye önce bakılacağıdır**. CheXAssist her yüklenen röntgeni anında analiz eder, olası patolojilere olasılık verir ve vakaları aciliyet sırasına dizer. Böylece doktor, en riskli hastayı listenin tepesinde görür.

---

## ✨ Özellikler

| | Özellik | Açıklama |
|---|---|---|
| 🧠 | **Tarayıcıda yapay zekâ analizi** | Model TensorFlow.js ile kullanıcının tarayıcısında çalışır; görüntü analiz için bir yapay zekâ sunucusuna gönderilmez. |
| 🚦 | **Otomatik triaj** | Vakalar `yüksek → orta → düşük → bilinmiyor` sırasına, aynı seviyede ise yeniden eskiye göre dizilir. |
| 🩺 | **Doktor karar arayüzü** | Doktor röntgeni, 14 patolojinin olasılıklarını ve risk seviyesini görür; nihai kararı ve notunu kaydeder. |
| 👥 | **Hasta ve vaka yönetimi** | Hasta kaydı, hasta bazlı vaka geçmişi, ad veya TC kimlik ile arama. |
| 📊 | **Dashboard** | Bekleyen, incelenen ve yüksek riskli vaka sayıları tek ekranda. |
| 🔐 | **Kimlik doğrulama** | Supabase Auth ile doktor kaydı ve girişi; tüm API uçları token ile korunur. |
| 🗂️ | **Güvenli depolama** | Röntgenler özel (private) bir bucket'ta tutulur, görüntülere süreli imzalı bağlantıyla erişilir. |

### 🖥️ Ekranlar

| Giriş | Kayıt ol |
|:---:|:---:|
| <img src="docs/screenshots/01-giris.png" width="460"/> | <img src="docs/screenshots/02-kayit.png" width="460"/> |
| Doktorlar e-posta ve şifreyle giriş yapar. | Yeni doktor hesabı ad, e-posta ve şifreyle açılır. |

| Triaj panosu | Triaj filtreleri |
|:---:|:---:|
| <img src="docs/screenshots/03-triaj-panosu.png" width="460"/> | <img src="docs/screenshots/04-triaj-incelendi.png" width="460"/> |
| Toplam, bekleyen, yüksek riskli ve incelenen vaka sayıları; vakalar risk sırasıyla listelenir. | Tümü / Bekleyen / İncelendi filtreleri. Analizi yapılamayan vakalar “Bilinmiyor” olarak işaretlenir. |

| Hasta yönetimi | Hasta arama |
|:---:|:---:|
| <img src="docs/screenshots/05-hasta-yonetimi.png" width="460"/> | <img src="docs/screenshots/06-hasta-arama.png" width="460"/> |
| Kayıtlı hastalar kartlar hâlinde listelenir. | Hastalar ad veya TC kimlik ile aranır. |

| Yeni hasta oluşturma | Hasta detayı |
|:---:|:---:|
| <img src="docs/screenshots/07-yeni-hasta.png" width="460"/> | <img src="docs/screenshots/08-hasta-detay.png" width="460"/> |
| Ad, TC kimlik, yaş, cinsiyet ve not girilerek hasta kaydı açılır. | Hasta bilgileri, röntgen yükleme alanı ve hastanın vaka geçmişi. |

| Analiz sürerken | Vaka listesi |
|:---:|:---:|
| <img src="docs/screenshots/09-analiz-suruyor.png" width="460"/> | <img src="docs/screenshots/10-vaka-listesi.png" width="460"/> |
| Röntgen yüklenir yüklenmez model tarayıcıda çalışır. | Her vakada risk rozeti, en yüksek skorlu patoloji ve durum görünür. |

| Doktor karar arayüzü | Nihai karar |
|:---:|:---:|
| <img src="docs/screenshots/11-vaka-inceleme.png" width="460"/> | <img src="docs/screenshots/12-doktor-karari.png" width="460"/> |
| Röntgen, risk seviyesi ve patoloji olasılıkları yan yana gösterilir. | Doktor notunu yazar ve kararı seçer: Patoloji tespit edildi, Normal veya Şüpheli. |

> Ekran görüntüleri örnek (test) verilerle alınmıştır.

---

## 🔁 Nasıl Çalışır?

```mermaid
flowchart LR
    A[Doktor giriş yapar] --> B[Hasta oluşturur / seçer]
    B --> C[Röntgen yükler]
    C --> D["TensorFlow.js modeli<br/>(tarayıcıda, 224×224)"]
    D --> E["14 patoloji için<br/>olasılık"]
    E --> F[Supabase Edge Function<br/>risk seviyesini hesaplar]
    F --> G[Triaj panosu<br/>risk sırasına dizer]
    G --> H[Doktor inceler,<br/>nihai kararı verir]
```

1. Doktor röntgeni yükler. Görüntü tarayıcıda 224×224 boyutuna getirilir ve piksel değerleri 0–1 aralığına normalize edilir.
2. Model 14 patoloji için olasılık üretir, sonuçlar yüksekten düşüğe sıralanır.
3. Röntgen ve analiz sonucu sunucuya gönderilir, sunucu risk seviyesini belirleyip vakayı kaydeder.
4. Triaj panosu vakaları risk sırasına dizer, doktor vakayı açıp kararını kaydeder (`pending` → `reviewed`).

---

## 🚦 Triaj Mantığı

Risk seviyesi, modelin **en yüksek olasılık verdiği patolojinin** skoruna göre belirlenir:

| En yüksek skor | Risk seviyesi |
|---|---|
| > 0.70 | 🔴 Yüksek |
| > 0.40 | 🟠 Orta |
| ≤ 0.40 | 🟢 Düşük |
| Analiz yapılamadıysa | ⚪ Bilinmiyor |

Eşikler `src/utils/model.ts` ve `src/supabase/functions/server/index.tsx` içinde tanımlıdır.

---

## 🧠 Yapay Zekâ Modeli

- **Mimari:** DenseNet121 tabanlı çok etiketli (multi-label) sınıflandırıcı
- **Format:** TensorFlow.js Graph Model (`public/tfjs_model/`, 7 ağırlık dosyası)
- **Giriş:** `224 × 224 × 3` (RGB), piksel değerleri `/255` ile normalize
- **Çıkış:** 14 patoloji için olasılık

**Tespit edilen patolojiler:** Atelectasis, Cardiomegaly, Effusion, Infiltration, Mass, Nodule, Pneumonia, Pneumothorax, Consolidation, Edema, Emphysema, Fibrosis, Pleural Thickening, Hernia

Modelin eğitim süreci, kodları ve değerlendirme sonuçları ayrı bir repoda tutulmaktadır: **[akcigerteshis](https://github.com/ozdizlekli/akcigerteshis)**

<!-- TODO: Model başarım metriklerini ekle (ör. ortalama AUC, patoloji bazlı AUC tablosu), eğitim veri setini ve kaynağını belirt -->

---

## 🏗️ Mimari

```
┌───────────────────────────────┐        ┌──────────────────────────────────┐
│  Tarayıcı (React + Vite)      │        │  Supabase                        │
│                               │  HTTPS │                                  │
│  • Arayüz (Radix UI/Tailwind) │───────▶│  • Auth (doktor girişi)          │
│  • TensorFlow.js analizi      │        │  • Edge Function (Hono / Deno)   │
│  • Model: /public/tfjs_model  │◀───────│  • Storage (private röntgen      │
│                               │        │    bucket'ı)                     │
└───────────────────────────────┘        │  • KV Store (hasta, vaka kaydı)  │
                                         └──────────────────────────────────┘
```

### API Uçları

Tüm uçlar `…/functions/v1/make-server-1a3e0afb` altındadır ve `Authorization: Bearer <token>` ister (kayıt ucu hariç).

| Metot | Uç | Görev |
|---|---|---|
| `POST` | `/signup` | Yeni doktor hesabı oluşturur |
| `POST` | `/patients` | Hasta oluşturur |
| `GET` | `/patients?search=` | Hastaları listeler / arar |
| `GET` | `/patients/:id` | Hasta ve vakalarını getirir |
| `POST` | `/cases` | Röntgeni yükler, analizi kaydeder, risk seviyesini hesaplar |
| `GET` | `/cases?status=` | Vakaları triaj sırasıyla listeler |
| `GET` | `/cases/:id` | Tek vakayı getirir |
| `PATCH` | `/cases/:id/decision` | Doktorun nihai kararını ve notunu kaydeder |

---

## 🛠️ Kullanılan Teknolojiler

| Katman | Teknoloji |
|---|---|
| Arayüz | React 18, TypeScript, Vite 6 (SWC) |
| Stil | Tailwind CSS v4, Radix UI bileşenleri (shadcn/ui yapısı), Lucide ikonları |
| Grafik | Recharts |
| Yapay zekâ | TensorFlow.js (`@tensorflow/tfjs`) |
| Backend | Supabase Edge Functions (Deno + Hono) |
| Veri | Supabase Auth, Storage ve KV Store |

---

## 🚀 Kurulum ve Çalıştırma

**Gereksinim:** Node.js 18 veya üzeri

```bash
# 1. Repoyu klonlayın
git clone https://github.com/ozdizlekli/KlinikDestekveTriageSistemi.git
cd KlinikDestekveTriageSistemi

# 2. Bağımlılıkları yükleyin
npm install

# 3. Geliştirme sunucusunu başlatın
npm run dev

# 4. Üretim derlemesi
npm run build
```

Uygulama açıldığında bir doktor hesabı oluşturup (**Kayıt Ol** sekmesi) giriş yapabilirsiniz.

### Kendi Supabase projenizle çalıştırma

Repo, geliştirme için bir Supabase projesine bağlıdır (`src/utils/supabase/info.tsx`). Kendi ortamınızı kurmak için:

1. [Supabase](https://supabase.com) üzerinde yeni bir proje oluşturun.
2. `src/utils/supabase/info.tsx` dosyasındaki `projectId` ve `publicAnonKey` değerlerini kendi projenizinkilerle değiştirin.
3. `src/supabase/functions/server/` altındaki Edge Function'ı projenize yayınlayın (`SUPABASE_URL` ve `SUPABASE_SERVICE_ROLE_KEY` ortam değişkenleri Supabase tarafından sağlanır).
4. Fonksiyon, ilk çalıştırmada özel röntgen bucket'ını otomatik oluşturur.

> 🔒 `SUPABASE_SERVICE_ROLE_KEY` değerini asla istemci koduna veya repoya koymayın. Yalnızca `anon` anahtarı tarayıcıda kullanılabilir.

### Kendi modelinizi bağlama

Farklı bir Keras modeli kullanmak için:

```bash
pip install tensorflowjs
tensorflowjs_converter --input_format=keras your_model.keras ./public/tfjs_model
```

Modelin girişi `224×224×3`, çıkışı 14 olasılık olmalı ve etiket sırası `src/utils/model.ts` içindeki `PATHOLOGY_LABELS` ile aynı olmalıdır. Ayrıntılar için `src/KERAS_MODEL_SETUP.md`.

---

## 📁 Proje Yapısı

```
KlinikDestekveTriageSistemi/
├── public/tfjs_model/            # TensorFlow.js model (model.json + ağırlıklar)
├── src/
│   ├── App.tsx                   # Ana yapı ve ekranlar arası geçiş
│   ├── components/
│   │   ├── LoginPage.tsx         # Giriş / kayıt
│   │   ├── Dashboard.tsx         # İstatistikler ve triaj panosu
│   │   ├── PatientList.tsx       # Hasta listesi ve arama
│   │   ├── PatientDetail.tsx     # Hasta detayı, röntgen yükleme
│   │   ├── CaseReview.tsx        # Doktor karar arayüzü
│   │   └── ui/                   # Ortak arayüz bileşenleri
│   ├── utils/
│   │   ├── model.ts              # Model yükleme, analiz, risk hesabı
│   │   ├── api.ts                # Backend istemcisi
│   │   └── supabase/             # Supabase istemci ayarları
│   └── supabase/functions/server/  # Edge Function (Hono API)
├── index.html
└── vite.config.ts
```

---

## ⚠️ Sınırlamalar

Bu proje bir prototiptir. Bilinen sınırlar:

- **Klinik doğrulama yok.** Model ve risk eşikleri gerçek klinik verilerle doğrulanmamıştır.
- **Risk hesabı tek skora dayanır.** Seviye, patolojinin türüne bakmadan yalnızca en yüksek olasılıktan belirlenir. Örneğin yüksek skorlu bir "Hernia" ile yüksek skorlu bir "Pneumothorax" aynı risk seviyesini alır. Patolojiye özel ağırlıklandırma gelecek çalışmadır.
- **Kişisel veri.** Hasta kaydı TC kimlik numarası içerir. Gerçek hasta verisi KVKK kapsamındadır, bu uygulamada **yalnızca örnek veri** kullanın.
- **Rol yönetimi yok.** Her kayıtlı kullanıcı doktor olarak kabul edilir.

---

## 🗺️ Yol Haritası

- [ ] Patolojiye özel risk ağırlıkları
- [ ] Isı haritası ile modelin dikkat ettiği bölgeyi gösterme (Grad-CAM)
- [ ] Rol tabanlı erişim (doktor / admin)
- [ ] DICOM desteği
- [ ] Otomatik rapor / PDF çıktısı

---

## 🔗 İlgili Projeler

- 🧠 **Model eğitimi:** [akcigerteshis](https://github.com/ozdizlekli/akcigerteshis)

## 🤝 Katkıda Bulunma

Proje açık kaynaklıdır. Önerileriniz ve hata bildirimleriniz için *Issue* açabilir veya *Pull Request* gönderebilirsiniz.
