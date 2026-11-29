CHESS-AI
Website catur minimalis dengan papan 2D hijau-putih, bidak hitam-putih, mode melawan Stockfish, mode dua pemain lokal, dan chat AI Tutor berbasis Gemini.
Menjalankan lokal
Install Node.js dan Vercel CLI: npm i -g vercel
Masuk ke folder project.
Jalankan vercel dev.
Buat file .env.local dan isi: GEMINI_API_KEY=API_KEY_GEMINI_KAMU
Buka alamat lokal yang diberikan Vercel.
Deploy ke Vercel
Upload project ke GitHub lalu import repository di Vercel.
Di Vercel buka Project Settings → Environment Variables.
Tambahkan:
Name: GEMINI_API_KEY
Value: API key Gemini milikmu
Simpan lalu lakukan Redeploy.
Jangan pernah menaruh API key Gemini di script.js, index.html, atau file frontend.
Catatan
Mode teman pada versi awal adalah local two-player pada satu perangkat. Multiplayer online membutuhkan backend, database, dan sinkronisasi realtime.
Stockfish dimuat sebagai Web Worker dari CDN. Jika CDN/package berubah atau diblokir jaringan, status engine akan menunjukkan bahwa engine tidak tersedia.
Gemini Tutor mengirim FEN dan PGN posisi permainan ke endpoint server /api/chat.