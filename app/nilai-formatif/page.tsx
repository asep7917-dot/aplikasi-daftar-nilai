'use client';

import { useState, useRef } from 'react';
import { ClipboardList, Trash2, Printer, Wand2, Loader2, Layers, Download, Upload, Database } from 'lucide-react';
import { useNilai, DAFTAR_MAPEL } from '@/lib/NilaiContext';
import { hitungRataRataFormatif, formatTanggal } from '@/lib/utils';
import { getApiKey } from '@/lib/api-config';
import { downloadNilaiFormatifTemplate, importNilaiFormatifFromExcel } from '@/lib/nilai-excel';
import { PRESET_NILAI_FORMATIF, applyPresetValuesFormatif } from '@/lib/preset-data';
import AppLayout from '@/components/AppLayout';

function NilaiFormatifContent() {
    const {
        identitas,
        setIdentitas,
        siswaList,
        setSiswaList,
        dataFormatif,
        setDataFormatif,
        removeSiswa,
        selectedMapel,
        switchMapel,
        getAllMapelData,
        hideAI
    } = useNilai();

    const [generatePrompt, setGeneratePrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isPrintingAll, setIsPrintingAll] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);



    const handleSiswaChange = (id: string, field: 'nis' | 'nama', value: string) => {
        setSiswaList(siswaList.map(s => s.id === id ? { ...s, [field]: value } : s));
    };

    const handleNilaiChange = (siswaId: string, tpIndex: number, value: string) => {
        const numValue = value === '' ? 0 : Math.min(100, Math.max(0, parseInt(value) || 0));

        setDataFormatif(dataFormatif.map(df => {
            if (df.siswaId !== siswaId) return df;
            const newNilaiTP = [...df.nilaiTP];
            newNilaiTP[tpIndex] = numValue;
            return { ...df, nilaiTP: newNilaiTP };
        }));
    };

    const handleCatatanChange = (siswaId: string, value: string) => {
        setDataFormatif(dataFormatif.map(df =>
            df.siswaId === siswaId ? { ...df, catatan: value } : df
        ));
    };

    // Professional Print Function using window.open()
    const handlePrint = () => {
        const tpColumns = Array.from({ length: identitas.jumlahTP }, (_, i) => i + 1);

        const tableRows = siswaList.map((siswa, idx) => {
            const formatifData = dataFormatif.find(df => df.siswaId === siswa.id);
            const nilaiTP = formatifData?.nilaiTP || [];
            const rataRata = hitungRataRataFormatif(nilaiTP.slice(0, identitas.jumlahTP));

            return `
                <tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    <td>${siswa.nis || '-'}</td>
                    <td>${siswa.nama}</td>
                    ${tpColumns.map(tp => `<td style="text-align:center;">${nilaiTP[tp - 1] || '-'}</td>`).join('')}
                    <td style="text-align:center;font-weight:bold;">${rataRata > 0 ? rataRata.toFixed(0) : '-'}</td>
                </tr>
            `;
        }).join('');

        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Nilai Formatif - ${selectedMapel}</title>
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
        .data-table { width: 100%; border-collapse: collapse; font-size: 8pt; }
        .data-table th, .data-table td { border: 0.5pt solid #333; padding: 4pt; vertical-align: middle; }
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
        <h1>DAFTAR NILAI ASESMEN FORMATIF</h1>
        <p>KURIKULUM MERDEKA</p>
    </div>
    <div class="identitas">
        <table>
            <tr><td><strong>Nama Sekolah</strong></td><td>:</td><td>${identitas.namaSekolah || '-'}</td><td style="width:30pt"></td><td><strong>Semester</strong></td><td>:</td><td>${identitas.semester}</td></tr>
            <tr><td><strong>Kelas/Fase</strong></td><td>:</td><td>${identitas.kelas || '-'} / Fase ${identitas.fase}</td><td></td><td><strong>Tahun Ajaran</strong></td><td>:</td><td>${identitas.tahunAjaran}</td></tr>
            <tr><td><strong>Mata Pelajaran</strong></td><td>:</td><td>${selectedMapel}</td><td></td><td><strong>Guru Kelas</strong></td><td>:</td><td>${identitas.namaGuru || '-'}</td></tr>
        </table>
    </div>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width:25pt">No</th>
                <th style="width:60pt">NIS</th>
                <th style="min-width:150pt">Nama Siswa</th>
                ${tpColumns.map(tp => `<th style="width:40pt">TP ${tp}</th>`).join('')}
                <th style="width:50pt">Rata-rata</th>
            </tr>
        </thead>
        <tbody>
            ${tableRows || '<tr><td colspan="${3 + identitas.jumlahTP + 1}" style="text-align:center;">Belum ada data</td></tr>'}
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
            <p>${identitas.alamatSekolah || identitas.namaSekolah || '.....................'}, ${formatTanggal(identitas.tanggal)}</p>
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

    // Download template Excel
    const handleDownloadTemplate = () => {
        if (siswaList.length === 0) {
            alert('⚠️ Tambahkan data siswa terlebih dahulu di halaman Data Siswa!');
            return;
        }
        downloadNilaiFormatifTemplate(siswaList, identitas, selectedMapel);
    };

    // Import data dari Excel
    const handleImportData = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (siswaList.length === 0) {
            alert('⚠️ Tambahkan data siswa terlebih dahulu!');
            e.target.value = '';
            return;
        }

        const result = await importNilaiFormatifFromExcel(file, siswaList, identitas.jumlahTP);

        if (result.success) {
            setDataFormatif(result.data);
            alert(result.message);
        } else {
            alert(result.message);
        }

        e.target.value = '';
    };

    // Load preset values
    const loadPresetValues = () => {
        const preset = PRESET_NILAI_FORMATIF[selectedMapel];
        if (!preset) {
            alert(`Preset tidak tersedia untuk ${selectedMapel}`);
            return;
        }

        if (!confirm(`Load nilai preset formatif untuk ${selectedMapel}?\n\nNilai yang ada akan ditimpa dengan nilai dari preset.`)) {
            return;
        }

        const presetData = applyPresetValuesFormatif(selectedMapel, siswaList, dataFormatif, identitas.jumlahTP);
        setDataFormatif(presetData);
        alert(`✅ Berhasil memuat preset nilai formatif ${selectedMapel} untuk ${presetData.length} siswa!`);
    };

    // Generate nilai menggunakan AI
    const generateNilaiWithAI = async () => {
        if (!generatePrompt.trim()) {
            alert('Masukkan instruksi untuk generate nilai!');
            return;
        }

        setIsGenerating(true);

        try {
            const daftarSiswa = siswaList.map((s, i) => `${i + 1}. ${s.nama} (NIS: ${s.nis})`).join('\n');
            const jumlahTP = identitas.jumlahTP;

            let prompt = `Anda adalah guru mata pelajaran ${identitas.mataPelajaran || 'Matematika'} kelas ${identitas.kelas || '6'} SD.

DAFTAR SISWA:
${daftarSiswa}

INSTRUKSI DARI GURU:
"${generatePrompt}"

TUGAS:
Generate nilai Formatif per Tujuan Pembelajaran (TP) untuk ${jumlahTP} tujuan pembelajaran untuk setiap siswa.

ATURAN PENTING:
1. Nilai minimal 60, maksimal 100
2. Buat nilai yang REALISTIS dan bervariasi
3. Formatif bisa lebih bervariasi karena ini untuk monitoring
4. Ikuti instruksi guru dengan tepat

FORMAT OUTPUT (JSON array):
[
  {"nama": "NAMA SISWA", "nilaiTP": [nilai1, nilai2, ...]},
  ...
]

PENTING: Jawab HANYA dengan JSON array valid, tanpa teks tambahan atau markdown.`;

            // Prepare messages
            const messages: any[] = [
                {
                    role: 'system',
                    content: 'Anda adalah asisten guru yang membantu membuat nilai siswa. Selalu jawab dengan JSON valid tanpa markdown.'
                },
                { role: 'user', content: prompt }
            ];

            const apiKey = getApiKey();

            // Add timeout with AbortController
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 120000); // 120 second timeout

            const response = await fetch('https://api.longcat.chat/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: 'LongCat-Flash-Thinking-2601',
                    messages: messages,
                    max_tokens: 3000,
                    temperature: 0.7
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('API Error:', response.status, errorData);
                throw new Error(`API Error ${response.status}: ${errorData.error?.message || 'Unknown error'}`);
            }

            const data = await response.json();
            let content = data.choices?.[0]?.message?.content || '';

            console.log('AI Raw Response:', content.substring(0, 1000));

            // Helper function to extract JSON from messy responses
            const extractJSON = (text: string): any[] | null => {
                // Remove thinking tokens
                text = text.replace(/<think>[\s\S]*?<\/think>/gi, '');
                text = text.replace(/<\|.*?\|>/g, '');

                // Remove markdown
                text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '');
                text = text.trim();

                // Method 1: Find array by brackets
                const start = text.indexOf('[');
                const end = text.lastIndexOf(']');
                if (start !== -1 && end > start) {
                    try {
                        return JSON.parse(text.substring(start, end + 1));
                    } catch (e) { console.log('Method 1 failed'); }
                }

                // Method 2: Try parsing whole text
                try {
                    const result = JSON.parse(text);
                    if (Array.isArray(result)) return result;
                } catch (e) { console.log('Method 2 failed'); }

                // Method 3: Find objects with nama field
                const objectMatches = text.match(/\{[^{}]*"nama"[^{}]*\}/g);
                if (objectMatches && objectMatches.length > 0) {
                    try {
                        return objectMatches.map(m => JSON.parse(m));
                    } catch (e) { console.log('Method 3 failed'); }
                }

                // Method 4: Fix common JSON issues
                let fixed = text.substring(start, end + 1);
                fixed = fixed.replace(/,\s*]/g, ']').replace(/,\s*}/g, '}');
                try {
                    return JSON.parse(fixed);
                } catch (e) { console.log('Method 4 failed'); }

                return null;
            };

            const nilaiAI = extractJSON(content);

            if (!nilaiAI || nilaiAI.length === 0) {
                console.error('Failed to extract JSON:', content.substring(0, 500));
                throw new Error('Tidak dapat mengekstrak data nilai dari response AI. Coba lagi.');
            }

            console.log('Extracted AI result:', nilaiAI.length, 'items');

            const newDataFormatif = dataFormatif.map((df) => {
                const siswa = siswaList.find(s => s.id === df.siswaId);
                const namaSiswa = siswa?.nama?.toUpperCase() || '';

                const nilaiSiswa = nilaiAI.find((n: { nama: string }) =>
                    namaSiswa.includes(n.nama.toUpperCase()) || n.nama.toUpperCase().includes(namaSiswa)
                );

                if (nilaiSiswa) {
                    const newNilaiTP = nilaiSiswa.nilaiTP.slice(0, identitas.jumlahTP);
                    return { ...df, nilaiTP: newNilaiTP };
                }

                return df;
            });

            setDataFormatif(newDataFormatif);
            setGeneratePrompt('');
            alert(`✅ AI berhasil generate nilai formatif untuk ${siswaList.length} siswa!`);

        } catch (error: any) {
            console.error('Error generating with AI:', error);
            const errorMessage = error.message || error.name || 'Unknown error';
            if (error.name === 'AbortError') {
                alert('❌ Request timeout. Server tidak merespons dalam 60 detik. Coba lagi.');
            } else if (errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError')) {
                alert('❌ Gagal terhubung ke server API. Periksa koneksi internet atau coba lagi nanti.');
            } else if (errorMessage.includes('401')) {
                alert('❌ API Key tidak valid. Periksa di halaman Identitas.');
            } else if (errorMessage.includes('429')) {
                alert('❌ Terlalu banyak request. Tunggu 1 menit lalu coba lagi.');
            } else if (errorMessage.includes('JSON')) {
                alert('❌ Format response AI tidak valid. Coba lagi dengan prompt yang lebih sederhana.');
            } else {
                alert(`❌ Gagal generate: ${errorMessage}`);
            }
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="page-container">
            {/* Print Header */}
            <div className="print-header">
                <h2>DAFTAR NILAI ASESMEN FORMATIF</h2>
                <p>KURIKULUM MERDEKA</p>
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
                            <td><strong>Mata Pelajaran</strong></td>
                            <td>:</td>
                            <td>{identitas.mataPelajaran || '-'}</td>
                            <td></td>
                            <td><strong>Guru Kelas</strong></td>
                            <td>:</td>
                            <td>{identitas.namaGuru || '-'}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div className="page-header no-print">
                <h1>Nilai Formatif</h1>
                <p>Penilaian per Tujuan Pembelajaran untuk umpan balik siswa</p>
            </div>

            {/* Pilih Mata Pelajaran */}
            <div className="card no-print" style={{ marginBottom: '1rem', background: 'linear-gradient(135deg, #3b82f622, #1d4ed822)' }}>
                <h2 className="card-title" style={{ marginBottom: '0.75rem' }}>
                    <Layers size={20} />
                    Pengaturan Penilaian Formatif
                </h2>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div style={{ flex: '1 1 200px' }}>
                        <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.85rem', color: 'var(--muted)' }}>
                            Mata Pelajaran
                        </label>
                        <select
                            className="form-control"
                            value={selectedMapel}
                            onChange={(e) => switchMapel(e.target.value)}
                            style={{ padding: '0.6rem 1rem' }}
                        >
                            {DAFTAR_MAPEL.map(mapel => (
                                <option key={mapel} value={mapel}>{mapel}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ flex: '0 1 150px' }}>
                        <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.85rem', color: 'var(--muted)' }}>
                            Jumlah TP
                        </label>
                        <select
                            className="form-control"
                            value={identitas.jumlahTP}
                            onChange={(e) => setIdentitas({ ...identitas, jumlahTP: parseInt(e.target.value) })}
                            style={{ padding: '0.6rem 1rem' }}
                        >
                            {[3, 4, 5, 6, 7, 8, 9, 10, 12].map(num => (
                                <option key={num} value={num}>{num} TP</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary" onClick={handlePrint}>
                            <Printer size={18} />
                            Cetak Mapel Ini
                        </button>
                        <button className="btn btn-primary" onClick={() => {
                            const allData = getAllMapelData();
                            const mapelWithData = Object.keys(allData).filter(m =>
                                allData[m].formatif.some(f => f.nilaiTP.some(n => n > 0))
                            );
                            if (mapelWithData.length === 0) {
                                alert('Belum ada data nilai untuk dicetak!');
                                return;
                            }
                            alert(`📄 Akan mencetak ${mapelWithData.length} mata pelajaran:\n${mapelWithData.join('\n')}\n\nKlik OK untuk melanjutkan.`);
                            setIsPrintingAll(true);
                            setTimeout(() => {
                                window.print();
                                setIsPrintingAll(false);
                            }, 500);
                        }}>
                            <Layers size={18} />
                            Cetak Semua Mapel
                        </button>
                    </div>
                </div>
            </div>

            <div className="info-box no-print" style={{ marginBottom: '1rem' }}>
                <p>💡 <strong>Catatan:</strong> Asesmen formatif digunakan untuk memantau perkembangan belajar siswa. Nilai ini <strong>tidak</strong> digunakan untuk menentukan kenaikan kelas.</p>
            </div>

            {/* Generate Nilai Card */}
            <div className="card no-print" style={{ marginBottom: '1rem', background: 'linear-gradient(135deg, #10b98122, #059b6922)' }}>
                <h2 className="card-title" style={{ marginBottom: '0.75rem' }}>
                    <Wand2 size={20} />
                    Generate Nilai Formatif dengan AI
                </h2>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div style={{ flex: 1, minWidth: '250px' }}>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Contoh: nilai 75-90 realistis, ada yang perlu bimbingan..."
                            value={generatePrompt}
                            onChange={(e) => setGeneratePrompt(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && generateNilaiWithAI()}
                            style={{ width: '100%', padding: '0.6rem 1rem' }}
                        />
                    </div>

                    {/* Load Preset Button */}
                    <button
                        className="btn"
                        onClick={loadPresetValues}
                        style={{ whiteSpace: 'nowrap', backgroundColor: '#e0e7ff', color: '#4338ca', borderColor: '#c7d2fe' }}
                        title="Load nilai dari data preset (11 siswa)"
                    >
                        <Database size={20} />
                        Load Preset
                    </button>



                    {!hideAI && (
                        <button
                            className="btn btn-primary"
                            onClick={generateNilaiWithAI}
                            disabled={isGenerating}
                        >
                            {isGenerating ? <Loader2 size={20} className="spin" /> : <Wand2 size={20} />}
                            {isGenerating ? 'Generating...' : 'Generate AI'}
                        </button>
                    )}
                </div>



                <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--muted)' }}>
                    <strong>💡 Tips:</strong> Ketik instruksi seperti "nilai 75-90 bervariasi" | "semua tuntas" | "ada yang perlu bimbingan"
                </div>
            </div>

            {/* Template & Import Excel */}
            <div className="card no-print" style={{ marginBottom: '1rem', background: 'linear-gradient(135deg, #8b5cf622, #6366f122)' }}>
                <h2 className="card-title" style={{ marginBottom: '0.75rem' }}>
                    <Download size={20} />
                    Template & Import Data
                </h2>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <button
                        className="btn btn-secondary"
                        onClick={handleDownloadTemplate}
                        disabled={siswaList.length === 0}
                        style={{ opacity: siswaList.length === 0 ? 0.5 : 1 }}
                    >
                        <Download size={18} />
                        Unduh Template Excel
                    </button>

                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImportData}
                        accept=".xlsx,.xls"
                        style={{ display: 'none' }}
                    />

                    <button
                        className="btn btn-primary"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={siswaList.length === 0}
                        style={{ opacity: siswaList.length === 0 ? 0.5 : 1 }}
                    >
                        <Upload size={18} />
                        Import Data dari Excel
                    </button>

                    {siswaList.length === 0 && (
                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--warning)', fontWeight: 500 }}>
                            ⚠️ Tambahkan data siswa terlebih dahulu di halaman Data Siswa
                        </p>
                    )}
                </div>
                <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--muted)' }}>
                    <strong>📝 Cara Pakai:</strong> 1) Unduh template → 2) Isi nilai di Excel → 3) Import kembali ke aplikasi
                </div>
            </div>

            <div className="card">
                <h2 className="card-title no-print">
                    <ClipboardList size={20} />
                    Nilai per Tujuan Pembelajaran (TP)
                </h2>

                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th style={{ width: '40px', textAlign: 'center' }}>No</th>
                                <th style={{ width: '80px', textAlign: 'center' }}>NIS</th>
                                <th style={{ width: '160px' }}>Nama Siswa</th>
                                {Array.from({ length: identitas.jumlahTP }, (_, i) => (
                                    <th key={i} style={{ width: '55px', textAlign: 'center' }}>TP {i + 1}</th>
                                ))}
                                <th style={{ width: '70px', textAlign: 'center' }}>Rata-rata</th>
                                <th style={{ width: '220px' }} className="no-print">Catatan</th>
                                <th className="no-print" style={{ width: '40px' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {siswaList.map((siswa, index) => {
                                const df = dataFormatif.find(d => d.siswaId === siswa.id);
                                const rataRata = df ? hitungRataRataFormatif(df.nilaiTP) : 0;

                                return (
                                    <tr key={siswa.id}>
                                        <td style={{ textAlign: 'center', fontWeight: 600 }}>{index + 1}</td>
                                        <td>
                                            <input
                                                type="text"
                                                placeholder="NIS"
                                                value={siswa.nis}
                                                onChange={(e) => handleSiswaChange(siswa.id, 'nis', e.target.value)}
                                            />
                                        </td>
                                        <td>
                                            <input
                                                type="text"
                                                className="name-input"
                                                placeholder="Nama siswa"
                                                value={siswa.nama}
                                                onChange={(e) => handleSiswaChange(siswa.id, 'nama', e.target.value)}
                                            />
                                        </td>
                                        {(df?.nilaiTP || []).map((nilai, tpIndex) => (
                                            <td key={tpIndex}>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    placeholder="-"
                                                    value={nilai || ''}
                                                    onChange={(e) => handleNilaiChange(siswa.id, tpIndex, e.target.value)}
                                                />
                                            </td>
                                        ))}
                                        <td>
                                            <div className="nilai-akhir" style={{ fontSize: '0.95rem' }}>
                                                {rataRata > 0 ? rataRata.toFixed(1) : '-'}
                                            </div>
                                        </td>
                                        <td className="no-print">
                                            <input
                                                type="text"
                                                className="name-input"
                                                placeholder="Catatan guru..."
                                                value={df?.catatan || ''}
                                                onChange={(e) => handleCatatanChange(siswa.id, e.target.value)}
                                                style={{ fontSize: '0.85rem', width: '100%', minWidth: '180px' }}
                                            />
                                        </td>
                                        <td className="no-print">
                                            <button
                                                className="btn btn-danger"
                                                onClick={() => removeSiswa(siswa.id)}
                                                title="Hapus"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <div className="btn-group no-print">
                    <button className="btn btn-warning" onClick={handlePrint}>
                        <Printer size={20} />
                        Cetak
                    </button>
                </div>
            </div>

            {/* Print Keterangan */}
            <div className="print-keterangan">
                <p><strong>Keterangan:</strong> TP = Tujuan Pembelajaran</p>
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
                    <p>{identitas.alamatSekolah || identitas.namaSekolah || '.....................'}, {formatTanggal(identitas.tanggal)}</p>
                    <p>Guru Kelas,</p>
                    <div className="signature-space"></div>
                    <p className="signature-line"><u>{identitas.namaGuru || '.....................'}</u></p>
                    <p className="signature-nip">NIP. {identitas.nipGuru || '-'}</p>
                </div>
            </div>
        </div>
    );
}

export default function NilaiFormatifPage() {
    return (
        <AppLayout>
            <NilaiFormatifContent />
        </AppLayout>
    );
}
