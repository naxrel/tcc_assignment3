# Notes App - Struktur Folder

Dokumen ini menjelaskan struktur folder dan file untuk proyek backend (dan frontend sederhana) dari aplikasi Notes.

## Struktur Direktori

```text
be/
│
├── config/
│   └── db.js                 # Konfigurasi dan koneksi ke database.
│
├── controller/
│   └── noteController.js     # Logika bisnis untuk menangani request API terkait catatan (CRUD: Create, Read, Update, Delete).
│
├── public/                   # Direktori untuk menyajikan file statis (Frontend sederhana).
│   ├── index.html            # Tampilan antarmuka utama (HTML).
│   ├── script.js             # Logika client-side dan pemanggilan API ke backend.
│   └── style.css             # Gaya (styling) antarmuka pengguna.
│
├── routes/
│   └── noteRoutes.js         # Definisi rute (endpoints) API yang menghubungkan URL dengan fungsi di dalam controller.
│
├── .dockerignore             # Daftar file/folder yang diabaikan saat proses build Docker image.
├── .env                      # Variabel lingkungan (environment variables) seperti konfigurasi port, kredensial DB.
├── .gitignore                # Daftar file/folder yang diabaikan oleh Git (contoh: node_modules, .env).
├── Dockerfile                # Instruksi untuk membuat Docker image dari aplikasi ini.
├── index.js                  # Entry point (file utama) dari server Express.js.
├── package-lock.json         # Mencatat versi spesifik dari dependensi yang terinstal.
└── package.json              # Informasi proyek, script eksekusi, dan daftar dependensi npm.
```

## Deskripsi Modul Utama

1. **`index.js`**
   Merupakan titik awal jalannya aplikasi Node.js. File ini menginisialisasi server Express, mengatur *middleware*, melayani file statis dari folder `public`, dan mendaftarkan rute dari folder `routes`.

2. **`config/db.js`**
   Menangani koneksi ke database. Hal ini dipisahkan agar modul lain dapat dengan mudah mengimpor dan menggunakan koneksi tanpa perlu mengatur ulang koneksi setiap saat.

3. **`routes/noteRoutes.js`**
   Memisahkan routing (jalur URL) dari logika aplikasi. Rute ini menentukan fungsi pengontrol (*controller*) mana yang akan dijalankan ketika rute tertentu (misalnya `GET /notes` atau `POST /notes`) dipanggil.

4. **`controller/noteController.js`**
   Berisi fungsi-fungsi yang berisi logika bisnis aplikasi. Misalnya, bagaimana data catatan diambil dari database, divalidasi, dan dikirimkan kembali sebagai *response* HTTP.

5. **`public/` (Frontend)**
   Folder ini berisi file-file statis untuk tampilan aplikasi. `index.html` sebagai kerangka halaman, `style.css` untuk desain, dan `script.js` untuk membuat halaman menjadi interaktif dan dapat mengambil/mengirim data ke server API.

6. **Konfigurasi Docker & Environment**
   - **`Dockerfile`**: Menentukan lingkungan sistem dan cara aplikasi ini dibuild menjadi *container* Docker.
   - **`.env`**: Menyimpan data sensitif yang tidak boleh di-*hardcode* atau di-push ke *version control* (contoh: password database).
