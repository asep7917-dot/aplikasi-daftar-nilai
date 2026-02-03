'use client';

import { useState, useEffect } from 'react';
import { Printer, Save, Plus, Trash2, BookOpen, Wand2, Loader2, Target, Users2 } from 'lucide-react';
import { useNilai } from '@/lib/NilaiContext';
import { getApiKey } from '@/lib/api-config';
import AppLayout from '@/components/AppLayout';

const KOKURIKULER_STORAGE_KEY = 'kokurikuler-data';

// 8 Dimensi Profil Lulusan - Permendikdasmen No. 10 Tahun 2025
const DIMENSI_LULUSAN = [
    'Keimanan dan Ketakwaan kepada Tuhan YME',
    'Kewargaan (Citizenship)',
    'Penalaran Kritis (Critical Reasoning)',
    'Kreativitas (Creativity)',
    'Kolaborasi (Collaboration)',
    'Kemandirian (Independence)',
    'Kesehatan (Health)',
    'Komunikasi (Communication)'
];

// Contoh kegiatan per Fase - KHUSUS SD
// Fase A: Kelas 1-2 (usia 6-8 tahun)
// Fase B: Kelas 3-4 (usia 8-10 tahun)
// Fase C: Kelas 5-6 (usia 10-12 tahun)
const CONTOH_KEGIATAN: Record<string, Array<{ nama: string; dimensi: string; mapel: string }>> = {
    'A': [
        { nama: 'Bermain Peran Cerita Rakyat', dimensi: 'Kreativitas (Creativity)', mapel: 'Bahasa Indonesia' },
        { nama: 'Mengenal Angka dengan Lagu', dimensi: 'Komunikasi (Communication)', mapel: 'Matematika' },
        { nama: 'Menanam Kecambah di Kelas', dimensi: 'Kemandirian (Independence)', mapel: 'IPAS' },
        { nama: 'Menggambar Cita-cita', dimensi: 'Kreativitas (Creativity)', mapel: 'Seni Budaya' },
        { nama: 'Senam Pagi Bersama', dimensi: 'Kesehatan (Health)', mapel: 'PJOK' },
        { nama: 'Berdoa dan Berbagi Cerita Islami', dimensi: 'Keimanan dan Ketakwaan kepada Tuhan YME', mapel: 'PAI' },
    ],
    'B': [
        { nama: 'Proyek Eksplorasi Lingkungan Sekolah', dimensi: 'Penalaran Kritis (Critical Reasoning)', mapel: 'IPAS' },
        { nama: 'Club Membaca dan Bercerita', dimensi: 'Komunikasi (Communication)', mapel: 'Bahasa Indonesia' },
        { nama: 'Market Day Sederhana', dimensi: 'Kolaborasi (Collaboration)', mapel: 'Matematika' },
        { nama: 'Membuat Kerajinan dari Barang Bekas', dimensi: 'Kreativitas (Creativity)', mapel: 'Seni Budaya' },
        { nama: 'Lomba Permainan Tradisional', dimensi: 'Kesehatan (Health)', mapel: 'PJOK' },
        { nama: 'Bakti Sosial Kelas', dimensi: 'Kewargaan (Citizenship)', mapel: 'PPKN' },
    ],
    'C': [
        { nama: 'Proyek Penelitian Sederhana', dimensi: 'Penalaran Kritis (Critical Reasoning)', mapel: 'IPAS' },
        { nama: 'Membuat Majalah Dinding Kelas', dimensi: 'Komunikasi (Communication)', mapel: 'Bahasa Indonesia' },
        { nama: 'Proyek Wirausaha Kecil', dimensi: 'Kemandirian (Independence)', mapel: 'Matematika' },
        { nama: 'Pentas Seni Akhir Semester', dimensi: 'Kolaborasi (Collaboration)', mapel: 'Seni Budaya' },
        { nama: 'Jalan Sehat dan Outbound', dimensi: 'Kesehatan (Health)', mapel: 'PJOK' },
        { nama: 'Kegiatan Peduli Lingkungan', dimensi: 'Kewargaan (Citizenship)', mapel: 'PPKN' },
    ]
};

// 7 Kebiasaan Anak Indonesia Hebat (7KAIH) - Program Kemendikdasmen
const KEGIATAN_7KAIH = [
    { nama: 'Pengenalan Tema & Kebiasaan Hebat', dimensi: 'Keimanan dan Ketakwaan kepada Tuhan YME', mapel: 'Tematik', fokus: 'Memahami makna 7 Kebiasaan Anak Indonesia Hebat dan penerapannya' },
    { nama: 'Kebiasaan Bangun Pagi', dimensi: 'Kemandirian (Independence)', mapel: 'PJOK', fokus: 'Membiasakan bangun pagi untuk memulai hari dengan semangat' },
    { nama: 'Kebiasaan Beribadah', dimensi: 'Keimanan dan Ketakwaan kepada Tuhan YME', mapel: 'PAI', fokus: 'Menjalankan ibadah sesuai agama dan keyakinan masing-masing' },
    { nama: 'Kebiasaan Menyapa', dimensi: 'Komunikasi (Communication)', mapel: 'PPKN', fokus: 'Menyapa orang lain dengan ramah dan sopan' },
    { nama: 'Kebiasaan Membaca', dimensi: 'Penalaran Kritis (Critical Reasoning)', mapel: 'Bahasa Indonesia', fokus: 'Membiasakan membaca buku setiap hari' },
    { nama: 'Kebiasaan Makan Bergizi', dimensi: 'Kesehatan (Health)', mapel: 'IPAS', fokus: 'Mengonsumsi makanan sehat dan bergizi seimbang' },
    { nama: 'Kebiasaan Bermain & Berolahraga', dimensi: 'Kesehatan (Health)', mapel: 'PJOK', fokus: 'Aktif bergerak untuk kesehatan fisik' },
    { nama: 'Kebiasaan Disiplin & Tertib', dimensi: 'Kewargaan (Citizenship)', mapel: 'PPKN', fokus: 'Mematuhi aturan dan disiplin dalam segala hal' },
];

// Bulan dalam tahun ajaran
const BULAN_SEMESTER_1 = ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const BULAN_SEMESTER_2 = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'];

interface KokurikulerEntry {
    id: string;
    namaKegiatan: string;
    tujuan: string;
    dimensiP5: string;
    mataPelajaran: string;
    waktuJP: string;
    aktivitas: string;
    asesmen: string;
    semester: 1 | 2;
    bulan: string;
    // New fields for official format
    mediaAlat: string;
    kemitraan: string;
    langkahPendahuluan: string;
    langkahInti: string;
    langkahPenutup: string;
    kriteriaSukses: string;
}

interface JurnalKokurikulerEntry {
    id: string;
    kegiatanId: string;
    tanggal: string;
    jamKe: string;
    uraianKegiatan: string;
    catatanGuru: string;
    paraf: boolean;
    // New fields for official format
    hasilCapaian: string;
    refleksiMurid: string;
    dimensiTercapai: string[];
}

function generateId() {
    return Math.random().toString(36).substring(2, 15);
}

