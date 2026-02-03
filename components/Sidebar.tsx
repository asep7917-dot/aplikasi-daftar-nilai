'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    GraduationCap,
    Users,
    Settings,
    ClipboardList,
    FileText,
    Calendar,
    UserCheck,
    BookOpen,
    ChevronRight,
    ClipboardPen,
    RefreshCw,
    Table,
    MessageSquare,
    ClipboardCheck,
    Printer,
    Eye,
    EyeOff
} from 'lucide-react';
import { useNilai } from '@/lib/NilaiContext';

const menuItems = [
    {
        title: 'Identitas',
        href: '/identitas',
        icon: Settings,
        description: 'Info sekolah & kelas'
    },
    {
        title: 'Data Siswa',
        href: '/data-siswa',
        icon: Users,
        description: 'Kelola daftar siswa'
    },
    {
        title: 'Nilai Formatif',
        href: '/nilai-formatif',
        icon: ClipboardList,
        description: 'Penilaian umpan balik'
    },
    {
        title: 'Nilai Sumatif',
        href: '/nilai-sumatif',
        icon: FileText,
        description: 'Penilaian akhir (SLM & SAS)'
    },
    {
        title: 'Leger Nilai',
        href: '/leger-nilai',
        icon: Table,
        description: 'Rekap semua mapel 1 lembar'
    },
    {
        title: 'Jadwal Pelajaran',
        href: '/jadwal',
        icon: Calendar,
        description: 'Jadwal mingguan SD'
    },
    {
        title: 'Jurnal Harian',
        href: '/jurnal-harian',
        icon: BookOpen,
        description: 'Catatan pembelajaran'
    },
    {
        title: 'Jurnal Kemajuan',
        href: '/jurnal-kemajuan',
        icon: ClipboardPen,
        description: 'Evaluasi & refleksi'
    },
    {
        title: 'Program Kokurikuler',
        href: '/kokurikuler',
        icon: GraduationCap,
        description: 'Kegiatan penguatan'
    },
    {
        title: 'Menghitung Absen Sendiri',
        href: '/absensi',
        icon: UserCheck,
        description: 'Rekap kehadiran guru'
    },
    {
        title: 'Perbaikan & Pengayaan',
        href: '/perbaikan-pengayaan',
        icon: RefreshCw,
        description: 'Program remedial & pengayaan'
    },
    {
        title: 'Bimbingan Konseling',
        href: '/bimbingan-konseling',
        icon: MessageSquare,
        description: 'Catatan bimbingan siswa'
    },
    {
        title: 'Serah Terima Raport',
        href: '/serah-terima-raport',
        icon: ClipboardCheck,
        description: 'Form penerimaan raport'
    },
    {
        title: 'Cetak Label',
        href: '/cetak-label',
        icon: Printer,
        description: 'Cetak name tag & label'
    }
];

export default function Sidebar() {
    const pathname = usePathname();
    const { hideAI, toggleHideAI } = useNilai();

    return (
        <aside className="sidebar">
            {/* Logo */}
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <GraduationCap size={32} />
                    <div>
                        <h1>ADM SD</h1>
                        <p>Kurikulum Merdeka</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="sidebar-nav">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`sidebar-link ${isActive ? 'active' : ''}`}
                        >
                            <item.icon size={20} />
                            <div className="sidebar-link-content">
                                <span className="sidebar-link-title">{item.title}</span>
                                <span className="sidebar-link-desc">{item.description}</span>
                            </div>
                            {isActive && <ChevronRight size={16} className="sidebar-arrow" />}
                        </Link>
                    );
                })}
            </nav>

            {/* AI Toggle */}
            <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                <button
                    onClick={toggleHideAI}
                    style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 0.75rem',
                        background: hideAI ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)',
                        border: `1px solid ${hideAI ? 'rgba(239, 68, 68, 0.5)' : 'rgba(34, 197, 94, 0.5)'}`,
                        borderRadius: '6px',
                        color: hideAI ? '#fca5a5' : '#86efac',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                >
                    {hideAI ? <EyeOff size={16} /> : <Eye size={16} />}
                    <span>{hideAI ? 'Mode Pengawas: ON' : 'Mode Pengawas: OFF'}</span>
                </button>
            </div>

            {/* Footer */}
            <div className="sidebar-footer">
                <p>© 2025 ADM SD</p>
                <p>Permendikbud No. 12/2024</p>
            </div>
        </aside>
    );
}
