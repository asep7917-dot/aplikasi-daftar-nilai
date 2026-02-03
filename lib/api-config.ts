// API Configuration untuk Longcat.chat
// OpenAI-compatible API

const API_BASE_URL = 'https://api.longcat.chat/openai/v1';
const API_KEY_STORAGE = 'longcat-api-key';

// Default API Key (tertanam)
const DEFAULT_API_KEY = 'ak_2Q96Ri9Nj2MH7Du4EV62E7Zj54g32';

export interface ChatMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

export interface JurnalAIResult {
    tujuanPembelajaran: string;
    kegiatanPembelajaran: string;
    materiPokok: string;
}

// Get API Key - returns default if not overridden in localStorage
export function getApiKey(): string {
    if (typeof window === 'undefined') return DEFAULT_API_KEY;
    return localStorage.getItem(API_KEY_STORAGE) || DEFAULT_API_KEY;
}

// Save API Key to localStorage
export function saveApiKey(apiKey: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(API_KEY_STORAGE, apiKey);
}

// Remove API Key from localStorage
export function removeApiKey(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(API_KEY_STORAGE);
}

// Test API connection
export async function testApiConnection(apiKey: string): Promise<{ success: boolean; message: string }> {
    try {
        const response = await fetch(`${API_BASE_URL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'LongCat-Flash-Thinking-2601',
                messages: [{ role: 'user', content: 'Halo' }],
                max_tokens: 10
            })
        });

        if (response.ok) {
            return { success: true, message: 'Koneksi berhasil!' };
        } else {
            const error = await response.json();
            return { success: false, message: error.error?.message || 'Koneksi gagal' };
        }
    } catch (error) {
        return { success: false, message: 'Gagal terhubung ke server' };
    }
}

// Generate jurnal content with AI
export async function generateJurnalWithAI(
    apiKey: string,
    fase: string,
    kelas: string,
    mataPelajaran: string,
    hari: string,
    tanggal: string
): Promise<JurnalAIResult | null> {
    const prompt = `Anda adalah asisten guru SD yang membantu membuat jurnal pembelajaran harian Kurikulum Merdeka.

Konteks:
- Fase: ${fase}
- Kelas: ${kelas}
- Mata Pelajaran: ${mataPelajaran}
- Hari/Tanggal: ${hari}, ${tanggal}

Buatkan konten jurnal pembelajaran dengan format JSON berikut (HANYA JSON, tanpa penjelasan lain):
{
    "tujuanPembelajaran": "(1 kalimat singkat tanpa awalan 'Peserta didik mampu', sesuai CP Kurikulum Merdeka)",
    "kegiatanPembelajaran": "(singkat: pembuka, inti, penutup dalam 1 paragraf)",
    "materiPokok": "(1 frasa singkat tentang materi)"
}

Jawab HANYA dalam format JSON valid, tanpa markdown code block.`;

    try {
        const response = await fetch(`${API_BASE_URL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'LongCat-Flash-Thinking-2601',
                messages: [
                    { role: 'system', content: 'Anda adalah asisten pendidikan Indonesia yang membantu guru membuat dokumentasi pembelajaran. Selalu jawab dalam format JSON yang valid.' },
                    { role: 'user', content: prompt }
                ],
                max_tokens: 500,
                temperature: 0.7
            })
        });

        if (!response.ok) {
            console.error('API Error:', response.status);
            return null;
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;

        if (!content) return null;

        // Parse JSON response
        try {
            // Clean up response if it has markdown code blocks
            let jsonStr = content.trim();
            if (jsonStr.startsWith('```')) {
                jsonStr = jsonStr.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
            }

            const result = JSON.parse(jsonStr);
            return {
                tujuanPembelajaran: result.tujuanPembelajaran || '',
                kegiatanPembelajaran: result.kegiatanPembelajaran || '',
                materiPokok: result.materiPokok || ''
            };
        } catch (parseError) {
            console.error('JSON Parse Error:', parseError);
            return null;
        }
    } catch (error) {
        console.error('Network Error:', error);
        return null;
    }
}

