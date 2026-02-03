'use client';

import { useState } from 'react';
import { Printer, FileText, ClipboardCheck, Settings } from 'lucide-react';
import { useNilai } from '@/lib/NilaiContext';
import { formatTanggal } from '@/lib/utils';
import AppLayout from '@/components/AppLayout';

export default function SerahTerimaRaportPage() {
    return (
        <AppLayout>
            <SerahTerimaContent />
        </AppLayout>
    );
}

function SerahTerimaContent() {
    const { siswaList } = useNilai();
    const [selectedSemester, setSelectedSemester] = useState<'1' | '2'>('1');

    // Field input untuk kop surat (terpisah dari identitas)
    const [kopData, setKopData] = useState({
        kabupaten: '',
        namaSekolah: '',
        alamatSekolah: '',
        kelas: '',
        tahunPelajaran: '2025/2026',
        tanggal: new Date().toISOString().split('T')[0],
        namaKepsek: '',
        nipKepsek: '',
        namaGuru: '',
        nipGuru: '',
    });

    const handleInputChange = (field: string, value: string) => {
        setKopData(prev => ({ ...prev, [field]: value }));
    };

    // Print Cover Function - Professional Landscape Cover
    const handlePrintCover = () => {
        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Cover Serah Terima Buku Raport</title>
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
            border: 4pt double #9d174d;
            border-radius: 0;
        }
        .inner-frame {
            position: absolute;
            top: 25pt;
            left: 25pt;
            right: 25pt;
            bottom: 25pt;
            border: 1pt solid #9d174d;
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
            color: #9d174d;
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
            color: #9d174d;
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
            color: #9d174d;
            letter-spacing: 2pt;
            font-weight: bold;
        }
        .decorative-line {
            width: 180pt;
            height: 3pt;
            background: #9d174d;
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
            <div class="main-title">Berita Acara</div>
            <div class="sub-title">Serah Terima Buku Raport</div>
        </div>
        
        <div class="decorative-line"></div>
        
        <div class="info-section">
            <div class="info-row">Kelas: <strong>${kopData.kelas || '........'}</strong></div>
            <div class="info-row">Semester: <strong>${selectedSemester}</strong> &nbsp;|&nbsp; Tahun Pelajaran: <strong>${kopData.tahunPelajaran || '2025/2026'}</strong></div>
        </div>
        
        <div class="school-name">${kopData.namaSekolah || 'SD Negeri ..................'}</div>
        <div class="school-address">${kopData.alamatSekolah || 'Alamat Sekolah'}</div>
        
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

    const handlePrint = () => {
        const rows = siswaList.map((siswa, idx) => `
            <tr>
                <td style="text-align:center; height:28pt;">${idx + 1}</td>
                <td style="padding-left:8pt;">${siswa.nama}</td>
                <td style="text-align:center;"></td>
                <td></td>
            </tr>
        `).join('');

        const tanggalFormatted = kopData.tanggal ? formatTanggal(kopData.tanggal) : '......................';

        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Berita Acara Serah Terima Buku Raport</title>
    <style>
        @page { size: F4 portrait; margin: 15mm 15mm 15mm 20mm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Times New Roman', serif; font-size: 11pt; line-height: 1.5; color: #000; }
        
        .kop { text-align: center; border-bottom: 3pt double #000; padding-bottom: 10pt; margin-bottom: 15pt; }
        .kop h2 { font-size: 12pt; font-weight: bold; margin: 0; text-transform: uppercase; }
        .kop h1 { font-size: 14pt; font-weight: bold; margin: 3pt 0; text-transform: uppercase; }
        .kop p { font-size: 10pt; margin: 0; }
        
        .title { text-align: center; margin: 20pt 0 15pt 0; }
        .title h3 { font-size: 13pt; font-weight: bold; text-decoration: underline; text-transform: uppercase; letter-spacing: 1pt; }
        .title p { font-size: 11pt; margin-top: 3pt; }
        
        .content { margin-bottom: 15pt; text-align: justify; text-indent: 30pt; }
        
        .data-table { width: 100%; border-collapse: collapse; margin: 15pt 0; }
        .data-table th, .data-table td { border: 1pt solid #000; padding: 5pt 8pt; }
        .data-table th { background: #f5f5f5; font-weight: bold; text-align: center; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        
        .closing { margin: 15pt 0; text-align: justify; }
        
        .signature { display: flex; justify-content: space-between; margin-top: 30pt; }
        .signature .col { width: 45%; text-align: center; }
        .signature p { margin: 2pt 0; }
        .signature .space { height: 60pt; }
        .signature .name { border-bottom: 1pt solid #000; display: inline-block; min-width: 150pt; }
    </style>
</head>
<body>
    <div class="kop">
        <div style="display: flex; align-items: center; justify-content: center; gap: 15pt; margin-bottom: 5pt;">
            <img src="https://upload.wikimedia.org/wikipedia/commons/b/be/Lambang_Kabupaten_Purworejo.png" 
                 alt="Logo Kabupaten Purworejo" 
                 style="width: 60pt; height: auto;"
                 onerror="this.style.display='none'" />
            <div>
                <h2>PEMERINTAH ${kopData.kabupaten || 'KABUPATEN PURWOREJO'}</h2>
                <h2>DINAS PENDIDIKAN DAN KEBUDAYAAN</h2>
                <h1>${kopData.namaSekolah || 'SD NEGERI ........................'}</h1>
                <p>${kopData.alamatSekolah || 'Alamat: ........................................'}</p>
            </div>
        </div>
    </div>
    
    <div class="title">
        <h3>BERITA ACARA SERAH TERIMA BUKU RAPORT</h3>
        <p>Semester ${selectedSemester} Tahun Pelajaran ${kopData.tahunPelajaran || '2025/2026'}</p>
    </div>
    
    <div class="content">
        <p>Pada hari ini, ${tanggalFormatted}, bertempat di ${kopData.namaSekolah || 'SD Negeri ..................'}, 
        telah dilaksanakan serah terima Buku Laporan Hasil Belajar (Raport) Peserta Didik 
        Kelas ${kopData.kelas || '........'} Semester ${selectedSemester} Tahun Pelajaran ${kopData.tahunPelajaran || '2025/2026'} 
        dari Wali Kelas kepada Orang Tua/Wali Murid sebagai berikut:</p>
    </div>
    
    <table class="data-table">
        <thead>
            <tr>
                <th style="width:35pt;">No</th>
                <th>Nama Peserta Didik</th>
                <th style="width:100pt;">Tanda Tangan</th>
                <th style="width:80pt;">Keterangan</th>
            </tr>
        </thead>
        <tbody>
            ${rows}
        </tbody>
    </table>
    
    <div class="closing">
        <p>Demikian berita acara ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan sebagaimana mestinya.</p>
    </div>
    
    <div class="signature">
        <div class="col">
            <p>Mengetahui,</p>
            <p>Kepala Sekolah</p>
            <div class="space"></div>
            <p class="name"><strong>${kopData.namaKepsek || '........................'}</strong></p>
            <p>NIP. ${kopData.nipKepsek || '........................'}</p>
        </div>
        <div class="col">
            <p>${kopData.alamatSekolah?.split(',')[0] || '.....................'}, ${tanggalFormatted}</p>
            <p>Wali Kelas ${kopData.kelas || '........'}</p>
            <div class="space"></div>
            <p class="name"><strong>${kopData.namaGuru || '........................'}</strong></p>
            <p>NIP. ${kopData.nipGuru || '........................'}</p>
        </div>
    </div>
</body>
</html>`;

        const printWindow = window.open('', '_blank', 'width=800,height=900');
        if (printWindow) {
            printWindow.document.write(printHTML);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => printWindow.print(), 500);
        }
    };

    const inputStyle = {
        width: '100%',
        padding: '0.5rem 0.75rem',
        background: '#0f0f1a',
        color: 'white',
        border: '1px solid rgba(255,255,255,0.2)',
        borderRadius: '6px',
        fontSize: '0.9rem'
    };

    const labelStyle = {
        color: '#94a3b8',
        fontSize: '0.8rem',
        marginBottom: '0.25rem',
        display: 'block'
    };

    return (
        <div style={{ padding: '1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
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
                    <ClipboardCheck size={28} style={{ color: '#ec4899' }} />
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#e2e8f0' }}>
                        Serah Terima Buku Raport
                    </h1>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <select
                        value={selectedSemester}
                        onChange={(e) => setSelectedSemester(e.target.value as '1' | '2')}
                        style={{
                            padding: '0.6rem 1rem',
                            background: '#1a1a2e',
                            color: 'white',
                            border: '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '8px',
                            cursor: 'pointer'
                        }}
                    >
                        <option value="1">Semester 1</option>
                        <option value="2">Semester 2</option>
                    </select>
                    <button
                        onClick={handlePrint}
                        disabled={siswaList.length === 0}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.6rem 1.2rem',
                            background: siswaList.length > 0 ? 'linear-gradient(135deg, #ec4899, #db2777)' : '#444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: siswaList.length > 0 ? 'pointer' : 'not-allowed',
                            fontWeight: 500
                        }}
                    >
                        <Printer size={18} /> Cetak Form
                    </button>
                    <button
                        onClick={handlePrintCover}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.6rem 1.2rem',
                            background: 'linear-gradient(135deg, #831843, #500724)',
                            color: '#ec4899',
                            border: '2px solid #ec4899',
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

            {/* Form Input Kop Surat */}
            <div style={{
                background: 'rgba(236, 72, 153, 0.1)',
                borderRadius: '12px',
                padding: '1.25rem',
                border: '1px solid rgba(236, 72, 153, 0.3)',
                marginBottom: '1.5rem'
            }}>
                <h3 style={{ color: '#ec4899', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Settings size={18} /> Isi Data Kop Surat
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                    <div>
                        <label style={labelStyle}>Kabupaten/Kota</label>
                        <input
                            type="text"
                            placeholder="Contoh: KABUPATEN KENDAL"
                            value={kopData.kabupaten}
                            onChange={(e) => handleInputChange('kabupaten', e.target.value)}
                            style={inputStyle}
                        />
                    </div>
                    <div>
                        <label style={labelStyle}>Nama Sekolah</label>
                        <input
                            type="text"
                            placeholder="Contoh: SD NEGERI 1 PATEBON"
                            value={kopData.namaSekolah}
                            onChange={(e) => handleInputChange('namaSekolah', e.target.value)}
                            style={inputStyle}
                        />
                    </div>
                    <div>
                        <label style={labelStyle}>Alamat Sekolah</label>
                        <input
                            type="text"
                            placeholder="Contoh: Jl. Raya Patebon No. 1, Kendal"
                            value={kopData.alamatSekolah}
                            onChange={(e) => handleInputChange('alamatSekolah', e.target.value)}
                            style={inputStyle}
                        />
                    </div>
                    <div>
                        <label style={labelStyle}>Kelas</label>
                        <input
                            type="text"
                            placeholder="Contoh: VI A"
                            value={kopData.kelas}
                            onChange={(e) => handleInputChange('kelas', e.target.value)}
                            style={inputStyle}
                        />
                    </div>
                    <div>
                        <label style={labelStyle}>Tahun Pelajaran</label>
                        <input
                            type="text"
                            placeholder="Contoh: 2025/2026"
                            value={kopData.tahunPelajaran}
                            onChange={(e) => handleInputChange('tahunPelajaran', e.target.value)}
                            style={inputStyle}
                        />
                    </div>
                    <div>
                        <label style={labelStyle}>Tanggal</label>
                        <input
                            type="date"
                            value={kopData.tanggal}
                            onChange={(e) => handleInputChange('tanggal', e.target.value)}
                            style={inputStyle}
                        />
                    </div>
                </div>

                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(236, 72, 153, 0.2)' }}>
                    <h4 style={{ color: '#f472b6', marginBottom: '0.75rem', fontSize: '0.9rem' }}>Tanda Tangan</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Nama Kepala Sekolah</label>
                            <input
                                type="text"
                                placeholder="Nama lengkap dengan gelar"
                                value={kopData.namaKepsek}
                                onChange={(e) => handleInputChange('namaKepsek', e.target.value)}
                                style={inputStyle}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>NIP Kepala Sekolah</label>
                            <input
                                type="text"
                                placeholder="NIP Kepala Sekolah"
                                value={kopData.nipKepsek}
                                onChange={(e) => handleInputChange('nipKepsek', e.target.value)}
                                style={inputStyle}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Nama Wali Kelas</label>
                            <input
                                type="text"
                                placeholder="Nama lengkap dengan gelar"
                                value={kopData.namaGuru}
                                onChange={(e) => handleInputChange('namaGuru', e.target.value)}
                                style={inputStyle}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>NIP Wali Kelas</label>
                            <input
                                type="text"
                                placeholder="NIP Wali Kelas"
                                value={kopData.nipGuru}
                                onChange={(e) => handleInputChange('nipGuru', e.target.value)}
                                style={inputStyle}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Preview Table */}
            <div style={{
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.1)'
            }}>
                <div style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 style={{ color: '#e2e8f0', fontSize: '1rem' }}>📋 Daftar Peserta Didik ({siswaList.length} siswa)</h3>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'rgba(236, 72, 153, 0.2)' }}>
                                <th style={{ padding: '0.75rem', textAlign: 'center', color: '#e2e8f0', borderBottom: '1px solid rgba(255,255,255,0.1)', width: '50px' }}>No</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left', color: '#e2e8f0', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>Nama Peserta Didik</th>
                                <th style={{ padding: '0.75rem', textAlign: 'center', color: '#e2e8f0', borderBottom: '1px solid rgba(255,255,255,0.1)', width: '120px' }}>Tanda Tangan</th>
                                <th style={{ padding: '0.75rem', textAlign: 'center', color: '#e2e8f0', borderBottom: '1px solid rgba(255,255,255,0.1)', width: '100px' }}>Keterangan</th>
                            </tr>
                        </thead>
                        <tbody>
                            {siswaList.length === 0 ? (
                                <tr>
                                    <td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                                        Belum ada data siswa. Silakan tambahkan data siswa di halaman "Data Siswa" terlebih dahulu.
                                    </td>
                                </tr>
                            ) : (
                                siswaList.map((siswa, idx) => (
                                    <tr key={siswa.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '0.75rem', textAlign: 'center', color: '#e2e8f0' }}>{idx + 1}</td>
                                        <td style={{ padding: '0.75rem', color: '#e2e8f0' }}>{siswa.nama}</td>
                                        <td style={{ padding: '0.75rem', textAlign: 'center', color: '#64748b' }}>-</td>
                                        <td style={{ padding: '0.75rem', textAlign: 'center', color: '#64748b' }}>-</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Info */}
            <div style={{
                marginTop: '1rem',
                padding: '0.75rem 1rem',
                background: 'rgba(59, 130, 246, 0.1)',
                borderRadius: '8px',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                fontSize: '0.85rem',
                color: '#60a5fa'
            }}>
                💡 <strong>Tips:</strong> Isi semua field di atas untuk hasil cetak yang lengkap. Data siswa diambil dari halaman "Data Siswa".
            </div>
        </div>
    );
}
