'use client';

import { useState, useEffect, useMemo } from 'react';
import { Calendar, Printer, ChevronLeft, ChevronRight, Save, BookOpen, FileText, Plus, Trash2, Wand2, Loader2 } from 'lucide-react';
import { useNilai } from '@/lib/NilaiContext';
import { JadwalItem, HARI_SEKOLAH } from '@/lib/utils';
import { getApiKey } from '@/lib/api-config';
import AppLayout from '@/components/AppLayout';

const JURNAL_STORAGE_KEY = 'jurnal-harian-data-v2';
const JADWAL_STORAGE_KEY = 'jadwal-pelajaran-data';

const NAMA_BULAN = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

// Format Jurnal Harian berdasarkan standar Kurikulum Merdeka
// Sumber: kejarcita.id, tirto.id, websiteedukasi.com, quipper.com, gurusd.id
interface JurnalEntry {
    id: string;
    tanggal: string;
    hari: string;
    jamKe: string;          // Jam pelajaran ke-
    mataPelajaran: string;
    tujuanPembelajaran: string;  // Tujuan Pembelajaran (sesuai CP)
    materiPokok: string;         // Materi pokok yang diajarkan
    kegiatanPembelajaran: string; // Kegiatan: Pembuka, Inti, Penutup
    mediaAlat: string;           // Media/alat pembelajaran
    penilaian: string;           // Jenis penilaian yang dilakukan
    permasalahan: string;        // Hambatan/masalah yang dihadapi
    tindakLanjut: string;        // Rencana tindak lanjut
    kehadiran: {                 // Kehadiran siswa
        hadir: number;
        sakit: number;
        izin: number;
        alpa: number;
    };
}

// Kaldik Jawa Tengah 2025/2026 (Resmi: Dinas Pendidikan Jawa Tengah)
// Semester 1: 14 Juli 2025 - 19 Des 2025 | Semester 2: 5 Jan 2026 - 19/20 Juni 2026
const availableMonths = [
    // Semester 1 (Ganjil)
    { label: 'Juli 2025', month: 6, year: 2025, info: 'Mulai 14 Juli, MPLS 14-16 Juli' },
    { label: 'Agustus 2025', month: 7, year: 2025, info: '17 Agt: HUT RI' },
    { label: 'September 2025', month: 8, year: 2025, info: '5 Sep: Maulid Nabi, AN 22 Sep-2 Okt' },
    { label: 'Oktober 2025', month: 9, year: 2025, info: '1 Okt: Hari Kesaktian Pancasila' },
    { label: 'November 2025', month: 10, year: 2025, info: 'TKA 17-19 Nov, PSAS 24 Nov-6 Des' },
    { label: 'Desember 2025', month: 11, year: 2025, info: 'Rapor: 19 Des, Libur: 22 Des-3 Jan' },
    // Semester 2 (Genap)
    { label: 'Januari 2026', month: 0, year: 2026, info: 'Mulai 5 Jan, Isra Miraj: 16 Jan' },
    { label: 'Februari 2026', month: 1, year: 2026, info: 'Imlek: 17 Feb, Libur Ramadan: 19 Feb' },
    { label: 'Maret 2026', month: 2, year: 2026, info: 'Libur Idul Fitri: 16-18 Mar' },
    { label: 'April 2026', month: 3, year: 2026, info: '' },
    { label: 'Mei 2026', month: 4, year: 2026, info: 'Idul Adha: 27 Mei' },
    { label: 'Juni 2026', month: 5, year: 2026, info: 'Kelulusan: 2 Jun, Rapor: 19/20 Jun' }
];

// Contoh Tujuan Pembelajaran per Mata Pelajaran (sesuai CP Kurikulum Merdeka)
const TUJUAN_PEMBELAJARAN: Record<string, string[]> = {
    'Bahasa Indonesia': [
        'Menyimak dan memahami teks deskripsi',
        'Menulis cerita pendek dengan struktur yang benar',
        'Membaca nyaring dengan lafal dan intonasi yang tepat',
        'Menceritakan kembali isi teks yang dibaca'
    ],
    'Matematika': [
        'Melakukan operasi hitung bilangan',
        'Mengidentifikasi bangun datar dan sifatnya',
        'Menyelesaikan soal pecahan sederhana',
        'Mengukur panjang dengan satuan baku'
    ],
    'IPAS': [
        'Mengidentifikasi bagian tubuh dan fungsinya',
        'Menjelaskan habitat hewan di lingkungan sekitar',
        'Mengamati perubahan cuaca dan pengaruhnya',
        'Mendeskripsikan siklus air dalam kehidupan'
    ],
    'Pendidikan Jasmani Olahraga dan Kesehatan': [
        'Melakukan gerak dasar lokomotor',
        'Mempraktikkan senam irama sederhana',
        'Bermain permainan tradisional dengan sportif',
        'Melakukan aktivitas kebugaran jasmani'
    ],
    'Pendidikan Agama dan Budi Pekerti': [
        'Membaca huruf hijaiyah dengan benar',
        'Mempraktikkan gerakan sholat dengan tertib',
        'Menyebutkan rukun Islam dan rukun Iman',
        'Menerapkan akhlak terpuji dalam kehidupan'
    ],
    'Pendidikan Pancasila': [
        'Menjelaskan nilai-nilai Pancasila',
        'Menunjukkan sikap toleransi terhadap keberagaman',
        'Menyebutkan hak dan kewajiban sebagai warga',
        'Menerapkan gotong royong di lingkungan'
    ],
    'Seni Musik': [
        'Menyanyikan lagu dengan benar',
        'Mengenal alat musik sederhana',
        'Bernyanyi bersama dengan kompak'
    ],
    'Seni Rupa': [
        'Menggambar ekspresif sesuai imajinasi',
        'Membuat karya seni sederhana',
        'Mewarnai gambar dengan rapi'
    ],
    'Seni Tari': [
        'Mengekspresikan diri melalui gerak tari',
        'Menari sesuai irama musik',
        'Mempraktikkan tari daerah sederhana'
    ],
    'Bahasa Inggris': [
        'Menyapa dan memperkenalkan diri',
        'Menyebutkan nama benda dalam bahasa Inggris',
        'Merespons instruksi sederhana',
        'Bernyanyi lagu anak dalam bahasa Inggris'
    ],
    'Muatan Lokal': [
        'Menggunakan bahasa daerah dengan baik',
        'Mengenal budaya lokal daerah setempat',
        'Membuat kerajinan khas daerah'
    ],
    'Informatika': [
        'Mengenal perangkat komputer',
        'Mengoperasikan komputer sederhana',
        'Mengenal internet dengan aman'
    ]
};

