<p align="center">
  <img src="docs/banner.jpeg" alt="CheXAssist Banner" width="100%" />
</p>

<h1 align="center">
  <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.04.png" width="48" align="absmiddle" alt="CheXAssist"/>
  CheXAssist: Klinik Destek ve Triaj Sistemi
</h1>

<p align="center">
  Göğüs röntgenlerini tarayıcıda yapay zekâ ile analiz eden, hastaları risk seviyesine göre sıralayan ve nihai kararı doktora bırakan bir klinik karar destek web uygulaması.
</p>

<p align="center">
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-18-0f172a?style=flat-square&logo=react&logoColor=61DAFB" alt="React"/></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5-0f172a?style=flat-square&logo=typescript&logoColor=3178C6" alt="TypeScript"/></a>
  <a href="https://vitejs.dev/"><img src="https://img.shields.io/badge/Vite-6-0f172a?style=flat-square&logo=vite&logoColor=646CFF" alt="Vite"/></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-0f172a?style=flat-square&logo=tailwindcss&logoColor=06B6D4" alt="Tailwind CSS"/></a>
  <a href="https://www.tensorflow.org/js"><img src="https://img.shields.io/badge/TensorFlow.js-4.22-0f172a?style=flat-square&logo=tensorflow&logoColor=FF6F00" alt="TensorFlow.js"/></a>
  <a href="https://supabase.com/"><img src="https://img.shields.io/badge/Supabase-Edge_Functions-0f172a?style=flat-square&logo=supabase&logoColor=3ECF8E" alt="Supabase"/></a>
  <a href="https://keras.io/"><img src="https://img.shields.io/badge/Keras-DenseNet121-0f172a?style=flat-square&logo=keras&logoColor=D00000" alt="Keras"/></a>
  <a href="https://www.python.org/"><img src="https://img.shields.io/badge/Python-3.11-0f172a?style=flat-square&logo=python&logoColor=3776AB" alt="Python"/></a>
</p>

<p align="center">
  <a href="#özellikler">Özellikler</a> •
  <a href="#ekranlar">Ekranlar</a> •
  <a href="#yapay-zekâ-modeli-aegis-x">Model</a> •
  <a href="#mimari">Mimari</a> •
  <a href="#kurulum-ve-çalıştırma">Kurulum</a>
</p>

> <img src="docs/Ekran%20Resmi%202026-12-18%2020.10.20.png" width="32" align="absmiddle" alt="Uyarı"/> **Yasal uyarı:** CheXAssist bir **karar destek aracıdır**, tanı koymaz. Üretilen risk seviyeleri klinik olarak doğrulanmamıştır ve doktorun değerlendirmesinin yerine geçmez. Gerçek hasta verisiyle kullanılmamalıdır.

---

## 📌 Neden CheXAssist?

Acil servislerde ve yoğun radyoloji kuyruklarında en kritik sorun, **hangi görüntüye önce bakılacağıdır**. CheXAssist her yüklenen röntgeni anında analiz eder, olası patolojilere olasılık verir ve vakaları aciliyet sırasına dizer. Böylece doktor, en riskli hastayı listenin tepesinde görür.

<p align="center">
  <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.41.png" width="56" alt="Süs"/>
</p>

---

## <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.41.png" width="40" align="absmiddle" alt="Özellikler"/> Özellikler

| | Özellik | Açıklama |
|:---:|---|---|
| <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.12.png" width="36" alt="Yapay Zeka"/> | **Tarayıcıda yapay zekâ analizi** | Model TensorFlow.js ile kullanıcının tarayıcısında çalışır; görüntü analiz için bir yapay zekâ sunucusuna gönderilmez. |
| <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.16.png" width="36" alt="Triaj"/> | **Otomatik triaj** | Vakalar `yüksek → orta → düşük → bilinmiyor` sırasına, aynı seviyede ise yeniden eskiye göre dizilir. |
| <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.33.png" width="36" alt="Doktor Kararı"/> | **Doktor karar arayüzü** | Doktor röntgeni, 14 patolojinin olasılıklarını ve risk seviyesini görür; nihai kararı ve notunu kaydeder. |
| 👥 | **Hasta ve vaka yönetimi** | Hasta kaydı, hasta bazlı vaka geçmişi, ad veya TC kimlik ile arama. |
| <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.47.png" width="36" alt="Dashboard"/> | **Dashboard** | Bekleyen, incelenen ve yüksek riskli vaka sayıları tek ekranda. |
| <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.53.png" width="36" alt="Güvenlik"/> | **Kimlik doğrulama** | Supabase Auth ile doktor kaydı ve girişi; tüm API uçları token ile korunur. |
| <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.58.png" width="36" alt="Depolama"/> | **Güvenli depolama** | Röntgenler özel (private) bir bucket'ta tutulur, görüntülere süreli imzalı bağlantıyla erişilir. |

