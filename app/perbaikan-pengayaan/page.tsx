'use client';

import { useState, useEffect } from 'react';
import { Save, Printer, Plus, Trash2, Users, RefreshCw, Target, Award, Calendar, FileCheck, MessageSquare, BookOpen, Database } from 'lucide-react';
import { useNilai, DAFTAR_MAPEL } from '@/lib/NilaiContext';
import { PRESET_PERBAIKAN_PENGAYAAN, PRESET_PERBAIKAN_PENGAYAAN_BULANAN, DAFTAR_BULAN_SEMESTER_1 } from '@/lib/preset-data';
import { formatTanggal } from '@/lib/utils';
import AppLayout from '@/components/AppLayout';

interface ProgramEntry {
    id: string;
    jenis: 'remedial' | 'pengayaan';
    tujuanPembelajaran: string;
    bentukKegiatan: string;
    waktuPelaksanaan: string;
    siswa: string[];
    hasilPenilaian: string;
    catatan: string;
}

interface ProgramData {
    mataPelajaran: string;
    semester: string;
    tahunPelajaran: string;
    kkm: number;
    entries: ProgramEntry[];
}

const STORAGE_KEY = 'program-perbaikan-pengayaan';

const BENTUK_KEGIATAN_REMEDIAL = [
    'Pembelajaran ulang dengan metode berbeda',
    'Bimbingan perorangan',
    'Belajar kelompok',
    'Tutor sebaya',
    'Pemberian tugas tambahan',
    'Latihan soal bertahap'
];

const BENTUK_KEGIATAN_PENGAYAAN = [
    'Pendalaman materi',
    'Proyek mandiri',
    'Eksplorasi materi lanjutan',
    'Latihan soal tingkat tinggi',
    'Menjadi tutor sebaya',
    'Kegiatan pengembangan bakat'
];

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Styles
const styles = {
    statsCard: (gradient: string) => ({
        background: gradient,
        borderRadius: '16px',
        padding: '1.5rem',
        color: 'white',
        boxShadow: '0 10px 40px -10px rgba(0,0,0,0.3)',
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'default'
    }),
    glassCard: {
        background: 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(10px)',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.08)',
        padding: '1.5rem',
        marginBottom: '1.5rem'
    },
    sectionHeader: (color: string) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        marginBottom: '1rem',
        padding: '0.75rem 1rem',
        background: `linear-gradient(90deg, ${color}20 0%, transparent 100%)`,
        borderRadius: '12px',
        borderLeft: `4px solid ${color}`
    }),
    entryCard: (color: string) => ({
        background: 'rgba(0,0,0,0.2)',
        borderRadius: '12px',
        padding: '1.25rem',
        marginBottom: '1rem',
        border: `1px solid ${color}40`,
        transition: 'border-color 0.2s, box-shadow 0.2s'
    }),
    formGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1rem'
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '0.5rem'
    },
    label: {
        fontSize: '0.75rem',
        fontWeight: '600',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.5px',
        color: 'rgba(255,255,255,0.6)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
    },
    input: {
        width: '100%',
        padding: '0.75rem 1rem',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '8px',
        color: 'white',
        fontSize: '0.9rem',
        transition: 'border-color 0.2s, background 0.2s'
    },
    select: {
        width: '100%',
        padding: '0.75rem 1rem',
        background: '#1a1a2e',
        border: '1px solid rgba(255,255,255,0.2)',
        borderRadius: '8px',
        color: 'white',
        fontSize: '0.9rem',
        cursor: 'pointer'
    },
    textarea: {
        width: '100%',
        padding: '0.75rem 1rem',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '8px',
        color: 'white',
        fontSize: '0.9rem',
        resize: 'vertical' as const,
        minHeight: '80px'
    },
    badge: (color: string) => ({
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.25rem',
        padding: '0.25rem 0.75rem',
        background: `${color}20`,
        color: color,
        borderRadius: '20px',
        fontSize: '0.75rem',
        fontWeight: '600'
    }),
    emptyState: {
        textAlign: 'center' as const,
        padding: '3rem',
        color: 'rgba(255,255,255,0.4)'
    }
};

