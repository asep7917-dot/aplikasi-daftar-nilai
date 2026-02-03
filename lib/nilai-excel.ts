import * as XLSX from 'xlsx';
import { Siswa, DataFormatif, DataSumatif, FormIdentitas, generateId, generateDeskripsiCapaian } from './utils';

export interface ImportResult<T> {
    success: boolean;
    data: T;
    message: string;
}

// ===== DOWNLOAD TEMPLATE FORMATIF =====

/**
 * Download template Excel untuk Nilai Formatif
 * Template berisi daftar siswa dengan kolom TP kosong siap diisi
 */
export function downloadNilaiFormatifTemplate(
    siswaList: Siswa[],
    identitas: FormIdentitas,
    selectedMapel: string
): void {
    if (siswaList.length === 0) {
        alert('⚠️ Tambahkan data siswa terlebih dahulu di halaman Data Siswa!');
        return;
    }

    const wb = XLSX.utils.book_new();
    const jumlahTP = identitas.jumlahTP;

    const rows: any[][] = [];

    // Header dokumen
    rows.push([`TEMPLATE NILAI FORMATIF - ${selectedMapel}`]);
    rows.push([`Kelas ${identitas.kelas} | Semester ${identitas.semester} | ${identitas.tahunAjaran}`]);
    rows.push(['']);
    rows.push(['PETUNJUK PENGISIAN:']);
    rows.push(['1. Isi kolom TP1 sampai TP' + jumlahTP + ' dengan nilai 0-100']);
    rows.push(['2. Kolom Catatan bersifat opsional (boleh dikosongkan)']);
    rows.push(['3. Jangan mengubah kolom No, NIS, dan Nama Siswa']);
    rows.push(['4. Simpan file, lalu gunakan tombol Import Data di aplikasi']);
    rows.push(['']);

    // Header tabel
    const headerRow: any[] = ['No', 'NIS', 'Nama Siswa'];
    for (let i = 1; i <= jumlahTP; i++) {
        headerRow.push(`TP${i}`);
    }
    headerRow.push('Catatan');
    rows.push(headerRow);

    // Data siswa (nilai kosong)
    siswaList.forEach((siswa, index) => {
        const row: any[] = [
            index + 1,
            siswa.nis || '',
            siswa.nama || ''
        ];

        // Kolom TP kosong
        for (let i = 0; i < jumlahTP; i++) {
            row.push('');
        }

        // Catatan kosong
        row.push('');

        rows.push(row);
    });

    // Create worksheet
    const ws = XLSX.utils.aoa_to_sheet(rows);

    // Set column widths
    const colWidths: XLSX.ColInfo[] = [
        { wch: 5 },   // No
        { wch: 15 },  // NIS
        { wch: 30 },  // Nama Siswa
    ];
    for (let i = 0; i < jumlahTP; i++) {
        colWidths.push({ wch: 8 }); // TP columns
    }
    colWidths.push({ wch: 35 }); // Catatan

    ws['!cols'] = colWidths;

    // Add to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Nilai Formatif');

    // Download
    const safeMapel = selectedMapel.replace(/[^a-zA-Z0-9]/g, '_');
    const fileName = `Template_Nilai_Formatif_${safeMapel}.xlsx`;
    XLSX.writeFile(wb, fileName);
}

// ===== DOWNLOAD TEMPLATE SUMATIF =====

/**
 * Download template Excel untuk Nilai Sumatif  
 * Template berisi daftar siswa dengan kolom SLM dan SAS kosong siap diisi
 */