// TRUE Batch generate - multiple entries in ONE request (5x faster)
export async function batchGenerateJurnalMultiple(
    apiKey: string,
    fase: string,
    kelas: string,
    entries: Array<{ id: string; mataPelajaran: string; hari: string; tanggal: string }>
): Promise<Map<string, JurnalAIResult>> {
    const results = new Map<string, JurnalAIResult>();

    // Build prompt for multiple entries
    const entriesText = entries.map((e, i) =>
        `${i + 1}. Mata Pelajaran: ${e.mataPelajaran}`
    ).join('\n');

    const prompt = `Kamu adalah guru SD profesional yang membuat jurnal pembelajaran Kurikulum Merdeka.

KONTEKS:
- Fase: ${fase}
- Kelas: ${kelas}
- Jumlah entri: ${entries.length}

DAFTAR MATA PELAJARAN:
${entriesText}

TUGAS: Buat konten jurnal untuk SETIAP mata pelajaran di atas.

FORMAT OUTPUT (JSON ARRAY - WAJIB ${entries.length} ITEM):
[
  {"index": 1, "materiPokok": "topik singkat", "tujuanPembelajaran": "tujuan 1 kalimat", "kegiatanPembelajaran": "pembuka-inti-penutup singkat"},
  {"index": 2, "materiPokok": "topik singkat", "tujuanPembelajaran": "tujuan 1 kalimat", "kegiatanPembelajaran": "pembuka-inti-penutup singkat"}
]

ATURAN:
1. WAJIB buat ${entries.length} item sesuai jumlah mata pelajaran
2. materiPokok: 2-4 kata tentang topik
3. tujuanPembelajaran: 1 kalimat singkat, mulai dengan kata kerja
4. kegiatanPembelajaran: pembuka, inti, penutup dalam 1-2 kalimat
5. Sesuaikan dengan Kurikulum Merdeka dan fase ${fase}
6. HANYA output JSON array, tanpa teks lain`;

    try {
        const response = await fetch(`${API_BASE_URL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'LongCat-Flash-Thinking-2601',
                messages: [
                    { role: 'system', content: 'Kamu adalah asisten guru Indonesia. Selalu jawab HANYA dalam format JSON array yang valid tanpa penjelasan.' },
                    { role: 'user', content: prompt }
                ],
                max_tokens: 3000,
                temperature: 0.5
            })
        });

        if (!response.ok) {
            console.error('API Error:', response.status);
            return results;
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;

        console.log('AI Raw Response:', content?.substring(0, 200));

        if (!content) return results;

        // Parse JSON array response - handle various formats
        let jsonStr = content.trim();

        // Remove markdown code blocks if present
        if (jsonStr.includes('```')) {
            const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) {
                jsonStr = jsonMatch[1].trim();
            } else {
                jsonStr = jsonStr.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
            }
        }

        // Try to find JSON array in the response
        const arrayMatch = jsonStr.match(/\[[\s\S]*\]/);
        if (arrayMatch) {
            jsonStr = arrayMatch[0];
        }

        const parsedArray = JSON.parse(jsonStr);

        // Map results back to entries
        if (Array.isArray(parsedArray)) {
            console.log(`Parsed ${parsedArray.length} items from AI`);

            parsedArray.forEach((item: { index?: number; tujuanPembelajaran?: string; kegiatanPembelajaran?: string; materiPokok?: string }, arrayIdx: number) => {
                // Use index from item if available, otherwise use array position
                const idx = (item.index ? item.index - 1 : arrayIdx);
                if (idx >= 0 && idx < entries.length) {
                    results.set(entries[idx].id, {
                        tujuanPembelajaran: item.tujuanPembelajaran || '',
                        kegiatanPembelajaran: item.kegiatanPembelajaran || '',
                        materiPokok: item.materiPokok || ''
                    });
                }
            });
        }
    } catch (error) {
        console.error('Batch Generation Error:', error);
    }

    console.log(`Returning ${results.size} results for ${entries.length} entries`);
    return results;
}
