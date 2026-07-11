import { GoogleGenAI } from "@google/genai";

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const body = await req.json();
    const { cpText, elements } = body;

    if (!cpText) {
      return new Response(JSON.stringify({ error: "Teks CP tidak boleh kosong" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const elemenPrompt = elements && elements.length > 0 
      ? `Untuk setiap tujuan pembelajaran, tentukan juga elemen mana yang paling relevan dari daftar elemen berikut: ${elements.join(", ")}.` 
      : `Jika teks CP mengandung nama elemen (seperti 'Menyimak', 'Membaca', dll), masukkan ke dalam field elemen.`;

    const prompt = `
Anda adalah seorang ahli Kurikulum Merdeka di Indonesia. 
Tugas Anda adalah menganalisis teks Capaian Pembelajaran (CP) berikut dan memecahnya menjadi Tujuan Pembelajaran (TP) yang terukur dan spesifik, serta membuat Kriteria Ketercapaian Tujuan Pembelajaran (KKTP).

Teks CP:
"${cpText}"

Instruksi:
1. Pecah CP di atas menjadi beberapa Tujuan Pembelajaran (TP).
2. Untuk setiap TP, tentukan:
   - "elemen": Elemen CP yang sesuai (misal: "Menyimak", "Pemahaman Biologi", dll). ${elemenPrompt}
   - Kata Kerja Operasional (KKO) (misal: Menjelaskan, Mengidentifikasi, Merancang).
   - Materi inti yang dipelajari.
   - Alokasi waktu (JP) yang masuk akal (misal 2, 4, 6).
   - Strategi/Metode mengajar yang cocok (misal: Project Based Learning, Praktikum, Demonstrasi).
   - Sarana prasarana yang diperlukan (misal: Bengkel, Komputer, Alat Praktik).
3. Untuk setiap TP, buat:
   - "indikator": array of string berisi 2-3 indikator asesmen (sub-bagian spesifik yang terukur) untuk mencapai TP tersebut. Contoh: ["Mampu mendeskripsikan...", "Mampu menguraikan..."]
   - Rubrik KKTP dengan 4 level:
     - Baru Berkembang (0-60)
     - Layak (61-75)
     - Cakap (76-85)
     - Mahir (86-100)

Kembalikan hasil HANYA dalam format JSON dengan struktur persis seperti berikut (jangan tambahkan markdown lain atau penjelasan):
{
  "tujuanPembelajaran": [
    {
      "elemen": "Nama Elemen",
      "kko": "Memahami",
      "materi": "Konsep Dasar",
      "alokasiJP": 4,
      "strategi": "Project Based Learning",
      "sarpras": "Software CAD, Komputer",
      "kktp": {
        "indikator": [
          "Mampu menyusun draft gambar kerja...",
          "Mampu membaca simbol kelistrikan..."
        ],
        "baruBerkembang": "Deskripsi level baru berkembang",
        "layak": "Deskripsi level layak",
        "cakap": "Deskripsi level cakap",
        "mahir": "Deskripsi level mahir"
      }
    }
  ]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.2,
        responseMimeType: "application/json",
      }
    });

    if (!response.text) {
      throw new Error("No response from AI");
    }
    
    const textResponse = response.text.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '');
    const parsedData = JSON.parse(textResponse);
    
    return new Response(JSON.stringify(parsedData), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error: any) {
    console.error("AI Analysis error:", error);
    
    let errorMessage = "Gagal menganalisis CP. Pastikan API Key valid atau coba lagi nanti.";
    
    const errString = error?.toString() || "";
    if (
      error?.status === 503 || 
      errString.includes("503") || 
      errString.includes("UNAVAILABLE") ||
      errString.includes("high demand")
    ) {
      errorMessage = "Sistem AI sedang mengalami lonjakan permintaan (High Demand). Mohon tunggu beberapa saat dan coba lagi.";
    } else if (errString.includes("JSON")) {
      errorMessage = "Sistem AI menghasilkan format yang tidak valid (Bukan JSON). Mohon coba lagi.";
    }
    
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
