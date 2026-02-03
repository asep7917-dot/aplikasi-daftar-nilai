'use client';

import { useState, useEffect } from 'react';
import { BookOpen, Save, Trash2, CheckCircle, Key, Zap, AlertCircle } from 'lucide-react';
import { useNilai } from '@/lib/NilaiContext';
import { FASE_OPTIONS } from '@/lib/utils';
import { getApiKey, saveApiKey, removeApiKey, testApiConnection } from '@/lib/api-config';
import AppLayout from '@/components/AppLayout';

function IdentitasContent() {
    const { identitas, setIdentitas, saveData, clearData, lastSaved, isLoaded } = useNilai();
    const [apiKey, setApiKey] = useState('');
    const [apiKeyStatus, setApiKeyStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
    const [apiKeyMessage, setApiKeyMessage] = useState('');

    // Load API key on mount
    useEffect(() => {
        const savedKey = getApiKey();
        if (savedKey) {
            setApiKey(savedKey);
            setApiKeyStatus('success');
            setApiKeyMessage('API Key tersimpan');
        }
    }, []);

    const handleChange = (field: string, value: string | number) => {
        setIdentitas({ ...identitas, [field]: value });
    };

    const handleSaveApiKey = () => {
        if (apiKey.trim()) {
            saveApiKey(apiKey.trim());
            setApiKeyStatus('success');
            setApiKeyMessage('API Key tersimpan');
        }
    };

    const handleRemoveApiKey = () => {
        removeApiKey();
        setApiKey('');
        setApiKeyStatus('idle');
        setApiKeyMessage('');
    };

    const handleTestApiKey = async () => {
        if (!apiKey.trim()) {
            setApiKeyStatus('error');
            setApiKeyMessage('API Key tidak boleh kosong');
            return;
        }

        setApiKeyStatus('testing');
        setApiKeyMessage('Menguji koneksi...');

        const result = await testApiConnection(apiKey.trim());

        if (result.success) {
            setApiKeyStatus('success');
            setApiKeyMessage(result.message);
            saveApiKey(apiKey.trim());
        } else {
            setApiKeyStatus('error');
            setApiKeyMessage(result.message);
        }
    };

    const formatLastSaved = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Identitas Dokumen</h1>
                <p>Pengaturan informasi sekolah, kelas, dan mata pelajaran</p>
            </div>

            {/* Save Status Card */}
            <div className="card" style={{ background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(99, 102, 241, 0.1) 100%)', borderColor: 'var(--secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <CheckCircle size={24} style={{ color: 'var(--secondary)' }} />
                        <div>
                            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Data Tersimpan Otomatis</p>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                                {lastSaved
                                    ? `Terakhir disimpan: ${formatLastSaved(lastSaved)}`
                                    : 'Data akan tersimpan secara otomatis'}
                            </p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button className="btn btn-primary" onClick={saveData}>
                            <Save size={18} />
                            Simpan Sekarang
                        </button>
                        <button className="btn btn-danger" onClick={clearData}>
                            <Trash2 size={18} />
                            Hapus Semua Data
                        </button>
                    </div>
                </div>
            </div>

            <div className="card">
                <h2 className="card-title">
                    <BookOpen size={20} />
                    Informasi Sekolah & Kelas
                </h2>
                <div className="form-grid">
                    <div className="form-group">
                        <label>Nama Sekolah *</label>
                        <input
                            type="text"
                            placeholder="Masukkan nama sekolah"
                            value={identitas.namaSekolah}
                            onChange={(e) => handleChange('namaSekolah', e.target.value)}
                        />
                    </div>
                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                        <label>Alamat Sekolah</label>
                        <input
                            type="text"
                            placeholder="Alamat lengkap sekolah"
                            value={identitas.alamatSekolah}
                            onChange={(e) => handleChange('alamatSekolah', e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label>NPSN</label>
                        <input
                            type="text"
                            placeholder="Nomor Pokok Sekolah Nasional"
                            value={identitas.npsn}
                            onChange={(e) => handleChange('npsn', e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label>Kelas *</label>
                        <input
                            type="text"
                            placeholder="Contoh: X IPA 1"
                            value={identitas.kelas}
                            onChange={(e) => handleChange('kelas', e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label>Fase</label>
                        <select
                            value={identitas.fase}
                            onChange={(e) => handleChange('fase', e.target.value)}
                        >
                            {FASE_OPTIONS.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Semester</label>
                        <select
                            value={identitas.semester}
                            onChange={(e) => handleChange('semester', e.target.value)}
                        >
                            <option value="Ganjil">Ganjil</option>
                            <option value="Genap">Genap</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Tahun Ajaran</label>
                        <input
                            type="text"
                            placeholder="2025/2026"
                            value={identitas.tahunAjaran}
                            onChange={(e) => handleChange('tahunAjaran', e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label>Nama Guru Kelas *</label>
                        <input
                            type="text"
                            placeholder="Nama lengkap dengan gelar"
                            value={identitas.namaGuru}
                            onChange={(e) => handleChange('namaGuru', e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label>NIP Guru Kelas</label>
                        <input
                            type="text"
                            placeholder="Nomor Induk Pegawai"
                            value={identitas.nipGuru}
                            onChange={(e) => handleChange('nipGuru', e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label>Nama Kepala Sekolah</label>
                        <input
                            type="text"
                            placeholder="Nama lengkap dengan gelar"
                            value={identitas.namaKepsek || ''}
                            onChange={(e) => handleChange('namaKepsek', e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label>NIP Kepala Sekolah</label>
                        <input
                            type="text"
                            placeholder="Nomor Induk Pegawai"
                            value={identitas.nipKepsek || ''}
                            onChange={(e) => handleChange('nipKepsek', e.target.value)}
                        />
                    </div>


                    <div className="form-group">
                        <label>Tanggal Dokumen</label>
                        <input
                            type="date"
                            value={identitas.tanggal}
                            onChange={(e) => handleChange('tanggal', e.target.value)}
                        />
                    </div>
                </div>
            </div>



            <div className="card">
                <h2 className="card-title">📋 Panduan Penggunaan</h2>
                <div className="info-box">
                    <ul>
                        <li><strong>Identitas</strong> - Isi data sekolah, kelas, dan mata pelajaran terlebih dahulu</li>
                        <li><strong>Data Siswa</strong> - Tambahkan daftar siswa yang akan dinilai</li>
                        <li><strong>Nilai Formatif</strong> - Input nilai per Tujuan Pembelajaran (untuk umpan balik)</li>
                        <li><strong>Nilai Sumatif</strong> - Input nilai SLM dan SAS (untuk rapor)</li>
                    </ul>
                </div>
            </div>

            {/* API Key Configuration */}
            <div className="card" style={{ background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)' }}>
                <h2 className="card-title">
                    <Key size={20} />
                    Pengaturan AI (Longcat.chat)
                </h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: '1rem' }}>
                    Masukkan API Key dari longcat.chat untuk mengaktifkan fitur generate jurnal otomatis dengan AI.
                </p>

                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: '250px' }}>
                        <input
                            type="password"
                            placeholder="Masukkan API Key Longcat.chat"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.75rem 1rem',
                                background: 'var(--input-bg)',
                                border: '1px solid var(--input-border)',
                                borderRadius: '0.5rem',
                                color: 'var(--foreground)',
                                fontSize: '0.95rem'
                            }}
                        />
                    </div>
                    <button
                        className="btn btn-primary"
                        onClick={handleTestApiKey}
                        disabled={apiKeyStatus === 'testing'}
                    >
                        <Zap size={18} />
                        {apiKeyStatus === 'testing' ? 'Menguji...' : 'Test Koneksi'}
                    </button>
                    <button
                        className="btn btn-success"
                        onClick={handleSaveApiKey}
                        disabled={!apiKey.trim()}
                    >
                        <Save size={18} />
                        Simpan
                    </button>
                    {apiKey && (
                        <button className="btn btn-danger" onClick={handleRemoveApiKey}>
                            <Trash2 size={18} />
                        </button>
                    )}
                </div>

                {apiKeyMessage && (
                    <div style={{
                        marginTop: '1rem',
                        padding: '0.75rem 1rem',
                        borderRadius: '0.5rem',
                        background: apiKeyStatus === 'success'
                            ? 'rgba(34, 197, 94, 0.2)'
                            : apiKeyStatus === 'error'
                                ? 'rgba(239, 68, 68, 0.2)'
                                : 'rgba(99, 102, 241, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        {apiKeyStatus === 'success' ? (
                            <CheckCircle size={18} style={{ color: 'var(--secondary)' }} />
                        ) : apiKeyStatus === 'error' ? (
                            <AlertCircle size={18} style={{ color: 'var(--danger)' }} />
                        ) : (
                            <Zap size={18} style={{ color: 'var(--primary)' }} />
                        )}
                        <span style={{ fontSize: '0.9rem' }}>{apiKeyMessage}</span>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function IdentitasPage() {
    return (
        <AppLayout>
            <IdentitasContent />
        </AppLayout>
    );
}
