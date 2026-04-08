# CheXAssist: Klinik Destek ve Triaj Sistemi

CheXAssist, sağlık profesyonellerine göğüs röntgeni (X-ray) analizlerinde destek olmak ve hastaları yapay zeka öngörülerine göre aciliyet sırasına koymak (triaj) amacıyla geliştirilmiş modern bir web uygulamasıdır. 

Derin öğrenme modellerinin ürettiği karmaşık verileri, doktorların hızlı ve doğru karar almasını sağlayacak kullanıcı dostu bir arayüzle sunar.

## Öne Çıkan Özellikler

* **Akıllı Triaj Yönetimi:** Hastaları, tespit edilen patolojilerin kritiklik seviyesine göre sıralayarak acil vakalara öncelik verilmesini sağlar.
* **Modern ve Dinamik Arayüz:** Sağlık çalışanlarının gözünü yormayan, hızlı tepki veren ve sezgisel gezinme sunan tasarım (App.tsx üzerinden yönlendirmeler).
* **Anlık Analiz Görüntüleme:** Yüklenen röntgenlerin ve yapay zeka tarafından tespit edilen bulguların detaylı ve anlaşılır bir şekilde listelenmesi.
* **Modüler Yapı:** Farklı yapay zeka teşhis modelleriyle (örneğin 14 farklı patoloji tespiti yapan modeller) kolayca entegre edilebilir esnek mimari.

---

## Kullanılan Teknolojiler

Bu proje, yüksek performans ve sürdürülebilirlik için modern web teknolojileri ile inşa edilmiştir:

* **Çatı (Framework):** React (v18)
* **Dil:** TypeScript
* **Derleyici / Paketleyici:** Vite
* **Stil ve Tasarım:** Tailwind CSS
* **Yönlendirme:** React Router Dom
* **İkonlar:** Lucide React

---

## Ekran Görüntüleri

*(Projenizin arayüzünü gösteren görselleri bu alana ekleyebilirsiniz. Görselleri public veya özel bir assets klasörüne koyup yollarını aşağıya yazmanız yeterlidir.)*

![Ana Ekran/Dashboard](gorsel-yolu-gelecek.png)
![Analiz ve Triaj Ekranı](gorsel-yolu-gelecek.png)

---

## Kurulum ve Çalıştırma

Projeyi yerel ortamınızda çalıştırmak için Node.js'in bilgisayarınızda kurulu olması gerekmektedir. Aşağıdaki adımları izleyerek projeyi ayağa kaldırabilirsiniz:

**1. Repoyu Klonlayın**
```bash
git clone [https://github.com/KULLANICI_ADIN/Klinik_Destek_ve_Triaj.git](https://github.com/ozdizlekli/Klinik_Destek_ve_Triaj.git)
cd Klinik_Destek_ve_Triaj 

**2. Bağımlılıkları Yükleyin**
```bash
npm install

**3. Geliştirme Sunucusunu Başlatın**

```bash
npm run dev
*Bu komutu çalıştırdıktan sonra terminalde verilen bağlantıya (genellikle http://localhost:5173) tıklayarak uygulamayı tarayıcınızda görüntüleyebilirsiniz.

**4. Üretime Hazırlama (Build)**
*Projeyi canlıya almak (deploy) için optimize edilmiş dosyaları oluşturmak isterseniz:

```bash
npm run build
##Proje Mimari Dokümantasyonu
*Sistemin triaj algoritmaları, kullanım senaryoları ve sistem tasarımı hakkında daha detaylı bilgi için repoda yer alan CheXAssistson.pdf dokümanını inceleyebilirsiniz. Bu doküman, uygulamanın klinik süreçlere nasıl entegre edilebileceği konusunda kapsamlı bilgiler içermektedir.

##İlgili Projeler
*Bu arayüzün gücünü aldığı yapay zeka modelinin eğitim süreçleri ve kodları için [Akciğer Teşhis Modeli Repo Linki] adresini ziyaret edebilirsiniz.

##Katkıda Bulunma
*Bu proje açık kaynaklıdır. Geliştirme önerileriniz veya karşılaştığınız hatalar için "Issue" açabilir ya da "Pull Request" gönderebilirsiniz.