// Contoh Kegiatan Pembelajaran (tanpa simbol)
const KEGIATAN_PEMBELAJARAN = [
    'Salam, doa, presensi, apersepsi. Diskusi kelompok dan praktik langsung. Refleksi dan kesimpulan.',
    'Ice breaking dan motivasi. Penjelasan materi, tanya jawab, latihan. Penguatan dan tugas rumah.',
    'Bernyanyi bersama dan apersepsi. Eksplorasi, demonstrasi, praktik. Evaluasi dan kesimpulan.',
    'Review materi sebelumnya. Presentasi, diskusi, unjuk kerja. Refleksi dan pesan moral.',
    'Literasi dan motivasi. Observasi lingkungan dan diskusi. Kesimpulan dan penilaian.'
];

// Contoh Media/Alat
const MEDIA_ALAT = [
    'Buku paket, papan tulis, spidol',
    'LCD proyektor, laptop, video pembelajaran',
    'Kartu gambar, poster, lembar kerja',
    'Alat peraga, benda konkret, lingkungan sekitar',
    'Audio, musik, media digital'
];

// Contoh Penilaian
const PENILAIAN = [
    'Observasi sikap, tes tertulis, unjuk kerja',
    'Penilaian proses, produk, portofolio',
    'Tes lisan, penugasan, praktik',
    'Rubrik penilaian, skala sikap',
    'Asesmen formatif, kuis singkat'
];

function generateId() {
    return Math.random().toString(36).substring(2, 15);
}