### <img src="docs/Ekran%20Resmi%202026-12-18%2020.10.03.png" width="36" align="absmiddle" alt="Ekranlar"/> Ekranlar

> Tüm ekran görüntüleri örnek (test) verilerle alınmıştır. Büyütmek için görsellere tıklayabilirsiniz.

<table>
  <tr>
    <td align="center" width="33%" valign="top">
      <b>1. Giriş</b><br/>
      <a href="docs/screenshots/01-giris.png"><img src="docs/screenshots/01-giris.png" width="250" alt="Giriş ekranı"/></a><br/>
      <sub>Doktor e-posta ve şifre girişi</sub>
    </td>
    <td align="center" width="33%" valign="top">
      <b>2. Kayıt Ol</b><br/>
      <a href="docs/screenshots/02-kayit.png"><img src="docs/screenshots/02-kayit.png" width="250" alt="Kayıt ekranı"/></a><br/>
      <sub>Ad, e-posta ve şifreyle hesap açma</sub>
    </td>
    <td align="center" width="33%" valign="top">
      <b>3. Triaj Panosu</b><br/>
      <a href="docs/screenshots/03-triaj-panosu.png"><img src="docs/screenshots/03-triaj-panosu.png" width="250" alt="Triaj panosu"/></a><br/>
      <sub>Sayaçlar ve risk sırasına göre vaka listesi</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%" valign="top">
      <b>4. Triaj Filtreleri</b><br/>
      <a href="docs/screenshots/04-triaj-incelendi.png"><img src="docs/screenshots/04-triaj-incelendi.png" width="250" alt="Triaj filtreleri"/></a><br/>
      <sub>Tümü / Bekleyen / İncelendi ve “Bilinmiyor”</sub>
    </td>
    <td align="center" width="33%" valign="top">
      <b>5. Hasta Yönetimi</b><br/>
      <a href="docs/screenshots/05-hasta-yonetimi.png"><img src="docs/screenshots/05-hasta-yonetimi.png" width="250" alt="Hasta yönetimi"/></a><br/>
      <sub>Kayıtlı hastaların kart görünümü</sub>
    </td>
    <td align="center" width="33%" valign="top">
      <b>6. Hasta Arama</b><br/>
      <a href="docs/screenshots/06-hasta-arama.png"><img src="docs/screenshots/06-hasta-arama.png" width="250" alt="Hasta arama"/></a><br/>
      <sub>Ad veya TC kimlik ile hızlı filtreleme</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%" valign="top">
      <b>7. Yeni Hasta</b><br/>
      <a href="docs/screenshots/07-yeni-hasta.png"><img src="docs/screenshots/07-yeni-hasta.png" width="250" alt="Yeni hasta oluşturma"/></a><br/>
      <sub>Ad, TC, yaş, cinsiyet ve not kaydı</sub>
    </td>
    <td align="center" width="33%" valign="top">
      <b>8. Hasta Detayı</b><br/>
      <a href="docs/screenshots/08-hasta-detay.png"><img src="docs/screenshots/08-hasta-detay.png" width="250" alt="Hasta detayı"/></a><br/>
      <sub>Bilgiler, röntgen yükleme ve vaka geçmişi</sub>
    </td>
    <td align="center" width="33%" valign="top">
      <b>9. Analiz Sürerken</b><br/>
      <a href="docs/screenshots/09-analiz-suruyor.png"><img src="docs/screenshots/09-analiz-suruyor.png" width="250" alt="Analiz sürerken"/></a><br/>
      <sub>Tarayıcıda anlık TensorFlow.js çıkarımı</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%" valign="top">
      <b>10. Vaka Listesi</b><br/>
      <a href="docs/screenshots/10-vaka-listesi.png"><img src="docs/screenshots/10-vaka-listesi.png" width="250" alt="Vaka listesi"/></a><br/>
      <sub>Risk rozeti, en yüksek patoloji ve durum</sub>
    </td>
    <td align="center" width="33%" valign="top">
      <b>11. Karar Arayüzü</b><br/>
      <a href="docs/screenshots/11-vaka-inceleme.png"><img src="docs/screenshots/11-vaka-inceleme.png" width="250" alt="Doktor karar arayüzü"/></a><br/>
      <sub>Röntgen, risk ve 14 patoloji olasılığı</sub>
    </td>
    <td align="center" width="33%" valign="top">
      <b>12. Nihai Karar</b><br/>
      <a href="docs/screenshots/12-doktor-karari.png"><img src="docs/screenshots/12-doktor-karari.png" width="250" alt="Nihai karar"/></a><br/>
      <sub>Doktor notu ve Patoloji / Normal / Şüpheli</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.16.png" width="56" alt="Süs"/>
