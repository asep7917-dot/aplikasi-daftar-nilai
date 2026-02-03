'use client';

import { useState, useEffect } from 'react';
import { Save, Printer, Plus, Trash2, Users, Calendar, FileCheck, MessageSquare, Database, RefreshCw, FileText } from 'lucide-react';
import { useNilai } from '@/lib/NilaiContext';
import { formatTanggal } from '@/lib/utils';
import { JENIS_LAYANAN_BK, TEKNIK_KONSELING, DAFTAR_BULAN_BK, PRESET_BK_BULANAN, CatatanBK } from '@/lib/preset-bk';
import AppLayout from '@/components/AppLayout';

const STORAGE_KEY = 'bimbingan-konseling-data';

export default function BimbinganKonselingPage() {
    return (
        <AppLayout>
            <BKContent />
        </AppLayout>
    );
}

function BKContent() {
    const { identitas, siswaList } = useNilai();
    const [isLoaded, setIsLoaded] = useState(false);
    const [catatanList, setCatatanList] = useState<CatatanBK[]>([]);
    const [selectedBulan, setSelectedBulan] = useState<string>('');
    const [filterSiswa, setFilterSiswa] = useState<string>('');
    const [filterJenis, setFilterJenis] = useState<string>('');

    // Form state
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [formData, setFormData] = useState<Omit<CatatanBK, 'id'>>({
        namaSiswa: '',
        kelas: identitas.kelas || '',
        tanggal: new Date().toISOString().split('T')[0],
        jenisLayanan: 'pribadi',
        masalah: '',
        teknikMetode: TEKNIK_KONSELING[0],
        hasilKonseling: '',
        tindakLanjut: '',
    });

    // Load data
    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                setCatatanList(JSON.parse(saved));
            } catch (e) {
                console.error('Error loading BK data:', e);
            }
        }
        setIsLoaded(true);
    }, []);

    // Save data
    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(catatanList));
        }
    }, [catatanList, isLoaded]);

    // Update kelas when identitas changes
    useEffect(() => {
        if (identitas.kelas) {
            setFormData(prev => ({ ...prev, kelas: identitas.kelas }));
        }
    }, [identitas.kelas]);

    const resetForm = () => {
        setFormData({
            namaSiswa: '',
            kelas: identitas.kelas || '',
            tanggal: new Date().toISOString().split('T')[0],
            jenisLayanan: 'pribadi',
            masalah: '',
            teknikMetode: TEKNIK_KONSELING[0],
            hasilKonseling: '',
            tindakLanjut: '',
        });
        setEditId(null);
        setShowForm(false);
    };

    const handleSubmit = () => {
        if (!formData.namaSiswa || !formData.masalah) {
            alert('Nama Siswa dan Masalah wajib diisi!');
            return;
        }

        if (editId) {
            setCatatanList(prev => prev.map(item =>
                item.id === editId ? { ...formData, id: editId } : item
            ));
        } else {
            const newCatatan: CatatanBK = {
                ...formData,
                id: `bk-${Date.now()}`,
            };
            setCatatanList(prev => [...prev, newCatatan]);
        }
        resetForm();
    };

    const handleEdit = (catatan: CatatanBK) => {
        setFormData({
            namaSiswa: catatan.namaSiswa,
            kelas: catatan.kelas,
            tanggal: catatan.tanggal,
            jenisLayanan: catatan.jenisLayanan,
            masalah: catatan.masalah,
            teknikMetode: catatan.teknikMetode,
            hasilKonseling: catatan.hasilKonseling,
            tindakLanjut: catatan.tindakLanjut,
        });
        setEditId(catatan.id);
        setShowForm(true);
    };

    const handleDelete = (id: string) => {
        if (confirm('Yakin ingin menghapus catatan ini?')) {
            setCatatanList(prev => prev.filter(item => item.id !== id));
        }
    };

    const loadPresetBulanan = () => {
        if (!selectedBulan) {
            alert('Pilih bulan terlebih dahulu!');
            return;
        }
        const presetData = PRESET_BK_BULANAN[selectedBulan];
        if (!presetData || presetData.length === 0) {
            alert('Tidak ada preset untuk bulan ini.');
            return;
        }
        // Add preset with new IDs and kelas from identitas
        const newEntries = presetData.map((item, idx) => ({
            ...item,
            id: `bk-preset-${Date.now()}-${idx}`,
            kelas: identitas.kelas || '',
        }));
        setCatatanList(prev => [...prev, ...newEntries]);
        alert(`✅ Berhasil memuat ${newEntries.length} catatan BK untuk bulan ${selectedBulan}!`);
    };

    // Filter data
    const filteredList = catatanList.filter(item => {
        if (filterSiswa && !item.namaSiswa.toLowerCase().includes(filterSiswa.toLowerCase())) return false;
        if (filterJenis && item.jenisLayanan !== filterJenis) return false;
        return true;
    });

    // Print Cover Function - Professional Landscape Cover
    const handlePrintCover = () => {
        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Cover Program Bimbingan dan Konseling</title>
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
            border: 4pt double #047857;
            border-radius: 0;
        }
        .inner-frame {
            position: absolute;
            top: 25pt;
            left: 25pt;
            right: 25pt;
            bottom: 25pt;
            border: 1pt solid #047857;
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
            color: #047857;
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
            color: #047857;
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
            color: #047857;
            letter-spacing: 2pt;
            font-weight: bold;
        }
        .decorative-line {
            width: 180pt;
            height: 3pt;
            background: #047857;
            margin: 12pt 0;
        }
        .subtitle-info {
            font-size: 11pt;
            color: #047857;
            margin-top: 8pt;
            font-style: italic;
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
            <div class="sub-title">Bimbingan dan Konseling</div>
            <div class="subtitle-info">Berdasarkan Permendikbud No. 111 Tahun 2014</div>
        </div>
        
        <div class="decorative-line"></div>
        
        <div class="info-section">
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

    // Print function
    const handlePrint = () => {
        const rows = filteredList.map((item, idx) => `
            <tr>
                <td style="text-align:center;">${idx + 1}</td>
                <td>${item.namaSiswa}</td>
                <td style="text-align:center;">${item.kelas}</td>
                <td style="text-align:center;">${item.tanggal}</td>
                <td>${JENIS_LAYANAN_BK.find(j => j.value === item.jenisLayanan)?.label || item.jenisLayanan}</td>
                <td>${item.masalah}</td>
                <td>${item.teknikMetode}</td>
                <td>${item.hasilKonseling}</td>
                <td>${item.tindakLanjut}</td>
            </tr>
        `).join('');

        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Daftar Bimbingan dan Konseling</title>
    <style>
        @page { size: 330mm 216mm landscape; margin: 8mm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Times New Roman', serif; font-size: 9pt; line-height: 1.2; color: #000; }
        .header { text-align: center; margin-bottom: 8pt; border-bottom: 2pt solid #000; padding-bottom: 6pt; }
        .header h1 { font-size: 13pt; font-weight: bold; margin-bottom: 3pt; text-transform: uppercase; }
        .header p { font-size: 9pt; margin: 2pt 0; }
        .data-table { width: 100%; border-collapse: collapse; font-size: 8pt; margin-bottom: 8pt; }
        .data-table th, .data-table td { border: 0.5pt solid #000; padding: 3pt 4pt; vertical-align: top; text-align: left; }
        .data-table th { background: #e0e0e0; font-weight: bold; text-align: center; -webkit-print-color-adjust: exact !important; }
        .signature { display: flex; justify-content: space-between; margin-top: 12pt; }
        .signature .left, .signature .right { width: 45%; text-align: center; }
        .signature p { margin: 2pt 0; font-size: 9pt; }
        .signature .space { height: 40pt; }
    </style>
</head>
<body>
    <div class="header">
        <h1>DAFTAR BIMBINGAN DAN KONSELING</h1>
        <p><strong>${identitas.namaSekolah || 'SD ...'}</strong></p>
        <p>Tahun Pelajaran ${identitas.tahunPelajaran || '......'} - Semester ${identitas.semester || '...'}</p>
        <p>Kelas: ${identitas.kelas || '...'}</p>
    </div>
    
    <table class="data-table">
        <thead>
            <tr>
                <th style="width:18pt">No</th>
                <th style="width:70pt">Nama Siswa</th>
                <th style="width:30pt">Kelas</th>
                <th style="width:50pt">Tanggal</th>
                <th style="width:60pt">Jenis Layanan</th>
                <th>Masalah/Keluhan</th>
                <th style="width:70pt">Teknik/Metode</th>
                <th>Hasil Konseling</th>
                <th>Tindak Lanjut</th>
            </tr>
        </thead>
        <tbody>${rows}</tbody>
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

    // Print empty form
    const handlePrintEmpty = () => {
        const emptyRows = Array(10).fill(0).map((_, idx) => `
            <tr>
                <td style="text-align:center; vertical-align:middle;">${idx + 1}</td>
                <td></td>
                <td></td>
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
    <title>Form Bimbingan dan Konseling (Kosong)</title>
    <style>
        @page { size: 330mm 216mm landscape; margin: 8mm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Times New Roman', serif; font-size: 10pt; line-height: 1.3; color: #000; }
        .header { text-align: center; margin-bottom: 8pt; border-bottom: 2pt solid #000; padding-bottom: 6pt; }
        .header h1 { font-size: 13pt; font-weight: bold; margin-bottom: 3pt; text-transform: uppercase; }
        .header p { font-size: 10pt; margin: 2pt 0; }
        .data-table { width: 100%; border-collapse: collapse; font-size: 9pt; margin-bottom: 8pt; }
        .data-table th, .data-table td { border: 1pt solid #000; padding: 4pt 6pt; vertical-align: top; text-align: left; }
        .data-table th { background: #f0f0f0; font-weight: bold; text-align: center; -webkit-print-color-adjust: exact !important; }
        .data-table td { height: 28pt; }
        .signature { display: flex; justify-content: space-between; margin-top: 10pt; }
        .signature .left, .signature .right { width: 45%; text-align: center; }
        .signature p { margin: 2pt 0; font-size: 9pt; }
        .signature .space { height: 35pt; }
    </style>
</head>
<body>
    <div class="header">
        <h1>DAFTAR BIMBINGAN DAN KONSELING</h1>
        <p><strong>${identitas.namaSekolah || '................................................................'}</strong></p>
        <p>Tahun Pelajaran ${identitas.tahunPelajaran || '........................'} - Semester ${identitas.semester || '........'}</p>
        <p>Kelas: ${identitas.kelas || '............'}</p>
    </div>
    
    <table class="data-table">
        <thead>
            <tr>
                <th style="width:20pt">No</th>
                <th style="width:80pt">Nama Siswa</th>
                <th style="width:35pt">Kelas</th>
                <th style="width:55pt">Tanggal</th>
                <th style="width:70pt">Jenis Layanan</th>
                <th>Masalah/Keluhan</th>
                <th style="width:80pt">Teknik/Metode</th>
                <th>Hasil Konseling</th>
                <th style="width:80pt">Tindak Lanjut</th>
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

    if (!isLoaded) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Memuat...</div>;
    }

    return (
        <div style={{ padding: '1.5rem', maxWidth: '1400px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.5rem',
                flexWrap: 'wrap',
                gap: '1rem'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <MessageSquare size={28} style={{ color: '#10b981' }} />
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#e2e8f0' }}>
                        Bimbingan dan Konseling
                    </h1>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                        onClick={() => setShowForm(true)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.6rem 1rem',
                            background: 'linear-gradient(135deg, #10b981, #059669)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: 500
                        }}
                    >
                        <Plus size={18} /> Tambah Catatan
                    </button>
                    <button
                        onClick={handlePrint}
                        disabled={filteredList.length === 0}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.6rem 1rem',
                            background: filteredList.length > 0 ? 'linear-gradient(135deg, #f97316, #ea580c)' : '#444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: filteredList.length > 0 ? 'pointer' : 'not-allowed',
                            fontWeight: 500
                        }}
                    >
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
                        <FileText size={18} /> Form Kosong
                    </button>
                    <button
                        onClick={handlePrintCover}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.6rem 1rem',
                            background: 'linear-gradient(135deg, #134e5e, #0c343d)',
                            color: '#10b981',
                            border: '2px solid #10b981',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: 600
                        }}
                        title="Cetak cover profesional"
                    >
                        <FileText size={18} /> Cetak Cover
                    </button>
                </div>
            </div>

            {/* Preset Load Section */}
            <div style={{
                display: 'flex',
                gap: '0.5rem',
                marginBottom: '1rem',
                padding: '1rem',
                background: 'rgba(16, 185, 129, 0.1)',
                borderRadius: '8px',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                flexWrap: 'wrap',
                alignItems: 'center'
            }}>
                <span style={{ color: '#10b981', fontWeight: 500 }}>📅 Load Preset:</span>
                <select
                    value={selectedBulan}
                    onChange={(e) => setSelectedBulan(e.target.value)}
                    style={{
                        padding: '0.5rem 1rem',
                        background: '#1a1a2e',
                        color: 'white',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '6px',
                        cursor: 'pointer'
                    }}
                >
                    <option value="">-- Pilih Bulan --</option>
                    {DAFTAR_BULAN_BK.map(bulan => (
                        <option key={bulan} value={bulan}>{bulan}</option>
                    ))}
                </select>
                <button
                    onClick={loadPresetBulanan}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 1rem',
                        background: 'linear-gradient(135deg, #14b8a6, #0d9488)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: 500
                    }}
                >
                    <Database size={16} /> Load Bulan
                </button>
            </div>

            {/* Filters */}
            <div style={{
                display: 'flex',
                gap: '1rem',
                marginBottom: '1rem',
                flexWrap: 'wrap'
            }}>
                <input
                    type="text"
                    placeholder="🔍 Cari nama siswa..."
                    value={filterSiswa}
                    onChange={(e) => setFilterSiswa(e.target.value)}
                    style={{
                        padding: '0.5rem 1rem',
                        background: '#1a1a2e',
                        color: 'white',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '6px',
                        flex: 1,
                        minWidth: '200px'
                    }}
                />
                <select
                    value={filterJenis}
                    onChange={(e) => setFilterJenis(e.target.value)}
                    style={{
                        padding: '0.5rem 1rem',
                        background: '#1a1a2e',
                        color: 'white',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '6px',
                        cursor: 'pointer'
                    }}
                >
                    <option value="">Semua Jenis Layanan</option>
                    {JENIS_LAYANAN_BK.map(jenis => (
                        <option key={jenis.value} value={jenis.value}>{jenis.label}</option>
                    ))}
                </select>
            </div>

            {/* Data Table */}
            <div style={{
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.1)'
            }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'rgba(16, 185, 129, 0.2)' }}>
                                <th style={{ padding: '0.75rem', textAlign: 'center', color: '#e2e8f0', borderBottom: '1px solid rgba(255,255,255,0.1)', width: '40px' }}>No</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left', color: '#e2e8f0', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>Nama Siswa</th>
                                <th style={{ padding: '0.75rem', textAlign: 'center', color: '#e2e8f0', borderBottom: '1px solid rgba(255,255,255,0.1)', width: '60px' }}>Kelas</th>
                                <th style={{ padding: '0.75rem', textAlign: 'center', color: '#e2e8f0', borderBottom: '1px solid rgba(255,255,255,0.1)', width: '100px' }}>Tanggal</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left', color: '#e2e8f0', borderBottom: '1px solid rgba(255,255,255,0.1)', width: '120px' }}>Jenis Layanan</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left', color: '#e2e8f0', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>Masalah</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left', color: '#e2e8f0', borderBottom: '1px solid rgba(255,255,255,0.1)', width: '120px' }}>Teknik</th>
                                <th style={{ padding: '0.75rem', textAlign: 'center', color: '#e2e8f0', borderBottom: '1px solid rgba(255,255,255,0.1)', width: '80px' }}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredList.length === 0 ? (
                                <tr>
                                    <td colSpan={8} style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                                        Belum ada catatan BK. Klik "Tambah Catatan" atau load preset!
                                    </td>
                                </tr>
                            ) : (
                                filteredList.map((item, idx) => (
                                    <tr key={item.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '0.75rem', textAlign: 'center', color: '#e2e8f0' }}>{idx + 1}</td>
                                        <td style={{ padding: '0.75rem', color: '#e2e8f0' }}>{item.namaSiswa || <em style={{ color: '#64748b' }}>-</em>}</td>
                                        <td style={{ padding: '0.75rem', textAlign: 'center', color: '#e2e8f0' }}>{item.kelas}</td>
                                        <td style={{ padding: '0.75rem', textAlign: 'center', color: '#e2e8f0' }}>{item.tanggal}</td>
                                        <td style={{ padding: '0.75rem', color: '#e2e8f0' }}>
                                            <span style={{
                                                padding: '0.25rem 0.5rem',
                                                borderRadius: '4px',
                                                fontSize: '0.75rem',
                                                background: item.jenisLayanan === 'pribadi' ? 'rgba(139, 92, 246, 0.3)' :
                                                    item.jenisLayanan === 'sosial' ? 'rgba(16, 185, 129, 0.3)' :
                                                        item.jenisLayanan === 'belajar' ? 'rgba(59, 130, 246, 0.3)' :
                                                            'rgba(249, 115, 22, 0.3)',
                                                color: item.jenisLayanan === 'pribadi' ? '#a78bfa' :
                                                    item.jenisLayanan === 'sosial' ? '#34d399' :
                                                        item.jenisLayanan === 'belajar' ? '#60a5fa' :
                                                            '#fb923c'
                                            }}>
                                                {JENIS_LAYANAN_BK.find(j => j.value === item.jenisLayanan)?.label || item.jenisLayanan}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem', color: '#e2e8f0', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.masalah}>{item.masalah}</td>
                                        <td style={{ padding: '0.75rem', color: '#e2e8f0', fontSize: '0.85rem' }}>{item.teknikMetode}</td>
                                        <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                                <button
                                                    onClick={() => handleEdit(item)}
                                                    style={{
                                                        padding: '0.3rem 0.5rem',
                                                        background: 'rgba(59, 130, 246, 0.3)',
                                                        color: '#60a5fa',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '0.75rem'
                                                    }}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item.id)}
                                                    style={{
                                                        padding: '0.3rem 0.5rem',
                                                        background: 'rgba(239, 68, 68, 0.3)',
                                                        color: '#f87171',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '0.75rem'
                                                    }}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Stats */}
            <div style={{
                marginTop: '1rem',
                padding: '0.75rem 1rem',
                background: 'rgba(16, 185, 129, 0.1)',
                borderRadius: '8px',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                display: 'flex',
                gap: '2rem',
                flexWrap: 'wrap',
                fontSize: '0.9rem'
            }}>
                <span style={{ color: '#10b981' }}>📊 Total: <strong>{catatanList.length}</strong> catatan</span>
                <span style={{ color: '#a78bfa' }}>👤 Pribadi: {catatanList.filter(c => c.jenisLayanan === 'pribadi').length}</span>
                <span style={{ color: '#34d399' }}>👥 Sosial: {catatanList.filter(c => c.jenisLayanan === 'sosial').length}</span>
                <span style={{ color: '#60a5fa' }}>📚 Belajar: {catatanList.filter(c => c.jenisLayanan === 'belajar').length}</span>
                <span style={{ color: '#fb923c' }}>🎯 Karir: {catatanList.filter(c => c.jenisLayanan === 'karir').length}</span>
            </div>

            {/* Modal Form */}
            {showForm && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '1rem'
                }}>
                    <div style={{
                        background: '#1a1a2e',
                        borderRadius: '12px',
                        padding: '1.5rem',
                        width: '100%',
                        maxWidth: '600px',
                        maxHeight: '90vh',
                        overflow: 'auto',
                        border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                        <h2 style={{ color: '#e2e8f0', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <MessageSquare size={20} style={{ color: '#10b981' }} />
                            {editId ? 'Edit Catatan BK' : 'Tambah Catatan BK'}
                        </h2>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem' }}>Nama Siswa *</label>
                                    <select
                                        value={formData.namaSiswa}
                                        onChange={(e) => setFormData(prev => ({ ...prev, namaSiswa: e.target.value }))}
                                        style={{
                                            width: '100%',
                                            padding: '0.5rem',
                                            background: '#0f0f1a',
                                            color: 'white',
                                            border: '1px solid rgba(255,255,255,0.2)',
                                            borderRadius: '6px'
                                        }}
                                    >
                                        <option value="">-- Pilih Siswa --</option>
                                        {siswaList.map(siswa => (
                                            <option key={siswa.id} value={siswa.nama}>{siswa.nama}</option>
                                        ))}
                                        <option value="__custom__">Ketik Manual...</option>
                                    </select>
                                    {formData.namaSiswa === '__custom__' && (
                                        <input
                                            type="text"
                                            placeholder="Ketik nama siswa..."
                                            onChange={(e) => setFormData(prev => ({ ...prev, namaSiswa: e.target.value }))}
                                            style={{
                                                width: '100%',
                                                marginTop: '0.5rem',
                                                padding: '0.5rem',
                                                background: '#0f0f1a',
                                                color: 'white',
                                                border: '1px solid rgba(255,255,255,0.2)',
                                                borderRadius: '6px'
                                            }}
                                        />
                                    )}
                                </div>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem' }}>Tanggal</label>
                                    <input
                                        type="date"
                                        value={formData.tanggal}
                                        onChange={(e) => setFormData(prev => ({ ...prev, tanggal: e.target.value }))}
                                        style={{
                                            width: '100%',
                                            padding: '0.5rem',
                                            background: '#0f0f1a',
                                            color: 'white',
                                            border: '1px solid rgba(255,255,255,0.2)',
                                            borderRadius: '6px'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem' }}>Jenis Layanan</label>
                                    <select
                                        value={formData.jenisLayanan}
                                        onChange={(e) => setFormData(prev => ({ ...prev, jenisLayanan: e.target.value as CatatanBK['jenisLayanan'] }))}
                                        style={{
                                            width: '100%',
                                            padding: '0.5rem',
                                            background: '#0f0f1a',
                                            color: 'white',
                                            border: '1px solid rgba(255,255,255,0.2)',
                                            borderRadius: '6px'
                                        }}
                                    >
                                        {JENIS_LAYANAN_BK.map(jenis => (
                                            <option key={jenis.value} value={jenis.value}>{jenis.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label style={{ color: '#94a3b8', fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem' }}>Teknik/Metode</label>
                                    <select
                                        value={formData.teknikMetode}
                                        onChange={(e) => setFormData(prev => ({ ...prev, teknikMetode: e.target.value }))}
                                        style={{
                                            width: '100%',
                                            padding: '0.5rem',
                                            background: '#0f0f1a',
                                            color: 'white',
                                            border: '1px solid rgba(255,255,255,0.2)',
                                            borderRadius: '6px'
                                        }}
                                    >
                                        {TEKNIK_KONSELING.map(teknik => (
                                            <option key={teknik} value={teknik}>{teknik}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label style={{ color: '#94a3b8', fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem' }}>Masalah/Keluhan *</label>
                                <textarea
                                    value={formData.masalah}
                                    onChange={(e) => setFormData(prev => ({ ...prev, masalah: e.target.value }))}
                                    rows={2}
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        background: '#0f0f1a',
                                        color: 'white',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        borderRadius: '6px',
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <div>
                                <label style={{ color: '#94a3b8', fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem' }}>Hasil Konseling</label>
                                <textarea
                                    value={formData.hasilKonseling}
                                    onChange={(e) => setFormData(prev => ({ ...prev, hasilKonseling: e.target.value }))}
                                    rows={2}
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        background: '#0f0f1a',
                                        color: 'white',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        borderRadius: '6px',
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <div>
                                <label style={{ color: '#94a3b8', fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem' }}>Tindak Lanjut</label>
                                <textarea
                                    value={formData.tindakLanjut}
                                    onChange={(e) => setFormData(prev => ({ ...prev, tindakLanjut: e.target.value }))}
                                    rows={2}
                                    style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        background: '#0f0f1a',
                                        color: 'white',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        borderRadius: '6px',
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                                <button
                                    onClick={resetForm}
                                    style={{
                                        padding: '0.6rem 1.5rem',
                                        background: 'rgba(255,255,255,0.1)',
                                        color: 'white',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        borderRadius: '6px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Batal
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    style={{
                                        padding: '0.6rem 1.5rem',
                                        background: 'linear-gradient(135deg, #10b981, #059669)',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontWeight: 500,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem'
                                    }}
                                >
                                    <Save size={16} /> {editId ? 'Update' : 'Simpan'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
