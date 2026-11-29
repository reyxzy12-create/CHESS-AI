
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "GEMINI_API_KEY belum dipasang di Vercel."
    });
  }

  try {
    const {
      message,
      context,
      history = []
    } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Pesan tidak boleh kosong."
      });
    }

    const safeHistory = Array.isArray(history)
      ? history.slice(-8)
      : [];

    const transcript = safeHistory
      .map(item =>
        `${item.role === "model" ? "Tutor" : "Pengguna"}: ${String(item.content || "").slice(0, 1200)}`
      )
      .join("\n");

    const prompt = `
Kamu adalah CHESS-AI Tutor, pelatih catur yang ramah, jelas, dan sabar.

Jawab dalam Bahasa Indonesia.
Bantu pengguna belajar, bukan sekadar memberi jawaban.

Gunakan notasi catur seperti Nf3 atau e4 bila relevan.
Jelaskan alasan, ancaman, dan ide strateginya dengan bahasa sederhana.

Jangan mengarang posisi atau langkah.
Jika data tidak cukup, katakan dengan jujur.

FEN adalah posisi saat ini.
PGN adalah riwayat langkah.

Kamu bukan engine catur, jadi jangan mengklaim sudah menghitung variasi secara sempurna.
Jika diminta langkah terbaik, gunakan hasil Stockfish jika tersedia.

KONTEKS PERMAINAN:

FEN:
${String(context?.fen || "tidak tersedia")}

Langkah terbaik Stockfish (UCI):
${String(context?.bestMoveUci || "belum dianalisis")}

Notasi langkah terbaik:
${String(context?.bestMoveSan || "belum tersedia")}

PGN:
${String(context?.pgn || "belum ada")}

Giliran:
${String(context?.turn || "tidak diketahui")}

Status:
${String(context?.status || "tidak diketahui")}

Langkah terakhir:
${String(context?.lastMove || "tidak ada")}

Mode:
${String(context?.mode || "tidak diketahui")}

RIWAYAT CHAT:
${transcript || "Belum ada."}

PERTANYAAN PENGGUNA:
${message.slice(0, 1200)}
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                { text: prompt }
              ]
            }
          ],

          generationConfig: {
            temperature: 0.45,
            maxOutputTokens: 700
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error:
          data?.error?.message ||
          "Gemini gagal memproses pesan."
      });
    }

    const reply = data?.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      return res.status(502).json({
        error: "Gemini tidak memberikan jawaban."
      });
    }

    return res.status(200).json({
      reply
    });

  } catch (error) {
    return res.status(500).json({
      error: "Terjadi kesalahan pada server AI."
    });
  }
}
