# 🧠 Keras Model Entegrasyonu Kurulum Rehberi

Bu rehber, kendi Keras modelinizi sisteme nasıl entegre edeceğinizi adım adım anlatır.

---

## 📋 Gereksinimler

- Python 3.7+
- TensorFlow 2.x
- tensorflowjs kütüphanesi

---

## 🔧 ADIM 1: TensorFlow.js Kütüphanesini Kurun

```bash
pip install tensorflowjs
```

---

## 📦 ADIM 2: Keras Modelinizi TensorFlow.js Formatına Çevirin

Aşağıdaki komutu terminalinizde çalıştırın:

```bash
tensorflowjs_converter \
    --input_format=keras \
    your_model.keras \
    ./public/tfjs_model
```

### Parametreler:
- `--input_format=keras`: Keras 3.0+ (.keras) formatını belirtir
- `your_model.keras`: Kendi model dosyanızın yolu
- `./public/tfjs_model`: Çıktı klasörü (bu klasörü değiştirmeyin!)

### Çıktı:
Komut çalıştıktan sonra `public/tfjs_model/` klasöründe şu dosyalar oluşacak:
- `model.json` - Model mimarisi ve metadata
- `group1-shard1of*.bin` - Model ağırlıkları (birden fazla dosya olabilir)

---

## 📁 ADIM 3: Model Dosyalarını Doğrulayın

`public/tfjs_model/` klasör yapısı şöyle olmalı:

```
public/
└── tfjs_model/
    ├── model.json
    ├── group1-shard1of1.bin
    └── (diğer shard dosyaları varsa)
```

---

## ✅ ADIM 4: Model Özellikleri Kontrolü

Kodda modelinizin şu özellikleri kullanılıyor:

### Input:
- **Boyut:** 224 × 224 piksel
- **Kanallar:** RGB (3 kanal)
- **Normalizasyon:** 0-1 arası (piksel değerleri 255'e bölünüyor)

### Output:
- **Format:** 14 adet probability değeri (0-1 arası)
- **Sıralama:** Patoloji isimleri şu sırada olmalı:

```javascript
1.  Atelectasis
2.  Cardiomegaly
3.  Effusion
4.  Infiltration
5.  Mass
6.  Nodule
7.  Pneumonia
8.  Pneumothorax
9.  Consolidation
10. Edema
11. Emphysema
12. Fibrosis
13. Pleural Thickening
14. Hernia
```

**ÖNEMLİ:** Modelinizin output sırası farklıysa, `/utils/model.ts` dosyasındaki `PATHOLOGY_LABELS` array'ini modelinize göre düzenleyin.

---

## 🧪 ADIM 5: Test Edin

1. Uygulamayı başlatın
2. Bir hasta oluşturun
3. Röntgen görüntüsü yükleyin
4. Console'da şu logları görmelisiniz:
   ```
   Loading TensorFlow.js model...
   Model loaded successfully
   Running AI analysis on X-ray image...
   AI analysis completed: [...]
   ```

---

## 🐛 Hata Giderme

### "Model yüklenemedi" Hatası
**Çözüm:** `public/tfjs_model/model.json` dosyasının var olduğundan emin olun.

### "is not a valid asm.js module" Hatası
**Çözüm:** TensorFlow.js backend'ini kontrol edin. WebGL kullanılıyor olmalı.

### Yanlış Tahmin Sonuçları
**Çözüm:** 
- Model input preprocessing'ini kontrol edin (224x224, RGB, 0-1 normalizasyon)
- Patoloji label sırasını kontrol edin

### Model Dosyası Çok Büyük
**Çözüm:** 
- Model quantization kullanın:
  ```bash
  tensorflowjs_converter \
      --input_format=keras \
      --quantization_bytes=2 \
      your_model.keras \
      ./public/tfjs_model
  ```

---

## 📊 Model Performans Notları

- **İlk Yükleme:** Model ilk kez yüklendiğinde 2-5 saniye sürebilir
- **Sonraki Tahminler:** Çok hızlı (~100-500ms)
- **GPU Hızlandırma:** WebGL backend otomatik kullanılır
- **Dosya Boyutu:** Ortalama 20-50MB (modele bağlı)

---

## 🔄 Model Güncelleme

Modelinizi güncellemek için:

1. Yeni modeli TensorFlow.js'e çevirin (ADIM 2)
2. `public/tfjs_model/` klasöründeki dosyaları değiştirin
3. Browser cache'i temizleyin (Ctrl+Shift+R veya Cmd+Shift+R)
4. Sayfayı yenileyin

---

## 💡 İpuçları

✅ **Model preload:** Uygulama başlarken model otomatik yüklenir (App.tsx)  
✅ **Browser cache:** Model dosyaları browser'da cache'lenir, ikinci yükleme çok hızlı  
✅ **Offline çalışma:** Model dosyaları lokal olduğu için internet gerektirmez  
✅ **Privacy:** Görüntüler sunucuya gönderilmeden browser'da analiz edilir  

---

## 🆘 Destek

Model entegrasyonu ile ilgili sorunlar için:
1. Console loglarını kontrol edin
2. Network sekmesinde model.json yüklenip yüklenmediğini kontrol edin
3. Model dosya boyutlarını kontrol edin

---

**✨ Entegrasyon başarılı olunca, sisteminiz artık kendi Keras modeliniz ile çalışıyor olacak!**
