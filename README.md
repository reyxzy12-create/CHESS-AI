# ♟️ CHESS-AI — Play & Learn

CHESS-AI adalah aplikasi permainan catur berbasis web dengan tampilan minimalis modern. Mainkan catur melawan AI, bermain bersama teman, dan pelajari strategi melalui AI Tutor.

✨ Features

- ♟️ Play vs AI — Bermain melawan engine catur Stockfish.
- 👥 Play with Friend — Bermain dua pemain pada satu perangkat.
- 🤖 AI Tutor — Asisten AI yang membantu memahami posisi dan strategi catur.
- 💬 Floating AI Chat — Bertanya kepada AI tanpa meninggalkan permainan.
- ↩️ Undo Move — Membatalkan langkah sebelumnya.
- 🔄 Reset Board — Memulai ulang permainan.
- 🔃 Flip Board — Membalik posisi papan catur.
- 📜 Move History — Melihat riwayat langkah permainan.
- 🎨 Modern UI — Desain minimalis dengan papan catur 2D berwarna hijau dan putih.

🛠️ Technologies

- HTML5
- CSS3
- JavaScript
- "Chess.js" (https://github.com/jhlywa/chess.js)
- "Stockfish" (https://stockfishchess.org/)
- "Google Gemini API" (https://ai.google.dev/)
- "Vercel" (https://vercel.com/)

📁 Project Structure

CHESS-AI/
│
├── api/
│   └── chat.js
│
├── index.html
├── style.css
├── script.js
├── package.json
├── vercel.json
└── README.md

🚀 Getting Started

1. Clone Repository

git clone https://github.com/USERNAME/CHESS-AI.git

2. Open Project

cd CHESS-AI

3. Install Dependencies

npm install

4. Configure Gemini API

Buat API Key melalui Google AI Studio:

https://aistudio.google.com/apikey

Tambahkan Environment Variable berikut pada pengaturan proyek Vercel:

GEMINI_API_KEY=YOUR_GEMINI_API_KEY

Important: Jangan pernah memasukkan API Key ke dalam file JavaScript frontend atau mengunggahnya ke GitHub.

5. Run Locally

npm run dev

Aplikasi akan dijalankan melalui Vercel Development Environment.

☁️ Deployment

CHESS-AI dapat di-deploy menggunakan Vercel.

1. Upload repository ke GitHub.
2. Buka "Vercel" (https://vercel.com/).
3. Import repository CHESS-AI.
4. Tambahkan "GEMINI_API_KEY" di Environment Variables.
5. Deploy project.

🎨 Design

CHESS-AI menggunakan konsep desain:

- Minimalist interface
- 2D chessboard
- Green and white chessboard squares
- Solid black and white chess pieces
- Clean typography
- Responsive layout

📌 Notes

- Fitur Play with Friend pada versi ini menggunakan mode local multiplayer pada satu perangkat.
- AI Tutor menggunakan Google Gemini API.
- Analisis langkah komputer menggunakan Stockfish.
- Koneksi internet diperlukan untuk memuat layanan eksternal dan menggunakan AI Tutor.

📄 License

This project is open-source. You may use, modify, and improve this project according to the repository's license.

---

<p align="center">
  **CHESS-AI — Play Smart. Think Ahead.**
</p>
