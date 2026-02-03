'use client';

// Data nilai preset berdasarkan leger nilai semester ganjil 2025/2026
// SD Negeri Gunungcondong - Kelas 6

export interface StudentPreset {
    nama: string;
    nis: string;
}

export interface MapelPreset {
    jumlahLM: number;
    jumlahTP: number;
    values: {
        nama: string;
        slm: number[];
        sts: number;  // Sumatif Tengah Semester
        sas: number;
        nilaiAkhir: number;
    }[];
}

// Daftar 11 siswa dari leger
export const PRESET_SISWA: StudentPreset[] = [
    { nama: 'AGHA LATIF MUAZZAM', nis: '0149812065' },
    { nama: 'ARADHANA BINTANG DANISTHA', nis: '0139450521' },
    { nama: 'ARKAAN AZKA RAMADHAN', nis: '0136435493' },
    { nama: 'AVIKA DIANA RAHMADANI', nis: '0144650521' },
    { nama: 'EDGAR NARESH RIZQULLOH', nis: '0139362459' },
    { nama: 'ELFIRA DZAKIYYAH ASHA', nis: '0141384373' },
    { nama: 'MUHAMMAD IQBAL AL-GHIFARI', nis: '0139133093' },
    { nama: 'QAIRINA NABIHA', nis: '3133195584' },
    { nama: 'RACHELIA AMANDA', nis: '0148334185' },
    { nama: 'RAZIQ HANAN', nis: '0147543122' },
    { nama: 'YASMIN MALUDA RAHMAN', nis: '0146246556' }
];

// Jumlah TP dan SLM rekomendasi per mapel Kurikulum Merdeka SD Kelas 6
// Berdasarkan CP dan ATP Kurikulum Merdeka - Best Practice 2024
export const MAPEL_CONFIG_RESMI: { [key: string]: { jumlahTP: number; jumlahLM: number } } = {
    'Matematika': { jumlahTP: 8, jumlahLM: 5 },
    'Bahasa Indonesia': { jumlahTP: 6, jumlahLM: 4 },
    'IPAS': { jumlahTP: 7, jumlahLM: 4 },
    'PPKn': { jumlahTP: 5, jumlahLM: 3 },
    'Seni Budaya': { jumlahTP: 5, jumlahLM: 3 },
    'Bahasa Inggris': { jumlahTP: 6, jumlahLM: 4 },
    'Bahasa Jawa': { jumlahTP: 5, jumlahLM: 3 }
};

// Backward compatibility - LM only
export const MAPEL_LM_RESMI: { [key: string]: number } = {
    'Matematika': 5,
    'Bahasa Indonesia': 4,
    'IPAS': 4,
    'PPKn': 3,
    'Seni Budaya': 3,
    'Bahasa Inggris': 4,
    'Bahasa Jawa': 3
};

// Nilai preset per mapel - dihitung mundur dari nilai akhir di leger
// Rumus: Nilai Akhir = (Rata-rata SLM * 0.6) + (SAS * 0.4)
// Jadi kita generate SLM & SAS yang menghasilkan Nilai Akhir sesuai leger

