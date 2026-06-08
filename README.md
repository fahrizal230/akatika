# Petualangan Matematika Budaya

Website game matematika untuk anak SD kelas IV, dibuat berdasarkan instrumen pretest dan posttest kemampuan pemecahan masalah matematis.

## Fitur

- 2 stage permainan:
  - Stage 1: 10 soal mudah/lumayan mudah, 2 soal untuk setiap indikator dari pretest dan posttest.
  - Stage 2: 5 soal agak sulit, 1 soal untuk setiap indikator dengan angka dan konteks yang sedikit lebih menantang.
- Tema budaya lokal: jenang, batik, pasar tradisional, egrang, gobak sodor, ruang pameran budaya.
- Musik piano sederhana berbasis Web Audio API, jadi tidak perlu file audio tambahan.
- Animasi transisi, kartu soal, badge, progress bar, confetti, dan efek suara benar/salah.
- Khusus Stage 1: panduan animasi langkah Polya per soal: diketahui, ditanyakan, rencana, penyelesaian, serta cek dan kesimpulan.
- Review jawaban di akhir stage.
- Skor terbaik disimpan di localStorage browser.

## Stack

- React 19.2.7
- React DOM 19.2.7
- Vite 8.0.16
- Tailwind CSS 4.3.0 dengan plugin `@tailwindcss/vite`
- Framer Motion 12.38.0
- Lucide React 1.17.0
- Canvas Confetti 1.9.4

## Cara menjalankan

```bash
npm install
npm run dev
```

Lalu buka alamat yang muncul di terminal, biasanya:

```bash
http://localhost:5173
```

## Build production

```bash
npm run build
npm run preview
```

## Catatan guru/pengembang

- Semua data soal ada di `src/data/questions.js`.
- Ganti opsi jawaban, penjelasan, indikator, atau `polyaSteps` langsung di file tersebut.
- `polyaSteps` hanya dipakai di Stage 1 agar latihan awal lebih terbimbing.
- Musik piano harus dinyalakan dengan klik tombol musik karena browser modern membatasi autoplay audio.