export function downloadNilaiSumatifTemplate(
    siswaList: Siswa[],
    identitas: FormIdentitas,
    selectedMapel: string
): void {
    if (siswaList.length === 0) {
        alert('⚠️ Tambahkan data siswa terlebih dahulu di halaman Data Siswa!');
        return;
    }

    const wb = XLSX.utils.book_new();
    const jumlahLM = identitas.jumlahLM;

    const rows: any[][] = [];

    // Header dokumen
    rows.push([`TEMPLATE NILAI SUMATIF - ${selectedMapel}`]);
    rows.push([`Kelas ${identitas.kelas} | Semester ${identitas.semester} | ${identitas.tahunAjaran}`]);
    rows.push(['']);
    rows.push(['PETUNJUK PENGISIAN:']);
    rows.push(['1. Isi kolom SLM1 sampai SLM' + jumlahLM + ' dengan nilai 0-100']);
    rows.push(['2. Isi kolom STS (Sumatif Tengah Semester) dengan nilai 0-100']);
    rows.push(['3. Isi kolom SAS (Sumatif Akhir Semester) dengan nilai 0-100']);
    rows.push(['4. Jangan mengubah kolom No, NIS, dan Nama Siswa']);
    rows.push(['5. Nilai Akhir dihitung otomatis: SLM 40% + STS 20% + SAS 40%']);
    rows.push(['6. Simpan file, lalu gunakan tombol Import Data di aplikasi']);
    rows.push(['']);

    // Header tabel
    const headerRow: any[] = ['No', 'NIS', 'Nama Siswa'];
    for (let i = 1; i <= jumlahLM; i++) {
        headerRow.push(`SLM${i}`);
    }
    headerRow.push('STS');
    headerRow.push('SAS');
    rows.push(headerRow);

    // Data siswa (nilai kosong)
    siswaList.forEach((siswa, index) => {
        const row: any[] = [
            index + 1,
            siswa.nis || '',
            siswa.nama || ''
        ];

        // Kolom SLM kosong
        for (let i = 0; i < jumlahLM; i++) {
            row.push('');
        }

        // STS kosong
        row.push('');

        // SAS kosong
        row.push('');

        rows.push(row);
    });

    // Create worksheet
    const ws = XLSX.utils.aoa_to_sheet(rows);

    // Set column widths
    const colWidths: XLSX.ColInfo[] = [
        { wch: 5 },   // No
        { wch: 15 },  // NIS
        { wch: 30 },  // Nama Siswa
    ];
    for (let i = 0; i < jumlahLM; i++) {
        colWidths.push({ wch: 8 }); // SLM columns
    }
    colWidths.push({ wch: 8 }); // STS
    colWidths.push({ wch: 8 }); // SAS

    ws['!cols'] = colWidths;

    // Add to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Nilai Sumatif');

    // Download
    const safeMapel = selectedMapel.replace(/[^a-zA-Z0-9]/g, '_');
    const fileName = `Template_Nilai_Sumatif_${safeMapel}.xlsx`;
    XLSX.writeFile(wb, fileName);
}

// ===== IMPORT FORMATIF =====

/**
 * Import nilai formatif dari Excel
 */
export async function importNilaiFormatifFromExcel(
    file: File,
    siswaList: Siswa[],
    jumlahTP: number
): Promise<ImportResult<DataFormatif[]>> {
    return new Promise((resolve) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'binary' });

                // Ambil sheet pertama
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];

                // Convert ke JSON
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

                // Cari baris header (yang ada "No", "NIS", "Nama Siswa")
                let headerRowIndex = -1;
                for (let i = 0; i < jsonData.length; i++) {
                    const row = jsonData[i];
                    if (row[0] === 'No' || row[0] === 'no' || row[0] === 'NO') {
                        headerRowIndex = i;
                        break;
                    }
                }

                if (headerRowIndex === -1) {
                    resolve({
                        success: false,
                        data: [],
                        message: '❌ Format file tidak sesuai. Pastikan ada header No, NIS, Nama Siswa'
                    });
                    return;
                }

                const dataFormatifList: DataFormatif[] = [];
                let importedCount = 0;
                let skippedCount = 0;

                // Mulai baca data dari baris setelah header
                for (let i = headerRowIndex + 1; i < jsonData.length; i++) {
                    const row = jsonData[i];
                    if (!row || row.length < 3) continue;

                    const nis = String(row[1] || '').trim();
                    const nama = String(row[2] || '').trim();

                    if (!nama) continue;

                    // Cari siswa yang match
                    const siswa = siswaList.find(s =>
                        s.nama.toUpperCase() === nama.toUpperCase() ||
                        (nis && s.nis === nis)
                    );

                    if (!siswa) {
                        skippedCount++;
                        continue;
                    }

                    // Baca nilai TP
                    const nilaiTP: number[] = [];
                    for (let j = 0; j < jumlahTP; j++) {
                        const nilai = row[3 + j];
                        const nilaiNum = nilai !== '' && nilai !== null && nilai !== undefined
                            ? Math.min(100, Math.max(0, parseInt(String(nilai)) || 0))
                            : 0;
                        nilaiTP.push(nilaiNum);
                    }

                    // Baca catatan
                    const catatan = String(row[3 + jumlahTP] || '').trim();

                    dataFormatifList.push({
                        siswaId: siswa.id,
                        nilaiTP,
                        catatan
                    });

                    importedCount++;
                }

                if (dataFormatifList.length === 0) {
                    resolve({
                        success: false,
                        data: [],
                        message: '❌ Tidak ada data yang berhasil diimpor. Pastikan nama/NIS siswa sesuai.'
                    });
                } else {
                    let message = `✅ Berhasil mengimpor ${importedCount} data nilai formatif.`;
                    if (skippedCount > 0) {
                        message += `\n⚠️ ${skippedCount} baris dilewati (siswa tidak ditemukan).`;
                    }

                    resolve({
                        success: true,
                        data: dataFormatifList,
                        message
                    });
                }
            } catch (error) {
                resolve({
                    success: false,
                    data: [],
                    message: '❌ Gagal membaca file Excel. Pastikan format file benar.'
                });
            }
        };

        reader.onerror = () => {
            resolve({
                success: false,
                data: [],
                message: '❌ Gagal membaca file.'
            });
        };

        reader.readAsBinaryString(file);
    });
}

