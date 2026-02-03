'use client';

import { useState, useEffect, useMemo } from 'react';
import { Calendar, Save, ChevronLeft, ChevronRight, FileText, Plus, Trash2, Wand2, Loader2, RotateCcw, Printer } from 'lucide-react';
import { useNilai } from '@/lib/NilaiContext';
import { JadwalItem, HARI_SEKOLAH, formatTanggal } from '@/lib/utils';
import { getApiKey } from '@/lib/api-config';
import AppLayout from '@/components/AppLayout';

const JURNAL_KEMAJUAN_STORAGE_KEY = 'jurnal-kemajuan-data';
const JADWAL_STORAGE_KEY = 'jadwal-pelajaran-data';

const NAMA_BULAN = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const NAMA_HARI: Record<number, string> = {
    0: 'Minggu', 1: 'Senin', 2: 'Selasa', 3: 'Rabu', 4: 'Kamis', 5: 'Jumat', 6: 'Sabtu'
};

// Kaldik Jawa Tengah 2025/2026 (Resmi: Dinas Pendidikan Jawa Tengah)
// Semester 1: 14 Juli 2025 - 19 Des 2025 (Rapor)
// Semester 2: 5 Jan 2026 - 19/20 Juni 2026 (Rapor)
const availableMonths = [
    // Semester 1 (Ganjil)
    { month: 6, year: 2025, label: 'Juli 2025', info: 'Mulai 14 Juli, MPLS 14-16 Juli' },
    { month: 7, year: 2025, label: 'Agustus 2025', info: '17 Agt: HUT RI' },
    { month: 8, year: 2025, label: 'September 2025', info: '5 Sep: Maulid Nabi, AN 22 Sep-2 Okt' },
    { month: 9, year: 2025, label: 'Oktober 2025', info: '1 Okt: Hari Kesaktian Pancasila' },
    { month: 10, year: 2025, label: 'November 2025', info: 'TKA 17-19 Nov, PSAS 24 Nov-6 Des' },
    { month: 11, year: 2025, label: 'Desember 2025', info: 'Rapor: 19 Des, Libur: 22 Des-3 Jan' },
    // Semester 2 (Genap)
    { month: 0, year: 2026, label: 'Januari 2026', info: 'Mulai 5 Jan, Isra Miraj: 16 Jan' },
    { month: 1, year: 2026, label: 'Februari 2026', info: 'Imlek: 17 Feb, Libur Ramadan: 19 Feb' },
    { month: 2, year: 2026, label: 'Maret 2026', info: 'Libur Idul Fitri: 16-18 Mar' },
    { month: 3, year: 2026, label: 'April 2026', info: '' },
    { month: 4, year: 2026, label: 'Mei 2026', info: 'Idul Adha: 27 Mei' },
    { month: 5, year: 2026, label: 'Juni 2026', info: 'Kelulusan: 2 Jun, Rapor: 19/20 Jun' }
];

interface JurnalKemajuanEntry {
    id: string;
    tanggal: string;
    hari: string;
    jamKe: string;
    mataPelajaran: string;
    materiPokok: string;
    tujuanPembelajaran: string;
    kegiatanPembelajaran: string;
    hasilEvaluasi: string;
    refleksiGuru: string;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

function JurnalKemajuanContent() {
    const { identitas } = useNilai();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [jurnalData, setJurnalData] = useState<Record<string, JurnalKemajuanEntry[]>>({});
    const [jadwal, setJadwal] = useState<JadwalItem[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);
    const [lastSaved, setLastSaved] = useState<string | null>(null);
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);
    const [aiProgress, setAiProgress] = useState({ current: 0, total: 0 });

