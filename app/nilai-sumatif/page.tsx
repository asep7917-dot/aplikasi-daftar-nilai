'use client';

import { useState, useRef } from 'react';
import { FileText, Trash2, FileSpreadsheet, Printer, Wand2, Loader2, ChevronDown, Layers, Image, X, Database, Download, Upload, RefreshCw } from 'lucide-react';
import { useNilai, DAFTAR_MAPEL } from '@/lib/NilaiContext';
import {
    hitungNilaiAkhirSumatif,
    getPredikat,
    getDeskripsiPredikat,
    generateDeskripsiCapaian,
    formatTanggal
} from '@/lib/utils';
import { exportToExcel } from '@/lib/export-excel';
import { downloadNilaiSumatifTemplate, importNilaiSumatifFromExcel } from '@/lib/nilai-excel';
import { getApiKey } from '@/lib/api-config';
import { PRESET_NILAI, PRESET_SISWA, applyPresetValues } from '@/lib/preset-data';
import AppLayout from '@/components/AppLayout';

function NilaiSumatifContent() {
    const {
        identitas,
        setIdentitas,
        siswaList,
        setSiswaList,
        dataSumatif,
        setDataSumatif,
        removeSiswa,
        selectedMapel,
        switchMapel,
        getAllMapelData,
        saveData,
        lastSaved,
        setSelectedMapel,
        getKKTPForMapel,
        setKKTPForMapel,
        dataPerMapel,
        hideAI
    } = useNilai();

    // Print styles
    const printStyles = `
        @media print {
            .table-container {
                overflow: visible !important;
            }
            .table {
                width: 100% !important;
                border-collapse: collapse !important;
                margin-bottom: 5px !important;
            }
            .table th {
                background-color: #1e3a8a !important; /* Blue-900 */
                color: white !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                border: 1px solid #000 !important;
                font-size: 10pt !important;
                padding: 4px !important;
                height: 30px !important;
                vertical-align: middle !important;
            }
            .table td {
                border: 1px solid #000 !important;
                font-size: 10pt !important;
                padding: 2px 4px !important;
                color: #000 !important;
                height: 22px !important;
                vertical-align: middle !important;
            }
            /* Hide input styling in print */
            .table input {
                border: none !important;
                background: transparent !important;
                text-align: center !important;
                width: 100% !important;
                font-size: 10pt !important;
                color: #000 !important;
                padding: 0 !important;
                margin: 0 !important;
                height: auto !important;
            }
            .table input.name-input {
                text-align: left !important;
            }
            
            /* Header Style with Double Border */
            .print-header {
                text-align: center !important;
                margin-bottom: 15px !important;
                border-bottom: 3px double #000 !important;
                padding-bottom: 5px !important;
            }
            .print-header h2 {
                color: #000 !important;
                font-size: 14pt !important;
                margin: 0 !important;
                font-weight: bold !important;
                text-transform: uppercase !important;
                border: none !important;
            }
            .print-header p {
                color: #000 !important;
                font-size: 11pt !important;
                margin: 0 !important;
            }

            /* Identity Table - Clean, No Borders */
            .print-identitas table {
                width: 100% !important;
                margin-bottom: 15px !important;
                border: none !important;
            }
            .print-identitas td {
                border: none !important;
                padding: 2px !important;
                font-size: 10pt !important;
                vertical-align: top !important;
            }

            .predikat {
                border: 1px solid #000 !important;
                color: #000 !important;
                font-weight: bold;
                padding: 2px 8px !important;
                border-radius: 4px !important;
                display: inline-block !important;
                font-size: 9pt !important;
            }
            .predikat-a { background-color: #dcfce7 !important; } 
            .predikat-b { background-color: #dbeafe !important; } 
            .predikat-c { background-color: #fef9c3 !important; } 
            
            /* Hide non-print elements */
            .no-print { display: none !important; }
            
            /* Show hidden print elements */
            .print-keterangan { display: block !important; }
            
            /* Table Keterangan Styles */
            .table-keterangan {
                width: 100% !important;
                border-collapse: collapse !important;
                margin-top: 10px !important;
            }
            .table-keterangan td {
                border: 1px solid #000 !important;
                padding: 4px 8px !important;
                font-size: 9pt !important;
                color: #000 !important;
            }
            /* Helper class to hide on screen but show on print if needed */
            .screen-only {
                display: block;
            }
            @media print {
                .screen-only { display: none !important; }
            }
        }
        
        /* Screen styles */
        .print-keterangan {
            display: none; /* Default hidden on screen */
        }
    `;

    const [generatePrompt, setGeneratePrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isPrintingAll, setIsPrintingAll] = useState(false);
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const printAllRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const excelFileInputRef = useRef<HTMLInputElement>(null);

    // Handle image upload
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                alert('Ukuran gambar maksimal 5MB!');
                return;
            }

            const reader = new FileReader();
            reader.onload = () => {
                const base64 = reader.result as string;
                setUploadedImage(base64);
                setImagePreview(base64);
            };
            reader.readAsDataURL(file);
        }
    };

    // Remove uploaded image
    const removeImage = () => {
        setUploadedImage(null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSiswaChange = (id: string, field: 'nis' | 'nama', value: string) => {
        setSiswaList(siswaList.map(s => s.id === id ? { ...s, [field]: value } : s));
    };

    const handleSLMChange = (siswaId: string, lmIndex: number, value: string) => {
        const numValue = value === '' ? 0 : Math.min(100, Math.max(0, parseInt(value) || 0));

        setDataSumatif(dataSumatif.map(ds => {
            if (ds.siswaId !== siswaId) return ds;

            const newNilaiSLM = [...ds.nilaiSLM];
            newNilaiSLM[lmIndex] = numValue;

            const nilaiAkhir = hitungNilaiAkhirSumatif(newNilaiSLM, ds.nilaiSTS || 0, ds.nilaiSAS);
            const predikat = getPredikat(nilaiAkhir, identitas.kktp);
            const siswa = siswaList.find(s => s.id === siswaId);
            const deskripsi = generateDeskripsiCapaian(siswa?.nama || '', predikat, identitas.mataPelajaran);

            return { ...ds, nilaiSLM: newNilaiSLM, nilaiAkhir, predikat, deskripsi };
        }));
    };

    const handleSTSChange = (siswaId: string, value: string) => {
        const numValue = value === '' ? 0 : Math.min(100, Math.max(0, parseInt(value) || 0));

        setDataSumatif(dataSumatif.map(ds => {
            if (ds.siswaId !== siswaId) return ds;

            const nilaiAkhir = hitungNilaiAkhirSumatif(ds.nilaiSLM, numValue, ds.nilaiSAS);
            const predikat = getPredikat(nilaiAkhir, identitas.kktp);
            const siswa = siswaList.find(s => s.id === siswaId);
            const deskripsi = generateDeskripsiCapaian(siswa?.nama || '', predikat, identitas.mataPelajaran);

            return { ...ds, nilaiSTS: numValue, nilaiAkhir, predikat, deskripsi };
        }));
    };

    const handleSASChange = (siswaId: string, value: string) => {
        const numValue = value === '' ? 0 : Math.min(100, Math.max(0, parseInt(value) || 0));

        setDataSumatif(dataSumatif.map(ds => {
            if (ds.siswaId !== siswaId) return ds;

            const nilaiAkhir = hitungNilaiAkhirSumatif(ds.nilaiSLM, ds.nilaiSTS || 0, numValue);
            const predikat = getPredikat(nilaiAkhir, identitas.kktp);
            const siswa = siswaList.find(s => s.id === siswaId);
            const deskripsi = generateDeskripsiCapaian(siswa?.nama || '', predikat, identitas.mataPelajaran);

            return { ...ds, nilaiSAS: numValue, nilaiAkhir, predikat, deskripsi };
        }));
    };

    // Refresh semua predikat ke sistem baru (T/BT)
    const refreshPredikat = () => {
        setDataSumatif(dataSumatif.map(ds => {
            const nilaiAkhir = hitungNilaiAkhirSumatif(ds.nilaiSLM, ds.nilaiSTS || 0, ds.nilaiSAS);
            const predikat = getPredikat(nilaiAkhir, identitas.kktp);
            const siswa = siswaList.find(s => s.id === ds.siswaId);
            const deskripsi = generateDeskripsiCapaian(siswa?.nama || '', predikat, identitas.mataPelajaran);
            return { ...ds, nilaiAkhir, predikat, deskripsi };
        }));
        alert('✅ Predikat berhasil diupdate ke sistem T/BT!');
    };

    // Load preset values from leger
    const loadPresetValues = () => {
        const preset = PRESET_NILAI[selectedMapel];
        if (!preset) {
            alert(`Preset tidak tersedia untuk ${selectedMapel}`);
            return;
        }

        if (!confirm(`Load nilai preset untuk ${selectedMapel}?\n\nNilai yang ada akan ditimpa dengan nilai dari leger.`)) {
            return;
        }

        const presetData = applyPresetValues(selectedMapel, siswaList, dataSumatif, identitas.jumlahLM);
        setDataSumatif(presetData);
        alert(`✅ Berhasil memuat preset nilai ${selectedMapel} untuk ${presetData.length} siswa!`);
    };

    // Download template Excel
    const handleDownloadTemplate = () => {
        if (siswaList.length === 0) {
            alert('⚠️ Tambahkan data siswa terlebih dahulu di halaman Data Siswa!');
            return;
        }
        downloadNilaiSumatifTemplate(siswaList, identitas, selectedMapel);
    };

    // Import data dari Excel
    const handleImportExcelData = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (siswaList.length === 0) {
            alert('⚠️ Tambahkan data siswa terlebih dahulu!');
            e.target.value = '';
            return;
        }

        const result = await importNilaiSumatifFromExcel(file, siswaList, identitas.jumlahLM, selectedMapel);

        if (result.success) {
            setDataSumatif(result.data);
            alert(result.message);
        } else {
            alert(result.message);
        }

        e.target.value = '';
    };

    // Generate nilai menggunakan AI
    const generateNilaiWithAI = async () => {
        if (!generatePrompt.trim() && !uploadedImage) {
            alert('Masukkan instruksi atau upload gambar acuan nilai!');
            return;
        }

        setIsGenerating(true);

        try {
            // Siapkan data siswa untuk dikirim ke AI
            const daftarSiswa = siswaList.map((s, i) => `${i + 1}. ${s.nama} (NIS: ${s.nis})`).join('\n');
            const jumlahLM = identitas.jumlahLM;

            let prompt = `Anda adalah guru mata pelajaran ${identitas.mataPelajaran || 'Matematika'} kelas ${identitas.kelas || '6'} SD.

DAFTAR SISWA:
${daftarSiswa}

${uploadedImage ? `GAMBAR ACUAN:
Gambar yang diupload berisi contoh nilai atau data yang harus dijadikan acuan untuk generate nilai.
Analisis gambar tersebut dan gunakan sebagai referensi untuk membuat nilai.

` : ''}INSTRUKSI DARI GURU:
"${generatePrompt || 'Buat nilai berdasarkan gambar yang diupload'}"

TUGAS:
Generate nilai Sumatif Lingkup Materi (SLM) untuk ${jumlahLM} lingkup materi dan nilai Sumatif Akhir Semester (SAS) untuk setiap siswa.

ATURAN PENTING:
1. Nilai minimal 60, maksimal 100
2. Buat nilai yang REALISTIS dan bervariasi antar siswa
3. Ikuti instruksi guru dengan tepat
4. Nilai harus masuk akal (tidak semua sama persis)
5. KKTP = ${identitas.kktp}, jadi pertimbangkan ketuntasan
${uploadedImage ? '6. Jika ada gambar, gunakan nilai dari gambar tersebut sebagai acuan\n7. Cocokkan nama siswa dari gambar dengan daftar siswa yang diberikan' : ''}

FORMAT OUTPUT (JSON array):
[
  {"nama": "NAMA SISWA", "slm": [nilai1, nilai2, ...], "sas": nilai},
  ...
]

PENTING: Jawab HANYA dengan JSON array valid, tanpa teks tambahan atau markdown.`;

            // Prepare messages based on whether image is uploaded
            let messages: any[] = [
                {
                    role: 'system',
                    content: 'Anda adalah asisten guru yang membantu membuat nilai siswa. Jika ada gambar, analisis gambar tersebut untuk mendapatkan nilai. Selalu jawab dengan JSON valid tanpa markdown.'
                }
            ];

            if (uploadedImage) {
                // Use vision-capable model with image
                messages.push({
                    role: 'user',
                    content: [
                        {
                            type: 'image_url',
                            image_url: {
                                url: uploadedImage
                            }
                        },
                        {
                            type: 'text',
                            text: prompt
                        }
                    ]
                });
            } else {
                messages.push({ role: 'user', content: prompt });
            }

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
                text = text.replace(/<\|.*?\|>/g, ''); // Remove other special tokens

                // Remove markdown
                text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '');
                text = text.trim();

                // Method 1: Find array by brackets
                const start = text.indexOf('[');
                const end = text.lastIndexOf(']');
                if (start !== -1 && end > start) {
                    try {
                        const jsonStr = text.substring(start, end + 1);
                        return JSON.parse(jsonStr);
                    } catch (e) {
                        console.log('Method 1 failed:', e);
                    }
                }

                // Method 2: Try parsing the whole cleaned text
                try {
                    const result = JSON.parse(text);
                    if (Array.isArray(result)) return result;
                } catch (e) {
                    console.log('Method 2 failed:', e);
                }

                // Method 3: Find objects with regex and build array
                const objectMatches = text.match(/\{[^{}]*"nama"[^{}]*\}/g);
                if (objectMatches && objectMatches.length > 0) {
                    try {
                        const arr = objectMatches.map(m => JSON.parse(m));
                        return arr;
                    } catch (e) {
                        console.log('Method 3 failed:', e);
                    }
                }

                // Method 4: Fix common JSON issues and retry
                let fixed = text.substring(start, end + 1);
                fixed = fixed.replace(/,\s*]/g, ']'); // trailing comma
                fixed = fixed.replace(/,\s*}/g, '}'); // trailing comma in objects
                fixed = fixed.replace(/(\w+):/g, '"$1":'); // unquoted keys
                try {
                    return JSON.parse(fixed);
                } catch (e) {
                    console.log('Method 4 failed:', e);
                }

                return null;
            };

            const nilaiAI = extractJSON(content);

            if (!nilaiAI || nilaiAI.length === 0) {
                console.error('Failed to extract JSON from:', content.substring(0, 500));
                // Show what AI returned in the error message for debugging
                const preview = content.substring(0, 200).replace(/\n/g, ' ');
                throw new Error(`AI Response (preview): "${preview}..." - Coba generate lagi atau gunakan prompt lebih sederhana.`);
            }

            console.log('Extracted AI result:', nilaiAI.length, 'items');
            console.log('Sample item:', JSON.stringify(nilaiAI[0]));

            console.log('Parsed AI result:', nilaiAI.length, 'items');

            // Update data sumatif berdasarkan hasil AI
            let matched = 0;
            const newDataSumatif = dataSumatif.map((ds) => {
                const siswa = siswaList.find(s => s.id === ds.siswaId);
                const namaSiswa = siswa?.nama?.toUpperCase() || '';

                // Cari nilai dari AI dengan berbagai cara matching
                const nilaiSiswa = nilaiAI.find((n: { nama: string }) => {
                    const aiNama = (n.nama || '').toUpperCase();
                    return namaSiswa.includes(aiNama) || aiNama.includes(namaSiswa) ||
                        namaSiswa.split(' ')[0] === aiNama.split(' ')[0];
                });

                if (nilaiSiswa && Array.isArray(nilaiSiswa.slm) && nilaiSiswa.sas !== undefined) {
                    matched++;
                    const newNilaiSLM = nilaiSiswa.slm.slice(0, identitas.jumlahLM).map((v: any) =>
                        typeof v === 'number' ? v : parseInt(v) || 0
                    );
                    const nilaiSAS = typeof nilaiSiswa.sas === 'number' ? nilaiSiswa.sas : parseInt(nilaiSiswa.sas) || 0;

                    const nilaiAkhir = hitungNilaiAkhirSumatif(newNilaiSLM, nilaiSAS);
                    const predikat = getPredikat(nilaiAkhir, identitas.kktp);
                    const deskripsi = generateDeskripsiCapaian(siswa?.nama || '', predikat, identitas.mataPelajaran);

                    return { ...ds, nilaiSLM: newNilaiSLM, nilaiSAS, nilaiAkhir, predikat, deskripsi };
                }

                return ds;
            });

            console.log(`Matched ${matched}/${siswaList.length} students`);

            if (matched === 0) {
                console.error('No matches found. AI response:', nilaiAI);
                throw new Error('Tidak ada siswa yang cocok dengan hasil AI. Pastikan nama siswa sesuai.');
            }

            setDataSumatif(newDataSumatif);
            setGeneratePrompt('');
            removeImage();
            alert(`✅ AI berhasil generate nilai untuk ${siswaList.length} siswa!${uploadedImage ? ' (dengan gambar acuan)' : ''}`);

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

    const handleExportExcel = () => exportToExcel(siswaList, dataSumatif, identitas);

    // Professional Print Function using window.open()
    const handlePrint = () => {
        const jumlahLM = identitas.jumlahLM || 4;
        const slmColumns = Array.from({ length: jumlahLM }, (_, i) => i + 1);

        const tableRows = siswaList.map((siswa, idx) => {
            const sumatifData = dataSumatif.find(ds => ds.siswaId === siswa.id);
            const nilaiSLM = sumatifData?.nilaiSLM || [];
            const nilaiSTS = sumatifData?.nilaiSTS || 0;
            const nilaiSAS = sumatifData?.nilaiSAS || 0;
            const nilaiAkhir = sumatifData?.nilaiAkhir || 0;
            const predikat = sumatifData?.predikat || '-';

            return `
                <tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    <td>${siswa.nis || '-'}</td>
                    <td>${siswa.nama}</td>
                    ${slmColumns.map(lm => `<td style="text-align:center;">${nilaiSLM[lm - 1] || '-'}</td>`).join('')}
                    <td style="text-align:center;">${nilaiSTS || '-'}</td>
                    <td style="text-align:center;">${nilaiSAS || '-'}</td>
                    <td style="text-align:center;font-weight:bold;">${nilaiAkhir > 0 ? nilaiAkhir.toFixed(0) : '-'}</td>
                    <td style="text-align:center;"><span class="predikat predikat-${predikat.toLowerCase()}">${predikat}</span></td>
                    <td style="text-align:center;">${nilaiAkhir > 0 ? getDeskripsiPredikat(predikat) : '-'}</td>
                </tr>
            `;
        }).join('');

        const printHTML = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Nilai Sumatif - ${selectedMapel}</title>
    <style>
        @page { size: 330mm 215mm; margin: 10mm; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; font-size: 9pt; line-height: 1.3; color: #000; }
        .header { text-align: center; margin-bottom: 10pt; border-bottom: 2pt double #000; padding-bottom: 5pt; }
        .header h1 { font-size: 14pt; font-weight: bold; margin-bottom: 2pt; text-transform: uppercase; }
        .header p { font-size: 10pt; }
        .identitas { margin-bottom: 8pt; }
        .identitas table { width: auto; }
        .identitas td { padding: 2pt 4pt; vertical-align: top; }
        .data-table { width: 100%; border-collapse: collapse; font-size: 7pt; }
        .data-table th, .data-table td { border: 0.5pt solid #333; padding: 3pt; vertical-align: middle; }
        .data-table th { background: #1e3a8a; color: white; font-weight: bold; text-align: center; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .data-table thead { display: table-header-group; }
        .data-table tr { page-break-inside: avoid; }
        .predikat { padding: 2pt 6pt; border-radius: 3pt; font-weight: bold; border: 0.5pt solid #333; }
        .predikat-a { background: #dcfce7; }
        .predikat-b { background: #dbeafe; }
        .predikat-c { background: #fef9c3; }
        .predikat-d { background: #fee2e2; }
        .keterangan { margin-top: 8pt; font-size: 8pt; }
        .signature { display: flex; justify-content: space-between; margin-top: 15pt; page-break-inside: avoid; }
        .signature .left, .signature .right { width: 45%; }
        .signature .right { text-align: right; }
        .signature p { margin: 0 0 2pt 0; line-height: 1.4; }
        .signature .space { height: 50pt; }
    </style>
</head>
<body>
    <div class="header">
        <h1>DAFTAR NILAI ASESMEN SUMATIF</h1>
        <p>KURIKULUM MERDEKA</p>
    </div>
    <div class="identitas">
        <table>
            <tr><td><strong>Nama Sekolah</strong></td><td>:</td><td>${identitas.namaSekolah || '-'}</td><td style="width:30pt"></td><td><strong>Semester</strong></td><td>:</td><td>${identitas.semester}</td></tr>
            <tr><td><strong>Kelas/Fase</strong></td><td>:</td><td>${identitas.kelas || '-'} / Fase ${identitas.fase}</td><td></td><td><strong>Tahun Ajaran</strong></td><td>:</td><td>${identitas.tahunAjaran}</td></tr>
            <tr><td><strong>Mata Pelajaran</strong></td><td>:</td><td>${selectedMapel}</td><td></td><td><strong>KKTP</strong></td><td>:</td><td>${getKKTPForMapel(selectedMapel)}</td></tr>
        </table>
    </div>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width:20pt" rowspan="2">No</th>
                <th style="width:50pt" rowspan="2">NIS</th>
                <th style="min-width:100pt" rowspan="2">Nama Siswa</th>
                <th colspan="${jumlahLM}">SLM (40%)</th>
                <th style="width:35pt" rowspan="2">STS</th>
                <th style="width:35pt" rowspan="2">SAS</th>
                <th style="width:40pt" rowspan="2">NA</th>
                <th style="width:35pt" rowspan="2">Predikat</th>
                <th style="width:60pt" rowspan="2">Ket</th>
            </tr>
            <tr>
                ${slmColumns.map(lm => `<th style="width:30pt">${lm}</th>`).join('')}
            </tr>
        </thead>
        <tbody>
            ${tableRows || '<tr><td colspan="${6 + jumlahLM}" style="text-align:center;">Belum ada data</td></tr>'}
        </tbody>
    </table>
    <div class="keterangan">
        <strong>Keterangan:</strong> SLM = Sumatif Lingkup Materi (40%) | STS = Sumatif Tengah Semester (20%) | SAS = Sumatif Akhir Semester (40%) | KKTP = ${getKKTPForMapel(selectedMapel)}
    </div>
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

    // Render semua mapel untuk print all
    const renderPrintAllMapel = () => {
        const allData = getAllMapelData();
        const mapelWithData = Object.keys(allData).filter(m =>
            allData[m].sumatif.some(s => s.nilaiSAS > 0 || s.nilaiSLM.some(n => n > 0))
        );

        return mapelWithData.map((mapel, mapelIndex) => {
            const mapelData = allData[mapel];
            // Pastikan jumlah LM konsisten antara header dan body untuk mapel ini
            const jumlahLM = mapelData.jumlahLM || identitas.jumlahLM || 4;

            return (
                <div key={mapel} className="print-mapel-page" style={{ pageBreakAfter: mapelIndex < mapelWithData.length - 1 ? 'always' : 'auto' }}>
                    {/* Header per mapel */}
                    <div className="print-header">
                        <h2>DAFTAR NILAI ASESMEN SUMATIF</h2>
                        <p>KURIKULUM MERDEKA</p>
                    </div>

                    {/* Identitas per mapel */}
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
                                    <td><strong style={{ color: '#1e3a8a' }}>{mapel}</strong></td>
                                    <td></td>
                                    <td><strong>Guru Kelas</strong></td>
                                    <td>:</td>
                                    <td>{identitas.namaGuru || '-'}</td>
                                </tr>
                                <tr>
                                    <td><strong>KKTP</strong></td>
                                    <td>:</td>
                                    <td>{getKKTPForMapel(mapel)}</td>
                                    <td></td>
                                    <td></td>
                                    <td></td>
                                    <td></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Tabel nilai per mapel */}
                    <table className="table" style={{ width: '100%', marginBottom: '10pt' }}>
                        <thead>
                            <tr>
                                <th style={{ textAlign: 'center' }}>No</th>
                                <th style={{ textAlign: 'center' }}>NIS</th>
                                <th style={{ textAlign: 'left' }}>Nama Siswa</th>
                                {Array.from({ length: jumlahLM }, (_, i) => (
                                    <th key={i} style={{ textAlign: 'center' }}>SLM {i + 1}</th>
                                ))}
                                <th style={{ textAlign: 'center' }}>STS</th>
                                <th style={{ textAlign: 'center' }}>SAS</th>
                                <th style={{ textAlign: 'center' }}>Nilai Akhir</th>
                                <th style={{ textAlign: 'center' }}>Predikat</th>
                                <th style={{ textAlign: 'center' }}>Ket.</th>
                            </tr>
                        </thead>
                        <tbody>
                            {siswaList.map((siswa, index) => {
                                const sumatif = mapelData.sumatif.find(s => s.siswaId === siswa.id);
                                const nilaiAkhir = sumatif ? hitungNilaiAkhirSumatif(sumatif.nilaiSLM, sumatif.nilaiSTS || 0, sumatif.nilaiSAS) : 0;
                                const predikat = getPredikat(nilaiAkhir, identitas.kktp);

                                return (
                                    <tr key={siswa.id}>
                                        <td style={{ textAlign: 'center' }}>{index + 1}</td>
                                        <td style={{ textAlign: 'center' }}>{siswa.nis || '-'}</td>
                                        <td>{siswa.nama || '-'}</td>
                                        {sumatif?.nilaiSLM.slice(0, jumlahLM).map((nilai, i) => (
                                            <td key={i} style={{ textAlign: 'center' }}>{nilai || '-'}</td>
                                        ))}
                                        {/* Jika data SLM kurang dari jumlahLM, isi dengan '-' */}
                                        {Array.from({ length: Math.max(0, jumlahLM - (sumatif?.nilaiSLM.length || 0)) }).map((_, i) => (
                                            <td key={`empty-${i}`} style={{ textAlign: 'center' }}>-</td>
                                        ))}
                                        <td style={{ textAlign: 'center' }}>{sumatif?.nilaiSTS || '-'}</td>
                                        <td style={{ textAlign: 'center' }}>{sumatif?.nilaiSAS || '-'}</td>
                                        <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{nilaiAkhir > 0 ? nilaiAkhir.toFixed(1) : '-'}</td>
                                        <td style={{ textAlign: 'center' }}>
                                            <span className={`predikat predikat-${predikat.toLowerCase()}`}>{predikat}</span>
                                        </td>
                                        <td style={{ textAlign: 'center', fontSize: '0.8rem' }}>
                                            {nilaiAkhir > 0 ? getDeskripsiPredikat(predikat) : '-'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    {/* Keterangan - Reverted to Text */}
                    <div className="print-keterangan" style={{ marginBottom: '8pt' }}>
                        <p style={{ margin: 0, fontSize: '10pt' }}>
                            <strong>Keterangan:</strong> SLM = Sumatif Lingkup Materi (40%) | STS = Sumatif Tengah Semester (20%) | SAS = Sumatif Akhir Semester (40%) | KKTP = {getKKTPForMapel(mapel)}
                        </p>
                    </div>

                    {/* Signature */}
                    <div className="print-signature-dual" style={{ display: 'flex' }}>
                        <div className="sig-left">
                            <p>Mengetahui,</p>
                            <p>Kepala Sekolah</p>
                            <div className="signature-space" style={{ height: '40pt' }}></div>
                            <p><u>{identitas.namaKepsek || '________________________'}</u></p>
                            <p>NIP. {identitas.nipKepsek || ''}</p>
                        </div>
                        <div className="sig-right" style={{ textAlign: 'right' }}>
                            <p>{identitas.alamatSekolah || '.....................'}, {formatTanggal(identitas.tanggal)}</p>
                            <p>Guru Kelas,</p>
                            <div className="signature-space" style={{ height: '40pt' }}></div>
                            <p><u>{identitas.namaGuru || '.....................'}</u></p>
                            <p>NIP. {identitas.nipGuru || '-'}</p>
                        </div>
                    </div>
                </div>
            );
        });
    };

    return (
        <div className="page-container">
            <style>{printStyles}</style>

            {/* Print All Mapel Section - Hidden on screen, shown when printing all */}
            {isPrintingAll && (
                <div className="print-all-mapel">
                    {renderPrintAllMapel()}
                </div>
            )}

            {/* Normal Content - COMPLETELY REMOVED from DOM when printing all to prevent duplicates */}
            {!isPrintingAll && (
                <div className="normal-view-container">
                    {/* Print Header */}
                    <div className="print-header">
                        <h2>DAFTAR NILAI ASESMEN SUMATIF</h2>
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
                                <tr>
                                    <td><strong>KKTP</strong></td>
                                    <td>:</td>
                                    <td>{getKKTPForMapel(selectedMapel)}</td>
                                    <td></td>
                                    <td></td>
                                    <td></td>
                                    <td></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="page-header no-print">
                        <h1>Nilai Sumatif</h1>
                        <p>Penilaian SLM (Sumatif Lingkup Materi) dan SAS (Sumatif Akhir Semester)</p>
                    </div>

                    {/* Pilih Mata Pelajaran */}
                    <div className="card no-print" style={{ marginBottom: '1rem', background: 'linear-gradient(135deg, #3b82f622, #1d4ed822)' }}>
                        <h2 className="card-title" style={{ marginBottom: '0.75rem' }}>
                            <Layers size={20} />
                            Pengaturan Penilaian Sumatif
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
                                    Jumlah SLM
                                </label>
                                <select
                                    className="form-control"
                                    value={identitas.jumlahLM}
                                    onChange={(e) => setIdentitas({ ...identitas, jumlahLM: parseInt(e.target.value) })}
                                    style={{ padding: '0.6rem 1rem' }}
                                >
                                    {[2, 3, 4, 5, 6, 7, 8].map(num => (
                                        <option key={num} value={num}>{num} SLM</option>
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
                                        allData[m].sumatif.some(s => s.nilaiSAS > 0 || s.nilaiSLM.some(n => n > 0))
                                    );
                                    if (mapelWithData.length === 0) {
                                        alert('Belum ada data nilai untuk dicetak!');
                                        return;
                                    }
                                    alert(`📄 Akan mencetak ${mapelWithData.length} mata pelajaran:\n${mapelWithData.join('\n')}\n\nKlik OK untuk melanjutkan, lalu cetak dari menu print browser.`);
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
                        <p>📊 <strong>Pembobotan:</strong> SLM = 40% | STS = 20% | SAS = 40% | KKTP = {getKKTPForMapel(selectedMapel)}</p>
                    </div>

                    {/* Generate Nilai Card */}
                    <div className="card no-print" style={{ marginBottom: '1rem', background: 'linear-gradient(135deg, #667eea22, #764ba222)' }}>
                        <h2 className="card-title" style={{ marginBottom: '0.75rem' }}>
                            <Wand2 size={20} />
                            Generate Nilai dengan AI
                        </h2>
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                            <div style={{ flex: 1, minWidth: '250px' }}>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Contoh: nilai realistis 75-90, Muhammad Iqbal tertinggi..."
                                    value={generatePrompt}
                                    onChange={(e) => setGeneratePrompt(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && generateNilaiWithAI()}
                                    style={{ width: '100%', padding: '0.6rem 1rem' }}
                                />
                            </div>

                            {/* Load Preset Button */}
                            <button
                                className="btn btn-secondary"
                                onClick={loadPresetValues}
                                style={{ whiteSpace: 'nowrap', backgroundColor: '#e0e7ff', color: '#4338ca', borderColor: '#c7d2fe' }}
                                title="Load nilai dari data leger (11 siswa)"
                            >
                                <Database size={20} />
                                Load Preset
                            </button>

                            {/* Refresh Predikat Button */}
                            <button
                                className="btn btn-secondary"
                                onClick={refreshPredikat}
                                style={{ whiteSpace: 'nowrap', backgroundColor: '#dcfce7', color: '#166534', borderColor: '#bbf7d0' }}
                                title="Update predikat dari A/B/C/D ke T/BT (Tuntas/Belum Tuntas)"
                            >
                                <RefreshCw size={20} />
                                Refresh Predikat
                            </button>

                            {/* Image Upload Button */}
                            <input
                                type="file"
                                ref={fileInputRef}
                                accept="image/*"
                                onChange={handleImageUpload}
                                style={{ display: 'none' }}
                            />
                            <button
                                className="btn btn-secondary"
                                onClick={() => fileInputRef.current?.click()}
                                style={{ whiteSpace: 'nowrap' }}
                                title="Upload gambar nilai sebagai acuan"
                            >
                                <Image size={20} />
                                {imagePreview ? 'Ganti Gambar' : 'Upload Gambar'}
                            </button>

                            {!hideAI && (
                                <button
                                    className="btn btn-primary"
                                    onClick={generateNilaiWithAI}
                                    disabled={isGenerating}
                                    style={{ whiteSpace: 'nowrap' }}
                                >
                                    {isGenerating ? <Loader2 size={20} className="spin" /> : <Wand2 size={20} />}
                                    {isGenerating ? 'Generating...' : 'Generate AI'}
                                </button>
                            )}
                        </div>

                        {/* Image Preview */}
                        {imagePreview && (
                            <div style={{ marginTop: '1rem', position: 'relative', display: 'inline-block' }}>
                                <div style={{
                                    border: '2px solid var(--primary)',
                                    borderRadius: '0.5rem',
                                    overflow: 'hidden',
                                    display: 'inline-block',
                                    position: 'relative'
                                }}>
                                    <img
                                        src={imagePreview}
                                        alt="Preview"
                                        style={{
                                            maxHeight: '150px',
                                            maxWidth: '300px',
                                            display: 'block'
                                        }}
                                    />
                                    <button
                                        onClick={removeImage}
                                        style={{
                                            position: 'absolute',
                                            top: '4px',
                                            right: '4px',
                                            background: 'rgba(239, 68, 68, 0.9)',
                                            border: 'none',
                                            borderRadius: '50%',
                                            width: '24px',
                                            height: '24px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            color: 'white'
                                        }}
                                        title="Hapus gambar"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                                <p style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                                    📷 Gambar akan dianalisis AI untuk generate nilai
                                </p>
                            </div>
                        )}

                        <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--muted)' }}>
                            <strong>💡 Tips:</strong> Upload foto daftar nilai lama, atau ketik instruksi seperti "nilai 80-95 realistis" | "semua tuntas di atas 75"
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
                                ref={excelFileInputRef}
                                onChange={handleImportExcelData}
                                accept=".xlsx,.xls"
                                style={{ display: 'none' }}
                            />

                            <button
                                className="btn btn-primary"
                                onClick={() => excelFileInputRef.current?.click()}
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
                            <strong>📝 Cara Pakai:</strong> 1) Unduh template → 2) Isi nilai SLM & SAS di Excel → 3) Import kembali ke aplikasi
                        </div>
                    </div>

                    {/* KKTP Section */}
                    <div className="card no-print" style={{ marginBottom: '1rem', background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(234, 179, 8, 0.1) 100%)' }}>
                        <h2 className="card-title" style={{ marginBottom: '0.75rem' }}>
                            📊 Pengaturan KKTP
                        </h2>
                        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                            {/* KKTP Default */}
                            <div style={{ minWidth: '200px' }}>
                                <label style={{ fontWeight: 600, fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>
                                    KKTP Default
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={identitas.kktp}
                                    onChange={(e) => setIdentitas({ ...identitas, kktp: parseInt(e.target.value) || 0 })}
                                    style={{
                                        width: '100px',
                                        padding: '0.5rem',
                                        borderRadius: '0.375rem',
                                        border: '2px solid var(--warning)',
                                        background: 'var(--input-bg)',
                                        fontSize: '1rem',
                                        fontWeight: 'bold'
                                    }}
                                />
                                <p style={{ fontSize: '0.75rem', color: 'var(--muted)', margin: '0.25rem 0 0 0' }}>
                                    Berlaku untuk semua mapel
                                </p>
                            </div>

                            {/* KKTP Mapel Saat Ini */}
                            <div style={{ minWidth: '200px' }}>
                                <label style={{ fontWeight: 600, fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>
                                    KKTP {selectedMapel}
                                    {dataPerMapel[selectedMapel]?.kktp !== undefined && (
                                        <span style={{ fontSize: '0.7rem', marginLeft: '0.5rem', padding: '2px 6px', background: 'rgba(245, 158, 11, 0.2)', color: 'var(--warning)', borderRadius: '4px' }}>
                                            Custom
                                        </span>
                                    )}
                                </label>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        placeholder={`Default: ${identitas.kktp}`}
                                        value={dataPerMapel[selectedMapel]?.kktp !== undefined ? dataPerMapel[selectedMapel].kktp : ''}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val === '') {
                                                setKKTPForMapel(selectedMapel, undefined as any);
                                            } else {
                                                setKKTPForMapel(selectedMapel, parseInt(val) || identitas.kktp);
                                            }
                                        }}
                                        style={{
                                            width: '100px',
                                            padding: '0.5rem',
                                            borderRadius: '0.375rem',
                                            border: `2px solid ${dataPerMapel[selectedMapel]?.kktp !== undefined ? 'var(--warning)' : 'var(--input-border)'}`,
                                            background: 'var(--input-bg)',
                                            fontSize: '1rem'
                                        }}
                                    />
                                    {dataPerMapel[selectedMapel]?.kktp !== undefined && (
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => setKKTPForMapel(selectedMapel, undefined as any)}
                                            style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem' }}
                                        >
                                            Reset
                                        </button>
                                    )}
                                </div>
                                <p style={{ fontSize: '0.75rem', color: 'var(--muted)', margin: '0.25rem 0 0 0' }}>
                                    Saat ini: {getKKTPForMapel(selectedMapel)} {dataPerMapel[selectedMapel]?.kktp === undefined && '(default)'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <h2 className="card-title no-print">
                            <FileText size={20} />
                            Daftar Nilai Sumatif
                        </h2>

                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th style={{ width: '35px', textAlign: 'center' }}>No</th>
                                        <th style={{ width: '75px', textAlign: 'center' }}>NIS</th>
                                        <th style={{ width: '140px' }}>Nama Siswa</th>
                                        {Array.from({ length: identitas.jumlahLM }, (_, i) => (
                                            <th key={i} style={{ width: '55px', textAlign: 'center' }}>SLM {i + 1}</th>
                                        ))}
                                        <th style={{ width: '55px', textAlign: 'center', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>STS</th>
                                        <th style={{ width: '55px', textAlign: 'center' }}>SAS</th>
                                        <th style={{ width: '70px', textAlign: 'center' }}>Nilai Akhir</th>
                                        <th style={{ textAlign: 'center' }}>Predikat</th>
                                        <th style={{ textAlign: 'center' }}>Ket.</th>
                                        <th className="no-print" style={{ width: '35px' }}></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {siswaList.map((siswa, index) => {
                                        const ds = dataSumatif.find(d => d.siswaId === siswa.id);
                                        const isTuntas = ds && ds.nilaiAkhir >= identitas.kktp;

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
                                                        placeholder="Nama"
                                                        value={siswa.nama}
                                                        onChange={(e) => handleSiswaChange(siswa.id, 'nama', e.target.value)}
                                                    />
                                                </td>
                                                {(ds?.nilaiSLM || []).map((nilai, lmIndex) => (
                                                    <td key={lmIndex}>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            max="100"
                                                            placeholder="-"
                                                            value={nilai || ''}
                                                            onChange={(e) => handleSLMChange(siswa.id, lmIndex, e.target.value)}
                                                        />
                                                    </td>
                                                ))}
                                                {/* STS - Sumatif Tengah Semester */}
                                                <td>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="100"
                                                        placeholder="-"
                                                        value={ds?.nilaiSTS || ''}
                                                        onChange={(e) => handleSTSChange(siswa.id, e.target.value)}
                                                        style={{ fontWeight: 'bold', background: 'linear-gradient(135deg, #c7d2fe22, #e9d5ff22)' }}
                                                    />
                                                </td>
                                                {/* SAS - Sumatif Akhir Semester */}
                                                <td>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="100"
                                                        placeholder="-"
                                                        value={ds?.nilaiSAS || ''}
                                                        onChange={(e) => handleSASChange(siswa.id, e.target.value)}
                                                        style={{ fontWeight: 'bold' }}
                                                    />
                                                </td>
                                                <td>
                                                    <div
                                                        className="nilai-akhir"
                                                        style={{
                                                            fontSize: '0.95rem',
                                                            color: ds && ds.nilaiAkhir > 0 ? (isTuntas ? 'var(--secondary)' : 'var(--danger)') : 'var(--primary)'
                                                        }}
                                                    >
                                                        {ds && ds.nilaiAkhir > 0 ? ds.nilaiAkhir.toFixed(1) : '-'}
                                                    </div>
                                                </td>
                                                <td style={{ textAlign: 'center' }}>
                                                    {ds && ds.predikat !== '-' ? (
                                                        <span className={`predikat predikat-${ds.predikat.toLowerCase()}`}>
                                                            {ds.predikat}
                                                        </span>
                                                    ) : '-'}
                                                </td>
                                                <td style={{ textAlign: 'center', fontSize: '0.8rem' }}>
                                                    {ds && ds.predikat !== '-' ? getDeskripsiPredikat(ds.predikat) : '-'}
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
                            <button className="btn btn-success" onClick={handleExportExcel}>
                                <FileSpreadsheet size={20} />
                                Export Excel
                            </button>
                            <button className="btn btn-warning" onClick={handlePrint}>
                                <Printer size={20} />
                                Cetak
                            </button>
                        </div>
                    </div>

                    {/* Print Keterangan - Reverted to Text */}
                    <div className="print-keterangan">
                        <p style={{ margin: 0, fontSize: '10pt' }}>
                            <strong>Keterangan:</strong> SLM = Sumatif Lingkup Materi (40%) | STS = Sumatif Tengah Semester (20%) | SAS = Sumatif Akhir Semester (40%) | KKTP = {getKKTPForMapel(selectedMapel)}
                        </p>
                    </div>

                    {/* Keterangan Predikat (Layar Saja) */}
                    <div className="card no-print">
                        <h2 className="card-title">Keterangan Predikat</h2>
                        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span className="predikat predikat-a">A</span>
                                <span>90-100</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span className="predikat predikat-b">B</span>
                                <span>80-89</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span className="predikat predikat-c">C</span>
                                <span>70-79</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span className="predikat predikat-d">D</span>
                                <span>&lt;70</span>
                            </div>
                        </div>
                    </div>

                    {/* Print Keterangan */}
                    <div className="print-keterangan">
                        <h3>Keterangan:</h3>
                        <div className="print-keterangan-list">
                            <span><strong>SLM</strong> = Sumatif Lingkup Materi (40%)</span>
                            <span><strong>STS</strong> = Sumatif Tengah Semester (20%)</span>
                            <span><strong>SAS</strong> = Sumatif Akhir Semester (40%)</span>
                            <span><strong>KKTP</strong> = {getKKTPForMapel(selectedMapel)}</span>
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
                            <p>{identitas.alamatSekolah || identitas.namaSekolah || '.....................'}, {formatTanggal(identitas.tanggal)}</p>
                            <p>Guru Kelas,</p>
                            <div className="signature-space"></div>
                            <p className="signature-line"><u>{identitas.namaGuru || '.....................'}</u></p>
                            <p className="signature-nip">NIP. {identitas.nipGuru || '-'}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function NilaiSumatifPage() {
    return (
        <AppLayout>
            <NilaiSumatifContent />
        </AppLayout>
    );
}