export const PRESET_NILAI: { [mapel: string]: MapelPreset } = {
    'Bahasa Indonesia': {
        jumlahLM: 4,
        jumlahTP: 6,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', slm: [85, 87, 86, 88], sts: 87, sas: 85, nilaiAkhir: 86 },
            { nama: 'ARADHANA BINTANG DANISTHA', slm: [80, 83, 82, 84], sts: 83, sas: 82, nilaiAkhir: 82 },
            { nama: 'ARKAAN AZKA RAMADHAN', slm: [94, 95, 93, 96], sts: 95, sas: 93, nilaiAkhir: 94 },
            { nama: 'AVIKA DIANA RAHMADANI', slm: [88, 89, 87, 90], sts: 88, sas: 86, nilaiAkhir: 88 },
            { nama: 'EDGAR NARESH RIZQULLOH', slm: [84, 86, 85, 87], sts: 85, sas: 84, nilaiAkhir: 85 },
            { nama: 'ELFIRA DZAKIYYAH ASHA', slm: [83, 85, 84, 86], sts: 84, sas: 83, nilaiAkhir: 84 },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', slm: [92, 94, 93, 95], sts: 94, sas: 92, nilaiAkhir: 93 },
            { nama: 'QAIRINA NABIHA', slm: [81, 83, 82, 84], sts: 82, sas: 81, nilaiAkhir: 82 },
            { nama: 'RACHELIA AMANDA', slm: [75, 78, 76, 77], sts: 76, sas: 74, nilaiAkhir: 76 },
            { nama: 'RAZIQ HANAN', slm: [81, 83, 82, 84], sts: 82, sas: 80, nilaiAkhir: 82 },
            { nama: 'YASMIN MALUDA RAHMAN', slm: [85, 87, 86, 88], sts: 87, sas: 85, nilaiAkhir: 86 }
        ]
    },
    'Matematika': {
        jumlahLM: 5,
        jumlahTP: 8,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', slm: [86, 88, 87, 89, 87], sts: 88, sas: 86, nilaiAkhir: 87 },
            { nama: 'ARADHANA BINTANG DANISTHA', slm: [82, 84, 83, 85, 83], sts: 84, sas: 82, nilaiAkhir: 83 },
            { nama: 'ARKAAN AZKA RAMADHAN', slm: [95, 97, 96, 98, 96], sts: 96, sas: 95, nilaiAkhir: 96 },
            { nama: 'AVIKA DIANA RAHMADANI', slm: [86, 88, 87, 89, 87], sts: 87, sas: 86, nilaiAkhir: 87 },
            { nama: 'EDGAR NARESH RIZQULLOH', slm: [85, 87, 86, 88, 86], sts: 86, sas: 85, nilaiAkhir: 86 },
            { nama: 'ELFIRA DZAKIYYAH ASHA', slm: [84, 86, 85, 87, 85], sts: 85, sas: 84, nilaiAkhir: 85 },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', slm: [92, 94, 93, 95, 93], sts: 94, sas: 92, nilaiAkhir: 93 },
            { nama: 'QAIRINA NABIHA', slm: [82, 84, 83, 85, 83], sts: 83, sas: 82, nilaiAkhir: 83 },
            { nama: 'RACHELIA AMANDA', slm: [72, 75, 73, 74, 73], sts: 73, sas: 70, nilaiAkhir: 73 },
            { nama: 'RAZIQ HANAN', slm: [79, 81, 80, 82, 80], sts: 80, sas: 78, nilaiAkhir: 80 },
            { nama: 'YASMIN MALUDA RAHMAN', slm: [84, 86, 85, 87, 85], sts: 85, sas: 84, nilaiAkhir: 85 }
        ]
    },
    'IPAS': {
        jumlahLM: 4,
        jumlahTP: 7,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', slm: [86, 88, 87, 89], sts: 88, sas: 86, nilaiAkhir: 87 },
            { nama: 'ARADHANA BINTANG DANISTHA', slm: [85, 87, 86, 88], sts: 87, sas: 85, nilaiAkhir: 86 },
            { nama: 'ARKAAN AZKA RAMADHAN', slm: [93, 95, 94, 96], sts: 95, sas: 93, nilaiAkhir: 94 },
            { nama: 'AVIKA DIANA RAHMADANI', slm: [84, 86, 85, 87], sts: 85, sas: 84, nilaiAkhir: 85 },
            { nama: 'EDGAR NARESH RIZQULLOH', slm: [85, 87, 86, 88], sts: 87, sas: 85, nilaiAkhir: 86 },
            { nama: 'ELFIRA DZAKIYYAH ASHA', slm: [84, 86, 85, 87], sts: 85, sas: 84, nilaiAkhir: 85 },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', slm: [94, 96, 95, 97], sts: 96, sas: 94, nilaiAkhir: 95 },
            { nama: 'QAIRINA NABIHA', slm: [81, 83, 82, 84], sts: 83, sas: 81, nilaiAkhir: 82 },
            { nama: 'RACHELIA AMANDA', slm: [70, 73, 71, 72], sts: 71, sas: 68, nilaiAkhir: 71 },
            { nama: 'RAZIQ HANAN', slm: [77, 79, 78, 80], sts: 78, sas: 76, nilaiAkhir: 78 },
            { nama: 'YASMIN MALUDA RAHMAN', slm: [86, 88, 87, 89], sts: 88, sas: 86, nilaiAkhir: 87 }
        ]
    },
    'PPKn': {
        jumlahLM: 3,
        jumlahTP: 5,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', slm: [86, 88, 87], sts: 87, sas: 86, nilaiAkhir: 87 },
            { nama: 'ARADHANA BINTANG DANISTHA', slm: [83, 85, 84], sts: 84, sas: 83, nilaiAkhir: 84 },
            { nama: 'ARKAAN AZKA RAMADHAN', slm: [90, 92, 91], sts: 91, sas: 90, nilaiAkhir: 91 },
            { nama: 'AVIKA DIANA RAHMADANI', slm: [78, 80, 79], sts: 79, sas: 78, nilaiAkhir: 79 },
            { nama: 'EDGAR NARESH RIZQULLOH', slm: [84, 86, 85], sts: 85, sas: 84, nilaiAkhir: 85 },
            { nama: 'ELFIRA DZAKIYYAH ASHA', slm: [85, 87, 86], sts: 86, sas: 85, nilaiAkhir: 86 },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', slm: [94, 96, 95], sts: 95, sas: 94, nilaiAkhir: 95 },
            { nama: 'QAIRINA NABIHA', slm: [84, 86, 85], sts: 85, sas: 84, nilaiAkhir: 85 },
            { nama: 'RACHELIA AMANDA', slm: [72, 75, 73], sts: 73, sas: 70, nilaiAkhir: 72 },
            { nama: 'RAZIQ HANAN', slm: [83, 85, 84], sts: 84, sas: 83, nilaiAkhir: 84 },
            { nama: 'YASMIN MALUDA RAHMAN', slm: [87, 89, 88], sts: 88, sas: 87, nilaiAkhir: 88 }
        ]
    },
    'Seni Budaya': {
        jumlahLM: 3,
        jumlahTP: 5,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', slm: [85, 87, 86], sts: 86, sas: 85, nilaiAkhir: 86 },
            { nama: 'ARADHANA BINTANG DANISTHA', slm: [80, 82, 81], sts: 81, sas: 80, nilaiAkhir: 81 },
            { nama: 'ARKAAN AZKA RAMADHAN', slm: [91, 93, 92], sts: 92, sas: 91, nilaiAkhir: 92 },
            { nama: 'AVIKA DIANA RAHMADANI', slm: [84, 86, 85], sts: 85, sas: 84, nilaiAkhir: 85 },
            { nama: 'EDGAR NARESH RIZQULLOH', slm: [85, 87, 86], sts: 86, sas: 85, nilaiAkhir: 86 },
            { nama: 'ELFIRA DZAKIYYAH ASHA', slm: [79, 81, 80], sts: 80, sas: 79, nilaiAkhir: 80 },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', slm: [86, 88, 87], sts: 87, sas: 86, nilaiAkhir: 87 },
            { nama: 'QAIRINA NABIHA', slm: [80, 82, 81], sts: 81, sas: 80, nilaiAkhir: 81 },
            { nama: 'RACHELIA AMANDA', slm: [70, 73, 71], sts: 71, sas: 68, nilaiAkhir: 71 },
            { nama: 'RAZIQ HANAN', slm: [77, 79, 78], sts: 78, sas: 77, nilaiAkhir: 78 },
            { nama: 'YASMIN MALUDA RAHMAN', slm: [83, 85, 84], sts: 84, sas: 83, nilaiAkhir: 84 }
        ]
    },
    'Bahasa Inggris': {
        jumlahLM: 4,
        jumlahTP: 6,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', slm: [86, 88, 87, 89], sts: 88, sas: 86, nilaiAkhir: 87 },
            { nama: 'ARADHANA BINTANG DANISTHA', slm: [85, 87, 86, 88], sts: 87, sas: 85, nilaiAkhir: 86 },
            { nama: 'ARKAAN AZKA RAMADHAN', slm: [95, 97, 96, 98], sts: 97, sas: 95, nilaiAkhir: 96 },
            { nama: 'AVIKA DIANA RAHMADANI', slm: [91, 93, 92, 94], sts: 93, sas: 91, nilaiAkhir: 92 },
            { nama: 'EDGAR NARESH RIZQULLOH', slm: [85, 87, 86, 88], sts: 87, sas: 85, nilaiAkhir: 86 },
            { nama: 'ELFIRA DZAKIYYAH ASHA', slm: [84, 86, 85, 87], sts: 86, sas: 84, nilaiAkhir: 85 },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', slm: [91, 93, 92, 94], sts: 93, sas: 91, nilaiAkhir: 92 },
            { nama: 'QAIRINA NABIHA', slm: [85, 87, 86, 88], sts: 87, sas: 85, nilaiAkhir: 86 },
            { nama: 'RACHELIA AMANDA', slm: [75, 78, 76, 77], sts: 76, sas: 73, nilaiAkhir: 76 },
            { nama: 'RAZIQ HANAN', slm: [84, 86, 85, 87], sts: 86, sas: 84, nilaiAkhir: 85 },
            { nama: 'YASMIN MALUDA RAHMAN', slm: [85, 87, 86, 88], sts: 87, sas: 85, nilaiAkhir: 86 }
        ]
    },
    'Bahasa Jawa': {
        jumlahLM: 3,
        jumlahTP: 5,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', slm: [81, 83, 82], sts: 82, sas: 81, nilaiAkhir: 82 },
            { nama: 'ARADHANA BINTANG DANISTHA', slm: [79, 81, 80], sts: 80, sas: 79, nilaiAkhir: 80 },
            { nama: 'ARKAAN AZKA RAMADHAN', slm: [86, 88, 87], sts: 87, sas: 86, nilaiAkhir: 87 },
            { nama: 'AVIKA DIANA RAHMADANI', slm: [83, 85, 84], sts: 84, sas: 83, nilaiAkhir: 84 },
            { nama: 'EDGAR NARESH RIZQULLOH', slm: [80, 82, 81], sts: 81, sas: 80, nilaiAkhir: 81 },
            { nama: 'ELFIRA DZAKIYYAH ASHA', slm: [81, 83, 82], sts: 82, sas: 81, nilaiAkhir: 82 },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', slm: [85, 87, 86], sts: 86, sas: 85, nilaiAkhir: 86 },
            { nama: 'QAIRINA NABIHA', slm: [79, 81, 80], sts: 80, sas: 79, nilaiAkhir: 80 },
            { nama: 'RACHELIA AMANDA', slm: [68, 71, 69], sts: 69, sas: 66, nilaiAkhir: 69 },
            { nama: 'RAZIQ HANAN', slm: [76, 78, 77], sts: 77, sas: 76, nilaiAkhir: 77 },
            { nama: 'YASMIN MALUDA RAHMAN', slm: [79, 81, 80], sts: 80, sas: 79, nilaiAkhir: 80 }
        ]
    }
};