</p>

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

1. Doktor röntgeni yükler. Görüntü tarayıcıda `224×224` boyutuna getirilir ve piksel değerleri `0–1` aralığına normalize edilir.
2. Model 14 patoloji için olasılık üretir, sonuçlar yüksekten düşüğe sıralanır.
3. Röntgen ve analiz sonucu sunucuya gönderilir, sunucu risk seviyesini belirleyip vakayı kaydeder.
4. Triaj panosu vakaları risk sırasına dizer, doktor vakayı açıp kararını kaydeder (`pending` → `reviewed`).

---

## <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.16.png" width="40" align="absmiddle" alt="Triaj Mantığı"/> Triaj Mantığı

Risk seviyesi, modelin **en yüksek olasılık verdiği patolojinin** skoruna göre belirlenir:

| En yüksek skor | Risk seviyesi |
|---|---|
| `> 0.70` | 🔴 Yüksek |
| `> 0.40` | 🟠 Orta |
| `≤ 0.40` | 🟢 Düşük |
| Analiz yapılamadıysa | ⚪ Bilinmiyor |

Eşikler `src/utils/model.ts` ve `src/supabase/functions/server/index.tsx` içinde tanımlıdır.

<p align="center">
  <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.12.png" width="56" alt="Süs"/>
</p>

---

## <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.12.png" width="40" align="absmiddle" alt="Yapay Zeka Modeli"/> Yapay Zekâ Modeli (Aegis-X)

- **Mimari:** DenseNet121 tabanlı çok etiketli (multi-label) sınıflandırıcı (`GlobalAveragePooling2D` → `Dropout(0.2)` → `Dense(14, activation='sigmoid')`, başlıkta `14.350` eğitilebilir parametre)
- **Format:** TensorFlow.js `layers-model` (`public/tfjs_model/`, `model.json` + 7 ağırlık dosyası; `Keras v3.11.3` → `TF.js Converter v4.22.0`)
- **Giriş:** `224 × 224 × 3` (RGB, `float32`), piksel değerleri min–max (`/255`) ile `[0, 1]` aralığına normalize
- **Çıkış:** 14 patoloji için bağımsız `sigmoid` olasılığı

**Tespit edilen patolojiler:** Atelectasis, Cardiomegaly, Effusion, Infiltration, Mass, Nodule, Pneumonia, Pneumothorax, Consolidation, Edema, Emphysema, Fibrosis, Pleural Thickening, Hernia

### Veri Seti ve Eğitim Özeti

- **Veri seti:** **NIH ChestX-ray14** veri setinden filtrelenmiş **54.999** göğüs röntgeni
- **Bölünme:** `43.999` eğitim / `5.500` doğrulama / `5.500` test
- **Sınıf ağırlıkları:** Dengesiz dağılıma karşı ters frekanslı ağırlıklı ikili çapraz entropi ($W_c = \frac{N_{\text{toplam}}}{14 \times N_c}$; ör. *Hernia*: `12.42`, *Infiltration*: `0.43`)
- **Hiperparametre optimizasyonu (Genetik Algoritma):** 5 nesil (`N = 10` aday, turnuva seçimi $k=3$, uniform crossover $\alpha=0.5$, mutasyon $P_m=0.25$); en iyi aday **`Adam`**, **`lr = 0.01836`**, **`batch = 8`** ile **0.7589** doğrulama AUC değerine ulaştı
- **Fine-tuning:** DenseNet121 omurgası tamamen açıldı (`unfreeze`), `15` epoch, başlangıç öğrenme oranı $1 \times 10^{-5}$ ve `ReduceLROnPlateau`

### Başarım Metrikleri ve Ablasyon Çalışması

| Model Yapılandırması | Ayar Stratejisi | Sınıf Ağırlığı | Test AUC |
|---|---|---|---|
| Baseline DenseNet121 | Manuel / Varsayılan (`Adam`, `lr=1e-3`, `batch=32`) | Kapalı | 0.6120 |
| DenseNet121 + Weights | Manuel / Varsayılan | Açık | 0.6745 |
| Aegis-X (Base) | GA Optimizasyonu (`Adam`, `lr=0.01836`, `batch=8`) | Açık | 0.7310 |
| **Aegis-X (Fine-Tuned)** | **GA + Micro-LR ($1 \times 10^{-5}$)** | **Açık** | **0.7899** |