    const currentMonth = availableMonths[currentIndex];
    const currentLabel = currentMonth.label;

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
            const saved = localStorage.getItem(JURNAL_KEMAJUAN_STORAGE_KEY);
            if (saved) {
                const data = JSON.parse(saved);
                setJurnalData(data.jurnal || {});
                setLastSaved(data.savedAt);
            }
        } catch (error) {
            console.error('Error loading jurnal kemajuan:', error);
        }
        setIsLoaded(true);
    }, []);

    // Generate working days for current month
    const workingDays = useMemo(() => {
        const days: Date[] = [];
        const { month, year } = currentMonth;
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
            const day = d.getDay();
            // Include Monday (1) to Saturday (6), exclude Sunday (0)
            if (day >= 1 && day <= 6) {
                days.push(new Date(d));
            }
        }
        return days;
    }, [currentMonth]);

    const getJadwalForDay = (hari: string): JadwalItem[] => {
        return jadwal.filter(j => j.hari === hari).sort((a, b) => a.jamKe - b.jamKe);
    };

    const monthKey = `${currentMonth.year}-${String(currentMonth.month + 1).padStart(2, '0')}`;
    const currentEntries = jurnalData[monthKey] || [];

    const generateFromJadwal = () => {
        if (jadwal.length === 0) {
            alert('Jadwal belum diatur!\n\nSilakan atur jadwal pelajaran terlebih dahulu di menu Jadwal.');
            return;
        }

        // Calculate weeks in this month
        const { month, year } = currentMonth;

        // Libur kenaikan kelas: 1-13 Juli 2025 (pembelajaran mulai 14 Juli)
        const isLiburKenaikanKelas = (date: Date) => {
            return date.getFullYear() === 2025 && date.getMonth() === 6 && date.getDate() <= 13;
        };

        // Libur semester: 22 Des - 3 Jan
        const isLiburSemester = (date: Date) => {
            const y = date.getFullYear();
            const m = date.getMonth();
            const d = date.getDate();
            if (y === 2025 && m === 11 && d >= 22) return true; // 22-31 Des 2025
            if (y === 2026 && m === 0 && d <= 3) return true; // 1-3 Jan 2026
            return false;
        };

        // For July 2025, start from 14
        const firstActiveDay = (year === 2025 && month === 6) ? 14 : 1;
        const firstDay = new Date(year, month, firstActiveDay);
        const lastDay = new Date(year, month + 1, 0);

        // Helper: Calculate calendar week number of month (Monday-based)
        // For Juli 2025: 1 Juli = Selasa
        // Week 1: 1-6 (Sel-Min), Week 2: 7-13 (Sen-Min), Week 3: 14-20 (Sen-Min), etc.
        const getWeekOfMonth = (date: Date): number => {
            const firstOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
            const firstDayOfWeek = firstOfMonth.getDay(); // 0=Min, 1=Sen, 2=Sel...

            // Find the first Monday of the month
            let firstMonday: number;
            if (firstDayOfWeek === 0) { // Sunday
                firstMonday = 2; // Monday is day 2
            } else if (firstDayOfWeek === 1) { // Monday
                firstMonday = 1;
            } else {
                firstMonday = 1 + (8 - firstDayOfWeek); // Next Monday
            }

            const d = date.getDate();

            // If before first Monday, it's week 1
            if (d < firstMonday) return 1;

            // Calculate which week: (dayOfMonth - firstMonday) / 7 + 2
            return Math.floor((d - firstMonday) / 7) + 2;
        };

        // Get unique weeks (by week number in month - using calendar week)
        const weeks: { weekNum: number; startDate: Date; endDate: Date }[] = [];
        let currentWeekStart = new Date(firstDay);

        while (currentWeekStart <= lastDay) {
            // Skip if in libur semester
            if (isLiburSemester(currentWeekStart)) {
                currentWeekStart.setDate(currentWeekStart.getDate() + 1);
                continue;
            }

            // Calculate calendar week number
            const calendarWeekNum = getWeekOfMonth(currentWeekStart);

            // Find end of week (Saturday) or end of month
            const weekEnd = new Date(currentWeekStart);
            while (weekEnd.getDay() !== 6 && weekEnd < lastDay && !isLiburSemester(weekEnd)) {
                weekEnd.setDate(weekEnd.getDate() + 1);
            }
            if (weekEnd > lastDay) weekEnd.setTime(lastDay.getTime());

            // Only add if week has at least 1 active day
            if (!isLiburKenaikanKelas(currentWeekStart) && !isLiburSemester(currentWeekStart)) {
                weeks.push({ weekNum: calendarWeekNum, startDate: new Date(currentWeekStart), endDate: new Date(weekEnd) });
            }

            // Move to next Monday
            currentWeekStart = new Date(weekEnd);
            currentWeekStart.setDate(currentWeekStart.getDate() + 1);
            while (currentWeekStart.getDay() !== 1 && currentWeekStart <= lastDay) {
                currentWeekStart.setDate(currentWeekStart.getDate() + 1);
            }
        }

        // Get unique subjects from jadwal (excluding non-learning items)
        const excludedItems = ['Upacara', 'Istirahat', 'Kokurikuler'];
        const uniqueMapel = Array.from(new Set(
            jadwal
                .filter(j => !excludedItems.includes(j.mataPelajaran) && j.mataPelajaran)
                .map(j => j.mataPelajaran)
        ));

        // Debug: show week numbers
        const weekDebug = weeks.map(w => `Minggu ${w.weekNum}: ${w.startDate.getDate()}-${w.endDate.getDate()}`).join(', ');
        console.log('Generated weeks:', weeks);

        const confirmGenerate = confirm(
            `Generate jurnal kemajuan MINGGUAN untuk ${currentLabel}?\n\n` +
            `• ${weeks.length} minggu x ${uniqueMapel.length} mapel = ${weeks.length * uniqueMapel.length} entri\n` +
            `• Format: 1 entry per minggu per mata pelajaran\n` +
            `• Minggu: ${weekDebug}\n\n` +
            `Data yang sudah ada akan diganti.`
        );

        if (!confirmGenerate) return;

        const newEntries: JurnalKemajuanEntry[] = [];

        weeks.forEach(week => {
            const weekRange = `${week.startDate.getDate()}-${week.endDate.getDate()} ${NAMA_BULAN[month]}`;
            const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-W${week.weekNum}`;

            uniqueMapel.forEach(mapel => {
                // Count total JP for this subject in a week
                const weeklyJP = jadwal.filter(j => j.mataPelajaran === mapel).length;

                newEntries.push({
                    id: generateId(),
                    tanggal: dateKey,
                    hari: `Minggu ke-${week.weekNum}`,
                    jamKe: `${weeklyJP} JP`,
                    mataPelajaran: mapel,
                    materiPokok: '',
                    tujuanPembelajaran: '',
                    kegiatanPembelajaran: '',
                    hasilEvaluasi: '',
                    refleksiGuru: ''
                });
            });
        });

        setJurnalData(prev => ({ ...prev, [monthKey]: newEntries }));
        setTimeout(() => saveJurnal(), 500);
        alert(`Jurnal Kemajuan Mingguan ${currentLabel} berhasil digenerate!\n\n${weeks.length} minggu x ${uniqueMapel.length} mapel = ${newEntries.length} entri`);
    };

    const generateWithAI = async () => {
        const apiKey = getApiKey();
        if (!apiKey) {
            alert('API Key belum diatur!\n\nSilakan masukkan API Key Longcat.chat di halaman Identitas terlebih dahulu.');
            return;
        }

        if (currentEntries.length === 0) {
            alert('Tidak ada jurnal untuk bulan ini.\n\nGenerate jurnal dari jadwal terlebih dahulu.');
            return;
        }

        const confirmGenerate = confirm(
            `Generate konten AI untuk ${currentEntries.length} entri?\n\n` +
            `Proses batch: ~${Math.ceil(currentEntries.length / 5)} request.\n` +
            `Konten yang sudah ada akan diganti.`
        );

        if (!confirmGenerate) return;

        setIsGeneratingAI(true);
        const BATCH_SIZE = 5;
        const totalBatches = Math.ceil(currentEntries.length / BATCH_SIZE);
        setAiProgress({ current: 0, total: totalBatches });

        try {
            const updatedEntries = [...currentEntries];
            const { batchGenerateJurnalMultiple } = await import('@/lib/api-config');

            for (let batchIdx = 0; batchIdx < totalBatches; batchIdx++) {
                setAiProgress({ current: batchIdx + 1, total: totalBatches });

                const startIdx = batchIdx * BATCH_SIZE;
                const batchEntries = currentEntries.slice(startIdx, startIdx + BATCH_SIZE).map(e => ({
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

                console.log(`Batch ${batchIdx + 1}: ${results.size}/${batchEntries.length} results`);

                // If batch returned results, use them
                if (results.size > 0) {
                    results.forEach((result, id) => {
                        const idx = updatedEntries.findIndex(e => e.id === id);
                        if (idx !== -1 && result) {
                            updatedEntries[idx] = {
                                ...updatedEntries[idx],
                                tujuanPembelajaran: result.tujuanPembelajaran || 'Peserta didik mampu memahami materi pembelajaran',
                                kegiatanPembelajaran: result.kegiatanPembelajaran || 'Pembukaan, inti pembelajaran, dan penutup',
                                materiPokok: result.materiPokok || updatedEntries[idx].mataPelajaran,
                                hasilEvaluasi: 'Siswa mampu mencapai tujuan pembelajaran dengan baik',
                                refleksiGuru: 'Pembelajaran berjalan lancar, perlu pengulangan materi untuk beberapa siswa'
                            };
                        }
                    });
                }

                // Fill any missing entries with default values
                batchEntries.forEach(be => {
                    const idx = updatedEntries.findIndex(e => e.id === be.id);
                    if (idx !== -1 && !updatedEntries[idx].materiPokok) {
                        updatedEntries[idx] = {
                            ...updatedEntries[idx],
                            tujuanPembelajaran: `Memahami konsep dasar ${be.mataPelajaran}`,
                            kegiatanPembelajaran: 'Pembukaan dengan apersepsi, inti dengan diskusi dan praktik, penutup dengan refleksi',
                            materiPokok: be.mataPelajaran,
                            hasilEvaluasi: 'Siswa mampu mencapai tujuan pembelajaran dengan baik',
                            refleksiGuru: 'Pembelajaran berjalan lancar'
                        };
                    }
                });

                if (batchIdx < totalBatches - 1) {
                    await new Promise(resolve => setTimeout(resolve, 500));
                }
            }

            setJurnalData(prev => ({ ...prev, [monthKey]: updatedEntries }));
            setTimeout(() => saveJurnal(), 500);
            alert(`Berhasil generate konten AI untuk ${currentEntries.length} entri!`);
        } catch (error) {
            console.error('AI Generation Error:', error);
            alert('Terjadi kesalahan saat generate konten AI.');
        } finally {
            setIsGeneratingAI(false);
            setAiProgress({ current: 0, total: 0 });
        }
    };

    const saveJurnal = () => {
        try {
            const data = { jurnal: jurnalData, savedAt: new Date().toISOString() };
            localStorage.setItem(JURNAL_KEMAJUAN_STORAGE_KEY, JSON.stringify(data));
            setLastSaved(data.savedAt);
        } catch (error) {
            console.error('Error saving jurnal:', error);
        }
    };

    // Professional Print Function using window.open()
    const handlePrint = () => {
        const tableRows = currentEntries.map((entry, idx) => `
            <tr>
                <td style="text-align:center;">${idx + 1}</td>
                <td>${entry.hari}</td>
                <td style="text-align:center;">${entry.jamKe}</td>
                <td>${entry.mataPelajaran}</td>
                <td>${entry.materiPokok}</td>
                <td>${entry.tujuanPembelajaran}</td>
                <td>${entry.kegiatanPembelajaran}</td>
                <td>${entry.hasilEvaluasi}</td>
                <td>${entry.refleksiGuru}</td>
            </tr>
        `).join('');

        const lastDayOfMonth = new Date(currentMonth.year, currentMonth.month + 1, 0).getDate();

        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Jurnal Kemajuan - ${currentLabel}</title>
    <style>
        @page { size: 330mm 215mm; margin: 10mm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; font-size: 9pt; line-height: 1.3; color: #000; }
        .header { text-align: center; margin-bottom: 10pt; }
        .header h1 { font-size: 14pt; font-weight: bold; margin-bottom: 2pt; text-decoration: underline; }
        .header p { font-size: 10pt; }
        .identitas { margin-bottom: 8pt; }
        .identitas table { width: auto; }
        .identitas td { padding: 2pt 4pt; vertical-align: top; }
        .data-table { width: 100%; border-collapse: collapse; font-size: 7pt; table-layout: fixed; }
        .data-table th, .data-table td { border: 0.5pt solid #333; padding: 3pt; vertical-align: top; word-wrap: break-word; }
        .data-table th { background: #e0e0e0; font-weight: bold; text-align: center; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .data-table thead { display: table-header-group; }
        .data-table tr { page-break-inside: avoid; }
        .signature { display: flex; justify-content: space-between; margin-top: 15pt; page-break-inside: avoid; }
        .signature .left, .signature .right { width: 45%; }
        .signature .right { text-align: right; }
        .signature p { margin: 0 0 2pt 0; line-height: 1.4; }
        .signature .space { height: 50pt; }
    </style>
</head>
<body>
    <div class="header">
        <h1>JURNAL KEMAJUAN MENGAJAR</h1>
        <p>KURIKULUM MERDEKA - ${currentLabel.toUpperCase()}</p>
    </div>
    <div class="identitas">
        <table>
            <tr><td><strong>Nama Sekolah</strong></td><td>:</td><td>${identitas.namaSekolah || '-'}</td><td style="width:30pt"></td><td><strong>Semester</strong></td><td>:</td><td>${identitas.semester}</td></tr>
            <tr><td><strong>Kelas/Fase</strong></td><td>:</td><td>${identitas.kelas || '-'} / Fase ${identitas.fase}</td><td></td><td><strong>Tahun Ajaran</strong></td><td>:</td><td>${identitas.tahunAjaran}</td></tr>
            <tr><td><strong>Guru Kelas</strong></td><td>:</td><td>${identitas.namaGuru || '-'}</td><td></td><td><strong>Bulan</strong></td><td>:</td><td>${currentLabel}</td></tr>
        </table>
    </div>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width:20pt">No</th>
                <th style="width:55pt">Minggu</th>
                <th style="width:25pt">JP</th>
                <th style="width:60pt">Mapel</th>
                <th style="width:90pt">Materi</th>
                <th style="width:100pt">Tujuan Pembelajaran</th>
                <th style="width:90pt">Kegiatan</th>
                <th style="width:80pt">Evaluasi</th>
                <th style="width:80pt">Refleksi</th>
            </tr>
        </thead>
        <tbody>
            ${tableRows || '<tr><td colspan="9" style="text-align:center;">Belum ada data</td></tr>'}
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

        const printWindow = window.open('', '_blank', 'width=1200,height=800');
        if (printWindow) {
            printWindow.document.write(printHTML);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => printWindow.print(), 500);
        }
    };

    const handleChange = (entryId: string, field: keyof JurnalKemajuanEntry, value: string) => {
        setJurnalData(prev => ({
            ...prev,
            [monthKey]: (prev[monthKey] || []).map(entry => {
                if (entry.id !== entryId) return entry;

                const updates: Partial<JurnalKemajuanEntry> = { [field]: value };

                // If editing 'hari' field (Minggu ke-X), also update tanggal (W/07) automatically
                if (field === 'hari') {
                    const weekMatch = value.match(/\d+/);
                    if (weekMatch) {
                        const weekNum = weekMatch[0];
                        const monthNum = entry.tanggal.split('-')[1] || String(currentMonth.month + 1).padStart(2, '0');
                        updates.tanggal = `${currentMonth.year}-${monthNum}-W${weekNum}`;
                    }
                }

                return { ...entry, ...updates };
            })
        }));
    };

    const deleteEntry = (entryId: string) => {
        if (confirm('Hapus entri ini?')) {
            setJurnalData(prev => ({
                ...prev,
                [monthKey]: (prev[monthKey] || []).filter(e => e.id !== entryId)
            }));
        }
    };

    const clearAll = () => {
        if (confirm('Hapus SEMUA data jurnal kemajuan bulan ini?')) {
            setJurnalData(prev => ({ ...prev, [monthKey]: [] }));
            saveJurnal();
        }
    };

    const formatTanggalDisplay = (dateStr: string) => {
        const [year, month, day] = dateStr.split('-').map(Number);
        return `${day} ${NAMA_BULAN[month - 1]} ${year}`;
    };

    const formatLastSaved = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleString('id-ID', {
            day: 'numeric', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    // Auto-save
    useEffect(() => {
        if (isLoaded && Object.keys(jurnalData).length > 0) {
            const timeout = setTimeout(() => saveJurnal(), 2000);
            return () => clearTimeout(timeout);
        }
    }, [jurnalData, isLoaded]);

    return (
        <div className="page-container">
            {/* Print Header */}
            <div className="print-header">
                <h2>JURNAL KEMAJUAN MENGAJAR</h2>
                <p>KURIKULUM MERDEKA - {currentLabel.toUpperCase()}</p>
            </div>

            {/* Print Identitas */}
            <div className="print-identitas">
                <table>
                    <tbody>
                        <tr>
                            <td><strong>Nama Sekolah</strong></td>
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
                            <td><strong>NIP</strong></td>
                            <td>:</td>
                            <td>{identitas.nipGuru || '-'}</td>
                        </tr>
                        <tr>
                            <td><strong>Bulan</strong></td>
                            <td>:</td>
                            <td colSpan={5}>{currentLabel}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Page Header */}
            <div className="page-header no-print">
                <h1>Jurnal Kemajuan Mengajar</h1>
                <p>Catatan evaluasi dan refleksi pembelajaran</p>
            </div>

            {/* Month Navigation */}
            <div className="card no-print">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <button
                        className="btn btn-secondary"
                        onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                        disabled={currentIndex === 0}
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <div style={{ textAlign: 'center' }}>
                        <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{currentLabel}</h2>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--muted)' }}>
                            {currentEntries.length} entri | {lastSaved && `Tersimpan: ${formatLastSaved(lastSaved)}`}
                        </p>
                    </div>
                    <button
                        className="btn btn-secondary"
                        onClick={() => setCurrentIndex(Math.min(availableMonths.length - 1, currentIndex + 1))}
                        disabled={currentIndex === availableMonths.length - 1}
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="btn-group no-print" style={{ marginTop: '1rem' }}>
                <button className="btn btn-secondary" onClick={handlePrint}>
                    <Printer size={20} />
                    Cetak
                </button>
                <button className="btn btn-success" onClick={generateFromJadwal}>
                    <Calendar size={20} />
                    Generate dari Jadwal
                </button>
                <button
                    className="btn btn-primary"
                    onClick={generateWithAI}
                    disabled={isGeneratingAI || currentEntries.length === 0}
                >
                    {isGeneratingAI ? (
                        <>
                            <Loader2 size={20} className="spin" />
                            Generating... ({aiProgress.current}/{aiProgress.total})
                        </>
                    ) : (
                        <>
                            <Wand2 size={20} />
                            Generate AI
                        </>
                    )}
                </button>
                <button className="btn btn-primary" onClick={saveJurnal}>
                    <Save size={20} />
                    Simpan
                </button>
                <button className="btn btn-warning" onClick={() => window.print()}>
                    <FileText size={20} />
                    Cetak
                </button>
                <button className="btn btn-danger" onClick={clearAll}>
                    <Trash2 size={20} />
                    Hapus Semua
                </button>
            </div>

            {/* Table */}
            <div className="card" style={{ marginTop: '1rem' }}>
                <div className="table-container" style={{ overflowX: 'auto' }}>
                    <table className="table jurnal-kemajuan-table">
                        <thead>
                            <tr>
                                <th style={{ width: '40px' }}>No</th>
                                <th style={{ width: '100px' }}>Minggu</th>
                                <th style={{ width: '50px' }}>JP/Minggu</th>
                                <th style={{ width: '120px' }}>Mapel</th>
                                <th>Materi Pokok</th>
                                <th>Tujuan Pembelajaran</th>
                                <th>Kegiatan</th>
                                <th>Hasil Evaluasi</th>
                                <th>Refleksi Guru</th>
                                <th className="no-print" style={{ width: '50px' }}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentEntries.length === 0 ? (
                                <tr>
                                    <td colSpan={10} style={{ textAlign: 'center', padding: '2rem' }}>
                                        Belum ada data. Klik "Generate dari Jadwal" untuk membuat entri.
                                    </td>
                                </tr>
                            ) : (
                                currentEntries.map((entry, idx) => (
                                    <tr key={entry.id}>
                                        <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                                        <td style={{ textAlign: 'center', fontSize: '0.75rem' }}>
                                            <input
                                                type="text"
                                                className="no-print"
                                                value={entry.hari}
                                                onChange={(e) => handleChange(entry.id, 'hari', e.target.value)}
                                                style={{ width: '80px', fontSize: '0.7rem', textAlign: 'center', padding: '2px' }}
                                            />
                                            <span className="print-only">{entry.hari}</span>
                                            <br />
                                            <span className="print-only">{formatTanggalDisplay(entry.tanggal)}</span>
                                            <span className="no-print" style={{ fontSize: '0.65rem', color: '#888' }}>{entry.tanggal.split('-')[2]}/{entry.tanggal.split('-')[1]}</span>
                                        </td>
                                        <td style={{ textAlign: 'center' }}>
                                            <input
                                                type="text"
                                                className="no-print"
                                                value={entry.jamKe}
                                                onChange={(e) => handleChange(entry.id, 'jamKe', e.target.value)}
                                                style={{ width: '40px', fontSize: '0.7rem', textAlign: 'center', padding: '2px' }}
                                            />
                                            <span className="print-only">{entry.jamKe}</span>
                                        </td>
                                        <td style={{ fontSize: '0.75rem' }}>
                                            <span className="print-only">{entry.mataPelajaran}</span>
                                            <span className="no-print">{entry.mataPelajaran}</span>
                                        </td>
                                        <td>
                                            <textarea
                                                className="no-print"
                                                value={entry.materiPokok}
                                                onChange={(e) => handleChange(entry.id, 'materiPokok', e.target.value)}
                                                rows={2}
                                                style={{ width: '100%', fontSize: '0.75rem' }}
                                            />
                                            <span className="print-only">{entry.materiPokok}</span>
                                        </td>
                                        <td>
                                            <textarea
                                                className="no-print"
                                                value={entry.tujuanPembelajaran}
                                                onChange={(e) => handleChange(entry.id, 'tujuanPembelajaran', e.target.value)}
                                                rows={2}
                                                style={{ width: '100%', fontSize: '0.75rem' }}
                                            />
                                            <span className="print-only">{entry.tujuanPembelajaran}</span>
                                        </td>
                                        <td>
                                            <textarea
                                                className="no-print"
                                                value={entry.kegiatanPembelajaran}
                                                onChange={(e) => handleChange(entry.id, 'kegiatanPembelajaran', e.target.value)}
                                                rows={2}
                                                style={{ width: '100%', fontSize: '0.75rem' }}
                                            />
                                            <span className="print-only">{entry.kegiatanPembelajaran}</span>
                                        </td>
                                        <td>
                                            <textarea
                                                className="no-print"
                                                value={entry.hasilEvaluasi}
                                                onChange={(e) => handleChange(entry.id, 'hasilEvaluasi', e.target.value)}
                                                rows={2}
                                                style={{ width: '100%', fontSize: '0.75rem' }}
                                            />
                                            <span className="print-only">{entry.hasilEvaluasi}</span>
                                        </td>
                                        <td>
                                            <textarea
                                                className="no-print"
                                                value={entry.refleksiGuru}
                                                onChange={(e) => handleChange(entry.id, 'refleksiGuru', e.target.value)}
                                                rows={2}
                                                style={{ width: '100%', fontSize: '0.75rem' }}
                                            />
                                            <span className="print-only">{entry.refleksiGuru}</span>
                                        </td>
                                        <td className="no-print" style={{ textAlign: 'center' }}>
                                            <button
                                                onClick={() => deleteEntry(entry.id)}
                                                style={{
                                                    background: 'transparent',
                                                    border: 'none',
                                                    color: 'var(--danger)',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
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
                    <p>{identitas.alamatSekolah || identitas.namaSekolah || '.....................'}, {new Date(currentMonth.year, currentMonth.month + 1, 0).getDate()} {NAMA_BULAN[currentMonth.month]} {currentMonth.year}</p>
                    <p>Guru Kelas,</p>
                    <div className="signature-space"></div>
                    <p><u>{identitas.namaGuru || '.....................'}</u></p>
                    <p>NIP. {identitas.nipGuru || '-'}</p>
                </div>
            </div>
        </div>
    );
}

export default function JurnalKemajuanPage() {
    return (
        <AppLayout>
            <JurnalKemajuanContent />
        </AppLayout>
    );
}