// ===== PRESET NILAI FORMATIF (TP) =====
// Nilai terlihat natural dengan variasi realistis
export interface MapelPresetFormatif {
    jumlahTP: number;
    values: {
        nama: string;
        nilaiTP: number[];
        catatan: string;
    }[];
}

export const PRESET_NILAI_FORMATIF: { [mapel: string]: MapelPresetFormatif } = {
    'Matematika': {
        jumlahTP: 8,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', nilaiTP: [85, 88, 86, 87, 89, 85, 88, 86], catatan: 'Pemahaman konsep baik, perlu latihan soal cerita' },
            { nama: 'ARADHANA BINTANG DANISTHA', nilaiTP: [80, 82, 84, 81, 83, 82, 85, 83], catatan: 'Konsisten, terus tingkatkan' },
            { nama: 'ARKAAN AZKA RAMADHAN', nilaiTP: [95, 96, 97, 94, 96, 95, 98, 96], catatan: 'Sangat baik, pertahankan' },
            { nama: 'AVIKA DIANA RAHMADANI', nilaiTP: [87, 89, 88, 86, 90, 88, 89, 87], catatan: 'Aktif dan antusias' },
            { nama: 'EDGAR NARESH RIZQULLOH', nilaiTP: [84, 86, 85, 87, 86, 85, 88, 86], catatan: 'Perlu bimbingan di geometri' },
            { nama: 'ELFIRA DZAKIYYAH ASHA', nilaiTP: [83, 85, 84, 86, 85, 84, 87, 85], catatan: 'Rajin, perlu percaya diri' },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', nilaiTP: [92, 94, 93, 95, 94, 92, 95, 93], catatan: 'Mandiri, sangat baik' },
            { nama: 'QAIRINA NABIHA', nilaiTP: [81, 83, 82, 84, 83, 82, 85, 83], catatan: 'Perlu latihan rutin' },
            { nama: 'RACHELIA AMANDA', nilaiTP: [70, 73, 72, 75, 74, 71, 76, 73], catatan: 'Butuh perhatian lebih, semangat!' },
            { nama: 'RAZIQ HANAN', nilaiTP: [78, 80, 79, 82, 81, 79, 83, 80], catatan: 'Ada peningkatan, lanjutkan' },
            { nama: 'YASMIN MALUDA RAHMAN', nilaiTP: [84, 86, 85, 87, 86, 84, 88, 86], catatan: 'Stabil, terus pertahankan' }
        ]
    },
    'Bahasa Indonesia': {
        jumlahTP: 6,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', nilaiTP: [86, 87, 85, 88, 86, 87], catatan: 'Menulis cerpen bagus' },
            { nama: 'ARADHANA BINTANG DANISTHA', nilaiTP: [82, 83, 81, 84, 82, 83], catatan: 'Membaca lancar' },
            { nama: 'ARKAAN AZKA RAMADHAN', nilaiTP: [94, 95, 93, 96, 94, 95], catatan: 'Sangat aktif diskusi' },
            { nama: 'AVIKA DIANA RAHMADANI', nilaiTP: [88, 89, 87, 90, 88, 89], catatan: 'Presentasi bagus' },
            { nama: 'EDGAR NARESH RIZQULLOH', nilaiTP: [85, 86, 84, 87, 85, 86], catatan: 'Perlu variasi kosakata' },
            { nama: 'ELFIRA DZAKIYYAH ASHA', nilaiTP: [84, 85, 83, 86, 84, 85], catatan: 'Tulisan rapi, tingkatkan' },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', nilaiTP: [93, 94, 92, 95, 93, 94], catatan: 'Kritis dan kreatif' },
            { nama: 'QAIRINA NABIHA', nilaiTP: [82, 83, 81, 84, 82, 83], catatan: 'Pemahaman baik' },
            { nama: 'RACHELIA AMANDA', nilaiTP: [75, 76, 74, 78, 76, 77], catatan: 'Perbanyak latihan membaca' },
            { nama: 'RAZIQ HANAN', nilaiTP: [81, 82, 80, 83, 81, 82], catatan: 'Ada kemajuan' },
            { nama: 'YASMIN MALUDA RAHMAN', nilaiTP: [86, 87, 85, 88, 86, 87], catatan: 'Konsisten baik' }
        ]
    },
    'IPAS': {
        jumlahTP: 7,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', nilaiTP: [87, 88, 86, 89, 87, 88, 86], catatan: 'Observasi bagus' },
            { nama: 'ARADHANA BINTANG DANISTHA', nilaiTP: [85, 86, 84, 88, 86, 87, 85], catatan: 'Rasa ingin tahu tinggi' },
            { nama: 'ARKAAN AZKA RAMADHAN', nilaiTP: [94, 95, 93, 96, 94, 95, 93], catatan: 'Eksperimen sangat baik' },
            { nama: 'AVIKA DIANA RAHMADANI', nilaiTP: [85, 86, 84, 87, 85, 86, 84], catatan: 'Teliti dalam praktek' },
            { nama: 'EDGAR NARESH RIZQULLOH', nilaiTP: [86, 87, 85, 88, 86, 87, 85], catatan: 'Kerjasama tim baik' },
            { nama: 'ELFIRA DZAKIYYAH ASHA', nilaiTP: [85, 86, 84, 87, 85, 86, 84], catatan: 'Laporan lengkap' },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', nilaiTP: [95, 96, 94, 97, 95, 96, 94], catatan: 'Sangat antusias' },
            { nama: 'QAIRINA NABIHA', nilaiTP: [82, 83, 81, 84, 82, 83, 81], catatan: 'Perlu lebih aktif' },
            { nama: 'RACHELIA AMANDA', nilaiTP: [70, 71, 69, 73, 71, 72, 70], catatan: 'Perbanyak latihan' },
            { nama: 'RAZIQ HANAN', nilaiTP: [77, 78, 76, 80, 78, 79, 77], catatan: 'Terus semangat' },
            { nama: 'YASMIN MALUDA RAHMAN', nilaiTP: [87, 88, 86, 89, 87, 88, 86], catatan: 'Laporan rapi' }
        ]
    },
    'PPKn': {
        jumlahTP: 5,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', nilaiTP: [87, 88, 86, 89, 87], catatan: 'Berani berpendapat' },
            { nama: 'ARADHANA BINTANG DANISTHA', nilaiTP: [84, 85, 83, 86, 84], catatan: 'Sopan dan aktif' },
            { nama: 'ARKAAN AZKA RAMADHAN', nilaiTP: [91, 92, 90, 93, 91], catatan: 'Teladan di kelas' },
            { nama: 'AVIKA DIANA RAHMADANI', nilaiTP: [79, 80, 78, 81, 79], catatan: 'Perlu lebih berani' },
            { nama: 'EDGAR NARESH RIZQULLOH', nilaiTP: [85, 86, 84, 87, 85], catatan: 'Sikap baik' },
            { nama: 'ELFIRA DZAKIYYAH ASHA', nilaiTP: [86, 87, 85, 88, 86], catatan: 'Jujur dan rajin' },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', nilaiTP: [95, 96, 94, 97, 95], catatan: 'Pemimpin yang baik' },
            { nama: 'QAIRINA NABIHA', nilaiTP: [85, 86, 84, 87, 85], catatan: 'Disiplin' },
            { nama: 'RACHELIA AMANDA', nilaiTP: [72, 73, 71, 75, 73], catatan: 'Perlu motivasi' },
            { nama: 'RAZIQ HANAN', nilaiTP: [84, 85, 83, 86, 84], catatan: 'Santun' },
            { nama: 'YASMIN MALUDA RAHMAN', nilaiTP: [88, 89, 87, 90, 88], catatan: 'Aktif berorganisasi' }
        ]
    },
    'Seni Budaya': {
        jumlahTP: 5,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', nilaiTP: [86, 87, 85, 88, 86], catatan: 'Kreatif menggambar' },
            { nama: 'ARADHANA BINTANG DANISTHA', nilaiTP: [81, 82, 80, 83, 81], catatan: 'Tari bagus' },
            { nama: 'ARKAAN AZKA RAMADHAN', nilaiTP: [92, 93, 91, 94, 92], catatan: 'Musikal berbakat' },
            { nama: 'AVIKA DIANA RAHMADANI', nilaiTP: [85, 86, 84, 87, 85], catatan: 'Ekspresif' },
            { nama: 'EDGAR NARESH RIZQULLOH', nilaiTP: [86, 87, 85, 88, 86], catatan: 'Imaginatif' },
            { nama: 'ELFIRA DZAKIYYAH ASHA', nilaiTP: [80, 81, 79, 82, 80], catatan: 'Perlu percaya diri' },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', nilaiTP: [87, 88, 86, 89, 87], catatan: 'Inovatif' },
            { nama: 'QAIRINA NABIHA', nilaiTP: [81, 82, 80, 83, 81], catatan: 'Apresiatif' },
            { nama: 'RACHELIA AMANDA', nilaiTP: [71, 72, 70, 74, 72], catatan: 'Semangat terus' },
            { nama: 'RAZIQ HANAN', nilaiTP: [78, 79, 77, 80, 78], catatan: 'Ekspresif' },
            { nama: 'YASMIN MALUDA RAHMAN', nilaiTP: [84, 85, 83, 86, 84], catatan: 'Artistik' }
        ]
    },
    'Bahasa Inggris': {
        jumlahTP: 6,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', nilaiTP: [87, 88, 86, 89, 87, 88], catatan: 'Speaking good' },
            { nama: 'ARADHANA BINTANG DANISTHA', nilaiTP: [86, 87, 85, 88, 86, 87], catatan: 'Vocabulary expand' },
            { nama: 'ARKAAN AZKA RAMADHAN', nilaiTP: [96, 97, 95, 98, 96, 97], catatan: 'Excellent' },
            { nama: 'AVIKA DIANA RAHMADANI', nilaiTP: [92, 93, 91, 94, 92, 93], catatan: 'Confident speaker' },
            { nama: 'EDGAR NARESH RIZQULLOH', nilaiTP: [86, 87, 85, 88, 86, 87], catatan: 'Good progress' },
            { nama: 'ELFIRA DZAKIYYAH ASHA', nilaiTP: [85, 86, 84, 87, 85, 86], catatan: 'Need practice' },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', nilaiTP: [92, 93, 91, 94, 92, 93], catatan: 'Very good' },
            { nama: 'QAIRINA NABIHA', nilaiTP: [86, 87, 85, 88, 86, 87], catatan: 'Grammar ok' },
            { nama: 'RACHELIA AMANDA', nilaiTP: [76, 77, 75, 78, 76, 77], catatan: 'Keep trying' },
            { nama: 'RAZIQ HANAN', nilaiTP: [85, 86, 84, 87, 85, 86], catatan: 'Improving' },
            { nama: 'YASMIN MALUDA RAHMAN', nilaiTP: [86, 87, 85, 88, 86, 87], catatan: 'Consistent' }
        ]
    },
    'Bahasa Jawa': {
        jumlahTP: 5,
        values: [
            { nama: 'AGHA LATIF MUAZZAM', nilaiTP: [82, 83, 81, 84, 82], catatan: 'Unggah-ungguh apik' },
            { nama: 'ARADHANA BINTANG DANISTHA', nilaiTP: [80, 81, 79, 82, 80], catatan: 'Sregep' },
            { nama: 'ARKAAN AZKA RAMADHAN', nilaiTP: [87, 88, 86, 89, 87], catatan: 'Sae sanget' },
            { nama: 'AVIKA DIANA RAHMADANI', nilaiTP: [84, 85, 83, 86, 84], catatan: 'Sopan santun' },
            { nama: 'EDGAR NARESH RIZQULLOH', nilaiTP: [81, 82, 80, 83, 81], catatan: 'Lumayan' },
            { nama: 'ELFIRA DZAKIYYAH ASHA', nilaiTP: [82, 83, 81, 84, 82], catatan: 'Apik' },
            { nama: 'MUHAMMAD IQBAL AL-GHIFARI', nilaiTP: [86, 87, 85, 88, 86], catatan: 'Sae pisan' },
            { nama: 'QAIRINA NABIHA', nilaiTP: [80, 81, 79, 82, 80], catatan: 'Becik' },
            { nama: 'RACHELIA AMANDA', nilaiTP: [69, 70, 68, 72, 70], catatan: 'Perlu tambah latihan' },
            { nama: 'RAZIQ HANAN', nilaiTP: [77, 78, 76, 79, 77], catatan: 'Ayo semangat' },
            { nama: 'YASMIN MALUDA RAHMAN', nilaiTP: [80, 81, 79, 82, 80], catatan: 'Lumayan sae' }
        ]
    }
};

