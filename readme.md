# 🌾 PadiScan: Wheat Plant Disease Classification

## 📌 Deskripsi Proyek
Proyek ini bertujuan membangun model **Image Classification** untuk mendeteksi berbagai **penyakit tanaman gandum (wheat)** berdasarkan citra daun/tanaman.

Model dikembangkan menggunakan **Deep Learning (CNN + Transfer Learning)** untuk mengklasifikasikan gambar ke dalam beberapa kategori penyakit secara otomatis.

---

## 🎯 Tujuan
- Mengklasifikasikan penyakit tanaman gandum dari gambar  
- Membantu deteksi dini penyakit secara otomatis  
- Membangun model dengan performa tinggi dan generalisasi yang baik  

---

## 📊 Dataset
Dataset yang digunakan adalah [**Wheat Plant Diseases Dataset**](https://www.kaggle.com/datasets/kushagra3204/wheat-plant-diseases) dari Kaggle.

**Informasi Dataset:**
- Jumlah gambar: **14.155**
- Resolusi: **High-resolution**
- Jenis data: **Real-world images (tanpa augmentasi buatan)**
- Total kelas: **15 kelas penyakit**

**Contoh Kelas:**
- Aphid (Pest)  
- Mite (Pest)  
- Stem Fly  
- Black Rust / Brown Rust / Yellow Rust  
- Fusarium Head Blight  
- Wheat Blast  
- Septoria  
- Tan Spot  
- Mildew  
- Healthy  

Dataset mencakup penyakit akibat:
- Fungi  
- Bakteri  
- Virus  
- Faktor lingkungan  

---

## ⚙️ Metode

### 🔹 Arsitektur Model
- Transfer Learning: **MobileNetV2**
- Custom CNN Layers (Conv2D + Pooling)
- Fully Connected Layer + Dropout

### 🔹 Training Strategy
- Feature Extraction (freeze base model)
- Fine-tuning (unfreeze sebagian layer)
- Callback:
  - Early Stopping  
  - ReduceLROnPlateau  
  - Model Checkpoint  

---

## 📈 Hasil Model

```
Train Accuracy      : 0.9374
Validation Accuracy : 0.8933
Test Accuracy       : 0.8640
```

### 📊 Ringkasan

* Validation Accuracy: **~89%**
* Test Accuracy: **~86%**

Model berhasil memenuhi target akurasi **>85%** dan mampu melakukan generalisasi dengan cukup baik.

---

## 🧠 Contoh Hasil Inference

![Contoh Hasil Inference di PadiScan](images/contoh_inference_web.webp)

---

## 📁 Output Model
Model disimpan dalam beberapa format agar fleksibel untuk berbagai kebutuhan deployment:

- **SavedModel (TensorFlow)** → untuk production, TensorFlow Serving, dan TFLite  
- **.keras (Keras Native Format)** → untuk training ulang / fine-tuning / inference model  
- **TensorFlow Lite (.tflite)** → untuk deployment di mobile (Android/iOS)  
- **TensorFlow.js (tfjs)** → untuk deployment di web (browser)  
- **label.txt** → daftar nama class (urutan label)

---

## 🧠 Insight

* Transfer Learning efektif untuk dataset image skala menengah
* Dataset real-world membantu generalisasi model
* Fine-tuning meningkatkan performa model

---

## 🚀 Cara Menjalankan

### 1. Clone Repository

```bash
git clone https://github.com/syukronJazila/Klasifikasi-Penyakit-Padi.git
cd Klasifikasi-Penyakit-Padi
```

### 2. Install Dependency

```bash
pip install -r requirements.txt
```

### 3. Jalankan Notebook

Gunakan Jupyter Notebook untuk:

* Training model
* Evaluasi
* Inference

---

## 🌐 Demo Web (GitHub Pages)

[![Tampilan awal PadiScan](images/tampilan_web.webp)](https://syukronjazila.github.io/Klasifikasi-Penyakit-Padi/)

🔗 **[https://syukronjazila.github.io/Klasifikasi-Penyakit-Padi/](https://syukronjazila.github.io/Klasifikasi-Penyakit-Padi/)**

---

## ⚠️ Catatan Penting !!!

Seluruh proses berikut:

* Training
* Evaluasi
* Inference

Dijalankan menggunakan **Kaggle Notebook** karena:

* Keterbatasan GPU lokal
* Dataset langsung tersedia di Kaggle
* Mempermudah proses loading data dan training

> **WARNING!**  
> **Perlu diperhatikan:**  
> Jika proyek ini dijalankan di lingkungan lain seperti **lokal** atau **Google Colab**, kemungkinan besar **diperlukan beberapa penyesuaian**, terutama pada:
> - Path dataset  
> - Konfigurasi GPU/CPU  
> - Manajemen file dan penyimpanan  
---

## 🛠️ Teknologi

* Python
* TensorFlow / Keras
* NumPy
* Matplotlib
* Scikit-learn

---

# 👨‍💻 Author

Muhammad Syukron Jazila

---

# 📄 License

Licensed under [MIT License](https://github.com/syukronJazila/parkour-ruokrap/blob/main/LICENSE)

Silakan digunakan, dipelajari, dimodifikasi, dan dikembangkan kembali dengan tetap mencantumkan atribusi kepada pembuat proyek.