function JurnalHarianContent() {
    const { identitas, siswaList } = useNilai();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [jurnalData, setJurnalData] = useState<Record<string, JurnalEntry[]>>({});
    const [jadwal, setJadwal] = useState<JadwalItem[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);
    const [lastSaved, setLastSaved] = useState<string | null>(null);
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);
    const [aiProgress, setAiProgress] = useState({ current: 0, total: 0 });

    const currentMonth = availableMonths[currentIndex];
    const currentLabel = currentMonth.label;
    const totalSiswa = siswaList.length || 28;

    // Load jadwal from localStorage
    useEffect(() => {
        try {
            const savedJadwal = localStorage.getItem(JADWAL_STORAGE_KEY);
            if (savedJadwal) {
                const data = JSON.parse(savedJadwal);
                setJadwal(data.jadwal || []);
            }
        } catch (error) {
            console.error('Error loading jadwal:', error);
        }
    }, []);

    // Load jurnal from localStorage
    useEffect(() => {
        try {
            const saved = localStorage.getItem(JURNAL_STORAGE_KEY);
            if (saved) {
                const data = JSON.parse(saved);
                setJurnalData(data.jurnal || {});
                setLastSaved(data.savedAt);
            }
        } catch (error) {
            console.error('Error loading jurnal:', error);
        }
        setIsLoaded(true);
    }, []);

    // Generate working days for current month
    const workingDays = useMemo(() => {
        const days: Date[] = [];
        const { month, year } = currentMonth;
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Kaldik Jawa Tengah 2025/2026 - Hari Libur
        const holidays: Record<string, string> = {
            // Libur Kenaikan Kelas (1-12 Juli 2025)
            '2025-07-01': 'Libur Kenaikan Kelas', '2025-07-02': 'Libur Kenaikan Kelas',
            '2025-07-03': 'Libur Kenaikan Kelas', '2025-07-04': 'Libur Kenaikan Kelas',
            '2025-07-07': 'Libur Kenaikan Kelas', '2025-07-08': 'Libur Kenaikan Kelas',
            '2025-07-09': 'Libur Kenaikan Kelas', '2025-07-10': 'Libur Kenaikan Kelas',
            '2025-07-11': 'Libur Kenaikan Kelas', '2025-07-12': 'Libur Kenaikan Kelas',
            // Hari Libur Nasional Semester 1
            '2025-08-17': 'HUT RI', '2025-09-05': 'Maulid Nabi',
            '2025-10-01': 'Kesaktian Pancasila', '2025-12-25': 'Natal', '2025-12-26': 'Cuti Natal',
            // Libur Semester 1 (22 Des - 3 Jan)
            '2025-12-22': 'Libur Semester', '2025-12-23': 'Libur Semester',
            '2025-12-24': 'Libur Semester', '2025-12-29': 'Libur Semester',
            '2025-12-30': 'Libur Semester', '2025-12-31': 'Libur Semester',
            '2026-01-01': 'Tahun Baru', '2026-01-02': 'Libur Semester', '2026-01-03': 'Libur Semester',
            // Hari Libur Nasional Semester 2
            '2026-01-16': 'Isra Miraj', '2026-02-17': 'Imlek',
            '2026-03-16': 'Libur Idul Fitri', '2026-03-17': 'Libur Idul Fitri', '2026-03-18': 'Libur Idul Fitri',
            '2026-03-19': 'Nyepi', '2026-03-20': 'Idul Fitri', '2026-03-21': 'Idul Fitri',
            '2026-04-03': 'Wafat Isa Al Masih', '2026-05-01': 'Hari Buruh',
            '2026-05-14': 'Kenaikan Isa Al Masih', '2026-05-27': 'Idul Adha', '2026-05-31': 'Waisak',
            '2026-06-01': 'Hari Lahir Pancasila', '2026-06-17': 'Tahun Baru Islam'
        };

        for (let d = 1; d <= daysInMonth; d++) {
            const date = new Date(year, month, d);
            const day = date.getDay();
            const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

            if (day === 0) continue;
            if (holidays[dateKey] && dateKey !== '2025-07-14') continue;
            if (month === 6 && year === 2025 && d < 14) continue;

            days.push(date);
        }
        return days;
    }, [currentMonth]);

    // Get jadwal for a specific day
    const getJadwalForDay = (hari: string): JadwalItem[] => {
        return jadwal.filter(j => j.hari === hari && j.mataPelajaran).sort((a, b) => a.jamKe - b.jamKe);
    };

    // Generate jurnal entries
    const generateJurnalFromJadwal = () => {
        // Validasi: Cek apakah jadwal sudah diisi
        if (jadwal.length === 0) {
            alert('⚠️ Jadwal pelajaran belum dimuat!\n\nSilakan buka menu "Jadwal Pelajaran" dan klik "Load Template" atau isi jadwal secara manual terlebih dahulu.');
            return;
        }

        const jadwalTerisi = jadwal.filter(j => j.mataPelajaran && j.mataPelajaran.trim() !== '');
        if (jadwalTerisi.length === 0) {
            alert('⚠️ Jadwal pelajaran masih kosong!\n\nSilakan isi jadwal di menu "Jadwal Pelajaran" terlebih dahulu sebelum generate jurnal.');
            return;
        }

        const newEntries: JurnalEntry[] = [];

        // Item yang dikecualikan dari jurnal (bukan mata pelajaran)
        const excludedItems = ['Upacara', 'Istirahat', 'Kokurikuler'];

        workingDays.forEach(date => {
            const hari = NAMA_HARI[date.getDay()];
            const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            // Filter out Upacara, Istirahat, dan Kokurikuler dari jadwal
            const dayJadwal = getJadwalForDay(hari).filter(j => !excludedItems.includes(j.mataPelajaran));

            // Group consecutive same subjects
            const groupedJadwal: { mapel: string; jamKe: number[] }[] = [];
            let currentGroup: { mapel: string; jamKe: number[] } | null = null;

            dayJadwal.forEach(j => {
                if (currentGroup && currentGroup.mapel === j.mataPelajaran) {
                    currentGroup.jamKe.push(j.jamKe);
                } else {
                    if (currentGroup) groupedJadwal.push(currentGroup);
                    currentGroup = { mapel: j.mataPelajaran, jamKe: [j.jamKe] };
                }
            });
            if (currentGroup) groupedJadwal.push(currentGroup);

            groupedJadwal.forEach(group => {
                const tujuanOptions = TUJUAN_PEMBELAJARAN[group.mapel] || TUJUAN_PEMBELAJARAN['Bahasa Indonesia'];
                const kegiatan = KEGIATAN_PEMBELAJARAN[Math.floor(Math.random() * KEGIATAN_PEMBELAJARAN.length)];
                const media = MEDIA_ALAT[Math.floor(Math.random() * MEDIA_ALAT.length)];
                const penilaian = PENILAIAN[Math.floor(Math.random() * PENILAIAN.length)];

                const jamKeStr = group.jamKe.length > 1
                    ? `${group.jamKe[0]}-${group.jamKe[group.jamKe.length - 1]}`
                    : `${group.jamKe[0]}`;

                newEntries.push({
                    id: generateId(),
                    tanggal: dateKey,
                    hari,
                    jamKe: jamKeStr,
                    mataPelajaran: group.mapel,
                    tujuanPembelajaran: tujuanOptions[Math.floor(Math.random() * tujuanOptions.length)],
                    materiPokok: `Materi ${group.mapel} pertemuan hari ${hari}`,
                    kegiatanPembelajaran: kegiatan,
                    mediaAlat: media,
                    penilaian: penilaian,
                    permasalahan: '-',
                    tindakLanjut: '-',
                    kehadiran: {
                        hadir: totalSiswa,
                        sakit: 0,
                        izin: 0,
                        alpa: 0
                    }
                });
            });
        });

        const monthKey = `${currentMonth.year}-${String(currentMonth.month + 1).padStart(2, '0')}`;
        setJurnalData(prev => ({ ...prev, [monthKey]: newEntries }));
        setTimeout(() => saveJurnal(), 500);
        alert(`Jurnal ${currentLabel} berhasil digenerate! (${newEntries.length} entri)`);
    };

    // Generate jurnal with AI (BATCH mode - 5x faster)
    const generateWithAI = async () => {
        const apiKey = getApiKey();
        if (!apiKey) {
            alert('API Key belum diatur!\n\nSilakan masukkan API Key Longcat.chat di halaman Identitas terlebih dahulu.');
            return;
        }

        const monthKey = `${currentMonth.year}-${String(currentMonth.month + 1).padStart(2, '0')}`;
        const entries = jurnalData[monthKey] || [];

        if (entries.length === 0) {
            alert('Tidak ada jurnal untuk bulan ini.\n\nGenerate jurnal dari jadwal terlebih dahulu, lalu gunakan AI untuk mengisi konten.');
            return;
        }

        const confirmGenerate = confirm(
            `Generate konten AI untuk ${entries.length} entri jurnal?\n\n` +
            `Proses batch: ~${Math.ceil(entries.length / 5)} request (lebih cepat!)\n` +
            `Konten yang sudah ada akan diganti.`
        );

        if (!confirmGenerate) return;

        setIsGeneratingAI(true);
        const BATCH_SIZE = 5;
        const totalBatches = Math.ceil(entries.length / BATCH_SIZE);
        setAiProgress({ current: 0, total: totalBatches });

        try {
            const updatedEntries = [...entries];

            // Import batch function dynamically
            const { batchGenerateJurnalMultiple } = await import('@/lib/api-config');

            for (let batchIdx = 0; batchIdx < totalBatches; batchIdx++) {
                setAiProgress({ current: batchIdx + 1, total: totalBatches });

                const startIdx = batchIdx * BATCH_SIZE;
                const batchEntries = entries.slice(startIdx, startIdx + BATCH_SIZE).map(e => ({
                    id: e.id,
                    mataPelajaran: e.mataPelajaran,
                    hari: e.hari,
                    tanggal: e.tanggal
                }));

                const results = await batchGenerateJurnalMultiple(
                    apiKey,
                    identitas.fase || 'A',
                    identitas.kelas || 'I',
                    batchEntries
                );

                // Apply results to entries
                results.forEach((result, id) => {
                    const idx = updatedEntries.findIndex(e => e.id === id);
                    if (idx !== -1) {
                        updatedEntries[idx] = {
                            ...updatedEntries[idx],
                            tujuanPembelajaran: result.tujuanPembelajaran,
                            kegiatanPembelajaran: result.kegiatanPembelajaran,
                            materiPokok: result.materiPokok
                        };
                    }
                });

                // Small delay between batches
                if (batchIdx < totalBatches - 1) {
                    await new Promise(resolve => setTimeout(resolve, 500));
                }
            }

            // FALLBACK: Retry empty entries with single requests
            const { generateJurnalWithAI } = await import('@/lib/api-config');
            const emptyEntries = updatedEntries.filter(e => !e.tujuanPembelajaran || !e.kegiatanPembelajaran);

            if (emptyEntries.length > 0) {
                setAiProgress({ current: 0, total: emptyEntries.length });

                for (let i = 0; i < emptyEntries.length; i++) {
                    const entry = emptyEntries[i];
                    setAiProgress({ current: i + 1, total: emptyEntries.length });

                    const result = await generateJurnalWithAI(
                        apiKey,
                        identitas.fase || 'A',
                        identitas.kelas || 'I',
                        entry.mataPelajaran,
                        entry.hari,
                        entry.tanggal
                    );

                    if (result) {
                        const idx = updatedEntries.findIndex(e => e.id === entry.id);
                        if (idx !== -1) {
                            updatedEntries[idx] = {
                                ...updatedEntries[idx],
                                tujuanPembelajaran: result.tujuanPembelajaran,
                                kegiatanPembelajaran: result.kegiatanPembelajaran,
                                materiPokok: result.materiPokok
                            };
                        }
                    }

                    await new Promise(resolve => setTimeout(resolve, 300));
                }
            }

            setJurnalData(prev => ({ ...prev, [monthKey]: updatedEntries }));
            setTimeout(() => saveJurnal(), 500);

            const stillEmpty = updatedEntries.filter(e => !e.tujuanPembelajaran).length;
            if (stillEmpty > 0) {
                alert(`Berhasil generate ${entries.length - stillEmpty}/${entries.length} entri. ${stillEmpty} entri masih kosong.`);
            } else {
                alert(`Berhasil generate konten AI untuk ${entries.length} entri jurnal!`);
            }
        } catch (error) {
            console.error('AI Generation Error:', error);
            alert('Terjadi kesalahan saat generate konten AI. Silakan coba lagi.');
        } finally {
            setIsGeneratingAI(false);
            setAiProgress({ current: 0, total: 0 });
        }
    };

    const saveJurnal = () => {
        try {
            const data = { jurnal: jurnalData, savedAt: new Date().toISOString() };
            localStorage.setItem(JURNAL_STORAGE_KEY, JSON.stringify(data));
            setLastSaved(data.savedAt);
        } catch (error) {
            console.error('Error saving jurnal:', error);
        }
    };

    const handleChange = (entryId: string, field: keyof JurnalEntry, value: string | number | object) => {
        const monthKey = `${currentMonth.year}-${String(currentMonth.month + 1).padStart(2, '0')}`;
        setJurnalData(prev => ({
            ...prev,
            [monthKey]: (prev[monthKey] || []).map(entry =>
                entry.id === entryId ? { ...entry, [field]: value } : entry
            )
        }));
    };

    const handleKehadiranChange = (entryId: string, field: keyof JurnalEntry['kehadiran'], value: number) => {
        const monthKey = `${currentMonth.year}-${String(currentMonth.month + 1).padStart(2, '0')}`;
        setJurnalData(prev => ({
            ...prev,
            [monthKey]: (prev[monthKey] || []).map(entry =>
                entry.id === entryId ? {
                    ...entry,
                    kehadiran: { ...entry.kehadiran, [field]: value }
                } : entry
            )
        }));
    };

    useEffect(() => {
        if (isLoaded && Object.keys(jurnalData).length > 0) {
            const timeout = setTimeout(() => saveJurnal(), 2000);
            return () => clearTimeout(timeout);
        }
    }, [jurnalData, isLoaded]);

    // Professional Print Function using window.open()
    const handlePrint = () => {
        // Get sorted entries by date
        const sortedDates = Object.keys(entriesByDate).sort();
        let rowNumber = 0;

        // Build table rows
        const tableRows = sortedDates.map(dateKey => {
            const entries = entriesByDate[dateKey];
            const dateParts = dateKey.split('-');
            const dateObj = new Date(parseInt(dateParts[0]), parseInt(dateParts[1]) - 1, parseInt(dateParts[2]));
            const dayName = NAMA_HARI[dateObj.getDay()];
            const formattedDate = `${dayName}, ${parseInt(dateParts[2])}/${parseInt(dateParts[1])}/${dateParts[0]}`;

            return entries.map((entry, idx) => {
                rowNumber++;
                const isFirst = idx === 0;
                return `
                    <tr>
                        ${isFirst ? `<td rowspan="${entries.length}" style="text-align:center;vertical-align:middle;">${rowNumber}</td>` : ''}
                        ${isFirst ? `<td rowspan="${entries.length}" style="vertical-align:middle;">${formattedDate}</td>` : ''}
                        <td style="text-align:center;">${entry.jamKe}</td>
                        <td>${entry.mataPelajaran}</td>
                        <td>${entry.tujuanPembelajaran}</td>
                        <td>${entry.kegiatanPembelajaran}</td>
                        <td>${entry.mediaAlat}</td>
                        <td>${entry.penilaian}</td>
                        <td>${entry.permasalahan || entry.tindakLanjut || '-'}</td>
                    </tr>
                `;
            }).join('');
        }).join('');

        // Create complete HTML document
        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Jurnal Harian - ${currentLabel}</title>
    <style>
        @page { 
            size: 330mm 215mm; 
            margin: 10mm; 
        }
        * { 
            margin: 0; 
            padding: 0; 
            box-sizing: border-box; 
        }
        body { 
            font-family: Arial, sans-serif; 
            font-size: 9pt; 
            line-height: 1.3;
            color: #000;
        }
        .header { 
            text-align: center; 
            margin-bottom: 10pt; 
        }
        .header h1 { 
            font-size: 14pt; 
            font-weight: bold; 
            margin-bottom: 2pt; 
            text-decoration: underline;
        }
        .header p { 
            font-size: 10pt; 
        }
        .identitas { 
            margin-bottom: 8pt; 
        }
        .identitas table { 
            width: auto; 
        }
        .identitas td { 
            padding: 2pt 4pt; 
            vertical-align: top; 
        }
        .data-table { 
            width: 100%; 
            border-collapse: collapse; 
            font-size: 8pt;
            table-layout: fixed;
        }
        .data-table th, 
        .data-table td { 
            border: 0.5pt solid #333; 
            padding: 4pt; 
            vertical-align: top; 
            word-wrap: break-word;
        }
        .data-table th { 
            background: #e0e0e0; 
            font-weight: bold; 
            text-align: center;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        .data-table thead { 
            display: table-header-group; 
        }
        .data-table tr { 
            page-break-inside: avoid; 
        }
        /* Column widths */
        .data-table th:nth-child(1) { width: 25pt; }
        .data-table th:nth-child(2) { width: 70pt; }
        .data-table th:nth-child(3) { width: 25pt; }
        .data-table th:nth-child(4) { width: 75pt; }
        .data-table th:nth-child(5) { width: 140pt; }
        .data-table th:nth-child(6) { width: 120pt; }
        .data-table th:nth-child(7) { width: 70pt; }
        .data-table th:nth-child(8) { width: 70pt; }
        .data-table th:nth-child(9) { width: 70pt; }
        .signature { 
            display: flex; 
            justify-content: space-between; 
            margin-top: 20pt;
            page-break-inside: avoid;
        }
        .signature .left, 
        .signature .right { 
            width: 45%; 
        }
        .signature .right { 
            text-align: right; 
        }
        .signature p { 
            margin: 0 0 2pt 0; 
            line-height: 1.4;
        }
        .signature .space { 
            height: 50pt; 
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>JURNAL HARIAN PEMBELAJARAN</h1>
        <p>KURIKULUM MERDEKA - BULAN ${currentLabel.toUpperCase()}</p>
    </div>
    
    <div class="identitas">
        <table>
            <tr>
                <td><strong>Satuan Pendidikan</strong></td>
                <td>:</td>
                <td>${identitas.namaSekolah || '-'}</td>
                <td style="width:30pt"></td>
                <td><strong>Semester</strong></td>
                <td>:</td>
                <td>${identitas.semester}</td>
            </tr>
            <tr>
                <td><strong>Kelas/Fase</strong></td>
                <td>:</td>
                <td>${identitas.kelas || '-'} / Fase ${identitas.fase}</td>
                <td></td>
                <td><strong>Tahun Ajaran</strong></td>
                <td>:</td>
                <td>${identitas.tahunAjaran}</td>
            </tr>
            <tr>
                <td><strong>Guru Kelas</strong></td>
                <td>:</td>
                <td>${identitas.namaGuru || '-'}</td>
                <td></td>
                <td><strong>Bulan</strong></td>
                <td>:</td>
                <td>${currentLabel}</td>
            </tr>
        </table>
    </div>
    
    <table class="data-table">
        <thead>
            <tr>
                <th>No</th>
                <th>Hari/Tanggal</th>
                <th>JP</th>
                <th>Mata Pelajaran</th>
                <th>Tujuan Pembelajaran</th>
                <th>Kegiatan Pembelajaran</th>
                <th>Media/Alat</th>
                <th>Penilaian</th>
                <th>Ket/Hambatan</th>
            </tr>
        </thead>
        <tbody>
            ${tableRows || '<tr><td colspan="9" style="text-align:center;">Belum ada data jurnal</td></tr>'}
        </tbody>
    </table>
    
    <div class="signature">
        <div class="left">
            <p>Mengetahui,</p>
            <p>Kepala Sekolah</p>
            <div class="space"></div>
            <p><u>${identitas.namaKepsek || '________________________'}</u></p>
            <p>NIP. ${identitas.nipKepsek || '-'}</p>
        </div>
        <div class="right">
            <p>${identitas.alamatSekolah || identitas.namaSekolah || '.....................'}, ${lastDayOfMonth} ${NAMA_BULAN[currentMonth.month]} ${currentMonth.year}</p>
            <p>Guru Kelas,</p>
            <div class="space"></div>
            <p><u>${identitas.namaGuru || '.....................'}</u></p>
            <p>NIP. ${identitas.nipGuru || '-'}</p>
        </div>
    </div>
</body>
</html>`;

        // Open new window and print
        const printWindow = window.open('', '_blank', 'width=1200,height=800');
        if (printWindow) {
            printWindow.document.write(printHTML);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => {
                printWindow.print();
            }, 500);
        }
    };

    const formatLastSaved = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleString('id-ID', {
            day: 'numeric', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    const prevMonth = () => { if (currentIndex > 0) setCurrentIndex(currentIndex - 1); };
    const nextMonth = () => { if (currentIndex < availableMonths.length - 1) setCurrentIndex(currentIndex + 1); };

    const monthKey = `${currentMonth.year}-${String(currentMonth.month + 1).padStart(2, '0')}`;
    const currentEntries = jurnalData[monthKey] || [];

    // Group by date
    const entriesByDate = currentEntries.reduce((acc, entry) => {
        if (!acc[entry.tanggal]) acc[entry.tanggal] = [];
        acc[entry.tanggal].push(entry);
        return acc;
    }, {} as Record<string, JurnalEntry[]>);

    const lastDayOfMonth = new Date(currentMonth.year, currentMonth.month + 1, 0).getDate();

    const deleteDay = (dateKey: string) => {
        if (!confirm('Hapus semua jurnal untuk tanggal ini?')) return;
        const monthKey = `${currentMonth.year}-${String(currentMonth.month + 1).padStart(2, '0')}`;
        setJurnalData(prev => ({
            ...prev,
            [monthKey]: (prev[monthKey] || []).filter(entry => entry.tanggal !== dateKey)
        }));
    };

    return (
        <div className="page-container">
            {/* Print Header */}
            <div className="print-header">
                <h2>JURNAL HARIAN PEMBELAJARAN</h2>
                <p>KURIKULUM MERDEKA - BULAN {currentLabel.toUpperCase()}</p>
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
                            <td>{identitas.kelas || '-'} / Fase {identitas.fase}</td>
                            <td></td>
                            <td><strong>Tahun Ajaran</strong></td>
                            <td>:</td>
                            <td>{identitas.tahunAjaran}</td>
                        </tr>
                        <tr>
                            <td><strong>Guru Kelas</strong></td>
                            <td>:</td>
                            <td>{identitas.namaGuru || '-'}</td>
                            <td></td>
                            <td><strong>Bulan</strong></td>
                            <td>:</td>
                            <td>{currentLabel}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div className="page-header no-print">
                <h1>Jurnal Harian Pembelajaran</h1>
                <p>Dokumentasi kegiatan pembelajaran harian sesuai format Kurikulum Merdeka</p>
            </div>

            {/* Navigation */}
            <div className="card no-print" style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                    <button className="btn btn-primary" onClick={prevMonth} disabled={currentIndex === 0}>
                        <ChevronLeft size={20} /> Sebelumnya
                    </button>
                    <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
                        <Calendar size={24} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                        {currentLabel}
                    </h2>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary" onClick={handlePrint}>
                            <Printer size={20} /> Cetak
                        </button>
                        <button className="btn btn-primary" onClick={nextMonth} disabled={currentIndex === availableMonths.length - 1}>
                            Berikutnya <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="info-box no-print" style={{ marginBottom: '1rem' }}>
                <p>📅 <strong>Hari Efektif:</strong> {workingDays.length} |
                    <strong> Entri Jurnal:</strong> {currentEntries.length} |
                    <strong> Total Siswa:</strong> {totalSiswa}
                    {lastSaved && <span> | Tersimpan: {formatLastSaved(lastSaved)}</span>}
                </p>
            </div>

            {/* Jurnal Content */}
            <div className="card">
                <h2 className="card-title no-print">
                    <BookOpen size={20} />
                    Jurnal Harian - {currentLabel}
                </h2>

                {currentEntries.length === 0 ? (
                    <div className="info-box" style={{ textAlign: 'center', padding: '2rem' }}>
                        <p>Belum ada data jurnal untuk bulan ini.</p>
                        <p style={{ fontSize: '0.9rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
                            Klik tombol di bawah untuk generate jurnal otomatis dari jadwal pelajaran
                        </p>
                        <button className="btn btn-success" onClick={generateJurnalFromJadwal} style={{ marginTop: '1rem' }}>
                            <FileText size={20} />
                            Generate Jurnal dari Jadwal
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="table-container" style={{ overflowX: 'auto' }}>
                            <table className="table jurnal-table" style={{ fontSize: '0.8rem', minWidth: '1200px' }}>
                                <thead>
                                    <tr>
                                        <th style={{ width: '30px', textAlign: 'center' }}>No</th>
                                        <th style={{ width: '85px' }}>Hari/Tanggal</th>
                                        <th style={{ width: '30px', textAlign: 'center' }}>JP</th>
                                        <th style={{ width: '80px' }}>Mapel</th>
                                        <th style={{ minWidth: '180px' }}>Tujuan Pembelajaran</th>
                                        <th style={{ minWidth: '150px' }}>Kegiatan Pembelajaran</th>
                                        <th style={{ width: '100px' }}>Media/Alat</th>
                                        <th style={{ width: '100px' }}>Penilaian</th>
                                        <th style={{ width: '100px' }}>Ket/Hambatan</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.keys(entriesByDate).sort().map((dateKey, dateIndex) => {
                                        const entries = entriesByDate[dateKey];
                                        const dateParts = dateKey.split('-');
                                        const dateObj = new Date(parseInt(dateParts[0]), parseInt(dateParts[1]) - 1, parseInt(dateParts[2]));

                                        return entries.map((entry, entryIndex) => (
                                            <tr key={entry.id}>
                                                {entryIndex === 0 && (
                                                    <>
                                                        <td rowSpan={entries.length} style={{ textAlign: 'center', verticalAlign: 'top', fontWeight: 600 }}>
                                                            {dateIndex + 1}
                                                        </td>
                                                        <td rowSpan={entries.length} style={{ verticalAlign: 'top' }}>
                                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                                <strong>{NAMA_HARI[dateObj.getDay()]}</strong>
                                                                <span style={{ fontSize: '0.75rem' }}>{dateObj.getDate()} {NAMA_BULAN[dateObj.getMonth()]}</span>
                                                                <button
                                                                    className="no-print"
                                                                    onClick={() => deleteDay(dateKey)}
                                                                    style={{
                                                                        marginTop: '6px',
                                                                        background: 'rgba(220, 38, 38, 0.1)',
                                                                        border: 'none',
                                                                        borderRadius: '4px',
                                                                        color: '#dc2626',
                                                                        cursor: 'pointer',
                                                                        padding: '4px',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center'
                                                                    }}
                                                                    title="Hapus semua mapel hari ini"
                                                                >
                                                                    <Trash2 size={14} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </>
                                                )}
                                                <td style={{ textAlign: 'center' }}>{entry.jamKe}</td>
                                                <td style={{ fontWeight: 500 }}>{entry.mataPelajaran}</td>
                                                <td>
                                                    <textarea
                                                        className="no-print"
                                                        value={entry.tujuanPembelajaran}
                                                        onChange={(e) => handleChange(entry.id, 'tujuanPembelajaran', e.target.value)}
                                                        rows={2}
                                                        style={{ width: '100%', fontSize: '0.75rem', padding: '4px', border: '1px solid var(--border)', borderRadius: '4px', resize: 'vertical' }}
                                                    />
                                                    <span className="print-only">{entry.tujuanPembelajaran}</span>
                                                </td>
                                                <td>
                                                    <textarea
                                                        className="no-print"
                                                        value={entry.kegiatanPembelajaran}
                                                        onChange={(e) => handleChange(entry.id, 'kegiatanPembelajaran', e.target.value)}
                                                        rows={2}
                                                        style={{ width: '100%', fontSize: '0.75rem', padding: '4px', border: '1px solid var(--border)', borderRadius: '4px', resize: 'vertical' }}
                                                    />
                                                    <span className="print-only">{entry.kegiatanPembelajaran}</span>
                                                </td>
                                                <td>
                                                    <input
                                                        className="no-print"
                                                        type="text"
                                                        value={entry.mediaAlat}
                                                        onChange={(e) => handleChange(entry.id, 'mediaAlat', e.target.value)}
                                                        style={{ width: '100%', fontSize: '0.75rem', padding: '4px', border: '1px solid var(--border)', borderRadius: '4px' }}
                                                    />
                                                    <span className="print-only">{entry.mediaAlat}</span>
                                                </td>
                                                <td>
                                                    <input
                                                        className="no-print"
                                                        type="text"
                                                        value={entry.penilaian}
                                                        onChange={(e) => handleChange(entry.id, 'penilaian', e.target.value)}
                                                        style={{ width: '100%', fontSize: '0.75rem', padding: '4px', border: '1px solid var(--border)', borderRadius: '4px' }}
                                                    />
                                                    <span className="print-only">{entry.penilaian}</span>
                                                </td>
                                                <td>
                                                    <input
                                                        className="no-print"
                                                        type="text"
                                                        value={entry.permasalahan}
                                                        onChange={(e) => handleChange(entry.id, 'permasalahan', e.target.value)}
                                                        style={{ width: '100%', fontSize: '0.75rem', padding: '4px', border: '1px solid var(--border)', borderRadius: '4px' }}
                                                    />
                                                    <span className="print-only">{entry.permasalahan}</span>
                                                </td>
                                            </tr>
                                        ));
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className="btn-group no-print" style={{ marginTop: '1rem' }}>
                            <button className="btn btn-primary" onClick={saveJurnal}>
                                <Save size={20} /> Simpan
                            </button>
                            <button className="btn btn-warning" onClick={handlePrint}>
                                <Printer size={20} /> Cetak
                            </button>
                            <button className="btn btn-success" onClick={generateJurnalFromJadwal}>
                                <FileText size={20} /> Generate Ulang
                            </button>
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
                                    <>
                                        <Loader2 size={20} className="spin" />
                                        Generating... ({aiProgress.current}/{aiProgress.total})
                                    </>
                                ) : (
                                    <>
                                        <Wand2 size={20} />
                                        Generate dengan AI
                                    </>
                                )}
                            </button>
                        </div>
                    </>
                )}
            </div>

            {/* Print Keterangan */}
            <div className="print-keterangan">
                <h3>Keterangan:</h3>
                <div className="print-keterangan-list">
                    <span><strong>JP</strong> = Jam Pelajaran</span>
                    <span><strong>H</strong> = Hadir</span>
                    <span><strong>S</strong> = Sakit</span>
                    <span><strong>I</strong> = Izin</span>
                    <span><strong>A</strong> = Alpa</span>
                </div>
            </div>

            {/* Info */}
            <div className="card no-print">
                <h2 className="card-title">📋 Format Jurnal Harian (Kurikulum Merdeka)</h2>
                <div className="info-box">
                    <p style={{ marginBottom: '0.5rem' }}><strong>Komponen Jurnal Harian sesuai standar:</strong></p>
                    <ul style={{ marginLeft: '1rem', fontSize: '0.9rem', lineHeight: 1.8 }}>
                        <li><strong>Hari/Tanggal</strong> - Pelaksanaan pembelajaran</li>
                        <li><strong>Jam Pelajaran</strong> - Jam ke berapa pembelajaran</li>
                        <li><strong>Tujuan Pembelajaran</strong> - Sesuai Capaian Pembelajaran (CP)</li>
                        <li><strong>Kegiatan Pembelajaran</strong> - Pembuka, Inti, Penutup</li>
                        <li><strong>Media/Alat</strong> - Alat bantu pembelajaran</li>
                        <li><strong>Penilaian</strong> - Jenis asesmen yang dilakukan</li>
                        <li><strong>Kehadiran</strong> - Presensi siswa (H/S/I/A)</li>
                        <li><strong>Permasalahan</strong> - Hambatan yang dihadapi</li>
                    </ul>
                    <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--muted)' }}>
                        Sumber: kejarcita.id, tirto.id, websiteedukasi.com, quipper.com, gurusd.id
                    </p>
                </div>
            </div>

            {/* Print Signature */}
            <div className="print-signature-dual">
                <div className="sig-left">
                    <p>Mengetahui,</p>
                    <p>Kepala Sekolah</p>
                    <div className="signature-space"></div>
                    <p><u>{identitas.namaKepsek || '________________________'}</u></p>
                    <p>NIP. {identitas.nipKepsek || '-'}</p>
                </div>
                <div className="sig-right">
                    <p>{identitas.alamatSekolah || identitas.namaSekolah || '.....................'}, {lastDayOfMonth} {NAMA_BULAN[currentMonth.month]} {currentMonth.year}</p>
                    <p>Guru Kelas,</p>
                    <div className="signature-space"></div>
                    <p><u>{identitas.namaGuru || '.....................'}</u></p>
                    <p>NIP. {identitas.nipGuru || '-'}</p>
                </div>
            </div>
        </div>
    );
}

export default function JurnalHarianPage() {
    return (
        <AppLayout>
            <JurnalHarianContent />
        </AppLayout>
    );
}