// ===== LOAD PRESET FUNCTIONS =====

// Helper function to adjust array length (slice if too long, pad if too short)
function adjustArrayLength(arr: number[], targetLength: number, fillValue: number = 75): number[] {
    if (arr.length >= targetLength) {
        return arr.slice(0, targetLength);
    }
    // Pad with values based on average of existing values
    const avg = arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : fillValue;
    return [...arr, ...Array(targetLength - arr.length).fill(avg)];
}

// Function to apply preset values for SUMATIF
export function applyPresetValues(
    mapel: string,
    siswaList: { id: string; nama: string }[],
    currentData: any[],
    jumlahLM?: number
): any[] {
    const preset = PRESET_NILAI[mapel];
    if (!preset) return currentData;

    const targetLM = jumlahLM || preset.jumlahLM;

    return currentData.map((item) => {
        const siswa = siswaList.find(s => s.id === item.siswaId);
        if (!siswa) return item;

        // Enhanced name matching - check full name contains or first name matches
        const presetItem = preset.values.find(v => {
            const siswaUpper = siswa.nama.toUpperCase().trim();
            const presetUpper = v.nama.toUpperCase().trim();

            // Full name contains check
            if (siswaUpper.includes(presetUpper) || presetUpper.includes(siswaUpper)) {
                return true;
            }

            // First name match (for cases like "EDGAR HAFIS" vs "EDGAR NARESH RIZQULLOH")
            const siswaFirstName = siswaUpper.split(' ')[0];
            const presetFirstName = presetUpper.split(' ')[0];
            if (siswaFirstName === presetFirstName && siswaFirstName.length >= 3) {
                return true;
            }

            return false;
        });

        if (presetItem) {
            // Adjust SLM array to match current jumlahLM setting
            const adjustedSLM = adjustArrayLength(presetItem.slm, targetLM);

            // Generate STS value (use preset if available, otherwise generate from SLM average)
            const avgSLM = adjustedSLM.reduce((a, b) => a + b, 0) / adjustedSLM.length;
            const nilaiSTS = (presetItem as any).sts || Math.round(avgSLM);

            // Recalculate nilai akhir based on new formula: SLM 40% + STS 20% + SAS 40%
            const nilaiAkhir = Math.round((avgSLM * 0.4 + nilaiSTS * 0.2 + presetItem.sas * 0.4) * 10) / 10;

            return {
                ...item,
                nilaiSLM: adjustedSLM,
                nilaiSTS: nilaiSTS,
                nilaiSAS: presetItem.sas,
                nilaiAkhir: nilaiAkhir
            };
        }

        return item;
    });
}