function PerbaikanPengayaanContent() {
    const { identitas, siswaList } = useNilai();
    const [data, setData] = useState<ProgramData>({
        mataPelajaran: '',
        semester: 'Ganjil',
        tahunPelajaran: '2025/2026',
        kkm: 70,
        entries: []
    });
    const [lastSaved, setLastSaved] = useState<string>('');
    const [isLoaded, setIsLoaded] = useState(false);
    const [showSiswaModal, setShowSiswaModal] = useState(false);
    const [selectedEntryId, setSelectedEntryId] = useState<string>('');
    const [selectedBulan, setSelectedBulan] = useState<string>('');

    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setData(parsed.data || parsed);
                setLastSaved(parsed.savedAt || '');
            } catch (e) {
                console.error('Error loading data:', e);
            }
        }
        setIsLoaded(true);
    }, []);

    const saveData = () => {
        const savePayload = { data, savedAt: new Date().toISOString() };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(savePayload));
        setLastSaved(savePayload.savedAt);
        alert('Data berhasil disimpan!');
    };

    const addEntry = (jenis: 'remedial' | 'pengayaan') => {
        const newEntry: ProgramEntry = {
            id: generateId(),
            jenis,
            tujuanPembelajaran: '',
            bentukKegiatan: jenis === 'remedial' ? BENTUK_KEGIATAN_REMEDIAL[0] : BENTUK_KEGIATAN_PENGAYAAN[0],
            waktuPelaksanaan: '',
            siswa: [],
            hasilPenilaian: '',
            catatan: ''
        };
        setData(prev => ({ ...prev, entries: [...prev.entries, newEntry] }));
    };

    const updateEntry = (id: string, field: keyof ProgramEntry, value: string | string[]) => {
        setData(prev => ({
            ...prev,
            entries: prev.entries.map(e => e.id === id ? { ...e, [field]: value } : e)
        }));
    };

    const deleteEntry = (id: string) => {
        if (confirm('Hapus entri ini?')) {
            setData(prev => ({ ...prev, entries: prev.entries.filter(e => e.id !== id) }));
        }
    };

    const openSiswaModal = (entryId: string) => {
        setSelectedEntryId(entryId);
        setShowSiswaModal(true);
    };

    const toggleSiswa = (nama: string) => {
        setData(prev => ({
            ...prev,
            entries: prev.entries.map(e => {
                if (e.id !== selectedEntryId) return e;
                const siswa = e.siswa.includes(nama) ? e.siswa.filter(s => s !== nama) : [...e.siswa, nama];
                return { ...e, siswa };
            })
        }));
    };

    const getSelectedEntry = () => data.entries.find(e => e.id === selectedEntryId);
    const remedialEntries = data.entries.filter(e => e.jenis === 'remedial');
    const pengayaanEntries = data.entries.filter(e => e.jenis === 'pengayaan');

    // Load Preset Function
    const loadPreset = () => {
        if (!data.mataPelajaran) {
            alert('Pilih Mata Pelajaran terlebih dahulu!');
            return;
        }

        const preset = PRESET_PERBAIKAN_PENGAYAAN[data.mataPelajaran];
        if (!preset) {
            alert(`Preset untuk ${data.mataPelajaran} tidak tersedia.`);
            return;
        }

        // Confirm before loading
        if (data.entries.length > 0) {
            const confirm = window.confirm('Data yang ada akan diganti dengan preset. Lanjutkan?');
            if (!confirm) return;
        }

        // Generate entries from preset
        const newEntries: ProgramEntry[] = preset.entries.map((entry, idx) => ({
            id: `preset-${Date.now()}-${idx}`,
            jenis: entry.jenis,
            tujuanPembelajaran: entry.tujuanPembelajaran,
            bentukKegiatan: entry.bentukKegiatan,
            waktuPelaksanaan: entry.waktuPelaksanaan,
            siswa: entry.siswa,
            hasilPenilaian: entry.hasilPenilaian,
            catatan: entry.catatan
        }));

        setData(prev => ({
            ...prev,
            entries: newEntries
        }));

        alert(`✅ Berhasil memuat ${newEntries.length} program untuk ${data.mataPelajaran}!\n\nRemedial: ${newEntries.filter(e => e.jenis === 'remedial').length} program\nPengayaan: ${newEntries.filter(e => e.jenis === 'pengayaan').length} program`);
    };

    // Load Preset Bulanan Function
    const loadPresetBulanan = () => {
        if (!selectedBulan) {
            alert('Pilih Bulan terlebih dahulu!');
            return;
        }

        const preset = PRESET_PERBAIKAN_PENGAYAAN_BULANAN[selectedBulan];
        if (!preset) {
            alert(`Preset untuk ${selectedBulan} tidak tersedia.`);
            return;
        }

        // Confirm before loading
        if (data.entries.length > 0) {
            const confirm = window.confirm('Data yang ada akan diganti dengan preset bulanan. Lanjutkan?');
            if (!confirm) return;
        }

        // Generate entries from preset (includes mapel info)
        const newEntries: ProgramEntry[] = preset.entries.map((entry, idx) => ({
            id: `bulan-${Date.now()}-${idx}`,
            jenis: entry.jenis,
            tujuanPembelajaran: `[${entry.mapel}] ${entry.tujuanPembelajaran}`,
            bentukKegiatan: entry.bentukKegiatan,
            waktuPelaksanaan: entry.waktuPelaksanaan,
            siswa: entry.siswa,
            hasilPenilaian: entry.hasilPenilaian,
            catatan: entry.catatan
        }));

        setData(prev => ({
            ...prev,
            mataPelajaran: `Semua Mapel - ${selectedBulan}`,
            entries: newEntries
        }));

        const remedialCount = newEntries.filter(e => e.jenis === 'remedial').length;
        const pengayaanCount = newEntries.filter(e => e.jenis === 'pengayaan').length;
        alert(`✅ Berhasil memuat ${newEntries.length} program untuk ${selectedBulan}!\n\nRemedial: ${remedialCount} program\nPengayaan: ${pengayaanCount} program`);
    };

    if (!isLoaded) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Memuat...</div>;
    }

    // Print Cover Function - Professional Landscape Cover (White Background)
    const handlePrintCover = () => {
        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Cover Program Perbaikan dan Pengayaan</title>
    <style>
        @page { size: F4 landscape; margin: 0; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Times New Roman', serif; 
            background: #ffffff;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .cover {
            width: 100%;
            height: 100vh;
            padding: 40pt;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            position: relative;
            overflow: hidden;
        }
        .border-frame {
            position: absolute;
            top: 15pt;
            left: 15pt;
            right: 15pt;
            bottom: 15pt;
            border: 4pt double #1e3a5f;
            border-radius: 0;
        }
        .inner-frame {
            position: absolute;
            top: 25pt;
            left: 25pt;
            right: 25pt;
            bottom: 25pt;
            border: 1pt solid #1e3a5f;
        }
        .logo-container {
            margin-bottom: 20pt;
            z-index: 1;
        }
        .logo-container img {
            width: 80pt;
            height: auto;
        }
        .title-section {
            text-align: center;
            z-index: 1;
            margin-bottom: 25pt;
        }
        .main-title {
            font-size: 32pt;
            font-weight: bold;
            color: #1e3a5f;
            text-transform: uppercase;
            letter-spacing: 3pt;
            margin-bottom: 10pt;
        }
        .sub-title {
            font-size: 26pt;
            font-weight: bold;
            color: #000000;
            text-transform: uppercase;
            letter-spacing: 2pt;
        }
        .info-section {
            text-align: center;
            z-index: 1;
            margin-top: 15pt;
            color: #333333;
        }
        .info-row {
            font-size: 14pt;
            margin: 6pt 0;
        }
        .school-name {
            font-size: 18pt;
            font-weight: bold;
            color: #1e3a5f;
            margin-top: 35pt;
            text-transform: uppercase;
            letter-spacing: 1pt;
        }
        .school-address {
            font-size: 12pt;
            color: #444444;
            margin-top: 6pt;
        }
        .year-section {
            position: absolute;
            bottom: 45pt;
            font-size: 16pt;
            color: #1e3a5f;
            letter-spacing: 2pt;
            font-weight: bold;
        }
        .decorative-line {
            width: 180pt;
            height: 3pt;
            background: #1e3a5f;
            margin: 12pt 0;
        }
    </style>
</head>
<body>
    <div class="cover">
        <div class="border-frame"></div>
        <div class="inner-frame"></div>
        
        <div class="logo-container">
            <img src="https://upload.wikimedia.org/wikipedia/commons/b/be/Lambang_Kabupaten_Purworejo.png" 
                 alt="Logo" onerror="this.style.display='none'" />
        </div>
        
        <div class="title-section">
            <div class="main-title">Program</div>
            <div class="sub-title">Perbaikan dan Pengayaan</div>
        </div>
        
        <div class="decorative-line"></div>
        
        <div class="info-section">
            <div class="info-row">Mata Pelajaran: <strong>Semua Mata Pelajaran</strong></div>
            <div class="info-row">Kelas: <strong>${identitas.kelas || '........'}</strong></div>
            <div class="info-row">Semester: <strong>${identitas.semester || '1'}</strong> &nbsp;|&nbsp; Tahun Pelajaran: <strong>${identitas.tahunAjaran || '2025/2026'}</strong></div>
        </div>
        
        <div class="school-name">${identitas.namaSekolah || 'SD Negeri ..................'}</div>
        <div class="school-address">${identitas.alamatSekolah || 'Alamat Sekolah'}</div>
        
        <div class="year-section">TAHUN 2025</div>
    </div>
</body>
</html>`;

        const printWindow = window.open('', '_blank', 'width=900,height=600');
        if (printWindow) {
            printWindow.document.write(printHTML);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => printWindow.print(), 500);
        }
    };

    // Print Empty Form Function for manual writing
    const handlePrintEmpty = () => {
        const emptyRows = Array(5).fill(0).map((_, idx) => `
            <tr>
                <td style="text-align:center; vertical-align:middle;">${idx + 1}</td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
            </tr>
        `).join('');

        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Form Perbaikan dan Pengayaan (Kosong)</title>
    <style>
        @page { size: 330mm 216mm landscape; margin: 8mm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Times New Roman', serif; font-size: 10pt; line-height: 1.3; color: #000; }
        .header { text-align: center; margin-bottom: 8pt; border-bottom: 2pt solid #000; padding-bottom: 6pt; }
        .header h1 { font-size: 13pt; font-weight: bold; margin-bottom: 3pt; text-transform: uppercase; }
        .header p { font-size: 10pt; margin: 2pt 0; }
        .section-title { font-size: 11pt; font-weight: bold; margin: 8pt 0 4pt 0; }
        .data-table { width: 100%; border-collapse: collapse; font-size: 9pt; margin-bottom: 8pt; }
        .data-table th, .data-table td { border: 1pt solid #000; padding: 5pt 8pt; vertical-align: top; text-align: left; }
        .data-table th { background: #f0f0f0; font-weight: bold; text-align: center; font-size: 9pt; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .data-table td:first-child { text-align: center; vertical-align: middle; }
        .data-table td { height: 32pt; } /* Tinggi baris untuk tulis tangan */
        .signature { display: flex; justify-content: space-between; margin-top: 12pt; }
        .signature .left, .signature .right { width: 45%; text-align: center; }
        .signature p { margin: 2pt 0; font-size: 10pt; }
        .signature .space { height: 40pt; }
    </style>
</head>
<body>
    <div class="header">
        <h1>PROGRAM PERBAIKAN DAN PENGAYAAN</h1>
        <p><strong>${identitas.namaSekolah || '................................................................'}</strong></p>
        <p>Tahun Pelajaran ${identitas.tahunAjaran || '........................'} - Semester ${identitas.semester || '........'}</p>
        <p>Mata Pelajaran: ................................ | Kelas: ${identitas.kelas || '............'} | KKTP/Interval: ${identitas.kktp || '........'}</p>
    </div>
    
    <p class="section-title">A. PROGRAM REMEDIAL (PERBAIKAN)</p>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width:22pt">No</th>
                <th>Tujuan Pembelajaran yang Belum Tercapai</th>
                <th style="width:120pt">Bentuk Kegiatan</th>
                <th style="width:85pt">Waktu Pelaksanaan</th>
                <th style="width:100pt">Peserta Didik</th>
                <th style="width:65pt">Hasil Penilaian</th>
                <th style="width:95pt">Catatan/Tindak Lanjut</th>
            </tr>
        </thead>
        <tbody>${emptyRows}</tbody>
    </table>
    
    <p class="section-title">B. PROGRAM PENGAYAAN</p>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width:22pt">No</th>
                <th>Tujuan Pembelajaran yang Dikembangkan</th>
                <th style="width:120pt">Bentuk Kegiatan</th>
                <th style="width:85pt">Waktu Pelaksanaan</th>
                <th style="width:100pt">Peserta Didik</th>
                <th style="width:65pt">Hasil Kegiatan</th>
                <th style="width:95pt">Catatan/Tindak Lanjut</th>
            </tr>
        </thead>
        <tbody>${emptyRows}</tbody>
    </table>
    
    <div class="signature">
        <div class="left">
            <p>Mengetahui,</p>
            <p>Kepala Sekolah</p>
            <div class="space"></div>
            <p><u>${identitas.namaKepsek || '________________________'}</u></p>
            <p>NIP. ${identitas.nipKepsek || ''}</p>
        </div>
        <div class="right">
            <p>${identitas.alamatSekolah || '.....................'}, ${formatTanggal(identitas.tanggal)}</p>
            <p>Guru Kelas,</p>
            <div class="space"></div>
            <p><u>${identitas.namaGuru || '.....................'}</u></p>
            <p>NIP. ${identitas.nipGuru || ''}</p>
        </div>
    </div>
</body>
</html>`;

        const printWindow = window.open('', '_blank', 'width=900,height=800');
        if (printWindow) {
            printWindow.document.write(printHTML);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => printWindow.print(), 500);
        }
    };

    // Professional Print Function using window.open()
    const handlePrint = () => {
        // Generate empty rows for manual fill if no data
        const emptyRemedialRows = Array(5).fill(0).map((_, idx) => `
            <tr>
                <td style="text-align:center;">${idx + 1}</td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
            </tr>
        `).join('');

        const emptyPengayaanRows = Array(5).fill(0).map((_, idx) => `
            <tr>
                <td style="text-align:center;">${idx + 1}</td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
            </tr>
        `).join('');

        const remedialRows = remedialEntries.length > 0
            ? remedialEntries.map((entry, idx) => `
                <tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    <td>${entry.tujuanPembelajaran || ''}</td>
                    <td>${entry.bentukKegiatan || ''}</td>
                    <td>${entry.waktuPelaksanaan || ''}</td>
                    <td>${entry.siswa.length > 0 ? entry.siswa.join(', ') : ''}</td>
                    <td>${entry.hasilPenilaian || ''}</td>
                    <td>${entry.catatan || ''}</td>
                </tr>
            `).join('')
            : emptyRemedialRows;

        const pengayaanRows = pengayaanEntries.length > 0
            ? pengayaanEntries.map((entry, idx) => `
                <tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    <td>${entry.tujuanPembelajaran || ''}</td>
                    <td>${entry.bentukKegiatan || ''}</td>
                    <td>${entry.waktuPelaksanaan || ''}</td>
                    <td>${entry.siswa.length > 0 ? entry.siswa.join(', ') : ''}</td>
                    <td>${entry.hasilPenilaian || ''}</td>
                    <td>${entry.catatan || ''}</td>
                </tr>
            `).join('')
            : emptyPengayaanRows;

        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Program Perbaikan dan Pengayaan</title>
    <style>
        @page { size: F4 landscape; margin: 8mm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Times New Roman', serif; font-size: 9pt; line-height: 1.2; color: #000; }
        .header { text-align: center; margin-bottom: 8pt; border-bottom: 1.5pt solid #000; padding-bottom: 6pt; }
        .header h1 { font-size: 12pt; font-weight: bold; margin-bottom: 3pt; text-transform: uppercase; }
        .header p { font-size: 9pt; margin: 1pt 0; }
        .section-title { font-size: 10pt; font-weight: bold; margin: 8pt 0 4pt 0; }
        .data-table { width: 100%; border-collapse: collapse; font-size: 8pt; margin-bottom: 8pt; }
        .data-table th, .data-table td { border: 0.5pt solid #000; padding: 3pt 4pt; vertical-align: top; text-align: left; }
        .data-table th { background: #e0e0e0; font-weight: bold; text-align: center; font-size: 8pt; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .data-table td:first-child { text-align: center; width: 20pt; }
        .data-table td { height: 22pt; }
        .signature { display: flex; justify-content: space-between; margin-top: 12pt; }
        .signature .left, .signature .right { width: 45%; text-align: center; }
        .signature p { margin: 2pt 0; font-size: 9pt; }
        .signature .space { height: 40pt; }
    </style>
</head>
<body>
    <div class="header">
        <h1>PROGRAM PERBAIKAN DAN PENGAYAAN</h1>
        <p><strong>${identitas.namaSekolah || 'SD ...'}</strong></p>
        <p>Tahun Pelajaran ${data.tahunPelajaran} - Semester ${data.semester}</p>
        <p>Mata Pelajaran: ${data.mataPelajaran || ''} | Kelas: ${identitas.kelas || ''} | KKM/KKTP: ${data.kkm}</p>
    </div>
    
    <p class="section-title">A. PROGRAM REMEDIAL (PERBAIKAN)</p>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width:20pt">No</th>
                <th>Tujuan Pembelajaran yang Belum Tercapai</th>
                <th style="width:85pt">Bentuk Kegiatan</th>
                <th style="width:75pt">Waktu Pelaksanaan</th>
                <th style="width:80pt">Peserta Didik</th>
                <th style="width:55pt">Hasil Penilaian</th>
                <th style="width:70pt">Catatan/Tindak Lanjut</th>
            </tr>
        </thead>
        <tbody>${remedialRows}</tbody>
    </table>
    
    <p class="section-title">B. PROGRAM PENGAYAAN</p>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width:20pt">No</th>
                <th>Tujuan Pembelajaran yang Dikembangkan</th>
                <th style="width:85pt">Bentuk Kegiatan</th>
                <th style="width:75pt">Waktu Pelaksanaan</th>
                <th style="width:80pt">Peserta Didik</th>
                <th style="width:55pt">Hasil Kegiatan</th>
                <th style="width:70pt">Catatan/Tindak Lanjut</th>
            </tr>
        </thead>
        <tbody>${pengayaanRows}</tbody>
    </table>
    
    <div class="signature">
        <div class="left">
            <p>Mengetahui,</p>
            <p>Kepala Sekolah</p>
            <div class="space"></div>
            <p><u>${identitas.namaKepsek || '________________________'}</u></p>
            <p>NIP. ${identitas.nipKepsek || ''}</p>
        </div>
        <div class="right">
            <p>${identitas.alamatSekolah || '.....................'}, ${formatTanggal(identitas.tanggal)}</p>
            <p>Guru Kelas,</p>
            <div class="space"></div>
            <p><u>${identitas.namaGuru || '.....................'}</u></p>
            <p>NIP. ${identitas.nipGuru || ''}</p>
        </div>
    </div>
</body>
</html>`;

        const printWindow = window.open('', '_blank', 'width=900,height=800');
        if (printWindow) {
            printWindow.document.write(printHTML);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => printWindow.print(), 500);
        }
    };

    // Print Styles Component
    const PrintStyles = () => (
        <style jsx global>{`
            @media print {
                @page {
                    size: A4;
                    margin: 15mm;
                }
                
                body {
                    background: white !important;
                    color: black !important;
                    font-family: 'Times New Roman', serif !important;
                    font-size: 11pt !important;
                    line-height: 1.4 !important;
                }
                
                .sidebar, .no-print, .page-header, button, .button-group {
                    display: none !important;
                }
                
                .print-only {
                    display: block !important;
                }
                
                .print-section {
                    page-break-inside: avoid;
                    margin-bottom: 15pt;
                }
                
                .print-header {
                    text-align: center;
                    margin-bottom: 20pt;
                    border-bottom: 2px solid black;
                    padding-bottom: 10pt;
                }
                
                .print-header h2 {
                    font-size: 14pt;
                    font-weight: bold;
                    margin: 0 0 5pt 0;
                }
                
                .print-header p {
                    font-size: 11pt;
                    margin: 2pt 0;
                }
                
                .print-title {
                    font-size: 12pt;
                    font-weight: bold;
                    margin: 15pt 0 8pt 0;
                    padding: 4pt 8pt;
                    background: #f0f0f0;
                    border-left: 3pt solid #333;
                }
                
                .print-table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 10pt;
                    margin-bottom: 15pt;
                }
                
                .print-table th,
                .print-table td {
                    border: 1pt solid black;
                    padding: 5pt 8pt;
                    vertical-align: top;
                    text-align: left;
                }
                
                .print-table th {
                    background: #e8e8e8;
                    font-weight: bold;
                    text-align: center;
                }
                
                .print-table td:first-child {
                    text-align: center;
                    width: 30pt;
                }
                
                .print-footer {
                    margin-top: 30pt;
                    display: flex;
                    justify-content: space-between;
                    page-break-inside: avoid;
                }
                
                .print-signature {
                    width: 45%;
                    text-align: center;
                }
                
                .print-signature p {
                    margin: 3pt 0;
                    font-size: 10pt;
                }
                
                .print-signature .line {
                    margin-top: 50pt;
                    border-top: 1pt solid black;
                    padding-top: 3pt;
                }
            }
        `}</style>
    );

    return (
        <div className="page-container">
            <PrintStyles />
            {/* Header */}
            <div className="page-header no-print">
                <div>
                    <h1 style={{
                        background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text'
                    }}>
                        Program Perbaikan & Pengayaan
                    </h1>
                    <p className="subtitle">
                        Kurikulum Merdeka • Panduan Kemdikbud 2024
                        {lastSaved && <span> • Tersimpan {new Date(lastSaved).toLocaleString('id-ID')}</span>}
                    </p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="no-print" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                marginBottom: '1.5rem'
            }}>
                <div style={styles.statsCard('linear-gradient(135deg, #ef4444 0%, #dc2626 100%)')}>
                    <RefreshCw size={24} style={{ opacity: 0.8, marginBottom: '0.5rem' }} />
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: 1 }}>{remedialEntries.length}</div>
                    <div style={{ fontSize: '0.9rem', opacity: 0.9, marginTop: '0.25rem' }}>Program Remedial</div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: '0.5rem' }}>
                        {remedialEntries.reduce((acc, e) => acc + e.siswa.length, 0)} peserta didik
                    </div>
                </div>
                <div style={styles.statsCard('linear-gradient(135deg, #22c55e 0%, #16a34a 100%)')}>
                    <Award size={24} style={{ opacity: 0.8, marginBottom: '0.5rem' }} />
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: 1 }}>{pengayaanEntries.length}</div>
                    <div style={{ fontSize: '0.9rem', opacity: 0.9, marginTop: '0.25rem' }}>Program Pengayaan</div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: '0.5rem' }}>
                        {pengayaanEntries.reduce((acc, e) => acc + e.siswa.length, 0)} peserta didik
                    </div>
                </div>
                <div style={styles.statsCard('linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)')}>
                    <Target size={24} style={{ opacity: 0.8, marginBottom: '0.5rem' }} />
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: 1 }}>{data.kkm}</div>
                    <div style={{ fontSize: '0.9rem', opacity: 0.9, marginTop: '0.25rem' }}>KKM/KKTP</div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: '0.5rem' }}>
                        {data.mataPelajaran || 'Belum diisi'}
                    </div>
                </div>
            </div>

            {/* Identitas Program */}
            <div className="no-print" style={styles.glassCard}>
                <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <BookOpen size={20} /> Identitas Program
                </h3>
                <div style={styles.formGrid}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Mata Pelajaran</label>
                        <select
                            value={data.mataPelajaran}
                            onChange={(e) => setData(prev => ({ ...prev, mataPelajaran: e.target.value }))}
                            style={styles.select}
                        >
                            <option value="" style={{ background: '#1a1a2e', color: 'white' }}>-- Pilih Mata Pelajaran --</option>
                            {DAFTAR_MAPEL.map(mapel => (
                                <option key={mapel} value={mapel} style={{ background: '#1a1a2e', color: 'white' }}>{mapel}</option>
                            ))}
                        </select>
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Semester</label>
                        <select
                            value={data.semester}
                            onChange={(e) => setData(prev => ({ ...prev, semester: e.target.value }))}
                            style={styles.select}
                        >
                            <option value="Ganjil">Ganjil</option>
                            <option value="Genap">Genap</option>
                        </select>
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Tahun Pelajaran</label>
                        <input
                            type="text"
                            value={data.tahunPelajaran}
                            onChange={(e) => setData(prev => ({ ...prev, tahunPelajaran: e.target.value }))}
                            style={styles.input}
                        />
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>KKM/KKTP</label>
                        <input
                            type="number"
                            value={data.kkm}
                            onChange={(e) => setData(prev => ({ ...prev, kkm: parseInt(e.target.value) || 70 }))}
                            style={styles.input}
                        />
                    </div>
                </div>
            </div>

            {/* Print Header */}
            <div className="print-only print-header">
                <h2>PROGRAM PERBAIKAN DAN PENGAYAAN</h2>
                <p><strong>{identitas.namaSekolah || 'SD ...'}</strong></p>
                <p>Tahun Pelajaran {data.tahunPelajaran} - Semester {data.semester}</p>
                <p>Mata Pelajaran: {data.mataPelajaran || '-'} | Kelas: {identitas.kelas || '-'} | KKM/KKTP: {data.kkm}</p>
            </div>

            {/* Print Table - Remedial */}
            {remedialEntries.length > 0 && (
                <div className="print-only print-section">
                    <p className="print-title">A. PROGRAM REMEDIAL (PERBAIKAN)</p>
                    <table className="print-table">
                        <thead>
                            <tr>
                                <th>No</th>
                                <th>Tujuan Pembelajaran yang Belum Tercapai</th>
                                <th>Bentuk Kegiatan</th>
                                <th>Waktu Pelaksanaan</th>
                                <th>Peserta Didik</th>
                                <th>Hasil Penilaian</th>
                                <th>Catatan/Tindak Lanjut</th>
                            </tr>
                        </thead>
                        <tbody>
                            {remedialEntries.map((entry, idx) => (
                                <tr key={entry.id}>
                                    <td>{idx + 1}</td>
                                    <td>{entry.tujuanPembelajaran || '-'}</td>
                                    <td>{entry.bentukKegiatan}</td>
                                    <td>{entry.waktuPelaksanaan || '-'}</td>
                                    <td>{entry.siswa.length > 0 ? entry.siswa.join(', ') : '-'}</td>
                                    <td>{entry.hasilPenilaian || '-'}</td>
                                    <td>{entry.catatan || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Print Table - Pengayaan */}
            {pengayaanEntries.length > 0 && (
                <div className="print-only print-section">
                    <p className="print-title">B. PROGRAM PENGAYAAN</p>
                    <table className="print-table">
                        <thead>
                            <tr>
                                <th>No</th>
                                <th>Tujuan Pembelajaran yang Dikembangkan</th>
                                <th>Bentuk Kegiatan</th>
                                <th>Waktu Pelaksanaan</th>
                                <th>Peserta Didik</th>
                                <th>Hasil Kegiatan</th>
                                <th>Catatan/Tindak Lanjut</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pengayaanEntries.map((entry, idx) => (
                                <tr key={entry.id}>
                                    <td>{idx + 1}</td>
                                    <td>{entry.tujuanPembelajaran || '-'}</td>
                                    <td>{entry.bentukKegiatan}</td>
                                    <td>{entry.waktuPelaksanaan || '-'}</td>
                                    <td>{entry.siswa.length > 0 ? entry.siswa.join(', ') : '-'}</td>
                                    <td>{entry.hasilPenilaian || '-'}</td>
                                    <td>{entry.catatan || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Action Buttons */}
            <div className="no-print" style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginBottom: '1.5rem',
                alignItems: 'center'
            }}>
                <button className="btn btn-success" onClick={() => addEntry('remedial')} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.6rem 1rem'
                }}>
                    <Plus size={18} /> Tambah Remedial
                </button>
                <button className="btn btn-primary" onClick={() => addEntry('pengayaan')} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.6rem 1rem'
                }}>
                    <Plus size={18} /> Tambah Pengayaan
                </button>
                <button className="btn btn-secondary" onClick={saveData} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.6rem 1rem'
                }}>
                    <Save size={18} /> Simpan
                </button>
                <button className="btn btn-warning" onClick={handlePrint} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.6rem 1rem'
                }}>
                    <Printer size={18} /> Cetak
                </button>
                <button
                    onClick={handlePrintEmpty}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.6rem 1rem',
                        background: 'linear-gradient(135deg, #8b5cf6, #6366f1)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 500
                    }}
                    title="Cetak form kosong untuk diisi manual"
                >
                    <Printer size={18} /> Cetak Form Kosong
                </button>
                <button
                    onClick={handlePrintCover}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.6rem 1rem',
                        background: 'linear-gradient(135deg, #1e3a5f, #0d1b2a)',
                        color: '#c9a227',
                        border: '2px solid #c9a227',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 600
                    }}
                    title="Cetak cover profesional"
                >
                    <BookOpen size={18} /> Cetak Cover
                </button>

                {/* Monthly Preset Section */}
                <select
                    value={selectedBulan}
                    onChange={(e) => setSelectedBulan(e.target.value)}
                    style={{
                        padding: '0.6rem 1rem',
                        background: '#1a1a2e',
                        color: 'white',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '8px',
                        cursor: 'pointer'
                    }}
                >
                    <option value="" style={{ background: '#1a1a2e', color: 'white' }}>-- Pilih Bulan --</option>
                    {DAFTAR_BULAN_SEMESTER_1.map(bulan => (
                        <option key={bulan} value={bulan} style={{ background: '#1a1a2e', color: 'white' }}>{bulan}</option>
                    ))}
                </select>
                <button
                    onClick={loadPresetBulanan}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.6rem 1rem',
                        background: 'linear-gradient(135deg, #14b8a6, #0d9488)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 500
                    }}
                >
                    <Calendar size={18} /> Load Bulan
                </button>
            </div>

            {/* Program Remedial */}
            <div className="no-print" style={styles.glassCard}>
                <div style={styles.sectionHeader('#ef4444')}>
                    <RefreshCw size={22} color="#ef4444" />
                    <div>
                        <h3 style={{ color: '#ef4444', margin: 0 }}>Program Remedial (Perbaikan)</h3>
                        <p style={{ fontSize: '0.8rem', opacity: 0.7, margin: 0, marginTop: '0.25rem' }}>
                            Untuk peserta didik yang belum mencapai tujuan pembelajaran
                        </p>
                    </div>
                </div>

                {remedialEntries.length === 0 ? (
                    <div style={styles.emptyState}>
                        <RefreshCw size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                        <p>Belum ada program remedial</p>
                        <p style={{ fontSize: '0.85rem' }}>Klik "Tambah Remedial" untuk menambah</p>
                    </div>
                ) : (
                    remedialEntries.map((entry, idx) => (
                        <div key={entry.id} style={styles.entryCard('#ef4444')}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <span style={styles.badge('#ef4444')}>Remedial #{idx + 1}</span>
                                    {entry.siswa.length > 0 && (
                                        <span style={styles.badge('#6366f1')}>
                                            <Users size={12} /> {entry.siswa.length} siswa
                                        </span>
                                    )}
                                </div>
                                <button className="btn btn-danger btn-sm no-print" onClick={() => deleteEntry(entry.id)}>
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div style={styles.formGrid}>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}><Target size={12} /> Tujuan Pembelajaran</label>
                                    <textarea
                                        value={entry.tujuanPembelajaran}
                                        onChange={(e) => updateEntry(entry.id, 'tujuanPembelajaran', e.target.value)}
                                        placeholder="Tujuan yang belum tercapai..."
                                        style={styles.textarea}
                                    />
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}><BookOpen size={12} /> Bentuk Kegiatan</label>
                                    <select
                                        value={entry.bentukKegiatan}
                                        onChange={(e) => updateEntry(entry.id, 'bentukKegiatan', e.target.value)}
                                        style={styles.select}
                                    >
                                        {BENTUK_KEGIATAN_REMEDIAL.map(b => <option key={b} value={b}>{b}</option>)}
                                    </select>
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}><Calendar size={12} /> Waktu Pelaksanaan</label>
                                    <input
                                        type="text"
                                        value={entry.waktuPelaksanaan}
                                        onChange={(e) => updateEntry(entry.id, 'waktuPelaksanaan', e.target.value)}
                                        placeholder="Contoh: Senin, 3 Feb 2025"
                                        style={styles.input}
                                    />
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}><Users size={12} /> Peserta Didik</label>
                                    <button className="btn no-print" onClick={() => openSiswaModal(entry.id)} style={{ ...styles.input, cursor: 'pointer', textAlign: 'left' }}>
                                        {entry.siswa.length > 0 ? `${entry.siswa.length} siswa dipilih` : 'Pilih siswa...'}
                                    </button>
                                    <div className="print-only" style={{ fontSize: '0.8rem' }}>{entry.siswa.join(', ') || '-'}</div>
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}><FileCheck size={12} /> Hasil Penilaian</label>
                                    <input
                                        type="text"
                                        value={entry.hasilPenilaian}
                                        onChange={(e) => updateEntry(entry.id, 'hasilPenilaian', e.target.value)}
                                        placeholder="Tuntas / Belum Tuntas"
                                        style={styles.input}
                                    />
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}><MessageSquare size={12} /> Catatan</label>
                                    <input
                                        type="text"
                                        value={entry.catatan}
                                        onChange={(e) => updateEntry(entry.id, 'catatan', e.target.value)}
                                        placeholder="Catatan tindak lanjut..."
                                        style={styles.input}
                                    />
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Program Pengayaan */}
            <div className="no-print" style={styles.glassCard}>
                <div style={styles.sectionHeader('#22c55e')}>
                    <Award size={22} color="#22c55e" />
                    <div>
                        <h3 style={{ color: '#22c55e', margin: 0 }}>Program Pengayaan</h3>
                        <p style={{ fontSize: '0.8rem', opacity: 0.7, margin: 0, marginTop: '0.25rem' }}>
                            Untuk peserta didik dengan kemampuan di atas rata-rata
                        </p>
                    </div>
                </div>

                {pengayaanEntries.length === 0 ? (
                    <div style={styles.emptyState}>
                        <Award size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                        <p>Belum ada program pengayaan</p>
                        <p style={{ fontSize: '0.85rem' }}>Klik "Tambah Pengayaan" untuk menambah</p>
                    </div>
                ) : (
                    pengayaanEntries.map((entry, idx) => (
                        <div key={entry.id} style={styles.entryCard('#22c55e')}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <span style={styles.badge('#22c55e')}>Pengayaan #{idx + 1}</span>
                                    {entry.siswa.length > 0 && (
                                        <span style={styles.badge('#6366f1')}>
                                            <Users size={12} /> {entry.siswa.length} siswa
                                        </span>
                                    )}
                                </div>
                                <button className="btn btn-danger btn-sm no-print" onClick={() => deleteEntry(entry.id)}>
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div style={styles.formGrid}>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}><Target size={12} /> Tujuan Pembelajaran</label>
                                    <textarea
                                        value={entry.tujuanPembelajaran}
                                        onChange={(e) => updateEntry(entry.id, 'tujuanPembelajaran', e.target.value)}
                                        placeholder="Tujuan yang dikembangkan..."
                                        style={styles.textarea}
                                    />
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}><BookOpen size={12} /> Bentuk Kegiatan</label>
                                    <select
                                        value={entry.bentukKegiatan}
                                        onChange={(e) => updateEntry(entry.id, 'bentukKegiatan', e.target.value)}
                                        style={styles.select}
                                    >
                                        {BENTUK_KEGIATAN_PENGAYAAN.map(b => <option key={b} value={b}>{b}</option>)}
                                    </select>
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}><Calendar size={12} /> Waktu Pelaksanaan</label>
                                    <input
                                        type="text"
                                        value={entry.waktuPelaksanaan}
                                        onChange={(e) => updateEntry(entry.id, 'waktuPelaksanaan', e.target.value)}
                                        placeholder="Contoh: Selasa, 4 Feb 2025"
                                        style={styles.input}
                                    />
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}><Users size={12} /> Peserta Didik</label>
                                    <button className="btn no-print" onClick={() => openSiswaModal(entry.id)} style={{ ...styles.input, cursor: 'pointer', textAlign: 'left' }}>
                                        {entry.siswa.length > 0 ? `${entry.siswa.length} siswa dipilih` : 'Pilih siswa...'}
                                    </button>
                                    <div className="print-only" style={{ fontSize: '0.8rem' }}>{entry.siswa.join(', ') || '-'}</div>
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}><FileCheck size={12} /> Hasil Kegiatan</label>
                                    <input
                                        type="text"
                                        value={entry.hasilPenilaian}
                                        onChange={(e) => updateEntry(entry.id, 'hasilPenilaian', e.target.value)}
                                        placeholder="Baik / Sangat Baik"
                                        style={styles.input}
                                    />
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}><MessageSquare size={12} /> Catatan</label>
                                    <input
                                        type="text"
                                        value={entry.catatan}
                                        onChange={(e) => updateEntry(entry.id, 'catatan', e.target.value)}
                                        placeholder="Catatan tindak lanjut..."
                                        style={styles.input}
                                    />
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Siswa Selection Modal */}
            {showSiswaModal && (
                <div style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)',
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: 'linear-gradient(180deg, #1a1a24 0%, #12121a 100%)',
                        borderRadius: '16px',
                        padding: '1.5rem',
                        maxWidth: '500px',
                        width: '90%',
                        maxHeight: '70vh',
                        overflow: 'auto',
                        border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Users size={20} /> Pilih Peserta Didik
                        </h3>

                        {siswaList.length === 0 ? (
                            <p style={{ opacity: 0.6 }}>Belum ada data siswa. Tambahkan di menu Data Siswa.</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {siswaList.map((siswa, idx) => {
                                    const entry = getSelectedEntry();
                                    const isSelected = entry?.siswa.includes(siswa.nama) || false;
                                    return (
                                        <label key={siswa.id} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.75rem',
                                            padding: '0.75rem 1rem',
                                            background: isSelected ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.03)',
                                            border: `1px solid ${isSelected ? '#6366f1' : 'rgba(255,255,255,0.1)'}`,
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}>
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() => toggleSiswa(siswa.nama)}
                                                style={{ width: '18px', height: '18px' }}
                                            />
                                            <span>{idx + 1}. {siswa.nama}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        )}

                        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <button className="btn btn-primary" onClick={() => setShowSiswaModal(false)}>
                                Selesai
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Print Footer - Tanda Tangan (Mengetahui KS + Guru Kelas) */}
            <div className="print-signature-dual">
                <div className="sig-left">
                    <p>Mengetahui,</p>
                    <p>Kepala Sekolah</p>
                    <div className="signature-space"></div>
                    <p className="signature-line"><u>{identitas.namaKepsek || '________________________'}</u></p>
                    <p className="signature-nip">NIP. {identitas.nipKepsek || ''}</p>
                </div>
                <div className="sig-right">
                    <p>{identitas.namaSekolah ? identitas.namaSekolah.split(' ').slice(-1)[0] : '..................'}, ...................... 2025</p>
                    <p>Guru Kelas,</p>
                    <div className="signature-space"></div>
                    <p className="signature-line"><u>{identitas.namaGuru || '________________________'}</u></p>
                    <p className="signature-nip">NIP. {identitas.nipGuru || ''}</p>
                </div>
            </div>
        </div>
    );
}

export default function PerbaikanPengayaanPage() {
    return (
        <AppLayout>
            <PerbaikanPengayaanContent />
        </AppLayout>
    );
}
