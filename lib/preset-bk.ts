// Preset data untuk Bimbingan dan Konseling SD
// Format sesuai Permendikbud 111/2014

export const JENIS_LAYANAN_BK = [
    { value: 'pribadi', label: 'Bimbingan Pribadi' },
    { value: 'sosial', label: 'Bimbingan Sosial' },
    { value: 'belajar', label: 'Bimbingan Belajar' },
    { value: 'karir', label: 'Bimbingan Karir' },
] as const;

export const TEKNIK_KONSELING = [
    'Konseling Individual',
    'Konseling Kelompok',
    'Bimbingan Klasikal',
    'Home Visit',
    'Kolaborasi dengan Orang Tua',
    'Kolaborasi dengan Guru Mapel',
    'Mediasi',
    'Observasi',
    'Wawancara',
] as const;

export const DAFTAR_BULAN_BK = [
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
] as const;

export interface CatatanBK {
    id: string;
    namaSiswa: string;
    kelas: string;
    tanggal: string;
    jenisLayanan: 'pribadi' | 'sosial' | 'belajar' | 'karir';
    masalah: string;
    teknikMetode: string;
    hasilKonseling: string;
    tindakLanjut: string;
}

// Preset BK per bulan
export const PRESET_BK_BULANAN: Record<string, CatatanBK[]> = {
    'Juli': [
        {
            id: 'bk-juli-1',
            namaSiswa: '',
            kelas: '',
            tanggal: '2025-07-14',
            jenisLayanan: 'pribadi',
            masalah: 'Adaptasi lingkungan sekolah baru',
            teknikMetode: 'Konseling Individual',
            hasilKonseling: 'Siswa mulai beradaptasi dengan lingkungan baru',
            tindakLanjut: 'Pendampingan selama 2 minggu pertama'
        },
        {
            id: 'bk-juli-2',
            namaSiswa: '',
            kelas: '',
            tanggal: '2025-07-21',
            jenisLayanan: 'sosial',
            masalah: 'Kesulitan bersosialisasi dengan teman baru',
            teknikMetode: 'Bimbingan Kelompok',
            hasilKonseling: 'Siswa diperkenalkan dengan kegiatan kelompok',
            tindakLanjut: 'Libatkan dalam kegiatan ekstrakurikuler'
        },
    ],
    'Agustus': [
        {
            id: 'bk-agustus-1',
            namaSiswa: '',
            kelas: '',
            tanggal: '2025-08-04',
            jenisLayanan: 'belajar',
            masalah: 'Kesulitan konsentrasi saat belajar',
            teknikMetode: 'Konseling Individual',
            hasilKonseling: 'Identifikasi penyebab kurang konsentrasi',
            tindakLanjut: 'Kolaborasi dengan orang tua untuk pola tidur teratur'
        },
        {
            id: 'bk-agustus-2',
            namaSiswa: '',
            kelas: '',
            tanggal: '2025-08-11',
            jenisLayanan: 'sosial',
            masalah: 'Konflik dengan teman sekelas',
            teknikMetode: 'Mediasi',
            hasilKonseling: 'Kedua siswa berdamai dan saling memaafkan',
            tindakLanjut: 'Pantau interaksi selama 1 minggu'
        },
        {
            id: 'bk-agustus-3',
            namaSiswa: '',
            kelas: '',
            tanggal: '2025-08-25',
            jenisLayanan: 'pribadi',
            masalah: 'Kurang percaya diri saat tampil di depan kelas',
            teknikMetode: 'Bimbingan Klasikal',
            hasilKonseling: 'Siswa berlatih berbicara di kelompok kecil',
            tindakLanjut: 'Beri kesempatan tampil secara bertahap'
        },
    ],
    'September': [
        {
            id: 'bk-sept-1',
            namaSiswa: '',
            kelas: '',
            tanggal: '2025-09-01',
            jenisLayanan: 'belajar',
            masalah: 'Nilai menurun di beberapa mata pelajaran',
            teknikMetode: 'Kolaborasi dengan Guru Mapel',
            hasilKonseling: 'Identifikasi kesulitan di mata pelajaran tertentu',
            tindakLanjut: 'Program bimbingan belajar tambahan'
        },
        {
            id: 'bk-sept-2',
            namaSiswa: '',
            kelas: '',
            tanggal: '2025-09-15',
            jenisLayanan: 'pribadi',
            masalah: 'Sering terlambat datang ke sekolah',
            teknikMetode: 'Home Visit',
            hasilKonseling: 'Koordinasi dengan orang tua tentang jadwal',
            tindakLanjut: 'Pantau kehadiran selama 2 minggu'
        },
    ],
    'Oktober': [
        {
            id: 'bk-okt-1',
            namaSiswa: '',
            kelas: '',
            tanggal: '2025-10-06',
            jenisLayanan: 'sosial',
            masalah: 'Menarik diri dari pergaulan teman',
            teknikMetode: 'Observasi',
            hasilKonseling: 'Siswa mengalami masalah di rumah',
            tindakLanjut: 'Konseling lanjutan dengan orang tua'
        },
        {
            id: 'bk-okt-2',
            namaSiswa: '',
            kelas: '',
            tanggal: '2025-10-20',
            jenisLayanan: 'belajar',
            masalah: 'Kesulitan membaca dengan lancar',
            teknikMetode: 'Kolaborasi dengan Guru Mapel',
            hasilKonseling: 'Mengidentifikasi kebutuhan khusus',
            tindakLanjut: 'Program literasi tambahan'
        },
    ],
    'November': [
        {
            id: 'bk-nov-1',
            namaSiswa: '',
            kelas: '',
            tanggal: '2025-11-03',
            jenisLayanan: 'karir',
            masalah: 'Bingung menentukan cita-cita',
            teknikMetode: 'Bimbingan Klasikal',
            hasilKonseling: 'Siswa mengenal berbagai profesi',
            tindakLanjut: 'Penugasan menggambar cita-cita'
        },
        {
            id: 'bk-nov-2',
            namaSiswa: '',
            kelas: '',
            tanggal: '2025-11-17',
            jenisLayanan: 'pribadi',
            masalah: 'Tidak mau mengerjakan tugas',
            teknikMetode: 'Konseling Individual',
            hasilKonseling: 'Siswa merasa tugasnya terlalu banyak',
            tindakLanjut: 'Koordinasi dengan guru untuk pengaturan tugas'
        },
    ],
    'Desember': [
        {
            id: 'bk-des-1',
            namaSiswa: '',
            kelas: '',
            tanggal: '2025-12-01',
            jenisLayanan: 'belajar',
            masalah: 'Persiapan menghadapi ujian akhir semester',
            teknikMetode: 'Bimbingan Klasikal',
            hasilKonseling: 'Siswa mendapat tips belajar efektif',
            tindakLanjut: 'Pantau hasil ujian'
        },
        {
            id: 'bk-des-2',
            namaSiswa: '',
            kelas: '',
            tanggal: '2025-12-08',
            jenisLayanan: 'sosial',
            masalah: 'Mengganggu teman saat pelajaran',
            teknikMetode: 'Konseling Individual',
            hasilKonseling: 'Siswa memahami dampak perilakunya',
            tindakLanjut: 'Beri tanggung jawab membantu guru'
        },
    ],
};