// Function to apply preset values for FORMATIF
export function applyPresetValuesFormatif(
    mapel: string,
    siswaList: { id: string; nama: string }[],
    currentData: any[],
    jumlahTP?: number
): any[] {
    const preset = PRESET_NILAI_FORMATIF[mapel];
    if (!preset) return currentData;

    const targetTP = jumlahTP || preset.jumlahTP;

    return currentData.map((item) => {
        const siswa = siswaList.find(s => s.id === item.siswaId);
        if (!siswa) return item;

        // Enhanced name matching - check full name contains or first name matches
        const presetItem = preset.values.find(v => {
            const siswaUpper = siswa.nama.toUpperCase().trim();
            const presetUpper = v.nama.toUpperCase().trim();

            // Full name contains check
            if (siswaUpper.includes(presetUpper) || presetUpper.includes(siswaUpper)) {
                return true;
            }

            // First name match (for cases like "EDGAR HAFIS" vs "EDGAR NARESH RIZQULLOH")
            const siswaFirstName = siswaUpper.split(' ')[0];
            const presetFirstName = presetUpper.split(' ')[0];
            if (siswaFirstName === presetFirstName && siswaFirstName.length >= 3) {
                return true;
            }

            return false;
        });

        if (presetItem) {
            // Adjust nilaiTP array to match current jumlahTP setting
            const adjustedTP = adjustArrayLength(presetItem.nilaiTP, targetTP);

            return {
                ...item,
                nilaiTP: adjustedTP,
                catatan: presetItem.catatan
            };
        }

        return item;
    });
}

// ===== PRESET PROGRAM PERBAIKAN & PENGAYAAN =====
// Data siap print untuk SD pedesaan dengan siswa aktif
// Berdasarkan hasil analisis nilai - KKM 70

export interface ProgramPerbaikanPengayaanPreset {
    entries: {
        jenis: 'remedial' | 'pengayaan';
        tujuanPembelajaran: string;
        bentukKegiatan: string;
        waktuPelaksanaan: string;
        siswa: string[];
        hasilPenilaian: string;
        catatan: string;
    }[];
}

// Siswa dengan nilai di bawah KKM (remedial candidates)
const SISWA_REMEDIAL = ['RACHELIA AMANDA', 'RAZIQ HANAN'];

// Siswa berprestasi tinggi (pengayaan candidates)
const SISWA_PENGAYAAN = ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI', 'AGHA LATIF MUAZZAM'];