function KokurikulerContent() {
    const { identitas, hideAI } = useNilai();
    const [activeTab, setActiveTab] = useState<'program' | 'modul' | 'jurnal'>('program');
    const [entries, setEntries] = useState<KokurikulerEntry[]>([]);
    const [jurnalEntries, setJurnalEntries] = useState<JurnalKokurikulerEntry[]>([]);
    const [selectedKegiatanId, setSelectedKegiatanId] = useState<string>('');
    const [isLoaded, setIsLoaded] = useState(false);
    const [lastSaved, setLastSaved] = useState<string | null>(null);
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);
    const [selectedSemester, setSelectedSemester] = useState<1 | 2>(1);

    const fase = identitas.fase || 'A';

    // Load data from localStorage
    useEffect(() => {
        try {
            const saved = localStorage.getItem(KOKURIKULER_STORAGE_KEY);
            if (saved) {
                const data = JSON.parse(saved);
                // Migrate old data: add new fields if missing
                const migratedEntries = (data.entries || []).map((e: KokurikulerEntry, idx: number) => ({
                    ...e,
                    semester: e.semester || 1,
                    bulan: e.bulan || BULAN_SEMESTER_1[idx % 6],
                    mediaAlat: e.mediaAlat || '',
                    kemitraan: e.kemitraan || '',
                    langkahPendahuluan: e.langkahPendahuluan || '',
                    langkahInti: e.langkahInti || '',
                    langkahPenutup: e.langkahPenutup || '',
                    kriteriaSukses: e.kriteriaSukses || ''
                }));
                const migratedJurnal = (data.jurnal || []).map((j: JurnalKokurikulerEntry) => ({
                    ...j,
                    hasilCapaian: j.hasilCapaian || '',
                    refleksiMurid: j.refleksiMurid || '',
                    dimensiTercapai: j.dimensiTercapai || []
                }));
                setEntries(migratedEntries);
                setJurnalEntries(migratedJurnal);
                setLastSaved(data.savedAt || null);
            }
        } catch (error) {
            console.error('Error loading kokurikuler:', error);
        }
        setIsLoaded(true);
    }, []);

    // Auto-save
    useEffect(() => {
        if (isLoaded && (entries.length > 0 || jurnalEntries.length > 0)) {
            const timeout = setTimeout(() => saveData(), 2000);
            return () => clearTimeout(timeout);
        }
    }, [entries, jurnalEntries, isLoaded]);

    const clearAllData = () => {
        if (confirm('Hapus SEMUA data kokurikuler? Tindakan ini tidak dapat dibatalkan.')) {
            localStorage.removeItem(KOKURIKULER_STORAGE_KEY);
            setEntries([]);
            setJurnalEntries([]);
            setLastSaved(null);
            alert('Semua data telah dihapus!');
        }
    };

    const saveData = () => {
        try {
            const data = { entries, jurnal: jurnalEntries, savedAt: new Date().toISOString() };
            localStorage.setItem(KOKURIKULER_STORAGE_KEY, JSON.stringify(data));
            setLastSaved(data.savedAt);
        } catch (error) {
            console.error('Error saving:', error);
        }
    };

    const addJurnalEntry = (kegiatanId: string) => {
        const newEntry: JurnalKokurikulerEntry = {
            id: generateId(),
            kegiatanId,
            tanggal: new Date().toISOString().split('T')[0],
            jamKe: '1-2',
            uraianKegiatan: '',
            catatanGuru: '',
            paraf: false,
            hasilCapaian: '',
            refleksiMurid: '',
            dimensiTercapai: []
        };
        setJurnalEntries([...jurnalEntries, newEntry]);
    };

    const updateJurnalEntry = (id: string, field: keyof JurnalKokurikulerEntry, value: any) => {
        setJurnalEntries(jurnalEntries.map(e => e.id === id ? { ...e, [field]: value } : e));
    };

    const removeJurnalEntry = (id: string) => {
        if (confirm('Hapus entri jurnal ini?')) {
            setJurnalEntries(jurnalEntries.filter(e => e.id !== id));
        }
    };

    const addEntry = () => {
        const bulanList = selectedSemester === 1 ? BULAN_SEMESTER_1 : BULAN_SEMESTER_2;
        const newEntry: KokurikulerEntry = {
            id: generateId(),
            namaKegiatan: '',
            tujuan: '',
            dimensiP5: DIMENSI_LULUSAN[0],
            mataPelajaran: '',
            waktuJP: '2',
            aktivitas: '',
            asesmen: 'Observasi, Produk',
            semester: selectedSemester,
            bulan: bulanList[0],
            mediaAlat: '',
            kemitraan: '',
            langkahPendahuluan: '',
            langkahInti: '',
            langkahPenutup: '',
            kriteriaSukses: ''
        };
        setEntries([...entries, newEntry]);
    };

    const removeEntry = (id: string) => {
        if (confirm('Hapus kegiatan ini?')) {
            setEntries(entries.filter(e => e.id !== id));
        }
    };

    const updateEntry = (id: string, field: keyof KokurikulerEntry, value: string) => {
        setEntries(entries.map(e => e.id === id ? { ...e, [field]: value } : e));
    };

    const generateFromTemplate = () => {
        const templates = CONTOH_KEGIATAN[fase] || CONTOH_KEGIATAN['A'];
        const bulanList = selectedSemester === 1 ? BULAN_SEMESTER_1 : BULAN_SEMESTER_2;

        // Create one entry per month
        const newEntries: KokurikulerEntry[] = bulanList.map((bulan, i) => {
            const template = templates[i % templates.length];
            return {
                id: generateId(),
                namaKegiatan: template.nama,
                tujuan: `Menguatkan kompetensi siswa melalui ${template.nama.toLowerCase()}`,
                dimensiP5: template.dimensi,
                mataPelajaran: template.mapel,
                waktuJP: String(Math.floor(216 / 12)),
                aktivitas: `Siswa melaksanakan kegiatan ${template.nama.toLowerCase()} secara kolaboratif dengan bimbingan guru`,
                asesmen: 'Observasi proses, Penilaian produk, Refleksi diri',
                semester: selectedSemester,
                bulan: bulan,
                mediaAlat: 'Alat tulis, Buku panduan, Bahan praktik',
                kemitraan: 'Guru kelas, Orang tua',
                langkahPendahuluan: 'Guru membuka pembelajaran dengan salam dan doa, mengecek kehadiran siswa, melakukan apersepsi dengan tanya jawab, menyampaikan tujuan pembelajaran',
                langkahInti: `1. Siswa mengamati penjelasan guru tentang ${template.nama.toLowerCase()}\n2. Siswa dibagi menjadi beberapa kelompok\n3. Siswa berdiskusi dan berkolaborasi dalam kelompok\n4. Siswa mempraktikkan kegiatan dengan bimbingan guru\n5. Siswa mempresentasikan hasil kerja kelompok`,
                langkahPenutup: 'Guru bersama siswa menyimpulkan pembelajaran, siswa melakukan refleksi, guru memberikan apresiasi dan penguatan, guru menyampaikan tindak lanjut, menutup dengan doa',
                kriteriaSukses: '1. Siswa dapat berpartisipasi aktif dalam kegiatan\n2. Siswa menunjukkan sikap kolaboratif\n3. Siswa dapat menyelesaikan tugas dengan baik'
            };
        });
        setEntries(prev => [...prev.filter(e => e.semester !== selectedSemester), ...newEntries]);
        setTimeout(() => saveData(), 500);
        alert(`Berhasil generate ${newEntries.length} kegiatan untuk Fase ${fase} Semester ${selectedSemester}!`);
    };

    // Generate Template 7KAIH (7 Kebiasaan Anak Indonesia Hebat)
    const generate7KAIH = () => {
        const bulanList = selectedSemester === 1 ? BULAN_SEMESTER_1 : BULAN_SEMESTER_2;
        const newEntries: KokurikulerEntry[] = [];

        // Distribute 7KAIH activities across months
        bulanList.forEach((bulan, i) => {
            const kaih = KEGIATAN_7KAIH[i % KEGIATAN_7KAIH.length];
            newEntries.push({
                id: generateId(),
                namaKegiatan: kaih.nama,
                tujuan: kaih.fokus,
                dimensiP5: kaih.dimensi,
                mataPelajaran: kaih.mapel,
                waktuJP: '2',
                aktivitas: `Peserta didik melaksanakan kegiatan ${kaih.nama} dengan fokus: ${kaih.fokus}`,
                asesmen: 'Observasi sikap, Penilaian produk, Refleksi diri, Jurnal kegiatan',
                semester: selectedSemester,
                bulan: bulan,
                mediaAlat: 'Video pembelajaran 7KAIH, Poster kebiasaan, Lembar kerja peserta didik, Kartu komitmen',
                kemitraan: 'Guru Kelas, Orang Tua, Guru Agama',
                langkahPendahuluan: `1. Guru membuka pembelajaran dengan salam dan berdoa bersama
2. Guru mengecek kehadiran dan kondisi kesehatan peserta didik
3. Ice breaking: Menyanyikan lagu/yel-yel terkait ${kaih.nama}
4. Apersepsi: Guru bertanya tentang pengalaman siswa terkait ${kaih.nama}
5. Guru menyampaikan tujuan pembelajaran dan manfaatnya`,
                langkahInti: `LANGKAH 1: Eksplorasi (10 menit)
- Guru menampilkan video/gambar tentang ${kaih.nama}
- Peserta didik mengamati dan mencatat hal-hal penting

LANGKAH 2: Diskusi Kelompok (15 menit)
- Peserta didik dibagi menjadi beberapa kelompok
- Setiap kelompok mendiskusikan manfaat ${kaih.nama}
- Kelompok membuat mind mapping atau poster

LANGKAH 3: Presentasi (15 menit)
- Setiap kelompok mempresentasikan hasil diskusi
- Kelompok lain memberikan tanggapan

LANGKAH 4: Refleksi & Komitmen (10 menit)
- Peserta didik mengisi lembar refleksi diri
- Peserta didik menuliskan komitmen menerapkan ${kaih.nama}`,
                langkahPenutup: `1. Guru bersama peserta didik menyimpulkan pembelajaran
2. Peserta didik menyampaikan kesan tentang ${kaih.nama}
3. Guru memberikan penguatan karakter
4. Guru memberikan apresiasi kepada peserta didik yang aktif
5. Tugas tindak lanjut: Mencatat penerapan ${kaih.nama} di rumah
6. Pembelajaran ditutup dengan doa bersama`,
                kriteriaSukses: `• Peserta didik mampu menjelaskan makna ${kaih.nama}
• Peserta didik aktif berpartisipasi dalam diskusi
• Peserta didik membuat komitmen tertulis
• Peserta didik menerapkan ${kaih.nama} dalam keseharian`
            });
        });

        setEntries(prev => [...prev.filter(e => e.semester !== selectedSemester), ...newEntries]);
        setTimeout(() => saveData(), 500);
        alert(`Berhasil generate ${newEntries.length} kegiatan 7KAIH untuk Semester ${selectedSemester}!`);
    };

    // Generate Jurnal dari Program - Sinkron dengan data kegiatan
    const generateJurnalFromProgram = () => {
        const semesterEntries = entries.filter(e => e.semester === selectedSemester);

        if (semesterEntries.length === 0) {
            alert('Belum ada kegiatan untuk semester ini. Silakan generate program terlebih dahulu.');
            return;
        }

        // Clear existing jurnal for this semester's entries
        const existingJurnalIds = semesterEntries.map(e => e.id);

        const bulanList = selectedSemester === 1 ? BULAN_SEMESTER_1 : BULAN_SEMESTER_2;
        const newJurnalEntries: JurnalKokurikulerEntry[] = [];

        // Create jurnal entries for each kegiatan with date based on bulan
        semesterEntries.forEach((keg, idx) => {
            const bulanIdx = bulanList.indexOf(keg.bulan);
            const monthNum = selectedSemester === 1
                ? (bulanIdx >= 0 ? bulanIdx + 7 : 7) // Juli=7, Agustus=8, etc.
                : (bulanIdx >= 0 ? bulanIdx + 1 : 1); // Januari=1, Februari=2, etc.
            const year = selectedSemester === 1 ? 2025 : 2026;

            // Create date for middle of month (15th)
            const tanggal = `${year}-${String(monthNum).padStart(2, '0')}-15`;

            newJurnalEntries.push({
                id: generateId(),
                kegiatanId: keg.id,
                tanggal: tanggal,
                jamKe: `1-${keg.waktuJP || '2'}`,
                uraianKegiatan: `Pelaksanaan kegiatan "${keg.namaKegiatan}"\n\nKegiatan Pendahuluan:\n${keg.langkahPendahuluan || 'Pembukaan, apersepsi, menyampaikan tujuan'}\n\nKegiatan Inti:\n${keg.langkahInti || 'Kegiatan sesuai modul'}\n\nKegiatan Penutup:\n${keg.langkahPenutup || 'Refleksi dan penutup'}`,
                catatanGuru: `Peserta didik mengikuti kegiatan ${keg.namaKegiatan} dengan antusias. Dimensi ${keg.dimensiP5} tercapai dengan baik.`,
                paraf: true,
                hasilCapaian: keg.kriteriaSukses || `Peserta didik mampu:\n• Memahami tujuan kegiatan\n• Berpartisipasi aktif\n• Menunjukkan sikap sesuai dimensi ${keg.dimensiP5}`,
                refleksiMurid: `Saya merasa senang mengikuti kegiatan ${keg.namaKegiatan}. Saya belajar tentang ${keg.dimensiP5.split(' ')[0].toLowerCase()}.`,
                dimensiTercapai: [keg.dimensiP5]
            });
        });

        // Replace existing jurnal for these entries
        setJurnalEntries(prev => [
            ...prev.filter(j => !existingJurnalIds.includes(j.kegiatanId)),
            ...newJurnalEntries
        ]);

        setTimeout(() => saveData(), 500);
        alert(`Berhasil generate ${newJurnalEntries.length} jurnal pelaksanaan!\n\nJurnal disinkronkan dengan data Program semester ${selectedSemester}.`);
    };

    const generateWithAI = async () => {
        const apiKey = getApiKey();
        if (!apiKey) {
            alert('API Key belum diatur!\n\nSilakan masukkan API Key Longcat.chat di halaman Identitas.');
            return;
        }

        if (entries.length === 0) {
            alert('Tidak ada kegiatan.\n\nTambahkan kegiatan terlebih dahulu atau generate dari template.');
            return;
        }

        const confirmGenerate = confirm(`Generate konten AI untuk ${entries.filter(e => e.semester === selectedSemester).length} kegiatan semester ${selectedSemester}?`);
        if (!confirmGenerate) return;

        setIsGeneratingAI(true);

        try {
            const API_BASE_URL = 'https://api.longcat.chat/openai/v1';
            const updatedEntries = [...entries];
            const semesterEntries = updatedEntries.filter(e => e.semester === selectedSemester);

            for (let i = 0; i < semesterEntries.length; i++) {
                const entry = semesterEntries[i];
                const entryIdx = updatedEntries.findIndex(e => e.id === entry.id);

                const prompt = `Anda adalah AHLI KURIKULUM MERDEKA khusus Pendidikan Dasar. Buatkan MODUL AJAR KOKURIKULER yang SANGAT LENGKAP dan PROFESIONAL.

=== INFORMASI KEGIATAN ===
• Nama Kegiatan: "${entry.namaKegiatan}"
• Fase: ${fase} (${fase === 'A' ? 'Kelas 1-2 SD' : fase === 'B' ? 'Kelas 3-4 SD' : 'Kelas 5-6 SD'})
• Dimensi Profil Pelajar Pancasila: ${entry.dimensiP5}
• Mata Pelajaran Terkait: ${entry.mataPelajaran || 'Tematik Terpadu'}
• Alokasi Waktu: ${entry.waktuJP} JP (@ 35 menit)
• Bulan: ${entry.bulan}

=== INSTRUKSI PENTING ===
1. Tulis konten yang PANJANG, DETAIL, dan APLIKATIF
2. Gunakan bahasa Indonesia yang baik dan benar
3. Sesuaikan dengan karakteristik perkembangan anak usia SD
4. Fokus pada pendekatan STUDENT-CENTERED dan LEARNING BY DOING
5. Integrasikan dimensi "${entry.dimensiP5}" dalam setiap langkah

=== FORMAT OUTPUT (JSON) ===
{
    "tujuan": "Tulis 3-4 kalimat tujuan pembelajaran yang SMART. Contoh: Melalui kegiatan [nama kegiatan], peserta didik mampu [kompetensi spesifik] dengan menunjukkan sikap [karakter P5] sehingga [dampak pembelajaran].",
    "langkahPendahuluan": "Tulis narasi LENGKAP kegiatan 15 menit pertama. Harus mencakup: (1) Salam pembuka dan doa, (2) Mengecek kehadiran dan kondisi siswa, (3) Ice breaking/energizer yang relevan, (4) Apersepsi - mengaitkan dengan pengalaman siswa, (5) Menyampaikan tujuan dan manfaat pembelajaran hari ini.",
    "langkahInti": "Tulis narasi SANGAT DETAIL kegiatan inti 50-60 menit. Format: LANGKAH 1: [judul] - [deskripsi detail apa yang dilakukan guru dan siswa]. LANGKAH 2: ... dst. Minimal 5 langkah yang konkret, praktis, dan menantang siswa untuk aktif.",
    "langkahPenutup": "Tulis narasi LENGKAP kegiatan 15 menit terakhir. Harus mencakup: (1) Review bersama - siswa menyampaikan apa yang dipelajari, (2) Refleksi - bagaimana perasaan dan kesulitan siswa, (3) Penguatan karakter terkait ${entry.dimensiP5}, (4) Apresiasi untuk partisipasi siswa, (5) Tindak lanjut di rumah, (6) Doa penutup.",
    "asesmen": "Tulis teknik penilaian LENGKAP: (1) Observasi - indikator sikap yang diamati, (2) Penilaian Produk/Kinerja - rubrik sederhana, (3) Refleksi Diri - pertanyaan refleksi untuk siswa. Berikan contoh rubrik/checklist.",
    "kriteriaSukses": "Tulis minimal 4 kriteria ketercapaian yang SPESIFIK dan TERUKUR. Format: • Siswa mampu [perilaku observable] dengan [standar keberhasilan].",
    "mediaAlat": "Daftar lengkap: (1) Media pembelajaran - minimal 3 item, (2) Alat dan bahan - minimal 3 item, (3) Sumber belajar - minimal 2 referensi.",
    "kemitraan": "Jelaskan peran: (1) Guru kelas - apa yang dilakukan, (2) Orang tua - bagaimana dilibatkan, (3) Pihak lain - jika ada narasumber/komunitas."
}

PENTING: Jawab HANYA dengan JSON valid, tanpa teks tambahan atau markdown.`;

                const response = await fetch(`${API_BASE_URL}/chat/completions`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${apiKey}`
                    },
                    body: JSON.stringify({
                        model: 'LongCat-Flash-Thinking-2601',
                        messages: [
                            {
                                role: 'system',
                                content: 'Anda adalah konsultan kurikulum senior di Kemendikdasmen. Tugas Anda menghasilkan modul ajar berkualitas tinggi. SELALU jawab dalam format JSON valid tanpa markdown code blocks. Tulis konten yang PANJANG dan DETAIL, bukan ringkasan singkat.'
                            },
                            { role: 'user', content: prompt }
                        ],
                        max_tokens: 3000,
                        temperature: 0.75
                    })
                });

                if (response.ok) {
                    const data = await response.json();
                    let content = data.choices?.[0]?.message?.content || '';

                    // Clean JSON
                    if (content.includes('```')) {
                        content = content.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
                    }

                    try {
                        const result = JSON.parse(content);
                        updatedEntries[entryIdx] = {
                            ...entry,
                            tujuan: result.tujuan || entry.tujuan,
                            aktivitas: `${result.langkahPendahuluan || ''}\n\n${result.langkahInti || ''}\n\n${result.langkahPenutup || ''}`.trim() || entry.aktivitas,
                            langkahPendahuluan: result.langkahPendahuluan || entry.langkahPendahuluan,
                            langkahInti: result.langkahInti || entry.langkahInti,
                            langkahPenutup: result.langkahPenutup || entry.langkahPenutup,
                            asesmen: result.asesmen || entry.asesmen,
                            kriteriaSukses: result.kriteriaSukses || entry.kriteriaSukses,
                            mediaAlat: result.mediaAlat || entry.mediaAlat,
                            kemitraan: result.kemitraan || entry.kemitraan
                        };
                    } catch (e) {
                        console.error('Parse error:', e);
                    }
                }

                await new Promise(resolve => setTimeout(resolve, 800));
            }

            setEntries(updatedEntries);
            setTimeout(() => saveData(), 500);
            alert('Berhasil generate konten AI untuk semua modul!');
        } catch (error) {
            console.error('AI Error:', error);
            alert('Gagal generate AI. Coba lagi.');
        } finally {
            setIsGeneratingAI(false);
        }
    };

    const handlePrint = () => window.print();

    // Print Modul Ajar Kokurikuler - Format Resmi 7KAIH
    const handlePrintModulAjar = (keg: KokurikulerEntry) => {
        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Modul Ajar Kokurikuler - ${keg.namaKegiatan}</title>
    <style>
        @page { size: F4 portrait; margin: 1.5cm 2cm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Times New Roman', serif; 
            font-size: 12pt;
            line-height: 1.5;
            color: #000;
        }
        .header {
            text-align: center;
            margin-bottom: 20pt;
            padding-bottom: 15pt;
            border-bottom: 2pt solid #000;
        }
        .header h1 {
            font-size: 14pt;
            font-weight: bold;
            margin-bottom: 5pt;
            text-transform: uppercase;
            letter-spacing: 1pt;
        }
        .header h2 {
            font-size: 12pt;
            font-weight: normal;
            margin-bottom: 3pt;
        }
        .header p {
            font-size: 11pt;
        }
        .identitas-table {
            width: 100%;
            margin-bottom: 15pt;
            border-collapse: collapse;
        }
        .identitas-table td {
            padding: 3pt 0;
            vertical-align: top;
        }
        .identitas-table td:first-child {
            width: 180pt;
            font-weight: bold;
        }
        .identitas-table td:nth-child(2) {
            width: 15pt;
            text-align: center;
        }
        .section {
            margin-bottom: 12pt;
        }
        .section-title {
            font-size: 12pt;
            font-weight: bold;
            background: #f5f5f5;
            padding: 6pt 10pt;
            margin-bottom: 6pt;
            border-left: 3pt solid #1e3a5f;
        }
        .section-content {
            padding: 0 10pt;
            text-align: justify;
            white-space: pre-wrap;
        }
        .section-content ul {
            margin-left: 20pt;
        }
        .section-content li {
            margin-bottom: 3pt;
        }
        .signature-section {
            margin-top: 30pt;
            display: flex;
            justify-content: space-between;
        }
        .signature-box {
            width: 45%;
            text-align: center;
        }
        .signature-space {
            height: 60pt;
        }
        .signature-name {
            border-bottom: 1pt solid #000;
            display: inline-block;
            min-width: 150pt;
            padding-bottom: 2pt;
        }
        .signature-nip {
            font-size: 10pt;
            margin-top: 3pt;
        }
        .kaih-box {
            margin: 10pt 0;
            padding: 10pt;
            border: 1pt solid #1e3a5f;
            background: #f8f9fa;
            border-radius: 5pt;
        }
        .kaih-title {
            font-weight: bold;
            color: #1e3a5f;
            margin-bottom: 5pt;
        }
        .footer {
            margin-top: 20pt;
            text-align: center;
            font-size: 10pt;
            color: #666;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>MODUL AJAR KOKURIKULER</h1>
        <h2>${identitas.namaSekolah || 'SD Negeri ..................'}</h2>
        <p>Tahun Ajaran ${identitas.tahunAjaran || '2025/2026'}</p>
    </div>

    <table class="identitas-table">
        <tr><td>Nama Sekolah</td><td>:</td><td>${identitas.namaSekolah || 'SDN Gunung Condong'}</td></tr>
        <tr><td>Kelas/Semester</td><td>:</td><td>${identitas.kelas || 'VI'} / ${keg.semester}</td></tr>
        <tr><td>Tema Kegiatan</td><td>:</td><td>${keg.namaKegiatan || 'Pengenalan Tema & Kebiasaan Hebat'}</td></tr>
        <tr><td>Fokus Kegiatan</td><td>:</td><td>${keg.tujuan || 'Memahami makna 7 Kebiasaan Anak Indonesia Hebat (7KAIH) dan mengaitkannya dengan penerapan dalam kehidupan sehari-hari serta pembelajaran lintas mata pelajaran.'}</td></tr>
        <tr><td>Alokasi Waktu</td><td>:</td><td>${keg.waktuJP || '2'} × 35 menit</td></tr>
        <tr><td>Dimensi Profil Lulusan</td><td>:</td><td>${keg.dimensiP5}</td></tr>
        <tr><td>Mata Pelajaran Terkait</td><td>:</td><td>${keg.mataPelajaran || 'Tematik Terpadu'}</td></tr>
    </table>

    <div class="kaih-box">
        <div class="kaih-title">7 Kebiasaan Anak Indonesia Hebat (7KAIH):</div>
        <ol style="margin-left: 20pt; font-size: 11pt;">
            <li><strong>Bangun Pagi</strong> - Membiasakan bangun pagi untuk memulai hari dengan semangat</li>
            <li><strong>Beribadah</strong> - Menjalankan ibadah sesuai agama dan keyakinan masing-masing</li>
            <li><strong>Menyapa</strong> - Menyapa orang lain dengan ramah dan sopan</li>
            <li><strong>Membaca</strong> - Membiasakan membaca buku setiap hari</li>
            <li><strong>Makan Bergizi</strong> - Mengonsumsi makanan sehat dan bergizi seimbang</li>
            <li><strong>Bermain dan Berolahraga</strong> - Aktif bergerak untuk kesehatan fisik</li>
            <li><strong>Disiplin dan Tertib</strong> - Mematuhi aturan dan disiplin dalam segala hal</li>
        </ol>
    </div>

    <div class="section">
        <div class="section-title">A. TUJUAN PEMBELAJARAN</div>
        <div class="section-content">
${keg.tujuan || `Melalui kegiatan Pengenalan Tema & Kebiasaan Hebat, peserta didik mampu:
1. Memahami dan mengidentifikasi 7 Kebiasaan Anak Indonesia Hebat (7KAIH)
2. Menjelaskan manfaat setiap kebiasaan dalam kehidupan sehari-hari
3. Mengaitkan 7KAIH dengan pembelajaran di berbagai mata pelajaran
4. Menunjukkan sikap positif melalui penerapan 7KAIH di sekolah dan rumah`}
        </div>
    </div>

    <div class="section">
        <div class="section-title">B. KEGIATAN PENDAHULUAN (± 15 menit)</div>
        <div class="section-content">
${keg.langkahPendahuluan || `1. Guru membuka pembelajaran dengan salam dan berdoa bersama
2. Guru mengecek kehadiran dan kondisi kesehatan peserta didik
3. Ice breaking: Menyanyikan lagu "Anak Indonesia Hebat" bersama-sama
4. Apersepsi: Guru bertanya tentang kebiasaan baik yang sudah dilakukan siswa hari ini
5. Guru menyampaikan tujuan pembelajaran dan manfaat mempelajari 7KAIH`}
        </div>
    </div>

    <div class="section">
        <div class="section-title">C. KEGIATAN INTI (± 50 menit)</div>
        <div class="section-content">
${keg.langkahInti || `LANGKAH 1: Eksplorasi (10 menit)
- Guru menampilkan poster/video tentang 7 Kebiasaan Anak Indonesia Hebat
- Peserta didik mengamati dan mencatat hal-hal penting

LANGKAH 2: Diskusi Kelompok (15 menit)
- Peserta didik dibagi menjadi 7 kelompok
- Setiap kelompok mendiskusikan satu kebiasaan dan manfaatnya
- Kelompok membuat mind mapping kebiasaan yang dibahas

LANGKAH 3: Presentasi (15 menit)
- Setiap kelompok mempresentasikan hasil diskusi
- Kelompok lain memberikan tanggapan dan pertanyaan

LANGKAH 4: Refleksi Diri (10 menit)
- Peserta didik mengisi lembar refleksi diri
- Peserta didik menuliskan komitmen menerapkan 7KAIH`}
        </div>
    </div>

    <div class="section">
        <div class="section-title">D. KEGIATAN PENUTUP (± 15 menit)</div>
        <div class="section-content">
${keg.langkahPenutup || `1. Guru bersama peserta didik menyimpulkan pembelajaran hari ini
2. Peserta didik menyampaikan kesan dan pesan tentang 7KAIH
3. Guru memberikan penguatan tentang pentingnya menerapkan 7KAIH
4. Guru memberikan apresiasi kepada peserta didik yang aktif
5. Guru mengingatkan tugas tindak lanjut: mencatat kebiasaan yang dilakukan di rumah
6. Pembelajaran ditutup dengan doa bersama`}
        </div>
    </div>

    <div class="section">
        <div class="section-title">E. ASESMEN</div>
        <div class="section-content">
${keg.asesmen || `1. Observasi Sikap
   - Keaktifan dalam diskusi
   - Kemampuan bekerja sama
   - Kesopanan dalam menyampaikan pendapat

2. Penilaian Produk
   - Mind mapping kelompok
   - Lembar refleksi diri
   - Kartu komitmen 7KAIH

3. Penilaian Presentasi
   - Kelancaran penyampaian
   - Ketepatan isi materi
   - Kemampuan menjawab pertanyaan`}
        </div>
    </div>

    <div class="section">
        <div class="section-title">F. KRITERIA KETERCAPAIAN</div>
        <div class="section-content">
${keg.kriteriaSukses || `• Peserta didik mampu menyebutkan minimal 5 dari 7KAIH dengan benar
• Peserta didik mampu menjelaskan manfaat setiap kebiasaan
• Peserta didik aktif berpartisipasi dalam diskusi kelompok
• Peserta didik membuat komitmen tertulis untuk menerapkan 7KAIH`}
        </div>
    </div>

    <div class="section">
        <div class="section-title">G. MEDIA, ALAT, DAN SUMBER BELAJAR</div>
        <div class="section-content">
${keg.mediaAlat || `Media:
- Video pembelajaran 7KAIH dari Kemendikdasmen
- Poster 7 Kebiasaan Anak Indonesia Hebat
- Kartu gambar kebiasaan baik

Alat dan Bahan:
- Kertas karton, spidol warna, lem, gunting
- Lembar kerja peserta didik
- Lembar refleksi diri

Sumber Belajar:
- Buku Panduan Kokurikuler 2025
- Modul Perencanaan Kokurikuler Kemendikdasmen`}
        </div>
    </div>

    <div class="section">
        <div class="section-title">H. KEMITRAAN</div>
        <div class="section-content">
${keg.kemitraan || `Guru Kelas: Sebagai fasilitator utama pembelajaran
Orang Tua: Membantu memantau penerapan 7KAIH di rumah
Guru Agama: Mendukung penguatan nilai-nilai keimanan`}
        </div>
    </div>

    <div class="signature-section">
        <div class="signature-box">
            <p>Mengetahui,</p>
            <p>Kepala Sekolah</p>
            <div class="signature-space"></div>
            <p><span class="signature-name">${identitas.namaKepsek || '________________________'}</span></p>
            <p class="signature-nip">NIP. ${identitas.nipKepsek || '________________________'}</p>
        </div>
        <div class="signature-box">
            <p>${identitas.namaSekolah ? identitas.namaSekolah.split(' ').pop() : '..................'},</p>
            <p>Guru Kelas ${identitas.kelas || 'VI'}</p>
            <div class="signature-space"></div>
            <p><span class="signature-name">${identitas.namaGuru || '________________________'}</span></p>
            <p class="signature-nip">NIP. ${identitas.nipGuru || '________________________'}</p>
        </div>
    </div>
</body>
</html>`;

        const printWindow = window.open('', '_blank', 'width=800,height=600');
        if (printWindow) {
            printWindow.document.write(printHTML);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => printWindow.print(), 500);
        }
    };

    // Print Jurnal Pelaksanaan Kokurikuler
    const handlePrintJurnal = (keg: KokurikulerEntry, jurnalList: JurnalKokurikulerEntry[]) => {
        const jurnalRows = jurnalList
            .sort((a, b) => new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime())
            .map((jour, idx) => `
                <tr>
                    <td style="text-align: center; vertical-align: top;">${idx + 1}</td>
                    <td style="vertical-align: top;">${new Date(jour.tanggal).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td style="text-align: center; vertical-align: top;">${jour.jamKe}</td>
                    <td style="vertical-align: top; white-space: pre-wrap;">${jour.uraianKegiatan}</td>
                    <td style="vertical-align: top; white-space: pre-wrap;">${jour.catatanGuru}${jour.hasilCapaian ? '\n\nHasil: ' + jour.hasilCapaian : ''}</td>
                    <td style="text-align: center; vertical-align: top;">${jour.paraf ? '✓' : ''}</td>
                </tr>
            `).join('');

        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Jurnal Pelaksanaan Kokurikuler - ${keg.namaKegiatan}</title>
    <style>
        @page { size: F4 portrait; margin: 1.5cm 2cm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Times New Roman', serif; 
            font-size: 11pt;
            line-height: 1.4;
            color: #000;
        }
        .header {
            text-align: center;
            margin-bottom: 15pt;
            padding-bottom: 10pt;
            border-bottom: 2pt solid #000;
        }
        .header h1 {
            font-size: 13pt;
            font-weight: bold;
            margin-bottom: 3pt;
        }
        .header h2 {
            font-size: 12pt;
            font-weight: normal;
            margin-bottom: 2pt;
        }
        .identitas-table {
            width: 100%;
            margin-bottom: 12pt;
            border-collapse: collapse;
        }
        .identitas-table td {
            padding: 2pt 0;
            vertical-align: top;
        }
        .identitas-table td:first-child {
            width: 150pt;
            font-weight: bold;
        }
        .identitas-table td:nth-child(2) {
            width: 12pt;
            text-align: center;
        }
        .jurnal-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15pt;
            font-size: 10pt;
        }
        .jurnal-table th, .jurnal-table td {
            border: 1pt solid #000;
            padding: 5pt;
        }
        .jurnal-table th {
            background: #f0f0f0;
            font-weight: bold;
            text-align: center;
        }
        .signature-section {
            margin-top: 25pt;
            display: flex;
            justify-content: space-between;
        }
        .signature-box {
            width: 45%;
            text-align: center;
        }
        .signature-box.left {
            text-align: left;
        }
        .signature-space {
            height: 50pt;
        }
        .signature-name {
            font-weight: bold;
            text-decoration: underline;
        }
        .signature-nip {
            font-size: 10pt;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>JURNAL PELAKSANAAN KOKURIKULER</h1>
        <h2>${identitas.namaSekolah || 'SD Negeri ..................'}</h2>
        <p>Tahun Ajaran ${identitas.tahunAjaran || '2025/2026'}</p>
    </div>

    <table class="identitas-table">
        <tr><td>Nama Kegiatan</td><td>:</td><td>${keg.namaKegiatan}</td></tr>
        <tr><td>Dimensi Profil Lulusan</td><td>:</td><td>${keg.dimensiP5}</td></tr>
        <tr><td>Kelas / Fase</td><td>:</td><td>${identitas.kelas || 'VI'} / Fase ${fase}</td></tr>
        <tr><td>Semester</td><td>:</td><td>${keg.semester}</td></tr>
        <tr><td>Bulan Pelaksanaan</td><td>:</td><td>${keg.bulan}</td></tr>
        <tr><td>Guru Pengampu</td><td>:</td><td>${identitas.namaGuru || '-'}</td></tr>
    </table>

    <table class="jurnal-table">
        <thead>
            <tr>
                <th style="width: 25pt;">No</th>
                <th style="width: 100pt;">Hari/Tanggal</th>
                <th style="width: 40pt;">Jam</th>
                <th style="width: 30%;">Uraian Kegiatan</th>
                <th style="width: 30%;">Hasil/Catatan Perkembangan</th>
                <th style="width: 40pt;">Paraf</th>
            </tr>
        </thead>
        <tbody>
            ${jurnalRows || '<tr><td colspan="6" style="text-align: center; padding: 20pt;">Belum ada catatan pelaksanaan.</td></tr>'}
        </tbody>
    </table>

    <div style="margin-bottom: 15pt;">
        <p><strong>Ringkasan Pelaksanaan:</strong></p>
        <p>Total Pertemuan: ${jurnalList.length} kali | Sudah Paraf: ${jurnalList.filter(j => j.paraf).length} / ${jurnalList.length}</p>
    </div>

    <div class="signature-section">
        <div class="signature-box left">
            <p>Mengetahui,</p>
            <p>Kepala Sekolah</p>
            <div class="signature-space"></div>
            <p class="signature-name">${identitas.namaKepsek || '________________________'}</p>
            <p class="signature-nip">NIP. ${identitas.nipKepsek || '________________________'}</p>
        </div>
        <div class="signature-box">
            <p>${identitas.namaSekolah ? identitas.namaSekolah.split(' ').slice(-1)[0] : '..................'},</p>
            <p>Guru Kelas ${identitas.kelas || 'VI'}</p>
            <div class="signature-space"></div>
            <p class="signature-name">${identitas.namaGuru || '________________________'}</p>
            <p class="signature-nip">NIP. ${identitas.nipGuru || '________________________'}</p>
        </div>
    </div>
</body>
</html>`;

        const printWindow = window.open('', '_blank', 'width=800,height=600');
        if (printWindow) {
            printWindow.document.write(printHTML);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => printWindow.print(), 500);
        }
    };

    // Print Cover for Program, Modul, or Jurnal
    const handlePrintCover = (type: 'program' | 'modul' | 'jurnal') => {
        const titles = {
            program: 'PROGRAM KOKURIKULER',
            modul: 'MODUL AJAR KOKURIKULER',
            jurnal: 'JURNAL PELAKSANAAN KOKURIKULER'
        };

        const subtitles = {
            program: 'Dokumen Perencanaan Kegiatan Penguatan, Pendalaman, dan Pengayaan Intrakurikuler',
            modul: 'Dokumen Panduan Pelaksanaan Kegiatan Berbasis Profil Pelajar Pancasila',
            jurnal: 'Dokumen Pencatatan Proses dan Hasil Pelaksanaan Kegiatan'
        };

        const colors = {
            program: { bg: '#1e3a5f', accent: '#2563eb' },
            modul: { bg: '#047857', accent: '#10b981' },
            jurnal: { bg: '#7c3aed', accent: '#a855f7' }
        };

        const isLandscape = type === 'program';
        const pageOrientation = isLandscape ? 'landscape' : 'portrait';

        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Cover ${titles[type]}</title>
    <style>
        @page { 
            size: ${isLandscape ? '330mm 216mm' : '216mm 330mm'}; /* F4 size: landscape vs portrait */
            margin: 0; 
        }
        @media print {
            html, body {
                width: ${isLandscape ? '330mm' : '216mm'};
                height: ${isLandscape ? '216mm' : '330mm'};
            }
        }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Times New Roman', serif;
            background: #ffffff;
            width: ${isLandscape ? '330mm' : '216mm'};
            height: ${isLandscape ? '216mm' : '330mm'};
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: ${isLandscape ? '8mm' : '15mm'};
            color: #1a1a2e;
        }
        .cover-container {
            width: 100%;
            height: ${isLandscape ? '100%' : 'auto'};
            max-width: ${isLandscape ? '100%' : '18cm'};
            text-align: center;
            border: 3pt double ${colors[type].bg};
            padding: ${isLandscape ? '8mm 15mm' : '15mm'};
            position: relative;
            display: ${isLandscape ? 'flex' : 'block'};
            flex-direction: ${isLandscape ? 'row' : 'column'};
        }
        .cover-container::before {
            content: '';
            position: absolute;
            top: 5pt;
            left: 5pt;
            right: 5pt;
            bottom: 5pt;
            border: 1pt solid ${colors[type].bg};
            pointer-events: none;
        }
        ${isLandscape ? `
        .left-panel {
            width: 35%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            border-right: 2pt solid ${colors[type].bg};
            padding-right: 12mm;
        }
        .right-panel {
            width: 65%;
            padding-left: 12mm;
            display: flex;
            flex-direction: column;
            justify-content: center;
            text-align: left;
        }
        ` : ''}
        .logo-placeholder {
            width: ${isLandscape ? '55pt' : '70pt'};
            height: ${isLandscape ? '55pt' : '70pt'};
            margin: 0 auto ${isLandscape ? '8pt' : '12pt'};
            border: 2pt solid ${colors[type].bg};
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: ${isLandscape ? '8pt' : '9pt'};
            color: ${colors[type].bg};
        }
        .document-title {
            font-size: ${isLandscape ? '16pt' : '20pt'};
            font-weight: bold;
            color: ${colors[type].bg};
            margin-bottom: ${isLandscape ? '5pt' : '8pt'};
            letter-spacing: 1pt;
        }
        .document-subtitle {
            font-size: ${isLandscape ? '9pt' : '10pt'};
            color: #444;
            margin-bottom: ${isLandscape ? '10pt' : '15pt'};
            line-height: 1.4;
            max-width: ${isLandscape ? '100%' : '85%'};
            margin-left: auto;
            margin-right: auto;
        }
        .theme-box {
            background: linear-gradient(135deg, ${colors[type].bg} 0%, ${colors[type].accent} 100%);
            color: white;
            padding: ${isLandscape ? '6pt 12pt' : '10pt 18pt'};
            margin: ${isLandscape ? '8pt 0' : '12pt auto'};
            font-size: ${isLandscape ? '10pt' : '12pt'};
            font-weight: bold;
            max-width: 95%;
            border-radius: 3pt;
        }
        .info-section {
            margin: ${isLandscape ? '8pt 0' : '15pt 0'};
            text-align: left;
            padding: 0;
        }
        .info-row {
            display: flex;
            padding: ${isLandscape ? '3pt 0' : '5pt 0'};
            border-bottom: 1pt dotted #ccc;
            font-size: ${isLandscape ? '10pt' : '11pt'};
        }
        .info-row:last-child {
            border-bottom: none;
        }
        .info-label {
            width: ${isLandscape ? '100pt' : '120pt'};
            font-weight: bold;
            color: ${colors[type].bg};
        }
        .info-value {
            flex: 1;
        }
        .curriculum-badge {
            display: inline-block;
            background: ${colors[type].bg};
            color: white;
            padding: ${isLandscape ? '4pt 10pt' : '5pt 12pt'};
            font-size: ${isLandscape ? '9pt' : '10pt'};
            font-weight: bold;
            margin-top: ${isLandscape ? '6pt' : '10pt'};
            letter-spacing: 1pt;
        }
        .year-text {
            font-size: ${isLandscape ? '11pt' : '14pt'};
            font-weight: bold;
            color: ${colors[type].bg};
            margin-top: ${isLandscape ? '6pt' : '10pt'};
        }
        .footer-text {
            margin-top: ${isLandscape ? '8pt' : '15pt'};
            font-size: ${isLandscape ? '8pt' : '9pt'};
            color: #666;
        }
    </style>
</head>
<body>
    <div class="cover-container">
        ${isLandscape ? `
        <div class="left-panel">
            <div class="logo-placeholder">LOGO<br>SEKOLAH</div>
            <div class="document-title">${titles[type]}</div>
            <div class="curriculum-badge">KURIKULUM MERDEKA</div>
            <div class="year-text">TAHUN AJARAN<br>${identitas.tahunAjaran || '2025/2026'}</div>
        </div>
        <div class="right-panel">
            <div class="theme-box">TEMA: 7 KEBIASAAN ANAK INDONESIA HEBAT (7KAIH)</div>
            <div class="document-subtitle">${subtitles[type]}</div>
            <div class="info-section">
                <div class="info-row"><span class="info-label">Satuan Pendidikan</span><span class="info-value">: ${identitas.namaSekolah || 'SD Negeri ..................'}</span></div>
                <div class="info-row"><span class="info-label">Alamat</span><span class="info-value">: ${identitas.alamatSekolah || '......................................'}</span></div>
                <div class="info-row"><span class="info-label">Kelas / Fase</span><span class="info-value">: ${identitas.kelas || 'VI'} / Fase ${fase}</span></div>
                <div class="info-row"><span class="info-label">Semester</span><span class="info-value">: ${selectedSemester === 1 ? 'Ganjil (1)' : 'Genap (2)'}</span></div>
                <div class="info-row"><span class="info-label">Guru Kelas</span><span class="info-value">: ${identitas.namaGuru || '......................................'}</span></div>
            </div>
            <div class="footer-text">Dinas Pendidikan Kabupaten/Kota | ${identitas.namaSekolah || 'SD Negeri ..................'}</div>
        </div>
        ` : `
        <div class="logo-placeholder">LOGO<br>SEKOLAH</div>
        <div class="document-title">${titles[type]}</div>
        <div class="document-subtitle">${subtitles[type]}</div>
        <div class="theme-box">TEMA: 7 KEBIASAAN ANAK INDONESIA HEBAT (7KAIH)</div>
        <div class="info-section">
            <div class="info-row"><span class="info-label">Satuan Pendidikan</span><span class="info-value">: ${identitas.namaSekolah || 'SD Negeri ..................'}</span></div>
            <div class="info-row"><span class="info-label">Alamat</span><span class="info-value">: ${identitas.alamatSekolah || '......................................'}</span></div>
            <div class="info-row"><span class="info-label">Kelas / Fase</span><span class="info-value">: ${identitas.kelas || 'VI'} / Fase ${fase}</span></div>
            <div class="info-row"><span class="info-label">Semester</span><span class="info-value">: ${selectedSemester === 1 ? 'Ganjil (1)' : 'Genap (2)'}</span></div>
            <div class="info-row"><span class="info-label">Guru Kelas</span><span class="info-value">: ${identitas.namaGuru || '......................................'}</span></div>
        </div>
        <div class="curriculum-badge">KURIKULUM MERDEKA</div>
        <div class="year-text">TAHUN AJARAN ${identitas.tahunAjaran || '2025/2026'}</div>
        <div class="footer-text">Dinas Pendidikan Kabupaten/Kota<br>${identitas.namaSekolah || 'SD Negeri ..................'}</div>
        `}
    </div>
</body>
</html>`;

        const printWindow = window.open('', '_blank', 'width=800,height=600');
        if (printWindow) {
            printWindow.document.write(printHTML);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => printWindow.print(), 500);
        }
    };

    const formatLastSaved = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleString('id-ID', {
            day: 'numeric', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className="page-container">
            {/* Print Header */}
            <div className="print-header">
                <h2>PROGRAM KOKURIKULER</h2>
                <p>KURIKULUM MERDEKA - FASE {fase}</p>
            </div>

            {/* Print Identitas */}
            <div className="print-identitas">
                <table>
                    <tbody>
                        <tr>
                            <td><strong>Satuan Pendidikan</strong></td>
                            <td>:</td>
                            <td>{identitas.namaSekolah || '-'}</td>
                            <td style={{ width: '40px' }}></td>
                            <td><strong>Semester</strong></td>
                            <td>:</td>
                            <td>{identitas.semester}</td>
                        </tr>
                        <tr>
                            <td><strong>Kelas/Fase</strong></td>
                            <td>:</td>
                            <td>{identitas.kelas || '-'} / Fase {fase}</td>
                            <td></td>
                            <td><strong>Tahun Ajaran</strong></td>
                            <td>:</td>
                            <td>{identitas.tahunAjaran}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Page Header */}
            <div className="page-header no-print">
                <h1>{activeTab === 'program' ? 'Program Kokurikuler' : activeTab === 'modul' ? 'Modul Projek Kokurikuler' : 'Jurnal Pelaksanaan Kokurikuler'}</h1>
                <p>Dokumentasi kegiatan penguatan, pendalaman, dan pengayaan intrakurikuler - Fase {fase}</p>

                {/* Tab Navigation */}
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                    <button className={`btn ${activeTab === 'program' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('program')}>
                        <BookOpen size={16} /> Program Semester
                    </button>
                    <button className={`btn ${activeTab === 'modul' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('modul')}>
                        <Target size={16} /> Modul Projek
                    </button>
                    <button className={`btn ${activeTab === 'jurnal' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('jurnal')}>
                        <Users2 size={16} /> Jurnal Pelaksanaan
                    </button>
                </div>
            </div>

            {activeTab === 'program' && (
                <>
                    {/* Semester Filter */}
                    <div className="card no-print" style={{ marginBottom: '1rem', padding: '1rem' }}>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <strong>Semester:</strong>
                                <button
                                    className={`btn ${selectedSemester === 1 ? 'btn-primary' : ''}`}
                                    onClick={() => setSelectedSemester(1)}
                                    style={{ padding: '0.5rem 1rem' }}
                                >
                                    Semester 1 (Jul-Des)
                                </button>
                                <button
                                    className={`btn ${selectedSemester === 2 ? 'btn-primary' : ''}`}
                                    onClick={() => setSelectedSemester(2)}
                                    style={{ padding: '0.5rem 1rem' }}
                                >
                                    Semester 2 (Jan-Jun)
                                </button>
                            </div>
                            <div style={{ marginLeft: 'auto', display: 'flex', gap: '1.5rem', fontSize: '0.9rem' }}>
                                <span><strong>JP Semester {selectedSemester}:</strong> {entries.filter(e => e.semester === selectedSemester).reduce((sum, e) => sum + (parseInt(e.waktuJP) || 0), 0)} JP</span>
                                <span><strong>Total JP Tahun:</strong> {entries.reduce((sum, e) => sum + (parseInt(e.waktuJP) || 0), 0)} / 216 JP</span>
                            </div>
                        </div>
                    </div>

                    {/* Info Box */}
                    <div className="info-box no-print" style={{ marginBottom: '1rem' }}>
                        <p>
                            <Target size={16} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />
                            <strong>Fase {fase}</strong> ({fase === 'A' ? 'Kelas 1-2' : fase === 'B' ? 'Kelas 3-4' : 'Kelas 5-6'}) |
                            <strong> Semester {selectedSemester}</strong> |
                            <strong> Kegiatan:</strong> {entries.filter(e => e.semester === selectedSemester).length}
                            {lastSaved && <span> | Tersimpan: {formatLastSaved(lastSaved)}</span>}
                        </p>
                    </div>

                    {/* Main Card */}
                    <div className="card">
                        <h2 className="card-title no-print">
                            <BookOpen size={20} />
                            Daftar Kegiatan Kokurikuler - Semester {selectedSemester}
                        </h2>

                        {entries.filter(e => e.semester === selectedSemester).length === 0 ? (
                            <div className="info-box" style={{ textAlign: 'center', padding: '2rem' }}>
                                <Users2 size={48} style={{ color: 'var(--muted)', marginBottom: '1rem' }} />
                                <p>Belum ada kegiatan untuk Semester {selectedSemester}.</p>
                                <p style={{ fontSize: '0.9rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
                                    Klik tombol di bawah untuk menambah kegiatan atau generate dari template
                                </p>
                                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', marginTop: '1rem', flexWrap: 'wrap' }}>
                                    <button className="btn btn-primary" onClick={addEntry}>
                                        <Plus size={20} /> Tambah Kegiatan
                                    </button>
                                    <button className="btn btn-success" onClick={generateFromTemplate}>
                                        <Wand2 size={20} /> Generate Template Semester {selectedSemester}
                                    </button>
                                    <button
                                        className="btn"
                                        onClick={generate7KAIH}
                                        style={{ background: 'linear-gradient(135deg, #047857 0%, #10b981 100%)', color: 'white' }}
                                    >
                                        <BookOpen size={20} /> Generate Template 7KAIH
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="table-container" style={{ overflowX: 'auto' }}>
                                    <table className="table" style={{ fontSize: '0.85rem', minWidth: '1000px' }}>
                                        <thead>
                                            <tr>
                                                <th style={{ width: '30px' }}>No</th>
                                                <th style={{ width: '70px' }}>Bulan</th>
                                                <th style={{ width: '140px' }}>Nama Kegiatan</th>
                                                <th style={{ width: '150px' }}>Tujuan</th>
                                                <th style={{ width: '110px' }}>Dimensi Lulusan</th>
                                                <th style={{ width: '90px' }}>Mapel</th>
                                                <th style={{ width: '40px' }}>JP</th>
                                                <th style={{ width: '160px' }}>Aktivitas</th>
                                                <th style={{ width: '90px' }}>Asesmen</th>
                                                <th className="no-print" style={{ width: '40px' }}>Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {entries.filter(e => e.semester === selectedSemester).map((entry, idx) => (
                                                <tr key={entry.id}>
                                                    <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                                                    <td>
                                                        <select
                                                            className="no-print"
                                                            value={entry.bulan}
                                                            onChange={(e) => updateEntry(entry.id, 'bulan', e.target.value)}
                                                            style={{ width: '100%', fontSize: '0.75rem', padding: '4px' }}
                                                        >
                                                            {(selectedSemester === 1 ? BULAN_SEMESTER_1 : BULAN_SEMESTER_2).map(b => (
                                                                <option key={b} value={b}>{b}</option>
                                                            ))}
                                                        </select>
                                                        <span className="print-only">{entry.bulan}</span>
                                                    </td>
                                                    <td>
                                                        <input
                                                            className="no-print"
                                                            type="text"
                                                            value={entry.namaKegiatan}
                                                            onChange={(e) => updateEntry(entry.id, 'namaKegiatan', e.target.value)}
                                                            placeholder="Nama kegiatan..."
                                                            style={{ width: '100%', fontSize: '0.8rem', padding: '4px' }}
                                                        />
                                                        <span className="print-only">{entry.namaKegiatan}</span>
                                                    </td>
                                                    <td>
                                                        <textarea
                                                            className="no-print"
                                                            value={entry.tujuan}
                                                            onChange={(e) => updateEntry(entry.id, 'tujuan', e.target.value)}
                                                            rows={2}
                                                            placeholder="Tujuan kegiatan..."
                                                            style={{ width: '100%', fontSize: '0.75rem', padding: '4px', resize: 'vertical' }}
                                                        />
                                                        <span className="print-only">{entry.tujuan}</span>
                                                    </td>
                                                    <td>
                                                        <select
                                                            className="no-print"
                                                            value={entry.dimensiP5}
                                                            onChange={(e) => updateEntry(entry.id, 'dimensiP5', e.target.value)}
                                                            style={{ width: '100%', fontSize: '0.75rem', padding: '4px' }}
                                                        >
                                                            {DIMENSI_LULUSAN.map(d => (
                                                                <option key={d} value={d}>{d}</option>
                                                            ))}
                                                        </select>
                                                        <span className="print-only">{entry.dimensiP5}</span>
                                                    </td>
                                                    <td>
                                                        <input
                                                            className="no-print"
                                                            type="text"
                                                            value={entry.mataPelajaran}
                                                            onChange={(e) => updateEntry(entry.id, 'mataPelajaran', e.target.value)}
                                                            placeholder="Mapel..."
                                                            style={{ width: '100%', fontSize: '0.75rem', padding: '4px' }}
                                                        />
                                                        <span className="print-only">{entry.mataPelajaran}</span>
                                                    </td>
                                                    <td>
                                                        <input
                                                            className="no-print"
                                                            type="text"
                                                            value={entry.waktuJP}
                                                            onChange={(e) => updateEntry(entry.id, 'waktuJP', e.target.value)}
                                                            style={{ width: '100%', fontSize: '0.75rem', padding: '4px', textAlign: 'center' }}
                                                        />
                                                        <span className="print-only">{entry.waktuJP}</span>
                                                    </td>
                                                    <td>
                                                        <textarea
                                                            className="no-print"
                                                            value={entry.aktivitas}
                                                            onChange={(e) => updateEntry(entry.id, 'aktivitas', e.target.value)}
                                                            rows={2}
                                                            placeholder="Aktivitas..."
                                                            style={{ width: '100%', fontSize: '0.75rem', padding: '4px', resize: 'vertical' }}
                                                        />
                                                        <span className="print-only">{entry.aktivitas}</span>
                                                    </td>
                                                    <td>
                                                        <input
                                                            className="no-print"
                                                            type="text"
                                                            value={entry.asesmen}
                                                            onChange={(e) => updateEntry(entry.id, 'asesmen', e.target.value)}
                                                            style={{ width: '100%', fontSize: '0.75rem', padding: '4px' }}
                                                        />
                                                        <span className="print-only">{entry.asesmen}</span>
                                                    </td>
                                                    <td className="no-print" style={{ textAlign: 'center' }}>
                                                        <button
                                                            onClick={() => removeEntry(entry.id)}
                                                            style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="btn-group no-print" style={{ marginTop: '1rem' }}>
                                    <button className="btn btn-primary" onClick={addEntry}>
                                        <Plus size={20} /> Tambah
                                    </button>
                                    <button className="btn btn-primary" onClick={saveData}>
                                        <Save size={20} /> Simpan
                                    </button>
                                    <button className="btn btn-warning" onClick={handlePrint}>
                                        <Printer size={20} /> Cetak
                                    </button>
                                    <button className="btn btn-success" onClick={generateFromTemplate}>
                                        <Wand2 size={20} /> Reset Template
                                    </button>
                                    <button
                                        className="btn"
                                        onClick={generate7KAIH}
                                        style={{ background: 'linear-gradient(135deg, #047857 0%, #10b981 100%)', color: 'white' }}
                                    >
                                        <BookOpen size={20} /> Generate 7KAIH
                                    </button>
                                    {!hideAI && (
                                        <button
                                            className="btn"
                                            onClick={generateWithAI}
                                            disabled={isGeneratingAI}
                                            style={{
                                                background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
                                                color: 'white'
                                            }}
                                        >
                                            {isGeneratingAI ? (
                                                <><Loader2 size={20} className="spin" /> Generating...</>
                                            ) : (
                                                <><Wand2 size={20} /> Generate AI</>
                                            )}
                                        </button>
                                    )}
                                    <button className="btn btn-danger" onClick={clearAllData} style={{ background: '#dc2626' }}>
                                        <Trash2 size={20} /> Hapus Semua
                                    </button>
                                    <button
                                        className="btn"
                                        onClick={() => handlePrintCover('program')}
                                        style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)', color: 'white' }}
                                    >
                                        <Printer size={20} /> Cetak Cover
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </>
            )}

            {/* Tab: Modul Projek */}
            {activeTab === 'modul' && (
                <div className="card">
                    <div className="no-print" style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Pilih Kegiatan:</label>
                        <select
                            className="form-control"
                            value={selectedKegiatanId}
                            onChange={(e) => setSelectedKegiatanId(e.target.value)}
                            style={{ maxWidth: '400px' }}
                        >
                            <option value="">-- Pilih Kegiatan --</option>
                            {entries.filter(e => e.semester === selectedSemester).map(e => (
                                <option key={e.id} value={e.id}>{e.namaKegiatan} (Bulan {e.bulan})</option>
                            ))}
                        </select>
                    </div>

                    {selectedKegiatanId ? (
                        (() => {
                            const keg = entries.find(e => e.id === selectedKegiatanId);
                            if (!keg) return null;
                            return (
                                <div className="modul-view">
                                    {/* Header Resmi */}
                                    <div className="print-header" style={{ marginBottom: '1.5rem', borderBottom: '2px solid #000', paddingBottom: '1rem' }}>
                                        <h2 style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '0.25rem' }}>MODUL AJAR KOKURIKULER</h2>
                                        <h3 style={{ textAlign: 'center', fontSize: '1rem' }}>{identitas.namaSekolah || 'SD ........................'}</h3>
                                        <p style={{ textAlign: 'center', fontSize: '0.9rem' }}>Tahun Ajaran {identitas.tahunAjaran}</p>
                                    </div>

                                    {/* Identitas Modul */}
                                    <table style={{ width: '100%', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                                        <tbody>
                                            <tr><td style={{ width: '180px', fontWeight: 'bold', padding: '4px 0' }}>Nama Kegiatan</td><td>: {keg.namaKegiatan}</td></tr>
                                            <tr><td style={{ fontWeight: 'bold', padding: '4px 0' }}>Tema/Dimensi P5</td><td>: {keg.dimensiP5}</td></tr>
                                            <tr><td style={{ fontWeight: 'bold', padding: '4px 0' }}>Fase / Kelas</td><td>: {fase} / {identitas.kelas}</td></tr>
                                            <tr><td style={{ fontWeight: 'bold', padding: '4px 0' }}>Semester</td><td>: {keg.semester}</td></tr>
                                            <tr><td style={{ fontWeight: 'bold', padding: '4px 0' }}>Bulan Pelaksanaan</td><td>: {keg.bulan}</td></tr>
                                            <tr><td style={{ fontWeight: 'bold', padding: '4px 0' }}>Alokasi Waktu</td><td>: {keg.waktuJP} JP</td></tr>
                                            <tr><td style={{ fontWeight: 'bold', padding: '4px 0' }}>Mata Pelajaran Terkait</td><td>: {keg.mataPelajaran}</td></tr>
                                        </tbody>
                                    </table>

                                    {/* A. Tujuan Pembelajaran */}
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <h4 style={{ fontSize: '1rem', fontWeight: 'bold', background: '#f0f0f0', padding: '8px 12px', marginBottom: '0.5rem' }}>A. TUJUAN PEMBELAJARAN</h4>
                                        <p style={{ padding: '0 12px', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>{keg.tujuan || <em style={{ color: '#888' }}>Belum diisi. Klik Generate AI untuk mengisi otomatis.</em>}</p>
                                    </div>

                                    {/* B. Langkah Kegiatan Pendahuluan */}
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <h4 style={{ fontSize: '1rem', fontWeight: 'bold', background: '#f0f0f0', padding: '8px 12px', marginBottom: '0.5rem' }}>B. KEGIATAN PENDAHULUAN (±15 menit)</h4>
                                        <p style={{ padding: '0 12px', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>{keg.langkahPendahuluan || <em style={{ color: '#888' }}>Belum diisi.</em>}</p>
                                    </div>

                                    {/* C. Langkah Kegiatan Inti */}
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <h4 style={{ fontSize: '1rem', fontWeight: 'bold', background: '#f0f0f0', padding: '8px 12px', marginBottom: '0.5rem' }}>C. KEGIATAN INTI</h4>
                                        <p style={{ padding: '0 12px', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>{keg.langkahInti || <em style={{ color: '#888' }}>Belum diisi.</em>}</p>
                                    </div>

                                    {/* D. Langkah Kegiatan Penutup */}
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <h4 style={{ fontSize: '1rem', fontWeight: 'bold', background: '#f0f0f0', padding: '8px 12px', marginBottom: '0.5rem' }}>D. KEGIATAN PENUTUP (±15 menit)</h4>
                                        <p style={{ padding: '0 12px', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>{keg.langkahPenutup || <em style={{ color: '#888' }}>Belum diisi.</em>}</p>
                                    </div>

                                    {/* E. Asesmen */}
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <h4 style={{ fontSize: '1rem', fontWeight: 'bold', background: '#f0f0f0', padding: '8px 12px', marginBottom: '0.5rem' }}>E. ASESMEN</h4>
                                        <p style={{ padding: '0 12px', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>{keg.asesmen || <em style={{ color: '#888' }}>Belum diisi.</em>}</p>
                                        {keg.kriteriaSukses && (
                                            <div style={{ padding: '0 12px', marginTop: '0.5rem' }}>
                                                <strong>Kriteria Sukses:</strong>
                                                <p style={{ lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>{keg.kriteriaSukses}</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* F. Media dan Sumber Belajar */}
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <h4 style={{ fontSize: '1rem', fontWeight: 'bold', background: '#f0f0f0', padding: '8px 12px', marginBottom: '0.5rem' }}>F. MEDIA, ALAT, DAN SUMBER BELAJAR</h4>
                                        <p style={{ padding: '0 12px', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>{keg.mediaAlat || <em style={{ color: '#888' }}>Belum diisi.</em>}</p>
                                    </div>

                                    {/* G. Kemitraan */}
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <h4 style={{ fontSize: '1rem', fontWeight: 'bold', background: '#f0f0f0', padding: '8px 12px', marginBottom: '0.5rem' }}>G. KEMITRAAN</h4>
                                        <p style={{ padding: '0 12px', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>{keg.kemitraan || <em style={{ color: '#888' }}>Belum diisi.</em>}</p>
                                    </div>

                                    {/* Tanda Tangan */}
                                    <div className="print-signature-dual" style={{ marginTop: '2rem' }}>
                                        <div className="sig-left">
                                            <p>Mengetahui,</p>
                                            <p>Kepala Sekolah</p>
                                            <div className="signature-space"></div>
                                            <p className="signature-line"><u>{identitas.namaKepsek || '________________________'}</u></p>
                                            <p className="signature-nip">NIP. {identitas.nipKepsek || ''}</p>
                                        </div>
                                        <div className="sig-right">
                                            <p>{identitas.namaSekolah ? identitas.namaSekolah.split(' ').slice(-1)[0] : '..................'},</p>
                                            <p>Guru Kelas,</p>
                                            <div className="signature-space"></div>
                                            <p className="signature-line"><u>{identitas.namaGuru || '________________________'}</u></p>
                                            <p className="signature-nip">NIP. {identitas.nipGuru || ''}</p>
                                        </div>
                                    </div>

                                    {/* Tombol Aksi */}
                                    <div className="btn-group no-print" style={{ marginTop: '2rem' }}>
                                        {!hideAI && (
                                            <button
                                                className="btn"
                                                onClick={generateWithAI}
                                                disabled={isGeneratingAI}
                                                style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)', color: 'white' }}
                                            >
                                                {isGeneratingAI ? <><Loader2 size={20} className="spin" /> Generating...</> : <><Wand2 size={20} /> Generate AI Modul</>}
                                            </button>
                                        )}
                                        <button className="btn btn-primary" onClick={saveData}>
                                            <Save size={20} /> Simpan
                                        </button>
                                        <button className="btn btn-warning" onClick={handlePrint}>
                                            <Printer size={20} /> Cetak Modul
                                        </button>
                                        <button
                                            className="btn btn-success"
                                            onClick={() => handlePrintModulAjar(keg)}
                                            style={{ background: 'linear-gradient(135deg, #047857 0%, #059669 100%)' }}
                                        >
                                            <BookOpen size={20} /> Cetak Modul Ajar Resmi (7KAIH)
                                        </button>
                                        <button
                                            className="btn"
                                            onClick={() => handlePrintCover('modul')}
                                            style={{ background: 'linear-gradient(135deg, #047857 0%, #10b981 100%)', color: 'white' }}
                                        >
                                            <Printer size={20} /> Cetak Cover
                                        </button>
                                    </div>
                                </div>
                            );
                        })()
                    ) : (
                        <div className="info-box" style={{ textAlign: 'center', padding: '3rem' }}>
                            <BookOpen size={48} style={{ color: 'var(--muted)', marginBottom: '1rem' }} />
                            <p>Silakan pilih kegiatan untuk melihat dan mengedit modul.</p>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
                                Anda dapat Generate AI untuk mengisi konten modul secara otomatis.
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Tab: Jurnal Pelaksanaan */}
            {activeTab === 'jurnal' && (
                <div className="card">
                    <div className="no-print" style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Pilih Kegiatan:</label>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                            <select
                                className="form-control"
                                value={selectedKegiatanId}
                                onChange={(e) => setSelectedKegiatanId(e.target.value)}
                                style={{ maxWidth: '400px' }}
                            >
                                <option value="">-- Pilih Kegiatan --</option>
                                {entries.filter(e => e.semester === selectedSemester).map(e => (
                                    <option key={e.id} value={e.id}>{e.namaKegiatan}</option>
                                ))}
                            </select>
                            {selectedKegiatanId && (
                                <button className="btn btn-primary" onClick={() => addJurnalEntry(selectedKegiatanId)}>
                                    <Plus size={16} /> Catat Pelaksanaan
                                </button>
                            )}
                            <button
                                className="btn"
                                onClick={generateJurnalFromProgram}
                                style={{ background: 'linear-gradient(135deg, #047857 0%, #10b981 100%)', color: 'white' }}
                            >
                                <Wand2 size={16} /> Generate Jurnal dari Program
                            </button>
                        </div>
                        <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--muted)' }}>
                            Klik "Generate Jurnal dari Program" untuk mengisi jurnal berdasarkan data kegiatan semester {selectedSemester}.
                        </p>
                    </div>

                    {selectedKegiatanId ? (
                        (() => {
                            const keg = entries.find(e => e.id === selectedKegiatanId);
                            const kegJurnal = jurnalEntries.filter(j => j.kegiatanId === selectedKegiatanId);
                            if (!keg) return null;
                            return (
                                <>
                                    {/* Header Jurnal Resmi */}
                                    <div className="print-header" style={{ marginBottom: '1.5rem', borderBottom: '2px solid #000', paddingBottom: '1rem' }}>
                                        <h2 style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '0.25rem' }}>JURNAL PELAKSANAAN KOKURIKULER</h2>
                                        <h3 style={{ textAlign: 'center', fontSize: '1rem' }}>{identitas.namaSekolah || 'SD ........................'}</h3>
                                    </div>

                                    {/* Identitas Kegiatan */}
                                    <table style={{ width: '100%', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                                        <tbody>
                                            <tr><td style={{ width: '180px', fontWeight: 'bold', padding: '4px 0' }}>Nama Kegiatan</td><td>: {keg.namaKegiatan}</td></tr>
                                            <tr><td style={{ fontWeight: 'bold', padding: '4px 0' }}>Dimensi P5</td><td>: {keg.dimensiP5}</td></tr>
                                            <tr><td style={{ fontWeight: 'bold', padding: '4px 0' }}>Kelas / Fase</td><td>: {identitas.kelas} / {fase}</td></tr>
                                            <tr><td style={{ fontWeight: 'bold', padding: '4px 0' }}>Bulan</td><td>: {keg.bulan}</td></tr>
                                            <tr><td style={{ fontWeight: 'bold', padding: '4px 0' }}>Guru Pengampu</td><td>: {identitas.namaGuru || '-'}</td></tr>
                                        </tbody>
                                    </table>

                                    {/* Tabel Jurnal */}
                                    <div className="table-container">
                                        <table className="table jurnal-table" style={{ fontSize: '0.85rem' }}>
                                            <thead>
                                                <tr>
                                                    <th style={{ width: '30px' }}>No</th>
                                                    <th style={{ width: '130px' }}>Hari/Tanggal</th>
                                                    <th style={{ width: '50px' }}>Jam</th>
                                                    <th style={{ width: '25%' }}>Uraian Kegiatan</th>
                                                    <th style={{ width: '25%' }}>Hasil/Catatan Perkembangan</th>
                                                    <th style={{ width: '50px', textAlign: 'center' }}>Paraf</th>
                                                    <th className="no-print" style={{ width: '40px' }}></th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {kegJurnal.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)' }}>
                                                            Belum ada catatan. Klik "Catat Pelaksanaan" untuk menambah entri jurnal.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    kegJurnal
                                                        .sort((a, b) => new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime())
                                                        .map((jour, idx) => (
                                                            <tr key={jour.id}>
                                                                <td style={{ textAlign: 'center', verticalAlign: 'top' }}>{idx + 1}</td>
                                                                <td style={{ verticalAlign: 'top' }}>
                                                                    <input
                                                                        className="no-print form-control"
                                                                        type="date"
                                                                        value={jour.tanggal}
                                                                        onChange={(e) => updateJurnalEntry(jour.id, 'tanggal', e.target.value)}
                                                                        style={{ fontSize: '0.8rem', padding: '2px' }}
                                                                    />
                                                                    <span className="print-only">
                                                                        {new Date(jour.tanggal).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                                                                    </span>
                                                                </td>
                                                                <td style={{ verticalAlign: 'top' }}>
                                                                    <input
                                                                        className="no-print form-control"
                                                                        type="text"
                                                                        value={jour.jamKe}
                                                                        onChange={(e) => updateJurnalEntry(jour.id, 'jamKe', e.target.value)}
                                                                        placeholder="1-2"
                                                                        style={{ textAlign: 'center', fontSize: '0.8rem', padding: '2px', width: '100%' }}
                                                                    />
                                                                    <span className="print-only">{jour.jamKe}</span>
                                                                </td>
                                                                <td style={{ verticalAlign: 'top' }}>
                                                                    <textarea
                                                                        className="no-print form-control"
                                                                        value={jour.uraianKegiatan}
                                                                        onChange={(e) => updateJurnalEntry(jour.id, 'uraianKegiatan', e.target.value)}
                                                                        rows={3}
                                                                        placeholder="Apa yang dilakukan siswa..."
                                                                        style={{ fontSize: '0.8rem' }}
                                                                    />
                                                                    <span className="print-only" style={{ whiteSpace: 'pre-wrap' }}>{jour.uraianKegiatan}</span>
                                                                </td>
                                                                <td style={{ verticalAlign: 'top' }}>
                                                                    <textarea
                                                                        className="no-print form-control"
                                                                        value={jour.catatanGuru}
                                                                        onChange={(e) => updateJurnalEntry(jour.id, 'catatanGuru', e.target.value)}
                                                                        rows={3}
                                                                        placeholder="Catatan proses, sikap, hasil..."
                                                                        style={{ fontSize: '0.8rem' }}
                                                                    />
                                                                    <span className="print-only" style={{ whiteSpace: 'pre-wrap' }}>{jour.catatanGuru}</span>
                                                                </td>
                                                                <td style={{ textAlign: 'center', verticalAlign: 'top' }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={jour.paraf}
                                                                        onChange={(e) => updateJurnalEntry(jour.id, 'paraf', e.target.checked)}
                                                                        style={{ transform: 'scale(1.2)' }}
                                                                    />
                                                                </td>
                                                                <td className="no-print" style={{ verticalAlign: 'top' }}>
                                                                    <button onClick={() => removeJurnalEntry(jour.id)} style={{ color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer' }}>
                                                                        <Trash2 size={16} />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Ringkasan dan Refleksi */}
                                    {kegJurnal.length > 0 && (
                                        <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f9f9f9', borderRadius: '8px' }}>
                                            <h4 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '0.75rem' }}>Ringkasan Pelaksanaan</h4>
                                            <table style={{ width: '100%', fontSize: '0.9rem' }}>
                                                <tbody>
                                                    <tr><td style={{ width: '180px' }}>Total Pertemuan</td><td>: {kegJurnal.length} kali</td></tr>
                                                    <tr><td>Sudah Paraf</td><td>: {kegJurnal.filter(j => j.paraf).length} / {kegJurnal.length}</td></tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    {/* Tanda Tangan */}
                                    <div className="print-signature-dual" style={{ marginTop: '2rem' }}>
                                        <div className="sig-left">
                                            <p>Mengetahui,</p>
                                            <p>Kepala Sekolah</p>
                                            <div className="signature-space"></div>
                                            <p className="signature-line"><u>{identitas.namaKepsek || '________________________'}</u></p>
                                            <p className="signature-nip">NIP. {identitas.nipKepsek || ''}</p>
                                        </div>
                                        <div className="sig-right">
                                            <p>{identitas.namaSekolah ? identitas.namaSekolah.split(' ').slice(-1)[0] : '..................'},</p>
                                            <p>Guru Kelas,</p>
                                            <div className="signature-space"></div>
                                            <p className="signature-line"><u>{identitas.namaGuru || '________________________'}</u></p>
                                            <p className="signature-nip">NIP. {identitas.nipGuru || ''}</p>
                                        </div>
                                    </div>

                                    {/* Tombol Aksi */}
                                    <div className="btn-group no-print" style={{ marginTop: '1.5rem' }}>
                                        <button className="btn btn-primary" onClick={() => addJurnalEntry(selectedKegiatanId)}>
                                            <Plus size={20} /> Tambah Catatan
                                        </button>
                                        <button className="btn btn-primary" onClick={saveData}>
                                            <Save size={20} /> Simpan Jurnal
                                        </button>
                                        <button className="btn btn-warning" onClick={() => handlePrintJurnal(keg, kegJurnal)}>
                                            <Printer size={20} /> Cetak Jurnal
                                        </button>
                                        <button
                                            className="btn"
                                            onClick={() => handlePrintCover('jurnal')}
                                            style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)', color: 'white' }}
                                        >
                                            <Printer size={20} /> Cetak Cover
                                        </button>
                                    </div>
                                </>
                            );
                        })()
                    ) : (
                        <div className="info-box" style={{ textAlign: 'center', padding: '3rem' }}>
                            <Users2 size={48} style={{ color: 'var(--muted)', marginBottom: '1rem' }} />
                            <p>Pilih kegiatan untuk mengelola jurnal pelaksanaan.</p>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
                                Jurnal mencatat proses dan hasil pelaksanaan kegiatan kokurikuler.
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Info Dimensi Profil Lulusan */}
            <div className="card no-print" style={{ marginTop: '1rem' }}>
                <h2 className="card-title">
                    <Target size={20} />
                    8 Dimensi Profil Lulusan (Permendikdasmen No.10/2025)
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
                    {DIMENSI_LULUSAN.map((d, i) => (
                        <div key={i} style={{ padding: '0.75rem', background: 'var(--input-bg)', borderRadius: '0.5rem', fontSize: '0.85rem' }}>
                            <strong>{i + 1}.</strong> {d}
                        </div>
                    ))}
                </div>
            </div>

            {/* Print Signature */}
            <div className="print-signature-dual">
                <div className="sig-left">
                    <p>Mengetahui,</p>
                    <p>Kepala Sekolah</p>
                    <div className="signature-space"></div>
                    <p className="signature-line"><u>{identitas.namaKepsek || '________________________'}</u></p>
                    <p className="signature-nip">NIP. {identitas.nipKepsek || ''}</p>
                </div>
                <div className="sig-right">
                    <p>{identitas.namaSekolah ? identitas.namaSekolah.split(' ').slice(-1)[0] : '..................'},</p>
                    <p>Guru Kelas,</p>
                    <div className="signature-space"></div>
                    <p className="signature-line"><u>{identitas.namaGuru || '________________________'}</u></p>
                    <p className="signature-nip">NIP. {identitas.nipGuru || ''}</p>
                </div>
            </div>
        </div>
    );
}

export default function KokurikulerPage() {
    return (
        <AppLayout>
            <KokurikulerContent />
        </AppLayout>
    );
}