- **Final Test AUC:** `0.7899` (baseline modele göre **`+0.1779`** artış)
- **Binary Accuracy:** `%95.12` | **Test Loss:** `0.1678` | **Çıkarım süresi:** `~30 ms / görüntü` (RTX 4060 Ti)
- **Açıklanabilirlik:** Çalışma kapsamında **Grad-CAM** ısı haritalarıyla *Infiltration* ve *Cardiomegaly* odak bölgeleri incelenmiştir.

Modelin eğitim süreci, kodları ve değerlendirme sonuçları ayrı bir repoda tutulmaktadır: **[akcigerteshis](https://github.com/ozdizlekli/akcigerteshis)**

<p align="center">
  <img src="docs/Ekran%20Resmi%202026-12-18%2020.10.10.png" width="56" alt="Süs"/>
</p>

---

## <img src="docs/Ekran%20Resmi%202026-12-18%2020.10.10.png" width="40" align="absmiddle" alt="Mimari"/> Mimari

```
┌───────────────────────────────┐        ┌──────────────────────────────────┐
│  Tarayıcı (React + Vite)      │        │  Supabase                        │
│                               │  HTTPS │                                  │
│  • Arayüz (Radix UI/Tailwind) │───────▶│  • Auth (doktor girişi)          │
│  • TensorFlow.js analizi      │        │  • Edge Function (Hono / Deno)   │
│  • Model: /public/tfjs_model  │◀───────│  • Storage (private röntgen      │
└───────────────────────────────┘        │    bucket'ı)                     │
                                         │  • KV Store (hasta, vaka kaydı)  │
                                         └──────────────────────────────────┘
```

<details>
<summary><b>API Uçlarını Göster</b></summary>
<br/>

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

</details>

---

## 🛠️ Kullanılan Teknolojiler

| Katman | Teknoloji |
|---|---|
| Arayüz | React 18, TypeScript, Vite 6 (SWC) |
| Stil | Tailwind CSS v4, Radix UI bileşenleri (shadcn/ui yapısı), Lucide ikonları |
| Grafik | Recharts |
| Yapay zekâ | TensorFlow.js (`@tensorflow/tfjs`), Keras (`DenseNet121` / Aegis-X) |
| Backend | Supabase Edge Functions (Deno + Hono) |
| Veri | Supabase Auth, Storage ve KV Store |

<p align="center">
  <img src="docs/Ekran%20Resmi%202026-12-18%2020.10.15.png" width="56" alt="Süs"/>
</p>

---

## <img src="docs/Ekran%20Resmi%202026-12-18%2020.10.15.png" width="40" align="absmiddle" alt="Kurulum"/> Kurulum ve Çalıştırma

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

> <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.53.png" width="28" align="absmiddle" alt="Güvenlik"/> `SUPABASE_SERVICE_ROLE_KEY` değerini asla istemci koduna veya repoya koymayın. Yalnızca `anon` anahtarı tarayıcıda kullanılabilir.

### Kendi modelinizi bağlama

Farklı bir Keras modeli kullanmak için:

```bash
pip install tensorflowjs
tensorflowjs_converter --input_format=keras your_model.keras ./public/tfjs_model
```

Modelin girişi `224×224×3`, çıkışı 14 olasılık olmalı ve etiket sırası `src/utils/model.ts` içindeki `PATHOLOGY_LABELS` ile aynı olmalıdır. Ayrıntılar için `src/KERAS_MODEL_SETUP.md`.

<details>
<summary><b>📁 Proje Yapısını Göster</b></summary>
<br/>

```
KlinikDestekveTriageSistemi/
├── docs/
│   ├── banner.jpeg               # Kapak görseli
│   └── screenshots/              # 12 ekran görüntüsü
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

</details>

<p align="center">
  <img src="docs/Ekran%20Resmi%202026-12-18%2020.10.20.png" width="56" alt="Süs"/>
</p>

---

## <img src="docs/Ekran%20Resmi%202026-12-18%2020.10.20.png" width="40" align="absmiddle" alt="Sınırlamalar"/> Sınırlamalar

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

## 🔗 İlgili Projeler ve Katkıda Bulunma

- <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.12.png" width="28" align="absmiddle" alt="Model"/> **Model eğitimi (Aegis-X):** [akcigerteshis](https://github.com/ozdizlekli/akcigerteshis)
- 🤝 **Katkıda bulunma:** Proje açık kaynaklıdır. Önerileriniz ve hata bildirimleriniz için *Issue* açabilir veya *Pull Request* gönderebilirsiniz.

---

<p align="center">
  <img src="docs/Ekran%20Resmi%202026-12-18%2020.09.04.png" width="48" alt="CheXAssist"/>
  <br/>
  <sub><b>CheXAssist</b> • <a href="https://github.com/ozdizlekli/akcigerteshis">Aegis-X Model Reposu</a> • Açık kaynaklı klinik karar destek prototipi</sub>
</p>