// ===== PRESET PER BULAN (SEMESTER 1: Juli - Desember 2025) =====
export interface ProgramBulananEntry {
    mapel: string;
    jenis: 'remedial' | 'pengayaan';
    tujuanPembelajaran: string;
    bentukKegiatan: string;
    waktuPelaksanaan: string;
    siswa: string[];
    hasilPenilaian: string;
    catatan: string;
}

export interface PresetBulanan {
    bulan: string;
    entries: ProgramBulananEntry[];
}

export const DAFTAR_BULAN_SEMESTER_1 = [
    'Juli 2025',
    'Agustus 2025',
    'September 2025',
    'Oktober 2025',
    'November 2025',
    'Desember 2025'
];

export const PRESET_PERBAIKAN_PENGAYAAN_BULANAN: { [bulan: string]: PresetBulanan } = {
    'Juli 2025': {
        bulan: 'Juli 2025',
        entries: [
            {
                mapel: 'Matematika',
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa mampu menghitung operasi bilangan bulat',
                bentukKegiatan: 'Pembelajaran ulang dengan metode berbeda',
                waktuPelaksanaan: 'Senin, 21 Juli 2025 (Jam ke-7)',
                siswa: ['RACHELIA AMANDA', 'RAZIQ HANAN'],
                hasilPenilaian: 'Tuntas (72)',
                catatan: 'Awal semester, siswa perlu penyesuaian. Menggunakan metode bermain.'
            },
            {
                mapel: 'Bahasa Indonesia',
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mengembangkan kemampuan bercerita',
                bentukKegiatan: 'Proyek mandiri',
                waktuPelaksanaan: 'Selasa, 22 Juli 2025 (Jam ke-6)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Siswa membuat cerita tentang liburan di desa. Sangat kreatif.'
            }
        ]
    },
    'Agustus 2025': {
        bulan: 'Agustus 2025',
        entries: [
            {
                mapel: 'PPKn',
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mendalami makna kemerdekaan Indonesia',
                bentukKegiatan: 'Kegiatan pengembangan bakat',
                waktuPelaksanaan: 'Jumat, 15 Agustus 2025 (Jam ke-5)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'AGHA LATIF MUAZZAM', 'YASMIN MALUDA RAHMAN'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Menyiapkan pidato untuk upacara 17 Agustus. Sangat bersemangat.'
            },
            {
                mapel: 'Seni Budaya',
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mengembangkan kreativitas dalam kesenian daerah',
                bentukKegiatan: 'Proyek mandiri',
                waktuPelaksanaan: 'Senin, 18 Agustus 2025 (Jam ke-3)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'AVIKA DIANA RAHMADANI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Latihan tari tradisional untuk karnaval. Aktif dan antusias.'
            },
            {
                mapel: 'IPAS',
                jenis: 'remedial',
                tujuanPembelajaran: 'Memahami konsep siklus air',
                bentukKegiatan: 'Pembelajaran ulang dengan metode berbeda',
                waktuPelaksanaan: 'Rabu, 20 Agustus 2025 (Jam ke-4)',
                siswa: ['RACHELIA AMANDA'],
                hasilPenilaian: 'Tuntas (73)',
                catatan: 'Praktik mengamati hujan dan sungai di desa. Siswa lebih paham.'
            }
        ]
    },
    'September 2025': {
        bulan: 'September 2025',
        entries: [
            {
                mapel: 'Matematika',
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa mampu memahami konsep pecahan',
                bentukKegiatan: 'Bimbingan perorangan',
                waktuPelaksanaan: 'Senin, 8 September 2025 (Jam ke-7)',
                siswa: ['RACHELIA AMANDA', 'RAZIQ HANAN'],
                hasilPenilaian: 'Tuntas (75)',
                catatan: 'Menggunakan alat peraga konkret (potongan buah). Pemahaman meningkat.'
            },
            {
                mapel: 'Bahasa Inggris',
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa mampu memperkenalkan diri dalam bahasa Inggris',
                bentukKegiatan: 'Tutor sebaya',
                waktuPelaksanaan: 'Selasa, 9 September 2025 (Jam ke-2)',
                siswa: ['RACHELIA AMANDA'],
                hasilPenilaian: 'Tuntas (72)',
                catatan: 'Avika sebagai tutor. Rachelia berani berbicara sederhana.'
            },
            {
                mapel: 'IPAS',
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Eksplorasi ekosistem sawah',
                bentukKegiatan: 'Eksplorasi materi lanjutan',
                waktuPelaksanaan: 'Rabu, 10 September 2025 (Jam ke-4)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Dokumentasi foto ekosistem sawah sekitar desa. Sangat aktif di lapangan.'
            },
            {
                mapel: 'Bahasa Jawa',
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa mampu membaca aksara Jawa dasar',
                bentukKegiatan: 'Bimbingan perorangan',
                waktuPelaksanaan: 'Kamis, 11 September 2025 (Jam ke-6)',
                siswa: ['RACHELIA AMANDA', 'RAZIQ HANAN'],
                hasilPenilaian: 'Tuntas (70)',
                catatan: 'Menggunakan kartu aksara. Siswa senang bisa baca nama sendiri.'
            }
        ]
    },
    'Oktober 2025': {
        bulan: 'Oktober 2025',
        entries: [
            {
                mapel: 'Matematika',
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mengembangkan kemampuan problem solving tingkat HOTS',
                bentukKegiatan: 'Latihan soal tingkat tinggi',
                waktuPelaksanaan: 'Senin, 6 Oktober 2025 (Jam ke-7)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Latihan soal olimpiade. Direkomendasikan ikut lomba tingkat kecamatan.'
            },
            {
                mapel: 'Bahasa Indonesia',
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa mampu menulis paragraf deskripsi',
                bentukKegiatan: 'Tutor sebaya',
                waktuPelaksanaan: 'Selasa, 7 Oktober 2025 (Jam ke-6)',
                siswa: ['RACHELIA AMANDA'],
                hasilPenilaian: 'Tuntas (74)',
                catatan: 'Arkaan membantu. Rachelia menulis tentang pemandangan sawah.'
            },
            {
                mapel: 'PPKn',
                jenis: 'remedial',
                tujuanPembelajaran: 'Memahami nilai-nilai Pancasila dalam kehidupan',
                bentukKegiatan: 'Belajar kelompok',
                waktuPelaksanaan: 'Rabu, 8 Oktober 2025 (Jam ke-5)',
                siswa: ['RACHELIA AMANDA', 'RAZIQ HANAN'],
                hasilPenilaian: 'Tuntas (75)',
                catatan: 'Diskusi tentang gotong royong saat panen. Siswa aktif bercerita.'
            },
            {
                mapel: 'Bahasa Inggris',
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mengembangkan kemampuan storytelling',
                bentukKegiatan: 'Kegiatan pengembangan bakat',
                waktuPelaksanaan: 'Kamis, 9 Oktober 2025 (Jam ke-2)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'AVIKA DIANA RAHMADANI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Menceritakan legenda desa dalam bahasa Inggris. Persiapan English Day.'
            }
        ]
    },
    'November 2025': {
        bulan: 'November 2025',
        entries: [
            {
                mapel: 'Matematika',
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa mampu menyelesaikan operasi hitung campuran',
                bentukKegiatan: 'Pembelajaran ulang dengan metode berbeda',
                waktuPelaksanaan: 'Senin, 3 November 2025 (Jam ke-7)',
                siswa: ['RACHELIA AMANDA', 'RAZIQ HANAN'],
                hasilPenilaian: 'Tuntas (76)',
                catatan: 'Metode permainan kartu. Siswa sangat antusias, hasil meningkat.'
            },
            {
                mapel: 'IPAS',
                jenis: 'remedial',
                tujuanPembelajaran: 'Memahami konsep rantai makanan',
                bentukKegiatan: 'Pembelajaran ulang dengan metode berbeda',
                waktuPelaksanaan: 'Selasa, 4 November 2025 (Jam ke-4)',
                siswa: ['RAZIQ HANAN'],
                hasilPenilaian: 'Tuntas (73)',
                catatan: 'Mengamati langsung rantai makanan di sawah. Lebih mudah dipahami.'
            },
            {
                mapel: 'Seni Budaya',
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa mampu menyanyikan lagu daerah',
                bentukKegiatan: 'Bimbingan perorangan',
                waktuPelaksanaan: 'Rabu, 5 November 2025 (Jam ke-3)',
                siswa: ['RACHELIA AMANDA', 'RAZIQ HANAN'],
                hasilPenilaian: 'Tuntas (72)',
                catatan: 'Latihan lagu Gundul-Gundul Pacul. Kepercayaan diri meningkat.'
            },
            {
                mapel: 'Bahasa Indonesia',
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mengembangkan keterampilan menulis cerpen',
                bentukKegiatan: 'Proyek mandiri',
                waktuPelaksanaan: 'Kamis, 6 November 2025 (Jam ke-6)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Menulis cerpen bertema kehidupan desa. Karya dipajang di mading.'
            },
            {
                mapel: 'Bahasa Jawa',
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mendalami unggah-ungguh basa',
                bentukKegiatan: 'Eksplorasi materi lanjutan',
                waktuPelaksanaan: 'Jumat, 7 November 2025 (Jam ke-6)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'AGHA LATIF MUAZZAM'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Praktik krama inggil dengan kakek nenek desa. Sopan santun baik.'
            }
        ]
    },
    'Desember 2025': {
        bulan: 'Desember 2025',
        entries: [
            {
                mapel: 'Matematika',
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Eksplorasi pola bilangan dan geometri',
                bentukKegiatan: 'Proyek mandiri',
                waktuPelaksanaan: 'Senin, 1 Desember 2025 (Jam ke-7)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI', 'AGHA LATIF MUAZZAM'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Membuat poster pola bilangan di alam. Kreativitas tinggi.'
            },
            {
                mapel: 'IPAS',
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mendalami konsep energi terbarukan',
                bentukKegiatan: 'Proyek mandiri',
                waktuPelaksanaan: 'Selasa, 2 Desember 2025 (Jam ke-4)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Membuat kincir angin dari bahan daur ulang. Dipamerkan saat Class Meeting.'
            },
            {
                mapel: 'PPKn',
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mengembangkan sikap kepemimpinan',
                bentukKegiatan: 'Menjadi tutor sebaya',
                waktuPelaksanaan: 'Rabu, 3 Desember 2025 (Jam ke-5)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Memimpin diskusi kelompok untuk persiapan UAS. Demokratis.'
            },
            {
                mapel: 'Bahasa Indonesia',
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Melatih kemampuan berbicara di depan umum',
                bentukKegiatan: 'Kegiatan pengembangan bakat',
                waktuPelaksanaan: 'Kamis, 4 Desember 2025 (Jam ke-6)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'AGHA LATIF MUAZZAM', 'YASMIN MALUDA RAHMAN'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Latihan MC untuk acara perpisahan semester. Percaya diri.'
            },
            {
                mapel: 'Seni Budaya',
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mengembangkan kreativitas seni rupa',
                bentukKegiatan: 'Proyek mandiri',
                waktuPelaksanaan: 'Jumat, 5 Desember 2025 (Jam ke-3)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'AVIKA DIANA RAHMADANI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Membuat batik jumputan untuk Class Meeting. Karya dipamerkan.'
            }
        ]
    }
};