// ===== IMPORT SUMATIF =====

/**
 * Import nilai sumatif dari Excel
 */
export async function importNilaiSumatifFromExcel(
    file: File,
    siswaList: Siswa[],
    jumlahLM: number,
    selectedMapel?: string
): Promise<ImportResult<DataSumatif[]>> {
    return new Promise((resolve) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'binary' });

                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

                // Cari baris header
                let headerRowIndex = -1;
                for (let i = 0; i < jsonData.length; i++) {
                    const row = jsonData[i];
                    if (row[0] === 'No' || row[0] === 'no' || row[0] === 'NO') {
                        headerRowIndex = i;
                        break;
                    }
                }

                if (headerRowIndex === -1) {
                    resolve({
                        success: false,
                        data: [],
                        message: '❌ Format file tidak sesuai. Pastikan ada header No, NIS, Nama Siswa'
                    });
                    return;
                }

                const dataSumatifList: DataSumatif[] = [];
                let importedCount = 0;
                let skippedCount = 0;

                for (let i = headerRowIndex + 1; i < jsonData.length; i++) {
                    const row = jsonData[i];
                    if (!row || row.length < 3) continue;

                    const nis = String(row[1] || '').trim();
                    const nama = String(row[2] || '').trim();

                    if (!nama) continue;

                    // Cari siswa yang match
                    const siswa = siswaList.find(s =>
                        s.nama.toUpperCase() === nama.toUpperCase() ||
                        (nis && s.nis === nis)
                    );

                    if (!siswa) {
                        skippedCount++;
                        continue;
                    }

                    // Baca nilai SLM
                    const nilaiSLM: number[] = [];
                    for (let j = 0; j < jumlahLM; j++) {
                        const nilai = row[3 + j];
                        const nilaiNum = nilai !== '' && nilai !== null && nilai !== undefined
                            ? Math.min(100, Math.max(0, parseInt(String(nilai)) || 0))
                            : 0;
                        nilaiSLM.push(nilaiNum);
                    }

                    // Baca STS (Sumatif Tengah Semester)
                    const stsValue = row[3 + jumlahLM];
                    const nilaiSTS = stsValue !== '' && stsValue !== null && stsValue !== undefined
                        ? Math.min(100, Math.max(0, parseInt(String(stsValue)) || 0))
                        : 0;

                    // Baca SAS (Sumatif Akhir Semester)
                    const sasValue = row[3 + jumlahLM + 1];
                    const nilaiSAS = sasValue !== '' && sasValue !== null && sasValue !== undefined
                        ? Math.min(100, Math.max(0, parseInt(String(sasValue)) || 0))
                        : 0;

                    // Hitung nilai akhir (SLM 40% + STS 20% + SAS 40%)
                    const avgSLM = nilaiSLM.reduce((a, b) => a + b, 0) / nilaiSLM.length;
                    const nilaiAkhir = (avgSLM * 0.4) + (nilaiSTS * 0.2) + (nilaiSAS * 0.4);

                    // Tentukan predikat berdasarkan nilai akhir
                    let predikat = '-';
                    if (nilaiAkhir >= 90) predikat = 'A';
                    else if (nilaiAkhir >= 80) predikat = 'B';
                    else if (nilaiAkhir >= 70) predikat = 'C';
                    else if (nilaiAkhir > 0) predikat = 'D';

                    // Generate deskripsi
                    const deskripsi = generateDeskripsiCapaian(siswa.nama, predikat, selectedMapel || 'Mata Pelajaran');

                    dataSumatifList.push({
                        siswaId: siswa.id,
                        nilaiSLM,
                        nilaiSTS,
                        nilaiSAS,
                        nilaiAkhir,
                        predikat,
                        deskripsi
                    });

                    importedCount++;
                }

                if (dataSumatifList.length === 0) {
                    resolve({
                        success: false,
                        data: [],
                        message: '❌ Tidak ada data yang berhasil diimpor. Pastikan nama/NIS siswa sesuai.'
                    });
                } else {
                    let message = `✅ Berhasil mengimpor ${importedCount} data nilai sumatif.`;
                    if (skippedCount > 0) {
                        message += `\n⚠️ ${skippedCount} baris dilewati (siswa tidak ditemukan).`;
                    }

                    resolve({
                        success: true,
                        data: dataSumatifList,
                        message
                    });
                }
            } catch (error) {
                resolve({
                    success: false,
                    data: [],
                    message: '❌ Gagal membaca file Excel. Pastikan format file benar.'
                });
            }
        };

        reader.onerror = () => {
            resolve({
                success: false,
                data: [],
                message: '❌ Gagal membaca file.'
            });
        };

        reader.readAsBinaryString(file);
    });
}
