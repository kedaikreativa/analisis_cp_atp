import { GoogleGenAI } from "@google/genai";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { cpText, phase, grade, subject, elementCPs } = req.body;

    if (!cpText && (!elementCPs || elementCPs.length === 0)) {
      return res.status(400).json({ error: "Teks CP tidak boleh kosong" });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `Anda adalah ahli kurikulum dan instruksional design Kurikulum Merdeka. 
Tugas Anda adalah memecah Capaian Pembelajaran (CP) berikut menjadi Tujuan Pembelajaran (TP), Alur Tujuan Pembelajaran (ATP), dan Kriteria Ketercapaian Tujuan Pembelajaran (KKTP).
Pastikan hasil analisis Anda menghasilkan Tujuan Pembelajaran (TP) yang memecah kompetensi majemuk menjadi spesifik, sesuai dengan materi, dan sangat relevan untuk meningkatkan kompetensi, khususnya keterampilan praktik (hardskill & softskill) untuk SMK/Kejuruan.

Contoh Pemecahan CP yang baik:
CP: "Menerapkan perencanaan (berupa gambar kerja, kebutuhan alat, bahan serta biaya), pemasangan instalasi motor listrik"
TP yang dihasilkan:
1. Menerapkan perencanaan gambar kerja pemasangan instalasi motor
2. Menerapkan perencanaan kebutuhan alat dan bahan pemasangan instalasi motor
3. Menerapkan perencanaan biaya pemasangan instalasi motor

Informasi Konteks:
- Mata Pelajaran: ${subject || "Tidak disebutkan"}
- Fase: ${phase || "Tidak disebutkan"}
- Kelas: ${grade || "Tidak disebutkan"}

Teks CP / Elemen yang dianalisis:
${elementCPs && elementCPs.length > 0 
  ? elementCPs.map((e: any) => `Elemen: ${e.element}\nCP: ${e.cpText}`).join('\n\n')
  : `CP: ${cpText}`
}

Instruksi:
1. Ekstrak dan pecah CP menjadi Tujuan Pembelajaran (TP) yang spesifik (seperti contoh di atas).
   Jika ada beberapa Elemen, kelompokkan TP berdasarkan Elemennya.
   Untuk setiap TP, tentukan Kata Kerja Operasional (KKO) dan Ruang Lingkup Materi.
   Teks lengkap TP adalah gabungan dari KKO dan Materi (misal: "Menerapkan perencanaan gambar kerja pemasangan instalasi motor").
2. Untuk setiap TP, tentukan:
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
  "tps": [
    {
      "id": "generate_unique_string_1",
      "elemen": "Nama Elemen (jika ada)",
      "kko": "Menerapkan",
      "materi": "perencanaan gambar kerja pemasangan instalasi motor",
      "text": "Menerapkan perencanaan gambar kerja pemasangan instalasi motor",
      "jp": 4,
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
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    if (!response.text) {
      throw new Error("No response from AI");
    }
    
    const parsedData = JSON.parse(response.text);
    
    return res.status(200).json(parsedData);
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
    
    return res.status(500).json({ error: errorMessage });
  }
}