export const PRESET_PERBAIKAN_PENGAYAAN: { [mapel: string]: ProgramPerbaikanPengayaanPreset } = {
    'Matematika': {
        entries: [
            {
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa mampu menyelesaikan operasi hitung bilangan bulat dengan benar',
                bentukKegiatan: 'Pembelajaran ulang dengan metode berbeda',
                waktuPelaksanaan: 'Senin, 4 November 2025 (Jam ke-7)',
                siswa: ['RACHELIA AMANDA', 'RAZIQ HANAN'],
                hasilPenilaian: 'Tuntas (75)',
                catatan: 'Siswa sangat antusias dengan metode permainan. Hasil meningkat signifikan.'
            },
            {
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa mampu memahami konsep pecahan dan desimal',
                bentukKegiatan: 'Bimbingan perorangan',
                waktuPelaksanaan: 'Selasa, 5 November 2025 (Jam ke-7)',
                siswa: ['RACHELIA AMANDA'],
                hasilPenilaian: 'Tuntas (72)',
                catatan: 'Menggunakan alat peraga konkret (potongan kue). Siswa memahami dengan baik.'
            },
            {
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mengembangkan kemampuan problem solving tingkat HOTS',
                bentukKegiatan: 'Latihan soal tingkat tinggi',
                waktuPelaksanaan: 'Rabu, 6 November 2025 (Jam ke-7)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Siswa mampu menyelesaikan soal olimpiade tingkat kecamatan. Direkomendasikan ikut lomba.'
            },
            {
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Eksplorasi pola bilangan dan barisan',
                bentukKegiatan: 'Proyek mandiri',
                waktuPelaksanaan: 'Kamis, 7 November 2025 (Jam ke-7)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI', 'AGHA LATIF MUAZZAM'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Membuat poster tentang pola bilangan di alam sekitar desa. Kreativitas tinggi.'
            }
        ]
    },
    'Bahasa Indonesia': {
        entries: [
            {
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa mampu menulis paragraf deskripsi dengan struktur yang benar',
                bentukKegiatan: 'Tutor sebaya',
                waktuPelaksanaan: 'Senin, 11 November 2025 (Jam ke-6)',
                siswa: ['RACHELIA AMANDA'],
                hasilPenilaian: 'Tuntas (75)',
                catatan: 'Arkaan membantu sebagai tutor. Rachelia menulis tentang sawah di desanya dengan baik.'
            },
            {
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mengembangkan keterampilan menulis cerpen',
                bentukKegiatan: 'Proyek mandiri',
                waktuPelaksanaan: 'Selasa, 12 November 2025 (Jam ke-6)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Menulis cerpen bertema kehidupan pedesaan. Karya akan dipajang di majalah dinding sekolah.'
            },
            {
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Melatih kemampuan berbicara di depan umum',
                bentukKegiatan: 'Kegiatan pengembangan bakat',
                waktuPelaksanaan: 'Rabu, 13 November 2025 (Jam ke-6)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'AGHA LATIF MUAZZAM', 'YASMIN MALUDA RAHMAN'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Latihan pidato untuk upacara bendera. Siswa sangat percaya diri dan aktif.'
            }
        ]
    },
    'IPAS': {
        entries: [
            {
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa memahami konsep dasar ekosistem dan rantai makanan',
                bentukKegiatan: 'Pembelajaran ulang dengan metode berbeda',
                waktuPelaksanaan: 'Senin, 18 November 2025 (Jam ke-4)',
                siswa: ['RACHELIA AMANDA', 'RAZIQ HANAN'],
                hasilPenilaian: 'Tuntas (73)',
                catatan: 'Praktik langsung mengamati ekosistem sawah di sekitar sekolah. Siswa sangat antusias.'
            },
            {
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mendalami konsep energi terbarukan',
                bentukKegiatan: 'Proyek mandiri',
                waktuPelaksanaan: 'Selasa, 19 November 2025 (Jam ke-4)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Membuat kincir angin sederhana dari bahan daur ulang. Proyek dipamerkan saat kunjungan orang tua.'
            },
            {
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Eksplorasi keanekaragaman hayati lokal',
                bentukKegiatan: 'Eksplorasi materi lanjutan',
                waktuPelaksanaan: 'Rabu, 20 November 2025 (Jam ke-4)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'YASMIN MALUDA RAHMAN', 'AGHA LATIF MUAZZAM'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Dokumentasi flora fauna desa dalam bentuk album foto. Aktif menjelajah lingkungan sekitar.'
            }
        ]
    },
    'PPKn': {
        entries: [
            {
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa memahami nilai-nilai Pancasila dalam kehidupan sehari-hari',
                bentukKegiatan: 'Belajar kelompok',
                waktuPelaksanaan: 'Senin, 25 November 2025 (Jam ke-5)',
                siswa: ['RACHELIA AMANDA', 'RAZIQ HANAN'],
                hasilPenilaian: 'Tuntas (75)',
                catatan: 'Diskusi tentang gotong royong di desa. Siswa dapat menghubungkan dengan sila ke-3.'
            },
            {
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mengembangkan sikap kepemimpinan dan tanggung jawab',
                bentukKegiatan: 'Menjadi tutor sebaya',
                waktuPelaksanaan: 'Selasa, 26 November 2025 (Jam ke-5)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Memimpin diskusi kelompok dengan baik. Menunjukkan sikap demokratis dalam mengambil keputusan.'
            }
        ]
    },
    'Seni Budaya': {
        entries: [
            {
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa mampu menyanyikan lagu daerah dengan teknik yang benar',
                bentukKegiatan: 'Bimbingan perorangan',
                waktuPelaksanaan: 'Kamis, 27 November 2025 (Jam ke-3)',
                siswa: ['RACHELIA AMANDA', 'RAZIQ HANAN'],
                hasilPenilaian: 'Tuntas (72)',
                catatan: 'Siswa berlatih lagu "Gundul-Gundul Pacul". Kepercayaan diri meningkat.'
            },
            {
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mengembangkan kreativitas dalam seni rupa lokal',
                bentukKegiatan: 'Proyek mandiri',
                waktuPelaksanaan: 'Jumat, 28 November 2025 (Jam ke-3)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'AVIKA DIANA RAHMADANI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Membuat batik jumputan dengan pewarna alami dari daun dan buah. Karya sangat kreatif.'
            }
        ]
    },
    'Bahasa Inggris': {
        entries: [
            {
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa mampu memperkenalkan diri dalam bahasa Inggris',
                bentukKegiatan: 'Tutor sebaya',
                waktuPelaksanaan: 'Selasa, 2 Desember 2025 (Jam ke-2)',
                siswa: ['RACHELIA AMANDA'],
                hasilPenilaian: 'Tuntas (73)',
                catatan: 'Avika sebagai tutor mengajarkan dengan sabar. Rachelia berani berbicara di depan kelas.'
            },
            {
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mengembangkan kemampuan storytelling dalam bahasa Inggris',
                bentukKegiatan: 'Kegiatan pengembangan bakat',
                waktuPelaksanaan: 'Rabu, 3 Desember 2025 (Jam ke-2)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'AVIKA DIANA RAHMADANI', 'MUHAMMAD IQBAL AL-GHIFARI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Menceritakan legenda lokal dalam bahasa Inggris. Dipersiapkan untuk English Day.'
            }
        ]
    },
    'Bahasa Jawa': {
        entries: [
            {
                jenis: 'remedial',
                tujuanPembelajaran: 'Siswa mampu membaca dan memahami aksara Jawa sederhana',
                bentukKegiatan: 'Bimbingan perorangan',
                waktuPelaksanaan: 'Kamis, 4 Desember 2025 (Jam ke-6)',
                siswa: ['RACHELIA AMANDA', 'RAZIQ HANAN'],
                hasilPenilaian: 'Tuntas (72)',
                catatan: 'Menggunakan media kartu aksara. Siswa semangat karena bisa membaca nama sendiri.'
            },
            {
                jenis: 'pengayaan',
                tujuanPembelajaran: 'Mendalami unggah-ungguh basa dan budaya Jawa',
                bentukKegiatan: 'Eksplorasi materi lanjutan',
                waktuPelaksanaan: 'Jumat, 5 Desember 2025 (Jam ke-6)',
                siswa: ['ARKAAN AZKA RAMADHAN', 'MUHAMMAD IQBAL AL-GHIFARI'],
                hasilPenilaian: 'Sangat Baik',
                catatan: 'Praktik percakapan krama inggil dengan kakek nenek di desa. Menunjukkan sikap sopan santun.'
            }
        ]
    }
};
